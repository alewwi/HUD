// hud-manager/css-loader.js
//
// Части стилей — отдельными <link>, а не цепочкой @import из style.css.
//
// @import грузятся последовательно и держат отрисовку: двадцать файлов —
// двадцать запросов один за другим. <link>, вставленные скриптом, браузер
// тянет параллельно, а порядок каскада задаёт порядок узлов — тот же, что был
// у @import. Порядок здесь — часть устройства, а не вкус: каскад держится на
// нём, перестановка ломает вёрстку молча.
//
// Фичевые файлы грузятся по включённости: выключен бой — combat.css не нужен.
// Включили позже — файл встаёт на своё место в цепочке (между соседями), а не
// в конец, и каскад не меняется.
//
// @layer здесь сознательно не используется: стили Таверны и пользовательский
// CSS — без слоёв, а правило без слоя побеждает любой слой. Обернув HUD в
// @layer, мы отдали бы его на милость любого стиля Таверны.
//
// Стенды (tests/tools) подключают всё разом через css/all.css.

import { settings, лёгкийВид, безЭффектов } from './settings.js?v=23.91.42-omega.1';
import { естьПодМагию } from './era.js?v=23.91.42-omega.1';
import { омегаверсВкл } from './omega-chat.js?v=23.91.42-omega.1';

const ВЕРСИЯ = (() => { try { return new URL(import.meta.url).search; } catch (_) { return ''; } })();
const МЕТКА = 'data-hud-css';

// [файл, когда нужен]. Без условия — нужен всегда.
export const ЧАСТИ = [
  // Токены — первыми: только объявления переменных, остальные части их читают.
  ['tokens'], ['base'], ['themes'], ['misc'], ['report'], ['settings-friendly'], ['phone-skins'], ['phone-widgets'], ['phone-apps'], ['phone-shade', (s) => s.enablePhone !== false], ['phone-st', (s) => s.enablePhone !== false && s.phoneSTLink !== false],['bank', (s) => s.enablePhone !== false && s.phoneAppWallet !== false], ['home', (s) => s.enablePhone !== false && s.phoneAppHome !== false], ['delivery', (s) => s.enablePhone !== false && [s.phoneAppTrips, s.phoneAppFood, s.phoneAppGoods].some(v => v !== false)],['user-chat', (s) => (s.userChat !== false && (s.enablePhone !== false || s.enableIntercepts !== false)) || ((s.phoneOwner === 'user' || s.phoneOwner === 'both') && s.enablePhone !== false)], ['views'], ['views-fields'], ['views-trio'], ['views-plus'], ['trust-stages'], ['notice-dice', (s) => s.noticeDice !== false], ['family'], ['family-views'],
  // Кто отец, толчки, кто знает, имена (render/pregnancy-plus.js).
  ['pregnancy-plus', (s) => s.enablePregnancy !== false],
  ['world-views', (s) => s.enableWorld !== false],
  ['dream-views', (s) => s.enableDreams !== false],
  ['diary-moods', (s) => s.enableDiary !== false],
  ['diary-views', (s) => s.enableDiary !== false || s.enableIntercepts !== false],
  ['story-views'],
  // Виды-предметы (render/views-scenes.js): лестница из тени, маска, песочные часы, тёмный коридор, погода, ростомер, швы.
  ['views-scenes'],
  // Виды-предметы (render/views-things.js): бусины, плёнка, шипы, блокнот, свиток, кармашки, витрина, барабан, шкалы секретов.
  ['views-things'],
  ['guide'],
  // Окно ассистента и «Спросить об этом» в ✎ (render/assistant.js).
  ['assistant', (s) => s.enableAssistant !== false],
  ['extras'],
  // Свои статы (custom-stats.js) — только когда они заведены.
  ['custom-stats', (s) => s.customStatsOn !== false && Array.isArray(s.customStats) && s.customStats.length > 0],
  ['music', (s) => s.enableMusic === true],
  ['deco'], ['scenes'], ['season-plus'],
  // Облик сцены погоды (render/scene-era.js): технологии мира и магия.
  ['scene-era', (s) => (s.techLevel && !['auto', 'modern', 'preindustrial'].includes(s.techLevel)) || s.magicPresence === 'hidden' || s.era === 'fantasy-modern' || s.era === 'fantasy-medieval'],
  ['story-layers'], ['holiday-day'], ['scene-body'],
  // В xray.css и шкала темпа (.hud-tempo), не только рентген.
  ['xray', (s) => s.enableTempo !== false],
  ['scene-clock', (s) => s.enableSceneClock !== false],
  // Полоса влечения стоит и под циклом, и в блоке течки омегаверса (render/heat-block.js).
  ['cycle-libido', (s) => s.enableMenstruation !== false || s.omegaverse === true || омегаверсВкл()],
  ['secrets-grid', (s) => s.enableMemory !== false && s.secretsGrid !== 'off'],
  ['misunderstandings', (s) => s.enableMemory !== false && s.misList !== false],
  ['life', (s) => s.enableLife !== false],
  ['underwear', (s) => s.enableUnderwear !== false],
  ['omegaverse', (s) => s.omegaverse === true || омегаверсВкл()],
  ['duel', (s) => s.enableVerbalDuel !== false],
  ['combat', (s) => s.enableCombat !== false],
  // Украшения видов: материал, мелкие детали, движение (по разделам карточки). До эпох: старина одевает вид поверх.
  ['decor-world', (s) => s.enableWorld !== false],
  ['decor-card'],
  ['decor-memory'],
  ['decor-life'],
  ['decor-body'],
  ['vid-mind'],
  ['vid-look'],
  ['vid-body'],
  ['vid-things'],
  ['vid-ties'],
  ['vid-keeps'],
  // Виды блоков в обличье эпохи (render/era-medieval.js) — только в средневековье
  // и средневековом фэнтези; поверх — фэнтезийный слой обеих фэнтези-эпох (era.js).
  ['era-medieval', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  // Скрытая магия: фэнтези-виды нужны, только если какой-то блок переодет под магию.
  ['era-fantasy', (s) => s.era === 'fantasy-modern' || s.era === 'fantasy-medieval' || естьПодМагию(s)],
  // Силы приземлённого фэнтези (render/powers.js): способности, чары, отдача.
  // Виды Шкатулки и Мира для старины (render/medieval-views.js).
  ['medieval-views', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  // Святцы, знак рода и буквицы средневековья (render/almanac.js, heraldry.js).
  ['medieval-extra', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  // Правила и власть места во вкладке «Мир» (render/place-lore.js) — средневековье.
  ['place-lore', (s) => (s.era === 'medieval' || s.era === 'fantasy-medieval') && s.placeLore !== false],
  // Жизнь эпохи во вкладке «Мир» (render/medieval-life.js): честь, вести, вера, суд…
  ['medieval-life', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  // Виды средневековых блоков Мира (render/world-life-views.js): план слободы, гербовник, часовня, усадьба, суд.
  ['world-life-views', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  // Современные виды в старинном платье (render/era-dress.js): балаган, книга караула, голубиная почта…
  ['era-dress', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  // Рисованные сцены «Мира» в старине (render/era-scenes.js): стража, празднества, пересуды.
  ['era-scenes', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval'],
  ['powers', (s) => s.era === 'fantasy-modern' || s.era === 'fantasy-medieval' || s.magicPresence === 'hidden'],
  // Виды анализа на ЗППП (render/sti-views.js) — когда ЗППП включены.
  ['sti-views', (s) => s.stiMode === 'basic' || s.stiMode === 'full'],
  // Украшения видов старины и бланка анализа — поверх их собственных стилей.
  ['decor-era', (s) => s.era === 'medieval' || s.era === 'fantasy-medieval' || s.era === 'fantasy-modern' || s.stiMode === 'basic' || s.stiMode === 'full' || s.magicPresence === 'hidden'],
  // Нажатая плашка вида всплывает одна (render/lift.js) — поверх всех видов и эпох.
  ['decor-lift'],
  ['compact'],
  // Лёгкий вид (settings.liteMode): без стекла и размытий — на телефоне по умолчанию.
  ['lite', (s) => лёгкийВид(s)],
  // Английские подписи, которые живут в CSS (content: '…').
  ['lang-en', (s) => s.language === 'en'],
  // Панель HUD сбоку (sidebar.js) — только когда она включена.
  ['sidebar', (s) => !!s.hudSidebar && s.hudSidebar !== 'off'],
  // Плавающий телефон (phone-float.js) — только когда кнопка включена.
  ['phone-float', (s) => s.phoneFloat === 'both' || s.phoneFloat === 'only'],
  // Режим без эффектов (settings.noFx): карточки стоят неподвижно.
  ['no-fx', (s) => безЭффектов(s)],
  // Выбранный шрифт — во всех видах, поверх их собственных (fonts.js).
  ['fonts-own'],
  // Колонки широкой карточки на ПК (wide-layout.js).
  ['wide'],
  // Прищепки на плашках (block-pins.js).
  ['block-pins'],
  ['card-menu'],
  // Платформа: color-scheme, accent-color, вырез экрана, движение в ::before/::after.
  ['platform'],
];

const адрес = (имя) => new URL('./css/' + имя + '.css' + ВЕРСИЯ, import.meta.url).href;
function ссылкаСтиля(head) {
  const путь = new URL('./style.css', import.meta.url).pathname;
  return [...head.querySelectorAll('link[rel="stylesheet"]')].find(l => { try { return new URL(l.href).pathname === путь; } catch (_) { return false; } }) || null;
}

// Части, понадобившиеся вопреки настройке: выключенный ассистент отвечает из «Что-то не так?».
const позванные = new Set();
/** Подключить часть, даже если настройка её не просит. */
export function позватьСтиль(имя) { позванные.add(имя); подключитьСтили(); }

/** Нужные части — на свои места; включённое однажды не снимаем (без мигания). */
export function подключитьСтили(s = settings) {
  const head = typeof document !== 'undefined' && document.head;
  if (!head) return [];
  let после = ссылкаСтиля(head);
  const добавлено = [];
  for (const [имя, нужно] of ЧАСТИ) {
    let l = head.querySelector(`link[${МЕТКА}="${имя}"]`);
    if (!l && (!нужно || позванные.has(имя) || нужно(s || {}))) {
      l = document.createElement('link');
      l.rel = 'stylesheet';
      l.setAttribute(МЕТКА, имя);
      l.href = адрес(имя);
      if (после && после.parentNode === head) после.after(l); else head.appendChild(l);
      добавлено.push(имя);
    }
    if (l) после = l;
  }
  return добавлено;
}

/** Последний узел стилей HUD — за ним встают файлы темы (themes.js). */
export function последнийСтильHUD(head = document.head) {
  const наши = head ? head.querySelectorAll(`link[${МЕТКА}]`) : [];
  return наши.length ? наши[наши.length - 1] : (head ? ссылкаСтиля(head) : null);
}
