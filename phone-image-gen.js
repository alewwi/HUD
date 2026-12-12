// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
import { генераторPhoneST } from './phone-st-link.js?v=23.90.71-species.1';
import { т } from './i18n.js?v=23.90.71-species.1';

import { namesLikelySame } from './names.js?v=23.90.71-species.1';
import { flattenFieldValue, снятьЗаглушки } from './utils.js?v=23.90.71-species.1';
import { фотоПоИмени } from './avatars.js?v=23.90.71-species.1';

// Снимок получает только явно выбранные детали, без истории чата.
export function параметрыКадра({ описание, автор, игрок, сообщение, адресатИгрок = false, окружение = '', имя = '', внешность = '', одежда = '' }) {
  const детали = [описание.trim()];
  if (окружение.trim()) детали.push('Surroundings: ' + окружение.trim());
  const облик = [внешность.trim(), одежда.trim() && 'Clothing: ' + одежда.trim()].filter(Boolean).join('; ');
  if (облик) детали.push((имя.trim() || 'Subject') + ': ' + облик);
  const фон = окружение.trim() && !облик;
  return {
    kind: 'ig', author: автор, ak: игрок ? 'user' : 'contact:' + автор.trim().toLowerCase(),
    imgDesc: детали.join('\n'), mms: Boolean(сообщение && !игрок && адресатИгрок),
    ...(фон ? { blog: true, framing: 'Photo of the surroundings, photographer behind the camera. Show only the described subjects' } : {}),
  };
}

const метаФото = () => {
  const ctx = globalThis.SillyTavern?.getContext?.();
  return ctx?.chatMetadata ?? ctx?.chat_metadata;
};

// Поле показываем на границе Phone-ST и провайдера, один раз до повторных попыток.
function правкаПромпта(текст, signal, исходный = false) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const окно = document.createElement('dialog');
    окно.className = 'hud-shot-review';
    const добавить = (tag, label) => {
      const el = document.createElement(tag);
      el.textContent = т(label);
      окно.append(el);
      return el;
    };
    const заголовок = исходный ? 'Описание до обработки в Phone-ST' : 'Промпт перед генерацией';
    окно.setAttribute('aria-label', т(заголовок));
    добавить('strong', заголовок);
    добавить('small', исходный ? 'Эта версия Phone-ST не показывает готовый промпт. После подтверждения она дополнит описание.' : 'Проверьте текст. Настройки стиля и референсы могут передаваться отдельно.');
    const поле = добавить('textarea', '');
    поле.setAttribute('aria-label', т(заголовок));
    поле.value = текст;
    const отмена = добавить('button', 'Отмена');
    const готово = добавить('button', 'Сгенерировать');
    отмена.type = готово.type = 'button';
    готово.className = 'menu_button';
    const предупреждение = добавить('small', 'Введите промпт на английском языке без кириллицы.');
    поле.before(предупреждение);
    поле.oninput = () => {
      const ошибка = !исходный && (!/[a-z]/i.test(поле.value) || /\p{Script=Cyrillic}/u.test(поле.value));
      предупреждение.hidden = !ошибка;
      готово.disabled = ошибка || !поле.value.trim();
    };
    поле.oninput();
    const закрыть = () => окно.close();
    отмена.onclick = закрыть;
    готово.onclick = () => окно.close('ok');
    окно.onclose = () => {
      signal.removeEventListener('abort', закрыть);
      окно.remove();
      if (окно.returnValue === 'ok' && !signal.aborted) resolve(поле.value.trim());
      else reject(new DOMException(т('Генерация отменена'), 'AbortError'));
    };
    document.body.append(окно);
    try { окно.showModal(); } catch (e) { окно.remove(); reject(e); return; }
    signal.addEventListener('abort', закрыть, { once: true });
    поле.focus();
  });
}

export function обликКадра(данные, имя, игрок) {
  const люди = [...(данные?.characters || [])];
  if (данные?.user && игрок) люди.push({ ...данные.user, Имя: игрок });
  const ключ = s => String(s || '').trim().toLowerCase();
  if (!ключ(имя)) return {};
  let список = люди.filter(c => c?.Имя && ключ(c.Имя) === ключ(имя));
  if (!список.length) список = люди.filter(c => c?.Имя && namesLikelySame(c.Имя, имя));
  if (список.length !== 1) return {};
  const c = список[0];
  const читать = v => снятьЗаглушки(flattenFieldValue(v)).trim();
  return { лицо: читать(c.Внешность ?? c.Ap), одежда: читать(c.Одежда ?? c.C) };
}

export function показатьДеталиКадра(кнопка, отправитель, данные, игрок) {
  const форма = кнопка.closest('.hud-message-photo-action, .hud-uc-sheet, .hud-pgl-item');
  if (!форма) return;
  let блок = форма.querySelector('.hud-shot-options');
  if (блок) {
    блок.hidden = !блок.hidden;
    кнопка.setAttribute('aria-expanded', String(!блок.hidden));
    return;
  }
  const телефон = кнопка.closest('.hud-phone-emulator');
  const чат = метаФото();
  const автор = форма.dataset.shotAuthor || (форма.matches('.hud-pgl-item') ? телефон?.dataset.phoneOwner : отправитель);
  блок = document.createElement('div');
  блок.className = 'hud-shot-options';
  кнопка.after(блок);
  кнопка.setAttribute('aria-expanded', 'true');
  function поле(tag, label) {
    const обёртка = document.createElement('label');
    обёртка.textContent = т(label);
    const el = document.createElement(tag);
    обёртка.append(el);
    блок.append(обёртка);
    return el;
  }
  const фон = поле('input', 'Добавить окружение из этой карточки HUD');
  фон.type = 'checkbox';
  const где = поле('textarea', 'Место, время и погода');
  где.value = телефон?.dataset.shotScene || '';
  где.parentElement.hidden = true;
  фон.onchange = () => { где.parentElement.hidden = !фон.checked; };
  const имя = поле('input', 'Кто в кадре');
  имя.value = автор || '';
  const лицо = поле('textarea', 'Внешность или теги для генератора');
  const наряд = поле('textarea', 'Одежда на этом снимке');
  function взять(label, куда, ключ) {
    const кнопка = document.createElement('button');
    кнопка.type = 'button';
    кнопка.textContent = т(label);
    кнопка.onclick = () => {
      const значение = обликКадра(данные, имя.value, игрок)[ключ];
      if (!значение) return;
      if (куда.value.trim() && куда.value !== значение && !confirm(т('Заменить содержимое поля данными HUD?'))) return;
      куда.value = значение;
      куда.focus();
    };
    куда.parentElement.after(кнопка);
    return кнопка;
  }
  const взятьЛицо = взять('Внешность из HUD', лицо, 'лицо');
  const взятьНаряд = взять('Одежда из HUD', наряд, 'одежда');
  const просмотр = поле('input', 'Проверить промпт перед генерацией');
  просмотр.type = 'checkbox';
  const подсказка = document.createElement('small');
  подсказка.textContent = т('Подготовка промпта в Phone-ST может потребовать платного запроса к текстовой модели.');
  блок.append(подсказка);
  const заметка = document.createElement('small');
  заметка.textContent = т('Если внешность и одежда пусты, имя не добавляется. Для NovelAI можно вписать теги через запятую.');
  блок.append(заметка);
  const ключ = () => 'name:' + имя.value.trim().toLowerCase();
  const фото = document.createElement('img');
  фото.alt = т('Аватарка HUD');
  const читать = document.createElement('button');
  читать.type = 'button';
  читать.textContent = т('Описать аватарку через Phone-ST');
  const статус = document.createElement('small');
  статус.setAttribute('role', 'status');
  блок.append(фото, читать, статус);
  const сохранить = поле('input', 'Запомнить для этого имени в чате. Описание подставится при открытии деталей кадра.');
  сохранить.type = 'checkbox';
  const обновить = () => {
    const доступно = обликКадра(данные, имя.value, игрок);
    взятьЛицо.disabled = !доступно.лицо;
    взятьНаряд.disabled = !доступно.одежда;
    наряд.value = '';
    const src = имя.value.trim() && фотоПоИмени(имя.value.trim());
    фото.hidden = читать.hidden = !src;
    if (src) фото.src = src;
    else фото.removeAttribute('src');
    лицо.value = чат?.tavernosPhotoLooks?.[ключ()] || '';
    сохранить.checked = !!лицо.value;
    статус.textContent = '';
  };
  имя.onchange = обновить;
  обновить();
  читать.onclick = async () => {
    if (!фото.complete || !фото.naturalWidth) { статус.textContent = т('Не удалось загрузить снимок'); return; }
    if (!confirm(т('Отправить показанную аватарку модели зрения Phone-ST? Запрос может быть платным. Проверьте описание перед генерацией.'))) return;
    читать.disabled = имя.disabled = лицо.disabled = взятьЛицо.disabled = true;
    статус.textContent = т('Читаю аватарку…');
    try {
      const canvas = document.createElement('canvas');
      const масштаб = Math.min(1, 512 / Math.max(фото.naturalWidth, фото.naturalHeight));
      canvas.width = Math.max(1, Math.round(фото.naturalWidth * масштаб));
      canvas.height = Math.max(1, Math.round(фото.naturalHeight * масштаб));
      canvas.getContext('2d').drawImage(фото, 0, 0, canvas.width, canvas.height);
      const api = await генераторPhoneST();
      if (!блок.isConnected || метаФото() !== чат) return;
      const текст = await api?.describeImage?.(canvas.toDataURL('image/jpeg', .9));
      if (!текст?.trim()) throw new Error();
      лицо.value = текст.trim();
      статус.textContent = т('Оставьте только нужные черты внешности, уберите фон и одежду с аватарки.');
    } catch {
      статус.textContent = т('Не удалось описать аватарку. Проверьте модель зрения Phone-ST или введите теги вручную.');
    } finally { взятьЛицо.disabled = !обликКадра(данные, имя.value, игрок).лицо; читать.disabled = имя.disabled = лицо.disabled = false; }
  };
  блок.выбор = () => ({
    просмотр: просмотр.checked, одежда: наряд.value.trim(), окружение: фон.checked ? где.value.trim() : '', имя: имя.value.trim(), внешность: лицо.value.trim(), сохранить: сохранить.checked,
  });
  блок.запомнить = ({ имя, внешность, сохранить }) => {
    if (!чат || чат !== метаФото() || !имя || !сохранить) return;
    const id = 'name:' + имя.toLowerCase();
    чат.tavernosPhotoLooks ??= {};
    if (внешность) чат.tavernosPhotoLooks[id] = внешность;
    else delete чат.tavernosPhotoLooks[id];
    const ctx = globalThis.SillyTavern.getContext();
    ctx.saveMetadataDebounced?.();
  };
}

export async function создатьФото(параметры, статус, signal, загрузить = генераторPhoneST) {
  const { описание, сообщение } = параметры;
  if (!описание.trim()) throw new Error(т('Опишите, что должно быть на снимке'));
  const api = await загрузить();
  if (!api) throw new Error(т('Для генерации фото включите Phone-ST Ness Fork'));
  if (api.isImageGenAvailable && !await api.isImageGenAvailable()) throw new Error(т('Настройте генерацию изображений в Phone-ST'));
  signal.throwIfAborted();
  const ключ = 'hud-photo-' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  const отменить = () => api.cancelImageGen?.(ключ);
  signal.addEventListener('abort', отменить, { once: true });
  try {
    const post = параметрыКадра(параметры);
    const options = { hudEnglishPrompt: true, phoneApp: сообщение ? 'list' : 'gallery' };
    if (параметры.просмотр) {
      if (api.supportsPromptReview) options.reviewImagePrompt = (prompt, abort) =>
        правкаПромпта(prompt, abort ? AbortSignal.any([signal, abort]) : signal);
      else post.imgDesc = await правкаПромпта(post.imgDesc, signal, true);
    }
    if (!api.supportsHudEnglishPrompt && /\p{Script=Cyrillic}/u.test(post.imgDesc)) throw new Error(т('Обновите Phone-ST для перевода описания в английский промпт. Генерация остановлена.'));
    signal.throwIfAborted();
    const src = await api.generatePostImage(post, статус, ключ, options);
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
  const блок = форма.querySelector('.hud-shot-options');
  if (блок?.querySelector('textarea:disabled')) return;
  const выбор = блок?.выбор?.() || {};
  const адресатИгрок = !!форма.closest('[data-shot-player-chat="1"]');
  const контроллер = new AbortController();
  const чат = метаФото();
  const доступна = () => форма.isConnected && чат === метаФото();
  const наблюдение = new MutationObserver(() => { if (!доступна()) контроллер.abort(); });
  наблюдение.observe(document.body, { childList: true, subtree: true });
  кнопка.disabled = true;
  статус.textContent = т('Генерирую фото…');
  try {
    const файл = await создатьФото({ ...параметры, ...выбор, адресатИгрок }, текст => {
      if (доступна() && typeof текст === 'string') статус.textContent = текст;
    }, контроллер.signal);
    if (доступна()) { блок?.запомнить?.(выбор); await принять(файл); }
    статус.textContent = '';
  } catch (e) {
    if (доступна()) статус.textContent = String(e?.message || e);
  } finally {
    наблюдение.disconnect();
    кнопка.disabled = false;
  }
}
