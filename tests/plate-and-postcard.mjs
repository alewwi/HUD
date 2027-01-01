// Сторож двух мелочей, которые видно только глазами: плашка «Вес и рост» красится как соседние
// строки (своего листа под ней нет), а раскрытая открытка «Места» показывает картинку целиком.
import fs from 'node:fs';
const читать = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let всего = 0, провалов = 0;
const проверить = (что, условие) => { всего++; if (!условие) { провалов++; console.log('✗ ' + что); } };

const правила = (css, что) => css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map(x => x.split('{')).filter(x => x.length === 2 && что.test(x[0].trim()));
const misc = читать('css/misc.css');
проверить('обёртка веса — обычный блок карточки', /hud-key-block hud-body-stats/.test(читать('render/character.js')));
проверить('у веса нет своего листа под плашкой', правила(misc, /(?:^|[\s,>])\.hud-body-stats$/).every(([, тело]) => !/background(?:-color)?\s*:\s*(?!none|transparent)/.test(тело)));

const вещи = правила(читать('css/vid-things.css'), /\.vth-view:not\(\.is-closed\)$/).filter(([с]) => !/:has/.test(с));
проверить('раскрытая открытка — 3:2 на ПК и квадрат на узкой', вещи.length === 2 && /aspect-ratio:\s*3 \/ 2/.test(вещи[0][1]) && /aspect-ratio:\s*1\b/.test(вещи[1][1]));
проверить('у раскрытой есть ширина: без неё картинка схлопывается', вещи.every(([, т]) => /(?:^|[;\s])width:\s*(?!auto)/.test(т)));

console.log(`plate-and-postcard.mjs  проверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
