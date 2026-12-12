// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
import { генераторPhoneST } from './phone-st-link.js?v=23.90.69-species.1';
import { т } from './i18n.js?v=23.90.69-species.1';

export async function создатьФото({ описание, автор, игрок, сообщение }, статус, signal, загрузить = генераторPhoneST) {
  if (!описание.trim()) throw new Error(т('Опишите, что должно быть на снимке'));
  const api = await загрузить();
  if (!api) throw new Error(т('Для генерации фото включите Phone-ST Ness Fork'));
  if (api.isImageGenAvailable && !await api.isImageGenAvailable()) throw new Error(т('Настройте генерацию изображений в Phone-ST'));
  signal.throwIfAborted();
  const ключ = 'hud-photo-' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  const отменить = () => api.cancelImageGen?.(ключ);
  signal.addEventListener('abort', отменить, { once: true });
  try {
    const src = await api.generatePostImage({
      kind: 'ig', author: автор, ak: игрок ? 'user' : 'contact:' + автор.trim().toLowerCase(),
      imgDesc: описание.trim(), mms: сообщение && !игрок,
    }, статус, ключ, { phoneApp: сообщение ? 'list' : 'gallery' });
    signal.throwIfAborted();
    if (!src || typeof src !== 'string') throw new Error(т('Генератор не вернул изображение'));
    const ответ = await fetch(src, { signal });
    if (!ответ.ok) throw new Error(т('Не удалось загрузить снимок'));
    const файл = await ответ.blob();
    if (!файл.type.startsWith('image/') || !файл.size) throw new Error(т('Генератор не вернул изображение'));
    return файл;
  } finally { signal.removeEventListener('abort', отменить); }
}

// Один запрос на карточку или черновик. Закрытие формы отменяет запрос в Phone-ST.
export async function создатьФотоВФорме(форма, параметры, принять) {
  const кнопка = форма.querySelector('[data-phone-generate]');
  if (кнопка.disabled) return;
  const статус = форма.querySelector('[data-phone-gen-status]');
  const контроллер = new AbortController();
  const текущийЧат = () => {
    const ctx = globalThis.SillyTavern?.getContext?.();
    return ctx?.chatMetadata ?? ctx?.chat_metadata;
  };
  const чат = текущийЧат();
  const доступна = () => форма.isConnected && чат === текущийЧат();
  const наблюдение = new MutationObserver(() => { if (!доступна()) контроллер.abort(); });
  наблюдение.observe(document.body, { childList: true, subtree: true });
  кнопка.disabled = true;
  статус.textContent = т('Генерирую фото…');
  try {
    const файл = await создатьФото(параметры, текст => {
      if (доступна() && typeof текст === 'string') статус.textContent = текст;
    }, контроллер.signal);
    if (доступна()) await принять(файл);
    статус.textContent = '';
  } catch (e) {
    if (доступна()) статус.textContent = String(e?.message || e);
  } finally {
    наблюдение.disconnect();
    кнопка.disabled = false;
  }
}
