// hud-manager/render/family-asks.js
//
// Ответы игрока для генеалогического дерева: модель зовёт человека «дядей»
// или «тётей», а чьи они брат или сестра, в HUD не сказано. Игрок отвечает
// один раз — ответ живёт в метаданных чата: «брат Лины» вписывает его в
// дерево навсегда, «не родня» — и дальше не спрашиваем, и не рисуем.

import { сохранитьМету } from '../chat-save.js?v=23.91.44-species.1';

const КЛЮЧ = 'tavernosHudFamily';

function контекстST() {
  try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; }
}
function хранилище() {
  const ctx = контекстST();
  const мета = ctx && (ctx.chatMetadata || ctx.chat_metadata);
  if (!мета) return null;
  if (!мета[КЛЮЧ] || typeof мета[КЛЮЧ] !== 'object') мета[КЛЮЧ] = {};
  if (!мета[КЛЮЧ].дяди || typeof мета[КЛЮЧ].дяди !== 'object') мета[КЛЮЧ].дяди = {};
  return мета[КЛЮЧ];
}
function сохранить() {
  const ctx = контекстST();
  try { сохранитьМету(ctx); } catch (_) {}
}
const ключИмени = (имя) => String(имя || '').trim().toLowerCase();

/** Все ответы этого чата: [{ имя, родня }] или [{ имя, нет: true }]. */
export function ответыПроДядей() {
  // Только чтение: живые детали спрашивают каждый ход — пустую запись в чат не кладём.
  const ctx = контекстST();
  const д = (ctx?.chatMetadata || ctx?.chat_metadata)?.[КЛЮЧ]?.дяди;
  return д && typeof д === 'object' ? Object.values(д).filter(о => о && о.имя) : [];
}

/** родня — имя того, чей он брат или сестра; пусто — «не родня». */
export function ответитьПроДядю(имя, родня) {
  const х = хранилище(), к = ключИмени(имя);
  if (!х || !к) return false;
  х.дяди[к] = родня ? { имя: String(имя).trim(), родня: String(родня).trim() } : { имя: String(имя).trim(), нет: true };
  сохранить();
  return true;
}

/** Забыть ответ — HUD снова спросит. */
export function забытьПроДядю(имя) {
  const х = хранилище(), к = ключИмени(имя);
  if (!х || !х.дяди[к]) return false;
  delete х.дяди[к];
  сохранить();
  return true;
}

// Черновик окна «Семейное дерево»: пока окно свёрнуто, рисунок показывает ещё не
// сохранённое. Действует только на время одной сборки, в чат не попадает.
let черновик = null;
export function сЧерновиком(дерево, собрать) {
  черновик = дерево || null;
  try { return собрать(); } finally { черновик = null; }
}

export function правкиДерева() {
  const ctx = контекстST();
  const д = черновик || (ctx?.chatMetadata || ctx?.chat_metadata)?.[КЛЮЧ]?.дерево;
  return { люди: Array.isArray(д?.люди) ? д.люди : [], связи: Array.isArray(д?.связи) ? д.связи : [] };
}

// Ручные связи игрока (не запреты): по ним дерево рисуется и без связей в HUD.
export function естьРучныеСвязи() {
  return правкиДерева().связи.some(с => с && с.роль);
}
// Дерево в этом чате уже правили — вместо «Создать» показываем обычный вход.
export function деревоПравили() {
  const д = правкиДерева();
  return д.люди.length > 0 || д.связи.length > 0;
}

// Не даём открытому окну перенести правку в другой чат.
export function записьДерева() {
  const ctx = контекстST(), id = ctx?.getCurrentChatId?.();
  const мета = ctx?.chatMetadata || ctx?.chat_metadata;
  const было = JSON.stringify(правкиДерева());
  return async дерево => {
    const сейчас = контекстST();
    if (!мета || мета !== (сейчас?.chatMetadata || сейчас?.chat_metadata) ||
        id !== сейчас?.getCurrentChatId?.() || было !== JSON.stringify(правкиДерева()))
      throw Error('Чат или дерево изменились. Откройте редактор заново.');
    const х = хранилище(), прежнее = х.дерево;
    х.дерево = дерево;
    try {
      await (сейчас.saveMetadata || сейчас.saveMetadataDebounced).call(сейчас);
    } catch (err) {
      if (х.дерево === дерево) х.дерево = прежнее;
      throw err;
    }
  };
}
