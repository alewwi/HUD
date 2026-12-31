// tests/customize-alive.mjs — настройки «Кастомизации» действуют при любых соседних.
//
// Раньше часть украшений молча не работала: волна и ноты — только в виде «Облачка»,
// буквица и нотки — только без скобок, «Рисунок значков» — только при «Рисунки везде»,
// «Стикеры» и «Углы» — только в части тем, все украшения строк — только без
// «Одинакового оформления». Здесь проверяется, что таких условий больше нет.
//
// Запуск: node tests/customize-alive.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const КОРЕНЬ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (ф) => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, провалов = 0;
const проверить = (имя, условие, подробно = '') => {
  всего++;
  if (условие) console.log('  ✓ ' + имя); else { провалов++; console.log('  ✗ ' + имя + (подробно ? ' — ' + подробно : '')); }
};

const хранилище = new Map();
globalThis.localStorage = { getItem: (k) => хранилище.get(k) ?? null, setItem: (k, v) => хранилище.set(k, String(v)), removeItem: (k) => хранилище.delete(k) };

const декор = читать('css/deco.css'), платформа = читать('css/platform.css'), сцены = читать('css/scenes.css');
const персонаж = читать('render/character.js'), окно = читать('customize.js');
const версия = JSON.parse(читать('manifest.json')).version;
const { видПоля } = await import(`../render/views-fields.js?v=${версия}`);
const { ВИДЫ_БЛОКОВ } = await import(`../render/views.js?v=${версия}`);
const Свет = await import(`../render/light.js?v=${версия}`);

console.log('Украшения во всех видах блока');
{
  const ТЕКСТ_РЕПЛИК = ':is(blockquote, .bub > p, .subs > p > span)', ТЕКСТ_МЫСЛЕЙ = ':is(.layers > p, .dark > p, .glass > p)';
  const есть = { quotes: '<blockquote>', script: 'class="bub"', subtitles: 'class="subs"', echo: 'class="layers"', lamp: 'class="dark"', fog: 'class="glass"' };
  const виды = (ключ) => Object.keys(ВИДЫ_БЛОКОВ.find(б => б.ключ === ключ).виды).filter(в => в !== 'classic');
  // Новый вид без записи в «есть» — провал: украшения о нём не знают.
  for (const в of виды('linesView')) проверить(`реплики «${в}»: текст фразы там, где его ищут украшения`, !!есть[в] && видПоля('реплики', 'Иди сюда; Не сейчас', в, { имя: 'Вера' }).includes(есть[в]));
  for (const в of виды('thoughtsView')) проверить(`мысли «${в}»: текст там, где его ищут украшения`, !!есть[в] && видПоля('мысли', 'Только не сейчас.', в).includes(есть[в]));
  const правило = (класс, цель) => декор.split('\n').some(с => с.startsWith(`:root.${класс}`) && с.replace(/:where\([^()]*\)(?=:is\()/g, '').includes(цель));
  проверить('волна — в новых видах реплик', правило('hud-line-wave', '.hud-f-lines ' + ТЕКСТ_РЕПЛИК));
  проверить('ноты — в новых видах реплик', правило('hud-line-notes', '.hud-f-lines ' + ТЕКСТ_РЕПЛИК));
  проверить('скобки — в новых видах реплик и мыслей', правило('hud-brackets', '.hud-f-lines ' + ТЕКСТ_РЕПЛИК) && правило('hud-brackets', '.hud-f-thoughts ' + ТЕКСТ_МЫСЛЕЙ));
  проверить('буквица — в новых видах мыслей', правило('hud-drop-cap', '.hud-f-thoughts ' + ТЕКСТ_МЫСЛЕЙ));
  проверить('полосы экрана — поверх новых видов и у открытого подтекста', ['lines', 'thoughts', 'subtext'].every(в => правило('hud-crt', `.hud-f-${в}::after`)) && декор.includes('.hud-row.ff-subtext:not(:has(.hud-deep))'));
}

console.log('Украшения не выключают друг друга');
{
  проверить('буквица и нотки не требуют выключенных скобок', !/hud-drop-cap[^{]*:not\(\.hud-brackets\)/.test(декор) && декор.includes(':root.hud-line-notes.hud-brackets .hud-os-card .hud-q-end::after'));
  проверить('класс поля ff-* есть и при «Одинаковом оформлении»', персонаж.includes("' ff-' + ПОЛЕ_СТРОКИ[ключ] + (простойВид() ? '' : ' f-' + ПОЛЕ_СТРОКИ[ключ])"));
  const старые = [...(декор + сцены).matchAll(/\.hud-row(?::is\()?\.f-[a-z]+/g)].map(м => м[0]);
  проверить('украшения ищут строку по ff-*, а не по f-*', старые.length === 0, старые.slice(0, 3).join(', '));
}

console.log('Любая тема');
{
  проверить('«Стикеры» есть и на тёмных темах', /:root\.hud-skin-stickers:not\(:is\(\.hud-theme-kawaii/.test(декор));
  const углы = платформа.split('\n').filter(с => с.includes('html.hud-corner-shape'));
  проверить('«Углы» действуют в каждой теме', углы.length === 2 && углы[0].includes(':not(') && углы[1].includes(':is('));
  const список = (с) => (с.match(/hud-corner-shape:(?:not|is)\(([^)]*)\)/) || [])[1];
  проверить('«Углы»: темы одного правила — ровно те, что убраны из другого', !!список(углы[0]) && список(углы[0]) === список(углы[1]));
  проверить('«Свет по времени» ни одна тема не выключает', !/--light-k:\s*0/.test(платформа));
  const утро = Свет.вычислитьСвет({ минуты: 480 });
  проверить('«Слегка» слабее, чем «Полностью», но видно', Math.abs(parseFloat(Свет.переменныеСвета(утро, 'subtle').match(/--light-dx:([-\d.]+)/)[1])) > 0.3 && Свет.переменныеСвета(утро, 'subtle') !== Свет.переменныеСвета(утро, 'full') && Свет.переменныеСвета(утро, 'off') === '');
}

console.log('Рисунок значков');
{
  const обработчик = (окно.match(/dataset\.key === 'iconStyle'[\s\S]{0,420}/) || [''])[0];
  проверить('выбор рисунка включает сами рисунки', /value !== 'auto'/.test(обработчик) && обработчик.includes("settings.iconSet = 'svg'") && обработчик.includes('saveSettings()'));
  проверить('«Значки» стоят рядом с «Рисунком значков»', /выбор\('iconSet'[^\n]*\n\s*основа\.выбор\('iconStyle'/.test(окно));
}

console.log('Шапка-баннер');
{
  const молчат = декор.split('\n').filter(с => /^\s*[:@]/.test(с) && /hud-ava-framed|hud-deco-|hang-pendant/.test(с) && с.includes(':not(.has-banner)'));
  проверить('рамки и украшения портрета и подвеска работают и с баннером', молчат.length === 0, молчат.slice(0, 2).join(' ').slice(0, 160));
}

console.log('Цвета и ползунки');
{
  const стили = fs.readdirSync(path.join(КОРЕНЬ, 'css')).filter(ф => ф.endsWith('.css')).map(ф => читать('css/' + ф)).join('\n')
    + fs.readdirSync(path.join(КОРЕНЬ, 'css/themes')).filter(ф => ф.endsWith('.css')).map(ф => читать('css/themes/' + ф)).join('\n');
  const код = читать('index.js') + fs.readdirSync(path.join(КОРЕНЬ, 'render')).filter(ф => ф.endsWith('.js')).map(ф => читать('render/' + ф)).join('\n');
  const пишутся = [...new Set([...читать('index.js').matchAll(/стильКорня\.setProperty\('(--[a-z0-9-]+)'/g)].map(м => м[1]))];
  // --hud-chat-bg — замер фона чата, а не настройка.
  const ничьи = пишутся.filter(п => п !== '--hud-chat-bg' && !new RegExp('var\\(\\s*' + п + '\\s*[,)]').test(стили + код));
  проверить('каждая записанная переменная где-то применяется', пишутся.length > 40 && ничьи.length === 0, ничьи.join(', '));
  const лёгкий = читать('css/lite.css'), события = читать('events.js');
  const места = [...(события.match(/РАЗМЫТИЯ = \{([^}]*)\}/) || ['', ''])[1].matchAll(/(\w+): '(\w+)'/g)];
  проверить('ползунки размытия на телефоне: своё место у каждого', места.length === 4 && места.every(м => лёгкий.includes(':not(.hud-blur-own-' + м[2] + ')')), места.map(м => м[1]).join());
  // «Размер текста» двигал меньше половины надписей: у остальных размер стоял в px.
  const жёсткие = (стили.replace(/\/\*[\s\S]*?\*\//g, '').match(/(?:^|[;{\s])font(?:-size)?:\s*(?:[a-z0-9]+\s+)*\d*\.?\d+px[^;}]*/g) || []).filter(с => !/font-size:\s*0px/.test(с));
  проверить('размер текста: в стилях нет размеров шрифта, которые не слушают ползунок', жёсткие.length === 0, жёсткие.length + ': ' + жёсткие.slice(0, 3).join(' | '));
  проверить('размер текста: у карточки и телефона свой множитель', /\.hud-os-card \{ --hud-fs: var\(--hud-textk-card, 1\); \}/.test(стили) && /\.hud-phone-emulator \{ --hud-fs: var\(--hud-textk-phone, 1\); \}/.test(стили) && читать('render/phone-settings.js').includes('--hud-textk-phone:${доляРазмера(размер, 13)}'));
  проверить('волна под репликами раздвигает строки',/hud-line-wave[^{]*\{ line-height: 2; \}/.test(декор));
}

console.log('Не видно — сказано почему');
{
  const { settings: н } = await import(`../settings.js?v=${версия}`);
  const { почемуНеВидно, пометкаВыключено } = await import(`../customize-off.js?v=${версия}`);
  const прежние = { ...н };
  const группа = (к) => (ВИДЫ_БЛОКОВ.find(б => б.ключ === к) || {}).группа;
  Object.assign(н, { era: 'modern', enableDreams: true, enableWeight: true, enableUnderwear: true, stiMode: 'full', factions: 'user' });
  проверить('включённый блок — без пометки', ['dreamsView', 'weightView', 'underwearView', 'stiView', 'factionsView', 'thoughtsView'].every(к => пометкаВыключено(к, группа(к)) === ''));
  Object.assign(н, { enableDreams: false, enableWeight: false, enableUnderwear: false, stiMode: 'off', factions: 'off' });
  проверить('выключенный блок — пометка с именем выключателя', ['dreamsView', 'weightView', 'underwearView', 'stiView', 'factionsView'].every(к => !!почемуНеВидно(к, группа(к)).имя));
  проверить('способности и чары без магии в мире — своя пометка', почемуНеВидно('abilitiesView', '').магия === true && почемуНеВидно('effectsView', '').магия === true);
  for (const к of Object.keys(н)) if (!(к in прежние)) delete н[к];
  Object.assign(н, прежние);
  const примеры = ['sample-hud', 'sample-hud-en'].map(и => import(`../render/${и}.js?v=${версия}`));
  проверить('в примере есть анализ на ЗППП — видам есть что показать', (await Promise.all(примеры)).every(м => м.ПРИМЕР_ЗППП().заражения.length === 1));
  проверить('анализ примера не пишется в данные чата и убирается с окном', /задатьХранилищеЗППП\(источник\.семья/.test(окно) && окно.includes('задатьХранилищеЗППП(null)'));
}

console.log('Не зависит от соседней');
{
  проверить('«Мой облик» виден и при нейтральном силуэте', /поВнешности \|\| Object\.values\(ручнойОблик\)/.test(персонаж) && /'auto' \|\| опции\.облик \? параметрыФигуры/.test(читать('render/intimacy.js')));
  проверить('прозрачность полосы действует и когда полоса закреплена', /var\(--hud-header-bg\) r g b \/ 1\) var\(--hud-header-a/.test(читать('css/misc.css')) && читать('index.js').includes("setProperty('--hud-header-a'"));
  const фазы = [...читать('css/base.css').matchAll(/\.phase-[^{}]*\.hud-fx-overlay \{([^}]*)\}/g)].map(м => м[1]);
  проверить('вечер и ночь не стирают оттенок сцены', фазы.length >= 3 && фазы.every(т => !/background\s*:/.test(т)));
  {
    const { settings: н } = await import(`../settings.js?v=${версия}`);
    const { видДневника } = await import(`../render/views-diary.js?v=${версия}`);
    const запись = [{ автор: 'Вера', время: '10:00', текст: 'день', оНей: 'тайна', ключ: 'calm', слово: '', значок: 'heart' }];
    const было = н.diaryVeil;
    const закрыто = (v) => { н.diaryVeil = v; return ['book', 'blog', 'type'].map(в => видДневника(запись, в).includes('is-closed')); };
    проверить('«Запись об игроке» слушают все виды дневника', закрыто(true).every(Boolean) && !закрыто(false).some(Boolean));
    н.diaryVeil = было;
  }
  {
    const { settings: н } = await import(`../settings.js?v=${версия}`);
    const { buildHeatMap } = await import(`../render/intimacy.js?v=${версия}`);
    const раздет = { 'Имя': 'Вера', 'Пол': 'женский', 'Одежда': 'полностью обнажена', 'Карта тела': 'шея: 5' };
    const было = [н.silhouetteOutlines, н.silhouetteStyle];
    const чисто = (s) => String(s).replace(/heat-?[\w-]*\d+/g, '#').replace(/\d{5,}/g, '#');
    const рисунок = (o, st) => { н.silhouetteOutlines = o; н.silhouetteStyle = st; return чисто(buildHeatMap('шея: 5', раздет, 'both', { пол: 'f' })); };
    проверить('очертания на силуэте без одежды включаются и выключаются', рисунок('on', 'line').length > рисунок('off', 'line').length);
    проверить('вид тела на карте меняет рисунок', рисунок('on', 'thermal') !== рисунок('on', 'line'));
    [н.silhouetteOutlines, н.silhouetteStyle] = было;
  }
  проверить('«Цвет тревоги» слушают все виды «Глубины конфликта»', читать('css/views-fields.css').includes('.hud-drama-own .hud-os-card .hud-f-conflict {') && читать('index.js').includes("'hud-drama-own'"));
  проверить('число уведомлений и цвета телефона пересобирают пример', /НУЖНА_СБОРКА = new Set\(\['phoneNotifMax'/.test(окно));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
