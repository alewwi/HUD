// hud-manager/tests/fetus-parents.mjs
//
// Подписи родителей в чертах малыша (render/fetus.js): у того, кто вынашивает,
// подпись по полу — у омеги-мужчины (омегаверс) это «Папа», не «Мама»; оба
// одного пола — рядом имя. Пол берёт контекстБеременности (render/character.js).
// Без браузера: node tests/fetus-parents.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Зоя', name2: 'Тимур', chatId: 'плоды', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const Co = await м('render/conception.js');
const F = await м('render/fetus.js');
const Ch = await м('render/character.js');
Object.assign(settings, { enablePregnancy: true, fieldsOff: [] });

const К = /[а-яё]/i;
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };
const подписи = (html) => [...html.matchAll(/<span class="who"><i aria-hidden="true">(.)<\/i>([^<]+)(?:<em class="whose"[^>]*> · ([^<]+)<\/em>)?<\/span>/g)].map(m => m[1] + m[2] + (m[3] ? '·' + m[3] : ''));

// Беременность у кого-то есть — блок плодов рисуется.
Co.исходЗачатия('char:Тимур', { шанс: .5, бросок: 1 }, 'dt: 10.09.2028, 21:00, спальня; pr: Демид; ak: секс');
const блок = (родители) => F.блокПлодов('char:Тимур', { вСюжете: true, родители });

{
  const п = подписи(блок(null));
  проверить('без сведений о поле — как раньше: ♀Мама и ♂Папа', п.join(',') === '♀Мама,♂Папа', п);
  const п2 = подписи(блок({ мама: { имя: 'Зоя', пол: 'f' }, папа: { имя: 'Демид', пол: 'm' } }));
  проверить('женщина и мужчина — ♀Мама и ♂Папа, без имён', п2.join(',') === '♀Мама,♂Папа', п2);
  const п3 = подписи(блок({ мама: { имя: 'Тимур', пол: 'm' }, папа: { имя: 'Демид', пол: 'm' } }));
  проверить('омега-мужчина вынашивает от альфы-мужчины — два «Папы» с именами', п3.join(',') === '♂Папа·Тимур,♂Папа·Демид', п3);
  const п4 = подписи(блок({ мама: { имя: 'Тимур', пол: 'm' }, папа: { имя: 'Зоя', пол: 'f' } }));
  проверить('омега-мужчина и альфа-женщина — ♂Папа и ♀Мама', п4.join(',') === '♂Папа,♀Мама', п4);
  const п5 = подписи(блок({ мама: { имя: 'Тимур', пол: 'm' }, папа: { имя: '', пол: '' } }));
  проверить('отец неизвестен — два «Папы» не путаются: у вынашивающего пометка', п5.join(',') === '♂Папа·вынашивает,♂Папа', п5);
  const п6 = подписи(блок({ мама: { имя: 'Зоя', пол: 'f' }, папа: { имя: 'Ада', пол: 'f' } }));
  проверить('две женщины — две «Мамы» с именами', п6.join(',') === '♀Мама·Зоя,♀Мама·Ада', п6);
  const п7 = подписи(блок({ мама: { имя: '<b>Тимур</b>', пол: 'm' }, папа: { имя: 'Демид', пол: 'm' } }));
  проверить('имя экранируется', !/<b>Тимур/.test(блок({ мама: { имя: '<b>Тимур</b>', пол: 'm' }, папа: { имя: 'Демид', пол: 'm' } })), п7);
  проверить('поля ввода остались mama/papa — запись черт не сломана', /data-trait="mama"/.test(блок(null)) && /data-trait="papa"/.test(блок(null)));
}

{
  // Пол из HUD: контекстБеременности узнаёт его по «Внешности».
  const тимур = { Имя: 'Тимур', Внешность: 'М, 27, высокий', 'Вторичный пол': 'ss: omega' };
  const лука = { Имя: 'Демид', Внешность: 'М, 30, широкие плечи' };
  const к = Ch.контекстБеременности(тимур, 'char:Тимур', 'wk: 20; fa: Демид', [{ имя: 'Тимур', данные: тимур }, { имя: 'Демид', данные: лука }]);
  проверить('контекст: вынашивает Тимур, пол m', к.родители && к.родители.мама.имя === 'Тимур' && к.родители.мама.пол === 'm', JSON.stringify(к.родители));
  проверить('контекст: отец Демид, пол m', к.родители.папа.имя === 'Демид' && к.родители.папа.пол === 'm', JSON.stringify(к.родители));
  const зоя = { Имя: 'Зоя', Внешность: 'Ж, 25' };
  const к2 = Ch.контекстБеременности(зоя, 'char:Зоя', 'wk: 20; fa: Демид', [{ имя: 'Зоя', данные: зоя }, { имя: 'Демид', данные: лука }]);
  проверить('контекст: обычная пара — f и m', к2.родители.мама.пол === 'f' && к2.родители.папа.пол === 'm', JSON.stringify(к2.родители));
  const к3 = Ch.контекстБеременности(зоя, 'char:Зоя', 'wk: 20; fa: незнакомец', [{ имя: 'Зоя', данные: зоя }]);
  проверить('контекст: отца нет среди людей — пол пустой, ничего не падает', к3.родители.папа.пол === '', JSON.stringify(к3.родители));
  const тимур2 = { Имя: 'Тимур', Внешность: 'М, 27' };
  for (const заглушка of ['unknown', 'неизвестно', '?', '—']) {
    const к4 = Ch.контекстБеременности(тимур2, 'char:Тимур', `wk: 20; fa: ${заглушка}`, [{ имя: 'Тимур', данные: тимур2 }]);
    проверить(`контекст: «fa: ${заглушка}» — не имя`, к4.родители.папа.имя === '', JSON.stringify(к4.родители));
  }
}

{
  // Найденные черты в полях — на языке интерфейса, и HUD узнаёт их обратно.
  const I = await м('i18n.js');
  await I.загрузитьАнглийский(); // словарь грузится по надобности
  const { узнатьЧерты } = await м('render/fertility.js');
  const найдено = { мама: ['голубые глаза, светлые волосы'], папа: ['brown eyes, dark hair'] };
  const поля = (черты = null) => [...F.блокПлодов('char:Тимур', { вСюжете: true, найдено, черты }).matchAll(/data-found="([^"]*)" value="([^"]*)"/g)].map(m => [m[1], m[2]]);
  const былЯзык = settings.language;
  проверить('русский: в полях русские черты', JSON.stringify(поля()) === JSON.stringify([['голубые глаза, светлые волосы', 'голубые глаза, светлые волосы'], ['карие глаза, тёмные волосы', 'карие глаза, тёмные волосы']]), JSON.stringify(поля()));
  settings.language = 'en'; I.применитьЯзык('en', null);
  проверить('английский: в полях английские черты, запись не тронута', JSON.stringify(поля()) === JSON.stringify([['blue eyes, fair hair', 'blue eyes, fair hair'], ['brown eyes, dark hair', 'brown eyes, dark hair']]), JSON.stringify(поля()));
  проверить('английский: своё значение игрока не переписано', поля({ мама: 'зелёные глаза', папа: '' })[0].join('|') === 'blue eyes, fair hair|зелёные глаза', JSON.stringify(поля({ мама: 'зелёные глаза', папа: '' })));
  проверить('английский: ничего не найдено — поле пустое', /data-found="" value=""/.test(F.блокПлодов('char:Тимур', { вСюжете: true, найдено: { мама: [], папа: [] } })));
  for (const [вид, слова] of [['глаза', ['карие', 'зелёные', 'серые', 'голубые']], ['волосы', ['чёрные', 'тёмные', 'русые', 'рыжие', 'светлые']]])
    for (const слово of слова) { const en = I.тМодели(`${слово} ${вид}`); проверить(`«${en}» узнаётся как «${слово} ${вид}»`, !К.test(en) && узнатьЧерты(en)[вид] === слово, en); }
  settings.language = былЯзык; I.применитьЯзык('ru', null);
}

console.log(`\nfetus-parents.mjs  проверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
