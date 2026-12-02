// Стенд видов анализа на ЗППП (render/sti-views.js): бланк (как сейчас),
// чашка Петри, ПЦР-кривые, рецепт — на одних и тех же случаях: средний и
// полный уровень, находка и чисто, цепочка «кто от кого», старина.
// Люди выдуманные. Запуск:
//   node tests/tools/render-sti-stand.mjs
//   node tests/tools/serve.mjs sti-stand.html   (http://127.0.0.1:8765/)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ТУТ = path.dirname(fileURLToPath(import.meta.url));
const КОРЕНЬ = path.resolve(ТУТ, '..', '..');
const В = '?v=' + JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const м = (f) => import('file:///' + path.join(КОРЕНЬ, f).replace(/\\/g, '/') + В);
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.document = { createElement: () => ({ style: {} }), querySelector: () => null, querySelectorAll: () => [], documentElement: { classList: { add() {}, remove() {}, contains: () => false } } };
const чат = Array.from({ length: 20 }, () => ({ swipe_id: 0 }));
globalThis.SillyTavern = { getContext: () => ({ chat: чат, name1: 'Мари', name2: 'Глеб' }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};

const S = await м('settings.js');
const Z = await м('render/sti.js');
const V = await м('render/sti-views.js');
const { СВЕТЛЫЕ_ТЕМЫ, themeVars } = await м('themes.js');

// Люди сцены — как в карточке: соседи со скрытыми полями.
function сцена(дата, ход, ...люди) {
  const список = люди.map(([имя, данные, игрок]) => {
    for (const [к, v] of [['__датаСцены', дата], ['__ходСроков', ход], ...(игрок ? [['__игрок', true]] : [])]) Object.defineProperty(данные, к, { value: v, configurable: true });
    return { имя, данные };
  });
  for (const п of список) Object.defineProperty(п.данные, '__соседи', { value: список, configurable: true });
  return список.map(п => п.данные);
}
const секс = (дата, с) => `dt: ${дата}, 23:10; pr: ${с}; ak: были вместе; en: без защиты`;
const кубики = (...ч) => { let i = 0; Z.задатьСлучайЗППП(() => (i < ч.length ? ч[i++] : 0.99)); };
const D = (д, мес, г = 2027) => Date.UTC(г, мес - 1, д);

// Каждый случай: своё хранилище, свои кубики; на выходе — бланк и строка блока.
const случаи = [];
function случай(имя, режим, эпоха, подготовка) {
  const х = {}; Z.задатьХранилищеЗППП(х);
  Object.assign(S.settings, { stiMode: режим, stiChance: 'real', nsfwPrompt: 'auto', era: эпоха, techLevel: 'auto' });
  const { кто, дата } = подготовка();
  случаи.push({ имя, режим, эпоха, бланк: Z.бланкЗППП(кто, дата), классика: (() => { const [д] = сцена(дм(дата), 19, ['Глеб', { 'Имя': 'Глеб' }], ['Мари', {}, true]); return Z.блокЗППП(кто === 'user' ? д.__соседи[1].данные : д, кто); })() });
}
const дм = (ms) => { const d = new Date(ms); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0') + '.' + d.getUTCFullYear(); };

случай('Средний · одна находка', 'basic', 'modern', () => {
  кубики(0.01, 0.0, 0.2, 0.99);
  Z.блокЗППП(сцена('01.06.2027', 2, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.2027', 'Мари') }], ['Мари', {}, true])[0], 'char:Глеб');
  return { кто: 'char:Глеб', дата: D(3, 6) };
});
случай('Полный · две находки, цепочка', 'full', 'modern', () => {
  // Лера — носитель хламидий и герпеса; Глеб заражается от неё, Мари — от Глеба.
  кубики(0.5, 0.5, 0.5, 0.99, 0.01, 0.0, 0.0, 0.5, 0.0, 0.99, 0.0, 0.99);
  Z.блокЗППП(сцена('01.06.2027', 2, ['Лера', { 'Имя': 'Лера', 'Роль': 'эскорт', 'Последний секс': секс('01.06.2027', 'Глеб') }], ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.2027', 'Лера') }])[0], 'char:Лера');
  кубики(0.5, 0.5, 0.5, 0.99, 0.0, 0.99, 0.0, 0.99);
  Z.блокЗППП(сцена('04.06.2027', 3, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('04.06.2027', 'Мари') }], ['Мари', { 'Последний секс': секс('04.06.2027', 'Глеб') }, true])[1], 'user');
  return { кто: 'user', дата: D(6, 6) };
});
случай('Средний · чисто', 'basic', 'modern', () => {
  кубики(0.99, 0.0, 0.2);
  Z.блокЗППП(сцена('01.06.2027', 2, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.2027', 'Мари') }], ['Мари', {}, true])[0], 'char:Глеб');
  return { кто: 'char:Глеб', дата: D(3, 6) };
});
случай('Полный · чисто (вся панель)', 'full', 'modern', () => {
  кубики(0.5, 0.5, 0.5, 0.99, 0.99);
  Z.блокЗППП(сцена('01.06.2027', 2, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.2027', 'Мари') }], ['Мари', {}, true])[0], 'char:Глеб');
  return { кто: 'char:Глеб', дата: D(3, 6) };
});
случай('Старина · находка', 'basic', 'medieval', () => {
  кубики(0.01, 0.4, 0.2, 0.99);
  Z.блокЗППП(сцена('01.06.1450', 2, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.1450', 'Мари') }], ['Мари', {}, true])[0], 'char:Глеб');
  return { кто: 'char:Глеб', дата: D(3, 6, 1450) };
});
случай('Старина · чисто', 'basic', 'medieval', () => {
  кубики(0.99, 0.0, 0.2);
  Z.блокЗППП(сцена('01.06.1450', 2, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.1450', 'Мари') }], ['Мари', {}, true])[0], 'char:Глеб');
  return { кто: 'char:Глеб', дата: D(3, 6, 1450) };
});
случай('Фэнтези · две находки, цепочка', 'full', 'fantasy-modern', () => {
  кубики(0.5, 0.5, 0.5, 0.99, 0.01, 0.0, 0.0, 0.5, 0.0, 0.99, 0.0, 0.99);
  Z.блокЗППП(сцена('01.06.2027', 2, ['Лера', { 'Имя': 'Лера', 'Роль': 'эскорт', 'Последний секс': секс('01.06.2027', 'Глеб') }], ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.2027', 'Лера') }])[0], 'char:Лера');
  кубики(0.5, 0.5, 0.5, 0.99, 0.0, 0.99, 0.0, 0.99);
  Z.блокЗППП(сцена('04.06.2027', 3, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('04.06.2027', 'Мари') }], ['Мари', { 'Последний секс': секс('04.06.2027', 'Глеб') }, true])[1], 'user');
  return { кто: 'user', дата: D(6, 6) };
});
случай('Фэнтези-старина · чисто', 'basic', 'fantasy-medieval', () => {
  кубики(0.99, 0.0, 0.2);
  Z.блокЗППП(сцена('01.06.1450', 2, ['Глеб', { 'Имя': 'Глеб', 'Последний секс': секс('01.06.1450', 'Мари') }], ['Мари', {}, true])[0], 'char:Глеб');
  return { кто: 'char:Глеб', дата: D(3, 6, 1450) };
});

// Строка блока как в карточке: подпись, кнопка, раскрытый результат.
const строка = (результат, старо) => `<div class="hud-row full-width hud-sti-row"><span class="hud-key"><i class="hud-key-ico" aria-hidden="true"><span>🧫</span></i> ЗППП:</span>`
  + `<div class="hud-sti"><details class="hud-sti-test" open><summary>${старо ? '<i aria-hidden="true">🌿</i>Показаться лекарю' : '<i aria-hidden="true">🧪</i>Сдать анализы'}</summary>${результат}</details></div></div>`;
const открыть = (html) => html.replace('<details class="hud-sti-test"', '<details class="hud-sti-test" open');
const карточка = (тело) => `<div class="mes_text"><div class="hud-os-card no-swipe"><input type="checkbox" class="hud-toggle-input" checked><div class="hud-os-wrapper"><div class="hud-tabs-body"><div class="hud-tab-content active"><div class="hud-body" style="padding:10px">${тело}</div></div></div></div></div></div>`;
const виды = Object.entries(V.ВИДЫ_АНАЛИЗА);
const ряды = случаи.map(с => `<section><h2>${с.имя}${с.эпоха === 'medieval' ? ' <em>(в старине: ступка аптекаря, рушник-оберег, записка лекаря)</em>' : с.эпоха.startsWith('fantasy') ? ' <em>(в фэнтези: око целителя, маятник целителя, свиток зелья)</em>' : ''}</h2><div class="cols">`
  + виды.map(([к, подпись]) => `<div class="col"><h3>${подпись}</h3>${карточка(к === 'slip' ? открыть(с.классика) : строка(V.видАнализаЗППП(с.бланк, к), с.бланк && с.бланк.старо))}</div>`).join('')
  + `</div></section>`).join('\n');

const темы = ['default', ...fs.readdirSync(path.join(КОРЕНЬ, 'css', 'themes')).map(f => f.replace(/\.css$/, '')).filter(т => т !== 'light')];
const пресеты = Object.fromEntries(темы.map(т => [т, themeVars(т)]));
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ЗППП — виды анализа</title>
<link rel="stylesheet" href="../../css/all.css${В}"><link rel="stylesheet" href="../../css/sti-views.css${В}"><link rel="stylesheet" data-t="light" href="../../css/themes/light.css${В}"><link rel="stylesheet" data-t="theme" href="">
<style>body { margin: 0; padding: 12px; background: #2a2730; color: #ddd; font: 13px system-ui, sans-serif; } h2 { margin: 18px 0 6px; font-size: 13px; color: #ccc; } h2 em { font-weight: 400; color: #999; } h3 { margin: 0 0 4px; font-size: 11px; color: #999; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; }
.cols { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--w, 360px), 1fr)); gap: 12px; align-items: start; } .col { min-width: 0; max-width: var(--w, 360px); }
.bar { position: sticky; top: 0; z-index: 5; display: flex; gap: 10px; align-items: center; padding: 6px 0; background: #2a2730; }
.mes_text .hud-tab-content { display: block; opacity: 1 !important; animation: none !important; transform: none !important; } .mes_text .hud-body { height: auto !important; max-height: none !important; }</style></head><body>
<div class="bar"><select id="t">${темы.map(т => `<option>${т}</option>`).join('')}</select><label><input type="checkbox" id="phone"> телефон (255px)</label><span style="color:#999">Анимации — под мышью; на телефоне — касанием.</span></div>
${ряды}
<script>
const светлые = ${JSON.stringify(СВЕТЛЫЕ_ТЕМЫ)}; const пресеты = ${JSON.stringify(пресеты)}; const v = ${JSON.stringify(В)};
const rgba = (hex, a) => { const h = String(hex || '#000').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + ((a ?? 100) / 100) + ')'; };
const выбрать = (id) => { const p = пресеты[id] || {}; const r = document.documentElement.style; r.cssText = '';
  document.documentElement.className = 'hud-theme-' + id + ' hud-glass-frosted' + (светлые.includes(id) ? ' hud-kinds-light hud-scheme-light' : '');
  if (p.textColor) r.setProperty('--hud-text', p.textColor); if (p.accentColor) r.setProperty('--hud-accent', p.accentColor);
  if (p.cardBgStart) r.setProperty('--hud-bg', 'linear-gradient(135deg, ' + rgba(p.cardBgStart, p.cardBgAlpha) + ', ' + rgba(p.cardBgEnd, p.cardBgAlpha) + ')');
  if (p.infoBlockBgStart) r.setProperty('--hud-card-inner-bg', 'linear-gradient(135deg, ' + rgba(p.infoBlockBgStart, p.infoBlockBgAlpha) + ', ' + rgba(p.infoBlockBgEnd, p.infoBlockBgAlpha) + ')');
  document.querySelector('link[data-t=light]').disabled = !светлые.includes(id);
  document.querySelector('link[data-t=theme]').href = id === 'default' ? '' : '../../css/themes/' + id + '.css' + v; };
document.getElementById('t').onchange = (e) => выбрать(e.target.value);
document.getElementById('phone').onchange = (e) => document.body.style.setProperty('--w', e.target.checked ? '255px' : '360px');
// Касание на телефоне: как events.js — вкл/выкл анимации вида.
if (!matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('click', (e) => { const в = e.target.closest('.hud-v'); if (в && !e.target.closest('button')) в.classList.toggle('fx-active'); });
const q = new URLSearchParams(location.search); document.getElementById('t').value = q.get('t') || 'default'; выбрать(document.getElementById('t').value);
if (q.get('phone')) { document.getElementById('phone').checked = true; document.body.style.setProperty('--w', '255px'); }
</script></body></html>`;
fs.writeFileSync(path.join(ТУТ, 'sti-stand.html'), html);
console.log('→ node tests/tools/serve.mjs sti-stand.html  (http://127.0.0.1:8765/)', случаи.map(с => с.имя + ': ' + (с.бланк ? с.бланк.найдено : 'нет бланка')).join(' | '));
