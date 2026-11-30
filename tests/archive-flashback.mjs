// hud-manager/tests/archive-flashback.mjs
//
// Флешбэки в архиве (story-time.js → history-analyzer.js, render/archive.js,
// render/archive-trust.js): прошлое — не разрыв посреди линии, а кусок, что
// на линии сюжета стоит раньше настоящего, хотя в чате идёт позже.
// — хронология: дни флешбэка на своей дате с пометкой «прошлое», без даты —
//   «Когда-то раньше» в начале линии, ссылки ведут на настоящее сообщение;
// — «в сюжете прошло N дней» — по настоящему, годы флешбэков отдельно;
// — кривая доверия: точки флешбэка пунктиром на своей дате (левее начала чата
//   или между ходами настоящего), линия настоящего через них не идёт.
// Все имена выдуманы. Без модели: node tests/archive-flashback.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, append() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {}, remove() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'флешбэк', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
Object.assign(settings, { trustLocks: true, trustPermit: 'free', trustPace: false });
const H = await м('history-analyzer.js'), A = await м('render/archive.js'), AT = await м('render/archive-trust.js'), В = await м('story-time.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

const ход = (Dt, tr, L = 'дом') => ({ is_user: false, name: 'Глеб', send_date: Dt, mes: 'Текст хода.\n[HUD]```json\n' + JSON.stringify({ sc: { Dt, T: '20:00', L }, cs: [{ N: 'Глеб', Rl: 'Вера: жена', Tr: `Вера: ${tr}` }], us: { Tr: 'Глеб: 60' } }) + '\n```[/HUD]' });
const игрок = { is_user: true, name: 'Вера', mes: 'Реплика.' };
// Настоящее: 10.01 → 20.01 → 21.01. Флешбэки: 2019 (два хода, ★), «в детстве»
// (без даты) и 15.01 — между ходами настоящего, но позже, чем его написали.
const ходы = [['10.01.2025', 40, 'кафе'], ['20.01.2025', 50], ['03.05.2019', '10 (★ первая встреча)', 'лагерь'], ['04.05.2019', 12, 'лагерь'], ['в детстве', 5, 'двор'], ['15.01.2025', 30, 'вокзал'], ['21.01.2025', 55]];
const чат = [];
for (const [д, т, л] of ходы) { чат.push(игрок); чат.push(ход(д, т, л)); }
контекст.chat = чат;
const карта = В.картаВремени(чат);
проверить('story-time видит флешбэки: 2019, «в детстве», 15.01', [5, 7, 9, 11].every(i => карта[i] && карта[i].прошлое) && [1, 3, 13].every(i => карта[i] && !карта[i].прошлое),
  карта.map((x, i) => x ? `${i}:${x.прошлое ? 'p' : 'n'}` : '').filter(Boolean).join(' '));

const о = await H.analyzeChat(0, чат.length - 1);

// --- Дни сюжета --------------------------------------------------------------------
проверить('«в сюжете прошло» — по настоящему: 10.01–21.01 = 12 дней', о.stats.storyDays === 12, о.stats.storyDays);
проверить('годы флешбэков — отдельно: 2019', JSON.stringify(о.stats.flashbackYears) === '[2019]' && о.stats.flashbacks >= 1, JSON.stringify([о.stats.flashbackYears, о.stats.flashbacks]));
проверить('даты прошлого помечены, у настоящего пометки нет', о.dates.filter(d => d.past).map(d => d.at).join() === '5,7,9,11' && о.dates.filter(d => !d.past).map(d => d.at).join() === '1,3,13', JSON.stringify(о.dates));
проверить('вернулись из флешбэка в тот же дом — не переезд', о.locations.filter(l => !l.past).map(l => l.place).join() === 'кафе,дом', JSON.stringify(о.locations.map(l => [l.at, l.place, l.past || 0])));

// --- Хронология ----------------------------------------------------------------------
{
  const html = A.вкладкаХронологии(о, '');
  const даты = [...html.matchAll(/hud-arc-event is-date">.*?<b>([^<]+)<\/b>/g)].map(m => m[1].replace(/, 20:00$/, ''));
  проверить('сверху новое: 21.01, 20.01, 15.01 (прошлое между), 10.01, 04.05.2019, 03.05.2019, «Когда-то раньше» в начале линии',
    даты.join(' | ') === '21.01.2025 | 20.01.2025 | 15.01.2025 | 10.01.2025 | 04.05.2019 | 03.05.2019 | Когда-то раньше', даты.join(' | '));
  const блоки = html.split('<div class="hud-arc-timeline');
  const прошлых = блоки.filter(б => б.startsWith(' is-past')).length;
  проверить('дни флешбэка — с пометкой «прошлое», настоящее — без', прошлых === 4 && (html.match(/hud-arc-past">прошлое</g) || []).length === 3, `${прошлых} / ${(html.match(/hud-arc-past">прошлое</g) || []).length}`);
  проверить('«Когда-то раньше» — с ходом «в детстве» и местом, сверху новое', /is-someday[\s\S]*двор[\s\S]*в детстве/.test(html));
  проверить('ссылка у даты прошлого — на настоящее сообщение (#5)', /03\.05\.2019[^]*?data-mes="5"/.test(html));
  проверить('шапка: дни по настоящему и «Плюс флешбэки: 2019»', /<b>12<\/b> дней/.test(html) && /Плюс флешбэки: 2019\./.test(html));
}

// --- Кривая доверия -------------------------------------------------------------------
{
  const п = о.trustCurves.find(x => x.a === 'Глеб');
  const л = п && п.lines.find(x => x.from === 'Глеб');
  проверить('линия настоящего — без флешбэка: 40 → 50 → 55', л && л.points.map(т => т.v).join() === '40,50,55', JSON.stringify(л && л.points));
  проверить('пик, минимум и «сейчас» — по настоящему', л && л.stats.low.v === 40 && л.stats.peak.v === 55 && л.stats.now === 55, JSON.stringify(л && л.stats));
  проверить('флешбэк — своим рядом, с датой, потоком и ★', л && л.past && л.past.map(т => т.v).join() === '10,12,5,30' && л.past[0].star && л.past[2].someday && Number.isFinite(л.past[0].t),
    JSON.stringify(л && л.past));
  const html = AT.кривыеДоверияHTML(о, 'глеб', (at) => `<a>#${at}</a>`, () => '');
  проверить('пунктир 2019 не тянется к 15.01 через весь график: один кусок слева', (html.match(/class="ln-past is-a"/g) || []).length === 1);
  проверить('пунктир флешбэка и зона «прошлое» слева', /class="ln-past is-a"/.test(html) && /hud-v-tc-axis has-past/.test(html) && /class="sep"/.test(html));
  const лево = [...html.matchAll(/hud-v-tc-m is-past is-a[^"]*" style="left:([\d.]+)%/g)].map(m => +m[1]);
  const зона = +((html.match(/--tc-zone:([\d.]+)%/) || [])[1]);
  const настоящее = [...html.matchAll(/hud-v-tc-m is-now is-a" style="left:([\d.]+)%/g)].map(m => +m[1]);
  проверить('2019 и «в детстве» — левее начала чата, 15.01 — между ходами настоящего', лево.length === 4 && лево.filter(x => x < зона).length === 3 && лево.some(x => x > зона && x < настоящее[0]), JSON.stringify({ лево, зона, настоящее }));
  проверить('у флешбэка своя подпись в подсказке', /03\.05\.2019 · прошлое/.test(html));
}

// --- Ходы летописи (в чате их нет) — по своей дате -------------------------------------
{
  // Тот же чат (та же летопись), но сообщения почищены до двух ходов: остальное
  // архив берёт из летописи с дробным номером. 2019 и «в детстве» — прошлое.
  const короткий = [];
  for (const [д, т] of [['10.01.2025', 40], ['11.01.2025', 45]]) { короткий.push(игрок); короткий.push(ход(д, т)); }
  контекст.chat = короткий;
  const о3 = await H.analyzeChat(0, короткий.length - 1);
  const изЛетописи = о3.dates.filter(d => !Number.isInteger(d.at));
  проверить('летопись: ходы летописи и правда есть', изЛетописи.length >= 4, JSON.stringify(о3.dates.map(d => [d.at, d.date])));
  проверить('летопись: 2019 и «в детстве» — прошлое, 20.01/21.01 — настоящее', изЛетописи.filter(d => /2019|детстве/.test(d.date)).every(d => d.past) && изЛетописи.filter(d => /2[01]\.01\.2025/.test(d.date)).every(d => !d.past),
    JSON.stringify(изЛетописи.map(d => [d.date, d.past || 0])));
  проверить('летопись: длительность — по настоящему (12 дней), не с 2019-го', о3.stats.storyDays === 12 && JSON.stringify(о3.stats.flashbackYears) === '[2019]', JSON.stringify([о3.stats.storyDays, о3.stats.flashbackYears]));
}

// --- Находки ревизии ---------------------------------------------------------------------
const чатИз = (id, ходы2) => { const c = []; for (const х of ходы2) { c.push(игрок); c.push(typeof х === 'function' ? х() : ход(...х)); } Object.assign(контекст, { chat: c, chatId: id, chatMetadata: {} }); return c; };
{
  // Дата из тега <time> после флешбэка — своя, не «прошлое» соседа.
  const c = чатИз('ревизия-1', [['10.01.2025', 40], ['20.01.2025', 50], ['03.05.2019', 10], () => ({ is_user: false, name: 'Глеб', send_date: 't', mes: '<time>21.01.2025, 09:00</time> Утро.' }), ['22.01.2025', 55]]);
  const о4 = await H.analyzeChat(0, c.length - 1);
  const тег = о4.dates.find(d => /21\.01\.2025/.test(d.date));
  проверить('дата из <time> после флешбэка — настоящее', тег && !тег.past, JSON.stringify(о4.dates.map(d => [d.at, d.date, d.past || 0])));
}
{
  // Даты настоящего без года — тот же год, дни не раздуваются до тысяч.
  const c = чатИз('ревизия-2', [['15.03.2025', 40], ['16 марта', 42], ['03.05.2019', 10], ['18 марта', 44]]);
  const о5 = await H.analyzeChat(0, c.length - 1);
  проверить('настоящее без года: 15–18 марта = 4 дня, флешбэк — 2019', о5.stats.storyDays === 4 && JSON.stringify(о5.stats.flashbackYears) === '[2019]', JSON.stringify([о5.stats.storyDays, о5.stats.flashbackYears]));
}
{
  // Отношения из флешбэка («жена тогда») не делают пару сейчас.
  const ходС = (Dt, rlГ, rlА) => () => ({ is_user: false, name: 'Глеб', send_date: Dt, mes: 'Т.\n[HUD]```json\n' + JSON.stringify({ sc: { Dt, T: '20:00', L: 'дом' }, cs: [{ N: 'Глеб', Rl: rlГ, Tr: 'Ада: 40' }, { N: 'Ада', Rl: rlА, Tr: 'Глеб: 40' }] }) + '\n```[/HUD]' });
  const c = чатИз('ревизия-3', [ходС('10.01.2025', 'Ада: соседка', 'Глеб: сосед'), ходС('11.01.2025', 'Ада: соседка', 'Глеб: сосед'), ходС('03.05.2019', 'Ада: жена', 'Глеб: муж')]);
  const о6 = await H.analyzeChat(0, c.length - 1);
  проверить('«жена» во флешбэке — не пара сейчас', !о6.trustCurves.some(п => [п.a, п.b].includes('Ада') && п.kind === 'love'), JSON.stringify(о6.trustCurves.map(п => [п.a, п.b, п.kind])));
}
{
  // Доверие не менялось 10.01–26.01, флешбэк 15–16.01 — между ходами, не у первой точки.
  const c = чатИз('ревизия-4', [['10.01.2025', 40], ['20.01.2025', 40], ['15.01.2025', 30], ['16.01.2025', 31], ['26.01.2025', 40]]);
  const о7 = await H.analyzeChat(0, c.length - 1);
  const html = AT.кривыеДоверияHTML(о7, 'глеб');
  const лево = [...html.matchAll(/hud-v-tc-m is-past is-a[^"]*" style="left:([\d.]+)%/g)].map(m => +m[1]);
  проверить('флешбэк при ровном доверии — между ходами настоящего', лево.length === 2 && лево.every(x => x > 10 && x < 90) && лево[0] !== лево[1], JSON.stringify(лево));
}
{
  // Пара, что была только во флешбэке, не пропадает.
  const ходД = (Dt) => () => ({ is_user: false, name: 'Глеб', send_date: Dt, mes: 'Т.\n[HUD]```json\n' + JSON.stringify({ sc: { Dt, T: '20:00', L: 'дом' }, cs: [{ N: 'Глеб', Rl: 'Вера: жена', Tr: Dt === 'в детстве' ? 'Вера: 70' : 'Вера: 40' }] }) + '\n```[/HUD]' });
  const c = чатИз('ревизия-5', [ходД('в детстве'), ходД('в детстве')]);
  const о8 = await H.analyzeChat(0, c.length - 1);
  const html = AT.кривыеДоверияHTML(о8, '');
  проверить('пара только во флешбэке — карточка с «только во флешбэке»', о8.trustCurves.length === 1 && /только во флешбэке/.test(html) && !/NaN|Infinity/.test(html), JSON.stringify(о8.trustCurves.map(п => п.lines.map(л => [л.points.length, (л.past || []).length]))));
  проверить('только флешбэки — понятная шапка хронологии', /только флешбэки/.test(A.вкладкаХронологии(о8, '')));
}

{
  // Дни — календарные: поздний вечер первого дня → утро последнего.
  const ходВ = (Dt, T) => () => ({ is_user: false, name: 'Глеб', send_date: Dt + T, mes: 'Т.\n[HUD]```json\n' + JSON.stringify({ sc: { Dt, T, L: 'дом' }, cs: [{ N: 'Глеб', Tr: 'Вера: 40' }] }) + '\n```[/HUD]' });
  const c = чатИз('ревизия-6', [ходВ('18.10.2024', '22:18'), ходВ('31.10.2024', '08:45')]);
  const о9 = await H.analyzeChat(0, c.length - 1);
  проверить('18.10 22:18 → 31.10 08:45 — 14 календарных дней', о9.stats.storyDays === 14, о9.stats.storyDays);
}

// --- Без флешбэков — как раньше -------------------------------------------------------
{
  const простой = [];
  for (const [д, т] of [['10.01.2025', 40], ['11.01.2025', 45]]) { простой.push(игрок); простой.push(ход(д, т)); }
  // Свой чат: летопись первого сюда не подмешивается.
  Object.assign(контекст, { chat: простой, chatId: 'без-флешбэков', chatMetadata: {} });
  const о2 = await H.analyzeChat(0, простой.length - 1);
  const html = A.вкладкаХронологии(о2, '');
  проверить('без флешбэков: нет пометок, зоны и строки про флешбэки', !/is-past|Плюс флешбэки/.test(html) && !/has-past|ln-past/.test(AT.кривыеДоверияHTML(о2, '')) && о2.stats.storyDays === 2);
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
