// Весь HUD одним файлом: build/hud.js (и рядом куски, которые грузятся по требованию).
//
// Зачем: 300 с лишним модулей браузер запрашивает по одному, и открытие страницы
// ждёт сервер — на телефоне по сети это секунды. Код тот же самый, просто сложен вместе.
//
//   node build.mjs           — собрать (это делает bump-version.cjs при каждом выпуске)
//   node build.mjs --dev     — рабочая папка: вместо сборки заглушка, которая грузит index.js
//                              отдельными файлами. Правка видна сразу, без пересборки.
//   node build.mjs --check   — свежая ли сборка (код 1 — нет)
//
// Сборщик берётся из самой Таверны (webpack у неё в зависимостях): свой ставить не нужно.
// Каждый модуль внутри помнит свой настоящий адрес, поэтому картинки, стили, переводы и
// наборы значков грузятся оттуда же, откуда и раньше.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const КОРЕНЬ = path.dirname(fileURLToPath(import.meta.url));
const ПАПКА = path.join(КОРЕНЬ, 'build');
const ФАЙЛ = path.join(ПАПКА, 'hud.js');
const МИМО = new Set(['build', 'tests', 'integrations', 'node_modules', 'img', 'docs']);
const косая = (п) => п.replace(/\\/g, '/');

const версия = () => JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;

/** Отпечаток исходников: тексты всех модулей HUD без версии в адресах и без разницы в концах строк. */
export function отпечатокИсходников() {
  const файлы = [];
  (function обойти(д) {
    for (const э of fs.readdirSync(д, { withFileTypes: true })) {
      if (э.name.startsWith('.') || (д === КОРЕНЬ && МИМО.has(э.name))) continue;
      const п = path.join(д, э.name);
      if (э.isDirectory()) обойти(п); else if (э.name.endsWith('.js')) файлы.push(п);
    }
  })(КОРЕНЬ);
  const х = createHash('sha256');
  for (const п of файлы.map(ф => косая(path.relative(КОРЕНЬ, ф))).sort())
    х.update(п + '\n' + fs.readFileSync(path.join(КОРЕНЬ, п), 'utf8').replace(/\r\n/g, '\n').replace(/\?v=[\w.-]+/g, '') + '\n');
  return х.digest('hex').slice(0, 16);
}

/** Что лежит в build/hud.js: { вид: 'нет' | 'заглушка' | 'сборка', версия, отпечаток }. */
export function чтоСобрано() {
  if (!fs.existsSync(ФАЙЛ)) return { вид: 'нет' };
  const начало = fs.readFileSync(ФАЙЛ, 'utf8').slice(0, 400);
  const м = /TavernOS HUD ([\w.-]+), sources ([0-9a-f]+)/.exec(начало);
  return м ? { вид: 'сборка', версия: м[1], отпечаток: м[2] } : { вид: 'заглушка' };
}

function найтиТаверну() {
  for (const откуда of [КОРЕНЬ, process.env.SILLYTAVERN_DIR, 'E:/SillyTavern', 'E:/SillyTavern-release'].filter(Boolean)) {
    try { const т = createRequire(pathToFileURL(path.join(откуда, 'package.json'))); т.resolve('webpack'); return т; } catch (_) { /* дальше */ }
  }
  throw new Error('не нашла webpack: нужна папка SillyTavern с node_modules (путь — в SILLYTAVERN_DIR)');
}

// Заглушку в рабочей папке git не показывает как правку: иначе соседняя сессия увезла бы её в выпуск.
function гит(флаг) {
  try { execFileSync('git', ['update-index', флаг, 'build/hud.js'], { cwd: КОРЕНЬ, stdio: 'ignore' }); } catch (_) { /* не репозиторий или файла в нём ещё нет */ }
}

export function поставитьЗаглушку() {
  fs.mkdirSync(ПАПКА, { recursive: true });
  fs.writeFileSync(ФАЙЛ, `// Рабочая папка: HUD грузится отдельными файлами. Сборка для выпуска — node build.mjs\nimport '../index.js?v=${версия()}';\n`);
  гит('--skip-worktree');
}

/* --- Правка модуля перед сборкой --- */

function обойтиДерево(узел, f) {
  if (!узел || typeof узел.type !== 'string') return;
  f(узел);
  for (const к in узел) {
    const v = узел[к];
    if (Array.isArray(v)) v.forEach(x => обойтиДерево(x, f)); else if (v && typeof v.type === 'string') обойтиДерево(v, f);
  }
}
const безВерсии = (s) => s.replace(/\?v=[\w.-]+$/, '');
const свойМодуль = (s) => /^\.{1,2}\//.test(s);

/** Текст модуля для сборки: свои адреса — настоящие, чужие модули — мимо сборщика. */
export function подготовить(код, имя, acorn) {
  const правки = [], дерево = acorn.parse(код, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
  const внутри = (s) => свойМодуль(s) && !path.posix.normalize(path.posix.join(path.posix.dirname(имя), безВерсии(s))).startsWith('..');
  const свойАдрес = `__hudUrl(${JSON.stringify(имя)})`;
  обойтиДерево(дерево, (у) => {
    if (у.type === 'MetaProperty') правки.push([у.start, у.end, `({ url: ${свойАдрес} })`]);
    else if (/^(?:Import|ExportNamed|ExportAll)Declaration$/.test(у.type) && (у.source || !у.declaration)) {
      if (у.source && !внутри(у.source.value)) throw new Error(`${имя}: статический импорт чужого модуля ${у.source.value}`);
      // Список имён сборщик выбрасывает вместе с переводами строк: выносим их за него,
      // чтобы строка сборки совпадала со строкой исходника.
      const список = код.slice(у.start, у.source ? у.source.start : у.end), строк = код.slice(у.start, у.end).split('\n').length - 1;
      const чистый = список.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').replace(/\s*\n\s*/g, ' ');
      правки.push([у.start, у.end, чистый + (у.source ? JSON.stringify(безВерсии(у.source.value)) + ';' : '') + '\n'.repeat(строк)]);
    } else if (у.type === 'ImportExpression') {
      const и = у.source;
      if (и.type === 'Literal' && внутри(String(и.value))) правки.push([и.start, и.end, JSON.stringify(безВерсии(и.value))]);
      else {
        правки.push([и.start, и.start, '/* webpackIgnore: true */ new URL(']);
        правки.push([и.end, и.end, `, ${свойАдрес}).href`]);
      }
    }
  });
  let out = код;
  правки.map((п, i) => [...п, i]).sort((a, b) => b[0] - a[0] || b[3] - a[3]).forEach(([н, к, т]) => { out = out.slice(0, н) + т + out.slice(к); });
  return out;
}

// Комментарии — в пробелы, переводы строк на месте: номера строк в ошибках остаются верными.
function безКомментариев(код, acorn) {
  const к = [];
  acorn.parse(код, { ecmaVersion: 'latest', sourceType: 'module', onComment: (блок, текст, н, кон) => к.push([н, кон]) });
  let out = '', от = 0;
  for (const [н, кон] of к) { out += код.slice(от, н) + (код.slice(н, кон).replace(/[^\n]+/g, '') || ' '); от = кон; }
  return (out + код.slice(от)).replace(/[ \t]+$/gm, '');
}

// Метка первой строки модуля: сборщик ставит перед текстом свои строки, и сколько их — заранее не знаем.
const метка = (имя) => `/*@hud ${имя}@*/`;
const КОНЕЦ = '\n/*@hud @*/\n';
/** Где в файле начинается какой модуль: [[строка, 'render/life.js'], …]; '' — дальше код самого сборщика. */
function картаСтрок(код) {
  const out = [];
  код.split('\n').forEach((с, i) => {
    for (const м of с.matchAll(/\/\*@hud ([\w./-]*) ?@\*\//g)) out.push([i + 1, м[1]]);
  });
  return out;
}

/** Собрать. куда — другая папка (проверка tests/build-one-file.mjs): рабочую не трогаем. */
export async function собрать(куда = ПАПКА) {
  const Т = найтиТаверну(), webpack = Т('webpack'), acorn = createRequire(Т.resolve('webpack'))('acorn');
  const вер = версия(), отпечаток = отпечатокИсходников(), новая = куда + '.new';
  fs.rmSync(новая, { recursive: true, force: true });
  // Исходник каждого модуля отдаём сборщику уже с правками.
  const Правки = class {
    apply(c) {
      c.hooks.compilation.tap('hud', (к) => {
        webpack.NormalModule.getCompilationHooks(к).readResource.for(undefined).tapAsync('hud', (ctx, cb) => {
          try {
            const имя = косая(path.relative(КОРЕНЬ, ctx.resourcePath));
            cb(null, Buffer.from(метка(имя) + подготовить(fs.readFileSync(ctx.resourcePath, 'utf8').replace(/\r\n/g, '\n'), имя, acorn) + КОНЕЦ));
          } catch (e) { cb(e); }
        });
      });
    }
  };
  const итог = await new Promise((ok, no) => webpack({
    mode: 'production', context: КОРЕНЬ, entry: './index.js', target: ['web', 'es2022'], devtool: false, cache: false, parallelism: 3,
    output: { path: новая, filename: 'hud.js', chunkFilename: '[name].js?v=' + вер, module: true, publicPath: './', library: { type: 'module' }, pathinfo: false },
    experiments: { outputModule: true }, performance: { hints: false },
    module: { parser: { javascript: { importMeta: false, url: false, worker: false } } },
    optimization: { minimize: false, moduleIds: 'named', chunkIds: 'named', concatenateModules: true },
    plugins: [new Правки()],
  }, (e, st) => (e ? no(e) : ok(st))));
  const отчёт = итог.toJson({ all: false, errors: true, warnings: true });
  if (отчёт.errors.length || отчёт.warnings.length) {
    fs.rmSync(новая, { recursive: true, force: true });
    throw new Error([...отчёт.errors, ...отчёт.warnings].slice(0, 5).map(x => (x.moduleName || '') + ' ' + x.message).join('\n'));
  }
  const строки = {};
  for (const имя of fs.readdirSync(новая)) {
    const п = path.join(новая, имя), код = fs.readFileSync(п, 'utf8');
    const главный = имя === 'hud.js';
    // Первая строка — шапка; она же сдвигает номера, поэтому карта — по готовому тексту.
    const шапка = главный ? `/* TavernOS HUD ${вер}, sources ${отпечаток}. Built from index.js by build.mjs - edit the sources, not this file. */ const __hudUrl = (n) => new URL('../' + n + new URL(import.meta.url).search, import.meta.url).href;` : '/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */';
    строки[имя] = картаСтрок(шапка + '\n' + код);
    // Кускам адрес модуля нужен тот же: берут его у главного файла.
    const общее = главный ? 'globalThis.__hudUrl = __hudUrl;' : 'const __hudUrl = globalThis.__hudUrl;';
    fs.writeFileSync(п, шапка + ' ' + общее + '\n' + безКомментариев(код, acorn));
  }
  // Карта строк — чтобы отчёт об ошибке называл исходный файл (hud-errors.js), а не hud.js.
  fs.appendFileSync(path.join(новая, 'hud.js'), `\nglobalThis.__hudLines = ${JSON.stringify(строки)};\n`);
  for (const имя of fs.readdirSync(новая)) acorn.parse(fs.readFileSync(path.join(новая, имя), 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' });
  // Старую сборку убираем, только когда новая готова целиком.
  fs.rmSync(куда, { recursive: true, force: true });
  fs.renameSync(новая, куда);
  if (куда === ПАПКА) гит('--no-skip-worktree');
  const файлы = fs.readdirSync(куда);
  return { файлов: файлы.length, вес: файлы.reduce((n, ф) => n + fs.statSync(path.join(куда, ф)).size, 0), главный: fs.statSync(path.join(куда, 'hud.js')).size, отпечаток };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const с = чтоСобрано(), свежая = с.вид === 'сборка' && с.версия === версия() && с.отпечаток === отпечатокИсходников();
    console.log(с.вид === 'заглушка' ? 'рабочая папка: HUD грузится отдельными файлами' : свежая ? 'сборка свежая' : 'сборка устарела: node build.mjs');
    process.exit(свежая ? 0 : 1);
  } else if (process.argv.includes('--dev')) { поставитьЗаглушку(); console.log('рабочая папка: HUD грузится отдельными файлами'); }
  else собрать().then(и => console.log(`собрано: файлов ${и.файлов}, ${(и.вес / 1048576).toFixed(1)} МБ, главный ${(и.главный / 1048576).toFixed(1)} МБ`),
    // Не собралось — заглушка: HUD всё равно откроется, просто по-старому.
    e => { console.error('Не собралось, оставляю загрузку отдельными файлами:\n' + (e.stack || e)); поставитьЗаглушку(); process.exit(1); });
}
