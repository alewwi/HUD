/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "hud-backup_js";
export const __webpack_esm_ids__ = ["hud-backup_js"];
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




  }

};
