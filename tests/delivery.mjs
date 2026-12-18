// hud-manager/tests/delivery.mjs
//
// «В пути», «Еда», «Товары» (render/delivery.js) и окно «Собрать витрину»
// (render/delivery-gen.js): разбор ответа модели, промпт, экраны приложений,
// оплаты в кошельке телефона (render/carryover.js) и заметка следующему ответу.
// Без модели: node tests/delivery.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел(), dispatchEvent() {} };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'доставка', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const D = await м('render/delivery.js'), G = await м('render/delivery-gen.js'), C = await м('render/carryover.js'), PH = await м('render/phone.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

// --- Ответ модели → витрина «Еды» ---------------------------------------------------
const еда = { places: [
  { name: 'Пельменная «Север»', address: 'ул. Липовая, 5', cuisines: ['Домашняя'], service: 'Яндекс Еда', rating: 4.8, open: [10, 26], min_order: 500, delivery_fee: 99, free_from: 1500, eta: [25, 40], items: [
    { name: 'Пельмени', desc: 'Со сметаной', portion: '300 г', price: 420, kind: 'dumpl', section: 'Горячее', hit: true },
    { name: 'Морс', price: '160', kind: 'drink', options: [{ name: 'Объём', one: true, default: 0, values: [['0,4 л', 0], ['1 л', 190]] }] },
    { name: 'Без цены', price: 'нет' } ] },
  { name: '', items: [{ name: 'X', price: 1 }] },
  { name: 'Ночная лавка', items: [{ name: 'Рамен', price: 520, kind: 'noodles' }] },
  { name: 'Пустое место', items: [] } ] };
const ве = G.разобратьОтвет('food', 'Вот:\n```json\n' + JSON.stringify(еда) + '\n```', true);
проверить('еда: пустые и безымянные заведения отброшены', ве && ве.list.length === 2, JSON.stringify(ве && ве.list.map(r => r.n)));
проверить('еда: блюдо без цены отброшено, строка с ценой стала числом', ве.list[0].items.length === 2 && ве.list[0].items[1].p === 160, JSON.stringify(ве.list[0].items));
проверить('еда: часы работы и после полуночи', JSON.stringify(ве.list[0].open) === '[10,26]');
проверить('еда: опции переписаны в вид HUD', JSON.stringify(ве.list[0].items[1].opt) === '[{"n":"Объём","one":true,"def":0,"v":[["0,4 л",0],["1 л",190]]}]', JSON.stringify(ве.list[0].items[1].opt));
проверить('еда: неизвестный вид остаётся кодом и получает цвет', ве.list[1].items[0].k === 'noodles' && /^#[0-9a-f]{6}$/.test(ве.list[1].items[0].c));
проверить('ответ без JSON — null, не ломается', G.разобратьОтвет('food', 'не получилось') === null && G.разобратьОтвет('goods', '{"goods": []}') === null);

// --- Каталог «Товаров» ------------------------------------------------------------
const тов = { cats: [{ id: 'wear', name: 'Одежда', kind: 'dress' }, { id: 'home', name: 'Дом', kind: 'candle' }, { id: 'empty', name: 'Пусто' }],
  goods: [{ name: 'Худи', price: 2990, old_price: 3500, kind: 'hoodie', cat: 'wear', colors: [['серое', '#8d939d'], ['плохой', 'red']], sizes: ['S', 'M'] },
    { name: 'Свеча', price: 890, kind: 'candle', cat: 'Дом' }, { name: 'Лампа', price: 2790, kind: 'lamp', cat: 'home', old_price: 100 }],
  pick: { title: 'Вечер', subtitle: 'дома', items: [2, 3, 99] } };
const вт = G.разобратьОтвет('goods', JSON.stringify(тов), true);
проверить('товары: все три товара на месте', вт && вт.list.length === 3);
проверить('товары: отдел без товаров убран', вт.cats.map(c => c.id).join() === 'wear,home', JSON.stringify(вт.cats));
проверить('товары: отдел по имени («Дом») находит свой id', вт.list[1].cat === 'home', вт.list[1].cat);
проверить('товары: кривой цвет отброшен', JSON.stringify(вт.list[0].cols) === '[["серое","#8d939d"]]', JSON.stringify(вт.list[0].cols));
проверить('товары: «старая цена» ниже новой — не скидка', вт.list[0].old === 3500 && !вт.list[2].old);
проверить('товары: подборка — только существующие номера', JSON.stringify(вт.pick.ids) === '["g2","g3"]', JSON.stringify(вт.pick));

// --- Промпт окна -------------------------------------------------------------------
const сцена = { место: 'своя квартира', время: '20:40', дата: '17 декабря', день: 'Четверг', погода: 'снег', валюта: '₽', праздник: 'ny', страна: 'ru', люди: ['Глеб'] };
const пе = G.промптВитрины({ app: 'food', сцена, сколько: 9, пожелание: 'побольше супов' });
проверить('промпт еды: число заведений в пределах 3–6', /storefront of a food delivery app for this spot: 6 places/.test(пе.user));
проверить('промпт еды: место, время, погода, Новый год, пожелание', /своя квартира/.test(пе.user) && /Четверг, 17 декабря, 20:40/.test(пе.user) && /New Year/.test(пе.user) && /<player_wish>\nпобольше супов/.test(пе.user));
проверить('промпт еды: российские сервисы для России', /Яндекс Еда/.test(пе.user) && !/DoorDash/.test(пе.user));
проверить('промпт еды: без двойных пробелов', !/ {2}/.test(пе.user.split('\n').find(с => /^The player is at/.test(с)) || ''));
const пт = G.промптВитрины({ app: 'goods', сцена: { ...сцена, страна: 'us', валюта: '$', праздник: 'none' } });
проверить('промпт товаров: отделы, товары и подборка в образце JSON', /"cats"/.test(пт.user) && /"goods"/.test(пт.user) && /"pick"/.test(пт.user) && !/New Year/.test(пт.user));

// --- Экраны приложений --------------------------------------------------------------
контекст.chat = [{ is_user: true, mes: 'привет' }, { is_user: false, mes: 'ответ' }];
контекст.chatMetadata = { tavernosHudDelivery: { cat: { food: { ...ве, at: 1, mes: 1 }, goods: { ...вт, at: 1, mes: 1 } } } };
const p = { mesId: 1, live: true, own: true, ownerName: 'Вера', userName: 'Вера', userPlace: 'своя квартира', people: [{ n: 'Глеб', place: 'офис' }], sceneDate: 'Четверг, 17.12.2026', sceneTime: '20:40', weather: 'снег', balance: 18400, currency: '₽' };
for (const app of ['trips', 'food', 'goods']) {
  const h = D.приложениеДоставки(app, 'phone-t', p);
  проверить(`экран «${app}» открывается без ошибки`, h.length > 500 && !/Не получилось открыть экран/.test(h), h.slice(0, 300));
}
проверить('«Еда» показывает заведения витрины', /Пельменная «Север»/.test(D.приложениеДоставки('food', 'phone-t', p)));
проверить('«Товары» показывают каталог', /Худи/.test(D.приложениеДоставки('goods', 'phone-t', p)));
const пустая = (контекст.chatMetadata = {}, D.приложениеДоставки('food', 'phone-u', { ...p, mesId: 1 }));
проверить('пустая витрина — кнопка «Собрать витрину» у своего телефона', /data-act="c-regen"/.test(пустая), пустая.slice(0, 400));
проверить('старый ход — собрать нельзя, только подсказка', !/data-act="c-regen"/.test(D.приложениеДоставки('food', 'phone-v', { ...p, mesId: 0, live: false })));
проверить('баланс неизвестен — корзина не пишет «не хватает»', !/не хватает/.test(D.приложениеДоставки('food', 'phone-w', { ...p, balance: NaN })));

// --- Оплаты → кошелёк телефона игрока ---------------------------------------------------
контекст.chatMetadata = { tavernosHudDelivery: { orders: [], pays: [{ mes: 3, t: 1220, title: 'Такси · Яндекс Go', amt: -570 }, { mes: 3, t: 1222, title: 'Эвакуатор', amt: -3500 }, { mes: 1, t: 100, title: 'Старое', amt: -10 }], notes: [{ mes: 3, t: 1220, text: 'Вера called a taxi.' }] } };
проверить('платежи хода — только этого сообщения', D.платежиДоставки(3).length === 2 && D.платежиДоставки(2).length === 0);
const былВладелец = settings.phoneOwner;
settings.phoneOwner = 'user';
const данные = { phone: { owner: 'Вера', wallet: { balance: '27260 ₽', currency: '₽', transactions: [{ title: 'Кофе', amount: '-250', time: '09:10' }] } } };
const к = C.mergeCarryOver(JSON.parse(JSON.stringify(данные)), { getAttribute: (a) => (a === 'mesid' ? '3' : null) });
const кош = к.phone && к.phone.wallet;
проверить('кошелёк: оплаты в начале операций, суммы без пробелов внутри', кош && кош.transactions[0].title === 'Эвакуатор' && кош.transactions[0].amount === '-3500' && кош.transactions[1].amount === '-570', JSON.stringify(кош && кош.transactions));
проверить('кошелёк: баланс уменьшился, валюта осталась', кош && /^23190\s*₽$/.test(кош.balance), кош && кош.balance);
проверить('кошелёк: учтённое отмечено, чтобы приложение не вычло дважды', кош && кош.__доставкой === -4070);
const кЧужой = C.mergeCarryOver(JSON.parse(JSON.stringify(данные)), { getAttribute: (a) => (a === 'mesid' ? '2' : null) });
проверить('кошелёк другого хода не тронут', кЧужой.phone.wallet.transactions.length === 1 && кЧужой.phone.wallet.balance === '27260 ₽');
settings.phoneOwner = 'both';
const дв = { phone: { owner: 'Глеб', wallet: { balance: '500 ₽', transactions: [] } }, phone2: { phone: { owner: 'Вера', wallet: { balance: '27260 ₽', transactions: [] } } } };
const кДва = C.mergeCarryOver(JSON.parse(JSON.stringify(дв)), { getAttribute: (a) => (a === 'mesid' ? '3' : null) });
проверить('два телефона: оплаты во втором (игрока), первый не тронут', кДва.phone2 && кДва.phone2.phone.wallet.transactions.length === 2 && /^23190/.test(кДва.phone2.phone.wallet.balance) && кДва.phone.wallet.balance === '500 ₽', JSON.stringify(кДва.phone2 && кДва.phone2.phone.wallet));
settings.phoneOwner = 'char';
const кПерс =C.mergeCarryOver(JSON.parse(JSON.stringify({ phone: { ...данные.phone, owner: 'Глеб' } })), { getAttribute: (a) => (a === 'mesid' ? '3' : null) });
проверить('телефон персонажа — оплаты игрока в его кошелёк не идут', кПерс.phone.wallet.transactions.length === 1);
settings.phoneOwner = былВладелец;

// --- Заметка следующему ответу ----------------------------------------------------
const чат = [{ is_user: false }, { is_user: true }, { is_user: false }, { is_user: false, mes: 'ход 3' }, { is_user: true, mes: 'игрок' }];
const з = D.заметкаДоставки(чат, 5);
проверить('заметка: по-английски, с действием и итогом кошелька', /## 🛵 PHONE APPS/.test(з) && /- Вера called a taxi\./.test(з) && /-4070/.test(з), з);
проверить('заметка: после следующего ответа модели — уже не идёт', D.заметкаДоставки([...чат, { is_user: false, mes: 'новый' }], 6) === '');
проверить('заметка: перегенерация ответа на тот же ход — идёт снова', /called a taxi/.test(D.заметкаДоставки(чат, 4)));

// --- Напоминание о посылке в календаре ---------------------------------------------
{ const день = Date.UTC(2026, 11, 19) / 60000;
  контекст.chatMetadata = { tavernosHudDelivery: { orders: [
    { id: 'o1', kind: 'parcel', player: true, mes: 3, svc: 'Ozon', what: 'Худи', st: [{ at: день - 2880 }, { at: день - 1440 }, { at: день }, { at: null }] },
    { id: 'o2', kind: 'parcel', player: true, mes: 3, svc: 'Ozon', what: 'Лампа', st: [{ at: 1 }, { at: 2 }, { at: день }, { at: день + 60 }] },
    { id: 'o3', kind: 'parcel', player: true, mes: 7, svc: 'Ozon', what: 'Будущее', st: [{ at: 1 }, { at: 2 }, { at: день }, { at: null }] },
    { id: 'o4', kind: 'parcel', player: true, mes: 3, cancel: true, st: [{ at: 1 }, { at: 2 }, { at: день }, { at: null }] } ] } };
  const н = D.напоминанияДоставки(5);
  проверить('календарь: одна ждущая посылка, последний день хранения — 26.12', н.length === 1 && н[0].date === '26.12.2026' && /посылку · Ozon/.test(н[0].title), JSON.stringify(н)); }

// --- Значки на телефоне ------------------------------------------------------------
settings.phoneOwner = 'user';
const тел = PH.buildPhoneTabsHTML({}, 'phone-z', true, 'Вера', { owner: 'Вера', wallet: { balance: '1000 ₽' } }, '17.12.2026', '20:40', [], { mesId: 3, scene: { 'Дата': '17.12.2026', 'Время': '20:40' }, user: { 'Место': 'дом' } });
проверить('свой телефон: «В пути», «Еда», «Товары» на рабочем столе', ['trips', 'food', 'goods'].every(a => тел.includes(`data-phone-app="${a}"`)));
settings.phoneOwner = 'char';
const телП = PH.buildPhoneTabsHTML({}, 'phone-y', true, 'Глеб', { owner: 'Глеб', wallet: {} }, '17.12.2026', '20:40', [], { mesId: 3 });
проверить('телефон персонажа: «В пути», «Еда», «Товары», «Дом» есть и без его заказов', ['trips', 'food', 'goods', 'home'].every(a => телП.includes(`data-phone-app="${a}"`)));
проверить('телефон персонажа без записей — внутри пусто, без витрины и кнопок заказа', /Заказов еды пока нет/.test(телП) && /Покупок пока нет/.test(телП) && /Сейчас ничего не едет/.test(телП) && /Жильё пока не записано/.test(телП) && !/c-regen|Витрину соберёт|Каталог соберёт|data-act="newform"|data-act="c-quick"/.test(телП));
settings.phoneOwner = былВладелец;

// --- Этап Б: заказы модели (phn.or) ------------------------------------------------
{ const hud = (o) => '*Глеб достаёт телефон.*\n\n[HUD]\n```json\n' + JSON.stringify(o) + '\n```';
  const сц = (T) => ({ T, Dt: 'Четверг, 17.12.2026', Wt: 'ясно' });
  const ход1 = hud({ sc: сц('20:00'), phn: { ow: 'Глеб', or: [
    { kd: 'taxi', sv: 'Яндекс Go', fr: 'Офис', to: 'Дом Веры', tm: '19:58' },
    { kd: 'food', sv: 'Самокат', fr: 'Цветочная лавка', to: 'квартира Веры', ti: 'Букет пионов', fo: 'Вера', sp: '1', tm: '20:00' },
    { kd: 'police', to: 'ул. Липовая, 5', ti: 'шум у соседей', tm: '19:50' },
    { kd: 'teleport', to: 'Луна' },
    'HUD works out pickup and arrival' ] } });
  const ход3 = (фальшь) => hud({ sc: сц('20:40'), phn: { ow: 'Глеб', or: [
    { kd: 'taxi', sv: 'Яндекс Go', fr: 'Офис', to: 'Дом Веры' },
    ...(фальшь ? [{ kd: 'police', st: 'false', fn: '1000' }] : []) ] } });
  settings.phoneOwner = 'char';
  контекст.chatMetadata = {};
  контекст.chat = [{ is_user: false, mes: 'Привет.' }, { is_user: false, name: 'Глеб', mes: ход1 }, { is_user: true, mes: 'жду' }, { is_user: false, name: 'Глеб', mes: ход3(true) }, { is_user: true, mes: 'ну?' }];
  const р1 = C.разборХода(контекст.chat[1]);
  проверить('Б: or разворачивается в phone.orders с полями', р1 && р1.phone && Array.isArray(р1.phone.orders) && р1.phone.orders[1].forWhom === 'Вера' && р1.phone.orders[0].service === 'Яндекс Go', JSON.stringify(р1 && р1.phone && р1.phone.orders));
  проверить('Б: «В пути» есть в телефоне Глеба с его хода, раньше — нет', D.естьЗаказыДля('Глеб', 1) && !D.естьЗаказыДля('Глеб', 0));
  const пГлеб = (mesId, T) => ({ mesId, live: true, own: false, ownerName: 'Глеб', userName: 'Вера', people: [{ n: 'Вера', place: '' }], sceneDate: '17.12.2026', sceneTime: T, weather: 'ясно', balance: NaN, currency: '₽' });
  const э1 = D.приложениеДоставки('trips', 'phone-g', пГлеб(1, '20:05'));
  проверить('Б: в телефоне Глеба — его такси и вызов полиции, неизвестный вид пропущен', /Яндекс Go/.test(э1) && /Полиция|102/.test(э1) && !/Луна/.test(э1), э1.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 900));
  const еГ = D.приложениеДоставки('food', 'phone-g', пГлеб(1, '20:05')), тГ = D.приложениеДоставки('goods', 'phone-g', пГлеб(1, '20:05'));
  проверить('Б: «Еда» Глеба — его заказ, без витрины; «Товары» — пусто', /пионов/.test(еГ) && /data-back="eat"/.test(еГ) && !/c-regen|Витрину соберёт|Заказов еды пока нет/.test(еГ) && /Покупок пока нет/.test(тГ), еГ.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
  проверить('Б: метаданные чата заказами модели не засоряются', !(контекст.chatMetadata.tavernosHudDelivery && контекст.chatMetadata.tavernosHudDelivery.orders.length));
  const пВера = (mesId, T) => ({ mesId, live: true, own: true, ownerName: 'Вера', userName: 'Вера', people: [{ n: 'Глеб', place: '' }], sceneDate: '17.12.2026', sceneTime: T, weather: 'ясно', balance: 1000, currency: '₽' });
  const вРано = D.приложениеДоставки('trips', 'phone-v', пВера(1, '20:05'));
  const вПозже = D.приложениеДоставки('trips', 'phone-v', пВера(3, '20:40'));
  проверить('Б: сюрприз Вере не виден, пока его готовят', !/пионов/.test(вРано) && !/К вам едет курьер/.test(вРано), вРано.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 600));
  проверить('Б: потом — только «К вам едет курьер», без «что» и «от кого»', /К вам едет курьер|Курьер у двери|сюрприз/.test(вПозже) && !/пионов/.test(вПозже), вПозже.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 600));
  const з1 = D.заметкаДоставки(контекст.chat, 2);
  проверить('Б: заметка модели — идущие заказы с временем', /## 🛵 ON THE WAY/.test(з1) && /Глеб's delivery "Букет пионов" as a secret surprise for Вера/.test(з1) && /Глеб called the police to "ул\. Липовая, 5": they arrive at \d\d:\d\d/.test(з1) && /Глеб's taxi \(Яндекс Go\) from "Офис" to "Дом Веры": the car arrives at \d\d:\d\d/.test(з1), з1);
  const з3 = D.заметкаДоставки(контекст.chat, 4);
  проверить('Б: в заметке после ложного вызова и приезда такси — пусто', з3 === '', з3);
  const к3 = D.заказыКарточки(пГлеб(3, '20:40'));
  проверить('Б: копия такси в следующем ходе не стала вторым такси', к3.orders.filter(o => o.kind === 'taxi').length === 1, JSON.stringify(к3.orders.map(o => o.kind)));
  проверить('Б: такси персонажа само доехало (он сел через 2 минуты)', к3.orders.find(o => o.kind === 'taxi').cur === 4);
  const пол = к3.orders.find(o => o.kind === 'police'), штраф = к3.fines.find(f => f.oid === (пол && пол.id));
  проверить('Б: ложный вызов — постановление со штрафом из ответа модели', пол && пол.falseCall && штраф && штраф.sum === 1000 && !штраф.paid, JSON.stringify({ пол, штраф }));
  const к1 = D.заказыКарточки(пГлеб(1, '20:05'));
  проверить('Б: в карточке до ложного вызова — обычный вызов, без штрафа', !к1.orders.find(o => o.kind === 'police').falseCall && !к1.fines.length);
  // Свайп: в другом варианте ложного вызова нет — нет и штрафа.
  контекст.chat[3] = { is_user: false, name: 'Глеб', mes: ход3(false) };
  const кС = D.заказыКарточки(пГлеб(3, '20:40'));
  проверить('Б: свайп без «ложного» — штраф пропал', !кС.fines.length && !кС.orders.find(o => o.kind === 'police').falseCall);
  // Удалили ход с заказами — их нет.
  контекст.chat = [контекст.chat[0], { is_user: true, mes: 'жду' }];
  проверить('Б: ход удалён — заказов модели нет', !D.естьЗаказыДля('Глеб', 1));
  контекст.chat = [];
  settings.phoneOwner = былВладелец;
}

// --- Заметки к заказу, состав и второй заказ на тот же адрес --------------------------
{ const hud = (T, or, перед = '') => перед + '\n\n[HUD]\n```json\n' + JSON.stringify({ sc: { T, Dt: 'Четверг, 17.12.2026', Wt: 'ясно' }, phn: { ow: 'Глеб', or } }) + '\n```';
  const ход = (mes) => ({ is_user: false, name: 'Глеб', mes });
  const п = (mesId, T, имя = 'Глеб') => ({ mesId, live: true, own: имя === 'Вера', ownerName: имя, userName: 'Вера', people: [{ n: 'Вера', place: '' }, { n: 'Глеб', place: '' }], sceneDate: '17.12.2026', sceneTime: T, weather: 'ясно', balance: NaN, currency: '$' });
  const текстом = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  // Экран заказа: открываем так же, как нажатие на карточку.
  const экран = (пар, id) => {
    const h = D.приложениеДоставки('trips', 'phone-n', пар);
    const el = { dataset: {}, innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
    D.показатьЗаказ({ dataset: { dlvKey: h.match(/data-dlv-key="([^"]+)"/)[1], dlv: 'trips' }, querySelector: () => el }, id);
    return el.innerHTML;
  };
  settings.phoneOwner = 'char';
  контекст.chatMetadata = {};
  const длинный = 'Два стейка рибай прожарки medium-rare, паста с курицей (без лука, с сыром) x2, суп 0,5 л, салат и две бутылки воды.';
  контекст.chat = [ход(hud('20:00', [{ kd: 'food', sv: 'Uber Eats', fr: 'Кафе «Клён»', to: 'Клён-Хаус, 5 этаж (служебный вход, отдать консьержу Павлу)', ti: длинный, nt: 'Не звонить в дверь, ребёнок спит', tm: '19:58' }]))];
  const к = D.заказыКарточки(п(0, '20:05')), o = к.orders[0];
  проверить('заметка: nt модели и приписка в скобках адреса — обе в заметках', o && o.notes && o.notes.some(x => /ребёнок спит/.test(x)) && o.notes.some(x => /консьержу Павлу/.test(x)), JSON.stringify(o));
  проверить('заметка: адрес остался без приписки', o && o.to === 'Клён-Хаус, 5 этаж', o && o.to);
  const э = экран(п(0, '20:05'), o.id), эт = текстом(э);
  проверить('экран заказа: плашка «Заметка к заказу»', /class="onote/.test(э) && /Заметка к заказу/.test(эт) && /ребёнок спит/.test(эт), эт.slice(0, 600));
  проверить('экран заказа: плашка «Состав заказа» — пять позиций, длинный хвост не срезан', /class="oitems/.test(э) && /Состав заказа/.test(эт) && /oi-c[^>]*>5</.test(э) || /Состав заказа 5 /.test(эт), эт.slice(0, 900));
  проверить('экран заказа: запятые в скобках и дробях позицию не рвут, ×2 отдельно', /без лука, с сыром/.test(эт) && /×2/.test(эт), эт.slice(0, 900));
  проверить('экран заказа: длинный состав свёрнут, есть кнопка раскрытия', /data-act="items"/.test(э));
  проверить('экран заказа: лист можно потянуть — ручка с подписью', /class="hgrip[^"]*"[^>]*data-act="sheet"/.test(э) && /aria-expanded="false"/.test(э) && /К карте/.test(эт));
  проверить('заметка модели в следующем ходе: приписка идёт с заказом', /ребёнок спит/.test(D.заметкаДоставки([контекст.chat[0], { is_user: true, mes: 'жду' }], 1)), D.заметкаДоставки([контекст.chat[0], { is_user: true, mes: 'жду' }], 1));
  // Заметка только в чеке сообщения.
  const чек = 'Глеб листает телефон.\n\n**Uber Eats**\n**Кафе «Клён»**\nСуп\n*Note: Leave at the desk*\n\n';
  контекст.chat = [ход(hud('20:00', [{ kd: 'food', sv: 'Uber Eats', fr: 'Кафе «Клён»', to: 'Клён-Хаус', ti: 'Суп' }], чек))];
  const ч = D.заказыКарточки(п(0, '20:05')).orders[0];
  проверить('заметка: «Note:» из чека в том же ответе', ч && ч.notes && /Leave at the desk/.test(ч.notes.join()), JSON.stringify(ч && ч.notes));
  контекст.chat = [ход(hud('20:00', [{ kd: 'food', sv: 'Uber Eats', fr: 'Кафе «Клён»', to: 'Клён-Хаус', ti: 'Суп' }], 'На холодильнике записка.\nNote: buy milk\n\n'))];
  const мимо = D.заказыКарточки(п(0, '20:05')).orders[0];
  проверить('заметка: чужое «Note:» в истории к заказу не липнет', мимо && !(мимо.notes && мимо.notes.length), JSON.stringify(мимо && мимо.notes));
  // Сюрприз: получатель заметку не видит.
  контекст.chat = [ход(hud('20:00', [{ kd: 'food', sv: 'Самокат', fr: 'Цветочная лавка', to: 'квартира Веры', ti: 'Букет пионов', fo: 'Вера', sp: '1', nt: 'Открытка: с годовщиной', tm: '20:00' }])), { is_user: true, mes: 'ау' }, ход(hud('20:25', []))];
  const пв = п(2, '20:25', 'Вера'), св = D.заказыКарточки(пв).orders.find(x => x.surprise);
  const вид = текстом(D.приложениеДоставки('trips', 'phone-n', пв) + (св ? экран(пв, св.id) : ''));
  проверить('сюрприз: заметка и состав получателю не показаны', !/годовщиной|пионов/.test(вид), вид.slice(0, 600));
  settings.phoneOwner = 'char';
  // Второй, другой заказ на тот же адрес — отдельный; пересказ того же — нет.
  const суп = { kd: 'food', sv: 'Uber Eats', fr: 'Кафе «Клён»', to: 'Клён-Хаус', ti: 'Суп', tm: '20:00' };
  const торт = { kd: 'food', sv: 'Uber Eats', fr: 'Пекарня «Липа»', to: 'Клён-Хаус', ti: 'Торт', tm: '20:10' };
  контекст.chat = [ход(hud('20:00', [суп])), { is_user: true, mes: 'и торт' }, ход(hud('20:10', [суп, торт]))];
  const два = D.заказыКарточки(п(2, '20:12')).orders;
  проверить('второй заказ на тот же адрес не теряется, пересказ первого не двоится', два.length === 2 && ['Суп', 'Торт'].every(x => два.some(y => y.what === x)), JSON.stringify(два.map(x => [x.what, x.to])));
  // Комментарий игрока курьеру — в его заказе.
  контекст.chat = [ход('Ответ.')];
  const т0 = Date.UTC(2026, 11, 17, 20, 0) / 60000;
  контекст.chatMetadata = { tavernosHudDelivery: { orders: [{ id: 'и1', owner: 'me', player: true, kind: 'food', mes: 0, placed: т0, svc: 'Uber Eats', from: 'Кафе «Клён»', to: 'Клён-Хаус', what: 'Суп x2, хлеб', notes: ['Домофон 12'], st: [0, 2, 15, 30, 35].map(x => ({ at: т0 + x })) }], pays: [], notes: [], fines: [] } };
  settings.phoneOwner = 'user';
  const эи = текстом(экран(п(0, '20:05', 'Вера'), 'и1'));
  проверить('заказ игрока: его комментарий показан плашкой', /Заметка к заказу/.test(эи) && /Домофон 12/.test(эи), эи.slice(0, 600));
  // Правка ответа и свайп той же длины — заказ другой, старый из кэша не остаётся.
  settings.phoneOwner = 'char'; контекст.chatMetadata = {};
  контекст.chat = [ход(hud('20:00', [{ ...суп, ti: 'Суп' }]))];
  const было = D.заказыКарточки(п(0, '20:05')).orders[0].what;
  контекст.chat = [ход(hud('20:00', [{ ...суп, ti: 'Чай' }]))];
  проверить('правка той же длины: заказ обновился', было === 'Суп' && D.заказыКарточки(п(0, '20:05')).orders[0].what === 'Чай');
  // Две покупки одним ответом: начало названия общее, магазины разные.
  контекст.chat = [ход(hud('20:00', [{ ...суп, ti: 'Пицца Маргарита' }, { ...суп, fr: 'Траттория', ti: 'Пицца Маргарита с грибами' }, { ...суп, ti: 'Пицца Маргарита' }]))];
  проверить('два похожих заказа в одном ответе — оба, точный повтор — нет', D.заказыКарточки(п(0, '20:05')).orders.length === 2);
  // Модель переписывает список из ответа в ответ и на следующий день.
  const жду = { is_user: true, mes: 'жду' };
  контекст.chat = [ход(hud('20:00', [суп])), жду, ход(hud('23:50', [суп])), жду, ход(hud('23:58', [{ ...суп, nt: 'x' }]))];
  проверить('переписанный из ответа в ответ заказ не двоится и через часы', D.заказыКарточки(п(4, '23:58')).orders.length === 1, JSON.stringify(D.заказыКарточки(п(4, '23:58')).orders.map(x => x.id)));
  контекст.chat = [ход(hud('12:00', [{ ...суп, tm: '' }])), жду, ход(hud('15:00', [])), жду, ход(hud('20:00', [{ ...суп, tm: '' }]))];
  проверить('такой же заказ после перерыва — новый', D.заказыКарточки(п(4, '20:05')).orders.length === 2);
  for (const nt of ['None.', 'true', 0, '—', 'нет']) {
    контекст.chat = [ход(hud('20:00', [{ ...суп, nt }]))];
    проверить('заметка «' + nt + '» — не заметка', !D.заказыКарточки(п(0, '20:05')).orders[0].notes);
  }
  контекст.chat = [ход(hud('20:00', [{ ...суп, ti: ',,,' }]))];
  проверить('состав из одних запятых — плашки нет', !/Состав заказа/.test(экран(п(0, '20:05'), D.заказыКарточки(п(0, '20:05')).orders[0].id)));
  контекст.chat = [ход(hud('20:00', [{ ...суп, ti: 'Бургер Гранд X2, Windows X 10' }]))];
  { const т = текстом(экран(п(0, '20:05'), D.заказыКарточки(п(0, '20:05')).orders[0].id)); проверить('«X2» — количество, «X 10» — часть названия', /×2/.test(т) && /Windows X 10/.test(т), т.slice(0, 500)); }
  контекст.chat = []; контекст.chatMetadata = {}; settings.phoneOwner = былВладелец;
}

// --- Адрес «от широкого к узкому» -----------------------------------------------------
for (const [вход, n, a] of [
  ['США, штат Мэн, Портленд, Larsen Tower, 48-й этаж, гостиная у бара', 'Larsen Tower', '48-й этаж, Портленд'],
  ['Бостон, Клён-стрит, 12', 'Клён-стрит, 12', 'Бостон'],
  ['Бостон, пентхаус Глеба, кухня', 'пентхаус Глеба', 'Бостон'],
  ['Ромашка, столик у окна', 'Ромашка', 'столик у окна'],
  ['Россия, Москва, ул. Липовая, д. 5, кв. 12, кухня', 'ул. Липовая, д. 5', 'кв. 12, Москва'],
  ['Москва, улица Липовая, 5', 'улица Липовая, 5', 'Москва'],
  ['Париж, 7-й округ, кафе «Клён», терраса', 'кафе «Клён»', '7-й округ'],
  ['Бостон, 49-й этаж Larsen Tower, приёмная', '49-й этаж Larsen Tower', 'Бостон'],
  ['США, Бостон, гостиная', 'Бостон', 'США'],
  ['своя квартира', 'своя квартира', ''], ['Кухня, у плиты', 'Кухня', 'у плиты'] ]) {
  const м = D.делитьМесто(вход);
  проверить('место: «' + вход + '» → ' + n, м && м.n === n && м.a === a, JSON.stringify(м));
}
проверить('место: пустое — null', D.делитьМесто('—') === null && D.делитьМесто('') === null && D.делитьМесто(',') === null);

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
