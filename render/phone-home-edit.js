// hud-manager/render/phone-home-edit.js
//
// Режим правки главного экрана, как на настоящем телефоне: зажали плитку или
// виджет — экран переходит в правку, и то, что зажали, можно сразу тащить.
// Плитки, стоявшие на пути, встают на свободные места сами: сетка
// с grid-auto-flow: dense (css/phone-widgets.css). В правке у виджетов
// появляются «−» и «размер», сверху — «+ Виджет» и «Готово».
//
// Раскладка общая для всех телефонов (настройки phoneWidgets и
// phoneHomeOrder), поэтому после каждого изменения раскладываем заново все
// главные экраны на странице — без перерисовки карточек: виджеты, которых нет
// на экране, ждут в скрытом запасе (.hud-pw-pool).
//
// Тянем через Web Animations, а не через style: запись в style внутри #chat
// дорогая из-за правил Таверны с :has([style*=…]).

import { порядокГлавного, докГлавного, докСкрытые, записатьРаскладку, правкаВиджетов, фотоВиджета, МЕСТ_В_ДОКЕ } from './phone-settings.js?v=23.90.100-species.1';
import { ВИДЖЕТЫ, виджетыНастроек, виджетДоступен, idВиджета, этоВиджет, названиеВиджета, размерВиджета, РАЗМЕРЫ } from './phone-widget-list.js?v=23.90.100-species.1';

const ДОЛГОЕ = 480;      // мс до входа в правку
const ДРОЖЬ = 10;        // px: палец сдвинулся раньше — это прокрутка
const СДВИГ = 6;         // px: в правке — с этого начинается перетаскивание

let правим = null;       // главный экран в правке
let нажатие = null;      // { экран, эл, id, x, y, px, py, таймер, тяга, сразу, … }
// Клик, который браузер может прислать сразу после перетаскивания или долгого
// нажатия. Только сразу: после долгого касания Chrome клика не шлёт, и вечный
// флаг съел бы следующее настоящее нажатие.
let глушитьДо = 0;
const сейчас = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

const экраныВсе = () => (typeof document === 'undefined' ? [] : [...document.querySelectorAll('.hud-phone-home-screen')]);
// Сетка экрана — одна или по одной на страницу (.hud-phone-pages, ниже).
const сеткиЭкрана = (экран) => (экран ? [...экран.querySelectorAll(':scope > .hud-phone-app-grid, :scope > .hud-phone-pages > .hud-phone-app-grid')] : []);
const сеткаЭкрана = (экран) => сеткиЭкрана(экран)[0] || null;
const пулЭкрана = (экран) => экран && экран.querySelector(':scope > .hud-pw-pool');
const докЭкрана = (экран) => экран && экран.querySelector(':scope > .hud-phone-dock');
const этоСетка = (эл) => !!(эл && эл.classList && эл.classList.contains('hud-phone-app-grid'));
const этоДок = (эл) => !!(эл && эл.classList && эл.classList.contains('hud-phone-dock'));
function создатьДок(экран) {
  const д = document.createElement('div');
  д.className = 'hud-phone-dock';
  const пул = пулЭкрана(экран);
  (пул || сеткаЭкрана(экран) || экран.lastChild).after(д);
  return д;
}

/** Разложить главный экран по настройкам: порядок, док, какие виджеты стоят, размеры. */
export function разложить(экран) {
  const сетки = сеткиЭкрана(экран), сетка = сетки[0], пул = пулЭкрана(экран);
  if (!сетка || !пул) return;
  let доска = докЭкрана(экран);
  const стоят = new Map(виджетыНастроек().filter(в => виджетДоступен(в.k)).map(в => [idВиджета(в.k), в.s]));
  const все = new Map([...сетки.flatMap(с => [...с.children]), ...пул.children, ...(доска ? доска.children : [])]
    .filter(x => x.dataset && x.dataset.homeId).map(x => [x.dataset.homeId, x]));
  const док = докГлавного();
  if (док.length && !доска) доска = создатьДок(экран);
  for (const id of док) { const эл = все.get(id); if (эл && доска) доска.appendChild(эл); }
  for (const id of порядокГлавного()) {
    const эл = все.get(id);
    if (!эл || док.includes(id)) continue;
    if (этоВиджет(id)) {
      if (!стоят.has(id)) { пул.appendChild(эл); continue; }
      размер(эл, стоят.get(id));
    }
    сетка.appendChild(эл);
  }
  // Плитки, о которых порядок не знает, со страниц — на первую, а не в никуда.
  for (const с of сетки.slice(1)) for (const эл of [...с.children]) сетка.appendChild(эл);
  // Виджет, который убрали, но порядок о нём уже не знает.
  [...сетка.children].forEach(эл => { if (эл.classList.contains('hud-pw') && !стоят.has(эл.dataset.homeId)) пул.appendChild(эл); });
  if (доска && !доска.children.length && !экран.classList.contains('is-editing')) доска.remove();
  страницы(экран, true);
}

// --- Страницы ----------------------------------------------------------------
// Плиток и виджетов больше, чем помещается в экран, — как на телефоне: вторая
// страница, листается пальцем, внизу точки. Порядок один (phoneHomeOrder);
// страницы раскладываются заново, когда экран виден: что не влезло в высоту
// первой, переходит на следующую.
function высотаСетки(с) {
  const верх = с.getBoundingClientRect().top;
  let низ = верх;
  for (const x of с.children) { const r = x.getBoundingClientRect(); if (r.bottom > низ) низ = r.bottom; }
  return низ - верх;
}
// Место под сетку на странице: от верха сетки (под уведомлениями) до низа экрана
// той высоты, что у телефона без прокрутки, минус док и точки. Нижний отступ
// экрана — под полоской «домой»: сетке в него можно заходить наполовину.
// Высота страницы — как у экрана настоящего телефона: не меньше заданной стилем
// и не ниже ширины × 1.9. Раньше бралась только заданная (540px), и на широкой
// карточке телефон выходил широким и приплюснутым. Плавающий телефон своей
// высоты не меняет: он по высоте окна.
// Теперь у аппарата одна высота (base.css, --hud-ph; настройка «Высота
// телефона»): страница — ровно его экран, и ширина × 1.9 телефон больше не
// вытягивает. Правило ниже осталось для экранов вне аппарата.
const вАппарате = (экран) => !!экран.closest('.hud-phone-unlocked');
function высотаСтраницы(экран) {
  if (вАппарате(экран)) return экран.clientHeight;
  const мин = parseFloat(getComputedStyle(экран).minHeight) || 0;
  if (экран.closest('.hud-pf')) return мин;
  return Math.max(мин, Math.round(экран.clientWidth * 1.9));
}
function местоСтраницы(экран) {
  const ст = getComputedStyle(экран);
  const сетка = сеткаЭкрана(экран), обёртка = экран.querySelector(':scope > .hud-phone-pages');
  const верх = (обёртка || сетка).getBoundingClientRect().top - экран.getBoundingClientRect().top + (обёртка ? 8 : 0);
  const доска = докЭкрана(экран);
  // В правке уведомления сдвинуты под полосу кнопок — считаем без этого сдвига.
  const сдвиг = экран.classList.contains('is-editing') ? 30 : 0;
  // В аппарате экран не растёт, поэтому страница с точками целиком над
  // нижним отступом (полоской «домой»): иначе экран листался бы на пару
  // десятков пикселей. 35 — низ сетки, отступ ленты страниц и ряд точек.
  const низ = вАппарате(экран) ? (parseFloat(ст.paddingBottom) || 0) + 35 : (parseFloat(ст.paddingBottom) || 0) * 0.2 + 16;
  return высотаСтраницы(экран) - (верх - сдвиг) - низ
    - (доска && доска.children.length ? доска.offsetHeight + 18 : 0);
}
function снятьСтраницы(экран) {
  const обёртка = экран.querySelector(':scope > .hud-phone-pages');
  if (!обёртка) return;
  const сетки = [...обёртка.children].filter(этоСетка);
  const первая = сетки[0];
  if (первая) { for (const с of сетки.slice(1)) for (const эл of [...с.children]) первая.appendChild(эл); обёртка.before(первая); }
  обёртка.remove();
  экран.querySelector(':scope > .hud-phone-page-dots')?.remove();
  if (экран.style.minHeight) экран.style.removeProperty('min-height');
}
export function страницы(экран, сразу = false) {
  if (!экран || !экран.isConnected || экран.closest('[data-hud-phone="keypad"]')) return;
  if (нажатие && нажатие.экран === экран && (нажатие.тяга || нажатие.ресайз)) return;
  if (!экран.getClientRects().length || !экран.clientWidth) return;
  // Поверх открыто приложение — экран не виден: страницы разложатся, когда вернутся домой.
  const аппарат = экран.closest('.hud-phone-unlocked');
  if (аппарат && аппарат.querySelector('.hud-phone-app-view.active')) return;
  const сетки = сеткиЭкрана(экран);
  if (!сетки.length) return;
  const место = местоСтраницы(экран);
  const ключ = `${экран.clientWidth}|${Math.round(место)}|${сетки.flatMap(с => [...с.children]).map(x => x.dataset.homeId || '').join(',')}`;
  if (!сразу && экран.dataset.pages === ключ) return;
  экран.dataset.pages = ключ;
  снятьСтраницы(экран);
  const первая = сеткаЭкрана(экран);
  if (место < 160 || высотаСетки(первая) <= место + 1) return;
  const обёртка = document.createElement('div');
  обёртка.className = 'hud-phone-pages';
  первая.before(обёртка);
  обёртка.appendChild(первая);
  // Плотно, как на телефоне: страница набирается по порядку; не влез виджет —
  // на его место пробуются следующие плитки поменьше (рядом с малым виджетом
  // в сетке на три колонки остаётся колонка под приложения). Размер, который уже
  // не влез на эту страницу, дальше не меряем — замеров немного.
  const очередь = [...первая.children];
  первая.replaceChildren();
  const размерЭлемента = (x) => (x.classList.contains('hud-pw') ? 'w-' + (x.dataset.s || 'w') + (x.hasAttribute('data-l') ? 'L' : '') : 'app');
  let текущая = первая;
  for (let n = 0; n < 12 && очередь.length; n++) {
    if (n) { текущая = document.createElement('div'); текущая.className = 'hud-phone-app-grid'; обёртка.appendChild(текущая); }
    const невлезли = new Set();
    for (let i = 0; i < очередь.length; i++) {
      const x = очередь[i], р = размерЭлемента(x);
      if (невлезли.has(р)) continue;
      текущая.appendChild(x);
      if (текущая.children.length > 1 && высотаСетки(текущая) > место + 1) { текущая.removeChild(x); невлезли.add(р); continue; }
      очередь.splice(i--, 1);
    }
  }
  // Предел страниц исчерпан — остаток на последнюю, чтобы ничего не пропало.
  for (const x of очередь) текущая.appendChild(x);
  const высота = высотаСтраницы(экран);
  if (!вАппарате(экран) && высота > (parseFloat(getComputedStyle(экран).minHeight) || 0) + 1) экран.style.minHeight = высота + 'px';
  const всего = обёртка.children.length;
  const точки = document.createElement('div');
  точки.className = 'hud-phone-page-dots';
  точки.innerHTML = Array.from({ length: всего }, (_, i) => `<button type="button" data-pw-page="${i}" aria-label="Страница ${i + 1}"${i === 0 ? ' class="is-on"' : ''}></button>`).join('');
  обёртка.after(точки);
  обёртка.addEventListener('scroll', () => {
    const i = Math.round(обёртка.scrollLeft / (обёртка.clientWidth || 1));
    точки.querySelectorAll('button').forEach((б, k) => б.classList.toggle('is-on', k === i));
  }, { passive: true });
}
function листать(экран, куда) {
  const обёртка = экран && экран.querySelector(':scope > .hud-phone-pages');
  if (!обёртка) return;
  const i = typeof куда === 'number' ? куда : Math.round(обёртка.scrollLeft / (обёртка.clientWidth || 1)) + (куда === 'next' ? 1 : -1);
  обёртка.scrollTo({ left: Math.max(0, i) * обёртка.clientWidth, behavior: 'smooth' });
}
/** Разложить по страницам видимые главные экраны (после показа, поворота, смены ширины). */
export function страницыВидимых() { экраныВсе().forEach(э => страницы(э)); }

// До разблокировки и в скрытой вкладке у экрана нет размеров. Первое
// измерение делаем до отрисовки, когда браузер уже знает ширину аппарата.
const подНаблюдением = new WeakSet();
export function следитьЗаЭкраномТелефона(корень) {
  if (typeof ResizeObserver !== 'function') return;
  for (const экран of корень.querySelectorAll('.hud-phone-home-screen')) {
    if (подНаблюдением.has(экран)) continue;
    подНаблюдением.add(экран);
    const аппарат = экран.closest('.hud-phone-unlocked');
    let приложение = null;
    const размеры = new ResizeObserver(() => {
      if (!экран.isConnected || !экран.clientWidth || !экран.clientHeight) return;
      // Если телефон сразу открыл чат, дождаться возврата домой.
      const открыто = аппарат?.querySelector('.hud-phone-app-view.active');
      if (приложение !== открыто) {
        if (приложение) размеры.unobserve(приложение);
        приложение = открыто;
        if (приложение) размеры.observe(приложение);
      }
      if (!открыто) страницы(экран);
    });
    размеры.observe(экран);
  }
}
function размер(эл, s) {
  const р = размерВиджета(s);
  if (эл.dataset.s !== (р === 's' ? 's' : 'w')) эл.dataset.s = р === 's' ? 's' : 'w';
  эл.toggleAttribute('data-l', р === 'l');
}
const размерЭл = (эл) => (эл.dataset.s === 's' ? 's' : эл.hasAttribute('data-l') ? 'l' : 'w');
const разложитьВсе = (кроме = null) => экраныВсе().forEach(э => { if (э !== кроме) разложить(э); });

// --- Вход и выход --------------------------------------------------------------
function войти(экран) {
  if (правим && правим !== экран) выйти();
  правим = экран;
  экран.classList.add('is-editing');
  // Пустой док в правке — чтобы было куда положить приложение.
  if (!докЭкрана(экран) && !экран.closest('[data-hud-phone="keypad"]')) создатьДок(экран);
}
export function выйти() {
  if (!правим) return;
  закрытьЛист(правим);
  правим.classList.remove('is-editing');
  const доска = докЭкрана(правим);
  if (доска && !доска.children.length) доска.remove();
  const был = правим;
  правим = null;
  страницы(был, true);
}

// --- Лист «Добавить виджет» ----------------------------------------------------
// Образцы — копии виджетов из запаса этого телефона: с его же данными.
function закрытьЛист(экран) { const л = экран && экран.querySelector(':scope > .hud-pw-sheet'); if (л) л.remove(); }
function открытьЛист(экран) {
  if (экран.querySelector(':scope > .hud-pw-sheet')) return закрытьЛист(экран);
  const пул = пулЭкрана(экран);
  const стоят = new Set(виджетыНастроек().map(в => в.k));
  const можно = ВИДЖЕТЫ.filter(([k]) => виджетДоступен(k) && !стоят.has(k));
  const лист = document.createElement('div');
  лист.className = 'hud-pw-sheet';
  лист.setAttribute('role', 'dialog');
  лист.setAttribute('aria-label', 'Добавить виджет');
  лист.innerHTML = `<div class="hud-pw-sheet-head"><b>Добавить виджет</b><button type="button" class="hud-pw-sheet-x" data-pw-close aria-label="Закрыть">×</button></div>`
    + (можно.length ? `<div class="hud-pw-sheet-list">${можно.map(([k]) => `<div class="hud-pw-opt" data-pw-opt="${k}"><div class="hud-pw-prev"></div>`
      + `<div class="hud-pw-opt-b"><b>${названиеВиджета(k)}</b><span>${РАЗМЕРЫ.map(([р, имя]) => `<button type="button" data-pw-new="${k}" data-pw-s="${р}">${имя}</button>`).join('')}</span></div></div>`).join('')}</div>`
      : '<p class="hud-pw-sheet-none">Все виджеты уже на экране</p>');
  лист.querySelectorAll('[data-pw-opt]').forEach(опц => {
    const образец = пул && пул.querySelector(`:scope > [data-w="${опц.dataset.pwOpt}"]`);
    const место = опц.querySelector('.hud-pw-prev');
    if (!образец || !место) return;
    const копия = образец.cloneNode(true);
    копия.classList.add('is-preview');
    копия.removeAttribute('data-home-id');
    копия.removeAttribute('data-phone-app');
    копия.removeAttribute('tabindex');
    копия.setAttribute('aria-hidden', 'true');
    копия.dataset.s = 's';
    место.appendChild(копия);
  });
  экран.appendChild(лист);
}

function изменить(что, k, s = '') {
  const н = правкаВиджетов(что, k, что === 'size' ? s : '');
  if (!н) return;
  if (что === 'add' && s && s !== 's') н.phoneWidgets = н.phoneWidgets.map(в => (в.k === k ? { k, s: размерВиджета(s) } : в));
  записатьРаскладку(н);
  разложитьВсе();
}

function выбратьФото(кнопка) {
  const ключ = кнопка.dataset.pwPhoto;
  фотоВиджета(ключ, {
    готово: (есть) => document.querySelectorAll(`.hud-phone-emulator[data-wall-k="${CSS.escape(ключ)}"] .hud-pw-photo`).forEach(w => {
      w.classList.toggle('has-img', есть);
      w.classList.toggle('is-empty', !есть);
      const к = w.querySelector('.hud-pw-pick'); if (к) к.textContent = есть ? 'Другое фото' : 'Выбрать фото';
      const п = w.querySelector('.hud-pw-ph span'); if (п) п.textContent = есть ? '' : 'Своё фото';
    }),
  });
}

// Строка переписки в виджете открывает саму переписку: поднимаем «Сообщения»
// и нажимаем её строку в списке — дальше всё как обычно (events.js).
function открытьЧат(строка) {
  const эм = строка.closest('.hud-phone-emulator');
  const вид = эм && эм.querySelector('.hud-phone-app-view[data-phone-view="messages"]');
  if (!вид) return;
  эм.querySelectorAll('.hud-phone-app-view').forEach(v => v.classList.toggle('active', v === вид));
  const ряд = вид.querySelector(`.hud-phone-chat-row[data-chat-target="${CSS.escape(строка.dataset.pwChat)}"]`);
  if (ряд) ряд.click();
}

// --- Перетаскивание --------------------------------------------------------------
function начатьТягу(н) {
  const { эл } = н;
  const сетка = эл.parentElement;
  if (!сетка || !(этоСетка(сетка) || этоДок(сетка))) return;
  const r = эл.getBoundingClientRect();
  н.тяга = true;
  н.сетка = сетка;
  н.масштаб = эл.offsetWidth ? r.width / эл.offsetWidth : 1;
  н.хват = { x: н.x - r.left, y: н.y - r.top };
  сетка.classList.add('is-sorting');
  эл.classList.add('is-drag');
  try { н.анимация = эл.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards' }); н.анимация.pause(); } catch (_) { н.анимация = null; }
  вести(н, н.px, н.py);
}
// Куда можно переложить: сетки страниц и док (в док — только приложения, до четырёх).
function местоДля(н, узел) {
  if (!узел) return null;
  if (этоДок(узел)) {
    if (узел.closest('.hud-phone-home-screen') !== н.экран || н.эл.classList.contains('hud-pw')) return null;
    return узел === н.эл.parentElement || узел.children.length < МЕСТ_В_ДОКЕ ? узел : null;
  }
  return этоСетка(узел) && узел.closest('.hud-phone-home-screen') === н.экран ? узел : null;
}
function переложить(н, куда) {
  if (куда === н.сетка) return;
  н.сетка.classList.remove('is-sorting');
  куда.classList.add('is-sorting');
  н.сетка = куда;
}
function вести(н, x, y) {
  const { эл } = н;
  const под = document.elementFromPoint(x, y);
  const цель = под && под.closest && под.closest('.hud-pw, .hud-phone-app');
  const куда = цель && цель !== эл ? местоДля(н, цель.parentElement) : null;
  if (куда) {
    if (цель !== н.последняя) {
      const дети = [...куда.children];
      const i = куда === эл.parentElement ? дети.indexOf(эл) : -1, j = дети.indexOf(цель);
      куда.insertBefore(эл, i > -1 && i < j ? цель.nextSibling : цель);
      переложить(н, куда);
      н.последняя = цель;
    }
  } else {
    н.последняя = null;
    // Пустое место дока или страницы — в конец.
    const пусто = под && под.closest && местоДля(н, под.closest('.hud-phone-dock, .hud-phone-app-grid'));
    if (пусто && пусто !== эл.parentElement && !цель) { пусто.appendChild(эл); переложить(н, пусто); }
  }
  // У края экрана — соседняя страница, как на телефоне.
  const обёртка = н.экран.querySelector(':scope > .hud-phone-pages');
  if (обёртка) {
    const r = обёртка.getBoundingClientRect();
    const край = x < r.left + 22 ? 'prev' : x > r.right - 22 ? 'next' : '';
    if (край !== н.край) { clearTimeout(н.листаем); н.край = край; if (край) н.листаем = setTimeout(() => { листать(н.экран, край); н.край = ''; }, 520); }
  }
  const сетка = н.сетка;
  const g = сетка.getBoundingClientRect();
  const tx = (x - g.left - н.хват.x) / н.масштаб - эл.offsetLeft;
  const ty = (y - g.top - н.хват.y) / н.масштаб - эл.offsetTop;
  const t = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(1.04)`;
  if (н.анимация && н.анимация.effect && н.анимация.effect.setKeyframes) н.анимация.effect.setKeyframes([{ transform: t }, { transform: t }]);
}
function положить(н) {
  const { эл, сетка, экран } = н;
  clearTimeout(н.листаем);
  if (н.анимация) { try { н.анимация.cancel(); } catch (_) { /* уже нет */ } }
  эл.classList.remove('is-drag');
  if (сетка) сетка.classList.remove('is-sorting');
  if (!сетка || !эл.isConnected) return;
  const ids = сеткиЭкрана(экран).flatMap(с => [...с.children]).map(x => x.dataset && x.dataset.homeId).filter(Boolean);
  const доска = докЭкрана(экран);
  const док = доска ? [...доска.children].map(x => x.dataset && x.dataset.homeId).filter(Boolean) : докГлавного();
  const весь = порядокГлавного();
  // Порядок знает и док: приложение из дока стоит в общем списке там, где было.
  // Выключенные приложения из дока не теряем: их место в хвосте (phone-settings.js).
  записатьРаскладку({ phoneHomeOrder: [...ids, ...весь.filter(id => !ids.includes(id))], phoneDock: [...док, ...докСкрытые().filter(id => !док.includes(id))] });
  разложитьВсе(экран);
  страницы(экран, true);
}
const сброситьНажатие = () => { if (нажатие) clearTimeout(нажатие.таймер); нажатие = null; };

// Палец, который зажал плитку, дальше тащит её: прокрутку ленты под ним
// останавливает только этот слушатель (не пассивный, на самом экране — не на
// всём документе, чтобы не тормозить прокрутку чата).
function слушатьКасания(экран) {
  if (экран.__hudPwTouch) return;
  экран.__hudPwTouch = true;
  экран.addEventListener('touchmove', (e) => {
    // Лист «Добавить виджет» листается сам: иначе до нижних виджетов было не дотянуться.
    const вЛисте = e.target && e.target.closest && e.target.closest('.hud-pw-sheet');
    const тянем = нажатие && нажатие.экран === экран && (нажатие.тяга || нажатие.ресайз);
    if (e.cancelable && (тянем || (правим === экран && !вЛисте))) e.preventDefault();
  }, { passive: false });
}

const кнопкаПравки = '.hud-pw-x, .hud-pw-size, .hud-pw-bar, .hud-pw-sheet, .hud-pw-pick';
function нажали(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const t = e.target;
  const экран = t && t.closest && t.closest('.hud-phone-home-screen');
  if (экран && правим === экран && t.closest('.hud-pw-size')) return начатьРесайз(e, экран, t.closest('.hud-pw'));
  if (!экран || t.closest('[data-hud-phone="keypad"]') || t.closest(кнопкаПравки)) return;
  if (правим && !правим.isConnected) правим = null;
  const эл = t.closest('.hud-pw, .hud-phone-app');
  const вСетке = !!(эл && эл.parentElement && (этоСетка(эл.parentElement) || этоДок(эл.parentElement)));
  слушатьКасания(экран);
  сброситьНажатие();
  if (!вСетке) return;
  нажатие = { экран, эл, id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, тяга: false, сразу: правим === экран };
  if (нажатие.сразу) return;
  const н = нажатие;
  н.таймер = setTimeout(() => {
    if (нажатие !== н || !экран.isConnected) return;
    войти(экран);
    н.долгое = true;
    начатьТягу(н);
  }, ДОЛГОЕ);
}
// --- Размер виджета ручкой ---------------------------------------------------------
// Как на телефоне: ручку в углу тянут — виджет растягивается или сжимается
// до ближайшего размера: малый 2×2, широкий 4×2, большой 4×4. Просто нажатие —
// следующий размер по кругу (клик по [data-pw-size]).
function начатьРесайз(e, экран, эл) {
  if (!эл || !этоСетка(эл.parentElement)) return;
  слушатьКасания(экран);
  сброситьНажатие();
  const r = эл.getBoundingClientRect(), g = эл.parentElement.getBoundingClientRect();
  const был = размерЭл(эл);
  нажатие = { экран, эл, id: e.pointerId, x: e.clientX, y: e.clientY, ресайз: true, двинули: false, был, стал: был,
    лево: r.left, верх: r.top, ширинаСетки: g.width, база: был === 'l' ? r.height / 2 : r.height };
}
function вестиРесайз(н, x, y) {
  if (!н.двинули && Math.hypot(x - н.x, y - н.y) <= СДВИГ) return;
  н.двинули = true;
  const ширина = x - н.лево, высота = y - н.верх;
  const стал = высота > н.база * 1.5 ? 'l' : ширина > н.ширинаСетки * 0.62 ? 'w' : 's';
  if (стал !== н.стал) { н.стал = стал; размер(н.эл, стал); }
}
function ведут(e) {
  const н = нажатие;
  if (!н || e.pointerId !== н.id) return;
  if (н.ресайз) { if (e.cancelable) e.preventDefault(); вестиРесайз(н, e.clientX, e.clientY); return; }
  н.px = e.clientX; н.py = e.clientY;
  if (!н.тяга) {
    const d = Math.hypot(e.clientX - н.x, e.clientY - н.y);
    if (н.сразу) { if (d > СДВИГ) начатьТягу(н); }
    else if (d > ДРОЖЬ) сброситьНажатие();
    return;
  }
  if (e.cancelable) e.preventDefault();
  вести(н, e.clientX, e.clientY);
}
function отпустили(e) {
  const н = нажатие;
  if (!н || e.pointerId !== н.id) return;
  clearTimeout(н.таймер);
  if (н.ресайз) {
    нажатие = null;
    if (!н.двинули) return;           // нажатие — размер сменит клик
    глушитьДо = сейчас() + 400;
    if (н.стал !== н.был) изменить('size', н.эл.dataset.w, н.стал);
    return;
  }
  if (н.тяга) положить(н);
  if (н.тяга || н.долгое) глушитьДо = сейчас() + 400;
  нажатие = null;
}

// stopImmediatePropagation: на документе висят и другие слушатели нажатий в
// фазе захвата (они открыли бы приложение поверх открытой переписки).
const погасить = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
function клик(e) {
  const t = e.target;
  if (!t || !t.closest) return;
  const экран = t.closest('.hud-phone-home-screen');
  if (глушитьДо && сейчас() < глушитьДо) { глушитьДо = 0; if (экран) return погасить(e); }
  глушитьДо = 0;
  if (правим && !правим.isConnected) правим = null;
  // Нажатие мимо экрана в правке — выходим, а само нажатие идёт дальше.
  if (правим && экран !== правим) { выйти(); return; }
  const точка = экран && t.closest('[data-pw-page]');
  if (точка) { погасить(e); листать(экран, Number(точка.dataset.pwPage)); return; }
  if (экран && экран === правим) {
    погасить(e);
    if (t.closest('[data-pw-done]')) return выйти();
    if (t.closest('[data-pw-add]')) return открытьЛист(экран);
    if (t.closest('.hud-pw-sheet')) {
      const н = t.closest('[data-pw-new]');
      if (н) { изменить('add', н.dataset.pwNew, н.dataset.pwS); закрытьЛист(экран); }
      else if (t.closest('[data-pw-close]')) закрытьЛист(экран);
      return;
    }
    const x = t.closest('[data-pw-remove]'); if (x) return изменить('remove', x.dataset.pwRemove);
    const р = t.closest('[data-pw-size]'); if (р) return изменить('size', р.dataset.pwSize);
    const ф = t.closest('[data-pw-photo]'); if (ф) return выбратьФото(ф);
    // Пустое место экрана — как на телефоне: правка закончена.
    if (!t.closest('.hud-pw, .hud-phone-app, .hud-pw-bar, .hud-phone-dock, .hud-phone-page-dots')) выйти();
    return;
  }
  if (!экран) return;
  const ф = t.closest('.hud-pw [data-pw-photo]'); if (ф) { погасить(e); return выбратьФото(ф); }
  const ч = t.closest('.hud-pw [data-pw-chat]'); if (ч) { погасить(e); открытьЧат(ч); }
}

if (typeof document !== 'undefined' && document.addEventListener && !globalThis.__hudPwEdit) {
  globalThis.__hudPwEdit = true;
  document.addEventListener('pointerdown', нажали, true);
  document.addEventListener('pointermove', ведут, { capture: true, passive: false });
  document.addEventListener('pointerup', отпустили, true);
  document.addEventListener('pointercancel', отпустили, true);
  document.addEventListener('click', клик, true);
  // Долгое нажатие на телефоне открыло бы меню браузера поверх плитки.
  document.addEventListener('contextmenu', (e) => { if ((нажатие || правим) && e.target && e.target.closest && e.target.closest('.hud-phone-home-screen')) e.preventDefault(); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && правим) выйти(); }, true);
  let ждёт = 0;
  // Касание — перемерить только свой телефон (или плавающий); смена ширины окна — все видимые.
  let где = null;
  const позже = (корень = null) => { clearTimeout(ждёт); где = корень; ждёт = setTimeout(() => { const к = где; где = null; if (к && к.isConnected) к.querySelectorAll('.hud-phone-home-screen').forEach(э => страницы(э)); else страницыВидимых(); }, 260); };
  const свой = (t) => t && t.closest && (t.closest('.hud-phone-emulator') || t.closest('.hud-pf') || (t.closest('#hud-pf-btn') ? document.querySelector('.hud-pf') : null) || (t.closest('.hud-tab') ? t.closest('.hud-os-card') : null));
  document.addEventListener('pointerup', (e) => { const к = свой(e.target); if (к) позже(к); }, true);
  document.addEventListener('keyup', (e) => { const к = свой(e.target); if (к) позже(к); }, true);
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('resize', () => позже(), { passive: true });
}
