// hud-manager/tests/key-thoughts-words.mjs
//
// Ключевые мысли (K) из одних эмодзи («👶; 👑; 🚀»): модель прочитала «к каждой
// мысли эмодзи» как «вместо мысли эмодзи». Проверка полноты (hud-check.js)
// считает такое поле пропуском — у персонажа, игрока и малыша, — а пустое или
// выключенное K не трогает. Промт прямо говорит «эмодзи и слова». Без модели:
// node tests/key-thoughts-words.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'ключевое', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const Ч = await м('hud-check.js');
const У = await м('utils.js');
Object.assign(settings, { enableDiary: false, autoInject: true });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 600)); } else console.log('✓', что); };

// --- Есть ли в пункте слова -------------------------------------------------------
проверить('одни эмодзи — слов нет', ['👶', ' 👑 ', '🚀', '👨‍👩‍👧', '🇷🇺', '3️⃣', '#️⃣', '👍🏽', '❤️', ''].every(п => !У.естьСлова(п)));
проверить('эмодзи и слова, слово без эмодзи, число — слова есть', ['👶 думает о сыне', 'власть', '🚀 launch', '💰 5000', '3️⃣ три дня'].every(У.естьСлова));

// --- Проверка полноты ---------------------------------------------------------------
const блок = (hud) => 'Текст ответа.\n\n[HUD]\n```json\n' + JSON.stringify(hud) + '\n```\n[/HUD]';
const персонаж = (K) => ({ N: 'Глеб Грей', C: 'рубашка', Th: 'Пусть собирает сумку.', Ex: 'xp: уйдут сразу; gt: ждёт', ...(K === undefined ? {} : { K }) });
const hud = { sc: { T: '16:31' }, cs: [персонаж('👶; 👑; 🚀')], us: { Th: 'Он не тронет малыша.', K: '🎒; 😰; 🍼' }, bb: [{ N: 'Лев', Th: 'Блестит!', K: '✨; 👀' }] };
const нет = Ч.чегоНеХватает(блок(hud));
проверить('K персонажа из одних эмодзи — пропуск с именем', нет.includes('ключевые мысли — одни эмодзи (Глеб Грей)'), JSON.stringify(нет));
проверить('K игрока из одних эмодзи — пропуск игрока', нет.includes('ключевые мысли — одни эмодзи (игрок)'), JSON.stringify(нет));
проверить('K малыша из одних эмодзи — пропуск малыша', нет.includes('впечатления — одни эмодзи (Лев)'), JSON.stringify(нет));
проверить('мысли и ожидание на месте — о них не тревожим', !нет.some(x => /^мысли|^ожидание/.test(x)), JSON.stringify(нет));
const дляМодели = Ч.чегоНеХватает(блок(hud), { дляМодели: true });
проверить('модели — код K и «эмодзи и слова», игрок — user', дляМодели.some(x => x.startsWith('K (') && /emoji followed by words/.test(x) && x.endsWith('(Глеб Грей)')) && дляМодели.some(x => x.startsWith('K (') && x.endsWith('(user)')), JSON.stringify(дляМодели));
проверить('в строке для модели нет кириллицы, кроме имён', дляМодели.every(x => !/[а-яё]/i.test(x.replace(/\([^()]*\)\s*$/, ''))), JSON.stringify(дляМодели));
const строки = Ч.строкиПропусков({ прошлый: блок(hud) });
проверить('напоминание на следующий ход называет K', строки.length === 1 && /Last HUD missed: .*K \(key thoughts/.test(строки[0]), JSON.stringify(строки));

const полный = { sc: { T: '16:31' }, cs: [персонаж('👶 думает о сыне; 👑 власть; 🚀 корабль')], us: { Th: 'мысль', K: '🎒 сумка; 😰 страх' }, bb: [{ N: 'Лев', Th: 'Блестит!', K: '✨ блестящие часы; 👀 чужой дядя' }] };
проверить('K со словами — пропусков нет', Ч.чегоНеХватает(блок(полный)).length === 0, JSON.stringify(Ч.чегоНеХватает(блок(полный))));
const частично = { sc: { T: '16:31' }, cs: [персонаж('👶 думает о сыне; 👑; 🚀')] };
проверить('хотя бы один пункт со словами — не тревожим', Ч.чегоНеХватает(блок(частично)).length === 0, JSON.stringify(Ч.чегоНеХватает(блок(частично))));
const безK = { sc: { T: '16:31' }, cs: [персонаж(undefined), персонаж('empty')], us: { Th: 'мысль' }, bb: [{ N: 'Лев', Th: 'Блестит!' }] };
проверить('K нет вовсе или «empty» (выключено, закреплено) — не тревожим', Ч.чегоНеХватает(блок(безK)).length === 0, JSON.stringify(Ч.чегоНеХватает(блок(безK))));
const списком = { sc: { T: '16:31' }, cs: [персонаж(['👶', '👑'])] };
проверить('K списком из одних эмодзи — тоже пропуск', Ч.чегоНеХватает(блок(списком)).includes('ключевые мысли — одни эмодзи (Глеб Грей)'));

// --- Промт ---------------------------------------------------------------------------
const промт = fs.readFileSync(ROOT + 'prompt.js', 'utf8');
проверить('схема K: эмодзи и слова, эмодзи в одиночку — не мысль', /"K": "\[key thoughts:[^"]*emoji followed by a few words[^"]*an emoji alone is not a thought/.test(промт));
проверить('схема K малыша: эмодзи и слова', /"K": "\[what occupies the child[^"]*emoji followed by a few words, never an emoji alone/.test(промт));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
