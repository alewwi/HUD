// Кавычки по краям фразы снимаются, а кавычки названия внутри остаются (utils.js, снятьКавычки).
let всего = 0, плохо = 0;
const проверить = (что, ок, д = '') => { всего++; if (!ок) { плохо++; console.log('✗', что, д); } };
globalThis.window = globalThis; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { querySelector: () => null, addEventListener() {}, documentElement: { lang: 'ru', classList: { contains: () => false } } };
const { снятьКавычки: с } = await import('../utils.js?v=' + JSON.parse((await import('node:fs')).readFileSync(new URL('../manifest.json', import.meta.url), 'utf8')).version);
const случаи = [
  ['Юбилей мастерской «Корешок»', 'Юбилей мастерской «Корешок»'], ['«Переплёт» закроют', '«Переплёт» закроют'],
  ['«Переплёт» и «Октябрь»', '«Переплёт» и «Октябрь»'], ['«Говорят, скоро дождь»', 'Говорят, скоро дождь'],
  ['«Говорят, «Переплёт» закроют»', 'Говорят, «Переплёт» закроют'], ['"Rain is coming"', 'Rain is coming'],
  ['"Red" and "Blue"', '"Red" and "Blue"'], ['“Rain”', 'Rain'], ['„Дождь“', 'Дождь'], ['«Оборвалась', 'Оборвалась'], ['Оборвалась»', 'Оборвалась'],
  ["Don't stop", "Don't stop"], ["'Don't stop'", "Don't stop"], ['««Дважды»»', 'Дважды'], ['', ''], [null, ''], [undefined, ''], ['«»', ''], ['«', ''], [42, '42'],
];
for (const [было, стало] of случаи) проверить(String(было), с(было) === стало, с(было));
const t = performance.now(); с('«'.repeat(20000)); с('"'.repeat(20001)); проверить('быстро на странных данных', performance.now() - t < 1000);
console.log(`проверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
