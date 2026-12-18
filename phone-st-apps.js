// hud-manager/phone-st-apps.js
//
// Папка «Phone-ST» в телефоне игрока: приложения форка (Tinder, Instagram,
// Twitch…) прямо в телефоне HUD. Всё внутри приложения — его кнопки, данные,
// генерация — делает сам Phone-ST: его экран переезжает в окно HUD целиком
// (движок форка, mountScreen) и возвращается к себе, когда окно закрыли.
// HUD рисует только папку, значки и рамку.
//
// Работает при движке форка (Ness Fork, mountScreen) и включённой настройке
// «Телефон Phone-ST — только в HUD». Приложения, которые в HUD уже есть
// (сообщения, звонки, банк, заметки…), в папку не идут: без дублей.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { движокPhoneST, экранPhoneSTвHUD } from './phone-st-link.js?v=23.90.100-species.1';
import { escapeHtml } from './utils.js?v=23.90.100-species.1';

/** Приложения форка, у которых в HUD есть своё: в папку не идут. */
export const ДВОЙНИКИ_PHONE_ST = new Set(['list', 'phone', 'contacts', 'bank', 'shop', 'maps', 'notes', 'calendar', 'settings', 'appearance']);

const цвет = (c) => (/^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? String(c) : '#7d8592');
const классЗначка = (c) => String(c || '').split(/\s+/).filter(к => /^fa-[a-z0-9-]+$/.test(к)).join(' ') || 'fa-solid fa-mobile-screen';

function движокОкна() {
  const д = движокPhoneST();
  return д && typeof д.apps === 'function' && typeof д.mountScreen === 'function' && typeof д.unmountScreen === 'function' ? д : null;
}

/** Приложения форка для папки: установленные в форке, без двойников. [] — папки нет. */
export function приложенияPhoneST() {
  const д = движокОкна();
  if (!д || !экранPhoneSTвHUD()) return [];
  try { return (д.apps() || []).filter(а => а && typeof а.id === 'string' && !ДВОЙНИКИ_PHONE_ST.has(а.id)); } catch (_) { return []; }
}

/** Значок приложения — как у форка: его цвет и его рисунок. */
const значокФорка = (а) => `<b class="hud-gp-ico" style="--gp-c:${цвет(а.color)}" aria-hidden="true"><i class="${классЗначка(а.iconClass || а.icon)}"></i></b>`;

/**
 * Плитка папки для домашнего экрана телефона (render/phone.js) или null.
 * icon — превью папки (первые 9 значков), body — сетка приложений и окно.
 */
export function папкаPhoneST() {
  const список = приложенияPhoneST();
  if (!список.length) return null;
  const превью = список.slice(0, 9).map(а => `<b style="--gp-c:${цвет(а.color)}"></b>`).join('');
  const плитки = список.map(а => `<button type="button" class="hud-gp-app" data-gp-app="${escapeHtml(а.id)}" title="${escapeHtml(а.description || а.name || а.id)}">${значокФорка(а)}<small>${escapeHtml(а.name || а.id)}</small></button>`).join('');
  return {
    id: 'phonest',
    label: 'Phone-ST',
    icon: `<span class="hud-gp-folder" aria-hidden="true">${превью}</span>`,
    titleIcon: '<span class="hud-gp-title-ico" aria-hidden="true"></span>',
    body: `<div class="hud-gp-apps"><div class="hud-gp-grid">${плитки}</div>`
      + '<p class="hud-gp-note">Приложения телефона Phone-ST. Всё внутри делает сам Phone-ST, HUD только показывает.</p></div>'
      + '<div class="hud-gp-window" hidden><div class="hud-gp-host"></div></div>',
  };
}

// ── Окно ───────────────────────────────────────────────────────────────
// Открытое окно одно на страницу: экран форка один. Состояние живёт здесь,
// а не в разметке: карточка HUD пересобирается (новое сообщение, перерисовка),
// и окно переезжает в новую карточку с тем же экраном форка.
let окно = null;        // { app, экран, host, потерян }
let опрос = 0;

const видно = (эл) => !!эл && эл.isConnected && эл.getClientRects().length > 0;

function вид(эл) { return эл && эл.closest ? эл.closest('.hud-phone-app-view[data-phone-view="phonest"]') : null; }

function показатьОкно(в, да) {
  в.classList.toggle('is-gp-window', да);
  const сетка = в.querySelector('.hud-gp-apps'), рамка = в.querySelector('.hud-gp-window');
  if (сетка) сетка.hidden = да;
  if (рамка) рамка.hidden = !да;
}

// Экраны форка свёрстаны под телефон шириной от ~330px (уже — у Twitter
// уезжает кнопка «отправить»), а телефон в карточке HUD на мобильном ~215px.
// Экран форка рисуется шириной ШИРИНА_ФОРКА и уменьшается масштабом (CSS zoom).
const ШИРИНА_ФОРКА = 330;
let следитьРазмер = null;
function подогнать(host) {
  const ш = host.clientWidth, в = host.clientHeight;
  if (!ш || !в) return;
  const м = Math.min(1, ш / ШИРИНА_ФОРКА);
  host.classList.toggle('is-zoomed', м < 1);
  host.style.setProperty('--hud-gp-z', String(м));
  host.style.setProperty('--hud-gp-w', `${ш / м}px`);
  host.style.setProperty('--hud-gp-h', `${в / м}px`);
}
function следить(host) {
  if (typeof ResizeObserver !== 'function') { подогнать(host); return; }
  следитьРазмер ??= new ResizeObserver((записи) => { for (const з of записи) подогнать(з.target); });
  следитьРазмер.disconnect();
  следитьРазмер.observe(host);
  подогнать(host);
}

// Цвета экрана нашего телефона — форк в окне красится ими (тема телефона, а не
// HUD: светлый телефон под тёмным HUD и наоборот). Берутся с готовой страницы:
// какие бы правила ни выбрали цвет, окно повторяет то, что видно рядом.
let холст = null;
function вHex(цвет) {
  try {
    холст ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    холст.clearRect(0, 0, 1, 1);
    холст.fillStyle = '#000';
    холст.fillStyle = String(цвет || '');
    холст.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = холст.getImageData(0, 0, 1, 1).data;
    return a ? '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('') : null; // прозрачный — null
  } catch (_) { return null; }
}
const яркость = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
export function краскиТелефона(в) {
  try { return снятьКраски(в); } catch (_) { return null; } // без красок окно всё равно открывается
}
function снятьКраски(в) {
  if (!в || !в.isConnected) return null;
  const cs = getComputedStyle(в);
  const text = вHex(cs.color);
  const accent = вHex(cs.getPropertyValue('--hud-phone-accent').trim() || '#de859f');
  let bg = null;
  for (let эл = в; эл && !bg; эл = эл.parentElement) {
    bg = вHex(getComputedStyle(эл).backgroundColor);
    if (эл.classList.contains('hud-phone-emulator')) break;
  }
  if (!text || !accent) return null;
  bg ||= яркость(text) > 0.5 ? '#121218' : '#f6f4f8';
  return { tone: яркость(bg) > яркость(text) ? 'light' : 'dark', text, accent, bg };
}
const подписьКрасок = (к) => (к ? `${к.tone}${к.text}${к.accent}${к.bg}` : '');

const экранДвижка = (д) => { try { const э = д.mounted() ? д.mountedScreen() : null; return э && !['home', 'lock'].includes(э) ? String(э) : null; } catch (_) { return null; } };

/**
 * Открыть приложение форка в окне папки. screen — экран форка (по умолчанию
 * само приложение); keep — экран не менять (уведомление форка уже выбрало).
 * Если экран форка уже в другом окне (карточку пересобрали), он просто
 * переезжает: без закрытия и без потери места внутри приложения.
 */
export function открытьПриложениеPhoneST(в, app, { keep = false, screen = null } = {}) {
  const д = движокОкна();
  const host = в && в.querySelector('.hud-gp-host');
  if (!д || !host) return false;
  // Экран форка один: открыли в другой карточке — в прежней снова сетка папки,
  // а не пустое окно без стрелки.
  const прежний = окно && вид(окно.host);
  if (прежний && прежний !== в && прежний.isConnected) показатьОкно(прежний, false);
  // Открыли с клавиатуры или касанием по плитке — фокус переедет на стрелку форка
  const фокусВПапке = typeof document !== 'undefined' && !!document.activeElement && в.contains(document.activeElement);
  показатьОкно(в, true);
  следить(host);
  let ок = false;
  const экран = keep ? null : (screen || app);
  // hideApps: App Store форка в окне не предлагает приложения, которые в HUD свои
  // palette: экран форка — в цветах нашего телефона
  const краски = краскиТелефона(в);
  const настройки = { hideApps: [...ДВОЙНИКИ_PHONE_ST], palette: краски };
  if (экран) настройки.screen = экран;
  try { ок = д.mountScreen(host, настройки) === true; } catch (e) { console.warn('[TavernOS HUD] Phone-ST: окно не открылось', e); }
  if (!ок) { показатьОкно(в, false); return false; }
  окно = { app: app || (окно && окно.app) || null, экран: экранДвижка(д), host, потерян: 0, краски: подписьКрасок(краски), фокус: фокусВПапке || !!(окно && окно.фокус) };
  if (!опрос) опрос = setInterval(сверитьОкно, 400);
  // Форк дорисовывает экран чуть позже — фокус после его кадра
  if (фокусВПапке) setTimeout(() => { try { if (окно && окно.host === host) (host.querySelector('#gp-back') || [...host.querySelectorAll('#gp-screen button')].find((к) => к.getClientRects().length))?.focus({ preventScroll: true }); } catch (_) { /* без фокуса */ } }, 80);
  return true;
}

/** Закрыть окно: экран форка — домой, в папке снова сетка. */
export function закрытьПриложениеPhoneST() {
  const д = движокОкна();
  const в = окно && вид(окно.host);
  const app = окно && окно.app;
  // Фокус был в окне (стрелка форка с клавиатуры) — вернётся на плитку приложения
  // (стрелку форк уже убрал, уходя домой, — тогда фокус на body)
  const активный = typeof document !== 'undefined' ? document.activeElement : null;
  const фокусВОкне = !!окно && !!активный && (окно.host.contains(активный) || (окно.фокус && активный === document.body));
  окно = null;
  clearInterval(опрос); опрос = 0;
  следитьРазмер?.disconnect();
  try { д?.unmountScreen(); } catch (_) { /* форк выгружен */ }
  if (в) показатьОкно(в, false);
  if (в && фокусВОкне && app) { try { в.querySelector(`.hud-gp-app[data-gp-app="${CSS.escape(app)}"]`)?.focus({ preventScroll: true }); } catch (_) { /* без фокуса */ } }
}

// Окно пропало из виду: карточку пересобрали (форк сохранил данные, пришло
// сообщение), вкладку сменили, вышли из папки. Если та же папка открыта в
// новой карточке — экран форка переезжает туда, на тот же экран. Иначе он
// уходит домой, а место запоминается: папка откроется снова в течение 4 с
// (перерисовка ещё идёт) — окно вернётся туда же.
export function сверитьОкноPhoneST() {
  if (!окно) { clearInterval(опрос); опрос = 0; return; }
  const д = движокОкна();
  if (!д) { забытьОкно(); return; }
  // Форк сам ушёл из окна (звонок, своё приложение HUD открыл своим экраном) —
  // в папке снова сетка, а не пустое место без стрелки.
  let наМесте = true;
  try { наМесте = д.mounted() === true; } catch (_) { /* старый форк */ }
  if (!наМесте && !окно.потерян) {
    const в = вид(окно.host);
    забытьОкно();
    if (в && в.isConnected) показатьОкно(в, false);
    return;
  }
  if (видно(окно.host)) {
    окно.потерян = 0;
    окно.экран = экранДвижка(д) || окно.экран;
    // Тему телефона сменили — окно перекрашивается (экран и место внутри те же)
    const краски = краскиТелефона(вид(окно.host));
    const подпись = подписьКрасок(краски);
    if (краски && подпись !== окно.краски) {
      окно.краски = подпись;
      try { д.mountScreen(окно.host, { palette: краски }); } catch (_) { /* форк выгружен */ }
    }
    return;
  }
  const старый = вид(окно.host);
  if (старый && старый.isConnected) показатьОкно(старый, false);
  const новый = [...document.querySelectorAll('.hud-phone-app-view.active[data-phone-view="phonest"]')].find(видно);
  if (новый) { открытьПриложениеPhoneST(новый, окно.app, { screen: экранДвижка(д) || окно.экран }); return; }
  // Первый тик без окна — ждём: карточку могли пересобрать, и новая ещё не готова.
  // Уход домой закрывает игру форка (казино, заказ), поэтому не с первого раза.
  if (!окно.потерян) { окно.потерян = Date.now(); return; }
  try { if (д.mounted()) д.unmountScreen(); } catch (_) { /* уже дома */ }
  if (Date.now() - окно.потерян > 4000) забытьОкно();
}
function забытьОкно() {
  окно = null;
  clearInterval(опрос); опрос = 0;
  следитьРазмер?.disconnect(); // не держит удалённую карточку
}
const сверитьОкно = сверитьОкноPhoneST;

/**
 * Уведомление или кнопка форка открывает его приложение: телефон HUD уже
 * показан (index.js), здесь — папка и окно в этом эмуляторе.
 */
export function приложениеPhoneSTвЭмуляторе(эмулятор, app) {
  if (!эмулятор || !app || ДВОЙНИКИ_PHONE_ST.has(app)) return false;
  const плитка = эмулятор.querySelector('.hud-phone-app[data-phone-app="phonest"]');
  if (!плитка) return false;
  эмулятор.classList.add('unlocked');
  плитка.click();
  const в = эмулятор.querySelector('.hud-phone-app-view[data-phone-view="phonest"]');
  return !!в && открытьПриложениеPhoneST(в, app, { keep: true });
}

// Нажатия: плитка в папке открывает окно; «Назад» в окне — к папке, а не
// на домашний экран. Перехват на захвате у window — раньше всех слушателей
// документа: общий «Назад» (events.js) иначе закрыл бы и саму папку.
function нажатие(e) {
  const t = e.target;
  if (!t || !t.closest) return;
  const плитка = t.closest('.hud-gp-app[data-gp-app]');
  if (плитка) {
    e.preventDefault(); e.stopPropagation();
    const в = вид(плитка);
    if (в) открытьПриложениеPhoneST(в, плитка.dataset.gpApp);
    return;
  }
  const назад = t.closest('.hud-phone-back');
  const в = назад && вид(назад);
  if (в && в.classList.contains('is-gp-window')) {
    e.preventDefault(); e.stopImmediatePropagation();
    закрытьПриложениеPhoneST();
  }
}
function клавиша(e) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const назад = e.target && e.target.closest ? e.target.closest('.hud-phone-back') : null;
  const в = назад && вид(назад);
  if (в && в.classList.contains('is-gp-window')) { e.preventDefault(); e.stopImmediatePropagation(); закрытьПриложениеPhoneST(); }
}

let слушаю = false;
/** Подключить нажатия и событие форка «домой» (index.js, один раз). */
export function подключитьПриложенияPhoneST() {
  if (слушаю || typeof window === 'undefined') return;
  слушаю = true;
  window.addEventListener('click', нажатие, true);
  window.addEventListener('keydown', клавиша, true);
}

/** Форк: внутри окна нажали «домой» или «закрыть» (событие home). */
export function домойИзPhoneST() { if (окно) закрытьПриложениеPhoneST(); }

/** Для тестов: что открыто в окне. */
export const окноPhoneST = () => (окно ? { app: окно.app } : null);
