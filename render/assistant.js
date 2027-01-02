import { forAssistant, сбойСообщения, понятнаяОшибка } from '../hud-diagnostics.js?v=23.91.43-species.1';
import { открытьОтчёт, строкаСвязи } from '../report-window.js?v=23.91.43-species.1';
import { правилаПроверки } from '../trouble-report.js?v=23.91.43-species.1';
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

import { имяДляВкладки } from '../utils.js?v=23.91.43-species.1';
import { escapeHtml, guardTouchSwipe, генерацияТаверны, длинаОтветаТаверны, лимитИгрока } from '../utils.js?v=23.91.43-species.1';
import { settings } from '../settings.js?v=23.91.43-species.1';
import { профильГотов } from '../profile-guard.js?v=23.91.43-species.1';
import { заменитьHudБлоки } from '../hud-block.js?v=23.91.43-species.1';
import { ПРОМПТ_АССИСТЕНТА } from './assistant-prompt.js?v=23.91.43-species.1';
import { промптСейчас } from './assistant-prompt-edit.js?v=23.91.43-species.1';
import { английский, т, тМодели } from '../i18n.js?v=23.91.43-species.1';
import { оценкаТокенов, коротко } from '../token-budget.js?v=23.91.43-species.1';
import { разобратьПредложения, правилаДействий, отличие, словами, поЧеловечески, записиСМетками, чтоИскать, адресПути, норма, НЕЛЬЗЯ } from '../assistant-actions.js?v=23.91.43-species.1';
import { запомнитьВопрос, ктоДумает, найтиСообщение, новаяСессия, открытаяСессия, сессияПоId, вписатьСессию, убратьСообщения, вернутьСообщения, исправитьВопрос, веткаСессии, сессииЧата, отпечаток, новыйId, память as памятьЧата, вариантов, какойВариант, новыйВариант, открытьВариант, убратьВариант, файлыСессий, безОтвета, ответПришёл, убратьВопрос, КЛЮЧ_АССИСТЕНТА } from '../assistant-log.js?v=23.91.43-species.1';
import { основы, совпало } from '../assistant-trace.js?v=23.91.43-species.1';
import * as Ядро from '../assistant-core.js?v=23.91.43-species.1';
import * as Запас from '../assistant-keep.js?v=23.91.43-species.1';
import { снятьМесто, вернутьМесто } from './assistant-place.js?v=23.91.43-species.1';
import * as Копия from '../assistant-backup.js?v=23.91.43-species.1';
import * as Настройки from '../assistant-settings.js?v=23.91.43-species.1';
import * as Запрос from '../assistant-request.js?v=23.91.43-species.1';
import * as Лор from '../assistant-lore.js?v=23.91.43-species.1';
import { атрибуты as тонкоСловами } from '../assistant-lore-fine.js?v=23.91.43-species.1';
import * as Память from '../assistant-memory.js?v=23.91.43-species.1';
import * as Чат from '../assistant-messages.js?v=23.91.43-species.1';
import * as Файлы from '../assistant-files.js?v=23.91.43-species.1';
import * as Фото from '../assistant-photo.js?v=23.91.43-species.1';
import { следитьЗаФото, проверкаСнимка } from '../phone-image-gen.js?v=23.91.43-species.1';
import { снимокВОкне, фокусОкну, потесниться } from '../photo-window.js?v=23.91.43-species.1';
import { отправитьВопрос, написано, приклеить } from '../assistant-stream.js?v=23.91.43-species.1';
import { участникиГруппы } from '../group-cards.js?v=23.91.43-species.1';
import { проПропуски } from '../assistant-fill.js?v=23.91.43-species.1';
import { проHUD, обоВсём, блокСправки } from '../assistant-guide.js?v=23.91.43-species.1';
import { меню, сколькоHUD } from './assistant-menu.js?v=23.91.43-species.1';
import { листСессий, имяСессии, заставка, лицо } from './assistant-sessions.js?v=23.91.43-species.1';
import * as Режимы from '../assistant-modes.js?v=23.91.43-species.1';
import { картаЛорбука, картаПамяти, картаФото, картаСообщения, отличиеЛора, отличиеСообщения } from './assistant-cards.js?v=23.91.43-species.1';
import * as Код from './assistant-code.js?v=23.91.43-species.1';
import * as Вид from '../assistant-design.js?v=23.91.43-species.1';
import { рисунок, миниатюра } from './assistant-show.js?v=23.91.43-species.1';
import { конецРазметки } from './assistant-show.js?v=23.91.43-species.1';
import { эл, чужой, кнопка, значком, листание, легкоЧитать, размерТекста, цветаТемы, сколькоЖдать, ЖДАТЬ_НЕ_БОЛЬШЕ, ЗНАЧКИ, право } from './assistant-parts.js?v=23.91.43-species.1';

export { ПРОМПТ_АССИСТЕНТА };

const атрибут = (s) => String(s || '').replace(/[<>"&]/g, ' ').trim();

// В запрос всё идёт целиком: сколько давать, решает игрок в настройках, сам HUD ничего не режет.

// Реплики до карточки. Скрытые сообщения — только если игрок разрешил: их не видит и сама история.
// Служебное (справка Таверны, комментарии /comment) — не история, хоть и скрыто так же.
const служебное = (m) => m.is_system && ((m.extra && m.extra.type && m.extra.type !== 'narrator') || (!m.is_user && /^(?:SillyTavern )?System$/i.test(String(m.name || ''))));
const неВидно = (m, скрытые) => !m || (m.is_system && (!скрытые || служебное(m)));
export function последниеСообщения(chat, индекс, сколько, скрытые = false) {
  const список = Array.isArray(chat) ? chat : [];
  if (!список.length) return [];
  const i = Number.isInteger(индекс) && индекс >= 0 && индекс < список.length ? индекс : список.length - 1;
  const n = Math.max(0, Number(сколько) || 0);
  const начало = Math.max(0, i + 1 - n);
  return список.slice(начало, i + 1)
    .map((m, k) => ({ m, index: начало + k }))
    .filter(({ m }) => !неВидно(m, скрытые))
    .map(({ m, index }) => ({ index, ...(m.is_system ? { hidden: true } : {}), role: m.is_user ? 'user' : 'assistant', name: String(m.name || (m.is_user ? 'User' : '?')), text: Ядро.проза(m.mes) }))
    .filter(m => m.text);
}

// Все свайпы последнего сообщения: игрок выбирает между ними. null — выбирать не из чего.
export function свайпыПоследнего(chat, скрытые = false) {
  const index = (Array.isArray(chat) ? chat.length : 0) - 1, m = chat && chat[index];
  if (неВидно(m, скрытые) || m.is_user || !Array.isArray(m.swipes) || m.swipes.length < 2) return null;
  const now = Number.isInteger(m.swipe_id) ? m.swipe_id : 0;
  // Открытый вариант могли поправить руками: верен сам текст сообщения. «…» — вариант ещё пишется.
  const list = m.swipes.map((s, i) => ({ n: i + 1, now: i === now, text: Ядро.проза(i === now ? m.mes : s) })).filter(с => с.text && !/^(?:\.{3}|…)$/.test(с.text));
  return list.length < 2 ? null : { index, total: m.swipes.length, now: now + 1, list };
}
function блокСвайпов(с, messages) {
  const вИстории = с.list.find(x => x.now);
  // Открытый уже стоит среди сообщений — второй раз не платим.
  const выше = !!вИстории && (messages || []).some(m => m.index === с.index && m.text.startsWith(вИстории.text));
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

// Для ассистента — целиком, с примерами речи; в группе — карточки всех участников.
export function карточкиЦеликом(ctx) {
  const группа = участникиГруппы(ctx).map(у => ctx.characters[у.id]);
  const один = ctx && ctx.characters && ctx.characterId !== undefined && ctx.characterId !== null && ctx.characterId !== '' ? ctx.characters[ctx.characterId] : null;
  return (группа.length ? группа : [один]).filter(Boolean).map(c => {
    const d = c.data || c, name = c.name || d.name || '', свой = { ...ctx, name2: name || ctx.name2 };
    const text = [['Description', d.description ?? c.description], ['Personality', d.personality ?? c.personality], ['Scenario', d.scenario ?? c.scenario], ['Examples of speech', d.mes_example ?? c.mes_example], ["Character's note", (d.extensions || {}).depth_prompt?.prompt]]
      .filter(([, v]) => String(v || '').trim()).map(([к, v]) => `${к}:\n${Запрос.раскрыть(свой, v).trim()}`).join('\n\n');
    return { name, text };
  }).filter(к => к.text);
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

// Прошлые вопросы сессии. Удалённую половину (только вопрос или только ответ) не показываем и модели.
const прошлыеВопросы = (history, сколько) => (сколько > 0 ? (history || []).slice(-сколько) : [])
  .map(h => [h.q && `Q: ${h.q}`, h.a && `A: ${h.a}`, h.a && h.cards && `[${h.cards}]`].filter(Boolean).join('\n')).filter(Boolean).join('\n\n');

// Запись целиком: «сделай её постарше» — про ту, что предложена выше.
const лорСловами = (к) => `lorebook «${к.книга}», ${{ добавить: 'new entry', правка: 'changed entry', удалить: 'delete entry', книга: 'new lorebook', удалитьКнигу: 'delete the lorebook' }[к.действие]}${к.стало || к.было ? ` «${(к.стало || к.было).заголовок}»` : ''}${к.стало ? ` (keys: ${к.стало.ключи.join(', ')}${к.тонко ? ';' + тонкоСловами(к.тонко) : ''}):\n${к.стало.текст}\n` : ''}`;
// Чем кончились карточки ответа: «ту правку, что я отклонила» модель поймёт и потом.
function итогКарт(з) {
  const карты = (Array.isArray(з.карты) ? з.карты : []).filter(к => к && (к.тип === 'настройка' ? к.н : к.тип === 'лорбук' || к.тип === 'память' || к.тип === 'сообщение' || к.заголовок));
  if (!карты.length) return '';
  const судьба = (к) => (к.статус === 'отклонено' ? 'declined' : к.статус !== 'принято' ? 'not decided yet' : (к.откачено || поЖурналу(к.журнал)?.откачено) ? 'accepted, then undone' : 'accepted');
  return 'You offered: ' + карты.map(к => (к.тип === 'лорбук' ? лорСловами(к) : к.тип === 'сообщение' ? Чат.словами(к) : к.тип === 'фото' ? Фото.словами(к) : к.тип === 'память' ? `note for your memory «${к.стало || к.было}»` : к.тип === 'настройка' ? `setting «${к.н.подпись}»` : `HUD edit «${к.заголовок}» ${словами(к.было) || 'empty'} → ${к.вид === 'удалить' ? 'removed' : словами(к.стало)}`) + ': ' + судьба(к)).join('; ');
}

export function buildAssistantPrompt({ question, hudLines, hudAt, hudHistory, messages, history, historyCount = 10, userName, charName, cards, persona, note, lore, about, opened, refused, previous, cut, task, settingsLines, settingsMap, guide, storyRequest, missing, swipes, memory, loreNames, files, photos, requestId }) {
  const блоки = [];
  блоки.push(`<story_roles>\nThe player's character ({{user}}): ${userName || 'the user'}. The main character ({{char}}): ${charName || 'the character'}.\n</story_roles>`);
  if (memory) блоки.push(memory);
  if (hudLines) блоки.push(`<hud_lines at_message="${hudAt}">\nThe HUD as the player sees it, one record per line: path «label»: value. In paths: cs — people, us — the player's character, sc — scene, me — memory, wd — world, cm and phn — phone.\n${hudLines}\n</hud_lines>`);
  if (hudHistory) блоки.push(`<hud_history>\nComplete HUDs of earlier turns, oldest first. The oldest is whole; each next one lists only what changed since the one before it, everything else stayed word for word the same.\n${hudHistory}\n</hud_history>`);
  for (const к of cards || []) блоки.push(`<character_card name="${атрибут(к.name)}">\n${к.text}\n</character_card>`);
  if (persona) блоки.push(`<user_persona name="${атрибут(userName)}">\n${persona}\n</user_persona>`);
  if (note) блоки.push(`<authors_note>\n${note}\n</authors_note>`);
  for (const книга of lore || []) if (книга.entries.length) блоки.push(`<lorebook name="${атрибут(книга.name)}"${книга.часть ? ' part="yes"' : ''}>\n${книга.entries.map((e, i) => (typeof e === 'string' ? `Entry ${i + 1}:\n${e}` : Лор.записьДляМодели(e))).join('\n\n')}\n</lorebook>`);
  if (loreNames && loreNames.length) блоки.push(`<lorebook_names>\nOther lorebooks the player has, closed to you:\n${loreNames.map(атрибут).join('\n')}\n</lorebook_names>`);
  блоки.push(messages && messages.length
    ? `<recent_story>\n${messages.some(m => m.hidden) ? 'Messages with hidden="yes" are hidden from the storytelling model: it does not remember them, you do.\n' : ''}${messages.map(m => `<msg index="${m.index ?? '?'}" role="${m.role || 'assistant'}" name="${атрибут(m.name)}"${m.hidden ? ' hidden="yes"' : ''}>\n${m.text}\n</msg>`).join('\n')}\n</recent_story>`
    : '<recent_story>not available</recent_story>');
  if (swipes) блоки.push(блокСвайпов(swipes, messages));
  if (missing) блоки.push(missing);
  if (storyRequest) блоки.push(storyRequest);
  if (opened) блоки.push(`<opened_turns>\nThe player let you see this for this question:\n${opened}${/part="excerpt"/.test(opened) ? '\nA turn with part="excerpt" holds only the lines that matched, not the whole turn. If you need the rest, ask for those turns whole with "msgs" instead of guessing what they said.' : ''}\n</opened_turns>`);
  if (refused) блоки.push(`<closed_turns>\n${refused}\n</closed_turns>`);
  if (about) блоки.push(`<about path="${атрибут(about.path)}" label="${атрибут(about.label)}">\nThe question is about this HUD record:\n${about.text}\n</about>`);
  if (photos) блоки.push(photos);
  if (guide) блоки.push(guide);
  if (settingsLines || settingsMap) блоки.push(`<hud_settings>\n${settingsMap ? `All sections of the HUD settings:\n${settingsMap}\n` : ''}${settingsLines ? `Settings of the HUD that may fit the question (not all of them): id «name» (where it is): value now; possible values.\n${settingsLines}\n` : ''}</hud_settings>`);
  if (task) блоки.push(`<session_task>\nWhat the player wants from you in this conversation. About form and focus it outweighs your general rules:\n${task}\n</session_task>`);
  const прошлое = прошлыеВопросы(history, historyCount);
  if (прошлое) блоки.push(`<earlier_questions>\nYour conversation with the player so far, oldest first. The question below continues it and may refer to it.\n${прошлое}\n</earlier_questions>`);
  if (files) блоки.push(files);
  блоки.push(`<question${requestId ? ` id="${requestId}"` : ''}>\n${String(question || '').trim()}\n</question>`);
  if (previous) блоки.push(`<your_answer_so_far>\n${previous}\n</your_answer_so_far>\nThe player has seen it. Continue from there with what was opened to you; do not repeat it.`);
  if (cut) блоки.push(`<your_answer_so_far>\n${cut}\n</your_answer_so_far>\nYour answer stopped there and the player asked you to go on. Continue it from the very place it ends: no greeting, no repeating, no summary of what is already said. If it broke off in the middle of a word or a sentence, begin with that last word. If the thought was finished, add what is still worth saying.`);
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

// Ответ с простой разметкой: абзацы, списки, жирный, курсив и код (assistant-code.js).
// Строка сначала экранируется целиком — разметка ставится только поверх безопасной.
const строчная = (сырая) => {
  const { текст, вернуть } = Код.вынестиКод(сырая);
  return вернуть(escapeHtml(текст).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>'));
};
export function разметкаОтвета(текст) {
  let html = '', список = '';
  const конец = () => { if (список) html += `</${список}>`; список = ''; };
  const строки = Код.расклеить(текст);
  for (let i = 0; i < строки.length; i++) {
    const строка = строки[i], рамка = Код.рамка(строка);
    if (рамка) {
      const до = Код.конецРамки(строки, i), внутри = строки.slice(i + 1, до);
      конец();
      const одна = !строки.slice(0, i).join('').trim() && !строки.slice(до + 1).join('').trim();
      if (Код.обёртка(внутри, рамка.язык, одна)) { if (до < строки.length) строки[до] = ''; continue; }
      if (до < строки.length || Код.незакрытая(внутри, рамка)) { html += Код.распечатка(внутри, рамка.язык, рамка.подпись); i = до; }
      else if (рамка.подпись) html += `<p>${строчная(рамка.язык + ' ' + рамка.подпись)}</p>`;
      continue;
    }
    // Оформление без рамки — всё равно код: с кнопками «Копировать» и «Показать».
    const до = конецРазметки(строки, i, Код.рамка);
    if (до > i) { конец(); html += Код.распечатка(строки.slice(i, до), 'html'); i = до - 1; continue; }
    const пункт = строка.match(/^\s*(?:[-*•]|(\d{1,3})[.)])\s+(.*)$/);
    if (пункт) {
      const тег = пункт[1] ? 'ol' : 'ul';
      if (список !== тег) { конец(); html += пункт[1] && Number(пункт[1]) !== 1 ? `<ol start="${Number(пункт[1])}">` : `<${тег}>`; список = тег; }
      html += `<li>${строчная(пункт[2])}</li>`;
      continue;
    }
    конец();
    // Черта — разметка, а не текст.
    if (!строка.trim() || /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(строка)) continue;
    const глава = строка.match(/^\s*#{1,6}\s+(.*)$/);
    html += глава ? `<p><b>${строчная(глава[1].replace(/\*\*/g, ''))}</b></p>` : `<p>${строчная(строка)}</p>`;
  }
  конец();
  return html;
}

const вАбзацы = (s) => escapeHtml(s).replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');

// Запрос: выбранный профиль подключения или текущая модель чата.
// Лимит ответа ассистента: настройка и поле 📏 в окне — ровно число игрока.
// 0 — длина ответа из настроек Таверны, ни разу не задан — 1500.
export const лимитАссистента = (v = settings.assistantMaxTokens) => лимитИгрока(v, 1500);
const неДождались = (мин) => `модель не ответила за ${Math.round(мин * 10) / 10} мин.` + (мин < ЖДАТЬ_НЕ_БОЛЬШЕ ? ' Ждать дольше: настройки ассистента → «Модель» → «Ждать ответа».' : '');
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
// Сколько ходов открывать целиком за раз: в длинных RP ход — десятки тысяч знаков.
const ЦЕЛЫХ_ХОДОВ = 10;
// Таверна пишет память чата через секунду; закрыли чат раньше — запись отменяется.
const ЗАПИСЬ_МС = 2500;
const СТРАНИЦА = новыйId() + Math.random().toString(36).slice(2, 8);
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
ктоДумает((id) => !!листы.get(id)?.занято);
const вдали = new Map();    // чат → листы, которые ждут ответа, пока открыт другой чат
const отложено = new Map(); // чат → память, которую не успели записать до ухода из него
let нескинуто = null;       // память, которая ещё не дошла до файла: { чат, п }
const слушатели = new Set();

const таверна = () => { try { return О.связь.контекст(); } catch (_) { return null; } };
const открыто = () => !!W && !W.окно.hidden;
/** Какой чат открыт. Одно и то же, пока чат тот же, даже если Таверна перечитала его с диска. */
const ключЧата = () => Копия.ключ(таверна());
// Проверка HUD всегда о своём сообщении, даже открытая заново.
const опораПроверки = (сессия) => (сессия?.проверка === true && таверна()?.chat?.[найтиСообщение(таверна()?.chat, сессия.проСообщение)]) || null;
const номер = () => { const i = опора ? (таверна()?.chat || []).indexOf(опора) : -1; return i >= 0 ? i : null; };
// Чат закрывают или перечитывают с диска: сообщений сейчас нет. Бывает и просто новый чат, где их ещё нет.
let пустойЧат = '';
const грузится = () => { const ч = таверна()?.chat; if (ч?.length) { пустойЧат = ''; return false; } return !пустойЧат || ключЧата() !== пустойЧат; };
const сверитьПустой = () => { пустойЧат = !таверна()?.chat?.length && Object.keys(Ядро.мета() || {}).length ? ключЧата() : ''; };
// Пока Таверна пишет ответ, её чат не сохраняем: в файл ушёл бы недописанный. Пока грузит — тем более: ушёл бы пустой.
function хранить() {
  const мета = Ядро.мета();
  if (ключЧата() === чат && мета?.[КЛЮЧ_АССИСТЕНТА] && Object.keys(мета).length > 1) {
    нескинуто = { чат, п: мета[КЛЮЧ_АССИСТЕНТА] };
    Копия.запомнить(чат, мета[КЛЮЧ_АССИСТЕНТА]);
  }
  if (О.связь.идётОтвет() || грузится() || ключЧата() !== чат) { долг = true; return; }
  долг = false;
  Ядро.сохранитьПамять();
  const это = нескинуто;
  if (это) setTimeout(() => { if (нескинуто === это && ключЧата() === это.чат && !грузится() && Ядро.мета()?.[КЛЮЧ_АССИСТЕНТА] === это.п) нескинуто = null; }, ЗАПИСЬ_МС);
}
const запомнить = () => { try { О.сохранить?.(); } catch (e) { console.warn('[TavernOS HUD] ассистент: настройки', e); } };
const поЖурналу = (id) => Ядро.поЖурналу(id) || Настройки.журнал().find(з => з.id === id) || null;

/** Плавающей кнопке: открыто ли окно, думает ли ассистент, сколько ответов ждёт. */
export const состояние = () => ({ открыто: открыто() && !накрыт(), думает: [...листы.values()].some(р => р.занято), новых });
export function следить(f) { слушатели.add(f); return () => слушатели.delete(f); }
const оповестить = () => слушатели.forEach(f => { try { f(состояние()); } catch (_) { /* кнопка — не повод */ } });

function подключить(опции) {
  О = опции;
  Ядро.подключить(О.связь);
  Настройки.подключить({ видЧата: О.связь.видЧата, применитьВид: О.связь.применитьВид, обновитьПанель: О.связь.обновитьПанель, разметкаВида: О.связь.разметкаВида, сохранить: запомнить, мета: Ядро.мета, сохранитьПамять: хранить });
  Файлы.подключить({ заголовки: () => О.заголовки() });
  Память.подключить({ мета: Ядро.мета, сохранитьПамять: хранить, сохранить: запомнить });
  Чат.подключить({ связь: О.связь, мета: Ядро.мета, сохранитьПамять: хранить });
  Лор.подключить({ контекст: таверна, заголовки: () => О.заголовки(), книги: () => О.книги(), книга: (имя) => О.книга(имя), мета: Ядро.мета, сохранитьПамять: хранить, выложить: Файлы.выложитьJSON, стереть: Файлы.стереть });
  if (W) return;
  создатьОкно();
  следитьЗаОкнами();
  // Ход генерации — на карточках этого снимка, в какой бы сессии они ни лежали.
  следитьЗаФото((метка, ход) => {
    for (const р of листы.values()) for (const п of р.карты()) if (п.к.тип === 'фото' && п.к.метка === метка) п.ход(ход);
    if (!ход.идёт && Р?.тема?.фото === метка) setTimeout(() => { if (Р?.тема?.фото === метка) { Р.тема.картинка = Фото.картинкаСнимка(метка); показатьТему(); показатьФишки(); } }, 600);
  });
  const ctx = таверна();
  const es = ctx?.eventSource, et = ctx?.event_types || ctx?.eventTypes || {};
  const на = (имя, f) => { try { if (et[имя]) es.on(et[имя], f); } catch (_) { /* старая Таверна */ } };
  сверитьПустой();
  на('CHAT_CHANGED', () => { сверитьПустой(); приСменеЧата(); });
  for (const имя of ['MESSAGE_SENT', 'MESSAGE_RECEIVED']) на(имя, () => { пустойЧат = ''; });
  for (const имя of ['CHAT_DELETED', 'GROUP_CHAT_DELETED']) на(имя, чатУдалён);
  на('CHAT_RENAMED', чатПереименован);
  window.addEventListener('pagehide', () => { запомнитьЧерновик(); запомнитьЧтение(); });
  // Телефон выгружает вкладку молча: место запоминаем, как только она ушла с экрана.
  document.addEventListener('visibilitychange', () => { if (document.hidden) запомнитьЧтение(); });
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
  const карточка = м && mesId !== Ядро.номерHUD(null) ? м : null;
  опора = м ? карточка : опораПроверки(Р?.сессия);
  let кТеме = false;
  if (Р && о && Array.isArray(о.путь)) { Р.взятьТему(о); кТеме = true; }
  if (Р && о && о.фото) { const снимок = Фото.тема(о.фото); if (снимок) { Р.взятьТему(снимок); кТеме = true; } }
  показать(кТеме);
  // Проверка HUD при открытии вернулась к своему сообщению, а нажали ❓ у другой карточки.
  if (м && опора !== карточка) { опора = карточка; показатьТему(); }
}
/** «Что-то не так?»: сколько токенов уйдёт на проверку этого сообщения. → { сообщение, правила } */
export async function оценитьПроверку({ mesId, вопрос = '', ...опции }) {
  подключить(опции);
  сверитьЧат();
  const была = опора;
  опора = таверна()?.chat?.[mesId] || null;
  // Номер сообщения собратьЗапрос читает сразу, до первого ожидания.
  const сбор = собратьЗапрос({ сессия: { ...новаяСессия(), проверка: true } }, вопросик(вопрос));
  опора = была;
  const з = await сбор, всего = оценкаТокенов(з.prompt) + оценкаТокенов(з.systemPrompt);
  return { сообщение: з.своё, правила: Math.max(0, всего - з.своё) };
}
/** «Что-то не так?»: спросить об одном сообщении в новом разговоре. */
export async function проверитьСообщение({ mesId, вопрос, ...опции }) {
  подключить(опции);
  сверитьЧат();
  if (!Р) { показать(); return; }
  закрытьПанель();
  опора = таверна()?.chat?.[mesId] || null;
  открытьСессию({ ...новаяСессия({ имя: т('Проверка HUD') }), проверка: true, проСообщение: опора ? отпечаток(опора, mesId) : null });
  показать();
  await Р.спросить(вопрос);
}
// Окно закрыли, не дождавшись, а плавающей кнопки может и не быть: зовём уведомлением.
function позватьКОтвету(сессия) {
  О.сказать?.('success', т('Ассистент ответил'), т('Нажмите, чтобы прочитать.'), { действие: () => { if (Р?.сессия.id !== сессия.id) { const с = сессияПоId(Ядро.мета(), сессия.id); if (!с) return; открытьСессию(с); } показать(); } });
}
/** Плавающая кнопка: открыть или закрыть. */
export function переключитьАссистента(опции) {
  подключить(опции);
  // Открыт, но его накрыло окно HUD: сначала поднять, а не прятать.
  if (открыто() && !накрыт()) { спрятать(); return; }
  сверитьЧат();
  опора = опораПроверки(Р?.сессия);
  // Открыли поверх окна картинки — значит, о ней и спросят.
  let кТеме = false;
  const снимок = Р && снимокВОкне();
  if (снимок && Р.тема?.фото !== снимок) { const та = Фото.тема(снимок); if (та) { Р.взятьТему(та); кТеме = true; } }
  показать(кТеме);
}

/** Ассистента выключили в настройках. */
export function закрыть() { if (W) { for (const р of [...вдали.values()].flat()) р.бросить(); вдали.clear(); for (const р of листы.values()) р.отменить(); спрятать(); } }

// Окна HUD, которые лежат выше ассистента. Выше тот, кого открыли последним.
const ЧУЖИЕ = '.hud-modal-overlay, .hud-be-overlay';
const чужоеОкно = () => [...document.body.children].some(у => у.matches(ЧУЖИЕ));
const накрыт = () => чужоеОкно() && !W.окно.classList.contains('is-over');
// Окно HUD открыли при открытом ассистенте. Есть место сбоку — стоят рядом, и ассистент остаётся под рукой.
// Нет (телефон) — новое окно сверху, а поднять ассистента можно плавающей кнопкой: она снова видна.
function следитьЗаОкнами() {
  new MutationObserver((записи) => {
    if (!открыто()) return;
    const наше = (у) => у.nodeType === 1 && у.matches(ЧУЖИЕ);
    const новое = записи.some(з => [...з.addedNodes].some(у => наше(у) && у.isConnected));
    if (!новое && !записи.some(з => [...з.removedNodes].some(наше))) return;
    const рядом = потеснить();
    if (новое) W.окно.classList.toggle('is-over', рядом); else if (!чужоеОкно()) W.окно.classList.remove('is-over');
    оповестить();
  }).observe(document.body, { childList: true });
}
// Открыли заново — разговор стоит там, где остановились читать. Спросили о новом
// (✎, картинка) — внизу, у поля; пришёл новый ответ — у его начала.
function показать(кТеме = false) {
  const было = открыто();
  W.окно.classList.toggle('is-over', !!чужоеОкно());
  // Сначала место и размер, потом показ: иначе страница раскладывается дважды.
  разместить(true);
  W.окно.hidden = false;
  потеснить();
  новых = 0;
  // Шапку чата могли стереть, пока он открыт (OVERWRITE).
  if (!было) void Копия.сверить().catch(() => {});
  if (!было) W.откуда = document.activeElement;
  // Черновик вписан, пока окно было спрятано: высоту поля тогда не измерить.
  if (!было && W.поле.value) расти();
  обновить();
  const кМесту = () => { if (кТеме) вниз(); else if (!было && !гдеОстановились()) { if (Р && Р.тема) вниз(); else кПоследнему(); } };
  кМесту();
  // На телефоне клавиатура закрыла бы пол-окна: поле в фокусе только у мыши.
  setTimeout(() => { кМесту(); if (мышь() && Р) (Р.правка()?.поле || W.поле).focus({ preventScroll: true }); }, 30);
  оповестить();
}
// Запрос не отменяем: ответ придёт и в закрытое окно.
function спрятать() {
  if (!открыто()) return;
  const внутри = W.окно.contains(document.activeElement);
  запомнитьЧтение();
  невыбирать();
  W.окно.hidden = true;
  закрытьПанель();
  потеснить();
  if (внутри) { if (W.откуда?.isConnected && W.откуда !== document.body) W.откуда.focus?.({ preventScroll: true }); else фокусОкну(); }
  оповестить();
}

/* --- Чат и сессии --- */
// Таверна отменяет отложенную запись, когда чат закрывают или перечитывают.
const неУспелиЗаписать = () => (нескинуто && нескинуто.чат === чат ? нескинуто.п : null);
function вернутьПамять(п) {
  if (!п || !Ядро.мета()) return;
  Ядро.мета()[КЛЮЧ_АССИСТЕНТА] = п;
  хранить();
}
function сверитьЧат() {
  const к = ключЧата();
  if (к === чат && (Р || !к)) return;
  // Чат ещё читается с диска: его памяти пока нет. Прочтётся — придёт CHAT_CHANGED.
  if (к && грузится() && !Object.keys(Ядро.мета() || {}).length) return;
  запомнитьЧтение();
  невыбирать();
  if (Р) Р.черновик = W.поле.value;
  запомнитьЧерновик();
  // Кто ждёт ответа — дождётся в сторонке; что не успело записаться — допишем, когда вернутся.
  const ждут = [...листы.values()].filter(р => р.занято || р.вложения.length);
  if (ждут.length) вдали.set(чат, ждут);
  const неЗаписано = неУспелиЗаписать();
  if (неЗаписано) отложено.set(чат, неЗаписано);
  нескинуто = null; долг = false;
  листы.clear();
  чат = к; опора = null; Р = null; новых = 0;
  W.поле.value = '';
  const прежняя = отложено.get(к), вернулись = вдали.get(к) || [];
  отложено.delete(к); вдали.delete(к);
  вернутьПамять(прежняя);
  for (const р of вернулись) { р.перечитать(); листы.set(р.сессия.id, р); }
  // Недописанное было в новом разговоре — он и открывается.
  const недописан = !!Запас.черновик(к) && Запас.где(к) === '';
  открытьСессию(к ? (!недописан && (открытаяСессия(Ядро.мета()) || вернулись[0]?.сессия)) || новаяСессия() : null);
  for (const р of вернулись) р.вернулся();
  if (к) void разобратьПочту();
  setTimeout(() => { if (чат === к && ключЧата() === к) прибратьФайлы(); }, 4000);
}
// Не сразу: сначала ответ должен записаться в файл чата.
const убратьПисьмо = (id) => setTimeout(() => Запас.убрать(id), ЗАПИСЬ_МС * 2);
// Ответы, что пришли, пока этот чат был закрыт, а страницу успели обновить.
async function разобратьПочту() {
  const к = чат;
  for (const п of Запас.письма(к)) {
    if (чат !== к || ключЧата() !== к) return;
    // Письмо этой страницы: его лист сам дождётся.
    if (п.страница === СТРАНИЦА) continue;
    const мета = Ядро.мета();
    let с = сессияПоId(мета, п.сессия.id);
    if (!с && п.вид === 'новый') с = вписатьСессию(мета, { ...новаяСессия(), ...п.сессия, разговор: [] }, false);
    if (!с) { Запас.убрать(п.id); continue; }
    let р = листы.get(с.id);
    if (!р) { р = новыйЛист(с); листы.set(с.id, р); р.начать(); }
    try { if (await р.доставить(п)) убратьПисьмо(п.id); } catch (e) { console.warn('[TavernOS HUD] ответ ассистента из другого чата', e); }
  }
}
function чатУдалён(имя) {
  const его = (к) => !!имя && String(к).endsWith('|' + String(имя).replace(/\.jsonl$/, ''));
  if (его(чат)) for (const р of листы.values()) if (р.занято) р.бросить();
  for (const [к, список] of [...вдали]) if (его(к)) { список.forEach(р => р.бросить()); вдали.delete(к); }
  for (const к of [...отложено.keys()]) if (его(к)) отложено.delete(к);
  Запас.забытьЧат(String(имя || '').replace(/\.jsonl$/, ''));
}
// Чат переименовали: всё, что его ждёт, — под новым именем.
function чатПереименован({ oldFileName, newFileName } = {}) {
  const хвост = (s) => '|' + String(s || '').replace(/\.jsonl$/, ''), из = хвост(oldFileName), в = хвост(newFileName);
  if (из === '|' || в === '|') return;
  const новый = (к) => к.slice(0, -из.length) + в;
  Запас.переехать(из, в);
  if (Р && чат.endsWith(в) && !W.поле.value) { W.поле.value = Запас.черновик(чат, сессияЧерновика(Р.сессия)); расти(); }
  for (const [к, п] of [...отложено]) if (к.endsWith(из)) { отложено.delete(к); if (новый(к) === чат) вернутьПамять(п); else отложено.set(новый(к), п); }
  for (const [к, список] of [...вдали]) {
    if (!к.endsWith(из)) continue;
    вдали.delete(к);
    список.forEach(р => р.переехать(новый(к)));
    if (новый(к) !== чат) { вдали.set(новый(к), список); continue; }
    for (const р of список) { р.перечитать(); листы.set(р.сессия.id, р); if (Р?.сессия.id === р.сессия.id) открытьСессию(р.сессия); р.вернулся(); }
  }
}
// Недописанный вопрос переживает и уход в другой чат, и перезагрузку страницы.
const сессияЧерновика = (с) => (с.разговор.length || с.имя || с.задача || с.умения?.length ? с.id : '');
let черновикПозже = 0;
function запомнитьЧерновик() {
  clearTimeout(черновикПозже);
  if (W && Р && чат) Запас.положитьЧерновик(чат, сессияЧерновика(Р.сессия), W.поле.value);
}
function приСменеЧата() {
  закрытьПанель();
  if (ключЧата() !== чат || !Р) { сверитьЧат(); оповестить(); return; }
  // Тот же чат, перечитанный с диска: память теперь другой объект.
  опора = null;
  вернутьПамять(неУспелиЗаписать());
  for (const [id, р] of [...листы]) { if (р.занято) { р.перечитать(); р.вернулся(); } else листы.delete(id); }
  const нынешняя = Р.сессия, вложения = Р.вложения, правка = Р.правка(), пишут = !!правка && правка.форма.contains(document.activeElement);
  открытьСессию(сессияПоId(Ядро.мета(), нынешняя.id) || нынешняя, { тихо: true });
  if (вложения.length && !Р.вложения.length) { Р.вложения = вложения; показатьВложения(); }
  // Недописанная правка своего сообщения — туда же, где была.
  if (правка && правка.х.dataset.id && !Р.правка()) Р.править(Р.лист.querySelector(`.hud-as-turn[data-id="${правка.х.dataset.id}"]`), правка.поле.value, пишут);
}
/** Сессии вернулись из запасной копии (assistant-backup.js): показать их. */
export function сессииВернулись(номера) {
  if (!W || !Р || ключЧата() !== чат) return;
  for (const id of номера) { const р = листы.get(id); if (р?.занято) р.перечитать(); else if (р && р !== Р) листы.delete(id); }
  if (панельОткрыта === 'сессии') { закрытьПанель(); открытьСессии(); }
  if (Р.занято || Р.правка() || Р.вложения.length) return;
  const пусто = !сессияЧерновика(Р.сессия) && !W.поле.value;
  if (пусто) { Р = null; открытьСессию(открытаяСессия(Ядро.мета()) || новаяСессия()); }
  else if (номера.includes(Р.сессия.id)) { листы.delete(Р.сессия.id); открытьСессию(сессияПоId(Ядро.мета(), Р.сессия.id) || Р.сессия, { тихо: true }); }
}
function открытьСессию(сессия, { тихо = false } = {}) {
  запомнитьЧтение();
  if (Р && !тихо) { Р.черновик = W.поле.value; запомнитьЧерновик(); }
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
  опора = опораПроверки(р.сессия) || опора;
  // Открытой сессию делаем, только если она уже в памяти: пустая не хранится.
  if (сессияПоId(Ядро.мета(), сессия.id) && открытаяСессия(Ядро.мета())?.id !== сессия.id) { вписатьСессию(Ядро.мета(), сессия, true); хранить(); }
  W.держатель.replaceChildren(заставка(сессия, вписать), р.лист);
  if (!тихо) { W.поле.value = р.черновик; расти(); }
  Запас.открыта(чат, сессияЧерновика(сессия));
  прибратьВытесненные();
  обновить();
  if (!гдеОстановились()) кПоследнему();
}

// Вопрос с заставки — в поле: спросить или дописать, решает игрок.
function вписать(текст) { W.поле.value = текст; расти(); W.поле.focus(); }
/** Шапка, поле, подсказки — под открытую сессию. */
function обновить() {
  if (!W) return;
  const имя = Р ? имяСессии(Р.сессия) : '';
  W.имя.textContent = имя || т('Ассистент');
  W.имя.toggleAttribute('data-i18n-skip', !!имя);
  const режим = Р ? Режимы.режимСессии(Р.сессия) : 'talk';
  const умеет = Р && режим === 'build' ? Режимы.умения(Р.сессия).map(к => т(Режимы.умение(к).имя)).join(' · ') : '', какой = т(Режимы.режим(режим).имя);
  W.подпись.textContent = умеет || (режим === 'talk' || имя === какой ? т(имя ? 'Ассистент' : 'отвечает только вам') : какой);
  W.окно.dataset.mode = режим;
  if (W.лицо.dataset.mode !== режим) { const новое = лицо(режим); W.лицо.replaceWith(новое); W.лицо = новое; }
  W.окно.classList.toggle('is-easy', легкоЧитать());
  W.окно.classList.toggle('is-plain', цветаТемы());
  W.окно.dataset.size = размерТекста();
  W.сессииК.disabled = W.меню.disabled = !Р;
  W.поле.disabled = W.скрепка.disabled = !Р;
  W.ввод.hidden = !Р || !!Р.выбор;
  обновитьКнопку();
  показатьТему();
  показатьФишки();
  показатьВложения();
  обновитьЖурнал();
  W.размер.textContent = Р && Р.токены ? `${т('Запрос')}: ${токенов(Р.токены)}` : '';
}
// Дать экрану нарисоваться. В спрятанной вкладке кадров нет — тогда по часам.
const кадр = () => new Promise(готово => { const t = setTimeout(готово, 150); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); готово(); }, 0)); });
// С какой минуты на экране виден «стоп»: нажатие раньше — второе «отправить», а не отмена.
let стопВиден = 0;
const СТОП_НЕ_СРАЗУ = 500;
function обновитьКнопку() {
  const занят = !!Р && Р.занято;
  if (занят && !W.спросить.classList.contains('is-stop')) { стопВиден = Infinity; void кадр().then(() => { стопВиден = performance.now(); }); }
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
  const у = Р && [...Р.лист.querySelectorAll('.hud-ask-q, .hud-ask-a')].filter(x => !x.hidden).at(-1);
  // Разговор ещё пуст — заставка с начала.
  W.тело.scrollTop = у || (Р && Р.лист.children.length) ? W.тело.scrollHeight : 0;
  const выше = у ? у.getBoundingClientRect().top - W.тело.getBoundingClientRect().top - 8 : 0;
  if (выше < 0) W.тело.scrollTop += выше;
  W.конец = W.тело.scrollTop;
  запомнитьПрокрутку();
}
/* Место чтения: снимаем, пока окно на экране, — спрятанное ничего не помнит. */
function запомнитьЧтение() {
  if (!W || !Р || !чат || W.окно.hidden || Р.лист.parentElement !== W.держатель) return;
  const м = снятьМесто(W.тело, Р.лист);
  if (м) Запас.положитьМесто(чат, Р.сессия.id, м);
}
function гдеОстановились() {
  if (!W || !Р || W.окно.hidden || Р.правка()) return false;
  const м = Запас.место(чат, Р.сессия.id);
  if (!м) return false;
  кПоследнему();
  if (!вернутьМесто(W.тело, Р.лист, м)) return false;
  запомнитьПрокрутку();
  return true;
}
// Где стоит разговор: у последнего сообщения, в самом низу или игрок отмотал сам.
function запомнитьПрокрутку() {
  const т0 = W.тело;
  if (!т0.clientHeight) return;
  W.внизу = т0.scrollTop + т0.clientHeight >= т0.scrollHeight - 12 && !!Р?.лист.children.length;
  W.уПоследнего = W.внизу || Math.abs(т0.scrollTop - (W.конец ?? -99)) < 12;
}

/* Весть над полем: «Удалено… Вернуть», «Новая ветка… Назад». Без слов — убрать. */
function весть(текст = '', подпись = '', действие = null) {
  if (!W) return;
  W.весть.replaceChildren(...(текст ? [эл('span', '', текст), ...(действие ? [кнопка('hud-as-link', подпись, () => { весть(); действие(); })] : []),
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
  const свои = Р ? быстрые() : [];
  const пусто = !!Р && !Р.лист.querySelector('.hud-ask-q, .hud-ask-a');
  const вопросы = !Р ? [] : Р.тема?.фото ? (проверкаСнимка(Р.тема.фото) ? [['Проверь этот промпт'], ['Исправь промпт: ']]
    : Р.тема.картинка ? [['Исправь на картинке: '], ['Предложи другой ракурс и свет'], ['Напиши новый промпт']] : [['Предложи ракурс, свет и настроение'], ['Напиши готовый промпт'], ['Проверь, кто и во что одет'], ['Хочу, чтобы на снимке ']])
    : Р.тема ? [['Откуда это взялось?'], ['Это неверно, исправь: '], ['Убери это из HUD'], ['Как это отключить?']]
    : пусто ? вопросыПоИменам((() => { try { const n = Ядро.номерHUD(номер()); return n >= 0 ? О.связь.hudНомера(n, { скрытые: true }) : null; } catch (_) { return null; } })()).slice(0, 4) : [];
  if (пусто && !(Р && Р.тема) && Запрос.естьЗапрос(запросЗа(номер()))) вопросы.splice(0, вопросы.length, ['Почему ответ вышел таким?'], ...вопросы.slice(0, 3));
  if (пусто && !(Р && Р.тема) && право('assistantEditHud') !== 'deny' && естьПропуски()) вопросы.splice(0, вопросы.length, ['Допиши в HUD то, что пропущено'], ...вопросы.slice(0, 3));
  if (пусто && !(Р && Р.тема) && право('assistantLore') !== 'deny') вопросы.splice(0, вопросы.length, ...вопросы.slice(0, 4), ['Придумай НПС и запиши в лорбук: ']);
  if (пусто && !(Р && Р.тема) && свайпыСейчас()) вопросы.splice(0, вопросы.length, ['Какой свайп лучше?'], ...вопросы.slice(0, 3));
  W.фишки.replaceChildren(...свои.map(своя), ...вопросы.map(([q, сИменем]) => {
    const текст = сИменем || т(q.trim());
    const к = кнопка('hud-ask-chip', '', () => { W.поле.value = текст + (q.endsWith(' ') ? ' ' : ''); расти(); W.поле.focus(); });
    к.textContent = текст;
    к.setAttribute('data-i18n-skip', '');
    return к;
  }), ...(Р && (свои.length || пусто) ? [значком('hud-ask-chip is-add', 'плюс', 'Своя кнопка вопроса', () => открытьМеню('кнопки'))] : []));
  W.ряд.hidden = !W.фишки.children.length;
  W.фишки.scrollLeft = 0;
  W.краяФишек();
}
/* Свои кнопки быстрых вопросов: сразу спросить или вписать в поле. */
const быстрые = () => (Array.isArray(settings.assistantQuick) ? settings.assistantQuick : []).filter(к => к && String(к.текст || '').trim());
function своя(б) {
  const текст = Запрос.раскрыть(таверна(), String(б.текст).trim());
  const к = кнопка('hud-ask-chip is-own', '', () => {
    if (!Р) return;
    if (б.сразу && !Р.занято) { закрытьПанель(); void Р.спросить(текст); return; }
    W.поле.value = W.поле.value.trim() ? W.поле.value.trimEnd() + '\n' + текст : текст + ' ';
    расти(); W.поле.focus();
  });
  к.textContent = String(б.имя || '').trim() || (текст.length > 34 ? текст.slice(0, 34).trim() + '…' : текст);
  к.title = текст;
  к.setAttribute('data-i18n-skip', '');
  return к;
}

/* --- Картинки и файлы ---------------------------------------------------------------- */

const этоОбразец = (ф) => Number.isInteger(ф?.образец);
/** Плашка файла: картинка или лист с именем. */
function плашка(ф, адрес) {
  if (ф.вид !== 'картинка') {
    const у = эл('span', 'hud-as-doc'), слова = эл('span', 'hud-as-doc-name'), ико = эл('span', 'hud-as-doc-ico');
    ико.innerHTML = ЗНАЧКИ[этоОбразец(ф) ? 'образец' : 'файл'];
    слова.append(чужой('b', '', ф.имя), этоОбразец(ф) ? эл('small', '', т('сделать похоже')) : чужой('small', '', Файлы.размерСловами(ф)));
    у.append(ико, слова);
    return [у];
  }
  const к = эл('img');
  к.alt = ф.имя; к.decoding = 'async'; к.draggable = false;
  к.addEventListener('error', () => к.replaceWith(эл('span', 'hud-as-gone', т('Файла больше нет'))), { once: true });
  к.src = адрес;
  return [к];
}
/** Вложения вопроса в его пузыре: нажать — рассмотреть. */
function вложенияВПузыре(файлы) {
  const у = эл('div', 'hud-as-files');
  for (const ф of файлы) {
    if (!ф || !ф.url) continue;
    const к = кнопка('hud-as-file is-' + (ф.вид === 'картинка' ? 'pic' : 'doc'), '', () => { void рассмотреть(ф); });
    к.append(...плашка(ф, ф.url));
    к.title = ф.имя; к.setAttribute('aria-label', `${т('Открыть')}: ${ф.имя}`);
    у.append(к);
  }
  return у;
}
async function рассмотреть(ф) {
  const д = эл('dialog', 'hud-as hud-as-view'), верх = эл('header'), тело = эл('div', 'hud-as-view-in');
  const x = значком('hud-as-icon', 'закрыть', 'Закрыть', () => д.close());
  верх.append(чужой('b', '', ф.имя), чужой('small', '', Файлы.размерСловами(ф)), x);
  д.append(верх, тело);
  document.body.append(д);
  д.addEventListener('close', () => д.remove());
  // Нажатие мимо — закрыть; Таверне ни клавиши, ни нажатия отсюда не нужны.
  д.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === д || e.target === тело) д.close(); });
  for (const тип of ['mousedown', 'pointerdown', 'keydown']) д.addEventListener(тип, (e) => e.stopPropagation());
  д.showModal();
  const данные = await Файлы.прочитать(ф);
  if (!д.isConnected) return;
  if (данные === null) тело.append(эл('p', 'hud-as-empty', т('Файла больше нет')));
  else if (ф.вид === 'картинка') { const к = эл('img'); к.alt = ф.имя; к.src = данные; тело.append(к); }
  else if (этоОбразец(ф)) {
    const код = эл('details', 'hud-as-view-code');
    код.append(эл('summary', '', т('Код')), чужой('pre', '', данные));
    рисунок(тело, данные); тело.append(код);
  }
  else тело.append(чужой('pre', '', данные));
}

/** Полоска над полем: что уйдёт вместе с вопросом. */
function показатьВложения() {
  const список = Р ? Р.вложения : [];
  W.вложения.hidden = !список.length && !(Р && Р.читает);
  W.вложения.replaceChildren(...список.map(ч => {
    const у = эл('span', 'hud-as-draft is-' + (ч.вид === 'картинка' ? 'pic' : 'doc'));
    const x = значком('hud-as-draft-x', 'закрыть', 'Убрать', () => { if (этоОбразец(ч)) Р.безОбразца = true; Р.вложения = Р.вложения.filter(q => q !== ч); показатьВложения(); W.поле.focus({ preventScroll: true }); });
    x.setAttribute('aria-label', `${т('Убрать')}: ${ч.имя}`);
    у.append(...плашка(ч, ч.данные), x);
    у.title = ч.имя;
    return у;
  }), ...(Р && Р.читает ? [эл('span', 'hud-as-draft is-read', т('Читаю файл…'))] : []));
}
/* Образец: оформление из чата, на которое похоже надо сделать. Ассистент видит его код целиком. */
function взятьОбразец(р, о, сам = false) {
  р.вложения = [...р.вложения.filter(ч => !этоОбразец(ч)), { ...Файлы.образец(о), ...(сам ? { сам: true } : {}) }];
  if (Р === р) показатьВложения();
}
/** «Сделай блок как в прошлом сообщении» — образец прикладывается сам, и это видно до отправки. */
function самОбразец(р) {
  if (!р) return;
  const q = W.поле.value, есть = р.вложения.find(этоОбразец);
  // «Похоже на эту картинку», «такой же, но синий» — про своё вложение и про только что нарисованное, а не про чат.
  const спросили = [...р.лист.querySelectorAll('.hud-ask-q')].at(-1);
  const другое = () => р.вложения.some(ч => !этоОбразец(ч)) || (!!спросили && [...р.лист.querySelectorAll('.hud-as-print-show, .hud-as-look')].some(у => спросили.compareDocumentPosition(у) & Node.DOCUMENT_POSITION_FOLLOWING));
  const просят = Вид.проОбразец(q) && (Вид.проЧат(q) || !другое());
  // Поле пустое — начали заново: прежнее «убрать» больше не в счёт.
  if (!q.trim()) р.безОбразца = false;
  if (есть && !(есть.сам && (!просят || (Вид.номерОбразца(q) ?? есть.образец) !== есть.образец))) return;
  if (есть) { р.вложения = р.вложения.filter(ч => ч !== есть); if (Р === р) показатьВложения(); }
  if (!просят || р.безОбразца) return;
  const n = Вид.номерОбразца(q), лента = таверна()?.chat;
  const о = Вид.найтиОбразцы(лента, { сколько: 1, ...(n === null ? {} : { от: n }) }).образцы[0];
  if (о && (n === null || о.номер === n)) взятьОбразец(р, о, true);
}
/* Скрепка: маленькое меню над полем, как у волшебной палочки Таверны. */
const менюСкрепки = () => W?.ввод.querySelector('.hud-as-add');
function закрытьСкрепку(фокус = false) {
  const у = W && менюСкрепки();
  if (!у) return;
  document.removeEventListener('pointerdown', мимоСкрепки, true);
  W.скрепка.setAttribute('aria-expanded', 'false');
  if (фокус) W.скрепка.focus({ preventScroll: true });
  у.remove();
}
const мимоСкрепки = (e) => { if (!e.target.closest?.('.hud-as-add, .hud-as-clip')) закрытьСкрепку(); };
function открытьСкрепку(e) {
  if (менюСкрепки()) { закрытьСкрепку(true); return; }
  закрытьПанель();
  const у = эл('div', 'hud-as-add'), есть = !!Вид.найтиОбразцы(таверна()?.chat, { сколько: 1 }).образцы.length;
  у.setAttribute('role', 'menu'); у.setAttribute('aria-label', т('Что приложить')); у.tabIndex = -1;
  const пункт = (вид, имя, пояснение, действие, можно = true) => {
    const к = кнопка('hud-as-add-item is-' + вид, '', () => { if (!можно) return; закрытьСкрепку(true); действие(); });
    к.innerHTML = вид === 'file' ? ЗНАЧКИ.файл : ЗНАЧКИ.образец;
    const слова = эл('span', 'hud-as-add-words');
    слова.append(эл('b', '', т(имя)), эл('small', '', т(пояснение)));
    к.append(слова);
    к.setAttribute('role', 'menuitem'); к.tabIndex = -1;
    if (!можно) к.setAttribute('aria-disabled', 'true');
    return к;
  };
  у.append(
    пункт('file', 'Картинка или файл', 'С этого устройства', () => W.файл.click()),
    пункт('look', 'Образец из чата', есть ? 'Сделать похожий блок' : 'В этом чате красивых блоков пока нет', () => { панель('образец', W.скрепка, листОбразцов); W.панель.setAttribute('aria-label', т('Какой блок взять за образец?')); W.панель.focus({ preventScroll: true }); }, есть));
  // Стрелки сюда приносит обработчик окна: дальше него они не идут.
  у.__стрелка = (e) => {
    const п = [...у.children], i = п.indexOf(e.target.closest('.hud-as-add-item')), шаг = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!шаг) return;
    e.preventDefault();
    // Меню открыли пальцем или мышью — ни один пункт ещё не выбран: вниз — первый, вверх — последний.
    п[i < 0 ? (шаг > 0 ? 0 : п.length - 1) : (i + шаг + п.length) % п.length].focus({ preventScroll: true });
  };
  // Tab закрывает меню и идёт дальше от скрепки: само меню последнее в окне, за ним — край страницы.
  у.addEventListener('keydown', (e) => { if (e.key === 'Tab') закрытьСкрепку(true); });
  // Фокус ушёл иначе — меню тоже не нужно. Safari по касанию кнопки переводит фокус
  // на само окно: это не уход, иначе повторное касание скрепки открывало бы меню заново.
  у.addEventListener('focusout', (e) => { if (e.relatedTarget && e.relatedTarget !== W.скрепка && e.relatedTarget !== W.окно && !у.contains(e.relatedTarget)) закрытьСкрепку(); });
  W.скрепка.parentElement.append(у);
  W.скрепка.setAttribute('aria-expanded', 'true');
  document.addEventListener('pointerdown', мимоСкрепки, true);
  // С клавиатуры — сразу на первый пункт. Пальцем и мышью — на само меню: рамка на пункте
  // выглядела бы так, будто он уже выбран.
  (e?.detail ? у : у.firstElementChild).focus({ preventScroll: true });
}
/** Окошко с блоками чата: какой взять за образец. */
function листОбразцов() {
  const у = эл('div', 'hud-as-looks'), верх = эл('div', 'hud-as-looks-head');
  верх.append(значком('hud-as-icon', 'влево', 'Назад', () => { закрытьПанель(); W.скрепка.focus({ preventScroll: true }); }), эл('h4', '', т('Какой блок взять за образец?')));
  const сетка = эл('div', 'hud-as-looks-grid'), знаем = new Set(), лента = таверна()?.chat;
  const порция = (от) => Вид.найтиОбразцы(лента, { от, знаем });
  const карточка = (о) => {
    const выбран = !!Р?.вложения.some(ч => ч.образец === о.номер && ч.данные === о.код);
    const к = кнопка('hud-as-look-card', '', () => {
      if (!Р) return;
      // Поле видно только без листа — иначе ему не измерить высоту.
      закрытьПанель();
      if (выбран) { Р.безОбразца = true; Р.вложения = Р.вложения.filter(ч => !этоОбразец(ч)); показатьВложения(); }
      else {
        взятьОбразец(Р, о);
        if (!W.поле.value.trim()) { W.поле.value = т('Сделай такое же оформление:') + ' '; расти(); }
      }
      W.поле.focus({ preventScroll: true });
    });
    const подпись = эл('span', 'hud-as-look-name');
    подпись.append(чужой('b', '', '№' + о.номер), ' ', чужой('span', '', о.кто));
    к.append(миниатюра(о.код), подпись);
    к.setAttribute('aria-pressed', String(выбран));
    к.setAttribute('aria-label', `${т('Взять образцом оформление из сообщения')} №${о.номер}${о.кто ? ', ' + о.кто : ''}`);
    return к;
  };
  let след = порция(Infinity);
  const ещё = кнопка('hud-as-btn hud-as-looks-more', 'Показать ещё', () => { const n = сетка.children.length; дальше(); сетка.children[n]?.focus({ preventScroll: true }); });
  // Следующая порция ищется заранее: кнопка есть, только пока есть что показать.
  const дальше = () => { сетка.append(...след.образцы.map(карточка)); след = порция(след.дальше); ещё.hidden = !след.образцы.length; };
  дальше();
  // Пока меню было открыто, сообщение с блоком могли удалить.
  у.append(верх, эл('small', 'hud-as-note', т(сетка.children.length ? 'Выберите блок — ассистент увидит, как он сделан, и нарисует похожий.' : 'В этом чате красивых блоков пока нет')), сетка, ещё);
  return у;
}
async function принятьФайлы(список) {
  const р = Р, файлы = [...(список || [])];
  if (!р || !файлы.length) return;
  закрытьПанель(); весть();
  const беды = [];
  for (const ф of файлы) {
    if (р.вложения.length >= Файлы.ФАЙЛОВ_НЕ_БОЛЬШЕ) { беды.push(`${т('Файлов к одному вопросу — не больше')} ${Файлы.ФАЙЛОВ_НЕ_БОЛЬШЕ}.`); break; }
    р.читает++;
    if (Р === р) показатьВложения();
    try { р.вложения.push(await Файлы.взять(ф)); } catch (e) { console.warn('[TavernOS HUD] файл ассистенту', e); беды.push(String(e && e.message || e)); }
    р.читает--;
    if (Р === р) показатьВложения();
  }
  if (Р !== р) return;
  if (беды.length) весть(беды.map(б => б.replace(/[.\s]*$/, '.')).join(' '));
  if (мышь()) W.поле.focus({ preventScroll: true });
}
/* Файлы лежат в файлах Таверны. Чьи они, помнит чат: сессию удалили — уходят и они.
   Ветка чата уносит с собой список, но не право стирать: файлы у неё общие с исходным. */
function учестьФайлы(файлы) {
  const п = памятьЧата(Ядро.мета(), true);
  if (п) п.файлы = [...(Array.isArray(п.файлы) ? п.файлы : []), ...файлы.map(ф => ({ url: ф.url, чат }))];
}
function прибратьФайлы() {
  const п = Р ? памятьЧата(Ядро.мета()) : null;
  if (!п || !Array.isArray(п.файлы) || !п.файлы.length) return;
  const нужны = файлыСессий(Ядро.мета());
  for (const р of листы.values()) for (const url of р.файлыНаЭкране()) нужны.add(url);
  const лишние = п.файлы.filter(ф => ф && ф.чат === чат && !нужны.has(ф.url));
  if (!лишние.length) return;
  п.файлы = п.файлы.filter(ф => ф && !лишние.includes(ф));
  for (const ф of лишние) void Файлы.стереть(ф.url);
  хранить();
}

/* Новая сессия вытеснила самую давнюю (настройка «Сколько разговоров хранить»): за ней — её лист, черновик и файлы. */
function прибратьВытесненные() {
  const п = памятьЧата(Ядро.мета()), стёрты = Array.isArray(п?.удалены) ? п.удалены : [];
  if (!стёрты.length) return;
  for (const [id, р] of листы) if (р !== Р && !р.занято && стёрты.includes(id)) { р.бросить(); листы.delete(id); }
  Запас.забытьЧерновики(чат, стёрты);
  прибратьФайлы();
}

function полоска(узел, подпись, текст, название, снять) {
  узел.hidden = !текст;
  if (!текст) return;
  const x = кнопка('hud-as-about-x', '✕', снять);
  x.title = т(название); x.setAttribute('aria-label', x.title);
  узел.replaceChildren(эл('span', 'hud-as-about-label', т(подпись)), чужой('b', '', текст), x);
}
async function приложитьСнимок(путь, кн) {
  кн.disabled = true;
  try {
    const r = await fetch(путь);
    if (!r.ok) throw new Error(String(r.status));
    const б = await r.blob();
    await принятьФайлы([new File([б], 'photo.' + (/png|webp|gif/.exec(б.type)?.[0] || 'jpg'), { type: б.type || 'image/jpeg' })]);
  } catch (e) { console.warn('[TavernOS HUD] картинка ассистенту', e); весть(т('Картинку не удалось прочитать.')); }
  кн.disabled = false;
}
function показатьТему() {
  const n = номер();
  полоска(W.опора, 'Смотрит на ответ', n === null ? '' : `№${n}`, 'Смотреть на последний ответ', () => { опора = null; показатьТему(); показатьФишки(); W.поле.focus(); });
  полоска(W.тема, 'О чём', Р && Р.тема ? заголовокСловами(Р.тема.заголовок) : '', 'Спросить о другом', () => { Р.взятьТему(null); W.поле.focus(); });
  // Нарисованное модель видит, только если игрок приложил картинку сам.
  const снимок = (Р && Р.тема?.фото && Р.тема.картинка) || '';
  W.тема.classList.toggle('is-shot', !!(Р && Р.тема?.фото));
  if (снимок) {
    const к = кнопка('hud-as-about-go', '', () => void приложитьСнимок(снимок, к));
    к.innerHTML = ЗНАЧКИ.скрепка;
    к.append(эл('span', '', т('Показать картинку')));
    к.title = т('Приложить картинку к вопросу: модель должна уметь смотреть картинки');
    W.тема.lastChild.before(к);
  }
}

/* --- Панели: настройки, сессии, изменения --- */
function закрытьПанель() {
  закрытьСкрепку();
  if (!панельОткрыта || !W) return;
  панельОткрыта = '';
  W.панель.hidden = true;
  W.панель.replaceChildren();
  W.тело.inert = false;
  for (const к of [W.меню, W.сессииК, W.журнал, W.скрепка]) к.setAttribute('aria-expanded', 'false');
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
// У Chat Completion свой размер контекста: maxContext — ползунок других подключений.
const контекстМодели = (ctx) => Number(ctx?.mainApi === 'openai' ? ctx.chatCompletionSettings?.openai_max_context : ctx?.maxContext) || 0;
const открытьМеню = (вкладка = '') => панель('меню', W.меню, () => меню({
  вкладка, кто: () => Память.ктоСейчас(таверна()), фишки: показатьФишки,
  разговоров: () => ({ сессий: сессииЧата(Ядро.мета()).length, вопросов: Р ? Р.сессия.разговор.length : 0 }),
  сохранить: запомнить, профили: () => (typeof О.профили === 'function' ? О.профили() : []), книги: () => О.книги(), включены: () => Лор.включённыеКниги(),
  карточки: () => { for (const р of листы.values()) for (const п of р.карты()) if (п.к.тип === 'лорбук') п.нарисовать(); },
  вОсновных: () => О.связь.вОсновных(), сводки: () => О.связь.сводки(), кнопка: () => О.кнопка?.(),
  посчитать: async () => {
    const з = await собратьЗапрос(Р, вопросик(''));
    return { токены: оценкаТокенов(з.prompt) + оценкаТокенов(з.systemPrompt) + з.картинки.length * Файлы.ТОКЕНОВ_НА_КАРТИНКУ, предел: settings.assistantProfileId ? 0 : контекстМодели(таверна()) };
  },
  показать: (id) => показатьНастройку({ где: 'панель', id }),
  окно: { вид: обновить, узко, листом, прозрачность, сделатьПрозрачнее, листомИлиОкном, местоЗаново },
  забыть: () => {
    if (!Р || Р.занято) return;
    Р.сессия.разговор.length = 0;
    хранить();
    листы.delete(Р.сессия.id);
    закрытьПанель();
    открытьСессию(Р.сессия);
    прибратьФайлы();
  },
}));
const открытьСессии = () => панель('сессии', W.сессииК, () => листСессий({
  мета: Ядро.мета, хранить, открытая: () => Р && Р.сессия.id, занята: (id) => !!листы.get(id)?.занято,
  открыть: (с) => { закрытьПанель(); опора = null; открытьСессию(с); if (мышь()) W.поле.focus(); },
  переименовали: () => { if (Р) { const с = сессияПоId(Ядро.мета(), Р.сессия.id); if (с) Р.сессия = с; W.держатель.querySelector('.hud-as-hero')?.replaceWith(заставка(Р.сессия, вписать)); } обновить(); },
  удалили: (id) => {
    листы.get(id)?.бросить();
    листы.delete(id);
    Запас.положитьЧерновик(чат, id, '');
    if (Р && Р.сессия.id === id) { Р = null; W.поле.value = ''; открытьСессию(открытаяСессия(Ядро.мета()) || новаяСессия()); }
    прибратьФайлы();
  },
  удалилиВсе: () => {
    for (const р of листы.values()) р.бросить();
    листы.clear();
    Р = null; новых = 0; W.поле.value = '';
    закрытьПанель();
    открытьСессию(новаяСессия());
    прибратьФайлы();
    весть(т('Все сессии этого чата удалены.'));
    оповестить();
  },
  кНайденному: (с, id, часть) => { закрытьПанель(); if (!Р || Р.сессия.id !== с.id) открытьСессию(с); Р?.показатьМесто(id, часть); },
}));

/** Где эта настройка: раскрыть её на экране. На телефоне окно уступает место. */
function показатьНастройку(н) {
  if (узко()) спрятать();
  Promise.resolve(О.связь.показатьНастройку(н)).catch(e => console.warn('[TavernOS HUD] показать настройку', e));
}

/** Сообщение чата, на которое сослался ответ. */
// Окно на телефоне прячем только после того, как переход удался: иначе игрок теряет и ответ, и сообщение.
async function кСообщению(j) {
  let вышло = false;
  if (таверна()?.chat?.[j]) {
    try { вышло = (await О.связь.перейти(j)) !== false; } catch (e) { console.warn('[TavernOS HUD] переход к сообщению', e); }
  }
  if (!вышло) {
    О.сказать?.('warning', т('Сообщение не найдено'), т('Сообщения #{n} в чате нет: его могли удалить, и номера сдвинулись.').replace('{n}', j));
    return false;
  }
  if (узко()) спрятать();
  return true;
}
/** Список настроек; их названия нужны и тумблерам в ответах. */
const списокНастроек = async () => Код.знать(await Настройки.каталог());
// Старый ответ показали раньше, чем стали известны названия настроек.
let узнаём = null;
function уточнитьНастройки(где) {
  if (!где.querySelector('.hud-as-code[data-set]')) return;
  (узнаём ||= списокНастроек().finally(() => { узнаём = null; })).then(() => Код.уточнить(W?.тело || где)).catch(e => console.warn('[TavernOS HUD] названия настроек', e));
}
/** Настройку назвали в ответе словами: есть такая — показать её. */
async function настройкаПоИмени(имя) {
  const ровно = (s) => норма(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const путь = String(имя).split(/[›→>]/).map(ровно).filter(Boolean);
  const надо = путь.pop();
  const каталог = надо ? await списокНастроек() : [];
  const совпали = каталог.filter(x => ровно(x.подпись) === надо);
  const н = каталог.find(x => x.id === имя) ||
    совпали.find(x => путь.every(шаг => x.раздел.some(р => ровно(р).includes(шаг)))) || совпали[0];
  if (н) показатьНастройку(н);
  return !!н;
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
    шапка.append(чужой('b', '', з.вид === 'сообщение' ? Чат.заголовок(з) : заголовокСловами(з.заголовок)), чужой('small', '', new Date(з.когда).toLocaleString(английский() ? 'en-GB' : 'ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })));
    у.append(шапка);
    if (з.вид === 'настройка') у.append(сменаЗначения(з.было, з.стало), ...(Настройки.журнал().includes(з) ? [эл('small', 'hud-as-note', т('Настройка HUD, во всех чатах'))] : [эл('small', 'hud-as-note', т('Оформление этого чата'))]));
    else if (з.вид === 'лорбук') у.append(...отличиеЛора(з, отличиеНаКарточке));
    else if (з.вид === 'сообщение') у.append(...отличиеСообщения(з, { кСообщению }));
    else у.append(...отличиеНаКарточке(з.вид === 'память' ? { вид: 'замена', было: з.было, стало: з.стало } : з));
    if (з.откачено) строкаИтога(у, ['настройка', 'лорбук', 'память', 'сообщение'].includes(з.вид) ? 'Откачено: снова как было' : 'Откачено: в HUD снова как было');
    else у.append(кнопка('hud-as-btn is-undo', 'Откатить', (кн) => отката(з, кн)));
    return у;
  }));
  return корень;
}
let правится = false;
// index.js копит отрисовку и сохранение до конца дела.
const пачкой = (дело) => (О.связь.пачкой ? О.связь.пачкой(дело) : дело());
async function отката(з, кн) {
  if (правится || !Р || ключЧата() !== чат) return;
  правится = true; кн.disabled = true;
  const рядом = кн.closest('.hud-as-card, .hud-as-entry');
  try {
    const { пропущено, безЗаписей } = await пачкой(() => з.вид === 'настройка' ? Настройки.вернуть(з) : з.вид === 'лорбук' ? Лор.откатить(з) : з.вид === 'память' ? Память.откатить(з) : з.вид === 'сообщение' ? Чат.откатить(з) : Ядро.откатить(з));
    if (з.вид === 'лорбук') запомнить();
    for (const р of листы.values()) for (const п of р.карты()) if (п.к.журнал === з.id) п.нарисовать();
    обновитьЖурнал();
    const где = рядом && рядом.isConnected ? рядом : null;
    if (безЗаписей && !пропущено && где) строкаИтога(где, 'Сообщения вернулись. Чат с тех пор ушёл дальше, поэтому доверие и слухи, которые HUD запомнил из них, могли восстановиться не полностью.');
    if (пропущено && где) строкаИтога(где, з.вид === 'лорбук' ? 'Запись убрана. Сам лорбук остался: в нём уже есть и другое.' : з.вид === 'настройка' ? 'Откачено. Что вы с тех пор поменяли сами, осталось.' : з.вид === 'сообщение' ? 'Откачено, но часть сообщений с тех пор изменилась — там всё осталось как есть.' : 'Откачено, но часть прошлых ответов уже изменилась — там осталось новое.');
  } catch (e) {
    console.warn('[TavernOS HUD] откат ассистента', e);
    кн.disabled = false;
    if (рядом) строкаИтога(рядом, String(e && e.message || e), 'is-bad');
  } finally { правится = false; вернутьФокус(); }
}

/* --- Карточки: общее --- */
// Что это за карточка, если заголовок — имя записи.
const ДЕЛО = { правка: 'Правка HUD', настройка: 'Настройка HUD', фото: 'Детали кадра', сообщение: 'Правка сообщения' };
function карточка(вид, заголовок, своё = true) {
  const у = эл('article', `hud-as-card is-${вид}`);
  const шапка = эл('header', 'hud-as-card-head');
  const ико = эл('span', 'hud-as-ico'), слова = эл('span', 'hud-as-head-text');
  ико.innerHTML = ЗНАЧКИ[вид];
  if (ДЕЛО[вид]) слова.append(эл('span', 'hud-as-kind', т(ДЕЛО[вид])));
  слова.append(своё ? эл('b', '', заголовок) : чужой('b', '', заголовок));
  шапка.append(ико, слова);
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
const вопросик = (q, ещё = {}) => ({ q, запросы: [], куда: null, прежнее: null, тема: null, следы: null, открыто: [], отказы: [], ходы: new Set(), доп: 0, ответ: '', продолжить: '', запись: null, файлы: [], память: [], каталог: null, опора: null, чьи: new Map(), лента: [], видел: new Set(), ...ещё });

// Вопрос заново — с тем, что было до него; то, что после, модели не показываем.
function доЗаписи(разговор, запись) {
  const i = запись ? разговор.findIndex(з => з.id === запись.id) : -1;
  return i < 0 ? разговор : разговор.slice(0, i);
}

async function собратьЗапрос(р, в, requestId = '', сигнал = null) {
  const ctx = таверна();
  const id = номер() ?? Ядро.последнийГотовый();
  // Проверка из «Что-то не так?» обещает игроку: уйдут только это сообщение и его HUD.
  const проверка = р.сессия.проверка === true;
  const сколько = проверка ? { режим: 'проверка', n: 1 } : сколькоHUD(О.связь.вОсновных());
  const сHUD = сколько.режим !== 'нет';
  const своё = сколько.режим === 'своё';
  const проЧто = [в.q, в.тема ? в.тема.заголовок + ' ' + словами(в.тема.значение).slice(0, 200) : ''].join(' ');
  // У проверки HUD — только свой: у сообщения без HUD обзор взял бы прежний.
  const обзор = проверка && !О.связь.состояниеHUD(id).есть ? null : await Ядро.обзорПоЧастям(id, сигнал);
  let прошлые = { текст: '', ходы: [] };
  if (сHUD && обзор && сколько.n > 1) {
    // Выгруженные HUD подтягиваются из файлов — только в память.
    if (своё) { try { await О.связь.подгрузитьЧат(); } catch (_) { /* остальные на месте */ } }
    прошлые = await Ядро.прошлыеПоЧастям(обзор.id, сколько.n - 1, { скрытые: своё, сигнал });
    прошлые.ходы.forEach(j => в.ходы.add(j));
  }
  const править = сHUD && !!обзор && право('assistantEditHud') !== 'deny';
  const лор = !проверка && право('assistantLore') !== 'deny', помнить = !проверка && settings.assistantMemoryOn !== false;
  const читать = право('assistantReadOld') !== 'deny' && в.доп < ДОП_ЗАПРОСОВ;
  const настройки = право('assistantSettings') !== 'deny' && !(проверка && обзор);
  if (править) await Ядро.узнатьСхему();
  const недостающее = править && проПропуски(в.q) ? Ядро.блокНедостающего(обзор, проЧто, { игрок: ctx.name1 || '', персонаж: ctx.name2 || '' }) : '';
  const реплики = последниеСообщения(ctx.chat, id, проверка ? 1 : settings.assistantContextMessages ?? 12, settings.assistantSeeHidden === true);
  // Как у основной модели: ходы без целого HUD — со сводкой.
  if (сколько.режим === 'основные' && О.связь.сводки()) {
    const целые = new Set([обзор ? обзор.id : -1, ...прошлые.ходы]);
    for (const m of реплики) if (m.role === 'assistant' && !целые.has(m.index)) { const св = О.связь.сводкаХода(m.index); if (св) { m.text += '\n' + св; в.ходы.add(m.index); } }
  }
  // Выбранные лорбуки — целиком; «только подходящие» — по ключам в вопросе и в сцене, как у Таверны.
  const книги = Array.isArray(settings.assistantLorebooks) ? settings.assistantLorebooks : [];
  let записи = [];
  if (!проверка && typeof О.лорбуки === 'function') {
    try {
      const сцена = [в.q, ...реплики.map(m => m.text)].join('\n');
      // Открытая на этот вопрос книга уйдёт целиком: кусок её по ключам — лишний.
      const выбранные = settings.assistantLoreKeys === true ? книги.filter(x => !в.книги?.has(x)) : книги;
      if (выбранные.length) записи = await О.лорбуки(выбранные, сцена, settings.assistantLoreKeys !== true);
      // Включённые в чате — по ключам, как у модели истории. Открытые на этот вопрос уже целиком.
      if (settings.assistantLoreActive === true) записи.push(...await О.лорбуки((await Лор.включённыеКниги()).filter(x => !книги.includes(x) && !в.книги?.has(x)), сцена, false));
    }
    catch (e) { console.warn('[TavernOS HUD] Лорбуки для ассистента не загрузились:', e); }
  }
  // Имена остальных книг: без них не поправить ту, что не выбрана.
  let чужиеКниги = [];
  if (лор) { try { чужиеКниги = (await О.книги()).filter(x => !записи.some(к => к.name === x) && !в.книги?.has(x)); } catch (e) { console.warn('[TavernOS HUD] список лорбуков', e); } }
  const помню = помнить ? Память.блокПамяти(Память.здесь(ctx)) : { текст: '', номера: [] };
  в.память = помню.номера;
  const прежде = доЗаписи(р.сессия.разговор, в.запись).filter(з => !безОтвета(з));
  const прошлых = Math.max(0, settings.assistantHistory ?? 10);
  // Вложения — и к этому вопросу, и к тем прошлым, что он помнит.
  const вложено = await Файлы.дляЗапроса([...(прошлых ? прежде.slice(-прошлых) : []), { q: в.q, файлы: в.файлы, сейчас: true }]);
  let справка = '';
  if (!проверка || !обзор) try { справка = await блокСправки(в.q, { прежний: прежде.at(-1)?.q || '' }); }
  catch (e) { console.warn('[TavernOS HUD] справка для ассистента', e); }
  // «Слишком», «убери» говорят и о сюжете: тогда настройки — только если одна из них так и называется.
  const точно = проHUD(в.q) || обоВсём(в.q) || Настройки.точноПроНастройки(в.q);
  if (настройки && !в.каталог && (точно || справка || Настройки.проНастройки(в.q))) в.каталог = await списокНастроек();
  let про = null;
  if (в.тема && Array.isArray(в.тема.путь)) {
    const h = О.связь.hudНомера(в.тема.at, { скрытые: true });
    про = { path: (обзор && в.тема.at === обзор.id ? '' : `#${в.тема.at}/`) + (h ? адресПути(h, в.тема.путь) : в.тема.путь.join('/')), label: в.тема.заголовок, text: словами(в.тема.значение) };
    в.ходы.add(в.тема.at);
  }
  // Снимки — когда речь о них: окно снимка открыто перед игроком, в вопросе, в теме, в недавних предложениях или в умениях сессии.
  const вОкне = снимокВОкне();
  const меткиПрежние = [...new Set([вОкне, ...[...прежде.slice(-3), в.запись].flatMap(з => [з?.тема?.фото, ...(Array.isArray(з?.карты) ? з.карты : []).filter(к => к && к.тип === 'фото').map(к => к.метка)])].filter(Boolean))];
  let снимки = null;
  if (в.тема?.фото || меткиПрежние.length || Фото.проКартинку(в.q) || Режимы.умения(р.сессия).includes('pics')) {
    try { снимки = await Фото.блокСнимков({ метка: в.тема?.фото || '', ещё: меткиПрежние }); } catch (e) { console.warn('[TavernOS HUD] снимки для ассистента', e); }
  }
  в.снимки = снимки ? снимки.метки : [];
  // Пока модель думает, чат может поменяться: правки — к тем ответам, что она видела.
  const помним = (j) => { const m = (ctx.chat || [])[j]; return m ? { от: отпечаток(m, j), свайп: m.swipe_id ?? 0 } : null; };
  в.опора = обзор ? помним(обзор.id) : null;
  for (const j of обзор ? [...обзор.ходы, ...в.ходы] : []) if (помним(j)) в.чьи.set(j, помним(j));
  // Сообщения чата: номера в ответе — из этой минуты; чьи слова модель видела, те и может переписать целиком.
  const сообщения = !проверка && право('assistantEditMessages') !== 'deny' && (ctx.chat || []).length > 0;
  в.лента = сообщения ? Чат.снимокЧата(ctx.chat) : [];
  в.видел = new Set([...реплики.map(m => m.index), ...[...в.открыто.filter(Boolean).join('\n').matchAll(/<turn index="(\d+)"(?![^>]*part="excerpt")/g)].map(m => Number(m[1]))]);
  // Запрос за этим ответом — на весь вопрос один: свайп, пока модель думает, его не сменит.
  if (!в.запросы.length && !проверка) { const п = запросЗа(id); if (п) в.запросы.push(п); }
  const запрос = в.запросы[0] || null;
  const закрытые = [...в.отказы, ...(в.следы && в.следы.length > 1 && !в.открыто.length && читать ? [`The HUD found this record in turns ${в.следы.map(j => '#' + j).join(', ')}; they are closed to you until the player opens them.`] : [])].join('\n');
  const prompt = buildAssistantPrompt({
    question: в.q, history: прежде.map(з => ({ q: з.q, a: з.a, cards: итогКарт(з) })), historyCount: settings.assistantHistory ?? 10, userName: ctx.name1 || window.name1 || '', charName: ctx.name2 || window.name2 || '',
    hudLines: сHUD && обзор ? обзор.строки : '', hudAt: обзор ? обзор.id : null, hudHistory: прошлые.текст, messages: реплики,
    cards: !проверка && settings.assistantIncludeCard !== false ? карточкиЦеликом(ctx) : [],
    persona: !проверка && settings.assistantIncludePersona !== false ? персонаИгрока(ctx) : '',
    note: !проверка && settings.assistantIncludeNote !== false ? заметкиАвтора(ctx) : '',
    lore: записи, loreNames: чужиеКниги, memory: помню.текст, files: вложено.текст, about: про, opened: в.открыто.filter(Boolean).join('\n'), refused: закрытые, previous: в.ответ, cut: в.продолжить,
    swipes: проверка ? null : свайпыСейчас(), storyRequest: Запрос.блокЗапроса(запрос, { вопрос: в.q, другие: запрос ? Ядро.ответыСЗапросом(запрос.номер) : [] }),
    missing: недостающее, task: Режимы.задачаСессии(р.сессия), settingsLines: в.каталог ? Настройки.дляМодели(Настройки.подходящие(в.каталог, проЧто, 18, { строго: !точно })) : '', settingsMap: в.каталог && обоВсём(в.q) ? Настройки.разделы(в.каталог) : '', guide: справка, photos: снимки ? снимки.текст : '', requestId,
  });
  const сЗапросом = !!запрос && (в.запросы.some(Запрос.естьЗапрос) || (Запрос.проПричину(в.q) && Ядро.ответыСЗапросом(запрос.номер, 1).length > 0));
  const правила = правилаДействий({ править, читать, настройки, запрос: сЗапросом, дописать: !!недостающее, лор, сообщения, помнить: помнить && право('assistantMemoryWrite') !== 'deny', фото: в.снимки.length ? Фото.ПРАВИЛА_ФОТО : '' });
  // Пример ссылок в промпте по умолчанию — на языке интерфейса.
  const сбойHUD = проверка ? сбойСообщения(ctx, id, !!обзор) : settings.assistantRequest === false ? '' : forAssistant(ctx, в.q);
  в.сбойHUD = проверка || !!сбойHUD;
  const systemPrompt = промптСейчас().trim() + сбойHUD + (правила ? '\n\n' + правила : '') + (проверка ? '\n\n' + правилаПроверки({ id, есть: !!обзор }) : '');
  // Десяток дописанных полей или карточка НПС в обычные 1500 токенов не влезет.
  const лимит = лимитАссистента();
  const длинно = !!недостающее || в.снимки.length > 0 || (лор && [в.q, Режимы.задачаСессии(р.сессия), прежде.at(-1)?.q].some(Лор.проЛорбук))
    || (сообщения && [в.q, Режимы.задачаСессии(р.сессия)].some(Чат.проСообщения)) || в.файлы.some(этоОбразец);
  return { prompt, systemPrompt, своё: проверка ? оценкаТокенов([обзор ? обзор.строки : '', ...реплики.map(m => m.text)].join('\n')) : 0, править, читать, настройки, лор, сообщения, запрос: сЗапросом, фото: в.снимки.length > 0, картинки: вложено.картинки, лимит: длинно && лимит ? Math.max(лимит, 4000) : лимит };
}

/* --- Лист одной сессии: разговор, карточки, запрос --- */
function новыйЛист(сессия) {
  const р = { сессия, лист: эл('div', 'hud-ask-log'), выбор: null, забыт: false, черновик: Запас.черновик(чат, сессияЧерновика(сессия)), вложения: [], читает: 0, тема: null, занято: false, токены: 0, карты: () => [...лист.querySelectorAll('.hud-as-card')].map(у => у.__правка).filter(Boolean) };
  const лист = р.лист;
  лист.setAttribute('aria-live', 'polite');
  let мойЧат = чат;
  let темаСледы = null;       // номера ходов, где нашлась запись из ✎
  let отмена = null;          // запрос, который сейчас идёт
  let ждётДоступа = null;     // снять карточку доступа, если игрок спросил другое
  let текущий = null;

  const жив = () => листы.get(р.сессия.id) === р && ключЧата() === мойЧат;
  const виден = () => Р === р && открыто();
  const моёВниз = () => { if (Р === р && !р.правка()) вниз(); };
  р.отменить = () => { отмена?.abort(); };
  /* Ушли в другой чат, пока модель думала: лист ждёт, когда этот откроют снова. */
  const имяЧата = [Память.ктоСейчас(таверна()).имя, чат.split('|').slice(1).join('|')].filter(Boolean).join(' · ');
  let приход = null;
  const дома = async () => {
    // Чат могут перечитывать с диска прямо сейчас: пока его памяти нет, писать некуда.
    for (let пусто = 0; !р.забыт;) {
      if (жив() && !грузится()) { if (сессияПоId(Ядро.мета(), р.сессия.id) || пусто >= 3) break; пусто++; }
      await new Promise(готово => { const t = setTimeout(готово, 1000); приход = () => { clearTimeout(t); готово(); }; });
    }
    return !р.забыт;
  };
  const впустить = () => { const f = приход; приход = null; f?.(); };
  р.вернулся = впустить;
  р.переехать = (к) => { мойЧат = к; };
  р.бросить = () => { р.забыт = true; отмена?.abort(); впустить(); };
  р.перечитать = () => {
    const была = р.сессия;
    р.сессия = сессияПоId(Ядро.мета(), была.id) || была;
    if (р.сессия === была) return;
    // Карточки на экране держатся за прежние записи — заново, от новых.
    for (const х of лист.querySelectorAll('.hud-as-turn[data-id]')) { const з = р.занято && текущий?.куда === х ? null : записьХода(х); if (з) наполнить(х, з); }
    обновитьВсе(); последнее();
  };
  // Спросить не вышло: вопрос и вложения — обратно в поле.
  const обратно = (q, черновики) => {
    if (черновики?.length && !р.вложения.length) р.вложения = черновики;
    if (Р === р) { if (!W.поле.value) { W.поле.value = q; расти(); } показатьВложения(); }
    else if (!р.черновик) { р.черновик = q; Запас.положитьЧерновик(мойЧат, сессияЧерновика(р.сессия), q); }
  };
  р.взятьТему = (о) => {
    if (о) р.неПравить();
    р.тема = о;
    темаСледы = null;
    if (Р === р) { показатьТему(); показатьФишки(); }
    if (о && о.фото) { if (виден()) вниз(); }
    else if (о) void следыТемы().finally(() => { if (виден()) вниз(); });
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
  const файлыХода = (х) => (х.dataset.id ? записьХода(х)?.файлы : х.__в?.файлы) || [];
  // Вопрос пузырём: над словами — вложения.
  const вопросПузырём = (q, файлы, у = null, куда = лист) => {
    if (!у) у = реплика('hud-ask-q', '', куда);
    у.innerHTML = вАбзацы(q);
    if (файлы.length) у.prepend(вложенияВПузыре(файлы));
    return у;
  };
  р.файлыНаЭкране = () => [...лист.querySelectorAll('.hud-as-turn')].flatMap(х => файлыХода(х)).map(ф => ф.url);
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
    if (часть === 'a' && записьХода(х)?.a) ряд.append(значком('hud-as-tool is-more', 'дальше', 'Продолжить ответ', () => р.продолжить(х)));
    if (записьХода(х)) ряд.append(значком('hud-as-tool is-branch', 'ветка', 'Новая ветка отсюда', () => ветка(х, часть)));
    ряд.append(значком('hud-as-tool is-trash', 'корзина', 'Удалить', () => {
      if (р.занято) return;
      // Вопрос без ответа нигде не записан: его просто убрать.
      if (!записьХода(х)) { х.remove(); последнее(); показатьФишки(); вернутьФокус(); return; }
      р.выбирать(х.dataset.id + ':' + часть);
    }));
    const л = часть === 'a' ? листалка(х) : null;
    if (л) { ряд.prepend(л); ряд.classList.add('has-pager'); }
    return ряд;
  }
  /* Варианты ответа: ‹ 2/3 ›. За последним — новый. */
  function листалка(х) {
    const з = записьХода(х), n = вариантов(з), i = какойВариант(з);
    if (n < 2) return null;
    const у = эл('span', 'hud-as-pager');
    у.setAttribute('role', 'group'); у.setAttribute('aria-label', т('Варианты ответа'));
    const назад = значком('hud-as-tool is-prev', 'влево', 'Предыдущий вариант', () => р.листать(х, -1));
    const вперёд = значком('hud-as-tool is-next', 'вправо', i < n - 1 ? 'Следующий вариант' : 'Ещё вариант', () => р.листать(х, 1));
    назад.disabled = i === 0;
    у.append(назад, чужой('b', '', `${i + 1}/${n}`), вперёд);
    return у;
  }
  р.листать = (х, куда, новый = true) => {
    const з = записьХода(х);
    if (!з || р.занято || р.выбор || !жив()) return;
    const i = какойВариант(з) + куда;
    if (i < 0) return;
    if (i >= вариантов(з)) { if (новый) void р.заново(х); return; }
    снятьДоступ(х);
    if (!открытьВариант(з, i)) return;
    const открыты = !!х.querySelector(':scope > .hud-as-tools.is-a.is-shown'), вФокусе = document.activeElement?.closest?.('.hud-as-pager') ? (куда < 0 ? '.is-prev' : '.is-next') : '';
    наполнить(х, з);
    хранить();
    обновитьВсе(); последнее();
    const ряд = х.querySelector(':scope > .hud-as-tools.is-a');
    ряд?.classList.toggle('is-shown', открыты);
    const кн = вФокусе && ряд?.querySelector('.hud-as-pager ' + вФокусе);
    if (кн && !кн.disabled) кн.focus({ preventScroll: true }); else вернутьФокус();
    const у = х.querySelector(':scope > .hud-ask-a');
    if (виден() && у) кОтвету(у);
  };
  // Карточка доступа под этим ответом больше ни о чём не спрашивает.
  function снятьДоступ(х) {
    if (!текущий || текущий.куда !== х) return;
    ждётДоступа?.();
    ждётДоступа = null; текущий = null;
  }
  // У последнего сообщения кнопки видны сразу, у прочих — под мышью или по касанию.
  function последнее() {
    лист.querySelectorAll('.hud-as-tools.is-last').forEach(у => у.classList.remove('is-last'));
    if (!р.занято) [...лист.querySelectorAll('.hud-as-tools')].filter(у => !у.hidden).at(-1)?.classList.add('is-last');
    лист.querySelectorAll('.hud-as-tool:is(.is-edit, .is-again, .is-trash, .is-more, .is-next), .hud-as-retry button').forEach(к => { к.disabled = р.занято; });
    const конец = [...лист.querySelectorAll('.hud-as-turn')].at(-1);
    лист.querySelectorAll('.hud-as-tool.is-more').forEach(к => { к.hidden = к.closest('.hud-as-turn') !== конец; });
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
      if (иной) вопросПузырём(вопросХода(х), файлыХода(х), х.querySelector(':scope > .hud-ask-q'));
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

  const дляКарты = { скопировать, карточка, строкаИтога, отличие: отличиеНаКарточке, отката, поЖурналу, хранить, книги: () => О.книги(), сделать: (...а) => сделать(...а), обновитьВсе: () => обновитьВсе(), запомнить, соседи: () => р.карты(),
    кСообщению, спроситьОСнимке: (метка) => { const та = Фото.тема(метка); if (!та) return; р.взятьТему(та); W.поле.value = т('Исправь на картинке:') + ' '; расти(); W.поле.focus(); } };

  function спроситьСнова(х) {
    const у = эл('div', 'hud-as-acts hud-as-retry');
    у.append(кнопка('hud-as-btn is-main', 'Спросить снова', () => р.заново(х)));
    return у;
  }
  // Ответ был про сломанный HUD: контакты ставит HUD, а не модель — адрес не выдуман.
  const связьСРазработчиком = () => строкаСвязи({ текст: 'Если не помогло, напишите разработчику HUD:', открыть: () => открытьОтчёт({ mesId: номер() }) });
  /* Запись разговора — на экран, на место своего хода. */
  function наполнить(х, з) {
    х.replaceChildren();
    if (з.q) { вопросПузырём(з.q, Array.isArray(з.файлы) ? з.файлы : [], null, х); х.append(кнопкиПод(х, 'q')); }
    if (з.a) { реплика('hud-ask-a', разметкаОтвета(з.a), х); уточнитьНастройки(х); х.append(кнопкиПод(х, 'a')); if (з.связь) х.append(связьСРазработчиком()); }
    else if (безОтвета(з)) { реплика('hud-ask-a is-error', escapeHtml(з.сбой || т('Ответа нет: страницу закрыли или обновили раньше, чем он пришёл.')), х); х.append(спроситьСнова(х)); }
    for (const к of Array.isArray(з.карты) ? з.карты : []) {
      if (к && к.тип === 'настройка' && к.н) { картаНастройки(к, х); continue; }
      if (к && к.тип === 'строка' && Array.isArray(к.строки)) { картаСтрок(к, х); continue; }
      if (к && к.тип === 'лорбук' && к.книга) { картаЛорбука(к, х, дляКарты); continue; }
      if (к && к.тип === 'память') { картаПамяти(к, х, дляКарты); continue; }
      // Сообщение удалили, а правку так и не приняли: предлагать её не к чему.
      if (к && к.тип === 'сообщение') { if (к.статус !== 'ждёт' || Чат.гдеСейчас(к) >= 0 || (к.действие === 'вставить' && !к.после)) картаСообщения(к, х, дляКарты); continue; }
      if (к && к.тип === 'фото' && к.стало) { картаФото(к, х, дляКарты); continue; }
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
    for (let n = 1; !имя || есть.has(имя); n++) имя = `${слово}${n > 1 ? ' ' + n : ''}: ${корень}`.trim();
    const новая = веткаСессии(откуда, х.dataset.id, часть, имя);
    if (!новая) return;
    вписатьСессию(Ядро.мета(), новая, true);
    хранить();
    открытьСессию(новая);
    if (сессияПоId(Ядро.мета(), откуда.id)) весть(т('Это новая ветка. Прежний разговор цел.'), 'Вернуться в него', () => открытьСессию(сессияПоId(Ядро.мета(), откуда.id) || откуда));
    else весть(т('Это новая ветка. Прежний разговор стёрт: в настройках ассистента задано хранить одну сессию.'));
    if (мышь()) W.поле.focus({ preventScroll: true });
  }

  /* Удаление: отметить любые сообщения — эти, всё до или всё после. */
  const ключ = (у) => { const х = у.matches('.is-error') ? null : у.closest('.hud-as-turn[data-id]'); return х ? х.dataset.id + ':' + (у.classList.contains('hud-ask-q') ? 'q' : 'a') : ''; };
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
    const [id, часть] = якорь.split(':'), сВариантами = часть === 'a' && отмечено.size === 1 && отмечено.has(якорь) && вариантов(р.сессия.разговор.find(з => з.id === id)) > 1;
    if (сВариантами) { удалить.textContent = т('Все варианты'); низ.append(кнопка('hud-as-btn is-go', 'Только этот вариант', () => удалитьВариант(id))); }
    низ.append(удалить, кнопка('hud-as-btn', 'Отмена', () => р.выбирать(null)));
    W.выбор.replaceChildren(ряд, низ);
  }
  function отметить(у) {
    const к = ключ(у);
    if (!р.выбор || !к) return;
    if (!р.выбор.отмечено.delete(к)) р.выбор.отмечено.add(к);
    отметки();
  }
  function удалитьВариант(id) {
    const з = р.сессия.разговор.find(x => x.id === id);
    if (!з || р.занято || !жив()) return;
    const было = { ...з };
    р.выбирать(null);
    if (!убратьВариант(з)) return;
    const перерисовать = (запись) => { const х = лист.querySelector(`.hud-as-turn[data-id="${id}"]`); if (х) { снятьДоступ(х); наполнить(х, запись); } хранить(); обновитьВсе(); последнее(); вернутьФокус(); };
    перерисовать(з);
    весть(т('Вариант удалён'), 'Вернуть', () => {
      const сейчас = р.сессия.разговор.find(x => x.id === id);
      if (!сейчас || р.занято || !жив()) return;
      Object.assign(сейчас, было);
      перерисовать(сейчас);
    });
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
  // Палец вбок по ответу — соседний вариант. Новый так не заказать: он стоит денег.
  let палец = null;
  лист.addEventListener('touchstart', (e) => {
    const у = e.target.closest('.hud-ask-a'), х = у && у.closest('.hud-as-turn[data-id]');
    палец = х && e.touches.length === 1 && вариантов(записьХода(х)) > 1 ? { х, x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  лист.addEventListener('touchend', (e) => {
    const п = палец, t = e.changedTouches[0];
    палец = null;
    if (!п || !t || String(window.getSelection?.() || '')) return;
    const dx = t.clientX - п.x, dy = t.clientY - п.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 2) р.листать(п.х, dx < 0 ? 1 : -1, false);
  }, { passive: true });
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
    // Тот же текст в прошлых ответах (edit-past.js): останется там — вернётся после «Перегенерировать».
    let назад = null;
    if (к.прошлые && к.прошлые.n && к.статус === 'ждёт') {
      const л = эл('label', 'hud-as-pin hud-as-past');
      назад = document.createElement('input'); назад.type = 'checkbox'; назад.checked = !!к.прошлые.вкл;
      л.append(назад, эл('span', '', т(`Исправить и в прошлых ответах: ${к.прошлые.n}`)));
      л.title = т('Тот же текст стоит и там. Останется — после «Перегенерировать» может вернуться.');
      у.append(л);
    }
    // Правка старого ответа: то же самое стоит в новых, вплоть до нынешнего HUD.
    let вперёд = null;
    if (к.дальше && к.дальше.n && к.статус === 'ждёт') {
      const л = эл('label', 'hud-as-pin hud-as-past');
      вперёд = document.createElement('input'); вперёд.type = 'checkbox'; вперёд.checked = !!к.дальше.вкл;
      л.append(вперёд, эл('span', '', т(к.дальше.нынешний ? `Исправить и дальше, вместе с нынешним HUD: ${к.дальше.n}` : `Исправить и в более новых ответах: ${к.дальше.n}`)));
      л.title = т(к.дальше.нынешний ? 'То же самое стоит в более новых ответах. Без галочки нынешний HUD останется прежним.' : 'То же самое стоит в более новых ответах. В нынешнем HUD уже другой текст, его это не тронет.');
      у.append(л);
    }
    у.append(низ);
    const нарисовать = () => {
      у.dataset.state = к.статус;
      у.querySelectorAll('.hud-as-pin').forEach(л => л.toggleAttribute('hidden', к.статус !== 'ждёт'));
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
    const принять = () => сделать(у, низ, к, () => Ядро.применить(к, { закреп: !!(булавка && булавка.checked), ...(назад ? { прошлые: назад.checked } : {}), ...(вперёд ? { дальше: вперёд.checked } : {}) }), нарисовать);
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
    const мета = Ядро.мета();
    низ.querySelectorAll('button').forEach(x => { x.disabled = true; });
    // Сотни ответов правятся секунды: кнопка говорит, что дело идёт.
    const главная = (к.дальше?.n || 0) + (к.прошлые?.n || 0) > 30 ? низ.querySelector('.is-main') : null, подпись = главная?.textContent;
    if (главная) { главная.textContent = т('Исправляю…'); await new Promise(готово => setTimeout(готово, 30)); }
    try {
      const з = await пачкой(действие);
      к.статус = 'принято'; к.журнал = з ? з.id : '';
      // Ушли из чата, пока записывалось: итог допишется, когда вернутся.
      if (жив()) хранить(); else if (мета?.[КЛЮЧ_АССИСТЕНТА]) отложено.set(мойЧат, мета[КЛЮЧ_АССИСТЕНТА]);
      return true;
    } catch (e) {
      console.warn('[TavernOS HUD] ассистент: не вышло', e);
      строкаИтога(у, String(e && e.message || e), 'is-bad');
      низ.querySelectorAll('button').forEach(x => { x.disabled = false; });
      if (главная) главная.textContent = подпись;
      return false;
    } finally {
      правится = false;
      if (к.статус !== 'ждёт') { у.querySelector('.hud-as-state.is-bad')?.remove(); нарисовать(); }
      обновитьЖурнал(); обновитьВсе(); вернутьФокус();
    }
  }
  // Одна кнопка на ответ. Старые предложения не должны приниматься вместе с новыми.
  let пакет = false;
  function обновитьВсе() {
    if (пакет) return;
    лист.querySelectorAll('.hud-as-all').forEach(у => у.remove());
    const группы = new Map();
    for (const п of р.карты()) {
      if (п.у.hidden || п.к.статус !== 'ждёт' || п.к.тип === 'настройка' || п.к.тип === 'фото' || п.к.действие === 'удалитьКнигу' || (п.к.тип === 'сообщение' && п.к.действие === 'удалить')) continue;
      const ход = п.у.closest('.hud-as-turn') || лист;
      if (!группы.has(ход)) группы.set(ход, []);
      группы.get(ход).push(п);
    }
    for (const [ход, ждут] of группы) {
      if (ждут.length < 2) continue;
      const ряд = эл('div', 'hud-as-all');
      ряд.append(кнопка('hud-as-btn is-main', `Принять все: ${ждут.length}`, async кн => {
        if (пакет || правится || !жив()) return;
        пакет = true;
        кн.disabled = true;
        кн.textContent = т('Сохраняю…');
        const книги = new Map();
        const остальные = [];
        for (const п of ждут) {
          if (п.к.тип !== 'лорбук' || !['добавить','правка','книга'].includes(п.к.действие)) {
            остальные.push(п);
            continue;
          }
          if (!книги.has(п.к.книга)) книги.set(п.к.книга, []);
          книги.get(п.к.книга).push(п);
        }
        const мета = Ядро.мета();
        const блокировка = ждут.filter(п => !п.у.inert);
        блокировка.forEach(п => { п.у.inert = true; });
        try {
          правится = true;
          for (const группа of книги.values()) {
            if (!жив()) break;
            let итоги;
            try {
              const куда = группа.some(п => п.подключать()) ? Лор.кудаПодключить() : '';
              итоги = await Лор.применитьПачку(группа.map(п => п.к), { куда });
            } catch (e) { итоги = группа.map(() => ({ ошибка: e.message || String(e) })); }
            группа.forEach(({ у, к, нарисовать }, i) => {
              const итог = итоги[i];
              if (итог.ошибка) { строкаИтога(у, итог.ошибка, 'is-bad'); return; }
              к.статус = 'принято';
              к.журнал = итог.журнал;
              к.новая = false;
              у.querySelector('.hud-as-state.is-bad')?.remove();
              нарисовать();
            });
            if (жив()) { хранить(); запомнить(); }
            else if (мета?.[КЛЮЧ_АССИСТЕНТА]) отложено.set(мойЧат, мета[КЛЮЧ_АССИСТЕНТА]);
          }
          правится = false;
          // Карточки HUD и чат — один раз на всё, а не после каждой правки.
          await пачкой(async () => {
            let кадр = performance.now();
            for (const п of остальные) {
              // Ход виден по дороге, но не после каждой: кадр длинного чата сам стоит трети секунды.
              // Перед лорбуком — тоже: он ждёт сервер.
              if (О.связь.передышка && (performance.now() - кадр > 500 || п.к.тип === 'лорбук')) { await О.связь.передышка(); кадр = performance.now(); }
              if (!жив()) break;
              await п.принять();
            }
          });
        } finally {
          правится = пакет = false;
          блокировка.forEach(п => { п.у.inert = false; });
          обновитьВсе();
          if (жив()) {
            обновитьЖурнал();
            const сбой = ждут.find(п => п.к.статус === 'ждёт');
            if (сбой) сбой.у.scrollIntoView({ block: 'center' });
          }
        }
      }));
      ход.append(ряд);
    }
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
    const кат = в.каталог || (в.каталог = await списокНастроек());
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
      кн.addEventListener('click', (e) => { e.stopPropagation(); void кСообщению(х.j); });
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
    // «Целиком» — все найденные главные ходы и реплика игрока перед каждым,
    // а не только первый: иначе модель видит один ход, а остальные обрывками.
    const целиком = Ядро.какиеЦеликом(ходы, номера, таверна()?.chat || [], ЦЕЛЫХ_ХОДОВ);
    const всё = Ядро.открытьЦеликом(целиком);
    // Вырезки нужны только тем ходам, что целиком не открыты.
    const вырезки = ходы.filter(х => !целиком.includes(х.j));
    const иВырезки = вырезки.length ? Ядро.открытьТолько(вырезки) + '\n' : '';
    if (ходы.length) {
      у.append(эл('p', 'hud-as-count', `${т('Нашлось в ответах')}: ${н.всего}`), рядыСледов(ходы, номер(), о2.find));
    }
    const номераХодов = ходы.map(х => х.j);
    // Номера — по порядку чата: найденные ходы и целые идут вперемешку (№0, №2, №1…).
    const показано = (какие) => {
      const поПорядку = Ядро.номераПоПорядку(какие);
      return { итог: `${т('Показано на этот вопрос')}: №${поПорядку.join(', №')}`, после: () => поПорядку.forEach(j => в.ходы.add(j)) };
    };
    await спроситьДоступ(в, у, [
      ...(только ? [{ подпись: 'Только про это', текст: только, ...показано(номераХодов) }] : []),
      { подпись: `${т(целиком.length > 1 ? 'Ответы целиком' : 'Весь ответ')} №${Ядро.номераПоПорядку(целиком).join(', №')}`, текст: иВырезки + всё, ...показано([...номераХодов, ...целиком]) },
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
    if (право('assistantReadOld') === 'allow' && !варианты[0].дорого && р.сессия.проверка !== true) { await решить(варианты[0]); return; }
    const база = р.токены || 0;
    варианты.forEach((вариант, i) => {
      const к = кнопка('hud-as-btn' + (i ? '' : ' is-main'), вариант.подпись, () => решить(вариант));
      const ц = эл('small', '', токенов(база + оценкаТокенов(вариант.цена ?? вариант.текст)));
      ц.title = т('Примерная цена запроса');
      к.append(' ', ц);
      низ.append(к);
    });
    низ.append(кнопка('hud-as-btn', 'Отклонить', () => решить(false)));
    у.append(низ, эл('small', 'hud-as-foot', `${т('Пока вы не разрешите, модель ничего не получит.')} ${т('Дополнительный запрос')} ${в.доп + 1}/${ДОП_ЗАПРОСОВ}.`));
    ждётДоступа = () => решить(null);
    if (ходПоследний(в.куда)) моёВниз();
  }

  /* Лорбук, которого ассистент не видит */
  async function картаКниги(в, о2) {
    let имена = [];
    try { имена = await О.книги(); } catch (e) { console.warn('[TavernOS HUD] лорбуки', e); }
    const имя = имена.find(x => x === о2.book) ?? имена.find(x => x.trim().toLowerCase() === о2.book.trim().toLowerCase());
    const записи = имя ? Лор.записиКниги(await О.книга(имя)).filter(e => String(e.content || '').trim()) : [];
    if (!жив() || в !== текущий) return;
    if (!имя || !записи.length) {
      в.куда.append(эл('p', 'hud-as-miss', `${т(имя ? 'Этот лорбук пуст' : 'Такого лорбука нет')}: ${о2.book}`));
      в.отказы.push(имя ? `The lorebook "${имя}" is empty.` : `There is no lorebook "${о2.book}".`);
      return;
    }
    const у = карточка('доступ', `${т('Показать ассистенту лорбук?')} ${имя}`, false);
    if (о2.why) у.append(чужой('p', 'hud-as-why', о2.why));
    у.append(эл('p', 'hud-as-count', `${т('Записей')}: ${записи.length}`));
    в.куда.append(у);
    const текст = Лор.книгаДляМодели(имя, записи), итог = `${т('Показан лорбук')}: ${имя}`;
    await спроситьДоступ(в, у, [
      // «Разрешать» чтение старых ответов лорбуков не касается.
      { подпись: 'На этот вопрос', дорого: право('assistantLore') !== 'allow', текст, итог, после: () => { (в.книги ||= new Set()).add(имя); } },
      { подпись: 'Показывать всегда', текст: settings.assistantLoreKeys === true ? текст : '', цена: текст, итог, после: () => { (в.книги ||= new Set()).add(имя); settings.assistantLorebooks = [...new Set([...(settings.assistantLorebooks || []), имя])]; запомнить(); } },
    ], { показано: 'Лорбук показан', отклонено: 'Отклонено: лорбука ассистент не видел', сменился: 'Вопрос сменился — лорбук не показан', модели: `The player did not open the lorebook "${имя}".` });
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

  const ожиданиеВ = (куда, слово) => реплика('hud-ask-a is-wait', `<span class="hud-ask-typing" aria-hidden="true"><i></i><i></i><i></i></span><span class="hud-ask-wait-text">${escapeHtml(т(слово))}</span>`, куда);
  /* Вопрос */
  р.спросить = async (вопрос, черновики = []) => {
    if (!вопрос || р.занято) return;
    if (!таверна() || !жив() || грузится()) {
      // Чат как раз меняется: вопрос не пропадает.
      обратно(вопрос, черновики);
      if (Р === р) весть(т('Чат ещё загружается — секунду.'));
      return;
    }
    ждётДоступа?.();
    ждётДоступа = null;
    if (Р === р) весть();
    // Сначала — на экран: дальше память чата и запрос, на длинном чате телефон думает секунды.
    const х = ход(), отправка = new AbortController();
    лист.append(х);
    вопросПузырём(вопрос, [], null, х);
    const ждёт = ожиданиеВ(х, 'Отправляю…');
    р.занято = true;
    отмена = отправка;
    if (Р === р) обновитьКнопку();
    if (виден()) кОтвету(ждёт);
    await кадр();
    const назад = () => {
      х.remove();
      р.занято = false; отмена = null;
      обратно(вопрос, черновики);
      if (Р === р) обновить();
    };
    if (отправка.signal.aborted || !жив() || грузится()) { назад(); return; }
    let файлы = [];
    if (черновики.length) {
      try { for (const ч of черновики) файлы.push(await Файлы.сохранить(ч)); }
      catch (e) {
        console.warn('[TavernOS HUD] файл ассистенту', e);
        файлы.forEach(ф => Файлы.стереть(ф.url));
        назад();
        if (Р === р) весть(т('Не получилось: ') + понятнаяОшибка(e));
        return;
      }
      if (отправка.signal.aborted || !жив() || грузится()) {
        файлы.forEach(ф => Файлы.стереть(ф.url));
        назад();
        return;
      }
      учестьФайлы(файлы);
    }
    р.занято = false; отмена = null;
    х.replaceChildren();
    const в = х.__в = вопросик(вопрос, { куда: х, тема: р.тема, следы: темаСледы, файлы, черновики });
    вопросПузырём(вопрос, файлы, null, х);
    записатьВопрос(в);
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
    const в = вопросик(q, { куда: х, запись: з, прежнее, тема, файлы: файлыХода(х) });
    if (!з) { х.__в = в; записатьВопрос(в); х.querySelector(':scope > .hud-as-tools.is-q')?.replaceWith(кнопкиПод(х, 'q')); }
    текущий = в;
    await запросить(в);
  };
  // Дописать ответ с того места, где он кончился.
  р.продолжить = async (х) => {
    const з = записьХода(х);
    if (!з || !з.a || р.занято || !таверна() || !жив()) return;
    снятьДоступ(х);
    if (Р === р) весть();
    х.querySelectorAll(':scope > .hud-as-cut').forEach(у => у.remove());
    let тема = з.тема || null;
    if (тема && тема.от) { const at = найтиСообщение(таверна()?.chat, тема.от); тема = at < 0 ? null : { ...тема, at }; }
    const в = вопросик(з.q || т('Продолжи.'), { куда: х, запись: з, тема, файлы: з.файлы || [], продолжить: з.a + (з.обрывок ? '\n\n' + з.обрывок : '') });
    текущий = в;
    await запросить(в);
  };
  /* Вопрос — в память чата, не дожидаясь ответа: не пропадёт, даже если страницу закроют. */
  function записатьВопрос(в) {
    в.запись = запомнитьВопрос(Ядро.мета(), р.сессия, { q: в.q, a: '', карты: [], ждёт: true, ...(в.файлы.length ? { файлы: в.файлы } : {}), ...темаВЗапись(в.тема) }, Р === р);
    р.сессия = сессияПоId(Ядро.мета(), р.сессия.id) || р.сессия;
    if (в.запись) в.куда.dataset.id = в.запись.id;
    // Самые давние вопросы вытеснены из памяти — уходят и с экрана.
    for (const х of лист.querySelectorAll('.hud-as-turn[data-id]')) if (!записьХода(х)) х.remove();
    if (Р === р) { вписатьСессию(Ядро.мета(), р.сессия, true); обновить(); }
    хранить();
    прибратьВытесненные();
  }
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
    const ожидание = ожиданиеВ(в.куда, 'Думаю…');
    if (виден()) кОтвету(ожидание);
    let секунд = 0;
    const тик = setInterval(() => {
      секунд++;
      const подпись = ожидание.querySelector('.hud-ask-wait-text');
      if (подпись) подпись.textContent = т(секунд < 60 ? `Думаю… ${секунд} с` : `Думаю… ${Math.floor(секунд / 60)} мин ${секунд % 60} с`);
    }, 1000);
    // Номер запроса: по нему перехват в index.js узнаёт своё и вешает «Отменить».
    const номерЗапроса = 'as' + новыйId();
    const свои = (window.__tavernOSHudOwn ||= new Map());
    let предложения = null, картинок = 0;
    const дописать = в.продолжить ? записьВ(в) : null;
    /* Стриминг: ответ печатается на глазах. Служебные блоки — потом, карточками. */
    let печать = 0, ждатьДальше = () => {};
    const поток = settings.assistantStream === true ? { текст: '', мысли: '', ошибка: '', обновить: () => { ждатьДальше(); печать ||= setTimeout(напечатать, 90); } } : null;
    function напечатать() {
      печать = 0;
      if (!р.занято || отмена !== запрос || !ожидание.isConnected) return;
      const { текст, карточки } = написано(parseAssistantAnswer(поток.текст));
      if (!текст && !карточки) return;
      const уКонца = виден() && W.уПоследнего && ходПоследний(в.куда);
      ожидание.className = 'hud-ask-a is-typing';
      ожидание.innerHTML = разметкаОтвета(текст) + (карточки ? `<p class="hud-as-soon">${escapeHtml(т('Готовлю карточки…'))}</p>` : '');
      if (уКонца) кПоследнему();
    }
    if (поток) лист.setAttribute('aria-busy', 'true');
    try {
      // «Думаю…» и «стоп» — на экран раньше, чем соберётся запрос.
      await кадр();
      const профиль = await профильГотов('assistantProfileId');
      // Настройки открылись: на телефоне окно ассистента их закрывает. Вопрос остаётся в поле.
      if (профиль === 'настройки' && узко()) спрятать();
      if (профиль !== true) throw new DOMException('Отменено', 'AbortError');
      let з;
      // Сменили чат, пока собирали: в запрос попал бы чужой — собираем заново, когда вернутся.
      do {
        if (!await дома()) return;
        const было = { запросы: [...в.запросы], ходы: new Set(в.ходы), чьи: new Map(в.чьи) };
        з = await собратьЗапрос(р, в, номерЗапроса, запрос.signal);
        if (!жив()) Object.assign(в, было);
        // Отменили, пока собирали лорбуки: до модели запрос не доходит.
        запрос.signal.throwIfAborted();
      } while (!жив());
      картинок = з.картинки.length;
      р.токены = оценкаТокенов(з.prompt) + оценкаТокенов(з.systemPrompt) + картинок * Файлы.ТОКЕНОВ_НА_КАРТИНКУ;
      if (Р === р) W.размер.textContent = `${т('Запрос')}: ${токенов(р.токены)}`;
      const занята = О.связь.идётОтвет();
      свои.set(номерЗапроса, { signal: запрос.signal, токены: занята && !settings.assistantProfileId ? з.лимит : 0,
        отправить: (сеть, куда, options, номер2) => отправитьВопрос(сеть, куда, options, номер2, { поток, картинки: з.картинки, итог }) });
      const ждём = сколькоЖдать();
      let таймерОжидания = 0, прервано = '';
      const итог = {};
      let raw = await Promise.race([
        отправить(ctx, з.systemPrompt, з.prompt, О.профили, запрос.signal, занята, з.лимит),
        // Печатает — значит, не молчит: отсчёт с последнего куска.
        new Promise((_, reject) => { ждатьДальше = () => { clearTimeout(таймерОжидания); таймерОжидания = setTimeout(() => { reject(new Error(неДождались(ждём))); запрос.abort(); }, ждём * 60000); }; ждатьДальше(); }),
        new Promise((_, reject) => запрос.signal.addEventListener('abort', () => reject(new DOMException('Отменено', 'AbortError')), { once: true })),
      ]).catch(e => {
        // Остановили или оборвалось посреди печати: написанное остаётся ответом.
        if (!поток || р.забыт || !написано(parseAssistantAnswer(поток.текст)).текст) throw e;
        прервано = e && (e.name === 'AbortError' || /cancelled by/i.test(String(e.message))) ? 'Остановлено.' : 'Связь оборвалась.';
        return поток.текст;
      }).finally(() => { ждатьДальше = () => {}; clearTimeout(таймерОжидания); clearTimeout(печать); печать = -1; });
      if (поток && поток.ошибка && !прервано) прервано = 'Связь оборвалась.';
      if (итог.лимит && !прервано) прервано = 'Ответ оборвался: кончился лимит токенов. Поднять его можно в настройках этого окна: «Токенов на ответ».';
      const ответ = parseAssistantAnswer(raw);
      if (!ответ) throw new Error('модель вернула пустой ответ');
      // Открыт другой чат: ответ дождётся своего — и в браузере, если страницу обновят.
      let письмо = '';
      if (!жив() && !р.забыт) {
        письмо = Запас.отправить({ чат: мойЧат, страница: СТРАНИЦА, сессия: { id: р.сессия.id, имя: р.сессия.имя || '', задача: р.сессия.задача || '', ...(Array.isArray(р.сессия.умения) ? { умения: р.сессия.умения } : {}), ...(р.сессия.проверка === true ? { проверка: true, проСообщение: р.сессия.проСообщение } : {}) },
          запись: в.запись?.id || '', вид: в.продолжить ? 'ещё' : в.прежнее && записьВ(в)?.a ? 'заново' : 'новый', q: в.q, файлы: в.файлы, прежде: в.ответ, ответ, прервано });
        О.сказать?.('success', т('Ассистент ответил'), `${имяЧата}. ${т('Ответ ждёт в том чате.')}`);
      }
      if (!await дома()) return;
      if (письмо) убратьПисьмо(письмо);
      предложения = принять(в, з, ответ, ожидание, прервано);
    } catch (e) {
      предложения = null;
      if (!await дома()) return;
      const заново = !!в.прежнее || !!дописать, цел = заново && !!записьХода(в.куда)?.a;
      if (в.прежнее) { в.прежнее.forEach(у => { if (цел) у.hidden = false; else у.remove(); }); в.прежнее = null; }
      // Прежний ответ вернулся на место; под ним — что пошло не так.
      const сказать = (текст) => {
        if (!цел) {
          ожидание.className = 'hud-ask-a is-error'; ожидание.textContent = текст;
          const запись = записьВ(в);
          if (безОтвета(запись)) { запись.сбой = текст; в.куда.append(спроситьСнова(в.куда)); хранить(); }
          return;
        }
        в.куда.querySelector('.hud-as-again-miss')?.remove();
        const п = эл('p', 'hud-as-miss hud-as-again-miss', `${текст}${/[.!?…]$/.test(текст) ? '' : '.'} ${т('Прежний ответ на месте.')}`);
        в.куда.append(п);
      };
      const сСтопом = /cancelled by (?:stop|extension)/i.test(String(e && e.message || ''));
      if ((e && e.name === 'AbortError') || сСтопом) {
        // Вопрос возвращаем в поле: его можно поправить и задать снова. Поле занято — остаётся в разговоре.
        if (!в.доп && !заново && !(Р === р ? W.поле.value : р.черновик)) {
          if (записьВ(в)) убратьВопрос(Ядро.мета(), р.сессия, в.запись.id);
          в.запись = null; delete в.куда.dataset.id;
          в.куда.querySelector(':scope > .hud-as-tools.is-q')?.replaceWith(кнопкиПод(в.куда, 'q'));
          обратно(в.q, в.черновики);
          хранить();
        }
        сказать(т(сСтопом && !запрос.signal.aborted ? 'Остановлено вместе с ответом основной модели. Своё подключение в настройках ассистента от неё не зависит.' : 'Отменено'));
        if (цел) ожидание.remove();
        return;
      }
      console.error('[TavernOS HUD] Вопрос ассистенту не удался:', e);
      const почему = понятнаяОшибка(e);
      сказать(т('Не получилось: ') + почему + (картинок ? `${/[.!?…]$/.test(почему) ? '' : '.'} ${т('К вопросу приложены картинки: если эта модель их не видит, выберите другую в настройках ассистента или удалите сообщение с картинкой.')}` : поток && /stream/i.test(почему) ? ` ${т('Похоже, подключение не умеет печатать по частям: выключите «Стриминг» в настройках ассистента.')}` : ''));
      if (цел) ожидание.remove();
    } finally {
      // Отменённый мог ещё не дойти до сети: пусть перехват узнает его и там.
      if (запрос.signal.aborted) setTimeout(() => свои.delete(номерЗапроса), 30000); else свои.delete(номерЗапроса);
      clearInterval(тик);
      лист.removeAttribute('aria-busy');
      р.занято = false; отмена = null;
      обновитьВсе(); последнее();
      if (Р === р) обновить();
      оповестить();
      if (виден() && (ожидание.isConnected || !дописать)) кОтвету(ожидание.isConnected ? ожидание : в.куда);
    }
    await карточки(в, предложения, ожидание);
  }
  /* Ответ пришёл: в разговор и на экран. → предложения из него. */
  function принять(в, з, ответ, ожидание, прервано = '') {
    р.сессия = вписатьСессию(Ядро.мета(), р.сессия, false) || р.сессия;
    const дописать = в.продолжить ? записьВ(в) : null;
    // Оборвалась запись лорбука или правка сообщения: её начало лежит отдельно от ответа.
    if (дописать && дописать.обрывок && !/<(?:lorebook|message)_change/i.test(ответ)) ответ = приклеить(дописать.обрывок, ответ);
    const предложения = разобратьПредложения(ответ);
    предложения.править = з.править; предложения.настроить = з.настройки; предложения.сЛором = з.лор; предложения.сСообщениями = з.сообщения;
    if (дописать && записьВ(в)) {
      const запись = записьВ(в);
      запись.a = в.ответ = предложения.текст ? приклеить(запись.a, предложения.текст) : запись.a;
      в.продолжить = '';
      if (предложения.обрывок) запись.обрывок = предложения.обрывок; else delete запись.обрывок;
      р.сессия.когда = Date.now();
      const где = W.тело.scrollTop;
      наполнить(в.куда, запись);
      if (виден()) W.тело.scrollTop = где;
    } else {
    const текст = предложения.текст || т(предложения.лор.length ? 'Вот что можно записать в лорбук:' : предложения.сообщения.length ? 'Вот что предлагаю поменять в чате:' : /^<message/i.test(предложения.обрывок) ? 'Пишу правку сообщения…' : предложения.обрывок ? 'Пишу запись в лорбук…' : предложения.фото.length && !предложения.правки.length ? 'Вот что можно вписать в «Детали кадра»:' : предложения.память.length && !предложения.правки.length ? 'Могу это запомнить:' : предложения.правки.length ? 'Предлагаю поправить HUD:' : предложения.цитаты.length ? 'Вот что было в запросе:' : предложения.настройки.length ? 'Вот что можно поменять:' : 'Нужно заглянуть в старые ответы.');
    ожидание.className = 'hud-ask-a';
    ожидание.innerHTML = разметкаОтвета(текст);
    уточнитьНастройки(ожидание);
    const снова = в.прежнее;
    if (снова) { снова.forEach(у => у.remove()); в.прежнее = null; }
    в.ответ = в.ответ ? в.ответ + '\n\n' + текст : текст;
    const запись = записьВ(в);
    if (запись) {
      // Прежний ответ никуда не делся: он — соседний вариант.
      if (снова) новыйВариант(запись, в.ответ); else запись.a = в.ответ;
      ответПришёл(запись); р.сессия.когда = Date.now();
    } else {
      в.запись = запомнитьВопрос(Ядро.мета(), р.сессия, { q: в.q, a: в.ответ, карты: [], ...(в.файлы.length ? { файлы: в.файлы } : {}), ...темаВЗапись(в.тема) });
      р.сессия = сессияПоId(Ядро.мета(), р.сессия.id) || р.сессия;
      if (в.запись) в.куда.dataset.id = в.запись.id;
      // Самые давние вопросы вытеснены из памяти — уходят и с экрана.
      for (const х of лист.querySelectorAll('.hud-as-turn[data-id]')) if (!записьХода(х)) х.remove();
      в.куда.querySelector('.hud-as-tools.is-q')?.replaceWith(кнопкиПод(в.куда, 'q'));
      if (Р === р) вписатьСессию(Ядро.мета(), р.сессия, true);
    }
    { const запись1 = записьВ(в); if (запись1) { if (предложения.обрывок) запись1.обрывок = предложения.обрывок; else delete запись1.обрывок; } }
    в.куда.querySelector('.hud-as-tools.is-a')?.remove();
    в.куда.querySelector(':scope > .hud-contact')?.remove();
    const ряд = кнопкиПод(в.куда, 'a');
    ожидание.after(ряд);
    { const запись2 = записьВ(в); if (запись2) { if (в.сбойHUD) запись2.связь = 1; else delete запись2.связь; } if (в.сбойHUD) ряд.after(связьСРазработчиком()); }
    }
    if (з.запрос && предложения.цитаты.length) { try { показатьСтроки(в, предложения.цитаты); } catch (e) { console.warn('[TavernOS HUD] строки запроса', e); } }
    if (з.править && предложения.правки.length) показатьПравки(в, предложения.правки);
    if (предложения.сломано && (предложения.обрывок || з.править || з.читать || з.настройки || з.фото)) в.куда.append(эл('p', 'hud-as-miss', т(предложения.обрывок ? /^<message/i.test(предложения.обрывок) ? 'Ответ оборвался посреди правки. «Продолжить» под ответом допишет её.' : 'Ответ оборвался посреди записи. «Продолжить» под ответом допишет её.' : 'Ответ оборвался, и часть предложений потерялась. Спросите ещё раз.')));
    else if (прервано) в.куда.append(эл('p', 'hud-as-miss hud-as-cut', `${т(прервано)} ${т('«Продолжить» под ответом допишет отсюда.')}`));
    хранить();
    // Ответ пришёл, пока не смотрели, — откроется на нём, а не на прежнем месте.
    if (!виден()) { новых++; Запас.положитьМесто(мойЧат, р.сессия.id, null); if (р.сессия.проверка === true && !открыто()) позватьКОтвету(р.сессия); }
    return предложения;
  }
  /* Что ассистент предложил — карточками. */
  async function карточки(в, предложения, ожидание) {
    if (!предложения || !жив()) return;
    // «Разрешать»: правки записываются по одной.
    await в.сами;
    const кКарточкам = () => { хранить(); if (виден()) кОтвету(ожидание.isConnected ? ожидание : в.куда); };
    if (предложения.сЛором && предложения.лор.length) { await показатьЛор(в, предложения.лор); кКарточкам(); }
    if (предложения.сСообщениями && предложения.сообщения.length) { await показатьСообщения(в, предложения.сообщения); кКарточкам(); }
    if (предложения.фото.length && в.снимки) { await показатьФото(в, предложения.фото); кКарточкам(); }
    if (предложения.память.length && settings.assistantMemoryOn !== false && право('assistantMemoryWrite') !== 'deny') { await показатьПамять(в, предложения.память); кКарточкам(); }
    if (предложения.настроить && предложения.настройки.length) { await показатьНастройки(в, предложения.настройки); кКарточкам(); }
    // Пока искали настройку, игрок спросил другое.
    if (в !== текущий || р.занято) return;
    if (предложения.открыть && право('assistantReadOld') !== 'deny' && !(предложения.открыть.book && право('assistantLore') === 'deny') && в.доп < ДОП_ЗАПРОСОВ) await (предложения.открыть.book ? картаКниги : предложения.открыть.request !== null ? картаЗапроса : картаДоступа)(в, предложения.открыть);
  }
  /* Ответ, который дождался своего чата в браузере. true — письмо больше не нужно. */
  р.доставить = async (п) => {
    if (р.занято || !жив()) return false;
    let з = р.сессия.разговор.find(x => x.id === п.запись);
    if (!з && п.вид !== 'новый') return true;
    // Уже доставлено.
    const уже = разобратьПредложения(п.ответ).текст;
    if (з && (п.вид === 'новый' ? з.a !== (п.прежде || '') : !!уже && (п.вид === 'ещё' ? з.a.endsWith(уже) : з.a === уже))) return true;
    if (!з) {
      з = запомнитьВопрос(Ядро.мета(), р.сессия, { ...(п.запись ? { id: п.запись } : {}), q: п.q, карты: [], ждёт: true, ...(п.файлы?.length ? { файлы: п.файлы } : {}) });
      р.сессия = сессияПоId(Ядро.мета(), р.сессия.id) || р.сессия;
    }
    let х = лист.querySelector(`.hud-as-turn[data-id="${CSS.escape(з.id)}"]`);
    if (!х) { х = ход(з.id); лист.append(х); наполнить(х, з); }
    const в = вопросик(з.q, { куда: х, запись: з, файлы: з.файлы || [], ответ: п.прежде || '', продолжить: п.вид === 'ещё' ? з.a : '',
      прежнее: п.вид === 'ещё' || п.прежде ? null : [...х.children].filter(у => !у.matches('.hud-ask-q, .hud-as-tools.is-q')) });
    // Тот же сбор, что перед запросом, — ради того, что видела модель; сам запрос никуда не идёт.
    const с = await собратьЗапрос(р, в);
    if (!жив() || р.занято || !записьВ(в)) return false;
    текущий = в;
    const ожидание = реплика('hud-ask-a is-wait', '', х);
    const предложения = принять(в, с, п.ответ, ожидание, п.прервано || '');
    обновитьВсе(); последнее();
    if (Р === р) обновить();
    if (виден()) кПоследнему();
    карточки(в, предложения, ожидание).catch(e => console.warn('[TavernOS HUD] карточки ассистента', e));
    return true;
  };
  // Внутри окна, а не всей страницы: чат под ним не должен прокручиваться.
  function кОтвету(у) {
    const х = у.closest('.hud-as-turn');
    if (!х || ходПоследний(х)) { кПоследнему(); return; }
    // Новый ответ посреди разговора: к нему, если его не видно.
    const т0 = W.тело.getBoundingClientRect(), р0 = у.getBoundingClientRect();
    if (р0.top < т0.top + 8 || р0.bottom > т0.bottom - 8) W.тело.scrollTop += р0.top - т0.top - 8;
  }
  /* Найденное в поиске: к нему и подсветить. */
  р.показатьМесто = (id, часть) => {
    const у = лист.querySelector(`.hud-as-turn[data-id="${id}"] > .hud-ask-${часть}`);
    if (!у) return;
    const встать = () => { W.тело.scrollTop += у.getBoundingClientRect().top - W.тело.getBoundingClientRect().top - 24; запомнитьПрокрутку(); };
    встать();
    у.classList.add('is-found');
    setTimeout(() => { if (Р === р) встать(); }, 60);
    setTimeout(() => у.classList.remove('is-found'), 2600);
  };
  // О какой записи HUD спрашивали — чтобы «заново» спросило о ней же.
  function темаВЗапись(та) {
    if (та && та.фото) return { тема: { фото: та.фото, заголовок: та.заголовок } };
    const m = та ? (таверна()?.chat || [])[та.at] : null;
    return m && словами(та.значение).length < 3000 ? { тема: { путь: та.путь, at: та.at, заголовок: та.заголовок, значение: та.значение, от: отпечаток(m, та.at) } } : {};
  }

  /* Карточки к ответу: в запись разговора и на экран. */
  function положить(в, карты, рисовать) {
    const запись = записьВ(в);
    if (запись) запись.карты = [...(запись.карты || []), ...карты];
    const узлы = карты.map(к => рисовать(к, в.куда, дляКарты));
    обновитьВсе();
    return узлы;
  }
  async function показатьЛор(в, просьбы) {
    const карты = [], мимо = [];
    let имена = [];
    try { имена = await О.книги(); } catch (e) { console.warn('[TavernOS HUD] лорбуки', e); }
    for (const п of просьбы) {
      let к;
      try { к = await Лор.карта(п, имена); } catch (e) { console.warn('[TavernOS HUD] лорбук ассистента', e); к = { нельзя: 'читать' }; }
      if (к.нельзя) мимо.push(к.нельзя); else карты.push(к);
    }
    if (!жив() || !записьВ(в)) return;
    const узлы = положить(в, карты, картаЛорбука);
    if (мимо.length) в.куда.append(эл('p', 'hud-as-miss', `${т('Не подошло записей лорбука')}: ${мимо.length}. ${т('Причина')}: ${[...new Set(мимо)].map(п => т(Лор.НЕЛЬЗЯ_ЛОР[п] || п)).join('; ')}.`));
    // Целую книгу без спроса не удаляем никогда.
    if (право('assistantLore') === 'allow') for (const у of узлы) if (у.__правка.к.действие !== 'удалитьКнигу') await у.__правка.принять();
  }
  async function показатьСообщения(в, просьбы) {
    if (!записьВ(в)) return;
    const ctx = таверна();
    const { карты, отказы } = Чат.карты(просьбы, { лента: в.лента, видел: в.видел, игрок: ctx.name1 || '', персонаж: ctx.name2 || '' });
    const узлы = положить(в, карты, картаСообщения);
    if (отказы.length) в.куда.append(эл('p', 'hud-as-miss', `${т('Не подошло правок для чата')}: ${отказы.length}. ${т('Причина')}: ${[...new Set(отказы)].map(п => т(Чат.НЕЛЬЗЯ_СООБЩЕНИЯ[п])).join('; ')}.`));
    // Удаляет только игрок своим нажатием.
    if (право('assistantEditMessages') === 'allow') for (const у of узлы) if (у.__правка.к.действие !== 'удалить') await у.__правка.принять();
  }
  async function показатьФото(в, просьбы) {
    const карты = [], мимо = [];
    for (const п of просьбы) {
      let к;
      try { к = await Фото.карта(п, в.снимки); } catch (e) { console.warn('[TavernOS HUD] снимок ассистента', e); к = { нельзя: 'экран' }; }
      if (к.нельзя) мимо.push(к.нельзя); else карты.push(к);
    }
    if (!жив() || !записьВ(в)) return;
    положить(в, карты, картаФото);
    if (мимо.length) в.куда.append(эл('p', 'hud-as-miss', `${т('Не подошло предложений для снимка')}: ${мимо.length}. ${т('Причина')}: ${[...new Set(мимо)].map(п => т(Фото.НЕЛЬЗЯ_ФОТО[п])).join('; ')}.`));
  }
  async function показатьПамять(в, просьбы) {
    if (!записьВ(в)) return;
    const карты = просьбы.map(п => Память.карта(п, в.память, таверна())).filter(Boolean);
    const узлы = положить(в, карты, картаПамяти);
    if (право('assistantMemoryWrite') === 'allow') for (const у of узлы) await у.__правка.принять();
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
    if (право('assistantEditHud') === 'allow' && р.сессия.проверка !== true) в.сами = (async () => { for (const у of карты) await у.__правка.принять(); })();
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

function создатьОкно() {
  const окно = эл('section', 'hud-modal hud-ask-modal hud-as hud-as-win');
  окно.hidden = true;
  окно.tabIndex = -1;
  окно.setAttribute('role', 'dialog');
  окно.setAttribute('aria-label', 'Ассистент');
  окно.innerHTML = `
    <header class="hud-modal-head hud-as-bar">
      <button type="button" class="hud-as-title" aria-expanded="false" title="Сессии этого чата"><span class="hud-as-face" aria-hidden="true"></span><span class="hud-as-names"><b>Ассистент</b><small></small></span><span class="hud-as-caret" aria-hidden="true"></span></button>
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
      <div class="hud-as-drafts" hidden></div>
      <div class="hud-as-inrow"><button type="button" class="hud-as-icon hud-as-clip" aria-haspopup="menu" aria-expanded="false" aria-label="Приложить файл или блок из чата" title="Приложить файл или блок из чата">${ЗНАЧКИ.скрепка}</button><input type="file" multiple hidden tabindex="-1"><textarea class="hud-modal-text hud-ask-input" rows="1" aria-label="Вопрос ассистенту" placeholder="Спросите о сюжете или HUD"></textarea><button type="button" class="hud-ask-send"></button></div>
      <div class="hud-as-hint"><span class="hud-ask-size"></span></div>
    </div>
    <div class="hud-as-pick" role="group" aria-label="Удаление сообщений" hidden></div>
    ${['n', 'e', 's', 'w', 'ne', 'se', 'sw', 'nw'].map(к => `<i class="hud-as-grip is-${к}" data-grip="${к}" aria-hidden="true"></i>`).join('')}`;
  document.body.appendChild(окно);
  guardTouchSwipe(окно);
  const $ = (q) => окно.querySelector(q);
  W = {
    окно, шапка: $('.hud-as-bar'), сессииК: $('.hud-as-title'), лицо: $('.hud-as-face'), имя: $('.hud-as-names b'), подпись: $('.hud-as-names small'), журнал: $('.hud-as-journal-btn'), меню: $('.hud-as-gear'),
    тело: $('.hud-modal-body'), держатель: $('.hud-modal-body'), панель: $('.hud-as-panel'), ввод: $('.hud-as-compose'), выбор: $('.hud-as-pick'), весть: $('.hud-as-word'), опора: $('.hud-as-anchor'), тема: $('.hud-as-topic'), ряд: $('.hud-as-strip'), фишки: $('.hud-ask-chips'),
    вложения: $('.hud-as-drafts'), скрепка: $('.hud-as-clip'), файл: $('.hud-as-inrow input[type=file]'), поле: $('.hud-ask-input'), спросить: $('.hud-ask-send'), размер: $('.hud-ask-size'), откуда: null,
  };
  W.краяФишек = листание(W.ряд, W.фишки);
  $('.hud-as-x').addEventListener('click', спрятать);
  W.меню.addEventListener('click', () => открытьМеню());
  W.сессииК.addEventListener('click', () => { if (!W.тянули) открытьСессии(); });
  W.журнал.addEventListener('click', () => панель('изменения', W.журнал, листИзменений));

  const послать = (e) => {
    if (!Р) return;
    if (Р.занято) { if (!(e?.timeStamp < стопВиден + СТОП_НЕ_СРАЗУ)) Р.отменить(); return; }
    самОбразец(Р);
    const вопрос = W.поле.value.trim(), черновики = Р.вложения;
    if (Р.читает) { весть(т('Файл ещё читается — секунду.')); return; }
    if (!вопрос && !черновики.length) { W.поле.focus(); return; }
    закрытьПанель();
    W.поле.value = ''; расти(); запомнитьЧерновик();
    Р.вложения = []; Р.безОбразца = false; показатьВложения();
    Р.спросить(вопрос || т('Посмотри, что здесь.'), черновики);
  };
  W.спросить.addEventListener('click', послать);
  W.поле.addEventListener('input', расти);
  W.скрепка.addEventListener('click', открытьСкрепку);
  W.файл.addEventListener('change', () => { void принятьФайлы(W.файл.files); W.файл.value = ''; });
  // Ctrl+V: картинка или файл. Из Word приходят и текст, и картинка с ним — нужен текст.
  W.поле.addEventListener('paste', (e) => {
    e.stopPropagation();
    const файлы = e.clipboardData ? [...e.clipboardData.files] : [];
    if (!файлы.length || e.clipboardData.getData('text/plain')) return;
    e.preventDefault();
    void принятьФайлы(файлы);
  });
  // Перетащили файл на окно. Таверна под ним приняла бы его за карточку персонажа.
  const сФайлом = (e) => !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  for (const тип of ['dragenter', 'dragover', 'dragleave', 'drop']) окно.addEventListener(тип, (e) => {
    if (!сФайлом(e)) return;
    e.preventDefault(); e.stopPropagation();
    if (тип === 'dragleave' && e.relatedTarget && окно.contains(e.relatedTarget)) return;
    const над = тип === 'dragenter' || тип === 'dragover';
    if (над && !Р) { e.dataTransfer.dropEffect = 'none'; return; }
    окно.dataset.drop = т('Отпустите — приложу к вопросу');
    окно.classList.toggle('is-drop', над);
    if (тип === 'drop') void принятьФайлы(e.dataTransfer.files);
  });
  W.поле.addEventListener('keydown', (e) => {
    // Клавиши поля — полю: Ctrl+Enter у Таверны перегенерирует ответ.
    if (e.key !== 'Escape') e.stopPropagation();
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    // У мыши Enter отправляет, как в чате; с экранной клавиатуры — новая строка.
    if (!(e.ctrlKey || e.metaKey || мышь())) return;
    e.preventDefault();
    if (!Р || !Р.занято) послать();
  });
  // Окно не модальное: клавиши слушаем, только пока фокус в нём. У window — раньше окон под
  // ассистентом: их слушают у document, и Escape закрыл бы заодно и их.
  window.addEventListener('keydown', (e) => {
    if (окно.hidden || !окно.contains(e.target)) return;
    if (e.key === 'Escape') {
      if (e.isComposing) return;
      e.preventDefault(); e.stopPropagation();
      if (менюСкрепки()) закрытьСкрепку(true); else if (панельОткрыта) { const к = { меню: W.меню, сессии: W.сессииК, изменения: W.журнал, образец: W.скрепка }[панельОткрыта]; закрытьПанель(); к?.focus({ preventScroll: true }); } else if (Р && Р.выбор) Р.выбирать(null); else if (Р && Р.правка()?.форма.contains(e.target)) Р.правка().отказ(); else спрятать();
      return;
    }
    // Стрелки вне полей Таверна понимает как свайп ответа под окном.
    if (/^Arrow(?:Left|Right|Up|Down)$/.test(e.key) && !ввод(e.target)) { e.stopPropagation(); e.target.closest('[role="tablist"], .hud-as-add')?.__стрелка?.(e); }
  }, true);
  // Нажатие мимо закрывает панели Таверны — нажатия в этом окне не «мимо».
  for (const тип of ['mousedown', 'pointerdown', 'click']) окно.addEventListener(тип, (e) => e.stopPropagation());

  // Лёгкое чтение с телефона: абзац под пальцем подсвечен, следующее касание — гаснет.
  W.тело.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse' || !легкоЧитать()) return;
    const абзац = e.target.closest('.hud-ask-a :is(p, li)'), был = W.тело.querySelector('.is-reading');
    был?.classList.remove('is-reading');
    if (абзац && абзац !== был) абзац.classList.add('is-reading');
  });
  W.тело.addEventListener('scroll', запомнитьПрокрутку, { passive: true });
  Код.слушать(W.тело, { занято: () => !!Р?.выбор, скопировать, настройка: настройкаПоИмени, перейти: кСообщению });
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
  clearTimeout(черновикПозже);
  черновикПозже = setTimeout(() => { запомнитьЧерновик(); самОбразец(Р); }, 400);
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

// Окна картинок (photo-window.js) встают рядом с ассистентом, а не под него.
const потеснить = () => потесниться(открыто() ? W.окно.getBoundingClientRect() : null);

function разместить(заранее = false) {
  if (!W || (W.окно.hidden && заранее !== true)) return;
  поместить();
  потеснить();
}
function поместить() {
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
    if (!листом()) { запомнитьОкно(); потеснить(); return; }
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
