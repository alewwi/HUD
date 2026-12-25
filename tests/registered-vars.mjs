// Переменные, объявленные через @property как число, во всём HUD — только числа.
// «--sw:#6fa8dc» или «--k:60%» браузер молча отбрасывает: у малыша годами
// стояли пустые кружки цвета глаз, а в доставке — пустые образцы товара.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const КОРЕНЬ = join(dirname(fileURLToPath(import.meta.url)), '..');
const файлы = (папка, вложенно) => readdirSync(папка).flatMap(и => {
  const п = join(папка, и);
  if (statSync(п).isDirectory()) return вложенно ? файлы(п, true) : [];
  return /\.(js|css)$/.test(и) ? [п] : [];
});
const все = [...файлы(join(КОРЕНЬ, 'css'), true), ...файлы(join(КОРЕНЬ, 'render'), true), ...файлы(КОРЕНЬ, false)]
  .map(п => [п.slice(КОРЕНЬ.length + 1).replace(/\\/g, '/'), readFileSync(п, 'utf8')]);

const числовые = new Set();
for (const [, текст] of все) for (const m of текст.matchAll(/@property\s+--([\w-]+)\s*\{\s*syntax:\s*['"]<number>['"]/g)) числовые.add(m[1]);

// Качание яблок на семейном древе: значение в секундах не доходит, древо не
// качается. Оставлено как есть — Саша просила древо не трогать.
const ИЗВЕСТНОЕ = new Set(['render/views-story.js --sw']);

let плохо = 0, проверено = 0;
const имена = [...числовые].join('|');
for (const [имя, текст] of все) {
  for (const m of текст.matchAll(new RegExp('(?<![\\w-])--(' + имена + ')\\s*:\\s*((?:\\$\\{[^}]*\\}|[^;}"\'`\\n])+)', 'g'))) {
    проверено++;
    const значение = m[2].trim();
    const единица = /(?:\}|\d)(?:px|%|deg|turn|m?s|r?em|v[wh])\b|(?:\}|\d)%|#[0-9a-f]{3}/i.test(значение) || /цвет|color|ОБРАЗЦ/i.test(значение);
    if (!единица || ИЗВЕСТНОЕ.has(имя + ' --' + m[1])) continue;
    плохо++;
    console.log('  ✗ ' + имя + ': --' + m[1] + ': ' + значение.slice(0, 60) + ' — переменная объявлена числом');
  }
}
if (!числовые.size) { плохо++; console.log('  ✗ не нашлось ни одной числовой @property'); }
console.log((плохо ? 'Есть ошибки: ' + плохо : 'Числовые переменные чистые') + ` (${числовые.size} переменных, ${проверено} мест)`);
console.log(`проверок: ${проверено}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
