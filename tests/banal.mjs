// Банальные ляпы: русские слова у границы \b, объект вместо строки, нелепое число раундов.
// node tests/banal.mjs
import fs from 'node:fs';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, appendChild() {}, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; } }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {} };
console.debug = console.info = () => {};
const КОРЕНЬ = new URL('../', import.meta.url);
const v = JSON.parse(fs.readFileSync(new URL('manifest.json', КОРЕНЬ), 'utf8')).version;
const м = (ф) => import(new URL(ф, КОРЕНЬ) + '?v=' + v);
let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, String(подробно).slice(0, 400)); } };

// В JavaScript \b не видит русских букв: /бар\b/ не находит «бар» никогда. Нужно (?![а-яё]).
const файлы = ['', 'render/'].flatMap(п => fs.readdirSync(new URL(п || '.', КОРЕНЬ)).filter(f => f.endsWith('.js') && f !== 'i18n-en.js').map(f => п + f));
const плохо = [];
for (const ф of файлы) fs.readFileSync(new URL(ф, КОРЕНЬ), 'utf8').split('\n').forEach((с, i) => {
  if (/^\s*(?:\/\/|\*)/.test(с)) return;
  if (/[а-яё](?:\?|\))*\\b|\[[^\]]*[а-яё]\][?*+]?\)?\\b|\\b(?:\(\?:|\()*\[?[а-яё]/i.test(с)) плохо.push(ф + ':' + (i + 1));
});
проверить('граница \\b не стоит у русских букв', !плохо.length, плохо.join(', '));
проверить('в таблице перевода нет строк без перевода', !/": null,/.test(fs.readFileSync(new URL('i18n-en.js', КОРЕНЬ), 'utf8')));

const { разобратьСообщение } = await м('render/msg-feed.js');
const с = разобратьСообщение('Вера -> Глеб: Привет, как ты? Вчера 10:00 ✓');
проверить('«Вчера 10:00» — время, а не хвост текста', с.текст === 'Привет, как ты?' && с.время === '10:00', JSON.stringify(с));
const текстИз = (т) => разобратьСообщение('Вера -> Глеб: ' + т).текст;
проверить('день внутри фразы остаётся словом', текстИз('Встретимся завтра 19:00') === 'Встретимся завтра' && текстИз('Ты был там вчера 10:00') === 'Ты был там вчера' && текстИз('Занят. Завтра 19:00') === 'Занят. Завтра');
проверить('сообщение из одного дня не пустеет', текстИз('Сегодня 09:15') === 'Сегодня');
проверить('«Yesterday, 10:00» — тоже время', текстИз('Hi! Yesterday, 10:00') === 'Hi!');
const { системыКарт } = await м('render/phone.js');
проверить('«р.» — рубли, «евр.» — нет', системыКарт('р.').length === 3 && системыКарт('100 р').length === 3 && системыКарт('динар').length !== 3);

// Объект там, где ждали строку: слова модели видны, «[object Object]» нет нигде.
const { parseHUDComplex } = await м('hud-parser.js');
const { развернутьКраткое, словами } = await м('hud-expand.js');
const hud = { sc: { T: '10:00', Tw: { ttl: 'Ключ', hap: 'нашёлся' } }, cs: [{ N: { name: 'Вера', age: 24 }, B: 'сидит', SS: { phase: 2 } }],
  me: { sec: [{ f: { text: 'Письмо спрятано' }, kn: [{ n: { name: 'Глеб' } }] }], mis: [{ ev: { text: 'Не дождались' }, v: [{ n: 'Вера', b: { x: 'забыли' } }] }] } };
const р = parseHUDComplex(JSON.stringify(hud)), т = JSON.stringify(р);
проверить('объект вместо строки: на экране слова', !т.includes('[object') && т.includes('Письмо спрятано') && т.includes('Не дождались') && р.characters[0]['Имя'] === 'Вера', т);
проверить('поле сцены объектом — обычная запись', т.includes('ttl: Ключ; hap: нашёлся'), т);
проверить('обычное имя не тронуто', parseHUDComplex('{"sc":{"T":"10:00"},"cs":[{"N":"Вера","B":"x"}]}').characters[0]['Имя'] === 'Вера');
const странный = parseHUDComplex(JSON.stringify({ sc: { T: '10:00', Tw: { ttl: 'Ключ', hap: { где: 'в часах', когда: 'днём' } } }, cs: [{ N: { title: 'Вера' }, B: 'x' }] }));
проверить('имя без поля «name» и вложенное поле сцены читаются', странный.characters[0]['Имя'] === 'Вера' && JSON.stringify(странный.scene).includes('hap: где — в часах, когда — днём') && !JSON.stringify(странный).includes('[object'), JSON.stringify(странный.scene));
проверить('словами: пусто, число, вложенное', словами(null) === '' && словами(5) === '5' && словами({ a: ['x', { b: 'y' }] }) === 'x; y');
const прошлый = { sc: { T: '09:00' }, cs: [{ N: 'Вера', B: 'x' }], me: { sec: [{ f: 'Старый секрет', stt: 'secret' }], fct: ['факт'] } };
const новый = JSON.parse(JSON.stringify(hud)); let развёрнут = null;
try { развёрнут = развернутьКраткое(новый, [прошлый], { память: ['sec', 'mis', 'fct'] }); } catch (e) { развёрнут = 'упало: ' + e.message; }
проверить('в сообщение не записывается «[object Object]»', !/\[object|упало/.test(JSON.stringify([развёрнут, новый])) && JSON.stringify(новый).includes('Письмо спрятано'), JSON.stringify([развёрнут, новый]));

// «Раунд 99999999» строил сто миллионов строк и вешал страницу.
const { раундыПоВремени } = await м('render/intimacy.js');
const t0 = performance.now();
const список = раундыПоВремени({ 'Раунд': '99999999', __датаСцены: '17.10.2024', __времяСцены: '21:40' });
проверить('нелепый номер раунда не вешает страницу', список.length < 100 && performance.now() - t0 < 1000, список.length);
проверить('обычные раунды — все по порядку', раундыПоВремени({ 'Раунд': '3' }).map(х => х.н).join() === '1,2,3');

console.log(провалов ? '✗ банальные ляпы' : '✓ банальные ляпы');
console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
