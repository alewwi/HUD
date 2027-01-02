// hud-manager/render/views-story.js
//
// Виды таймлайна, эмоций, отношений, графа отношений, боя и беременности
// (Кастомизация → Вид блоков). Первый вид каждого блока — прежний, его рисуют
// сами блоки (memory.js, character.js, relations-graph.js, combat.js,
// pregnancy.js); здесь только новые. Данные те же — модель ничего нового не
// пишет. Оформление — css/story-views.css.
//
//   Таймлайн:     Вахтенный журнал, Нотный стан, Раскадровка
//   Эмоции:       Витраж, Палитра, Выкраски
//   Отношения:    Медальоны, Записная книжка, Плющ
//   Граф:         Гербы, Рассадка, Гобелен, Матрица
//   Древо:        Крона, Родословная книга
//   Бой:          Файтинг, Тактический планшет, Шахматная партия
//   Беременность: Мобиль, Вязание, Росток
//
// Конечный вид рисуется сразу: анимации HUD держит на паузе, пока на вид не
// навели мышь или не нажали (css/views.css), — петли и на паузе законченны.

import { имяДляВкладки } from '../utils.js?v=23.91.44-species.1';
import { escapeHtml, applyTooltips, hudHashSeed, инициалыИмени, имяБезПриставки, getSafeUserName } from '../utils.js?v=23.91.44-species.1';
import { лицоЧеловека as лицо } from './views.js?v=23.91.44-species.1';
import { кружокФото, фотоSvg } from '../avatars.js?v=23.91.44-species.1';
import { normalizeDiaryMood } from './diary.js?v=23.91.44-species.1';
import { пометка, календарь, времяСДнём } from './day-order.js?v=23.91.44-species.1';
import { короткаяПодпись, relationVisualMeta, classifyRelationVisual, parseRelationList, безБлизнеца, списокСемьи } from './relations-graph.js?v=23.91.44-species.1';
import { namesLikelySame } from '../names.js?v=23.91.44-species.1';
import { побегПлюща, стволПлюща, запасные } from './vid-ties.js?v=23.91.44-species.1';

const э = (s) => escapeHtml(String(s ?? ''));
const ф = (n) => Number(n).toFixed(1);
const огр = (v, a, b) => Math.max(a, Math.min(b, v));
const сид = (s, i = 0) => { let h = hudHashSeed(String(s) + '#' + i) >>> 0; return () => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 8) / 16777216; }; };
const имя = (s) => имяБезПриставки(String(s || '').trim());
const первое = (s) => имяДляВкладки(имя(s)) || '';
// Слова модели и имена — мимо английского словаря (i18n.js).
const свои = (s) => `<span data-i18n-skip>${э(s)}</span>`;
const склон = (n, a, b, c) => { const k = Math.abs(n) % 100, d = k % 10; return k > 10 && k < 20 ? c : d === 1 ? a : d >= 2 && d <= 4 ? b : c; };
const времяЕ = (е, пусто = '') => времяСДнём(е, э, пусто);
const скольких = (с) => { календарь(с.map(е => `${е.дата} ${е.время}`)).forEach((к, i) => Object.assign(с[i], к)); return с; };

/** «16.10, 08:35 текст» → { дата, время, текст }. Пустые и «empty» — мимо. */
export function разобратьСобытия(список) {
  return (Array.isArray(список) ? список : []).map(x => String(x ?? '').trim().replace(/\.$/, '')).filter(x => x && !/^(empty|none)$/i.test(x)).map(x => {
    const { дата, время, текст, часть, голый } = пометка(x);
    return { дата, время, текст, часть, голый: голый ?? текст };
  });
}

// ============================================================================
// ТАЙМЛАЙН — события [{ время, текст }]
// ============================================================================

// Роза ветров: шестнадцать румбов, длинные — главные стороны.
function розаВетров() {
  const лучи = Array.from({ length: 16 }, (_, i) => {
    const a = i * 22.5, длин = i % 4 === 0 ? 44 : i % 2 === 0 ? 30 : 22, ш = i % 4 === 0 ? 7 : 4.5;
    return `<path class="${i % 2 ? 'r2' : 'r1'}${i % 4 === 0 ? ' main' : ''}" transform="rotate(${a} 50 50)" d="M50 ${50 - длин}L${50 + ш} 50 50 54 ${50 - ш} 50Z"/>`;
  }).join('');
  return `<svg class="rose" viewBox="0 0 100 100" aria-hidden="true"><circle class="ring" cx="50" cy="50" r="47"/><circle class="lip" cx="50" cy="50" r="49.200"/><circle class="ring2" cx="50" cy="50" r="40"/>`
    + `<g class="ticks">${Array.from({ length: 32 }, (_, i) => `<path transform="rotate(${i * 11.25} 50 50)" d="M50 4v${i % 2 ? 3 : 6}"/>`).join('')}</g>${лучи}`
    + `<g class="needle"><path class="n" d="M50 14 54 50H46Z"/><path class="s" d="M50 86 54 50H46Z"/><circle class="hub" cx="50" cy="50" r="3.6"/></g>`
    + `<path class="glass" d="M14 40A38 38 0 0 1 60 13.5 46 46 0 0 0 14 40Z"/></svg>`;
}
// Склянки: вахта по четыре часа, склянка — каждые полчаса.
const склянки = (время) => { const м = String(время).match(/(\d{1,2}):(\d{2})/); if (!м) return 0; const мин = (+м[1] % 4) * 60 + +м[2]; return Math.max(1, Math.min(8, Math.floor(мин / 30) || 8)); };
// Час последней записи решает, что на небе обложки: рассвет, день, закат или ночь. Часов нет — смотрим на слово («поздно ночью»).
const небоЖурнала = (время) => { const м = String(время).match(/(\d{1,2}):\d{2}/); if (!м) return /ноч|night/i.test(время) ? 'night' : /утр|рассвет|morning|dawn/i.test(время) ? 'dawn' : /вечер|закат|сумер|evening|dusk|sunset/i.test(время) ? 'dusk' : 'noon'; const ч = +м[1] % 24; return ч < 5 || ч >= 22 ? 'night' : ч < 9 ? 'dawn' : ч < 18 ? 'noon' : 'dusk'; };
const ПАРУС = (x, y, ш, в) => `M${x - ш / 2} ${y}Q${x} ${y + 2.5} ${x + ш / 2} ${y}q${ш * .2} ${в / 2} ${ш * .06} ${в}Q${x + ш * .06} ${y + в + 3} ${x - ш * .56} ${y + в}q${ш * .16}-${в / 2} ${ш * .06}-${в}Z`;
/** Море на обложке: парусник, маяк, остров, чайки и три ряда волн. Полоса
 *  длиннее карточки, парусник в середине, — виден при любой ширине. */
function мореЖурнала(время) {
  const небо = небоЖурнала(время), ночь = небо === 'night';
  const волна = (y, h) => `M-60 ${y}` + `q10-${h} 20 0t20 0`.repeat(21) + 'V100H-60Z';
  const звёзды = [[36, 14], [92, 30], [150, 10], [214, 24], [262, 9], [288, 33], [342, 12], [398, 8], [452, 22], [486, 9], [560, 28], [604, 11], [668, 24]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .8 : 1.3}"/>`).join('');
  const облако = (x, y, k) => `<path class="cloud" transform="translate(${x} ${y}) scale(${k})" d="M0 0q1-6 7-5 3-6 10-4 6-4 10 2 7-1 8 7z"/>`;
  const чайка = (x, y, k) => `<path class="gull" transform="translate(${x} ${y}) scale(${k})" d="M-6-2q4-2 6 2 2-4 6-2"/>`;
  return `<svg class="sea is-${небо}" viewBox="0 0 720 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + (ночь ? `<g class="stars">${звёзды}</g>` : '')
    + `<circle class="glow" cx="300" cy="${небо === 'noon' ? 24 : ночь ? 24 : 50}" r="25"/>`
    + (ночь ? '<path class="lum" d="M304 12a13 13 0 1 0 9 19 11 11 0 0 1-9-19Z"/>' : `<circle class="lum" cx="300" cy="${небо === 'noon' ? 24 : 50}" r="12"/>`)
    + облако(226, 26, 1) + облако(420, 22, .9) + облако(520, 34, 1.2) + облако(96, 30, 1.3) + облако(630, 24, 1)
    + `<path class="isle" d="M150 66q14-14 28-11 8-12 20-4 16-3 30 15ZM600 66q18-10 34-7 14-9 30 7Z"/><path class="palm" d="M186 52q2-9 6-13M192 39q-7-3-10 2M192 39q-3-6-9-5M192 39q6-4 10 0M192 39q2-5 8-4"/>`
    + `<g class="light-house"><path class="rock" d="M478 68q8-10 20-9 14-3 22 9Z"/><path class="tower" d="M493 60l3-26h8l3 26z"/><path class="band" d="M495 43h10l.7 6h-11.4ZM493.7 54h12.6l.7 6h-14Z"/><path class="cap" d="M494 34h12v-2h-2v-6l-4-4-4 4v6h-2Z"/><path class="lamp" d="M497.5 26h5v6h-5z"/>${ночь || небо === 'dusk' ? '<path class="beam" d="M500 29 560 14v26ZM500 29 440 18v20Z"/>' : ''}</g>`
    + чайка(334, 20, 1) + чайка(347, 27, .7) + чайка(452, 40, .8) + чайка(248, 42, .7)
    + `<path class="wave w3" d="${волна(64, 5)}"/>`
    + `<g class="ship"><path class="rig" d="M344 60 326 52M364 62V20M384 62V14M403 62V24M326 52 364 20 384 14 403 24 416 54M344 60 364 24M403 28 384 44"/>`
    + `<path class="sail back" d="${ПАРУС(364, 23, 15, 11)}${ПАРУС(364, 37, 21, 13)}"/><path class="sail back" d="${ПАРУС(403, 27, 13, 9)}${ПАРУС(403, 39, 18, 12)}"/><path class="sail" d="${ПАРУС(384, 17, 16, 11)}${ПАРУС(384, 31, 23, 17)}"/><path class="sail" d="M328 51 360 24q-7 14-5 26-14-3-27 1Z"/>`
    + `<path class="flag" d="M384 14V7q6-2 9 0t7 0v5q-4 2-7 0t-9 0ZM364 20v-5q4-1 6 0t5 0v3q-3 2-5 1t-6 0Z"/>`
    + `<path class="hull" d="M340 57q7 3 14 3h42l5-4h17l-4 13q-2 5-8 5h-52q-9 0-12-8Z"/><path class="rail" d="M341 60q7 3 14 3h42l5-4h14M345 67h68"/><path class="port" d="M358 64h3v2h-3zM368 64h3v2h-3zM378 64h3v2h-3zM388 64h3v2h-3zM404 61.5h4v2.5h-4z"/></g>`
    + `<path class="wave w2" d="${волна(73, 6)}"/><path class="wave w1" d="${волна(82, 7)}"/></svg>`;
}
/** Вахтенный журнал: на обложке — море того часа, когда сделана последняя
 *  запись, и латунная роза ветров с иглой; ниже — разлинованная страница,
 *  графы «склянки · время · запись»; каждая запись отмечена склянками своей
 *  вахты, новый день — флажком с датой, текущая запись — печатью с якорем. */
function таймлайнЖурнал(с) {
  const строки = с.map((е, i) => {
    const б = склянки(е.время);
    const колокол = б ? `<span class="bells" aria-hidden="true">${Array.from({ length: б }, (_, k) => `<i class="${k % 2 ? 'b2' : ''}"></i>`).join('')}</span>` : '<span class="bells"></span>';
    return `<li class="${i === 0 ? 'is-now' : ''}${е.подпись ? ' is-day' : ''}">${колокол}<time data-i18n-skip>${времяЕ(е, '—')}</time><p data-i18n-skip>${applyTooltips(е.текст)}</p>`
      + (i === 0 ? `<svg class="anchor" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="2.2"/><path d="M12 7v14M7 11h10M4 15c1 4 4 6 8 6s7-2 8-6"/></svg>` : '') + `</li>`;
  }).join('');
  return `<div class="hud-v hud-tl hud-tl-log"><div class="frame">${мореЖурнала((с[0] || {}).время || (с[0] || {}).часть || '')}<header class="cover">${розаВетров()}<div class="title"><small>вахтенный журнал</small><b>записей: ${с.length}</b></div></header>`
    + `<div class="cols" aria-hidden="true"><span>склянки</span><span>время</span><span>запись</span></div><ol class="page">${строки}</ol></div></div>`;
}

// Скрипичный ключ — упрощённым контуром.
const КЛЮЧ = 'M20 62c-5 1-9-2-8-6 1-4 7-5 9-1 2 3-1 6-4 5M18 56c8-2 12-8 10-15-2-6-10-7-12-1-3 8 6 9 7 3M19 70c-2-8 1-30 3-44 1-9-1-14-4-12-4 3-2 12 3 20 6 9 7 18 1 22';
const ТЕМП = (n) => n <= 3 ? 'Adagio' : n <= 6 ? 'Andante' : n <= 9 ? 'Moderato' : 'Allegro';
/** Нотный стан: страница партитуры — заголовок, темп, ключ и размер;
 *  события — ноты, чем позже час, тем выше; соседние ноты связаны ребром
 *  и лигой, последняя — под ферматой. Под станом — сноски-«слова»,
 *  новые первыми; номера те же, что под нотами. */
function таймлайнНоты(с) {
  const до = с.slice(-12), сдвиг = с.length - до.length;
  const W = 300, x0 = 58, шаг = (W - x0 - 12) / Math.max(1, до.length);
  const точки = до.map((е, i) => { const ч = parseInt(е.время, 10); return { x: x0 + шаг * (i + .5), y: Number.isFinite(ч) ? 60 - (огр(ч, 0, 23) / 23) * 48 : 36 }; });
  const ноты = точки.map(({ x, y }, i) => {
    const вверх = y > 36;
    const штиль = вверх ? `M${ф(x + 4.2)} ${ф(y)}V${ф(y - 24)}` : `M${ф(x - 4.2)} ${ф(y)}V${ф(y + 24)}`;
    const доп = (y < 18 ? [16, 8].filter(л => л >= y - 2) : y > 54 ? [60, 68].filter(л => л <= y + 2) : []).map(л => `<path class="ledger" d="M${ф(x - 7)} ${л}h14"/>`).join('');
    return `<g class="n" style="--i:${i}">${доп}<ellipse cx="${ф(x)}" cy="${ф(y)}" rx="4.8" ry="3.5" transform="rotate(-20 ${ф(x)} ${ф(y)})"/><path class="stem" d="${штиль}"/><text class="num" x="${ф(x)}" y="86">${сдвиг + i + 1}</text></g>`;
  }).join('');
  // Рёбра — у пар соседних нот с штилями в одну сторону; лиги — над парами.
  const рёбра = точки.slice(0, -1).map((p, i) => { const q = точки[i + 1]; if ((p.y > 36) !== (q.y > 36) || i % 2) return ''; const up = p.y > 36; const y1 = up ? p.y - 24 : p.y + 24, y2 = up ? q.y - 24 : q.y + 24; const dx = up ? 4.2 : -4.2; return `<path class="beam" d="M${ф(p.x + dx)} ${ф(y1)}L${ф(q.x + dx)} ${ф(y2)}"/>`; }).join('');
  const лиги = точки.slice(0, -1).map((p, i) => i % 3 === 1 ? `<path class="slur" d="M${ф(p.x)} ${ф(Math.min(p.y, точки[i + 1].y) - 9)}Q${ф((p.x + точки[i + 1].x) / 2)} ${ф(Math.min(p.y, точки[i + 1].y) - 17)} ${ф(точки[i + 1].x)} ${ф(Math.min(p.y, точки[i + 1].y) - 9)}"/>` : '').join('');
  const п = точки[точки.length - 1];
  const фермата = п ? `<path class="fermata" d="M${ф(п.x - 6)} ${ф(Math.min(п.y, 20) - 8)}a6 6 0 0 1 12 0"/><circle class="fermata-dot" cx="${ф(п.x)}" cy="${ф(Math.min(п.y, 20) - 9)}" r="1.1"/>` : '';
  const такты = до.map((_, i) => i && i % 4 === 0 ? `<path class="bar" d="M${ф(x0 + шаг * i)} 20V52"/>` : '').join('');
  return `<div class="hud-v hud-tl hud-tl-staff"><header class="opus"><b>Opus · <span>день</span></b><i>${ТЕМП(с.length)}</i></header><svg class="hud-tl-st-svg" viewBox="0 0 ${W} 92" aria-hidden="true">`
    + [20, 28, 36, 44, 52].map(y => `<path class="line" d="M6 ${y}H${W - 4}"/>`).join('') + `<path class="clef" d="${КЛЮЧ}"/><text class="meter" x="38" y="34">4</text><text class="meter" x="38" y="50">4</text>${такты}<path class="end" d="M${W - 7} 20V52M${W - 11} 20V52"/>`
    + `<rect class="play" x="${x0}" y="14" width="2" height="44"/>${рёбра}${лиги}${ноты}${фермата}</svg>`
    + `<ol class="hud-tl-st-list">` + с.map((е, i) => `<li class="${i < сдвиг ? 'is-early' : ''}"><sup class="no">${i + 1}</sup><time data-i18n-skip>${времяЕ(е)}</time><p data-i18n-skip>${applyTooltips(е.текст)}</p></li>`).reverse().join('') + `</ol></div>`;
}

const ЗВУКИ = ['БАМ!', 'ХЛОП!', 'ДЗЫНЬ!', 'ВЖУХ!', 'ТУК-ТУК', 'БУМ!'];
/** Раскадровка: страница комикса — заголовок главы, кадры с толстой рамкой
 *  и растровой заливкой своего цвета; время — в плашке рассказчика, текст —
 *  в облачке с хвостиком; в паре кадров — звук; новый кадр — первым, с линиями
 *  движения и пометкой «продолжение следует». */
function таймлайнКадры(с) {
  const r = сид(с.map(x => x.время).join(''));
  return `<div class="hud-v hud-tl hud-tl-board"><header class="chapter"><b>Глава: <span>этот день</span></b><small>кадров: ${с.length}</small></header><div class="strip">`
    + с.map((е, i) => { const звук = i % 3 === 1 ? `<i class="sfx" style="--r:${ф(-12 + r() * 24)}deg" aria-hidden="true">${ЗВУКИ[i % ЗВУКИ.length]}</i>` : '';
      return `<figure class="hud-tl-bd-panel s${i % 4} h${i % 5}${i === с.length - 1 ? ' is-now' : ''}"><span class="no">${i + 1}</span>${е.время || е.дата ? `<span class="cap" data-i18n-skip>${времяЕ(е)}</span>` : ''}${звук}`
        + `<p class="bubble" data-i18n-skip>${applyTooltips(е.текст)}</p>${i === с.length - 1 ? '<small class="tbc">продолжение следует…</small>' : ''}</figure>`; }).reverse().join('') + `</div></div>`;
}

const срокСлов = (м) => { const ч = Math.floor(м / 60), мин = м % 60; return ч && мин ? `${ч} ч ${мин} мин` : ч ? `${ч} ч` : `${мин} мин`; };
/** Линейка: день, измеренный рулеткой. Сверху — линейка суток 0–24 с ночью
 *  и отмеренным отрезком. Ниже — вытянутая лента, новое сверху: события на ней стоят
 *  плашками времени, между ними — деления по четверти часа (часовые
 *  длиннее), и рядом подписано, сколько прошло; долгий промежуток показан
 *  разрывом. Внизу корпус рулетки с длиной всего дня. Нажатие на событие
 *  ставит на него ноль — у остальных видно, на сколько они раньше или позже
 *  (действиеЛинейки, events.js). Без времени — засечек нет. */
function таймлайнЛинейка(с) {
  const минуты = (вр) => { const м = /(\d{1,2}):(\d{2})/.exec(вр || ''); return м ? (+м[1] % 24) * 60 + +м[2] : null; };
  // Полночь и даты уже учтены (day-order.js → календарь).
  const строки = с.map((е, i) => ({ ...е, i, м: е.абс, час: минуты(е.время) }));
  const мерные = строки.filter(е => е.м !== null);
  const засечки = мерные.map(е => `<i class="mk" style="left:${ф(е.час / 14.4)}%;--i:${е.i}" data-tr="${е.i}"></i>`).join('');
  const первая = мерные[0], последняя = мерные[мерные.length - 1];
  const всего = мерные.length > 1 ? последняя.м - первая.м : 0;
  const отрезок = всего > 0 && всего < 1440 ? (последняя.час >= первая.час ? [[первая.час, последняя.час]] : [[первая.час, 1440], [0, последняя.час]])
    .map(([а, б]) => `<i class="run" style="left:${ф(а / 14.4)}%;width:${ф((б - а) / 14.4)}%"></i>`).join('') : '';
  const промежуток = (е, к) => {
    const пр = строки[к - 1], д = пр && пр.м !== null && е.м !== null ? е.м - пр.м : 0;
    if (д <= 0) return '';
    const долго = д > 180, деления = долго ? 12 : Math.max(1, Math.round(д / 15));
    return `<span class="gap${долго ? ' is-cut' : ''}" style="--q:${деления};--h:${(е.час % 60 / 15).toFixed(2)}"><i class="ticks" aria-hidden="true"></i><small>${срокСлов(д)}</small></span>`;
  };
  return `<div class="hud-v hud-tl hud-tl-ruler"><div class="day" aria-hidden="true"><div class="scale">${отрезок}${засечки}</div><div class="nums"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>`
    + (мерные.length > 1 ? '<p class="hint">Нажмите на событие — отсчёт пойдёт от него</p>' : '')
    + `<ol>${строки.map((е, к) => `<li style="--i:${е.i}" data-tr="${е.i}"${е.м !== null && мерные.length > 1 ? ` data-m="${е.м}" role="button" tabindex="0" aria-pressed="false"` : ''}><time data-i18n-skip>${времяЕ(е, '—')}</time>`
      + `<div class="ev"><small class="rel" hidden></small><p data-i18n-skip>${applyTooltips(е.текст)}</p></div>${промежуток(е, к)}</li>`).reverse().join('')}</ol>`
    + (всего > 0 ? `<div class="case"><i aria-hidden="true"></i><span><small>от первого до последнего</small><b>${срокСлов(всего)}</b></span></div>` : '') + `</div>`;
}
/** Нажатие на событие линейки: отсчёт от него, второе нажатие — обратно. */
export function действиеЛинейки(e) {
  const li = e.target && e.target.closest && e.target.closest('.hud-tl-ruler li[data-m]');
  if (!li || e.target.closest('a, button, .hud-tooltip')) return false;
  if (e.type === 'keydown') e.preventDefault();
  const вид = li.closest('.hud-tl-ruler'), ноль = li.getAttribute('aria-pressed') !== 'true', от = Number(li.dataset.m);
  вид.classList.toggle('is-zeroed', ноль);
  for (const с of вид.querySelectorAll('li[data-tr], .mk')) {
    const я = с.dataset.tr === li.dataset.tr;
    с.classList.toggle('is-zero', ноль && я);
    if (!с.dataset.m) continue;
    с.setAttribute('aria-pressed', String(ноль && я));
    const rel = с.querySelector('.rel'), д = Number(с.dataset.m) - от;
    rel.hidden = !ноль;
    const срок = document.createElement('span');
    срок.textContent = я ? 'отсчёт отсюда' : д === 0 ? 'в ту же минуту' : срокСлов(Math.abs(д));
    rel.replaceChildren(...(ноль ? [я || д === 0 ? '' : д > 0 ? '+' : '−', срок] : []));
  }
  return true;
}

// список — от свежих к старым (carryover.js → новыеСверху), и так же идут
// записи в каждом виде. Номера, промежутки и ноты считаются по порядку суток —
// для этого стану, раскадровке и линейке события отдаются старыми вперёд.
export function видТаймлайна(список, вид) {
  const с = разобратьСобытия(список);
  if (!с.length) return '';
  const сутки = скольких([...с].reverse()), поСуткам = () => сутки;
  if (вид === 'log') return таймлайнЖурнал(с);
  if (вид === 'staff') return таймлайнНоты(поСуткам());
  if (вид === 'board') return таймлайнКадры(поСуткам());
  if (вид === 'ruler') return таймлайнЛинейка(поСуткам());
  return '';
}

// ============================================================================
// ЭМОЦИИ — люди [{ имя, сейчас, история: [строки «08:35 настроение»] }], история —
// от старых к новым; виды показывают новое первым.
// Цвет настроения — тот же, что у темы листа дневника (--dm у .hud-diary-mood-*).
// ============================================================================

const настроение = (текст) => normalizeDiaryMood(String(текст || ''));
function человекЭмоций(ч) {
  const история = скольких(разобратьСобытия(ч.история).map(е => ({ дата: е.дата, время: е.время || е.часть, текст: е.голый }))).map(е => ({ ...е, ключ: настроение(е.текст) })).reverse();
  return { имя: ч.имя, сейчас: String(ч.сейчас || '').trim(), ключ: настроение(ч.сейчас || (история[0] || {}).текст), история };
}
const строкиЭмоций = (история, класс) => `<ol class="${класс}">` + история.map(е => `<li class="hud-diary-mood-${е.ключ}"><i class="chip" aria-hidden="true"></i>`
  + (е.время || е.дата ? `<time data-i18n-skip>${времяЕ(е)}</time>` : '') + `<p data-i18n-skip>${э(е.текст)}</p></li>`).join('') + `</ol>`;

let счётРисунков = 0;
const свойId = (п) => `hud-${п}-${(++счётРисунков).toString(36)}`;
/** Витраж: стрельчатое окно собора. Арка сложена из клинчатых камней с
 *  замковым, по бокам башенки с крестоцветами; в центре окно-роза — каждое
 *  настроение дня своим лепестком, нынешнее в середине; ниже три ланцета с
 *  ромбами свинца: нынешнее и два прошлых. По розе ходит свет, на пол падают
 *  цветные лучи, на подоконнике горят свечи. Рядом — те же стёкла строками. */
function эмоцииВитраж(люди) {
  const безье = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  // Клинья свода: между наружной и внутренней дугой, левая половина и её отражение.
  const снаружи = (t) => [безье(4, 4, 28, 60, t), безье(72, 36, 10, 2, t)], внутри = (t) => [безье(14, 14, 33, 60, t), безье(73, 44, 21, 13, t)];
  const свод = Array.from({ length: 6 }, (_, k) => {
    const т = [снаружи(k / 6.4), снаружи((k + 1) / 6.4), внутри((k + 1) / 6.4), внутри(k / 6.4)];
    const путь = (зеркало) => 'M' + т.map(([x, y]) => ф(зеркало ? 120 - x : x) + ' ' + ф(y)).join('L') + 'Z';
    return `<path class="block b${k % 2}" d="${путь(false)}${путь(true)}"/>`;
  }).join('') + Array.from({ length: 6 }, (_, k) => `<path class="block b${(k + 1) % 2}" d="M4 ${ф(72 + k * 15)}h10v15H4zM106 ${ф(72 + k * 15)}h10v15h-10z"/>`).join('');
  return `<div class="hud-v hud-em hud-em-glass">` + люди.map(ч => {
    const стёкла = ч.история.slice(0, 12), n = Math.max(6, стёкла.length), CX = 60, CY = 66, id = свойId('gl');
    const м = (е) => е ? 'hud-diary-mood-' + е.ключ : 'is-clear';
    const т = (r, a) => ф(CX + Math.cos(a) * r) + ' ' + ф(CY + Math.sin(a) * r), угол = (i) => (i / n) * Math.PI * 2 - Math.PI / 2;
    // Лепесток розы: от сердцевины до стрельчатой вершины; между вершинами — круглое стёклышко.
    const лепестки = Array.from({ length: n }, (_, i) => { const a1 = угол(i), a2 = угол(i + 1), с = (a1 + a2) / 2, ш = (a2 - a1) * .12;
      return `<path class="g ${м(стёкла[i])}" d="M${т(17, a1)}L${т(27, a1)}Q${т(36, a1 + ш)} ${т(39, с)}Q${т(36, a2 - ш)} ${т(27, a2)}L${т(17, a2)}A17 17 0 0 0 ${т(17, a1)}Z"/><path class="vein" d="M${т(20, с)}L${т(34, с)}"/>`; }).join('');
    const глазки = Array.from({ length: n }, (_, i) => { const a = угол(i); return `<circle class="g eye ${м(стёкла[i])}" cx="${ф(CX + Math.cos(a) * 37)}" cy="${ф(CY + Math.sin(a) * 37)}" r="${n > 9 ? 2.6 : 3.4}"/>`; }).join('');
    const ланцет = (x, верх, е) => `<path class="g ${м(е)}" d="M${x - 9} 158V${верх + 14}q1-9 9-14 8 5 9 14V158Z"/><path class="quarry" d="M${x - 9} ${верх + 14}l18 14M${x - 9} ${верх + 28}l18 14M${x + 9} ${верх + 14}l-18 14M${x + 9} ${верх + 28}l-18 14"/>`;
    const башня = (x) => `<path class="block b0" d="M${x - 5} 162V64h10v98z"/><path class="block b1" d="M${x - 6} 118h12v5h-12zM${x - 6} 64h12v5h-12zM${x - 5} 64 ${x} 38 ${x + 5} 64z"/><path class="slit" d="M${x - 1.5} 92v-9q1.5-4 3 0v9zM${x - 1.5} 148v-9q1.5-4 3 0v9z"/><path class="finial" d="M${x} 38v-7M${x - 3} 34h6"/>`;
    const свеча = (x, h) => `<path class="wax" d="M${x - 2.5} 162v-${h}q2.5-2 5 0v${h}z"/><g class="flame"><path class="f1" d="M${x} ${162 - h - 11}q4.5 6 0 10-4.5-4 0-10Z"/><path class="f2" d="M${x} ${162 - h - 6}q2 3 0 5-2-2 0-5Z"/></g>`;
    const луч = (x, е, i) => `<path class="ray ${м(е)}" style="--i:${i}" d="M${x - 8} 171h16l${ф((x + 8 - 60) * .5)} 20h-${ф(16 + 8)}z"/>`;
    const сейчас = { ключ: ч.ключ };
    return `<section class="hud-em-gl-win${первое(ч.имя).length > 7 ? ' is-long' : ''} hud-diary-mood-${ч.ключ}"><div class="arch"><svg class="rose" viewBox="-12 -16 144 208" aria-hidden="true">`
      + `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
      + `<circle class="halo" cx="${CX}" cy="${CY}" r="62"/>${луч(38, стёкла[1] || сейчас, 0)}${луч(60, сейчас, 1)}${луч(82, стёкла[2] || стёкла[0] || сейчас, 2)}`
      + башня(-2) + башня(122)
      + `<path class="finial" d="M60-13V2M55-8h10M60-1q-5 0-6 4h12q-1-4-6-4Z"/>`
      + `<path class="stone-in" d="M14 162V73C14 44 33 21 60 13c27 8 46 31 46 60v89Z"/>${свод}<path class="key" d="M54 .5h12l-2.5 15h-7z"/>`
      + `<path class="lead" d="M14 162V73C14 44 33 21 60 13c27 8 46 31 46 60v89"/>`
      + `<g class="trefoil"><circle class="g eye ${м(стёкла[2])}" cx="24" cy="106" r="5"/><circle class="g eye ${м(стёкла[1])}" cx="96" cy="106" r="5"/></g>`
      + `<circle class="bed" cx="${CX}" cy="${CY}" r="42"/>${лепестки}${глазки}<circle class="g hud-diary-mood-${ч.ключ}" cx="${CX}" cy="${CY}" r="16"/>`
      + `<path class="star" d="M60 53l3 8.5 9-1.5-6 7 6 7-9-1.5-3 8.5-3-8.5-9 1.5 6-7-6-7 9 1.5Z"/><circle class="lead" cx="${CX}" cy="${CY}" r="16"/><circle class="lead" cx="${CX}" cy="${CY}" r="42"/>`
      + ланцет(38, 116, стёкла[1] || сейчас) + ланцет(60, 111, сейчас) + ланцет(82, 116, стёкла[2] || стёкла[0] || сейчас)
      + `<circle cx="${CX}" cy="${CY}" r="42" fill="url(#${id})"/><ellipse cx="60" cy="134" rx="34" ry="28" fill="url(#${id})" fill-opacity=".55"/><path class="gleam" d="M30 52Q36 36 52 30M33 60Q35 54 37 50M32 126v18M54 122v22M76 126v18"/>`
      + `<circle class="light" cx="${CX}" cy="${CY}" r="29"/>`
      + `<path class="block b0" d="M-8 162h136v5H-8z"/><path class="block b1" d="M-11 167h142v5H-11z"/>${свеча(9, 9)}${свеча(17, 5)}${свеча(111, 8)}</svg></div>`
      + `<header class="hud-diary-mood-${ч.ключ}"><b data-i18n-skip>${э(первое(ч.имя))}</b>${ч.сейчас ? `<span data-i18n-skip>${э(ч.сейчас)}</span>` : ''}</header>`
      + строкиЭмоций(ч.история, 'hud-em-gl-list') + `</section>`;
  }).join('') + `</div>`;
}

/** Палитра: мастерская художника. Толстая деревянная палитра с прожилками и
 *  лаком, отверстие под палец; краски дня лежат пастозными завитками, каждая
 *  тянется к середине, где они смешиваются в нынешнюю; рядом банка с кистями,
 *  обмакнутыми в последние настроения, и мастихин с краской. Ниже — тюбики,
 *  из которых выдавлена краска: время и слова настроения — на её мазке. */
function эмоцииПалитра(люди) {
  const МЕСТА = [[30, 38], [49, 23], [72, 18], [95, 21], [115, 33], [122, 54], [108, 73], [24, 60]];
  return `<div class="hud-v hud-em hud-em-palette">` + люди.map(ч => {
    const мазки = ч.история.slice(0, 8), r = сид(ч.имя), id = свойId('pl');
    const краска = (i) => 'hud-diary-mood-' + ((мазки[i] || мазки[0] || {}).ключ || ч.ключ);
    const подтёки = мазки.map((е, i) => { const [x, y] = МЕСТА[i], mx = x + (74 - x) * .62, my = y + (50 - y) * .62; return `<path class="smear hud-diary-mood-${е.ключ}" d="M${x} ${y}Q${ф((x + mx) / 2 + 4)} ${ф((y + my) / 2 - 4)} ${ф(mx)} ${ф(my)}"/>`; }).join('');
    const капли = мазки.map((е, i) => {
      const [x, y] = МЕСТА[i], поворот = Math.round(r() * 90 - 45);
      return `<g class="dollop hud-diary-mood-${е.ключ}" transform="translate(${x} ${y}) rotate(${поворот})"><path class="under" d="M-10 2q-2-8 5-10 7-4 12 1 6 4 3 10 1 6-7 6-8 3-11-1-3-2-2-6Z"/><path class="paint" d="M-9 0q-1-8 6-9 7-3 11 2 5 4 2 9 0 5-7 5-7 2-10-2-3-1-2-5Z"/><path class="swirl" d="M5 1q-1 4-6 3-5-2-3-6 3-4 7-2 3 2 1 4-2 2-4 0"/><path class="gloss" d="M-5-5q3-3 7-2-4 0-5 3-2 1-2-1Z"/></g>`;
    }).join('');
    const кисть = (x1, y1, x2, y2, кл, w) => { const п = 2 + w / 2; return `<path class="stick" d="M${x1} ${y1}L${x2} ${y2}"/><g transform="translate(${x2} ${y2}) rotate(${ф(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI + 90)})"><path class="ferrule" d="M-2 1h4l${w / 2}-7h-${4 + w}z"/><path class="hair ${кл}" d="M-${п}-6h${4 + w}q1.5-6-${п}-13-${п + 1.5} 7-${п} 13Z"/></g>`; };
    return `<section class="hud-em-pl-card hud-diary-mood-${ч.ключ}"><svg class="board" viewBox="0 0 176 114" aria-hidden="true">`
      + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dcae74"/><stop offset=".5" stop-color="#b98149"/><stop offset="1" stop-color="#875632"/></linearGradient></defs>`
      + `<ellipse class="shadow" cx="76" cy="103" rx="66" ry="7"/>`
      + `<path class="rim" d="M74 9C120 9 144 31 142 55c-2 21-22 21-30 31-8 11-24 13-40 11C34 95 6 81 6 55 6 27 34 9 74 9Z"/>`
      + `<path class="wood" fill="url(#${id})" d="M74 5C120 5 144 27 142 51c-2 21-22 21-30 31-8 11-24 13-40 11C34 91 6 77 6 51 6 23 34 5 74 5Z"/>`
      + `<path class="grain" d="M17 38c24-12 58-15 116-5M10 50c34 4 74 3 131-3M14 62c30 6 60 6 116-1M30 78c22 6 46 6 76-1M40 15c20-4 46-5 74 3M50 86c12 3 28 3 44-1"/><path class="grain" d="M112 60q8-3 14 0-4 5-14 0ZM116 60q4-1 7 0"/>`
      + `<path class="edge" d="M12 44C16 22 42 9 74 9c36 0 60 15 64 34"/>`
      + `<path class="hole" d="M32 77q-1-8 10-8 11 1 10 8-1 7-10 7-9-1-10-7Z"/><path class="hole-rim" d="M33 75q1-6 9-6 10 0 10 7"/>`
      + подтёки
      + `<g class="mix"><path class="hud-diary-mood-${ч.ключ}" d="M58 52q0-9 14-9 17-1 18 7 2 9-13 10-18 1-19-8Z"/><path class="streak ${краска(0)}" d="M63 50q8-6 20-2"/><path class="streak ${краска(1)}" d="M64 55q11 3 21-2"/><path class="streak lit" d="M70 52q6-2 10 0"/></g>`
      + капли
      + `<g class="knife"><path class="handle" d="M46 104 60 95"/><path class="ferrule" d="M58 94l3 4 6-4-3-3z"/><path class="blade" d="M63 92 96 70q6-2 6 2L68 96z"/><path class="dab ${краска(0)}" d="M88 76q8-8 14-6 3 3-4 7-6 4-9 4-3-2-1-5Z"/></g>`
      + `<g class="jar">${кисть(157, 74, 149, 26, краска(0), 1)}${кисть(161, 74, 162, 18, 'hud-diary-mood-' + ч.ключ, 2.5)}${кисть(165, 74, 172, 32, краска(1), 0)}`
      + `<path class="jar-glass" d="M149 64h24l-1.5 36q0 6-6 6h-9q-6 0-6-6Z"/><path class="water" d="M150 80q6 2 11 0t11 0l-1 20q0 5-5 5h-10q-5 0-5-5Z"/><path class="cloud" d="M155 88q4-5 8 0 5 2 1 6-6 4-9 0-3-3 0-6Z"/><ellipse class="jar-lip" cx="161" cy="64" rx="12" ry="2.500"/><path class="jar-shine" d="M153 69l1 28"/></g></svg>`
      + `<header class="hud-diary-mood-${ч.ключ}"><b data-i18n-skip>${э(первое(ч.имя))}</b>${ч.сейчас ? `<span data-i18n-skip>${э(ч.сейчас)}</span>` : ''}</header>`
      + `<ol class="hud-em-pl-list">` + ч.история.map(е => `<li class="hud-diary-mood-${е.ключ}"><svg class="tube" viewBox="0 0 52 18" aria-hidden="true"><path class="crimp" d="M1 2h5v14H1z"/><path class="crimp-lines" d="M2 4.5h3M2 7h3M2 9.5h3M2 12h3"/><path class="body" d="M6 2q14 2 24 1l5 4v4l-5 4q-10-1-24 1z"/><path class="label" d="M11 2.6q8 .9 13 .7v11.4q-6-.2-13 .7z"/><path class="tag" d="M13.5 7h8M13.5 10h5"/><path class="shine" d="M7 4.5q12 1.7 23 .7"/><path class="cap" d="M35 6h4v6h-4z"/><path class="worm" d="M39 7q4-2 6 0 5 0 4 4 2 4-3 4-5 1-5-3-2 0-2-1Z"/><path class="worm-lit" d="M41 8.5q3-1 4 1"/></svg>`
        + `<time data-i18n-skip>${е.время || е.дата ? времяЕ(е) : ''}</time>` + `<p class="stroke" data-i18n-skip>${э(е.текст)}</p></li>`).join('') + `</ol></section>`;
  }).join('') + `</div>`;
}

/** Выкраски: веер образцов на заклёпке — карточка-плашка краски, марка
 *  «TOS COLOR», код оттенка, время и слова; нынешнее — большой карточкой. */
function эмоцииВыкраски(люди) {
  const код = (s) => { const h = hudHashSeed(String(s)) >>> 0; return `${11 + h % 9}-${String(1000 + h % 9000)} ${['TCX', 'TPG', 'C'][h % 3]}`; };
  return `<div class="hud-v hud-em hud-em-swatch">` + люди.map(ч => `<section class="hud-em-sw-set"><header><i class="rivet" aria-hidden="true"></i><b data-i18n-skip>${э(первое(ч.имя))}</b><small>TOS color guide</small></header>`
    + (ч.сейчас ? `<div class="sw is-now hud-diary-mood-${ч.ключ}"><i class="col" aria-hidden="true"><small>сейчас</small></i><div class="lbl"><em>TOS COLOR</em><b data-i18n-skip>${код(ч.ключ + ч.имя)}</b><p data-i18n-skip>${э(ч.сейчас)}</p></div></div>` : '')
    + `<div class="fan">` + ч.история.map((е, i) => `<div class="sw hud-diary-mood-${е.ключ}" style="--r:${ф((i % 2 ? 1 : -1) * (1 + (i % 3) * .5))}deg;--i:${i}"><i class="col" aria-hidden="true"></i><div class="lbl"><em>TOS COLOR</em><b data-i18n-skip>${код(е.текст)}</b>${е.время || е.дата ? `<time data-i18n-skip>${времяЕ(е)}</time>` : ''}<p data-i18n-skip>${э(е.текст)}</p></div></div>`).join('')
    + `</div></section>`).join('') + `</div>`;
}

/** Градиент: у каждого — полоса, перетекающая цветами настроений дня от
 *  нового слева к давним справа, и слово «сейчас». По полосе идёт мягкая волна, на ней поплавками
 *  стоят сами настроения — каждое над своим цветом, нынешнее крупнее; под
 *  полосой — отметки времени с настроением. */
// Два периода по 60 точек: сдвиг на период — и волна сходится сама с собой.
const ВОЛНА_ГРАД = (y, a) => `M0 ${y}` + `q15 ${-a} 30 0t30 0`.repeat(8);
function эмоцииГрадиент(люди) {
  return `<div class="hud-v hud-em hud-em-grad">` + люди.map(ч => {
    const шаги = ч.история.length ? ч.история : [{ ключ: ч.ключ, текст: ч.сейчас, время: '' }];
    const n = шаги.length;
    // Цвет каждого шага — свой --dm с класса настроения (.hud-diary-mood-*).
    const место = (i) => (n > 1 ? i / (n - 1) : .5).toFixed(3);
    const точки = шаги.map((е, i) => `<i class="hud-diary-mood-${е.ключ}" style="--x:${место(i)}"></i>`).join('')
      + `<svg class="waves" viewBox="0 0 480 28" preserveAspectRatio="none"><path class="back" d="${ВОЛНА_ГРАД(12, 7)}V0H0Z"/><path class="front" d="${ВОЛНА_ГРАД(15, 9)}V0H0Z"/></svg>`
      + шаги.map((е, i) => `<b class="hud-diary-mood-${е.ключ}${i === 0 ? ' is-last' : ''}" style="--x:${место(i)};--i:${i}"></b>`).join('');
    return `<section><header><b data-i18n-skip>${э(первое(ч.имя))}</b>${ч.сейчас ? `<span class="now hud-diary-mood-${ч.ключ}" data-i18n-skip>${э(ч.сейчас)}</span>` : ''}</header>`
      + `<div class="band" style="--n:${n}" aria-hidden="true">${точки}</div>`
      + `<ol>${шаги.filter(е => е.текст).map(е => `<li class="hud-diary-mood-${е.ключ}">${е.время || е.дата ? `<time data-i18n-skip>${времяЕ(е)}</time>` : ''}<span data-i18n-skip>${э(е.текст)}</span></li>`).join('')}</ol></section>`;
  }).join('') + `</div>`;
}

export function видЭмоций(люди, вид) {
  const лю = (Array.isArray(люди) ? люди : []).filter(ч => ч && (ч.сейчас || (Array.isArray(ч.история) && ч.история.length))).map(человекЭмоций);
  if (!лю.length) return '';
  if (вид === 'glass') return эмоцииВитраж(лю);
  if (вид === 'palette') return эмоцииПалитра(лю);
  if (вид === 'swatch') return эмоцииВыкраски(лю);
  if (вид === 'grad') return эмоцииГрадиент(лю);
  return '';
}

// ============================================================================
// ОТНОШЕНИЯ — строка «Имя: как; Имя: как» (поле Rl)
// ============================================================================

// Тип связи (relations-graph.js) → семья цвета и формы.
const ГРУППА = {
  love: 'love', forbidden: 'love', jealous: 'love', family: 'family', parent: 'family', child: 'family', sibling: 'family',
  friend: 'friend', group: 'friend', accomplice: 'friend', mentor: 'mentor', student: 'mentor', hostile: 'hostile',
  fear: 'fear', suspicious: 'fear', boss: 'power', subordinate: 'power', debt: 'debt', neutral: 'plain', other: 'plain',
};
export const группаСвязи = (тип) => ГРУППА[тип] || 'plain';
// «Конрад Вайс: старший близнец» в карточке Феликса Орлова — близнец, но не его.
// Та же защита, что у графа (family-tree.js, ложныеБлизнецы), по одной карточке:
// фамилии разные или «близнецов» двое и больше. «Брат-близнец», «его близнец» — свой.
const БЛИЗНЕЦ = /близн|(?<![\p{L}])twins?(?![\p{L}])/iu, СВОЙ_БЛИЗНЕЦ = /(?:брат|сестр\p{L}*)[-\s]близн|^\s*(?:мой|моя|моё|его|е[её]|свой|своя|my|his|her)\s|twin\s+(?:brother|sister)/iu;
function чужойБлизнец(rel, target, чья, всего) {
  const голова = короткаяПодпись(rel);
  if (!БЛИЗНЕЦ.test(голова) || СВОЙ_БЛИЗНЕЦ.test(голова)) return false;
  if (всего > 1) return true;
  const фамилия = (и) => { const ч = имя(и).split(/\s+/).filter(x => /^\p{Lu}/u.test(x)); return ч.length > 1 ? ч[ч.length - 1].toLowerCase() : ''; };
  const а = фамилия(target), б = фамилия(чья);
  return !!а && !!б && /[а-яё]/.test(а) === /[а-яё]/.test(б) && а.slice(0, 4) !== б.slice(0, 4);
}
function связиИз(значение, чья = '') {
  const список = parseRelationList(значение);
  const близнецов = список.filter(x => БЛИЗНЕЦ.test(короткаяПодпись(x.rel)) && !СВОЙ_БЛИЗНЕЦ.test(короткаяПодпись(x.rel))).length;
  return список.map(({ target, rel }) => { const тип = classifyRelationVisual(чужойБлизнец(rel, target, чья, близнецов) ? безБлизнеца(rel) : rel, target, чья); return { кто: target.replace(/\s*\([^()]*\)\s*$/, '').trim() || target, что: rel, тип, группа: группаСвязи(тип), метка: relationVisualMeta(тип).label }; });
}

// Формы медальонов: сердце у любви, овал у семьи, круг у дружбы, шестигранник
// у наставничества, расколотый овал у вражды, щит у власти, монета у долга.
const ОВАЛ = 'M40 22c17 0 28 14 28 32S57 86 40 86 12 72 12 54s11-32 28-32Z';
const МЕДАЛЬОН = {
  love: 'M40 86C18 70 8 56 8 42a16 16 0 0 1 32-6 16 16 0 0 1 32 6c0 14-10 28-32 44Z', family: ОВАЛ, friend: 'M40 24a30 30 0 1 1 0 60 30 30 0 0 1 0-60Z',
  mentor: 'M40 22 68 38v32L40 86 12 70V38Z', hostile: ОВАЛ, fear: ОВАЛ, power: 'M40 22 66 30v24c0 16-12 26-26 32-14-6-26-16-26-32V30Z',
  debt: 'M40 24a30 30 0 1 1 0 60 30 30 0 0 1 0-60Z', plain: ОВАЛ,
};
/** Медальоны: шкатулка с бархатом, по верху — цепочка, на ней медальоны;
 *  металл и форма — по типу связи (розовое золото сердцем, серебро овалом,
 *  чернёное железо с трещиной…), по ободку — скань, внутри портрет, ниже —
 *  гравированная табличка: кто он для героя. */
function отношенияМедальоны(связи) {
  return `<div class="hud-v hud-rl hud-rl-locket"><i class="chain" aria-hidden="true"></i>` + связи.map((с, i) => `<figure class="hud-rl-lk g-${с.группа}" style="--d:${ф(i * .7)}s">`
    + `<div class="hang"><svg class="body" viewBox="0 0 80 92" aria-hidden="true"><circle class="loop" cx="40" cy="7" r="5"/><path class="bail" d="M36 12h8l-1 9h-6z"/>`
    + `<path class="shape" d="${МЕДАЛЬОН[с.группа]}"/><path class="filigree" d="${МЕДАЛЬОН[с.группа]}" transform="translate(40 54) scale(.86) translate(-40 -54)"/><path class="rim" d="${МЕДАЛЬОН[с.группа]}"/>`
    + (с.группа === 'hostile' ? '<path class="crack" d="M40 24l-4 14 6 8-5 12 4 10-3 14"/>' : '') + (с.группа === 'debt' ? '<circle class="mint" cx="40" cy="54" r="24"/>' : '')
    + `<path class="glint" d="M22 42c4-9 11-13 19-14"/></svg><span class="ph">${лицо(с.кто)}</span></div>`
    + `<figcaption><b data-i18n-skip title="${э(имя(с.кто))}">${э(первое(с.кто))}</b>${с.тип === 'other' ? '' : `<small>${э(с.метка)}</small>`}<p data-i18n-skip${String(с.что || '').length > 60 ? ' data-rl-more role="button" tabindex="0" aria-expanded="false"' : ''} title="${э(с.что)}">${э(с.что)}</p></figcaption></figure>`).join('') + `</div>`;
}

/** Записная книжка: кожаная обложка с резинкой и скрепкой, разделы по
 *  буквам с вырезными цветными вкладками на краю; у каждой записи — штамп
 *  типа связи и пометка от руки. */
// Игрок — первым, своей буквой впереди остальных (в остальном — по алфавиту).
function отношенияКнижка(связи) {
  const игрок = getSafeUserName();
  const свой = (кто) => (игрок && namesLikelySame(имя(кто), игрок) ? 1 : 0);
  const буква = (s) => (имя(s).match(/\p{L}/u) || ['#'])[0].toUpperCase();
  const поБуквам = new Map();
  связи.slice().sort((а, б) => свой(б.кто) - свой(а.кто) || имя(а.кто).localeCompare(имя(б.кто), 'ru')).forEach(с => { const б = буква(с.кто); if (!поБуквам.has(б)) поБуквам.set(б, []); поБуквам.get(б).push(с); });
  return `<div class="hud-v hud-rl hud-rl-book"><i class="band" aria-hidden="true"></i><i class="clip" aria-hidden="true"></i><div class="pages">`
    + [...поБуквам].map(([б, список]) => `<section data-l="${э(б)}">` + список.map(с => `<div class="entry g-${с.группа}">${лицо(с.кто)}<b data-i18n-skip>${э(имя(с.кто))}</b>${с.тип === 'other' ? '' : `<span class="tag">${э(с.метка)}</span>`}<p data-i18n-skip>${э(с.что)}</p></div>`).join('') + `</section>`).join('')
    + `</div><nav class="tabs" aria-hidden="true">${[...поБуквам.keys()].map((б, i) => `<i style="--i:${i}">${э(б)}</i>`).join('')}</nav></div>`;
}

/** Плющ: деревянная шпалера — стойка и рейка под каждым человеком. По стойке
 *  вьётся общий ствол, от него вдоль рейки тянется побег. Каким он вырос — по
 *  роду связи (render/vid-ties.js): любовь цветёт, семья в ягодах, дружба в
 *  звёздочках, вражда высохла до шипов, страх поник, долг наполовину облетел. */
function отношенияПлющ(связи) {
  const запас = запасные(связи.map(с => с.кто + с.что), 4);
  return `<div class="hud-v hud-rl hud-rl-ivy"><ol>` + связи.map((с, i) => `<li class="g-${с.группа} k-${с.тип}" style="--i:${i}">${стволПлюща(с.кто, i)}`
    + `<div class="txt"><span class="hd"><b data-i18n-skip title="${э(имя(с.кто))}">${э(первое(с.кто))}</b>${с.тип === 'other' ? '' : `<small>${э(с.метка)}</small>`}</span><p data-i18n-skip>${э(с.что)}</p></div>${побегПлюща(с.тип, с.кто + с.что, запас[i])}</li>`).join('') + `</ol></div>`;
}

/** Оглавление: страница содержания из книги. Люди собраны в части по роду
 *  связи (римская цифра и название), «Имя ……… кто он» — с отточием, на полях —
 *  ленточка-закладка цвета связи. Нажатие вытягивает ленточку: строка
 *  пояснения раскрывается целиком, рядом — портрет. */
const РИМСКИЕ = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
function отношенияОглавление(связи) {
  const части = new Map();
  связи.forEach(с => { if (!части.has(с.группа)) части.set(с.группа, []); части.get(с.группа).push(с); });
  return `<div class="hud-v hud-rl hud-rl-toc"><div class="page${связи.length > 2 && части.size > 1 ? ' is-spread' : ''}"><div class="parts">` + [...части].map(([г, люди], i) => `<section class="g-${г}"><h4><i aria-hidden="true">${РИМСКИЕ[i] || i + 1}</i><span>${ГРУППЫ_ПОДПИСИ[г]}</span></h4><ol>`
    + люди.map(с => {
      const строка = `<i class="rib" aria-hidden="true"></i><i class="cap" aria-hidden="true" data-i18n-skip>${э(([...имя(с.кто).trim()][0] || '').toUpperCase())}</i>${лицо(с.кто, 'hud-v-face hud-rl-cap')}<span class="row"><b data-i18n-skip>${э(имя(с.кто))}</b>${с.тип === 'other' ? '' : `<span class="to"><em>${э(с.метка)}</em></span>`}</span>`;
      return `<li>` + (с.что ? `<details><summary>${строка}<span class="txt"><span data-i18n-skip>${э(с.что)}</span></span></summary></details>` : `<div class="flat">${строка}</div>`) + `</li>`;
    }).join('') + `</ol></section>`).join('') + `</div></div></div>`;
}

export function видОтношений(значение, вид, чья = '') {
  const связи = связиИз(значение, чья);
  if (!связи.length) return '';
  if (вид === 'locket') return отношенияМедальоны(связи);
  if (вид === 'book') return отношенияКнижка(связи);
  if (вид === 'ivy') return отношенияПлющ(связи);
  if (вид === 'toc') return отношенияОглавление(связи);
  return '';
}

// ============================================================================
// ГРАФ ОТНОШЕНИЙ — { nodes: [{ id, name, isUser, isPrimary }], edges: [{ from, to, label, тип }] }
// ============================================================================

const ГРУППЫ_ПОДПИСИ = { love: 'любовь', family: 'семья', friend: 'дружба', mentor: 'учёба', hostile: 'вражда', fear: 'страх и подозрение', power: 'власть', debt: 'долг', plain: 'прочее' };
function парыГрафа(edges) {
  const пары = new Map();
  for (const e of edges) {
    const к = [e.from, e.to].sort().join('|');
    if (!пары.has(к)) пары.set(к, { a: e.from, b: e.to, группа: группаСвязи(e.тип), подписи: [] });
    пары.get(к).подписи.push(e);
  }
  return [...пары.values()];
}
const порядокЛюдей = (nodes) => [...nodes.filter(x => x.isUser), ...nodes.filter(x => x.isPrimary && !x.isUser), ...nodes.filter(x => !x.isUser && !x.isPrimary)];
function раскладка(nodes, cx, cy, rx, ry) {
  const pos = {};
  порядокЛюдей(nodes).forEach((nd, i) => { const a = -Math.PI / 2 + (i / Math.max(1, nodes.length)) * Math.PI * 2; pos[nd.id] = { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, nd }; });
  return pos;
}
// Подсветка «кто с кем» (events.js): у человека data-gn, у связи data-ga и data-gb.
const человекАтр = (id) => ` data-gn="${э(id)}"`;
const связьАтр = (a, b) => ` data-ga="${э(a)}" data-gb="${э(b)}"`;
// Подпись связи на ленте: своя, если короткая; длинную заменяет род связи,
// а целиком она — по нажатию, в строках под рисунком, и во «Всех связях».
const ДЛИНА_ПОДПИСИ = 28;
// Большой состав: видно первые связи, остальные — кнопкой (events.js, .hud-gr-more);
// нажатие на человека и так оставляет только его связи.
const ВИДНО_СВЯЗЕЙ = 3;
const лишняя = (i, всего) => всего > ВИДНО_СВЯЗЕЙ && i >= ВИДНО_СВЯЗЕЙ ? ' is-extra' : '';
const кнопкаСвязей = (всего) => всего > ВИДНО_СВЯЗЕЙ ? `<button type="button" class="hud-more-btn hud-cap-more hud-gr-more" aria-expanded="false"><span class="to-more">Ещё <b>${всего - ВИДНО_СВЯЗЕЙ}</b> <small>из ${всего}</small></span><span class="to-less">Свернуть <b>${всего - ВИДНО_СВЯЗЕЙ}</b></span><svg class="hud-cap-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button>` : '';
function коротко(подписи) {
  const куски = [];
  for (const e of подписи) {
    const своя = String(e.label || '').trim();
    const кусок = своя && своя.length <= ДЛИНА_ПОДПИСИ ? `<span data-i18n-skip>${э(своя)}</span>` : `<span>${ГРУППЫ_ПОДПИСИ[группаСвязи(e.тип)]}</span>`;
    if (!куски.includes(кусок)) куски.push(кусок);
  }
  return куски.join(' · ');
}
function легенда(edges, пары, поИд) {
  const группы = [...new Set(пары.map(п => п.группа))];
  return `<div class="hud-gr-legend">${группы.map(г => `<span class="g-${г}" data-gg="${г}"><i aria-hidden="true"></i>${ГРУППЫ_ПОДПИСИ[г]}</span>`).join('')}</div>`
    + `<div class="hud-gr-say" hidden data-i18n-skip></div>`
    + `<details class="hud-gr-pairs"><summary>Все связи: ${edges.length}</summary><ul>${edges.map(e => `<li class="g-${группаСвязи(e.тип)}"${связьАтр(e.from, e.to)}><i aria-hidden="true"></i><b data-i18n-skip>${э(первое(поИд[e.from]?.name))} → ${э(первое(поИд[e.to]?.name))}</b><span data-i18n-skip>${э(e.label)}</span></li>`).join('')}</ul></details>`;
}

// Геральдические цвета (тинктуры) и щиты.
const ТИНКТУРЫ = ['gules', 'azure', 'vert', 'purpure', 'sable', 'or', 'argent', 'tenne'];
const ДЕЛЕНИЯ = ['', 'per-pale', 'per-fess', 'bend', 'chevron', 'cross'];
/** Гербы: у каждого человека свой щит — цвет поля, деление и вензель из
 *  инициалов; над игроком — корона, над главным героем — шлем; ниже —
 *  связи лентами-девизами: два малых щита и подпись на ленте цвета связи. */
function графГербы(nodes, edges) {
  const поИд = Object.fromEntries(nodes.map(n => [n.id, n])), пары = парыГрафа(edges);
  const щит = (nd, малый = false) => {
    const h = hudHashSeed(nd.id) >>> 0;
    const тинк = nd.isUser ? 'gules' : nd.isPrimary ? 'azure' : ТИНКТУРЫ[h % ТИНКТУРЫ.length];
    const дел = ДЕЛЕНИЯ[(h >>> 4) % ДЕЛЕНИЯ.length];
    const дел2 = { 'per-pale': '<path class="div" d="M30 4V66"/><path class="half" d="M30 4H54V36C54 50 44 60 30 66Z"/>', 'per-fess': '<path class="half" d="M6 34H54V36C54 50 44 60 30 66 16 60 6 50 6 36Z"/>', bend: '<path class="half" d="M6 4 54 52C49 58 40 63 30 66L6 40Z"/>', chevron: '<path class="half" d="M6 46 30 22 54 46V52L30 30 6 52Z"/>', cross: '<path class="half" d="M26 4h8v62h-8zM6 28h48v8H6z"/>' }[дел] || '';
    const верх = малый ? '' : nd.isUser ? '<path class="crown" d="M16 2 20 -8 25 0 30 -10 35 0 40 -8 44 2Z"/>' : nd.isPrimary ? '<path class="helm" d="M22 2C22-6 26-11 30-11S38-6 38 2ZM24-3h12"/>' : '';
    // Портрет — на поле щита, вензель остаётся тем, у кого фото нет.
    const фото = фотоSvg(nd.name, 30, 35, 31, '<path d="M6 4H54V36C54 50 44 60 30 66 16 60 6 50 6 36Z"/>');
    return `<svg class="shield t-${тинк}${малый ? ' is-small' : ''}${фото ? ' has-img' : ''}" viewBox="0 -14 60 82" aria-hidden="true">${верх}<path class="field" d="M6 4H54V36C54 50 44 60 30 66 16 60 6 50 6 36Z"/>${фото || дел2}<path class="edge" d="M6 4H54V36C54 50 44 60 30 66 16 60 6 50 6 36Z"/>`
      + `${фото ? '' : `<text class="mono" data-i18n-skip x="30" y="40">${э(инициалыИмени(nd.name, 2) || '?')}</text>`}</svg>`;
  };
  const галерея = порядокЛюдей(nodes).map(nd => `<figure class="arms${nd.isUser ? ' is-user' : nd.isPrimary ? ' is-primary' : ''}"${человекАтр(nd.id)}>${щит(nd)}<figcaption data-i18n-skip>${э(первое(nd.name))}</figcaption></figure>`).join('');
  const девизы = пары.map((п, i) => { const А = поИд[п.a], Б = поИд[п.b]; if (!А || !Б) return '';
    return `<li class="motto g-${п.группа}${лишняя(i, пары.length)}"${связьАтр(п.a, п.b)}>${щит(А, true)}<div class="ribbon"><i class="tail l" aria-hidden="true"></i><span><b data-i18n-skip>${э(первое(А.name))} · ${э(первое(Б.name))}</b><em>${коротко(п.подписи)}</em></span><i class="tail r" aria-hidden="true"></i></div>${щит(Б, true)}</li>`; }).join('');
  return `<div class="hud-v hud-gr hud-gr-arms"><header class="roll"><b>Гербовник</b><small>домов: ${nodes.length}</small></header><div class="gallery">${галерея}</div><ol class="mottos">${девизы}</ol>${кнопкаСвязей(пары.length)}${легенда(edges, пары, поИд).replace(/<div class="hud-gr-legend">[\s\S]*?<\/div>/, '')}</div>`;
}

/** Рассадка: званый ужин сверху. Ковёр с орнаментом, стол тёмного дерева,
 *  скатерть с кружевной каймой и мягким кругом света от свечей; в центре —
 *  подсвечник с тремя свечами в венке из цветов. У каждого места — стул со
 *  спинкой, тарелка с ободком, вилка и нож, салфетка, бокал на ножке и
 *  карточка с именем. Связи — шёлковые ленты через стол, на ленте — подпись
 *  (при большом застолье — у выбранного человека или связи). */
function графРассадка(nodes, edges) {
  const W = 300, H = 280, ЦX = 150, ЦY = 138, pos = раскладка(nodes, ЦX, ЦY, 116, 104), пары = парыГрафа(edges), поИд = Object.fromEntries(nodes.map(n => [n.id, n]));
  const подписи = [];
  const лента = (п) => {
    const А = pos[п.a], Б = pos[п.b]; if (!А || !Б) return '';
    const mx = (А.x + Б.x) / 2, my = (А.y + Б.y) / 2, cx = mx + (ЦX - mx) * .55, cy = my + (ЦY - my) * .55;
    const d = `M${ф(А.x)} ${ф(А.y)}Q${ф(cx)} ${ф(cy)} ${ф(Б.x)} ${ф(Б.y)}`, ат = связьАтр(п.a, п.b);
    // Середина кривой — сюда подпись (HTML поверх рисунка: читается при любом масштабе).
    const sx = .25 * А.x + .5 * cx + .25 * Б.x, sy = .25 * А.y + .5 * cy + .25 * Б.y;
    подписи.push(`<span class="rl g-${п.группа}"${ат} style="left:${ф(sx / W * 100)}%;top:${ф(sy / H * 100)}%">${коротко(п.подписи)}</span>`);
    return `<path class="ribbon-sh"${ат} d="${d}"/><path class="ribbon g-${п.группа}"${ат} d="${d}"/><path class="hit g-${п.группа}"${ат} d="${d}"/>`;
  };
  const место = (nd) => {
    const { x, y } = pos[nd.id], уг = Math.atan2(y - ЦY, x - ЦX), a = уг * 180 / Math.PI;
    const класс = nd.isUser ? ' is-user' : nd.isPrimary ? ' is-primary' : '';
    const ш = Math.max(52, Math.min(92, первое(nd.name).length * 6 + 12));
    const px = x + (ЦX - x) * .27, py = y + (ЦY - y) * .27;
    const tx = -Math.sin(уг), ty = Math.cos(уг), rx = Math.cos(уг), ry = Math.sin(уг);
    // Вилка слева, нож справа (по касательной к столу), прибор — вдоль радиуса.
    const прибор = (сдвиг, cls) => { const bx = px + tx * сдвиг, by = py + ty * сдвиг; return `<path class="${cls}" d="M${ф(bx + rx * 5)} ${ф(by + ry * 5)}L${ф(bx - rx * 5)} ${ф(by - ry * 5)}"/>`; };
    const gx = px - rx * 10 + tx * 9, gy = py - ry * 10 + ty * 9;
    const sx = px + tx * -15 + rx * 1, sy = py + ty * -15 + ry * 1;
    return `<g class="seat${класс}"${человекАтр(nd.id)}>`
      + `<g transform="rotate(${ф(a + 90)} ${ф(x)} ${ф(y)})"><path class="chair-back" d="M${ф(x - 15)} ${ф(y + 6)}c0 8 30 8 30 0"/><rect class="chair" x="${ф(x - 13)}" y="${ф(y - 9)}" width="26" height="17" rx="6"/></g>`
      + `<path class="napkin" d="M${ф(sx)} ${ф(sy)}l${ф(rx * -5 + tx * 3)} ${ф(ry * -5 + ty * 3)}l${ф(rx * 9)} ${ф(ry * 9)}z"/>`
      + прибор(-11.5, 'fork') + прибор(11.5, 'knife')
      + `<circle class="plate" cx="${ф(px)}" cy="${ф(py)}" r="8"/><circle class="plate-in" cx="${ф(px)}" cy="${ф(py)}" r="5.2"/>`
      + `<circle class="glass" cx="${ф(gx)}" cy="${ф(gy)}" r="3.2"/><circle class="wine" cx="${ф(gx)}" cy="${ф(gy)}" r="1.8"/>`
      + `<rect class="card" x="${ф(x - ш / 2)}" y="${ф(y + 8)}" width="${ф(ш)}" height="14" rx="2"/><rect class="card-gold" x="${ф(x - ш / 2 + 2)}" y="${ф(y + 10)}" width="${ф(ш - 4)}" height="10" rx="1"/><text class="nm" data-i18n-skip x="${ф(x)}" y="${ф(y + 18)}">${э(первое(nd.name))}</text></g>`;
  };
  // Венок у подсвечника: цветы по кругу, между ними листья.
  const венок = Array.from({ length: 10 }, (_, k) => { const у = k / 10 * Math.PI * 2, fx = ЦX + Math.cos(у) * 21, fy = ЦY + 2 + Math.sin(у) * 9;
    return k % 2 ? `<ellipse class="leaf" cx="${ф(fx)}" cy="${ф(fy)}" rx="3.6" ry="1.6" transform="rotate(${ф(у * 180 / Math.PI + 90)} ${ф(fx)} ${ф(fy)})"/>` : `<g class="bloom b${k % 3}"><circle cx="${ф(fx)}" cy="${ф(fy)}" r="3.2"/><circle class="mid" cx="${ф(fx)}" cy="${ф(fy)}" r="1.1"/></g>`; }).join('');
  const ряды = пары.map(лента).join('');
  return `<div class="hud-v hud-gr hud-gr-table${пары.length > 8 ? ' is-crowded' : ''}"><div class="room-wrap"><svg class="room" viewBox="0 0 ${W} ${H}" role="img" aria-label="Рассадка за столом">`
    + `<ellipse class="rug" cx="${ЦX}" cy="140" rx="146" ry="134"/><ellipse class="rug-in" cx="${ЦX}" cy="140" rx="136" ry="124"/><ellipse class="rug-orn" cx="${ЦX}" cy="140" rx="128" ry="116"/>`
    + `<ellipse class="tbl-sh" cx="${ЦX}" cy="146" rx="82" ry="66"/><ellipse class="tbl-edge" cx="${ЦX}" cy="142" rx="79" ry="65"/><ellipse class="grain" cx="${ЦX}" cy="142" rx="74" ry="60"/>`
    + `<ellipse class="lace" cx="${ЦX}" cy="${ЦY}" rx="77" ry="63"/><ellipse class="cloth" cx="${ЦX}" cy="${ЦY}" rx="75" ry="61"/><ellipse class="hem" cx="${ЦX}" cy="${ЦY}" rx="69" ry="55"/><ellipse class="glow" cx="${ЦX}" cy="${ЦY - 6}" rx="58" ry="44"/>`
    + ряды
    + `<g class="candles"><ellipse class="halo" cx="${ЦX}" cy="128" rx="34" ry="26"/>${венок}<ellipse class="base" cx="${ЦX}" cy="140" rx="16" ry="5"/><ellipse class="base-top" cx="${ЦX}" cy="138.6" rx="12" ry="3"/>${[-11, 0, 11].map((dx, k) => `<rect x="${147 + dx}" y="${124 - (k === 1 ? 7 : 0)}" width="6" height="${16 + (k === 1 ? 7 : 0)}" rx="1"/><path class="drip" d="M${148 + dx} ${126 - (k === 1 ? 7 : 0)}v4"/><path class="fl" style="--k:${k}" d="M${ЦX + dx} ${116 - (k === 1 ? 7 : 0)}c2.4 3.4 3.4 5.6 0 8-3.4-2.4-2.4-4.6 0-8z"/>`).join('')}</g>`
    + nodes.map(место).join('') + `</svg>${подписи.join('')}</div>${пары.length > 1 ? '<p class="gr-hint">Нажмите на гостя или ленту — появятся подписи связей</p>' : ''}${легенда(edges, пары, поИд)}</div>`;
}

/** Гобелен: люди — нити основы на ткацком станке (имя — на катушке сверху),
 *  каждая связь — тканая полоса своего цвета между двумя нитями, с узлами
 *  на концах и подписью по полосе; внизу бахрома. */
function графГобелен(nodes, edges) {
  const люди = порядокЛюдей(nodes), индекс = Object.fromEntries(люди.map((n, i) => [n.id, i])), поИд = Object.fromEntries(nodes.map(n => [n.id, n]));
  const пары = парыГрафа(edges).sort((a, b) => Math.abs(индекс[a.a] - индекс[a.b]) - Math.abs(индекс[b.a] - индекс[b.b]));
  const n = люди.length;
  // Узел на конце полосы; имя в нём видно на узкой карточке, где полоса — тесьма от имени к имени.
  const узел = (край, nd) => `<i class="knot ${край}" aria-hidden="true"><b data-i18n-skip>${э(первое(nd.name))}</b></i>`;
  const ряды = пары.map((п, i) => { const a = Math.min(индекс[п.a], индекс[п.b]), b = Math.max(индекс[п.a], индекс[п.b]);
    const центр = (a + b + 1) / 2 / n * 100;
    return `<div class="weft g-${п.группа}${лишняя(i, пары.length)}"${связьАтр(п.a, п.b)} title="${э(п.подписи.map(e => e.label).join(' · '))}" style="grid-column:${a + 1} / ${b + 2};grid-row:${i + 1};--s:${b - a + 1};--i:${i}">${узел('l', люди[a])}${узел('r', люди[b])}</div>`
      + `<span class="wl g-${п.группа}${лишняя(i, пары.length)}"${связьАтр(п.a, п.b)} style="grid-row:${i + 1};--x:${ф(центр)}%">${коротко(п.подписи)}</span>`; }).join('');
  return `<div class="hud-v hud-gr hud-gr-loom${n >= 7 ? ' is-many' : ''}${n >= 5 ? ' is-tiers' : ''}${люди.some(nd => первое(nd.name).length > 11) ? ' is-long' : ''}${n >= 13 ? ' is-crowd' : ''}" style="--n:${n}"><div class="beam" aria-hidden="true"></div>`
    + `<div class="spools">${люди.map(nd => `<span class="spool${nd.isUser ? ' is-user' : nd.isPrimary ? ' is-primary' : ''}"${человекАтр(nd.id)} title="${э(имя(nd.name))}"><i aria-hidden="true"></i><b data-i18n-skip><span class="full">${э(первое(nd.name))}</span>${кружокФото('span', 'ini', nd.name, инициалыИмени(имя(nd.name), 2))}</b></span>`).join('')}</div>`
    + `<div class="cloth">${ряды}</div><div class="fringe" aria-hidden="true"></div>${кнопкаСвязей(пары.length)}${легенда(edges, пары, поИд)}</div>`;
}

/** Матрица (минимализм): имена по краям таблицы, на пересечении — точка
 *  цвета связи; нажатие или наведение показывает подпись. Ниже — легенда и
 *  все связи списком, как у прежнего графа. */
function графМатрица(nodes, edges) {
  const люди = порядокЛюдей(nodes), поИд = Object.fromEntries(nodes.map(n => [n.id, n]));
  const пары = парыГрафа(edges), пара = (a, b) => пары.find(п => (п.a === a && п.b === b) || (п.a === b && п.b === a));
  const кор = (n) => инициалыИмени(имя(n.name), 2);
  const шапка = `<tr><th></th>${люди.map(n => `<th scope="col" class="${n.isUser ? 'is-user' : n.isPrimary ? 'is-primary' : ''}"${человекАтр(n.id)} title="${э(имя(n.name))}">${кружокФото('span', 'ini', n.name, кор(n))}</th>`).join('')}</tr>`;
  const строки = люди.map((r, i) => `<tr><th scope="row" class="${r.isUser ? 'is-user' : r.isPrimary ? 'is-primary' : ''}"${человекАтр(r.id)}><span data-i18n-skip>${э(первое(r.name))}</span></th>`
    + люди.map((c, j) => { if (i === j) return '<td class="self"></td>'; const п = пара(r.id, c.id); if (!п) return '<td></td>';
      const подпись = п.подписи.map(e => `${первое(поИд[e.from]?.name)} → ${первое(поИд[e.to]?.name)}: ${e.label || ''}`).join('; ');
      return `<td class="g-${п.группа}"${связьАтр(п.a, п.b)} title="${э(подпись)}"><i data-ini="${э(кор(c))}" aria-label="${э(подпись)}">${кружокФото('span', 'lik', c.name, '')}</i></td>`; }).join('') + `</tr>`).join('');
  const связиСписком = легенда(edges, пары, поИд);
  return `<div class="hud-v hud-gr hud-gr-matrix${люди.length >= 11 ? ' is-crowd' : ''}" style="--n:${люди.length}"><div class="grid"><table><colgroup><col class="c-name"></colgroup>${шапка}${строки}</table></div>${edges.length <= 10 ? связиСписком.replace('<details class="hud-gr-pairs">', '<details class="hud-gr-pairs" open>') : связиСписком}</div>`;
}

export function видГрафа(данные, вид) {
  const nodes = (данные && данные.nodes) || [], edges = (данные && данные.edges) || [];
  if (nodes.length < 2 || !edges.length) return '';
  const узлы = nodes.filter(n => edges.some(e => e.from === n.id || e.to === n.id));
  if (вид === 'heraldry') return графГербы(узлы, edges);
  if (вид === 'table') return графРассадка(узлы, edges);
  if (вид === 'loom') return графГобелен(узлы, edges);
  if (вид === 'matrix') return графМатрица(узлы, edges);
  return '';
}

// ============================================================================
// ГЕНЕАЛОГИЧЕСКОЕ ДЕРЕВО — данные из render/family-tree.js (buildFamilyTree →
// данные): люди с местом в прежнем дереве, браки, семьи (родители → дети),
// ветки (несвязанные семьи) и корни (супруги вместе, дети ниже). Рисуется во
// вкладке «Семья» графа отношений. Подсветка родни — та же, что у видов
// графа (events.js, фокусВидаГрафа): data-gn у человека, data-ga/gb у родства.
// ============================================================================

const РИМ = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
/** Общее для обоих видов: кто есть, кто с кем в браке, список родства. */
function разборДрева(д) {
  const поИд = new Map((д.люди || []).map(ч => [ч.id, ч]));
  const брак = new Map();
  for (const б of д.браки || []) { if (поИд.has(б.a) && поИд.has(б.b)) брак.set([б.a, б.b].sort().join('|'), б); }
  const имяЧ = (ч) => ч.неизвестно ? 'неизвестно' : первое(ч.имя);
  // Кем ребёнок приходится родителям: из «мать → дочь» — «дочь»; у братьев
  // без родителей — слово как есть («брат-близнец»).
  const кем = new Map();
  for (const с of д.семьи || []) for (const ребёнок of с.дети) {
    const п = String(ребёнок.подпись || '');
    const слово = (п.includes('→') ? п.split('→').pop() : п).trim();
    if (слово && !кем.has(ребёнок.id)) кем.set(ребёнок.id, слово);
  }
  // Родство списком — для строк под рисунком и подсветки по нажатию. У пары
  // «родитель → ребёнок» — только кем приходится ребёнок: подпись «мать →
  // дочь» одна на обоих родителей, и у отца читалась неверно.
  const строки = [];
  for (const с of д.семьи || []) {
    for (const р of с.родители) for (const ребёнок of с.дети) {
      if (!поИд.has(р) || !поИд.has(ребёнок.id)) continue;
      строки.push({ a: р, b: ребёнок.id, г: 'family', кто: `${имяЧ(поИд.get(р))} → ${имяЧ(поИд.get(ребёнок.id))}`, что: кем.get(ребёнок.id) || '' });
    }
    if (!с.родители.length) for (let i = 1; i < с.дети.length; i++) {
      const a = с.дети[0].id, b = с.дети[i].id;
      if (поИд.has(a) && поИд.has(b)) строки.push({ a, b, г: 'family', кто: `${имяЧ(поИд.get(a))} · ${имяЧ(поИд.get(b))}`, что: с.дети[i].подпись || '' });
    }
  }
  for (const б of брак.values()) строки.push({ a: б.a, b: б.b, г: 'love', кто: `${имяЧ(поИд.get(б.a))} ${б.бывший ? '✕' : '⚭'} ${имяЧ(поИд.get(б.b))}`, что: б.слова || '' });
  return { поИд, брак, строки, кем };
}
const ЛЕГЕНДА_ДРЕВА = { family: 'кровное родство', love: 'брак' };
function низДрева(р) {
  const есть = [...new Set(р.строки.map(с => с.г))];
  return `<div class="hud-gr-legend">${есть.map(г => `<span class="g-${г}" data-gg="${г}"><i aria-hidden="true"></i>${ЛЕГЕНДА_ДРЕВА[г]}</span>`).join('')}</div>`
    + `<div class="hud-gr-say" hidden data-i18n-skip></div>`
    + (р.строки.length ? `<details class="hud-gr-pairs"><summary>Всё родство: ${р.строки.length}</summary><ul>${р.строки.map(с => `<li class="g-${с.г}"${связьАтр(с.a, с.b)}><i aria-hidden="true"></i><b data-i18n-skip>${э(с.кто)}</b><span data-i18n-skip>${э(с.что)}</span></li>`).join('')}</ul></details>` : '');
}
// Портрет: фото, если есть, иначе инициалы на цвете человека (как в прежнем дереве).
const портрет = (ч, класс) => `<span class="${класс}" style="--pc:${э(ч.цвет || '#6b5a8a')}" aria-hidden="true">`
  + (ч.адрес ? `<img src="${э(ч.адрес)}" alt="" loading="lazy" decoding="async">` : `<b data-i18n-skip>${э(ч.инициалы || '?')}</b>`) + `</span>`;
const родЧеловека = (ч) => ч.вы ? ' is-user' : ч.герой ? ' is-primary' : ч.неизвестно ? ' is-unknown' : '';
const имяВДреве = (ч) => ч.неизвестно ? '<span>неизвестно</span>' : свои(имя(ч.имя));

/** Крона: живое дерево ночью — от корней с табличкой фамилии вверх: старшие
 *  у корней, младшие в кроне. От родителей к каждому ребёнку растёт своя
 *  ветвь (у старших толще), на ветви — бирка «сын», «дочь»; супругов держит
 *  золотая гирлянда с кольцами, братьев без родителей — лоза над головами.
 *  Люди — портреты-плоды в листве. Всё одним SVG: вписывается в любую
 *  ширину, в большом окне — масштаб. Листья колышутся, светлячки летают. */
let номерКроны = 0;
const кубика = (p0, p1, p2, p3, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); };
const обрез = (s, n) => { const т = String(s || ''); return т.length > n ? т.slice(0, n - 1) + '…' : т; };
// Строки таблички: перенос по словам и после дефиса, без обрезки.
function строкиТаблички(текст, предел) {
  const строки = [];
  for (const кусок of String(текст || '').trim().split(/\s+/).flatMap(с => с.match(/[^-]+-?|-/g) || [])) {
    const к = строки.length - 1, было = строки[к];
    const стык = было && (было.endsWith('-') ? было + кусок : было + ' ' + кусок);
    if (стык && стык.length <= предел) строки[к] = стык; else строки.push(кусок);
  }
  return строки;
}
function древоКрона(д, р) {
  const деревья = (д.ветки || []).map((в, вi) => {
    const люди = в.люди.map(id => р.поИд.get(id)).filter(Boolean);
    if (!люди.length) return '';
    const id = 'hud-ftc-' + (++номерКроны);
    const случай = сид((в.подпись || '') + люди.length, вi);
    const ряды = [...new Set(люди.map(ч => Math.round(ч.y)))].sort((a, b) => a - b);
    const G = ряды.length;
    const xs = люди.map(ч => ч.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const слотов = Math.round((x1 - x0) / 165) + 1;
    // Таблички под портретами: имя и роль целиком, длинные — в несколько строк.
    const таблички = new Map(люди.map(ч => {
      const нм = ч.неизвестно ? ['неизвестно'] : строкиТаблички(имя(ч.имя), 16), рл = строкиТаблички(ч.роль, 20), зк = строкиТаблички(ч.законность, 20);
      const ш = Math.max(...нм.map(т => т.length * 7.2), ...рл.map(т => т.length * 5.9), ...зк.map(т => т.length * 5.9)) + 16;
      return [ч.id, { нм, рл, зк, ш, в: 9 + нм.length * 13 + (рл.length + зк.length) * 12.5 }];
    }));
    const выше = Math.max(...[...таблички.values()].map(т => т.в)), шире = Math.max(104, Math.min(170, Math.max(...[...таблички.values()].map(т => т.ш)) + 8));
    const W = Math.max(300, Math.ceil((слотов - 1) * шире + 140)), РЯД = Math.max(166, Math.ceil(выше) + 130), ВЕРХ = 40;
    const yG = (g) => ВЕРХ + (G - 1 - g) * РЯД + 30;
    const H = yG(0) + Math.ceil(выше) + 118;
    // Бирка родства садится на свою ветвь там, где не закрывает чужих бирок и табличек.
    const занято = [], мешает = (r) => занято.reduce((s, q) => s + Math.max(0, Math.min(r[2], q[2]) - Math.max(r[0], q[0])) * Math.max(0, Math.min(r[3], q[3]) - Math.max(r[1], q[1])), 0);
    const место = new Map(люди.map(ч => {
      const g = ряды.indexOf(Math.round(ч.y));
      return [ч.id, { x: x1 === x0 ? W / 2 : 70 + (ч.x - x0) / (x1 - x0) * (W - 140), y: yG(g), g, ч }];
    }));
    for (const м of место.values()) { const т = таблички.get(м.ч.id); занято.push([м.x - т.ш / 2, м.y - 30, м.x + т.ш / 2, м.y + 31 + т.в]); }
    const тол = (g, база, шаг, мин) => Math.max(мин, база - g * шаг).toFixed(1);
    let ветви = '', листья = '', бирки = '', лозы = '', гирлянды = '', листва = '';
    // Листва — мягкие пятна за людьми и развилками.
    for (const м of место.values()) листва += `<circle class="fol" cx="${ф(м.x + (случай() - .5) * 20)}" cy="${ф(м.y - 6)}" r="${ф(52 + случай() * 16)}"/>`;
    const лист = (x, y, a, k) => `<g transform="translate(${ф(x)} ${ф(y)}) rotate(${a.toFixed(0)})"><path class="lf" style="--d:${(-k * .7).toFixed(2)}s" d="M0 0C3-5 10-6 15-2.5C10 1.5 4 2 0 0Z"/><path class="lv" d="M1 0H12"/></g>`;
    // Семьи: ветви от родителей к развилке и от развилки к каждому ребёнку.
    for (const с of д.семьи || []) {
      const дети = с.дети.map(x => место.get(x.id)).filter(Boolean);
      if (!дети.length) continue;
      const роды = с.родители.map(x => место.get(x)).filter(Boolean);
      if (!роды.length) {
        // Братья и сёстры без родителей: лоза над головами.
        const ряд = дети.slice().sort((a, b) => a.x - b.x);
        for (let i = 1; i < ряд.length; i++) {
          const a = ряд[i - 1], b = ряд[i], mx = (a.x + b.x) / 2, top = Math.min(a.y, b.y) - 66;
          лозы += `<path class="vine"${связьАтр(a.ч.id, b.ч.id)} d="M${ф(a.x)} ${ф(a.y - 30)}Q${ф(mx)} ${ф(top)} ${ф(b.x)} ${ф(b.y - 30)}"/>`;
          const слово = р.кем.get(b.ч.id);
          if (слово) бирки += бирка(mx, top + 16, слово, ` data-gn="${э(b.ч.id)}"`, 'is-vine');
        }
        continue;
      }
      const py = Math.min(...роды.map(м => м.y)), g = Math.min(...роды.map(м => м.g));
      const F = [роды.reduce((s, м) => s + м.x, 0) / роды.length, py - 52];
      for (const м of роды) ветви += `<path class="bough" style="stroke-width:${тол(g, 9, 1.6, 4)}"${человекАтр(м.ч.id)} d="M${ф(м.x)} ${ф(м.y - 26)}C${ф(м.x)} ${ф(м.y - 42)} ${ф(F[0])} ${ф(F[1] + 12)} ${ф(F[0])} ${ф(F[1])}"/>`;
      ветви += `<circle class="node" cx="${ф(F[0])}" cy="${ф(F[1])}" r="${тол(g, 5.5, .8, 3)}"/>`;
      дети.forEach((ребёнок, k) => {
        const p0 = F, p1 = [F[0], F[1] - 34], p2 = [ребёнок.x, ребёнок.y + 76], p3 = [ребёнок.x, ребёнок.y + 26];
        ветви += `<path class="bough twig" style="stroke-width:${тол(g, 6, 1.2, 2.4)}"${человекАтр(ребёнок.ч.id)} d="M${ф(p0[0])} ${ф(p0[1])}C${ф(p1[0])} ${ф(p1[1])} ${ф(p2[0])} ${ф(p2[1])} ${ф(p3[0])} ${ф(p3[1])}"/>`;
        for (const [t, сторона] of [[.28, 1], [.62, -1]]) {
          const [x, y] = кубика(p0, p1, p2, p3, t), [xa, ya] = кубика(p0, p1, p2, p3, t + .02);
          const угол = Math.atan2(ya - y, xa - x) * 180 / Math.PI + сторона * (50 + случай() * 20);
          листья += лист(x, y, угол, k * 2 + (t > .5 ? 1 : 0));
        }
        const слово = р.кем.get(ребёнок.ч.id);
        if (слово) {
          const пш = Math.min(18, слово.length) * 6 / 2 + 9;
          const [x, y, r] = [.5, .44, .56, .38, .62, .32, .68, .26, .2, .74].map(t => { const [bx, by] = кубика(p0, p1, p2, p3, t); return [bx, by, [bx - пш, by - 10, bx + пш, by + 10]]; })
            .reduce((л, к) => (мешает(к[2]) < мешает(л[2]) - .5 ? к : л));
          занято.push(r);
          бирки += бирка(x, y, слово, ` data-gn="${э(ребёнок.ч.id)}"`, '');
        }
      });
    }
    // Ствол: от корней к старшим (к паре — в середину).
    const основа = [W / 2, H - 50];
    const старшие = [...место.values()].filter(м => м.g === 0).sort((a, b) => a.x - b.x);
    const группы = [];
    for (const м of старшие) { const п = группы[группы.length - 1]; if (п && р.брак.has([п[п.length - 1].ч.id, м.ч.id].sort().join('|'))) п.push(м); else группы.push([м]); }
    let ствол = '';
    for (const гр of группы) {
      const gx = гр.reduce((s, м) => s + м.x, 0) / гр.length, gy = гр[0].y;
      const d = `M${ф(основа[0])} ${ф(основа[1])}C${ф(основа[0])} ${ф(основа[1] - 40)} ${ф(gx)} ${ф(gy + 86)} ${ф(gx)} ${ф(gy + 24)}`;
      ствол += `<path class="trunk" d="${d}"/><path class="trunk-hi" d="${d}"/>`;
    }
    const корни = [-1, 1].flatMap(с => [[34, 16], [70, 26], [112, 20]].map(([dx, dy]) => `<path class="root" d="M${ф(основа[0])} ${ф(основа[1] - 4)}C${ф(основа[0] + с * dx * .3)} ${ф(основа[1] + 6)} ${ф(основа[0] + с * dx * .7)} ${ф(основа[1] + dy * .6)} ${ф(основа[0] + с * dx)} ${ф(основа[1] + dy)}"/>`)).join('');
    // Супруги: гирлянда и кольца в её нижней точке.
    for (const б of р.брак.values()) {
      const a = место.get(б.a), b = место.get(б.b);
      if (!a || !b) continue;
      const [л, п] = a.x <= b.x ? [a, b] : [b, a];
      const mx = (л.x + п.x) / 2, my = Math.max(л.y, п.y) + 10;
      гирлянды += `<path class="vow${б.бывший ? ' is-ex' : ''}"${связьАтр(б.a, б.b)} d="M${ф(л.x + 25)} ${ф(л.y + 2)}Q${ф(mx)} ${ф(my + 14)} ${ф(п.x - 25)} ${ф(п.y + 2)}"/>`
        + `<g class="knot${б.бывший ? ' is-ex' : ''}"${связьАтр(б.a, б.b)} transform="translate(${ф(mx)} ${ф(my + 6)})"><title>${э(б.слова || (б.бывший ? 'бывшие супруги' : 'супруги'))}</title><circle class="kb" r="10"/><circle cx="-3" r="4.6"/><circle cx="3" r="4.6"/>${б.бывший ? '<path d="M-7 6 7-6"/>' : ''}</g>`;
    }
    // Плоды — сверху вниз: младшие первыми.
    const плоды = [...место.values()].sort((a, b) => a.y - b.y || a.x - b.x).map((м, i) => {
      const ч = м.ч, { нм, рл, зк, ш, в: выс } = таблички.get(ч.id);
      const ряд = (список, класс, y, шаг, скрыть) => список.length ? `<text class="${класс}"${скрыть ? ' data-i18n-skip' : ''} text-anchor="middle">${список.map((т, k) => `<tspan x="0" y="${ф(y + k * шаг)}">${э(т)}</tspan>`).join('')}</text>` : '';
      const уРл = 45 + (нм.length - 1) * 13 + 13, уЗк = уРл + рл.length * 12.5;
      const клип = `${id}-p${i}`;
      return `<g class="fruit${родЧеловека(ч)}"${человекАтр(ч.id)} transform="translate(${ф(м.x)} ${ф(м.y)})"><g class="sway" style="--sw:${(случай() * 2.4 + 3.4).toFixed(2)}s;--d:${(-случай() * 3).toFixed(2)}s">`
        + `<title${ч.неизвестно ? '' : ' data-i18n-skip'}>${э(ч.неизвестно ? 'неизвестно' : имя(ч.имя))}</title><circle class="halo" r="33"/>`
        + `<path class="crest" d="M-1-25C-6-33-15-33-18-28-12-24-6-23-1-25ZM1-25C6-34 15-34 19-29 13-24 6-23 1-25Z"/>`
        + `<circle class="rim" r="26"/><circle class="bg" r="22.5" style="fill:${э(ч.цвет || '#6b5a8a')}"/>`
        + (ч.адрес ? `<clipPath id="${клип}"><circle r="22.5"/></clipPath><image href="${э(ч.адрес)}" x="-22.5" y="-22.5" width="45" height="45" clip-path="url(#${клип})" preserveAspectRatio="xMidYMid slice"/>` : `<text class="ini" data-i18n-skip y="5">${э(ч.инициалы || '?')}</text>`)
        // Блик — только на кружке с инициалами: на фото он ложился пятном.
        + (ч.адрес ? '' : `<path class="gloss" d="M-14-9A16 16 0 0 1-3-17"/>`)
        + `<rect class="plate" x="${ф(-ш / 2)}" y="31" width="${ф(ш)}" height="${ф(выс)}" rx="7"/>`
        + ряд(нм, 'nm', 45, 13, !ч.неизвестно) + ряд(рл, 'rl', уРл, 12.5, true)
        // Законность ребёнка (render/medieval-life.js) — последней на той же табличке:
        // под табличкой она висела на стволе бледным золотом и не читалась.
        + ряд(зк, 'hud-fam-legit', уЗк, 12.5, true) + `</g></g>`;
    }).join('');
    const звёзды = Array.from({ length: 14 }, (_, k) => `<circle class="star" style="--d:${(-случай() * 4).toFixed(2)}s" cx="${ф(случай() * W)}" cy="${ф(случай() * H * .45)}" r="${(случай() * 1 + .5).toFixed(2)}"/>`).join('');
    const светлячки = Array.from({ length: 7 }, (_, k) => `<circle class="fly" style="--d:${(-k * 1.3).toFixed(1)}s;--fx:${ф((случай() - .5) * 40)}px;--fy:${ф(-10 - случай() * 30)}px" cx="${ф(30 + случай() * (W - 60))}" cy="${ф(40 + случай() * (H - 140))}" r="1.8"/>`).join('');
    const табличка = в.подпись ? `<g class="plaque" transform="translate(${ф(W / 2)} ${ф(H - 20)})"><rect x="-${ф(в.подпись.length * 4.4 + 22)}" y="-13" width="${ф(в.подпись.length * 8.8 + 44)}" height="26" rx="5"/><path class="nail" d="M-${ф(в.подпись.length * 4.4 + 14)} 0h.1M${ф(в.подпись.length * 4.4 + 14)} 0h.1"/><text data-i18n-skip y="4.5">${э(в.подпись)}</text></g>` : '';
    // Чем шире дерево, тем раньше подписи в нём мельчают: вместо них — список людей под рисунком.
    const размах = W > 860 ? ' is-huge' : W > 470 ? ' is-wide' : '';
    return `<svg class="grove${размах}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Семейное древо"><defs><radialGradient id="${id}-f"><stop offset="0" class="f0"/><stop offset=".65" class="f1"/><stop offset="1" class="f2"/></radialGradient><linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset="1" class="s1"/></linearGradient><radialGradient id="${id}-v" cx=".5" cy=".46" r=".74"><stop offset=".42" class="v0"/><stop offset="1" class="v1"/></radialGradient></defs>`
      + `<rect class="sky" width="${W}" height="${H}" rx="12" style="fill:url(#${id}-s)"/><rect class="vig" width="${W}" height="${H}" rx="12" style="fill:url(#${id}-v)"/>${звёзды}<circle class="moon is-full" cx="${ф(W - 40)}" cy="34" r="15"/><path class="moon is-cut" transform="translate(${ф(W - 40)} 34)" d="M12.96 7.55A15 15 0 1 1-.07-15 13 13 0 0 0 12.96 7.55Z"/>`
      + `<g style="fill:url(#${id}-f)">${листва}</g><path class="ground" d="M0 ${ф(H - 44)}Q${ф(W * .25)} ${ф(H - 56)} ${ф(W / 2)} ${ф(H - 50)}T${W} ${ф(H - 46)}V${H}H0Z"/>`
      + `${корни}${ствол}${ветви}${лозы}${листья}${гирлянды}${бирки}${плоды}${светлячки}${табличка}</svg>` + списокСемьи({ люди: д.люди, ветки: [в] }, размах);
  }).join('');
  return `<div class="hud-v hud-gr hud-ft hud-ft-crown"><header class="roll"><b>Семейное древо</b><small>в древе: ${(д.люди || []).length}</small></header>${деревья}${низДрева(р)}</div>`;
}
// Бирка на ветви: кем ребёнок приходится родителям.
function бирка(x, y, слово, атр, класс) {
  const т = обрез(слово, 18), ш = т.length * 6 + 14;
  return `<g class="kin ${класс}"${атр} transform="translate(${ф(x)} ${ф(y)})">${т === слово ? '' : `<title>${э(слово)}</title>`}<rect x="${ф(-ш / 2)}" y="-8" width="${ф(ш)}" height="16" rx="8"/><text y="3.4">${э(т)}</text></g>`;
}

/** Родословная книга: фолиант в коже с золотым тиснением и закладкой —
 *  роспись рода, как в старых гербовниках. Род открывается буквицей, колено —
 *  восковая печать с римской цифрой на полях; супруги — одной строкой через
 *  ⚭, дети — под ними, к каждому от родителей ведёт золотая скоба, а над
 *  именем ребёнка красной рубрикой — кто он им: «сын», «дочь». */
function древоКнига(д, р) {
  const человек = (ч) => {
    const кем = р.кем.get(ч.id);
    return `<span class="who${родЧеловека(ч)}"${человекАтр(ч.id)}>${портрет(ч, 'dot')}<span class="nm">${кем ? `<i class="kin">${э(кем)}</i>` : ''}<b>${имяВДреве(ч)}</b>${ч.роль ? `<small data-i18n-skip>${э(ч.роль)}</small>` : ''}${ч.законность ? `<small class="hud-fam-legit" data-i18n-skip>${э(ч.законность)}</small>` : ''}</span></span>`;
  };
  const строка = (ид, сватья) => {
    const члены = ид.map(id => р.поИд.get(id)).filter(Boolean);
    const люди = члены.map((ч, k) => {
      const б = k ? р.брак.get([члены[k - 1].id, ч.id].sort().join('|')) : null;
      return (k ? `<span class="ring${б && б.бывший ? ' is-ex' : ''}"${б ? связьАтр(б.a, б.b) : ''}${б && б.слова ? ` title="${э(б.слова)}" data-i18n-skip` : ''}>${б && б.бывший ? '✕' : '⚭'}</span>` : '') + человек(ч);
    }).join('');
    const сваты = (сватья || []).map(id => р.поИд.get(id)).filter(Boolean);
    return люди + (сваты.length ? `<span class="inlaws"><em>сваты</em>${сваты.map(человек).join('<span class="ring">⚭</span>')}</span>` : '');
  };
  const колено = (блоки, глубина) => блоки.map(б => {
    const тут = б.члены.length ? `<div class="entry"><span class="gen" aria-hidden="true">${РИМ[глубина] || глубина + 1}</span><div class="line">${строка(б.члены, б.сватья)}</div></div>` : '';
    const ниже = б.дети.length ? `<ol class="kids">${колено(б.дети, б.члены.length ? глубина + 1 : глубина)}</ol>` : '';
    return `<li${б.члены.length > 1 ? ' class="is-pair"' : ''}>${тут}${ниже}</li>`;
  }).join('');
  // Корни раскладываем по веткам: у каждой — буквица и фамилия.
  const веткаЧеловека = new Map();
  (д.ветки || []).forEach((в, i) => в.люди.forEach(id => веткаЧеловека.set(id, i)));
  const первыйВ = (б) => б.члены[0] || (б.дети[0] ? первыйВ(б.дети[0]) : '');
  const поВеткам = new Map();
  for (const б of д.корни || []) { const i = веткаЧеловека.has(первыйВ(б)) ? веткаЧеловека.get(первыйВ(б)) : -1; if (!поВеткам.has(i)) поВеткам.set(i, []); поВеткам.get(i).push(б); }
  const завиток = '<svg class="flourish" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 6C20 6 26 1 36 1s12 10 24 10 14-10 24-10 16 5 34 5"/><circle cx="60" cy="6" r="2.2"/></svg>';
  const главы = [...поВеткам].sort((a, b) => a[0] - b[0]).map(([i, блоки]) => {
    const подпись = ((д.ветки || [])[i] || {}).подпись;
    const буква = подпись ? (имя(подпись).match(/\p{L}/u) || [''])[0].toUpperCase() : '';
    return `<section class="house">${подпись ? `<h4>${буква ? `<span class="ini" aria-hidden="true" data-i18n-skip>${э(буква)}</span>` : ''}<span class="ttl"><b>${свои(подпись)}</b>${завиток}</span></h4>` : ''}<ol class="kin">${колено(блоки, 0)}</ol></section>`;
  }).join('');
  return `<div class="hud-v hud-gr hud-ft hud-ft-book"><div class="folio"><i class="corner tl" aria-hidden="true"></i><i class="corner tr" aria-hidden="true"></i><i class="corner bl" aria-hidden="true"></i><i class="corner br" aria-hidden="true"></i><i class="ribbon" aria-hidden="true"></i>`
    + `<header class="roll"><svg class="quill" viewBox="0 0 24 24" aria-hidden="true"><path class="feather" d="M20 3C12 4 7 9 5 17l2 1c1-3 3-5 5-6-1 2-2 3-4 5l1 1c6-3 10-8 11-15Z"/><path class="vane" d="M19 4 7 16"/><path class="nib" d="M5 17 3 21"/></svg><b>Родословная книга</b><small>в древе: ${(д.люди || []).length}</small></header>${главы}</div>${низДрева(р)}</div>`;
}

/** Вид генеалогического дерева; '' — нечего рисовать (тогда прежнее дерево). */
export function видДрева(данные, вид) {
  if (!данные || !Array.isArray(данные.люди) || !данные.люди.length) return '';
  const р = разборДрева(данные);
  if (вид === 'crown') return древоКрона(данные, р);
  if (вид === 'book') return древоКнига(данные, р);
  return '';
}

// ============================================================================
// БОЙ — разбор из combat.js (разборБоя): этап, участники, очередь, раны,
// оружие, адреналин, выдержка, погоня, укрытия
// ============================================================================

const ЗДОРОВЬЕ = { ok: 100, hurt: 55, stun: 30, out: 0 };
const СТОРОНА = { ally: 'свой', enemy: 'враг', neutral: 'нейтрал' };
const ДИСТ = { close: 'вплотную', step: 'шаг', room: 'через комнату', far: 'далеко' };
const ВЫДЕРЖКА_СЛОВО = ['действует', 'дрожит', 'замер', 'паникует', 'бежит'];
function бойцы(б) {
  const тот = (a, c) => a && c && namesLikelySame(a, c);
  return б.участники.map(п => ({
    ...п, hp: ЗДОРОВЬЕ[п.состояние] ?? 100,
    ад: (б.адреналин.find(а => тот(а.имя, п.имя)) || {}).уровень ?? null,
    нерв: (б.выдержка.find(н => тот(н.имя, п.имя)) || {}).ступень ?? null,
    ран: б.раны.filter(р => тот(р.кто, п.имя)).length,
    ствол: (б.оружие.find(о => тот(о.кто, п.имя)) || {}).что || п.вРуках || '',
    ходит: !!б.очередь.length && тот(б.очередь[0], п.имя),
  }));
}
const подписьЭтапа = (б) => б.этап ? б.этап[2] : 'бой';
// Погоня: полоса «догнали — оторвались», если названа дистанция; куда, что мешает
// и что случилось — тремя строками, у каждой своя цветная подпись; видны и без
// дистанции (в «Кольцах» это свой раздел).
const погоняПолоса = (б, класс) => {
  const п = б.погоня; if (!п) return '';
  const текст = [['blue', 'куда', п.куда], ['amber', 'мешает', п.мешает], ['violet', 'случилось', п.событие]].filter(x => x[2])
    .map(([цвет, слово, что]) => `<div class="fact"><b class="hud-kp k-${цвет}">${слово}</b><p data-i18n-skip>${э(что)}</p></div>`).join('');
  if (п.дистанция === null && !текст) return '';
  return `<div class="${класс}${п.дистанция === null ? ' is-text' : ''}">` + (п.дистанция !== null ? `<small data-help-term="погоня">догнали</small><span><i style="left:${п.дистанция}%"></i></span><small>оторвались</small>` : '') + (текст ? `<div class="facts">${текст}</div>` : '') + `</div>`;
};

/** Файтинг: экран «VS» на арене — металлический баннер раунда, таймер,
 *  портреты в скошенных рамках; у каждого полоса здоровья (по состоянию) со
 *  следом урона, шкала «супер» (адреналин), выдержка, оружие, засечки ран;
 *  выбывший — «K.O.»; внизу очередь комбо и погоня. */
function бойФайтинг(б) {
  const бб = бойцы(б);
  const таймер = String(99 - (б.очередь.length * 7) % 60).padStart(2, '0');
  const боец = (п) => `<div class="ftr st-${п.состояние}${п.ходит ? ' is-turn' : ''}"><span class="frame">${лицо(п.имя)}${п.состояние === 'out' ? '<i class="ko" aria-hidden="true">K.O.</i>' : ''}</span><div class="info"><b data-i18n-skip>${э(первое(п.имя))}</b>`
    + `<span class="hp" aria-label="Здоровье"><i class="lag" style="--bv:${Math.min(100, п.hp + 18)}%"></i><i style="--bv:${п.hp}%"></i></span>`
    + (п.ад !== null ? `<span class="sp${п.ад >= 70 ? ' is-super' : ''}" aria-label="Адреналин"><i style="--bv:${п.ад}%"></i>${п.ад >= 70 ? '<em>SUPER</em>' : ''}</span>` : '')
    + `<small><span>${ДИСТ[п.дист]}</span>${п.ствол ? ` · <span data-i18n-skip>${э(п.ствол)}</span>` : ''}${п.нерв !== null ? ` · <span>${ВЫДЕРЖКА_СЛОВО[п.нерв]}</span>` : ''}</small>`
    + (п.ран ? `<em class="hits" aria-label="Ран: ${п.ран}">${'<i></i>'.repeat(Math.min(5, п.ран))}</em>` : '') + `<em class="st">${п.состояниеСлово}</em></div></div>`;
  const стор = (с) => бб.filter(п => п.сторона === с).map(боец).join('');
  return `<div class="hud-v hud-bt hud-bt-fight${б.этап ? ' is-' + б.этап[0] : ''}"><i class="floor" aria-hidden="true"></i><header class="top"><span class="round" data-help-term="кто где"><small>раунд</small><b>${подписьЭтапа(б)}</b></span><span class="timer" aria-hidden="true">${таймер}</span>`
    + (б.очередь.length ? `<span class="turn"><small>ход</small><b data-i18n-skip>${э(первое(б.очередь[0]))}</b></span>` : '<span></span>') + `</header>`
    + `<div class="arena"><div class="side ally">${стор('ally') || '<i class="none">—</i>'}</div><b class="vs" aria-hidden="true"><span>V</span><span>S</span></b><div class="side enemy">${стор('enemy') || '<i class="none">—</i>'}</div></div>`
    + (бб.some(п => п.сторона === 'neutral') ? `<div class="side neutral">${стор('neutral')}</div>` : '')
    + (б.очередь.length > 1 ? `<div class="combo"><small>комбо</small>${б.очередь.map((к, i) => `<span class="${i ? '' : 'is-now'}" data-i18n-skip>${э(первое(к))}</span>`).join('<i aria-hidden="true">▸</i>')}</div>` : '')
    + погоняПолоса(б, 'race') + (б.укрытия.length ? `<div class="props" data-help-term="укрытия и что под рукой">${б.укрытия.map(у => `<span title="${э(у.как)}" data-i18n-skip>${э(у.что)}</span>`).join('')}</div>` : '') + `</div>`;
}

/** Тактический планшет: защищённый экран операции — поле в клетку с
 *  координатами, свои слева, враги справа (ближе к линии — ближе к бою),
 *  укрытия в штриховке, у ходящего — кольца досягаемости и метка; роза
 *  сторон света в углу. Под полем — сводка отряда. */
function бойПланшет(б) {
  const бб = бойцы(б), W = 300, H = 190;
  const X = { ally: { close: 128, step: 100, room: 66, far: 32 }, enemy: { close: 172, step: 200, room: 234, far: 268 } };
  const счёт = { ally: {}, enemy: {}, neutral: 0 };
  const жетоны = бб.map((п, номер) => {
    let x, y;
    if (п.сторона === 'neutral') { x = 150; y = H - 34 - (счёт.neutral++) * 34; }
    else { const к = счёт[п.сторона][п.дист] = (счёт[п.сторона][п.дист] || 0) + 1; x = X[п.сторона][п.дист]; y = 42 + ((к - 1) % 4) * 34 + (п.дист === 'step' || п.дист === 'far' ? 16 : 0); }
    const знак = п.сторона === 'ally' ? `<path class="mk" d="M${x - 4} ${y - 1}l4 4 5-7"/>` : п.сторона === 'enemy' ? `<path class="mk" d="M${x - 4} ${y - 4}l8 8m0-8l-8 8"/>` : '';
    return `<g class="tok s-${п.сторона} st-${п.состояние}${п.ходит ? ' is-turn' : ''}">${п.ходит ? `<circle class="range" cx="${x}" cy="${y}" r="34"/><circle class="range" cx="${x}" cy="${y}" r="22"/><circle class="ping" cx="${x}" cy="${y}" r="14"/>` : ''}`
      + `<circle class="disc" cx="${x}" cy="${y}" r="11"/>${знак}<text class="nm" data-i18n-skip x="${x}" y="${y + 22}">${э(первое(п.имя))}</text><text class="no" x="${x}" y="${y}" dominant-baseline="central">${номер + 1}</text>${п.ран ? `<circle class="wd" cx="${x + 8}" cy="${y - 8}" r="3.4"/>` : ''}${п.состояние === 'out' ? `<path class="ko" d="M${x - 9} ${y - 9}l18 18m0-18l-18 18"/>` : ''}</g>`;
  }).join('');
  const r = сид(б.укрытия.map(у => у.что).join('|'));
  const укрытия = б.укрытия.slice(0, 4).map((у, i) => `<g class="cover"><rect x="${ф(138 + (r() - .5) * 16)}" y="${24 + i * 40}" width="24" height="${ф(12 + r() * 12)}" rx="2"/><title>${э(у.что)}</title></g>`).join('');
  const клетки = `<path class="grid" d="${Array.from({ length: 16 }, (_, i) => `M${i * 20} 0V${H}`).join('')}${Array.from({ length: 10 }, (_, i) => `M0 ${i * 20}H${W}`).join('')}"/>`;
  const подписи = 'ABCDEFGHIJKLMNO'.split('').map((л, i) => `<text class="crd" x="${i * 20 + 10}" y="9">${л}</text>`).join('') + Array.from({ length: 9 }, (_, i) => `<text class="crd" x="4" y="${i * 20 + 24}">${i + 1}</text>`).join('');
  const сводка = бб.map((п, номер) => `<li class="s-${п.сторона} st-${п.состояние}"><i class="no" aria-hidden="true">${номер + 1}</i><b data-i18n-skip>${э(первое(п.имя))}</b><span><span>${СТОРОНА[п.сторона]}</span> · <span>${ДИСТ[п.дист]}</span></span>${п.ствол ? `<small data-i18n-skip>${э(п.ствол)}</small>` : ''}`
    + (п.ад !== null ? `<i class="ad" style="--bv:${п.ад}%" aria-label="Адреналин"></i>` : '') + `<em><span>${п.состояниеСлово}</span>${п.нерв !== null ? ` · <span>${ВЫДЕРЖКА_СЛОВО[п.нерв]}</span>` : ''}</em></li>`).join('');
  return `<div class="hud-v hud-bt hud-bt-tac${б.этап ? ' is-' + б.этап[0] : ''}${бб.some(п => первое(п.имя).length > 12) ? ' is-num' : ''}"><div class="bar"><span data-help-term="кто где"><i class="led"></i>${подписьЭтапа(б)}</span><span class="op">// <span>операция</span></span>${б.очередь.length ? `<span><span>ход</span>: <b data-i18n-skip>${э(первое(б.очередь[0]))}</b></span>` : ''}</div>`
    + `<svg class="field" viewBox="0 0 ${W} ${H}" role="img" aria-label="Тактическая схема"><defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" stroke="currentColor" stroke-width="2"/></pattern></defs>`
    + `<rect class="bg" width="${W}" height="${H}" rx="8"/>${клетки}${подписи}<path class="mid" d="M150 12V${H - 6}"/>${укрытия}${жетоны}`
    + `<g class="compass" transform="translate(${W - 22} ${H - 22})"><circle r="12"/><path d="M0-10 3 0H-3Z" class="cn"/><path d="M0 10 3 0H-3Z"/><text y="-13">N</text></g>`
    + `<text class="lbl" x="22" y="${H - 8}">свои</text><text class="lbl r" x="${W - 40}" y="${H - 8}">враги</text></svg>`
    + погоняПолоса(б, 'chase') + (б.укрытия.length ? `<div class="covers"><small data-help-term="укрытия и что под рукой">укрытия</small><div class="cover-list">${б.укрытия.map(у => `<span class="hud-kp k-teal"${у.как ? ` title="${э(у.как)}"` : ''} data-i18n-skip>${э(у.что)}</span>`).join('')}</div></div>` : '') + `<ul class="roster">${сводка}</ul></div>`;
}

// Фигуры: силуэты в клетке 20×20.
const ФИГУРЫ = {
  king: 'M9.2 2h1.6v1.6h1.6v1.6h-1.6V7H9.2V5.2H7.6V3.6h1.6ZM6.5 13.5C5 10 7 8 10 8s5 2 3.5 5.5ZM5.5 17h9v-2.6h-9Z',
  queen: 'M4.5 7.5 6.6 13h6.8l2.1-5.5-3 2.6L10 5l-2.5 5.1ZM5.5 17h9v-2.6h-9Z',
  rook: 'M5.5 4.5h2v2h1.5v-2h2v2h1.5v-2h2V8l-1.5 1.2v4.3h1.5V17h-9v-3.5h1.5V9.2L5.5 8Z',
  bishop: 'M10 2.6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM7.2 13.5C6 10 8.3 7 10 6c1.7 1 4 4 2.8 7.5ZM5.5 17h9v-2.6h-9Z',
  knight: 'M6 17h8.5v-2.4C14.5 9 13 5.6 9.4 4L8 5.4 5.6 9l2.2.8-1 3.3Z',
  pawn: 'M10 4.2a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2ZM7.4 14.6l1-4h3.2l1 4ZM5.5 17h9v-2.4h-9Z',
};
const ЗАСТАВА = ['queen', 'rook', 'bishop', 'knight', 'pawn', 'pawn', 'pawn'];
/** Шахматная партия: доска в резной раме с инкрустацией, свои — светлые
 *  фигуры снизу, враги — тёмные сверху; ряд — дистанция. Игрок и вожак
 *  врагов — короли. Выбывшие лежат «взятыми» на бархате, раненые помечены,
 *  оглушённые накренились. Сбоку — шахматные часы, внизу — запись ходов. */
function бойШахматы(б) {
  const бб = бойцы(б);
  const игрок = (() => { try { return getSafeUserName(); } catch (_) { return ''; } })();
  const РЯД = { ally: { close: 4, step: 5, room: 6, far: 7 }, enemy: { close: 3, step: 2, room: 1, far: 0 } };
  const занято = new Set(), фигуры = [], взятые = [];
  const стор = { ally: 0, enemy: 0 };
  const естьИгрок = бб.some(x => x.сторона === 'ally' && namesLikelySame(x.имя, игрок));
  бб.filter(п => п.сторона !== 'neutral').forEach(п => {
    const номер = стор[п.сторона]++;
    const король = п.сторона === 'ally' ? namesLikelySame(п.имя, игрок) || (номер === 0 && !естьИгрок) : номер === 0;
    const вид = король ? 'king' : ЗАСТАВА[(номер - 1 + ЗАСТАВА.length) % ЗАСТАВА.length];
    if (п.состояние === 'out') { взятые.push({ п, вид }); return; }
    const ряд = РЯД[п.сторона][п.дист];
    let кол = 3 + (номер % 2 ? Math.ceil(номер / 2) : -Math.floor(номер / 2));
    while (занято.has(ряд + ':' + кол) && кол < 7) кол++;
    кол = огр(кол, 0, 7); занято.add(ряд + ':' + кол);
    фигуры.push({ п, вид, x: кол * 20, y: ряд * 20 });
  });
  const доска = Array.from({ length: 64 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8); return `<rect class="${(x + y) % 2 ? 'dk' : 'lt'}" x="${x * 20}" y="${y * 20}" width="20" height="20"/>`; }).join('');
  const фиг = ({ п, вид, x, y }) => `<g class="pc s-${п.сторона} st-${п.состояние}${п.ходит ? ' is-turn' : ''}" transform="translate(${x} ${y})">${п.ходит ? '<rect class="sel" x="1" y="1" width="18" height="18" rx="2"/>' : ''}<ellipse class="shadow" cx="10.5" cy="17.4" rx="5" ry="1.4"/><path class="${п.состояние === 'stun' ? 'tilt' : ''}" d="${ФИГУРЫ[вид]}"/>${п.ран ? '<circle class="wd" cx="16" cy="4" r="2.2"/>' : ''}<title>${э(первое(п.имя))}</title></g>`;
  const надпись = !б.этап ? 'партия идёт' : { threat: 'шах', fight: 'партия идёт', pause: 'пауза', chase: 'бегство короля', over: 'партия окончена' }[б.этап[0]];
  const своих = бб.filter(п => п.сторона === 'ally' && п.состояние !== 'out').length, чужих = бб.filter(п => п.сторона === 'enemy' && п.состояние !== 'out').length;
  return `<div class="hud-v hud-bt hud-bt-chess${б.этап ? ' is-' + б.этап[0] : ''}"><header class="banner"><b data-help-term="кто где">${надпись}</b>${б.очередь.length ? `<span><span>ход</span>: <span data-i18n-skip>${э(первое(б.очередь[0]))}</span></span>` : ''}</header>`
    + `<div class="game"><svg class="brd" viewBox="-14 -14 188 188" role="img" aria-label="Расстановка как на доске"><rect class="frame" x="-14" y="-14" width="188" height="188" rx="6"/><rect class="inlay" x="-6" y="-6" width="172" height="172" rx="2"/>${доска}`
    + 'abcdefgh'.split('').map((л, i) => `<text class="crd" x="${i * 20 + 10}" y="169">${л}</text>`).join('') + [8, 7, 6, 5, 4, 3, 2, 1].map((н, i) => `<text class="crd" x="-8" y="${i * 20 + 13}">${н}</text>`).join('')
    + фигуры.map(фиг).join('') + `</svg><div class="side">`
    + `<div class="clock" aria-label="Фигур на доске: ${своих} и ${чужих}"><span class="w"><b>${своих}</b></span><span class="b"><b>${чужих}</b></span></div>`
    + (взятые.length ? `<div class="taken"><small>взяты</small>${взятые.map(({ п, вид }) => `<svg viewBox="0 0 20 20" class="s-${п.сторона}" aria-label="${э(первое(п.имя))}"><path d="${ФИГУРЫ[вид]}" transform="rotate(90 10 10)"/></svg>`).join('')}</div>` : '') + `</div></div>`
    + `<ol class="legend">${фигуры.concat(взятые).map(({ п, вид }) => `<li class="s-${п.сторона} st-${п.состояние}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${ФИГУРЫ[вид]}"/></svg><b data-i18n-skip>${э(первое(п.имя))}</b><small><span>${ДИСТ[п.дист]}</span> · <span>${п.состояниеСлово}</span>${п.ствол ? ' · ' + свои(п.ствол) : ''}</small></li>`).join('')}</ol>`
    + (б.очередь.length ? `<p class="moves">${б.очередь.map((к, i) => `<span><b>${i + 1}.</b> <span data-i18n-skip>${э(первое(к))}</span></span>`).join(' ')}</p>` : '')
    + погоняПолоса(б, 'chase') + `</div>`;
}

/** Сводка (минимализм): этап и чей ход строкой, ниже бойцы — сторона точкой,
 *  имя, тонкая полоса состояния, где и с чем; погоня — одна линия. Всё
 *  остальное прежнего вида — под «Подробнее» (combat.js). */
function бойСводка(б) {
  const бб = бойцы(б);
  const строка = (п) => `<li class="s-${п.сторона} st-${п.состояние}${п.ходит ? ' is-turn' : ''}"><i class="side" aria-hidden="true"></i><b data-i18n-skip>${э(первое(п.имя))}</b>`
    + `<span class="hp" aria-label="Состояние"><i style="--bv:${п.hp}%"></i></span><em>${п.состояниеСлово}</em>`
    + `<small><span>${СТОРОНА[п.сторона]}</span> · <span>${ДИСТ[п.дист]}</span>${п.ствол ? ` · <span data-i18n-skip>${э(п.ствол)}</span>` : ''}${п.ран ? ` · <span>ран</span>: ${п.ран}` : ''}</small></li>`;
  return `<div class="hud-v hud-bt hud-bt-sheet${б.этап ? ' is-' + б.этап[0] : ''}"><header><b data-help-term="кто где">${подписьЭтапа(б)}</b>${б.очередь.length ? `<span><span>ход</span>: <span data-i18n-skip>${б.очередь.map(к => э(первое(к))).join(' → ')}</span></span>` : ''}</header>`
    + `<ul>${бб.map(строка).join('')}</ul>` + погоняПолоса(б, 'line') + `</div>`;
}

export function видБоя(разбор, вид) {
  if (!разбор || (!разбор.участники.length && !разбор.этап)) return '';
  if (вид === 'fight') return бойФайтинг(разбор);
  if (вид === 'tac') return бойПланшет(разбор);
  if (вид === 'chess') return бойШахматы(разбор);
  if (вид === 'sheet') return бойСводка(разбор);
  return '';
}

// ============================================================================
// БЕРЕМЕННОСТЬ — верх карточки: срок, малыш, отсчёт (pregnancy.js считает сам)
// б — { н, триместр, размер: [с чем, рост, вес], событие, следующий: [неделя, этап],
//       роды, отсчёт, скоро }
// ============================================================================

function низБеременности(б) {
  return '<div class="hud-pg-low">' + (б.размер ? `<div class="hud-prg-size"><span>размером с</span><b>${э(б.размер[0])}</b><small>${б.размер[1]}${б.размер[2] ? ' · ' + б.размер[2] : ''}</small></div>` : '')
    + (б.событие ? `<p class="hud-prg-event">${э(б.событие)}</p>` : '')
    + (б.следующий ? `<p class="hud-prg-next">Дальше: <b>${б.следующий[1]}</b> — через ${б.следующий[0] - б.н} ${склон(б.следующий[0] - б.н, 'неделю', 'недели', 'недель')}</p>` : '')
    + (б.отсчёт ? `<div class="hud-prg-count${б.скоро ? ' is-soon' : ''}">${э(б.отсчёт)}</div>` : '') + '</div>';
}
const шапкаБеременности = (б) => `<header class="hd"><b>${б.н === null ? 'Срок не назван' : б.н + '-я неделя'}</b>${б.триместр ? `<span class="hud-kp k-violet">${['', 'I', 'II', 'III'][б.триместр]} триместр</span>` : ''}${б.роды ? `<small>роды ${э(б.роды)}</small>` : ''}</header>`;
const полоса40 = (б) => `<div class="weeks" role="img" aria-label="${б.н === null ? 'Срок не назван' : б.н + '-я неделя из 40'}">${Array.from({ length: 40 }, (_, i) => `<i class="t${i < 13 ? 1 : i < 27 ? 2 : 3}${б.н !== null && i + 1 <= б.н ? ' on' : ''}${i + 1 === б.н ? ' now' : ''}"></i>`).join('')}</div>`;

// Игрушки мобиля — по месяцам: звезда, луна, облако, сердце, птичка, солнце,
// шарик, рыбка, цветок.
const ИГРУШКИ = [
  'M0-9 2.6-3 9-2.8 4-1 5.6 6 0 2.6-5.6 6-4-1-9-2.8-2.6-3Z', 'M3-9a9 9 0 1 0 6 15A7 7 0 1 1 3-9Z', 'M-9 3a4 4 0 0 1 2-7 5 5 0 0 1 9-2 4 4 0 0 1 7 4 4 4 0 0 1 0 8H-6a4 4 0 0 1-3-3Z',
  'M0 8C-6 4-9 0-9-4a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c0 4-3 8-9 12Z', 'M-9 1c3-5 9-6 13-3l5-3-2 5c1 4-3 8-9 8-4 0-7-3-7-7Z', 'M0-6a6 6 0 1 1 0 12A6 6 0 0 1 0-6ZM0-10v2M0 8v2M-10 0h2M8 0h2M-7-7l1.5 1.5M5.5 5.5 7 7M7-7 5.5-5.5M-5.5 5.5-7 7',
  'M0-9a7 8 0 0 1 0 16 7 8 0 0 1 0-16ZM0 7l-2 3h4Z', 'M-9 0c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2Z', 'M0-3a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM0-9a3 3 0 0 1 0 6M0 3a3 3 0 0 1 0 6M-9 0a3 3 0 0 1 6 0M3 0a3 3 0 0 1 6 0',
];
/** Мобиль над кроваткой: деревянные перекладины, ниточки и девять фетровых
 *  игрушек — по одной на месяц. Прожитые месяцы — цветные со стёжкой,
 *  нынешний светится и крупнее, будущие — пунктирным контуром. Мобиль
 *  тихо кружится. Ниже — сорок недель тонкой лентой и всё про эту неделю. */
function беременностьМобиль(б) {
  const месяц = б.н === null ? 0 : Math.min(9, Math.ceil(б.н / (40 / 9)));
  const МЕСТА = [[22, 70], [46, 92], [70, 72], [94, 96], [118, 74], [142, 94], [166, 70], [190, 92], [214, 72]];
  const игрушки = ИГРУШКИ.map((d, i) => { const [x, y] = МЕСТА[i]; const м = i + 1; const сост = м < месяц ? 'done' : м === месяц ? 'now' : 'todo';
    const брусок = i < 3 ? 34 : i < 6 ? 40 : 34;
    return `<path class="str" d="M${x} ${брусок + (i % 2 ? 0 : 0)}V${y - 10}"/><g class="toy ${сост}" style="--i:${i}" transform="translate(${x} ${y})"><g class="sway"><path class="felt" d="${d}"/><path class="stitch" d="${d}"/><text class="m" y="16">${м}</text></g></g>`; }).join('');
  return `<div class="hud-v hud-pg hud-pg-mobile">${шапкаБеременности(б)}<div class="sky"><svg class="mob" viewBox="0 0 236 118" aria-hidden="true"><path class="hook" d="M118 0V14"/><circle class="knob" cx="118" cy="16" r="3"/>`
    + `<g class="spin"><path class="bar" d="M14 34Q118 22 222 34"/><path class="str" d="M118 18V27"/>${игрушки}</g></svg></div>`
    + `<p class="month">${месяц ? `<b>${месяц}</b> <span>месяц из 9</span>` : ''}</p>${полоса40(б)}<div class="today">${низБеременности(б)}</div></div>`;
}

/** Вязание: в корзинке полотно растёт ряд за рядом лицевой гладью — связано
 *  столько рядов, сколько недель; триместры — полосами своей пряжи; внизу
 *  спицы, сбоку клубок с ниткой, к полотну приколота бирка с неделей. */
function беременностьВязание(б) {
  const доля = б.н === null ? 0 : огр(б.н / 40, 0, 1.05);
  return `<div class="hud-v hud-pg hud-pg-knit">${шапкаБеременности(б)}<div class="work">`
    + `<div class="rack" aria-hidden="true"><div class="cloth" style="--p:${ф(доля)}"><i class="tag"><b>${б.н ?? '?'}</b><small>из 40</small></i><i class="pin"></i></div>`
    + `<svg class="needles" viewBox="0 0 120 30"><path class="nd" d="M6 22 114 8"/><path class="nd" d="M6 8l108 14"/><circle class="knob" cx="6" cy="22" r="3.4"/><circle class="knob" cx="6" cy="8" r="3.4"/></svg>`
    + `<svg class="ball" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15"/><path d="M8 14c8 2 16 8 20 18M10 26c6-6 14-10 24-10M14 7c4 8 6 18 4 28M24 6c-2 8-8 14-18 18"/></svg><svg class="strand" viewBox="0 0 60 40" preserveAspectRatio="none"><path d="M0 2C20 6 30 30 60 36"/></svg><i class="basket"></i></div>`
    + `<div class="side"><p class="rows"><span>связано</span> <b>${б.н ?? 0}</b> <span>${склон(б.н ?? 0, 'ряд из 40', 'ряда из 40', 'рядов из 40')}</span></p>${низБеременности(б)}</div></div></div>`;
}

/** Росток: на подоконнике в расписном горшке растёт растение — семечко,
 *  всход, листья, бутон, цветок; стадия — по неделе. Солнце из окна, рядом
 *  лейка и линейка недель с отметкой. */
function беременностьРосток(б) {
  const w = б.н ?? 0;
  const стадия = w < 7 ? 0 : w < 14 ? 1 : w < 21 ? 2 : w < 28 ? 3 : w < 37 ? 4 : 5;
  const стебель = [0, 22, 40, 58, 72, 82][стадия];
  // Лист от стебля вбок: две дуги до кончика и обратно, в абсолютных координатах.
  const лист = (y, сторона, k) => `<path class="lf" style="--k:${k}" d="M60 ${y}C${60 + сторона * 6} ${y - 10} ${60 + сторона * 18} ${y - 12} ${60 + сторона * 24} ${y - 6}C${60 + сторона * 18} ${y + 2} ${60 + сторона * 8} ${y + 2} 60 ${y}Z"/>`;
  const листья = [[108, 1], [96, -1], [84, 1], [72, -1], [62, 1]].slice(0, [0, 2, 4, 5, 5, 5][стадия]).map(([y, с], k) => лист(y, с, k)).join('');
  const бут = стадия === 4 ? 20 : 14, ш = стадия === 4 ? 9 : 6, вр = 120 - стебель;
  const цветок = стадия >= 3 ? (стадия === 5 ? `<g transform="translate(60 ${вр})"><g class="bloom">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse rx="5" ry="10" transform="rotate(${a}) translate(0 -9)"/>`).join('')}<circle r="5"/></g></g>`
    : `<path class="bud" d="M60 ${вр - бут}C${60 + ш} ${вр - бут + 4} ${60 + ш} ${вр - 2} 60 ${вр}C${60 - ш} ${вр - 2} ${60 - ш} ${вр - бут + 4} 60 ${вр - бут}Z"/>`) : '';
  const СТАДИИ = ['семечко', 'всход', 'листья', 'бутон', 'бутон', 'цветок'];
  return `<div class="hud-v hud-pg hud-pg-sprout">${шапкаБеременности(б)}<div class="bay"><div class="sill"><i class="sun" aria-hidden="true"></i><div class="pot-wrap"><svg class="plant" viewBox="0 0 120 150" aria-hidden="true">`
    + `<path class="soil" d="M30 120h60l-2 6H32z"/>${стадия === 0 ? '<ellipse class="seed" cx="60" cy="118" rx="4" ry="2.6"/><path class="sprig" d="M60 116c0-3 2-5 4-6"/>' : `<path class="stem" d="M60 120C${стадия > 2 ? 56 : 60} ${120 - стебель * .5} ${стадия > 2 ? 64 : 60} ${120 - стебель * .8} 60 ${120 - стебель}"/>`}`
    + листья + цветок + `<path class="pot" d="M28 122h64l-8 26H36z"/><path class="paint" d="M34 132c8 4 14-4 20 0s12-4 20 0 8-2 12 0"/><circle class="dot" cx="46" cy="140" r="1.6"/><circle class="dot" cx="60" cy="141" r="1.6"/><circle class="dot" cx="74" cy="140" r="1.6"/><path class="rim" d="M26 118h68v6H26z"/></svg>`
    + `<svg class="can" viewBox="0 0 40 30" aria-hidden="true"><path class="tank" d="M8 10h18v16H8z"/><path class="spout" d="M26 14l12-8v3L28 20"/><path class="handle" d="M8 13c-6 0-6 10 0 10"/></svg>`
    + `<div class="ruler" aria-hidden="true">${[40, 30, 20, 10, 0].map(к => `<small>${к}</small>`).join('')}<i style="--p:${ф(огр(w / 40, 0, 1))}"></i></div>`
    + `</div></div><div class="txt"><p class="stage">${СТАДИИ[стадия]}</p>${низБеременности(б)}</div></div></div>`;
}

/** Неделя (минимализм): крупное число недели в тонком кольце из сорока
 *  делений, рядом — триместр, роды и отсчёт; ниже — размер и что дальше. */
function беременностьНеделя(б) {
  const w = б.н ?? 0, R0 = 30, Д = 2 * Math.PI * R0;
  const деления = Array.from({ length: 40 }, (_, i) => { const a = -Math.PI / 2 + (i / 40) * Math.PI * 2, r1 = 35, r2 = i % 13 === 0 ? 39 : 37.5;
    return `<path class="t${i < 13 ? 1 : i < 27 ? 2 : 3}${i < w ? ' on' : ''}" d="M${ф(40 + Math.cos(a) * r1)} ${ф(40 + Math.sin(a) * r1)}L${ф(40 + Math.cos(a) * r2)} ${ф(40 + Math.sin(a) * r2)}"/>`; }).join('');
  return `<div class="hud-v hud-pg hud-pg-week"><div class="top"><svg class="ring" viewBox="0 0 80 80" role="img" aria-label="${б.н === null ? 'Срок не назван' : б.н + '-я неделя из 40'}">`
    + `<circle class="track" cx="40" cy="40" r="${R0}"/><circle class="fill" cx="40" cy="40" r="${R0}" stroke-dasharray="${ф(Д * огр(w / 40, 0, 1))} ${ф(Д)}" transform="rotate(-90 40 40)"/>${деления}`
    + `<text x="40" y="44">${б.н === null ? '—' : б.н}</text><text class="u" x="40" y="55">нед.</text></svg>`
    + `<div class="meta">${б.триместр ? `<span class="hud-kp k-violet">${['', 'I', 'II', 'III'][б.триместр]} триместр</span>` : ''}${б.роды ? `<small>роды ${э(б.роды)}</small>` : ''}${б.отсчёт ? `<b class="${б.скоро ? 'is-soon' : ''}">${э(б.отсчёт)}</b>` : ''}</div></div>`
    + (б.размер ? `<p class="size">размером с <b>${э(б.размер[0])}</b> <small>${б.размер[1]}${б.размер[2] ? ' · ' + б.размер[2] : ''}</small></p>` : '')
    + (б.событие ? `<p class="ev">${э(б.событие)}</p>` : '')
    + (б.следующий ? `<p class="next">Дальше: <b>${б.следующий[1]}</b> — через ${б.следующий[0] - б.н} ${склон(б.следующий[0] - б.н, 'неделю', 'недели', 'недель')}</p>` : '') + `</div>`;
}

export function видБеременности(б, вид) {
  if (!б) return '';
  if (вид === 'mobile') return беременностьМобиль(б);
  if (вид === 'knit') return беременностьВязание(б);
  if (вид === 'sprout') return беременностьРосток(б);
  if (вид === 'week') return беременностьНеделя(б);
  return '';
}
