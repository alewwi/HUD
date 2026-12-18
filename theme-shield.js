// hud-manager/theme-shield.js
//
// Своя тема Таверны (power_user.custom_css → <style id="custom-style">) обычно
// оформляет текст сообщений: `.mes_text em { color: … !important }`,
// `.mes_text b { background: маркер }`, цитаты, код, линейки, ползунки. Карточка
// HUD живёт внутри .mes_text и получала всё это тоже: цвета статусов на <i>/<em>
// перекрашивались в один, у блочных <b> маркер тянулся полосой во всю ширину,
// а !important темы не перебить обычными правилами HUD.
//
// Здесь правила темы, которые бьют по голым тегам (b, em, i, q, code, hr,
// input[type=range]…), получают к своему последнему звену
// `:not(:is(<области HUD>), :is(<области HUD>) *)`: в сообщениях тема рисует как
// раньше, на HUD и внутри него — нет. Правила с классом или id в последнем звене (.menu_button, .mes_text…)
// не трогаются: элементов HUD они и так не касаются, а свои кнопки Таверны
// пусть выглядят по теме. Не трогаются и правила, где назван HUD, — их игрок
// писал для HUD нарочно.
//
// То же — со стилями внутри самих сообщений. Модель или регулярка пишет в ответ
// свою HTML-плашку, а в ней `* { margin: 0; padding: 0 }`. Таверна превращает это
// в `.mes_text * { … }`, и отступы пропадали у карточек HUD во ВСЁМ чате: шапка
// вплотную к краю, вкладки слиплись. Такие <style> в #chat проходим так же.
//
// Меняется только CSSOM листа (selectorText), текст <style> остаётся прежним;
// когда Таверна ставит другую тему, лист пересоздаётся, и мы проходим его снова.
// Настройка shieldThemeCss (по умолчанию включена); выключение возвращает всё.

import { settings } from './settings.js?v=23.90.100-species.1';

/** Где живёт HUD: карточка в чате, плавающий телефон, боковая панель. */
export const ОБЛАСТЬ_HUD = '.hud-os-card, .hud-pf, #hud-side';
// Мимо и самих корней HUD: `.mes_text div` попадал в карточку (она тоже div),
// и с весом id из :not() его !important было уже не перебить — так тема
// растягивала текст HUD по ширине.
const ИСКЛЮЧЕНИЕ = `:not(:is(${ОБЛАСТЬ_HUD}), :is(${ОБЛАСТЬ_HUD}) *)`;
// Для <style> внутри сообщений — :where, вес правила остаётся прежним: с весом id
// из списка `* { padding: 0 }` перебил бы собственные отступы той же плашки.
// Теме — только прежний вариант: на его вес уже опирается вид тем. В 23.90.98 он
// сменился на :where, и `#toast-container > div { background: … !important }`
// перестал перебивать значок уведомления — тот лёг плиткой по всему фону.
const ТИХОЕ_ИСКЛЮЧЕНИЕ = `:not(:where(${ОБЛАСТЬ_HUD}, :is(${ОБЛАСТЬ_HUD}) *))`;
const СТАРЫЕ_ПСЕВДОЭЛЕМЕНТЫ = [':before', ':after', ':first-line', ':first-letter'];
const НЕ_ТРОГАТЬ_ТЕГИ = new Set(['html', 'body', 'head']);

// Проход по строке селектора с учётом скобок и кавычек: f(символ, i) зовётся
// только для символов на верхнем уровне.
function верхнийУровень(s, f) {
  let глубина = 0, кавычка = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (кавычка) { if (ch === кавычка && s[i - 1] !== String.fromCharCode(92)) кавычка = ''; continue; }
    if (ch === '"' || ch === "'") { кавычка = ch; continue; }
    if (ch === '(' || ch === '[') { глубина++; continue; }
    if (ch === ')' || ch === ']') { глубина = Math.max(0, глубина - 1); continue; }
    if (глубина === 0 && f(ch, i) === false) return;
  }
}

/** Список селекторов через запятую — по одному, запятые внутри :is()/[…] не режут. */
export function разбитьСелекторы(текст) {
  const s = String(текст || '');
  const части = [];
  let начало = 0;
  верхнийУровень(s, (ch, i) => { if (ch === ',') { части.push(s.slice(начало, i)); начало = i + 1; } });
  части.push(s.slice(начало));
  return части.map(ч => ч.trim()).filter(Boolean);
}

// Начало последнего звена (после последнего пробела или > + ~ на верхнем уровне).
function началоПоследнегоЗвена(s) {
  let начало = 0;
  верхнийУровень(s, (ch, i) => { if (ch === ' ' || ch === '>' || ch === '+' || ch === '~' || ch === '\t' || ch === '\n') начало = i + 1; });
  return начало;
}

// Где в звене начинается псевдоэлемент (::before, :after…) — :not() встаёт перед ним.
function началоПсевдоэлемента(звено) {
  let место = звено.length;
  верхнийУровень(звено, (ch, i) => {
    if (ch !== ':') return true;
    if (звено[i + 1] === ':') { место = i; return false; }
    const хвост = звено.slice(i).toLowerCase();
    if (СТАРЫЕ_ПСЕВДОЭЛЕМЕНТЫ.some(п => хвост.startsWith(п) && !/[a-z0-9-]/.test(хвост[п.length] || ''))) { место = i; return false; }
    return true;
  });
  return место;
}

function естьКлассИлиId(звено) {
  let есть = false;
  верхнийУровень(звено, (ch) => { if (ch === '.' || ch === '#') { есть = true; return false; } return true; });
  return есть;
}

/**
 * Один селектор темы → тот же, но мимо HUD; null — если трогать не нужно.
 * `.mes_text b` → `.mes_text b:not(:is(.hud-os-card, …) *)`.
 * вСообщении — правило из <style> самого сообщения: вес не меняется.
 */
export function заслонитьСелектор(селектор, вСообщении = false) {
  const s = String(селектор || '').trim();
  if (!s || /hud/i.test(s) || s.includes('&')) return null;
  const н = началоПоследнегоЗвена(s);
  const звено = s.slice(н);
  const п = началоПсевдоэлемента(звено);
  const основа = звено.slice(0, п);
  // Голый ::before после пробела — это *::before, он достаёт и HUD; одиночный ::selection не трогаем.
  if ((!основа && !(вСообщении && н)) || естьКлассИлиId(основа)) return null;
  if (основа.toLowerCase().startsWith(':root')) return null;
  const тег = (основа.match(/^[a-z][a-z0-9-]*/i) || [''])[0].toLowerCase();
  if (НЕ_ТРОГАТЬ_ТЕГИ.has(тег)) return null;
  return s.slice(0, н) + основа + (вСообщении ? ТИХОЕ_ИСКЛЮЧЕНИЕ : ИСКЛЮЧЕНИЕ) + звено.slice(п);
}

/** Весь selectorText правила → новый текст или null, если ничего не меняется. */
export function заслонитьПравило(текст, вСообщении = false) {
  let менялось = false;
  const части = разбитьСелекторы(текст).map(ч => { const н = заслонитьСелектор(ч, вСообщении); if (н) { менялось = true; return н; } return ч; });
  return менялось ? части.join(', ') : null;
}

let лист = null;            // уже пройденный лист темы
let заслонено = [];         // [правило, прежний selectorText]
let наблюдательСтиля = null, наблюдательГоловы = null, стильНаблюдаем = null;

function обойти(правила, f) {
  for (const п of правила) {
    if (typeof п.selectorText === 'string' && п.style) f(п);
    // @media, @supports, @layer, @container и вложенные правила (CSS nesting).
    if (п.cssRules && п.cssRules.length) обойти(п.cssRules, f);
  }
}

function вернутьВсё() {
  for (const [п, было] of заслонено) { try { п.selectorText = было; } catch (_) { /* лист уже заменён */ } }
  заслонено = [];
  лист = null;
}

// Правила одного листа → [правило, прежний selectorText] для тех, что теперь обходят HUD.
function заслонитьЛист(sheet, вСообщении = false) {
  const итог = [];
  let правила;
  try { правила = sheet.cssRules; } catch (_) { return итог; }
  обойти(правила, (п) => {
    const н = заслонитьПравило(п.selectorText, вСообщении);
    if (!н) return;
    const было = п.selectorText;
    try { п.selectorText = н; } catch (_) { return; }
    // Браузер молча не принимает селектор, которого не понимает, — тогда правило как было.
    if (п.selectorText !== было) итог.push([п, было]);
  });
  return итог;
}

function пройтиЛист() {
  const эл = document.getElementById('custom-style');
  const sheet = эл && эл.sheet;
  if (!sheet) { лист = null; заслонено = []; return; }
  if (sheet === лист) return;
  лист = sheet;
  заслонено = заслонитьЛист(sheet);
}

// --- <style> внутри сообщений ---
let чатНаблюдаем = null, наблюдательЧата = null, стилиЧата = null;
let листыЧата = new WeakMap();   // пройденный лист → что в нём заменено

// Перерисовка сообщения создаёт новый <style> с новым листом; пройденные пропускаем.
function пройтиСообщения() {
  for (const эл of стилиЧата || []) {
    const sheet = эл.sheet;
    if (sheet && !листыЧата.has(sheet)) листыЧата.set(sheet, заслонитьЛист(sheet, true));
  }
}

function снятьССообщений() {
  наблюдательЧата?.disconnect(); наблюдательЧата = null;
  for (const эл of стилиЧата || []) {
    for (const [п, было] of листыЧата.get(эл.sheet) || []) { try { п.selectorText = было; } catch (_) { /* лист уже заменён */ } }
  }
  листыЧата = new WeakMap();
  чатНаблюдаем = null; стилиЧата = null;
}

function следитьЗаСообщениями() {
  const чат = document.getElementById('chat');
  if (чат !== чатНаблюдаем) {
    наблюдательЧата?.disconnect(); наблюдательЧата = null;
    чатНаблюдаем = чат;
    // Живая коллекция: сама пополняется, проверка на каждую правку чата почти бесплатна.
    стилиЧата = чат ? чат.getElementsByTagName('style') : null;
    if (чат) {
      // Срабатывает до отрисовки кадра, сжатая карточка не мелькает.
      наблюдательЧата = new MutationObserver(() => { if (стилиЧата && стилиЧата.length) { try { пройтиСообщения(); } catch (e) { console.warn('[TavernOS HUD] стили в сообщении', e); } } });
      наблюдательЧата.observe(чат, { childList: true, subtree: true });
    }
  }
  пройтиСообщения();
}

function следитьЗаСтилем() {
  const эл = document.getElementById('custom-style');
  if (эл === стильНаблюдаем) return;
  наблюдательСтиля?.disconnect();
  стильНаблюдаем = эл;
  if (!эл) return;
  наблюдательСтиля = new MutationObserver(() => { try { пройтиЛист(); } catch (e) { console.warn('[TavernOS HUD] тема Таверны', e); } });
  наблюдательСтиля.observe(эл, { childList: true, characterData: true, subtree: true });
}

/** Включить или снять заслонку по настройке shieldThemeCss. */
export function применитьЗаслонкуТемы() {
  if (typeof document === 'undefined' || !document.head) return;
  try {
    if (settings.shieldThemeCss === false) {
      наблюдательСтиля?.disconnect(); наблюдательСтиля = null; стильНаблюдаем = null;
      наблюдательГоловы?.disconnect(); наблюдательГоловы = null;
      вернутьВсё();
      снятьССообщений();
      return;
    }
    следитьЗаСообщениями();
    следитьЗаСтилем();
    пройтиЛист();
    // Таверна создаёт <style id="custom-style"> при первой теме — может и после HUD.
    if (!наблюдательГоловы) {
      наблюдательГоловы = new MutationObserver(() => {
        if (document.getElementById('custom-style') === стильНаблюдаем) return;
        следитьЗаСтилем();
        try { пройтиЛист(); } catch (e) { console.warn('[TavernOS HUD] тема Таверны', e); }
      });
      наблюдательГоловы.observe(document.head, { childList: true });
    }
  } catch (e) { console.warn('[TavernOS HUD] заслонка темы Таверны', e); }
}

/** Для проверок: сколько правил темы сейчас обходят HUD. */
export const заслоненоПравил = () => заслонено.length;
