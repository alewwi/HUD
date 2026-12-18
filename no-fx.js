// hud-manager/no-fx.js
//
// Режим без эффектов (settings.noFx: auto | on | off) — для слабых компьютеров.
//
// Когда браузер рисует без видеокарты (выключено аппаратное ускорение, слетел
// драйвер), каждый кадр считает процессор. Живой пейзаж, стекло и сотня слоёв
// одной раскрытой карточки превращали кадр из 7 мс в 140, и тормозило всё окно:
// печать, панели Таверны, прокрутка. Число карточек роли не играло.
//
// Здесь три вещи:
// 1. Узнать, есть ли видеокарта, — по имени рисовальщика WebGL.
// 2. Заметить, что кадры не успевают, хотя видеокарта есть (старый ноутбук).
// 3. Остановить движение: правила HUD «система просит меньше движения» действуют
//    так, будто она и правда просит. Неподвижный кадр каждого блока в них уже
//    продуман; остальное досказывает css/no-fx.css. Меняется только CSSOM листов
//    HUD, выключение возвращает всё как было.
//
// Размытие, которое прячет текст (сны, секреты), не трогаем: оно не украшение.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings, ЖЕЛЕЗО, КЛЮЧ_ЖЕЛЕЗА, КЛЮЧ_ЖЕЛЕЗА_КОГДА, безЭффектов } from './settings.js?v=23.90.100-species.1';

const КЛЮЧ_СЕАНСА = 'hud_gpu_checked';
const КЛЮЧ_СКАЗАНО = 'hud_no_fx_told';
const прочесть = (склад, к) => { try { return склад()?.getItem(к) || ''; } catch (_) { return ''; } };
const записать = (склад, к, v) => { try { склад()?.setItem(к, v); } catch (_) { /* в другой раз */ } };
const диск = () => globalThis.localStorage, сеанс = () => globalThis.sessionStorage;
const авто = () => (settings.noFx || 'auto') === 'auto';

// Ответ поменялся: '' — всё в порядке, 'gpu' — видеокарты нет, 'slow' — не успевает.
function запомнить(почему, поменялось) {
  записать(диск, КЛЮЧ_ЖЕЛЕЗА, почему);
  // «Не успевает» помним три дня (settings.js, СРОК_НЕ_УСПЕВАЕТ): нужна дата вывода.
  if (почему === 'slow') { if (ЖЕЛЕЗО.почему !== 'slow' || !прочесть(диск, КЛЮЧ_ЖЕЛЕЗА_КОГДА)) записать(диск, КЛЮЧ_ЖЕЛЕЗА_КОГДА, String(Date.now())); }
  else записать(диск, КЛЮЧ_ЖЕЛЕЗА_КОГДА, '');
  if (почему === ЖЕЛЕЗО.почему) return;
  ЖЕЛЕЗО.почему = почему;
  // Объяснить, почему всё замерло, — один раз на каждую причину.
  const впервые = !!почему && прочесть(диск, КЛЮЧ_СКАЗАНО) !== почему;
  if (почему) записать(диск, КЛЮЧ_СКАЗАНО, почему);
  поменялось(впервые, почему);
}

// --- Видеокарта ----------------------------------------------------------------
const ПРОГРАММНЫЕ = /swiftshader|llvmpipe|softpipe|software|basic render|\bwarp\b/i;

/** Имя рисовальщика WebGL говорит, что рисует процессор? */
export const рисуетПроцессор = (имя) => ПРОГРАММНЫЕ.test(String(имя || ''));

/** true — видеокарты нет, false — есть, null — не узнать. */
export function проверитьВидеокарту(док = document, агент = navigator.userAgent || '') {
  try {
    const холст = док.createElement('canvas');
    холст.width = холст.height = 1;
    const gl = холст.getContext('webgl');
    // В Chrome и Edge WebGL пропадает вместе с видеокартой. В Firefox его выключают и ради приватности.
    if (!gl) return /Chrome\//.test(агент) ? true : null;
    const имя = gl.getExtension('WEBGL_debug_renderer_info');
    const ответ = рисуетПроцессор(gl.getParameter(имя ? имя.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ответ;
  } catch (_) { return null; }
}

/** Есть видеокарта — за сеанс вкладки проверяем раз: холст WebGL сам стоит до трети секунды. */
export function сверитьВидеокарту(поменялось, проверка = проверитьВидеокарту) {
  if (!авто()) return;
  if (ЖЕЛЕЗО.почему !== 'gpu' && прочесть(сеанс, КЛЮЧ_СЕАНСА)) return;
  const нет = проверка();
  if (нет === null) return;
  записать(сеанс, КЛЮЧ_СЕАНСА, '1');
  // «Не успевает» видеокарта сама по себе не отменяет: её наличие мы и так знали.
  if (нет) запомнить('gpu', поменялось); else if (ЖЕЛЕЗО.почему === 'gpu') запомнить('', поменялось);
}

// --- Кадры -----------------------------------------------------------------------
// Считаем кадры только там, где эффекты и играют: мышь или палец на карточке.
// Окно — секунда. Три плохих окна подряд — машина не тянет. Один рывок (сборка
// карточки, сеть) в среднее не попадает: смотрим серединный кадр, а не худший.
// Пять хороших подряд — тянет: дальше смотрим редко, чтобы не греть телефон.
const ОКНО = 1000, ПЛОХОЙ_КАДР = 70, ПОДРЯД = 3, ХВАТИТ = 5, НЕ_РАНЬШЕ = 15000, ПЕРЕРЫВ = 1500, РЕДКО = 300000;
// Пока модель пишет ответ, страница занята им: о видеокарте это ничего не говорит.
const модельПишет = () => document.body?.dataset?.generating === 'true';

/** Окно кадров (мс между ними) плохое? Пустое и слишком редкое (вкладку спрятали) — не в счёт: null. */
export function окноПлохое(кадры) {
  const г = кадры.filter(x => x > 0 && x < 2000).sort((a, b) => a - b);
  if (г.length < 4) return null;
  return г[Math.floor(г.length / 2)] >= ПЛОХОЙ_КАДР;
}

function следитьЗаКадрами(поменялось) {
  let идёт = false, подряд = 0, хороших = 0, отдых = 0;
  const начало = performance.now();
  const мера = () => {
    идёт = true;
    const кадры = [], с = performance.now();
    let прошлый = 0;
    const шаг = (t) => {
      if (прошлый) кадры.push(t - прошлый);
      прошлый = t;
      if (performance.now() - с < ОКНО) { requestAnimationFrame(шаг); return; }
      идёт = false;
      отдых = performance.now() + ПЕРЕРЫВ;
      const плохо = document.hidden || модельПишет() ? null : окноПлохое(кадры);
      if (плохо === null) return;
      подряд = плохо ? подряд + 1 : 0;
      хороших = плохо ? 0 : хороших + 1;
      if (хороших >= ХВАТИТ) отдых = performance.now() + РЕДКО;
      if (подряд < ПОДРЯД) return;
      подряд = 0;
      if (авто() && !ЖЕЛЕЗО.почему) запомнить('slow', поменялось);
    };
    requestAnimationFrame(шаг);
  };
  const движение = (e) => {
    if (идёт || ЖЕЛЕЗО.почему || document.hidden || !авто() || модельПишет()) return;
    const сейчас = performance.now();
    // Запуск и открытие чата тяжелы сами по себе.
    if (сейчас < отдых || сейчас - начало < НЕ_РАНЬШЕ) return;
    if (e.target && e.target.closest && e.target.closest('.hud-os-card')) мера();
  };
  // На телефоне эффекты включает касание: движения после него может и не быть.
  for (const с of ['pointermove', 'pointerdown']) document.addEventListener(с, движение, { passive: true });
}

let сверить = null; // есть после следитьЗаЖелезом

/** Настройку вернули на «авто»: прошлый вывод «не успевает» забыть и присмотреться заново. */
export function присмотретьсяЗаново() {
  if (ЖЕЛЕЗО.почему === 'slow') ЖЕЛЕЗО.почему = '';
  записать(диск, КЛЮЧ_ЖЕЛЕЗА, ЖЕЛЕЗО.почему);
  записать(сеанс, КЛЮЧ_СЕАНСА, '');
  // Запускались с «включить» или «выключить» — видеокарту ещё не смотрели.
  if (сверить) setTimeout(сверить, 0);
}

/** После запуска, когда странице нечего делать. */
export function следитьЗаЖелезом(поменялось) {
  if (typeof document === 'undefined') return;
  const начать = () => { try { сверитьВидеокарту(поменялось); } catch (e) { console.warn('[TavernOS HUD] видеокарта', e); } };
  сверить = начать;
  setTimeout(() => { if (typeof requestIdleCallback === 'function') requestIdleCallback(начать, { timeout: 5000 }); else начать(); }, 2500);
  try { следитьЗаКадрами(поменялось); } catch (e) { console.warn('[TavernOS HUD] кадры', e); }
}

// --- Движение --------------------------------------------------------------------
/** Условие @media → то же, будто система просит меньше движения; null — оно не про движение. */
export function медиаБезДвижения(текст) {
  const s = String(текст || '');
  if (!/prefers-reduced-motion/i.test(s) || /\bnot\b/i.test(s)) return null;
  const части = s.split(',').map(ч => {
    const условия = ч.trim().split(/\s+and\s+/i);
    if (условия.some(у => /prefers-reduced-motion\s*:\s*no-preference/i.test(у))) return '';
    return условия.filter(у => !/prefers-reduced-motion/i.test(у)).join(' and ') || 'all';
  }).filter(Boolean);
  return части.length ? части.join(', ') : 'not all';
}

const ПАПКА = (() => { try { return new URL('./', import.meta.url).href; } catch (_) { return ''; } })();
const наш = (адрес) => !!ПАПКА && typeof адрес === 'string' && адрес.startsWith(ПАПКА);
let включено = false, слушаем = false;
let пройдены = new WeakSet();
let подменено = [];                 // [правило, прежнее условие]

function обойти(правила) {
  for (const п of правила) {
    if (п.media && typeof п.media.mediaText === 'string' && !п.styleSheet) {
      const было = п.media.mediaText, н = медиаБезДвижения(было);
      if (н !== null && н !== было) { п.media.mediaText = н; подменено.push([п, было]); }
    }
    if (п.cssRules && п.cssRules.length && !п.selectorText) обойти(п.cssRules);
  }
}
function пройтиЛисты() {
  for (const лист of document.styleSheets) {
    if (пройдены.has(лист) || !наш(лист.href)) continue;
    try { обойти(лист.cssRules); пройдены.add(лист); } catch (_) { /* ещё грузится: придёт load */ }
  }
}

/** Движение HUD — по режиму: остановить или вернуть. */
export function сверитьДвижение() {
  if (typeof document === 'undefined' || !document.head || !document.styleSheets) return;
  if (безЭффектов()) {
    if (!слушаем) {
      слушаем = true;
      // Файлы стилей приезжают по одному и по мере надобности.
      document.head.addEventListener('load', (e) => { if (включено && e.target?.tagName === 'LINK' && наш(e.target.href)) пройтиЛисты(); }, true);
    }
    включено = true;
    пройтиЛисты();
    return;
  }
  if (!включено) return;
  включено = false;
  for (const [п, было] of подменено) { try { п.media.mediaText = было; } catch (_) { /* лист уже снят */ } }
  подменено = [];
  пройдены = new WeakSet();
}
