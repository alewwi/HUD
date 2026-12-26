// hud-manager/crash-hint.js
//
// Телефон сам перезагрузил страницу, пока игрок смотрел карточку.
//
// Когда не хватает памяти, система закрывает страницу без предупреждения, и
// Таверна открывается заново. Игрок видит только «всё время перезагружается».
// Обычный уход со страницы и сворачивание приложения о себе сообщают, такое
// закрытие — нет. Поэтому при касании карточки ставим метку, при обычном уходе
// снимаем. Метка дождалась запуска — страницу закрыла система: говорим об этом и
// предлагаем режим без эффектов. Решает игрок, сами ничего не включаем.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings, безЭффектов } from './settings.js?v=23.91.21-species.1';
import { т } from './i18n.js?v=23.91.21-species.1';

const МЕТКА = 'hud_card_open_at', ОТКАЗ = 'hud_crash_hint_no';
const СВЕЖАЯ = 3 * 60 * 1000;          // касались карточки не раньше
const НЕ_СПРАШИВАТЬ = 7 * 86400000;    // после «Не сейчас»
const прочесть = (к) => { try { return Number(globalThis.localStorage?.getItem(к)) || 0; } catch (_) { return 0; } };
const записать = (к, v) => { try { if (v) globalThis.localStorage?.setItem(к, String(v)); else globalThis.localStorage?.removeItem(к); } catch (_) { /* в другой раз */ } };
const палец = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } };

/** Страницу закрыла система, а карточка была в руках? */
export const былСбой = (метка, сейчас = Date.now()) => метка > 0 && сейчас >= метка && сейчас - метка < СВЕЖАЯ;

function разметка() {
  const окно = document.createElement('div');
  окно.className = 'hud-erase-box';
  const абзац = (тег, текст, класс = '') => { const у = document.createElement(тег); у.textContent = т(текст); if (класс) у.className = класс; окно.append(у); };
  абзац('b', 'Страница перезагрузилась сама');
  абзац('p', 'Похоже, телефону не хватило памяти, пока была открыта карточка HUD.');
  абзац('p', 'Режим без эффектов облегчит карточки: без анимаций и матового стекла. Цвета, рисунки и всё содержимое останутся.');
  абзац('p', 'Вернуть можно в настройках HUD: «Если Таверна тормозит» → «Режим без эффектов».', 'is-note');
  return окно;
}

async function предложить(включить) {
  const ctx = window.SillyTavern?.getContext?.();
  if (typeof ctx?.callGenericPopup !== 'function' || !ctx.POPUP_TYPE) return;
  const ответ = await ctx.callGenericPopup(разметка(), ctx.POPUP_TYPE.CONFIRM, '', { okButton: т('Включить'), cancelButton: т('Не сейчас') });
  if (ответ) { записать(ОТКАЗ, 0); включить(); } else записать(ОТКАЗ, Date.now());
}

/** После запуска: проверить прошлый раз и следить за этим. включить — включает режим без эффектов. */
export function следитьЗаСбоями(включить, { ждать = 4000 } = {}) {
  if (typeof document === 'undefined' || !палец()) return false;
  const сбой = былСбой(прочесть(МЕТКА));
  записать(МЕТКА, 0);
  let метка = 0;
  const снять = () => { метка = 0; записать(МЕТКА, 0); };
  document.addEventListener('pointerdown', (e) => {
    const сейчас = Date.now();
    if (сейчас - метка < 5000 || !e.target?.closest?.('.hud-os-card, .hud-pf')) return;
    метка = сейчас;
    записать(МЕТКА, сейчас);
  }, { capture: true, passive: true });
  window.addEventListener('pagehide', снять);
  window.addEventListener('beforeunload', снять);
  document.addEventListener('visibilitychange', () => { if (document.hidden) снять(); });
  const отказ = прочесть(ОТКАЗ);
  if (!сбой || settings.noFx === 'on' || безЭффектов() || (отказ && Date.now() - отказ < НЕ_СПРАШИВАТЬ)) return false;
  setTimeout(() => { предложить(включить).catch(e => console.warn('[TavernOS HUD] подсказка о памяти', e)); }, ждать);
  return true;
}
