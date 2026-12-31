/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "customize-detail_js";
export const __webpack_esm_ids__ = ["customize-detail_js"];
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




  }

};
