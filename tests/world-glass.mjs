// Вкладка «Мир» прозрачна наравне с остальными: подложка разделов следует за
// стеклянными стилями секций, листы внутри видов просвечивают, а новости на
// тёмных темах не коричневые.
import { readFileSync } from 'node:fs';

const текст = readFileSync(new URL('../css/world-views.css', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, провалов = 0;
const проверить = (что, условие) => { всего++; if (!условие) { провалов++; console.log('✗ ' + что); } };

const начало = текст.indexOf('/* --- Прозрачность «Мира» ---');
проверить('блок прозрачности на месте', начало > 0);
const блок = текст.slice(начало).replace(/\/\*[\s\S]*?\*\//g, '');
const правила = блок.split('\n').map(с => с.trim()).filter(Boolean);
const счёт = (з) => блок.split(з).length - 1;
проверить('скобки сходятся', счёт('{') === счёт('}') && счёт('(') === счёт(')'));

for (const с of ['moonglass', 'glass', 'evidence']) {
  for (const начинается of [`:root.hud-skin-${с} .hud-world-container {`, `:root.hud-scheme-light.hud-skin-${с} .hud-world-container {`]) {
    const п = правила.find(р => р.startsWith(начинается)) || '';
    проверить(`${начинается} задаёт подложку`, /--hud-card-inner-bg: linear-gradient\(/.test(п));
  }
}
for (const с of ['news', 'win95', 'mac', 'bujo', 'label', 'stickers']) проверить(`${с}: плотный по замыслу`, правила.some(р => р.includes(`.hud-skin-${с}`) && /--wv-a: 100%/.test(р)));

// Листы: в правиле есть плотность вида, а не голый цвет.
for (const с of ['.hud-wv.is-tv .screen', '.hud-wv.is-radio .set', '.hud-wv.is-pager .pgr', '.hud-wv.is-tearoff .note', '.hud-wv.is-classified .paper', '.hud-wv.is-column .drum', '.hud-wv.is-column .poster']) {
  const п = правила.find(р => р.startsWith(с) && /background:/.test(р)) || '';
  проверить(`${с}: просвечивает`, /var\(--(?:wv-a|hud-sheet-b)\), transparent/.test(п));
}
проверить('подложка светлых тем просвечивает', /hud-scheme-light:is\([^)]*\) \.hud-os-card \.hud-world-container \.hud-world-section \{ background: var\(--glass-sheen, none\), var\(--hud-card-inner-bg\) !important/.test(блок));

// Ревизия: что ломалось или было пропущено в первой версии.
const есть = (селектор, образец) => правила.some(р => р.includes(селектор) && образец.test(р));
проверить('«Тревога» не теряет полоски', есть('.hud-wv.is-alert .sys {', /repeating-linear-gradient\(-45deg/));
проверить('табло «Афиши-вывески» не получает вторую плашку', !правила.some(р => /is-marquee \.board/.test(р)));
for (const с of ['.hud-world-container .hud-rep-council {', '.hud-world-container .hud-rep-greenhouse {', '.hud-world-container .hud-vp-novel {']) {
  const блоки = блок.split(с).slice(1).map(т => т.slice(0, т.indexOf('}'))).filter(т => /background/.test(т));
  проверить(с + ' просвечивает на тёмных и светлых темах', блоки.length === 2 && блоки.every(т => /var\(--(?:wv-a|hud-sheet-b)\), transparent/.test(т)));
}
проверить('«Камеры» просвечивают', есть('.hud-world-container .hud-vp-cam-screen {', /var\(--(?:wv-a|hud-sheet-b)\), transparent/));
проверить('щит объявлений в старине просвечивает', есть('.hud-world-container.era-skin .hud-wv-ads {', /var\(--wv-a\), transparent\)[^}]*!important/));
проверить('плотность листов задана и вне .hud-wv', /\.hud-world-container, \.hud-wv \{ --wv-a: 58%/.test(блок));
// Весь «Мир» в старине на паузе: раскрытие с прозрачного кадра оставалось пустым.
проверить('«Тем временем» в старине раскрывается', /\.era details\.hud-smooth\[open\] > :not\(summary\) \{ animation-play-state: running !important/.test(блок));
// Наведение должно пересиливать приглушение: вес правила как у базового.
for (const с of ['.hud-wv.is-chain .hint { opacity', '.hud-wv.is-radio .waves li:not(.is-on) { opacity']) проверить(с + ': не тяжелее наведения', правила.filter(р => р.includes(с)).every(р => р.startsWith(':where(')));

// Новости на тёмных темах: холодная основа и мало акцента — рыжий акцент не даст коричневого.
const смесь = (к) => { const м = блок.match(new RegExp(`${к}: color-mix\\(in oklab, var\\(--hud-accent[^)]*\\) (\\d+)%, #([0-9a-f]{6})\\)`)); return м && { доля: +м[1] / 100, цвет: м[2] }; };
const лин = (в) => { в /= 255; return в <= .04045 ? в / 12.92 : ((в + .055) / 1.055) ** 2.4; };
const оклаб = (ц) => {
  const [r, g, b] = [0, 2, 4].map(н => лин(parseInt(ц.slice(н, н + 2), 16)));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
};
for (const к of ['--wv-night', '--wv-night-2']) {
  const с = смесь(к);
  проверить(`${к}: задан`, !!с);
  if (с) for (const акцент of ['d69b4a', 'c9a227', 'b06a2c', 'ff9f40', 'd9a6b8', '8c5ad2', 'd8d8d8']) {
    const а = оклаб(акцент), о = оклаб(с.цвет), [L, , b] = [0, 1, 2].map(н => а[н] * с.доля + о[н] * (1 - с.доля));
    проверить(`${к} с акцентом #${акцент}: не коричневый и тёмный`, b < .02 && L < .42);
  }
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
if (провалов) process.exit(1);
