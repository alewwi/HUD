// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Справка для промпта фото: карточка, персона и лорбуки — по галкам раздела
// «Кто пишет промпт». Читаются теми же помощниками, что у ассистента и музыки,
// и уходят целиком: ни символы, ни токены здесь не режутся.
import { settings } from './settings.js?v=23.91.21-species.1';
import { участникиГруппы } from './group-cards.js?v=23.91.21-species.1';
import { записиКниг } from './render/lore-share.js?v=23.91.21-species.1';
import { оценкаТокенов } from './token-budget.js?v=23.91.21-species.1';
import { лимитИгрока } from './utils.js?v=23.91.21-species.1';

const ЗАПАС = 4096;
/** Лимит ответа текстовой модели; 0 — «как в Таверне», число берёт photo-engine.js. */
export const лимитПромпта = (s = settings) => {
  return лимитИгрока(s.photoMaxTokens, ЗАПАС);
};
/** Сколько слов просить в промпте картинки: число игрока, 0 — модель решает сама. */
export const словПромпта = (s = settings) => лимитИгрока(s.photoPromptWords, 120);
export const ЗАПАС_ПРОМПТА = ЗАПАС;

const профили = ctx => { const п = ctx?.extensionSettings?.connectionManager?.profiles; return Array.isArray(п) ? п : null; };
/** Профиль для промпта фото. Не выбран или удалён — тот, что у HUD. Список ещё не загружен — верим настройке. */
export function профильФото(ctx, s = settings) {
  const id = String(s.photoProfileId || ''), все = профили(ctx);
  if (id && (!все || все.some(п => String(п?.id) === id))) return id;
  return s.regenProfileId || '';
}

const книгиФото = () => (Array.isArray(settings.photoLorebooks) ? settings.photoLorebooks.filter(Boolean) : []);
const имяБлока = s => String(s || '').replace(/[<>"&]/g, ' ').trim();

/**
 * Блоки справки для вопросПромпта. ключи — текст снимка: по нему и двум
 * последним сообщениям срабатывают записи лорбуков, как у музыки.
 * лорбуки — лорбукиДляАссистента из index.js: только включённые записи.
 */
export async function контекстФото(ctx, { лорбуки = null, ключи = '' } = {}) {
  const книги = книгиФото(), блоки = [];
  if (!ctx || !(settings.photoIncludeCard === true || settings.photoIncludePersona === true || книги.length)) return блоки;
  // Помощники ассистента тяжёлые: без галок и книг они не нужны, поэтому грузятся здесь.
  const [А, { раскрыть, безМакросов }] = await Promise.all([import('./render/assistant.js?v=23.91.21-species.1'), import('./assistant-request.js?v=23.91.21-species.1')]);
  if (settings.photoIncludeCard === true) {
    // В группе на снимке может быть любой участник — карточки всех.
    const группа = участникиГруппы(ctx);
    const карты = группа.length
      ? группа.map(у => А.карточкаПерсонажа({ ...ctx, characterId: у.id, name2: ctx.characters[у.id]?.name || ctx.name2 }))
      : [А.карточкаПерсонажа(ctx)];
    for (const к of карты) if (к) блоки.push(`<character_card name="${имяБлока(к.name)}">\n${безМакросов(к.text)}\n</character_card>`);
  }
  if (settings.photoIncludePersona === true) {
    const персона = А.персонаИгрока(ctx);
    if (персона) блоки.push(`<user_persona name="${имяБлока(ctx.name1)}">\n${безМакросов(персона)}\n</user_persona>`);
  }
  if (книги.length && typeof лорбуки === 'function') {
    const чат = Array.isArray(ctx.chat) ? ctx.chat : [];
    const текст = [ключи, ...А.последниеСообщения(чат, чат.length - 1, 2).map(с => с.text)].filter(Boolean).join('\n');
    // Без лорбуков снимок всё равно можно нарисовать: сбой чтения его не отменяет.
    let записи = [];
    try { записи = записиКниг(await лорбуки(книги, текст, settings.photoLoreAll === true)); }
    catch (e) { console.warn('[TavernOS HUD] фото: лорбуки', e); }
    for (const к of записи) блоки.push(`<lorebook name="${имяБлока(к.name)}">\n${к.entries.map(з => безМакросов(раскрыть(ctx, з))).join('\n\n')}\n</lorebook>`);
  }
  return блоки;
}

/** Сколько токенов справка добавит к запросу — для строки в настройках. */
export const весСправки = блоки => (блоки.length ? оценкаТокенов(блоки.join('\n\n')) : 0);
