// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
import { нуженПатчPhoneST, патчPhoneSTУстарел } from './phone-st-link.js?v=23.91.33-species.1';
import { settings } from './settings.js?v=23.91.33-species.1';
import { генераторФото, обновитьКнопкиФото, людиФото, ктоБудет, местаФото, описаниеДляФорка, связьФото } from './photo-engine.js?v=23.91.33-species.1';
import { обликКадра, людиКарточки, окружениеХода } from './photo-origin.js?v=23.91.33-species.1';
import { естьЧеловек, тотЖе, сверкаИмён, годныйПромпт } from './photo-prompt.js?v=23.91.33-species.1';
import { разделЛюдей } from './photo-cast.js?v=23.91.33-species.1';
import { разделПромпта } from './photo-options.js?v=23.91.33-species.1';
import { окноПоверх } from './photo-window.js?v=23.91.33-species.1';
import { адресСообщения, адресПлитки, сменитьПромпт } from './photo-album.js?v=23.91.33-species.1';
import { т } from './i18n.js?v=23.91.33-species.1';
import { имяИгрока } from './phone-owner.js?v=23.91.33-species.1';

import { имяФайлаСнимка } from './user-chat.js?v=23.91.33-species.1';

export { обликКадра, людиКарточки };

// Описание снимка — только явно выбранные детали. Сообщения истории и места людей
// уходят отдельно, по настройкам (photo-context.js, photo-prompt.js).
export function параметрыКадра({ описание, автор, игрок, сообщение, видео = false, адресатИгрок = false, окружение = '', имя = '', внешность = '', одежда = '', вКадре = [], только = false, люди = [], пожелания = '' }) {
  const детали = [описание.trim()];
  if (окружение.trim()) детали.push('Surroundings: ' + окружение.trim());
  // вКадре — кого выбрали в «Деталях кадра»: [{ имя, внешность, одежда }]; только — больше никого.
  const ровно = v => String(v || '').trim();
  const кто = (вКадре.length || только ? вКадре : [{ имя, внешность, одежда }])
    .map(ч => ({ имя: ровно(ч.имя), облик: [ровно(ч.внешность), ровно(ч.одежда) && 'Clothing: ' + ровно(ч.одежда)].filter(Boolean).join('; ') })).filter(ч => ч.имя || ч.облик);
  const имена = кто.map(ч => ч.имя).filter(Boolean), безОблика = кто.filter(ч => !ч.облик).map(ч => ч.имя);
  if (только) детали.push(имена.length ? 'Only these people are in the photo: ' + имена.join(', ') : 'Nobody from the story is in the photo');
  else if (безОблика.length) детали.push('In the picture: ' + безОблика.join(', '));
  for (const ч of кто) if (ч.облик) детали.push((ч.имя || 'Subject') + ': ' + ч.облик);
  // Вид места без людей. Назван человек — это снимок человека в этом месте.
  const фон = окружение.trim() && !кто.length && !естьЧеловек(описание + '\n' + пожелания, люди.map(ч => ч.имя));
  return {
    kind: 'ig', author: автор, ak: игрок ? 'user' : 'contact:' + автор.trim().toLowerCase(),
    imgDesc: детали.join('\n'), mms: Boolean(сообщение && !игрок && адресатИгрок),
    // Кого выбрали — для лиц и внешности (photo-prompt.js).
    ...(имена.length ? { who: имена.length > 1 ? имена : имена[0] } : {}),
    ...(только ? { only: true } : {}),
    // Отдельно от описания: это указание, а не то, что снято (photo-prompt.js).
    ...(ровно(пожелания) ? { wish: ровно(пожелания) } : {}),
    ...(видео ? { framing: 'still frame from a phone video of the described moment, no player interface' } : {}),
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

/* Помощь ассистента: открыть его окно с этим снимком (index.js → render/assistant.js). */
const ассистентЕсть = () => settings.enableAssistant !== false && typeof связьФото.ассистент === 'function';
const ИСКРА = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M10.5 4.5c.8 4.6 2.6 6.4 7.2 7.2-4.6.8-6.4 2.6-7.2 7.2-.8-4.6-2.6-6.4-7.2-7.2 4.6-.8 6.4-2.6 7.2-7.2z"/><path d="M18.4 3.2c.35 1.9 1.1 2.65 3 3-1.9.35-2.65 1.1-3 3-.35-1.9-1.1-2.65-3-3 1.9-.35 2.65-1.1 3-3z"/></svg>';
function кнопкаПомощи(куда, помочь) {
  const к = document.createElement('button');
  к.type = 'button';
  к.className = 'hud-shot-help';
  к.innerHTML = ИСКРА;
  к.append(Object.assign(document.createElement('span'), { textContent: т('Помощь ассистента') }));
  к.hidden = !ассистентЕсть();
  к.onclick = помочь;
  куда.append(к);
  return к;
}

// Промпты, которые сейчас проверяют: адрес снимка → { текст, вписать(новый) }.
const наПроверке = new Map();
export const проверкаСнимка = метка => наПроверке.get(метка) || null;

// Поле показываем перед самым запросом картинки, один раз до повторных попыток.
function правкаПромпта(текст, signal, исходный = false, { метка = '', статус } = {}) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const заголовок = исходный ? 'Описание до обработки в Phone-ST' : 'Промпт перед генерацией';
    const окно = окноПоверх('hud-shot-review', т(заголовок), { метка: () => метка });
    const добавить = (tag, label) => {
      const el = document.createElement(tag);
      el.textContent = т(label);
      окно.append(el);
      return el;
    };
    добавить('strong', заголовок);
    const пояснение = добавить('small', исходный ? 'Эта версия Phone-ST не показывает готовый промпт. После подтверждения она дополнит описание.' : 'Проверьте текст. Настройки стиля и референсы могут передаваться отдельно.');
    if (!исходный) пояснение.className = 'is-about';
    const поле = добавить('textarea', '');
    поле.setAttribute('aria-label', т(заголовок));
    поле.value = текст;
    if (метка && !исходный) кнопкаПомощи(окно, () => связьФото.ассистент({ метка }));
    const отмена = добавить('button', 'Отмена');
    const готово = добавить('button', 'Сгенерировать');
    отмена.type = готово.type = 'button';
    готово.className = 'is-main';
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
    готово.onclick = () => { статус?.(т('Генерирую фото…')); окно.close('ok'); };
    const проверка = {
      get текст() { return поле.value; },
      вписать(новый) { поле.value = новый; поле.oninput(); поле.scrollTop = 0; },
    };
    окно.onclose = () => {
      signal.removeEventListener('abort', закрыть);
      if (наПроверке.get(метка) === проверка) наПроверке.delete(метка);
      if (окно.returnValue === 'ok' && !signal.aborted) resolve(поле.value.trim());
      else reject(Object.assign(new DOMException(т('Генерация отменена'), 'AbortError'), { отменил: true }));
    };
    if (метка && !исходный) наПроверке.set(метка, проверка);
    // Ход видно и на карточке ассистента: рисование ждёт не модель, а игрока.
    статус?.(т('Промпт ждёт вашей проверки'));
    окно.show(поле);
    signal.addEventListener('abort', закрыть, { once: true });
  });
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
function окноФормы(форма) {
  const [где, ключ] = местоДеталей(форма);
  if (!где.has(ключ)) где.set(ключ, окноДеталей());
  return где.get(ключ);
}

let открытыеДетали = null;
let чатСлушаем = false;
/** Чат сменился: окно о снимке прежнего чата закрываем. */
function закрытьПриСменеЧата() {
  const ctx = globalThis.SillyTavern?.getContext?.(), тип = ctx?.eventTypes?.CHAT_CHANGED ?? ctx?.event_types?.CHAT_CHANGED;
  if (чатСлушаем || !тип || typeof ctx.eventSource?.on !== 'function') return;
  чатСлушаем = true;
  ctx.eventSource.on(тип, () => { if (открытыеДетали && !открытыеДетали.изЭтогоЧата()) открытыеДетали.close(); });
}
export function показатьДеталиКадра(кнопка, отправитель, игрок) {
  const форма = кнопка.closest('.hud-message-photo-action, .hud-uc-sheet, .hud-pgl-item');
  if (!форма) return;
  закрытьПриСменеЧата();
  const окно = окноФормы(форма);
  // Другой снимок открывают карточкой ассистента: его окно встаёт вместо прежнего.
  if (окно !== открытыеДетали) открытыеДетали?.close();
  if (окно.open) { окно.show(); return; }
  const телефон = кнопка.closest('.hud-phone-emulator');
  окно.открыть({
    форма, игрок, кнопка,
    автор: форма.dataset.shotAuthor || (форма.matches('.hud-pgl-item') ? телефон?.dataset.phoneOwner : отправитель) || '',
    место: телефон?.dataset.shotScene || '',
  });
}

/** Снимок формы для поиска хода, где он появился (photo-origin.js). Черновик снят сейчас. */
function снимокФормы(форма) {
  const описание = описаниеФормы(форма), д = форма.dataset;
  if (форма.matches('.hud-uc-sheet')) return { вид: 'черновик', описание };
  if (!форма.matches('.hud-pgl-item')) return { вид: 'сообщение', описание, время: д.shotTime || '', прежнее: д.shotWas || '' };
  const второй = String(форма.closest('[data-phone-uid]')?.dataset.phoneUid || '').startsWith('phone2-');
  return { вид: 'плитка', ключ: д.pglK || '', описание, время: д.pglTime || '', телефон: второй ? '2' : '1' };
}

/** Что нарисовано или будет нарисовано — чтобы в окне было видно, о каком снимке речь. */
function описаниеФормы(форма) {
  if (форма.matches('.hud-uc-sheet')) return форма.querySelector('[data-f="что"]')?.value || '';
  if (форма.matches('.hud-pgl-item')) return форма.querySelector('[data-phone-generate]')?.dataset.phoneGenerate || '';
  return форма.parentElement?.querySelector('.hud-msg-photo')?.dataset.mediaDesc || '';
}

function окноДеталей() {
  const чат = метаФото();
  let форма = null, игрок = '', автор = '', автоМесто = '';
  const окно = окноПоверх('hud-shot-dlg', т('Детали кадра'), { мимо: true, метка: () => меткаФормы(формаСейчас()) });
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
  const помощь = кнопкаПомощи(шапка, () => { const метка = окно.метка(); if (метка) связьФото.ассистент({ метка }); else ходФото.textContent = т('Этого снимка сейчас нет на экране.'); });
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

  // Сверху и одной строкой: внизу длинного окна эти настройки не находили.
  const ктоПишет = разделПромпта(блок, сделать, поле);

  // Люди
  const люди = разделЛюдей(блок, {
    сделать, поле, чат, живо: () => метаФото() === чат, изменилось: () => окно.ход(), показали: () => показатьМеста(),
    угадать: люди => {
      const описание = форма ? описаниеФормы(форма).trim() : '';
      return описание ? ктоБудет(параметрыКадра({ описание, автор, игрок: тотЖе(автор, игрок), сообщение: !форма.matches('.hud-pgl-item'), адресатИгрок: !!форма.closest('[data-shot-player-chat="1"]'), люди }), люди) : null;
    },
  });
  // Место
  const место = сделать('section', блок);
  const фон = поле('checkbox', 'Добавить место, время и погоду того же хода', место);
  const где = поле('textarea', 'Место, время и погода', место);
  где.parentElement.hidden = true;
  фон.onchange = () => { где.parentElement.hidden = !фон.checked; };
  // Кто где был в том же ходе: общая настройка, а под ней — что именно уйдёт модели.
  const места = поле('checkbox', 'Место персонажей из того же хода', место);
  const ктоГде = сделать('div', место, '', 'hud-shot-places');
  сделать('small', место, 'Модель поймёт, кто рядом, а кто далеко. Действует для всех фото.');
  места.onchange = () => { settings.photoPlaces = места.checked; try { связьФото.saveSettings?.(); } catch (e) { console.warn('[TavernOS HUD] настройки фото:', e); } показатьМеста(); };
  // Пожелания — указание текстовой модели, поэтому отдельно от описания снимка
  const желания = сделать('section', блок);
  const хочу = поле('textarea', 'Пожелания к кадру', желания);
  хочу.placeholder = т('Например: снято снизу, тёплый вечерний свет, без улыбки');
  сделать('small', желания, 'Ракурс, поза, свет, настроение, стиль или что исправить. Это важнее описания и карточки.');
  // Промпт и кто рисует
  const промпт = сделать('section', блок);
  const рисует = сделать('p', промпт, '', 'hud-shot-dlg-model');
  const формат = сделать('small', промпт);
  // Свой промпт целиком: свёрнут, пока пуст
  const свой = сделать('details', промпт, '', 'hud-shot-opts');
  const верхСвоего = сделать('summary', свой);
  сделать('span', верхСвоего, 'Готовый промпт');
  const чейПромпт = сделать('small', верхСвоего);
  const телоСвоего = сделать('div', свой, '', 'hud-shot-opts-body');
  сделать('small', телоСвоего, 'Картинку нарисуют ровно по этому тексту, без запроса к текстовой модели. Людей, место и пожелания из этого окна HUD в него уже не добавит.');
  const готовый = поле('textarea', 'Промпт на английском', телоСвоего);
  готовый.rows = 5;
  const неТот = сделать('small', телоСвоего, 'Нужен английский текст, без кириллицы.', 'hud-shot-dlg-warn');
  const взятьПрошлый = сделать('button', сделать('div', телоСвоего, '', 'hud-shot-dlg-row'), 'Взять прошлый');
  const прошлый = () => прошлыйПромпт(меткаФормы(формаСейчас() || форма)) || окно.прошлый || null;
  готовый.oninput = () => {
    const есть = готовый.value.trim();
    чейПромпт.textContent = т(есть ? 'Рисуем по нему' : 'HUD составит сам');
    неТот.hidden = годныйПромпт(есть);
    взятьПрошлый.disabled = !прошлый() || прошлый().промпт === есть;
    взятьПрошлый.title = прошлый() ? '' : т('Этот снимок ещё не рисовали');
  };
  взятьПрошлый.onclick = () => {
    if (готовый.value.trim() && !confirm(т('Заменить содержимое поля прошлым промптом?'))) return;
    готовый.value = прошлый().промпт;
    готовый.oninput();
    готовый.focus();
  };
  const просмотр = поле('checkbox', 'Проверить промпт перед генерацией', промпт);
  сделать('small', промпт, 'Подготовка промпта может потребовать платного запроса к текстовой модели.');

  const низ = сделать('div', окно, '', 'hud-shot-dlg-foot');
  const ходФото = сделать('small', низ);
  ходФото.setAttribute('role', 'status');
  const готово = сделать('button', низ, 'Готово');
  const рисовать = сделать('button', низ, 'Сгенерировать', 'is-main');

  let людиХода = null;
  function показатьМеста() {
    места.checked = settings.photoPlaces !== false;
    ктоГде.replaceChildren();
    ктоГде.hidden = !места.checked || !людиХода || !форма;
    if (ктоГде.hidden) return;
    const отмечены = люди.состояние().люди;
    const post = параметрыКадра({ описание: описаниеФормы(форма), автор, игрок: тотЖе(автор, игрок), сообщение: !форма.matches('.hud-pgl-item'),
      адресатИгрок: !!форма.closest('[data-shot-player-chat="1"]'), вКадре: (отмечены || []).map(имя => ({ имя })), только: !!отмечены, люди: людиХода });
    const список = Object.entries(местаФото(post, людиХода));
    for (const [имя, гдеОн] of список) {
      const строка = сделать('p', ктоГде);
      сделать('b', строка).textContent = имя;
      сделать('span', строка).textContent = гдеОн;
    }
    if (!список.length) сделать('p', ктоГде, 'В этом ходе место людей со снимка не указано.');
  }

  // Форму могла заменить перерисовка HUD: ищем ту же по адресу.
  const формаСейчас = () => {
    if (форма?.isConnected) return форма;
    const адрес = адресФормы(форма);
    return (адрес && метаФото() === чат && document.querySelector(адрес)) || null;
  };
  /** Ход генерации этого снимка: пока рисуется, второй раз не запускаем. */
  окно.ход = (ход = идутФото.get(меткаФормы(форма))) => {
    const стоп = !!ход?.стоп;
    рисовать.disabled = !стоп && (люди.читаем() || !!ход?.идёт);
    рисовать.classList.toggle('is-main', !стоп);
    рисовать.textContent = стоп ? т('Стоп') : формаСейчас()?.querySelector('[data-phone-generate]')?.textContent.trim() || т('Сгенерировать');
    ходФото.textContent = ход?.статус || '';
  };
  окно.читаем = люди.читаем;
  окно.изЭтогоЧата = () => метаФото() === чат;
  окно.выбор = () => {
    const текст = готовый.value.trim(), был = прошлый();
    return { просмотр: просмотр.checked, окружение: фон.checked ? где.value.trim() : '', пожелания: хочу.value.trim(),
      // Прошлый промпт или чуть поправленный: кто на снимке, уже известно.
      готовый: текст ? { ...(был && почтиТот(был.промпт, текст) ? был : {}), промпт: текст } : null, ...люди.выбор() };
  };
  окно.запомнить = люди.запомнить;
  /** Что сейчас в окне — для ассистента (assistant-photo.js). место — null, если его не добавляют. */
  окно.состояние = () => ({ ...люди.состояние(), место: фон.checked ? где.value.trim() : null, пожелания: хочу.value.trim(), промпт: готовый.value.trim() });
  /** Вписать за игрока: только названные поля. место: 'auto' — из хода снимка, null — не добавлять. */
  окно.вписать = (з) => {
    if (з.люди !== undefined || з.облики?.length) люди.вписать(з);
    if (з.место !== undefined) {
      фон.checked = !!з.место;
      где.value = з.место && з.место !== 'auto' ? з.место : автоМесто;
      фон.onchange();
    }
    if (з.пожелания !== undefined) хочу.value = з.пожелания;
    if (з.промпт !== undefined) { готовый.value = з.промпт; свой.open = !!з.промпт; готовый.oninput(); }
    // Окно открыто рядом с ассистентом: вписанное видно сразу.
    if (окно.open) (з.промпт !== undefined ? свой : з.пожелания !== undefined ? желания : з.место !== undefined ? место : люди.раздел).scrollIntoView({ block: 'nearest' });
  };

  крестик.onclick = готово.onclick = () => окно.close();
  рисовать.onclick = () => {
    const идёт = идутФото.get(меткаФормы(форма));
    if (идёт?.стоп) { идёт.стоп(); return; }
    const ф = формаСейчас(), пуск = ф?.querySelector('[data-phone-generate]');
    if (!пуск) { ходФото.textContent = т('Этого снимка сейчас нет на экране.'); return; }
    окно.close();
    пуск.click();
  };
  окно.onclose = () => {
    if (открытыеДетали === окно) открытыеДетали = null;
    const назад = формаСейчас()?.querySelector('[data-uc="shot-menu"][aria-expanded], [data-uc="shot-options"]');
    if (назад && document.activeElement === document.body) назад.focus({ preventScroll: true });
  };

  // Место обновляем, пока его не правили руками.
  const поставитьМесто = значение => {
    if (где.value === автоМесто) где.value = значение;
    автоМесто = значение;
  };
  const прочестьХод = async (место) => {
    const моя = форма, снимок = снимокФормы(форма);
    людиХода = null;
    люди.очистить();
    const итог = await людиФото(форма, снимок);
    if (форма !== моя) return;
    // Окружение — из того же хода, что и люди; не прочли его — из карточки на экране.
    поставитьМесто(окружениеХода(итог.данные, { автор, игрок, время: снимок.время, описание: снимок.описание }) || место);
    людиХода = итог.люди;
    ктоПишет.ход(итог.ход);
    const сейчас = Number(форма.closest('.mes, .hud-side-mes')?.getAttribute('mesid'));
    люди.наполнить({ данные: итог.данные, люди: итог.люди, игрок,
      откуда: итог.ход >= 0 && итог.ход !== сейчас ? т('Внешность и одежда из хода') + ' #' + итог.ход + (итог.момент ? т(', когда сделан снимок') : '') + '.' : т('Внешность и одежда из этого хода.') });
  };
  /** Чей это снимок и что известно о его ходе. Ждать итога — когда нужны люди. */
  окно.привязать = (открытие) => {
    ({ форма, игрок, автор } = открытие);
    return (окно.чтение = прочестьХод(открытие.место));
  };
  окно.открыть = (открытие) => {
    const читаем = окно.привязать(открытие);
    помощь.hidden = !ассистентЕсть();
    готовый.oninput();
    свой.open = !!готовый.value.trim();
    const описание = описаниеФормы(форма).trim();
    оСнимке.textContent = описание;
    оСнимке.hidden = !описание;
    void читаем;
    окно.ход();
    // Кто рисует, проверяем заново при каждом открытии: расширение могли выключить, а форк — пропатчить.
    безПатча.hidden = true;
    ктоПишет.показать(false);
    рисует.textContent = формат.textContent = '';
    void обновитьКнопкиФото().then(api => {
      // Phone-ST пишет промпт сам, своей моделью.
      ктоПишет.показать(!!api?.hudEngine);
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
    открытыеДетали = окно;
    окно.show();
    блок.scrollTop = 0;
  };
  return окно;
}

const текстПатча = () => т('Для описания на русском нужен патч HUD для Phone-ST (integrations/phone-st). Генерация не запускалась.');

export async function создатьФото(параметры, статус, signal, загрузить = генераторФото) {
  const { описание, сообщение, метка = '', отправлен } = параметры, готовый = параметры.готовый?.промпт ? параметры.готовый : null;
  if (готовый && !годныйПромпт(готовый.промпт)) throw new Error(т('Готовый промпт в «Деталях кадра» должен быть на английском, без кириллицы.'));
  if (!описание.trim() && !готовый) throw new Error(т('Опишите, что должно быть на снимке'));
  const api = await загрузить();
  if (!api) throw new Error(т('Для генерации фото нужно расширение для картинок, Image Generation Таверны или Phone-ST Ness Fork'));
  if (api.isImageGenAvailable && !await api.isImageGenAvailable()) throw new Error(api.почемуНельзя?.() || т('Настройте генерацию изображений в Phone-ST'));
  // Без патча русское описание форк не примет: говорим сразу, до окна проверки
  // и до любых платных запросов.
  if (!api.supportsHudEnglishPrompt && !готовый && /\p{Script=Cyrillic}/u.test(параметрыКадра(параметры).imgDesc + (параметры.пожелания || ''))) throw new Error(текстПатча());
  signal.throwIfAborted();
  const ключ = 'hud-photo-' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  const отменить = () => api.cancelImageGen?.(ключ);
  signal.addEventListener('abort', отменить, { once: true });
  try {
    const post = параметрыКадра(параметры);
    const options = { hudEnglishPrompt: true, phoneApp: сообщение ? 'list' : 'gallery' };
    // Внешность или одежду вписали сами — карточка их не дополняет; имени нет — не знаем, чьи они.
    const вписали = параметры.вКадре?.length || параметры.только ? параметры.вКадре || [] : [параметры];
    const один = сверкаИмён((параметры.люди || []).map(ч => ч.имя));
    const люди = (параметры.люди || []).map(ч => {
      const в = вписали.find(в => !String(в.имя || '').trim() || один(в.имя, ч.имя));
      if (!в) return ч;
      const итог = { ...ч }, вписано = { облик: в.внешность, одежда: в.одежда };
      for (const к in вписано) if (String(вписано[к] || '').trim()) delete итог[к];
      return итог;
    });
    if (api.hudEngine) Object.assign(options, { hudPeople: люди, hudTurn: параметры.ход ?? -1, hudPromptSent: отправлен, ...(готовый ? { hudPrompt: готовый } : {}) });
    else if (готовый && !api.supportsPromptReview) post.imgDesc = готовый.промпт;
    else {
      // Без патча форк русский текст не примет: сначала пробуем без мест, потом — только описание снимка.
      const годен = текст => api.supportsHudEnglishPrompt || !/\p{Script=Cyrillic}/u.test(текст);
      const облик = [true, false].map(места => описаниеДляФорка(post, люди, места)).find(годен);
      if (облик) post.imgDesc += '\n' + облик;
      if (post.wish) post.imgDesc += '\nWishes: ' + post.wish;
    }
    const показать = (prompt, abort) => правкаПромпта(prompt, abort ? любойСигнал([signal, abort]) : signal, false, { метка, статус });
    if (api.hudEngine) { if (параметры.просмотр) options.reviewImagePrompt = показать; }
    // Phone-ST пишет промпт сам. Готовый встаёт на его место здесь; здесь же узнаём, что ушло рисовать.
    else if (api.supportsPromptReview && (параметры.просмотр || готовый || отправлен)) options.reviewImagePrompt = async (prompt, abort) => {
      const текст = готовый ? готовый.промпт : prompt, итог = параметры.просмотр ? await показать(текст, abort) : текст;
      отправлен?.({ промпт: итог });
      return итог;
    };
    else if (параметры.просмотр) post.imgDesc = await правкаПромпта(post.imgDesc, signal, true);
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
  if (снимок && ЗНАКИ_КЛЮЧА.test(снимок)) return адресСообщения(снимок);
  const пункт = форма?.matches?.('.hud-pgl-item') && форма.dataset.pglK;
  const владелец = пункт && форма.closest('.hud-phone-emulator[data-wall-k]')?.dataset.wallK;
  if (владелец && ЗНАКИ_КЛЮЧА.test(пункт) && ЗНАКИ_КЛЮЧА.test(владелец)) return адресПлитки(владелец, пункт);
  return '';
}
/** Имя снимка для ассистента: адрес, а у открытого черновика — 'draft'. */
const меткаФормы = (форма) => адресФормы(форма) || (форма?.matches?.('.hud-uc-sheet') ? 'draft' : '');

// Что ушло генератору в прошлый раз — в чате: поправить картинку можно и после перезагрузки.
export function прошлыйПромпт(метка) {
  const з = метаФото()?.tavernosPhotoPrompts?.[метка];
  return з && typeof з.промпт === 'string' && з.промпт ? з : null;
}
function запомнитьПромпт(чат, метка, запись) {
  if (!чат || метка === 'draft' || !метка) return;
  сменитьПромпт(чат, метка, запись);
  globalThis.SillyTavern?.getContext?.()?.saveMetadataDebounced?.();
}
/** Тот же промпт с правкой, а не другой: больше половины слов прежние. */
function почтиТот(был, стал) {
  const слова = т => new Set(т.toLowerCase().match(/[a-z]{3,}/g) || []), а = слова(был), б = слова(стал);
  return [...а].filter(с => б.has(с)).length > Math.max(а.size, б.size) / 2;
}

// Идущие генерации по адресу формы: перерисованная форма не запускает вторую, платную.
const идутФото = new Map();
export const фотоИдёт = (форма) => { const а = адресФормы(форма); return !!а && идутФото.has(а); };

// «Стоп» встаёт там, где была «Сгенерировать». Второе нажатие двойного щелчка по ней
// пришлось бы уже на «Стоп», поэтому первые полсекунды он не слушает.
const СТОП_НЕ_СРАЗУ = 500;
const ЗНАЧОК_СТОП = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="hud-shot-stop-ring" cx="12" cy="12" r="9.5"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5"/></svg>';
const чейСтоп = new WeakMap();
let стопСлушаем = false;
function нажатСтоп(e) {
  const кнопка = e.target?.closest?.('[data-phone-stop]');
  if (!кнопка) return;
  e.preventDefault();
  e.stopPropagation();
  const форма = кнопка.closest(ФОРМЫ);
  // Карточку могли собрать заново из её же разметки: тогда ход ищем по адресу снимка.
  const ход = чейСтоп.get(кнопка) || (форма && идутФото.get(меткаФормы(форма)));
  if (ход?.стоп) ход.стоп();
  // Копия плитки, за которой уже никто не рисует: возвращаем ей «Сгенерировать».
  else if (форма && !ход) освободить(форма);
}
/** Снять с формы «занято»: генерация кончилась, а форма этого не видела. */
function освободить(форма, статус = '') {
  форма.classList?.toggle('is-busy', false);
  форма.querySelector('[data-phone-stop]')?.remove();
  const пуск = форма.querySelector('[data-phone-generate]'), строка = форма.querySelector('[data-phone-gen-status]');
  if (пуск) пуск.disabled = false;
  if (строка) строка.textContent = статус;
}
/** Поставить «Стоп» на форму, пока генерацию ещё можно остановить, или убрать его. */
function показатьСтоп(форма, пуск, ход, былФокус) {
  let стоп = форма.querySelector('[data-phone-stop]');
  if (!ход.стоп) {
    if (!стоп) return;
    const фокус = document.activeElement === стоп;
    стоп.remove();
    // У готового снимка «Сгенерировать» спрятана за «⋯» — тогда фокус туда.
    if (фокус) for (const куда of [пуск, форма.querySelector('.hud-shot-more')]) {
      куда?.focus?.({ preventScroll: true });
      if (document.activeElement === куда) break;
    }
    return;
  }
  if (!стоп) {
    if (typeof пуск?.after !== 'function') return;
    if (!стопСлушаем) { стопСлушаем = true; document.addEventListener('click', нажатСтоп, true); }
    стоп = document.createElement('button');
    стоп.type = 'button';
    // В «Галерее» и черновике — тот же вид, что у соседней кнопки.
    стоп.className = (форма.matches('.hud-message-photo-action') ? '' : пуск.className + ' ') + 'hud-shot-stop';
    стоп.setAttribute('data-phone-stop', '');
    стоп.title = т('Остановить генерацию');
    стоп.innerHTML = ЗНАЧОК_СТОП;
    стоп.append(Object.assign(document.createElement('span'), { textContent: т('Стоп') }));
    if (форма.matches('.hud-message-photo-action')) форма.append(стоп); else пуск.after(стоп);
  }
  чейСтоп.set(стоп, ход);
  if (былФокус) стоп.focus({ preventScroll: true });
}

// Один запрос на карточку или черновик. Перерисовка HUD (новое сообщение,
// свайп, настройки) генерацию не отменяет: снимок оплачен, принять() кладёт
// его в хранилище по адресу снимка, а новая форма показывает ход и итог.
// Отменяют только «Стоп», смена чата и «Отмена» в окне проверки промпта.
// принять(файл, форма) — форма сейчас на экране или null.
/** «Детали кадра» сразу на «Кто пишет промпт»: профиль для фото меняют там. */
function открытьКтоПишет(форма) {
  форма?.querySelector('[data-uc="shot-options"]')?.click();
  let раз = 0;
  const найти = () => {
    const раздел = document.querySelector('.hud-shot-over .hud-shot-opts');
    if (!раздел) { if (++раз < 20) setTimeout(найти, 100); return; }
    раздел.open = true;
    раздел.scrollIntoView?.({ block: 'nearest' });
    раздел.querySelector('select')?.focus();
  };
  найти();
}
export async function создатьФотоВФорме(форма, параметры, принять, загрузить = генераторФото) {
  const кнопка = форма.querySelector('[data-phone-generate]');
  const адрес = адресФормы(форма), метка = меткаФормы(форма);
  if (!кнопка || кнопка.disabled || (адрес && идутФото.has(адрес))) return;
  const детали = деталиФормы(форма);
  if (детали?.читаем()) return;
  const выбор = детали?.выбор() || {};
  // «Только картинка»: тот же промпт, без текстовой модели и без окна проверки. Описание
  // с тех пор поправили — старый промпт уже не о том, HUD составит новый.
  const был = параметры.повтор ? прошлыйПромпт(метка) : null;
  if (был && (был.описание === undefined || был.описание === описаниеФормы(форма).trim())) Object.assign(выбор, { готовый: был, просмотр: false });
  const адресатИгрок = !!форма.closest('[data-shot-player-chat="1"]');
  const контроллер = new AbortController();
  const чат = метаФото();
  const тотЖеЧат = () => чат === метаФото();
  let узел = форма;
  const текущая = () => {
    if (!узел.isConnected && адрес) узел = document.querySelector(адрес) || узел;
    return узел.isConnected && тотЖеЧат() ? узел : null;
  };
  const начало = Date.now();
  const ход = { статус: т('Генерирую фото…'), идёт: true, стоп: () => { if (Date.now() - начало >= СТОП_НЕ_СРАЗУ) контроллер.abort(); } };
  // Остановка отвечает сразу, даже если генератор отмену не слышит.
  const остановлено = new Promise((_, сбой) => контроллер.signal.addEventListener('abort', () => сбой(new DOMException(т('Генерация отменена'), 'AbortError')), { once: true }));
  остановлено.catch(() => {});
  // Все формы, которым поставили «занято»: карточку могли убрать с экрана, а потом вернуть.
  const занятые = new Set();
  // Модель повторяет переписку в следующем ходе — тот же снимок стоит в нескольких карточках.
  const наЭкране = () => {
    const ф = текущая();
    if (!ф) return [];
    return [...new Set([ф, ...(адрес ? document.querySelectorAll(адрес) : [])])];
  };
  const показать = () => {
    if (тотЖеЧат()) { деталиФормы(форма)?.ход(ход); for (const f of следят) f(метка, ход); }
    for (const ф of наЭкране()) показатьНа(ф);
  };
  const показатьНа = (ф) => {
    if (ход.идёт) занятые.add(ф); else занятые.delete(ф);
    const к = ф.querySelector('[data-phone-generate]');
    const былФокус = !!к && document.activeElement === к;
    if (к) к.disabled = ход.идёт;
    // Кнопки с плитки уходят за «⋯», пока снимок рисуется (css/misc.css).
    ф.classList?.toggle('is-busy', ход.идёт);
    const с = ф.querySelector('[data-phone-gen-status]');
    if (с && с.textContent !== ход.статус) с.textContent = ход.статус;
    показатьСтоп(ф, к, ход, былФокус);
  };
  if (метка) идутФото.set(метка, ход);
  // Явная отмена хозяином формы (лист черновика закрыли «Отменой» или тапом мимо).
  форма.__отменитьФото = () => контроллер.abort();
  let сверка = 0;
  const наблюдение = new MutationObserver(() => {
    if (!тотЖеЧат()) {
      if (контроллер.signal.aborted) return;
      контроллер.abort();
      if (ход.стоп) связьФото.тост?.('warning', 'Фото не дорисовано', 'Вы вышли из чата, и рисование остановилось. Генератор мог успеть взять за него оплату.');
    }
    // Только когда нашлась новая форма: снимка на экране нет — показывать нечего, а карточка
    // ассистента от каждого показа перерисовывалась, и страница крутила этот круг без конца.
    else if (!узел.isConnected) { if (текущая()) показать(); }
    // Новая карточка с тем же снимком. Пока модель пишет ответ, страница меняется постоянно — сверяем изредка.
    else if (адрес && !сверка) сверка = setTimeout(() => {
      сверка = 0;
      if (ход.идёт) for (const ф of наЭкране()) if (!занятые.has(ф)) показатьНа(ф);
    }, 300);
  });
  наблюдение.observe(document.body, { childList: true, subtree: true });
  показать();
  try {
    // Люди — из хода, где снимок появился, а не из последнего (photo-origin.js).
    const { люди, ход: ходСнимка } = await Promise.race([людиФото(форма, снимокФормы(форма)), остановлено]);
    const отправлен = з => {
      if (!тотЖеЧат() || контроллер.signal.aborted) return;
      const окно = деталиФормы(форма);
      if (окно) окно.прошлый = з;
      запомнитьПромпт(чат, метка, { ...з, описание: параметры.описание.trim() });
    };
    const файл = await Promise.race([создатьФото({ люди, ход: ходСнимка, ...параметры, ...выбор, адресатИгрок, метка, отправлен }, текст => {
      if (typeof текст === 'string' && !контроллер.signal.aborted) { ход.статус = текст; показать(); }
    }, контроллер.signal, загрузить), остановлено]);
    if (!тотЖеЧат()) return;
    // Картинка пришла и оплачена: останавливать больше нечего, осталось сохранить.
    ход.стоп = null;
    показать();
    детали?.запомнить(выбор);
    ход.статус = '';
    await принять(файл, текущая());
  } catch (e) {
    // Остановил игрок — это не ошибка, красной строки не нужно.
    ход.остановлен = контроллер.signal.aborted || !!e?.отменил;
    ход.статус = ход.остановлен ? '' : String(e?.message || e);
    if (e?.кПрофилюФото) setTimeout(() => открытьКтоПишет(текущая()), 0);
  } finally {
    ход.стоп = null;
    наблюдение.disconnect();
    clearTimeout(сверка);
    delete форма.__отменитьФото;
    if (идутФото.get(метка) === ход) идутФото.delete(метка);
    ход.идёт = false;
    if (тотЖеЧат()) показать();
    for (const ф of занятые) освободить(ф, ход.статус);
    // Под высоким снимком строка ошибки уходила за край: казалось, что ничего не случилось.
    const сбой = ход.статус && !ход.остановлен && текущая(), строка = сбой && сбой.querySelector('[data-phone-gen-status]');
    const где = сбой && (сбой.parentElement || сбой).getBoundingClientRect?.();
    if (строка && где && где.bottom > 0 && где.top < innerHeight) строка.scrollIntoView?.({ block: 'nearest' });
  }
}

/* --- Снимки на экране — ассистенту (assistant-photo.js) ------------------------------- */

const следят = new Set();
/** f(метка, { статус, идёт }) — ход генерации любого снимка. → снять. */
export function следитьЗаФото(f) { следят.add(f); return () => следят.delete(f); }

const ФОРМЫ = '.hud-message-photo-action, .hud-pgl-item:not(.is-saved), .hud-uc-sheet';
const естьПуск = форма => !!форма.querySelector('[data-phone-generate]');
/** Форма снимка по метке — в самой новой карточке. */
export function найтиФорму(метка) {
  if (метка === 'draft') return [...document.querySelectorAll('.hud-uc-sheet')].filter(естьПуск).at(-1) || null;
  if (!/^\.hud-(?:message-photo-action|phone-emulator)\[[^\n]{1,260}$/.test(String(метка || ''))) return null;
  const найти = () => [...document.querySelectorAll(метка)].at(-1) || null;
  try { return найти() || (связьФото.телефоны?.(), найти()); } catch (_) { return null; }
}
const авторФормы = (форма) => форма.dataset.shotAuthor || (форма.matches('.hud-pgl-item') ? форма.closest('.hud-phone-emulator')?.dataset.phoneOwner : имяИгрока()) || '';
/** Адрес нарисованной картинки: в сообщении — img, в «Галерее» — фон плитки (render/phone-settings.js). */
function картинкаФормы(форма) {
  if (форма.matches('.hud-message-photo-action')) {
    const снимок = форма.parentElement?.querySelector('.hud-msg-photo');
    // Адрес известен раньше, чем картинка загрузится.
    return снимок?.querySelector('img')?.src || снимок?.dataset.mediaSrc || '';
  }
  if (форма.matches('.hud-uc-sheet')) return форма.querySelector('.hud-uc-preview:not([hidden]) img')?.src || '';
  const плитка = форма.querySelector('.hud-pgl-ph');
  return (плитка && /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(плитка).backgroundImage)?.[1]) || '';
}
/** Что за снимок: { метка, вид, описание, подпись, время, автор, владелец, перехват, видео, картинка, идёт, статус }. */
export function сведенияСнимка(форма) {
  const с = снимокФормы(форма), метка = меткаФормы(форма), ход = идутФото.get(метка);
  return { метка, вид: с.вид, описание: с.описание.trim(), подпись: форма.dataset.shotCap || '', время: с.время || '', автор: авторФормы(форма),
    владелец: форма.closest('.hud-phone-emulator')?.dataset.phoneOwner || '',
    перехват: !!форма.closest('[id^="content-intercept"]') && !форма.closest('[data-user-chat]'), видео: !!форма.parentElement?.querySelector('.hud-msg-video'), картинка: картинкаФормы(форма), идёт: !!ход?.идёт, статус: ход?.статус || форма.querySelector('[data-phone-gen-status]')?.textContent || '' };
}
/** Снимки, которые сейчас можно нарисовать: новые карточки — раньше, каждый снимок — один раз. */
export function снимкиНаЭкране(сколько = 25) {
  try { связьФото.телефоны?.(); } catch (e) { console.warn('[TavernOS HUD] вкладка телефона для ассистента', e); }
  const были = new Set(), out = [];
  const карточки = new Map();
  for (const ф of document.querySelectorAll(ФОРМЫ)) {
    const к = ф.closest('.mes, .hud-side-mes');
    if (естьПуск(ф)) карточки.set(к, [...(карточки.get(к) || []), ф]);
  }
  for (const формы of [...карточки.values()].reverse()) {
    // В переписке новое снизу, в «Галерее» — сверху. Чужие переписки — после своих телефонов.
    const чужая = ф => !!ф.closest('[id^="content-intercept"]'), плитка = ф => ф.matches('.hud-pgl-item');
    for (const ф of [...формы.filter(ф => !плитка(ф) && !чужая(ф)).reverse(), ...формы.filter(плитка), ...формы.filter(ф => !плитка(ф) && чужая(ф)).reverse()]) {
      const метка = меткаФормы(ф);
      if (!метка || были.has(метка) || out.length >= сколько) continue;
      были.add(метка);
      out.push(ф);
    }
  }
  return out;
}
/** Окно «Детали кадра» этого снимка с прочитанными людьми — не показывая его. null — снимка на экране нет. */
export async function деталиСнимка(метка) {
  const форма = найтиФорму(метка);
  if (!форма) return null;
  const окно = окноФормы(форма);
  // Окно сейчас перед игроком и заполняется им: перечитывать людей у него под руками нельзя.
  if (окно.open) await окно.чтение;
  else await окно.привязать({ форма, игрок: имяИгрока(), автор: авторФормы(форма), место: форма.closest('.hud-phone-emulator')?.dataset.shotScene || '' });
  return окно;
}
/** Окно этого снимка, если его уже открывали или заполняли; новое не создаёт. */
export function деталиЕсли(метка) { const форма = найтиФорму(метка); return (форма && деталиФормы(форма)) || null; }
/** Открыть «Детали кадра» / запустить рисование — теми же кнопками, что нажала бы она сама. */
export function нажатьУСнимка(метка, что) {
  const к = найтиФорму(метка)?.querySelector(что === 'детали' ? '[data-uc="shot-options"]' : '[data-phone-generate]');
  if (!к || к.disabled) return false;
  к.click();
  return true;
}
