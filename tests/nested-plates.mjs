// hud-manager/tests/nested-plates.mjs
//
// Плашка внутри плашки: фон — цвет темы и стекло (--hud-nest, base.css), а не
// сырой цвет «Плашек» второй раз: на плотных тёмных «Плашках» он давал чёрный лист.
//   node tests/nested-plates.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (ф) => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8');
let всего = 0, провалов = 0;
const проверить = (что, ок, было = '') => { всего++; if (!ок) { провалов++; console.log(`  ✗ ${что}${было ? ' — ' + было : ''}`); } };

for (const ф of fs.readdirSync(path.join(КОРЕНЬ, 'css')).filter(ф => /^decor-.*\.css$/.test(ф))) {
  const сырые = читать('css/' + ф).split('\n').map((с, i) => (с.includes('var(--hud-card-inner-bg') ? i + 1 : 0)).filter(Boolean);
  проверить(`${ф}: вложенные плашки берут --hud-nest`, !сырые.length, 'строки ' + сырые.join(', '));
}

const база = читать('css/base.css');
const nest = (база.match(/--hud-nest:[^;]+;/) || [''])[0];
проверить('--hud-nest берёт акцент темы', nest.includes('var(--hud-accent'));
проверить('--hud-nest берёт цвет «Плашек»', nest.includes('var(--hud-card-inner-color'));
проверить('--hud-nest слушается ползунка «Плашки»', nest.includes('var(--hud-card-inner-alpha'));
проверить('цвет «Плашек» уходит в стили из настроек', читать('index.js').includes("setProperty('--hud-card-inner-color', settings.infoBlockBgStart)"));

const карточка = читать('css/decor-card.css'), стекло = (карточка.match(/\.hud-bs-bat \.bat \.tube \{[^}]+\}/) || [''])[0];
проверить('батарейка: пустая часть прозрачная и в цвет темы', стекло.includes('var(--hud-card-inner-alpha') && стекло.includes('transparent') && стекло.includes('var(--a)'), стекло);
проверить('бланк анализа: на тёмной теме — акцент и ползунок', /:root:not\(\.hud-scheme-light\) \.hud-sti-slip\.dce-slip \{[^}]*--hud-card-inner-alpha[^}]*--hud-accent/.test(читать('css/decor-era.css')));

// «Не знает»: зеркало с машиной, папка под грифом и пазл — в цвет темы.
const плюс = читать('css/views-plus.css'), зеркало = (плюс.match(/^\.hud-vp-blind \{[^}]+\}/m) || [''])[0], крепёж = (плюс.match(/^\.hud-vp-blind-arm \{[^}]+\}/m) || [''])[0];
проверить('слепая зона — стекло темы', зеркало.includes('--bz-zone: var(--hud-nest'), зеркало.slice(0, 80));
проверить('небо и дорога слушаются акцента и ползунка', /--bz-sky:[^;]*--v-acc[^;]*--hud-card-inner-alpha/.test(зеркало) && /--bz-land:[^;]*--v-acc[^;]*--hud-card-inner-alpha/.test(зеркало));
проверить('подпись под зеркалом — стекло темы', крепёж.includes('--glass-sheen') && крепёж.includes('--hud-nest'));
проверить('пазл: дырка в цвет темы и поверх портрета', /\.hole path \{ fill: color-mix\([^;]*--v-acc/.test(плюс) && /\.hud-vp-puzzle-art > svg \{[^}]*z-index: 2/.test(плюс));
проверить('под грифом: лист берёт цвет «Плашек»', /--rd-sheet: color-mix\(in srgb, var\(--v-acc\) 26%, var\(--hud-card-inner-color/.test(плюс));

console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
