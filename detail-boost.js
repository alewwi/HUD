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
export const ПРАВИЛО_HUD_ПОДРОБНО = '\n- 📝 DETAIL: write every text field of the HUD fully and richly — not one dry clipped phrase but an unfolded description: '
  + 'where a description says "in a phrase" or "a few words", write one or two full, concrete sentences — what exactly, how it shows, why, the nuances. '
  + 'Each list item is a developed thought, not a single word. '
  + 'Detail means unfolding what the story already holds: never invent facts, events, people, objects or feelings the story does not give. '
  + 'Codes, numbers, dates, names, labels sized in exact words (like "in 1-3 words") and fixed formats stay exactly as specified.';

/** Отдельная вставка к ответу персонажа. */
export const ПРАВИЛО_ОТВЕТА_ПОДРОБНО = '[Detail rule for this reply] Write the reply full and unhurried, not a short dry summary: '
  + 'unfold actions, gestures, sensations, surroundings, thoughts shown through behaviour and dialogue in several developed paragraphs; '
  + 'give each moment room instead of rushing past it. '
  + 'Length comes from the depth of what is already happening — never from invented events, padding or repetition.';
