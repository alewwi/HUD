// hud-manager/tests/run.mjs
//
// Все тесты разом: node tests/run.mjs   (по одному, как раньше: --serial)
// Запускает каждый файл tests/*.mjs отдельным процессом (у каждого своё
// окружение-заглушка браузера) и собирает итог.
//
// Параллельно, по числу ядер (до 8): подряд набор шёл 7,5 минуты, так — около
// минуты. Файлы друг другу не мешают: в общие файлы пишет только contrast.mjs,
// и то лишь с --update.
// Итог «проверок: N, провалов: M» каждый файл печатает последней строкой. После
// него процесс завершаем сами: в node фоновый поток прогрева истории не
// стартует, и его 20-секундное ожидание (render/carryover.js) держало каждый
// такой файл открытым ещё 20 с после конца проверок.

import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const ПАПКА = path.dirname(fileURLToPath(import.meta.url));
const файлы = fs.readdirSync(ПАПКА).filter(f => f.endsWith('.mjs') && f !== 'run.mjs').sort();
const ПОТОКОВ = process.argv.includes('--serial') ? 1 : Math.max(1, Math.min(8, os.cpus().length - 1));
const ИТОГ = /проверок: \d+, провалов: \d+/g;
const ПОТОЛОК = 180000; // файл без итога дольше трёх минут — завис

function прогнать(f) {
  return new Promise((готово) => {
    const р = spawn(process.execPath, [path.join(ПАПКА, f)], { stdio: ['ignore', 'pipe', 'pipe'] });
    let вывод = '', сами = false, конец = 0;
    const завершить = () => { if (р.exitCode === null) { сами = true; р.kill(); } };
    const сторож = setTimeout(завершить, ПОТОЛОК);
    const читать = (кусок) => {
      вывод += кусок;
      // Итог напечатан — дать дописать хвост и закрыть процесс.
      if (!конец && /проверок: \d+, провалов: \d+\s*$/.test(вывод)) конец = setTimeout(завершить, 300);
    };
    р.stdout.setEncoding('utf8').on('data', читать);
    р.stderr.setEncoding('utf8').on('data', читать);
    р.on('close', (код) => {
      clearTimeout(сторож); clearTimeout(конец);
      const итог = (вывод.match(ИТОГ) || []).pop() || (сами ? 'нет итога: завис дольше трёх минут' : 'нет итога');
      // Закрыли сами после итога — судим по итогу; иначе нужен и код выхода 0.
      const ок = / провалов: 0$/.test(итог) && (код === 0 || сами);
      готово({ f, ок, итог, вывод });
    });
  });
}

const итоги = new Map();
const очередь = [...файлы];
await Promise.all(Array.from({ length: ПОТОКОВ }, async () => {
  while (очередь.length) { const f = очередь.shift(); итоги.set(f, await прогнать(f)); }
}));

let упало = 0;
for (const f of файлы) {
  const { ок, итог, вывод } = итоги.get(f);
  if (!ок) упало++;
  console.log((ок ? '✓ ' : '✗ ') + f.padEnd(22) + итог);
  if (!ок) console.log(вывод.split('\n').filter(s => /✗|Error|at /.test(s)).slice(0, 12).map(s => '    ' + s).join('\n'));
}
console.log(упало ? `\nупало наборов: ${упало}` : '\nвсе наборы прошли');
process.exitCode = упало ? 1 : 0;
