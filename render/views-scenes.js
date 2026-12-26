// hud-manager/render/views-scenes.js
//
// Рисованные предметы для видов блоков: вид выглядит тем, чем назван.
//   • Разоблачение — «Шкала» (лестница из тени на свет), «Маска»
//     (венецианская, осыпается осколками), «Песочные часы»;
//   • Страхи — «Термометры» и «Во тьме» (коридор и фонарик);
//   • Глубина конфликта — «Погода»; Шрамы доверия — «Швы»; Детская — «Ростомер».
// Здесь только рисунки по готовым данным: разбор полей — в views.js,
// views-fields.js, views-plus.js, family-views.js. Оформление —
// css/views-scenes.css. Движение — под мышью или по касанию (общее правило
// .hud-v в css/views.css), первый кадр каждой анимации — вид в покое.

import { hudHashSeed } from '../utils.js?v=23.91.24-species.1';

const ф = (n) => String(Math.round(n * 10) / 10);
const огр = (v, a, b) => Math.max(a, Math.min(b, v));
let счёт = 0;
const новыйId = (п) => `hud-xs-${п}-${(++счёт).toString(36)}`;
const случай = (ключ) => { let s = (hudHashSeed(String(ключ)) >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/* ===================== РАЗОБЛАЧЕНИЕ: ШКАЛА С ЛАМПОЙ ===================== */

// Участки шкалы: откуда, докуда, как называется.
const УЧАСТКИ = [[0, 30, 'в тени'], [30, 60, 'догадки'], [60, 85, 'трещит'], [85, 100, 'раскрыто']];
const ПРОХОЖИЙ = '<svg viewBox="0 0 44 100" aria-hidden="true"><path class="b" d="M22.6 2.2C27.4 2 30.4 5.6 30.2 10.4L31.4 13.6L29.8 14.6C29.8 17.6 28.6 19.2 25.6 19L25.4 21.6C30 23.4 32.4 27 33 33L34.6 47.4C34.8 50 32.4 51 31 48.8L28.8 41L29.6 60C31.8 66 33.6 71.6 33.8 77.4L34 92.4L38.6 95.2C39.8 96.4 39 98 37 98H28.6L28 79.4L22.4 67.6L18.2 80.6L11.6 92.8L14.6 96C15.4 97.2 14.6 98 13 98H4.6L4.4 95.4L11.4 78L13.2 60.4C11 60 9.4 59.2 8.4 58C11 48 11.4 40 12.4 32.6C13 26.6 15.6 22.8 19.6 21.2L19.4 18.2C15.8 16 14.2 12.8 14.6 9.2C15 5 18.2 2.4 22.6 2.2Z"/><path class="r" d="M30.2 10.4L31.4 13.6L29.8 14.6C29.8 17.6 28.6 19.2 25.6 19M25.4 21.6C30 23.4 32.4 27 33 33L34.6 47.4M29.6 60C31.8 66 33.6 71.6 33.8 77.4L34 92.4L38.6 95.2"/></svg>';
const ЛАМПА = '<svg viewBox="0 0 60 74" aria-hidden="true"><path class="wr" d="M30 0V26"/><path class="cp" d="M25 24h10l2 8H23Z"/><path class="sd" d="M23 32h14c10 3 17 11 19 22H4C6 43 13 35 23 32Z"/><path class="hi" d="M12 49c2-7 7-12 14-14"/><path class="rm" d="M3 54h54v4H3Z"/><path class="bl" d="M20 58h20c0 7-4 11-10 11s-10-4-10-11Z"/></svg>';

/** «Шкала»: линейка от тьмы к свету, по ней едет лампа — чем ближе к правде, тем светлее человек в конце шкалы. */
export function шкалаСвета(v) {
  const где = УЧАСТКИ.findIndex(([, до], i) => v < до || i === УЧАСТКИ.length - 1);
  return `<div class="xs-lux" style="--v:${ф(v)};--l:${(v / 100).toFixed(2)}" aria-hidden="true"><div class="rule"><i class="fill"></i><i class="tk"></i>`
    + УЧАСТКИ.map(([от]) => от).concat(100).map(n => `<b class="${n <= v ? 'is-past' : ''}" style="--p:${n}">${n}</b>`).join('')
    + `<span class="lamp"><i class="glow"></i>${ЛАМПА}</span></div><i class="cone"></i><span class="man">${ПРОХОЖИЙ}</span>`
    + `<span class="zones">${УЧАСТКИ.map(([от, до, имя], i) => `<em class="${i < где ? 'is-past' : i === где ? 'is-now' : ''}" style="--w:${до - от}">${имя}</em>`).join('')}</span></div>`;
}

/* ===================== РАЗОБЛАЧЕНИЕ: ВЕНЕЦИАНСКАЯ МАСКА ===================== */

const ЛИЦО = 'M100 26C64 24 38 40 34 74C31 98 35 124 46 148C58 174 80 204 100 208C120 204 142 174 154 148C165 124 169 98 166 74C162 40 136 24 100 26Z';
// Осколки правой половины по очереди: [при каком проценте отпал, многоугольник].
const ОСКОЛКИ = [
  [40, [[158, 74], [200, 66], [200, 116], [160, 114], [142, 94]]],
  [48, [[112, 0], [200, 0], [200, 66], [158, 74], [134, 58], [106, 50]]],
  [55, [[160, 114], [200, 116], [200, 168], [150, 154], [134, 124]]],
  [62, [[106, 50], [134, 58], [158, 74], [142, 94], [118, 72]]],
  [70, [[150, 154], [200, 168], [200, 230], [126, 230], [128, 166]]],
  [77, [[118, 72], [142, 94], [160, 114], [134, 124], [112, 118], [104, 92]]],
  [84, [[112, 118], [134, 124], [150, 154], [128, 166], [108, 164], [98, 138]]],
  [90, [[108, 164], [128, 166], [126, 230], [102, 230], [96, 186]]],
  [97, [[0, 118], [50, 124], [66, 152], [52, 178], [0, 190]]],
];
// Где лежат отпавшие (центр куска на полу) и как повёрнуты.
const УПАЛИ = [[172, 214, 38], [142, 219, -64], [186, 196, 22], [118, 222, 96]];
const точки = (м) => м.map(([x, y]) => x + ' ' + y).join('L');
const перо = (а, д, к, i) => `<g class="pl p${к}" transform="translate(64 46) rotate(${а}) scale(${д})"><g class="sw" style="--i:${i}"><path class="v" d="M0 6C-12-12-18-44-8-74C-6-82 2-88 8-84C16-60 14-22 0 6Z"/><path class="q" d="M0 6C-2-24-2-56 4-80"/><path class="h" d="M-3-14l-7-9M-4-28l-8-9M-3-42l-8-9M-2-56l-6-8M0-14l7-10M-1-30l9-10M0-46l9-9"/></g></g>`;
// Золотая веточка над глазом: стебель и листья, на обеих половинах лба.
const веточка = (зерк) => `<g${зерк ? ' transform="translate(200 0) scale(-1 1)"' : ''}><path class="g t" d="M90 70C76 58 60 60 46 76"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(86 66) rotate(-118)"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(77 62) rotate(-128)"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(67 62) rotate(-140)"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(57 66) rotate(-152)"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(80 64) rotate(150)"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(70 62) rotate(140)"/><path class="lf" d="M0 0C5-5 12-5 16 0C12 5 5 5 0 0Z" transform="translate(60 65) rotate(128)"/></g>`;
const глазМаски = (зерк, id) => `<g${зерк ? ' transform="translate(200 0) scale(-1 1)"' : ''}><path class="sock" d="M44 100C52 84 78 80 93 101C82 116 56 118 44 100Z"/><path class="er" fill="url(#${id}e)" d="M50 100C58 89 76 87 87 101C78 110 59 111 50 100Z"/><path class="lash" d="M52 96C60 86 76 84 87 97M44 92l7 4M48 86l6 6M56 82l4 6"/></g>`;

/** «Маска»: фарфор с золотом; трещит, потом осыпается кусками, под ней — лицо без черт. */
export function маскаОсколками(v) {
  const id = новыйId('mk');
  const нет = ОСКОЛКИ.filter(([при]) => v >= при), дрожат = ОСКОЛКИ.filter(([при]) => v < при && v >= при - 15);
  const трещины = [];
  if (v >= 8 && v < 40) трещины.push('M168 72L158 74L149 85L142 94L145 104L139 112M149 85L139 84');
  if (v >= 28 && v < 48) трещины.push('M112 26L108 38L106 50L118 72L112 82M106 50L96 57');
  дрожат.forEach(([, м]) => трещины.push('M' + точки(м) + 'Z'));
  if (v >= 60) трещины.push('M42 140L56 138L62 128L74 132M62 128L60 118');
  if (v >= 80) трещины.push('M34 82L48 86L54 78L52 70M48 86L50 94');
  const осколок = ([, м], i) => {
    const [X, Y, a] = УПАЛИ[i], cx = м.reduce((s, т) => s + огр(т[0], 36, 164), 0) / м.length, cy = м.reduce((s, т) => s + огр(т[1], 28, 204), 0) / м.length;
    return `<g transform="translate(${X} ${Y}) rotate(${a}) scale(.5) translate(${ф(-cx)} ${ф(-cy)})"><g class="shard" style="--i:${i}"><path class="se" clip-path="url(#${id}c)" transform="translate(3 4)" d="M${точки(м)}Z"/><g clip-path="url(#${id}s${i})"><use href="#${id}a"/></g></g></g>`;
  };
  return `<svg class="xs-mask" viewBox="0 -34 200 270" aria-hidden="true"><defs>`
    + `<linearGradient id="${id}f" x1=".1" y1="0" x2=".95" y2="1"><stop offset="0" class="f0"/><stop offset=".5" class="f1"/><stop offset="1" class="f2"/></linearGradient>`
    + `<radialGradient id="${id}h" cx=".33" cy=".22" r=".5"><stop offset="0" class="h0"/><stop offset="1" class="h1"/></radialGradient>`
    + `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="30" y1="30" x2="170" y2="200"><stop offset="0" class="g0"/><stop offset=".3" class="g1"/><stop offset=".5" class="g0"/><stop offset=".72" class="g2"/><stop offset="1" class="g1"/></linearGradient>`
    + `<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="e0"/><stop offset="1" class="e1"/></linearGradient>`
    + `<radialGradient id="${id}u" cx=".8" cy=".4" r=".85"><stop offset="0" class="u0"/><stop offset=".4" class="u1"/><stop offset="1" class="u2"/></radialGradient>`
    + `<radialGradient id="${id}b"><stop offset="0" class="b0"/><stop offset="1" class="b1"/></radialGradient>`
    + `<clipPath id="${id}c"><path d="${ЛИЦО}"/></clipPath>`
    + нет.slice(0, 4).map(([, м], i) => `<clipPath id="${id}s${i}"><path d="M${точки(м)}Z"/></clipPath>`).join('')
    + `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="236"><rect width="200" height="236" fill="#fff"/>${нет.map(([, м]) => `<path d="M${точки(м)}Z" fill="#000" stroke="#000" stroke-width="1"/>`).join('')}</mask>`
    + `<g id="${id}a" class="xs-mask"><path d="${ЛИЦО}" fill="url(#${id}f)"/><g clip-path="url(#${id}c)" style="--gold:url(#${id}g)">`
    + `<path class="dm" d="M100 26L122 56L100 88L78 56ZM100 120L118 150L100 182L82 150ZM144 56L166 88L144 120L122 88ZM56 56L78 88L56 120L34 88ZM144 120L166 150L144 182L122 150ZM56 120L78 150L56 182L34 150Z"/>`
    + `<ellipse cx="60" cy="134" rx="21" ry="14" fill="url(#${id}b)"/><ellipse cx="140" cy="134" rx="21" ry="14" fill="url(#${id}b)"/>`
    + `<path class="sd" d="M166 60C172 100 162 140 140 172C128 190 112 204 100 208C132 192 146 160 150 128C153 104 156 80 166 60Z"/>`
    + `<path class="ns" d="M107 92C108 112 112 124 115 132C116 139 109 142 101 142C108 136 106 112 107 92Z"/><path class="nl" d="M97 88C96 108 94 122 92 131"/><path class="nh" d="M88 137C91 142 96 142 100 144C104 142 109 142 112 137"/>`
    + глазМаски(false, id) + глазМаски(true, id) + веточка(false) + веточка(true)
    + `<path class="lp" d="M80 165C88 158 95 158 100 161C105 158 112 158 120 165C112 178 88 178 80 165Z"/><path class="ll" d="M81 165.5C90 167 95 164 100 166C105 164 110 167 119 165.5"/><path class="lg" d="M90 172C96 175 104 175 109 172"/>`
    + `<path fill="url(#${id}h)" d="${ЛИЦО}"/><path class="gt" d="${ЛИЦО}"/></g>`
    + `<path class="jw" d="M100 34L109 47L100 61L91 47Z"/><path class="jh" d="M100 34L104 47L100 61L96 47ZM91 47H109"/></g></defs>`
    + `<g class="feathers">${перо(-74, .82, 2, 0)}${перо(-52, .98, 1, 1)}${перо(-30, 1.06, 0, 2)}${перо(-8, .98, 2, 3)}${перо(12, .8, 1, 4)}</g>`
    + `<path class="rib" d="M37 88C20 92 14 112 20 132C24 146 12 158 10 178M36 92C26 104 28 122 32 136C36 150 26 164 28 182"/><path class="rib" d="M163 88C180 92 186 112 180 132C176 146 188 158 190 178"/>`
    + `<ellipse class="fl" cx="104" cy="228" rx="84" ry="5"/>`
    + `<path d="${ЛИЦО}" fill="url(#${id}u)"/><ellipse class="hol" cx="132" cy="101" rx="24" ry="13"/><path class="hol" d="M104 92C108 112 114 126 117 133C116 141 108 143 100 143Z"/><path class="unl" d="M150 44C162 54 168 68 166 84C168 104 164 126 154 148C142 174 120 204 100 208"/>`
    + `<g mask="url(#${id}m)"><use href="#${id}a"/>${нет.map(([, м]) => `<path class="rim" clip-path="url(#${id}c)" d="M${точки(м)}Z"/>`).join('')}<g clip-path="url(#${id}c)"><path class="gleam" d="M-60 0L-24 0L-84 236H-120Z"/></g></g>`
    + `<g clip-path="url(#${id}c)" class="cracks">${трещины.map(d => `<path class="ce" d="${d}" transform="translate(1.2 1)"/><path class="ck" d="${d}"/>`).join('')}</g>`
    + нет.slice(0, 4).map(осколок).join('') + `</svg>`;
}

/* ===================== РАЗОБЛАЧЕНИЕ: ПЕСОЧНЫЕ ЧАСЫ ===================== */

const СТЕКЛО = 'M45 32C36 62 45 82 67 95C74 99 77 103 77 108C77 113 74 117 67 121C45 134 36 154 45 184H115C124 154 115 134 93 121C86 117 83 113 83 108C83 103 86 99 93 95C115 82 124 62 115 32Z';
// Объём верхней колбы по высоте: песок занимает ровно свою долю, а не долю высоты.
const КОЛБА = (() => {
  const б = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  const т = []; for (const p of [[[45, 32], [36, 62], [45, 82], [67, 95]], [[67, 95], [74, 99], [77, 103], [77, 108]]]) for (let i = 0; i <= 40; i++) т.push(б(p, i / 40));
  let сумма = 0; const ряд = [[т[0][1], 0]];
  for (let i = 1; i < т.length; i++) { const w = 80 - (т[i][0] + т[i - 1][0]) / 2; сумма += w * w * (т[i][1] - т[i - 1][1]); ряд.push([т[i][1], сумма]); }
  return ряд.map(([y, s]) => [y, s / сумма]);
})();
// Высота, выше которой лежит такая доля объёма (0 — самый верх, 1 — горлышко).
const уровень = (доля) => { for (let i = 1; i < КОЛБА.length; i++) if (КОЛБА[i][1] >= доля) { const [a, p] = КОЛБА[i - 1], [b, q] = КОЛБА[i]; return a + (b - a) * (q > p ? (доля - p) / (q - p) : 0); } return 108; };
const СТОЛБИК = 'M-3.5 30H3.5L4.5 35L2.6 39C2.6 44 5.8 50 5.8 62C5.8 76 3.2 84 3.2 92C3.2 96 6.6 98 6.6 108C6.6 118 3.2 120 3.2 124C3.2 132 5.8 140 5.8 154C5.8 166 2.6 172 2.6 177L4.5 181L3.5 186H-3.5L-4.5 181L-2.6 177C-2.6 172-5.8 166-5.8 154C-5.8 140-3.2 132-3.2 124C-3.2 120-6.6 118-6.6 108C-6.6 98-3.2 96-3.2 92C-3.2 84-5.8 76-5.8 62C-5.8 50-2.6 44-2.6 39L-4.5 35Z';
const столбик = (x, id) => `<g transform="translate(${x} 0)"><path class="wd" fill="url(#${id}w)" d="${СТОЛБИК}"/><path class="ws" d="M-1.6 42V94M-2 126V176"/><path class="br" d="M-5 96.5H5M-5 119.5H5"/></g>`;
const ВЕРХ_ЧАСОВ = 'M16 12H144Q149 12 149 16V18Q149 20 144 22L141 26Q140 31 134 31H26Q20 31 19 26L16 22Q11 20 11 18V16Q11 12 16 12Z', НИЗ_ЧАСОВ = 'M26 185H134Q140 185 141 190L145 194Q151 196 151 200V203Q151 207 146 207H14Q9 207 9 203V200Q9 196 15 194L19 190Q20 185 26 185Z';

/** «Песочные часы»: наверху — то, что ещё скрыто, внизу — что уже вышло наружу. */
export function песочныеЧасы(v) {
  const id = новыйId('hg'), ушло = v / 100;
  const верх = v >= 100 ? 108 : Math.max(38, уровень(ушло)), низ = v <= 0 ? 184 : 216 - уровень(1 - ушло);
  const яма = огр((100 - верх) * .22, 0, 9), горка = огр((184 - низ) * .5, 2, 11);
  const r = случай('песок'), крупинки = Array.from({ length: 46 }, () => `<circle cx="${ф(38 + r() * 84)}" cy="${ф(36 + r() * 148)}" r="${ф(.5 + r() * .6)}"/>`).join('');
  return `<svg class="xs-glass" viewBox="0 0 160 218" aria-hidden="true"><defs>`
    + `<linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="w0"/><stop offset=".28" class="w1"/><stop offset=".62" class="w2"/><stop offset="1" class="w0"/></linearGradient>`
    + `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="s1"/><stop offset=".34" class="s0"/><stop offset="1" class="s2"/></linearGradient>`
    + `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="g0"/><stop offset=".22" class="g1"/><stop offset=".75" class="g1"/><stop offset="1" class="g2"/></linearGradient>`
    + `<clipPath id="${id}t"><path d="M0 0H160V108H0Z"/></clipPath><clipPath id="${id}c"><path d="${СТЕКЛО}"/></clipPath></defs>`
    + `<ellipse class="fl" cx="80" cy="209" rx="74" ry="5.5"/><g class="far">${столбик(80, id)}</g>`
    + `<path class="gb" d="${СТЕКЛО}"/><g clip-path="url(#${id}c)">`
    + (v < 100 ? `<g clip-path="url(#${id}t)"><path fill="url(#${id}s)" d="M20 ${ф(верх)}Q80 ${ф(верх + яма * 2)} 140 ${ф(верх)}V112H20Z"/><path class="top" d="M20 ${ф(верх)}Q80 ${ф(верх + яма * 2)} 140 ${ф(верх)}Q80 ${ф(верх + яма * 2 + 5)} 20 ${ф(верх)}Z"/></g>` : '')
    + (v > 0 ? `<path fill="url(#${id}s)" d="M20 190V${ф(низ + горка * .5)}Q62 ${ф(низ + горка * .3)} 80 ${ф(низ - горка)}Q98 ${ф(низ + горка * .3)} 140 ${ф(низ + горка * .5)}V190Z"/><path class="top" d="M46 ${ф(низ + горка * .5)}Q68 ${ф(низ + горка * .3)} 80 ${ф(низ - горка)}Q88 ${ф(низ + горка * .1)} 94 ${ф(низ + горка * .4)}Q80 ${ф(низ + горка * .2)} 46 ${ф(низ + горка * .5)}Z"/>` : '')
    + `<g class="grain">${крупинки}</g>`
    + (v > 0 && v < 100 ? `<path class="stream" d="M80 103V${ф(низ - горка + 1)}"/><path class="spark" d="M80 103V${ф(низ - горка + 1)}"/><g class="hop"><circle cx="76" cy="${ф(низ - горка)}" r=".9"/><circle cx="84.5" cy="${ф(низ - горка + 1)}" r=".9"/><circle cx="81" cy="${ф(низ - горка - 2)}" r=".7"/></g>` : '')
    + `</g><path class="gs" fill="url(#${id}g)" d="${СТЕКЛО}"/><path class="gl" d="M50 42C46 58 51 72 62 82M50 174C46 158 50 146 60 136"/><path class="gl2" d="M108 42C112 60 107 72 98 82M108 174C112 158 108 146 99 137"/>`
    + `<g class="near">${столбик(24, id)}${столбик(136, id)}</g>`
    + `<path class="wd" fill="url(#${id}w)" d="${ВЕРХ_ЧАСОВ}"/><path class="br" d="M17 23.5H143"/><path class="ws" d="M18 15H128"/><path class="wd" fill="url(#${id}w)" d="${НИЗ_ЧАСОВ}"/><path class="br" d="M17 193H143"/><path class="ws" d="M16 199H126"/></svg>`;
}

/* ===================== СТРАХИ: ТЕРМОМЕТРЫ ===================== */

/** Высота выноски от верха градусника — по ней встаёт слово силы. */
export const высотаСтраха = (сила) => 112 - сила * 18;
/** Градусник на эмалевой планке: столбик и выноска на высоте силы страха (1–5). */
export function градусникСтраха(сила) {
  const id = новыйId('th'), y = высотаСтраха(сила);
  const деления = Array.from({ length: 21 }, (_, i) => `M${i % 4 ? (i % 2 ? 41 : 39) : 36} ${ф(112 - i * 4.5)}H46`).join('');
  return `<svg class="xs-thermo" viewBox="0 0 66 150" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="l0"/><stop offset=".4" class="l1"/><stop offset="1" class="l2"/></linearGradient>`
    + `<radialGradient id="${id}b" cx=".34" cy=".3" r=".8"><stop offset="0" class="b0"/><stop offset=".45" class="b1"/><stop offset="1" class="b2"/></radialGradient></defs>`
    + `<rect class="plate" x="6" y="2" width="44" height="146" rx="13"/><circle class="nail" cx="40" cy="10" r="1.7"/>`
    + (сила >= 4 ? '<path class="hot" d="M36 22H46V40H36Z"/>' : '') + `<path class="tk" d="${деления}"/>`
    + '<path class="gl" d="M24 14.5a6 6 0 0 1 6 6V113.5a13.5 13.5 0 1 1-12 0V20.5a6 6 0 0 1 6-6Z"/>'
    + `<rect class="mc" x="20.5" y="${ф(y)}" width="7" height="${ф(126 - y)}" rx="3.5" fill="url(#${id})"/><circle cx="24" cy="125.5" r="10.5" fill="url(#${id}b)"/>`
    + '<path class="sh" d="M20.6 21V108M16.5 121.5a8.5 8.5 0 0 1 4.5-4.500"/>'
    + (сила <= 2 ? '<path class="ice" d="M6 120C9 116 11 123 14 121C16 128 18 133 21 141C26 145 32 143 36 139C40 143 46 141 50 136A13 12 0 0 1 37 148H19A13 12 0 0 1 6 136Z"/>' : '')
    + (сила >= 4 ? `<g class="wave"><path d="M12 106c-4-5 4-9 0-14s4-9 0-14"/>${сила > 4 ? '<path d="M12 66c-4-5 4-9 0-14s4-9 0-14"/>' : ''}</g>` : '')
    + `<path class="ptr" d="M31.5 ${ф(y)}L37.5 ${ф(y - 3.6)}V${ф(y + 3.6)}Z"/><path class="ln" d="M37 ${ф(y)}H66"/></svg>`;
}

/* ===================== СТРАХИ: ВО ТЬМЕ ===================== */

// Тень в капюшоне: одна на все страхи, отличаются рост, сторона и ширина.
const ТЕНЬ = 'M34 4C43 5 48 13 48 23C48 29 51 33 54 40C59 54 61 86 62 138H6C7 86 9 54 14 40C17 33 20 29 20 23C20 13 25 5 34 4Z';
const СТАТЬ = ['1,1', '-.92,1', '1.08,1', '-1.04,1', '.88,1'];
const КОРИДОР = '<path class="wl" d="M0 0H206V50H206V134L0 210Z"/><path class="wr" d="M480 0H274V134L480 210Z"/><path class="ce" d="M0 0H480L274 44H206Z"/><path class="fo" d="M0 210L206 134H274L480 210Z"/><path class="bk" d="M206 44H274V134H206Z"/>'
  + '<path class="pp" d="M30 6V199M62 13V187M92 20V176M119 25V166M143 31V157M164 35V150M182 39V143M196 42V138M450 6V199M418 13V187M388 20V176M361 25V166M337 31V157M316 35V150M298 39V143M284 42V138"/>'
  + '<path class="sk" d="M0 188L206 127M480 188L274 127M206 127H274"/><path class="fb" d="M70 210L218 134M150 210L229 134M240 210V134M330 210L251 134M410 210L262 134M150 155H330M108 170H372M46 193H434"/>'
  + '<path class="dr" d="M74 48L122 60V165L74 183Z"/><path class="dp" d="M81 62L115 69V106L81 108ZM81 120L115 117V156L81 168Z"/><circle class="kn" cx="112" cy="113" r="2"/>'
  + '<path class="dr" d="M406 48L358 60V165L406 183Z"/><path class="dp" d="M399 62L365 69V106L399 108ZM399 120L365 117V156L399 168Z"/><circle class="kn" cx="368" cy="113" r="2"/>';
// То, что видно только в луче: царапины и отпечаток ладони на обоях.
const СЛЕДЫ = '<path class="scr" d="M140 74l14 34M148 72l13 36M156 71l11 36M164 72l9 32"/><path class="scr" d="M24 70l12 38M36 68l10 38M48 68l8 36M440 72l-12 30M452 70l-14 38M464 68l-13 40"/><path class="hnd" d="M306 92c-1-6 1-6 2-1l1-7c0-3 2-3 2 0v7l2-8c1-3 3-2 2 1l-1 8 3-5c1-2 3-1 2 1l-4 10c-2 5-8 5-9 0Z"/>';

/** «Во тьме»: коридор с приоткрытой дверью; чем сильнее страх, тем ближе и выше тень. страхи: [{ сила }] */
export function коридорСтрахов(страхи) {
  const id = новыйId('dk'), n = страхи.length;
  const где = (i) => n === 1 ? 34 : (i + .5) / n * 100;
  // Ближние тени — поверх дальних.
  const тени = страхи.map((с, i) => [с.сила, `<span class="shd s${с.сила}" style="--x:${ф(где(i))}%;--i:${i}"><svg viewBox="0 0 68 140"><path transform="translate(34 0) scale(${СТАТЬ[i % СТАТЬ.length]}) translate(-34 0)" d="${ТЕНЬ}"/></svg></span>`]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  return `<div class="xs-hall" aria-hidden="true"><svg class="room" viewBox="0 0 480 210" preserveAspectRatio="xMidYMax slice"><defs><g id="${id}" class="xs-hall">${КОРИДОР}</g><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="f0"/><stop offset="1" class="f1"/></linearGradient></defs><use href="#${id}"/>`
    + `<g class="ajar"><path class="gap" d="M224 58H238V134H224Z"/><path class="leaf" d="M238 58L257 63V141L238 134Z"/><circle class="kn" cx="253" cy="102" r="1.5"/><path class="spill" fill="url(#${id}f)" d="M224 134H238L262 210H150Z"/></g></svg>`
    + `<svg class="room lit" viewBox="0 0 480 210" preserveAspectRatio="xMidYMax slice"><use href="#${id}"/>${СЛЕДЫ}</svg><i class="fog"></i>${тени}<i class="edge"></i></div>`;
}
/** Лента ромбов арлекина — разделитель «Маски». */
export const РОМБЫ = '<svg class="orn" viewBox="0 0 192 12" aria-hidden="true"><path class="a" d="M6 1L11 6L6 11L1 6ZM30 1L35 6L30 11L25 6ZM54 1L59 6L54 11L49 6ZM78 1L83 6L78 11L73 6ZM102 1L107 6L102 11L97 6ZM126 1L131 6L126 11L121 6ZM150 1L155 6L150 11L145 6ZM174 1L179 6L174 11L169 6Z"/><path class="b" d="M18 1L23 6L18 11L13 6ZM42 1L47 6L42 11L37 6ZM66 1L71 6L66 11L61 6ZM90 1L95 6L90 11L85 6ZM114 1L119 6L114 11L109 6ZM138 1L143 6L138 11L133 6ZM162 1L167 6L162 11L157 6ZM186 1L191 6L186 11L181 6Z"/></svg>';

/* ===================== КОНФЛИКТ: ПОГОДА НАД ДОМОМ ===================== */

const ОБЛАКО = 'M0 0H74A17 17 0 0 0 78-33A25 25 0 0 0 33-43A19 19 0 0 0 0-29A14.6 14.6 0 0 0 0 0Z';
const облако = (x, y, k, кл, i) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="cl ${кл}" style="--i:${i}"><path d="${ОБЛАКО}"/><path class="hl" d="M-8-22A15 15 0 0 1 5-28A19 19 0 0 1 34-40A24 24 0 0 1 56-46"/></g></g>`;
// Один и тот же дом под разным небом: по нему и видно, что переменилось.
const ДОМ = '<path class="hs1" d="M-46 0V-38L-21-64L4-38V0Z"/><path class="hs2" d="M4 0V-38H56V0Z"/><path class="rf" d="M-21-66H34L62-35H5Z"/><path class="rf2" d="M-21-66L-54-33L-48-29L-21-57L5-31V-39Z"/><path class="ch" d="M24-60V-82H35V-60Z"/><path class="ch2" d="M22-85H37V-80H22Z"/>'
  + '<path class="wn" d="M-31-30H-11V-12H-31Z"/><path class="wn" d="M36-27H50V-13H36Z"/><circle class="wn" cx="-21" cy="-45" r="4.500"/><path class="fr" d="M-21-30V-12M-31-21H-11M43-27V-13M36-20H50"/><path class="dr" d="M13 0V-26H27V0Z"/><circle class="kn" cx="24" cy="-12" r="1.200"/>';
const крона = (кл) => `<g class="crown"><path class="tr" d="M-3 0C-1-18-4-30-2-48L2-48C1-30 4-18 4 0ZM-1-26L-15-44M1-32L15-50M0-46L-7-64M1-46L9-66"/>${кл === 'cold' ? '<path class="sn" d="M-16-46L-1-28M14-52L2-35M-8-66L-1-49M10-68L3-50"/>' : '<path class="lv" d="M-6-40C-26-38-30-58-18-64C-24-82-2-92 6-80C22-88 32-70 24-60C32-46 18-36 6-42C2-38-2-38-6-40Z"/><path class="lv2" d="M-18-64C-14-68-8-68-4-64M6-80C2-76 2-72 4-68M24-60C18-62 14-60 12-56"/>'}</g>`;
const ряды = (id, n, dx, dy) => Array.from({ length: n }, (_, k) => `<use href="#${id}" x="${(1 - k) * dx}" y="${(k - 1) * dy}"/>`).join('');

// Значок прогноза у строки «N-й день…».
const ЗНАЧОК_ПОГОДЫ = { brewing: 'M6 17h11a4 4 0 0 0 .5-8A6 6 0 0 0 6.500 9.500 3.800 3.800 0 0 0 6 17ZM8 20.500h9', open: 'M6 13h11a4 4 0 0 0 .5-8A6 6 0 0 0 6.500 5.500 3.800 3.800 0 0 0 6 13ZM13 12l-3 5h4l-2.500 5', cold: 'M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500', peace: 'M12 7.500a4.500 4.500 0 1 0 .01 0ZM12 1.500v2.500M12 20v2.500M1.500 12H4M20 12h2.500M4.600 4.600l1.800 1.800M17.600 17.600l1.800 1.800M4.600 19.400l1.800-1.800M17.600 6.400l1.800-1.800' };
export const значокПогоды = (кл) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ЗНАЧОК_ПОГОДЫ[кл]}"/></svg>`;

/** «Погода»: назревает — тучи и ветер, открытый — гроза, холодная война — метель, примирение — солнце. */
export function погодаКонфликта(кл) {
  const id = новыйId('wx'), r = случай('погода' + кл);
  const небо = `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset=".62" class="s1"/><stop offset="1" class="s2"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></linearGradient>`;
  const холмы = `<path class="far" d="M0 158C60 128 110 126 170 146C230 122 300 118 360 140C410 126 450 130 480 138V210H0Z"/><path class="wx-gr" fill="url(#${id}g)" d="M0 176C70 156 150 158 220 168C300 158 400 154 480 166V210H0Z"/>`;
  const дом = `<g transform="translate(352 166)"><g class="house">${ДОМ}${кл === 'cold' ? '<path class="snowcap" d="M-22-69H35C40-66 54-50 64-36C62-29 57-31 55-34C51-28 47-29 45-34C41-27 36-28 34-34C28-28 22-29 20-34C14-29 8-30 5-36L-21-60L-49-31C-54-29-57-32-55-36C-44-48-32-61-22-69Z"/><path class="ic" d="M10-33L12-19L14-33ZM25-33L27-23L29-33ZM40-33L41.500-17L43-33ZM52-33L53.500-24L55-33Z"/><path class="snowcap" d="M21-89H38V-84H21Z"/>' : ''}${кл === 'peace' ? '<g class="smoke"><circle cx="30" cy="-92" r="4"/><circle cx="35" cy="-102" r="5.500"/><circle cx="43" cy="-114" r="7"/></g>' : ''}</g></g>`;
  let верх = '', низ = '';
  if (кл === 'cold') {
    const хлопья = Array.from({ length: 34 }, () => `<circle cx="${ф(r() * 520)}" cy="${ф(r() * 60)}" r="${ф(.8 + r() * 1.800)}"/>`).join('');
    верх = `<circle class="moon" cx="276" cy="42" r="17"/><circle class="halo" cx="276" cy="42" r="30"/>` + облако(150, 52, .9, 'c1', 0) + облако(392, 44, .8, 'c2', 1);
    низ = `<path class="drift" d="M0 180C40 160 90 172 130 178C190 162 236 176 280 180C330 160 380 176 410 170C440 162 466 168 480 172V210H0Z"/><path class="driftl" d="M20 172C50 163 86 170 122 177M294 176C326 163 360 170 396 172"/><defs><g id="${id}f">${хлопья}</g></defs><g class="snow">${ряды(id + 'f', 6, 26, 60)}</g><g class="blow"><path d="M210 128C250 118 270 134 316 124M300 178C340 170 360 184 420 174M60 96C100 88 126 102 170 92"/></g>`;
  } else if (кл === 'open') {
    const струи = Array.from({ length: 30 }, () => { const x = r() * 540, y = r() * 60; return `M${ф(x)} ${ф(y)}l-4 13`; }).join('');
    верх = `<path class="flash" d="M0 0H480V210H0Z"/>` + облако(40, 58, 1.300, 'c2', 0) + облако(176, 46, 1.200, 'c1', 1) + облако(300, 60, 1.250, 'c2', 2) + облако(400, 48, 1.300, 'c1', 3)
      + `<g class="bolt" transform="translate(26 -4)"><path class="bg" d="M282 48L262 88H276L258 128L300 78H284L300 48Z"/><path class="bf" d="M282 48L262 88H276L258 128L300 78H284L300 48Z"/></g><path class="bolt2" d="M444 46L436 66L446 72L434 100M446 72L456 84M128 50L120 74L132 82L122 112"/>`;
    низ = `<defs><path id="${id}r" d="${струи}"/></defs><g class="rain">${ряды(id + 'r', 6, 18, 60)}</g><g class="pud"><ellipse cx="290" cy="184" rx="26" ry="4"/><ellipse cx="428" cy="188" rx="20" ry="3"/><path d="M282 178l-3-5M292 178v-6M300 179l3-5M424 183l-2-5M433 183l3-4"/></g>`;
  } else if (кл === 'peace') {
    верх = `<g class="sun"><circle class="ha" cx="268" cy="58" r="44"/><path class="ry" d="M268 22V8M268 94V108M232 58H218M304 58H318M242.500 32.500L232.600 22.600M293.500 83.500L303.400 93.400M293.500 32.500L303.400 22.600M242.500 83.500L232.600 93.400"/><circle class="di" cx="268" cy="58" r="22"/></g>` + облако(96, 60, .8, 'c1', 0) + облако(398, 48, .75, 'c2', 1) + '<path class="bird" d="M196 46q6-7 11 0q5-7 11 0M176 66q4-5 8 0q4-5 8 0"/>';
    низ = `<g class="fl">${Array.from({ length: 22 }, (_, k) => { const x = ф(12 + k * 21.500 + r() * 12), y = ф(178 + r() * 22); return `<path d="M${x} ${y}v7"/><circle class="k${k % 3}" cx="${x}" cy="${y}" r="2.600"/>`; }).join('')}</g>`;
  } else {
    верх = `<path class="gap" d="M0 150C120 118 330 112 480 134V60H0Z"/>` + облако(-10, 74, 1.350, 'c2', 0) + облако(116, 54, 1.300, 'c1', 1) + облако(236, 72, 1.300, 'c2', 2) + облако(378, 56, 1.350, 'c1', 3);
    низ = '<g class="wind"><path d="M196 108H262M276 108H304M232 122H316M70 118H150M164 118H184M216 146H300"/></g><g class="leaf"><path d="M232 96q7-6 12 1q-7 5-12-1ZM296 128q7-6 12 1q-7 5-12-1ZM188 150q7-6 12 1q-7 5-12-1ZM412 100q7-6 12 1q-7 5-12-1Z"/></g><path class="grass" d="M200 182q6-9 13-10M212 184q6-9 13-10M272 186q6-9 13-10M284 188q6-8 12-9M404 184q6-9 13-10M452 186q6-9 13-10M60 184q6-9 13-10"/>';
  }
  return `<svg class="scene" viewBox="0 0 480 200" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs>${небо}</defs><path class="wx-sky" fill="url(#${id}s)" d="M0 0H480V210H0Z"/>${верх}${холмы}<g transform="translate(446 170) scale(.95)">${крона(кл)}</g><g transform="translate(84 172) scale(.8)">${крона(кл)}</g>${дом}${низ}</svg>`;
}

/* ===================== МАРШРУТ: ТРИ СОСТОЯНИЯ ТОЧКИ ===================== */

const ЗНАК_ТОЧКИ = {
  gone: 'M11 4H5v16h6M10 12h10M16 8l4 4-4 4',
  go: 'M4 12h3M10 12h3M15 6l5 6-5 6',
  now: 'M12 21C7 15.500 5 12.500 5 9.500a7 7 0 0 1 14 0C19 12.500 17 15.500 12 21ZM12 7.200a2.300 2.300 0 1 0 .01 0Z',
};
ЗНАК_ТОЧКИ.stay = ЗНАК_ТОЧКИ.now;
const СЛОВО_ТОЧКИ = { gone: 'уход', go: 'в пути', now: 'сейчас здесь', stay: 'на месте' };
const УШЛИ = /^(?:уход(?![а-яё])|уш[её]л|ушл[аио]|уехал|покинул|left(?![a-z])|gone(?![a-z])|departed)/i;
const СВОИ_КОДЫ = /^(?:прибытие|уход|на месте|в пути|переход|возвращение|ожидание)$/i;

/** Состояние точки маршрута: ушли, в пути, были на месте или (последняя) сейчас здесь. Своё слово модели — отдельной строкой. */
export function состояниеТочки(действие, последняя) {
  const что = String(действие || '').trim(), код = СВОИ_КОДЫ.test(что);
  const вид = /^(?:в пути|переход)$/i.test(что) ? 'go' : последняя ? (УШЛИ.test(что) ? 'gone' : 'now') : /^(?:на месте|ожидание)$/i.test(что) ? 'stay' : 'gone';
  return { вид, слово: СЛОВО_ТОЧКИ[вид], своё: код ? '' : что, было: код ? что : '',
    знак: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ЗНАК_ТОЧКИ[вид]}"/></svg>` };
}

/* ===================== ДЕТСКАЯ: РОСТОМЕР ===================== */

// Плюшевые: макушка головы — y 0, уши выше. Рост меряют по макушке, как у детей.
const УШИ = {
  bunny: '<path class="fu" d="M21 6C10-6 9-28 15-31C22-33 27-14 27 4ZM39 6C50-6 51-28 45-31C38-33 33-14 33 4Z"/><path class="in" d="M21 0C15-9 14-22 17-25C21-24 23-11 24 0ZM39 0C45-9 46-22 43-25C39-24 37-11 36 0Z"/>',
  bear: '<circle class="fu" cx="10" cy="7" r="9"/><circle class="fu" cx="50" cy="7" r="9"/><circle class="in" cx="10.500" cy="7.500" r="4.800"/><circle class="in" cx="49.500" cy="7.500" r="4.800"/>',
  cat: '<path class="fu" d="M6 22L5-7L26 5ZM54 22L55-7L34 5Z"/><path class="in" d="M10 13L9 0L19 6ZM50 13L51 0L41 6Z"/>',
  dog: '<path class="dk" d="M17 1C4-4-5 6-5 22C-5 34 2 39 7 33C11 27 9 13 17 1ZM43 1C56-4 65 6 65 22C65 34 58 39 53 33C49 27 51 13 43 1Z"/>',
  mouse: '<circle class="fu" cx="7" cy="1" r="13"/><circle class="fu" cx="53" cy="1" r="13"/><circle class="in" cx="7.500" cy="1.500" r="8"/><circle class="in" cx="52.500" cy="1.500" r="8"/>',
  panda: '<circle class="dk" cx="9" cy="5" r="9.500"/><circle class="dk" cx="51" cy="5" r="9.500"/>',
  lamb: '<path class="dk" d="M8 18C-4 11-11 18-9 25C-4 32 4 30 9 26ZM52 18C64 11 71 18 69 25C64 32 56 30 51 26Z"/>',
  fox: '<path class="fu" d="M4 24L2-11L27 5ZM56 24L58-11L33 5Z"/><path class="dk" d="M3.600 0L2-11L13-4ZM56.400 0L58-11L47-4Z"/><path class="in" d="M9 14L7-2L19 6ZM51 14L53-2L41 6Z"/>',
};
const ЗВЕРИ = ['bunny', 'bear', 'fox', 'cat', 'dog', 'mouse', 'panda', 'lamb'];
const мордочка = (з) => `${УШИ[з]}<path class="fu" d="M30 0C46 0 56 11 56 26C56 42 45 51 30 51S4 42 4 26C4 11 14 0 30 0Z"/>`
  + (з === 'fox' ? '<path class="be" d="M4.500 30C14 26 24 30 30 40C36 30 46 26 55.500 30C53 43 43 51 30 51S7 43 4.500 30Z"/>' : '<ellipse class="be" cx="30" cy="38" rx="14" ry="10"/>')
  + (з === 'panda' ? '<ellipse class="dk" cx="18.500" cy="27" rx="7" ry="8.500" transform="rotate(24 18.500 27)"/><ellipse class="dk" cx="41.500" cy="27" rx="7" ry="8.500" transform="rotate(-24 41.500 27)"/>' : з === 'dog' ? '<path class="dk" d="M35 12C44 9 53 16 52 27C49 36 37 36 34 28C32 21 32 15 35 12Z"/>' : з === 'lamb' ? '<path class="be" d="M12 15C6 9 13 1 20 4C22-3 32-5 36 1C43-3 52 3 49 11C51 17 43 20 39 16C35 21 27 21 24 16C20 21 13 20 12 15Z"/>' : '')
  + '<circle class="ey" cx="19" cy="26" r="3.200"/><circle class="ey" cx="41" cy="26" r="3.200"/><circle class="gl" cx="20.200" cy="24.800" r="1.100"/><circle class="gl" cx="42.200" cy="24.800" r="1.100"/><ellipse class="ck" cx="12" cy="35" rx="4.500" ry="3"/><ellipse class="ck" cx="48" cy="35" rx="4.500" ry="3"/>'
  + '<path class="no" d="M26.500 33.500H33.500L30 37.500Z"/><path class="mo" d="M30 37.500V40M24.500 40.500Q27.500 44 30 40Q32.500 44 35.500 40.500"/>' + (з === 'cat' || з === 'mouse' ? '<path class="mo" d="M8 36L-3 34M8 40L-2 42M52 36L63 34M52 40L62 42"/>' : '');
export const зверёк = (i) => ЗВЕРИ[i % ЗВЕРИ.length];
/** Голова плюшевого — на бирке с именем: по ней видно, чья фигурка у линейки. */
export const мордаЗверька = (i) => `<svg class="xs-face z-${зверёк(i)}" viewBox="-4 -33 68 86" aria-hidden="true"><g class="hd">${мордочка(зверёк(i))}</g></svg>`;
/** Фигурка во весь рост: от пола (y 116) до макушки (y 0). */
export function плюшевый(i) {
  const з = зверёк(i);
  return `<svg class="xs-toy z-${з}" viewBox="0 0 60 116" aria-hidden="true">`
    + (з === 'fox' ? '<path class="fu tail" d="M44 96C62 98 70 84 64 66C60 74 52 78 44 84Z"/><path class="be" d="M64 66C68 76 66 84 62 88C58 84 60 74 64 66Z"/>' : з === 'cat' ? '<path class="tl" d="M46 98C62 98 64 84 60 74"/>' : '')
    + '<ellipse class="fu" cx="19" cy="108" rx="11" ry="8"/><ellipse class="fu" cx="41" cy="108" rx="11" ry="8"/><ellipse class="pad" cx="18" cy="109" rx="5.500" ry="4"/><ellipse class="pad" cx="42" cy="109" rx="5.500" ry="4"/>'
    + '<g class="arm"><path class="fu" d="M14 58C2 62-2 78 3 84C9 88 15 78 18 70Z"/></g><path class="fu" d="M46 58C58 62 62 78 57 84C51 88 45 78 42 70Z"/>'
    + '<path class="fu" d="M30 48C46 48 52 66 51 84C50 100 42 106 30 106S10 100 9 84C8 66 14 48 30 48Z"/><path class="su" d="M10 78C24 84 36 84 50 78C52 94 46 106 30 106S8 94 10 78Z"/><path class="su" d="M19 54L18 82H23L24 52ZM41 54L42 82H37L36 52Z"/><path class="pk" d="M22 86H38V93Q30 100 22 93Z"/><circle class="bt" cx="20.500" cy="80" r="2"/><circle class="bt" cx="39.500" cy="80" r="2"/>'
    + `<g class="hd">${мордочка(з)}</g></svg>`;
}
/** Голова жирафа — верх деревянной линейки. */
export const ЖИРАФ = '<svg class="xs-gf" viewBox="0 0 80 66" aria-hidden="true"><path class="wo" d="M30 16L27 4M50 16L53 4"/><circle class="sp" cx="26.500" cy="4.500" r="4"/><circle class="sp" cx="53.500" cy="4.500" r="4"/><g class="ear"><path class="gb" d="M22 23C10 12 0 16 1 22C4 32 15 33 23 30Z"/><path class="gi" d="M20 25C12 19 6 19 5 22C8 28 14 29 20 28Z"/></g><path class="gb" d="M58 23C70 12 80 16 79 22C76 32 65 33 57 30Z"/><path class="gi" d="M60 25C68 19 74 19 75 22C72 28 66 29 60 28Z"/>'
  + '<path class="gb" d="M40 9C54 9 61 18 60 30C59 38 56 40 57 48V66H23V48C24 40 21 38 20 30C19 18 26 9 40 9Z"/><path class="sp" d="M33 10C36 16 44 16 47 10C43 8.500 37 8.500 33 10Z"/><ellipse class="mz" cx="40" cy="45" rx="17.500" ry="12"/><circle class="ey" cx="29.500" cy="27" r="3.400"/><circle class="ey" cx="50.500" cy="27" r="3.400"/><circle class="gl" cx="30.700" cy="25.800" r="1.200"/><circle class="gl" cx="51.700" cy="25.800" r="1.200"/><path class="ln" d="M25.500 23l-3-2M54.500 23l3-2M32 49Q40 55 48 49"/><circle class="ns" cx="34.500" cy="42.500" r="1.500"/><circle class="ns" cx="45.500" cy="42.500" r="1.500"/></svg>';

/* ===================== ШРАМЫ: ШВЫ ===================== */

/** Зашитый разрез косыми стежками вдоль края: n стежков, нитка кончается иглой: крупно на широкой карточке, мельче на узкой. */
export function шовНиткой(n, ключ) {
  const рисунок = (кл, k, шаг, в) => {
    const r = случай(ключ + кл), нач = кл === 'big' ? 34 : 16, W = нач + k * шаг + (кл === 'big' ? 74 : 46), y0 = в / 2;
    const y = (x) => y0 + Math.sin((x - нач) / (k * шаг) * Math.PI * 1.600) * (кл === 'big' ? 3.600 : 1.800);
    const край = Array.from({ length: k * 2 + 1 }, (_, i) => { const x = нач - шаг * .3 + i * шаг * (k + .5) / (k * 2); return (i ? 'L' : 'M') + ф(x) + ' ' + ф(y(x)); }).join('');
    const дл = кл === 'big' ? 14 : 7.500, вы = кл === 'big' ? 10.500 : 5;
    const стежки = Array.from({ length: k }, (_, i) => {
      const x = нач + (i + .5) * шаг + (r() - .5) * 1.500, c = y(x), d = `M${ф(x - дл)} ${ф(c + вы)}Q${ф(x - 1)} ${ф(c + вы * .2 - 1.500)} ${ф(x + дл)} ${ф(c - вы)}`;
      const виток = [-.55, -.2, .15, .5].map(t => `M${ф(x + дл * t - 1.300)} ${ф(c - вы * t - 2)}l3 3.200`).join('');
      return `<g class="st" style="--i:${i}"><path class="hole" d="M${ф(x - дл)} ${ф(c + вы)}h.01M${ф(x + дл)} ${ф(c - вы)}h.01"/><path class="sd" d="${d}"/><path class="th" d="${d}"/><path class="tw" d="${виток}"/></g>`;
    }).join('');
    const кон = нач + k * шаг, yк = y(кон - шаг * .5) - вы, xк = кон - шаг * .5 + дл;
    return `<svg class="xs-seam ${кл}" viewBox="0 0 ${ф(W)} ${в}" style="--w:${ф(W)}px" aria-hidden="true"><path class="lip" d="${край}"/><path class="cut" d="${край}"/>`
      + (кл === 'big' ? `<g class="knot"><path class="fr" d="M${нач - 10} ${y0 + 6}C${нач - 18} ${y0 + 2} ${нач - 22} ${y0 + 10} ${нач - 30} ${y0 + 7}M${нач - 10} ${y0 + 7}C${нач - 16} ${y0 + 12} ${нач - 20} ${y0 + 14} ${нач - 25} ${y0 + 18}"/><ellipse class="kb" cx="${нач - 9}" cy="${y0 + 7}" rx="6" ry="4.800"/><path class="kl" d="M${нач - 13} ${y0 + 5}q4 0 6 5M${нач - 9} ${y0 + 3}q3 1 4 5"/></g>` : '') + стежки
      + `<g class="ndl"><path class="fr" d="${кл === 'big' ? `M${ф(xк)} ${ф(yк)}C${ф(xк + 12)} ${ф(yк - 12)} ${ф(xк + 20)} ${ф(yк + 14)} ${ф(xк + 13)} ${ф(yк + 17)}` : `M${ф(xк)} ${ф(yк)}C${ф(xк + 7)} ${ф(yк - 6)} ${ф(xк + 11)} ${ф(yк + 8)} ${ф(xк + 7)} ${ф(yк + 10)}`}"/><g transform="${кл === 'big' ? `translate(${ф(xк + 12)} ${ф(yк + 17)}) rotate(-24)` : `translate(${ф(xк + 6.500)} ${ф(yк + 10)}) rotate(-20) scale(.68)`}"><path class="ns" d="M0-1.500C2-4 8-3.600 14-3L52 1L14 3.400C6 3.800 0 2.500 0-1.500Z"/><path class="ne" d="M3-.6H9.500"/><path class="nh" d="M13-1.300L44 .6"/></g></g></svg>`;
  };
  return рисунок('big', огр(n + 4, 8, 13), 27, 62) + рисунок('sm', огр(Math.round(n / 3) + 2, 3, 5), 20, 32);
}
