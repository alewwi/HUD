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
const узел = () => { let t = ''; return { remove() {}, style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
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
проверить('Ness Fork в стандартной папке', L.этоNessFork('third-party/Phone-ST-Ness-Fork-main'));
проверить('Ness Fork после переименования папки', L.этоNessFork('third-party/phone', { display_name: 'Телефон — Ness Fork' }));
проверить('обычный Phone-ST не открывает генерацию', !L.этоNessFork('third-party/Phone-ST', { author: 'Delidgi1' }));
L.задатьМодульPhoneST(null);
{
  const classes = document.documentElement.classList;
  const toggle = classes.toggle;
  let visible = true;
  try {
    classes.toggle = (key, on) => { if (key === 'hud-phone-image-gen') visible = on; };
    await (await м('photo-engine.js')).обновитьКнопкиФото();
    проверить('без форка генерация скрыта', visible === false);
  } finally { classes.toggle = toggle; }
}
settings.phoneOwner = 'user';
const безСвязи = await промпт({ nsfw: false });
проверить('без Phone-ST: правила 📲 нет, переписки и кошелёк {{user}} модель пишет', !безСвязи.includes('PHONE-ST') && безСвязи.includes('\n "cm": {') && безСвязи.includes('"wl": {'));
проверить('без Phone-ST: телефон хода не трогается', Object.keys(C.mergeCarryOver(данные(3), сообщение(3)).chatsMap).length === 0);

L.задатьМодульPhoneST(фейк);
// --- «Юзера»: переписки и кошелёк из Phone-ST ----------------------------------
const pUser = await промпт({ nsfw: false });
проверить('«юзера» + Phone-ST: модель не пишет переписки и кошелёк {{user}}, правило 📲 это говорит',
  !pUser.includes('\n "cm": {') && !pUser.includes('"wl": {') && pUser.includes("📲 PHONE-ST") && pUser.includes("HUD takes {{user}}'s chats and wallet from Phone-ST") && !pUser.includes('word for word'));
// Плашка работы {{user}}: при её телефоне с кошельком — Wk и Lv в "us"
const частьUs = (p) => { const н = p.indexOf('"us": {'); return н < 0 ? '' : p.slice(н, p.indexOf('\n }', н)); };
проверить('«юзера» без Phone-ST: у {{user}} работа и достаток, доходы кошелька идут за работой',
  /"Wk": /.test(частьUs(безСвязи)) && /"Lv": /.test(частьUs(безСвязи)) && частьUs(безСвязи).includes("inc of {{user}}'s wallet follows it"), частьUs(безСвязи).slice(0, 300));
проверить('«юзера» + Phone-ST: работа и достаток есть, деньги — в Phone-ST',
  /"Wk": /.test(частьUs(pUser)) && /"Lv": /.test(частьUs(pUser)) && частьUs(pUser).includes("money itself is kept in Phone-ST") && !частьUs(pUser).includes('inc of'));
{
  const уровень = (д) => (L.сPhoneST({ chatsMap: {}, phone: {}, user: д }).phone.wallet || {}).level;
  проверить('банк Phone-ST: уровень карты — с плашки {{user}} (Достаток)', уровень({ 'Достаток': 'Comfy' }) === 'comfy' && уровень({ Lv: 'rich' }) === 'rich');
  проверить('банк Phone-ST: непонятный или пустой достаток — уровень не ставится', уровень({ 'Достаток': 'богато' }) === undefined && уровень({}) === undefined);
}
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

// --- Чужие СМС {{user}} в телефоне персонажа (phone-foreign.js) ----------------
const нить = (name, messages, доп = {}) => ({ key: name.toLowerCase(), name, isGroup: false, members: [], unread: 0, messages, ...доп });
const вх = (from, text) => ({ dir: 'in', from, text, idx: 3 }), исх = (text) => ({ dir: 'out', text, idx: 3 });
const модульСНитями = (нити) => L.задатьМодульPhoneST({ ...фейк, getThreadList: () => нити });
const телефон = (cm, ow = 'Глеб') => C.mergeCarryOver(Sc.normalizeJSONData({ sc: { T: '22:00', Dt: 'Пт, 01.03.2030' }, cs: [{ N: 'Глеб' }], cm, phn: { ow } }), { getAttribute: () => null }).chatsMap;
const ключи = (x) => Object.keys(x).sort().join(', ');
settings.phoneOwner = 'char';
проверить('правило 📲: остальные СМС {{user}} персонаж не получал', pChar.includes("private on {{user}}'s own phone") && pChar.includes("never copy its messages"));
settings.phoneSTLink = false;
проверить('правило 📲 есть и при выключенной связи', (await промпт({ nsfw: false })).includes("private on {{user}}'s own phone"));
settings.phoneSTLink = true;
const огонь = нить('🔥 Тимур с танцев', [вх('🔥 Тимур с танцев', 'Репетицию перенесли на среду, зал занят до вечера.'), исх('Захвати мою бутылку, хорошо')]);
модульСНитями([огонь]);
проверить('списанный чат уходит целиком, свой остаётся',
  ключи(телефон({ '🔥 Тимур с танцев': { ow: 'Глеб', ms: ['Тимур с танцев -> Глеб: Репетицию перенесли на среду, зал занят до вечера. | 09:18 | Unread'] }, 'Лена': { ow: 'Глеб', ms: ['Лена -> Глеб: Ты где? | 18:00 | Read'] } })) === 'Лена');
проверить('и с обрезанным текстом, и с досочинённым хвостом, и с ответом {{user}} от имени владельца',
  ключи(телефон({ 'Тимур с танцев': { ow: 'Глеб', ms: ['Тимур с танцев -> Глеб: Репетицию перенесли на среду, зал занят | 09:18 | Read', 'Глеб -> Тимур с танцев: Захвати мою бутылку, хорошо! | 09:19 | Read', 'Тимур с танцев -> Глеб: Уже бегу | 09:20 | Unread'] } })) === '');
{
  const ч = телефон({ 'Тимур с танцев': { ow: 'Глеб', ms: ['Глеб -> Тимур с танцев: Завтра тренировка в семь | 08:00 | Read', 'Тимур с танцев -> Глеб: Репетицию перенесли на среду, зал занят до вечера. | 09:18 | Unread'] } });
  проверить('у владельца есть своя переписка с этим человеком — уходит только чужая строка', ч['Тимур с танцев'] && ч['Тимур с танцев'].messages.length === 1 && /тренировка/.test(ч['Тимур с танцев'].messages[0]), JSON.stringify(ч));
}
модульСНитями([нить('Глеб', [вх('Глеб', 'Я уже у подъезда, выходи скорее'), исх('Две минуты и спускаюсь')]), нить('Любимый 💙', [вх('Любимый 💙', 'Не забудь тёплый шарф, там ветер')])]);
{
  const ч = телефон({ 'Вера': { ow: 'Глеб', ms: ['Глеб -> Вера: Я уже у подъезда, выходи скорее | 09:00 | Read', 'Вера -> Глеб: Две минуты и спускаюсь | 09:01 | Read', 'Глеб -> Вера: Не забудь тёплый шарф, там ветер | 09:05 | Read'] } });
  проверить('переписка {{char}} с {{user}} не трогается, даже если {{char}} записан прозвищем', ч['Вера'] && ч['Вера'].messages.length === 3, JSON.stringify(ч));
}
модульСНитями([нить('Компания', [вх('Глеб', 'Собираемся в восемь у фонтана')], { isGroup: true, members: ['Глеб', 'Лена'] })]);
проверить('группа, где есть сам персонаж, не трогается', ключи(телефон({ 'Компания': { ow: 'Глеб', pp: 'Глеб; Лена; Вера', ms: ['Глеб: Собираемся в восемь у фонтана | 09:00 | Read'] } })) === 'Компания');
L.задатьМодульPhoneST(null);
проверить('без Phone-ST: переписка только между {{user}} и третьим — не персонажа', ключи(телефон({ 'Инна': { ow: 'Глеб', ms: ['Инна -> Вера: Ключи под ковриком | 09:15 | Unread', 'Вера -> Инна: Хорошо | 09:16 | Read'] }, 'Лена': { ow: 'Глеб', ms: ['Лена -> Глеб: Ты где? | 18:00 | Read'] } })) === 'Лена');
проверить('без Phone-ST: чат, записанный на {{user}}, в телефоне персонажа не показывается', ключи(телефон({ 'Инна': { ow: 'Вера', ms: ['Инна: Ключи под ковриком | 09:15 | Unread'] }, 'Лена': { ow: 'Глеб', ms: ['Лена -> Глеб: Ты где? | 18:00 | Read'] } })) === 'Лена');
модульСНитями([огонь]);
{
  const блок = (cm) => 'Текст.\n[HUD]\n' + JSON.stringify({ sc: { T: '09:22', Dt: 'Сб, 02.03.2030' }, cs: [{ N: 'Глеб' }], cm, phn: { ow: 'Глеб' } }) + '\n[/HUD]';
  const с = Sn.строкаСнимка(Sn.собратьСнимок(блок({ 'Тимур с танцев': { ow: 'Глеб', ms: ['Тимур с танцев -> Глеб: Репетицию перенесли на среду, зал занят до вечера. | 09:18 | Unread'] }, 'Лена': { ow: 'Глеб', ms: ['Лена -> Глеб: Ты где? | 18:00 | Read'] } })), false);
  проверить('снимок для модели: чужих СМС нет, свои на месте', !с.includes('Репетицию') && с.includes('Ты где?'), с);
}
// --- Сомнение — в пользу показа -------------------------------------------------
{
  const своё = 'Куплю билеты на вечерний сеанс', ответ = 'Тогда жду тебя у входа в семь';
  модульСНитями([нить('Котик', [вх('Котик', своё), исх(ответ)])]);
  const ч = телефон({ 'Котик': { ow: 'Глеб', ms: ['Глеб -> Котик: ' + своё + ' | 09:00 | Read', 'Котик -> Глеб: ' + ответ + ' | 09:01 | Read'] } });
  проверить('общее прозвище: {{user}} и {{char}} записаны друг у друга одинаково — переписка цела', ч['Котик'] && ч['Котик'].messages.length === 2, JSON.stringify(ч));
  const ч2 = телефон({ 'Котик': { ow: 'Глеб', ms: ['Я: ' + своё + ' | 09:00 | Read', 'Котик: ' + ответ + ' | 09:01 | Read'] } });
  проверить('то же, когда хозяин подписан «Я»', ч2['Котик'] && ч2['Котик'].messages.length === 2, JSON.stringify(ч2));
}
модульСНитями([нить('Мама', [вх('Мама', 'Не забудь полить цветы на балконе')])]);
{
  const ч = телефон({ 'Мама': { ow: 'Глеб', ms: ['Мама -> Глеб: Позвони вечером, соскучилась | 08:00 | Read', 'Мама -> Глеб: Отец починил машину наконец-то | 08:10 | Read', 'Мама -> Глеб: Не забудь полить цветы на балконе | 09:00 | Unread'] } });
  проверить('у персонажа своя «Мама» с одними входящими — уходит только чужая строка', ч['Мама'] && ч['Мама'].messages.length === 2, JSON.stringify(ч));
}
{
  контекст.name1 = 'Глеб Орлов';
  L.задатьМодульPhoneST(null);
  const ч = (await м('phone-foreign.js')).безЧужихПереписок({ 'Инна': { ow: 'Глеб Морозов', ms: ['Инна -> Глеб: Ключи под ковриком | 09:00 | Read', 'Глеб -> Инна: Нашёл, спасибо | 09:01 | Read'] } }, 'Глеб Морозов');
  проверить('тёзки {{user}} и {{char}}: переписка {{char}} цела', ключи(ч) === 'Инна', ключи(ч));
  контекст.name1 = 'Вера';
}
{
  // Чат сменился за ту же секунду: массив сообщений у Таверны тот же, данные чата — другие.
  модульСНитями([огонь]);
  L.нитиPhoneST();
  const была = контекст.chatMetadata;
  контекст.chatMetadata = { glassphone: { lastRead: {} } };
  let звали = 0;
  L.задатьМодульPhoneST({ ...фейк, getThreadList: () => { звали++; return []; } });
  L.нитиPhoneST(); L.нитиPhoneST();
  const раз = звали;
  контекст.chatMetadata = { glassphone: { lastRead: {} } };
  L.нитиPhoneST();
  проверить('переписки Phone-ST: помним в одном чате, в другом читаем заново', раз === 1 && звали === 2, раз + '/' + звали);
  контекст.chatMetadata = {};
  settings.phoneSTLink = false;
  проверить('связь выключена, переписок Phone-ST в чате нет — правила 📲 нет', !(await промпт({ nsfw: false })).includes('PHONE-ST'));
  settings.phoneSTLink = true;
  контекст.chatMetadata = была;
}
{
  // Телефон персонажа вне сцены и второй телефон в снимке — тоже без чужого.
  модульСНитями([огонь]);
  settings.phoneWhenCharAway = 'both';
  const с = Sn.строкаСнимка(Sn.собратьСнимок('Текст.\n[HUD]\n' + JSON.stringify({ sc: { T: '09:22', Dt: 'Сб, 02.03.2030' }, cs: [{ N: 'Инна' }], phn: { ow: 'Глеб' }, cm: {}, phx: { ow: 'Инна', cm: { 'Тимур с танцев': { ow: 'Инна', ms: ['Тимур с танцев -> Инна: Репетицию перенесли на среду, зал занят до вечера. | 09:18 | Read'] }, 'Лена': { ow: 'Инна', ms: ['Лена -> Инна: Ты где? | 09:20 | Read'] } } } }) + '\n[/HUD]'), false);
  settings.phoneWhenCharAway = 'char';
  проверить('снимок: во втором телефоне персонажа чужих СМС нет', !с.includes('Репетицию') && с.includes('Ты где?'), с);
}
{
  const длинный = Array.from({ length: 400 }, (_, i) => i % 2 ? исх('Мой ответ номер ' + i + ' на твоё письмо') : вх('Тимур', 'Сообщение номер ' + i + ' про репетицию'));
  модульСНитями(Array.from({ length: 20 }, (_, i) => нить('Человек ' + i, длинный)));
  const cm = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['Чат ' + i, { ow: 'Глеб', ms: Array.from({ length: 30 }, (_, k) => 'Чат ' + i + ' -> Глеб: Своё сообщение номер ' + k + ' | 09:00 | Read') }]));
  const F = await м('phone-foreign.js'), d = { chatsMap: Sc.normalizeJSONData({ cm, phn: { ow: 'Глеб' } }).chatsMap, phone: { owner: 'Глеб' } };
  F.телефоныБезЧужого(d);
  const т0 = performance.now();
  for (let i = 0; i < 20; i++) F.телефоныБезЧужого(d);
  проверить('8000 СМС в Phone-ST и 360 сообщений в телефоне: быстро', performance.now() - т0 < 1500 && F.телефоныБезЧужого(d) === d, Math.round(performance.now() - т0) + ' мс на 20');
  console.log('   ', Math.round(performance.now() - т0), 'мс на 20 карточек');
}
// --- Эмодзи в начале имени не режется пополам (utils.js, defeatWI) --------------
const У = await м('utils.js');
for (const имя of ['🔥 Тимур с танцев', '❤️ Мама', '👩‍🚀 Инна', '🇯🇵 Аоки', '👍🏽 Лена', 'Глеб', '&quot;Дом&quot;']) {
  const г = У.defeatWI(имя);
  проверить('невидимый знак не ломает «' + имя + '»', г.isWellFormed() && г.replace(/[\u200B\u2060]/g, '') === имя && г.includes('\u2060') && !/^[^\u2060]*\u2060[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}]/u.test(г), JSON.stringify(г));
}

const { создатьФото, параметрыКадра, обликКадра } = await м('phone-image-gen.js');
{
  const данные = { user: { Ap: 'Кудри', C: 'Пальто' }, characters: [
    { Имя: 'Вера Лис', Внешность: 'Веснушки', Одежда: 'Шарф' }, { Имя: 'Вера Орлова', C: 'Платье' }] };
  проверить('облик игрока', обликКадра(данные, 'Игрок', 'Игрок').лицо === 'Кудри');
  проверить('внешность и одежда конкретного NPC', обликКадра(данные, 'Вера Лис', 'Игрок').одежда === 'Шарф');
  const пустые = обликКадра({ characters: [{ Имя: 'Павел', Внешность: 'empty', Одежда: 'none' }] }, 'Павел', 'Игрок');
  проверить('незаполненное не идёт в кадр словом empty', !пустые.лицо && !пустые.одежда, пустые);
  проверить('не подменять однофамильцев', !обликКадра(данные, 'Вера', 'Игрок').одежда);
  const кадр = параметрыКадра({ описание: 'Портрет', автор: 'Лев', имя: 'Вера', одежда: 'Шарф', окружение: 'Улица' });
  проверить('одежда без внешности сохраняет героя', !кадр.blog && кадр.imgDesc.includes('Вера: Clothing: Шарф'));
}
{
  const кадр = { описание: 'Лес', автор: 'Глеб', сообщение: true };
  проверить('NPC между собой · нет получателя-игрока', параметрыКадра(кадр).mms === false);
  проверить('игрок получает личное фото', параметрыКадра({ ...кадр, адресатИгрок: true }).mms);
  проверить('игрок отправляет фото', !параметрыКадра({ ...кадр, адресатИгрок: true, игрок: true }).mms);
  const фон = параметрыКадра({ ...кадр, окружение: 'Сумерки' });
  проверить('пейзаж без лишнего имени', фон.blog && фон.framing && фон.imgDesc === 'Лес\nSurroundings: Сумерки');
  const портрет = параметрыКадра({ ...кадр, имя: 'Вера', внешность: 'blue eyes', окружение: 'Сумерки' });
  проверить('теги идут вместе с окружением', !портрет.blog && портрет.imgDesc === 'Лес\nSurroundings: Сумерки\nВера: blue eyes');
}
{
  const параметры = { автор: 'Вера', описание: 'Лес', игрок: true, сообщение: true };
  for (const [случай, api, причина] of [
    ['без форка', null, 'Phone-ST'],
    ['без подключения', { isImageGenAvailable: () => false }, 'Phone-ST'],
    ['старый Phone-ST не отправляет русский текст', { generatePostImage: () => { throw new Error('запрос ушёл'); } }, 'патч'],
    ['от провайдера пришёл текст', { supportsHudEnglishPrompt: true, generatePostImage: () => 'data:text/plain,error' }, 'изображение'],
  ]) {
    const итог = await создатьФото(параметры, () => {}, new AbortController().signal, () => api).catch(e => e);
    проверить('генерация: ' + случай, итог instanceof Error && итог.message.includes(причина));
  }
}
for (const сообщение of [false, true]) {
  for (const игрок of [false, true]) {
    const автор = игрок ? 'Вера' : 'Глеб';
    const описание = 'Кот у окна';
    let post, app;
    const api = { supportsHudEnglishPrompt: true, generatePostImage(p, status, key, options) {
      if (!options.hudEnglishPrompt) throw new Error('пропущен перевод');
      post = p;
      app = options.phoneApp;
      return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    } };
    const файл = await создатьФото({ автор, описание, сообщение, игрок }, () => {}, new AbortController().signal, () => api);
    проверить(`генерация · ${сообщение ? 'сообщение' : 'галерея'} · ${автор}`,
      файл.type === 'image/gif' && файл.size > 0 && post.imgDesc === описание && post.author === автор &&
      post.ak === (игрок ? 'user' : 'contact:глеб') && app === (сообщение ? 'list' : 'gallery'));
  }
}
{
  const ctl = new AbortController();
  let запрос, отменён;
  const api = { supportsHudEnglishPrompt: true, generatePostImage(p, status, key) { запрос = key; ctl.abort(); return ''; }, cancelImageGen(key) { отменён = key; } };
  const ошибка = await создатьФото({ автор: 'Вера', описание: 'Лес', игрок: true, сообщение: true }, () => {}, ctl.signal, () => api).catch(e => e);
  проверить('закрытие черновика отменяет его запрос', ошибка.name === 'AbortError' && запрос && запрос === отменён);
}
{
  const { собратьЛенту } = await м('render/msg-feed.js');
  const { зеркалоДвухТелефонов, адресФотоЗеркала } = await м('user-chat.js');
  const фото = 'Глеб -> Вера: [PHOTO: Парк] | 12:00 | Read';
  const лента = (owner, строки, переписка = ['Вера', 'Глеб']) => собратьЛенту(строки, { owner, переписка }).html;
  const ключ = html => html.match(/data-shot-key="([^"]+)"/)?.[1];
  const пара = лента('Вера', [фото, фото]);
  const к = ключ(пара);
  проверить('повтор фотографии — отдельное сообщение', !!к && new Set([...пара.matchAll(/data-shot-key="([^"]+)"/g)].map(m => m[1])).size === 2);
  {
    // Кнопки лежат на плитке соседом: плитка сама role="button", кнопка в кнопке не нажмётся с клавиатуры.
    const один = лента('Вера', ['Глеб -> Вера: [PHOTO: Парк] Смотри | 12:00 | Read']);
    const плитка = /<div class="hud-msg-shot"><div class="hud-msg-photo[^]*?<\/div>\s*<div class="hud-message-photo-action"[^]*?<\/div>\s*<small[^>]*><\/small><\/div><\/div>/.exec(один)?.[0] || '';
    проверить('кнопки снимка — на плитке, подпись сообщения снаружи', !!плитка && !плитка.replace(/data-shot-cap="[^"]*"/, '').includes('Смотри') && один.includes('Смотри'), один);
    проверить('кнопки снимка: «⋯», «Сгенерировать», «Детали кадра» — по одной', ['shot-menu', 'generate-sent-photo', 'shot-options'].every(к => один.split(`data-uc="${к}"`).length === 2));
    const { buildBubbleInner } = await м('render/msg-parts.js');
    проверить('без кнопок обёртки нет', !/hud-msg-shot/.test(buildBubbleInner('[PHOTO: Парк]', { владелец: 'Вера' })));
  }
  проверить('у снимка отправитель, а не владелец телефона', пара.includes('data-shot-author="Глеб"'));
  проверить('лента без переписки — без кнопки генерации', !ключ(собратьЛенту([фото], { owner: 'Вера' }).html));
  проверить('присланный файл не заменяем', !ключ(лента('Вера', [фото.replace('Парк','Парк (file: hud-photo-test.jpg)')])));
  контекст.chatMetadata.tavernosMessagePhotos = { [к]: 'hud-photo-anim.gif' };
  const гиф = лента('Вера', [фото]);
  проверить('GIF-снимок виден, кнопка зовёт «заново», а не к первой генерации', гиф.includes('/user/files/hud-photo-anim.gif') && гиф.includes('Сгенерировать заново'));
  контекст.chatMetadata.tavernosMessagePhotos = { [к]: 'hud-photo-test.jpg' };
  const данные = зеркалоДвухТелефонов({
    chatsMap: { Вера: { messages: [фото] }, Дача: { participants: 'Вера, Глеб, Лида', messages: ['Лида -> Дача: [PHOTO: Кот] | 12:03 | Read'] } },
    phone2: { chatsMap: { Друзья: { participants: 'Вера, Глеб, Лида', messages: ['Лида -> Друзья: [PHOTO: Кот] | 12:05 | Sent'] } } },
  }, { игрок: 'Вера', персонаж: 'Глеб' });
  const показать = (owner, чаты, переписка) => {
    const строки = чаты[переписка].messages;
    return собратьЛенту(строки, { owner, переписка, зеркало: адресФотоЗеркала(строки) }).html;
  };
  for (const [а, б] of [['Вера','Глеб'], ['Дача','Друзья']]) {
    const общий = ключ(показать('Глеб', данные.chatsMap, а));
    контекст.chatMetadata.tavernosMessagePhotos[общий] = 'hud-photo-mirror.jpg';
    проверить('общий файл на обоих телефонах — ' + а + ' / ' + б, !!общий && показать('Вера', данные.phone2.chatsMap, б).includes('/user/files/hud-photo-mirror.jpg'));
    delete контекст.chatMetadata.tavernosMessagePhotos[общий];
  }
  проверить('другая беседа не наследует снимок', !лента('Вера', [фото], ['group','Вера','Работа']).includes('hud-photo-test.jpg'));
  delete контекст.chatMetadata.tavernosMessagePhotos;
}
// --- Генерация в форме: перерисовка, смена чата, старые браузеры, патч ----------
{
  const PG = await м('phone-image-gen.js');
  const параметры = { автор: 'Вера', описание: 'Лес', игрок: true, сообщение: true };
  const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
  const такт = () => new Promise(r => setTimeout(r, 5));
  const наблюдатели = [];
  const былНаблюдатель = globalThis.MutationObserver;
  globalThis.MutationObserver = class { constructor(f) { this.f = f; } observe() { наблюдатели.push(this); } disconnect() { const i = наблюдатели.indexOf(this); if (i >= 0) наблюдатели.splice(i, 1); } };
  const перерисовка = () => [...наблюдатели].forEach(н => н.f([]));
  const форма = (ключ) => {
    const кнопка = { disabled: false }, статус = { textContent: '' };
    return { isConnected: true, dataset: { shotKey: ключ }, кнопка, статус, matches: s => s === '.hud-message-photo-action',
      querySelector: s => (s === '[data-phone-generate]' ? кнопка : s === '[data-phone-gen-status]' ? статус : null), closest: () => null };
  };
  // Phone-ST сам отклоняет запрос, когда его отменили (cancelImageGen).
  const подставной = () => {
    const api = { вызовов: 0, отменён: '', supportsHudEnglishPrompt: true,
      generatePostImage() { api.вызовов++; return new Promise((ок, сбой) => { api.отпустить = ок; api.сбой = сбой; }); },
      cancelImageGen(k) { api.отменён = k; api.сбой?.(new Error('cancelled')); } };
    return api;
  };
  const искать = document.querySelector;
  try {
    const api = подставной();
    const старая = форма('aa1-bb2-0'), новая = форма('aa1-bb2-0'), третья = форма('aa1-bb2-0');
    document.querySelector = s => (s === '.hud-message-photo-action[data-shot-key="aa1-bb2-0"]' ? новая : null);
    let принято = null;
    const идёт = PG.создатьФотоВФорме(старая, параметры, async (ф, где) => { принято = { ф, где }; }, () => api);
    await такт();
    старая.isConnected = false;
    перерисовка();
    проверить('перерисовка: новая форма заблокирована и видит ход', новая.кнопка.disabled && новая.статус.textContent.length > 0);
    проверить('перерисовка: форма с тем же ключом знает, что фото идёт', PG.фотоИдёт(третья));
    await PG.создатьФотоВФорме(третья, параметры, () => {}, () => api);
    проверить('перерисовка: второй платный запрос не уходит', api.вызовов === 1);
    api.отпустить(GIF);
    await идёт;
    проверить('перерисовка не отменяет генерацию, снимок доходит до новой формы', принято?.ф?.size > 0 && принято.где === новая && !api.отменён);
    // Стрелки «только картинка»: прежний промпт без текстовой модели и окна проверки.
    {
      const чат = контекст.chatMetadata, было = чат.tavernosPhotoPrompts, адрес = '.hud-message-photo-action[data-shot-key="ee1-ff2-0"]';
      const снять = async (повтор, запись) => {
        чат.tavernosPhotoPrompts = запись ? { [адрес]: запись } : {};
        const ф = форма('ee1-ff2-0'); ф.parentElement = { querySelector: () => ({ dataset: { mediaDesc: 'Лес' } }) };
        let ушло = null;
        await PG.создатьФотоВФорме(ф, { ...параметры, повтор }, async () => {}, () => ({ hudEngine: true, supportsHudEnglishPrompt: true, generatePostImage(п, с, к, о) { ушло = о; о.hudPromptSent?.({ промпт: 'new forest', люди: false }); return GIF; } }));
        return ушло;
      };
      const з = { промпт: 'a forest', люди: false, автор: null, кто: null };
      проверить('стрелки: рисуем по прежнему промпту', (await снять(true, { ...з, описание: 'Лес' }))?.hudPrompt?.промпт === 'a forest');
      проверить('стрелки: запись старой версии без описания тоже годится', (await снять(true, з))?.hudPrompt?.промпт === 'a forest');
      проверить('стрелки: описание поправили — промпт пишется заново', !(await снять(true, { ...з, описание: 'Поле' }))?.hudPrompt);
      проверить('обычная генерация прежний промпт не берёт', !(await снять(false, { ...з, описание: 'Лес' }))?.hudPrompt);
      проверить('промпт запоминается вместе с описанием', чат.tavernosPhotoPrompts[адрес]?.промпт === 'new forest' && чат.tavernosPhotoPrompts[адрес].описание === 'Лес', чат.tavernosPhotoPrompts);
      if (было) чат.tavernosPhotoPrompts = было; else delete чат.tavernosPhotoPrompts;
    }
    проверить('после снимка новая форма снова доступна', !новая.кнопка.disabled && новая.статус.textContent === '' && !PG.фотоИдёт(новая));

    const api2 = подставной();
    let принято2 = false;
    const идёт2 = PG.создатьФотоВФорме(форма('cc1-dd2-0'), параметры, async () => { принято2 = true; }, () => api2);
    await такт();
    const было = контекст.chatMetadata;
    контекст.chatMetadata = {};
    перерисовка();
    await идёт2;
    контекст.chatMetadata = было;
    проверить('смена чата отменяет генерацию', api2.отменён.startsWith('hud-photo-') && !принято2);

    const api3 = подставной();
    const ф3 = форма('ee1-ff2-0');
    const идёт3 = PG.создатьФотоВФорме(ф3, параметры, async () => {}, () => api3);
    await такт();
    ф3.__отменитьФото();
    await идёт3;
    проверить('явная отмена формы отменяет генерацию', !!api3.отменён && !ф3.__отменитьФото);

    // «Стоп» на плитке. Форма здесь умеет принимать кнопку, как настоящая.
    const сКнопкой = (ключ) => {
      const ф = форма(ключ), прежний = ф.querySelector;
      ф.стоп = null;
      ф.кнопка.after = () => {};
      ф.append = к => { ф.стоп = к; к.remove = () => { ф.стоп = null; }; };
      ф.querySelector = s => (s === '[data-phone-stop]' ? ф.стоп : прежний(s));
      return ф;
    };
    const создать = document.createElement, часы = Date.now;
    document.createElement = () => ({ className: '', setAttribute() {}, append() {}, focus() {}, remove() {} });
    let сейчас = 1000, ход = null;
    Date.now = () => сейчас;
    const снять = PG.следитьЗаФото((_, х) => { ход = х; });
    try {
      // Генератор завис и отмену не слышит.
      let поздний, звалиОтмену = 0;
      const глухой = { supportsHudEnglishPrompt: true, generatePostImage: (п, с) => { глухой.статус = с; return new Promise(ок => { поздний = ок; }); }, cancelImageGen() { звалиОтмену++; } };
      const ф4 = сКнопкой('gg1-hh2-0');
      let принято4 = 0;
      const идёт4 = PG.создатьФотоВФорме(ф4, параметры, async () => { принято4++; }, () => глухой);
      await такт();
      проверить('стоп: кнопка встала на плитку', !!ф4.стоп && ф4.стоп.className === 'hud-shot-stop' && typeof ход.стоп === 'function');
      ход.стоп();
      await такт();
      проверить('стоп: двойной щелчок по «Сгенерировать» не останавливает', PG.фотоИдёт(ф4) && !звалиОтмену);
      сейчас += 600;
      ход.стоп();
      await идёт4;
      проверить('стоп: ответ сразу, хотя генератор молчит', звалиОтмену === 1 && !PG.фотоИдёт(ф4) && !ф4.кнопка.disabled && !ф4.стоп);
      проверить('стоп: не ошибка', ф4.статус.textContent === '' && ход.остановлен === true && !ход.идёт && !ход.стоп);
      глухой.статус('Рисую фото…'); поздний(GIF);
      await такт();
      проверить('стоп: опоздавшая картинка не вставляется и строку не портит', принято4 === 0 && ф4.статус.textContent === '');

      // После «Стоп» тот же снимок запускается снова; перерисованная форма тоже со «Стоп».
      const api5 = подставной(), ф5 = сКнопкой('gg1-hh2-0');
      document.querySelector = s => (s.includes('gg1-hh2-0') ? ф5 : null);
      let стопПриСохранении = 'не звали';
      const идёт5 = PG.создатьФотоВФорме(ф4, параметры, async () => { стопПриСохранении = [ф5.стоп, ход.стоп]; }, () => api5);
      await такт();
      ф4.isConnected = false;
      перерисовка();
      проверить('стоп: перерисованная плитка тоже с кнопкой', api5.вызовов === 1 && !!ф5.стоп);
      api5.отпустить(GIF);
      await идёт5;
      проверить('стоп: готовую картинку сохраняем уже без кнопки', Array.isArray(стопПриСохранении) && !стопПриСохранении[0] && !стопПриСохранении[1] && !ф5.стоп);

      // Плитку убрали с экрана (старая карточка выгружена), а потом вернули: занятой она остаться не должна.
      document.querySelector = () => null;
      const api8 = подставной(), ф8 = сКнопкой('mm1-nn2-0');
      let занята8 = null;
      ф8.classList = { toggle: (_, да) => { занята8 = да; } };
      const идёт8 = PG.создатьФотоВФорме(ф8, параметры, async () => {}, () => api8);
      await такт();
      ф8.isConnected = false;
      перерисовка();
      api8.отпустить(GIF);
      await идёт8;
      проверить('стоп: плитка, снятая с экрана, освобождается', занята8 === false && !ф8.стоп && !ф8.кнопка.disabled && ф8.статус.textContent === '');

      // Тот же снимок повторён в следующем ходе: «Стоп» на обеих плитках, конец — тоже на обеих.
      const api9 = подставной(), ф9 = сКнопкой('oo1-pp2-0'), копия9 = сКнопкой('oo1-pp2-0');
      const всеБыло = document.querySelectorAll, наСтранице = [ф9];
      document.querySelectorAll = s => (s.includes('oo1-pp2-0') ? наСтранице : всеБыло.call(document, s));
      const идёт9 = PG.создатьФотоВФорме(ф9, параметры, async () => {}, () => api9);
      await такт();
      наСтранице.push(копия9);
      перерисовка();
      await new Promise(ок => setTimeout(ок, 350));
      проверить('стоп: снимок повторён в новом ходе — «Стоп» и там', !!ф9.стоп && !!копия9.стоп && копия9.кнопка.disabled);
      сейчас += 600;
      ход.стоп();
      await идёт9;
      проверить('стоп: после остановки свободны обе плитки', !ф9.стоп && !копия9.стоп && !ф9.кнопка.disabled && !копия9.кнопка.disabled);
      document.querySelectorAll = всеБыло;

      // Настоящий сбой по-прежнему виден.
      const api6 = подставной(), ф6 = сКнопкой('ii1-jj2-0');
      const идёт6 = PG.создатьФотоВФорме(ф6, параметры, async () => {}, () => api6);
      await такт();
      api6.сбой(new Error('нет денег'));
      await идёт6;
      проверить('стоп: сбой генератора остаётся ошибкой', ф6.статус.textContent === 'нет денег' && !ход.остановлен && !ф6.стоп);
      const ф7 = сКнопкой('kk1-ll2-0');
      const идёт7 = PG.создатьФотоВФорме(ф7, параметры, async () => {}, () => api6);
      await такт();
      api6.сбой(Object.assign(new DOMException('Генерация отменена', 'AbortError'), { отменил: true }));
      await идёт7;
      проверить('«Отмена» в окне проверки — тоже не ошибка', ф7.статус.textContent === '' && ход.остановлен === true);
    } finally { снять(); document.createElement = создать; Date.now = часы; }
  } finally {
    document.querySelector = искать;
    globalThis.MutationObserver = былНаблюдатель;
  }

  const пункт = { dataset: { pglK: 'k1' }, matches: s => s === '.hud-pgl-item', closest: () => ({ dataset: { wallK: 'w1' } }) };
  проверить('адрес пункта галереи', PG.адресФормы(пункт) === '.hud-phone-emulator[data-wall-k="w1"] .hud-pgl-item[data-pgl-k="k1"]');
  проверить('чужие знаки в ключе — без адреса', PG.адресФормы({ ...пункт, dataset: { pglK: 'a"]' } }) === '');

  const any = AbortSignal.any;
  try {
    AbortSignal.any = undefined;
    const а = new AbortController(), б = new AbortController();
    const с = PG.любойСигнал([а.signal, б.signal]);
    б.abort('стоп');
    проверить('без AbortSignal.any сигналы связаны вручную', AbortSignal.any === undefined && с.aborted && с.reason === 'стоп');
    const у = new AbortController();
    у.abort();
    проверить('без AbortSignal.any: уже отменённый сигнал', PG.любойСигнал([у.signal, а.signal]).aborted);
  } finally { AbortSignal.any = any; }

  проверить('кириллица стиля пользователя в промпте допустима', !PG.новаяКириллица('cat at window\n[STYLE: акварель]', '[STYLE: акварель]\n\ncat'));
  проверить('новая кириллица в промпте — нет', PG.новаяКириллица('кот at window', 'cat at window'));

  let окон = 0;
  const создать = document.createElement;
  try {
    document.createElement = t => { if (t === 'dialog') окон++; return создать(t); };
    const ошибка = await PG.создатьФото({ ...параметры, просмотр: true }, () => {}, new AbortController().signal, () => ({ generatePostImage: () => { throw new Error('ушёл'); } })).catch(e => e);
    проверить('без патча: отказ до окна проверки и до запроса', ошибка instanceof Error && ошибка.message.includes('патч') && !окон);
  } finally { document.createElement = создать; }

  let тело = null;
  const путь = await PG.сохранитьФотоФайлом('data:image/webp;base64,UklGRg==', async (url, o) => { тело = JSON.parse(o.body); return { ok: url === '/api/files/upload', status: 200 }; });
  проверить('снимок галереи — файлом в user/files', /^\/user\/files\/hud-photo-[a-z0-9]+-[a-z0-9]+\.webp$/.test(путь) && путь.endsWith('/' + тело.name) && тело.data === 'UklGRg==');
  const PS = await м('render/phone-settings.js');
  const css = PS.правилоОбоев('abc', { gl: { k1: путь, k2: '/user/files/hud-photo-a.webp");}*{x:url("', k3: 'data:image/jpeg;base64,AAAA' } });
  проверить('галерея: файл и старый base64 показываются, чужой путь — нет', css.includes(`url("${путь}")`) && css.includes('data:image/jpeg;base64,AAAA') && !css.replaceAll(путь, '').includes('k2'));
}
// --- Ness Fork 2.60.0-ness.42: без getRpMessageTimes, с платежами и кредитами ---
{
  const BF = await м('render/bank-feed.js');
  const мета = контекст.chatMetadata;
  const ness = { ...фейк, getRpMessageTimes: undefined, getThreadList: () => [
    { key: 'лиза', name: 'Лиза', isGroup: false, members: [], unread: 0, messages: [
      { dir: 'in', from: 'Лиза', text: 'Вчерашнее', idx: 1, time: new Date(2030, 1, 28, 22, 10) },
      { dir: 'in', from: 'Лиза', text: 'Сегодня', idx: 3, time: T(20, 55) },
    ] },
    { key: 'group:кафе', name: 'Кафе', isGroup: true, members: ['Лиза', 'Глеб'], unread: 0, messages: [
      { dir: 'system', groupEvent: { id: 'e1' }, text: 'Лиза добавила Глеба', idx: 1, eventId: 'e1' },
      { dir: 'in', from: 'Лиза', text: 'Всем привет', idx: 3, time: T(20, 50) },
    ] },
  ] };
  контекст.chatMetadata = { glassphone: { lastRead: {}, bank: { balance: 5000, currency: 'RUB',
    recurring: [{ id: 'r1', name: 'Интернет', amount: 600, repeat: 'monthly', day: 12, category: 'связь' }, { id: 'r2', name: 'Билеты', amount: 3000, repeat: 'once', date: '2030-03-20' }],
    loans: [{ id: 'l1', name: 'Кредит на ноутбук', monthly: 4200, remaining: 30000, rate: 0.18, day: 25, paidOff: false }, { id: 'l2', name: 'Старый', monthly: 1000, remaining: 0, paidOff: true, day: 3 }],
    transactions: [
      { id: 't2', amount: -450, label: 'Кофейня', category: 'еда', time: T(21, 5).getTime() },
      { id: 't1', amount: 2000, label: 'Перевод от мамы', category: 'доход', time: T(19, 10).getTime() },
    ] } } };
  L.задатьМодульPhoneST(ness);
  settings.phoneOwner = 'user';
  const чаты = L.перепискиPhoneST();
  проверить('Ness Fork: сообщение прошлого дня подписано датой, а не одними часами', JSON.stringify(чаты['Лиза'].messages).includes('28.02, 22:10'), JSON.stringify(чаты['Лиза'].messages));
  проверить('Ness Fork: событие группы — не сообщение', чаты['Кафе'].messages.length === 1 && !JSON.stringify(чаты['Кафе']).includes('добавила'), JSON.stringify(чаты['Кафе']));
  const кош = L.кошелёкPhoneST();
  проверить('платежи и кредит Phone-ST — счета плана банка (разовый и закрытый — нет)', JSON.stringify(кош.bills) === JSON.stringify([{ title: 'Интернет', amount: '-600', days: '12', kind: '' }, { title: 'Кредит на ноутбук', amount: '-4200', days: '25', kind: 'loan' }]), JSON.stringify(кош.bills));
  проверить('счета Phone-ST не уходят в JSON для модели (снимок их снимает вместе с wl)', !Object.keys(кош).includes('income'));
  const ходы = BF.ходыКошелька(3, 'Вера', кош, 'Пт, 01.03.2030', чат);
  const перевод = ходы.find(х => (х.wl.trx || []).some(о => о.ti === 'Перевод от мамы'));
  проверить('операции Phone-ST разложены по своим ходам, план — в последнем', ходы.length >= 2 && перевод && перевод !== ходы[ходы.length - 1] && ходы[ходы.length - 1].wl.trx.every(о => о.ti !== 'Перевод от мамы') && ходы[ходы.length - 1].wl.bil.length === 2, JSON.stringify(ходы));
  const LG = await м('render/wallet-plan-logic.js');
  const ходы15 = BF.ходыКошелька(3, 'Вера', кош, 'Пт, 15.03.2030', чат);
  const св = LG.сверка(ходы15);
  const инет = св.выплаты.find(в => в.пункт.ti === 'Интернет');
  проверить('счёт Phone-ST за 12-е не оплачен к 15-му — просрочен, как в напоминаниях телефона', инет && инет.статус === 'late' && св.выплаты.every(в => new Date(в.t).getUTCMonth() === 2), JSON.stringify(св.выплаты.map(в => [в.пункт.ti, new Date(в.t).toISOString().slice(0, 10), в.статус])));
  const PL = await м('phone-st-link.js');
  проверить('патч +hud.english.1 узнаём как устаревший', typeof PL.патчPhoneSTУстарел === 'function' && !PL.патчPhoneSTУстарел({ supportsHudEnglishPrompt: true }));
  контекст.chatMetadata = мета;
}
L.задатьМодульPhoneST(null);
settings.phoneOwner = 'char';
console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
