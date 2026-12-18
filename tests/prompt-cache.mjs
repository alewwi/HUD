// hud-manager/tests/prompt-cache.mjs
//
// Кэш провайдера (settings.hudPromptCache): начало запроса одно и то же от хода
// к ходу, отличия хода — в конце, и ни одна строка схемы не теряется.
// Без модели: node tests/prompt-cache.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').split(path.sep).join('/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, innerHTML: '', textContent: '', value: '', appendChild() {}, append() {}, setAttribute() {}, getAttribute: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, remove() {} });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
globalThis.SillyTavern = { getContext: () => ({ chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Глеб' }) };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (ф) => import('file:///' + ROOT + ф + '?v=' + v);
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const { settings } = await м('settings.js');
const P = await м('prompt.js'), К = await м('prompt-cache.js'), С = await м('hud-snapshot.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };

const HUD = { sc: { Dt: '12.05.2024' }, cs: [{ N: 'Вера' }], us: { N: 'Мари' }, wd: { zd: ['x'] }, phn: { wl: { inc: [], bil: [] } } };
const сцены = {
  обычная: {}, близость: { nsfw: true }, бой: { бой: true },
  'всё сразу': { nsfw: true, бой: true, дом: true, т: 'Вера беременна, кот спит, они ссорятся, его уволили, младенец 3 месяцев плачет' },
  мужчины: { hud: { ...HUD, cs: [{ N: 'Глеб', G: 'm', Sx: 'male' }] } },
  'первый ход': { hud: null },
};
let имя = 'Мари';
const макросы = (т) => т.replace(/\{\{user\}\}/g, () => имя).replace(/\{\{char\}\}/g, 'Глеб').replace(/\{\{if hudLast\}\}|\{\{\/if\}\}|\{\{hudLast(?:Keys)?\}\}/g, '');
function собрать(о, режим = 'reply') {
  const hud = 'hud' in о ? о.hud : HUD, т = о.т || 'Привет, сегодня гуляем в парке';
  P.подключить({ сверитьРоды() {}, последнийСнимокОбъект: () => hud, последнийHUDКакЕсть: () => hud, домЗаписан: () => !о.дом, беременнаВнеСцены: () => false, текстыДляДетской: () => ({ карточка: '', сообщения: т, последние: т }) });
  const ход = макросы(P.buildDynamicPrompt({ nsfw: !!о.nsfw, бой: !!о.бой, режим }));
  const основа = макросы(P.buildDynamicPrompt({ ...С.основаПоНастройкам(), основаКэша: true, режим }));
  return { ход, р: К.разрезатьИнструкцию(ход, основа, режим) };
}
const схемаХода = (т) => т.slice(0, т.indexOf('\n[/HUD]')).split('\n').filter(s => s.trim());

const было = JSON.parse(JSON.stringify(settings));
const вернуть = () => Object.assign(settings, JSON.parse(JSON.stringify(было)));
const наборы = {
  'по умолчанию': {}, 'разделы всегда целиком': { hudAutoSections: false }, 'короткая инструкция': { hudPromptShort: true }, 'подробный HUD': { detailBoost: 'all' },
  'английский': { language: 'en' }, 'всегда всё': { nsfwPrompt: 'always', babiesOpen: 'always' }, 'никогда': { nsfwPrompt: 'never', combatPrompt: 'never' },
  'два телефона': { phoneOwner: 'both' }, 'без памяти': { enableMemory: false }, 'без мира': { enableWorld: false }, 'без телефона': { enablePhone: false }, 'сжатие': { hudCompact: true },
};
for (const [набор, н] of Object.entries(наборы)) for (const режим of ['reply', 'regen']) {
  вернуть(); Object.assign(settings, н);
  const итог = Object.entries(сцены).map(([с, о]) => [с, собрать({ ...о, nsfw: н.nsfwPrompt === 'always' || (н.nsfwPrompt !== 'never' && о.nsfw), бой: н.combatPrompt !== 'never' && о.бой }, режим)]);
  const головы = new Set(итог.map(([, х]) => х.р.голова));
  проверить(`начало запроса одно на все сцены: ${набор}, ${режим}`, головы.size === 1 && итог.every(([, х]) => х.р.постоянная), итог.filter(([, х]) => !х.р.постоянная).map(([с]) => с).join());
  const потеряно = итог.flatMap(([с, х]) => { const весь = х.р.голова + '\n' + х.р.хвост; return схемаХода(х.ход).filter(s => !весь.includes(s.replace(/,\s*$/, ''))).map(s => с + ': ' + s.slice(0, 60)); });
  проверить(`ни одна строка хода не потеряна: ${набор}, ${режим}`, !потеряно.length, потеряно.join(' / '));
  const склеено = итог.flatMap(([с, х]) => схемаХода(х.ход).filter(s => /",\s{2,}"[A-Za-z]+"\s*:/.test(s)).map(s => с + ': ' + s.slice(0, 40)));
  проверить(`каждое поле схемы на своей строке: ${набор}, ${режим}`, !склеено.length, склеено.join(' / '));
}
вернуть();

{ // Что именно уходит в конец.
  const обычный = собрать({}).р, близость = собрать({ nsfw: true }).р, бой = собрать({ бой: true }).р;
  проверить('близость — в конце, а не в начале', /"Pos":/.test(близость.хвост) && !/"Pos":/.test(близость.голова) && !/"Pos":/.test(обычный.хвост));
  проверить('поля близости — в карточке персонажа', /In "cs":\n[\s\S]*"Pos":/.test(близость.хвост));
  проверить('бой — целым объектом, с закрытой скобкой', /At the top level of the HUD:\n \"cb\": \{[\s\S]*?\n \}/.test(бой.хвост), бой.хвост.slice(0, 900));
  проверить('отсылка ответа и отдельного запроса — разные', /Write your reply/.test(обычный.хвост) && !/Write your reply/.test(собрать({}, 'regen').р.хвост.slice(0, 300)));
  проверить('хвост закрыт один раз', (близость.хвост.match(/<\/hud_turn>/g) || []).length === 1 && !близость.хвост.includes('</hud_instructions>'));
}
{ // Раздел, которого в этом ходу нет.
  const шапка = '<hud_instructions>\n## 📐 RULES\n- 🩸 CYCLE: правило\n\n## 🧾 SCHEMA\n\n[HUD]\n```json\n{\n', низ = '\n}\n```\n[/HUD]\n</hud_instructions>';
  const о = шапка + ' "sc": {\n  "Dt": "дата",\n  "Tm": "время"\n },\n "cb": {\n  "st": "бой"\n }' + низ, х = шапка.replace('- 🩸 CYCLE: правило\n', '') + ' "sc": {\n  "Dt": "дата"\n }' + низ;
  const т = К.разрезатьИнструкцию(х, о);
  проверить('лишнее названо: поле, объект целиком, правило', т.постоянная && т.хвост.includes('Leave these keys out: "Tm" in "sc"; "cb".') && т.хвост.includes('do not apply now:\n- 🩸 CYCLE'), т.хвост);
  проверить('запятая после соседа — не отличие', !/"Dt"/.test(т.хвост));
  проверить('без отличий — добавки нет', !К.разрезатьИнструкцию(о, о).хвост.includes('SCHEMA CHANGES'));
  проверить('основы нет — голова этого хода', К.разрезатьИнструкцию(х).голова.includes('"Dt"') && К.разрезатьИнструкцию(х).постоянная === false);
  проверить('скобки не сошлись — голова этого хода, полная', (() => { const б = К.разрезатьИнструкцию(х.replace('"дата"', '"да"та"'), о); return !б.постоянная && б.голова.includes('"да"та"'); })());
}
{ // Имя с кавычкой и знаками замены.
  имя = 'Мари "Искра"'; const р = собрать({ nsfw: true }).р;
  проверить('кавычка в имени: инструкция полная', /"Pos":/.test(р.голова + р.хвост));
  имя = 'Мари $& $1'; проверить('«$&» в имени не портит текст', собрать({ nsfw: true }).р.хвост.includes('Мари $& $1'));
  имя = 'Мари';
}
{
  const с = [{ role: 'system', content: 'пресет' }, { role: 'user', content: 'привет' }];
  К.поставитьГолову(с, 'ГОЛОВА');
  проверить('голова — самое первое сообщение', с[0].content === 'ГОЛОВА' && с[0].role === 'system' && с.length === 3);
  проверить('пустой головы в запросе нет', К.поставитьГолову([{ role: 'user', content: 'x' }], '').length === 1);
}
console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
