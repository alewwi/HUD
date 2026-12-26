// hud-manager/render/era-dress.js
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
// Reusing or reworking this code, by hand or with an AI assistant? Please keep this notice and credit the author.
//
// Современные виды — в старинном платье. Телевизору, приёмнику, пейджеру и
// стрим-чату в средневековье не место, но прятать их из выбора незачем: код
// вида тот же, а облик и подпись в «Кастомизации» — под эпоху (старина():
// средневековье и средневековое фэнтези). В современности эти же виды рисуют
// world-views.js и views-diary.js — как раньше.
//
//   Мир:  Эфир → Балаган, Радиоприёмник → Вестовой колокол,
//         Диспетчерская → Книга караула, Дорожные знаки → Камни на распутье,
//         Оповещение → Сигнальные башни, Вывеска → Фонари над ярмаркой,
//         Пластинки → Музыканты, Пейджер → Голубиная почта,
//         Стрим-чат → Застолье, Форум → Сходка у столба,
//         Ветка → Соседи через плетень. Стража, празднества и пересуды —
//         рисованные сцены, они в era-scenes.js (css/era-scenes.css).
//   Подслушанное (пара «Перехватов»): Терминал → Дощечка с шифром,
//         Стенограмма → Донос соглядатая, Катушки → Письмо над паром.
//
// Данные те же, модель ничего нового не пишет. Нажатия — те же data-wv, что у
// современных видов (действиеМира в world-views.js): классы, которые оно ищет
// (.screen, .lower, .needle, .waves, .lcd .msg…), сохранены. «Мир» — без
// невидимого знака defeatWI (см. medieval-views.js), подслушанное — со знаком.
// Оформление — css/era-dress.css.

import { старина } from '../era.js?v=23.91.24-species.1';
import * as Сцены from './era-scenes.js?v=23.91.24-species.1';
import { т, безКавычек, рим, рисунок, лист } from './era-scenes.js?v=23.91.24-species.1';

const ПОДПИСИ = {
  newsView: { tv: 'Балаган', radio: 'Вестовой колокол' },
  cityView: { dispatch: 'Книга караула', signs: 'Камни на распутье', alert: 'Сигнальные башни' },
  eventsView: { marquee: 'Фонари над ярмаркой', vinyl: 'Музыканты' },
  adsView: { pager: 'Голубиная почта' },
  commentsView: { stream: 'Застолье', forum: 'Сходка у столба', threads: 'Соседи через плетень' },
  interceptsView: { classic: 'Рваный лист', term: 'Дощечка с шифром', sten: 'Донос соглядатая', reel: 'Письмо над паром' },
};
/** Подписи видов блока для «Кастомизации» (views.js, поле подписи()); не старина — null. */
export const подписиСтарины = (ключ) => (старина() ? ПОДПИСИ[ключ] || null : null);

const звёзды = (n, h) => `<g class="ed-stars">${Array.from({ length: n }, (_, i) => `<circle cx="${(i * 97 + 23) % 476}" cy="${4 + (i * 37) % h}" r="${i % 3 ? .8 : 1.3}"/>`).join('')}</g>`;

/* --- Вести ------------------------------------------------------------------ */
const телоВести = (с) => (с.body ? `<p>${т(с.bare ?? с.body)}</p>${с.весть || ''}` : '');

// Балаган: полосатый полог, занавес, шут и глашатай на нитях. Нажатие на
// сценку выводит её на подмостки — занавес сходится и расходится.
const КУКЛЫ = рисунок('puppets', '300 132',
  `<path class="hill" d="M0 112Q40 78 88 100T176 94T300 104V132H0Z"/><path class="fort" d="M206 98V66h7v6h6v-6h7v6h6v-6h7v32z M236 98V52h6v5h5v-5h6v5h5v-5h6v46z"/><path class="fort-win" d="M214 80h5v8h-5z M249 66h5v9h-5z"/><circle class="sun" cx="52" cy="44" r="17"/><path class="ray" d="M52 19v-8M52 77v-6M27 44h-8M85 44h-8M34 26l-5-5M75 67l-5-5M34 62l-5 5M70 26l5-5"/>`
  + `<g class="pup p1"><path class="string" d="M112 0 118 40M140 0 134 40M96 0 101 76M156 0 150 72"/>`
  + `<path class="limb" d="M118 98 114 122M134 98 139 122M116 70 101 78M136 70 150 74"/><path class="shoe" d="M114 122q-10 0-11 5h12zM139 122q10 0 11 5h-12z"/>`
  + `<path class="c1" d="M126 62h-9l-6 38h15z"/><path class="c2" d="M126 62h9l6 38h-15z"/><path class="ruff" d="M113 64l5 6 4-6 4 6 4-6 4 6 5-6-3-4h-20z"/>`
  + `<ellipse class="face" cx="126" cy="50" rx="9.5" ry="11"/><path class="mark" d="M122 49h.01M130 49h.01M121 54q5 5 10 0"/>`
  + `<path class="c1" d="M126 41Q112 22 100 40q8-4 12 6 6-4 14-3z"/><path class="c2" d="M126 41q14-19 26-1-8-4-12 6-6-4-14-3z"/><path class="c1" d="M119 43q7-26 14 0-7-4-14 0z"/><g class="bell"><circle cx="100" cy="41" r="2.6"/><circle cx="152" cy="41" r="2.6"/><circle cx="126" cy="25" r="2.6"/></g></g>`
  + `<g class="pup p2"><path class="string" d="M178 0 182 42M200 0 194 42M164 0 166 68"/><path class="limb" d="M184 100 182 122M193 100 196 122M182 72 166 68M195 72 203 86"/><path class="shoe" d="M182 122q-9 0-10 5h11zM196 122q9 0 10 5h-11z"/>`
  + `<path class="c3" d="M179 64h19l4 38h-27z"/><path class="cross" d="M188.500 70v26M180 82h17"/><ellipse class="face" cx="188" cy="52" rx="9" ry="10.500"/><path class="mark" d="M184 51h.01M191 51h.01"/><path class="c2" d="M177 45q1-11 12-11t11 11q-11-4-23 0z"/><path class="plume" d="M196 38q12-14 16-4-8 0-14 8z"/>`
  + `<path class="horn" d="M178 60 150 50q-5-2-8-7l-2 14q4-4 9-3l28 9z"/><path class="flag" d="M155 54l14 5-4 17-5-5-7 1z"/></g>`);
function балаган(статьи, заголовок, И) {
  const [первая] = статьи, сценка = (i) => `Сценка ${рим(i + 1)}`;
  return лист('news', 'ed-booth', заголовок,
    `<div class="screen"><span class="roof" aria-hidden="true"></span><div class="scene" aria-hidden="true">${КУКЛЫ}<span class="curtain is-l"></span><span class="curtain is-r"></span><span class="ramp"><i></i></span></div>`
    + `<div class="lower"><span class="tag">${сценка(0)}</span><b>${т(безКавычек(первая.title))}</b></div></div>`
    + `<div class="poster"><p class="bill"><span>Нынче дают</span></p><ol class="rundown">${статьи.map((с, i) => `<li class="${i ? '' : 'is-now'}"${И.кнопка('air')} data-n="${рим(i + 1)}" data-tag="${сценка(i)}" data-title="${т(безКавычек(с.title))}"><em>${рим(i + 1)}</em><div><b>${т(безКавычек(с.title))}</b>${телоВести(с)}</div><i class="onair" aria-hidden="true">на подмостках</i></li>`).join('')}</ol></div>`);
}

// Вестовой колокол: звонница под тесовой крышей. Посередине большой колокол,
// по бокам на балке — малые, по одному на весть. Нажатие на весть: её малый
// колокол загорается, большой ударяет, и от него расходятся круги звона.
const УДАРЫ = ['первый', 'второй', 'третий', 'четвёртый', 'пятый', 'шестой', 'седьмой', 'восьмой', 'девятый', 'десятый', 'одиннадцатый', 'двенадцатый'];
const удар = (i) => `удар ${УДАРЫ[i] || i + 1}`;
function звонница(статьи, заголовок, И) {
  const n = статьи.length, слева = Math.ceil(n / 2);
  // Середину занимает большой колокол: малые делятся на левый и правый пролёт.
  const где = (i) => { const л = i < слева, k = л ? слева : n - слева, j = л ? i : i - слева; return ((л ? 6 : 68) + (j + .5) * 26 / k).toFixed(1); };
  return лист('news', 'ed-bell', заголовок,
    `<div class="set" style="--knob:0deg;--n:${слева}" aria-hidden="true"><div class="dial">${статьи.map((_, i) => `<i class="mark${i ? '' : ' is-on'}" style="--x:${где(i)}%"></i>`).join('')}<i class="needle" style="--x:${где(0)}%"></i></div>`
    + `<span class="airs"><i></i><i></i><i></i></span><span class="toll"><i class="clap"></i><i class="cast"></i></span></div>`
    + `<ul class="waves">${статьи.map((с, i) => `<li class="${i ? '' : 'is-on'}"${И.кнопка('tune')} data-i="${i}" data-x="${где(i)}"><span class="mhz">${удар(i)}</span><div><b>${т(безКавычек(с.title))}</b>${телоВести(с)}</div></li>`).join('')}</ul>`);
}

/* --- Грамоты на столбе ------------------------------------------------------ */
// Голубиная почта: голубь сидит на палке развёрнутого свитка, позади — голубятня.
// Стрелки — следующая записка: голубь прилетает, свиток раскатывается.
const ГОЛУБЬ = '<i class="cote"></i><span class="bird"><i class="bd"></i><i class="wg"></i></span>';
function голуби(все, заголовок, И) {
  const n = все.length, стрелка = (куда, подпись) => `<button type="button" class="key" data-wv="page" data-dir="${куда}" aria-label="${подпись}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${куда < 0 ? 'M20 12H5M11 5l-7 7 7 7' : 'M4 12h15M13 5l7 7-7 7'}"/></svg></button>`;
  return лист('ads', 'ed-pigeon', заголовок,
    `<div class="pgr"><div class="lcd">${все.map((с, i) => { const к = И.контакт(с); return `<div class="msg${i ? '' : ' is-cur'}"><span class="hd"><span>${т(И.рубрика(с))}</span><b>${i + 1} / ${n}</b></span><p>${т(с)}</p>${к ? `<span class="tel"><span>Ответ нести</span> <b>${т(к)}</b></span>` : ''}</div>`; }).join('')}</div>`
    + `<div class="perch" aria-hidden="true">${ГОЛУБЬ}</div>${n > 1 ? `<div class="keys">${стрелка(-1, 'Предыдущая записка')}<small>следующий голубь</small>${стрелка(1, 'Следующая записка')}</div>` : ''}</div>`);
}

const ОБЛИКИ = {
  news: { tv: балаган, radio: звонница },
  city: { dispatch: Сцены.караул, signs: Сцены.камни, alert: Сцены.башни },
  events: { marquee: Сцены.фонари, vinyl: Сцены.музыканты },
  ads: { pager: голуби },
  comments: { stream: Сцены.застолье, forum: Сцены.сходка, threads: Сцены.соседи },
};
/**
 * Вид «Мира» в старинном платье. блок: news | city | events | ads | comments;
 * данные — те же, что у современного вида; И — отметки и мелочи из
 * world-views.js: { кнопка, флажок, тыс, рубрика, контакт }. Не старина,
 * незнакомый вид или нет данных — ''.
 */
export function обликСтарины(блок, вид, данные, заголовок, И) {
  const рисовать = старина() && Object.hasOwn(ОБЛИКИ[блок] || {}, вид) ? ОБЛИКИ[блок][вид] : null;
  return рисовать && Array.isArray(данные) && данные.length ? рисовать(данные, заголовок, И) : '';
}

/* --- Подслушанное ------------------------------------------------------------
   items: [{ kind, where, how, time, from, to, seal, lines }]; П — из
   medieval.js: { т, реплика, правка(o), письмо(o), буква(имя) }: реплика прячет
   неразборчивое, правка ведёт карандаш к записи. */
const ШИФР_КЛЕТКА = 13;
// Тайнопись «в решётку»: буква — уголок своей клетки, вторая девятка — с точкой.
function знакШифра(n, x, a = 9) {
  n %= 22;
  if (n >= 18) return [`M${x} 2l4.500 9 4.500-9`, `M${x + a} 2l-9 4.500 9 4.500`, `M${x} 2l9 4.500-9 4.500`, `M${x} 11l4.500-9 4.500 9`][n - 18];
  const c = n % 3, r = Math.floor(n / 3) % 3;
  return (r ? `M${x} 2h${a}` : '') + (r < 2 ? `M${x} 11h${a}` : '') + (c ? `M${x} 2v${a}` : '') + (c < 2 ? `M${x + a} 2v${a}` : '') + (n > 8 ? `M${x + 4.5} 6.500h.01` : '');
}
// Узор, а не данные: сколько — число знаков в полоске, лишние уходят за край.
function тайнопись(текст, сколько = 13) {
  const буквы = [...String(текст || '').toLowerCase()].filter(б => /\p{L}/u.test(б)).slice(0, сколько);
  if (!буквы.length) return '';
  const d = буквы.map((б, i) => знакШифра(б.codePointAt(0), i * ШИФР_КЛЕТКА + 2)).join('');
  return рисунок('cipher', `${буквы.length * ШИФР_КЛЕТКА} 13`, `<path d="${d}"/>`, ` preserveAspectRatio="xMinYMid slice" style="--n:${буквы.length}"`);
}
const путь = (o, П) => (o.from || o.to ? `<p class="route">${o.from ? `<span><i>От кого</i> <b>${П.т(o.from)}</b></span>` : ''}${o.to ? `<span><i>Кому</i> <b>${П.т(o.to)}</b></span>` : ''}</p>` : '');
const печать = (o, П) => (o.seal ? `<p class="mark"><i>Печать</i> ${П.т(o.seal)}</p>` : '');
// Строки: у разговора — кто и что, у письма — только слова. над(строка) — что
// поставить над строкой (полоска тайнописи).
const строки = (o, П, над = () => '') => (o.lines || []).map((л) => {
  const р = П.письмо(o) ? { кто: '', html: П.реплика(String(л ?? '').replace(/^[^:]{1,40}:\s*/, '')).html } : П.реплика(л);
  return `<li>${над(String(л ?? '').replace(/^[^:]{1,40}:\s*/, ''))}${р.кто ? `<b>${П.т(р.кто)}</b> ` : ''}<span class="q">${р.html}</span></li>`;
}).join('');
const видЗаписи = (o, П, разговор, письмо) => `<span class="kind">${П.письмо(o) ? письмо : разговор}</span>`;
const когда = (o, П) => (o.time ? `<small>${П.т(o.time)}</small>` : '');
const где = (o, П) => (o.where ? `<b class="where">${П.т(o.where)}</b>` : '');
const как = (o, П) => (o.how ? `<p class="how">${П.т(o.how)}</p>` : '');

// Дощечка с шифром: в дощечку врезан латунный шифровальный диск — снаружи
// буквы, внутри знаки тайнописи. Нажатие проворачивает внутреннее кольцо и
// открывает разобранное: над каждой строкой — её тайнопись.
const ДИСК = `<span class="disk" aria-hidden="true"><i class="rim"></i><span class="core">${рисунок('gly', '120 120', Array.from({ length: 16 }, (_, i) => `<g transform="rotate(${i * 22.5} 60 60) translate(53.5 4)"><path d="${знакШифра(i * 3 + 1, 2)}"/></g>`).join(''))}</span><i class="arm"></i></span>`;
const дощечка = (o, П) => `<details class="ed-ov" open${П.правка(o)}><summary>${ДИСК}<span class="plate">${видЗаписи(o, П, 'разговор под шифром', 'письмо под шифром')}${где(o, П)}${когда(o, П)}${тайнопись((o.lines || []).join(' '), 24)}</span><i class="ed-chev" aria-hidden="true"></i></summary><div class="wax">${путь(o, П)}${как(o, П)}${печать(o, П)}<ol class="lines">${строки(o, П, (л) => тайнопись(л, 44))}</ol></div></details>`;

// Донос соглядатая: прошитая тетрадь — кожаная обложка с глазом, нить по
// корешку, буквица, номера строк на полях, имена подчёркнуты киноварью. На
// полях рука указывает, как добыто; внизу перо подчёркивает заверку, а вместо
// подписи — чернильный отпечаток пальца.
const ПАЛЕЦ = рисунок('thumb', '44 58', '<path d="M5 38C1 14 12 4 22 4s21 10 17 34M9.500 45C6 20 13 9.500 22 9.500S37 20 34.500 45M14 50C11 27 16 15 22 15s10 12 8 35M18.500 53C16.500 34 18 21 22 21s5 13 3.500 32M22 27v26M6 44l1.500 4M38 43l-1.500 5"/>');
const ПЕРСТ = рисунок('fist', '52 28', '<path class="cuff" d="M1 5h9v19H1zM10 7h3v15h-3z"/><path class="palm" d="M13 9c5-5 11-6 16-3l2 3 17 .5q4 2.200 0 4.500l-15 .5q3 2 0 4 1.500 2.500-1.500 3.500 .5 2.500-4 2.500-7 .5-14.500-2.500z"/><path class="fold" d="M33 14.500h-7M33 18.500h-6M31.500 22h-5M20 11q4-1 6-4"/>');
const донос = (o, П) => `<details class="ed-ov" open${П.правка(o)}><summary>${видЗаписи(o, П, 'записано со слуха', 'списано с письма')}${где(o, П)}${когда(o, П)}<i class="ed-chev" aria-hidden="true"></i></summary><div class="folio">${путь(o, П)}${печать(o, П)}${o.how ? `<p class="how">${ПЕРСТ}<span>${П.т(o.how)}</span></p>` : ''}<ol class="lines">${строки(o, П)}</ol>`
  + `<footer><span class="sign"><span>верно, без подписи</span><i class="ink" aria-hidden="true"></i><i class="run" aria-hidden="true"></i></span>${ПАЛЕЦ}</footer></div></details>`;

// Письмо над паром: котелок кипит, пар идёт под письмо. Запись о письме —
// сам конверт: клапан отогнут, печать треснула (на ней первая буква хозяина),
// из конверта поднялся лист. Разговор — лист без конверта.
const КЛАПАН = '<svg class="flap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="fl" d="M0 100 45 8q5-8 10 0l45 92"/></svg>';
const КАРМАН = '<svg class="pocket" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="side" d="M0 0l50 62L100 0v100H0z"/><path class="fl" d="M0 100 44 38q6-8 12 0l44 62z"/></svg>';
const надПаром = (o, П) => { const письмо = П.письмо(o); return `<details class="ed-ov${письмо ? ' is-letter' : ''}" open${П.правка(o)}><summary>${письмо ? `${КЛАПАН}<span class="wseal" aria-hidden="true"><i>${П.буква(o.from)}</i></span>` : ''}${видЗаписи(o, П, 'речи, что донёс слуга', 'вскрыто над паром')}${где(o, П)}${когда(o, П)}<i class="ed-chev" aria-hidden="true"></i></summary><div class="paper">${путь(o, П)}${печать(o, П)}<ol class="lines">${строки(o, П)}</ol>${как(o, П)}</div>${письмо ? КАРМАН : ''}</details>`; };

// [класс, одна запись, что вокруг всех записей].
const ПОДСЛУШАНО = {
  term: ['ed-cipher', дощечка, (все) => все],
  sten: ['ed-spy', донос, (все) => `<div class="tome"><header class="cover"><i class="eye" aria-hidden="true"></i><p><b>Доносы соглядатая</b><span>кто, где и что сказал — слово в слово</span></p></header>${все}</div>`],
  reel: ['ed-steam', надПаром, (все) => `<div class="over"><div class="boil" aria-hidden="true"><i class="fire"></i><i class="pot"></i><i class="vap"></i><i class="vap"></i><i class="vap"></i><i class="envl"></i></div><div class="mail">${все}</div></div>`],
};
/** Подслушанное в выбранном виде «Перехватов»; прежний вид или пусто — ''. */
export function обликПодслушанного(записи, вид, П) {
  if (!старина() || !Object.hasOwn(ПОДСЛУШАНО, вид) || !Array.isArray(записи)) return '';
  const все = записи.filter(Boolean);
  if (!все.length) return '';
  const [класс, одна, вокруг] = ПОДСЛУШАНО[вид];
  return `<div class="hud-overheard hud-mv hud-ed ${класс}">${вокруг(все.map(o => одна(o, П)).join(''))}</div>`;
}
