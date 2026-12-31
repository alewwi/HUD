// swipe-away.js
//
// Уведомление и плашку об ошибке можно смахнуть пальцем (уведомление — и мышью).
// Едет само за пальцем, дальше половины пути или резким взмахом — уходит, иначе
// возвращается. Сдвиг кладём в translate: transform занят анимацией появления.

const СТРОНУЛСЯ = 8, ПУТЬ = 90, ВЗМАХ = 0.5;

/** Уйдёт ли: далеко увели или коротко, но резко. ширина — самой плашки. */
export const ушло = (путь, мс, ширина) => Math.abs(путь) > Math.min(ПУТЬ, ширина * 0.35) || (Math.abs(путь) > 24 && Math.abs(путь) / Math.max(1, мс) > ВЗМАХ);

/**
 * убрать — когда увели; взяли/отпустили — придержать и снова пустить отсчёт;
 * вверх — смахивается и вверх (уведомление); мышью — тянется и мышью.
 */
export function смахивать(эл, { убрать, взяли = null, отпустили = null, вверх = false, мышью = false }) {
  let ж = null, готово = false;
  const стереть = () => { for (const с of ['translate', 'opacity', 'transition']) эл.style.removeProperty(с); };
  const поставить = (x, y, плавно) => {
    эл.style.transition = плавно ? 'translate .22s ease-out, opacity .22s ease-out' : 'none';
    эл.style.translate = `${x}px ${y}px`;
    эл.style.opacity = String(Math.max(0, 1 - Math.hypot(x, y) / Math.max(160, эл.offsetWidth)));
  };
  // Таверна листает ответы жестом вбок по сообщению: наш жест до неё не доходит.
  for (const т of ['touchstart', 'touchmove', 'touchend']) эл.addEventListener(т, (e) => e.stopPropagation(), { passive: true });
  эл.addEventListener('pointerdown', (e) => {
    if (готово || ж || e.button || !e.isPrimary || (e.pointerType === 'mouse' && !мышью)) return;
    ж = { id: e.pointerId, x: e.clientX, y: e.clientY, когда: performance.now(), ось: '', dx: 0, dy: 0 };
    взяли?.();
    слушать(true);
  });
  // Движение и отпускание ловим на всём окне: резко уведённая мышь отпускает кнопку уже мимо
  // плашки, и без этого отсчёт не пошёл бы снова — уведомление повисло бы.
  const слушать = (да) => { for (const [т, ф] of [['pointermove', ведут], ['pointerup', конец], ['pointercancel', конец]]) window[да ? 'addEventListener' : 'removeEventListener'](т, ф, true); };
  const ведут = (e) => {
    if (!ж || e.pointerId !== ж.id) return;
    const dx = e.clientX - ж.x, dy = e.clientY - ж.y;
    if (!ж.ось) {
      if (Math.hypot(dx, dy) < СТРОНУЛСЯ) return;
      ж.ось = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (ж.ось === 'y' && !вверх) { ж = null; слушать(false); отпустили?.(); return; } // листают чат
      try { эл.setPointerCapture(ж.id); } catch (_) { /* палец уже убрали */ }
    }
    // Вниз уведомление не уходит — только подаётся немного.
    if (ж.ось === 'x') ж.dx = dx; else ж.dy = dy < 0 ? dy : Math.min(12, dy / 4);
    поставить(ж.dx, ж.dy, false);
  };
  const конец = (e) => {
    if (!ж || e.pointerId !== ж.id) return;
    const { ось, dx, dy, когда } = ж, мс = performance.now() - когда;
    ж = null;
    слушать(false);
    if (!ось) { отпустили?.(); return; }
    // После жеста браузер ещё пришлёт нажатие — по кнопке под пальцем. Это не оно.
    const мимо = (к) => { к.preventDefault(); к.stopImmediatePropagation(); };
    эл.addEventListener('click', мимо, { capture: true, once: true });
    setTimeout(() => эл.removeEventListener('click', мимо, true), 60);
    // Вверх хватает короткого движения: уведомление и так у края экрана.
    if (e.type === 'pointerup' && (ось === 'x' ? ушло(dx, мс, эл.offsetWidth) : dy < -28)) {
      готово = true;
      эл.style.pointerEvents = 'none';
      if (ось === 'x') поставить(Math.sign(dx) * (эл.offsetWidth + 60), 0, true); else поставить(0, -эл.offsetHeight - 60, true);
      setTimeout(() => { убрать(); }, 230);
      return;
    }
    поставить(0, 0, true);
    setTimeout(() => { if (!ж && !готово) стереть(); }, 240);
    отпустили?.();
  };
}
