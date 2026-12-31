/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "customize_js";
export const __webpack_esm_ids__ = ["customize-detail_js","customize_js"];
export const __webpack_esm_modules__ = {

  "./customize-detail.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
  __webpack_require__.d(__webpack_exports__, {
    "ПАРЫ_КОНТРАСТА": () => (  ПАРЫ_КОНТРАСТА),
    "ПОДРОБНО_РАЗДЕЛЫ": () => (  ПОДРОБНО_РАЗДЕЛЫ),
    "задатьОткрыто": () => (  задатьОткрыто),
    "обновитьЗначкиКонтраста": () => (  обновитьЗначкиКонтраста),
    "переключитьПодробно": () => (  переключитьПодробно),
    "подписьПодробно": () => (  подписьПодробно),
    "разложитьПодробно": () => (  разложитьПодробно),
    "сколькоНастроек": () => (  сколькоНастроек),
    "состояниеЗначка": () => (  состояниеЗначка)
  });
  var _settings_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./settings.js");
  var _contrast_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./contrast.js");


















const ПОДРОБНО_РАЗДЕЛЫ = ['bars', 'weather', 'colors', 'drama', 'phone', 'memory', 'intercepts', 'fonts'];

const ID = 'hud-custom-detail';
const склонение = (n, [один, два, пять]) => {
  const m10 = n % 10, m100 = n % 100;
  return m10 === 1 && m100 !== 11 ? один : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? два : пять;
};
const подписьПодробно = (n) => `Подробно · ${n} ${склонение(n, ['настройка', 'настройки', 'настроек'])}`;


const сколькоНастроек = (узел) => new Set([...узел.querySelectorAll('[data-key]')].map(п => п.dataset.key)).size;


function разложитьПодробно(панель, { открыто = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customDetailOpen === true, режим = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customDetailMode } = {}) {
  if (!панель || режим === 'flat') return null;
  try {
    const разделы = ПОДРОБНО_РАЗДЕЛЫ.map(id => панель.querySelector(`:scope > [data-sec="${id}"]`)).filter(Boolean);
    if (!разделы.length || панель.querySelector('#' + ID)) return null;
    const блок = document.createElement('div');
    блок.id = ID;
    блок.className = 'hud-custom-detail';
    блок.setAttribute('role', 'region');
    блок.setAttribute('aria-label', 'Подробные настройки');
    const кнопка = document.createElement('button');
    кнопка.type = 'button';
    кнопка.className = 'hud-detail-toggle';
    кнопка.setAttribute('aria-controls', ID);

    разделы[0].before(кнопка);
    кнопка.after(блок);
    разделы.forEach(р => блок.appendChild(р));
    кнопка.innerHTML = `<span class="hud-detail-toggle-text">${подписьПодробно(сколькоНастроек(блок))}</span><span class="hud-detail-toggle-chev" aria-hidden="true"></span>`;
    задатьОткрыто(панель, открыто);
    return блок;
  } catch (e) {
    console.error('[HUD] «Подробно» не разложилось, окно остаётся плоским:', e);

    try {
      const блок = панель.querySelector('#' + ID), кнопка = панель.querySelector('.hud-detail-toggle');
      if (блок) { [...блок.children].forEach(р => блок.before(р)); блок.remove(); }
      if (кнопка) кнопка.remove();
    } catch (_) {   }
    return null;
  }
}

function задатьОткрыто(панель, открыто) {
  const блок = панель && панель.querySelector('#' + ID);
  const кнопка = панель && панель.querySelector('.hud-detail-toggle');
  if (!блок || !кнопка) return;
  блок.hidden = !открыто;
  кнопка.setAttribute('aria-expanded', String(!!открыто));
  кнопка.classList.toggle('is-open', !!открыто);
}


function переключитьПодробно(кнопка, сохранить) {
  const панель = кнопка.parentElement;
  const открыто = кнопка.getAttribute('aria-expanded') !== 'true';
  задатьОткрыто(панель, открыто);
  _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customDetailOpen = открыто;
  if (typeof сохранить === 'function') сохранить();
}




const ПАРЫ_КОНТРАСТА = {
  accentColor: 'card', textColor: 'card', textMutedColor: 'card',
  dramaColor: 'card', memoryAccent: 'card', nsfwColor: 'card', clockColor: 'topbar',
};

function фоныДля(вид, s, подложка) {
  const карточка = (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .Aq)(s, подложка);
  if (вид !== 'topbar') return карточка;
  const верх = (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .ep)(s.topBarBg);
  if (!верх) return карточка;
  const альфа = Math.max(0, Math.min(100, Number(s.topBarAlpha ?? 100))) / 100;
  return карточка.map(ф => (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .eN)((0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .tw)({ ...верх, a: верх.a * альфа }, (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .ep)(ф))));
}


function состояниеЗначка(ключ, s = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, подложка = (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .OT)()) {
  const вид = ПАРЫ_КОНТРАСТА[ключ];
  const цвет = s[ключ];
  if (!вид || !цвет || !(0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .ep)(цвет)) return (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .uG)(NaN);
  const к = (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .IA)(цвет, фоныДля(вид, s, подложка));

  const подправлено = ['accentColor', 'textMutedColor'].includes(ключ) && s.autoAccentText !== 'off' ? (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .Sx)(цвет, s, подложка) : null;
  return (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .uG)(к, { подправлено: подправлено && подправлено.подправлен ? подправлено : null });
}


function обновитьЗначкиКонтраста(корень) {
  if (!корень) return;
  const подложка = (0,_contrast_js__WEBPACK_IMPORTED_MODULE_1__  .OT)();
  for (const поле of корень.querySelectorAll('input[type="color"][data-key]')) {
    const ключ = поле.dataset.key;
    if (!ПАРЫ_КОНТРАСТА[ключ]) continue;
    const дом = поле.parentElement;
    let знак = дом.querySelector(`:scope > .hud-contrast-badge[data-for="${ключ}"]`);
    if (!знак) {
      знак = document.createElement('span');
      знак.className = 'hud-contrast-badge';
      знак.dataset.for = ключ;
      дом.appendChild(знак);
    }
    const з = состояниеЗначка(ключ, _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, подложка);


    if (знак.dataset.state !== з.состояние) знак.dataset.state = з.состояние;
    if (знак.textContent !== з.текст) знак.textContent = з.текст;
    if (знак.title !== з.подсказка) { знак.title = з.подсказка; знак.setAttribute('aria-label', з.подсказка); }
  }
}




  },

  "./customize.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {



__webpack_require__.d(__webpack_exports__, {
  makeFontOptions: () => (  fonts .yW),
  "вернутьПрокрутки": () => (  вернутьПрокрутки),
  "загрузитьПример": () => (  загрузитьПример),
  "закрытьКастомизацию": () => (  закрытьКастомизацию),
  "карточкаПримера": () => (  карточкаПримера),
  "открытьКастомизацию": () => (  открытьКастомизацию),
  "подключить": () => (  подключить),
  "разметкаПанелиТемы": () => (  разметкаПанелиТемы),
  "снятьПрокрутки": () => (  снятьПрокрутки),
  "собратьПросмотр": () => (  собратьПросмотр)
});

__webpack_require__.r(__webpack_exports__);


var themes = __webpack_require__("./themes.js");

var tavern_theme = __webpack_require__("./tavern-theme.js");

var trust_stages = __webpack_require__("./render/trust-stages.js");

var notice_dice = __webpack_require__("./render/notice-dice.js");

var customize_links = __webpack_require__("./customize-links.js");

var events = __webpack_require__("./events.js");

var settings = __webpack_require__("./settings.js");

var utils = __webpack_require__("./utils.js");

var fonts = __webpack_require__("./fonts.js");

var views = __webpack_require__("./render/views.js");

var era = __webpack_require__("./era.js");

var tabs_order = __webpack_require__("./tabs-order.js");
;











const нет = (к) => (0,settings .YG)(к) === false;

const ВЫКЛЮЧАТЕЛИ = {
  weightView: [() => нет('enableWeight'), 'Вес и калории'],
  lossView: [() => нет('enablePregnancyLoss'), 'Выкидыш и аборт'],
  trustScarsView: [() => нет('enableScars'), 'Шрамы отношений'],
  underwearView: [() => settings .W0.enableUnderwear !== true, 'Бельё'],
  stiView: [() => !['basic', 'full'].includes(settings .W0.stiMode), 'ЗППП'],
  factionsView: [() => settings .W0.factions === 'off', 'Фракции'],
  meanwhileView: [() => нет('meanwhile'), 'Тем временем'],
  duelView: [() => нет('enableVerbalDuel'), 'Словесная дуэль'],
  tempoView: [() => нет('enableTempo'), 'Темп и X-ray'],
  sceneClockView: [() => нет('enableSceneClock'), 'Часы сцены'],
  familyTreeView: [() => нет('enableFamilyTree'), 'Родня'],
  abilitiesView: [() => нет('powersAbilities'), 'Способности с пределами'],
  effectsView: [() => нет('powersEffects'), 'Чары и эффекты с таймером'],
};
const МАГИЧЕСКИЕ = ['abilitiesView', 'effectsView'];


function почемуНеВидно(ключ, группа = '') {
  if (МАГИЧЕСКИЕ.includes(ключ) && !(0,era .m0)()) return { магия: true };
  const в = ВЫКЛЮЧАТЕЛИ[ключ];
  if (в && в[0]()) return { имя: в[1] };
  const вкладка = tabs_order .GY.find(x => x.id === tabs_order .UU[группа]);
  if (вкладка && вкладка.enable && settings .W0[вкладка.enable] === false) return { имя: вкладка.имя };
  return '';
}


function пометкаВыключено(ключ, группа = '') {
  const п = почемуНеВидно(ключ, группа);
  if (!п) return '';
  return `<p class="hud-custom-off" data-off-for="${ключ}">` + (п.магия
    ? '<span>Блок появляется в мире с магией. Сейчас эпоха без неё, поэтому на карточке его нет.</span>'
    : `<span>Блок выключен, на карточке его нет. Включается в настройках HUD:</span> <b>${п.имя}</b>`) + '</p>';
}




var sti = __webpack_require__("./render/sti.js");
;















const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const массив = (v) => Array.isArray(v) ? v.slice() : [];


let цены = null;
function задатьЦены(итог) {
  цены = null;
  if (!итог || !итог.инструкция) return;
  цены = Object.fromEntries(итог.инструкция.разделы.filter(р => р.ключ).map(р => [р.ключ, р.цена]));
}

function строка(в, i, всего) {
  const скрыта = массив(settings .W0.tabHidden).includes(в.id);
  const закреп = массив(settings .W0.tabPinned).includes(в.id);
  const выкл = в.enable && settings .W0[в.enable] === false;
  const цена = в.enable && цены && цены[в.enable];
  const состояние = выкл ? 'выключено: модель этот блок не пишет'
    : скрыта ? `скрыто — блок всё равно пишется${цена ? ` (≈${цена} ток.)` : ''}`
      : закреп ? 'закреплено слева' : (цена ? `≈${цена} ток.` : '');
  return `<li class="hud-ct-row${скрыта ? ' is-hidden' : ''}${закреп ? ' is-pinned' : ''}${выкл ? ' is-off' : ''}" data-id="${esc(в.id)}">`
    + `<span class="hud-ct-handle" aria-hidden="true" title="Перетащить">⠿</span>`
    + `<span class="hud-ct-name"><b>${esc(в.значок)} ${esc(в.имя)}</b>${состояние ? `<small>${esc(состояние)}</small>` : ''}</span>`
    + `<span class="hud-ct-btns">`
    + `<button type="button" data-ct="up" aria-label="Выше: ${esc(в.имя)}"${i === 0 ? ' disabled' : ''}>↑</button>`
    + `<button type="button" data-ct="down" aria-label="Ниже: ${esc(в.имя)}"${i === всего - 1 ? ' disabled' : ''}>↓</button>`
    + `<button type="button" data-ct="pin" aria-pressed="${закреп}" title="Закрепить слева — первой в полосе">${закреп ? 'открепить' : 'закрепить'}</button>`
    + `<button type="button" data-ct="hide" aria-pressed="${скрыта}" title="Скрыть ярлык; блок по-прежнему пишется и копится">${скрыта ? 'показать' : 'скрыть'}</button>`
    + (в.enable && скрыта && !выкл ? `<button type="button" data-ct="off" title="Выключить сам блок: модель перестанет его писать">выключить</button>` : '')
    + `</span></li>`;
}

function списокВкладок() {
  const порядок = (0,tabs_order .S)(settings .W0).filter(id => tabs_order .GY.some(в => в.id === id));
  return порядок.map((id, i) => строка(tabs_order .GY.find(в => в.id === id), i, порядок.length)).join('');
}

function разметкаВкладок() {
  return `<details class="hud-custom-views hud-custom-tabs hud-smooth"><summary>🗂 Вкладки</summary>`
    + `<p class="hud-ct-note">Порядок вкладок в карточке. <b>Скрыть</b> — убрать ярлык, а блок пусть пишется и копится (нужен модели и соседним блокам). <b>Выключить</b> — модель перестаёт его писать, и он ничего не стоит. Закреплённые стоят слева. Порядок можно менять и прямо в карточке: зажмите ярлык и тяните.</p>`
    + `<ul class="hud-ct-list" role="list">${списокВкладок()}</ul></details>`;
}


const шагВкладок = () => (0,events .pL)('', ['tabOrder', 'tabPinned', 'tabHidden', ...tabs_order .GY.map(в => в.enable).filter(Boolean)]);


function сохранитьПорядок(порядок, основа, обновить) {

  шагВкладок();
  const прежний = массив(settings .W0.tabOrder);
  settings .W0.tabOrder = [...порядок, ...прежний.filter(id => !порядок.includes(id))];
  основа.saveSettings();
  обновить();
}

function подключитьВкладки(окно, основа, обновить) {
  const перерисоватьСписок = () => { const сп = окно.querySelector('.hud-ct-list'); if (сп) сп.innerHTML = списокВкладок(); };
  const применить = () => { основа.видыМенялись = true; перерисоватьСписок(); обновить(); };
  окно.addEventListener('click', (e) => {
    const кн = e.target.closest && e.target.closest('.hud-ct-list button[data-ct]');
    if (!кн) return;
    const id = кн.closest('.hud-ct-row').dataset.id;
    const дело = кн.dataset.ct;
    if (дело === 'up' || дело === 'down') {
      сохранитьПорядок((0,tabs_order .UH)((0,tabs_order .S)(settings .W0).filter(x => tabs_order .GY.some(в => в.id === x)), id, дело === 'up' ? -1 : 1), основа, () => {});
      применить();
      окно.querySelector(`.hud-ct-row[data-id="${id}"] button[data-ct="${дело}"]`)?.focus();
      return;
    }
    шагВкладок();
    if (дело === 'pin') {
      const з = массив(settings .W0.tabPinned);
      settings .W0.tabPinned = з.includes(id) ? з.filter(x => x !== id) : [...з, id];

      settings .W0.tabHidden = массив(settings .W0.tabHidden).filter(x => x !== id || з.includes(id));
    } else if (дело === 'hide') {
      const с = массив(settings .W0.tabHidden);
      settings .W0.tabHidden = с.includes(id) ? с.filter(x => x !== id) : [...с, id];
      if (!с.includes(id)) settings .W0.tabPinned = массив(settings .W0.tabPinned).filter(x => x !== id);
    } else if (дело === 'off') {
      const в = tabs_order .GY.find(x => x.id === id);
      if (в && в.enable) settings .W0[в.enable] = false;
    }
    основа.saveSettings();
    применить();
  });


  let тянем = null;
  окно.addEventListener('pointerdown', (e) => {
    const ручка = e.target.closest && e.target.closest('.hud-ct-handle');
    if (!ручка) return;
    const ряд = ручка.closest('.hud-ct-row');
    e.preventDefault();
    try { ручка.setPointerCapture(e.pointerId); } catch (_) {   }
    тянем = { ряд, ручка, id: e.pointerId };
    ряд.classList.add('is-dragging');
  });
  окно.addEventListener('pointermove', (e) => {
    if (!тянем || e.pointerId !== тянем.id) return;
    const { ряд } = тянем;
    const пред = ряд.previousElementSibling, след = ряд.nextElementSibling;
    if (пред && e.clientY < пред.getBoundingClientRect().top + пред.offsetHeight / 2) ряд.after(пред);
    else if (след && e.clientY > след.getBoundingClientRect().top + след.offsetHeight / 2) ряд.before(след);
  });
  const отпустить = (e) => {
    if (!тянем || e.pointerId !== тянем.id) return;
    тянем.ряд.classList.remove('is-dragging');
    тянем = null;
    const порядок = [...окно.querySelectorAll('.hud-ct-list .hud-ct-row')].map(р => р.dataset.id);
    сохранитьПорядок(порядок, основа, () => {});
    применить();
  };
  окно.addEventListener('pointerup', отпустить);
  окно.addEventListener('pointercancel', отпустить);
}




var block_pins_ui = __webpack_require__("./block-pins-ui.js");

var intimacy = __webpack_require__("./render/intimacy.js");

var hud_block = __webpack_require__("./hud-block.js");

var offload = __webpack_require__("./offload.js");

var hud_parser = __webpack_require__("./hud-parser.js");

var carryover = __webpack_require__("./render/carryover.js");
;









const РАЗДЕЛ = /(;\s+|\s\|\s)/;
const КОД = /^([A-Za-z][A-Za-z0-9_]{0,5}):\s*/;
const БЛОК = /^\[HUD\]\n```json\n([\s\S]*)\n```\n\[\/HUD\]$/;


function кусокДляПеревода(s) {
  const т = String(s || '').trim();
  if (!/\p{L}{2}/u.test(т)) return false;
  if (/^[a-z][a-z_-]*$/.test(т)) return false;
  if (/^[A-Z0-9_]{1,6}$/.test(т)) return false;
  if (/^\{\{\w+\}\}$/.test(т)) return false;
  if (/[А-Яа-яЁё]/.test(т)) return false;


  const слова = т.match(/\p{L}[\p{L}'’-]*/gu) || [];
  if (слова.every(w => /^\p{Lu}/u.test(w))) return false;
  return true;
}


function отобразитьСтроку(s, f) {
  if (typeof s !== 'string' || !s) return s;
  const блок = s.match(БЛОК);
  if (блок) {
    try {
      const данные = JSON.parse(блок[1]);
      const отступ = /\n "/.test(блок[1]) ? 1 : 0;
      return '[HUD]\n```json\n' + JSON.stringify(отобразитьЗначение(данные, f), null, отступ || undefined) + '\n```\n[/HUD]';
    } catch (_) { return s; }
  }
  return s.split(РАЗДЕЛ).map((часть, i) => {
    if (i % 2) return часть;
    const код = (часть.match(КОД) || [''])[0];
    const остаток = часть.slice(код.length);
    const м = остаток.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!м || !кусокДляПеревода(м[2])) return часть;
    const новый = f(м[2]);
    return код + м[1] + (typeof новый === 'string' && новый ? новый : м[2]) + м[3];
  }).join('');
}


function отобразитьЗначение(v, f) {
  if (typeof v === 'string') return отобразитьСтроку(v, f);
  if (Array.isArray(v)) return v.map(x => отобразитьЗначение(x, f));
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    const out = {};
    for (const [к, x] of Object.entries(v)) out[к] = отобразитьЗначение(x, f);
    return out;
  }
  return v;
}


function кускиПримера(модуль) {
  const все = new Set();
  const собрать = (к) => { все.add(к); return к; };
  for (const v of Object.values(модуль)) {
    const значение = typeof v === 'function' ? v('') : v;
    отобразитьЗначение(значение, собрать);
  }
  return [...все];
}


function перевестиМодуль(модуль, перевод) {
  const f = (к) => перевод(к) || к;
  const out = {};
  for (const [имя, v] of Object.entries(модуль)) {
    out[имя] = typeof v === 'function' ? (...а) => отобразитьЗначение(v(...а), f) : отобразитьЗначение(v, f);
  }
  return out;
}




var i18n = __webpack_require__("./i18n.js");

var conception = __webpack_require__("./render/conception.js");

var turn_notes = __webpack_require__("./turn-notes.js");

var sample_meta = __webpack_require__("./sample-meta.js");

var medieval_life = __webpack_require__("./render/medieval-life.js");

var fx = __webpack_require__("./render/fx.js");

var lazy_svg = __webpack_require__("./render/lazy-svg.js");

var help = __webpack_require__("./help.js");

var customize_detail = __webpack_require__("./customize-detail.js");

var chat_looks = __webpack_require__("./chat-looks.js");
;

















const РЯДЫ = '.hud-theme-row[title]';
const ПУНКТЫ = '.hud-theme-row, .hud-role, .hud-theme-preset, .hud-theme-packs > label, .hud-pset-row, .hud-ct-row';
const норм = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');

function разметитьПояснения(панель) {
  for (const ряд of панель.querySelectorAll(РЯДЫ)) {
    if (ряд.querySelector(':scope > .hud-custom-q')) continue;
    const метка = ряд.querySelector(':scope > label');
    const кнопка = '<button type="button" class="hud-custom-q" aria-expanded="false" aria-label="Что это" title="Что это">?</button>';
    if (метка) метка.insertAdjacentHTML('afterend', кнопка); else ряд.insertAdjacentHTML('afterbegin', кнопка);
  }
}
function переключитьПояснение(кнопка) {
  const ряд = кнопка.closest('.hud-theme-row');
  if (!ряд) return;
  let текст = ряд.nextElementSibling;
  if (!текст || !текст.classList.contains('hud-custom-hint')) {
    текст = document.createElement('div');
    текст.className = 'hud-custom-hint';
    текст.hidden = true;

    текст.textContent = ряд.getAttribute('title') || '';
    ряд.after(текст);
  }
  текст.hidden = !текст.hidden;
  кнопка.setAttribute('aria-expanded', String(!текст.hidden));
  кнопка.classList.toggle('is-open', !текст.hidden);
}


function искатьВОкне(панель, запрос) {
  const слова = норм(запрос).trim().split(' ').filter(Boolean);
  const группы = [...панель.querySelectorAll('details')];
  const подробно = панель.querySelector('#hud-custom-detail');
  const итог = панель.querySelector('.hud-custom-found');
  if (!слова.length) {
    панель.classList.remove('hud-custom-searching');
    панель.querySelectorAll('.hud-custom-miss, .hud-custom-hit').forEach(э => э.classList.remove('hud-custom-miss', 'hud-custom-hit'));
    группы.forEach(д => { if (д.dataset.wasOpen !== undefined) { д.open = д.dataset.wasOpen === '1'; delete д.dataset.wasOpen; } });
    if (подробно && подробно.dataset.wasHidden !== undefined) { подробно.hidden = подробно.dataset.wasHidden === '1'; delete подробно.dataset.wasHidden; }
    if (итог) итог.textContent = '';
    return 0;
  }
  if (!панель.classList.contains('hud-custom-searching')) {
    группы.forEach(д => { д.dataset.wasOpen = д.open ? '1' : '0'; });
    if (подробно) подробно.dataset.wasHidden = подробно.hidden ? '1' : '0';
  }
  панель.classList.add('hud-custom-searching');
  if (подробно) подробно.hidden = false;
  let найдено = 0;
  for (const пункт of панель.querySelectorAll(ПУНКТЫ)) {
    if (пункт.closest('.hud-custom-find')) continue;
    const текст = норм(пункт.textContent + ' ' + (пункт.getAttribute('title') || '') + ' ' + [...пункт.querySelectorAll('option')].map(о => о.textContent).join(' '));
    const есть = слова.every(с => текст.includes(с));
    пункт.classList.toggle('hud-custom-hit', есть);
    пункт.classList.toggle('hud-custom-miss', !есть);
    if (есть) найдено++;
  }
  for (const д of группы.reverse()) {
    const есть = !!д.querySelector('.hud-custom-hit');
    д.classList.toggle('hud-custom-miss', !есть);
    if (есть) д.open = true;
  }
  if (итог) итог.textContent = найдено ? `${(0,i18n .hC)('Найдено')}: ${найдено}` : (0,i18n .hC)('Ничего не нашлось');

  const первое = [...панель.querySelectorAll('.hud-custom-hit')].find(п => п.getClientRects().length);
  if (первое && window.matchMedia?.('(max-width: 600px)').matches) (0,utils .pd)(первое, { отступ: 90 });
  return найдено;
}


function подключитьЛёгкостьОкна(панель) {
  if (!панель) return;
  try {
    разметитьПояснения(панель);
    if (панель.dataset.easy) return;
    панель.dataset.easy = '1';
    панель.addEventListener('click', (e) => {
      const вопрос = e.target.closest('.hud-custom-q');
      if (!вопрос) return;
      e.preventDefault(); e.stopPropagation();
      переключитьПояснение(вопрос);
    }, true);
    let таймер = 0;
    панель.addEventListener('input', (e) => {
      if (!e.target.matches('.hud-custom-search')) return;
      clearTimeout(таймер);
      таймер = setTimeout(() => искатьВОкне(панель, e.target.value), 120);
    });
    панель.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && e.target.matches('.hud-custom-search') && e.target.value) { e.stopPropagation(); e.target.value = ''; искатьВОкне(панель, ''); }
    }, true);

    панель.closest('.hud-custom-dialog')?.querySelector('.hud-custom-preview')?.addEventListener('click', () => {
      const поле = панель.querySelector('.hud-custom-search');
      if (поле && поле.value) { поле.value = ''; искатьВОкне(панель, ''); }
    }, true);
  } catch (e) { console.warn('[TavernOS HUD] кастомизация: пояснения и поиск', e); }
}



;



































let ПРИМЕР_RU = null, ПРИМЕР_EN = null;
async function загрузитьПример() {
  if ((0,i18n .Rn)()) ПРИМЕР_EN ||= await __webpack_require__.e(  "render_sample-hud-en_js").then(__webpack_require__.bind(__webpack_require__, "./render/sample-hud-en.js"));
  else ПРИМЕР_RU ||= await __webpack_require__.e(  "render_sample-hud_js").then(__webpack_require__.bind(__webpack_require__, "./render/sample-hud.js"));
}
let примерТаблицы = null, ключПримера = '';
const пример = () => {

  if (!(0,i18n .Rn)() || !ПРИМЕР_EN) return ПРИМЕР_RU || ПРИМЕР_EN;
  const ключ = (0,i18n .dV)();
  if (!ключ) return ПРИМЕР_EN;
  if (ключ !== ключПримера) { примерТаблицы = перевестиМодуль(ПРИМЕР_EN, i18n .rC); ключПримера = ключ; }
  return примерТаблицы;
};
const текстПримера = (s) => ((0,i18n .dV)() ? отобразитьСтроку(s, (к) => (0,i18n .rC)(к) || к) : s);














let основа = null;



const рисункиМеста = (место, приставка = '') => Object.entries(settings .yn).flatMap(([id, [значками, , свои]]) => {
  const имя = ((0,themes .O4)(id) || {}).label || id;
  return [
    ...(значками.includes(место) ? [[приставка + id, (0,i18n .Rn)() ? 'Drawing: ' + (0,i18n .hC)(имя) : 'Рисунок: ' + имя]] : []),
    ...(свои.includes(место) && settings .pp.includes(id) ? [[приставка + 'img:' + id, (0,i18n .Rn)() ? 'Picture: ' + (0,i18n .hC)(имя) : 'Картинка: ' + имя]] : []),
  ];
});
function подключить(связь) { основа = связь; }







const вАтрибуты = (о) => new Proxy(о, { get: (т, к) => (typeof т[к] === 'string' ? т[к].replace(/[&<>"]/g, (з) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[з])) : т[к]) });
function разметкаПанелиТемы() {



  const s = вАтрибуты(settings .W0.phoneThemeAuto !== false ? { ...settings .W0, ...(0,settings .Tk)() } : settings .W0);
  return `
        <div class="hud-custom-find" data-guide-skip><input type="search" class="hud-custom-search" placeholder="🔍 Найти настройку вида" aria-label="Найти настройку вида" autocomplete="off"><span class="hud-custom-found" aria-live="polite"></span></div>
        <div class="hud-theme-presets">
          <div class="hud-theme-presets-title">Готовые темы</div>
          <div class="hud-theme-presets-row">${(0,themes .$e)(s.themePreset)}</div>
          <div class="hud-theme-palettes-row">${(0,themes .B0)(s.themePreset, s.themePalette)}</div>
          <div class="hud-theme-tavern-row">${(0,tavern_theme .D8)(settings .W0.themePreset === tavern_theme ._N, undefined, settings .W0.tavernAuto === true)}</div>
          <div class="hud-theme-presets-note">Тема просто выставляет ползунки ниже — после неё всё можно править руками.</div>
          <div class="hud-chatlook-line">${(0,chat_looks .BC)()}</div>
          <div class="hud-theme-packs">
            ${themes .NN.map(c => `<label title="Показывать темы набора «${c.label}»"><input type="checkbox" data-theme-pack="${c.id}" ${(s.themePacks && s.themePacks[c.id] === false) ? '' : 'checked'}> ${c.label}</label>`).join('')}
          </div>
          <div class="hud-theme-acts">
            <button type="button" class="hud-theme-act" data-theme-act="save" title="Запомнить текущие ползунки для выбранной темы">💾 Запомнить правки</button>
            <button type="button" class="hud-theme-act" data-theme-act="undo" title="Отменить последнюю правку: ползунок, цвет, смену темы или откат">↶ Шаг назад</button>
            <button type="button" class="hud-theme-act" data-theme-act="redo" title="Вернуть то, что отменил «Шаг назад»">↷ Шаг вперёд</button>
            <button type="button" class="hud-theme-act" data-theme-act="revert" title="Убрать ваши правки выбранной темы: цвета, шрифты и украшения станут такими, как в ней задумано. Сама тема остаётся">↺ Тема без моих правок</button>
            <button type="button" class="hud-theme-act" data-theme-act="views" title="Вернуть к исходному только виды блоков. Тема, цвета, украшения и рисунки не меняются">⟲ Стандартные: только виды блоков</button>
            <button type="button" class="hud-theme-act own" data-theme-act="mine" title="Сохранить текущие настройки отдельной темой «Своя»">★ Сохранить свою тему</button>
            ${s.customTheme || s.customThemeFile ? '<button type="button" class="hud-theme-act danger" data-theme-act="forget" title="Удалить сохранённую свою тему">✕ Удалить свою</button>' : ''}
            <button type="button" class="hud-theme-act" data-theme-act="export" title="Весь вид одним файлом: цвета, украшения, виды блоков, вкладки и телефон — всё, кроме ваших картинок. Файл можно переслать">⭳ Файл темы</button>
            <button type="button" class="hud-theme-act" data-theme-act="import" title="Загрузить тему из файла">⭱ Из файла</button>
          </div>
        </div>
        <div class="hud-theme-system">
          <div class="hud-theme-presets-title">Система цветов</div>
          <div class="hud-theme-roles">
            <label class="hud-role" title="Главный цвет темы: заголовки, рамки, активная вкладка"><input type="color" class="hud-theme-color-input" data-key="accentColor" value="${s.accentColor}"><span>Основной</span></label>
            <label class="hud-role" title="Фон самой карточки"><input type="color" class="hud-theme-color-input" data-key="cardBgStart" value="${s.cardBgStart}"><span>Поверхность</span></label>
            <label class="hud-role" title="Фон плашек с текстом внутри карточки"><input type="color" class="hud-theme-color-input" data-key="infoBlockBgStart" value="${s.infoBlockBgStart}"><span>Стекло</span></label>
            <label class="hud-role" title="Цвет основного текста"><input type="color" class="hud-theme-color-input" data-key="textColor" value="${s.textColor || '#e6e6ee'}"><span>Текст</span></label>
            <label class="hud-role" title="Цвет второстепенного текста: подписи, пояснения"><input type="color" class="hud-theme-color-input" data-key="textMutedColor" value="${s.textMutedColor || '#9aa0ae'}"><span>Приглушённый</span></label>
            <button type="button" class="hud-role hud-role-clear" data-theme-act="cleartext" title="Вернуть цвет текста из темы SillyTavern"><span class="hud-role-x">⌫</span><span>Цвет текста<br>по умолчанию</span></button>
            <label class="hud-role" title="Цвет тревожных мест: опасность, срочное"><input type="color" class="hud-theme-color-input" data-key="dramaColor" value="${s.dramaColor}"><span>Тревога</span></label>
            <label class="hud-role" title="Цвет вкладки «Память»"><input type="color" class="hud-theme-color-input" data-key="memoryAccent" value="${s.memoryAccent}"><span>Память</span></label>
          </div>
          <div class="hud-theme-row hud-glass-row" title="Как выглядят полупрозрачные плашки: матовое стекло, прозрачное, тонированное, жидкое или перламутр. Там, где секции из бумаги или в рамках окон (Газета, Окна 95, Ретро-Мак, Бортовой журнал, Этикетка, Стикеры), стекло видно только на самой карточке.">
            <label>Стекло:</label>
            <select class="hud-theme-select-input" data-key="glassType">
              <option value="frosted"${s.glassType === 'frosted' ? ' selected' : ''}>Матовое</option>
              <option value="clear"${s.glassType === 'clear' ? ' selected' : ''}>Прозрачное</option>
              <option value="tinted"${s.glassType === 'tinted' ? ' selected' : ''}>Тонированное</option>
              <option value="liquid"${s.glassType === 'liquid' ? ' selected' : ''}>Жидкое</option>
              <option value="iridescent"${s.glassType === 'iridescent' ? ' selected' : ''}>Перламутр</option>
            </select>
          </div>
        </div>
        ${разметкаВкладок()}
        ${(0,block_pins_ui .lp)(основа)}
        <details data-sec="budget" class="hud-custom-views hud-custom-budget hud-smooth"><summary>💰 Бюджет токенов</summary>
          <div class="hud-theme-grid">${основа.выбор('tokenBudget', 'Чип в карточке', 'Число «≈4,1k» в полосе последней карточки; по нажатию — разбивка по блокам', [['chip', 'Показывать'], ['off', 'Не показывать']])}</div>
          <div class="hud-budget-panel hud-custom-budget-body"><p class="hud-budget-note">Откройте раздел — посчитаю.</p></div>
        </details>
        <details data-sec="views" class="hud-custom-views hud-smooth"><summary>🧩 Вид блоков</summary>
          ${обликЭпохи()}
          <details class="hud-custom-sub hud-smooth"><summary>Шапка и имя</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('headerStyle', 'Шапка персонажа', 'Баннер — аватарка растянута полосой над именем. Визитка — полоса из обоев чата, круглый портрет по центру, под именем занятие и возраст. Виджет погоды не трогает.', [['classic', 'Обычная'], ['banner', 'Баннер'], ['visit', 'Визитка']])}
            ${[['Char', 'персонажей', 'Одна картинка на всех персонажей — для баннера и визитки. Пусто — как было: аватарка у баннера, обои чата у визитки.'], ['User', 'игрока', 'Своя картинка для шапки игрока — для баннера и визитки.']].map(([к, кого, пояснение]) => {
            const ключ = 'banner' + к, v = String(s[ключ + 'Img'] || '');
            const ползунок = (ось, подпись) => `<div class="hud-theme-row" title="Баннер ${кого}: ${подпись}"><label>Сдвиг ${подпись === 'влево-вправо' ? '↔' : '↕'}:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="${ключ}Offset${ось}" min="0" max="100" value="${s[ключ + 'Offset' + ось] ?? (ось === 'X' ? 50 : 30)}"> <span style="font-size:0.8em;opacity:0.7">${s[ключ + 'Offset' + ось] ?? (ось === 'X' ? 50 : 30)}%</span></div></div>`;
            return `<div class="hud-theme-row" title="${пояснение}"><label>Баннер ${кого}:</label> <div class="hud-theme-flex">`
              + `<input type="text" class="hud-theme-text-input" data-key="${ключ}Img" value="${(0,utils .ZD)(v.startsWith('data:') ? '(Локальный файл)' : v)}" placeholder="URL..." style="width: 80px; background: rgba(0,0,0,0.5); color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 2px 4px; font-size: 0.9em;">`
              + `<button type="button" class="hud-img-upload-btn" data-img-key="${ключ}Img" title="Выбрать картинку из папки">📁</button><input type="file" class="hud-img-upload-file" accept="image/*" style="display:none;">`
              + `<button type="button" class="hud-img-clear-btn" data-img-key="${ключ}Img" title="Убрать свою картинку">✕</button></div></div>`
              + ползунок('X', 'влево-вправо') + ползунок('Y', 'вверх-вниз');
          }).join('')}
            ${основа.выбор('headerProfile', 'Профиль под именем', 'Как в соцсети: уровень по доверию к игроку, кем персонаж ему приходится, и три счётчика — доверие, общие воспоминания, флаги.', [['off', 'Нет'], ['on', 'Показывать']])}
            ${основа.выбор('nameStyle', 'Имя персонажа', 'Контур — буквы прозрачные, виден только контур цвета темы, свечение разгорается под курсором или по нажатию на шапку. Так же — подпись «Ключевого». Перелив — имя от цвета темы к цвету свечения, блик бежит под курсором или по нажатию.', [['plain', 'Обычное'], ['outline', 'Контур с пульсом'], ['sheen', 'Перелив'], ['foil', 'Фольга (тиснение)']])}
            ${основа.выбор('nameHanko', 'Печать-ханко у имени', 'Квадратная печать цвета темы с первой буквой имени — рядом с именем, как подпись на свитке.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('verticalName', 'Имя столбиком', 'Имя сверху вниз между портретом и строкой имени, как подпись на свитке.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('dayCount', 'Счёт дней сюжета', 'Под именем — какой сейчас день сюжета, считая от первой даты сцены в чате. У каждой темы своё слово: «Ночь 14-я» у Вампира, «Страница 14» у Академии, «Дубль 14» у Нуара.', [['off', 'Нет'], ['on', 'Показывать']])}
            ${основа.выбор('headerOrnament', 'Картинка в углу шапки', 'Одно украшение справа в шапке персонажа вместо значка темы: картинка угла или рисунок темы (любой темы). «Авто» — рисунок темы, если он в шапке есть, иначе картинка угла темы; «Только рисунок темы» — без картинок угла.', [['off', 'Нет'], ['theme', 'Авто (по теме)'], ['scene', 'Только рисунок темы'], ...основа.УГЛЫ_ШАПКИ, ...рисункиМеста('h', 'scene:')])}
            ${основа.выбор('epigraph', 'Эпиграф под именем', 'Имя в скобках 「」, под ним — первая фраза из мыслей (или реплик) персонажа, курсивом.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('dossierTag', 'Ярлык-досье', 'Над именем — чёрная бирка «Досье № … · имя · допуск огр.» с кромкой цвета темы.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('eclipseRing', 'Кольцо-затмение', 'Портрет в золотом кольце с тенью луны, под именем — строка хода с датой и временем, в конце вкладки — разделитель ✧.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Портрет</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('avatarShape', 'Форма портрета', 'Аватарка в шапке персонажа. «Авто» — арка на теме «Вампир», круг на остальных.', [['auto', 'Авто'], ['circle', 'Круг'], ['arch', 'Арка']])}
            <div class="hud-theme-row" title="Пусто — цвет темы. Свой цвет — нажмите на квадрат."><label>Рамка портрета:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="avatarFrameColor" data-auto="accent" value="${s.avatarFrameColor || s.accentColor || '#8c5ad2'}"><button type="button" class="hud-theme-auto-btn" data-auto-key="avatarFrameColor" title="Вернуть цвет темы">как в теме</button></div></div>
            <div class="hud-theme-row" title="Насколько крупно картинка лежит в круге портрета: больше 100% — ближе."><label>Масштаб портрета:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="avatarScale" min="100" max="300" value="${s.avatarScale ?? 100}"> <span style="font-size:0.8em;opacity:0.7">${s.avatarScale ?? 100}%</span></div></div>
            <div class="hud-theme-row" title="Какая часть картинки видна в портрете по горизонтали."><label>Портрет: влево-вправо</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="avatarOffsetX" min="0" max="100" value="${s.avatarOffsetX ?? 50}"> <span style="font-size:0.8em;opacity:0.7">${s.avatarOffsetX ?? 50}%</span></div></div>
            <div class="hud-theme-row" title="Какая часть картинки видна в портрете по вертикали: поднимите, если в кадре только лоб."><label>Портрет: вверх-вниз</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="avatarOffsetY" min="0" max="100" value="${s.avatarOffsetY ?? 50}"> <span style="font-size:0.8em;opacity:0.7">${s.avatarOffsetY ?? 50}%</span></div></div>
            ${основа.выбор('avatarDeco', 'Украшение портрета', 'Одно украшение у портрета: рамка или рисунок темы (любой темы — можно взять чужой). «Авто» — рисунок темы, если он у портрета есть, иначе рамка темы; «Только рисунок темы» — без рамок. Картинки перекрашены в цвет темы (или в «Рамку портрета»). С шапкой-баннером не показывается.', [['none', 'Нет'], ['theme', 'Авто (по теме)'], ['scene', 'Только рисунок темы'], ...основа.РАМКИ_ПОРТРЕТА, ...рисункиМеста('a', 'scene:')])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Рисунки темы</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('themeScene', 'Рисунки темы', 'Чья сцена во всех местах сразу: полоса TavernOS с вкладками, шапка, имя, портрет, угол вкладки и вся карточка. «Авто» — у каждой темы своя; можно взять сцену другой темы. Картинки встают на место значков, если «Без картинок» выключено или они выбраны здесь руками. Места ниже, портрет и шапку можно поменять по отдельности.', [['off', 'Нет'],
              ...settings .Zq.map(id => [id, ((0,themes .O4)(id) || {}).label || id]),
              ...settings .pp.map(id => ['img:' + id, (0,i18n .Rn)() ? (0,i18n .hC)(((0,themes .O4)(id) || {}).label || id) + ' — pictures' : (((0,themes .O4)(id) || {}).label || id) + ' — картинки'])])}
            ${основа.выбор('noImages', 'Без картинок', 'Всё, что встало «по теме» картинкой, уходит: рисунки темы — своими значками, рамка портрета, картинка угла шапки, печать, ярлыки, дракон, бант, пластырь, ноты и подвеска — прячутся, разделители-картинки — простой линией. Выбранное руками остаётся. Значки плашек и остальное оформление не меняются.', [['off', 'Нет'], ['on', 'Да']])}
            ${[['t', 'Полоса и вкладки', 'Рисунок на полосе TavernOS и форма вкладок'], ['n', 'У имени', 'Картинка рядом с именем и вид самой надписи'],
              ['b', 'Угол вкладки', 'Рисунки во вкладке под плашками, чаще всего в правом нижнем углу'], ['c', 'Вся карточка', 'Слой поверх всей карточки: частицы, блики, дымка — сквозь него всё нажимается']]
              .map(([место, подпись, пояснение]) => основа.выбор(settings .Oe[место], подпись, пояснение + '. «Авто» — как в «Рисунках темы».', [['auto', 'Авто (как в «Рисунках темы»)'], ['off', 'Нет'], ...рисункиМеста(место)])).join('')}
            <div class="hud-theme-row hud-scene-pieces-row" title="Нажмите на картинку, чтобы убрать только её"><label>Картинки темы по одной:</label><div class="hud-scene-pieces"></div></div>
            ${основа.выбор('inkWash', 'Тушь', 'Двойная линия цвета темы, растворяющаяся к краям вкладки; мысли и «Ключевое» — полосой туши.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('peekCat', 'Кот на краю', 'Из-за полосы TavernOS выглядывает чёрный кот с жёлтыми глазами, обведённый цветом темы.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Украшения вкладки</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('hangPendant', 'Подвеска на шнуре', 'Нефритовая подвеска свисает сверху справа в шапке и качается под курсором или по нажатию на шапку.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('tabBow', 'Бант на вкладке', 'Бант цвета темы на вкладке того, чью карточку смотришь.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('groupDividers', 'Разделители групп', 'Между группами строк — подпись: Облик, Тело, Разум, Связи… Линия или картинка из тем в цвет темы.', [['off', 'Нет'], ...основа.РАЗДЕЛИТЕЛИ])}
            ${основа.выбор('bgDragon', 'Дракон за плашками', 'Тонкий рисунок дракона цвета темы по центру вкладки, еле виден за плашками.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('cardSignature', 'Подпись внизу вкладки', 'Имя персонажа с виньетками в конце его вкладки, чуть наклонно, как роспись.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('healthPlaster', 'Пластырь у здоровья', 'Сердечко-пластырь в углу «Здоровья» и полоска пластыря на подписи, цвета темы.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('trustHearts', 'Сердечки у доверия', 'Когда доверие к игроку выросло за ход — «♥ +N за ход» у строки доверия; под курсором или по нажатию вылетают сердечки цвета темы.', [['on', 'Да'], ['off', 'Нет']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Оформление секций</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="«По смыслу» — у каждой секции карточки свой цвет из тонов темы. «Один цвет» — все секции цветом акцента; NSFW и детализация остаются своими."><label>Цвета секций:</label>
              <select class="hud-theme-select-input" data-key="pillColors"><option value="smart"${s.pillColors !== 'mono' ? ' selected' : ''}>По смыслу</option><option value="mono"${s.pillColors === 'mono' ? ' selected' : ''}>Один цвет</option></select>
            </div>
            <div class="hud-theme-row" title="Рисунки в правом углу секций (песочные часы у возраста, молния у конфликта) и значки в подписях пилюль."><label>Значки секций:</label>
              <select class="hud-theme-select-input" data-key="pillIcons"><option value="on"${s.pillIcons !== 'off' ? ' selected' : ''}>Показывать</option><option value="off"${s.pillIcons === 'off' ? ' selected' : ''}>Убрать</option></select>
            </div>
            <div class="hud-theme-row" title="«Своё у каждой» — у целей стрелки, у флагов вымпелы, у ключа загнутые углы, возраст крупной цифрой. «Одинаковое» — все секции и пилюли одним видом."><label>Оформление секций:</label>
              <select class="hud-theme-select-input hud-custom-rerender" data-key="pillStyle"><option value="fields"${s.pillStyle !== 'plain' ? ' selected' : ''}>Своё у каждой</option><option value="plain"${s.pillStyle === 'plain' ? ' selected' : ''}>Одинаковое</option></select>
            </div>
            ${основа.выбор('sectionSkin', 'Стиль секций', 'Как выглядят рамки секций. Работают на любой теме.', [['', 'Обычный'], ['stickers', 'Стикеры'], ['moonglass', 'Лунное стекло'], ['ghost', 'Призрачная буква'], ['news', 'Газета'], ['win95', 'Окна 95'], ['mac', 'Ретро-Мак'], ['bujo', 'Бортовой журнал'], ['glass', 'Стекло'], ['evidence', 'Улики'], ['double', 'Двойная тонкая рамка'], ['notebook', 'Тетрадь в клетку'], ['label', 'Этикетка']])}
            ${основа.выбор('cornerShape', 'Углы', 'Вогнутые углы у готических и уютных тем, скошенные у остальных. Нужен свежий Chrome или Edge (139+): в других браузерах углы остаются скруглёнными', [['off', 'Скруглённые'], ['on', 'По теме']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Мысли и реплики</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('thoughtBrackets', 'Скобки 「」', 'Мысли и реплики в угловых скобках цвета темы вместо курсива и «ёлочки».', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('dropCap', 'Буквица у мыслей', 'Первая буква «Мыслей» крупная, цвета темы; текст обтекает её.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('crtLines', 'Полосы старого экрана', 'Бегущие строки развёртки и подсветка изнутри на мыслях, репликах и подтексте.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('lineWave', 'Волна под репликами', 'Реплики подчёркнуты волнистой линией цвета темы, как маркером.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('lineNotes', 'Ноты у реплик', 'Нота цвета темы в углу «Реплик» и маленькие нотки у каждой фразы.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Бумага и печать</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('paperAged', 'Состаренный лист', 'Тёплый свет и подпалённые края по всей вкладке.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('paperTorn', 'Рваный край плашек', 'Низ каждой плашки — как у оторванного листка. Внешнее свечение плашек при этом не видно.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('paperFolds', 'Сгибы письма', 'Линии сгиба, как у сложенного письма.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('waxSeal', 'Сургучная печать', 'Печать с розой в углу каждого листа дневника, цвета темы.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Сцена и скрытое</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('sceneCredits', 'Титры сцены', 'Под карточкой: «конец сцены», кто в ролях, место и время.', [['off', 'Нет'], ['on', 'Показывать']])}
            ${основа.выбор('moonPhase', 'Фаза луны', 'По игровой дате: плашка в погоде и тень на луне в небе.', [['true', 'Показывать'], ['false', 'Нет']])}
            ${основа.выбор('subtextVeil', 'Скрытый подтекст', 'Под «водой»: открывается нажатием.', [['true', 'Под водой'], ['false', 'Открыто']])}
            ${основа.выбор('diaryVeil', 'Запись об игроке', 'Под акварелью: открывается нажатием.', [['true', 'Под акварелью'], ['false', 'Открыто']])}
            ${основа.выбор('lightFollowsTime', 'Свет по времени', 'Тень карточки падает от солнца или луны сцены: утром вправо, вечером влево, ночью холоднее', [['off', 'Нет'], ['subtle', 'Слегка'], ['full', 'Полностью']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Интерфейс</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('lightHeadings', 'Светлее тёмные заголовки', 'На тёмных темах слишком тёмные названия секций светлеют, на светлых слишком бледные темнеют. «Авто» светлые темы трогает только на тонированном стекле.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('themedControls', 'Галочки и ползунки по теме', 'В настройках и «Кастомизации» у каждой темы своя галочка (звёзды у Вампира, сердечки у Каваи, соты у Биопанка…) и свой ползунок.', [['on', 'Да'], ['off', 'Обычные']])}
            ${основа.выбор('themedScroll', 'Прокрутка и выделение', 'Ползунок прокрутки в карточке и выделенный текст — цветом темы.', [['on', 'Цвет темы'], ['off', 'Как в Таверне']])}
            ${основа.выбор('genIndicator', 'Плашка «модель пишет HUD»', 'Пока HUD перегенерируется, над карточкой — круги на воде, пластинка и секундомер. Двигаются под курсором или по нажатию.', [['off', 'Нет'], ['on', 'Да']])}
            ${пунктыИнтерфейса()}
          </div></details>
          ${группыПоВкладкам().map(группа => `<details class="hud-custom-sub hud-smooth hud-custom-views-group"><summary>Блоки: ${группа}</summary><div class="hud-theme-grid">`

          + views .vi.filter(б => б.группа === группа && (0,views .u4)(б)).map((б, i, все) => `<div class="hud-theme-row"><label>${б.поле}:</label>`
            + `<select class="hud-theme-select-input hud-custom-rerender" data-key="${б.ключ}">${Object.entries((0,views .sG)(б)).map(([k, имя], i) => `<option value="${k}"${(0,views .tt)(б.ключ) === k ? ' selected' : ''}>${имя}${i || б.новый || /^как было/i.test(имя) ? '' : ' (как было)'}</option>`).join('')}</select></div>`
            + пометкаВыключено(б.ключ, б.группа) + обличьеВида(б)
            + (б.ключ === 'clothesView' ? основа.выбор('underwearView', 'Бельё', 'Комплект с силуэтами или слоем между кожей и одеждой (если бельё включено в настройках)', [['set', 'Комплект'], ['layer', 'Слоем']]) + пометкаВыключено('underwearView') : '')

            + (б.ключ === 'postpartumView' ? `<div class="hud-theme-row" title="Как выглядит цикл на карточке: кольцо, календарь или другой вид. Справа видно сразу."><label>Менструальный цикл:</label><select class="hud-theme-select-input hud-custom-rerender" data-key="cycleView">${Object.entries(intimacy .cS).map(([k, имя]) => `<option value="${k}"${(s.cycleView || 'ring') === k ? ' selected' : ''}>${имя}</option>`).join('')}</select></div>` : '')

            + (б.ключ === 'diaryView' ? основа.выбор('diaryMoodHand', 'Почерк по настроению', 'У листа дневника свой почерк по настроению записи: моноширинный у расчёта, сжатый у напряжения, каракули у паники. «Мой шрифт» — везде «Шрифт дневника» из раздела «Шрифты и размеры».', [['on', 'По настроению'], ['off', 'Мой шрифт']]) : '')

            + (б.ключ === 'bodyMapView' ? пунктыСилуэта() : '')
            + (б.ключ === 'bodyDiaryView' ? основа.выбор('bodyDiaryHand', 'Почерк тела', 'Запись дневника тела меняет вид по накалу сцены: на пике — крупнее и рваный ритм, после — ровно и мельче', [['off', 'Нет'], ['on', 'Да']]) : '')).join('')
          + `</div>${группа === 'Близость' ? обликИгрока() : ''}</details>`).join('')}
          <div class="hud-theme-row hud-custom-minimal"><button type="button" class="hud-theme-act hud-custom-minimal-btn" title="Один цвет, без значков, одинаковое оформление — и без украшений из тем: рамок, картинок, разделителей, бумаги, печати, эффектов имени, мелочей, особых галочек. Рисунки темы остаются — значками, без картинок">◻ Минимализм</button><button type="button" class="hud-theme-act hud-custom-rich-btn" title="Вернуть всё, как было до «Минимализма»: цвета по смыслу, значки, оформление полей и украшения — и виды блоков по умолчанию">✦ Отменить «Минимализм»</button><button type="button" class="hud-theme-act hud-custom-auto-btn" title="Все украшения из тем — рамка, углы, разделители, бумага, имя, мелочи — на «Авто»: у каждой темы свои">✦ Всё по теме</button><button type="button" class="hud-theme-act hud-custom-default-btn" title="Всё оформление — как задумано с самого начала, по умолчанию: виды блоков, украшения и рисунки темы. Тема, цвета и основные настройки не меняются">⟲ Стандартные: виды блоков и украшения</button><button type="button" class="hud-theme-act" data-theme-act="views" title="Вернуть к исходному только виды блоков. Тема, цвета, украшения и рисунки не меняются">⟲ Стандартные: только виды блоков</button></div>
          <div class="hud-theme-presets-note">Вид блока цикла и секций у персонажей и у игрока. Справа видно сразу; карточки в чате перерисуются, когда закроешь окно.</div>
        </details>
        <details data-sec="bars" class="hud-smooth"><summary>🗂️ Полоса сверху и вкладки</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет и прозрачность полосы TavernOS над вкладками: там часы, погода и кнопки."><label>Полоса сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="topBarBg" value="${s.topBarBg}"><input type="range" class="hud-theme-range-input" data-key="topBarAlpha" min="0" max="100" value="${s.topBarAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет и прозрачность полосы с названиями вкладок."><label>Фон вкладок:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="tabsBg" value="${s.tabsBg}"><input type="range" class="hud-theme-range-input" data-key="tabsAlpha" min="0" max="100" value="${s.tabsAlpha}"></div></div>
          </div>
        </details>
        <details data-sec="weather" class="hud-smooth"><summary>🌤️ Виджет погоды</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цветная дымка поверх картинки погоды и её сила: подкрасить сцену под тему."><label>Оттенок сцены:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="sceneOverlayColor" value="${s.sceneOverlayColor}"><input type="range" class="hud-theme-range-input" data-key="sceneOverlayAlpha" min="0" max="100" value="${s.sceneOverlayAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет надписей на виджете погоды: время, дата, погода."><label>Цвет текста:</label> <input type="color" class="hud-theme-color-input" data-key="sceneTextColor" value="${s.sceneTextColor}"></div>
            <div class="hud-theme-row" title="Цвет и прозрачность плашек с текстом поверх картинки погоды."><label>Фон плашек:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="weatherBgColor" value="${s.weatherBgColor}"><input type="range" class="hud-theme-range-input" data-key="weatherBgAlpha" min="0" max="100" value="${s.weatherBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько плашки погоды размывают картинку под собой."><label>Размытие плашек:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="weatherBlur" min="0" max="30" value="${s.weatherBlur}"> <span style="font-size:0.8em;opacity:0.7">${s.weatherBlur}px</span></div></div>
            <div class="hud-theme-row" title="Насколько сильно вечер и ночь притемняют виджет погоды — и в покое, и после касания. 0 — не притемнять вовсе, 100 — исходная сила."><label>Затемнение сцены:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="sceneDarkness" min="0" max="150" value="${s.sceneDarkness}"> <span style="font-size:0.8em;opacity:0.7">${s.sceneDarkness}%</span></div></div>
          </div>
        </details>
        <details data-sec="colors" class="hud-smooth"><summary>🎨 Цвета и фон карточки</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Главный цвет темы: заголовки, рамки, активная вкладка, ползунки."><label>Акцент:</label> <input type="color" class="hud-theme-color-input" data-key="accentColor" value="${s.accentColor}"></div>
            <div class="hud-theme-row" title="Цвет и сила ореола вокруг карточки, часов, имени и вкладок."><label>Свечение:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="glowColor" value="${s.glowColor}"><input type="range" class="hud-theme-range-input" data-key="glowAlpha" min="0" max="150" value="${s.glowAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько далеко расходится свет: ореол карточки, часы, имя, вкладки, аватарка, полоски, плашки, телефон"><label>Размах свечения:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="glowSize" min="0" max="250" step="5" value="${s.glowSize ?? 100}"><span>${s.glowSize ?? 100}%</span></div></div>
            <div class="hud-theme-row" title="Свет медленно разгорается и гаснет — на часах, имени, аватарке и активной вкладке"><label>Дыхание свечения:</label> <select class="hud-theme-select-input" data-key="glowBreath"><option value="off"${!['soft', 'strong'].includes(s.glowBreath) ? ' selected' : ''}>Нет</option><option value="soft"${s.glowBreath === 'soft' ? ' selected' : ''}>Мягко</option><option value="strong"${s.glowBreath === 'strong' ? ' selected' : ''}>Ярко</option></select></div>
            <div class="hud-theme-row" title="На узком экране (до 600px): «Только рамка» — светятся края, надписи и значки, без широкого ореола вокруг; так легче для слабых телефонов. «Полностью» — как на компьютере. «Выключено» — без свечения совсем."><label>Свечение на телефоне:</label> <select class="hud-theme-select-input" data-key="glowMobile"><option value="frame"${s.glowMobile !== 'full' ? ' selected' : ''}>Только рамка</option><option value="full"${s.glowMobile === 'full' ? ' selected' : ''}>Полностью</option><option value="off"${s.glowMobile === 'off' ? ' selected' : ''}>Выключено</option></select></div>
            <div class="hud-theme-row" title="Фон карточки идёт переходом: это цвет сверху и его плотность (0 — прозрачный)."><label>Фон карточки сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="cardBgStart" value="${s.cardBgStart}"><input type="range" class="hud-theme-range-input" data-key="cardBgAlpha" min="0" max="100" value="${s.cardBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет, в который фон карточки переходит к низу."><label>Фон карточки снизу:</label> <input type="color" class="hud-theme-color-input" data-key="cardBgEnd" value="${s.cardBgEnd}"></div>

            <!-- БЛОК БЛЮРА И ВСТРОЕННОГО "РЕДАКТОРА" ФОНА -->
            <div class="hud-theme-row" title="Насколько размыто то, что видно сквозь полупрозрачный фон карточки. На телефоне размытие выключено ради скорости: подвиньте ползунок, и оно включится."><label>Размытие за карточкой:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="backdropBlur" min="0" max="30" value="${s.backdropBlur}"> <span style="font-size:0.8em;opacity:0.7">${s.backdropBlur}px</span></div></div>
            <div class="hud-theme-row" title="Пусто — цвет темы. Свой цвет — нажмите на квадрат."><label>Рамка карточки:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="cardBorderColor" data-auto="accent" value="${s.cardBorderColor || s.accentColor || '#8c5ad2'}"><button type="button" class="hud-theme-auto-btn" data-auto-key="cardBorderColor" title="Вернуть цвет темы">как в теме</button></div></div>
            <div class="hud-theme-row" title="Насколько круглые углы у самой карточки. «Как в теме» — у каждой темы свои углы."><label>Скругление карточки:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="cardRadius" data-empty="12" min="0" max="24" value="${s.cardRadius === '' || s.cardRadius == null ? 12 : s.cardRadius}"> <span style="font-size:0.8em;opacity:0.7">${s.cardRadius === '' || s.cardRadius == null ? 'как в теме' : s.cardRadius + 'px'}</span><button type="button" class="hud-theme-auto-btn" data-auto-key="cardRadius" title="Вернуть скругление темы">как в теме</button></div></div>
            <div class="hud-theme-row" title="Насколько видна своя картинка фона: 0 — не видна, 100 — во всю силу."><label>Видимость картинки фона:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="bgOpacity" min="0" max="100" value="${s.bgOpacity}"> <span style="font-size:0.8em;opacity:0.7">${s.bgOpacity}%</span></div></div>
            <div class="hud-theme-row" title="Размер своей картинки фона: больше 100% — крупнее, края обрезаются."><label>Масштаб картинки фона:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="bgScale" min="50" max="200" value="${s.bgScale}"> <span style="font-size:0.8em;opacity:0.7">${s.bgScale}%</span></div></div>
            <div class="hud-theme-row" title="Какая часть своей картинки фона видна по вертикали."><label>Картинка фона: вверх-вниз:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="bgOffsetY" min="0" max="100" value="${s.bgOffsetY}"> <span style="font-size:0.8em;opacity:0.7">${s.bgOffsetY}%</span></div></div>

            <div class="hud-theme-row" title="Ссылка на картинку или файл с компьютера (📁) — ляжет под карточку. ✕ убирает."><label>Своя картинка фона:</label>
              <div class="hud-theme-flex">
                <input type="text" class="hud-theme-text-input" data-key="bgImage" value="${s.bgImage}" placeholder="URL..." style="width: 80px; background: rgba(0,0,0,0.5); color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 2px 4px; font-size: 0.9em;">
                <button type="button" class="hud-bg-upload-btn" title="Выбрать картинку из папки">📁</button>
                <input type="file" class="hud-bg-upload-file" accept="image/*" style="display:none;">
                <button type="button" class="hud-bg-clear-btn" title="Убрать фоновую картинку">✕</button>
              </div>
            </div>
            <!-- КОНЕЦ НОВОГО БЛОКА -->

            <div class="hud-theme-row" title="Плашки — блоки с текстом внутри карточки (одежда, мысли, здоровье). Цвет сверху и плотность."><label>Плашки: цвет сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="infoBlockBgStart" value="${s.infoBlockBgStart}"><input type="range" class="hud-theme-range-input" data-key="infoBlockBgAlpha" min="0" max="100" value="${s.infoBlockBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет, в который фон плашек переходит к низу."><label>Плашки: цвет снизу:</label> <input type="color" class="hud-theme-color-input" data-key="infoBlockBgEnd" value="${s.infoBlockBgEnd}"></div>
          </div>
        </details>
        <details data-sec="drama" class="hud-smooth"><summary>⚠️ Тревога и 18+</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет и плотность тревожных мест: опасность, срочные новости, драма в сцене."><label>Цвет тревоги:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="dramaColor" value="${s.dramaColor}"><input type="range" class="hud-theme-range-input" data-key="dramaBgAlpha" min="0" max="100" value="${s.dramaBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет и плотность блоков близости и 18+."><label>Цвет 18+:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="nsfwColor" value="${s.nsfwColor}"><input type="range" class="hud-theme-range-input" data-key="nsfwBgAlpha" min="0" max="100" value="${s.nsfwBgAlpha}"></div></div>

          </div>
        </details>
        <details data-sec="phone" class="hud-smooth"><summary>📱 Телефон</summary>
          <div class="hud-theme-grid">
            <label class="hud-theme-row hud-phone-auto-row" style="grid-column:1/-1; display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" class="hud-phone-theme-auto" ${s.phoneThemeAuto !== false ? "checked" : ""}>
              <span>Наследовать тему HUD</span>
            </label>
            <div style="font-size:10.5px;opacity:.55;grid-column:1/-1;margin:-4px 0 4px;">Пока включено, телефон берёт акцент, фон, блюр и шрифт у HUD. Любая правка ниже выключит наследование, чтобы её не затирало.</div>
            <div class="hud-theme-row" title="Два цвета перехода на экране телефона и его плотность."><label>Фон экрана:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="phoneBgStart" value="${s.phoneBgStart}"><input type="color" class="hud-theme-color-input" data-key="phoneBgEnd" value="${s.phoneBgEnd}"><input type="range" class="hud-theme-range-input" data-key="phoneBgAlpha" min="0" max="100" value="${s.phoneBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет кнопок, значков и выделения в телефоне."><label>Акцент телефона:</label> <input type="color" class="hud-theme-color-input" data-key="phoneAccent" value="${s.phoneAccent}"></div>
            <div class="hud-theme-row" title="Насколько размыто то, что под полупрозрачными панелями телефона."><label>Размытие стекла:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneBlur" min="0" max="30" value="${s.phoneBlur}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneBlur}px</span></div></div>
            <div class="hud-theme-row" title="Цвет и плотность пузырей чужих сообщений."><label>Входящие сообщения:</label><div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="msgInBg" value="${s.msgInBg}"><input type="range" class="hud-theme-range-input" data-key="msgInAlpha" min="0" max="100" value="${s.msgInAlpha}"></div></div>
            <div class="hud-theme-row" title="Два цвета перехода и плотность пузырей своих сообщений."><label>Исходящие сообщения:</label><div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="msgOutStart" value="${s.msgOutStart}"><input type="color" class="hud-theme-color-input" data-key="msgOutEnd" value="${s.msgOutEnd}"><input type="range" class="hud-theme-range-input" data-key="msgOutAlpha" min="0" max="100" value="${s.msgOutAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько круглые углы у пузырей сообщений."><label>Скругление пузырей:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneBubbleRadius" min="2" max="24" value="${s.phoneBubbleRadius}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneBubbleRadius}px</span></div></div>
            <div class="hud-theme-row" title="Шрифт всего, что на экране телефона."><label>Шрифт телефона:</label> <select class="hud-theme-select-input" data-key="phoneFont">${(0,fonts .yW)(s.phoneFont)}</select></div>
            <div class="hud-theme-row" title="Размер текста в телефоне."><label>Размер шрифта:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneFontSize" min="10" max="20" value="${s.phoneFontSize}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneFontSize}px</span></div></div>
            <div class="hud-theme-row" title="Насколько непрозрачны карточки уведомлений на экране блокировки."><label>Плотность уведомлений:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneNotifAlpha" min="40" max="100" value="${s.phoneNotifAlpha}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneNotifAlpha}%</span></div></div>
            <div class="hud-theme-row" title="Форма значков приложений: от квадрата к кругу."><label>Скругление значков:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneIconRadius" min="6" max="26" value="${s.phoneIconRadius}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneIconRadius}px</span></div></div>
            <div class="hud-theme-row" title="Цвет рамки телефона вокруг экрана."><label>Цвет корпуса:</label> <input type="color" class="hud-theme-color-input" data-key="phoneFrameColor" value="${s.phoneFrameColor}"></div>
            <div class="hud-theme-row" title="Насколько экран телефона светится в темноте."><label>Свечение экрана:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneScreenGlow" min="0" max="100" value="${s.phoneScreenGlow}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneScreenGlow}%</span></div></div>
            <div class="hud-theme-row" title="Свет корпуса, значков, уведомлений, пузырей и приложений — тем же цветом, что «Свечение» HUD"><label>Свечение телефона:</label> <select class="hud-theme-select-input" data-key="phoneGlow"><option value="on"${s.phoneGlow !== 'off' ? ' selected' : ''}>Включено</option><option value="off"${s.phoneGlow === 'off' ? ' selected' : ''}>Выключено</option></select></div>
            <div class="hud-theme-row" title="Форма телефона: айфон, андроид или кнопочный."><label>Вид телефона:</label> <select class="hud-theme-select-input" data-key="phoneDevice"><option value="iphone"${(settings .W0.phoneDevice || 'iphone') === 'iphone' ? ' selected' : ''}>Айфон</option><option value="android"${(settings .W0.phoneDevice || 'iphone') === 'android' ? ' selected' : ''}>Андроид</option><option value="keypad"${(settings .W0.phoneDevice || 'iphone') === 'keypad' ? ' selected' : ''}>Кнопочный</option></select></div><div class="hud-theme-row" title="Целый экран, трещина или разбит — для сюжета."><label>Состояние экрана:</label> <select class="hud-theme-select-input" data-key="phoneCracks"><option value="off"${(settings .W0.phoneCracks || 'off') === 'off' ? ' selected' : ''}>Целый</option><option value="light"${(settings .W0.phoneCracks || 'off') === 'light' ? ' selected' : ''}>Трещина</option><option value="heavy"${(settings .W0.phoneCracks || 'off') === 'heavy' ? ' selected' : ''}>Разбит</option></select></div><div class="hud-theme-row" title="Как выглядят часы на экране блокировки."><label>Часы блокировки:</label> <select class="hud-theme-select-input" data-key="phoneLockClock"><option value="classic"${(settings .W0.phoneLockClock || 'classic') === 'classic' ? ' selected' : ''}>Обычные</option><option value="stacked"${(settings .W0.phoneLockClock || 'classic') === 'stacked' ? ' selected' : ''}>В два ряда</option><option value="thin"${(settings .W0.phoneLockClock || 'classic') === 'thin' ? ' selected' : ''}>Тонкие</option><option value="mono"${(settings .W0.phoneLockClock || 'classic') === 'mono' ? ' selected' : ''}>Табло</option><option value="analog"${(settings .W0.phoneLockClock || 'classic') === 'analog' ? ' selected' : ''}>Со стрелками</option></select></div><div class="hud-theme-row" title="Как выглядят уведомления на экране блокировки."><label>Стиль уведомлений:</label> <select class="hud-theme-select-input" data-key="phoneNotifStyle"><option value="stack"${(settings .W0.phoneNotifStyle || 'stack') === 'stack' ? ' selected' : ''}>Стопка</option><option value="pill"${(settings .W0.phoneNotifStyle || 'stack') === 'pill' ? ' selected' : ''}>Пилюля</option><option value="ring"${(settings .W0.phoneNotifStyle || 'stack') === 'ring' ? ' selected' : ''}>Таймер-кольцо</option><option value="bubble"${(settings .W0.phoneNotifStyle || 'stack') === 'bubble' ? ' selected' : ''}>Пузырь</option></select></div><div class="hud-theme-row" title="Сколько уведомлений видно на экране блокировки сразу."><label>Карточек уведомлений:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneNotifMax" min="1" max="5" value="${s.phoneNotifMax}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneNotifMax}</span></div></div>
          </div>
        </details>
        <details data-sec="memory" class="hud-smooth"><summary>🧠 Память</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Фон вкладки «Память» идёт переходом: цвет сверху и его плотность."><label>Фон сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="memoryBgStart" value="${s.memoryBgStart}"><input type="range" class="hud-theme-range-input" data-key="memoryBgAlpha" min="0" max="100" value="${s.memoryBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет, в который фон «Памяти» переходит к низу."><label>Фон снизу:</label> <input type="color" class="hud-theme-color-input" data-key="memoryBgEnd" value="${s.memoryBgEnd}"></div>
            <div class="hud-theme-row" title="Цвет заголовков и свечения вкладки «Память»."><label>Акцент:</label> <input type="color" class="hud-theme-color-input" data-key="memoryAccent" value="${s.memoryAccent}"></div>
            <div class="hud-theme-row" title="Сила ореола у блоков «Памяти»."><label>Свечение:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="memoryGlowAlpha" min="0" max="100" value="${s.memoryGlowAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько размыт фон под блоками «Памяти»."><label>Размытие:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="memoryBlur" min="0" max="30" value="${s.memoryBlur}"><span style="font-size:0.8em;opacity:0.7">${s.memoryBlur}px</span></div></div>
          </div>
        </details>
        <details data-sec="intercepts" class="hud-smooth"><summary>📡 Перехваты</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет и плотность чужих переписок и звонков, которые подслушал персонаж."><label>Цвет перехватов:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="interceptColor" value="${s.interceptColor}"><input type="range" class="hud-theme-range-input" data-key="interceptBgAlpha" min="0" max="100" value="${s.interceptBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет кружка с числом новых перехватов."><label>Значок уведомлений:</label> <input type="color" class="hud-theme-color-input" data-key="badgeColor" value="${s.badgeColor}"></div>
          </div>
        </details>
        <details data-sec="fonts" class="hud-smooth"><summary>✍️ Шрифты и размеры</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет больших часов в полосе сверху."><label>Цвет часов:</label> <input type="color" class="hud-theme-color-input" data-key="clockColor" value="${s.clockColor}"></div>
            <div class="hud-theme-row" title="Шрифт больших часов в полосе сверху."><label>Шрифт часов:</label>
              <select class="hud-theme-select-input" data-key="fontClock">${(0,fonts .yW)(s.fontClock)}</select>
            </div>
            <div class="hud-theme-row" title="Размер больших часов в полосе сверху. В свёрнутой полосе часы чуть меньше, но тоже меняются."><label>Размер часов:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeClock" min="20" max="60" value="${s.fontSizeClock}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeClock}px</span></div></div>

            <div class="hud-theme-row" title="Шрифт всего текста карточки."><label>Основной шрифт:</label>
              <select class="hud-theme-select-input" data-key="fontMain">${(0,fonts .yW)(s.fontMain)}</select>
            </div>
            <div class="hud-theme-row" title="Размер основного текста карточки."><label>Размер текста:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeMain" min="10" max="22" value="${s.fontSizeMain}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeMain}px</span></div></div>

            <div class="hud-theme-row" title="Шрифт названий секций и вкладок."><label>Шрифт заголовков:</label>
              <select class="hud-theme-select-input" data-key="fontHeaders">${(0,fonts .yW)(s.fontHeaders)}</select>
            </div>
            <div class="hud-theme-row" title="Размер названий секций."><label>Размер заголовков:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeHeaders" min="10" max="20" value="${s.fontSizeHeaders}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeHeaders}px</span></div></div>

            <div class="hud-theme-row" title="Шрифт записей дневника."><label>Шрифт дневника:</label>
              <select class="hud-theme-select-input" data-key="fontDiary">${(0,fonts .yW)(s.fontDiary)}</select>
            </div>
          </div>
		  <div class="hud-theme-row" title="Размер текста записей дневника."><label>Размер дневника:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeDiary" min="12" max="30" value="${s.fontSizeDiary}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeDiary}px</span></div></div>
        </details>
`;
}





const группыПоВкладкам = () => (0,tabs_order .hV)([...new Set(views .vi.filter(views .u4).map(б => б.группа))], settings .W0);


const НУЖНА_СБОРКА = new Set(['phoneNotifMax', 'accentColor', 'cardBgStart', 'cardBgEnd', 'phoneBgStart', 'phoneBgEnd', 'phoneAccent']);
const пунктыИнтерфейса = () => [
  основа.выбор('autoAccentText', 'Акцент как текст', 'Если акцент темы или приглушённый текст плохо читается на карточке и её плашках (контраст ниже 4,5:1), такие надписи чуть темнеют или светлеют. Выбранный цвет не меняется — значок у цвета показывает контраст', [['on', 'Подправлять'], ['off', 'Как выбрано']]),
  основа.выбор('iconSet', 'Значки', 'Эмодзи или рисунки: только в свёрнутой шапке или по всей карточке', [['header', 'Рисунки в свёрнутой шапке'], ['emoji', 'Эмодзи везде'], ['svg', 'Рисунки везде']]),
  основа.выбор('iconStyle', 'Рисунок значков', 'Как нарисованы значки. Выбрали рисунок — он включается по всей карточке вместо эмодзи; «по теме» — пиксель в киберпанке, тушь в нуаре и Японии, округлые в каваи', [['auto', 'По теме'], ['line', 'Линия'], ['duotone', 'Два тона'], ['pixel', 'Пиксель'], ['ink', 'Тушь'], ['rounded', 'Округлые']]),
  основа.выбор('containerQueries', 'Узкая карточка', 'Карточка подстраивается под свою ширину, а не только под ширину окна: в узкой колонке чата на большом мониторе выглядит как на телефоне', [['off', 'Как раньше'], ['on', 'По ширине карточки']]),
  основа.выбор('wideLayout', 'Широкий экран', 'Как стоят блоки, когда чат на компьютере растянут во всю ширину. Окно вкладки тогда тоже выше, по размеру экрана; своё число — «Максимальная высота вкладок» в настройках. На телефоне и в узком чате ничего не меняется', [['rows', 'Широкие блоки, до трёх'], ['columns', 'Узкие колонки, до четырёх'], ['off', 'Как раньше']]),
  основа.выбор('startingStyle', 'Проявление вкладок', 'Плавное проявление средствами браузера вместо анимации (новые Chrome и Edge)', [['off', 'Как раньше'], ['on', 'Новое']]),
  основа.выбор('themeSwitchFade', 'Смена темы', 'Плавное растворение страницы при смене темы', [['off', 'Сразу'], ['on', 'Растворением']]),
  основа.выбор('customDetailMode', 'Окно кастомизации', 'Подробные разделы — за кнопкой «Подробно» или всё сразу, как раньше', [['split', 'Основное + «Подробно»'], ['flat', 'Всё сразу']]),
].join('');
const пунктыСилуэта = () => [
  основа.выбор('silhouetteLook', 'Силуэт карты тела', 'Тон кожи, волосы, сложение и шрамы — из описания внешности; у игрока — ещё «Мой облик» ниже', [['neutral', 'Нейтральный'], ['auto', 'По внешности']]),
  основа.выбор('silhouetteStyle', 'Вид тела на карте', 'Контур — тёмное тело и светящаяся линия цвета темы; тепловизор — тепло растекается по тёмно-синему телу; мягкий объём — тон кожи из описания, тень и свет', [['line', 'Контур'], ['thermal', 'Тепловизор'], ['soft', 'Мягкий объём']]),
  основа.выбор('silhouetteOutlines', 'Очертания на силуэте', 'Только линии — изгиб груди, паховые линии — там, где одежды нет или она это место открывает', [['on', 'Показывать'], ['off', 'Не показывать']]),
  `<p class="hud-custom-off"><span>Силуэт рисуется в видах карты «Спереди и сзади» и «Спереди» и у игрока, если выбран «Мой облик». Очертания видны там, где нет одежды.</span></p>`,
].join('');





const ВИДЫ_ЭПОХИ = {
  bodyStateView: { batteries: 'body', flasks: 'flasks' }, ageView: { id: 'age' }, placeView: { crumbs: 'place' }, physView: { readout: 'phys' },
  scheduleView: { tickets: 'sched' }, trustView: { traffic: 'trust' }, linesView: { script: 'lines' }, statusView: { toggles: 'status' }, memoriesView: { polaroid: 'memories' },
};



function вариантыОбличья(о) {
  return { эпохи: о.вид((0,era .ig)(), (0,era .bc)()), подМагию: (0,era .Nd)(о) };
}
const значениеОбличья = (ключ) => ((0,era .M9)(ключ) ? 'modern' : (0,era .x1)(ключ) ? 'magic' : 'era');
const выборОбличья = (о, в, современно) => `<select class="hud-theme-select-input hud-era-look-input" data-era-look="${о.ключ}">`
  + (в.эпохи ? `<option value="era"${значениеОбличья(о.ключ) === 'era' ? ' selected' : ''}>Как в эпохе — ${(0,utils .ZD)(в.эпохи)}</option>` : `<option value="era"${значениеОбличья(о.ключ) === 'era' ? ' selected' : ''}>Обычный</option>`)
  + `<option value="modern"${значениеОбличья(о.ключ) === 'modern' ? ' selected' : ''}>${(0,utils .ZD)(современно)}</option>`
  + (в.подМагию ? `<option value="magic"${значениеОбличья(о.ключ) === 'magic' ? ' selected' : ''}>Под магию — ${(0,utils .ZD)(в.подМагию)}</option>` : '')
  + '</select>';

function обличьеВида(б) {
  return Object.entries(ВИДЫ_ЭПОХИ[б.ключ] || {}).map(([вид, ключ]) => {
    const о = era .l_.find(x => x.ключ === ключ);
    if (!о || !б.виды[вид]) return '';
    const в = вариантыОбличья(о);
    if (!в.эпохи && !в.подМагию) return '';
    return `<div class="hud-theme-row hud-era-look-row"><label>${(0,utils .ZD)(`↳ «${б.виды[вид]}» в эпохе:`)}</label>${выборОбличья(о, в, `${б.виды[вид]} — как в современности`)}</div>`;
  }).join('');
}
const ИМЕНА_ЭПОХ = { modern: 'Современность', medieval: 'Средневековье', 'fantasy-medieval': 'Средневековое фэнтези', 'fantasy-modern': 'Современное фэнтези' };
function обликЭпохи() {
  const скрыта = (0,era .BP)(), м = скрыта ? (0,era .JP)() : (0,era .bc)();
  const ряды = era .l_.map(о => [о, вариантыОбличья(о)]).filter(([, в]) => в.эпохи || в.подМагию);
  const имя = [ИМЕНА_ЭПОХ[скрыта ? (0,era .ng)() : (0,era .ig)()] || '', скрыта ? 'магия скрыта' : '', (0,era .JP)() === 'mixed' ? 'заклинания и врождённые силы' : м === 'grounded' ? 'врождённые силы' : м === 'high' ? 'заклинания' : ''].filter(Boolean).map(x => (0,i18n .hC)(x)).join(', ');
  if (!ряды.length) return `<details class="hud-custom-sub hud-smooth hud-era-looks"><summary>Обличье эпохи</summary><div class="hud-theme-presets-note">В современности без магии блоки не переодеваются. Эпоха и магия выбираются в настройках HUD: «Быстрый старт» → «Мир».</div></details>`;
  return `<details class="hud-custom-sub hud-smooth hud-era-looks"><summary>Обличье эпохи: ${(0,utils .ZD)(имя)}</summary><div class="hud-theme-grid">`
    + ряды.map(([о, в]) => `<div class="hud-theme-row"><label>${(0,utils .ZD)((0,i18n .hC)(о.имя))}:</label>${выборОбличья(о, в, 'Как в современности')}</div>`).join('')
    + `</div><div class="hud-theme-presets-note">${скрыта ? 'Магия скрыта, поэтому мир с виду обычный. Любой блок можно всё же переодеть «под магию» — остальные останутся как есть. ' : 'Эпоха переодевает только эти виды. '}Блок можно вернуть к современному виду или сменить сам вид в группах ниже — тогда эпоха его не трогает. Телефон здесь не настраивается: с ним меняется и промт.</div></details>`;
}

function обликИгрока() {
  const облик = settings .W0.userLook || {};
  const пункт = (ключ, подпись, варианты, сейчас) => `<div class="hud-theme-row"><label>${подпись}:</label><select class="hud-theme-select-input hud-userlook-input" data-look="${ключ}">`
    + варианты.map(([v, имя]) => `<option value="${v}"${String(сейчас ?? '') === v ? ' selected' : ''}>${имя}</option>`).join('') + '</select></div>';
  return `<details class="hud-custom-sub hud-smooth"><summary>Мой облик (силуэт игрока)</summary><div class="hud-theme-grid">`
    + пункт('кожа', 'Тон кожи', [['', 'Из описания'], ['0', 'Очень светлый'], ['1', 'Светлый'], ['2', 'Оливковый'], ['3', 'Смуглый'], ['4', 'Тёмный'], ['5', 'Очень тёмный']], облик.кожа)
    + пункт('волосы', 'Волосы', [['', 'Из описания'], ['чёрные', 'Чёрные'], ['тёмные', 'Тёмные'], ['каштановые', 'Каштановые'], ['русые', 'Русые'], ['светлые', 'Светлые'], ['платиновые', 'Платиновые'], ['пепельные', 'Пепельные'], ['рыжие', 'Рыжие'], ['с проседью', 'С проседью'], ['седые', 'Седые'], ['розовые', 'Розовые'], ['синие', 'Синие'], ['зелёные', 'Зелёные'], ['фиолетовые', 'Фиолетовые']], облик.волосы)
    + пункт('длина', 'Длина', [['', 'Из описания'], ['короткие', 'Короткие'], ['подбородок', 'До подбородка'], ['средние', 'До плеч'], ['длинные', 'Длинные'], ['спина', 'До лопаток'], ['пояс', 'До пояса'], ['бёдра', 'До бёдер'], ['колени', 'До колен'], ['нет', 'Без волос']], облик.длина)
    + пункт('вид', 'Причёска', [['', 'Из описания'], ['гладкие', 'Распущенные'], ['волны', 'Волны'], ['кудри', 'Кудри'], ['пучок', 'Пучок'], ['хвост', 'Хвост'], ['коса', 'Коса'], ['назад', 'Зачёсаны назад']], облик.вид)
    + пункт('сложение', 'Сложение', [['', 'Из описания'], ['хрупкое', 'Хрупкое'], ['среднее', 'Среднее'], ['крепкое', 'Крепкое'], ['пышное', 'Пышное']], облик.сложение)
    + `</div><div class="hud-theme-presets-note">Силуэт игрока виден в его вкладке во время близости: если здесь что-то выбрано или «Силуэт карты тела» — «По внешности». Модель ничего нового не пишет.</div></details>`;
}






let толькоПример = false;

function источникиПросмотра() {
  const источники = [];
  let ctx = null;
  try { ctx = основа.getStContextSafe(); } catch (_) {   }
  const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
  let найдено = 0;
  for (let i = толькоПример ? -1 : чат.length - 1; i >= 0 && найдено < 3; i--) {
    const m = чат[i];
    if (!m || m.is_user || m.is_system || typeof m.mes !== 'string') continue;
    let блоки = [];
    try { блоки = (0,hud_block .mD)((0,offload .IP)(m.mes)); } catch (_) { continue; }
    for (let j = блоки.length - 1; j >= 0 && найдено < 3; j--, найдено++) {
      const текст = блоки[j].inner;
      источники.push({ откуда: 'последний HUD из чата', данные: () => (0,hud_parser .Pw)(текст), индекс: i });
    }
  }
  let игрок = 'Вы';
  try { игрок = (0,utils ._D)() || 'Вы'; } catch (_) {   }
  const подставить = (т) => т.split('{{user}}').join(игрок);

  const сБоем = (данные) => {
    if (!данные || settings .W0.enableCombat === false) return данные;
    данные.combat = { ...пример().ПРИМЕР_БОЯ };
    const марк = (данные.characters || []).find(c => /Марк|Mark/.test(c['Имя'] || ''));
    if (марк) { марк['Болезни и травмы'] = ((0,era .Dk)() && пример().ПРИМЕР_БОЯ_РАНЫ_СТАРИНЫ) || пример().ПРИМЕР_БОЯ_РАНЫ; марк['Инвентарь'] = (0,i18n .Rn)() ? текстПримера('bat: cracked at the handle; folding knife: in the jacket pocket, hidden') : 'бита: треснула у рукояти; складной нож: в кармане куртки, спрятан'; }
    return данные;
  };


  const сСилами = (данные) => {
    const набор = (0,era .$h)() ? пример().ПРИМЕР_СИЛ_ЯВНО : пример().ПРИМЕР_СИЛ;
    if (!данные || !(0,era .m0)() || !набор) return данные;
    for (const [начало, с] of Object.entries(набор)) {
      const ч = (данные.characters || []).find(c => String(c['Имя'] || '').startsWith(начало));
      if (!ч) continue;
      if (с.Ab && settings .W0.powersAbilities !== false) ч['Способности'] = с.Ab;
      if (с.Ef && settings .W0.powersEffects !== false) ч['Чары'] = с.Ef;
      if (с.mn && settings .W0.powersMana !== false && ч['Состояние тела']) ч['Состояние тела'] = String(ч['Состояние тела']) + '; ' + с.mn;
      if (с.Ill && settings .W0.powersBacklash !== false) ч['Болезни и травмы'] = [ч['Болезни и травмы'], с.Ill].filter(Boolean).join(' | ');
    }
    return данные;
  };


  const сПлашкой = (данные) => {
    if (!данные) return данные;
    Object.defineProperty(данные, '__пример', { value: true, configurable: true });

    const первый = (данные.characters || [])[0];
    if (первый && !первый.__сдвигиДоверия) Object.defineProperty(первый, '__сдвигиДоверия', { value: { [игрок]: { d: 3 } }, configurable: true });


    const ф = пример().ПРИМЕР_ФРАКЦИЙ;
    if (ф && данные.world && Array.isArray(данные.world.reputation)) {

      const эп = ф.эпохи && ф.эпохи[settings .W0.era];
      if (эп) данные.world.reputation = [...эп.строки];
      const режим = settings .W0.factions || 'user';
      const кому = (с) => String(с).split('|')[1]?.trim();
      const нужна = (с) => режим === 'both' || кому(с) === (режим === 'char' ? ф.персонаж : ф.игрок);
      данные.world.reputation = данные.world.reputation.filter(нужна);
      const дата = String((данные.scene && данные.scene['Дата']) || '');
      const закрыта = данные.world.reputation[1];
      Object.defineProperty(данные, '__фракцииПримера', { value: { игрок: ф.игрок, персонаж: ф.персонаж,

        замки: закрыта ? [{ кто: String(закрыта).split('|')[0].trim(), к: String(закрыта).split('|')[1]?.trim() || '', строка: закрыта, с: 0 }] : [],
        история: [...(эп ? эп.прошлое : ф.прошлое).map(х => ({ дата: х.дата, строки: х.строки.filter(нужна) })), { дата, строки: данные.world.reputation }] }, configurable: true });
    }

    const р = (0,medieval_life .zm)(), лишнее = [...(р === 'off' ? ['Груз', 'Выносливость', 'Корм', 'Сбруя', 'Постой'] : р === 'light' ? ['Корм', 'Сбруя', 'Постой'] : []), ...((0,medieval_life .EM)() ? [] : ['Рана'])];
    if (лишнее.length) (данные.companions || []).forEach(п => { if (п && Array.isArray(п.extra)) п.extra = п.extra.filter(д => !лишнее.includes(д.key)); });

    if (!(0,medieval_life .e1)() && данные.world && Array.isArray(данные.world.headlines)) данные.world.headlines = данные.world.headlines.map(с => (String(с).split('|').length >= 5 ? String(с).split('|').slice(0, 2).map(x => x.trim()).join(' | ') : с));
    return данные;
  };

  const сБытом = (данные) => {
    if (данные) Object.defineProperty(данные, '__hudБытПрошлое', { value: пример().ПРИМЕР_БЫТА_ПРОШЛОЕ.map(т => (0,hud_parser .Pw)(подставить(т))), configurable: true });
    return данные;
  };
  источники.push({ откуда: толькоПример ? 'пример со всеми блоками' : 'пример — в чате ещё нет HUD', данные: () => сПлашкой(сБытом(сСилами(сБоем((0,hud_parser .Pw)(подставить(пример().ПРИМЕР_HUD_ТЕКСТ)))))), семья: пример().ПРИМЕР_СЕМЬИ, мета: пример().ПРИМЕР_МЕТА });
  источники.push({ откуда: 'базовый пример — в чате ещё нет HUD', данные: () => (0,hud_parser .Pw)(подставить(пример().БАЗОВЫЙ_HUD_ТЕКСТ)) });
  return источники;
}





function якорьПрокрутки(эл, корень) {
  const верх = эл.getBoundingClientRect().top + 1;
  let узел = эл, итог = null;
  for (let глубина = 0; глубина < 8; глубина++) {
    const под = Array.from(узел.children).find(р => { const r = р.getBoundingClientRect(); return r.height > 0 && r.top <= верх && r.bottom > верх; });
    if (!под) break;
    узел = под;
    итог = [основа.путьУзла(под, корень), верх - под.getBoundingClientRect().top];
  }
  return итог;
}

function снятьПрокрутки(корень) {
  return [корень, ...корень.querySelectorAll('*')]
    .filter(эл => эл.scrollTop > 0 || эл.scrollLeft > 0)
    .map(эл => [основа.путьУзла(эл, корень), эл.scrollTop, эл.scrollLeft, эл.scrollHeight - эл.clientHeight, эл.scrollTop > 0 ? якорьПрокрутки(эл, корень) : null]);
}




function вернутьПрокрутки(корень, снимок) {
  if (!снимок || !снимок.length) return;
  for (const [путь, сверху, слева, было, якорьЗ] of снимок) {
    const эл = основа.узелПути(путь, корень);
    if (!эл || (эл.scrollHeight <= эл.clientHeight && эл.scrollWidth <= эл.clientWidth)) continue;
    эл.scrollLeft = слева;

    const якорь = якорьЗ && основа.узелПути(якорьЗ[0], корень);
    if (якорь && эл.contains(якорь)) {
      эл.scrollTop += якорь.getBoundingClientRect().top - (эл.getBoundingClientRect().top + 1) + якорьЗ[1];
      continue;
    }


    const стало = эл.scrollHeight - эл.clientHeight;
    эл.scrollTop = было > 0 && Math.abs(стало - было) > 2 ? Math.round(сверху / было * стало) : сверху;
  }
}




function перенестиГраф(старая, новая) {
  const старые = старая.querySelectorAll('.hud-rel-graph'), новые = новая.querySelectorAll('.hud-rel-graph');
  старые.forEach((с, i) => {
    const н = новые[i];
    if (!н) return;
    for (const к of ['famZoom', 'famFit', 'famManual']) if (с.dataset[к] !== undefined) н.dataset[к] = с.dataset[к];
    const сс = с.querySelector('.hud-fam-svg'), нс = н.querySelector('.hud-fam-svg');
    if (сс && нс && сс.style.width) { нс.style.width = сс.style.width; нс.style.height = сс.style.height; }
    const со = с.querySelector('.hud-fam-own'), но = н.querySelector('.hud-fam-own');
    if (со && но && со.style.getPropertyValue('--ft-zoom')) но.style.setProperty('--ft-zoom', со.style.getPropertyValue('--ft-zoom'));
    if (с.dataset.relMode !== 'family' || н.dataset.relMode === 'family') return;


    const кнопка = н.querySelector('.hud-rel-mode[data-rel-mode="family"]');
    if (!кнопка) return;
    const было = settings .W0.customClickNav;
    settings .W0.customClickNav = false;
    try { кнопка.click(); } finally { settings .W0.customClickNav = было; }
  });
}



function снятьАнимации(корень) {
  const итог = new Map();
  if (typeof корень.getAnimations !== 'function') return итог;
  for (const а of корень.getAnimations({ subtree: true })) {
    const цель = а.effect && а.effect.target;
    if (!а.animationName || !цель || а.currentTime == null) continue;
    итог.set(основа.путьУзла(цель, корень) + '|' + а.animationName, а.currentTime);
  }
  return итог;
}


function вернутьАнимации(корень, снимок) {
  if (!снимок || !снимок.size || typeof корень.getAnimations !== 'function') return;
  const поУзлу = new Map();
  for (const [ключ, t] of снимок) {
    const черта = ключ.lastIndexOf('|');
    const путь = ключ.slice(0, черта);
    if (!поУзлу.has(путь)) поУзлу.set(путь, new Map());
    поУзлу.get(путь).set(ключ.slice(черта + 1), t);
  }
  const узлы = new Map();
  for (const [путь, имена] of поУзлу) { const цель = основа.узелПути(путь, корень); if (цель) узлы.set(цель, имена); }
  if (!узлы.size) return;


  const готовы = снимок.готовы || (снимок.готовы = new WeakSet());

  for (const а of корень.getAnimations({ subtree: true })) {
    if (готовы.has(а)) continue;
    const имена = а.animationName && а.effect && узлы.get(а.effect.target);
    if (!имена || !имена.has(а.animationName)) continue;
    готовы.add(а);
    try { а.currentTime = имена.get(а.animationName); } catch (_) {   }
  }
}


function данныеИсточника(источник) {

  (0,conception .G)(источник.семья ? источник.семья() : null);

  (0,sti .R9)(источник.семья && пример().ПРИМЕР_ЗППП ? пример().ПРИМЕР_ЗППП() : null);

  (0,sample_meta .L)(источник.мета ? источник.мета() : null);
  (0,turn_notes .Er)(источник.семья && пример().ПРИМЕР_ЗАМЕТОК ? пример().ПРИМЕР_ЗАМЕТОК((() => { try { return (0,utils ._D)(); } catch (_) { return ''; } })()) : null);

  const данные = (0,carryover .oi)(источник.данные());
  if (!данные) throw new Error('пустой разбор');

  (0,trust_stages .IV)(данные, источник.индекс, данные.__пример ? trust_stages .Je : null);

  (0,notice_dice .k8)(данные.__пример ? notice_dice .Af : null);

  (0,intimacy .Zv)(данные, источник.индекс);
  return данные;
}
function снятьПример() {
  (0,conception .G)(null);
  (0,sti .R9)(null);
  (0,notice_dice .k8)(null);
  (0,turn_notes .Er)(null);
  (0,sample_meta .L)(null);
}







function карточкаПримера(вкладки) {
  if (document.getElementById('hud-custom-modal')?.classList.contains('is-open')) return null;
  const былПример = толькоПример, былиЗаготовки = основа.lastLazyThunks;
  толькоПример = true;
  try {
    for (const источник of источникиПросмотра()) {
      try {
        основа.lastLazyThunks = null;
        const html = основа.renderHUD(данныеИсточника(источник), { сТелефоном: true });
        const лист = document.createElement('template');
        лист.innerHTML = html || '';
        const карта = лист.content.querySelector('.hud-os-card');
        if (!карта) continue;
        const заготовки = основа.lastLazyThunks || {}, нужны = new Set(вкладки), ждут = {};
        for (const ярлык of карта.querySelectorAll('.hud-tabs-header .hud-tab')) {
          const место = карта.querySelector('#' + CSS.escape(ярлык.dataset.target || '')), вид = ярлык.dataset.tabId;
          ярлык.classList.remove('active');
          if (!место) continue;
          if (!нужны.delete(вид)) { место.remove(); continue; }
          if (место.classList.contains('hud-tab-lazy') && заготовки[место.id]) ждут[вид] = заготовки[место.id];
          место.classList.remove('active');
          место.dataset.szTab = ярлык.dataset.szTab = вид;
        }
        return { html: карта.outerHTML, собрать: (вид) => собратьВкладкуПримера(источник, ждут[вид]) };
      } catch (e) { console.warn('[HUD] превью размеров:', источник.откуда, e); }
    }
    return null;
  } finally { толькоПример = былПример; основа.lastLazyThunks = былиЗаготовки; снятьПример(); }
}


function собратьВкладкуПримера(источник, заготовка) {
  if (!заготовка || document.getElementById('hud-custom-modal')?.classList.contains('is-open')) return '';
  const былПример = толькоПример, былиЗаготовки = основа.lastLazyThunks;
  толькоПример = true;
  try { данныеИсточника(источник); return заготовка() || ''; }
  catch (e) { console.warn('[HUD] превью размеров: вкладка', e); return ''; }
  finally { толькоПример = былПример; основа.lastLazyThunks = былиЗаготовки; снятьПример(); }
}

function собратьПросмотр(окно) {
  const место = окно.querySelector('.hud-custom-preview-body');
  const ошибки = [];
  let html = '', откуда = '';
  for (const источник of источникиПросмотра()) {
    try {
      const данные = данныеИсточника(источник);
      основа.lastLazyThunks = null;


      const готово = основа.renderHUD(данные, { сТелефоном: true });
      if (!готово || !/hud-os-card/.test(готово)) throw new Error('карточка не собралась');
      html = готово; откуда = источник.откуда;
      break;
    } catch (e) {
      ошибки.push(источник.откуда + ': ' + (e && e.message || String(e)));
      console.warn('[HUD] просмотр в «Кастомизации»:', источник.откуда, e);
    }
  }
  if (!html) {
    html = `<div class="hud-custom-error">Не удалось собрать HUD для просмотра. Настройки слева всё равно работают.<br><small>${(0,utils .ZD)(ошибки.join(' · '))}</small></div>`;
    откуда = 'просмотр недоступен';
  }




  const прежняя = место.querySelector('.hud-os-card');
  const состояние = прежняя ? основа.readCardUiState(место) : null;
  const внутри = прежняя ? снятьПрокрутки(прежняя) : [];
  const кадры = прежняя ? снятьАнимации(прежняя) : null;
  const снаружи = ['.hud-custom-preview', '.hud-custom-body', '.hud-custom-dialog', '.hud-custom-preview-body']
    .map(с => окно.querySelector(с)).filter(Boolean).map(узел => [узел, узел.scrollTop]);







  const плавно = !document.documentElement.classList.contains('hud-lite');
  const старые = прежняя && плавно ? Array.from(место.children) : [];
  старые.forEach(узел => {
    узел.classList.add('hud-swap-old');
    узел.setAttribute('aria-hidden', 'true');
    узел.inert = true;
  });


  const лень = основа.lastLazyThunks;
  основа.lastLazyThunks = null;
  if (старые.length) место.insertAdjacentHTML('afterbegin', html);
  else место.innerHTML = html;
  const карточка = место.querySelector('.hud-os-card:not(.hud-swap-old)');




  if (карточка && прежняя) карточка.classList.add('hud-swap-new');
  if (карточка) {
    if (лень) карточка.__hudLazy = лень;
    (0,fx .y7)(карточка);

    if (settings .W0.showHints !== false) (0,help .r8)(карточка);
    const свёртка = карточка.querySelector(':scope > .hud-toggle-input');
    if (свёртка) свёртка.checked = true;
    if (состояние) {
      место.__hudUiState = { ...состояние, свёрнута: true };


      основа.applyCardUiState(место, { раскладкаПозже: true });
    }
    if (прежняя) {


      карточка.querySelectorAll('.hud-tab-content.active [data-lazy-svg]').forEach(з => (0,lazy_svg .G)(з));
      перенестиГраф(прежняя, карточка);



      if (typeof карточка.getAnimations === 'function') {
        for (const а of карточка.getAnimations({ subtree: true })) if (!а.animationName && !а.transitionProperty) try { а.finish(); } catch (_) {   }
      }
      вернутьАнимации(карточка, кадры);
      void карточка.offsetHeight;
      setTimeout(() => карточка.classList.remove('hud-swap-new'), 60);
    }

    if (карточка.classList.contains('hud-restoring-view')) {
      void карточка.offsetHeight;
      карточка.classList.remove('hud-restoring-view');
    }
  }
  const вернуть = () => {
    if (карточка && карточка.isConnected) вернутьПрокрутки(карточка, внутри);
    снаружи.forEach(([узел, сверху]) => { узел.scrollTop = сверху; });
  };
  вернуть();
  if (прежняя) {


    requestAnimationFrame(() => {
      вернуть();


      if (карточка && карточка.isConnected) вернутьАнимации(карточка, кадры);
      старые.forEach(узел => узел.classList.add('is-leaving'));
    });
    setTimeout(вернуть, 180);
    if (старые.length) setTimeout(() => { старые.forEach(узел => узел.remove()); вернуть(); }, 420);
  }
  окно.querySelector('.hud-custom-source').textContent = откуда;
  (0,customize_links["заполнитьКартинки"])(окно);

  спрятатьПримерПозже(окно, 500);
}

















const ID_ПРИМЕРА_ЗА_КРАЕМ = 'hud-custom-preview-offscreen';
const МЕТКА_ЗА_КРАЕМ = 'data-hud-pv';
const заКраем = { правила: new Map(), счёт: 0, кадр: 0, таймер: 0, ширина: 0 };

function картаПримера(окно) {
  return окно && окно.classList.contains('is-open') ? окно.querySelector('.hud-custom-preview-body .hud-os-card:not(.hud-swap-old)') : null;
}


function областьПримера(окно) {
  const прокрутка = окно.querySelector('.hud-custom-preview');
  if (!прокрутка) return null;
  const r = прокрутка.getBoundingClientRect();
  const верх = Math.max(r.top, 0), низ = Math.min(r.bottom, window.innerHeight || r.bottom);
  if (!(низ > верх)) return null;
  const запас = Math.max(200, (низ - верх) / 2);
  return { верх, низ, отВерх: верх - запас, доНиз: низ + запас };
}
function записатьПравилаЗаКраем() {
  let ст = document.getElementById(ID_ПРИМЕРА_ЗА_КРАЕМ);
  if (!заКраем.правила.size) { if (ст) ст.remove(); return; }
  if (!ст) { ст = document.createElement('style'); ст.id = ID_ПРИМЕРА_ЗА_КРАЕМ; document.head.appendChild(ст); }
  ст.textContent = [...заКраем.правила.values()].join('\n');
}

function вернутьПримерЦеликом() {
  for (const эл of document.querySelectorAll(`#hud-custom-modal [${МЕТКА_ЗА_КРАЕМ}]`)) эл.removeAttribute(МЕТКА_ЗА_КРАЕМ);
  заКраем.правила.clear();
  записатьПравилаЗаКраем();
}

function вернутьБлизкие(окно) {
  const область = областьПримера(окно);
  if (!область) return;
  let было = false;
  for (const эл of окно.querySelectorAll(`[${МЕТКА_ЗА_КРАЕМ}]`)) {
    const r = эл.getBoundingClientRect();
    if (r.bottom >= область.отВерх && r.top <= область.доНиз) {
      заКраем.правила.delete(эл.getAttribute(МЕТКА_ЗА_КРАЕМ));
      эл.removeAttribute(МЕТКА_ЗА_КРАЕМ);
      было = true;
    }
  }
  if (было) записатьПравилаЗаКраем();
}

const годитсяДляПропуска = (с) => !/^(none|contents|inline|ruby|table-)/.test(с.display) || /^inline-(block|flex|grid)$/.test(с.display);
function спрятатьПримерЗаКраем(окно) {
  const карта = картаПримера(окно);
  if (!карта) return;
  const область = областьПримера(окно);
  if (!область) return;

  for (const [ид] of заКраем.правила) if (!окно.querySelector(`[${МЕТКА_ЗА_КРАЕМ}="${ид}"]`)) заКраем.правила.delete(ид);

  const найдено = [];
  const обойти = (эл, глуб) => {
    for (const ч of эл.children) {
      if (ч.hasAttribute(МЕТКА_ЗА_КРАЕМ) || ч instanceof SVGElement) continue;
      const r = ч.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (r.bottom < область.отВерх || r.top > область.доНиз) {

        if (ч.getElementsByTagName('*').length < 3) continue;
        const с = getComputedStyle(ч);
        if (!годитсяДляПропуска(с) || с.position === 'fixed' || с.contentVisibility !== 'visible') continue;
        найдено.push([ч, r, с]);
        continue;
      }

      if (глуб < 14 && !(r.top >= область.верх && r.bottom <= область.низ)) обойти(ч, глуб + 1);
    }
  };
  обойти(карта, 0);
  if (!найдено.length) return;
  const размеры = найдено.map(([ч, r, с]) => {
    const w = r.width - (parseFloat(с.paddingLeft) || 0) - (parseFloat(с.paddingRight) || 0) - (parseFloat(с.borderLeftWidth) || 0) - (parseFloat(с.borderRightWidth) || 0);
    const h = r.height - (parseFloat(с.paddingTop) || 0) - (parseFloat(с.paddingBottom) || 0) - (parseFloat(с.borderTopWidth) || 0) - (parseFloat(с.borderBottomWidth) || 0);

    const родитель = ч.parentElement ? getComputedStyle(ч.parentElement) : null;
    const колонка = родитель && /flex/.test(родитель.display) && /column/.test(родитель.flexDirection);
    return [ч, Math.max(0, w), Math.max(0, h), колонка];
  });
  for (const [ч, w, h, колонка] of размеры) {
    const ид = String(++заКраем.счёт);
    ч.setAttribute(МЕТКА_ЗА_КРАЕМ, ид);
    заКраем.правила.set(ид, `#hud-custom-modal [${МЕТКА_ЗА_КРАЕМ}="${ид}"]{content-visibility:hidden;contain-intrinsic-size:${w.toFixed(2)}px ${h.toFixed(2)}px${колонка ? ';flex-shrink:0' : ''}}`);
  }
  записатьПравилаЗаКраем();
}
function спрятатьПримерПозже(окно, мс) {
  clearTimeout(заКраем.таймер);


  заКраем.таймер = setTimeout(() => { заКраем.таймер = 0; requestAnimationFrame(() => { try { спрятатьПримерЗаКраем(окно); } catch (e) { вернутьПримерЦеликом(); console.warn('[HUD] пример за краем:', e); } }); }, мс);
}
function подключитьПримерЗаКраем(окно) {
  const прокрутка = окно.querySelector('.hud-custom-preview');
  const настройки = окно.querySelector('.hud-custom-settings');
  if (!прокрутка || !настройки) return;
  const ближеПозже = () => {
    if (заКраем.кадр || !заКраем.правила.size) return;
    заКраем.кадр = requestAnimationFrame(() => { заКраем.кадр = 0; вернутьБлизкие(окно); });
  };

  прокрутка.addEventListener('scroll', ближеПозже, { capture: true, passive: true });




  const тело = окно.querySelector('.hud-custom-preview-body');
  if (typeof ResizeObserver === 'function') {
    const набл = new ResizeObserver(() => {
      const ш = Math.round(прокрутка.clientWidth);
      if (ш !== заКраем.ширина) { заКраем.ширина = ш; if (заКраем.правила.size) вернутьПримерЦеликом(); return; }
      ближеПозже();
    });
    набл.observe(прокрутка);
    if (тело) набл.observe(тело);
  }



  const вернутьВсё = () => { if (заКраем.правила.size) вернутьПримерЦеликом(); };
  прокрутка.addEventListener('click', вернутьВсё, { capture: true });
  прокрутка.addEventListener('focusin', вернутьВсё, { capture: true });

  let прошлый = 0;
  const заново = () => {
    const сейчас = performance.now();
    if (сейчас - прошлый < 300 || заКраем.таймер) return;
    прошлый = сейчас;
    try { спрятатьПримерЗаКраем(окно); } catch (e) { вернутьПримерЦеликом(); console.warn('[HUD] пример за краем:', e); }
  };
  ['pointerdown', 'keydown', 'focusin'].forEach(тип => настройки.addEventListener(тип, заново, { capture: true, passive: true }));
}

const ID_ЧАТА_ЗА_КРАЕМ = 'hud-custom-offscreen-chat';
function убратьЧатЗаКраем() {
  const ст = document.getElementById(ID_ЧАТА_ЗА_КРАЕМ);
  if (ст) ст.remove();
}
function спрятатьЧатЗаКраем() {
  убратьЧатЗаКраем();
  const чат = document.getElementById('chat');
  if (!чат || typeof CSS === 'undefined' || !CSS.supports || !CSS.supports('content-visibility', 'auto')) return;
  if (typeof matchMedia === 'function' && matchMedia('(max-width: 800px)').matches) return;
  const вид = чат.getBoundingClientRect();
  if (!вид.height) return;

  const запас = вид.height;
  const правила = [];



  for (const mes of чат.querySelectorAll(':scope > .mes[mesid]')) {
    const r = mes.getBoundingClientRect();
    if (!r.height || (r.bottom > вид.top - запас && r.top < вид.bottom + запас)) continue;
    const с = getComputedStyle(mes);

    const h = r.height - (parseFloat(с.paddingTop) || 0) - (parseFloat(с.paddingBottom) || 0) - (parseFloat(с.borderTopWidth) || 0) - (parseFloat(с.borderBottomWidth) || 0);
    if (!(h >= 0)) continue;
    правила.push(`#chat > .mes[mesid="${CSS.escape(mes.getAttribute('mesid'))}"]{content-visibility:auto;contain-intrinsic-height:auto ${h.toFixed(2)}px;flex-shrink:0}`);
  }
  if (!правила.length) return;
  const ст = document.createElement('style');
  ст.id = ID_ЧАТА_ЗА_КРАЕМ;
  ст.textContent = правила.join('\n');
  document.head.appendChild(ст);
}

function закрытьКастомизацию() {
  const окно = document.getElementById('hud-custom-modal');
  if (!окно || !окно.classList.contains('is-open')) return;
  окно.classList.remove('is-open');
  document.documentElement.classList.remove('hud-custom-open');

  убратьЧатЗаКраем();
  снятьПример();
  основа.сверитьЗначокЗаглушки();

  document.querySelectorAll('.hud-rel-graph.is-expanded').forEach(г => {
    const дом = г._hudRelHome && г._hudRelHome.parent;
    if (дом && окно.contains(дом)) {
      г.remove();
      document.querySelectorAll('.hud-rel-graph-backdrop').forEach(ф => ф.classList.remove('visible'));
    }
  });

  окно.querySelector('.hud-custom-preview-body').innerHTML = '';
  clearTimeout(заКраем.таймер); заКраем.таймер = 0;
  вернутьПримерЦеликом();
  if (основа.видыМенялись) { основа.видыМенялись = false; основа.перерисоватьКарточкиЧата(); }
}





const КЛЮЧ_ГРАНИЦЫ = 'hud-custom-split';
function подключитьГраницу(окно) {
  const тело = окно.querySelector('.hud-custom-body');
  const просмотр = окно.querySelector('.hud-custom-preview');
  const черта = окно.querySelector('.hud-custom-split');
  if (!тело || !просмотр || !черта) return;
  let доля = NaN;
  try { доля = parseFloat(localStorage.getItem(КЛЮЧ_ГРАНИЦЫ)); } catch (_) { доля = NaN; }


  const поставить = () => {
    if (!Number.isFinite(доля) || getComputedStyle(черта).display === 'none') { просмотр.style.height = ''; return; }
    доля = Math.max(0.1, Math.min(0.9, доля));
    const h = тело.clientHeight - черта.offsetHeight;
    if (h > 0) просмотр.style.height = Math.round(доля * h) + 'px';
    черта.setAttribute('aria-valuenow', String(Math.round(доля * 100)));
  };
  const запомнить = () => { try { localStorage.setItem(КЛЮЧ_ГРАНИЦЫ, String(доля)); } catch (_) {   } };
  окно.__hudГраница = поставить;
  let тяга = null;
  черта.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    const r = тело.getBoundingClientRect();
    тяга = { id: e.pointerId, верх: r.top, высота: r.height - черта.offsetHeight };
    try { черта.setPointerCapture(e.pointerId); } catch (_) {   }
    черта.classList.add('is-drag');
  });
  черта.addEventListener('pointermove', (e) => {
    if (!тяга || e.pointerId !== тяга.id || тяга.высота <= 0) return;
    доля = (e.clientY - тяга.верх) / тяга.высота;
    поставить();
  });
  const конец = () => { if (!тяга) return; тяга = null; черта.classList.remove('is-drag'); запомнить(); };
  черта.addEventListener('pointerup', конец);
  черта.addEventListener('pointercancel', конец);
  черта.addEventListener('lostpointercapture', конец);
  черта.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (!Number.isFinite(доля)) доля = просмотр.offsetHeight / Math.max(1, тело.clientHeight - черта.offsetHeight);
    доля += e.key === 'ArrowDown' ? 0.05 : -0.05;
    поставить();
    запомнить();
  });
  if (typeof window.addEventListener === 'function') window.addEventListener('resize', поставить);
}

function открытьКастомизацию() {
  let окно = document.getElementById('hud-custom-modal');
  if (!окно) {
    окно = document.createElement('div');
    окно.id = 'hud-custom-modal';
    окно.className = 'hud-custom-overlay';
    окно.innerHTML = `<div class="hud-custom-dialog" role="dialog" aria-modal="true" aria-labelledby="hud-custom-title">
        <header class="hud-custom-head">
          <b id="hud-custom-title">🎨 Кастомизация HUD</b>
          <span class="hud-custom-source"></span>
          <button type="button" class="hud-custom-linknav" aria-pressed="${settings .W0.customClickNav !== false}" aria-label="Клик ведёт к настройке" title="Нажмите на любую часть примера — откроется настройка, которая за неё отвечает">🎯<span> Клик ведёт к настройке</span></button>
          <button type="button" class="hud-custom-sample" aria-pressed="false" title="Показать большой пример со всеми блоками вместо HUD из чата">Пример</button>
          <button type="button" class="hud-custom-refresh" title="Взять свежий HUD из чата">↻</button>
          <button type="button" class="hud-custom-close" aria-label="Закрыть">✕</button>
        </header>
        <div class="hud-custom-body">
          <aside class="hud-custom-settings" aria-label="Настройки вида"><div class="hud-theme-panel active"></div></aside>
          <div class="hud-custom-split" role="separator" aria-orientation="horizontal" aria-label="Граница просмотра и настроек: тяните вверх или вниз" aria-valuemin="10" aria-valuemax="90" tabindex="0"></div>
          <section class="hud-custom-preview" aria-label="Просмотр HUD"><div class="hud-custom-preview-body mes_text"></div></section>
        </div>
      </div>`;
    document.body.appendChild(окно);


    (0,utils .Rs)(окно);
    подключитьГраницу(окно);

    подключитьВкладки(окно, основа, () => собратьПросмотр(окно));

    (0,block_pins_ui .F4)(окно, основа, () => собратьПросмотр(окно));





    окно.addEventListener('click', (e) => {
      const заголовок = e.target.closest && e.target.closest('summary');
      const d = заголовок && заголовок.parentElement;
      if (d && d.matches('.hud-custom-budget, .hud-custom-tabs')) d.__hudРукой = true;
    }, true);


    окно.addEventListener('toggle', (e) => {
      const d = e.target;
      if (d && d.open && d.querySelector && d.querySelector('.hud-scene-pieces[data-stale]')) (0,customize_links["заполнитьКартинки"])(окно);
    }, true);
    let картинкиПослеПоиска = 0;
    окно.addEventListener('input', (e) => {
      if (!e.target.matches || !e.target.matches('.hud-custom-search')) return;
      clearTimeout(картинкиПослеПоиска);
      картинкиПослеПоиска = setTimeout(() => { if (окно.querySelector('.hud-scene-pieces[data-stale]')) (0,customize_links["заполнитьКартинки"])(окно); }, 250);
    });
    окно.addEventListener('toggle', (e) => {
      const d = e.target;
      if (!d || !d.matches || !d.matches('.hud-custom-budget, .hud-custom-tabs')) return;
      const рукой = d.__hudРукой === true;
      d.__hudРукой = false;
      if (!d.open) return;
      if (!рукой && d.closest('.hud-custom-searching')) return;
      const тело = окно.querySelector('.hud-custom-budget-body');
      Promise.resolve(основа.посчитатьБюджет && основа.посчитатьБюджет()).then(итог => {
        if (!итог) return;
        if (тело) тело.innerHTML = основа.разметкаБюджета(итог);
        задатьЦены(итог);
        const сп = окно.querySelector('.hud-ct-list'); if (сп) сп.innerHTML = списокВкладок();
      }).catch(err => { if (тело) тело.textContent = 'Не посчиталось: ' + (err && err.message || err); });
    }, true);

    document.addEventListener('hud-theme-changed', (e) => { const сп = e.detail && e.detail.настройки && окно.querySelector('.hud-ct-list'); if (сп) сп.innerHTML = списокВкладок(); });


    let значкиЖдут = 0;
    const значкиПозже = () => { if (значкиЖдут) return; значкиЖдут = requestAnimationFrame(() => { значкиЖдут = 0; (0,customize_detail["обновитьЗначкиКонтраста"])(окно.querySelector('.hud-custom-settings')); }); };
    ['input', 'change', 'click'].forEach(тип => окно.addEventListener(тип, значкиПозже));
    const кНастройке = (e) => (0,customize_links["нажатиеВПримере"])(окно, e, () => { const панель = окно.querySelector('.hud-custom-settings .hud-theme-panel'); if (панель) (0,customize_detail["задатьОткрыто"])(панель, true); });


    window.addEventListener('click', (e) => { if (e.target?.closest?.('.hud-deep, .hud-wash, .hud-sv') && !e.target.closest('a, button, .hud-lore-btn') && окно.contains(e.target)) кНастройке(e); }, true);
    окно.addEventListener('click', (e) => {
      if (e.target === окно || e.target.closest('.hud-custom-close')) { закрытьКастомизацию(); return; }
      const режимСсылок = e.target.closest('.hud-custom-linknav');
      if (режимСсылок) { settings .W0.customClickNav = settings .W0.customClickNav === false; режимСсылок.setAttribute('aria-pressed', String(settings .W0.customClickNav)); основа.saveSettings(); return; }
      const кусок = e.target.closest('[data-piece]');
      if (кусок) { (0,customize_links["переключитьКартинку"])(кусок, () => { основа.applyThemeColors(); основа.saveSettings(); }); return; }
      if (e.target.closest('.hud-theme-preset')) setTimeout(() => (0,customize_links["заполнитьКартинки"])(окно), 500);
      кНастройке(e);
      const подробно = e.target.closest('.hud-detail-toggle');
      if (подробно) { (0,customize_detail["переключитьПодробно"])(подробно, основа.saveSettings); (0,customize_links["заполнитьКартинки"])(окно); return; }
      if (e.target.closest('.hud-custom-refresh')) собратьПросмотр(окно);
      const пример = e.target.closest('.hud-custom-sample');
      if (пример) {
        толькоПример = !толькоПример;
        пример.setAttribute('aria-pressed', String(толькоПример));
        пример.classList.toggle('is-on', толькоПример);
        собратьПросмотр(окно);
        return;
      }






      if (e.target.closest('.hud-custom-minimal-btn, .hud-custom-rich-btn, .hud-custom-default-btn, .hud-custom-auto-btn')) (0,events .pL)('', [...Object.keys(settings .au),
        ...[...окно.querySelectorAll('details[data-sec="views"] [data-key]')].map(п => п.dataset.key)]);
      const минимализм = !!e.target.closest('.hud-custom-minimal-btn');
      const ужеМинимально = Object.entries(settings .au).every(([к, v]) => settings .W0[к] === v);
      if (минимализм && (!settings .W0.minimalBackup || !ужеМинимально)) settings .W0.minimalBackup = Object.fromEntries(Object.keys(settings .au).map(к => [к, settings .W0[к]]));


      const заводские = Object.fromEntries(Object.keys(settings .au).map(к => [к, settings .L6[к]]).filter(([, v]) => v !== undefined));



      const видыБлоков = Object.fromEntries([
        ...views .vi.map(б => [б.ключ, settings .L6[б.ключ] ?? Object.keys(б.виды)[0]]),
        ...['underwearView', 'cycleView'].filter(к => settings .L6[к] !== undefined).map(к => [к, settings .L6[к]]),
      ]);
      const как_было = e.target.closest('.hud-custom-rich-btn')
        ? { ...заводские, pillColors: 'smart', pillIcons: 'on', pillStyle: 'fields', ...(settings .W0.minimalBackup || {}), ...видыБлоков } : null;
      if (как_было) delete settings .W0.minimalBackup;


      const поУмолчанию = e.target.closest('.hud-custom-default-btn') ? (() => {
        const ключи = new Set([...Object.keys(settings .au), ...Object.keys(видыБлоков),
          ...[...окно.querySelectorAll('details[data-sec="views"] [data-key]')].map(п => п.dataset.key)]);
        delete settings .W0.minimalBackup;

        return Object.fromEntries([...ключи].map(к => [к, видыБлоков[к] ?? settings .L6[к]]).filter(([, v]) => v !== undefined));
      })() : null;
      const набор = минимализм ? { ...settings .au }
        : поУмолчанию ? поУмолчанию
        : как_было ? как_было
        : e.target.closest('.hud-custom-auto-btn') ? { ...Object.fromEntries([...settings .w4, ...Object.values(settings .Oe)].map(к => [к, 'auto'])), avatarDeco: 'theme', headerOrnament: 'theme' } : null;
      if (набор) {
        Object.assign(settings .W0, набор);
        for (const [ключ, значение] of Object.entries(набор)) document.querySelectorAll(`[data-key="${ключ}"]`).forEach(поле => { if (поле.type === 'checkbox') поле.checked = значение === true || значение === 'on'; else поле.value = значение; });
        основа.saveSettings(); основа.applyThemeColors();
        основа.видыМенялись = true;
        собратьПросмотр(окно);
      }
    });




    окно.addEventListener('change', (e) => {
      const поле = e.target.closest && e.target.closest('.hud-userlook-input');
      if (!поле) return;
      (0,events .pL)('userLook', ['userLook']);
      settings .W0.userLook = { ...(settings .W0.userLook || {}), [поле.dataset.look]: поле.value };
      основа.saveSettings();
      основа.видыМенялись = true;
      собратьПросмотр(окно);
    });

    окно.addEventListener('change', (e) => {
      const поле = e.target.closest && e.target.closest('.hud-era-look-input');
      if (!поле) return;
      (0,events .pL)('', ['eraModern', 'eraMagic']);
      const ключ = поле.dataset.eraLook;
      const было = { ...(settings .W0.eraModern || {}) }, магией = { ...(settings .W0.eraMagic || {}) };
      if (поле.value === 'modern') было[ключ] = true; else delete было[ключ];
      if (поле.value === 'magic') магией[ключ] = true; else delete магией[ключ];
      settings .W0.eraModern = было;
      settings .W0.eraMagic = магией;

      (0,era .s3)();

      окно.querySelectorAll(`.hud-era-look-input[data-era-look="${поле.dataset.eraLook}"]`).forEach(с => { с.value = поле.value; });
      основа.saveSettings();
      основа.видыМенялись = true;
      собратьПросмотр(окно);
    });
    окно.addEventListener('change', (e) => {
      if (!e.target.closest('.hud-custom-rerender') && !НУЖНА_СБОРКА.has(e.target.dataset && e.target.dataset.key)) return;
      основа.видыМенялись = true;


      if (e.target.dataset.key === 'iconStyle' && e.target.value !== 'auto' && settings .W0.iconSet !== 'svg') {
        settings .W0.iconSet = 'svg';
        document.querySelectorAll('select[data-key="iconSet"]').forEach(п => { п.value = 'svg'; });
        основа.applyThemeColors(); основа.saveSettings();
      }
      собратьПросмотр(окно);

      if (e.target.dataset.key === 'customDetailMode') {
        const панель = окно.querySelector('.hud-custom-settings .hud-theme-panel');
        const прокрутка = панель.closest('.hud-custom-settings').scrollTop;
        панель.innerHTML = разметкаПанелиТемы();
        (0,customize_detail["разложитьПодробно"])(панель);
        (0,customize_detail["обновитьЗначкиКонтраста"])(панель);
        подключитьЛёгкостьОкна(панель);

        for (let d = панель.querySelector('[data-key="customDetailMode"]')?.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
        панель.closest('.hud-custom-settings').scrollTop = прокрутка;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.querySelector('.hud-rel-graph.is-expanded, .hud-modal-overlay, dialog[open]')) закрытьКастомизацию();
    });
    подключитьПримерЗаКраем(окно);
  }

  try { спрятатьЧатЗаКраем(); } catch (e) { убратьЧатЗаКраем(); console.warn('[HUD] чат под окном:', e); }
  окно.classList.add('is-open');
  document.documentElement.classList.add('hud-custom-open');

  if (окно.__hudГраница) requestAnimationFrame(окно.__hudГраница);


  const панель = окно.querySelector('.hud-custom-settings .hud-theme-panel');
  try {
    панель.innerHTML = разметкаПанелиТемы();

    (0,customize_detail["разложитьПодробно"])(панель);
    try { (0,customize_detail["обновитьЗначкиКонтраста"])(панель); } catch (e) { console.warn('[HUD] значки контраста:', e); }

    подключитьЛёгкостьОкна(панель);
  } catch (e) {
    console.error('[HUD] панель кастомизации:', e);
    панель.innerHTML = `<div class="hud-custom-error">Панель не собралась: ${(0,utils .ZD)(e && e.message || String(e))}</div>`;
  }
  try { собратьПросмотр(окно); } catch (e) {
    console.error('[HUD] просмотр кастомизации:', e);
    окно.querySelector('.hud-custom-preview-body').innerHTML = `<div class="hud-custom-error">Просмотр не собрался: ${(0,utils .ZD)(e && e.message || String(e))}</div>`;
  }
  окно.querySelector('.hud-custom-close').focus();
}




  }

};
