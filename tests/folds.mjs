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
for (const с of ['hud-vp-redact', 'hud-vp-blind', 'hud-vp-puzzle', 'hud-ob-beads', 'hud-ob-film', 'hud-ob-pockets', 'hud-ob-case', 'hud-v-kg', 'spc-chips', 'spc-early', 'spc-stages', 'spc-choose', 'hud-f-key', 'hud-f-phys', 'hud-sgrid-warns', 'hud-tst-list',
  'hud-diary-container', 'hud-jv', 'hud-pets', 'hud-world-section-news', 'hud-comments-list', 'hud-afisha-grid', 'hud-docs', 'hud-keeps', 'hud-vp-city-list', 'hud-vp-cams', 'hud-vp-novels', 'tavern-notices', 'm-sheet', 'm-content', 'arc-list'])
  проверить(`${с}: длинный список сворачивается`, все.includes('.' + с));

// Длинные пилюли: эти списки в примере короткие, и потерю не было видно (23.91.18).
for (const с of ['hud-list-clothes', 'hud-status-tags', 'wardrobe', 'vl-rack', 'is-sketch', 'hud-f-body', 'is-crumbs', 'about', 'board', 'era-seal', 'era-leech', 'is-target', 'is-readout', 'is-sensors', 'is-bubbles', 'hud-mis-list', 'hud-life-pills', 'hud-life-dreams', 'hud-ledger', 'fx-ledger', 'hud-map-list', 'hud-plc-rules', 'hud-life-wardrobe'])
  проверить(`${с}: перечень с длинными записями сворачивается`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
for (const с of ['vth-tokens', 'vth-lines', 'vth-way', 'stairs', 'is-tickets']) проверить(`${с}: цели, билеты и подробности места сворачиваются`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
for (const с of ['hud-v-kgs', 'hud-life-meals', 'hud-weight', 'hud-sgrid']) проверить(`${с}: длинный перечень из живой игры сворачивается`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
// Люди в связях: трое на весь вид, а не на каждую часть («Любовь», «Дружба»…) и не три ряда медальонов.
{
  const запись = (список) => ЗАПИСИ.find(([с]) => с === список)?.[1];
  проверить('оглавление сворачивается по людям, а не по частям', запись('.hud-rl-toc .parts') === 'li' && !события.includes('.hud-rl-toc ol'));
  проверить('плющ сворачивается по людям, тучи — по страхам, доска детектива — по уликам', запись('.hud-rl-ivy ol') === ':scope > li' && запись('.vt-clouds') === ':scope > .vt-storm' && запись('.hud-f-flags.is-pins .cork') === ':scope > .ev');
  const { чужаяСцена } = await import('../render/vid-ties.js');
  const сцена = { 'тихое перемирие': 'calm', 'quiet truce': 'calm', 'неспокойно': 'other', 'взаимные претензии': 'gale', 'escalating': 'gale', 'напряжение': 'rope', 'обида и молчание': 'rift', 'спортивный азарт': 'other', 'warm': 'other', '': 'other' };
  проверить('стадии конфликта не из словаря: рисунок по смыслу слова, иначе запасной', Object.entries(сцена).every(([слово, ждём]) => { const [к, рис] = чужаяСцена(слово); return к === ждём && рис.startsWith('<svg'); }));
  проверить('медальоны сворачиваются по людям, а не по рядам', запись('.hud-rl-locket') === ':scope > .hud-rl-lk' && !/const СЕТКИ = [^\n]*hud-rl-locket/.test(события));
}
// Лента вбок, которую стили разложили рядами, ничего не прячет: такие списки обязаны стоять в ЗАПИСИ.
const стили = ['views', 'misc', 'views-plus', 'views-fields', 'compact'].map(ф => читать(`css/${ф}.css`)).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
for (const [, селектор] of стили.matchAll(/([^{}]*\.is-capped-x\s*)\{[^}]*overflow: visible !important[^}]*\}/g)) for (const с of селектор.match(/\.hud-(?!os-card|trustmap|row)[\w-]+(?:\.is-(?!capped)[\w-]+)?/g) || [])
  проверить(`${с}: разложен рядами — значит, сворачивается, а не «лента»`, все.includes(с));
проверить('чужую кнопку «Ещё» внутренний список не убирает', /find\(x => x\.matches\('\.hud-cap-more\.is-inside'\)\)/.test(события));
проверить('свёрнутый список начинается с первой записи, а не с середины', /\.is-cap-own\.is-cap-col \{ justify-content: flex-start !important; \}/.test(читать('css/compact.css')));
проверить('список на скрытой вкладке не трогаем', /if \(!п\.виден && \(п\.свой \|\| с\.classList\.contains\('is-capped'\)/.test(события));

for (const с of ['chapel', 'keyrack', 'tribunal', 'map-key', 'authority', 'pw-d-legend', 'hud-sti-list'])
  проверить(`${с}: старина, чары и бланк анализа сворачиваются`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
for (const с of ['hud-bt-sheet', 'cover-list', 'hud-v-tickets', 'hud-overheard', 'hud-dream-container', 'hud-dv', 'hud-vp-doors', 'hud-vp-bubbles', 'manor', 'vigil-notes'])
  проверить(`${с}: сворачивается после трёх записей`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
for (const с of ['hud-ved', 'hud-akv', 'hud-hw-notes', 'reads'])
  проверить(`${с}: следы, мелочи самочувствия и каналы монитора сворачиваются`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
for (const с of ['hud-cb-people', 'hud-cb-list'])
  проверить(`${с}: бойцы, раны, оружие и адреналин боя сворачиваются`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
проверить('hud-knw-line: «Кто знает» сворачивается после трёх кружков', /\.hud-knw-line(?![\w-])/.test(все));

for (const с of ['hud-sgrid-names', 'hud-v-names']) проверить(`${с}: имена пилюлями сворачиваются после трёх`, new RegExp('\\.' + с + '(?![\\w-])').test(все));
проверить('hud-prg-pills: симптомы беременности сворачиваются после трёх', /\.hud-prg-pills(?![\w-])/.test(все));

// querySelectorAll с :has в старом WebView бросает ошибку, и не сворачивалось бы ничего.
проверить('в таблице сворачивания нет :has', !/:has\(/.test(все));
проверить('кнопка «Ещё» — и на компьютере', /сКнопкой: true/.test(события));
проверить('изначально свёрнуто: разметка видов не ставит is-cap-open', !/is-cap-open/.test(разметка));
проверить('лишние записи прячутся, пока игрок не раскрыл', /classList\.toggle\('is-cap-hid', !открыт && i > 2\)/.test(события));

console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
