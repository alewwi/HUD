// render/route-map.js
//
// Вид маршрута «Карта»: сложенный лист с рельефом — дома под крышами, река с
// мостами, парк, холм — и путь по местам. Настоящих координат нет, это набросок:
// место стоит там, куда указал хэш названия, поэтому на схемах героя и игрока
// (и на следующем ходу) оно в той же точке. Город тоже всегда один и тот же.
// Цвета — в css/views.css, раздел «Карта».
import { hudHashSeed } from '../utils.js?v=23.91.41-species.1';

const W = 320, H = 214, П = 26;
const ф = (n) => Number(n).toFixed(1);
const огр = (v, a, b) => Math.max(a, Math.min(b, v));
// XOR возвращает знаковое число: без >>> 0 доля бывает отрицательной.
const доля = (n) => { let x = Math.imul(n + 7, 2654435761) >>> 0; x = (x ^ (x >>> 15)) >>> 0; return (x % 1000) / 1000; };

// Кривые Безье: русло и улицы. Из них же — точки, чтобы дома не встали на дорогу.
const РЕКА = [[-10, 150], [84, 112], [148, 214], [330, 128]];
const УЛИЦЫ = [
  [[-6, 80], [90, 66], [206, 92], [326, 70]],
  [[112, -6], [128, 60], [104, 140], [122, 220]],
  [[236, -6], [222, 70], [232, 140], [210, 220]],
];
const ПЕРЕУЛКИ = [
  [[118, 34], [160, 30], [196, 40], [233, 34]],
  [[-6, 192], [30, 184], [70, 200], [116, 192]],
  [[226, 176], [262, 172], [290, 182], [326, 172]],
];
const наКривой = (к, t) => { const u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(o => w.reduce((с, в, j) => с + в * к[j][o], 0)); };
const точкиКривой = (к, n = 60) => Array.from({ length: n + 1 }, (_, i) => наКривой(к, i / n));
const путьКривой = (к) => `M${к[0].join(' ')}C${к.slice(1).map(т => т.join(' ')).join(' ')}`;
const РУСЛО = точкиКривой(РЕКА);
const рекаY = (x) => РУСЛО.reduce((л, т) => (Math.abs(т[0] - x) < Math.abs(л[0] - x) ? т : л))[1];
const ПАРКИ = [[48, 40, 27, 18], [276, 198, 30, 13]], ХОЛМ = [282, 36];

// Рисунок места: стоит на земле рядом с остриём пина. Основание — (0, 0), ширина
// около 24. Краски — классы: w стена, r крыша, a цвет темы, g окно, d тёмное,
// l светлая линия, t зелень, u вода.
const РИСУНКИ = {
  house: '<path class="w" d="M-8-9.5H8V0H-8z"/><path class="d" d="M4-17h3v5H4z"/><path class="a" d="M-10.5-9 0-18 10.5-9z"/><path class="g" d="M-6-7h4v4h-4z"/><path class="d" d="M1.5-6h4.5v6H1.5z"/>',
  cup: '<path class="w" d="M-9-11H9V0H-9z"/><path class="g" d="M-7-6h7v4.5h-7z"/><path class="d" d="M2.5-6h4.5v6H2.5z"/><path class="a" d="M-10-13h20l1.5 5q-2 2-3.8 0-2 2-3.9 0-1.9 2-3.8 0-1.9 2-3.8 0-2 2-3.9 0-1.8 2-3.8 0z"/><path class="w" d="M-3.5-20h7v3.5q0 2.5-3.5 2.5t-3.5-2.5z"/><path class="l" d="M3.5-19q3 0 0 3M-1.5-21.5q1.5-1.5 0-3M1.5-21.5q1.5-1.5 0-3"/>',
  bus: '<path class="w" d="M-13-8H13V0H-13z"/><path class="w" d="M-5-16H5V0H-5z"/><path class="r" d="M-14-8h9v-2.5h-9zM5-8h9v-2.5H5z"/><path class="a" d="M-6.5-16 0-21.5 6.5-16z"/><circle class="g" cy="-12" r="2.8"/><path class="l" d="M0-13.5V-12h1.3"/><path class="d" d="M-2.5 0v-4a2.5 2.5 0 0 1 5 0v4zM-11 0v-3a1.7 1.7 0 0 1 3.4 0v3zM7.6 0v-3a1.7 1.7 0 0 1 3.4 0v3z"/>',
  wave: '<path class="u" d="M-13-3q3-3 6 0t6 0 6 0 8 0V2H-13z"/><path class="r" d="M-9-5H9L6 0H-6z"/><path class="l" d="M0-5v-15"/><path class="w" d="M1-19Q9-13 9-7H1z"/><path class="a" d="M-1-17Q-7-12-7-7h6z"/><path class="l" d="M-12 0q3-2.5 6 0t6 0 6 0 6 0"/>',
  leaf: '<path class="d" d="M-7.5-6h2V0h-2zM.5-8h2V0h-2zM7.5-5h1.6V0H7.5z"/><circle class="t" cx="-6.5" cy="-9" r="5"/><circle class="t" cx="1.5" cy="-13" r="6"/><circle class="t" cx="8.3" cy="-7.5" r="4"/><path class="l" d="M-9-11q1.5-2 3.5-1.5M-1-16q2-2 4.5-1M6.5-9q1-1.5 2.5-1"/>',
  work: '<path class="r" d="M-9-15h8V0h-8z"/><path class="w" d="M-2-22H8V0H-2z"/><path class="g" d="M0-19.5h2.5v2.5H0zM3.8-19.5h2.5v2.5H3.8zM0-15h2.5v2.5H0zM3.8-15h2.5v2.5H3.8zM0-10.5h2.5V-8H0zM3.8-10.5h2.5V-8H3.8zM-7-12h2v2h-2zM-7-8h2v2h-2z"/><path class="d" d="M1.5-5h3.5v5H1.5z"/><path class="a" d="M-3-22H9v-2H-3z"/>',
  bag: '<path class="w" d="M-10-11h20V0h-20z"/><path class="g" d="M-8-6.5H1V-1h-9z"/><path class="d" d="M3-7h4.5v7H3z"/><path class="r" d="M-11-17h22v4h-22z"/><path class="a" d="M-11-13h22l1 4.5h-24z"/><path class="l" d="M-7-13-7.5-8.5M-2.5-13-2.7-8.5M2.5-13l.2 4.5M7-13l.5 4.5M-6-15H6"/>',
  crown: '<path class="w" d="M-8-10H8V0H-8z"/><path class="r" d="M-12-15h2v2h1.5v-2h2v2H-5v13h-7zM5-13h1.5v-2h2v2H10v-2h2V0H5z"/><path class="w" d="M-4-17h2v2h1v-2h2v2h1v-2h2v8h-8z"/><path class="d" d="M-2.5 0v-4a2.5 2.5 0 0 1 5 0v4zM-9.5-9h2v3h-2zM7.5-9h2v3h-2z"/><path class="l" d="M0-17v-7"/><path class="a" d="M0-24l6 2-6 2z"/>',
  book: '<path class="w" d="M-10-9h20V0h-20z"/><path class="d" d="M-8-8.5h3V-1h-3zM-1.5-8.5h3V-1h-3zM5-8.5h3V-1H5z"/><path class="a" d="M-12-9 0-16 12-9z"/><path class="r" d="M-12-1.5h24V0h-24z"/><circle class="g" cy="-11.7" r="1.7"/>',
  cross: '<path class="w" d="M-10-12h20V0h-20z"/><path class="r" d="M-11-14h22v2.5h-22z"/><path class="a" d="M-1.8-21.5h3.6v3h3v3.5h-3v2.5h-3.6V-15h-3v-3.5h3z"/><path class="g" d="M-8-9h4v3h-4zM4-9h4v3H4zM-8-4.5h4v2.5h-4zM4-4.5h4v2.5H4z"/><path class="d" d="M-2-6h4v6h-4z"/>',
  shield: '<path class="w" d="M-10-10h20V0h-20z"/><path class="r" d="M-11-13h22v3h-22z"/><path class="a" d="M0-19q3 1.8 5 1.6Q5-11 0-8.5-5-11-5-17.4-3-17.2 0-19z"/><path class="g" d="M-8.5-7.5h3v4h-3zM5.5-7.5h3v4h-3z"/><path class="d" d="M-2-6h4v6h-4z"/>',
  tool: '<path class="w" d="M-10-8h20V0h-20z"/><path class="r" d="M-10-8v-6l6.7 6v-6l6.6 6v-6l6.7 6z"/><path class="d" d="M6-20h3.5v10H6z"/><path class="l" d="M7.7-21.5q-2-2 0-3.5t0-3"/><path class="g" d="M-8-6h4.5v3H-8zM3.5-6H8v3H3.5z"/><path class="a" d="M-2-6.5h4V0h-4z"/>',
  car: '<path class="a" d="M-11-6q0-2 3-2.5l2.5-4.5h8L6-8.5q5 .5 5 3V-2h-22z"/><path class="g" d="M-5.5-8.5l1.6-3H-1v3zM.5-8.5v-3h2l1.8 3z"/><circle class="d" cx="-6" cy="-1.5" r="2.5"/><circle class="d" cx="6" cy="-1.5" r="2.5"/><path class="l" d="M-13 1.5h26"/>',
  film: '<path class="w" d="M-10-13h20V0h-20z"/><path class="r" d="M-11-13q0-7 11-7t11 7z"/><path class="a" d="m0-18.5 1.2 2.5 2.8.3-2 1.9.5 2.8L0-12.3-2.5-11l.5-2.8-2-1.9 2.8-.3z"/><path class="d" d="M-3-6h6v6h-6z"/><path class="g" d="M-8-9h3v5h-3zM5-9h3v5H5z"/><path class="l" d="M-11-10.5h22"/>',
  ball: '<path class="r" d="M-13-8v4q0 4 13 4t13-4v-4z"/><ellipse class="w" cy="-8" rx="13" ry="5"/><ellipse class="t" cy="-7.7" rx="9" ry="3"/><path class="l" d="M0-10.7v6M-9-8.5v-9M9-8.5v-9"/><path class="g" d="M-11.5-20h5v2.5h-5zM6.5-20h5v2.5h-5z"/>',
  bed: '<path class="w" d="M-8-19H8V0H-8z"/><path class="r" d="M-9.5-21h19v2.5h-19z"/><path class="g" d="M-6-16.5h3v3h-3zM3-16.5h3v3H3zM-6-11.5h3v3h-3zM3-11.5h3v3H3zM-1.5-16.5h3v3h-3z"/><path class="a" d="M-6-7H6l1.5 2.5h-15zM8-17h4v10H8z"/><path class="d" d="M-2-4.5h4V0h-4z"/>',
  road: '<path class="r" d="M-13-8Q0-15 13-8V0h-4.5a4 5 0 0 0-8 0h-1a4 5 0 0 0-8 0H-13z"/><path class="w" d="M-13-8Q0-15 13-8v2Q0-13-13-6z"/><path class="l" d="M-10-9.5v-3M-5-11.2v-3M0-11.8v-3M5-11.2v-3M10-9.5v-3M-10.5-12.5Q0-17 10.5-12.5"/>',
};
РИСУНКИ.fork = '<path class="w" d="M-9-12H9V0H-9z"/><path class="r" d="M-11-12-7-18H7l4 6z"/><path class="g" d="M-7-9h5v4.5h-5zM2-9h5v4.5H2z"/><path class="d" d="M-2-4.5h4V0h-4z"/><path class="l" d="M9-15h4"/><circle class="a" cx="12.5" cy="-10.5" r="3.8"/><path class="l" d="M11.3-12.5v4M13.7-12.5v4"/>';
РИСУНКИ.music = '<path class="w" d="M-9-12H9V0H-9z"/><path class="a" d="M-10.5-15h21v4h-21z"/><path class="g" d="M-7-8h3v3h-3zM4-8h3v3H4z"/><path class="d" d="M-2.5-7h5v7h-5z"/><path class="l" d="M0-17v-6l4-1v5.5"/><circle class="a" cx="-1.3" cy="-17" r="1.8"/><circle class="a" cx="2.7" cy="-18.5" r="1.8"/>';
// Место не узнали: приметы, которым всё равно, что там и какая эпоха.
const ЗАПАСНЫЕ = [
  '<ellipse class="r" cy="-1.5" rx="11" ry="3.5"/><ellipse class="u" cy="-2.5" rx="9" ry="2.3"/><path class="w" d="M-1.5-10h3V-2h-3z"/><ellipse class="w" cy="-10" rx="5" ry="1.7"/><path class="l" d="M0-11q0-6-5-3.5M0-11q0-6 5-3.5M0-11v-6"/>',
  '<path class="w" d="M-4.5-17h9V0h-9z"/><path class="a" d="M-6-17 0-25l6 8z"/><circle class="g" cy="-12.5" r="3"/><path class="l" d="M0-14.2v1.7h1.5"/><path class="d" d="M-1.8-5h3.6v5h-3.6z"/><path class="r" d="M-6.5-1.5h13V0h-13z"/>',
  '<path class="a" d="M-11-11Q-3-13 0-19q3 6 11 8z"/><path class="w" d="M-9-11h2.2V-1H-9zM-1.1-11h2.2V-1h-2.2zM6.8-11H9V-1H6.8z"/><path class="r" d="M-11-2h22v2h-22z"/><path class="l" d="M-9-5h18"/>',
  '<path class="r" d="M-7-2H7v2H-7z"/><path class="w" d="M-5-5H5v3H-5z"/><path class="w" d="M-2.5-5-1.5-20h3l1 15z"/><path class="a" d="m0-26 1.3 2.6 2.9.4-2.1 2 .5 2.9L0-19.5l-2.6 1.4.5-2.9-2.1-2 2.9-.4z"/>',
  '<path class="w" d="M-10-14h5V0h-5zM5-14h5V0H5z"/><path class="r" d="M-11-17h22v3.5h-22z"/><path class="l" d="M-5-5a5 6 0 0 1 10 0"/><path class="a" d="M-11-17l3.5-4 3.5 4zM4-17l3.5-4 3.5 4z"/><path class="g" d="M-8.5-10.5h2v3h-2zM6.5-10.5h2v3h-2z"/>',
];
// В старину без высоток, машин и вокзалов: контора, конюшня и большак.
const СТАРИНА = { work: 'house', car: 'road', bus: 'road', film: 'crown', ball: 'leaf' };

/** Город вокруг мест: улицы, река и холм всегда одни, а дома расступаются там, где стоит пин и его рисунок. */
function построитьГород(зоны) {
  const дороги = [...УЛИЦЫ, ...ПЕРЕУЛКИ].flatMap(к => точкиКривой(к));
  const дома = [], деревья = [];
  const тесно = (x, y, w, h, точки, запас) => точки.some(([a, b]) => a > x - запас && a < x + w + запас && b > y - запас && b < y + h + запас);
  const вПарке = (x, y, з) => ПАРКИ.some(([cx, cy, rx, ry]) => ((x - cx) / (rx + з)) ** 2 + ((y - cy) / (ry + з)) ** 2 < 1);
  let n = 0;
  for (let y = 13, ряд = 0; y < H - 18; y += 18, ряд++) for (let x = 11 + ряд % 3 * 7, шаг = 0; x < W - 24; x += шаг) {
    n++;
    // Дома разной длины, ряды со сдвигом: город, а не шахматная доска.
    const w = доля(n) > .66 ? 18 + доля(n + 50) * 6 : 9 + доля(n) * 9, h = 8 + доля(n + 300) * 5, X = x + доля(n + 600) * 3, Y = y + доля(n + 900) * 5;
    шаг = w + 6 + доля(n + 700) * 7;
    const занято = зоны.some(([a, b, r]) => Math.hypot(X + w / 2 - a, Y + h / 2 - b) < r + w / 2) || тесно(X, Y, w, h, дороги, 4) || вПарке(X + w / 2, Y + h / 2, 9) || Math.hypot(X + w / 2 - ХОЛМ[0], Y + h / 2 - ХОЛМ[1]) < 30;
    if (!занято && !тесно(X, Y, w, h, РУСЛО, 12) && доля(n + 1200) > .12) дома.push({ x: X, y: Y, w, h, цвет: доля(n + 1500) > .74 });
    else if (!зоны.some(([a, b, r]) => Math.hypot(X + 5 - a, Y + 5 - b) < r + 3) && !тесно(X, Y, 6, 6, дороги, 4) && !тесно(X, Y, 6, 6, РУСЛО, 10) && !вПарке(X, Y, 6)) деревья.push([X + 5, Y + 5, 2.6 + доля(n) * 1.4]);
  }
  ПАРКИ.forEach(([cx, cy, rx, ry], k) => { for (let i = 0; i < 13; i++) { const a = i * 2.4 + k, r = Math.sqrt((i + .5) / 13) * .84; деревья.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 3 + доля(i + 40 * k) * 1.6]); } });
  деревья.sort((а, б) => а[1] - б[1]);
  const прям = (x, y, w, h) => `M${ф(x)} ${ф(y)}h${ф(w)}v${ф(h)}h${ф(-w)}z`;
  const круг = (x, y, r) => `M${ф(x - r)} ${ф(y)}a${ф(r)} ${ф(r)} 0 1 0 ${ф(r * 2)} 0a${ф(r)} ${ф(r)} 0 1 0 ${ф(-r * 2)} 0z`;
  const слой = (список, класс, д) => { const п = список.map(д).join(''); return п ? `<path class="${класс}" d="${п}"/>` : ''; };
  // Крыша двускатная: верхний скат на свету, нижний в тени; под ней — стена и тень на земле.
  const крыши = (список, к) => слой(список, 'roof' + к, д => прям(д.x, д.y, д.w, д.h)) + слой(список, 'slope' + к, д => прям(д.x, д.y + д.h * .52, д.w, д.h * .48));
  // Мост — там, где улица пересекает русло.
  const мосты = УЛИЦЫ.slice(1).map(к => точкиКривой(к).reduce((л, т) => (Math.abs(т[1] - рекаY(т[0])) < Math.abs(л[1] - рекаY(л[0])) ? т : л)));
  const улицы = УЛИЦЫ.map(путьКривой).join(''), переулки = ПЕРЕУЛКИ.map(путьКривой).join(''), русло = путьКривой(РЕКА);
  return `<g class="hill">${[24, 16, 8].map(r => `<ellipse cx="${ХОЛМ[0]}" cy="${ХОЛМ[1]}" rx="${r}" ry="${ф(r * .66)}"/>`).join('')}</g>`
    + ПАРКИ.map(([cx, cy, rx, ry]) => `<ellipse class="park" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')
    + `<path class="bank" d="${русло}"/><path class="river" d="${русло}"/><path class="flow" d="${русло}"/>`
    + `<path class="kerb is-lane" d="${переулки}"/><path class="kerb" d="${улицы}"/><path class="road is-lane" d="${переулки}"/><path class="road" d="${улицы}"/>`
    + мосты.map(([x, y]) => `<g class="bridge" transform="translate(${ф(x)} ${ф(y)})"><path class="arch" d="M-6-11h12v22h-12z"/><path class="deck" d="M-4-12h8v24h-8z"/><path class="rail" d="M-5-12v24M5-12v24"/></g>`).join('')
    + слой(дома, 'ground', д => прям(д.x + 2.4, д.y + 3.6, д.w, д.h)) + слой(дома, 'wall', д => прям(д.x, д.y + д.h, д.w, 2.4))
    + крыши(дома.filter(д => !д.цвет), '') + крыши(дома.filter(д => д.цвет), ' is-tile')
    + слой(дома, 'ridge', д => `M${ф(д.x)} ${ф(д.y + д.h * .52)}h${ф(д.w)}`)
    + слой(деревья, 'ground', ([x, y, r]) => круг(x + 1.4, y + 1.8, r)) + слой(деревья, 'crown', ([x, y, r]) => круг(x, y, r)) + слой(деревья, 'leaf', ([x, y, r]) => круг(x - r * .28, y - r * .32, r * .5));
}

/** Точки пути → места (одно место — одна точка), по порядку точек. */
function расставить(точки, ключМеста) {
  const места = [];
  return точки.map(p => {
    const имя = (typeof ключМеста === 'function' ? ключМеста(p) : (p.place || '')).trim().toLowerCase();
    const было = места.find(м => м.имя === имя);
    if (было) return было;
    const h = hudHashSeed(имя || String(места.length));
    const x = П + (h % 1000) / 1000 * (W - 2 * П);
    let y = 42 + ((h >> 10) % 1000) / 1000 * (H - 42 - П);
    // На реку места не ставим: отодвигаем на берег — туда, где больше места.
    const р = рекаY(x);
    if (Math.abs(y - р) < 20) y = р - 22 >= 42 ? р - 22 : р + 22;
    const м = { имя, x, y: огр(y, 42, H - 14), n: места.length + 1 };
    места.push(м);
    return м;
  });
}

/** Лист карты и номера мест для списка рядом.
 *  опции.значок(место) — о чём место (views.js, ЗНАЧКИ_МЕСТ), опции.старина — эпоха; id — свой у каждой карты на странице. */
export function картаМаршрута(точки, ключМеста, id, опции = {}) {
  const позиции = расставить(точки, ключМеста), сейчас = позиции[позиции.length - 1];
  const занятые = new Set(), стоят = [];
  const рисунки = new Map([...new Set(позиции)].map(м => {
    const место = точки[позиции.indexOf(м)].place || '', вид = опции.значок ? опции.значок(место) : 'target', ключ = (опции.старина && СТАРИНА[вид]) || вид;
    let k = hudHashSeed(м.имя) % ЗАПАСНЫЕ.length;
    if (!РИСУНКИ[ключ]) { for (let i = 0; i < ЗАПАСНЫЕ.length && занятые.has(k); i++) k = (k + 1) % ЗАПАСНЫЕ.length; занятые.add(k); }
    // Справа от острия или слева: где до других мест и рисунков дальше, в край листа не упираясь.
    const где = [21, -21].map(с => ({ x: м.x + с, y: м.y + 5 })).filter(п => п.x > 20 && п.x < W - 20);
    const тесно = (п) => Math.min(...[...new Set(позиции)].filter(д => д !== м).map(д => Math.hypot(д.x - п.x, д.y - 8 - п.y)), ...стоят.map(д => Math.hypot(д.x - п.x, д.y - п.y)), 40);
    const п = где.reduce((а, б) => тесно(б) > тесно(а) + 1 ? б : а);
    стоят.push(п);
    return [м, { ...п, рис: РИСУНКИ[ключ] || ЗАПАСНЫЕ[k] }];
  }));
  // Дорога дугой: обратный путь не ложится на прежний, а стрелка показывает, куда шли.
  let путь = '', стрелки = '';
  позиции.slice(1).forEach((б, i) => {
    const а = позиции[i];
    if (а === б) return;
    const dx = б.x - а.x, dy = б.y - а.y, изгиб = i % 2 ? .13 : .19;
    const cx = огр((а.x + б.x) / 2 - dy * изгиб, 12, W - 12), cy = огр((а.y + б.y) / 2 + dx * изгиб, 12, H - 12);
    путь += `M${ф(а.x)} ${ф(а.y)}Q${ф(cx)} ${ф(cy)} ${ф(б.x)} ${ф(б.y)}`;
    if (Math.hypot(dx, dy) > 34) стрелки += `<path transform="translate(${ф((а.x + б.x) / 4 + cx / 2)} ${ф((а.y + б.y) / 4 + cy / 2)}) rotate(${ф(Math.atan2(dy, dx) * 180 / Math.PI)})" d="M-3.4-4.4 4 0-3.4 4.4-1.4 0z"/>`;
  });
  const приметы = [...рисунки.values()].sort((а, б) => а.y - б.y).map(р => `<g class="mark" transform="translate(${ф(р.x)} ${ф(р.y)})"><ellipse class="lawn" cy="-1" rx="16" ry="6"/><ellipse class="shade" cx="3" cy="1" rx="13" ry="3"/>${р.рис}</g>`).join('');
  // Соседи вплотную: острия на своих точках, а головки расходятся веером — все номера видны.
  const все = [...new Set(позиции)], наклон = new Map();
  все.forEach(м => {
    const рядом = все.filter(д => Math.hypot(д.x - м.x, д.y - м.y) < 19).sort((а, б) => а.x - б.x || а.n - б.n);
    наклон.set(м, огр((рядом.indexOf(м) - (рядом.length - 1) / 2) * 44, -66, 66));
  });
  // Ближние пины (ниже на листе) — поверх дальних, нынешний — поверх всех.
  const пин = (м) => `<g class="pin${м === сейчас ? ' is-now' : ''}" transform="translate(${ф(м.x)} ${ф(м.y)})"><ellipse class="shade" rx="6" ry="2.4"/>`
    + (м === сейчас ? '<ellipse class="pulse" rx="11" ry="5"/>' : '')
    + `<g class="body"><g${наклон.get(м) ? ` transform="rotate(${ф(наклон.get(м))})"` : ''}><path class="drop" d="M0 0c-6.6-7.2-9.6-11.4-9.6-15.6a9.6 9.6 0 0 1 19.2 0c0 4.2-3 8.4-9.6 15.6Z"/><path class="glint" d="M-7.2-15.2a7.4 7.4 0 0 1 5.6-7.4"/><circle class="disc" cy="-15.6" r="7"/><text y="-11.8"${наклон.get(м) ? ` transform="rotate(${ф(-наклон.get(м))} 0 -15.6)"` : ''}>${м.n}</text></g></g></g>`;
  const места = [...все].sort((а, б) => (а === сейчас) - (б === сейчас) || а.y - б.y);
  const сгиб = (x) => `<path class="crease" d="M${x} 0V${H}"/><path class="crease is-lit" d="M${x + .8} 0V${H}"/>`;
  // Лист сложен гармошкой: край и рамка идут уступами (тот же излом — в clip-path .hud-v-sheet::before).
  const рамка = (о) => { const т = [о, W / 3, W * 2 / 3, W - о], в = [0, 6, 0, 6]; return `M${т.map((x, i) => ф(x) + ' ' + ф(о + в[i])).join('L')}L${т.map((x, i) => ф(x) + ' ' + ф(H - 6 - о + в[i])).reverse().join('L')}Z`; };
  return {
    номера: позиции.map(м => м.n),
    лист: `<figure class="hud-v-sheet"><svg class="hud-v-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Маршрут на схеме"><defs><linearGradient id="${id}"><stop class="f0" offset="0"/><stop class="f1" offset=".5"/><stop class="f2" offset="1"/></linearGradient></defs>`
      + построитьГород([...рисунки].flatMap(([м, р]) => [[м.x, м.y - 6, 9], [р.x, р.y - 8, 15]]))
      + приметы
      + `<path class="trail-glow" d="${путь}"/><path class="trail" d="${путь}"/><g class="heads">${стрелки}</g>`
      + `<g class="rose" transform="translate(${W - 27} ${H - 29})"><circle r="11"/><path class="n" d="M0-15 3.2 0h-6.4z"/><path class="s" d="M0 15 3.2 0h-6.4z"/><path class="w" d="M-10 0h4M6 0h4"/></g>`
      + `<g class="folds">${[0, 1, 2].map(i => `<rect x="${ф(i * W / 3)}" width="${ф(W / 3)}" height="${H}" fill="url(#${id})"/>`).join('')}${сгиб(106.7)}${сгиб(213.3)}</g>`
      + `<path class="neat" d="${рамка(6)}"/><path class="neat is-dash" d="${рамка(6)}"/>`
      + места.map(пин).join('') + `</svg></figure>`,
  };
}
