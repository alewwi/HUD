// hud-manager/tests/phone-owner-look.mjs
//
// Свой вид у каждого телефона и свои фото в «Галерее» (render/phone-settings.js,
// render/phone-extra.js):
// — свой вид владельца лежит в метаданных чата (hud_phone_look) и берёт только
//   ключи вида; метки вида пишутся на вкладку телефона, а не на корень;
// — переменные цвета своего вида — правилом на вкладку, чужое значение из
//   файла чата не пробивается в стиль;
// — снимок «Галереи» получает постоянный ключ, своё фото рисуется стилем
//   только из нашего data:-снимка.
// Без модели: node tests/phone-owner-look.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {} };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const meta = {};
globalThis.SillyTavern = { getContext: () => ({ chatMetadata: meta, saveMetadataDebounced() {} }) };
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 300)); } else console.log('✓', что); };

const { settings } = await м('settings.js');
const н = await м('render/phone-settings.js');
const г = await м('render/phone-extra.js');

// --- Свой вид: чистка записи ------------------------------------------------------
{
  const ч = н.чистыйВид({ phoneDevice: 'android', phoneAccent: '#112233', phoneGlow: 'off', phoneIconsView: 'x', enablePhone: false, phoneFont: 'a;}</style>', phoneThemeAuto: 'yes' });
  проверить('свой вид берёт только ключи вида', ч.phoneDevice === 'android' && ч.phoneAccent === '#112233' && !('phoneGlow' in ч) && !('phoneIconsView' in ч) && !('enablePhone' in ч) && !('phoneFont' in ч), JSON.stringify(ч));
  проверить('наследование темы — только настоящее true', ч.phoneThemeAuto === false && н.чистыйВид({ phoneThemeAuto: true }).phoneThemeAuto === true);
  // Набор значков — свой у каждого телефона (Vamp на одном не ставится другому); свечение — общее.
  проверить('свечение общее, набор значков — свой', !н.КЛЮЧИ_ВИДА.includes('phoneGlow') && н.КЛЮЧИ_ВИДА.includes('phoneIconsView') && н.КЛЮЧИ_ВИДА.includes('phoneDevice') && н.КЛЮЧИ_ВИДА.includes('phoneBubbleStyle'));
  проверить('свой набор значков — только из списка наборов', н.чистыйВид({ phoneIconsView: 'vamp' }).phoneIconsView === 'vamp' && !('phoneIconsView' in н.чистыйВид({ phoneIconsView: 'x' })) && !('phoneIconsView' in н.чистыйВид({ phoneIconsView: 'constructor' })));
}

// --- Метки на вкладке телефона ----------------------------------------------------
Object.assign(settings, { phoneDevice: 'keypad', phoneCracks: 'off', phoneBubbleStyle: 'classic', phoneLockColor: '', phoneLockDate: true, phoneThemeAuto: true });
{
  const а = н.атрибутыТелефона('abc1');
  проверить('без своего вида — общий аппарат на вкладке', а.includes('data-phone-k="abc1"') && а.includes('data-hud-phone="keypad"'), а);
  meta.hud_phone_look = { abc1: { phoneDevice: 'android', phoneBubbleStyle: 'glass', phoneLockColor: '#ff8800', phoneThemeAuto: false } };
  const б = н.атрибутыТелефона('abc1');
  проверить('свой вид — свой аппарат, пузыри и цвет часов', б.includes('data-hud-phone="android"') && б.includes('data-hud-bub="glass"') && б.includes('data-hud-lock-ink="1"'), б);
  проверить('другой владелец — общий вид', н.атрибутыТелефона('zzz9').includes('data-hud-phone="keypad"'));
  проверить('чужой ключ не попадает в разметку', н.атрибутыТелефона('a"b') === '' && н.атрибутыТелефона('') === '');
  meta.hud_phone_look = { abc1: { phoneDevice: 'x"]{}' } };
  проверить('кусок CSS вместо аппарата отброшен — общий аппарат', н.атрибутыТелефона('abc1').includes('data-hud-phone="keypad"') && !н.атрибутыТелефона('abc1').includes(']{'), н.атрибутыТелефона('abc1'));
  meta.hud_phone_look = { abc1: { phoneDevice: 'tablet' } };
  проверить('неизвестный аппарат из файла чата — первый вариант', н.атрибутыТелефона('abc1').includes('data-hud-phone="iphone"'), н.атрибутыТелефона('abc1'));
  meta.hud_phone_look = { abc1: { phoneThemeAuto: false, phoneBgStart: '#101018' } };
  проверить('своя тёмная тема — тон вкладки dark, у другого телефона — light', н.атрибутыТелефона('abc1').includes('data-hud-phone-tone="dark"') && н.атрибутыТелефона('zzz9').includes('data-hud-phone-tone="light"'), н.атрибутыТелефона('abc1'));
  meta.hud_phone_look = { abc1: { phoneThemeAuto: false, phoneBgStart: '#f4f0ea' } };
  проверить('своя светлая тема — тон light', н.атрибутыТелефона('abc1').includes('data-hud-phone-tone="light"'));
  meta.hud_phone_look = { abc1: 'мусор' };
  проверить('испорченная запись — общий вид', н.атрибутыТелефона('abc1').includes('data-hud-phone="keypad"') && н.видВладельца('abc1') === null);
  delete meta.hud_phone_look;
}
{
  // Общий вид уходит с корня: иначе метка корня перебила бы свою у телефона.
  const корень = { dataset: { hudPhone: 'android', hudBub: 'glass' }, classList: { toggle() {} }, style: { setProperty() {}, removeProperty() {} } };
  н.отметитьТелефоны(корень);
  проверить('метки вида снимаются с корня', !корень.dataset.hudPhone && !корень.dataset.hudBub, JSON.stringify(корень.dataset));
}

// --- Переменные цвета своего вида ---------------------------------------------------
{
  const п = н.правилоВида('abc1', { phoneThemeAuto: false, phoneBgStart: '#101a33', phoneBgEnd: '#05070f', phoneAccent: '#7fb4ff', phoneBlur: 14, msgOutStart: '#3d6fd8', msgOutEnd: '#7fb4ff', msgInBg: '#ffffff', phoneFrameColor: '#1b2233' });
  проверить('правило — на вкладку этого телефона', п.startsWith('.hud-tab-content.hud-tab-content[data-phone-k="abc1"]{'), п.slice(0, 80));
  проверить('акцент, корпус и пузыри своего вида', п.includes('--hud-phone-accent-user:#7fb4ff') && п.includes('--hud-phone-frame-user:#1b2233') && п.includes('--hud-msg-out-start:#3d6fd8'), п);
  const авто = н.правилоВида('abc1', { phoneThemeAuto: true, phoneAccent: '#000000' });
  settings.accentColor = '#de859f';
  const авто2 = н.правилоВида('abc1', { phoneThemeAuto: true, phoneAccent: '#000000' });
  проверить('«Как HUD» берёт акцент темы HUD, а не свой', авто2.includes('--hud-phone-accent-user:#de859f') && !авто2.includes('#000000;') && авто.length > 0, авто2);
  const злой = н.правилоВида('abc1', { phoneThemeAuto: false, phoneAccent: 'red;}body{display:none', phoneFrameColor: 'url(x)', msgInBg: '}' });
  проверить('чужие значения не пробивают стиль', !злой.includes('display:none') && !злой.includes('url(') && (злой.match(/\{/g) || []).length === 1 && (злой.match(/\}/g) || []).length === 1, злой);
  const кав = н.правилоВида('abc1', { phoneThemeAuto: false, phoneFont: "x'" });
  проверить('непарная кавычка в шрифте убрана', !кав.includes("'"), кав);
  const ком = н.правилоВида('abc1', { phoneThemeAuto: false, phoneFont: 'a/*' });
  проверить('«/*» в шрифте убрано', !ком.includes('/*'), ком);
  const пиксель = н.правилоВида('abc1', { phoneThemeAuto: false, phoneFont: "'Press Start 2P', cursive" });
  проверить('обычный шрифт в кавычках остаётся', пиксель.includes("--hud-phone-font-user:'Press Start 2P', cursive"), пиксель);
  проверить('чужой ключ — без правила', н.правилоВида('a b', { phoneAccent: '#ffffff' }) === '' && н.правилоВида('abc1', null) === '');
}

// --- Галерея: ключи снимков и свои фото ----------------------------------------------
{
  const html = г.buildGalleryApp([{ title: 'Пляж', time: '10:00' }, { title: 'Пляж', time: '11:00' }, { title: 'Кот', desc: 'спит' }], '');
  const ключи = [...html.matchAll(/data-pgl-k="([a-z0-9]+)"/g)].map(x => x[1]);
  проверить('у каждого снимка свой ключ, одинаковые названия различаются', ключи.length === 3 && new Set(ключи).size === 3 && ключи.every(к => /^[a-z0-9]{1,16}$/.test(к)), JSON.stringify(ключи));
  проверить('в раскрытом снимке есть «Своё фото» и «Убрать фото»', (html.match(/data-pgl-photo/g) || []).length === 3 && (html.match(/data-pgl-clear/g) || []).length === 3);
  // Новый снимок с тем же названием встаёт сверху — старый ключ не меняется.
  const ещё = г.buildGalleryApp([{ title: 'Пляж', time: '12:00' }, { title: 'Пляж', time: '11:00' }, { title: 'Пляж', time: '10:00' }, { title: 'Кот', desc: 'спит' }], '');
  const ключи2 = [...ещё.matchAll(/data-pgl-k="([a-z0-9]+)"/g)].map(x => x[1]);
  проверить('новый снимок с тем же названием не забирает ключ старого', ключи2.length === 4 && new Set(ключи2).size === 4 && ключи.every(к => ключи2.includes(к)), JSON.stringify([ключи, ключи2]));
  проверить('снимки без названия и подписи различаются по времени', г.ключСнимка({ time: '10:00' }) !== г.ключСнимка({ time: '11:00' }));
  проверить('ключ снимка держится за название, а не за время', г.ключСнимка({ title: 'Пляж', time: '10:00' }) === г.ключСнимка({ title: '  пляж ', time: '23:00' }));
  const img = 'data:image/webp;base64,QUJD';
  const п = н.правилоОбоев('abc1', { gl: { [ключи[0]]: img, 'плохой': img, ok2: 'https://x.example/a.png', ok3: img + '");}' } });
  проверить('своё фото снимка — стилем по ключу', п.includes(`.hud-pgl-item[data-pgl-k="${ключи[0]}"] .hud-pgl-ph.hud-pgl-art{background:url("${img}")`), п.slice(0, 200));
  проверить('чужой адрес, чужой ключ и обрывок CSS не проходят', !п.includes('x.example') && !п.includes('плохой') && !п.includes('ok3'), п);
  проверить('«Убрать фото» видно только у снимка со своим фото', п.includes(`[data-pgl-k="${ключи[0]}"] [data-pgl-clear]{display:inline-flex;}`));
  проверить('без своих фото и обоев — пустое правило', н.правилоОбоев('abc1', { gl: {} }) === '');
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
