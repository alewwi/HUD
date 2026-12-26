// hud-manager/date-moves.js
//
// Игрок передвинул дату сцены (✎ или ассистент): 13 сентября стало 18 октября.
// В тексте хода дата новая, а то, что HUD успел записать прежним числом, —
// «когда этот факт появился» (memory-age.js), — оставалось в сентябре, и модель
// читала «5 weeks ago» про вчерашнее. Счетам «Дома» это не нужно: сроки до дня,
// когда жильё записано в чат, долгом и так не считаются (home-logic.js, доЗаписи).
//
// Отсюда берут, какое число каким стало. Перенос считается, только если прежней
// даты в чате больше нет ни у одного хода: иначе записи могут быть её.

import { разобратьХод } from './render/carryover.js?v=23.91.23-species.1';
import { parseSceneDate } from './history-analyzer.js?v=23.91.23-species.1';

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const ПУТЬ_ДАТЫ = '["sc","Dt"]';
const изПравки = (s) => { try { return parseSceneDate(JSON.parse(s)); } catch (_) { return null; } };
const датаХода = (m) => { try { const d = разобратьХод(m); return d && d.scene ? parseSceneDate(d.scene['Дата'] || d.scene.Dt) : null; } catch (_) { return null; } };

/** Есть ли в чате ход с такой датой сцены. */
export const естьДата = (чат, дата) => Array.isArray(чат) && чат.some(m => m && !m.is_user && датаХода(m) === дата);

/** Map: прежняя дата (UTC, мс) → новая. Пустая, если дат не двигали. */
export function переносыДат(чат) {
  const итог = new Map();
  if (!Array.isArray(чат)) return итог;
  for (const m of чат) {
    const все = m && !m.is_user && m.extra && m.extra.tavernosHudEdits;
    if (!объект(все)) continue;
    // Правка лежит под номером варианта ответа, а номера могли съехать: сверяем
    // с датой, которая стоит в тексте сейчас.
    for (const по of Object.values(все)) {
      const з = объект(по) ? по[ПУТЬ_ДАТЫ] : null;
      if (!объект(з)) continue;
      const было = изПравки(з.было), стало = изПравки(з.стало);
      if (Number.isFinite(было) && Number.isFinite(стало) && было !== стало && датаХода(m) === стало) итог.set(было, стало);
    }
  }
  if (итог.size) for (const m of чат) { if (m && !m.is_user) итог.delete(датаХода(m)); if (!итог.size) break; }
  return итог;
}
