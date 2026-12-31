// HUD одним файлом (build.mjs): сборка свежая, ничего не потеряла и называет исходные места в ошибках.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { чтоСобрано, отпечатокИсходников, подготовить, собрать } from '../build.mjs';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (п) => fs.readFileSync(path.join(КОРЕНЬ, п), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, провалов = 0;
const проверить = (что, ок, ещё = '') => { всего++; if (!ок) { провалов++; console.log('✗ ' + что + (ещё ? ' — ' + ещё : '')); } };

const манифест = JSON.parse(читать('manifest.json')), есть = чтоСобрано();
проверить('манифест грузит сборку', манифест.js === 'build/hud.js?v=' + манифест.version, манифест.js);
проверить('build/hud.js на месте', есть.вид !== 'нет', 'node build.mjs или node build.mjs --dev');
if (есть.вид === 'сборка') проверить('сборка — из этих исходников (node build.mjs, а в рабочей папке — node build.mjs --dev)', есть.версия === манифест.version && есть.отпечаток === отпечатокИсходников());
else if (есть.вид === 'заглушка') проверить('заглушка грузит index.js той же версии', читать('build/hud.js').includes(`import '../index.js?v=${манифест.version}';`));

let acorn = null;
for (const где of [КОРЕНЬ, process.env.SILLYTAVERN_DIR, 'E:/SillyTavern'].filter(Boolean)) {
  try { const т = createRequire(pathToFileURL(path.join(где, 'package.json'))); acorn = createRequire(т.resolve('webpack'))('acorn'); break; } catch (_) { /* дальше */ }
}
if (!acorn) { console.log('Таверны рядом нет — саму сборку не проверяю'); }
else {
  const го = (код, имя = 'render/x.js') => подготовить(код, имя, acorn);
  проверить('свой модуль — без версии', го("import { a } from '../utils.js?v=1.2.3';") === 'import { a } from "../utils.js";');
  проверить('длинный список имён: строк столько же', го("import {\n  a, // что\n  b\n} from './y.js?v=1.2.3';\nf();") === 'import { a, b } from "./y.js";\n\n\n\nf();', JSON.stringify(го("import {\n  a, // что\n  b\n} from './y.js?v=1.2.3';\nf();")));
  проверить('свой модуль по требованию остаётся куском', го("import('./y.js?v=1.2.3')") === 'import("./y.js")');
  проверить('чужой модуль — мимо сборки, от своего адреса', го("import('../../../../world-info.js')") === `import(/* webpackIgnore: true */ new URL('../../../../world-info.js', __hudUrl("render/x.js")).href)`);
  проверить('адрес из переменной — мимо сборки', го('import(путь)') === 'import(/* webpackIgnore: true */ new URL(путь, __hudUrl("render/x.js")).href)');
  проверить('у модуля свой адрес', го("new URL('./a.png', import.meta.url)") === `new URL('./a.png', ({ url: __hudUrl("render/x.js") }).url)`);
  проверить('адрес внутри импорта', го('import(new URL(`./${а}.js`, import.meta.url).href)').includes('new URL(new URL(`./${а}.js`, ({ url: __hudUrl("render/x.js") }).url).href, __hudUrl("render/x.js")).href'));

  const врем = fs.mkdtempSync(path.join(os.tmpdir(), 'hud-build-')), папка = path.join(врем, 'build');
  try {
    await собрать(папка);
    const файлы = fs.readdirSync(папка), тексты = Object.fromEntries(файлы.map(ф => [ф, fs.readFileSync(path.join(папка, ф), 'utf8')]));
    const строки = JSON.parse(/^globalThis\.__hudLines = (.*);$/m.exec(тексты['hud.js'])[1]);
    // Один модуль — в одном месте: вторая копия завела бы свои настройки и свой кэш.
    const где = {};
    for (const [ф, карта] of Object.entries(строки)) for (const [, м] of карта) if (м) (где[м] ||= []).push(ф);
    // В нескольких кусках можно только самостоятельному модулю: его сборщик заводит один раз по имени.
    const двойные = Object.entries(где).filter(([м, ф]) => ф.length > 1 && !ф.every(x => тексты[x].split('\n').some(с => с.trim() === `"./${м}"`)));
    проверить('каждый модуль собран один раз', !двойные.length, JSON.stringify(двойные.slice(0, 3)));
    проверить('модулей не меньше трёх сотен', Object.keys(где).length > 300, String(Object.keys(где).length));
    for (const м of ['index.js', 'settings.js', 'render/life.js', 'hud-errors.js']) проверить(м + ' — в главном файле', где[м]?.[0] === 'hud.js');
    for (const м of ['prompt.js', 'settings-ui.js', 'customize.js', 'assistant-actions.js', 'i18n-en.js']) проверить(м + ' — отдельно, по требованию', где[м] && где[м][0] !== 'hud.js', String(где[м]));
    // Части по требованию: без «./» браузер их не находит — ни настроек, ни «Кастомизации».
    проверить('адрес частей — рядом с главным файлом', /__webpack_require__\.p = "\.\/"/.test(тексты['hud.js']), (/__webpack_require__\.p = .*/.exec(тексты['hud.js']) || ['нет'])[0]);
    const имена = [...тексты['hud.js'].matchAll(/__webpack_require__\.e\((?:\/\*[^*]*\*\/ ?)?"([\w-]+)"\)/g)].map(м => м[1]);
    проверить('каждая часть, которую зовут, лежит в папке', имена.length > 20 && имена.every(и => файлы.includes(и + '.js')), имена.filter(и => !файлы.includes(и + '.js')).join(', ') || String(имена.length));
    // Номер строки сборки → строка исходника.
    let сверено = 0; const мимо = [];
    for (const [ф, карта] of Object.entries(строки)) {
      const с = тексты[ф].split('\n');
      карта.forEach(([н, м], i) => {
        if (!м) return;
        const исх = читать(м).split('\n'), до = карта[i + 1]?.[0] ?? с.length;
        for (let k = н - 1; k < до - 1; k++) {
          const г = /^\s*(?:async )?function ([\wа-яёА-ЯЁ]+)\(/.exec(с[k] || '');
          if (!г || исх.filter(x => new RegExp(`function ${г[1]}\\(`).test(x)).length !== 1) continue;
          сверено++;
          if (!(исх[k - н + 1] || '').includes(`function ${г[1]}(`)) мимо.push(`${м}:${k - н + 2} ${г[1]}`);
        }
      });
    }
    проверить('номера строк ведут в исходник', сверено > 2000 && !мимо.length, `сверено ${сверено}, мимо ${мимо.length}: ${мимо.slice(0, 4).join(', ')}`);
    проверить('без import.meta у модулей и без версий в адресах кусков', !/import\.meta(?!\.url)/.test(тексты['hud.js']) && (тексты['hud.js'].match(/import\.meta\.url/g) || []).length <= 3, String((тексты['hud.js'].match(/import\.meta\.url/g) || []).length));
    // Отчёт об ошибке: место в сборке → исходный файл.
    const { местаКода } = await import('../hud-errors.js?v=' + манифест.version);
    globalThis.__hudLines = { 'hud.js': [[10, 'index.js'], [90, ''], [100, 'render/life.js'], [200, '']] };
    const основа = new URL('../', import.meta.url).href;
    проверить('ошибка называет исходный файл', местаКода(`at f (${основа}build/hud.js?v=1:120:5)\nat g (${основа}build/hud.js?v=1:14:5)`).join() === 'render/life.js:21,index.js:5', местаКода(`at f (${основа}build/hud.js?v=1:120:5)`).join());
    проверить('служебный код сборщика не приписан чужому файлу', местаКода(`at f (${основа}build/hud.js?v=1:250:5)`).join() === 'build/hud.js:250', местаКода(`at f (${основа}build/hud.js?v=1:250:5)`).join());
    delete globalThis.__hudLines;
    проверить('без карты — как есть', местаКода(`at f (${основа}build/hud.js?v=1:120:5)`).join() === 'build/hud.js:120');
  } catch (e) { проверить('сборка проходит', false, String(e.message || e).slice(0, 400)); }
  finally { fs.rmSync(врем, { recursive: true, force: true }); }
}
console.log(провалов ? `Провалено: ${провалов} из ${всего}` : `✓ HUD одним файлом\nпроверок: ${всего}, провалов: 0`);
process.exit(провалов ? 1 : 0);
