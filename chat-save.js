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

// --- Мелкие записи HUD в данных чата --------------------------------------------
// Ступени доверия, заметки хода, исходы бросков лежат в данных чата, а Таверна ради них
// переписывает весь файл — десятки мегабайт. Пока пишется ответ, такие просьбы копятся
// и уходят одной записью после него: в эти секунды запись тормозила сам текст.
// Нажал игрок — пишем сразу, как раньше.
const ПОСЛЕ_НАЖАТИЯ_МС = 3000, ПОСЛЕ_ОТВЕТА_МС = 1200, ЖДАТЬ_ОТВЕТА_МС = 180000;
let пишется = () => false, нажато = 0, отложено = null, предел = 0;
const записать = (ctx) => (ctx?.saveMetadataDebounced || ctx?.saveMetadata)?.call(ctx);

/** Сохранить записи HUD в данных чата: сразу, а посреди ответа — после него. */
export function сохранитьМету(ctx) {
  if (Date.now() - нажато < ПОСЛЕ_НАЖАТИЯ_МС || !пишется()) return записать(ctx);
  отложено = чейЧат(ctx);
  // Конец ответа мог и не прийти: дольше трёх минут запись не держим.
  if (!предел) предел = setTimeout(отдатьМету, ЖДАТЬ_ОТВЕТА_МС);
}

function отдатьМету() {
  clearTimeout(предел); предел = 0;
  const чат = отложено; отложено = null;
  if (чат === null) return;
  const ctx = globalThis.SillyTavern?.getContext?.();
  if (ctx && чейЧат(ctx) === чат) try { записать(ctx); } catch (_) { /* со следующим сохранением чата */ }
}

/** Подключает к странице: ответИдёт — пишет ли Таверна ответ, es и et — её события. */
export function следитьЗаОтветом(ответИдёт, es, et) {
  пишется = () => { try { return !!ответИдёт(); } catch (_) { return false; } };
  for (const имя of ['MESSAGE_RECEIVED', 'GENERATION_STOPPED', 'GENERATION_ENDED']) if (es && et?.[имя]) es.on(et[имя], () => { if (отложено !== null) setTimeout(отдатьМету, ПОСЛЕ_ОТВЕТА_МС); });
  // Телефон заблокировали или ушли в другую программу: страницу могут закрыть, ждать нельзя.
  globalThis.document?.addEventListener?.('visibilitychange', () => { if (document.visibilityState === 'hidden') отдатьМету(); });
  // «Отправить» — не нажатие в HUD: после него как раз и начинается ответ. Нажатия самих
  // программ (isTrusted: false) — тоже не игрок.
  for (const тип of ['click', 'change']) globalThis.document?.addEventListener?.(тип, (e) => { if (e.isTrusted !== false && !e.target?.closest?.('#send_form, #form_sheld, .swipe_left, .swipe_right')) нажато = Date.now(); }, true);
}
