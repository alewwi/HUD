/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "settings-history_js";
export const __webpack_esm_ids__ = ["settings-history_js"];
export const __webpack_esm_modules__ = {

  "./chat-copy.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    Fg: () => (  копииЧатов),
    HD: () => (  сохранитьЧат),
    RZ: () => (  прочитатьФайл),
    aU: () => (  ключЧата),
    k6: () => (  записатьФайл)
  });









const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const список = (v) => (Array.isArray(v) ? v : []);
const безХвоста = (s) => String(s || '').replace(/\.jsonl$/, '');


function ключЧата(ctx) {
  let id = '';
  try { id = String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { id = ''; }
  return id ? `${ctx.groupId || ctx.characters?.[ctx.characterId]?.avatar || ''}|${id}` : '';
}

function имяКопии(приставка, к) {
  let а = 5381, б = 52711;
  for (let i = 0; i < к.length; i++) { const c = к.charCodeAt(i); а = (Math.imul(а, 33) ^ c) >>> 0; б = (Math.imul(б, 31) + c) >>> 0; }
  return `${приставка}-${а.toString(36)}-${б.toString(36)}.json`;
}

const путь = (имя) => '/user/files/' + имя;
const запрос = (ctx, адрес, тело) => fetch(адрес, { method: 'POST', headers: ctx.getRequestHeaders(), body: JSON.stringify(тело) });


async function какиеЕсть(ctx, имена) {
  const о = await запрос(ctx, '/api/files/verify', { urls: имена.map(путь) });
  if (!о.ok) throw new Error('verify ' + о.status);
  const есть = await о.json();
  return имена.filter(и => есть[путь(и)]);
}

async function прочитатьФайл(ctx, имя) {
  if (!(await какиеЕсть(ctx, [имя])).length) return null;
  const о = await fetch(путь(имя), { cache: 'no-store' });
  if (!о.ok) throw new Error('read ' + о.status);
  try { const д = JSON.parse(await о.text()); return объект(д) ? д : null; } catch (_) { return null; }
}
async function записатьФайл(ctx, имя, данные) {
  const байты = new TextEncoder().encode(JSON.stringify(данные));
  const куски = [];
  for (let i = 0; i < байты.length; i += 0x8000) куски.push(String.fromCharCode.apply(null, байты.subarray(i, i + 0x8000)));
  const о = await запрос(ctx, '/api/files/upload', { name: имя, data: btoa(куски.join('')) });
  if (!о.ok) throw new Error('upload ' + о.status);
}







function копииЧатов({ приставка, контекст, ждёт, забыть, сложить }) {
  const очередь = new Map();
  const ушли = new Set();
  const убраны = new Set();
  const файл = (к) => имяКопии(приставка, к);

  async function прочитать(к) {
    const д = await прочитатьФайл(контекст(), файл(к));
    return д && д.чат === к && объект(д.п) ? д.п : null;
  }
  const положить = (к, п) => записатьФайл(контекст(), файл(к), { v: 1, чат: к, когда: Date.now(), п });
  const стереть = (к) => запрос(контекст(), '/api/files/delete', { path: путь(файл(к)).slice(1) });
  function поОчереди(к, дело) {
    const обещание = (очередь.get(к) || Promise.resolve()).catch(() => {}).then(дело);
    очередь.set(к, обещание);
    const снять = () => { if (очередь.get(к) === обещание) очередь.delete(к); };
    обещание.then(снять, снять);
    return обещание;
  }


  async function чатУдалён(имя, группа) {
    const ctx = контекст(), чат = безХвоста(имя);
    if (!чат) return;
    const владельцы = группа ? [ctx.groupId, ...список(ctx.groups).map(г => г?.id)] : [ctx.characters?.[ctx.characterId]?.avatar, ...список(ctx.characters).map(п => п?.avatar)];
    const ключи = [...new Set(владельцы.filter(Boolean))].map(в => `${в}|${чат}`).filter(к => к !== ключЧата(ctx));
    if (!ключи.length) return;
    const есть = new Set(await какиеЕсть(ctx, ключи.map(файл)));
    for (const к of ключи) {
      if (!есть.has(файл(к)) && !ждёт(к)) continue;

      if (!группа && (await чатыПерсонажа(к.slice(0, к.length - чат.length - 1))).includes(чат)) continue;
      if (к === ключЧата(контекст())) continue;
      ушли.add(к); забыть(к);
      await поОчереди(к, () => (ушли.has(к) ? стереть(к) : null));
    }
  }

  async function чатыПерсонажа(аватар) {
    const о = await запрос(контекст(), '/api/characters/chats', { avatar_url: аватар, simple: true });
    if (!о.ok) throw new Error('chats ' + о.status);
    return Object.values(await о.json()).map(ч => безХвоста(ч?.file_name)).filter(Boolean);
  }
  async function чатПереименован({ avatarId, groupId, oldFileName, newFileName } = {}) {
    const владелец = groupId || avatarId;
    if (владелец) await переехать(`${владелец}|${безХвоста(oldFileName)}`, `${владелец}|${безХвоста(newFileName)}`);
  }

  async function персонажПереименован(был, стал) {
    if (!был || !стал || был === стал) return;
    const чаты = await чатыПерсонажа(стал);
    if (!чаты.length) return;
    const есть = new Set(await какиеЕсть(контекст(), чаты.map(ч => файл(`${был}|${ч}`))));
    for (const ч of чаты) if (есть.has(файл(`${был}|${ч}`))) await переехать(`${был}|${ч}`, `${стал}|${ч}`);
  }
  async function переехать(из, в) {
    if (из === в) return;
    const старая = await прочитать(из);
    if (!старая) return;
    await поОчереди(в, async () => положить(в, сложить(await прочитать(в), старая)));
    ушли.add(из);
    await стереть(из);
  }


  function следить(открыт) {
    const ctx = контекст(), et = ctx?.eventTypes || ctx?.event_types || {};
    const тихо = (f) => (...а) => { Promise.resolve().then(() => f(...а)).catch(e => console.debug('[TavernOS HUD] запасная копия', приставка, e)); };
    const на = (имя, f) => { try { if (et[имя]) ctx.eventSource.on(et[имя], тихо(f)); } catch (_) {   } };
    на('CHAT_CHANGED', открыт);
    на('CHAT_DELETED', (имя) => чатУдалён(имя, false));
    на('GROUP_CHAT_DELETED', (имя) => чатУдалён(имя, true));
    на('CHAT_RENAMED', чатПереименован);
    на('CHARACTER_RENAMED', персонажПереименован);
    тихо(открыт)();
  }

  async function убрать() {
    const к = ключЧата(контекст());
    if (!к) return;
    убраны.add(к); забыть(к);
    await поОчереди(к, async () => { if ((await какиеЕсть(контекст(), [файл(к)])).length) await стереть(к); });
  }
  return { прочитать, положить, поОчереди, следить, убрать, ушёл: (к) => ушли.has(к) || убраны.has(к), вернулся: (к) => ушли.delete(к) };
}


function сохранитьЧат(к, контекст, идётОтвет) {
  const ctx = контекст();
  if (ключЧата(ctx) !== к) return;
  if (идётОтвет()) { setTimeout(() => сохранитьЧат(к, контекст, идётОтвет), 3000); return; }
  try { (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx); } catch (_) {   }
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




  }

};
