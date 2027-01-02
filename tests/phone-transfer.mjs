// hud-manager/tests/phone-transfer.mjs
//
// Перевод денег в переписке ([TRANSFER: …], render/msg-parts.js) — карточка,
// превью, «Быт» (render/life.js) и правило модели; заметка «сменила обои» для
// собеседника и «все сразу» у разовых подсказок (turn-notes.js).
// Без модели: node tests/phone-transfer.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел(), dispatchEvent() {} };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'перевод', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const промпт = window.__tavernosHudPrompt;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const P = await м('render/msg-parts.js'), N = await м('turn-notes.js'), L = await м('render/life.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

// --- Разбор и строка -------------------------------------------------------------
const п = P.разобратьПеревод('[TRANSFER: 500 ₽ ;; на такси]');
проверить('разбор: сумма, валюта, сообщение', п && п.сумма === 500 && п.валюта === '₽' && п.заметка === 'на такси', JSON.stringify(п));
проверить('разбор: «12 000 $», знак плюс и запятая', P.разобратьПеревод('[TRANSFER: +12 000 $]').сумма === 12000 && P.разобратьПеревод('[ПЕРЕВОД: 99,5 кредитов]').сумма === 99.5 && P.разобратьПеревод('[ПЕРЕВОД: 99,5 кредитов]').валюта === 'кредитов');
проверить('разбор: без суммы или ноль — не перевод', P.разобратьПеревод('[TRANSFER: на такси]') === null && P.разобратьПеревод('[TRANSFER: 0 ₽]') === null);
проверить('строка игрока: скобки и «|» из сообщения не ломают тег', P.строкаПеревода(500, '₽', 'на [такси] | быстро;;ок') === '[TRANSFER: 500 ₽ ;; на такси быстро;ок]', P.строкаПеревода(500, '₽', 'на [такси] | быстро;;ок'));
проверить('строка игрока без валюты и сообщения', P.строкаПеревода(250) === '[TRANSFER: 250]');

// --- Пузырь и превью ---------------------------------------------------------------
const безНевидимых = (h) => String(h).replace(/[​-‍⁠]/g, '');
const пузырь = безНевидимых(P.buildBubbleInner('[TRANSFER: 1500 ₽ ;; за билеты]'));
проверить('пузырь: карточка с суммой и сообщением', /hud-msg-xfer/.test(пузырь) && /1\s?500 ₽/.test(пузырь) && /за билеты/.test(пузырь) && !/TRANSFER/.test(пузырь), пузырь);
проверить('пузырь: текст после тега — как сообщение к переводу', /держи/.test(безНевидимых(P.buildBubbleInner('[TRANSFER: 300 ₽] держи'))));
проверить('превью и уведомления: «Денежный перевод 500 ₽ — на такси»', P.безШапокСообщения('[TRANSFER: 500 ₽ ;; на такси]') === 'Денежный перевод 500 ₽ — на такси', P.безШапокСообщения('[TRANSFER: 500 ₽ ;; на такси]'));

// --- Правило модели ------------------------------------------------------------------
const текст = await промпт({ nsfw: false });
проверить('промпт: тег TRANSFER и связь с кошельком', /TRANSFER: money sent by phone/.test(текст) && /wallet trx/.test(текст));

// --- «Быт»: перевод виден сразу, запись модели его заменяет ------------------------------
const ход = (dt, т, чаты, кошелёк = null) => ({ is_user: false, mes: '[HUD]\n```json\n' + JSON.stringify({ sc: { T: т, Dt: dt }, cs: [{ N: 'Глеб', Pl: 'Дом' }], cm: чаты, phn: { ow: 'Глеб', ...(кошелёк ? { wl: кошелёк } : {}) } }) + '\n```\n[/HUD]' });
Object.assign(settings, { enableLife: true, enablePhone: true, phoneAppWallet: true });
const чатСИгроком = (строки) => ({ 'Вера': { ow: 'Глеб', ms: строки } });
контекст.chat = [
  { is_user: true, mes: 'привет' },
  ход('12.03.2025', '20:00', чатСИгроком(['Вера -> Глеб: [TRANSFER: 500 ₽ ;; на такси] | 19:58 | Unread'])),
  { is_user: true, mes: 'ну что' },
  ход('12.03.2025', '20:30', чатСИгроком(['Вера -> Глеб: [TRANSFER: 500 ₽ ;; на такси] | 19:58 | Read', 'Глеб -> Вера: [TRANSFER: 200 ₽] | 20:25 | Unread'])),
];
let ж = null;
try { ж = L.журналБыта(контекст.chat); } catch (e) { console.log(e); }
if (ж) {
  const переводы = ж.события.filter(с => с.источник === 'xfer');
  проверить('быт: пришло 500 от Веры, ушло 200 — по разу, Read не дублирует', переводы.length === 2 && переводы.some(с => с.вид === 'income' && с.сумма === 500 && /Веры|Вера/.test(с.что)) && переводы.some(с => с.вид === 'buy' && с.сумма === 200), JSON.stringify(переводы));
  контекст.chat.push({ is_user: true, mes: 'ок' }, ход('12.03.2025', '21:00', чатСИгроком(['Вера -> Глеб: [TRANSFER: 500 ₽ ;; на такси] | 19:58 | Read']), { bl: '1500', cu: '₽', trx: [{ ti: 'Перевод от Веры', am: '+500', tm: 'Сегодня, 19:58' }] }));
  const ж2 = L.журналБыта(контекст.chat);
  проверить('быт: модель записала +500 в кошелёк — остаётся её строка, не обе', ж2.события.filter(с => с.вид === 'income' && с.сумма === 500).length === 1 && !ж2.события.some(с => с.источник === 'xfer' && с.сумма === 500), JSON.stringify(ж2.события.filter(с => с.сумма === 500)));
} else {
  const экспорт = Object.keys(L).filter(к => /журнал/i.test(к)).join(', ');
  проверить('быт: найти сборщик журнала', false, 'экспорт life.js: ' + экспорт);
}

// --- Обои: собеседник узнаёт; «все сразу» — одной подсказкой ------------------------------
контекст.chatMetadata = {};
контекст.chat = [{ is_user: true, mes: 'a' }, { is_user: false, mes: 'b' }];
Object.assign(settings, { enableHintButtons: true });
проверить('обои: заметка встаёт в очередь', N.добавитьПодсказку('wallpaper', 'Новые обои в чате «Глеб» — в точку', '', 1));
контекст.chat.push({ is_user: true, mes: 'c' });
const з = N.заметкиХода({ чат: контекст.chat, снимок: null, тип: 'normal', имяИгрока: 'Вера' });
проверить('обои: модель узнаёт, собеседник может ответить или промолчать', /The player changed the wallpaper of one of their phone chats — «Новые обои в чате «Глеб» — в точку»\. The other person in that chat sees a service note/.test(з), з);
контекст.chatMetadata = {};
const все = ['Мост закроют на ремонт', 'В доме на Садовой играют на скрипке'].join('» · «');
проверить('«все сразу»: длинный текст влезает (до 1500 знаков)', N.добавитьПодсказку('rumor', все + ' '.repeat(10) + 'x'.repeat(400), 'all|rumor', 1));
контекст.chat.push({ is_user: false, mes: 'd' }, { is_user: true, mes: 'e' });
const з2 = N.заметкиХода({ чат: контекст.chat, снимок: null, тип: 'normal', имяИгрока: 'Вера' });
проверить('«все сразу»: модель берёт одно или несколько', /Several at once — bring in one or more of them/.test(з2) && /Мост закроют на ремонт» · «В доме на Садовой/.test(з2), з2);

// Выбор конкретных плашек: три слуха из четырёх — одной подсказкой, каждую модель берёт.
контекст.chatMetadata = {};
const слухи = ['Слух первый', 'Слух второй', 'Слух третий', 'Слух четвёртый'];
const выбрано = [слухи[0], слухи[2], слухи[3]].join('» · «');
проверить('выбор: 3 из 4 — одно место в очереди, ещё две подсказки влезают', N.добавитьПодсказку('rumor', выбрано, 'pick|rumor', 1) && N.добавитьПодсказку('news', 'Новость', '', 1) && N.добавитьПодсказку('ads', 'Объявление', '', 1));
контекст.chat.push({ is_user: false, mes: 'f' }, { is_user: true, mes: 'g' });
const з3 = N.заметкиХода({ чат: контекст.chat, снимок: null, тип: 'normal', имяИгрока: 'Вера' });
проверить('выбор: именно выбранные слухи, без второго; модель берёт каждый', /The player picked several — bring in each of them/.test(з3) && /Слух первый» · «Слух третий» · «Слух четвёртый/.test(з3) && !/Слух второй/.test(з3), з3);
контекст.chatMetadata = {};
N.добавитьПодсказку('rumor', 'Слух первый', 'pick|rumor', 1);
контекст.chat.push({ is_user: false, mes: 'h' }, { is_user: true, mes: 'i' });
проверить('выбор одной плашки — обычная подсказка без «several»', !/several/i.test(N.заметкиХода({ чат: контекст.chat, снимок: null, тип: 'normal', имяИгрока: 'Вера' })));

// --- Сумма с пробелом, правка карандашом ------------------------------------------------
проверить('«12 000 ₽»: сумма 12000, валюта ₽', P.разобратьПеревод('[TRANSFER: 12 000 ₽]').сумма === 12000 && P.разобратьПеревод('[TRANSFER: 12 000 ₽]').валюта === '₽', JSON.stringify(P.разобратьПеревод('[TRANSFER: 12 000 ₽]')));
const B = await м('block-edit.js');
const правка = B.разобратьСообщениеПравки('Вера -> Глеб: [TRANSFER: 1 500 $ ;; на такси] | 22:28 | Read');
проверить('карандаш: вид «Деньги», сумма, валюта, комментарий в поле текста', правка.вид === 'transfer' && правка.перевод.сумма === '1500' && правка.перевод.валюта === '$' && правка.текст === 'на такси', JSON.stringify(правка));
проверить('карандаш: без правок строка та же', B.собратьСообщение(правка) === 'Вера -> Глеб: [TRANSFER: 1500 $ ;; на такси] | 22:28 | Read', B.собратьСообщение(правка));
проверить('карандаш: новая сумма, валюта и комментарий', B.собратьСообщение({ ...правка, перевод: { сумма: '2 000', валюта: 'евро' }, текст: 'на билеты' }) === 'Вера -> Глеб: [TRANSFER: 2000 евро ;; на билеты] | 22:28 | Read');
проверить('карандаш: «Деньги» есть среди видов сообщения', B.ВИДЫ_СООБЩЕНИЯ.some(([к]) => к === 'transfer'));
проверить('карточка: комментарий внутри карточки перевода', /hud-msg-xfer-note[\s\S]*на такси[\s\S]*<\/div><\/div>$/.test(безНевидимых(P.buildBubbleInner('[TRANSFER: 500 ₽ ;; на такси]'))));

// --- Кошельки обоих телефонов ---------------------------------------------------------------
const W = await м('render/wallet-transfers.js');
const чатыГлеба = { 'Вера': { owner: 'Глеб', messages: ['Вера -> Глеб: [TRANSFER: 1500 $ ;; на такси] | 22:28 | Read', 'Глеб -> Вера: спасибо | 22:29'] } };
const чатыВеры = { 'Глеб': { owner: 'Вера', messages: ['Вера -> Глеб: [TRANSFER: 1500 $ ;; на такси] | 22:28 | Read'] } };
const уГлеба = W.кошелёкСПереводами({ balance: '10000', currency: '$', transactions: [] }, W.переводыТелефона(чатыГлеба, 'Глеб'));
проверить('кошелёк получателя: «+1500 Перевод от Веры», баланс 11500, комментарий', уГлеба.balance === '11500' && уГлеба.transactions[0].amount === '+1500' && уГлеба.transactions[0].title === 'Перевод от Веры' && уГлеба.transactions[0].note === 'на такси', JSON.stringify(уГлеба));
const уВеры = W.кошелёкСПереводами({ balance: '3000', currency: '$', transactions: [] }, W.переводыТелефона(чатыВеры, 'Вера'));
проверить('кошелёк отправителя: «−1500 Перевод: Глеб», баланс 1500', уВеры.balance === '1500' && уВеры.transactions[0].amount === '-1500' && уВеры.transactions[0].title === 'Перевод: Глеб', JSON.stringify(уВеры));
const записала = { balance: '11500', currency: '$', transactions: [{ title: 'Перевод от Веры', amount: '+1500', time: 'Сегодня' }] };
проверить('модель записала ту же операцию — второй строки нет, баланс её', W.кошелёкСПереводами(записала, W.переводыТелефона(чатыГлеба, 'Глеб')) === записала);
проверить('модель записала в прошлом ходе — тоже не дублируем', W.кошелёкСПереводами({ balance: '11500', transactions: [] }, W.переводыТелефона(чатыГлеба, 'Глеб'), () => true).transactions.length === 0);
проверить('чужой чат на телефоне (owner другой) — не его деньги', W.переводыТелефона({ 'x': { owner: 'Лена', messages: ['Вера -> Лена: [TRANSFER: 50 $] | 1:00'] } }, 'Глеб').length === 0);
проверить('без кошелька — заводится с переводом и валютой', W.кошелёкСПереводами(null, W.переводыТелефона(чатыГлеба, 'Глеб')).currency === '$');

// Весь путь: carryover — оба телефона, в прошлом ходе модель уже записала.
const C = await м('render/carryover.js');
Object.assign(settings, { phoneOwner: 'both', walletTransfers: true });
const данные = { chatsMap: чатыГлеба, phone: { owner: 'Глеб', wallet: { balance: '10000', currency: '$', transactions: [] } }, phone2: { chatsMap: чатыВеры, phone: { owner: 'Вера', wallet: { balance: '3000', currency: '$', transactions: [] } } } };
контекст.chat = [{ is_user: true, mes: 'a' }];
const итог = C.mergeCarryOver(JSON.parse(JSON.stringify(данные)), { getAttribute: () => '0' });
проверить('carryover: перевод сразу в обоих кошельках', итог.phone.wallet.transactions.some(т => т.amount === '+1500') && итог.phone2.phone.wallet.transactions.some(т => т.amount === '-1500'), JSON.stringify([итог.phone.wallet, итог.phone2 && итог.phone2.phone.wallet]));
// Дубли: модель записала один перевод в оба телефона под разными именами и суммой «2 500» / «2500».
const U = await м('user-chat.js');
const двойные = { chatsMap: { 'Мэллори': { owner: 'Глеб', messages: ['Вера -> Глеб: [TRANSFER: 2 500 $ ;; на цветы] | 22:40 | Unread'] } },
  phone: { owner: 'Глеб', wallet: { balance: '10000', currency: '$', transactions: [] }, contacts: [] },
  phone2: { chatsMap: { 'Глебушка': { owner: 'Вера', messages: ['Вера -> Глебушка: [TRANSFER: 2500 $ ;; на цветы!] | 22:41 | Read'] } }, phone: { owner: 'Вера', wallet: { balance: '3000', currency: '$', transactions: [] }, contacts: [{ name: 'Глебушка', realName: 'Глеб' }] } } };
const зеркало = U.зеркалоДвухТелефонов(JSON.parse(JSON.stringify(двойные)), { игрок: 'Вера', персонаж: 'Глеб' });
const переводовВ = (чаты) => Object.values(чаты).flatMap(ч => ч.messages).filter(s => /TRANSFER/.test(s)).length;
проверить('зеркало: один перевод на каждом телефоне, а не два', переводовВ(зеркало.chatsMap) === 1 && переводовВ(зеркало.phone2.chatsMap) === 1, JSON.stringify([зеркало.chatsMap, зеркало.phone2.chatsMap]));
const срЗеркалом = C.mergeCarryOver(JSON.parse(JSON.stringify(двойные)), { getAttribute: () => '0' });
проверить('кошельки: одно пополнение у получателя, одно списание у отправителя', срЗеркалом.phone.wallet.transactions.length === 1 && срЗеркалом.phone.wallet.balance === '12500' && срЗеркалом.phone2.phone.wallet.transactions.length === 1 && срЗеркалом.phone2.phone.wallet.balance === '500', JSON.stringify([срЗеркалом.phone.wallet, срЗеркалом.phone2.phone.wallet]));
проверить('кошелёк: один перевод в двух чатах одного телефона — одна строка', W.переводыТелефона({ a: { owner: 'Глеб', messages: ['Вера -> Глеб: [TRANSFER: 2 500 $ ;; на цветы] | 22:40'] }, b: { owner: 'Глеб', messages: ['Вера Л. -> Глеб: [TRANSFER: 2500 $ ;; на цветы] | 22:40'] } }, 'Глеб').length === 1);
проверить('кошелёк: два одинаковых перевода в разное время — оба', W.переводыТелефона({ a: { owner: 'Глеб', messages: ['Вера -> Глеб: [TRANSFER: 500 $ ;; на такси] | 09:10', 'Вера -> Глеб: [TRANSFER: 500 $ ;; на такси] | 22:40'] } }, 'Глеб').length === 2);
контекст.chat = [{ is_user: true, mes: 'привет' }, ход('12.03.2025', '20:00', { 'Мэллори': { ow: 'Глеб', ms: ['Вера -> Глеб: [TRANSFER: 2 500 $ ;; на цветы] | 22:40 | Unread'] }, 'Вера (рабочий)': { ow: 'Глеб', ms: ['Вера Лунина -> Глеб: [TRANSFER: 2500 $ ;; на цветы] | 22:40 | Read'] } }),
  { is_user: true, mes: 'ну' }, ход('12.03.2025', '20:30', { 'Мэллори': { ow: 'Глеб', ms: ['Вера -> Глеб: [TRANSFER: 2500 $ ;; На цветы.] | 22:40 | Read'] } })];
проверить('«Быт»: один приход 2500, сколько бы раз и как бы ни записали', L.журналБыта(контекст.chat).события.filter(с => с.источник === 'xfer' && с.сумма === 2500).length === 1, JSON.stringify(L.журналБыта(контекст.chat).события.filter(с => с.источник === 'xfer')));

// Модель учла деньги в балансе, а операцию не вписала: второй раз не прибавляем.
const худ = (о) => ({ is_user: false, mes: '[HUD]\n```json\n' + JSON.stringify(о) + '\n```\n[/HUD]' });
const строкаП = 'Вера -> Глеб: [TRANSFER: 1500 $ ;; на такси] | 22:28 | Read';
контекст.chat = [худ({ sc: { T: '22:00', Dt: '12.03.2025' }, cm: { 'Вера': { ow: 'Глеб', ms: ['Глеб -> Вера: привет | 21:00'] } }, phn: { ow: 'Глеб', wl: { bl: '10000', cu: '$', trx: [] } } }), { is_user: true, mes: 'x' },
  худ({ sc: { T: '22:30', Dt: '12.03.2025' }, cm: { 'Вера': { ow: 'Глеб', ms: [строкаП] } }, phn: { ow: 'Глеб', wl: { bl: '10000', cu: '$', trx: [] } } }), { is_user: true, mes: 'y' }];
const сейчасБаланс = (бал) => C.mergeCarryOver({ chatsMap: { 'Вера': { owner: 'Глеб', messages: [строкаП] } }, phone: { owner: 'Глеб', wallet: { balance: бал, currency: '$', transactions: [] } } }, { getAttribute: () => '4' }).phone.wallet;
проверить('баланс сдвинулся ровно на перевод — модель учла, строки нет', сейчасБаланс('11500').transactions.length === 0 && сейчасБаланс('11500').balance === '11500', JSON.stringify(сейчасБаланс('11500')));
проверить('баланс прежний — перевод ещё висит и прибавлен', сейчасБаланс('10000').balance === '11500' && сейчасБаланс('10000').transactions.length === 1);
{
  // Записано в прошлых ходах, а ближние перевод уже не повторяют: второй раз не прибавляем.
  const было = контекст.chat;
  const с = (T, bl, trx, cm = {}) => худ({ sc: { T, Dt: '12.03.2025' }, cm, phn: { ow: 'Глеб', wl: { bl, cu: '$', trx } } });
  const оп = (am) => ({ ti: 'Запись', am, tm: 'Сегодня, 22:28' }), вЧате = { 'Вера': { ow: 'Глеб', ms: [строкаП] } };
  const кошелёк = (ходы) => { контекст.chat = ходы; const el = { getAttribute: () => String(ходы.length - 1) }; return C.mergeCarryOver(C.разборХода(ходы.at(-1)), el).phone.wallet; };
  const к1 = кошелёк([с('22:00', '10000', []), с('22:30', '11500', [оп('+1500')], вЧате), с('23:00', '11480', [оп('-20')]), с('23:10', '11480', [оп('-20')]), с('23:20', '11480', [оп('-20')])]);
  проверить('записанный перевод не возвращается через несколько ответов', к1.balance === '11480' && к1.transactions.length === 1, JSON.stringify(к1));
  const к2 = кошелёк([с('22:00', '10000', []), с('22:30', '10000', [], вЧате), с('23:00', '9980', [оп('-20')]), с('23:10', '9980', [оп('-20')])]);
  проверить('незаписанный — по-прежнему ждёт и прибавлен', к2.balance === '11480' && к2.transactions.length === 2, JSON.stringify(к2));
  const к3 = кошелёк([с('21:00', '11500', [оп('+1500')]), с('22:00', '11500', []), с('22:30', '11500', [], вЧате), с('23:10', '11500', [])]);
  проверить('старая операция на ту же сумму до перевода — не он', к3.balance === '13000', JSON.stringify(к3));
  контекст.chat = было;
}
const выкл = (путь, ф) => { const было = settings.fieldsOff; settings.fieldsOff = [путь]; try { return ф(); } finally { settings.fieldsOff = было; } };
проверить('глубокая настройка «сразу в кошельке» выключена — кошельки как у модели', выкл('ui.xfer.wallet', () => !C.mergeCarryOver(JSON.parse(JSON.stringify(данные)), { getAttribute: () => '0' }).phone.wallet.transactions.length));
{ const было = settings.fieldsOff; settings.fieldsOff = ['ui.xfer']; const без = await промпт({ nsfw: false }); settings.fieldsOff = было;
  проверить('глубокая настройка «Денежные переводы» выключена — правила TRANSFER в промпте нет', !/TRANSFER: money sent by phone/.test(без)); }
const D = await м('deep-fields.js');
проверить('глубокая настройка: все новые пути в каталоге', ['ui.xfer', 'ui.xfer.kind', 'ui.xfer.wallet', 'ui.xfer.life', 'ui.hint.all', 'ui.hint.wall', 'ui.trflow', 'ui.stream', 'ui.meet', 'nt.streak', 'nt.cool'].every(п => D.ВСЕ_ПУТИ.includes(п)));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
