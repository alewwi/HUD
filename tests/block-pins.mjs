// Прищепки: какие плашки вкладки стоят первыми (block-pins.js). Данные выдуманы.
import fs from 'node:fs';
const читать = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const П = await import('../block-pins.js');
const { defaultSettings } = await import('../settings.js');

let всего = 0, плохо = 0;
const проверить = (имя, ок, вышло = '') => { всего++; if (!ок) { плохо++; console.log('✗ ' + имя, вышло); } };
const равно = (имя, а, б) => проверить(имя, JSON.stringify(а) === JSON.stringify(б), JSON.stringify(а));

// Крошечная замена DOM: ровно то, чем пользуется раскладка.
class Узел {
  constructor(класс = '', данные = {}) { this.классы = new Set(класс.split(' ').filter(Boolean)); this.dataset = { ...данные }; this.children = []; this.parentElement = null; }
  get classList() { const к = this.классы; return { contains: (x) => к.has(x), add: (x) => к.add(x), remove: (x) => к.delete(x), toggle: (x, да) => (да ? к.add(x) : к.delete(x)) }; }
  getAttribute(и) { return и === 'class' ? [...this.классы].join(' ') : null; }
  matches(с) { return с.split(',').some(ч => this.классы.has(ч.trim().slice(1))); }
  get firstElementChild() { return this.children[0] || null; }
  get nextElementSibling() { const б = this.parentElement.children; return б[б.indexOf(this) + 1] || null; }
  insertBefore(э, перед) { if (э.parentElement) э.parentElement.children.splice(э.parentElement.children.indexOf(э), 1); э.parentElement = this; const i = перед ? this.children.indexOf(перед) : -1; this.children.splice(i < 0 ? this.children.length : i, 0, э); }
}
const тело = (...дети) => { const т = new Узел('hud-body'); дети.forEach(д => т.insertBefore(д, null)); return т; };
const поле = (к, вид = '') => new Узел('hud-row' + (вид ? (вид === 'nsfw' ? ' nsfw' : ' kind-' + вид) : ''), { k: к });
const раздел = (вид) => new Узел('hud-group-div', { kind: вид });
const имя = (э) => э.dataset.k || (э.dataset.kind ? '#' + э.dataset.kind + (э.classList.contains('hud-bp-none') ? '(нет)' : '') : [...э.классы][0]);
const вид = (т) => т.children.map(имя);

{
  const т = тело(new Узел('hud-scene-mods'), раздел('look'), поле('возраст', 'look'), поле('одежда', 'look'), раздел('mind'), поле('мысли', 'mind'), поле('рост', 'look'), new Узел('hud-sign'));
  const было = вид(т);
  проверить('прищепок нет — вкладку не трогаем', П.разложитьТело(т, []) === false && т.children.every(э => э.dataset.bpI === undefined));
  проверить('такой плашки здесь нет — тоже', П.разложитьТело(т, ['цели']) === false && т.children.every(э => э.dataset.bpI === undefined));
  const отмечены = [];
  П.разложитьТело(т, ['мысли', 'возраст'], (э, да) => отмечены.push(имя(э) + да));
  равно('прищепленные первыми, в порядке игрока; разделитель — у первой из оставшихся, пустой спрятан', вид(т), ['мысли', 'возраст', 'hud-scene-mods', '#look', 'одежда', 'рост', 'hud-sign', '#mind(нет)']);
  равно('прищепка нарисована на каждой', отмечены, ['возрастtrue', 'мыслиtrue']);
  проверить('без дублей', new Set(т.children).size === 8 && т.children.length === 8);
  П.разложитьТело(т, ['возраст', 'мысли']);
  равно('порядок сменили', вид(т).slice(0, 2), ['возраст', 'мысли']);
  проверить('второй раз ничего не двигает', П.разложитьТело(т, ['возраст', 'мысли']) === false);
  П.разложитьТело(т, []);
  равно('сняли всё — как было', вид(т), было);
}
{
  const ещё = new Узел('hud-cap-more'), совет = new Узел('hud-hint-box');
  const т = тело(new Узел('a', { edit: 'wd/nws' }), совет, new Узел('b', { edit: 'wd/eco' }), new Узел('hud-life-timers', { edit: 'life' }), ещё, new Узел('hud-memback'));
  П.разложитьТело(т, ['таймеры', 'wd/eco']);
  равно('«Ещё N из M» и ✦ едут со своей плашкой', вид(т), ['hud-life-timers', 'hud-cap-more', 'hud-hint-box', 'b', 'a', 'hud-memback']);
  const новая = new Узел('hud-cap-more'); т.insertBefore(новая, т.children[4].nextElementSibling);
  П.разложитьТело(т, []);
  равно('кнопка, появившаяся позже, остаётся за своей плашкой', вид(т), ['a', 'hud-cap-more', 'hud-hint-box', 'b', 'hud-life-timers', 'hud-cap-more', 'hud-memback']);
}
{
  const т = тело(new Узел('hud-dream-moon'), new Узел('x', { bp: 'кто:Вера' }), new Узел('y', { bp: 'кто:Глеб' }));
  П.разложитьТело(т, ['кто:Глеб']);
  равно('луна над снами остаётся сверху', т.children.map(э => э.dataset.bp || 'луна'), ['луна', 'кто:Глеб', 'кто:Вера']);
  const к = тело(раздел('nsfw'), поле('а', 'nsfw'), поле('б', 'nsfw')); П.разложитьТело(к, ['а']);
  равно('разделитель близости — у оставшейся', вид(к), ['а', '#nsfw', 'б']);
  const две = тело(поле('цели'), поле('мысли'), поле('мысли')); П.разложитьТело(две, ['мысли']);
  равно('две плашки с одним именем едут обе', вид(две), ['мысли', 'мысли', 'цели']);
}
// Без предела по числу: сорок плашек задом наперёд.
{
  const ключи = Array.from({ length: 40 }, (_, i) => 'поле ' + i), т = тело(...ключи.map(к => поле(к))), зад = [...ключи].reverse();
  П.разложитьТело(т, зад);
  равно('сорок прищепок', вид(т), зад);
  П.разложитьТело(т, []); равно('и обратно', вид(т), ключи);
}
// Свои статы «Памяти», «Быта» и «Мира» стоят рядом с телом: прищепили — внутрь, сняли — обратно.
{
  const стат = (id) => new Узел('hud-v hud-cst', { cst: id }), т = тело(поле('а'), поле('б'));
  const панель = new Узел('hud-tab-content'); [стат('верх'), стат('верх2'), т, стат('низ')].forEach(э => панель.insertBefore(э, null));
  панель.querySelectorAll = () => [т]; for (const э of панель.children) э.contains = (x) => э === x;
  const все = () => [панель.children.map(э => э.dataset.cst || 'тело').join(' '), т.children.map(э => э.dataset.cst || э.dataset.k).join(' ')], было = все();
  П.разложитьПанель(панель, ['б', 'cst:низ', 'cst:верх']);
  равно('свои статы среди прищепленных', все(), ['верх2 тело', 'б низ верх а']);
  П.разложитьПанель(панель, ['cst:верх']);
  равно('один сняли — он дома', все(), ['верх2 тело низ', 'верх а б']);
  П.разложитьПанель(панель, []);
  равно('сняли все — как было', все(), было);
  проверить('следов прищепки нет', панель.children.every(э => !э.classList.contains('hud-bp')));
}
// Настройка.
{
  const s = { blockPins: { memory: ['me/lg', 'me/lg', 5, ''], phone: ['x'] } };
  равно('повторы и мусор отброшены', П.прищепленные('memory', s), ['me/lg']);
  равно('битая настройка не роняет', [null, 'x', [], { memory: 'нет' }].map(b => П.прищепленные('memory', { blockPins: b })), [[], [], [], []]);
  равно('чужие имена из прототипа — не вкладка', П.прищепленные('constructor', { blockPins: {} }), []);
  П.задатьПрищепленные('world', ['wd/eco', 'wd/nws'], s); П.задатьПрищепленные('memory', [], s);
  равно('пустая вкладка из настройки уходит', s.blockPins, { phone: ['x'], world: ['wd/eco', 'wd/nws'] });
  равно('телефон, перехваты и их старинные двойники — без прищепок', ['phone', 'intercepts', 'casket', 'overheard', 'character', 'world', ''].map(П.можноПрищепить), [false, false, false, false, true, true, false]);
  проверить('разметка без прищепок — та же строка', П.прищепитьВРазметке('<div>x</div>', 'memory') === '<div>x</div>');
  проверить('по умолчанию ничего не прищеплено', JSON.stringify(defaultSettings.blockPins) === '{}' && defaultSettings.blockPinHint === 'on');
}
// Ключи и имена.
равно('имена', ['wd/eco', 'быт:сон', 'pet/Корица', 'кто:Вера', 'мысли', 'cst:a', 'cst:нет', 'constructor'].map(к => П.имяПлашки(к, { customStats: [{ id: 'a', name: 'Мана' }] })), ['Экономика', 'Сон', 'Корица', 'Вера', 'Мысли', 'Мана', 'Свой стат', 'Constructor']);
равно('вера — один ключ, из какого раздела ни собрана', ['ep/fth', 'ep/ch', 'ep/wt'].map(edit => П.ключПлашки(new Узел('s', { edit }))), ['вера', 'вера', 'вера']);
{
  const память = читать('render/memory.js');
  проверить('«Кто что знает» и «Зашифрованные данные» различаются', (память.match(/data-bp="me\/sec:шифр"/g) || []).length === (память.match(/data-edit="me\/sec"><span class="hud-key">🤫/g) || []).length);
  const и = читать('index.js');
  проверить('обе сборки вкладки идут через прищепки', (и.match(/прищепитьВРазметке\(замер\('вкладка:'/g) || []).length === 2);
  проверить('стили подключены', /\['block-pins'\]/.test(читать('css-loader.js')) && /\.\/block-pins\.css/.test(читать('css/all.css')));
  проверить('ни тема из файла, ни вид чата прищепки не уносят', !/blockPins/.test(читать('theme-file.js') + читать('chat-looks.js')));
}
// «Кастомизация»: разделы окна собираются позже подключения, поэтому слушает само окно.
{
  const у = читать('block-pins-ui.js'), раздел = у.slice(у.indexOf('export function подключитьРазделПрищепок'), у.indexOf('/* --- Слушатели --- */'));
  проверить('крестик у прищепки живёт на окне', /окно\.addEventListener\('click'/.test(раздел) && !/if \(!раздел\) return/.test(раздел));
  проверить('после «Шаг назад» карточка перекладывается', /addEventListener\('hud-theme-changed', \(\) => \{ переложитьПлашки\(\);/.test(у));
}
// Два состояния: пустой контур (маской, без узлов в разметке) и цветная прищепка.
{
  const у = читать('block-pins-ui.js'), стили = читать('css/block-pins.css');
  проверить('свободная — без рисунка в разметке, прищеплённая — с ним', !/<svg/.test(П.кнопкаПрищепки(false)) && /<svg/.test(П.кнопкаПрищепки(true)) && /aria-pressed="true"/.test(П.кнопкаПрищепки(true)));
  проверить('контур нарисован в стилях', /\.hud-bp-btn:not\(\.is-on\)::after/.test(стили) && /--bp-contour: url\(/.test(стили));
  const список = у.slice(у.indexOf('function строкиПанели'), у.indexOf('function наполнитьПанель'));
  проверить('в «Порядке плашек» только прищепленные', /return ключи\.map\(/.test(список) && !/data-bp-do="(?:row|clear)"/.test(у));
  const настройка = у.match(/'blockPinHint'[^\n]*?\[\['on'[^\n]*?\['(\w+)'/);
  проверить('настройка: на всех плашках или под мышью', настройка?.[1] === 'hover' && /blockPinHint !== 'hover'/.test(у));
}
// Прищепка не ложится на соседние кнопки: место под неё есть всегда, в «Мире» она напротив ✦.
{
  const у = читать('block-pins-ui.js'), стили = читать('css/block-pins.css');
  проверить('место под прищепку в обоих режимах', /classList\.add\('hud-bp-can'\)/.test(у) && !/classList\.(?:remove|toggle)\('hud-bp-can'/.test(у));
  проверить('заголовок строки не доходит до прищепки', /\.hud-bp-can\) > \.hud-key,[^{]*\{ padding-inline-end: \d+px/.test(стили));
  проверить('«Мир»: прищепка слева', /\.hud-world-scroll > \* > \.hud-bp-btn \{ right: auto; left: 8px; \}/.test(стили));
}
// Широкая карточка: прищепленное — своими разделами.
{
  const { разделыПрищепок } = await import('../wide-layout.js');
  равно('плашка во всю ширину стоит сама', разделыПрищепок(['а', 'б', 'ГРАФ', 'в'], (э) => э === 'ГРАФ').map(р => р.дети), [['а', 'б'], ['ГРАФ'], ['в']]);
}
console.log(`\nпроверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
