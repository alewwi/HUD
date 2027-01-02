// hud-manager/render/decor-world.js
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
// Reusing or reworking this code, by hand or with an AI assistant? Please keep this notice and credit the author.
//
// Рисунки и детали видов «Мира» (render/world-views.js): гравюры газеты, лица
// сарафанного радио, эмблемы служб, небо суток, созвездия, крыша тумбы, плакаты,
// листки доски, значки форума. Идея и данные вида — там, здесь только украшения.
//
// Правила: смысл рисунка берём из слов самой записи, незнакомое получает
// нейтральный рисунок. Цвета — классами, их красит css/decor-world.css от темы.
// Старину (medieval, fantasy-medieval) эти украшения не трогают: у неё своё
// платье (era-dress.css, era-medieval.css), поэтому и класс dw ей не ставим.

import { старина } from '../era.js?v=23.91.44-species.1';
import { hudHashSeed } from '../utils.js?v=23.91.44-species.1';
import { ТЕМЫ_ЧАСТНЫЕ, ТЕМЫ_ОБЩИЕ, ТЕМЫ_ЗАПАСНЫЕ, гравюрыЕщё } from './decor-news.js?v=23.91.44-species.1';
import { сценаЯвления } from './decor-sky.js?v=23.91.44-species.1';

/** Класс украшенного вида; в старине пусто — там всё остаётся как было. */
export const украшен = () => (старина() ? '' : ' dw');

let номер = 0;
const свойId = (что) => `dw${что}${++номер}`;
const рисунок = (класс, поле, тело, ещё = '') => `<svg class="${класс}" viewBox="0 0 ${поле}" aria-hidden="true" focusable="false"${ещё}>${тело}</svg>`;
// Словарь темы: слова через пробел. «пожар» — слово с любым окончанием, но не
// «пожарить»; «дожд*» — начало слова; «=дом» — ровно так; «_» — пробел внутри.
const ОКОНЧАНИЕ = '(?:а|у|е|ом|ем|ы|и|ов|ев|ей|ам|ям|ами|ями|ах|ях|ой|ою|ую|ый|ий|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|им|ых|их|ыми|ими|я|ю|ь|ью|й)?';
export function слова(перечень) {
  const rx = new RegExp('(?:^|[^a-zа-я0-9])(?:' + перечень.replace(/ё/g, 'е').split(' ').filter(Boolean).map(с => {
    const сл = с.replace(/^=|\*$/g, '').replace(/_/g, ' ');
    return с.endsWith('*') ? сл : сл + (с[0] === '=' ? '' : /[а-я]/.test(сл) ? ОКОНЧАНИЕ : '(?:e?s)?') + '(?![a-zа-я])';
  }).join('|') + ')');
  return { test: (текст) => rx.test(String(текст ?? '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ')) };
}
/**
 * Слова нет в словаре — рисунок из запасных: они подходят любому событию.
 * Какой именно, решает сам текст (не прыгает при перерисовке), а соседи по
 * списку получают разные, пока запасные не кончились. Знакомым — -1.
 */
export function запасные(список, незнакомо, текст, сколько) {
  let было = new Set(), прошлый = -1;
  return список.map((з, i) => {
    if (!незнакомо(з, i)) return -1;
    if (было.size >= сколько) было = new Set([прошлый]);
    let k = hudHashSeed(String(текст(з, i) ?? '')) % сколько;
    while (было.has(k)) k = (k + 1) % сколько;
    было.add(k); return (прошлый = k);
  });
}

/* --- Первая полоса ---------------------------------------------------------- */
// О чём заметка: рисунок и рубрика. Порядок важен — берётся первое совпадение.
const ТЕМЫ = [
  ['пожар пожарищ* пожарн* поджог =огонь =огня =огнем =огню =огне сгорел* =загорелся =загорелась =загорелось взрыв возгоран* fire blaze explosion arson wildfire', 'fire', 'Происшествия'],
  ['полици* убийств* убийц* убит* ограб* грабител* краж кражей воровств* арест* =задержан =задержаны =задержана розыск* преступ* police murder* robber* robbed theft =stole =stolen arrest* crime criminal перестрелк* стрельб* =фбр охран =охраны shooting fbi', 'police', 'Происшествия'],
  ['суд =судья =судьи =судью =судье =судьей =судьям =судей судебн* закон законопроект* адвокат* приговор* прокурор* court courtroom lawsuit law trial verdict judge прокуратур* юрист* юридическ* =залог =залога prosecutor lawyer attorney', 'court', 'Закон'],
  ['снег снегопад* снежн* мороз морозн* метел вьюг* гололед* snow snowfall snowstorm frost blizzard', 'snow', 'Погода'],
  ...ТЕМЫ_ЧАСТНЫЕ,
  ['погод* дожд* шторм* =ветер =ветра =ветру =ветром =ветре =гроза =грозы =грозу =грозой грозов* =ливень =ливня ливн синоптик* weather rain rainy rainfall rainstorm storm wind thunderstorm туман туманн* метеослужб* непогод* fog foggy', 'rain', 'Погода'],
  ['выставк* =выставок музе* галере* картин вернисаж* exhibit* museum gallery =galleries painting аукцион* sotheby* christie* предпросмотр* коллекционер* auction', 'museum', 'Культура'],
  ['библиотек* книг книжн* школ* учебник* учебн* студент* университет* library =libraries book school student university =universities факультет* декан =декана преподава* профессор* кампус* попечител* professor campus faculty', 'books', 'Наука и книги'],
  ['корол* регент* принц принцесс* крепост* трон корон king queen royal crown throne palace castle', 'crown', 'Власти'],
  ['=выборы =выборов =выборам =выборах =выборами мэр =мэрия =мэрии =мэрию президент* министр* министерств* депутат* правительств* губернатор* парламент* election mayor president minister ministry government parliament governor', 'court', 'Власти'],
  ['корабл* барж =судно =судну =судна =мель =мели порт =море =моря =морю =морем морск* рыбак* причал* паром ship harbor harbour port sea ferry boat sailor fisherman портов* портовик* паромн* терминал верф* судостроит* гаван* dock terminal shipyard', 'ship', 'Порт'],
  ['дтп авари* пробк =пробок =дорога =дороги =дорогу =дороге =дорогам =дорогах дорожн* машин трасс транспорт* мост метро автобус* трамва* спорткар* road traffic bridge crash car subway bus tram highway', 'road', 'Дороги'],
  ['больниц* поликлиник* врач вирус* болезн* медиц* медик* здоровь* эпидеми* вакцин* hospital doctor virus health clinic disease epidemic vaccine', 'clinic', 'Здоровье'],
  ['банк банковск* бирж* деньг* =денег =цена =цены =цену =цен =ценой =ценах =ценам подорож* подешев* рубл* доллар* налог* бюджет* рынк =рынок bank price money tax market budget dollar stock =акции =акций =акциям =акциями =акциях фьючерс* инвестор* инвестиц* трейдер* аналитик* =аудит =аудита =аудиторы =аудиторов =совет_директоров =совета_директоров shares investor trader audit', 'money', 'Деньги'],
  ['концерт* фестивал* праздник* праздничн* =премьера =премьеры =премьеру театр* =кино кинотеатр* спектакл* ярмарк* concert festival premiere theater theatre movie cinema holiday', 'stage', 'Афиша'],
  ['матч спорт спортив* спортсмен* спортзал* спортклуб* спорткомплекс* спортшкол* спортплощадк* спортцентр* чемпион* турнир* футбол* хокке* олимпи* =сборная =сборной =сборную match sport champion* tournament football soccer hockey', 'sport', 'Спорт'],
  ...ТЕМЫ_ОБЩИЕ,
  ['ремонт* строит* стройк* =строек construct* repair* renovation', 'crane', 'Стройка'],
  ['=дом =дома =дому =домом =доме =домов =домам =домами =домах жиль жильц* жилищ* квартир* =жк house apartment housing', 'houses', 'Жильё'],
  ['город горожан* городск* улиц* площад* жител* city town street square resident', 'city', 'Город и люди'],
].map(([сл, рис, рубрика]) => [слова(сл), рис, рубрика]);
// Запасные: ни темы, ни настроения, ни места, ни века — весть как таковая.
const ЗАПАСНЫЕ_ТЕМЫ = [['quill', 'Хроника'], ['way', 'Вести'], ['bell', 'Заметки'], ['sand', 'Разное'], ['talk', 'Коротко'], ...ТЕМЫ_ЗАПАСНЫЕ];
export const ЗАПАСНЫХ_НОВОСТЕЙ = ЗАПАСНЫЕ_ТЕМЫ.length;
/** Рисунок и рубрика каждой заметки: сначала по заголовку, потом по тексту; незнакомой — запасной. */
export function темыЗаметок(все) {
  // «На бирже обсуждают обвал такой-то компании» — про деньги, а не про камнепад.
  const ДЕНЬГИ = ТЕМЫ.find(т => т[2] === 'Деньги'), биржа = (s) => /(?<![\p{L}])(?:обвал|рухну|crash|collapse)/iu.test(s) && /(?<![\p{L}])(?:бирж|акци[йяюе]|котиров|инвестор|фондов|курс(?![\p{L}])|stock|shares|market)/iu.test(s);
  const свои = все.map(с => { for (const где of [с.title, с.body]) { const н = (ДЕНЬГИ && биржа(String(где || ''))) ? ДЕНЬГИ : ТЕМЫ.find(([rx]) => rx.test(где)); if (н) return { рис: н[1], рубрика: н[2] }; } return null; });
  const з = запасные(все, (_, i) => !свои[i], (с) => `${с.title || ''}|${с.body || ''}`, ЗАПАСНЫЕ_ТЕМЫ.length);
  return свои.map((т, i) => т || { рис: ЗАПАСНЫЕ_ТЕМЫ[з[i]][0], рубрика: ЗАПАСНЫЕ_ТЕМЫ[з[i]][1], запас: з[i] });
}

// Гравюры 240×120. n — тушь, p — бумага, h — штриховка, d — растр, l — линия.
const ОБЛАКА = '<g class="mv"><path class="p l" d="M18 40c-5-9 5-17 14-13 3-12 21-14 28-3 10-6 22 0 20 10 10-1 13 11 4 15H24c-9-1-12-7-6-9Z"/><path class="h" d="M22 42c12 5 38 6 60-2 5 3 4 8-1 9H24c-6 0-8-5-2-7Z"/></g>'
  + '<g class="mv b"><path class="p l" d="M168 32c-4-8 5-14 12-10 4-10 19-11 24-2 9-4 18 1 17 9 8 0 10 9 3 12h-51c-8-1-10-7-5-9Z"/><path class="h" d="M172 34c10 4 34 5 50-2 4 3 3 7-1 8h-48c-5 0-6-4-1-6Z"/></g>';
const ДОМ = (x, y, w, h, окна = '', верх = '') => `<path class="${верх || 'p l'}" d="M${x} ${y}h${w}v${h}h-${w}Z"/>${окна}`;
const ОКНА = (x, y, кол, ряд, dx = 9, dy = 11, w = 4, h = 6) => { let d = ''; for (let r = 0; r < ряд; r++) for (let c = 0; c < кол; c++) d += `M${x + c * dx} ${y + r * dy}h${w}v${h}h-${w}Z`; return `<path class="n" d="${d}"/>`; };
const ЗЕМЛЯ = (y = 104) => `<path class="n" d="M0 ${y}h240v2H0Z"/><path class="h" d="M0 ${y + 2}h240V120H0Z"/>`;
const ГРАВЮРЫ = {
  rain: `${ОБЛАКА}<path class="h" d="M0 62h36v42H0ZM196 56h44v48h-44Z"/>${ОКНА(6, 68, 3, 3)}${ОКНА(204, 62, 4, 4, 9, 10)}${ЗЕМЛЯ()}`
    + '<g class="rn"><path class="l" d="M44 48l-8 20M62 52l-9 22M86 50l-10 24M108 44l-8 20M160 46l-9 22M182 50l-9 22M204 46l-8 18M30 74l-7 17M56 82l-8 18M92 80l-7 17M186 80l-8 18M212 76l-8 18M226 50l-8 18"/></g>'
    + '<path class="n" d="M94 64c3-19 17-28 32-28s29 9 32 28c-5-5-11-5-16 0-5-6-11-6-16 0-5-6-11-6-16 0-5-5-11-5-16 0Z"/><path class="p" d="M126 38c-7 5-10 14-10 23 3-2 7-2 10 1 3-3 7-3 10-1 0-9-3-18-10-23Z" opacity=".25"/><path class="l k" d="M126 33v58"/>'
    + '<circle class="n" cx="117" cy="69.500" r="6"/><path class="n" d="M107 104.500c0-13 2.200-27.500 10-27.500s10 14.500 10 27.500Z"/><path class="p" d="M84 110q32-5 64 0-32 5-64 0Z"/>',
  snow: `${ОБЛАКА}<path class="n" d="M20 104l12-20H24l11-17h-7l11-20 11 20h-7l11 17h-8l12 20ZM196 104l10-18h-7l10-15h-6l10-18 10 18h-6l10 15h-7l10 18Z"/><path class="p" d="M39 47l6 11q-6-3-12 0ZM35 67h9l3 6q-8-4-15 0ZM213 53l5 10q-5-3-10 0Z"/>`
    + '<path class="p l" d="M84 66h72v38H84Z"/><path class="h" d="M128 66h28v38h-28Z"/><path class="p l" d="M74 70l46-32 46 32c-6 5-11-1-16 3-6 4-11-3-17 1-6 3-11-3-17 1-6 3-10-4-16 0-7 3-19 3-26-5Z"/><path class="n" d="M140 36h10v16l-10-7ZM112 82h16v22h-16ZM92 78h12v12H92ZM136 78h12v12h-12Z"/><path class="p" d="M97.500 78v12M92 84h12"/><g class="mv"><path class="l" d="M145 34c-6-6 5-9 0-16"/></g>'
    + '<path class="p l" d="M0 104q60-9 120 0t120-2v18H0Z"/><g class="rn"><path class="l r" d="M60 30h.1M76 58h.1M176 60h.1M184 84h.1M66 86h.1M150 22h.1M104 26h.1M14 60h.1M228 40h.1M10 86h.1M130 14h.1M190 20h.1"/></g>',
  fire: '<g class="mv"><path class="h" d="M96 34c-18-6-10-24 6-18 2-16 30-16 34-3 12-8 30 2 22 14 12 4 6 18-6 15-16 8-46 4-56-8Z"/><path class="l" d="M96 34c-18-6-10-24 6-18 2-16 30-16 34-3 12-8 30 2 22 14 12 4 6 18-6 15"/></g>'
    + ДОМ(76, 58, 88, 46, ОКНА(84, 88, 2, 1, 16, 11, 10, 16) + ОКНА(128, 88, 2, 1, 16, 11, 10, 16)) + '<path class="h" d="M130 58h34v46h-34Z"/><path class="p l" d="M84 66h12v14H84ZM106 66h12v14h-12ZM128 66h12v14h-12ZM146 66h12v14h-12Z"/>'
    + '<g class="bl"><path class="n" d="M78 58c-4-12 6-14 6-24 8 6 8 12 6 17 5-2 6-7 6-11 8 7 10 14 4 18ZM112 58c-6-14 8-18 6-32 11 8 13 17 10 24 5-2 7-6 7-10 8 8 8 14 3 18ZM142 58c-4-9 5-12 5-20 8 6 9 13 6 17 4-1 5-3 6-6 5 5 4 7 2 9Z"/><path class="p" d="M87 57c-2-6 3-8 3-13 4 4 5 9 3 13ZM121 57c-3-7 4-10 4-17 6 5 7 12 4 17ZM149 57c-2-5 2-7 2-10 4 3 5 7 3 10Z"/></g>'
    + `${ЗЕМЛЯ()}<path class="n" d="M8 92h44v-8h8l6 9v11h-4a6 6 0 0 0-12 0H28a6 6 0 0 0-12 0H8Z"/><path class="p" d="M54 87h5l3 5h-8Z"/><path class="l k" d="M12 84l38-14M16 87l38-14"/><path class="l" d="M20 81l4 3M30 77l4 3M40 74l4 3"/><circle class="n" cx="22" cy="104" r="4.500"/><circle class="n" cx="56" cy="104" r="4.500"/><path class="n" d="M196 104l3-18c1-4 8-4 9 0l3 18ZM199 78a5 5 0 1 0 9 0ZM196 78h15l-4-5h-7Z"/><path class="l k" d="M198 88l-20-6"/><path class="l" d="M176 82q-12-10-22-6"/>`,
  police: `<path class="h" d="M0 38h34v66H0ZM42 24h32v80H42ZM170 30h30v74h-30ZM208 44h32v60h-32Z"/><path class="l" d="M42 104V24h32v80M170 104V30h30v74M0 38h34v66M208 104V44h32"/>${ОКНА(48, 32, 3, 5)}${ОКНА(176, 38, 3, 4)}${ОКНА(6, 46, 3, 4)}${ОКНА(214, 52, 3, 3)}${ЗЕМЛЯ()}`
    + '<g class="bl"><path class="p l" d="M120 62 84 30l-8 10ZM126 62l36-32 8 10Z"/><path class="n" d="M112 60h9v-6h-9ZM125 60h9v-6h-9Z"/></g><path class="n" d="M62 94c0-10 8-13 22-14l14-17c2-2 4-3 8-3h32c5 0 7 1 10 4l15 16c14 1 20 4 20 12v7H62Z"/><path class="p" d="M91 79l11-12c1-2 3-2 5-2h13v14ZM125 65h12c3 0 5 1 7 3l11 11h-30Z"/><path class="p" d="M80 88h86v4H80Z"/><path class="n" d="M118 84l2 4 4 .5-3 3 1 4-4-2-4 2 1-4-3-3 4-.5Z"/><circle class="n" cx="88" cy="99" r="9"/><circle class="p" cx="88" cy="99" r="4"/><circle class="n" cx="156" cy="99" r="9"/><circle class="p" cx="156" cy="99" r="4"/>',
  court: `${ОБЛАКА}<path class="p l" d="M60 48 120 20l60 28v7H60Z"/><path class="h" d="M78 47 120 27l42 20Z"/><path class="l k" d="M120 30v14M110 34h20M110 34l-4 7h8ZM130 34l-4 7h8Z"/><path class="p l" d="M66 55h108v5H66ZM58 96h124v4H58ZM50 100h140v4H50Z"/><path class="p l" d="M72 60h12v36H72ZM94 60h12v36H94ZM134 60h12v36h-12ZM156 60h12v36h-12Z"/><path class="h" d="M79 60h5v36h-5ZM101 60h5v36h-5ZM141 60h5v36h-5ZM163 60h5v36h-5Z"/><path class="n" d="M112 68h16v28h-16Z"/><path class="p" d="M119.500 68h1v28h-1Z"/>${ЗЕМЛЯ()}<path class="n" d="M26 104V74c-8-3-8-15 0-17 0-8 12-8 12 0 8 2 8 14 0 17v30ZM204 104V78c-7-3-7-13 0-15 0-7 11-7 11 0 7 2 7 12 0 15v26Z"/>`,
  museum: '<path class="h" d="M0 0h240v14H0Z"/><path class="l k" d="M0 14h240M0 18h240"/><path class="l" d="M60 18v10M120 18v8M184 18v10"/><path class="p l k" d="M26 28h66v50H26Z"/><path class="l" d="M32 34h54v38H32Z"/><path class="h" d="M34 60c8-16 14 2 20-10s12-6 14 2 8-4 16 2v16H34Z"/><path class="l" d="M36 42q8 6 14 0t14 2 18-4M50 36v34M68 36v34"/><circle class="n" cx="76" cy="44" r="3"/>'
    + '<path class="p l k" d="M104 26h36v46h-36Z"/><path class="l" d="M109 31h26v36h-26Z"/><circle class="h" cx="122" cy="49" r="12"/><path class="l" d="M110 49h24M122 37v24M114 40q8 6 16 0M114 58q8-6 16 0"/><circle class="l" cx="122" cy="49" r="12" fill="none"/><path class="p l k" d="M154 28h60v44h-60Z"/><path class="l" d="M160 34h48v32h-48Z"/><path class="n" d="M162 64l12-18 9 10 8-14 16 22Z"/><circle class="p l" cx="198" cy="42" r="4"/>'
    + `${ЗЕМЛЯ()}<path class="n" d="M88 104l2-20c1-6 12-6 13 0l3 20ZM91 74a6 6 0 1 1 11 0 6 6 0 0 1-11 0ZM142 104l1-22c1-6 12-6 13 0l1 22ZM144 72a6 6 0 1 1 11 0 6 6 0 0 1-11 0ZM142 68h15l-3-6h-9Z"/><path class="n" d="M103 86l11-8 1 2-11 10Z"/><path class="l k" d="M38 104V90M200 104V90"/><path class="l" d="M38 91q40 12 50 4M157 95q20 8 43-4"/><circle class="n" cx="38" cy="88" r="2.500"/><circle class="n" cx="200" cy="88" r="2.500"/>`,
  books: '<path class="h" d="M0 0h240v78H0Z"/><path class="p l k" d="M0 28h240v4H0ZM0 72h240v5H0Z"/><path class="p l" d="M6 6h7v22H6ZM15 2h9v26h-9ZM34 8h6v20h-6ZM50 4h8v24h-8ZM60 8h7v20h-7ZM176 5h9v23h-9ZM196 8h7v20h-7ZM214 4h8v24h-8ZM8 44h8v28H8ZM28 40h7v32h-7ZM37 46h9v26h-9ZM190 42h8v30h-8ZM210 46h7v26h-7ZM219 40h9v32h-9Z"/><path class="n" d="M25 5h7v23h-7ZM42 6h6v22h-6ZM187 7h7v21h-7ZM205 6h7v22h-7ZM18 46h8v26h-8ZM48 42h7v30h-7ZM200 44h8v28h-8ZM230 46h6v26h-6Z"/><path class="l" d="M7 11h5M16 8h7M51 10h6M177 11h7M9 50h6M191 49h6M220 47h7"/>'
    + '<path class="p" d="M64 34h112v44H64Z"/><path class="p l k" d="M70 86c16-10 36-10 50 0 14-10 34-10 50 0V52c-16-9-36-9-50 1-14-10-34-10-50-1Z"/><path class="l" d="M120 53v33"/><path class="h" d="M78 60c10-7 14 4 20-2s12-2 14 4-6 10-12 8-10 8-16 4-10-10-6-14Z"/><path class="l" d="M128 60q16-8 34-2M128 66q16-8 34-2M128 72q16-8 34-2M128 78q16-8 34-2M76 78q8-4 16-2"/><path class="n" d="M112 84h16l6 20h-28Z"/>'
    + `${ЗЕМЛЯ()}<path class="l k" d="M26 104V92M16 104h20"/><circle class="p l" cx="26" cy="80" r="13"/><path class="h" d="M18 74c5-6 8 2 12-2 6 0 6 8 0 10-6 1-13 0-12-8Z"/><path class="l" d="M26 67v26M14 78q12 5 24 0"/><path class="n" d="M196 104V90h30v14ZM200 90v-5h22v5Z"/>`,
  crown: `${ОБЛАКА}<path class="p l" d="M70 104V60h20v-8h60v8h20v44Z"/><path class="h" d="M140 52h10v8h20v44h-30Z"/><path class="p l" d="M58 104V48h20v56ZM162 104V48h20v56ZM106 104V36h28v68Z"/><path class="h" d="M70 48h8v56h-8ZM174 48h8v56h-8ZM124 36h10v68h-10Z"/><path class="n" d="M54 48l14-20 14 20ZM158 48l14-20 14 20ZM102 36l18-24 18 24ZM112 104V88c0-10 16-10 16 0v16Z"/>${ОКНА(65, 58, 1, 3, 9, 13, 5, 7)}${ОКНА(169, 58, 1, 3, 9, 13, 5, 7)}${ОКНА(117, 46, 1, 2, 9, 14, 6, 8)}<path class="n" d="M88 60h4v-4h4v4h4v-4h4v4M136 60h4v-4h4v4h4v-4h4v4"/><g class="mv"><path class="n" d="M120 12V2l13 4-13 4M68 28v-9l11 3.500-11 3.500M172 28v-9l11 3.500-11 3.500"/></g>${ЗЕМЛЯ()}<path class="p" d="M112 104h16l14 16H98Z"/><path class="n" d="M10 104l9-26 9 26ZM30 104l6-18 7 18ZM206 104l9-26 9 26ZM224 104l6-18 7 18Z"/>`,
  ship: `${ОБЛАКА}<g class="mv b"><path class="l k" d="M112 18v62M148 26v52M80 30v50"/><path class="p l" d="M114 20c18 4 22 24 18 44h-18ZM110 24C96 34 92 50 94 64h16ZM150 28c14 4 18 20 14 36h-14ZM78 34C66 42 64 54 66 66h12ZM82 34c10 4 12 18 10 30H82Z"/><path class="h" d="M124 26c10 10 11 26 8 38h-10ZM158 34c7 8 8 20 6 30h-8Z"/><path class="n" d="M52 78h136l-14 24H70ZM188 78l22-10-26 18ZM112 18V8l14 4-14 4"/><path class="p" d="M76 86h4v4h-4ZM90 86h4v4h-4ZM104 86h4v4h-4ZM118 86h4v4h-4ZM132 86h4v4h-4ZM146 86h4v4h-4ZM160 86h4v4h-4Z"/><path class="l" d="M52 78 80 30 112 18 148 26 208 68"/></g><path class="p" d="M0 98h240v22H0Z"/><path class="h" d="M0 104h240v16H0Z"/><path class="l k" d="M0 98q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0M6 108q8-5 16 0t16 0M66 110q8-5 16 0t16 0M130 108q8-5 16 0t16 0M194 110q8-5 16 0t16 0"/>`,
  road: `${ОБЛАКА}<path class="h" d="M0 62h30v24H0ZM210 58h30v28h-30Z"/>${ОКНА(4, 66, 3, 2, 9, 10)}${ОКНА(214, 64, 3, 2, 9, 10)}<path class="l k" d="M62 104V20M70 104V20M170 104V20M178 104V20M62 34h8M170 34h8"/><path class="n" d="M59 17h14v4H59ZM167 17h14v4h-14Z"/><path class="l" d="M66 22Q120 98 174 22M66 22Q40 70 0 80M174 22Q200 70 240 80M84 45v43M98 60v28M110 66v22M130 66v22M142 60v28M156 45v43M48 50v38M32 64v24M192 50v38M208 64v24"/><path class="n" d="M0 88h240v6H0Z"/>`
    + '<g class="mv"><path class="n" d="M10 88v-6l4-1 4-6h12l5 6 5 1v6ZM78 88v-6l4-1 4-6h12l5 6 5 1v6ZM182 88v-6l4-1 4-6h12l5 6 5 1v6Z"/><path class="n" d="M46 88V72h24v16ZM118 88V68h42v20Z"/><path class="p" d="M19 77h5v4h-7ZM26 77h4l3 4h-7ZM87 77h5v4h-7ZM94 77h4l3 4h-7ZM191 77h5v4h-7ZM198 77h4l3 4h-7ZM122 72h7v6h-7ZM132 72h7v6h-7ZM142 72h7v6h-7ZM152 72h5v6h-5ZM50 75h7v5h-7Z"/></g><path class="p" d="M0 94h240v26H0Z"/><path class="l" d="M4 106q8-4 16 0t16 0M58 112q8-4 16 0t16 0M120 104q8-4 16 0t16 0M184 111q8-4 16 0t16 0"/><path class="h" d="M56 94h20v26H56ZM164 94h20v26h-20Z"/>',
  clinic: `${ОБЛАКА}<path class="p l" d="M56 40h128v64H56Z"/><path class="h" d="M150 40h34v64h-34Z"/><path class="p l k" d="M100 22h40v82h-40Z"/><path class="n" d="M115 28h10v8h8v9h-8v8h-10v-8h-8v-9h8ZM110 80h20v24h-20Z"/><path class="p" d="M119.500 80h1v24h-1Z"/>${ОКНА(63, 48, 3, 4, 12, 13, 7, 8)}${ОКНА(147, 48, 3, 4, 12, 13, 7, 8)}${ЗЕМЛЯ()}<g class="bl"><path class="n" d="M36 72h8v-5h-8Z"/><path class="l" d="M40 64v-6M32 66l-4-4M48 66l4-4"/></g><path class="p l k" d="M6 74h40v26H6Z"/><path class="p l k" d="M46 80h12l8 10v10H46Z"/><path class="n" d="M50 83h7l5 7H50ZM22 78h6v5h5v6h-5v5h-6v-5h-5v-6h5Z"/><circle class="n" cx="18" cy="101" r="6"/><circle class="n" cx="54" cy="101" r="6"/><circle class="p" cx="18" cy="101" r="2.500"/><circle class="p" cx="54" cy="101" r="2.500"/>`,
  money: `<path class="h" d="M0 0h240v30H0Z"/><path class="n" d="M20 30h200v3H20Z"/><path class="p l k" d="M26 32h188l10 20H16Z"/><path class="n" d="M49.500 32h23.500l-3 20H42ZM96.500 32h23.500v20H94ZM143.500 32H167l5 20h-26ZM190.500 32H214l10 20h-26Z"/><path class="p l" d="M16 52q13 12 26 0 13 12 26 0 13 12 26 0 13 12 26 0 13 12 26 0 13 12 26 0 13 12 26 0 13 12 26 0"/><path class="l k" d="M24 58v46M216 58v46"/>`
    + '<path class="n" d="M112 74a8 8 0 1 1 16 0 8 8 0 0 1-16 0ZM102 96c0-14 36-14 36 0ZM111 70h18l-3-6h-12Z"/><path class="p l k" d="M32 90h176v14H32Z"/><path class="h" d="M32 97h176v7H32Z"/><path class="p l" d="M42 90c-4-16 6-20 14-20s18 4 14 20ZM76 90c-3-13 5-17 11-17s14 4 11 17Z"/><path class="h" d="M58 71c10 1 15 7 12 19H60ZM88 74c8 0 12 5 10 16h-9Z"/><path class="n" d="M52 72q4-5 9 0l-2-6h-5ZM84 74q3-4 7 0l-1-5h-4Z"/><path class="l k" d="M172 90V68M156 70h32M156 70l-6 12h12ZM188 70l-6 12h12Z"/>'
    + `${ЗЕМЛЯ()}<g class="bl"><path class="p l" d="M146 88h12v2h-12ZM146 85h12v3h-12ZM147 82h10v3h-10ZM196 87h10v3h-10ZM196 84h10v3h-10Z"/></g>`,
  stage: '<path class="n" d="M0 0h240v104H0Z"/><g class="bl"><path class="p" d="M70 0 104 104h34L82 0ZM170 0 136 104h-34L158 0Z" opacity=".82"/></g><path class="p l" d="M0 0h44c2 40-10 70-34 92L0 96ZM240 0h-44c-2 40 10 70 34 92l10 4Z"/><path class="h" d="M12 0h8c1 40-4 66-14 88L0 92V70C8 50 12 30 12 0ZM32 0h8c1 34-8 62-24 82 12-24 16-50 16-82ZM228 0h-8c-1 40 4 66 14 88l6 4V70c-8-20-12-40-12-70ZM208 0h-8c-1 34 8 62 24 82-12-24-16-50-16-82Z"/><path class="p l" d="M0 0h240v8q-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0Z"/>'
    + '<path class="n" d="M112 100l4-22-10 4-2-4 14-10h10l16-10 3 4-14 12 4 26ZM116 58a7 7 0 1 1 14 0 7 7 0 0 1-14 0Z"/><path class="n" d="M96 100V66h2v34ZM93 64h8v-6h-8Z"/><path class="p" d="M0 96h240v24H0Z"/><path class="h" d="M0 108h240v12H0Z"/><path class="l k" d="M0 96h240M0 106h240"/><path class="n" d="M20 106c0-8 14-8 14 0ZM48 106c0-8 14-8 14 0ZM76 106c0-8 14-8 14 0ZM104 106c0-8 14-8 14 0ZM132 106c0-8 14-8 14 0ZM160 106c0-8 14-8 14 0ZM188 106c0-8 14-8 14 0ZM216 106c0-8 14-8 14 0Z"/>',
  sport: '<path class="h" d="M0 10h240v40H0Z"/><path class="n" d="M0 48h240v3H0Z"/><path class="p" d="M8 20h3v3H8ZM22 26h3v3h-3ZM38 18h3v3h-3ZM56 28h3v3h-3ZM74 20h3v3h-3ZM92 27h3v3h-3ZM110 19h3v3h-3ZM128 28h3v3h-3ZM146 20h3v3h-3ZM164 27h3v3h-3ZM182 19h3v3h-3ZM200 28h3v3h-3ZM218 20h3v3h-3ZM14 37h3v3h-3ZM34 40h3v3h-3ZM66 38h3v3h-3ZM102 40h3v3h-3ZM138 38h3v3h-3ZM174 40h3v3h-3ZM210 38h3v3h-3Z"/><path class="n" d="M18 48V2h3v46ZM219 48V2h3v46ZM10 0h20v8H10ZM210 0h20v8h-20Z"/>'
    + '<path class="p" d="M0 51h240v69H0Z"/><path class="l" d="M0 74h240M0 100h240M40 51 10 120M200 51l30 69"/><path class="h" d="M0 74h240v26H0Z" opacity=".5"/><path class="p l k" d="M136 98V54h76v44"/><path class="l" d="M146 54v40M156 54v40M166 54v40M176 54v40M186 54v40M196 54v40M136 64h76M136 74h76M136 84h76"/><path class="n" d="M46 108l12-18-8-14-12 6-3-5 17-9h10l14 9-3 4-9-3 4 12 16 6-2 5-20-6-12 16ZM58 60a6 6 0 1 1 12 0 6 6 0 0 1-12 0Z"/><g class="mv"><circle class="p l k" cx="112" cy="84" r="9"/><path class="n" d="M112 79l5 4-2 5h-6l-2-5Z"/></g><path class="l" d="M88 98q8-10 14-12"/>',
  crane: `${ОБЛАКА}<path class="p l" d="M44 60h72v44H44Z"/><path class="l k" d="M44 60h72M44 74h72M44 89h72M44 60v44M62 60v44M80 60v44M98 60v44M116 60v44M44 46v14M62 50v10M80 46v14M98 50v10"/><path class="h" d="M45 75h17v14H45ZM80 90h18v14H80ZM98 75h18v14H98Z"/><path class="l k" d="M156 104V16M166 104V16M156 104l10-12-10-12 10-12-10-12 10-12-10-12 10-12"/><path class="l k" d="M40 20h176M40 26h176M40 20l12 6 12-6 12 6 12-6 12 6 12-6 12 6 12-6 12 6M176 20l10 6 10-6 10 6 10-6"/><path class="l" d="M161 4 40 20M161 4l55 16"/><path class="n" d="M158 2h6v18h-6ZM166 26h14v13h-14ZM204 26h14v16h-14Z"/><g class="mv b"><path class="l" d="M80 26v16"/><path class="n" d="M66 42h28v5H66Z"/></g>${ЗЕМЛЯ()}<path class="n" d="M192 104l3-16c1-4 8-4 9 0l3 16ZM194 80a5 5 0 0 1 10 0h2v2h-14v-2Z"/><path class="n" d="M12 104l6-20h6l6 20Z"/><path class="p" d="M16 92h10l1 4H15Z"/>`,
  houses: `${ОБЛАКА}<path class="p l" d="M14 104V54l22-16 22 16v50ZM58 104V44h40v60ZM98 104V58l24-18 24 18v46ZM146 104V38h36v66ZM182 104V56l22-16 22 16v48Z"/><path class="h" d="M44 44l14 10v50H44ZM84 44h14v60H84ZM132 48l14 10v46h-14ZM168 38h14v66h-14ZM212 46l14 10v48h-14Z"/><path class="n" d="M10 56 36 36l26 20-3 3-23-17-23 17ZM94 60l28-22 28 22-3 3-25-19-25 19ZM178 58l26-20 26 20-3 3-23-17-23 17ZM56 40h44v5H56ZM144 34h40v5h-40Z"/>${ОКНА(22, 62, 3, 2, 11, 14, 6, 8)}${ОКНА(64, 52, 3, 3, 11, 14, 6, 8)}${ОКНА(106, 66, 3, 1, 12, 14, 7, 9)}${ОКНА(152, 46, 3, 3, 10, 14, 5, 8)}${ОКНА(190, 64, 3, 1, 11, 14, 6, 8)}<path class="n" d="M30 90h12v14H30ZM72 92h12v12H72ZM115 84h14v20h-14ZM160 92h10v12h-10ZM198 86h12v18h-12Z"/><g class="mv"><path class="l" d="M128 36c-6-6 5-9 0-16M210 34c-6-6 5-9 0-14"/></g>${ЗЕМЛЯ()}`,
  city: `${ОБЛАКА}<path class="h" d="M0 60h26v44H0ZM30 46h28v58H30ZM184 42h30v62h-30ZM218 58h22v46h-22Z"/><path class="l" d="M0 60h26v44M30 104V46h28v58M184 104V42h30v62M218 104V58h22"/>${ОКНА(35, 53, 3, 4, 8, 11)}${ОКНА(189, 50, 3, 4, 9, 12)}${ОКНА(4, 66, 3, 3, 8, 11)}${ОКНА(222, 64, 2, 3, 9, 12)}<path class="p l k" d="M104 104V30h32v74ZM100 30h40l-6-8h-28ZM110 22h20L120 2Z"/><path class="h" d="M124 30h12v74h-12Z"/><circle class="p l k" cx="120" cy="46" r="11"/><path class="l k" d="M120 46v-7M120 46l5 3"/><path class="n" d="M112 86c0-9 16-9 16 0v18h-16ZM114 64h4v12h-4ZM122 64h4v12h-4Z"/><path class="p l" d="M66 104V68h34v36ZM140 104V68h38v36Z"/>${ОКНА(71, 74, 3, 2, 10, 13, 5, 8)}${ОКНА(146, 74, 3, 2, 11, 13, 5, 8)}<g class="mv"><path class="l k" d="M66 30q5-5 8 0 3-5 8 0M82 20q4-4 6 0 2-4 6 0M150 26q5-5 8 0 3-5 8 0"/></g>${ЗЕМЛЯ()}<path class="n" d="M78 112l2-9c1-3 6-3 7 0l2 9ZM81 98a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM156 114l2-9c1-3 6-3 7 0l2 9ZM159 100a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z"/>`,
};
Object.assign(ГРАВЮРЫ, {
  quill: `<path class="h" d="M0 88h240v32H0Z"/><path class="l k" d="M0 88h240"/><path class="h" d="M64 96h112v10H64Z"/><path class="p l k" d="M58 20h100v72H58Z"/><path class="p l k" d="M52 12h112c6 0 6 11 0 11H52c-6 0-6-11 0-11ZM52 90h112c6 0 6 11 0 11H52c-6 0-6-11 0-11Z"/><path class="h" d="M52 18h112v5H52ZM52 96h112v5H52Z"/><path class="n" d="M68 31h12v12H68Z"/><path class="l k" d="M86 33h60M86 41h54M68 51h78M68 59h70M68 67h78M68 75h42"/><path class="n" d="M126 82l3-12h14l3 12-10-5Z"/><circle class="n" cx="136" cy="70" r="8"/><circle class="p" cx="136" cy="70" r="3.5"/><g class="mv"><path class="p l k" d="M196 80c-2-34 10-58 34-72 4 28-8 54-32 70Z"/><path class="h" d="M198 78c4-30 12-50 32-70 3 28-9 54-32 70Z"/><path class="l k" d="M194 88 226 16"/></g><path class="n" d="M180 106l5-20h24l5 20Z"/><path class="n" d="M184 80h26v7h-26Z"/><path class="p" d="M188 92h8l-2 9h-8Z"/><path class="l" d="M14 98h28M10 104h24"/>`,
  way: `${ОБЛАКА}<path class="p l" d="M0 70q36-26 78-8t78-10 84 8v60H0Z"/><path class="h" d="M40 60q20-8 38 2 38 14 78-10 40-10 84 8v14q-60-16-108 2T0 82V70q18-13 40-10Z"/><path class="p l" d="M0 92q60-18 120-6t120-8v42H0Z"/><path class="p l k" d="M92 120c8-14 44-18 38-27-5-7-30-6-20-15 5-4 12-5 16-8h5c-2 5-11 6-11 10 0 5 30 5 34 14 4 10-16 14-20 26Z"/><path class="n" d="M52 48h5v62h-5Z"/><path class="p l k" d="M34 54h40l9 7-9 7H34ZM76 74H38l-9 7 9 7h38Z"/><path class="l k" d="M41 61h27M44 81h26"/><path class="n" d="M188 92l9-24 9 24ZM206 96l8-20 8 20ZM172 88l6-16 6 16Z"/><path class="l" d="M44 112h22M150 108h12M20 106h14"/><g class="mv"><path class="l k" d="M108 34q5-5 8 0 3-5 8 0M126 24q4-4 6 0 2-4 6 0"/></g>`,
  bell: `<path class="h" d="M24 8h14v100H24ZM202 8h14v100h-14Z"/><path class="p l k" d="M24 8h10v100H24ZM206 8h10v100h-10Z"/><path class="n" d="M16 6h208v9H16Z"/><path class="n" d="M106 14h28v10h-28Z"/><g class="sw"><circle class="n" cx="120" cy="94" r="8"/><path class="p l k" d="M120 22c-22 0-27 16-29 33-1 14-6 21-15 29v6h88v-6c-9-8-14-15-15-29-2-17-7-33-29-33Z"/><path class="h" d="M126 22c17 3 21 18 23 33 1 14 6 21 15 29v6h-34c4-20 4-48-4-68Z"/><path class="l k" d="M88 66q32 7 64 0M84 74q36 7 72 0M76 84h88"/><path class="p" d="M100 40c1-6 4-10 9-12-4 6-6 14-6 24h-4c0-4 0-8 1-12Z"/></g><g class="bl"><path class="l k" d="M66 44q-12 15 0 32M54 38q-17 21 0 44M174 44q12 15 0 32M186 38q17 21 0 44"/></g><path class="l" d="M10 108h220M34 114h60M130 114h70"/>`,
  sand: `<path class="h" d="M0 96h240v24H0Z"/><path class="l k" d="M0 96h240"/><path class="n" d="M90 8h60v8H90ZM90 92h60v9H90Z"/><path class="l k" d="M96 16v76M144 16v76"/><path class="p l k" d="M102 16h36c0 24-14 29-14 38s14 14 14 38h-36c0-24 14-29 14-38s-14-14-14-38Z"/><path class="n" d="M106 34h28c-3 9-9 12-13 19h-2c-4-7-10-10-13-19Z"/><g class="rn"><path class="l" d="M120 52v30"/></g><path class="n" d="M104 91c1-9 10-12 16-15 6 3 15 6 16 15Z"/><path class="p l k" d="M20 82h54v14H20ZM26 70h44v12H26ZM22 58h46v12H22Z"/><path class="h" d="M52 82h22v14H52ZM50 70h20v12H50ZM48 58h20v12H48Z"/><path class="l" d="M28 82v14M34 70v12M30 58v12"/><path class="n" d="M170 92h44v6h-44ZM180 86h24v7h-24Z"/><path class="p l k" d="M185 48h14v39h-14Z"/><path class="h" d="M192 48h7v39h-7Z"/><g class="bl"><path class="n" d="M192 48c-8-7-2-13 0-22 6 8 9 15 0 22Z"/><path class="l" d="M172 34l-6-3M212 34l6-3M176 22l-4-5M208 22l4-5"/></g>`,
  talk: `<path class="h" d="M0 104h240v16H0Z"/><path class="l k" d="M0 104h240"/><g class="mv"><path class="p l k" d="M22 14h64v28H58l-9 11-1-11H22Z"/><path class="l k" d="M31 23h46M31 31h34"/></g><g class="mv b"><path class="p l k" d="M152 8h68v30h-37l-9 11-2-11h-20Z"/><path class="l k" d="M161 18h50M161 27h36"/></g><path class="p l k" d="M98 10h42v20h-17l-6 12-2-12H98Z"/><path class="l k" d="M106 20h26"/><path class="h" d="M21.9 106c0-13.5 1.8-30 8.1-30s8.1 16.5 8.1 30ZM83.9 106c0-13.5 1.8-32 8.1-32s8.1 18.5 8.1 32ZM141.9 106c0-13.5 1.8-30 8.1-30s8.1 16.5 8.1 30ZM203.9 106c0-13.5 1.8-32 8.1-32s8.1 18.5 8.1 32Z"/><path class="n" d="M40.1 106c0-16.5 2.2-36 9.9-36s9.9 19.5 9.9 36ZM107.2 106c0-18 2.4-38 10.799999999999999-38s10.799999999999999 20 10.799999999999999 38ZM170.1 106c0-16.5 2.2-36 9.9-36s9.9 19.5 9.9 36Z"/><circle class="p l k" cx="30" cy="68" r="6"/><circle class="p l k" cx="92" cy="66" r="6"/><circle class="p l k" cx="150" cy="68" r="6"/><circle class="p l k" cx="212" cy="66" r="6"/><circle class="n" cx="50" cy="61" r="7.5"/><circle class="n" cx="118" cy="58" r="8"/><circle class="n" cx="180" cy="61" r="7.5"/>`,
});
Object.assign(ГРАВЮРЫ, гравюрыЕщё({ ОБЛАКА, ОКНА, ЗЕМЛЯ }));
export const ИМЕНА_ГРАВЮР = Object.keys(ГРАВЮРЫ);
/** Гравюра-«фотография» по теме: растр неба, штриховка теней. */
export function гравюра(рис, класс = '') {
  const h = свойId('h'), d = свойId('d');
  return `<svg class="dw-grav${класс}" style="--h:url(#${h});--d:url(#${d})" viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><pattern id="${h}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect class="hb" width="3" height="3"/><rect class="hn" width="1.250" height="3"/></pattern><pattern id="${d}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle class="hn" cx="2" cy="2" r=".85"/></pattern></defs><rect class="p" width="240" height="120"/><rect class="d" width="240" height="66"/>${ГРАВЮРЫ[рис] || ГРАВЮРЫ.quill}</svg>`;
}
// Герб города: щит с башней, стенная корона и две ветви.
export const ГЕРБ = рисунок('dw-crest', '96 64', '<g class="br"><path d="M34 58C18 54 8 42 8 24"/><path d="M8 26q-6-5-4-11 6 3 4 11ZM11 36q-8-2-9-9 7 0 9 9ZM17 45q-8 1-11-5 7-3 11 5ZM26 53q-7 4-12 0 5-6 12 0ZM10 30q6-4 5-10-6 3-5 10ZM15 40q6-3 6-9-7 2-6 9ZM23 48q7-2 7-8-7 1-7 8Z"/><path d="M62 58c16-4 26-16 26-34"/><path d="M88 26q6-5 4-11-6 3-4 11ZM85 36q8-2 9-9-7 0-9 9ZM79 45q8 1 11-5-7-3-11 5ZM70 53q7 4 12 0-5-6-12 0ZM86 30q-6-4-5-10 6 3 5 10ZM81 40q-6-3-6-9 7 2 6 9ZM73 48q-7-2-7-8 7 1 7 8Z"/></g>'
  + '<path class="sh" d="M31 18h34v20c0 10-7 17-17 22-10-5-17-12-17-22Z"/><path class="in" d="M34 21h28v17c0 8-5.500 14-14 18.500C39.500 52 34 46 34 38Z"/><path class="tw" d="M40 47V33h-1.500v-6H42v2.500h2.500V27H48v0h3.500v2.500H54V27h3.500v6H56v14Z"/><path class="dr" d="M45.500 47v-5.500a2.500 2.500 0 0 1 5 0V47Z"/><path class="cr" d="M33 14V5h4v3h4V3h5v4h4V3h5v5h4V5h4v9Z"/><path class="cr2" d="M33 11.500h30"/>');

/* --- Сарафанное радио -------------------------------------------------------- */
/** Значок на нити: просто человечек — кружок и плечи; волна справа — говорит, слева — слушает. */
export const рассказчик = (i) => рисунок('dw-pict', '48 48', `<g${i % 2 ? ' transform="translate(48 0) scale(-1 1)"' : ''}><circle class="who" cx="19" cy="16" r="7.5"/><path class="who" d="M5 39.500c0-8.500 6-13 14-13s14 4.500 14 13c0 1-.6 1.500-1.500 1.500h-25c-.9 0-1.500-.5-1.500-1.500Z"/><path class="wv w1" d="M32.500 11.500q3 4.500 0 9"/><path class="wv w2" d="M37.500 8q5.500 8 0 16"/></g>`);
/** Громкость слуха 0…1: сорок пересказов — уже на весь город. */
export const громкость = (n) => Math.max(0, Math.min(1, (Number(n) || 0) / 40));
/** Цепочка голов: одна голова — пять пересказов (подпись рядом говорит точное число). */
export const головы = (n) => { const г = Math.max(1, Math.min(9, Math.ceil((Number(n) || 0) / 5))); return `<span class="dw-heads" aria-hidden="true">${Array.from({ length: г }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>`; };

/* --- Котировки --------------------------------------------------------------- */
// Стрелка курса — знак направления, а не история цены: у всех «растёт» она одна.
const КУРС = {
  up: ['M3 33 L16 27 L25 30 L40 17 L50 20 L68 7', 'M61 6.500 L69.500 5.500 L68.500 14', [9, 13, 11, 18, 15, 21, 19, 25, 23, 30]],
  down: ['M3 8 L16 14 L25 11 L40 23 L50 20 L68 33', 'M60 33.500 L69 34 L69 25', [30, 25, 27, 21, 23, 17, 19, 13, 14, 9]],
  flat: ['M3 21 L68 21', 'M62 15.500 L69 21 L62 26.500', [17, 17, 17, 17, 17, 17, 17, 17, 17, 17]],
};
export function графикКурса(куда) {
  const [путь, остриё, столбы] = КУРС[куда] || КУРС.flat, id = свойId('g');
  return `<svg class="dw-chart" viewBox="0 0 74 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></linearGradient></defs><path class="net" d="M0 10h74M0 20h74M0 30h74"/><path class="bars" d="${столбы.map((h, i) => `M${4 + i * 6.6} 40V${40 - h * .8}`).join('')}"/><path class="area" fill="url(#${id})" d="${путь} L68 40 L3 40Z"/><path class="ln" d="${путь}"/><path class="run" d="${путь}"/><path class="ln tipp" d="${остриё}"/></svg>`;
}
/** Стрелка-значок направления: вверх, вниз, ровно. */
export const стрелкаКурса = (куда) => рисунок('dw-arrow', '24 24', куда === 'up' ? '<path d="M12 3.500 20.500 13H15.500V20.500H8.500V13H3.500Z"/>' : куда === 'down' ? '<path d="M12 20.500 3.500 11H8.500V3.500H15.500V11H20.500Z"/>' : '<path d="M4 7h16v3.600H4ZM4 13.400h16V17H4Z"/>');

/* --- Оповещение: эмблемы служб ------------------------------------------------ */
// a — светлая грань, b — тень, c — вырез.
const СЛУЖБЫ = {
  emergency: '<path class="a" d="M20 4 37 34H3Z"/><path class="b" d="M20 4 37 34H20Z"/><path class="c" d="M18 14h4l-.8 10h-2.400ZM18.200 26.500h3.600v3.600h-3.600Z"/>',
  traffic: '<path class="b" d="M5 9h7l-1 6H7ZM35 9h-7l1 6h4ZM5 19h7l-1 6H7ZM35 19h-7l1 6h4Z"/><rect class="a" x="11" y="2" width="18" height="32" rx="5"/><path class="a" d="M18 34h4v5h-4Z"/><circle class="lr" cx="20" cy="8.500" r="4"/><circle class="ly" cx="20" cy="18" r="4"/><circle class="lg" cx="20" cy="27.500" r="4"/>',
  weather: '<path class="a" d="M11 24c-7 0-8-9-1-10 1-8 13-10 17-3 8-2 12 5 8 10-1 2-3 3-6 3Z"/><path class="b" d="M11 24c-3 0-5-2-5-4 8 3 20 2 30-1-1 3-3 5-7 5Z"/><path class="ly" d="M21 22h6l-4 6h5L18 38l3-8h-5Z"/>',
  roads: '<path class="a" d="M14 4h12l11 32H3Z"/><path class="b" d="M20 4h6l11 32H20Z"/><path class="c" d="M19 7h2v5h-2ZM18.700 15h2.600v7h-2.600ZM18.300 26h3.400v9h-3.400Z"/>',
  transport: '<path class="a" d="M12 3h16c4 0 6 2 6 6v18c0 3-2 5-5 5H11c-3 0-5-2-5-5V9c0-4 2-6 6-6Z"/><path class="b" d="M20 3h8c4 0 6 2 6 6v18c0 3-2 5-5 5h-9Z"/><path class="c" d="M10 11h20v9H10ZM15 5.500h10v3H15Z"/><circle class="ly" cx="12" cy="26" r="2.200"/><circle class="ly" cx="28" cy="26" r="2.200"/><path class="a" d="M9 33h5l-3 5H6ZM31 33h-5l3 5h5Z"/>',
  repairs: '<path class="a" d="M17 4h6l9 28H8Z"/><path class="b" d="M20 4h3l9 28H20Z"/><path class="c" d="M15.200 12h9.600l1.600 5H13.600ZM12 22h16l1.600 5H10.400Z"/><path class="a" d="M4 32h32v4H4Z"/>',
  utilities: '<path class="a" d="M5 12h9V8h-4V4h16v4h-4v4h3c6 0 9 4 9 10v2h-8v-1c0-2-1-3-3-3H5Z"/><path class="b" d="M5 16h20c5 0 8 3 9 8h-8v-1c0-2-1-3-3-3H5Z"/><path class="lb" d="M30 27c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8Z"/>',
  police: '<path class="a" d="M20 2c5 3 9 4 15 4 1 14-3 25-15 32C8 31 4 20 5 6c6 0 10-1 15-4Z"/><path class="b" d="M20 2c5 3 9 4 15 4 1 14-3 25-15 32Z"/><path class="c" d="m20 10 2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.100-5.900 3.100 1.200-6.500-4.800-4.600 6.600-.9Z"/>',
  health: '<path class="a" d="M14 3h12v11h11v12H26v11H14V26H3V14h11Z"/><path class="b" d="M20 3h6v11h11v12H26v11h-6Z"/><path class="cl" d="M5 20h8l3-6 4 13 3-9 2 2h10"/>',
  protest: '<path class="a" d="M4 15h9L30 6v26l-17-9H4Z"/><path class="b" d="M4 19h26v13l-17-9H4Z"/><path class="a" d="M9 23h6l2 12h-6Z"/><path class="al" d="M34 12q4 7 0 14"/>',
};
// Запасные эмблемы: колокол, свиток, вымпел, фонарь, печать — весть без темы.
const ЭМБЛЕМЫ = [
  '<path class="a" d="M20 3c-9 0-11 8-12 15-.5 6-2 8-5 11v2h34v-2c-3-3-4.500-5-5-11C31 11 29 3 20 3Z"/><path class="b" d="M20 3c9 0 11 8 12 15 .5 6 2 8 5 11v2H20Z"/><circle class="a" cx="20" cy="34.500" r="3.500"/><path class="c" d="M8 21h24v2.200H8Z"/>',
  '<path class="a" d="M9 5h22v29H9Z"/><path class="b" d="M20 8h11v23H20Z"/><path class="a" d="M7 2h26a3 3 0 0 1 0 6H7a3 3 0 0 1 0-6ZM7 32h26a3 3 0 0 1 0 6H7a3 3 0 0 1 0-6Z"/><path class="c" d="M13 12h14v2.400H13ZM13 17.500h14v2.400H13ZM13 23h9v2.400h-9Z"/>',
  '<path class="a" d="M6 2h3.400v36H6Z"/><path class="a" d="M9.400 5H36l-7 9 7 9H9.400Z"/><path class="b" d="M9.400 14H29l7 9H9.400Z"/><path class="c" d="M14 11.500h9v5h-9Z"/>',
  '<path class="a" d="M16 5a4 4 0 0 1 8 0l6 8H10Z"/><path class="b" d="M11.500 14h17l2 17h-21Z"/><path class="ly" d="M20 17c5 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9Z"/><path class="a" d="M8 31h24v5H8ZM12 14h2.400v17H12ZM25.600 14H28v17h-2.400Z"/>',
  '<path class="b" d="M12 22 7 38l7-3 6 3 6-3 7 3-5-16Z"/><circle class="a" cx="20" cy="15" r="13"/><path class="b" d="M20 2a13 13 0 0 1 0 26Z"/><circle class="c" cx="20" cy="15" r="7"/><circle class="a" cx="20" cy="15" r="3.500"/>',
];
export const ЭМБЛЕМ = ЭМБЛЕМЫ.length;
export const знакомаяСлужба = (ключ) => Boolean(СЛУЖБЫ[ключ]);
export const эмблема = (ключ, запас = 0) => рисунок('dw-emb', '40 40', СЛУЖБЫ[ключ] || ЭМБЛЕМЫ[Math.max(0, запас)]);
// Маяк: стеклянный колпак на цоколе, внутри — отражатель; лучи крутит CSS.
export const МАЯК = '<span class="dw-beacon" aria-hidden="true"><i class="rays"></i>' + рисунок('lamp', '44 40', '<path class="gl" d="M8 28V18C8 9 14 4 22 4s14 5 14 14v10Z"/><path class="rf" d="M17 28V17c0-4 2-7 5-7s5 3 5 7v11Z"/><path class="rb" d="M14 27V17M30 27V17"/><path class="hi" d="M12 24V18c0-6 3-9 7-10"/><path class="bs" d="M4 28h36v5H4ZM7 33h30l2 5H5Z"/><path class="bt" d="M4 28h36v1.800H4Z"/>') + '</span>';

/* --- Небо суток --------------------------------------------------------------- */
const ОБЛАКО = 'M9 24C1 24-1 14 7 12 8 3 21 0 26 7c8-4 17 1 16 9 8 0 8 8 1 8Z';
const облако = (x, y, k, класс = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path class="cl${класс}" d="${ОБЛАКО}"/><path class="cs${класс}" d="M5 20c10 3 28 3 41-1 1 3-1 5-3 5H9c-3 0-4-2-4-4Z"/></g>`;
const ДОМА = [
  'M0 100V72h9v-8h11v12h6V60h4v-6h6v6h4v18h7V66h13v10h5V58l6-6 6 6v20h8V64h14v12h6V70h15v30Z',
  'M0 100V68h12v8h7V56h3V46h2v10h3v20h8V62h15v8h6V54h12v20h7V60h5l4-9 4 9h5v16h9V66h12v10h6v24Z',
  'M0 100V74h8V60h14v14h6v-8h12v-8h10v14h8V52h4v-5h4v5h4v24h8V62h13v12h7V56h10v14h12v30Z',
  'M0 100V66h10v10h8V58h13v14h8V64h6l6-10 6 10h5v12h8V56h11v18h8V62h4V50h2v12h4v12h11v-8h10v34Z',
];
const СВЕТ = ['M12 70h2v3h-2ZM29 66h2v3h-2ZM33 74h2v3h-2ZM54 72h2v3h-2ZM74 64h2v3h-2ZM92 70h2v3h-2ZM98 78h2v3h-2ZM112 80h2v3h-2Z', 'M4 74h2v3H4ZM22 64h2v3h-2ZM39 68h2v3h-2ZM45 76h2v3h-2ZM60 62h2v3h-2ZM66 72h2v3h-2ZM84 66h2v3h-2ZM103 72h2v3h-2Z', 'M12 66h2v3h-2ZM17 74h2v3h-2ZM36 72h2v3h-2ZM43 64h2v3h-2ZM63 60h2v3h-2ZM80 68h2v3h-2ZM100 62h2v3h-2ZM112 76h2v3h-2Z', 'M4 72h2v3H4ZM22 64h2v3h-2ZM27 72h2v3h-2ZM50 66h2v3h-2ZM73 62h2v3h-2ZM79 72h2v3h-2ZM92 66h2v3h-2ZM112 74h2v3h-2Z'];
const КАПЛИ = { drizzle: 'M34 40l-2 6M52 44l-2 6M72 40l-2 6M88 45l-2 6M44 54l-2 6M64 55l-2 6M82 56l-2 6', rain: 'M28 38l-5 13M42 42l-5 13M56 38l-5 13M70 42l-5 13M84 38l-5 13M98 42l-5 13M35 58l-5 13M63 58l-5 13M91 58l-5 13', shower: 'M20 36l-7 18M32 40l-7 18M44 36l-7 18M56 40l-7 18M68 36l-7 18M80 40l-7 18M92 36l-7 18M104 40l-7 18M26 60l-6 14M50 60l-6 14M74 60l-6 14M98 60l-6 14' };
// Незнакомая погода: птицы, флюгер, листья, лёгкие полосы — любая погода, никакая в отдельности.
const ПОГОДА_ЛЮБАЯ = [
  '<g class="dr"><path class="bd" d="M26 32q4-5 8 0 4-5 8 0M46 44q3-4 6 0 3-4 6 0M70 28q4-5 8 0 4-5 8 0M88 42q3-4 6 0 3-4 6 0"/></g><g class="dr s2"><path class="bd" d="M58 54q2.500-3.500 5 0 2.500-3.500 5 0M34 56q2-3 4 0 2-3 4 0"/></g>',
  '<path class="bd" d="M44 82V34M38 60h12"/><g class="vn"><path class="cl" d="M26 38h24v-4.500L62 40l-12 6.500V42H26l-6 5V33Z"/></g><g class="dr"><path class="bd th" d="M66 26h36M74 32h40"/></g>',
  '<g class="dr"><path class="cl" d="M30 40c0-8 6-12 14-12 0 8-6 12-14 12ZM72 52c-8 0-11-6-11-13 8 0 11 6 11 13ZM86 34c1-7 7-10 13-9 0 7-6 10-13 9Z"/></g><g class="dr s2"><path class="cs" d="M50 58c0-6 5-9 11-9 0 6-5 9-11 9ZM92 58c-6-1-8-5-7-11 6 1 8 6 7 11Z"/><path class="bd th" d="M20 48q14-8 26 0M66 24q10-6 20 0"/></g>',
  '<g class="dr"><path class="bd th" d="M-6 28q22-9 44 0t44 0 44 0M4 48q18-7 36 0t36 0 36 0"/></g><g class="dr s2"><path class="bd" d="M-10 38q24-9 48 0t48 0 48 0"/></g>',
];
// Незнакомое время («суббота», «позже»): вместо солнца и луны — отвлечённый знак.
const ВРЕМЯ_ЛЮБОЕ = [
  '<circle class="sun" cx="60" cy="28" r="8"/><circle class="em" cx="60" cy="28" r="13.500"/>',
  '<path class="sun" d="M60 9l4 15 15 4-15 4-4 15-4-15-15-4 15-4Z"/><circle class="em" cx="60" cy="28" r="11"/>',
  '<path class="em" d="M36 48a24 24 0 0 1 48 0M43 48a17 17 0 0 1 34 0"/><path class="sun" d="M50 48a10 10 0 0 1 20 0Z"/>',
  '<circle class="em" cx="53" cy="28" r="12"/><circle class="em" cx="67" cy="28" r="12"/><path class="sun" d="M60 18.200a12 12 0 0 1 0 19.600 12 12 0 0 1 0-19.600Z"/>',
];
export const ПОГОД = ПОГОДА_ЛЮБАЯ.length, ВРЕМЁН = ВРЕМЯ_ЛЮБОЕ.length;
const ЗНАК_ПОГОДЫ = ['M3 10q3-4.500 6 0 3-4.500 6 0M10 17q2.700-4 5.400 0 2.700-4 5.400 0', 'M12 21V5M5 9h12M14 5.500 18.500 9 14 12.500M5 6.500v5M8 21h8', 'M5 19C4.500 10 10 5 19.500 4.500 19 14 14 19.500 5 19ZM5 19 14 10', 'M3 8q4.500-3.500 9 0t9 0M3 13q4.500-3.500 9 0t9 0M3 18q4.500-3.500 9 0t9 0'];
export const знакПогодыЛюбой = (k) => `<svg viewBox="0 0 24 24" class="hud-fc-ico" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ЗНАК_ПОГОДЫ[k]}"/></svg>`;
/** Кусок панорамы для времени суток: светило на своей высоте, погода, город. */
export function кусокНеба(небо, погода, i, { погодаЗап = -1, времяЗап = -1, один = false, явление = '' } = {}) {
  const ночь = небо === 'night', k = i % 4;
  const [сx, сy] = { dawn: [44, 44], noon: [60, 20], dusk: [77, 42], night: [70, 22] }[небо] || [60, 24];
  // Град, метель, радуга, жара… — свои слои поверх обычной погоды (decor-sky.js).
  const я = погодаЗап < 0 && явление ? сценаЯвления(явление, { о: облако, сx, сy, ночь, погода }) : null;
  const хмуро = я?.хмуро ?? (погодаЗап < 0 && ['cloudy', 'overcast', 'rain', 'shower', 'drizzle', 'storm', 'snow'].includes(погода)), g = свойId('s');
  const светило = времяЗап >= 0 ? `<circle class="halo" cx="60" cy="30" r="26" fill="url(#${g})"/>${ВРЕМЯ_ЛЮБОЕ[времяЗап]}` : ночь
    ? `<circle class="halo" cx="${сx}" cy="${сy}" r="19" fill="url(#${g})"/><path class="moon" d="M${сx + 3} ${сy - 11}a11 11 0 1 0 8 15 9 9 0 0 1-8-15Z"/><circle class="crt" cx="${сx - 5}" cy="${сy}" r="1.6"/><circle class="crt" cx="${сx - 1}" cy="${сy + 6}" r="1.1"/>`
    : `<circle class="halo" cx="${сx}" cy="${сy}" r="26" fill="url(#${g})"/>${небо === 'noon' ? `<g class="rays" style="transform-origin:${сx}px ${сy}px"><path d="${Array.from({ length: 12 }, (_, j) => { const a = j * Math.PI / 6, r = j % 2 ? 17 : 19; return `M${(сx + Math.cos(a) * 13.5).toFixed(1)} ${(сy + Math.sin(a) * 13.5).toFixed(1)}L${(сx + Math.cos(a) * r).toFixed(1)} ${(сy + Math.sin(a) * r).toFixed(1)}`; }).join('')}"/></g>` : ''}<circle class="sun" cx="${сx}" cy="${сy}" r="${небо === 'noon' ? 10 : 13}"/>`;
  const звёзды = ночь || небо === 'dusk' ? `<g class="st"><path d="M12 12h.1M26 26h.1M44 9h.1M58 30h.1M102 40h.1M110 10h.1M36 40h.1"/></g><g class="st s2"><path d="M18 34h.1M50 20h.1M68 8h.1M96 8h.1M8 48h.1M112 28h.1"/></g>` : '';
  const облака = я?.облака ?? (погодаЗап >= 0 ? ПОГОДА_ЛЮБАЯ[погодаЗап] : погода === 'clear' ? ''
    : погода === 'partly' || погода === 'wind' ? `<g class="dr">${облако(8, 28, .8)}</g><g class="dr s2">${облако(74, 34, .62)}</g>`
    : погода === 'fog' ? `<g class="dr">${облако(14, 14, .75)}</g>`
    : `<g class="dr s2">${облако(62, 8, 1.05, ' dk')}</g><g class="dr">${облако(10, 12, 1.25)}</g>${погода === 'overcast' || погода === 'storm' ? `<g class="dr s3">${облако(44, 22, 1.1, погода === 'storm' ? ' dk' : '')}</g>` : ''}`);
  const осадки = я ? я.осадки : погодаЗап >= 0 ? '' : погода === 'snow' ? '<g class="sn"><path d="M24 42h.1M40 50h.1M58 42h.1M76 52h.1M94 44h.1M32 62h.1M50 60h.1M68 64h.1M86 62h.1M104 58h.1M14 56h.1"/></g>'
    : погода === 'storm' ? `<g class="dp"><path d="${КАПЛИ.rain}"/></g><path class="bo" d="M66 34h10l-6 12h8L62 68l4-15h-8Z"/>`
    : КАПЛИ[погода] ? `<g class="dp"><path d="${КАПЛИ[погода]}"/></g>` : '';
  const ветер = погода === 'wind' && !я ? '<g class="wd"><path d="M6 22h46c8 0 8-11 0-11-4 0-6 3-5 6M20 32h64c9 0 9 12 0 12-5 0-6-4-5-6M2 44h40"/></g>' : '';
  const туман = погода === 'fog' && !я ? '<g class="fg"><path d="M-10 46h150M4 55h128M-14 64h110M104 64h40M10 73h120"/></g>' : '';
  // Единственное или нечётное последнее время суток занимает всю ширину: небо раздвигаем, город продолжаем в стороны.
  const даль = `<path class="far" d="${ДОМА[(k + 2) % 4]}" transform="translate(0 -19)"/>`, город = `<path class="town" d="M0 88h120v12H0Z"/><path class="town" d="${ДОМА[k]}" transform="translate(0 -10)"/>${небо === 'noon' ? '' : `<path class="lit" d="${СВЕТ[k]}" transform="translate(0 -10)"/>`}`, вширь = (ч) => (один ? `${ч}<g transform="translate(-120 0)">${ч}</g><g transform="translate(120 0)">${ч}</g>` : ч);
  return `<svg class="dw-scene" viewBox="${один ? '-72 0 264 100' : '0 0 120 100'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><radialGradient id="${g}"><stop offset="0" class="h0"/><stop offset="1" class="h1"/></radialGradient></defs>${звёзды}<g class="${хмуро ? 'veil' : 'lum'}">${светило}</g>${облака}${ветер}${вширь(даль)}${туман}${осадки}${вширь(город)}</svg>`;
}

/* --- Гороскоп ------------------------------------------------------------------ */
// Созвездия по карте неба, 72×48: звёзды [x, y, величина] и линии.
const СОЗВЕЗДИЯ = [
  [[[8, 14, 2], [36, 17, 3], [55, 27, 2.4], [61, 36, 1.8]], '0-1-2-3'],
  [[[5, 5, 2], [4, 22, 1.8], [36, 27, 3.2], [43, 32, 1.8], [46, 25, 1.8], [40, 20, 2], [58, 36, 1.8], [67, 43, 1.8]], '0-5-4-3-2-1 3-6-7'],
  [[[14, 6, 3], [18, 18, 1.8], [22, 31, 1.8], [12, 42, 2], [34, 6, 3.2], [38, 19, 1.8], [44, 31, 2], [38, 44, 1.8], [56, 40, 1.8]], '0-1-2-3 4-5-6-7 6-8 1-5'],
  [[[36, 5, 2], [36, 20, 2.4], [34, 29, 2], [13, 42, 2.4], [60, 40, 3]], '0-1-2-3 2-4'],
  [[[8, 13, 2], [15, 5, 1.8], [24, 9, 2], [23, 19, 2.4], [30, 25, 1.8], [26, 37, 3.4], [52, 20, 2.2], [66, 32, 2.8], [50, 36, 2]], '0-1-2-3-4-5-8-7-6-3 6-8'],
  [[[44, 43, 3.4], [38, 29, 1.8], [25, 22, 2.2], [9, 15, 1.8], [30, 7, 2], [52, 22, 2], [66, 26, 1.8], [50, 7, 2]], '0-1-2-3 2-4 1-5-6 5-7'],
  [[[36, 5, 2.8], [14, 19, 2.8], [55, 19, 2], [9, 40, 1.8], [60, 42, 2]], '0-1-2-0 1-3 2-4'],
  [[[8, 5, 2], [5, 14, 2.2], [9, 23, 2], [21, 14, 3.4], [26, 22, 1.8], [29, 33, 2], [35, 42, 1.8], [47, 44, 1.8], [58, 40, 2], [62, 31, 2.4], [55, 27, 1.8]], '0-3 1-3 2-3-4-5-6-7-8-9-10'],
  [[[21, 19, 2], [34, 8, 2], [47, 19, 2.2], [51, 35, 2.8], [22, 37, 2.4], [7, 26, 2], [61, 18, 2], [64, 29, 2]], '0-1-2-0 0-4-3-2-6-7-3 0-5-4'],
  [[[6, 8, 2.4], [12, 13, 2.2], [35, 41, 2], [50, 36, 2], [66, 13, 2.8], [42, 17, 1.8]], '0-1-2-3-4-5-1'],
  [[[5, 22, 1.8], [19, 14, 2.6], [31, 21, 1.8], [35, 12, 2.4], [41, 19, 1.8], [53, 25, 2], [58, 36, 2], [66, 44, 1.8], [30, 34, 2], [27, 45, 1.8]], '0-1-2-3-4-5-6-7 2-8-9'],
  [[[7, 9, 2], [15, 4, 1.8], [21, 11, 2], [13, 17, 1.8], [27, 24, 1.8], [36, 34, 1.8], [46, 43, 2.8], [53, 29, 1.8], [58, 17, 2], [54, 6, 1.8], [65, 7, 1.8]], '0-1-2-3-0 2-4-5-6-7-8-9-10-8'],
];
// Незнакомому знаку — своё небо: созвездия, которых нет на карте.
const СОЗВЕЗДИЯ_ЛЮБЫЕ = [
  [[[10, 34, 2], [24, 12, 2.8], [38, 28, 1.8], [52, 10, 2], [64, 32, 3]], '0-1-2-3-4'],
  [[[36, 6, 3], [18, 18, 1.8], [54, 18, 1.8], [26, 38, 2.2], [46, 38, 2.2]], '1-0-2-4-3-1'],
  [[[8, 24, 2], [24, 24, 2.4], [40, 12, 1.8], [40, 36, 1.8], [58, 24, 3]], '0-1-2-4-3-1'],
  [[[10, 10, 2.8], [28, 16, 1.8], [38, 28, 2.4], [30, 40, 1.8], [52, 34, 1.8], [64, 22, 2]], '0-1-2-3 2-4-5'],
  [[[36, 24, 3], [12, 12, 1.8], [60, 10, 2], [64, 38, 1.8], [14, 40, 2]], '0-1 0-2 0-3 0-4'],
];
const ЗНАКИ_ЛЮБЫЕ = ['✦', '✧', '✶', '✺', '❋'];
export const ЗНАКОВ = СОЗВЕЗДИЯ_ЛЮБЫЕ.length;
export const знакЛюбой = (k) => ЗНАКИ_ЛЮБЫЕ[k] || ЗНАКИ_ЛЮБЫЕ[0];
/** Созвездие знака гравировкой; незнакомому знаку — запасное. */
export function созвездие(index, запас = 0) {
  const с = СОЗВЕЗДИЯ[index] || СОЗВЕЗДИЯ_ЛЮБЫЕ[Math.max(0, запас)];
  const [звёзды, линии] = с;
  const d = линии.split(' ').map(ц => ц.split('-').map((n, i) => `${i ? 'L' : 'M'}${звёзды[n][0]} ${звёзды[n][1]}`).join('')).join('');
  return рисунок('dw-zod', '72 48', `<path class="zl" d="${d}"/><path class="zr" pathLength="100" d="${d}"/>${звёзды.map(([x, y, r], i) => (r >= 2.8 ? `<path class="zx" d="M${x} ${y - r * 2.4}L${x + r * .5} ${y - r * .5} ${x + r * 2.4} ${y} ${x + r * .5} ${y + r * .5} ${x} ${y + r * 2.4} ${x - r * .5} ${y + r * .5} ${x - r * 2.4} ${y} ${x - r * .5} ${y - r * .5}Z"/>` : '') ).join('')}${[0, 1].map(ч => `<path class="zs${ч ? ' o' : ''}" d="${звёзды.filter((_, i) => i % 2 === ч).map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`).join('')}"/>`).join('')}`);
}
const СТИХИИ = [
  ['fire', '<path class="a" d="M12 22a7 7 0 0 1-7-7c0-5 4-6 4-12 3 2 4.500 4.500 4.500 7 1.500-1 2-2.500 2-4 2.500 2.500 3.500 5.500 3.500 9a7 7 0 0 1-7 7Z"/><path class="c" d="M12 20a3.200 3.200 0 0 1-3-3.500c0-2 2-3 2.200-5.500 2.300 1.500 4 3.500 4 6A3.200 3.200 0 0 1 12 20Z"/>'],
  ['earth', '<path class="a" d="M1.500 20 9 6l4.500 7.500L16 10l6.500 10Z"/><path class="c" d="M9 6l2.700 4.500-1.700 1-1.200-1.200-1.800 1.500-.8-.8ZM16 10l2 3.100-1.300.6-1-.9-1.200.6-.3-.9Z"/>'],
  ['air', '<path class="s" d="M2.500 9h11a3 3 0 1 0-3-3M2.500 13.500h16a3 3 0 1 1-3 3M2.500 18h7a2 2 0 1 1-2 2"/>'],
  ['water', '<path class="a" d="M12 2.500s6.500 7 6.500 12a6.500 6.500 0 0 1-13 0c0-5 6.500-12 6.500-12Z"/><path class="t" d="M8.500 14.500a3.600 3.600 0 0 0 3 4"/>'],
];
export const СТИХИЯ_РУ = { fire: 'Огонь', earth: 'Земля', air: 'Воздух', water: 'Вода' };
/** Стихия знака: ключ и рисунок; незнакомому знаку — ничего. */
export const стихияЗнака = (index) => { if (!(index >= 0)) return null; const [ключ, тело] = СТИХИИ[index % 4]; return { ключ, имя: СТИХИЯ_РУ[ключ], рис: рисунок('dw-el', '24 24', тело) }; };
// День рисунком: клевер, гроза; ровный (в нём и всё незнакомое) — весы, вода, пирамидка камней, перо.
const ДНИ = {
  luck: '<path class="a" d="M12 11.500C5 12.500 3 9 4.500 6.800 6 4.600 9 5.500 9.500 7 9 3.500 11 2 13 2.800c2.500 1 1.500 5-1 8.700Z"/><path class="a b" d="M12.500 11.500c3.500-6 7.500-5.500 8.300-3 .7 2.300-1.300 4-3.300 3.700 3 .8 3.500 3.500 1.500 5-2.500 1.800-5.500-1.500-6.500-5.700Z"/><path class="a" d="M11.800 12.200c1 6-1.300 8.300-3.600 7.500-2-.700-2.200-2.700-1.200-4.200-2 1.500-4.300.8-4.500-1.500-.2-3 5-3.300 9.300-1.800Z"/><path class="s" d="M12.200 12.500c.8 4 2 6.500 4 9"/>',
  bad: '<path class="a" d="M6.500 14.500c-5 0-5.500-6.500-.5-7 .5-5.500 9-6.500 11.500-1.500 5-1 7 4.500 3.500 7-.8.900-1.800 1.500-3.500 1.500Z"/><path class="z" d="M12.500 11.500h4L14 16h3l-6 7 1.500-5H9.500Z"/><path class="s" d="M6 17.500l-1.500 3M18.500 17.500 17 20.500"/>',
  flat: '<path class="s" d="M12 3v17M7.500 20.500h9M4 7.500h16"/><path class="a" d="M4 7.500 1.500 14h5ZM20 7.500 17.500 14h5Z"/><path class="a" d="M1.200 14h5.600a2.800 2.800 0 0 1-5.600 0ZM17.200 14h5.600a2.800 2.800 0 0 1-5.600 0Z"/><circle class="a" cx="12" cy="3.500" r="1.800"/>',
};
const РОВНЫЕ_ДНИ = [ДНИ.flat,
  '<path class="s" d="M2 8q3.300-4 6.700 0t6.600 0 6.700 0M2 14q3.300-4 6.700 0t6.600 0 6.700 0M2 20q3.300-4 6.700 0t6.600 0 6.700 0"/>',
  '<path class="a" d="M5 17.500h14a2.200 2.200 0 0 1 0 4.500H5a2.200 2.200 0 0 1 0-4.500ZM7.500 11.800h9a2 2 0 0 1 0 4.200h-9a2 2 0 0 1 0-4.200ZM9.500 6.600h5a1.800 1.800 0 0 1 0 3.800h-5a1.800 1.800 0 0 1 0-3.800ZM11 2.200h2a1.500 1.500 0 0 1 0 3h-2a1.500 1.500 0 0 1 0-3Z"/>',
  '<path class="a" d="M5 18C3.500 9 9 3 21 2.500 20.500 13 15.500 19 7 18.500Z"/><path class="s" d="M2.500 21.500 7 16"/><path class="cut" d="M7 16 15.500 8M10 13.500V9.500M10 13.500h4"/>',
];
export const РОВНЫХ = РОВНЫЕ_ДНИ.length;
export const рисунокДня = (тон, запас = 0) => рисунок('dw-day', '24 24', ДНИ[тон] && тон !== 'flat' ? ДНИ[тон] : РОВНЫЕ_ДНИ[Math.max(0, запас)]);
/** Хрустальный шар на подставке: внутри туман и звёзды. */
export function шар() {
  const a = свойId('o'), b = свойId('o');
  return `<svg class="dw-orb" viewBox="0 0 100 104" aria-hidden="true" focusable="false"><defs><radialGradient id="${a}" cx=".36" cy=".3" r=".8"><stop offset="0" class="o0"/><stop offset=".45" class="o1"/><stop offset="1" class="o2"/></radialGradient><clipPath id="${b}"><circle cx="50" cy="44" r="37"/></clipPath></defs>`
    + `<path class="ft" d="M20 100c2-8 10-9 14-16h32c4 7 12 8 14 16Z"/><path class="ft2" d="M28 84c4-8 40-8 44 0 1 4-45 4-44 0Z"/><path class="fl" d="M26 95h48"/><circle fill="url(#${a})" cx="50" cy="44" r="38"/><g clip-path="url(#${b})"><g class="fog"><path d="M4 58c14-12 22 6 36-4s24-8 34 0 20 2 30-4v40H4Z"/></g><g class="fog f2"><path d="M-6 66c18-8 26 4 40-2s28 4 44-4 22 0 30 2v30H-6Z"/></g><g class="os"><path d="M34 30l1.800 4.200L40 36l-4.200 1.800L34 42l-1.800-4.200L28 36l4.200-1.800Z"/><path d="M62 24l1.300 3.200 3.200 1.300-3.200 1.300L62 33l-1.300-3.200-3.200-1.300 3.200-1.300Z"/><circle cx="50" cy="48" r="1.300"/><circle cx="70" cy="44" r="1.200"/><circle cx="44" cy="22" r="1"/></g></g><circle class="rm" cx="50" cy="44" r="37.300"/><path class="hl" d="M24 34c3-10 10-16 19-18"/><path class="hl h2" d="M74 60c-3 6-8 11-14 13"/></svg>`;
}

/* --- Афишная тумба --------------------------------------------------------------- */
/** Крыша: чешуйчатый купол, шпиль со флюгером, карниз. */
export function крышаТумбы() {
  const a = свойId('r');
  const рёбра = [-150, -112, -74, -37, 0, 37, 74, 112, 150].map(x => `M200 22Q${200 + x * .55} 34 ${200 + x * 1.18} 74`).join('');
  return `<svg class="dw-roof" viewBox="0 0 400 86" aria-hidden="true" focusable="false"><defs><linearGradient id="${a}"><stop offset="0" class="m0"/><stop offset=".34" class="m1"/><stop offset=".58" class="m2"/><stop offset="1" class="m0"/></linearGradient></defs><g class="vane" style="transform-origin:200px 8px"><path class="mt" d="M176 6h18v-3l8 5-8 5v-3h-18l4-2ZM206 7h14v-4l6 5-6 5V9h-14Z"/></g><path class="mt" d="M198.500 2h3v16h-3Z"/><circle class="mt" cx="200" cy="19" r="5"/><path fill="url(#${a})" d="M200 21C130 24 60 44 12 76h376C340 44 270 24 200 21Z"/><path class="ribs" d="${рёбра}"/><path class="rows" d="M70 50Q200 30 330 50M38 64Q200 42 362 64"/><path class="shine" d="M150 30Q100 42 66 66l22 2Q112 46 158 34Z"/><path fill="url(#${a})" d="M6 74h388v9H6Z"/><path class="dent" d="M6 83h388"/></svg>`;
}
// Картинка плаката 160×48 по виду события. a — краска, b — вторая, c — бумага, l — линия.
const ПЛАКАТЫ = {
  cinema: '<path class="b" d="M0 0h160v48H0Z"/><path class="c" d="M44 21 160 2v44L44 27Z" opacity=".34"/><path class="a" d="M10 18h30v18H10Z"/><circle class="a" cx="18" cy="11" r="8"/><circle class="a" cx="34" cy="12" r="6.500"/><circle class="b" cx="18" cy="11" r="3"/><circle class="b" cx="34" cy="12" r="2.500"/><path class="a" d="M40 21h6v7h-6ZM17 36l-6 12h4l6-12ZM30 36l5 12h-4l-5-12Z"/><path class="c" d="M96 12h50v26H96Z" opacity=".5"/><path class="a" d="M116 16v18l16-9Z"/>',
  theatre: '<path class="b" d="M0 0h160v48H0Z"/><path class="a" d="M0 0h36c0 22-10 36-36 44ZM160 0h-36c0 22 10 36 36 44Z"/><path class="ln" d="M10 0c0 20-3 30-10 38M22 0c0 22-8 34-20 41M150 0c0 20 3 30 10 38M138 0c0 22 8 34 20 41"/><path class="c" d="M52 10c8-4 18-4 26 0 1 16-3 26-13 30-10-4-14-14-13-30Z"/><path class="b" d="M57 19q4-4 7 0-3 3-7 0ZM67 19q4-4 7 0-3 3-7 0ZM58 27q7 8 14 0-7 3-14 0Z"/><path class="a" d="M84 14c8-4 17-4 25 0 1 16-3 25-12 29-10-4-14-13-13-29Z"/><path class="b" d="M89 22q3-2 6 1-4 2-6-1ZM99 23q3-3 6-1-2 3-6 1ZM90 35q7-7 13 0-6-3-13 0Z"/>',
  concert: '<path class="b" d="M0 0h160v48H0Z"/><path class="ln" d="M0 10q40-10 80 0t80 0M0 17q40-10 80 0t80 0M0 24q40-10 80 0t80 0"/><g class="nt"><path class="a" d="M30 26V6l16-4v20h-3V9l-10 2.500V28c0 5-10 6-10 1 0-3 4-4.500 7-3ZM43 22c-3-1-7 0-7 3 0 5 10 4 10-1V20ZM104 28V8h3c1 5 8 6 6 14-1-4-3-5-6-5v13c0 5-10 6-10 1 0-3 4-4.500 7-3Z"/></g><path class="c" d="M0 34h160v14H0Z"/><path class="b" d="M9 34h5v8H9ZM19 34h5v8h-5ZM35 34h5v8h-5ZM45 34h5v8h-5ZM55 34h5v8h-5ZM71 34h5v8h-5ZM81 34h5v8h-5ZM97 34h5v8h-5ZM107 34h5v8h-5ZM117 34h5v8h-5ZM133 34h5v8h-5ZM143 34h5v8h-5Z"/><path class="kl" d="M12 34v14M22 34v14M38 34v14M48 34v14M58 34v14M74 34v14M84 34v14M100 34v14M110 34v14M120 34v14M136 34v14M146 34v14M30 34v14M66 34v14M92 34v14M128 34v14"/>',
  exhibition: '<path class="b" d="M0 0h160v48H0Z"/><path class="ln" d="M38 0v6M80 0v3M122 0v6"/><path class="a" d="M16 6h44v34H16ZM68 3h24v40H68ZM100 6h44v34h-44Z"/><path class="c" d="M20 10h36v26H20ZM72 7h16v32H72ZM104 10h36v26h-36Z"/><path class="b" d="M20 36c4-12 9-3 14-12s8 1 11-2 6 4 11 4v10ZM104 36l11-15 7 8 7-12 11 19Z"/><circle class="a" cx="28" cy="17" r="3"/><circle class="a" cx="80" cy="18" r="5"/><path class="a" d="M73 39c0-12 14-12 14 0Z"/><circle class="a" cx="112" cy="16" r="2.500"/>',
  festival: '<path class="b" d="M0 0h160v48H0Z"/><path class="ln" d="M0 4q40 16 80 4t80-4"/><path class="a" d="M12 8l10 3-6 9ZM52 13l10-2-3 10ZM92 6l10-2-3 10ZM132 5l10 0-5 9Z"/><path class="c" d="M32 12l10 1-6 9ZM72 9l10-3-3 11ZM112 4l10 0-4 10Z"/><path class="a" d="M80 14 44 30l4 18h64l4-18Z"/><path class="c" d="M80 14 62 30l2 18h10l1-18ZM80 14l18 16-2 18H86l-1-18Z"/><path class="a" d="M79 6h2v9h-2ZM81 6l9 3-9 3Z"/><circle class="c" cx="20" cy="36" r="6"/><circle class="a" cx="138" cy="34" r="6"/><path class="ln" d="M20 42v6M138 40v8"/>',
  sport: '<path class="b" d="M0 0h160v48H0Z"/><path class="ln" d="M0 40h160M0 30h160M80 0v48"/><circle class="ln" cx="80" cy="30" r="14"/><circle class="c" cx="80" cy="22" r="15"/><path class="b" d="M80 14l7 5-2.700 8h-8.600L73 19ZM80 7v3l6-1ZM92 16l3 4-1 5-3-3ZM68 16l-3 4 1 5 3-3ZM73 33l3 3 4-1-1-3Z"/><path class="a" d="M10 16h40v4H10ZM18 24h30v4H18ZM110 16h40v4h-40ZM112 24h30v4h-30Z"/>',
  club: '<path class="b" d="M0 0h160v48H0Z"/><g class="nt"><path class="a" d="M80 22 10 48h26ZM80 22l70 26h-26ZM80 22 56 48h12ZM80 22l24 26H92Z" opacity=".55"/></g><path class="ln" d="M80 0v6"/><circle class="c" cx="80" cy="20" r="14"/><path class="kl" d="M66 20h28M68 13h24M68 27h24M80 6v28M73 8q-5 12 0 24M87 8q5 12 0 24"/><path class="a" d="M24 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM130 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',
  street: '<path class="b" d="M0 0h160v48H0Z"/><path class="a" d="M46 20h34q14 0 26-14v32Q94 24 80 24H46ZM40 18h6v8h-6Z"/><path class="ln" d="M58 24v9q0 5 6 5h10q6 0 6-5v-9M64 20v-7M70 20v-7M76 20v-7"/><path class="c" d="M114 14l12-7 2 3-12 7ZM116 21h15v3h-15ZM114 28l12 7-2 3-12-7Z"/><circle class="c" cx="20" cy="14" r="3"/><circle class="a" cx="30" cy="36" r="3"/><circle class="c" cx="144" cy="38" r="3"/>',
  lecture: '<path class="b" d="M0 0h160v48H0Z"/><path class="a" d="M70 24h20l4 24H66Z"/><path class="c" d="M66 20h28v5H66Z"/><path class="ln" d="M80 20q0-8 8-10"/><circle class="c" cx="90" cy="9" r="4"/><path class="c" d="M14 12h32v18H28l-6 6v-6h-8ZM112 6h34v18h-6v6l-6-6h-22Z"/><path class="kl" d="M19 18h22M19 24h14M117 12h24M117 18h16"/>',
};
// Запасные плакаты: звёзды, лучи, лента, ромбы, круги — афиша любого события.
const ПЛАКАТЫ_ЛЮБЫЕ = [
  '<path class="b" d="M0 0h160v48H0Z"/><path class="a" d="M80 4l5 13 14 1-11 9 4 13-12-7-12 7 4-13-11-9 14-1Z"/><path class="c" d="M28 14l2.500 6 6.500 1-5 4 1.500 6.500-5.500-3.500-5.500 3.500L24 25l-5-4 6.500-1ZM132 14l2.500 6 6.500 1-5 4 1.500 6.500-5.500-3.500-5.500 3.500 1.500-6.500-5-4 6.500-1Z"/><path class="ln" d="M0 42h160"/>',
  '<path class="b" d="M0 0h160v48H0Z"/><path class="a" d="M80 50 0 34v14ZM80 50 0 6v14ZM80 50 26 0h18ZM80 50 62 0h14ZM80 50 98 0H84ZM80 50 134 0h-18ZM80 50 160 6v14ZM80 50 160 34v14Z"/><circle class="c" cx="80" cy="46" r="17"/><circle class="b" cx="80" cy="46" r="11"/>',
  '<path class="b" d="M0 0h160v48H0Z"/><path class="ln" d="M6 5h148v38H6ZM10 9h140v30H10Z"/><path class="a" d="M22 20h18v18H22l7-9ZM138 20h-18v18h18l-7-9Z"/><path class="c" d="M34 14h92v18H34Z"/><path class="kl" d="M44 20h72M52 26h56"/>',
  '<path class="b" d="M0 0h160v48H0Z"/><path class="a" d="M16 2l14 22-14 22L2 24ZM80 2l14 22-14 22-14-22ZM144 2l14 22-14 22-14-22Z"/><path class="c" d="M48 2l14 22-14 22-14-22ZM112 2l14 22-14 22-14-22Z"/><path class="b" d="M16 15l6 9-6 9-6-9ZM48 15l6 9-6 9-6-9ZM80 15l6 9-6 9-6-9ZM112 15l6 9-6 9-6-9ZM144 15l6 9-6 9-6-9Z"/>',
  '<path class="b" d="M0 0h160v48H0Z"/><circle class="a" cx="52" cy="24" r="20"/><circle class="b" cx="52" cy="24" r="14"/><circle class="c" cx="52" cy="24" r="8"/><circle class="c" cx="108" cy="24" r="20"/><circle class="b" cx="108" cy="24" r="14"/><circle class="a" cx="108" cy="24" r="8"/><path class="ln" d="M4 8v32M12 12v24M156 8v32M148 12v24M80 4v40"/>',
];
export const ПЛАКАТОВ = ПЛАКАТЫ_ЛЮБЫЕ.length;
export const знакомыйПлакат = (ключ) => Boolean(ПЛАКАТЫ[ключ]);
export const плакат = (ключ, запас = 0) => рисунок('dw-art', '160 48', ПЛАКАТЫ[ключ] || ПЛАКАТЫ_ЛЮБЫЕ[Math.max(0, запас)], ' preserveAspectRatio="xMidYMid slice"');

/* --- Отрывные листки -------------------------------------------------------------- */
// Набросок ручкой на листке: сначала по словам объявления, потом по рубрике.
const НАБРОСКИ = {
  cat: 'M22 40c-7 0-10-6-9-12 1-5 4-8 6-11L18 6l6 5h6l6-5-1 11c4 4 7 10 5 17-1 4-4 6-8 6Z M40 40c9 0 12-7 9-12-2-3-6-1-4 2 2 3 1 6-3 6',
  dog: 'M17 15c-5-5-12 1-8 6-6 3-2 12 4 9 1 6 10 5 9-2h12c-1 7 8 8 9 2 6 3 10-6 4-9 4-5-3-11-8-6Z M22 21h12',
  book: 'M4 10c8-4 17-3 24 2 7-5 16-6 24-2v24c-8-3-17-3-24 2-7-5-16-5-24-2Z M28 12v24 M10 16c4-1 8-1 12 1 M10 22c4-1 8-1 12 1 M34 17c4-2 8-2 12-1 M34 23c4-2 8-2 12-1',
  music: 'M20 32V10l22-5v22 M20 16l22-5 M20 32c0 5-11 6-11 1 0-4 7-6 11-1Z M42 27c0 5-11 6-11 1 0-4 7-6 11-1Z',
  bike: 'M14 20a10 10 0 1 0 .1 0Z M42 20a10 10 0 1 0 .1 0Z M14 30l9-16h12l7 16 M23 14l7 16H14 M30 30l5-16-2-6h6 M19 10h8',
  sofa: 'M8 20c0-9 3-12 9-12h22c6 0 9 3 9 12 M4 22c0-4 7-4 7 0v5h34v-5c0-4 7-4 7 0v12H4Z M10 34v4 M46 34v4 M28 8v18',
  'Продаю': 'M6 8h18l26 20-14 12L10 22Z M14 14a2.500 2.500 0 1 0 .1 0 M26 20l10 8 M22 24l9 7',
  'Куплю': 'M14 14c-10 8-12 24 0 26h26c12-2 10-18 0-26Z M14 14c-2-4-4-6-6-8 6 2 10-2 14 0s10-2 14 0 6 0 10 0c-3 2-5 4-6 8 M27 20v14 M32 23c-3-3-10-2-9 1s9 2 9 6-8 4-10 0',
  'Даром': 'M6 16h44v8H6Z M10 24h36v15H10Z M25 16h6v23h-6Z M28 16C18 14 14 4 20 4s8 8 8 12c0-4 2-12 8-12s2 10-8 12Z',
  'Жильё': 'M6 22 28 5l22 17 M12 18v21h32V18 M23 39V27h10v12 M17 24h1 M38 24h1 M38 6v7',
  'Ищу': 'M22 6a14 14 0 1 0 .1 0Z M32 30l14 10 M34 27l14 10c2 2-1 6-3 4L31 31 M15 16c2-4 6-5 9-4',
  'Потери': 'M17 6a9 9 0 1 0 .1 0Z M17 12a3 3 0 1 0 .1 0Z M23 22l20 18 M33 31l5-5 M38 35.500l4-4 M38 6c5-3 11 0 10 5-1 4-5 4-5 8 M43 25h.1',
  'Приглашаем': 'M18 24c-7 0-11-6-11-11S11 4 18 4s11 4 11 9-4 11-11 11Z M36 28c-7 0-10-5-10-10 1-4 4-8 10-8s11 4 11 9-4 9-11 9Z M18 24c0 6 4 10 8 17 M36 28c-2 6-8 8-10 13 M12 10c1-2 3-3 5-3',
  'Услуги': 'M10 38 30 18 M8 34l4 6 M30 18c-3-7 3-14 10-12l-5 6 5 5 6-5c2 7-5 13-12 10 M40 38 18 14 M10 6l10 4 2 6-6-2Z M34 32l10 10',
  phone: 'M19 4h18c2 0 3 1 3 3v30c0 2-1 3-3 3H19c-2 0-3-1-3-3V7c0-2 1-3 3-3Z M16 10h24 M16 33h24 M27 36.500h2 M25 7h6 M21 16h9 M21 21h14',
  tablet: 'M14 3h26c2 0 3 1 3 3v34c0 2-1 3-3 3H14c-2 0-3-1-3-3V6c0-2 1-3 3-3Z M15 8h24v28H15Z M25.5 39.5h3 M19 13h9 M19 17h6 M19 24h5v5h-5Z M29.500 24h5v5h-5Z M48 9v25l-1.500 5-1.500-5V9Z',
  laptop: 'M12 6h32v23H12Z M16 10h24v15H16Z M6 36l6-7h32l6 7c0 2-1 3-3 3H9c-2 0-3-1-3-3Z M24 35h8',
  car: 'M11 31H5v-8l7-3 6-9h19l7 9 7 3v8h-4 M37 31H21 M16 26a5 5 0 1 0 .1 0Z M42 26a5 5 0 1 0 .1 0Z M17 20h26 M28 11v9',
  clothes: 'M20 5c2 5 14 5 16 0l4 3-3 9 8 22H11l8-22-3-9Z M19 17.500h18 M23 24l-4 14 M33 24l4 14 M28 23v16',
  pram: 'M10 17h34c0 9-6 14-15 14S10 26 10 17Z M28 17V4c10 0 16 6 16 13 M10 17 6 9H2 M20 30l-2 5 M36 30l2 5 M18 34a4 4 0 1 0 .1 0Z M38 34a4 4 0 1 0 .1 0Z M28 17 39 7',
  plant: 'M16 27h24 M18 27l3 14h14l3-14 M28 27V14 M28 21c-10 1-13-5-13-11 9-1 13 4 13 11Z M28 16c8 1 12-4 12-11-8-1-12 4-12 11Z M20 14l5 5',
  cake: 'M9 24h38v15H9Z M9 24c0-5 3-7 7-7h24c4 0 7 2 7 7 M9 28c4 5 9 5 12.700 0 3.700 5 8.700 5 12.600 0 3.900 5 8.700 5 12.700 0 M28 17v-6 M28 11c-4-3 0-5 0-8 3 3 4 5 0 8Z',
  ticket: 'M5 12h46v7c-4 0-4 6 0 6v7H5v-7c4 0 4-6 0-6Z M38 12v3 M38 18v3 M38 24v3 M38 29v3 M12 19h19 M12 25h12',
  camera: 'M6 13h11l4-6h14l4 6h11v26H6Z M28 17a8 8 0 1 0 .1 0Z M28 21a4 4 0 1 0 .1 0Z M42 18h4 M10 18h4',
  cap: 'M3 17 28 7l25 10-25 10Z M14 22v11c8 6 20 6 28 0V22 M49 19v14 M47 38l2-5 2 5Z',
  ring: 'M28 17a12 12 0 1 0 .1 0Z M28 21a8 8 0 1 0 .1 0Z M22 4h12l5 5-11 9-11-9Z M17 9h22 M25 9l3 9 3-9',
  bird: 'M11 41c2-13 3-23 12-27 2-8 14-9 16 0l7 4-7 2c0 11-8 17-17 17Z M33 14h.1 M22 23c6 0 9 4 8 10-5 1-9-3-8-10Z M27 37v5 M32 35v6',
  horse: 'M18 40h-7C4 22 13 5 28 5s24 17 17 35h-7c5-14 2-27-10-27S13 26 18 40Z M13 24h.1 M16 14h.1 M28 9h.1 M40 14h.1 M43 24h.1 M13 33h.1 M43 33h.1',
  bag: 'M8 15h40v24H8Z M20 15V9c0-2 1-3 3-3h10c2 0 3 1 3 3v6 M8 25h17 M31 25h17 M25 22h6v7h-6Z',
  tool: 'M9 8h17c5 0 8 3 9 7H9Z M17 15h7v26h-7Z M17 33h7 M43 6v17 M40 6h6 M43 23l-3 4v14h6V27Z',
  jar: 'M17 11h22v4c4 2 5 5 5 9v13c0 2-1 3-3 3H15c-2 0-3-1-3-3V24c0-4 1-7 5-9Z M15 4h26v7H15Z M17 24h22v10H17Z M22 29h12',
  sport: 'M4 17h6v11H4Z M10 11h6v23h-6Z M16 19h24v7H16Z M40 11h6v23h-6Z M46 17h6v11h-6Z',
  cups: 'M7 15h17v13c0 5-3 8-8.500 8S7 33 7 28Z M24 18c6-1 6 9 0 9 M34 15h17v13c0 5-3 8-8.500 8S34 33 34 28Z M34 18c-6-1-6 9 0 9 M12 10c-2-3 2-3 0-6 M19 10c-2-3 2-3 0-6 M39 10c-2-3 2-3 0-6 M46 10c-2-3 2-3 0-6',
  washer: 'M11 4h34v38H11Z M11 13h34 M28 17a10 10 0 1 0 .1 0Z M19 28c4-3 7 3 11 0s5-1 7 0 M16 8.500h8 M36 8.500h.1 M40 8.500h.1',
  box: 'M8 14 28 5l20 9v19l-20 9-20-9Z M8 14l20 9 20-9 M28 23v19 M18 9.500l20 9v8l-5 2v-8',
  'Обмен': 'M8 15h34l-8-9 M42 15l-8 8 M48 30H14l8-8 M14 30l8 9',
  'Внимание': 'M28 5 51 39H5Z M28 16v12 M28 33.500h.1',
};
Object.assign(НАБРОСКИ, { 'Уроки': НАБРОСКИ.cap, 'Работа': НАБРОСКИ.bag, 'Попутчики': НАБРОСКИ.car, 'Знакомства': НАБРОСКИ.cups, 'Доставка': НАБРОСКИ.box });
const ПО_СЛОВУ = [['кот кош* котят* котен* cat kitten', 'cat'], ['щен* собак* пес =псу =пса =псом dog pupp*', 'dog'], ['книг книж* учебник* book textbook', 'book'], ['гитар* пианино скрипк* музык* guitar piano violin music', 'music'], ['велосипед* самокат* bike bicycle', 'bike'], ['диван* кресл* шкаф* мебел* sofa couch furniture', 'sofa'],
  ['попуга* канарейк* птиц птич* parrot bird canary', 'bird'], ['лошад* =конь =коня =коней =кони подков* телег* седл* horse cart saddle', 'horse'], ['коляск* игрушк* кроватк* пеленк* stroller toy crib', 'pram'],
  ['телефон смартфон* айфон* phone smartphone iphone', 'phone'], ['планшет* айпад* ipad tablet', 'tablet'], ['ноутбук* ноут макбук* компьютер* монитор* принтер* laptop macbook computer monitor printer', 'laptop'], ['фотограф* фотосесс* фотоаппарат* съемк* photograph* photoshoot camera', 'camera'],
  ['стиральн* стиралк* посудомо* сушильн* швейн* холодильник* микроволновк* пылесос* washing_machine dishwasher dryer fridge refrigerator microwave vacuum', 'washer'],
  ['машин автомобил* =авто мотоцикл* гараж* car motorcycle garage', 'car'], ['плать* куртк* =пальто одежд* костюм* шуб* обув* сапог* dress coat clothes jacket suit boots', 'clothes'], ['кольц* =колец серьг* сережк* украшен* браслет* ring jewelry jewellery earring* bracelet', 'ring'],
  ['=цветы =цветов =цветок букет* растени* рассад* саженц* =семена flower bouquet plant seedling* seeds', 'plant'], ['торт тортик* пирог* пирож* выпечк* булочк* =хлеб =хлеба cake pie bakery bread pastry', 'cake'], ['травы трав зель* настойк* снадоб* отвар* варень* =мед =меда herb potion jam honey remedy', 'jar'],
  ['билет* ticket', 'ticket'], ['сумк* рюкзак* чемодан* кошел* bag backpack suitcase wallet purse', 'bag'], ['инструмент* дрел* молот* =пила =пилу станок* tool drill hammer', 'tool'],
  ['йог* спортзал* тренировк* тренер* футбол* бассейн* гантел* yoga gym training trainer football', 'sport'], ['урок* курс репетитор* lesson course tutor', 'cap']].map(([сл, н]) => [слова(сл), н]);
// Запасные: рупор, конверт, перо, реплики, листок — просто объявление.
const НАБРОСКИ_ЛЮБЫЕ = [
  ['Объявление', 'M6 18v10h8l22 10V8L14 18Z M14 28l3 11h6l-3-9 M41 16c4 3 4 11 0 14 M46 11c7 6 7 18 0 24'],
  ['Записка', 'M6 10h44v28H6Z M6 11l22 16 22-16 M6 37l15-14 M50 37 35 23'],
  ['Заметка', 'M10 40c4-20 14-32 36-36-2 18-14 28-32 30 M10 40l22-22 M20 30l1-9 M20 30l10-1 M26 40h22'],
  ['Сообщение', 'M5 6h30v18H20l-7 7v-7H5Z M40 14h11v18h-7v7l-7-7H22 M12 13h16 M12 18h10'],
  ['К сведению', 'M12 4h24l9 9v28H12Z M36 4v9h9 M19 17h12 M19 23h19 M19 29h19 M19 35h11'],
];
export const НАБРОСКОВ = НАБРОСКИ_ЛЮБЫЕ.length;
export const запаснаяРубрика = (k) => НАБРОСКИ_ЛЮБЫЕ[Math.max(0, k)][0];
export const знакомоеОбъявление = (текст, рубрика) => Boolean(ПО_СЛОВУ.find(([rx]) => rx.test(текст)) || НАБРОСКИ[рубрика]);
export const набросок = (текст, рубрика, запас = 0) => рисунок('dw-sketch', '56 44', `<path d="${НАБРОСКИ[(ПО_СЛОВУ.find(([rx]) => rx.test(текст)) || [])[1]] || НАБРОСКИ[рубрика] || НАБРОСКИ_ЛЮБЫЕ[Math.max(0, запас)][1]}"/>`);

/* --- Форум ------------------------------------------------------------------------- */
/** Знак ранга: щит, на нём столько шевронов, сколько ступеней (1–4); у легенды — корона.
    Середина щита — y 17 (по площади: книзу он сужается), вокруг неё и стоит вся стопка. */
const шевроны = (n) => { const шаг = n > 3 ? 4.7 : 5.4, низ = 17 + ((n - 1) * шаг + 4.4) / 2; return Array.from({ length: n }, (_, i) => `M9 ${+(низ - i * шаг).toFixed(2)}l7-4.4 7 4.4`).join(''); };
export const знакРанга = (n) => рисунок('dw-rank', '32 36', `<path class="a" d="M16 1.500 30 6v13c0 8-6 13-14 16C8 32 2 27 2 19V6Z"/><path class="b" d="M16 1.500 30 6v13c0 8-6 13-14 16Z"/><path class="s" d="${n >= 5 ? 'M8 21.500l-2-10 6 5 4-8 4 8 6-5-2 10ZM8 25.500h16' : шевроны(Math.max(1, n))}"/>`);
