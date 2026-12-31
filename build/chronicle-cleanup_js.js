/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "chronicle-cleanup_js";
export const __webpack_esm_ids__ = ["chronicle-cleanup_js"];
export const __webpack_esm_modules__ = {

  "./chronicle-cleanup.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "следитьЗаЧатами": () => (  следитьЗаЧатами)
  });

  var _chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./chronicle-store.js");











const безХвоста = (s) => String(s || '').replace(/\.jsonl$/, '');
const список = (v) => (Array.isArray(v) ? v : []);


const держит = (файл, { имя, мета }) => (0,_chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__  .ZO)(мета.integrity || имя) === файл || мета[_chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__  .Me] === файл;

async function запрос(ctx, адрес, тело) {
  const о = await fetch(адрес, { method: 'POST', headers: ctx.getRequestHeaders(), body: JSON.stringify(тело) });
  if (!о.ok) throw new Error(адрес + ' ' + о.status);
  return о.json();
}

async function чатыПерсонажа(ctx, аватар) {
  const о = await запрос(ctx, '/api/characters/chats', { avatar_url: аватар, metadata: true });
  if (о && о.error === true) return [];
  return Object.values(о || {}).map(ч => {
    if (!ч?.file_name) return null;
    if (!ч.chat_metadata || typeof ч.chat_metadata !== 'object') throw new Error('нет записей чата');
    return { имя: безХвоста(ч.file_name), мета: ч.chat_metadata };
  }).filter(Boolean);
}

async function чатыГруппы(ctx, группа, удалена = false) {
  const out = [];
  for (const имя of список(группа?.chats)) {
    const строки = await запрос(ctx, '/api/chats/group/get', { id: имя });
    if (удалена && Array.isArray(строки) && !строки.length) continue;
    const мета = список(строки)[0]?.chat_metadata;
    if (!мета || typeof мета !== 'object') throw new Error('нет записей чата');
    out.push({ имя: безХвоста(имя), мета });
  }
  return out;
}






async function убратьЛетописьЧата(чат, группа, ctx, списки = ctx) {
  const { characters, characterId, groups, groupId } = списки || {};
  const имя = безХвоста(чат);
  if (!имя || !ctx?.getRequestHeaders) return 0;
  const записи = Object.entries((await (0,_chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__  .JP)()).летописи).filter(([, о]) => о && безХвоста(о.чат) === имя);
  if (!записи.length) return 0;
  const имена = new Set(записи.map(([, о]) => о.персонаж).filter(Boolean));
  const живые = [];
  if (ctx.chatMetadata && Object.keys(ctx.chatMetadata).length) {
    const открыт = безХвоста(typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx.chatId);

    if (!группа || открыт !== имя) живые.push({ имя: открыт, мета: ctx.chatMetadata });
  }
  if (группа) {

    const целиком = (г) => список(г.chats).some(ч => безХвоста(ч) === имя);
    const все = список(groups).filter(Boolean), свои = все.filter(г => целиком(г) || String(г.id) === String(groupId) || имена.has(г.name));
    const чьи = свои.length ? свои : все;
    for (const г of чьи) живые.push(...await чатыГруппы(ctx, г, целиком(г)));

    for (const а of new Set(чьи.flatMap(г => список(г.members)))) живые.push(...await чатыПерсонажа(ctx, а));
  } else {

    const открытый = characters?.[characterId];
    const аватары = new Set([открытый?.avatar, ...список(characters).filter(п => имена.has(п?.name)).map(п => п.avatar)].filter(Boolean));
    for (const а of аватары) живые.push(...await чатыПерсонажа(ctx, а));

    for (const г of список(groups)) if (список(г?.members).some(а => аватары.has(а))) живые.push(...await чатыГруппы(ctx, г));
  }
  let ушло = 0;
  for (const [файл] of записи) {

    const чьи = живые.filter(ч => держит(файл, ч)), новый = чьи.find(ч => ч.имя && ч.имя !== имя);
    if (новый) await (0,_chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__  .Vm)(имя, новый.имя, файл);
    if (чьи.length) continue;
    if (await (0,_chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__  .JU)(файл)) ушло++;
  }
  return ушло;
}


function следитьЗаЧатами(контекст) {
  const ctx = контекст(), et = ctx?.eventTypes || ctx?.event_types || {};
  let очередь = Promise.resolve();
  const по = (f) => (...а) => { очередь = очередь.then(() => f(...а)).catch(e => console.debug('[TavernOS HUD] летопись удалённого чата оставлена:', e)); };
  const на = (имя, f) => { try { if (et[имя]) ctx.eventSource.on(et[имя], по(f)); } catch (_) {   } };
  const снимок = () => {
    const { characters, characterId, groups, groupId } = контекст() || {};
    return { characterId, groupId, characters: список(characters).map(п => ({ name: п?.name, avatar: п?.avatar })),
      groups: список(groups).map(г => ({ id: г?.id, name: г?.name, chats: [...список(г?.chats)], members: [...список(г?.members)] })) };
  };
  const удалён = (группа) => (имя) => { const списки = снимок(); по(() => убратьЛетописьЧата(имя, группа, контекст(), списки))(); };
  try {
    if (et.CHAT_DELETED) ctx.eventSource.on(et.CHAT_DELETED, удалён(false));
    if (et.GROUP_CHAT_DELETED) ctx.eventSource.on(et.GROUP_CHAT_DELETED, удалён(true));
  } catch (_) {   }
  на('CHAT_RENAMED', (о) => (0,_chronicle_store_js__WEBPACK_IMPORTED_MODULE_0__  .Vm)(безХвоста(о?.oldFileName), безХвоста(о?.newFileName)));
}




  }

};
