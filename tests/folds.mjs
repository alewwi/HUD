// Сворачивание длинных списков в карточке («Ещё N из M», events.js): таблица
// ЗАПИСИ говорит, где в виде блока лежат записи. Вид перерисовали, класс
// переименовали — и сворачивание молча пропадало (23.91.16). Здесь: каждый
// класс из таблицы есть в разметке видов, а новое сворачивание не раскрыто само.
// Живая проверка всех видов на длинных данных — перед выпуском, в браузере.
import { readFileSync, readdirSync } from 'node:fs';

const корень = new URL('../', import.meta.url);
const читать = (п) => readFileSync(new URL(п, корень), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, провалов = 0;
const проверить = (что, условие) => { всего++; if (!условие) { провалов++; console.log('✗ ' + что); } };

const события = читать('events.js');
const разметка = readdirSync(new URL('render/', корень)).filter(ф => ф.endsWith('.js')).map(ф => читать('render/' + ф)).join('\n');
const таблица = (имя) => { const н = события.indexOf(`export const ${имя} = [`); return н < 0 ? [] : new Function('return ' + события.slice(события.indexOf('[', н), события.indexOf('\n];', н) + 2))(); };
const ЗАПИСИ = таблица('ЗАПИСИ'), ВНУТРИ = таблица('ВНУТРИ');
проверить('таблица списков на месте', ЗАПИСИ.length > 40 && ВНУТРИ.length >= 4);

// Класс вида (is-…) собирается из id: is-${вид}; остальные стоят в разметке как есть.
const есть = (класс) => {
  const имя = класс.replace(/^is-/, '');
  const целиком = (с) => new RegExp('(?<![\\w-])' + с + '(?![\\w-])').test(разметка);
  if (целиком(класс) || (класс.startsWith('is-') && целиком(имя))) return true;
  // hud-f-key, era-band, hud-pets-tama: хвост подставлен — смотрим приставку и хвост порознь.
  const части = класс.split('-');
  for (let i = 1; i < части.length; i++) if (разметка.includes(части.slice(0, i).join('-') + '-${') && целиком(части.slice(i).join('-'))) return true;
  return false;
};
for (const [список, запись] of [...ЗАПИСИ, ...ВНУТРИ]) for (const с of new Set((список + ' ' + запись).match(/\.[a-zA-Z][\w-]*/g)?.map(х => х.slice(1)) || [])) проверить(`класс .${с} из таблицы сворачивания есть в видах`, есть(с));

// Виды, у которых сворачивание терялось: каждый назван в таблице.
const все = ЗАПИСИ.concat(ВНУТРИ).map(х => х.join(' ')).join(' ');
for (const с of ['hud-vp-redact', 'hud-vp-blind', 'hud-vp-puzzle', 'hud-ob-beads', 'hud-ob-film', 'hud-ob-pockets', 'hud-ob-case', 'hud-v-kg', 'hud-f-key', 'hud-f-phys', 'hud-sgrid-warns', 'hud-tst-list',
  'hud-diary-container', 'hud-jv', 'hud-pets', 'hud-world-section-news', 'hud-comments-list', 'hud-afisha-grid', 'hud-docs', 'hud-keeps', 'tavern-notices', 'm-sheet', 'm-content'])
  проверить(`${с}: длинный список сворачивается`, все.includes('.' + с));

// Длинные пилюли: эти списки в примере короткие, и потерю не было видно (23.91.18).
for (const с of ['hud-list-clothes', 'hud-status-tags', 'wardrobe', 'about', 'board', 'era-seal', 'era-leech', 'is-target', 'is-readout', 'is-sensors', 'is-bubbles', 'hud-mis-list', 'hud-life-pills', 'hud-life-dreams', 'hud-ledger', 'fx-ledger', 'hud-map-list', 'hud-plc-rules', 'hud-life-wardrobe'])
  проверить(`${с}: перечень с длинными записями сворачивается`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
проверить('чужую кнопку «Ещё» внутренний список не убирает', /find\(x => x\.matches\('\.hud-cap-more\.is-inside'\)\)/.test(события));
проверить('свёрнутый список начинается с первой записи, а не с середины', /\.is-cap-own\.is-cap-col \{ justify-content: flex-start !important; \}/.test(читать('css/compact.css')));
проверить('список на скрытой вкладке не трогаем', /if \(!п\.виден && \(п\.свой \|\| с\.classList\.contains\('is-capped'\)/.test(события));

// querySelectorAll с :has в старом WebView бросает ошибку, и не сворачивалось бы ничего.
проверить('в таблице сворачивания нет :has', !/:has\(/.test(все));
проверить('кнопка «Ещё» — и на компьютере', /сКнопкой: true/.test(события));
проверить('изначально свёрнуто: разметка видов не ставит is-cap-open', !/is-cap-open/.test(разметка));
проверить('лишние записи прячутся, пока игрок не раскрыл', /classList\.toggle\('is-cap-hid', !открыт && i > 2\)/.test(события));

console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
