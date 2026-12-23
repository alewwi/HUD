// hud-manager/theme-file.js
//
// Тема файлом (Кастомизация → «⭳ Файл темы» и «⭱ Из файла»): весь вид HUD
// целиком — цвета, шрифты, украшения, рисунки, виды блоков, вкладки, телефон.
// Не едут: свои картинки и их кадр, «Мой облик», эпоха и всё, что меняет
// запрос к модели, — это не вид, а история того, кто ставит тему.
// Здесь же — «⟲ Виды блоков»: заводские виды, без цветов и украшений.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings, defaultSettings, настройка, темаВида, палитраВида, КЛЮЧИ_АВТО, КЛЮЧИ_МЕСТ } from './settings.js?v=23.91.12-species.1';
import { КЛЮЧИ_ВИДА, THEME_KEYS, КАДР_СВОИХ_КАРТИНОК, HUD_THEME_IDS, палитрыТемы } from './themes.js?v=23.91.12-species.1';
import { ВИДЫ_БЛОКОВ, видБлока } from './render/views.js?v=23.91.12-species.1';
import { ВКЛАДКИ } from './tabs-order.js?v=23.91.12-species.1';
import { виджетыНастроек } from './render/phone-widget-list.js?v=23.91.12-species.1';
import { ОБЛИЧЬЯ } from './era.js?v=23.91.12-species.1';

const видПоКлючу = (к) => ВИДЫ_БЛОКОВ.find(б => б.ключ === к);

// Что ещё меняет вид блока и стоит рядом с ним в «Блоках».
const У_ВИДОВ = ['underwearView', 'cycleView', 'silhouetteLook', 'silhouetteStyle', 'silhouetteOutlines', 'bodyDiaryHand'];
const ОБЛИЧЬЕ_ЭПОХИ = ['eraModern', 'eraMagic'];
// Украшения и рисунки — половина вида темы, хотя это не цвета.
const АВТО = [...КЛЮЧИ_АВТО, 'bgDragon'];
const УКРАШЕНИЯ = [...АВТО, ...Object.values(КЛЮЧИ_МЕСТ), 'headerOrnament', 'avatarDeco', 'avatarShape', 'noImages', 'pillColors', 'pillIcons', 'pillStyle', 'cornerShape',
  'iconStyle', 'iconSet', 'blurOwn', 'glassType', 'petPortrait', 'lightFollowsTime', 'autoAccentText', 'sceneCredits', 'moonPhase', 'subtextVeil', 'diaryVeil', 'diaryMoodHand', 'underwearVeil'];
// Полоса, подписи, размеры. Поведение окна (tokenBudget, containerQueries, startingStyle,
// themeSwitchFade) — не вид: из файла не берём и в файл не кладём (как НЕ_В_СНИМОК в chat-looks.js).
const КАРТОЧКА = ['showHints', 'summaryCards', 'memoryMaxHeight', 'tabMaxHeight', 'assistantColors', 'assistantTextSize', 'musicStyle'];
const ВКЛАДОК = ['tabOrder', 'tabPinned', 'tabHidden'];
const ТЕЛЕФОН = ['phoneIconRadius', 'phoneFrameColor', 'phoneScreenGlow', 'msgInBg', 'msgInAlpha', 'msgOutStart', 'msgOutEnd', 'msgOutAlpha',
  'phoneBubbleStyle', 'phoneLockScale', 'phoneLockWeight', 'phoneLockColor', 'phoneLockDate', 'phoneHomeOrder', 'phoneDock', 'phoneWidgets', 'phoneHeight', 'phoneHeightNarrow',
  'phoneChatAvatars', 'phoneChatAvatarsGroup', 'phoneChatAvatarsPrivate', 'phoneChatAvatarsIntercepts'];

/** Всё, что едет в файле темы. */
export const КЛЮЧИ_ФАЙЛА = [...new Set([...КЛЮЧИ_ВИДА, ...УКРАШЕНИЯ, ...ВИДЫ_БЛОКОВ.map(б => б.ключ), ...У_ВИДОВ, ...ОБЛИЧЬЕ_ЭПОХИ, ...КАРТОЧКА, ...ВКЛАДОК, ...ТЕЛЕФОН])]
  .filter(к => !КАДР_СВОИХ_КАРТИНОК.includes(к));

// Общее для всех чатов, даже когда оформление у каждого своё: подсказки, высоты,
// раскладка телефона. Тема из файла ставит их только в свой чат (chat-looks.js).
export const ОБЩИЕ_КЛЮЧИ = ['underwearVeil', ...КАРТОЧКА, ...ТЕЛЕФОН].filter(к => !КЛЮЧИ_ВИДА.includes(к));

const копия = (v) => (v && typeof v === 'object' ? structuredClone(v) : v);

// --- Свой вид под темой из файла ---------------------------------------------------
// Тема из файла меняет весь вид: уходя с неё, возвращаем свой, каким он был до
// файла, — иначе лепестки, рамки и виды блоков чужой темы остались бы в
// «Киберпанке». Что с тех пор поменяли руками, остаётся. Цвета не сюда: их
// всё равно задаёт следующая тема.
// settings.themeBefore: { ключ: [что поставила тема, что стояло до неё] };
// второго нет — ключа до темы не было вовсе.
const равны = (a, b) => ((a && typeof a === 'object') || (b && typeof b === 'object') ? JSON.stringify(a ?? null) === JSON.stringify(b ?? null) : String(a) === String(b));
export const значенияРавны = равны;
/** Вид до темы из файла; minimalBackup — запас «Минимализма», он тоже от прежнего вида. */
export function видДоТемы(ключи) {
  return Object.fromEntries([...ключи, 'minimalBackup'].filter(к => !THEME_KEYS.includes(к)).map(к => [к, копия(settings[к])]));
}
/** Тема встала или «Своя» пересохранена: что поставлено сейчас и что было до. */
export function записатьВидДоТемы(ключи, прежде) {
  const з = settings.themeBefore && typeof settings.themeBefore === 'object' ? settings.themeBefore : {};
  for (const к of [...ключи, 'minimalBackup']) {
    if (THEME_KEYS.includes(к)) continue;
    const стало = копия(settings[к]) ?? null;
    if (Array.isArray(з[к])) з[к][0] = стало;
    else if (к in прежде && (ОБЩИЕ_КЛЮЧИ.includes(к) || !равны(settings[к], прежде[к]))) з[к] = прежде[к] === undefined ? [стало] : [стало, копия(прежде[к])];
  }
  settings.themeBefore = Object.keys(з).length ? з : null;
}
/** Уходим с темы из файла. общее(к) — значение ключа, общего для всех чатов (chat-looks.js). */
export function вернутьВидДоТемы(общее = () => undefined) {
  const з = settings.themePreset === 'custom' && settings.themeBefore && typeof settings.themeBefore === 'object' ? settings.themeBefore : {};
  for (const [к, запись] of Object.entries(з)) {
    if (!Array.isArray(запись) || (к !== 'minimalBackup' && !КЛЮЧИ_ФАЙЛА.includes(к))) continue;
    const уВсех = ОБЩИЕ_КЛЮЧИ.includes(к) ? общее(к) : undefined;
    if (уВсех === undefined && к !== 'minimalBackup' && !равны(settings[к], запись[0])) continue;
    const v = уВсех !== undefined ? уВсех : запись.length > 1 ? запись[1] : defaultSettings[к];
    if (v === undefined) delete settings[к]; else settings[к] = копия(v);
  }
  settings.themeBefore = null;
}

/** Заводские виды блоков: где своего заводского нет — первый в списке («как было»). */
export function видыПоУмолчанию() {
  return Object.fromEntries([
    // Карта тела без «тепловой карты» — список (как у views.js при enableHeatMap === false).
    ...ВИДЫ_БЛОКОВ.map(б => [б.ключ, б.ключ === 'bodyMapView' && settings.enableHeatMap === false && Object.hasOwn(б.виды, 'list') ? 'list' : defaultSettings[б.ключ] ?? Object.keys(б.виды)[0]]),
    ...[...У_ВИДОВ, ...ОБЛИЧЬЕ_ЭПОХИ].filter(к => defaultSettings[к] !== undefined).map(к => [к, копия(defaultSettings[к])]),
  ]);
}

// «138» у числового поля — это 138: так его оставляет ползунок.
const числом = (ключ, v) => (typeof defaultSettings[ключ] === 'number' && typeof v === 'string' && /^-?[0-9]{1,5}([.][0-9]+)?$/.test(v) ? Number(v) : v);

function значениеВФайл(ключ) {
  const блок = видПоКлючу(ключ);
  // Вид, который не выбирали, — заводской: у получателя может стоять другой.
  if (блок) return блок.виды[settings[ключ]] ? settings[ключ] : видБлока(ключ);
  // «Авто (по теме)» раскрываем: у получателя встанет ровно то, что видно.
  if (АВТО.includes(ключ)) return settings[ключ] === undefined ? undefined : настройка(ключ);
  return копия(числом(ключ, settings[ключ] ?? defaultSettings[ключ]));
}

const палитраОсновы = (base, pal) => (base && typeof pal === 'string' && палитрыТемы(base).some(п => п.id === pal) ? pal : '');
/** Готовая тема, чей облик на карточке: { base, pal }. */
export function основаВида() {
  const base = HUD_THEME_IDS.includes(темаВида()) ? темаВида() : '';
  return { base, pal: палитраОсновы(base, палитраВида()) };
}
/** Снимок всего вида: { base, pal, vars }. */
export function снимокТемы() {
  const vars = {};
  for (const к of КЛЮЧИ_ФАЙЛА) { const v = значениеВФайл(к); if (v !== undefined) vars[к] = v; }
  return { ...основаВида(), vars };
}

// Тема как файл: снимок текущих значений и разбор чужого файла. Формат
// простой и читаемый — его можно править руками и переслать кому угодно.
export function themeSnapshot(label) {
  const { base, pal, vars } = снимокТемы();
  return {
    format: 'tavernos-theme', version: 2,
    label: String(label || 'Своя тема'),
    icon: (settings.customThemeFile && settings.customThemeFile.icon) || (settings.customTheme && settings.customTheme.icon) || '★',
    ...(base ? { base } : {}),
    ...(pal ? { palette: pal } : {}),
    vars,
  };
}

// Разбор входящего файла. Чужому файлу не доверяем: берём только знакомые
// ключи и только значения их типа. Файлы тем пересылают друг другу, а значения
// потом встают в разметку «Кастомизации» и в CSS: строка вида
// «"><img onerror=…>» в цвете исполнила бы скрипт. Цвет — только #hex (или
// пусто, где пусто значит «цвет темы»), шрифт — без скобок, точек с запятой и
// угловых скобок, перечисление — короткое слово, список — знакомые id.
const ЦВЕТ = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const ШРИФТ = /^[\p{L}\p{N}\s'",.-]{1,80}$/u;
const СЛОВО = /^[a-z0-9-]{1,24}$/i;
const УКРАШЕНИЕ = /^[a-z0-9:-]{0,40}$/i;
const ПЛИТКА = /^[a-z0-9:_-]{1,60}$/i;
const ДОПУСТИМО_ПУСТО = new Set([...УКРАШЕНИЯ, 'phoneLockWeight']);
// «constructor», «toString» есть у любого объекта: таблицы видов и рисунков
// отдали бы по такому слову функцию, и HUD не собрался бы.
const служебное = (v) => typeof v === 'string' && v.split(':').some(x => x in Object.prototype);
// Пределы чисел — как у ползунков Кастомизации (customize.js, render/phone-settings.js) и полей
// настроек (settings-ui.js). [мин, макс, 0 можно — «без предела» у высот]. Сверяет tests/theme-file.mjs.
const ДО_100 = [0, 100], ДО_30 = [0, 30];
export const ПРЕДЕЛЫ_ЧИСЕЛ = {
  glowAlpha: [0, 150], glowSize: [0, 250], sceneDarkness: [0, 150],
  cardBgAlpha: ДО_100, infoBlockBgAlpha: ДО_100, memoryBgAlpha: ДО_100, memoryGlowAlpha: ДО_100, topBarAlpha: ДО_100, tabsAlpha: ДО_100, phoneBgAlpha: ДО_100,
  phoneScreenGlow: ДО_100, msgInAlpha: ДО_100, msgOutAlpha: ДО_100, weatherBgAlpha: ДО_100, sceneOverlayAlpha: ДО_100, dramaBgAlpha: ДО_100, interceptBgAlpha: ДО_100, nsfwBgAlpha: ДО_100,
  memoryBlur: ДО_30, weatherBlur: ДО_30, backdropBlur: ДО_30, phoneBlur: ДО_30,
  phoneBubbleRadius: [2, 24], phoneIconRadius: [6, 26], phoneFontSize: [10, 20], phoneNotifAlpha: [40, 100], phoneNotifMax: [1, 5], phoneLockScale: [60, 140],
  fontSizeClock: [20, 60], fontSizeMain: [10, 22], fontSizeHeaders: [10, 20], fontSizeDiary: [12, 30],
  memoryMaxHeight: [200, 1500, true], tabMaxHeight: [200, 1500, true], phoneHeight: [360, 1200, true], phoneHeightNarrow: [360, 1200, true],
};
const список = (v, годится) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && !служебное(x) && годится(x)))].slice(0, 200) : undefined);

function значениеИзФайла(ключ, сырое) {
  if (сырое === undefined) return undefined;
  const исх = defaultSettings[ключ], v = числом(ключ, сырое);
  if (служебное(v)) return undefined;
  if (ключ === 'blurOwn') return v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(['card', 'scene', 'memory', 'phone'].filter(к => v[к] === true).map(к => [к, true])) : undefined;
  const блок = видПоКлючу(ключ);
  if (блок) return typeof v === 'string' && Object.hasOwn(блок.виды, v) ? v : undefined;
  if (ВКЛАДОК.includes(ключ)) return список(v, x => ВКЛАДКИ.some(в => в.id === x));
  if (['sceneHidden', 'phoneHomeOrder', 'phoneDock'].includes(ключ)) return список(v, x => ПЛИТКА.test(x));
  if (ключ === 'phoneWidgets') return v === null ? null : Array.isArray(v) ? виджетыНастроек(v) : undefined;
  if (ОБЛИЧЬЕ_ЭПОХИ.includes(ключ)) return v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(ОБЛИЧЬЯ.filter(о => v[о.ключ] === true).map(о => [о.ключ, true])) : undefined;
  // Скругление: пусто — как у темы, иначе число (ползунок пишет его строкой).
  if (ключ === 'cardRadius') return v === '' ? '' : (typeof v === 'number' || /^[0-9]{1,2}$/.test(String(v))) && Number(v) >= 0 && Number(v) <= 40 ? Number(v) : undefined;
  if (typeof исх === 'number') {
    if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
    // Число — в те же пределы, что у ползунка или поля настроек: 900 у прозрачности не пройдёт.
    const п = ПРЕДЕЛЫ_ЧИСЕЛ[ключ];
    if (!п) return Math.abs(v) <= 10000 ? v : undefined;
    const [мин, макс, нольМожно] = п;
    return нольМожно && v <= 0 ? 0 : Math.max(мин, Math.min(макс, нольМожно ? Math.round(v) : v));
  }
  if (typeof исх === 'boolean') return typeof v === 'boolean' ? v : v === 'true' ? true : v === 'false' ? false : undefined;
  if (typeof v !== 'string') return undefined;
  if (/^font|Font$/.test(ключ)) return ШРИФТ.test(v) ? v : undefined;
  if (ЦВЕТ.test(String(исх)) || /Color$|Accent$|Bg$|BgStart$|BgEnd$|^msgOut(Start|End)$/.test(ключ)) return v === '' || ЦВЕТ.test(v) ? v : undefined;
  return (ДОПУСТИМО_ПУСТО.has(ключ) ? УКРАШЕНИЕ : СЛОВО).test(v) ? v : undefined;
}

export function parseThemeFile(text) {
  let данные;
  try { данные = JSON.parse(String(text || '').replace(/^﻿/, '')); } catch (_) { return null; }
  if (!данные || typeof данные !== 'object') return null;
  const источник = данные.vars && typeof данные.vars === 'object' ? данные.vars : данные;
  const vars = {};
  for (const к of КЛЮЧИ_ФАЙЛА) {
    if (!Object.hasOwn(источник, к)) continue;
    const v = значениеИзФайла(к, источник[к]);
    if (v !== undefined) vars[к] = v;
  }
  if (!Object.keys(vars).length) return null;
  const base = HUD_THEME_IDS.includes(данные.base) ? данные.base : '';
  return {
    label: typeof данные.label === 'string' ? данные.label.slice(0, 40) : 'Тема из файла',
    icon: (() => { const з = typeof данные.icon === 'string' ? данные.icon.replace(/[<>&"'`]/g, '').trim() : ''; return з ? з.slice(0, 4) : '★'; })(),
    base, pal: палитраОсновы(base, данные.palette),
    vars,
  };
}
