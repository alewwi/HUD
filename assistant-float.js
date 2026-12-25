// hud-manager/assistant-float.js
//
// Плавающая кнопка ассистента. Лежит поверх чата, а не в карточке HUD: карточка
// при свайпе и новом ответе пересобирается, а разговор с ассистентом идёт дальше.
// Кнопку можно перетащить; место у телефона и компьютера своё. Само окно —
// render/assistant.js, грузится по первому нажатию.

import { settings } from './settings.js?v=23.91.19-species.1';
import { ЗНАЧКИ } from './render/assistant-parts.js?v=23.91.19-species.1';
import { т } from './i18n.js?v=23.91.19-species.1';

const ПОРОГ = 6;            // сдвиг пальца, после которого это перетаскивание, а не нажатие
const ПОЛЯ = 6;             // кнопка не подходит к краю окна ближе
const ЗАЗОР = 10;

let с = null;               // из index.js: контекст(), сохранить(), нажали()
let кнопка = null, значок = null;
let вид = { открыто: false, думает: false, новых: 0 };
const подписки = [];
const таймеры = [];

const размер = () => (кнопка && кнопка.offsetWidth) || 50;
// Телефон, повёрнутый боком, шире 600px, но остаётся телефоном.
const экран = () => (window.innerWidth <= 600 || (Math.min(window.innerWidth, window.innerHeight) <= 600 && !!window.matchMedia?.('(pointer: coarse)').matches) ? 'narrow' : 'wide');
const прижать = (x, y) => ({
  x: Math.round(Math.max(ПОЛЯ, Math.min(x, window.innerWidth - размер() - ПОЛЯ))),
  y: Math.round(Math.max(ПОЛЯ, Math.min(y, window.innerHeight - размер() - ПОЛЯ))),
});

/** Включить или, если уже есть, поставить кнопку по настройкам. */
export function включить(связь) {
  с = связь;
  if (кнопка) { разложить(); показать(); return; }
  кнопка = document.createElement('button');
  кнопка.type = 'button';
  кнопка.id = 'hud-as-fab';
  кнопка.className = 'hud-as-fab';
  кнопка.innerHTML = ЗНАЧКИ.ассистент + '<span class="hud-as-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="hud-as-badge" hidden></span>';
  значок = кнопка.querySelector('.hud-as-badge');
  document.body.appendChild(кнопка);
  кнопка.addEventListener('pointerdown', тянуть);
  кнопка.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); с.нажали(); });
  // Касания кнопки — её собственные: ни свайп Таверны, ни закрытие её панелей тут ни при чём.
  for (const тип of ['touchstart', 'touchmove', 'touchend']) кнопка.addEventListener(тип, e => e.stopPropagation(), { passive: true });
  for (const тип of ['mousedown', 'click']) кнопка.addEventListener(тип, e => e.stopPropagation());
  window.addEventListener('resize', разложить, { passive: true });
  const ctx = с.контекст();
  const ист = ctx?.eventSource, типы = ctx?.event_types || ctx?.eventTypes || {};
  if (ист && типы.CHAT_CHANGED) { ист.on(типы.CHAT_CHANGED, показать); подписки.push([ист, типы.CHAT_CHANGED]); }
  разложить();
  показать();
  // Кнопки телефонов — своего и Phone-ST — могут появиться позже: разводим ещё раз.
  for (const мс of [1500, 5000]) таймеры.push(setTimeout(разложить, мс));
}

export function выключить() {
  if (!кнопка) return;
  таймеры.splice(0).forEach(clearTimeout);
  for (const [ист, тип] of подписки.splice(0)) { try { (ист.removeListener || ист.off).call(ист, тип, показать); } catch (_) { /* уже снята */ } }
  window.removeEventListener('resize', разложить);
  кнопка.remove();
  кнопка = значок = null;
}

/** Что с окном: открыто, думает, сколько ответов ждёт. */
export function состояние(новое) { вид = новое; показать(); }

function показать() {
  if (!кнопка) return;
  const ctx = с.контекст();
  let чат = '';
  try { чат = String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { чат = ''; }
  const была = !кнопка.hidden;
  кнопка.hidden = !чат || вид.открыто;
  просветить();
  if (!была && !кнопка.hidden) разложить();
  кнопка.classList.toggle('is-busy', вид.думает);
  кнопка.classList.toggle('has-new', вид.новых > 0);
  значок.hidden = !вид.новых;
  значок.textContent = вид.новых > 9 ? '9+' : String(вид.новых || '');
  const имя = вид.новых ? `${т('Ассистент ответил')}: ${вид.новых}` : вид.думает ? т('Ассистент думает') : т('Ассистент');
  кнопка.setAttribute('aria-label', имя);
  кнопка.title = `${имя}. ${т('Кнопку можно перетащить')}`;
}

// Фон кнопки прозрачен так же, как фон окна; сам значок — всегда плотный.
function просветить() {
  const м = settings.assistantWin && settings.assistantWin[экран() === 'narrow' ? 'окошко' : 'широкое'];
  const v = Math.max(0, Math.min(100, Number(м && м.прозрачно) || 0));
  кнопка.classList.toggle('is-sheer', v > 0);
  кнопка.style.setProperty('--as-solid', String(1 - v / 100));
}

/* --- Место ---------------------------------------------------------------------- */
// Запомненное — доли окна (центр кнопки): после поворота экрана она там же относительно краёв.
function место() {
  const п = settings.assistantFloatPos && settings.assistantFloatPos[экран()];
  if (п && Number.isFinite(п.x) && Number.isFinite(п.y)) return прижать(п.x * window.innerWidth - размер() / 2, п.y * window.innerHeight - размер() / 2);
  return прижать(window.innerWidth - размер() - 14, Math.round(window.innerHeight * 0.48));
}
const поставить = ({ x, y }) => { кнопка.style.left = x + 'px'; кнопка.style.top = y + 'px'; };

function разложить() {
  if (!кнопка) return;
  просветить();
  // Не лечь на кнопки телефонов: встаём под них, а нет места — над ними.
  const чужие = ['hud-pf-btn', 'gp-fab'].map(id => document.getElementById(id)).filter(у => у && у.getClientRects().length && !у.classList.contains('gp-hidden')).map(у => у.getBoundingClientRect());
  const задеты = (м) => чужие.find(r => м.x < r.right + ЗАЗОР && м.x + размер() > r.left - ЗАЗОР && м.y < r.bottom + ЗАЗОР && м.y + размер() > r.top - ЗАЗОР);
  let м = место();
  for (let i = 0; i < 4; i++) {
    const r = задеты(м);
    if (!r) break;
    const ниже = прижать(м.x, r.bottom + ЗАЗОР), выше = прижать(м.x, r.top - ЗАЗОР - размер());
    м = задеты(ниже) ? (задеты(выше) ? прижать(м.x - размер() - ЗАЗОР, м.y) : выше) : ниже;
  }
  поставить(м);
}

// После касания браузер досылает mousedown и click туда, где палец был. Окно к этому
// времени уже открыто, и под пальцем — его кнопка: она нажималась сама.
function заглушитьЭхо() {
  const типы = ['mousedown', 'mouseup', 'click'];
  const снять = () => типы.forEach(тип => window.removeEventListener(тип, глушить, true));
  const глушить = (e) => { if (!e.isTrusted) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'click') снять(); };
  типы.forEach(тип => window.addEventListener(тип, глушить, { capture: true, passive: false }));
  setTimeout(снять, 450);
}

// Сдвинули дальше порога — кнопка едет за пальцем и запоминает место; нет — это нажатие.
function тянуть(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  e.stopPropagation();
  const x0 = e.clientX, y0 = e.clientY, r = кнопка.getBoundingClientRect();
  let сдвиг = false;
  try { кнопка.setPointerCapture(e.pointerId); } catch (_) { /* указатель уже отпущен */ }
  const ход = (ev) => {
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!сдвиг && Math.hypot(dx, dy) < ПОРОГ) return;
    if (!сдвиг) { сдвиг = true; кнопка.classList.add('is-dragging'); }
    поставить(прижать(r.left + dx, r.top + dy));
  };
  const конец = (ev) => {
    кнопка.removeEventListener('pointermove', ход);
    for (const тип of ['pointerup', 'pointercancel']) кнопка.removeEventListener(тип, конец);
    кнопка.classList.remove('is-dragging');
    if (!сдвиг) { if (ev.type === 'pointerup') { if (ev.pointerType !== 'mouse') заглушитьЭхо(); с.нажали(); } return; }
    const к = кнопка.getBoundingClientRect();
    settings.assistantFloatPos = { ...(settings.assistantFloatPos || {}), [экран()]: { x: +((к.left + размер() / 2) / window.innerWidth).toFixed(4), y: +((к.top + размер() / 2) / window.innerHeight).toFixed(4) } };
    с.сохранить();
  };
  кнопка.addEventListener('pointermove', ход);
  for (const тип of ['pointerup', 'pointercancel']) кнопка.addEventListener(тип, конец);
}
