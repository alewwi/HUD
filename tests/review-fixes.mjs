// hud-manager/tests/review-fixes.mjs
//
// Ревизия 01.12.2026: оборванный HUD с пустой строкой в дневнике, отметки
// флешбэка (старые по номеру и при свайпе), «завтрашний» в сроке нити,
// даты календаря «2024/10/17», «17-18 октября», «1-2 мая».
// Без модели: node tests/review-fixes.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'ревизия', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { hudБлоки } = await м('hud-block.js');
const В = await м('story-time.js');
const { сдвигДней } = await м('render/thread-due.js');
const { parseDayMonth } = await м('render/calendar.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

// --- Оборванный HUD -------------------------------------------------------------
{
  const хвост = (t) => { const б = hudБлоки(t)[0]; return б ? t.slice(б.index + б.length) : null; };
  const абзацы = 'Рассказ.\n[HUD]\n```json\n{"diary": "Первый абзац.\n\nВторой абзац.", "x": 1}\n```\nДальше рассказ.';
  проверить('пустая строка в дневнике — ещё данные', hudБлоки(абзацы)[0].inner.includes('Второй абзац.", "x": 1}'), hudБлоки(абзацы)[0].inner);
  проверить('рассказ после блока без [/HUD] — не HUD', хвост(абзацы).trim() === 'Дальше рассказ.', хвост(абзацы));
  const оборван = 'Р.\n[HUD]\n```json\n{"diary": "А.\n\nБ.", "b": {"c": 2\n\nСледующий ход.';
  проверить('обрыв вне строки — конец на пустой строке после дневника', хвост(оборван).trim() === 'Следующий ход.', хвост(оборван));
  const вСтроке = 'Р.\n[HUD]\n```json\n{"diary": "Первый абзац.\n\nСледующий ход: она вошла.';
  проверить('обрыв посреди строки — следующий ход не в HUD', хвост(вСтроке).includes('Следующий ход'), хвост(вСтроке));
  const скобка = 'Р.\n[HUD]\n{"a": {"b": 1}}, "c": 2}\n\nПроза дальше.';
  проверить('лишняя «}» в середине — не конец блока', hudБлоки(скобка)[0].inner.includes('"c": 2}') && хвост(скобка).trim() === 'Проза дальше.', хвост(скобка));
  const закрыт = 'Р.\n[HUD]\n```json\n{"diary": "А.\n\nБ."}\n```\n[/HUD]\nПроза.';
  проверить('закрытый блок не меняется', хвост(закрыт) === '\nПроза.', хвост(закрыт));
}

// --- Отметки флешбэка -----------------------------------------------------------
{
  const ход = (дата, когда) => ({ is_user: false, name: 'Глеб', send_date: когда, mes: 'Текст.\n[HUD]```json\n' + JSON.stringify({ sc: { Dt: дата, T: '20:00', L: 'дом' } }) + '\n```[/HUD]' });
  const игрок = (когда) => ({ is_user: true, name: 'Вера', send_date: когда, mes: 'Реплика.' });
  const c = [игрок('a1'), ход('16.01.2025', 'b1'), игрок('a2'), ход('16.01.2025', 'b2'), игрок('a3'), ход('16.01.2025', 'b3')];
  const прошлые = () => { В.сброситьКартуВремени(); return В.картаВремени(c).map((x, i) => (x && x.прошлое ? i : -1)).filter(i => i >= 0).join(','); };
  контекст.chat = c; контекст.chatMetadata = { hud_flashback: { 3: 'past' } };
  проверить('старая отметка по номеру читается', прошлые() === '3,5', прошлые());
  контекст.chatMetadata = {};
  В.отметитьХод(5, 'past');
  проверить('новая отметка — по дате хода', прошлые() === '5', JSON.stringify(контекст.chatMetadata));
  // Свайп: Таверна ставит send_date варианта, первый вариант остаётся в swipe_info[0].
  c[5].swipe_info = [{ send_date: 'b3' }, { send_date: 'b3-свайп' }];
  c[5].send_date = 'b3-свайп';
  проверить('отметка переживает свайп', прошлые() === '5', прошлые());
  В.отметитьХод(5, null);
  проверить('снятие после свайпа убирает отметку', прошлые() === '' && !контекст.chatMetadata.hud_flashback, JSON.stringify(контекст.chatMetadata));
  контекст.chatMetadata = {};
}

// --- Срок нити: слова дня -------------------------------------------------------
проверить('«завтрашний» — завтра', сдвигДней('к завтрашнему вечеру', 1) === 1, сдвигДней('к завтрашнему вечеру', 1));
проверить('«сегодняшний» — сегодня', сдвигДней('до сегодняшней ночи', 1) === 0, сдвигДней('до сегодняшней ночи', 1));
проверить('«завтрак» — не завтра', сдвигДней('после завтрака', 1) !== 1, сдвигДней('после завтрака', 1));
проверить('«послезавтра» — 2', сдвигДней('послезавтра', 1) === 2);

// --- Календарь ------------------------------------------------------------------
const дата = (s) => JSON.stringify(parseDayMonth(s));
проверить('2024/10/17', дата('2024/10/17') === '{"d":17,"mo":10,"y":2024}', дата('2024/10/17'));
проверить('2024.10.17', дата('2024.10.17') === '{"d":17,"mo":10,"y":2024}', дата('2024.10.17'));
проверить('17-18 октября 2024 — начало диапазона', дата('17-18 октября 2024') === '{"d":17,"mo":10,"y":2024}', дата('17-18 октября 2024'));
проверить('1-2 мая — май, не 2 января', дата('1-2 мая') === '{"d":1,"mo":5,"y":null}', дата('1-2 мая'));
проверить('17-18 October', дата('17-18 October') === '{"d":17,"mo":10,"y":null}', дата('17-18 October'));
проверить('10/17/2024 — американский порядок', дата('10/17/2024') === '{"d":17,"mo":10,"y":2024}', дата('10/17/2024'));
проверить('32.13 — не дата', parseDayMonth('32.13') === null, дата('32.13'));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
