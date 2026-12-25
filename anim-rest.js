// hud-manager/anim-rest.js
//
// Стоящие анимации без слоёв видеокарты — на телефоне.
//
// Украшения HUD стоят, пока их не тронуть: animation-play-state: paused. Но для
// браузера анимация на паузе всё ещё действует, и под каждую он держит отдельный
// слой. На одной раскрытой карточке их выходило под три сотни; айфону не хватало
// памяти, и он перезагружал страницу. Под доигравшую Safari слой не держит (Chrome
// держит, пока она что-то показывает: на Android выигрыша почти нет, но и вреда).
//
// Поэтому стоящую переводим в «доиграла» на том самом кадре, где она замерла:
// ноль повторов, а начало отсчёта — текущее место. Вид не меняется ни на точку.
// Коснулись — CSS снова её запускает, браузер сообщает finish, и мы возвращаем ей
// повторы: движение идёт дальше с того же кадра.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { безЭффектов } from './settings.js?v=23.91.20-species.1';

// Сводка хода (.hud-sum-sec) лежит в тексте сообщения, вне карточки; X-ray крупно
// (.hud-xray-sheet, render/xray-full.js) — в окне в <body>.
const ГДЕ = '.hud-os-card, .hud-pf, .hud-sum-sec, .hud-xray-sheet';
// Полоса трека на паузе показывает место в песне, её ведёт плеер.
const КРОМЕ = '.hud-music, .hud-mphone, .hud-music-float';
// Только эти свойства браузер выносит в отдельный слой.
const СЛОЙНЫЕ = ['transform', 'translate', 'scale', 'rotate', 'opacity', 'filter', 'backdropFilter', 'offsetDistance', 'offsetPath'];

const слойные = new Map();       // имя анимации → нужен ли ей слой
const стоят = new WeakSet();     // анимации, которые мы остановили
const глушить = new Map();       // «имя|псевдоэлемент» → [[узел, до какого времени]]
let трогали = false;             // хоть раз меняли: есть что сбрасывать

const палец = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } };
const ключСобытия = (имя, псевдо) => имя + '|' + (псевдо || '');

function нуженСлой(а) {
  const имя = а.animationName;
  if (!слойные.has(имя)) {
    let да = false;
    try { да = а.effect.getKeyframes().some(к => СЛОЙНЫЕ.some(с => с in к)); } catch (_) { /* не узнать — не трогаем */ }
    слойные.set(имя, да);
  }
  return слойные.get(имя);
}

/** Сколько повторов прошло к этому мигу; null — анимация ещё не началась или уже доиграла. */
export function местоАнимации(время, т) {
  const длина = Number(т.duration);
  if (время == null || !(длина > 0)) return null;
  const прошло = Number(время) - (т.delay || 0);
  if (!(прошло >= 0) || прошло >= длина * т.iterations) return null;
  return (т.iterationStart || 0) + прошло / длина;
}

/** Значение для этой анимации из списка CSS через запятую: короткий список идёт по кругу. */
export function изСписка(список, номер) {
  const все = String(список || '').split(',').map(x => x.trim());
  return все[Math.max(0, номер) % все.length] || '';
}

/** Остановить: тот же кадр, но для браузера анимация уже доиграла. */
export function остановить(а) {
  if (стоят.has(а) || а.playState !== 'paused' || а.pending || !а.animationName || !а.effect) return false;
  const узел = а.effect.target;
  if (!узел || !узел.closest || !узел.closest(ГДЕ) || узел.closest(КРОМЕ) || !нуженСлой(а)) return false;
  const место = местоАнимации(а.currentTime, а.effect.getTiming());
  if (место === null) return false;
  // Браузер сочтёт это концом анимации и пришлёт animationend. Конца не было.
  const к = ключСобытия(а.animationName, а.effect.pseudoElement);
  if (!глушить.has(к)) глушить.set(к, []);
  глушить.get(к).push([узел, Date.now() + 2000]);
  а.effect.updateTiming({ iterations: 0, iterationStart: место, fill: 'both' });
  стоят.add(а);
  трогали = true;
  а.addEventListener('finish', () => пустить(а), { once: true });
  return true;
}

/** Вернуть повторы и заливку, какие сейчас велит CSS. */
export function пустить(а) {
  if (!стоят.has(а)) return;
  стоят.delete(а);
  const узел = а.effect && а.effect.target;
  if (!узел) return;
  // Метка о ложном конце больше не нужна: следующий конец будет настоящим.
  const к = ключСобытия(а.animationName, а.effect.pseudoElement), метки = глушить.get(к), i = метки ? метки.findIndex(([у]) => у === узел) : -1;
  if (i >= 0) { метки.splice(i, 1); if (!метки.length) глушить.delete(к); }
  const с = getComputedStyle(узел, а.effect.pseudoElement || null);
  const номер = String(с.animationName || '').split(',').map(x => x.trim()).indexOf(а.animationName);
  const раз = изСписка(с.animationIterationCount, номер);
  а.effect.updateTiming({
    iterations: раз === 'infinite' ? Infinity : (Number.isFinite(parseFloat(раз)) ? parseFloat(раз) : 1),
    iterationStart: 0,
    fill: изСписка(с.animationFillMode, номер) || 'none',
  });
}

/** Пройти по стоящим анимациям карточек. Возвращает, сколько остановлено. */
export function успокоить() {
  if (typeof document === 'undefined' || typeof document.getAnimations !== 'function' || document.hidden) return 0;
  if (!палец() || безЭффектов()) return 0;
  let n = 0;
  for (const а of document.getAnimations()) { try { if (остановить(а)) n++; } catch (_) { /* эта остаётся как была */ } }
  // Забыть метки, для которых событие так и не пришло.
  if (n) setTimeout(() => { for (const [к, с] of глушить) { const ж = с.filter(([, до]) => до > Date.now()); if (ж.length) глушить.set(к, ж); else глушить.delete(к); } }, 2500);
  return n;
}

let таймер = 0;
/** Чуть погодя: карточка собралась или её тронули, и часть движения встала. */
export function успокоитьПозже(мс = 900) {
  if (typeof document === 'undefined') return;
  clearTimeout(таймер);
  таймер = setTimeout(() => { if (typeof requestIdleCallback === 'function') requestIdleCallback(() => успокоить(), { timeout: 1500 }); else успокоить(); }, мс);
}

/**
 * Включили режим без эффектов: его CSS задаёт свои повторы, а у анимаций, которые мы
 * трогали, CSS их больше не меняет. Заводим анимации карточек заново.
 */
export function сброситьАнимации() {
  if (!трогали || typeof document === 'undefined') return;
  трогали = false;
  const стиль = document.createElement('style');
  const с = ГДЕ.split(', ').flatMap(к => ['', '::before', '::after', ' *', ' *::before', ' *::after'].map(х => к + х)).join(',');
  стиль.textContent = `${с}{animation:none !important}`;
  document.head.append(стиль);
  document.getAnimations?.(); // пересчитать стили сейчас, пока правило действует
  стиль.remove();
}

/** Событие animationend — от нашей остановки, а не настоящий конец? */
export function ложныйКонец(e) {
  const к = ключСобытия(e.animationName, e.pseudoElement), список = глушить.get(к);
  const i = список ? список.findIndex(([узел, до]) => узел === e.target && до > Date.now()) : -1;
  if (i < 0) return false;
  список.splice(i, 1);
  if (!список.length) глушить.delete(к);
  return true;
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  // На window и на погружении — раньше всех, кто ждёт конца анимации.
  window.addEventListener('animationend', (e) => { if (ложныйКонец(e)) e.stopImmediatePropagation(); }, true);
  // Касание могло и включить движение, и поставить его на паузу, и открыть вкладку.
  window.addEventListener('click', () => успокоитьПозже(), { capture: true, passive: true });
  window.addEventListener('pointerup', () => успокоитьПозже(), { capture: true, passive: true });
  // «Уменьшение движения» переключили на ходу: его CSS тоже задаёт свои повторы.
  try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => { сброситьАнимации(); успокоитьПозже(); }); } catch (_) { /* старый браузер */ }
}
