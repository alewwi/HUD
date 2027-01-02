/**
 * Нажатая плашка всплывает одна.
 *
 * В видах блоков нажатие на пилюлю, телеграмму, бусину или карточку поднимает
 * именно её: она выходит вперёд и оживает, соседки отступают, остальной вид
 * стоит. Второе нажатие или нажатие мимо возвращает всё на место.
 *
 * Плашка — это запись, рядом с которой есть такие же. Ищем её сами, от места
 * нажатия вверх: сначала ближайшую со своим фоном или рамкой, а если таких нет —
 * ближайшую строку списка. Поэтому новый вид ничего объявлять не должен.
 */

import { яркость } from '../contrast.js?v=23.91.44-species.1';

// Где плашки всплывают. Граф отношений и древо живут по своим правилам.
export const ВИДЫ_С_ПЛАШКАМИ = '.hud-v, .hud-v-bond, .hud-mv, .hud-health, .hud-marks, .hud-rep';
const НЕ_ЗДЕСЬ = '.hud-rel-graph, .hud-gr, .hud-ft, .hud-family-stage, .hud-xray-sheet, .hud-phone-mockup, .hud-phone-float, .hud-duel, .hud-fam, .hud-jv, .hud-kid-tracker';
// Свои дела у ссылок, полей и кнопок: нажали их — плашка не при чём.
const СВОЁ_ДЕЛО = 'a, button, input, select, textarea, label, summary, .hud-help-mark, .hud-v-spoil, [contenteditable="true"]';
// Кнопка, нажатие на которую — нажатие на саму запись (бусина, патрон).
const КНОПКА_ЗАПИСЬ = '[data-ob-lit], [data-ob-round] button';
// Запись, даже если она одна в своей группе: иначе поднялась бы вся группа.
const ВСЕГДА = '.hud-rl-book .entry, .hud-ob-beads li, .hud-ob-film .frame, .hud-v-gun-card, .hud-v-bm-tile, .hud-ob-pockets .group li';
// Повторяются, но это не записи: слова, деления шкал, подписи, лица, ручки.
const НЕ_ПЛАШКА = '.hud-vp-redact-w, .pips *, .hud-v-segments *, .hud-v-seg-scale *, .legend *, nav *, .corner, .cols > span, .att *, .hud-v-face, .hud-vp-door-face, .hud-sgrid-ring, '
  // стороны и половинки одной вещи
  + '.face, .side, .hud-wv .seg, .lcd .msg, .gauge, .hud-vp-pair-end, .hud-ill-row, .run, '
  // целые разделы и столбцы, внутри которых есть свои записи
  + '.hud-iv-pane, .hud-life-sec, .hud-cb-sec, .hud-v-gun-col, .hud-v-bm-area, .hud-ob-pockets .group, .hud-rl-book section';
const СТРОКИ = new Set(['LI', 'ARTICLE', 'FIGURE', 'DETAILS', 'SECTION', 'DIV']);
const НАДПИСИ = new Set(['I', 'B', 'S', 'U', 'EM', 'SMALL', 'STRONG', 'TIME', 'MARK']);
// Эти соседи — всегда одного рода, как бы их ни раскрасили классами.
const РОДНЯ = new Set(['LI', 'ARTICLE', 'FIGURE']);

// Род записи — первый класс без номера: d0, d1 и d2 — одно и то же.
const род = (у) => (РОДНЯ.has(у.tagName) ? '' : ((у.classList && [...у.classList].find(к => !/^(fx-|is-)/.test(к))) || '').replace(/\d+$/, ''));
function естьТакиеЖе(у) {
  const к = род(у);
  for (const с of у.parentElement ? у.parentElement.children : []) if (с !== у && с.tagName === у.tagName && род(с) === к) return true;
  return false;
}
function свойФон(у) {
  const с = getComputedStyle(у);
  if (с.backgroundImage !== 'none' || с.boxShadow !== 'none') return true;
  if (!/^(transparent|rgba\(.*, 0\))$/.test(с.backgroundColor)) return true;
  return ['Top', 'Left', 'Bottom'].filter(к => parseFloat(с['border' + к + 'Width']) > 0 && с['border' + к + 'Style'] !== 'none').length > 1;
}

// Тема Таверны отдаёт цвет и как rgb(…), и как oklab(…) — разбирает contrast.js.
export const светлый = (цвет) => { const я = яркость(String(цвет)); return !Number.isFinite(я) || я > .22; };

/** Плашка под нажатым местом или null. Сама запись-кнопка тоже считается. */
export function плашкаПод(узел) {
  if (!узел || !узел.closest) return null;
  const вид = узел.closest(ВИДЫ_С_ПЛАШКАМИ);
  if (!вид || !вид.closest('.hud-os-card') || узел.closest(НЕ_ЗДЕСЬ)) return null;
  const дело = узел.closest(СВОЁ_ДЕЛО);
  if (дело && вид.contains(дело) && !дело.matches(КНОПКА_ЗАПИСЬ)) return null;
  let строка = null;
  for (let у = узел; у && у !== вид; у = у.parentElement) {
    if (!(у instanceof HTMLElement) || !у.textContent.trim()) continue;
    if (у.matches(ВСЕГДА)) return у;
    if (у.matches(НЕ_ПЛАШКА) || !естьТакиеЖе(у)) continue;
    // Подписи и слова без своего имени — часть записи, а не запись.
    if (НАДПИСИ.has(у.tagName) || (у.tagName === 'SPAN' && !у.className) || getComputedStyle(у).display === 'inline') continue;
    if (свойФон(у)) return у;
    if (!строка && (СТРОКИ.has(у.tagName) || (у.tagName === 'P' && у.className))) строка = у;
  }
  return строка;
}

/** Опускает поднятую плашку. */
export function опустить(корень = document) {
  корень.querySelectorAll('.is-lift, .has-lift, .is-behind').forEach(у => у.classList.remove('is-lift', 'has-lift', 'is-behind', 'is-bare', 'is-tight'));
  // Бусина и кадр плёнки светятся, пока подняты (views-things.js).
  корень.querySelectorAll('.hud-ob-beads .is-lit, .hud-ob-film .is-lit').forEach(у => { у.classList.remove('is-lit'); у.querySelector('[data-ob-lit]')?.setAttribute('aria-pressed', 'false'); });
}

/**
 * Нажатие по карточке. Возвращает плашку, если нажали по ней (вид целиком
 * тогда оживать не должен), иначе null.
 */
export function поднять(e) {
  const узел = e && e.target;
  const плашка = плашкаПод(узел);
  if (!плашка) {
    // Нажали мимо: плашка ложится обратно. Кнопки внутри вида её не сбивают.
    // Раскрыли подробности рядом — это уже другая запись, поднятая ложится.
    const рядом = узел && узел.closest && узел.closest('summary') && !узел.closest('.is-lift');
    if (рядом || !(узел && узел.closest && узел.closest('.has-lift') && узел.closest(СВОЁ_ДЕЛО))) опустить();
    return null;
  }
  // Выделяют текст мышью — это не нажатие.
  const выбор = typeof getSelection === 'function' ? getSelection() : null;
  if (выбор && !выбор.isCollapsed && плашка.contains(выбор.anchorNode)) return плашка;
  const снова = плашка.classList.contains('is-lift');
  опустить();
  if (снова) return плашка;
  const к = род(плашка);
  const соседки = [...плашка.parentElement.children].filter(x => x !== плашка && x.tagName === плашка.tagName && род(x) === к);
  // Переход нужен и туда, и обратно, поэтому метка fx-lift остаётся насовсем.
  for (const x of [плашка, ...соседки]) x.classList.add('fx-lift');
  // Подъём — на одинаковые несколько пикселей и у бусины, и у строки во всю ширину.
  // В листаемом списке край режет прокрутка: поднимаем ровно на свободное место.
  let верх = 4, бок = 4;
  const п = плашка.getBoundingClientRect(), лента = плашка.closest('.is-capped:not(.is-cap-more)');
  if (лента && /auto|scroll/.test(getComputedStyle(лента).overflowY)) {
    const л = лента.getBoundingClientRect();
    верх = Math.max(0, Math.min(4, п.top - л.top - 2)); бок = Math.max(0, Math.min(4, п.left - л.left, л.right - п.right));
  }
  плашка.style.setProperty('--lift-y', (-верх).toFixed(1) + 'px');
  плашка.style.setProperty('--lift-s', (1 + Math.min(.07, 2 * бок / (плашка.offsetWidth || 120))).toFixed(4));
  // Строке, у которой плашки нет ни у самой, ни у вложенных частей, подкладываем свою.
  const голая = !свойФон(плашка) && ![...плашка.children].some(x => x instanceof HTMLElement && x.offsetWidth > плашка.offsetWidth * .5 && свойФон(x));
  // Подложка — против цвета текста: сцена бывает тёмной и на светлой теме.
  if (голая) плашка.style.setProperty('--lift-base', светлый(getComputedStyle(плашка.querySelector('b, p, span') || плашка).color) ? '#17121c' : '#fff');
  плашка.classList.toggle('is-tight', !!лента);
  void плашка.offsetWidth;
  плашка.classList.add('is-lift');
  плашка.classList.toggle('is-bare', голая);
  соседки.forEach(x => x.classList.add('is-behind'));
  // Стоять должно всё вокруг: метка и на самом виде, и на строке карточки.
  for (let у = плашка.closest(ВИДЫ_С_ПЛАШКАМИ); у && !у.classList.contains('hud-os-card'); у = у.parentElement) {
    if (!у.matches(ВИДЫ_С_ПЛАШКАМИ + ', .hud-row, .hud-key-block')) continue;
    у.classList.add('has-lift');
    у.classList.remove('fx-active', 'fx-tap');
  }
  return плашка;
}
