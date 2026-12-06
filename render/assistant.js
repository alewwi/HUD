// hud-manager/render/assistant.js
//
// «Ассистент»: помощник к истории и HUD прямо из карточки.
// «Почему Мари злится?», «Откуда у неё рана?», «Это неверно, исправь» — модель
// отвечает по HUD, последним сообщениям и тому контексту, что выбран в
// настройках: заметки автора, карточка персонажа, персона игрока, лорбуки.
// Ответ видит только игрок: в чат ничего не пишется.
//
// Кроме ответа он предлагает правки HUD («было → стало»), настройки HUD и просит
// заглянуть в старые ходы. Всё это — карточкой: решает игрок, до его нажатия ничего
// не меняется и ничего не отправляется. Что и как применяется — assistant-core.js
// (HUD) и assistant-settings.js (настройки).
//
// Окно одно и не модальное: чат под ним листается и пишется, свайп и новый ответ
// его не закрывают. Закрытое окно дожидается ответа само. У каждого чата свои
// сессии (assistant-log.js), у каждой сессии — свой лист разговора.
//
// Запрос уходит либо через выбранный профиль подключения (Connection Manager),
// либо через generateRaw текущей модели. Каждый помечен своим номером
// (window.__tavernOSHudOwn): перехват запросов в index.js пропускает его как есть,
// не путая с ответом модели, который в эту минуту может писаться в чат.

import { имяДляВкладки } from '../utils.js?v=23.90.61-species.1';
import { escapeHtml, guardTouchSwipe, генерацияТаверны, длинаОтветаТаверны } from '../utils.js?v=23.90.61-species.1';
import { settings } from '../settings.js?v=23.90.61-species.1';
import { заменитьHudБлоки } from '../hud-block.js?v=23.90.61-species.1';
import { ПРОМПТ_АССИСТЕНТА } from './assistant-prompt.js?v=23.90.61-species.1';
import { промптСейчас } from './assistant-prompt-edit.js?v=23.90.61-species.1';
import { английский, т, тМодели } from '../i18n.js?v=23.90.61-species.1';
import { оценкаТокенов, коротко } from '../token-budget.js?v=23.90.61-species.1';
import { разобратьПредложения, правилаДействий, отличие, словами, поЧеловечески, записиСМетками, чтоИскать, адресПути, НЕЛЬЗЯ } from '../assistant-actions.js?v=23.90.61-species.1';
import { запомнитьВопрос, найтиСообщение, новаяСессия, открытаяСессия, сессияПоId, вписатьСессию, убратьСообщения, вернутьСообщения, исправитьВопрос, веткаСессии, сессииЧата, отпечаток, новыйId, ОТВЕТ_НЕ_ДЛИННЕЕ, ВОПРОС_НЕ_ДЛИННЕЕ } from '../assistant-log.js?v=23.90.61-species.1';
import { основы, совпало } from '../assistant-trace.js?v=23.90.61-species.1';
import * as Ядро from '../assistant-core.js?v=23.90.61-species.1';
import * as Настройки from '../assistant-settings.js?v=23.90.61-species.1';
import * as Запрос from '../assistant-request.js?v=23.90.61-species.1';
import { проПропуски } from '../assistant-fill.js?v=23.90.61-species.1';
import { проHUD, обоВсём, блокСправки } from '../assistant-guide.js?v=23.90.61-species.1';
import { меню, листСессий, имяСессии, сколькоHUD } from './assistant-menu.js?v=23.90.61-species.1';
import { эл, чужой, кнопка, значком, ЗНАЧКИ, право } from './assistant-parts.js?v=23.90.61-species.1';

const ЖДЁМ_МС = 180000;

export { ПРОМПТ_АССИСТЕНТА };

const обрезать = (s, n) => { const t = String(s || '').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
const атрибут = (s) => String(s || '').replace(/[<>"&]/g, ' ').trim();

// Реплики до карточки. Скрытые сообщения — только если игрок разрешил: их не видит и сама история.
// Служебное (справка Таверны, комментарии /comment) — не история, хоть и скрыто так же.
const служебное = (m) => m.is_system && ((m.extra && m.extra.type && m.extra.type !== 'narrator') || (!m.is_user && /^(?:SillyTavern )?System$/i.test(String(m.name || ''))));
const неВидно = (m, скрытые) => !m || (m.is_system && (!скрытые || служебное(m)));
// Два последних — почти целиком: вопрос чаще всего о них. У прежних — начало и конец.
export const СООБЩЕНИЙ_НЕ_БОЛЬШЕ = 200;
const ПОСЛЕДНИЕ_ЗНАКОВ = 10000;
function ужатьРеплику(s, знаков) {
  if (s.length <= знаков) return s;
  const начало = Math.round(знаков * 0.6);
  return `${s.slice(0, начало).trimEnd()} […] ${s.slice(начало - знаков).trimStart()}`;
}
export function последниеСообщения(chat, индекс, сколько, знаков = 1500, скрытые = false) {
  const список = Array.isArray(chat) ? chat : [];
  if (!список.length) return [];
  const i = Number.isInteger(индекс) && индекс >= 0 && индекс < список.length ? индекс : список.length - 1;
  const n = Math.max(0, Math.min(СООБЩЕНИЙ_НЕ_БОЛЬШЕ, Number(сколько) || 0));
  const начало = Math.max(0, i + 1 - n);
  return список.slice(начало, i + 1)
    .map((m, k) => ({ m, index: начало + k }))
    .filter(({ m }) => !неВидно(m, скрытые))
    .map(({ m, index }) => ({ index, ...(m.is_system ? { hidden: true } : {}), role: m.is_user ? 'user' : 'assistant', name: String(m.name || (m.is_user ? 'User' : '?')), text: Ядро.проза(m.mes) }))
    .filter(m => m.text)
    .map((m, k, все) => ({ ...m, text: ужатьРеплику(m.text, k >= все.length - 2 ? Math.max(знаков, ПОСЛЕДНИЕ_ЗНАКОВ) : знаков) }));
}

// Все свайпы последнего сообщения: игрок выбирает между ними. null — выбирать не из чего.
const СВАЙПЫ_ЗНАКОВ = 80000;
const СВАЙПОВ_НЕ_БОЛЬШЕ = 40;
export function свайпыПоследнего(chat, скрытые = false) {
  const index = (Array.isArray(chat) ? chat.length : 0) - 1, m = chat && chat[index];
  if (неВидно(m, скрытые) || m.is_user || !Array.isArray(m.swipes) || m.swipes.length < 2) return null;
  const now = Number.isInteger(m.swipe_id) ? m.swipe_id : 0;
  // Открытый вариант могли поправить руками: верен сам текст сообщения. «…» — вариант ещё пишется.
  let все = m.swipes.map((s, i) => ({ n: i + 1, now: i === now, text: Ядро.проза(i === now ? m.mes : s) })).filter(с => с.text && !/^(?:\.{3}|…)$/.test(с.text));
  if (все.length < 2) return null;
  if (все.length > СВАЙПОВ_НЕ_БОЛЬШЕ) { const свежие = new Set(все.slice(-СВАЙПОВ_НЕ_БОЛЬШЕ)); все = все.filter(с => с.now || свежие.has(с)); }
  const доля = Math.min(ПОСЛЕДНИЕ_ЗНАКОВ, Math.floor(СВАЙПЫ_ЗНАКОВ / все.length));
  return { index, total: m.swipes.length, now: now + 1, list: все.map(с => ({ ...с, full: с.text, text: ужатьРеплику(с.text, доля) })) };
}
function блокСвайпов(с, messages) {
  const вИстории = с.list.find(x => x.now);
  // Открытый уже стоит среди сообщений — второй раз не платим.
  const выше = !!вИстории && (messages || []).some(m => m.index === с.index && m.text.startsWith(вИстории.full));
  return `<last_message_swipes message="${с.index}" in_story="${с.now}" total="${с.total}">\nThe player made several variants (swipes) of message #${с.index}, the last one, and may be choosing between them. ${вИстории ? `Swipe ${с.now} is in the story now; the others did not happen.` : 'A new one is being written now.'} Call them by number. The HUD above belongs to the swipe in the story.\n${с.list.map(x => `<swipe n="${x.n}"${x.now ? ' in_story="yes"' : ''}>\n${x.now && выше ? `This is message #${с.index} above.` : x.text}\n</swipe>`).join('\n')}\n</last_message_swipes>`;
}

// Карточка персонажа: описание, характер, сценарий — с развёрнутыми макросами.
export function карточкаПерсонажа(ctx) {
  const id = ctx ? ctx.characterId : undefined;
  const c = id !== undefined && id !== null && id !== '' && ctx.characters ? ctx.characters[id] : null;
  if (!c) return null;
  const d = c.data || c;
  const развернуть = (s) => Запрос.раскрыть(ctx, s);
  const поля = [['Description', d.description ?? c.description], ['Personality', d.personality ?? c.personality], ['Scenario', d.scenario ?? c.scenario]]
    .filter(([, v]) => String(v || '').trim())
    .map(([k, v]) => `${k}:\n${развернуть(v).trim()}`);
  return поля.length ? { name: c.name || d.name || ctx.name2 || '', text: поля.join('\n\n') } : null;
}

// Персона игрока. Сначала через макрос {{persona}} — он знает, какая персона
// выбрана сейчас, в любой версии SillyTavern; потом по настройкам напрямую.
export function персонаИгрока(ctx) {
  try {
    const s = ctx && typeof ctx.substituteParams === 'function' ? ctx.substituteParams('{{persona}}') : '';
    if (s && s !== '{{persona}}') return String(s).trim();
  } catch (_) { /* дальше */ }
  try {
    const pu = window.power_user || (ctx && ctx.powerUserSettings) || {};
    const id = window.user_avatar || (ctx && (ctx.user_avatar || ctx.userAvatar));
    const pd = id && pu.persona_descriptions ? pu.persona_descriptions[id] : null;
    if (typeof pd === 'string' && pd.trim()) return pd.trim();
    if (pd && typeof pd.description === 'string' && pd.description.trim()) return pd.description.trim();
    if (typeof pu.persona_description === 'string' && pu.persona_description.trim()) return pu.persona_description.trim();
  } catch (_) { /* нет */ }
  return '';
}

// Заметки автора этого чата (Author's Note).
export function заметкиАвтора(ctx) {
  const мета = (ctx && (ctx.chatMetadata || ctx.chat_metadata)) || window.chat_metadata || {};
  return String(мета.note_prompt || (ctx && (ctx.authorsNote || ctx.authors_note)) || '').trim();
}

const ПРЕДЕЛ_ЛОРБУКОВ = 16000;

// Прошлые вопросы сессии: сколько выбрано и сколько влезает, свежие важнее.
const ПРЕДЕЛ_РАЗГОВОРА = 36000;
function прошлыеВопросы(history, сколько) {
  const out = [];
  let n = 0;
  for (const h of сколько > 0 ? (history || []).slice(-сколько).reverse() : []) {
    // Удалённую половину (только вопрос или только ответ) не показываем и модели.
    const s = [h.q && `Q: ${обрезать(h.q, 2000)}`, h.a && `A: ${обрезать(h.a, 6000)}`, h.a && h.cards && `[${h.cards}]`].filter(Boolean).join('\n');
    if (!s) continue;
    if (out.length && n + s.length > ПРЕДЕЛ_РАЗГОВОРА) break;
    out.unshift(s); n += s.length;
  }
  return out.join('\n\n');
}

// Чем кончились карточки ответа: «ту правку, что я отклонила» модель поймёт и потом.
function итогКарт(з) {
  const карты = (Array.isArray(з.карты) ? з.карты : []).filter(к => к && (к.тип === 'настройка' ? к.н : к.заголовок));
  if (!карты.length) return '';
  const судьба = (к) => (к.статус === 'отклонено' ? 'declined' : к.статус !== 'принято' ? 'not decided yet' : поЖурналу(к.журнал)?.откачено ? 'accepted, then undone' : 'accepted');
  return 'You offered: ' + карты.slice(0, 12).map(к => (к.тип === 'настройка' ? `setting «${к.н.подпись}»` : `HUD edit «${к.заголовок}» ${обрезать(словами(к.было), 80) || 'empty'} → ${к.вид === 'удалить' ? 'removed' : обрезать(словами(к.стало), 120)}`) + ': ' + судьба(к)).join('; ');
}

export function buildAssistantPrompt({ question, hudLines, hudAt, hudHistory, messages, history, historyCount = 10, userName, charName, card, persona, note, lore, about, opened, refused, previous, task, settingsLines, settingsMap, guide, storyRequest, missing, swipes, requestId }) {
  const блоки = [];
  блоки.push(`<story_roles>\nThe player's character ({{user}}): ${userName || 'the user'}. The main character ({{char}}): ${charName || 'the character'}.\n</story_roles>`);
  if (hudLines) блоки.push(`<hud_lines at_message="${hudAt}">\nThe HUD as the player sees it, one record per line: path «label»: value. In paths: cs — people, us — the player's character, sc — scene, me — memory, wd — world, cm and phn — phone.\n${hudLines}\n</hud_lines>`);
  if (hudHistory) блоки.push(`<hud_history>\nComplete HUDs of earlier turns, oldest first. The oldest is whole; each next one lists only what changed since the one before it, everything else stayed word for word the same.\n${hudHistory}\n</hud_history>`);
  if (card && card.text) блоки.push(`<character_card name="${атрибут(card.name)}">\n${обрезать(card.text, 8000)}\n</character_card>`);
  if (persona) блоки.push(`<user_persona name="${атрибут(userName)}">\n${обрезать(persona, 3000)}\n</user_persona>`);
  if (note) блоки.push(`<authors_note>\n${обрезать(note, 2000)}\n</authors_note>`);
  let запас = ПРЕДЕЛ_ЛОРБУКОВ;
  (Array.isArray(lore) ? lore : []).forEach(книга => {
    if (!книга || !Array.isArray(книга.entries) || запас <= 0) return;
    const записи = [];
    книга.entries.forEach((e, i) => {
      if (запас <= 0) return;
      const текст = обрезать(e, Math.min(3000, запас));
      запас -= текст.length;
      записи.push(`Entry ${i + 1}:\n${текст}`);
    });
    if (записи.length) блоки.push(`<lorebook name="${атрибут(книга.name)}">\n${записи.join('\n\n')}\n</lorebook>`);
  });
  блоки.push(messages && messages.length
    ? `<recent_story>\n${messages.some(m => m.hidden) ? 'Messages with hidden="yes" are hidden from the storytelling model: it does not remember them, you do.\n' : ''}${messages.map(m => `<msg index="${m.index ?? '?'}" role="${m.role || 'assistant'}" name="${атрибут(m.name)}"${m.hidden ? ' hidden="yes"' : ''}>\n${m.text}\n</msg>`).join('\n')}\n</recent_story>`
    : '<recent_story>not available</recent_story>');
  if (swipes) блоки.push(блокСвайпов(swipes, messages));
  if (missing) блоки.push(missing);
  if (storyRequest) блоки.push(storyRequest);
  if (opened) блоки.push(`<opened_turns>\nThe player let you see this for this question:\n${opened}\n</opened_turns>`);
  if (refused) блоки.push(`<closed_turns>\n${refused}\n</closed_turns>`);
  if (about) блоки.push(`<about path="${атрибут(about.path)}" label="${атрибут(about.label)}">\nThe question is about this HUD record:\n${обрезать(about.text, 3000)}\n</about>`);
  if (guide) блоки.push(guide);
  if (settingsLines || settingsMap) блоки.push(`<hud_settings>\n${settingsMap ? `All sections of the HUD settings:\n${settingsMap}\n` : ''}${settingsLines ? `Settings of the HUD that may fit the question (not all of them): id «name» (where it is): value now; possible values.\n${settingsLines}\n` : ''}</hud_settings>`);
  if (task) блоки.push(`<session_task>\nWhat the player wants from you in this conversation. About form and focus it outweighs your general rules:\n${обрезать(task, 2000)}\n</session_task>`);
  const прошлое = прошлыеВопросы(history, historyCount);
  if (прошлое) блоки.push(`<earlier_questions>\nYour conversation with the player so far, oldest first. The question below continues it and may refer to it.\n${прошлое}\n</earlier_questions>`);
  блоки.push(`<question${requestId ? ` id="${requestId}"` : ''}>\n${String(question || '').trim()}\n</question>`);
  if (previous) блоки.push(`<your_answer_so_far>\n${обрезать(previous, 4000)}\n</your_answer_so_far>\nThe player has seen it. Continue from there with what was opened to you; do not repeat it.`);
  блоки.push('Answer as the story assistant: facts from the material above, guesses marked as guesses, ideas freely. ' + (task ? '' : 'Do not continue the story. ') + 'Do not write a [HUD] block.');
  return блоки.join('\n\n');
}

export function parseAssistantAnswer(raw) {
  let текст = '';
  if (typeof raw === 'string') текст = raw;
  else if (raw && typeof raw === 'object') {
    текст = raw.text || (typeof raw.content === 'string' ? raw.content : '')
      || (Array.isArray(raw.content) ? raw.content.map(c => c && c.text || '').join('') : '')
      || (raw.choices && raw.choices[0] && (raw.choices[0].message?.content || raw.choices[0].text)) || '';
  }
  return заменитьHudБлоки(String(текст), '')
    .replace(/<think(?:ing)?\b[^>]*>[\s\S]*?<\/think(?:ing)?>/gi, '')
    // Раздумья без конца (лимит) или без начала (съел шаблон) — тоже не ответ.
    .replace(/^[\s\S]*<\/think(?:ing)?>/i, '')
    .replace(/<think(?:ing)?\b[^>]*>[\s\S]*$/i, '')
    .trim();
}

// Готовые вопросы по именам из HUD (hud — в кодах) — чтобы не начинать с пустого поля.
// Имя — без приставки карточки капсом: «THE LANTERNS  Damian» → «Damian», не «THE».
export const suggestedQuestions = (hud) => вопросыПоИменам(hud).map(([q]) => q);
function вопросыПоИменам(hud) {
  const имена = (hud && Array.isArray(hud.cs) ? hud.cs : [])
    .map(c => имяДляВкладки(c && c.N)).filter(Boolean).slice(0, 2);
  const out = [];
  const с = (имя, q) => out.push([q(имя), т(q('§')).replace('§', () => имя)]);
  if (имена[0]) { с(имена[0], и => `Почему ${и} так себя ведёт?`); с(имена[0], и => `Что ${и} скрывает?`); }
  if (имена[1]) с(имена[1], и => `Как ${и} относится ко мне на самом деле?`);
  out.push(['Кто здесь кому не доверяет?'], ['Что может пойти не так дальше?']);
  return out.slice(0, 5);
}

// Ответ с простой разметкой: абзацы, списки, жирный и курсив. Текст сначала
// экранируется целиком — разметка ставится только поверх безопасной строки.
const строчная = (s) => s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
export function разметкаОтвета(текст) {
  let html = '', список = '';
  const конец = () => { if (список) html += `</${список}>`; список = ''; };
  for (const строка of escapeHtml(String(текст || '')).split('\n')) {
    const пункт = строка.match(/^\s*(?:[-*•]|(\d{1,3})[.)])\s+(.*)$/);
    if (пункт) {
      const тег = пункт[1] ? 'ol' : 'ul';
      if (список !== тег) { конец(); html += пункт[1] && Number(пункт[1]) !== 1 ? `<ol start="${Number(пункт[1])}">` : `<${тег}>`; список = тег; }
      html += `<li>${строчная(пункт[2])}</li>`;
      continue;
    }
    конец();
    // Черта и рамка кода — разметка, а не текст.
    if (!строка.trim() || /^\s*(?:-{3,}|\*{3,}|_{3,}|```[\w-]*)\s*$/.test(строка)) continue;
    const глава = строка.match(/^\s*#{1,6}\s+(.*)$/);
    html += глава ? `<p><b>${строчная(глава[1].replace(/\*\*/g, ''))}</b></p>` : `<p>${строчная(строка)}</p>`;
  }
  конец();
  return html;
}

const вАбзацы = (s) => escapeHtml(s).replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');

// Запрос: выбранный профиль подключения или текущая модель чата.
// Лимит ответа ассистента: настройка и поле 📏 в окне; от 256 до 16000.
// 0 — длина ответа из настроек Таверны, ни разу не задан — 1500.
export const лимитАссистента = (v = settings.assistantMaxTokens) => {
  if (v === undefined || v === null) return 1500;
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? Math.max(256, Math.min(16000, n)) : 0;
};
async function отправить(ctx, systemPrompt, prompt, профили, signal, занятаМодель, токены) {
  const профиль = String(settings.assistantProfileId || '');
  const служба = ctx.ConnectionManagerRequestService;
  if (профиль && служба && typeof служба.sendRequest === 'function') {
    const есть = (typeof профили === 'function' ? профили() : []).some(p => String(p.id) === профиль);
    if (!есть) throw new Error('профиль подключения из настроек ассистента не найден — выберите другой');
    return служба.sendRequest(профиль, [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }], токены || длинаОтветаТаверны(ctx) || 1500,
      { stream: false, extractData: true, includePreset: false, includeInstruct: true, signal });
  }
  // generateRaw меняет длину ответа у самой Таверны, пока собирает запрос. Если она
  // в эту минуту пишет историю, чужой ответ мог бы оборваться — длину ставит перехват
  // запросов (index.js) прямо в теле вопроса.
  return генерацияТаверны(ctx, { prompt: Запрос.безМакросов(prompt), systemPrompt, responseLength: занятаМодель ? null : токены || null, имена: false });
}

/* --- Окно ------------------------------------------------------------------------ */

const ДОП_ЗАПРОСОВ = 3;
const заголовокСловами = (s) => String(s || '').split(' · ').map(ч => т(ч)).join(' · ');
const токенов = (n) => `≈${коротко(n)} ${т('ток.')}`;
const ввод = (у) => !!(у && у.closest && у.closest('input, textarea, select'));
const мышь = () => !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

let О = null;               // из index.js: связь, лорбуки, книги, сохранить, профили, кнопка
let W = null;               // окно
let Р = null;               // открытый лист разговора
let чат = '';               // чей он: ключ чата
let опора = null;           // сообщение карточки, с которой открыли; null — последний ответ
let новых = 0;              // ответы, пришедшие, пока окно закрыто
let долг = false;           // память ждёт, когда Таверна допишет свой ответ
let панельОткрыта = '';     // 'меню' | 'сессии' | 'изменения' | ''
const листы = new Map();    // сессия → её лист
const слушатели = new Set();

const таверна = () => { try { return О.связь.контекст(); } catch (_) { return null; } };
const открыто = () => !!W && !W.окно.hidden;
/** Какой чат открыт. Одно и то же, пока чат тот же, даже если Таверна перечитала его с диска. */
function ключЧата() {
  const ctx = таверна();
  let id = '';
  try { id = String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { id = ''; }
  return id ? `${ctx.groupId || ctx.characters?.[ctx.characterId]?.avatar || ''}|${id}` : '';
}
const номер = () => { const i = опора ? (таверна()?.chat || []).indexOf(опора) : -1; return i >= 0 ? i : null; };
// Пока Таверна пишет ответ, её чат не сохраняем: в файл ушёл бы недописанный.
function хранить() {
  if (О.связь.идётОтвет()) { долг = true; return; }
  долг = false;
  Ядро.сохранитьПамять();
}
const запомнить = () => { try { О.сохранить?.(); } catch (e) { console.warn('[TavernOS HUD] ассистент: настройки', e); } };
const поЖурналу = (id) => Ядро.поЖурналу(id) || Настройки.журнал().find(з => з.id === id) || null;

/** Плавающей кнопке: открыто ли окно, думает ли ассистент, сколько ответов ждёт. */
export const состояние = () => ({ открыто: открыто(), думает: [...листы.values()].some(р => р.занято), новых });
export function следить(f) { слушатели.add(f); return () => слушатели.delete(f); }
const оповестить = () => слушатели.forEach(f => { try { f(состояние()); } catch (_) { /* кнопка — не повод */ } });

function подключить(опции) {
  О = опции;
  Ядро.подключить(О.связь);
  Настройки.подключить({ видЧата: О.связь.видЧата, применитьВид: О.связь.применитьВид, обновитьПанель: О.связь.обновитьПанель, разметкаВида: О.связь.разметкаВида, сохранить: запомнить, мета: Ядро.мета, сохранитьПамять: хранить });
  if (W) return;
  создатьОкно();
  const ctx = таверна();
  const es = ctx?.eventSource, et = ctx?.event_types || ctx?.eventTypes || {};
  const на = (имя, f) => { try { if (et[имя]) es.on(et[имя], f); } catch (_) { /* старая Таверна */ } };
  на('CHAT_CHANGED', приСменеЧата);
  for (const имя of ['GENERATION_ENDED', 'GENERATION_STOPPED']) на(имя, () => setTimeout(() => { if (долг) хранить(); }, 1500));
  // Основная модель ответила: разговор остаётся на последнем сообщении, если его не отмотали.
  на('MESSAGE_RECEIVED', () => setTimeout(() => { if (открыто() && W.уПоследнего && !панельОткрыта && !Р?.выбор) кПоследнему(); }, 60));
}

/** Открыть окно: с карточки (mesId), из ✎ (о — путь и значение) или плавающей кнопкой. */
export function openAssistantDialog({ mesId = null, о = null, ...опции } = {}) {
  подключить(опции);
  сверитьЧат();
  const ч = таверна()?.chat || [];
  const м = Number.isInteger(mesId) ? ч[mesId] : null;
  // Последний ход — без опоры: после свайпа и нового ответа окно смотрит уже на них.
  опора = м && mesId !== Ядро.номерHUD(null) ? м : null;
  if (Р && о && Array.isArray(о.путь)) Р.взятьТему(о);
  показать();
}
/** Плавающая кнопка: открыть или закрыть. */
export function переключитьАссистента(опции) {
  подключить(опции);
  if (открыто()) { спрятать(); return; }
  сверитьЧат();
  опора = null;
  показать();
}

/** Ассистента выключили в настройках. */
export function закрыть() { if (W) { for (const р of листы.values()) р.отменить(); спрятать(); } }

function показать() {
  const было = открыто();
  W.окно.hidden = false;
  новых = 0;
  if (!было) W.откуда = document.activeElement;
  разместить();
  обновить();
  const кМесту = () => { if (Р && Р.тема) вниз(); else кПоследнему(); };
  if (!было) кМесту();
  // На телефоне клавиатура закрыла бы пол-окна: поле в фокусе только у мыши.
  setTimeout(() => { кМесту(); if (мышь() && Р) (Р.правка()?.поле || W.поле).focus({ preventScroll: true }); }, 30);
  оповестить();
}
// Запрос не отменяем: ответ придёт и в закрытое окно.
function спрятать() {
  if (!открыто()) return;
  const внутри = W.окно.contains(document.activeElement);
  невыбирать();
  W.окно.hidden = true;
  закрытьПанель();
  if (внутри && W.откуда?.isConnected) W.откуда.focus?.({ preventScroll: true });
  оповестить();
}

/* --- Чат и сессии --- */
function сверитьЧат() {
  const к = ключЧата();
  if (к === чат && (Р || !к)) return;
  невыбирать();
  for (const р of листы.values()) р.отменить();
  листы.clear();
  чат = к; опора = null; Р = null; новых = 0;
  W.поле.value = '';
  открытьСессию(к ? открытаяСессия(Ядро.мета()) || новаяСессия() : null);
}
function приСменеЧата() {
  закрытьПанель();
  if (ключЧата() !== чат || !Р) { сверитьЧат(); оповестить(); return; }
  // Тот же чат, перечитанный с диска: память теперь другой объект.
  опора = null;
  for (const [id, р] of [...листы]) { if (р.занято) р.перечитать(); else листы.delete(id); }
  const нынешняя = Р.сессия, правка = Р.правка(), пишут = !!правка && правка.форма.contains(document.activeElement);
  открытьСессию(сессияПоId(Ядро.мета(), нынешняя.id) || нынешняя, { тихо: true });
  // Недописанная правка своего сообщения — туда же, где была.
  if (правка && правка.х.dataset.id && !Р.правка()) Р.править(Р.лист.querySelector(`.hud-as-turn[data-id="${правка.х.dataset.id}"]`), правка.поле.value, пишут);
}
function открытьСессию(сессия, { тихо = false } = {}) {
  if (Р && !тихо) Р.черновик = W.поле.value;
  невыбирать(); весть();
  if (!сессия) {
    Р = null;
    W.держатель.replaceChildren(эл('p', 'hud-as-empty', т('Откройте чат: ассистент отвечает по его истории, и разговор хранится в нём.')));
    обновить();
    return;
  }
  let р = листы.get(сессия.id);
  if (!р) { р = новыйЛист(сессия); листы.set(сессия.id, р); р.начать(); }
  Р = р;
  // Открытой сессию делаем, только если она уже в памяти: пустая не хранится.
  if (сессияПоId(Ядро.мета(), сессия.id) && открытаяСессия(Ядро.мета())?.id !== сессия.id) { вписатьСессию(Ядро.мета(), сессия, true); хранить(); }
  W.держатель.replaceChildren(р.лист);
  if (!тихо) { W.поле.value = р.черновик; расти(); }
  обновить();
  кПоследнему();
}

/** Шапка, поле, подсказки — под открытую сессию. */
function обновить() {
  if (!W) return;
  const имя = Р ? имяСессии(Р.сессия) : '';
  W.имя.textContent = имя || т('Ассистент');
  W.имя.toggleAttribute('data-i18n-skip', !!имя);
  W.подпись.textContent = имя ? т('Ассистент') : т('отвечает только вам');
  W.сессииК.disabled = W.меню.disabled = !Р;
  W.поле.disabled = !Р;
  W.ввод.hidden = !Р || !!Р.выбор;
  обновитьКнопку();
  показатьТему();
  показатьФишки();
  обновитьЖурнал();
  W.размер.textContent = Р && Р.токены ? `${т('Запрос')}: ${токенов(Р.токены)}` : '';
}
function обновитьКнопку() {
  const занят = !!Р && Р.занято;
  W.спросить.innerHTML = ЗНАЧКИ[занят ? 'стоп' : 'отправить'];
  W.спросить.classList.toggle('is-stop', занят);
  W.спросить.title = т(занят ? 'Отменить' : 'Спросить');
  W.спросить.setAttribute('aria-label', W.спросить.title);
}
const вниз = () => { if (W) { W.тело.scrollTop = W.тело.scrollHeight; запомнитьПрокрутку(); } };
/** К последнему сообщению. Длинное — с его начала, чтобы читать, а не отматывать. */
function кПоследнему() {
  if (!W || W.окно.hidden) return;
  if (Р && Р.правка()) { кПравке(); return; }
  W.тело.scrollTop = W.тело.scrollHeight;
  const у = Р && [...Р.лист.querySelectorAll('.hud-ask-q, .hud-ask-a')].filter(x => !x.hidden).at(-1);
  const выше = у ? у.getBoundingClientRect().top - W.тело.getBoundingClientRect().top - 8 : 0;
  if (выше < 0) W.тело.scrollTop += выше;
  W.конец = W.тело.scrollTop;
  запомнитьПрокрутку();
}
// Где стоит разговор: у последнего сообщения, в самом низу или игрок отмотал сам.
function запомнитьПрокрутку() {
  const т0 = W.тело;
  W.внизу = т0.scrollTop + т0.clientHeight >= т0.scrollHeight - 12;
  W.уПоследнего = W.внизу || Math.abs(т0.scrollTop - (W.конец ?? -99)) < 12;
}

/* Весть над полем: «Удалено… Вернуть», «Новая ветка… Назад». Без слов — убрать. */
function весть(текст = '', подпись = '', действие = null) {
  if (!W) return;
  W.весть.replaceChildren(...(текст ? [эл('span', '', текст), кнопка('hud-as-link', подпись, () => { весть(); действие(); }),
    (() => { const x = кнопка('hud-as-about-x', '✕', () => весть()); x.title = т('Скрыть'); x.setAttribute('aria-label', x.title); return x; })()] : []));
}
/** Правят своё сообщение — оно на виду: и над экранной клавиатурой, и в низком окне. */
function кПравке() {
  const п = Р && Р.правка();
  if (!п) return;
  const т0 = W.тело.getBoundingClientRect(), р0 = п.форма.getBoundingClientRect();
  if (р0.bottom > т0.bottom - 8) W.тело.scrollTop += р0.bottom - т0.bottom + 8;
  const выше = п.форма.getBoundingClientRect().top - т0.top - 8;
  if (выше < 0) W.тело.scrollTop += выше;
  запомнитьПрокрутку();
}
const невыбирать = () => { if (Р && Р.выбор) Р.выбирать(null); };
// Нажатая кнопка исчезла — фокус остаётся в окне: Escape и Tab работают дальше.
function вернутьФокус() {
  const а = document.activeElement;
  if (открыто() && (!а || а === document.body || (W.выбор.hidden && W.выбор.contains(а)))) (панельОткрыта ? W.панель : W.окно).focus({ preventScroll: true });
}
async function скопировать(текст) {
  try { await navigator.clipboard.writeText(текст); return true; } catch (_) { /* с телефона по http буфер закрыт */ }
  const п = эл('textarea');
  п.value = текст; п.readOnly = true;
  п.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  const был = document.activeElement;
  W.окно.append(п);
  п.select(); п.setSelectionRange(0, текст.length);
  let вышло = false;
  try { вышло = document.execCommand('copy'); } catch (_) { вышло = false; }
  п.remove(); был?.focus?.({ preventScroll: true });
  return вышло;
}

const пустоБыло = (к) => !словами(к.было).trim() || /^(?:empty|nc)$/i.test(словами(к.было).trim());
// Запрос к модели за ответом, на который смотрит ассистент.
const запросЗа = (id) => { try { return settings.assistantRequest === false ? null : Ядро.запросК(id); } catch (_) { return null; } };
// Свайпы последнего сообщения — если игрок разрешил и ассистент не смотрит на ответ постарше.
const свайпыСейчас = () => {
  if (settings.assistantSeeSwipes !== true) return null;
  const с = свайпыПоследнего(таверна()?.chat, settings.assistantSeeHidden === true);
  return с && (номер() === null || номер() === с.index) ? с : null;
};
const естьПропуски = () => { try { const n = Ядро.номерHUD(номер()); return n >= 0 && Ядро.пропущено(n).length > 0; } catch (_) { return false; } };
function показатьФишки() {
  const пусто = !!Р && !Р.лист.querySelector('.hud-ask-q, .hud-ask-a');
  const вопросы = !Р ? [] : Р.тема ? [['Откуда это взялось?'], ['Это неверно, исправь: '], ['Убери это из HUD'], ['Как это отключить?']]
    : пусто ? вопросыПоИменам((() => { try { const n = Ядро.номерHUD(номер()); return n >= 0 ? О.связь.hudНомера(n, { скрытые: true }) : null; } catch (_) { return null; } })()).slice(0, 4) : [];
  if (пусто && !(Р && Р.тема) && Запрос.естьЗапрос(запросЗа(номер()))) вопросы.splice(0, вопросы.length, ['Почему ответ вышел таким?'], ...вопросы.slice(0, 3));
  if (пусто && !(Р && Р.тема) && право('assistantEditHud') !== 'deny' && естьПропуски()) вопросы.splice(0, вопросы.length, ['Допиши в HUD то, что пропущено'], ...вопросы.slice(0, 3));
  if (пусто && !(Р && Р.тема) && свайпыСейчас()) вопросы.splice(0, вопросы.length, ['Какой свайп лучше?'], ...вопросы.slice(0, 3));
  W.фишки.replaceChildren(...вопросы.map(([q, сИменем]) => {
    const текст = сИменем || т(q.trim());
    const к = кнопка('hud-ask-chip', '', () => { W.поле.value = текст + (q.endsWith(' ') ? ' ' : ''); расти(); W.поле.focus(); });
    к.textContent = текст;
    к.setAttribute('data-i18n-skip', '');
    return к;
  }));
  W.ряд.hidden = !вопросы.length;
  W.фишки.scrollLeft = 0;
  W.краяФишек();
}
function полоска(узел, подпись, текст, название, снять) {
  узел.hidden = !текст;
  if (!текст) return;
  const x = кнопка('hud-as-about-x', '✕', снять);
  x.title = т(название); x.setAttribute('aria-label', x.title);
  узел.replaceChildren(эл('span', 'hud-as-about-label', т(подпись)), чужой('b', '', текст), x);
}
function показатьТему() {
  const n = номер();
  полоска(W.опора, 'Смотрит на ответ', n === null ? '' : `№${n}`, 'Смотреть на последний ответ', () => { опора = null; показатьТему(); показатьФишки(); W.поле.focus(); });
  полоска(W.тема, 'О чём', Р && Р.тема ? заголовокСловами(Р.тема.заголовок) : '', 'Спросить о другом', () => { Р.взятьТему(null); W.поле.focus(); });
}

/* --- Панели: настройки, сессии, изменения --- */
function закрытьПанель() {
  if (!панельОткрыта || !W) return;
  панельОткрыта = '';
  W.панель.hidden = true;
  W.панель.replaceChildren();
  W.тело.inert = false;
  for (const к of [W.меню, W.сессииК, W.журнал]) к.setAttribute('aria-expanded', 'false');
  показатьФишки();
}
function панель(какая, кн, содержимое) {
  if (панельОткрыта === какая) { закрытьПанель(); кн.focus({ preventScroll: true }); return; }
  закрытьПанель();
  невыбирать();
  панельОткрыта = какая;
  W.панель.replaceChildren(содержимое());
  W.панель.hidden = false;
  W.панель.scrollTop = 0;
  W.панель.setAttribute('aria-label', кн.getAttribute('aria-label') || кн.textContent);
  W.тело.inert = true;
  кн.setAttribute('aria-expanded', 'true');
}
const открытьМеню = () => панель('меню', W.меню, () => меню({
  сохранить: запомнить, профили: () => (typeof О.профили === 'function' ? О.профили() : []), книги: () => О.книги(),
  вОсновных: () => О.связь.вОсновных(), сводки: () => О.связь.сводки(), кнопка: () => О.кнопка?.(),
  посчитать: async () => {
    const з = await собратьЗапрос(Р, вопросик(''));
    return { токены: оценкаТокенов(з.prompt) + оценкаТокенов(з.systemPrompt), предел: settings.assistantProfileId ? 0 : Number(таверна()?.maxContext) || 0 };
  },
  показать: (id) => показатьНастройку({ где: 'панель', id }),
  окно: { узко, листом, прозрачность, сделатьПрозрачнее, листомИлиОкном, местоЗаново },
  забыть: () => {
    if (!Р || Р.занято) return;
    Р.сессия.разговор.length = 0;
    хранить();
    листы.delete(Р.сессия.id);
    закрытьПанель();
    открытьСессию(Р.сессия);
  },
}));
const открытьСессии = () => панель('сессии', W.сессииК, () => листСессий({
  мета: Ядро.мета, хранить, открытая: () => Р && Р.сессия.id, занята: (id) => !!листы.get(id)?.занято,
  открыть: (с) => { закрытьПанель(); опора = null; открытьСессию(с); if (мышь()) W.поле.focus(); },
  переименовали: обновить,
  удалили: (id) => {
    листы.get(id)?.отменить();
    листы.delete(id);
    if (Р && Р.сессия.id === id) { Р = null; W.поле.value = ''; открытьСессию(открытаяСессия(Ядро.мета()) || новаяСессия()); }
  },
}));

/** Где эта настройка: раскрыть её на экране. На телефоне окно уступает место. */
function показатьНастройку(н) {
  if (узко()) спрятать();
  Promise.resolve(О.связь.показатьНастройку(н)).catch(e => console.warn('[TavernOS HUD] показать настройку', e));
}

/* --- Изменения --- */
const всеИзменения = () => (Р ? [...Ядро.журнал(), ...Настройки.журнал()].sort((а, б) => (б.когда || 0) - (а.когда || 0)) : []);
function обновитьЖурнал() {
  const все = всеИзменения();
  W.журнал.hidden = !все.length;
  const живых = все.filter(з => !з.откачено).length, счёт = W.журнал.querySelector('b');
  счёт.textContent = String(живых);
  счёт.hidden = !живых;
  if (панельОткрыта === 'изменения') { if (все.length) W.панель.replaceChildren(листИзменений()); else закрытьПанель(); }
}
function листИзменений() {
  const корень = эл('div', 'hud-as-menu hud-as-journal');
  корень.append(...всеИзменения().map(з => {
    const у = эл('div', 'hud-as-entry');
    if (з.откачено) у.classList.add('is-back');
    const шапка = эл('div', 'hud-as-entry-head');
    шапка.append(чужой('b', '', заголовокСловами(з.заголовок)), чужой('small', '', new Date(з.когда).toLocaleString(английский() ? 'en-GB' : 'ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })));
    у.append(шапка);
    if (з.вид === 'настройка') у.append(сменаЗначения(з.было, з.стало), ...(Настройки.журнал().includes(з) ? [эл('small', 'hud-as-note', т('Настройка HUD, во всех чатах'))] : [эл('small', 'hud-as-note', т('Оформление этого чата'))]));
    else у.append(...отличиеНаКарточке(з));
    if (з.откачено) строкаИтога(у, з.вид === 'настройка' ? 'Откачено: снова как было' : 'Откачено: в HUD снова как было');
    else у.append(кнопка('hud-as-btn is-undo', 'Откатить', (кн) => отката(з, кн)));
    return у;
  }));
  return корень;
}
let правится = false;
async function отката(з, кн) {
  if (правится || !Р || ключЧата() !== чат) return;
  правится = true; кн.disabled = true;
  const рядом = кн.closest('.hud-as-card, .hud-as-entry');
  try {
    const { пропущено } = з.вид === 'настройка' ? await Настройки.вернуть(з) : await Ядро.откатить(з);
    for (const р of листы.values()) for (const п of р.карты()) if (п.к.журнал === з.id) п.нарисовать();
    обновитьЖурнал();
    const где = рядом && рядом.isConnected ? рядом : null;
    if (пропущено && где) строкаИтога(где, з.вид === 'настройка' ? 'Откачено. Что вы с тех пор поменяли сами, осталось.' : 'Откачено, но часть прошлых ответов уже изменилась — там осталось новое.');
  } catch (e) {
    console.warn('[TavernOS HUD] откат ассистента', e);
    кн.disabled = false;
    if (рядом) строкаИтога(рядом, String(e && e.message || e), 'is-bad');
  } finally { правится = false; вернутьФокус(); }
}

/* --- Карточки: общее --- */
function карточка(вид, заголовок, своё = true) {
  const у = эл('article', `hud-as-card is-${вид}`);
  const шапка = эл('header', 'hud-as-card-head');
  const ико = эл('span', 'hud-as-ico');
  ико.innerHTML = ЗНАЧКИ[вид];
  шапка.append(ико, своё ? эл('b', '', заголовок) : чужой('b', '', заголовок));
  у.append(шапка);
  // Телефон: касание включает движение значка, следующее — останавливает.
  у.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && !e.target.closest('button, input, label')) у.classList.toggle('is-live'); });
  return у;
}
function строкаИтога(у, текст, класс = '') {
  let с = у.querySelector('.hud-as-state');
  if (!с) { с = эл('div', 'hud-as-state'); с.setAttribute('role', 'status'); у.append(с); }
  с.className = 'hud-as-state' + (класс ? ' ' + класс : '');
  с.textContent = т(текст);
  return с;
}
const ОБРЕЗ = 90;
const хвост = (s) => (s.length > ОБРЕЗ ? '…' + s.slice(-ОБРЕЗ) : s);
const голова = (s) => (s.length > ОБРЕЗ ? s.slice(0, ОБРЕЗ) + '…' : s);
const наЭкран = (s) => поЧеловечески(s, (п) => (английский() ? тМодели(п) : п));
function отличиеНаКарточке(к) {
  const у = эл('div', 'hud-as-diff');
  у.setAttribute('data-i18n-skip', ''); у.dir = 'auto';
  let было = словами(к.было), стало = к.вид === 'удалить' ? '' : словами(к.стало);
  const былоЧ = наЭкран(было), сталоЧ = наЭкран(стало);
  // Коды словами — если разница от этого не пропала.
  if (былоЧ !== сталоЧ) { было = былоЧ; стало = сталоЧ; }
  const р = к.вид === 'замена' && было && typeof к.было !== 'object' ? отличие(было, стало) : { начало: '', было, стало, конец: '' };
  const рисовать = (целиком) => {
    const части = [];
    if (р.начало) части.push(эл('span', '', целиком ? р.начало : хвост(р.начало)));
    if (р.было.trim()) части.push(эл('del', '', р.было.trim()), ' ');
    if (р.стало.trim()) части.push(эл('ins', '', р.стало.trim()));
    if (р.конец) части.push(эл('span', '', (/^\s/.test(р.конец) ? '' : ' ') + (целиком ? р.конец : голова(р.конец))));
    у.replaceChildren(...части);
  };
  рисовать(false);
  if (р.начало.length <= ОБРЕЗ && р.конец.length <= ОБРЕЗ) return [у];
  const ещё = кнопка('hud-as-more', 'Показать целиком', () => { const да = ещё.getAttribute('aria-expanded') !== 'true'; ещё.setAttribute('aria-expanded', String(да)); ещё.textContent = т(да ? 'Короче' : 'Показать целиком'); рисовать(да); });
  ещё.setAttribute('aria-expanded', 'false');
  return [у, ещё];
}
// Настройка: «сейчас → станет».
function сменаЗначения(было, стало) {
  const у = эл('div', 'hud-as-swap');
  у.append(эл('span', 'is-old', было || '—'), эл('i', '', '→'), эл('span', 'is-new', стало));
  return у;
}

/* --- Запрос --- */
const вопросик = (q, ещё = {}) => ({ q, запросы: [], куда: null, прежнее: null, тема: null, следы: null, открыто: [], отказы: [], ходы: new Set(), доп: 0, ответ: '', запись: null, каталог: null, опора: null, чьи: new Map(), ...ещё });

// Вопрос заново — с тем, что было до него; то, что после, модели не показываем.
function доЗаписи(разговор, запись) {
  const i = запись ? разговор.findIndex(з => з.id === запись.id) : -1;
  return i < 0 ? разговор : разговор.slice(0, i);
}

async function собратьЗапрос(р, в, requestId = '') {
  const ctx = таверна();
  const id = номер() ?? Ядро.последнийГотовый();
  const сколько = сколькоHUD(О.связь.вОсновных());
  const сHUD = сколько.режим !== 'нет';
  const своё = сколько.режим === 'своё';
  const проЧто = [в.q, в.тема ? в.тема.заголовок + ' ' + словами(в.тема.значение).slice(0, 200) : ''].join(' ');
  const обзор = Ядро.обзорHUD(id, проЧто, { целиком: своё });
  let прошлые = { текст: '', ходы: [], вошло: 0, всего: 0 };
  if (сHUD && обзор && сколько.n > 1) {
    // Выгруженные HUD подтягиваются из файлов — только в память.
    if (своё) { try { await О.связь.подгрузитьЧат(); } catch (_) { /* остальные на месте */ } }
    прошлые = Ядро.прошлыеHUD(обзор.id, сколько.n - 1, { скрытые: своё });
    прошлые.ходы.forEach(j => в.ходы.add(j));
  }
  const править = сHUD && !!обзор && право('assistantEditHud') !== 'deny';
  const читать = право('assistantReadOld') !== 'deny' && в.доп < ДОП_ЗАПРОСОВ;
  const настройки = право('assistantSettings') !== 'deny';
  if (править) await Ядро.узнатьСхему();
  const недостающее = править && проПропуски(в.q) ? Ядро.блокНедостающего(обзор, проЧто, { игрок: ctx.name1 || '', персонаж: ctx.name2 || '' }) : '';
  const реплики = последниеСообщения(ctx.chat, id, settings.assistantContextMessages ?? 12, settings.assistantMsgFull ? 200000 : 1500, settings.assistantSeeHidden === true);
  // Как у основной модели: ходы без целого HUD — со сводкой.
  if (сколько.режим === 'основные' && О.связь.сводки()) {
    const целые = new Set([обзор ? обзор.id : -1, ...прошлые.ходы]);
    for (const m of реплики) if (m.role === 'assistant' && !целые.has(m.index)) { const св = О.связь.сводкаХода(m.index); if (св) m.text += '\n' + св; }
  }
  // Ключи лорбуков ищем там же, где их ищет таверна: в вопросе и в сцене.
  const книги = Array.isArray(settings.assistantLorebooks) ? settings.assistantLorebooks : [];
  let записи = [];
  if (книги.length && typeof О.лорбуки === 'function') {
    try { записи = await О.лорбуки(книги, [в.q, ...реплики.map(m => m.text)].join('\n'), settings.assistantLoreAll === true); }
    catch (e) { console.warn('[TavernOS HUD] Лорбуки для ассистента не загрузились:', e); }
  }
  let справка = '';
  try { справка = await блокСправки(в.q, { прежний: доЗаписи(р.сессия.разговор, в.запись).at(-1)?.q || '' }); }
  catch (e) { console.warn('[TavernOS HUD] справка для ассистента', e); }
  // «Слишком», «убери» говорят и о сюжете: тогда настройки — только если одна из них так и называется.
  const точно = проHUD(в.q) || обоВсём(в.q) || Настройки.точноПроНастройки(в.q);
  if (настройки && !в.каталог && (точно || справка || Настройки.проНастройки(в.q))) в.каталог = await Настройки.каталог();
  let про = null;
  if (в.тема) {
    const h = О.связь.hudНомера(в.тема.at, { скрытые: true });
    про = { path: (обзор && в.тема.at === обзор.id ? '' : `#${в.тема.at}/`) + (h ? адресПути(h, в.тема.путь) : в.тема.путь.join('/')), label: в.тема.заголовок, text: словами(в.тема.значение) };
    в.ходы.add(в.тема.at);
  }
  // Пока модель думает, чат может поменяться: правки — к тем ответам, что она видела.
  const помним = (j) => { const m = (ctx.chat || [])[j]; return m ? { от: отпечаток(m, j), свайп: m.swipe_id ?? 0 } : null; };
  в.опора = обзор ? помним(обзор.id) : null;
  for (const j of обзор ? [...обзор.ходы, ...в.ходы] : []) if (помним(j)) в.чьи.set(j, помним(j));
  // Запрос за этим ответом — на весь вопрос один: свайп, пока модель думает, его не сменит.
  if (!в.запросы.length) { const п = запросЗа(id); if (п) в.запросы.push(п); }
  const запрос = в.запросы[0] || null;
  const закрытые = [...в.отказы, ...(в.следы && в.следы.length > 1 && !в.открыто.length && читать ? [`The HUD found this record in turns ${в.следы.map(j => '#' + j).join(', ')}; they are closed to you until the player opens them.`] : [])].join('\n');
  const prompt = buildAssistantPrompt({
    question: в.q, history: доЗаписи(р.сессия.разговор, в.запись).map(з => ({ q: з.q, a: з.a, cards: итогКарт(з) })), historyCount: settings.assistantHistory ?? 10, userName: ctx.name1 || window.name1 || '', charName: ctx.name2 || window.name2 || '',
    hudLines: сHUD && обзор ? обзор.строки : '', hudAt: обзор ? обзор.id : null, hudHistory: прошлые.текст, messages: реплики,
    card: settings.assistantIncludeCard !== false ? карточкаПерсонажа(ctx) : null,
    persona: settings.assistantIncludePersona !== false ? персонаИгрока(ctx) : '',
    note: settings.assistantIncludeNote !== false ? заметкиАвтора(ctx) : '',
    lore: записи, about: про, opened: в.открыто.join('\n'), refused: закрытые, previous: в.ответ,
    swipes: свайпыСейчас(), storyRequest: Запрос.блокЗапроса(запрос, { вопрос: в.q, другие: запрос ? Ядро.ответыСЗапросом(запрос.номер) : [] }),
    missing: недостающее, task: р.сессия.задача, settingsLines: в.каталог ? Настройки.дляМодели(Настройки.подходящие(в.каталог, проЧто, 18, { строго: !точно })) : '', settingsMap: в.каталог && обоВсём(в.q) ? Настройки.разделы(в.каталог) : '', guide: справка, requestId,
  });
  const сЗапросом = !!запрос && (в.запросы.some(Запрос.естьЗапрос) || (Запрос.проПричину(в.q) && Ядро.ответыСЗапросом(запрос.номер, 1).length > 0));
  const правила = правилаДействий({ править, читать, настройки, запрос: сЗапросом, дописать: !!недостающее });
  // Пример ссылок в промпте по умолчанию — на языке интерфейса.
  const systemPrompt = промптСейчас().trim() + (правила ? '\n\n' + правила : '');
  // Десяток дописанных полей в обычные 1500 токенов не влезет.
  const лимит = лимитАссистента();
  return { prompt, systemPrompt, править, читать, настройки, запрос: сЗапросом, лимит: недостающее && лимит ? Math.max(лимит, 4000) : лимит, недобор: своё ? Math.max(0, прошлые.всего - прошлые.вошло) || 0 : 0 };
}

/* --- Лист одной сессии: разговор, карточки, запрос --- */
function новыйЛист(сессия) {
  const р = { сессия, лист: эл('div', 'hud-ask-log'), выбор: null, черновик: '', тема: null, занято: false, токены: 0, карты: () => [...лист.querySelectorAll('.hud-as-card')].map(у => у.__правка).filter(Boolean) };
  const лист = р.лист;
  лист.setAttribute('aria-live', 'polite');
  const мойЧат = чат;
  let темаСледы = null;       // номера ходов, где нашлась запись из ✎
  let отмена = null;          // запрос, который сейчас идёт
  let ждётДоступа = null;     // снять карточку доступа, если игрок спросил другое
  let текущий = null;

  const жив = () => листы.get(р.сессия.id) === р && ключЧата() === мойЧат;
  const виден = () => Р === р && открыто();
  const моёВниз = () => { if (Р === р && !р.правка()) вниз(); };
  р.отменить = () => { отмена?.abort(); };
  р.перечитать = () => { р.сессия = сессияПоId(Ядро.мета(), р.сессия.id) || р.сессия; };
  р.взятьТему = (о) => {
    if (о) р.неПравить();
    р.тема = о;
    темаСледы = null;
    if (Р === р) { показатьТему(); показатьФишки(); }
    if (о) void следыТемы().finally(() => { if (виден()) вниз(); });
  };

  const реплика = (класс, html, куда = лист) => {
    const у = эл('div', класс);
    у.setAttribute('data-i18n-skip', ''); у.dir = 'auto';
    у.innerHTML = html;
    куда.append(у);
    return у;
  };

  /* Ход: вопрос, ответ и карточки к нему. id появляется вместе с записью разговора. */
  const ход = (id = '') => { const у = эл('div', 'hud-as-turn'); if (id) у.dataset.id = id; return у; };
  const записьХода = (х) => (х.dataset.id ? р.сессия.разговор.find(з => з.id === х.dataset.id) || null : null);
  const вопросХода = (х) => (х.dataset.id ? записьХода(х)?.q : х.__в?.q) || '';
  const ходПоследний = (х) => [...лист.querySelectorAll('.hud-as-turn')].at(-1) === х;

  /* Кнопки под сообщением: копировать, поправить своё, заново, ветка, удалить. */
  function кнопкиПод(х, часть) {
    const ряд = эл('div', 'hud-as-tools is-' + часть);
    const текст = () => (часть === 'q' ? вопросХода(х) : записьХода(х)?.a || '');
    const копия = значком('hud-as-tool is-copy', 'копия', 'Копировать', async (к) => {
      const вышло = await скопировать(текст());
      к.innerHTML = ЗНАЧКИ[вышло ? 'галочка' : 'закрыть'];
      к.classList.toggle('is-done', вышло);
      к.title = т(вышло ? 'Скопировано' : 'Скопировать не вышло'); к.setAttribute('aria-label', к.title);
      setTimeout(() => { к.innerHTML = ЗНАЧКИ.копия; к.classList.remove('is-done'); к.title = т('Копировать'); к.setAttribute('aria-label', к.title); }, 1600);
    });
    ряд.append(копия);
    if (часть === 'q') ряд.append(значком('hud-as-tool is-edit', 'перо', 'Изменить сообщение', () => р.править(х)));
    if (вопросХода(х)) ряд.append(значком('hud-as-tool is-again', 'заново', часть === 'q' ? 'Ответить на это заново' : 'Другой ответ', () => р.заново(х)));
    if (записьХода(х)) ряд.append(значком('hud-as-tool is-branch', 'ветка', 'Новая ветка отсюда', () => ветка(х, часть)));
    ряд.append(значком('hud-as-tool is-trash', 'корзина', 'Удалить', () => {
      if (р.занято) return;
      // Вопрос без ответа нигде не записан: его просто убрать.
      if (!записьХода(х)) { х.remove(); последнее(); показатьФишки(); вернутьФокус(); return; }
      р.выбирать(х.dataset.id + ':' + часть);
    }));
    return ряд;
  }
  // У последнего сообщения кнопки видны сразу, у прочих — под мышью или по касанию.
  function последнее() {
    лист.querySelectorAll('.hud-as-tools.is-last').forEach(у => у.classList.remove('is-last'));
    if (!р.занято) [...лист.querySelectorAll('.hud-as-tools')].filter(у => !у.hidden).at(-1)?.classList.add('is-last');
    лист.querySelectorAll('.hud-as-tool:is(.is-edit, .is-again, .is-trash)').forEach(к => { к.disabled = р.занято; });
  }
  const показатьКнопки = (у) => {
    const ряд = у ? у.parentElement.querySelector(':scope > .hud-as-tools.' + (у.classList.contains('hud-ask-q') ? 'is-q' : 'is-a')) : null;
    лист.querySelectorAll('.hud-as-tools.is-shown').forEach(x => { if (x !== ряд) x.classList.remove('is-shown'); });
    const былВнизу = W.внизу;
    ряд?.classList.toggle('is-shown');
    if (былВнизу) вниз();
  };

  /* Правка своего сообщения: пузырь становится полем. Бросили, не нажав «Отмена», —
     набранное ждёт у этого сообщения, пока лист открыт. */
  let правка = null; // { х, форма, поле }
  р.правка = () => (правка && лист.contains(правка.форма) ? правка : null);
  р.неПравить = (забыть = false) => {
    const п = р.правка();
    правка = null;
    if (!п) return;
    п.х.__недописано = забыть ? null : п.поле.value;
    п.форма.remove();
    пузырьВопроса(п.х).forEach(у => { у.hidden = false; });
    последнее();
    вернутьФокус();
  };
  const пузырьВопроса = (х) => [...х.querySelectorAll(':scope > .hud-ask-q, :scope > .hud-as-tools.is-q')];
  р.править = (х, набрано = null, фокус = true) => {
    const был = х ? вопросХода(х) : '';
    if (!был || р.занято || р.выбор || !жив()) return;
    р.неПравить();
    const форма = эл('div', 'hud-as-edit'), лунка = эл('div', 'hud-as-edit-bubble'), поле = эл('textarea', 'hud-as-edit-text'), низ = эл('div', 'hud-as-acts');
    Object.assign(поле, { rows: 1, value: набрано ?? х.__недописано ?? был });
    if (записьХода(х)) поле.maxLength = ВОПРОС_НЕ_ДЛИННЕЕ;
    поле.setAttribute('aria-label', т('Текст сообщения'));
    поле.setAttribute('data-i18n-skip', ''); поле.dir = 'auto';
    const отвечено = !!записьХода(х)?.a;
    const спросить = кнопка('hud-as-btn is-main', отвечено ? 'Сохранить и спросить' : 'Спросить', () => принять(true));
    const только = записьХода(х) ? кнопка('hud-as-btn', 'Только сохранить', () => принять(false)) : null;
    const отказ = () => { р.неПравить(true); if (мышь()) х.querySelector(':scope > .is-q > .is-edit')?.focus({ preventScroll: true }); };
    низ.append(спросить, ...(только ? [только] : []), кнопка('hud-as-btn', 'Отмена', отказ));
    лунка.append(поле);
    форма.append(лунка, низ);
    // Высоту держит CSS по этому тексту: запись в style на каждую букву в длинном чате тормозит.
    const набрали = () => {
      лунка.dataset.text = поле.value;
      спросить.disabled = !поле.value.trim();
      if (только) только.disabled = спросить.disabled;
    };
    // Выше видимого поле не растёт: под ним ещё кнопки.
    const уместить = () => {
      const h = Math.min(240, Math.max(66, W.тело.clientHeight - 130)) + 'px';
      if (форма.style.getPropertyValue('--as-edit-h') === h) return;
      форма.style.setProperty('--as-edit-h', h);
      if (поле.selectionEnd >= поле.value.length) поле.scrollTop = поле.scrollHeight;
    };
    async function принять(заново) {
      const текст = поле.value.trim();
      if (!текст || р.занято || !жив() || р.правка()?.форма !== форма) return;
      const з = записьХода(х);
      const иной = з ? !!исправитьВопрос(р.сессия, з.id, текст) : !!х.__в && х.__в.q !== текст;
      // Отменённый вопрос лежит и в поле внизу: поправили здесь — там он уже лишний.
      if (!з && х.__в) { if (Р === р && W.поле.value === х.__в.q) { W.поле.value = ''; расти(); } х.__в.q = текст; }
      if (иной) х.querySelector(':scope > .hud-ask-q').innerHTML = вАбзацы(вопросХода(х));
      // Карточка доступа под ним ещё ждёт ответа: спросит уже исправленное.
      if (текущий && текущий.куда === х) текущий.q = вопросХода(х);
      р.неПравить(true);
      if (иной && з) хранить();
      // Безымянная сессия зовётся по первому вопросу.
      if (Р === р) обновить();
      if (заново) await р.заново(х);
    }
    поле.addEventListener('input', () => { набрали(); if (виден()) кПравке(); });
    поле.addEventListener('keydown', (e) => {
      // Клавиши поля — полю, как у поля внизу: Ctrl+Enter у Таверны перегенерирует ответ.
      if (e.key !== 'Escape') e.stopPropagation();
      if (e.key !== 'Enter' || e.isComposing || e.shiftKey || !(e.ctrlKey || e.metaKey || мышь())) return;
      e.preventDefault();
      void принять(true);
    });
    const [пузырь, ряд] = пузырьВопроса(х);
    пузырь.hidden = true;
    if (ряд) { ряд.hidden = true; ряд.classList.remove('is-shown'); }
    пузырь.before(форма);
    правка = { х, форма, поле, отказ, уместить };
    набрали(); уместить();
    последнее();
    if (!фокус || !виден()) return;
    поле.focus({ preventScroll: true });
    поле.setSelectionRange(поле.value.length, поле.value.length);
    поле.scrollTop = поле.scrollHeight;
    кПравке();
  };

  /* Запись разговора — на экран, на место своего хода. */
  function наполнить(х, з) {
    х.replaceChildren();
    if (з.q) { реплика('hud-ask-q', вАбзацы(з.q), х); х.append(кнопкиПод(х, 'q')); }
    if (з.a) { реплика('hud-ask-a', разметкаОтвета(з.a), х); х.append(кнопкиПод(х, 'a')); }
    for (const к of Array.isArray(з.карты) ? з.карты : []) {
      if (к && к.тип === 'настройка' && к.н) { картаНастройки(к, х); continue; }
      if (к && к.тип === 'строка' && Array.isArray(к.строки)) { картаСтрок(к, х); continue; }
      if (!к || !к.от) continue;
      const at = найтиСообщение(таверна()?.chat, к.от);
      // Ход удалён, а правку так и не приняли: предлагать её не к чему.
      if (at < 0 && к.статус === 'ждёт') continue;
      if (at >= 0) к.at = at;
      картаПравки(к, х);
    }
  }
  // После удаления и «Вернуть»: перерисовать только то, что поменялось.
  function сверитьХоды(было) {
    р.неПравить();
    const прежде = new Map(было.map(з => [з.id, з]));
    const ходы = new Map([...лист.querySelectorAll('.hud-as-turn[data-id]')].map(х => [х.dataset.id, х]));
    let за = null;
    for (const з of р.сессия.разговор) {
      const п = прежде.get(з.id);
      let х = ходы.get(з.id);
      ходы.delete(з.id);
      if (!х) { х = ход(з.id); if (за) за.after(х); else лист.prepend(х); наполнить(х, з); } else if (!п || п.q !== з.q || п.a !== з.a) наполнить(х, з);
      за = х;
    }
    for (const х of ходы.values()) х.remove();
    // Карточка доступа, которую стёрли вместе с ответом, уже ни о чём не спрашивает.
    if (текущий && текущий.куда && !текущий.куда.querySelector('.is-доступ')) { ждётДоступа = null; текущий = null; }
    обновитьВсе(); последнее();
    if (Р === р) обновить();
  }

  /* Новая ветка: это сообщение и всё до него — в новую сессию, прежняя остаётся целой. */
  function ветка(х, часть) {
    if (!жив()) return;
    const откуда = р.сессия;
    const слово = т('Ветка разговора'), есть = new Set(сессииЧата(Ядро.мета()).map(с => с.имя));
    const корень = String(откуда.имя || имяСессии(откуда)).replace(/^[^:\d]{3,20}(?: \d+)?: /, (s) => (s.startsWith(слово) ? '' : s));
    let имя = '';
    for (let n = 1; !имя || есть.has(имя); n++) имя = `${слово}${n > 1 ? ' ' + n : ''}: ${корень}`.slice(0, 60).trim();
    const новая = веткаСессии(откуда, х.dataset.id, часть, имя);
    if (!новая) return;
    вписатьСессию(Ядро.мета(), новая, true);
    хранить();
    открытьСессию(новая);
    весть(т('Это новая ветка. Прежний разговор цел.'), 'Вернуться в него', () => открытьСессию(сессияПоId(Ядро.мета(), откуда.id) || откуда));
    if (мышь()) W.поле.focus({ preventScroll: true });
  }

  /* Удаление: отметить любые сообщения — эти, всё до или всё после. */
  const ключ = (у) => { const х = у.closest('.hud-as-turn[data-id]'); return х ? х.dataset.id + ':' + (у.classList.contains('hud-ask-q') ? 'q' : 'a') : ''; };
  const всеКлючи = () => р.сессия.разговор.flatMap(з => [...(з.q ? [з.id + ':q'] : []), ...(з.a ? [з.id + ':a'] : [])]);
  р.выбирать = (начало) => {
    if (начало && (р.занято || !жив())) return;
    if (начало) р.неПравить();
    р.выбор = начало ? { якорь: начало, отмечено: new Set([начало]) } : null;
    лист.classList.toggle('is-picking', !!р.выбор);
    for (const у of лист.querySelectorAll('.hud-as-turn > *, .hud-ask-log > :not(.hud-as-turn)')) {
      const пузырь = у.matches('.hud-ask-q, .hud-ask-a') && !!ключ(у);
      if (!пузырь) { у.inert = !!р.выбор; continue; }
      for (const [имя, знач] of [['role', 'checkbox'], ['tabindex', '0'], ['aria-checked', 'false']]) { if (р.выбор) у.setAttribute(имя, знач); else у.removeAttribute(имя); }
      у.classList.remove('is-picked');
    }
    отметки();
    if (Р === р) { обновить(); if (р.выбор) W.выбор.querySelector('.is-go')?.focus({ preventScroll: true }); else вернутьФокус(); }
  };
  function отметки() {
    if (Р === р) W.выбор.hidden = !р.выбор;
    if (!р.выбор) return;
    const { отмечено, якорь } = р.выбор;
    for (const у of лист.querySelectorAll('.hud-ask-q[role], .hud-ask-a[role]')) { const да = отмечено.has(ключ(у)); у.setAttribute('aria-checked', String(да)); у.classList.toggle('is-picked', да); }
    const все = всеКлючи(), i = все.indexOf(якорь);
    const пачка = (подпись, ключи) => {
      const да = ключи.length > 0 && ключи.every(к => отмечено.has(к));
      const к = кнопка('hud-as-btn', подпись, () => { ключи.forEach(x => (да ? отмечено.delete(x) : отмечено.add(x))); отметки(); W.выбор.querySelector('.' + к.dataset.k)?.focus({ preventScroll: true }); });
      к.disabled = !ключи.length;
      к.setAttribute('aria-pressed', String(да));
      return к;
    };
    const до = пачка('Все до', все.slice(0, Math.max(0, i))), после = пачка('Все после', все.slice(i + 1));
    до.dataset.k = 'is-before'; до.classList.add('is-before'); до.title = т('Отметить все сообщения до этого');
    после.dataset.k = 'is-after'; после.classList.add('is-after'); после.title = т('Отметить все сообщения после этого');
    const удалить = кнопка('hud-as-btn is-go', отмечено.size ? `${т('Удалить')}: ${отмечено.size}` : 'Удалить', удалитьОтмеченное);
    удалить.disabled = !отмечено.size;
    const ряд = эл('div', 'hud-as-pick-row'), низ = эл('div', 'hud-as-pick-row');
    ряд.append(эл('span', 'hud-as-pick-say', т('Отметьте, что удалить')), до, после);
    низ.append(удалить, кнопка('hud-as-btn', 'Отмена', () => р.выбирать(null)));
    W.выбор.replaceChildren(ряд, низ);
  }
  function отметить(у) {
    const к = ключ(у);
    if (!р.выбор || !к) return;
    if (!р.выбор.отмечено.delete(к)) р.выбор.отмечено.add(к);
    отметки();
  }
  function удалитьОтмеченное() {
    if (!р.выбор || р.занято || !жив()) return;
    const ключи = [...р.выбор.отмечено], снимок = убратьСообщения(р.сессия, ключи);
    р.выбирать(null);
    сверитьХоды(снимок);
    хранить();
    вернутьФокус();
    весть(`${т('Удалено сообщений')}: ${ключи.length}`, 'Вернуть', () => {
      if (!жив() || р.занято) return;
      const было = р.сессия.разговор.map(з => ({ ...з }));
      вернутьСообщения(р.сессия, снимок);
      сверитьХоды(было);
      хранить();
      вернутьФокус();
    });
  }
  лист.addEventListener('click', (e) => {
    const у = e.target.closest('.hud-ask-q, .hud-ask-a');
    if (!у || e.target.closest('button, a')) return;
    if (р.выбор) { отметить(у); return; }
    // Касание сообщения открывает его кнопки, следующее — прячет. Выделяют текст — не мешаем.
    if (W.окно.classList.contains('is-touch') && !String(window.getSelection?.() || '')) показатьКнопки(у);
  });
  лист.addEventListener('keydown', (e) => {
    if (!р.выбор || (e.key !== ' ' && e.key !== 'Enter') || !e.target.matches('.hud-ask-q, .hud-ask-a')) return;
    e.preventDefault(); e.stopPropagation();
    отметить(e.target);
  });

  /* Правка: было → стало. Запись разговора хранит карточку и её судьбу. */
  function картаПравки(к, куда) {
    const у = карточка('правка', заголовокСловами(к.заголовок), false);
    if (к.at !== (номер() ?? Ядро.номерHUD(null))) { const м = эл('small', 'hud-as-where', т(`ответ №${к.at}`)); у.firstChild.append(м); }
    у.append(...отличиеНаКарточке(к));
    if (к.почему) у.append(чужой('p', 'hud-as-why', к.почему));
    const низ = эл('div', 'hud-as-acts');
    let булавка = null;
    if (к.закрепить && к.статус === 'ждёт') {
      const л = эл('label', 'hud-as-pin');
      булавка = document.createElement('input'); булавка.type = 'checkbox';
      л.append(булавка, эл('span', '', т('📌 Закрепить, чтобы модель не переписала')));
      у.append(л);
    }
    у.append(низ);
    const нарисовать = () => {
      у.dataset.state = к.статус;
      у.querySelector('.hud-as-pin')?.toggleAttribute('hidden', к.статус !== 'ждёт');
      const з = к.журнал ? поЖурналу(к.журнал) : null;
      if (к.статус === 'ждёт') {
        низ.replaceChildren(кнопка('hud-as-btn is-main', к.вид === 'замена' && пустоБыло(к) ? 'Дописать' : { замена: 'Исправить', удалить: 'Убрать', добавить: 'Добавить' }[к.вид], () => принять()), кнопка('hud-as-btn', 'Не надо', () => { к.статус = 'отклонено'; хранить(); нарисовать(); обновитьВсе(); }));
        return;
      }
      низ.replaceChildren();
      if (к.статус === 'отклонено') { строкаИтога(у, 'Оставили как было'); return; }
      if (з && !з.откачено) {
        строкаИтога(у, к.вид === 'замена' && пустоБыло(к) ? 'Дописано' : { замена: 'Исправлено', удалить: 'Убрано', добавить: 'Добавлено' }[к.вид], 'is-ok');
        низ.before(у.querySelector('.hud-as-state'));
        низ.append(кнопка('hud-as-btn is-undo', 'Откатить', (кн) => отката(з, кн)));
      } else строкаИтога(у, з ? 'Откачено: в HUD снова как было' : 'Исправлено, но запись об этом уже стёрлась: вернуть можно через «↶»');
    };
    const принять = () => сделать(у, низ, к, () => Ядро.применить(к, { закреп: !!(булавка && булавка.checked) }), нарисовать);
    нарисовать();
    у.__правка = { у, к, принять, нарисовать };
    куда.append(у);
    return у;
  }
  // Нажали «да» на карточке: выполнить, запомнить судьбу, перерисовать.
  async function сделать(у, низ, к, действие, нарисовать) {
    if (правится || к.статус !== 'ждёт') return false;
    if (!жив()) { строкаИтога(у, 'Чат сменился — ничего не записано.', 'is-bad'); return false; }
    правится = true;
    низ.querySelectorAll('button').forEach(x => { x.disabled = true; });
    try {
      const з = await действие();
      к.статус = 'принято'; к.журнал = з ? з.id : '';
      хранить();
      return true;
    } catch (e) {
      console.warn('[TavernOS HUD] ассистент: не вышло', e);
      строкаИтога(у, String(e && e.message || e), 'is-bad');
      низ.querySelectorAll('button').forEach(x => { x.disabled = false; });
      return false;
    } finally {
      правится = false;
      if (к.статус !== 'ждёт') { у.querySelector('.hud-as-state.is-bad')?.remove(); нарисовать(); }
      обновитьЖурнал(); обновитьВсе(); вернутьФокус();
    }
  }
  // «Принять все» — у последней пачки правок HUD, пока ждут хотя бы две. Настройки — по одной.
  function обновитьВсе() {
    лист.querySelector('.hud-as-all')?.remove();
    const ждут = р.карты().filter(п => !п.у.hidden && п.к.статус === 'ждёт' && п.к.тип !== 'настройка');
    if (ждут.length < 2) return;
    const ряд = эл('div', 'hud-as-all');
    ряд.append(кнопка('hud-as-btn is-main', `Принять все: ${ждут.length}`, async (к) => { к.disabled = true; for (const п of ждут) await п.принять(); обновитьВсе(); }));
    лист.append(ряд);
  }

  /* Настройка: сейчас → станет, «Показать, где это». */
  function картаНастройки(к, куда) {
    const н = к.н;
    const у = карточка('настройка', н.подпись, false);
    if (н.раздел && н.раздел.length) у.append(эл('small', 'hud-as-path', н.раздел.join(' › ')));
    const смена = эл('div');
    у.append(смена);
    if (к.почему) у.append(чужой('p', 'hud-as-why', к.почему));
    if (к.to !== null && Настройки.толькоЧат(н)) у.append(эл('small', 'hud-as-foot', т('Поменяется только в этом чате: у него своё оформление.')));
    const низ = эл('div', 'hud-as-acts');
    у.append(низ);
    const где = () => (н.скрыто ? эл('small', 'hud-as-foot', т('Сейчас её не видно: она для другой эпохи или выключенного раздела.')) : кнопка('hud-as-btn', 'Показать, где это', () => показатьНастройку(н)));
    const нарисовать = () => {
      у.dataset.state = к.статус;
      const теперь = Настройки.сейчас(н);
      const з = к.журнал ? поЖурналу(к.журнал) : null;
      const слово = (v) => Настройки.словамиЗначение(н, v);
      низ.replaceChildren();
      if (к.to === null || теперь === null) {
        смена.replaceChildren(...(теперь && н.тип !== 'ссылка' ? [эл('p', 'hud-as-why', `${т('Сейчас')}: ${слово(теперь)}`)] : []));
        низ.append(где());
        return;
      }
      if (к.статус === 'ждёт') {
        if (теперь === к.to) { смена.replaceChildren(эл('p', 'hud-as-why', `${т('Уже так')}: ${слово(к.to)}`)); низ.append(где()); return; }
        смена.replaceChildren(сменаЗначения(слово(теперь), слово(к.to)));
        низ.append(кнопка('hud-as-btn is-main', н.тип === 'галка' ? (к.to === 'on' ? 'Включить' : 'Выключить') : 'Поменять', () => принять()), где());
        return;
      }
      if (з) смена.replaceChildren(сменаЗначения(з.было, з.стало));
      строкаИтога(у, !з ? 'Поменяно, но запись об этом уже стёрлась' : з.откачено ? 'Откачено: снова как было' : 'Поменяно', з && !з.откачено ? 'is-ok' : '');
      низ.before(у.querySelector('.hud-as-state'));
      if (з && !з.откачено) низ.append(кнопка('hud-as-btn is-undo', 'Откатить', (кн) => отката(з, кн)));
      низ.append(где());
    };
    const принять = () => сделать(у, низ, к, () => Настройки.поменять(н, к.to), нарисовать);
    нарисовать();
    у.__правка = { у, к, принять, нарисовать };
    куда.append(у);
    return у;
  }
  async function показатьНастройки(в, просьбы) {
    const кат = в.каталог || (в.каталог = await Настройки.каталог());
    if (!жив()) return;
    const карты = [], были = new Set();
    let мимо = false;
    const положить = (н, to, why) => {
      if (были.has(н.id) || карты.length >= 5) return;
      были.add(н.id);
      const { очки, пояснение, сейчас, ...запись } = н;
      карты.push({ тип: 'настройка', н: { ...запись, варианты: н.варианты.slice(0, 80) }, to, почему: why, статус: 'ждёт' });
    };
    for (const п of просьбы) {
      const id = п.id.replace(/^#/, '');
      const н = id ? кат.find(x => x.id === id) : null;
      if (н) { положить(н, Настройки.годное(н, п.to), п.why); continue; }
      // Нашлось по словам: галку предлагаем переключить, остальное — показать.
      const найдено = Настройки.подходящие(кат, п.find || id.replace(/^(?:hud|look|app)[-:]/, '').replace(/[-_]/g, ' '), 8);
      const лучшие = найдено.filter(x => x.очки >= (найдено[0]?.очки || 0) * 0.6).slice(0, 3);
      if (!лучшие.length) мимо = true;
      for (const x of лучшие) положить(x, x.тип === 'галка' ? Настройки.годное(x, п.to) ?? Настройки.кудаГалку(в.q) ?? (x.сейчас === 'on' ? 'off' : 'on') : null, п.why);
    }
    if (!карты.length) { if (мимо) в.куда.append(эл('p', 'hud-as-miss', т('Такой настройки в HUD не нашлось.'))); return; }
    if (карты.length > 1) в.куда.append(эл('p', 'hud-as-miss', т('Подходит несколько настроек — выберите свою:')));
    const запись = записьВ(в);
    if (запись) запись.карты = [...(запись.карты || []), ...карты];
    const узлы = карты.map(к => картаНастройки(к, в.куда));
    // Без спроса — только когда выбирать не из чего.
    if (право('assistantSettings') === 'allow' && карты.length === 1 && карты[0].to !== null && просьбы[0].id) await узлы[0].__правка.принять();
  }

  /* Следы: где это записано. Из записи с несколькими частями («порез… | мигрень…») — только искомая. */
  function проЭто(текст, что) {
    if (!что || !записиСМетками(текст)) return наЭкран(текст);
    const осн = основы(что);
    const части = текст.split('|').map(s => ({ s: s.trim(), n: совпало(s, осн) }));
    const лучше = Math.max(...части.map(ч => ч.n));
    return наЭкран(лучше ? части.filter(ч => ч.n === лучше).map(ч => ч.s).join(' | ') : текст);
  }
  function рядыСледов(ходы, сейчас, что = '') {
    const ряды = эл('ol', 'hud-as-trail');
    ходы.forEach((х, i) => {
      const li = эл('li');
      const кн = эл('button', 'hud-as-step-row');
      кн.type = 'button';
      кн.title = т('Показать этот ответ в чате');
      const метка = i === 0 ? 'впервые' : х.j === сейчас ? 'сейчас' : х.записи.length ? 'изменилось' : 'упомянуто';
      const верх = эл('span', 'hud-as-step-top');
      верх.append(эл('b', '', `№${х.j}`), эл('em', '', т(метка)));
      const спрятан = х.j !== сейчас && Ядро.почемуСкрыт(х.j);
      if (спрятан) верх.append(эл('small', '', т(спрятан)));
      кн.append(верх, чужой('span', 'hud-as-step-text', х.записи.length ? проЭто(х.записи[0].текст, что) : х.проза));
      кн.addEventListener('click', (e) => { e.stopPropagation(); if (узко()) спрятать(); О.связь.перейти(х.j); });
      li.append(кн);
      ряды.append(li);
    });
    return ряды;
  }
  // Из ✎: где эта запись появилась — сразу, без модели и токенов.
  async function следыТемы() {
    const текст = словами(р.тема.значение);
    if (!текст.trim()) return;
    const та = р.тема;
    const у = карточка('след', т('Откуда это'));
    const ждём = эл('p', 'hud-as-why', т('Ищу в чате…'));
    у.append(ждём);
    лист.append(у);
    const ч = таверна()?.chat || [];
    const кто = та.путь[0] === 'cs' ? String((О.связь.hudНомера(та.at, { скрытые: true })?.cs || [])[та.путь[1]]?.N || '') : '';
    let н = null;
    try { н = await Ядро.поискВЧате({ что: чтоИскать(та.значение), кто, до: Math.max(номер() ?? ч.length - 1, та.at ?? 0), стоп: () => !жив() }); } catch (e) { console.warn('[TavernOS HUD] поиск записи', e); }
    if (!жив()) return;
    const ходы = н ? н.главное : [];
    if (р.тема === та) темаСледы = ходы.map(х => х.j);
    if (ходы.length < 2) { ждём.textContent = т('Раньше этого ответа в чате такого нет.'); return; }
    ждём.remove();
    у.append(рядыСледов(ходы, та.at), эл('small', 'hud-as-foot', т('HUD нашёл это сам, без запроса к модели.')));
  }

  /* Доступ к старым ответам */
  async function картаДоступа(в, о2) {
    const номера = о2.msgs.filter(j => (таверна()?.chat || [])[j]);
    const у = карточка('доступ', т('Показать ассистенту старые ответы?'));
    if (о2.why) у.append(чужой('p', 'hud-as-why', о2.why));
    const ищу = эл('p', 'hud-as-why', т('Ищу в чате…'));
    у.append(ищу);
    в.куда.append(у); if (ходПоследний(в.куда)) моёВниз();
    let н = null;
    if (о2.find) { try { н = await Ядро.поискВЧате({ что: о2.find, кто: о2.who, до: номер(), стоп: () => !жив() }); } catch (e) { console.warn('[TavernOS HUD] поиск', e); } }
    if (!жив()) return;
    // Пока искали, игрок уже спросил другое.
    if (в !== текущий) { у.remove(); return; }
    ищу.remove();
    const ходы = н ? н.главное : [];
    if (!ходы.length && !номера.length) {
      у.querySelector('.hud-as-card-head b').textContent = т('В чате такого не нашлось');
      у.append(эл('p', 'hud-as-why', т('HUD просмотрел весь чат, и скрытые ответы тоже.')));
      if (о2.find) у.append(чужой('p', 'hud-as-why', о2.find));
      в.отказы.push(`Searched the whole chat for "${о2.find}": nothing found.`);
      return;
    }
    const только = ходы.length ? Ядро.открытьТолько(ходы) : '';
    const целиком = номера.length ? номера : [ходы[0].j];
    const всё = Ядро.открытьЦеликом(целиком);
    if (ходы.length) {
      у.append(эл('p', 'hud-as-count', `${т('Нашлось в ответах')}: ${н.всего}`), рядыСледов(ходы, номер(), о2.find));
    }
    const номераХодов = ходы.map(х => х.j);
    const показано = (какие) => ({ итог: `${т('Показано на этот вопрос')}: №${какие.join(', №')}`, после: () => какие.forEach(j => в.ходы.add(j)) });
    await спроситьДоступ(в, у, [
      ...(только ? [{ подпись: 'Только про это', текст: только, ...показано(номераХодов) }] : []),
      { подпись: `${т(целиком.length > 1 ? 'Ответы целиком' : 'Весь ответ')} №${целиком.join(', №')}`, текст: только ? только + '\n' + всё : всё, ...показано([...new Set([...номераХодов, ...целиком])]) },
    ], { показано: 'Старые ответы показаны', отклонено: 'Отклонено: старых ответов ассистент не видел', сменился: 'Вопрос сменился — старые ответы не показаны', модели: `The player did not open older turns (${о2.find || номера.join(', ')}).` });
  }
  // Кнопки доступа с ценой: до нажатия модель ничего не получает.
  async function спроситьДоступ(в, у, варианты, слова) {
    const низ = эл('div', 'hud-as-acts');
    const решить = async (вариант) => {
      ждётДоступа = null;
      низ.remove(); у.querySelector('.hud-as-foot')?.remove();
      if (!вариант) {
        у.dataset.state = 'отклонено';
        строкаИтога(у, вариант === null ? слова.сменился : слова.отклонено);
        в.отказы.push(слова.модели);
        return;
      }
      у.dataset.state = 'показано';
      у.querySelector('.hud-as-card-head b').textContent = т(слова.показано);
      у.querySelectorAll('.hud-as-trail, .hud-as-count, .hud-as-tape').forEach(x => x.remove());
      строкаИтога(у, вариант.итог, 'is-ok');
      в.открыто.push(вариант.текст);
      вариант.после?.();
      в.доп++;
      await запросить(в);
    };
    // Целый запрос дорогой: о нём спрашиваем и при «Разрешать».
    if (право('assistantReadOld') === 'allow' && !варианты[0].дорого) { await решить(варианты[0]); return; }
    const база = р.токены || 0;
    варианты.forEach((вариант, i) => {
      const к = кнопка('hud-as-btn' + (i ? '' : ' is-main'), вариант.подпись, () => решить(вариант));
      const ц = эл('small', '', токенов(база + оценкаТокенов(вариант.текст)));
      ц.title = т('Примерная цена запроса');
      к.append(' ', ц);
      низ.append(к);
    });
    низ.append(кнопка('hud-as-btn', 'Отклонить', () => решить(false)));
    у.append(низ, эл('small', 'hud-as-foot', `${т('Пока вы не разрешите, модель ничего не получит.')} ${т('Дополнительный запрос')} ${в.доп + 1}/${ДОП_ЗАПРОСОВ}.`));
    ждётДоступа = () => решить(null);
    if (ходПоследний(в.куда)) моёВниз();
  }

  /* Запрос к модели: строки-доказательства и доступ к остальному */
  const источники = (п) => Запрос.источникиТаверны(таверна(), { карточка: карточкаПерсонажа(таверна())?.text || '', персона: персонаИгрока(таверна()), заметки: заметкиАвтора(таверна()), до: п ? п.номер : null, проза: (м) => Ядро.проза(О.связь.текст(м)) });
  async function картаЗапроса(в, о2) {
    const п = в.запросы.find(x => о2.request === true || x.номер === о2.request) || запросЗа(о2.request === true ? номер() : о2.request);
    if (!Запрос.естьЗапрос(п) || (о2.request !== true && п.номер !== о2.request)) {
      в.куда.append(эл('p', 'hud-as-miss', т('Запрос к этому ответу не сохранился: HUD помнит запросы, пока открыта страница Таверны.')));
      в.отказы.push(`The request behind message #${о2.request === true ? п?.номер ?? '?' : о2.request} was not kept.`);
      return;
    }
    if (!в.запросы.includes(п)) в.запросы.push(п);
    const у = карточка('доступ', `${т('Показать ассистенту запрос к модели?')} ${т(`ответ №${Math.max((таверна()?.chat || []).indexOf(п.м), 0) || п.номер}`)}`);
    if (о2.why) у.append(чужой('p', 'hud-as-why', о2.why));
    const строки = о2.find ? Запрос.строкиПро(п, о2.find, источники(п)) : [];
    if (строки.length) у.append(эл('p', 'hud-as-count', `${т('Нашлось строк')}: ${строки.length}`), лента(строки.slice(0, 3).map(с => ({ ...с, текст: с.кратко })), false));
    else if (о2.find) у.append(эл('p', 'hud-as-why', т('По словам ничего не нашлось, но запрос можно показать целиком.')));
    в.куда.append(у);
    const итог = (что) => `${т('Показано на этот вопрос')}: ${т(что)}`;
    await спроситьДоступ(в, у, [
      ...(строки.length ? [{ подпись: 'Только про это', текст: Запрос.текстСтрок(п, строки), итог: итог('строки запроса') }] : []),
      { подпись: 'Весь запрос', дорого: true, текст: Запрос.весьЗапрос(п), итог: итог('весь запрос') },
    ], { показано: 'Запрос к модели показан', отклонено: 'Отклонено: запроса ассистент не видел', сменился: 'Вопрос сменился — запрос не показан', модели: `The player did not open the request behind message #${п.номер}.` });
  }
  // Лента телетайпа: строка слово в слово, вокруг неё — соседние слова.
  function лента(строки, выделить = true) {
    const л = эл('ul', 'hud-as-tape');
    for (const с of строки) {
      const li = эл('li');
      const текст = чужой('q', 'hud-as-tape-text', '');
      текст.append(...(выделить ? [эл('span', '', с.до || ''), эл('mark', '', с.текст), эл('span', '', с.после || '')] : [с.текст]));
      const верх = эл('small', 'hud-as-tape-from');
      верх.append(чужой('span', '', (с.вид === 'hud' ? т('Запрос за HUD') + ' · ' : '') + Запрос.откудаСловами(с.откуда)));
      li.append(верх, текст);
      if (с.почему) li.append(чужой('p', 'hud-as-why', с.почему));
      if (Array.isArray(с.причины) && с.причины.length) li.append(...причинаПодсказки(с.причины));
      л.append(li);
    }
    return л;
  }
  // Почему HUD об этом попросил: он запомнил это сам, модель ни при чём.
  function причинаПодсказки(причины) {
    const тело = эл('div', 'hud-as-cause'), внутри = эл('div');
    for (const п of причины) {
      const дл = эл('dl');
      for (const [что, знач] of Запрос.причинаСловами(п)) дл.append(эл('dt', '', т(что)), чужой('dd', '', знач));
      внутри.append(дл);
    }
    внутри.append(эл('small', '', т('Это записал сам HUD, когда собирал запрос.')));
    тело.append(внутри);
    тело.inert = true;
    const кн = кнопка('hud-as-more', 'Почему HUD об этом попросил', () => { const да = кн.getAttribute('aria-expanded') !== 'true'; кн.setAttribute('aria-expanded', String(да)); тело.classList.toggle('is-open', да); тело.inert = !да; });
    кн.setAttribute('aria-expanded', 'false');
    return [кн, тело];
  }
  function картаСтрок(к, куда) {
    const at = к.от ? найтиСообщение(таверна()?.chat, к.от) : -1;
    const у = карточка('строка', т('Было в запросе к модели'));
    if (at >= 0) у.firstChild.append(эл('small', 'hud-as-where', т(`ответ №${at}`)));
    у.append(лента(к.строки), эл('small', 'hud-as-foot', т('HUD сверил: эти слова правда ушли модели. Почему она написала именно так, можно только догадываться.')));
    куда.append(у);
    return у;
  }
  function показатьСтроки(в, цитаты) {
    let мимо = цитаты, нашлось = false;
    for (const п of в.запросы.filter(Запрос.естьЗапрос)) {
      if (!мимо.length) break;
      const осталось = [], строки = [];
      const и = источники(п);
      for (const ц of мимо) { const с = Запрос.сверитьЦитаты(п, [ц], и).строки[0]; if (!с) осталось.push(ц); else if (!строки.some(x => x.текст === с.текст)) строки.push(с); }
      мимо = осталось;
      if (!строки.length) continue;
      нашлось = true;
      const к = { тип: 'строка', от: отпечаток(п.м, п.номер), строки };
      const запись = записьВ(в);
      if (запись) запись.карты = [...(запись.карты || []), к];
      картаСтрок(к, в.куда);
    }
    if (мимо.length) в.куда.append(эл('p', 'hud-as-miss', т(нашлось ? 'Ещё одной строки, на которую сослался ассистент, в запросе нет: это его догадка.' : 'Строки, на которую сослался ассистент, в запросе нет: считайте это догадкой.')));
  }

  /* Вопрос */
  р.спросить = async (вопрос) => {
    if (!вопрос || р.занято) return;
    if (!таверна() || !жив()) { реплика('hud-ask-a is-error', escapeHtml(т('Чат не открыт — спросить не о чем.'))); return; }
    ждётДоступа?.();
    ждётДоступа = null;
    if (Р === р) весть();
    const х = ход();
    лист.append(х);
    реплика('hud-ask-q', вАбзацы(вопрос), х);
    const в = х.__в = вопросик(вопрос, { куда: х, тема: р.тема, следы: темаСледы });
    х.append(кнопкиПод(х, 'q'));
    текущий = в;
    показатьФишки();
    await запросить(в);
  };
  // Заново: новый ответ встаёт на место прежнего, всё после него остаётся. Прежний
  // ответ — на месте, пока новый не пришёл: отмена и ошибка его не теряют.
  р.заново = async (х) => {
    const q = вопросХода(х);
    if (!q || р.занято || !таверна() || !жив()) return;
    ждётДоступа?.();
    ждётДоступа = null;
    if (Р === р) весть();
    const з = записьХода(х);
    let тема = з ? з.тема || null : х.__в?.тема || null;
    // Запись из ✎, о которой спрашивали: её ход мог сдвинуться или исчезнуть.
    if (тема && тема.от) { const at = найтиСообщение(таверна()?.chat, тема.от); тема = at < 0 ? null : { ...тема, at }; }
    const прежнее = [...х.children].filter(у => !у.matches('.hud-ask-q, .hud-as-tools.is-q'));
    прежнее.forEach(у => { у.hidden = true; });
    const в = вопросик(q, { куда: х, запись: з, прежнее, тема });
    if (!з) х.__в = в;
    текущий = в;
    await запросить(в);
  };
  // Запись разговора: чат могли перечитать с диска, пока модель думала.
  const записьВ = (в) => (в.запись ? р.сессия.разговор.find(з => з.id === в.запись.id) || null : null);

  async function запросить(в) {
    const ctx = таверна();
    р.неПравить();
    р.занято = true;
    const запрос = new AbortController();
    отмена = запрос;
    if (Р === р) обновитьКнопку();
    оповестить();
    обновитьВсе(); последнее();
    const ожидание = реплика('hud-ask-a is-wait', `<span class="hud-ask-typing" aria-hidden="true"><i></i><i></i><i></i></span><span class="hud-ask-wait-text">${escapeHtml(т('Думаю…'))}</span>`, в.куда);
    if (виден()) кОтвету(ожидание);
    let секунд = 0;
    const тик = setInterval(() => {
      секунд++;
      const подпись = ожидание.querySelector('.hud-ask-wait-text');
      if (подпись) подпись.textContent = т(`Думаю… ${секунд} с`);
    }, 1000);
    // Номер запроса: по нему перехват в index.js узнаёт своё и вешает «Отменить».
    const номерЗапроса = 'as' + новыйId();
    const свои = (window.__tavernOSHudOwn ||= new Map());
    let предложения = null;
    try {
      const з = await собратьЗапрос(р, в, номерЗапроса);
      // Отменили, пока собирали лорбуки: до модели запрос не доходит.
      запрос.signal.throwIfAborted();
      р.токены = оценкаТокенов(з.prompt) + оценкаТокенов(з.systemPrompt);
      if (Р === р) W.размер.textContent = `${т('Запрос')}: ${токенов(р.токены)}`;
      if (з.недобор) в.куда.insertBefore(эл('p', 'hud-as-miss', `${т('Самые старые HUD не поместились')}: ${з.недобор}`), ожидание);
      const занята = О.связь.идётОтвет();
      свои.set(номерЗапроса, { signal: запрос.signal, токены: занята && !settings.assistantProfileId ? з.лимит : 0 });
      let таймерОжидания = 0;
      const raw = await Promise.race([
        отправить(ctx, з.systemPrompt, з.prompt, О.профили, запрос.signal, занята, з.лимит),
        new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error('модель молчит дольше ' + (ЖДЁМ_МС / 1000) + ' с')); запрос.abort(); }, ЖДЁМ_МС); }),
        new Promise((_, reject) => запрос.signal.addEventListener('abort', () => reject(new DOMException('Отменено', 'AbortError')), { once: true })),
      ]).finally(() => clearTimeout(таймерОжидания));
      const ответ = parseAssistantAnswer(raw);
      if (!ответ) throw new Error('модель вернула пустой ответ');
      // Пока ждали, открыли другой чат или удалили сессию: ответ уже не нужен.
      if (!жив()) return;
      предложения = разобратьПредложения(ответ);
      предложения.править = з.править; предложения.настроить = з.настройки;
      const текст = предложения.текст || т(предложения.правки.length ? 'Предлагаю поправить HUD:' : предложения.цитаты.length ? 'Вот что было в запросе:' : предложения.настройки.length ? 'Вот что можно поменять:' : 'Нужно заглянуть в старые ответы.');
      ожидание.className = 'hud-ask-a';
      ожидание.innerHTML = разметкаОтвета(текст);
      const снова = в.прежнее;
      if (снова) { снова.forEach(у => у.remove()); в.прежнее = null; }
      в.ответ = в.ответ ? в.ответ + '\n\n' + текст : текст;
      const запись = записьВ(в);
      if (запись) {
        запись.a = в.ответ.slice(0, ОТВЕТ_НЕ_ДЛИННЕЕ);
        if (снова) { запись.карты = []; р.сессия.когда = Date.now(); }
      } else {
        в.запись = запомнитьВопрос(Ядро.мета(), р.сессия, { q: в.q, a: в.ответ, карты: [], ...темаВЗапись(в.тема) });
        р.сессия = сессияПоId(Ядро.мета(), р.сессия.id) || р.сессия;
        if (в.запись) в.куда.dataset.id = в.запись.id;
        // Самые давние вопросы вытеснены из памяти — уходят и с экрана.
        for (const х of лист.querySelectorAll('.hud-as-turn[data-id]')) if (!записьХода(х)) х.remove();
        в.куда.querySelector('.hud-as-tools.is-q')?.replaceWith(кнопкиПод(в.куда, 'q'));
        if (Р === р) вписатьСессию(Ядро.мета(), р.сессия, true);
      }
      в.куда.querySelector('.hud-as-tools.is-a')?.remove();
      ожидание.after(кнопкиПод(в.куда, 'a'));
      if (з.запрос && предложения.цитаты.length) { try { показатьСтроки(в, предложения.цитаты); } catch (e) { console.warn('[TavernOS HUD] строки запроса', e); } }
      if (з.править && предложения.правки.length) показатьПравки(в, предложения.правки);
      if (предложения.сломано && (з.править || з.читать || з.настройки)) в.куда.append(эл('p', 'hud-as-miss', т('Ответ оборвался, и часть предложений потерялась. Спросите ещё раз.')));
      хранить();
      if (!виден()) новых++;
    } catch (e) {
      предложения = null;
      const заново = !!в.прежнее, цел = заново && !!записьХода(в.куда)?.a;
      if (заново) { в.прежнее.forEach(у => { if (цел) у.hidden = false; else у.remove(); }); в.прежнее = null; }
      // Прежний ответ вернулся на место; под ним — что пошло не так.
      const сказать = (текст) => {
        if (!цел) { ожидание.className = 'hud-ask-a is-error'; ожидание.textContent = текст; return; }
        в.куда.querySelector('.hud-as-again-miss')?.remove();
        const п = эл('p', 'hud-as-miss hud-as-again-miss', `${текст}${/[.!?…]$/.test(текст) ? '' : '.'} ${т('Прежний ответ на месте.')}`);
        в.куда.append(п);
      };
      const сСтопом = /cancelled by (?:stop|extension)/i.test(String(e && e.message || ''));
      if ((e && e.name === 'AbortError') || сСтопом) {
        сказать(т(сСтопом && !запрос.signal.aborted ? 'Остановлено вместе с ответом основной модели. Своё подключение в настройках ассистента от неё не зависит.' : 'Отменено'));
        if (цел) ожидание.remove();
        // Вопрос возвращаем в поле: его можно поправить и задать снова.
        if (!в.доп && !заново) { if (Р !== р) р.черновик = р.черновик || в.q; else if (!W.поле.value) { W.поле.value = в.q; расти(); } }
        return;
      }
      console.error('[TavernOS HUD] Вопрос ассистенту не удался:', e);
      сказать(т('Не получилось: ') + (e && e.message ? т(e.message) : e));
      if (цел) ожидание.remove();
    } finally {
      // Отменённый мог ещё не дойти до сети: пусть перехват узнает его и там.
      if (запрос.signal.aborted) setTimeout(() => свои.delete(номерЗапроса), 30000); else свои.delete(номерЗапроса);
      clearInterval(тик);
      р.занято = false; отмена = null;
      обновитьВсе(); последнее();
      if (Р === р) обновить();
      оповестить();
      if (виден()) кОтвету(ожидание.isConnected ? ожидание : в.куда);
    }
    if (!предложения || !жив()) return;
    if (предложения.настроить && предложения.настройки.length) { await показатьНастройки(в, предложения.настройки); хранить(); if (виден()) кОтвету(ожидание); }
    // Пока искали настройку, игрок спросил другое.
    if (в !== текущий || р.занято) return;
    if (предложения.открыть && право('assistantReadOld') !== 'deny' && в.доп < ДОП_ЗАПРОСОВ) await (предложения.открыть.request !== null ? картаЗапроса : картаДоступа)(в, предложения.открыть);
  }
  // Внутри окна, а не всей страницы: чат под ним не должен прокручиваться.
  function кОтвету(у) {
    const х = у.closest('.hud-as-turn');
    if (!х || ходПоследний(х)) { кПоследнему(); return; }
    // Новый ответ посреди разговора: к нему, если его не видно.
    const т0 = W.тело.getBoundingClientRect(), р0 = у.getBoundingClientRect();
    if (р0.top < т0.top + 8 || р0.bottom > т0.bottom - 8) W.тело.scrollTop += р0.top - т0.top - 8;
  }
  // О какой записи HUD спрашивали — чтобы «заново» спросило о ней же.
  function темаВЗапись(та) {
    const m = та ? (таверна()?.chat || [])[та.at] : null;
    return m && словами(та.значение).length < 3000 ? { тема: { путь: та.путь, at: та.at, заголовок: та.заголовок, значение: та.значение, от: отпечаток(m, та.at) } } : {};
  }

  function показатьПравки(в, правки) {
    // HUD мог смениться, пока модель думала: правка сверяется с тем, что сейчас, — но в
    // том же ответе и том же варианте, что она видела.
    const сейчасНомер = (х) => { const j = х ? найтиСообщение(таверна()?.chat, х.от) : -1; return j >= 0 && (таверна().chat[j].swipe_id ?? 0) === х.свайп ? j : -1; };
    const at = сейчасНомер(в.опора);
    const обзор = at >= 0 ? Ядро.обзорHUD(at) : null;
    if (!обзор || обзор.id !== at) { в.куда.append(эл('p', 'hud-as-miss', т('Пока ассистент думал, этот ответ сменился — править нечего. Спросите ещё раз.'))); return; }
    const где = new Map([...в.чьи].map(([j, х]) => [j, сейчасНомер(х)]).filter(([, k]) => k >= 0));
    в.ходы.forEach(j => { if (где.has(j)) обзор.ходы.add(где.get(j)); });
    const мимо = [], новые = [];
    for (const сырая of правки) {
      let к = null;
      const ход1 = /^#(\d+)(?=\s*\/)/.exec(сырая.path);
      if (ход1 && !где.has(Number(ход1[1]))) { мимо.push('закрыто'); continue; }
      const п = ход1 ? { ...сырая, path: '#' + где.get(Number(ход1[1])) + сырая.path.slice(ход1[0].length) } : сырая;
      try { к = Ядро.картаПравки(п, обзор); } catch (e) { console.warn('[TavernOS HUD] правка ассистента', e); к = { нельзя: 'вид' }; }
      if (к.нельзя) { мимо.push(к.нельзя); continue; }
      const { закрепить, ...прочее } = к;
      новые.push({ ...прочее, ...(закрепить ? { закрепить } : {}), статус: 'ждёт' });
    }
    const запись = записьВ(в);
    if (запись) запись.карты = [...(запись.карты || []), ...новые];
    const карты = новые.map(к => картаПравки(к, в.куда));
    if (мимо.length) в.куда.append(эл('p', 'hud-as-miss', `${т('Правок не подошло')}: ${мимо.length}. ${т('Причина')}: ${[...new Set(мимо)].map(п => т(НЕЛЬЗЯ[п] || п)).join('; ')}.`));
    обновитьВсе();
    if (право('assistantEditHud') === 'allow') (async () => { for (const у of карты) await у.__правка.принять(); })();
  }

  /* Начало: прошлый разговор сессии */
  р.начать = () => {
    for (const з of р.сессия.разговор) {
      if (!з || !з.id || !(з.q || з.a)) continue;
      const х = ход(з.id);
      лист.append(х);
      наполнить(х, з);
    }
    обновитьВсе(); последнее();
  };
  return р;
}

/* --- Само окно ----------------------------------------------------------------------- */

// Лента в одну строку: пальцем, колесом, мышью и стрелками по краям. → обновить края.
function листание(ряд, лента) {
  const края = () => {
    const запас = лента.scrollWidth - лента.clientWidth;
    ряд.classList.toggle('has-prev', запас > 2 && лента.scrollLeft > 2);
    ряд.classList.toggle('has-next', запас > 2 && лента.scrollLeft < запас - 2);
  };
  const плавно = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  for (const [класс, куда] of [['is-prev', -1], ['is-next', 1]]) ряд.querySelector('.' + класс).addEventListener('click', (e) => { e.stopPropagation(); лента.scrollBy({ left: куда * Math.max(120, лента.clientWidth * 0.75), behavior: плавно() }); });
  лента.addEventListener('scroll', края, { passive: true });
  лента.addEventListener('wheel', (e) => {
    const шаг = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY * (e.deltaMode === 1 ? 24 : 1) : 0;
    const было = лента.scrollLeft;
    if (шаг) лента.scrollLeft += шаг;
    if (лента.scrollLeft !== было) e.preventDefault();
  }, { passive: false });
  // Мышью — потянуть; отпустили после рывка — это не нажатие на подсказку.
  let тянем = null, сдвинули = false;
  лента.addEventListener('pointerdown', (e) => { сдвинули = false; if (e.pointerType === 'mouse' && e.button === 0 && лента.scrollWidth > лента.clientWidth) тянем = { x: e.clientX, от: лента.scrollLeft }; });
  лента.addEventListener('pointermove', (e) => {
    if (!тянем) return;
    if (!(e.buttons & 1)) { тянем = null; return; } // Кнопку отпустили за окном.
    const dx = e.clientX - тянем.x;
    if (!сдвинули && Math.abs(dx) < 5) return;
    if (!сдвинули) { сдвинули = true; try { лента.setPointerCapture(e.pointerId); } catch (_) { /* без захвата */ } }
    лента.scrollLeft = тянем.от - dx;
  });
  for (const конец of ['pointerup', 'pointercancel', 'lostpointercapture']) лента.addEventListener(конец, () => { тянем = null; setTimeout(() => { сдвинули = false; }, 0); });
  лента.addEventListener('click', (e) => { if (сдвинули) { e.preventDefault(); e.stopPropagation(); } сдвинули = false; }, true);
  лента.addEventListener('dragstart', (e) => e.preventDefault());
  new ResizeObserver(края).observe(лента);
  return края;
}

function создатьОкно() {
  const окно = эл('section', 'hud-modal hud-ask-modal hud-as hud-as-win');
  окно.hidden = true;
  окно.tabIndex = -1;
  окно.setAttribute('role', 'dialog');
  окно.setAttribute('aria-label', 'Ассистент');
  окно.innerHTML = `
    <header class="hud-modal-head hud-as-bar">
      <button type="button" class="hud-as-title" aria-expanded="false" title="Сессии этого чата"><span class="hud-ask-orb" aria-hidden="true"></span><span class="hud-as-names"><b>Ассистент</b><small></small></span><span class="hud-as-caret" aria-hidden="true"></span></button>
      <button type="button" class="hud-as-icon hud-as-journal-btn" aria-expanded="false" aria-label="Изменения" title="Изменения" hidden>${ЗНАЧКИ.изменения}<b></b></button>
      <button type="button" class="hud-as-icon hud-as-gear" aria-expanded="false" aria-label="Настройки ассистента" title="Настройки ассистента">${ЗНАЧКИ.шестерня}</button>
      <button type="button" class="hud-as-icon hud-as-x" aria-label="Закрыть" title="Закрыть">${ЗНАЧКИ.закрыть}</button>
    </header>
    <div class="hud-as-mid">
      <div class="hud-modal-body"></div>
      <section class="hud-as-panel" tabindex="-1" hidden></section>
    </div>
    <div class="hud-as-compose">
      <div class="hud-as-word" role="status"></div>
      <div class="hud-as-about hud-as-anchor" hidden></div>
      <div class="hud-as-about hud-as-topic" hidden></div>
      <div class="hud-as-strip" hidden><button type="button" class="hud-as-strip-b is-prev" tabindex="-1" aria-label="Листать назад" title="Листать назад">${ЗНАЧКИ.влево}</button><div class="hud-ask-chips"></div><button type="button" class="hud-as-strip-b is-next" tabindex="-1" aria-label="Листать вперёд" title="Листать вперёд">${ЗНАЧКИ.вправо}</button></div>
      <div class="hud-as-inrow"><textarea class="hud-modal-text hud-ask-input" rows="1" aria-label="Вопрос ассистенту" placeholder="Спросите о сюжете или HUD"></textarea><button type="button" class="hud-ask-send"></button></div>
      <div class="hud-as-hint"><span class="hud-ask-size"></span></div>
    </div>
    <div class="hud-as-pick" role="group" aria-label="Удаление сообщений" hidden></div>
    ${['n', 'e', 's', 'w', 'ne', 'se', 'sw', 'nw'].map(к => `<i class="hud-as-grip is-${к}" data-grip="${к}" aria-hidden="true"></i>`).join('')}`;
  document.body.appendChild(окно);
  guardTouchSwipe(окно);
  const $ = (q) => окно.querySelector(q);
  W = {
    окно, шапка: $('.hud-as-bar'), сессииК: $('.hud-as-title'), имя: $('.hud-as-names b'), подпись: $('.hud-as-names small'), журнал: $('.hud-as-journal-btn'), меню: $('.hud-as-gear'),
    тело: $('.hud-modal-body'), держатель: $('.hud-modal-body'), панель: $('.hud-as-panel'), ввод: $('.hud-as-compose'), выбор: $('.hud-as-pick'), весть: $('.hud-as-word'), опора: $('.hud-as-anchor'), тема: $('.hud-as-topic'), ряд: $('.hud-as-strip'), фишки: $('.hud-ask-chips'),
    поле: $('.hud-ask-input'), спросить: $('.hud-ask-send'), размер: $('.hud-ask-size'), откуда: null,
  };
  W.краяФишек = листание(W.ряд, W.фишки);
  $('.hud-as-x').addEventListener('click', спрятать);
  W.меню.addEventListener('click', открытьМеню);
  W.сессииК.addEventListener('click', () => { if (!W.тянули) открытьСессии(); });
  W.журнал.addEventListener('click', () => панель('изменения', W.журнал, листИзменений));

  const послать = () => {
    if (!Р) return;
    if (Р.занято) { Р.отменить(); return; }
    const вопрос = W.поле.value.trim();
    if (!вопрос) { W.поле.focus(); return; }
    закрытьПанель();
    W.поле.value = ''; расти();
    Р.спросить(вопрос);
  };
  W.спросить.addEventListener('click', послать);
  W.поле.addEventListener('input', расти);
  W.поле.addEventListener('keydown', (e) => {
    // Клавиши поля — полю: Ctrl+Enter у Таверны перегенерирует ответ.
    if (e.key !== 'Escape') e.stopPropagation();
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    // У мыши Enter отправляет, как в чате; с экранной клавиатуры — новая строка.
    if (!(e.ctrlKey || e.metaKey || мышь())) return;
    e.preventDefault();
    if (!Р || !Р.занято) послать();
  });
  // Окно не модальное: клавиши слушаем, только пока фокус в нём.
  document.addEventListener('keydown', (e) => {
    if (окно.hidden || !окно.contains(e.target)) return;
    if (e.key === 'Escape') {
      if (e.isComposing) return;
      e.preventDefault(); e.stopPropagation();
      if (панельОткрыта) { const к = { меню: W.меню, сессии: W.сессииК, изменения: W.журнал }[панельОткрыта]; закрытьПанель(); к?.focus({ preventScroll: true }); } else if (Р && Р.выбор) Р.выбирать(null); else if (Р && Р.правка()?.форма.contains(e.target)) Р.правка().отказ(); else спрятать();
      return;
    }
    // Стрелки вне полей Таверна понимает как свайп ответа под окном.
    if (/^Arrow(?:Left|Right|Up|Down)$/.test(e.key) && !ввод(e.target)) e.stopPropagation();
  }, true);
  // Нажатие мимо закрывает панели Таверны — нажатия в этом окне не «мимо».
  for (const тип of ['mousedown', 'pointerdown', 'click']) окно.addEventListener(тип, (e) => e.stopPropagation());

  W.тело.addEventListener('scroll', запомнитьПрокрутку, { passive: true });
  // Окно растянули, выросло поле ввода, закрыли настройки — последнее сообщение не уезжает.
  new ResizeObserver(() => { if (!W.тело.clientHeight) return; const п = Р && Р.правка(); if (п) п.уместить(); if (п && п.форма.contains(document.activeElement)) кПравке(); else if (W.внизу) вниз(); else if (W.уПоследнего) кПоследнему(); }).observe(W.тело);
  двигать();
  window.addEventListener('resize', разместить, { passive: true });
  window.visualViewport?.addEventListener('resize', разместить, { passive: true });
  window.visualViewport?.addEventListener('scroll', разместить, { passive: true });
}

// Поле растёт вместе с вопросом.
function расти() {
  const п = W.поле;
  п.style.height = 'auto';
  if (п.value) п.style.height = Math.min(180, п.scrollHeight + 2) + 'px'; else п.style.removeProperty('height');
}

/* --- Место, размер и прозрачность --- */
// Окно двигают за шапку и тянут за края и углы — и мышью, и пальцем. На телефоне
// вместо окна можно выбрать лист снизу: у него меняется только высота.
// Телефон, повёрнутый боком, шире 600px, но остаётся телефоном.
const узко = () => window.innerWidth <= 600 || (Math.min(window.innerWidth, window.innerHeight) <= 600 && !!window.matchMedia?.('(pointer: coarse)').matches);
const память = () => (settings.assistantWin && typeof settings.assistantWin === 'object' ? settings.assistantWin : {});
const между = (v, мин, макс) => Math.max(мин, Math.min(Math.max(мин, макс), v));
const НИЗ = { мин: 0.3, обычно: 0.7, макс: 1 };
const МЕНЬШЕ_НЕЛЬЗЯ = { w: 260, h: 240 };
// Уже этого карточкам тесно: они раскладываются как на телефоне.
const ТЕСНО = 340;

const ключМеста = () => (узко() ? 'окошко' : 'широкое');
const место = () => { const м = память()[ключМеста()]; return м && typeof м === 'object' ? м : {}; };
function запомнитьМесто(правка) { settings.assistantWin = { ...память(), ...правка }; запомнить(); }
const листом = () => узко() && память().телефон === 'лист';
const прозрачность = () => между(Math.round(Number(место().прозрачно)) || 0, 0, 100);

// Где окну можно быть: экранная клавиатура сжимает видимую часть.
function границы() {
  const в = window.visualViewport, поле = узко() ? 6 : 8;
  const верх = в ? в.offsetTop : 0, высота = в ? в.height : window.innerHeight;
  return { верх, высота, л: поле, в: верх + поле, п: window.innerWidth - поле, н: верх + высота - поле };
}
function поставить(x, y, w, h) {
  const о = W.окно;
  for (const [к, v] of [['left', x], ['top', y], ['width', w], ['height', h]]) { const s = Math.round(v) + 'px'; if (о.style[к] !== s) о.style[к] = s; }
  о.classList.toggle('is-slim', w < ТЕСНО);
}
function просветить(v) {
  W.окно.classList.toggle('is-sheer', v > 0);
  W.окно.style.setProperty('--as-solid', String(1 - v / 100));
}

function разместить() {
  if (!W || W.окно.hidden) return;
  const о = W.окно, телефон = узко(), лист = листом(), г = границы();
  о.classList.toggle('is-narrow', телефон);
  о.classList.toggle('is-sheet', лист);
  о.classList.toggle('is-touch', телефон || !мышь());
  просветить(прозрачность());
  if (лист) {
    const клавиатура = г.высота < window.innerHeight * 0.75;
    const доля = клавиатура ? 1 : между(Number(память().низ) || НИЗ.обычно, НИЗ.мин, НИЗ.макс);
    const h = Math.max(Math.min(260, г.высота), г.высота * доля);
    о.classList.toggle('is-full', доля >= 0.99);
    поставить(0, г.верх + г.высота - h, window.innerWidth, h);
    return;
  }
  о.classList.remove('is-full');
  const м = место(), ширина = г.п - г.л, высота = г.н - г.в;
  const w = между(Number(м.w) || (телефон ? window.innerWidth * 0.94 : 430), Math.min(МЕНЬШЕ_НЕЛЬЗЯ.w, ширина), ширина);
  const h = между(Number(м.h) || (телефон ? window.innerHeight * 0.62 : 660), Math.min(МЕНЬШЕ_НЕЛЬЗЯ.h, высота), высота);
  const x = Number.isFinite(м.x) ? м.x * window.innerWidth : телефон ? (window.innerWidth - w) / 2 : window.innerWidth - w - 20;
  const y = Number.isFinite(м.y) ? м.y * window.innerHeight : телефон ? window.innerHeight - h - 76 : Math.max(50, (window.innerHeight - h) / 2);
  поставить(между(x, г.л, г.п - w), между(y, г.в, г.н - h), w, h);
}
function запомнитьОкно() {
  const r = W.окно.getBoundingClientRect();
  запомнитьМесто({ [ключМеста()]: { ...место(), x: +(r.left / window.innerWidth).toFixed(4), y: +(r.top / window.innerHeight).toFixed(4), w: Math.round(r.width), h: Math.round(r.height) } });
}

/* Из меню ассистента. */
function сделатьПрозрачнее(v, сохранить) {
  const п = между(Math.round(Number(v)) || 0, 0, 100);
  просветить(п);
  if (сохранить) запомнитьМесто({ [ключМеста()]: { ...место(), прозрачно: п } });
}
function листомИлиОкном(как) { запомнитьМесто({ телефон: как === 'лист' ? 'лист' : 'окно' }); разместить(); }
function местоЗаново() {
  const п = прозрачность();
  запомнитьМесто({ [ключМеста()]: п ? { прозрачно: п } : {}, ...(листом() ? { низ: НИЗ.обычно } : {}) });
  разместить();
}

/** Тянуть за элемент: ход(dx, dy, с чего начали) на каждое движение, конец(было ли оно). */
function тянуть(за, можно, ход, конец) {
  за.addEventListener('pointerdown', (e) => {
    if ((e.button !== 0 && e.pointerType === 'mouse') || !e.isPrimary || !можно(e)) return;
    const r = W.окно.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    let поехали = false;
    const двинулись = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!поехали && Math.hypot(dx, dy) < 6) return;
      if (!поехали) { поехали = true; W.окно.classList.add('is-dragging'); try { за.setPointerCapture(e.pointerId); } catch (_) { /* отпущен */ } }
      ход(dx, dy, r);
    };
    const отпустили = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      for (const [тип, д] of [['pointermove', двинулись], ['pointerup', отпустили], ['pointercancel', отпустили]]) document.removeEventListener(тип, д, true);
      W.окно.classList.remove('is-dragging');
      if (поехали) конец();
    };
    W.тянули = false;
    // У всей страницы: быстрый рывок уводит указатель с ручки раньше первого движения.
    for (const [тип, д] of [['pointermove', двинулись], ['pointerup', отпустили], ['pointercancel', отпустили]]) document.addEventListener(тип, д, true);
  });
}

function двигать() {
  // За шапку: окно едет следом, лист меняет высоту.
  тянуть(W.шапка, (e) => !e.target.closest('.hud-as-icon'), (dx, dy, r) => {
    W.тянули = true;
    const г = границы();
    if (листом()) { const h = между(r.height - dy, 120, г.высота); поставить(0, r.bottom - h, window.innerWidth, h); } else поставить(между(r.left + dx, г.л, г.п - r.width), между(r.top + dy, г.в, г.н - r.height), r.width, r.height);
  }, () => {
    // Нажатие после перетаскивания — не «открыть сессии».
    setTimeout(() => { W.тянули = false; }, 50);
    if (!листом()) { запомнитьОкно(); return; }
    const доля = W.окно.getBoundingClientRect().height / границы().высота;
    // Утянули в самый низ — закрыли.
    if (доля < 0.22) спрятать(); else запомнитьМесто({ низ: +между(доля > 0.93 ? 1 : доля, НИЗ.мин, 1).toFixed(3) });
    разместить();
  });
  // За край или угол: размер. Противоположный край стоит на месте.
  for (const к of W.окно.querySelectorAll('[data-grip]')) {
    const куда = к.dataset.grip;
    тянуть(к, (e) => { e.preventDefault(); return !листом(); }, (dx, dy, r) => {
      const г = границы();
      let { left, top, right, bottom } = r;
      if (куда.includes('e')) right = между(right + dx, left + МЕНЬШЕ_НЕЛЬЗЯ.w, г.п);
      if (куда.includes('w')) left = Math.min(Math.max(г.л, left + dx), right - МЕНЬШЕ_НЕЛЬЗЯ.w);
      if (куда.includes('s')) bottom = между(bottom + dy, top + МЕНЬШЕ_НЕЛЬЗЯ.h, г.н);
      if (куда.includes('n')) top = Math.min(Math.max(г.в, top + dy), bottom - МЕНЬШЕ_НЕЛЬЗЯ.h);
      поставить(left, top, right - left, bottom - top);
    }, () => { запомнитьОкно(); разместить(); });
  }
}
