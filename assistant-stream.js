// hud-manager/assistant-stream.js
//
// Ответ ассистента по мере того, как модель его пишет, и картинки к вопросу.
//
// Сам запрос собирает Таверна (generateRaw или профиль подключения) и ждёт обычный
// ответ целиком. Перехват запросов в index.js узнаёт вопрос ассистента по номеру и
// отдаёт его сюда: здесь в тело встаёт stream и картинки, куски показываются игроку,
// а Таверне в конце возвращается обычный ответ. Поэтому путь один и у модели чата, и у
// отдельного подключения.

import { finishOf } from './hud-diagnostics.js?v=23.91.22-species.1';

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const строка = (v) => (typeof v === 'string' ? v : '');

/* --- Куски ------------------------------------------------------------------------------ */

/**
 * Разбор потока «data: {…}». Кормить кусками текста, назад — готовые объекты.
 * Посредники ставят переводы строк по-своему: верим не пустой строке между
 * событиями, а тому, сложился ли JSON.
 */
export function разборПотока() {
  let хвост = '', ждёт = '';
  const строки = (список) => {
    const out = [];
    for (const с of список) {
      if (!с.trim()) { ждёт = ''; continue; }
      const m = /^data:[ \t]?(.*)$/.exec(с);
      if (!m || m[1].trim() === '[DONE]') continue;
      for (const проба of ждёт ? [m[1], ждёт + '\n' + m[1]] : [m[1]]) {
        try { const v = JSON.parse(проба); ждёт = ''; if (v !== null && typeof v === 'object') out.push(v); break; } catch (_) { ждёт = проба; }
      }
    }
    return out;
  };
  return {
    кусок(текст) {
      const все = (хвост + текст).split(/\r\n|\n|\r(?!$)/);
      хвост = все.pop();
      return строки(все);
    },
    конец() { const все = [хвост]; хвост = ''; return строки(все); },
  };
}

// Содержимое бывает строкой и списком частей; мысли в списке — не ответ.
const частями = (v, мысли) => (typeof v === 'string' ? (мысли ? '' : v) : Array.isArray(v) ? v.map(ч => {
  if (!объект(ч)) return '';
  const мысль = ч.thought === true || /think|reason/i.test(String(ч.type || ''));
  if (мысль !== мысли) return '';
  return строка(ч.text) || строка(ч.thinking) || (Array.isArray(ч.thinking) ? ч.thinking.map(x => строка(x && x.text)).join('') : '');
}).join('') : '');
const словамиОшибки = (е) => строка(е) || (объект(е) ? строка(е.message) || строка(е.error) || словамиОшибки(е.error || '') || JSON.stringify(е) : '');

/** Один кусок от любого провайдера → { текст, мысли, ошибка, целое }. целое — не добавка, а весь ответ. */
export function изКуска(д) {
  const нет = { текст: '', мысли: '', ошибка: '', целое: '' };
  if (!объект(д)) return нет;
  if (д.error) return { ...нет, ошибка: словамиОшибки(д.error) };
  if (Array.isArray(д.choices)) {
    // Второй вариант ответа рядом с первым не мешаем.
    const в = д.choices.find(x => объект(x) && !(x.index > 0));
    if (!в) return нет;
    const x = объект(в.delta) ? в.delta : {};
    return { ...нет,
      текст: частями(x.content, false) || строка(в.text),
      мысли: строка(x.reasoning_content) || строка(x.reasoning) || строка(x.thinking) || частями(x.content, true) || строка(в.thinking),
      целое: объект(в.message) ? частями(в.message.content, false) : '' };
  }
  if (Array.isArray(д.candidates)) { const ч = д.candidates[0]?.content?.parts; return { ...нет, текст: частями(ч, false), мысли: частями(ч, true) }; }
  if (объект(д.promptFeedback) && д.promptFeedback.blockReason) return { ...нет, ошибка: `${д.promptFeedback.blockReason}` };
  if (объект(д.delta)) { const x = д.delta, с = x.message?.content; return { ...нет, текст: строка(x.text) || строка(с && с.text) || частями(с, false), мысли: строка(x.thinking) || строка(с && с.thinking) }; }
  // Текстовые модели: llama.cpp, KoboldCpp, Ollama.
  return { ...нет, текст: строка(д.content) || строка(д.token) || строка(д.response) || строка(д.text) };
}

/* --- Сам запрос ------------------------------------------------------------------------- */

const ПОТОКОМ_УМЕЮТ = /\/api\/backends\/(?:chat|text)-completions\/generate(?:[/?#]|$)/i;
const ПОТОК = /^\s*(?:data|event|id|retry)?:/;

/** Картинки — в то сообщение запроса, где стоит вопрос (его номер). */
export function сКартинками(тело, номер, картинки) {
  if (!Array.isArray(тело.messages)) return false;
  const найти = (m) => объект(m) && (typeof m.content === 'string' ? m.content.includes(номер) : Array.isArray(m.content) && m.content.some(ч => строка(ч && ч.text).includes(номер)));
  const m = [...тело.messages].reverse().find(найти);
  if (!m) return false;
  m.role = 'user';
  m.content = [...(typeof m.content === 'string' ? [{ type: 'text', text: m.content }] : m.content), ...картинки.flatMap(к => [...(к.подпись ? [{ type: 'text', text: к.подпись }] : []), { type: 'image_url', image_url: { url: к.url, detail: 'auto' } }])];
  return true;
}

/** Вопрос ассистента на пути в сеть. поток: { текст, мысли, обновить() } или null; картинки: [{ url: data:-адрес, подпись }]. */
export async function отправитьВопрос(сеть, куда, options, номер, { поток = null, картинки = [], итог = {} } = {}) {
  const адрес = typeof куда === 'string' ? куда : (куда && куда.url) || '';
  const течёт = !!поток && ПОТОКОМ_УМЕЮТ.test(адрес);
  if (!течёт && !картинки.length) return заметитьОбрыв(await сеть(куда, options), итог);
  const тело = JSON.parse(options.body);
  if (картинки.length && !(/chat-completions/i.test(адрес) && сКартинками(тело, номер, картинки))) throw new Error('это подключение картинок не принимает: нужна модель Chat Completion, которая видит картинки');
  if (течёт) тело.stream = true;
  const ответ = await сеть(куда, { ...options, body: JSON.stringify(тело) });
  return течёт && ответ.body ? прочитатьПоток(ответ, поток, итог) : заметитьОбрыв(ответ, итог);
}

// Кончился лимит токенов — Таверна об этом молчит, а игроку надо сказать: итог.лимит.
async function заметитьОбрыв(ответ, итог) {
  try { итог.лимит = finishOf(await ответ.clone().json()) === 'limit'; } catch (_) { /* не JSON — причина неизвестна */ }
  return ответ;
}

async function прочитатьПоток(ответ, поток, итог) {
  const чтение = ответ.body.getReader(), буквы = new TextDecoder(), разбор = разборПотока();
  let сырое = '', поКускам = null, ошибка = '', целое = '';
  const взять = (куски) => {
    for (const д of куски) {
      const к = изКуска(д);
      if (finishOf(д) === 'limit') итог.лимит = true;
      if (к.ошибка) ошибка = к.ошибка;
      if (к.целое) целое = к.целое;
      поток.текст += к.текст; поток.мысли += к.мысли;
    }
    if (куски.length) поток.обновить?.();
  };
  for (;;) {
    const { done, value } = await чтение.read();
    const текст = done ? буквы.decode() : буквы.decode(value, { stream: true });
    if (поКускам === null) {
      сырое += текст;
      // Заголовку не верим: поток узнаётся по первым буквам.
      if (сырое.trim().length >= 6 || done) { поКускам = ПОТОК.test(сырое); if (поКускам) взять(разбор.кусок(сырое)); }
    } else if (поКускам) взять(разбор.кусок(текст)); else сырое += текст;
    if (done) break;
  }
  // Провайдер потоком не умеет и ответил целиком — так и отдаём.
  if (!поКускам) return заметитьОбрыв(new Response(сырое, { status: ответ.status, statusText: ответ.statusText, headers: { 'content-type': 'application/json' } }), итог);
  взять(разбор.конец());
  if (!поток.текст && целое) поток.текст = целое;
  const назад = !поток.текст && ошибка ? { error: { message: ошибка } } : { choices: [{ index: 0, message: { role: 'assistant', content: поток.текст, ...(поток.мысли ? { reasoning_content: поток.мысли } : {}) }, text: поток.текст }] };
  if (поток.текст && ошибка) поток.ошибка = ошибка;
  return new Response(JSON.stringify(назад), { status: 200, headers: { 'content-type': 'application/json' } });
}

/* --- Что из написанного показать -------------------------------------------------------- */

/** Недописанный ответ → { текст, карточки }: служебные блоки игрок увидит карточками, а не текстом. */
export function написано(текст) {
  let карточки = false;
  const s = String(текст || '')
    .replace(/```[ \t]*assistant[-_ ]?actions?[^\n]*(?:\n[\s\S]*?)?(?:```|$)|<assistant[-_]actions?>[\s\S]*?(?:<\/assistant[-_]actions?>|$)|<(lorebook|message)_change\b[\s\S]*?(?:<\/\1_change\s*>|$)/gi, () => { карточки = true; return ''; })
    // Начало чего-то такого: ещё буква — и станет ясно.
    .replace(/(^|\n)[ \t]*`{1,3}[ \t]*[\w-]{0,18}$/, '$1')
    .replace(/<\/?[a-z_-]{0,18}$/i, '');
  return { текст: s.replace(/\n{3,}/g, '\n\n').trim(), карточки };
}

/** «Продолжить»: новый кусок — к прежнему, без повтора последних слов. */
export function приклеить(прежний, новый) {
  const а = String(прежний || '').trimEnd(), б = String(новый || '').trim();
  if (!а || !б) return а || б;
  // Модель повторила хвост.
  for (let n = Math.min(а.length, б.length, 400); n >= 12; n--) if (а.endsWith(б.slice(0, n))) return а + б.slice(n);
  // Оборвалась на полуслове: первое слово продолжения — то же слово целиком.
  const слово = /[\p{L}\p{N}]+$/u.exec(а)?.[0] || '', первое = /^[\p{L}\p{N}]+/u.exec(б)?.[0] || '';
  if (слово && первое && первое.toLowerCase().startsWith(слово.toLowerCase())) return а.slice(0, -слово.length) + б;
  if (/^[,.;:!?…)\]»”]/.test(б)) return а + б;
  return а + (/[.!?…:»”")\]*`]$/.test(а) || /^(?:[-*•#]|\d{1,3}[.)])\s/.test(б) ? '\n\n' : ' ') + б;
}
