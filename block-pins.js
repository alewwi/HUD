// hud-manager/block-pins.js
//
// Прищепки: игрок сам решает, какие плашки во вкладке стоят первыми.
//
// settings.blockPins = { вкладка: [ключ плашки, …] } — порядок прищепленных, без
// предела по числу. Привычка игрока, а не вид истории: общая для всех чатов, в
// тему из файла и в вид чата не входит.
//
// Прищепленная плашка ПЕРЕСТАВЛЯЕТСЯ в начало вкладки, а не копируется. Порядок
// накладывается дважды одной и той же функцией (разложитьТело): на разметку, пока
// вкладка собирается (index.js, прищепитьВРазметке), и на живые вкладки, когда игрок
// прищепил или снял (block-pins-ui.js). Место, где плашка стояла, помнит data-bp-i:
// снял прищепку — она вернулась туда же.
//
// Ключ плашки постоянный: data-bp (ставят сборщики там, где иначе не различить),
// ключ поля data-k, свой стат data-cst, класс из КЛЮЧ_ПО_КЛАССУ или путь правки
// data-edit. Плашка без ключа не прищепляется.

import { settings } from './settings.js?v=23.91.41-species.1';

const КОРЕНЬ = '.hud-tab-content > ';
// Чьи прямые дети — плашки. Тот же список, что ТЕЛА в wide-layout.js, плюс «Бой» и «Детская».
export const ТЕЛА_ПЛАШЕК = [
  '.hud-tab-content[data-who] > .hud-body', '.hud-kid-pane > .hud-body',
  КОРЕНЬ + '.hud-body.hud-cb', КОРЕНЬ + '.hud-memory-body', КОРЕНЬ + '.hud-body.hud-life', КОРЕНЬ + '.hud-body.hud-pets', '.hud-world-scroll',
  КОРЕНЬ + '.hud-diary-container:not(.is-alt)', '.hud-diary-container.is-alt > .hud-jv',
  КОРЕНЬ + '.hud-dream-container', '.hud-dream-container > .hud-dv',
].join(', ');

/** Телефон, перехваты и их старинные двойники — без прищепок (решение Саши). */
const БЕЗ_ПРИЩЕПОК = new Set(['phone', 'intercepts', 'casket', 'overheard']);
export const можноПрищепить = (вкладка) => !!вкладка && !БЕЗ_ПРИЩЕПОК.has(вкладка);

const КЛЮЧ_ПО_КЛАССУ = [
  ['hud-scene-mods', 'модификаторы'], ['hud-conseq', 'назревает'], ['f-unaware', 'не знает'], ['hud-perception', 'восприятие'],
  ['hud-memory-relgraph-slot', 'граф'], ['hud-life-hero', 'сводка'], ['hud-life-timers', 'таймеры'], ['hud-cb-line', 'ход боя'], ['hud-plc', 'правила места'],
];
const РАЗДЕЛИТЕЛЬ = 'hud-group-div';
// Едут вместе с плашкой: ✦ подсказок перед ней и «Ещё N из M» после.
const ПЕРЕД = '.hud-hint-box', ПОСЛЕ = '.hud-cap-more';
// Заставка вкладки, а не плашка: остаётся самой первой.
const ЗАСТАВКА = '.hud-dream-moon';

/** Ключ плашки или '' — такую не прищепить. */
export function ключПлашки(э) {
  if (!э || !э.classList || э.matches(`.${РАЗДЕЛИТЕЛЬ}, .hud-sign, ${ПЕРЕД}, ${ПОСЛЕ}, ${ЗАСТАВКА}`)) return '';
  const д = э.dataset;
  if (д.bp) return д.bp;
  if (д.k) return д.k;
  if (д.cst) return 'cst:' + д.cst;
  for (const [класс, ключ] of КЛЮЧ_ПО_КЛАССУ) if (э.classList.contains(класс)) return ключ;
  // Вера собрана из трёх разделов HUD, и путь правки у неё от хода к ходу разный.
  if (/^ep\/(?:fth|ch|wt)$/.test(д.edit || '')) return 'вера';
  return д.wlBlock === 'place' ? 'правила места' : д.edit || '';
}

/** Прищепленное во вкладке, по порядку. В настройках мог оказаться мусор — берём только строки. */
export function прищепленные(вкладка, s = settings) {
  const все = s && s.blockPins, список = все && typeof все === 'object' && Object.hasOwn(все, вкладка) ? все[вкладка] : null;
  return Array.isArray(список) ? [...new Set(список.filter(к => typeof к === 'string' && к))] : [];
}
export function задатьПрищепленные(вкладка, ключи, s = settings) {
  const все = {};
  for (const [в, к] of Object.entries((s.blockPins && typeof s.blockPins === 'object' && !Array.isArray(s.blockPins)) ? s.blockPins : {})) if (в !== вкладка && Array.isArray(к) && к.length) все[в] = к;
  const новые = [...new Set(ключи)];
  if (новые.length && можноПрищепить(вкладка)) все[вкладка] = новые;
  s.blockPins = все;
}

const группа = (э) => (/\bkind-([a-z]+)/.exec(э.getAttribute('class') || '') || [])[1] || (э.classList.contains('nsfw') ? 'nsfw' : '');
const вГруппе = (э, вид) => группа(э) === вид || (вид === 'nsfw' && э.classList.contains('nsfw'));

/**
 * Прищепленные — первыми, остальные — в своём порядке. Разделитель группы встаёт
 * перед первой из оставшихся плашек своей группы; не осталось ни одной — прячется.
 * отметка(плашка, прищеплена) рисует или убирает прищепку. → true, если порядок сменился.
 */
export function разложитьТело(тело, ключи, отметка = () => {}) {
  const дети = [...тело.children];
  const место = new Map(ключи.map((к, i) => [к, i]));
  const номер = (э) => { const к = ключПлашки(э); return к && место.has(к) ? место.get(к) : -1; };
  const былРазложен = дети.some(э => э.dataset.bpI !== undefined);
  if (!былРазложен && !дети.some(э => номер(э) >= 0)) return false;
  // Своё место: у нетронутой вкладки — как стоит. Узел появился позже («Ещё N из M»,
  // заменённая плашка) — сразу за соседом, после которого стоит.
  let прошлый = -1;
  дети.forEach((э, i) => {
    if (!былРазложен) э.dataset.bpI = String(i);
    else if (э.dataset.bpI === undefined) э.dataset.bpI = String(прошлый + 0.001);
    прошлый = parseFloat(э.dataset.bpI);
  });
  const исходно = дети.map((э, i) => ({ э, i, n: parseFloat(э.dataset.bpI) })).sort((a, b) => a.n - b.n || a.i - b.i).map(x => x.э);

  const заставка = [], разделители = [], куски = [];
  let перед = [];
  for (const э of исходно) {
    if (э.matches(ЗАСТАВКА)) заставка.push(э);
    else if (э.classList.contains(РАЗДЕЛИТЕЛЬ)) разделители.push(э);
    else if (э.matches(ПЕРЕД)) перед.push(э);
    else if (э.matches(ПОСЛЕ) && куски.length) куски.at(-1).узлы.push(э);
    else { куски.push({ э, узлы: [...перед, э] }); перед = []; }
  }
  const первые = куски.filter(к => номер(к.э) >= 0).sort((a, b) => номер(a.э) - номер(b.э));
  const прочие = куски.filter(к => номер(к.э) < 0);
  const порядок = [...заставка, ...первые.flatMap(к => к.узлы)];
  const ждут = new Set(разделители);
  for (const к of прочие) {
    for (const р of ждут) if (вГруппе(к.э, р.dataset.kind)) { порядок.push(р); р.classList.remove('hud-bp-none'); ждут.delete(р); }
    порядок.push(...к.узлы);
  }
  for (const р of ждут) { р.classList.add('hud-bp-none'); порядок.push(р); }
  порядок.push(...перед);

  // Двигаем только то, что стоит не там: у остальных целы прокрутка и анимации.
  let тут = тело.firstElementChild, сменился = false;
  for (const э of порядок) {
    if (э === тут) тут = тут.nextElementSibling;
    else { тело.insertBefore(э, тут); сменился = true; }
  }
  for (const к of куски) {
    const да = номер(к.э) >= 0;
    if (да || к.э.classList.contains('hud-bp')) отметка(к.э, да);
    к.э.classList.toggle('hud-bp', да);
  }
  return сменился;
}

// Свои статы «Памяти», «Быта» и «Мира» стоят рядом с телом вкладки, а не в нём
// (custom-stats.js, вставитьВВкладку). Прищепили — переезжают внутрь, к остальным;
// сняли — возвращаются. data-bp-home — место среди детей вкладки: до тела < 0 < после.
export const статыСнаружи = (панель) => [...панель.children].filter(э => э.classList.contains('hud-cst'));
function переселитьСтаты(панель, тело, ключи, отметка) {
  const снаружи = статыСнаружи(панель), внутри = [...тело.children].filter(э => э.dataset.bpHome !== undefined);
  if (!снаружи.length && !внутри.length) return;
  const дом = [...панель.children].find(э => э === тело || э.contains(тело));
  if (снаружи.some(э => э.dataset.bpHome === undefined)) {
    const дети = [...панель.children], ноль = дети.indexOf(дом);
    снаружи.forEach(э => { э.dataset.bpHome ??= String(дети.indexOf(э) - ноль); });
  }
  for (const э of снаружи) if (ключи.includes(ключПлашки(э))) тело.insertBefore(э, null);
  for (const э of внутри) {
    if (ключи.includes(ключПлашки(э))) continue;
    const н = Number(э.dataset.bpHome), сосед = [...панель.children].find(x => (x === дом ? 0 : x.dataset.bpHome === undefined ? NaN : Number(x.dataset.bpHome)) > н);
    отметка(э, false); э.classList.remove('hud-bp'); delete э.dataset.bpI;
    панель.insertBefore(э, сосед || null);
  }
}
/** Вся вкладка: свои статы и каждое тело. */
export function разложитьПанель(панель, ключи, отметка = () => {}) {
  const тела = [...панель.querySelectorAll(ТЕЛА_ПЛАШЕК)];
  if (тела.length) переселитьСтаты(панель, тела[0], ключи, отметка);
  тела.forEach(тело => разложитьТело(тело, ключи, отметка));
}

/** Прищепка: две деревянные половинки и пружина. Рисунок один, состояния — в css/block-pins.css. */
const ПОЛОВИНКА = '<path class="wood" d="M11.2 13.2L7.8 2.8C7.4 1.7 6.8 1.2 5.7 1.2 4.5 1.2 3.7 2.2 4 3.7L7.4 18l.5 13.4c0 .9.5 1.4 1.4 1.4H12"/>';
export const ПРИЩЕПКА_SVG = '<svg class="hud-bp-svg" viewBox="0 0 24 34" aria-hidden="true" focusable="false">'
  + `<g class="l">${ПОЛОВИНКА}</g><g class="r"><g transform="matrix(-1 0 0 1 24 0)">${ПОЛОВИНКА}</g></g>`
  + '<path class="coil" d="M12 18.4v14.2M9.5 15.4a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0"/></svg>';

export const кнопкаПрищепки = (вкл) => {
  const подпись = вкл ? 'Снять прищепку: плашка вернётся на своё место' : 'Прищепить: плашка встанет первой на вкладке';
  return `<button type="button" class="hud-bp-btn${вкл ? ' is-on' : ''}" data-bp-do="toggle" aria-pressed="${вкл}" aria-label="${подпись}" title="${подпись}">${вкл ? ПРИЩЕПКА_SVG : ''}</button>`;
};
export const своя = (э) => [...э.children].find(x => x.classList.contains('hud-bp-btn')) || null;
/** Прищеплена — яркая прищепка; сняли — убираем её, бледную вернёт расставитьПрищепки (block-pins-ui.js). */
export function отметить(э, вкл) {
  const была = своя(э);
  if (вкл && была && была.classList.contains('is-on')) return;
  if (была) была.remove();
  if (вкл) э.insertAdjacentHTML('beforeend', кнопкаПрищепки(true));
}

/** Разметка готовой вкладки → та же, но прищепленное первым. Прищепок нет — строку не трогаем. */
export function прищепитьВРазметке(html, вкладка) {
  const ключи = можноПрищепить(вкладка) ? прищепленные(вкладка) : [];
  if (!ключи.length || !html || typeof document === 'undefined') return html;
  try {
    const т = document.createElement('template');
    т.innerHTML = html;
    let есть = false;
    т.content.querySelectorAll('.hud-tab-content').forEach(панель => разложитьПанель(панель, ключи, (э, вкл) => { отметить(э, вкл); есть = true; }));
    return есть ? т.innerHTML : html;
  } catch (e) { console.warn('[TavernOS HUD] прищепки:', e); return html; }
}

// Имена плашек для списков: там, где ключ — не русское имя поля.
const ИМЕНА = {
  'модификаторы': 'Модификаторы сцены', 'nsfw': 'NSFW', 'ключ': 'Ключевое', 'граф': 'Граф отношений', 'сводка': 'Сводка быта', 'таймеры': 'Когда в последний раз', 'восприятие': 'Что о тебе думают',
  'бой:run': 'Погоня', 'бой:target': 'Кто где', 'бой:drop': 'Раны', 'бой:dagger': 'Оружие', 'бой:bolt': 'Адреналин', 'бой:head': 'Выдержка', 'бой:shield': 'Укрытия', 'бой:вид': 'Поле боя',
  'быт:после схватки': 'После схватки', 'быт:журнал': 'Журнал схваток',
  'me/inv': 'Приглашения', 'me/lg': 'Таймлайн', 'me/rt': 'Мини-карта маршрутов', 'me/md': 'Эмоции', 'me/fct': 'Важное', 'me/gun': 'Ружья Чехова', 'me/prm': 'Обещания', 'me/sec': 'Кто что знает', 'me/sec:шифр': 'Зашифрованные данные', 'me/mis': 'Недопонимания',
  'wd/nws': 'Главные новости', 'wd/rm': 'Слухи', 'wd/eco': 'Экономика', 'wd/cty': 'Городские службы', 'wd/fc': 'Прогноз погоды', 'wd/zd': 'Гороскоп', 'wd/afs': 'Афиша', 'wd/ad': 'Объявления', 'wd/com': 'Комментарии Сети', 'wd/rep': 'Фракции', 'mw': 'Тем временем',
  'ep/hon': 'Честь', 'ep/sup': 'Запасы', 'ep/hh': 'Домочадцы', 'ep/law': 'Суд и закон',
};
/** Имя плашки по ключу: своё, свой стат по его названию, имя после «pet/», иначе сам ключ с большой буквы. */
export function имяПлашки(ключ, s = settings) {
  const к = String(ключ);
  if (Object.hasOwn(ИМЕНА, к)) return ИМЕНА[к];
  if (к.startsWith('cst:')) return ((Array.isArray(s.customStats) ? s.customStats : []).find(x => x && x.id === к.slice(4)) || {}).name || 'Свой стат';
  const хвост = к.replace(/^(?:быт:|кто:|pet\/)/, '');
  return хвост.charAt(0).toUpperCase() + хвост.slice(1);
}
