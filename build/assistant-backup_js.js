/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "assistant-backup_js";
export const __webpack_esm_ids__ = ["assistant-backup_js"];
export const __webpack_esm_modules__ = {

  "./assistant-backup.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    Pt: () => (  ключ),
    hr: () => (  убрать),
    l9: () => (  сверить),
    mT: () => (  запомнить),
    "подключить": () => (  подключить)
  });

  var имяКопии;
  var _assistant_log_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./assistant-log.js");
  var _chat_copy_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./chat-copy.js");















const ПОЗЖЕ_МС = 600, СНОВА_МС = 15000, ПОПЫТОК = 5, УДАЛЁННЫХ = 3000;
const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const список = (v) => (Array.isArray(v) ? v : []);
const клон = (v) => JSON.parse(JSON.stringify(v));

const ключ = _chat_copy_js__WEBPACK_IMPORTED_MODULE_1__  .aU;
const файлКопии = (к) => имяКопии('hud-as-save', к);



const свежесть = (с) => Math.max(Number(с?.когда) || 0, ...список(с?.разговор).map(з => Number(з?.когда) || 0));
const годные = (п) => список(п?.сессии).filter(с => объект(с) && с.id);
const снимок = (п) => new Map(годные(п).map(с => [с.id, JSON.stringify(с)]));






function дополнить(п, копия, чьяПравка = () => false) {
  if (!объект(п) || !объект(копия)) return [];
  if (!Array.isArray(п.сессии)) п.сессии = [];
  const здесь = new Map(годные(п).map(с => [с.id, с]));

  const удалены = [...new Set([...список(копия.удалены), ...список(п.удалены)])].filter(id => !здесь.has(id)).slice(-УДАЛЁННЫХ);
  if (удалены.length) п.удалены = удалены; else delete п.удалены;
  const вернулись = [];
  for (const с of годные(копия)) {
    const своя = здесь.get(с.id);
    if (!своя) {
      if (удалены.includes(с.id)) continue;
      п.сессии.push(клон(с));
      вернулись.push(с.id);
    } else if (!чьяПравка(с.id) && свежесть(с) > свежесть(своя)) {

      for (const х of Object.keys(своя)) delete своя[х];
      Object.assign(своя, клон(с));
      вернулись.push(с.id);
    }
  }
  if (!список(п.журнал).length && список(копия.журнал).length) п.журнал = клон(копия.журнал);
  const файлы = список(п.файлы), есть = new Set(файлы.map(ф => ф?.url));
  const ещё = вернулись.length ? список(копия.файлы).filter(ф => ф?.url && !есть.has(ф.url)) : [];
  if (ещё.length) п.файлы = [...файлы, ...клон(ещё)];
  return вернулись;
}



let с = null;
const знали = new Map();
const ждут = new Map();
let хранилище = null;


async function записатьКопию(к, п) {
  if (хранилище.ушёл(к)) return;
  const копия = await хранилище.прочитать(к), новая = клон(п), было = знали.get(к);
  if (!копия && !годные(новая).length) return;
  const сейчас = снимок(новая);
  дополнить(новая, копия, (id) => !!было && сейчас.get(id) !== было.get(id));
  if (хранилище.ушёл(к)) return;
  if (JSON.stringify(новая) !== JSON.stringify(копия)) await хранилище.положить(к, новая);
  знали.set(к, сейчас);
}

function запомнить(к, п, через = ПОЗЖЕ_МС, попытка = 1) {
  if (!с || !к || !объект(п)) return;
  clearTimeout(ждут.get(к)?.таймер);
  const з = { п };
  з.таймер = setTimeout(() => {
    ждут.delete(к);
    хранилище.поОчереди(к, () => записатьКопию(к, п)).catch(e => {
      console.debug('[TavernOS HUD] копия разговоров ассистента', e);

      if (попытка < ПОПЫТОК && !ждут.has(к) && !хранилище.ушёл(к)) запомнить(к, п, СНОВА_МС * попытка, попытка + 1);
    });
  }, через);
  ждут.set(к, з);
}


async function сверить() {
  const ctx = с?.контекст(), к = ключ(ctx);
  if (!к || !ctx.chat?.length || !с.включён()) return 0;
  хранилище.вернулся(к);
  return хранилище.поОчереди(к, async () => {

    const правка = ждут.get(к);
    if (правка) { await записатьКопию(к, правка.п); if (ждут.get(к) === правка) { clearTimeout(правка.таймер); ждут.delete(к); } }
    const копия = await хранилище.прочитать(к);

    const сейчас = с.контекст(), мета = сейчас?.chatMetadata;
    if (ключ(сейчас) !== к || !сейчас.chat?.length || !объект(мета)) return 0;
    let п = мета[_assistant_log_js__WEBPACK_IMPORTED_MODULE_0__  .ph], вернулись = [];
    if (копия) {
      const своя = объект(п) ? п : { v: 2, сессии: [], активная: '', журнал: [] };
      вернулись = дополнить(своя, копия);
      if (вернулись.length) {
        if (!объект(п)) { своя.активная = копия.активная || ''; мета[_assistant_log_js__WEBPACK_IMPORTED_MODULE_0__  .ph] = п = своя; }
        (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_1__  .HD)(к, с.контекст, с.идётОтвет);
      }
    }
    if (объект(п)) { знали.set(к, снимок(п)); if (JSON.stringify(п) !== JSON.stringify(копия)) запомнить(к, п); }
    if (вернулись.length) { try { с.вернулись(вернулись); } catch (e) { console.warn('[TavernOS HUD] сессии вернулись, окно не обновилось', e); } }
    return вернулись.length;
  });
}


const убрать = () => (хранилище ? хранилище.убрать() : Promise.resolve());


function подключить(связь) {
  if (с) return;
  с = связь;
  хранилище = (0,_chat_copy_js__WEBPACK_IMPORTED_MODULE_1__  .Fg)({
    приставка: 'hud-as-save', контекст: с.контекст,
    ждёт: (к) => ждут.has(к),
    забыть: (к) => { clearTimeout(ждут.get(к)?.таймер); ждут.delete(к); знали.delete(к); },
    сложить: (новая, старая) => { const п = новая || { v: 2, сессии: [], активная: старая.активная || '', журнал: [] }; дополнить(п, старая); return п; },
  });
  хранилище.следить(сверить);
}




  },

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




  }

};
