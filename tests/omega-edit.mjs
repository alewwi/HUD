// hud-manager/tests/omega-edit.mjs
//
// Окно правки «Вторичного пола» (omega-edit.js). Без модели: node tests/omega-edit.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, append() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел(), dispatchEvent() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.SillyTavern = { getContext: () => ({ chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб' }) };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js'), О = await м('omega-edit.js'), Ж = await м('render/omega-heat.js'), В = await м('render/omegaverse.js'), Б = await м('block-edit.js'), К = await м('edit-choices.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, typeof подр === 'string' ? подр : JSON.stringify(подр)); } };
const равно = (а, б) => JSON.stringify(а) === JSON.stringify(б);
for (const s of ['heat, day 2', 'heat', 'rut, day 1', 'rut', 'pre', 'pre, in 1 day', 'in 1 day', 'in 3 days', 'in 5 days', 'in 11 days', 'in 21 days', 'in 12 hours', 'in 2 weeks', 'in 1 month', 'over', 'none']) for (const гон of [false, true]) {
  const рус = О.жарСловами(s, гон);
  проверить('без латиницы: ' + s, s === 'none' || !/[a-z]/i.test(рус), рус);
  проверить(`HUD понимает «${рус}» так же, как «${s}»`, равно(Ж.разобратьЖар(рус), Ж.разобратьЖар(s)), [Ж.разобратьЖар(рус), Ж.разобратьЖар(s)]);
}
проверить('незнакомое — как есть', О.жарСловами('heat, ends in 2 days') === 'heat, ends in 2 days' && О.жарСловами('') === '');
settings.omegaKinds = [{ id: 'g', word: 'gamma', name: 'Гамма', base: 'alpha' }];
const с = О.выборВторичного();
проверить('пол списком и свой вид', К.узнатьКод(с, 'omega') === 'omega' && К.узнатьКод(с, 'gamma') === 'gamma' && с.варианты.at(-1)[1] === 'Гамма', с.варианты);
проверить('все коды списка понятны блоку', с.варианты.every(([к]) => В.видВторичногоПола('ss: ' + к)));
settings.language = 'en';
проверить('в английском интерфейсе — как писала модель', О.жарСловами('heat, day 2') === 'heat, day 2');
settings.language = 'ru';
проверить('форма окна — метки с подсказками', Б.формаЗначения(['cs', 0, 'Ov'], 'ss: omega').ov === true);
console.log(`проверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
