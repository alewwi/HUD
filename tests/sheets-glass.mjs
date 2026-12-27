// hud-manager/tests/sheets-glass.mjs
//
// Листы видов — стекло в цвете темы: плотность из общих переменных, на светлых
// темах остаётся бумага, буквы и печати плотные. Без модели: node tests/sheets-glass.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (f) => fs.readFileSync(path.join(КОРЕНЬ, f), 'utf8').replace(/\r\n/g, '\n');
let проб = 0, провалов = 0;
const проверить = (что, ок) => { проб++; if (!ок) { провалов++; console.log('✗', что); } };
const база = читать('css/base.css');
for (const v of ['--hud-sheet-c', '--hud-sheet-a', '--hud-sheet-b']) проверить(`base.css: есть ${v}`, база.includes(v + ':'));
проверить('лист берёт акцент темы', /--hud-sheet-c:[^;]*--hud-accent/.test(база));
for (const v of ['a', 'b']) проверить(`--hud-sheet-${v} слушается ползунка «Плашки»`, new RegExp(`--hud-sheet-${v}:[^;]*--hud-card-inner-alpha`).test(база));
for (const f of ['misc', 'views-plus', 'views-fields', 'views', 'views-trio', 'story-views', 'diary-views', 'dream-views', 'duel', 'sti-views', 'views-scenes']) {
  const s = читать(`css/${f}.css`), и = s.indexOf('Листы видов — стекло на тёмных темах'), к = s.indexOf('конец листов');
  проверить(`${f}.css: раздел стеклянных листов цел`, и > 0 && к > и);
  const кусок = s.slice(и, к);
  проверить(`${f}.css: листы полупрозрачны`, /--hud-sheet-|--glass-sheen|--hud-nest/.test(кусок));
  проверить(`${f}.css: светлая тема не задета`, кусок.split('\n').filter(x => /\{/.test(x)).every(x => /hud-scheme-light|^\s*[@}/]|^\s*\/\*/.test(x)));
}
// Ярлык связи в «Записной книжке» — рамка и буквы, без плашки.
проверить('ярлык связи прозрачный', /\.hud-rl-book \.entry \.tag:not\(#_\) \{ background: none !important/.test(читать('css/story-views.css')));
// Даты под луной — лесенкой: каждая уже предыдущей.
const луна = читать('css/views-plus.css').match(/@container hud-moon[\s\S]*?\n\}/)?.[0] || '';
const ширины = [...луна.matchAll(/li(?::nth-child\([^)]*\))? \{[^}]*?width: (\d+)%/g)].map(x => +x[1]);
проверить('лесенка дат под луной убывает', ширины.length === 5 && ширины.every((w, i) => !i || w < ширины[i - 1]));
console.log(`проверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
