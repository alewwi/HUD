// hud-manager/misunderstandings.js
//
// «Недопонимание» (me.mis, галка misList). Одно событие, которое двое
// поняли по-разному, и оба молчат: гордость, страх, обида. Модель держит
// у каждого свою версию (верно / ошибается / неясно) и стадию:
//   brew — копится, tense — натянуто, edge — на грани,
//   broke — сорвались (ссора была, но правду так и не сказали),
//   ready — хотят объясниться (только в режиме «вместе со мной»),
//   clear — развязано (живёт один ход, как сработавшее ружьё).
//
// Кто решает, когда развязать (settings.misResolve):
//   'model'    — модель сама, но только если в ответе правда объяснились;
//   'together' — модель не развязывает: её «clear» HUD превращает в «ready»,
//                пока игрок не нажмёт «Разрешить развязку».
// Кнопки игрока (хранятся в метаданных чата, ключ tavernosHudMis):
//   talk  — «Пусть поговорят»: просьба к следующему ответу;
//   done  — «Уже поговорили»: развязано за кадром, сразу;
//   allow — «Разрешить развязку» (режим 'together').
// Каждая кнопка — запись {к: ключ события, в: вид, ход: номер ответа в чате}.
// Действует на ответы после своего хода: свайп следующего ответа снова
// получает ту же заметку, удалённые выше сообщения сдвигают номер (chat-shift.js).
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { сохранитьМету } from './chat-save.js?v=23.91.30-species.1';
import { этоОтвет } from './reply-target.js?v=23.91.30-species.1';
import { settings } from './settings.js?v=23.91.30-species.1';
import { наСдвиг } from './chat-shift.js?v=23.91.30-species.1';

export const КЛЮЧ_МЕТА = 'tavernosHudMis';
const объект = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const строка = (v) => (v === null || v === undefined ? '' : typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');

export const включено = (s = settings) => !!s && s.enableMemory !== false && s.misList !== false;
export const вместе = (s = settings) => !!s && s.misResolve === 'together';

// ── Стадии ─────────────────────────────────────────────────────────
// Код модели → номер стены (1…5). ready рисуется как «на грани» с просьбой.
const СТАДИИ = { brew: 1, tense: 2, edge: 3, ready: 3, broke: 4, clear: 5 };
export function кодСтадии(v) {
  const s = строка(v).toLowerCase().replace(/[^a-zа-яё ]/g, '').trim();
  if (!s) return 'brew';
  if (/^(clear|cleared|resolved|done|развязан)/.test(s)) return 'clear';
  if (/^(ready|ripe|wants?)/.test(s)) return 'ready';
  if (/^(broke|burst|fight|blow|сорвал)/.test(s)) return 'broke';
  if (/^(edge|brink|на грани)/.test(s)) return 'edge';
  if (/^(tense|strain|натянут)/.test(s)) return 'tense';
  return 'brew';
}
export const стена = (код) => СТАДИИ[код] || 1;

// ── Пункт: короткие ключи модели и длинные синонимы ────────────────
const ВЕРНО = (v) => {
  const s = строка(v).toLowerCase();
  if (/^(t|true|yes|right|correct|верно|да|прав)/.test(s) || v === true) return 'yes';
  if (/^(f|false|no|wrong|mistaken|ошиб|нет|неверно)/.test(s) || v === false) return 'no';
  return 'unk';
};
const взять = (о, ...ключи) => { for (const к of ключи) if (о[к] !== undefined && о[к] !== null) return о[к]; return undefined; };

function версия(x) {
  if (!объект(x)) return null;
  const n = строка(взять(x, 'n', 'name', 'who'));
  if (!n) return null;
  return {
    n,
    b: строка(взять(x, 'b', 'belief', 'thinks', 'believes')),
    ok: ВЕРНО(взять(x, 'ok', 'right', 'true', 'correct')),
    fl: строка(взять(x, 'fl', 'feel', 'feeling', 'feels')),
    why: строка(взять(x, 'why', 'silence', 'silent', 'reason')),
  };
}

/** Пункт me.mis к одному виду. Без события или без двоих — не пункт (null). */
export function разобратьПункт(x) {
  if (!объект(x)) return null;
  const ev = строка(взять(x, 'ev', 'event', 'what'));
  const сырые = взять(x, 'v', 'views', 'sides', 'who');
  const v = (Array.isArray(сырые) ? сырые : []).map(версия).filter(Boolean);
  if (!ev || v.length < 2) return null;
  const tr = строка(взять(x, 'tr', 'truth'));
  return {
    id: строка(x.id),
    ev,
    tr: /^\?+$|^(unknown|none|n\/a|неизвестно)$/i.test(tr) ? '' : tr,
    v,
    st: кодСтадии(взять(x, 'st', 'stage', 'status')),
    brg: строка(взять(x, 'brg', 'bridge', 'knowsBoth')),
    how: строка(взять(x, 'how', 'resolved')),
    pl: x.pl === 1 || x.pl === true ? 1 : 0,
  };
}
export const разобратьСписок = (список) => (Array.isArray(список) ? список.map(разобратьПункт).filter(Boolean) : []);

// Ключ события: по нему кнопки игрока узнают «то же недопонимание» в
// следующих ходах (номер [u2] модель может и сменить).
export const ключСобытия = (ev) => строка(ev).toLowerCase().replace(/ё/g, 'е').replace(/[«»"'`.,;:!?()\[\]—–-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
// То же событие другими словами: модель, переписывая список целиком
// (память не обновлениями), может чуть иначе пересказать событие —
// «у кафе» → «возле кафе». Кнопка игрока не должна от этого теряться.
const слова = (к) => new Set(String(к || '').split(' ').filter(w => w.length > 2));
export function тотЖеКлюч(а, б) {
  if (!а || !б) return false;
  if (а === б) return true;
  // Обрезанный до 80 знаков ключ и его полная версия.
  if (Math.min(а.length, б.length) >= 40 && (а.startsWith(б) || б.startsWith(а))) return true;
  const А = слова(а), Б = слова(б);
  if (А.size < 3 || Б.size < 3) return false;
  let общих = 0;
  for (const w of А) if (Б.has(w)) общих++;
  return общих / (А.size + Б.size - общих) >= 0.7;
}

// ── Хранилище кнопок игрока ─────────────────────────────────────────
let пример = null;
/** Для примера «Кастомизации» и тестов: в чат ничего не пишется. */
export function задатьПримерНедопониманий(набор) { пример = набор || null; }

function мета() {
  try { const c = window.SillyTavern?.getContext?.(); return c && (c.chatMetadata || c.chat_metadata) || null; } catch (_) { return null; }
}
function хранилище(создать = false) {
  if (пример) { if (!Array.isArray(пример.д)) пример.д = []; return пример; }
  const м = мета();
  if (!м) return null;
  if (!объект(м[КЛЮЧ_МЕТА])) { if (!создать) return null; м[КЛЮЧ_МЕТА] = {}; }
  if (!Array.isArray(м[КЛЮЧ_МЕТА].д)) м[КЛЮЧ_МЕТА].д = [];
  return м[КЛЮЧ_МЕТА];
}
function сохранить() {
  if (пример) return;
  try { const c = window.SillyTavern?.getContext?.(); сохранитьМету(c); } catch (_) { /* со следующим */ }
}
const ПРЕДЕЛ = 40;

export function действия() { return (хранилище()?.д || []).filter(з => объект(з) && з.к && з.в && Number.isInteger(з.ход)); }

// Точное совпадение ключа главнее похожего.
function найти(ключ, вид, подходит) {
  const к = ключСобытия(ключ);
  const все = действия().filter(з => з.в === вид && подходит(з) && тотЖеКлюч(з.к, к));
  const точные = все.filter(з => з.к === к);
  return (точные.length ? точные : все).pop() || null;
}
/** Запись кнопки, что действует на ответ номер ход (то есть сделана раньше). */
export function действиеДля(ключ, вид, ход = Infinity) {
  return найти(ключ, вид, з => з.ход < ход);
}
/** Сделана ли кнопка на этом ходе или раньше (для показа в карточке хода). */
export function действиеНаХоде(ключ, вид, ход) {
  return найти(ключ, вид, з => з.ход <= ход);
}

export function записатьДействие(ключ, вид, ход) {
  const х = хранилище(true);
  if (!х || !['talk', 'done', 'allow'].includes(вид) || !Number.isInteger(ход)) return false;
  const к = ключСобытия(ключ);
  х.д = х.д.filter(з => !(объект(з) && тотЖеКлюч(з.к, к) && з.в === вид));
  х.д.push({ к, в: вид, ход });
  if (х.д.length > ПРЕДЕЛ) х.д.splice(0, х.д.length - ПРЕДЕЛ);
  сохранить();
  return true;
}
export function снятьДействие(ключ, вид) {
  const х = хранилище();
  if (!х) return false;
  const к = ключСобытия(ключ);
  const было = х.д.length;
  х.д = х.д.filter(з => !(объект(з) && тотЖеКлюч(з.к, к) && з.в === вид));
  if (х.д.length !== было) { сохранить(); return true; }
  return false;
}

// Удалили сообщения выше — кнопка едет за своим ходом; удалили сам ход —
// запись остаётся на месте удалённого (новый номер — ближайший выше).
наСдвиг(({ новый }) => {
  const х = хранилище();
  if (!х) return false;
  let изменено = false;
  for (const з of х.д) {
    if (!объект(з) || !Number.isInteger(з.ход)) continue;
    let н = новый(з.ход);
    if (н === null) { н = з.ход; for (let i = з.ход - 1; i >= 0; i--) { const т = новый(i); if (т !== null) { н = т; break; } } if (н === з.ход) н = 0; }
    if (н !== з.ход) { з.ход = н; изменено = true; }
  }
  return изменено;
});

// ── Свежий ответ: кнопки и замок поверх написанного моделью ──────────
/**
 * hud — разобранный ход в кодах (me.mis — список пунктов модели), ход — его
 * номер в чате. Меняет пункты на месте; true, если что-то поменялось.
 *  · «Уже поговорили» раньше этого хода — пункт развязан (pl: 1);
 *  · режим «вместе со мной»: clear без разрешения — ready.
 */
/** Номера ответов модели в чате по возрастанию. */
export function номераОтветов(чат) {
  const out = [];
  if (Array.isArray(чат)) чат.forEach((m, i) => { if (этоОтвет(m)) out.push(i); });
  return out;
}
function чатСейчас() {
  try { const c = window.SillyTavern?.getContext?.(); return Array.isArray(c?.chat) ? c.chat : []; } catch (_) { return []; }
}
export function применитьКОтвету(hud, ход, ответы = () => номераОтветов(чатСейчас())) {
  if (!включено() || !объект(hud) || !объект(hud.me) || !Array.isArray(hud.me.mis)) return false;
  let было = false;
  // «Уже поговорили» — только у первого ответа после кнопки (и его свайпов):
  // то же событие, вернувшееся в сюжет позже, — уже новое недопонимание.
  // Список ответов считаем, только когда кнопка была: на длинном чате это
  // делалось бы для каждой карточки.
  const свежее = (з) => { if (!з) return false; if (typeof ответы === 'function') ответы = ответы(); const п = ответы.find(i => i > з.ход); return п === undefined || п >= ход; };
  for (const x of hud.me.mis) {
    if (!объект(x)) continue;
    const ev = строка(взять(x, 'ev', 'event'));
    if (!ev) continue;
    const ст = кодСтадии(взять(x, 'st', 'stage'));
    if (свежее(действиеДля(ev, 'done', ход))) {
      if (ст !== 'clear' || x.pl !== 1) { x.st = 'clear'; x.pl = 1; было = true; }
      continue;
    }
    if (вместе() && ст === 'clear' && !действиеДля(ev, 'allow', ход) && !действиеДля(ev, 'talk', ход)) { x.st = 'ready'; было = true; }
  }
  return было;
}

// ── Заметки модели ──────────────────────────────────────────────────
const имена = (п) => п.v.map(в => в.n).join(' and ');
/**
 * Заметки к ответу номер цель (новый ответ — длина чата; свайп — номер
 * последнего ответа). Заметка кнопки уходит только в первый ответ после
 * неё: свайп этого ответа получает её снова, следующий — уже нет.
 * пункты — недопонимания последнего хода (разобранные), ответы — номера
 * ответов модели в чате по возрастанию.
 */
export function заметкиМодели(пункты, цель, ответы = []) {
  if (!включено()) return '';
  const строки = [];
  const первыйПосле = (ход) => ответы.find(i => i > ход);
  for (const п of пункты) {
    if (п.st === 'clear') continue;
    for (const вид of ['done', 'talk', 'allow']) {
      const з = действиеДля(п.ev, вид, цель);
      if (!з) continue;
      // Разрешение действует, пока не развязали, — напоминаем каждый ход
      // (в режиме «вместе со мной» без него модель развязывать не станет).
      const первый = первыйПосле(з.ход);
      if (вид !== 'allow' && первый !== undefined && первый < цель) continue;
      if (вид === 'allow' && !вместе()) continue;
      if (вид === 'done') строки.push(`- ${имена(п)} have already talked "${п.ev}" through off-screen: the truth${п.tr ? ` (${п.tr})` : ''} is now known to both, and the hurt is behind them. Play them that way. In "me"."mis" write this item with "st": "clear" and a few words in "how".`);
      else if (вид === 'talk') строки.push(`- The player asks: in this reply let ${имена(п)} finally talk about "${п.ev}", so that the truth comes out and the misunderstanding clears, in a scene that fits the story and their characters. Then write it with "st": "clear".`);
      else строки.push(`- The player allows ${имена(п)} to clear up "${п.ev}" when the story brings them to it; then you may write "st": "clear".`);
      break;
    }
  }
  return строки.length ? `[Misunderstandings — the player's decisions]\n${строки.join('\n')}` : '';
}
