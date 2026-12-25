// hud-manager/chronicle-cleanup.js
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Чат удалили — уходит и его летопись (chronicle-store.js): в ней пересказана вся история,
// и оставаться на диске после чата ей незачем. Но летопись бывает общей: у копии чата тот же
// integrity, а ещё её можно выбрать для другого чата вручную. Поэтому сначала смотрим
// оставшиеся чаты и при любом сомнении файл не трогаем.

import { файлПоКлючу, прочитатьУказатель, удалитьФайлЛетописи, переименоватьВУказателе, КЛЮЧ_ВЫБОРА } from './chronicle-store.js?v=23.91.18-species.1';

const безХвоста = (s) => String(s || '').replace(/\.jsonl$/, '');
const список = (v) => (Array.isArray(v) ? v : []);

/** Нужна ли летопись файл чату { имя, мета }. */
const держит = (файл, { имя, мета }) => файлПоКлючу(мета.integrity || имя) === файл || мета[КЛЮЧ_ВЫБОРА] === файл;

async function запрос(ctx, адрес, тело) {
  const о = await fetch(адрес, { method: 'POST', headers: ctx.getRequestHeaders(), body: JSON.stringify(тело) });
  if (!о.ok) throw new Error(адрес + ' ' + о.status);
  return о.json();
}
// Оставшиеся чаты с их записями. Записей Таверна не отдала (старая версия) — ошибка: судить не по чему.
async function чатыПерсонажа(ctx, аватар) {
  const о = await запрос(ctx, '/api/characters/chats', { avatar_url: аватар, metadata: true });
  if (о && о.error === true) return []; // папки с чатами больше нет
  return Object.values(о || {}).map(ч => {
    if (!ч?.file_name) return null;
    if (!ч.chat_metadata || typeof ч.chat_metadata !== 'object') throw new Error('нет записей чата');
    return { имя: безХвоста(ч.file_name), мета: ч.chat_metadata };
  }).filter(Boolean);
}
// удалена — группу убрали целиком: пустой ответ значит, что файла чата уже нет.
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

/**
 * Чат удалён: убрать его летопись, если она больше никому не нужна. → сколько файлов ушло.
 * списки — персонажи и группы в миг удаления: Таверна тут же перечитывает их, и пока
 * не дочитала, список пуст — чужую летопись приняли бы за ничью.
 */
export async function убратьЛетописьЧата(чат, группа, ctx, списки = ctx) {
  const { characters, characterId, groups, groupId } = списки || {};
  const имя = безХвоста(чат);
  if (!имя || !ctx?.getRequestHeaders) return 0;
  const записи = Object.entries((await прочитатьУказатель()).летописи).filter(([, о]) => о && безХвоста(о.чат) === имя);
  if (!записи.length) return 0;
  const имена = new Set(записи.map(([, о]) => о.персонаж).filter(Boolean));
  const живые = [];
  if (ctx.chatMetadata && Object.keys(ctx.chatMetadata).length) {
    const открыт = безХвоста(typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx.chatId);
    // Удалили группу вместе с открытым чатом — его записи ещё в памяти. Жив ли он, скажет сервер.
    if (!группа || открыт !== имя) живые.push({ имя: открыт, мета: ctx.chatMetadata });
  }
  if (группа) {
    // Один чат Таверна убирает из списка группы до события; он всё ещё там — удалили всю группу.
    const целиком = (г) => список(г.chats).some(ч => безХвоста(ч) === имя);
    const все = список(groups).filter(Boolean), свои = все.filter(г => целиком(г) || String(г.id) === String(groupId) || имена.has(г.name));
    const чьи = свои.length ? свои : все;
    for (const г of чьи) живые.push(...await чатыГруппы(ctx, г, целиком(г)));
    // Группа могла вырасти из обычного чата: у него та же летопись.
    for (const а of new Set(чьи.flatMap(г => список(г.members)))) живые.push(...await чатыПерсонажа(ctx, а));
  } else {
    // Таверна называет только имя чата. Владелец — открытый персонаж или тёзка из указателя.
    const открытый = characters?.[characterId];
    const аватары = new Set([открытый?.avatar, ...список(characters).filter(п => имена.has(п?.name)).map(п => п.avatar)].filter(Boolean));
    for (const а of аватары) живые.push(...await чатыПерсонажа(ctx, а));
    // Чат превратили в групповой — у копии в группе та же летопись.
    for (const г of список(groups)) if (список(г?.members).some(а => аватары.has(а))) живые.push(...await чатыГруппы(ctx, г));
  }
  let ушло = 0;
  for (const [файл] of записи) {
    // Осталась другому чату — в указателе теперь он: удалят и его, летопись найдётся.
    const чьи = живые.filter(ч => держит(файл, ч)), новый = чьи.find(ч => ч.имя && ч.имя !== имя);
    if (новый) await переименоватьВУказателе(имя, новый.имя, файл);
    if (чьи.length) continue;
    if (await удалитьФайлЛетописи(файл)) ушло++;
  }
  return ушло;
}

/** Подписаться на события Таверны. Удаления идут по одному: указатель у всех один. */
export function следитьЗаЧатами(контекст) {
  const ctx = контекст(), et = ctx?.eventTypes || ctx?.event_types || {};
  let очередь = Promise.resolve();
  const по = (f) => (...а) => { очередь = очередь.then(() => f(...а)).catch(e => console.debug('[TavernOS HUD] летопись удалённого чата оставлена:', e)); };
  const на = (имя, f) => { try { if (et[имя]) ctx.eventSource.on(et[имя], по(f)); } catch (_) { /* старая Таверна */ } };
  const снимок = () => {
    const { characters, characterId, groups, groupId } = контекст() || {};
    return { characterId, groupId, characters: список(characters).map(п => ({ name: п?.name, avatar: п?.avatar })),
      groups: список(groups).map(г => ({ id: г?.id, name: г?.name, chats: [...список(г?.chats)], members: [...список(г?.members)] })) };
  };
  const удалён = (группа) => (имя) => { const списки = снимок(); по(() => убратьЛетописьЧата(имя, группа, контекст(), списки))(); };
  try {
    if (et.CHAT_DELETED) ctx.eventSource.on(et.CHAT_DELETED, удалён(false));
    if (et.GROUP_CHAT_DELETED) ctx.eventSource.on(et.GROUP_CHAT_DELETED, удалён(true));
  } catch (_) { /* старая Таверна */ }
  на('CHAT_RENAMED', (о) => переименоватьВУказателе(безХвоста(о?.oldFileName), безХвоста(о?.newFileName)));
}
