// hud-manager/tests/phone-st.mjs
//
// Связь с Phone-ST (phone-st-link.js) на подставном модуле Phone-ST: его
// переписки и кошелёк — в телефоне {{user}} (настройка «Чей телефон»), траты —
// в «Быте»; модель переписки и кошелёк {{user}} тогда не пишет, а при
// «персонажа» повторяет SMS {{user}} с {{char}} в телефоне {{char}}.
// Без модели: node tests/phone-st.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
const чат = [];
const T = (ч, м) => new Date(2030, 2, 1, ч, м);
const контекст = { chat: чат, chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'phone-st' };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const промпт = window.__tavernosHudPrompt;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const P = await м('prompt.js'), Sn = await м('hud-snapshot.js'), Sc = await м('schema.js'), C = await м('render/carryover.js');
const L = await м('phone-st-link.js'), Ж = await м('render/life.js');
Object.assign(settings, { enableMemory: true, enablePhone: true, enableIntercepts: true, enableUserBlock: true, carryOver: true, carryTurns: 20, phoneWhenCharAway: 'char', phoneOwner: 'char', phoneSTLink: true });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

// Чат: два хода с HUD; время отправки — для привязки операций банка к ходу.
const ход = (o, ч) => ({ is_user: false, send_date: T(ч, 0).getTime(), mes: 'Текст.\n[HUD]\n' + JSON.stringify({ sc: { T: `${ч}:00`, Dt: 'Пт, 01.03.2030' }, cs: [{ N: 'Глеб', A: '30' }], ...o }) + '\n[/HUD]' });
const тГлеба = { cm: { 'Лена': { ow: 'Глеб', ms: ['Лена -> Глеб: Ты где? | 18:00 | Read'] } }, phn: { ow: 'Глеб', wl: { bl: '900', cu: '₽', trx: [{ ti: 'Такси', am: '-300', tm: '17:00' }] } } };
чат.push({ is_user: true, send_date: T(18, 0).getTime(), mes: 'привет' }, ход(тГлеба, 19), { is_user: true, send_date: T(20, 0).getTime(), mes: 'дальше' }, ход(тГлеба, 21));
const данные = (н) => Sc.normalizeJSONData(JSON.parse(чат[н].mes.split('[HUD]\n')[1].split('\n[/HUD]')[0]));
const сообщение = (н) => ({ getAttribute: (a) => (a === 'mesid' ? String(н) : null) });

// Подставной Phone-ST: переписка с Лизой и банк.
const фейк = {
  EXT_NAME: 'glassphone',
  isPhoneAppInstalled: () => true,
  getRpMessageTimes: () => [T(18, 0), T(19, 0), T(20, 0), T(21, 0)],
  getThreadList: () => [{ key: 'лиза', name: 'Лиза', isGroup: false, members: [], unread: 1, messages: [
    { dir: 'out', text: 'Привет, ты где?', idx: 0, time: T(18, 50) },
    { dir: 'in', from: 'Лиза', text: 'В кафе', idx: 3, time: T(20, 55) },
    { dir: 'in', from: 'Лиза', text: '', idx: 3, img: '/user/images/kofe.png', photoDesc: 'кофе на столе', time: T(20, 56) },
  ] }],
};
контекст.chatMetadata = { glassphone: { lastRead: {}, bank: { balance: 5000, currency: 'RUB', transactions: [
  { id: 't2', amount: -450, label: 'Кофейня', category: 'еда', time: T(21, 5).getTime() },
  { id: 't1', amount: 2000, label: 'Перевод от мамы', category: 'доход', time: T(19, 10).getTime() },
] } } };

// --- Без Phone-ST — как было -------------------------------------------------
L.задатьМодульPhoneST(null);
settings.phoneOwner = 'user';
const безСвязи = await промпт({ nsfw: false });
проверить('без Phone-ST: правила 📲 нет, переписки и кошелёк {{user}} модель пишет', !безСвязи.includes('PHONE-ST') && безСвязи.includes('\n "cm": {') && безСвязи.includes('"wl": {'));
проверить('без Phone-ST: телефон хода не трогается', Object.keys(C.mergeCarryOver(данные(3), сообщение(3)).chatsMap).length === 0);

L.задатьМодульPhoneST(фейк);
// --- «Юзера»: переписки и кошелёк из Phone-ST ----------------------------------
const pUser = await промпт({ nsfw: false });
проверить('«юзера» + Phone-ST: модель не пишет переписки и кошелёк {{user}}, правило 📲 это говорит',
  !pUser.includes('\n "cm": {') && !pUser.includes('"wl": {') && pUser.includes("📲 PHONE-ST") && pUser.includes("HUD takes {{user}}'s chats and wallet from Phone-ST") && !pUser.includes('word for word'));
const ход3 = C.mergeCarryOver(данные(3), сообщение(3));
const лиза = ход3.chatsMap['Лиза'];
проверить('«юзера»: переписка Phone-ST в телефоне {{user}}, владелец — Вера', лиза && лиза.owner === 'Вера' && лиза.messages.length === 3 && Object.keys(ход3.chatsMap).join() === 'Лиза', JSON.stringify(ход3.chatsMap));
проверить('строки как у модели: исходящее от Веры, фото с файлом, последнее входящее — непрочитано',
  лиза && лиза.messages[0] === 'Вера -> Лиза: Привет, ты где? | 18:50 | Read' && /\[PHOTO: кофе на столе \(file: \/user\/images\/kofe\.png\)\]/.test(лиза.messages[2]) && /\| Unread$/.test(лиза.messages[2]) && /\| Read$/.test(лиза.messages[1]), JSON.stringify(лиза && лиза.messages));
const к = ход3.phone.wallet;
проверить('«юзера»: кошелёк Phone-ST — баланс, ₽, обе операции', к && к.balance === '5000' && к.currency === '₽' && к.transactions.length === 2 && к.transactions[0].title === 'Кофейня' && к.transactions[0].amount === '-450', JSON.stringify(к));
const ход1 = C.mergeCarryOver(данные(1), сообщение(1));
проверить('прошлый ход: только то, что было к нему, баланс без поздней траты', ход1.chatsMap['Лиза'].messages.length === 1 && ход1.phone.wallet.balance === '5450' && ход1.phone.wallet.transactions.map(т => т.title).join() === 'Перевод от мамы', JSON.stringify(ход1.phone.wallet));
const снимокЮзера = Sn.строкаСнимка(Sn.собратьСнимок(чат[3].mes), false);
проверить('снимок «юзера» + Phone-ST: без переписок и кошелька {{user}}', !снимокЮзера.includes('"cm"') && !снимокЮзера.includes('"wl"'), снимокЮзера);
const ж = Ж.журналБыта(чат);
проверить('«Быт»: трата Phone-ST — покупка, поступление — доход', ж && ж.события.some(с => с.вид === 'buy' && с.что === 'Кофейня' && с.сумма === 450) && ж.события.some(с => с.вид === 'income' && с.сумма === 2000), JSON.stringify(ж && ж.события.filter(с => с.источник === 'trx')));
settings.phoneSTLink = false;
проверить('галка «Брать из Phone-ST» выключена — связи нет', !L.телефонИгрокаИзPhoneST() && Object.keys(C.mergeCarryOver(данные(3), сообщение(3)).chatsMap).length === 0);
settings.phoneSTLink = true;

// --- «Юзера и персонажа»: второй телефон из Phone-ST ---------------------------
settings.phoneOwner = 'both';
const pДва = await промпт({ nsfw: false });
проверить('«юзера и персонажа» + Phone-ST: телефон {{char}} как обычно, phx без переписок и кошелька',
  pДва.includes('\n "cm": {') && pДва.includes('"wl": {') && pДва.includes("no wl: HUD takes {{user}}'s wallet from Phone-ST") && !/"phx": \{[\s\S]*?"cm": \{/.test(pДва.split('\n "phx": {')[1]?.split('\n }')[0] || '') && pДва.includes('word for word'));
const два = C.mergeCarryOver(данные(3), сообщение(3));
проверить('«юзера и персонажа»: основной — Глеба, второй — Phone-ST', Object.keys(два.chatsMap).join() === 'Лена' && два.phone2 && Object.keys(два.phone2.chatsMap).join() === 'Лиза' && два.phone2.phone.wallet.balance === '5000' && два.phone.wallet && два.phone.wallet.balance === '900', JSON.stringify(два.phone2 && два.phone2.phone.wallet));

// --- «Персонажа»: телефон {{char}} повторяет SMS из Phone-ST ------------------
settings.phoneOwner = 'char';
const pChar = await промпт({ nsfw: false });
проверить('«персонажа» + Phone-ST: правило «повторять SMS {{user}} с {{char}} слово в слово», свой телефон и кошелёк — как обычно',
  pChar.includes('📲 PHONE-ST') && pChar.includes('word for word') && !pChar.includes('HUD takes') && pChar.includes('\n "cm": {') && pChar.includes('"wl": {'));
проверить('перегенерация телефона несёт правило 📲', P.промптТелефона(pChar).includes('📲 PHONE-ST'));
проверить('«персонажа»: данные хода не трогаются', JSON.stringify(Object.keys(C.mergeCarryOver(данные(3), сообщение(3)).chatsMap)) === '["Лена"]');

L.задатьМодульPhoneST(null);
settings.phoneOwner = 'char';
console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
