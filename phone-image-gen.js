// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
import { генераторPhoneST, обновитьКнопкиФото, нуженПатчPhoneST, патчPhoneSTУстарел } from './phone-st-link.js?v=23.90.100-species.1';
import { т } from './i18n.js?v=23.90.100-species.1';

import { namesLikelySame } from './names.js?v=23.90.100-species.1';
import { flattenFieldValue, снятьЗаглушки } from './utils.js?v=23.90.100-species.1';
import { фотоПоИмени } from './avatars.js?v=23.90.100-species.1';
import { имяФайлаСнимка } from './user-chat.js?v=23.90.100-species.1';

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

// AbortSignal.any есть не везде (Chrome < 116, iOS < 17.4, Firefox < 124):
// там сигналы связываем сами.
export function любойСигнал(сигналы) {
  if (typeof AbortSignal.any === 'function') return AbortSignal.any(сигналы);
  const связь = new AbortController();
  for (const с of сигналы) {
    if (с.aborted) { связь.abort(с.reason); break; }
    с.addEventListener('abort', () => связь.abort(с.reason), { once: true });
  }
  return связь.signal;
}

// Кириллица в проверенном промпте допустима только та, что уже была в нём:
// стиль Phone-ST и библиотека SP Imagen — тексты самой пользовательницы.
const словаКириллицы = текст => String(текст ?? '').match(/\p{Script=Cyrillic}+/gu) || [];
export function новаяКириллица(текст, исходный) {
  const свои = new Set(словаКириллицы(исходный));
  return словаКириллицы(текст).some(слово => !свои.has(слово));
}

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
      // Форк без патча HUD не переводит описание: там кириллица не нужна вовсе.
      const ошибка = !/[a-z]/i.test(поле.value) || новаяКириллица(поле.value, исходный ? '' : текст);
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
  // Форк проверяем заново при каждом открытии: его могли выключить или пропатчить.
  const безПатча = document.createElement('small');
  безПатча.hidden = true;
  блок.prepend(безПатча);
  void обновитьКнопкиФото().then(api => {
    if (патчPhoneSTУстарел(api)) {
      безПатча.textContent = т('В Phone-ST старый патч HUD (+hud.english.1): фото не пройдут, если стиль Phone-ST написан по-русски. Новый патч и как его поставить — в папке integrations/phone-st.');
      безПатча.hidden = false;
      return;
    }
    if (!нуженПатчPhoneST(api)) return;
    безПатча.textContent = т('Phone-ST без патча HUD: пишите описание и детали кадра по-английски. Патч лежит в папке integrations/phone-st.');
    безПатча.hidden = false;
  }).catch(() => {});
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

const текстПатча = () => т('Для описания на русском нужен патч HUD для Phone-ST (integrations/phone-st). Генерация не запускалась.');

export async function создатьФото(параметры, статус, signal, загрузить = генераторPhoneST) {
  const { описание, сообщение } = параметры;
  if (!описание.trim()) throw new Error(т('Опишите, что должно быть на снимке'));
  const api = await загрузить();
  if (!api) throw new Error(т('Для генерации фото включите Phone-ST Ness Fork'));
  if (api.isImageGenAvailable && !await api.isImageGenAvailable()) throw new Error(т('Настройте генерацию изображений в Phone-ST'));
  // Без патча русское описание форк не примет: говорим сразу, до окна проверки
  // и до любых платных запросов.
  if (!api.supportsHudEnglishPrompt && /\p{Script=Cyrillic}/u.test(параметрыКадра(параметры).imgDesc)) throw new Error(текстПатча());
  signal.throwIfAborted();
  const ключ = 'hud-photo-' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  const отменить = () => api.cancelImageGen?.(ключ);
  signal.addEventListener('abort', отменить, { once: true });
  try {
    const post = параметрыКадра(параметры);
    const options = { hudEnglishPrompt: true, phoneApp: сообщение ? 'list' : 'gallery' };
    if (параметры.просмотр) {
      if (api.supportsPromptReview) options.reviewImagePrompt = (prompt, abort) =>
        правкаПромпта(prompt, abort ? любойСигнал([signal, abort]) : signal);
      else post.imgDesc = await правкаПромпта(post.imgDesc, signal, true);
    }
    if (!api.supportsHudEnglishPrompt && /\p{Script=Cyrillic}/u.test(post.imgDesc)) throw new Error(текстПатча());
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

// Готовый снимок (data:-адрес) — в файлы Таверны (user/files), как фото из
// переписки. В метаданных чата остаётся короткий путь, а не мегабайты base64.
const ДАННЫЕ_СНИМКА = /^data:image\/(jpeg|webp|png);base64,([A-Za-z0-9+/=]+)$/;
export async function сохранитьФотоФайлом(адресДанных, загрузка = fetch) {
  const м = ДАННЫЕ_СНИМКА.exec(String(адресДанных || ''));
  if (!м) throw new Error(т('Генератор не вернул изображение'));
  const ctx = globalThis.SillyTavern?.getContext?.();
  const заголовки = typeof ctx?.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const имя = имяФайлаСнимка(м[1]);
  const ответ = await загрузка('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: имя, data: м[2] }) });
  if (!ответ.ok) throw new Error(т('Не удалось сохранить снимок') + ' (' + ответ.status + ')');
  return '/user/files/' + имя;
}

// Адрес формы, по которому её находит и перерисованная карточка: снимок из
// переписки — по ключу снимка, фото «Галереи» — по владельцу и пункту.
// У черновика («+» → «Фото») адреса нет: он живёт, пока открыт лист.
const ЗНАКИ_КЛЮЧА = /^[\w-]{1,80}$/;
export function адресФормы(форма) {
  const снимок = форма?.matches?.('.hud-message-photo-action') && форма.dataset.shotKey;
  if (снимок && ЗНАКИ_КЛЮЧА.test(снимок)) return `.hud-message-photo-action[data-shot-key="${снимок}"]`;
  const пункт = форма?.matches?.('.hud-pgl-item') && форма.dataset.pglK;
  const владелец = пункт && форма.closest('.hud-phone-emulator[data-wall-k]')?.dataset.wallK;
  if (владелец && ЗНАКИ_КЛЮЧА.test(пункт) && ЗНАКИ_КЛЮЧА.test(владелец)) return `.hud-phone-emulator[data-wall-k="${владелец}"] .hud-pgl-item[data-pgl-k="${пункт}"]`;
  return '';
}
// Идущие генерации по адресу формы: перерисованная форма не запускает вторую, платную.
const идутФото = new Map();
export const фотоИдёт = (форма) => { const а = адресФормы(форма); return !!а && идутФото.has(а); };

// Один запрос на карточку или черновик. Перерисовка HUD (новое сообщение,
// свайп, настройки) генерацию не отменяет: снимок оплачен, принять() кладёт
// его в хранилище по адресу снимка, а новая форма показывает ход и итог.
// Отменяют только смена чата и «Отмена» в окне проверки промпта.
// принять(файл, форма) — форма сейчас на экране или null.
export async function создатьФотоВФорме(форма, параметры, принять, загрузить = генераторPhoneST) {
  const кнопка = форма.querySelector('[data-phone-generate]');
  const адрес = адресФормы(форма);
  if (!кнопка || кнопка.disabled || (адрес && идутФото.has(адрес))) return;
  const блок = форма.querySelector('.hud-shot-options');
  if (блок?.querySelector('textarea:disabled')) return;
  const выбор = блок?.выбор?.() || {};
  const адресатИгрок = !!форма.closest('[data-shot-player-chat="1"]');
  const контроллер = new AbortController();
  const чат = метаФото();
  const тотЖеЧат = () => чат === метаФото();
  let узел = форма;
  const текущая = () => {
    if (!узел.isConnected && адрес) узел = document.querySelector(адрес) || узел;
    return узел.isConnected && тотЖеЧат() ? узел : null;
  };
  const ход = { статус: т('Генерирую фото…'), идёт: true };
  const показать = () => {
    const ф = текущая();
    if (!ф) return;
    const к = ф.querySelector('[data-phone-generate]');
    if (к) к.disabled = ход.идёт;
    const с = ф.querySelector('[data-phone-gen-status]');
    if (с && с.textContent !== ход.статус) с.textContent = ход.статус;
  };
  if (адрес) идутФото.set(адрес, ход);
  // Явная отмена хозяином формы (лист черновика закрыли «Отменой» или тапом мимо).
  форма.__отменитьФото = () => контроллер.abort();
  const наблюдение = new MutationObserver(() => {
    if (!тотЖеЧат()) контроллер.abort();
    else if (!узел.isConnected) показать();
  });
  наблюдение.observe(document.body, { childList: true, subtree: true });
  показать();
  try {
    const файл = await создатьФото({ ...параметры, ...выбор, адресатИгрок }, текст => {
      if (typeof текст === 'string') { ход.статус = текст; показать(); }
    }, контроллер.signal, загрузить);
    if (!тотЖеЧат()) return;
    блок?.запомнить?.(выбор);
    ход.статус = '';
    await принять(файл, текущая());
  } catch (e) {
    ход.статус = String(e?.message || e);
  } finally {
    наблюдение.disconnect();
    delete форма.__отменитьФото;
    if (адрес) идутФото.delete(адрес);
    ход.идёт = false;
    if (тотЖеЧат()) показать();
  }
}
