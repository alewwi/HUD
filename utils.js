// hud-manager/utils.js
//
// Мелкие утилиты, общие для всех доменов HUD (дневник, мир, сны, телефон,
// граф отношений, память). Вынесено из index.js без изменения поведения.

import { известнаяФамилия, нужноПолноеИмя } from './korean-names.js?v=23.91.41-species.1';
import { МЕТКИ } from './codes.js?v=23.91.41-species.1';
import { НАЗВАНИЯ_ПОЛЕЙ } from './key-names.js?v=23.91.41-species.1';

// Замеры по шагам для поиска узких мест: включаются только объектом
// window.__hudProf = {} в консоли, копят { шаг: [мс, …] }. Без него — прямой вызов.
export function замер(имя, fn) {
  const п = typeof window !== 'undefined' && window.__hudProf;
  if (!п) return fn();
  const t = performance.now();
  try { return fn(); } finally { (п[имя] = п[имя] || []).push(Math.round((performance.now() - t) * 10) / 10); }
}

/**
 * Долгую работу — по частям: г (генератор) отдаёт управление после каждого шага, а
 * страница между порциями рисует и слышит касания. Через канал, а не таймером: в
 * свёрнутой вкладке таймер ждал бы по секунде на порцию. Перерисовка тяжёлой страницы
 * бывает дороже самой порции (Safari) — тогда порция растёт вслед за паузой, до 200 мс.
 * сигнал — «стоп»: бросает AbortError, не дожидаясь конца.
 */
export async function поЧастям(г, { порция = 16, сигнал = null } = {}) {
  let от = performance.now(), ш = г.next();
  while (!ш.done) {
    if (performance.now() - от > порция) {
      const пауза = performance.now();
      await new Promise(дальше => { const к = new MessageChannel(); к.port1.onmessage = () => { к.port1.close(); дальше(); }; к.port2.postMessage(0); });
      сигнал?.throwIfAborted();
      от = performance.now();
      порция = Math.min(200, Math.max(порция, от - пауза));
    }
    ш = г.next();
  }
  return ш.value;
}

/** Экранирование через DOM: браузер сам решает, что считать опасным. */
// Не выпускать касания наружу. SillyTavern ловит свайпы на уровне document
// (библиотека swiped-events) и переключает по ним вариант ответа. Внутри
// наших окон и карточек горизонтальное движение пальцем — это прокрутка
// вкладок или перетаскивание ползунка, а не «покажи другой ответ».
export function guardTouchSwipe(el) {
  if (!el || el.dataset.swipeGuard === 'true') return el;
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(type => {
    el.addEventListener(type, e => e.stopPropagation(), { passive: true });
  });
  el.dataset.swipeGuard = 'true';
  return el;
}

// Текст без разметки. Разбирает DOMParser: в его документе скрипты не
// запускаются и картинки не грузятся, а вот у innerHTML отстёгнутого div
// <img onerror> срабатывает. Регулярка replace(/<[^>]+>/g, '') ломалась на
// «>» внутри атрибута и пропускала недописанный тег.
export function sanitizeText(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (!/[<&]/.test(s)) return s;
  try {
    const doc = new DOMParser().parseFromString('<!doctype html><body>' + s.replace(/<br\s*\/?>/gi, '\n'), 'text/html');
    return (doc.body && doc.body.textContent) || '';
  } catch (_) {
    return s.replace(/<[^>]*>?/g, '');
  }
}

// Модель иногда переписывает заглушки формата буквально: «fear: Мари узнает —
// strength: high» вместо «Мари узнает: high». Снимаем слова-заглушки и
// оставляем то, что должно было стоять на их месте.
const ЗАГЛУШКА_МЕТКИ = /^\s*(?:fear|name|item|thing|limit|activity|zone|label|code|страх|предмет|метка)\s*[:：]\s*(?=\S)/i;
// Граница слова — просмотром назад по буквам, а не \b: без флага u кириллица
// для \b не буква, и «сила:» не находилась никогда.
const ЗАГЛУШКА_ЗНАЧЕНИЯ = /\s*(?:[—–-]\s*|,\s*|\(\s*)?(?<![\p{L}\p{N}_])(?:strength|condition|attitude|role|reason|number|value|effect|сила)\s*[:：]\s*/giu;
// Одни и те же поля прошлых ходов читают после каждого ответа заново (журнал быта —
// тысячи раз), а ответ зависит только от текста: помним его.
const безЗаглушек = new Map();
export function снятьЗаглушки(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (s.length < 4) return s;
  let итог = безЗаглушек.get(s);
  if (итог === undefined) {
    итог = снятьИзТекста(s);
    if (безЗаглушек.size >= 6000) безЗаглушек.clear();
    безЗаглушек.set(s, итог);
  }
  return итог;
}
function снятьИзТекста(s) {
  if (!/(?<![\p{L}\p{N}_])(?:fear|name|item|thing|limit|activity|zone|label|code|strength|condition|attitude|role|reason|number|value|effect|страх|предмет|метка|сила)\s*[:：]/iu.test(s)) return s;
  return s.split(/(\s*[;\n]\s*)/).map(кусок => {
    if (/^\s*[;\n]\s*$/.test(кусок)) return кусок;
    const безМетки = кусок.replace(ЗАГЛУШКА_МЕТКИ, '');
    return безМетки.replace(ЗАГЛУШКА_ЗНАЧЕНИЯ, ': ').replace(/:\s*:\s*/g, ': ').replace(/^\s*:\s*/, '').replace(/\)\s*$/, (м) => (безМетки.includes('(') && !безМетки.replace(ЗАГЛУШКА_ЗНАЧЕНИЯ, ': ').includes('(') ? '' : м));
  }).join('');
}

// Кавычки тоже: innerHTML текстового узла их не трогает, а результат часто
// уходит в атрибут (title="…", data-labels="…") — первая же кавычка в тексте
// обрывала атрибут.
const СУЩНОСТИ = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// Короткое имя для вкладки: первое слово, но без приставки карточки капсом
// («THE LANTERNS  Damian Hartley» → «Damian»). Модель нередко пишет имя
// ровно как у карточки в Таверне, и вкладка превращалась в «THE».
// Имя без приставки карточки капсом: «THE LANTERNS  Damian Hartley» →
// «Damian Hartley». Для заголовка карточки и первой буквы.
export function имяБезПриставки(имя) {
  const слова = String(имя || '').trim().split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < слова.length - 1 && !известнаяФамилия(слова[i]) && /^[\p{Lu}\d'’&.-]{2,}$/u.test(слова[i]) && /\p{Ll}/u.test(слова.slice(i + 1).join(' '))) i++;
  return слова.slice(i).join(' ');
}
// Модель пишет {{char}} — Таверна подставляет имя карточки целиком, с
// приставкой: «Партнёр: THE LANTERNS  Damian Hartley». В тексте вкладки
// (не в атрибутах — по ним ищутся аватарки и история) оставляем само имя.
export function убратьПриставкуКарточки(html, полноеИмя) {
  const полное = String(полноеИмя || '').trim();
  const коротко = имяБезПриставки(полное);
  if (!полное || коротко === полное) return html;
  const слова = полное.split(/\s+/).map(с => escapeHtml(с).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return String(html).replace(new RegExp(слова.join('\\s+') + '(?![^<]*>)', 'g'), escapeHtml(коротко));
}
export function имяДляВкладки(имя) {
  const слова = String(имя || '').trim().split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < слова.length - 1 && !известнаяФамилия(слова[i]) && /^[\p{Lu}\d'’&.-]{2,}$/u.test(слова[i]) && /\p{Ll}/u.test(слова.slice(i + 1).join(' '))) i++;
  return нужноПолноеИмя(слова.slice(i).join(' ')) ? слова.slice(i).join(' ') : слова[i] || '';
}
/** Генерация через Таверну, одной подписью для любых её версий. До 1.13
    generateRaw принимал аргументы по местам (prompt, api, instructOverride,
    quietToLoud, systemPrompt, responseLength), с 1.13 — один объект. Объект в
    старой Таверне падал «… is not a function» — так ломались музыка,
    помощник и «Написать моделью». Старую подпись узнаём по числу аргументов. */
// generateRaw не принимает сигнал отмены: его свой запрос можно оборвать только
// на выходе. Сигнал ждёт в очереди, ближайший наш fetch к генерации забирает его
// (index.js). Иначе «Отмена» гасила бы окно, а модель писала и тратила токены.
const ждущиеОтмены = [];
export function взятьОтменуЗапроса() { return ждущиеОтмены.shift() || null; }
export function соединитьСигналы(а, б) {
  if (!а) return б;
  if (!б) return а;
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') return AbortSignal.any([а, б]);
  const c = new AbortController();
  for (const с of [а, б]) { if (с.aborted) c.abort(с.reason); else с.addEventListener('abort', () => c.abort(с.reason), { once: true }); }
  return c.signal;
}
/**
 * Лимит токенов — ровно тот, что вписал игрок: без потолка и без «не меньше».
 * Не задан — запас; 0 и мусор — 0 («как в Таверне»).
 */
export function лимитИгрока(v, запас = 0) {
  if (v === undefined || v === null || v === '') return запас;
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// Имена лимита ответа у разных API: Chat Completion, новые модели OpenAI, Text Completion, llama.cpp, Ollama, Kobold.
const ПОЛЯ_ЛИМИТА = /"(max_tokens|max_completion_tokens|max_new_tokens|n_predict|num_predict|max_length)":\s*-?\d+/g;
/** Поставить лимит игрока в готовом теле запроса (строка JSON) под всеми его именами. 0 — не трогать. */
export const лимитВТеле = (тело, n) => (n > 0 ? String(тело).replace(ПОЛЯ_ЛИМИТА, (_, имя) => `"${имя}":${n}`) : тело);

/**
 * Лимит в теле Chat Completion. Новые модели OpenAI берут max_completion_tokens:
 * Таверна сама переименовывает поле, и рядом с max_tokens HUD в запросе
 * оставалось её число. Поле должно быть одно — и с числом игрока.
 */
export function поставитьЛимит(тело, n, { модель = '', источник = '', модельКлона = '' } = {}) {
  const поНовому = (['openai', 'azure_openai', 'openrouter'].includes(источник) && /^(?:openai\/)?(?:o1|o3|o4)|gpt-5|gpt-6-astra/.test(модель))
    || ('max_completion_tokens' in тело && модель === модельКлона);
  delete тело.max_tokens; delete тело.max_completion_tokens;
  if ('max_new_tokens' in тело) тело.max_new_tokens = n;
  else тело[поНовому ? 'max_completion_tokens' : 'max_tokens'] = n;
  return тело;
}

/**
 * Длина ответа из настроек Таверны — та, с которой она пишет свои ответы
 * (getMaxResponseTokens у неё не в контексте): Chat Completion — «Max Response
 * Length», текстовые API — amount_gen. 0 — не нашлась. Лимит 0 в полях HUD
 * значит «как в Таверне».
 */
export function длинаОтветаТаверны(ctx = (() => { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } })()) {
  const число = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) && n > 0 ? n : 0; };
  const поле = (id) => { try { return globalThis.document?.getElementById?.(id)?.value; } catch (_) { return undefined; } };
  if (ctx && ctx.mainApi === 'openai') return число(ctx.chatCompletionSettings?.openai_max_tokens) || число(поле('openai_max_tokens'));
  return число(поле('amount_gen')) || число(ctx?.amount_gen) || число(ctx?.chatCompletionSettings?.openai_max_tokens);
}

// имена: false — Таверна не режет ответ на строке «Имя игрока:» (у ассистента это просто пункт списка).
export function генерацияТаверны(ctx, { prompt = '', systemPrompt = '', responseLength = null, signal = null, имена = true } = {}) {
  const f = ctx && ctx.generateRaw;
  if (typeof f !== 'function') throw new Error('SillyTavern не отдал функцию генерации');
  if (signal) ждущиеОтмены.push(signal);
  const снять = () => { const i = ждущиеОтмены.indexOf(signal); if (i >= 0) ждущиеОтмены.splice(i, 1); };
  let ответ;
  try { ответ = f.length >= 2 ? f.call(ctx, prompt, null, false, false, systemPrompt, responseLength) : f.call(ctx, { prompt, systemPrompt, responseLength, ...(имена ? {} : { trimNames: false }) }); }
  catch (e) { снять(); throw e; }
  if (signal) Promise.resolve(ответ).then(снять, снять);
  return ответ;
}

/**
 * Адрес картинки для url('…') внутри style="…": только свой путь, https и
 * data:image. Кавычки, скобки и обратный слэш — процентами: «D'Artagnan.png»
 * ломал CSS (лица не было), чужой адрес из импортированного чата мог выйти
 * из атрибута. Пусто — адрес не годится, рисуем без фото.
 */
/**
 * Подвести элемент в кадр, крутя только свои области — до ленты чата. Браузерный
 * scrollIntoView сдвигает и саму страницу, а у Таверны она неподвижна: рядом с
 * другими расширениями экран уезжал и сам не возвращался.
 */
export function вКадр(эл, { середина = false, отступ = 8 } = {}) {
  for (let у = эл && эл.parentElement; у && у !== document.body; у = у.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(у).overflowY) && у.scrollHeight > у.clientHeight + 1) {
      const к = у.getBoundingClientRect(), р = эл.getBoundingClientRect();
      if (середина && р.height < у.clientHeight - 2 * отступ) у.scrollTop += (р.top + р.height / 2) - (к.top + у.clientHeight / 2);
      else if (середина || р.top < к.top + отступ || р.top > к.bottom - 80) у.scrollTop += р.top - к.top - отступ;
    }
    if (у.id === 'chat') break;
  }
}
export function адресДляCss(url) {
  const s = String(url ?? '').trim();
  // Относительный путь (без схемы, не «//») или https / data:image / blob.
  const схема = /^[a-z][a-z0-9+.-]*:/i.test(s);
  if (!s || s.startsWith('//') || (схема && !/^(?:data:image\/|https?:\/\/|blob:)/i.test(s))) return '';
  return s.replace(/["'()\\\s<>]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).replace(/&/g, '&amp;');
}
/**
 * Класс для абзаца с буквицей, если он начинается со времени или числа:
 * крупной вставала одна цифра, и «11:15» читалось как «1 1:15».
 */
export const безБуквицы = (т) => /^(?:\s|<[^>]*>|[«"'„“([—–-])*\d[\d:.,%\u2060]/.test(String(т ?? '')) ? ' hud-no-cap' : '';
/** Ключ плашки для прищепки (block-pins.js): запись дневника, сон — по тому, чьи они. */
export const ключАвтора = (кто) => { const и = String(кто || '').trim(); return и && !/^(?:none|empty)$/i.test(и) ? ` data-bp="кто:${escapeHtml(и)}"` : ''; };

export function escapeHtml(str) { if (!str) return ''; return String(typeof str === 'object' ? flattenFieldValue(str) : str).replace(/[&<>"']/g, з => СУЩНОСТИ[з]); }

// Схема ждёт строку «Метка: значение; ...», но модель нередко отдаёт объект
// или массив объектов. Прямой String() на таком значении даёт «[object
// Object]» — именно так NSFW и превращался в мусор при полностью корректном
// JSON. Разворачиваем в ту же строку с метками: дальше её разберут как обычно.
export function flattenFieldValue(value, depth = 0) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value !== 'object') return String(value);
  // Верхний уровень задаёт пилюли: «Метка: значение», через «;». Всё, что
  // глубже, — уже начинка одной пилюли, там свои разделители, иначе вложенный
  // объект расщепился бы на отдельные пилюли и потерял бы имя родителя.
  const pairSep = depth === 0 ? '; ' : ', ';
  const kv = depth === 0 ? ': ' : ' — ';
  if (Array.isArray(value)) {
    return value.map(v => flattenFieldValue(v, depth)).map(s => s.trim()).filter(Boolean).join(pairSep);
  }
  return Object.entries(value)
    .map(([k, v]) => {
      const inner = flattenFieldValue(v, depth + 1).trim();
      return inner ? k + kv + inner : '';
    })
    .filter(Boolean)
    .join(pairSep);
}

// A value is considered renderable only when it contains actual content.
// Keep the old tab-visibility contract: empty/none/empty-like payloads do not
// create a whole top-level tab.
const ПУСТЫШКИ = new Set(['empty', 'none', 'null', 'undefined', 'пусто', 'нет', 'нету', 'ничего', 'отсутствует', 'n/a', 'na', 'new this turn']);
// Кавычки, скобки, точки и тире по краям не содержание: «-», «[]», «empty.»,
// «<new this turn>» — те же пустышки, что и «empty».
const КРАЯ_ПУСТЫШКИ = /^[\s"'«»“”„`[\](){}<>.,;:!?…—–-]+|[\s"'«»“”„`[\](){}<>.,;:!?…—–-]+$/g;
export function hudHasMeaningfulValue(value) {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.some(hudHasMeaningfulValue);
  if (typeof value === 'object') return Object.values(value).some(hudHasMeaningfulValue);
  const text = String(value).trim().toLowerCase().replace(КРАЯ_ПУСТЫШКИ, '');
  return !!text && !ПУСТЫШКИ.has(text);
}

// УМНОЕ ПОЛУЧЕНИЕ ИМЕНИ ПОЛЬЗОВАТЕЛЯ ИЗ SILLYTAVERN
export function getSafeUserName() {
  try {
      if (typeof window !== 'undefined' && window.name1 && String(window.name1).trim()) return String(window.name1).trim();
      const ctx = typeof SillyTavern !== 'undefined' && typeof SillyTavern.getContext === 'function' ? SillyTavern.getContext() : (typeof getContext === 'function' ? getContext() : null);
      if (ctx && ctx.name1) return String(ctx.name1).trim();
  } catch(e) {}
  return 'User';
}

export function hudFilled(v) {
  return v !== null && v !== undefined && String(v).trim() !== '' && !/^(empty|none)$/i.test(String(v).trim());
}

const ОТКРЫВАЕТ = '«“„', ЗАКРЫВАЕТ = '»”', ПРЯМЫЕ = '"\'`';
/**
 * Убирает кавычки, в которые модель взяла фразу целиком, и одинокую кавычку без пары. Кавычки
 * названия внутри остаются: у «Юбилей мастерской «Корешок»» пропадала последняя.
 */
export function снятьКавычки(s) {
  let т = String(s ?? '').trim();
  for (let шаг = 0; шаг < 4 && т; шаг++) {
    // Пары: где закрывается каждая открытая. „…“ закрывается той же, что открывает “…”.
    const стек = [], пара = new Map();
    [...т].forEach((з, i, все) => {
      const прямая = ПРЯМЫЕ.includes(з);
      // Апостроф внутри слова — не кавычка.
      if (прямая && з !== '"' && /[\p{L}\p{N}]/u.test(все[i - 1] || '') && /[\p{L}\p{N}]/u.test(все[i + 1] || '')) return;
      const открыта = стек.at(-1);
      const закрывает = открыта && (прямая ? открыта.з === з : з === '»' ? открыта.з === '«' : з === '”' ? '“„'.includes(открыта.з) : з === '“' && открыта.з === '„');
      if (закрывает) { пара.set(открыта.i, i); пара.set(i, открыта.i); стек.pop(); }
      else if (прямая || ОТКРЫВАЕТ.includes(з)) стек.push({ з, i });
    });
    const б = [...т], n = б.length - 1, кавычка = (з) => (ОТКРЫВАЕТ + ЗАКРЫВАЕТ + ПРЯМЫЕ).includes(з);
    if (n > 0 && пара.get(0) === n) т = б.slice(1, -1).join('').trim();
    else if (кавычка(б[0]) && !пара.has(0)) т = б.slice(1).join('').trim();
    else if (кавычка(б[n]) && !пара.has(n)) т = б.slice(0, -1).join('').trim();
    else break;
  }
  return т;
}
export function hudHashSeed(str) {
  let h = 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// Инициалы человека: первые буквы имени и фамилии. Прозвище в кавычках
// («Беатрис "Бетти" Беннет», «Беатрис «Бетти» Беннет») и приставка карточки —
// не часть имени: раньше инициалом выходила сама кавычка. сколько = 1 —
// одна буква (для кружков-аватарок с одной буквой).
// Апостроф — не кавычка: «O'Neil», «D'Artagnan».
const ПРОЗВИЩЕ = /(["`])[^"`]{1,40}\1|«[^»]{1,40}»|“[^”]{1,40}”|„[^“”]{1,40}[“”]|‘[^’]{1,40}’|\([^)]{1,40}\)/gu;
export function инициалыИмени(имя, сколько = 2) {
  const исходное = String(имя || '');
  const слова = имяБезПриставки(исходное).replace(ПРОЗВИЩЕ, ' ').split(/\s+/)
    .map(w => w.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean);
  if (!слова.length) return ((исходное.match(/\p{L}/u) || ['?'])[0]).toUpperCase();
  if (сколько === 1 || слова.length === 1) return слова[0][0].toUpperCase();
  return (слова[0][0] + слова[слова.length - 1][0]).toUpperCase();
}

export function commentInitials(name) {
  // Без приставки карточки: «THE LANTERNS  Damian Hartley» — «TK», а не «TR».
  const parts = имяБезПриставки(String(name || 'А')).replace(ПРОЗВИЩЕ, ' ').split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return инициалыИмени(name);
  return String(name || 'А').replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || 'А';
}

export function applyTooltips(text) {
  return escapeHtml(text);
}

// Пункт «Ключевого» (K) — эмодзи и слова. Одни значки («👶; 👑; 🚀») — не
// мысли: так пишет модель, принявшая «к каждой мысли эмодзи» за «вместо мысли».
// Цифра в значке-клавише («3️⃣») — тоже значок, а не слово.
const ЗНАЧКИ_ПУНКТА = /\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u{1F3FB}-\u{1F3FF}️‍⃣]|[#*0-9](?=️?⃣)/gu;
export function естьСлова(пункт) {
  return /[\p{L}\p{N}]/u.test(String(пункт ?? '').replace(ЗНАЧКИ_ПУНКТА, ''));
}

// Метка пилюли: «Имя: значение», «Имя — значение», «Имя - значение».
//
// Набор символов юникодный, а не список алфавитов:
//   \p{L} — любая буква, включая é, ö, ñ и прочие диакритические;
//   \p{M} — комбинирующие знаки, если «закорюка» пришла отдельным
//           кодпоинтом (e + U+0301), а не готовой буквой é;
//   дефис и апостроф — для двойных фамилий («Анна-Мария», «O’Brien»).
// Прежний набор [A-Za-zА-Яа-яЁё0-9...] такие имена не пропускал, метка
// не распознавалась, и кусок приклеивался к предыдущей пилюле.
// Явные разделители списка: обычная «;», полноширинная «；» (U+FF1B),
// арабская «؛» (U+061B) и перевод строки.
const EXPLICIT_SPLIT_RE = /[;\uFF1B\u061B\n]+/;

// Двоеточие между цифрами — время («Вызов к Леонарду на 12:00»), а не конец
// метки: иначе пилюля выходила «…на 12:» с плашкой «00».
// Кавычки прозвища — часть имени в подписи: «Беатрис «Бетти» Беннет: тётя».
const PILL_LABEL_RE = /^([\p{L}\p{M}\p{N}\s/(),.'’\u2019«»"“”„-]{2,80}?)((?<!\d)[:\uFF1A]|[:\uFF1A](?!\d)|—|–|\s-)\s*(.*)$/u;

// Ищем зачины «Метка: » и режем строку перед каждым из них. Возвращает
// null, если меток меньше двух — тогда работает прежняя эвристика по «. ».
const LABEL_START_RE = /(?:^|[,.;]\s+|\s+[\u2014\u2013]\s+)([\p{L}\p{M}][\p{L}\p{M}\p{N}\s/()'\u2019«»"“”„-]{1,40}?)\s*[:\uFF1A]\s/gu;
function splitByLabels(text) {
    const cuts = [];
    LABEL_START_RE.lastIndex = 0;
    let m;
    while ((m = LABEL_START_RE.exec(text)) !== null) {
        cuts.push(m.index + m[0].indexOf(m[1]));
        // Следующий поиск начинаем сразу после двоеточия, иначе значение
        // с собственным двоеточием внутри съело бы соседнюю метку.
        LABEL_START_RE.lastIndex = m.index + m[0].length;
    }
    if (cuts.length < 2) return null;
    const parts = [];
    if (cuts[0] > 0) {
        const head = text.slice(0, cuts[0]).trim();
        if (head) parts.push(head);
    }
    for (let i = 0; i < cuts.length; i++) {
        parts.push(text.slice(cuts[i], i + 1 < cuts.length ? cuts[i + 1] : undefined));
    }
    return parts.map(p => p.replace(/[\s,;.]+$/, '').trim()).filter(Boolean);
}

// Горизонт цели. Порядок важен: «в будущем» должно попасть в дальний
// горизонт раньше, чем в ближний по слову «буд».
const ГОРИЗОНТЫ = [
  [/^\s*(сейчас|now|сию|немедленн)/i, 'is-now'],
  [/^\s*(скоро|soon|ближ|сегодня|вечер)/i, 'is-soon'],
  [/^\s*(будущ|потом|later|долгосроч|дальш)/i, 'is-later'],
];

// Значение целиком числовое (с единицей или без) — «11», «58 см», «75%».
const ЧИСЛО_ЦЕЛИКОМ = /^[<>~≈]?\s*\d+(?:[.,]\d+)?\s*(?:%|см|кг|м|мм|лет|года?|дней|дня|раз(?:а)?|cm|kg|m|mm|lbs?|years?|days?|times)?$/i;

// Английские метки, которые модель писала в полях закрытой части: частью по
// старым примерам промта, частью по привычке. Список собран сканом реальных
// чатов. Переводим только знакомые — незнакомую метку показываем как есть.
const ПЕРЕВОД_МЕТОК = {
  'date': 'Дата', 'partner': 'Партнёр', 'acts': 'Что было', 'ending': 'Финал',
  'penis state': 'Состояние члена', 'fetishes active': 'Активные фетиши',
  'volume': 'Громкость', 'smell': 'Запах', 'traces': 'Следы',
  'arousal level': 'Возбуждение', 'arousal': 'Возбуждение', 'protection': 'Защита',
  'sensitivity': 'Чувствительность', 'readiness for round 2': 'Готовность ко второму разу',
  'readiness': 'Готовность', 'physical aftermath': 'Тело после', 'emotional aftermath': 'Чувства после',
  'position': 'Поза', 'duration': 'Длительность', 'place': 'Место', 'location': 'Место',
  'mood': 'Настроение', 'desire level': 'Желание', 'lubrication': 'Смазка', 'wetness': 'Смазка',
  'orgasm': 'Оргазм', 'stamina': 'Выносливость', 'consent': 'Согласие',
};
// Сначала короткие коды из промта (vol, round2, now…), потом английские
// слова, которые модель писала по старым примерам.
export function перевестиМетку(метка) {
  const чистая = String(метка || '').trim();
  const ключ = чистая.toLowerCase().replace(/\s+/g, ' ');
  return МЕТКИ[ключ] || ПЕРЕВОД_МЕТОК[ключ] || чистая;
}

// Значки к меткам, которые повторяются из карточки в карточку. Только
// знакомые: выдумывать соответствие для произвольной метки нельзя.
const ЗНАЧКИ_МЕТОК = {
  'date': '📅', 'дата': '📅', 'когда': '📅',
  'partner': '👤', 'партнер': '👤', 'партнёр': '👤', 'с кем': '👤',
  'acts': '🔥', 'акты': '🔥', 'что было': '🔥',
  'ending': '💧', 'финал': '💧', 'конец': '💧',
  'place': '📍', 'место': '📍', 'где': '📍',
  'position': '📐', 'поза': '📐',
  'duration': '⏱', 'длительность': '⏱', 'сколько': '⏱',
  'protection': '🛡', 'защита': '🛡',
  'mood': '🌡', 'настроение': '🌡',
  'причина': '🎯', 'reason': '🎯',
  'дней': '📆', 'days': '📆',
  'стадия': '🪜', 'stage': '🪜',
  'sensitivity': '🎚', 'чувствительность': '🎚',
  'readiness': '🎚', 'готовность': '🎚',
  // Русские метки, в которые переводятся английские из закрытой части.
  'состояние члена': '🍆', 'активные фетиши': '🎀', 'громкость': '🔊',
  'запах': '🌫', 'следы': '💋', 'возбуждение': '💓',
  'готовность ко второму разу': '🔁', 'тело после': '🫧', 'чувства после': '💭',
  'желание': '💗', 'смазка': '💦', 'анус': '🍑', 'оргазм': '✨', 'выносливость': '🔋', 'согласие': '🤝',
  // Русские метки, которые модель уже писала сама по старому промту: те же
  // смыслы другими словами. Без них плитка из старого хода стояла без значка
  // рядом с переведённой соседкой со значком.
  'уровень возбуждения': '💓', 'уровень желания': '💗', 'состояние пениса': '🍆',
  'предохранение': '🛡', 'готовность ко 2 раунду': '🔁', 'окончание': '💧',
  'лобок/волосы': '🌿', 'анатомия': '🌸', 'грудь/соски': '🍒',
  'прикосновения': '🤲', 'реакции тела': '⚡', 'лицо и взгляд': '👀', 'влага и жидкости': '💧',
  'физические последствия': '🫧', 'эмоциональные последствия': '💭',
};

// Доля процентом в начале значения: «90%», «60% — слухи уже поползли».
const ДОЛЯ = /^\s*(\d{1,3})\s*%/;

// Количество предметов: «Патроны ×30», «Ключи x2».
const КОЛИЧЕСТВО = /\s*[×xх]\s*(\d+)\s*$/i;

function инициалы(имя) {
  return String(имя || '').trim() ? инициалыИмени(имя) : '·';
}

// «Остин Ларош, Дарен Ларош и Гордон Ларк» — несколько людей под одной
// меткой. Делим, только если каждая часть похожа на имя: с заглавной, не
// длиннее четырёх слов. «Мама и папа», «друзья, коллеги» — не группа.
export function именаГруппы(метка) {
  const части = String(метка || '').split(/\s*(?:[,、，]|\s+и\s+|\s+and\s+|\s*&\s*|\s+\+\s+)\s*/i).map(s => s.trim()).filter(Boolean);
  if (части.length < 2) return null;
  const имя = (s) => s.length <= 40 && /^[\p{Lu}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}가-힣«"']/u.test(s) && s.split(/\s+/).length <= 4;
  return части.every(имя) ? части : null;
}

// Кружок человека: инициалы и, если есть, аватарка поверх них.
function кружокЛица(имя, лицоПоИмени, стиль = '') {
  let адрес = null;
  try { адрес = typeof лицоПоИмени === 'function' ? лицоПоИмени(имя) : null; } catch (_) { адрес = null; }
  const картинка = адрес
    ? `<img src="${escapeHtml(String(адрес)).replace(/"/g, '&quot;')}" alt="" loading="lazy"`
      + ` onerror="this.parentNode.classList.remove('has-img');this.remove()">`
    : '';
  return `<i class="hud-pill-face${адрес ? ' has-img' : ''}" aria-hidden="true"${стиль ? ` style="${стиль}"` : ''}>`
    + `${escapeHtml(инициалы(имя))}${картинка}</i>`;
}

// лицоПоИмени — необязательная функция «имя → адрес аватарки или null». Нужна
// списку отношений: сами утилиты об аватарках ничего не знают.
// Пункты списка разделяет только «;» (и её полноширинный и арабский
// варианты) или перевод строки. Запятая — нет: ею модель уточняет внутри
// одного пункта («опекун, заменил отца»).
// Срок кодом — словами: «10d» → «10 дней», «2-3w» → «2–3 недели». Остальное — как есть.
const СРОКИ_КОДОМ = { min: ['минута', 'минуты', 'минут'], h: ['час', 'часа', 'часов'], d: ['день', 'дня', 'дней'], w: ['неделя', 'недели', 'недель'], mo: ['месяц', 'месяца', 'месяцев'], y: ['год', 'года', 'лет'] };
export function срокСловами(текст) {
  return String(текст ?? '').replace(/(?<![\p{L}\d.,])(~?)(\d{1,3})(?:\s?[-–]\s?(\d{1,3}))?\s?(min|mo|[hdwy])(?![\p{L}\d])/gu, (_, около, а, б, код) => {
    const n = +(б || а), к = n % 100, е = к % 10, ф = СРОКИ_КОДОМ[код];
    return `${около}${а}${б ? '–' + б : ''} ${к > 10 && к < 20 ? ф[2] : е === 1 ? ф[0] : е > 1 && е < 5 ? ф[1] : ф[2]}`;
  });
}

export function разбитьСписок(текст) {
  return String(текст ?? '').split(/[;\uFF1B\u061B\n]+/);
}

export function buildPillList(value, pillClass, forceSeparate = false, вид = '', лицоПоИмени = null) {
    const raw = flattenFieldValue(value);
    // Явный разделитель — воля автора: каждый кусок становится отдельной
    // пилюлей, даже если метку в нём распознать не удалось. Кроме обычной
    // «;» ловим её полноширинный и арабский варианты: модель иногда
    // отдаёт именно их, и текст склеивался в одну длинную пилюлю.
    // Разбиение по «. » — эвристика для сплошного текста, и только там
    // куски можно склеивать обратно в одно предложение.
    const explicit = EXPLICIT_SPLIT_RE.test(raw);
    // Явного разделителя может не быть: модель перечисляет пункты через
    // запятую («Sensitivity: 8, Readiness: high, ...»), и вся строка
    // склеивалась в одну длинную пилюлю — так вело себя поле
    // «Детализация NSFW». Если «;» нет, но в тексте два и больше зачинов
    // вида «Метка: », режем прямо перед метками. Куски при этом уже
    // разделены автором по смыслу, поэтому склеивать их обратно нельзя.
    const byLabel = explicit ? null : splitByLabels(raw);
    const separated = explicit || !!byLabel;
    const rawChunks = (explicit ? разбитьСписок(raw) : (byLabel || raw.split('. ')))
        .map(i => i.trim()).filter(i => i);

    const items = [];
    for (const chunk of rawChunks) {
        const match = chunk.match(PILL_LABEL_RE);
        // В «Отношениях» метка — это имя: переводить его как код нельзя,
        // человек по имени Date остался бы «Датой».
        if (match) {
            const label = вид === 'отношения' ? match[1].trim() : перевестиМетку(match[1]);
            // «xp: ожидал, что…» — метка «ожидал» и то же слово в начале
            // текста: на экране было «ожидал: ожидал, что…». Повтор снимаем.
            const повтор = label && String(match[3]).match(new RegExp('^' + label.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])[\\s,:—–-]*', 'iu'));
            const text = повтор && повтор[0].length < String(match[3]).length ? String(match[3]).slice(повтор[0].length) : match[3];
            // Тире отбивается пробелом с двух сторон: было «ПОЛГОДА— никого».
            const sep = /^\s*[—–]\s*$/.test(match[2]) ? ' ' + match[2].trim() : match[2];
            items.push({ label, sep, text });
        }
        else if (items.length > 0 && items[items.length - 1].label && /(?:kink|fetish|nogo|noturn)-pill/.test(pillClass)
            && chunk.split(/\s+/).length <= 4 && !/[.!?…]$/.test(chunk)) {
            // «Жёсткий секс: да, предпочитает доминирование; охотно» — «насколько
            // охотно» модель отделила «;» от своей метки. Без метки такой хвост
            // стоял отдельной непонятной плиткой; возвращаем его на место.
            items[items.length - 1].text += ', ' + chunk;
        }
        else if (items.length > 0 && !forceSeparate && !separated) {
            // Продолжение предыдущего предложения — дописываем в ту же пилюлю.
            items[items.length - 1].text += '. ' + chunk;
        }
        else { items.push({ label: '', sep: '', text: chunk }); }
    }
    return items.map(item => {
        let классы = pillClass;
        let передМеткой = '';
        // Переменные плитки: корешок и налёт фона читают их со самой
        // плитки, а не с вложенного кружка.
        let стиль = '';
        // Горизонт цели: кромка и метка окрашиваются по нему.
        if (вид === 'цели' && item.label) {
            const г = ГОРИЗОНТЫ.find(([rx]) => rx.test(item.label));
            if (г) классы += ' ' + г[1];
        }
        // Отношения: кружок с инициалами, цвет выводим из имени, чтобы
        // один и тот же человек всегда был одного цвета.
        if (вид === 'отношения' && item.label) {
            // Тон человека — сдвиг от главного тона темы (palette.js пишет
            // --hud-tone-base): каждый различим, но все в гамме темы.
            const сдвиг = hudHashSeed(item.label) % 81 - 40;
            классы += ' has-face';
            стиль += '--тон-сдвиг:' + сдвиг + ';';
            // Аватарка ложится поверх инициалов. Не загрузилась — картинка
            // убирает себя, и снова видны инициалы.
            // Несколько людей под одной меткой — стопка кружков, у каждого
            // свой цвет и аватарка; больше четырёх — «+N».
            const группа = именаГруппы(item.label);
            if (группа) {
                классы += ' is-group';
                const видно = группа.slice(0, 4);
                передМеткой = '<span class="hud-pill-faces" aria-hidden="true">'
                  + видно.map(n => кружокЛица(n, лицоПоИмени, '--тон-сдвиг:' + (hudHashSeed(n) % 81 - 40) + ';')).join('')
                  + (группа.length > видно.length ? `<i class="hud-pill-face is-more">+${группа.length - видно.length}</i>` : '')
                  + '</span>';
                item.группа = группа;
            } else {
                передМеткой = кружокЛица(item.label, лицоПоИмени);
            }
        }
        // Значок знакомой метки. Ставим перед подписью, саму подпись не
        // трогаем: кто читает, а не сканирует, ничего не теряет.
        const значокМетки = item.label
            ? ЗНАЧКИ_МЕТОК[item.label.trim().toLowerCase().replace(/ё/g, 'е')] || ''
            : '';
        const labelHtml = item.группа
            ? `<span class="hud-pill-label is-group">`
              + item.группа.map(n => `<span class="hud-pill-who" style="--тон-сдвиг:${hudHashSeed(n) % 81 - 40};">${escapeHtml(n)}</span>`).join('<span class="hud-pill-and">, </span>')
              + `<span class="hud-pill-sep">${escapeHtml(item.sep)}</span></span><span class="hud-pill-br"></span>`
            : item.label
            // Подпись-предложение («Контраст полной груди…») капсом не
            // читается: длинная — в обычном регистре.
            ? `<span class="hud-pill-label${item.label.length > 32 ? ' is-long' : ''}">`
              + (значокМетки ? `<i class="hud-pill-ico" aria-hidden="true">${значокМетки}</i>` : '')
              + `${escapeHtml(item.label)}${escapeHtml(item.sep)}</span> `
            : '';
        // Количество отделяем от названия: «Патроны ×30» читается как
        // название и число, а не как одна длинная строка.
        const кол = item.text.match(КОЛИЧЕСТВО);
        const тело = кол ? item.text.slice(0, кол.index).trim() : item.text;
        // Число — плашкой: в столбце из нескольких пилюль они встают в ряд.
        const текст = ЧИСЛО_ЦЕЛИКОМ.test(тело)
            ? `<span class="hud-pill-num">${escapeHtml(тело)}</span>`
            : applyTooltips(тело);
        // Пробел перед плашкой нужен только если перед ней что-то есть: у
        // «Патроны: ×30» тела нет вовсе, и пробел давал двойной отступ.
        const хвостКол = кол ? (тело ? ' ' : '') + `<span class="hud-pill-count">×${escapeHtml(кол[1])}</span>` : '';
        // Доля процентом — полоской по низу плитки: две такие пилюли
        // сравниваются взглядом, а не чтением.
        const д = item.text.match(ДОЛЯ);
        let полоса = '';
        if (д) {
            классы += ' has-meter';
            полоса = `<i class="hud-pill-meter" style="--доля:${Math.min(100, Number(д[1]))}%" aria-hidden="true"></i>`;
        }
        const атрибутСтиля = стиль ? ` style="${стиль}"` : '';
        return `<div class="${классы}"${атрибутСтиля}>${передМеткой}${labelHtml}${текст}${хвостКол}${полоса}</div>`;
    }).join('');
}

// Канонизация ключей HUD: модель присылает и короткие коды ('T', 'Wth'),
// и русские/английские названия. Нужна и парсеру, и рендеру карточек.
const нормаКлюча = (s) => String(s).trim().toLowerCase().replace(/[ё]/g, 'е').replace(/[\s_-]+/g, ' ');
let таблицаКлючей = null;
export function mapKey(k) {
  const raw = String(k ?? '').trim();
  const n = нормаКлюча(raw);
  if (!таблицаКлючей) {
    // Строим один раз: прежде объект из полутора сотен пар создавался
    // заново на каждый вызов, а вызовов на карточку — сотни. Ключи словаря
    // нормализуются так же, как входное имя: иначе «flag-monitor» и
    // «nsfw_det» не находились никогда.
    таблицаКлючей = new Map();
    for (const [к, имя] of Object.entries(НАЗВАНИЯ_ПОЛЕЙ)) таблицаКлючей.set(нормаКлюча(к), имя);
  }
  return таблицаКлючей.get(n) || raw;
}

// Невидимый знак после первой буквы: не даёт World Info поймать
// имя из HUD как ключевое слово и активировать лорбук. Именно U+2060, а не
// U+200B: по U+200B узкая карточка переносила строку («Э|леонора», «С|вятцы»).
// Первый знак целиком: сущность (&quot;), флаг, эмодзи со всеми частями или буква с ударением.
const ПЕРВЫЙ_ЗНАК = /^(?:&(?:#\d+|#x[\da-f]+|[a-z]+);|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}[\uFE0E\uFE0F\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]*(?:\u200D\p{Extended_Pictographic}[\uFE0E\uFE0F\u{1F3FB}-\u{1F3FF}]*)*|[\s\S]\p{M}*)/iu;
export function defeatWI(text) {
    if (!text || typeof text !== 'string' || text.length < 2) return text;
    // Текст уже экранирован и начинается с сущности (&quot;…) — ставим
    // невидимый знак после неё, а не внутрь. И не внутрь эмодзи: «🔥 Имя»
    // показывалось двумя ромбами с вопросом.
    // Число, дату, время и градусы не трогаем: «1|5°C» при пересчёте в °F читалось как «5°C».
    if (/^\s*[+\-−–~≈]?\s?\d/.test(text)) return text;
    const голова = (text.match(ПЕРВЫЙ_ЗНАК) || [text.charAt(0)])[0];
    return голова + '\u2060' + text.slice(голова.length);
}

// Разбирает «Имя -> Адресат: текст». Модель переписывает шаблон промта
// «[Sender] -> [Recipient]: …» буквально — имена бывают в скобках:
// «[Кирилл] -> [Алиса]: Ты где?», «[Кирилл]: Ты где?», «[Кирилл] Ты где?».
// Раньше скобки оставались в тексте («[Кирилл] Ты где?» от Unknown), а окно
// правки прятало их как незнакомый тег — стереть было нельзя.
// Теги в начале текста ([PHOTO: …], [VOICE_0:42], [DRAFT]) — не имена.
const НЕ_ИМЯ_В_СКОБКАХ = /^(?:VOICE|ГОЛОС|PHOTO|ФОТО|IMG|СНИМОК|VIDEO|ВИДЕО|VID|РОЛИК|CALL|ЗВОНОК|POLL|ОПРОС|ГОЛОСОВАНИЕ|REPLY|ОТВЕТ|RE|FWD|FORWARD|ПЕРЕСЛАНО|BY|DRAFT|ЧЕРНОВИК|DELETED?|УДАЛЕНО|STICKER|СТИКЕР|GIF|LOCATION|ГЕО|FILE|ФАЙЛ)(?:[\s_:]|$)/i;
const ИМЯ_АДРЕСА = String.raw`(?:\[\s*[^\][:|]+?\s*\]|[^:[\]|]+?)`;
const АДРЕС = new RegExp(String.raw`^(${ИМЯ_АДРЕСА})(?:\s*(?:->|→)\s*(${ИМЯ_АДРЕСА}))?\s*:\s*([\s\S]*)$`, 'u');
const ИМЯ_БЕЗ_ДВОЕТОЧИЯ = /^\[\s*(\p{Lu}[\p{L}\p{M}'’.-]*(?: +[\p{L}][\p{L}\p{M}'’.-]*)*)\s*\](?:\s*(?:->|→)\s*\[\s*([^\][:|]+?)\s*\])?\s*([\s\S]*)$/u;
const безСкобок = (s) => String(s || '').trim().replace(/^\[\s*([\s\S]*?)\s*\]$/, '$1').trim();
export function разобратьАдресСообщения(тело) {
  const t = String(тело ?? '').trim();
  const адрес = t.match(АДРЕС);
  if (адрес && !НЕ_ИМЯ_В_СКОБКАХ.test(безСкобок(адрес[1])) && !(адрес[2] && НЕ_ИМЯ_В_СКОБКАХ.test(безСкобок(адрес[2])))) {
    return { sender: безСкобок(адрес[1]), recipient: безСкобок(адрес[2]), body: адрес[3].trim() };
  }
  const скобки = t.match(ИМЯ_БЕЗ_ДВОЕТОЧИЯ);
  if (скобки && !НЕ_ИМЯ_В_СКОБКАХ.test(скобки[1])) return { sender: скобки[1].trim(), recipient: (скобки[2] || '').trim(), body: скобки[3].trim() };
  return { sender: '', recipient: '', body: t };
}

// Слэш перед знаком, который JSON не экранирует: «\_», «\*», «\'» (разметка), «C:\Games».
// JSON.parse на нём останавливается («Bad escaped character»), и из-за одного знака
// терялся весь HUD. Идём парами «слэш + знак», поэтому верные «\\», «\"», «\n» целы.
// Перед знаком препинания слэш лишний, перед буквой или цифрой — часть текста.
export function битыеСлэши(s) {
  return s.replace(/\\(?:(["\\/bfnrt]|u[0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|([\s\S])|$)/g, (всё, верный, hex, знак) => {
    if (верный) return всё;
    if (hex) return '\\u00' + hex;
    if (знак === undefined) return '';
    if (знак === '\n') return '\\n';
    return /[\p{L}\p{N}]/u.test(знак) ? '\\\\' + знак : знак;
  });
}
