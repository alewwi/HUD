// hud-manager/tests/species-edit.mjs
//
// Окно правки «Биологии вида» (species-edit.js). Без модели: node tests/species-edit.mjs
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
const { settings } = await м('settings.js'), В = await м('species.js'), С = await м('species-edit.js'), Б = await м('block-edit.js'), К = await м('edit-choices.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, typeof подр === 'string' ? подр : JSON.stringify(подр)); } };
settings.speciesMode = settings.speciesMode === 'off' ? 'on' : settings.speciesMode;
settings.speciesProfiles = [{ word: 'chimera', name: 'Химера', cycle: { on: true }, paths: [{ id: 'egg', name: 'Кладка' }, { id: 'live', name: 'Живорождение' }] }, { word: 'naga', name: 'Нага' }];
проверить('виды из настроек читаются', В.видыИзНастроек().length === 2, В.видыИзНастроек().map(x => x.word));
const с = С.схемаБиологии('chimera; est: on');
const путь = В.видыИзНастроек()[0].paths[0].id;
for (const s of ['chimera', 'chimera; est: on', 'chimera; est: on, day 3', `chimera; pth: ${путь}; lay: laid; hch: hatched; try: yes; shp: волчица`, 'empty'])
  проверить('туда и обратно: ' + s, с.собрать(с.разобрать(s)) === s, с.собрать(с.разобрать(s)));
проверить('незнакомая часть — текстом', с.разобрать('chimera; zzz: 1') === null && с.разобрать('chimera; просто слова') === null);
проверить('событие — «Да», вид — словом', К.узнатьКод(с.выборы[1], 'on') === 'on' && К.узнатьКод(с.выборы[4], 'laid') === 'laid' && К.узнатьКод(с.выборы[0], 'Химера') === 'chimera');
проверить('день без фазы не пишется', с.собрать(['naga', '', '4', '', '', '', '', '']) === 'naga');
проверить('правка: фаза и день понятны HUD', (() => { const е = В.событияПоля(с.собрать(['chimera', 'on', '3', путь, 'laid', '', '', ''])); return е.эструс && е.деньЭструса === 3 && е.кладка && !е.вылупление && е.путь; })());
проверить('«;» в форме тела не открывает новую часть', с.разобрать(с.собрать(['naga', '', '', '', '', '', '', 'змея; est: on']))[1] === '');
проверить('форма окна — части', Б.формаЗначения(['cs', 0, 'Sp'], 'naga').вид === 'части' && Б.формаЗначения(['us', 'Sp'], 'naga').вид === 'части');
console.log(`проверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
