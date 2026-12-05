// hud-manager/detail-boost.js
//
// «Подробно» (settings.detailBoost: 'off' | 'hud' | 'reply' | 'all').
// Некоторые модели со временем начинают писать скомканно: одно сухое
// предложение в поле HUD, короткий пересказ вместо сцены. Настройка просит
// раскрывать, но не выдумывать:
//   - правилоПодробностиHUD — строка в правилах инструкции HUD (prompt.js);
//   - ПРАВИЛО_ОТВЕТА_ПОДРОБНО — отдельная вставка к каждому обычному ответу
//     персонажа, в любом режиме HUD, как правило «антивсезнания» (index.js).
// Тексты постоянные: кэш KoboldCpp и провайдеров не сбивается.
//
// Модуль чистый: ничего не знает о Таверне и DOM (его гоняют юнит-тесты).
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

/** Ключ вставки расширения в Таверне. */
export const КЛЮЧ_ПОДРОБНОСТИ = 'tavernos_reply_detail';

export const РЕЖИМЫ_ПОДРОБНОСТИ = ['off', 'hud', 'reply', 'all'];

/** Режим из настроек; неизвестное значение — выключено. */
export function режимПодробности(s) {
  const р = s && s.detailBoost;
  return РЕЖИМЫ_ПОДРОБНОСТИ.includes(р) ? р : 'off';
}

export const подробныйHUD = (s) => ['hud', 'all'].includes(режимПодробности(s));
export const подробныйОтвет = (s) => ['reply', 'all'].includes(режимПодробности(s));

/** К правилам инструкции HUD (строка начинается с переноса). */
// Числа, а не «полно и богато»: на прилагательные модели (Gemini) отвечали
// той же одной фразой. Длины — как в HUD, которые ей нравились (её чат,
// gemini argon: Th ~180 знаков, D ~300, K ~280, B ~170). Описания полей «in a phrase» правит подробнееОписания
// ниже, а напоминание НАПОМИНАНИЕ_HUD_ПОДРОБНО стоит в самом конце инструкции.
export const ПРАВИЛО_HUD_ПОДРОБНО = '\n- 📝 DETAIL (the player asked for it in the settings): write every free-text field of the HUD out in full, never as a clipped phrase. '
  + 'Lengths to aim for in each character: the thought (Th) about 150-250 characters; hidden subtext (D), expectation vs reality (Ex) and key thoughts (K, all items together) about 250-400 characters each; body and mind (B), physiology (Ph) and health (H) about 150-250 characters each; any other free text — plans, descriptions, notes — at least 2-3 full, concrete sentences: what exactly, how it shows, why, the nuances. '
  + 'Each list item is a full clause of 8-20 words, not a single word or tag. '
  + 'Short fragments in the LAST HUD are not a style to keep: do not imitate their brevity. A field the last HUD holds as a clipped phrase is written out in full this turn even if nothing changed in it (instead of "nc"); after that "nc" works as usual. '
  + 'Detail means unfolding what the story already holds: never invent facts, events, people, objects or feelings the story does not give. '
  + 'Codes, numbers, dates, names, labels sized in exact words (like "in 1-3 words" or "in a word or two") and fixed formats stay exactly as specified.';

/** Последней строкой инструкции: конец модель помнит лучше середины. */
export const НАПОМИНАНИЕ_HUD_ПОДРОБНО = '\n\n📝 DETAIL is on: before you finish, check every free-text field of your HUD — Th about 150-250 characters, D, Ex and K about 250-400, B, Ph and H about 150-250, other free text at least 2-3 full sentences, list items full clauses. A one-phrase field means the HUD is not done yet. Unfold only what the story holds; codes, numbers and labels stay short.';

// Описания полей «в фразе» говорят модели прямо у поля писать коротко, и
// местное указание побеждает общее правило. С «Подробно» их размер — полные
// предложения. «in a word or two» и «N-M words» — это ярлыки (настроение
// питомца, отношение одним словом), их не трогаем.
const РАЗМЕРЫ_ПОДРОБНО = [
  ['in a phrase or two', 'in two or three full sentences'],
  ['in a phrase', 'in one or two full sentences'],
  ['one short line', 'one or two full sentences'],
];
export function подробнееОписания(p) {
  let out = String(p || '');
  for (const [было, стало] of РАЗМЕРЫ_ПОДРОБНО) out = out.split(было).join(стало);
  return out;
}

/** Отдельная вставка к ответу персонажа. */
export const ПРАВИЛО_ОТВЕТА_ПОДРОБНО = '[Detail rule for this reply] Write the reply full and unhurried, not a short dry summary: '
  + 'unfold actions, gestures, sensations, surroundings, thoughts shown through behaviour and dialogue in several developed paragraphs; '
  + 'give each moment room instead of rushing past it. '
  + 'Length comes from the depth of what is already happening — never from invented events, padding or repetition.';
