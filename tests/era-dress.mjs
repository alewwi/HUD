// hud-manager/tests/era-dress.mjs
//
// Современные виды в старинном платье (render/era-dress.js): в средневековье и
// средневековом фэнтези у «Эфира», «Пейджера», «Терминала» и других — свой
// облик и подпись, данные и нажатия на месте, в современности всё прежнее.
// Без модели: node tests/era-dress.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, append() {}, appendChild() {}, remove() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
globalThis.SillyTavern = { getContext: () => ({ chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Глеб' }) };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const в = JSON.parse(fs.readFileSync(КОРЕНЬ + 'manifest.json', 'utf8')).version;
await import('file:///' + КОРЕНЬ + 'index.js?v=' + в + '&t=' + Date.now());
const взять = (ф) => import('file:///' + КОРЕНЬ + ф + '?v=' + в);
const { settings } = await взять('settings.js');
const М = await взять('render/world-views.js');
const В = await взять('render/views.js');
const { buildOverheardHTML } = await взять('render/medieval.js');
const { английский } = await взять('i18n.js').then(м => м, () => ({}));
const английские = fs.readFileSync(КОРЕНЬ + 'i18n-en.js', 'utf8');

let всего = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { всего++; if (!ок) { провалов++; console.log('✗ ' + что, String(подр).slice(0, 400)); } };
const эпоха = (э) => { settings.era = э; };
const раз = (html, что) => html.split(что).length - 1;
// Парные теги сходятся: разметка вида не ломает соседей.
const целая = (html) => ['div', 'span', 'li', 'b', 'p', 'details', 'summary', 'article', 'button', 'svg', 'g', 'ol', 'ul', 'i', 'em', 'small', 'header', 'footer', 'aside'].filter(т => раз(html, `<${т}>`) + раз(html, `<${т} `) !== раз(html, `</${т}>`));

const ЗЛО = '<img src=x onerror=alert(1)>';
const статьи = [{ title: 'Мост открыт', body: 'Строили три года', bare: 'Строили три года' }, { title: 'Рынок переедет', body: 'К осени', bare: 'К осени' }, { title: 'Без подробностей', body: '', bare: '' }];
const город = [{ ключ: 'emergency', подпись: 'Тревога', текст: 'пожар на складе' }, { ключ: 'traffic', подпись: 'Заторы', текст: 'телеги у моста', баллы: 7 }, { ключ: 'transport', подпись: 'Извоз', текст: 'до часу ночи' }, { ключ: 'other', подпись: 'Прочее', текст: 'тихо' }];
const события = [{ ключ: 'concert', подпись: 'Концерт', название: 'Песни у реки', где: 'пристань, в пятницу' }, { ключ: 'неведомый', подпись: 'Событие', название: 'Без места', где: '' }];
const объявления = ['Отдам котят в добрые руки', 'Куплю телегу, т. 555-0199', 'Сдам угол'];
const люди = [{ name: 'Дождливый_кот', text: 'я узнавал', color: '#9c4a4a', initials: 'ДО' }, { name: 'BookWorm', text: 'это чудо', color: '#4a6a9c', initials: 'BO' }];
const ВИДЫ = [
  ['newsView', 'видНовостей', статьи, ['Мост открыт', 'Строили три года', 'Рынок переедет', 'К осени', 'Без подробностей'], { tv: ['ed-booth', 'air', 3], radio: ['ed-bell', 'tune', 3] }],
  ['cityView', 'видГорода', город, ['Тревога', 'пожар на складе', 'Заторы', 'телеги у моста', '7 из 10', 'Извоз', 'до часу ночи', 'Прочее', 'тихо'], { dispatch: ['ed-watch', 'ack', 4], signs: ['ed-stones', 'swing', 4], alert: ['ed-beacons', 'read', 4] }],
  ['eventsView', 'видАфиши', события, ['Концерт', 'Песни у реки', 'пристань, в пятницу', 'Событие', 'Без места'], { marquee: ['ed-fair', 'pick', 2], vinyl: ['ed-minstrel', 'play', 2] }],
  ['adsView', 'видОбъявлений', объявления, объявления, { pager: ['ed-pigeon', 'page', 2] }],
  ['commentsView', 'видКомментариев', люди, ['я узнавал', 'BookWorm', 'это чудо'], { stream: ['ed-tavern', 'hl', 2], forum: ['ed-moot', 'rep', 2], threads: ['ed-yards', 'like', 2] }],
];
const заразить = (данные) => данные.map(д => (typeof д === 'string' ? д + ЗЛО : Object.fromEntries(Object.entries(д).map(([к, з]) => [к, typeof з === 'string' && !['ключ', 'color'].includes(к) ? з + ЗЛО : з]))));

for (const [ключ, функция, данные, слова, виды] of ВИДЫ) {
  const блок = В.ВИДЫ_БЛОКОВ.find(б => б.ключ === ключ), подписи = new Set();
  for (const [вид, [класс, действие, сколько]] of Object.entries(виды)) {
    эпоха('modern');
    const новый = М[функция](данные, вид, 'Заголовок');
    проверить(`${ключ}.${вид}: в современности прежний вид`, новый.includes(`is-${вид}`) && !новый.includes('hud-ed'), новый);
    проверить(`${ключ}.${вид}: в современности прежняя подпись`, !(блок.подписи && блок.подписи()));
    for (const э of ['medieval', 'fantasy-medieval']) {
      эпоха(э);
      const html = М[функция](данные, вид, 'Заголовок');
      проверить(`${э} ${ключ}.${вид}: свой облик`, html.includes(`hud-ed ${класс}`) && !html.includes(`is-${вид}"`), html);
      проверить(`${э} ${ключ}.${вид}: все данные на месте`, слова.every(с => html.includes(с)), слова.filter(с => !html.includes(с)).join(', '));
      проверить(`${э} ${ключ}.${вид}: нажатия на месте`, раз(html, `data-wv="${действие}"`) === сколько, раз(html, `data-wv="${действие}"`));
      проверить(`${э} ${ключ}.${вид}: теги сходятся`, !целая(html).length, целая(html).join(', '));
      проверить(`${э} ${ключ}.${вид}: раздел и заголовок`, html.startsWith('<div class="hud-world-section') && html.includes('<div class="hud-world-title">Заголовок</div>') && html.includes('data-wv-block='));
      проверить(`${э} ${ключ}.${вид}: опасный текст экранирован`, !М[функция](заразить(данные), вид, 'Заголовок').includes('<img'));
      проверить(`${э} ${ключ}.${вид}: одна запись и пусто`, М[функция](данные.slice(0, 1), вид, 'З').includes(класс) && М[функция]([], вид, 'З') === '');
      const подпись = блок.подписи()?.[вид];
      проверить(`${э} ${ключ}.${вид}: своя подпись`, подпись && подпись !== блок.виды[вид], подпись);
      проверить(`${ключ}.${вид}: подпись есть по-английски`, английские.includes(`"${подпись}": "`), подпись);
      подписи.add(подпись);
    }
  }
  проверить(`${ключ}: подписи не повторяются`, подписи.size === Object.keys(виды).length);
}
эпоха('medieval');
проверить('степень тревоги видна', /al is-hi[\s\S]*al is-mid[\s\S]*al is-lo/.test(М.видГорода(город, 'alert', 'З')));
проверить('контакт в записке голубя', /<b>555-0199<\/b>/.test(М.видОбъявлений(объявления, 'pager', 'З')));
проверить('одна записка — без стрелок', !М.видОбъявлений(['Сдам угол'], 'pager', 'З').includes('data-wv="page"'));
проверить('сценка подписана римской цифрой', М.видНовостей(статьи, 'tv', 'З').includes('data-tag="Сценка III"'));

// Подслушанное: пара «Перехватов» в старине.
const ов = [
  { kind: 'talk', where: 'в конюшне', how: 'через щель', time: 'после вечерни', lines: ['Глеб: Узнай, кто это.', 'Вера: Не [неразборчиво] узнает.'] },
  { kind: 'letter', where: 'на столе', how: 'горячим ножом', time: 'утром', from: 'София Грей', to: 'Аббат', seal: 'чёрный воск', lines: ['Святой отец, прошу вас.'] },
];
const голый = (html) => html.replace(/[\u200b-\u200d\u2060\ufeff]/g, '');
const облики = new Set();
for (const э of ['medieval', 'fantasy-medieval']) for (const [вид, класс] of [['term', 'ed-cipher'], ['sten', 'ed-spy'], ['reel', 'ed-steam']]) {
  эпоха(э); settings.interceptsView = вид;
  const html = голый(buildOverheardHTML(ов, 'проба', true));
  облики.add(html);
  проверить(`${э} ${вид}: свой облик`, html.includes(`hud-overheard hud-mv hud-ed ${класс}`), html);
  проверить(`${э} ${вид}: все данные`, ['в конюшне', 'через щель', 'после вечерни', 'Глеб', 'Узнай, кто это.', 'Вера', 'на столе', 'горячим ножом', 'утром', 'София Грей', 'Аббат', 'чёрный воск', 'Святой отец, прошу вас.'].every(с => html.includes(с)), html);
  проверить(`${э} ${вид}: неразборчивое нажимается`, html.includes('hud-ov-muffle'));
  проверить(`${э} ${вид}: запись раскрывается`, раз(html, '<details class="ed-ov') === 2 && раз(html, '<summary>') === 2);
  проверить(`${э} ${вид}: теги сходятся`, !целая(html).length, целая(html).join(', '));
  const злой = buildOverheardHTML(ов.map(о => Object.fromEntries(Object.entries(о).map(([к, з]) => [к, Array.isArray(з) ? з.map(с => с + ЗЛО) : к === 'kind' ? з : з + ЗЛО]))), 'проба', true);
  проверить(`${э} ${вид}: опасный текст экранирован`, !злой.includes('<img'));
  проверить(`${э} ${вид}: пусто — прежняя заглушка`, buildOverheardHTML([], 'проба', true).includes('hud-cask-empty'));
}
проверить('три облика разные', облики.size >= 3);
эпоха('medieval'); settings.interceptsView = 'classic';
проверить('прежний вид — прежняя разметка', buildOverheardHTML(ов, 'проба', true).includes('hud-ov-letter'));
const перехваты = В.ВИДЫ_БЛОКОВ.find(б => б.ключ === 'interceptsView');
проверить('подписи перехватов в старине', new Set(Object.values(перехваты.подписи())).size === 4);
эпоха('modern');
проверить('подписи перехватов в современности прежние', !перехваты.подписи());

// Рисованные сцены: соседи по столу и по сходке не повторяются, пока хватает рисунков.
эпоха('medieval');
const много = Array.from({ length: 5 }, (_, i) => ({ name: 'Гость ' + i, text: 'слово ' + i, color: '#4a6a9c', initials: 'Г' + i }));
const куски = (html, что) => html.split(что).slice(1);
проверить('кружки у первых четырёх разные', new Set(куски(М.видКомментариев(много, 'stream', 'З'), 'class="mug"').slice(0, 4).map(к => к.split('</svg>')[0])).size === 4);
проверить('на сходке у пятерых разные гербы', new Set(куски(М.видКомментариев(много, 'forum', 'З'), 'class="chg"').map(к => к.split('</g>')[0])).size === 5);
проверить('в окнах пятерых соседей разные люди', new Set(куски(М.видКомментариев(много, 'threads', 'З'), 'translate(35 70)').map(к => к.split('</g>')[0])).size === 5);
проверить('инструменты музыкантов не повторяются', new Set(куски(М.видАфиши(много.map(к => ({ ключ: 'concert', подпись: 'Песни', название: к.name, где: '' })), 'vinyl', 'З'), 'class="inst"').map(к => к.split('</svg>')[0])).size === 5);

// Стили: подключены, без движения в покое, почерк подслушанного не мельче 14px.
const стиль = fs.readFileSync(КОРЕНЬ + 'css/era-dress.css', 'utf8') + fs.readFileSync(КОРЕНЬ + 'css/era-scenes.css', 'utf8');
проверить('стили подключены', ['era-dress', 'era-scenes'].every(ф => fs.readFileSync(КОРЕНЬ + 'css/all.css', 'utf8').includes(ф + '.css') && fs.readFileSync(КОРЕНЬ + 'css-loader.js', 'utf8').includes(`'${ф}'`)));
проверить('бесконечное движение — всегда на паузе до наведения', стиль.split('}').filter(п => /animation: [^;]*infinite/.test(п)).every(п => п.includes('animation-play-state: var(--ed-play)')));
const мелко = [...стиль.matchAll(/calc\((\d+(?:\.\d+)?)px \* var\(--hud-fs, 1\)\)/g)].map(м => +м[1]).filter(р => р < 12);
проверить('нет шрифта мельче 12px', !мелко.length, мелко.join(', '));
проверить('почерк подслушанного крупный', /\.ed-ov \.lines \{[^}]*calc\(18px/.test(стиль));

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
if (провалов) process.exit(1);
