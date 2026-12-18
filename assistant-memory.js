// hud-manager/assistant-memory.js
//
// Память самого ассистента: что он помнит об игроке и его привычках из чата в чат.
// Лежит в настройках HUD, а не в лорбуках и не в чате: модель истории её не видит.
// Запись действует везде или только с одним персонажем (группой).
//
// Предлагает запись и сам ассистент — карточкой; решает игрок.

import { settings } from './settings.js?v=23.90.100-species.1';
import { т } from './i18n.js?v=23.90.100-species.1';
import { записатьВЖурнал, новыйId, строкой } from './assistant-log.js?v=23.90.100-species.1';

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const копия = (v) => JSON.parse(JSON.stringify(v));

// Из render/assistant.js: { мета(), сохранитьПамять(), сохранить() }.
let с = null;
export function подключить(связь) { с = связь; }

/** Все записи, новые сверху. */
export const всё = () => (Array.isArray(settings.assistantMemory) ? settings.assistantMemory : []).filter(з => объект(з) && з.id && String(з.текст || '').trim());
export const поId = (id) => всё().find(з => з.id === id) || null;
/** С кем сейчас чат: { ключ, имя }. Без персонажа — ключ пуст. */
export function ктоСейчас(ctx) {
  if (ctx?.groupId) { const г = (ctx.groups || []).find(x => String(x.id) === String(ctx.groupId)); return { ключ: 'group:' + ctx.groupId, имя: String(г?.name || ctx.name2 || '') }; }
  const п = ctx?.characters?.[ctx.characterId];
  return { ключ: String(п?.avatar || ''), имя: String(п?.name || '') };
}
/** Что ассистент помнит здесь: общее и про этого персонажа. */
export const здесь = (ctx) => { const { ключ } = ктоСейчас(ctx); return всё().filter(з => !з.где || з.где === ключ); };

const поставить = (список) => { settings.assistantMemory = список; с?.сохранить(); };
export function добавить({ текст, где = '', имя = '' }) {
  const t = String(текст || '').trim();
  if (!t) return null;
  const з = { id: новыйId(), текст: t, где, имя: где ? имя : '', когда: Date.now() };
  поставить([з, ...всё()]);
  return з;
}
export function изменить(id, правка) {
  const з = поId(id);
  if (!з) return null;
  const новая = { ...з, ...правка };
  if (!String(новая.текст || '').trim()) return null;
  if (!новая.где) новая.имя = '';
  поставить(всё().map(x => (x.id === id ? новая : x)));
  return новая;
}
export function убрать(id) { поставить(всё().filter(з => з.id !== id)); }
export function убратьВсё() { поставить([]); }
/** Вернуть убранную запись на её место. */
export function вернуть(запись, место = 0) {
  if (!объект(запись) || поId(запись.id)) return;
  const все = всё();
  все.splice(Math.max(0, Math.min(место, все.length)), 0, запись);
  поставить(все);
}

/* --- Запрос -------------------------------------------------------------------------------- */

/** Блок запроса. номера: ['id', …] — по ним «m1» модели узнаётся обратно. */
export function блокПамяти(записи) {
  if (!записи.length) return { текст: '', номера: [] };
  return {
    текст: `<assistant_memory>\nWhat you remember about the player from all your conversations. Follow it without mentioning it.\n${записи.map((з, i) => `m${i + 1}${з.где ? ` (only with ${з.имя || 'this character'})` : ''}: ${з.текст.replace(/\s*\n\s*/g, ' ')}`).join('\n')}\n</assistant_memory>`,
    номера: записи.map(з => з.id),
  };
}

/** Предложение модели → карточка; null — нечего предлагать. */
export function карта(п, номера, ctx) {
  const m = /^m(\d+)$/i.exec(String(п.id || '').trim());
  const з = m ? поId(номера[Number(m[1]) - 1]) : null;
  const общее = { тип: 'память', почему: п.why || '', статус: 'ждёт' };
  if (п.id) {
    if (!з) return null;
    if (п.remove) return { ...общее, действие: 'забыть', id: з.id, было: з.текст, стало: '' };
    const стало = String(п.to || п.add || '').trim();
    return стало && стало !== з.текст ? { ...общее, действие: 'изменить', id: з.id, было: з.текст, стало } : null;
  }
  const текст = String(п.add || '').trim();
  if (!текст || всё().some(x => x.текст.trim().toLowerCase() === текст.toLowerCase())) return null;
  const кто = ктоСейчас(ctx), тут = п.where === 'here' && !!кто.ключ;
  return { ...общее, действие: 'запомнить', было: '', стало: текст, где: тут ? кто.ключ : '', кто };
}

/** Игрок нажал «да». → запись журнала. */
export function применить(к) {
  const запись = { вид: 'память', действие: к.действие };
  if (к.действие === 'запомнить') {
    const з = добавить({ текст: к.стало, где: к.где, имя: к.кто?.имя || '' });
    Object.assign(запись, { было: '', стало: з.текст, id2: з.id });
  } else {
    const з = поId(к.id);
    if (!з) throw new Error(т('Этой записи в памяти больше нет.'));
    if (з.текст !== к.было) throw new Error(т('Эту запись с тех пор поправили — спросите ассистента ещё раз.'));
    Object.assign(запись, { было: з.текст, стало: к.стало, id2: з.id, прежняя: копия(з), место: всё().findIndex(x => x.id === з.id) });
    if (к.действие === 'забыть') убрать(з.id); else изменить(з.id, { текст: к.стало });
  }
  const ж = записатьВЖурнал(с.мета(), { ...запись, заголовок: 'Память ассистента' });
  с.сохранитьПамять();
  return ж;
}
export async function откатить(з) {
  if (!з || з.откачено) throw new Error(т('Это уже откачено.'));
  const сейчас = поId(з.id2);
  if (з.действие === 'запомнить') {
    if (сейчас && сейчас.текст !== з.стало) throw new Error(т('Эту запись с тех пор поправили — откат затёр бы новое.'));
    if (сейчас) убрать(з.id2);
  } else if (з.действие === 'забыть') вернуть(з.прежняя, з.место);
  else {
    if (!сейчас) throw new Error(т('Этой записи в памяти больше нет.'));
    if (сейчас.текст !== з.стало) throw new Error(т('Эту запись с тех пор поправили — откат затёр бы новое.'));
    изменить(з.id2, { текст: з.было });
  }
  з.откачено = Date.now();
  с.сохранитьПамять();
  return { пропущено: 0 };
}

export const ПРАВИЛА_ПАМЯТИ = `memory — your own notes about the player, kept between all chats (<assistant_memory>, if there are any). When the player says to remember or forget something, or plainly tells a lasting preference or a fact about themselves that you will need in other conversations, offer to write it: {"add":"one short sentence in the player's language","where":"everywhere"}. "where":"here" — if it only matters with this character. To correct a note: {"id":"m2","to":"new text"}; to drop it: {"id":"m2","remove":true}.
- At most two at a time, and only what will still be true next month. What happens in the story is not for your memory: the HUD and lorebooks keep it. Do not offer what is already there. The player decides: never say you have remembered it.
`;
