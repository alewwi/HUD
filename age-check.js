// hud-manager/age-check.js
//
// Возраст «24, 03.11.2000»: модель нередко ошибается в годах, хотя дата рождения
// верна. HUD показывает то, что написала модель, а при расхождении спрашивает
// игрока, что верно (render/character.js — уведомление, index.js — выбор):
//   «HUD»        — в HUD хода записываются полные годы к дню сцены;
//   «Модель»     — остаётся число модели, про это значение больше не спрашиваем;
//   «Исправить»  — редактор поля «Возраст»: сохранил — своё, отмена — как у модели.
// Выбор помним в метаданных чата (hud_age_choice) по имени и значению: модель
// написала другое — спросим снова.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

/** Полные годы к дню сцены по дате рождения в поле возраста. null — не посчитать. */
export function годыПоДате(значение, сцена) {
  const s = String(значение ?? '');
  const м = s.match(/^\s*(\d{1,3})(?![\d.])(.*?)(\d{1,2})[./](\d{1,2})[./](\d{4})/);
  const д = String(сцена ?? '').match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/);
  if (!м || !д) return null;
  const [дд, мм, гг] = [+д[1], +д[2], +д[3]], [рд, рм, рг] = [+м[3], +м[4], +м[5]];
  if (рм < 1 || рм > 12 || мм < 1 || мм > 12 || рг > гг) return null;
  const лет = гг - рг - (мм < рм || (мм === рм && дд < рд) ? 1 : 0);
  return лет < 0 ? null : { модель: +м[1], лет, исправлено: s.replace(/^(\s*)\d{1,3}/, `$1${лет}`) };
}

/** Возраст с исправленными годами; если сходится или не посчитать — как есть. */
export function возрастКДате(значение, сцена) {
  const р = годыПоДате(значение, сцена);
  return р && р.лет !== р.модель ? р.исправлено : String(значение ?? '');
}

const ключ = (имя) => String(имя || '').trim().toLowerCase();
function мета() {
  try {
    const ctx = window.SillyTavern?.getContext?.();
    return ctx && (ctx.chatMetadata || ctx.chat_metadata) || null;
  } catch (_) { return null; }
}
/** Выбор игрока для этого человека: { выбор: 'model' | 'own' | 'hud', возраст } или null. */
export function выборВозраста(имя) {
  const м = мета();
  const все = м && м.hud_age_choice;
  return все && typeof все === 'object' ? все[ключ(имя)] || null : null;
}
/** Запомнить выбор (значение — то, что теперь стоит в HUD). */
export function запомнитьВыборВозраста(имя, выбор, возраст) {
  const м = мета();
  if (!м || !ключ(имя)) return false;
  if (!м.hud_age_choice || typeof м.hud_age_choice !== 'object') м.hud_age_choice = {};
  м.hud_age_choice[ключ(имя)] = { выбор, возраст: String(возраст ?? '').trim() };
  try { const ctx = window.SillyTavern.getContext(); (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx); } catch (_) { /* сохранится со следующим */ }
  return true;
}
/** Нужно ли спрашивать: годы не сходятся и про это самое значение игрок ещё не решал. */
export function спорВозрастаПерсонажа(имя, значение, сцена) {
  const р = годыПоДате(значение, сцена);
  if (!р || р.лет === р.модель) return null;
  const в = выборВозраста(имя);
  if (в && в.возраст === String(значение ?? '').trim()) return null;
  return р;
}
