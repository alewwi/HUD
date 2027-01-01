// hud-manager/chronicle-store.js
//
// Где лежит летопись (chronicle.js) и как она пополняется.
//
// Не в метаданных чата, а отдельным файлом Таверны: user/files/
// hud-chronicle-<integrity>.json. Летопись честно весит несколько тысяч
// символов на ход — отношения и секреты модель переписывает почти каждый ход,
// — и в шапке чата она прибавляла бы мегабайты к файлу, который игрок как раз
// чистит ради размера. Имя файла — по integrity чата: у копии чата
// (бэкап, очищенная версия) он тот же, и копия видит ту же летопись, а сам
// чат при этом не меняется. Файл общий для всех устройств: он на сервере.
//
// Пополняется сама: при открытии чата — фоном, по кусочку, все HUD, которых в
// летописи ещё нет; после каждого ответа, свайпа и правки — последние ходы.

import { прочитатьЛетопись, дописатьЛетопись, выжимкаHUD, ключСообщения, КЛЮЧ_ЛЕТОПИСИ } from './chronicle.js?v=23.91.42-species.1';
import { extractHudBlock } from './hud-block.js?v=23.91.42-species.1';
import { развернутьHUD, подгрузитьЧат } from './offload.js?v=23.91.42-species.1';
import { parseHUDComplex } from './hud-parser.js?v=23.91.42-species.1';
import { музыкаХода, музыкаДляЛетописи } from './render/music-data.js?v=23.91.42-species.1';
import { времяОтправки } from './chat-stats.js?v=23.91.42-species.1';

const кэш = new Map();   // имя файла → { хранилище: { [КЛЮЧ_ЛЕТОПИСИ]: … }, карта, загрузка, таймер }
const ctx = () => { try { return window.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };

// Выбор игрока: какую летопись добавить этому чату к своей, если своя не та
// или не полная (HUD узнал чат не так — копия получила новый integrity, чат
// переименовали). Выбранная только дополняет: её ходы закрывают пропуски
// своей, а пишется по-прежнему только в свою — чужая не портится.
// Хранится коротким указателем в метаданных чата.
export const КЛЮЧ_ВЫБОРА = 'tavernosHudChronicleFile';
// Какой чат персонажа выбран в архиве и сколько в нём было сообщений. У копии
// открытого чата летопись своя, и без этой записи выбор терялся при закрытии.
export const КЛЮЧ_ЧАТА = 'tavernosHudChronicleChat';
// Прежние ходы летописи этого чата уже дополнены ростом (пополнитьЛетопись).
const КЛЮЧ_РОСТА = 'tavernosHudChronicleHeights';
const ИМЯ_ЛЕТОПИСИ = /^hud-chronicle-[a-zA-Z0-9_-]{1,120}\.json$/;
// Указатель всех летописей: какая от какого чата, сколько ходов, какие даты.
// Списка файлов у Таверны нет — без него выбирать было бы не из чего.
export const ФАЙЛ_УКАЗАТЕЛЯ = 'hud-chronicle-index.json';

/** Летопись, которую игрок добавил чату к своей, или null. */
export function выбраннаяЛетопись(c = ctx()) {
  const выбор = c && c.chatMetadata && c.chatMetadata[КЛЮЧ_ВЫБОРА];
  return typeof выбор === 'string' && ИМЯ_ЛЕТОПИСИ.test(выбор) && выбор !== свойФайлЛетописи(c) ? выбор : null;
}
/** Чат персонажа, выбранный в архиве: { id, сообщений } или null. */
export function выбранныйЧат(c = ctx()) {
  const в = c && c.chatMetadata && c.chatMetadata[КЛЮЧ_ЧАТА];
  return в && typeof в === 'object' && typeof в.id === 'string' && в.id ? { id: в.id, сообщений: Number(в.сообщений) || 0 } : null;
}
/** Своя летопись чата — по его integrity (у копий он общий). */
export function свойФайлЛетописи(c = ctx()) {
  const id = c && (c.chatMetadata?.integrity || (typeof c.getCurrentChatId === 'function' ? c.getCurrentChatId() : c.chatId));
  return id ? файлПоКлючу(id) : null;
}
/** Имя файла летописи по integrity чата (или по имени чата, если integrity нет). */
export function файлПоКлючу(id) {
  const s = String(id);
  // В имени файла Таверна пускает только латиницу, цифры, _ и -. Русское
  // название чата без integrity иначе схлопнулось бы в подчёркивания, и
  // разные чаты делили бы одну летопись — к нему добавляем хэш.
  if (/^[a-zA-Z0-9_-]{1,90}$/.test(s)) return 'hud-chronicle-' + s + '.json';
  let хэш = 0;
  for (let i = 0; i < s.length; i++) хэш = (хэш * 31 + s.charCodeAt(i)) >>> 0;
  return 'hud-chronicle-' + s.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) + '-' + хэш.toString(36) + '.json';
}

function запись(имя) {
  let з = кэш.get(имя);
  if (!з) {
    з = { хранилище: {}, карта: new Map(), загрузка: null, таймер: 0 };
    з.загрузка = fetch('/user/files/' + имя, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null)
      .then(данные => {
        if (данные && Array.isArray(данные.ходы)) з.хранилище = { [КЛЮЧ_ЛЕТОПИСИ]: данные };
        з.карта = прочитатьЛетопись(з.хранилище);
        if (з.карта.size && имя === свойФайлЛетописи()) прочитатьУказатель().then(у => { if (!у.летописи[имя]) отметитьВУказателе(имя, з.карта); }).catch(() => {});
        return з;
      });
    кэш.set(имя, з);
  }
  return з;
}

// Своя и выбранная вместе. Ход, что есть в обеих, берём из своей: она
// записана с этого чата. Склейку держим, пока ни одна из карт не сменилась, —
// index.js сравнивает летопись по ссылке и не пересчитывает зря.
let склейка = { своя: null, доп: null, итог: null };
function склеить(своя, доп) {
  if (!доп || !доп.size) return своя;
  if (!своя || !своя.size) return доп;
  if (склейка.своя === своя && склейка.доп === доп) return склейка.итог;
  const итог = new Map(доп);
  for (const [к, в] of своя) итог.set(к, в);
  склейка = { своя, доп, итог };
  return итог;
}

/** Летопись открытого чата: Map ключ сообщения → выжимка HUD (своя + выбранная). */
export async function летописьЧата() {
  const c = ctx();
  const своя = свойФайлЛетописи(c), доп = выбраннаяЛетопись(c);
  const [а, б] = await Promise.all([своя ? запись(своя).загрузка : null, доп ? запись(доп).загрузка : null]);
  return склеить(а ? а.карта : new Map(), б ? б.карта : null);
}
/** То же без ожидания: уже загруженная летопись или null. */
export function летописьЕсли() {
  const c = ctx();
  const своя = свойФайлЛетописи(c), доп = выбраннаяЛетопись(c);
  const а = своя && кэш.get(своя), б = доп && кэш.get(доп);
  const карта = склеить(а && а.карта ? а.карта : new Map(), б && б.карта ? б.карта : null);
  return карта && карта.size ? карта : null;
}

// UTF-8 → base64 кусками: btoa на всю строку упирается в размер стека.
function вBase64(s) {
  const байты = new TextEncoder().encode(s);
  let out = '';
  for (let i = 0; i < байты.length; i += 0x8000) out += String.fromCharCode.apply(null, байты.subarray(i, i + 0x8000));
  return btoa(out);
}
async function сохранить(имя, подпись) {
  const з = кэш.get(имя);
  if (!з) return false;
  const c = ctx();
  const заголовки = c && typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  try {
    const r = await fetch('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: имя, data: вBase64(JSON.stringify(з.хранилище[КЛЮЧ_ЛЕТОПИСИ] || { v: 1, ходы: [] })) }) });
    if (!r.ok) { console.warn('[TavernOS HUD] летопись не сохранилась', r.status); return false; }
    await отметитьВУказателе(имя, з.карта, подпись);
    return true;
  } catch (e) { console.warn('[TavernOS HUD] летопись не сохранилась', e); return false; }
}

// --- Указатель летописей -----------------------------------------------------
export async function прочитатьУказатель() {
  try {
    const r = await fetch('/user/files/' + ФАЙЛ_УКАЗАТЕЛЯ, { cache: 'no-store' });
    const д = r.ok ? await r.json() : null;
    return д && д.летописи && typeof д.летописи === 'object' ? д : { v: 1, летописи: {} };
  } catch (_) { return { v: 1, летописи: {} }; }
}
// Какие даты покрывает летопись: первая и последняя, что разобрались.
function датыЛетописи(карта) {
  const даты = [...карта.values()].map(в => в && в.scene && в.scene['Дата']).filter(Boolean);
  return { с: даты[0] || '', по: даты[даты.length - 1] || '' };
}
/** Записать летопись в указатель: от какого чата, сколько ходов, даты. */
export async function отметитьВУказателе(имя, карта, подпись = null) {
  const c = ctx();
  const у = await прочитатьУказатель();
  const было = у.летописи[имя] || {};
  // Чат и персонаж — своей летописи от открытого чата, собранной из файла
  // чата — от него (подпись). Чужая, выбранная вручную, остаётся подписанной
  // своим чатом.
  const своя = имя === свойФайлЛетописи(c);
  const чатСейчас = подпись ? подпись.чат : (своя ? (typeof c?.getCurrentChatId === 'function' && c.getCurrentChatId()) : '');
  const персонажСейчас = подпись ? подпись.персонаж : (своя ? c?.name2 : '');
  у.летописи[имя] = {
    чат: String(чатСейчас || было.чат || ''),
    персонаж: String(персонажСейчас || было.персонаж || ''),
    ходов: карта ? карта.size : (было.ходов || 0),
    ...(карта ? датыЛетописи(карта) : { с: было.с || '', по: было.по || '' }),
    обновлено: new Date().toISOString(),
  };
  const заголовки = c && typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  try { await fetch('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: ФАЙЛ_УКАЗАТЕЛЯ, data: вBase64(JSON.stringify(у)) }) }); } catch (_) { /* указатель — не главное */ }
}
/** Все известные летописи: [{ файл, чат, персонаж, ходов, с, по, обновлено }]. */
export async function списокЛетописей() {
  const у = await прочитатьУказатель();
  return Object.entries(у.летописи).map(([файл, о]) => ({ файл, ...о }))
    .sort((a, b) => String(b.обновлено || '').localeCompare(String(a.обновлено || '')));
}
/**
 * Что летопись даёт открытому чату: сколько её ходов совпадает с его
 * сообщениями, сколько из них закрывают пропуски своей (в своей их нет) и
 * сколько ходов в ней таких, каких в чате нет совсем.
 */
export async function совпаденийСЧатом(имя) {
  if (!имя || !ИМЯ_ЛЕТОПИСИ.test(имя)) return { совпало: 0, новых: 0, вне: 0 };
  const c = ctx();
  const карта = (await запись(имя).загрузка).карта;
  const свояИмя = свойФайлЛетописи(c);
  const своя = свояИмя && свояИмя !== имя ? (await запись(свояИмя).загрузка).карта : null;
  let совпало = 0, новых = 0;
  (c?.chat || []).forEach((m, i) => {
    const к = ключСообщения(m, i);
    if (!карта.has(к)) return;
    совпало++;
    if (своя && !своя.has(к)) новых++;
  });
  return { совпало, новых, вне: Math.max(0, карта.size - совпало) };
}
// --- Летопись из файла другого чата ------------------------------------------
// Неочищенный чат, который с HUD ни разу не открывали, летописи не имеет —
// выбирать было бы нечего. Поэтому выбрать можно и сам чат персонажа: HUD
// прочитает его файл с сервера (сам чат не открывается и не меняется) и
// соберёт из его HUD летопись — под его integrity, как собрал бы, открой его.
const персонажЧата = (c) => {
  const id = c && c.characterId;
  if (c && c.groupId) return null; // у группы нет одного персонажа
  return id !== undefined && id !== null && Number(id) >= 0 ? c.characters?.[id] || null : null;
};
// Список чатов персонажа. С метаданными Таверна читает каждый файл целиком
// и шлёт метаданные всех чатов: на 22 чатах по 20–70 МБ это 5–10 секунд и
// 17 МБ ответа (2026-11-30), и всё это время сервер занят — анализ ждал его
// в очереди. Поэтому: имена файлов (simple — миллисекунды) + что знали о
// чатах прошлый раз (localStorage), а число сообщений уточняется фоном.
// integrity у файла не меняется — метаданные нужны, только если появился
// чат, которого ещё не видели.
const КЛЮЧ_СПИСКА = 'hud_char_chats_';
function прочитатьСписок(аватар) {
  try { const о = JSON.parse(localStorage.getItem(КЛЮЧ_СПИСКА + аватар) || 'null'); return о && typeof о === 'object' ? о : {}; } catch (_) { return {}; }
}
function сохранитьСписок(аватар, о) {
  try { localStorage.setItem(КЛЮЧ_СПИСКА + аватар, JSON.stringify(о)); } catch (_) { /* не поместилось — в следующий раз спросим заново */ }
}
const записьЧата = (id, о) => ({
  id, сообщений: Number(о && о.n) || 0, integrity: (о && о.i) || '',
  летопись: о ? свойФайлЛетописи({ chatMetadata: { integrity: о.i || undefined }, chatId: id }) : null,
  известен: !!о,
});
async function спросить(c, п, тело) {
  const заголовки = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const r = await fetch('/api/characters/chats', { method: 'POST', headers: заголовки, body: JSON.stringify({ avatar_url: п.avatar, ...тело }) });
  if (!r.ok) throw new Error('список чатов: ' + r.status);
  const д = await r.json();
  return Array.isArray(д) ? д.filter(ч => ч && ч.file_id) : [];
}
/**
 * Чаты персонажа сразу: имена файлов и прошлое знание о них
 * [{ id, сообщений, integrity, летопись, известен }]. У чата, которого ещё
 * не видели, летопись null, а сообщений 0 — их даст чатыПерсонажа().
 */
export async function чатыПерсонажаСразу() {
  const c = ctx();
  const п = персонажЧата(c);
  if (!п || !п.avatar) return [];
  const знали = прочитатьСписок(п.avatar);
  return (await спросить(c, п, { simple: true })).map(ч => записьЧата(String(ч.file_id), знали[String(ч.file_id)]));
}
/** Чаты персонажа открытого чата с числом сообщений: [{ id, сообщений, integrity, летопись }]. */
export async function чатыПерсонажа() {
  const c = ctx();
  const п = персонажЧата(c);
  if (!п || !п.avatar) return [];
  const знали = прочитатьСписок(п.avatar);
  const файлы = await спросить(c, п, { simple: true });
  const новых = файлы.some(ч => !знали[String(ч.file_id)]);
  let д = await спросить(c, п, новых ? { metadata: true } : {});
  // Сообщений стало меньше — файл могли заменить другим чатом под тем же
  // именем (импорт, восстановление из копии), и integrity из памяти уже не
  // его. Переспрашиваем с метаданными.
  const заменён = !новых && д.some(ч => знали[String(ч.file_id)] && (Number(ч.chat_items) || 0) < знали[String(ч.file_id)].n);
  if (заменён) д = await спросить(c, п, { metadata: true });
  const сМетаданными = новых || заменён;
  const стало = {};
  for (const ч of д) {
    const id = String(ч.file_id);
    const i = сМетаданными ? ((ч.chat_metadata && ч.chat_metadata.integrity) || '') : ((знали[id] && знали[id].i) || '');
    стало[id] = { i, n: Number(ч.chat_items) || 0 };
  }
  сохранитьСписок(п.avatar, стало);
  return Object.keys(стало).map(id => { const з = записьЧата(id, стало[id]); delete з.известен; return з; });
}
/**
 * Собрать летопись из файла чата персонажа (id — имя файла без .jsonl) и
 * сохранить. Возвращает { файл, ходов, новых }. У копии открытого чата
 * (integrity тот же) это своя летопись — она и пополняется.
 */
export async function летописьИзЧата(id, наХод = null) {
  const c = ctx();
  const п = персонажЧата(c);
  if (!п || !id) throw new Error('нет персонажа или чата');
  const заголовки = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const r = await fetch('/api/chats/get', { method: 'POST', headers: заголовки, body: JSON.stringify({ ch_name: п.name, file_name: id, avatar_url: п.avatar }) });
  if (!r.ok) throw new Error('чат не прочитался: ' + r.status);
  const строки = await r.json();
  if (!Array.isArray(строки) || !строки.length) throw new Error('чат пустой');
  const шапка = строки[0] && строки[0].chat_metadata && !('mes' in строки[0]) ? строки[0] : null;
  const сообщения = шапка ? строки.slice(1) : строки;
  const имя = свойФайлЛетописи({ chatMetadata: { integrity: шапка && шапка.chat_metadata.integrity }, chatId: id });
  const ждать = () => new Promise(r2 => (window.requestIdleCallback ? requestIdleCallback(() => r2(), { timeout: 1500 }) : setTimeout(r2, 50)));
  const новые = new Map();
  for (let i = 0; i < сообщения.length; i++) {
    const m = сообщения[i];
    if (i % 20 === 0) { await ждать(); if (наХод) наХод(i, сообщения.length); }
    if (!m || m.is_user) continue;
    const в = выжимкаСообщения(m);
    if (в) новые.set(ключСообщения(m, i), в);
  }
  const з = await запись(имя).загрузка;
  const было = з.карта.size;
  const изменено = дописатьЛетопись(з.хранилище, новые, сообщения.map((m, i) => ключСообщения(m, i)));
  if (изменено) з.карта = прочитатьЛетопись(з.хранилище);
  clearTimeout(з.таймер);
  await сохранить(имя, { чат: id, персонаж: п.name || '' });
  return { файл: имя, ходов: з.карта.size, новых: з.карта.size - было };
}

/**
 * Добавить чату летопись к своей (null — только своя). Указатель — в метаданные
 * чата. чат — { id, сообщений }, если летопись собрана из чата персонажа:
 * его покажет список и при следующем открытии архива.
 */
export async function выбратьЛетопись(имя, чат = null) {
  const c = ctx();
  if (!c || !c.chatMetadata) return false;
  if (имя && ИМЯ_ЛЕТОПИСИ.test(имя) && имя !== свойФайлЛетописи(c)) c.chatMetadata[КЛЮЧ_ВЫБОРА] = имя;
  else delete c.chatMetadata[КЛЮЧ_ВЫБОРА];
  if (имя && чат && typeof чат.id === 'string' && чат.id) c.chatMetadata[КЛЮЧ_ЧАТА] = { id: чат.id, сообщений: Number(чат.сообщений) || 0 };
  else delete c.chatMetadata[КЛЮЧ_ЧАТА];
  try { if (typeof c.saveMetadata === 'function') await c.saveMetadata(); } catch (e) { console.warn('[TavernOS HUD] выбор летописи не сохранился', e); }
  return true;
}

/** Дописать выжимки ходов (Map ключ → выжимка) в свою летопись открытого чата. */
export async function дописатьВЛетопись(новые) {
  const имя = свойФайлЛетописи();
  if (!имя || !новые || !новые.size) return false;
  const з = await запись(имя).загрузка;
  const чат = ctx()?.chat || [];
  const порядок = чат.map((m, i) => ключСообщения(m, i));
  // Срезанный хвост (срезатьХвостЛетописи) не возвращается запоздавшим
  // проходом архива, который начался ещё до удаления. Снова в чате — пишем.
  if (срезанные.size) {
    const вЧате = new Set(порядок);
    новые = new Map([...новые].filter(([к]) => !срезанные.has(к) || вЧате.has(к)));
    if (!новые.size) return false;
  }
  запомнитьСвои(новые.keys());
  const изменено = дописатьЛетопись(з.хранилище, новые, порядок);
  if (!изменено) return false;
  з.карта = прочитатьЛетопись(з.хранилище);
  clearTimeout(з.таймер);
  з.таймер = setTimeout(() => сохранить(имя), 3000);
  return true;
}

/**
 * Записать свою летопись открытого чата сейчас, не дожидаясь отложенной
 * записи (разгрузка чата уносит HUD только после неё). true — файл сохранён.
 */
export async function сохранитьЛетописьСейчас() {
  const имя = свойФайлЛетописи();
  if (!имя) return false;
  const з = await запись(имя).загрузка;
  clearTimeout(з.таймер);
  return сохранить(имя);
}

// Ключи, срезанные с хвоста своей летописи: их не дописываем обратно.
const срезанные = new Set();
// Ходы, которые этот чат сам видел или записал, — по имени его файла, а не по
// integrity: у веток, закладок и копий Таверны integrity общий, и летопись
// одна на всех. Хвост срезаем только из своих ходов, иначе свайп в ветке,
// отрезанной на 50-м сообщении, стирал бы из общей летописи ходы 51–300
// основного чата (а вычищенные ChatCleaner'ом — насовсем).
const своиКлючи = new Map();
const idЧата = (c = ctx()) => {
  try { return String((c && (typeof c.getCurrentChatId === 'function' ? c.getCurrentChatId() : c.chatId)) || ''); } catch (_) { return ''; }
};
function запомнитьСвои(ключи, c = ctx()) {
  const id = idЧата(c);
  if (!id) return;
  let свои = своиКлючи.get(id);
  if (!свои) { свои = new Set(); своиКлючи.set(id, свои); }
  for (const к of ключи) свои.add(к);
}
/**
 * Игрок удалил последние сообщения (или свайп последнего ответа) — убрать из
 * своей летописи их ходы. Звать после удаления (MESSAGE_DELETED,
 * MESSAGE_SWIPE_DELETED), когда чат уже без них.
 *
 * Ходы летописи без сообщения архив берёт нарочно: чистка (ChatCleaner)
 * убирает старые сообщения, и их HUD живут только в летописи. Но чистка не
 * трогает конец чата, а удалённый с конца ответ — это переигранная сцена:
 * после переписанной реплики он вставал бы в архив настоящим ходом. Поэтому
 * срезаем только ходы новее всего, что осталось в чате (с датами всех
 * свайпов): записанные позже последнего сообщения или в ту же минуту, но
 * после него по порядку летописи (старые даты Таверны — с точностью до
 * минуты). Ход без разбираемой даты («#5») остаётся. Выбранная чужая
 * летопись не меняется. Возвращает, сколько ходов убрано.
 */
export async function срезатьХвостЛетописи() {
  const c = ctx();
  const имя = свойФайлЛетописи(c);
  const чат = c && Array.isArray(c.chat) ? c.chat : null;
  if (!имя || !чат) return 0;
  const з = await запись(имя).загрузка;
  if (свойФайлЛетописи() !== имя) return 0; // чат сменился, пока летопись грузилась
  const свои = своиКлючи.get(idЧата(c));
  if (!свои || !свои.size) return 0;
  const вЧате = new Set();
  let последнее = null;
  const учесть = (д) => {
    const к = д === undefined || д === null ? '' : String(д).trim();
    if (!к) return;
    вЧате.add(к);
    const t = времяОтправки(к);
    if (t !== null && (последнее === null || t > последнее)) последнее = t;
  };
  for (const m of чат) {
    if (!m) continue;
    учесть(m.send_date);
    if (Array.isArray(m.swipe_info)) for (const и of m.swipe_info) учесть(и && и.send_date);
  }
  // Пустой чат или ни одной даты — сравнивать не с чем, ничего не трогаем.
  if (последнее === null) return 0;
  const ключи = [...з.карта.keys()];
  let последняяПоз = -1;
  ключи.forEach((к, j) => { if (вЧате.has(к)) последняяПоз = j; });
  const лишние = new Set(ключи.filter((к, j) => {
    if (вЧате.has(к) || !свои.has(к)) return false;
    const t = времяОтправки(к);
    return t !== null && (t > последнее || (t === последнее && j > последняяПоз));
  }));
  if (!лишние.size) return 0;
  const хранилище = { [КЛЮЧ_ЛЕТОПИСИ]: { v: 1, ходы: [] } };
  const оставить = new Map([...з.карта].filter(([к]) => !лишние.has(к)));
  // Пустой порядок — ходы встают подряд, как были.
  if (оставить.size) дописатьЛетопись(хранилище, оставить, []);
  з.хранилище = хранилище;
  з.карта = прочитатьЛетопись(хранилище);
  for (const к of лишние) срезанные.add(к);
  clearTimeout(з.таймер);
  await сохранить(имя);
  return лишние.size;
}

// Удалённые игроком ходы. Срезать хвост мало: ход, удалённый из середины чата,
// остаётся в летописи и вставал бы в архив ходом «вне чата», как вычищенный.
// Стереть его из летописи нельзя — она общая у веток и копий (integrity), и в
// ветке, где этот ход есть, а его HUD вычищен, он пропал бы насовсем. Поэтому
// помним удалённое в метаданных самого чата: архив этого чата (и веток,
// сделанных после удаления) его не берёт, ветка, где ход остался, берёт.
// Что удалено, узнаём по снимку ключей до удаления (у Таверны нет события
// «перед удалением»): снимок обновляется на каждом событии чата.
export const КЛЮЧ_УДАЛЁННЫХ = 'tavernosHudChronicleDeleted';
const УДАЛЁННЫХ_НЕ_БОЛЬШЕ = 3000;
let снимок = { id: '', ключи: new Set() };
// Ключи ответов чата со всеми свайпами. Номерные («#5») не берём: после
// удаления выше номер принадлежит другому сообщению.
function ключиОтветов(чат) {
  const out = new Set();
  const учесть = (д) => { const к = д === undefined || д === null ? '' : String(д).trim(); if (к) out.add(к); };
  for (const m of Array.isArray(чат) ? чат : []) {
    if (!m || m.is_user) continue;
    // Даты вариантов — из swipe_info. send_date самого сообщения в момент
    // MESSAGE_SWIPE_DELETED ещё от удалённого показанного варианта (Таверна
    // переключает показ уже после события) — по нему удаление не заметить.
    const инфо = Array.isArray(m.swipe_info) ? m.swipe_info : [];
    for (const и of инфо) учесть(и && и.send_date);
    const показан = Number.isInteger(m.swipe_id) ? инфо[m.swipe_id] : инфо[0];
    if (!инфо.length || !(показан && показан.send_date)) учесть(m.send_date);
  }
  return out;
}
/** Запомнить, какие ответы сейчас в чате (снимок до возможного удаления). */
export function запомнитьЧат(c = ctx()) {
  снимок = { id: idЧата(c), ключи: ключиОтветов(c && c.chat) };
}
/** Метка списка удалённых для кэшей: длина и последний ключ (у потолка длина не растёт). */
export function меткаУдалённых(c = ctx()) {
  const с = c && c.chatMetadata && c.chatMetadata[КЛЮЧ_УДАЛЁННЫХ];
  return Array.isArray(с) ? с.length + ':' + String(с[с.length - 1] || '') : '0';
}
/** Ключи ответов, которые игрок удалил в этом чате (Set). */
export function удалённыеЧата(c = ctx()) {
  const с = c && c.chatMetadata && c.chatMetadata[КЛЮЧ_УДАЛЁННЫХ];
  return new Set(Array.isArray(с) ? с.filter(к => typeof к === 'string') : []);
}
/**
 * После удаления сообщения или свайпа: ответы, что были в снимке и пропали, —
 * в список удалённых чата. Возвращает, сколько добавлено.
 */
export function отметитьУдалённые(c = ctx(), неявно = false) {
  if (!c || !Array.isArray(c.chat) || !c.chatMetadata) return 0;
  const id = idЧата(c);
  // Без события удаления (тот же чат перечитан после /delname): пустой чат
  // Таверна как раз перечитывает — снимок не трогаем.
  if (неявно && !c.chat.length && снимок.id === id && снимок.ключи.size) return 0;
  const сейчас = ключиОтветов(c.chat);
  const было = снимок.id === id ? снимок.ключи : null;
  снимок = { id, ключи: сейчас };
  if (!было) return 0;
  const новые = [...было].filter(к => !сейчас.has(к));
  if (!новые.length) return 0;
  // …и если не уцелел ни один прежний ответ, это другой чат под тем же
  // именем, а не удаление.
  if (неявно && новые.length === было.size) return 0;
  const список = Array.isArray(c.chatMetadata[КЛЮЧ_УДАЛЁННЫХ]) ? c.chatMetadata[КЛЮЧ_УДАЛЁННЫХ].filter(к => typeof к === 'string') : [];
  const есть = new Set(список);
  const добавить = новые.filter(к => !есть.has(к));
  if (!добавить.length) return 0;
  c.chatMetadata[КЛЮЧ_УДАЛЁННЫХ] = [...список, ...добавить].slice(-УДАЛЁННЫХ_НЕ_БОЛЬШЕ);
  try { if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced(); else if (typeof c.saveMetadata === 'function') c.saveMetadata(); } catch (_) { /* запишется со следующим сохранением */ }
  return добавить.length;
}

// Выгруженный ход (offload.js) — с полным HUD из файла, если тот загружен.
const текстСообщения = (m) => развернутьHUD(String((m && (m.mes ?? m.message)) || ''));
/**
 * Удалить свою летопись и её строку в указателе. Выбранную чужую не трогаем.
 * true — файл убран или его и не было.
 */
export async function убратьЛетопись() {
  const c = ctx();
  const имя = свойФайлЛетописи(c);
  return имя ? удалитьФайлЛетописи(имя) : false;
}
/** Чат переименовали (или летопись файл осталась другому чату): указатель помнит летописи по именам чатов. */
export async function переименоватьВУказателе(было, стало, файл = '') {
  if (!было || !стало || было === стало) return;
  const у = await прочитатьУказатель(), свои = Object.entries(у.летописи).filter(([к, о]) => о && о.чат === было && (!файл || к === файл)).map(([, о]) => о);
  if (!свои.length) return;
  for (const о of свои) о.чат = стало;
  const c = ctx(), заголовки = c && typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  await fetch('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: ФАЙЛ_УКАЗАТЕЛЯ, data: вBase64(JSON.stringify(у)) }) });
}
/** Удалить файл летописи и его строку в указателе. true — файла больше нет. */
export async function удалитьФайлЛетописи(имя) {
  if (!ИМЯ_ЛЕТОПИСИ.test(String(имя)) || имя === ФАЙЛ_УКАЗАТЕЛЯ) return false;
  const c = ctx();
  const заголовки = c && typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const з = кэш.get(имя);
  if (з) clearTimeout(з.таймер);
  const r = await fetch('/api/files/delete', { method: 'POST', headers: заголовки, body: JSON.stringify({ path: 'user/files/' + имя }) });
  if (!r.ok && r.status !== 404) throw new Error('файл ' + имя + ': HTTP ' + r.status);
  кэш.delete(имя);
  const указатель = await прочитатьУказатель();
  if (указатель && указатель.летописи && имя in указатель.летописи) {
    delete указатель.летописи[имя];
    await fetch('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: ФАЙЛ_УКАЗАТЕЛЯ, data: вBase64(JSON.stringify(указатель)) }) });
  }
  return true;
}

/** Выжимки всех ходов своей летописи. */
export async function выжимкиЛетописи() {
  const имя = свойФайлЛетописи();
  return имя ? [...(await запись(имя).загрузка).карта.values()] : [];
}

/**
 * Убрать из своей летописи то, что удалили из HUD. правка(выжимка) → новая
 * выжимка или null. Выбранная чужая летопись только читается и не меняется.
 */
export async function стеретьВЛетописи(правка) {
  const имя = свойФайлЛетописи();
  if (!имя) return;
  const карта = (await запись(имя).загрузка).карта;
  if (имя !== свойФайлЛетописи()) throw new Error('чат сменился');
  const новые = new Map();
  for (const [к, в] of карта) { const стало = правка(в, к); if (стало) новые.set(к, стало); }
  if (!новые.size) return;
  await дописатьВЛетопись(новые);
  if (имя !== свойФайлЛетописи()) throw new Error('чат сменился');
  if (!await сохранитьЛетописьСейчас()) throw new Error('Не удалось сохранить летопись');
}

/** Выжимка HUD сообщения (с музыкой хода, если она подобрана) или null.
 *  полный — текст с HUD из файла, если ход выгружен (offload.js). */
export function выжимкаСообщения(m, полный = текстСообщения(m)) {
  const блок = extractHudBlock(полный);
  if (!блок) return null;
  try { return выжимкаHUD(parseHUDComplex(блок), музыкаДляЛетописи(музыкаХода(m))); } catch (_) { return null; }
}

// Ход летописи с ростом из разобранного заново HUD, или null — добавить нечего.
function сРостом(был, в) {
  const ход = JSON.parse(JSON.stringify(был));
  let новое = false;
  const взять = (куда, откуда) => { for (const к of ['Рост', 'Возраст', 'Пол']) if (откуда && откуда[к] !== undefined && куда[к] === undefined) { куда[к] = откуда[к]; новое = true; } };
  if (в.user) { const игрок = ход.user || {}; взять(игрок, в.user); if (Object.keys(игрок).length) ход.user = игрок; }
  for (const ч of ход.characters || []) взять(ч, (в.characters || []).find(x => x['Имя'] === ч['Имя']));
  if (!ход.babies && в.babies) { ход.babies = в.babies; новое = true; }
  return новое ? ход : null;
}

/**
 * Пополнить летопись из чата: сообщения с HUD, которых в ней нет (или все с
 * индекса от). Разбор по кусочку в простое — длинный чат не держит ленту.
 */
export async function пополнитьЛетопись({ от = 0, все = false, сразу = false } = {}) {
  const c = ctx();
  const чат = c?.chat;
  const имя = свойФайлЛетописи(c);
  if (!Array.isArray(чат) || !имя) return;
  const карта = (await запись(имя).загрузка).карта;
  // Фоном — паузы на простое страницы, чтобы не дёргать ленту. сразу — человек
  // ждёт результата (кнопка «Разгрузить»): паузы только тянули бы время.
  const ждать = сразу ? () => Promise.resolve() : () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 1500 }) : setTimeout(r, 50)));
  const разобранные = [], новые = new Map();
  // Прежние ходы летописи роста не помнят. Пока HUD ещё в сообщениях, один раз дополняем:
  // уберут его — взять будет неоткуда. Отметка уедет на диск со следующим сохранением чата.
  const мета = c.chatMetadata, дополнить = !все && !от && мета && !мета[КЛЮЧ_РОСТА];
  // HUD выгружен в файл (offload.js) — без него роста оттуда не взять.
  const выгружен = () => чат.some(m => m && !m.is_user && текстСообщения(m).includes('[HUD_OFF:'));
  if (дополнить && выгружен()) { try { await подгрузитьЧат(чат); } catch (_) { /* отметку не ставим — попробуем в другой раз */ } }
  let разобрано = 0; // по счёту разборов, а не по номеру: чётные сообщения часто все свои
  const безРоста = (в) => ![в.user, ...(в.characters || []), ...(в.babies || [])].some(ч => ч && ч['Рост']);
  for (let i = Math.max(0, от); i < чат.length; i++) {
    const m = чат[i];
    // Скрытые из промпта (/hide — у них is_system) — тоже сюжет: архив их считает.
    if (!m || m.is_user) continue;
    const к = ключСообщения(m, i);
    запомнитьСвои([к], c);
    const т = текстДляСверки(m);
    виденныйТекст.set(m, т);
    const был = карта.get(к);
    if (!все && был && !(дополнить && безРоста(был))) continue;
    if (разобрано++ % 8 === 0) await ждать();
    if (свойФайлЛетописи() !== имя) return; // чат сменился посреди прохода
    const в = выжимкаСообщения(m);
    if (в) разобранные.push([к, m, т, в]);
  }
  // Проход долгий: пока он шёл, ход могли поправить, стереть или записать иначе. Сверяемся с тем, что есть сейчас.
  const живая = (await запись(имя).загрузка).карта;
  if (свойФайлЛетописи() !== имя) return;
  const вЧате = new Set(ctx()?.chat || []);
  for (const [к, m, т, в] of разобранные) {
    if (!вЧате.has(m)) continue;
    const свежая = текстДляСверки(m) === т ? в : выжимкаСообщения(m), есть = живая.get(к);
    // Ход уже записан — добавляем к нему только рост, остальное в нём не трогаем:
    // HUD в сообщении с тех пор мог стать короче, чем то, что помнит летопись.
    const запись1 = свежая && есть && !все ? (дополнить ? сРостом(есть, свежая) : null) : свежая;
    if (запись1) новые.set(к, запись1);
  }
  if (новые.size) await дописатьВЛетопись(новые);
  // «Дополнено» — только когда файл и правда записан и прочитать удалось всё.
  if (дополнить && !выгружен() && (!новые.size || await сохранитьЛетописьСейчас()) && ctx()?.chatMetadata === мета) мета[КЛЮЧ_РОСТА] = 1;
}

// Текст и свайп хода, который летопись уже видела. ✎ и «↶» пишут в ход без
// события Таверны (index.js шлёт только 'hud:written'), и правка дальше
// последних ходов — дата первого хода, от которой считается день сюжета, —
// в летопись не попадала. По 'hud:written' переписываем ходы с новым текстом.
const виденныйТекст = new WeakMap();
const текстДляСверки = (m) => (m && (m.swipe_id | 0)) + '|' + String((m && (m.mes ?? m.message)) || '');
async function пополнитьПравленные() {
  const c = ctx();
  const чат = c?.chat;
  const имя = свойФайлЛетописи(c);
  if (!Array.isArray(чат) || !имя) return;
  await запись(имя).загрузка;
  if (свойФайлЛетописи() !== имя) return; // чат сменился, пока грузилась летопись
  const новые = new Map();
  for (let i = 0; i < чат.length; i++) {
    const m = чат[i];
    if (!m || m.is_user || !виденныйТекст.has(m)) continue;
    const т = текстДляСверки(m);
    if (виденныйТекст.get(m) === т) continue;
    виденныйТекст.set(m, т);
    const в = выжимкаСообщения(m);
    if (в) новые.set(ключСообщения(m, i), в);
  }
  if (новые.size) await дописатьВЛетопись(новые);
}
let правленыеТаймер = 0;
/** Ходы, переписанные ✎ / «↶», — в летопись (через миг: правка пишет пачкой). */
export function летописьПослеПравки() {
  clearTimeout(правленыеТаймер);
  правленыеТаймер = setTimeout(() => пополнитьПравленные().catch(() => {}), 400);
}

/** Подписки: открыли чат — пополнить фоном; ответ, свайп, правка — хвост. */
export function подключитьЛетопись() {
  const c = ctx();
  const es = c?.eventSource, et = c?.event_types || c?.eventTypes;
  if (!es || !et) return;
  const хвост = () => { const n = (ctx()?.chat || []).length; setTimeout(() => пополнитьЛетопись({ от: n - 6, все: true }).catch(() => {}), 1200); };
  for (const имя of ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED']) if (et[имя]) es.on(et[имя], хвост);
  if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, () => setTimeout(() => пополнитьЛетопись().catch(() => {}), 4000));
  setTimeout(() => пополнитьЛетопись().catch(() => {}), 6000);
  if (!подключитьЛетопись.правки) {
    подключитьЛетопись.правки = true;
    try { document.addEventListener('hud:written', летописьПослеПравки); } catch (_) { /* не в браузере */ }
  }
  // Снимок ответов — на каждом событии чата; удалили — сразу, пока ничего
  // другого не успело его обновить, сверяем со снимком.
  // Снимок сверяем на каждом событии: /delname вырезает ответы без события
  // удаления и перечитывает чат — пропавшие ответы тоже удалены (другой чат —
  // снимок чужой, просто новый снимок).
  const снять = () => { try { отметитьУдалённые(ctx(), true); } catch (_) { /* в следующий раз */ } };
  for (const имя of ['CHAT_CHANGED', 'MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'GENERATION_ENDED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED']) if (et[имя]) es.on(et[имя], снять);
  for (const имя of ['MESSAGE_DELETED', 'MESSAGE_SWIPE_DELETED']) if (et[имя]) es.on(et[имя], () => { try { отметитьУдалённые(); } catch (e) { console.warn('[TavernOS HUD] удалённые ходы', e); } });
  снять();
}
