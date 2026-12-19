// hud-manager/chat-save.js
//
// Сохранить чат — наверняка. Таверна пишет чат по одному разу: пока идёт одно сохранение, второе
// ждёт секунду и молча бросается. Чат на десятки мегабайт пишется дольше, и правка, сделанная
// в это время, оставалась только на экране. Здесь второе сохранение дожидается первого.

const ЖДАТЬ_МС = 60000, ШАГ_МС = 50, ПОПЫТОК = 5;
const пауза = (мс) => new Promise(готово => setTimeout(готово, мс));

// Тот самый script.js, что уже открыт на странице: адрес берём у неё, чтобы не загрузить второй.
let модуль = null;
const таверна = () => (модуль ||= (async () => {
  const s = globalThis.document?.querySelector?.('script[type="module"][src$="script.js"]');
  return s && s.src ? import(s.src) : null;
})().catch(() => null));

const чейЧат = (ctx) => [ctx?.groupId ?? '', ctx?.characterId ?? '', ctx?.chatId ?? ''].join('|');

let идёт = Promise.resolve();
let ждёт = null;   // ещё не начатое: всё, что поменяли до его начала, оно запишет само

/** Сохранить открытый чат после всех начатых сохранений. → false: чат тем временем сменили. */
export function сохранитьЧат(ctx, { модульТаверны = таверна } = {}) {
  const как = typeof ctx?.saveChatConditional === 'function' ? ctx.saveChatConditional : ctx?.saveChat;
  if (typeof как !== 'function') return Promise.resolve(false);
  const чат = чейЧат(ctx), было = ctx.chat?.length || 0;
  if (ждёт && ждёт.чат === чат) return ждёт.дело;
  const моё = { чат, дело: null };
  const прежнее = идёт;
  моё.дело = (async () => {
    await прежнее.catch(() => {});
    const т = await модульТаверны();
    try {
      for (let n = 0; n < ПОПЫТОК; n++) {
        for (const край = Date.now() + ЖДАТЬ_МС; т?.isChatSaving && Date.now() < край;) await пауза(ШАГ_МС);
        if (ждёт === моё) ждёт = null;
        // Чат сменили или он как раз грузится заново: пустую ленту поверх файла не пишем.
        const сейчас = globalThis.SillyTavern?.getContext?.();
        if (сейчас && (чейЧат(сейчас) !== чат || (было && !сейчас.chat?.length))) return false;
        await как.call(ctx);
        // Своё Таверна закончила — значит, флаг снят. Стоит — нас обогнали, и она нас бросила.
        if (!т?.isChatSaving) return true;
      }
      return false;
    } finally { if (ждёт === моё) ждёт = null; }
  })();
  ждёт = моё;
  идёт = моё.дело;
  return моё.дело;
}
