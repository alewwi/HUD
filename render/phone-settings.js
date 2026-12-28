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

import { settings, унаследованноеТелефоном, НАСЛЕДУЕТ_ТЕЛЕФОН, hexToRgba } from '../settings.js?v=23.91.28-species.1';
import { полеВкл } from '../deep-fields.js?v=23.91.28-species.1';
import { связьФото } from '../photo-engine.js?v=23.91.28-species.1';
import { создатьФотоВФорме, сохранитьФотоФайлом } from '../phone-image-gen.js?v=23.91.28-species.1';
import { открытьСнимок } from '../photo-view.js?v=23.91.28-species.1';
import { этоИгрок } from '../user-chat.js?v=23.91.28-species.1';
import { положитьВАльбом, убратьИзАльбома, файлИзАдреса, заменитьВАльбоме, прежниеКартинки, запомнитьПрежнюю, вернутьПрежнюю, скачатьСнимок, адресПлитки, естьПромпт, промптКартинки, вернутьПромпт } from '../photo-album.js?v=23.91.28-species.1';
import { обновитьГалереи } from './phone-extra.js?v=23.91.28-species.1';
import { уверены } from '../confirm-erase.js?v=23.91.28-species.1';
import { escapeHtml, hudHashSeed } from '../utils.js?v=23.91.28-species.1';
import { ВИДЫ_БЛОКОВ } from './views.js?v=23.91.28-species.1';
import { т, английский } from '../i18n.js?v=23.91.28-species.1';
import { G_ICONS } from './icons.js?v=23.91.28-species.1';
import { значокПриложения, естьНабор, обновитьЗначки } from './phone-icons.js?v=23.91.28-species.1';
import { ВИДЖЕТЫ, МАКС_ВИДЖЕТОВ, виджетыНастроек, виджетДоступен, этоВиджет, видВиджета, idВиджета, названиеВиджета, размерВиджета, следующийРазмер, названиеРазмера } from './phone-widget-list.js?v=23.91.28-species.1';
import { makeFontOptions, живойШрифт } from '../fonts.js?v=23.91.28-species.1';
import { яркость } from '../contrast.js?v=23.91.28-species.1';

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
// Откуда «Настройки» берут вид: общие настройки или свой вид этого телефона
// (на время сборки разметки и итогов — сВидом).
let В = settings;
const сВидом = (узел, f) => {
  const к = ключТелефона(узел), з = к ? видВладельца(к) : null, было = В;
  В = з ? { ...settings, ...з } : settings;
  try { return f(); } finally { В = было; }
};
const темаВключена = (т) => В.phoneThemeAuto === false && КЛЮЧИ_ТЕМЫ.every(к => String(В[к]) === String(т.з[к]));
const числоИли = (v, от, до, иначе) => { const ч = Number(v); return Number.isFinite(ч) && v !== '' && v !== null ? Math.min(до, Math.max(от, ч)) : иначе; };

export const ПРИЛОЖЕНИЯ_ТЕЛЕФОНА = [['phoneAppCalls', 'Звонки'], ['phoneAppWeather', 'Погода'], ['phoneAppHealth', 'Здоровье'], ['phoneAppMessages', 'Сообщения'], ['phoneAppContacts', 'Контакты'],
  ['phoneAppWallet', 'Кошелёк'], ['phoneAppCalendar', 'Календарь'], ['phoneAppGallery', 'Галерея'], ['phoneAppNotes', 'Заметки'], ['phoneAppMaps', 'Карты'],
  ['phoneAppSearch', 'Поиск'], ['phoneAppMusic', 'Музыка'], ['phoneAppRumors', 'Слухи'], ['phoneAppTrips', 'В пути'], ['phoneAppFood', 'Еда'], ['phoneAppGoods', 'Товары'], ['phoneAppHome', 'Дом']];

// Метка на корне — только если изменилась: запись того же значения будит
// наблюдателей Таверны, а Кастомизация зовёт это на каждый шаг ползунка.
const задатьМетку = (эл, ключ, знач) => { if (знач == null) { if (ключ in эл.dataset) delete эл.dataset[ключ]; } else if (эл.dataset[ключ] !== знач) эл.dataset[ключ] = знач; };

// Метки вида (аппарат, трещины, уведомления, часы, пузыри) — атрибутами на
// узле; стили выбирают вид по ним, без перерисовки карточек (css/phone-skins.css).
const МЕТКИ_ВИДА = ['hudPhone', 'hudPhoneCracks', 'hudPhoneNotif', 'hudPhoneClock', 'hudLockInk', 'hudLockW', 'hudLockDate', 'hudBub', 'hudPhoneTone'];
// Тёмная ли своя тема телефона — то же правило, что у index.js для
// :root.hud-phone-dark. На вкладке своё: у одного телефона тёмная тема, у
// другого «Как HUD» — светлые правила HUD (hud-scheme-light) трогают только второй.
export const тёмныйТелефон = (s) => s.phoneThemeAuto === false && яркость(ЦВЕТ.test(String(s.phoneBgStart || '')) ? s.phoneBgStart : '#0a0a0f') < 0.45;
function меткиВида(узел, s, сЦветом = true) {
  const из = (список, ключ) => (список.some(([к]) => к === s[ключ]) ? s[ключ] : список[0][0]);
  задатьМетку(узел, 'hudPhoneTone', тёмныйТелефон(s) ? 'dark' : 'light');
  задатьМетку(узел, 'hudPhone', из(ВИДЫ_АППАРАТА, 'phoneDevice'));
  задатьМетку(узел, 'hudPhoneCracks', из(ТРЕЩИНЫ, 'phoneCracks'));
  задатьМетку(узел, 'hudPhoneNotif', из(СТИЛИ_УВЕДОМЛЕНИЙ, 'phoneNotifStyle'));
  задатьМетку(узел, 'hudPhoneClock', из(ЧАСЫ_БЛОКИРОВКИ, 'phoneLockClock'));
  // Часы блокировки: размер, начертание, цвет, дата (css/phone-skins.css).
  const цвет = ЦВЕТ.test(String(s.phoneLockColor || '')) ? s.phoneLockColor : '';
  if (сЦветом && узел.style && узел.style.setProperty) {
    узел.style.setProperty('--hud-lock-k', String(числоИли(s.phoneLockScale, 60, 140, 100) / 100));
    if (цвет) узел.style.setProperty('--hud-lock-ink', цвет); else узел.style.removeProperty('--hud-lock-ink');
  }
  if (!сЦветом || (узел.style && узел.style.setProperty)) задатьМетку(узел, 'hudLockInk', цвет ? '1' : null);
  const вес = String(s.phoneLockWeight || '');
  задатьМетку(узел, 'hudLockW', НАЧЕРТАНИЯ_ЧАСОВ.some(([к]) => к && к === вес) ? вес : null);
  задатьМетку(узел, 'hudLockDate', s.phoneLockDate === false ? 'off' : null);
  const пузырь = String(s.phoneBubbleStyle || '');
  задатьМетку(узел, 'hudBub', пузырь !== 'classic' && ВИДЫ_ПУЗЫРЕЙ.some(([к]) => к === пузырь) ? пузырь : null);
}
function аватаркиЧатов(root) {
  // Аватарки в чатах на узком экране (css/compact.css): общий выключатель и где.
  if (!root.classList) return;
  const есть = settings.phoneChatAvatars !== false;
  for (const [ключ, класс] of АВАТАРКИ_ЧАТОВ) root.classList.toggle(класс, есть && settings[ключ] !== false);
}
// Значение на узле — вид выбирается стилями, без перерисовки карточек.
export function применитьВидТелефона(root, s = settings) {
  if (!root || !root.dataset) return;
  меткиВида(root, s);
  аватаркиЧатов(root);
}

// --- Свой вид у каждого телефона ------------------------------------------------
// В групповом чате телефонов несколько (персонаж, игрок), и раньше тема,
// корпус и пресет были на всех один. Теперь владелец может держать свой вид в
// этом чате, как обои: hud_phone_look[ключ владельца] в метаданных чата —
// снимок тех же ключей, что у пресета. Без записи — общий вид, как раньше.
// Метки вида стоят не на <html>, а на вкладке каждого телефона
// (.hud-tab-content[data-phone-k], render/phone.js): стили ищут метку у
// предка, и общая метка на корне перебила бы свою у телефона. Переменные
// цвета — правилом в общем стиле фонов (правилоВида); общий вид — на корне.
// Свечение остаётся общим: его стили привязаны к корню. Набор значков —
// свой (на одном телефоне Vamp, на другом обычные): у каждого набора свои
// стили по имени, а какой брать, значки узнают по data-pi-view вкладки.
const ПОЛЕ_ВИДА = 'hud_phone_look';
export const КЛЮЧИ_ВИДА = КЛЮЧИ_ПРЕСЕТА.filter(к => к !== 'phoneGlow');
const КЛЮЧ_ТЕЛЕФОНА = /^[a-z0-9]{1,16}$/;
const видЗначков = (v) => Object.prototype.hasOwnProperty.call(((ВИДЫ_БЛОКОВ.find(в => в.ключ === 'phoneIconsView') || {}).виды) || {}, v);
export function чистыйВид(v) {
  const п = чистыйПресет(v), вых = {};
  for (const к of КЛЮЧИ_ВИДА) if (к in п && (к !== 'phoneIconsView' || видЗначков(п[к]))) вых[к] = п[к];
  вых.phoneThemeAuto = !!(v && v.phoneThemeAuto === true);
  return вых;
}
/** Свой вид владельца в этом чате или null. */
export function видВладельца(ключ) {
  if (!КЛЮЧ_ТЕЛЕФОНА.test(String(ключ || ''))) return null;
  const все = (метаЧата() || {})[ПОЛЕ_ВИДА];
  const з = все && typeof все === 'object' ? все[ключ] : null;
  return з && typeof з === 'object' ? чистыйВид(з) : null;
}
/** Настройки, по которым рисуется телефон владельца: общие и поверх свой вид. */
export const настройкиТелефона = (ключ) => { const з = видВладельца(ключ); return з ? { ...settings, ...з } : settings; };
/** Атрибуты вкладки телефона при отрисовке (render/phone.js). */
export function атрибутыТелефона(ключ) {
  if (!КЛЮЧ_ТЕЛЕФОНА.test(String(ключ || ''))) return '';
  const узел = { dataset: {} };
  меткиВида(узел, настройкиТелефона(ключ), false);
  const имя = (к) => 'data-' + к.replace(/[A-Z]/g, б => '-' + б.toLowerCase());
  const свой = видВладельца(ключ);
  const значки = свой && свой.phoneIconsView ? ` data-pi-view="${escapeHtml(свой.phoneIconsView)}"` : '';
  return ` data-phone-k="${ключ}"` + значки + Object.entries(узел.dataset).map(([к, з]) => ` ${имя(к)}="${escapeHtml(String(з))}"`).join('');
}
/**
 * Общий вид — на корень, метки вида — на каждый телефон на странице.
 * Зовётся вместо применитьВидТелефона(корень) при любой смене вида.
 */
export function отметитьТелефоны(root = typeof document !== 'undefined' ? document.documentElement : null) {
  if (!root || !root.dataset) return;
  // Размер и цвет часов — переменными на корне: телефоны без своего вида их наследуют.
  if (root.style && root.style.setProperty) {
    root.style.setProperty('--hud-lock-k', String(числоИли(settings.phoneLockScale, 60, 140, 100) / 100));
    const цвет = ЦВЕТ.test(String(settings.phoneLockColor || '')) ? settings.phoneLockColor : '';
    if (цвет) root.style.setProperty('--hud-lock-ink', цвет); else root.style.removeProperty('--hud-lock-ink');
  }
  for (const м of МЕТКИ_ВИДА) задатьМетку(root, м, null);
  аватаркиЧатов(root);
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  document.querySelectorAll('.hud-tab-content[data-phone-k]').forEach(в => {
    меткиВида(в, настройкиТелефона(в.dataset.phoneK), false);
    const свой = видВладельца(в.dataset.phoneK);
    if (свой && свой.phoneIconsView) в.dataset.piView = свой.phoneIconsView; else delete в.dataset.piView;
  });
  обновитьЗначки();
}
function записатьВид(ключ, запись) {
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!мета || !КЛЮЧ_ТЕЛЕФОНА.test(String(ключ || ''))) return;
  if (!мета[ПОЛЕ_ВИДА] || typeof мета[ПОЛЕ_ВИДА] !== 'object') мета[ПОЛЕ_ВИДА] = {};
  if (запись) мета[ПОЛЕ_ВИДА][ключ] = чистыйВид(запись); else delete мета[ПОЛЕ_ВИДА][ключ];
  if (!Object.keys(мета[ПОЛЕ_ВИДА]).length) delete мета[ПОЛЕ_ВИДА];
  // Не через сохранитьМету: та пересобирает стиль фонов со снимками обоев, а
  // сюда приходит каждый шаг ползунка. Свои виды — свой маленький стиль.
  try { (ctx.saveMetadataDebounced || ctx.saveMetadata || (() => {})).call(ctx); } catch (_) { /* запишется со следующим сохранением чата */ }
  обновитьВиды();
  отметитьТелефоны();
}
// Во сколько раз выбранный размер текста крупнее обычного — множитель --hud-fs (css/base.css).
export const доляРазмера = (px, обычный) => { const n = Number(px); return (Number.isFinite(n) && n > 0 ? Math.min(3, Math.max(0.5, n / обычный)) : 1).toFixed(3); };
// Переменные цвета своего вида на вкладке телефона: те же, что index.js
// (applyThemeColors) ставит на корень для общего вида.
export const правилоВида = (ключ, запись) => {
  if (!КЛЮЧ_ТЕЛЕФОНА.test(String(ключ)) || !запись || typeof запись !== 'object') return '';
  const s = { ...settings, ...чистыйВид(запись) };
  const ц = (v, иначе) => (ЦВЕТ.test(String(v || '')) ? v : иначе);
  const ч = (v, от, до, иначе) => числоИли(v, от, до, иначе);
  const авто = s.phoneThemeAuto !== false;
  const нас = авто ? унаследованноеТелефоном() : s;
  const нач = ц(нас.phoneBgStart, '#0a0a0f'), кон = ц(нас.phoneBgEnd, '#12121a');
  const альфа = авто ? 92 : ч(s.phoneBgAlpha, 0, 100, 92);
  const акцент = ц(нас.phoneAccent, '#de859f');
  const блюр = ч(нас.phoneBlur, 0, 60, 14);
  // Непарная кавычка или «/*» из чужого файла чата оборвали бы и правила
  // других владельцев. Парные одинарные — обычные ('Press Start 2P', cursive).
  let шрифт = String(живойШрифт(нас.phoneFont || 'inherit')).replace(/[<>{};"\\/*]/g, '');
  if ((шрифт.match(/'/g) || []).length % 2) шрифт = шрифт.replace(/'/g, '');
  шрифт = шрифт.trim() || 'inherit';
  const размер = ч(нас.phoneFontSize, 8, 30, 13);
  const фон = `linear-gradient(160deg, ${hexToRgba(нач, альфа)}, ${hexToRgba(кон, альфа)})`;
  const п = [
    `--hud-phone-bg-user:${фон}`, `--hud-phone-bg:${фон}`,
    `--hud-phone-accent-user:${акцент}`, `--hud-phone-accent:${акцент}`,
    `--hud-phone-accent-text-user:${авто ? `var(--hud-accent-text, ${акцент})` : акцент}`,
    `--hud-phone-blur-user:${блюр}px`, `--hud-phone-blur:${блюр}px`,
    `--hud-phone-font-user:${шрифт}`, `--hud-phone-font:${шрифт}`,
    `--hud-phone-font-size-user:${размер}px`, `--hud-phone-font-size:${размер}px`, `--hud-textk-phone:${доляРазмера(размер, 13)}`,
    `--hud-lock-k:${ч(s.phoneLockScale, 60, 140, 100) / 100}`,
  ];
  if (s.phoneBubbleRadius !== undefined) п.push(`--hud-phone-radius:${ч(s.phoneBubbleRadius, 0, 40, 15)}px`, `--hud-phone-radius-user:${ч(s.phoneBubbleRadius, 0, 40, 15)}px`);
  if (s.phoneIconRadius !== undefined) п.push(`--hud-phone-icon-radius-user:${ч(s.phoneIconRadius, 0, 40, 15)}px`);
  if (ЦВЕТ.test(String(s.phoneFrameColor || ''))) п.push(`--hud-phone-frame-user:${s.phoneFrameColor}`);
  if (s.phoneScreenGlow !== undefined) п.push(`--hud-phone-screen-glow-user:${(ч(s.phoneScreenGlow, 0, 100, 40) / 100).toFixed(2)}`);
  if (ЦВЕТ.test(String(s.phoneLockColor || ''))) п.push(`--hud-lock-ink:${s.phoneLockColor}`);
  if (ЦВЕТ.test(String(s.msgInBg || ''))) п.push(`--hud-msg-in:${hexToRgba(s.msgInBg, ч(s.msgInAlpha, 0, 100, 15))}`);
  if (ЦВЕТ.test(String(s.msgOutStart || '')) && ЦВЕТ.test(String(s.msgOutEnd || ''))) п.push(`--hud-msg-out-start:${s.msgOutStart}`, `--hud-msg-out-end:${hexToRgba(s.msgOutEnd, ч(s.msgOutAlpha, 0, 100, 80))}`);
  // Свой шрифт этого телефона — и поверх шрифтов, записанных прямо в приложениях.
  const место = `.hud-tab-content.hud-tab-content[data-phone-k="${ключ}"]`;
  const вездеСвой = !авто && шрифт !== 'inherit' ? `:root ${место} .hud-phone-emulator.hud-phone-emulator.hud-phone-emulator *:not([class*="fa-"],.hud-ico,.hud-ico *){font-family:var(--hud-phone-font)!important}` : '';
  return `${место}{${п.join(';')}}${вездеСвой}`;
};
// В каком телефоне нажали и свой ли у него вид.
const ключТелефона = (узел) => (узел && узел.closest && (узел.closest('.hud-phone-emulator[data-wall-k]') || {}).dataset || {}).wallK || '';
const свойВид = (узел) => { const к = ключТелефона(узел); return к && узел.closest && узел.closest('.hud-pset[data-look-own]') && видВладельца(к) ? к : ''; };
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
const ЗНАЧОК_ПРИМЕРА = { calls: 'handset', weather: 'weather', health: 'health', messages: 'chat', contacts: 'person', wallet: 'card', calendar: 'cal', gallery: 'image', notes: 'note', maps: 'map', search: 'glass', music: 'music', rumors: 'people', settings: 'gear', trips: 'route', food: 'bowl', goods: 'bag', home: 'house' };
const имяПриложения = (id) => (ПРИЛОЖЕНИЯ_ГЛАВНОГО.find(([к]) => к === id) || [])[1] || id;
const плиткаПримера = (id) => {
  // Свой вид этого телефона — его набор (В — на время сборки, сВидом).
  const свой = В !== settings ? В.phoneIconsView : undefined;
  const набор = значокПриложения(id, '', свой);
  // data-pi-app, а не data-phone-app: набор, доехав, подменит значок и тут
  // (phone-icons.js, обновитьЗначки), а нажатие на образец приложение не откроет.
  return `<span class="hud-phone-app" data-pi-app="${id}"><span${естьНабор(свой) && набор ? ' class="has-pi"' : ''}>${набор}${G_ICONS[ЗНАЧОК_ПРИМЕРА[id]] || ''}</span><small>${имяПриложения(id)}</small></span>`;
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
  // В виде этого телефона: у своего вида свой набор значков.
  место.querySelectorAll('[data-pprev]').forEach(п => { const f = заново[п.dataset.pprev]; if (f) п.outerHTML = сВидом(откуда, f); });
}
// Выключили приложение — его строка уходит и из списка «Главного экрана».
function обновитьРаскладку(откуда) {
  const тело = откуда && откуда.closest ? (откуда.closest('.hud-pset') || { querySelector: () => null }).querySelector('.hud-pset-home-body') : null;
  if (тело) тело.innerHTML = главныйРазметка();
}

// --- Приложение «Настройки» ---------------------------------------------------
const значения = () => (В.phoneThemeAuto !== false ? { ...В, ...унаследованноеТелефоном() } : В);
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
    if (ключ === 'device') return [подпись(ВИДЫ_АППАРАТА, В.phoneDevice || 'iphone'), подпись(ТРЕЩИНЫ, В.phoneCracks || 'off')].filter(Boolean).map(т).join(' · ');
    if (ключ === 'lock') return т(`Часы: ${подпись(ЧАСЫ_БЛОКИРОВКИ, В.phoneLockClock || 'classic').toLowerCase()}`) + ' · ' + т(подпись(СТИЛИ_УВЕДОМЛЕНИЙ, В.phoneNotifStyle || 'stack'));
    if (ключ === 'theme') { if (В.phoneThemeAuto !== false) return т('Как HUD'); const тема = ТЕМЫ_ТЕЛЕФОНА.find(темаВключена); return т(тема ? тема.имя : 'Свои цвета'); }
    if (ключ === 'chat') return т(`Пузыри: ${подпись(ВИДЫ_ПУЗЫРЕЙ, В.phoneBubbleStyle || 'classic').toLowerCase()}`);
    if (ключ === 'icons') { const виды = ((ВИДЫ_БЛОКОВ.find(в => в.ключ === 'phoneIconsView') || {}).виды) || {}; return т(виды[В.phoneIconsView || 'auto'] || 'Авто по теме'); }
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
    const т = сВидом(г, () => итогРаздела(г.dataset.psetSec));
    if (м && т && м.textContent !== т) м.textContent = т;
  });
}

// Пузырёк палитры: входящий и исходящий градиентом.
const пузырьПалитры = ([id, вх, и1, и2], атрибут, вкл) => `<button type="button" class="hud-ptheme-bub${вкл ? ' is-on' : ''}" ${атрибут}="${id}" aria-pressed="${!!вкл}" aria-label="Палитра пузырей"><i style="background:${вх}"></i><i style="background:linear-gradient(135deg, ${и1}, ${и2})"></i></button>`;

// Образец вида: два пузыря тех же классов, что в переписке.
const видПузыря = ([к, имя]) => {
  const вкл = (В.phoneBubbleStyle || 'classic') === к;
  return `<button type="button" class="hud-pbub${вкл ? ' is-on' : ''}" data-b="${к}" data-pset-bub="${к}" aria-pressed="${вкл}"><span class="hud-msg-wrapper incoming"><span class="hud-msg-bubble"></span></span><span class="hud-msg-wrapper outgoing"><span class="hud-msg-bubble"></span></span><span class="hud-pbub-name">${имя}</span></button>`;
};

function темыРазметка() {
  const карта = (т) => `<button type="button" class="hud-ptheme-card${темаВключена(т) ? ' is-on' : ''}" data-pset-theme="${т.id}" aria-pressed="${темаВключена(т)}" style="--t1:${т.з.phoneBgStart};--t2:${т.з.phoneBgEnd};--ta:${т.з.phoneAccent};--to1:${т.з.msgOutStart};--to2:${т.з.msgOutEnd};--tf:${т.з.phoneFrameColor}"><span class="hud-ptheme-mini"><i></i><i></i><i></i></span><span class="hud-ptheme-name">${т.имя}</span></button>`;
  const какHud = `<button type="button" class="hud-ptheme-card is-hud${В.phoneThemeAuto !== false ? ' is-on' : ''}" data-pset-theme="hud" aria-pressed="${В.phoneThemeAuto !== false}"><span class="hud-ptheme-mini"><i></i><i></i><i></i></span><span class="hud-ptheme-name">Как HUD</span></button>`;
  const свои = (Array.isArray(settings.phonePresets) ? settings.phonePresets : []).filter(п => п && typeof п === 'object');
  const чипы = свои.map((п, i) => `<span class="hud-ppreset"><button type="button" data-pset-preset="${i}" data-i18n-skip>${escapeHtml(String(п.n || 'Без имени'))}</button><button type="button" class="hud-ppreset-x" data-pset-preset-del="${i}" aria-label="Удалить пресет">×</button></span>`).join('');
  return `<div class="hud-ptheme-row">${какHud}${ТЕМЫ_ТЕЛЕФОНА.map(карта).join('')}</div>`
    + `<div class="hud-ppresets"><div class="hud-ppresets-head">Мои пресеты</div>${чипы || '<div class="hud-ppresets-empty">Сохраните вид телефона, чтобы вернуть его одним нажатием</div>'}`
    + `<div class="hud-ppreset-save"><input type="text" placeholder="Название" data-pset-preset-name aria-label="Название пресета"><button type="button" data-pset-preset-save>Сохранить текущий</button></div></div>`;
}

// --- Высота экрана -------------------------------------------------------------
// Та же настройка, что «📱 Высота телефона» в панели расширения: общая для всех
// телефонов, у ПК и узкого экрана своя. Какой режим у этого телефона — метка
// --hud-ph-mode из стилей (base.css, phone-float.css): pc / narrow / float.
export const ВЫСОТА_ТЕЛЕФОНА = {
  pc: { ключ: 'phoneHeight', имя: '--hud-phone-h', стандарт: 610, поле: 'hud-phone-height' },
  narrow: { ключ: 'phoneHeightNarrow', имя: '--hud-phone-h-narrow', стандарт: 520, поле: 'hud-phone-height-narrow' },
};
export const ВЫСОТА_ОТ = 360, ВЫСОТА_ДО = 1200, ВЫСОТА_ПОЛЗУНОК_ДО = 1000;
/** 0 или число вне границ → 0 (стандартная), иначе в пределах 360…1200. */
export function высотаИз(v) { const n = parseInt(v, 10); return !Number.isFinite(n) || n <= 0 ? 0 : Math.max(ВЫСОТА_ОТ, Math.min(ВЫСОТА_ДО, n)); }
/** Переменные высоты на корне по настройкам; true — что-то поменялось. */
export function применитьВысотуТелефона(root, s = settings) {
  if (!root || !root.style) return false;
  let было = false;
  for (const р of Object.values(ВЫСОТА_ТЕЛЕФОНА)) {
    const px = высотаИз(s[р.ключ]);
    const старое = root.style.getPropertyValue(р.имя);
    if (px) root.style.setProperty(р.имя, px + 'px'); else root.style.removeProperty(р.имя);
    if (root.style.getPropertyValue(р.имя) !== старое) было = true;
  }
  return было;
}
function режимВысоты(корпус) {
  if (!корпус || typeof getComputedStyle !== 'function' || !корпус.isConnected) return 'pc';
  if (корпус.closest('[data-hud-phone="keypad"]')) return 'keypad';
  const р = getComputedStyle(корпус).getPropertyValue('--hud-ph-mode').trim();
  return р === 'narrow' || р === 'float' ? р : 'pc';
}
function высотаРазметка(корпус) {
  const р = режимВысоты(корпус);
  if (р === 'float') return '<p class="hud-pset-hint">Высота экрана: в руке телефон подстраивается под окно сам.</p>';
  if (р === 'keypad') return '<p class="hud-pset-hint">Высота экрана: у кнопочного телефона своя, небольшая.</p>';
  const в = ВЫСОТА_ТЕЛЕФОНА[р];
  const своя = высотаИз(settings[в.ключ]);
  const з = своя || в.стандарт;
  return строка('Высота экрана', `<input type="range" data-pset-height="${р}" min="${ВЫСОТА_ОТ}" max="${Math.max(ВЫСОТА_ПОЛЗУНОК_ДО, з)}" step="10" value="${з}" aria-label="${т('Высота экрана')}"><span>${з} px</span>`)
    + `<div class="hud-pset-hint"><span>${р === 'narrow' ? 'Для всех телефонов на узком экране' : 'Для всех телефонов на ПК'}</span>`
    + `<button type="button" class="hud-pset-mini" data-pset-height-reset="${р}"${своя ? '' : ' disabled'}>Стандартная</button></div>`;
}
// Поле в панели расширения и ползунки в других телефонах — за последней правкой,
// чтобы старое значение не вернулось следующим касанием.
export function отразитьВысоту() {
  if (typeof document === 'undefined') return;
  for (const [р, в] of Object.entries(ВЫСОТА_ТЕЛЕФОНА)) {
    const поле = document.getElementById(в.поле);
    if (поле && document.activeElement !== поле) поле.value = String(высотаИз(settings[в.ключ]));
    const з = высотаИз(settings[в.ключ]) || в.стандарт;
    document.querySelectorAll(`[data-pset-height="${р}"]`).forEach(п => {
      if (document.activeElement === п) return;
      if (Number(п.max) < з) п.max = String(з);
      п.value = String(з);
      if (п.nextElementSibling) п.nextElementSibling.textContent = з + ' px';
    });
    document.querySelectorAll(`[data-pset-height-reset="${р}"]`).forEach(б => { б.disabled = !высотаИз(settings[в.ключ]); });
  }
}
// Переменные ставим сами, не дожидаясь applyThemeColors: ползунок мог оставить
// на корне своё значение, а «Стандартная» должна его снять.
function высотаЗаписана() {
  if (typeof document !== 'undefined') применитьВысотуТелефона(document.documentElement);
  сохранить(); применить();
  отразитьВысоту();
}
function записатьВысоту(поле, безЗаписи) {
  const в = ВЫСОТА_ТЕЛЕФОНА[поле.dataset.psetHeight];
  if (!в) return;
  const v = высотаИз(поле.value);
  if (поле.nextElementSibling) поле.nextElementSibling.textContent = v + ' px';
  // Тянут ползунок — телефон меняется сразу, запись — на отпускании.
  if (безЗаписи) { if (typeof document !== 'undefined') document.documentElement.style.setProperty(в.имя, v + 'px'); return; }
  settings[в.ключ] = v === в.стандарт ? 0 : v;
  высотаЗаписана();
}

function часыРазметка() {
  const k = числоИли(В.phoneLockScale, 60, 140, 100);
  const цвет = ЦВЕТ.test(String(В.phoneLockColor || '')) ? В.phoneLockColor : '';
  return строка('Размер часов', `<input type="range" data-pset-lock="phoneLockScale" min="60" max="140" step="5" value="${k}"><span>${k}%</span>`)
    + строка('Начертание часов', `<select data-pset-lock="phoneLockWeight">${НАЧЕРТАНИЯ_ЧАСОВ.map(([з, п]) => `<option value="${з}"${String(В.phoneLockWeight || '') === з ? ' selected' : ''}>${п}</option>`).join('')}</select>`)
    + строка('Цвет часов', `<input type="color" data-pset-lock="phoneLockColor" value="${цвет || '#ffffff'}"><button type="button" class="hud-pset-mini" data-pset-lock-reset${цвет ? '' : ' disabled'}>Как в теме</button>`)
    + `<label class="hud-pset-row is-check"><input type="checkbox" data-pset-lock="phoneLockDate"${В.phoneLockDate !== false ? ' checked' : ''}><span>Дата на экране блокировки</span></label>`;
}

// Переключатель «Только этот / Для всех»: виден, когда телефонов в
// карточке несколько или у этого уже свой вид.
function переключательВида(корпус) {
  const ключ = ключТелефона(корпус);
  if (!ключ) return '';
  const свой = !!видВладельца(ключ);
  const вкладка = корпус.closest && корпус.closest('.hud-tab-content');
  const рядом = вкладка && вкладка.parentElement ? new Set([...вкладка.parentElement.querySelectorAll(':scope > .hud-tab-content[data-phone-k]')].map(в => в.dataset.phoneK)) : new Set();
  if (!свой && рядом.size < 2) return '';
  const кнопка = (к, подпись) => `<button type="button" role="radio" aria-checked="${(к === 'own') === свой}" data-pset-scope="${к}">${подпись}</button>`;
  return `<div class="hud-pset-scope${свой ? ' is-own' : ''}"><div class="hud-pset-seg" role="radiogroup" aria-label="Чей вид настраиваем"><i class="hud-pset-seg-thumb" aria-hidden="true"></i>${кнопка('own', 'Только этот')}${кнопка('all', 'Для всех')}</div>`
    + `<p>${свой ? 'Аппарат, тема, часы, пузыри и значки — только у этого телефона в этом чате. Свечение общее.' : 'Аппарат, тема, часы, пузыри и значки — общие для всех телефонов.'}</p></div>`;
}
export function разметкаНастроек(корпус = null) {
  return сВидом(корпус, () => разметкаНастроекИз(корпус));
}
function разметкаНастроекИз(корпус) {
  имяГруппы = 'hud-pset-' + Math.random().toString(36).slice(2, 8);
  const с = значения();
  const виды = ((ВИДЫ_БЛОКОВ.find(в => в.ключ === 'phoneIconsView') || {}).виды) || { auto: 'Авто по теме' };
  const аппарат = строка('Вид телефона', выбор('phoneDevice', ВИДЫ_АППАРАТА, В.phoneDevice || 'iphone'))
    + строка('Состояние экрана', выбор('phoneCracks', ТРЕЩИНЫ, В.phoneCracks || 'off'))
    + строка('Цвет корпуса', цвет('phoneFrameColor', с))
    + высотаРазметка(корпус);
  const блокировка = строка('Часы', выбор('phoneLockClock', ЧАСЫ_БЛОКИРОВКИ, В.phoneLockClock || 'classic'))
    + строка('Уведомления', выбор('phoneNotifStyle', СТИЛИ_УВЕДОМЛЕНИЙ, В.phoneNotifStyle || 'stack'))
    + тонко(строка('Карточек уведомлений', ползунок('phoneNotifMax', 1, 5, с, ''))
    + строка('Плотность уведомлений', ползунок('phoneNotifAlpha', 40, 100, с, '%'))
    + часыРазметка());
  const тема = темыРазметка() + тонко(`<label class="hud-pset-row is-check"><input type="checkbox" class="hud-phone-theme-auto"${В.phoneThemeAuto !== false ? ' checked' : ''}><span>Наследовать тему HUD</span></label>`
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
    + `<div class="hud-ptheme-pal" role="group" aria-label="Палитры пузырей">${ПАЛИТРЫ_ПУЗЫРЕЙ.map(п => пузырьПалитры(п, 'data-pset-pal', В.msgInBg === п[1] && В.msgOutStart === п[2] && В.msgOutEnd === п[3])).join('')}</div>`
    + тонко(строка('Входящие', цвет('msgInBg', с) + ползунок('msgInAlpha', 0, 100, с, '%'))
    + строка('Исходящие: начало', цвет('msgOutStart', с))
    + строка('Исходящие: конец', цвет('msgOutEnd', с) + ползунок('msgOutAlpha', 0, 100, с, '%'))
    + строка('Скругление пузырей', ползунок('phoneBubbleRadius', 2, 24, с)))
    + `<label class="hud-pset-row is-check"><input type="checkbox" data-pset-ava="phoneChatAvatars"${settings.phoneChatAvatars !== false ? ' checked' : ''}><span>Аватарки в чатах на узких экранах</span></label>`
    + ГАЛКИ_АВАТАРОК.map(([к, п]) => `<label class="hud-pset-row is-check hud-pset-sub" data-pset-ava-where${settings.phoneChatAvatars !== false ? '' : ' hidden'}><input type="checkbox" data-pset-ava="${к}"${settings[к] !== false ? ' checked' : ''}><span>${п}</span></label>`).join('');
  const значки = строка('Иконки приложений', `<select data-pset-redraw="phoneIconsView">${Object.entries(виды).map(([к, п]) => `<option value="${к}"${(В.phoneIconsView || 'auto') === к ? ' selected' : ''}>${escapeHtml(п)}</option>`).join('')}</select>`);
  const галка = (ключ, подпись) => `<label class="hud-pset-row is-check"><input type="checkbox" data-pset-app="${ключ}"${settings[ключ] !== false ? ' checked' : ''}><span>${подпись}</span></label>`;
  const приложения = ПРИЛОЖЕНИЯ_ТЕЛЕФОНА.map(([к, п]) => галка(к, п)).join('');
  const общее = галка('enablePhone', 'Просить модель вести телефон');
  const и = итогРаздела;
  // Главный выключатель — первым и всегда на виду: без него остальное не нужно.
  const вверху = `<div class="hud-pset-master">${общее}<p>Модель пишет переписки, звонки, заметки и всё остальное в телефоне. Выключено — телефон показывает только то, что уже есть.</p></div>`;
  const своёУ = В !== settings ? ` data-look-own="${escapeHtml(ключТелефона(корпус))}"` : '';
  return `<div class="hud-pset"${своёУ}>${вверху}${переключательВида(корпус)}<div class="hud-pset-list">${раздел('Аппарат', примерАппарата() + аппарат, 'device', и('device'))}${раздел('Экран блокировки', примерБлокировки(корпус) + блокировка, 'lock', и('lock'))}${раздел('Тема', примерТемы() + тема, 'theme', и('theme'))}${раздел('Сообщения', примерПереписки() + пузыри, 'chat', и('chat'))}${раздел('Значки', примерЗначков() + значки, 'icons', и('icons'))}${раздел('Главный экран', `<div class="hud-pset-home-body">${главныйРазметка()}</div>`, 'home', и('home')).replace('<details class="hud-pset-group"', '<details class="hud-pset-group hud-pset-home"')}${раздел('Приложения', примерПриложений() + приложения, 'apps', и('apps'))}</div></div>`;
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
  if (поле) { const с = сВидом(корпус, значения); поле.innerHTML = makeFontOptions(с.phoneFont); }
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
  if (цель.dataset.psetRedraw) {
    // Набор значков у телефона со своим видом — в его запись, другой телефон не трогаем.
    const свой = цель.dataset.psetRedraw === 'phoneIconsView' ? свойВид(цель) : '';
    if (свой) { правитьСвойВид(свой, { phoneIconsView: цель.value }); нужнаПерерисовка = true; } else записать(цель.dataset.psetRedraw, цель.value);
    обновитьПримеры(цель);
    return true;
  }
  // Эти значения читает сборка телефона (число карточек, контраст значков), а не стили:
  // показать их — перерисовкой при выходе из «Настроек». Записывает их общий обработчик.
  if (['phoneNotifMax', 'phoneBgStart', 'phoneBgEnd', 'phoneAccent'].includes(цель.dataset.key) && цель.closest('.hud-phone-emulator')) { нужнаПерерисовка = true; return false; }
  if (цель.dataset.psetLock) { записатьЧасы(цель); return true; }
  if (цель.dataset.psetHeight) { записатьВысоту(цель, false); return true; }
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
  if (цель.dataset.psetHeight) { записатьВысоту(цель, true); return true; }
  if (цель.dataset.wallDim !== undefined || цель.dataset.wallBlur !== undefined) { правкаОбоев(цель, false); return true; }
  return false;
}

// Правка своего вида телефона: те же ключи, только в записи владельца.
function правитьСвойВид(ключ, набор) {
  const н = { ...(видВладельца(ключ) || {}) };
  for (const [к, з] of Object.entries(набор)) if (к === 'phoneThemeAuto' || КЛЮЧИ_ВИДА.includes(к)) н[к] = з;
  записатьВид(ключ, н);
}

function записатьЧасы(поле, безЗаписи = false) {
  const ключ = поле.dataset.psetLock;
  const значение = поле.type === 'checkbox' ? поле.checked : поле.type === 'range' ? Number(поле.value) : поле.value;
  const свой = свойВид(поле);
  if (свой) правитьСвойВид(свой, { [ключ]: значение }); else settings[ключ] = значение;
  if (поле.type === 'range' && поле.nextElementSibling) поле.nextElementSibling.textContent = значение + '%';
  if (ключ === 'phoneLockColor') { const сброс = поле.parentElement && поле.parentElement.querySelector('[data-pset-lock-reset]'); if (сброс) сброс.disabled = false; }
  if (свой) return;
  if (typeof document !== 'undefined') отметитьТелефоны();
  if (!безЗаписи) сохранить();
}

// Открытые «Настройки» собрать заново: поля показывают новые значения.
function перестроитьНастройки() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.hud-phone-app-view.active[data-phone-view="settings"]').forEach(в => {
    const прокрутка = в.scrollTop;
    наполнитьНастройки(в);
    в.scrollTop = прокрутка;
  });
}
// Тема, палитра или пресет поменяли сразу много полей: применяем и
// пересобираем открытые «Настройки». Нажали в телефоне со своим видом —
// набор уходит в его запись; список пресетов всё равно общий.
function применитьНабор(набор, откуда = null) {
  const свой = откуда ? свойВид(откуда) : '';
  if (свой) {
    if ('phonePresets' in набор) { settings.phonePresets = набор.phonePresets; сохранить(); }
    правитьСвойВид(свой, набор);
  } else {
    Object.assign(settings, набор);
    сохранить();
    применить();
    if (typeof document !== 'undefined') отметитьТелефоны();
  }
  перестроитьНастройки();
  нужнаПерерисовка = true;
}
function кликПоТемам(e) {
  const т = e.target;
  const охват = т.closest('[data-pset-scope]');
  if (охват) {
    e.preventDefault();
    const ключ = ключТелефона(охват);
    if (!ключ) return true;
    const свой = охват.dataset.psetScope === 'own';
    if (свой === !!видВладельца(ключ)) return true;
    // «Только этот» начинается с того, что телефон показывает сейчас.
    записатьВид(ключ, свой ? { ...settings, phoneThemeAuto: settings.phoneThemeAuto !== false } : null);
    // Бегунок переезжает, потом «Настройки» собираются с новыми значениями.
    const ряд = охват.closest('.hud-pset-scope');
    if (ряд) { ряд.classList.toggle('is-own', свой); ряд.querySelectorAll('[data-pset-scope]').forEach(б => б.setAttribute('aria-checked', String((б.dataset.psetScope === 'own') === свой))); }
    setTimeout(перестроитьНастройки, ряд ? 230 : 0);
    нужнаПерерисовка = true;
    return true;
  }
  const тема = т.closest('[data-pset-theme]');
  if (тема) {
    e.preventDefault();
    if (тема.dataset.psetTheme === 'hud') { применитьНабор({ phoneThemeAuto: true }, т); return true; }
    const найдена = ТЕМЫ_ТЕЛЕФОНА.find(x => x.id === тема.dataset.psetTheme);
    if (найдена) применитьНабор({ ...найдена.з, phoneThemeAuto: false }, т);
    return true;
  }
  const вид = т.closest('[data-pset-bub]');
  if (вид) {
    e.preventDefault();
    if (ВИДЫ_ПУЗЫРЕЙ.some(([к]) => к === вид.dataset.psetBub)) применитьНабор({ phoneBubbleStyle: вид.dataset.psetBub }, т);
    return true;
  }
  const пал = т.closest('[data-pset-pal]');
  if (пал) {
    e.preventDefault();
    const п = палитра(пал.dataset.psetPal);
    if (п) применитьНабор({ msgInBg: п[1], msgOutStart: п[2], msgOutEnd: п[3] }, т);
    return true;
  }
  const список = () => (Array.isArray(settings.phonePresets) ? settings.phonePresets : []);
  const пресет = т.closest('[data-pset-preset]');
  if (пресет) {
    e.preventDefault();
    const п = список()[Number(пресет.dataset.psetPreset)];
    if (п) применитьНабор({ ...чистыйПресет(п.v), phoneThemeAuto: п.v && п.v.phoneThemeAuto === true }, т);
    return true;
  }
  const удалить = т.closest('[data-pset-preset-del]');
  if (удалить) {
    e.preventDefault();
    const все = список().slice();
    все.splice(Number(удалить.dataset.psetPresetDel), 1);
    применитьНабор({ phonePresets: все }, т);
    return true;
  }
  if (т.closest('[data-pset-preset-save]')) {
    e.preventDefault();
    const поле = т.closest('.hud-ppreset-save').querySelector('[data-pset-preset-name]');
    const имя = String((поле && поле.value) || '').trim() || `Мой вид ${список().length + 1}`;
    // Сохраняем то, что показывает этот телефон: свой вид, если он есть.
    const [снимок, авто] = сВидом(т, () => [чистыйПресет(значения()), В.phoneThemeAuto !== false]);
    if (авто) снимок.phoneThemeAuto = true;
    применитьНабор({ phonePresets: [...список(), { n: имя, v: снимок }] }, т);
    return true;
  }
  const сбросВысоты = т.closest('[data-pset-height-reset]');
  if (сбросВысоты) {
    e.preventDefault();
    const в = ВЫСОТА_ТЕЛЕФОНА[сбросВысоты.dataset.psetHeightReset];
    if (!в) return true;
    settings[в.ключ] = 0;
    высотаЗаписана();
    return true;
  }
  if (т.closest('[data-pset-lock-reset]')) {
    e.preventDefault();
    const свой = свойВид(т);
    if (свой) правитьСвойВид(свой, { phoneLockColor: '' });
    else { settings.phoneLockColor = ''; сохранить(); отметитьТелефоны(); }
    const кнопка = т.closest('[data-pset-lock-reset]');
    кнопка.disabled = true;
    return true;
  }
  return false;
}

// Поля темы в «Настройках» телефона со своим видом. Общий обработчик
// (events.js) пишет их в общие настройки — ловим раньше, на погружении, и
// пишем в запись владельца. Ключи вне своего вида (свечение, плотность
// уведомлений) остаются общими и идут дальше как обычно.
const ПОЛЯ_ТЕМЫ = '.hud-theme-color-input, .hud-theme-range-input, .hud-theme-select-input';
function правкаПоляСвоегоВида(e) {
  const поле = e.target;
  if (!поле || !поле.closest) return;
  const авто = поле.closest('.hud-phone-theme-auto'), тема = !авто && поле.closest(ПОЛЯ_ТЕМЫ);
  if (!авто && !тема) return;
  const ключ = свойВид(поле);
  if (!ключ) return;
  if (авто) {
    e.stopImmediatePropagation();
    if (e.type !== 'change') return;
    правитьСвойВид(ключ, { phoneThemeAuto: поле.checked });
    перестроитьНастройки();
    return;
  }
  const к = тема.dataset.key;
  if (!КЛЮЧИ_ВИДА.includes(к)) return;
  e.stopImmediatePropagation();
  const значение = тема.type === 'range' ? Number(тема.value) : тема.value;
  const был = видВладельца(ключ) || {};
  const набор = { [к]: значение };
  // Телефон брал цвета у HUD — правка снимает наследование, остальное берём,
  // как было видно (как и общий обработчик).
  const снятьНаследование = НАСЛЕДУЕТ_ТЕЛЕФОН.includes(к) && был.phoneThemeAuto !== false;
  if (снятьНаследование) Object.assign(набор, унаследованноеТелефоном(), { [к]: значение, phoneThemeAuto: false });
  правитьСвойВид(ключ, набор);
  if (тема.type === 'range' && тема.nextElementSibling && тема.nextElementSibling.tagName === 'SPAN') {
    тема.nextElementSibling.textContent = тема.value + (/Alpha$|Glow$/.test(к) ? '%' : 'px');
  }
  if (снятьНаследование && e.type === 'change') перестроитьНастройки();
  else if (снятьНаследование) { const г = поле.closest('.hud-pset') && поле.closest('.hud-pset').querySelector('.hud-phone-theme-auto'); if (г) г.checked = false; }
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
// Сгенерированные фото «Галереи» лежат файлами (phone-image-gen.js): в чате
// только путь к нашему же hud-photo-*, без кавычек и скобок — в url() безопасно.
const ФАЙЛ_ГАЛЕРЕИ = /^\/user\/files\/hud-photo-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/;
export const файлГалереи = (img) => { const s = String(img || ''); return ФАЙЛ_ГАЛЕРЕИ.test(s) ? s : ''; };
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
  // Мелкие буквы прямо на обоях (строка состояния, дата, подписи значков):
  // на светлом фото затемнения по умолчанию им мало, а свечение телефона
  // (css/misc.css) заменяет их тёмную тень своей. Тёмная тень — под свечением.
  const ТЕНЬ_БУКВ = '0 1px 2px rgba(0,0,0,.85),0 0 8px rgba(0,0,0,.55)';
  const тени = (тексты) => `${тексты.join(',')}{text-shadow:${ТЕНЬ_БУКВ} !important;}`
    + `${тексты.map(т => `html:not(.hud-phone-noglow) ${т}`).join(',')}{text-shadow:${ТЕНЬ_БУКВ},0 0 calc(5px * var(--hud-glow-r, 0)) var(--hud-glow, transparent) !important;}`;
  const слой = (экран, запись, где, тексты) => {
    const фон = фонОбоев(запись, где);
    if (!фон) return '';
    const b = размытие(запись);
    // Обои все тёмные, фото притемнены — буквы на них светлые и на светлой
    // теме HUD: её правила (css/themes/light.css) берут --lt-*, и без этого
    // часы и дата шли тёмными по тёмным обоям. Как у :root.hud-phone-dark.
    return `${экран}{background:transparent !important;--lt-ink:#f1edf7;--lt-ink-soft:rgba(241,237,247,.66);--lt-line:rgba(255,255,255,.14);--lt-paper:rgba(255,255,255,.08);--lt-paper-2:rgba(255,255,255,.06);}`
      + `${экран} > .hud-phone-wall{display:block;--wb:${b}px;}`
      + `${экран} > .hud-phone-wall::before{background:${фон};${b ? `filter:blur(${b}px);` : ''}}`
      + тени(тексты.split(',').map(т => `${экран} ${т}`));
  };
  const экранБлока = `${корпус} .hud-phone-lockscreen.hud-phone-lockscreen`;
  const экранДома = `${корпус} .hud-phone-unlocked.hud-phone-unlocked:not(:has(.hud-phone-app-view.active))`;
  const блок = слой(экранБлока, обои.lock, 'lock', '.hud-phone-statusline,.hud-phone-lock-day,.hud-phone-lock-empty,.hud-phone-lock-hint,.hud-phone-lock-hint-keys,.hud-phone-next');
  const дом = слой(экранДома, обои.home, 'home', '.hud-phone-top-status,.hud-phone-top-status span,.hud-phone-app > small');
  // Снимок виджета «Фото» (render/phone-widgets.js) — тот же наш data:-снимок.
  const снимокВиджета = обои.pw && снимокИли(обои.pw.img);
  let фото = снимокВиджета ? `${корпус} .hud-pw-photo .hud-pw-img{display:block;background:url("${снимокВиджета}") center / cover;}` : '';
  // Свои фото в «Галерее» (render/phone-extra.js, data-pgl-k): снимок вместо
  // абстракции, пятна и боке прячем, блик при наведении остаётся.
  const галерея = обои.gl && typeof обои.gl === 'object' ? обои.gl : {};
  for (const [к, img] of Object.entries(галерея)) {
    const s = КЛЮЧ.test(к) && (снимокИли(img) || файлГалереи(img));
    if (!s) continue;
    const пункт = `${корпус} .hud-pgl-item[data-pgl-k="${к}"]`;
    фото += `${пункт} .hud-pgl-ph.hud-pgl-art{background:url("${s}") center / cover !important;}`
      + `${пункт} .hud-pgl-art > .a-o,${пункт} .hud-pgl-art > .a-bokeh{display:none;}`
      + `${пункт} .hud-pgl-art::after{background:none;box-shadow:none;}`
      + `${пункт}[open] .hud-pgl-ph{cursor:zoom-in;}${пункт}[open] .hud-pgl-fold{display:grid;}`
      + `${пункт} [data-pgl-clear]{display:inline-flex;}`
      + (файлИзАдреса(s) ? `${пункт} [data-pgl-save]{display:inline-flex;}` : '')
      + (естьПромпт(метаЧата(), адресПлитки(ключ, к)) ? `.hud-phone-image-gen ${пункт}:not(.is-busy) [data-pgl-again]{display:inline-flex;}` : '')
      + (прежниеКартинки(запасПлитки(ключ, к)).some(ф => ф !== файлИзАдреса(s)) ? `${пункт} [data-pgl-prev]{display:inline-flex;}` : '');
  }
  // Свой дизайн банковской карты (дизайнКарты) — тот же владелец.
  фото += правилоКарты(корпус, обои.card);
  if (!блок && !дом) return фото;
  // Слой обоев главного экрана (z-index: -1) лежит в контексте корпуса, и
  // тёмное стекло корпуса (::after, css/base.css: затемнение .48–.72 и blur)
  // ложилось поверх: фото на главном экране тонуло в темноте. Экран
  // блокировки — свой слой (z-index: 30), там стекла над обоями нет. Пока
  // видны свои обои главного экрана, стекло убираем — как на блокировке.
  return фото + `${корпус}{isolation:isolate;}` + блок
    + (дом ? дом + `${корпус} .hud-phone-unlocked:not(:has(.hud-phone-app-view.active)) .hud-phone-home-screen.hud-phone-home-screen{background:transparent !important;}`
      // :has() внутри :has() браузер не принимает: окна приложений живут
      // только в разблокированном экране, так что хватит одного условия.
      + `${корпус}.unlocked:not(:has(.hud-phone-app-view.active))::after{display:none !important;}` : '');
};

let прошлыеФоны = null, прошлыеОбои = null, прошлаяВерсия = -1, версияФонов = 0;
export function обновитьФоныЧатов(force = false) {
  if (typeof document === 'undefined' || !document.head || typeof document.head.appendChild !== 'function') return;
  обновитьВиды(force);
  const мета = метаЧата() || {};
  const фоны = мета[ПОЛЕ_ФОНОВ] || null, обои = мета[ПОЛЕ_ОБОЕВ] || null;
  if (!force && фоны === прошлыеФоны && обои === прошлыеОбои && прошлаяВерсия === версияФонов) return;
  прошлыеФоны = фоны; прошлыеОбои = обои; прошлаяВерсия = версияФонов;
  let стиль = document.getElementById('hud-chat-bg');
  if (!стиль) { стиль = document.createElement('style'); стиль.id = 'hud-chat-bg'; document.head.appendChild(стиль); }
  // Тот же текст — не трогаем: в нём снимки обоев, и перезапись заставила бы
  // браузер заново разбирать мегабайты стиля.
  const текст = Object.entries(фоны || {}).map(([к, з]) => правилоФона(к, з)).join('')
    + Object.entries(обои || {}).map(([к, з]) => правилоОбоев(к, з)).join('');
  if (стиль.textContent !== текст) стиль.textContent = текст;
}
// Свои виды телефонов — отдельным маленьким стилем: общий вид меняется на
// каждый шаг ползунка Кастомизации, а стиль фонов несёт снимки обоев.
let прошлыйТекстВидов = '';
function обновитьВиды(force = false) {
  if (typeof document === 'undefined' || !document.head || typeof document.head.appendChild !== 'function') return;
  const виды = (метаЧата() || {})[ПОЛЕ_ВИДА];
  const текст = виды && typeof виды === 'object' ? Object.entries(виды).map(([к, з]) => правилоВида(к, з)).join('') : '';
  if (!force && текст === прошлыйТекстВидов) return;
  прошлыйТекстВидов = текст;
  let стиль = document.getElementById('hud-phone-look');
  if (!стиль) { if (!текст) return; стиль = document.createElement('style'); стиль.id = 'hud-phone-look'; document.head.appendChild(стиль); }
  if (стиль.textContent !== текст) стиль.textContent = текст;
}
/**
 * Общий вид телефона поменялся (index.js, applyThemeColors): метки на
 * телефонах и свои виды — в них «Как HUD» и не заданное наследуют общее.
 */
export function обновитьВидыТелефонов(root) { отметитьТелефоны(root); обновитьВиды(); }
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
// --- Свой дизайн банковской карты (render/bank.js) ------------------------------
// Лежит у обоев владельца (card): картинка, кадр (x, y — положение в %) и
// затемнение d (%). Логотип, чип, номер и имя банк рисует поверх.
const числоКадра = (v, иначе) => числоИли(v, 0, 100, иначе);
/** { есть, x, y, d } — для разметки карты и панели «Дизайн карты». */
export function дизайнКарты(ключ) {
  const з = КЛЮЧ.test(String(ключ)) ? обоиВладельца(ключ).card : null;
  const есть = !!(з && typeof з === 'object' && снимокИли(з.img));
  return { есть, x: есть ? числоКадра(з.x, 50) : 50, y: есть ? числоКадра(з.y, 50) : 50, d: есть ? числоИли(з.d, 0, 70, 20) : 20 };
}
/**
 * Записать дизайн карты: { img?, x?, y?, d? } поверх прежнего; null — «как было».
 * Новая картинка встаёт по центру, затемнение остаётся.
 */
export function записатьКарту(ключ, запись) {
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!мета || !КЛЮЧ.test(String(ключ))) return false;
  if (!мета[ПОЛЕ_ОБОЕВ] || typeof мета[ПОЛЕ_ОБОЕВ] !== 'object') мета[ПОЛЕ_ОБОЕВ] = {};
  const все = мета[ПОЛЕ_ОБОЕВ];
  if (!все[ключ] || typeof все[ключ] !== 'object') все[ключ] = {};
  const было = все[ключ].card && typeof все[ключ].card === 'object' ? все[ключ].card : {};
  if (запись === null) delete все[ключ].card;
  else {
    const img = запись.img !== undefined ? снимокИли(запись.img) : снимокИли(было.img);
    if (!img) return false;
    const новая = запись.img !== undefined && запись.img !== было.img;
    все[ключ].card = {
      img,
      x: новая ? 50 : числоКадра(запись.x !== undefined ? запись.x : было.x, 50),
      y: новая ? 50 : числоКадра(запись.y !== undefined ? запись.y : было.y, 50),
      d: числоИли(запись.d !== undefined ? запись.d : было.d, 0, 70, 20),
    };
  }
  if (!Object.keys(все[ключ]).length) delete все[ключ];
  сохранитьМету(ctx);
  return true;
}
/** Выбрать картинку для карты: файл → сжатый снимок → запись. готово(есть). */
export function картинкаКарты(ключ, готово = () => {}) {
  if (!КЛЮЧ.test(String(ключ))) return;
  const поле = document.createElement('input');
  поле.type = 'file'; поле.accept = 'image/*';
  поле.onchange = () => {
    const ф = поле.files && поле.files[0];
    // Карта на телефоне не шире 320 px: 720 px хватает и плотному экрану.
    if (ф) сжатьСнимок(ф, 720).then(img => готово(записатьКарту(ключ, { img }))).catch(() => готово(false));
  };
  поле.click();
}
// Стиль карты владельца: картинка и кадр — переменными, вид задаёт css/bank.css.
const правилоКарты = (корпус, запись) => {
  const img = запись && typeof запись === 'object' && снимокИли(запись.img);
  if (!img) return '';
  return `${корпус} .hud-bank-card{--art:url("${img}");--art-x:${числоКадра(запись.x, 50)}%;--art-y:${числоКадра(запись.y, 50)}%;--art-d:${числоИли(запись.d, 0, 70, 20) / 100};}`;
};

// Файлом кладём крупнее карточки: картинку открывают во весь экран (photo-view.js).
const КРАЙ_ФАЙЛА = 1280;
// Прежние картинки плитки (photo-album.js): у каждого телефона свои.
const запасПлитки = (ключ, к) => `g-${ключ}-${к}`;
/** Своё фото для снимка «Галереи»: выбрать файл, сжать, положить к обоям владельца (gl). */
async function фотоГалереи(ключ, к, убрать = false, генерация = null, владелец = '') {
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!мета || !КЛЮЧ.test(String(ключ)) || !КЛЮЧ.test(String(к))) return;
  const записать = (img, запас = true) => {
    if (метаЧата() !== мета) return;
    if (!мета[ПОЛЕ_ОБОЕВ] || typeof мета[ПОЛЕ_ОБОЕВ] !== 'object') мета[ПОЛЕ_ОБОЕВ] = {};
    const все = мета[ПОЛЕ_ОБОЕВ];
    if (!все[ключ] || typeof все[ключ] !== 'object') все[ключ] = {};
    const свои = все[ключ];
    if (!свои.gl || typeof свои.gl !== 'object') свои.gl = {};
    const сейчас = файлИзАдреса(свои.gl[к]);
    if (img && запас && сейчас) запомнитьПрежнюю(мета, запасПлитки(ключ, к), сейчас);
    if (img) { delete свои.gl[к]; свои.gl[к] = img; } else delete свои.gl[к];
    if (!Object.keys(свои.gl).length) delete свои.gl;
    if (!Object.keys(свои).length) delete все[ключ];
    // Модель помнит не все снимки вечно: сгенерированный остаётся и без её записи (photo-album.js).
    const файл = генерация ? файлИзАдреса(img) : '';
    if (файл) промптКартинки(мета, адресПлитки(ключ, к), файл);
    else if (!запас) вернутьПромпт(мета, адресПлитки(ключ, к), файлИзАдреса(img));
    if (файл) положитьВАльбом(мета, { владелец, id: 'g-' + к, файл, ...генерация.запись });
    // Вернули прежнюю картинку: снимок в альбоме тот же, меняется только файл.
    else if (!запас) заменитьВАльбоме(мета, 'g-' + к, файлИзАдреса(img));
    else убратьИзАльбома(мета, владелец, 'g-' + к);
    сохранитьМету(ctx);
  };
  if (убрать === 'прежняя') {
    const id = запасПлитки(ключ, к), файл = вернутьПрежнюю(мета, id, файлИзАдреса(мета[ПОЛЕ_ОБОЕВ]?.[ключ]?.gl?.[к]));
    return файл ? записать('/user/files/' + файл, false) : undefined;
  }
  if (убрать) {
    // Нарисованный снимок оплачен, а свой придётся искать заново: спрашиваем.
    if (!await уверены({ текст: 'Картинка пропадёт с этого снимка в галерее. Сам снимок и его описание останутся.', кнопка: 'Убрать' })) return;
    return записать('');
  }
  if (генерация) {
    const { пункт, автор, описание, повтор } = генерация;
    // Карточку могли перерисовать, пока шла генерация: снимок всё равно
    // записываем (записать() сверяет чат), новая карточка покажет его сама.
    // Сгенерированное фото — файлом в user/files, в чате только путь. Не
    // сохранился файл — кладём, как раньше, уменьшенный снимок: он уже оплачен.
    return создатьФотоВФорме(пункт, { автор, описание, повтор, игрок: этоИгрок(автор, ctx.name1), сообщение: false }, async файл => {
      const img = await сжатьСнимок(файл, КРАЙ_ФАЙЛА);
      if (!снимокИли(img) || метаЧата() !== мета) return;
      let путь = '';
      try { путь = файлГалереи(await сохранитьФотоФайлом(img)); } catch (_) { путь = ''; }
      записать(путь || await сжатьСнимок(файл, 480));
    });
  }
  const поле = document.createElement('input');
  поле.type = 'file'; поле.accept = 'image/*';
  поле.onchange = () => {
    const ф = поле.files && поле.files[0];
    // Файлом, как и нарисованные: в чате остаётся короткий путь, и старые снимки не надо выбрасывать.
    // Файл не сохранился — снимок ложится в сам чат, поэтому маленьким: 480 px хватает карточке.
    if (ф) сжатьСнимок(ф, КРАЙ_ФАЙЛА).then(async img => {
      let путь = '';
      try { путь = файлГалереи(await сохранитьФотоФайлом(img)); } catch (_) { путь = ''; }
      if (путь) return записать(путь);
      const малая = await сжатьСнимок(ф, 480);
      if (снимокИли(малая)) записать(малая);
    }).catch(e => связьФото.тост?.('error', 'Фото', e.message));
  };
  поле.click();
}
/** «Убрать из галереи»: снимок уходит из телефона, в переписке остаётся. */
async function убратьСнимок(кнопка) {
  const пункт = кнопка.closest('.hud-pgl-item'), корпус = кнопка.closest('.hud-phone-emulator[data-wall-k]');
  const ctx = контекст(), мета = метаЧата(ctx);
  if (!пункт || !корпус || !мета) return;
  // Обещаем вернуть, только если в этом же телефоне снимок стоит с кнопкой «⋯»:
  // у отправленного файлом её нет, а сообщение могли удалить.
  const ид = String(пункт.dataset.pglId || ''), вернуть = document.documentElement.classList.contains('hud-phone-image-gen')
    && [...корпус.querySelectorAll('.hud-message-photo-action')].some(ф => ф.dataset.shotKey === ид);
  if (!await уверены({ что: пункт.querySelector('summary')?.title || '', текст: 'Снимок уйдёт из галереи этого телефона.', кнопка: 'Убрать',
    ...(вернуть ? { итог: 'В переписке он останется. Вернуть — «⋯» на снимке → «В галерею».', спокойно: true } : {}) })) return;
  if (метаЧата() !== мета || !убратьИзАльбома(мета, корпус.dataset.phoneOwner || '', пункт.dataset.pglId)) return;
  сохранитьМету(ctx);
  обновитьГалереи();
}
function кликПоГалерее(e) {
  // Картинка раскрытой плитки — во весь экран. С клавиатуры и стрелкой в углу плитка сворачивается.
  const кадр = e.target.closest('.hud-pgl-item[open] > summary > .hud-pgl-ph');
  if (кадр) {
    const п = кадр.closest('.hud-pgl-item'), т = п.closest('.hud-phone-emulator[data-wall-k]');
    const адрес = п.dataset.pglFile ? кадр.classList.contains('has-img') && '/user/files/' + п.dataset.pglFile : т && обоиВладельца(т.dataset.wallK).gl?.[п.dataset.pglK];
    if (адрес && открытьСнимок(адрес, п.querySelector('summary').title)) { e.preventDefault(); return true; }
  }
  const лишний = e.target.closest('.hud-pgl-item [data-pgl-del]');
  if (лишний) { e.preventDefault(); void убратьСнимок(лишний); return true; }
  const сохранить = e.target.closest('.hud-pgl-item [data-pgl-save]');
  if (сохранить) {
    e.preventDefault();
    const п = сохранить.closest('.hud-pgl-item'), т = п.closest('.hud-phone-emulator[data-wall-k]');
    скачатьСнимок(п.dataset.pglFile ? '/user/files/' + п.dataset.pglFile : т && обоиВладельца(т.dataset.wallK).gl?.[п.dataset.pglK], п.querySelector('summary')?.title);
    return true;
  }
  const кнопка = e.target.closest('.hud-pgl-item [data-pgl-photo], .hud-pgl-item [data-pgl-prev], .hud-pgl-item [data-pgl-clear], .hud-pgl-item [data-pgl-again], .hud-pgl-item [data-phone-generate]');
  if (!кнопка) return false;
  e.preventDefault();
  const пункт = кнопка.closest('.hud-pgl-item'), корпус = кнопка.closest('.hud-phone-emulator[data-wall-k]');
  if (!пункт || !корпус) return true;
  const пуск = пункт.querySelector('[data-phone-generate]'), повтор = кнопка.hasAttribute('data-pgl-again');
  if (пуск?.disabled) return true;
  const генерация = пуск && (кнопка === пуск || повтор) ? {
    пункт, повтор, автор: корпус.dataset.phoneOwner || '', описание: пуск.dataset.phoneGenerate,
    запись: { подпись: пункт.querySelector('summary')?.title || '', описание: пункт.querySelector('.hud-pgl-info > p')?.textContent || '', время: пункт.dataset.pglTime || '' },
  } : null;
  void фотоГалереи(корпус.dataset.wallK, пункт.dataset.pglK, кнопка.hasAttribute('data-pgl-prev') ? 'прежняя' : кнопка.hasAttribute('data-pgl-clear'), генерация, корпус.dataset.phoneOwner || '');
  return true;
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
  const итог = т(ГДЕ_ОБОИ.some(([г]) => свои[г]) ? 'Свои обои' : 'Как в теме');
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
    чтение.onerror = () => сбой(new Error(т('Файл картинки не прочитался. Попробуйте другой.')));
    чтение.onload = () => {
      const img = new Image();
      img.onerror = () => сбой(new Error(т('Это не картинка или файл повреждён. Попробуйте другой.')));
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
    const { добавитьПодсказку } = await import('../turn-notes.js?v=23.91.28-species.1');
    // Плашка игрока — на его языке, модели — по-английски (как весь промпт).
    const дляМодели = `New wallpaper in the chat${чат ? ` «${чат}»` : ''} — ${(ИМЕНА_ФОНОВ[что] || ИМЕНА_ФОНОВ.night)[1]}`;
    if (добавитьПодсказку('wallpaper', английский() ? дляМодели : `Новые обои в чате${чат ? ` «${чат}»` : ''} — ${имяФона(что)}`, '', после, дляМодели)) document.dispatchEvent(new CustomEvent('hud:hints'));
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
  if (кликПоГалерее(e)) return true;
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
  document.addEventListener('input', правкаПоляСвоегоВида, true);
  document.addEventListener('change', правкаПоляСвоегоВида, true);
}
