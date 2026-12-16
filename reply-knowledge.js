// hud-manager/reply-knowledge.js
//
// «Антивсезнание» (settings.antiOmniscience) — про ответ персонажа, а не про
// сам HUD. Сильная модель читает всё, что лежит в запросе, и старается это
// использовать: мысли героев, скрытый подтекст, секреты с пометкой «кто не
// знает», мысли игрока. Отсюда герои, которые читают мысли и подозревают
// тайны на пустом месте. Здесь три части:
//   1. правилоЗнания — отдельное правило к каждому обычному ответу персонажа,
//      в любом режиме HUD (index.js ставит его вставкой расширения Таверны);
//   2. ПОРЯДОК_ОТВЕТА — к задаче инструкции, когда HUD пишется вместе с
//      ответом: сначала ответ, будто HUD нет, потом HUD (prompt.js);
//   3. пометки «чьё это знание» — у снимка прошлого HUD (prompt.js) и у
//      личных пунктов сводок [HUD_SUMMARY] (summary-fields.js, index.js).
//
// Модуль чистый: ничего не знает о Таверне и DOM (его гоняют юнит-тесты).
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

/** Ключ вставки расширения в Таверне. */
export const КЛЮЧ_ПРАВИЛА_ЗНАНИЯ = 'tavernos_reply_knowledge';

/** Включено ли (по умолчанию — да). */
export const антивсезнание = (s) => !!s && s.antiOmniscience !== false;

/**
 * Правило к ответу персонажа. Текст постоянный (кэш KoboldCpp и провайдеров
 * не сбивается): меняется только имя игрока.
 */
export function правилоЗнания(имяИгрока) {
  const и = String(имяИгрока || '').trim() || '{{user}}';
  return '[Knowledge rule for this reply] Characters know only what they saw, heard or were told in the story, or could honestly work out from it. '
    + "Nobody learns another person's thoughts, feelings, plans, secrets or private messages without a believable way of learning them. "
    + `${и}'s thoughts and intentions are unknown to everyone: characters react only to what ${и} says aloud and does — thoughts written in ${и}'s message are heard by no one. `
    + 'A secret stays hidden from a person until the story reveals it to them. '
    + 'Nobody suspects, guesses or "senses" hidden things without a real clue in the scene. '
    + "[HUD] and [HUD_SUMMARY] blocks are the author's backstage notes: everything in them keeps the story consistent and the characters true to themselves, while the characters act on what they could know.";
}

/** К задаче инструкции, когда HUD пишется вместе с ответом. */
// Сначала ответ, будто HUD нет, — но всё содержание HUD в голове, как у
// стороннего наблюдателя, знающего всё. Без списков и запретов: любой
// перечень модель читает как «важно только это».
export const ПОРЯДОК_ОТВЕТА = ' Write the reply first, as if the HUD were not on the page, keeping everything in the HUD in mind, like an outside observer who knows it all. Characters act on what they could know. Fill the HUD after the reply.';

/** К снимку прошлого HUD: для прозы это закулисье. */
export function закулисьеСнимка() {
  return '\nFor the prose this copy is backstage: all of it keeps the story consistent, while each character acts on what they could know.';
}

// Пометки у личных пунктов сводки. Метки русские — переводит т() сводки.
const ТОЛЬКО_САМ = 'закулисье: знает только сам';
const НЕ_В_СЦЕНЕ = 'закулисье: в сцене не знают';
const ПОСВЯЩЁННЫЕ = 'знают только посвящённые';
export const ПОМЕТКИ_ЗНАНИЯ = [ТОЛЬКО_САМ, НЕ_В_СЦЕНЕ, ПОСВЯЩЁННЫЕ];

/** Пометка пункта сводки «раздел.поле» или '' — пункт не личный. */
export function пометкаЗнания(путь) {
  const [раздел, поле] = String(путь || '').split('.');
  if (['Th', 'K', 'Ex', 'D'].includes(поле) && ['cs', 'us', 'bb', 'pet'].includes(раздел)) return ТОЛЬКО_САМ;
  if (['dy.tx', 'dy.ab', 'bd.tx', 'dr.tx'].includes(путь)) return ТОЛЬКО_САМ;
  if (путь === 'mw.tx' || путь === 'mw.kn') return НЕ_В_СЦЕНЕ;
  // Недопонимание: версию каждого знает только он сам — другой её не слышал.
  if (путь === 'me.sec' || путь === 'me.mis') return ПОСВЯЩЁННЫЕ;
  return '';
}

/** Имена тех, кто знает секрет, из разобранного HUD (knows: строки или {n}). */
export function знающиеСекрет(секрет) {
  const сырые = секрет && (секрет.knows ?? секрет.knw);
  const список = Array.isArray(сырые) ? сырые : typeof сырые === 'string' ? сырые.split(/[;,]/) : [];
  return список.map(x => (x && typeof x === 'object' ? (x.n ?? x.name ?? x['Имя'] ?? '') : x))
    .map(x => String(x ?? '').trim()).filter(x => x && !/^(empty|none|нет|никто|—|-)$/i.test(x));
}
