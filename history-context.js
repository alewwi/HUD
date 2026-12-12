// hud-manager/history-context.js
// Контекст HUD для модели истории. Полный блок остаётся сценарию HUD.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { hudБлоки, заменитьHudБлоки } from './hud-block.js?v=23.90.68-species.1';

export const ПОЛЯ_КОНТЕКСТА_ПО_УМОЛЧАНИЮ = ['sc.Dt', 'sc.T', 'sc.Wt', 'sc.At', 'sc.Md', 'cs.L', 'cs.B', 'cs.H', 'cs.G', 'cs.Rl', 'us.L', 'us.B', 'us.G'];

/** Убирает HUD-разметку и её прежние сводки из запроса прозы, сохраняя текст. */
export function убратьHUDИзКонтекстаИстории(текст) {
  const исходный = String(текст ?? '');
  const естьHUD = hudБлоки(исходный).length > 0;
  const естьСводка = /\[HUD_SUMMARY\][\s\S]*?\[\/HUD_SUMMARY\]/i.test(исходный);
  if (!естьHUD && !естьСводка) return исходный;
  const безHUD = заменитьHudБлоки(исходный, '')
    .replace(/\[HUD_SUMMARY\][\s\S]*?\[\/HUD_SUMMARY\]/gi, '')
    .replace(/\n{3,}/g, '\n\n').trim();
  return безHUD || '…';
}
