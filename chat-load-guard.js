// hud-manager/chat-load-guard.js
//
// Длинный чат не стирается, пока он загружается.
//
// Таверна очищает чат в памяти и только потом читает файл. Если в эту секунду
// какое-то расширение попросит сохранить данные чата, на диск уходит пустой чат —
// поверх настоящего. Проверка Таверны (integrity) не спасает: у пустой шапки ещё
// нет номера, и сервер её пропускает. То же, когда файл прочитать не вышло: Таверна
// показывает приветствие и сохраняет его вместо чата.
//
// Сторож стоит в fetch (index.js) и смотрит только на сохранения без номера: у
// нормально открытого чата номер есть всегда, и такие сохранения он не трогает.

const ЧТЕНИЕ = /\/api\/chats\/(?:group\/)?get(?:[?#]|$)/, ЗАПИСЬ = /\/api\/chats\/(?:group\/)?save(?:[?#]|$)/;
// Ответ пришёл, но большой чат ещё разбирается, а сохранение могло уже сжиматься в пути.
const ПОСЛЕ_МС = 10000;

const читаются = new Map();    // чат → сколько чтений идёт и до какого времени помнить
const неПрочитаны = new Set(); // чаты, которые в последний раз прочитать не вышло

const чат = (т) => (!т || typeof т !== 'object' ? '' : т.file_name !== undefined ? 'c|' + (т.avatar_url || '') + '|' + т.file_name : т.id !== undefined ? 'g|' + т.id : '');
const имена = (заголовки) => { try { return new Headers(заголовки || {}); } catch { return new Headers(); } };

async function тело(options) {
  const б = options.body;
  if (typeof б === 'string') return JSON.parse(б);
  if (!б || !/gzip/i.test(имена(options.headers).get('content-encoding') || '')) return null;
  // Большие запросы Таверна сжимает.
  return JSON.parse(await new Response(new Blob([б]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
// Стартовый экран Таверны на медленном устройстве дорисовывается уже в открываемый чат:
// в памяти только он, и его сохранение стёрло бы чат так же, как пустое.
const ЭКРАН = /^(?:welcome(?:_prompt)?|assistant_message)$/;
const нечегоСохранять = (сообщения) => сообщения.length <= 1 || сообщения.slice(1).every(м => ЭКРАН.test(м?.extra?.type || ''));
const идёт = (к, сейчас) => { const з = читаются.get(к); return !!з && (з.идёт > 0 || сейчас < з.до); };

/** Сохранение, которое стёрло бы непрочитанный чат, — готовый ответ вместо отправки. Иначе null. */
export async function остановитьСохранение(url, options) {
  if (!ЗАПИСЬ.test(url) || (!читаются.size && !неПрочитаны.size)) return null;
  const сейчас = Date.now();
  for (const [к, з] of читаются) if (з.идёт <= 0 && сейчас >= з.до) читаются.delete(к);
  if (!читаются.size && !неПрочитаны.size) return null;
  let т;
  try { т = await тело(options); } catch { return null; }
  const к = чат(т);
  if (!к || т.force || !Array.isArray(т.chat) || т.chat[0]?.chat_metadata?.integrity) return null;
  const ответ = (status, о) => new Response(JSON.stringify(о), { status, headers: { 'content-type': 'application/json' } });
  // Файл не прочитался: Таверна сама скажет, что чат не сохранён, и попросит обновить страницу.
  if (неПрочитаны.has(к)) { console.warn('[TavernOS HUD] чат не загрузился — сохранение поверх него остановлено'); return ответ(503, { error: 'chat was not loaded' }); }
  // Чат ещё читается, сохранять пока нечего: сразу после загрузки в памяти будет он сам.
  if (нечегоСохранять(т.chat) && идёт(к, сейчас)) { console.warn('[TavernOS HUD] чат ещё загружается — пустое сохранение остановлено'); return ответ(200, { ok: true }); }
  return null;
}

/** Запрос чтения чата: отправить и запомнить, что он читается. Не чтение — null. */
export function следитьЗаЧтением(url, options, отправить) {
  if (!ЧТЕНИЕ.test(url) || typeof options.body !== 'string') return null;
  let к = '';
  try { к = чат(JSON.parse(options.body)); } catch { /* не наш запрос */ }
  if (!к) return null;
  const з = читаются.get(к) || { идёт: 0, до: 0 };
  з.идёт++; читаются.set(к, з);
  const конец = (вышло) => { з.идёт--; з.до = Date.now() + ПОСЛЕ_МС; if (вышло) неПрочитаны.delete(к); else неПрочитаны.add(к); };
  return Promise.resolve().then(отправить).then(о => { конец(о.ok); return о; }, e => { конец(false); throw e; });
}
