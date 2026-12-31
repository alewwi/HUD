// hud-manager/offload.js
//
// «Разгрузить чат»: полные блоки HUD старых ходов и неактивных свайпов
// уезжают в файлы Таверны, а в сообщении на месте блока остаётся метка со
// сводкой хода (hud-block.js: [HUD_OFF:ключ] сводка [/HUD_OFF]). Туда же —
// прошлые версии HUD для «↶» у этих ходов (метка без сводки): каждая — целый
// HUD, в длинном чате они весили четверть файла.
//
// Зачем. Таверна при каждом сохранении переписывает файл чата целиком и
// делает с него бэкап. В длинном чате HUD — бо́льшая часть файла: полные
// блоки в старых ответах, в каждом свайпе и ещё раз в extra.display_text
// (копия сообщения, которую ведут другие расширения). Модель старые HUD всё
// равно получает сводками, а полный блок нужен только экрану.
//
// Ничего не теряется:
//  • ключ — хэш самого блока, файл — по персонажу (или группе): одинаковые
//    HUD в копиях и ветках чата лежат один раз, ветки видят те же блоки;
//  • сначала файл пишется и перечитывается, и только если в нём всё на месте,
//    меняются сообщения; летопись (архив по истории) дописывается заранее;
//  • загруженные блоки читатели получают через развернутьHUD(): быт, перенос
//    списков, летопись и архив видят полный HUD, как до разгрузки;
//  • в запросе метка становится обычной [HUD_SUMMARY] (index.js, перехват);
//  • «Вернуть HUD в чат» ставит блоки на место, свайп на выгруженный вариант
//    возвращает его HUD сам, сводка хода в ленте — кнопкой.
//
// Файлы: user/files/hud-offload-<персонаж>-<0…f>.json, 16 кусков по первой
// цифре ключа: при возврате одного хода читается одна шестнадцатая.

import { hudБлоки, extractHudBlock, заглушкиHUD, заглушкаHUD, развернутьЗаглушки, естьЗаглушкаHUD } from './hud-block.js?v=23.91.39-species.1';

import { settings } from './settings.js?v=23.91.39-species.1';
import { сохранитьЧат } from './chat-save.js?v=23.91.39-species.1';

const ctx = () => { try { return window.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };

// Сколько последних сообщений разгрузка не трогает, решает игрок
// (settings.offloadKeep); 40 — только пока число не задано.
const ОСТАВИТЬ_СООБЩЕНИЙ = 40;
// Свайпы последних двух сообщений ещё листают — их тоже не трогаем. Игрок
// поставил меньше двух — значит, и здесь меньше: 0 — это «вынести всё».
const свайпыНеТрогать = (оставить) => Math.min(2, оставить);

let связь = null;   // index.js: сводкаHUD, перерисовка

// --- Ключи --------------------------------------------------------------------
// cyrb53: 53 бита без crypto.subtle (его нет на телефоне по http://192.168…).
function хэш53(str, соль = 0) {
  let h1 = 0xdeadbeef ^ соль, h2 = 0x41c6ce57 ^ соль;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
/**
 * Ключ блока: цифра куска (0…f) и хэш. соль — на случай совпадения хэшей:
 * хэш с солью другой, а кусок тот же (он от хэша без соли).
 */
export function ключБлока(текст, соль = 0) {
  const s = String(текст || '');
  return (хэш53(s) % 16).toString(16) + хэш53(s, соль).toString(36);
}

// --- Хранилище ----------------------------------------------------------------
const блоки = new Map();      // ключ → полный текст блока (всё загруженное)
const куски = new Map();      // имя файла → Promise загрузки
const ненайденные = new Set(); // ключи, которых нет и в файлах (чат скопировали без них)

/** Основа имени файлов: персонаж открытого чата (по аватару) или группа. */
export function основаХранилища(c = ctx()) {
  if (!c) return null;
  const персонаж = c.characters && c.characterId !== undefined && c.characterId !== null ? c.characters[c.characterId] : null;
  const id = c.groupId ? 'g-' + c.groupId : персонаж && персонаж.avatar ? String(персонаж.avatar).replace(/\.[a-z0-9]+$/i, '') : '';
  if (!id) return null;
  // В имени файла Таверна пускает только латиницу, цифры, _ и -.
  const чисто = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  return 'hud-offload-' + (чисто === id ? чисто : чисто + '-' + хэш53(id).toString(36));
}
// Под какими именами лежат блоки этого чата. Имя файлов — от аватара, а его меняет
// переименование персонажа и переход чата в группу: записанное в шапке чата имя остаётся.
const ГДЕ_ЛЕЖАТ = 'tavernosHudOffload';
const шапка = (c) => (c && (c.chatMetadata || c.chat_metadata)) || null;
function прежниеОсновы(c = ctx()) {
  const с = шапка(c)?.[ГДЕ_ЛЕЖАТ];
  return Array.isArray(с) ? с.filter(о => typeof о === 'string' && /^hud-offload-[\w-]+$/.test(о)) : [];
}
function запомнитьОснову(основа, c = ctx()) {
  const м = шапка(c);
  if (м && основа && !прежниеОсновы(c).includes(основа)) м[ГДЕ_ЛЕЖАТ] = [...прежниеОсновы(c), основа];
}
const файлКуска = (основа, кусок) => основа + '-' + кусок + '.json';

async function прочитатьКусок(имя) {
  const r = await fetch('/user/files/' + имя, { cache: 'no-store' });
  if (r.status === 404) return { v: 1, блоки: {} };
  if (!r.ok) throw new Error('файл ' + имя + ': HTTP ' + r.status);
  const д = await r.json();
  return д && д.блоки && typeof д.блоки === 'object' ? д : { v: 1, блоки: {} };
}
function запомнить(д) { for (const [к, т] of Object.entries(д.блоки)) if (typeof т === 'string') блоки.set(к, т); return д; }
function загрузитьКусок(имя, заново = false) {
  if (!заново && куски.has(имя)) return куски.get(имя);
  const п = прочитатьКусок(имя).then(запомнить);
  // Неудачная загрузка не запоминается: в следующий раз попробуем снова.
  п.catch(() => { if (куски.get(имя) === п) куски.delete(имя); });
  куски.set(имя, п);
  return п;
}

// UTF-8 → base64 кусками: btoa на всю строку упирается в размер стека.
function вBase64(s) {
  const байты = new TextEncoder().encode(s);
  let out = '';
  for (let i = 0; i < байты.length; i += 0x8000) out += String.fromCharCode.apply(null, байты.subarray(i, i + 0x8000));
  return btoa(out);
}
async function записатьКусок(имя, д) {
  const c = ctx();
  const заголовки = c && typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const r = await fetch('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: имя, data: вBase64(JSON.stringify(д)) }) });
  if (!r.ok) throw new Error('файл ' + имя + ' не записался: HTTP ' + r.status);
}

/** Сколько блоков уже загружено: кэшам разборов — метка «пора перечитать». */
export const загруженоБлоков = () => блоки.size;

/** Текст с метками разгрузки → с полными блоками там, где они загружены.
 *  только — ключи, которые разворачивать; без него — все. */
export function развернутьHUD(текст, только = null) {
  if (!естьЗаглушкаHUD(текст)) return текст;
  return развернутьЗаглушки(текст, ({ ключ }) => (только && !только.has(ключ) ? null : блоки.get(ключ) ?? null));
}

/**
 * Последние «сколько» HUD — полными блоками, даже если их выгрузили: для
 * запроса к модели. чат — копии сообщений, текст в поле «поле» меняется на
 * месте. Метки раньше этих остаются метками: в запросе они станут сводками.
 */
export function развернутьПоследниеHUD(чат, сколько, поле = 'mes') {
  if (!Array.isArray(чат)) return;
  for (let i = чат.length - 1, было = 0; i >= 0 && было < сколько; i--) {
    const m = чат[i];
    if (!m || typeof m[поле] !== 'string' || !m[поле].includes('[')) continue;
    const меток = заглушкиHUD(m[поле]).length;
    было += меток + hudБлоки(m[поле]).length;
    if (меток) m[поле] = развернутьHUD(m[поле]);
  }
}

// --- Где в сообщении лежит HUD ------------------------------------------------
// Ячейка — один текст сообщения: mes, свайп или display_text у сообщения и у
// свайпа. { взять, поставить, активная } — активная: то, что видно сейчас.
export function ячейки(m) {
  const out = [];
  if (!m || typeof m !== 'object') return out;
  const sid = Array.isArray(m.swipes) && Number.isInteger(m.swipe_id) ? m.swipe_id : -1;
  const поле = (о, к, активная, путь) => { if (о && typeof о === 'object' && typeof о[к] === 'string') out.push({ взять: () => о[к], поставить: (т) => { о[к] = т; }, активная, путь }); };
  поле(m, 'mes', true, sid >= 0 ? 'mes:' + sid : 'mes');
  поле(m.extra, 'display_text', true, sid >= 0 ? 'active-display:' + sid : 'display');
  if (Array.isArray(m.swipes)) m.swipes.forEach((_, k) => поле(m.swipes, k, k === sid, 'swipe:' + k));
  if (Array.isArray(m.swipe_info)) m.swipe_info.forEach((и, k) => поле(и && и.extra, 'display_text', k === sid, 'display:' + k));
  return out;
}

/**
 * Прошлые версии HUD для «↶» (index.js, extra.hud_versions) — тоже ячейки:
 * каждая версия — целый HUD, а в старых ходах их никто не открывает. Лежат у
 * сообщения и у каждого свайпа; один и тот же массив в обоих местах — одна
 * ячейка. Отдельно от ячейки(): удаление пунктов (hud-erase.js) обходит
 * версии своим путём.
 */
export function ячейкиВерсий(m) {
  const out = [];
  if (!m || typeof m !== 'object') return out;
  const sid = Array.isArray(m.swipes) && Number.isInteger(m.swipe_id) ? m.swipe_id : -1;
  const видели = new Set();
  const из = (e, активная, путь) => {
    if (!e || typeof e !== 'object' || !Array.isArray(e.hud_versions)) return;
    e.hud_versions.forEach((v, k) => {
      if (!v || typeof v !== 'object' || typeof v.hud !== 'string' || видели.has(v)) return;
      видели.add(v);
      out.push({ взять: () => v.hud, поставить: (т) => { v.hud = т; }, активная, путь: путь + ':' + k, версия: true });
    });
  };
  из(m.extra, true, 'version');
  if (Array.isArray(m.swipe_info)) m.swipe_info.forEach((и, k) => из(и && и.extra, k === sid, 'version-' + k));
  return out;
}
const всеЯчейки = (m) => [...ячейки(m), ...ячейкиВерсий(m)];

/** Ключи всех меток в сообщениях (и в их версиях «↶»). */
export function ключиВЧате(чат) {
  const ключи = new Set();
  for (const m of чат || []) for (const я of всеЯчейки(m)) for (const з of заглушкиHUD(я.взять())) ключи.add(з.ключ);
  return ключи;
}

/** Загрузить куски с блоками для этих ключей. Возвращает, скольких блоков нет. */
export async function подгрузитьКлючи(ключи, { заново = false } = {}) {
  const основа = основаХранилища();
  if (!основа || !ключи.size) return 0;
  const взять = (о, список) => Promise.all([...new Set(список.map(к => к[0]))].map(к => загрузитьКусок(файлКуска(о, к), заново).catch(e => console.warn('[TavernOS HUD] разгрузка:', e))));
  await взять(основа, [...ключи].filter(к => заново || !блоки.has(к)));
  for (const о of прежниеОсновы()) {
    const нет = [...ключи].filter(к => !блоки.has(к));
    if (!нет.length) break;
    if (о !== основа) await взять(о, нет);
  }
  const нет = [...ключи].filter(к => !блоки.has(к));
  for (const к of нет) ненайденные.add(к);
  return нет.length;
}
/** Блоки этого текста ещё не искали в файлах: карточка рисуется раньше загрузки. */
export const ждётБлоков = (текст) => естьЗаглушкаHUD(текст) && заглушкиHUD(текст).some(з => !блоки.has(з.ключ) && !ненайденные.has(з.ключ));
/** Сколько выгруженных HUD чата не нашлось в файлах: чат разгрузили на другом
 *  устройстве и перенесли без них. Пока не искали — не считаются. */
export const безФайла = (чат) => [...ключиВЧате(чат)].filter(к => ненайденные.has(к) && !блоки.has(к)).length;
/** Копия сообщений с полными HUD вместо меток — для файла. → { чат, нет } */
export async function чатСПолнымиHUD(чат) {
  const копия = JSON.parse(JSON.stringify(чат));
  await подгрузитьКлючи(ключиВЧате(копия));
  let нет = 0;
  for (const m of копия) нет += вернутьВСообщении(m).нет;
  return { чат: копия, нет };
}
/** Загрузить всё, что нужно меткам открытого чата. */
export const подгрузитьЧат = (чат = ctx()?.chat) => подгрузитьКлючи(ключиВЧате(чат));
/** Перед запросом к модели: чат только что открыли, и блоки ещё в файле, — дождаться их. */
export async function дождатьсяБлоков(чат = ctx()?.chat) {
  // И те, что не прочитались в прошлый раз (сеть): нет самого файла — он помнится
  // пустым, и второй раз его не просят.
  if (!Array.isArray(чат) || !чат.some(m => m && заглушкиHUD(m.mes).some(з => !блоки.has(з.ключ)))) return;
  try { await подгрузитьЧат(чат); } catch (e) { console.warn('[TavernOS HUD] разгрузка: блоки к запросу', e); }
}

// --- Разгрузить -----------------------------------------------------------------
const текстАктивный = (m) => развернутьHUD(String((Array.isArray(m?.swipes) && typeof m.swipes[m.swipe_id] === 'string' ? m.swipes[m.swipe_id] : m?.mes) || ''));

/**
 * Что уйдёт в файл: [{ ячейка, блоки: [{ index, length, full, ключ, сводка }] }].
 * Чистый расчёт, сообщения не меняет. сводка(блок, прошлый) — сводка хода.
 */
export function планРазгрузки(чат, { оставить = ОСТАВИТЬ_СООБЩЕНИЙ, сводка = () => '' } = {}) {
  const план = [];
  if (!Array.isArray(чат)) return план;
  let прошлый = '';
  const сводки = new Map();
  for (let i = 0; i < чат.length; i++) {
    const m = чат[i];
    if (!m || m.is_user) continue;
    const старое = i < чат.length - оставить;
    const свайпы = i < чат.length - свайпыНеТрогать(оставить);
    if (старое || свайпы) {
      for (const я of всеЯчейки(m)) {
        if (я.активная ? !старое : !свайпы) continue;
        const найдено = hudБлоки(я.взять());
        if (!найдено.length) continue;
        // Версия «↶» в запрос не идёт — сводка ей ни к чему, метка пустая.
        план.push({ номер: i, ячейка: я, блоки: найдено.map(б => {
          if (!я.версия && !сводки.has(б.full)) { let с = ''; try { с = сводка(б.full, прошлый) || ''; } catch (_) { с = ''; } сводки.set(б.full, с); }
          return { index: б.index, length: б.length, full: б.full, ключ: ключБлока(б.full), сводка: я.версия ? '' : сводки.get(б.full) };
        }) });
      }
    }
    const свой = extractHudBlock(текстАктивный(m));
    if (свой) прошлый = свой;
  }
  return план;
}

/** Текст ячейки с метками вместо блоков (с конца — индексы не съезжают). */
function сМетками(текст, найдено) {
  let s = текст;
  for (const б of [...найдено].sort((а, б2) => б2.index - а.index)) s = s.slice(0, б.index) + заглушкаHUD(б.ключ, б.сводка) + s.slice(б.index + б.length);
  return s;
}

/** Сколько вынесет разгрузка: { ячеек, блоков, байт } — без записи. */
export function оценитьРазгрузку(чат = ctx()?.chat, опции = {}) {
  const план = планРазгрузки(чат, опции);
  let блоков = 0, байт = 0;
  for (const п of план) for (const б of п.блоки) { блоков++; байт += б.full.length - заглушкаHUD(б.ключ, б.сводка).length; }
  return { ячеек: план.length, блоков, байт };
}

/**
 * Блоки — в файл: записи [{ ключ, full }]. Кусок читаем свежим прямо перед
 * записью (его мог дописать другой чат того же персонажа или другое
 * устройство) и перечитываем после. При совпадении хэшей у другого текста
 * ключ записи меняется на ключ с солью (кусок тот же).
 */
async function блокиВФайл(основа, записи) {
  const поКускам = new Map();
  for (const б of записи) {
    if (!поКускам.has(б.ключ[0])) поКускам.set(б.ключ[0], new Map());
    поКускам.get(б.ключ[0]).set(б.ключ, б);
  }
  // Куски — разные файлы, а ключ с солью остаётся в своём куске: их можно писать
  // разом. По очереди 16 кругов «прочитать → записать → перечитать» шли секунду.
  await Promise.all([...поКускам].map(async ([кусок, нужные]) => {
    const имя = файлКуска(основа, кусок);
    const д = await прочитатьКусок(имя);
    let изменён = false;
    for (const [ключ, б] of нужные) {
      let к = ключ, соль = 0;
      while (д.блоки[к] !== undefined && д.блоки[к] !== б.full) к = ключБлока(б.full, ++соль);
      if (к !== ключ) записи.forEach(x => { if (x.full === б.full) x.ключ = к; });
      if (д.блоки[к] !== б.full) { д.блоки[к] = б.full; изменён = true; }
    }
    if (изменён) {
      д.v = 1; д.обновлено = Date.now();
      await записатьКусок(имя, д);
    }
    const проверка = await прочитатьКусок(имя);
    for (const б of записи) {
      if (б.ключ[0] === кусок && проверка.блоки[б.ключ] !== б.full) throw new Error('файл ' + имя + ' записался не полностью');
    }
    запомнить(проверка);
    куски.set(имя, Promise.resolve(проверка));
  }));
}

/**
 * Правка выгруженных блоков (hud-erase.js). правка(блок) → новый блок или тот
 * же. Новые блоки пишутся в файл под своими ключами; прежние остаются: их
 * могут читать ветки чата. Возвращает функцию: текст с прежними метками →
 * текст с новыми; в её свойстве метки — [новый ключ, прежний ключ, прежняя
 * сводка] для возврата. Сообщения здесь не меняются.
 */
export async function подготовитьВыгруженные(чат, правка, сводка = () => '', требоватьВсе = false) {
  const ключи = ключиВЧате(чат);
  const замены = new Map();
  if (ключи.size) {
    const пропущено = await подгрузитьКлючи(ключи);
    if (пропущено && требоватьВсе) throw new Error('Не удалось прочитать все выгруженные HUD. Проверьте доступ к файлам чата и повторите правку.');
    for (const к of ключи) {
      const было = блоки.get(к);
      if (было === undefined) continue;
      const стало = правка(было, к);
      if (стало === было) continue;
      let с = ''; try { с = сводка(стало, '') || ''; } catch (_) { с = ''; }
      замены.set(к, { ключ: ключБлока(стало), full: стало, сводка: с });
    }
  }
  if (замены.size) {
    const основа = основаХранилища();
    if (!основа) throw new Error('чат не открыт');
    await блокиВФайл(основа, [...замены.values()]);
  }
  const заменить = (текст) => (замены.size ? развернутьЗаглушки(текст, ({ ключ }) => { const з = замены.get(ключ); return з ? заглушкаHUD(з.ключ, з.сводка) : null; }) : текст);
  const сводки = new Map();
  if (замены.size) for (const m of чат) for (const я of ячейки(m)) for (const з of заглушкиHUD(я.взять())) if (замены.has(з.ключ)) сводки.set(з.ключ, з.сводка);
  заменить.метки = [...замены].map(([прежний, з]) => [з.ключ, прежний, сводки.get(прежний) || '']);
  return заменить;
}

/**
 * Разгрузить открытый чат. Возвращает { сообщений, блоков, байт }; при ошибке
 * бросает — и тогда сообщения не тронуты.
 */
export async function разгрузитьЧат({ оставить = ОСТАВИТЬ_СООБЩЕНИЙ } = {}) {
  const c = ctx();
  const чат = c && Array.isArray(c.chat) ? c.chat : null;
  const основа = основаХранилища(c);
  if (!чат || !основа) throw new Error('чат не открыт');
  const idЧата = typeof c.getCurrentChatId === 'function' ? c.getCurrentChatId() : c.chatId;
  const длина = чат.length;
  const сводка = (блок, прошлый) => (связь && typeof связь.сводкаHUD === 'function' ? связь.сводкаHUD(блок, прошлый) : '');
  const план = планРазгрузки(чат, { оставить, сводка });
  if (!план.length) return { сообщений: 0, блоков: 0, байт: 0, номера: [] };

  // 1. Летопись — до разгрузки: архив по истории берёт из неё ходы, если
  //    файла с блоками почему-то не окажется.
  const Л = await import('./chronicle-store.js?v=23.91.39-species.1');
  const { ключСообщения } = await import('./chronicle.js?v=23.91.39-species.1');
  await Л.пополнитьЛетопись({ все: true, сразу: true });
  if (!(await Л.сохранитьЛетописьСейчас())) throw new Error('летопись не сохранилась');
  const летопись = await Л.летописьЧата();
  for (let i = 0; i < длина - оставить; i++) {
    const m = чат[i];
    if (!m || m.is_user || !Л.выжимкаСообщения(m)) continue;
    if (!летопись.has(ключСообщения(m, i))) throw new Error('в летописи нет хода ' + i);
  }

  // 2. Блоки — в файл, кусками.
  await блокиВФайл(основа, план.flatMap(п => п.блоки));

  // 3. Только теперь — сообщения. Пока писались файлы, чат могли сменить.
  return вписатьМетки(план, { чат, длина, idЧата, основа });
}
/** Метки на место вынесенных блоков — если чат тот же, что при расчёте. */
async function вписатьМетки(план, { чат, длина, idЧата, основа }) {
  const сейчас = ctx();
  const idСейчас = сейчас && (typeof сейчас.getCurrentChatId === 'function' ? сейчас.getCurrentChatId() : сейчас.chatId);
  if (!сейчас || сейчас.chat !== чат || idСейчас !== idЧата || чат.length !== длина) throw new Error('чат изменился, пока писался файл');
  const тронутые = new Set();
  let блоков = 0, байт = 0;
  for (const п of план) {
    const было = п.ячейка.взять();
    // Текст ячейки поменялся с расчёта (правка, свайп) — эту ячейку пропускаем.
    if (!п.блоки.every(б => было.slice(б.index, б.index + б.length) === б.full)) continue;
    const стало = сМетками(было, п.блоки);
    п.ячейка.поставить(стало);
    тронутые.add(п.номер);
    блоков += п.блоки.length; байт += было.length - стало.length;
  }
  if (блоков) { запомнитьОснову(основа, сейчас); await сохранитьЧат(сейчас); }
  return { сообщений: тронутые.size, блоков, байт, номера: [...тронутые] };
}

// --- Прошлые версии «↶» отдельно ----------------------------------------------------
// Перед каждой правкой и перегенерацией прежний HUD целиком остаётся в сообщении, и ещё
// раз — в swipe_info его свайпа. В чате, где HUD часто правят, это половина файла, а
// «Разгрузить чат» последние сообщения не трогает (settings.offloadKeep). Здесь — только версии, а сколько
// последних ответов оставить как есть, решает игрок (settings.versionsKeep).

/** Номера ответов, версии которых можно убирать: все, кроме последних «оставить». */
function ответыДляВерсий(чат, оставить) {
  const ответы = [];
  (Array.isArray(чат) ? чат : []).forEach((m, i) => { if (m && !m.is_user) ответы.push(i); });
  const n = Math.max(0, Math.floor(Number(оставить) || 0));
  return n ? ответы.slice(0, -n) : ответы;
}
// Списки версий сообщения: [{ e — extra с hud_versions, свайп }]. Общий массив — один раз.
function спискиВерсий(m) {
  const sid = Array.isArray(m.swipes) && Number.isInteger(m.swipe_id) ? m.swipe_id : 0;
  const out = [];
  const взять = (e, свайп) => { if (e && typeof e === 'object' && Array.isArray(e.hud_versions)) out.push({ e, свайп }); };
  взять(m.extra, sid);
  if (Array.isArray(m.swipe_info)) m.swipe_info.forEach((и, k) => взять(и && и.extra, k));
  return { sid, списки: out };
}
const текстВарианта = (m, свайп, sid) => String((Array.isArray(m.swipes) && typeof m.swipes[свайп] === 'string' ? m.swipes[свайп] : свайп === sid ? m.mes : '') || '');
const версияСHUD = (v) => !!v && typeof v === 'object' && typeof v.hud === 'string';
// В варианте ответа HUD нет (вырезан, а новый не создался): последняя версия — единственная
// копия, её возвращает «↶ Вернуть HUD». Такую не удаляем никогда.
const безСвоегоHUD = (m, свайп, sid) => { const т = текстВарианта(m, свайп, sid); return !hudБлоки(т).length && !естьЗаглушкаHUD(т); };

const кодер = new TextEncoder();
/** Версии списка, которые удаление не тронет: последние «копий» (settings.versionsLeave). */
const последниеВерсии = (версии, копий) => { const n = Math.max(0, Math.floor(Number(копий) || 0)); return new Set(n ? версии.slice(-n) : []); };
/**
 * Что можно убрать: { версий, байт — столько уйдёт из файла чата при удалении,
 * вынести, байтВынести — то же для «унести в файл», оставлено — версий в последних
 * ответах, единственных — их не удаляем, сохранится — оставит число «копий» у ответа }.
 * Ничего не меняет.
 */
export function оценитьВерсии(чат = ctx()?.chat, оставить = 0, копий = 0) {
  const можно = new Set(ответыДляВерсий(чат, оставить));
  const итог = { версий: 0, байт: 0, вынести: 0, байтВынести: 0, оставлено: 0, единственных: 0, сохранится: 0 };
  const веса = new Map();   // копия в swipe_info — тот же текст
  const вес = (hud) => { if (!веса.has(hud)) веса.set(hud, кодер.encode(JSON.stringify(hud)).length); return веса.get(hud); };
  (Array.isArray(чат) ? чат : []).forEach((m, i) => {
    if (!m || m.is_user) return;
    const { sid, списки } = спискиВерсий(m);
    const свайпы = new Set();
    for (const { e, свайп } of списки) {
      const первая = !свайпы.has(свайп); свайпы.add(свайп);   // вторая копия того же списка — в вес, но не в счёт
      const версии = e.hud_versions.filter(версияСHUD);
      if (!версии.length) continue;
      if (!можно.has(i)) { if (первая) итог.оставлено += версии.length; continue; }
      const единственная = безСвоегоHUD(m, свайп, sid) ? версии.at(-1) : null;
      const последние = последниеВерсии(версии, копий);
      for (const v of версии) {
        const б = вес(v.hud), полная = !естьЗаглушкаHUD(v.hud);
        if (полная) { if (первая) итог.вынести++; итог.байтВынести += б; }
        if (последние.has(v)) { if (первая) итог.сохранится++; continue; }
        if (v === единственная) { if (первая) итог.единственных++; continue; }
        if (первая) итог.версий++;
        итог.байт += б;
      }
    }
  });
  return итог;
}

/** Удалить версии «↶» насовсем и сохранить чат. → { версий, байт, номера } */
export async function удалитьВерсии(оставить, копий = 0) {
  const c = ctx();
  const чат = c && Array.isArray(c.chat) ? c.chat : null;
  if (!чат) throw new Error('чат не открыт');
  const { версий, байт } = оценитьВерсии(чат, оставить, копий);
  const номера = [];
  for (const i of ответыДляВерсий(чат, оставить)) {
    const m = чат[i];
    const { sid, списки } = спискиВерсий(m);
    let было = false;
    for (const { e, свайп } of списки) {
      const версии = e.hud_versions.filter(версияСHUD);
      const единственная = безСвоегоHUD(m, свайп, sid) ? версии.at(-1) : null;
      const последние = последниеВерсии(версии, копий);
      // Статистика чата считает по версиям перегенерации, сделанные до появления точных меток:
      // от таких остаются время и подпись, без самого HUD.
      const метки = Array.isArray(e.hud_gens) ? e.hud_gens.map(Number).filter(Number.isFinite) : [];
      const граница = метки.length ? Math.min(...метки) : Infinity;
      const осталось = e.hud_versions.map(v => {
        if (!версияСHUD(v) || v === единственная || последние.has(v)) return v;
        было = true;
        return v.note === 'до перегенерации' && Number(v.when) < граница ? { when: v.when, note: v.note } : null;
      }).filter(Boolean);
      if (осталось.length) e.hud_versions = осталось; else delete e.hud_versions;
    }
    if (было) номера.push(i);
  }
  if (номера.length) await сохранитьЧат(c);
  return { версий, байт, номера };
}

/**
 * Унести версии «↶» в файл: в сообщении остаётся метка, и «↶» работает как прежде.
 * → { версий, байт, номера }; при ошибке бросает — и тогда сообщения не тронуты.
 */
export async function унестиВерсии(оставить) {
  const c = ctx();
  const чат = c && Array.isArray(c.chat) ? c.chat : null;
  const основа = основаХранилища(c);
  if (!чат || !основа) throw new Error('чат не открыт');
  const idЧата = typeof c.getCurrentChatId === 'function' ? c.getCurrentChatId() : c.chatId;
  const { вынести, байтВынести } = оценитьВерсии(чат, оставить);
  const план = [];
  for (const номер of ответыДляВерсий(чат, оставить)) {
    for (const ячейка of ячейкиВерсий(чат[номер])) {
      const найдено = hudБлоки(ячейка.взять());
      if (найдено.length) план.push({ номер, ячейка, блоки: найдено.map(б => ({ index: б.index, length: б.length, full: б.full, ключ: ключБлока(б.full), сводка: '' })) });
    }
  }
  if (!план.length) return { версий: 0, байт: 0, номера: [] };
  await блокиВФайл(основа, план.flatMap(п => п.блоки));
  const { номера } = await вписатьМетки(план, { чат, длина: чат.length, idЧата, основа });
  return { версий: вынести, байт: байтВынести, номера };
}

/** Кнопки «↶» на карточках этих ответов — по новому числу версий, без перерисовки. */
export function обновитьКнопкиВерсий(номера) {
  try { связь?.обновитьКнопкиВерсий?.(номера); } catch (e) { console.warn('[TavernOS HUD] кнопка «↶»', e); }
}


// --- Вернуть ----------------------------------------------------------------------
/** Метки сообщения → полные блоки. Возвращает { вернуто, нет }. Блоки уже загружены. */
function вернутьВСообщении(m) {
  let вернуто = 0, нет = 0;
  for (const я of всеЯчейки(m)) {
    const т = я.взять();
    if (!естьЗаглушкаHUD(т)) continue;
    я.поставить(развернутьЗаглушки(т, ({ ключ }) => { const б = блоки.get(ключ); if (б === undefined) { нет++; return null; } вернуто++; return б; }));
  }
  return { вернуто, нет };
}

/** Вернуть HUD во весь открытый чат. { сообщений, блоков, нет } */
export async function вернутьHUDВЧат() {
  const c = ctx();
  const чат = c && Array.isArray(c.chat) ? c.chat : null;
  if (!чат) throw new Error('чат не открыт');
  const ключи = ключиВЧате(чат);
  if (!ключи.size) return { сообщений: 0, блоков: 0, нет: 0, номера: [] };
  await подгрузитьКлючи(ключи, { заново: true });
  if (ctx()?.chat !== чат) throw new Error('чат сменился');
  let сообщений = 0, блоковВсего = 0, нетВсего = 0;
  const номера = [];
  чат.forEach((m, i) => {
    const { вернуто, нет } = вернутьВСообщении(m);
    if (вернуто) { сообщений++; номера.push(i); }
    блоковВсего += вернуто; нетВсего += нет;
  });
  if (блоковВсего) await сохранитьЧат(c);
  return { сообщений, блоков: блоковВсего, нет: нетВсего, номера };
}

/** Вернуть HUD одного сообщения (кнопка на сводке, свайп). true — вернулся. */
export async function вернутьHUDСообщения(номер) {
  const c = ctx();
  const чат = c && Array.isArray(c.chat) ? c.chat : null;
  const m = чат && чат[номер];
  if (!m) return false;
  const ключи = new Set();
  for (const я of всеЯчейки(m)) for (const з of заглушкиHUD(я.взять())) ключи.add(з.ключ);
  if (!ключи.size) return false;
  await подгрузитьКлючи(ключи);
  if (ctx()?.chat !== чат || чат[номер] !== m) return false;
  const { вернуто } = вернутьВСообщении(m);
  if (!вернуто) return false;
  await сохранитьЧат(c);
  if (связь && typeof связь.обновитьСообщение === 'function') связь.обновитьСообщение(номер, m);
  return true;
}

/**
 * Перерисовать изменённые сообщения после разгрузки или возврата. false — не
 * вышло (нет связи с index.js): тогда остаётся перезагрузить чат.
 */
export async function перерисоватьСообщения(номера) {
  if (!связь || typeof связь.перерисоватьСообщения !== 'function') return false;
  try { return (await связь.перерисоватьСообщения(номера)) !== false; } catch (e) { console.warn('[TavernOS HUD] разгрузка: перерисовка', e); return false; }
}

// --- Убрать файлы -----------------------------------------------------------------
const заголовкиЗапроса = (c) => (c && typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' });

/**
 * Чаты этого персонажа или группы, где ещё есть метки разгрузки. Ищет сервер
 * Таверны: телефон не скачивает чаты. Поиск смотрит только видимый текст, поэтому
 * перед удалением файлов — ещё и чатыСМеткамиВСвайпах.
 */
export async function чатыСМетками(c = ctx()) {
  const персонаж = c && c.characters && c.characterId !== undefined && c.characterId !== null ? c.characters[c.characterId] : null;
  if (!c || (!c.groupId && !персонаж)) return [];
  const r = await fetch('/api/chats/search', { method: 'POST', headers: заголовкиЗапроса(c), body: JSON.stringify({ query: '[HUD_OFF:', avatar_url: персонаж && персонаж.avatar, group_id: c.groupId || undefined }) });
  if (!r.ok) throw new Error('поиск по чатам: HTTP ' + r.status);
  const д = await r.json();
  return (Array.isArray(д) ? д : []).map(ч => String(ч.file_name || '').replace(/\.jsonl$/, '')).filter(Boolean);
}

/**
 * Первый чат, где выгружены одни неактивные свайпы: поиск Таверны их не видит, а без
 * файлов эти HUD пропали бы навсегда. Читаем чаты по одному; не прочитался — ошибка.
 */
export async function чатыСМеткамиВСвайпах(c = ctx()) {
  const персонаж = c && c.characters && c.characterId !== undefined && c.characterId !== null ? c.characters[c.characterId] : null;
  const запрос = async (путь, тело) => {
    const r = await fetch(путь, { method: 'POST', headers: заголовкиЗапроса(c), body: JSON.stringify(тело) });
    if (!r.ok) throw new Error('чаты персонажа: HTTP ' + r.status);
    return r;
  };
  const открытый = String((typeof c?.getCurrentChatId === 'function' ? c.getCurrentChatId() : c?.chatId) || '');
  let имена = [];
  if (c?.groupId) имена = (c.groups || []).find(г => String(г?.id) === String(c.groupId))?.chats || [];
  else if (персонаж) имена = Object.values(await (await запрос('/api/characters/chats', { avatar_url: персонаж.avatar, simple: true })).json()).map(ч => String(ч?.file_name || '').replace(/\.jsonl$/, ''));
  for (const имя of имена.filter(и => и && String(и) !== открытый)) {
    const r = c.groupId ? await запрос('/api/chats/group/get', { id: имя }) : await запрос('/api/chats/get', { ch_name: персонаж.name, file_name: имя, avatar_url: персонаж.avatar });
    if ((await r.text()).includes('[HUD_OFF:')) return [String(имя)];
  }
  return [];
}

/** Переименовали персонажа: его блоки — под новым именем. Прежние файлы убираем, только когда новые записаны. */
async function переехать(был, стал) {
  const основы = [был, стал].map(а => основаХранилища({ characters: [{ avatar: а }], characterId: 0 }));
  if (!основы[0] || !основы[1] || основы[0] === основы[1]) return;
  for (const кусок of '0123456789abcdef') {
    const [из, в] = основы.map(о => файлКуска(о, кусок));
    const старое = await прочитатьКусок(из);
    if (!Object.keys(старое.блоки).length) continue;
    const новое = await прочитатьКусок(в);
    // Один ключ — один текст (хэш); если вдруг занят другим, прежний файл остаётся.
    const спор = Object.keys(старое.блоки).some(к => новое.блоки[к] !== undefined && новое.блоки[к] !== старое.блоки[к]);
    await записатьКусок(в, { v: 1, обновлено: Date.now(), блоки: { ...старое.блоки, ...новое.блоки } });
    const проверка = await прочитатьКусок(в);
    if (Object.keys(старое.блоки).some(к => проверка.блоки[к] === undefined)) throw new Error('файл ' + в + ' записался не полностью');
    куски.delete(из); куски.delete(в); запомнить(проверка);
    if (!спор) await fetch('/api/files/delete', { method: 'POST', headers: заголовкиЗапроса(ctx()), body: JSON.stringify({ path: 'user/files/' + из }) });
  }
}

/** Удалить файлы разгрузки этого персонажа. Сколько файлов убрано. */
export async function убратьФайлыРазгрузки(c = ctx()) {
  const основа = основаХранилища(c);
  if (!основа) return 0;
  let убрано = 0;
  for (const кусок of '0123456789abcdef') {
    const имя = файлКуска(основа, кусок);
    const r = await fetch('/api/files/delete', { method: 'POST', headers: заголовкиЗапроса(c), body: JSON.stringify({ path: 'user/files/' + имя }) });
    if (r.ok) убрано++;
    else if (r.status !== 404) throw new Error('файл ' + имя + ': HTTP ' + r.status);
    куски.delete(имя);
  }
  блоки.clear();
  return убрано;
}

// --- Подключение ------------------------------------------------------------------
/**
 * связь: { сводкаHUD(блок, прошлый), обновитьСообщение(номер, m),
 * перерисоватьКарточкиЧата(), showHudToast(вид, заголовок, текст) }. Подписки: открыли чат с метками — загрузить
 * блоки и перерисовать карточки; свайп на выгруженный вариант — вернуть его HUD.
 */
export function подключитьРазгрузку(с) {
  связь = с;
  const c = ctx();
  const es = c?.eventSource, et = c?.event_types || c?.eventTypes;
  if (!es || !et) return;
  const открыт = async () => {
    try {
      const чат = ctx()?.chat;
      const ключи = ключиВЧате(чат);
      if (!ключи.size || ![...ключи].some(к => !блоки.has(к))) return;
      const нет = await подгрузитьКлючи(ключи);
      // В файл чата имя уйдёт со следующим сохранением: ради него одного чат не пишем.
      if (!нет && ctx()?.chat === чат) запомнитьОснову(основаХранилища());
      if (ctx()?.chat === чат && связь && typeof связь.перерисоватьКарточкиЧата === 'function') связь.перерисоватьКарточкиЧата();
    } catch (e) { console.warn('[TavernOS HUD] разгрузка: блоки не загрузились', e); }
  };
  if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, () => setTimeout(открыт, 300));
  if (et.CHARACTER_RENAMED) es.on(et.CHARACTER_RENAMED, (был, стал) => {
    if (был && стал) переехать(был, стал).then(открыт).catch(e => console.warn('[TavernOS HUD] разгрузка: переименование', e));
  });
  if (et.MESSAGE_SWIPED) es.on(et.MESSAGE_SWIPED, (номер) => {
    const m = ctx()?.chat?.[Number(номер)];
    if (m && ячейки(m).some(я => я.активная && естьЗаглушкаHUD(я.взять()))) вернутьHUDСообщения(Number(номер)).catch(e => console.warn('[TavernOS HUD] разгрузка: свайп', e));
  });
  // Кнопка на сводке выгруженного хода (render/summary-card.js).
  document.addEventListener('click', (e) => {
    const кнопка = e.target.closest && e.target.closest('.hud-sum-restore');
    if (!кнопка) return;
    e.preventDefault(); e.stopPropagation();
    const mes = кнопка.closest('.mes');
    const номер = mes ? Number(mes.getAttribute('mesid')) : NaN;
    if (!Number.isInteger(номер)) return;
    кнопка.classList.add('is-busy');
    вернутьHUDСообщения(номер).then(ок => {
      if (!ок) { кнопка.classList.add('is-missing'); связь?.showHudToast?.('error', 'HUD не нашёлся', 'Этого блока нет в файле разгрузки — осталась сводка.'); return; }
      // Со «Прятать старые карточки совсем» старая карточка на экран не
      // вернётся — говорим, что HUD всё же на месте.
      if (settings.hideOldCards === true) связь?.showHudToast?.('success', 'HUD возвращён', 'Полный HUD снова в сообщении. Старые карточки скрыты настройкой «🙈 Прятать старые карточки совсем», поэтому на экране его не видно.');
    })
      .catch(err => { console.warn('[TavernOS HUD] разгрузка: возврат', err); кнопка.classList.add('is-missing'); })
      .finally(() => кнопка.classList.remove('is-busy'));
  }, true);
  setTimeout(открыт, 1500);
}
