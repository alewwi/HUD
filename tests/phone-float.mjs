// hud-manager/tests/phone-float.mjs
//
// Плавающий телефон (phone-float.js) и обои телефона (render/phone-settings.js):
// — кнопка не уходит за край окна, запомненное место — доли окна;
// — обои и фон чата: в стиль попадают только известные варианты и наши
//   снимки (data:-картинки), ключи — из букв и цифр. Чужой файл чата не может
//   подсунуть адрес-«маячок» или кусок CSS.
// Без модели: node tests/phone-float.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.innerWidth = 1000; globalThis.innerHeight = 800;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {} };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 300)); } else console.log('✓', что); };

const { settings } = await м('settings.js');
const пф = await м('phone-float.js');
const { место, прижать } = пф._дляТестов;

// --- Место кнопки ----------------------------------------------------------------
settings.phoneFloatPos = null;
{ const п = место(); проверить('без места — у правого края, в верхней трети', п.x === 1000 - 50 - 14 && п.y === Math.round(800 * 0.36), JSON.stringify(п)); }
settings.phoneFloatPos = { x: 0.5, y: 0.5 };
{ const п = место(); проверить('место — доли окна, центр кнопки', п.x === 475 && п.y === 375, JSON.stringify(п)); }
settings.phoneFloatPos = { x: 5, y: -3 };
{ const п = место(); проверить('место за окном прижимается к краю', п.x === 1000 - 50 - 6 && п.y === 6, JSON.stringify(п)); }
settings.phoneFloatPos = { x: 'a', y: null };
{ const п = место(); проверить('испорченное место — как без места', п.x === 1000 - 50 - 14, JSON.stringify(п)); }
{ const п = прижать(-100, 5000); проверить('прижать держит кнопку в окне', п.x === 6 && п.y === 800 - 50 - 6, JSON.stringify(п)); }
// Узкий и широкий экран — своё место: синхронизация настроек не переносит
// место с ПК на телефон.
settings.phoneFloatPos = null;
const { запомнитьМесто } = пф._дляТестов;
запомнитьМесто(0.1, 0.9);
проверить('на широком экране место пишется как wide', settings.phoneFloatPos.wide && settings.phoneFloatPos.wide.x === 0.1 && !settings.phoneFloatPos.narrow, JSON.stringify(settings.phoneFloatPos));
globalThis.innerWidth = 375; globalThis.innerHeight = 800;
{ const п = место(); проверить('на узком экране место с ПК не берётся', п.x === 375 - 50 - 14, JSON.stringify(п)); }
запомнитьМесто(0.5, 0.2);
проверить('узкое место рядом с широким', settings.phoneFloatPos.narrow.x === 0.5 && settings.phoneFloatPos.wide.x === 0.1, JSON.stringify(settings.phoneFloatPos));
settings.phoneFloatPos = { x: 0.5, y: 0.5 };
{ const п = место(); проверить('старое место {x, y} годится и узкому', п.x === Math.round(0.5 * 375 - 25), JSON.stringify(п)); }
// Телефон боком шире 600px, но это телефон: место узкого экрана, не ПК.
settings.phoneFloatPos = { wide: { x: 0.1, y: 0.9 }, narrow: { x: 0.5, y: 0.2 } };
globalThis.matchMedia = (q) => ({ matches: /pointer:\s*coarse/.test(q) });
globalThis.innerWidth = 844; globalThis.innerHeight = 390;
{ const п = место(); проверить('телефон боком берёт место узкого экрана', п.x === Math.round(0.5 * 844 - 25) && п.y === Math.round(0.2 * 390 - 25), JSON.stringify(п)); }
globalThis.matchMedia = () => ({ matches: false });
{ const п = место(); проверить('низкое окно на ПК (мышь) — место широкого', п.x === Math.round(0.1 * 844 - 25), JSON.stringify(п)); }
delete globalThis.matchMedia;
globalThis.innerWidth = 1000; globalThis.innerHeight = 800;
settings.phoneFloatPos = null;

// --- Обои и фон чата ----------------------------------------------------------------
const н = await м('render/phone-settings.js');
const снимок = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4';
проверить('вариант обоев блокировки', н.правилоОбоев('abc1', { lock: { p: 'aurora' } }).includes('.hud-phone-lockscreen'));
проверить('обои главного экрана — под всем разблокированным экраном', /\.hud-phone-unlocked\.hud-phone-unlocked:not\(:has\(\.hud-phone-app-view\.active\)\)\{background:/.test(н.правилоОбоев('abc1', { home: { p: 'dusk' } })));
проверить('своё фото в обоях', н.правилоОбоев('abc1', { home: { img: снимок } }).includes(снимок));
// Тёмное стекло корпуса (::after) лежало поверх обоев главного экрана — фото
// тонуло в темноте. Убираем его только на главном экране со своими обоями,
// одним условием (:has() внутри :has() браузер выбрасывает вместе с правилом).
{
  const дом = н.правилоОбоев('abc1', { home: { img: снимок } });
  const стекло = дом.match(/[^}]*::after\{display:none !important;\}/);
  проверить('на главном экране со своими обоями тёмное стекло корпуса убрано', !!стекло && стекло[0].includes('.unlocked:not(:has(.hud-phone-app-view.active))'));
  проверить('в правиле стекла нет :has() внутри :has()', !!стекло && !/:has\([^)]*:has\(/.test(стекло[0]));
  проверить('обои только блокировки стекло главного экрана не трогают', !н.правилоОбоев('abc1', { lock: { p: 'aurora' } }).includes('::after'));
  // Мелкие буквы прямо на обоях получают тёмную тень (на светлом фото их не
  // было видно), и у каждого селектора со свечением — свой префикс html.
  const тень = /\.hud-phone-app > small[^{]*\{text-shadow:0 1px 2px/;
  проверить('подписи значков на своих обоях — с тёмной тенью', тень.test(дом));
  const блок = н.правилоОбоев('abc1', { lock: { p: 'aurora' } });
  проверить('дата и строка состояния блокировки — с тёмной тенью', /\.hud-phone-lock-day[^{]*\{text-shadow:0 1px 2px/.test(блок) && блок.includes('.hud-phone-statusline'));
  const сосвечением = блок.split('}').find(п => п.includes('var(--hud-glow')) || '';
  проверить('префикс свечения у каждого селектора списка', сосвечением.split('{')[0].split(',').every(с => с.trim().startsWith('html:not(.hud-phone-noglow) ')));
  проверить('без своих обоев теней нет', !н.правилоОбоев('abc1', { pw: { img: снимок } }).includes('text-shadow'));
}
проверить('внешний адрес в обоях не проходит', н.правилоОбоев('abc1', { home: { img: 'https://evil.example/t.png' } }) === '');
проверить('кавычки и CSS в снимке не проходят', н.правилоОбоев('abc1', { lock: { img: 'data:image/png;base64,AA") } * {display:none} x{a:url("' } }) === '');
проверить('чужой ключ обоев не проходит', н.правилоОбоев('a"]{}', { lock: { p: 'aurora' } }) === '' && н.правилоОбоев('__proto__', { lock: { p: 'aurora' } }) === '');
проверить('обои не объектом — пусто', н.правилоОбоев('abc1', 'x') === '' && н.правилоОбоев('abc1', null) === '');
проверить('неизвестный вариант — пусто', н.правилоОбоев('abc1', { lock: { p: 'nope' } }) === '');
проверить('фон чата: чужой ключ не проходит', н.правилоФона('x"],*{display:none}[a="', { p: 'night' }) === '');
проверить('фон чата: внешний адрес не проходит', н.правилоФона('abc1', { img: 'http://evil/x.png' }) === '');
проверить('фон чата: наш снимок', н.правилоФона('abc1', { img: снимок }).includes(снимок));
проверить('фон чата: вариант', н.правилоФона('abc1', { p: 'night' }).includes('data-bgk="abc1"'));
проверить('у обоев свои варианты поверх фонов чата', н.ОБОИ.length > н.ФОНЫ_ЧАТА.length && new Set(н.ОБОИ.map(([к]) => к)).size === н.ОБОИ.length);

// --- Затемнение и размытие обоев -----------------------------------------------
{
  const п = н.правилоОбоев('abc1', { lock: { p: 'aurora', d: 40, b: 8 } });
  проверить('обои рисует слой экрана, а сам экран прозрачный', п.includes('.hud-phone-lockscreen.hud-phone-lockscreen{background:transparent') && п.includes('> .hud-phone-wall::before{background:'), п);
  проверить('размытие — фильтром слоя', п.includes('filter:blur(8px)'), п);
  проверить('затемнение — слоем поверх обоев', п.includes('rgba(0,0,0,0.4)'), п);
  проверить('размытие и затемнение не выходят за пределы', н.фонОбоев({ p: 'mono', d: 500 }, 'lock').includes('rgba(0,0,0,0.85)') && !н.правилоОбоев('abc1', { lock: { p: 'mono', b: 99 } }).includes('blur(99'));
  проверить('у фото без своего затемнения — притемнение по умолчанию', н.фонОбоев({ img: снимок }, 'home').includes('rgba(0,0,0,0.4)'));
  проверить('у варианта без затемнения — без слоя тени', !н.фонОбоев({ p: 'dusk' }, 'home').includes('rgba(0,0,0,'));
  проверить('пока открыто приложение, обоев главного экрана нет', /:not\(:has\(\.hud-phone-app-view\.active\)\)\{background:transparent/.test(н.правилоОбоев('abc1', { home: { p: 'dusk' } })));
}

// --- Пузыри отдельного чата ------------------------------------------------------
проверить('пузыри чата: палитра — переменные на ленте', н.правилоФона('abc1', { u: 'ember' }).includes('--hud-msg-out-start:#c23a1f'));
проверить('пузыри чата: чужая палитра не проходит', н.правилоФона('abc1', { u: 'x;}*{display:none' }) === '');
проверить('фон и пузыри чата вместе', (() => { const п = н.правилоФона('abc1', { p: 'night', u: 'mint' }); return п.includes('background:') && п.includes('--hud-msg-in'); })());

// --- Готовые темы и пресеты -------------------------------------------------------
проверить('у тем свои id и все ключи темы — цвета или числа', new Set(н.ТЕМЫ_ТЕЛЕФОНА.map(т => т.id)).size === н.ТЕМЫ_ТЕЛЕФОНА.length
  && н.ТЕМЫ_ТЕЛЕФОНА.every(т => н.КЛЮЧИ_ТЕМЫ.every(к => к === 'phoneBubbleStyle' || /^#[0-9a-f]{6}$/i.test(String(т.з[к])) || Number.isFinite(т.з[к]))));
проверить('у каждой темы известный вид пузырей', н.ТЕМЫ_ТЕЛЕФОНА.every(т => н.ВИДЫ_ПУЗЫРЕЙ.some(([к]) => к === т.з.phoneBubbleStyle)));
{
  const корень = { dataset: {}, classList: { toggle() {} }, style: { setProperty() {}, removeProperty() {} } };
  settings.phoneBubbleStyle = 'glass'; н.применитьВидТелефона(корень);
  const есть = корень.dataset.hudBub === 'glass';
  settings.phoneBubbleStyle = 'x"]{}'; н.применитьВидТелефона(корень);
  const чужой = !корень.dataset.hudBub;
  settings.phoneBubbleStyle = 'classic'; н.применитьВидТелефона(корень);
  проверить('вид пузырей — на корне, чужой и обычный не ставятся', есть && чужой && !корень.dataset.hudBub);
}
проверить('палитры пузырей — цвета', н.ПАЛИТРЫ_ПУЗЫРЕЙ.every(([, ...ц]) => ц.every(x => /^#[0-9a-f]{6}$/i.test(x))));
{
  const ч = н.чистыйПресет({ phoneAccent: '#ff0000', phoneLockDate: false, phoneBlur: 9, enablePhone: false, phoneFont: 'x;}</style>', msgInBg: { a: 1 } });
  проверить('пресет берёт только свои ключи и простые значения', ч.phoneAccent === '#ff0000' && ч.phoneLockDate === false && ч.phoneBlur === 9 && !('enablePhone' in ч) && !('phoneFont' in ч) && !('msgInBg' in ч), JSON.stringify(ч));
  проверить('пресет из мусора — пустой', Object.keys(н.чистыйПресет(null)).length === 0 && Object.keys(н.чистыйПресет('x')).length === 0);
}

// --- Часы блокировки --------------------------------------------------------------
{
  const стиль = {}, корень = { dataset: {}, classList: { toggle() {} }, style: { setProperty: (к, з) => { стиль[к] = з; }, removeProperty: (к) => { delete стиль[к]; } } };
  Object.assign(settings, { phoneLockScale: 999, phoneLockWeight: '700', phoneLockColor: '#ff8800', phoneLockDate: false });
  н.применитьВидТелефона(корень);
  проверить('часы: размер прижат, начертание, цвет и дата — на корне', стиль['--hud-lock-k'] === '1.4' && корень.dataset.hudLockW === '700' && стиль['--hud-lock-ink'] === '#ff8800' && корень.dataset.hudLockDate === 'off', JSON.stringify([стиль, корень.dataset]));
  Object.assign(settings, { phoneLockScale: 100, phoneLockWeight: 'bold;', phoneLockColor: 'red;}', phoneLockDate: true });
  н.применитьВидТелефона(корень);
  проверить('часы: чужие значения не проходят', !корень.dataset.hudLockW && !('--hud-lock-ink' in стиль) && !корень.dataset.hudLockDate && !корень.dataset.hudLockInk, JSON.stringify([стиль, корень.dataset]));
  Object.assign(settings, { phoneLockScale: 100, phoneLockWeight: '', phoneLockColor: '', phoneLockDate: true });
}

// --- Главный экран: порядок и док --------------------------------------------------
{
  const п = (...id) => id.map(x => ({ id: x }));
  const приложения = п('calls', 'weather', 'messages', 'notes', 'settings');
  settings.phoneHomeOrder = []; settings.phoneDock = [];
  let р = н.раскладкаГлавного(приложения);
  проверить('без настроек — обычный порядок и без дока', р.сетка.map(a => a.id).join() === 'calls,weather,messages,notes,settings' && р.док.length === 0);
  settings.phoneHomeOrder = ['notes', 'messages']; settings.phoneDock = ['settings', 'calls'];
  р = н.раскладкаГлавного(приложения);
  проверить('свой порядок, остальные следом; док — по своему порядку', р.сетка.map(a => a.id).join() === 'notes,messages,weather' && р.док.map(a => a.id).join() === 'settings,calls', JSON.stringify(р));
  settings.phoneHomeOrder = ['x"]', 42, 'notes', 'notes']; settings.phoneDock = ['calls', 'calls', 'messages', 'notes', 'weather', 'settings', 'zzz'];
  р = н.раскладкаГлавного(приложения);
  проверить('мусор и повторы отброшены, в доке не больше четырёх', р.док.length === 4 && р.сетка.map(a => a.id).join() === 'settings', JSON.stringify(р));
  settings.phoneDock = ['music']; р = н.раскладкаГлавного(приложения);
  проверить('док без выключенного приложения — пустой', р.док.length === 0 && р.сетка.length === 5);
  settings.phoneHomeOrder = []; settings.phoneDock = [];
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
