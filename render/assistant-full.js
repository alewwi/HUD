// hud-manager/render/assistant-full.js
//
// Оформление из ответа ассистента — на весь экран (render/assistant-show.js открывает его
// нажатием на рисунок или кнопкой под ним). Узкий блок растягивается по ширине экрана,
// приблизить можно кнопками, двумя пальцами и Ctrl с колесом.
//
// Страница внутри той же закрытой рамки: без скриптов и без интернета. Рамка ростом во всю
// страницу, а листает её окно вокруг: так прокрутка и масштаб одинаковы во всех браузерах.

import { т } from '../i18n.js?v=23.91.44-species.1';
import { guardTouchSwipe } from '../utils.js?v=23.91.44-species.1';
import { меньшеДвижения } from '../settings.js?v=23.91.44-species.1';
import { эл, значком, кнопка } from './assistant-parts.js?v=23.91.44-species.1';

const между = (v, от, до) => Math.max(от, Math.min(до, v));

/* --- Размер и масштаб: считаем отдельно от страницы --- */

const ШАГ = 1.25, КРАЯ = 8;
/** Ширина, на которой верстать. шире — страница не влезла, занято — ширина нарисованного, поля — свои поля страницы. */
export function ширинаЛиста(экран, { шире = 0, занято = 0, поля = 0 } = {}) {
  if (шире > экран + 1) return Math.ceil(шире + поля); // справа то же поле, что слева
  return занято > 40 && занято < экран * .94 ? Math.min(экран, Math.ceil(занято) + 1 + 2 * Math.max(КРАЯ, поля)) : экран;
}
/** С какого масштаба начать и в каких пределах менять. Лист — по ширине экрана, но на большом мониторе не великаном. */
export function масштабы(экран, лист) {
  const поШирине = экран.w / лист.w, целиком = экран.h / Math.max(1, лист.h);
  const начало = Math.min(поШирине, экран.w < 1000 ? 2.4 : между(целиком, 1.5, 2.4));
  return { начало, меньше: Math.max(.2, Math.min(начало, целиком)), больше: Math.max(3, начало * 4) };
}

/* --- Страница в рамке --- */

/** Высота страницы при рамке нулевой высоты: «min-height: 100vh» иначе растёт вместе с рамкой. */
export function высотаСтраницы(д) {
  const тело = д.body, дети = [...тело.children].map(у => у.getBoundingClientRect());
  return Math.ceil(Math.max(д.documentElement.scrollHeight, тело.getBoundingClientRect().height, ...дети.map(б => б.bottom - Math.min(0, б.top))));
}
// Рамка ростом во всю страницу, и «100vh» в ней значит «вся страница», а не экран: блоки растут и срезаются.
// Поэтому высоту экрана подставляем сами. Строки, пометки и условия @media не трогаем.
const ВЫСОТА = /\/\*[\s\S]*?\*\/|"[^"\n]*"|'[^'\n]*'|@(?:media|container|supports)[^{]*\{|(^|[^\w#.-])(-?(?:\d+\.?\d*|\.\d+))([dsl]?vh|[dsl]?vmin|[dsl]?vmax)\b/gi;
const поЭкрану = (css) => css.replace(ВЫСОТА, (всё, до, число, мера) => {
  if (!мера) return всё;
  const м = мера.toLowerCase(), один = м.endsWith('vmin') ? 'min(1vw, var(--hud-vh, 1vh))' : м.endsWith('vmax') ? 'max(1vw, var(--hud-vh, 1vh))' : 'var(--hud-vh, 1vh)';
  return `${до}calc(${один} * ${число})`;
});
/** Страница, в которой «100vh» — высота экрана, сколько бы ни была высока рамка (--hud-vh ставит мерить). */
export function сЭкраном(html) {
  return String(html || '').replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style|$)/gi, (_, а, css, я) => а + поЭкрану(css) + я)
    .replace(/(\sstyle\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi, (_, а, д, о) => (д === undefined ? `${а}'${поЭкрану(о)}'` : `${а}"${поЭкрану(д)}"`));
}
/** Ширина всего, что есть на странице: бывает, что вбок листается сама body. */
const ширинаСтраницы = (д) => (/^(?:auto|scroll)$/.test(д.defaultView.getComputedStyle(д.body).overflowX) ? Math.max(д.documentElement.scrollWidth, Math.ceil(д.body.getBoundingClientRect().left) + д.body.scrollWidth) : д.documentElement.scrollWidth);
const цветной = (ц) => !!ц && ц !== 'transparent' && !/(?:^rgba\([^)]*,|\/)\s*0(?:\.0+)?%?\s*\)$/.test(ц);
const КАРТИНКА = /^(?:img|svg|video|audio|canvas|hr|input|button|select|textarea|progress|meter|object)$/i;
/** От левого до правого края того, что видно: пустые обёртки во всю ширину не в счёт. */
function занято(д, экран) {
  let слева = Infinity, справа = -Infinity;
  const вид = д.defaultView, учесть = (б) => { if (б.width < 1 || б.height < 1) return; слева = Math.min(слева, Math.max(0, б.left)); справа = Math.max(справа, Math.min(экран, б.right)); };
  const кусок = д.createRange();
  for (const у of д.body.querySelectorAll('*')) {
    if (/^(?:script|style|template|link|meta|title|br)$/i.test(у.localName) || у.ownerSVGElement) continue;
    const с = вид.getComputedStyle(у);
    if (с.visibility === 'hidden' || с.opacity === '0') continue;
    const рамка = ['Top', 'Right', 'Bottom', 'Left'].some(к => parseFloat(с['border' + к + 'Width']) > 0 && цветной(с['border' + к + 'Color']));
    if (КАРТИНКА.test(у.localName) || рамка || цветной(с.backgroundColor) || с.backgroundImage !== 'none' || с.boxShadow !== 'none') учесть(у.getBoundingClientRect());
    for (const x of у.childNodes) if (x.nodeType === 3 && x.data.trim()) { кусок.selectNodeContents(x); учесть(кусок.getBoundingClientRect()); }
  }
  for (const x of д.body.childNodes) if (x.nodeType === 3 && x.data.trim()) { кусок.selectNodeContents(x); учесть(кусок.getBoundingClientRect()); }
  return справа > слева ? справа - слева : 0;
}
/** Что раскрыто и отмечено в показе, остаётся таким и на весь экран. */
function перенести(из, в) {
  const пары = (что) => { const а = [...из.querySelectorAll(что)], б = [...в.querySelectorAll(что)]; return а.length === б.length ? а.map((x, n) => [x, б[n]]) : []; };
  for (const [а, б] of пары('details')) б.open = а.open;
  for (const [а, б] of пары('input, textarea, select')) { if (б.type === 'file') continue; if ('checked' in а) б.checked = а.checked; if (!/^(?:radio|checkbox)$/.test(а.type)) б.value = а.value; }
}

/* --- Окно --- */

/** html — готовая страница (страница() из assistant-show.js), из — документ показа, откуда — узел, который нажали. */
export function наВесьЭкран({ html, из = null, откуда = null }) {
  if (document.querySelector('dialog.hud-as-full')) return null;
  const д = эл('dialog', 'hud-as hud-as-full'), верх = эл('header'), тело = эл('div', 'hud-as-full-in'), лист = эл('div', 'hud-as-full-sheet'), рама = эл('iframe');
  const мельче = значком('hud-as-icon', 'минус', 'Отдалить', () => сменить(к / ШАГ)), крупнее = значком('hud-as-icon', 'плюс', 'Приблизить', () => сменить(к * ШАГ));
  const сколько = кнопка('hud-as-full-k', '', () => сменить(предел.начало));
  сколько.title = т('Вернуть обычный размер'); сколько.setAttribute('data-i18n-skip', '');
  const руль = эл('span', 'hud-as-full-zoom');
  руль.append(мельче, сколько, крупнее);
  верх.append(эл('b', '', т('Оформление')), руль, значком('hud-as-icon is-close', 'закрыть', 'Закрыть', () => д.close()));
  д.setAttribute('aria-label', т('Оформление на весь экран'));
  тело.tabIndex = 0; тело.autofocus = true;
  рама.setAttribute('sandbox', 'allow-same-origin');
  рама.setAttribute('referrerpolicy', 'no-referrer');
  рама.title = т('Оформление из ответа');
  рама.srcdoc = сЭкраном(html);
  лист.append(рама); тело.append(лист); д.append(верх, тело);

  let к = 1, ш = 0, в = 0, предел = масштабы({ w: 1, h: 1 }, { w: 1, h: 1 }), экран = { w: 0, h: 0 }, снаружиБыло = '', поля = 0, вёрстка = 0, ждём = 0, сНуля = false, готово = false;
  const окно = () => тело.offsetWidth + 'x' + тело.offsetHeight;
  const страница = () => (рама.isConnected && рама.contentDocument?.body ? рама.contentDocument : null);
  const поставить = () => {
    лист.style.width = ш * к + 'px'; лист.style.height = в * к + 'px';
    рама.style.width = ш + 'px'; рама.style.height = в + 'px';
    рама.style.transform = Math.abs(к - 1) < .001 ? '' : `scale(${к})`;
    сколько.textContent = Math.round(к / предел.начало * 100) + '%';
    сколько.setAttribute('aria-label', `${т('Размер')}: ${сколько.textContent}. ${т('Вернуть обычный размер')}`);
    мельче.disabled = к <= предел.меньше * 1.001; крупнее.disabled = к >= предел.больше * .999;
  };
  /** Сменить масштаб так, чтобы точка экрана осталась на своём месте страницы. */
  const сменить = (новый, где = null, с = null) => {
    const о = тело.getBoundingClientRect(), точка = где || { x: о.left + о.width / 2, y: о.top + о.height / 2 };
    const б = лист.getBoundingClientRect(), место = с || { x: (точка.x - б.left) / к, y: (точка.y - б.top) / к };
    к = между(новый, предел.меньше, предел.больше);
    поставить();
    const стало = лист.getBoundingClientRect();
    тело.scrollLeft += стало.left + место.x * к - точка.x;
    тело.scrollTop += стало.top + место.y * к - точка.y;
  };
  const мерить = (заново = false) => {
    const стр = страница();
    if (!стр) return;
    const корень = стр.documentElement, былНачало = предел.начало, было = готово ? к / былНачало : 1;
    let сначала = заново || !готово;
    экран = { w: тело.clientWidth, h: тело.clientHeight };
    if (!экран.w || !экран.h) return;
    снаружиБыло = окно();
    const рост = (масштаб) => корень.style.setProperty('--hud-vh', экран.h / масштаб / 100 + 'px');
    рама.style.transform = ''; корень.style.overflow = 'hidden';
    if (сначала) {
      // Ширину смотрим в обычной рамке: при нулевой высоте блоки «height: 100%» схлопнуты и не в счёт.
      рост(1);
      вёрстка = 0; корень.style.width = '';
      рама.style.width = экран.w + 'px'; рама.style.height = экран.h + 'px';
      const с = стр.defaultView.getComputedStyle(стр.body);
      поля = Math.min(24, Math.max(0, ...['paddingLeft', 'marginLeft'].map(п => parseFloat(с[п]) || 0)));
      ш = ширинаЛиста(экран.w, { шире: ширинаСтраницы(стр), занято: занято(стр, экран.w), поля });
    }
    рама.style.width = ш + 'px'; рама.style.height = '0px';
    // Раскрыли — и нашлось то, что шире листа: расширяем лист.
    if (ширинаСтраницы(стр) > ш + 1) {
      const было = ш, вышло = ширинаСтраницы(стр);
      if (!вёрстка) ш = ширинаЛиста(ш, { шире: вышло, поля: сначала ? 0 : поля });
      рама.style.width = ш + 'px';
      // «100% и ещё отступы» шире листа при любом листе: верстаем по прежней ширине, а место даём под весь блок.
      if (вёрстка || ширинаСтраницы(стр) > ш + 1) {
        вёрстка ||= было; ш = Math.ceil(вышло + (сначала ? 0 : поля));
        корень.style.width = вёрстка + 'px'; рама.style.width = ш + 'px';
      }
      сначала = true;
    }
    // Масштаб выбираем по самому содержимому: вид «на весь экран» влезает при любом.
    if (сначала) корень.style.setProperty('--hud-vh', '0px');
    в = высотаСтраницы(стр);
    предел = масштабы(экран, { w: ш, h: в });
    if (сначала) {
      // Лист увеличен — экран для него ниже.
      рост(предел.начало);
      в = высотаСтраницы(стр);
      предел = { ...предел, меньше: Math.min(предел.начало, масштабы(экран, { w: ш, h: в }).меньше) };
    }
    // Раскрыли или переключили внутри — страница стала выше, но масштаб не прыгает.
    if (!сначала) предел = { ...предел, начало: былНачало, меньше: Math.min(предел.меньше, былНачало), больше: Math.max(3, былНачало * 4) };
    // Свой фон у страницы — он занимает весь экран, а не обрывается под блоком.
    const фон = [корень, стр.body].some(у => { const с = стр.defaultView.getComputedStyle(у); return цветной(с.backgroundColor) || с.backgroundImage !== 'none'; });
    if (фон || в < 40) в = Math.max(в, Math.floor(экран.h / предел.начало));
    рама.style.height = в + 'px';
    // Вид от высоты экрана («100vh» и поля вокруг) чуть выше рамки: добираем.
    if (корень.scrollHeight > в + 1) в = корень.scrollHeight;
    // Округления не должны давать прокрутку в пару точек.
    const лишнее = в * предел.начало - экран.h;
    if (лишнее > 0 && лишнее < предел.начало + 1) { в = экран.h / предел.начало; рама.style.height = в + 'px'; }
    корень.style.overflow = ширинаСтраницы(стр) > ш + 1 ? 'auto' : 'hidden';
    к = между(предел.начало * было, предел.меньше, предел.больше);
    готово = true;
    поставить();
  };
  // Не откладываем снова и снова: пока внутри что-то растёт, размер всё равно догоняет.
  const потом = (заново) => { сНуля ||= заново; ждём ||= setTimeout(() => { const з = сНуля; ждём = 0; сНуля = false; мерить(з); }, 80); };
  const следим = typeof ResizeObserver === 'function' ? new ResizeObserver(() => потом(false)) : null;
  const снаружи = следим && new ResizeObserver(() => { /* полоса прокрутки — не новый размер */ if (готово && окно() !== снаружиБыло) потом(true); });

  // Два пальца и Ctrl с колесом. Внутри рамки касания слышит только её документ, у пальцев там свои координаты.
  let щипок = null;
  const наЭкране = (e, внутри) => { const б = рама.getBoundingClientRect(); return внутри ? { x: б.left + e.clientX * к, y: б.top + e.clientY * к } : { x: e.clientX, y: e.clientY }; };
  const слушать = (где, внутри) => {
    const пара = (e) => { const [а, б] = e.touches; return { даль: Math.max(1, Math.hypot(а.screenX - б.screenX, а.screenY - б.screenY)), x: (а.screenX + б.screenX) / 2, y: (а.screenY + б.screenY) / 2 }; };
    где.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 2) { щипок = null; return; }
      const [а, б] = [...e.touches].map(п => наЭкране(п, внутри)), л = лист.getBoundingClientRect(), точка = { x: (а.x + б.x) / 2, y: (а.y + б.y) / 2 };
      щипок = { ...пара(e), к, точка, место: { x: (точка.x - л.left) / к, y: (точка.y - л.top) / к } };
    }, { passive: true });
    где.addEventListener('touchmove', (e) => {
      if (!щипок || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      const п = пара(e);
      сменить(щипок.к * п.даль / щипок.даль, { x: щипок.точка.x + п.x - щипок.x, y: щипок.точка.y + п.y - щипок.y }, щипок.место);
    }, { passive: false });
    for (const тип of ['touchend', 'touchcancel']) где.addEventListener(тип, () => { щипок = null; }, { passive: true });
    где.addEventListener('gesturestart', (e) => e.preventDefault());
    где.addEventListener('wheel', (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      сменить(к * Math.exp(-между(e.deltaY * (e.deltaMode ? 32 : 1), -60, 60) * .01), наЭкране(e, внутри));
    }, { passive: false });
  };
  слушать(тело, false);
  рама.addEventListener('load', () => {
    const стр = рама.contentDocument;
    if (!стр?.body) return;
    for (const у of стр.querySelectorAll('a, area')) { у.removeAttribute('href'); у.removeAttribute('xlink:href'); }
    стр.documentElement.style.touchAction = 'pan-x pan-y';
    if (из) { try { перенести(из, стр); } catch (_) { /* показ уже закрыли */ } }
    слушать(стр, true);
    стр.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); д.close(); } });
    готово = false;
    мерить(true);
    д.classList.add('is-ready');
    следим?.disconnect(); следим?.observe(стр.body);
  });

  const открыли = Date.now();
  д.addEventListener('close', () => { clearTimeout(ждём); следим?.disconnect(); снаружи?.disconnect(); д.remove(); });
  // Мимо рисунка — закрыть. Второй щелчок двойного, которым открывали, не в счёт.
  д.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === тело && Date.now() - открыли > 350) д.close(); });
  // Таверне ни клавиши, ни нажатия отсюда не нужны.
  for (const тип of ['mousedown', 'pointerdown', 'keydown']) д.addEventListener(тип, (e) => e.stopPropagation());
  guardTouchSwipe(д);
  const от = откуда?.getBoundingClientRect?.();
  document.body.append(д);
  д.showModal();
  снаружи?.observe(тело);
  if (!меньшеДвижения() && д.animate) {
    if (от) д.style.transformOrigin = `${Math.round(между(от.left + от.width / 2, 0, window.innerWidth))}px ${Math.round(между(от.top + от.height / 2, 0, window.innerHeight))}px`;
    д.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2, 0, 0, 1)' });
  }
  return д;
}
