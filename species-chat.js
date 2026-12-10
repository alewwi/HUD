// Совместимость с метаданными чатов, в которых включены другие локальные настройки.
const КЛЮЧ = 'tavernosHudOmega';
const контекст = () => globalThis.SillyTavern?.getContext?.() || globalThis.window?.SillyTavern?.getContext?.();
const мета = c => c?.chatMetadata || c?.chat_metadata;

export function режимВидов() {
  return мета(контекст())?.[КЛЮЧ]?.species === 'off' ? 'off' : 'auto';
}

export function задатьРежимВидов(режим) {
  const c = контекст(), м = мета(c);
  if (!м || !(typeof c.getCurrentChatId === 'function' ? c.getCurrentChatId() : c.chatId)) return false;
  const выбор = { ...м[КЛЮЧ] };
  if (режим === 'off') выбор.species = 'off';
  else delete выбор.species;
  if (Object.keys(выбор).length) м[КЛЮЧ] = выбор;
  else delete м[КЛЮЧ];
  const сохранить = c.saveMetadata || c.saveMetadataDebounced;
  Promise.resolve(сохранить?.call(c)).catch(e => console.warn('[TavernOS HUD] выбор чата не записан', e));
  return true;
}
