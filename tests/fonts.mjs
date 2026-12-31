// tests/fonts.mjs — выбранный шрифт доходит до всех видов, почерк настроения не теряется.
import fs from 'node:fs';
import { живойШрифт, имяШрифта, свойШрифт, makeFontOptions } from '../fonts.js';
import { видДневника } from '../render/views-diary.js';
import { СЛОВА_НАСТРОЕНИЯ, normalizeDiaryMood, словоНастроения } from '../render/diary.js';
import { getTheme, HUD_THEME_IDS } from '../themes.js';

const читать = (ф) => fs.readFileSync(new URL('../' + ф, import.meta.url), 'utf8');
let ок = 0, плохо = 0;
const проверить = (имя, условие, что = '') => { if (условие) ок++; else { плохо++; console.log('  ✗ ' + имя + (что ? ' — ' + что : '')); } };
const имя = (v) => String(v).split(',')[0].replace(/['"]/g, '').trim();

// --- Каждый шрифт темы и списка либо системный, либо загружается
const загружены = new Set([...читать('css/base.css').matchAll(/family=([A-Za-z0-9+]+)/g)].map(м => м[1].replaceAll('+', ' ')));
const системные = new Set(['inherit', 'system-ui', 'Times New Roman', 'Courier New', 'Arial']);
const список = [...makeFontOptions('').matchAll(/<option value="([^"]+)"/g)].map(м => м[1]);
for (const v of список) проверить('список: шрифт грузится', системные.has(имя(v)) || загружены.has(имя(v)), v);
for (const т of HUD_THEME_IDS.map(getTheme)) for (const к of ['fontMain', 'fontHeaders', 'fontDiary', 'fontClock', 'phoneFont']) {
  const v = т.vars[к]; if (!v) continue;
  проверить('тема ' + т.id + ': ' + к + ' есть в списке', список.includes(живойШрифт(v)), v);
  проверить('тема ' + т.id + ': ' + к + ' выбран в поле', makeFontOptions(v).includes(`value="${живойШрифт(v)}" selected`), v);
}

// --- Свой шрифт или родной
проверить('«Тема Tavern» — не свой', !свойШрифт('inherit') && !свойШрифт('') && !свойШрифт(undefined));
проверить('родной шрифт темы — не свой', !свойШрифт("'Alice', serif", "'Alice', serif"));
проверить('двойник родного — не свой', !свойШрифт("'Forum', serif", "'Cinzel', serif"));
проверить('выбранный — свой', свойШрифт("'Lora', serif", "'Alice', serif") && свойШрифт("'Lora', serif"));
проверить('странные имена не ломают', живойШрифт('constructor') === 'constructor' && живойШрифт(null) === null);

// --- Почерк настроения: у каждого вида дневника есть метка
const запись = [{ автор: 'Лилиан Грей', время: '21:40', текст: 'Проба.', оНей: 'Проба.', ключ: 'longing', слово: 'томление', значок: 'heart' }];
for (const вид of ['book', 'blog', 'type']) {
  const html = видДневника(запись, вид);
  проверить('дневник ' + вид + ': текст и «об игроке» с почерком', (html.match(/hud-jv-mtext/g) || []).length === 2 && html.includes('hud-diary-mood-longing'));
}

// --- Одна подпись настроения — один лист и один почерк, каким бы словом ни написала модель
{
  const словарь = читать('render/diary.js').match(/НАСТРОЕНИЕ_ПО_РУССКИ = \{([^}]*)\}/)[1];
  const слова = [...словарь.matchAll(/(?:'([a-z ]+)'|([a-z]+)): '([^']+)'/g)].map(м => [м[1] || м[2], м[3]]).filter(([en]) => en !== 'neutral');
  проверить('словарь настроений прочитан', слова.length > 150, String(слова.length));
  const листы = {};
  const учесть = (слово) => { const к = normalizeDiaryMood(слово); (листы[словоНастроения(слово, к)] ??= {})[к] = слово; };
  for (const [en, ru] of слова) { учесть(en); учесть(ru); for (const п of ['cold', 'quiet', 'controlled', 'bitter']) учесть(п + ' ' + en); }
  for (const w of Object.values(СЛОВА_НАСТРОЕНИЯ)) учесть(w);
  for (const [подпись, к] of Object.entries(листы)) проверить('«' + подпись + '» — один лист', Object.keys(к).length === 1, JSON.stringify(к));
  for (const [en, ru] of слова) if (!['calm', 'hunger'].includes(en)) проверить('у слова «' + en + '» есть свой лист', normalizeDiaryMood(en) !== 'neutral', ru);
  проверить('лист не выбирается по служебным именам', normalizeDiaryMood('constructor') === 'neutral' && normalizeDiaryMood('__proto__') === 'neutral');
}

// --- Почерк не сливается со шрифтом карточки: у каждого почерка есть правило на совпадение
{
  const dm = читать('css/diary-moods.css').replace(/\r/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const почерк = {}, замена = {};
  for (const м of dm.matchAll(/([^{}]+)\{ --hud-dm-font: var\(--hud-dm-gate\) '([^']+)'/g)) for (const т of м[1].matchAll(/hud-diary-mood-([a-z]+)/g)) почерк[т[1]] = м[2];
  for (const м of dm.matchAll(/:root\[data-hud-main-font="([^"]+)"\]([^{]*?)(?=,\s*:root|\{)/g)) for (const т of м[2].matchAll(/hud-diary-mood-([a-z]+)/g)) замена[т[1]] = м[1];
  проверить('почерки найдены', Object.keys(почерк).length >= 16, Object.keys(почерк).join());
  for (const [т, ш] of Object.entries(почерк)) if (ш !== 'Cascadia Mono') проверить('почерк «' + т + '» уступает шрифту карточки', замена[т] === ш, ш + ' / ' + замена[т]);
  проверить('почерк — не шрифт интерфейса', !Object.values(почерк).includes('Comfortaa'));
  проверить('имя шрифта', имяШрифта("'Exo 2', sans-serif") === 'Exo 2' && имяШрифта('"Noto Sans", x') === 'Noto Sans' && имяШрифта(null) === '');
  проверить('корень знает шрифт карточки', /dataset\.hudMainFont = имя;/.test(читать('index.js')) && (читать('index.js').match(/отметитьШрифтКарточки\(\)/g) || []).length === 4);
}

// --- Азарт и раздражение не двойники: цвет, полоска сверху, рисунок на полях
{
  const база = читать('css/base.css'), виды = читать('css/diary-views.css');
  const цвет = (т) => { const h = база.match(new RegExp('hud-diary-mood-' + т + ' \\{ --dm: #([0-9a-f]{6})'))[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const далеко = (a, b) => Math.hypot(...цвет(a).map((v, i) => v - цвет(b)[i]));
  for (const т of ['irritation', 'triumph', 'cozy', 'shame', 'joy', 'stress', 'nervous']) проверить('азарт не похож цветом на ' + т, далеко('thrill', т) > 60, String(Math.round(далеко('thrill', т))));
  проверить('красная лента — только у злости', !/is-m-anger \.hud-jv-bl-fx/.test(виды) && /hud-diary-mood-angry \.hud-jv-bl-fx/.test(виды));
  const лист = (ключ, вид) => видДневника([{ автор: 'Лев', время: '1', текст: 'а', ключ, слово: 'с', значок: 'heart' }], вид);
  проверить('азарт — не из семьи злости', ['book', 'blog', 'type'].every(в => !лист('thrill', в).includes('is-m-anger') && лист('irritation', в).includes('is-m-anger')));
  проверить('у азарта свой рисунок на полях', лист('thrill', 'book').includes('deco thrill') && !лист('joy', 'book').includes('deco thrill'));
}

// --- Стили и корень
const css = читать('css/fonts-own.css'), index = читать('index.js'), события = читать('events.js');
проверить('стили подключены', читать('css-loader.js').includes("['fonts-own']") && читать('css/all.css').includes('./fonts-own.css'));
проверить('почерк настроения раньше шрифта дневника', (css.match(/--hud-dm-font, var\(--hud-font-diary-own/g) || []).length === 2);
проверить('основной шрифт не трогает дневник и телефон', /:not\([\s\S]*?\.hud-phone-emulator \*[\s\S]*?\.hud-jv-mtext \*[\s\S]*?\) \{ font-family: var\(--hud-font-main\)/.test(css));
for (const к of ['hud-font-own-main', 'hud-font-own-head', 'hud-font-own-phone', 'hud-size-own-head']) проверить('класс ' + к, css.includes(к) && index.includes(`'${к}'`));
// Вес: ни одно чужое правило шрифта с !important не должно пересилить выбранный.
// Считаем классы, атрибуты и псевдоклассы селектора; у правила «Основной шрифт» — 7.
const СВОИ = /fonts-own|all\.css|^phone-|^diary-moods/;
for (const ф of [...fs.readdirSync(new URL('../css', import.meta.url)).map(x => x), ...fs.readdirSync(new URL('../css/themes', import.meta.url)).map(x => 'themes/' + x)]) {
  if (!ф.endsWith('.css') || СВОИ.test(ф)) continue;
  const текст = читать('css/' + ф).replace(/\/\*[\s\S]*?\*\//g, '').replace(/:where\([^()]*\)(?=:is\()/g, '');
  for (const п of текст.matchAll(/([^{}]*)\{([^{}]*font(?:-family)?:[^;{}]*!important[^{}]*)\}/g)) {
    for (const сел of п[1].split(/,(?![^()]*\))/)) {
      const вес = (сел.replace(/:(is|where|not|has)\(/g, '(').match(/\.[\w-]+|\[[^\]]+\]|(?<!:):(?!:)[a-z-]+/g) || []).length;
      if (/::/.test(сел)) continue;
      проверить('вес правила: ' + ф, вес - ((сел.match(/\(([^()]*)\)/) || ['', ''])[1].split(',').length - 1) < 7, сел.trim().slice(0, 120));
    }
  }
}
проверить('вес своих правил', (css.match(/html:root:root:root\.hud-font-own-main :is\(\.hud-os-card, body > \.hud-rel-graph\)/g) || []).length === 1);
проверить('класс hud-font-own-diary', css.includes('.hud-font-own-diary') && index.includes("'hud-font-own-diary'"));
проверить('events.js берёт живойШрифт из fonts.js', !события.includes('живойШрифт(') || /import \{ живойШрифт \} from '\.\/fonts\.js/.test(события));

console.log(`проверок: ${ок + плохо}, провалов: ${плохо}`);
if (плохо) process.exit(1);
