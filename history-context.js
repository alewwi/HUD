// hud-manager/history-context.js
// Контекст HUD для модели истории. Полный блок остаётся сценарию HUD.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { hudБлоки, заменитьHudБлоки, естьЗаглушкаHUD } from './hud-block.js?v=23.91.38-species.1';

export const ПОЛЯ_КОНТЕКСТА_ПО_УМОЛЧАНИЮ = ['sc.Dt', 'sc.T', 'sc.Wt', 'sc.At', 'sc.Md', 'cs.L', 'cs.B', 'cs.H', 'cs.G', 'cs.Rl', 'us.L', 'us.B', 'us.G'];

const СВОДКА_ИСТОРИИ = /\[HUD_SUMMARY\](?:(?!\[\/?HUD_SUMMARY\])[\s\S])*?\[\/HUD_SUMMARY\]/gi;

/** Убирает HUD-разметку и её прежние сводки из запроса прозы, сохраняя текст. */
export function убратьHUDИзКонтекстаИстории(текст) {
  const исходный = String(текст ?? '');
  const естьHUD = естьЗаглушкаHUD(исходный) || hudБлоки(исходный).length > 0;
  // Сводка не может перешагнуть другой [HUD_SUMMARY]: незакрытая (оборванная)
  // сводка иначе съела бы весь текст истории до следующей закрытой.
  const естьСводка = new RegExp(СВОДКА_ИСТОРИИ.source, 'i').test(исходный);
  if (!естьHUD && !естьСводка) return исходный;
  const безHUD = заменитьHudБлоки(исходный, '')
    .replace(СВОДКА_ИСТОРИИ, '')
    .replace(/\n{3,}/g, '\n\n').trim();
  return безHUD || '…';
}
