// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
import { нуженПатчPhoneST, патчPhoneSTУстарел } from './phone-st-link.js?v=23.91.0-species.1';
import { settings } from './settings.js?v=23.91.0-species.1';
import { генераторФото, обновитьКнопкиФото, данныеКарточки, режимФото } from './photo-engine.js?v=23.91.0-species.1';
import { т } from './i18n.js?v=23.91.0-species.1';

import { имяИгрока } from './phone-owner.js?v=23.91.0-species.1';
import { namesLikelySame } from './names.js?v=23.91.0-species.1';
import { hudFilled, flattenFieldValue, снятьЗаглушки } from './utils.js?v=23.91.0-species.1';
import { фотоПоИмени } from './avatars.js?v=23.91.0-species.1';
import { имяФайлаСнимка } from './user-chat.js?v=23.91.0-species.1';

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
    // Кого вписали в «Кто в кадре» вместе с внешностью — для референса лица (photo-engine.js).
    ...(облик && имя.trim() ? { who: имя.trim() } : {}),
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
// стиль Phone-ST и библиотеки расширений — тексты самой пользовательницы.
const словаКириллицы = текст => String(текст ?? '').match(/\p{Script=Cyrillic}+/gu) || [];
export function новаяКириллица(текст, исходный) {
  const свои = new Set(словаКириллицы(исходный));
  return словаКириллицы(текст).some(слово => !свои.has(слово));
}

// Поле показываем перед самым запросом картинки, один раз до повторных попыток.
function правкаПромпта(текст, signal, исходный = false) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const окно = document.createElement('dialog');
    окно.className = 'hud-shot-review';
    // Как и в «Деталях кадра»: клавиши до Таверны не доходят.
    окно.addEventListener('keydown', (e) => e.stopPropagation());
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
  // «empty» схема ставит незаполненным полям: в промпт картинки такое слово не идёт.
  const читать = v => { const текст = снятьЗаглушки(flattenFieldValue(v)).trim(); return hudFilled(текст) ? текст : ''; };
  return { лицо: читать(c.Внешность ?? c.Ap), одежда: читать(c.Одежда ?? c.C) };
}

/** Кто как одет в этой карточке HUD — для «Одевать как в карточке» (photo-prompt.js). */
export function людиКарточки(данные, игрок) {
  const имена = [...new Set((данные?.characters || []).map(c => String(c?.Имя || '').trim()).filter(Boolean))].map(имя => [имя, false]);
  if (данные?.user && игрок) имена.push([игрок, true]);
  return имена.map(([имя, свой]) => ({ имя, игрок: свой || имя.toLowerCase() === String(игрок || '').trim().toLowerCase(), одежда: обликКадра(свой ? { user: данные.user } : { characters: данные.characters }, имя, игрок).одежда || '' }))
    .filter(ч => ч.одежда);
}

// Детали кадра — своё окно, а не часть карточки: HUD перерисовывается, а
// вписанное остаётся. Окно живёт до смены чата по адресу снимка; у черновика
// («+» → «Фото») адреса нет, там оно держится за сам лист.
const деталиЧатов = new WeakMap();
const деталиЛистов = new WeakMap();
function местоДеталей(форма) {
  const адрес = адресФормы(форма), чат = метаФото();
  if (!адрес || !чат) return [деталиЛистов, форма];
  if (!деталиЧатов.has(чат)) деталиЧатов.set(чат, new Map());
  return [деталиЧатов.get(чат), адрес];
}
const деталиФормы = (форма) => { const [где, ключ] = местоДеталей(форма); return где.get(ключ); };

export function показатьДеталиКадра(кнопка, отправитель, данные, игрок) {
  const форма = кнопка.closest('.hud-message-photo-action, .hud-uc-sheet, .hud-pgl-item');
  if (!форма || document.querySelector('dialog.hud-shot-dlg[open]')) return;
  const [где, ключ] = местоДеталей(форма);
  let окно = где.get(ключ);
  if (!окно) где.set(ключ, окно = окноДеталей());
  const телефон = кнопка.closest('.hud-phone-emulator');
  окно.открыть({
    форма, данные, игрок, кнопка,
    автор: форма.dataset.shotAuthor || (форма.matches('.hud-pgl-item') ? телефон?.dataset.phoneOwner : отправитель) || '',
    место: телефон?.dataset.shotScene || '',
  });
}

/** Что нарисовано или будет нарисовано — чтобы в окне было видно, о каком снимке речь. */
function описаниеФормы(форма) {
  if (форма.matches('.hud-uc-sheet')) return форма.querySelector('[data-f="что"]')?.value || '';
  if (форма.matches('.hud-pgl-item')) return форма.querySelector('[data-phone-generate]')?.dataset.phoneGenerate || '';
  return форма.parentElement?.querySelector('.hud-msg-photo[data-media="photo"]')?.dataset.mediaDesc || '';
}

function окноДеталей() {
  const чат = метаФото();
  let форма = null, данные = null, игрок = '', автоМесто = '';
  const окно = document.createElement('dialog');
  окно.className = 'hud-shot-dlg';
  окно.setAttribute('aria-label', т('Детали кадра'));
  const сделать = (tag, куда, текст = '', класс = '') => {
    const el = document.createElement(tag);
    if (текст) el.textContent = т(текст);
    if (класс) el.className = класс;
    if (tag === 'button') el.type = 'button';
    куда.append(el);
    return el;
  };
  const шапка = сделать('div', окно, '', 'hud-shot-dlg-head');
  сделать('strong', шапка, 'Детали кадра');
  const крестик = сделать('button', шапка, '', 'hud-shot-dlg-x');
  крестик.textContent = '×';
  крестик.setAttribute('aria-label', т('Закрыть'));
  const блок = сделать('div', окно, '', 'hud-shot-options');
  const оСнимке = сделать('p', блок, '', 'hud-shot-dlg-desc');
  const безПатча = сделать('small', блок, '', 'hud-shot-dlg-warn');
  безПатча.hidden = true;
  const поле = (tag, label, куда) => {
    const обёртка = сделать('label', куда);
    const галка = tag === 'checkbox';
    if (галка) обёртка.className = 'is-check';
    const el = document.createElement(галка ? 'input' : tag);
    if (галка) el.type = 'checkbox';
    const подпись = document.createElement('span');
    подпись.textContent = т(label);
    обёртка.append(...(галка ? [el, подпись] : [подпись, el]));
    return el;
  };

  // Человек
  const человек = сделать('section', блок);
  const строкаИмени = сделать('div', человек, '', 'hud-shot-dlg-who');
  const фото = сделать('img', строкаИмени);
  фото.alt = т('Аватарка HUD');
  const имя = поле('input', 'Кто в кадре', строкаИмени);
  const лицо = поле('textarea', 'Внешность или теги для генератора', человек);
  const кнопкиЛица = сделать('div', человек, '', 'hud-shot-dlg-row');
  const взятьЛицо = сделать('button', кнопкиЛица, 'Внешность из HUD');
  const читать = сделать('button', кнопкиЛица, 'Описать аватарку');
  const статус = сделать('small', человек);
  статус.setAttribute('role', 'status');
  const сохранить = поле('checkbox', 'Запомнить для этого имени в чате. Описание подставится при открытии деталей кадра.', человек);
  const наряд = поле('textarea', 'Одежда на этом снимке', человек);
  const взятьНаряд = сделать('button', сделать('div', человек, '', 'hud-shot-dlg-row'), 'Одежда из HUD');
  сделать('small', человек, 'Если внешность и одежда пусты, имя не добавляется. Для NovelAI можно вписать теги через запятую.');
  // Место
  const место = сделать('section', блок);
  const фон = поле('checkbox', 'Добавить окружение из этой карточки HUD', место);
  const где = поле('textarea', 'Место, время и погода', место);
  где.parentElement.hidden = true;
  фон.onchange = () => { где.parentElement.hidden = !фон.checked; };
  // Промпт и кто рисует
  const промпт = сделать('section', блок);
  const рисует = сделать('p', промпт, '', 'hud-shot-dlg-model');
  const формат = сделать('small', промпт);
  const просмотр = поле('checkbox', 'Проверить промпт перед генерацией', промпт);
  сделать('small', промпт, 'Подготовка промпта может потребовать платного запроса к текстовой модели.');

  const низ = сделать('div', окно, '', 'hud-shot-dlg-foot');
  const ходФото = сделать('small', низ);
  ходФото.setAttribute('role', 'status');
  const готово = сделать('button', низ, 'Готово');
  const рисовать = сделать('button', низ, 'Сгенерировать', 'is-main');

  const обликСейчас = () => обликКадра(данные, имя.value, игрок);
  const взять = (кнопка, куда, ключ) => {
    кнопка.onclick = () => {
      const значение = обликСейчас()[ключ];
      if (!значение) return;
      if (куда.value.trim() && куда.value !== значение && !confirm(т('Заменить содержимое поля данными HUD?'))) return;
      куда.value = значение;
      куда.focus();
    };
  };
  взять(взятьЛицо, лицо, 'лицо');
  взять(взятьНаряд, наряд, 'одежда');
  let читаем = false;
  const доступное = () => {
    const есть = обликСейчас();
    взятьЛицо.disabled = читаем || !есть.лицо;
    взятьНаряд.disabled = !есть.одежда;
    const src = имя.value.trim() && фотоПоИмени(имя.value.trim());
    фото.hidden = читать.hidden = !src;
    if (src) { if (фото.getAttribute('src') !== src) фото.src = src; } else фото.removeAttribute('src');
  };
  const ключЛица = () => 'name:' + имя.value.trim().toLowerCase();
  const сменитьИмя = () => {
    наряд.value = '';
    лицо.value = чат?.tavernosPhotoLooks?.[ключЛица()] || '';
    сохранить.checked = !!лицо.value;
    статус.textContent = '';
    доступное();
  };
  имя.onchange = сменитьИмя;
  читать.onclick = async () => {
    if (!фото.complete || !фото.naturalWidth) { статус.textContent = т('Не удалось загрузить снимок'); return; }
    if (!confirm(т('Отправить показанную аватарку модели, которая видит картинки? Запрос может быть платным. Проверьте описание перед генерацией.'))) return;
    читаем = читать.disabled = имя.disabled = лицо.disabled = взятьЛицо.disabled = true;
    окно.ход();
    статус.textContent = т('Читаю аватарку…');
    try {
      const canvas = document.createElement('canvas');
      const масштаб = Math.min(1, 512 / Math.max(фото.naturalWidth, фото.naturalHeight));
      canvas.width = Math.max(1, Math.round(фото.naturalWidth * масштаб));
      canvas.height = Math.max(1, Math.round(фото.naturalHeight * масштаб));
      canvas.getContext('2d').drawImage(фото, 0, 0, canvas.width, canvas.height);
      const api = await генераторФото();
      if (метаФото() !== чат) return;
      const текст = await api?.describeImage?.(canvas.toDataURL('image/jpeg', .9));
      if (!текст?.trim()) throw new Error();
      лицо.value = текст.trim();
      статус.textContent = т('Оставьте только нужные черты внешности, уберите фон и одежду с аватарки.');
    } catch {
      статус.textContent = т('Не удалось описать аватарку: нужна модель, которая видит картинки. Черты можно вписать вручную.');
    } finally {
      читаем = читать.disabled = имя.disabled = лицо.disabled = false;
      доступное();
      окно.ход();
    }
  };

  // Форму могла заменить перерисовка HUD: ищем ту же по адресу.
  const формаСейчас = () => {
    if (форма?.isConnected) return форма;
    const адрес = адресФормы(форма);
    return (адрес && метаФото() === чат && document.querySelector(адрес)) || null;
  };
  /** Ход генерации этого снимка: пока рисуется, второй раз не запускаем. */
  окно.ход = (ход = идутФото.get(адресФормы(форма))) => {
    рисовать.disabled = читаем || !!ход?.идёт;
    рисовать.textContent = формаСейчас()?.querySelector('[data-phone-generate]')?.textContent.trim() || т('Сгенерировать');
    ходФото.textContent = ход?.статус || '';
  };
  окно.читаем = () => читаем;
  окно.выбор = () => ({
    просмотр: просмотр.checked, одежда: наряд.value.trim(), окружение: фон.checked ? где.value.trim() : '', имя: имя.value.trim(), внешность: лицо.value.trim(), сохранить: сохранить.checked,
  });
  окно.запомнить = ({ имя, внешность, сохранить }) => {
    if (!чат || чат !== метаФото() || !имя || !сохранить) return;
    const id = 'name:' + имя.toLowerCase();
    чат.tavernosPhotoLooks ??= {};
    if (внешность) чат.tavernosPhotoLooks[id] = внешность;
    else delete чат.tavernosPhotoLooks[id];
    const ctx = globalThis.SillyTavern.getContext();
    ctx.saveMetadataDebounced?.();
  };

  крестик.onclick = готово.onclick = () => окно.close();
  рисовать.onclick = () => {
    const ф = формаСейчас(), пуск = ф?.querySelector('[data-phone-generate]');
    if (!пуск) { ходФото.textContent = т('Этого снимка сейчас нет на экране.'); return; }
    окно.close();
    пуск.click();
  };
  // Нажатие мимо окна закрывает; выделение текста, которое закончилось снаружи, — нет.
  let мимо = false;
  окно.addEventListener('pointerdown', (e) => { мимо = e.target === окно; });
  окно.addEventListener('click', (e) => { if (мимо && e.target === окно) окно.close(); });
  // Клавиши до Таверны не доходят: стрелки листают у неё свайпы, Escape закрывает панели.
  окно.addEventListener('keydown', (e) => e.stopPropagation());
  окно.addEventListener('close', () => {
    окно.remove();
    const назад = формаСейчас()?.querySelector('[data-uc="shot-menu"][aria-expanded], [data-uc="shot-options"]');
    if (назад && document.activeElement === document.body) назад.focus({ preventScroll: true });
  });

  let первый = true;
  окно.открыть = (открытие) => {
    ({ форма, данные, игрок } = открытие);
    const описание = описаниеФормы(форма).trim();
    оСнимке.textContent = описание;
    оСнимке.hidden = !описание;
    if (первый) { имя.value = открытие.автор; сменитьИмя(); первый = false; } else доступное();
    // Место из карточки обновляем, пока его не правили руками.
    if (где.value === автоМесто) где.value = открытие.место;
    автоМесто = открытие.место;
    // Пустое поле ничего не теряет: одежду из карточки HUD подставит сам (photo-engine.js).
    наряд.placeholder = settings.photoOutfit !== false && режимФото() !== 'fork' ? т('Авто, из карточки') : '';
    окно.ход();
    // Кто рисует, проверяем заново при каждом открытии: расширение могли выключить, а форк — пропатчить.
    безПатча.hidden = true;
    рисует.textContent = формат.textContent = '';
    void обновитьКнопкиФото().then(api => {
      if (api?.hudEngine) {
        рисует.textContent = [т('Сейчас рисует') + ' ' + api.рисует, api.генератор].filter(Boolean).join(' · ');
        формат.textContent = т(api.самПишет ? 'SP Imagen сама перепишет промпт под свою модель.'
          : api.формат === 'tags' ? 'Промпт будет тегами Danbooru: эта модель училась на них.'
          : api.формат === 'auto' ? 'HUD не знает эту модель. Теги или описание, решит текстовая модель по её названию.'
          : 'Промпт будет обычным описанием на английском.');
      } else if (api) рисует.textContent = т('Сейчас рисует') + ' Phone-ST';
      const устарел = патчPhoneSTУстарел(api);
      if (!устарел && !нуженПатчPhoneST(api)) return;
      безПатча.textContent = т(устарел
        ? 'В Phone-ST старый патч HUD (+hud.english.1): фото не пройдут, если стиль Phone-ST написан по-русски. Новый патч и как его поставить — в папке integrations/phone-st.'
        : 'Phone-ST без патча HUD: пишите описание и детали кадра по-английски. Патч лежит в папке integrations/phone-st.');
      безПатча.hidden = false;
    }).catch(() => {});
    document.body.append(окно);
    окно.showModal();
    блок.scrollTop = 0;
  };
  return окно;
}

const текстПатча = () => т('Для описания на русском нужен патч HUD для Phone-ST (integrations/phone-st). Генерация не запускалась.');

export async function создатьФото(параметры, статус, signal, загрузить = генераторФото) {
  const { описание, сообщение } = параметры;
  if (!описание.trim()) throw new Error(т('Опишите, что должно быть на снимке'));
  const api = await загрузить();
  if (!api) throw new Error(т('Для генерации фото нужно расширение для картинок, Image Generation Таверны или Phone-ST Ness Fork'));
  if (api.isImageGenAvailable && !await api.isImageGenAvailable()) throw new Error(api.почемуНельзя?.() || т('Настройте генерацию изображений в Phone-ST'));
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
    // Одежду вписали сами — карточка её не дополняет; имя стёрли — не знаем, чья она.
    if (api.hudEngine) {
      const вписана = String(параметры.одежда || '').trim(), чья = String(параметры.имя || '').trim().toLowerCase();
      options.hudPeople = (параметры.люди || []).filter(ч => !вписана || (чья && ч.имя.toLowerCase() !== чья));
    }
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
export async function создатьФотоВФорме(форма, параметры, принять, загрузить = генераторФото) {
  const кнопка = форма.querySelector('[data-phone-generate]');
  const адрес = адресФормы(форма);
  if (!кнопка || кнопка.disabled || (адрес && идутФото.has(адрес))) return;
  const детали = деталиФормы(форма);
  if (детали?.читаем()) return;
  const выбор = детали?.выбор() || {};
  const адресатИгрок = !!форма.closest('[data-shot-player-chat="1"]');
  const люди = людиКарточки(данныеКарточки(форма), имяИгрока());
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
    if (тотЖеЧат()) деталиФормы(форма)?.ход(ход);
    const ф = текущая();
    if (!ф) return;
    const к = ф.querySelector('[data-phone-generate]');
    if (к) к.disabled = ход.идёт;
    // Кнопки с плитки уходят за «⋯», пока снимок рисуется (css/misc.css).
    ф.classList?.toggle('is-busy', ход.идёт);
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
    const файл = await создатьФото({ люди, ...параметры, ...выбор, адресатИгрок }, текст => {
      if (typeof текст === 'string') { ход.статус = текст; показать(); }
    }, контроллер.signal, загрузить);
    if (!тотЖеЧат()) return;
    детали?.запомнить(выбор);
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
