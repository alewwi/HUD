// hud-manager/assistant-settings.js
//
// Ассистент и настройки: что в HUD вообще настраивается, какая настройка подходит
// к вопросу, как её поменять и вернуть обратно.
//
// Список не пишется руками: он читается с самой панели настроек и с окна
// «Кастомизация», поэтому новая настройка становится известна ассистенту сразу.
// Меняется она тем же полем, что и руками: срабатывают все его обработчики.
//
// Опасное только показывается, без «поменять»: подключения, удаление, сброс,
// разгрузка чата, тексты инструкций, файлы и сам ассистент — даже если модель
// попросит.

import { settings } from './settings.js?v=23.91.38-omega.1';
import { ключевые, словаТекста, естьКлюч, сколькоНадо, проЧеловека } from './assistant-trace.js?v=23.91.38-omega.1';
import { вСписок, записатьВЖурнал } from './assistant-log.js?v=23.91.38-omega.1';
import { повод } from './settings-friendly.js?v=23.91.38-omega.1';
import { собратьДеревья } from './settings-deep.js?v=23.91.38-omega.1';
import { т } from './i18n.js?v=23.91.38-omega.1';

let с = null;
/** связь: видЧата(ключи), применитьВид(), обновитьПанель(), сохранить(), разметкаВида() → Promise<html>, мета(), сохранитьПамять(). */
export function подключить(связь) { с = связь; }

const ТОЛЬКО_ПОКАЗАТЬ = /profile|^hud-ask-|^hud-enable-assistant$|^hud-assistant-|^hud-language$|offload|strip|clean|clear|reset|import|export|backup|-file|lang-file|lorebooks|^hud-music-(?:prompt$|persona|card|search|free|enable)|^hud-cast-extra$|^hud-ava-|^hud-summary-cut$|^summary:|^chat:userChat(?:Images|Persona)/;
const панель = () => document.getElementById('hud-settings-wrapper');
const чисто = (s) => String(s || '').replace(/\s+/g, ' ').trim();
// Подпись без самих полей и того, что к ней дописали подсказки панели.
const ЛИШНЕЕ = 'select, input, textarea, button, small, .hud-set-hint, .hud-set-line, .hud-set-q, .hud-set-warn, [class*="fact"], [class*="why"], [class*="price"], [class*="dots"], [hidden]';
function подпись(узел) {
  if (!узел) return '';
  const к = узел.cloneNode(true);
  // Слово из словарика — кнопка, но часть названия: «🔗 Подключение», а не «🔗».
  к.querySelectorAll('.hud-term').forEach(у => у.replaceWith(у.textContent));
  к.querySelectorAll(ЛИШНЕЕ).forEach(у => у.remove());
  return чисто(к.textContent).replace(/\s*\([^()]*\s\)/g, '').replace(/\s*[:：]\s*(?:шт|с|сек)?[^\p{L}\p{N}]*$/u, '');
}
function раздел(узел, граница) {
  const имена = [];
  for (let д = узел.closest('details'); д && д !== граница; д = д.parentElement?.closest('details')) {
    const шапка = д.querySelector(':scope > summary');
    const текст = шапка ? чисто([...шапка.childNodes].filter(n => n.nodeType === 3 || !/why|count|badge/.test(n.className || '')).map(n => n.textContent).join(' ')) : '';
    if (текст) имена.unshift(текст);
  }
  return имена;
}
const значение = (поле) => (поле.type === 'checkbox' ? (поле.checked ? 'on' : 'off') : String(поле.value));
const варианты = (поле) => [...поле.options].map(o => [o.value, чисто(o.textContent)]);
const ГАЛКА = () => [['on', т('включено')], ['off', т('выключено')]];

/* --- Что настраивается ---------------------------------------------------------- */

// Поля без своего id узнаются по метке: [метка, приставка имени].
const ПО_МЕТКЕ = [['data-phone-app-key', 'app'], ['data-phone-ava-key', 'app'], ['data-uc-set', 'chat'], ['data-cue-rate', 'cue'], ['data-deep', 'field'], ['data-per-turn', 'num'], ['data-squeeze', 'short'], ['data-sum', 'summary'], ['data-hud-story-field', 'story']];
// Спрятанное — не той эпохи или выключенного раздела: игроку не показать и не
// поменять, но знать о нём надо. Когда оно появится — словами для модели.
function когдаВидно(короб) {
  if (короб.matches('.hud-era-block')) return короб.dataset.era === 'medieval' ? 'shown only when the era is medieval' : 'shown only when the era is modern';
  if (короб.matches('.hud-era-magic, .hud-era-powers')) return 'shown only when the world has magic';
  if (/omega/.test(короб.id)) return 'shown only when the omegaverse is on';
  return 'hidden now: shown after the setting it belongs to is switched on';
}
// У повторяющихся полей нет id. Даём им локальный адрес, не передавая
// ассистенту значения полей, названия файлов или пользовательские промпты.
const названияПолей = {
  'hud-ava-names': 'Аватарки · имя персонажа', 'hud-ava-replace': 'Аватарки · заменить и обрезать фото',
  'hud-ava-del': 'Аватарки · убрать фото', 'hud-tst-set-min': 'Ступени доверия · порог',
  'hud-tst-set-name': 'Ступени доверия · название', 'hud-tst-set-del': 'Ступени доверия · удалить',
  'hud-cst-prompt': 'Свой промпт', 'hud-cst-ed-on': 'Свои показатели · работает в этом чате', 'hud-chatlook-from': 'Скопировать оформление из чата',
  'hud-ask-lorebooks': 'Лорбуки ассистента', 'hud-music-lorebooks': 'Лорбуки для музыки',
  'hud-music-prompt': 'Промпт музыки', 'hud-lorebooks': 'Лорбуки для HUD',
  'hud-qs-profile': 'Профиль подключения HUD', 'hud-easy-read': 'Удобное чтение',
};
let следующийАдрес = 0;
export function изПанели(корень, элементы) {
  const out = [];
  for (const поле of корень.querySelectorAll('input, select, textarea, button')) {
    const [метка, приставка] = ПО_МЕТКЕ.find(([м]) => поле.hasAttribute(м)) || ['', ''];
    // «?», слова словарика и лупа у картинки — не настройки.
    if (поле.matches('#hud-set-search, .hud-set-q, .hud-term, .hud-shot, [type=hidden], [type=file]') || поле.closest('[data-search-results],.hud-set-explanation,.hud-sz')) continue;
    const адрес = поле.id || (метка ? приставка + ':' + поле.getAttribute(метка) : '');
    if (!адрес) поле.dataset.settingAddress ||= String(++следующийАдрес);
    const id = адрес || 'control:' + поле.dataset.settingAddress;
    элементы?.set(id, поле);
    const короб = поле.closest('[hidden]');
    const скрыто = короб ? когдаВидно(короб) : '';
    const дом = поле.closest('label, .hud-set-check') || поле;
    const путь = раздел(поле, корень);
    const ключ = [поле.id, ...поле.classList].find(k => Object.hasOwn(названияПолей, k));
    const описание = чисто(поле.getAttribute('aria-label') || поле.getAttribute('title'));
    const базовое = поле.tagName === 'BUTTON' ? (/[0-9a-zа-яё]/i.test(поле.textContent) ? чисто(поле.textContent) : описание.slice(0, 80) || чисто(поле.textContent)) : дом === поле ? описание.slice(0, 80) : подпись(дом);
    const ряд = поле.closest('.hud-tst-set-row, .hud-ava-row');
    const номер = ряд?.dataset.avaRole === 'char' ? ' · {{char}}' : ряд?.dataset.avaRole === 'user' ? ' · {{user}}' : ряд ? ' №' + (1 + Array.prototype.indexOf.call(ряд.parentElement.children, ряд)) : '';
    const имя = (т(названияПолей[ключ] || '') || базовое || описание || поле.placeholder || путь.at(-1) || id) + номер;
    const нельзя = /^hud-lore(Hidden|Char|User|First)$/.test(id) || скрыто || !адрес || !базовое || приставка === 'story' || поле.closest('.hud-set-top, [data-qs-row], .hud-fix') || ТОЛЬКО_ПОКАЗАТЬ.test(id);
    const тип = нельзя ? 'ссылка'
      : поле.type === 'checkbox' ? 'галка'
      : поле.tagName === 'SELECT' && !поле.multiple ? 'список'
      : поле.type === 'number' || поле.type === 'range' ? 'число' : 'ссылка';
    out.push({
      id, где: 'панель', тип, подпись: имя, раздел: путь, пояснение: чисто(дом.getAttribute('title') || поле.getAttribute('title')),
      селектор: поле.id ? '#' + CSS.escape(поле.id) : !метка ? '[data-setting-address="' + поле.dataset.settingAddress + '"]' : `[${метка}="${CSS.escape(поле.getAttribute(метка))}"]`,
      ...(скрыто ? { скрыто } : {}),
      ...(метка === 'data-squeeze' || метка === 'data-sum' ? { мелочь: true } : {}),
      варианты: тип === 'галка' ? ГАЛКА() : тип === 'список' ? варианты(поле) : [],
      ...(тип === 'число' ? { мин: число(поле.min), макс: число(поле.max) } : {}),
      сейчас: тип === 'ссылка' ? '' : значение(поле),
    });
  }
  return out;
}
const число = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

// Окно «Кастомизация» собирается при открытии — читаем его разметку, не открывая.
export function изКастомизации(html) {
  const лист = document.createElement('template');
  лист.innerHTML = html;
  const корень = лист.content;
  const out = [], были = new Set();
  const темы = [...корень.querySelectorAll('.hud-theme-preset[data-theme-preset]')].map(к => [к.dataset.themePreset, чисто([...к.childNodes].map(n => т(чисто(n.textContent))).join(' '))]).filter(([id]) => id);
  if (темы.length) out.push({ id: 'look:themePreset', где: 'вид', ключ: 'themePreset', тип: 'тема', подпись: т('Готовая тема'), раздел: [т('Кастомизация')], пояснение: т('Цвета, шрифты и украшения сразу'), варианты: темы, сейчас: String(settings.themePreset || '') });
  for (const поле of корень.querySelectorAll('[data-key]')) {
    const ключ = поле.dataset.key;
    if (!ключ || были.has(ключ)) continue;
    const ряд = поле.closest('.hud-theme-row, .hud-role, label');
    const имя = т(подпись(ряд?.querySelector('label') || ряд?.querySelector('span') || ряд));
    const тип = !имя || поле.closest('[data-look-own]') ? 'ссылка' : поле.matches('select.hud-theme-select-input') ? 'список' : поле.matches('.hud-theme-range-input') ? 'число' : поле.matches('.hud-theme-color-input') ? 'цвет' : 'ссылка';
    были.add(ключ);
    out.push({
      id: 'look:' + ключ, где: 'вид', ключ, тип, подпись: имя || ключ, раздел: [т('Кастомизация'), ...раздел(поле, null).map(р => т(р))], пояснение: т(чисто(ряд?.getAttribute('title'))),
      варианты: тип === 'список' ? варианты(поле).map(([v, п]) => [v, т(п)]) : [],
      ...(тип === 'число' ? { мин: число(поле.min), макс: число(поле.max) } : {}),
      заводское: поле.value, сейчас: тип === 'ссылка' ? '' : String(settings[ключ] ?? поле.value),
    });
  }
  // Кнопки оформления и отдельные параметры телефона и игрока без data-key.
  // Это только переходы: кнопка перехода не выполняет действие в настройках.
  const прочие = 'button:not([data-theme-preset]),input:not([type=file],[type=search]),select,textarea';
  for (const поле of корень.querySelectorAll(прочие)) {
    if (поле.dataset.key || поле.matches('.hud-custom-search')) continue;
    const attr = ['data-theme-act','data-look','data-auto-key','data-img-key','data-theme-pack','data-ct'].find(k => поле.hasAttribute(k));
    const класс = [...поле.classList].findLast(k => k.startsWith('hud-'));
    const tab = поле.closest('.hud-ct-row')?.dataset.id;
    const селектор = (tab ? '.hud-ct-row[data-id="' + CSS.escape(tab) + '"] ' : '') +
      (класс ? '.' + CSS.escape(класс) : поле.localName) +
      (attr ? '[' + attr + '="' + CSS.escape(поле.getAttribute(attr)) + '"]' : '');
    const индекс = [...корень.querySelectorAll(селектор)].indexOf(поле);
    const ключ = [tab, класс || поле.localName, attr, attr && поле.getAttribute(attr), индекс].filter(Boolean).join('-');
    const ряд = поле.closest('.hud-theme-row, .hud-pset-row, label');
    const имя = [подпись(ряд?.querySelector('label') || ряд), поле.getAttribute('aria-label') || поле.title || подпись(поле)].filter(Boolean).join(' · ');
    out.push({ id: 'look-action:' + ключ, где: 'вид', ключ, тип: 'ссылка', селектор, индекс,
      подпись: т(имя || ключ), раздел: [т('Кастомизация'), ...раздел(поле, null).map(р => т(р))],
      пояснение: т(поле.title || ряд?.title || ''), варианты: поле.tagName === 'SELECT' ? варианты(поле) : [], сейчас: '' });
  }
  return out;
}

/** Все настройки HUD, какие есть сейчас. */
export async function каталог() {
  const корень = панель();
  // Только что собранным галочкам нужна минутка: их ещё переводит слой языка.
  try { if (корень) { собратьДеревья(); await подождать(30); } } catch (e) { console.warn('[TavernOS HUD] ассистент: разделы настроек', e); }
  const out = корень ? изПанели(корень) : [];
  try { out.push(...изКастомизации(await с.разметкаВида())); } catch (e) { console.warn('[TavernOS HUD] ассистент: список Кастомизации', e); }
  return out;
}

/* --- Какая подходит --------------------------------------------------------------- */

const ТОЧНО = /аватарк|\bavatars?\b|(?:меня|менит|смен|помен|загруз|постав|выбра|измен|добав|обрез|где|как).{0,45}(?:аватар|портрет)|настрой|настроек|настрои(?:т|л)|кастомиз|шрифт|вкладк|анимац|токен|оформлен|интерфейс|\bsettings?\b|\btheme|\bfonts?\b/i;
const ПРО_НАСТРОЙКИ = /настрой|настроек|настрои|кастомиз|отключ|включ|убра|убер|скры(?:ть|й|вать)|спряч|спрят|показыва|показать|(?:^|\s)тем[аеуы](?:\s|$)|шрифт|цвет|размер|крупн|мелк|мельче|больше не|чтобы[^.?!]{0,20} не|оформлен|вкладк|блок|кнопк|анимац|не надо|не хочу|надоел|мешает|раздража|слишком|тормоз|дорог|токен|settings?\b|turn (?:it )?o(?:n|ff)|disable|enable|\bhide\b|\bshow\b|theme|font|colou?r|\bsize\b|stop |annoy|too (?:many|much|long|big|small)/i;
/** Вопрос точно о настройках. */
export const точноПроНастройки = (вопрос) => ТОЧНО.test(String(вопрос || ''));
/** Вопрос может быть о том, как устроен HUD: «слишком», «убери», «не хочу» говорят и о сюжете. */
export const проНастройки = (вопрос) => { const s = String(вопрос || ''); return (ПРО_НАСТРОЙКИ.test(s) || ТОЧНО.test(s)) && (!проЧеловека(s) || ТОЧНО.test(s) || /отключ|выключ|включ|убра|убер|скры(?:ть|й)|спряч|спрят|disable|enable|turn (?:it )?o(?:n|ff)|\bhide\b/i.test(s)); };

/** Чего хочет игрок от галки: 'on', 'off' или null — не сказал. */
export function кудаГалку(вопрос) {
  const s = String(вопрос || '').toLowerCase();
  const выкл = /отключ|выключ|убра|убер|скры|спря|не надо|не хочу|надоел|мешает|раздража|больше не|чтобы[^.?!]{0,30} не|disable|turn off|switch off|hide|remove|stop|get rid/.test(s);
  const вкл = /(?:^|[^ыо])включ|верни|показыва|покажи|хочу|добав|enable|turn on|switch on|show|add/.test(s.replace(/не хочу/g, ''));
  return выкл === вкл ? null : выкл ? 'off' : 'on';
}

// Слова самой просьбы: ни одну настройку от другой не отличают.
// «Крупнее», «темнее» — так настройки не называются.
const ИНАЧЕ = [[/крупн|мелк|мельч|побольше|поменьше|bigger|smaller|larger/i, ' размер шрифт size font'], [/темне|светле|тёмн|темн(?:ый|ая|ое)|светл(?:ый|ая|ое)|darker|lighter/i, ' тема фон theme background'], [/тормоз|завис|лагает|медлен|slow|lag/i, ' тормозит облегчение lags']];
const ПРОСЬБА = /^(?:слишк|надое|раздр|больше|чтобы|наскол|stop$|too$|much$|many$|think|отключ|выключ|включ|убра|убер|настр|показ|сдела|помен|измен|хочу|можно|надо|нужно|блок|этот|скры|спря|пожал|turn|disab|enab|setti|chang|want|pleas|block|show|hide)/;

/** Настройки к вопросу, лучшие первыми: [{ …настройка, очки }]. */
export function подходящие(список, запрос, предел = 18, { строго = false } = {}) {
  const осн = ключевые(запрос + ИНАЧЕ.map(([р, слова]) => (р.test(запрос) ? слова : '')).join(''), ПРОСЬБА);
  const лечат = new Set(повод(запрос)?.ids || []);
  if (/аватар|портрет|avatar|portrait/i.test(запрос) && !/узк|переписк|мессендж|телефон/i.test(запрос)) лечат.add('hud-ava-add');
  if (/(?:^|[^а-яё])(?:тем[аеуы]|темой|стиль|оформлени[ея])(?![а-яё])|theme/i.test(запрос)) лечат.add('look:themePreset');
  const точно = чисто(запрос).toLowerCase();
  const тексты = список.map(н => ({ н, имя: словаТекста(н.подпись), место: словаТекста(н.раздел.join(' ')), прочее: словаТекста(н.пояснение + ' ' + н.варианты.map(в => в[1]).join(' ')) }));
  const где = осн.map(о => тексты.map(х => (естьКлюч(х.имя, о) ? 4 : естьКлюч(х.место, о) ? 2 : естьКлюч(х.прочее, о) ? 1 : 0)));
  // Неясно, о настройках ли речь, — тогда только если настройка так и называется.
  if (строго && !лечат.size && !тексты.some((_, j) => где.some(ряд => ряд[j] === 4) && где.filter(ряд => ряд[j]).length >= сколькоНадо(осн.length))) return [];
  // Редкое слово («пульс») весит больше частого («персонаж»).
  const вес = где.map(ряд => { const n = ряд.filter(Boolean).length; return n ? Math.log(1 + список.length / n) : 0; });
  return тексты.map(({ н }, j) => ({
    ...н,
    очки: (точно && [н.id, н.подпись].some(v => чисто(v).toLowerCase() === точно) ? 100 : 0) + осн.reduce((сумма, _, i) => сумма + вес[i] * где[i][j], 0) * (н.мелочь ? 0.5 : н.скрыто ? 0.8 : 1) + (лечат.has(н.id) ? 20 : 0),
  })).sort((а, б) => б.очки - а.очки).filter((н, _, все) => н.очки > 0 && н.очки >= все[0].очки * 0.2).slice(0, предел);
}

/** Какие вообще есть разделы настроек — для вопроса «что тут можно настроить». */
export function разделы(список) {
  const дерево = new Map();
  for (const н of список) {
    const [а, б] = н.раздел;
    if (!а) continue;
    if (!дерево.has(а)) дерево.set(а, new Set());
    if (б) дерево.get(а).add(б);
  }
  return [...дерево].map(([а, б]) => `${а}${б.size ? ': ' + [...б].join(', ') : ''}`).join('\n');
}

/** Настройки — строками для модели. */
export function дляМодели(список) {
  return список.map(н => {
    const выбор = н.скрыто ? н.скрыто : н.тип === 'ссылка' ? 'only show' : н.тип === 'галка' ? 'on | off' : н.тип === 'число' ? `number${н.мин !== null ? ' from ' + н.мин : ''}${н.макс !== null ? ' to ' + н.макс : ''}` : н.тип === 'цвет' ? '#rrggbb'
      : н.варианты.slice(0, н.тип === 'тема' ? 200 : 40).map(([v, п]) => (v === п ? v : `${v} «${п}»`)).join(', ');
    return `${н.id} «${н.подпись}» (${н.раздел.join(' › ') || '—'})${н.тип === 'ссылка' ? '' : ': now ' + н.сейчас}; ${выбор}${н.пояснение ? ' — ' + н.пояснение.slice(0, 160) : ''}`;
  }).join('\n');
}

// Число словами модели. «12 000», «12,000» и «12k» — двенадцать тысяч, а не 12;
// «1,5» — полтора. Разделитель тысяч узнаём, если такое число настройке по силам.
function числоИзСлов(s, макс) {
  const тысячи = s.match(/^[1-9]\d{0,2}(?:[\s.,'’_]\d{3})+(?![\d.,])/);
  if (тысячи) {
    const n = Number(тысячи[0].replace(/\D/g, ''));
    if (/\s/.test(тысячи[0]) || макс === null || n <= макс) return n;
  }
  const n = parseFloat(s.replace(',', '.'));
  return /^\d+(?:[.,]\d+)?\s*(?:k|к|тыс)(?!\p{L})/u.test(s) ? n * 1000 : n;
}
/** Чего хочет модель → значение этой настройки; null — такого у неё не бывает. */
export function годное(н, to) {
  if (to === null || to === undefined || н.тип === 'ссылка') return null;
  const s = чисто(to).toLowerCase();
  if (н.тип === 'галка') return /^(?:true|on|yes|1|вкл|включ\S*|да)$/.test(s) ? 'on' : /^(?:false|off|no|0|выкл|выключ\S*|нет)$/.test(s) ? 'off' : null;
  if (н.тип === 'цвет') return /^#[0-9a-f]{6}$/.test(s) ? s : null;
  if (н.тип === 'число') {
    const n = числоИзСлов(s, н.макс ?? null);
    if (!Number.isFinite(n)) return null;
    return String(Math.max(н.мин ?? -Infinity, Math.min(н.макс ?? Infinity, n)));
  }
  const вар = н.варианты.find(([v]) => v.toLowerCase() === s) || н.варианты.find(([, п]) => чисто(п).toLowerCase() === s)
    || (s === 'off' || s === 'on' ? н.варианты.find(([v]) => v === (s === 'on' ? 'true' : 'false')) : null);
  return вар ? вар[0] : null;
}
/** Значение словами: «включено», «Баннер», «#8c5ad2». */
export const словамиЗначение = (н, v) => н.варианты.find(([к]) => к === v)?.[1] || (v === '' && н.тип === 'тема' ? т('обычная') : String(v));

/* --- Поменять и вернуть ---------------------------------------------------------------- */

// Служебное и тяжёлое: к «было → стало» не относится.
const НЕ_СМОТРИМ = /^(?:assistant|chatLooks|eraByCharacter|lookCommon|savedAt|keyTimes|localOnly|bgImage$|banner\w+Img$|customTheme$|customThemeFile$|hudFirstRun)/;
function снимок() {
  const о = {};
  for (const к of Object.keys(settings)) {
    if (НЕ_СМОТРИМ.test(к)) continue;
    const s = JSON.stringify(settings[к]);
    if (s !== undefined && s.length < 20000) о[к] = s;
  }
  return о;
}
function разница(до, после) {
  const о = {};
  for (const к of new Set([...Object.keys(до), ...Object.keys(после)])) if (до[к] !== после[к]) о[к] = [до[к] ?? null, после[к] ?? null];
  return о;
}
const подождать = (мс) => new Promise(r => setTimeout(r, мс));

function полеПанели(н) {
  if (!н.селектор) return null;
  const поле = панель()?.querySelector(н.селектор);
  if (поле || !ПО_МЕТКЕ.some(([м]) => н.селектор.startsWith('[' + м))) return поле || null;
  // Панель собрали заново — галочки внутри раздела ещё не на месте.
  try { собратьДеревья(); } catch (_) { return null; }
  return панель()?.querySelector(н.селектор) || null;
}
/** Значение настройки сейчас; null — её больше нет. */
export function сейчас(н) {
  if (н.где === 'вид') return String(settings[н.ключ] ?? н.заводское ?? '');
  const поле = полеПанели(н);
  return поле ? значение(поле) : null;
}

function поставитьВПанели(поле, v) {
  if (поле.type === 'checkbox') поле.checked = v === 'on'; else поле.value = v;
  поле.dispatchEvent(new Event('input', { bubbles: true }));
  поле.dispatchEvent(new Event('change', { bubbles: true }));
}
// Кастомизация слушает поля на body: подставное поле делает то же, что настоящее.
function поставитьВид(н, v) {
  const короб = document.createElement('div');
  короб.hidden = true;
  let поле;
  if (н.тип === 'тема') {
    поле = document.createElement('button');
    поле.type = 'button'; поле.className = 'hud-theme-preset'; поле.dataset.themePreset = v;
  } else if (н.тип === 'список') {
    поле = document.createElement('select');
    поле.className = 'hud-theme-select-input';
    поле.append(new Option(v, v));
  } else {
    поле = document.createElement('input');
    поле.type = н.тип === 'цвет' ? 'color' : 'range';
    поле.className = н.тип === 'цвет' ? 'hud-theme-color-input' : 'hud-theme-range-input';
    if (н.тип === 'число') { поле.min = String(н.мин ?? 0); поле.max = String(н.макс ?? 100); поле.step = 'any'; }
  }
  короб.append(поле);
  document.body.append(короб);
  try {
    if (н.тип === 'тема') поле.click();
    else {
      поле.dataset.key = н.ключ;
      поле.value = v;
      поле.dispatchEvent(new Event('input', { bubbles: true }));
      поле.dispatchEvent(new Event('change', { bubbles: true }));
    }
  } finally { короб.remove(); }
}

/** Коснётся ли правка только открытого чата (у чата своё оформление). */
export const толькоЧат = (н) => н.где === 'вид' && !!с.видЧата([н.ключ]);

// Выбор самого чата (omega-chat.js): живёт в его метаданных, а не в настройках,
// поэтому и откат лежит в журнале этого чата.
const ВЫБОР_ЧАТА = new Set(['hud-chat-omega', 'hud-chat-men']);
const выборЧата = (н) => н.где === 'панель' && ВЫБОР_ЧАТА.has(н.id);

/** Поменять настройку. Бросает ошибку, если не вышло. → запись журнала. */
export async function поменять(н, v) {
  if (н.тип === 'ссылка' || годное(н, v) === null) throw new Error(т('Эту настройку ассистент не меняет.'));
  const было = сейчас(н);
  if (было === null) throw new Error(т('Этой настройки сейчас нет на экране настроек.'));
  if (было === v) throw new Error(т('Так уже стоит.'));
  const до = снимок();
  if (н.где === 'вид') поставитьВид(н, v); else поставитьВПанели(полеПанели(н), v);
  await подождать(90);
  const стало = сейчас(н);
  const ключи = разница(до, снимок());
  if (стало === было || (н.где === 'панель' && !Object.keys(ключи).length && !выборЧата(н))) {
    if (н.где === 'панель' && стало !== было) поставитьВПанели(полеПанели(н), было);
    throw new Error(т('HUD не принял это значение: оно спорит с другой настройкой.'));
  }
  if (н.где === 'вид') с.применитьВид();
  с.сохранить();
  const чат = выборЧата(н) || !!с.видЧата(Object.keys(ключи));
  const запись = { вид: 'настройка', настройка: { id: н.id, где: н.где, тип: н.тип, ключ: н.ключ, селектор: н.селектор, заводское: н.заводское, мин: н.мин, макс: н.макс, подпись: н.подпись, раздел: н.раздел }, заголовок: н.подпись, было: словамиЗначение(н, было), стало: словамиЗначение(н, стало), значения: [было, стало], ключи };
  // Оформление и выбор чата откатываются в этом чате; остальное — из любого.
  if (чат) { const з = записатьВЖурнал(с.мета(), запись); с.сохранитьПамять(); return з; }
  const з = вСписок(журнал(), запись);
  с.сохранить();
  return з;
}

/** Журнал настроек, общих для всех чатов. */
export function журнал() {
  if (!Array.isArray(settings.assistantSettingsLog)) settings.assistantSettingsLog = [];
  return settings.assistantSettingsLog;
}

const изСтроки = (s) => (s === null || s === undefined ? undefined : JSON.parse(s));
/** Вернуть как было. Что игрок с тех пор поменял сам, остаётся. → { пропущено } */
export async function вернуть(запись) {
  if (!запись || запись.откачено) throw new Error(т('Это уже откачено.'));
  const н = запись.настройка, [было, стало] = запись.значения;
  const теперь = сейчас(н);
  if (теперь === null) throw new Error(т('Этой настройки сейчас нет на экране настроек.'));
  if (теперь !== стало) throw new Error(т('Эту настройку с тех пор поменяли — откат затёр бы новое.'));
  if (н.где === 'панель') {
    поставитьВПанели(полеПанели(н), было);
    await подождать(90);
    if (сейчас(н) !== было) throw new Error(т('HUD не принял это значение: оно спорит с другой настройкой.'));
  }
  // Вместе с ней могло поменяться и другое (тема ставит десятки цветов).
  let пропущено = 0, прочее = 0;
  for (const [к, [до, после]] of Object.entries(запись.ключи || {})) {
    const есть = JSON.stringify(settings[к]) ?? null;
    if (есть === до) continue;
    if (есть !== после) { пропущено++; continue; }
    const v = изСтроки(до);
    if (v === undefined) delete settings[к]; else settings[к] = v;
    прочее++;
  }
  if (н.где === 'вид' || прочее) с.применитьВид();
  if (н.где === 'панель' && прочее) с.обновитьПанель();
  запись.откачено = Date.now();
  с.сохранить();
  с.сохранитьПамять();
  return { пропущено };
}
