// Надёжное сохранение чата (chat-save.js): сохранение, начатое во время другого, не пропадает.
// Подставная Таверна ведёт себя как настоящая: ждёт чужое сохранение недолго и молча бросает своё.
import { readFileSync, readdirSync } from 'node:fs';
import { сохранитьЧат } from '../chat-save.js';

const ПРЯМОЙ = /\.(?:saveChat|saveChatConditional)\s*(?:\?\.)?\(|\.(?:saveChat|saveChatConditional)\.(?:bind|call|apply)/;

let всего = 0, плохо = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { плохо++; console.log('✗ ' + что, подробно); } };
const спать = (мс) => new Promise(r => setTimeout(r, мс));

function таверна({ пишет = 120, терпит = 40 } = {}) {
  const т = { isChatSaving: false, файл: null, раз: 0, брошено: 0, сбой: false };
  т.ctx = {
    chat: ['раз'], characterId: 1, chatId: 'чат',
    async saveChatConditional() {
      const край = Date.now() + терпит;
      while (т.isChatSaving) { if (Date.now() > край) { т.брошено++; return; } await спать(5); }
      т.isChatSaving = true;
      try { const снимок = т.ctx.chat.join(); await спать(пишет); if (т.сбой) throw new Error('сервер'); т.файл = снимок; т.раз++; } finally { т.isChatSaving = false; }
    },
  };
  т.сохранить = () => сохранитьЧат(т.ctx, { модульТаверны: async () => т });
  return т;
}

{ // Без очереди правка и правда пропадает — иначе проверять нечего.
  const т = таверна(), первое = т.ctx.saveChatConditional();
  т.ctx.chat.push('два'); await т.ctx.saveChatConditional(); await первое;
  проверить('сама Таверна второе сохранение бросает', т.файл === 'раз' && т.брошено === 1, т.файл);
}
{
  const т = таверна(), чужое = т.ctx.saveChatConditional();
  await спать(5); т.ctx.chat.push('два');
  проверить('дождались чужого сохранения', await т.сохранить() === true && т.файл === 'раз,два' && т.брошено === 0, т.файл);
  await чужое;
}
{
  const т = таверна(), дела = [];
  дела.push(т.сохранить()); await спать(30);
  for (const x of ['два', 'три', 'четыре']) { т.ctx.chat.push(x); дела.push(т.сохранить()); }
  await Promise.all(дела);
  проверить('правки во время сохранения — в файле, лишних сохранений нет', т.файл === 'раз,два,три,четыре' && т.раз === 2, т.файл + ' / ' + т.раз);
}
{ // Чужое сохранение влезло как раз между нашим ожиданием и записью: повторяем.
  const т = таверна(), своё = т.ctx.saveChatConditional;
  let влезло = false;
  т.ctx.saveChatConditional = async () => { if (!влезло) { влезло = true; void своё(); await спать(1); т.ctx.chat.push('два'); } return своё(); };
  проверить('нас обогнали — повторили', await т.сохранить() === true && т.файл === 'раз,два' && т.брошено === 1, т.файл);
}
{
  const т = таверна(); т.сбой = true;
  let беда = ''; await т.сохранить().catch(e => { беда = e.message; });
  т.сбой = false; т.ctx.chat.push('два');
  проверить('сбой виден, а следующее сохранение работает', беда === 'сервер' && await т.сохранить() && т.файл === 'раз,два', беда);
}
{
  const т = таверна();
  globalThis.SillyTavern = { getContext: () => ({ ...т.ctx, chatId: 'другой' }) };
  проверить('чат сменили — чужой не пишем', await т.сохранить() === false && т.раз === 0);
  globalThis.SillyTavern = { getContext: () => ({ ...т.ctx, chat: [] }) };
  проверить('чат грузится заново — пустым не затираем', await т.сохранить() === false && т.раз === 0);
  delete globalThis.SillyTavern;
}
проверить('сохранять нечем — не падаем', await сохранитьЧат({}) === false && await сохранитьЧат(null) === false);
{
  let раз = 0;
  проверить('без модуля Таверны сохраняет как раньше', await сохранитьЧат({ chat: [1], saveChat: async () => { раз++; } }) === true && раз === 1);
}
// Прямой вызов из HUD снова терял бы правки: в Таверне и saveChat у контекста — это saveChatConditional.
const корень = new URL('../', import.meta.url);
const модули = ['', 'render/', 'integrations/'].flatMap(п => { try { return readdirSync(new URL(п, корень)).filter(f => f.endsWith('.js')).map(f => п + f); } catch { return []; } });
const прямые = модули.filter(f => f !== 'chat-save.js' && ПРЯМОЙ.test(readFileSync(new URL(f, корень), 'utf8')));
проверить('все сохранения чата идут через очередь', модули.length > 200 && !прямые.length, прямые.join(', '));
проверить('проверка видит прямой вызов', ПРЯМОЙ.test('await ctx.saveChat();') && ПРЯМОЙ.test('ctx.saveChatConditional?.()') && !ПРЯМОЙ.test('ctx.saveChatDebounced()'));

console.log(плохо ? `Провалено: ${плохо} из ${всего}` : `✓ надёжное сохранение чата\nпроверок: ${всего}, провалов: 0`);
process.exit(плохо ? 1 : 0);
