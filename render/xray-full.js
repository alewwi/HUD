// hud-manager/render/xray-full.js
//
// X-ray крупно. На телефоне карточка узкая (~215 px), и разрез в ней мелкий.
// Кнопка «Крупнее» в шапке темпа (render/xray.js, .hud-xray-zoom) выносит
// весь блок темпа целиком в окно на всю ширину экрана, как раскрытый граф
// связей; «Свернуть», нажатие мимо окна или Escape возвращают его на место.
//
//  • Блок не копируется, а переносится: у разреза свои id в clipPath и mask,
//    копия дала бы вторые такие же. На его месте в карточке остаётся пустая
//    заглушка той же высоты — карточка не прыгает.
//  • Окно живёт в <body>: внутри карточки position: fixed ломают overflow и
//    contain её предков. Классы тем висят на <html>, поэтому вид темы тот же;
//    размер шрифта карточки (--hud-fs) и цвет текста переносим сами.
//  • Движение — как в карточке: под мышью или по касанию (events.js знает
//    окно как «носитель движения»). Сама кнопка движение не включает.
//  • HUD перерисовал карточку (новый ответ, свайп) — окно берёт новый блок из
//    того же сообщения; блока больше нет или сообщение ушло — окно закрывается.
//  • Лупа, как у графа связей: в окне каждый разрез можно приблизить щипком
//    двумя пальцами или колёсиком и сдвинуть перетаскиванием. Значок «200 %»
//    в углу возвращает обычный размер. Щипок и перетаскивание движение блока
//    не включают и не выключают — это делает только простое касание.

import { guardTouchSwipe } from '../utils.js?v=23.91.21-species.1';

const ХОЗЯЕВА = '.hud-tempo.is-xray, .hud-xray.is-standalone';
const ПОДПИСЬ_ОТКРЫТЬ = 'Показать X-ray на всю ширину';
const ПОДПИСЬ_ЗАКРЫТЬ = 'Свернуть X-ray';
const ПОДПИСЬ_СБРОС = 'Вернуть обычный размер';
const ЛУПА_МАКС = 4;
// Сдвиг пальца или мыши больше этого — уже жест, а не касание.
const ПОРОГ_ЖЕСТА = 6;

let открыто = null;

/* --- Лупа ------------------------------------------------------------------ */

const лупы = new WeakMap();

function обернуть(рисунок) {
  if (рисунок.parentElement && рисунок.parentElement.classList.contains('hud-xray-lens')) return;
  const л = document.createElement('div');
  л.className = 'hud-xray-lens';
  рисунок.parentNode.insertBefore(л, рисунок);
  л.appendChild(рисунок);
  const сброс = document.createElement('button');
  сброс.type = 'button';
  сброс.className = 'hud-xray-lens-reset';
  сброс.setAttribute('aria-label', ПОДПИСЬ_СБРОС);
  сброс.title = ПОДПИСЬ_СБРОС;
  сброс.tabIndex = -1;
  сброс.innerHTML = '<span class="hud-xray-lens-pct">100%</span>'
    + '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2"/><path d="M3.2 2.6v2.6h2.6"/></svg>';
  л.appendChild(сброс);
  лупы.set(л, { z: 1, x: 0, y: 0, рисунок, сброс });
  л.addEventListener('pointerdown', начатьЖест);
  л.addEventListener('wheel', колесо, { passive: false });
  // Пальцы на картинке ведём сами (touch-action: none в css/xray.css): иначе
  // браузер, начав прокрутку первым пальцем, отнял бы щипок у второго. Окно на
  // обычном размере прокручиваем сами (вестиЖест). Safari ещё и масштабирует
  // всю страницу щипком — gesturestart это отменяет.
  л.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  л.addEventListener('gesturestart', (e) => e.preventDefault());
  л.addEventListener('dblclick', (e) => {
    if (e.target.closest('.hud-xray-lens-reset')) return;
    сбросить(л);
  });
}

function развернуть(хозяин) {
  хозяин.querySelectorAll('.hud-xray-lens').forEach((л) => {
    const с = лупы.get(л);
    const рисунок = с ? с.рисунок : л.querySelector('.xr-film');
    if (рисунок) {
      рисунок.style.removeProperty('transform');
      if (!рисунок.getAttribute('style')) рисунок.removeAttribute('style');
      л.replaceWith(рисунок);
    } else л.remove();
  });
}

function удержать(л, с) {
  const w = л.clientWidth;
  const h = л.clientHeight;
  if (с.z <= 1.001) { с.z = 1; с.x = 0; с.y = 0; return; }
  с.x = Math.min(0, Math.max(w - w * с.z, с.x));
  с.y = Math.min(0, Math.max(h - h * с.z, с.y));
}

function показать(л) {
  const с = лупы.get(л);
  if (!с) return;
  удержать(л, с);
  const крупно = с.z > 1.001;
  if (крупно) с.рисунок.style.transform = `translate(${с.x.toFixed(1)}px, ${с.y.toFixed(1)}px) scale(${с.z.toFixed(3)})`;
  else с.рисунок.style.removeProperty('transform');
  л.classList.toggle('is-zoomed', крупно);
  с.сброс.tabIndex = крупно ? 0 : -1;
  const pct = с.сброс.querySelector('.hud-xray-lens-pct');
  if (pct) pct.textContent = Math.round(с.z * 100) + '%';
}

// Масштаб вокруг точки (px, py внутри лупы): точка под пальцем стоит на месте.
function масштаб(л, z, px, py) {
  const с = лупы.get(л);
  if (!с) return;
  const новый = Math.min(ЛУПА_МАКС, Math.max(1, z));
  с.x = px - (px - с.x) * (новый / с.z);
  с.y = py - (py - с.y) * (новый / с.z);
  с.z = новый;
  показать(л);
}

function сбросить(л) {
  const с = лупы.get(л);
  if (!с) return;
  с.z = 1; с.x = 0; с.y = 0;
  показать(л);
}

function колесо(e) {
  const л = e.currentTarget;
  const с = лупы.get(л);
  if (!с || !e.deltaY) return;
  // Вниз на обычном размере — прокрутка окна: мельче некуда.
  if (e.deltaY > 0 && с.z <= 1.001) return;
  e.preventDefault();
  const шаг = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? 400 : 1);
  // Щипок на тачпаде приходит колесом с ctrlKey и мелкими шагами.
  const сила = e.ctrlKey ? 0.01 : 0.002;
  const r = л.getBoundingClientRect();
  масштаб(л, с.z * Math.exp(-e.deltaY * шаг * сила), e.clientX - r.left, e.clientY - r.top);
}

// Идущий жест: одна лупа за раз.
let жест = null;
// После жеста браузер шлёт click — он не должен закрыть окно или тронуть движение.
let глушитьКликДо = 0;

function точки() {
  const [а, б] = [...жест.пальцы.values()];
  return { а, б, d: Math.hypot(а.x - б.x, а.y - б.y) || 1, mx: (а.x + б.x) / 2, my: (а.y + б.y) / 2 };
}

function начатьЖест(e) {
  if (e.target.closest('.hud-xray-lens-reset')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const л = e.currentTarget;
  const с = лупы.get(л);
  if (!с) return;
  // Первый палец (или мышь) — всегда новый жест: если конец прошлого браузер
  // потерял, старая точка не превратит новое касание в щипок.
  if (!жест || жест.л !== л || e.isPrimary) жест = { л, пальцы: new Map(), сдвиг: false, щипок: null, база: null, палец: e.pointerType !== 'mouse' };
  жест.пальцы.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (e.pointerType === 'mouse' && с.z > 1.001) e.preventDefault();
  if (жест.пальцы.size === 1) {
    жест.база = { x: e.clientX, y: e.clientY, сx: с.x, сy: с.y, ly: e.clientY };
  } else if (жест.пальцы.size === 2) {
    const т = точки();
    жест.сдвиг = true;
    жест.щипок = { d: т.d, z: с.z, mx: т.mx, my: т.my };
  }
}

function вестиЖест(e) {
  if (!жест || !жест.пальцы.has(e.pointerId)) return;
  const { л } = жест;
  const с = лупы.get(л);
  if (!с || !л.isConnected) { жест = null; return; }
  жест.пальцы.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (жест.пальцы.size >= 2 && жест.щипок) {
    const т = точки();
    const r = л.getBoundingClientRect();
    л.classList.add('is-moving');
    // Сначала двигаем вслед за серединой пальцев, потом масштаб вокруг неё.
    с.x += т.mx - жест.щипок.mx;
    с.y += т.my - жест.щипок.my;
    жест.щипок.mx = т.mx;
    жест.щипок.my = т.my;
    масштаб(л, жест.щипок.z * (т.d / жест.щипок.d), т.mx - r.left, т.my - r.top);
    return;
  }
  const б = жест.база;
  if (!б) return;
  const dx = e.clientX - б.x;
  const dy = e.clientY - б.y;
  if (!жест.сдвиг && Math.hypot(dx, dy) > ПОРОГ_ЖЕСТА) жест.сдвиг = true;
  if (с.z > 1.001 && жест.сдвиг) {
    л.classList.add('is-moving');
    с.x = б.сx + dx;
    с.y = б.сy + dy;
    показать(л);
  } else if (жест.палец && жест.сдвиг && открыто) {
    // Обычный размер, один палец: прокручиваем окно, как прокрутил бы браузер.
    открыто.окно.scrollTop -= e.clientY - б.ly;
  }
  б.ly = e.clientY;
}

function кончитьЖест(e) {
  if (!жест || !жест.пальцы.has(e.pointerId)) return;
  const был = жест.сдвиг;
  жест.пальцы.delete(e.pointerId);
  if (жест.пальцы.size === 1) {
    // Один палец остался после щипка — дальше он двигает, без скачка.
    const [п] = [...жест.пальцы.values()];
    const с = лупы.get(жест.л);
    жест.щипок = null;
    if (с) жест.база = { x: п.x, y: п.y, сx: с.x, сy: с.y, ly: п.y };
  } else if (!жест.пальцы.size) {
    жест.л.classList.remove('is-moving');
    жест = null;
  }
  if (был) {
    глушитьКликДо = performance.now() + 400;
    // Конец жеста — не касание: движение блока не переключаем (events.js).
    if (e.type === 'pointerup') e.stopPropagation();
  }
}

function лупаДляКлавиш() {
  if (!открыто) return null;
  const фокус = document.activeElement;
  const рядом = фокус && фокус.closest && фокус.closest('.hud-xray-row');
  return (рядом && рядом.querySelector('.hud-xray-lens')) || открыто.панель.querySelector('.hud-xray-lens');
}

function клавишаЛупы(e) {
  const л = лупаДляКлавиш();
  const с = л && лупы.get(л);
  if (!с) return false;
  const w = л.clientWidth / 2;
  const h = л.clientHeight / 2;
  const стрелки = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  if (e.key === '+' || e.key === '=') масштаб(л, с.z * 1.25, w, h);
  else if (e.key === '-' || e.key === '_') масштаб(л, с.z / 1.25, w, h);
  else if (e.key === '0') сбросить(л);
  else if (стрелки[e.key] && с.z > 1.001) {
    // Стрелки двигают приближенную картинку.
    с.x += стрелки[e.key][0] * 40;
    с.y += стрелки[e.key][1] * 40;
    показать(л);
  } else return false;
  return true;
}

// Tab не уходит за окно: за ним чат, до которого из окна не дотянуться.
function держатьФокус(e) {
  const всё = [...открыто.окно.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')]
    .filter((у) => !у.disabled && у.getClientRects().length && getComputedStyle(у).visibility !== 'hidden');
  if (!всё.length) { e.preventDefault(); return; }
  const первый = всё[0];
  const последний = всё[всё.length - 1];
  const где = document.activeElement;
  if (!открыто.окно.contains(где)) { e.preventDefault(); первый.focus(); return; }
  if (e.shiftKey && где === первый) { e.preventDefault(); последний.focus(); }
  else if (!e.shiftKey && где === последний) { e.preventDefault(); первый.focus(); }
}

function хозяинКнопки(кнопка) {
  return кнопка.closest('.hud-tempo.is-xray') || кнопка.closest('.hud-xray');
}

function подписать(хозяин, вкл) {
  хозяин.querySelectorAll('.hud-xray-zoom').forEach((к) => {
    const т = вкл ? ПОДПИСЬ_ЗАКРЫТЬ : ПОДПИСЬ_ОТКРЫТЬ;
    к.setAttribute('aria-expanded', вкл ? 'true' : 'false');
    к.setAttribute('aria-label', т);
    к.setAttribute('title', т);
  });
}

// Пустое место той же высоты, что блок: карточка под окном не съезжает.
function заглушка(хозяин) {
  const место = document.createElement('div');
  место.className = 'hud-xray-place';
  const cs = getComputedStyle(хозяин);
  место.style.height = хозяин.offsetHeight + 'px';
  место.style.marginTop = cs.marginTop;
  место.style.marginBottom = cs.marginBottom;
  хозяин.parentNode.insertBefore(место, хозяин);
  return место;
}

// Если у предков <body> есть сдвиг или масштаб (темы, расширения Таверны),
// fixed-окно отсчитывается не от экрана: подгоняем его под экран, как граф.
function подогнатьПодЭкран(окно) {
  ['left', 'top', 'width', 'height'].forEach((p) => окно.style.removeProperty(p));
  const r = окно.getBoundingClientRect();
  const W = window.innerWidth || document.documentElement.clientWidth || 0;
  const H = window.innerHeight || document.documentElement.clientHeight || 0;
  if (!W || !H) return;
  if (Math.abs(r.left) < 1 && Math.abs(r.top) < 1 && Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2) return;
  const s = окно.offsetWidth ? r.width / окно.offsetWidth : 1;
  const k = Number.isFinite(s) && s > 0.01 ? s : 1;
  окно.style.left = (-r.left / k) + 'px';
  окно.style.top = (-r.top / k) + 'px';
  окно.style.width = (W / k) + 'px';
  окно.style.height = (H / k) + 'px';
}

function вОкно(хозяин) {
  const o = открыто;
  хозяин.classList.add('is-full');
  подписать(хозяин, true);
  o.панель.insertBefore(хозяин, o.подсказка);
  o.хозяин = хозяин;
  хозяин.querySelectorAll('.xr-film').forEach(обернуть);
}

export function открытьXray(хозяин) {
  if (!хозяин || !хозяин.parentNode) return;
  if (открыто) закрытьXray();
  const карточка = хозяин.closest('.hud-os-card') || хозяин.parentElement;
  const сообщение = хозяин.closest('.mes, .hud-side-mes');
  const место = заглушка(хозяин);

  const окно = document.createElement('div');
  окно.className = 'hud-xray-sheet';
  окно.setAttribute('role', 'dialog');
  окно.setAttribute('aria-modal', 'true');
  окно.setAttribute('aria-label', 'X-ray');
  const cs = getComputedStyle(карточка);
  const fs = cs.getPropertyValue('--hud-fs').trim();
  if (fs) окно.style.setProperty('--hud-fs', fs);
  окно.style.color = cs.color;
  окно.style.fontFamily = cs.fontFamily;
  окно.style.fontSize = cs.fontSize;
  const панель = document.createElement('div');
  панель.className = 'hud-xray-panel';
  // Подсказка под блоком: какая — решает CSS (палец или мышь).
  const подсказка = document.createElement('p');
  подсказка.className = 'hud-xray-hint';
  подсказка.innerHTML = '<span class="is-touch">Разведите два пальца на картинке, чтобы приблизить</span>'
    + '<span class="is-mouse">Колёсико — приблизить, перетащить — сдвинуть, двойной щелчок — обычный размер</span>';
  панель.appendChild(подсказка);
  окно.appendChild(панель);
  // Перетаскивание по окну Таверна иначе читала бы как свайп сообщения.
  guardTouchSwipe(окно);

  const поКлавише = (e) => {
    if (!открыто) return;
    // Поверх окна может быть другое окно HUD (ассистент): его клавиши не трогаем.
    const где = e.target;
    if (где && где !== document && где !== document.body && где !== document.documentElement && !открыто.окно.contains(где)) return;
    if (e.key === 'Tab') { держатьФокус(e); e.stopPropagation(); return; }
    if (e.key !== 'Escape') {
      if (!e.ctrlKey && !e.metaKey && !e.altKey && клавишаЛупы(e)) { e.preventDefault(); e.stopPropagation(); return; }
      // Окно закрывает чат: клавиши Таверны до него не доходят. Стрелки там —
      // свайп последнего ответа (а свайп вправо — новый запрос к модели),
      // Ctrl+Enter — перегенерация. Прокрутку окна стрелками браузер делает сам.
      e.stopPropagation();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    закрытьXray(true);
  };
  const поЭкрану = () => {
    if (!открыто) return;
    подогнатьПодЭкран(открыто.окно);
    открыто.панель.querySelectorAll('.hud-xray-lens').forEach(показать);
  };
  открыто = { окно, панель, подсказка, место, сообщение, хозяин: null, поКлавише, поЭкрану, таймер: 0 };
  вОкно(хозяин);
  document.body.appendChild(окно);
  подогнатьПодЭкран(окно);
  document.addEventListener('keydown', поКлавише, true);
  window.addEventListener('resize', поЭкрану);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', поЭкрану);
  открыто.таймер = setInterval(сверить, 700);
  const кнопка = хозяин.querySelector('.hud-xray-zoom');
  if (кнопка) кнопка.focus({ preventScroll: true });
}

export function закрытьXray(вернутьФокус = false) {
  const o = открыто;
  if (!o) return;
  открыто = null;
  clearInterval(o.таймер);
  document.removeEventListener('keydown', o.поКлавише, true);
  window.removeEventListener('resize', o.поЭкрану);
  if (window.visualViewport) window.visualViewport.removeEventListener('resize', o.поЭкрану);
  const х = o.хозяин;
  жест = null;
  if (х) {
    развернуть(х);
    х.classList.remove('is-full');
    подписать(х, false);
    if (o.место.isConnected) o.место.replaceWith(х); else х.remove();
  }
  o.место.remove();
  o.окно.remove();
  if (вернутьФокус && х && х.isConnected) {
    const кнопка = х.querySelector('.hud-xray-zoom');
    if (кнопка) кнопка.focus({ preventScroll: true });
  }
}

// Карточку перерисовали — заглушка ушла вместе со старой разметкой.
export function сверить() {
  const o = открыто;
  if (!o || o.место.isConnected) return;
  const новый = o.сообщение && o.сообщение.isConnected
    ? [...o.сообщение.querySelectorAll(ХОЗЯЕВА)].find((х) => !o.окно.contains(х))
    : null;
  if (!новый) { закрытьXray(); return; }
  const старый = o.хозяин;
  // Шло движение — пусть идёт и у нового блока.
  if (старый && старый.classList.contains('fx-tap')) новый.classList.add('fx-hold', 'fx-tap');
  o.место = заглушка(новый);
  if (старый) старый.remove();
  вОкно(новый);
}

export const xrayОткрыт = () => !!открыто;

// Нажатия: кнопка открывает и закрывает, нажатие по затемнению мимо окна —
// закрывает. Ловим до остальных обработчиков HUD (capture): кнопка не должна
// включать движение блока и не должна считаться нажатием по карточке.
if (typeof document !== 'undefined') {
  // Жест лупы ведём с window и в capture: палец может уйти за край картинки,
  // а конец жеста надо поймать раньше обработчика касаний HUD.
  // В тестах (tests/*.mjs) у заглушки window обработчиков нет.
  const окноСтраницы = typeof window !== 'undefined' && typeof window.addEventListener === 'function' ? window : null;
  if (окноСтраницы) {
    окноСтраницы.addEventListener('pointermove', вестиЖест, true);
    окноСтраницы.addEventListener('pointerup', кончитьЖест, true);
    окноСтраницы.addEventListener('pointercancel', кончитьЖест, true);
    // Касание значка «обычный размер» — тоже не касание по картинке.
    окноСтраницы.addEventListener('pointerup', (e) => {
      if (e.target && e.target.closest && e.target.closest('.hud-xray-lens-reset')) e.stopPropagation();
    }, true);
    окноСтраницы.addEventListener('click', (e) => {
      if (performance.now() > глушитьКликДо) return;
      глушитьКликДо = 0;
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }
  document.addEventListener('click', (e) => {
    const цель = e.target && e.target.closest ? e.target : null;
    if (!цель) return;
    const сброс = цель.closest('.hud-xray-lens-reset');
    if (сброс) {
      e.preventDefault();
      e.stopPropagation();
      сбросить(сброс.closest('.hud-xray-lens'));
      return;
    }
    const кнопка = цель.closest('.hud-xray-zoom');
    if (кнопка) {
      e.preventDefault();
      e.stopPropagation();
      const хозяин = хозяинКнопки(кнопка);
      if (открыто && открыто.хозяин === хозяин) закрытьXray(e.detail === 0);
      else открытьXray(хозяин);
      return;
    }
    if (открыто && цель === открыто.окно) {
      e.preventDefault();
      e.stopPropagation();
      закрытьXray();
    }
  }, true);
}
