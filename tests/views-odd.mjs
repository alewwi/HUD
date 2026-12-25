// Странные данные во всех видах блоков: пусто, обрывки, очень длинно, смайлы, чужая разметка.
// Вид не должен падать, показывать undefined / NaN, терять экранирование и рвать разметку.
import { видПоля, ВИД_ПОЛЯ } from '../render/views-fields.js';
import * as В from '../render/views.js';
import { видНеЗнает } from '../render/views-plus.js';
import { видОтношений } from '../render/views-story.js';

let всего = 0, плохо = 0;
const проверить = (имя, ок, что = '') => { всего++; if (!ок) { плохо++; console.log('✗ ' + имя + (что ? ' — ' + что : '')); } };

const ДЛИННО = 'Очень длинная запись про то, как всё было на самом деле; '.repeat(60);
const СЛОВО = 'Сверхдлинноеслово'.repeat(14);
const СТРАННОЕ = [
  '', ' ', '—', '-', '.', ';', ';;;', '|', '||', ':', '0', '-1', '101%', '-250%', '999999999999', 'null', '[]', '{}',
  '🙂', '👨‍👩‍👧‍👦 семья; 🙂🙂', '(', ')', '(((', '«', '"', "'", '<img src=x onerror=alert(1)>', '<b>Вера</b>: 40% (<i>злится</i>)', '&lt;b&gt;', '"><svg onload=1>',
  'Вера', 'Вера 50%', 'Вера: 50%', 'Вера: -30% (обида); Глеб: 120%; Ада: ?', 'Вера | 9 | пик | шея', 'Шея: 9 (пик); Грудь: 0; Губы: 11',
  '20:00 ужин; 25:61 сбой; завтра; 7 утра', 'Сейчас: одно; Скоро: ; Когда-нибудь: два', 'one; two; three', 'Mark: 70% (trusts)', '\n\n', 'а\nб\nв', '1\u2060а\u00a0б', '$1 $& $$', '\\d+\\',
  Array.from({ length: 40 }, (_, i) => `Гость ${i + 1}: ${i * 3}% (заметка ${i})`).join('; '), ДЛИННО, СЛОВО,
];
const ПУСТОЙ_ТЕГ = new Set(['img', 'br', 'hr', 'input', 'path', 'circle', 'rect', 'line', 'use', 'stop', 'ellipse', 'polygon', 'polyline', 'image', 'animate', 'source', 'wbr']);
// Теги открываются и закрываются по порядку.
function разметка(h) {
  const стек = [];
  for (const m of h.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    const т = m[2].toLowerCase();
    if (m[1]) { const был = стек.pop(); if (был !== т) return `закрыт ${т}, открыт ${был}`; } else if (!/\/\s*$/.test(m[3]) && !ПУСТОЙ_ТЕГ.has(т)) стек.push(т);
  }
  return стек.length ? 'не закрыт ' + стек.join(' ') : '';
}
const беда = (h) => {
  if (typeof h !== 'string') return 'не строка: ' + typeof h;
  if (/<img src=x|<svg onload|<b>Вера<\/b>: 40|<i>злится/.test(h)) return 'чужая разметка не экранирована';
  const надписи = h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ');
  if (/undefined|\[object|Infinity/.test(h)) return 'undefined / [object / Infinity: ' + h.match(/.{0,50}(?:undefined|\[object|Infinity).{0,20}/)[0];
  if (/(?:="|[\s:,(-])NaN(?=[\s",;)%a-z])/.test(h) && /="[^"]*NaN/.test(h)) return 'NaN в рисунке: ' + h.match(/.{0,50}NaN.{0,20}/)[0];
  void надписи; return разметка(h);
};
const ворчание = []; const прежний = console.warn; console.warn = (...а) => ворчание.push(а.map(String).join(' '));
const кратко = (v) => JSON.stringify(v).slice(0, 46);
function гонять(имя, вид, значения, собрать) {
  for (const v of значения) {
    let h = ''; ворчание.length = 0;
    try { h = собрать(v); } catch (e) { проверить(`${имя}.${вид} ${кратко(v)}`, false, 'упал: ' + e.message); continue; }
    const что = ворчание[0] || беда(h ?? '');
    проверить(`${имя}.${вид} ${кратко(v)}`, !что, что);
  }
}
const виды = (ключ) => Object.keys(В.ВИДЫ_БЛОКОВ.find(б => б.ключ === ключ).виды);

for (const [поле, ключ] of Object.entries(ВИД_ПОЛЯ)) for (const в of виды(ключ)) гонять(ключ, в, СТРАННОЕ, v => видПоля(поле, v, в, { имя: 'Вера' }));

const СТРОКИ = { trustView: В.видДоверия, fearsView: В.видСтрахов, orgView: В.видОргазма, exposureView: В.видРазоблачения, bodyMapView: В.видКартыТела, vitalsView: В.видПоказателей, inventoryView: В.видИнвентаря, kinkView: В.видВлечений, jealousyView: В.видРевности, relationsView: видОтношений };
for (const [ключ, ф] of Object.entries(СТРОКИ)) for (const в of виды(ключ)) гонять(ключ, в, СТРАННОЕ, v => ф(v, в));
for (const в of виды('knowsNotView')) гонять('knowsNotView', в, СТРАННОЕ, v => видНеЗнает(v, 'Вера', в));

const СПИСКИ = { gunsView: В.видРужей, importantView: В.видВажного, memoriesView: В.видВоспоминаний };
const наборы = [[], [''], СТРАННОЕ.slice(0, 12), ...СТРАННОЕ.map(x => [x]), СТРАННОЕ.map(x => `${x} | Вера | назревает`), Array.from({ length: 60 }, (_, i) => `Запись ${i} | Глеб | выстрелило`)];
for (const [ключ, ф] of Object.entries(СПИСКИ)) for (const в of виды(ключ)) гонять(ключ, в, наборы, v => ф(v, в));

console.warn = прежний;
console.log(`проверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
