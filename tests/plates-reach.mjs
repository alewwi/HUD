// hud-manager/tests/plates-reach.mjs
//
// «Плашки» и «Цвет текста» из «Кастомизации» доходят до видов: общая
// поверхность видов несёт подложку плашек (--hud-nest), карточки спутников —
// тоже, а мелкие подписи не остаются цвета Таверны.
// Без модели: node tests/plates-reach.mjs
import { readFileSync, readdirSync } from 'node:fs';
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 200)); } };
const папки = ['../css/', '../css/themes/'];
const файлы = папки.flatMap(п => readdirSync(new URL(п, import.meta.url)).filter(f => f.endsWith('.css')).map(f => [п.slice(3) + f, readFileSync(new URL(п + f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')]));
let поверхностей = 0;
for (const [имя, т] of файлы) {
  for (const м of т.matchAll(/--v-surf:\s*([^;}]+)/g)) { поверхностей++; проверить(`${имя}: --v-surf несёт подложку плашек последним слоем`, /var\(--hud-nest(?:, transparent)?\)\s*$/.test(м[1]), м[1]); }
  // У поверхности последний слой — цвет: в background-image он недопустим, и фон пропал бы целиком.
  for (const м of т.matchAll(/background-image:\s*([^;}]*(?:--v-surf|--hud-nest)[^;}]*)/g)) проверить(`${имя}: поверхность не в background-image`, false, м[0]);
  for (const м of т.matchAll(/background:\s*([^;}]*var\(--v-surf\)[^;}]*)/g)) проверить(`${имя}: после поверхности слоёв нет`, /var\(--v-surf\)(?:\s*!important)?\s*$/.test(м[1]), м[0]);
  for (const к of ['.hud-pet', '.hud-pet2', '.hud-tama']) for (const м of т.matchAll(new RegExp(`(?:^|\\s|\\))\\${к} \\{([^}]*)\\}`, 'g'))) {
    const ф = м[1].match(/background:\s*([^;}]+)/); if (ф) проверить(`${имя}: ${к} стоит на подложке плашек`, /var\(--hud-nest\)\s*$/.test(ф[1]), ф[1]);
  }
}
проверить('поверхности нашлись', поверхностей >= 4, поверхностей);
const основа = файлы.find(([и]) => и === 'css/base.css')[1];
проверить('мелкие подписи — цвета текста HUD', /:where\(\.hud-os-card, \.hud-phone-emulator\) small \{ color: var\(--hud-text\); \}/.test(основа));
// Светлые темы: бумага плашек в карточке — от «Плашек», у телефона — самой темы.
const светлая = файлы.find(([и]) => и === 'css/themes/light.css')[1];
for (const п of ['--lt-paper', '--lt-paper-2']) {
  проверить(`${п} в карточке идёт за цветом и плотностью плашек`, new RegExp('\\.hud-os-card \\{[^}]*' + п + ': color-mix\\(in srgb, var\\(--hud-card-inner-color[^;]*--hud-card-inner-alpha').test(светлая));
  проверить(`${п} телефона — бумага темы`, new RegExp('\\.hud-phone-emulator \\{[^}]*' + п + ': var\\(' + п + '-own\\)').test(светлая));
}
for (const п of ['--f-inset', '--fam-inset', '--fam-paper']) проверить(`${п} светлой темы — не вшитая белая`, new RegExp(п + ': color-mix\\([^;]*--hud-card-inner-alpha').test(светлая));
// Чернила рисованных листов уступают цвету, выбранному игроком (index.js ставит --hud-text-on-dark / -light).
const старина = файлы.find(([и]) => и === 'css/medieval-views.css')[1], дневники = файлы.find(([и]) => и === 'css/diary-views.css')[1], чары = файлы.find(([и]) => и === 'css/powers.css')[1];
проверить('листы старины: чернила игрока', !/--(?:ink|mv-lite-ink): ?color-mix/.test(старина));
проверить('чары и способности: чернила игрока', !/--pw-ink: #/.test(чары));
проверить('протокол прослушки: чернила игрока', !/--st-ink: #/.test(дневники));
// Протокол: красное поле на 31–32px, текст строк и шапки — за ним на любой ширине.
const поля = [...дневники.matchAll(/\.hud-iv-st-sheet \{[^}]*--st-x: (\d+)px/g)].map(м => +м[1]);
проверить('протокол: текст не ложится на красное поле', поля.length === 3 && поля.every(x => x >= 38), поля);
проверить('протокол: шапка отступает вместе со строками', /\.hud-iv-st-head \{[^}]*padding: 0 0 8px calc\(var\(--st-x\) - 14px\)/.test(дневники));
console.log(`проверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
