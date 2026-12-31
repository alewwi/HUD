/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "assistant-settings_js";
export const __webpack_esm_ids__ = ["assistant-settings_js"];
export const __webpack_esm_modules__ = {

  "./assistant-settings.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
  __webpack_require__.d(__webpack_exports__, {
    "вернуть": () => (  вернуть),
    "годное": () => (  годное),
    "дляМодели": () => (  дляМодели),
    "журнал": () => (  журнал),
    "изКастомизации": () => (  изКастомизации),
    "изПанели": () => (  изПанели),
    "каталог": () => (  каталог),
    "кудаГалку": () => (  кудаГалку),
    "подключить": () => (  подключить),
    "подходящие": () => (  подходящие),
    "поменять": () => (  поменять),
    "проНастройки": () => (  проНастройки),
    "разделы": () => (  разделы),
    "сейчас": () => (  сейчас),
    "словамиЗначение": () => (  словамиЗначение),
    "толькоЧат": () => (  толькоЧат),
    "точноПроНастройки": () => (  точноПроНастройки)
  });
  var _settings_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./settings.js");
  var _assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./assistant-trace.js");
  var _assistant_log_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./assistant-log.js");
  var _settings_friendly_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./settings-friendly.js");
  var _settings_deep_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("./settings-deep.js");
  var _i18n_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("./i18n.js");




















let с = null;

function подключить(связь) { с = связь; }

const ТОЛЬКО_ПОКАЗАТЬ = /profile|^hud-ask-|^hud-enable-assistant$|^hud-assistant-|^hud-language$|offload|strip|clean|clear|reset|import|export|backup|-file|lang-file|lorebooks|^hud-music-(?:prompt$|persona|card|search|free|enable)|^hud-cast-extra$|^hud-ava-|^hud-summary-cut$|^summary:|^chat:userChat(?:Images|Persona)/;
const панель = () => document.getElementById('hud-settings-wrapper');
const чисто = (s) => String(s || '').replace(/\s+/g, ' ').trim();

const ЛИШНЕЕ = 'select, input, textarea, button, small, .hud-set-hint, .hud-set-line, .hud-set-q, .hud-set-warn, [class*="fact"], [class*="why"], [class*="price"], [class*="dots"], [hidden]';
function подпись(узел) {
  if (!узел) return '';
  const к = узел.cloneNode(true);

  к.querySelectorAll('.hud-term').forEach(у => у.replaceWith(у.textContent));
  к.querySelectorAll(ЛИШНЕЕ).forEach(у => у.remove());
  return чисто(к.textContent).replace(/\s*\([^()]*\s\)/g, '').replace(/\s*[:：]\s*(?:шт|с|сек)?[^\p{L}\p{N}]*$/u, '');
}
function раздел(узел, граница) {
  const имена = [];
  for (let д = узел.closest('details'); д && д !== граница; д = д.parentElement?.closest('details')) {
    const шапка = д.querySelector(':scope > summary');
    const текст = шапка ? чисто([...шапка.childNodes].filter(n => n.nodeType === 3 || !/why|count|badge/.test(n.className || '')).map(n => n.textContent).join(' ')) : '';
    if (текст) имена.unshift(текст);
  }
  return имена;
}
const значение = (поле) => (поле.type === 'checkbox' ? (поле.checked ? 'on' : 'off') : String(поле.value));
const варианты = (поле) => [...поле.options].map(o => [o.value, чисто(o.textContent)]);
const ГАЛКА = () => [['on', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('включено')], ['off', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('выключено')]];




const ПО_МЕТКЕ = [['data-phone-app-key', 'app'], ['data-phone-ava-key', 'app'], ['data-uc-set', 'chat'], ['data-cue-rate', 'cue'], ['data-deep', 'field'], ['data-per-turn', 'num'], ['data-squeeze', 'short'], ['data-sum', 'summary'], ['data-hud-story-field', 'story']];


function когдаВидно(короб) {
  if (короб.matches('.hud-era-block')) return короб.dataset.era === 'medieval' ? 'shown only when the era is medieval' : 'shown only when the era is modern';
  if (короб.matches('.hud-era-magic, .hud-era-powers')) return 'shown only when the world has magic';
  if (/omega/.test(короб.id)) return 'shown only when the omegaverse is on';
  return 'hidden now: shown after the setting it belongs to is switched on';
}


const названияПолей = {
  'hud-ava-names': 'Аватарки · имя персонажа', 'hud-ava-replace': 'Аватарки · заменить и обрезать фото',
  'hud-ava-del': 'Аватарки · убрать фото', 'hud-tst-set-min': 'Ступени доверия · порог',
  'hud-tst-set-name': 'Ступени доверия · название', 'hud-tst-set-del': 'Ступени доверия · удалить',
  'hud-cst-prompt': 'Свой промпт', 'hud-cst-ed-on': 'Свои показатели · работает в этом чате', 'hud-chatlook-from': 'Скопировать оформление из чата',
  'hud-ask-lorebooks': 'Лорбуки ассистента', 'hud-music-lorebooks': 'Лорбуки для музыки',
  'hud-music-prompt': 'Промпт музыки', 'hud-lorebooks': 'Лорбуки для HUD',
  'hud-qs-profile': 'Профиль подключения HUD', 'hud-easy-read': 'Удобное чтение',
};
let следующийАдрес = 0;
function изПанели(корень, элементы) {
  const out = [];
  for (const поле of корень.querySelectorAll('input, select, textarea, button')) {
    const [метка, приставка] = ПО_МЕТКЕ.find(([м]) => поле.hasAttribute(м)) || ['', ''];

    if (поле.matches('#hud-set-search, .hud-set-q, .hud-term, .hud-shot, [type=hidden], [type=file]') || поле.closest('[data-search-results],.hud-set-explanation,.hud-sz')) continue;
    const адрес = поле.id || (метка ? приставка + ':' + поле.getAttribute(метка) : '');
    if (!адрес) поле.dataset.settingAddress ||= String(++следующийАдрес);
    const id = адрес || 'control:' + поле.dataset.settingAddress;
    элементы?.set(id, поле);
    const короб = поле.closest('[hidden]');
    const скрыто = короб ? когдаВидно(короб) : '';
    const дом = поле.closest('label, .hud-set-check') || поле;
    const путь = раздел(поле, корень);
    const ключ = [поле.id, ...поле.classList].find(k => Object.hasOwn(названияПолей, k));
    const описание = чисто(поле.getAttribute('aria-label') || поле.getAttribute('title'));
    const базовое = поле.tagName === 'BUTTON' ? (/[0-9a-zа-яё]/i.test(поле.textContent) ? чисто(поле.textContent) : описание.slice(0, 80) || чисто(поле.textContent)) : дом === поле ? описание.slice(0, 80) : подпись(дом);
    const ряд = поле.closest('.hud-tst-set-row, .hud-ava-row');
    const номер = ряд?.dataset.avaRole === 'char' ? ' · {{char}}' : ряд?.dataset.avaRole === 'user' ? ' · {{user}}' : ряд ? ' №' + (1 + Array.prototype.indexOf.call(ряд.parentElement.children, ряд)) : '';
    const имя = ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(названияПолей[ключ] || '') || базовое || описание || поле.placeholder || путь.at(-1) || id) + номер;
    const нельзя = /^hud-lore(Hidden|Char|User|First)$/.test(id) || скрыто || !адрес || !базовое || приставка === 'story' || поле.closest('.hud-set-top, [data-qs-row], .hud-fix') || ТОЛЬКО_ПОКАЗАТЬ.test(id);
    const тип = нельзя ? 'ссылка'
      : поле.type === 'checkbox' ? 'галка'
      : поле.tagName === 'SELECT' && !поле.multiple ? 'список'
      : поле.type === 'number' || поле.type === 'range' ? 'число' : 'ссылка';
    out.push({
      id, где: 'панель', тип, подпись: имя, раздел: путь, пояснение: чисто(дом.getAttribute('title') || поле.getAttribute('title')),
      селектор: поле.id ? '#' + CSS.escape(поле.id) : !метка ? '[data-setting-address="' + поле.dataset.settingAddress + '"]' : `[${метка}="${CSS.escape(поле.getAttribute(метка))}"]`,
      ...(скрыто ? { скрыто } : {}),
      ...(метка === 'data-squeeze' || метка === 'data-sum' ? { мелочь: true } : {}),
      варианты: тип === 'галка' ? ГАЛКА() : тип === 'список' ? варианты(поле) : [],
      ...(тип === 'число' ? { мин: число(поле.min), макс: число(поле.max) } : {}),
      сейчас: тип === 'ссылка' ? '' : значение(поле),
    });
  }
  return out;
}
const число = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));


function изКастомизации(html) {
  const лист = document.createElement('template');
  лист.innerHTML = html;
  const корень = лист.content;
  const out = [], были = new Set();
  const темы = [...корень.querySelectorAll('.hud-theme-preset[data-theme-preset]')].map(к => [к.dataset.themePreset, чисто([...к.childNodes].map(n => (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(чисто(n.textContent))).join(' '))]).filter(([id]) => id);
  if (темы.length) out.push({ id: 'look:themePreset', где: 'вид', ключ: 'themePreset', тип: 'тема', подпись: (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Готовая тема'), раздел: [(0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Кастомизация')], пояснение: (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Цвета, шрифты и украшения сразу'), варианты: темы, сейчас: String(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.themePreset || '') });
  for (const поле of корень.querySelectorAll('[data-key]')) {
    const ключ = поле.dataset.key;
    if (!ключ || были.has(ключ)) continue;
    const ряд = поле.closest('.hud-theme-row, .hud-role, label');
    const имя = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(подпись(ряд?.querySelector('label') || ряд?.querySelector('span') || ряд));
    const тип = !имя || поле.closest('[data-look-own]') ? 'ссылка' : поле.matches('select.hud-theme-select-input') ? 'список' : поле.matches('.hud-theme-range-input') ? 'число' : поле.matches('.hud-theme-color-input') ? 'цвет' : 'ссылка';
    были.add(ключ);
    out.push({
      id: 'look:' + ключ, где: 'вид', ключ, тип, подпись: имя || ключ, раздел: [(0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Кастомизация'), ...раздел(поле, null).map(р => (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(р))], пояснение: (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(чисто(ряд?.getAttribute('title'))),
      варианты: тип === 'список' ? варианты(поле).map(([v, п]) => [v, (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(п)]) : [],
      ...(тип === 'число' ? { мин: число(поле.min), макс: число(поле.max) } : {}),
      заводское: поле.value, сейчас: тип === 'ссылка' ? '' : String(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[ключ] ?? поле.value),
    });
  }


  const прочие = 'button:not([data-theme-preset]),input:not([type=file],[type=search]),select,textarea';
  for (const поле of корень.querySelectorAll(прочие)) {
    if (поле.dataset.key || поле.matches('.hud-custom-search')) continue;
    const attr = ['data-theme-act','data-look','data-auto-key','data-img-key','data-theme-pack','data-ct'].find(k => поле.hasAttribute(k));
    const класс = [...поле.classList].findLast(k => k.startsWith('hud-'));
    const tab = поле.closest('.hud-ct-row')?.dataset.id;
    const селектор = (tab ? '.hud-ct-row[data-id="' + CSS.escape(tab) + '"] ' : '') +
      (класс ? '.' + CSS.escape(класс) : поле.localName) +
      (attr ? '[' + attr + '="' + CSS.escape(поле.getAttribute(attr)) + '"]' : '');
    const индекс = [...корень.querySelectorAll(селектор)].indexOf(поле);
    const ключ = [tab, класс || поле.localName, attr, attr && поле.getAttribute(attr), индекс].filter(Boolean).join('-');
    const ряд = поле.closest('.hud-theme-row, .hud-pset-row, label');
    const имя = [подпись(ряд?.querySelector('label') || ряд), поле.getAttribute('aria-label') || поле.title || подпись(поле)].filter(Boolean).join(' · ');
    out.push({ id: 'look-action:' + ключ, где: 'вид', ключ, тип: 'ссылка', селектор, индекс,
      подпись: (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(имя || ключ), раздел: [(0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Кастомизация'), ...раздел(поле, null).map(р => (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(р))],
      пояснение: (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)(поле.title || ряд?.title || ''), варианты: поле.tagName === 'SELECT' ? варианты(поле) : [], сейчас: '' });
  }
  return out;
}


async function каталог() {
  const корень = панель();

  try { if (корень) { (0,_settings_deep_js__WEBPACK_IMPORTED_MODULE_4__["собратьДеревья"])(); await подождать(30); } } catch (e) { console.warn('[TavernOS HUD] ассистент: разделы настроек', e); }
  const out = корень ? изПанели(корень) : [];
  try { out.push(...изКастомизации(await с.разметкаВида())); } catch (e) { console.warn('[TavernOS HUD] ассистент: список Кастомизации', e); }
  return out;
}



const ТОЧНО = /аватарк|\bavatars?\b|(?:меня|менит|смен|помен|загруз|постав|выбра|измен|добав|обрез|где|как).{0,45}(?:аватар|портрет)|настрой|настроек|настрои(?:т|л)|кастомиз|шрифт|вкладк|анимац|токен|оформлен|интерфейс|\bsettings?\b|\btheme|\bfonts?\b/i;
const ПРО_НАСТРОЙКИ = /настрой|настроек|настрои|кастомиз|отключ|включ|убра|убер|скры(?:ть|й|вать)|спряч|спрят|показыва|показать|(?:^|\s)тем[аеуы](?:\s|$)|шрифт|цвет|размер|крупн|мелк|мельче|больше не|чтобы[^.?!]{0,20} не|оформлен|вкладк|блок|кнопк|анимац|не надо|не хочу|надоел|мешает|раздража|слишком|тормоз|дорог|токен|settings?\b|turn (?:it )?o(?:n|ff)|disable|enable|\bhide\b|\bshow\b|theme|font|colou?r|\bsize\b|stop |annoy|too (?:many|much|long|big|small)/i;

const точноПроНастройки = (вопрос) => ТОЧНО.test(String(вопрос || ''));

const проНастройки = (вопрос) => { const s = String(вопрос || ''); return (ПРО_НАСТРОЙКИ.test(s) || ТОЧНО.test(s)) && (!(0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .M_)(s) || ТОЧНО.test(s) || /отключ|выключ|включ|убра|убер|скры(?:ть|й)|спряч|спрят|disable|enable|turn (?:it )?o(?:n|ff)|\bhide\b/i.test(s)); };


function кудаГалку(вопрос) {
  const s = String(вопрос || '').toLowerCase();
  const выкл = /отключ|выключ|убра|убер|скры|спря|не надо|не хочу|надоел|мешает|раздража|больше не|чтобы[^.?!]{0,30} не|disable|turn off|switch off|hide|remove|stop|get rid/.test(s);
  const вкл = /(?:^|[^ыо])включ|верни|показыва|покажи|хочу|добав|enable|turn on|switch on|show|add/.test(s.replace(/не хочу/g, ''));
  return выкл === вкл ? null : выкл ? 'off' : 'on';
}



const ИНАЧЕ = [[/крупн|мелк|мельч|побольше|поменьше|bigger|smaller|larger/i, ' размер шрифт size font'], [/темне|светле|тёмн|темн(?:ый|ая|ое)|светл(?:ый|ая|ое)|darker|lighter/i, ' тема фон theme background'], [/тормоз|завис|лагает|медлен|slow|lag/i, ' тормозит облегчение lags']];
const ПРОСЬБА = /^(?:слишк|надое|раздр|больше|чтобы|наскол|stop$|too$|much$|many$|think|отключ|выключ|включ|убра|убер|настр|показ|сдела|помен|измен|хочу|можно|надо|нужно|блок|этот|скры|спря|пожал|turn|disab|enab|setti|chang|want|pleas|block|show|hide)/;


function подходящие(список, запрос, предел = 18, { строго = false } = {}) {
  const осн = (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .GT)(запрос + ИНАЧЕ.map(([р, слова]) => (р.test(запрос) ? слова : '')).join(''), ПРОСЬБА);
  const лечат = new Set((0,_settings_friendly_js__WEBPACK_IMPORTED_MODULE_3__  .Km)(запрос)?.ids || []);
  if (/аватар|портрет|avatar|portrait/i.test(запрос) && !/узк|переписк|мессендж|телефон/i.test(запрос)) лечат.add('hud-ava-add');
  if (/(?:^|[^а-яё])(?:тем[аеуы]|темой|стиль|оформлени[ея])(?![а-яё])|theme/i.test(запрос)) лечат.add('look:themePreset');
  const точно = чисто(запрос).toLowerCase();
  const тексты = список.map(н => ({ н, имя: (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .d0)(н.подпись), место: (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .d0)(н.раздел.join(' ')), прочее: (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .d0)(н.пояснение + ' ' + н.варианты.map(в => в[1]).join(' ')) }));
  const где = осн.map(о => тексты.map(х => ((0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .fv)(х.имя, о) ? 4 : (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .fv)(х.место, о) ? 2 : (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .fv)(х.прочее, о) ? 1 : 0)));

  if (строго && !лечат.size && !тексты.some((_, j) => где.some(ряд => ряд[j] === 4) && где.filter(ряд => ряд[j]).length >= (0,_assistant_trace_js__WEBPACK_IMPORTED_MODULE_1__  .C4)(осн.length))) return [];

  const вес = где.map(ряд => { const n = ряд.filter(Boolean).length; return n ? Math.log(1 + список.length / n) : 0; });
  return тексты.map(({ н }, j) => ({
    ...н,
    очки: (точно && [н.id, н.подпись].some(v => чисто(v).toLowerCase() === точно) ? 100 : 0) + осн.reduce((сумма, _, i) => сумма + вес[i] * где[i][j], 0) * (н.мелочь ? 0.5 : н.скрыто ? 0.8 : 1) + (лечат.has(н.id) ? 20 : 0),
  })).sort((а, б) => б.очки - а.очки).filter((н, _, все) => н.очки > 0 && н.очки >= все[0].очки * 0.2).slice(0, предел);
}


function разделы(список) {
  const дерево = new Map();
  for (const н of список) {
    const [а, б] = н.раздел;
    if (!а) continue;
    if (!дерево.has(а)) дерево.set(а, new Set());
    if (б) дерево.get(а).add(б);
  }
  return [...дерево].map(([а, б]) => `${а}${б.size ? ': ' + [...б].join(', ') : ''}`).join('\n');
}


function дляМодели(список) {
  return список.map(н => {
    const выбор = н.скрыто ? н.скрыто : н.тип === 'ссылка' ? 'only show' : н.тип === 'галка' ? 'on | off' : н.тип === 'число' ? `number${н.мин !== null ? ' from ' + н.мин : ''}${н.макс !== null ? ' to ' + н.макс : ''}` : н.тип === 'цвет' ? '#rrggbb'
      : н.варианты.slice(0, н.тип === 'тема' ? 200 : 40).map(([v, п]) => (v === п ? v : `${v} «${п}»`)).join(', ');
    return `${н.id} «${н.подпись}» (${н.раздел.join(' › ') || '—'})${н.тип === 'ссылка' ? '' : ': now ' + н.сейчас}; ${выбор}${н.пояснение ? ' — ' + н.пояснение.slice(0, 160) : ''}`;
  }).join('\n');
}



function числоИзСлов(s, макс) {
  const тысячи = s.match(/^[1-9]\d{0,2}(?:[\s.,'’_]\d{3})+(?![\d.,])/);
  if (тысячи) {
    const n = Number(тысячи[0].replace(/\D/g, ''));
    if (/\s/.test(тысячи[0]) || макс === null || n <= макс) return n;
  }
  const n = parseFloat(s.replace(',', '.'));
  return /^\d+(?:[.,]\d+)?\s*(?:k|к|тыс)(?!\p{L})/u.test(s) ? n * 1000 : n;
}

function годное(н, to) {
  if (to === null || to === undefined || н.тип === 'ссылка') return null;
  const s = чисто(to).toLowerCase();
  if (н.тип === 'галка') return /^(?:true|on|yes|1|вкл|включ\S*|да)$/.test(s) ? 'on' : /^(?:false|off|no|0|выкл|выключ\S*|нет)$/.test(s) ? 'off' : null;
  if (н.тип === 'цвет') return /^#[0-9a-f]{6}$/.test(s) ? s : null;
  if (н.тип === 'число') {
    const n = числоИзСлов(s, н.макс ?? null);
    if (!Number.isFinite(n)) return null;
    return String(Math.max(н.мин ?? -Infinity, Math.min(н.макс ?? Infinity, n)));
  }
  const вар = н.варианты.find(([v]) => v.toLowerCase() === s) || н.варианты.find(([, п]) => чисто(п).toLowerCase() === s)
    || (s === 'off' || s === 'on' ? н.варианты.find(([v]) => v === (s === 'on' ? 'true' : 'false')) : null);
  return вар ? вар[0] : null;
}

const словамиЗначение = (н, v) => н.варианты.find(([к]) => к === v)?.[1] || (v === '' && н.тип === 'тема' ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('обычная') : String(v));




const НЕ_СМОТРИМ = /^(?:assistant|chatLooks|eraByCharacter|lookCommon|savedAt|keyTimes|localOnly|bgImage$|banner\w+Img$|customTheme$|customThemeFile$|hudFirstRun)/;
function снимок() {
  const о = {};
  for (const к of Object.keys(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0)) {
    if (НЕ_СМОТРИМ.test(к)) continue;
    const s = JSON.stringify(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[к]);
    if (s !== undefined && s.length < 20000) о[к] = s;
  }
  return о;
}
function разница(до, после) {
  const о = {};
  for (const к of new Set([...Object.keys(до), ...Object.keys(после)])) if (до[к] !== после[к]) о[к] = [до[к] ?? null, после[к] ?? null];
  return о;
}
const подождать = (мс) => new Promise(r => setTimeout(r, мс));

function полеПанели(н) {
  if (!н.селектор) return null;
  const поле = панель()?.querySelector(н.селектор);
  if (поле || !ПО_МЕТКЕ.some(([м]) => н.селектор.startsWith('[' + м))) return поле || null;

  try { (0,_settings_deep_js__WEBPACK_IMPORTED_MODULE_4__["собратьДеревья"])(); } catch (_) { return null; }
  return панель()?.querySelector(н.селектор) || null;
}

function сейчас(н) {
  if (н.где === 'вид') return String(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[н.ключ] ?? н.заводское ?? '');
  const поле = полеПанели(н);
  return поле ? значение(поле) : null;
}

function поставитьВПанели(поле, v) {
  if (поле.type === 'checkbox') поле.checked = v === 'on'; else поле.value = v;
  поле.dispatchEvent(new Event('input', { bubbles: true }));
  поле.dispatchEvent(new Event('change', { bubbles: true }));
}

function поставитьВид(н, v) {
  const короб = document.createElement('div');
  короб.hidden = true;
  let поле;
  if (н.тип === 'тема') {
    поле = document.createElement('button');
    поле.type = 'button'; поле.className = 'hud-theme-preset'; поле.dataset.themePreset = v;
  } else if (н.тип === 'список') {
    поле = document.createElement('select');
    поле.className = 'hud-theme-select-input';
    поле.append(new Option(v, v));
  } else {
    поле = document.createElement('input');
    поле.type = н.тип === 'цвет' ? 'color' : 'range';
    поле.className = н.тип === 'цвет' ? 'hud-theme-color-input' : 'hud-theme-range-input';
    if (н.тип === 'число') { поле.min = String(н.мин ?? 0); поле.max = String(н.макс ?? 100); поле.step = 'any'; }
  }
  короб.append(поле);
  document.body.append(короб);
  try {
    if (н.тип === 'тема') поле.click();
    else {
      поле.dataset.key = н.ключ;
      поле.value = v;
      поле.dispatchEvent(new Event('input', { bubbles: true }));
      поле.dispatchEvent(new Event('change', { bubbles: true }));
    }
  } finally { короб.remove(); }
}


const толькоЧат = (н) => н.где === 'вид' && !!с.видЧата([н.ключ]);



const ВЫБОР_ЧАТА = new Set(['hud-chat-omega', 'hud-chat-men']);
const выборЧата = (н) => н.где === 'панель' && ВЫБОР_ЧАТА.has(н.id);


async function поменять(н, v) {
  if (н.тип === 'ссылка' || годное(н, v) === null) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Эту настройку ассистент не меняет.'));
  const было = сейчас(н);
  if (было === null) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Этой настройки сейчас нет на экране настроек.'));
  if (было === v) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Так уже стоит.'));
  const до = снимок();
  if (н.где === 'вид') поставитьВид(н, v); else поставитьВПанели(полеПанели(н), v);
  await подождать(90);
  const стало = сейчас(н);
  const ключи = разница(до, снимок());
  if (стало === было || (н.где === 'панель' && !Object.keys(ключи).length && !выборЧата(н))) {
    if (н.где === 'панель' && стало !== было) поставитьВПанели(полеПанели(н), было);
    throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('HUD не принял это значение: оно спорит с другой настройкой.'));
  }
  if (н.где === 'вид') с.применитьВид();
  с.сохранить();
  const чат = выборЧата(н) || !!с.видЧата(Object.keys(ключи));
  const запись = { вид: 'настройка', настройка: { id: н.id, где: н.где, тип: н.тип, ключ: н.ключ, селектор: н.селектор, заводское: н.заводское, мин: н.мин, макс: н.макс, подпись: н.подпись, раздел: н.раздел }, заголовок: н.подпись, было: словамиЗначение(н, было), стало: словамиЗначение(н, стало), значения: [было, стало], ключи };

  if (чат) { const з = (0,_assistant_log_js__WEBPACK_IMPORTED_MODULE_2__  .dw)(с.мета(), запись); с.сохранитьПамять(); return з; }
  const з = (0,_assistant_log_js__WEBPACK_IMPORTED_MODULE_2__  .Ox)(журнал(), запись);
  с.сохранить();
  return з;
}


function журнал() {
  if (!Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.assistantSettingsLog)) _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.assistantSettingsLog = [];
  return _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.assistantSettingsLog;
}

const изСтроки = (s) => (s === null || s === undefined ? undefined : JSON.parse(s));

async function вернуть(запись) {
  if (!запись || запись.откачено) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Это уже откачено.'));
  const н = запись.настройка, [было, стало] = запись.значения;
  const теперь = сейчас(н);
  if (теперь === null) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Этой настройки сейчас нет на экране настроек.'));
  if (теперь !== стало) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('Эту настройку с тех пор поменяли — откат затёр бы новое.'));
  if (н.где === 'панель') {
    поставитьВПанели(полеПанели(н), было);
    await подождать(90);
    if (сейчас(н) !== было) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_5__  .hC)('HUD не принял это значение: оно спорит с другой настройкой.'));
  }

  let пропущено = 0, прочее = 0;
  for (const [к, [до, после]] of Object.entries(запись.ключи || {})) {
    const есть = JSON.stringify(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[к]) ?? null;
    if (есть === до) continue;
    if (есть !== после) { пропущено++; continue; }
    const v = изСтроки(до);
    if (v === undefined) delete _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[к]; else _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[к] = v;
    прочее++;
  }
  if (н.где === 'вид' || прочее) с.применитьВид();
  if (н.где === 'панель' && прочее) с.обновитьПанель();
  запись.откачено = Date.now();
  с.сохранить();
  с.сохранитьПамять();
  return { пропущено };
}




  }

};
