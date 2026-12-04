// hud-manager/render/phone-settings.js
//
// Всё, что про сам аппарат, а не про его данные:
// — приложение «Настройки» внутри телефона: те же ключи, что в основных
//   настройках и в Кастомизации. Поля темы носят классы .hud-theme-*-input —
//   их разбирает общий обработчик (events.js): наследование темы, запись,
//   применение и синхронизация с открытой Кастомизацией уже там;
// — физические кнопки: цифры кнопочного, «назад» на Android, виджет;
// — свой фон у отдельного чата.
//
// Разметку «Настроек» собираем при открытии приложения: так значения всегда
// свежие, а каждая карточка с телефоном не тащит сотню полей.

import { settings, унаследованноеТелефоном } from '../settings.js?v=23.90.40-species.1';
import { полеВкл } from '../deep-fields.js?v=23.90.40-species.1';
import { escapeHtml, hudHashSeed } from '../utils.js?v=23.90.40-species.1';
import { ВИДЫ_БЛОКОВ } from './views.js?v=23.90.40-species.1';
import { т, английский } from '../i18n.js?v=23.90.40-species.1';
import { G_ICONS } from './icons.js?v=23.90.40-species.1';
import { значокПриложения, естьНабор } from './phone-icons.js?v=23.90.40-species.1';
import { ВИДЖЕТЫ, МАКС_ВИДЖЕТОВ, виджетыНастроек, виджетДоступен, этоВиджет, видВиджета, idВиджета, названиеВиджета, размерВиджета, следующийРазмер, названиеРазмера } from './phone-widget-list.js?v=23.90.40-species.1';
import { makeFontOptions } from '../fonts.js?v=23.90.40-species.1';

let сохранить = () => {}, применить = () => {}, перерисовать = () => {};
export function подключитьТелефонные(связь) {
  сохранить = связь.saveSettings || сохранить;
  применить = связь.applyThemeColors || применить;
  перерисовать = связь.перерисоватьКарточкиЧата || перерисовать;
}

// --- Варианты -----------------------------------------------------------------
export const ВИДЫ_АППАРАТА = [['iphone', 'Айфон'], ['android', 'Андроид'], ['keypad', 'Кнопочный']];
export const ТРЕЩИНЫ = [['off', 'Целый'], ['light', 'Трещина'], ['heavy', 'Разбит']];
export const СТИЛИ_УВЕДОМЛЕНИЙ = [['stack', 'Стопка'], ['pill', 'Пилюля'], ['ring', 'Таймер-кольцо'], ['bubble', 'Пузырь']];
export const ЧАСЫ_БЛОКИРОВКИ = [['classic', 'Обычные'], ['stacked', 'В два ряда'], ['thin', 'Тонкие'], ['mono', 'Табло'], ['analog', 'Со стрелками']];
// Виды пузырей: форма и материал (css/phone-skins.css, data-hud-bub на корне).
export const ВИДЫ_ПУЗЫРЕЙ = [['classic', 'Обычные'], ['tail', 'С хвостиком'], ['round', 'Круглые'], ['sharp', 'Строгие'], ['leaf', 'Лепесток'], ['outline', 'Контур'], ['glass', 'Стекло'], ['retro', 'Комикс']];
export const НАЧЕРТАНИЯ_ЧАСОВ = [['', 'Как в стиле'], ['200', 'Тонкие'], ['400', 'Обычные'], ['700', 'Жирные']];

// --- Готовые темы телефона ------------------------------------------------------
// Тема — набор тех же ключей, что правятся в разделе «Тема» и «Сообщения».
// [id, название, фон: начало, конец, акцент, корпус, исходящие: начало, конец,
//  свечение экрана %, скругление иконок, скругление пузырей, блюр стекла, вид пузырей]
export const КЛЮЧИ_ТЕМЫ = ['phoneBgStart', 'phoneBgEnd', 'phoneBgAlpha', 'phoneAccent', 'phoneBlur', 'phoneScreenGlow', 'phoneIconRadius',
  'phoneBubbleRadius', 'phoneFrameColor', 'msgInBg', 'msgInAlpha', 'msgOutStart', 'msgOutEnd', 'msgOutAlpha', 'phoneBubbleStyle'];
const ТЕМЫ_СЫРЬЁ = [
  ['midnight', 'Полночь', '#101a33', '#05070f', '#7fb4ff', '#1b2233', '#3d6fd8', '#7fb4ff', 40, 15, 16, 14, 'tail'],
  ['cherry', 'Вишня', '#3a0a18', '#12030a', '#ff5c7a', '#2a1016', '#c2264b', '#ff7a8f', 45, 16, 18, 14, 'leaf'],
  ['neon', 'Неон', '#07010f', '#000000', '#00f0ff', '#101018', '#00b3d6', '#c03cff', 85, 12, 12, 10, 'outline'],
  ['mint', 'Мята', '#0f2a22', '#040d0a', '#5fe0b0', '#18241f', '#1f9e78', '#5fe0b0', 35, 18, 18, 14, 'round'],
  ['amber', 'Янтарь', '#2e1c0b', '#0d0804', '#ffb347', '#2b2116', '#c9782a', '#ffb347', 40, 14, 14, 12, 'retro'],
  ['lavender', 'Лаванда', '#231a3d', '#0c0915', '#b79cff', '#221d31', '#7d5ce0', '#c4a8ff', 40, 20, 20, 16, 'glass'],
  ['ocean', 'Океан', '#08304a', '#03101b', '#3fc1ff', '#14232e', '#1b7fc4', '#3fd5e8', 45, 16, 17, 16, 'tail'],
  ['sunset', 'Закат', '#341236', '#170810', '#ff8a5c', '#2b1722', '#c4467a', '#ff8a5c', 50, 16, 18, 14, 'round'],
  ['graphite', 'Графит', '#1e1f23', '#0a0a0c', '#e6e6e6', '#202124', '#55585f', '#8a8e96', 0, 8, 8, 6, 'sharp'],
  ['forest', 'Лес', '#132a17', '#050c06', '#a8d672', '#1b2418', '#4f8a2e', '#a8d672', 30, 14, 15, 12, 'leaf'],
];
export const ТЕМЫ_ТЕЛЕФОНА = ТЕМЫ_СЫРЬЁ.map(([id, имя, нач, кон, акц, корп, исх1, исх2, свет, иконки, пузыри, блюр, вид]) => ({ id, имя, з: {
  phoneBgStart: нач, phoneBgEnd: кон, phoneBgAlpha: 94, phoneAccent: акц, phoneBlur: блюр, phoneScreenGlow: свет, phoneIconRadius: иконки,
  phoneBubbleRadius: пузыри, phoneFrameColor: корп, msgInBg: '#ffffff', msgInAlpha: 12, msgOutStart: исх1, msgOutEnd: исх2, msgOutAlpha: 88, phoneBubbleStyle: вид,
} }));
// Готовые палитры пузырей: [id, входящие, исходящие: начало, конец].
export const ПАЛИТРЫ_ПУЗЫРЕЙ = [
  ['sky', '#ffffff', '#2badde', '#a9789a'], ['rose', '#ffffff', '#d6457a', '#ff8fb1'], ['lilac', '#ffffff', '#6f5ad6', '#b39bff'],
  ['ocean', '#9fd8ff', '#1b6fc4', '#3fc1ff'], ['mint', '#c8ffe9', '#1f9e78', '#6be3b5'], ['gold', '#ffe7b8', '#b9781f', '#f0c060'],
  ['ember', '#ffd2c2', '#c23a1f', '#ff8a4c'], ['ink', '#ffffff', '#3a3d45', '#6b707a'],
];
const палитра = (id) => ПАЛИТРЫ_ПУЗЫРЕЙ.find(([к]) => к === id) || null;
// Свой набор («Мои пресеты»): тема, пузыри, аппарат и часы блокировки.
// Обои не входят: они у каждого владельца свои и живут в чате.
export const КЛЮЧИ_ПРЕСЕТА = [...КЛЮЧИ_ТЕМЫ, 'phoneFont', 'phoneFontSize', 'phoneGlow', 'phoneDevice', 'phoneCracks', 'phoneNotifStyle',
  'phoneLockClock', 'phoneIconsView', 'phoneLockScale', 'phoneLockWeight', 'phoneLockColor', 'phoneLockDate'];
const ЦВЕТ = /^#[0-9a-f]{6}$/i;
// Пресет приходит из настроек (их синхронизирует Таверна): берём только
// свои ключи и значения простых типов.
export function чистыйПресет(v) {
  const вых = {};
  if (!v || typeof v !== 'object') return вых;
  for (const к of КЛЮЧИ_ПРЕСЕТА) {
    const з = v[к];
    if (typeof з === 'number' && Number.isFinite(з)) вых[к] = з;
    else if (typeof з === 'boolean') вых[к] = з;
    else if (typeof з === 'string' && з.length <= 200 && !/[<>{};]/.test(з)) вых[к] = з;
  }
  return вых;
}
const темаВключена = (т) => settings.phoneThemeAuto === false && КЛЮЧИ_ТЕМЫ.every(к => String(settings[к]) === String(т.з[к]));
const числоИли = (v, от, до, иначе) => { const ч = Number(v); return Number.isFinite(ч) && v !== '' && v !== null ? Math.min(до, Math.max(от, ч)) : иначе; };

export const ПРИЛОЖЕНИЯ_ТЕЛЕФОНА = [['phoneAppCalls', 'Звонки'], ['phoneAppWeather', 'Погода'], ['phoneAppHealth', 'Здоровье'], ['phoneAppMessages', 'Сообщения'], ['phoneAppContacts', 'Контакты'],
  ['phoneAppWallet', 'Кошелёк'], ['phoneAppCalendar', 'Календарь'], ['phoneAppGallery', 'Галерея'], ['phoneAppNotes', 'Заметки'], ['phoneAppMaps', 'Карты'],
  ['phoneAppSearch', 'Поиск'], ['phoneAppMusic', 'Музыка'], ['phoneAppRumors', 'Слухи']];

// Метка на корне — только если изменилась: запись того же значения будит
// наблюдателей Таверны, а Кастомизация зовёт это на каждый шаг ползунка.
const задатьМетку = (эл, ключ, знач) => { if (знач == null) { if (ключ in эл.dataset) delete эл.dataset[ключ]; } else if (эл.dataset[ключ] !== знач) эл.dataset[ключ] = знач; };

// Значение на корне страницы — вид выбирается стилями, без перерисовки карточек.
export function применитьВидТелефона(root) {
  if (!root || !root.dataset) return;
  const из = (список, ключ) => (список.some(([к]) => к === settings[ключ]) ? settings[ключ] : список[0][0]);
  задатьМетку(root, 'hudPhone', из(ВИДЫ_АППАРАТА, 'phoneDevice'));
  задатьМетку(root, 'hudPhoneCracks', из(ТРЕЩИНЫ, 'phoneCracks'));
  задатьМетку(root, 'hudPhoneNotif', из(СТИЛИ_УВЕДОМЛЕНИЙ, 'phoneNotifStyle'));
  задатьМетку(root, 'hudPhoneClock', из(ЧАСЫ_БЛОКИРОВКИ, 'phoneLockClock'));
  // Часы блокировки: размер, начертание, цвет, дата (css/phone-skins.css).
  if (root.style && root.style.setProperty) {
    root.style.setProperty('--hud-lock-k', String(числоИли(settings.phoneLockScale, 60, 140, 100) / 100));
    const цвет = ЦВЕТ.test(String(settings.phoneLockColor || '')) ? settings.phoneLockColor : '';
    if (цвет) root.style.setProperty('--hud-lock-ink', цвет); else root.style.removeProperty('--hud-lock-ink');
    задатьМетку(root, 'hudLockInk', цвет ? '1' : null);
  }
  const вес = String(settings.phoneLockWeight || '');
  задатьМетку(root, 'hudLockW', НАЧЕРТАНИЯ_ЧАСОВ.some(([к]) => к && к === вес) ? вес : null);
  задатьМетку(root, 'hudLockDate', settings.phoneLockDate === false ? 'off' : null);
  const пузырь = String(settings.phoneBubbleStyle || '');
  задатьМетку(root, 'hudBub', пузырь !== 'classic' && ВИДЫ_ПУЗЫРЕЙ.some(([к]) => к === пузырь) ? пузырь : null);
  // Аватарки в чатах на узком экране (css/compact.css): общий выключатель и где.
  if (root.classList) {
    const есть = settings.phoneChatAvatars !== false;
    for (const [ключ, класс] of АВАТАРКИ_ЧАТОВ) root.classList.toggle(класс, есть && settings[ключ] !== false);
  }
}
// Ключ настройки → класс на корне страницы.
export const АВАТАРКИ_ЧАТОВ = [['phoneChatAvatarsGroup', 'hud-msgava-group'], ['phoneChatAvatarsPrivate', 'hud-msgava-private'], ['phoneChatAvatarsIntercepts', 'hud-msgava-intercept']];
export const ГАЛКИ_АВАТАРОК = [['phoneChatAvatarsGroup', 'В групповых', 'Лица у входящих в групповых переписках: по ним видно, кто из участников пишет'],
  ['phoneChatAvatarsPrivate', 'В личных чатах', 'Лицо собеседника у входящих в личной переписке'],
  ['phoneChatAvatarsIntercepts', 'В перехватах', 'Лица у сообщений в перехваченных чужих переписках']];

// --- Главный экран: порядок плиток и док ----------------------------------------
// phoneHomeOrder — id приложений в порядке плиток (кого нет в списке — в
// конце, в обычном порядке); phoneDock — до четырёх id в доке внизу экрана.
export const ПРИЛОЖЕНИЯ_ГЛАВНОГО = [...ПРИЛОЖЕНИЯ_ТЕЛЕФОНА.map(([к, п]) => [к.replace('phoneApp', '').toLowerCase(), п, к]), ['settings', 'Настройки', 'phoneAppSettings']];
export const МЕСТ_В_ДОКЕ = 4;
// Виджеты (render/phone-widgets.js) стоят в том же порядке, что и плитки:
// 'w:погода' среди id приложений. Виджет, которого нет в списке, — наверху.
const этоПриложение = (x) => typeof x === 'string' && ПРИЛОЖЕНИЯ_ГЛАВНОГО.some(([id]) => id === x);
const списокId = (v) => (Array.isArray(v) ? v.filter(x => этоПриложение(x) || этоВиджет(x)) : []);
export const порядокГлавного = () => {
  const стоят = виджетыНастроек().map(в => idВиджета(в.k));
  const свой = [...new Set(списокId(settings.phoneHomeOrder))].filter(id => !этоВиджет(id) || стоят.includes(id));
  return [...стоят.filter(id => !свой.includes(id)), ...свой, ...ПРИЛОЖЕНИЯ_ГЛАВНОГО.map(([id]) => id).filter(id => !свой.includes(id))];
};
// Выключенное приложение место в доке не занимает: раньше «Музыка», убранная
// в настройках, держала одно из четырёх мест, док с тремя плитками считался
// полным, а убрать её из дока было нельзя. Её место запоминаем в хвосте
// списка (докСкрытые) — включите снова, и она вернётся в док, если есть место.
const докВесь = () => [...new Set(списокId(settings.phoneDock))].filter(этоПриложение);
export const докГлавного = () => докВесь().filter(id => видна(id)).slice(0, МЕСТ_В_ДОКЕ);
export const докСкрытые = () => докВесь().filter(id => !видна(id));
/** Плитки главного экрана: { сетка, док } — по настройкам порядка и дока. */
export function раскладкаГлавного(приложения) {
  const список = Array.isArray(приложения) ? приложения : [];
  const место = new Map(порядокГлавного().map((id, i) => [id, i]));
  const поПорядку = список.map((a, i) => [a, место.has(a.id) ? место.get(a.id) : 1000 + i]).sort((x, y) => x[1] - y[1]).map(([a]) => a);
  const док = докГлавного();
  return {
    сетка: поПорядку.filter(a => !док.includes(a.id)),
    док: док.map(id => поПорядку.find(a => a.id === id)).filter(Boolean),
  };
}
// Плитка есть на экране: приложение включено, а «Музыка» и «Слухи» живут,
// только пока включены музыка сцены и мир (как в render/phone.js).
const видна = (id) => {
  if (этоВиджет(id)) { const k = видВиджета(id); return виджетДоступен(k) && виджетыНастроек().some(в => в.k === k); }
  const з = ПРИЛОЖЕНИЯ_ГЛАВНОГО.find(([к]) => к === id);
  if (!з || settings[з[2]] === false) return false;
  if (id === 'music') return settings.enableMusic === true;
  if (id === 'rumors') return settings.enableWorld !== false;
  return true;
};
function главныйРазметка() {
  const док = докГлавного(), полон = док.length >= МЕСТ_В_ДОКЕ;
  const вкл = порядокГлавного().filter(видна);
  const виджеты = виджетыНастроек();
  const строки = вкл.map((id, i) => {
    const стрелки = `<button type="button" data-home-move="-1" aria-label="Выше"${i === 0 ? ' disabled' : ''}>↑</button>`
      + `<button type="button" data-home-move="1" aria-label="Ниже"${i === вкл.length - 1 ? ' disabled' : ''}>↓</button>`;
    if (этоВиджет(id)) {
      const k = видВиджета(id), в = виджеты.find(x => x.k === k) || { s: 'w' };
      return `<div class="hud-phome-row is-widget" data-home-app="${id}"><span class="hud-phome-name"><i class="hud-phome-wmark" aria-hidden="true"></i>${названиеВиджета(k)}</span>${стрелки}`
        + `<button type="button" class="hud-phome-size" data-home-size title="${{ s: 'Малый — 2×2', w: 'Широкий — 4×2', l: 'Большой — 4×4' }[размерВиджета(в.s)]}. Нажмите, чтобы сменить">${названиеРазмера(в.s)}</button>`
        + `<button type="button" data-home-remove aria-label="Убрать виджет" title="Убрать виджет">×</button></div>`;
    }
    const имя = (ПРИЛОЖЕНИЯ_ГЛАВНОГО.find(([к]) => к === id) || [])[1] || id;
    const вДоке = док.includes(id);
    return `<div class="hud-phome-row${вДоке ? ' is-dock' : ''}" data-home-app="${id}"><span class="hud-phome-name">${имя}</span>${стрелки}`
      + `<button type="button" class="hud-phome-dock" data-home-dock aria-pressed="${вДоке}"${!вДоке && полон ? ' disabled' : ''}>Док</button></div>`;
  }).join('');
  const своё = списокId(settings.phoneHomeOrder).length || док.length;
  const можно = виджеты.length < МАКС_ВИДЖЕТОВ ? ВИДЖЕТЫ.filter(([k]) => виджетДоступен(k) && !виджеты.some(в => в.k === k)) : [];
  const добавить = можно.length ? `<div class="hud-phome-add"><span>Добавить виджет:</span>${можно.map(([k, имя]) => `<button type="button" data-home-add="${k}">+ ${имя}</button>`).join('')}</div>` : '';
  return примерРаскладки() + `<div class="hud-phome">${строки}</div>${добавить}<p class="hud-phome-hint">В доке до четырёх приложений: они стоят внизу главного экрана. Виджеты и плитки можно и перетащить: зажмите любую на главном экране.</p>`
    + `<div class="hud-chatbg-row"><button type="button" data-home-reset${своё ? '' : ' disabled'}>Как было</button></div>`;
}

/** Запись раскладки из режима правки на главном экране (phone-home-edit.js). */
export function записатьРаскладку(набор) {
  Object.assign(settings, набор);
  сохранить();
}
/** Виджеты: добавить, убрать, сменить размер. Возвращает новый набор настроек. */
export function правкаВиджетов(что, k, размер = '') {
  const виджеты = виджетыНастроек();
  const id = idВиджета(k);
  if (что === 'add') {
    if (!виджетДоступен(k) || виджеты.some(в => в.k === k) || виджеты.length >= МАКС_ВИДЖЕТОВ) return null;
    // Новый — наверх, как на настоящем телефоне.
    return { phoneWidgets: [{ k, s: 's' }, ...виджеты], phoneHomeOrder: [id, ...порядокГлавного().filter(x => x !== id)] };
  }
  if (что === 'remove') return { phoneWidgets: виджеты.filter(в => в.k !== k), phoneHomeOrder: порядокГлавного().filter(x => x !== id) };
  // Размер: заданный (протянули ручку) или следующий по кругу.
  if (что === 'size') return { phoneWidgets: виджеты.map(в => (в.k === k ? { k, s: размер ? размерВиджета(размер) : следующийРазмер(в.s) } : в)) };
  return null;
}
function кликПоГлавному(e) {
  const т = e.target;
  const ряд = т.closest('[data-home-app]');
  const раздел = т.closest('.hud-pset-home');
  if (!раздел) return false;
  if (т.closest('[data-home-reset]')) { e.preventDefault(); записатьГлавный({ phoneHomeOrder: [], phoneDock: [] }, раздел); return true; }
  const добавить = т.closest('[data-home-add]');
  if (добавить) { e.preventDefault(); const н = правкаВиджетов('add', добавить.dataset.homeAdd); if (н) записатьГлавный(н, раздел); return true; }
  if (!ряд) return false;
  const id = ряд.dataset.homeApp;
  if (этоВиджет(id) && (т.closest('[data-home-size]') || т.closest('[data-home-remove]'))) {
    e.preventDefault();
    const н = правкаВиджетов(т.closest('[data-home-size]') ? 'size' : 'remove', видВиджета(id));
    if (н) записатьГлавный(н, раздел);
    return true;
  }
  const сдвиг = т.closest('[data-home-move]');
  if (сдвиг) {
    e.preventDefault();
    // Двигаем среди видимых плиток: выключенные приложения не мешают.
    const весь = порядокГлавного();
    const видимые = весь.filter(видна);
    const i = видимые.indexOf(id), j = i + Number(сдвиг.dataset.homeMove);
    if (i < 0 || j < 0 || j >= видимые.length) return true;
    const сосед = видимые[j];
    const a = весь.indexOf(id), b = весь.indexOf(сосед);
    [весь[a], весь[b]] = [весь[b], весь[a]];
    записатьГлавный({ phoneHomeOrder: весь }, раздел);
    return true;
  }
  if (т.closest('[data-home-dock]')) {
    e.preventDefault();
    const док = докГлавного();
    const новый = док.includes(id) ? док.filter(x => x !== id) : [...док, id].slice(0, МЕСТ_В_ДОКЕ);
    записатьГлавный({ phoneDock: [...новый, ...докСкрытые().filter(x => x !== id)] }, раздел);
    return true;
  }
  return false;
}
function записатьГлавный(набор, раздел) {
  Object.assign(settings, набор);
  сохранить();
  нужнаПерерисовка = true;
  const тело = раздел.querySelector('.hud-pset-home-body');
  if (тело) тело.innerHTML = главныйРазметка();
}

// --- Маленькие примеры над разделами ---------------------------------------------
// Как образец переписки в настройках Telegram: в начале раздела — крошечный
// экран, и правка поля сразу видна на нём. Примеры собраны из тех же классов,
// что и сам телефон: переменные темы и атрибуты вида лежат на корне страницы,
// поэтому пример меняется без перерисовки (css/phone-skins.css, .hud-pprev).
// Перерисовываются только значки (набор грузится отдельно) и раскладка.
const ЗНАЧОК_ПРИМЕРА = { calls: 'handset', weather: 'weather', health: 'health', messages: 'chat', contacts: 'person', wallet: 'card', calendar: 'cal', gallery: 'image', notes: 'note', maps: 'map', search: 'glass', music: 'music', rumors: 'people', settings: 'gear' };
const имяПриложения = (id) => (ПРИЛОЖЕНИЯ_ГЛАВНОГО.find(([к]) => к === id) || [])[1] || id;
const плиткаПримера = (id) => {
  const набор = значокПриложения(id, '');
  return `<span class="hud-phone-app"><span${естьНабор() && набор ? ' class="has-pi"' : ''}>${набор}${G_ICONS[ЗНАЧОК_ПРИМЕРА[id]] || ''}</span><small>${имяПриложения(id)}</small></span>`;
};
const пример = (вид, тело) => `<div class="hud-pprev is-${вид}" aria-hidden="true" data-pprev="${вид}">${тело}</div>`;
const строкаСостояния = (время) => `<div class="hud-pprev-status"><span>${escapeHtml(время)}</span><span class="hud-phone-status-glyphs"><span class="hud-phone-sig"><i></i><i></i><i></i><i></i></span><span class="hud-phone-bat"></span></span></div>`;

function примерАппарата() {
  return пример('device', `<span class="hud-pprev-phone"><span class="hud-pprev-scr">${строкаСостояния('21:00')}<b class="hud-pprev-clock">21:00</b><span class="hud-phone-cracks"></span></span><span class="hud-pprev-keys">${'<i></i>'.repeat(12)}</span></span>`);
}
// Часы и дата — с настоящего экрана блокировки этого телефона (те же вид,
// размер, начертание и цвет), уведомление — образец.
function примерБлокировки(корпус) {
  const экран = корпус && корпус.querySelector ? корпус.querySelector('.hud-phone-lockscreen') : null;
  const взять = (с) => (экран && экран.querySelector(с) ? экран.querySelector(с).outerHTML : '');
  const часы = взять('.hud-phone-lock-time') + взять('.hud-phone-lock-analog') || '<div class="hud-phone-lock-time"><span class="h">21</span><i class="c">:</i><span class="m">00</span></div>';
  const день = взять('.hud-phone-lock-day') || '<div class="hud-phone-lock-day">Среда, 12.03</div>';
  const уведомление = `<div class="hud-phone-lock-notifications"><div class="hud-phone-lock-notice"><em>20:40</em><span>${G_ICONS.chat} Сообщения</span><b>Вера</b><small>Ты где? Все уже собрались</small></div></div>`;
  return пример('lock', `<div class="hud-pprev-lock">${часы}${день}${уведомление}</div>`);
}
function примерТемы() {
  return пример('home', `<div class="hud-pprev-home">${строкаСостояния('21:00')}<div class="hud-phone-app-grid">${['messages', 'calls', 'weather', 'gallery'].map(плиткаПримера).join('')}</div>`
    + `<div class="hud-phone-dock" style="--dock-n:4">${['contacts', 'maps', 'notes', 'settings'].map(плиткаПримера).join('')}</div></div>`);
}
function примерПереписки() {
  const пузырь = (кто, текст, время) => `<div class="hud-msg-wrapper ${кто}"><div class="hud-msg-content"><div class="hud-msg-bubble">${текст}<div class="hud-msg-meta"><span class="hud-msg-time">${время}</span></div></div></div></div>`;
  return пример('chat', `<div class="hud-phone-chat-area hud-pprev-chat">${пузырь('incoming', 'Ты где? Все уже собрались', '20:40')}${пузырь('outgoing', 'Бегу, буду через пять минут', '20:41')}${пузырь('incoming', 'Возьми зонт, тут ливень', '20:42')}</div>`);
}
function примерЗначков() {
  return пример('icons', `<div class="hud-phone-app-grid">${['calls', 'weather', 'health', 'messages', 'contacts', 'wallet', 'calendar', 'gallery'].map(плиткаПримера).join('')}</div>`);
}
// Раскладка главного экрана — схемой: плитки по порядку, виджеты полосками, док внизу.
function примерРаскладки() {
  const док = докГлавного();
  const вкл = порядокГлавного().filter(видна);
  const виджеты = виджетыНастроек();
  const клетки = вкл.filter(id => !док.includes(id)).map(id => {
    if (этоВиджет(id)) { const в = виджеты.find(x => x.k === видВиджета(id)) || { s: 'w' }; return `<span class="hud-pprev-w${в.s === 's' ? ' is-s' : ''}"><small>${названиеВиджета(видВиджета(id))}</small></span>`; }
    return `<span class="hud-pprev-t">${G_ICONS[ЗНАЧОК_ПРИМЕРА[id]] || ''}</span>`;
  }).join('');
  const низ = док.length ? `<span class="hud-pprev-dock">${док.map(id => `<span class="hud-pprev-t">${G_ICONS[ЗНАЧОК_ПРИМЕРА[id]] || ''}</span>`).join('')}</span>` : '';
  return пример('layout', `<span class="hud-pprev-mini"><span class="hud-pprev-cells">${клетки}</span>${низ}</span>`);
}
function примерПриложений() {
  const вкл = ПРИЛОЖЕНИЯ_ГЛАВНОГО.map(([id]) => id).filter(id => id !== 'settings' && видна(id));
  return пример('apps', вкл.length ? `<div class="hud-phone-app-grid">${вкл.map(плиткаПримера).join('')}</div>` : '<span class="hud-pprev-none">Все приложения выключены</span>');
}
// Значки и выключенные приложения меняют разметку — пример собирается заново.
function обновитьПримеры(откуда) {
  const место = откуда && откуда.closest ? откуда.closest('.hud-pset') : null;
  if (!место) return;
  const заново = { home: примерТемы, icons: примерЗначков, apps: примерПриложений, layout: примерРаскладки };
  место.querySelectorAll('[data-pprev]').forEach(п => { const f = заново[п.dataset.pprev]; if (f) п.outerHTML = f(); });
}
// Выключили приложение — его строка уходит и из списка «Главного экрана».
function обновитьРаскладку(откуда) {
  const тело = откуда && откуда.closest ? (откуда.closest('.hud-pset') || { querySelector: () => null }).querySelector('.hud-pset-home-body') : null;
  if (тело) тело.innerHTML = главныйРазметка();
}

// --- Приложение «Настройки» ---------------------------------------------------
const значения = () => (settings.phoneThemeAuto !== false ? { ...settings, ...унаследованноеТелефоном() } : settings);
const строка = (подпись, поле) => `<div class="hud-pset-row"><label>${подпись}</label><div class="hud-pset-field">${поле}</div></div>`;
const выбор = (ключ, варианты, текущее) => `<select class="hud-theme-select-input" data-key="${ключ}">${варианты.map(([к, п]) => `<option value="${к}"${String(текущее) === к ? ' selected' : ''}>${escapeHtml(п)}</option>`).join('')}</select>`;
const цвет = (ключ, с) => `<input type="color" class="hud-theme-color-input" data-key="${ключ}" value="${escapeHtml(String(с[ключ] || '#000000'))}">`;
const ползунок = (ключ, от, до, с, единица = 'px') => `<input type="range" class="hud-theme-range-input" data-key="${ключ}" min="${от}" max="${до}" value="${escapeHtml(String(с[ключ] ?? от))}"><span>${escapeHtml(String(с[ключ] ?? от))}${единица}</span>`;
// Раздел — строка списка, как в настройках телефона: значок, название и то, что
// выбрано сейчас. Нажатие раскрывает раздел, остальные сворачиваются (details с
// общим name — по одному на телефон). Какой открыт — помним между перерисовками.
let открытыйРаздел = '';
let имяГруппы = 'hud-pset';
const свойЗначок = (d) => `<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// Свои значки разделов: палитра, главный экран (виджет и плитки), набор приложений.
const СВОИ_ЗНАЧКИ = {
  theme: свойЗначок('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.7-1-2.7 0-.9.7-1.6 1.6-1.6h2.1a4 4 0 0 0 4-4C20.5 6.7 16.7 3.5 12 3.5z"/><circle cx="7.6" cy="11.4" r="1.2"/><circle cx="10.2" cy="7.6" r="1.2"/><circle cx="14.6" cy="7.4" r="1.2"/>'),
  home: свойЗначок('<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="14" width="6.5" height="6" rx="1.6"/><rect x="13.5" y="14" width="6.5" height="6" rx="1.6"/>'),
  apps: свойЗначок('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'),
};
const ЗНАЧКИ_РАЗДЕЛОВ = { device: 'phone', lock: 'clock', walls: 'image', chat: 'chat', icons: 'gear' };
const раздел = (заголовок, тело, ключ = '', итог = '') => `<details class="hud-pset-group" data-pset-sec="${ключ}" name="${имяГруппы}"${ключ && ключ === открытыйРаздел ? ' open' : ''}>`
  + `<summary class="hud-pset-sum"><i class="hud-pset-ico" aria-hidden="true">${СВОИ_ЗНАЧКИ[ключ] || G_ICONS[ЗНАЧКИ_РАЗДЕЛОВ[ключ]] || ''}</i>`
  + `<span class="hud-pset-t"><b>${заголовок}</b>${итог ? `<small data-pset-sum>${итог}</small>` : '<small data-pset-sum></small>'}</span><i class="hud-pset-chev" aria-hidden="true"></i></summary>`
  + `<div class="hud-pset-body">${тело}</div></details>`;
// Редкое и тонкое — под «Тонкой настройкой»: сначала главный выбор и образец.
const тонко = (тело) => `<details class="hud-pset-more"><summary>Тонкая настройка</summary><div class="hud-pset-more-b">${тело}</div></details>`;
const подпись = (список, к) => ((список.find(([з]) => з === к) || [])[1] || '');
/** Что выбрано сейчас — строкой под названием раздела. */
export function итогРаздела(ключ) {
  try {
    if (ключ === 'device') return [подпись(ВИДЫ_АППАРАТА, settings.phoneDevice || 'iphone'), подпись(ТРЕЩИНЫ, settings.phoneCracks || 'off')].filter(Boolean).map(т).join(' · ');
    if (ключ === 'lock') return т(`Часы: ${подпись(ЧАСЫ_БЛОКИРОВКИ, settings.phoneLockClock || 'classic').toLowerCase()}`) + ' · ' + т(подпись(СТИЛИ_УВЕДОМЛЕНИЙ, settings.phoneNotifStyle || 'stack'));
    if (ключ === 'theme') { if (settings.phoneThemeAuto !== false) return т('Как HUD'); const тема = ТЕМЫ_ТЕЛЕФОНА.find(темаВключена); return т(тема ? тема.имя : 'Свои цвета'); }
    if (ключ === 'chat') return т(`Пузыри: ${подпись(ВИДЫ_ПУЗЫРЕЙ, settings.phoneBubbleStyle || 'classic').toLowerCase()}`);
    if (ключ === 'icons') { const виды = ((ВИДЫ_БЛОКОВ.find(в => в.ключ === 'phoneIconsView') || {}).виды) || {}; return т(виды[settings.phoneIconsView || 'auto'] || 'Авто по теме'); }
    if (ключ === 'home') { const в = виджетыНастроек().length, д = докГлавного().length; return т(`Виджетов: ${в} · в доке: ${д}`); }
    if (ключ === 'apps') { const все = ПРИЛОЖЕНИЯ_ТЕЛЕФОНА.length, вкл = ПРИЛОЖЕНИЯ_ТЕЛЕФОНА.filter(([к]) => settings[к] !== false).length; return т(`Включено ${вкл} из ${все}`); }
  } catch (_) { /* без итога */ }
  return '';
}
/** Обновить итоги разделов в открытых «Настройках» (после любой правки). */
export function обновитьИтоги(корень = document) {
  if (!корень || !корень.querySelectorAll) return;
  корень.querySelectorAll('.hud-pset-group[data-pset-sec]').forEach(г => {
    const м = г.querySelector(':scope > summary [data-pset-sum]');
    const т = итогРаздела(г.dataset.psetSec);
    if (м && т && м.textContent !== т) м.textContent = т;
  });
}

// Пузырёк палитры: входящий и исходящий градиентом.
const пузырьПалитры = ([id, вх, и1, и2], атрибут, вкл) => `<button type="button" class="hud-ptheme-bub${вкл ? ' is-on' : ''}" ${атрибут}="${id}" aria-pressed="${!!вкл}" aria-label="Палитра пузырей"><i style="background:${вх}"></i><i style="background:linear-gradient(135deg, ${и1}, ${и2})"></i></button>`;

// Образец вида: два пузыря тех же классов, что в переписке.
const видПузыря = ([к, имя]) => {
  const вкл = (settings.phoneBubbleStyle || 'classic') === к;
  return `<button type="button" class="hud-pbub${вкл ? ' is-on' : ''}" data-b="${к}" data-pset-bub="${к}" aria-pressed="${вкл}"><span class="hud-msg-wrapper incoming"><span class="hud-msg-bubble"></span></span><span class="hud-msg-wrapper outgoing"><span class="hud-msg-bubble"></span></span><span class="hud-pbub-name">${имя}</span></button>`;
};

function темыРазметка() {
  const карта = (т) => `<button type="button" class="hud-ptheme-card${темаВключена(т) ? ' is-on' : ''}" data-pset-theme="${т.id}" aria-pressed="${темаВключена(т)}" style="--t1:${т.з.phoneBgStart};--t2:${т.з.phoneBgEnd};--ta:${т.з.phoneAccent};--to1:${т.з.msgOutStart};--to2:${т.з.msgOutEnd};--tf:${т.з.phoneFrameColor}"><span class="hud-ptheme-mini"><i></i><i></i><i></i></span><span class="hud-ptheme-name">${т.имя}</span></button>`;
  const какHud = `<button type="button" class="hud-ptheme-card is-hud${settings.phoneThemeAuto !== false ? ' is-on' : ''}" data-pset-theme="hud" aria-pressed="${settings.phoneThemeAuto !== false}"><span class="hud-ptheme-mini"><i></i><i></i><i></i></span><span class="hud-ptheme-name">Как HUD</span></button>`;
  const свои = (Array.isArray(settings.phonePresets) ? settings.phonePresets : []).filter(п => п && typeof п === 'object');
  const чипы = свои.map((п, i) => `<span class="hud-ppreset"><button type="button" data-pset-preset="${i}" data-i18n-skip>${escapeHtml(String(п.n || 'Без имени').slice(0, 32))}</button><button type="button" class="hud-ppreset-x" data-pset-preset-del="${i}" aria-label="Удалить пресет">×</button></span>`).join('');
  return `<div class="hud-ptheme-row">${какHud}${ТЕМЫ_ТЕЛЕФОНА.map(карта).join('')}</div>`
    + `<div class="hud-ppresets"><div class="hud-ppresets-head">Мои пресеты</div>${чипы || '<div class="hud-ppresets-empty">Сохраните вид телефона, чтобы вернуть его одним нажатием</div>'}`
    + `<div class="hud-ppreset-save"><input type="text" maxlength="32" placeholder="Название" data-pset-preset-name aria-label="Название пресета"><button type="button" data-pset-preset-save>Сохранить текущий</button></div></div>`;
}

function часыРазметка() {
  const k = числоИли(settings.phoneLockScale, 60, 140, 100);
  const цвет = ЦВЕТ.test(String(settings.phoneLockColor || '')) ? settings.phoneLockColor : '';
  return строка('Размер часов', `<input type="range" data-pset-lock="phoneLockScale" min="60" max="140" step="5" value="${k}"><span>${k}%</span>`)
    + строка('Начертание часов', `<select data-pset-lock="phoneLockWeight">${НАЧЕРТАНИЯ_ЧАСОВ.map(([з, п]) => `<option value="${з}"${String(settings.phoneLockWeight || '') === з ? ' selected' : ''}>${п}</option>`).join('')}</select>`)
    + строка('Цвет часов', `<input type="color" data-pset-lock="phoneLockColor" value="${цвет || '#ffffff'}"><button type="button" class="hud-pset-mini" data-pset-lock-reset${цвет ? '' : ' disabled'}>Как в теме</button>`)
    + `<label class="hud-pset-row is-check"><input type="checkbox" data-pset-lock="phoneLockDate"${settings.phoneLockDate !== false ? ' checked' : ''}><span>Дата на экране блокировки</span></label>`;
}

export function разметкаНастроек(корпус = null) {
  имяГруппы = 'hud-pset-' + Math.random().toString(36).slice(2, 8);
  const с = значения();
  const виды = ((ВИДЫ_БЛОКОВ.find(в => в.ключ === 'phoneIconsView') || {}).виды) || { auto: 'Авто по теме' };
  const аппарат = строка('Вид телефона', выбор('phoneDevice', ВИДЫ_АППАРАТА, settings.phoneDevice || 'iphone'))
    + строка('Состояние экрана', выбор('phoneCracks', ТРЕЩИНЫ, settings.phoneCracks || 'off'))
    + строка('Цвет корпуса', цвет('phoneFrameColor', с));
  const блокировка = строка('Часы', выбор('phoneLockClock', ЧАСЫ_БЛОКИРОВКИ, settings.phoneLockClock || 'classic'))
    + строка('Уведомления', выбор('phoneNotifStyle', СТИЛИ_УВЕДОМЛЕНИЙ, settings.phoneNotifStyle || 'stack'))
    + тонко(строка('Карточек уведомлений', ползунок('phoneNotifMax', 1, 5, с, ''))
    + строка('Плотность уведомлений', ползунок('phoneNotifAlpha', 40, 100, с, '%'))
    + часыРазметка());
  const тема = темыРазметка() + тонко(`<label class="hud-pset-row is-check"><input type="checkbox" class="hud-phone-theme-auto"${settings.phoneThemeAuto !== false ? ' checked' : ''}><span>Наследовать тему HUD</span></label>`
    + строка('Фон: начало', цвет('phoneBgStart', с))
    + строка('Фон: конец', цвет('phoneBgEnd', с))
    + строка('Прозрачность фона', ползунок('phoneBgAlpha', 0, 100, с, '%'))
    + строка('Акцент', цвет('phoneAccent', с))
    + строка('Блюр стекла', ползунок('phoneBlur', 0, 30, с))
    + строка('Свечение экрана', ползунок('phoneScreenGlow', 0, 100, с, '%'))
    + строка('Свечение телефона', выбор('phoneGlow', [['on', 'Включено'], ['off', 'Выключено']], settings.phoneGlow === 'off' ? 'off' : 'on'))
    + строка('Шрифт', `<select class="hud-theme-select-input" data-key="phoneFont" data-pset-fonts="1"><option value="${escapeHtml(String(с.phoneFont || 'inherit'))}">…</option></select>`)
    + строка('Размер шрифта', ползунок('phoneFontSize', 10, 20, с))
    + строка('Скругление иконок', ползунок('phoneIconRadius', 6, 26, с)));
  const пузыри = `<div class="hud-pbub-row" role="group" aria-label="Вид пузырей">${ВИДЫ_ПУЗЫРЕЙ.map(видПузыря).join('')}</div>`
    + `<div class="hud-ptheme-pal" role="group" aria-label="Палитры пузырей">${ПАЛИТРЫ_ПУЗЫРЕЙ.map(п => пузырьПалитры(п, 'data-pset-pal', settings.msgInBg === п[1] && settings.msgOutStart === п[2] && settings.msgOutEnd === п[3])).join('')}</div>`
    + тонко(строка('Входящие', цвет('msgInBg', с) + ползунок('msgInAlpha', 0, 100, с, '%'))
    + строка('Исходящие: начало', цвет('msgOutStart', с))
    + строка('Исходящие: конец', цвет('msgOutEnd', с) + ползунок('msgOutAlpha', 0, 100, с, '%'))
    + строка('Скругление пузырей', ползунок('phoneBubbleRadius', 2, 24, с)))
    + `<label class="hud-pset-row is-check"><input type="checkbox" data-pset-ava="phoneChatAvatars"${settings.phoneChatAvatars !== false ? ' checked' : ''}><span>Аватарки в чатах на узких экранах</span></label>`
    + ГАЛКИ_АВАТАРОК.map(([к, п]) => `<label class="hud-pset-row is-check hud-pset-sub" data-pset-ava-where${settings.phoneChatAvatars !== false ? '' : ' hidden'}><input type="checkbox" data-pset-ava="${к}"${settings[к] !== false ? ' checked' : ''}><span>${п}</span></label>`).join('');
  const значки = строка('Иконки приложений', `<select data-pset-redraw="phoneIconsView">${Object.entries(виды).map(([к, п]) => `<option value="${к}"${(settings.phoneIconsView || 'auto') === к ? ' selected' : ''}>${escapeHtml(п)}</option>`).join('')}</select>`);
  const галка = (ключ, подпись) => `<label class="hud-pset-row is-check"><input type="checkbox" data-pset-app="${ключ}"${settings[ключ] !== false ? ' checked' : ''}><span>${подпись}</span></label>`;
  const приложения = ПРИЛОЖЕНИЯ_ТЕЛЕФОНА.map(([к, п]) => галка(к, п)).join('');
  const общее = галка('enablePhone', 'Просить модель вести телефон');
  const и = итогРаздела;
  // Главный выключатель — первым и всегда на виду: без него остальное не нужно.
  const вверху = `<div class="hud-pset-master">${общее}<p>Модель пишет переписки, звонки, заметки и всё остальное в телефоне. Выключено — телефон показывает только то, что уже есть.</p></div>`;
  return `<div class="hud-pset">${вверху}<div class="hud-pset-list">${раздел('Аппарат', примерАппарата() + аппарат, 'device', и('device'))}${раздел('Экран блокировки', примерБлокировки(корпус) + блокировка, 'lock', и('lock'))}${раздел('Тема', примерТемы() + тема, 'theme', и('theme'))}${раздел('Сообщения', примерПереписки() + пузыри, 'chat', и('chat'))}${раздел('Значки', примерЗначков() + значки, 'icons', и('icons'))}${раздел('Главный экран', `<div class="hud-pset-home-body">${главныйРазметка()}</div>`, 'home', и('home')).replace('<details class="hud-pset-group"', '<details class="hud-pset-group hud-pset-home"')}${раздел('Приложения', примерПриложений() + приложения, 'apps', и('apps'))}</div></div>`;
}

export function наполнитьНастройки(вид) {
  const место = вид && вид.querySelector('[data-pset-host]');
  if (!место) return;
  const корпус = вид.closest('.hud-phone-emulator');
  место.innerHTML = разметкаНастроек(корпус);
  // Обои — под «Блокировкой»: они у этого телефона, у его владельца, а в
  // превью видны и часы, настроенные строкой выше.
  const ключ = корпус && корпус.dataset.wallK;
  if (ключ) {
    const владелец = ((вид.querySelector('.hud-phone-app-owner')) || {}).textContent || '';
    const группы = место.querySelectorAll('.hud-pset-list > .hud-pset-group');
    const после = группы[1] || группы[0];
    if (после) после.insertAdjacentHTML('afterend', разделОбоев(ключ, владелец.trim(), корпус));
  }
  // Список шрифтов — маленький fonts.js, а не вся Кастомизация с примерами HUD.
  const поле = место.querySelector('[data-pset-fonts]');
  if (поле) { const с = значения(); поле.innerHTML = makeFontOptions(с.phoneFont); }
}

// Плитка или экран приложения меняются только перерисовкой. Пока человек в
// «Настройках», карточку не трогаем: иначе экран дёргался бы на каждой галочке.
let нужнаПерерисовка = false;

function записать(ключ, значение) {
  settings[ключ] = значение;
  сохранить();
  нужнаПерерисовка = true;
  // Галочка в панели расширения построена заранее — держим её в том же виде.
  if (typeof document === 'undefined') return;
  document.querySelectorAll(`[data-phone-app-key="${ключ}"]`).forEach(x => { x.checked = !!значение; });
  if (ключ === 'enablePhone') { const x = document.getElementById('hud-enable-phone'); if (x) x.checked = !!значение; }
}

export function изменениеНастроек(e) {
  const цель = e.target;
  if (!цель || !цель.dataset) return false;
  if (цель.dataset.psetApp) { записать(цель.dataset.psetApp, цель.checked); обновитьПримеры(цель); обновитьРаскладку(цель); return true; }
  if (цель.dataset.psetRedraw) { записать(цель.dataset.psetRedraw, цель.value); обновитьПримеры(цель); return true; }
  if (цель.dataset.psetLock) { записатьЧасы(цель); return true; }
  if (цель.dataset.wallDim !== undefined || цель.dataset.wallBlur !== undefined) { правкаОбоев(цель, true); return true; }
  // Аватарки в чатах — классы на корне: применяем сразу, перерисовка не нужна.
  if (цель.dataset.psetAva) {
    settings[цель.dataset.psetAva] = цель.checked;
    сохранить(); применить(); отразитьАватарки();
    return true;
  }
  return false;
}

// Ползунки двигают вид сразу; запись в настройки и чат — на отпускании (change).
export function вводНастроек(e) {
  const цель = e.target;
  if (!цель || !цель.dataset) return false;
  if (цель.dataset.psetLock === 'phoneLockScale' || цель.dataset.psetLock === 'phoneLockColor') { записатьЧасы(цель, true); return true; }
  if (цель.dataset.wallDim !== undefined || цель.dataset.wallBlur !== undefined) { правкаОбоев(цель, false); return true; }
  return false;
}

function записатьЧасы(поле, безЗаписи = false) {
  const ключ = поле.dataset.psetLock;
  const значение = поле.type === 'checkbox' ? поле.checked : поле.type === 'range' ? Number(поле.value) : поле.value;
  settings[ключ] = значение;
  if (поле.type === 'range' && поле.nextElementSibling) поле.nextElementSibling.textContent = значение + '%';
  if (ключ === 'phoneLockColor') { const сброс = поле.parentElement && поле.parentElement.querySelector('[data-pset-lock-reset]'); if (сброс) сброс.disabled = false; }
  if (typeof document !== 'undefined') применитьВидТелефона(document.documentElement);
  if (!безЗаписи) сохранить();
}

// Тема, палитра или пресет поменяли сразу много полей: применяем и
// пересобираем открытые «Настройки», чтобы поля показали новые значения.
function применитьНабор(набор, вид) {
  Object.assign(settings, набор);
  сохранить();
  применить();
  if (typeof document !== 'undefined') применитьВидТелефона(document.documentElement);
  if (typeof document !== 'undefined') document.querySelectorAll('.hud-phone-app-view.active[data-phone-view="settings"]').forEach(в => {
    const прокрутка = в.scrollTop;
    наполнитьНастройки(в);
    в.scrollTop = прокрутка;
  });
  нужнаПерерисовка = true;
}
function кликПоТемам(e) {
  const т = e.target;
  const тема = т.closest('[data-pset-theme]');
  if (тема) {
    e.preventDefault();
    if (тема.dataset.psetTheme === 'hud') { применитьНабор({ phoneThemeAuto: true }); return true; }
    const найдена = ТЕМЫ_ТЕЛЕФОНА.find(x => x.id === тема.dataset.psetTheme);
    if (найдена) применитьНабор({ ...найдена.з, phoneThemeAuto: false });
    return true;
  }
  const вид = т.closest('[data-pset-bub]');
  if (вид) {
    e.preventDefault();
    if (ВИДЫ_ПУЗЫРЕЙ.some(([к]) => к === вид.dataset.psetBub)) применитьНабор({ phoneBubbleStyle: вид.dataset.psetBub });
    return true;
  }
  const пал = т.closest('[data-pset-pal]');
  if (пал) {
    e.preventDefault();
    const п = палитра(пал.dataset.psetPal);
    if (п) применитьНабор({ msgInBg: п[1], msgOutStart: п[2], msgOutEnd: п[3] });
    return true;
  }
  const список = () => (Array.isArray(settings.phonePresets) ? settings.phonePresets : []);
  const пресет = т.closest('[data-pset-preset]');
  if (пресет) {
    e.preventDefault();
    const п = список()[Number(пресет.dataset.psetPreset)];
    if (п) применитьНабор({ ...чистыйПресет(п.v), phoneThemeAuto: п.v && п.v.phoneThemeAuto === true });
    return true;
  }
  const удалить = т.closest('[data-pset-preset-del]');
  if (удалить) {
    e.preventDefault();
    const все = список().slice();
    все.splice(Number(удалить.dataset.psetPresetDel), 1);
    применитьНабор({ phonePresets: все });
    return true;
  }
  if (т.closest('[data-pset-preset-save]')) {
    e.preventDefault();
    const поле = т.closest('.hud-ppreset-save').querySelector('[data-pset-preset-name]');
    const имя = String((поле && поле.value) || '').trim().slice(0, 32) || `Мой вид ${список().length + 1}`;
    const снимок = чистыйПресет(значения());
    if (settings.phoneThemeAuto !== false) снимок.phoneThemeAuto = true;
    применитьНабор({ phonePresets: [...список(), { n: имя, v: снимок }].slice(-12) });
    return true;
  }
  if (т.closest('[data-pset-lock-reset]')) {
    e.preventDefault();
    settings.phoneLockColor = '';
    сохранить();
    применитьВидТелефона(document.documentElement);
    const кнопка = т.closest('[data-pset-lock-reset]');
    кнопка.disabled = true;
    return true;
  }
  return false;
}

// Галочки аватарок живут в двух местах — в панели расширения и в «Настройках»
// телефона (а телефонов на странице может быть несколько). После любой правки
// все копии встают по settings: иначе открытый телефон показывал старое и
// следующим нажатием записывал его обратно.
export function отразитьАватарки() {
  if (typeof document === 'undefined') return;
  const есть = settings.phoneChatAvatars !== false;
  document.querySelectorAll('#hud-phone-chat-avatars, [data-pset-ava="phoneChatAvatars"]').forEach(x => { x.checked = есть; });
  document.querySelectorAll('[data-pset-ava-where], .hud-phone-ava-where').forEach(x => { x.hidden = !есть; });
  for (const [ключ] of ГАЛКИ_АВАТАРОК) document.querySelectorAll(`[data-phone-ava-key="${ключ}"], [data-pset-ava="${ключ}"]`).forEach(x => { x.checked = settings[ключ] !== false; });
}

// --- Кнопки аппарата ----------------------------------------------------------
const открытыйВид = (эмулятор) => эмулятор.querySelector('.hud-phone-app-view.active');
function назад(эмулятор) {
  const вид = открытыйВид(эмулятор);
  if (!вид) return;
  const кнопка = вид.querySelector('.hud-phone-subbody.active .hud-phone-back') || вид.querySelector('.hud-phone-app-title .hud-phone-back');
  if (кнопка) кнопка.click();
}
const домой = (эмулятор) => { const к = эмулятор.querySelector('.hud-phone-home-btn'); if (к) к.click(); };
function отпереть(эмулятор) { эмулятор.classList.add('unlocked'); }

function нажатьКлавишу(эмулятор, клавиша) {
  if (!эмулятор.classList.contains('unlocked')) { if (клавиша === 'ok') отпереть(эмулятор); return; }
  if (клавиша === 'back') return назад(эмулятор);
  if (клавиша === 'home' || клавиша === '#') return домой(эмулятор);
  if (клавиша === '*') { эмулятор.classList.remove('unlocked'); return; }
  if (!/^\d$/.test(клавиша) || открытыйВид(эмулятор)) return;
  const плитки = эмулятор.querySelectorAll('.hud-phone-app');
  const плитка = плитки[клавиша === '0' ? 9 : +клавиша - 1];
  if (плитка) плитка.click();
}

// --- Свой фон у чата ----------------------------------------------------------
export const ФОНЫ_ЧАТА = [
  ['night', 'linear-gradient(165deg, #141a33, #05070f)'],
  ['rose', 'linear-gradient(165deg, #3d1428, #120610)'],
  ['sea', 'linear-gradient(165deg, #0d3442, #04121a)'],
  ['forest', 'linear-gradient(165deg, #173322, #060f09)'],
  ['ember', 'linear-gradient(165deg, #43200f, #120804)'],
  ['violet', 'linear-gradient(165deg, #2c1a4d, #0b0616)'],
  ['dots', 'radial-gradient(rgba(255,255,255,.13) 1px, transparent 1.6px) 0 0 / 14px 14px, #10121a'],
  ['lines', 'repeating-linear-gradient(135deg, rgba(255,255,255,.055) 0 2px, transparent 2px 13px), #12141c'],
];
const ПОЛЕ_ФОНОВ = 'hud_phone_chat_bg';
const контекст = () => { try { return window.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };
const метаЧата = (ctx = контекст()) => (ctx && (ctx.chatMetadata || ctx.chat_metadata)) || null;
export const ключФонаЧата = (имя) => hudHashSeed(String(имя || '').trim().toLowerCase()).toString(36);

// Метаданные чата приходят и из чужих файлов (импорт): в стиль попадают только
// наши же снимки — data:-картинки, которые делает сжатьСнимок, — и ключи из
// букв и цифр (ключФонаЧата). Иначе чужой чат подсунул бы адрес-«маячок» или
// кусок CSS в селектор.
const СНИМОК = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const снимокИли = (img) => { const s = String(img || ''); return s.length < 4e6 && СНИМОК.test(s) ? s : ''; };
const КЛЮЧ = /^[a-z0-9]{1,16}$/;
export const правилоФона = (ключ, запись) => {
  if (!КЛЮЧ.test(String(ключ))) return '';
  const пресет = запись && запись.p ? (ФОНЫ_ЧАТА.find(([к]) => к === запись.p) || [])[1] : '';
  const img = запись && снимокИли(запись.img);
  const фон = пресет || (img ? `linear-gradient(rgba(0,0,0,.42), rgba(0,0,0,.42)), url("${img}") center / cover` : '');
  // !important: часть тем делает ленту прозрачной тем же способом.
  const сел = `.hud-phone-chat-area.hud-phone-chat-area[data-bgk="${ключ}"]`;
  // Свои пузыри у чата — id готовой палитры (u): переменные пузырей на ленте.
  const п = запись && typeof запись.u === 'string' ? палитра(запись.u) : null;
  return (фон ? `${сел}{background:${фон} !important;}` : '')
    + (п ? `${сел}{--hud-msg-in:color-mix(in srgb, ${п[1]} 16%, transparent);--hud-msg-out-start:${п[2]};--hud-msg-out-end:${п[3]};}` : '');
};

// --- Обои экрана блокировки и домашнего экрана --------------------------------
// У каждого владельца телефона свои, в метаданных чата — как фоны чатов.
// Корпус несёт ключ владельца (data-wall-k, render/phone.js). Те же
// градиенты, что у фонов чата, и несколько своих; или своё фото.
export const ОБОИ = [
  ...ФОНЫ_ЧАТА,
  ['aurora', 'radial-gradient(120% 70% at 18% 8%, rgba(64, 200, 170, .42), transparent 60%), radial-gradient(100% 60% at 88% 34%, rgba(120, 90, 230, .42), transparent 62%), linear-gradient(170deg, #0b1424, #05060c)'],
  ['dusk', 'linear-gradient(180deg, #1c1030 0%, #3d1d3f 50%, #6e2f42 84%, #7d3c40 100%)'],
  ['nebula', 'radial-gradient(60% 45% at 72% 28%, rgba(222, 133, 159, .34), transparent 70%), radial-gradient(55% 42% at 24% 72%, rgba(90, 120, 255, .3), transparent 70%), #06070d'],
  ['mono', 'linear-gradient(160deg, #23262d, #0b0c0f)'],
];
const ПОЛЕ_ОБОЕВ = 'hud_phone_wall';
export const ГДЕ_ОБОИ = [['lock', 'Экран блокировки'], ['home', 'Главный экран']];
// Затемнение (d, %) и размытие (b, px) — у каждой записи свои. Фото без
// своего затемнения притемняем: часы и подписи белые, на светлом снимке их
// не было бы видно.
const ТЕНЬ_ФОТО = { lock: 30, home: 40 };
const затемнение = (запись, где) => числоИли(запись && запись.d, 0, 85, запись && снимокИли(запись.img) ? ТЕНЬ_ФОТО[где] || 30 : 0);
const размытие = (запись) => числоИли(запись && запись.b, 0, 20, 0);
export const фонОбоев = (запись, где) => {
  const пресет = запись && запись.p ? (ОБОИ.find(([к]) => к === запись.p) || [])[1] : '';
  const img = !пресет && запись && снимокИли(запись.img);
  const фон = пресет || (img ? `url("${img}") center / cover` : '');
  if (!фон) return '';
  const т = затемнение(запись, где) / 100;
  return т ? `linear-gradient(rgba(0,0,0,${т}), rgba(0,0,0,${т})), ${фон}` : фон;
};
export const правилоОбоев = (ключ, обои) => {
  if (!обои || typeof обои !== 'object' || !КЛЮЧ.test(String(ключ))) return '';
  const корпус = `.hud-phone-emulator[data-wall-k="${ключ}"]`;
  // Обои рисует слой .hud-phone-wall внутри экрана (render/phone.js): только
  // так их можно размыть, не размывая часы и значки. Сам экран прозрачный.
  // Удвоенный класс и !important: светлые темы и эпохи красят эти экраны так же.
  // Обои главного экрана — под всем разблокированным экраном, как у настоящего
  // телефона: и под строкой состояния, и под полосой «домой»; сам домашний
  // экран прозрачный. Пока открыто приложение, обоев нет: под строкой
  // состояния — цвет темы, как у самого приложения.
  const слой = (экран, запись, где) => {
    const фон = фонОбоев(запись, где);
    if (!фон) return '';
    const b = размытие(запись);
    return `${экран}{background:transparent !important;}${экран} > .hud-phone-wall{display:block;--wb:${b}px;}`
      + `${экран} > .hud-phone-wall::before{background:${фон};${b ? `filter:blur(${b}px);` : ''}}`;
  };
  const блок = слой(`${корпус} .hud-phone-lockscreen.hud-phone-lockscreen`, обои.lock, 'lock');
  const дом = слой(`${корпус} .hud-phone-unlocked.hud-phone-unlocked:not(:has(.hud-phone-app-view.active))`, обои.home, 'home');
  // Снимок виджета «Фото» (render/phone-widgets.js) — тот же наш data:-снимок.
  const снимокВиджета = обои.pw && снимокИли(обои.pw.img);
  const фото = снимокВиджета ? `${корпус} .hud-pw-photo .hud-pw-img{display:block;background:url("${снимокВиджета}") center / cover;}` : '';
  if (!блок && !дом) return фото;
  return фото + `${корпус}{isolation:isolate;}` + блок
    + (дом ? дом + `${корпус} .hud-phone-unlocked:not(:has(.hud-phone-app-view.active)) .hud-phone-home-screen.hud-phone-home-screen{background:transparent !important;}` : '');
};

let прошлыеФоны = null, прошлыеОбои = null, прошлаяВерсия = -1, версияФонов = 0;
export function обновитьФоныЧатов(force = false) {
  if (typeof document === 'undefined' || !document.head || typeof document.head.appendChild !== 'function') return;
  const мета = метаЧата() || {};
  const фоны = мета[ПОЛЕ_ФОНОВ] || null, обои = мета[ПОЛЕ_ОБОЕВ] || null;
  if (!force && фоны === прошлыеФоны && обои === прошлыеОбои && прошлаяВерсия === версияФонов) return;
  прошлыеФоны = фоны; прошлыеОбои = обои; прошлаяВерсия = версияФонов;
  let стиль = document.getElementById('hud-chat-bg');
  if (!стиль) { стиль = document.createElement('style'); стиль.id = 'hud-chat-bg'; document.head.appendChild(стиль); }
  стиль.textContent = Object.entries(фоны || {}).map(([к, з]) => правилоФона(к, з)).join('')
    + Object.entries(обои || {}).map(([к, з]) => правилоОбоев(к, з)).join('');
}
function сохранитьМету(ctx) {
  версияФонов++;
  обновитьФоныЧатов(true);
  try { (ctx.saveMetadataDebounced || ctx.saveMetadata || (() => {})).call(ctx); } catch (_) { /* запишется со следующим сохранением чата */ }
}
function записатьФон(ключ, запись) {
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!мета) return;
  if (!КЛЮЧ.test(String(ключ))) return;
  if (!мета[ПОЛЕ_ФОНОВ] || typeof мета[ПОЛЕ_ФОНОВ] !== 'object') мета[ПОЛЕ_ФОНОВ] = {};
  const фоны = мета[ПОЛЕ_ФОНОВ];
  // Фон и пузыри меняются по отдельности: одно не стирает другое.
  const было = фоны[ключ] && typeof фоны[ключ] === 'object' ? фоны[ключ] : {};
  const н = запись === null ? {} : { ...(было.u ? { u: было.u } : {}), ...(было.p ? { p: было.p } : было.img ? { img: было.img } : {}) };
  if (запись) {
    if ('u' in запись) { if (запись.u && палитра(запись.u)) н.u = запись.u; else delete н.u; }
    if ('p' in запись || 'img' in запись) { delete н.p; delete н.img; if (запись.p) н.p = запись.p; else if (запись.img) н.img = запись.img; }
  }
  if (Object.keys(н).length) фоны[ключ] = н; else delete фоны[ключ];
  сохранитьМету(ctx);
}
function записатьОбои(ключ, где, запись) {
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!мета || !ГДЕ_ОБОИ.some(([г]) => г === где) || !КЛЮЧ.test(String(ключ))) return;
  // Пишем только то, что потом нарисуем: известный вариант или наш снимок.
  if (запись && !(запись.p && ОБОИ.some(([к]) => к === запись.p)) && !снимокИли(запись.img)) return;
  if (!мета[ПОЛЕ_ОБОЕВ] || typeof мета[ПОЛЕ_ОБОЕВ] !== 'object') мета[ПОЛЕ_ОБОЕВ] = {};
  const все = мета[ПОЛЕ_ОБОЕВ];
  if (!все[ключ] || typeof все[ключ] !== 'object') все[ключ] = {};
  const свои = все[ключ];
  // Затемнение и размытие переживают смену картинки.
  const было = свои[где] && typeof свои[где] === 'object' ? свои[где] : {};
  if (запись) {
    const н = запись.p ? { p: запись.p } : { img: запись.img };
    const d = числоИли(запись.d !== undefined ? запись.d : было.d, 0, 85, null), b = числоИли(запись.b !== undefined ? запись.b : было.b, 0, 20, null);
    if (d !== null) н.d = d;
    if (b !== null) н.b = b;
    свои[где] = н;
  } else delete свои[где];
  if (!Object.keys(свои).length) delete все[ключ];
  сохранитьМету(ctx);
}
/**
 * Фото для виджета «Фото»: выбрать файл, сжать и положить к обоям владельца.
 * готово(есть) — когда снимок записан (или убран).
 */
export function фотоВиджета(ключ, { убрать = false, готово = () => {} } = {}) {
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!мета || !КЛЮЧ.test(String(ключ))) return;
  const записатьФото = (img) => {
    if (!мета[ПОЛЕ_ОБОЕВ] || typeof мета[ПОЛЕ_ОБОЕВ] !== 'object') мета[ПОЛЕ_ОБОЕВ] = {};
    const все = мета[ПОЛЕ_ОБОЕВ];
    if (!все[ключ] || typeof все[ключ] !== 'object') все[ключ] = {};
    if (img) все[ключ].pw = { img }; else delete все[ключ].pw;
    if (!Object.keys(все[ключ]).length) delete все[ключ];
    сохранитьМету(ctx);
    готово(!!img);
  };
  if (убрать) return записатьФото('');
  const поле = document.createElement('input');
  поле.type = 'file'; поле.accept = 'image/*';
  поле.onchange = () => {
    const ф = поле.files && поле.files[0];
    if (ф) сжатьСнимок(ф, 640).then(img => { if (снимокИли(img)) записатьФото(img); }).catch(() => {});
  };
  поле.click();
}
const обоиВладельца = (ключ) => { const з = (((метаЧата() || {})[ПОЛЕ_ОБОЕВ] || {})[ключ]); return з && typeof з === 'object' ? з : {}; };

// Живое превью: экран блокировки с часами этого телефона и главный экран.
// Часы берём с настоящего экрана блокировки — те же стиль, размер и цвет.
function превьюОбоев(свои, корпус) {
  const экран = корпус && корпус.querySelector('.hud-phone-lockscreen');
  const часы = экран ? ['.hud-phone-lock-time', '.hud-phone-lock-analog', '.hud-phone-lock-day'].map(с => (экран.querySelector(с) || {}).outerHTML || '').join('') : '';
  const фон = (где) => { const з = свои[где], css = фонОбоев(з, где), b = размытие(з); return css ? ` style="--wp:${css.replace(/"/g, '&quot;')};--wpb:${b}px"` : ''; };
  return `<div class="hud-wall-prev" aria-hidden="true"><div class="hud-wall-prev-scr is-lock"><i class="hud-wall-prev-bg"${фон('lock')}></i><div class="hud-wall-prev-in">${часы}</div></div>`
    + `<div class="hud-wall-prev-scr is-home"><i class="hud-wall-prev-bg"${фон('home')}></i><div class="hud-wall-prev-grid">${'<i></i>'.repeat(12)}</div></div></div>`;
}
// Раздел «Обои» в «Настройках» телефона: свой у каждого владельца.
function разделОбоев(ключ, владелец, корпус) {
  const свои = обоиВладельца(ключ);
  const ряд = ([где, подпись]) => {
    const з = свои[где] || null;
    const плитки = ОБОИ.map(([к, css]) => `<button type="button" class="hud-wall-swatch${з && з.p === к ? ' is-on' : ''}" data-wall-preset="${к}" style="background:${css}" aria-label="Обои" aria-pressed="${!!(з && з.p === к)}"></button>`).join('');
    const фото = з && з.img ? `<span class="hud-wall-photo-mark">своё фото</span>` : '';
    const d = затемнение(з, где), b = размытие(з), выкл = з ? '' : ' disabled';
    return `<div class="hud-wall-row" data-wall-where="${где}"><div class="hud-wall-head"><span>${подпись}</span>${фото}</div>`
      + `<div class="hud-wall-grid">${плитки}</div>`
      + строка('Затемнение', `<input type="range" min="0" max="85" step="5" value="${d}" data-wall-dim${выкл}><span>${d}%</span>`)
      + строка('Размытие', `<input type="range" min="0" max="20" step="1" value="${b}" data-wall-blur${выкл}><span>${b}px</span>`)
      + `<div class="hud-chatbg-row"><button type="button" data-wall-photo="1">Своё фото</button><button type="button" data-wall-reset="1"${з ? '' : ' disabled'}>Как было</button></div></div>`;
  };
  // Имя владельца — мимо переводчика интерфейса (i18n.js): имя, совпавшее со
  // словом словаря, иначе «перевелось» бы.
  const итог = т(Object.keys(свои || {}).some(к => свои[к]) ? 'Свои обои' : 'Как в теме');
  return раздел(`Обои${владелец ? ` · <span data-i18n-skip>${escapeHtml(владелец)}</span>` : ''}`, превьюОбоев(свои, корпус) + ГДЕ_ОБОИ.map(ряд).join(''), 'walls', итог).replace('<details class="hud-pset-group"', `<details class="hud-pset-group hud-pset-walls" data-wall-k="${escapeHtml(ключ)}"`);
}
function перерисоватьОбои(раздел) {
  const вид = раздел && раздел.closest('.hud-phone-app-view');
  const владелец = ((вид && вид.querySelector('.hud-phone-app-owner')) || {}).textContent || '';
  раздел.outerHTML = разделОбоев(раздел.dataset.wallK, владелец.trim(), раздел.closest('.hud-phone-emulator'));
}
// Ползунки затемнения и размытия: на ходу — стиль и превью, на отпускании —
// запись в чат.
function правкаОбоев(поле, записать) {
  const раздел = поле.closest('.hud-pset-walls[data-wall-k]'), ряд = поле.closest('[data-wall-where]');
  if (!раздел || !ряд) return;
  const ключ = раздел.dataset.wallK, где = ряд.dataset.wallWhere;
  const з = обоиВладельца(ключ)[где];
  if (!з) return;
  const ч = Number(поле.value);
  if (поле.dataset.wallDim !== undefined) з.d = числоИли(ч, 0, 85, 0); else з.b = числоИли(ч, 0, 20, 0);
  if (поле.nextElementSibling) поле.nextElementSibling.textContent = ч + (поле.dataset.wallDim !== undefined ? '%' : 'px');
  const экран = раздел.querySelector(`.hud-wall-prev-scr.is-${где} .hud-wall-prev-bg`);
  if (экран) { экран.style.setProperty('--wp', фонОбоев(з, где)); экран.style.setProperty('--wpb', размытие(з) + 'px'); }
  версияФонов++;
  обновитьФоныЧатов(true);
  if (записать) { const ctx = контекст(); if (ctx) сохранитьМету(ctx); }
}
function кликПоОбоям(e) {
  const раздел = e.target.closest('.hud-pset-walls[data-wall-k]');
  if (!раздел) return false;
  const ряд = e.target.closest('[data-wall-where]');
  if (!ряд) return false;
  const ключ = раздел.dataset.wallK, где = ряд.dataset.wallWhere;
  const пресет = e.target.closest('[data-wall-preset]');
  if (пресет) { e.preventDefault(); записатьОбои(ключ, где, { p: пресет.dataset.wallPreset }); перерисоватьОбои(раздел); return true; }
  if (e.target.closest('[data-wall-reset]')) { e.preventDefault(); записатьОбои(ключ, где, null); перерисоватьОбои(раздел); return true; }
  if (e.target.closest('[data-wall-photo]')) {
    e.preventDefault();
    const поле = document.createElement('input');
    поле.type = 'file'; поле.accept = 'image/*';
    поле.onchange = () => {
      const ф = поле.files && поле.files[0];
      if (ф) сжатьСнимок(ф, 960).then(img => { записатьОбои(ключ, где, { img }); if (раздел.isConnected) перерисоватьОбои(раздел); }).catch(() => {});
    };
    поле.click();
    return true;
  }
  return false;
}

// Снимок в метаданных чата: только уменьшенный, иначе файл чата распухнет.
function сжатьСнимок(файл, край = 720) {
  return new Promise((готово, сбой) => {
    const чтение = new FileReader();
    чтение.onerror = () => сбой(new Error('файл'));
    чтение.onload = () => {
      const img = new Image();
      img.onerror = () => сбой(new Error('картинка'));
      img.onload = () => {
        const доля = Math.min(1, край / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * доля); c.height = Math.round(img.height * доля);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const webp = c.toDataURL('image/webp', 0.78);
        готово(webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', 0.78));
      };
      img.src = чтение.result;
    };
    чтение.readAsDataURL(файл);
  });
}
const закрытьЛист = (корень) => { const л = корень && корень.querySelector('.hud-chatbg-sheet'); if (л) л.remove(); };
function открытьЛист(кнопка) {
  const тело = кнопка.closest('.hud-phone-subbody');
  if (!тело) return;
  if (тело.querySelector('.hud-chatbg-sheet')) return закрытьЛист(тело);
  const лист = document.createElement('div');
  лист.className = 'hud-chatbg-sheet';
  лист.dataset.bgk = кнопка.dataset.chatBg;
  лист.innerHTML = `<b>Фон этого чата</b><div class="hud-chatbg-grid">${ФОНЫ_ЧАТА.map(([к, css]) => `<button type="button" class="hud-chatbg-swatch" data-bg-preset="${к}" style="background:${css}" aria-label="Фон"></button>`).join('')}</div>`
    + `<div class="hud-chatbg-row"><button type="button" data-bg-photo="1">Своё фото</button><button type="button" data-bg-reset="1">Сбросить</button><button type="button" data-bg-close="1">Закрыть</button></div>`
    + `<b>Пузыри этого чата</b><div class="hud-ptheme-pal">${ПАЛИТРЫ_ПУЗЫРЕЙ.map(п => пузырьПалитры(п, 'data-bg-bub', ((((метаЧата() || {})[ПОЛЕ_ФОНОВ] || {})[кнопка.dataset.chatBg]) || {}).u === п[0])).join('')}</div>`
    + `<div class="hud-chatbg-row"><button type="button" data-bg-bub="">Как во всех чатах</button></div>`
    // Чат, где пишет игрок: смену обоев может увидеть собеседник, как в мессенджерах.
    + (тело.hasAttribute('data-user-chat') && settings.enableHintButtons !== false && полеВкл(settings, 'ui.hint.wall') ? `<label class="hud-chatbg-tell" title="Как в мессенджерах: собеседник узнает о новых обоях и может отреагировать в следующем ответе — или промолчать. Заметка видна над полем ввода, её можно отменить"><input type="checkbox" data-bg-tell> Сказать собеседнику</label>` : '');
  тело.appendChild(лист);
}
// Как обои звучат на чипе над вводом и для модели — на языке интерфейса.
const ИМЕНА_ФОНОВ = {
  night: ['тёмно-синие, как ночь', 'deep night blue'], rose: ['тёмно-розовые', 'dark rose'], sea: ['цвета морской глубины', 'deep sea green'],
  forest: ['тёмно-зелёные, лесные', 'dark forest green'], ember: ['тёплые, как угли', 'warm ember'], violet: ['тёмно-фиолетовые', 'dark violet'],
  dots: ['в точку', 'dotted'], lines: ['в полоску', 'striped'], photo: ['своё фото', 'a photo of their own'],
};
const имяФона = (к) => { const п = ИМЕНА_ФОНОВ[к] || ИМЕНА_ФОНОВ.night; return английский() ? п[1] : п[0]; };
// Собеседнику сказать про обои: разовая заметка модели (turn-notes.js) в следующий ответ.
async function сказатьПроОбои(лист, тело, что) {
  if (!лист.querySelector('[data-bg-tell]')?.checked) return;
  const ctx = контекст();
  const чат = String(тело.dataset.chatKey || тело.dataset.ucTarget || '').trim();
  const игрок = String(ctx?.name1 || '{{user}}');
  const после = Array.isArray(ctx?.chat) && ctx.chat.length ? ctx.chat.length - 1 : null;
  try {
    const { добавитьПодсказку } = await import('../turn-notes.js?v=23.90.40-species.1');
    if (добавитьПодсказку('wallpaper', английский() ? `New wallpaper in the chat${чат ? ` «${чат}»` : ''} — ${имяФона(что)}` : `Новые обои в чате${чат ? ` «${чат}»` : ''} — ${имяФона(что)}`, '', после)) document.dispatchEvent(new CustomEvent('hud:hints'));
  } catch (e) { console.warn('[TavernOS HUD] обои: заметка модели', e); }
}
function кликПоЛисту(e) {
  const лист = e.target.closest('.hud-chatbg-sheet');
  if (!лист) return false;
  // Галочка «Сказать собеседнику» переключается сама: без preventDefault.
  if (e.target.closest('.hud-chatbg-tell')) return true;
  e.preventDefault();
  const тело = лист.closest('.hud-phone-subbody');
  const ключ = лист.dataset.bgk;
  const пресет = e.target.closest('[data-bg-preset]');
  if (пресет) { записатьФон(ключ, { p: пресет.dataset.bgPreset }); void сказатьПроОбои(лист, тело, пресет.dataset.bgPreset); закрытьЛист(тело); return true; }
  if (e.target.closest('[data-bg-reset]')) { записатьФон(ключ, { p: '' }); закрытьЛист(тело); return true; }
  const пузыри = e.target.closest('[data-bg-bub]');
  if (пузыри) { записатьФон(ключ, { u: пузыри.dataset.bgBub || '' }); закрытьЛист(тело); return true; }
  if (e.target.closest('[data-bg-close]')) { закрытьЛист(тело); return true; }
  if (e.target.closest('[data-bg-photo]')) {
    const поле = document.createElement('input');
    поле.type = 'file'; поле.accept = 'image/*';
    поле.onchange = () => { const ф = поле.files && поле.files[0]; if (ф) сжатьСнимок(ф).then(img => { записатьФон(ключ, { img }); void сказатьПроОбои(лист, тело, 'photo'); закрытьЛист(тело); }).catch(() => {}); };
    поле.click();
  }
  return true;
}

/** Нажатия по кнопкам аппарата, виджету и листу фона. true — нажатие было здесь. */
export function кликТелефона(e) {
  if (!e.target || !e.target.closest) return false;
  if (кликПоЛисту(e)) return true;
  if (кликПоОбоям(e)) return true;
  if (кликПоТемам(e)) return true;
  if (кликПоГлавному(e)) return true;
  // Вышли из «Настроек» — самое время показать то, что там поменяли.
  if (нужнаПерерисовка && e.target.closest('.hud-phone-back, .hud-phone-home-btn, .hud-phone-nav-btn, .hud-phone-keys [data-key]')) {
    const вид = e.target.closest('.hud-phone-shell')?.querySelector('.hud-phone-app-view.active');
    if (вид && вид.dataset.phoneView === 'settings') {
      setTimeout(() => { if (нужнаПерерисовка && !document.querySelector('.hud-phone-app-view.active[data-phone-view="settings"]')) { нужнаПерерисовка = false; перерисовать(); } }, 0);
    }
  }
  const клавиша = e.target.closest('.hud-phone-keys [data-key]');
  if (клавиша) {
    e.preventDefault();
    const эмулятор = клавиша.closest('.hud-phone-shell').querySelector('.hud-phone-emulator');
    if (эмулятор) нажатьКлавишу(эмулятор, клавиша.dataset.key);
    return true;
  }
  const навигация = e.target.closest('.hud-phone-nav-btn');
  if (навигация) {
    e.preventDefault();
    const эмулятор = навигация.closest('.hud-phone-emulator');
    if (эмулятор) (навигация.dataset.nav === 'back' ? назад : домой)(эмулятор);
    return true;
  }
  const фон = e.target.closest('.hud-phone-options[data-chat-bg]');
  if (фон) { e.preventDefault(); открытьЛист(фон); return true; }
  return false;
}

// Какой раздел открыт — помним, чтобы перерисовка (тема, пресет, обои) его не
// закрывала. toggle не всплывает — ловим на фазе погружения. Итоги под
// названиями разделов обновляются после любой правки в «Настройках».
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudPsetSec) {
  globalThis.__hudPsetSec = true;
  document.addEventListener('toggle', (e) => {
    const г = e.target;
    if (!г || !г.matches || !г.matches('.hud-pset-group[data-pset-sec]')) return;
    if (г.open) открытыйРаздел = г.dataset.psetSec;
    else if (открытыйРаздел === г.dataset.psetSec) открытыйРаздел = '';
  }, true);
  const позже = (e) => { const п = e.target && e.target.closest && e.target.closest('.hud-pset'); if (п) setTimeout(() => обновитьИтоги(п), 60); };
  document.addEventListener('change', позже, true);
  document.addEventListener('click', позже, true);
}
