// Дорогие правила CSS и пачка правок ассистента.
// «X:has(…) > :not(.y)» и «X:has(…) > *»: у того, что красим, нет ни класса, ни тега, и браузер
// на любую вставку в страницу сверяет все её элементы. В длинном чате это треть секунды каждый раз.
import { readFileSync, readdirSync } from 'node:fs';
import { раскрыть, разложить, файлыСтилей } from './tools/split-is.mjs';

const корень = new URL('../', import.meta.url);
let всего = 0, плохо = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { плохо++; console.log('✗ ' + что, подробно); } };

// Скобки :has(…) с вложенными — до парной.
function послеHas(с) {
  const i = с.lastIndexOf(':has(');
  if (i < 0) return null;
  let г = 0, k = i + 4;
  for (; k < с.length; k++) { if (с[k] === '(') г++; else if (с[k] === ')' && !--г) break; }
  return с.slice(k + 1);
}
// Запятые верхнего уровня.
function части(с) {
  const out = ['']; let г = 0;
  for (const ch of с) { if (ch === '(') г++; if (ch === ')') г--; if (ch === ',' && !г) out.push(''); else out[out.length - 1] += ch; }
  return out.map(x => x.trim());
}
const дорогой = (с) => { const х = послеHas(с); return !!х && /[\s>+~](?:\*|:not\([^()]*\))$/.test(х.replace(/\s*([>+~])\s*/g, '$1')); };

проверить('узнаёт дорогое', дорогой('.a:has(> .b) > :not(.b)') && дорогой('.a:has(.b) > *') && дорогой('.a:has(.b) *'));
проверить('не придирается', !дорогой('.a:has(> .b) > .c:not(.d)') && !дорогой('.a:not(:has(.b))') && !дорогой('.a > :not(.b)'));

// Голый тег после :has(…) («X:has(.y) > div», «… path»): всё, что стоит после любого :has(), у браузера
// в одном общем списке, и такой тег пересчитывает всю страницу на каждую смену класса у меню Таверны.
const голыйТег = (с) => {
  const х = послеHas(с); if (!х) return false;
  const ровно = х.replace(/\s*([>+~])\s*/g, '$1'); let г = 0, k = ровно.length - 1;
  for (; k >= 0; k--) { const з = ровно[k]; if (з === ')' || з === ']') г++; else if (з === '(' || з === '[') г--; else if (!г && /[\s>+~]/.test(з)) break; }
  if (k < 0) return false;
  const узел = ровно.slice(k + 1);
  return /^[a-z][\w-]*/i.test(узел) && !/[.#[]/.test(узел.replace(/:(?!is\(|where\()[\w-]+\([^()]*(?:\([^()]*\)[^()]*)*\)/g, ''));
};
проверить('узнаёт голый тег', голыйТег('.a:has(> .b) > b') && голыйТег('.a:has(.b :checked) .c path') && голыйТег('.a:has(.b) > div:first-child::after') && голыйТег('.a:has(.b) .c > img'));
проверить('тег с классом не трогает', !голыйТег('.a:has(.b) > b.c') && !голыйТег('.a:has(b)') && !голыйТег('.a:has(.b) :is(.c, .d):not(.e)') && !голыйТег('.a b:has(.c)'));

for (const файл of readdirSync(new URL('css/', корень)).filter(x => x.endsWith('.css'))) {
  const текст = readFileSync(new URL('css/' + файл, корень), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const нашлось = [...текст.matchAll(/([^{}]*:has\([^{}]*)\{/g)].flatMap(m => части(m[1])).filter(с => дорогой(с) || голыйТег(с));
  проверить('без дорогих :has — ' + файл, !нашлось.length, нашлось.join(' | '));
}

// «X :is(.a, .b)» в конце: у списка нет ни класса, ни тега снаружи, и браузер примеряет правило
// к каждому элементу страницы. Раскрывает node tests/tools/split-is.mjs --write (смысл и вес те же).
{
  const раз = (с) => (раскрыть(с) || [с]).join(', ');
  проверить('список равных — в перечень', раз('.x :is(.a, .b)::after') === '.x .a::after, .x .b::after');
  проверить('список разных — с ключом без веса', раз('.x :is(.a > b, .c)') === '.x :where(b):is(.a > b, .c), .x :where(.c):is(.a > b, .c)');
  проверить('с классом снаружи не трогает', раз('.x .a:is(.b, .c)') === '.x .a:is(.b, .c)');
  for (const файл of файлыСтилей()) {
    const { раскрыто } = разложить(readFileSync(файл, 'utf8'));
    проверить('без «:is(…, …)» в конце — ' + файл.replace(/^.*[\\/]css[\\/]/, '') + ' (исправит node tests/tools/split-is.mjs --write)', !раскрыто.length, раскрыто.slice(0, 3).join(' | '));
  }
}

// Чужие правила переписываем на равнозначные (st-css-fix.js).
const правка = readFileSync(new URL('st-css-fix.js', корень), 'utf8');
const { лёгкийСелектор } = await import('../st-css-fix.js?v=' + /settings\.js\?v=([\d.]+)/.exec(правка)[1]);
const QR = '.popup:has(#qr--modalEditor) .popup-content > #qr--modalEditor > #qr--main > h3 + div';
проверить('редактор быстрых ответов — без :has', лёгкийСелектор(QR + ', ' + QR + ':is(.a, .b)') === [QR, QR + ':is(.a, .b)'].join(', ').replaceAll(':has(#qr--modalEditor)', ':not(#hud-st-none)'));
проверить('редактор дальше не назван — не трогаем', лёгкийСелектор('.popup:has(#qr--modalEditor) .popup-content') === '.popup:has(#qr--modalEditor) .popup-content');
проверить('второе условие остаётся', лёгкийСелектор('.popup:has(#qr--modalEditor):has(.x) #qr--modalEditor') === '.popup:has(#qr--modalEditor):has(.x) #qr--modalEditor');
проверить('заметка — по классу', лёгкийСелектор('.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) > div') === '.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) > .assistant_note_title');

// Пачка: правка ассистента и откат выходят до отрисовки, и всё равно сохраняются один раз.
const индекс = readFileSync(new URL('index.js', корень), 'utf8');
const запись = индекс.slice(индекс.indexOf('async function записатьВHUD('), индекс.indexOf('async function записатьВHUD(') + 5000);
const выход = запись.indexOf('if (пачка && (ассистент || безСохранения))');
проверить('в пачке записали — не рисуем', выход > 0 && выход < запись.indexOf('rerenderMessage: true') && запись.indexOf('журналЗаписи.push') < выход);
// Сама пачка — настоящий код из index.js на подставных соседях.
const откуда = индекс.indexOf('  let пачка = null;'), докуда = индекс.indexOf('  async function показатьПачку(п) {');
const стенд = new Function('getStContextSafe', 'сохранитьЧатСейчас', 'показатьПачку', индекс.slice(откуда, докуда)
  + '\nreturn { пачкой, передышка, править: () => { пачка.рисовать = true; }, идёт: () => !!пачка };');
const дело = [];
let открыт = { chatId: 'а', chat: [{}], chatMetadata: {} };
const { пачкой, передышка, править, идёт } = стенд(() => открыт, async () => { дело.push('сохранить'); }, async () => { дело.push('показать'); });
const подождать = () => new Promise(r => setTimeout(r, 60));
проверить('пачка отдаёт итог дела', await пачкой(async () => { await пачкой(async () => править()); await пачкой(async () => править()); return 7; }) === 7);
await подождать();
проверить('две правки — одно сохранение и один показ', дело.join() === 'сохранить,показать', дело.join());
дело.length = 0;
await пачкой(async () => 1); await подождать();
проверить('ничего не менялось — ничего и не делаем', !дело.length, дело.join());
await пачкой(async () => { править(); throw new Error('сбой'); }).catch(() => {}); await подождать();
проверить('сбой посреди пачки: записанное сохранено и показано', дело.join() === 'сохранить,показать' && !идёт(), дело.join());
дело.length = 0;
await пачкой(async () => { await передышка(); править(); await передышка(); дело.push('дальше'); }); await подождать();
проверить('перед паузой сохраняем уже записанное', дело.join() === 'сохранить,дальше,сохранить,показать', дело.join());
дело.length = 0;
await пачкой(async () => { править(); открыт = { chatId: 'б', chat: [{}] }; }); await подождать();
проверить('посреди пачки открыли другой чат — его не пишем и не рисуем', !дело.length, дело.join());
await пачкой(async () => { править(); открыт = { chatId: 'б', chat: [] }; }); await подождать();
проверить('чат грузится заново (лента пуста) — пустое не пишем', !дело.length, дело.join());

console.log(плохо ? `Провалено: ${плохо} из ${всего}` : `✓ дорогие правила CSS и пачка правок\nпроверок: ${всего}, провалов: 0`);
process.exit(плохо ? 1 : 0);
