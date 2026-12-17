// hud-manager/tests/phone-st-engine.mjs
//
// HUD — экран движка Ness Fork (phone-st-link.js ↔ window.glassPhoneEngine из
// engine-api.js форка) на подставном движке: когда HUD подключается экраном и
// когда отключается, события форка (перерисовка, «печатает…», уведомления,
// открытие телефона), отправка SMS через форк, прочитанное и последний HUD,
// который показывает SMS, написанные после него.
// Без модели: node tests/phone-st-engine.mjs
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
const контекст = { chat: чат, chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'phone-st-engine' };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const L = await м('phone-st-link.js');
const MS = await м('render/messenger.js');
Object.assign(settings, { enablePhone: true, phoneWhenCharAway: 'char', phoneOwner: 'char', phoneSTLink: true });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };
const пауза = (мс) => new Promise(r => setTimeout(r, мс));

// Чат: HUD на 1-м и 3-м сообщениях, после 3-го — SMS игрока и ответ без HUD.
const ход = (ч) => ({ is_user: false, send_date: T(ч, 0).getTime(), mes: 'Текст.\n[HUD]\n{"sc":{"T":"' + ч + ':00"}}\n[/HUD]' });
чат.push({ is_user: true, mes: 'привет' }, ход(19), { is_user: true, mes: 'дальше' }, ход(21), { is_user: true, mes: '<!--tel:out:{}-->[СМС → Павел] Ты дома?' });
контекст.chatMetadata = { glassphone: { lastRead: {} } };
L.задатьМодульPhoneST({
  EXT_NAME: 'glassphone',
  getThreadList: () => [{ key: 'павел', name: 'Павел', isGroup: false, members: [], unread: 0, messages: [
    { dir: 'in', from: 'Павел', text: 'В кафе', idx: 3, time: T(20, 55) },
    { dir: 'out', text: 'Ты дома?', idx: 4, time: T(21, 10) },
  ] }],
});

// --- Без движка (обычный Phone-ST или Ness Fork без engine-api.js) -----------------
delete globalThis.glassPhoneEngine;
проверить('без движка: его нет, писать через форк нельзя', L.движокPhoneST() === null && !L.пишемЧерезPhoneST());
проверить('без движка: переключателя «только в HUD» нет', L.экранВHUDНастройка() === null);
L.сверитьЭкранPhoneST();
проверить('без движка: экран не подключается, ничего не падает', !L.экранPhoneSTвHUD());
globalThis.glassPhoneEngine = { apiVersion: 1, on() {} };
проверить('неполный движок (нет sendSms) не считается движком', L.движокPhoneST() === null);

// --- Подставной движок ---------------------------------------------------------------
const журнал = [];
const слушатели = new Map();
let экран = null, внешний = false; // как у нового форка: своя галка ещё выключена
const движок = {
  apiVersion: 1,
  attachScreen: (и) => { экран = и; журнал.push(['attach', и.id]); return и; },
  detachScreen: (id) => { журнал.push(['detach', id]); if (экран && экран.id === id) экран = null; },
  externalScreen: () => внешний,
  setExternalScreen: (да) => { внешний = да; журнал.push(['external', да]); },
  externalScreenActive: () => !!экран && внешний,
  sendSms: async (ключ, текст, оп) => { журнал.push(['send', ключ, текст, оп.voice]); return ключ === 'занят' ? { ok: false, reason: 'busy' } : { ok: true }; },
  markRead: (ключ) => журнал.push(['read', ключ]),
  runNotice: (id) => журнал.push(['notice', id]),
  openOwnScreen: (ключ) => журнал.push(['own', ключ]),
  // Окно приложений (папка Phone-ST)
  apps: () => [
    { id: 'list', name: 'Сообщения', color: '#2bb24c', iconClass: 'fa-solid fa-comment' },
    { id: 'ig', name: 'Instagram', color: '#e1306c', iconClass: 'fa-brands fa-instagram' },
    { id: 'tinder', name: 'Tinder <b>', color: 'red;background:url(x)', iconClass: 'fa-solid fa-fire" onclick="x' },
    { id: 'notes', name: 'Заметки', color: '#ffcc00', iconClass: 'fa-solid fa-note-sticky' },
    { id: 'bank', name: 'Банк', color: '#333', iconClass: 'fa-solid fa-wallet' },
    { id: 'settings', name: 'Настройки', color: '#777', iconClass: 'fa-solid fa-gear' },
    { id: 'appstore', name: 'App Store', color: '#1e90ff', iconClass: 'fa-solid fa-store' },
  ],
  mountScreen: () => true,
  unmountScreen: () => true,
  mounted: () => false,
  mountedScreen: () => null,
  on: (тип, fn) => { if (!слушатели.has(тип)) слушатели.set(тип, new Set()); слушатели.get(тип).add(fn); return () => слушатели.get(тип).delete(fn); },
};
const пуск = (тип, детали = {}) => { for (const fn of [...(слушатели.get(тип) || [])]) fn({ type: тип, ...детали }); };
globalThis.glassPhoneEngine = движок;

const связь = { перерисовок: 0, строк: 0, открыть: () => false, тосты: [], открытия: [], домой: 0 };
L.подключитьЭкранPhoneST({
  перерисовать: () => { связь.перерисовок++; },
  тост: (вид, заголовок, текст) => {
    const т = { вид, заголовок, текст, классы: [], клик: null, убран: false,
      classList: { add: (к) => т.классы.push(к) }, addEventListener: (тип, fn) => { if (тип === 'click') т.клик = fn; }, remove: () => { т.убран = true; } };
    связь.тосты.push(т); return т;
  },
  открыть: (ключ, приложение) => { связь.открытия.push([ключ, приложение]); return связь.открыть(ключ); },
  строки: () => { связь.строк++; },
  последнийСHud: () => 3,
  вПапке: (приложение) => ['ig', 'tinder'].includes(приложение),
  домой: () => { связь.домой++; },
});
проверить('телефон в HUD только персонажа — HUD экраном не подключается', !журнал.some(з => з[0] === 'attach') && !L.пишемЧерезPhoneST());
проверить('телефон в HUD только персонажа — галку форка HUD не трогает', !журнал.some(з => з[0] === 'external') && !внешний && !settings.phoneSTScreenAuto);
settings.phoneOwner = 'user';
L.сверитьЭкранPhoneST();
проверить('телефон юзера в HUD — подключается экраном tavernos-hud', журнал.filter(з => з[0] === 'attach').length === 1 && экран && экран.id === 'tavernos-hud', JSON.stringify(журнал));
L.сверитьЭкранPhoneST();
проверить('повторная сверка не подключает второй раз', журнал.filter(з => з[0] === 'attach').length === 1);
проверить('HUD нашёл форк впервые — сам включил «только в HUD» и запомнил', внешний === true && журнал.filter(з => з[0] === 'external' && з[1] === true).length === 1 && settings.phoneSTScreenAuto === true, JSON.stringify(журнал));
проверить('экран в HUD и запись через форк', L.экранPhoneSTвHUD() && L.пишемЧерезPhoneST());
проверить('переключатель показывает настройку форка', L.экранВHUDНастройка() === true);

// События форка
связь.перерисовок = 0;
пуск('changed', { kinds: ['message'] }); пуск('changed', { kinds: ['sms'] });
await пауза(260);
проверить('пачка «changed» — одна перерисовка карточек', связь.перерисовок === 1, связь.перерисовок);
пуск('typing', { key: 'павел' });
проверить('«печатает…»: ключ переписки и обновление строк', L.печатаетPhoneST() === 'павел' && связь.строк === 1);
пуск('typing', { key: null });
проверить('перестал печатать', L.печатаетPhoneST() === null && связь.строк === 2);

пуск('notify', { id: 'n1', text: 'Павел: Ты где?', threadKey: 'павел', action: false });
const т1 = связь.тосты.at(-1);
проверить('уведомление переписки — тост HUD «Павел» / текст, нажимается', т1 && т1.заголовок === 'Павел' && т1.текст === 'Ты где?' && т1.классы.includes('is-action') && typeof т1.клик === 'function', JSON.stringify(т1));
связь.открыть = () => false;
т1.клик();
проверить('нажатие: HUD не смог открыть — открывает свой экран форка на той переписке', журнал.at(-1)[0] === 'own' && журнал.at(-1)[1] === 'павел' && т1.убран, JSON.stringify(журнал.at(-1)));
пуск('notify', { id: 'n2', text: 'Входящий звонок · Мама', action: true });
const т2 = связь.тосты.at(-1);
т2.клик();
проверить('уведомление с действием (звонок) — нажатие выполняет действие форка', т2.заголовок === 'Телефон' && журнал.at(-1)[0] === 'notice' && журнал.at(-1)[1] === 'n2', JSON.stringify(журнал.at(-1)));
пуск('notify', { id: 'n3', text: 'Банк: 2 операции' });
проверить('простое уведомление — тост без нажатия', связь.тосты.at(-1).клик === null && !связь.тосты.at(-1).классы.includes('is-action'));
пуск('notify', { id: 'n4', text: '   ' });
проверить('пустое уведомление не показывается', связь.тосты.length === 3);

const доОткрытий = журнал.length;
связь.открыть = (ключ) => ключ !== 'чужое';
пуск('open', { threadKey: null });
проверить('«Телефон» из меню: открыл HUD — свой экран форка не нужен', журнал.length === доОткрытий);
пуск('open', { threadKey: 'call:7' });
проверить('звонок открывает экран форка (звонков в HUD нет)', журнал.at(-1)[0] === 'own' && журнал.at(-1)[1] === 'call:7');
пуск('open', { threadKey: 'чужое' });
проверить('HUD не нашёл, что открыть, — экран форка', журнал.at(-1)[0] === 'own' && журнал.at(-1)[1] === 'чужое');

// Папка Phone-ST: телефон открыли из приложения форка
const доПапки = журнал.length;
пуск('open', { threadKey: null, screen: 'igdms', app: 'ig' });
проверить('открыли из Instagram — HUD открывает его окно в папке', связь.открытия.at(-1)[0] === null && связь.открытия.at(-1)[1] === 'ig' && журнал.length === доПапки, JSON.stringify(связь.открытия.at(-1)));
пуск('open', { threadKey: null, screen: 'notes', app: 'notes' });
проверить('приложение с парой в HUD (заметки) — свой экран форка, а не папка', журнал.at(-1)[0] === 'own' && журнал.at(-1)[1] === null && связь.открытия.at(-1)[1] === 'ig', JSON.stringify(журнал.at(-1)));
пуск('open', { threadKey: null, screen: 'list', app: 'list' });
проверить('со списка переписок — обычное открытие HUD без приложения', связь.открытия.at(-1)[0] === null && связь.открытия.at(-1)[1] === null);
пуск('home', { screen: 'home' });
проверить('форк в окне ушёл домой — HUD закрывает окно', связь.домой === 1);

const A = await м('phone-st-apps.js');
const список = A.приложенияPhoneST().map(а => а.id);
проверить('папка: только приложения без пары в HUD', список.join() === 'ig,tinder,appstore', список.join());
const папка = A.папкаPhoneST();
проверить('папка: плитка «Phone-ST» с окном', папка && папка.id === 'phonest' && папка.label === 'Phone-ST' && /hud-gp-window/.test(папка.body) && /data-gp-app="ig"/.test(папка.body));
проверить('папка: цвет и значок форка не ломают разметку', !/url\(x\)|onclick|<b>/.test(папка.body + папка.icon) && /Tinder &lt;b&gt;/.test(папка.body) && /--gp-c:#e1306c/.test(папка.body) && /class="fa-brands fa-instagram"/.test(папка.body), папка.body.slice(0, 400));
// Окно: App Store форка без наших двойников, цвета — с телефона HUD
const монтажи = [];
движок.mountScreen = (host, оп) => { монтажи.push(оп); return true; };
const классыВида = new Set();
const хост = { clientWidth: 0, clientHeight: 0, isConnected: true, getClientRects: () => [1], classList: { toggle() {} }, style: { setProperty() {} }, closest: () => вид };
const вид = { isConnected: true, hidden: false,
  classList: { toggle: (к, да) => (да ? классыВида.add(к) : классыВида.delete(к)), contains: (к) => классыВида.has(к) },
  querySelector: (с) => (с === '.hud-gp-host' ? хост : { hidden: false }) };
// В тестах нет getComputedStyle: краски не снимаются, а окно всё равно открывается
проверить('окно открывается и без красок', A.открытьПриложениеPhoneST(вид, 'tinder') === true && классыВида.has('is-gp-window'));
const оп = монтажи.at(-1) || {};
проверить('окно: экран приложения и список двойников для App Store', оп.screen === 'tinder' && Array.isArray(оп.hideApps) && оп.hideApps.includes('bank') && оп.hideApps.includes('settings') && !оп.hideApps.includes('appstore') && !оп.hideApps.includes('tinder'), JSON.stringify(оп));
проверить('окно: ключ palette передаётся (null — цвета форка)', 'palette' in оп && оп.palette === null);
A.закрытьПриложениеPhoneST();
проверить('закрытие окна возвращает сетку папки', !классыВида.has('is-gp-window'));
// Форк сам ушёл из окна (звонок, приложение-двойник своим экраном) — в папке снова сетка
движок.mounted = () => true;
A.открытьПриложениеPhoneST(вид, 'tinder');
A.сверитьОкноPhoneST();
проверить('окно на месте, пока форк в нём', классыВида.has('is-gp-window'));
движок.mounted = () => false;
A.сверитьОкноPhoneST();
проверить('форк сам покинул окно — папка снова сеткой, без пустого окна', !классыВида.has('is-gp-window'));
движок.mountScreen = () => true;

внешний = false;
проверить('«только в HUD» выключено — папки нет', A.папкаPhoneST() === null && A.приложенияPhoneST().length === 0);
внешний = true;

// Отправка и прочитанное
const итог = await L.отправитьВPhoneST('павел', 'Скоро буду', { голос: true });
const послед = журнал.at(-1);
проверить('SMS уходит через движок: ключ, текст, голосовое', итог.ok && послед[0] === 'send' && послед[1] === 'павел' && послед[2] === 'Скоро буду' && послед[3] === true, JSON.stringify(послед));
проверить('занятый телефон — ответ форка как есть', (await L.отправитьВPhoneST('занят', 'x')).reason === 'busy');
L.прочитаноВPhoneST('павел');
проверить('открытая в HUD переписка прочитана и в форке', журнал.at(-1)[0] === 'read' && журнал.at(-1)[1] === 'павел');
L.задатьЭкранВHUD(false);
проверить('переключатель HUD меняет настройку форка', журнал.some(з => з[0] === 'external' && з[1] === false) && L.экранВHUDНастройка() === false && !L.экранPhoneSTвHUD());
L.задатьЭкранВHUD(true);

// Последний HUD показывает SMS, написанные после него; прошлый — только до себя
const чатыЛизы = (до) => (L.сPhoneST({ chatsMap: {}, phone: {} }, до).chatsMap || {})['Павел'];
const последняя = чатыЛизы(3);
проверить('последний HUD (3): и SMS после него (ход 4)', последняя && последняя.messages.length === 2 && /Ты дома\?/.test(последняя.messages[1]), JSON.stringify(последняя));
проверить('у переписки ключ форка (gpKey) — по нему HUD пишет в неё', последняя && последняя.gpKey === 'павел');
const прошлая = чатыЛизы(1);
проверить('прошлый HUD (1): только своё время', !прошлая, JSON.stringify(прошлая));
const html = MS.buildMessengerHTML({ 'Павел': последняя }, 'cm-1', 'Вера', '', [], null, { номер: 3 });
проверить('мессенджер помечает переписку ключом форка', /data-gp-key="павел"/.test(html));
проверить('в переписке форка нет строки «ответ потом / ждёт с прошлых»', !/hud-uc-status is-later/.test(html));
проверить('никто не печатает — строка статуса пустая и спрятана', /<div class="hud-uc-status" hidden><\/div>/.test(html));
пуск('typing', { key: 'павел' });
const htmlПечатает = MS.buildMessengerHTML({ 'Павел': последняя }, 'cm-2', 'Вера', '', [], null, { номер: 3 });
проверить('форк печатает — «Павел печатает…» сразу в разметке (пересборка карточки не стирает)', /<div class="hud-uc-status"><span class="hud-ask-typing">.*Павел печатает…/.test(htmlПечатает));
пуск('typing', { key: 'другой' });
проверить('печатают в другой переписке — здесь строки нет', !/печатает…/.test(MS.buildMessengerHTML({ 'Павел': последняя }, 'cm-3', 'Вера', '', [], null, { номер: 3 })));
пуск('typing', { key: null });

// Отключение
const отписокДо = [...слушатели.values()].reduce((с, н) => с + н.size, 0);
settings.phoneSTLink = false;
L.сверитьЭкранPhoneST();
const отписокПосле = [...слушатели.values()].reduce((с, н) => с + н.size, 0);
проверить('связь выключена — HUD отключается и отписывается', журнал.at(-1)[0] === 'detach' && журнал.at(-1)[1] === 'tavernos-hud' && отписокДо > 0 && отписокПосле === 0 && !L.пишемЧерезPhoneST(), JSON.stringify([отписокДо, отписокПосле, журнал.at(-1)]));
проверить('после отключения отправка не идёт мимо', (await L.отправитьВPhoneST('павел', 'x')).reason === 'engine');
L.задатьЭкранВHUD(false);
settings.phoneSTLink = true;
L.сверитьЭкранPhoneST();
проверить('связь снова включена — подключается заново', журнал.at(-1)[0] === 'attach' && L.пишемЧерезPhoneST());
проверить('игрок выключил галку — при новом подключении HUD её не включает', внешний === false);
L.задатьЭкранВHUD(true);
// Телефон HUD выключен — экран остаётся у форка (иначе его кнопка пропала бы зря)
settings.enablePhone = false;
L.сверитьЭкранPhoneST();
проверить('телефон HUD выключен — HUD не экран форка', журнал.at(-1)[0] === 'detach' && !L.пишемЧерезPhoneST());
settings.enablePhone = true;
L.сверитьЭкранPhoneST();
проверить('телефон HUD снова включён — подключается', журнал.at(-1)[0] === 'attach' && L.пишемЧерезPhoneST());
delete globalThis.glassPhoneEngine;
L.сверитьЭкранPhoneST();
проверить('форк выгрузили — отключились', !L.пишемЧерезPhoneST() && !L.экранPhoneSTвHUD());

L.задатьМодульPhoneST(null);
console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
