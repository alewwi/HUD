// hud-manager/chat-copy.js
//
// Запасная копия того, что лежит в шапке файла чата: отдельный файл Таверны
// (user/files/<приставка>-….json) на каждый чат, общий для всех устройств.
// Здесь — сам файл и его судьба: чат переименовали — копия переезжает, удалили —
// уходит и она. Что копировать и как возвращать, решают assistant-backup.js
// (разговоры с ассистентом) и hud-backup.js (остальные записи HUD).

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const список = (v) => (Array.isArray(v) ? v : []);
const безХвоста = (s) => String(s || '').replace(/\.jsonl$/, '');

/** Какой чат открыт: «аватар|имя файла», у группы — «номер группы|имя». Чата нет — ''. */
export function ключЧата(ctx) {
  let id = '';
  try { id = String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { id = ''; }
  return id ? `${ctx.groupId || ctx.characters?.[ctx.characterId]?.avatar || ''}|${id}` : '';
}
/** Имя файла копии. Таверна пускает в нём только латиницу, поэтому — отпечаток ключа. */
export function имяКопии(приставка, к) {
  let а = 5381, б = 52711;
  for (let i = 0; i < к.length; i++) { const c = к.charCodeAt(i); а = (Math.imul(а, 33) ^ c) >>> 0; б = (Math.imul(б, 31) + c) >>> 0; }
  return `${приставка}-${а.toString(36)}-${б.toString(36)}.json`;
}

const путь = (имя) => '/user/files/' + имя;
const запрос = (ctx, адрес, тело) => fetch(адрес, { method: 'POST', headers: ctx.getRequestHeaders(), body: JSON.stringify(тело) });

/** Какие из файлов есть. Таверна не ответила — ошибка: это не «файла нет». */
export async function какиеЕсть(ctx, имена) {
  const о = await запрос(ctx, '/api/files/verify', { urls: имена.map(путь) });
  if (!о.ok) throw new Error('verify ' + о.status);
  const есть = await о.json();
  return имена.filter(и => есть[путь(и)]);
}
/** → разобранный файл или null: его нет или он испорчен (запишется новый). */
export async function прочитатьФайл(ctx, имя) {
  if (!(await какиеЕсть(ctx, [имя])).length) return null;
  const о = await fetch(путь(имя), { cache: 'no-store' });
  if (!о.ok) throw new Error('read ' + о.status);
  try { const д = JSON.parse(await о.text()); return объект(д) ? д : null; } catch (_) { return null; }
}
export async function записатьФайл(ctx, имя, данные) {
  const байты = new TextEncoder().encode(JSON.stringify(данные));
  const куски = [];
  for (let i = 0; i < байты.length; i += 0x8000) куски.push(String.fromCharCode.apply(null, байты.subarray(i, i + 0x8000)));
  const о = await запрос(ctx, '/api/files/upload', { name: имя, data: btoa(куски.join('')) });
  if (!о.ok) throw new Error('upload ' + о.status);
}

/**
 * Копии одного вида.
 * приставка — начало имени файла; контекст() — Таверна;
 * ждёт(к) — есть ли незаписанная правка; забыть(к) — чата больше нет, забыть о нём;
 * сложить(новая|null, старая) — что положить на новом месте при переезде.
 */
export function копииЧатов({ приставка, контекст, ждёт, забыть, сложить }) {
  const очередь = new Map();  // чат → последнее дело с его файлом: по одному за раз
  const ушли = new Set();     // удалённые чаты: их копию больше не пишем
  const убраны = new Set();   // игрок убрал служебные файлы: не заводить до перезагрузки страницы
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

  // Таверна называет только имя файла чата, без персонажа.
  async function чатУдалён(имя, группа) {
    const ctx = контекст(), чат = безХвоста(имя);
    if (!чат) return;
    const владельцы = группа ? [ctx.groupId, ...список(ctx.groups).map(г => г?.id)] : [ctx.characters?.[ctx.characterId]?.avatar, ...список(ctx.characters).map(п => п?.avatar)];
    const ключи = [...new Set(владельцы.filter(Boolean))].map(в => `${в}|${чат}`).filter(к => к !== ключЧата(ctx));
    if (!ключи.length) return;
    const есть = new Set(await какиеЕсть(ctx, ключи.map(файл)));
    for (const к of ключи) {
      if (!есть.has(файл(к)) && !ждёт(к)) continue;
      // Одноимённый чат другого персонажа жив — и копия его остаётся.
      if (!группа && (await чатыПерсонажа(к.slice(0, к.length - чат.length - 1))).includes(чат)) continue;
      if (к === ключЧата(контекст())) continue;
      ушли.add(к); забыть(к);
      await поОчереди(к, () => (ушли.has(к) ? стереть(к) : null));
    }
  }
  // Таверна не ответила — ошибка: это не «чатов нет». Папки нет — { error: true }, чатов и правда нет.
  async function чатыПерсонажа(аватар) {
    const о = await запрос(контекст(), '/api/characters/chats', { avatar_url: аватар, simple: true });
    if (!о.ok) throw new Error('chats ' + о.status);
    return Object.values(await о.json()).map(ч => безХвоста(ч?.file_name)).filter(Boolean);
  }
  async function чатПереименован({ avatarId, groupId, oldFileName, newFileName } = {}) {
    const владелец = groupId || avatarId;
    if (владелец) await переехать(`${владелец}|${безХвоста(oldFileName)}`, `${владелец}|${безХвоста(newFileName)}`);
  }
  // Переименовали персонажа: у него другой аватар, а чаты те же.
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

  /** Подписаться на события Таверны. открыт() — чат открыли или перечитали. */
  function следить(открыт) {
    const ctx = контекст(), et = ctx?.eventTypes || ctx?.event_types || {};
    const тихо = (f) => (...а) => { Promise.resolve().then(() => f(...а)).catch(e => console.debug('[TavernOS HUD] запасная копия', приставка, e)); };
    const на = (имя, f) => { try { if (et[имя]) ctx.eventSource.on(et[имя], тихо(f)); } catch (_) { /* старая Таверна */ } };
    на('CHAT_CHANGED', открыт);
    на('CHAT_DELETED', (имя) => чатУдалён(имя, false));
    на('GROUP_CHAT_DELETED', (имя) => чатУдалён(имя, true));
    на('CHAT_RENAMED', чатПереименован);
    на('CHARACTER_RENAMED', персонажПереименован);
    тихо(открыт)();
  }
  /** Убрать копию открытого чата (перед удалением расширения). */
  async function убрать() {
    const к = ключЧата(контекст());
    if (!к) return;
    убраны.add(к); забыть(к);
    await поОчереди(к, async () => { if ((await какиеЕсть(контекст(), [файл(к)])).length) await стереть(к); });
  }
  return { прочитать, положить, поОчереди, следить, убрать, ушёл: (к) => ушли.has(к) || убраны.has(к), вернулся: (к) => ушли.delete(к) };
}

/** Сохранить чат, когда модель допишет: в файл не должен уйти недописанный ответ. */
export function сохранитьЧат(к, контекст, идётОтвет) {
  const ctx = контекст();
  if (ключЧата(ctx) !== к) return;
  if (идётОтвет()) { setTimeout(() => сохранитьЧат(к, контекст, идётОтвет), 3000); return; }
  try { (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx); } catch (_) { /* со следующим сохранением чата */ }
}
