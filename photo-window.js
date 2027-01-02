// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Окна картинок — «Детали кадра» и проверка промпта (phone-image-gen.js). Лежат поверх
// Таверны, но под ассистентом. <dialog> с showModal() для этого не годится: он выше любого
// z-index, а всё вне его не нажимается — спросить ассистента можно было, только закрыв окно.
// Поэтому слой свой, и что делал <dialog>, делает он: затемнение, Escape, Tab по кругу, фокус назад.
import { guardTouchSwipe } from './utils.js?v=23.91.44-species.1';

const открытые = [];       // окна по порядку: последнее — сверху
let место = null;          // где сейчас окно ассистента (DOMRect) или null

const уАссистента = (узел) => !!узел?.closest?.('.hud-as-win, .hud-as-view, .hud-as-full');
const ЖИВЫЕ = 'button, input, select, textarea, summary, a[href]';
const видно = (у) => !у.disabled && (у.checkVisibility ? у.checkVisibility() : у.getClientRects().length > 0);

/** Снимок, чьё окно сейчас сверху, — или ''. */
export const снимокВОкне = () => открытые.at(-1)?.метка?.() || '';

/** Ассистента закрыли: фокус — окну под ним. */
export const фокусОкну = () => открытые.at(-1)?.focus({ preventScroll: true });

/** Ассистент открылся, сдвинулся (r — его место) или закрылся (null): окна встают рядом, а не под ним. */
export function потесниться(r) {
  место = r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom } : null;
  открытые.forEach(уместить);
  // Остальные окна HUD (правка блока, праздники, место…) только сдвигаем вбок, если сбоку им хватит места.
  const { слева, справа } = отступы();
  for (const окно of document.querySelectorAll('body > .hud-modal-overlay, body > .hud-be-overlay')) {
    окно.style.paddingLeft = слева ? Math.round(слева + 12) + 'px' : '';
    окно.style.paddingRight = справа ? Math.round(справа + 12) + 'px' : '';
  }
  return !!(слева || справа);
}
// Меньше этого окну не хватит: тогда лучше лежать под ассистентом целиком.
const ХВАТИТ = { w: 400, h: 170 };
const ТЕСНО = 420;
function отступы() {
  const W = window.innerWidth, H = window.innerHeight;
  let [сверху, справа, снизу, слева, h] = [0, 0, 0, 0, H];
  if (место) {
    const л = место.left, п = W - место.right, в = место.top, н = H - место.bottom;
    if (Math.max(л, п) >= ХВАТИТ.w) { if (л >= п) справа = W - место.left; else слева = место.right; }
    else if (Math.max(в, н) >= ХВАТИТ.h) { h = Math.max(в, н); if (в >= н) снизу = H - место.top; else сверху = место.bottom; }
  }
  return { сверху, справа, снизу, слева, h };
}
function уместить(окно) {
  const слой = окно.слой, { сверху, справа, снизу, слева, h } = отступы();
  слой.style.padding = [сверху, справа, снизу, слева].map(v => Math.round(v) + 'px').join(' ');
  слой.classList.toggle('is-tight', h < ТЕСНО);
  слой.classList.toggle('has-as', !!место);
}

function поКлавише(e) {
  const окно = открытые.at(-1);
  // Фокус у ассистента или в диалоге Таверны — клавиша не наша; на пустом месте — наша.
  if (!окно || e.isComposing || (!окно.contains(e.target) && e.target !== document.body && e.target !== document.documentElement)) return;
  // Рядом открыт ассистент, а фокус ни там ни тут: первым закрывается он, иначе пропал бы проверяемый промпт.
  if (e.key === 'Escape' && место && !окно.contains(e.target)) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); окно.close(); return; }
  if (e.key === 'Tab') {
    const ряд = [...окно.querySelectorAll(ЖИВЫЕ)].filter(видно), тут = document.activeElement;
    const край = e.shiftKey ? ряд[0] : ряд.at(-1);
    if (!ряд.length || (окно.contains(тут) && тут !== край && !(e.shiftKey && тут === окно))) return;
    e.preventDefault();
    (e.shiftKey ? ряд.at(-1) : ряд[0]).focus();
    return;
  }
  // Стрелки листают у Таверны свайпы: до неё клавиши отсюда не доходят.
  if (!окно.contains(e.target)) e.stopPropagation();
}
const поРазмеру = () => открытые.forEach(уместить);

/**
 * Окно: узел с open, returnValue, show(), close(итог) и onclose — как у <dialog>.
 * метка() — снимок, о котором окно; мимо — закрывать ли нажатием по затемнению.
 */
export function окноПоверх(класс, название, { метка = () => '', мимо = false } = {}) {
  const слой = document.createElement('div');
  слой.className = 'hud-shot-over';
  const окно = document.createElement('div');
  окно.className = класс;
  окно.tabIndex = -1;
  окно.setAttribute('role', 'dialog');
  окно.setAttribute('aria-label', название);
  слой.append(окно);
  guardTouchSwipe(слой);
  Object.assign(окно, { слой, метка, open: false, returnValue: '', onclose: null });

  окно.show = (фокус = окно) => {
    const был = открытые.indexOf(окно);
    if (был >= 0) открытые.splice(был, 1);
    if (!открытые.length) { window.addEventListener('keydown', поКлавише, true); window.addEventListener('resize', поРазмеру); }
    открытые.push(окно);
    if (!окно.open) окно.returnValue = '';
    окно.open = true;
    уместить(окно);
    document.body.append(слой);
    // Пишут ассистенту — поле у них не отбираем.
    if (!уАссистента(document.activeElement)) фокус.focus({ preventScroll: true });
  };
  окно.close = (итог = '') => {
    if (!окно.open) return;
    окно.open = false;
    окно.returnValue = итог;
    открытые.splice(открытые.indexOf(окно), 1);
    if (!открытые.length) { window.removeEventListener('keydown', поКлавише, true); window.removeEventListener('resize', поРазмеру); }
    слой.remove();
    окно.onclose?.();
  };
  // Выделение текста, которое закончилось снаружи, окно не закрывает.
  let снаружи = false;
  слой.addEventListener('pointerdown', (e) => { снаружи = e.target === слой; });
  слой.addEventListener('click', (e) => { if (мимо && снаружи && e.target === слой) окно.close(); });
  слой.addEventListener('keydown', (e) => e.stopPropagation());
  return окно;
}
