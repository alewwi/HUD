// hud-manager/user-chat.js
//
// Переписка игрока на своём телефоне (cm или phx), в телефоне персонажа
// и в перехватах (tp). Направление сообщений и звонков — со стороны владельца.
//
// Здесь — чистая часть: какой чат игрока, строка сообщения в формате модели,
// время отправки, дописывание в HUD сообщения, промпт для ответа, разбор
// ответа и заметка для следующего ответа модели. Окно, кнопки и запрос —
// user-chat-ui.js.
//
// Переписка живёт в HUD того свайпа, где её писали: другой свайп её не видит.
// Дальше она идёт только в следующий ответ — в снимке прошлого HUD и
// заметкой «между ходами игрок писал…» (заметкаДляОтвета).

import { собратьСообщение, разобратьСообщениеПравки } from './block-edit.js?v=23.91.12-species.1';
import { тотЖеСтрого, namesLikelySame, настоящееИмяКонтакта } from './names.js?v=23.91.12-species.1';
import { имяБезПриставки, битыеСлэши } from './utils.js?v=23.91.12-species.1';
import { подписьПеревода } from './render/msg-parts.js?v=23.91.12-species.1';

const объект = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const текст = (v) => (v === null || v === undefined ? '' : String(v)).trim();
const ПУСТО = /^(?:|empty|none|null|unknown)$/i;

/**
 * Тот же человек: имя игрока, его вариант или {{user}}. игрок — имя или
 * список имён (как он записан в этом телефоне — именаИгрока).
 */
export function этоИгрок(имя, игрок) {
  if (Array.isArray(игрок)) return игрок.some(п => этоИгрок(имя, п));
  const и = текст(имя), п = текст(игрок);
  if (!и) return false;
  if (/^\{\{\s*user\s*\}\}$/i.test(и)) return true;
  if (!п) return false;
  return тотЖеСтрого(и, п);
}

/**
 * Как игрок записан в этом телефоне: его имя и имена контактов, чьё настоящее
 * имя — он («Озерова» с настоящим «Вера Озерова»). Модель пишет такие чаты и
 * реплики под записанным именем. контакты — phone.contacts ({ name, realName })
 * или коды phn.ct ({ n, rn }).
 */
export function именаИгрока(игрок, контакты = []) {
  const out = [текст(игрок)].filter(Boolean);
  for (const c of Array.isArray(контакты) ? контакты : []) {
    if (!объект(c)) continue;
    const записан = текст(c.name ?? c.n), настоящее = настоящееИмяКонтакта(c);
    if (записан && настоящее && этоИгрок(настоящее, игрок) && !out.some(x => x.toLowerCase() === записан.toLowerCase())) out.push(записан);
  }
  return out;
}

/** Отправитель и адресат строки «Кто -> Кому: текст | время | статус». */
export function сторонаСтроки(строка) {
  const м = разобратьСообщениеПравки(строка);
  return { от: м.от, кому: м.кому };
}

const участники = (pp) => текст(pp).split(/[;,]/).map(текст).filter(Boolean);

/** Игрок пишет или получает хоть одно сообщение этого списка. */
export function игрокВСообщениях(ms, игрок) {
  return (Array.isArray(ms) ? ms : []).some(s => {
    const { от, кому } = сторонаСтроки(s);
    return этоИгрок(от, игрок) || этоИгрок(кому, игрок);
  });
}

/** Участники на другом конце переписки игрока. Сначала используем явный состав. */
export function собеседникиЧата(ключ, чат, игрок, настоящееИмя = имя => имя) {
  const люди = [];
  const добавить = имя => {
    if (ПУСТО.test(текст(имя)) || этоИгрок(имя, игрок)) return;
    const и = настоящееИмя(текст(имя));
    if (!этоИгрок(и, игрок) && !люди.some(x => тотЖеСтрого(x, и))) люди.push(и);
  };
  участники(чат?.pp || чат?.participants).forEach(добавить);
  if (люди.length) return люди;
  const строки = чат?.ms ?? чат?.messages;
  for (const строка of Array.isArray(строки) ? строки : []) {
    const { от, кому } = сторонаСтроки(строка);
    добавить(от);
    // Имя группы в адресате не является ещё одним участником.
    if (!тотЖеСтрого(кому, ключ) && !/^(?:все|всем|all|everyone|group|группа|чат|chat)$/i.test(кому)) добавить(кому);
  }
  if (!люди.length) добавить(ключ);
  return люди;
}

/** Чат телефона (cm, в кодах: { ow, pp, ms }) — переписка с игроком. */
export function чатСИгроком(ключ, чат, игрок) {
  if (!объект(чат)) return false;
  if (этоИгрок(ключ, игрок)) return true;
  if (участники(чат.pp ?? чат.participants).some(и => этоИгрок(и, игрок))) return true;
  return игрокВСообщениях(чат.ms ?? чат.messages, игрок);
}

/** Перехват (tp, в кодах: { tg, cn, pp, ms }) — переписка игрока с другим. */
export function перехватИгрока(п, игрок) {
  if (!объект(п)) return false;
  if (этоИгрок(п.tg ?? п.target, игрок)) return false;
  if (этоИгрок(п.cn ?? п.chatName, игрок)) return true;
  if (участники(п.pp ?? п.participants).some(и => этоИгрок(и, игрок))) return true;
  return игрокВСообщениях(п.ms ?? п.messages, игрок);
}

/* --- Время ------------------------------------------------------------------ */

const ЧАСЫ = /\b(\d{1,2}):(\d{2})\b/;
const вМинуты = (s) => { const м = String(s || '').match(ЧАСЫ); return м ? +м[1] * 60 + +м[2] : null; };
const изМинут = (n) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
// День в поле времени («Вчера, 22:30», «12.10, 14:05») — не сегодняшнее.
const СДНЁМ = /(?:вчера|позавчера|yesterday|\d{1,2}\.\d{1,2})/i;

/**
 * Время нового сообщения: часы сцены, но не раньше последнего сегодняшнего
 * сообщения чата — переписка не идёт назад. Сообщение подряд — та же минута.
 */
export function времяОтправки(времяСцены, ms) {
  let база = вМинуты(времяСцены);
  for (const s of Array.isArray(ms) ? ms : []) {
    const поле = String(s || '').split('|')[1] || '';
    if (!поле.trim() || СДНЁМ.test(поле)) continue;
    const м = вМинуты(поле);
    if (м !== null && (база === null || м > база)) база = м;
  }
  return база === null ? '' : изМинут(база);
}

/* --- Строка сообщения ---------------------------------------------------------- */

/** Длительность голосового по числу слов: около двух с половиной слов в секунду. */
export function длительностьГолоса(слова) {
  const n = текст(слова).split(/\s+/).filter(Boolean).length;
  const с = Math.max(2, Math.min(600, Math.round(n / 2.5) + 1));
  return `${Math.floor(с / 60)}:${String(с % 60).padStart(2, '0')}`;
}

/**
 * Строка игрока в формате модели. м: { вид: text|voice|photo|video|call|poll,
 * текст, что (снимок/ролик), ответ: { кто, что }, переслано, опрос: { вопрос, варианты: [текст] } }.
 * Статус — Unread: персонаж ещё не прочёл.
 */
export function строкаИгрока({ игрок, кому, время = '', м = {}, свой = false, кем = '' }) {
  const вид = ['voice', 'photo', 'video', 'call', 'poll'].includes(м.вид) ? м.вид : 'text';
  return собратьСообщение({
    от: игрок, кому: кому || '', текст: вид === 'call' || вид === 'poll' ? '' : текст(м.текст), время,
    статус: 'unread', статусКак: '', вид,
    голос: { длит: вид === 'voice' ? длительностьГолоса(м.текст) : '' },
    // Своя картинка: ссылка на файл — в конце описания (render/msg-parts.js, файлСнимка).
    фото: { что: вид === 'photo' ? [текст(м.что), м.файл ? `(file: ${м.файл})` : ''].filter(Boolean).join(' ') : '' },
    видео: { длит: '', что: вид === 'video' ? текст(м.что) : '' },
    // Игрок звонит владельцу телефона — на этом телефоне звонок входящий;
    // на своём телефоне (свой) — исходящий. Исход решит модель (применитьОтвет).
    звонок: { куда: свой ? 'out' : 'in', исход: 'missed', длит: '' },
    опрос: { вопрос: текст(м.опрос && м.опрос.вопрос), варианты: ((м.опрос && м.опрос.варианты) || []).map(т => ({ текст: т, кто: '' })) },
    ответ: м.ответ && текст(м.ответ.что) ? { кто: текст(м.ответ.кто), что: текст(м.ответ.что) } : null,
    переслано: м.переслано ? текст(м.переслано) : null,
    // Чужая рука: строка уходит от владельца (игрок), набрал её кем.
    кем: текст(кем) || null, прочее: [],
  }).replace(/\[CALL: (incoming|outgoing), missed\]/, '[CALL: $1]');
}

/** Строки игрока, ещё не прочитанные, становятся прочитанными. */
export function прочитатьСтрокиИгрока(ms, игрок) {
  return (Array.isArray(ms) ? ms : []).map(s => {
    const м = разобратьСообщениеПравки(s);
    if (!этоИгрок(м.от, игрок) || м.статус !== 'unread') return s;
    return собратьСообщение({ ...м, статус: 'read', статусКак: '' });
  });
}

/** Последняя строка игрока — звонок без исхода: { индекс } или null. */
function звонокБезИсхода(ms, игрок) {
  for (let i = (ms || []).length - 1; i >= 0; i--) {
    const м = разобратьСообщениеПравки(ms[i]);
    if (!этоИгрок(м.от, игрок)) return null;
    if (м.вид === 'call') return /\[CALL:\s*(?:incoming|outgoing)\]/i.test(ms[i]) ? { индекс: i } : null;
  }
  return null;
}

/* --- Настоящие снимки игрока ------------------------------------------------------ */

const ТЕГ_ФОТО = /\[(?:PHOTO|ФОТО|IMG|СНИМОК)\s*:?\s*([^\]]*)\]/i;
const ФАЙЛ_В_ОПИСАНИИ = /\s*\(file:\s*(hud-photo-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp|gif))\s*\)\s*$/i;
/** Имя для файла снимка: только латиница, цифры и «-» (так велит Таверна). */
export function имяФайлаСнимка(расширение = 'jpg', сейчас = Date.now()) {
  const р = String(расширение || 'jpg').toLowerCase().replace(/[^a-z]/g, '') || 'jpg';
  return `hud-photo-${сейчас.toString(36)}-${Math.random().toString(36).slice(2, 8)}.${р === 'jpeg' ? 'jpg' : р}`;
}
/** Хвост строк игрока: номера строк подряд с конца. */
function хвостИгрока(ms, игрок) {
  const out = [];
  for (let i = (ms || []).length - 1; i >= 0 && этоИгрок(сторонаСтроки(ms[i]).от, игрок); i--) out.unshift(i);
  return out;
}
/** Файлы настоящих снимков в непрочитанных строках игрока в конце чата: [{ индекс, файл, описание }]. */
export function новыеСнимки(ms, игрок) {
  return хвостИгрока(ms, игрок).filter(i => /\|\s*unread\s*$/i.test(ms[i])).map(i => {
    const т = String(ms[i]).match(ТЕГ_ФОТО);
    const ф = т && т[1].match(ФАЙЛ_В_ОПИСАНИИ);
    return ф ? { индекс: i, файл: ф[1], описание: т[1].slice(0, ф.index).trim() } : null;
  }).filter(Boolean);
}
/**
 * Описания от модели — в снимки игрока без описания (по порядку). Ссылка на
 * файл остаётся: следующие ходы знают, что на фото, а экран — где картинка.
 */
export function вписатьОписанияСнимков(ms, игрок, описания) {
  const список = (Array.isArray(описания) ? описания : [описания]).map(x => текст(x).replace(/[[\]|]/g, ' ').replace(/\s+/g, ' ').slice(0, 200)).filter(Boolean);
  if (!список.length) return ms;
  const копия = ms.slice();
  let к = 0;
  for (const с of новыеСнимки(копия, игрок)) {
    if (с.описание) continue;
    if (к >= список.length) break;
    копия[с.индекс] = String(копия[с.индекс]).replace(ТЕГ_ФОТО, (всё) => всё.replace(/\(file:/i, список[к] + ' (file:'));
    к++;
  }
  return копия;
}

/* --- Где лежит переписка в HUD ------------------------------------------------- */

/**
 * Найти переписку в HUD (в кодах). место: { где: 'cm'|'phx'|'tp', ключ (cm/phx),
 * цель и чат (tp) }. → { список ms, запись } или null.
 */
export function найтиПереписку(hud, место) {
  if (!объект(hud) || !место) return null;
  if (место.где === 'tp') {
    const список = Array.isArray(hud.tp) ? hud.tp : [];
    const цель = текст(место.цель), чат = текст(место.чат);
    // Строго: «Ян» и «Яна» — разные переписки, строки не должны уйти в чужую.
    const тот = (a, b) => !!a && !!b && тотЖеСтрого(a, b);
    const запись = список.find(п => объект(п) && тот(текст(п.tg), цель) && (!чат || тот(текст(п.cn), чат)))
      || список.find(п => объект(п) && тот(текст(п.tg), цель) && перехватИгрока(п, место.игрок));
    return запись ? { запись, ms: Array.isArray(запись.ms) ? запись.ms : [] } : null;
  }
  const телефон = место.где === 'phx' ? (объект(hud.phx) ? hud.phx : null) : hud;
  const cm = телефон && объект(телефон.cm) ? телефон.cm : null;
  if (!cm) return null;
  const ключ = текст(место.ключ);
  const имя = Object.keys(cm).find(к => к === ключ) || Object.keys(cm).find(к => к.toLowerCase() === ключ.toLowerCase())
    || Object.keys(cm).find(к => ключ && тотЖеСтрого(к, ключ));
  return имя && объект(cm[имя]) ? { запись: cm[имя], ms: Array.isArray(cm[имя].ms) ? cm[имя].ms : [], ключ: имя } : null;
}

/**
 * Дописать строки в переписку HUD (в кодах; меняет hud). Нет такой — заводит:
 * в cm — ключ места с владельцем, в tp — запись { tg, cn }. прежние — строки,
 * которые карточка показывала из прошлых ходов (их в этом HUD нет):
 * встают перед новыми, чтобы чат в HUD был целым. → итоговый список ms.
 */
export function дописатьВПереписку(hud, место, строки, { прежние = [], владелец = '', прочитано = null, игрок = '' } = {}) {
  let найдено = найтиПереписку(hud, место);
  if (!найдено) {
    if (место.где === 'tp') {
      if (!Array.isArray(hud.tp)) hud.tp = [];
      const запись = { tg: текст(место.цель), cn: текст(место.чат) || текст(игрок), ms: [] };
      if (текст(место.pp)) запись.pp = текст(место.pp);
      hud.tp.push(запись);
      найдено = { запись, ms: запись.ms };
    } else {
      let телефон = hud;
      if (место.где === 'phx') { if (!объект(hud.phx)) hud.phx = { ow: владелец }; телефон = hud.phx; }
      if (!объект(телефон.cm)) телефон.cm = {};
      const запись = { ow: текст(владелец), ms: [] };
      if (текст(место.pp)) запись.pp = текст(место.pp);
      телефон.cm[текст(место.ключ) || текст(игрок)] = запись;
      найдено = { запись, ms: запись.ms };
    }
  }
  let ms = Array.isArray(найдено.запись.ms) ? найдено.запись.ms.slice() : [];
  if (!ms.length && Array.isArray(прежние) && прежние.length) ms = прежние.map(String);
  if (прочитано === true && игрок) ms = прочитатьСтрокиИгрока(ms, игрок);
  ms.push(...строки.map(String));
  найдено.запись.ms = ms;
  return ms;
}

/** Убрать строку игрока (сообщение удалено до прочтения): помечается Deleted, текст скрыт, но хранится. */
export function удалитьСтрокуИгрока(ms, индекс, игрок) {
  const s = ms[индекс];
  const м = разобратьСообщениеПравки(s);
  if (!этоИгрок(м.от, игрок)) return false;
  ms[индекс] = собратьСообщение({ ...м, статус: 'deleted', статусКак: '' });
  return true;
}

/* --- Запрос ответа --------------------------------------------------------------- */

/**
 * Промпт ответа на сообщения игрока — один текст для роли user.
 * к: { игрок, кто (кто отвечает: владелец телефона или собеседник), состав (участники
 * группы, кроме игрока), чат (название), ms (вся переписка), новых (сколько строк
 * в конце — свежие от игрока), время, дата, язык, карточка, персона, лор, снимок, история }.
 */
/** Строка без меток чужой руки [BY: …] (render/msg-parts.js). */
export const безМеткиРуки = (s) => String(s ?? '').replace(/\[(?:BY|ЧУЖАЯ РУКА)\s*:[^\]]*\]\s*/gi, '');

/** Что модель знает о сюжете: карточка, персона, лорбуки, HUD, последние сообщения. */
function разделыКонтекста(к, кто, роль) {
  const разделы = [];
  // Чужая рука: метки [BY: …] нет нигде — ни в переписке, ни в снимке HUD.
  if (текст(к.рука)) к = { ...к, снимок: безМеткиРуки(к.снимок), история: к.история };
  if (текст(к.карточка)) разделы.push(`## ${кто}\n${текст(к.карточка)}`);
  if (текст(к.персона)) разделы.push(`## ${текст(к.игрок)} (${роль})\n${текст(к.персона)}`);
  if (текст(к.лор)) разделы.push(текст(к.лор));
  if (текст(к.снимок)) разделы.push(`## Current state of the story (HUD)\n${текст(к.снимок)}`);
  if (текст(к.история)) разделы.push(`## Latest story messages\n${текст(к.история)}`);
  return разделы;
}

export function промптОтвета(к) {
  const кто = текст(к.кто) || '{{char}}';
  const группа = Array.isArray(к.состав) && к.состав.length > 1;
  const отвечают = группа ? `the people in this group chat (${к.состав.join(', ')}) — whoever would plausibly answer, each in their own voice; maybe only one, maybe none` : кто;
  // Чужая рука: строки «от владельца» набрал игрок, но отвечающий видит только
  // номер владельца — метку [BY: …] ему не показываем.
  const ms = (Array.isArray(к.ms) ? к.ms : []).map(s => (к.рука ? String(s).replace(/\[(?:BY|ЧУЖАЯ РУКА)\s*:[^\]]*\]\s*/gi, '') : s));
  const старые =ms.slice(0, Math.max(0, ms.length - (к.новых || 0)));
  const свежие = ms.slice(Math.max(0, ms.length - (к.новых || 0)));
  const звонок = !!звонокБезИсхода(ms, к.игрок);
  // Настоящие снимки: приложены картинками (видно) или модель их не видит.
  const снимков = Math.max(0, Number(к.снимков) || 0);
  const видноСнимки = снимков > 0 && к.видноСнимки !== false;
  const разделы = разделыКонтекста(к, кто, 'the one texting');
  const пример = `${группа ? (к.состав[0] || кто) : кто} -> ${текст(к.игрок)}: [message] | ${текст(к.время) || 'HH:MM'} | Unread`;
  // Как игрок записан в этом телефоне («Озерова»): строки под этим именем — тоже его.
  const записан = (Array.isArray(к.имена) ? к.имена : []).map(текст).filter(n => n && n.toLowerCase() !== текст(к.игрок).toLowerCase());
  const какЗаписан = записан.length ? ` (saved in this phone as «${записан.join('», «')}» — lines from that name are ${текст(к.игрок)}'s)` : '';
  return `<hud_instructions>
## 🎯 TASK
${к.свой ? `The chat below is on ${текст(к.игрок)}'s own phone; ${группа ? 'the others in it' : кто} ${группа ? 'are' : 'is'} on the other end, texting from their own phone.` : `${текст(к.игрок)} has no phone of their own in this story view; the chat below is shown on the phone of ${к.где === 'tp' ? кто : кто + ' (its owner)'}.`} ${текст(к.игрок)} just wrote the last message(s) of the chat «${текст(к.чат)}». Write the reply from ${отвечают} — as phone messages, nothing else.${какЗаписан ? `\n${текст(к.игрок)}${какЗаписан}.` : ''}${к.рука ? `\n${группа ? 'They see' : кто + ' sees'} only messages from ${текст(к.игрок)}'s number and ${группа ? 'know' : 'knows'} only what ${группа ? 'they' : кто} could know from that.` : ''}

## 📐 RULES
- Stay in character: how ${группа ? 'each of them' : кто} really texts — length, tone, slang, punctuation, emoji or none, typos if that is them. Use what they know now: the story, the HUD, their mood, where they are and what they are doing at ${текст(к.время) || 'this moment'}.
- A real person may not answer at once or at all: busy, asleep, angry, in the middle of a scene, phone away. Then return no messages; say whether they saw it ("read": true — left on read; false — not seen yet).
- One to four short messages is usual; one long one is fine if that is them. Voice, photo, video, reply, forward or a call back are allowed with the same tags the HUD uses: [VOICE_M:SS] transcript, [PHOTO: what is in the shot] caption, [VIDEO_M:SS: what happens] caption, [REPLY: Who :: quoted words], [FWD: from whom], [CALL: ${к.свой ? 'incoming' : 'outgoing'}, answered|declined|missed, M:SS].
- You write as ${группа ? `${к.состав.join(', ')} and only as them, each in their own voice` : `${кто} and only as ${кто}`}: every line in "ms" is from ${группа ? 'one of them' : кто}. The messages of ${текст(к.игрок)}${записан.length ? ` («${записан.join('», «')}»)` : ''} are already sent above; the reply comes after them.
- Times: not earlier than ${текст(к.время) || 'the last message'}, today — clock only (HH:MM).${звонок ? `
- The last thing ${текст(к.игрок)} did was CALL. Decide what happened to the call in "call": "answered, M:SS — one short line of what was said" | "declined" | "missed". A declined or missed call may be followed by a text.` : ''}
- 🌍 Write the messages in ${текст(к.язык) || 'the language of the chat'}.${видноСнимки ? `
- 📷 The ${снимков === 1 ? 'attached image is the photo' : `${снимков} attached images are the photos`} ${текст(к.игрок)} just sent (the [PHOTO: …] line${снимков === 1 ? '' : 's'} of «New from ${текст(к.игрок)}», in order). Look at ${снимков === 1 ? 'it' : 'them'} and react to what is really there — a meme, a selfie, a place. A description written by ${текст(к.игрок)} inside the tag is how they present it (e.g. who is in it). In "pd" give for each photo, in order, a short neutral description of what it shows (under 15 words, in ${текст(к.язык) || 'the language of the chat'}) — it is stored in the phone.` : снимков > 0 ? `
- 📷 ${текст(к.игрок)} sent real photo${снимков === 1 ? '' : 's'}, but you cannot see images: rely on the description in the tag; if there is none, react as someone who has not opened it yet or ask what it is.` : ''}

## 🧾 OUTPUT
Only this JSON, no prose, no code fence:
{"read": true, "ms": ["${пример.replace(/"/g, '\\"')}"]${звонок ? ', "call": "answered, 1:20 — …"' : ''}${видноСнимки ? ', "pd": ["…"]' : ''}}
"ms" may be [] when nobody answers. Line format: "[Sender] -> [Recipient]: [text] | [time] | Unread".
</hud_instructions>

${разделы.join('\n\n')}

## Chat «${текст(к.чат)}»${старые.length ? '\n' + старые.join('\n') : '\n(no earlier messages)'}

## New from ${текст(к.игрок)}
${свежие.join('\n')}`;
}

const безОграды = (t) => String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```(?:json)?/gi, '').replace(/\[\/?HUD\]/gi, '').trim();

/** Первый JSON-объект в тексте (скобки внутри строк не считаются). */
function первыйОбъект(s) {
  for (let от = s.indexOf('{'); от > -1; от = s.indexOf('{', от + 1)) {
    let г = 0, вСтроке = false;
    for (let i = от; i < s.length; i++) {
      const c = s[i];
      if (вСтроке) { if (c === '\\') i++; else if (c === '"') вСтроке = false; continue; }
      if (c === '"') вСтроке = true;
      else if (c === '{') г++;
      else if (c === '}' && !--г) {
        const кусок = битыеСлэши(s.slice(от, i + 1));
        for (const в of [кусок, кусок.replace(/,\s*([}\]])/g, '$1')]) {
          try { const о = JSON.parse(в); if (объект(о)) return о; } catch (_) { /* дальше */ }
        }
        break;
      }
    }
  }
  return null;
}

/**
 * Ответ модели → { строки, прочитано, звонок }. Строки от имени игрока
 * выбрасываются: модель не пишет за него. Без JSON — строки вида «Кто -> Кому: …».
 */
export function разобратьОтвет(ответ, { игрок, отвечают = [] }) {
  // Личный чат: отвечает один собеседник — строки третьих людей модель сюда не вписывает.
  const участникиОтвета = Array.isArray(отвечают) ? отвечают.filter(Boolean) : [];
  const s = безОграды(ответ);
  const о = первыйОбъект(s);
  let сырые = [];
  if (о) {
    const список = о.ms ?? о.messages ?? о.add ?? о.reply;
    сырые = Array.isArray(список) ? список : typeof список === 'string' ? [список] : [];
  } else {
    сырые = s.split('\n').map(l => l.trim().replace(/^[-*•]\s*/, '').replace(/^"|",?$/g, '')).filter(l => /^[^:[\]|]{1,60}?(?:\s*(?:->|→)\s*[^:[\]|]{1,60}?)?\s*:\s*\S/.test(l));
  }
  const строки = сырые.map(x => текст(typeof x === 'string' ? x : (x && (x.text || x.line)) || ''))
    .filter(Boolean)
    .filter(l => { const { от } = сторонаСтроки(l); return от && !ПУСТО.test(от) && !этоИгрок(от, игрок); })
    .filter(l => !участникиОтвета.length || участникиОтвета.some(имя => namesLikelySame(сторонаСтроки(l).от, имя) || тотЖеСтрого(сторонаСтроки(l).от, имя)))
    .slice(0, 12);
  const прочитано = о && typeof о.read === 'boolean' ? о.read : (о && typeof о.rd === 'boolean' ? о.rd : строки.length > 0);
  const звонок = о && (typeof о.call === 'string' || объект(о.call)) ? (объект(о.call) ? [о.call.outcome, о.call.dur, о.call.note].filter(Boolean).join(', ') : о.call) : '';
  const pd = о ? (о.pd ?? о.photos ?? о.photo) : null;
  const описанияСнимков = (Array.isArray(pd) ? pd : typeof pd === 'string' ? [pd] : []).map(x => текст(typeof x === 'string' ? x : (x && (x.desc || x.text)) || '')).filter(Boolean).slice(0, 8);
  return { строки, прочитано: строки.length > 0 || прочитано, звонок: текст(звонок), описанияСнимков };
}

/** Исход звонка игрока в его строку: «answered, 1:20 — договорились» → [CALL: incoming, answered, 1:20] договорились. */
export function применитьЗвонок(ms, игрок, звонок) {
  const з = звонокБезИсхода(ms, игрок);
  if (!з || !текст(звонок)) return ms;
  const тело = текст(звонок).toLowerCase();
  const исход = /declin|reject|отклон|сброс/.test(тело) ? 'declined' : /miss|пропущ|no answer/.test(тело) ? 'missed' : 'answered';
  const длит = исход === 'answered' ? ((тело.match(/\b(\d{1,2}:\d{2})\b/) || [])[1] || '') : '';
  const заметка = исход === 'answered' ? текст(String(звонок).split(/\s[—–-]\s|:\s(?!\d)/).slice(1).join(' — ')) : '';
  const м = разобратьСообщениеПравки(ms[з.индекс]);
  const новая = собратьСообщение({ ...м, вид: 'call', звонок: { куда: (м.звонок && м.звонок.куда) || 'in', исход, длит }, текст: заметка, статус: '', статусКак: '' });
  const копия = ms.slice();
  копия[з.индекс] = новая;
  return копия;
}

/* --- Заметка для следующего ответа ----------------------------------------------- */

/* --- Живой звонок -------------------------------------------------------------- */
//
// Игрок звонит владельцу телефона (или тому, с кем переписывается в
// перехватах). Сначала модель решает, возьмут ли трубку; дальше игрок
// говорит репликами, персонаж отвечает голосом. В HUD — одна строка звонка:
// исход, длительность, итог одной фразой и ссылка «(call: hud-call-…)» на
// расшифровку; сама расшифровка — в message.extra того свайпа (свёрнута).

/** Номер звонка: только латиница, цифры и «-». */
export function номерЗвонка(сейчас = Date.now()) {
  return `hud-call-${сейчас.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
const ССЫЛКА_ЗВОНКА = /\s*\(call:\s*(hud-call-[A-Za-z0-9-]+)\)\s*$/i;
/** Заметка звонка → { итог без ссылки, номер или '' }. */
export function ссылкаЗвонка(заметка) {
  const s = String(заметка || '');
  const м = s.match(ССЫЛКА_ЗВОНКА);
  return м ? { итог: s.slice(0, м.index).trim(), номер: м[1] } : { итог: s.trim(), номер: '' };
}
/** Длительность из секунд: «3:07», «1:02:30». */
export function длительностьЗвонка(секунд) {
  const с = Math.max(0, Math.round(Number(секунд) || 0));
  const ч = Math.floor(с / 3600), м = Math.floor((с % 3600) / 60), сек = с % 60;
  return ч ? `${ч}:${String(м).padStart(2, '0')}:${String(сек).padStart(2, '0')}` : `${м}:${String(сек).padStart(2, '0')}`;
}
/**
 * Строка звонка игрока в формате модели. исход: answered | declined | missed.
 * Звонок игрока владельцу телефона на этом телефоне — входящий.
 */
export function строкаЗвонка({ игрок, кому, время = '', исход = 'missed', длит = '', итог = '', номер = '', свой = false, кем = '' }) {
  const заметка = [текст(итог), номер ? `(call: ${номер})` : ''].filter(Boolean).join(' ');
  return собратьСообщение({
    от: игрок, кому: кому || '', текст: заметка, время, статус: '', статусКак: '', вид: 'call',
    голос: { длит: '' }, фото: { что: '' }, видео: { длит: '', что: '' },
    звонок: { куда: свой ? 'out' : 'in', исход: ['answered', 'declined', 'missed'].includes(исход) ? исход : 'missed', длит: исход === 'answered' ? длит : '' },
    опрос: { вопрос: '', варианты: [] }, ответ: null, переслано: null, кем: текст(кем) || null, прочее: [],
  });
}

/**
 * Промпт звонка. к.этап: 'pickup' — звонок только идёт, решить, возьмут ли;
 * 'talk' — разговор идёт, ответить на реплику игрока. к.реплики — расшифровка
 * [{ кто: 'me' | 'them', текст }]. Остальное — как у промптОтвета.
 */
export function промптЗвонка(к) {
  const кто = текст(к.кто) || '{{char}}';
  const игрок = текст(к.игрок);
  const язык = текст(к.язык) || 'the language of the chat';
  const ms = (Array.isArray(к.ms) ? к.ms.slice(-12) : []).map(s => (текст(к.рука) ? String(s).replace(/\[(?:BY|ЧУЖАЯ РУКА)\s*:[^\]]*\]\s*/gi, '') : s));
  // Долгий звонок: модели — последние 40 реплик, иначе запрос растёт с каждой фразой.
  const всеРеплики = Array.isArray(к.реплики) ? к.реплики : [];
  const разговор = всеРеплики.slice(-40).map(р => `${р.кто === 'me' ? игрок : кто}: ${текст(р.текст)}`);
  if (всеРеплики.length > 40) разговор.unshift('(the start of the call is left out)');
  const разделы = разделыКонтекста(к, кто, 'the one calling');
  const тема = текст(к.тема);
  const сообщенияВместо = `"ms": ["only when declined or missed: text messages ${кто} sends instead, '${кто} -> ${игрок}: [text] | HH:MM | Unread' — or []"]`;
  const задача = к.этап === 'pickup'
    ? `${игрок} is CALLING ${кто} on the phone right now (${текст(к.время) || 'now'}). Decide what ${кто} does — answer, decline or let it ring out — from who they are, their mood, where they are and what they are doing. If they answer, write what ${кто} says first on picking up.`
    : к.этап === 'quick'
      ? `${игрок} is CALLING ${кто} on the phone right now (${текст(к.время) || 'now'}). Decide what ${кто} does — answer, decline or let it ring out — from who they are, their mood, where they are and what they are doing. If they answer, write the whole short call as a transcript.${тема ? `\nWhat ${игрок} wants to say on this call (their intent — put it into their own spoken words, add nothing else they did not mean): ${тема}` : `\n${игрок} did not say what the call is about: keep their lines short and plain (greeting, why they called in a few words, goodbye) — no decisions or confessions for them.`}`
      : `${игрок} and ${кто} are on a phone CALL. ${игрок} just said the last line. Write what ${кто} says back — spoken words, as they really talk on the phone.`;
  const вывод = к.этап === 'pickup'
    ? `{"call": "answered" | "declined" | "missed", "say": ["what ${кто} says on picking up — only when answered"], "sum": "one short line: what the call is about so far", ${сообщенияВместо}}`
    : к.этап === 'quick'
      ? `{"call": "answered" | "declined" | "missed", "dur": "M:SS — only when answered", "lines": ["${кто}: …", "${игрок}: …", "… 4 to 8 spoken lines in order, each starting with who speaks — only when answered"], "sum": "one short line: what the call was about — only when answered", ${сообщенияВместо}}`
      : `{"say": ["one to three short spoken lines from ${кто}"], "end": false, "sum": "one short line: what the whole call is about so far"}`;
  // Чужая рука: звонят с телефона владельца, но голос — игрока. Его слышно.
  const рукаЗвонка = текст(к.рука) && к.этап !== 'talk'
    ? `\n${игрок} is calling from ${текст(к.рука)}'s phone: ${кто}'s screen shows ${текст(к.рука)}, but the voice is ${игрок}'s — ${кто} hears someone else on ${текст(к.рука)}'s phone, or recognizes ${игрок}'s voice if ${кто} knows it.`
    : текст(к.рука) ? `\nThe call came from ${текст(к.рука)}'s phone, but it is ${игрок} talking.` : '';
  const заИгрока = к.этап === 'quick'
    ? `- ${игрок} says only what their intent above covers, in their own voice; ${кто}'s lines are yours. ${кто} speaks first on picking up.`
    : `- You speak as ${кто} and only as ${кто}: every line in "say" is ${кто}'s. ${игрок}'s lines are already said above.`;
  return `<hud_instructions>
## 🎯 TASK
${задача}${рукаЗвонка}

## 📐 RULES
- Stay in character: how ${кто} really speaks — tone, pauses, interruptions, slang, emotion in the voice. Spoken words only: no actions, no narration, no quotes around lines. Short phone lines, not speeches.
${заИгрока}${к.этап === 'talk' ? `
- ${кто} may end the call (hang up, say goodbye, get interrupted): then "end": true.` : ''}
- "sum" is stored in the phone as the call's one-line summary — neutral, in ${язык}.
- 🌍 Write in ${язык}.

## 🧾 OUTPUT
Only this JSON, no prose, no code fence:
${вывод}
</hud_instructions>

${разделы.join('\n\n')}

## Recent texts between them${ms.length ? '\n' + ms.join('\n') : '\n(none)'}${разговор.length ? `

## The call so far
${разговор.join('\n')}` : ''}`;
}

/** Ответ модели на звонок → { исход, реплики, итог, конец, сообщения }. Строки за игрока выбрасываются. */
export function разобратьЗвонок(ответ, { игрок, кто = '' }) {
  const s = безОграды(ответ);
  const о = первыйОбъект(s) || {};
  const словоИсхода = текст(о.call || о.outcome).toLowerCase();
  const исход = /declin|reject|отклон|сброс/.test(словоИсхода) ? 'declined' : /miss|пропущ|no answer/.test(словоИсхода) ? 'missed' : /answer|принят|взял/.test(словоИсхода) ? 'answered' : '';
  const сырые = о.say ?? о.lines ?? о.reply;
  const реплики = (Array.isArray(сырые) ? сырые : typeof сырые === 'string' ? [сырые] : (!первыйОбъект(s) && s ? [s] : []))
    .map(x => текст(typeof x === 'string' ? x : (x && (x.text || x.line)) || ''))
    // Модель подписала реплику: «Олег: …» — подпись снимаем; за игрока — выбрасываем.
    .map(x => { const м = x.match(/^([^:]{1,40}):\s*([\s\S]+)$/); if (!м) return x; if (этоИгрок(м[1], игрок)) return ''; return кто && (этоИгрок(м[1], кто) || namesLikelySame(м[1], кто)) ? м[2].trim() : x; })
    .map(x => x.replace(/^["«“]|["»”]$/g, '').trim())
    .filter(Boolean).slice(0, 6);
  const сообщения = разобратьОтвет(JSON.stringify({ read: true, ms: Array.isArray(о.ms) ? о.ms : [] }), { игрок, отвечают: кто ? [кто] : [] }).строки;
  return { исход, реплики, итог: текст(о.sum || о.summary).replace(/[[\]|]/g, ' ').replace(/\s+/g, ' ').slice(0, 200), конец: о.end === true, сообщения };
}

/**
 * Звонок с темой: модель пишет весь короткий разговор сразу →
 * { исход, длит, расшифровка: [{ кто: 'me' | 'them', текст }], итог, сообщения }.
 * Реплики без подписи и с чужой подписью отбрасываются — непонятно, чьи они.
 */
export function разобратьЗвонокСТемой(ответ, { игрок, кто = '' }) {
  const s = безОграды(ответ);
  const о = первыйОбъект(s) || {};
  const основа = разобратьЗвонок(JSON.stringify({ call: о.call || о.outcome || '', sum: о.sum || о.summary || '', ms: о.ms || [] }), { игрок, кто });
  const сырые = Array.isArray(о.lines) ? о.lines : Array.isArray(о.say) ? о.say : Array.isArray(о.transcript) ? о.transcript : [];
  const расшифровка = [];
  for (const x of сырые) {
    let имя = '', слова = '';
    if (x && typeof x === 'object') { имя = текст(x.who || x.speaker || x.name); слова = текст(x.text || x.line || x.say); }
    else { const м = текст(x).match(/^([^:]{1,40}):\s*([\s\S]+)$/); if (м) { имя = м[1].trim(); слова = м[2].trim(); } }
    слова = слова.replace(/^["«“]|["»”]$/g, '').trim();
    if (!имя || !слова) continue;
    const чей = этоИгрок(имя, игрок) ? 'me' : кто && (этоИгрок(имя, кто) || namesLikelySame(имя, кто)) ? 'them' : '';
    if (чей) расшифровка.push({ кто: чей, текст: слова });
  }
  const м = текст(о.dur || о.duration).match(/(?:(\d+):)?(\d{1,2}):(\d{2})/);
  let длит = м ? (м[1] ? `${+м[1]}:${м[2].padStart(2, '0')}:${м[3]}` : `${+м[2]}:${м[3]}`) : '';
  // Взяли трубку, но длительности нет — прикинем по словам (~2.5 слова в секунду, не меньше 0:20).
  if (!длит && расшифровка.length) длит = длительностьЗвонка(Math.max(20, расшифровка.reduce((n, р) => n + р.текст.split(/\s+/).length, 0) / 2.5 + расшифровка.length * 2));
  const исход = основа.исход || (расшифровка.length ? 'answered' : '');
  return { исход, длит: исход === 'answered' ? длит : '', расшифровка: исход === 'answered' ? расшифровка.slice(0, 16) : [], итог: исход === 'answered' ? основа.итог : '', сообщения: исход === 'answered' ? [] : основа.сообщения };
}

/** Расшифровку звонка — в extra этого свайпа (как переписку). */
export function запомнитьЗвонок(message, номер, данные) {
  if (!message || !номер || !объект(данные)) return;
  if (!объект(message.extra)) message.extra = {};
  const все = объект(message.extra.hud_calls) ? message.extra.hud_calls : {};
  все[номер] = { ...данные, реплики: (данные.реплики || []).slice(-200) };
  message.extra.hud_calls = все;
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (объект(свайп)) {
    if (!объект(свайп.extra)) свайп.extra = {};
    свайп.extra.hud_calls = все;
  }
}
/** Найти расшифровку по номеру во всём чате (строка звонка могла переехать в следующие ходы). */
export function найтиЗвонок(чат, номер) {
  if (!Array.isArray(чат) || !номер) return null;
  for (let i = чат.length - 1; i >= 0; i--) {
    const м = чат[i];
    if (!м) continue;
    const из = [м.extra, ...(Array.isArray(м.swipe_info) ? м.swipe_info.map(x => x && x.extra) : [])];
    for (const e of из) if (объект(e) && объект(e.hud_calls) && e.hud_calls[номер]) return e.hud_calls[номер];
  }
  return null;
}

const ЗАПИСЕЙ_ПЕРЕПИСКИ = 80;

/** Записать, что в этом свайпе игрок переписывался (message.extra своё у свайпа). */
export function запомнитьПереписку(message, { чат, где, строки, прочитано = false, игрок = '', звонок = '', описанияСнимков = [], разговор = null }) {
  if (!message || !Array.isArray(строки) || (!строки.length && !прочитано && !звонок)) return;
  if (!объект(message.extra)) message.extra = {};
  const было = Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : [];
  const запись = было.find(з => з && з.чат === чат && з.где === где);
  // Прочитал и ответил — и в записи для следующего ответа строки игрока уже прочитаны.
  if (запись && игрок && описанияСнимков.length) запись.строки = вписатьОписанияСнимков(запись.строки || [], игрок, описанияСнимков);
  if (запись && прочитано && игрок) запись.строки = прочитатьСтрокиИгрока(запись.строки || [], игрок);
  if (запись && звонок && игрок) запись.строки = применитьЗвонок(запись.строки || [], игрок, звонок);
  if (!строки.length && !запись) return;
  if (запись) запись.строки = [...(запись.строки || []), ...строки].slice(-ЗАПИСЕЙ_ПЕРЕПИСКИ);
  else было.push({ чат, где, строки: строки.slice(-ЗАПИСЕЙ_ПЕРЕПИСКИ) });
  // Живой звонок: расшифровка коротко — следующему ответу (в HUD её нет).
  if (разговор && Array.isArray(разговор.реплики) && разговор.реплики.length) {
    const з = было.find(x => x && x.чат === чат && x.где === где);
    if (з) з.разговоры = [...(з.разговоры || []), { итог: текст(разговор.итог), реплики: разговор.реплики.slice(-16).map(р => `${р.кто === 'me' ? игрок : текст(разговор.с) || '?'}: ${текст(р.текст)}`) }].slice(-4);
  }
  message.extra.hud_user_chat = было.slice(-12);
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (объект(свайп)) {
    if (!объект(свайп.extra)) свайп.extra = {};
    свайп.extra.hud_user_chat = message.extra.hud_user_chat;
  }
}

/* --- «Ответ потом»: игрок остановил ответ в этом чате ------------------------------ */
//
// Игрок пишет, а ответить сейчас некому: собеседник в душе, спит, за рулём.
// Пометка позже — в записи чата этого свайпа (hud_user_chat): новые сообщения
// уходят без ответа, пока игрок сам его не попросит. Новый ход — новая запись,
// и пометки в ней нет; модель узнаёт о ней из заметки следующему ответу.

/** В этом чате этого свайпа ответа пока не ждут. */
export function ответОтложен(message, { чат, где }) {
  const все = message && объект(message.extra) && Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : [];
  return все.some(з => з && з.позже === true && з.чат === чат && з.где === где);
}
/** То же по номеру сообщения — для отрисовки карточки. */
export function ответОтложенНомера(номер, где, чат) {
  if (!Number.isInteger(номер)) return false;
  try { return ответОтложен(globalThis.SillyTavern?.getContext?.()?.chat?.[номер], { чат, где }); } catch (_) { return false; }
}
/**
 * Ответ отложили в прошлом ходе, новый ход его не принёс: чат всё ещё кончается
 * непрочитанными строками игрока. «Получить ответ» тогда есть и здесь — но новые
 * сообщения уже отвечаются сами. имена — как игрок подписан в этом чате.
 */
export function ждётСПрошлых(номер, где, чат, строки, имена) {
  if (!Number.isInteger(номер) || !Array.isArray(строки)) return false;
  let ждёт = false;
  for (let i = строки.length - 1; i >= 0 && !ждёт && этоИгрок(сторонаСтроки(строки[i]).от, имена); i--) ждёт = /\|\s*unread\s*$/i.test(String(строки[i]));
  if (!ждёт) return false;
  try {
    const все = globalThis.SillyTavern?.getContext?.()?.chat;
    for (let j = номер, ходов = 0; j >= 0 && ходов < 12; j--) {
      const м = все?.[j];
      if (!м || м.is_user || м.is_system) continue;
      ходов++;
      const з = (Array.isArray(м.extra?.hud_user_chat) ? м.extra.hud_user_chat : []).find(x => x && x.где === где && (x.чат === чат || тотЖеСтрого(x.чат, чат)));
      if (з) return з.позже === true;
    }
  } catch (_) { /* нет контекста */ }
  return false;
}
/** Поставить или снять «ответ потом». → true, если поменялось. */
export function отложитьОтвет(message, { чат, где }, да = true) {
  if (!message || ответОтложен(message, { чат, где }) === да) return false;
  if (!объект(message.extra)) message.extra = {};
  let все = Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : [];
  const запись = все.find(з => з && з.чат === чат && з.где === где);
  if (запись) { if (да) запись.позже = true; else delete запись.позже; }
  else if (да) все = [...все, { чат, где, строки: [], позже: true }].slice(-12);
  // Пометку сняли, а сообщений так и не было — пустая запись не нужна.
  все = все.filter(з => !з || з.позже || !Array.isArray(з.строки) || з.строки.length);
  if (все.length) message.extra.hud_user_chat = все; else delete message.extra.hud_user_chat;
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (объект(свайп)) {
    if (!объект(свайп.extra)) свайп.extra = {};
    if (все.length) свайп.extra.hud_user_chat = все; else delete свайп.extra.hud_user_chat;
  }
  return true;
}
const ЧАСИКИ = '<svg class="hud-uc-later-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path class="hud-uc-later-hand" d="M12 12V7"/><path d="M12 12l3.2 2"/></svg>';
/** Строка над полем ввода, пока ответ отложен (раньше — в прошлом ходе: новым сообщениям уже ответят). */
export function строкаОтложено(раньше = false) {
  return ЧАСИКИ + '<span class="hud-uc-status-text">' + (раньше ? 'Не прочитано' : 'Ответ потом') + '</span><button type="button" class="hud-uc-retry" data-uc="reply-now" title="Попросить ответ на отправленные сообщения">Получить ответ</button>';
}
/** Выключатель «Ответ потом» в листе «+». */
export function выключательОтложено(да) {
  return '<button type="button" class="hud-uc-later" role="switch" aria-checked="' + (да ? 'true' : 'false') + '" data-uc="later">' + ЧАСИКИ
    + '<span class="hud-uc-later-text"><b>Ответ потом</b><small>Сообщение уйдёт, но сейчас вам не ответят</small></span><i class="hud-uc-later-sw" aria-hidden="true"></i></button>';
}

/** Переписка игрока, записанная в этом свайпе: [{ чат, где, строки }]. */
export function перепискаСвайпа(message) {
  const з = message && объект(message.extra) && Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : [];
  return з.filter(x => x && Array.isArray(x.строки) && x.строки.length);
}

/**
 * Игрок поправил или удалил в ✎ строки переписки этого хода (index.js — при
 * сохранении и удалении пункта): до и после — значение по пути правки (после
 * удаления — undefined). Запись свайпа (hud_user_chat) идёт за правкой сразу:
 * переписанная строка встаёт в новом виде, удалённая уходит. Иначе
 * перегенерация HUD (regen.js) и заметка следующему ответу вернули бы
 * прежнюю. Остальные строки не трогаем. → true, если запись поменялась.
 */
export function поправитьЗаписьПереписки(message, до, после) {
  const з = message && объект(message.extra) && Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : null;
  if (!з || !з.length) return false;
  const тело = (s) => String(s || '').split('|')[0].replace(/\s+/g, ' ').trim().toLowerCase();
  const строкиВ = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(x => строкиВ(x, out)); else if (объект(v)) Object.values(v).forEach(x => строкиВ(x, out)); return out; };
  // Прежнее тело строки → новая строка; убранные — были до правки и пропали.
  const замены = new Map(), убраны = new Set();
  if (typeof до === 'string' && typeof после === 'string') { if (тело(до) !== тело(после)) замены.set(тело(до), после); }
  else if (Array.isArray(до) && Array.isArray(после) && до.length === после.length) {
    до.forEach((x, i) => { if (typeof x === 'string' && typeof после[i] === 'string' && тело(x) !== тело(после[i])) замены.set(тело(x), после[i]); });
  }
  const осталось = new Set(строкиВ(после).map(тело)), былые = new Set(строкиВ(до).map(тело));
  const ушли = строкиВ(до).filter(s => !осталось.has(тело(s)) && !замены.has(тело(s)));
  // Правка целого чата или списка другой длины: ушедших столько же, сколько
  // новых, — это переписанные строки, по порядку.
  const пришли = строкиВ(после).filter(s => !былые.has(тело(s)) && ![...замены.values()].includes(s));
  if (ушли.length && ушли.length === пришли.length) ушли.forEach((s, i) => замены.set(тело(s), пришли[i]));
  else for (const s of ушли) убраны.add(тело(s));
  if (!замены.size && !убраны.size) return false;
  let было = false;
  const новые = з.map(запись => {
    if (!запись || !Array.isArray(запись.строки)) return запись;
    const строки = [];
    for (const s of запись.строки) {
      const новая = замены.get(тело(s));
      if (новая !== undefined) { строки.push(новая); было = true; continue; }
      if (убраны.has(тело(s))) { было = true; continue; }
      строки.push(s);
    }
    return { ...запись, строки };
  }).filter(запись => !запись || запись.позже || !Array.isArray(запись.строки) || запись.строки.length);
  if (!было) return false;
  message.extra.hud_user_chat = новые;
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (объект(свайп) && объект(свайп.extra)) свайп.extra.hud_user_chat = новые;
  return true;
}

/**
 * Перегенерация HUD этого же сообщения (regen.js: весь HUD или только телефон)
 * пишет блок заново, а модель старого блока не видит — переписка этого свайпа
 * пропала бы. Возвращаем в новый HUD (в кодах; меняется на месте) строки из
 * записи свайпа, которых там нет. Сверка — по тексту без статуса: модель могла
 * поменять «Unread» на «Read». → сколько строк вернули.
 */
export function вернутьПереписку(hud, записи, игрок) {
  if (!объект(hud) || !Array.isArray(записи) || !записи.length) return 0;
  const тело = (s) => String(s || '').split('|')[0].replace(/\s+/g, ' ').trim().toLowerCase();
  let вернули = 0;
  for (const з of записи) {
    if (!з || !Array.isArray(з.строки) || !з.строки.length) continue;
    const место = з.где === 'tp' ? { где: 'tp', цель: з.чат, чат: '', игрок } : { где: з.где === 'phx' ? 'phx' : 'cm', ключ: з.чат, игрок };
    const есть = найтиПереписку(hud, место);
    const уже = new Set(((есть && есть.ms) || []).map(тело));
    const нет = з.строки.filter(s => !уже.has(тело(s)));
    if (!нет.length) continue;
    const телефон = место.где === 'phx' ? hud.phx : hud;
    const владелец = объект(телефон) && объект(телефон.phn) ? текст(телефон.phn.ow) : '';
    дописатьВПереписку(hud, место, нет, { владелец, игрок });
    вернули += нет.length;
  }
  return вернули;
}

// «Ответ потом»: чаты, где непрочитанное игрока никто ещё не видел.
const неВидели = (з, игрок) => з.позже === true && з.строки.some(x => /\|\s*unread\s*$/i.test(String(x)) && (ТЕГ_РУКИ.test(String(x)) || этоИгрок(сторонаСтроки(x).от, игрок)));
const строкаНеВидели = (записи, игрок) => {
  const чаты = записи.filter(з => неВидели(з, игрок)).map(з => `«${текст(з.чат)}»`);
  return чаты.length ? `\nNOT SEEN YET — ${чаты.join(', ')}: nobody answers there for now (busy, asleep, away from the phone). ${игрок}'s lines marked Unread have not been seen: whoever they were sent to does not know about them, so do not let them react and do not write an answer — unless this reply itself brings that person to their phone; then they may read and answer in that chat.` : '';
};
// Строка, набранная чужой рукой: [BY: кто] (render/msg-parts.js).
const ТЕГ_РУКИ = /\[(?:BY|ЧУЖАЯ РУКА)\s*:/i;
/** Строка для промпта следующего ответа: игрок писал между ходами. '' — не писал. */
export function заметкаДляОтвета(записи, { игрок = '{{user}}', персонаж = '{{char}}', двое = false, свой = (где) => где === 'phx' } = {}) {
  if (!Array.isArray(записи) || !записи.length) return '';
  // Чужая рука: переписка, где игрок писал с телефона владельца, — отдельной заметкой.
  const рукой = записи.filter(з => Array.isArray(з.строки) && з.строки.some(x => ТЕГ_РУКИ.test(String(x))));
  if (рукой.length) {
    const свои = записи.filter(з => !рукой.includes(з));
    const первая = рукой[0].строки.find(x => ТЕГ_РУКИ.test(String(x)));
    const владелец = сторонаСтроки(String(первая).replace(/\[(?:BY|ЧУЖАЯ РУКА)\s*:[^\]]*\]\s*/gi, '')).от || персонаж;
    const тайно = `🤫 BETWEEN TURNS ${игрок} SECRETLY TEXTED FROM ${владелец}'S PHONE — the lines marked [BY: ${игрок}] were typed by ${игрок} and sent under ${владелец}'s name. The people in these chats believe it was ${владелец}; ${владелец} does not know unless they look at the phone or someone brings it up:\n`
      + рукой.map(з => `«${текст(з.чат)}»:\n${з.строки.slice(-24).join('\n')}`).join('\n\n')
      + `\nLet it play out where it matters — the answers, a misunderstanding, ${владелец} finding out later; never retell the texts and never repeat them as new messages.` + строкаНеВидели(рукой, игрок);
    return свои.length ? тайно + '\n\n' + заметкаДляОтвета(свои, { игрок, персонаж, двое, свой }) : тайно;
  }
  const куски = записи.map(з => `«${текст(з.чат)}»:\n${з.строки.slice(-24).join('\n')}`
    + (Array.isArray(з.разговоры) ? з.разговоры.map(р => `\nPhone call${р.итог ? ' — ' + р.итог : ''} (spoken, shortened):\n${р.реплики.join('\n')}`).join('') : ''));
  const звонили = записи.some(з => Array.isArray(з.разговоры) && з.разговоры.length || з.строки.some(x => /\[CALL:/i.test(x)));
  return `📱 BETWEEN TURNS ${игрок} TEXTED${звонили ? ' and CALLED' : ''} by phone — this already happened, the people in these chats have read what is marked Read, and it is already in the phone in the last HUD:\n${куски.join('\n\n')}\nLet it shape this reply where it matters (what ${персонаж} and the others know, feel or do next); never retell the texts${звонили ? ' or the calls' : ''} and never repeat them as new messages.`
    // Игрок сам пишет в телефоне, а потом пересказывает это в сообщении («отбила
    // подруге ответ, что всё в порядке»). Модель принимала пересказ за новый ответ
    // и дописывала за игрока ещё одну строку — на неотвеченное «ты в порядке?».
    + `\n${игрок}'s texts in these chats are exactly the lines from ${игрок} above — nothing more. When the story text mentions ${игрок} texting, replying or writing to someone here (even retold in other words), it means these lines already sent: do not add another message from ${игрок}. Only words the story quotes as a new message from ${игрок} may be added.`
    // Ответы адресатов — только в переписке со своего телефона игрока (свой: 'phx'
    // при «оба», 'cm' при «телефон игрока»); «не отвечать за игрока» — всегда.
    + строкаНеВидели(записи, игрок)
    + (записи.some(з => свой(з.где) && !неВидели(з, игрок)) ? `\n${записи.some(з => неВидели(з, игрок)) ? 'In the other chats, texts' : 'Texts'} from ${игрок} left Unread or unanswered may get their answer now from the people they were sent to: add only those people's new lines to that same chat${двое ? ` — a chat between ${игрок} and ${персонаж} shows on both phones, so write it in one of them` : ''}.` : '')
    + `\nMessages to ${игрок} that ${игрок} has not answered stay unanswered — never answer them for ${игрок}.`;
}

/* --- Одна переписка на двух телефонах --------------------------------------------- */
//
// «Чей телефон: юзера и персонажа». Игрок пишет со своего телефона (phx)
// владельцу основного — те же сообщения видны и в телефоне персонажа, только
// с другой стороны; и наоборот: что модель записала в телефон персонажа,
// приходит игроку. Это только показ: HUD хода не меняется, модель в
// следующем ходе видит переписку в снимке и заметке.

const ТЕГ_ЗВОНКА = /\[(CALL|ЗВОНОК)(\s*:?\s*)([^\]]*)\]/i;
/** Строка с другой стороны: исходящий звонок становится входящим, и наоборот. */
export function строкаСДругойСтороны(s) {
  return String(s).replace(ТЕГ_ЗВОНКА, (всё, тег, раздел, тело) => `[${тег}${раздел}${тело.replace(/\b(incoming|outgoing)\b|(входящ|исходящ)/gi, (с, en, ru) => {
    if (en) return /^incoming$/i.test(en) ? 'outgoing' : 'incoming';
    return /^входящ$/i.test(ru) ? 'исходящ' : 'входящ';
  })}]`);
}

// Один адрес снимка на обеих сторонах зеркала. Время, подписи и
// названия групп могут различаться. Служебные ключи не пишем в HUD.
const адресаЗеркала = new WeakMap();
export const адресФотоЗеркала = строки => адресаЗеркала.get(строки);
function связатьСнимки(а, б, диалог, ключА, ключБ = ключА) {
  for (const [строки, ключ] of [[а?.messages, ключА], [б?.messages, ключБ]]) {
    if (Array.isArray(строки)) адресаЗеркала.set(строки, s => JSON.stringify([диалог, ключ(s)]));
  }
}

const ТЕГ_ЦИТАТЫ = /\[(?:REPLY|ОТВЕТ|RE)\s*:[^\]]*\]\s*/gi;
/** Чья строка и что в ней — без имён, времени, статуса, цитаты и стороны звонка. */
function ключСтроки(s, игрок) {
  const { от } = сторонаСтроки(s);
  // Перевод с двух телефонов — один, как бы ни записали сумму и кому.
  const перевод = подписьПеревода(s);
  if (перевод) return (этоИгрок(от, игрок) ? 'я' : 'он') + '\u0001' + перевод;
  return (этоИгрок(от, игрок) ? 'я' : 'он') + '\u0001' + телоСтроки(s);
}
/** Текст строки для сравнения: без отправителя, времени, цитаты и стороны звонка. */
function телоСтроки(s) {
  const тело = String(s).split('|')[0].replace(/^[^:[\]]*:\s*/, '').replace(ТЕГ_ЦИТАТЫ, '').replace(/\b(?:incoming|outgoing)\b|(?:входящ|исходящ)[а-яё]*/gi, '');
  return тело.replace(/[\s,]+/g, ' ').trim().toLowerCase();
}

/**
 * Свести две записи одной переписки: строки б, которых нет в а, встают в а
 * после той общей строки, за которой шли в б. Повторы («ок», «ок») не
 * склеиваются: совпадение ищется только дальше уже найденного.
 * ключСтр — как узнать ту же строку (в группе — по отправителю и тексту).
 */
export function свестиПереписки(а, б, игрок, ключСтр = (s) => ключСтроки(s, игрок)) {
  const out = (Array.isArray(а) ? а : []).map(s => ({ s: String(s), к: ключСтр(s) }));
  const список = Array.isArray(б) ? б : [];
  const ключиБ = new Set(список.map(ключСтр));
  // Без дня в поле времени — часы, чтобы встать между строками, которых в б нет.
  const часы = (s) => { const поле = String(s).split('|')[1] || ''; return СДНЁМ.test(поле) ? null : вМинуты(поле); };
  let после = -1;
  for (const s of список) {
    const к = ключСтр(s);
    const найдено = out.findIndex((x, i) => i > после && x.к === к);
    if (найдено > -1) {
      // Ответили с цитатой на одном телефоне — у этой строки на другом цитата та же.
      const ц = String(s).match(ТЕГ_ЦИТАТЫ);
      if (ц && !ТЕГ_ЦИТАТЫ.test(out[найдено].s)) out[найдено].s = out[найдено].s.replace(/^([^:[\]|]*:\s*)?/, (п) => п + ц[0].trim() + ' ');
      ТЕГ_ЦИТАТЫ.lastIndex = 0;
      после = найдено; continue;
    }
    const ч = часы(s);
    while (ч !== null && после + 1 < out.length && !ключиБ.has(out[после + 1].к)) {
      const т = часы(out[после + 1].s);
      if (т === null || т > ч) break;
      после++;
    }
    out.splice(после + 1, 0, { s: String(s), к });
    после++;
  }
  return out.map(x => x.s);
}

/** Имена в шапке строки «Кто -> Кому: …»: замена(имя) → новое имя или '' (оставить). */
export function переименоватьСтороны(s, замена) {
  return String(s).replace(/^(\s*)([^:|>]*?)(\s*(?:->|→)\s*)([^:|]*?)(\s*:)/, (всё, н, от, стрелка, кому, двоеточие) =>
    н + (замена(от.trim()) || от) + стрелка + (замена(кому.trim()) || кому) + двоеточие);
}

/**
 * Это персонаж — с приставкой карточки («THE WARDENS  Felix Rothwell»), без неё или другим письмом
 * («Феликс»). Похожесть имён — только между кириллицей и латиницей, и фамилии, если есть у обоих,
 * тоже должны сойтись: «Феликс Дэй» и «Феликс Старший» — другие люди, их чаты к персонажу не идут.
 */
function этоВладелец(имя, персонаж, игрок) {
  const и = имяБезПриставки(текст(имя)), п = имяБезПриставки(текст(персонаж));
  if (!и || !п || этоИгрок(и, игрок)) return false;
  if (тотЖеСтрого(и, п)) return true;
  if (/[а-яё]/i.test(и) === /[а-яё]/i.test(п) || !namesLikelySame(и, п)) return false;
  const слова = (s) => s.split(/\s+/).filter(Boolean);
  const си = слова(и), сп = слова(п);
  if (си.length < 2 || сп.length < 2) return true;
  return си.length === сп.length && namesLikelySame(си[си.length - 1], сп[сп.length - 1]);
}

/**
 * Данные хода (после разбора и переноса) → те же, но личная переписка игрока
 * с персонажем одинакова на обоих телефонах. игрок — имя игрока, персонаж —
 * владелец основного телефона. Данные не меняются: копия, если есть что свести.
 */
export function зеркалоДвухТелефонов(data, { игрок, персонаж }) {
  if (!объект(data) || !объект(data.phone2) || !текст(игрок) || !текст(персонаж) || этоИгрок(персонаж, игрок)) return data;
  const тел2 = data.phone2;
  const чаты1 = объект(data.chatsMap) ? data.chatsMap : {}, чаты2 = объект(тел2.chatsMap) ? тел2.chatsMap : {};
  const контакты1 = (data.phone && Array.isArray(data.phone.contacts)) ? data.phone.contacts : [];
  const контакты2 = (тел2.phone && Array.isArray(тел2.phone.contacts)) ? тел2.phone.contacts : [];
  // Владельца зовут без приставки карточки, а модель подписывает его строки с ней
  // («THE WARDENS  Felix Rothwell»). Это один человек: иначе личный чат с игроком
  // в его телефоне считался группой «игрок + он сам» и вставал вторым чатом у игрока.
  const этоОн = (имя) => этоВладелец(имя, персонаж, игрок);
  const поЗаписи1 = настоящееПоЗаписи(контакты1);
  const настоящее1 = (имя) => { const и = поЗаписи1(имя); return этоОн(и) ? персонаж : и; };
  // Как игрок записан у персонажа («Вера») и персонаж у игрока («Олег»).
  const игрокВ1 = именаИгрока(игрок, контакты1);
  const записьПерсонажа = контакты2.find(c => объект(c) && текст(c.name ?? c.n) && этоОн(настоящееИмяКонтакта(c) || текст(c.name ?? c.n)));
  const настоящее2 = (имя) => {
    const c = контакты2.find(c => объект(c) && текст(c.name ?? c.n).toLowerCase() === текст(имя).toLowerCase() && настоящееИмяКонтакта(c));
    return c ? настоящееИмяКонтакта(c) : имя;
  };
  const с = (ч) => ({ pp: ч.participants, ms: ч.messages });
  const ключ2 = Object.keys(чаты2).find(к => {
    if (!объект(чаты2[к])) return false;
    const люди = собеседникиЧата(к, с(чаты2[к]), игрок, настоящее2);
    // Чат мог завестись под именем карточки с приставкой («THE WARDENS  Felix Rothwell»).
    return люди.length === 1 && этоОн(люди[0]);
  });
  const ключ1 = Object.keys(чаты1).find(к => {
    if (!объект(чаты1[к])) return false;
    const люди = собеседникиЧата(к, с(чаты1[к]), персонаж, настоящее1);
    return люди.length === 1 && этоИгрок(люди[0], игрокВ1);
  });
  const лично = ключ1 || ключ2 ? личнаяПереписка() : { чаты1, чаты2 };
  // Группы, где есть оба, — тоже на обоих телефонах.
  const итог = зеркалоГрупп(лично.чаты1, лично.чаты2, { игрок, персонаж, настоящее1, настоящее2 });
  if (итог.чаты1 === чаты1 && итог.чаты2 === чаты2) return data;
  return {
    ...data,
    chatsMap: итог.чаты1,
    phone2: итог.чаты2 === чаты2 ? тел2 : { ...тел2, chatsMap: итог.чаты2 },
  };

  function личнаяПереписка() {
  const ms1 = ключ1 && Array.isArray(чаты1[ключ1].messages) ? чаты1[ключ1].messages : [];
  const ms2 = ключ2 && Array.isArray(чаты2[ключ2].messages) ? чаты2[ключ2].messages : [];
  const имена = [...игрокВ1, игрок];
  // Строка идёт в другой телефон под настоящими именами: у персонажа игрок
  // записан «Котёнок», у игрока персонаж — «Котик». Чужое прозвище другой
  // телефон не знает: личный чат считался там группой «Котик, Котёнок».
  const прозвищаИгрока = игрокВ1.filter(и => !этоИгрок(и, игрок));
  const прозвищаПерсонажа = контакты2.filter(c => объект(c) && этоОн(настоящееИмяКонтакта(c))).map(c => текст(c.name ?? c.n)).filter(и => и && !тотЖеСтрого(и, персонаж));
  const вТелефон2 = (s) => переименоватьСтороны(строкаСДругойСтороны(s), и => (прозвищаИгрока.some(п => п.toLowerCase() === и.toLowerCase()) ? игрок : ''));
  const вТелефон1 = (s) => переименоватьСтороны(строкаСДругойСтороны(s), и => (прозвищаПерсонажа.some(п => п.toLowerCase() === и.toLowerCase()) ? персонаж : ''));
  const все1 = свестиПереписки(ms1, ms2.map(вТелефон1), имена);
  const все2 = свестиПереписки(ms2, ms1.map(вТелефон2), имена);
  const к1 = ключ1 || игрокВ1[1] || игрок;
  const к2 = ключ2 || (записьПерсонажа ? текст(записьПерсонажа.name ?? записьПерсонажа.n) : персонаж);
  const пара = {
    чаты1: все1.length === ms1.length ? чаты1 : { ...чаты1, [к1]: { ...(чаты1[к1] || { owner: персонаж }), messages: все1 } },
    чаты2: все2.length === ms2.length ? чаты2 : { ...чаты2, [к2]: { ...(чаты2[к2] || { owner: игрок }), messages: все2 } },
  };
  связатьСнимки(пара.чаты1[к1], пара.чаты2[к2], ['личная', игрок, персонаж], s => ключСтроки(s, имена));
  return пара;
  }
}

/** Настоящее имя по записи в этом телефоне: «Котёнок» → «Ника», остальное как есть. */
const настоящееПоЗаписи = (контакты) => (имя) => {
  const и = текст(имя);
  const c = (контакты || []).find(c => объект(c) && текст(c.name ?? c.n).toLowerCase() === и.toLowerCase() && настоящееИмяКонтакта(c));
  return c ? настоящееИмяКонтакта(c) : и;
};

/**
 * Групповые чаты, где есть и персонаж, и игрок, — на обоих телефонах.
 * Одна и та же группа (то же название или тот же состав) сводится, как личная
 * переписка; группа только в одном телефоне появляется и в другом. Строки
 * идут под настоящими именами: в каждом телефоне их подпишут по его записям.
 * Звонок в группе общий — его сторона не переворачивается.
 */
function зеркалоГрупп(чаты1, чаты2, { игрок, персонаж, настоящее1, настоящее2 }) {
  const этоПерсонаж = (и) => этоВладелец(и, персонаж, игрок);
  const найти = (чаты, владелец, другой, настоящее) => Object.keys(чаты).filter(к => объект(чаты[к])).map(к => ({
    ключ: к, люди: собеседникиЧата(к, { pp: чаты[к].participants, ms: чаты[к].messages }, владелец, настоящее),
  })).filter(г => г.люди.length > 1 && г.люди.some(другой));
  const г1 = найти(чаты1, персонаж, и => этоИгрок(и, игрок), настоящее1);
  const г2 = найти(чаты2, игрок, этоПерсонаж, настоящее2);
  if (!г1.length && !г2.length) return { чаты1, чаты2 };

  // Тот же человек в составе: игрок — в любом написании, остальные — строго.
  const тотЖе = (а, б) => (этоИгрок(а, игрок) && этоИгрок(б, игрок)) || (этоПерсонаж(а) && этоПерсонаж(б)) || тотЖеСтрого(а, б);
  const состав = (г, владелец) => [...г.люди, владелец];
  const тотЖеСостав = (а, б) => а.length === б.length && а.every(x => б.some(y => тотЖе(x, y)));
  const таЖеГруппа = (а, б) => а.ключ.trim().toLowerCase() === б.ключ.trim().toLowerCase() || тотЖеСостав(состав(а, персонаж), состав(б, игрок));
  const пары = [], свободные = new Set(г2);
  for (const а of г1) {
    const б = г2.find(x => свободные.has(x) && таЖеГруппа(а, x));
    if (б) свободные.delete(б);
    пары.push([а, б || null]);
  }
  for (const б of свободные) пары.push([null, б]);

  // Строка в другой телефон: имена из записей своего — настоящие, адресат-группа —
  // под названием группы в том телефоне («Семья» → «Семейный»).
  const переименовать = (настоящее, изГруппы, вГруппу) => (s) => переименоватьСтороны(s, и => {
    if (изГруппы && и.toLowerCase() === изГруппы.trim().toLowerCase()) return вГруппу !== изГруппы ? вГруппу : '';
    const н = настоящее(и); return н !== и ? н : '';
  });
  const вСостав = (pp, настоящее) => текст(pp).split(/[;,]/).map(текст).filter(Boolean).map(настоящее).join(', ');
  // Та же строка: по отправителю (настоящему) и тексту — в группе пишут несколько людей.
  const ключГруппы = (настоящее) => (s) => {
    const от = настоящее(сторонаСтроки(s).от);
    return (этоИгрок(от, игрок) ? 'я' : этоПерсонаж(от) ? 'он' : от.toLowerCase()) + '\u0001' + телоСтроки(s);
  };
  let н1 = чаты1, н2 = чаты2;
  const свести = (чаты, ключ, чужие, настоящееСвоё, владелец, ppЧужой, настоящееЧужое, ключЧужой) => {
    const старый = объект(чаты[ключ]) ? чаты[ключ] : null;
    const было = старый && Array.isArray(старый.messages) ? старый.messages : [];
    const стало = свестиПереписки(было, чужие.map(переименовать(настоящееЧужое, ключЧужой, ключ)), игрок, ключГруппы(настоящееСвоё));
    if (старый && стало.length === было.length) return чаты;
    const pp = старый && текст(старый.participants) ? старый.participants : вСостав(ppЧужой, настоящееЧужое);
    return { ...чаты, [ключ]: { ...(старый || { owner: владелец }), ...(pp ? { participants: pp } : {}), messages: стало } };
  };
  for (const [а, б] of пары) {
    const ч1 = а ? чаты1[а.ключ] : null, ч2 = б ? чаты2[б.ключ] : null;
    const ms1 = ч1 && Array.isArray(ч1.messages) ? ч1.messages : [], ms2 = ч2 && Array.isArray(ч2.messages) ? ч2.messages : [];
    // Группы нет в телефоне — заводим под тем же названием; занято другим чатом — не трогаем.
    const ключ1 = а ? а.ключ : б.ключ, ключ2 = б ? б.ключ : а.ключ;
    if ((!б && объект(чаты2[ключ2])) || (!а && объект(чаты1[ключ1]))) continue;
    if (ms2.length) н1 = свести(н1, ключ1, ms2, настоящее1, персонаж, ч2 && ч2.participants, настоящее2, ключ2);
    if (ms1.length) н2 = свести(н2, ключ2, ms1, настоящее2, игрок, ч1 && ч1.participants, настоящее1, ключ1);
    связатьСнимки(н1[ключ1], н2[ключ2], ['группа', игрок, персонаж, ключ1], ключГруппы(настоящее1), ключГруппы(настоящее2));
  }
  return { чаты1: н1, чаты2: н2 };
}

/* --- Черновики ----------------------------------------------------------------- */

// Недописанное сообщение переживает перерисовку карточки: ключ — чат Таверны,
// телефон (свой «cm» или второй «phx») и переписка. Без чата Таверны черновик
// и цитата «Ответить» всплывали в другой истории с перепиской того же имени.
const черновики = new Map();
const чатТавернойСейчас = () => { try { const c = globalThis.SillyTavern?.getContext?.(); return String(c?.chatId ?? (typeof c?.getCurrentChatId === 'function' ? c.getCurrentChatId() : '') ?? ''); } catch (_) { return ''; } };
export const ключЧерновика = (где, чат) => `${чатТавернойСейчас()}\u0000${где}\u0000${текст(чат).toLowerCase()}`;
export function черновикИгрока(ключ) { return черновики.get(ключ) || ''; }
export function запомнитьЧерновик(ключ, s) { if (текст(s)) черновики.set(ключ, String(s)); else черновики.delete(ключ); }
