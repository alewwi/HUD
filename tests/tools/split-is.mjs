// Раскрывает «:is(список)» в конце селектора: браузеру нужен класс или тег снаружи.
//
// Зачем: правила лежат у браузера по «корзинам» — по классу, тегу или id последней
// части селектора. Правило с концом «:is(.a, .b)» в корзину не попадает и
// примеряется к КАЖДОМУ элементу страницы при каждом пересчёте стилей. Замер
// 31.12.2026: 1659 таких проверок на элемент, треть времени пересчёта в длинном чате.
//
// Смысл и каскад прежние:
//   • варианты простые и равной силы — «X :is(.a, .b)» становится «X .a, X .b»;
//   • сила разная, внутри цепочка («.a > b») или это :where — список остаётся как был,
//     а рядом встаёт ключ без силы: «X :where(.a):is(…), X :where(b):is(…)».
//     Всё, что подходило раньше, несёт хотя бы один из ключей.
//
//   node tests/tools/split-is.mjs [--write] [файлы…]   (по умолчанию — css/**/*.css)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Конец скобки, открытой в s[i] «(» или «[»: индекс сразу после парной.
function послеСкобки(s, i) {
  let г = 0, к = '';
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') { i++; continue; }
    if (к) { if (c === к) к = ''; continue; }
    if (c === '"' || c === "'") к = c;
    else if (c === '(' || c === '[') г++;
    else if ((c === ')' || c === ']') && !--г) return i + 1;
  }
  return s.length;
}
// Запятые верхнего уровня.
export function поЗапятым(s) {
  const out = []; let нач = 0;
  for (let i = 0; i < s.length;) {
    if (s[i] === '\\') { i += 2; continue; }
    if (s[i] === '(' || s[i] === '[') { i = послеСкобки(s, i); continue; }
    if (s[i] === ',') { out.push(s.slice(нач, i)); нач = i + 1; }
    i++;
  }
  out.push(s.slice(нач));
  return out.map(x => x.trim()).filter(Boolean);
}
// Где начинается последняя часть селектора (после пробела, «>», «+», «~»).
function началоПоследней(s) {
  let п = 0;
  for (let i = 0; i < s.length;) {
    if (s[i] === '\\') { i += 2; continue; }
    if (s[i] === '(' || s[i] === '[') { i = послеСкобки(s, i); continue; }
    if (/[\s>+~]/.test(s[i])) п = i + 1;
    i++;
  }
  return п;
}
// «.a:is(.b, c)::before» → ['.a', ':is(.b, c)', '::before']; null — не разобрали.
function кусочки(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    let j = i;
    if (s[i] === '[') j = послеСкобки(s, i);
    else if (s[i] === '*') j = i + 1;
    else {
      while (j < s.length && /[.#:]/.test(s[j]) && j - i < 2) j++;
      const имя = j;
      while (j < s.length && (/[-\w\\]/.test(s[j]) || s[j] > '\x7f')) j += s[j] === '\\' ? 2 : 1;
      if (j === имя) return null;
      if (s[j] === '(' && s[i] === ':') j = послеСкобки(s, j);
    }
    out.push(s.slice(i, j));
    i = j;
  }
  return out;
}
const ключевой = (к) => /^[.#[a-zA-Z]/.test(к);
const списочный = (к) => /^:(?:is|where)\(/.test(к);
const внутри = (к) => поЗапятым(к.slice(к.indexOf('(') + 1, -1));

// Простой вариант — классы, id, атрибуты, тег без псевдоклассов и цепочек. → сила или null.
function силаПростого(в) {
  if (началоПоследней(в)) return null;
  const ч = кусочки(в);
  if (!ч || !ч.every(ключевой)) return null;
  const счёт = (р) => ч.filter(к => р.test(к)).length;
  return [счёт(/^#/), счёт(/^[.[]/), счёт(/^[a-zA-Z]/)].join();
}
// Ключи варианта: по одному классу, id, атрибуту или тегу, без которого он не подойдёт.
function ключи(в) {
  const ч = кусочки(в.slice(началоПоследней(в)));
  if (!ч) return null;
  for (const р of [/^#/, /^\./, /^\[/, /^[a-zA-Z]/]) { const к = ч.find(x => р.test(x)); if (к) return [к]; }
  return ключиСписка(ч);
}
function ключиСписка(ч) {
  let лучшие = null;
  for (const к of ч) {
    if (!списочный(к)) continue;
    const о = внутри(к).map(ключи);
    if (!о.length || о.includes(null)) continue;
    const н = [...new Set(о.flat())];
    if (!лучшие || н.length < лучшие.length) лучшие = н;
  }
  return лучшие;
}

/** Селектор, который браузер примерил бы ко всем → список селекторов по корзинам; null — менять нечего. */
export function раскрыть(селектор) {
  const s = селектор.trim(), i = началоПоследней(s), голова = s.slice(0, i), тело = s.slice(i);
  const ч = кусочки(тело);
  if (!ч || ч.some(ключевой)) return null;
  // Список из одного варианта браузер раскладывает сам.
  if (ч.some(к => списочный(к) && внутри(к).length === 1 && ключи(внутри(к)[0]))) return null;
  if (ч[0].startsWith(':is(')) {
    const варианты = внутри(ч[0]), силы = new Set(варианты.map(силаПростого));
    if (силы.size === 1 && !силы.has(null)) return варианты.map(в => голова + в + ч.slice(1).join(''));
  }
  const к = ключиСписка(ч);
  return к && к.map(x => `${голова}:where(${x})${тело}`);
}

/** Весь файл. → { css, раскрыто: [селекторы, которые пришлось раскрыть] } */
export function разложить(css) {
  const раскрыто = [], стек = [];
  let out = '', нач = 0, i = 0;
  while (i < css.length) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const к = css.indexOf('*/', i + 2), пусто = !css.slice(нач, i).trim();
      i = к < 0 ? css.length : к + 2;
      // Комментарий перед правилом — не часть селектора.
      if (пусто) { out += css.slice(нач, i); нач = i; }
      continue;
    }
    if (c === '"' || c === "'") { i++; while (i < css.length && css[i] !== c) i += css[i] === '\\' ? 2 : 1; i++; continue; }
    if (c === '\\') { i += 2; continue; }
    if (c === '(') { i = послеСкобки(css, i); continue; }
    if (c === '{') {
      const прелюдия = css.slice(нач, i), текст = прелюдия.trim();
      const вид = !текст.startsWith('@') ? 'правило' : /^@(?:media|supports|container|layer|starting-style)\b/.test(текст) ? 'группа' : 'прочее';
      let новая = прелюдия;
      // Вложенные правила («& …») и кадры анимаций не трогаем.
      if (вид === 'правило' && стек.every(в => в === 'группа') && !прелюдия.includes('/*')) {
        const список = поЗапятым(текст).map(сел => { const р = раскрыть(сел); if (р) раскрыто.push(сел); return р; });
        if (список.some(Boolean)) {
          const новые = поЗапятым(текст).flatMap((сел, n) => список[n] || [сел]);
          новая = прелюдия.match(/^\s*/)[0] + новые.join(', ') + (прелюдия.match(/\s*$/)[0] || ' ');
        }
      }
      стек.push(вид);
      out += новая + '{'; нач = ++i;
      continue;
    }
    if (c === '}' || c === ';') { if (c === '}') стек.pop(); i++; out += css.slice(нач, i); нач = i; continue; }
    i++;
  }
  return { css: out + css.slice(нач), раскрыто };
}

/** Все файлы стилей HUD, пути от корня. */
export function файлыСтилей(папка = path.join(КОРЕНЬ, 'css')) {
  return fs.readdirSync(папка, { withFileTypes: true }).flatMap(э => (э.isDirectory() ? файлыСтилей(path.join(папка, э.name)) : э.name.endsWith('.css') ? [path.join(папка, э.name)] : [])).sort();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const аргументы = process.argv.slice(2), писать = аргументы.includes('--write');
  const свои = аргументы.filter(a => !a.startsWith('--')).map(a => path.resolve(a));
  let всего = 0;
  for (const ф of свои.length ? свои : файлыСтилей()) {
    const было = fs.readFileSync(ф, 'utf8'), { css, раскрыто } = разложить(было);
    if (!раскрыто.length) continue;
    всего += раскрыто.length;
    console.log(path.relative(КОРЕНЬ, ф).padEnd(34), 'раскрыто:', String(раскрыто.length).padStart(4), ' размер', было.length, '→', css.length);
    if (писать) fs.writeFileSync(ф, css);
  }
  console.log('всего раскрыто:', всего, писать ? '(записано)' : '(пробный прогон; --write — записать)');
}
