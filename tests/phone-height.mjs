// hud-manager/tests/phone-height.mjs
//
// Телефон одной высоты: главный экран и каждое приложение — ровно экран
// аппарата, что длиннее — листается внутри. Высота — настройка «📱 Высота
// телефона» (на ПК и на узком экране отдельно), без неё 610 / 520 px.
// Без модели и браузера: node tests/phone-height.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
const файл = (п) => fs.readFileSync(ROOT + п, 'utf8');
let проб = 0, провалов = 0;
function проверить(что, ок) { проб++; if (!ок) { провалов++; console.log('✗ ' + что); } else console.log('✓ ' + что); }

const base = файл('css/base.css');
const float = файл('css/phone-float.css');
const правила = (css, селектор) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter(м => м[1].split(',').some(с => с.trim() === селектор)).map(м => м[2]);

// --- CSS: одна высота ---------------------------------------------------------
проверить('высота экрана — переменная --hud-ph, по умолчанию 610 на ПК',
  правила(base, '.hud-phone-emulator').some(т => /--hud-ph:\s*var\(--hud-phone-h,\s*610px\)/.test(т))
  && правила(base, '.hud-phone-unlocked').some(т => /(^|;|\s)height:\s*var\(--hud-ph/.test(т)));
проверить('на узком экране своя переменная, по умолчанию 520 (и в копии для узкой карточки)',
  (base.match(/\.hud-phone-emulator \{ --hud-ph: var\(--hud-phone-h-narrow, 520px\); --hud-ph-mode: narrow; \}/g) || []).length === 2);
проверить('корпус учитывает рамку: закрытый и открытый телефон одной высоты',
  /min-height:\s*calc\(var\(--hud-ph, 610px\) \+ 2 \* var\(--hud-phone-frame-w, 9px\)\)/.test(base));
проверить('прежних жёстких 560px у экранов нет',
  !/\.hud-phone-lockscreen,\.hud-phone-unlocked \{ min-height:560px; \}/.test(base) && !/\.hud-phone-emulator \{ min-height:560px; \}/.test(base));
const дом = правила(base, '.hud-phone-unlocked > .hud-phone-home-wrap > .hud-phone-home-screen').join(';');
проверить('главный экран не растягивает телефон, а листается внутри',
  /height:100%/.test(дом) && /min-height:0/.test(дом) && /overflow-y:auto/.test(дом) && /flex:1 1 auto/.test(дом));
проверить('у главного экрана нет полосы прокрутки, как у настоящего',
  /scrollbar-width:none/.test(дом) && base.includes('.hud-phone-unlocked > .hud-phone-home-wrap > .hud-phone-home-screen::-webkit-scrollbar { width:0; height:0; }'));
проверить('приложения — поверх главного экрана во всю его высоту, длинное листается',
  правила(base, '.hud-phone-app-view').some(т => /position:absolute/.test(т) && /inset:0/.test(т) && /overflow:auto/.test(т)));

const скины = файл('css/phone-skins.css');
const низкий = (скины.match(/@container hud-lock \(max-height: 470px\) \{([\s\S]*?)\n\}/) || [])[1] || '';
проверить('низкий телефон: экран блокировки ужимает отступы (часы, стрелки, дела, уведомления, «смахните»)',
  ['.hud-phone-lock-time { margin-top: 3cqh; }', '[data-hud-phone-clock="analog"] .hud-phone-lock-analog', '.hud-phone-lock-next { margin-top: 6px; }',
    '.hud-phone-lock-notifications { margin-top: 10px; }', '.hud-phone-lock-swipe { padding: 8px 0 2px; gap: 5px; }'].every(с => низкий.includes(с)));

// --- Плавающий телефон ----------------------------------------------------------
проверить('плавающий: высота — по окну (экран = --hud-pf-ph без двух рамок), настройка его не трогает',
  float.includes('.hud-pf .hud-pf-mes .hud-phone-emulator { --hud-ph: calc(var(--hud-pf-ph) - 2 * var(--hud-phone-frame-w, 9px)); --hud-ph-mode: float; }'));
// Раньше весь аппарат получал min-height экрана (--hud-pf-ph), а экран — тоже
// --hud-pf-ph: заблокированный телефон был на две рамки ниже открытого, и
// открытый вылезал за окно — окно приходилось листать.
проверить('плавающий: аппарату не задают высоту экрана — заблокированный и открытый одной высоты, окно не листается',
  !/\.hud-pf \.hud-pf-mes \.hud-phone-emulator\s*[,{][^}]*min-height/.test(float)
  && float.includes('.hud-pf .hud-pf-mes .hud-phone-unlocked { min-height: var(--hud-ph) !important; }'));
проверить('плавающий: у главного экрана нет !important-высоты, иначе он обрезался бы без прокрутки',
  !/\.hud-pf \.hud-pf-mes \.hud-phone-home-screen \{[^}]*min-height[^}]*!important/.test(float));
проверить('плавающий: обёртку экрана с приложением больше не урезают (приложение = главный экран)',
  !/home-wrap \{ max-height: calc\(var\(--hud-pf-ph\) - 54px\); \}/.test(float));

// --- Страницы главного экрана -------------------------------------------------
const правка = файл('render/phone-home-edit.js');
const высотаСтр = правка.slice(правка.indexOf('function высотаСтраницы'), правка.indexOf('function местоСтраницы'));
проверить('страница в аппарате — ровно его экран, а не ширина × 1.9',
  /if \(вАппарате\(экран\)\) return экран\.clientHeight;/.test(высотаСтр)
  && высотаСтр.indexOf('вАппарате') < высотаСтр.indexOf('1.9'));
проверить('в аппарате экрану не ставится своя min-height (она перебила бы одну высоту)',
  /if \(!вАппарате\(экран\) && высота > /.test(правка));
проверить('точки страниц целиком над нижним отступом: экран не листается на пару пикселей',
  /вАппарате\(экран\) \? \(parseFloat\(ст\.paddingBottom\) \|\| 0\) \+ 35/.test(правка));

// --- Настройка ------------------------------------------------------------------
const { defaultSettings } = await import('../settings.js').catch(() => ({}));
const ст = файл('settings.js');
проверить('по умолчанию высота стандартная (0) на ПК и на узком экране',
  defaultSettings ? defaultSettings.phoneHeight === 0 && defaultSettings.phoneHeightNarrow === 0 : /phoneHeight: 0, phoneHeightNarrow: 0,/.test(ст));
const ui = файл('settings-ui.js');
проверить('в настройках два поля рядом с высотой вкладок',
  ui.indexOf("число('hud-phone-height', 0, 1200") > ui.indexOf("число('hud-tab-max-height'")
  && ui.includes("число('hud-phone-height-narrow', 0, 1200"));
проверить('поле принимает 0 или 360…1200 px',
  /\['hud-phone-height', 'phoneHeight'\], \['hud-phone-height-narrow', 'phoneHeightNarrow'\]/.test(ui)
  && /v = Math\.max\(360, Math\.min\(1200, v\)\); settings\[ключ\] = v;/.test(ui));
проверить('поля — в «тонкой настройке», как соседние высоты',
  /'hud-tab-max-height', 'hud-phone-height', 'hud-phone-height-narrow',/.test(файл('settings-easy.js')));

// Правила на самих телефонах (card-heights.js через render/phone-settings.js, им пользуется и applyThemeColors):
// 0 — переменной нет, малое — 360, большое — 1200; true — что-то поменялось.
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: { append(л) { л.isConnected = true; } }, addEventListener() {} };
// Лист стилей понарошку: по правилу на каждую высоту.
const карта = () => ({ м: new Map(), setProperty(к, з) { this.м.set(к, з); }, removeProperty(к) { this.м.delete(к); }, getPropertyValue(к) { return this.м.get(к) || ''; } });
const создать = globalThis.document.createElement;
globalThis.document.createElement = (т) => (т === 'style' ? { sheet: { cssRules: [карта(), карта(), карта(), карта()].map(style => ({ style })) } } : создать(т));
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const версия = JSON.parse(файл('manifest.json')).version;
const пс = await import('file:///' + ROOT + 'render/phone-settings.js?v=' + версия);
const { высотаСейчас } = await import('file:///' + ROOT + 'card-heights.js?v=' + версия);
проверить('0 — переменных нет, «ничего не поменялось»',
  пс.применитьВысотуТелефона({ phoneHeight: 0, phoneHeightNarrow: 0 }) === false && !высотаСейчас('--hud-phone-h') && !высотаСейчас('--hud-phone-h-narrow'));
проверить('заданная — на телефонах; слишком малая поднята до 360',
  пс.применитьВысотуТелефона({ phoneHeight: 700, phoneHeightNarrow: 100 }) === true
  && высотаСейчас('--hud-phone-h') === '700px' && высотаСейчас('--hud-phone-h-narrow') === '360px');
проверить('то же ещё раз — «ничего не поменялось»', пс.применитьВысотуТелефона({ phoneHeight: 700, phoneHeightNarrow: 100 }) === false);
пс.применитьВысотуТелефона({ phoneHeight: 5000, phoneHeightNarrow: 0 });
проверить('слишком большая — 1200, обнулённая — переменная снята',
  высотаСейчас('--hud-phone-h') === '1200px' && !высотаСейчас('--hud-phone-h-narrow'));
проверить('мусор вместо числа — стандартная',
  [undefined, null, '', 'abc', -5, NaN, '0'].every(x => пс.высотаИз(x) === 0) && пс.высотаИз('480') === 480 && пс.высотаИз(480.7) === 480);
проверить('ключи и стандарты те же, что в панели и в CSS',
  пс.ВЫСОТА_ТЕЛЕФОНА.pc.ключ === 'phoneHeight' && пс.ВЫСОТА_ТЕЛЕФОНА.pc.стандарт === 610 && пс.ВЫСОТА_ТЕЛЕФОНА.pc.поле === 'hud-phone-height'
  && пс.ВЫСОТА_ТЕЛЕФОНА.narrow.ключ === 'phoneHeightNarrow' && пс.ВЫСОТА_ТЕЛЕФОНА.narrow.стандарт === 520 && пс.ВЫСОТА_ТЕЛЕФОНА.narrow.имя === '--hud-phone-h-narrow');
const idx = файл('index.js');
проверить('applyThemeColors ставит переменные этой функцией и перекладывает страницы только при смене',
  /применитьВысотуТелефона\(\);/.test(idx) && /if \(высоты !== прошлыеВысотыТелефона\) \{ прошлыеВысотыТелефона = высоты; отразитьВысоту\(\); setTimeout\(страницыВидимых, 0\); \}/.test(idx));

// «Настройки» телефона: та же высота в разделе «Аппарат».
const psSrc = файл('render/phone-settings.js');
проверить('«Аппарат» в телефоне показывает высоту экрана', /\+ высотаРазметка\(корпус\);/.test(psSrc));
const разметка = пс.разметкаНастроек(null);
проверить('без корпуса — ползунок ПК от 360, на стандартных 610 и кнопка «Стандартная» погашена',
  /data-pset-height="pc" min="360" max="1000" step="10" value="610"/.test(разметка) && /data-pset-height-reset="pc" disabled/.test(разметка));
const { settings } = await import('file:///' + ROOT + 'settings.js?v=' + версия);
settings.phoneHeight = 1100;
const разметка2 = пс.разметкаНастроек(null);
проверить('своя высота выше конца ползунка — ползунок раздвигается, сброс доступен',
  /data-pset-height="pc" min="360" max="1100" step="10" value="1100"/.test(разметка2) && /data-pset-height-reset="pc">/.test(разметка2));
settings.phoneHeight = 0;
{
  const { следитьЗаЭкраномТелефона } = await import('file:///' + ROOT + 'render/phone-home-edit.js?v=' + версия);
  const вызовы = [], цели = new Set();
  globalThis.ResizeObserver = class {
    constructor(fn) { вызовы.push(fn); }
    observe(el) { цели.add(el); }
    unobserve(el) { цели.delete(el); }
  };
  let замеры = 0, приложение = null;
  const аппарат = { querySelector: () => приложение };
  const экран = { isConnected: true, clientWidth: 0, clientHeight: 466,
    closest: s => s === '.hud-phone-unlocked' ? аппарат : null,
    getClientRects: () => [{}], querySelectorAll() { замеры++; return []; } };
  const карта = { querySelectorAll: () => [экран] };
  следитьЗаЭкраномТелефона(карта);
  следитьЗаЭкраномТелефона(карта);
  вызовы[0]();
  проверить('скрытый экран ждёт размера и наблюдается один раз', вызовы.length === 1 && цели.has(экран) && !замеры);
  экран.clientWidth = 227;
  вызовы[0]();
  проверить('разблокировка запускает раскладку без касания', замеры === 1);
  приложение = {};
  экран.clientWidth = 300;
  вызовы[0]();
  проверить('при изменении ширины в приложении ждём возврата домой', замеры === 1 && цели.has(приложение));
  приложение = null;
  вызовы[0]();
  проверить('возврат домой запускает расчёт и снимает наблюдение с приложения', замеры === 2 && цели.size === 1);
  delete globalThis.ResizeObserver;
}
проверить('ползунок пишет на отпускании, а тянется вживую; «Стандартная» снимает переменную сама',
  /if \(цель\.dataset\.psetHeight\) \{ записатьВысоту\(цель, false\); return true; \}/.test(psSrc)
  && /if \(цель\.dataset\.psetHeight\) \{ записатьВысоту\(цель, true\); return true; \}/.test(psSrc)
  && /function высотаЗаписана\(\) \{\r?\n  применитьВысотуТелефона\(\);/.test(psSrc));
проверить('режим высоты берётся из метки в стилях; в руке и у кнопочного — пояснение, без ползунка',
  /getPropertyValue\('--hud-ph-mode'\)/.test(psSrc) && /р === 'float'\) return '<p class="hud-pset-hint">/.test(psSrc) && /р === 'keypad'\) return '<p class="hud-pset-hint">/.test(psSrc)
  && /--hud-ph-mode: pc;/.test(base));

// --- Перевод ---------------------------------------------------------------------
const en = файл('i18n-en.js');
проверить('подписи и подсказки переведены на английский',
  ['Высота телефона на ПК (0 — стандартная)', 'Высота телефона на узком экране (0 — стандартная)', 'То же для телефона и узкой карточки HUD. 0 — стандартная: 520 px']
    .every(к => en.includes(`"${к}":`)));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
