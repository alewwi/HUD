// hud-manager/tests/pregnancy-folds.mjs
//
// Беременность во всех пяти видах: сверху только шкала, остальное — в трёх
// разделах, которые раскрываются по одному (render/pregnancy-folds.js).
// Разделы на месте, свёрнуты, стоят по порядку, ничего из прежней карточки не
// потеряно, угроза видна в свёрнутом заголовке, раскрытое переживает
// перерисовку. Без браузера: node tests/pregnancy-folds.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (п) => fs.readFileSync(path.join(КОРЕНЬ, п), 'utf8');
const ВЕРСИЯ = JSON.parse(читать('manifest.json')).version;

globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => {
  let t = '';
  return {
    style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} },
    set textContent(x) { t = String(x); },
    get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },
    querySelector: () => null, querySelectorAll: () => [],
  };
};
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел() };
const мета = {};
globalThis.SillyTavern = { getContext: () => ({ chat: [], chatMetadata: мета, name1: 'Вера', name2: 'Артём Волк', saveMetadataDebounced() {} }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};

const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
const { settings } = await модуль('settings.js');
const Co = await модуль('render/conception.js');
const { buildPregnancy } = await модуль('render/pregnancy.js');
const { пунктыПеречня } = await модуль('render/pregnancy-folds.js');

let всего = 0, провалов = 0;
const проверить = (что, ок, подробности = '') => {
  всего++;
  if (!ок) { провалов++; console.log('✗ ' + что + (подробности !== '' ? '\n    ' + String(подробности).slice(0, 300) : '')); }
};

const Я = 'char:Ада';
Co.исходЗачатия(Я, { шанс: .3, бросок: 10 }, 'dt: 10.06.2028, 21:00, спальня; pr: Глеб; ak: секс');
Co.исходЗачатия(Я, { шанс: .2, бросок: 99 }, 'dt: 12.06.2028, 22:00, гостиница; pr: Марк; ak: секс');
Co.отметитьТест(Я);

const ПОЛЕ = 'wk: 30; fa: Глеб / Марк; sy: изжога, отёки, которые проходят к утру, тянет поясницу (к вечеру, после ходьбы), температура 36,6; knw: Вера, Олег; '
  + 'cnd: угроза прерывания после падения, под наблюдением. Врач просит лежать; gnd: девочка; bnm: София; nmi: Ева; vis: УЗИ в пятницу, 10:30; crv: солёные огурцы, мёд';
const контекст = () => ({ кто: Я, сцена: '22.12.2028', ход: 12, своё: 'Ада', рядом: ['Вера', 'Павел'] });
// Сам раздел: от его <details> до следующего раздела (внутри есть свои <details>).
const части = (html) => {
  const начала = [...html.matchAll(/<details class="hud-prg-sec is-(threat|mom|baby)[^>]*>/g)];
  return начала.map((м, i) => ({ ключ: м[1], тег: м[0], html: html.slice(м.index, i + 1 < начала.length ? начала[i + 1].index : html.length) }));
};
const заголовок = (ч) => ч.html.slice(0, ч.html.indexOf('</summary>'));

// Всё, что было в карточке до разделов: где оно теперь лежит.
const ГДЕ = {
  threat: ['data-hud-threat="roll"', 'data-hud-exam="open" data-val="12"', 'data-hud-exam="open" data-val="20"', 'data-hud-exam="open" data-val="30"', 'data-hud-loss="mark"', 'class="is-alarm"', 'сразу к врачу'],
  mom: ['hud-prg-belly', 'data-hud-kick="1"', 'data-hud-dad="open"', '>Отец<', 'Глеб / Марк', '>Симптомы<', '>изжога<', 'отёки, которые проходят к утру', 'тянет поясницу (к вечеру, после ходьбы)', 'температура 36,6',
    '>Тянет на<', 'солёные огурцы', 'мёд', 'hud-knw-line', 'Вера', 'Олег', 'data-hud-tell="Павел"', '>Как проходит<', 'под наблюдением.', 'Врач просит лежать', '>Визит к врачу<', 'УЗИ в пятницу, 10:30', 'data-hud-birth="1"', 'Сумку в роддом'],
  baby: ['>Пол и имя<', 'девочка', '«София»', 'hud-fetus', 'data-hud-fetus="type"', 'data-hud-fetus="traits"', 'data-hud-erase="pregnancy"', 'data-hud-name="pick"', 'data-hud-name-form="1"'],
};
const ВЕРХ = { classic: ['hud-prg-track', 'hud-prg-count'], knit: ['hud-pg-knit', 'грейпфрут|кокос', 'hud-prg-count'], mobile: ['hud-pg-mobile', 'hud-prg-count'], sprout: ['hud-pg-sprout', 'class="bay"', 'hud-prg-count'], week: ['hud-pg-week', 'class="size"'] };

for (const вид of Object.keys(ВЕРХ)) {
  settings.pregnancyView = вид;
  const html = buildPregnancy(ПОЛЕ, контекст());
  const ч = части(html);
  проверить(`${вид}: три раздела по порядку — угрозы, мама, малыш`, ч.map(x => x.ключ).join() === 'threat,mom,baby', ч.map(x => x.ключ).join());
  проверить(`${вид}: разделы изначально свёрнуты`, ч.length === 3 && ч.every(x => !/\sopen[\s>=]/.test(x.тег)));
  const верх = html.slice(0, html.indexOf('<details class="hud-prg-sec'));
  for (const м of ВЕРХ[вид]) проверить(`${вид}: шкала видна сразу — ${м}`, new RegExp(м).test(верх));
  проверить(`${вид}: над разделами только шкала`, !/hud-note-card|hud-prg-row|hud-birth|hud-prg-tips|hud-fetus|hud-knw/.test(верх));
  for (const [ключ, метки] of Object.entries(ГДЕ)) for (const м of метки) проверить(`${вид}: «${м}» — в разделе ${ключ}`, (ч.find(x => x.ключ === ключ) || { html: '' }).html.includes(м));
  // Ничего не задвоилось: кнопки с действием стоят по одной.
  for (const м of ['data-hud-birth="1"', 'data-hud-loss="mark"', 'data-hud-threat="roll"', 'data-hud-erase="pregnancy"', '>Как проходит<', 'data-hud-kick="1"']) проверить(`${вид}: ${м} — один раз`, html.split(м).length === 2, html.split(м).length - 1);
  проверить(`${вид}: заголовок — «Угрозы и осмотры», «Мама», «Малыш»`, ['Угрозы и осмотры', 'Мама', 'Малыш'].every((т, i) => ч[i] && заголовок(ч[i]).includes(`>${т}<`)));
  проверить(`${вид}: угроза видна в свёрнутом заголовке`, ч[0] && /is-alert/.test(ч[0].тег) && /k-red is-hot">угроза: узнать исход</.test(заголовок(ч[0])), ч[0] && заголовок(ч[0]));
  проверить(`${вид}: сводка — осмотры, результаты, симптомы, пол, имя`, /3 осмотра/.test(заголовок(ч[0])) && /есть результаты/.test(заголовок(ч[0])) && /4 симптома/.test(заголовок(ч[1])) && /в конверте/.test(заголовок(ч[1])) && /девочка/.test(заголовок(ч[2])) && /София/.test(заголовок(ч[2])));
  проверить(`${вид}: ключи разделов разные и от сводки не зависят`, new Set(ч.map(x => (x.тег.match(/data-hud-fold="([^"]+)"/) || [])[1])).size === 3 && ч[0].тег.includes('prg:char:Ада:threat'));
  проверить(`${вид}: теги закрыты`, (html.match(/<details/g) || []).length === (html.match(/<\/details>/g) || []).length && (html.match(/<div/g) || []).length === (html.match(/<\/div>/g) || []).length);
  // Пример без человека и почти пустое поле: пустых разделов нет, ничего не падает.
  const пусто = buildPregnancy('cnd: нормально', { сцена: '22.12.2028' });
  проверить(`${вид}: срок не назван — пустых разделов нет`, части(пусто).every(x => !/<div class="in"><\/div>/.test(x.html)) && /всё спокойно/.test(пусто));
}

settings.pregnancyView = 'classic';
{
  const html = части(buildPregnancy(ПОЛЕ, контекст()));
  проверить('Шкала: размер и рост малыша — в «Малыше»', /hud-prg-size/.test(html[2].html) && /hud-dcb-ruler/.test(html[2].html));
  Co.узнатьУгрозу(Я);
  Co.судьбаУгрозы(Я, 'keep');
  const keep = части(buildPregnancy(ПОЛЕ, контекст()))[0];
  проверить('исход «сохранить» — спокойный цвет', /k-green">угроза: обойдётся</.test(заголовок(keep)) && !/is-alert/.test(keep.тег), заголовок(keep));
  Co.судьбаУгрозы(Я, 'all');
  проверить('исход «не сохранить» — тревожный', /is-hot">угроза: не сохранить</.test(заголовок(части(buildPregnancy(ПОЛЕ, контекст()))[0])));
}

проверить('перечень: придаточное, скобки и дробь не рвутся', пунктыПеречня('изжога, отёки, которые проходят к утру, боль (слева, к ночи), 36,6 с утра и тошнота').join('|') === 'изжога|отёки, которые проходят к утру|боль (слева, к ночи)|36,6 с утра и тошнота', пунктыПеречня('изжога, отёки, которые проходят к утру, боль (слева, к ночи), 36,6 с утра и тошнота').join('|'));
проверить('перечень: пусто — пунктов нет', пунктыПеречня('').length === 0 && пунктыПеречня(null).length === 0);

const индекс = читать('index.js');
проверить('раскрытое переживает перерисовку: раздел узнаётся по ключу, а не по сводке', /dataset\.hudFold;\s*if \(ключРаздела\) return 'fold\|' \+ ключРаздела;/.test(индекс));
const стиль = читать('css/pregnancy-plus.css');
проверить('заголовок раздела не ниже 40px', +(стиль.match(/\.hud-prg-sec > summary \{[^}]*min-height: (\d+)px/) || [])[1] >= 40);
проверить('заголовок виден с клавиатуры', /\.hud-prg-sec > summary:focus-visible \{[^}]*outline: 2px/.test(стиль));
проверить('содержимое не распирает рамку', /\.hud-prg\.is-view \{[^}]*minmax\(0, 1fr\)/.test(читать('css/story-views.css')) && /\.hud-prg-sec > \.in \{[^}]*minmax\(0, 1fr\)/.test(стиль));

console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
