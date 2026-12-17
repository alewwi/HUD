// hud-manager/tests/date-prep.mjs
//
// Подготовка к встречам (render/holiday-lore.js, render/holiday-prep.js):
// принятое приглашение с датой — свидание, ужин — встаёт в «Начать
// подготовку?» как праздник: план от модели, шаги, «сегодня» в сам день.
// Без модели: node tests/date-prep.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел(), dispatchEvent() {} };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'встреча', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const H = await м('render/holiday-lore.js'), Pr = await м('render/holiday-prep.js'), N = await м('turn-notes.js');
Object.assign(settings, { enableInvitations: true, holidayPrepDays: 7, datePrep: true, enableEraHolidays: false, holidayGen: false, enableFairs: false, prepTracking: 'list' });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

const дата = (д, м, г = 2025) => Date.UTC(г, м - 1, д);
const приглашение = (ответ) => ({ id: 'глеб|ужин в «маяке»', кто: 'Глеб', что: 'ужин в «Маяке»', когда: '14.03, 19:00', дата: дата(14, 3) + 19 * 36e5, индекс: 1, ответ });
контекст.chatMetadata = { tavernosHudNotes: { приглашения: [приглашение('yes')] } };

проверить('принятые приглашения с датой', N.принятыеПриглашения().length === 1 && N.принятыеПриглашения()[0].кто === 'Глеб');
const п = H.плашкаПодготовки('10.03.2025');
проверить('плашка: встреча через 4 дня, с кем и «Начать подготовку?»', /ужин в «Маяке»/.test(п) && /Глеб · через 4 дня/.test(п) && /Начать подготовку\?/.test(п), п);
const данные = JSON.parse((п.match(/data-hol-prep="([^"]*)"/) || [])[1].replace(/&quot;/g, '"').replace(/&laquo;|&raquo;/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
проверить('данные окна: встреча и кто', данные.встреча === true && данные.кто === 'Глеб' && /accepted Глеб's invitation/.test(данные.текст), JSON.stringify(данные));
const { user } = Pr.промптПодготовки({ имя: 'ужин в «Маяке»', через: 4, встреча: true, кто: 'Глеб' });
проверить('промпт плана: встреча, что надеть, подарок, только сторона игрока', /A meeting with Глеб — «ужин в «Маяке»» — comes in 4 days/.test(user) && /what to wear, a small gift/.test(user) && /never what the other person does or feels/.test(user), user);

контекст.chatMetadata = { tavernosHudNotes: { приглашения: [приглашение('no')] } };
проверить('отказались — к встрече не готовимся', !/ужин в «Маяке»/.test(H.плашкаПодготовки('10.03.2025')));
контекст.chatMetadata = { tavernosHudNotes: { приглашения: [приглашение('yes')] } };
settings.datePrep = false;
проверить('настройка выключена — плашки нет', !/ужин в «Маяке»/.test(H.плашкаПодготовки('10.03.2025')));
settings.datePrep = true;
проверить('за пределами окна (через 10 дней) — ещё не спрашиваем', !/Начать подготовку/.test(H.плашкаПодготовки('04.03.2025')));

// Шаги плана сохранены и модель их ведёт; в сам день — что успели.
H.сохранитьПодготовку(данные.ключ, ['Забрать платье из химчистки', 'Купить ему значок с маяком'], { вести: true, показ: true, дата: данные.дата, имя: данные.имя, модели: данные.модели });
const до = H.заметкаПодготовки(дата(12, 3)).join('\n');
проверить('за два дня: открытые шаги плана для модели', /Preparation for «ужин в «Маяке»» \(in 2 days/.test(до) && /Купить ему значок/.test(до), до);
const вДень = H.заметкаПодготовки(дата(14, 3)).join('\n');
проверить('в сам день: что успели и что нет', /Today is «ужин в «Маяке»»/.test(вДень) && /not done/.test(вДень), вДень);

// Лорбуки в окнах праздников, мест и доставки: index.js отдаёт записи целиком
// (как ассистенту), а в запрос должен уйти их текст, не «[object Object]».
{
  const былаСвязь = H.связьПраздников();
  H.подключитьПраздники({ лорбуки: async () => [
    { name: 'Мир', entries: [{ uid: 1, content: 'В городе чтят День фонарей.' }, { uid: 2, content: '  ' }, 'Старая строка'] },
    { name: 'Пустая', entries: [{ uid: 3, content: '' }] },
  ] });
  const книги = await H.связьПраздников().лорбуки(['Мир', 'Пустая'], '', true);
  const лор = книги.map(к => `## ${к.name}\n${к.entries.join('\n\n')}`).join('\n\n');
  проверить('лорбуки для праздников — текстом записей, без «[object Object]»', /День фонарей/.test(лор) && /Старая строка/.test(лор) && !/object Object/.test(лор) && книги.length === 1 && книги[0].entries.length === 2, лор);
  H.подключитьПраздники(былаСвязь);
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
