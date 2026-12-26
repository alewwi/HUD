// hud-manager/render/view-props-art.js
//
// Рисунки для видов-предметов (render/views-things.js): бусины, кадры плёнки и
// катушка, роза с шипами, револьверный барабан с курком, замки и рупор,
// ручка и печать. Только картинка — разметку с текстом собирает вид.

import { холст } from './view-props.js?v=23.91.23-species.1';

const ВБОК = [0, 0, 1, 0], НАИСК = [0, 0, 1, 1];
const ЗОЛОТО = ['#fff0b8', '#e2b552', '#8f611c'], СТАЛЬ = ['#f3f6fa', '#aab3bf', '#5a636f'];
const ф = (x) => +x.toFixed(1);
const ряд = (n, что) => Array.from({ length: n }, (_, i) => что(i)).join('');
// Цвет между двумя «#rrggbb»: t от 0 до 1.
const смесь = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

/* --- Бусины ------------------------------------------------------------------ */

const шар = (р, цвета) => `<circle cx="32" cy="32" r="26" fill="${р(цвета, [.36, .3, .82])}"/>`;
// Отсвет снизу, блик-окошко сверху и золотые колпачки, в которые уходит нить.
const глянец = (р, л, сила = .9) => `<path d="M12 43a23 23 0 0 0 40 0c-4 8-11 12-20 12s-16-4-20-12Z" fill="#fff" opacity="${ф(сила * .22)}"/><ellipse cx="23" cy="19.5" rx="8.5" ry="5" transform="rotate(-32 23 19.5)" fill="${р([['#fff', 0, .95], ['#fff', 1, .1]], [.5, .4, .6])}" opacity="${сила}"/><circle cx="14.5" cy="30" r="1.7" fill="#fff" opacity="${ф(сила * .7)}"/>`
  + [[6.5, 1], [57.5, -1]].map(([x, s]) => `<path d="M${x} 25.5c${3 * s} 1 ${4.5 * s} 3.5 ${4.5 * s} 6.5s${-1.5 * s} 5.5 ${-4.5 * s} 6.5c${-2 * s}-3 ${-2 * s}-10 0-13Z" fill="${л(ЗОЛОТО)}" stroke="#7a5216" stroke-width=".6"/>`).join('');
const БУСИНЫ = {
  pearl: ({ л, р }) => шар(р, ['#ffffff', '#fbeef0', '#d9c3d6', '#8d7fa6']) + `<path d="M10 38a23 23 0 0 0 30 16" fill="none" stroke="#bfe0f2" stroke-width="5" stroke-linecap="round" opacity=".4"/><path d="M48 16a23 23 0 0 1 6 22" fill="none" stroke="#ffd9c4" stroke-width="5" stroke-linecap="round" opacity=".45"/>` + глянец(р, л, .95),
  glass: ({ л, р, к }) => шар(р, ['#ffb3cf', '#d63d78', '#7c1144', '#3d0520']) + `<g clip-path="${к('<circle cx="32" cy="32" r="26"/>')}"><path d="M2 40c12-14 20 6 32-6s14-18 30-10" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/><path d="M2 50c14-12 22 4 34-8s14-14 28-8" fill="none" stroke="#ffcf6b" stroke-width="2.6" opacity=".9"/><path d="M4 28c10-10 18 4 28-6s12-12 26-8" fill="none" stroke="#7be0e8" stroke-width="2.2" opacity=".65"/>${ряд(9, i => `<circle cx="${14 + (i * 17) % 38}" cy="${18 + (i * 23) % 32}" r="${1 + i % 2 * .6}" fill="#ffe6a0" opacity=".85"/>`)}</g>` + глянец(р, л, 1),
  crystal: ({ л, р, к }) => { const т = (r, a) => [ф(32 + r * Math.cos(a)), ф(32 + r * Math.sin(a))], n = 8, шаг = Math.PI * 2 / n; let s = '';
    const тона = ['#eafcff', '#bdeaf7', '#7cc4e0', '#4a93bd', '#2d6d99', '#3f86b0', '#8ed3ea', '#d5f5fd'];
    for (let i = 0; i < n; i++) { const a = -Math.PI * .85 + i * шаг, [x1, y1] = т(26, a), [x2, y2] = т(26, a + шаг), [x3, y3] = т(13, a + шаг / 2), [x4, y4] = т(13, a - шаг / 2); s += `<path d="M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z" fill="${тона[i]}"/><path d="M${x1} ${y1}L${x3} ${y3}L${x4} ${y4}Z" fill="${тона[(i + 6) % 8]}"/>`; }
    return s + `<path d="M${Array.from({ length: n }, (_, i) => т(13, -Math.PI * .85 + (i + .5) * шаг).join(' ')).join('L')}Z" fill="${л(['#f4feff', '#8ccde6'], НАИСК)}"/><path d="M24 27l9-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + `<circle cx="32" cy="32" r="26" fill="none" stroke="#fff" stroke-width=".8" opacity=".4"/>` + глянец(р, л, .5); },
  wood: ({ л, р, к }) => шар(р, ['#e8b67c', '#b87a43', '#754420', '#3b1f0d']) + `<g clip-path="${к('<circle cx="32" cy="32" r="26"/>')}" fill="none" stroke="#4f2a10" stroke-linecap="round"><path d="M4 22c14-7 30 5 56-3M3 30c16-6 26 2 58-2M4 44c18 5 32-4 56 2M8 51c16 4 28-3 48 1" stroke-width="1.5" opacity=".6"/><ellipse cx="36" cy="37" rx="9" ry="4" stroke-width="1.5" opacity=".75"/><ellipse cx="36" cy="37" rx="4.5" ry="1.7" stroke-width="1.3" opacity=".8"/><path d="M19 6c-6 16-6 36 0 52M45 6c6 16 6 36 0 52" stroke="#f3cf94" stroke-width="1.4" stroke-dasharray="1.2 3.2" opacity=".85"/></g>` + глянец(р, л, .55),
  lapis: ({ л, р, к }) => шар(р, ['#7f9cf0', '#3450b8', '#17246c', '#080d30']) + `<g clip-path="${к('<circle cx="32" cy="32" r="26"/>')}"><path d="M2 46c14-9 24-3 34-12s16-12 28-10" fill="none" stroke="#e8c26a" stroke-width="1.2" opacity=".7"/>${ряд(14, i => `<circle cx="${10 + (i * 29) % 45}" cy="${12 + (i * 19) % 42}" r="${.7 + i % 3 * .4}" fill="#ffe08a"/>`)}<path d="M0 26c12 6 18-6 28-2s14 14 34 8" fill="none" stroke="#f3d68a" stroke-width="1.5" opacity=".8"/></g>` + глянец(р, л, .8),
  amber: ({ л, р, к }) => шар(р, ['#ffe9a0', '#ffb02e', '#c9600f', '#5e2204']) + `<g clip-path="${к('<circle cx="32" cy="32" r="26"/>')}"><path d="M20 52c10-3 20-12 25-26 3 12-3 26-14 30Z" fill="#fff3b8" opacity=".5"/><circle cx="42" cy="44" r="2.2" fill="none" stroke="#fff3c0" opacity=".9"/><circle cx="37" cy="50" r="1.3" fill="#fff3c0" opacity=".8"/><path d="M25 45c6-2 9-8 9-14M34 31c-4 0-6 2-7 5 4 0 6-2 7-5ZM32 38c4-1 6 0 7 3-4 1-6-.5-7-3ZM29 42c-4-1-6 0-7 2 3 2 6 0 7-2Z" fill="#6a3006" stroke="#6a3006" stroke-width="1.1"/></g>` + глянец(р, л, 1),
  jade: ({ л, р, к }) => шар(р, ['#c9f5d2', '#4fae7c', '#1d6a48', '#08301f']) + `<g clip-path="${к('<circle cx="32" cy="32" r="26"/>')}" fill="none" stroke="#0d4a30" opacity=".6"><ellipse cx="42" cy="42" rx="6" ry="4.5" stroke-width="2"/><ellipse cx="42" cy="42" rx="12" ry="10" stroke-width="2.6"/><ellipse cx="42" cy="42" rx="19" ry="16.5" stroke-width="2"/><ellipse cx="42" cy="42" rx="27" ry="24" stroke-width="3"/></g>` + глянец(р, л, .85),
};
const ПО_КРУГУ = ['glass', 'crystal', 'amber', 'lapis', 'pearl', 'jade', 'wood'];
/** Порода бусины — по порядку, а не по словам: соседние всегда разные. */
export const породаБусины = (i) => ПО_КРУГУ[i % ПО_КРУГУ.length];
export const бусина = (порода) => холст('0 0 64 64', 'bead-art', БУСИНЫ[порода] || БУСИНЫ.glass);

/* --- Киноплёнка --------------------------------------------------------------- */

// Кадры — без людей, мест и предметов: воспоминание бывает о чём угодно и в
// любом сеттинге. Рисуем саму плёнку: засветы, блики, дымку, круги света.
const круги = (список) => список.map(([x, y, r, c, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${ф(r - .7)}" fill="none" stroke="#fff" stroke-width="1.2" opacity="${ф(o * .8)}"/>`).join('');
const пыль = (n, цвет = '#fff', шаг = 53) => ряд(n, i => `<circle cx="${(i * шаг + 17) % 240}" cy="${(i * 37 + 9) % 128}" r="${ф(.6 + (i % 4) * .45)}" fill="${цвет}" opacity="${ф(.35 + (i % 3) * .2)}"/>`);
const пятно = (р, x, y, rx, ry, цвет, сила = .8) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${р([[цвет, 0, сила], [цвет, .45, ф(сила * .45)], [цвет, 1, 0]], [.5, .5, .5])}"/>`;
const КАДРЫ = [
  // круги света не в фокусе
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#2a1636', '#5a2745', '#1a1026'], НАИСК)}"/>${пятно(р, 150, 40, 120, 80, '#ff9a6a', .55)}<g class="ab-a">${круги([[62, 44, 23, '#ffb978', .34], [104, 70, 15, '#ff7fa0', .4], [138, 32, 28, '#ffd59a', .36], [188, 62, 20, '#ff8f7a', .34], [30, 88, 14, '#c88bff', .3]])}</g><g class="ab-b">${круги([[92, 28, 10, '#fff0c8', .55], [122, 58, 19, '#ffc48a', .3], [168, 26, 9, '#fff', .45], [214, 30, 13, '#d79bff', .32], [150, 78, 8, '#ffe6b0', .5], [72, 76, 6, '#fff', .45]])}</g>`,
  // разводы краски слоями
  ({ л }) => `<rect width="240" height="135" fill="${л(['#fbb27a', '#e8637c'], НАИСК)}"/><g class="ab-a"><path d="M0 26c38-26 66 22 110 2s80-22 130 4v110H0Z" fill="#c9437a"/><path d="M0 26c38-26 66 22 110 2s80-22 130 4" fill="none" stroke="#ffe0b8" stroke-width="1.6"/></g><g class="ab-b"><path d="M0 52c44-24 74 24 122 2s76-10 118 6v80H0Z" fill="#7a2f7c"/><path d="M0 52c44-24 74 24 122 2s76-10 118 6" fill="none" stroke="#ffb7c9" stroke-width="1.6"/></g><g class="ab-a"><path d="M0 82c40-18 70 16 116-2s84-14 124 6v52H0Z" fill="#3b2168"/><path d="M0 82c40-18 70 16 116-2s84-14 124 6" fill="none" stroke="#c9a2ff" stroke-width="1.4"/></g><path d="M0 108c50-14 90 10 140-2s70-6 100 4v28H0Z" fill="#1c1240"/>`,
  // светящиеся следы долгой выдержки
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#0c1420', '#1d2436', '#080c14'])}"/>${пятно(р, 120, 58, 130, 66, '#4f7dff', .4)}<g fill="none" stroke-linecap="round"><g class="ab-a"><path d="M-10 92C60 96 74 18 120 40s-22 56-46 30S150 2 250 34" stroke="#ff8a5e" stroke-width="5" opacity=".35"/><path d="M-10 92C60 96 74 18 120 40s-22 56-46 30S150 2 250 34" stroke="#ffe0b8" stroke-width="1.8"/></g><g class="ab-b"><path d="M-10 60c60-34 96 48 140 22s14-60-8-34 60 70 128 34" stroke="#4fd0ff" stroke-width="5" opacity=".35"/><path d="M-10 60c60-34 96 48 140 22s14-60-8-34 60 70 128 34" stroke="#dcf7ff" stroke-width="1.6"/></g></g>${[[120, 40], [74, 70], [130, 82], [122, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('')}`,
  // засвет с края и цепочка бликов объектива
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#0f2a3c', '#1f5560', '#0c1a2a'], НАИСК)}"/><g class="ab-b">${пятно(р, 92, 6, 130, 90, '#ffb14f', .95)}${пятно(р, 60, 0, 70, 60, '#fff3cf', .95)}</g><path d="M-10 60 150-20 180-20-10 96Z" fill="#ffd9a0" opacity=".16"/><g class="ab-a">${[[108, 34, 9, '#fff0c0', .5], [127, 52, 15, '#7fe6d8', .32], [146, 70, 7, '#ff9d7a', .6], [166, 90, 21, '#8fb8ff', .26], [190, 112, 11, '#ffd08a', .4]].map(([x, y, r, c, o]) => `<path d="M${[0, 1, 2, 3, 4, 5].map(k => `${ф(x + r * Math.cos(k * Math.PI / 3 + .3))} ${ф(y + r * Math.sin(k * Math.PI / 3 + .3))}`).join('L')}Z" fill="${c}" stroke="#fff" stroke-opacity=".45" opacity="${o}"/>`).join('')}</g>`,
  // сияние: полосы света, переходящие друг в друга
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#0a0f2c', '#1d1a4e', '#0a0c20'])}"/>${пыль(24, '#dfe8ff')}${пятно(р, 70, 40, 90, 60, '#4fe0b8', .4)}${пятно(р, 180, 34, 90, 60, '#b07aff', .45)}<g class="ab-a">${ряд(30, i => { const x = -12 + i * 9, y = 40 + Math.sin(i * .42) * 13, h = 30 + Math.abs(Math.sin(i * .9)) * 26, c = смесь(смесь('#4ff0b4', '#7fb4ff', Math.min(1, i / 15)), '#ff8fd6', Math.max(0, (i - 14) / 16)); return `<path d="M${x} ${ф(y)}l9.6 ${ф(Math.sin(i * .42 + .42) * 13 - Math.sin(i * .42) * 13)}V${ф(y - h)}H${x}Z" fill="${л([[c, 0, 0], [c, 1, .75]])}"/>`; })}</g><g class="ab-b" fill="none" stroke-linecap="round"><path d="M-12 40${ряд(31, i => `L${-12 + i * 9} ${ф(40 + Math.sin(i * .42) * 13)}`)}" stroke="#eafff6" stroke-width="2"/><path d="M-12 52${ряд(31, i => `L${-12 + i * 9} ${ф(54 + Math.sin(i * .42 + .5) * 10)}`)}" stroke="#c9b8ff" stroke-width="1.2" opacity=".6"/></g>`,
  // волны расходятся из угла
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#12333f', '#1f6a72', '#0d2430'])}"/>${пятно(р, 206, 6, 170, 110, '#b8fff0', .6)}<g class="ab-a" fill="none" stroke="#dffff8">${ряд(10, i => `<circle cx="206" cy="4" r="${20 + i * 19}" stroke-width="${ф(5 - i * .42)}" opacity="${ф(.62 - i * .05)}"/>`)}</g><g class="ab-b" fill="none" stroke="#8fd8ff">${ряд(6, i => `<circle cx="18" cy="120" r="${22 + i * 20}" stroke-width="1.3" opacity="${ф(.6 - i * .08)}"/>`)}</g>${пыль(10, '#eafffb', 61)}`,
  // дымка: клубы, подсвеченные сбоку
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#241a2e', '#3a2a44', '#120d1a'], НАИСК)}"/>${пятно(р, 176, 30, 110, 80, '#ff9fb8', .6)}<g class="ab-a" fill="none" stroke-linecap="round"><path d="M84 140c-26-30 34-44 14-74S124 18 104-12" stroke="${л([['#ffe3ee', 0, .9], ['#caa6ff', 1, .15]])}" stroke-width="15" opacity=".5"/><path d="M96 140c-20-28 40-46 22-74s26-44 10-78" stroke="${л([['#fff', 0, .9], ['#ffb6cf', 1, .1]])}" stroke-width="5" opacity=".7"/></g><g class="ab-b" fill="none" stroke-linecap="round"><path d="M150 140c28-26-22-42 0-70s-18-44 6-80" stroke="${л([['#bfa8ff', 0, .9], ['#ff9fc0', 1, .15]])}" stroke-width="12" opacity=".45"/><path d="M140 140c26-28-18-44 2-70s-14-42 8-80" stroke="#fff" stroke-width="2.4" opacity=".5"/></g>${пыль(12, '#ffe6ee', 71)}`,
  // луч проектора
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#14121c', '#2b2418', '#0e0c12'])}"/><g class="ab-b"><path d="M-6 8 246 32v90Z" fill="${л([['#ffe9b8', 0, .95], ['#ffcf7a', .5, .42], ['#ffcf7a', 1, .1]], ВБОК)}"/><path d="M-6 8 246 56v34Z" fill="${л([['#fff', 0, .9], ['#fff0cc', 1, .12]], ВБОК)}"/></g>${пятно(р, 0, 8, 52, 44, '#fff6dc', 1)}<g class="ab-a">${ряд(26, i => { const x = 40 + (i * 47) % 196, k = x / 246, y = 14 + k * 28 + ((i * 31) % 100) / 100 * k * 78; return `<circle cx="${x}" cy="${ф(y)}" r="${ф(.8 + i % 4 * .55)}" fill="#fff4d6" opacity="${ф(.5 + i % 3 * .2)}"/>`; })}</g>`,
  // грани света внахлёст
  ({ л, р }) => `<rect width="240" height="135" fill="${л(['#1a2138', '#33406a', '#121627'], НАИСК)}"/>${пятно(р, 120, 40, 120, 70, '#9fc4ff', .35)}<g class="ab-b">${[['M-8 96 70-8h34L22 143Z', '#ff7f8f'], ['M96-8h30l44 151h-46Z', '#ffc46e'], ['M250 20v36L128 143H92Z', '#6fd4ff']].map(([d, c]) => `<path d="${d}" fill="${л([[c, 0, .75], [c, 1, .12]])}"/>`).join('')}</g><g class="ab-a">${[['M20-8h22L150 143h-34Z', '#8af0c0'], ['M190-8h34L118 143H96Z', '#b89aff'], ['M-8 40 250 66v16L-8 66Z', '#fff2c0']].map(([d, c]) => `<path d="${d}" fill="${л([[c, 0, .6], [c, 1, .14]])}" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>`).join('')}</g>${пыль(9, '#fff', 67)}`,
];
/** Кадр по порядку: девять разных подряд, соседние не повторяются. */
export const кадрПлёнки = (i) => холст('0 0 240 135', 'pic', КАДРЫ[i % КАДРЫ.length], 'preserveAspectRatio="xMidYMid slice" aria-hidden="true"');
/** Катушка: стальные щёки с вырезами, намотанная плёнка, втулка. */
export const катушка = () => холст('0 0 120 120', 'reel', ({ л, р, к }) => {
  const вырезы = ряд(5, i => `<path transform="rotate(${i * 72} 60 60)" d="M46.5 19.5C54 15.5 66 15.5 73.5 19.5c2.5 1.4 3 3.5 2 6L70 39c-1 2.4-2.8 3-5 2.3-3.3-1-6.7-1-10 0-2.2.7-4 .1-5-2.3l-5.5-13.5c-1-2.5-.5-4.6 2-6Z" fill="#17100c" stroke="#4d5662" stroke-width="1.2"/>`);
  const витки = ряд(5, i => `<path transform="rotate(${i * 72} 60 60)" d="M51 24c6-2 12-2 18 0M52 29c5-1.5 11-1.5 16 0M53 34c5-1.3 9-1.3 14 0" fill="none" stroke="#7a4a30" stroke-width="1.7" opacity=".9"/>`);
  return `<circle cx="60" cy="62" r="57" fill="#000" opacity=".35"/><circle cx="60" cy="60" r="57" fill="${л(['#dfe5ec', '#8d97a5', '#4d5662', '#aab3bf'], НАИСК)}"/><circle cx="60" cy="60" r="53.5" fill="${р(['#c3cad4', '#7b8593', '#4a525e'], [.35, .3, .85])}"/><g class="turn">${вырезы}${витки}${ряд(10, i => `<circle transform="rotate(${i * 36 + 18} 60 60)" cx="60" cy="9.5" r="1.5" fill="#39404a"/>`)}</g>`
    + `<circle cx="60" cy="60" r="15" fill="${л(СТАЛЬ, НАИСК)}"/><circle cx="60" cy="60" r="10.5" fill="#2a2f37"/><path d="M57.5 49.5h5v21h-5ZM49.5 57.5h21v5h-21Z" fill="#9aa4b2"/><circle cx="60" cy="60" r="4.5" fill="#0c0e12"/><path d="M16 42a48 48 0 0 1 28-27" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`;
});

/* --- Роза --------------------------------------------------------------------- */

const лепесток = (L, W) => `M0 0C${ф(L * .18)} ${ф(-W * .85)} ${ф(L * .62)} ${ф(-W * 1.16)} ${ф(L * .9)} ${ф(-W * .66)}C${ф(L * 1.02)} ${ф(-W * .4)} ${ф(L * .98)} ${ф(-W * .12)} ${ф(L * 1.05)} 0C${ф(L * .98)} ${ф(W * .12)} ${ф(L * 1.02)} ${ф(W * .4)} ${ф(L * .9)} ${ф(W * .66)}C${ф(L * .62)} ${ф(W * 1.16)} ${ф(L * .18)} ${ф(W * .85)} 0 0Z`;
// Отворот: светлая кромка, загнутая наружу.
const отворот = (L, W) => `M${ф(L * .6)} ${ф(-W * .93)}C${ф(L * .76)} ${ф(-W * .94)} ${ф(L * .85)} ${ф(-W * .78)} ${ф(L * .9)} ${ф(-W * .66)}C${ф(L * 1.02)} ${ф(-W * .4)} ${ф(L * .98)} ${ф(-W * .12)} ${ф(L * 1.05)} 0C${ф(L * .98)} ${ф(W * .12)} ${ф(L * 1.02)} ${ф(W * .4)} ${ф(L * .9)} ${ф(W * .66)}C${ф(L * .85)} ${ф(W * .78)} ${ф(L * .76)} ${ф(W * .94)} ${ф(L * .6)} ${ф(W * .93)}C${ф(L * .78)} ${ф(W * .62)} ${ф(L * .84)} ${ф(W * .3)} ${ф(L * .86)} 0C${ф(L * .84)} ${ф(-W * .3)} ${ф(L * .78)} ${ф(-W * .62)} ${ф(L * .6)} ${ф(-W * .93)}Z`;
/** Роза: сила 1–5 — от тугого бутона до распахнутой тёмной; стебель с шипами уходит вправо. */
export const роза = (сила) => холст('0 0 900 190', 'rose-art', ({ л, р }) => {
  const t = (сила - 1) / 4, X = 66, Y = 66;
  const свет = смесь('#ff9db0', '#a82441', t), тон = смесь('#e0456a', '#74102a', t), тень = смесь('#8f1637', '#22030c', t), кромка = смесь('#ffd3da', '#d84c68', t);
  const заливки = [л([тень, тон, свет], ВБОК), л([тень, смесь(тень, тон, .75), смесь(тон, свет, .6)], ВБОК)], край = л([кромка, свет], ВБОК);
  const слои = [[54, 27, 6, .1], [47, 25, 5, .75], [39, 22, 5, .2], [31, 19, 4, .9], [23, 15, 4, .35]].slice(5 - сила);
  // Дальние лепестки рисуются раньше ближних: слой смотрит чуть вверх.
  const слой = ([L, W, n, a0], k) => Array.from({ length: n }, (_, i) => a0 + i * Math.PI * 2 / n).sort((a, b) => Math.sin(a) - Math.sin(b)).map((a, i) =>
    `<g transform="translate(${X} ${ф(Y - k * 1.6)}) scale(1 .93) rotate(${ф(a * 180 / Math.PI)})"><path d="${лепесток(L, W)}" transform="translate(1.5 1.5)" fill="#1a0208" opacity=".35"/><path d="${лепесток(L, W)}" fill="${заливки[i % 2]}" stroke="${тень}" stroke-width=".7"/><path d="${отворот(L, W)}" fill="${край}" opacity="${ф(.9 - .1 * (k % 2))}"/><path d="M${ф(L * .3)} ${ф(-W * .3)}Q${ф(L * .6)} ${ф(-W * .36)} ${ф(L * .8)} ${ф(-W * .34)}M${ф(L * .3)} ${ф(W * .25)}Q${ф(L * .6)} ${ф(W * .3)} ${ф(L * .8)} ${ф(W * .28)}" fill="none" stroke="${тень}" stroke-width=".7" opacity=".4"/></g>`).join('');
  const cy = ф(Y - слои.length * 1.6), сердцевина = `<g transform="translate(${X} ${cy})"><circle r="15.5" fill="${р([тон, смесь(тон, тень, .6), тень], [.4, .3, .8])}" stroke="${тень}" stroke-width=".8"/>`
    + [[14, -2.6, .3], [10.8, -.7, 2.4], [7.6, .8, 4.4], [4.6, 2.4, .6]].map(([r, , a], i) => `<g transform="rotate(${ф(a * 57.3)})"><path d="M${-r} 0A${r} ${r} 0 1 1 ${ф(r * .5)} ${ф(r * .87)}C${ф(r * .1)} ${ф(r * .55)} ${ф(-r * .6)} ${ф(r * .7)} ${-r} 0Z" fill="${i % 2 ? смесь(тон, тень, .35) : тон}" stroke="${тень}" stroke-width=".8"/><path d="M${-r} 0A${r} ${r} 0 1 1 ${ф(r * .5)} ${ф(r * .87)}" fill="none" stroke="${кромка}" stroke-width="1.5" stroke-linecap="round" opacity="${ф(.85 - i * .1)}"/></g>`).join('')
    + `<path d="M-1.5 1.5c0-2.5 3.5-2.5 3.5.5s-5 3-5-1" fill="none" stroke="${тень}" stroke-width="1.7" stroke-linecap="round"/></g>`;
  const чашелистики = ряд(5, i => { const L = [35, 39, 46, 53, 60][сила - 1]; return `<g transform="translate(${X} ${Y}) rotate(${i * 72 + 54})"><path d="M8-8C${L * .6}-11 ${L * .8}-5 ${L + 6}-3 ${L * .8} 3 ${L * .6} 10 8 8Z" fill="${л(['#2f5a34', '#6b9a58'], ВБОК)}" stroke="#1f3f25" stroke-width=".8"/><path d="M12 0H${L - 4}" stroke="#a9cc8c" stroke-width=".9" opacity=".7"/></g>`; });
  // Стебель: вниз от чашечки и длинной плетью вправо, волной.
  const yПлети = (x) => 158 + 7 * Math.sin((x - 40) / 52), путь = `M${X} ${Y + 20}C${X - 6} 118 ${X - 14} 132 ${X + 8} 148C${X + 24} 159 ${X + 40} ${ф(yПлети(112))} 112 ${ф(yПлети(112))}` + ряд(66, i => `L${124 + i * 12} ${ф(yПлети(124 + i * 12))}`);
  const шаг = 62 - сила * 7, шипы = ряд(Math.ceil(760 / шаг), i => { const x = 122 + i * шаг, y = yПлети(x), s = i % 2 ? 1 : -1, h = 12.5 + сила; return `<g class="spike" transform="translate(${ф(x)} ${ф(y)})"><path d="M-6.5 ${s * 1.5}Q-1 ${s * 4} ${-4.5} ${ф(s * h)}Q5 ${ф(s * 8)} 7 ${s * 1.5}Z" fill="${л(['#8f2c34', '#f0ae76'], s > 0 ? [0, 1, 0, 0] : undefined)}" stroke="#2f1512" stroke-width=".7"/><path d="M-3 ${s * 4}Q-1.5 ${s * 6} ${-3.2} ${ф(s * (h - 2))}" fill="none" stroke="#ffe0c0" stroke-width=".9" opacity=".7"/></g>`; });
  const лист = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C6-15 22-19 40-4 26 12 9 12 0 0Z" fill="${л(['#234a2b', '#5f9150', '#335f38'], [0, 0, 1, .6])}" stroke="#16331d" stroke-width=".8"/><path d="M0 0C12-4 26-5 38-4M10-3l5-7M18-4.5l6-7M26-5l5-5M11-2l6 7M19-3.5l6 7M27-4l4 5" fill="none" stroke="#b9d79a" stroke-width=".9" opacity=".65"/></g>`;
  const листья = лист(82, 152, 24, .95) + ряд(6, i => { const x = 196 + i * 128; return лист(x, ф(yПлети(x)), i % 2 ? 26 : -48, .82) + лист(x + 9, ф(yПлети(x + 9)), i % 2 ? -44 : 30, .62); });
  return `<g class="vine"><path d="${путь}" fill="none" stroke="#16331d" stroke-width="7" stroke-linecap="round"/><path d="${путь}" fill="none" stroke="#4a7a44" stroke-width="5" stroke-linecap="round"/><path d="${путь}" transform="translate(-.8 -1.3)" fill="none" stroke="#9cc486" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>${листья}${шипы}<path class="spike" d="M58 112l-13 3 13 6Z" fill="#a8604a" stroke="#2f1512" stroke-width=".7"/><path class="spike" d="M58 128l12-5-8 13Z" fill="#a8604a" stroke="#2f1512" stroke-width=".7"/></g>`
    + (сила > 3 ? `<path d="M124 126c10-6 18-2 20 5-8 5-16 4-20-5Z" fill="${тон}" stroke="${тень}" stroke-width=".7"/><path d="M126 126c7-2 12 0 16 4" fill="none" stroke="${кромка}" stroke-width="1" opacity=".7"/>` : '')
    + `<g class="bloom"><g class="sepals">${чашелистики}</g>${слои.map((с, k) => `<g class="ring" style="--k:${k}">${слой(с, k)}</g>`).join('')}${сердцевина}</g>`;
}, 'preserveAspectRatio="xMinYMid slice" aria-hidden="true"');
/** Колючий прутик между именами: от ревнивца к сопернику. */
export const прутик = () => холст('0 0 64 22', 'twig', ({ л }) => `<path d="M2 12C16 6 28 16 50 11" fill="none" stroke="#5f9150" stroke-width="3" stroke-linecap="round"/><path d="M48 5l14 5.5L49 17l3.5-6Z" fill="#c23a56"/>${[[14, 9.5, -1], [24, 11.5, 1], [35, 12.5, -1]].map(([x, y, s]) => `<path d="M${x - 3} ${y}l1 ${s * 8} 5.5 ${-s * 8}Z" fill="#c98a5a"/>`).join('')}`);

/* --- Барабан револьвера -------------------------------------------------------- */

/** Барабан с казённой стороны. гнёзда: [{ ключ: open|building|fired|'' , номер }]. */
export const барабан = (гнёзда) => холст('0 0 200 200', 'drum', ({ л, р }) => {
  const n = гнёзда.length, C = 100, R = 58, D = Math.PI * 2 / n, r0 = Math.min(19.5, R * Math.sin(D / 2) - 3.2);
  const т = (r, a) => `${ф(C + r * Math.cos(a))} ${ф(C + r * Math.sin(a))}`, угол = (i) => -Math.PI / 2 + i * D;
  // Контур с долами: между каморами сталь выбрана полукругом.
  let контур = '';
  for (let i = 0; i < n; i++) { const a = угол(i), h = Math.min(.17, D * .17); контур += `${i ? 'L' : 'M'}${т(94, a - D / 2 + h)}A94 94 0 0 1 ${т(94, a + D / 2 - h)}Q${т(77, a + D / 2)} ${т(94, a + D / 2 + h)}`; }
  контур += 'Z';
  const сталь = р(['#aab6c6', '#66717f', '#343b46', '#1b1f26'], [.34, .26, .92]), латунь = р(['#fff0b0', '#dba94a', '#8a5a1c'], [.36, .3, .8]), медь = р(['#ffd9a8', '#c98750', '#7a4422'], [.36, .3, .8]);
  const каморы = гнёзда.map((г, i) => {
    const a = угол(i), x = C + R * Math.cos(a), y = C + R * Math.sin(a), k = r0 / 19.5;
    const яма = `<circle r="21" fill="#0c0e12"/><circle r="21" fill="none" stroke="#c8d2de" stroke-width="1.2" opacity=".55"/><path d="M-14.8-14.8A21 21 0 0 1 14.8-14.8" fill="none" stroke="#000" stroke-width="2.5" opacity=".5"/>`;
    let тело = `<circle r="17" fill="${р(['#05060a', '#0b0d12', '#2a303a'], [.5, .4, .62])}"/><path d="M-9 11a14 14 0 0 0 18 0" fill="none" stroke="#6b7684" stroke-width="1.5" opacity=".6"/>`;
    if (г.ключ) {
      const клеймо = ряд(3, j => `<path transform="rotate(${j * 120 + 30})" d="M-4-12.3a12.9 12.9 0 0 1 8 0" fill="none" stroke="#6b4412" stroke-width="1.7" stroke-dasharray="1.7 1.1"/>`);
      тело = `<circle r="18.3" fill="${латунь}" stroke="#5e3c10" stroke-width=".9"/><circle r="15.8" fill="none" stroke="#7a5216" stroke-width="1"/><path d="M-13-9A15.8 15.8 0 0 1 2-15.7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>${клеймо}<circle r="8" fill="#6b4412"/>`
        + (г.ключ === 'fired' ? `<circle r="7" fill="${р(['#7a6a5c', '#4a3c32', '#241a14'])}"/><circle cx=".8" cy=".6" r="3" fill="#120c08"/><circle r="11.5" fill="none" stroke="#1a1008" stroke-width="7" opacity=".32"/>`
          : `<circle class="cap${г.ключ === 'building' ? ' is-hot' : ''}" r="7" fill="${г.ключ === 'building' ? р(['#fff2b0', '#ff8a3c', '#c2341a']) : медь}"/><circle cx="-2" cy="-2.3" r="1.7" fill="#fff" opacity=".8"/>`);
    }
    const номер = г.номер ? `<g transform="translate(${т(R + r0 + 7.5, a).replace(' ', ' ')})"><text class="num" y="3.8">${г.номер}</text></g>` : '';
    return `<g transform="translate(${ф(x)} ${ф(y)}) scale(${ф(k * 100) / 100})">${яма}${тело}</g>${номер}`;
  }).join('');
  const храповик = Array.from({ length: n * 2 }, (_, i) => т(i % 2 ? 11 : 17, -Math.PI / 2 + i * D / 2)).join('L');
  return `<path d="${контур}" transform="translate(0 4)" fill="#000" opacity=".45"/><g class="spin"><path d="${контур}" fill="${сталь}" stroke="#0f1217" stroke-width="1.5"/><path d="${контур}" transform="translate(100 100) scale(.955) translate(-100 -100)" fill="none" stroke="#dbe5f0" stroke-width="1.1" opacity=".5"/>`
    + `<circle cx="100" cy="100" r="30" fill="#2a303a" stroke="#0f1217"/><path d="M${храповик}Z" fill="${л(СТАЛЬ, НАИСК)}" stroke="#2a303a" stroke-width="1"/><circle cx="100" cy="100" r="6" fill="#14171d" stroke="#8d97a5" stroke-width="1.2"/>${каморы}</g>`
    + `<path d="M22 66A84 84 0 0 1 84 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".32"/>`;
}, 'role="img" aria-label="Ружья Чехова барабаном"');
/** Курок над барабаном: на взводе — отведён назад. */
export const курок = () => холст('0 0 90 60', 'hammer', ({ л }) => `<g class="swing"><path d="M15 37C17 25 29 21 43 18c10-2 15-7 21-12.5 4-3.5 10.5 0 8.5 5.5-2.5 7-5.5 10-5.5 17 0 10 9 14 11 28H57c-1.5-9-9-14-21-14.5L27 42 19.5 56 16 45Z" fill="${л(['#c3cedb', '#6b7684', '#262c35'], НАИСК)}" stroke="#0f1217" stroke-width="1.3"/><path d="M16 45l3.5 11L27 42Z" fill="#8d97a5" stroke="#0f1217" stroke-width=".8"/><path d="M60 10.5l5 5.5M64 7.5l5 5M57 13.5l5 6" stroke="#14171d" stroke-width="1.6" stroke-linecap="round"/><path d="M19 35c3-8 13-11 25-13" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".65"/><circle cx="67" cy="46" r="5" fill="${л(СТАЛЬ, НАИСК)}" stroke="#14171d"/><path d="M64 48.5l6-5" stroke="#14171d" stroke-width="1.4"/></g>`);
export const дымок = () => холст('0 0 30 60', 'smoke', () => `<path d="M15 58c-9-9 8-15 1-25s8-13 1-27" fill="none" stroke="#e8edf4" stroke-width="5" stroke-linecap="round" opacity=".34"/><path d="M13 56c-7-9 7-14 1-23s6-12 1-22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`);
/** Донце гильзы для маркера пункта. */
export const гильза = (ключ, номер) => холст('0 0 40 40', 'round', ({ р }) => {
  const пусто = ключ === 'fired';
  return `<circle cx="20" cy="20" r="19" fill="${р(пусто ? ['#8d8378', '#5a5048', '#2a231e'] : ['#fff0b0', '#dba94a', '#8a5a1c'])}" stroke="#4a2f0c" stroke-width="1"/><circle cx="20" cy="20" r="16" fill="none" stroke="${пусто ? '#241c16' : '#7a5216'}" stroke-width="1"/><circle cx="20" cy="20" r="12" fill="${пусто ? '#15110e' : ключ === 'building' ? р(['#ffe9a8', '#ff8a3c', '#b32c14']) : р(['#ffe6c4', '#d59a62', '#8f5a30'])}"/><path d="M6.5 14A15 15 0 0 1 17 5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/><text x="20" y="25" class="num">${номер}</text>`;
});

/* --- Замки и рупор ------------------------------------------------------------- */

/** Навесной замок: закрытый — латунь и сталь, открытый — тень замка без защёлки. */
export const замок = (заперт) => холст('0 0 48 60', `lock${заперт ? ' is-shut' : ''}`, ({ л }) => заперт
  ? `<path class="bow" d="M13 30V18a11 11 0 0 1 22 0v12" fill="none" stroke="#39414c" stroke-width="7.5"/><path class="bow" d="M13 30V18a11 11 0 0 1 22 0v12" fill="none" stroke="${л(['#eef3f8', '#8d97a5', '#d3dae3', '#5a636f'], ВБОК)}" stroke-width="5.5"/><rect x="4" y="26" width="40" height="31" rx="6" fill="${л(['#ffe9a8', '#dba945', '#9a6620'])}" stroke="#5e3c10" stroke-width="1.2"/><path d="M8 31h32M8 52.5h32" stroke="#7a5216" stroke-width="1" opacity=".7"/><path d="M8 28.5h32" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".75"/><circle cx="24" cy="42" r="7.5" fill="${л(['#8f611c', '#d6a445'])}"/><path d="M24 37a3.6 3.6 0 0 1 1.8 6.7l1 4.8h-5.6l1-4.8A3.6 3.6 0 0 1 24 37Z" fill="#241503"/>`
  : `<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3.5 3" opacity=".5"><path d="M13 26V14a11 11 0 0 1 21-4.5"/><rect x="4" y="26" width="40" height="31" rx="6"/><path d="M24 38v8"/></g>`);
/** Огласка: сомкнутые губы → шёпот → разговор → рупор. */
export const голос = (огласка) => холст('0 0 60 60', `voice v${огласка}`, ({ л, р }) => {
  const губы = (рот) => `<path d="M6 30C14 18 21 17 25 20c3 2 7 2 10 0 4-3 11-2 19 10-8 ${рот ? 16 : 13}-14 ${рот ? 19 : 15}-24 ${рот ? 19 : 15}S14 ${рот ? 46 : 43} 6 30Z" fill="${л(['#ff8fa3', '#c93a5a', '#7a1230'])}" stroke="#5a0c22" stroke-width="1"/>${рот ? `<path d="M12 30c10-5 26-5 36 0-9 ${рот * 5}-27 ${рот * 5}-36 0Z" fill="#2a0510"/><path d="M19 28.2c7-1.6 15-1.6 22 0-6 3-16 3-22 0Z" fill="#fff"/>` : `<path d="M8 30c12 3 32 3 44 0" fill="none" stroke="#5a0c22" stroke-width="2.2" stroke-linecap="round"/>`}<path d="M18 23c3-2 5-1.6 8 .3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/><path d="M22 ${рот ? 42 : 39}c5 2 11 2 16 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>`;
  if (огласка === 0) return губы(0) + `<path d="M25 59V21c0-8 12-8 12 0v38Z" fill="${л(['#c98462', '#ffdcc2', '#e8ae8a', '#a8674a'], ВБОК)}" stroke="#7a4430" stroke-width="1"/><path d="M27.5 21.5c0-5.5 7-5.5 7 0v3c-2 1.3-5 1.3-7 0Z" fill="#ffeef0" stroke="#d98a92" stroke-width=".7"/><path d="M27 36c2.5 1.2 5.5 1.2 8 0M27 39c2.5 1.2 5.5 1.2 8 0M27.5 52c2.3 1 4.7 1 7 0" stroke="#a8674a" stroke-width="1" fill="none"/>`;
  if (огласка < 3) return губы(огласка);
  return `<path d="M20 20 52 5v50L20 40Z" fill="${л(['#ff9a86', '#d8353f', '#7a0f1c'])}" stroke="#4a0810" stroke-width="1.2"/><ellipse cx="52" cy="30" rx="6" ry="25" fill="${л(['#7a0f1c', '#2a0408'], ВБОК)}" stroke="#ffc2b0" stroke-width="2"/><circle cx="51" cy="30" r="5" fill="#e2b552"/><path d="M6 21h15v18H6a3 3 0 0 1-3-3V24a3 3 0 0 1 3-3Z" fill="${л(['#fff6ea', '#c9b8a6'])}" stroke="#4a3a30" stroke-width="1.2"/><path d="M10 39h9l3 15a2.5 2.5 0 0 1-2.5 3h-4a2.5 2.5 0 0 1-2.4-2Z" fill="${л(['#5a636f', '#262c35'], ВБОК)}"/><path d="M23 20.5 47 9.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`;
});

/* --- Ручка, печать, набалдашник ------------------------------------------------- */

export const ручка = () => холст('0 0 260 26', 'pen', ({ л }) => `<path d="M14 21.5 4 14.5 14 7.5Z" fill="${л(['#fff0b8', '#c49236', '#7a5216'])}"/><path d="M4 14.5h9" stroke="#5a3a10" stroke-width="1"/><path d="M14 6h28l6-1v19l-6-1H14Z" fill="${л(['#6b7382', '#1d2129', '#0c0e12'])}"/><rect x="46" y="4" width="112" height="21" rx="3" fill="${л(['#b9475e', '#6d1530', '#3a0818'])}"/><rect x="156" y="3" width="8" height="23" rx="1.5" fill="${л(ЗОЛОТО)}"/><path d="M164 4h82a10 10 0 0 1 0 21h-82Z" fill="${л(['#cf5a72', '#7d1a38', '#44091c'])}"/><path d="M172 1.5h66c4 0 4 5 0 5h-62Z" fill="${л(ЗОЛОТО)}" stroke="#7a5216" stroke-width=".6"/><path d="M52 8.5h100M170 9.5h74" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>`);
/** Сургучная печать на двух лентах. */
export const печать = () => холст('0 0 90 96', 'wax', ({ л, р }) => {
  const край = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = 30 + 2.2 * Math.sin(a * 6 + .8) + 1.1 * Math.sin(a * 11); return `${ф(45 + r * Math.cos(a))} ${ф(38 + r * Math.sin(a))}`; }).join('L');
  return `<path d="M33 48 20 92l11-6 7 9 10-42Z" fill="${л(['#8f1a30', '#c9384f', '#7a1026'], ВБОК)}"/><path d="M57 48l13 44-11-6-7 9-10-42Z" fill="${л(['#7a1026', '#b02c44', '#5a0a1a'], ВБОК)}"/><path d="M${край}Z" transform="translate(1 2.5)" fill="#000" opacity=".4"/><path d="M${край}Z" fill="${р(['#f0707c', '#b8283c', '#6a0c1c'], [.34, .28, .85])}"/><circle cx="45" cy="38" r="20.5" fill="${р(['#a01e32', '#c23a4c'], [.5, .5, .6])}" stroke="#5a0a18" stroke-width="1.5"/><path d="M45 23l4.3 9.5 10.3 1.2-7.6 7 2 10.2-9-5-9 5 2-10.2-7.6-7 10.3-1.2Z" fill="#e2707e" stroke="#6a0c1c" stroke-width="1"/><path d="M22 26c4-8 11-12 19-13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
});
export const набалдашник = () => холст('0 0 34 44', 'knob', ({ л, р }) => { const т = л([['#fff', 0, .6], ['#fff', .45, 0], ['#000', 1, .5]]); return `<g class="mt"><rect x="24" y="8" width="10" height="28" rx="2"/><rect x="19" y="4" width="7" height="36" rx="3"/><ellipse cx="11" cy="22" rx="10.5" ry="13"/><circle cx="1.8" cy="22" r="2"/></g><rect x="24" y="8" width="10" height="28" rx="2" fill="${т}"/><rect x="19" y="4" width="7" height="36" rx="3" fill="${т}"/><ellipse cx="11" cy="22" rx="10.5" ry="13" fill="${р([['#fff', 0, .65], ['#fff', .4, 0], ['#000', 1, .5]], [.38, .28, .8])}"/>`; });

export const ПРОБА = {
  бусины: () => Object.keys(БУСИНЫ).map(k => `<figure>${бусина(k)}${k}</figure>`).join('') + Object.keys(БУСИНЫ).map(k => `<span style="width:44px">${бусина(k)}</span>`).join(''),
  плёнка: () => КАДРЫ.map((_, k) => `<figure style="width:210px">${кадрПлёнки(k)}${k}</figure>`).join('') + `<figure style="width:130px">${катушка()}</figure>`,
  роза: () => [1, 2, 3, 4, 5].map(s => `<div style="width:435px;height:190px;overflow:hidden"><style>.rose-art{height:190px}</style>${роза(s)}</div>`).join('') + прутик(),
  барабан: () => `<div style="width:300px">${барабан([{ ключ: 'building', номер: 1 }, { ключ: 'open', номер: 2 }, { ключ: 'fired', номер: 3 }, { ключ: 'open', номер: 4 }, { ключ: 'building', номер: 5 }, {}])}</div><div style="width:200px">${барабан(Array.from({ length: 9 }, (_, i) => ({ ключ: 'open', номер: i + 1 })))}</div><div style="width:90px">${курок()}</div><div style="width:30px">${дымок()}</div>${['open', 'building', 'fired'].map((k, i) => `<div style="width:44px">${гильза(k, i + 1)}</div>`).join('')}`,
  мелочи: () => [замок(1), замок(0), голос(0), голос(1), голос(2), голос(3), печать(), набалдашник()].map(x => `<div style="width:90px">${x}</div>`).join('') + `<div style="width:300px">${ручка()}</div>` + [голос(0), голос(1), голос(2), голос(3)].map(x => `<div style="width:40px">${x}</div>`).join(''),
};
