// hud-manager/tests/lore-share.mjs
//
// Лорбуки окон HUD (render/lore-share.js): выбранные книги уходят модели
// целиком, без предела символов. Раньше текст резался на 40 тысячах: большая
// первая книга съедала всё, и вторая не доходила. Без модели: node tests/lore-share.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const { записиКниг, лорТекстом } = await import('file:///' + ROOT + 'render/lore-share.js?v=' + v);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 300)); } else console.log('✓', что); };

const большая = { name: 'Большая', entries: Array.from({ length: 30 }, (_, i) => 'а'.repeat(7000 + i) + ' конец ' + i) }; // ~210 тыс.
const малая = { name: 'Малая', entries: ['Короткая запись про праздник урожая.', { uid: 2, content: 'Вторая короткая запись.' }] };

{
  const т = лорТекстом([большая, малая]);
  проверить('обе книги целиком, без предела', т.includes('## Большая') && т.includes('конец 29') && т.includes('## Малая') && т.includes('Вторая короткая запись.'), т.length);
  проверить('ни одна запись не обрезана', большая.entries.every(e => т.includes(e)) && т.length > 210000, т.length);
}
{
  проверить('записи-объекты — их текстом, без «[object Object]»', !/object Object/.test(лорТекстом([малая])));
  проверить('пустые книги и записи — прочь', записиКниг([{ name: 'П', entries: [] }, { name: 'Q', entries: ['  ', 'x', null] }, null]).map(к => к.name + к.entries.length).join() === 'Q1');
  проверить('без книг — пустой текст', лорТекстом([]) === '' && лорТекстом(null) === '');
  проверить('книги в порядке выбора', лорТекстом([малая, { name: 'Ещё', entries: ['x'] }]) === '## Малая\nКороткая запись про праздник урожая.\n\nВторая короткая запись.\n\n## Ещё\nx');
}
{
  // Ни одно окно не режет лор пределом.
  const окна = ['holiday-gen.js', 'holiday-day.js', 'holiday-prep.js', 'place-gen.js', 'delivery-gen.js'];
  const тексты = окна.map(f => fs.readFileSync(ROOT + 'render/' + f, 'utf8'));
  проверить('все пять окон шлют лор целиком', тексты.every(t => t.includes('лор = лорТекстом(записи);') && !/ЛОР_СИМВОЛОВ/.test(t)), окна.filter((f, i) => !тексты[i].includes('лор = лорТекстом(записи);')).join());
  проверить('и в музыке предела лора нет', !/ПРЕДЕЛ_ЛОРА/.test(fs.readFileSync(ROOT + 'render/music.js', 'utf8')));
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
