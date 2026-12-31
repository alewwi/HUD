// tests/card-heights.mjs
//
// Высоты вкладок, «Памяти» и телефона стоят на самих блоках (card-heights.js), а не на
// <html>: иначе каждая правка высоты пересчитывает стили всей страницы. И живой пример
// размеров (size-preview.js) не тяжелее, чем должен быть.

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (f) => fs.readFileSync(path.join(КОРЕНЬ, f), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, провалов = 0;
const проверить = (имя, да, что = '') => { всего++; if (!да) провалов++; console.log((да ? '✓ ' : '✗ ') + имя + (да ? '' : ' — ' + что)); };

// Лист стилей понарошку.
const правило = () => ({ style: { м: new Map(), setProperty(к, з) { this.м.set(к, з); }, removeProperty(к) { this.м.delete(к); }, getPropertyValue(к) { return this.м.get(к) || ''; } } });
const листы = [];
globalThis.document = {
  head: { append(л) { л.isConnected = true; листы.push(л); } },
  createElement: () => { const л = { isConnected: false, textContent: '' }; л.sheet = { get cssRules() { return (л.правила ||= (л.textContent.match(/\{\}/g) || []).map(правило)); } }; return л; },
};
const { БЛОКИ_ВКЛАДОК, КОМУ, задатьВысоту, высотаСейчас } = await import(pathToFileURL(path.join(КОРЕНЬ, 'card-heights.js')).href);

проверить('снять то, чего нет, — «ничего не поменялось»', задатьВысоту('--hud-tab-max-height', '') === false);
проверить('новое число — поменялось, то же самое — нет', задатьВысоту('--hud-tab-max-height', '540px') === true && задатьВысоту('--hud-tab-max-height', '540px') === false && высотаСейчас('--hud-tab-max-height') === '540px');
проверить('у каждой высоты своё правило', задатьВысоту('--hud-phone-h', '700px') && высотаСейчас('--hud-phone-h') === '700px' && высотаСейчас('--hud-phone-h-narrow') === '' && листы.length === 1);
проверить('сняли — работает стандартная из CSS', задатьВысоту('--hud-tab-max-height') === true && высотаСейчас('--hud-tab-max-height') === '');
проверить('незнакомое имя не ставится', задатьВысоту('--zz', '1px') === false);
листы[0].isConnected = false;
проверить('лист убрали чужие руки — заводится новый, с прежними числами', задатьВысоту('--hud-tab-max-height', '500px') === true && листы.length === 2 && высотаСейчас('--hud-phone-h') === '700px' && высотаСейчас('--hud-tab-max-height') === '500px');

const база = читать('css/base.css'), широко = читать('css/wide.css'), инд = читать('index.js'), телефон = читать('render/phone-settings.js');
for (const имя of [...Object.keys(КОМУ), '--hud-tab-full', '--hud-tab-min'])
  проверить(`${имя}: не наследуется`, база.includes(`@property ${имя} { syntax: "*"; inherits: false; }`));
проверить('список блоков в css/base.css и css/wide.css — тот же', база.includes(`${БЛОКИ_ВКЛАДОК} {\n  --hud-tab-full:`)
  && (() => { const список = (широко.match(/([^{}]*)\{ --hud-tab-max-height:/) || ['', ''])[1]; return БЛОКИ_ВКЛАДОК.split(', ').every(б => список.includes(`.hud-card-wide ${б}`)); })());

// Раз переменные не наследуются, читать их может только блок из списка.
const свои = (имя) => (КОМУ[имя] || БЛОКИ_ВКЛАДОК).split(', ');
const чужие = [];
for (const файл of fs.readdirSync(path.join(КОРЕНЬ, 'css'), { recursive: true }).filter(ф => String(ф).endsWith('.css'))) {
  const css = читать(path.join('css', String(файл))).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, селектор, тело] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const [, имя] of тело.matchAll(/var\((--hud-(?:tab-max-height|memory-max-height|tab-full|tab-min|phone-h|phone-h-narrow))\b/g)) {
      // Последнее звено селектора — тот, кого правило красит.
      const конец = селектор.trim().replace(/::[\w-]+/g, '').split(/\s*>\s*|\s+(?![^(]*\))/).pop();
      const список = свои(имя), звенья = конец.startsWith(':is(') ? конец.slice(4, -1).split(',') : [конец];
      for (const з of звенья) if (!список.some(к => (з.match(/\.[\w-]+/g) || []).includes(к))) чужие.push(`${файл}: ${з.trim()} читает ${имя}`);
    }
  }
}
проверить('высоты читают только блоки из списка', !чужие.length, [...new Set(чужие)].join(' | '));
проверить('на <html> эти переменные никто не пишет', !/setProperty\(\s*'--hud-(?:tab-max-height|memory-max-height|phone-h)/.test(инд + телефон) && !/documentElement\.style\.setProperty\(в\.имя/.test(телефон));

проверить('своя высота помечена атрибутом, а не классом <html>', /toggleAttribute\('data-hud-tab-h', высотаВкладок\)/.test(инд) && !/\.hud-tab-h\b/.test(база + широко) && база.includes(':root[data-hud-tab-h] ') && широко.includes(':not([data-hud-tab-h])'));

// Живой пример — ещё одна карточка HUD: вкладки по требованию, без анимаций, убирается за собой.
const пример = читать('size-preview.js'), окно = читать('customize.js'), стиль = читать('css/settings-friendly.css');
const сборка = окно.slice(окно.indexOf('export function карточкаПримера('), окно.indexOf('function собратьВкладкуПримера('));
проверить('пример: при сборке карточки вкладки не строятся', сборка.length > 200 && /ждут\[вид\] = заготовки\[место\.id\]/.test(сборка) && !/заготовки\[место\.id\]\(\)/.test(сборка));
проверить('пример: вкладку строим, когда её открыли', /\.hud-tab-lazy\[data-sz-tab=/.test(пример) && /вкладкаПримера\(нужна\)/.test(пример));
проверить('пример: данные стоят только на время сборки вкладки', /function собратьВкладкуПримера\([\s\S]{0,600}?finally \{[^}]*снятьПример\(\); \}/.test(окно));
проверить('пример: анимации сняты, их кадр остался', /if \(!проба \|\| !одета\) \{ замереть\(карта\); одеть\(дев\); \}/.test(пример) && /узел\.style\.setProperty\('animation', 'none', 'important'\)/.test(пример));
проверить('пример: идущее появление доводится до конца, а не замирает прозрачным', пример.indexOf("а.playState === 'running') { try { а.finish(); }") > 0 && пример.indexOf('а.finish()') < пример.indexOf('const кадр = new Map()'));
проверить('пример: у ::before и ::after кадр тоже остаётся', /data-sz-still="\$\{узел\.dataset\.szStill\}"\]\$\{псевдо\}/.test(пример));
проверить('пример: слои впрок не держим', /\.hud-sz-card :is\(\.hud-os-card, \.hud-os-card \*\)::after \{ transition: none !important; will-change: auto !important; \}/.test(стиль));
{
  const { имяВCSS } = await import(pathToFileURL(path.join(КОРЕНЬ, 'size-preview.js')).href);
  const пары = { opacity: 'opacity', strokeDashoffset: 'stroke-dashoffset', webkitMaskSize: '-webkit-mask-size', WebkitMaskSize: '-webkit-mask-size', cssOffset: 'offset', backgroundPositionX: 'background-position-x', '--hud-X': '--hud-X' };
  проверить('имена свойств из кадров анимации', Object.entries(пары).every(([а, б]) => имяВCSS(а) === б), JSON.stringify(Object.keys(пары).map(имяВCSS)));
}
проверить('пример: оформление ставится до вставки карточки', пример.indexOf("одеть(блок.querySelector('.hud-sz-dev'));") > 0 && пример.indexOf("одеть(блок.querySelector('.hud-sz-dev'));") < пример.indexOf('место.innerHTML = готово.html'));
проверить('пример: закрыли раздел или настройки — карточки нет', /раз >= 15 \|\| !блок\.getClientRects\(\)\.length\) убрать\(\)/.test(пример) && /if \(раздел\.open\) пора = setTimeout\(ждать, 1000, 1\); else убрать\(\);/.test(пример));

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
if (провалов) process.exit(1);
