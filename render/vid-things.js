// hud-manager/render/vid-things.js
//
// Рисунки видов: Место («Ключ с биркой», «Открытка»), Цели («Дорога», «Лестница»),
// Расписание («Билеты»).
// Данные и порядок строк — в файле самого вида (render/views-fields.js), цвета и
// движение — в css/vid-things.css: здесь только формы, без единого цвета.

import { ИКОНКИ } from './view-icons.js?v=23.91.44-species.1';
import { номераЗапасных, запаснойРяд } from './decor-memory.js?v=23.91.44-species.1';

const ф = (n) => (Math.round(n * 10) / 10).toString();
function зерно(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
let счёт = 0;
const новыйId = (п) => `vth-${п}-${(++счёт).toString(36)}`;
const слово = (ру, en) => new RegExp('(?<![\\p{L}])(?:' + ру + '|(?:' + en + ')(?![a-z]))', 'iu');
const КОНЕЦ = '(?!\\p{L})';

/* ============================== КЛЮЧ С БИРКОЙ ============================= */

// Ключ лежит бородкой влево, ушко (центр 106·37) надето на кольцо справа.
// Ушко: внешний край и отверстие одним контуром (evenodd), рядом — фаска.
const УШКИ = {
  // Квартирный: круглая головка с плечиками.
  round: ['M84 30c3-11 12-17 23-17a24 24 0 0 1 0 48c-11 0-20-6-23-17Z', 'M90 33c3-8 9-13 17-13a17 17 0 0 1 9 2.500', 9],
  // Служебный: шестигранная головка.
  hex: ['M84 31l7-13c1-2 3-3 5-3h22c2 0 4 1 5 3l8 16c1 2 1 4 0 6l-8 16c-1 2-3 3-5 3H96c-2 0-4-1-5-3l-7-13Z', 'M91 31l5-9c.600-1.200 1.700-2 3-2h17', 9],
  // Старинный: трилистник.
  clover: ['M88 33c-4-3-5-7-3-11 3-6 10-7 15-3 1-7 7-11 14-10 8 1 12 8 10 15 6-1 11 4 11 13s-5 14-11 13c2 7-2 14-10 15-7 1-13-3-14-10-5 4-12 3-15-3-2-4-1-8 3-11Z', 'M91 27c0-4 5-6 8-3M105 21c0-5 4-8 9-7', 8],
  // Резной: сердцевидная рамка с завитком.
  heart: ['M86 32c4-12 14-19 24-18 12 1 21 10 21 23s-9 22-21 23c-10 1-20-6-24-18Z', 'M93 31c3-7 9-11 16-10.500', 9],
};
const РЕЗЬБА = { clover: '<path class="cut" d="M94 37a4 4 0 1 0 8 0a4 4 0 1 0-8 0"/>', heart: '<path class="cut" d="M93 37c3-5 7-7 10-6-1 3-1 9 0 12-3 1-7-1-10-6Z"/>', round: '<path class="line" d="M90 37h13"/>', hex: '<path class="line" d="M93 30v14M97 28v18"/>' };
const плоский = '<path class="met" d="M88 30H17L8 37l6 7h4l4-5 5 5h6l4-7 5 7h5l4-4 4 4h7l3-3h20Z"/><path class="line" d="M17 33.500h66"/><path class="hi" d="M18 31h66"/>';
const старинный = '<path class="met" d="M88 33H15c-3 0-5 1.800-5 4s2 4 5 4h3v17c0 1 1 2 2 2h6v-7h5v7h6c1 0 2-1 2-2V41h49Z"/><path class="line" d="M24 46v6M33 46v6"/><path class="hi" d="M15 34.500h66"/>'
  + '<path class="met" d="M76 29.500h4a1.500 1.500 0 0 1 1.500 1.500v12a1.500 1.500 0 0 1-1.500 1.500h-4a1.500 1.500 0 0 1-1.500-1.500V31a1.500 1.500 0 0 1 1.500-1.500ZM84 27.500h3.500a1.500 1.500 0 0 1 1.500 1.500v16a1.500 1.500 0 0 1-1.500 1.500H84a1.500 1.500 0 0 1-1.500-1.500V29a1.500 1.500 0 0 1 1.500-1.500Z"/>';
const автомобильный = '<path class="met" d="M84 31H16l-8 6 8 6h68Z"/><path class="line" d="M20 37c6-5 10 4 17 0s10 4 17 0 10 3 16 0h10"/><path class="hi" d="M17 32.500h66"/>';
const ВИДЫ_КЛЮЧЕЙ = {
  home: 'round', school: 'hex', work: 'hex', hospital: 'hex', shop: 'round', cafe: 'heart', hotel: 'clover', castle: 'clover', temple: 'clover', stage: 'heart', car: 'fob', plane: 'fob', train: 'hex', city: 'round', alley: 'round', kitchen: 'round', bedroom: 'round', bathroom: 'round', balcony: 'round', corridor: 'round', market: 'round', pharmacy: 'hex',
  classroom: 'hex', gym: 'hex', arena: 'hex', pool: 'hex', lab: 'hex', workshop: 'hex', warehouse: 'hex', roof: 'hex', bar: 'heart', club: 'heart', restaurant: 'heart', fair: 'heart', library: 'clover', hall: 'clover', prison: 'clover', cemetery: 'clover', ruins: 'clover', cave: 'clover',
};
/** Ключ на кольце. Форма — по роду места; до электричества бывают только ключи с бородкой. */
export function ключНаКольце(род, текст, старина) {
  let ушко = ВИДЫ_КЛЮЧЕЙ[род] || ['round', 'heart', 'hex', 'clover'][номераЗапасных([String(текст || '')], 4)[0]];
  if (старина && !['clover', 'heart'].includes(ушко)) ушко = зерно(текст) % 2 ? 'clover' : 'heart';
  const id = новыйId('k'), м = `fill="url(#${id}m)"`;
  const стержень = (ушко === 'fob' ? автомобильный : ушко === 'clover' || ушко === 'heart' ? старинный : плоский).replaceAll('class="met"', `class="met" ${м}`);
  let голова;
  if (ушко === 'fob') {
    // Ключ от машины: пластиковый корпус с кнопками и металлической петлёй.
    голова = `<path class="body" fill="url(#${id}b)" d="M90 15h27c9 0 15 9 15 22s-6 22-15 22H90c-5 0-8-4-8-9V24c0-5 3-9 8-9Z"/><path class="hi" d="M91 18h25c6 0 11 6 12 14"/>`
      + `<path class="btn" d="M91 25h13v10H91ZM91 39h13v10H91Z"/><path class="sym" d="M95.500 31v-2a2 2 0 0 1 4 0v2M94.500 31h6M95 44h5M97.500 41.500v5"/><circle class="hole" cx="119" cy="37" r="7"/><circle class="rim" cx="119" cy="37" r="7"/>`;
  } else {
    const [край, фаска, r] = УШКИ[ушко];
    голова = `<path class="met" ${м} fill-rule="evenodd" d="${край}M${114 - r} 37a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0-${r * 2} 0Z"/>${РЕЗЬБА[ушко]}<path class="hi" d="${фаска}"/><circle class="rim" cx="114" cy="37" r="${r}"/>`;
  }
  return `<svg class="vth-key" viewBox="0 0 156 74" aria-hidden="true"><defs><linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="m0"/><stop offset=".34" class="m1"/><stop offset=".6" class="m2"/><stop offset="1" class="m3"/></linearGradient>`
    + `<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="b0"/><stop offset="1" class="b1"/></linearGradient></defs>`
    + `<circle class="ring" cx="135" cy="37" r="17"/><circle class="ring-hi" cx="135" cy="37" r="17"/><g class="turn">${стержень}${голова}</g><path class="ring" d="M118 37A17 17 0 0 1 135 20"/><path class="ring-hi" d="M118 37A17 17 0 0 1 135 20"/></svg>`;
}
// Цепочка: звено лицом, звено ребром. На узкой карточке лежит сверху вниз (css).
export const ЦЕПОЧКА = '<svg class="vth-chain" viewBox="0 0 52 14" aria-hidden="true">' + [0, 1, 2].map(k => `<path class="lk" d="M${k * 16 + 6} 3.200h8a3.800 3.800 0 0 1 0 7.600h-8a3.800 3.800 0 0 1 0-7.600Z"/>${k < 2 ? `<path class="ed" d="M${k * 16 + 14.500} 7h7"/>` : ''}`).join('') + '</svg>';

/* ================================ ОТКРЫТКА ================================ */
// Сама картинка — render/vid-places.js.

/** Штемпель: дата и час сцены. Даты нет — в круге звезда, выдуманных чисел не ставим. */
export function штемпель(дата, время) {
  const д = дата ? new Date(дата) : null, дв = (n) => String(n).padStart(2, '0');
  const ч = (String(время || '').match(/\d{1,2}:\d{2}/) || [''])[0];
  const центр = д ? `<text class="d" x="27" y="23.500">${дв(д.getUTCDate())}.${дв(д.getUTCMonth() + 1)}</text><text class="y" x="27" y="39">${ч || д.getUTCFullYear()}</text>`
    : ч ? `<text class="d" x="27" y="31">${ч}</text>` : '<path class="star" d="M27 15l3.400 8.600L39 27l-8.600 3.400L27 39l-3.400-8.600L15 27l8.600-3.400Z"/>';
  const волна = (y) => `M50 ${y}q5-5 10 0t10 0 10 0 10 0 10 0`;
  return `<svg class="vth-mark" viewBox="0 0 102 54" aria-hidden="true"><circle cx="27" cy="27" r="25"/><circle class="in" cx="27" cy="27" r="21.500"/>${д ? '<path class="in" d="M8 27h38"/>' : ''}${центр}<path class="wv" d="${[13, 20, 27, 34, 41].map(волна).join('')}"/></svg>`;
}

/* ================================= ДОРОГА ================================= */

// Участок дороги на одну цель. Волна: строка слева — дорога обходит её справа, и
// наоборот; на стыках участки сходятся. Дальше — у́же: первый участок под ногами,
// последний у горизонта. k — доля ширины, а — размах.
function участок(i, сторона, k0, k1, а, разметка) {
  const цx = (t) => 50 + сторона * а * Math.sin(Math.PI * t), ш = (t) => k0 * Math.pow(k1 / k0, t);
  const T = Array.from({ length: 15 }, (_, n) => n / 14);
  const край = (к, доля = 1) => T.map(t => `${ф(цx(t) + к * ш(t) * доля)} ${ф(100 - t * 100)}`);
  const лента = (от, до) => 'M' + край(-1, от).join('L') + 'L' + край(1, до).reverse().join('L') + 'Z';
  const штрих = (t0, t1) => { const w = (t) => ш(t) * .07; return `M${ф(цx(t0) - w(t0))} ${ф(100 - t0 * 100)}L${ф(цx(t1) - w(t1))} ${ф(100 - t1 * 100)}L${ф(цx(t1) + w(t1))} ${ф(100 - t1 * 100)}L${ф(цx(t0) + w(t0))} ${ф(100 - t0 * 100)}Z`; };
  const сторонняя = (к) => { const a = край(к, .84), b = край(к, .74).reverse(); return 'M' + a.join('L') + 'L' + b.join('L') + 'Z'; };
  return `<path class="sho" d="${лента(1.22, 1.22)}"/><path class="asp" d="${лента(1, 1)}"/><path class="edg" d="${сторонняя(-1)}${сторонняя(1)}"/><path class="dsh" d="${Array.from({ length: разметка }, (_, n) => штрих((n + .22) / разметка, (n + .7) / разметка)).join('')}"/>`;
}
const КУСТ = (i) => `<svg class="vth-bush" viewBox="0 0 64 44" aria-hidden="true"><ellipse class="sd" cx="33" cy="41" rx="27" ry="2.600"/>${i % 2
  ? '<path class="t2" d="M40 41V31h3v10Z"/><path class="t0" d="M41.500 2c5 7 8 12 7 15l-2-.5c3 5 5 9 4.500 12l-2.500-.5c3 3 4 5 3.500 6.500H31c-.500-1.500.500-3.500 3.500-6.500l-2.500.5c-.500-3 1.500-7 4.500-12l-2 .5c-1-3 2-8 7-15Z"/><path class="t1" d="M41.500 2c-5 7-8 12-7 15l2-.5c-3 5-5 9-4.500 12l2.500-.5c-3 3-4 5-3.500 6.500h7Z"/><path class="t0" d="M17 41c-9 0-14-5-12-10 1-4 5-5 7-4 1-4 8-5 10-1 5-1 8 3 7 7 2 4-3 8-12 8Z"/><path class="t1" d="M7 33c0-3 3-5 6-4 1-3 5-4 8-2"/>'
  : '<path class="t2" d="M20 41V28h3.500v13Z"/><path class="t0" d="M21.500 31c-9 2-17-2-16-9-4-5 0-11 6-11 2-7 13-8 16-2 7-1 11 5 8 10 3 6-4 12-14 12Z"/><path class="t1" d="M8 20c-2-3 1-7 5-7 1-5 8-7 12-4"/><path class="t0" d="M46 41c-8 0-12-4-10-8 1-3 4-4 6-3 2-4 8-4 10 0 5 0 8 3 6 6 0 3-5 5-12 5Z"/><path class="t1" d="M38 34c0-3 4-4 6-2 1-3 5-4 7-2"/>'}</svg>`;
// Метка на дороге: «сейчас» — стрелка пути, как она лежит на асфальте; дальше — кольцо-веха.
const МЕТКА_СЕЙЧАС = '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse class="halo" cx="30" cy="27" rx="27" ry="13"/><ellipse class="disc" cx="30" cy="25" rx="21" ry="10.500"/><path class="thick" d="M30 6 45 31l-15-6-15 6Z"/><path class="arr" d="M30 2 45 27l-15-6-15 6Z"/><path class="arr2" d="M30 2v19l-15 6Z"/></svg>';
const МЕТКА_ВПЕРЕДИ = '<svg viewBox="0 0 60 30" aria-hidden="true"><ellipse class="halo" cx="30" cy="16" rx="26" ry="12"/><ellipse class="hoop" cx="30" cy="15" rx="18" ry="8"/><ellipse class="core" cx="30" cy="15" rx="7" ry="3.200"/></svg>';
/** Один участок пути: обе раскладки (широкая и узкая), метка, обочина. */
export function участокПути(i) {
  const сторона = i % 2 ? -1 : 1, шир = (n) => Math.max(1.700, 9.200 * Math.pow(.62, n)), узк = (n) => Math.max(11, 37 * Math.pow(.74, n));
  const столбики = [.14, .5, .86].map(t => { const ш = шир(i) * Math.pow(шир(i + 1) / шир(i), t); return `<i class="vth-peg" style="--x:${ф(50 + сторона * (26 * Math.sin(Math.PI * t) + ш * 1.420))}%;--y:${ф(100 - t * 100)}%;--s:${ф(Math.max(.34, .95 * Math.pow(.66, i + t)))}"></i>`; }).join('');
  return `<svg class="vth-seg is-wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${участок(i, сторона, шир(i), шир(i + 1), 26, 4)}</svg>`
    + `<svg class="vth-seg is-slim" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${участок(i, сторона, узк(i), узк(i + 1), 12, 4)}</svg>`
    + `<span class="vth-side" aria-hidden="true">${столбики}${КУСТ(i)}</span>`
    + `<i class="vth-at${i ? '' : ' is-now'}" style="--s:${ф(Math.max(.42, Math.pow(.76, i)))}" aria-hidden="true">${i ? МЕТКА_ВПЕРЕДИ : МЕТКА_СЕЙЧАС}</i>`;
}
// Даль: солнце у самого горизонта, три гряды в дымке, дорога уходит за холм.
export function дальДороги() {
  const id = новыйId('h');
  return `<svg class="vth-far" viewBox="0 0 460 92" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="${id}"><stop offset="0" class="g0"/><stop offset=".35" class="g1"/><stop offset="1" class="g2"/></radialGradient></defs>`
    + `<circle class="glow" cx="230" cy="62" r="120" fill="url(#${id})"/><g class="rays">${Array.from({ length: 9 }, (_, k) => { const a = (-162 + k * 18) * Math.PI / 180; return `<path d="M${ф(230 + Math.cos(a) * 30)} ${ф(62 + Math.sin(a) * 30)}L${ф(230 + Math.cos(a) * (k % 2 ? 46 : 58))} ${ф(62 + Math.sin(a) * (k % 2 ? 46 : 58))}"/>`; }).join('')}</g><circle class="sun" cx="230" cy="62" r="21"/>`
    + '<path class="c" d="M60 30h40a6 6 0 0 0 0-12 10 10 0 0 0-19-2 8 8 0 0 0-15 2 6 6 0 0 0-6 12ZM338 40h48a6 6 0 0 0 0-12 11 11 0 0 0-20-2 8 8 0 0 0-15 2 6 6 0 0 0-13 12Z"/>'
    + '<path class="r0" d="M0 60l34-16 26 12 40-26 34 24 30-10 40 18 50-14 36 12 44-28 36 22 34-12 56 20v30H0Z"/><path class="r1" d="M0 74c40-16 70-14 110-4s70 2 100-2 70-10 110 2 80-12 140-2v24H0Z"/><path class="r2" d="M0 86c60-14 120-8 180-6 30 1 70 1 100 0 60-2 120-8 180 4v8H0Z"/></svg>';
}

/* ================================ ЛЕСТНИЦА ================================ */

// Предмет на ступени говорит, когда она: песочные часы — скоро, подзорная труба —
// когда-нибудь, фонарь — позже… Незнакомая подпись — запасной предмет.
const ПРЕДМЕТЫ = {
  me: '<ellipse class="sd" cx="12" cy="28.600" rx="9" ry="1.500"/><path class="p0" d="M4.500 28.500c0-3 2-4 3.500-5 1.500-3 2-6 2-9h4c0 3 .5 6 2 9 1.500 1 3.500 2 3.500 5Z"/><path class="p1" d="M4.500 28.500c0-3 2-4 3.500-5 1.500-3 2-6 2-9h1.600c0 4-.6 8-2.600 14Z"/><ellipse class="p0" cx="12" cy="14.400" rx="5" ry="1.500"/><ellipse class="p0" cx="12" cy="8" rx="5" ry="5.600"/><path class="p1" d="M8.800 9.500c-.800-3 .6-5.400 2.700-5.800"/>',
  glass: '<ellipse class="sd" cx="12" cy="28.600" rx="8" ry="1.400"/><path class="gl" d="M7 9c0 6 4 6.500 4 9.500s-4 3.500-4 8h10c0-4.500-4-5-4-8s4-3.500 4-9.500Z"/><path class="sn" d="M8.300 13.500h7.400c-.8 2.300-2.700 3-3.200 4.700h-1c-.5-1.700-2.400-2.400-3.200-4.700ZM8 26.500c.5-2 2.200-3 4-3.500 1.800.5 3.500 1.500 4 3.500Z"/><path class="p0" d="M5.500 6.500h13V9h-13ZM5.500 26.200h13v2.500h-13Z"/><path class="p1" d="M5.500 7.100h13M5.500 26.800h13"/>',
  scope: '<ellipse class="sd" cx="12" cy="28.600" rx="9" ry="1.400"/><path class="ln" d="M12 18 6 28.500M12 18l6 10.500M12 18v10"/><g transform="rotate(-24 12 15)"><path class="p0" d="M2 12.500h7v5H2ZM9 11.500h7v7H9ZM16 10h6v10h-6Z"/><path class="p1" d="M2 13.400h7M9 12.400h7M16 11h6"/></g>',
  lamp: '<ellipse class="sd" cx="12" cy="28.600" rx="8" ry="1.400"/><path class="ln" d="M8 10a4 5 0 0 1 8 0"/><circle class="lg" cx="12" cy="19" r="10"/><path class="p0" d="M7 10.500h10v2.500H7ZM6 25.500h12v3H6Z"/><path class="gl" d="M7.500 13h9v12.500h-9Z"/><path class="fm" d="M12 23.800c-3-1-2.500-4 0-7 2.500 3 3 6 0 7Z"/><path class="p1" d="M7 11.100h10M6 26.100h12"/>',
  star: '<ellipse class="sd" cx="12" cy="28.600" rx="7" ry="1.400"/><circle class="lg" cx="12" cy="13" r="10"/><path class="sn" d="m12 5 2.400 5.300 5.800.6-4.300 3.900 1.200 5.700-5.100-2.900-5.100 2.900 1.200-5.700-4.300-3.900 5.800-.6Z"/><path class="p0" d="M8 28.500c0-3 2-4 4-8 2 4 4 5 4 8Z"/>',
  plant: '<ellipse class="sd" cx="12" cy="28.600" rx="8" ry="1.400"/><path class="lf" d="M12 20c-1-6-5-8-8-8 0 5 3 8 8 8ZM12 20c0-7 3-10 8-11 0 6-3 10-8 11ZM12 20c-3-6-2-11 1-14 3 5 2 10-1 14Z"/><path class="p0" d="M6.500 19.500h11l-1.500 9H8Z"/><path class="p1" d="M6.500 20.200h11"/>',
  books: '<ellipse class="sd" cx="12" cy="28.600" rx="10" ry="1.400"/><path class="p0" d="M3.500 23.500h17v5h-17ZM5 18.500h15v5H5Z"/><path class="sn" d="M4.500 13.500h13v5h-13Z"/><path class="pg" d="M6 25h14M7 20h12.500M6.500 15h10.500"/>',
  globe: '<ellipse class="sd" cx="12" cy="28.600" rx="7" ry="1.400"/><path class="ln" d="M12 25v3M7.500 28h9M5 8a9.500 9.500 0 1 0 14 13"/><circle class="gl" cx="12" cy="14" r="7.200"/><path class="lf" d="M7 10c2-3 5-3.500 6-2s-1 2-1 4-3 2-4 1-2-2-1-3ZM13 15c2-1 4 0 4 1.500s-2 3.500-3 3.500-2-4-1-5Z"/>',
};
const ПО_ВРЕМЕНИ = { Сейчас: 'me', Скоро: 'glass', 'Когда-нибудь': 'scope', Потом: 'plant', Позже: 'lamp', Мечта: 'star' };
/** Предметы для ступеней: соседние запасные не повторяются. */
export function предметыСтупеней(подписи) {
  const ЗАПАС = ['books', 'lamp', 'globe', 'plant'], номера = номераЗапасных(подписи.map(([когда, что]) => (ПО_ВРЕМЕНИ[когда] ? null : когда + '|' + что)), ЗАПАС.length);
  return подписи.map(([когда], i) => { const имя = i === 0 ? 'me' : ПО_ВРЕМЕНИ[когда] && ПО_ВРЕМЕНИ[когда] !== 'me' ? ПО_ВРЕМЕНИ[когда] : ЗАПАС[Math.max(0, номера[i])]; return `<svg class="vth-item is-${имя}" viewBox="0 0 24 30" aria-hidden="true">${ПРЕДМЕТЫ[имя]}</svg>`; });
}
export const ФЛАГ = '<svg class="flag" viewBox="0 0 34 40" aria-hidden="true"><ellipse class="sd" cx="7" cy="38.500" rx="6" ry="1.400"/><path class="pole" d="M7 4v34"/><path class="pole-hi" d="M6.500 5v32"/><circle class="knob" cx="7" cy="3.400" r="2.200"/><g class="cloth"><path class="c0" d="M8 6c5-3 9 2 14 0s7-1 9-1c-3 3-4 5-4 7s1 4 4 6c-4 0-6 0-9 1-5 2-9-3-14 0Z"/><path class="c1" d="M8 6c5-3 9 2 14 0v13c-5 2-9-3-14 0Z"/></g></svg>';

/* ================================= БИЛЕТЫ ================================= */

// Род дела: слово на билете, знак и оттенок. Сначала точное: «встреча с врачом» —
// здоровье, «обед у мамы» — еда; «встреча» и «дом» — в самом конце.
const ДЕЛА = [
  ['health', 'Здоровье', ИКОНКИ.cross, 'врач|доктор|лекар[яеью]|знахар|целител|при[её]м у|узи' + КОНЕЦ + '|больниц|клиник|стоматолог|дантист|анализ|процедур|массаж|осмотр|терапевт|терапи|психолог|психотерап|лекарств|прививк|укол|гинеколог|перевязк', 'doctor|hospital|clinic|dentist|check-?up|ultrasound|therapy|therapist|massage|vaccination|medicine|appointment with dr'],
  ['call', 'Звонок', ИКОНКИ.phone, 'звон(?:ок|ки|ка|ить)|позвон|перезвон|созвон|дозвон|набрать(?! вес)|видеосвяз', 'call|call back|phone|ring|video ?call'],
  ['food', 'За столом', ИКОНКИ.fork, 'обед|пообед|ужин|поужин|завтрак|позавтрак|ланч|бранч|кафе' + КОНЕЦ + '|ресторан|кофе' + КОНЕЦ + '|пикник|чаепит|банкет|пир(?:а|у)?' + КОНЕЦ + '|застоль|шашлык', 'dinner|lunch|breakfast|brunch|coffee|restaurant|picnic|tea|feast|supper'],
  ['study', 'Учёба', ИКОНКИ.book, 'урок|лекци|экзамен|зач[её]т|школ|универ|семинар|курсы|курсов|тренинг|заняти|репетитор|учёб|учеб|пара по|контрольн', 'lesson|lecture|exam|school|university|seminar|course|class|tutor|study|homework'],
  ['sport', 'Спорт', ИКОНКИ.ball, 'трениров|спорт|пробежк|матч|бассейн|йог[аеуи]' + КОНЕЦ + '|фитнес|зал(?:а|е)?' + КОНЕЦ + '(?! суда| заседан)|бокс|спарринг|поединок|дуэль|турнир|секци', 'training|gym|sport|run|match|pool|yoga|fitness|boxing|sparring|duel|tournament|practice'],
  ['party', 'Выход в свет', ИКОНКИ.music, 'праздник|вечеринк|день рождения|юбилей|свадьб|годовщин|концерт|театр|кино' + КОНЕЦ + '|выставк|бал(?:а|у)?' + КОНЕЦ + '|спектакл|премьер|фестивал|корпоратив|при[её]м' + КОНЕЦ + '|церемони', 'party|birthday|anniversary|wedding|concert|theat(?:re|er)|movie|exhibition|ball|premiere|festival|ceremony|gala|reception'],
  ['papers', 'Бумаги', ИКОНКИ.scales, 'суд(?:а|е|у)?' + КОНЕЦ + '|заседани|нотариус|юрист|адвокат|банк(?:е|а|у)?' + КОНЕЦ + '|документ|подпис|договор|паспорт|оплат|налог|виз[аыу]' + КОНЕЦ, 'court|hearing|notary|lawyer|bank|documents?|sign|contract|passport|payment|taxes|visa'],
  ['shop', 'Покупки', ИКОНКИ.bag, 'магазин|покупк|купить|рынок|закуп|шопинг|забрать заказ|доставк|примерк|заехать за', 'shop|shopping|buy|market|groceries|delivery|fitting|pick up'],
  ['trip', 'В пути', ИКОНКИ.road, 'поезд|рейс|вылет|самол[её]т|вокзал|аэропорт|отъезд|приезд|прилёт|прилет|выезд|уезж|переезд|такси' + КОНЕЦ + '|путешеств|командиров|прогул|поход|экскурси|дорог[аеуи]' + КОНЕЦ + '|поехать|в путь|возвращени[ея] (?:в|во|на|из|со?|домой)' + КОНЕЦ + '|вернуться (?:в|во|на|из|домой)' + КОНЕЦ, 'trip|flight|train|airport|departure|arrival|travel|journey|drive|walk|hike|tour|move to'],
  ['letter', 'Почта', ИКОНКИ.letter, 'письм|почт|посылк|отправить|конверт|бандерол', 'letter|mail|post|parcel|send'],
  ['work', 'Работа', ИКОНКИ.work, 'работ|смен[аыуе]' + КОНЕЦ + '|совещан|план[её]рк|отч[её]т|сдач[аеиу]|сдать|дедлайн|офис|презентац|заказ|проект|клиент|интервью|собеседован|съ[её]мк|дежурств|репетиц|эфир|летучк|доклад', 'work|shift|meeting|briefing|report|deadline|office|presentation|project|client|interview|shoot|shooting|rehearsal|duty|submit'],
  ['meet', 'Встреча', ИКОНКИ.hearts, 'встреч|встрет|свидан|увидет|гост[ияе]' + КОНЕЦ + '|визит|переговор|зайти к|заехать к|навестить|посидеть с|разговор', 'meet|date|visit|guests?|see|talk|negotiations?'],
  ['home', 'Дом', ИКОНКИ.house, 'уборк|убрать|ремонт|стирк|сборк|собрать|починить|дом(?:а|ой)?' + КОНЕЦ + '|приготов|готовк|полить|выгул|кроватк|мебел', 'cleaning|clean|repair|laundry|assemble|fix|home|cook|water the|walk the dog|furniture'],
  ['rest', 'Отдых', ИКОНКИ.moon, 'сон' + КОНЕЦ + '|спать|лечь|отдых|отдохн|выходн|ванн[аыу]|спа' + КОНЕЦ + '|баня|сауна|полежать', 'sleep|rest|bed|day off|spa|sauna|relax|nap'],
].map(([к, имя, знак, ру, en]) => [к, имя, знак, слово(ру, en)]);
// «Встреча по поводу звонка» — встреча, а не звонок. Но «После обеда у мамы» целиком состоит из оборота — читаем как есть.
const БЕЗ_ГЛАГОЛА = /^(?:по поводу|насчёт|насчет|из-за|после|about|regarding|after)(?![\p{L}])/iu;
/** Дела списком: [{ род, имя, знак(svg) }]. Незнакомые — запасные знаки, соседи разные. */
export function делаБилетов(тексты) {
  const нашли = тексты.map(т => ДЕЛА.find(([, , , rx]) => rx.test(String(т || '').replace(/(?<![\p{L}])(?:по поводу|насчёт|насчет|из-за|после|about|regarding|after)(?![\p{L}]).*$/iu, ' ')) || rx.test(БЕЗ_ГЛАГОЛА.test(String(т || '').trim()) ? String(т) : '')));
  const запас = запаснойРяд('событие', тексты.map((т, i) => (нашли[i] ? null : String(т || ''))));
  return нашли.map((д, i) => (д ? { род: д[0], имя: д[1], знак: `<svg class="vth-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${д[2]}"/></svg>` } : { род: 'any', имя: 'Входной билет', знак: запас[i] }));
}
/** Штрихкод: полосы от текста дела, у каждого билета свой. */
export function штрихкод(текст) {
  let x = 0, d = '', h = зерно(текст) || 1;
  const полоса = (w) => { d += `M${x} 0h${w}v24h-${w}Z`; x += w; };
  полоса(1); x += 1; полоса(1); x += 1;
  while (x < 54) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; полоса(1 + ((h >>> 0) % 3)); x += 1 + ((h >>> 4) % 2); }
  x += 1; полоса(1); x += 1; полоса(1);
  return `<svg class="code" viewBox="0 0 ${x} 24" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
const ДНИ = [/^(?:вс|воскр|sun)/i, /^(?:пн|понед|mon)/i, /^(?:вт|втор|tue)/i, /^(?:ср|сред|wed)/i, /^(?:чт|четв|thu)/i, /^(?:пт|пятн|fri)/i, /^(?:сб|субб|sat)/i];
/**
 * Какое дело ближайшее: номер или -1. Считаем от даты и часа сцены; не смогли
 * понять ни одного дня — ни одно не выделяем, чем выделить не то.
 * пункты — [{ день, час }], час — число минут или null.
 */
export function ближайшееДело(пункты, датаСцены, времяСцены) {
  const ч = String(времяСцены || '').match(/(\d{1,2}):(\d{2})/), СУТКИ = 1440;
  const сейчас = ч ? +ч[1] * 60 + +ч[2] : 0, д0 = датаСцены ? Math.round(датаСцены / 864e5) : null;
  const деньСцены = д0 === null ? null : new Date(датаСцены).getUTCDay();
  const когда = пункты.map(({ день, час }) => {
    const д = String(день || '').trim(), м = час ?? 1439; // часа нет — в этот день, но после дел с часом
    let дней = null; const пт = ДНИ.findIndex(rx => rx.test(д)), ч2 = д.match(/(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?/);
    if (!д || /^(?:сегодня|today|tonight)/i.test(д)) дней = 0;
    else if (/^(?:послезавтра|the day after)/i.test(д)) дней = 2;
    else if (/^(?:завтра|tomorrow)/i.test(д)) дней = 1;
    else if (ч2 && д0 !== null) { const год = ч2[3] ? (+ч2[3] < 100 ? 2000 + +ч2[3] : +ч2[3]) : new Date(датаСцены).getUTCFullYear(); дней = Math.round(Date.UTC(год, +ч2[2] - 1, +ч2[1]) / 864e5) - д0; if (!ч2[3] && дней < -180) дней += 365; }
    else if (пт >= 0 && деньСцены !== null) { дней = (пт - деньСцены + 7) % 7; if (!дней && час !== null && м < сейчас) дней = 7; }
    if (дней === null) return Infinity;
    const т = дней * СУТКИ + м;
    return т < сейчас && (дней < 0 || час !== null) ? Infinity : т;
  });
  const мин = Math.min(...когда);
  return Number.isFinite(мин) ? когда.indexOf(мин) : -1;
}
