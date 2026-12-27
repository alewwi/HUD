// Вес того, что грузится всегда: фоновый поток разбора и английский словарь.
// Поток (parse-worker.js) грузит свою копию модулей. Один импорт из render/* в цепочке разбора —
// и вместо полутора десятков файлов в нём оказывается весь HUD (так и было: 238 модулей, 10 МБ).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const КОРЕНЬ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let всего = 0, плохо = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { плохо++; console.log('✗ ' + что, подробно); } };

const соседи = (файл) => [...fs.readFileSync(файл, 'utf8').matchAll(/^(?:import|export)\b[^;]*?from\s*'(\.[^'?]+)|^import\s*'(\.[^'?]+)/gm)].map(m => path.join(path.dirname(файл), m[1] || m[2]));
function цепочка(...файлы) {
  const было = new Set(), идти = (ф) => { if (было.has(ф)) return; было.add(ф); соседи(ф).forEach(идти); };
  файлы.forEach(ф => идти(path.join(КОРЕНЬ, ф)));
  return [...было];
}
const имена = (с) => с.map(ф => path.relative(КОРЕНЬ, ф).replace(/\\/g, '/'));

const поток = fs.readFileSync(path.join(КОРЕНЬ, 'parse-worker.js'), 'utf8');
const корни = [...поток.matchAll(/import\('\.\/([\w-]+\.js)'/g)].map(m => m[1]);
проверить('модули потока найдены', корни.length >= 4, корни.join());
const вПотоке = имена(цепочка(...корни));
проверить('поток разбора лёгкий: не больше 25 модулей', вПотоке.length <= 25, вПотоке.length + ': ' + вПотоке.join(' '));
const вес = вПотоке.reduce((s, ф) => s + fs.statSync(path.join(КОРЕНЬ, ф)).size, 0);
проверить('поток разбора лёгкий: до мегабайта', вес < 1024 * 1024, Math.round(вес / 1024) + ' КБ');

const сразу = имена(цепочка('index.js'));
проверить('счётчик видит модули HUD', сразу.length > 100, сразу.length);
проверить('английский словарь не грузится сразу', !сразу.includes('i18n-en.js'));
проверить('таблица переводчика не грузится сразу', !сразу.includes('translations/meta.js'));

console.log(`проверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
