// Список людей под деревом: до нажатия в карточке — один рисунок, имена — только в раскрытом окне.
// Пилюли людей — цветом своей семьи, тем же номером, что в рисунке.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, set textContent(x) { t = String(x); }, get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, appendChild() {}, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), body: узел(), head: узел(), getElementById: () => null, addEventListener() {} };
globalThis.addEventListener = () => {};
globalThis.SillyTavern = { getContext: () => ({ chat: [] }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const взять = (ф) => import('file:///' + path.join(КОРЕНЬ, ф).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
const { buildFamilyTree } = await взять('render/family-tree.js');
const { списокСемьи } = await взять('render/relations-graph.js');

let всего = 0, провалов = 0;
const проверить = (что, ок) => { всего++; if (!ок) { провалов++; console.log('✗', что); } else console.log('✓', что); };

const связи = [['Марк Грей', 'Ева Грей', 'отец'], ['Вера Волк', 'Глеб Волк', 'мать'], ['Роза Белкина', 'Павел Белкин', 'бывшая жена']].map(([кто, кому, роль]) => ({ кто, кому, роль }));
const д = buildFamilyTree([], [], 'л', { правки: { люди: [], связи } });
const html = списокСемьи(д.данные);
const семьи = [...html.matchAll(/<section data-fb="(\d)">([\s\S]*?)<\/section>/g)];
проверить('каждая семья — своим островком', семьи.length === д.данные.ветки.length && семьи.length === 3);
проверить('каждый человек — одной пилюлей', (html.match(/<li /g) || []).length === д.данные.люди.length);
проверить('цвет семьи тот же, что в рисунке', семьи.every(([, цвет, нутро]) => [...нутро.matchAll(/data-i18n-skip>([^<]+)<\/b><small|<b data-i18n-skip>([^<]+)<\/b>/g)]
  .every(м => new RegExp('hud-fam-node[^>]*data-fb="' + цвет + '" data-node-name="' + (м[1] || м[2])).test(д.svg))));
проверить('имя в подписи не переводится', /бывш[а-я]+ [а-я]+<span data-i18n-skip> · /.test(html));
проверить('пустые данные — пусто', списокСемьи(null) === '' && списокСемьи({ люди: [], ветки: [] }) === '');

// Показывают список только правила раскрытого окна.
const css = ['css/misc.css', 'css/story-views.css'].map(ф => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
const показ = [...css.matchAll(/([^{}]*\.hud-fam-list(?:\.[\w-]+)?)\s*\{([^}]*)\}/g)].filter(м => /display:(?!\s*none)/.test(м[2]));
проверить('правила показа списка нашлись', показ.length >= 4);
проверить('до нажатия имён под деревом нет', показ.every(м => м[1].includes('.is-expanded')));
проверить('в карточке под кроной нет легенды и списка родства', /:not\(\.is-expanded\) \.hud-ft-crown > \.hud-gr-pairs \{ display: none; \}/.test(css));
const события = fs.readFileSync(path.join(КОРЕНЬ, 'events.js'), 'utf8');
проверить('имя в подписи рисунка не переводится', /class="hud-fam-role"[^>]*>бывш[а-я]+ [а-я]+<tspan data-i18n-skip> · [^<]+<\/tspan><\/text>/.test(д.svg));
const безМасштаба = события.indexOf("closest('[data-edit-tree], .hud-fam-pick, .hud-fam-ask')");
проверить('карандаш дерева не меняет масштаб', безМасштаба > 0 && безМасштаба < события.indexOf("const zoomBtn = e.target.closest('.hud-fam-zoom-btn')"));
проверить('окно закрыли — дерево в карточке снова целиком', (события.match(/семьяВКарточке\((?:relGraph|graph)\);/g) || []).length === 2);
проверить('нажатие на человека в свёрнутой кроне открывает окно', /if \(!кронаМала && \(e\.hudГрафСнял/.test(события) && /if \(кронаМала\) e\.hudКронаОткрыта = true/.test(события));

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
