// hud-manager/assistant-backup.js
//
// Запасная копия разговоров с ассистентом. Сами они лежат в шапке файла чата, и её
// можно потерять целиком: OVERWRITE в окне «Chat integrity check failed» или старая
// вкладка записывают поверх файла то, что помнит страница. Копия — отдельный файл
// Таверны (user/files/hud-as-save-….json), общий для всех устройств. Открыли чат,
// а сессий из копии в нём нет — они возвращаются сами.
//
// Удалённое игроком не возвращается: номера удалённых сессий помнятся (п.удалены).

import { КЛЮЧ_АССИСТЕНТА } from './assistant-log.js?v=23.91.2-species.1';

// Копия пишется раньше самого чата (Таверна ждёт секунду): закрыли страницу между ними —
// новее окажется чат, и удалённый вопрос не вернётся.
const ПОЗЖЕ_МС = 600, СНОВА_МС = 15000, ПОПЫТОК = 5, УДАЛЁННЫХ = 300;
const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const список = (v) => (Array.isArray(v) ? v : []);
const клон = (v) => JSON.parse(JSON.stringify(v));
const безХвоста = (s) => String(s || '').replace(/\.jsonl$/, '');

/** Какой чат открыт: «аватар|имя файла», у группы — «номер группы|имя». Чата нет — ''. */
export function ключ(ctx) {
  let id = '';
  try { id = String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { id = ''; }
  return id ? `${ctx.groupId || ctx.characters?.[ctx.characterId]?.avatar || ''}|${id}` : '';
}
/** Файл копии. В имени Таверна пускает только латиницу, поэтому — отпечаток ключа. */
export function файлКопии(к) {
  let а = 5381, б = 52711;
  for (let i = 0; i < к.length; i++) { const c = к.charCodeAt(i); а = (Math.imul(а, 33) ^ c) >>> 0; б = (Math.imul(б, 31) + c) >>> 0; }
  return `hud-as-save-${а.toString(36)}-${б.toString(36)}.json`;
}

/* --- Сложить две памяти (без сети) ---------------------------------------------------------- */

const свежесть = (с) => Math.max(Number(с?.когда) || 0, ...список(с?.разговор).map(з => Number(з?.когда) || 0));
const годные = (п) => список(п?.сессии).filter(с => объект(с) && с.id);
const снимок = (п) => new Map(годные(п).map(с => [с.id, JSON.stringify(с)]));

/**
 * Дополнить память п тем, что есть в копии, а в п нет. Меняет п.
 * чьяПравка(id) — true: сессию только что меняли в п, копия её не трогает.
 * → номера вернувшихся сессий.
 */
export function дополнить(п, копия, чьяПравка = () => false) {
  if (!объект(п) || !объект(копия)) return [];
  if (!Array.isArray(п.сессии)) п.сессии = [];
  const здесь = new Map(годные(п).map(с => [с.id, с]));
  // Сессия есть в чате — значит, жива, что бы ни помнила копия.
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
      // Объект тот же: на него смотрит открытое окно.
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

/* --- Файл --------------------------------------------------------------------------------------- */

let с = null;               // { контекст(), включён(), идётОтвет(), вернулись(номера) }
const знали = new Map();    // чат → какой каждая сессия была при последней сверке
const ждут = new Map();     // чат → { п, таймер }
const очередь = new Map();  // чат → последнее дело с его файлом: по одному за раз
const ушли = new Set();     // удалённые чаты: их копию больше не пишем

const запрос = (адрес, тело) => fetch(адрес, { method: 'POST', headers: с.контекст().getRequestHeaders(), body: JSON.stringify(тело) });
const путь = (имя) => '/user/files/' + имя;
async function какиеЕсть(имена) {
  const о = await запрос('/api/files/verify', { urls: имена.map(путь) });
  if (!о.ok) throw new Error('verify ' + о.status);
  const есть = await о.json();
  return имена.filter(и => есть[путь(и)]);
}
/** → копия или null, если её нет. Таверна не ответила — ошибка: это не «копии нет». */
async function прочитать(к) {
  const имя = файлКопии(к);
  if (!(await какиеЕсть([имя])).length) return null;
  const о = await fetch(путь(имя), { cache: 'no-store' });
  if (!о.ok) throw new Error('read ' + о.status);
  let д = null;
  try { д = JSON.parse(await о.text()); } catch (_) { return null; } // испорчена — запишется новая
  return объект(д) && д.чат === к && объект(д.п) ? д.п : null;
}
async function положить(к, п) {
  const байты = new TextEncoder().encode(JSON.stringify({ v: 1, чат: к, когда: Date.now(), п }));
  let s = '';
  for (let i = 0; i < байты.length; i += 0x8000) s += String.fromCharCode.apply(null, байты.subarray(i, i + 0x8000));
  const о = await запрос('/api/files/upload', { name: файлКопии(к), data: btoa(s) });
  if (!о.ok) throw new Error('upload ' + о.status);
}
const стереть = (имя) => запрос('/api/files/delete', { path: путь(имя).slice(1) });
function поОчереди(к, дело) {
  const обещание = (очередь.get(к) || Promise.resolve()).catch(() => {}).then(дело);
  очередь.set(к, обещание);
  const снять = () => { if (очередь.get(к) === обещание) очередь.delete(к); };
  обещание.then(снять, снять);
  return обещание;
}

// Сначала читаем: другое устройство могло дописать своё.
async function записатьКопию(к, п) {
  if (ушли.has(к)) return;
  const копия = await прочитать(к), новая = клон(п), было = знали.get(к);
  if (!копия && !годные(новая).length) return;
  const сейчас = снимок(новая);
  дополнить(новая, копия, (id) => !!было && сейчас.get(id) !== было.get(id));
  if (ушли.has(к)) return;
  if (JSON.stringify(новая) !== JSON.stringify(копия)) await положить(к, новая);
  знали.set(к, сейчас);
}
/** Память ассистента изменилась: обновить копию, чуть погодя. */
export function запомнить(к, п, через = ПОЗЖЕ_МС, попытка = 1) {
  if (!с || !к || !объект(п)) return;
  clearTimeout(ждут.get(к)?.таймер);
  const з = { п };
  з.таймер = setTimeout(() => {
    ждут.delete(к);
    поОчереди(к, () => записатьКопию(к, п)).catch(e => {
      console.debug('[TavernOS HUD] копия разговоров ассистента', e);
      // Не вышло — ещё раз, если за это время не попросили снова.
      if (попытка < ПОПЫТОК && !ждут.has(к) && !ушли.has(к)) запомнить(к, п, СНОВА_МС * попытка, попытка + 1);
    });
  }, через);
  ждут.set(к, з);
}

// Пока модель отвечает, чат не сохраняем: в файл ушёл бы недописанный ответ.
function сохранитьЧат(к) {
  const ctx = с.контекст();
  if (ключ(ctx) !== к) return;
  if (с.идётОтвет()) { setTimeout(() => сохранитьЧат(к), 3000); return; }
  try { (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx); } catch (_) { /* со следующим сохранением чата */ }
}

/** Чат открыт: вернуть из копии, чего в нём не хватает, и обновить саму копию. → сколько сессий вернулось. */
export async function сверить() {
  const ctx = с?.контекст(), к = ключ(ctx);
  if (!к || !ctx.chat?.length || !с.включён()) return 0;
  ушли.delete(к);
  return поОчереди(к, async () => {
    // Свежая правка ещё не в копии: сначала она, иначе копия вернула бы только что удалённое.
    const правка = ждут.get(к);
    if (правка) { await записатьКопию(к, правка.п); if (ждут.get(к) === правка) { clearTimeout(правка.таймер); ждут.delete(к); } }
    const копия = await прочитать(к);
    // Пока читали, чат могли закрыть или перечитать.
    const сейчас = с.контекст(), мета = сейчас?.chatMetadata;
    if (ключ(сейчас) !== к || !сейчас.chat?.length || !объект(мета)) return 0;
    let п = мета[КЛЮЧ_АССИСТЕНТА], вернулись = [];
    if (копия) {
      const своя = объект(п) ? п : { v: 2, сессии: [], активная: '', журнал: [] };
      вернулись = дополнить(своя, копия);
      if (вернулись.length) {
        if (!объект(п)) { своя.активная = копия.активная || ''; мета[КЛЮЧ_АССИСТЕНТА] = п = своя; }
        сохранитьЧат(к);
      }
    }
    if (объект(п)) { знали.set(к, снимок(п)); if (JSON.stringify(п) !== JSON.stringify(копия)) запомнить(к, п); }
    if (вернулись.length) { try { с.вернулись(вернулись); } catch (e) { console.warn('[TavernOS HUD] сессии вернулись, окно не обновилось', e); } }
    return вернулись.length;
  });
}

/* --- Чат удалили или переименовали ------------------------------------------------------------- */

// Таверна называет только имя файла чата, без персонажа.
async function чатУдалён(имя, группа) {
  const ctx = с.контекст(), чат = безХвоста(имя);
  if (!чат) return;
  const владельцы = группа ? [ctx.groupId, ...список(ctx.groups).map(г => г?.id)] : [ctx.characters?.[ctx.characterId]?.avatar, ...список(ctx.characters).map(п => п?.avatar)];
  const ключи = [...new Set(владельцы.filter(Boolean))].map(в => `${в}|${чат}`).filter(к => к !== ключ(ctx));
  if (!ключи.length) return;
  const есть = new Set(await какиеЕсть(ключи.map(файлКопии)));
  for (const к of ключи) {
    if (!есть.has(файлКопии(к)) && !ждут.has(к)) continue;
    // Одноимённый чат другого персонажа жив — и копия его остаётся.
    if (!группа && (await чатыПерсонажа(к.slice(0, к.length - чат.length - 1))).includes(чат)) continue;
    if (к === ключ(с.контекст())) continue;
    ушли.add(к); clearTimeout(ждут.get(к)?.таймер); ждут.delete(к); знали.delete(к);
    await поОчереди(к, () => (ушли.has(к) ? стереть(файлКопии(к)) : null));
  }
}
// Таверна не ответила — ошибка: это не «чатов нет». Папки нет — { error: true }, чатов и правда нет.
async function чатыПерсонажа(аватар) {
  const о = await запрос('/api/characters/chats', { avatar_url: аватар, simple: true });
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
  const есть = new Set(await какиеЕсть(чаты.map(ч => файлКопии(`${был}|${ч}`))));
  for (const ч of чаты) if (есть.has(файлКопии(`${был}|${ч}`))) await переехать(`${был}|${ч}`, `${стал}|${ч}`);
}
async function переехать(из, в) {
  if (из === в) return;
  const старая = await прочитать(из);
  if (!старая) return;
  await поОчереди(в, async () => {
    const новая = await прочитать(в) || { v: 2, сессии: [], активная: старая.активная || '', журнал: [] };
    дополнить(новая, старая);
    await положить(в, новая);
  });
  ушли.add(из);
  await стереть(файлКопии(из));
}

/** Из index.js, один раз. связь: { контекст(), включён(), идётОтвет(), вернулись(номера) }. */
export function подключить(связь) {
  if (с) return;
  с = связь;
  const ctx = с.контекст(), et = ctx?.eventTypes || ctx?.event_types || {};
  const тихо = (f) => (...а) => { Promise.resolve().then(() => f(...а)).catch(e => console.debug('[TavernOS HUD] копия разговоров ассистента', e)); };
  const на = (имя, f) => { try { if (et[имя]) ctx.eventSource.on(et[имя], тихо(f)); } catch (_) { /* старая Таверна */ } };
  на('CHAT_CHANGED', сверить);
  на('CHAT_DELETED', (имя) => чатУдалён(имя, false));
  на('GROUP_CHAT_DELETED', (имя) => чатУдалён(имя, true));
  на('CHAT_RENAMED', чатПереименован);
  на('CHARACTER_RENAMED', персонажПереименован);
  тихо(сверить)();
}
