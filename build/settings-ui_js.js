/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "settings-ui_js";
export const __webpack_esm_ids__ = ["settings-ui_js"];
export const __webpack_esm_modules__ = {

  "./hud-backup.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
  __webpack_require__.d(__webpack_exports__, {
    "МЕТКА": () => (  МЕТКА),
    "вернутьВсё": () => (  вернутьВсё),
    "вернутьНастройки": () => (  вернутьНастройки),
    "записиИстории": () => (  записиИстории),
    "подключить": () => (  подключить),
    "позже": () => (  позже),
    "сверить": () => (  сверить),
    "слить": () => (  слить),
    "сложить": () => (  сложить),
    "собрать": () => (  собрать),
    "стеретьЗаписиИстории": () => (  стеретьЗаписиИстории),
    "убрать": () => (  убрать)
  });
  var _assistant_log_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./assistant-log.js");
  var _chat_shift_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./chat-shift.js");
  var _chat_copy_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./chat-copy.js");


















const ПОЗЖЕ_МС = 4000, СНОВА_МС = 15000, ПОПЫТОК = 5;
const МЕТКА = 'tavernosHudCopy';
const ВИД_ЧАТА = 'tavernOS_hud_look';
const КЛЮЧ_СТАТОВ = 'tavernosHudStats';
const НЕ_НАШИ = new Set([_assistant_log_js__WEBPACK_IMPORTED_MODULE_0__  .ph, _chat_shift_js__WEBPACK_IMPORTED_MODULE_1__["КЛЮЧ_ПОДПИСИ"], МЕТКА]);
const НАСТРОЙКИ = new Set(['hud_phone_look', 'hud_phone_wall', 'hud_phone_chat_bg', 'hud_phone_music', 'hud_age_choice', 'tavernosHudGender', 'tavernosHudPins', 'tavernosPhotoEdits',
  'tavernosHudEdits', 'tavernosHudFamily', 'tavernosHudArms', 'tavernosHudPlaces', 'tavernosHudHeights', КЛЮЧ_СТАТОВ]);

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const клон = (v) => JSON.parse(JSON.stringify(v));
const строка = (v) => JSON.stringify(v) ?? '';
const пусто = (v) => v === undefined || v === null || v === '' || (typeof v === 'object' && !Object.keys(v).length);


function собрать(мета) {
  const о = {};
  for (const к of Object.keys(мета || {})) if (/^(?:tavernos|hud_)/i.test(к) && !НЕ_НАШИ.has(к) && !пусто(мета[к])) о[к] = мета[к];
  return о;
}


const КАРТИНКИ_ЧАТА = new Set(['tavernosMessagePhotos', 'tavernosPhotoAlbum', 'tavernosPhotoPrev']);
const записиИстории = (мета) => Object.keys(собрать(мета)).filter(к => к !== ВИД_ЧАТА && к !== КЛЮЧ_СТАТОВ && !КАРТИНКИ_ЧАТА.has(к));

function стеретьЗаписиИстории(мета) {
  const ключи = записиИстории(мета);
  for (const к of ключи) delete мета[к];
  if (ключи.length) delete мета[МЕТКА];
  return ключи.length;
}


function слить(главная, вторая) {
  if (пусто(главная)) return вторая;
  if (!объект(главная) || !объект(вторая)) return главная;
  const о = { ...главная };
  for (const к of Object.keys(вторая)) о[к] = к in главная ? слить(главная[к], вторая[к]) : вторая[к];
  return о;
}
const свежийВид = (а, б) => ((Number(б?.at) || 0) > (Number(а?.at) || 0) ? б : а);


function вернутьВсё(мета, копия, чат) {
  const сейчас = клон(собрать(мета)), ключи = копия.ключи;
  const { годны, сдвиг } = (0,_chat_shift_js__WEBPACK_IMPORTED_MODULE_1__["сдвигПоОтпечаткам"])(копия.чат, чат);
  const берём = Object.keys(ключи).filter(к => !НЕ_НАШИ.has(к) && (годны || НАСТРОЙКИ.has(к) || к === ВИД_ЧАТА));
  for (const к of берём) мета[к] = клон(ключи[к]);


  if (сдвиг) {
    const новые = Object.keys(сейчас).filter(к => !берём.includes(к)).map(к => [к, мета[к]]);
    for (const [к] of новые) delete мета[к];
    (0,_chat_shift_js__WEBPACK_IMPORTED_MODULE_1__["применитьСдвиг"])(сдвиг);
    for (const [к, v] of новые) мета[к] = v;
  }
  for (const к of берём) if (к in сейчас) мета[к] = к === ВИД_ЧАТА ? свежийВид(мета[к], сейчас[к]) : слить(мета[к], сейчас[к]);
  return берём.filter(к => строка(мета[к]) !== строка(сейчас[к]));
}

function вернутьНастройки(мета, копия) {
  const изменились = [];
  for (const к of НАСТРОЙКИ) {
    const в = копия.ключи[к];
    if (строка(пусто(мета[к]) ? null : мета[к]) === строка(пусто(в) ? null : в)) continue;
    if (пусто(в)) delete мета[к]; else мета[к] = клон(в);
    изменились.push(к);
  }
  return изменились;
}

function сложить(новая, копия, было) {
  const ключи = { ...новая.ключи };
  for (const к of НАСТРОЙКИ) {
    if (строка(ключи[к]) !== (было[к] ?? '')) continue;
    if (к in копия.ключи) ключи[к] = копия.ключи[к]; else delete ключи[к];
  }

  const впереди = Array.isArray(копия.чат) && копия.чат.length > новая.чат.length && новая.чат.every((о, i) => о === копия.чат[i]);
  if (!впереди) return { ...новая, ключи };
  const итог = { ...копия.ключи };
  for (const к of НАСТРОЙКИ) if (к in ключи) итог[к] = ключи[к]; else delete итог[к];
  return { чат: копия.чат, ключи: итог };
}



let с = null;
let файлы = null;
let таймер = 0, неудач = 0;
const знаем = new WeakMap();


async function сверить() {
  const ctx = с?.контекст(), к = (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_2__  .aU)(ctx);
  if (!к || !ctx.chat?.length || !объект(ctx.chatMetadata)) return 0;
  файлы.вернулся(к);
  const всё = строка(собрать(ctx.chatMetadata)) + ctx.chat.length;
  if (знаем.get(ctx.chatMetadata)?.всё === всё && ctx.chatMetadata[МЕТКА]) return 0;
  return файлы.поОчереди(к, async () => {
    const копия0 = await файлы.прочитать(к), свежая = объект(копия0?.ключи) ? копия0 : null;

    const сейчас = с.контекст(), мета = сейчас?.chatMetadata;
    if (файлы.ушёл(к) || (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_2__  .aU)(сейчас) !== к || !сейчас.chat?.length || !объект(мета)) return 0;

    const прежняя = объект(свежая?.прежняя?.ключи) ? свежая.прежняя : null;
    const крохи = (список) => Array.isArray(список) && список.length >= 6 && сейчас.chat.length * 3 <= список.length;
    const вернулсяПрежний = !!прежняя && !крохи(прежняя.чат) && (0,_chat_shift_js__WEBPACK_IMPORTED_MODULE_1__["сдвигПоОтпечаткам"])(прежняя.чат, сейчас.chat).годны;
    const копия = вернулсяПрежний ? { ...прежняя, n: свежая.n } : свежая;
    const стёрт = !!копия && !вернулсяПрежний && крохи(копия.чат);
    const метка = Number(мета[МЕТКА]?.n) || 0, номер = Number(копия?.n) || 0, з = знаем.get(мета);
    let вернулись = [];
    if (копия && !метка) вернулись = вернутьВсё(мета, копия, сейчас.chat);
    else if (копия && !з && метка < номер) вернулись = вернутьНастройки(мета, копия);
    const отстали = !!копия && !!з && метка < номер;

    const ключи = клон(собрать(мета)), было = Object.fromEntries(Object.entries(ключи).map(([и, v]) => [и, строка(v)]));
    if (!копия && !Object.keys(ключи).length) return 0;
    let новая = { ключи, чат: (0,_chat_shift_js__WEBPACK_IMPORTED_MODULE_1__["отпечатки"])(сейчас.chat) };
    if (отстали) новая = сложить(новая, копия, з.было);
    const запас = стёрт ? { ключи: копия.ключи, чат: копия.чат } : вернулсяПрежний ? null : прежняя;
    if (запас) новая.прежняя = запас;
    const помним = { было, всё: строка(собрать(мета)) + сейчас.chat.length };
    const тоЖе = копия && !вернулсяПрежний && строка(новая.прежняя) === строка(копия.прежняя) && строка(новая.ключи) === строка(копия.ключи) && строка(новая.чат) === строка(копия.чат);
    if (вернулись.length) {
      (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_2__  .HD)(к, с.контекст, с.идётОтвет);
      try { с.вернулись(вернулись); } catch (e) { console.warn('[TavernOS HUD] записи вернулись, карточки не обновились', e); }
    }
    const n = тоЖе ? номер : Math.max(номер, метка) + 1;
    if (!тоЖе) await файлы.положить(к, { n, ...новая });
    знаем.set(мета, помним);



    if (!отстали) мета[МЕТКА] = { n };
    return вернулись.length;
  });
}


function позже(через = ПОЗЖЕ_МС) {
  clearTimeout(таймер);
  таймер = setTimeout(() => {

    if (с.идётОтвет()) { позже(); return; }
    сверить().then(() => { неудач = 0; }, e => {
      console.debug('[TavernOS HUD] запасная копия записей', e);
      if (++неудач < ПОПЫТОК) позже(СНОВА_МС * неудач);
    });
  }, через);
}


const убрать = () => (файлы ? файлы.убрать() : Promise.resolve());


function подключить(связь) {
  if (с) return;
  с = связь;
  файлы = (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_2__  .Fg)({
    приставка: 'hud-chat-save', контекст: с.контекст,
    ждёт: () => false, забыть: () => {},
    сложить: (новая, старая) => новая || старая,
  });
  файлы.следить(() => сверить().catch(e => { позже(СНОВА_МС); throw e; }));
  const ctx = с.контекст(), et = ctx?.eventTypes || ctx?.event_types || {};
  for (const имя of ['MESSAGE_RECEIVED', 'MESSAGE_SENT', 'GENERATION_ENDED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'MESSAGE_SWIPE_DELETED']) {
    try { if (et[имя]) ctx.eventSource.on(et[имя], () => позже()); } catch (_) {   }
  }

  if (typeof document === 'undefined') return;
  for (const имя of ['click', 'change']) document.addEventListener(имя, () => позже(), { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') позже(0); });
}




  },

  "./settings-file.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    le: () => (  разобратьФайл),
    rZ: () => (  служебныйКлюч),
    ri: () => (  применитьНастройки),
    zm: () => (  собратьФайл)
  });







const МЕТКА_ФАЙЛА = 'tavernos-hud-settings';









const СЛУЖЕБНЫЕ = new Set(['savedAt', 'localOnly', 'keyTimes', 'hudFirstRun', 'noFx', 'assistantSettingsLog', 'assistantPromptLog', 'assistantMemory', 'chatLooks', 'chatLooksGone', 'eraByCharacter']);
const служебныйКлюч = (к) => СЛУЖЕБНЫЕ.has(к);
const ЗАПРЕТНЫЕ = new Set(['__proto__', 'prototype', 'constructor']);


const МЕСТНЫЕ_КЛЮЧИ = ['hud-custom-split', 'hud-scene-compact', 'hud_archive_widgets'];




const СЕКРЕТНОЕ_ИМЯ = /api[_-]?key|secret[_-]?key|password|passwd|credential|cookie|bearer|token$/i;
const СЕКРЕТНОЕ_ЗНАЧЕНИЕ = [
  /\bsk-[A-Za-z0-9_-]{16,}/,
  /\bAIza[0-9A-Za-z_-]{30,}/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bhf_[A-Za-z0-9]{20,}/,
  /\bbearer\s+[A-Za-z0-9._~+/-]{16,}/i,
  /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]+/,
  /[?&](?:api[_-]?key|key|token|auth|access_token)=[^&\s"']{8,}/i,
  /\/\/[^/\s:@]+:[^/\s@]+@/,
];
const секретноеИмя = (имя) => СЕКРЕТНОЕ_ИМЯ.test(String(имя));

const секретноеЗначение = (значение) => typeof значение === 'string' && !значение.startsWith('data:') && СЕКРЕТНОЕ_ЗНАЧЕНИЕ.some(re => re.test(значение));


function вычистить(значение, путь, убрано) {
  if (Array.isArray(значение)) {
    return значение.map((х, i) => вычистить(х, `${путь}[${i}]`, убрано)).filter(х => х !== undefined);
  }
  if (значение && typeof значение === 'object') {
    const итог = {};
    for (const [к, х] of Object.entries(значение)) {
      const где = путь ? `${путь}.${к}` : к;

      const именаЧатов = /^(?:chatLooks|chatLooksGone|themeEdits)(?:\.|$)/.test(путь);
      if (ЗАПРЕТНЫЕ.has(к) || плохойАдрес(к, х) || (!именаЧатов && секретноеИмя(к) && х !== '' && х !== null)) { убрано.push(где); continue; }
      const чистое = вычистить(х, где, убрано);
      if (чистое !== undefined) итог[к] = чистое;
    }
    return итог;
  }
  if (секретноеЗначение(значение)) { убрано.push(путь); return undefined; }
  return значение;
}

const копия = (значение) => JSON.parse(JSON.stringify(значение));


const ПОЛЕ_КАРТИНКИ = /^(?:img|bgImage|avatar(?:User|Char)Img|banner\w*Img)$/;
const плохойАдрес = (к, х) => ПОЛЕ_КАРТИНКИ.test(к) && typeof х === 'string' && х !== '' && (/["<>]/.test(х.trim()) || (/^[a-z][a-z0-9+.-]*:/i.test(х.trim()) && !/^(?:data:image\/|https?:\/\/)/i.test(х.trim())));
const вид = (значение) => Array.isArray(значение) ? 'array' : значение && typeof значение === 'object' ? 'object' : 'value';

function собратьФайл(настройки, версия = '', { хранилище = null, дата = new Date() } = {}) {
  const убрано = [];
  const чистые = вычистить(копия(настройки), '', убрано);
  СЛУЖЕБНЫЕ.forEach(к => { delete чистые[к]; });
  const местные = {};
  for (const к of МЕСТНЫЕ_КЛЮЧИ) {
    try {
      const з = хранилище && хранилище.getItem(к);
      if (typeof з === 'string') местные[к] = з;
    } catch (_) {   }
  }
  return { format: МЕТКА_ФАЙЛА, version: String(версия || ''), exportedAt: дата.toISOString(), settings: чистые, local: местные, removed: убрано };
}





function разобратьФайл(текст, образец = {}) {
  let файл;
  try { файл = JSON.parse(String(текст).replace(/^﻿/, '')); } catch (_) { return null; }
  if (!файл || вид(файл) !== 'object' || файл.format !== МЕТКА_ФАЙЛА || вид(файл.settings) !== 'object') return null;
  const настройки = {};
  const убрано = [];
  const чистые = вычистить(файл.settings, '', убрано);
  let пропущено = убрано.length;
  for (const [к, сырое] of Object.entries(чистые)) {
    if (СЛУЖЕБНЫЕ.has(к)) continue;

    const з = typeof образец[к] === 'number' && typeof сырое === 'string' && /^-?\d+(?:\.\d+)?$/.test(сырое) ? Number(сырое) : сырое;




    const о = образец[к];
    const неТо = к in образец && (о === null
      ? з !== null && вид(з) === 'value'
      : вид(о) !== вид(з) || (вид(о) === 'value' && typeof о !== typeof з));
    if (неТо) { пропущено++; continue; }
    настройки[к] = з;
  }
  const местные = {};
  if (вид(файл.local) === 'object') for (const к of МЕСТНЫЕ_КЛЮЧИ) if (typeof файл.local[к] === 'string') местные[к] = файл.local[к];
  return { настройки, местные, пропущено, версия: String(файл.version || ''), дата: String(файл.exportedAt || '') };
}


function применитьНастройки(настройки, разбор, образец = {}) {
  for (const к of Object.keys(настройки)) {
    if (к in разбор.настройки || СЛУЖЕБНЫЕ.has(к)) continue;
    if (к in образец) настройки[к] = копия(образец[к]);
    else delete настройки[к];
  }
  for (const к of Object.keys(образец)) if (!(к in настройки)) настройки[к] = копия(образец[к]);
  Object.assign(настройки, копия(разбор.настройки));
  return настройки;
}




  },

  "./settings-history.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    NG: () => (  снимки),
    VK: () => (  оставитьНынешнее),
    Wv: () => (  снять),
    o_: () => (  отличия),
    "подключить": () => (  подключить)
  });

  var _settings_file_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./settings-file.js");
  var _chat_copy_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./chat-copy.js");













const ФАЙЛ = 'hud-settings-save.json';
const СНИМКОВ = 7, ДЕНЬ_МС = 20 * 3600e3, ЧАС_МС = 3600e3;

const ТЯЖЁЛОЕ = 64 * 1024;

const ЧАТЫ = ['chatLooks', 'chatLooksGone', 'eraByCharacter'];
const тяжёлое = (v) => typeof v === 'string' && v.startsWith('data:') && v.length > ТЯЖЁЛОЕ;

let с = null;
let очередь = Promise.resolve();



async function снимки() {
  const д = await (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_1__  .RZ)(с.контекст(), ФАЙЛ);
  const все = (Array.isArray(д?.снимки) ? д.снимки : []).filter(х => х && Number(х.когда) && х.файл && typeof х.файл === 'object');
  return все.map(х => ({ когда: х.когда, версия: String(х.версия || ''), почему: х.почему, без: [...new Set([...(Array.isArray(х.без) ? х.без : []), ...(с.видЧата?.(х.файл.settings || {}) || [])])], файл: х.файл })).sort((а, б) => б.когда - а.когда);
}


function снять({ сразу = false } = {}) {
  const дело = async () => {
    const прежние = await снимки(), последний = прежние[0];
    if (!сразу && последний && Date.now() - последний.когда < ДЕНЬ_МС && последний.версия === с.версия) return false;

    const видЧата = с.видЧата?.(с.settings) || new Set();
    const без = Object.keys(с.settings).filter(к => ЧАТЫ.includes(к) || видЧата.has(к) || тяжёлое(с.settings[к]));
    const лёгкие = { ...с.settings };
    без.forEach(к => { delete лёгкие[к]; });
    const файл = (0,_settings_file_js__WEBPACK_IMPORTED_MODULE_0__  .zm)(лёгкие, с.версия, { хранилище: с.хранилище });
    if (последний && JSON.stringify(последний.файл.settings) === JSON.stringify(файл.settings)) return false;
    const новые = [{ когда: Date.now(), версия: с.версия, почему: сразу ? 'возврат' : 'день', без, файл }, ...прежние].slice(0, СНИМКОВ);
    await (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_1__  .k6)(с.контекст(), ФАЙЛ, { v: 1, снимки: новые });
    return true;
  };
  const обещание = очередь.catch(() => {}).then(дело);
  очередь = обещание;
  return обещание;
}


const суть = (v) => (typeof v === 'number' ? JSON.stringify(String(v)) : JSON.stringify(v));


function отличия(разбор, без, нынешние, служебный = () => false) {
  const ключи = new Set([...Object.keys(разбор.настройки), ...Object.keys(нынешние)]);
  return [...ключи].filter(к => !служебный(к) && !без.includes(к) && !тяжёлое(нынешние[к]) && суть(разбор.настройки[к]) !== суть(нынешние[к]));
}

function оставитьНынешнее(разбор, без, нынешние) {
  for (const к of Object.keys(нынешние)) if (без.includes(к) || тяжёлое(нынешние[к])) разбор.настройки[к] = нынешние[к];
  return разбор;
}








async function подключить(связь) {
  if (с) return;
  с = связь;
  const чистыйЛист = с.settings.hudFirstRun === true;
  const тихо = (о) => о.catch(e => console.debug('[TavernOS HUD] снимок настроек', e));

  setTimeout(async () => {
    if (чистыйЛист && с.settings.hudFirstRun !== undefined) return;
    if (чистыйЛист && !с.пришли?.()) { try { if ((await снимки()).length) с.пропали(); } catch (_) {   } }
    void тихо(снять());
  }, 15000);
  setInterval(() => { if (typeof document === 'undefined' || !document.hidden) void тихо(снять()); }, ЧАС_МС);
}




  },

  "./settings-ui.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {



__webpack_require__.d(__webpack_exports__, {
  addSettingsUI: () => (  addSettingsUI),
  populateAssistantSelects: () => (  populateAssistantSelects),
  populateHudLorebookSelect: () => (  populateHudLorebookSelect),
  populateRegenProfileSelect: () => (  populateRegenProfileSelect),
  updateHudLorebookStatus: () => (  updateHudLorebookStatus),
  "подключить": () => (  подключить),
  "сменитьПортрет": () => (  сменитьПортрет),
  "статусЛорбуковАссистента": () => (  статусЛорбуковАссистента)
});

__webpack_require__.r(__webpack_exports__);


var settings = __webpack_require__("./settings.js");

var utils = __webpack_require__("./utils.js");

var i18n = __webpack_require__("./i18n.js");

var phone_width = __webpack_require__("./phone-width.js");
;


















const тэ = (s) => (0,utils .ZD)((0,i18n .hC)(s));



const ЧТО = {
  width: { имя: '↔️ Ширина', вкладка: 'character' },
  tabs: { имя: '📑 Вкладки', вкладка: 'character', поле: 'hud-tab-max-height', ключ: 'tabMaxHeight', от: 200, до: 1500 },
  memory: { имя: '🧠 Память', вкладка: 'memory', поле: 'hud-memory-max-height', ключ: 'memoryMaxHeight', от: 200, до: 1500, коробка: '.hud-memory-body' },
  phone: { имя: '📱 Телефон в HUD', вкладка: 'phone', поле: 'hud-phone-height', ключ: 'phoneHeight', от: 360, до: 1200, стандарт: 610, коробка: '.hud-phone-emulator' },
  narrow: { имя: '📱 Телефон в HUD', вкладка: 'phone', поле: 'hud-phone-height-narrow', ключ: 'phoneHeightNarrow', от: 360, до: 1200, стандарт: 520, коробка: '.hud-phone-emulator' },
};
const ПОЛЗУНОК_ДО = 1000;

const ВЕРХ = 36, НИЗ = 46;

const СВОИ_У_ПАНЕЛИ = ['--hud-text', '--hud-border', '--hud-text-muted', '--hud-accent-text'];

const СТРОКА = 23;


function вГраницах(v, что) {
  const n = Math.round(Number(v));
  return !Number.isFinite(n) || n <= 0 ? 0 : Math.max(что.от, Math.min(что.до, n));
}

function прокрутка({ верх, низ, низКарты, окно }) {
  const сНиза = Math.max(низ, низКарты) + 12 - окно;
  return Math.max(0, Math.round(Math.min(верх - 10, сНиза)));
}

function вывод({ высота, экран, окно }) {
  const доля = Math.round(высота / экран * 100), строк = Math.max(0, Math.floor((окно - высота) / СТРОКА));
  const итог = высота > окно ? 'много' : доля >= 60 ? 'крупно' : доля < 30 ? 'мало' : 'удобно';
  return { доля, строк, итог };
}
const ВЫВОДЫ = {
  много: 'Не помещается на экран: листать придётся и вкладку, и чат',
  крупно: 'Почти весь экран занят HUD, листать меньше',
  удобно: 'Удобно: и HUD видно, и чат рядом',
  мало: 'Низко: листать внутри придётся часто',
};

const разметкаПревью = () => `<div class="hud-sz" data-guide-skip></div>`;


const сТелефона = () => window.innerWidth <= 1000;
function экранДля(где) {
  if (где === 'pc') {
    const чат = document.getElementById('chat')?.clientWidth || 0;
    return { ш: Math.round(Math.max(420, Math.min(1400, чат || 760))), в: Math.max(480, window.innerHeight) };
  }
  return сТелефона() ? { ш: window.innerWidth, в: Math.max(480, window.innerHeight) } : { ш: 390, в: 780 };
}



function чатИгрока() {
  const mes = document.querySelector('#chat .mes.last_mes:not([is_user="true"])') || [...document.querySelectorAll('#chat .mes:not([is_user="true"])')].pop();
  const место = mes?.querySelector('.hud-os-card:not(.hud-side-stub), .hud-evicted')?.parentElement || mes?.querySelector('.mes_text');
  if (!место) return null;
  const с = getComputedStyle(место), м = место.getBoundingClientRect(), о = mes.getBoundingClientRect(), телефон = сТелефона();
  const шрифт = { 'font-family': с.fontFamily, 'font-size': с.fontSize, 'line-height': с.lineHeight, 'letter-spacing': с.letterSpacing };
  if (!м.width) return { шрифт, телефон, поля: null };
  const чат = document.getElementById('chat').getBoundingClientRect(), от = телефон ? { left: 0, right: window.innerWidth } : { left: чат.left, right: чат.left + document.getElementById('chat').clientWidth };
  const n = (v) => parseFloat(v) || 0;
  const лево = м.left + n(с.borderLeftWidth) + n(с.paddingLeft), право = м.right - n(с.borderRightWidth) - n(с.paddingRight);
  const поля = (л, п) => [Math.max(0, Math.round(л - от.left)), Math.max(0, Math.round(от.right - п))];
  return { шрифт, телефон, поля: { узкая: поля(лево, право), широкая: поля(Math.min(лево, о.left + phone_width .Al), Math.max(право, о.right - phone_width .Al)) } };
}



function написать(узел, слова) {
  if (!узел) return;
  const т0 = узел.firstChild, с = String(слова);
  if (т0 && т0.nodeType === 3 && !т0.nextSibling) { if (т0.data !== с) т0.data = с; } else узел.textContent = с;
}
function стиль(эл, имя, v) { if (эл.style.getPropertyValue(имя) !== v) { if (v) эл.style.setProperty(имя, v, 'important'); else эл.style.removeProperty(имя); } }


const пробные = {
  правила: null,
  поставить(имя, свойства) {
    if (!this.правила) {
      const лист = document.createElement('style');
      лист.textContent = ['is-box', 'is-screen'].map(и => `.hud-sz.hud-sz.hud-sz .hud-sz-${и}.hud-sz-${и} {}`).join('\n');
      document.head.append(лист);
      this.правила = { 'is-box': лист.sheet.cssRules[0].style, 'is-screen': лист.sheet.cssRules[1].style };
    }
    for (const п of ['height', 'max-height', 'min-height']) {
      const с = this.правила[имя], v = свойства[п] || '';
      if (с.getPropertyValue(п) === v) continue;
      if (v) с.setProperty(п, v, 'important'); else с.removeProperty(п);
    }
  },
};




const НЕ_СВОЙСТВА = new Set(['offset', 'computedOffset', 'easing', 'composite']);

const имяВCSS = (п) => (п.startsWith('--') ? п : п.replace(/^css(?=[A-Z])/, '').replace(/^[wW]ebkit/, '-webkit').replace(/[A-Z]/g, (б, i) => (i ? '-' : '') + б.toLowerCase()));
let меток = 0;
function замереть(корень) {
  if (!корень || typeof корень.getAnimations !== 'function') return;


  for (const а of корень.getAnimations({ subtree: true })) if (а.playState === 'running') { try { а.finish(); } catch (_) {   } }
  const кадр = new Map();
  for (const а of корень.getAnimations({ subtree: true })) {
    const узел = а.effect?.target, псевдо = а.effect?.pseudoElement || '';
    if (!узел || !а.animationName) continue;
    if (!кадр.has(узел)) кадр.set(узел, {});
    const свойства = (кадр.get(узел)[псевдо] ||= {}), с = getComputedStyle(узел, псевдо || null);
    for (const к of а.effect.getKeyframes()) for (const п of Object.keys(к)) if (!НЕ_СВОЙСТВА.has(п)) { const имя = имяВCSS(п), v = с.getPropertyValue(имя); if (v) свойства[имя] = v; }
  }
  let правила = '';
  for (const [узел, части] of кадр) for (const [псевдо, свойства] of Object.entries(части)) {
    if (!псевдо) {
      for (const [п, v] of Object.entries(свойства)) узел.style.setProperty(п, v);
      узел.style.setProperty('animation', 'none', 'important');
      continue;
    }

    узел.dataset.szStill ||= String(++меток);
    правила += `.hud-sz-card [data-sz-still="${узел.dataset.szStill}"]${псевдо} { ${Object.entries(свойства).map(([п, v]) => `${п}: ${v} !important; `).join('')}animation: none !important; }\n`;
  }
  if (правила) { const лист = document.createElement('style'); лист.textContent = правила; корень.after(лист); }
}

const живые = new WeakSet();

function подключитьПревью(корень, связь) {
  const блок = корень?.querySelector('.hud-sz');
  if (!блок || живые.has(блок)) return;
  живые.add(блок);
  const раздел = блок.closest('details');
  let где = сТелефона() ? 'phone' : 'pc', что = где === 'phone' ? 'width' : 'tabs';
  let карта = null, масштаб = 1, экран = null, номер = 0, пора = 0, кадр = 0, проба = null, одета = false, сами = false, вкладкаПримера = null;

  const поле = (к) => корень.querySelector('#' + ЧТО[к].поле);
  const полеШирины = () => корень.querySelector('#hud-phone-card-width');

  const ключТелефона = () => (где === 'phone' || (карта && карта.clientWidth > 0 && карта.clientWidth <= 470) ? 'narrow' : 'phone');
  const ключ = () => (что === 'phone' ? ключТелефона() : что);
  const сейчас = (к = ключ()) => (проба && проба.к === к ? проба.v : вГраницах(поле(к)?.value, ЧТО[к]));

  function собратьРамку() {
    экран = экранДля(где);
    const виды = где === 'phone' ? ['width', 'tabs', 'memory', 'phone'] : ['tabs', 'memory', 'phone'];
    if (!виды.includes(что)) что = 'tabs';
    блок.innerHTML = `<div class="hud-sz-head"><b>${тэ('Как это будет выглядеть')}</b>
        ${сТелефона() ? '' : `<span class="hud-sz-where" role="group" aria-label="${тэ('Экран')}">
          <button type="button" class="hud-set-chipbtn" data-sz-where="pc" aria-pressed="${где === 'pc'}">💻 ${тэ('На ПК')}</button>
          <button type="button" class="hud-set-chipbtn" data-sz-where="phone" aria-pressed="${где === 'phone'}">📱 ${тэ('На телефоне')}</button></span>`}</div>
      <div class="hud-sz-what" role="group" aria-label="${тэ('Что меняем')}">${виды.map(к => `<button type="button" class="hud-set-chipbtn" data-sz-what="${к}" aria-pressed="${к === что}">${тэ(ЧТО[к].имя)}</button>`).join('')}</div>
      <div class="hud-sz-main">
        <div class="hud-sz-stage" aria-hidden="true">
          <div class="hud-sz-dev is-${где}" inert style="width:${экран.ш}px;height:${экран.в}px">
            <div class="hud-sz-top">${'<i></i>'.repeat(9)}</div>
            <div class="hud-sz-view"><div class="hud-sz-chat">
              <div class="hud-sz-msg is-user"><i></i><div><b></b><p></p></div></div>
              <div class="hud-sz-msg"><i></i><div><b></b><p></p><p></p><p></p></div></div>
              <div class="hud-sz-card hud-custom-preview-body mes_text"><div class="hud-sz-wait">${тэ('Собираю пример…')}</div></div>
            </div></div>
            <div class="hud-sz-bottom"><i></i><span></span><i></i></div>
          </div>
          <div class="hud-sz-ruler"><span></span></div>
          <div class="hud-sz-grip"><i></i></div>
        </div>
        <div class="hud-sz-side"></div>
      </div>`;
    вписать();
  }
  function вписать() {
    const сцена = блок.querySelector('.hud-sz-stage'), дев = блок.querySelector('.hud-sz-dev');
    if (!дев) return;

    const ширина = блок.querySelector('.hud-sz-main').clientWidth - 40;
    if (ширина <= 0) return;
    const рядом = где === 'phone' && ширина > 400;
    масштаб = Math.min(1, (рядом ? ширина * .5 : ширина) / экран.ш, (где === 'phone' ? 460 : 430) / экран.в);
    дев.style.transform = `scale(${масштаб})`;
    сцена.style.width = Math.round(экран.ш * масштаб) + 'px'; сцена.style.height = Math.round(экран.в * масштаб) + 'px';
    блок.classList.toggle('is-row', рядом);
  }


  function собратьРучки() {
    const место = блок.querySelector('.hud-sz-side');
    if (что === 'width') {
      const з = полеШирины()?.value || 'full';
      место.innerHTML = `<div class="hud-sz-quick" role="group" aria-label="${тэ('Ширина HUD на телефоне')}">
          <button type="button" class="hud-set-chipbtn" data-sz-width="full" aria-pressed="${з === 'full'}">${тэ('во весь экран')}</button>
          <button type="button" class="hud-set-chipbtn" data-sz-width="text" aria-pressed="${з !== 'full'}">${тэ('как текст сообщения')}</button></div>
        <div class="hud-sz-facts" role="status"><p>${тэ('Занимает ширины экрана')}: <b>0%</b></p></div>`;
      return;
    }
    const к = ключ(), ч = ЧТО[к];
    место.innerHTML = `<label class="hud-sz-range"><span>${тэ('Высота')}</span><output></output>
        <input type="range" min="${ч.от}" max="${Math.max(Math.min(ПОЛЗУНОК_ДО, ч.до), сейчас(к))}" step="10" aria-label="${тэ('Высота')}: ${тэ(ч.имя)}"></label>
      <div class="hud-sz-quick" role="group" aria-label="${тэ('Готовые размеры')}">
        <button type="button" class="hud-set-chipbtn" data-sz-set="0">${тэ('Стандартная')}</button>
        <button type="button" class="hud-set-chipbtn" data-sz-set="half">${тэ('Пол-экрана')}</button>
        <button type="button" class="hud-set-chipbtn" data-sz-set="fit">${тэ('Почти весь экран')}</button></div>
      <div class="hud-sz-facts" role="status"><p>${тэ('Занимает экрана')}: <b>0%</b></p><p>${тэ('Строк чата рядом')}: <b>0</b></p><p class="hud-sz-verdict">${тэ(ВЫВОДЫ.удобно)}</p>
        <p class="hud-sz-verdict is-low" data-sz-memory hidden>${тэ('Память отличается от остальных вкладок: у неё своя высота. 0 в поле ниже — снова одинаковые')}</p></div>`;
  }

  const коробка = () => {
    const вкладка = карта?.querySelector('.hud-tab-content.active');
    if (!вкладка) return null;
    return ЧТО[ключ()].коробка ? вкладка.querySelector(ЧТО[ключ()].коробка) : вкладка;
  };
  const добавка = () => (/^(tabs|memory)$/.test(ключ()) ? 60 : 0);


  function одеть(дев) {

    const корень = getComputedStyle(document.documentElement), чатТемы = чатИгрока();
    const цвета = СВОИ_У_ПАНЕЛИ.map(п => [п, корень.getPropertyValue(п).trim() || 'initial']);
    for (const [п, v] of цвета) if (дев.style.getPropertyValue(п) !== v) дев.style.setProperty(п, v);
    const т_ = карта?.querySelector('.hud-phone-emulator'), кт = ключТелефона(), вт = (вГраницах(поле(кт)?.value, ЧТО[кт]) || ЧТО[кт].стандарт) + 'px';
    if (т_ && т_.style.getPropertyValue('--hud-ph') !== вт) т_.style.setProperty('--hud-ph', вт);
    const широкая = где === 'phone' && (полеШирины()?.value || 'full') === 'full';
    блок.classList.toggle('is-full', широкая);
    const место = блок.querySelector('.hud-sz-card');
    for (const [имя, v] of Object.entries(чатТемы?.шрифт || {})) стиль(место, имя, v);

    const поля = чатТемы?.поля && чатТемы.телефон === (где === 'phone') ? чатТемы.поля[широкая ? 'широкая' : 'узкая'] : null;
    стиль(место, 'padding', поля ? `0px ${поля[1]}px 0px ${поля[0]}px` : '');
    одета = true;
  }




  function примерка() {
    const к = ключ(), v = проба && проба.к === к ? проба.v || ЧТО[к].стандарт || 300 : 0;
    const вкладка = /^(tabs|memory)$/.test(к), в = v + 60;
    пробные.поставить('is-box', !v ? {} : вкладка
      ? { 'max-height': в + 'px', 'min-height': (экран.в >= в ? в : Math.min(в, 360)) + 'px' }
      : { 'min-height': `calc(${v}px + 2 * var(--hud-phone-frame-w, 9px))` });
    пробные.поставить('is-screen', v && !вкладка ? { height: v + 'px', 'min-height': v + 'px' } : {});
  }

  function пометить() {
    карта.querySelectorAll('.hud-sz-is-box, .hud-sz-is-screen').forEach(э => э.classList.remove('hud-sz-is-box', 'hud-sz-is-screen'));
    if (что === 'width') return;
    const эл = коробка();
    эл?.classList.add('hud-sz-is-box');
    if (что === 'phone') эл?.querySelectorAll('.hud-phone-unlocked, .hud-phone-lockscreen').forEach(э => э.classList.add('hud-sz-is-screen'));
  }

  function показать() {
    cancelAnimationFrame(кадр);
    кадр = requestAnimationFrame(нарисовать);
  }
  function нарисовать() {
    const дев = блок.querySelector('.hud-sz-dev');
    if (!дев || !карта || !блок.clientWidth) return;

    if (!проба || !одета) { замереть(карта); одеть(дев); }
    примерка();
    const эл = коробка();
    if (!эл) return;

    const чат = блок.querySelector('.hud-sz-chat'), вид = блок.querySelector('.hud-sz-view');
    const ч = чат.getBoundingClientRect(), р = эл.getBoundingClientRect(), м = карта.getBoundingClientRect();
    const px = (x) => x / масштаб, окно = экран.в - ВЕРХ - НИЗ, левоВида = вид.getBoundingClientRect().left;
    const верх = px(р.top - ч.top), высота = px(р.height),
      надо = что === 'width' ? Math.max(0, px(м.top - ч.top) - 170) : прокрутка({ верх, низ: верх + высота, низКарты: px(м.bottom - ч.top), окно });

    вид.scrollTop = надо;
    const сдвиг = вид.scrollTop;
    линейка({ верх: ВЕРХ + верх - сдвиг, высота, лево: px(м.left - левоВида), ширина: px(м.width), картаСверху: ВЕРХ + px(м.top - ч.top) - сдвиг });
    слова({ эл, высота, окно, ширина: px(м.width) });
  }

  function линейка({ верх, высота, лево, ширина, картаСверху }) {
    const л = блок.querySelector('.hud-sz-ruler'), ручка = блок.querySelector('.hud-sz-grip'), низОкна = экран.в - НИЗ;
    const вбок = что === 'width';
    л.classList.toggle('is-x', вбок);
    ручка.hidden = вбок;
    if (вбок) {
      const у = Math.max(ВЕРХ + 4, картаСверху - 7);
      л.style.cssText = `left:${лево * масштаб}px;width:${ширина * масштаб}px;top:${у * масштаб}px`;
      написать(л.firstElementChild, Math.round(ширина) + ' px');
      return;
    }
    const низ = Math.min(верх + высота, низОкна), сверху = Math.max(ВЕРХ, верх);
    л.classList.toggle('is-cut', верх + высота > низОкна + 1);
    л.style.cssText = `top:${сверху * масштаб}px;height:${Math.max(8, (низ - сверху) * масштаб)}px`;
    ручка.style.cssText = `top:${низ * масштаб}px;left:${лево * масштаб}px;width:${ширина * масштаб}px`;
  }

  function слова({ эл, высота, окно, ширина }) {
    const место = блок.querySelector('.hud-sz-facts');
    if (что === 'width') {
      const доля = Math.round(ширина / экран.ш * 100);
      написать(место.querySelector('b'), доля + '%');
      return;
    }
    const к = ключ(), v = сейчас(к);
    const о = вывод({ высота, экран: экран.в, окно });
    const ползунок = блок.querySelector('.hud-sz-range input'), вышло = блок.querySelector('.hud-sz-range output');
    const число = v || ЧТО[к].стандарт || Math.round((parseFloat(getComputedStyle(эл).maxHeight) || высота) - добавка());
    if (Number(ползунок.max) < число) ползунок.max = String(число);
    if (!проба || !проба.ползунок) ползунок.value = String(число);

    написать(вышло, число + ' px'); написать(блок.querySelector('.hud-sz-ruler > span'), число + ' px');
    const стандарт = блок.querySelector('[data-sz-set="0"]');
    if (стандарт.getAttribute('aria-pressed') !== String(!v)) стандарт.setAttribute('aria-pressed', String(!v));
    const [доля, строк] = место.querySelectorAll('b'), итог = место.querySelector('.hud-sz-verdict'), отличие = место.querySelector('[data-sz-memory]');
    написать(доля, о.доля + '%'); написать(строк, о.строк); написать(итог, (0,i18n .hC)(ВЫВОДЫ[о.итог]));
    const цвет = 'hud-sz-verdict is-' + ({ много: 'much', мало: 'low' }[о.итог] || 'ok');
    if (итог.className !== цвет) итог.className = цвет;
    const своя = к === 'memory' && !!v && v !== сейчас('tabs');
    if (отличие.hidden === своя) отличие.hidden = !своя;
  }


  function записать(v) {
    const к = ключ(), п = поле(к);
    проба = null;
    if (!п) return;
    п.value = String(v);

    сами = true;
    try { п.dispatchEvent(new Event('change', { bubbles: true })); } finally { сами = false; }
    показать();
  }
  function примерить(v, ползунок = false) { const к = ключ(); проба = { к, v: вГраницах(v, ЧТО[к]), ползунок }; показать(); }

  function открытьВкладку() {
    if (!карта) return;
    const нужна = ЧТО[ключ()].вкладка;
    let есть = false;

    const заготовка = карта.querySelector(`.hud-tab-lazy[data-sz-tab="${нужна}"]`);
    if (заготовка && вкладкаПримера) {
      const лист = document.createElement('template');
      лист.innerHTML = вкладкаПримера(нужна);
      const готовая = лист.content.firstElementChild;
      if (готовая) {
        готовая.dataset.szTab = нужна;
        готовая.querySelector('.hud-phone-emulator')?.classList.add('unlocked');
        одета = false;
        заготовка.replaceWith(готовая);

        const мой = номер;
        for (const мс of [250, 700]) setTimeout(() => { if (мой === номер) показать(); }, мс);
      }
    }
    for (const в of карта.querySelectorAll('.hud-tab-content')) { const та = в.dataset.szTab === нужна; в.classList.toggle('active', та); есть ||= та; }
    карта.querySelectorAll('.hud-tabs-header .hud-tab').forEach(я => я.classList.toggle('active', я.dataset.szTab === нужна));
    пометить();
    return есть;
  }
  function выбрать(новое) {
    что = новое; проба = null; одета = false;
    блок.querySelectorAll('[data-sz-what]').forEach(б => б.setAttribute('aria-pressed', String(б.dataset.szWhat === что)));
    открытьВкладку();
    собратьРучки();
    показать();
  }

  async function собрать() {
    const мой = ++номер;
    собратьРамку();
    собратьРучки();
    let готово = null;
    try { готово = await связь.пример(['character', 'memory', 'phone']); } catch (e) { console.warn('[HUD] превью размеров', e); }
    const место = блок.querySelector('.hud-sz-card');
    if (мой !== номер || !место) return;
    if (!готово) { место.innerHTML = `<div class="hud-sz-wait">${тэ('Пример не собрался, числа ниже работают как обычно')}</div>`; return; }
    вкладкаПримера = готово.собрать;

    одеть(блок.querySelector('.hud-sz-dev'));
    место.innerHTML = готово.html;
    карта = место.querySelector('.hud-os-card');

    const есть = new Set([...карта.querySelectorAll('.hud-tab-content')].map(в => в.dataset.szTab));
    блок.querySelectorAll('[data-sz-what]').forEach(б => { б.hidden = !есть.has(ЧТО[б.dataset.szWhat].вкладка); });
    const свёртка = карта.querySelector(':scope > .hud-toggle-input');
    if (свёртка) свёртка.checked = true;
    if (!есть.has(ЧТО[что].вкладка)) { const другой = блок.querySelector('[data-sz-what]:not([hidden])'); if (другой) что = другой.dataset.szWhat; }
    выбрать(что);

    for (const мс of [250, 700]) setTimeout(() => { if (мой === номер) показать(); }, мс);
  }
  function убрать() { номер++; карта = null; вкладкаПримера = null; проба = null; одета = false; блок.replaceChildren(); }


  let виден = false;


  const ждать = (раз) => { if (раз >= 15 || !блок.getClientRects().length) убрать(); else пора = setTimeout(ждать, 1000, раз + 1); };
  const решить = () => {
    clearTimeout(пора);
    const нужен = виден && раздел.open;
    if (нужен && !блок.childElementCount) собрать();
    else if (!нужен && блок.childElementCount) { if (раздел.open) пора = setTimeout(ждать, 1000, 1); else убрать(); }
  };
  if (typeof IntersectionObserver === 'function') new IntersectionObserver((з) => { виден = з[з.length - 1].isIntersecting; решить(); }, { rootMargin: '200px' }).observe(блок);
  раздел.addEventListener('toggle', решить);
  let ширинаБлока = 0;
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => {
    const ш = блок.clientWidth;
    if (!ш || ш === ширинаБлока || !блок.childElementCount) return;
    ширинаБлока = ш;

    const стало = экранДля(где);
    if (экран && (стало.ш !== экран.ш || Math.abs(стало.в - экран.в) > 120)) { убрать(); решить(); return; }
    вписать(); показать();
  }).observe(блок);

  блок.addEventListener('click', (e) => {
    const б = e.target.closest('button');
    if (!б) return;
    if (б.dataset.szWhere) { где = б.dataset.szWhere; if (где === 'phone' && что === 'tabs') что = 'width'; убрать(); собрать(); }
    else if (б.dataset.szWhat) выбрать(б.dataset.szWhat);
    else if (б.dataset.szWidth) {
      const п = полеШирины();
      if (п) { п.value = б.dataset.szWidth; п.dispatchEvent(new Event('change', { bubbles: true })); }
    } else if (б.dataset.szSet) {
      const окно = экран.в - ВЕРХ - НИЗ, как = б.dataset.szSet;
      записать(как === '0' ? 0 : Math.round(((как === 'half' ? экран.в / 2 : окно - 20) - добавка()) / 10) * 10);
    }
  });
  блок.addEventListener('input', (e) => { if (e.target.matches('.hud-sz-range input')) { e.stopPropagation(); примерить(e.target.value, true); } });
  блок.addEventListener('change', (e) => { if (e.target.matches('.hud-sz-range input')) { e.stopPropagation(); записать(e.target.value); } });




  let держим = 0;
  const сюда = () => блок.querySelector('.hud-sz-range input')?.focus({ preventScroll: true });
  const поймать = (e) => { if (!блок.contains(e.target) && e.target.matches?.('input, textarea, [contenteditable]')) сюда(); };
  const отпуститьФокус = () => { clearTimeout(держим); document.removeEventListener('focusin', поймать, true); document.removeEventListener('pointerdown', отпуститьФокус, true); };
  блок.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.hud-sz-range input, .hud-sz-grip')) return;
    отпуститьФокус();
    сюда();
    document.addEventListener('focusin', поймать, true);
    document.addEventListener('pointerdown', отпуститьФокус, true);
  });
  for (const событие of ['pointerup', 'pointercancel']) блок.addEventListener(событие, () => { clearTimeout(держим); держим = setTimeout(отпуститьФокус, 800); });


  let тянем = null;
  блок.addEventListener('pointerdown', (e) => {
    const р = e.target.closest('.hud-sz-grip');
    if (!р || !карта) return;
    e.preventDefault();
    const эл = коробка();
    тянем = { у: e.clientY, было: Math.round(parseFloat(getComputedStyle(эл).maxHeight) || эл.getBoundingClientRect().height / масштаб) - добавка(), id: e.pointerId };
    if (что === 'phone') тянем.было = сейчас() || ЧТО[ключ()].стандарт;
    р.setPointerCapture(e.pointerId); р.classList.add('is-drag');
  });
  блок.addEventListener('pointermove', (e) => { if (тянем && e.pointerId === тянем.id) примерить(Math.max(ЧТО[ключ()].от, Math.round((тянем.было + (e.clientY - тянем.у) / масштаб) / 10) * 10)); });
  const отпустить = (e) => {
    if (!тянем || e.pointerId !== тянем.id) return;
    тянем = null;
    блок.querySelector('.hud-sz-grip')?.classList.remove('is-drag');
    if (!проба) return;
    if (e.type === 'pointerup') записать(проба.v); else { проба = null; показать(); }
  };
  блок.addEventListener('pointerup', отпустить);
  блок.addEventListener('pointercancel', отпустить);


  const чьё = (п) => (п?.id === 'hud-phone-card-width' ? 'width' : Object.keys(ЧТО).find(к => ЧТО[к].поле && ЧТО[к].поле === п?.id));
  const кПолю = (e) => {
    if (сами) return;
    const к = чьё(e.target);
    if (!к || !карта) return;
    const вид = к === 'narrow' ? 'phone' : к;

    const нужен = к === 'width' || к === 'narrow' ? 'phone' : к === 'phone' ? 'pc' : где;
    if (нужен !== где) { if (сТелефона()) return; где = нужен; что = вид; убрать(); собрать(); return; }
    if (вид !== что) выбрать(вид);
    if (e.type === 'input' && к !== 'width') { проба = { к, v: вГраницах(e.target.value, ЧТО[к]) }; показать(); }
    if (e.type === 'change') { проба = null; if (к === 'width') собратьРучки(); показать(); }
  };
  for (const событие of ['focusin', 'input', 'change']) раздел.addEventListener(событие, кПолю);
}




var whats_new = __webpack_require__("./whats-new.js");
;

















const разметкаРаздела = (имя, зачем, тело, главная = '', тонкий = false) =>
  `<details class="hud-set-group hud-set-sub hud-set-sec${тонкий ? ' hud-set-adv' : ''}"${главная ? ` data-sec-main="${главная}"` : ''}${тонкий ? ' data-sec-adv' : ''}>`
  + `<summary><span class="hud-set-sec-name">${имя}</span><span class="hud-set-sec-badge" hidden></span><span class="hud-set-why">${зачем}</span></summary>`
  + `<div class="hud-set-body">${тело}</div></details>`;

const ПОЛЯ = 'input:not([type="hidden"]):not([type="file"]), select, textarea, button:not(.hud-set-q):not(.hud-term)';


function состояниеРаздела(галки, главная) {
  if (главная?.tagName === 'SELECT') {
    const выбор = (главная.selectedOptions[0]?.textContent || '').split(' — ')[0].replace(/^[^\p{L}\p{N}]+/u, '').trim();
    return выбор ? { вид: 'part', текст: выбор } : null;
  }
  if (главная) return главная.checked ? { вид: 'on', текст: (0,i18n .hC)('вкл') } : { вид: 'off', текст: (0,i18n .hC)('выкл') };
  if (галки.length < 2) return null;
  const n = галки.filter(г => г.checked).length;
  return { вид: n ? 'part' : 'off', текст: `${n} ${(0,i18n .hC)('из')} ${галки.length}` };
}


function обновитьРазделы(корень) {
  if (!корень) return;
  const просто = корень.classList.contains('hud-set-simple');
  for (const раздел of корень.querySelectorAll('.hud-set-sec')) {
    const тело = раздел.querySelector(':scope > .hud-set-body');
    if (!тело) continue;

    const спрятано = (п) => { const х = п.closest('[hidden]'); return !!х && тело.contains(х); };
    const тонкое = (п) => { const х = п.closest('.hud-set-adv'); return !!х && тело.contains(х); };

    const поля = [...тело.querySelectorAll(ПОЛЯ)].filter(п => !спрятано(п) && !п.closest('.hud-sz'));

    if (раздел.hidden !== !поля.length) раздел.hidden = !поля.length;
    if (!('secAdv' in раздел.dataset)) раздел.classList.toggle('hud-set-adv', поля.length > 0 && поля.every(тонкое));
    const видно = просто ? поля.filter(п => !тонкое(п)) : поля;

    const галки = видно.filter(п => п.type === 'checkbox' && п.closest('.hud-set-sec') === раздел);
    const главная = раздел.dataset.secMain ? тело.querySelector('#' + CSS.escape(раздел.dataset.secMain)) : null;
    const с = состояниеРаздела(галки, главная);
    const метка = раздел.querySelector(':scope > summary > .hud-set-sec-badge');
    if (метка) {
      if (метка.hidden !== !с) метка.hidden = !с;

      if (с) { метка.dataset.state = с.текст; метка.dataset.kind = с.вид; }
    }

    раздел.classList.toggle('is-idle', главная ? !!главная.closest('.hud-set-dep-off') : поля.length > 0 && поля.every(п => п.closest('.hud-set-dep-off')));
  }
}


function подключитьРазделыПанели(корень) {
  if (!корень || корень.dataset.sections) return;
  корень.dataset.sections = '1';
  let таймер = 0;

  const позже = () => { clearTimeout(таймер); таймер = setTimeout(() => обновитьРазделы(корень), 30); };
  for (const событие of ['change', 'click']) корень.addEventListener(событие, позже);

  корень.addEventListener('toggle', позже, true);



  if (typeof MutationObserver === 'function') {
    new MutationObserver((записи) => {
      if (записи.some(з => з.type === 'attributes' ? !з.target.matches('.hud-set-sec, .hud-set-sec-badge') : з.target.closest?.('.hud-set-sec'))) позже();
    }).observe(корень, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
  }
  обновитьРазделы(корень);
}




var trust_stages = __webpack_require__("./render/trust-stages.js");
;
















const строка = (с) => `<div class="hud-tst-set-row"><input type="number" class="hud-set-num hud-tst-set-min" min="-100" max="100" step="1" value="${с.min}" aria-label="С какого числа"><input type="text" class="hud-set-text hud-tst-set-name" value="${(0,utils .ZD)(с.name)}" placeholder="Название ступени" aria-label="Название ступени"><button type="button" class="hud-tst-set-del menu_button" title="Убрать ступень" aria-label="Убрать ступень">×</button></div>`;


function разметкаСтупеней() {
  const свои = Array.isArray(settings .W0.trustStageList) && settings .W0.trustStageList.length;

  const список = (0,trust_stages .go)().map(с => ({ min: с.min, name: свои ? с.name : (0,trust_stages .SM)(с) }));
  return `<div class="hud-tst-set" id="hud-trust-stage-box"${settings .W0.trustLocks === false ? ' hidden' : ''}>
    <label class="hud-set-check" title="Модель предлагает следующую ступень, когда в сюжете случилось ключевое событие. «С моего разрешения» — число упирается в потолок открытой ступени, пока вы не нажмёте «Разрешить» в карточке. «Сама» — ступень меняется без вас.">🪜 Новая ступень: <select id="hud-trust-permit" class="hud-set-select">
      <option value="ask"${settings .W0.trustPermit !== 'free' ? ' selected' : ''}>с моего разрешения</option>
      <option value="free"${settings .W0.trustPermit === 'free' ? ' selected' : ''}>сама, по событию</option>
    </select></label>
    <label class="hud-set-check" title="У каждого персонажа своя кривая доверия. Недоверчивый теплеет медленно: без ключевого события не больше +2 за ход, с ключевым (★ в причине) — до +10. Обычный — +4 и +15, открытый — +6 и +20. Незнакомые при первой встрече начинают не выше 10, 20 или 30. Темп модель берёт из карточки, HUD его запоминает; сменить — кнопкой у строки доверия. Падать доверие может сколько угодно."><input type="checkbox" id="hud-trust-pace"${settings .W0.trustPace !== false ? ' checked' : ''}> 📈 Темп доверия у каждого свой</label>
    <label class="hud-set-check" title="Один выбор на все отношения поверх личного темпа. «Медленное горение» — рост вдвое медленнее, ключевое событие — на треть. «Жёстко» — растёт так же медленно, а падает в полтора раза сильнее, чем написала модель. «Бурно» — и растёт, и падает в полтора раза резче. Работает вместе с темпом доверия.">🎭 Характер истории: <select id="hud-trust-mode" class="hud-set-select"${settings .W0.trustPace === false ? ' disabled' : ''}>
      ${Object.entries(trust_stages .OH).map(([к, р]) => `<option value="${к}"${(settings .W0.trustMode || 'card') === к ? ' selected' : ''}>${р.имя} — ${р.пояснение}</option>`).join('')}
    </select></label>
    <label class="hud-set-check" title="Незнакомые при первой встрече начинают не выше «Холодка» (−10): доверие ещё надо заработать. Ключевое событие (★) при знакомстве этот предел снимает. Работает вместе с темпом доверия."><input type="checkbox" id="hud-trust-cold"${settings .W0.trustColdStart ? ' checked' : ''}${settings .W0.trustPace === false ? ' disabled' : ''}> 🧊 Холодный старт</label>
    <label class="hud-set-check" title="HUD сам следит за числами доверия. Три хода подряд рост — у строки огонёк, следующий рост можно в полтора раза больше, модель узнаёт про разгон. Давно ничего не двигается — снежинка, и модель узнаёт, что без новых общих моментов тепло понемногу остывает (а обида притупляется). Модель ни о чём не просим — только говорим."><input type="checkbox" id="hud-trust-flow"${settings .W0.trustFlow !== false ? ' checked' : ''}> 🔥 Серия и остывание</label>
    <details class="hud-tst-set-edit"><summary title="Ступени от вражды до близости: с какого числа начинается каждая и как называется">✏️ Свои ступени${свои ? ' · свои' : ''}</summary>
      <div class="hud-set-note">Шкала от −100 до 100. Ступень длится от своего числа до следующей. HUD помнит этот список, модель получает его в описании доверия.</div>
      <div class="hud-tst-set-rows">${список.map(строка).join('')}</div>
      <div class="hud-tst-set-btns"><button type="button" class="menu_button" id="hud-trust-stage-add">+ Ступень</button><button type="button" class="menu_button" id="hud-trust-stage-reset" title="Вернуть заводские ступени">Как было</button></div>
    </details>
  </div>`;
}


function привязатьСтупени(основа) {
  const коробка = document.getElementById('hud-trust-stage-box');
  if (!коробка) return;

  document.getElementById('hud-trust-locks')?.addEventListener('change', (e) => { коробка.hidden = !e.target.checked; setTimeout(() => основа.перерисоватьКарточкиЧата({ сохранитьВид: true }), 0); });

  document.getElementById('hud-notice-dice')?.addEventListener('change', () => setTimeout(() => основа.перерисоватьКарточкиЧата({ сохранитьВид: true }), 0));
  document.getElementById('hud-trust-pace')?.addEventListener('change', (e) => {
    settings .W0.trustPace = !!e.target.checked;

    for (const id of ['hud-trust-mode', 'hud-trust-cold']) { const п = document.getElementById(id); if (п) п.disabled = !settings .W0.trustPace; }
    основа.saveSettings();
    основа.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.getElementById('hud-trust-mode')?.addEventListener('change', (e) => {
    settings .W0.trustMode = trust_stages .OH[e.target.value] ? e.target.value : 'card';
    основа.saveSettings();
    основа.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  for (const [id, ключ] of [['hud-trust-cold', 'trustColdStart'], ['hud-trust-flow', 'trustFlow']]) {
    document.getElementById(id)?.addEventListener('change', (e) => {
      settings .W0[ключ] = !!e.target.checked;
      основа.saveSettings();
      основа.перерисоватьКарточкиЧата({ сохранитьВид: true });
    });
  }
  document.getElementById('hud-trust-permit')?.addEventListener('change', (e) => {
    settings .W0.trustPermit = e.target.value === 'free' ? 'free' : 'ask';
    основа.saveSettings();
    основа.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  const строки = коробка.querySelector('.hud-tst-set-rows');
  const собрать = () => {
    const список = [...строки.querySelectorAll('.hud-tst-set-row')].map(р => ({ min: parseInt(р.querySelector('.hud-tst-set-min').value, 10), name: р.querySelector('.hud-tst-set-name').value.trim() }))
      .filter(с => Number.isFinite(с.min) && с.name).map(с => ({ min: Math.max(-100, Math.min(100, с.min)), name: с.name }));

    const заводские = trust_stages .Pp.map(с => ({ min: с.min, name: (0,trust_stages .SM)(с) }));
    const как = (a, b) => a.length === b.length && a.every((с, i) => с.min === b[i].min && с.name === b[i].name);
    const по = [...список].sort((a, b) => a.min - b.min);
    settings .W0.trustStageList = !по.length || как(по, заводские) ? null : по;
    основа.saveSettings();
    основа.перерисоватьКарточкиЧата({ сохранитьВид: true });
  };
  let таймер = 0;
  строки.addEventListener('input', () => { clearTimeout(таймер); таймер = setTimeout(собрать, 500); });
  строки.addEventListener('click', (e) => {
    const кн = e.target.closest('.hud-tst-set-del');
    if (!кн) return;
    кн.closest('.hud-tst-set-row')?.remove();
    собрать();
  });
  document.getElementById('hud-trust-stage-add')?.addEventListener('click', () => {
    const последнее = [...строки.querySelectorAll('.hud-tst-set-min')].map(и => parseInt(и.value, 10)).filter(Number.isFinite);
    const min = Math.min(100, (последнее.length ? Math.max(...последнее) : 0) + 10);
    строки.insertAdjacentHTML('beforeend', строка({ min, name: '' }));
    строки.lastElementChild?.querySelector('.hud-tst-set-name')?.focus();
  });
  document.getElementById('hud-trust-stage-reset')?.addEventListener('click', () => {
    settings .W0.trustStageList = null;
    строки.innerHTML = trust_stages .Pp.map(с => строка({ min: с.min, name: (0,trust_stages .SM)(с) })).join('');
    основа.saveSettings();
    основа.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
}




var turn_notes = __webpack_require__("./turn-notes.js");
;














const РЕЖИМЫ = [
  ['rare', 'Реже', 'примета раз в 4–5 ответов, одна и та же — раз в 10 ответов'],
  ['normal', 'Обычно', 'примета раз в 2–3 ответа, одна и та же — раз в 6 ответов'],
  ['often', 'Чаще', 'примета через ответ, одна и та же — раз в 4 ответа'],
  ['custom', 'Своё', 'свои числа ниже'],
];

const ЧИСЛА = [
  ['a', 'Примета раз в', 1, 10, 'Примета идёт раз в столько ответов модели: 3 — два ответа без примет, в третьем примета. 1 — примета может быть в каждом ответе.'],
  ['b', 'Потом раз в', 1, 10, 'Числа чередуются: сначала первое, потом это, и снова первое. Одинаковые числа — ровный шаг.'],
  ['pause', 'Та же примета — раз в', 1, 30, 'Голод, боль, тугость у одного человека повторяются не раньше. Нарастание (край 65 → 85 → 97) уходит сразу.'],
];
const режим = () => (РЕЖИМЫ.some(([к]) => к === settings .W0.cueRhythm) ? settings .W0.cueRhythm : 'normal');


function разметкаЧастоты() {
  const ч = (0,turn_notes .HX)();
  return `<div class="hud-tst-set hud-cue-rate" id="hud-cue-rate-box"${settings .W0.enableBodyCues === false && settings .W0.enableIntimacyCues === false ? ' hidden' : ''}>
    <label class="hud-set-check" title="Как часто HUD подсказывает модели примету тела. Во время близости приметы идут без общей паузы, в любом режиме.">⏱️ Частота: <select id="hud-cue-rate" class="hud-set-select">
      ${РЕЖИМЫ.map(([к, имя]) => `<option value="${к}"${режим() === к ? ' selected' : ''}>${имя}</option>`).join('')}
    </select></label>
    <div class="hud-set-note hud-cue-rate-about">${РЕЖИМЫ.map(([к, , о]) => `<span data-cue-rate-about="${к}"${режим() === к ? '' : ' hidden'}>${о[0].toUpperCase() + о.slice(1)}.</span>`).join('')}</div>
    <details class="hud-tst-set-edit"><summary title="Свои числа: как часто примета и как часто одна и та же">✏️ Своя частота<span class="hud-cue-rate-own"${режим() === 'custom' ? '' : ' hidden'}> · своя</span></summary>
      <div class="hud-set-note">Считаются ответы модели. Поменяете число — режим станет «Своё».</div>
      ${ЧИСЛА.map(([к, имя, от, до, о]) => `<label class="hud-set-check hud-fine-num" title="${о}"><span>${имя}</span><input type="number" class="hud-set-num" data-cue-rate="${к}" min="${от}" max="${до}" step="1" value="${ч[к]}"></label>`).join('')}
      <div class="hud-tst-set-btns"><button type="button" class="menu_button" id="hud-cue-rate-reset" title="Вернуть «Обычно»">Как было</button></div>
    </details>
  </div>`;
}




const ВНЕ_СЦЕНЫ = [
  ['off', 'Выключено', 'вне сцены про кинки и фетиши модели ничего не уходит'],
  ['both', 'Кинки и фетиши', 'реакция на фетиш в кадре и на кинк, к которому идёт дело'],
  ['kinks', 'Только кинки', 'реакция на кинк, к которому идёт дело, — только рядом с тем, к кому тянет'],
  ['fetishes', 'Только фетиши', 'реакция на фетиш в кадре: на одежде взрослого рядом или в обстановке'],
];
const режимВне = (nsfw = settings .W0.nsfwPrompt) => (ВНЕ_СЦЕНЫ.some(([к]) => к === settings .W0.cuesOffScene) ? settings .W0.cuesOffScene : nsfw === 'always' ? 'both' :'off');


function разметкаВнеСцены() {
  return `<div class="hud-tst-set hud-cue-offscene" id="hud-cue-offscene-box"${settings .W0.enableBodyCues === false ? ' hidden' : ''}>
    <label class="hud-set-check" title="Как живая деталь: одна строка «покажи реакцию героя на фетиш или кинк в его характере», без готовых примеров, в общей частоте и с паузой повтора. Только взрослые и только между взрослыми; на родню — никогда; при детях рядом фетиш на обстановку не срабатывает.">🔥 Кинки и фетиши вне сцены: <select id="hud-cues-offscene" class="hud-set-select">
      ${ВНЕ_СЦЕНЫ.map(([к, имя]) => `<option value="${к}"${режимВне() === к ? ' selected' : ''}>${имя}</option>`).join('')}
    </select></label>
    <div class="hud-set-note">${ВНЕ_СЦЕНЫ.map(([к, , о]) => `<span data-cue-offscene-about="${к}"${режимВне() === к ? '' : ' hidden'}>${о[0].toUpperCase() + о.slice(1)}.</span>`).join('')}
      <span>Работает так же, как живые детали, но вне NSFW-сцены.</span>
      <span class="hud-cue-offscene-never"${settings .W0.nsfwPrompt === 'never' ? '' : ' hidden'}>Не работает: в «Части про близость» выбрано «Никогда».</span></div>
  </div>`;
}


function привязатьВнеСцены(основа) {
  const коробка = document.getElementById('hud-cue-offscene-box');
  if (!коробка) return;
  const выбор = document.getElementById('hud-cues-offscene');


  const показать = (nsfw = settings .W0.nsfwPrompt) => {
    коробка.querySelectorAll('[data-cue-offscene-about]').forEach(с => { с.hidden = с.dataset.cueOffsceneAbout !== режимВне(nsfw); });
    const никогда = коробка.querySelector('.hud-cue-offscene-never');
    if (никогда) никогда.hidden = nsfw !== 'never';
  };
  выбор?.addEventListener('change', () => {
    settings .W0.cuesOffScene = ВНЕ_СЦЕНЫ.some(([к]) => к === выбор.value) ? выбор.value : 'off';
    показать();
    основа.saveSettings();
  });

  document.getElementById('hud-nsfw-prompt')?.addEventListener('change', (e) => { if (выбор) выбор.value = режимВне(e.target.value); показать(e.target.value); });

  document.getElementById('hud-enable-cues')?.addEventListener('change', (e) => { коробка.hidden = !e.target.checked; });
}


function привязатьЧастоту(основа) {
  const коробка = document.getElementById('hud-cue-rate-box');
  if (!коробка) return;
  const выбор = document.getElementById('hud-cue-rate');


  const пометка = коробка.querySelector('.hud-cue-rate-own');
  const поля = [...коробка.querySelectorAll('[data-cue-rate]')];

  const показать = () => {
    const ч = (0,turn_notes .HX)();
    поля.forEach(п => { п.value = ч[п.dataset.cueRate]; });
    if (пометка) пометка.hidden = режим() !== 'custom';

    коробка.querySelectorAll('[data-cue-rate-about]').forEach(с => { с.hidden = с.dataset.cueRateAbout !== режим(); });
  };
  выбор?.addEventListener('change', () => {
    settings .W0.cueRhythm = РЕЖИМЫ.some(([к]) => к === выбор.value) ? выбор.value : 'normal';

    if (settings .W0.cueRhythm === 'custom' && !(settings .W0.cueRhythmCustom && typeof settings .W0.cueRhythmCustom === 'object')) settings .W0.cueRhythmCustom = { ...turn_notes .pe.normal };
    показать();
    основа.saveSettings();
  });
  for (const поле of поля) {
    поле.addEventListener('change', () => {
      const [, , от, до] = ЧИСЛА.find(([к]) => к === поле.dataset.cueRate);
      const текущие = (0,turn_notes .HX)();
      const n = Math.round(Number(поле.value));
      const v = Number.isFinite(n) ? Math.max(от, Math.min(до, n)) : текущие[поле.dataset.cueRate];
      settings .W0.cueRhythmCustom = { ...текущие, [поле.dataset.cueRate]: v };
      settings .W0.cueRhythm = 'custom';
      if (выбор) выбор.value = 'custom';
      показать();
      основа.saveSettings();
    });
  }
  document.getElementById('hud-cue-rate-reset')?.addEventListener('click', () => {
    settings .W0.cueRhythm = 'normal';
    settings .W0.cueRhythmCustom = { ...turn_notes .pe.normal };
    if (выбор) выбор.value = 'normal';
    показать();
    основа.saveSettings();
  });

  const видно = () => { коробка.hidden = !document.getElementById('hud-enable-cues')?.checked && !document.getElementById('hud-enable-intimacy-cues')?.checked; };
  document.getElementById('hud-enable-cues')?.addEventListener('change', видно);
  document.getElementById('hud-enable-intimacy-cues')?.addEventListener('change', видно);
}




var home_debt = __webpack_require__("./render/home-debt.js");
;
















const ПОЯСНЕНИЯ = [
  ['life', 'Как в жизни', 'Интернет отключают через 30 дней после срока оплаты, свет, газ и горячую воду — через 60. Предупреждение с датой приходит за 10 дней. Если модель знает, сколько ждут в стране истории, срок берётся оттуда.'],
  ['fast', 'Побыстрее', 'Интернет отключают через 7 дней после срока оплаты, свет, газ и горячую воду — через 14. Предупреждение с датой приходит за 3 дня. Подойдёт, если в истории время идёт медленно.'],
];
const пояснениеТемпа = (к) => (ПОЯСНЕНИЯ.find(([х]) => х === к) || ПОЯСНЕНИЯ[0])[2];
const темп = () => (settings .W0.homeCutoffTempo in home_debt .k ? settings .W0.homeCutoffTempo : 'life');
const ШАГИ = [
  'Дни считаются по календарю истории, а не по ответам и свайпам.',
  'Неоплаченный счёт не пропадает: он копится в «Доме» как долг.',
  'Сначала приходит предупреждение с датой, и только потом отключают. Без предупреждения не отключают никогда, даже если время перемотали.',
  'Пока услуги нет, модель знает об этом в каждом ответе. А живая деталь — как персонаж на это реагирует, в его характере — приходит один раз сразу после отключения и потом изредка.',
  'Оплатили весь долг — услугу включают в тот же день.',
  'Не отключают то, что входит в аренду, а ещё тепло, мусор и налоги. Холодную воду — только там, где так заведено.',
];


function разметкаОтключений() {
  const вкл = settings .W0.homeCutoffs !== false;
  return `<div id="hud-home-cutoffs-box"${settings .W0.phoneAppHome === false ? ' hidden' : ''}>
    <label class="hud-set-check" title="Не платили за интернет, свет, газ или горячую воду — в истории их отключат, а после оплаты включат. Выключено — счета и напоминания остаются, но HUD ничего не отключает."><input type="checkbox" id="hud-home-cutoffs"${вкл ? ' checked' : ''}> 🔌 Отключения за долги в «Доме»</label>
    <div class="hud-tst-set" id="hud-home-tempo-box"${вкл ? '' : ' hidden'}>
      <label class="hud-set-check" title="Сколько дней истории проходит от срока оплаты до отключения">⏳ Как скоро отключают: <select id="hud-home-tempo" class="hud-set-select">
        ${ПОЯСНЕНИЯ.map(([к, имя]) => `<option value="${к}"${темп() === к ? ' selected' : ''}>${имя}</option>`).join('')}
      </select></label>
      <div class="hud-set-note">${ПОЯСНЕНИЯ.map(([к, , о]) => `<span data-home-tempo-about="${к}"${темп() === к ? '' : ' hidden'}>${о}</span>`).join('')}</div>
      <details class="hud-tst-set-edit"><summary>Как это работает</summary>
        <ol class="hud-set-note hud-home-how">${ШАГИ.map(ш => `<li>${ш}</li>`).join('')}</ol>
      </details>
    </div>
  </div>`;
}


function привязатьОтключения(основа) {
  const коробка = document.getElementById('hud-home-cutoffs-box');
  if (!коробка) return;
  const галка = document.getElementById('hud-home-cutoffs'), выбор = document.getElementById('hud-home-tempo');
  const показать = () => {
    const ряд = document.getElementById('hud-home-tempo-box');
    if (ряд) ряд.hidden = settings .W0.homeCutoffs === false;

    коробка.querySelectorAll('[data-home-tempo-about]').forEach(с => { с.hidden = с.dataset.homeTempoAbout !== темп(); });
  };
  const сохранить = () => { показать(); основа.saveSettings(); основа.перерисоватьКарточкиЧата?.({ сохранитьВид: true }); };
  галка?.addEventListener('change', () => { settings .W0.homeCutoffs = галка.checked; сохранить(); });
  выбор?.addEventListener('change', () => { settings .W0.homeCutoffTempo = выбор.value in home_debt .k ? выбор.value : 'life'; сохранить(); });

  document.querySelector('[data-phone-app-key="phoneAppHome"]')?.addEventListener('change', (e) => { коробка.hidden = !e.target.checked; });
}




var guide = __webpack_require__("./guide.js");

var phone_st_link = __webpack_require__("./phone-st-link.js");

var photo_engine = __webpack_require__("./photo-engine.js");

var no_fx = __webpack_require__("./no-fx.js");

var era = __webpack_require__("./era.js");

var settings_file = __webpack_require__("./settings-file.js");

var settings_history = __webpack_require__("./settings-history.js");

var hud_backup = __webpack_require__("./hud-backup.js");

var assistant_backup = __webpack_require__("./assistant-backup.js");

var views = __webpack_require__("./render/views.js");

var phone_settings = __webpack_require__("./render/phone-settings.js");

var token_note = __webpack_require__("./render/token-note.js");

var hud_block = __webpack_require__("./hud-block.js");

var offload = __webpack_require__("./offload.js");

var settings_deep = __webpack_require__("./settings-deep.js");

var settings_friendly = __webpack_require__("./settings-friendly.js");

var species_chat = __webpack_require__("./species-chat.js");

var species = __webpack_require__("./species.js");

var species_block = __webpack_require__("./render/species-block.js");

var profile_guard = __webpack_require__("./profile-guard.js");

var css_loader = __webpack_require__("./css-loader.js");
;
























let основа = null;
const список = () => { if (!Array.isArray(settings .W0.speciesProfiles)) settings .W0.speciesProfiles = []; return settings .W0.speciesProfiles; };
const опции = (пары, выбрано) => пары.map(([v, т]) => `<option value="${(0,utils .ZD)(v)}"${v === выбрано ? ' selected' : ''}>${(0,utils .ZD)(т)}</option>`).join('');
const числоВ = (v, по = 1) => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : по; };



function разметкаВидов() {
  const n = список().length;
  return `<div class="hud-set-check" id="hud-species-row" title="Свои виды со своей биологией: цикл раз в год, эструс, кладка яиц, инкубация — HUD сам ведёт их календарь вместо человеческого">🧬 Биология видов:
      <span class="hud-species-count" style="flex:1; min-width:0; opacity:.75;">${n ? `${n} — ${(0,utils .ZD)(список().map(в => в && в.name).filter(Boolean).join(', ').slice(0, 60))}` : 'нет — у всех человеческая'}</span>
      <button type="button" class="hud-theme-act" id="hud-species-open">Открыть</button>
    </div>`;
}
function подключитьВиды(связь) {
  основа = связь;
  document.getElementById('hud-species-open')?.addEventListener('click', () => открытьОкно());
}
function обновитьСтроку() {
  const с = document.querySelector('#hud-species-row .hud-species-count');
  if (!с) return;
  const n = список().length;
  с.textContent = n ? `${n} — ${список().map(в => в && в.name).filter(Boolean).join(', ').slice(0, 60)}` : 'нет — у всех человеческая';
}





const species_ui_ = {
  name: 'Как вид называется в вашем мире. Это имя видно в карточках HUD.',
  word: 'Одно слово латиницей. Модель пишет его в поле Sp у персонажа — так HUD понимает, какой это вид. Пример: chimera.',
  color: 'Цвет значка вида в карточке. Помогает различать виды с первого взгляда.',
  names: 'Имена персонажей этого вида, через запятую. Если модель забудет написать вид, HUD узнает их по имени. Можно оставить пустым.',
  hint: 'Одна-две фразы о том, кто это. Модель читает их каждый ход как правило мира.',
  males: 'Выключено — цикл, беременность и кладка только у женщин вида. Включите, если в вашем мире их переживают и мужчины. Работает и тогда, когда пол «мужчина» вы отметили в карточке сами.',
  cycleOn: 'Есть ли у вида цикл. Выключите, если цикла нет, — HUD не будет вести календарь фаз.',
  every: 'Как часто повторяется весь цикл, от начала одной плодной фазы до следующей. Например, раз в год.',
  phases: 'Фазы идут по порядку с начала цикла. «Плодная» — в эту фазу можно зачать. «Кровь» — в эту фазу идёт кровь. Всё время после последней фазы и до нового цикла — покой.',
  early: 'Плодная фаза может начаться раньше срока, если в сцене хорошо всё отмеченное ниже: спокойно, сытно, тепло и так далее.',
  chanceIn: 'Шанс зачать от одной попытки, пока идёт плодная фаза.',
  chanceOut: 'Шанс зачать вне плодной фазы. Обычно очень маленький или 0.',
  signs: 'Как тело показывает плодную фазу: жар, запах, поведение. Модель получает это, только пока фаза идёт, и сама вплетает в сцену.',
  litter: 'Сколько зародышей бывает за раз. HUD выберет число в этих пределах.',
  resorb: 'Часть зародышей может перестать развиваться. Тогда в карточке их станет меньше.',
  when: '«Любая близость» — каждая близость считается попыткой. «Только при условии» — попытка засчитывается, только когда случилось нужное событие из лора.',
  cond: 'Что должно случиться, чтобы попытка засчиталась. Когда это происходит, модель пишет в Sp «try: yes», и HUD бросает кубик.',
  once: 'За одну плодную фазу решает только первая попытка. Повторная близость шанс не добавляет.',
  endOnTry: 'Плодная фаза обрывается сразу после засчитанной попытки. Дальше идёт следующая фаза цикла.',
  endAfter: 'Сколько дней плодная фаза ещё держится после зачатия, пока яйцо приживается. 0 — кончается сразу.',
  endShow: '«После теста» — до теста фаза идёт как обычно и итог кубика не выдаёт. «Сразу» — фаза кончается в свой срок и этим намекает, что зачатие было.',
  paths: 'Путь — как растёт потомство: например, живорождение или кладка яиц. Если путей несколько, выберет сюжет, или вы сами в карточке.',
  stages: 'Этапы идут по порядку. «Внутри» — вынашивание в теле, «снаружи» — яйца в гнезде. Между ними HUD отметит кладку, в конце — роды или вылупление. «Температура → пол» — в этот этап пол малышей зависит от тепла.',
  notes: 'Всё остальное, что полезно знать модели: уход за потомством, обычаи, перемены в теле. Коротко.',
  feel: 'Что вид чувствует в каждой фазе цикла и на каждом этапе вынашивания, по признаку на строку. Когда фаза или этап идут, HUD подсказывает модели по одному признаку за раз, как живые детали. Пусто — фазы с понятными названиями (фолликулярная, овуляция, лютеиновая, менструация, а также «кровь» и «плодная») и вынашивание внутри получают подсказки как у человека.',
  feelNote: 'Что учесть модели, когда она придумывает самочувствие: пожелания, чего избегать. Сохраняется вместе с анкетой.',
};
const вопрос = (ключ) => `<button type="button" class="spe-q" data-q="${ключ}" aria-expanded="false" aria-controls="spe-h-${ключ}" aria-label="Что это" title="Что это">?</button>`;
const пояснение = (ключ) => `<div class="spe-hint" id="spe-h-${ключ}"><div><p>${(0,utils .ZD)(species_ui_[ключ] || '')}</p></div></div>`;

const полеСверху = (ключ, подпись, контрол) => `<div class="spe-field"><div class="spe-lab"><label for="spe-i-${ключ}">${подпись}</label>${вопрос(ключ)}</div>${контрол}${пояснение(ключ)}</div>`;

const полеВРяд = (ключ, подпись, контрол, единица = '') => `<div class="spe-field is-row"><div class="spe-lab"><label for="spe-i-${ключ}">${подпись}</label>${вопрос(ключ)}</div><div class="spe-ctl">${контрол}${единица ? `<span class="spe-u">${единица}</span>` : ''}</div>${пояснение(ключ)}</div>`;

const полеГалка = (ключ, подпись, вход) => `<div class="spe-field is-check"><div class="spe-lab"><label class="spe-tick">${вход}<span>${подпись}</span></label>${вопрос(ключ)}</div>${пояснение(ключ)}</div>`;
const раздел = (n, заголовок, суть, тело, { справа = '', ключ = '', выкл = false } = {}) => `<section class="spe-sec${выкл ? ' is-off' : ''}" aria-labelledby="spe-s${n}">
    <div class="spe-sec-head"><span class="spe-num" aria-hidden="true">${n}</span><div class="spe-sec-t"><div class="spe-sec-title" id="spe-s${n}" role="heading" aria-level="3">${заголовок}</div><div class="spe-sec-sum">${суть}</div></div>${справа}${ключ ? вопрос(ключ) : ''}</div>
    ${ключ ? пояснение(ключ) : ''}<div class="spe-sec-body">${тело}</div>
  </section>`;

function строкаФазы(ф, i, всего) {
  return `<div class="spe-row" data-phase="${i}">
    <span class="spe-idx" aria-hidden="true">${i + 1}</span>
    <input type="text" class="text_pole" data-f="name" value="${(0,utils .ZD)(ф.name || '')}" placeholder="Название фазы" aria-label="Название фазы">
    <span class="spe-row-len"><span class="spe-u">длится</span><input type="number" class="text_pole spe-n" data-f="len.n" min="0.1" step="0.5" inputmode="decimal" value="${(0,utils .ZD)(String(ф.len?.n ?? 1))}" aria-label="Длина фазы">
    <select class="hud-theme-select-input" data-f="len.unit" aria-label="Единица">${опции(species .Dz, ф.len?.unit || 'weeks')}</select></span>
    <span class="spe-row-ticks"><label class="spe-chip is-fertile"><input type="checkbox" data-f="fertile"${ф.fertile ? ' checked' : ''}>плодная</label>
    <label class="spe-chip is-bleed"><input type="checkbox" data-f="bleed"${ф.bleed ? ' checked' : ''}>кровь</label></span>
    <span class="spe-row-acts"><button type="button" class="spe-mini" data-act="up" title="Выше" aria-label="Выше"${i === 0 ? ' disabled' : ''}>↑</button><button type="button" class="spe-mini" data-act="down" title="Ниже" aria-label="Ниже"${i === всего - 1 ? ' disabled' : ''}>↓</button><button type="button" class="spe-mini" data-act="del-phase" title="Удалить фазу" aria-label="Удалить фазу">✕</button></span>
  </div>`;
}
function строкаЭтапа(э, j) {
  return `<div class="spe-row is-stage" data-stage="${j}">
    <span class="spe-idx" aria-hidden="true">${j + 1}</span>
    <input type="text" class="text_pole" data-f="name" value="${(0,utils .ZD)(э.name || '')}" placeholder="Название этапа" aria-label="Название этапа">
    <span class="spe-row-len"><span class="spe-u">длится</span><span class="spe-range"><input type="number" class="text_pole spe-n" data-f="from.n" min="0.1" step="0.5" inputmode="decimal" value="${(0,utils .ZD)(String(э.from?.n ?? 1))}" aria-label="От">–<input type="number" class="text_pole spe-n" data-f="to.n" min="0.1" step="0.5" inputmode="decimal" value="${(0,utils .ZD)(String(э.to?.n ?? э.from?.n ?? 1))}" aria-label="До"></span>
    <select class="hud-theme-select-input" data-f="unit" aria-label="Единица">${опции(species .Dz, э.from?.unit || 'months')}</select></span>
    <span class="spe-row-ticks"><select class="hud-theme-select-input" data-f="kind" aria-label="Где идёт этап">${опции(species .LO, э.kind === 'incubate' ? 'incubate' : 'carry')}</select>
    <label class="spe-chip is-temp"><input type="checkbox" data-f="temp"${э.temp ? ' checked' : ''}>температура → пол</label></span>
    <span class="spe-row-acts"><button type="button" class="spe-mini" data-act="del-stage" title="Удалить этап" aria-label="Удалить этап">✕</button></span>
  </div>`;
}
function итогПути(п) {
  const в = (0,species .kH)({ paths: [п] }).paths[0];
  return в.stages.map((э, i) => {
    const след = в.stages[i + 1];


    const конец = э.kind === 'carry' ? (след && след.kind === 'incubate' ? ' → ' + (0,i18n .hC)('кладка') : (!след ? ' → ' + (0,i18n .hC)('роды') : '')) : (!след ? ' → ' + (0,i18n .hC)('вылупление') : '');
    const ед = (0,i18n .hC)((species .Dz.find(([к]) => к === э.from.unit) || [, ''])[1]);
    return `${э.name} ${э.from.n === э.to.n ? э.from.n : э.from.n + '–' + э.to.n} ${ед}${конец}`;
  }).join(' · ');
}
function анкета(с) {
  const ц = с.cycle || (с.cycle = { on: false, every: { n: 1, unit: 'years' }, phases: [], early: { on: false, need: [] } });
  ц.phases = Array.isArray(ц.phases) ? ц.phases : [];
  ц.early = ц.early && typeof ц.early === 'object' ? ц.early : { on: false, need: [] };
  с.paths = Array.isArray(с.paths) ? с.paths : [];
  с.litter = с.litter && typeof с.litter === 'object' ? с.litter : { min: 1, max: 1, resorb: false };
  const нужно = new Set(Array.isArray(ц.early.need) ? ц.early.need : []);
  const з = с.conceive && typeof с.conceive === 'object' ? с.conceive : {};
  const поУсловию = з.when === 'cond';
  const циклВкл = ц.on !== false;
  const число = (f, v, а) => `<input type="number" class="text_pole spe-n" id="spe-i-${а.id}" data-f="${f}" min="${а.min}"${а.max === undefined ? '' : ` max="${а.max}"`} step="${а.step || 1}" inputmode="${а.step && а.step < 1 ? 'decimal' : 'numeric'}" value="${(0,utils .ZD)(String(v))}"${а.label ? ` aria-label="${(0,utils .ZD)(а.label)}"` : ''}>`;
  const галка = (f, вкл, id = '') => `<input type="checkbox"${id ? ` id="spe-i-${id}"` : ''} data-f="${f}"${вкл ? ' checked' : ''}>`;
  const кто = раздел(1, 'Кто это', 'Имя вида и как модель его узнаёт.', `
      <div class="spe-grid">
        ${полеСверху('name', 'Название', `<input type="text" class="text_pole" id="spe-i-name" data-f="name" value="${(0,utils .ZD)(с.name || '')}" placeholder="например, Химеры">`)}
        ${полеСверху('word', 'Слово для модели', `<input type="text" class="text_pole" id="spe-i-word" data-f="word" value="${(0,utils .ZD)(с.word || '')}" placeholder="chimera">`)}
        ${полеСверху('color', 'Цвет', `<select class="hud-theme-select-input" id="spe-i-color" data-f="color">${опции(species .pu, с.color || '')}</select>`)}
        ${полеСверху('names', 'Кто этого вида', `<input type="text" class="text_pole" id="spe-i-names" data-f="names" value="${(0,utils .ZD)(с.names || '')}" placeholder="имена через запятую">`)}
      </div>
      ${полеСверху('hint', 'Коротко о виде', `<textarea class="text_pole" id="spe-i-hint" data-f="hint" rows="2" placeholder="например: двуногие с крыльями; в полной форме — кладка яиц">${(0,utils .ZD)(с.hint || '')}</textarea>`)}
      ${полеГалка('males', 'Цикл и беременность бывают и у мужчин', галка('males', с.males))}`);
  const цикл = раздел(2, 'Цикл', 'Когда вид может зачать и как часто.', `
      ${полеВРяд('every', 'Весь цикл повторяется раз в', `<input type="number" class="text_pole spe-n" id="spe-i-every" data-f="cycle.every.n" min="0.1" step="0.5" inputmode="decimal" value="${(0,utils .ZD)(String(ц.every?.n ?? 1))}"><select class="hud-theme-select-input" data-f="cycle.every.unit" aria-label="Единица">${опции(species .Dz, ц.every?.unit || 'years')}</select>`)}
      <div class="spe-group">
        <div class="spe-lab spe-group-t"><span>Фазы по порядку</span>${вопрос('phases')}</div>${пояснение('phases')}
        <div class="spe-rows">${ц.phases.map((ф, i) => строкаФазы(ф, i, ц.phases.length)).join('') || '<div class="spe-note">Фаз пока нет.</div>'}</div>
        <button type="button" class="hud-theme-act" data-act="add-phase">➕ Добавить фазу</button>
      </div>
      <div class="spe-group">
        ${полеВРяд('chanceIn', 'Шанс зачать в плодную фазу', число('cycle.chanceIn', ц.chanceIn ?? 60, { id: 'chanceIn', min: 0, max: 100, step: 5 }), '%')}
        ${полеВРяд('chanceOut', 'Шанс зачать вне её', число('cycle.chanceOut', ц.chanceOut ?? 2, { id: 'chanceOut', min: 0, max: 100 }), '%')}
      </div>
      <div class="spe-group">
        ${полеГалка('early', 'Плодная фаза может прийти раньше, если условия хорошие', галка('cycle.early.on', ц.early.on))}
        <div class="spe-ticks">${species .CX.map(([к, имя, пояснение]) => `<label class="spe-chip" title="${(0,utils .ZD)(пояснение)}"><input type="checkbox" data-need="${к}"${нужно.has(к) ? ' checked' : ''}>${(0,utils .ZD)(имя)}</label>`).join('')}</div>
      </div>
      ${полеСверху('signs', 'Признаки плодной фазы', `<textarea class="text_pole" id="spe-i-signs" data-f="conceive.signs" rows="2" placeholder="например: жар, ломота, хвост сам поднимается">${(0,utils .ZD)(з.signs || '')}</textarea>`)}`,
    { справа: `<label class="spe-switch"><input type="checkbox" data-f="cycle.on"${циклВкл ? ' checked' : ''}><span>есть</span></label>`, ключ: 'cycleOn', выкл: !циклВкл });
  const зачатие = раздел(3, 'Зачатие', 'Сколько зародышей и что считается попыткой.', `
      <div class="spe-group">
        <div class="spe-group-t">Зародыши</div>
        ${полеВРяд('litter', 'Сколько за раз', `${число('litter.min', с.litter.min ?? 1, { id: 'litter', min: 1, label: 'Зародышей от' })}<span class="spe-u">–</span>${число('litter.max', с.litter.max ?? с.litter.min ?? 1, { id: 'litterMax', min: 1, label: 'Зародышей до' })}`)}
        ${полеГалка('resorb', 'Часть зародышей может остановиться и рассосаться', галка('litter.resorb', с.litter.resorb))}
      </div>
      <div class="spe-group spe-try">
        <div class="spe-group-t">Попытка</div>
        ${полеВРяд('when', 'Что считается попыткой', `<select class="hud-theme-select-input" id="spe-i-when" data-f="conceive.when">${опции([['any', 'любая близость'], ['cond', 'только при условии']], поУсловию ? 'cond' : 'any')}</select>`)}
        <div class="spe-cond"${поУсловию ? '' : ' hidden'}>${полеСверху('cond', 'Условие', `<input type="text" class="text_pole" id="spe-i-cond" data-f="conceive.cond" value="${(0,utils .ZD)(з.cond || '')}" placeholder="например: оргазм в эструсе, стенки зафиксировали узел">`)}</div>
        ${полеГалка('once', 'Решает одна попытка за плодную фазу', галка('conceive.once', з.once))}
        ${полеГалка('endOnTry', 'Плодная фаза кончается сразу после попытки', галка('conceive.endOnTry', з.endOnTry))}
      </div>
      <div class="spe-group">
        <div class="spe-group-t">После зачатия</div>
        ${полеВРяд('endAfter', 'Плодная фаза держится ещё', число('conceive.endAfter', з.endAfter ?? 0, { id: 'endAfter', min: 0 }), 'дн.')}
        ${полеВРяд('endShow', 'Конец этой фазы виден', `<select class="hud-theme-select-input" id="spe-i-endShow" data-f="conceive.endShow">${опции([['test', 'после теста'], ['now', 'сразу']], з.endShow === 'now' ? 'now' : 'test')}</select>`)}
      </div>`);
  const пути = раздел(4, 'Пути вынашивания', 'Как растёт потомство: внутри, снаружи и сколько.', `
      ${с.paths.map((п, i) => `<div class="spe-path" data-path="${i}">
        <div class="spe-path-top"><input type="text" class="text_pole" data-f="name" value="${(0,utils .ZD)(п.name || '')}" placeholder="Название пути, например «Кладка»" aria-label="Название пути"><button type="button" class="spe-mini" data-act="del-path" title="Удалить путь" aria-label="Удалить путь">✕</button></div>
        <div class="spe-rows">${(Array.isArray(п.stages) ? п.stages : []).map((э, j) => строкаЭтапа(э, j)).join('')}</div>
        <div class="spe-path-sum">${(0,utils .ZD)(итогПути(п))}</div>
        <button type="button" class="hud-theme-act" data-act="add-stage">➕ Добавить этап</button>
      </div>`).join('') || '<div class="spe-note">Путей нет — беременность пойдёт одним этапом в 9 месяцев.</div>'}
      <div class="spe-lab spe-group-t"><span>Как читать этапы</span>${вопрос('stages')}</div>${пояснение('stages')}
      <button type="button" class="hud-theme-act" data-act="add-path">➕ Добавить путь</button>`, { ключ: 'paths' });
  const ещё = раздел(6, 'Что ещё знать модели', 'Всё остальное — коротко.', `
      <textarea class="text_pole" id="spe-i-notes" data-f="notes" rows="3" placeholder="уход за потомством, формы тела, обычаи" aria-label="Что ещё знать модели">${(0,utils .ZD)(с.notes || '')}</textarea>`, { ключ: 'notes' });
  return `<div class="spe-form">${кто}${цикл}${зачатие}${пути}${разделСамочувствия(с, 5)}${ещё}</div>`;
}






const ПУСТО_КАК_У_ЧЕЛОВЕКА = 'пусто — подсказки как у человека';
const ПУСТО_БЕЗ_ПОДСКАЗОК = 'пусто — без подсказок';
const единица = (u) => (0,i18n .hC)((species .Dz.find(([к]) => к === u) || [, ''])[1]);

function частиЧувств(ч) {
  if (typeof ч === 'string') return { early: ч, mid: '', late: '' };
  const о = ч && typeof ч === 'object' ? ч : {};
  return { early: String(о.early ?? ''), mid: String(о.mid ?? ''), late: String(о.late ?? '') };
}

const фазыЧувств = (с) => (с?.cycle?.on !== false && Array.isArray(с?.cycle?.phases) ? с.cycle.phases : []);
const этапыЧувств = (п) => (п && Array.isArray(п.stages) ? п.stages : []);
const путиЧувств = (с) => (Array.isArray(с?.paths) ? с.paths : []);
const естьЧерновик = (с) => фазыЧувств(с).some(ф => ф && ф.feelDraft !== undefined)
  || путиЧувств(с).some(п => этапыЧувств(п).some(э => э && э.feelDraft !== undefined));


const пустоФазы = (ф) => ((0,species .Yf)(ф || {}) ? ПУСТО_КАК_У_ЧЕЛОВЕКА : ПУСТО_БЕЗ_ПОДСКАЗОК);
const пустоЭтапа = (э) => (э && э.kind === 'incubate' ? ПУСТО_БЕЗ_ПОДСКАЗОК : ПУСТО_КАК_У_ЧЕЛОВЕКА);


function головаЧувств(id, номер, имя, срок, строки, пусто) {
  return `<button type="button" class="spe-feel-head" aria-expanded="false" aria-controls="${id}">
      <span class="spe-idx" aria-hidden="true">${номер}</span>
      <span class="spe-feel-t"><span class="spe-feel-name">${(0,utils .ZD)(имя)}</span>
        <span class="spe-feel-sub"><span>${(0,utils .ZD)(срок)}</span><span class="spe-feel-dots" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i${i < строки.length ? ' class="is-on"' : ''}></i>`).join('')}</span><span class="spe-feel-n">${строки.length ? `${(0,i18n .hC)('признаков')}: ${строки.length}` : ''}</span></span></span>
      <span class="spe-feel-peek${строки.length ? '' : ' is-empty'}">${(0,utils .ZD)(строки[0] || (0,i18n .hC)(пусто))}</span>
      <span class="spe-feel-new">${(0,i18n .hC)('новое')}</span>
      <span class="spe-feel-chev" aria-hidden="true"></span>
    </button>`;
}
function пунктФазы(ф, i) {
  const черн = ф.feelDraft !== undefined;
  const текстФ = String((черн ? ф.feelDraft : ф.feel) ?? '');
  const имя = ф.name || 'Фаза ' + (i + 1);
  const id = `spe-feel-ph${i}`;
  return `<div class="spe-feel-item ${ф.bleed ? 'is-bleed' : ф.fertile ? 'is-fertile' : 'is-plain'}${черн && текстФ !== String(ф.feel ?? '') ? ' is-new' : ''}" data-feel-phase="${i}">
      ${головаЧувств(id, i + 1, имя, `${ф.len?.n ?? 1} ${единица(ф.len?.unit || 'weeks')}`, (0,species .Br)(текстФ), пустоФазы(ф))}
      <div class="spe-feel-body" id="${id}"><div><div class="spe-feel-in">
        <textarea class="text_pole" data-feel="feel" rows="4" aria-label="${(0,utils .ZD)('Самочувствие: ' + имя)}" placeholder="признак на строку, например: днём клонит в сон">${(0,utils .ZD)(текстФ)}</textarea>
      </div></div></div>
    </div>`;
}
function пунктЭтапа(э, i, j) {
  const черн = э.feelDraft !== undefined;
  const ч = частиЧувств(черн ? э.feelDraft : э.feel);
  const было = частиЧувств(э.feel);
  const строки = species .kS.flatMap(([к]) => (0,species .Br)(ч[к]));
  const имя = э.name || 'Этап ' + (j + 1);
  const id = `spe-feel-st${i}-${j}`;
  const от = э.from?.n ?? 1, до = э.to?.n ?? от;
  const срок = `${от === до ? от : от + '–' + до} ${единица(э.from?.unit || 'months')}`;
  return `<div class="spe-feel-item ${э.kind === 'incubate' ? 'is-egg' : 'is-carry'}${черн && species .kS.some(([к]) => ч[к] !== было[к]) ? ' is-new' : ''}" data-feel-path="${i}" data-feel-stage="${j}">
      ${головаЧувств(id, j + 1, имя, срок, строки, пустоЭтапа(э))}
      <div class="spe-feel-body" id="${id}"><div><div class="spe-feel-in">
        <div class="spe-feel-parts" role="tablist" aria-label="Часть этапа">${species .kS.map(([к, часть], x) => `<button type="button" role="tab" class="spe-feel-part${x === 0 ? ' is-on' : ''}${(0,species .Br)(ч[к]).length ? ' is-full' : ''}" data-part="${к}" aria-selected="${x === 0}" aria-controls="${id}-${к}" tabindex="${x === 0 ? 0 : -1}"><span class="spe-feel-pdot" aria-hidden="true"></span>${часть}</button>`).join('')}</div>
        ${species .kS.map(([к, часть], x) => `<textarea class="text_pole" id="${id}-${к}" role="tabpanel" data-feel="${к}" rows="4" aria-label="${(0,utils .ZD)(`Самочувствие: ${имя}, ${часть}`)}" placeholder="${x === 0 ? 'признак на строку; заполните одно начало — оно на весь этап' : 'пусто — возьмёт соседнюю часть'}"${x ? ' hidden' : ''}>${(0,utils .ZD)(ч[к])}</textarea>`).join('')}
      </div></div></div>
    </div>`;
}

function спискиЧувств(с) {
  const фазы = фазыЧувств(с);
  const пути = путиЧувств(с);
  const сЭтапами = пути.filter(п => этапыЧувств(п).length);
  return `${фазы.length ? `<div class="spe-group"><div class="spe-group-t">Фазы цикла</div><div class="spe-feel-list">${фазы.map((ф, i) => пунктФазы(ф || {}, i)).join('')}</div></div>` : ''}
      ${пути.map((п, i) => (сЭтапами.includes(п) ? `<div class="spe-group"><div class="spe-group-t">${(0,utils .ZD)(п.name || 'Путь ' + (i + 1))}</div><div class="spe-feel-list">${этапыЧувств(п).map((э, j) => пунктЭтапа(э || {}, i, j)).join('')}</div></div>` : '')).join('')}
      ${!фазы.length && !сЭтапами.length ? '<div class="spe-note">Фаз и этапов пока нет — сначала заполните цикл или пути вынашивания.</div>' : ''}`;
}
function разделСамочувствия(с, n) {
  const черн = естьЧерновик(с);
  return раздел(n, 'Самочувствие', 'Что вид чувствует в каждой фазе и на каждом этапе.', `
      <div class="spe-feel-gen">
        ${полеСверху('feelNote', 'Пожелания для модели', `<textarea class="text_pole" id="spe-i-feelNote" data-f="feelNote" rows="2" placeholder="например: без тошноты; в эструсе — жар и беспокойство; в конце вынашивания тянет вить гнездо">${(0,utils .ZD)(с.feelNote || '')}</textarea>`)}
        ${строкаПодключения('<button type="button" class="hud-theme-act spe-feel-go" data-act="feel-gen">✨ Придумать самочувствие</button>', 'Кто придумывает')}
        <div class="hud-modal-note spe-feel-state" role="status" hidden></div>
      </div>
      <div class="spe-feel-draft" role="status"${черн ? '' : ' hidden'}>
        <span>Модель предложила самочувствие — поправьте, если нужно, и примите. До «Принять» HUD его не подсказывает.</span>
        <span class="spe-feel-draft-acts"><button type="button" class="hud-theme-act" data-act="feel-accept">✓ Принять</button><button type="button" class="hud-theme-act" data-act="feel-drop">✕ Отменить</button></span>
      </div>
      <div class="spe-feel-lists">${спискиЧувств(с)}</div>`, { ключ: 'feel' });
}


function строкаПодключения(кнопка = '', подпись = 'Кто разбирает') {
  return `<div class="spe-tools spe-lore-conn">
        <label class="spe-lore-pick">${подпись}
          <select class="text_pole spe-lore-profile"></select></label>
        <button type="button" class="spe-mini spe-lore-refresh" title="Обновить список подключений" aria-label="Обновить список подключений">↻</button>
        <label class="spe-lore-tok">Токенов на ответ
          <input type="number" class="text_pole spe-lore-tokens" min="0" step="any" inputmode="numeric"></label>
        ${кнопка}
        ${(0,token_note .g4)('spe-lore-note')}
      </div>`;
}



let открыто = false;
function открытьОкно() {
  if (открыто) return;
  открыто = true;
  try { (0,css_loader .gn)({ ...settings .W0, speciesProfiles: [{}] }); } catch (_) {   }
  let выбран = 0;
  let таймер = 0;
  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay';
  overlay.innerHTML = `<div class="hud-modal hud-species-modal" role="dialog" aria-modal="true" aria-label="Биология видов">
      <div class="hud-modal-head">🧬 Биология видов</div>
      <div class="hud-modal-body">
        <div class="hud-modal-note">Своя биология для нечеловеческих видов. HUD сам ведёт по анкете календарь цикла, беременности и кладки и рисует его вместо человеческого; модель пишет в поле Sp только вид и события. Людей это не касается.</div>
        <div class="spe-tabs" role="tablist" aria-label="Список видов"></div>
        <div class="spe-tools">
          <button type="button" class="hud-theme-act" data-act="new">➕ Новый вид</button>
          <button type="button" class="hud-theme-act" data-act="lore">✨ Из лора</button>
          <button type="button" class="hud-theme-act" data-act="import">📥 Из файла</button>
          <input type="file" accept=".json,application/json" class="spe-file" hidden>
        </div>
        <div class="spe-lore" hidden></div>
        <div class="spe-main"></div>
      </div>
      <div class="hud-modal-foot">
        <button type="button" class="hud-modal-btn" data-act="export">📤 В файл</button>
        <button type="button" class="hud-modal-btn" data-act="delete">Удалить вид</button>
        <button type="button" class="hud-modal-btn save" data-act="close">Готово</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  (0,utils .Rs)(overlay);
  const $ = (s) => overlay.querySelector(s);
  let отменаГенерации = null;
  const сохранить = () => {
    основа?.saveSettings?.();
    обновитьСтроку();
    clearTimeout(таймер);
    таймер = setTimeout(() => { try { основа?.перерисоватьКарточкиЧата?.({ сохранитьВид: true }); } catch (_) {   } }, 600);
  };
  let отменаЧувств = null, строкаЧувств = '';
  const close = () => {
    if (отменаГенерации) отменаГенерации.abort();
    if (отменаЧувств) отменаЧувств.abort();
    открыто = false; overlay.remove(); document.removeEventListener('keydown', поКлавише);
    clearTimeout(таймер);
    try { основа?.перерисоватьКарточкиЧата?.({ сохранитьВид: true }); } catch (_) {   }
  };
  const поКлавише = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', поКлавише);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  const вкладки = () => {
    const с = список();
    $('.spe-tabs').innerHTML = с.length ? с.map((в, i) => `<button type="button" role="tab" class="spe-tab${i === выбран ? ' is-on' : ''}" aria-selected="${i === выбран}" data-tab="${i}">${(0,utils .ZD)((в && в.name) || 'Без названия')}</button>`).join('') : '<span class="spe-note">Видов пока нет. Начните с «Нового вида» или «Из лора».</span>';
    $('[data-act="export"]').disabled = !с.length;
    $('[data-act="delete"]').disabled = !с.length;
  };
  const превью = () => {
    const с = список()[выбран];
    const п = $('.spe-preview');
    if (п && с) п.innerHTML = (0,species_block .Pd)((0,species .kH)(с, выбран));
  };
  const показать = () => {
    const с = список();
    if (выбран >= с.length) выбран = Math.max(0, с.length - 1);
    вкладки();
    $('.spe-main').innerHTML = с.length ? `<div class="spe-layout"><div class="spe-preview" aria-label="Превью"></div>${анкета(с[выбран])}</div>` : '';
    превью();

    const ген = $('.spe-feel-gen');
    if (ген) {
      подключитьВыбор(ген);
      if (отменаЧувств) { кнопкаЧувств('Отменить'); if (строкаЧувств) состояниеЧувств(строкаЧувств); }
    }
  };


  function подключитьВыбор(корень) {
    const профильСписок = корень.querySelector('.spe-lore-profile');
    const токены = корень.querySelector('.spe-lore-tokens');
    if (!профильСписок || !токены) return () => {};


    const заполнить = () => {
      профильСписок.innerHTML = опцииПодключений();
      профильСписок.value = выбранноеПодключение();

      if (профилиПодключений().length && String(settings .W0.speciesLoreProfile || 'hud') !== профильСписок.value) { settings .W0.speciesLoreProfile = профильСписок.value; основа?.saveSettings?.(); }
    };
    заполнить();
    профильСписок.addEventListener('change', () => {
      settings .W0.speciesLoreProfile = профильСписок.value || 'hud'; основа?.saveSettings?.();
      overlay.querySelectorAll('.spe-lore-profile').forEach(s => { if (s !== профильСписок) s.value = профильСписок.value; });
    });
    корень.querySelector('.spe-lore-refresh')?.addEventListener('click', заполнить);
    токены.value = String(токеновЛора());
    токены.addEventListener('change', () => {
      settings .W0.speciesLoreMaxTokens = токеновЛора(токены.value); токены.value = String(settings .W0.speciesLoreMaxTokens); основа?.saveSettings?.();
      overlay.querySelectorAll('.spe-lore-tokens').forEach(t => { if (t !== токены) t.value = токены.value; });
    });
    return заполнить;
  }


  const кнопкаЧувств = (t) => { const к = $('.spe-feel-go'); if (к) к.textContent = t; };
  const состояниеЧувств = (текст) => { строкаЧувств = текст; const s = $('.spe-feel-state'); if (s) { s.hidden = !текст; s.textContent = текст; } };
  const обновитьГолову = (пункт, строки, пусто) => {
    пункт.querySelectorAll('.spe-feel-dots i').forEach((i, k) => i.classList.toggle('is-on', k < строки.length));
    const n = пункт.querySelector('.spe-feel-n');
    if (n) n.textContent = строки.length ? `${(0,i18n .hC)('признаков')}: ${строки.length}` : '';
    const p = пункт.querySelector('.spe-feel-peek');
    if (p) { p.textContent = строки[0] || (0,i18n .hC)(пусто); p.classList.toggle('is-empty', !строки.length); }
  };
  overlay.addEventListener('input', (e) => {
    const поле = e.target;
    if (!поле.matches || !поле.matches('textarea[data-feel]')) return;
    const с = список()[выбран];
    const пункт = поле.closest('.spe-feel-item');
    if (!с || !пункт) return;
    const v = поле.value;
    let строки, пусто;
    if (пункт.dataset.feelPhase !== undefined) {
      const ф = с.cycle?.phases?.[+пункт.dataset.feelPhase];
      if (!ф) return;
      if (ф.feelDraft !== undefined) ф.feelDraft = v; else ф.feel = v;
      строки = (0,species .Br)(v); пусто = пустоФазы(ф);
      пункт.classList.toggle('is-new', ф.feelDraft !== undefined && ф.feelDraft !== String(ф.feel ?? ''));
    } else {
      const э = с.paths?.[+пункт.dataset.feelPath]?.stages?.[+пункт.dataset.feelStage];
      if (!э) return;
      const черн = э.feelDraft !== undefined;
      const ч = { ...частиЧувств(черн ? э.feelDraft : э.feel), [поле.dataset.feel]: v };
      if (черн) э.feelDraft = ч; else э.feel = ч;
      строки = species .kS.flatMap(([к]) => (0,species .Br)(ч[к])); пусто = пустоЭтапа(э);
      пункт.querySelector(`.spe-feel-part[data-part="${поле.dataset.feel}"]`)?.classList.toggle('is-full', (0,species .Br)(v).length > 0);
      const было = частиЧувств(э.feel);
      пункт.classList.toggle('is-new', черн && species .kS.some(([к]) => ч[к] !== было[к]));
    }
    обновитьГолову(пункт, строки, пусто);
    сохранить();
  });

  const выбратьЧасть = (кн, фокус = false) => {
    const пункт = кн.closest('.spe-feel-item');
    пункт.querySelectorAll('.spe-feel-part').forEach(b => { const да = b === кн; b.classList.toggle('is-on', да); b.setAttribute('aria-selected', String(да)); b.tabIndex = да ? 0 : -1; });
    пункт.querySelectorAll('textarea[data-feel]').forEach(t => { t.hidden = t.dataset.feel !== кн.dataset.part; });
    if (фокус) кн.focus();
  };

  overlay.addEventListener('keydown', (e) => {
    const кн = e.target.closest?.('.spe-feel-part');
    if (!кн || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    const все = [...кн.parentElement.querySelectorAll('.spe-feel-part')];
    const i = все.indexOf(кн);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? все.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + все.length) % все.length;
    выбратьЧасть(все[j], true);
  }, true);


  const принятьЧувства = (с, принять) => {
    const видно = new Set([...фазыЧувств(с), ...путиЧувств(с).flatMap(этапыЧувств)]);
    const снять = (x) => { if (x && x.feelDraft !== undefined) { if (принять && видно.has(x)) x.feel = x.feelDraft; delete x.feelDraft; } };
    (Array.isArray(с.cycle?.phases) ? с.cycle.phases : []).forEach(снять);
    for (const п of Array.isArray(с.paths) ? с.paths : []) (п && Array.isArray(п.stages) ? п.stages : []).forEach(снять);
  };


  const перерисоватьЧувства = () => {
    const с = список()[выбран], к = $('.spe-feel-lists');
    if (!с || !к) return;
    const ключ = (x) => (x.dataset.feelPhase !== undefined ? 'ф' + x.dataset.feelPhase : 'э' + x.dataset.feelPath + '-' + x.dataset.feelStage);
    const откр = new Set([...к.querySelectorAll('.spe-feel-item.is-open')].map(ключ));
    к.innerHTML = спискиЧувств(с);
    к.querySelectorAll('.spe-feel-item').forEach(x => { if (откр.has(ключ(x))) { x.classList.add('is-open'); x.querySelector('.spe-feel-head')?.setAttribute('aria-expanded', 'true'); } });
    const бар = $('.spe-feel-draft');
    if (бар) бар.hidden = !естьЧерновик(с);
  };


  async function придуматьЧувства() {
    if (отменаЧувств) { отменаЧувств.abort(); return; }
    const с = список()[выбран];
    if (!с) return;
    const в = (0,species .kH)(с, выбран);
    const фазы = в.cycle.on ? в.cycle.phases : [];

    if (String(settings .W0.speciesLoreProfile || 'hud') === 'hud') {
      const можно = await (0,profile_guard .pG)('regenProfileId', { список: [...overlay.querySelectorAll('.spe-lore-profile')].find(у => у.offsetParent) });
      if (!можно || !overlay.isConnected || отменаЧувств) return;
      if (список()[выбран] !== с) return;
    }


    const целиФаз = в.cycle.on ? фазыЧувств(с) : [];
    const целиЭтапов = путиЧувств(с).map(этапыЧувств);
    const сЭтапами = целиЭтапов.some(ст => ст.length);
    if (!фазы.length && !сЭтапами) { основа?.showHudToast?.('warning', 'Нечего описывать', 'Сначала заполните фазы цикла или пути вынашивания.'); return; }
    const ctx = window.SillyTavern?.getContext?.();
    const куда = подключениеЛора(ctx);
    if (куда.ошибка) { основа?.showHudToast?.('error', 'Подключение не найдено', куда.ошибка); return; }
    if (!куда.профиль && (!ctx || typeof ctx.generateRaw !== 'function')) { основа?.showHudToast?.('error', 'Модель недоступна', 'SillyTavern не отдал функцию генерации.'); return; }
    const отмена = new AbortController();
    отменаЧувств = отмена;
    кнопкаЧувств('Отменить');
    const кто = куда.профиль ? `Подключение «${куда.имя}»` : 'Модель чата';
    состояниеЧувств(`${кто}: запрос ушёл. Признаки придут черновиком — их можно будет поправить.`);
    let секунд = 0;
    const тик = setInterval(() => { секунд++; состояниеЧувств(`${кто} придумывает самочувствие… ${секунд} с.`); }, 1000);
    window.__tavernOSHudSkipInject = (window.__tavernOSHudSkipInject || 0) + 1;
    let таймерОжидания = 0;
    try {
      const raw = await Promise.race([
        запросРазбора(ctx, куда, запросСамочувствия(в, String(с.feelNote || '')), токеновЛора(), отмена.signal, СИСТЕМА_ЧУВСТВ),
        new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error('модель молчит дольше 180 с')); отмена.abort(); }, 180000); }),
        new Promise((_, reject) => отмена.signal.addEventListener('abort', () => reject(new DOMException('Отменено', 'AbortError')), { once: true })),
      ]).finally(() => clearTimeout(таймерОжидания));
      const итог = разобратьСамочувствие(raw, в);

      const записи = [];
      if (итог) {
        итог.phases.forEach((t, i) => { const ф = целиФаз[i]; if (t && ф && typeof ф === 'object') записи.push([ф, t]); });
        итог.paths.forEach((ст, i) => ст.forEach((ч, j) => { const э = целиЭтапов[i]?.[j]; if (ч && э && typeof э === 'object') записи.push([э, { early: ч.early || '', mid: ч.mid || '', late: ч.late || '' }]); }));
      }
      if (!записи.length) throw new Error('модель ответила не списком признаков');

      принятьЧувства(с, false);
      for (const [x, ч] of записи) x.feelDraft = ч;
      состояниеЧувств('');
      const остался = список().includes(с);
      if (список()[выбран] === с) показать();
      сохранить();
      if (остался) основа?.showHudToast?.('success', 'Самочувствие готово', список()[выбран] === с ? 'Это черновик: поправьте признаки и нажмите «Принять».' : `Черновик ждёт в анкете «${с.name || 'вида'}»: поправьте признаки и нажмите «Принять».`);
    } catch (err) {
      состояниеЧувств(err && err.name === 'AbortError' ? 'Отменено.' : 'Не получилось: ' + String(err && err.message || err));
    } finally {
      clearInterval(тик);
      window.__tavernOSHudSkipInject = Math.max(0, (window.__tavernOSHudSkipInject || 1) - 1);
      отменаЧувств = null;
      кнопкаЧувств('✨ Придумать самочувствие');
    }
  }
  показать();


  const задать = (о, путь, значение) => {
    const ч = путь.split('.');
    let x = о;
    for (let i = 0; i < ч.length - 1; i++) { if (!x[ч[i]] || typeof x[ч[i]] !== 'object') x[ч[i]] = {}; x = x[ч[i]]; }
    x[ч[ч.length - 1]] = значение;
  };
  const значениеПоля = (поле) => поле.type === 'checkbox' ? поле.checked : поле.type === 'number' ? числоВ(поле.value, 0) : поле.value;
  const правка = (e) => {
    const поле = e.target;
    const с = список()[выбран];

    if (!с || !поле.closest('.spe-form') || (!поле.dataset.f && !поле.dataset.need)) return;
    if (поле.dataset.need) {
      const н = new Set(с.cycle?.early?.need || []);
      поле.checked ? н.add(поле.dataset.need) : н.delete(поле.dataset.need);
      задать(с, 'cycle.early.need', [...н]);
    } else if (поле.dataset.f) {
      const ф = поле.closest('[data-phase]'), э = поле.closest('[data-stage]'), п = поле.closest('[data-path]');
      const v = значениеПоля(поле);
      if (ф) задать(с.cycle.phases[+ф.dataset.phase], поле.dataset.f, v);
      else if (э && п) {
        const этап = с.paths[+п.dataset.path].stages[+э.dataset.stage];
        if (поле.dataset.f === 'unit') { задать(этап, 'from.unit', v); задать(этап, 'to.unit', v); }
        else if (поле.dataset.f === 'from.n' || поле.dataset.f === 'to.n') { задать(этап, поле.dataset.f, v); этап.from.unit = этап.from.unit || 'months'; этап.to.unit = этап.from.unit; }
        else задать(этап, поле.dataset.f, v);
      } else if (п) задать(с.paths[+п.dataset.path], поле.dataset.f, v);
      else задать(с, поле.dataset.f, v);
      if (поле.dataset.f === 'word' && e.type === 'change') { с.word = (0,species .Bj)(поле.value); поле.value = с.word; }
      if (поле.dataset.f === 'name' && !ф && !э && !п) вкладки();
      if (поле.dataset.f === 'cycle.on') поле.closest('.spe-sec')?.classList.toggle('is-off', !v);
      if (поле.dataset.f === 'conceive.when') { const у = поле.closest('.spe-try')?.querySelector('.spe-cond'); if (у) у.hidden = v !== 'cond'; }
      const сумма = поле.closest('[data-path]')?.querySelector('.spe-path-sum');
      if (сумма && п) сумма.textContent = итогПути(с.paths[+п.dataset.path]);

      if ((ф || п || поле.dataset.f === 'cycle.on') && e.type === 'change') перерисоватьЧувства();
    }
    превью();
    сохранить();
  };
  overlay.addEventListener('input', (e) => { if (e.target.matches('.spe-form input:not([type="checkbox"]), .spe-form textarea')) правка(e); });
  overlay.addEventListener('change', (e) => { if (e.target.matches('.spe-form select, .spe-form input[type="checkbox"], .spe-form input[data-f="word"], .spe-form [data-phase] input[data-f], .spe-form [data-path] input[data-f]')) правка(e); });

  overlay.addEventListener('click', async (e) => {

    const вопросик = e.target.closest('.spe-q');
    if (вопросик) {
      const откр = вопросик.getAttribute('aria-expanded') !== 'true';
      вопросик.setAttribute('aria-expanded', String(откр));
      вопросик.classList.toggle('is-open', откр);
      overlay.querySelector('#' + вопросик.getAttribute('aria-controls'))?.classList.toggle('is-open', откр);
      return;
    }
    const вк = e.target.closest('[data-tab]');
    if (вк) { выбран = +вк.dataset.tab; показать(); return; }

    const гол = e.target.closest('.spe-feel-head');
    if (гол) {
      const пункт = гол.closest('.spe-feel-item');
      const откр = !пункт.classList.contains('is-open');
      пункт.classList.toggle('is-open', откр);
      гол.setAttribute('aria-expanded', String(откр));
      return;
    }
    const частьКн = e.target.closest('.spe-feel-part');
    if (частьКн) { выбратьЧасть(частьКн); return; }
    const кн = e.target.closest('[data-act]');
    if (!кн) return;
    const act = кн.dataset.act;
    const с = список()[выбран];
    if (act === 'close') return close();
    if (act === 'new') { список().push((0,species .mF)()); выбран = список().length - 1; показать(); сохранить(); $('.spe-form input[data-f="name"]')?.focus(); return; }
    if (act === 'import') return $('.spe-file').click();
    if (act === 'export') return выгрузить(с);
    if (act === 'lore') return панельЛора();
    if (act === 'delete' && с) {
      const { уверены } = await Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./confirm-erase.js"));
      if (!await уверены({ что: с.name || 'этот вид', текст: 'Анкета пропадёт; у этого вида в карточках снова станет человеческая биология.' })) return;
      settings .W0.speciesProfiles = список().filter(x => x !== с);
      показать(); сохранить(); return;
    }
    if (!с) return;
    if (act === 'feel-gen') return придуматьЧувства();
    if (act === 'feel-accept') {
      принятьЧувства(с, true); показать(); сохранить();
      основа?.showHudToast?.('success', 'Самочувствие принято', 'HUD будет подсказывать эти признаки, когда фаза или этап идут.');
      return;
    }
    if (act === 'feel-drop') {
      const { уверены } = await Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./confirm-erase.js"));
      if (!await уверены({ что: 'черновик самочувствия', текст: 'Признаки, которые предложила модель, пропадут. Принятое раньше останется.' })) return;
      принятьЧувства(с, false); показать(); сохранить();
      return;
    }
    const ф = кн.closest('[data-phase]'), п = кн.closest('[data-path]'), э = кн.closest('[data-stage]');
    if (act === 'add-phase') с.cycle.phases.push({ name: '', len: { n: 2, unit: 'weeks' }, fertile: false, bleed: false });
    else if (act === 'del-phase' && ф) с.cycle.phases.splice(+ф.dataset.phase, 1);
    else if ((act === 'up' || act === 'down') && ф) { const i = +ф.dataset.phase, j = act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= с.cycle.phases.length) return; [с.cycle.phases[i], с.cycle.phases[j]] = [с.cycle.phases[j], с.cycle.phases[i]]; }
    else if (act === 'add-path') с.paths.push({ name: '', stages: [{ name: 'Вынашивание', from: { n: 9, unit: 'months' }, to: { n: 9, unit: 'months' }, kind: 'carry', temp: false }] });
    else if (act === 'del-path' && п) с.paths.splice(+п.dataset.path, 1);
    else if (act === 'add-stage' && п) { const путь = с.paths[+п.dataset.path]; путь.stages = Array.isArray(путь.stages) ? путь.stages : []; путь.stages.push({ name: '', from: { n: 1, unit: 'months' }, to: { n: 1, unit: 'months' }, kind: путь.stages.length ? 'incubate' : 'carry', temp: false }); }
    else if (act === 'del-stage' && п && э) с.paths[+п.dataset.path].stages.splice(+э.dataset.stage, 1);
    else return;
    показать(); сохранить();
  });


  $('.spe-file').addEventListener('change', async (e) => {
    const файл = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!файл) return;
    try {
      const данные = JSON.parse(await файл.text());


      const книга = книгаИзФайла(данные);
      if (книга) {
        const итог = лорДляВида(записиИзКниги(книга));
        if (!итог.текст) throw new Error('в лорбуке нет включённых записей с текстом');
        const имя = файл.name.replace(/\.json$/i, '');
        вставитьЛор(панельЛора(true), итог, имя);
        основа?.showHudToast?.('info', 'Это лорбук, а не анкета', 'Его текст стоит в «Из лора». Нажмите «Разобрать моделью» — модель соберёт анкету вида.');
        return;
      }
      const виды = Array.isArray(данные?.profiles) ? данные.profiles : Array.isArray(данные) ? данные : [данные];
      const годные = виды.filter(в => в && typeof в === 'object' && (в.name || в.word));
      if (!годные.length) throw new Error('в файле нет анкет вида');
      for (const в of годные) {
        const новый = { ...в, id: 'spc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) };

        принятьЧувства(новый, false);
        список().push(новый);
      }
      выбран = список().length - 1;
      показать(); сохранить();
      основа?.showHudToast?.('success', 'Вид добавлен', годные.map(в => в.name || в.word).join(', '));
    } catch (err) {
      основа?.showHudToast?.('error', 'Не получилось прочитать файл', String(err && err.message || err));
    }
  });

  function выгрузить(с) {
    if (!с) return;
    const в = (0,species .kH)(с, выбран);
    delete в.rx; delete в.кто;
    const текст = JSON.stringify({ tavernosSpecies: 1, profiles: [в] }, null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([текст], { type: 'application/json' }));
    a.download = `species-${в.word || 'vid'}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }



  function панельЛора(открыть = false) {
    const п = $('.spe-lore');
    if (!п.hidden) { if (!открыть) п.hidden = true; return п; }
    п.hidden = false;
    п.innerHTML = `<label class="spe-wide">Текст о биологии вида — вставьте лор или возьмите из карточки и лорбука
        <textarea class="text_pole spe-lore-text" rows="7" placeholder="Цикл, эструс, беременность, кладка, инкубация — всё, что есть в лоре"></textarea></label>
      <div class="spe-tools spe-lore-src">
        <label class="spe-lore-pick">Откуда взять
          <select class="text_pole spe-lore-book"><option value="">Карточка и лорбуки этого чата</option></select></label>
        <button type="button" class="hud-theme-act spe-lore-world">📖 Взять текст</button>
      </div>
      ${строкаПодключения('<button type="button" class="hud-theme-act spe-lore-go">✨ Разобрать моделью</button>')}
      <div class="hud-modal-note spe-lore-state" hidden></div>`;

    const заполнить = подключитьВыбор(п);
    const выбор = п.querySelector('.spe-lore-book');

    списокЛорбуков().then((имена) => {
      if (!выбор.isConnected) return;
      выбор.insertAdjacentHTML('beforeend', имена.map(н => `<option value="${(0,utils .ZD)(н)}">📖 ${(0,utils .ZD)(н)}</option>`).join(''));
    });
    п.querySelector('.spe-lore-world').addEventListener('click', async (e) => {
      const кн = e.currentTarget;
      const книга = выбор.value;
      кн.disabled = true;
      try {
        const записи = книга ? записиИзКниги(await загрузитьЛорбук(книга)) : await записиЧата();
        const итог = лорДляВида(записи);
        if (!итог.текст) {
          основа?.showHudToast?.('warning', 'Ничего не нашлось', книга ? 'В этом лорбуке нет включённых записей с текстом.' : 'В карточке и лорбуках этого чата нет текста. Выберите лорбук в списке или вставьте лор вручную.');
          return;
        }
        вставитьЛор(п, итог, книга);
      } catch (err) { основа?.showHudToast?.('error', 'Не получилось', String(err && err.message || err)); }
      finally { кн.disabled = false; }
    });
    const кнопка = п.querySelector('.spe-lore-go');
    кнопка.addEventListener('click', async () => {
      if (отменаГенерации) { отменаГенерации.abort(); return; }
      const лор = п.querySelector('.spe-lore-text').value.trim();
      if (!лор) { основа?.showHudToast?.('error', 'Нечего разбирать', 'Сначала вставьте текст о виде.'); return; }

      if (String(settings .W0.speciesLoreProfile || 'hud') === 'hud') {
        const можно = await (0,profile_guard .pG)('regenProfileId', { список: п.querySelector('.spe-lore-profile') });
        if (!можно || !overlay.isConnected || отменаГенерации) return;
        заполнить();
      }
      const ctx = window.SillyTavern?.getContext?.();
      const куда = подключениеЛора(ctx);
      if (куда.ошибка) { основа?.showHudToast?.('error', 'Подключение не найдено', куда.ошибка); заполнить(); return; }
      if (!куда.профиль && (!ctx || typeof ctx.generateRaw !== 'function')) { основа?.showHudToast?.('error', 'Модель недоступна', 'SillyTavern не отдал функцию генерации.'); return; }
      const состояние = п.querySelector('.spe-lore-state');
      const отмена = new AbortController();
      отменаГенерации = отмена;
      кнопка.textContent = 'Отменить';
      состояние.hidden = false;
      let секунд = 0;
      const кто = куда.профиль ? `Подключение «${куда.имя}»` : 'Модель чата';
      состояние.textContent = `${кто}: запрос ушёл. Анкета появится новым видом — её можно будет поправить.`;
      const тик = setInterval(() => { секунд++; состояние.textContent = `${кто} разбирает лор… ${секунд} с.`; }, 1000);
      window.__tavernOSHudSkipInject = (window.__tavernOSHudSkipInject || 0) + 1;
      let таймерОжидания = 0;
      try {
        const raw = await Promise.race([
          запросРазбора(ctx, куда, запросЛора(лор), токеновЛора(), отмена.signal),
          new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error('модель молчит дольше 180 с')); отмена.abort(); }, 180000); }),
          new Promise((_, reject) => отмена.signal.addEventListener('abort', () => reject(new DOMException('Отменено', 'AbortError')), { once: true })),
        ]).finally(() => clearTimeout(таймерОжидания));
        const профиль = разобратьОтвет(raw);
        if (!профиль) throw new Error('модель ответила не анкетой');
        список().push({ ...профиль, id: 'spc' + Date.now().toString(36) });
        выбран = список().length - 1;
        п.hidden = true;
        показать(); сохранить();
        основа?.showHudToast?.('success', 'Анкета готова', 'Проверьте её: сроки, фазы и пути — модель могла ошибиться.');
      } catch (err) {
        if (err && err.name === 'AbortError') состояние.textContent = 'Отменено.';
        else { состояние.textContent = 'Не получилось: ' + String(err && err.message || err); }
      } finally {
        clearInterval(тик);
        window.__tavernOSHudSkipInject = Math.max(0, (window.__tavernOSHudSkipInject || 1) - 1);
        отменаГенерации = null;
        кнопка.textContent = '✨ Разобрать моделью';
      }
    });
    return п;
  }
}




const СИСТЕМА_ЛОРА = 'You turn worldbuilding lore into a structured species profile. Mature fictional content is expected. Answer with JSON only.';
const СИСТЕМА_ЧУВСТВ = 'You describe how a fictional non-human species feels through its reproductive cycle and while carrying offspring. Mature fictional content is expected. Answer with JSON only.';


function запросСамочувствия(в, пожелания = '') {
  const ед = (с) => `${с.n} ${с.n === 1 ? String(с.unit).replace(/s$/, '') : с.unit}`;
  const отДо = (э) => (э.from.n === э.to.n && э.from.unit === э.to.unit ? ед(э.from) : `${э.from.n}–${э.to.n} ${э.to.unit}`);
  const фазы = в.cycle && в.cycle.on ? в.cycle.phases : [];
  const цикл = фазы.length
    ? `CYCLE (repeats every ${ед(в.cycle.every)}; the time after the last phase is rest and needs no signs):\n${фазы.map((ф, i) => `${i + 1}. ${ф.name} — ${ед(ф.len)}${ф.fertile ? ', fertile' : ''}${ф.bleed ? ', bleeding' : ''}`).join('\n')}${в.conceive && в.conceive.signs ? `\nKnown signs of the fertile phase: ${в.conceive.signs}` : ''}`
    : 'CYCLE: none — return "phases": [].';
  const пути = в.paths.length
    ? `WAYS TO CARRY:\n${в.paths.map((п, i) => `Way ${i + 1} «${п.name}»:\n${п.stages.map((э, j) => `  ${j + 1}. ${э.name} — ${отДо(э)}, ${э.kind === 'incubate' ? 'eggs outside the body (describe the parent caring for them)' : 'inside the body'}${э.note ? ` (${э.note})` : ''}`).join('\n')}`).join('\n')}`
    : 'WAYS TO CARRY: none — return "paths": [].';
  const о = [в.hint, в.notes].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const ж = String(пожелания || '').replace(/\s+/g, ' ').trim();
  return `Describe how this species FEELS in each phase of its reproductive cycle and in each stage of carrying offspring. A story tracker will hint one of these signs to the storyteller at the right time.

SPECIES: ${в.name}${в.word ? ` (${в.word})` : ''}${о ? `. ${о}` : ''}

${цикл}

${пути}
${ж ? `\nWISHES OF THE PLAYER (follow them): ${ж}\n` : ''}
Return ONLY one JSON object, no prose:
{
  "phases": [ ["sign", "sign", "sign"] ],
  "paths": [ [ { "early": ["sign"], "mid": ["sign"], "late": ["sign"] } ] ]
}
- "phases": one array per cycle phase, in the order above (${фазы.length} in all).
- "paths": one array per way to carry, in the order above; inside it one object per stage, in order; early / mid / late — the start, middle and end of that stage.
- 3–5 signs per phase and per part of a stage. Each sign is short (under 12 words) and concrete: body sensations, appetite, sleep, mood, smell, behaviour — what the body feels or others can notice.
- Follow the profile and the wishes; where they are silent, stay plausible for this species and close to familiar biology. No blushing clichés, no numbering, no emoji.
- Write the signs in the language of the species and phase names above.`;
}





function разобратьСамочувствие(raw, в) {
  const s = текстОтветаЛора(raw ?? '').replace(/<think>[\s\S]*?<\/think>/gi, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a || !в) return null;
  let о;
  try { о = JSON.parse(s.slice(a, b + 1)); } catch (_) {
    try { о = JSON.parse(s.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch (__) { return null; }
  }
  if (!о || typeof о !== 'object') return null;
  const вТекст = (x) => (0,species .Br)((Array.isArray(x) ? x : typeof x === 'string' ? [x] : [])
    .map(y => (typeof y === 'string' ? y : (y && typeof y === 'object' && (y.sign || y.text)) || '')).join('\n')).join('\n');
  const фазыО = Array.isArray(о.phases) ? о.phases : [];
  const phases = (в.cycle && в.cycle.on ? в.cycle.phases : []).map((ф, i) => {
    const x = фазыО[i];
    return вТекст(x && typeof x === 'object' && !Array.isArray(x) ? (x.signs || x.feel) : x);
  });
  const путиО = Array.isArray(о.paths) ? о.paths : [];
  const paths = в.paths.map((п, i) => {
    const ст = Array.isArray(путиО[i]) ? путиО[i] : Array.isArray(путиО[i]?.stages) ? путиО[i].stages : [];
    return п.stages.map((э, j) => {
      const x = ст[j];
      const ч = x && typeof x === 'object' && !Array.isArray(x)
        ? { early: вТекст(x.early), mid: вТекст(x.mid), late: вТекст(x.late) }
        : { early: вТекст(x), mid: '', late: '' };
      return ч.early || ч.mid || ч.late ? ч : null;
    });
  });
  if (!phases.some(Boolean) && !paths.some(п => п.some(Boolean))) return null;
  return { phases, paths };
}


function токеновЛора(v = settings .W0.speciesLoreMaxTokens) {
  return (0,utils .tk)(v, 2000);
}

function профилиПодключений(ctx = window.SillyTavern?.getContext?.()) {
  try {
    const p = ctx?.ConnectionManagerRequestService?.getSupportedProfiles?.();
    if (Array.isArray(p) && p.length) return p;
  } catch (_) {   }
  const cm = ctx?.extensionSettings?.connectionManager;
  return Array.isArray(cm?.profiles) ? cm.profiles : [];
}








function подключениеЛора(ctx, выбор = settings .W0.speciesLoreProfile, профили = профилиПодключений(ctx)) {
  const в = String(выбор || 'hud');
  const id = в === 'hud' ? String(settings .W0.regenProfileId || '') : в === 'chat' ? '' : в;
  if (!id) return { профиль: '', имя: '' };
  const п = (профили || []).find(x => x && String(x.id) === id);
  const естьСлужба = typeof ctx?.ConnectionManagerRequestService?.sendRequest === 'function';
  if (в === 'hud' && (!п || !естьСлужба)) return { профиль: '', имя: '' };
  if (!п) return { профиль: '', имя: '', ошибка: 'Выбранного подключения больше нет в Таверне. Выберите другое в «Кто разбирает».' };
  if (!естьСлужба) return { профиль: '', имя: '', ошибка: 'В этой Таверне нет Connection Manager — выберите «Модель чата».' };
  return { профиль: id, имя: п.name || id };
}

function выбранноеПодключение() {
  const в = String(settings .W0.speciesLoreProfile || 'hud');
  if (в === 'hud' || в === 'chat') return в;
  return профилиПодключений().some(p => String(p.id) === в) ? в : 'hud';
}

function опцииПодключений() {
  const профили = профилиПодключений();
  const hudId = String(settings .W0.regenProfileId || '');
  const hudП = hudId && профили.find(p => String(p.id) === hudId);
  const какHud = hudП ? `Как у HUD — ${hudП.name || hudП.id}` : 'Как у HUD — модель чата';
  return `<option value="hud">${(0,utils .ZD)(какHud)}</option><option value="chat">Модель чата</option>`
    + профили.map(p => `<option value="${(0,utils .ZD)(String(p.id))}">${(0,utils .ZD)(p.name || p.id)}</option>`).join('');
}

function запросРазбора(ctx, куда, prompt, токены, signal, система = СИСТЕМА_ЛОРА) {
  if (куда.профиль) {
    return ctx.ConnectionManagerRequestService.sendRequest(куда.профиль, [{ role: 'system', content: система }, { role: 'user', content: prompt }], токены || (0,utils .LC)(ctx) || 2000,
      { stream: false, extractData: true, includePreset: false, includeInstruct: true, signal });
  }
  return (0,utils .b)(ctx, { prompt, systemPrompt: система, responseLength: токены, signal });
}



function текстОтветаЛора(raw) {
  if (typeof raw === 'string') return raw;
  if (!raw || typeof raw !== 'object') return '';
  const основной = typeof raw.content === 'string' ? raw.content
    : Array.isArray(raw.content) ? raw.content.map(c => (c && c.text) || '').join('')
      : (raw.text || raw.choices?.[0]?.message?.content || raw.choices?.[0]?.text || '');
  if (String(основной).includes('{')) return String(основной);
  const мысли = raw.reasoning || raw.reasoning_content || raw.choices?.[0]?.message?.reasoning_content || '';
  return String(мысли).includes('{') ? String(мысли) : String(основной || '');
}




function записиИзКниги(данные) {
  const e = данные && данные.entries;
  const все = Array.isArray(e) ? e : (e && typeof e === 'object' ? Object.values(e) : []);
  return все.filter(з => з && typeof з === 'object' && !з.disable && з.enabled !== false && String(з.content || '').trim())
    .map(з => ({ название: String(з.comment || з.name || '').trim(), текст: String(з.content).trim() }));
}


function книгаИзФайла(данные) {
  if (!данные || typeof данные !== 'object' || Array.isArray(данные) || данные.profiles || данные.tavernosSpecies) return null;
  if (данные.entries && typeof данные.entries === 'object') return данные;
  const к = данные.data && данные.data.character_book;
  if (к && к.entries) return к;
  return null;
}


const ПРО_РАЗМНОЖЕНИЕ = /цикл|эструс|течк|овуляц|менстру|беремен|вынаш|зачат|зароды|эмбрион|кладк|яйц|инкубац|вылуп|рожд|роды|родов|потомств|размнож|гнезд|детёныш|младен|cycle|estrus|oestrus|ovulat|menstru|pregnan|gestat|concept|fertil|embryo|clutch|\beggs?\b|incubat|hatch|birth|offspring|breed|reproduct|litter|nest|infant|newborn|mating/gi;






function лорДляВида(записи, предел = Infinity) {

  const были = new Set();
  const список = (Array.isArray(записи) ? записи : []).filter((з) => {
    const т = з && String(з.текст || '').trim();
    if (!т || были.has(т)) return false;
    были.add(т); return true;
  });
  const счёт = (з) => (String(з.название || '').match(ПРО_РАЗМНОЖЕНИЕ) || []).length * 3 + (String(з.текст).match(ПРО_РАЗМНОЖЕНИЕ) || []).length;
  const кусок = (з) => (з.название ? `## ${з.название}\n` : '') + String(з.текст).trim();
  const порядок = список.map((з, i) => ({ i, с: счёт(з), т: кусок(з) })).sort((а, б) => б.с - а.с || а.i - б.i);
  const взятые = [];
  let длина = 0;
  for (const з of порядок) {
    const плюс = з.т.length + (взятые.length ? 2 : 0);
    if (длина + плюс > предел) {

      if (!взятые.length) { взятые.push({ ...з, т: з.т.slice(0, предел) }); длина = предел; }
      continue;
    }
    взятые.push(з); длина += плюс;
  }
  взятые.sort((а, б) => а.i - б.i);
  return { текст: взятые.map(з => з.т).join('\n\n'), взято: взятые.length, всего: список.length };
}


async function списокЛорбуков() {
  let имена = [];
  try { const wi = await import(  new URL('/scripts/world-info.js', __hudUrl("species-ui.js")).href); if (Array.isArray(wi.world_names)) имена = wi.world_names.slice(); } catch (_) {   }
  if (!имена.length) {
    try {
      const ctx = window.SillyTavern?.getContext?.();
      const заголовки = typeof ctx?.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' };
      const r = await fetch('/api/settings/get', { method: 'POST', headers: заголовки, body: '{}' });
      const д = r.ok ? await r.json() : null;
      if (Array.isArray(д?.world_names)) имена = д.world_names.slice();
    } catch (_) {   }
  }
  return [...new Set(имена.filter(н => typeof н === 'string' && н))].sort((а, б) => а.localeCompare(б));
}

async function загрузитьЛорбук(имя) {
  const ctx = window.SillyTavern?.getContext?.();
  try { if (typeof ctx?.loadWorldInfo === 'function') { const д = await ctx.loadWorldInfo(имя); if (д) return д; } } catch (_) {   }
  const заголовки = typeof ctx?.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const r = await fetch('/api/worldinfo/get', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: имя }), cache: 'no-cache' });
  if (!r.ok) throw new Error('Таверна не отдала лорбук «' + имя + '»');
  return r.json();
}



async function записиЧата() {
  const { подтянутьЛор, записиЛора } = await Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./render/canon.js"));
  try { await подтянутьЛор({ заново: true }); } catch (_) {   }
  const ctx = window.SillyTavern?.getContext?.();
  const карточки = Array.isArray(ctx?.characters) ? ctx.characters : [];
  let свои = [];
  try {
    const г = ctx?.groupId != null && Array.isArray(ctx.groups) ? ctx.groups.find(x => x && String(x.id) === String(ctx.groupId)) : null;
    свои = г && Array.isArray(г.members) ? карточки.filter(c => c && г.members.includes(c.avatar))
      : (ctx?.characterId != null && карточки[ctx.characterId] ? [карточки[ctx.characterId]] : []);
  } catch (_) { свои = []; }
  const записи = [];
  for (const c of свои) {
    for (const к of ['description', 'personality', 'scenario']) {
      const т = String((c.data && c.data[к]) || c[к] || '').trim();
      if (т) записи.push({ название: '', текст: т });
    }
  }
  for (const з of записиЛора()) записи.push({ название: з.название, текст: з.текст });
  return записи;
}



function вставитьЛор(п, итог, книга) {
  п.querySelector('.spe-lore-text').value = итог.текст;
  const с = п.querySelector('.spe-lore-state');
  с.hidden = false;
  const откуда = книга ? `Из «${книга}»` : 'Из карточки и лорбуков чата';
  с.textContent = итог.взято < итог.всего
    ? `${откуда} взято записей: ${итог.взято} из ${итог.всего}. Сначала про цикл и потомство, остальное не влезло. Текст можно поправить, потом «Разобрать моделью».`
    : `${откуда} взято записей: ${итог.взято}. Текст можно поправить, потом «Разобрать моделью».`;
}


function запросЛора(лор) {
  return `Read the lore below about a non-human species and fill in its reproductive profile for a story tracker.

Return ONLY one JSON object, no prose, in exactly this shape:
{
  "name": "species name in the language of the lore, e.g. Химеры",
  "word": "one latin lowercase word for the species, e.g. chimera",
  "hint": "one or two sentences on what this species is (language of the lore)",
  "males": false,
  "cycle": {
    "on": true,
    "every": { "n": 1, "unit": "years" },
    "phases": [ { "name": "Эструс", "len": { "n": 1, "unit": "months" }, "fertile": true, "bleed": false } ],
    "early": { "on": true, "need": ["calm", "fed", "healthy", "warm", "partner"] },
    "chanceIn": 60,
    "chanceOut": 2
  },
  "litter": { "min": 1, "max": 4, "resorb": true },
  "conceive": { "signs": "how the fertile phase shows (language of the lore)", "when": "any", "cond": "", "once": false, "endOnTry": false, "endAfter": 0 },
  "paths": [
    { "id": "live", "name": "Живорождение", "stages": [ { "name": "Вынашивание", "from": { "n": 9, "unit": "months" }, "to": { "n": 9, "unit": "months" }, "kind": "carry", "temp": false } ] },
    { "id": "egg", "name": "Яйцекладка", "stages": [
      { "name": "Формирование оболочек", "from": { "n": 3, "unit": "months" }, "to": { "n": 6, "unit": "months" }, "kind": "carry", "temp": false },
      { "name": "Инкубация", "from": { "n": 2, "unit": "months" }, "to": { "n": 4, "unit": "months" }, "kind": "incubate", "temp": true } ] }
  ],
  "notes": "anything else the story should know: care for the young, body forms, customs — short (language of the lore)"
}

Rules:
- males: true ONLY if the lore says males of this species have the cycle or carry offspring too.
- List every phase, path and stage the lore names, however many there are; keep names whole.
- units: "days", "weeks", "months" or "years".
- cycle.phases: the phases in order from the start of a cycle (estrus, luteal, menstruation…); the rest of the cycle until the next one is rest — do not add it. fertile: true for the phase when conception is possible; bleed: true for bleeding.
- cycle.early: when the fertile phase can also come early under good conditions; need lists only the conditions the lore names, from: calm (low stress), fed, healthy, warm (good climate), partner (a partner, courtship, intimacy).
- litter: how many embryos; resorb: true if some can stop developing and resorb.
- conceive: signs — body signs of the fertile phase, short. when "cond" + cond (short, language of the lore) — ONLY if the lore says conception needs a specific event or condition (otherwise "any", cond ""). once: true if the lore says one attempt per fertile phase decides (quality, not quantity). endOnTry: true if the fertile phase ends right after an attempt. endAfter: days the fertile phase still lasts after conception (implantation), 0 if the lore does not say.
- paths: every way offspring can develop. kind "carry" — inside the mother; "incubate" — outside (eggs). A carry stage followed by an incubate stage means the eggs are laid between them. temp: true if temperature decides the sex in that stage.
- If the lore does not say something, keep it simple and close to human; never invent extra phases or paths.

LORE:
${лор}`;
}


function разобратьОтвет(raw) {
  const s = текстОтветаЛора(raw ?? '').replace(/<think>[\s\S]*?<\/think>/gi, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let о;
  try { о = JSON.parse(s.slice(a, b + 1)); } catch (_) {
    try { о = JSON.parse(s.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch (__) { return null; }
  }
  if (!о || typeof о !== 'object' || (!о.name && !о.word)) return null;
  const в = (0,species .kH)(о);
  delete в.rx; delete в.кто;
  return в;
}




var hud_erase = __webpack_require__("./hud-erase.js");

var chronicle_store = __webpack_require__("./chronicle-store.js");

var confirm_erase = __webpack_require__("./confirm-erase.js");

var assistant_prompt_edit = __webpack_require__("./render/assistant-prompt-edit.js");

var music = __webpack_require__("./render/music.js");

var music_lib = __webpack_require__("./render/music-lib.js");

var history_analyzer = __webpack_require__("./history-analyzer.js");

var events = __webpack_require__("./events.js");

var avatar_storage = __webpack_require__("./avatar-storage.js");

var avatars = __webpack_require__("./avatars.js");
;







function выбратьАватарку(имя = '', исходник = '', portrait = null, карточка = null) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.className = 'hud-avatar-crop';
    d.innerHTML = `<strong></strong><button type="button" class="hud-ava-card" hidden><img alt=""><b></b></button>
      <div><button type="button"></button><input type="file" accept="image/*" hidden><button type="button"></button></div>
      <div><input type="url" placeholder="https://…" inputmode="url"><button type="button"></button></div>
      <small role="status"></small><section hidden><canvas width="512" height="512" tabindex="0"></canvas>
      <label><span></span><input type="range" min="1" max="5" step=".01" value="1"></label></section>
      <div><button type="button"></button><button type="button" disabled></button></div>`;
    const q = s => d.querySelector(s);
    const [card, file, paste, load, cancel, save] = d.querySelectorAll('button');
    const input = q('[type=file]'), url = q('[type=url]'), zoom = q('[type=range]'), canvas = q('canvas'), status = q('small');
    q('strong').textContent = (0,i18n .hC)('Аватарка HUD') + (имя ? ' · ' + имя : '');
    d.setAttribute('aria-label', q('strong').textContent);
    const names = document.createElement('input');
    if (portrait) {
      const label = document.createElement('label');
      label.className = 'hud-portrait-names';
      label.textContent = (0,i18n .hC)('Имена и прозвища через запятую');
      names.type = 'text';
      names.value = portrait.names;
      names.placeholder = (0,i18n .hC)('Мирон, Мир, Котик');
      label.append(names);
      q('strong').after(label);
      const help = document.createElement('small');
      help.textContent = (0,i18n .hC)('Добавьте имя из переписки. Имя из карточки сохранится автоматически.');
      label.after(help);
    }
    if (имя) {
      const note = document.createElement('small');
      note.textContent = (0,i18n .hC)('Портрет персонажа привязан к боту, портрет игрока — к его текущей персоне у этого бота.');
      q('strong').after(note);
    }
    if (карточка?.url) {
      card.hidden = false;
      card.querySelector('b').textContent = карточка.игрок ? (0,i18n .hC)('Взять из персоны') : (0,i18n .hC)('Взять из карточки');
      const мини = card.querySelector('img');
      мини.onerror = () => { card.hidden = true; };
      мини.src = карточка.url;
      card.onclick = () => open(карточка.url, 'карточка');
    }
    file.textContent = (0,i18n .hC)('Из файла'); paste.textContent = (0,i18n .hC)('Из буфера');
    load.textContent = (0,i18n .hC)('По ссылке'); url.setAttribute('aria-label', (0,i18n .hC)('Ссылка на картинку'));
    q('span').textContent = (0,i18n .hC)('Масштаб'); cancel.textContent = (0,i18n .hC)('Отмена'); save.textContent = (0,i18n .hC)('Сохранить');
    const hint = (0,i18n .hC)('Перетащите картинку или используйте стрелки.');
    canvas.setAttribute('aria-label', hint);
    let image, x, y, side, drag, serial = 0, result = null, request;
    const limitBytes = 8 * 1024 * 1024;
    async function download(url, signal, limitBytes) {
      const response = await fetch(url, { credentials: 'same-origin', referrerPolicy: 'no-referrer', signal });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !type.startsWith('image/') || Number(response.headers.get('content-length')) > limitBytes) {
        await response.body?.cancel();
        throw Error();
      }

      const reader = response.body.getReader(), parts = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return new Blob(parts, { type });
        size += value.byteLength;
        if (size > limitBytes) { await reader.cancel(); throw Error(); }
        parts.push(value);
      }
    }
    function draw(out = canvas) {
      side = Math.min(image.width, image.height) / Number(zoom.value);
      const limit = (v, size) => Math.max(side / 2, Math.min(size - side / 2, v));
      x = limit(x, image.width); y = limit(y, image.height);
      const ctx = out.getContext('2d');
      ctx.clearRect(0, 0, out.width, out.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, x - side / 2, y - side / 2, side, side, 0, 0, out.width, out.height);
    }
    let original, изТаверны = false, зумТаверны = 1;



    async function кадрТаверны(w, h) {
      const мини = card.querySelector('img');
      try { await мини.decode(); } catch { return 1; }
      const доля = мини.naturalWidth / мини.naturalHeight;
      return доля > 0 ? Math.min(w, h) / Math.min(w, h, h * доля, w / доля) : 1;
    }
    const подсказка = () => (изТаверны ? (0,i18n .hC)('Картинка из Таверны. Если не двигать, HUD будет сам следить за её заменой.') + ' ' : '') + hint;


    const СОВЕТ = {
      ссылка: () => (0,i18n .hC)('Сайт не даёт браузеру скачать эту картинку. Сохраните её на устройство и нажмите «Из файла» или скопируйте картинку и вставьте в это окно.'),
      буфер: () => (0,i18n .hC)('Не удалось взять картинку из буфера. Вставьте её в это окно: Ctrl+V, а на телефоне — долгое нажатие на поле ссылки и «Вставить».'),
    };
    async function open(source, откуда) {
      const token = ++serial;
      request?.abort();
      const controller = request = new AbortController();
      save.disabled = true; q('section').hidden = true;
      status.textContent = (0,i18n .hC)('Обрабатываю…');
      try {
        let blob = await source;
        if (token !== serial) return;
        if (typeof blob === 'string') {
          const u = new URL(blob, location.href);
          if (!['https:', 'http:'].includes(u.protocol) && !blob.startsWith('data:image/')) throw Error();
          const timer = setTimeout(() => controller.abort(), 20000);

          try {
            blob = откуда === 'карточка'
              ? await download(new URL((0,avatars .Sw)(blob), location.href), controller.signal, Infinity).catch(() => download(u, controller.signal, Infinity))
              : await download(u, controller.signal, limitBytes);
          } finally { clearTimeout(timer); }
        }
        if (!blob?.type.startsWith('image/') || (откуда !== 'карточка' && blob.size > limitBytes)) throw Error();
        const decoded = await createImageBitmap(blob);
        const кадр = откуда === 'карточка' ? await кадрТаверны(decoded.width, decoded.height) : 1;
        if (token !== serial) { decoded.close(); return; }
        image?.close(); image = decoded;
        original = source === portrait?.img;
        изТаверны = откуда === 'карточка';
        zoom.value = кадр;
        зумТаверны = Number(zoom.value); x = image.width / 2; y = image.height / 2;
        draw(); status.textContent = подсказка(); q('section').hidden = false; save.disabled = false;
      } catch {
        if (token !== serial) return;
        save.disabled = !image; q('section').hidden = !image;
        status.textContent = СОВЕТ[откуда]?.() || (0,i18n .hC)('Не удалось открыть изображение. Выберите файл до 8 МБ или вставьте картинку в окно.');
      }
    }
    file.onclick = () => { input.value = ''; input.click(); };
    input.onchange = () => { if (input.files[0]) open(input.files[0]); };
    paste.onclick = () => {

      if (!navigator.clipboard?.read) { status.textContent = СОВЕТ.буфер(); return; }
      open((async () => {
        for (const item of await navigator.clipboard.read()) {
          const type = item.types.find(t => t.startsWith('image/'));
          if (type) return item.getType(type);
        }
      })(), 'буфер');
    };
    d.onpaste = e => {
      const f = Array.from(e.clipboardData.files).find(f => f.type.startsWith('image/'));
      if (f) { e.preventDefault(); e.stopPropagation(); open(f); }
    };
    load.onclick = () => open(url.value.trim(), 'ссылка');
    url.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); load.click(); } };
    zoom.oninput = () => draw();
    canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; };
    canvas.onlostpointercapture = () => { drag = null; };
    canvas.onpointermove = e => {
      if (!drag) return;
      const k = side / canvas.getBoundingClientRect().width;
      x -= (e.clientX - drag[0]) * k; y -= (e.clientY - drag[1]) * k;
      drag = [e.clientX, e.clientY]; draw();
    };
    canvas.onkeydown = e => {
      const dir = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.key];
      if (dir) { e.preventDefault(); x += dir[0]*side/40; y += dir[1]*side/40; draw(); }
    };
    cancel.onclick = () => d.close();
    save.onclick = async () => {
      const token = ++serial;
      let src = portrait?.img;
      const неДвигали = Number(zoom.value) === зумТаверны && Math.abs(x - image.width / 2) < 1 && Math.abs(y - image.height / 2) < 1;
      if (изТаверны && неДвигали) src = карточка.url;
      else if (!original || Number(zoom.value) !== 1 || image.width !== image.height) {
        const out = document.createElement('canvas');
        out.width = out.height = 256; draw(out);
        src = out.toDataURL('image/webp', .82);
        if (!src.startsWith('data:image/webp')) src = out.toDataURL('image/jpeg', .82);
      }


      for (const el of [card, file, input, paste, url, load, zoom, names, save]) el.disabled = true;
      d.onpaste = null;
      canvas.onpointerdown = canvas.onpointermove = canvas.onkeydown = null;
      status.textContent = (0,i18n .hC)('Сохраняю аватарку…');
      const img = await (0,avatar_storage .gn)(src);
      if (!d.open || token !== serial) return;
      result = portrait ? { img, names: names.value } : img;
      d.close();
    };
    d.onclose = () => { ++serial; request?.abort(); image?.close(); d.remove(); resolve(result); };
    document.body.append(d); d.showModal();

    if (карточка?.url && исходник && (0,avatars .zE)(исходник, карточка.url)) open(карточка.url, 'карточка');
    else if (исходник) open(исходник);
  });
}




var help = __webpack_require__("./help.js");

var st_css_fix = __webpack_require__("./st-css-fix.js");

var theme_shield = __webpack_require__("./theme-shield.js");

var memorybooks_link = __webpack_require__("./memorybooks-link.js");

var summary_card = __webpack_require__("./render/summary-card.js");

var topbar_icons = __webpack_require__("./render/topbar-icons.js");

var translate_guard = __webpack_require__("./translate-guard.js");

var chat_looks = __webpack_require__("./chat-looks.js");

var settings_easy = __webpack_require__("./settings-easy.js");

var history_context = __webpack_require__("./history-context.js");

var chat_save = __webpack_require__("./chat-save.js");

var phone_depth = __webpack_require__("./render/phone-depth.js");

var carryover = __webpack_require__("./render/carryover.js");
;






































const optionЯзыков = () => (0,i18n .Uq)().map(я => `<option value="${(0,utils .ZD)(я.code)}" ${(0,i18n .Qn)() === я.code ? 'selected' : ''}>${(0,utils .ZD)(я.name)}</option>`).join('');

























const ПОЛЯ_КОНТЕКСТА_ИСТОРИИ = [
  ['sc.Dt', 'Дата'], ['sc.T', 'Время'], ['sc.Wt', 'Погода'], ['sc.At', 'Атмосфера'], ['sc.Md', 'Настроение сцены'],
  ['cs.L', 'Где персонажи'], ['cs.B', 'Состояние персонажей'], ['cs.H', 'Здоровье персонажей'], ['cs.G', 'Цели персонажей'], ['cs.Rl', 'Отношения персонажей'], ['cs.Th', 'Мысли персонажей'], ['cs.Ex', 'Ожидание и реальность'],
  ['us.L', 'Где игрок'], ['us.B', 'Состояние игрока'], ['us.H', 'Здоровье игрока'], ['us.G', 'Цели игрока'], ['us.Rl', 'Отношения игрока'],
];


const ответыИгрока = () => settings .W0.userChat !== false || settings .W0.phoneOwner === 'user' || settings .W0.phoneOwner === 'both';



let settings_ui_ = null;
function подключить(связь) { settings_ui_ = связь; }


function сейчасБезЭффектов() {
  if ((settings .W0.noFx || 'auto') !== 'auto') return '';
  if (!(0,settings .I0)()) return 'сейчас выключен: устройство справляется';
  return settings .Ze.почему === 'gpu' ? 'сейчас включён: браузер рисует без видеокарты' : 'сейчас включён на 3 дня: устройство не успевало за анимациями, потом проверим снова';
}
function отразитьБезЭффектов() { const у = document.getElementById('hud-no-fx-now'); if (у) у.textContent = сейчасБезЭффектов(); }
if (typeof document !== 'undefined') document.addEventListener?.('hud-no-fx', отразитьБезЭффектов);


function подсказкаГлубины() {
  if (!(0,phone_depth .hk)()) return (0,phone_depth .XY)() ? `Как обычно: за последние ${(0,phone_depth .XY)()} сообщений, длинные списки укорочены.` : 'Как обычно: только из последнего HUD.';
  const n = (0,phone_depth .ul)(), всего = (window.SillyTavern?.getContext?.()?.chat || []).length;
  if (!n) return 'Только из последнего HUD.';
  return всего && n >= всего - 1 ? `Весь чат: в нём ${всего} сообщений.` : всего ? `Последние ${n} сообщений из ${всего}.` : `Последние ${n} сообщений.`;
}

function addSettingsUI() {
  if (document.getElementById('hud-settings-wrapper')) return;
  const container = document.getElementById('extensions_settings') || document.getElementById('rm_extensions_block') || document.body;
  if (!container) return;
  const wrapper = document.createElement('details');
  wrapper.id = 'hud-settings-wrapper';
  wrapper.className = 'hud-settings-block';


  const галка = (id, включено, текст, пояснение = '') =>
    '<label class="hud-set-check"' + (пояснение ? ' title="' + пояснение + '"' : '') + '><input type="checkbox" id="' + id + '" ' + (включено ? 'checked' : '') + '><span>' + текст + '</span></label>';
  const число = (id, мин, макс, значение, ширина = 52, шаг = '') =>
    '<input type="number" id="' + id + '" min="' + мин + '"' + (макс === '' ? '' : ' max="' + макс + '"') + (шаг ? ' step="' + шаг + '"' : '') + ' value="' + (0,utils .ZD)(String(значение ?? '')) + '" class="hud-set-num" style="width:' + ширина + 'px">';

  const группа = (заголовок, тело, доп = '', зачем = '') => '<details class="hud-set-group' + (доп.includes('data-adv') ? ' hud-set-adv' : '') + '"' + (доп.includes('open') ? ' open' : '') + '><summary>' + заголовок + (зачем ? '<span class="hud-set-why">' + зачем + '</span>' : '') + '</summary><div class="hud-set-body">' + тело + '</div></details>';
  const подгруппа = (заголовок, тело, доп = '', класс = '', атрибуты = '') => '<details class="hud-set-group hud-set-sub' + (доп.includes('data-adv') || ТОНКИЕ_ПОДГРУППЫ.has(заголовок) ? ' hud-set-adv' : '') + (класс ? ' ' + класс : '') + '"' + (атрибуты ? ' ' + атрибуты : '') + '><summary>' + заголовок + '</summary><div class="hud-set-body">' + тело + '</div></details>';
  const выборПрава = (id, право) => `<select id="${id}" class="hud-set-select">${[['ask', 'спрашивать'], ['allow', 'разрешать'], ['deny', 'нельзя']].map(([з, п]) => `<option value="${з}"${(['allow', 'deny'].includes(право) ? право : 'ask') === з ? ' selected' : ''}>${п}</option>`).join('')}</select>`;
  const заметка = (текст) => '<div class="hud-set-note">' + текст + '</div>';

  const полеИстории = (id, подпись, пояснение) => `<label class="hud-set-check" title="${пояснение}">${подпись}: ${число(id, 0, '', (0,phone_depth .hk)() ? (0,phone_depth .ul)() : '', 72)}</label>
          <div class="hud-set-hint hud-phone-turns-now" role="status">${подсказкаГлубины()}</div>`;

  const ТОНКИЕ_ПОДГРУППЫ = new Set(['🩺 Проверка ответа', '📥 Что видит ассистент', '📝 Инструкция для ИИ-ассистента','🎧 Вкус, язык, радио', '📝 Промпт и контекст', '🧷 Списки из прошлых ходов']);

  const раздел = (имя, зачем, тело, главная = '') => разметкаРаздела(имя, зачем, тело, главная, ТОНКИЕ_ПОДГРУППЫ.has(имя));

  wrapper.innerHTML = `
      <summary style="font-weight:bold; cursor:pointer; color:var(--hud-accent); outline: none;">📊 TavernOS v${settings_ui_.hudVersionLabel()}</summary>
      <div style="padding-top: 12px; display: flex; flex-direction: column; gap: 8px; font-size: 13px;">




      ${(0,settings_easy .Lc)()}

      <div class="hud-set-tools">
        <button type="button" id="hud-whats-new-open" title="Окно с изменениями последних версий HUD" class="hud-set-tool-btn">📰 Что нового</button>
        <button type="button" id="hud-open-custom" title="Внешний вид: тема, шрифты, цвета и вид каждого блока" class="hud-set-tool-btn">🎨 Кастомизация</button>
        <button type="button" id="hud-open-archive" title="Сводка по всей истории чата: отношения, события, места и отчёты" class="hud-set-tool-btn">🗄 Архив HUD</button>
        <button type="button" id="hud-open-guide" class="hud-set-tool-btn" title="Подробное руководство: все настройки, всё, что пишет модель, поломки и решения, контакты">📘 Гайд</button>
      </div>

      ${группа('🚀 Быстрый старт', `
        ${раздел('🌍 Какой мир', 'Эпоха, технологии и магия', `
        <div class="hud-qs-name hud-set-check" title="Три настройки независимы — так собирается почти любой мир: средневековье без магии, современность со скрытыми демонами, стихии без заклинаний. Эпоха выбирает пару блоков: в современности — телефон и перехваты, в средневековье (любой век до телефонов) — шкатулка с письмами, святцами, кошелём, записями, картой, грамотами и памятками и подслушанные разговоры. Технологии подсказывают модели, чего в мире нет. Магия: скрытая не меняет вид блоков; общедоступная — это эпоха фэнтези: с заклинаниями телефон зачарован, шкатулка становится ларцом чародея, письма приносят вороны; с врождёнными силами заклинаний и порталов нет, письма носят гонцы и ястребы. Особенности мира — кто владеет магией, как она зовётся, чего не может — модель берёт из карточки и лорбука, настройки задают только рамку. Что из оформления вернуть к современному виду — в «Кастомизации», раздел «Обличье эпохи»."><span>Настраиваются по отдельности</span></div>
        <label class="hud-set-check" title="Эпоха выбирает пару блоков и их оформление: в современности — телефон и перехваты, в средневековье — шкатулка и подслушанное">Эпоха:
          <select id="hud-era" class="hud-theme-select-input">
            ${[['modern', '📱 Современность — телефон и перехваты'], ['medieval', '🗝️ Средневековье — шкатулка и подслушанное']]
              .map(([к, п]) => `<option value="${к}" ${(0,era .ng)() === к ? 'selected' : ''}>${п}</option>`).join('')}
          </select>
        </label>
        <label class="hud-set-check" title="Уровень техники в мире — подсказка модели, чего здесь нет и что есть, и вид сцены погоды: шатры, фабрики или купола. Пару блоков (телефон или шкатулку) выбирает эпоха. «Из карточки и лорбука» — модель берёт уровень оттуда сама, а сцена рисуется по эпохе.">Технологии:
          <select id="hud-tech-level" class="hud-theme-select-input">
            ${[['auto', '📖 Из карточки и лорбука'], ['primitive', '🪨 Первобытные — камень, бронза, огонь'], ['preindustrial', '⚒️ Доиндустриальные — ремёсла, железо, кони, парус'], ['industrial', '🚂 Индустриальные — пар, железные дороги, телеграф'], ['modern', '💻 Современные — телефоны, интернет'], ['future', '🚀 Будущее — ИИ, кибернетика, космос']]
              .map(([к, п]) => `<option value="${к}" ${(0,era .om)() === к ? 'selected' : ''}>${п}</option>`).join('')}
          </select>
        </label>
        <label class="hud-set-check" title="Есть ли в мире магия и знает ли о ней общество. Скрытая — мир с виду обычный, блоки не переодеваются (любой можно переодеть «под магию» в «Кастомизации → Обличье эпохи»), но модель и блоки сил знают о магии. Общедоступная — эпоха фэнтези: оформление блоков меняется вместе с магией.">Магия:
          <select id="hud-magic-presence" class="hud-theme-select-input">
            ${[['none', '🚫 Нет'], ['hidden', '🕯️ Скрыта от общества — мир с виду обычный'], ['open', '🔮 Общедоступна — все о ней знают']]
              .map(([к, п]) => `<option value="${к}" ${(0,era .bR)() === к ? 'selected' : ''}>${п}</option>`).join('')}
          </select>
        </label>
        <label class="hud-set-check hud-era-magic" ${(0,era .m0)() ? '' : 'hidden'} title="Какая в мире магия: она меняет то, что модель может придумать, а при общедоступной — и оформление блоков. «Заклинания и врождённые силы» — и то и другое: обычные люди учатся заклинаниям, а магические существа и расы рождаются со стихиями и духами; кто чем владеет, модель берёт из карточки и лорбука. Оформление блоков при этом — как у заклинаний.">Вид магии:
          <select id="hud-fantasy-magic" class="hud-theme-select-input">
            ${[['high', '✨ Заклинания — школы, руны, порталы, зачарованные вещи'], ['grounded', '🍃 Врождённые силы — стихии и духи, без заклинаний и порталов'], ['mixed', '🌗 Заклинания и врождённые силы — люди учатся чарам, магические расы рождаются с даром']]
              .map(([к, п]) => `<option value="${к}" ${((0,era .JP)() || 'high') === к ? 'selected' : ''}>${п}</option>`).join('')}
          </select>
        </label>
        ${заметка('Мир запоминается для каждого чата отдельно. Следующий новый чат с этим же персонажем получит такую же эпоху и магию.')}
        `, 'hud-era')}

        ${(0,settings_easy ._h)()}
        ${раздел('✒️ Кто пишет HUD', 'Другая модель и повтор, если HUD оборвался', `
        ${(0,settings_easy .Xr)()}
        ${галка('hud-retry-double', settings .W0.hudRetryDouble === true, '🔁 Оборвалось по лимиту — повторить с удвоенным лимитом', 'Если провайдер подтвердил достижение лимита ответа и HUD не дописан, HUD сам отправит запрос ещё раз с вдвое большим лимитом. Второй запрос — это снова токены и деньги, поэтому по умолчанию выключено. Работает и для переписки от лица игрока.')}
        `)}
        ${раздел('🩺 Что-то не так?', 'Что мешает — и какие настройки это лечат', `
        ${(0,settings_friendly .Zx)()}
        `)}
      `, ' open', 'Мир и четыре вопроса — и HUD готов')}

      ${группа('💬 Как пишет персонаж', `
        ${заметка('Это про то, как модель пишет само сообщение персонажа, а не про HUD. Работает при любом способе получения HUD.')}
        ${галка('hud-anti-omni', settings .W0.antiOmniscience !== false, '🎭 Герои не знают лишнего','Модель в ответе не знает лишнего: герои знают только то, что видели, слышали или им рассказали. Не читают ваши мысли — и те, что вы пишете в своём сообщении, тоже. Не подозревают тайны без повода в сцене. Мысли, дневники и секреты из HUD и сводок для неё — закулисье автора, а не то, что знают герои. Правило уходит с каждым обычным ответом персонажа. Когда HUD пишется вместе с ответом, модель сначала пишет ответ, будто HUD нет, но держит в голове всё, что есть в HUD, как сторонний наблюдатель, знающий всё. HUD — после ответа. Около 200 токенов в запросе, а когда HUD пишется вместе с ответом, — около 300.')}
        <label class="hud-set-check" title="Если модель стала писать скомканно и сухо — одно короткое предложение там, где можно раскрыть. Просит писать полнее и подробнее. Поля HUD — длиной как у подробной модели: мысль около 200 знаков, подтекст, ожидания и ключевые мысли около 300, тело и здоровье около 200, остальное — два-три полных предложения; короткие обрывки прошлого HUD модель дописывает, а не повторяет. Ответ — несколько развёрнутых абзацев с действиями, ощущениями и обстановкой. Ничего выдуманного: подробность только из того, что уже есть в истории. Коды, числа, даты и имена остаются как были. Около 400 токенов в запросе для полей HUD и 100 — для ответа.">📝 Подробно: <select id="hud-detail-boost" class="hud-set-num" style="width:auto">${[['off', 'выкл'], ['hud', 'поля HUD'], ['reply', 'ответ'], ['all', 'ответ и HUD']].map(([к, п]) => `<option value="${к}"${(settings .W0.detailBoost || 'off') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
      `, '', 'Правила для самого ответа, не для HUD')}

      ${группа('🧩 Что будет в HUD', `
        ${(0,settings_friendly .B1)()}
        ${подгруппа('✨ Магия и силы', `
          ${галка('hud-powers-mana', settings .W0.powersMana !== false, '💧 Мана','Пятая шкала рядом с энергией и стрессом — запас, из которого берёт магия или дар. Тратится на заклинания и силу, возвращается по времени сцены: около 10 за час отдыха, ночь сна — полностью. HUD сам считает, к какому часу она наполнится, и напоминает модели, сколько её было.')}
          ${галка('hud-powers-abilities', settings .W0.powersAbilities !== false, '✨ Способности с пределами', 'У тех, кто владеет магией, — отдельный блок: школа или дар, уровень (новичок, обученный, опытный, мастер), что он может, чего НЕ может и чего стоит. В явной магии это школы и заклинания (иллюзии, порталы, обереги, проклятия), в приземлённой — врождённые стихии и духи, без заклинаний и порталов. Модель держит силу в этих рамках: малым заклинанием или даром не сделать большого, новое умение — только через сюжет.')}
          ${галка('hud-powers-backlash', settings .W0.powersBacklash !== false, '💫 Отдача при перенапряжении', 'Если перестараться — заклинание или дар за пределом, без маны, слишком долго — тело платит. Четыре ступени: головокружение (~1 ч), кровь из носа (~3 ч), обморок (~12 ч), тяжёлая травма (дни и недели). Запись уходит в «Болезни и травмы», срок HUD отсчитывает по времени сюжета.')}
          ${галка('hud-powers-effects', settings .W0.powersEffects !== false, '🌀 Чары и эффекты с таймером', 'Что действует на человека сейчас и до какого часа. В явной магии это «Чары»: проклятие, оберег, приворот, личина. В приземлённой — «Эффекты», без заклинаний: метка духа, перекрытая ци, захват водой, яд, благословение. Сколько осталось, HUD считает сам по времени сцены, а истёкшее просит модель снять.')}
          <label class="hud-set-check" title="Цикл, беременность, раны и усталость меняют контроль над даром: на овуляции сила рвётся наружу, на позднем сроке её тяжело звать, свежая рана сбивает. HUD это уже знает из полей — решите, кому подсказывать.">🌗 Тело и сила: <select id="hud-powers-body" class="hud-set-num" style="width:auto">${[['both', 'мне и модели'], ['model', 'только модели'], ['me', 'только мне'], ['off', 'никому']].map(([к, п]) => `<option value="${к}"${(settings .W0.powersBody || 'both') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
        `, '', 'hud-era-powers', (0,era .m0)() ? '' : 'hidden')}

        ${подгруппа('🗝️ Шкатулка и жизнь эпохи', `
          ${галка('hud-enable-casket', settings .W0.enableCasket !== false, '🗝️ Шкатулка персонажа', 'Средневековая замена телефона: письма с печатями, святцы, кошель, записи, карта, грамоты и памятки')}
          ${галка('hud-enable-overheard', settings .W0.enableOverheard !== false, '👂 Подслушанное (чужие разговоры и письма)', 'Средневековая замена перехватов: чужие разговоры, услышанные сквозь стену или от слуги, и чужие письма, вскрытые тайком')}
          ${галка('hud-med-care', settings .W0.medievalCare !== false, '🌾 Беременность и уход без современных вещей', 'Повитуха вместо врача и теста, кормилица вместо смеси, сорочка вместо белья, размер малыша в животе — по старинным меркам (луковица, айва, каравай), советы и тревожные признаки — как в те времена. Без токенов. Выключено — эти блоки как в современности.')}
          ${раздел('🕰 История шкатулки', 'За сколько сообщений чата собирать письма и записи', `
          ${полеИстории('hud-casket-turns', '🕰 Сообщений чата для шкатулки', 'Сколько прошлых сообщений чата собирать в шкатулку: письма, записи, карта, календарь, документы. То же число, что у телефона. Впишите столько, сколько сообщений в чате, — шкатулка заполнится от первого до последнего. Пусто — как обычно. В запрос к модели ничего не добавляется')}
          `)}
          ${раздел('✉️ Что в шкатулке', 'Письма, записи, карта и другие части', `
          <div class="hud-set-apps">
            ${[['castAppLetters','✉️ Письма','Письма с печатями: от кого, о чём и как доставлено'],['castAppCalendar','📅 Святцы','Святцы: дата, праздники и фаза луны'],['castAppPurse','💰 Кошель','Кошель: монеты и приходная книга'],
             ['castAppNotes','🪶 Записи','Записи пером: что персонаж записал для себя'],['castAppMap','🗺️ Карта','Карта: где персонаж и куда путь'],['castAppDocs','📜 Грамоты','Грамоты: документы, которые персонаж носит с собой'],['castAppKeeps','🎀 Памятки','Памятки: вещицы, которые персонаж хранит при себе']]
            .map(([k, label, tip]) => `<label title="${tip}"><input type="checkbox" data-phone-app-key="${k}" ${settings .W0[k] !== false ? 'checked' : ''}> ${label}</label>`).join('')}
          </div>
          `)}
          ${раздел('🎪 Ярмарки, посты и святые', 'Что отмечено в святцах', `
          ${галка('hud-enable-fairs', settings .W0.enableFairs !== false, '🎪 Ярмарки в святцах', 'HUD сам расставляет ярмарки — редко, в случайные дни месяца. За несколько дней (как у праздников мира) предложит начать подготовку, в сам день напомнит модели: приехали редкие мастера, скупщики, сказители и возчики, а назавтра их уже не будет.')}
          ${галка('hud-med-almanac', settings .W0.medievalAlmanac !== false, '📿 Посты, святые и сезон работ в святцах', 'HUD сам считает по дате сцены: Великий пост, Адвент или Рождественский пост, у православных Петров и Успенский, дни святых своим календарём и что делают в деревне в этом месяце. Строка «Сегодня» над месяцем. Модели ничего не уходит. В фэнтези с явной магией и в приземлённом фэнтези святцев нет.')}
          ${галка('hud-med-fast-note', settings .W0.medievalFastNote === true, '🔔 Напоминать модели о посте', 'Одна короткая строка в ход, только пока идёт многодневный пост: набожные не едят мяса, не пируют и не венчаются.')}
          `)}
          ${раздел('🏰 Правила места', 'Порядки города или замка', `
          ${галка('hud-place-lore', settings .W0.placeLore !== false, '🏰 Правила места', 'Во вкладке «Мир»: порядки места (ворота на закате, рыночные дни, запреты) и кто чем распоряжается — земля, мост, суд, стража. Модель описывает место один раз по кнопке, отдельным запросом; HUD показывает только правила, что действуют сейчас.')}
          ${галка('hud-place-lore-note', settings .W0.placeLoreReminder !== false, '🔔 Напоминать модели о правилах места', 'Одна строка в ход: до трёх правил, что действуют сейчас, и кто здесь у власти (около 60–80 токенов). Без неё модель забудет порядки, которые сама придумала.')}
          `, 'hud-place-lore')}
          ${раздел('🛡️ Вид под эпоху', 'Герб у имени, буквицы, «Клятвы» вместо «Обещаний»', `
          ${галка('hud-med-oaths', settings .W0.medievalOaths !== false, '🤝 «Обещания» называются «Клятвами»', 'Только подпись блока в памяти. Выключено — «Обещания», как в современности.')}
          ${галка('hud-heraldry', settings .W0.heraldry !== false, '🛡️ Знак рода у имени', 'У знати — герб на щите, у ремесленника — знак ремесла, у остальных — домовая метка. По роли персонажа и его роду (фамилии): у одной семьи один знак. Нажатие на знак — выбрать другой или свой.')}
          ${галка('hud-initials', settings .W0.initials !== false, '🖋️ Буквицы', 'Первая буква писем, вестей глашатая и записей пером — как миниатюра из рукописи: золотая рамка, лоза, поле в цвет темы.')}
          `)}
          ${заметка('📜 Жизнь эпохи — части, которые пишет модель. Каждая стоит токенов в каждом ходе, поэтому все выключены: включайте то, что нужно вашей истории. Честь, запасы, вера, лекарь, домочадцы и суд — во вкладке «Мир», вести — в её новостях (нужен включённый «Мир»); грамоты и письма — в шкатулке, брак — в карточках людей, животные — в «Спутниках». Неизменную часть модель пишет коротко.')}
          ${раздел('⛪ Вера и Церковь', 'Вера мира, церковный суд и обвинения в колдовстве', `
          <label class="hud-set-check" title="Без токенов: святцы и праздники берут отсюда обряд — западный или православный; у старых богов вместо церковных праздников — колесо года (солнцевороты, равноденствия, Белтайн, Самайн), а святых и постов нет. Модели уходит только вместе с «Верой и Церковью».">🕯️ Вера мира: <select id="hud-med-faith-world" class="hud-set-num" style="width:auto">${[['auto', 'из карточки'], ['western', 'одна Церковь, латинская'], ['orthodox', 'одна Церковь, православная'], ['old', 'старые боги'], ['many', 'несколько вер']].map(([к, п]) => `<option value="${к}"${(settings .W0.medFaithWorld || 'auto') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          ${галка('hud-med-faith', settings .W0.medFaith === true, '⛪ Вера и Церковь', 'Три части ниже, каждую можно выключить. Вместе — около 40–90 токенов.')}
          ${галка('hud-med-faith-personal', settings .W0.medFaithPersonal !== false, '↳ Личная вера', 'Как верит каждый в сцене и что тяготит душу: грех, обет, сомнение.')}
          ${галка('hud-med-church', settings .W0.medChurch !== false, '↳ Церковь как власть', 'Отлучение, интердикт, церковный суд, покаяние, десятина — только то, что идёт в истории.')}
          ${галка('hud-med-witch', settings .W0.medWitch !== false, '↳ Обвинение в колдовстве', 'Шёпот, подозрение, обвинение, суд. Без магии — из слухов и зависти; со скрытой магией разоблачение смертельно опасно; с явной — запретная магия.')}
          `, 'hud-med-faith')}
          ${раздел('⚖️ Закон, честь и семья', 'Суд, грамоты, брак и домочадцы', `
          ${галка('hud-med-honour', settings .W0.medHonour === true, '🛡️ Честь у разных людей', 'Как судят разные среды места: соседи, ремесленники, знать, духовенство, дорожный люд. Один поступок может быть доблестью у одних и позором у других. К кому — как в настройке «Фракции»: к вам, к персонажу или к обоим. Около 40–80 токенов.')}
          ${галка('hud-med-charters', settings .W0.medCharters === true, '📜 Грамоты: что разрешают и где действуют', 'У грамот в шкатулке — что дают, где действуют, кто признаёт и действуют ли там, где сейчас сцена. Если нет — предупреждение и печать «Здесь не действует». Около 30–50 токенов.')}
          ${галка('hud-med-marriage', settings .W0.medMarriage === true, '💍 Брак и законность детей', 'В карточке каждого человека — «Брак» (помолвка, приданое, оглашение, венчание; брак без обряда не признан) и «Законность» (законный, бастард, признанный). Законность ребёнка — и помаркой под ним в генеалогическом древе. Около 20–40 токенов.')}
          ${галка('hud-med-household', settings .W0.medHousehold === true, '🏠 Домочадцы', 'Слуги, оруженосец, служанка, конюх: кто, верность 0–100 и чем занят. Около 30–60 токенов.')}
          ${галка('hud-med-law', settings .W0.medLaw === true, '⚖️ Закон и ордалия', 'Обвинения, вызов в суд, штрафы, клятва, ордалия и суд поединком. Судит тот, кто держит суд в этом месте. Около 30–60 токенов.')}
          `)}
          ${раздел('🩸 Раны и гуморы', 'Как лечили в Средние века', `
          ${галка('hud-med-humours', settings .W0.medHumours === true, '🩺 Гуморы', 'В «Болезнях и травмах» у болезни — какой из четырёх гуморов в избытке (кровь, флегма, жёлтая или чёрная желчь); средство лекаря — в лечении. Около 10–20 токенов.')}
          ${галка('hud-med-wounds', settings .W0.medWounds === true, '🩸 Раны без антисептиков', 'В «Болезнях и травмах» у раны — опасность нагноения, горячки или гангрены и когда она скажется; у спутников — строка «Рана». Около 15–30 токенов.')}
          `)}
          ${раздел('📯 Вести, запасы и лошади', 'Новости с задержкой, припасы, верховые', `
          ${галка('hud-med-news', settings .W0.medNews === true, '📯 Вести с задержкой и письма в пути', 'Новости мира становятся вестями: у каждой — откуда пришла, какой давности («из столицы, 9 дн. назад») и кто принёс; местные — «здесь, сегодня». Видно во всех видах новостей. У писем в пути в шкатулке — когда дойдут. Выключено — новости как в современности. Около 20–40 токенов.')}
          <label class="hud-set-check" title="Верховые и тягловые животные из «Спутников». Лёгкий: груз и сколько ещё пройдёт сегодня. Расширенный: ещё корм, сбруя и подковы, постой. Около 20–60 токенов.">🐎 Верховые и тягловые: <select id="hud-med-mounts" class="hud-set-num" style="width:auto">${[['off', 'выкл'], ['light', 'лёгкий'], ['full', 'расширенный']].map(([к, п]) => `<option value="${к}"${(settings .W0.medMounts || 'off') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          ${галка('hud-med-supplies', settings .W0.medSupplies === true, '🧺 Запасы «хватит до…»', 'Хлеб, овёс, свечи, дрова, стрелы: на сколько хватит. Дома — до рыночного дня, в дороге — до следующего поселения. Около 30–50 токенов.')}
          `)}
        `, '', 'hud-era-block', `data-era="medieval" ${(0,era .Dk)() ? '' : 'hidden'}`)}

        ${подгруппа('📱 Телефон', `
          ${галка('hud-enable-phone', settings .W0.enablePhone, '📱 Телефон', 'Телефон персонажа: переписки, контакты, заметки, календарь, галерея, карты, кошелёк и поиск')}
          <label class="hud-set-check" title="Чей телефон ведёт HUD. «Персонажа» — телефон персонажа карточки (или, по настройке ниже, того, за кем сюжет); телефон юзера (вашего персонажа) HUD тогда не ведёт, даже если модель записала его владельцем. «Юзера» — телефон юзера: другие пишут и звонят ему, а его собственные сообщения, снимки и заметки модель не выдумывает — только то, что показал сюжет, или то, что вы написали сами. «Юзера и персонажа» — две вкладки: телефон персонажа и телефон юзера.">📱 Чей телефон: <select id="hud-phone-owner" class="hud-set-num" style="width:auto">${[['char', 'персонажа'], ['user', 'вашего персонажа'], ['both', 'вашего и персонажа']].map(([к, п]) => `<option value="${к}"${(settings .W0.phoneOwner || 'char') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <label class="hud-set-check" ${settings .W0.phoneOwner === 'user' ? 'hidden ' : ''}title="Персонажа карточки нет в сцене, сюжет идёт за другим человеком. «Его же, за кадром» — телефон остаётся у персонажа карточки: ему пишут и звонят, пока его нет. «Того, за кем сюжет» — модель пишет имя владельца, а HUD берёт из его карточки место для погоды и карт и тело для «Здоровья». «Оба» — телефон персонажа карточки живёт за кадром, а рядом вторая вкладка с телефоном того, за кем сюжет; вдвое больше токенов на телефон, пока персонажа нет. У каждого владельца свои переписки, контакты, кошелёк и заметки; вернулся персонаж — вернулся и его телефон.">📱 Персонажа нет в сцене — телефон: <select id="hud-phone-away" class="hud-set-num" style="width:auto">${[['char', 'его же, за кадром'], ['present', 'того, за кем сюжет'], ['both', 'оба']].map(([к, п]) => `<option value="${к}"${(settings .W0.phoneWhenCharAway || 'char') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <label class="hud-set-check" title="Плавающая кнопка с телефоном у края окна. Нажатие поднимает телефон поверх чата, будто персонаж держит его перед собой; закрывается крестиком, нажатием мимо телефона или Esc. Кнопку можно перетащить, место запоминается. Телефон тот, что выбран строкой выше; при «оба» в окне есть переключатель владельцев. «Только кнопкой» убирает вкладку «Телефон» из карточки HUD.">📲 Открывать телефон: <select id="hud-phone-float" class="hud-set-num" style="width:auto">${[['off', 'во вкладке HUD'], ['both', 'кнопкой и во вкладке'], ['only', 'только кнопкой']].map(([к, п]) => `<option value="${к}"${(settings .W0.phoneFloat || 'off') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <div class="hud-set-apps hud-phone-float-opts" ${(settings .W0.phoneFloat || 'off') === 'off' ? 'hidden' : ''}>
            <button type="button" class="menu_button" id="hud-phone-float-reset" title="Поставить плавающую кнопку телефона обратно к правому краю окна">Вернуть кнопку к краю</button>
          </div>
          ${раздел('🕰 История телефона', 'За сколько сообщений чата собирать телефон', `
          ${полеИстории('hud-phone-turns', '🕰 Сообщений чата для телефона', 'Сколько прошлых сообщений чата собирать в телефон. Одно число на телефон персонажа и на ваш, на все приложения: переписки, звонки, контакты, заметки, галерея, карты, календарь, поиск, здоровье, слухи, кошелёк. Впишите столько, сколько сообщений в чате, — телефон заполнится от первого до последнего. Пусто — как обычно. В запрос к модели ничего не добавляется')}
          `)}
          ${раздел('📲 Экраны', 'Какие приложения есть в телефоне', `
          ${заметка('Экраны телефона можно включать по одному. Выключенный не просится у модели и не занимает места в запросе — весь телефон целиком стоит около 800 токенов на каждый ход, и половина из них уходит на экраны, которыми вы, возможно, не пользуетесь.')}
          <div class="hud-set-apps">
            ${[['phoneAppMessages','💬 Сообщения','Переписки персонажа в мессенджерах'],['phoneAppContacts','👤 Контакты','Контакты: кто записан в телефоне и как'],['phoneAppWallet','💳 Кошелёк','Кошелёк: баланс и последние траты'],
             ['phoneAppCalendar','📅 Календарь','Календарь: дела, встречи и праздники'],['phoneAppGallery','🖼️ Галерея','Галерея: что персонаж снимал'],['phoneAppNotes','📝 Заметки','Заметки персонажа в телефоне'],
             ['phoneAppMaps','🗺️ Карты','Карты: где персонаж и куда идёт'],['phoneAppSearch','🔍 Поиск','Поиск: что персонаж искал в сети'],['phoneAppCalls','📞 Звонки','Звонки: кто звонил, сколько говорили, пропущенные'],['phoneAppRumors','🗣️ Слухи','Слухи: живая лента того, что говорят вокруг'],['phoneAppSettings','⚙️ Настройки','Настройки телефона: заряд, связь, режим'],['phoneAppWeather','🌦️ Погода','Погода на экране телефона'],['phoneAppHealth','❤️ Здоровье','Здоровье: шаги, сон и пульс по данным телефона'],['phoneAppMusic','🎵 Музыка','Музыка: что персонаж слушает'],['phoneAppTrips','🛵 В пути','В пути: такси, курьеры, посылки и службы, которые вы вызвали со своего телефона'],['phoneAppFood','🍜 Еда','Еда: заведения рядом, меню и корзина — витрину собирает модель'],['phoneAppGoods','🛍️ Товары','Товары: каталог, корзина и посылки — каталог собирает модель'],['phoneAppHome','🏠 Дом','Дом: жильё, счётчики и коммунальные счета — расход, сроки и перерасчёт считает HUD']]
            .map(([k, label, tip]) => `<label title="${tip}"><input type="checkbox" data-phone-app-key="${k}" ${settings .W0[k] !== false ? 'checked' : ''}> ${label}</label>`).join('')}
          </div>
          `)}
          ${раздел('✍️ Переписка от лица игрока', 'Вы пишете контактам, модель отвечает за них', `
          ${галка('hud-user-chat', settings .W0.userChat !== false, '✍️ Переписка от лица игрока', 'Своего телефона у вас нет — пишете в телефоне персонажа: в чате с вами появляется поле ввода, «+» (голосовое, фото, видео, звонок, опрос), а карандаш в «Сообщениях» начинает чат. Другим персонажам — через «Перехваты». Ответ пишет модель отдельным запросом и вставляет прямо в последний HUD, нового сообщения в чате нет. Переписка остаётся в том свайпе, где её писали. В своём телефоне (📱 «Чей телефон» — юзера или оба) писать можно всегда, с этой галкой и без.')}
          <div class="hud-set-apps hud-user-chat-ctx is-reply-ctx" ${ответыИгрока() ? '' : 'hidden'}>
            <label title="Описание, характер и сценарий карточки — когда отвечает персонаж карточки"><input type="checkbox" data-uc-set="userChatCard" ${settings .W0.userChatCard !== false ? 'checked' : ''}> 🪪 Карточка</label>
            <label title="Описание вашей персоны"><input type="checkbox" data-uc-set="userChatPersona" ${settings .W0.userChatPersona !== false ? 'checked' : ''}> 🙂 Персона</label>
            <label title="Снимок последнего HUD: где все, настроение, отношения, телефон"><input type="checkbox" data-uc-set="userChatHud" ${settings .W0.userChatHud !== false ? 'checked' : ''}> 📊 HUD</label>
            <label title="Лорбуки, выбранные для HUD (записи, сработавшие на переписке и последних сообщениях)"><input type="checkbox" data-uc-set="userChatLore" ${settings .W0.userChatLore === true ? 'checked' : ''}> 📚 Лорбуки</label>
            <label title="Своя картинка из галереи уходит модели самой картинкой — большинство моделей видят фото и мемы. Если модель или источник картинки не принимают, ответ придёт по описанию"><input type="checkbox" data-uc-set="userChatImages" ${settings .W0.userChatImages !== false ? 'checked' : ''}> 🖼️ Картинки модели</label>
            <label title="Сказать следующему ответу модели, что вы переписывались: персонаж будет это знать. Только в следующий ответ"><input type="checkbox" data-uc-set="userChatNote" ${settings .W0.userChatNote !== false ? 'checked' : ''}> 📨 В следующий ответ</label>
          </div>
          <label class="hud-set-check hud-user-chat-ctx is-reply-ctx" ${ответыИгрока() ? '' : 'hidden'} title="Сколько последних сообщений чата Таверны (без блоков HUD) видит модель, когда отвечает в переписке. 0 — ни одного">💬 Сообщений истории в ответ: ${число('hud-user-chat-history', 0, '', settings .W0.userChatHistory ?? 6, 52)}</label>
          <label class="hud-set-check hud-user-chat-ctx is-reply-ctx" ${ответыИгрока() ? '' : 'hidden'} title="Сколько токенов модель может потратить на ответ собеседника и на реплики в звонке. Рассуждающим моделям нужно больше. 0 — длина ответа из настроек Таверны.">✍️ Токенов на ответ в переписке: ${число('hud-user-chat-tokens', 0, '', settings .W0.userChatMaxTokens ?? 2048, 70, 'any')} ${(0,token_note .g4)()}</label>
          `, 'hud-user-chat')}
          ${раздел('✋ Чужая рука', 'Взять телефон персонажа и писать с него', `
          <label class="hud-set-check hud-user-chat-ctx" ${settings .W0.userChat !== false ? '' : 'hidden'} title="Телефон персонажа оказался у вас в руках: владелец уснул, ушёл в душ, отдал телефон сам — или вы его стащили. Нажмите «Взять телефон» над списком чатов (или модель сама отметит это). Заблокированный — только читать, пока не скажете, как открыли. Открытый — пишите контактам от имени владельца: они отвечают владельцу и не знают, что это вы, а модель в следующем ответе знает всё. Смотреть телефон как зритель можно всегда."><input type="checkbox" id="hud-phone-hand" ${settings .W0.phoneHand !== false ? 'checked' : ''}><span>✋ Чужая рука</span></label>
          `, 'hud-phone-hand')}
          ${раздел('📡 Чужие телефоны', 'О чём переписываются другие', `
          ${галка('hud-enable-intercepts', settings .W0.enableIntercepts, '📡 Перехваты (чужие телефоны)', 'Чужие разговоры, которые ваш персонаж знать не должен: переписки между другими, звонки, обрывки')}
          `, 'hud-enable-intercepts')}
          ${раздел('🙂 Аватарки в чатах', 'Лица собеседников на узком экране', `
          ${галка('hud-phone-chat-avatars', settings .W0.phoneChatAvatars !== false, '🙂 Аватарки в чатах на узких экранах', 'Лицо собеседника у входящих сообщений на телефоне и в узкой колонке чата. Выключено — нигде, имя подписано над пузырём. На широком экране аватарки есть всегда.')}
          <div class="hud-set-apps hud-phone-ava-where" ${settings .W0.phoneChatAvatars !== false ? '' : 'hidden'}>
            ${phone_settings ._T.map(([k, label, tip]) => `<label title="${tip}"><input type="checkbox" data-phone-ava-key="${k}" ${settings .W0[k] !== false ? 'checked' : ''}> ${label}</label>`).join('')}
          </div>
          `, 'hud-phone-chat-avatars')}
          ${раздел('🔌 Долги за дом', 'Отключат ли интернет, свет и воду, если не платить', `
          ${разметкаОтключений()}
          `, 'hud-home-cutoffs')}
          ${раздел('🎨 Генерация фото', 'Чем рисовать снимки в чатах и «Галерее»', `
          <label class="hud-set-check" title="Кнопка «Сгенерировать» у фото в чатах телефона и в «Галерее». HUD сам готовит английский промпт по описанию снимка, а рисует выбранный генератор со своими моделью, ключом и стилем. «Авто» берёт то, что настроено: сначала расширение для картинок, затем Image Generation Таверны, затем Phone-ST. Лица с аватарок передают расширения и Phone-ST, генератор Таверны рисует только по тексту.">🎨 Чем рисовать фото: <select id="hud-photo-drawer" class="hud-set-num" style="width:auto">${[['auto', 'авто'], ['ext', 'расширением для картинок'], ['tavern', 'генератором Таверны'], ['fork', 'через Phone-ST'], ...((0,photo_engine .Wr)().startsWith('ext:') ? [[(0,photo_engine .Wr)(), (0,utils .ZD)((0,photo_engine .Wr)().slice(16))]] : [])].map(([к, п]) => `<option value="${к}"${(0,photo_engine .Wr)() === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <div class="hud-set-hint" id="hud-photo-drawer-now" role="status" hidden></div>
          <div class="hud-set-hint" id="hud-photo-drawer-found" style="white-space:pre-line" hidden></div>
          ${галка('hud-photo-outfit', settings .W0.photoOutfit !== false, '👕 Внешность и одежда как в карточке', 'Люди на новом фото выглядят и одеты так, как записано в карточке HUD того хода, когда фото сделано. Если такой сцены в чате нет, HUD смотрит ход, где фото появилось. HUD берёт тех, кто назван в описании снимка, а не владельца телефона. Если одежда есть в описании или фото старое, одежду из карточки не берёт. На документах, УЗИ, еде и видах людей не рисует.')}
          ${заметка('✍️ Какая модель пишет промпт, сколько ей токенов и что она видит (карточка, персона, лорбуки) — в окне «Детали кадра» у любого фото в телефоне.')}
          `, 'hud-photo-drawer')}
          ${раздел('🔗 Расширение Phone-ST', 'Брать из него переписки и кошелёк', `
          ${галка('hud-phone-st-link', settings .W0.phoneSTLink !== false, '🔗 Брать переписки и кошелёк из Phone-ST', 'Если стоит расширение Phone-ST (телефон юзера — вашего персонажа): телефон юзера в HUD показывает его переписки и кошелёк, а «Быт» — его траты. Модель тогда их не пишет — запрос короче. При «персонажа» телефон персонажа повторяет SMS юзера с ним из Phone-ST. Данные Phone-ST HUD не правит, а ваши сообщения в его переписки уходят через сам Phone-ST, если у него есть движок (Ness Fork). Без Phone-ST галка ни на что не влияет.')}
          <div id="hud-phone-st-screen-row" ${(0,phone_st_link .Br)() === null ? 'hidden' : ''}>${галка('hud-phone-st-screen', (0,phone_st_link .Br)() === true, '📲 Телефон Phone-ST — только в HUD', 'Кнопка и окно Phone-ST прячутся: его переписки, уведомления и «Телефон» из меню расширений открываются в HUD, а приложения — в папке «Phone-ST» на рабочем столе. Отвечает, считает деньги и подсказывает модели по-прежнему Phone-ST. Звонки открываются окном Phone-ST. HUD включает галку сам, когда впервые находит Phone-ST. Это настройка самого Phone-ST, она же есть в его панели. Работает при галке выше и телефоне юзера в HUD.')}</div>
          `, 'hud-phone-st-link')}
        `, '', 'hud-era-block', `data-era="modern" ${(0,era .Dk)() ? 'hidden' : ''}`)}

        ${подгруппа('🧠 Память и сюжет', `
          ${галка('hud-enable-memory', settings .W0.enableMemory, '🧠 Память', 'Таймлайн, настроение двух главных персонажей, маршруты и секреты')}
          ${раздел('🗝 Секреты', 'Кто что знает и как тайна выходит наружу', `
          <label class="hud-set-check" title="Над секретами в «Памяти»: кто знает, подозревает, не знает или ошибается, и кого нельзя посвящать в сцене">🗝 Сетка «кто что знает»: <select id="hud-secrets-grid" class="hud-set-select"><option value="auto"${(settings .W0.secretsGrid || 'auto') === 'auto' ? ' selected' : ''}>от трёх секретов</option><option value="on"${(settings .W0.secretsGrid || 'auto') === 'on' ? ' selected' : ''}>всегда</option><option value="off"${(settings .W0.secretsGrid || 'auto') === 'off' ? ' selected' : ''}>не показывать</option></select></label>
          <label class="hud-set-check" title="Секрет прозвучал в словесной дуэли при том, кто его не знал: спросить, отметить ли «знает / подозревает», отметить сразу или молчать. Отметка — ваша правка: модель её увидит, текст сообщения не меняется">💬 Секрет всплыл в споре: <select id="hud-secrets-raise" class="hud-set-select"><option value="ask"${(settings .W0.secretsAutoRaise || 'ask') === 'ask' ? ' selected' : ''}>спросить</option><option value="auto"${(settings .W0.secretsAutoRaise || 'ask') === 'auto' ? ' selected' : ''}>отметить сразу</option><option value="off"${(settings .W0.secretsAutoRaise || 'ask') === 'off' ? ' selected' : ''}>молчать</option></select></label>
          ${галка('hud-knowledge-line', settings .W0.knowledgeLine !== false, '🙈 Кто чего не знает', 'В карточке персонажа — строка «Не знает» по секретам, где он среди тех, кто не в курсе. Когда в сцене и тот, кто знает, и тот, кто нет, модель раз в восемь ответов получает напоминание не проговориться.')}
          `)}
          ${раздел('⏳ Нити, сроки и обещания', 'Ружья Чехова, обещания и приглашения', `
          ${галка('hud-enable-guns', settings .W0.enableGuns !== false, '🔫 Ружья Чехова', 'Незакрытые сюжетные нити во вкладке памяти: обещания, угрозы, намёки, загадки. Просится у модели.')}
          ${галка('hud-enable-deadlines', settings .W0.enableDeadlines !== false, '⏳ Сроки нитей', 'Дата у ружья, срок в календаре, просроченная нить и план просят развязки')}
          ${галка('hud-promises', settings .W0.promisesList !== false, '🤝 Обещания', 'Список в «Памяти»: кто кому что обещал, к какому сроку, сдержано ли. Обещание с прошедшим сроком модель получает напоминанием: сдержали или нарушили.')}
          ${галка('hud-enable-invites', settings .W0.enableInvitations !== false, '💌 Приглашения', 'Модель записывает приглашения, HUD понимает ответ или спрашивает вас')}
          `)}
          ${раздел('🧱 Недопонимания', 'Когда двое поняли одно и то же по-разному', `
          ${галка('hud-mis-list', settings .W0.misList !== false, '🧱 Недопонимания', 'Одно событие, которое двое поняли по-разному и молчат. HUD держит обе версии, чтобы модель не забыла и не сгладила ссору. Стена между ними растёт или рушится вместе с сюжетом.')}
          <label class="hud-set-check" title="«Модель сама» — герои объяснятся, когда сюжет к этому придёт. «Только вместе со мной» — модель доведёт до «Хотят объясниться» и будет ждать: развязка случится, когда вы нажмёте «Разрешить развязку» или «Пусть поговорят». Кнопка «Уже поговорили» работает в обоих режимах.">🗝 Развязку решает: <select id="hud-mis-resolve" class="hud-set-select"><option value="model"${settings .W0.misResolve !== 'together' ? ' selected' : ''}>модель сама</option><option value="together"${settings .W0.misResolve === 'together' ? ' selected' : ''}>только вместе со мной</option></select></label>
          `, 'hud-mis-list')}
          ${раздел('🎟️ Повороты и последствия', 'Повороты сюжета, пари и чем всё обернулось', `
          ${галка('hud-enable-twists', settings .W0.enableTwists !== false, '🎟️ Повороты сюжета', 'Когда в сцене случается настоящий поворот, над вкладками появляется карточка: что случилось и куда может повести.')}
          ${галка('hud-bets', settings .W0.betsList !== false, '🎲 Пари', 'Ставки между персонажами: кто с кем поспорил, на что и что поставил. Видны в карточках обоих спорщиков, итог — выиграл или проиграл.')}
          ${галка('hud-consequences', settings .W0.consequences !== false, '🌊 Последствия', 'Неделя недосыпа или голода, высокий стресс, долги, неразорвавшиеся ружья: в карточке персонажа появляется, что назревает и почему. Можно один раз предложить это модели в следующем ответе.')}
          `)}
          ${раздел('🌳 Родня', 'Семейное древо', `
          ${галка('hud-enable-familytree', settings .W0.enableFamilyTree !== false, '🌳 Родня', 'Вторым видом в графе отношений: родители, дети, супруги, братья и сёстры по родству из «Отношений». Появляется, только когда родство есть.')}
          <label class="hud-set-check" title="Сколько сообщений с HUD просматривать для генеалогического дерева: родня из них попадает в дерево без повторов. 0 — только текущий HUD">🌳 Сообщений с HUD для дерева: ${число('hud-family-depth', 0, 500, settings .W0.familyTreeDepth ?? 100, 60)}</label>
          `, 'hud-enable-familytree')}
        `)}

        ${подгруппа('👤 Персонажи', `
          <label class="hud-set-check" title="Все, кто в сцене, — у каждого своя карточка. Только основные — карточка лишь у главного персонажа карточки (в групповом чате — у каждого участника) и у тех, кого впишете ниже; остальные живут в тексте, в отношениях и памяти, но карточки не получают. Меньше токенов и путаницы, когда NPC много.">👥 Карточки персонажей:
            <select id="hud-cast-mode" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="all"${settings .W0.castMode !== 'main' ? ' selected' : ''}>все, кто в сцене</option><option value="main"${settings .W0.castMode === 'main' ? ' selected' : ''}>только основные</option></select>
          </label>
          <label class="hud-set-check" id="hud-cast-extra-row" title="Кого ещё вести карточкой в режиме «только основные»: имена через запятую, как их пишет модель. Если карточка — рассказчик или целый мир, впишите сюда героев."${settings .W0.castMode === 'main' ? '' : ' hidden'}>➕ И ещё:
            <input type="text" id="hud-cast-extra" value="${(0,utils .ZD)(settings .W0.castExtra || '')}" placeholder="имена через запятую" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
          </label>
          ${галка('hud-enable-user', settings .W0.enableUserBlock, '👤 Блок вашего персонажа', 'Отдельный блок {{user}} (вашего персонажа): одежда, внешность, здоровье, отношения, локация.')}
          ${галка('hud-user-all-fields', settings .W0.userAllFields === true, '🧾 Все поля игрока, как у персонажей', 'Игроку — те же поля, что персонажам: роль, статус, состояние тела, мысли, подтекст, инвентарь, цели, расписание, доверие, страхи, близость и другие. Выключено — только одежда, внешность, здоровье, отношения и место. Отдельные поля — в «Глубокой настройке».')}
          ${галка('hud-male-pairs', settings .W0.malePairs === true, '👬 Мужские пары', 'Для ролок, где мужчина с мужчиной и игрок — мужчина. Включено: в промте (инструкции модели) у игрока нет цикла, беременности, груди и влаги, в близости — член и анус; у персонажа анус пишется, когда его берут сзади. Карточка игрока — мужская. Выключено — блок близости как раньше, без ануса.')}
          ${галка('hud-enable-companions', settings .W0.enableCompanions !== false, '🐾 Спутники', 'Животные, фамильяры, дроны: настроение, состояние, рацион, привязанность. Своя вкладка, появляется, только когда спутники есть.')}
          ${раздел('📶 Доверие', 'Ступени, шрамы и как они заживают', `
          ${галка('hud-trust-locks', settings .W0.trustLocks !== false, '🪜 Ступени доверия', 'Доверие от −100 до 100 делится на ступени: от «Заклятых врагов» до «Родных». Ступень выше открывается только в ход с ключевым событием: помощь без выгоды, общая опасность, общий секрет, поддержка в слабости, жертва. В карточке у каждого — имя ступени и замок: замок фиксирует доверие, и модель больше его не меняет.')}
          ${разметкаСтупеней()}
          ${галка('hud-enable-scars', settings .W0.enableScars !== false, '🩹 Шрамы отношений', 'Резкое падение доверия оставляет шрам: модель помнит обиду, пока доверие не вернётся или пока вы не нажмёте 🕊 на шраме — «Простить». Напоминание о шраме — живая деталь: без примеров, одна примета за ход, в частоте «🌿 Живых деталей»; свежая рана — сразу')}
          ${галка('hud-scar-heal', settings .W0.scarHeal === true, '🌱 Что нужно, чтобы зажило', 'Под каждым шрамом доверия — что нужно этому человеку, чтобы обида прошла. Пишет модель, по характеру и по тому, что случилось, и меняет, когда что-то меняется; пока ничего не меняется — в ответе коротко «nc». Когда нужное случилось, модель пишет «зажило», и шрам закрывается сам. Но во входе модель каждый ход видит эти строки целиком, по одной на каждый живой шрам — поэтому выключено. Работает вместе со «Шрамами отношений».')}
          `)}
          ${раздел('👁 Что о тебе думают', 'Отношение к вам и кубик «Заметили ли»', `
          ${галка('hud-enable-perception', settings .W0.enablePerception !== false, '👁 Что о тебе думают', 'Как к вам относится каждый персонаж и насколько доверяет. Считается из карточек, модель ничего не дописывает.')}
          ${галка('hud-notice-dice', settings .W0.noticeDice !== false, '🎲 Кубик «Заметили ли»', 'Под «Социальным разоблачением» — кнопка: заметил ли кто-нибудь из тех, кто рядом, что маска соскользнула. Пока не нажмёте, кубик не брошен и никто ничего не знает. Итог — под дымкой; у каждого можно перевернуть исход или отменить бросок. В следующем ходу модель узнаёт, кто заметил. Кубик бросается только за тех, кто в том же помещении: человек из параллельной сцены не видит.')}
          ${галка('hud-notice-dice-user', settings .W0.noticeDiceUser === true, '🙋 Кубик и за игрока', 'Среди тех, кто мог заметить, — и ваш герой, если он в том же помещении. Выключено — что заметил ваш герой, решаете вы сами. Заметил — модель узнаёт это, но реакцию героя играете вы.')}
          `)}
        `)}

        ${подгруппа('💊 Тело и здоровье', `
          ${галка('hud-enable-bodystate', settings .W0.enableBodyState !== false, '🔋 Состояние тела', 'Энергия, бодрость, сытость, стресс, сон и дела на завтра у каждого персонажа. Батарейки, колбы или строка — в «Вид блоков».')}
          ${галка('hud-enable-weight', settings .W0.enableWeight !== false, '⚖️ Вес и калории', 'Модель пишет рост и вес один раз и обновляет раз в неделю по времени сюжета')}
          ${галка('hud-enable-illness', settings .W0.enableIllness !== false, '🩹 Болезни и травмы', 'Болезни и травмы со стадией, симптомами, лечением и шкалой выздоровления — у персонажей и у игрока. Просится у модели, пишется только когда есть.')}
          ${галка('hud-enable-neglect', settings .W0.enableNeglect !== false, '🥀 Запущенное состояние', 'Дни подряд без еды и сна видны на карточке и в сюжете')}
          ${раздел('🌿 Живые детали', 'Голод, усталость и холод в самой истории', `
          ${галка('hud-enable-cues', settings .W0.enableBodyCues !== false, '🌿 Живые детали', 'Голод, жажда, усталость, боль, холод и жара в помещении, фазы цикла и другое модель показывает мелкими приметами в манере персонажа, а не называет. Сильное состояние — первым, неуместное в сцене (еда в драке) не уходит')}
          ${разметкаЧастоты()}
          ${галка('hud-cues-player', settings .W0.bodyCuesPlayer !== false, '🙋 Живые детали и про игрока', 'Выключено — приметы тела и напоминания «столько-то дней без еды и сна» уходят модели только про персонажей. Своего героя вы ведёте сами, и модель не пишет за него, как у него урчит живот или ноет рана. На карточке всё видно по-прежнему.')}
          ${разметкаВнеСцены()}
          ${галка('hud-preg-cues', settings .W0.pregnancyCues !== false, '👶 Приметы беременности', 'Живые детали по сроку: тошнота, растущий живот, изжога, отёки, шевеления малыша, тренировочные схватки, гнездование, тяга к еде. Только когда о беременности уже знают, и не чаще одной приметы беременности за паузу. Каждую можно выключить отдельно: «Глубокая настройка» → «Живые детали» → «Беременность».')}
          ${галка('hud-kid-cues', settings .W0.kidCues !== false, '🍼 Малыш в живых деталях', 'Пока малыш в сцене: веха со дня на день (первые шаги, первое слово), новое умение, голод, сон, зубки, колики, подгузник — и недосып родителей. Не чаще одной приметы малыша за паузу; в бою и в близости молчат. Каждую можно выключить отдельно: «Глубокая настройка» → «Живые детали» → «Малыш».')}
          `, 'hud-enable-cues')}
          ${раздел('🌸 Цикл и зачатие', 'Дни цикла, влечение и шанс забеременеть', `
          ${галка('hud-enable-menstruation', settings .W0.enableMenstruation !== false, '🌸 Цикл', 'День цикла, фаза, ожидаемые месячные, окно ПМС и задержка — кольцом, с советами по фазе. Только у тех, у кого есть матка, в том числе у игрока.')}
          <label class="hud-set-check" title="Строка под циклом: линия — склонность по фазе, её считает HUD; точки — желание из близости, когда о нём писали">💗 Влечение под циклом: <select id="hud-cycle-libido" class="hud-set-select"><option value="phase+actual"${(settings .W0.cycleLibido || 'phase+actual') === 'phase+actual' ? ' selected' : ''}>фаза и как было</option><option value="phase"${(settings .W0.cycleLibido || 'phase+actual') === 'phase' ? ' selected' : ''}>только по фазе</option><option value="off"${(settings .W0.cycleLibido || 'phase+actual') === 'off' ? ' selected' : ''}>не показывать</option></select></label>
          <label class="hud-set-check" title="Как часто близость приводит к беременности. «Как в жизни» — по настоящим данным о днях цикла и защите. «Реже» — вдвое реже, «Чаще» — вдвое чаще. Меняет шанс на карточке и для новых близостей, а сегодняшнюю близость пересчитывает, пока не сделан тест. Близости прошлых дней не меняет — их шанс можно поменять нажатием на процент в режиме ✎. У видов из «Биологии видов» шанс свой, он задаётся в их анкете."><span>🎲 Шанс зачатия</span>
            <select id="hud-conception-pace" class="hud-set-select">${[['rare', 'Реже'], ['real', 'Как в жизни'], ['often', 'Чаще']].map(([к, п]) => `<option value="${к}"${(settings .W0.conceptionPace || 'real') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <label class="hud-set-check" title="Точная поправка к шансу зачатия, в процентах. 100 — без поправки, 50 — вдвое реже, 200 — вдвое чаще, от 10 до 300. Умножается на выбор «Реже / Как в жизни / Чаще». Шанс одной близости всё равно не больше 100%.">🎯 Поправка шанса зачатия: ${число('hud-conception-mult', 10, 300, settings .W0.conceptionMult ?? 100, 60, 5)} %</label>
          `)}
          ${раздел('🤰 Беременность', 'Срок, осмотры и опасности', `
          ${галка('hud-enable-pregnancy', settings .W0.enablePregnancy !== false, '🤰 Беременность', 'Срок, триместр, симптомы и дата родов у того, кто беременен. Просится у модели, пишется только когда есть.')}
          ${галка('hud-preg-serious', settings .W0.pregnancySerious === true, '🩺 Тяжёлые находки на скрининге', 'Без этой галочки скрининг находит только безобидные особенности малыша')}
          <label class="hud-set-check" title="Что можно узнать до родов: зависит от эпохи или задаётся вручную"><span>🔎 Раскрытие беременности</span>
            <select id="hud-preg-reveal" class="hud-theme-select-input">
              <option value="auto" ${settings .W0.pregnancyReveal === 'auto' ? 'selected' : ''}>По эпохе</option>
              <option value="modern" ${settings .W0.pregnancyReveal === 'modern' ? 'selected' : ''}>Современность: УЗИ и скрининг</option>
              <option value="medieval" ${settings .W0.pregnancyReveal === 'medieval' ? 'selected' : ''}>Средневековье: только роды</option>
              <option value="all" ${settings .W0.pregnancyReveal === 'all' ? 'selected' : ''}>Всеведение: модель знает сразу</option>
            </select></label>
          ${галка('hud-enable-exams', settings .W0.enablePregnancyExams !== false, '🩺 Осмотры при беременности', 'Результаты осмотра на 12, 20 и 30 неделе: итог открываете вы')}
          ${галка('hud-enable-threat', settings .W0.enableThreatDice !== false, '🎲 Кубик угрозы', 'Если беременности грозит опасность, исход решает кубик')}
          ${галка('hud-enable-loss', settings .W0.enablePregnancyLoss !== false, '💔 Выкидыш и аборт','Кнопка и метка потери: HUD закрывает беременность и ведёт восстановление')}
          `, 'hud-enable-pregnancy')}
          ${раздел('🧬 Биология видов', 'Свои виды со своим циклом и беременностью', `
          ${разметкаВидов()}
          <label class="hud-set-check" title="Отключите профили видов только для этого чата. Настройки видов сохранятся и продолжат работать в других чатах.">💬 Биология видов в этом чате: <select class="hud-set-select" id="hud-chat-species"><option value="auto">как везде</option><option value="off"${(0,species_chat .a)() === 'off' ? ' selected' : ''}>выключена</option></select></label>
          `)}
          ${раздел('🍼 Роды и малыши', 'Вкладка «Детская»', `
          ${галка('hud-enable-babies', settings .W0.enableBabies !== false, '🍼 Роды и малыши', 'Вкладка «Детская»: вехи развития, нормы ухода и карточка каждого малыша — и рождённого в сюжете, и того, кто был до его начала. После родов промт (инструкция модели) беременности уходит, вместо него — послеродовой период (кормление, молоко).')}
          <label class="hud-set-check" title="Когда ребёнок старше — он уходит из «Детской» в обычные карточки персонажей, с тем же промтом (инструкцией модели)">🎓 Из «Детской» в карточки с ${число('hud-baby-years', 1, 12, Math.max(1, Number(settings .W0.babyGraduateYears) || 3), 52)} лет</label>
          <label class="hud-set-check" title="Ребёнок мог родиться до начала истории или быть приёмным. «Сама» — HUD открывает «Детскую», если малыш младше порога есть в последнем HUD или его называют карточка, персона или последние сообщения. «Всегда» — если HUD его не узнаёт: раздел уходит модели каждый ход, это около 900 токенов запроса.">🧸 Открывать «Детскую»: <select id="hud-babies-open" class="hud-set-select">${[['auto', 'сама: после родов или если есть малыш'], ['births', 'только после родов в сюжете'], ['always', 'всегда']].map(([к, п]) => `<option value="${к}"${(settings .W0.babiesOpen || 'auto') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <label class="hud-set-check" title="Число малышей и их пол (кубик или «изменить судьбу»): скрытым фактом для модели или только для тебя">👶 Число и пол малышей → модели: <select id="hud-baby-facts" class="hud-set-select"><option value="hidden"${settings .W0.babyFactsToModel !== 'off' ? ' selected' : ''}>скрытым фактом</option><option value="off"${settings .W0.babyFactsToModel === 'off' ? ' selected' : ''}>не отправлять — только для меня</option></select></label>
          `, 'hud-enable-babies')}
        `)}

        ${подгруппа('🧺 Быт', `
          ${галка('hud-enable-life', settings .W0.enableLife !== false, '🧺 Быт', 'Вкладка «Быт»: еда, сон, душ, стирка, одежда, деньги и дом по всем прошлым ходам. Модель добавляет короткий код быта только в ходы, где что-то такое было.')}
          <label class="hud-set-check" title="Видит ли модель итог быта и часов сцены («не ели 7 ч; долг сна 6 ч; ужин 19:00 пропущен»). Журнал в запрос не уходит никогда — только одна-две строки итога.">🧺 Быт → модели: <select id="hud-life-to-model" class="hud-set-num" style="width:auto"><option value="off"${['snapshot', 'macro', 'keys'].includes(settings .W0.lifeToModel) ? '' : ' selected'}>только мне</option><option value="snapshot"${settings .W0.lifeToModel === 'snapshot' ? ' selected' : ''}>строкой при снимке</option><option value="keys"${settings .W0.lifeToModel === 'keys' ? ' selected' : ''}>при снимке, только по теме</option><option value="macro"${settings .W0.lifeToModel === 'macro' ? ' selected' : ''}>макрос &#123;&#123;hudByt&#125;&#125;</option></select></label>
          <label class="hud-set-check" title="Норма сна для долга сна, часов">😴 Норма сна: ${число('hud-sleep-norm', 4, 12, settings .W0.sleepNorm ?? 8, 52)} ч</label>
        `)}

        ${подгруппа('🔞 Близость', `
          <label class="hud-set-check" title="Правила и поля близости — самая тяжёлая часть промта (инструкции модели). «Авто»: только когда сцена идёт по последнему HUD или начинается по словам последних сообщений. Кинки, фетиши и история секса на экране не пропадают — HUD берёт их из прошлых ходов.">🔞 Часть про близость:
          <select id="hud-nsfw-prompt" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
          <option value="auto"${(settings .W0.nsfwPrompt || 'auto') === 'auto' ? ' selected' : ''}>Авто — когда сцена идёт</option>
          <option value="always"${settings .W0.nsfwPrompt === 'always' ? ' selected' : ''}>Всегда</option>
          <option value="never"${settings .W0.nsfwPrompt === 'never' ? ' selected' : ''}>Никогда</option>
          </select>
          </label>
          ${галка('hud-enable-intimacy-extras', settings .W0.enableIntimacyExtras !== false, '🔞 Подробности сцены', 'Поза, раунд, длительность, защита, готовность к оргазму, пульс, дыхание и температура, звуки, следы на теле с таймером. Просится у модели только во время близости.')}
          ${галка('hud-enable-intimacy-cues', settings .W0.enableIntimacyCues !== false, '🌶️ Живые детали близости', 'Желание и влага до сцены, фетиш и кинк в сцене, размер и тугость, тело у самого оргазма (от 60), долгая сцена, месячные, живот, молоко, «после» — мелкими приметами в манере персонажа. Только когда часть про близость уходит модели (Всегда или Авто во время сцены); «после» ещё несколько ответов, пока не «Никогда». Каждую можно выключить — отдельно про персонажей и про игрока — в «Глубокой настройке», раздел «Живые детали».')}
          ${галка('hud-enable-underwear', settings .W0.enableUnderwear === true, '🩲 Бельё','В близости: какой комплект, кто выбирал и для кого, на месте ли. Просится у модели только в сцене; в карточке — под покрывалом, открывается нажатием.')}
          ${раздел('🌸 Первый раз', 'Как это видно и бывает ли больно', `
          ${галка('hud-first-time', settings .W0.firstTimeCues !== false, '🌸 Первый раз', 'Кто девственник или девственница — видно по «Количеству партнёров»: 0.')}
          <label class="hud-set-check" title="Шанс, что у девственницы в первый раз будет больно в начале и что будет ныть после. Без боли в начале шанс боли после — вдвое меньше. Если пальцы уже были внутри, боль при первом члене — вдвое реже. 0 — никогда, 100 — всегда">🎲 Боль в первый раз: в начале ${число('hud-first-pain', 0, 100, settings .W0.firstTimePainDuring ?? 70, 52)} %, после ${число('hud-first-pain-after', 0, 100, settings .W0.firstTimePainAfter ?? 50, 52)} %</label>
          <label class="hud-set-check" title="Шанс немного крови из лона у девственницы, когда в неё входят впервые.">🩸 Кровь в первый раз: ${число('hud-first-blood', 0, 100, settings .W0.firstTimeBlood ?? 40, 52)} %</label>
          `, 'hud-first-time')}
          ${раздел('💓 Темп и часы сцены', 'Ритм, X-ray и сколько длится сцена', `
          ${галка('hud-enable-tempo', settings .W0.enableTempo !== false, '💓 Темп и X-ray', 'Под полосой сцены: темп толчков, ритм и X-ray в разрезе. Выключите — блока не будет совсем, ни в одном виде. Модель ничего для него не пишет, промт (инструкция модели) не меняется.')}
          ${галка('hud-enable-sceneclock', settings .W0.enableSceneClock !== false, '🕰 Часы сцены', 'Под полосой сцены: сколько шла близость по времени сюжета и что за это время пропустили по расписанию — ужин, звонок, кто-то ждал. Считает HUD, у модели ничего не просится.')}
          `)}
          ${раздел('🩺 Защита и здоровье', 'ЗППП и бережные напоминания', `
          ${пунктыЗППП()}
          ${галка('hud-enable-rest', settings .W0.enableRestHints !== false, '🕊 Напоминания о близости', 'Полупрозрачные подсказки после потери, родов и свежей раны. Модели не уходят')}
          `)}
        `)}

        ${подгруппа('🚪 Закрытая сцена', `
          <label class="hud-set-check" title="Пока сцена закрыта, HUD пишет модели только о тех, кто в ней: живые детали, доверие, шрамы. Сроки, праздники и приглашения ждут конца сцены. «Тем временем», перехваты и телефон ведутся дальше, но только в блоке HUD. Новые люди не входят, если кого-то не позовёт кто-то из сцены или этого не требует уже начатое событие. Кто в сцене — по прошлому HUD, а не по именам в тексте. Вручную — пункт «Закрыть сцену» в меню у поля ввода, круг — чипом над полем.">🚪 Закрывать сцену: <select id="hud-scene-focus" class="hud-set-num" style="width:auto"><option value="auto"${(settings .W0.sceneFocus || 'auto') === 'auto' ? ' selected' : ''}>сама — при близости и прелюдии</option><option value="manual"${settings .W0.sceneFocus === 'manual' ? ' selected' : ''}>только вручную</option></select></label>
          <label class="hud-set-check" title="Параллельная сцена — когда сообщение модели уходит от тех, кто в сцене, к другим героям где-то ещё: «а в это время…». «Кроме закрытой сцены» — можно всегда, кроме неё. «Никогда» — ответ всегда остаётся в сцене; что делают другие, модель пишет только в «Тем временем» в HUD.">🎬 Параллельные сцены в сообщении: <select id="hud-scene-cutaways" class="hud-set-num" style="width:auto"><option value="yes"${(settings .W0.sceneCutaways || 'yes') === 'yes' ? ' selected' : ''}>можно, кроме закрытой сцены</option><option value="no"${settings .W0.sceneCutaways === 'no' ? ' selected' : ''}>никогда</option></select></label>
        `)}

        ${подгруппа('⚔️ Бой и споры', `
          ${галка('hud-enable-combat', settings .W0.enableCombat !== false, '⚔️ Бой', 'Вкладка «Бой»: этап, очередь, дистанции, раны на силуэте, оружие, адреналин, выдержка, погоня. Просится у модели только когда есть опасность.')}
          <label class="hud-set-check" title="Когда просить бой у модели: «Сам решает» — если бой ещё идёт, в последних сообщениях опасность или свежая рана.">⚔️ Бой в инструкции для ИИ: <select id="hud-combat-prompt" class="hud-set-num" style="width:auto"><option value="auto"${(settings .W0.combatPrompt || 'auto') === 'auto' ? ' selected' : ''}>сам решает</option><option value="always"${settings .W0.combatPrompt === 'always' ? ' selected' : ''}>всегда</option><option value="never"${settings .W0.combatPrompt === 'never' ? ' selected' : ''}>никогда</option></select></label>
          ${галка('hud-enable-duel', settings .W0.enableVerbalDuel !== false, '💬 Словесная дуэль', 'Пока идёт спор: кто ведёт и насколько, кто что уступил, градус — и запись памяти, которая всплыла в споре. Просится у модели только в ходы со спором.')}
        `)}

        ${подгруппа('📖 Дневник, сны и мир', `
          ${галка('hud-enable-diary', settings .W0.enableDiary, '📖 Дневник', 'Личные записи персонажа своими словами: что он сам думает о случившемся')}
          ${галка('hud-enable-dreams', settings .W0.enableDreams, '🌙 Сны', 'Что персонажу приснилось и какие образы за этим стоят')}
          ${галка('hud-enable-world', settings .W0.enableWorld, '🌍 Мир', 'Что происходит вокруг: новости, слухи, объявления, прогноз, гороскоп, комментарии')}
          ${галка('hud-meanwhile', settings .W0.meanwhile !== false, '🕰 Тем временем', '1–2 важных человека вне кадра: где они сейчас, что делают и думают, что знают о главном, чего не знают и о чём догадываются. Свёрнутым блоком в «Мире», под газетами; нет «Мира» в ходе — в «Памяти». Модель продолжает их прошлую запись. Стоит немного токенов ответа.')}
          ${раздел('🗺️ Что есть в «Мире»', 'Экономика, афиша, фракции, службы, гороскоп', `
          ${галка('hud-enable-economy', settings .W0.enableEconomy !== false, '💹 Экономика', 'Курсы валют, цены и зарплаты мира — по строке на каждое.')}
          ${галка('hud-enable-events', settings .W0.enableEvents !== false, '🎭 Афиша', 'Что идёт в кино, театре, на концертах и на улице — готовые зацепки для сцены.')}
          <label class="hud-set-check" title="Отдельный слой мира: как банды, полиция, гильдии, однокурсники относятся к игроку или персонажу — шкала от −100 до 100 и за что. У каждой группы есть замок: пока он стоит, её репутация не меняется. Работает, когда включён Мир.">🛡 Фракции и репутация:
            <select id="hud-factions" class="hud-theme-select-input">
              <option value="user" ${(settings .W0.factions || 'user') === 'user' ? 'selected' : ''}>к игроку</option>
              <option value="char" ${settings .W0.factions === 'char' ? 'selected' : ''}>к персонажу</option>
              <option value="both" ${settings .W0.factions === 'both' ? 'selected' : ''}>к обоим — две вкладки</option>
              <option value="off" ${settings .W0.factions === 'off' ? 'selected' : ''}>выключено</option>
            </select>
          </label>
          ${галка('hud-enable-city', settings .W0.enableCity !== false, '🏛 Городские службы', 'Пробки, дороги, транспорт, коммунальные службы и ЧП.')}
          ${галка('hud-enable-horoscope', settings .W0.enableHoroscope !== false, '🔮 Гороскоп', 'Знаки зодиака на день и общая удача. Чистое развлечение — прогноз погоды остаётся и без него.')}
          `)}
          ${раздел('🎉 Праздники', 'Какие бывают и когда о них напоминать', `
          ${галка('hud-enable-era-holidays', settings .W0.enableEraHolidays !== false, '🎉 Праздники эпохи', 'Праздники в календаре телефона и лёгкий фон в сцене')}
          ${галка('hud-holiday-gen', settings .W0.holidayGen !== false, '✨ Праздники мира', 'Кнопка «Праздники» в календаре телефона: модель находит праздники фандома или придумывает свои по лорбуку, персоне и карточке. Выбранные попадают в календарь; модели — короткое напоминание, вам — предложение начать подготовку.')}
          <label class="hud-set-check" title="Когда напоминать модели о празднике мира: в сам день или ещё за два дня до него. Напоминание — одна строка о том, что событие в сюжете есть.">🔔 Напоминать модели о празднике:
            <select id="hud-holiday-reminder" class="hud-theme-select-input">
              <option value="day" ${(settings .W0.holidayReminder || 'day') === 'day' ? 'selected' : ''}>в день праздника</option>
              <option value="before" ${settings .W0.holidayReminder === 'before' ? 'selected' : ''}>за 2 дня и в день</option>
              <option value="off" ${settings .W0.holidayReminder === 'off' ? 'selected' : ''}>не напоминать</option>
            </select>
          </label>
          <label class="hud-set-check" title="За сколько дней до праздника мира над вкладками появится вопрос «Начать подготовку?». «Да» — модель в следующем ответе узнает, что событие скоро. 0 — не предлагать.">🗓 Предлагать подготовку за (дней):
            <input type="number" id="hud-holiday-prep" class="hud-theme-select-input" min="0" max="60" step="1" value="${Number.isFinite(parseInt(settings .W0.holidayPrepDays, 10)) ? parseInt(settings .W0.holidayPrepDays, 10) : 7}">
          </label>
          `)}
          ${раздел('💐 Подготовка к встречам', 'Что успеть до свидания или ужина', `
          ${галка('hud-date-prep', settings .W0.datePrep !== false, '💐 Подготовка к встречам', 'Приняли приглашение с датой — свидание, ужин, поездку? За те же дни, что и к празднику, над вкладками появится «Начать подготовку?»: модель предложит план — что надеть, подарок, куда и как добраться, о чём поговорить. Дальше всё как у праздников: шаги можно сохранить себе, отдать модели, отмечать сделанные, а в сам день модель узнает, что успели.')}
          <label class="hud-set-check" title="Что модель получает, когда вы отправили ей подготовку. «Вести список» — каждый ход видит шаги, которые ещё не сделаны, и отмечает сделанные в HUD; вы тоже можете зачёркивать их нажатием. В сам день события модель узнаёт, что успели. «Разово» — одна подсказка со следующим ответом.">📋 Подготовка для модели
            <select id="hud-prep-tracking" class="hud-theme-select-input">
              <option value="list" ${settings .W0.prepTracking !== 'once' ? 'selected' : ''}>вести список — модель отмечает сделанное</option>
              <option value="once" ${settings .W0.prepTracking === 'once' ? 'selected' : ''}>разово — одна подсказка</option>
            </select>
          </label>
          `, 'hud-date-prep')}
        `)}
        ${(0,settings_deep["разметкаГлубокой"])()}
      `, '', 'Блоки с картинками: включить и выключить')}

      ${группа('📊 Свои показатели', (0,settings_deep["разметкаСвоихСтатов"])(), ' data-adv', 'Своя шкала: голод, магия, что угодно')}


      ${группа('🎨 Вид и язык', `
        <label class="hud-set-check hud-set-lang" data-i18n-skip title="Язык интерфейса HUD и того, на каком языке модель пишет HUD. Страница перезагрузится. / Language of the HUD interface and of the values the model writes. The page will reload.">🌐 Язык / Language:
          <select id="hud-language" class="hud-theme-select-input">
            ${optionЯзыков()}
          </select>
        </label>
        <div class="hud-set-lang-file">
          <button type="button" id="hud-lang-file-load" class="menu_button" title="Проверить свой перевод: таблица translations/template.csv с заполненной колонкой translation. Хранится только в этом браузере, файлы расширения не меняются.">📄 Загрузить перевод (.csv)</button>
          <button type="button" id="hud-lang-file-remove" title="Убрать загруженный файл перевода и вернуться к встроенному языку" class="menu_button" ${(0,i18n .My)() ? '' : 'hidden'}>✕ Убрать файл перевода</button>
          <input type="file" id="hud-lang-file-input" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" hidden>
        </div>
        ${галка('hud-table-lang-values', settings .W0.tableLangValues !== false, '✍️ HUD на языке перевода', 'Для языков из таблицы (китайский, испанский и другие): модель пишет значения HUD на этом языке, как и историю. Выключено — по-английски. Ключи и короткие коды всегда английские. Часть автоматики, которая узнаёт слова (иконки погоды, настроение музыки), понимает только русский и английский.')}
        ${раздел('🔣 Значки и портреты', 'Эмодзи или рисунки', `
        <label class="hud-set-check" title="Эмодзи рисует система: на Windows, Android и iPhone они разные, а на Windows 10 часть — квадратики. Рисунки одинаковы везде, в цвет и рисунок темы (линия, тушь, пиксель, округлый — «Кастомизация» → «Рисунок значков»). В свёрнутой шапке часы показывают время сцены, погода — настоящую погоду с солнцем или луной.">🔣 Значки:
          <select class="hud-theme-select-input" data-key="iconSet" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
            <option value="emoji"${settings .W0.iconSet === 'emoji' ? ' selected' : ''}>Эмодзи везде</option>
            <option value="header"${(settings .W0.iconSet || 'header') === 'header' ? ' selected' : ''}>Рисунки в свёрнутой шапке</option>
            <option value="svg"${settings .W0.iconSet === 'svg' ? ' selected' : ''}>Рисунки везде</option>
          </select>
        </label>
        <label class="hud-set-check" title="Как нарисован зверь на карточке спутника. Милые — круглые мордочки с большими глазами. Реализм — мех прядями, объём светом и тенью, глаза с радужкой и зрачком по виду. Окрас, узор и цвет глаз у обоих берутся из описания спутника.">🐾 Портреты спутников:
          <select class="hud-theme-select-input" data-key="petPortrait" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
            <option value="cute"${settings .W0.petPortrait !== 'real' ? ' selected' : ''}>Милые</option>
            <option value="real"${settings .W0.petPortrait === 'real' ? ' selected' : ''}>Реализм</option>
          </select>
        </label>
        `)}
        ${раздел('🗂 Где показывать HUD', 'В сообщениях, сбоку, сводки в тексте', `
        <label class="hud-set-check" title="Сбоку — панель у края окна (справа или слева) с HUD последнего ответа; открывается значком в верхней полосе Таверны, стрелками листаются прошлые ходы. «Только сбоку» — в сообщениях вместо карточки маленькая кнопка «HUD · время», она открывает этот ход в панели; полные карточки в ленте не собираются, и длинные чаты становятся легче. На телефоне панель выезжает поверх чата.">🗂 Где HUD:
          <select id="hud-sidebar" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
            <option value="off"${(settings .W0.hudSidebar || 'off') === 'off' ? ' selected' : ''}>В сообщениях</option>
            <option value="both"${settings .W0.hudSidebar === 'both' ? ' selected' : ''}>Сбоку и в сообщениях</option>
            <option value="side"${settings .W0.hudSidebar === 'side' ? ' selected' : ''}>Только сбоку</option>
          </select>
        </label>
        <div class="hud-set-apps hud-side-opts"${(settings .W0.hudSidebar || 'off') === 'off' ? ' hidden' : ''}>
          <label title="Своя — ширина тянется за край панели, от узкой до почти всего окна, поверх чата. До чата — панель занимает всё место между колонкой чата и краем окна (на ПК); когда тянешь край, у колонки чата ширина прилипает к ней. Если места меньше 300 px — своя ширина поверх чата.">Ширина:
            <select id="hud-side-fit"><option value="manual"${settings .W0.hudSideFit !== 'chat' ? ' selected' : ''}>Своя</option><option value="chat"${settings .W0.hudSideFit === 'chat' ? ' selected' : ''}>До чата</option></select>
          </label>
          <label title="У какого края окна стоит боковая панель HUD">Край:
            <select id="hud-side-edge"><option value="right"${settings .W0.hudSideEdge !== 'left' ? ' selected' : ''}>Справа</option><option value="left"${settings .W0.hudSideEdge === 'left' ? ' selected' : ''}>Слева</option></select>
          </label>
        </div>
        ${галка('hud-summary-cards', settings .W0.summaryCards !== false, '📋 Сводки HUD в тексте — карточкой', 'Строки [HUD_SUMMARY] … [/HUD_SUMMARY] в сообщениях (в старых и вычищенных чатах) показываются карточкой: дата, время и погода значками, люди по местам, событие и новое. Нажатие раскрывает полный HUD этого сообщения, если он в нём есть. Только вид: текст сообщения не меняется.')}
        `)}
        ${раздел('📅 Дата, время, градусы', 'В каком виде их показывать', `
        <div class="hud-set-units">
          <label class="hud-set-check" title="Как показывать дату в карточке: в шапке сцены, в телефоне, в дневниках. Модель пишет дату как раньше — HUD только меняет запись на экране.">📅 Формат даты:
            <select id="hud-date-format" class="hud-theme-select-input">
              <option value="dmy" ${(settings .W0.dateFormat || 'dmy') === 'dmy' ? 'selected' : ''}>17.10.2024 — день.месяц.год</option>
              <option value="ymd" ${settings .W0.dateFormat === 'ymd' ? 'selected' : ''}>2024/10/17 — год/месяц/день</option>
              <option value="mdy" ${settings .W0.dateFormat === 'mdy' ? 'selected' : ''}>10/17/2024 — месяц/день/год</option>
              <option value="iso" ${settings .W0.dateFormat === 'iso' ? 'selected' : ''}>2024-10-17 — ISO</option>
              <option value="cjk" ${settings .W0.dateFormat === 'cjk' ? 'selected' : ''}>2024年10月17日</option>
            </select>
          </label>
          <label class="hud-set-check" title="В чём показывать температуру: погода, прогноз, телефон, температура тела. Модель пишет в °C, HUD пересчитывает на экране.">🌡 Температура:
            <select id="hud-temp-unit" class="hud-theme-select-input">
              <option value="c" ${settings .W0.tempUnit !== 'f' ? 'selected' : ''}>°C — Цельсий</option>
              <option value="f" ${settings .W0.tempUnit === 'f' ? 'selected' : ''}>°F — Фаренгейт</option>
            </select>
          </label>
          <label class="hud-set-check" title="Как показывать время: на часах сцены, в телефоне, в дневниках и расписаниях. Модель пишет 24-часовое время, HUD меняет запись на экране. Длительность звонков и голосовых не трогается.">🕘 Время:
            <select id="hud-time-format" class="hud-theme-select-input">
              <option value="24" ${settings .W0.timeFormat !== '12' ? 'selected' : ''}>21:40 — 24 часа</option>
              <option value="12" ${settings .W0.timeFormat === '12' ? 'selected' : ''}>9:40 PM — 12 часов</option>
            </select>
          </label>
          <label class="hud-set-check" title="В чём показывать скорость ветра. «Как пишет модель» — без пересчёта; иначе м/с, км/ч и мили в час пересчитываются на экране.">💨 Ветер:
            <select id="hud-wind-unit" class="hud-theme-select-input">
              <option value="auto" ${!['ms', 'kmh', 'mph'].includes(settings .W0.windUnit) ? 'selected' : ''}>как пишет модель</option>
              <option value="ms" ${settings .W0.windUnit === 'ms' ? 'selected' : ''}>м/с</option>
              <option value="kmh" ${settings .W0.windUnit === 'kmh' ? 'selected' : ''}>км/ч</option>
              <option value="mph" ${settings .W0.windUnit === 'mph' ? 'selected' : ''}>mph — мили в час</option>
            </select>
          </label>
        </div>
        `)}
        ${раздел('❔ Подсказки и значки', 'Пояснения к полям и разовые подсказки', `
        ${галка('hud-show-hints', settings .W0.showHints !== false, '❔ Показывать пояснения', 'Рядом с названием вкладки и рядом со знакомыми полями появляется маленький вопросик. По нажатию разворачивается объяснение: за что отвечает, почему показалось и как читать.')}
          ${галка('hud-enable-attn', settings .W0.enableAttnBadges !== false, '🔔 Значки вопросов', 'Число на вкладке и в шапке, когда HUD ждёт вашего ответа')}
          ${галка('hud-enable-hints', settings .W0.enableHintButtons !== false, '✨ Разовые подсказки', 'Кнопка со звёздочкой: выбранная плашка уходит модели в следующий ответ')}
        `)}
        ${раздел('📏 Ширина и высота HUD', 'Карточка на телефоне, вкладки, экран телефона', `
        ${разметкаПревью()}
        <label class="hud-set-check" title="Насколько широкий HUD в сообщении, когда чат открыт на телефоне или в узком окне. «Во весь экран» — карточка шире текста и больше по размеру: заходит под аватарку и до правого края. «Как текст» — узкая, как раньше. На компьютере не меняется.">↔️ Ширина HUD на телефоне:
          <select id="hud-phone-card-width" class="hud-theme-select-input">
            <option value="full" ${settings .W0.phoneCardWidth !== 'text' ? 'selected' : ''}>во весь экран</option>
            <option value="text" ${settings .W0.phoneCardWidth === 'text' ? 'selected' : ''}>как текст сообщения</option>
          </select>
        </label>
        <label class="hud-set-check" title="Выше этой высоты вкладка «Память» прокручивается внутри карточки, а не растягивает её. 0 — такой же высоты, как остальные вкладки. Своё число — Память станет выше или ниже остальных, и карточка будет менять высоту, когда вы переходите в неё. Только вид: в запрос это не уходит.">📏 Максимальная высота Памяти (0 — как у вкладок): ${число('hud-memory-max-height', 0, 1500, Number(settings .W0.memoryMaxHeight) || 0, 70)} px</label>
        <label class="hud-set-check" title="Персонаж, вы, дневник, мир, сны, питомцы и остальные вкладки — все одной высоты, кроме телефона. Длинное прокручивается внутри, у короткого снизу остаётся пустое место, зато карточка не прыгает. Если число больше экрана, короткие вкладки до него не растягиваются. Память по умолчанию такой же высоты, свою можно задать строкой выше.">📏 Максимальная высота вкладок (0 — стандартная): ${число('hud-tab-max-height', 0, 1500, settings .W0.tabMaxHeight || 0, 70)} px</label>
        <label class="hud-set-check" title="Высота телефона во вкладке карточки. Главный экран и все приложения — ровно этой высоты, что длиннее — листается внутри. 0 — стандартная: 610 px. Плавающий телефон подстраивается под окно сам.">📱 Высота телефона на ПК (0 — стандартная): ${число('hud-phone-height', 0, 1200, settings .W0.phoneHeight || 0, 70)} px</label>
        <label class="hud-set-check" title="То же для телефона и узкой карточки HUD. 0 — стандартная: 520 px.">📱 Высота телефона на узком экране (0 — стандартная): ${число('hud-phone-height-narrow', 0, 1200, settings .W0.phoneHeightNarrow || 0, 70)} px</label>
        `)}
        ${раздел('🛡️ Защита вида и перевода', 'Чтобы тема и переводчик не портили HUD', `
        ${галка('hud-tavern-auto-light', settings .W0.tavernAutoLight !== false, '☀️ На светлой теме Таверны HUD тоже светлый', 'Если вы не выбирали тему и цвета HUD, на светлой теме Таверны он сам встаёт «Как в Таверне»: светлые плашки и тёмные буквы. Вернули тёмную тему — вернулся и обычный вид. Выбрали тему или цвет сами — останется ваше.')}
        ${галка('hud-shield-theme-css', settings .W0.shieldThemeCss !== false, '🛡️ Тема Таверны не перекрашивает HUD', 'Своя тема Таверны часто оформляет текст сообщений: красит курсив, подчёркивает жирное маркером, меняет цитаты, код и ползунки. HUD живёт внутри сообщения и получал всё это тоже — цвета статусов сливались в один, через заголовки шли полосы. Включено: такие правила темы украшают только текст сообщений, а HUD рисует себя сам. То же со стилями HTML-плашек в ответах модели: они больше не сжимают карточку. Правила темы, где прямо назван HUD, работают как прежде.')}
          ${галка('hud-chat-translation', settings .W0.chatTranslation !== false, '🛡 Защита HUD при переводе чата', 'Для перевода чата в Таверне (Chat Translation: Google, Yandex, DeepL и другие). Блок HUD не уходит на перевод и не портится, а карточка переведённого ответа показывается на языке перевода тем же сервисом. В сообщении и для модели остаётся оригинал. Строки карточки тоже отправляются этому сервису.')}
        `)}
        ${подгруппа('🖌 Оформление по чатам', `
        ${галка('hud-look-per-chat', settings .W0.lookPerChat !== false, 'Своё оформление у каждого чата', 'Эпоха, тема, палитра, шрифты, виды блоков и украшения запоминаются отдельно для каждой истории и возвращаются при переходе в неё. Промпты, лимиты и включённые блоки — общие')}
        ${заметка('Поменяли вид в чате — он запоминается за этим чатом, остальные остаются как были. Чаты без своего вида получают общее оформление. Картинка фона общая для всех.')}
        <div class="hud-chatlook-box">${(0,chat_looks .cD)()}</div>
      `)}
        ${подгруппа('🧷 Списки из прошлых ходов', `
          <div class="hud-set-apps">
            <button type="button" id="hud-memory-back" class="hud-theme-act" title="Найти в прошлых ходах, и в спрятанных тоже, секреты, важное и обещания, которых нет в последнем HUD. Вы отметите, что вернуть. Без запроса к модели">🧵 Вернуть память из прошлых ходов</button>
          </div>
          ${галка('hud-carry-over', settings .W0.carryOver !== false, '🧷 Держать списки из прошлых ходов', 'Переписки, секреты, важное, заметки, календарь и новости из прошлых ходов остаются на экране, даже если модель перестала их повторять. Работает только на отрисовке: в запрос к модели не уходит ни одного лишнего символа.')}
          <div class="hud-set-apps">
            <label title="Сколько предыдущих ходов просматривать. За столько же ходов фракции показывают «Как менялось»; вся история репутации — в архиве. У телефона может быть своё число: «📱 Телефон» → «История телефона». Больше — дольше собирается карточка.">Ходов назад: ${число('hud-carry-turns', 0, 200, settings .W0.carryTurns)}</label>
            <label title="Предел длины каждого списка: секретов, заметок, событий календаря и прочего.">Записей в списке: ${число('hud-carry-items', 1, 200, settings .W0.carryMaxItems)}</label>
            <label title="Предел длины одной переписки в телефоне и в перехватах.">Сообщений в чате: ${число('hud-carry-msgs', 1, 500, settings .W0.carryMaxMessages)}</label>
        </div>
        ${галка('hud-away-fill', settings .W0.awayFillFromPast !== false, '🗂️ Вне сцены — дополнять карточку прошлым', 'У того, кто вне сцены, модель не пишет внешность, одежду, вещи, реплики, страхи и отметины. Включено — карточка берёт их из последних ходов, где персонаж был в кадре, и помечает такие строки «прежнее». Выключено — видно ровно то, что прислала модель. Если модель всё же прислала эти поля, карточка покажет присланное.')}
        `)}
        ${подгруппа('🖼️ Аватарки персонажей', `
          <div data-guide-note style="font-size:12px; opacity:.78;">Одна картинка — на любое число имён: впишите их через запятую, вместе с английским написанием. Аватарка встанет всюду, где сейчас кружок с инициалами: блок персонажей, чаты телефона, перехваты. Заодно HUD запомнит, что это один человек: перечисленные вместе написания сливаются в графе отношений, в шапках чатов и при выборе стороны сообщений, а имена из разных списков считаются разными людьми.</div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <button type="button" id="hud-ava-add" class="hud-theme-act" title="Аватарки персонажей. Включите правку (в шапке HUD «⋯» → ✎) и нажмите на портрет персонажа. Здесь можно добавить картинку и указать имена вручную." style="cursor:pointer;">➕ Добавить изображение</button>
            <span id="hud-ava-status" style="font-size:11px; opacity:.75;"></span>
          </div>
          <div data-guide-note>У каждого бота свой набор аватарок. Для игрока HUD берёт фото активной персоны. Уберите ручное фото, чтобы вернуть автоматическое.</div>
          <button type="button" id="hud-ava-import-old" class="hud-theme-act" title="Копирует старый общий список в текущий набор. Уже назначенные фото и имена сохранятся." hidden>Скопировать прежние общие аватарки сюда</button>
          <button type="button" id="hud-ava-clean" class="hud-theme-act" title="Покажет размер папки аватарок HUD и предложит удалить только свободные файлы. Учитываются все боты, группы, персоны и прежний общий список.">Проверить хранилище аватарок</button>
          <div id="hud-ava-space" role="status"></div>
          <div id="hud-ava-list" class="hud-ava-list"></div>
          <div data-guide-note style="font-size:12px; opacity:.78; margin-top:2px;">Закреплённые аватарки — страховка на случай, когда картинка из чата достаётся не тому: если у {{char}} указаны имена, никто, кроме них, его фото уже не получит.</div>
          <div id="hud-ava-pinned" class="hud-ava-list"></div>
        `)}
      `, '', 'Тема, шрифт, английский интерфейс')}

      ${группа('💰 Дешевле и быстрее', `
        ${заметка('Токен — кусочек текста, примерно полслова: модель читает и пишет токенами, и чем их больше, тем дольше и дороже каждый ответ.')}
        ${заметка('Как сделать HUD дешевле, не теряя того, что он отслеживает. Почти всё здесь уже включено и работает само; быстрый выбор — «Какой у вас ИИ» в «Быстром старте».')}
        ${галка('hud-prompt-short', settings .W0.hudPromptShort === true, '📝 Короткая инструкция', 'Те же правила HUD, сказанные короче: перехваты ссылаются на правила переписок, теги телефона одним списком, у игрока формат «как у персонажей», общие правила без пересказов. Около 700–800 токенов меньше в каждом запросе. Пробная: если модель стала хуже писать HUD, выключите.')}
        ${галка('hud-auto-sections', settings .W0.hudAutoSections !== false, '🎛 Разделы по необходимости', 'Подробные правила беременности, питомцев, спора, гороскопа, дома, зарплаты и цикла уходят модели целиком, только когда они нужны: это есть в последнем HUD, в карточке или в последних сообщениях. Остальные ходы — короткая строка, а беременность не упоминается совсем. Блоки на карточке остаются. Выключено — все правила в каждом ходе. Отдельная сборка HUD всегда получает их целиком.')}
        ${галка('hud-one-line', settings .W0.hudOneLine !== false, '📏 HUD одной строкой', 'Модель пишет JSON HUD в одну строку, без переносов и отступов: ответ короче примерно на десятую часть токенов (около 700 на ход) и приходит быстрее. На карточке всё как прежде. Выключите, если модель начнёт путаться в скобках.')}
        ${раздел('♻️ Писать только новое', 'Что модель не повторяет в каждом ответе', `
        ${галка('hud-no-change', settings .W0.hudNoChange !== false, '♻️ Не переписывать то, что не изменилось', 'Внешность, одежду, кинки, фетиши, «никогда» и последний секс модель пишет коротким «nc» (no change), если они слово в слово как в прошлом HUD. HUD сразу подставляет прежнее значение: на карточке и в архиве всё полное. Экономит токены ответа. Выключено — модель каждый ход выписывает эти поля заново целиком, и слова в них могут немного меняться.')}
        ${галка('hud-world-daily', settings .W0.hudWorldDaily !== false, '🗞️ Мир раз в сюжетный день', 'Новости, слухи, прогноз, курсы, афишу, город, объявления и гороскоп модель пишет только в первом HUD нового дня или когда в них что-то меняется. Остальные ходы HUD показывает прежние. Комментарии пишутся каждый ход.')}
        ${галка('hud-memory-delta', settings .W0.hudMemoryDelta !== false, '🧠 Память: только новое', 'В фактах, ружьях, секретах и журнале дня модель пишет только новое и изменённое, а не переписывает всё заново. HUD сам собирает полный список из прошлого хода. Сработавшее ружьё уходит через ход, как раньше.')}
        ${галка('hud-away-short', settings .W0.hudAwayShort !== false, '🚶 Кто вне сцены — коротко', 'Персонажи, которых нет в сцене (в другом месте и не названы в последних сообщениях), в снимке и в ответе модели — только живым: где, статус, тело и здоровье, цикл, цели, расписание, мысль, отношения, доверие, флаги. Они продолжают жить — переходят, пишут, звонят. Внешность, одежду, вещи, реплики, страхи, отметины и воспоминания карточка берёт из прошлых ходов. Действует и в отдельной сборке HUD.')}
        `)}
        ${раздел('📸 Прошлые HUD в запросе', 'Сколько их видит модель и в каком виде', `
        ${галка('hud-snapshot', settings .W0.hudSnapshot !== false, '📸 Напоминать модели прошлый HUD', 'Последний HUD в коротких кодах, без пустых полей: модель обновляет его под новый ответ, а не собирает мир заново. Последний HUD не дублируется: из истории он вырезается и переезжает в снимок. Снимок считается одним из HUD, которые модель видит целиком.')}
        <label class="hud-set-check" title="Сводка HUD — строка [HUD_SUMMARY]. В истории, которая уходит модели, полный HUD старых ответов убирается, а на его месте остаётся короткий пересказ: дата, время, погода, кто где, событие хода и что изменилось. Сам чат не меняется: в сообщениях HUD остаётся полным. Здесь — сколько последних HUD модель видит целиком. Снимок в конце инструкции считается одним из них: при 1 (рекомендуется) — только снимок, при 2 — снимок и один полный HUD в истории (+тысячи токенов). 0 = все HUD сводками, снимка нет. Сводки работают и при выключенном сетевом перехвате.">💾 Сколько прошлых HUD ИИ видит целиком: ${число('hud-keep-count', 0, 10, settings .W0.hudsToKeep, 40)}</label>
        ${заметка('Сводка HUD — зачем: полный HUD в каждом ответе стоит тысячи токенов. Чтобы история не раздувалась, в запросе к модели у старых ответов HUD заменяется одной короткой строкой [HUD_SUMMARY]: дата, время, кто где, событие хода и что изменилось. Модель помнит ход сюжета, а в контекст влезает больше сообщений. Сам чат не меняется: в сообщениях HUD остаётся полным.')}
        ${галка('hud-summary-cut', settings .W0.hudSummaryCut === true, '✂️ Старые HUD убирать совсем, без пересказа', 'Старые HUD уходят модели без сводки [HUD_SUMMARY]: блок вырезается из истории запроса целиком, без короткого пересказа. Экономит токены, но модель хуже помнит, когда и где что было. Полными по-прежнему остаются последние HUD по числу выше. Сам чат не меняется.')}
        `)}
        ${(0,settings_deep["разметкаВыбораСводки"])()}
        ${(0,settings_deep["разметкаСжатия"])()}
        ${(0,settings_deep["разметкаРазмеров"])()}
      `, ' data-adv', 'Если дорого или долго отвечает')}

      ${группа('🔧 Если HUD не появляется', `
        <label class="hud-set-check" title="Вместе с ответом — модель пишет HUD в том же ответе, что и историю: проще всего и без лишних запросов. Отдельным запросом — после каждого ответа HUD пишется вторым запросом; модель для него выбирается в «Быстром старте», в «Какая модель пишет HUD». Только по кнопке — ответы приходят без HUD, а под каждым кнопка «➕ Создать HUD».">🔌 Когда пишется HUD: <select id="hud-appear" class="hud-theme-select-input"><option value="with"${settings .W0.autoInject ? ' selected' : ''}>Вместе с ответом персонажа</option><option value="after"${!settings .W0.autoInject && settings .W0.hudSeparate ? ' selected' : ''}>Отдельным запросом после ответа</option><option value="button"${!settings .W0.autoInject && !settings .W0.hudSeparate ? ' selected' : ''}>Только по кнопке «➕ Создать HUD»</option></select></label>
<details class="hud-set-adv" style="margin:8px 0 10px"><summary style="cursor:pointer">🧭 Какие сведения из HUD получает модель истории</summary>
          <div style="font-size:12px;opacity:.78;margin:6px 0">Действует при HUD «Отдельным запросом» или «Только по кнопке». В основной запрос попадут только отмеченные поля прошлого HUD; полную схему получает выбранный профиль HUD. При HUD «Вместе с ответом» основная модель всё равно получает полный снимок, потому что сама формирует HUD. Имя персонажа добавляется автоматически. Секреты, дневники, телефоны и близость сюда не входят.</div>
          <div id="hud-story-context-fields" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:4px 10px">${ПОЛЯ_КОНТЕКСТА_ИСТОРИИ.map(([код, имя]) => `<label title="Передавать модели истории выбранное поле из прошлого HUD" style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-hud-story-field="${код}"${(Array.isArray(settings .W0.hudStoryContextFields) ? settings .W0.hudStoryContextFields : (settings .L6.hudStoryContextFields || history_context .l)).includes(код) ? ' checked' : ''}>${имя}</label>`).join('')}</div>
        </details>

        <label class="hud-set-check hud-set-adv" id="hud-every-row" title="HUD пишется не в каждом ответе персонажа, а в каждом N-м — экономит токены и запросы. Работает и вместе с ответом, и отдельным запросом, как выбрано выше. Между ними ответы приходят без HUD, как в режиме «только по кнопке»: под ними кнопка «➕ Создать HUD», а карточка остаётся от прошлого HUD, поэтому HUD отстаёт от истории на несколько ответов. Свайп и перегенерация считают так же, а HUD, созданный кнопкой, начинает счёт заново. В режиме кэша KoboldCpp не действует: там HUD в каждом ответе."${settings .W0.autoInject || settings .W0.hudSeparate ? '' : ' style="display:none"'}>🔁 Как часто: <select id="hud-every" class="hud-theme-select-input">${[['1', 'Каждый ответ персонажа'], ['2', 'Каждый 2-й ответ персонажа'], ['3', 'Каждый 3-й ответ персонажа'], ['4', 'Каждый 4-й ответ персонажа'], ['5', 'Каждый 5-й ответ персонажа'], ['6', 'Каждый 6-й ответ персонажа'], ['8', 'Каждый 8-й ответ персонажа'], ['10', 'Каждый 10-й ответ персонажа']].map(([n, т]) => `<option value="${n}"${String(settings .W0.hudEvery || 1) === n ? ' selected' : ''}>${т}</option>`).join('')}</select></label>
        <div hidden>${галка('hud-auto-inject', settings .W0.autoInject, '🔌 HUD вместе с ответом персонажа', 'Включено — схема HUD уходит в каждый запрос, и основная модель пишет HUD вместе с ответом. Выключено — ответы приходят без HUD, а под каждым появляется кнопка «➕ Создать HUD»: HUD пишется отдельным запросом, только когда нажмёте, — можно другим, более дешёвым профилем подключения (Если HUD не появляется → Пересоздание HUD).')}${галка('hud-separate', settings .W0.hudSeparate && !settings .W0.autoInject, '➕ HUD отдельным запросом после ответа', 'После каждого ответа персонажа HUD сам создаётся отдельным запросом — через профиль ниже, если он выбран, иначе основной моделью. Историю может вести одна модель (например, локальная), а HUD — другая. Вместо «HUD вместе с ответом персонажа»: включая одно, выключаете другое.')}</div>
        ${подгруппа('🩺 Проверка ответа', `
          <label class="hud-set-check" title="После ответа HUD проверяется на поля, которые схема требует каждый ход: мысли и «ожидание и реальность» каждого персонажа, дневник и гороскоп, если они включены. Условные поля (сны, дневник тела, подтекст, комментарии) не проверяются. Одна попытка на ответ; если вы сами остановили генерацию, проверки нет.">🩺 Неполный HUD:
            <select id="hud-complete-check" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
              <option value="regen"${(settings .W0.hudCompleteCheck || 'regen') === 'regen' ? ' selected' : ''}>Досоздавать перегенерацией</option>
              <option value="warn"${settings .W0.hudCompleteCheck === 'warn' ? ' selected' : ''}>Только предупреждать</option>
              <option value="off"${settings .W0.hudCompleteCheck === 'off' ? ' selected' : ''}>Не проверять</option>
            </select>
          </label>
          ${галка('hud-stream-rescue', settings .W0.hudStreamRescue !== false, '↺ Возвращать HUD из потока', 'Модель написала HUD, а в сообщение он не попал: его вырезала регулярка (Regex → AI Output), обрезка незаконченных предложений или стоп-строка. HUD берёт блок из сырого текста потока и дописывает его обратно — бесплатно, без «Создать HUD» и нового запроса. На карточке остаётся пометка «HUD вернули из потока». Работает только с потоковым выводом.')}
          ${галка('hud-consistency-check', settings .W0.hudConsistencyCheck === true, '🧮 Противоречия с бытом', 'Вдобавок к полноте: сытость высокая, а по журналу не ели 7 часов и больше и в этом ходе о еде ни слова; баланс сдвинулся без единой транзакции. Тогда HUD считается неполным — так же досоздаётся или предупреждает, как выбрано выше. Нужна вкладка «Быт».')}
          ${галка('hud-ask-contradictions', settings .W0.askContradictions === true, '⚖️ Спрашивать о расхождениях', 'Где HUD считает сам (срок беременности, вес, сон и бодрость, сытость, баланс), а модель написала другое, HUD не исправляет молча: спрашивает, что верно и почему возникло расхождение. Пока ответа нет, остаётся написанное моделью. Можно задать своё значение, от него HUD будет считать дальше. Решённое повторно не спрашивается.')}
          ${галка('hud-fill-gaps', settings .W0.hudFillGaps !== false, '🧩 Дописывать пропущенное', 'С инструкцией нового ответа — короткая просьба: если в прошлом HUD не было обязательного (мысли, дневник, гороскоп), включить это сейчас; если в быте еда без подробностей («поели», «семейный ужин»), дописать в таймлайн, что ели, с прежним временем. Свайп, «Перегенерировать» и 🔄 тоже напомнят, чего не было в отвергнутом варианте. Лишнего запроса нет: просьба едет вместе с обычным.')}
          ${галка('hud-adapt-prompt', settings .W0.hudAdaptPrompt !== false, '🎯 Напоминать про поля, которые модель пропускает', 'Если модель в этом чате регулярно оставляет пустыми мысли, дневник или гороскоп (больше трети ходов из последних 50, минимум 12), — короткая строка-напоминание в инструкции. Не больше трёх полей; счёт отдельный для каждой модели. Видно в бюджете токенов.')}
        `)}

        ${подгруппа('🔄 Пересоздание HUD', `
          <label class="hud-set-check" title="Отдельный лимит токенов только для запроса создания/регенерации HUD. Без потолка: сколько поставите, столько и уйдёт в запрос; больше, чем умеет провайдер, он сам отклонит. У Claude и Gemini от него зависит и запас на рассуждения: чем выше лимит, тем дольше они могут думать. 0 — длина ответа из настроек Таверны.">📏 Токенов на ответ для HUD: ${число('hud-max-tokens', 0, '', settings .W0.hudMaxTokens ?? 8192, 92, 'any')} ${(0,token_note .g4)()}</label>
          <label class="hud-set-check" title="Лимит ответа, когда перегенерируется только телефон (кнопка ↻ в строке состояния телефона). Телефону обычно хватает меньше, чем всему HUD. 0 — длина ответа из настроек Таверны.">📱 Токенов на ответ для телефона: ${число('hud-phone-max-tokens', 0, '', settings .W0.phoneMaxTokens ?? 8192, 92, 'any')} ${(0,token_note .g4)()}</label>
          <div class="hud-set-note">Повтор с удвоенным лимитом при обрыве — в «Быстром старте». <button type="button" class="hud-qs-go" data-qs-go="hud-retry-double" title="Показать эту настройку">Показать</button></div>
          <label class="hud-set-check" title="Сколько модель может молчать: столько минут подряд ничего не приходит — генерация HUD останавливается с понятной ошибкой. Пока ответ идёт, отсчёт начинается заново. Рассуждающим моделям нужно больше; у локальных моделей на основном подключении меряется весь ответ. 0 — ждать без предела.">⏱ Ждать ответа: ${число('hud-regen-timeout', 0, 60, settings .W0.hudRegenTimeout ?? 6, 52)} мин</label>
          <label class="hud-set-check" title="Сколько модели думать, когда она пишет HUD отдельным запросом: 🔄, ➕ и HUD после ответа. «Поменьше» — если модель долго думает и не доходит до HUD: полям HUD долгие раздумья не нужны. На обычные ответы не влияет. Работает в Chat Completion у моделей, где Таверна умеет управлять рассуждениями.">🤔 Рассуждения:
            <select id="hud-regen-reasoning" class="hud-theme-select-input">
              <option value="same" ${settings .W0.hudRegenReasoning !== 'low' ? 'selected' : ''}>как в Таверне</option>
              <option value="low" ${settings .W0.hudRegenReasoning === 'low' ? 'selected' : ''}>поменьше</option>
            </select>
          </label>
          <label class="hud-set-check" title="Сколько последних сообщений отправлять модели при нажатии на 🔄 (регенерация HUD). 0 = стандартные 6 сообщений.">📜 Пересоздавая HUD, показывать ИИ последние ${число('hud-regen-context', 0, '', settings .W0.regenContextMessages, 40)} сообщений</label>
          <label class="hud-set-check" title="Какая модель пишет HUD, когда он идёт отдельным запросом: 🔄, ➕ и HUD отдельным запросом после ответа. Это сохранённый профиль подключения Таверны. Пока включено «HUD вместе с ответом персонажа», HUD пишет основная модель вместе с ответом, и этот профиль работает только по кнопкам. Тот же выбор — в «Быстром старте».">
            🔗 Модель для HUD (профиль подключения):
            <select id="hud-regen-profile" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
              <option value="">Основной (текущий активный)</option>
            </select>
            <span id="hud-regen-profile-refresh" title="Обновить список профилей" style="cursor:pointer;">🔄</span>
          </label>
        `)}

      `, '', 'Токенов на ответ, проверка и пересоздание HUD')}

      ${группа('🤝 Помощники', `
        ${подгруппа('❓ Ассистент', `
          ${галка('hud-enable-assistant', settings .W0.enableAssistant !== false, '❓ Ассистент', 'Пункт ❓ в меню «⋯» карточки, плавающая кнопка и «Спросить об этом» в окне ✎. Каждый вопрос — отдельный запрос к модели; без вас в чате ничего не меняется.')}
          ${заметка('Помощник к истории и HUD: объясняет, почему персонажи ведут себя так, находит, откуда взялась запись, и предлагает исправить HUD. Отвечает по тому, что вы ему дадите ниже: больше контекста — точнее ответ, но дороже запрос.')}
          ${галка('hud-ask-memory', settings .W0.assistantMemoryOn !== false, '🎗 Помнить между чатами', 'Память самого ассистента, одна на все чаты: ни модель истории, ни лорбуки её не видят. Сами записи — в его окне: ⚙ → «Память».')}
          <label class="hud-set-check" title="Плавающая кнопка лежит поверх чата: разговор с ассистентом не прерывается ни свайпом, ни новым ответом. Её можно перетащить.">💬 Кнопка ассистента: <select id="hud-assistant-float" class="hud-set-select">${[['both', 'на карточке и у края экрана'], ['only', 'только у края экрана'], ['off', 'только на карточке']].map(([з, п]) => `<option value="${з}"${(['only', 'off'].includes(settings .W0.assistantFloat) ? settings .W0.assistantFloat : 'both') === з ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          ${раздел('🔐 Что ему можно', 'Читать старое, менять HUD, сообщения, настройки и лорбуки', `
          <label class="hud-set-check" title="Ответы, которых ассистент не видит: в сводках, скрытые, выгруженные. «Спрашивать» — каждый раз решаете вы, и до этого модель ничего не получает.">🗝 Читать старые ответы и запрос: ${выборПрава('hud-ask-read-old', settings .W0.assistantReadOld)}</label>
          <label class="hud-set-check" title="«Спрашивать» — каждая правка ждёт вашего нажатия. «Разрешать» — ассистент правит сразу. Откатить можно в его окне: «Изменения».">✎ Править HUD: ${выборПрава('hud-ask-edit-hud', settings .W0.assistantEditHud)}</label>
          <label class="hud-set-check" title="Попросите «замени слово», «перепиши последний ответ», «убери этот абзац» — ассистент покажет карточку: было → стало. «Спрашивать» — меняет только по вашему нажатию. «Разрешать» — сразу. Удаление сообщения всегда ждёт нажатия. Откатить можно в его окне: «Изменения».">💬 Править сообщения чата: ${выборПрава('hud-ask-edit-messages', settings .W0.assistantEditMessages)}</label>
          <label class="hud-set-check" title="Вопрос «Как это отключить?» ассистент встречает карточкой: сейчас → станет. «Спрашивать» — меняет только по вашему нажатию. «Разрешать» — сразу, если подходит одна настройка. «Нельзя» — ничего не предлагает. Откатить можно в его окне: «Изменения».">🎛 Менять настройки HUD: ${выборПрава('hud-ask-settings', settings .W0.assistantSettings)}</label>
          <label class="hud-set-check" title="Создавать лорбуки, добавлять, править и удалять записи. «Спрашивать» — каждая запись ждёт вашего нажатия. «Разрешать» — пишет сразу. Целый лорбук без вашего нажатия не удаляется никогда. Откатить можно в его окне: «Изменения».">📚 Менять лорбуки: ${выборПрава('hud-ask-lore', settings .W0.assistantLore)}</label>
          <label class="hud-set-check" title="Место записи в запросе, глубина, порядок, дополнительные ключи, шанс и макрос outlet. «Когда попрошу» — модель меняет их только по вашим словам. «Модель подбирает сама» — когда записи это нужно. Поменять их можно и самим: кнопка «Тонкие настройки» на карточке записи.">🎚 Тонкие настройки записи: <select id="hud-ask-lore-fine" class="hud-set-select">${[['ask', 'когда попрошу'], ['auto', 'модель подбирает сама'], ['off', 'не нужны']].map(([з, п]) => `<option value="${з}"${(['auto', 'off'].includes(settings .W0.assistantLoreFine) ? settings .W0.assistantLoreFine : 'ask') === з ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
          <label class="hud-set-check" title="Ассистент сам предлагает запомнить то, что пригодится и в других чатах. «Спрашивать» — только по вашему нажатию. «Разрешать» — сразу.">🎗 Писать в свою память: ${выборПрава('hud-ask-memory-write', settings .W0.assistantMemoryWrite)}</label>
          `)}
          ${раздел('📥 Что видит ассистент', 'Сообщения, карточка, персона и лорбуки', `
            <label class="hud-set-check" title="Сколько последних сообщений чата прочитает ассистент, отвечая на вопрос. 0 — только HUD. Каждое уходит целиком; число больше, чем сообщений в чате, — весь чат. Чем больше, тем точнее ответ и тем дороже запрос.">💬 Последних сообщений: ${число('hud-ask-messages', 0, 99999, settings .W0.assistantContextMessages ?? 12, 52)}</label>
            ${галка('hud-ask-hidden', settings .W0.assistantSeeHidden === true, '🙈 Видеть скрытые (/hide) сообщения', 'Скрытые сообщения среди последних ассистент тоже прочитает, хотя сама модель их не видит. Выключено — скрытых не видит и он.')}
            ${галка('hud-ask-swipes', settings .W0.assistantSeeSwipes === true, '🔀 Видеть свайпы последнего сообщения', 'Ассистент прочитает все варианты последнего ответа и поможет выбрать. Чем больше свайпов, тем дороже вопрос.')}
            ${галка('hud-ask-hud', settings .W0.assistantIncludeHud !== false, '📊 HUD сообщения', 'Снимок состояния истории: мысли, скрытый подтекст, отношения, доверие, страхи, секреты, ружья Чехова.')}
            <label class="hud-set-check" title="Своё число не зависит от основных настроек: сама модель может видеть один, а ассистент — хоть пятьдесят последних, целиком, и скрытые, и те, что у неё в сводках. 0 — как у основной модели.">🗂 Сколько последних HUD (0 — как в основных настройках): ${число('hud-ask-huds', 0, 99999, Number.isInteger(settings .W0.assistantHuds) ? settings .W0.assistantHuds : 0, 52)}</label>
            ${галка('hud-ask-note', settings .W0.assistantIncludeNote !== false, '📝 Заметки автора', 'То, что вписано в Author’s Note этого чата.')}
            ${галка('hud-ask-request', settings .W0.assistantRequest !== false, '🧾 Запрос к модели', 'HUD помнит последние запросы, пока открыта страница Таверны. На вопрос «почему так написано» ассистент покажет настоящую строку из запроса. Сразу он видит только подсказки самого HUD, остальное — с вашего разрешения.')}
            ${галка('hud-ask-card', settings .W0.assistantIncludeCard !== false, '🎭 Карточка персонажа', 'Карточка целиком: описание, характер, сценарий, примеры речи. В группе — карточки всех участников.')}
            ${галка('hud-ask-persona', settings .W0.assistantIncludePersona !== false, '👤 Персона игрока', 'Описание вашей персоны.')}
            ${раздел('📚 Лорбуки ассистента', 'Какие книги он читает', `
            ${заметка('Лорбуки ассистента — отдельно от лорбуков перегенерации HUD. Можно выбрать несколько.')}
            <select id="hud-ask-lorebooks" multiple size="5" style="width:100%; min-height:96px; background:rgba(0,0,0,.3); border:1px solid var(--hud-border); color:#fff; padding:4px; border-radius:5px;"></select>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <button type="button" id="hud-ask-refresh" class="hud-theme-act" title="Заново прочитать списки лорбуков и профилей Таверны" style="cursor:pointer;">🔄 Обновить списки</button>
              <span id="hud-ask-lorebooks-status" style="font-size:11px; opacity:.75;"></span>
            </div>
            ${галка('hud-ask-lore-keys', settings .W0.assistantLoreKeys === true, '📚 Из лорбуков — только подходящие записи', 'Выключено — выбранные лорбуки уходят целиком. Включено — только записи, чьи ключи встречаются в вопросе и в последних сообщениях, как в самой таверне: так дешевле.')}
            ${галка('hud-ask-lore-active', settings .W0.assistantLoreActive === true, '📚 Брать и лорбуки, включённые в этом чате', 'Общие, чата, персонажа и персоны — те, что включены в самой Таверне. Из них ассистент читает только записи, подходящие к вопросу и сцене, как модель истории. Отмечать их выше не нужно.')}
            `)}
          `)}
          <label class="hud-set-check" title="Сколько токенов ассистент может потратить на ответ. Думающим моделям нужен запас: часть лимита уходит на рассуждения, и ответ иначе обрывается. 0 — длина ответа из настроек Таверны.">📏 Токенов на ответ ассистента: ${число('hud-ask-tokens', 0, '', settings .W0.assistantMaxTokens ?? 1500, 70, 'any')} ${(0,token_note .g4)()}</label>
          ${раздел('🗄 Сколько разговоров хранить', 'Старые сверх этого стираются', `
            <label class="hud-set-check" title="Сколько сессий с ассистентом остаётся в каждом чате. Когда их больше, с новой сессией стираются самые старые. 0 — хранить все.">🗂 Сессий в одном чате: ${число('hud-ask-keep-sessions', 0, '', settings .W0.assistantKeepSessions ?? 40, 70)}</label>
            <label class="hud-set-check" title="Сколько вопросов с ответами остаётся в одной сессии. Когда их больше, с новым вопросом стираются самые старые. 0 — хранить все.">💬 Вопросов в одной сессии: ${число('hud-ask-keep-questions', 0, '', settings .W0.assistantKeepQuestions ?? 400, 70)}</label>
            ${заметка('0 — хранить все. Разговоры лежат в файле чата: чем их больше, тем он тяжелее.')}
          `)}
          ${раздел('📝 Инструкция для ИИ-ассистента', 'Подключение, ожидание и промпт', `
            <label class="hud-set-check" title="Через какой профиль подключения задавать вопросы. Можно взять модель подешевле, чем для самой истории.">🔗 Подключение:
              <select id="hud-ask-profile" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="">Модель чата (текущее подключение)</option></select>
            </label>
            ${галка('hud-ask-stream', settings .W0.assistantStream === true, '⌨️ Стриминг', 'Ответ ассистента печатается на глазах. Остановить можно на полуслове: написанное останется.')}

            <label class="hud-set-check" title="Сколько минут ждать ответа ассистента. Медленной или думающей модели нужно больше. Со стримингом отсчёт идёт, только пока модель молчит; без него — весь ответ. 0 — как у HUD: «Ждать ответа» в «Пересоздании HUD».">⏱ Ждать ответа: ${число('hud-ask-wait', 0, 30, settings .W0.assistantWait ?? 0, 52)} мин <small class="hud-set-max">0 — как у HUD · максимум 30</small></label>
            ${заметка('Промпт один на все чаты и сессии. Он меняет только ассистента, на историю не влияет.')}
            <div id="hud-ask-prompt"></div>
          `)}
        `)}
        ${подгруппа('🎵 Музыка сцены', `
          ${галка('hud-music-enable', settings .W0.enableMusic === true, '🎵 Подбирать музыку к сцене', 'Полоса «сейчас играет» над вкладками карточки. Подборка — отдельный небольшой запрос к модели по сцене из HUD; сам HUD от этого не тяжелеет.')}
          ${заметка('Кнопка ▶ играет трек прямо здесь; у каждого трека ещё ссылки на Яндекс Музыку, Spotify, YouTube и SoundCloud, а если стоит MoodTube — «в очередь». Подборка хранится в сообщении, у каждого свайпа своя.')}
          ${галка('hud-music-auto', settings .W0.musicAuto !== false, '🔁 Обновлять при смене сцены', 'Новый запрос — только когда сменилось место, настроение, началась близость или бой, наступила ночь. Пока сцена та же, новый ход получает прежнюю подборку бесплатно. Выключено — только по кнопке в полосе.')}
          <label class="hud-set-check" title="Что звучит в средневековом сеттинге">🗝️ Средневековье:
            <select id="hud-music-medieval" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="period" ${settings .W0.musicMedieval === 'period' ? 'selected' : ''}>Старинная музыка: лютня, менестрели</option><option value="score" ${settings .W0.musicMedieval === 'score' ? 'selected' : ''}>Киношный саундтрек</option></select>
          </label>
          <label class="hud-set-check" title="Как выглядит полоса">🎨 Вид полосы:
            <select id="hud-music-style" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="auto" ${settings .W0.musicStyle === 'auto' ? 'selected' : ''}>По теме и эпохе</option><option value="cassette" ${settings .W0.musicStyle === 'cassette' ? 'selected' : ''}>Кассета</option><option value="vinyl" ${settings .W0.musicStyle === 'vinyl' ? 'selected' : ''}>Пластинка</option><option value="scroll" ${settings .W0.musicStyle === 'scroll' ? 'selected' : ''}>Свиток с нотами</option></select>
          </label>
          ${галка('hud-music-player', settings .W0.musicPlayer !== false, '▶️ Слушать прямо в Таверне', 'Кнопка ▶ у трека играет его прямо здесь: отрывок 30 с из каталога iTunes или, если выбрать ниже, полный трек через неофициальный сервис. Следующий трек включается сам.')}
          <label class="hud-set-check" title="Откуда играть. YouTube через зеркала — как в MoodTube: ищет трек на YouTube через общедоступные зеркала Invidious, и звук идёт через само зеркало; зеркала бывают медленными и пропадают. NetEase — неофициальный посредник к NetEase Cloud Music (music-api.gdstudio.xyz, как в регексах-плеерах). Обоим уходят исполнитель и название. Не нашлось — играет отрывок.">🎧 Источник:
            <select id="hud-music-source" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="preview" ${!['full', 'youtube', 'moodtube'].includes(settings .W0.musicSource) ? 'selected' : ''}>Отрывки 30 с — каталог iTunes</option><option value="youtube" ${settings .W0.musicSource === 'youtube' ? 'selected' : ''}>Полные треки — YouTube через зеркала</option><option value="full" ${settings .W0.musicSource === 'full' ? 'selected' : ''}>Полные треки — NetEase, неофициальный сервис</option><option value="moodtube" ${settings .W0.musicSource === 'moodtube' ? 'selected' : ''}>Полные треки — через MoodTube</option></select>
          </label>
          ${заметка('Громкость, число треков и пожелание к подборке («музыка для бега») — прямо в раскрытом плейлисте полосы.')}
          ${раздел('🎧 Вкус, язык, радио', 'На каком языке песни и что вам нравится', `
            <label class="hud-set-check" title="На каком языке песни с вокалом в саундтреке и в телефоне персонажа. Музыка в сцене — по месту: в баре в Берлине может играть и немецкое.">🌐 Язык песен:
              <select id="hud-music-lang" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">${music_lib .E$.map(([k, имя]) => `<option value="${k}" ${(settings .W0.musicLang || '') === k ? 'selected' : ''}>${(0,utils .ZD)(имя)}</option>`).join('')}</select>
            </label>
            <label class="hud-set-check" id="hud-music-lang-custom-row" title="Язык своими словами, по-английски: например, Ukrainian или Portuguese"${settings .W0.musicLang === 'custom' ? '' : ' hidden'}>✏️ Свой язык:
              <input type="text" id="hud-music-lang-custom" value="${(0,utils .ZD)(settings .W0.musicLangCustom || '')}" placeholder="Ukrainian" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;">
            </label>
            <label class="hud-set-check" title="Мемные звуки и песни вместо саундтрека: грустный тромбон, «To Be Continued», вайн-бум. В полосе есть ещё разовая кнопка «Мемы».">🤡 Мемный саундтрек:
              <select id="hud-music-meme" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="off" ${settings .W0.musicMeme !== 'auto' && settings .W0.musicMeme !== 'on' ? 'selected' : ''}>Выключен — только кнопкой</option><option value="auto" ${settings .W0.musicMeme === 'auto' ? 'selected' : ''}>В смешной или абсурдной сцене</option><option value="on" ${settings .W0.musicMeme === 'on' ? 'selected' : ''}>Всегда</option></select>
            </label>
            ${галка('hud-music-radio', settings .W0.musicRadio !== false, '📻 Радио в сцене', 'Когда в сцене играет радио (машина, бар, клуб), модель называет жанр станции — и в «В сцене» появляется живой эфир: Радио Рекорд (117 жанровых станций, для России и русских жанров) или станции мира из каталога radio-browser.')}
            ${галка('hud-music-float', settings .W0.musicFloat !== false, '📍 Плавающий значок', 'Крошечный полупрозрачный кружок у края, пока играет музыка, а карточка с ней ушла из виду: пауза, «к карточке», стоп.')}
            <div class="hud-set-check" id="hud-music-taste" style="flex-wrap:wrap; gap:6px;" title="«Нравится» и «не предлагать» — сердечко и перечёркнутый круг у трека в плейлисте полосы. Модель подбирает ближе к понравившемуся и не предлагает запрещённое. У телефона персонажа свой «Нравится» — в его приложении «Музыка».">❤️ Вкус: <span id="hud-music-taste-n"></span>
              <button type="button" id="hud-music-liked-clear" class="hud-theme-act" title="Забыть треки, отмеченные «нравится»" style="cursor:pointer;">Очистить «нравится»</button>
              <button type="button" id="hud-music-banned-clear" class="hud-theme-act" title="Забыть запрещённые треки и исполнителей" style="cursor:pointer;">Очистить запреты</button>
            </div>
            ${раздел('🌊 Фон сцены целиком', 'Длинная фоновая музыка и откуда её брать', `
            ${галка('hud-music-free', settings .W0.musicFree !== false, '🌊 Фон сцены целиком', 'Строка «Фон сцены» в саундтреке: очередь полных свободных треков по настроению сцены, без пауз и без запроса к модели. Источники ниже; наружу уходят только слова настроения («тревожная», «dark ambient»).')}
            ${галка('hud-music-free-after', settings .W0.musicFreeAfter !== false, '⏭️ После отрывка — фон сцены', 'Если у песни из подборки есть только отрывок 30 с, после него без паузы играет фон сцены целиком. Если полный трек нашёлся (NetEase, YouTube), играет он сам.')}
            ${галка('hud-music-free-fonau', settings .W0.musicFreeFonau !== false, '🎼 Фонау', 'Российская библиотека музыки без отчислений, ~80 тыс. треков, поиск по-русски; mp3 в облаке СберКлауда.')}
            ${галка('hud-music-free-audius', settings .W0.musicFreeAudius !== false, '🎛️ Audius', 'Открытый стриминг: инди, электроника, phonk, саундтреки; только треки с открытым потоком.')}
            ${галка('hud-music-free-incompetech', settings .W0.musicFreeIncompetech !== false, '🎬 Incompetech', 'Кевин Маклауд: 1443 трека для кино и игр, подбираются по «ощущению» сцены (тёмное, загадочное, эпичное…). Каталог встроен в HUD.')}
            ${галка('hud-music-free-commons', settings .W0.musicFreeCommons !== false, '🏛️ Wikimedia Commons', 'Старинная музыка и классика в свободном доступе — для средневекового сеттинга.')}
            `, 'hud-music-free')}
          `)}
          ${раздел('🔗 Подключение и лимиты', 'Какая модель подбирает и сколько её ждать', `
          <label class="hud-set-check" title="Через какой профиль подключения подбирать музыку. Хватит дешёвой быстрой модели.">🔗 Подключение:
            <select id="hud-music-profile" style="flex:1; min-width:0; background: rgba(0,0,0,0.3); border: 1px solid var(--hud-border); color: #fff; padding: 2px 4px; border-radius: 4px;"><option value="">Модель чата (текущее подключение)</option></select>
            <span id="hud-music-profile-refresh" title="Обновить список профилей" style="cursor:pointer;">🔄</span>
          </label>
          <label class="hud-set-check" title="Сколько секунд ждать ответа модели, прежде чем сдаться. Впишите любое число — 30, 300, 900; 0 — без таймера (отменить можно кнопкой в полосе).">⏱️ Ждать подборку: ${число('hud-music-timeout', 0, 3600, settings .W0.musicTimeout ?? 120, 64)} сек.</label>
          ${заметка('Время ожидания — любое число секунд: меньше 120 — быстрее сдаваться, больше — дождаться медленной модели. 0 — ждать без таймера.')}
          <label class="hud-set-check" title="Сколько токенов модель может потратить на ответ. Думающие модели тратят часть на рассуждения, и при малом лимите подборка обрывается и не разбирается. 0 — длина ответа из настроек Таверны.">📏 Токенов на ответ для музыки: ${число('hud-music-tokens', 0, '', settings .W0.musicMaxTokens ?? 8192, 76, 'any')} ${(0,token_note .g4)()}</label>
          `)}
          ${раздел('🔎 Поиск треков', 'Проверка и запасные источники', `
          ${галка('hud-music-verify', settings .W0.musicVerify !== false, '🔎 Проверять треки поиском', 'Каждый трек ищется по сервисам по очереди: сначала каталог iTunes (витрины США и России), потом NetEase и QQ Музыка. Нашёлся — поиск останавливается, трек получает обложку. Не нашёлся нигде — помечается или заменяется: модели любят выдумывать песни. Сервисам уходят только исполнитель и название.')}
          ${галка('hud-music-search-ne', settings .W0.musicSearchNetease !== false, '🔎 Искать ещё в NetEase', 'Если iTunes не нашёл — NetEase Cloud Music через неофициальный посредник (music-api.gdstudio.xyz). Хорошо находит русские и азиатские треки.')}
          ${галка('hud-music-search-qq', settings .W0.musicSearchQQ !== false, '🔎 Искать ещё в QQ Музыке', 'Последний шаг — QQ Музыка через неофициальный посредник (api.vkeys.cn).')}
          `)}
          ${раздел('📝 Промпт и контекст', 'Что модель видит и какие у неё правила вкуса', `
            <label class="hud-set-check" title="Сколько последних сообщений чата прочитает модель, подбирая музыку. 1 — только ответ, к которому подборка. 0 — только сцена из HUD.">💬 Последних сообщений: ${число('hud-music-messages', 0, '', settings .W0.musicContextMessages ?? 1, 52)}</label>
            ${галка('hud-music-card', settings .W0.musicIncludeCard === true, '🎭 Карточка персонажа', 'Описание, характер и сценарий — модель лучше поймёт вкус и мир.')}
            ${галка('hud-music-persona', settings .W0.musicIncludePersona === true, '👤 Персона игрока', 'Описание вашей персоны.')}
            ${заметка('Правила вкуса — ваш промпт (инструкция модели). Формат ответа, части плейлиста (саундтрек, в сцене, телефон) и эпоха добавляются сами. Кнопка ниже возвращает встроенные правила.')}
            <textarea id="hud-music-prompt" rows="6" style="width:100%; box-sizing:border-box; background:rgba(0,0,0,.3); border:1px solid var(--hud-border); color:#fff; padding:6px; border-radius:5px; font-size:12px; resize:vertical;">${(0,utils .ZD)(settings .W0.musicPrompt || music .vh)}</textarea>
            <button type="button" id="hud-music-prompt-reset" title="Вернуть встроенную инструкцию подбора музыки вместо своей" class="hud-theme-act" style="align-self:flex-start;">↺ Вернуть встроенные</button>
            ${раздел('📚 Лорбуки для музыки', 'Какие книги учитывать', `
            ${заметка('Лорбуки для музыки — свои, отдельно от ассистента и перегенерации. По умолчанию берутся только записи, чьи ключи есть в сообщениях выше.')}
            <select id="hud-music-lorebooks" multiple size="4" style="width:100%; min-height:80px; background:rgba(0,0,0,.3); border:1px solid var(--hud-border); color:#fff; padding:4px; border-radius:5px;"></select>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <button type="button" id="hud-music-refresh" class="hud-theme-act" title="Заново прочитать списки лорбуков и профилей Таверны" style="cursor:pointer;">🔄 Обновить списки</button>
              <span id="hud-music-lorebooks-status" style="font-size:11px; opacity:.75;"></span>
            </div>
            ${галка('hud-music-lore-all', settings .W0.musicLoreAll === true, '📚 Все записи выбранных лорбуков', 'Выключено — только записи, чьи ключи встречаются в последних сообщениях, как в самой таверне.')}
            `)}
          `)}
          ${галка('hud-music-line', settings .W0.musicSceneLine === true, '👂 Музыку в сцене — модели', 'То, что слышат сами герои (радио в машине, пианист в баре), уходит модели одной строкой, чтобы персонажи могли на неё реагировать. Если MoodTube уже сообщает модели свой трек, строка HUD молчит.')}
        `)}
      `, '', 'Ассистент и музыка сцены')}

      ${группа('🐢 Если Таверна тормозит', `
        <label class="hud-set-check" title="Без матового стекла и размытых обоев в карточках, телефоне и окнах: их браузер перерисовывает при каждой прокрутке, и на телефоне это главные рывки. Цвета, рисунки и виды блоков остаются.">📱 Лёгкий вид: <select id="hud-lite-mode" class="hud-set-num" style="width:auto">${[['auto', 'на телефоне'], ['on', 'всегда'], ['off', 'никогда']].map(([к, п]) => `<option value="${к}"${(settings .W0.liteMode || 'auto') === к ? ' selected' : ''}>${п}</option>`).join('')}</select></label>
        <label class="hud-set-check" title="Для слабых компьютеров: карточки стоят неподвижно, без анимаций, стекла и плавных переходов. Цвета, рисунки и виды блоков остаются. Авто — включается сам, если браузер рисует без видеокарты или не успевает за анимациями. У каждого устройства свой выбор.">🧊 Режим без эффектов: <select id="hud-no-fx" class="hud-set-num" style="width:auto">${[['auto', 'авто'], ['on', 'включить'], ['off', 'выключить']].map(([к, п]) => `<option value="${к}"${(settings .W0.noFx || 'auto') === к ? ' selected' : ''}>${п}</option>`).join('')}</select><small id="hud-no-fx-now" class="hud-no-fx-now">${сейчасБезЭффектов()}</small></label>
        ${галка('hud-fix-st-css', settings .W0.fixStSlowCss !== false, '🧹 Ускорить стили Таверны', 'В стилях самой Таверны есть правила, из-за которых любое изменение оформления в чате или в меню заставляет браузер перепроверять всю страницу — около десятой доли секунды на каждое переключение вкладки, раскрытие и анимацию. HUD подменяет их равноценными дешёвыми: вид не меняется. Выключите, если заметите что-то странное в виде чата «Документ», в редакторе быстрых ответов или в настройках Text Completion.')}
        ${раздел('🗂️ Сколько собирать сразу', 'Старые карточки и закрытые вкладки', `
        ${галка('hud-lighten-old', settings .W0.lightenOldCards !== false, '🪶 Облегчать старые свёрнутые карточки', 'У старой свёрнутой карточки в странице остаётся только заголовок. Панель темы и содержимое откладываются и возвращаются при первом касании карточки. Заметно легче в длинных чатах, особенно на телефоне.')}
        <label class="hud-set-check" title="Столько последних карточек собирается целиком сразу при открытии чата. У более старых собирается только полоса заголовка (время, погода, дата), а вся карточка — в тот момент, когда вы её раскрываете. Чем меньше число, тем быстрее открывается длинный чат. Работает вместе с «Облегчать старые свёрнутые карточки».">🪶 Сразу собирать последних карточек: ${число('hud-cards-full', 1, 2000, settings .W0.cardsBuiltFull || 5, 64)} шт.</label>
        ${галка('hud-lazy-tabs', settings .W0.lazyTabs !== false, '🗂️ Собирать вкладку, только когда её открыли', 'Собирается только открытая вкладка. Остальные (Телефон, Память, Мир и так далее) строятся в тот момент, когда вы на них переключаетесь, и дальше остаются готовыми. Заметно легче на карточках с большим HUD.')}
        `)}

        ${подгруппа('📜 Длинные чаты (200+ сообщений)', `
          ${галка('hud-performance-mode', settings .W0.performanceMode, '📜 Режим длинного чата', 'При 200+ сообщениях отключает тяжёлую повторную обработку старых сообщений, замораживает их анимации/эффекты и обрабатывает HUD по мере прокрутки.')}
          ${галка('hud-virtualize', settings .W0.virtualizeCards !== false, '🗂️ Держать собранными только карточки рядом с экраном', 'Внутри режима длинного чата: карточка, уехавшая дальше полутора экранов от края, разбирается обратно в текст, а на её месте остаётся заглушка той же высоты. При возвращении карточка собирается заново.')}
          ${заметка('Включается само только в чатах от 200 сообщений на странице. Старые блоки остаются рабочими и догружаются при прокрутке.')}
        `)}

        ${подгруппа('🗜 Разгрузить чат', `
          ${заметка('Таверна при каждом сохранении переписывает файл чата целиком. В длинном чате бо́льшая часть файла — полные блоки HUD: в старых ответах, в каждом свайпе и в копиях сообщений, которые ведут другие расширения. «Разгрузить» уносит их в отдельные файлы Таверны, а на месте блока оставляет сводку хода.')}
          ${заметка('Ничего не теряется: модель и так получает старые HUD сводками, быт, архив и списки из прошлых ходов читают полные блоки из файла, свайп на выгруженный вариант возвращает его HUD сам, а у сводки в ленте есть кнопка «вернуть полный HUD». «Вернуть всё» ставит блоки обратно во весь чат.')}
          ${заметка('Чем меньше число ниже, тем легче чат и тем меньше карточек остаётся в ленте. У выгруженного ответа вместо карточки стоит сводка: чтобы поправить его HUD, перегенерировать или написать с его телефона, сначала верните HUD кнопкой на сводке. Модели это не мешает: последний HUD она получает целиком, HUD берёт его из файла.')}
          <label class="hud-set-check" title="У стольких последних сообщений кнопка «Разгрузить» оставит HUD в чате, а их карточки — в ленте. Ваши сообщения тоже считаются. Предела сверху нет. 0 — выгрузить все, даже последний HUD. Варианты ответа, которые вы пролистнули, уезжают отовсюду, кроме двух последних сообщений.">🗜 Не трогать последних сообщений: ${число('hud-offload-keep', 0, '', settings .W0.offloadKeep ?? 40, 72)}</label>
          <div id="hud-offload-usage" role="status" style="font-size:13px; line-height:1.5; margin:8px 0;">откройте чат</div>
          <div class="hud-set-apps">
            <button type="button" id="hud-offload-run" class="hud-theme-act" title="Унести полные HUD старых ходов и неактивных свайпов в файлы Таверны">🗜 Разгрузить</button>
            <button type="button" id="hud-offload-back" class="hud-theme-act" title="Поставить выгруженные HUD обратно во все сообщения чата">↩ Вернуть всё</button>
          </div>
          ${заметка('<b>📱 Играете на двух устройствах или синхронизируете чаты?</b><br>В самом чате после разгрузки остаются только сводки. Полные HUD лежат отдельно: в папке пользователя Таверны, в user/files, файлы hud-offload-…json. Одного файла чата другому устройству мало. <ul class="hud-set-cases"><li><b>Работает:</b> Таверна одна, а с телефона вы открываете её по сети. Файлы общие, делать ничего не нужно.</li><li><b>Работает, если копируется и user/files:</b> например, вы синхронизируете папку пользователя целиком. Дождитесь конца синхронизации, прежде чем разгружать чаты того же персонажа на другом устройстве: иначе один файл может заменить другой, и часть HUD пропадёт.</li><li><b>Не работает:</b> копируются только чаты. На другом устройстве вместо карточек будут сводки, и модель тоже получит только их. Добавьте в синхронизацию папку user/files или перед переносом нажмите «Вернуть всё» и не разгружайте этот чат.</li></ul> <b>Уже остались одни сводки?</b> Скопируйте файлы hud-offload-…json с того устройства, где чат разгружали, и обновите страницу. Если на этом устройстве есть файл с таким же именем, не заменяйте его: в нём могут быть другие HUD. Тогда на том устройстве нажмите «Вернуть всё» и перенесите сам чат.')}
        `)}

        ${подгруппа('↶ Прошлые версии HUD', `
          ${заметка('Перед каждой правкой и перегенерацией HUD сохраняет прежний вариант, чтобы его можно было вернуть кнопкой «↶» в меню «⋯» карточки. Каждая такая копия — целый HUD, и в чате, где HUD часто правят, они занимают до половины файла.')}
          ${заметка('«Унести в файл» — чат становится легче, а «↶» работает как раньше: копии лежат в отдельных файлах Таверны. «Удалить» — убрать их насовсем: вернуть прежний HUD у этих ответов будет нельзя. «Вернуть всё» в «Разгрузить чат» ставит унесённые копии обратно в чат.')}
          <label class="hud-set-check" title="Столько прошлых версий остаётся за кнопкой «↶». Когда их становится больше, при новой правке уходит самая старая. Предела сверху нет. 0 — не хранить: отменить правку кнопкой «↶» будет нельзя. Если уменьшить число, лишние копии уйдут при следующей правке ответа, а сразу — кнопкой «Удалить…».">↶ Хранить копий у каждого ответа: ${число('hud-offload-ver-max', 0, '', settings .W0.versionsMax ?? 10, 72)}</label>
          <label class="hud-set-check" title="У последних ответов копии остаются в чате как есть: их ещё могут захотеть вернуть. 0 — убирать у всех ответов.">↶ Не трогать последних ответов: ${число('hud-offload-ver-keep', 0, '', settings .W0.versionsKeep, 72)}</label>
          <label class="hud-set-check" title="0 — удаляются все. Любое другое число — у каждого ответа останется столько самых новых копий, а те, что старше, уйдут. На «Унести в файл» не влияет.">🧹 При удалении оставить копий у ответа: ${число('hud-offload-ver-leave', 0, '', settings .W0.versionsLeave ?? 0, 72)}</label>
          <div id="hud-offload-ver-usage" role="status" style="font-size:13px; line-height:1.5; margin:8px 0;">откройте чат</div>
          <div class="hud-set-apps">
            <button type="button" id="hud-offload-ver-run" class="hud-theme-act" title="Копии уедут в файлы Таверны, кнопка «↶» продолжит работать">🗜 Унести в файл</button>
            <button type="button" id="hud-offload-ver-clean" class="hud-theme-act danger" title="Удалить копии насовсем. Перед этим HUD скажет, сколько их, и спросит">🧹 Удалить…</button>
          </div>
        `)}

        ${подгруппа('🧹 Лимит карточек', `
          ${заметка('Каждая собранная карточка HUD — это сотни элементов страницы. Если вписать число, в памяти останутся только последние N карточек, а <b>самые старые</b> свернутся до тонкой полоски. Текст сообщения никуда не денется: долистаете до него — карточка соберётся заново.<br>0 — ограничение выключено.')}
          <label class="hud-set-check" title="Сколько карточек HUD держать собранными в ленте. Старые сверх этого числа сворачиваются в лёгкие заглушки и раскрываются по нажатию. 0 — без лимита.">🧹 Держать в памяти карточек: ${число('hud-card-limit', 0, 2000, settings .W0.hudCardLimit || 0, 80, 10)} шт.</label>
          ${галка('hud-hide-old-cards', settings .W0.hideOldCards === true, '🙈 Прятать старые карточки совсем', 'Карточки сверх лимита пропадают без следа: без полоски «HUD свёрнут», и при прокрутке они не собираются. Прячется только HUD — текст сообщения на месте, а сам блок [HUD] в сообщении не трогается, модель его по-прежнему видит. Работает, когда лимит больше нуля.')}
          ${заметка('🙈 Со включённой галкой старые карточки сверх лимита исчезают целиком — остаётся только текст сообщения. Сам HUD в сообщении не удаляется: модель его видит, а выключив галку, карточки можно вернуть.')}
      `)}
      `, ' data-adv', 'Длинные чаты и лишние карточки')}

      ${группа('🧳 Сохранить и перенести', `
        <label class="hud-set-check" title="После обновления HUD один раз показать, что изменилось"><input type="checkbox" id="hud-whats-new-auto" ${settings .W0.whatsNewAuto !== false ? 'checked' : ''}> 📰 Показывать «Что нового» после обновления</label>
        ${галка('hud-mb-link', settings .W0.memoryBooksLink === true, '📚 MemoryBooks: считать сцену без полного HUD', 'MemoryBooks сам считает размер сцены до отправки — вместе с полными блоками HUD (около двух третей текста) — и длинную сцену отклоняет по порогу. Включено — HUD заводит в Таверне выключенное правило regex (чат оно не трогает) и отмечает его в исходящих правилах MemoryBooks: блок HUD превращается в короткую метку ещё до подсчёта, а в запросе на её месте — сводка: дата, время, место, люди, одежда. Код MemoryBooks не меняется; выключите — правило и отметка уберутся.')}
        <small class="hud-mb-link-state" style="display:block;opacity:.7;margin:-2px 0 6px 26px"></small>
        ${подгруппа('🗄 Кэш архива (сохранённые отчёты)', `
          <div data-guide-note style="font-size:12px; opacity:.78;">Отчёты «Архива HUD» лежат в браузере и разбираются заново только после изменения чата. Если их накопилось много или они начали мешать — уберите.</div>
          <div class="hud-set-apps" style="align-items:center;">
            <span id="hud-cache-usage" style="font-size:12px; opacity:.78;">считаю…</span>
            <button type="button" id="hud-clear-cache" class="hud-theme-act danger" title="Убрать отчёты архива и пометки-реакции. Настройки, темы и аватарки останутся.">🧹 Почистить кэш</button>
          </div>
        `)}
        ${подгруппа('💾 Настройки в файл', `
          ${заметка('Все настройки HUD одним файлом: основные, кастомизация, свои темы и статы, картинки. Чаты и записи HUD в файл не входят, но имена, которым вы назначили аватарки, — да. Загружайте только свои файлы или файлы от тех, кому доверяете: в настройках есть и промпты (инструкции модели).')}
          <div class="hud-set-apps" style="align-items:center;">
            <button type="button" id="hud-settings-export" title="Скачать все настройки HUD одним файлом" class="hud-theme-act">⭳ Сохранить в файл</button>
            <button type="button" id="hud-settings-import" title="Загрузить настройки HUD из сохранённого файла" class="hud-theme-act">⭱ Загрузить из файла</button>
            <button type="button" id="hud-settings-history" title="Настройки HUD за прошлые дни: снимок делается сам, раз в день" class="hud-theme-act">↺ Вернуть прежние…</button>
            <input type="file" id="hud-settings-file" accept="application/json,.json" style="display:none">
          </div>
        `)}
        ${подгруппа('🚚 Перед удалением расширения', `
          ${заметка('Возвращает выгруженные HUD в открытый чат и убирает служебные файлы HUD с диска: файлы разгрузки и летопись этого чата. Сам чат и его HUD остаются целыми, на телефон ничего не скачивается.')}
          ${заметка('Если выгружены другие чаты этого персонажа, файлы разгрузки останутся, и HUD назовёт эти чаты: откройте каждый и нажмите кнопку там.')}
          <div class="hud-set-apps" style="align-items:center;">
            <button type="button" id="hud-clean-files" title="Вернуть выгруженные HUD в открытый чат и убрать служебные файлы HUD с диска" class="hud-theme-act" style="width:100%;">🧳 Убрать служебные файлы</button>
          </div>
        `)}
        ${подгруппа('🗑️ Удалить HUD из этого чата', `
          ${заметка('Сотрёт HUD во всех сообщениях этого чата: в тексте, в каждом свайпе и в прежних версиях для «↶», вместе с подборками музыки, и всё, что HUD запомнил по этому чату. Останутся сам текст истории, сводки [HUD_SUMMARY], нарисованные картинки и разговоры с ассистентом.')}
          ${заметка('Отменить нельзя: пропадёт всё, что HUD помнил по этому чату, — телефон, дневник, отношения. Поэтому сначала сохраните копию чата.')}
          ${заметка('Нужно перед удалением расширения: иначе блоки останутся в сообщениях простым текстом и будут уходить ИИ.')}
          <div class="hud-set-apps hud-set-danger-btns">
            <button type="button" id="hud-chat-backup" class="hud-theme-act" title="Скачать открытый чат файлом .jsonl, как его хранит Таверна. Его можно загрузить обратно через «Управление файлами чата»">💾 Сохранить копию чата</button>
            <button type="button" id="hud-strip-chat" title="Навсегда вырезать блоки HUD из всех сообщений открытого чата. Перед удалением HUD ещё раз спросит" class="hud-theme-act danger">🗑️ Удалить…</button>
          </div>
        `, '', 'hud-set-danger')}
      `, ' data-adv', 'Настройки в файл, удаление расширения')}

      ${группа('🛠 Для опытных', `
        ${галка('hud-prompt-separate', settings .W0.hudPromptSeparate !== false, '🧩 Инструкция HUD отдельным сообщением', 'Задача, правила, схема и снимок уходят последним сообщением — после пресета, карточки, лорбуков и истории. Выключите, если бэкенд не принимает системное сообщение в конце: тогда инструкция дописывается к последнему сообщению, как раньше.')}
        ${галка('hud-prompt-cache', settings .W0.hudPromptCache === true, '💾 Дешевле у провайдеров с кэшем', 'Задача, правила и схема HUD встают в самое начало запроса и не меняются от хода к ходу, поэтому провайдеры с кэшем (DeepSeek, OpenAI, Gemini, OpenRouter, Claude) считают их дешевле. Что в этом ходу другое — близость, бой, снимок, заметки, — уходит в конец. Кэш живёт недолго: польза есть, когда ответы идут один за другим, а после долгого перерыва запрос даже чуть дороже. Для Claude ещё нужен enableSystemPromptCache: true в config.yaml Таверны. Пробная: если модель стала хуже писать HUD, выключите.')}
        ${галка('hud-cache-stable', settings .W0.hudCacheStable, '⚡ Быстрее на KoboldCpp', 'Для текстовых подключений: постоянная инструкция в начале, полные HUD в истории без сводок и снимка. Занимает больше контекста. Адаптивные добавки и скрытые факты из интерфейса не отправляются. Автодосоздание HUD заменяется предупреждением. Изменение настроек или истории потребует пересчёта. Встроенный «Summarize» Таверны на основном подключении тоже сбивает кэш: включайте его реже или на другом подключении.')}

        ${подгруппа('📚 Лорбуки для отдельного запроса HUD', `
          <div data-guide-note style="font-size:12px; opacity:.78;">Выбери один или несколько. Их записи + описание карточки чара + Persona добавляются только в отдельный запрос создания/регенерации HUD. Обычный HUD-инжект не меняется.</div>
          <select id="hud-lorebooks" multiple size="6" style="width:100%; min-height:110px; background:rgba(0,0,0,.3); border:1px solid var(--hud-border); color:#fff; padding:4px; border-radius:5px;"></select>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" id="hud-lorebooks-refresh" class="hud-theme-act" title="Заново прочитать список лорбуков Таверны" style="cursor:pointer;">🔄 Обновить список</button>
          <button type="button" id="hud-lorebooks-clear" class="hud-theme-act" title="Снять выбор со всех лорбуков" style="cursor:pointer;">Очистить выбор</button>
          <span id="hud-lorebooks-status" style="font-size:11px; opacity:.75;"></span>
          </div>
          <label class="hud-set-check" title="Последние сообщения считаются назад от выбранного HUD включительно. Более поздние реплики не отправляются. 0 отключает историю и первое упоминание. Карточки выбираются отдельно.">📚 Писать запись лорбука по ${число('hud-lore-context', 0, '', settings .W0.loreContextMessages, 40)} последним сообщениям</label>
          ${галка('hud-loreFirst', settings .W0.loreFirst, 'Лорбук · Первое упоминание в HUD', 'Добавляет сообщение, в HUD которого впервые найден факт, и реплику перед ним, если они за пределами выбранного отрывка.')}
          ${галка('hud-loreHidden', settings .W0.loreHidden, 'Лорбук · Включать скрытые через /hide', 'Скрытые реплики тоже уйдут модели, в том числе при поиске первого упоминания.')}
          ${галка('hud-loreChar', settings .W0.loreChar, 'Лорбук · Карточка персонажа', 'Описание, характер и сценарий персонажа. В группе отправляются карточки участников.')}
          ${галка('hud-loreUser', settings .W0.loreUser, 'Лорбук · Персона игрока', 'Описание выбранной персоны пользователя.')}
          <label class="hud-set-check" title="Сколько токенов модель может потратить на запись лорбука. Думающим моделям нужен запас: рассуждения тоже в счёт. 0 — длина ответа из настроек Таверны.">📏 Токенов на ответ для лорбука: ${число('hud-lore-limit', 0, '', settings .W0.loreGenMaxTokens ?? 0, 72, 'any')} ${(0,token_note .g4)()}</label>
        `)}
      `, ' data-adv', 'Инструкция, кэш, лорбуки для запроса')}

      </div>`;
  container.appendChild(wrapper);

  (0,settings_deep["подключитьРазделы"])(settings_ui_);
  подключитьВиды(settings_ui_);
  const видыЧата = wrapper.querySelector('#hud-chat-species');
  const сверитьВиды = () => {
    видыЧата.value = (0,species_chat .a)();
    (0,settings_friendly["обновитьДружелюбие"])();
  };
  видыЧата.addEventListener('change', () => {
    if (!(0,species_chat .$)(видыЧата.value)) {
      сверитьВиды();
      settings_ui_.showHudToast('info', 'Чат не открыт', 'Откройте чат, для которого это нужно.');
      return;
    }
    сверитьВиды();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.addEventListener('hud-species-chat', сверитьВиды);

  (0,settings_easy .a6)(wrapper, settings_ui_);
  подключитьРазделыПанели(wrapper);

  подключитьПревью(wrapper, { пример: settings_ui_.карточкаПримера });




  const показатьОбъём = () => {
    const метка = document.getElementById('hud-cache-usage');
    if (!метка) return;
    (0,history_analyzer .m6)().then(({ записей, байт }) => {
      if (!метка.isConnected) return;
      метка.textContent = записей
        ? `отчётов: ${записей} · примерно ${(байт / 1048576).toFixed(байт > 1048576 ? 1 : 2)} МБ`
        : 'кэш пуст';
    }).catch(() => { метка.textContent = 'размер посчитать не удалось'; });
  };
  показатьОбъём();
  document.getElementById('hud-clear-cache').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget;
    if (!await (0,confirm_erase["уверены"])({ текст: 'Отчёты архива соберутся заново, а пометки-реакции на сообщениях пропадут. Настройки, темы и аватарки останутся.', итог: 'Реакции вернуть будет нельзя.', кнопка: 'Очистить' })) return;
    кнопка.disabled = true;
    try {
      const убрано = await (0,history_analyzer .IL)();
      (0,events .mh)();
      settings_ui_.showHudToast('success', 'Кэш очищен', убрано ? `Убрано отчётов: ${убрано}. Пометки-реакции тоже сняты.` : 'Отчётов не было. Пометки-реакции сняты.');
    } catch (err) {
      console.error('[TavernOS HUD] очистка кэша не удалась:', err);
      settings_ui_.showHudToast('error', 'Очистить не вышло', 'Подробности в консоли.');
    } finally {
      кнопка.disabled = false;
      показатьОбъём();
    }
  });




  const метаРазгрузки = document.getElementById('hud-offload-usage');
  const показатьРазгрузку = () => {
    const чат = открытыйЧат();
    if (!метаРазгрузки) return;
    if (!чат) { метаРазгрузки.textContent = 'откройте чат'; return; }
    const { блоков, байт } = (0,offload .qN)(чат, { оставить: settings .W0.offloadKeep });
    const выгружено = (0,offload .Dl)(чат).size;

    const части = [блоков ? `Можно вынести блоков: ${блоков} · примерно ${(байт / 1048576).toFixed(байт > 1048576 ? 1 : 2)} МБ` : 'Выносить нечего'];
    const потеряно = (0,offload .Yv)(чат);
    if (выгружено > потеряно) части.push(`Уже в файле: ${выгружено - потеряно}`);
    if (потеряно) части.push(`Нет в файлах Таверны: ${потеряно}. У этих ответов только сводка`);
    метаРазгрузки.replaceChildren(...части.map(ч => Object.assign(document.createElement('div'), { textContent: ч })));
  };

  let пересчётРазгрузки = 0;
  const полеРазгрузки = document.getElementById('hud-offload-keep');
  полеРазгрузки?.addEventListener('input', (e) => {
    const v = Math.floor(Number(e.target.value));
    if (e.target.value.trim() === '' || !Number.isFinite(v) || v < 0) return;
    settings .W0.offloadKeep = v; settings_ui_.saveSettings();
    clearTimeout(пересчётРазгрузки); пересчётРазгрузки = setTimeout(показатьРазгрузку, 250);
  });
  полеРазгрузки?.addEventListener('change', (e) => { e.target.value = settings .W0.offloadKeep; });
  метаРазгрузки?.closest('details')?.addEventListener('toggle', (e) => { if (e.currentTarget.open) показатьРазгрузку(); });
  document.getElementById('hud-memory-back').addEventListener('click', (e) => { void settings_ui_.вернутьПамять(e.currentTarget); });
  document.getElementById('hud-offload-run').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget;
    const ctx = window.SillyTavern?.getContext?.();
    if (!ctx || !Array.isArray(ctx.chat) || !ctx.chat.length) return settings_ui_.showHudToast('info', 'Чат не открыт', 'Откройте чат, который нужно разгрузить.');

    if (settings_ui_.идётОтвет()) return settings_ui_.showHudToast('info', 'Подождите', 'Дождитесь конца ответа модели.');
    кнопка.disabled = true;
    метаРазгрузки.textContent = 'выношу…';
    try {
      const { сообщений, блоков, байт, номера } = await (0,offload .yr)({ оставить: settings .W0.offloadKeep });
      if (!блоков) settings_ui_.showHudToast('info', 'Выносить нечего', 'Старых HUD в этом чате нет — или они уже в файле.');
      else {
        if (!(await (0,offload .HX)(номера)) && typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat();
        settings_ui_.showHudToast('success', 'Чат разгружен', `Вынесено блоков: ${блоков} из ${сообщений} сообщ. — файл чата легче примерно на ${(байт / 1048576).toFixed(1)} МБ.`);
      }
    } catch (err) {
      console.error('[TavernOS HUD] разгрузка не удалась:', err);
      settings_ui_.showHudToast('error', 'Разгрузить не вышло', 'Сообщения не тронуты. ' + (0,i18n .hC)(String(err && err.message || err)));
    } finally {
      кнопка.disabled = false;
      показатьРазгрузку();
    }
  });
  document.getElementById('hud-offload-back').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget;
    const ctx = window.SillyTavern?.getContext?.();
    if (!ctx || !Array.isArray(ctx.chat) || !ctx.chat.length) return settings_ui_.showHudToast('info', 'Чат не открыт', 'Откройте чат, в который нужно вернуть HUD.');
    кнопка.disabled = true;
    try {
      const { сообщений, блоков, нет, номера } = await (0,offload .KD)();
      if (!блоков && !нет) settings_ui_.showHudToast('info', 'Возвращать нечего', 'В этом чате нет выгруженных HUD.');
      else {
        if (блоков && !(await (0,offload .HX)(номера)) && typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat();
        settings_ui_.showHudToast(нет ? 'info' : 'success', 'HUD возвращён', `Вернулось блоков: ${блоков} в ${сообщений} сообщ.` + (нет ? ` Не нашлось в файле: ${нет} — на их месте остались сводки.` : ''));
      }
    } catch (err) {
      console.error('[TavernOS HUD] возврат HUD не удался:', err);
      settings_ui_.showHudToast('error', 'Вернуть не вышло', (0,i18n .hC)(String(err && err.message || err)));
    } finally {
      кнопка.disabled = false;
      показатьРазгрузку();
    }
  });


  const метаВерсий = document.getElementById('hud-offload-ver-usage');
  const полеВерсий = document.getElementById('hud-offload-ver-keep');
  const кнопкиВерсий = ['hud-offload-ver-run', 'hud-offload-ver-clean'].map(id => document.getElementById(id));
  const вМБ = (байт) => (байт / 1048576).toFixed(байт > 1048576 ? 1 : 2);

  const открытыйЧат = () => { const c = window.SillyTavern?.getContext?.(); return c && Array.isArray(c.chat) && c.chat.length && c.getCurrentChatId?.() ? c.chat : null; };
  const показатьВерсии = () => {
    if (!метаВерсий) return;
    const чат = открытыйЧат();
    if (!чат) { метаВерсий.textContent = 'откройте чат'; кнопкиВерсий.forEach(к => { к.disabled = false; }); return; }
    const в = (0,offload .pm)(чат, settings .W0.versionsKeep, settings .W0.versionsLeave);
    const вФайле = в.версий + в.единственных + в.сохранится - в.вынести;
    const части = [в.вынести ? `Лишних копий в чате: ${в.вынести} · примерно ${вМБ(в.байтВынести)} МБ` : 'Лишних копий в чате нет'];
    if (вФайле) части.push(`Уже в файле: ${вФайле}`);
    if (в.оставлено) части.push(`Остаётся в последних ответах: ${в.оставлено}`);
    if (settings .W0.versionsLeave > 0) части.push(`Удалить можно: ${в.версий}`);
    if (в.единственных) части.push(`Не удаляются, других HUD у ответа нет: ${в.единственных}`);

    метаВерсий.replaceChildren(...части.map(ч => Object.assign(document.createElement('div'), { textContent: ч })));
    кнопкиВерсий[0].disabled = !в.вынести; кнопкиВерсий[1].disabled = !в.версий;
  };
  метаВерсий?.closest('details')?.addEventListener('toggle', (e) => { if (e.currentTarget.open) показатьВерсии(); });
  for (const [поле, ключ] of [[полеВерсий, 'versionsKeep'], [document.getElementById('hud-offload-ver-max'), 'versionsMax'], [document.getElementById('hud-offload-ver-leave'), 'versionsLeave']]) {
    поле?.addEventListener('input', (e) => {
      const v = Math.floor(Number(e.target.value));
      if (e.target.value.trim() === '' || !Number.isFinite(v) || v < 0) return;
      settings .W0[ключ] = v; settings_ui_.saveSettings(); показатьВерсии();
    });
    поле?.addEventListener('change', (e) => { e.target.value = settings .W0[ключ]; });
  }
  const убратьВерсии = async (кнопка, дело) => {
    const чат = открытыйЧат();
    if (!чат) return settings_ui_.showHudToast('info', 'Чат не открыт', 'Откройте чат, в котором нужно убрать копии.');
    кнопкиВерсий.forEach(к => { к.disabled = true; });
    try { await дело(чат); }
    catch (err) {
      console.error('[TavernOS HUD] прошлые версии:', err);
      settings_ui_.showHudToast('error', 'Не получилось', 'Копии остались в чате. ' + (0,i18n .hC)(String(err && err.message || err)));
    } finally { показатьВерсии(); }
  };
  кнопкиВерсий[0]?.addEventListener('click', (e) => { void убратьВерсии(e.currentTarget, async () => {
    метаВерсий.textContent = 'выношу…';
    const { версий, байт, номера } = await (0,offload .lF)(settings .W0.versionsKeep);
    (0,offload .eT)(номера);
    settings_ui_.showHudToast(версий ? 'success' : 'info', версий ? 'Копии в файле' : 'Выносить нечего', версий ? `Вынесено копий: ${версий} — файл чата легче примерно на ${вМБ(байт)} МБ. Кнопка «↶» работает.` : 'Копий, которые можно вынести, нет.');
  }); });
  кнопкиВерсий[1]?.addEventListener('click', (e) => { void убратьВерсии(e.currentTarget, async (чат) => {
    const оставить = settings .W0.versionsKeep, копий = settings .W0.versionsLeave;
    const в = (0,offload .pm)(чат, оставить, копий);
    if (!в.версий) return;
    const ctx = window.SillyTavern.getContext();

    const вопрос = (0,i18n .hC)(копий > 0
      ? `Удалить прошлые версии HUD: ${в.версий} (в чате примерно ${вМБ(в.байт)} МБ)? У каждого ответа останутся самые новые копии, не больше ${копий}. Нынешние HUD и текст ответов останутся. Отменить нельзя.`
      : `Удалить прошлые версии HUD: ${в.версий} (в чате примерно ${вМБ(в.байт)} МБ)? Кнопка «↶» у этих ответов больше не вернёт прежний HUD. Нынешние HUD и текст ответов останутся. Отменить нельзя.`);
    const да = typeof ctx.callGenericPopup === 'function' && ctx.POPUP_TYPE
      ? await ctx.callGenericPopup(вопрос, ctx.POPUP_TYPE.CONFIRM, '', { okButton: (0,i18n .hC)('Удалить'), cancelButton: (0,i18n .hC)('Отмена') })
      : window.confirm(вопрос);
    if (!да) return;
    if (открытыйЧат() !== чат) throw new Error('чат сменился, пока шёл вопрос');
    const { версий, байт, номера } = await (0,offload .bz)(оставить, копий);
    (0,offload .eT)(номера);
    settings_ui_.showHudToast('success', 'Копии удалены', в.вынести ? `Удалено копий: ${версий} — файл чата легче примерно на ${вМБ(байт)} МБ.` : `Удалено копий: ${версий}.`);
  }); });




  document.getElementById('hud-settings-export').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget;
    const версия = new URL(({ url: __hudUrl("settings-ui.js") }).url).searchParams.get('v') || '';
    const дата = new Date();
    const файл = (0,settings_file .zm)(settings .W0, версия, { хранилище: localStorage, дата });


    кнопка.disabled = true;
    let безФото = 0;
    try { безФото = await (0,avatar_storage .M$)(файл.settings); } catch { безФото = 1; } finally { кнопка.disabled = false; }
    const ссылка = document.createElement('a');
    ссылка.href = URL.createObjectURL(new Blob([JSON.stringify(файл, null, 2)], { type: 'application/json' }));
    ссылка.download = 'tavernos-hud-settings-' + дата.toISOString().slice(0, 10) + '.json';
    document.body.appendChild(ссылка); ссылка.click(); ссылка.remove();
    setTimeout(() => URL.revokeObjectURL(ссылка.href), 1000);
    settings_ui_.showHudToast('success', 'Настройки сохранены в файл', 'В файле основные настройки и кастомизация.');
    if (файл.removed.length) settings_ui_.showHudToast('info', 'Часть полей не вошла в файл', (0,i18n .hC)('Похоже на ключи или пароли:') + ' ' + файл.removed.join(', '));
    if (безФото) settings_ui_.showHudToast('info', 'Часть аватарок не вошла в файл', 'Их не удалось прочитать из Таверны. На другой Таверне их придётся выбрать заново.');
  });
  const полеНастроек = document.getElementById('hud-settings-file');
  document.getElementById('hud-settings-import').addEventListener('click', () => полеНастроек.click());
  полеНастроек.addEventListener('change', async () => {
    const файл = полеНастроек.files && полеНастроек.files[0];
    полеНастроек.value = '';
    if (!файл) return;
    let разбор = null;
    try { разбор = (0,settings_file .le)(await файл.text(), settings .L6); } catch (err) { console.error('[TavernOS HUD] файл настроек не прочитался:', err); }
    if (!разбор) return settings_ui_.showHudToast('error', 'Не похоже на настройки HUD', 'Нужен файл, сохранённый кнопкой «Сохранить в файл».');
    const ctx = window.SillyTavern?.getContext?.();
    const окно = document.createElement('div');
    окно.className = 'hud-erase-box';
    окно.innerHTML = '<b></b><p></p>';
    окно.querySelector('b').textContent = (0,i18n .hC)('Загрузить настройки из файла?');
    окно.querySelector('p').textContent = (0,i18n .hC)('Текущие настройки и кастомизация заменятся. Чтобы вернуть их, сначала сохраните их в файл.');
    const да = typeof ctx?.callGenericPopup === 'function' && ctx.POPUP_TYPE
      ? await ctx.callGenericPopup(окно, ctx.POPUP_TYPE.CONFIRM, '', { okButton: (0,i18n .hC)('Загрузить'), cancelButton: (0,i18n .hC)('Отмена') })
      : window.confirm(окно.textContent);
    if (да) await применитьРазбор(разбор);
  });

  async function применитьРазбор(разбор, { снимок = false } = {}) {
    await settings_history .Wv({ сразу: true }).catch(e => console.warn('[TavernOS HUD] нынешние настройки не запомнились', e));

    try { localStorage.setItem('hud_settings', JSON.stringify({ ...разбор.настройки, savedAt: Date.now() })); }
    catch (err) {
      console.error('[TavernOS HUD] настройки из файла не записались:', err);
      return settings_ui_.showHudToast('error', 'Настройки не загружены', 'Файл не поместился в хранилище браузера. Текущие настройки остались.');
    }
    (0,settings_file .ri)(settings .W0, разбор, settings .L6);
    for (const [ключ, значение] of Object.entries(разбор.местные)) { try { localStorage.setItem(ключ, значение); } catch (_) {   } }

    if (снимок) (0,chat_looks .bQ)();
    settings_ui_.saveSettings();

    if (снимок) (0,chat_looks .jz)();

    document.dispatchEvent(new Event('hud-avatar-retry'));

    settings_ui_.перечитатьНастройки();
    (0,i18n .Th)();
    settings_ui_.сверитьПанель();


    const прежняя = document.getElementById('hud-settings-wrapper');
    const родитель = прежняя && прежняя.parentNode, сосед = прежняя && прежняя.nextSibling, открыта = !!(прежняя && прежняя.open);
    if (прежняя) прежняя.remove();
    addSettingsUI();
    const новая = document.getElementById('hud-settings-wrapper');
    if (новая && родитель) { родитель.insertBefore(новая, сосед); новая.open = открыта; }
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
    Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./render/music.js")).then(м => { м.сброситьФон(); м.обновитьСтрокуСцены(); м.обновитьВсеПолосы(); }).catch(() => {});
    settings_ui_.showHudToast('success', 'Настройки загружены', 'Всё уже применилось.');
  }
  document.getElementById('hud-settings-history').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget, ctx = window.SillyTavern?.getContext?.();
    if (typeof ctx?.callGenericPopup !== 'function' || !ctx.POPUP_TYPE) return settings_ui_.showHudToast('error', 'Не вышло', 'Эта версия Таверны не умеет показывать окно подтверждения.');
    let все;
    кнопка.disabled = true;
    try { все = await settings_history .NG(); }
    catch (err) { console.error('[TavernOS HUD] снимки настроек не прочитались:', err); return settings_ui_.showHudToast('error', 'Не вышло', 'Таверна не отдала файл со снимками.'); }
    finally { кнопка.disabled = false; }
    все = все.map(х => ({ ...х, разбор: (0,settings_file .le)(JSON.stringify(х.файл), settings .L6) })).filter(х => х.разбор)
      .map(х => ({ ...х, разных: settings_history .o_(х.разбор, х.без, settings .W0, settings_file .rZ).length })).filter(х => х.разных);
    if (!все.length) return settings_ui_.showHudToast('info', 'Возвращать нечего', 'Снимок делается сам, раз в день. Отличий от нынешних настроек пока нет.');
    const окно = document.createElement('div');
    окно.className = 'hud-erase-box';
    окно.innerHTML = '<b></b><p></p><div class="hud-set-past" role="radiogroup"></div>';
    окно.querySelector('b').textContent = (0,i18n .hC)('Вернуть прежние настройки?');
    окно.querySelector('p').textContent = (0,i18n .hC)('Нынешние запомнятся тоже, к ним можно будет вернуться. Оформление и записи отдельных чатов не меняются.');
    const ряды = окно.querySelector('.hud-set-past');
    ряды.setAttribute('aria-label', (0,i18n .hC)('Вернуть прежние настройки?'));
    const язык = settings .W0.language && settings .W0.language !== 'file' ? settings .W0.language : 'en';
    все.forEach((х, n) => {
      const ряд = document.createElement('label');
      ряд.innerHTML = '<input type="radio" name="hud-set-past"><span><b></b><small></small></span>';
      const поле = ряд.querySelector('input');
      поле.value = String(n); поле.checked = n === 0;
      let дата; try { дата = new Date(х.когда).toLocaleString(settings .W0.language === 'ru' ? 'ru' : язык, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); } catch (_) { дата = new Date(х.когда).toLocaleString(); }
      ряд.querySelector('b').textContent = дата;
      ряд.querySelector('small').textContent = [х.почему === 'возврат' ? (0,i18n .hC)('перед загрузкой других') : '', х.версия && 'v' + х.версия, (0,i18n .hC)('отличий:') + ' ' + х.разных].filter(Boolean).join(' · ');
      ряды.appendChild(ряд);
    });
    let выбор = 0;
    ряды.addEventListener('change', ev => { выбор = Number(ev.target.value) || 0; });
    if (!await ctx.callGenericPopup(окно, ctx.POPUP_TYPE.CONFIRM, '', { okButton: (0,i18n .hC)('Вернуть'), cancelButton: (0,i18n .hC)('Отмена') })) return;
    await применитьРазбор(settings_history .VK(все[выбор].разбор, все[выбор].без, settings .W0), { снимок: true });
  });




  document.getElementById('hud-clean-files').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget;
    const ctx = window.SillyTavern?.getContext?.();
    const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
    if (!чат || !чат.length) return settings_ui_.showHudToast('info', 'Чат не открыт', 'Откройте чат, файлы которого нужно убрать.');
    if (typeof ctx.callGenericPopup !== 'function' || !ctx.POPUP_TYPE) return settings_ui_.showHudToast('error', 'Не вышло', 'Эта версия Таверны не умеет показывать окно подтверждения.');
    const окно = document.createElement('div');
    окно.className = 'hud-erase-box';
    окно.innerHTML = '<b></b><p></p>';
    окно.querySelector('b').textContent = (0,i18n .hC)('Убрать служебные файлы HUD этого чата?');
    окно.querySelector('p').textContent = (0,i18n .hC)('Выгруженные HUD вернутся в сообщения, файл чата станет больше. Летопись удалится: архив соберётся заново из сообщений, а ходов, которых в чате уже нет, в нём не будет. Сообщения и HUD в них не пострадают.');
    if (!await ctx.callGenericPopup(окно, ctx.POPUP_TYPE.CONFIRM, '', { okButton: (0,i18n .hC)('Удалить'), cancelButton: (0,i18n .hC)('Отмена') })) return;
    кнопка.disabled = true;
    try {
      if (window.SillyTavern.getContext().chat !== чат) throw new Error('чат сменился, пока шёл вопрос');
      const { блоков, нет } = await (0,offload .KD)();
      if (нет) { settings_ui_.showHudToast('error', 'Не все HUD вернулись', 'Файлы не тронуты: иначе часть HUD пропала бы.'); return; }
      await (0,chronicle_store .b1)();
      await (0,hud_erase .p_)(ctx);
      await (0,hud_backup["убрать"])();
      await (0,assistant_backup .hr)();
      let другие = await (0,offload .pK)(ctx);
      if (!другие.length) другие = await (0,offload .$3)(ctx);
      if (другие.length) settings_ui_.showHudToast('info', 'Файлы разгрузки остались', 'Они нужны чатам: ' + другие.join(', '));
      else {
        const файлов = await (0,offload .Q)(ctx);
        settings_ui_.showHudToast('success', 'Файлы убраны', `Файлов разгрузки: ${файлов}, HUD вернулось: ${блоков}. Чат цел.`);
      }
      if (блоков && typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat();
    } catch (err) {
      console.error('[TavernOS HUD] уборка файлов не удалась:', err);
      settings_ui_.showHudToast('error', 'Убрать не вышло', (0,i18n .hC)(String(err && err.message || err)));
    } finally {
      кнопка.disabled = false;
      показатьРазгрузку();
    }
  });




  document.getElementById('hud-strip-chat').addEventListener('click', async (e) => {
    const кнопка = e.currentTarget;
    const ctx = window.SillyTavern?.getContext?.();

    const чат = ctx && Array.isArray(ctx.chat) && ctx.getCurrentChatId?.() ? ctx.chat : null;
    if (!чат || !чат.length) return settings_ui_.showHudToast('info', 'Чат не открыт', 'Откройте чат, из которого нужно убрать HUD.');
    let сообщений = 0, блоков = 0;
    for (const m of чат) { const n = (0,hud_block .W9)(structuredClone(m)); if (n) { сообщений++; блоков += n; } }
    const записей = (0,hud_backup["записиИстории"])(ctx.chatMetadata).length;
    if (!блоков && !записей) return settings_ui_.showHudToast('info', 'HUD не найден', 'В этом чате нет блоков HUD.');

    const вопрос = (0,i18n .hC)(`Удалить HUD из ${сообщений} сообщ. этого чата (блоков и сохранённых версий: ${блоков}) и всё, что HUD запомнил по этому чату? Текст ответов, картинки и разговоры с ассистентом останутся. Отменить нельзя.`);
    const да = typeof ctx.callGenericPopup === 'function' && ctx.POPUP_TYPE
      ? await ctx.callGenericPopup(вопрос, ctx.POPUP_TYPE.CONFIRM, '', { okButton: (0,i18n .hC)('Удалить'), cancelButton: (0,i18n .hC)('Отмена') })
      : window.confirm(вопрос);
    if (!да) return;
    кнопка.disabled = true;
    try {

      if (window.SillyTavern.getContext().chat !== чат) throw new Error('чат сменился, пока шёл вопрос');
      чат.forEach(m => (0,hud_block .W9)(m));
      (0,hud_backup["стеретьЗаписиИстории"])(ctx.chatMetadata);
      const чей = ctx.getCurrentChatId();
      const записан = await (0,chat_save .HD)(ctx);


      if (typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat();
      const сейчас = window.SillyTavern.getContext();
      if (!записан || сейчас.getCurrentChatId() !== чей || сейчас.chat.some(m => (0,hud_block .W9)(structuredClone(m)))) throw new Error((0,i18n .hC)('Таверна не смогла записать файл чата. HUD остался на месте, попробуйте ещё раз.'));
      await (0,hud_backup["убрать"])();
      await (0,chronicle_store .b1)();
      settings_ui_.showHudToast('success', 'HUD удалён', `Почищено сообщений: ${сообщений}. Чат сохранён.`);
    } catch (err) {
      console.error('[TavernOS HUD] удаление HUD из чата не удалось:', err);
      settings_ui_.showHudToast('error', 'Удалить не вышло', String(err && err.message || err));
    } finally {
      кнопка.disabled = false;
    }
  });







  let ждётАватарок = 0;
  function refreshHudAvatars(печатают = false) {
    (0,avatars .fz)();
    (0,avatars .D7)();
    clearTimeout(ждётАватарок);
    const карточки = () => { ждётАватарок = 0; settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); };
    if (печатают) ждётАватарок = setTimeout(карточки, 1200);
    else карточки();
  }

  function avaRow(entry, role) {
    const img = role === 'char' ? (0,settings .Tz)().avatarCharImg : role === 'user' ? (0,settings .Tz)().avatarUserImg : entry.img;
    const names = role === 'char' ? (0,settings .Tz)().avatarCharNames
      : role === 'user' ? (0,settings .Tz)().avatarUserNames
      : role === 'npc' ? entry.names : '';
    const label = role === 'char' ? '{{char}}' : role === 'user' ? '{{user}}' : '';
    const thumb = img
      ? `<span class="hud-ava-thumb" style="background-image:url('${(0,utils .C4)(img)}')"></span>`
      : '<span class="hud-ava-thumb is-empty">?</span>';
    const placeholder = role === 'char' ? 'Имена {{char}} через запятую'
      : role === 'user' ? 'Имена {{user}} через запятую'
      : 'Дарен Ларош, Daren Laroche';
    const nameField = `<input type="text" class="hud-ava-names" value="${(0,utils .ZD)(names || '')}" placeholder="${placeholder}">`;
    return `<div class="hud-ava-row" data-ava-role="${role}" data-ava-id="${entry && entry.id ? (0,utils .ZD)(entry.id) : ''}">
        ${label ? `<span class="hud-ava-tag">${label}</span>` : ''}
        ${thumb}${nameField}
        <button type="button" class="hud-ava-btn hud-ava-replace" title="Заменить картинку">🔄</button>
        <button type="button" class="hud-ava-btn hud-ava-del" title="${role === 'npc' ? 'Удалить запись' : 'Убрать картинку'}">🗑️</button>
      </div>`;
  }

  function renderAvatarRows() {
    const list = document.getElementById('hud-ava-list');
    const pinned = document.getElementById('hud-ava-pinned');
    if (!list || !pinned) return;
    const legacy = document.getElementById('hud-ava-import-old');
    if (legacy) legacy.hidden = !(settings .W0.avatarOverrides?.length || settings .W0.avatarUserImg || settings .W0.avatarCharImg || settings .W0.avatarCharNames || settings .W0.avatarUserNames);
    const rows = Array.isArray((0,settings .Tz)().avatarOverrides) ? (0,settings .Tz)().avatarOverrides : [];
    list.innerHTML = rows.length
      ? rows.map(e => avaRow(e, 'npc')).join('')
      : '<div class="hud-ava-empty">Пока ни одной. Нажмите «Добавить изображение».</div>';
    pinned.innerHTML = avaRow(null, 'char') + avaRow(null, 'user');
  }

  document.getElementById('hud-ava-import-old')?.addEventListener('click', () => {
    const сюда = (0,settings .Tz)();

    сюда.отметитьNPC?.();
    for (const role of ['Char', 'User']) {
      if (role === 'User' && (0,settings .EB)()) continue;
      const img = 'avatar' + role + 'Img', names = 'avatar' + role + 'Names';
      if ((settings .W0[img] || settings .W0[names]) && !сюда[img] && !сюда[names]) { сюда[img] = settings .W0[img]; сюда[names] = settings .W0[names]; }
    }
    for (const old of settings .W0.avatarOverrides || []) {
      if (!old?.img || сюда.avatarOverrides.some(r => r.id === old.id)) continue;
      сюда.avatarOverrides = [...сюда.avatarOverrides, { ...old }];
    }
    for (const row of сюда.avatarOverrides) (0,avatars .wV)(row);
    settings_ui_.saveSettings(); renderAvatarRows(); refreshHudAvatars();
  });


  document.getElementById('hud-ava-list')?.addEventListener('hud-avatars-changed', renderAvatarRows);

  document.addEventListener('hud-avatar-broken', () => refreshHudAvatars(true));
  const avaSay = msg => { const status = document.getElementById('hud-ava-status'); if (status) status.textContent = msg; };
  document.getElementById('hud-ava-clean')?.addEventListener('click', async e => {
    const button = e.currentTarget, status = document.getElementById('hud-ava-space');
    const size = n => (n / 1024).toFixed(1) + ' ' + (0,i18n .hC)('КБ');
    button.disabled = true;
    status.textContent = (0,i18n .hC)('Проверяю аватарки…');
    try {
      const { total, unused } = await (0,avatar_storage .Yy)(settings .W0);
      const sum = [...unused.values()].reduce((a,b) => a + b, 0);
      const info = (0,i18n .hC)('Занято') + ' ' + size(total) + ' · ' + (0,i18n .hC)('Можно освободить') + ' ' + size(sum) + ' (' + unused.size + ')';
      status.textContent = info;
      if (!unused.size || !button.isConnected) return;
      if (!await (0,confirm_erase["уверены"])({ что: (0,i18n .hC)('Удалить неиспользуемые аватарки HUD?'), текст: info, итог: (0,i18n .hC)('Проверьте, что другие устройства синхронизированы. Старые резервные копии могут ссылаться на эти файлы.') })) return;
      const count = await (0,avatar_storage .pX)(settings .W0, unused);
      status.textContent = (0,i18n .hC)('Удалено файлов') + ' ' + count;
    } catch {
      status.textContent = (0,i18n .hC)('Не удалось проверить или очистить папку. Повторите после синхронизации с Таверной.');
    } finally { button.disabled = false; }
  });

  function картинкаТаверны(role, row) {
    if (role === 'user') return { url: (0,avatars .r4)('', true), игрок: true };
    const c = globalThis.SillyTavern?.getContext?.();
    const бот = c?.groupId ? '' : c?.characters?.[c.characterId]?.name || '';
    const имена = role === 'char' ? [бот] : String(row?.names || '').split(/[,;\n]/).map(n => n.trim());
    for (const имя of имена) { const url = имя && (0,avatars .r4)(имя, false, role === 'char'); if (url) return { url, игрок: false }; }
    return null;
  }
  async function выбратьФото(role, id) {
    const набор = (0,settings .Tz)();
    const row = ((0,settings .Tz)().avatarOverrides || []).find(r => r.id === id);
    const img = await выбратьАватарку('', role === 'char' ? (0,settings .Tz)().avatarCharImg : role === 'user' ? (0,settings .Tz)().avatarUserImg : row?.img, null, картинкаТаверны(role, row));
    if (!img || !актуальныйПортрет(набор, role === 'user')) return;
    if (!role && !id) {
      if (!Array.isArray((0,settings .Tz)().avatarOverrides)) (0,settings .Tz)().avatarOverrides = [];
      (0,settings .Tz)().avatarOverrides = [...(0,settings .Tz)().avatarOverrides, { id: 'ava' + Date.now().toString(36), img, names: '' }];
    } else if (role === 'char') (0,settings .Tz)().avatarCharImg = img;
    else if (role === 'user') (0,settings .Tz)().avatarUserImg = img;
    else if (row) { набор.отметитьNPC?.(); (набор.своя?.(row) || row).img = img; }
    settings_ui_.saveSettings(); renderAvatarRows(); refreshHudAvatars();
    if (img.startsWith('data:')) document.dispatchEvent(new Event('hud-avatar-retry'));
    avaSay(img.startsWith('data:') ? (0,i18n .hC)('Ожидает загрузки в Таверну') : (0,i18n .hC)('Сохранено'));
  }
  document.getElementById('hud-ava-add')?.addEventListener('click', () => выбратьФото());
  const avaHost = document.getElementById('hud-settings-wrapper');
  if (avaHost) {
    avaHost.addEventListener('click', async (e) => {
      const row = e.target.closest('.hud-ava-row');
      if (!row) return;
      const role = row.dataset.avaRole, id = row.dataset.avaId;
      if (e.target.closest('.hud-ava-replace')) {
        await выбратьФото(role, id);
        return;
      }
      if (e.target.closest('.hud-ava-del')) {
        const набор = (0,settings .Tz)();
        if (!await (0,confirm_erase["уверены"])({ текст: 'Аватарка удалится из настроек HUD. Чтобы она снова появилась, файл придётся загрузить заново.' })) return;
        if (!актуальныйПортрет(набор, role === 'user')) return;
        if (role === 'char') { (0,settings .Tz)().avatarCharImg = ''; (0,settings .Tz)().avatarCharNames = ''; }
        else if (role === 'user') { (0,settings .Tz)().avatarUserImg = ''; (0,settings .Tz)().avatarUserNames = ''; }
        else (0,settings .Tz)().avatarOverrides = ((0,settings .Tz)().avatarOverrides || []).filter(r => r.id !== id);
        settings_ui_.saveSettings(); renderAvatarRows(); refreshHudAvatars();
        avaSay('');
      }
    });
    avaHost.addEventListener('change', e => {

      if (ждётАватарок && e.target.closest('.hud-ava-names')) refreshHudAvatars();
      const row = e.target.closest('.hud-ava-names')?.closest('[data-ava-role="npc"]');
      if (!row) return;
      const найдена = (0,settings .Tz)().avatarOverrides?.find(r => r.id === row.dataset.avaId);
      const entry = найдена && ((0,settings .Tz)().своя?.(найдена) || найдена);
      if (!entry || !(0,avatars .wV)(entry)) return;
      for (const item of avaHost.querySelectorAll('[data-ava-role="npc"]')) {
        const data = (0,settings .Tz)().avatarOverrides.find(r => r.id === item.dataset.avaId);
        if (data) item.querySelector('.hud-ava-names').value = data.names;
      }
      settings_ui_.saveSettings(); refreshHudAvatars();
      avaSay((0,i18n .hC)('Имя перенесено на новое фото. Старое фото осталось в списке.'));
    });
    avaHost.addEventListener('input', (e) => {
      const field = e.target.closest('.hud-ava-names');
      if (!field) return;
      const row = field.closest('.hud-ava-row');
      if (row.dataset.avaRole === 'char') (0,settings .Tz)().avatarCharNames = field.value;
      else if (row.dataset.avaRole === 'user') (0,settings .Tz)().avatarUserNames = field.value;
      else {
        const entry = ((0,settings .Tz)().avatarOverrides || []).find(r => r.id === row.dataset.avaId);
        if (entry) { (0,settings .Tz)().отметитьNPC?.(); ((0,settings .Tz)().своя?.(entry) || entry).names = field.value; }
      }
      settings_ui_.saveSettings(); refreshHudAvatars(true);
    });
  }
  renderAvatarRows();


  const отдельно = document.getElementById('hud-separate');
  document.getElementById('hud-auto-inject').addEventListener('change', (e) => {
    settings .W0.autoInject = e.target.checked;
    if (settings .W0.autoInject && settings .W0.hudSeparate) { settings .W0.hudSeparate = false; if (отдельно) отдельно.checked = false; }
    settings_ui_.saveSettings();
  });
  отдельно?.addEventListener('change', (e) => {
    settings .W0.hudSeparate = e.target.checked;
    if (settings .W0.hudSeparate && settings .W0.autoInject) {
      settings .W0.autoInject = false;
      const вОтвете = document.getElementById('hud-auto-inject');
      if (вОтвете) вОтвете.checked = false;
      settings_ui_.showHudToast('info', 'HUD отдельным запросом', '«HUD вместе с ответом персонажа» выключен: теперь HUD пишется после ответа отдельным запросом.');
    }
    settings_ui_.saveSettings();
  });

  const когдаHUD = document.getElementById('hud-appear');
  const сверитьКогда = () => { if (когдаHUD) когдаHUD.value = settings .W0.autoInject ? 'with' : settings .W0.hudSeparate ? 'after' : 'button'; };
  когдаHUD?.addEventListener('change', (e) => {
    const вОтвете = document.getElementById('hud-auto-inject');
    const хочу = e.target.value;
    const поставить = (поле, v) => { if (поле && поле.checked !== v) { поле.checked = v; поле.dispatchEvent(new Event('change', { bubbles: true })); } };
    if (хочу === 'with') поставить(вОтвете, true);
    else if (хочу === 'after') { поставить(вОтвете, false); поставить(отдельно, true); }
    else { поставить(вОтвете, false); поставить(отдельно, false); }
    сверитьКогда();
  });
  document.getElementById('hud-auto-inject')?.addEventListener('change', сверитьКогда);
  отдельно?.addEventListener('change', сверитьКогда);

  const строкаЧастоты = document.getElementById('hud-every-row');
  const показатьЧастоту = () => { if (строкаЧастоты) строкаЧастоты.style.display = settings .W0.autoInject || settings .W0.hudSeparate ? '' : 'none'; };
  document.getElementById('hud-every')?.addEventListener('change', (e) => { settings .W0.hudEvery = parseInt(e.target.value, 10) || 1; settings_ui_.saveSettings(); });
  document.getElementById('hud-story-context-fields')?.addEventListener('change', (e) => {
    if (!e.target.closest('[data-hud-story-field]')) return;
    settings .W0.hudStoryContextFields = [...document.querySelectorAll('#hud-story-context-fields [data-hud-story-field]:checked')].map(x => x.dataset.hudStoryField);
    settings_ui_.saveSettings();
  });
  document.getElementById('hud-auto-inject')?.addEventListener('change', показатьЧастоту);
  отдельно?.addEventListener('change', показатьЧастоту);
  const разделБлоков = document.getElementById('hud-enable-phone').closest('.hud-set-group:not(.hud-set-sub)');
  for (const [id, ключ] of [
    ['phone', 'enablePhone'], ['intercepts', 'enableIntercepts'], ['casket', 'enableCasket'],
    ['overheard', 'enableOverheard'], ['diary', 'enableDiary'], ['dreams', 'enableDreams'],
    ['world', 'enableWorld'], ['user', 'enableUserBlock'], ['memory', 'enableMemory'],
  ]) {
    document.getElementById('hud-enable-' + id).addEventListener('change', e => {
      settings .W0[ключ] = e.target.checked;
      settings_ui_.saveSettings();
      settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
    });
  }
  document.getElementById('hud-look-per-chat')?.addEventListener('change', (e) => { settings .W0.lookPerChat = e.target.checked; settings_ui_.saveSettings(); (0,chat_looks .J0)(); });


  const выборЯзыка = document.getElementById('hud-language');
  const обновитьМенюЯзыка = () => {
    выборЯзыка.innerHTML = optionЯзыков();
    document.getElementById('hud-lang-file-remove').hidden = !(0,i18n .My)();
  };

  const входФайла = document.getElementById('hud-lang-file-input');
  document.getElementById('hud-lang-file-load').addEventListener('click', () => { входФайла.value = ''; входФайла.click(); });
  входФайла.addEventListener('change', async () => {
    const файл = входФайла.files && входФайла.files[0];
    if (!файл) return;
    let итог;
    try { итог = await (0,i18n .kh)(await файл.text()); }
    catch (e) { settings_ui_.showHudToast('error', (0,i18n .hC)('Не сохранить в браузере'), String(e && e.message || e)); return; }
    if (итог.ошибка) { settings_ui_.showHudToast('error', (0,i18n .hC)('Не тот файл'), (0,i18n .hC)('Нужна таблица CSV с колонками english и translation (translations/template.csv).')); return; }
    settings .W0.language = 'file';
    settings_ui_.saveSettings();
    обновитьМенюЯзыка();
    const послеПеревода = (0,settings_friendly .B7)();
    await (0,i18n .Th)();
    послеПеревода();
    settings_ui_.applyThemeColors();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
    if (итог.ошибки.length) console.warn('[TavernOS HUD] translation rows skipped:\n' + итог.ошибки.map(о => `«${о.english}»: ${о.беда}`).join('\n'));
    const процент = итог.всего ? Math.floor(итог.готово / итог.всего * 100) : 0;
    settings_ui_.showHudToast(итог.ошибки.length ? 'info' : 'success', (0,i18n .hC)('Перевод загружен'),
      (0,i18n .hC)(`Переведено строк: ${итог.готово} из ${итог.всего} — ${процент}%`) + (итог.ошибки.length ? '. ' + (0,i18n .hC)(`С ошибками пропущено: ${итог.ошибки.length} — список в консоли, F12`) : ''));
  });
  document.getElementById('hud-lang-file-remove').addEventListener('click', async () => {
    const был = (0,i18n .Qn)() === 'file';
    (0,i18n .iM)();
    settings_ui_.saveSettings();
    обновитьМенюЯзыка();
    if (был) { const послеПеревода = (0,settings_friendly .B7)(); await (0,i18n .Th)(); послеПеревода(); settings_ui_.applyThemeColors(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); }
    settings_ui_.showHudToast('success', (0,i18n .hC)('Файл перевода убран'), '');
  });
  выборЯзыка.addEventListener('change', async (e) => {
    const выбор = e.target, новый = (0,i18n .Uq)().some(я => я.code === выбор.value) ? выбор.value : 'ru';
    if (новый === (0,i18n .Qn)()) return;

    if (новый !== 'ru') {
      const есть = await (0,i18n .H7)();
      if (выбор.value !== новый) return;
      if (!есть) { выбор.value = (0,i18n .Qn)(); settings_ui_.showHudToast('error', 'Language', 'Could not load the language file. Check the connection and try again.'); return; }
    }
    settings .W0.language = новый;
    settings_ui_.saveSettings();


    const послеПеревода = (0,settings_friendly .B7)();
    const готово = (0,i18n .Th)();
    Promise.resolve(готово).then(послеПеревода);
    settings_ui_.applyThemeColors();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
    if (новый === 'ru') settings_ui_.showHudToast('success', 'Язык', 'HUD теперь на русском');
    else if (новый === 'en') settings_ui_.showHudToast('success', 'Language', 'HUD is now in English');

    else готово.then(() => settings_ui_.showHudToast('success', (0,i18n .hC)('Язык'), ((0,i18n .Uq)().find(я => я.code === новый) || {}).name || новый));
  });

  [['hud-date-format', 'dateFormat'], ['hud-temp-unit', 'tempUnit'], ['hud-time-format', 'timeFormat'], ['hud-wind-unit', 'windUnit']].forEach(([id, ключ]) => {
    document.getElementById(id)?.addEventListener('change', (e) => { settings .W0[ключ] = e.target.value; settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });
  });


  const собратьЭпохуИзПанели = () => {
    const б = document.getElementById('hud-era')?.value === 'medieval' ? 'medieval' : 'modern';
    const п = era .eG.includes(document.getElementById('hud-magic-presence')?.value) ? document.getElementById('hud-magic-presence').value : 'none';
    settings .W0.era = (0,era .ig)((0,era .Vp)(б, п));
    settings .W0.magicPresence = п;
    document.querySelectorAll('.hud-era-block').forEach(b => { b.hidden = b.dataset.era !== (0,era ._k)(); });
    document.querySelectorAll('.hud-era-magic, .hud-era-powers').forEach(b => { b.hidden = !(0,era .m0)(); });
    (0,era .s3)();
    settings_ui_.saveSettings();

    document.dispatchEvent(new CustomEvent('hud-theme-changed', { detail: { разметка: true } }));
  };
  document.getElementById('hud-era').addEventListener('change', собратьЭпохуИзПанели);
  document.getElementById('hud-magic-presence')?.addEventListener('change', собратьЭпохуИзПанели);

  document.getElementById('hud-tech-level')?.addEventListener('change', (e) => { settings .W0.techLevel = (0,era .om)(e.target.value); settings_ui_.saveSettings(); document.dispatchEvent(new CustomEvent('hud-theme-changed', { detail: { разметка: true } })); });

  document.getElementById('hud-fantasy-magic')?.addEventListener('change', (e) => {
    settings .W0.fantasyMagic = ['grounded', 'mixed'].includes(e.target.value) ? e.target.value : 'high';
    document.querySelectorAll('.hud-era-powers').forEach(b => { b.hidden = !(0,era .m0)(); });
    (0,era .s3)();
    settings_ui_.saveSettings();
    document.dispatchEvent(new CustomEvent('hud-theme-changed', { detail: { разметка: true } }));
  });

  [['hud-cycle-libido', 'cycleLibido', true], ['hud-secrets-grid', 'secretsGrid', true], ['hud-secrets-raise', 'secretsAutoRaise', false], ['hud-mis-resolve', 'misResolve', true]].forEach(([id, ключ, перерисовать]) => {
    document.getElementById(id)?.addEventListener('change', (e) => { settings .W0[ключ] = e.target.value; settings_ui_.saveSettings(); if (перерисовать) settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });
  });

  [['hud-powers-mana', 'powersMana'], ['hud-powers-abilities', 'powersAbilities'], ['hud-powers-backlash', 'powersBacklash'], ['hud-powers-effects', 'powersEffects']].forEach(([id, ключ]) => {
    document.getElementById(id)?.addEventListener('change', (e) => { settings .W0[ключ] = e.target.checked; settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });
  });
  document.getElementById('hud-detail-boost')?.addEventListener('change', (e) => { settings .W0.detailBoost = e.target.value; settings_ui_.saveSettings(); });
  document.getElementById('hud-powers-body')?.addEventListener('change', (e) => { settings .W0.powersBody = e.target.value; settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });
  document.getElementById('hud-combat-prompt')?.addEventListener('change', (e) => { settings .W0.combatPrompt = e.target.value; settings_ui_.saveSettings(); });
  document.getElementById('hud-scene-focus')?.addEventListener('change', (e) => { settings .W0.sceneFocus = e.target.value === 'manual' ? 'manual' : 'auto'; settings_ui_.saveSettings(); document.dispatchEvent(new CustomEvent('hud:scene-focus')); });
  document.getElementById('hud-scene-cutaways')?.addEventListener('change', (e) => { settings .W0.sceneCutaways = e.target.value === 'no' ? 'no' : 'yes'; settings_ui_.saveSettings(); });
  document.getElementById('hud-life-to-model')?.addEventListener('change', (e) => { settings .W0.lifeToModel = e.target.value; settings_ui_.saveSettings(); });
  document.getElementById('hud-whats-new-open')?.addEventListener('click', () => { (0,whats_new .KZ)(''); });
  document.getElementById('hud-whats-new-auto')?.addEventListener('change', (e) => { settings .W0.whatsNewAuto = e.target.checked; settings_ui_.saveSettings(); });
  document.getElementById('hud-family-depth')?.addEventListener('change', (e) => { let v = parseInt(e.target.value, 10); if (!Number.isFinite(v)) v = 100; settings .W0.familyTreeDepth = Math.max(0, Math.min(500, v)); e.target.value = settings .W0.familyTreeDepth; settings_ui_.saveSettings(); });
  document.getElementById('hud-sleep-norm')?.addEventListener('change', (e) => { let v = parseFloat(e.target.value); if (!Number.isFinite(v)) v = 8; settings .W0.sleepNorm = Math.max(4, Math.min(12, v)); e.target.value = settings .W0.sleepNorm; settings_ui_.saveSettings(); });
  document.getElementById('hud-holiday-reminder')?.addEventListener('change', (e) => { settings .W0.holidayReminder = e.target.value; settings_ui_.saveSettings(); });

  document.getElementById('hud-initials')?.addEventListener('change', () => { setTimeout(() => { try { (0,era .s3)(); } catch (_) {   } }, 0); });
  document.getElementById('hud-med-mounts')?.addEventListener('change', (e) => { settings .W0.medMounts = ['light', 'full'].includes(e.target.value) ? e.target.value : 'off'; settings_ui_.saveSettings(); });
  document.getElementById('hud-med-faith-world')?.addEventListener('change', (e) => { settings .W0.medFaithWorld = ['western', 'orthodox', 'old', 'many'].includes(e.target.value) ? e.target.value : 'auto'; settings_ui_.saveSettings(); });
  document.getElementById('hud-prep-tracking')?.addEventListener('change', (e) => { settings .W0.prepTracking = e.target.value === 'once' ? 'once' : 'list'; settings_ui_.saveSettings(); });
  document.getElementById('hud-holiday-prep')?.addEventListener('change', (e) => { const n = parseInt(e.target.value, 10); settings .W0.holidayPrepDays = Number.isFinite(n) ? Math.max(0, Math.min(60, n)) : 7; e.target.value = settings .W0.holidayPrepDays; settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });

  привязатьСтупени(settings_ui_);

  привязатьЧастоту(settings_ui_);

  привязатьВнеСцены(settings_ui_);

  привязатьОтключения(settings_ui_);
  document.getElementById('hud-factions')?.addEventListener('change', (e) => { settings .W0.factions = e.target.value; settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });
  [['hud-enable-exams', 'enablePregnancyExams'], ['hud-enable-threat', 'enableThreatDice'], ['hud-enable-loss', 'enablePregnancyLoss'], ['hud-enable-rest', 'enableRestHints'], ['hud-enable-attn', 'enableAttnBadges'], ['hud-enable-hints', 'enableHintButtons'], ['hud-enable-invites', 'enableInvitations'], ['hud-enable-deadlines', 'enableDeadlines'],
   ['hud-enable-era-holidays', 'enableEraHolidays'], ['hud-holiday-gen', 'holidayGen'], ['hud-enable-fairs', 'enableFairs'], ['hud-place-lore', 'placeLore'], ['hud-place-lore-note', 'placeLoreReminder'], ['hud-med-almanac', 'medievalAlmanac'], ['hud-med-care', 'medievalCare'], ['hud-med-oaths', 'medievalOaths'], ['hud-med-fast-note', 'medievalFastNote'], ['hud-heraldry', 'heraldry'], ['hud-initials', 'initials'], ['hud-med-honour', 'medHonour'], ['hud-med-news', 'medNews'], ['hud-med-charters', 'medCharters'], ['hud-med-supplies', 'medSupplies'], ['hud-med-faith', 'medFaith'], ['hud-med-faith-personal', 'medFaithPersonal'], ['hud-med-church', 'medChurch'], ['hud-med-witch', 'medWitch'], ['hud-med-marriage', 'medMarriage'], ['hud-med-humours', 'medHumours'], ['hud-med-wounds', 'medWounds'], ['hud-med-household', 'medHousehold'], ['hud-med-law', 'medLaw'], ['hud-enable-scars', 'enableScars'], ['hud-scar-heal', 'scarHeal'],['hud-notice-dice', 'noticeDice'], ['hud-notice-dice-user', 'noticeDiceUser'], ['hud-knowledge-line', 'knowledgeLine'], ['hud-trust-locks', 'trustLocks'], ['hud-promises', 'promisesList'], ['hud-mis-list', 'misList'], ['hud-bets', 'betsList'], ['hud-consequences', 'consequences'], ['hud-meanwhile', 'meanwhile'], ['hud-chat-translation', 'chatTranslation'], ['hud-table-lang-values', 'tableLangValues'], ['hud-enable-cues', 'enableBodyCues'], ['hud-enable-neglect', 'enableNeglect'], ['hud-enable-weight', 'enableWeight'], ['hud-preg-serious', 'pregnancySerious'], ['hud-enable-guns', 'enableGuns'], ['hud-enable-illness', 'enableIllness'], ['hud-enable-pregnancy', 'enablePregnancy'], ['hud-enable-babies', 'enableBabies'],
   ['hud-cues-player', 'bodyCuesPlayer'], ['hud-preg-cues', 'pregnancyCues'], ['hud-kid-cues', 'kidCues'], ['hud-enable-intimacy-cues', 'enableIntimacyCues'], ['hud-first-time', 'firstTimeCues'], ['hud-enable-companions', 'enableCompanions'], ['hud-enable-bodystate', 'enableBodyState'], ['hud-enable-twists', 'enableTwists'], ['hud-enable-perception', 'enablePerception'], ['hud-enable-familytree', 'enableFamilyTree'], ['hud-enable-assistant', 'enableAssistant'],
   ['hud-enable-menstruation', 'enableMenstruation'], ['hud-enable-sceneclock', 'enableSceneClock'], ['hud-enable-tempo', 'enableTempo'], ['hud-enable-underwear', 'enableUnderwear'], ['hud-male-pairs', 'malePairs'], ['hud-enable-duel', 'enableVerbalDuel'], ['hud-enable-combat', 'enableCombat'], ['hud-enable-life', 'enableLife'], ['hud-enable-intimacy-extras', 'enableIntimacyExtras'],
   ['hud-enable-economy', 'enableEconomy'], ['hud-enable-events', 'enableEvents'], ['hud-enable-city', 'enableCity'], ['hud-enable-horoscope', 'enableHoroscope'],
   ['hud-anti-omni', 'antiOmniscience'], ['hud-cache-stable', 'hudCacheStable'],['hud-stream-rescue', 'hudStreamRescue'], ['hud-date-prep', 'datePrep'], ['hud-no-change', 'hudNoChange'], ['hud-one-line', 'hudOneLine'], ['hud-world-daily', 'hudWorldDaily'], ['hud-memory-delta', 'hudMemoryDelta'], ['hud-prompt-cache', 'hudPromptCache'], ['hud-prompt-short', 'hudPromptShort'], ['hud-auto-sections', 'hudAutoSections'], ['hud-prompt-separate', 'hudPromptSeparate'], ['hud-snapshot', 'hudSnapshot'], ['hud-summary-cut', 'hudSummaryCut'], ['hud-away-short', 'hudAwayShort'], ['hud-away-fill', 'awayFillFromPast'], ['hud-consistency-check', 'hudConsistencyCheck'], ['hud-ask-contradictions', 'askContradictions'], ['hud-fill-gaps', 'hudFillGaps'], ['hud-adapt-prompt', 'hudAdaptPrompt']].forEach(([id, ключ]) => {
    const поле = document.getElementById(id);
    if (поле) поле.addEventListener('change', (e) => {
      settings .W0[ключ] = e.target.checked;
      settings_ui_.saveSettings();
      if (разделБлоков.contains(поле) || ключ === 'malePairs') settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
      if (ключ === 'chatTranslation') (0,translate_guard .kV)();
    });
  });

  const связьMB = document.getElementById('hud-mb-link');
  const статусMB = document.querySelector('.hud-mb-link-state');
  const показатьMB = () => {
    if (!статусMB) return;
    const ext = window.SillyTavern?.getContext?.()?.extensionSettings;
    const с = (0,memorybooks_link .jR)(ext);
    статусMB.textContent = !settings .W0.memoryBooksLink ? ''
      : !с.естьMemoryBooks ? 'MemoryBooks не найден — правило заведено, отметка появится, когда он установлен'
      : с.отмечено && с.regexВключён ? `подключено: правило №${с.индекс} отмечено в MemoryBooks` : 'правило есть, отметка в MemoryBooks не стоит — переключите галку';
  };
  if (связьMB) связьMB.addEventListener('change', (e) => {
    const ctx = window.SillyTavern?.getContext?.();
    const ext = ctx?.extensionSettings;
    if (!ext) return;
    settings .W0.memoryBooksLink = e.target.checked;
    if (e.target.checked) settings .W0.memoryBooksLinkKey = (0,memorybooks_link .TV)(ext, settings .W0.memoryBooksLinkKey) || settings .W0.memoryBooksLinkKey;
    else { (0,memorybooks_link .iw)(ext, settings .W0.memoryBooksLinkKey); settings .W0.memoryBooksLinkKey = ''; }
    if (typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
    settings_ui_.saveSettings();
    показатьMB();
  });
  показатьMB();
  document.getElementById('hud-nsfw-prompt')?.addEventListener('change', (e) => {
    settings .W0.nsfwPrompt = ['auto', 'always', 'never'].includes(e.target.value) ? e.target.value : 'auto';
    settings_ui_.saveSettings();
  });
  document.getElementById('hud-complete-check')?.addEventListener('change', (e) => {
    settings .W0.hudCompleteCheck = ['regen', 'warn', 'off'].includes(e.target.value) ? e.target.value : 'regen';
    settings_ui_.saveSettings();
  });
  document.getElementById('hud-user-all-fields').addEventListener('change', (e) => {
    settings .W0.userAllFields = e.target.checked; settings_ui_.saveSettings();

    const дерево = document.getElementById('hud-fine-tree'); if (дерево) дерево.innerHTML = '';
    const глубокая = document.getElementById('hud-fine'); if (глубокая && глубокая.open) глубокая.dispatchEvent(new Event('toggle'));
  });

  document.getElementById('hud-performance-mode').addEventListener('change', (e) => {
    settings .W0.performanceMode = e.target.checked;
    settings_ui_.saveSettings();
    settings_ui_.updatePerformanceMode();
    settings_ui_.setupPerformanceObserver();
    settings_ui_.processAllMessages();
  });
  document.getElementById('hud-open-custom').addEventListener('click', () => settings_ui_.открытьКастомизацию());
  document.getElementById('hud-open-guide')?.addEventListener('click', () => { (0,guide["показатьГайд"])(); });
  document.getElementById('hud-open-archive').addEventListener('click', async () => {



    try {
      const mod = await __webpack_require__.e(  "render_archive_js").then(__webpack_require__.bind(__webpack_require__, "./render/archive.js"));
      mod.openArchiveDialog();
    } catch (e) {
      console.error('[TavernOS HUD] Архив не открылся:', e);
      alert('Не удалось открыть архив: ' + (e && e.message ? e.message : e));
    }
  });
  document.querySelectorAll('[data-phone-app-key]').forEach(box => {
    box.addEventListener('change', (e) => {
      settings .W0[e.target.dataset.phoneAppKey] = e.target.checked;
      settings_ui_.saveSettings();
    });
  });


  const показатьОтветыИгрока = () => document.querySelectorAll('.hud-user-chat-ctx').forEach(у => { у.hidden = у.classList.contains('is-reply-ctx') ? !ответыИгрока() : settings .W0.userChat === false; });

  document.getElementById('hud-user-chat')?.addEventListener('change', (e) => {
    settings .W0.userChat = e.target.checked;
    показатьОтветыИгрока();
    settings_ui_.saveSettings();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.getElementById('hud-phone-hand')?.addEventListener('change', (e) => {
    settings .W0.phoneHand = e.target.checked;
    settings_ui_.saveSettings();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.querySelectorAll('[data-uc-set]').forEach(box => box.addEventListener('change', (e) => {
    settings .W0[e.target.dataset.ucSet] = e.target.checked;
    settings_ui_.saveSettings();
  }));
  for (const [id, ключ, мин, макс, обычно] of [['hud-user-chat-history', 'userChatHistory', 0, Number.MAX_SAFE_INTEGER, 6], ['hud-user-chat-tokens', 'userChatMaxTokens', 0, Number.MAX_SAFE_INTEGER, 2048]]) {
    document.getElementById(id)?.addEventListener('change', (e) => {
      let v = Math.floor(Number(e.target.value));

      if (e.target.value === '' || !Number.isFinite(v)) v = ключ === 'userChatMaxTokens' ? 0 : обычно;
      v = Math.max(мин, Math.min(макс, v));
      settings .W0[ключ] = v; e.target.value = v; settings_ui_.saveSettings();
    });
  }

  document.getElementById('hud-phone-owner')?.addEventListener('change', (e) => {
    settings .W0.phoneOwner = ['user', 'both'].includes(e.target.value) ? e.target.value : 'char';
    settings_ui_.saveSettings();
    показатьОтветыИгрока();
    const away = document.getElementById('hud-phone-away');
    if (away) {
      const ярлык = away.closest('label');
      if (ярлык) ярлык.hidden = settings .W0.phoneOwner === 'user';
    }

    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
    settings_ui_.телефонЗаметил?.(true);
  });

  document.getElementById('hud-phone-st-link')?.addEventListener('change', (e) => {
    settings .W0.phoneSTLink = !!e.target.checked;
    settings_ui_.saveSettings();
    (0,phone_st_link .eR)();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });

  document.getElementById('hud-phone-st-screen')?.addEventListener('change', (e) => {
    (0,phone_st_link .n$)(!!e.target.checked);
    (0,phone_st_link .eR)();
  });

  document.getElementById('hud-phone-away')?.addEventListener('change', (e) => {
    settings .W0.phoneWhenCharAway = ['present', 'both'].includes(e.target.value) ? e.target.value : 'char';
    settings_ui_.saveSettings();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
    settings_ui_.телефонЗаметил?.(true);
  });


  document.getElementById('hud-phone-float')?.addEventListener('change', (e) => {
    const было = settings .W0.phoneFloat || 'off';
    settings .W0.phoneFloat = ['both', 'only'].includes(e.target.value) ? e.target.value : 'off';
    settings_ui_.saveSettings();
    const опции = document.querySelector('.hud-phone-float-opts');
    if (опции) опции.hidden = settings .W0.phoneFloat === 'off';
    settings_ui_.сверитьТелефон?.();
    if ((было === 'only') !== (settings .W0.phoneFloat === 'only')) settings_ui_.перерисоватьКарточкиЧата();
  });
  document.getElementById('hud-phone-float-reset')?.addEventListener('click', () => {
    settings .W0.phoneFloatPos = null;
    settings_ui_.saveSettings();
    settings_ui_.сверитьТелефон?.();
  });


  const чемРисовать = document.getElementById('hud-photo-drawer');
  if (чемРисовать) {
    const показатьРисовальщика = async () => {
      const строка = document.getElementById('hud-photo-drawer-now'), режим = settings .W0.photoDrawer;
      const [{ готов, текст }, найдены] = await Promise.all([(0,photo_engine .Qg)(), (0,photo_engine .oD)()]);
      if (!строка || режим !== settings .W0.photoDrawer) return;
      строка.textContent = текст;
      строка.hidden = !текст;
      строка.classList.toggle('hud-set-warn', !готов);

      const список = document.getElementById('hud-photo-drawer-found');
      if (список) {
        список.textContent = найдены.length ? (0,i18n .hC)('Расширения для картинок, которые видит HUD') + ':\n' + найдены.map(р => `${р.готов ? '✓' : '○'} ${р.имя} — ${р.готов ? (0,i18n .hC)('настроено') : р.почему}`).join('\n') : '';
        список.hidden = !найдены.length;
      }

      const выбор = (0,photo_engine .Wr)();
      чемРисовать.querySelectorAll('option[value^="ext:"]').forEach(о => { if (о.value !== выбор) о.remove(); });
      for (const р of найдены) {
        let о = [...чемРисовать.options].find(x => x.value === р.режим);
        if (!о && найдены.length > 1) { о = document.createElement('option'); о.value = р.режим; чемРисовать.append(о); }
        if (о) о.textContent = р.имя;
      }
      чемРисовать.value = выбор;
    };
    чемРисовать.addEventListener('change', () => {
      settings .W0.photoDrawer = чемРисовать.value;
      settings .W0.photoDrawer = (0,photo_engine .Wr)();
      settings_ui_.saveSettings();
      void показатьРисовальщика();
      void (0,photo_engine .hc)();
    });
    document.getElementById('hud-photo-outfit')?.addEventListener('change', (e) => { settings .W0.photoOutfit = e.target.checked; settings_ui_.saveSettings(); });
    чемРисовать.closest('details')?.addEventListener('toggle', (e) => { if (e.target.open) void показатьРисовальщика(); });
  }

  const галкаАватарок = document.getElementById('hud-phone-chat-avatars');
  if (галкаАватарок) галкаАватарок.addEventListener('change', (e) => {
    settings .W0.phoneChatAvatars = e.target.checked;
    settings_ui_.saveSettings(); settings_ui_.applyThemeColors(); (0,phone_settings .u$)();
  });
  document.querySelectorAll('[data-phone-ava-key]').forEach(box => {
    box.addEventListener('change', (e) => {
      settings .W0[e.target.dataset.phoneAvaKey] = e.target.checked;
      settings_ui_.saveSettings(); settings_ui_.applyThemeColors(); (0,phone_settings .u$)();
    });
  });
  document.getElementById('hud-lazy-tabs').addEventListener('change', (e) => { settings .W0.lazyTabs = e.target.checked; settings_ui_.saveSettings(); });
  document.getElementById('hud-fix-st-css').addEventListener('change', (e) => { settings .W0.fixStSlowCss = e.target.checked; settings_ui_.saveSettings(); (0,st_css_fix .o)(); });
  document.getElementById('hud-tavern-auto-light').addEventListener('change', (e) => { settings .W0.tavernAutoLight = e.target.checked; settings_ui_.saveSettings(); document.dispatchEvent(new CustomEvent('hud-tavern-check')); });
  document.getElementById('hud-shield-theme-css').addEventListener('change', (e) => { settings .W0.shieldThemeCss = e.target.checked; settings_ui_.saveSettings(); (0,theme_shield .nM)(); });


  document.getElementById('hud-lighten-old').addEventListener('change', (e) => {
    settings .W0.lightenOldCards = e.target.checked;
    settings_ui_.saveSettings();
    const scope = settings_ui_.cachedChatContainer || document;
    if (e.target.checked) settings_ui_.запланироватьОблегчение();
    else { scope.querySelectorAll('.hud-os-card').forEach(card => (0,events .W9)(card)); settings_ui_.собратьОтложенные(); }
  });
  document.getElementById('hud-cards-full').addEventListener('change', (e) => {
    let v = parseInt(e.target.value, 10); if (isNaN(v) || v < 1) v = 1;
    v = Math.min(2000, v);
    settings .W0.cardsBuiltFull = v; e.target.value = v; settings_ui_.saveSettings();

    settings_ui_.собратьОтложенные();
  });
  document.getElementById('hud-card-limit').addEventListener('change', (e) => {
    let v = parseInt(e.target.value, 10); if (isNaN(v) || v < 0) v = 0;
    v = Math.min(2000, v);

    if (v > 0 && v < 5) v = 5;
    settings .W0.hudCardLimit = v; e.target.value = v; settings_ui_.saveSettings(); settings_ui_.enforceCardLimit();
  });
  document.getElementById('hud-lite-mode')?.addEventListener('change', (e) => {
    settings .W0.liteMode = e.target.value;
    settings_ui_.saveSettings();
    settings_ui_.applyThemeColors();
  });
  document.getElementById('hud-no-fx')?.addEventListener('change', (e) => {
    settings .W0.noFx = e.target.value;
    if (settings .W0.noFx === 'auto') (0,no_fx .wY)();
    settings_ui_.saveSettings();
    settings_ui_.applyThemeColors();
    отразитьБезЭффектов();
  });
  document.getElementById('hud-hide-old-cards').addEventListener('change', (e) => {
    settings .W0.hideOldCards = e.target.checked;
    settings_ui_.saveSettings();
    document.documentElement.classList.toggle('hud-hide-old-cards', settings .W0.hideOldCards);
    if (settings .W0.hideOldCards) { settings_ui_.enforceCardLimit(); return; }


    if (!settings_ui_.cachedChatContainer) return;
    settings_ui_.cachedChatContainer.querySelectorAll('.mes[data-hud-evicted="hidden"]').forEach(mes => {
      mes.dataset.hudEvicted = '1';
      if (settings_ui_.наЭкране(mes) && settings_ui_.restoreEvictedCard(mes)) settings_ui_.safeProcessMessage(mes);
    });
  });
  document.getElementById('hud-baby-years')?.addEventListener('change', (e) => { let v = parseInt(e.target.value, 10); if (isNaN(v)) v = 3; v = Math.max(1, Math.min(12, v)); settings .W0.babyGraduateYears = v; e.target.value = v; settings_ui_.saveSettings(); });
  document.getElementById('hud-preg-reveal')?.addEventListener('change', (e) => { settings .W0.pregnancyReveal = e.target.value; settings_ui_.saveSettings(); });

  document.getElementById('hud-conception-pace')?.addEventListener('change', (e) => {
    settings .W0.conceptionPace = ['rare', 'real', 'often'].includes(e.target.value) ? e.target.value : 'real';
    settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.getElementById('hud-conception-mult')?.addEventListener('change', (e) => {
    let v = parseInt(e.target.value, 10);
    if (isNaN(v)) v = 100;
    v = Math.max(10, Math.min(300, v));
    settings .W0.conceptionMult = v; e.target.value = v;
    settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });

  document.getElementById('hud-sti-mode')?.addEventListener('change', (e) => { settings .W0.stiMode = ['basic', 'full'].includes(e.target.value) ? e.target.value : 'off'; settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true }); });
  document.getElementById('hud-sti-chance')?.addEventListener('change', (e) => { settings .W0.stiChance = ['rare', 'often'].includes(e.target.value) ? e.target.value : 'real'; settings_ui_.saveSettings(); });
  document.getElementById('hud-babies-open')?.addEventListener('change', (e) => { settings .W0.babiesOpen = ['births', 'always'].includes(e.target.value) ? e.target.value : 'auto'; settings_ui_.saveSettings(); });
  document.getElementById('hud-baby-facts')?.addEventListener('change', (e) => { settings .W0.babyFactsToModel = e.target.value === 'off' ? 'off' : 'hidden'; settings_ui_.saveSettings(); });
  document.getElementById('hud-memory-max-height').addEventListener('change', (e) => { let v=parseInt(e.target.value,10); if(isNaN(v) || v<=0) v=0; else v=Math.max(200,Math.min(1500,v)); settings .W0.memoryMaxHeight=v; e.target.value=v; settings_ui_.saveSettings(); settings_ui_.applyThemeColors(); });
  document.getElementById('hud-tab-max-height').addEventListener('change', (e) => { let v = parseInt(e.target.value, 10); if (isNaN(v) || v <= 0) v = 0; else v = Math.max(200, Math.min(1500, v)); settings .W0.tabMaxHeight = v; e.target.value = v; settings_ui_.saveSettings(); settings_ui_.applyThemeColors(); });
  for (const [id, ключ] of [['hud-phone-height', 'phoneHeight'], ['hud-phone-height-narrow', 'phoneHeightNarrow']]) {
    document.getElementById(id)?.addEventListener('change', (e) => { let v = parseInt(e.target.value, 10); if (isNaN(v) || v <= 0) v = 0; else v = Math.max(360, Math.min(1200, v)); settings .W0[ключ] = v; e.target.value = v; settings_ui_.saveSettings(); settings_ui_.applyThemeColors(); });
  }


  populateHudLorebookSelect();
  document.getElementById('hud-lorebooks-refresh').addEventListener('click', populateHudLorebookSelect);
  document.getElementById('hud-lorebooks-clear').addEventListener('click', () => {
    const select = document.getElementById('hud-lorebooks');
    if (select) Array.from(select.options).forEach(o => { o.selected = false; });
    settings .W0.hudLorebooks = []; settings_ui_.saveSettings(); updateHudLorebookStatus();
  });
  document.getElementById('hud-lorebooks').addEventListener('change', (e) => {
    settings .W0.hudLorebooks = Array.from(e.target.selectedOptions).map(o => o.value);
    settings_ui_.saveSettings(); updateHudLorebookStatus();
  });

  (0,token_note .T4)();
  const полеЛимита = (id, ключ, мин, макс) => document.getElementById(id)?.addEventListener('change', (e) => {

    let val = Math.floor(Number(e.target.value));
    if (!Number.isFinite(val) || val <= 0) val = 0; else val = Math.max(мин, Math.min(макс, val));
    settings .W0[ключ] = val; e.target.value = val; settings_ui_.saveSettings();
  });
  for (const [id, ключ] of [['hud-max-tokens', 'hudMaxTokens'], ['hud-phone-max-tokens', 'phoneMaxTokens'], ['hud-music-tokens', 'musicMaxTokens'],
    ['hud-ask-tokens', 'assistantMaxTokens'], ['hud-lore-limit', 'loreGenMaxTokens']]) полеЛимита(id, ключ, 1, Number.MAX_SAFE_INTEGER);
  полеЛимита('hud-ask-wait', 'assistantWait', 1, 30);
  полеЛимита('hud-ask-keep-sessions', 'assistantKeepSessions', 1, Number.MAX_SAFE_INTEGER);
  полеЛимита('hud-ask-keep-questions', 'assistantKeepQuestions', 1, Number.MAX_SAFE_INTEGER);
  document.getElementById('hud-retry-double')?.addEventListener('change', (e) => { settings .W0.hudRetryDouble = e.target.checked === true; settings_ui_.saveSettings(); });
  document.getElementById('hud-regen-reasoning')?.addEventListener('change', (e) => { settings .W0.hudRegenReasoning = e.target.value === 'low' ? 'low' : 'same'; settings_ui_.saveSettings(); });
  document.getElementById('hud-regen-timeout').addEventListener('change', (e) => {
    let val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 0) val = 0; if (val > 60) val = 60;
    settings .W0.hudRegenTimeout = val; e.target.value = val; settings_ui_.saveSettings();
  });

  document.getElementById('hud-keep-count').addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (isNaN(val) || val < 0) val = 0; if (val > 10) val = 10;
    settings .W0.hudsToKeep = val; e.target.value = val; settings_ui_.saveSettings();
  });
  document.getElementById('hud-regen-context').addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (isNaN(val) || val < 0) val = 0;
    settings .W0.regenContextMessages = val; e.target.value = val; settings_ui_.saveSettings();
  });



  document.getElementById('hud-show-hints').addEventListener('change', (e) => {
    settings .W0.showHints = e.target.checked;
    settings_ui_.saveSettings();
    const чат = settings_ui_.cachedChatContainer || document.getElementById('chat') || document;
    if (settings .W0.showHints) {
      чат.querySelectorAll('.mes_text').forEach(t => (0,help .r8)(t));


      чат.querySelectorAll('.mes').forEach(m => { if (m.__hudSource && !m.querySelector('.hud-help-mark[data-tab-help]')) {
        const t = m.querySelector('.mes_text');
        if (t) { t.innerHTML = m.__hudSource; settings_ui_.safeProcessMessage(m); }
      } });
    } else {
      чат.querySelectorAll('.mes_text').forEach(t => (0,help .q0)(t));
      чат.querySelectorAll('.hud-help-mark[data-tab-help]').forEach(з => з.remove());
      чат.querySelectorAll('.hud-tab-hint').forEach(п => { п.hidden = true; п.classList.remove('is-open'); });
    }


    settings_ui_.панельЗаметила(null, true);
  });





  wrapper.querySelector('select[data-key="iconSet"]')?.addEventListener('change', () => {
    settings_ui_.перерисоватьКарточкиЧата();
    const чат = settings_ui_.cachedChatContainer || document.getElementById('chat') || document;
    чат.querySelectorAll('.hud-create-btn').forEach(к => {

      const подпись = [...к.childNodes].filter(у => !(у.nodeType === 1 && у.matches('svg'))).map(у => у.textContent).join('').replace(/^\s*➕\s*/u, '').trim();
      к.innerHTML = (0,topbar_icons .ts)('создать') + ' ' + (0,utils .ZD)(подпись);
    });
  });

  document.getElementById('hud-phone-card-width')?.addEventListener('change', (e) => { settings .W0.phoneCardWidth = e.target.value === 'text' ? 'text' : 'full'; settings_ui_.saveSettings(); settings_ui_.applyThemeColors(); });
  wrapper.querySelector('select[data-key="petPortrait"]')?.addEventListener('change', () => settings_ui_.перерисоватьКарточкиЧата());



  document.getElementById('hud-sidebar').addEventListener('change', (e) => {
    const было = settings .W0.hudSidebar || 'off';
    settings .W0.hudSidebar = e.target.value;

    if (было === 'off' && settings .W0.hudSidebar !== 'off') settings .W0.hudSideOpen = true;
    settings_ui_.saveSettings();
    const опции = document.querySelector('.hud-side-opts');
    if (опции) опции.hidden = settings .W0.hudSidebar === 'off';
    settings_ui_.сверитьПанель();
    if ((было === 'side') !== (settings .W0.hudSidebar === 'side')) settings_ui_.перерисоватьКарточкиЧата();
  });
  document.getElementById('hud-side-fit').addEventListener('change', (e) => { settings .W0.hudSideFit = e.target.value; settings_ui_.saveSettings(); settings_ui_.сверитьПанель(); });
  document.getElementById('hud-side-edge').addEventListener('change', (e) => { settings .W0.hudSideEdge = e.target.value; settings_ui_.saveSettings(); settings_ui_.сверитьПанель(); });
  document.getElementById('hud-summary-cards').addEventListener('change', (e) => {
    settings .W0.summaryCards = e.target.checked;
    settings_ui_.saveSettings();
    const чат = settings_ui_.cachedChatContainer || document.getElementById('chat') || document;
    if (settings .W0.summaryCards) чат.querySelectorAll('.mes').forEach(m => (0,summary_card .mK)(m));
    else (0,summary_card .fk)(чат);
  });
  document.getElementById('hud-carry-over').addEventListener('change', (e) => {
    settings .W0.carryOver = e.target.checked;
    settings_ui_.saveSettings();
    settings_ui_.processAllMessages();
  });
  const числоваяНастройка = (id, ключ, мин, макс) => {
    document.getElementById(id).addEventListener('change', (e) => {
      let v = parseInt(e.target.value, 10);
      if (isNaN(v) || v < мин) v = мин; if (v > макс) v = макс;
      settings .W0[ключ] = v; e.target.value = v; settings_ui_.saveSettings();
      settings_ui_.processAllMessages();
    });
  };

  for (const [id, ключ] of [['hud-first-pain', 'firstTimePainDuring'], ['hud-first-pain-after', 'firstTimePainAfter'], ['hud-first-blood', 'firstTimeBlood']]) {
    const поле = document.getElementById(id);
    if (поле) поле.addEventListener('change', (e) => {
      let v = parseInt(e.target.value, 10);
      if (isNaN(v)) v = ключ === 'firstTimePainDuring' ? 70 : ключ === 'firstTimeBlood' ? 40 : 50;
      v = Math.max(0, Math.min(100, v));
      settings .W0[ключ] = v; e.target.value = v; settings_ui_.saveSettings();
    });
  }
  числоваяНастройка('hud-carry-turns', 'carryTurns', 0, 200);
  числоваяНастройка('hud-carry-items', 'carryMaxItems', 1, 200);
  числоваяНастройка('hud-carry-msgs', 'carryMaxMessages', 1, 500);

  {
    const поля = ['hud-phone-turns', 'hud-casket-turns'].map(id => document.getElementById(id)).filter(Boolean);
    const показать = () => {
      for (const п of поля) { п.placeholder = String((0,phone_depth .XY)()); п.value = (0,phone_depth .hk)() ? String((0,phone_depth .ul)()) : ''; }
      for (const с of wrapper.querySelectorAll('.hud-phone-turns-now')) { const т = подсказкаГлубины(); if (с.textContent !== т) с.textContent = т; }
    };
    показать();
    for (const поле of поля) поле.addEventListener('change', () => {
      const v = parseInt(поле.value, 10);
      settings .W0.phoneTurns = Number.isFinite(v) ? Math.max(0, v) : null;
      показать();
      settings_ui_.saveSettings();
      settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
      void (0,carryover .Y2)(window.SillyTavern?.getContext?.()?.chat);
    });
    for (const id of ['hud-carry-turns', 'hud-carry-over']) document.getElementById(id)?.addEventListener('change', показать);

    wrapper.addEventListener('toggle', показать, true);
  }
  document.getElementById('hud-virtualize').addEventListener('change', (e) => {
    settings .W0.virtualizeCards = e.target.checked;
    settings_ui_.saveSettings();


    if (!e.target.checked && settings_ui_.cachedChatContainer) {
      settings_ui_.cachedChatContainer.querySelectorAll('.mes[data-hud-evicted]').forEach(mes => {
        if (settings_ui_.restoreEvictedCard(mes)) settings_ui_.safeProcessMessage(mes);
      });
    }
  });
  for (const key of ["loreFirst","loreHidden","loreChar","loreUser"]) {
    document.getElementById('hud-' + key).addEventListener('change', e => {
      settings .W0[key] = e.target.checked;
      settings_ui_.saveSettings();
    });
  }

  document.getElementById('hud-lore-context').addEventListener('change', (e) => {
    let val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 0) val = 0;
    settings .W0.loreContextMessages = val; e.target.value = val; settings_ui_.saveSettings();
  });

  populateRegenProfileSelect();
  document.getElementById('hud-regen-profile-refresh').addEventListener('click', populateRegenProfileSelect);
  document.querySelector('[data-qs-profile-refresh]')?.addEventListener('click', populateRegenProfileSelect);

  for (const id of СПИСКИ_ПРОФИЛЯ_HUD) document.getElementById(id)?.addEventListener('change', (e) => {
    settings .W0.regenProfileId = e.target.value || '';
    for (const другой of СПИСКИ_ПРОФИЛЯ_HUD) { const с = document.getElementById(другой); if (с && с !== e.target) с.value = settings .W0.regenProfileId; }
    settings_ui_.saveSettings();
  });


  заполнитьПрофильМузыки();
  document.getElementById('hud-music-profile-refresh')?.addEventListener('click', заполнитьПрофильМузыки);
  следитьЗаПрофилями();
  [['hud-music-card', 'musicIncludeCard'], ['hud-music-persona', 'musicIncludePersona'], ['hud-music-lore-all', 'musicLoreAll'], ['hud-music-search-ne', 'musicSearchNetease'], ['hud-music-search-qq', 'musicSearchQQ']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('change', (e) => { settings .W0[ключ] = e.target.checked; settings_ui_.saveSettings(); });
  });
  document.getElementById('hud-music-messages').addEventListener('change', (e) => {
    let v = parseInt(e.target.value, 10);
    if (!Number.isFinite(v) || v < 0) v = 0;
    settings .W0.musicContextMessages = v; e.target.value = v; settings_ui_.saveSettings();
  });
  document.getElementById('hud-music-lorebooks').addEventListener('change', (e) => {
    settings .W0.musicLorebooks = Array.from(e.target.selectedOptions).map(o => o.value);
    settings_ui_.saveSettings(); статусЛорбуковМузыки();
  });
  document.getElementById('hud-music-refresh').addEventListener('click', () => { заполнитьПрофильМузыки(); заполнитьЛорбукиМузыки(); });
  заполнитьЛорбукиМузыки();
  const промптМузыки = document.getElementById('hud-music-prompt');

  промптМузыки.addEventListener('change', () => {
    settings .W0.musicPrompt = промптМузыки.value.trim() === music .vh.trim() ? '' : промптМузыки.value;
    settings_ui_.saveSettings();
  });
  document.getElementById('hud-music-prompt-reset').addEventListener('click', async () => {
    if (settings .W0.musicPrompt && !await (0,confirm_erase["уверены"])({ текст: 'Ваш текст промпта (инструкции модели) заменится встроенным.', кнопка: 'Вернуть встроенный' })) return;
    промптМузыки.value = music .vh; settings .W0.musicPrompt = ''; settings_ui_.saveSettings();
  });
  [['hud-music-enable', 'enableMusic'], ['hud-music-auto', 'musicAuto'], ['hud-music-verify', 'musicVerify'], ['hud-music-line', 'musicSceneLine'], ['hud-music-player', 'musicPlayer']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('change', (e) => {
      settings .W0[ключ] = e.target.checked; settings_ui_.saveSettings();
      Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./render/music.js")).then(м => { м.обновитьСтрокуСцены(); if ((ключ === 'enableMusic' || ключ === 'musicPlayer') && !e.target.checked) м.остановитьИгру(); if (ключ === 'enableMusic' || ключ === 'musicPlayer') м.обновитьВсеПолосы(); }).catch(() => {});
    });
  });
  document.getElementById('hud-music-profile').addEventListener('change', (e) => { settings .W0.musicProfileId = e.target.value || ''; settings_ui_.saveSettings(); });
  document.getElementById('hud-music-timeout').addEventListener('change', (e) => {
    let v = parseInt(e.target.value, 10);
    if (!Number.isFinite(v) || v < 0) v = 0; if (v > 3600) v = 3600;
    settings .W0.musicTimeout = v; e.target.value = v; settings_ui_.saveSettings();
  });

  const вкусМузыки = () => {
    const n = document.getElementById('hud-music-taste-n');
    if (n) n.textContent = 'нравится ' + (settings .W0.musicLiked || []).length + ' · не предлагать ' + (settings .W0.musicBanned || []).length;
  };
  вкусМузыки();
  document.getElementById('hud-music-lang').addEventListener('change', (e) => {
    settings .W0.musicLang = e.target.value; settings_ui_.saveSettings();
    document.getElementById('hud-music-lang-custom-row').hidden = e.target.value !== 'custom';
  });

  document.getElementById('hud-cast-mode')?.addEventListener('change', (e) => {
    settings .W0.castMode = e.target.value === 'main' ? 'main' : 'all';
    const ряд = document.getElementById('hud-cast-extra-row'); if (ряд) ряд.hidden = settings .W0.castMode !== 'main';
    settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.getElementById('hud-cast-extra')?.addEventListener('change', (e) => {
    settings .W0.castExtra = e.target.value.replace(/\s+/g, ' ').trim(); e.target.value = settings .W0.castExtra;
    settings_ui_.saveSettings(); settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  document.getElementById('hud-music-lang-custom').addEventListener('change', (e) => { settings .W0.musicLangCustom = e.target.value.trim(); settings_ui_.saveSettings(); });
  document.getElementById('hud-music-meme').addEventListener('change', (e) => { settings .W0.musicMeme = e.target.value; settings_ui_.saveSettings(); });
  [['hud-music-radio', 'musicRadio'], ['hud-music-float', 'musicFloat'], ['hud-music-free', 'musicFree'], ['hud-music-free-after', 'musicFreeAfter'],
    ['hud-music-free-fonau', 'musicFreeFonau'], ['hud-music-free-audius', 'musicFreeAudius'], ['hud-music-free-incompetech', 'musicFreeIncompetech'], ['hud-music-free-commons', 'musicFreeCommons']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('change', (e) => {
      settings .W0[ключ] = e.target.checked; settings_ui_.saveSettings();
      Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./render/music.js")).then(м => { if (ключ.startsWith('musicFree')) м.сброситьФон(); м.обновитьВсеПолосы(); м.обновитьЗначок(); }).catch(() => {});
    });
  });
  [['hud-music-liked-clear', 'musicLiked'], ['hud-music-banned-clear', 'musicBanned']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('click', async () => {
      if ((settings .W0[ключ] || []).length && !await (0,confirm_erase["уверены"])({ текст: ключ === 'musicLiked' ? 'Весь список понравившихся треков очистится.' : 'Весь список запрещённых треков очистится.', кнопка: 'Очистить' })) return;
      settings .W0[ключ] = []; settings_ui_.saveSettings(); вкусМузыки();
      Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./render/music.js")).then(м => м.обновитьВсеПолосы()).catch(() => {});
    });
  });
  [['hud-music-medieval', 'musicMedieval'], ['hud-music-style', 'musicStyle'], ['hud-music-source', 'musicSource']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('change', (e) => {
      settings .W0[ключ] = e.target.value; settings_ui_.saveSettings();
      if (ключ === 'musicStyle' || ключ === 'musicSource') Promise.resolve( ).then(__webpack_require__.bind(__webpack_require__, "./render/music.js")).then(м => м.обновитьВсеПолосы()).catch(() => {});
    });
  });


  populateAssistantSelects();
  document.getElementById('hud-ask-refresh').addEventListener('click', populateAssistantSelects);
  [['hud-ask-hidden', 'assistantSeeHidden'], ['hud-ask-swipes', 'assistantSeeSwipes'], ['hud-ask-hud', 'assistantIncludeHud'], ['hud-ask-request', 'assistantRequest'], ['hud-ask-note', 'assistantIncludeNote'], ['hud-ask-card', 'assistantIncludeCard'],
   ['hud-ask-persona', 'assistantIncludePersona'], ['hud-ask-lore-keys', 'assistantLoreKeys'], ['hud-ask-lore-active', 'assistantLoreActive'], ['hud-ask-memory', 'assistantMemoryOn'], ['hud-ask-stream', 'assistantStream']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('change', (e) => { settings .W0[ключ] = e.target.checked; settings_ui_.saveSettings(); });
  });
  [['hud-ask-read-old', 'assistantReadOld'], ['hud-ask-edit-hud', 'assistantEditHud'], ['hud-ask-edit-messages', 'assistantEditMessages'], ['hud-ask-settings', 'assistantSettings'], ['hud-ask-lore', 'assistantLore'], ['hud-ask-lore-fine', 'assistantLoreFine'], ['hud-ask-memory-write', 'assistantMemoryWrite']].forEach(([id, ключ]) => {
    document.getElementById(id).addEventListener('change', (e) => { settings .W0[ключ] = e.target.value; settings_ui_.saveSettings(); });
  });
  document.getElementById('hud-ask-huds').addEventListener('change', (e) => {
    const n = Math.max(0, Math.min(99999, Math.floor(Number(e.target.value)) || 0));
    settings .W0.assistantHuds = n || 'main'; e.target.value = n; settings_ui_.saveSettings();
  });
  document.getElementById('hud-assistant-float').addEventListener('change', (e) => {
    settings .W0.assistantFloat = e.target.value; settings_ui_.saveSettings();
    settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
  });
  [['hud-ask-messages', 'assistantContextMessages', 0, 99999]].forEach(([id, ключ, мин, макс]) => {
    document.getElementById(id).addEventListener('change', (e) => {
      let v = Math.floor(Number(e.target.value));
      if (!Number.isFinite(v) || v < мин) v = мин; if (v > макс) v = макс;
      settings .W0[ключ] = v; e.target.value = v; settings_ui_.saveSettings();
    });
  });
  document.getElementById('hud-ask-lorebooks').addEventListener('change', (e) => {
    settings .W0.assistantLorebooks = Array.from(e.target.selectedOptions).map(o => o.value);
    settings_ui_.saveSettings(); статусЛорбуковАссистента();
  });
  document.getElementById('hud-ask-profile').addEventListener('change', (e) => { settings .W0.assistantProfileId = e.target.value || ''; settings_ui_.saveSettings(); });
  document.getElementById('hud-ask-prompt').replaceChildren((0,assistant_prompt_edit .UL)({ id: 'hud-ask-system', открыт: true, сохранить: () => settings_ui_.saveSettings() }));
}

async function populateHudLorebookSelect() {
  const select = document.getElementById('hud-lorebooks');
  const status = document.getElementById('hud-lorebooks-status');
  if (!select) return;
  const previous = new Set(Array.isArray(settings .W0.hudLorebooks) ? settings .W0.hudLorebooks : []);
  if (status) status.textContent = 'Загрузка...';
  const names = await settings_ui_.getAvailableHudLorebooks();
  select.innerHTML = '';
  names.forEach(name => {
    const option = document.createElement('option');
    option.value = name; option.textContent = name; option.selected = previous.has(name);
    select.appendChild(option);
  });
  settings .W0.hudLorebooks = names.filter(name => previous.has(name));
  settings_ui_.saveSettings(); updateHudLorebookStatus();
}

function updateHudLorebookStatus() {
  const status = document.getElementById('hud-lorebooks-status');
  if (!status) return;
  const count = Array.isArray(settings .W0.hudLorebooks) ? settings .W0.hudLorebooks.length : 0;
  status.textContent = count ? `Выбрано: ${count}` : 'Ничего не выбрано';
}


async function populateAssistantSelects() {
  заполнитьПрофильМузыки();
  const профиль = document.getElementById('hud-ask-profile');
  if (профиль) {
    const профили = settings_ui_.списокПрофилей();
    const было = settings .W0.assistantProfileId || '';
    профиль.innerHTML = '<option value="">Модель чата (текущее подключение)</option>';
    профили.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name || p.id; профиль.appendChild(o); });

    if (было && !профили.some(p => p.id === было)) профиль.add(new Option((0,i18n .hC)('Профиль недоступен — выберите другой'), было));
    профиль.value = было;
  }
  const книги = document.getElementById('hud-ask-lorebooks');
  if (книги) {
    const было = new Set(Array.isArray(settings .W0.assistantLorebooks) ? settings .W0.assistantLorebooks : []);
    const имена = await settings_ui_.getAvailableHudLorebooks();
    книги.innerHTML = '';
    имена.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = n; o.selected = было.has(n); книги.appendChild(o); });
    settings .W0.assistantLorebooks = имена.filter(n => было.has(n));
    settings_ui_.saveSettings();
    статусЛорбуковАссистента();
  }
}


async function заполнитьЛорбукиМузыки() {
  const книги = document.getElementById('hud-music-lorebooks');
  if (!книги) return;
  const было = new Set(Array.isArray(settings .W0.musicLorebooks) ? settings .W0.musicLorebooks : []);
  let имена = [];
  try { имена = await settings_ui_.getAvailableHudLorebooks(); } catch (_) { имена = []; }
  книги.innerHTML = '';
  имена.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = n; o.selected = было.has(n); книги.appendChild(o); });

  if (имена.length) {
    const стало = имена.filter(n => было.has(n));
    if (стало.length !== было.size) { settings .W0.musicLorebooks = стало; settings_ui_.saveSettings(); }
  }
  статусЛорбуковМузыки();
}
function статусЛорбуковМузыки() {
  const метка = document.getElementById('hud-music-lorebooks-status');
  if (!метка) return;
  const n = Array.isArray(settings .W0.musicLorebooks) ? settings .W0.musicLorebooks.length : 0;
  метка.textContent = n ? `Выбрано: ${n}` : 'Не выбрано';
}



let следимЗаПрофилями = false;
function следитьЗаПрофилями() {
  const ctx = settings_ui_.getStContextSafe();
  const es = ctx && ctx.eventSource, et = ctx && ctx.event_types;
  if (следимЗаПрофилями || !es || !et) return;
  следимЗаПрофилями = true;
  const обновить = () => { populateRegenProfileSelect(); populateAssistantSelects(); };
  for (const имя of ['CONNECTION_PROFILE_LOADED', 'CONNECTION_PROFILE_CREATED', 'CONNECTION_PROFILE_UPDATED', 'CONNECTION_PROFILE_DELETED']) if (et[имя]) es.on(et[имя], обновить);
}


function заполнитьПрофильМузыки() {
  const профиль = document.getElementById('hud-music-profile');
  if (!профиль) return;
  const профили = settings_ui_.списокПрофилей();
  const было = settings .W0.musicProfileId || '';
  профиль.innerHTML = '<option value="">Модель чата (текущее подключение)</option>';
  профили.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name || p.id; профиль.appendChild(o); });
  if (было && !профили.some(p => p.id === было)) профиль.add(new Option((0,i18n .hC)('Профиль недоступен — выберите другой'), было));
  профиль.value = было;
}

function статусЛорбуковАссистента() {
  const метка = document.getElementById('hud-ask-lorebooks-status');
  if (!метка) return;
  const n = Array.isArray(settings .W0.assistantLorebooks) ? settings .W0.assistantLorebooks.length : 0;
  метка.textContent = n ? `Выбрано: ${n}` : 'Не выбрано';
}

const СПИСКИ_ПРОФИЛЯ_HUD = ['hud-regen-profile', 'hud-qs-profile'];
function populateRegenProfileSelect() {
  const списки = СПИСКИ_ПРОФИЛЯ_HUD.map(id => document.getElementById(id)).filter(Boolean);
  if (!списки.length) return;
  let stContext = null;
  if (typeof window.SillyTavern !== 'undefined' && typeof window.SillyTavern.getContext === 'function') {
    stContext = window.SillyTavern.getContext();
  } else if (typeof getContext === 'function') {
    stContext = getContext();
  } else if (typeof window.getContext === 'function') {
    stContext = window.getContext();
  }
  const profiles = stContext && stContext.extensionSettings && stContext.extensionSettings.connectionManager
    ? (stContext.extensionSettings.connectionManager.profiles || [])
    : [];

  const prevValue = settings .W0.regenProfileId || '';
  const value = String(prevValue);
  for (const select of списки) {
    const вСтарте = select.id === 'hud-qs-profile';
    select.innerHTML = `<option value="">${вСтарте ? 'Та же, что пишет историю' : 'Основной (текущий активный)'}</option>`;
    profiles.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name || p.id;
      select.appendChild(opt);
    });
    if (value && !profiles.some(p => String(p.id) === value)) select.add(new Option((0,i18n .hC)('Профиль недоступен — выберите другой'), value));
    select.value = value;

    if (вСтарте) select.disabled = !profiles.length;
    else if (!profiles.length) {
      const opt = document.createElement('option');
      opt.value = ''; opt.disabled = true;
      opt.textContent = '(Connection Manager не найден или профилей нет)';
      select.appendChild(opt);
    }
  }
  (0,settings_easy .Hz)();
}



function пунктыЗППП() {
  const режим = settings .W0.stiMode === 'basic' || settings .W0.stiMode === 'full' ? settings .W0.stiMode : 'off';
  const частота = settings .W0.stiChance === 'rare' || settings .W0.stiChance === 'often' ? settings .W0.stiChance : 'real';
  const вариант = (знач, текст, выбрано) => `<option value="${знач}"${знач === выбрано ? ' selected' : ''}>${текст}</option>`;
  return `<label class="hud-set-check" title="Заразиться можно от близости без презерватива. Решает скрытый кубик HUD, модель узнаёт итог, когда приходят признаки или когда вы сдали анализ в карточке. «Средний» — новая пара рискует один раз, а уже известная болезнь (её нашёл анализ или пошли признаки) передаётся партнёру с каждой близостью. «Полный» — у каждого скрытый статус носителя, инфекция идёт дальше по цепочке, анализ показывает, кто от кого, есть хронические болезни и осложнения без лечения"><span>🦠 ЗППП</span>
            <select id="hud-sti-mode" class="hud-theme-select-input">${вариант('off', 'Выключено', режим)}${вариант('basic', 'Средний: новый партнёр и известные болезни', режим)}${вариант('full', 'Полный: носители, цепочка, хронические', режим)}</select></label>
          <label class="hud-set-check" title="Как часто инфекция встречается: у новой пары («Средний») или среди людей («Полный»)"><span>🎲 Как часто ЗППП</span>
            <select id="hud-sti-chance" class="hud-theme-select-input">${вариант('rare', 'Редко', частота)}${вариант('real', 'Как в жизни', частота)}${вариант('often', 'Часто', частота)}</select></label>`;
}



function актуальныйПортрет(набор, игрок) {
  const сейчас = (0,settings .Tz)();
  if (набор === сейчас) return true;
  if (!набор.наборы || набор.персона !== сейчас.персона) return false;
  const id = игрок ? набор.персона : набор.ключ;
  return набор.наборы[id] === сейчас.наборы[id];
}

async function сменитьПортрет(имя, игрок, src, главный = false) {
  const набор = (0,settings .Tz)();
  const current = (0,avatars .x_)(имя, игрок);
  const result = await выбратьАватарку(имя, current.img || src, current, { url: (0,avatars .r4)(имя, игрок, главный), игрок });
  if (!result || !актуальныйПортрет(набор, игрок)) return;
  const { img } = result;
  (0,avatars .hg)(имя, игрок, img, result.names);
  if (img.startsWith('data:')) document.dispatchEvent(new Event('hud-avatar-retry'));
  settings_ui_.saveSettings();
  document.getElementById('hud-ava-list')?.dispatchEvent(new Event('hud-avatars-changed'));
  (0,avatars .D7)();
  settings_ui_.перерисоватьКарточкиЧата({ сохранитьВид: true });
}




  }

};
