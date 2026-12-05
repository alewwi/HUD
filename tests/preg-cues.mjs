// hud-manager/tests/preg-cues.mjs
//
// Приметы беременности в живых деталях (body-cues.js, группа cuep):
// своя галка «Приметы беременности» (settings.pregnancyCues), свои глубокие
// значения nt.cuep.* / nt.cuepu.*, общая пауза семьи (срок, шевеления,
// схватки, гнездование и тяга не идут друг за другом), частота — из настройки
// частоты живых деталей. Без модели: node tests/preg-cues.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'берем', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const N = await м('turn-notes.js');
const Б = await м('body-cues.js');
const Г = await м('deep-fields.js');
const ИСХОДНЫЕ = { enableBodyCues: true, enableIntimacyCues: true, enableIntimacyExtras: true, enablePregnancy: true, bodyCuesPlayer: true, pregnancyCues: true, nsfwPrompt: 'always', fieldsOff: [], cueRhythm: 'normal' };
Object.assign(settings, ИСХОДНЫЕ);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 600)); } else console.log('✓', что); };

const деталиИз = (заметка) => (String(заметка).match(/Living details for this reply[^\n]*/) || [''])[0];
const БЕРЕМ = /— (?:pregnancy|the baby moving|practice contractions|the last weeks of pregnancy|pregnancy craving)\b/;
function новыйЧат() { контекст.chatMetadata = {}; контекст.chat = [{ is_user: false, mes: 'привет' }]; return контекст.chat; }
function ход(чат, снимок) {
  чат.push({ is_user: true, mes: 'ход' });
  const з = N.заметкиХода({ чат, снимок, тип: 'normal', nsfw: true });
  чат.push({ is_user: false, mes: 'ответ' });
  return String(з || '');
}
// Срок 36 недель: подходят все пять (срок, шевеления, схватки, гнездование, тяга).
const сцена = ({ wk = 36, knw = 'Глеб', crv = 'солёные огурцы', us = null, Bs = 'eng: 70; sat: 70' } = {}) => ({ sc: { Dt: '01.03.2027', T: '15:00' },
  ...(us ? { us } : {}),
  cs: [{ N: 'Тая', sx: 'ж', Ap: 'Ж, 28', Bs, Prg: `wk: ${wk}; knw: ${knw}; crv: ${crv}` }] });
const прогон = (снимок, n = 30, чат = новыйЧат()) => { const з = []; for (let i = 0; i < n; i++) з.push(ход(чат, typeof снимок === 'function' ? снимок(i) : снимок)); return з; };
const лента = (заметки, re = БЕРЕМ) => заметки.map(з => (re.test(деталиИз(з)) ? 1 : 0)).join('');
const промежутки = (л) => { const и = [...л].map((c, i) => (c === '1' ? i : -1)).filter(i => i >= 0); return и.slice(1).map((x, k) => x - и[k]); };

// --- Описание примет ---
{
  const все = Б.ПРИМЕТЫ.filter(п => п.семья === 'preg');
  проверить('пять примет беременности в своей группе cuep и семье preg', ['preg', 'kick', 'bhx', 'nest', 'crave'].every(к => все.some(п => п.к === к && п.гр === 'cuep')), все.map(п => п.к + ':' + п.гр).join(' '));
  const примеры = все.flatMap(п => { const с = (срок) => ({ срок, знают: true, тяга: 'x' }); return [10, 20, 26, 36].flatMap(с2 => (typeof п.прим === 'function' ? п.прим(с(с2)) : п.прим).flat()); });
  проверить('в примерах нет клише «рука на животе» и второго человека', !примеры.some(т => /hand (?:resting )?(?:on|to|under) the (?:belly|stomach)|someone'?s hand|their hand to/i.test(т)), примеры.join(' | '));
  проверить('в примерах нет привязки к утру (сцена может быть ночью)', !примеры.some(т => /\bmorning\b|before getting up/i.test(т)));
}

// --- Частота: одна примета беременности за паузу ---
{
  const заметки = прогон(сцена(), 36);
  const л = лента(заметки);
  проверить('приметы беременности идут (срок 36, знают)', л.includes('1'), л);
  проверить('между приметами беременности не меньше паузы «Обычно» (6 ответов)', промежутки(л).every(п => п >= 6), л);
  проверить('…а за 36 ответов их не меньше трёх (семья не глушит себя)', (л.match(/1/g) || []).length >= 3, л);
  const виды = new Set(заметки.map(з => (деталиИз(з).match(БЕРЕМ) || [''])[0]).filter(Boolean));
  проверить('по очереди разные приметы, а не одна и та же (за 36 ответов — не меньше четырёх видов)', виды.size >= 4, заметки.map(з => (деталиИз(з).match(БЕРЕМ) || ['·'])[0].replace('— ', '')).join(' / '));
  // Голод при беременности — свободные ответы достаются и другим приметам.
  const голод = прогон(сцена({ Bs: 'eng: 70; sat: 8' }), 24);
  проверить('голод не вытеснен беременностью', голод.some(з => /— hunger/.test(деталиИз(з))), голод.map(деталиИз).filter(Boolean).join(' || '));
}
{
  const сколько = {};
  for (const режим of ['rare', 'normal', 'often']) {
    settings.cueRhythm = режим;
    const л = лента(прогон(сцена(), 40));
    сколько[режим] = { n: (л.match(/1/g) || []).length, мин: Math.min(...промежутки(л)), л };
  }
  settings.cueRhythm = 'normal';
  проверить('«Реже» — реже, «Чаще» — чаще', сколько.rare.n < сколько.normal.n && сколько.normal.n <= сколько.often.n, JSON.stringify(сколько));
  проверить('пауза семьи по режиму: Реже ≥ 10, Чаще ≥ 4', сколько.rare.мин >= 10 && сколько.often.мин >= 4, JSON.stringify(сколько));
}

// --- Тайна, галка и глубокие значения ---
{
  const л = лента(прогон(сцена({ knw: 'никто' }), 20));
  проверить('никто не знает — ни одной приметы беременности', !л.includes('1'), л);
  // Все слова «никто», что пишут модели (общий словарь никтоНеЗнает).
  for (const knw of ['пока никто', 'not yet', 'unknown', '-', 'никого', 'никто в сюжете', 'Nobody.']) {
    const л2 = лента(прогон(сцена({ knw }), 12));
    проверить(`knw «${knw}» — тайна, примет нет`, !л2.includes('1'), л2);
  }
  const кроме = лента(прогон(сцена({ knw: 'никто, кроме Глеба' }), 12));
  проверить('knw «никто, кроме Глеба» — знают, приметы есть', кроме.includes('1'), кроме);
}
{
  settings.pregnancyCues = false;
  const заметки = прогон(сцена({ Bs: 'eng: 70; sat: 8' }), 20);
  проверить('галка «Приметы беременности» снята — ни одной', !лента(заметки).includes('1'), лента(заметки));
  проверить('…а остальные живые детали идут (голод)', заметки.some(з => /— hunger/.test(деталиИз(з))));
  const секс = { sc: { Dt: '01.03.2027', T: '23:00' }, cs: [{ N: 'Тая', sx: 'ж', Ap: 'Ж, 28', Prg: 'wk: 32; knw: Глеб', W: 'ph: 2; pr: Глеб' }, { N: 'Глеб', sx: 'м', Ap: 'М, 30', W: 'ph: 2; pr: Тая' }] };
  проверить('галка снята — и живота беременной в близости нет', !прогон(секс, 12).some(з => /pregnant belly/.test(з)));
  settings.pregnancyCues = true;
  проверить('галка стоит — живот беременной в близости есть', прогон(секс, 12).some(з => /pregnant belly/.test(з)));
}
{
  settings.fieldsOff = ['nt.cuep.kick', 'nt.cuep.bhx', 'nt.cuep.nest', 'nt.cuep.crave'];
  const заметки = прогон(сцена(), 30);
  проверить('глубокая: выключены kick/bhx/nest/crave — идёт только срок', заметки.some(з => /— pregnancy/.test(деталиИз(з))) && !заметки.some(з => /the baby moving|practice contractions|last weeks|craving/.test(деталиИз(з))), заметки.map(деталиИз).filter(Boolean).join(' || '));
  settings.fieldsOff = ['nt.cuep'];
  проверить('глубокая: вся группа «Беременность» выключена — ни одной', !лента(прогон(сцена(), 20)).includes('1'));
  settings.fieldsOff = ['nt.cue'];
  проверить('«Тело и самочувствие» выключено целиком — беременность идёт (своя группа)', лента(прогон(сцена(), 20)).includes('1'));
  settings.fieldsOff = [];
}
{
  // Игрок беременна: своя группа nt.cuepu.
  const сИгроком = () => ({ sc: { Dt: '01.03.2027', T: '15:00' }, us: { Bs: 'eng: 70', Prg: 'wk: 30; knw: Глеб' }, cs: [{ N: 'Глеб', sx: 'м', Ap: 'М, 30', Bs: 'eng: 70' }] });
  const есть = (заметки) => заметки.some(з => /Вера — (?:pregnancy|the baby moving|practice contractions)/.test(деталиИз(з)));
  проверить('игрок беременна — приметы про игрока есть', есть(прогон(сИгроком(), 20)));
  settings.fieldsOff = ['nt.cuepu'];
  проверить('nt.cuepu выключено — про игрока нет', !есть(прогон(сИгроком(), 20)));
  settings.fieldsOff = ['nt.cuep'];
  проверить('nt.cuep (персонажи) выключено — про игрока всё равно есть', есть(прогон(сИгроком(), 20)));
  settings.fieldsOff = [];
}

// --- Каталог и перенос старых выключений ---
{
  проверить('в каталоге есть nt.cuep.* и nt.cuepu.*', ['preg', 'kick', 'bhx', 'nest', 'crave'].every(к => Г.ВСЕ_ПУТИ.includes('nt.cuep.' + к) && Г.ВСЕ_ПУТИ.includes('nt.cuepu.' + к)));
  проверить('в «Теле» беременности больше нет', !Г.ВСЕ_ПУТИ.some(п => /^nt\.cueu?\.(?:preg|kick|bhx|nest|crave)$/.test(п)));
  const п = Г.перенестиПриметыБеременности;
  проверить('перенос: nt.cue.preg → nt.cuep.preg, nt.cueu.crave → nt.cuepu.crave', JSON.stringify(п(['nt.cue.preg', 'nt.cueu.crave', 'nt.cx.org'])) === JSON.stringify(['nt.cue.preg', 'nt.cueu.crave', 'nt.cx.org', 'nt.cuep.preg', 'nt.cuepu.crave']), JSON.stringify(п(['nt.cue.preg', 'nt.cueu.crave', 'nt.cx.org'])));
  проверить('перенос: всё «Тело» выключено — и «Беременность»', п(['nt.cue']).includes('nt.cuep') && п(['nt.cueu']).includes('nt.cuepu'));
  проверить('перенос: другое не трогает, повтор не дублирует', JSON.stringify(п(['nt.cue.hunger'])) === '["nt.cue.hunger"]' && п(п(['nt.cue.preg'])).filter(x => x === 'nt.cuep.preg').length === 1);
  проверить('перенос: пусто и не массив — без ошибок', Array.isArray(п(undefined)) && п([]).length === 0);
}

Object.assign(settings, ИСХОДНЫЕ);
console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
