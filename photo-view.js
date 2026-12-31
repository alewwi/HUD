// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Картинка во весь экран: нажали на снимок в переписке, «Перехватах» или «Галерее» —
// он открывается целиком, без подписи. Приблизить: два пальца, двойное касание,
// щелчок или колесо мыши, клавиши + и −. Закрыть: крестик, Escape, нажатие мимо картинки.
import { окноПоверх } from './photo-window.js?v=23.91.40-species.1';
import { скачатьСнимок, файлИзАдреса } from './photo-album.js?v=23.91.40-species.1';

const ЦЕЛИКОМ = { k: 1, x: 0, y: 0 };
const ДВОЙНОЕ = 300, РЯДОМ = 36, ДРОЖЬ = 6, БЛИЖЕ = 2.5;
const между = (v, от, до) => Math.max(от, Math.min(до, v));

/** Размер картинки, вписанной в экран целиком: маленькая растягивается, пропорции те же. */
export function вписать(ширина, высота, W, H) {
  const k = ширина > 0 && высота > 0 ? Math.min(W / ширина, H / высота) : 0;
  return { w: ширина * k, h: высота * k };
}
/** Приблизить до k так, чтобы точка (от середины экрана) осталась под пальцем. */
export function приблизить(вид, k, { x, y }) {
  const рост = k / вид.k;
  return { k, x: x - (x - вид.x) * рост, y: y - (y - вид.y) * рост };
}
/** Картинка не уезжает с экрана: влезает — по середине, не влезает — до своего края. */
export function удержать({ k, x, y }, { w, h }, W, H) {
  if (k <= 1) return { ...ЦЕЛИКОМ };
  const край = (сдвиг, размер, экран) => { const запас = Math.max(0, (размер * k - экран) / 2); return между(сдвиг, -запас, запас) || 0; };
  return { k, x: край(x, w, W), y: край(y, h, H) };
}

const можно = (адрес) => !!файлИзАдреса(адрес) || /^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(адрес);
const знак = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/**
 * Открыть картинку. неВышло — файл не загрузился (удалён). Возвращает false,
 * если показывать нечего: адрес не наш.
 */
export function открытьСнимок(адрес, название = '', { неВышло = null } = {}) {
  const src = String(адрес || '');
  if (!можно(src)) return false;
  const откуда = document.activeElement;
  const окно = окноПоверх('hud-photo-view', 'Просмотр картинки');
  окно.setAttribute('aria-modal', 'true');
  окно.слой.classList.add('is-photo');
  окно.innerHTML = `<img alt="" draggable="false" data-i18n-skip>
    ${файлИзАдреса(src) ? `<button type="button" class="is-save" aria-label="Скачать" title="Скачать">${знак('M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14')}</button>` : ''}
    <button type="button" class="is-close" aria-label="Закрыть" title="Закрыть">${знак('M6 6l12 12M18 6 6 18')}</button>`;
  const кадр = окно.querySelector('img');
  кадр.alt = название;

  let вид = { ...ЦЕЛИКОМ }, размер = { w: 0, h: 0 };
  const экран = () => окно.getBoundingClientRect();
  const предел = () => Math.max(4, размер.w ? кадр.naturalWidth / размер.w * 2 : 0);
  const показать = (новый, плавно = false) => {
    const r = экран();
    вид = удержать(новый, размер, r.width, r.height);
    окно.classList.toggle('is-soft', плавно);
    окно.classList.toggle('is-zoomed', вид.k > 1);
    кадр.style.transform = вид.k > 1 ? `translate(${вид.x}px, ${вид.y}px) scale(${вид.k})` : '';
  };
  const уместить = () => {
    const r = экран();
    размер = вписать(кадр.naturalWidth, кадр.naturalHeight, r.width, r.height);
    кадр.style.width = размер.w + 'px'; кадр.style.height = размер.h + 'px';
    показать(вид);
  };
  const точка = (e) => { const r = экран(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }; };
  const масштаб = (k, где = { x: 0, y: 0 }, плавно = true) => показать(приблизить(вид, между(k, 1, предел()), где), плавно);
  const туда = (где) => масштаб(вид.k > 1 ? 1 : БЛИЖЕ, где);

  // Пальцы: один двигает приближенную картинку, два — меняют масштаб.
  const пальцы = new Map();
  let начало = null, двигали = false, касание = null, мышь = false, мимо = false;
  const открыли = Date.now(), рано = () => Date.now() - открыли < 350;
  const запомнить = () => { начало = { вид, точки: new Map(пальцы) }; };
  окно.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    мышь = e.pointerType === 'mouse'; мимо = false;
    if (мышь) пальцы.clear();
    if (!пальцы.size) двигали = false;
    if (пальцы.size > 1) return;
    пальцы.set(e.pointerId, точка(e));
    try { окно.setPointerCapture(e.pointerId); } catch { /* палец уже убрали */ }
    if (пальцы.size === 2) { двигали = true; касание = null; }
    запомнить();
  });
  окно.addEventListener('pointermove', (e) => {
    if (!пальцы.has(e.pointerId)) return;
    const т = точка(e), с = начало.точки.get(e.pointerId);
    пальцы.set(e.pointerId, т);
    if (!двигали && Math.hypot(т.x - с.x, т.y - с.y) < ДРОЖЬ) return;
    двигали = true;
    if (пальцы.size === 2) {
      const [а, б] = [...начало.точки.values()], [в, г] = [...пальцы.values()];
      const даль = (п, р) => Math.max(1, Math.hypot(п.x - р.x, п.y - р.y)), середина = (п, р) => ({ x: (п.x + р.x) / 2, y: (п.y + р.y) / 2 });
      const было = середина(а, б), стало = середина(в, г);
      const н = приблизить(начало.вид, между(начало.вид.k * даль(в, г) / даль(а, б), 1, предел()), было);
      показать({ k: н.k, x: н.x + стало.x - было.x, y: н.y + стало.y - было.y });
    } else if (начало.вид.k > 1) показать({ k: начало.вид.k, x: начало.вид.x + т.x - с.x, y: начало.вид.y + т.y - с.y });
  });
  const отпустили = (e) => {
    if (!пальцы.delete(e.pointerId)) return;
    if (пальцы.size) { запомнить(); return; }
    if (двигали || e.type === 'pointercancel') { касание = null; return; }
    const т = точка(e), наКартинке = Math.abs(т.x - вид.x) <= размер.w * вид.k / 2 && Math.abs(т.y - вид.y) <= размер.h * вид.k / 2;
    // Второй щелчок двойного, которым открывали картинку, её не закрывает и не приближает.
    if (рано()) return;
    // Закрываем в click ниже: уйди окно раньше, этот же щелчок достался бы кнопке под ним.
    if (!наКартинке) { мимо = true; return; }
    if (мышь) { туда(т); return; }
    const второе = касание && e.timeStamp - касание.когда < ДВОЙНОЕ && Math.hypot(т.x - касание.x, т.y - касание.y) < РЯДОМ;
    касание = второе ? null : { ...т, когда: e.timeStamp };
    if (второе) туда(т);
  };
  окно.addEventListener('pointerup', отпустили);
  окно.addEventListener('pointercancel', отпустили);
  окно.addEventListener('click', (e) => { if (мимо && !e.target.closest('button')) окно.close(); });
  окно.addEventListener('wheel', (e) => {
    e.preventDefault();
    масштаб(вид.k * Math.exp(-между(e.deltaY * (e.deltaMode ? 32 : 1), -240, 240) * (e.ctrlKey ? .01 : .0016)), точка(e), false);
  }, { passive: false });
  окно.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const шаг = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
    if (e.key === '+' || e.key === '=') масштаб(вид.k * 1.5);
    else if (e.key === '-') масштаб(вид.k / 1.5);
    else if (e.key === '0') масштаб(1);
    else if (шаг) показать({ k: вид.k, x: вид.x + шаг[0], y: вид.y + шаг[1] }, true);
    else return;
    e.preventDefault();
  });

  окно.querySelector('.is-save')?.addEventListener('click', () => скачатьСнимок(src, название));
  окно.querySelector('.is-close').addEventListener('click', () => окно.close());
  const следить = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (кадр.naturalWidth) уместить(); }) : null;
  кадр.addEventListener('load', () => { уместить(); окно.classList.add('is-ready'); });
  кадр.addEventListener('error', () => { окно.close(); неВышло?.(); });
  окно.onclose = () => { следить?.disconnect(); откуда?.isConnected && откуда.focus?.({ preventScroll: true }); };
  кадр.src = src;
  окно.show(окно.querySelector('.is-close'));
  следить?.observe(окно);
  return true;
}
