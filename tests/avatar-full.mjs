// hud-manager/tests/avatar-full.mjs
//
// Баннер и визитка берут оригинал картинки, а не миниатюру Таверны 96×144
// (с 23.90.86), и HUD дружит с расширениями вроде AvatarDeblur: они меняют
// миниатюры на оригиналы прямо в разметке, а HUD не возвращает миниатюру назад.
// node tests/avatar-full.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, getAttribute: () => null });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null, body: узел(), addEventListener() {}, dispatchEvent() {} };
globalThis.location = { href: 'http://localhost:8000/', origin: 'http://localhost:8000' };
globalThis.addEventListener = () => {};
const ctx = { chatId: 'c1', name1: 'Марк Грей', name2: 'Глеб', characterId: 0, userAvatar: 'Марк Грей.png',
  characters: [{ name: 'Глеб', avatar: 'gleb.png' }], chat: [], chatMetadata: {},
  getRequestHeaders: () => ({}), eventTypes: {}, eventSource: { on() {} } };
globalThis.SillyTavern = { getContext: () => ctx };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const м = (f) => import('file:///' + path.join(КОРЕНЬ, f).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
const A = await м('avatars.js');

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно); } else console.log('✓', что); };

// --- Миниатюра → оригинал ---
const п = A.полнаяКартинка;
проверить('персонаж', п('/thumbnail?type=avatar&file=gleb.png') === '/characters/gleb.png', п('/thumbnail?type=avatar&file=gleb.png'));
проверить('персона с пробелом и кириллицей', п('/thumbnail?type=persona&file=' + encodeURIComponent('Марк Грей.png')) === '/User%20Avatars/' + encodeURIComponent('Марк Грей.png'));
проверить('фон', п('/thumbnail?type=bg&file=room.jpg') === '/backgrounds/room.jpg');
проверить('метка времени &t= уходит', п('/thumbnail?type=avatar&file=a.png&t=123') === '/characters/a.png');
проверить('полный адрес остаётся полным', п('http://localhost:8000/thumbnail?type=avatar&file=a.png') === 'http://localhost:8000/characters/a.png');
проверить('не миниатюра — как есть', п('/user/images/x.png') === '/user/images/x.png');
const данные = 'data:image/png;base64,iVBORw0KGgo=';
проверить('data: — как есть', п(данные) === данные);
проверить('чужой type — как есть', п('/thumbnail?type=other&file=a.png') === '/thumbnail?type=other&file=a.png');
проверить('без file — как есть', п('/thumbnail?type=avatar') === '/thumbnail?type=avatar');
проверить('пусто — как есть', п('') === '' && п(null) === null && п(undefined) === undefined);
проверить('/thumbnail в имени файла не трогает', п('/characters/thumbnail.png') === '/characters/thumbnail.png');
проверить('файл с апострофом и решёткой', п('/thumbnail?type=avatar&file=' + encodeURIComponent("O'Neil #2.png")) === '/characters/' + encodeURIComponent("O'Neil #2.png"));

// --- Одна ли картинка ---
const о = A.однаКартинка;
// AvatarDeblur пишет `/${encodeURIComponent(folder)}/${file}`, где file уже раскодирован.
проверить('миниатюра = её оригинал от AvatarDeblur', о('/thumbnail?type=avatar&file=' + encodeURIComponent('Вера Грей.png'), '/characters/Вера Грей.png'));
проверить('персона: %20 и пробел', о('/thumbnail?type=persona&file=p.png', '/User Avatars/p.png') && о('/User%20Avatars/p.png', '/thumbnail?type=persona&file=p.png'));
проверить('относительный = полный', о('/characters/a.png', 'http://localhost:8000/characters/a.png'));
проверить('с меткой времени = без', о('/thumbnail?type=avatar&file=a.png&t=5', '/characters/a.png'));
проверить('разные файлы — разные', !о('/thumbnail?type=avatar&file=a.png', '/characters/b.png'));
проверить('персонаж и персона с одним именем — разные', !о('/thumbnail?type=avatar&file=a.png', '/thumbnail?type=persona&file=a.png'));
проверить('пусто — не совпадает', !о('', '') && !о(null, '/a.png'));
проверить('data: сравнивается целиком', о(данные, данные) && !о(данные, данные + 'A'));
проверить('битая кодировка не роняет', о('/characters/%E0%A4%A.png', '/characters/%E0%A4%A.png') && !о('/characters/%E0%A4%A.png', '/characters/b.png'));

// --- refreshAvatarFaces не возвращает миниатюру, если AvatarDeblur поставил оригинал ---
function картинка(src, атрибуты, вВизитке = false) {
  let текущий = src, записей = 0;
  return {
    tagName: 'IMG', dataset: {}, className: 'hud-avatar', style: {},
    classList: { contains: () => false, add() {}, remove() {}, toggle() {} },
    getAttribute: (k) => (k === 'src' ? текущий : (k in атрибуты ? атрибуты[k] : null)),
    hasAttribute: (k) => k in атрибуты,
    closest: (s) => (вВизитке && s === '.hud-header.is-visit' ? {} : null),
    set src(v) { текущий = v; записей++; }, get src() { return текущий; },
    get записей() { return записей; },
  };
}
const игрок = картинка('/User%20Avatars/' + encodeURIComponent('Марк Грей.png'), { 'data-ava-name': 'Марк Грей', 'data-ava-role': 'user' });
A.refreshAvatarFaces({ querySelectorAll: () => [игрок] });
проверить('портрет игрока с оригиналом не трогается', игрок.записей === 0, игрок.src);
const игрокМиниатюра = картинка('/User%20Avatars/другая.png', { 'data-ava-name': 'Марк Грей', 'data-ava-role': 'user' });
A.refreshAvatarFaces({ querySelectorAll: () => [игрокМиниатюра] });
проверить('другая картинка — меняется на нужную', игрокМиниатюра.записей === 1 && игрокМиниатюра.src.startsWith('/thumbnail?type=persona'), игрокМиниатюра.src);
const вВизитке = картинка('/User%20Avatars/другая.png', { 'data-ava-name': 'Марк Грей', 'data-ava-role': 'user' }, true);
A.refreshAvatarFaces({ querySelectorAll: () => [вВизитке] });
проверить('в визитке меняется сразу на оригинал', вВизитке.записей === 1 && вВизитке.src === '/User%20Avatars/' + encodeURIComponent('Марк Грей.png'), вВизитке.src);

// Кружок-фон (не IMG): фон не переписывается, если там уже оригинал.
let записейФона = 0, фон = "url(\"/User Avatars/Марк Грей.png\")";
const кружок = {
  tagName: 'DIV', dataset: {}, classList: { contains: () => false, add() {}, remove() {}, toggle() {} },
  getAttribute: (k) => ({ 'data-ava-name': 'Марк Грей', 'data-ava-role': 'user' })[k] ?? null,
  hasAttribute: (k) => k === 'data-ava-name' || k === 'data-ava-role',
  closest: () => null,
  style: { get backgroundImage() { return фон; }, set backgroundImage(v) { фон = v; записейФона++; } },
};
A.refreshAvatarFaces({ querySelectorAll: () => [кружок] });
проверить('кружок-фон с оригиналом не перерисовывается', записейФона === 0, фон);
фон = 'url("/User Avatars/другая.png")';
A.refreshAvatarFaces({ querySelectorAll: () => [кружок] });
проверить('кружок-фон с чужой картинкой обновляется', записейФона === 1 && фон.includes('/thumbnail?type=persona'), фон);

// --- Разметка шапки: баннер и визитка из оригинала (через лёгкую копию) ---
const исходник = fs.readFileSync(path.join(КОРЕНЬ, 'render', 'character.js'), 'utf8');
проверить('баннер персонажа — из оригинала', исходник.includes('крупнаяДляШапки(крупная, шагБаннера())') && /class="hud-banner"\$\{фонБаннера \?/.test(исходник));
проверить('баннер игрока — из оригинала', исходник.includes('крупнаяДляШапки(крупнаяИгрока, шагБаннера())') && /class="hud-banner"\$\{фонБаннераИгрока \?/.test(исходник));
проверить('визитка персонажа и игрока — из оригинала', исходник.includes('полосаВизитки(крупная)') && исходник.includes('полосаВизитки(крупнаяИгрока)'));
проверить('портреты визитки — лёгкая копия, запасная — миниатюра', исходник.includes('крупнаяДляШапки(крупная, шагПортрета())') && исходник.includes('крупнаяДляШапки(крупнаяИгрока, шагПортрета())'));
проверить('прозрачные обои Таверны — не обои', /__transparent\\\.png/.test(исходник));
проверить('data: и blob: без пометки (не дублировать картинку в разметке)', исходник.includes("if (!облегчаемыйАдрес(оригинал)) return [оригинал, ''];") && !A.облегчаемыйАдрес('data:image/png;base64,AAA') && !A.облегчаемыйАдрес('blob:x') && A.облегчаемыйАдрес('/characters/a.png'));

// --- Ступени ширины ---
проверить('ступени', A.шагЛёгкой(78) === 256 && A.шагЛёгкой(256) === 256 && A.шагЛёгкой(257) === 480 && A.шагЛёгкой(463) === 480 && A.шагЛёгкой(645) === 720 && A.шагЛёгкой(5000) === 1280 && A.шагЛёгкой(0) === 256 && A.шагЛёгкой('x') === 256);

// --- Лёгкая копия: уменьшает большой оригинал, малый не трогает ---
// Заглушки браузера: картинка грузится «мгновенно» с заданным размером, холст
// отдаёт blob, createImageBitmap нет (путь через drawImage).
const размеры = { '/characters/big.png': [1200, 1600], '/characters/small.png': [400, 600], '/characters/broken.png': null };
const нарисовано = [];
globalThis.Image = class { set src(v) { this._src = v; const р = размеры[v]; setTimeout(() => { if (р) { this.naturalWidth = р[0]; this.naturalHeight = р[1]; this.onload(); } else this.onerror(); }, 0); } get src() { return this._src; } };
const обычныйСоздать = document.createElement;
document.createElement = (тег) => тег === 'canvas'
  ? { width: 0, height: 0, getContext: () => ({ drawImage: (и, x, y, w, h) => нарисовано.push([w, h]) }), toBlob(cb, тип) { cb(new Blob(['x'], { type: тип })); } }
  : обычныйСоздать(тег);
const лёгкая = await A.заказатьЛёгкую('/characters/big.png', 480);
проверить('большой оригинал → blob нужной ширины', String(лёгкая).startsWith('blob:') && нарисовано.some(([w, h]) => w === 480 && h === 640), JSON.stringify(нарисовано));
проверить('повторный заказ — та же копия, без новой отрисовки', (await A.заказатьЛёгкую('/characters/big.png', 480)) === лёгкая && нарисовано.length === 1);
проверить('готовая копия видна сразу', A.готоваяЛёгкая('/characters/big.png', 480) === лёгкая && A.крупнаяЛёгкая('/characters/big.png', 480) === лёгкая);
проверить('копия = оригинал = миниатюра для сверки', о(лёгкая, '/characters/big.png') && о(лёгкая, '/thumbnail?type=avatar&file=big.png') && !о(лёгкая, '/characters/small.png'));
проверить('маленький оригинал не уменьшается', (await A.заказатьЛёгкую('/characters/small.png', 480)) === '/characters/small.png' && нарисовано.length === 1);
проверить('битая картинка — оригинал, ошибка не запоминается', (await A.заказатьЛёгкую('/characters/broken.png', 480)) === '/characters/broken.png' && A.готоваяЛёгкая('/characters/broken.png', 480) === '');
проверить('data: не трогаем', (await A.заказатьЛёгкую(данные, 480)) === данные);
// Пока копии нет — оригинал; копия встаёт на место в помеченных узлах.
const фонУзла = { v: 'url("/characters/big.png")' };
const полоса = { tagName: 'DIV', getAttribute: (k) => (k === 'data-hud-light' ? '720|/characters/big.png' : null), style: { get backgroundImage() { return фонУзла.v; }, set backgroundImage(x) { фонУзла.v = x; } } };
let srcПортрета = '/characters/big.png';
const портрет = { tagName: 'IMG', getAttribute: (k) => (k === 'data-hud-light' ? '720|/characters/big.png' : k === 'src' ? srcПортрета : null), setAttribute: (k, v) => { if (k === 'src') srcПортрета = v; } };
const чужой = { tagName: 'DIV', getAttribute: (k) => (k === 'data-hud-light' ? '480|/characters/big.png' : null), style: { backgroundImage: 'url("/characters/big.png")' } };
document.querySelectorAll = (сел) => (сел === '[data-hud-light]' ? [полоса, портрет, чужой] : []);
проверить('без готовой копии разметка берёт оригинал', A.крупнаяЛёгкая('/characters/big.png', 720) === '/characters/big.png');
await new Promise(r => setTimeout(r, 20));
проверить('разметка сама копию не заказывает (ждёт показа на экране)', A.готоваяЛёгкая('/characters/big.png', 720) === '' && нарисовано.length === 1);
await A.облегчить('/characters/big.png', 720);
const копия720 = A.готоваяЛёгкая('/characters/big.png', 720);
проверить('копия встала в полосу и портрет своей ступени', копия720.startsWith('blob:') && фонУзла.v === `url("${копия720}")` && srcПортрета === копия720, фонУзла.v + ' ' + srcПортрета);
проверить('узел другой ступени не тронут', чужой.style.backgroundImage === 'url("/characters/big.png")');
A.сброситьЛёгкие();
проверить('сброс забывает копии', A.готоваяЛёгкая('/characters/big.png', 480) === '');

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
