// hud-manager/tests/phone-faces.mjs
//
// Лица в телефоне (render/phone-common.js → avaFace, avatars.js → фотоПоИмени):
// — у человека с карточкой в Таверне фото стоит во всех местах «Сообщений»:
//   список чатов, шапка, лента, уведомление, шторка, экран блокировки, виджет;
// — картинка, вписанная вручную, главнее карточки;
// — фото нет — буква;
// — общий чат, магазин и служба не получают чужое лицо по похожему имени;
// — водители и курьеры: фото только у полного тёзки, иначе буква.
// Имена выдуманы. Без модели: node tests/phone-faces.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.innerWidth = 1000; globalThis.innerHeight = 800;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, append() {}, remove() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {}, dispatchEvent() {} };
globalThis.addEventListener = () => {};
const ctx = { chatId: 'лица', name1: 'Вера Грей', name2: 'Марк Грей', characterId: 0, userAvatar: 'vera-persona.png', chat: [], chatMetadata: {}, saveMetadata() {}, saveMetadataDebounced() {},
  characters: [{ name: 'Марк Грей', avatar: 'mark.png' }, { name: 'Олег', avatar: 'oleg.png' }] };
globalThis.SillyTavern = { getContext: () => ctx };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

const { settings } = await м('settings.js');
settings.language = 'ru';
settings.avatarProfiles = {};
const A = await м('avatars.js');
const PC = await м('render/phone-common.js');
const PH = await м('render/phone.js');
const PA = await м('render/phone-apps.js');
const D = await м('render/delivery.js');
const свежо = () => { A.сменаПортретов(); A.invalidateAvatarCache(); };
свежо();

const чаты = {
  'Марк': { owner: 'Ада', messages: ['Марк -> Ада: Ты где? | 15:10 | Unread'] },
  'Глеб': { owner: 'Ада', messages: ['Глеб -> Ада: Перезвони. | 15:05 | Unread'] },
  'Марк и друзья': { owner: 'Ада', participants: 'Ада, Марк Грей, Глеб', messages: ['Глеб -> Марк и друзья: Кто за рулём? | 15:00 | Unread'] },
  'Марк Авто': { owner: 'Ада', messages: ['Марк Авто -> Ада: Машина готова. | 14:00 | Unread'] },
};
const контакты = [{ name: 'Марк' }, { name: 'Глеб' }, { name: 'Марк Авто' }];
settings.phoneNotifMax = 5;
settings.phoneWidgets = [{ k: 'message', s: 'w' }];
const тел = () => PH.buildPhoneTabsHTML(чаты, 'л', true, 'Ада', { owner: 'Ада', contacts: контакты }, '06.03.2031', '15:16', []);
// Все кружки одного класса: имя, буква, картинка.
const кружки = (html, класс) => [...html.matchAll(/<(span|i|b)[^>]*class="([^"]*)"([^>]*)>/g)]
  .filter(x => (' ' + x[2] + ' ').includes(' ' + класс + ' '))
  .map(x => ({ имя: (x[3].match(/data-ava-name="([^"]*)"/) || [])[1], фото: / has-img/.test(x[2]) ? (x[3].match(/url\('([^']+)'\)/) || [])[1] || '' : '', точно: /data-ava-exact/.test(x[3]) }));
const МЕСТА = [['список чатов', 'hud-phone-chat-ava'], ['шапка чата', 'hud-phone-head-ava'], ['лента', 'hud-msg-avatar'], ['уведомление', 'hud-phone-notif-ava'], ['шторка', 'hud-shade-ava'], ['экран блокировки', 'hud-phone-lock-face'], ['виджет', 'hud-pw-ava']];

// --- Фото из карточки Таверны -------------------------------------------------------
{
  const h = тел();
  for (const [где, класс] of МЕСТА) {
    const к = кружки(h, класс), марк = к.find(x => x.имя === 'Марк');
    проверить(`${где}: у Марка фото из карточки`, марк && /mark\.png/.test(марк.фото), JSON.stringify(к));
    if (класс === 'hud-phone-lock-face') проверить(`${где}: у Глеба карточки нет — кружка нет`, !к.some(x => x.имя === 'Глеб'), JSON.stringify(к));
    else проверить(`${где}: у Глеба карточки нет — буква`, к.some(x => x.имя === 'Глеб' && !x.фото), JSON.stringify(к));
    проверить(`${где}: общий чат и мастерская — без лица Марка`, !к.some(x => /друзья|Авто/.test(x.имя) && x.фото), JSON.stringify(к));
  }
  const к = PA.buildContactsApp(контакты, {});
  const адрес = (имя) => (кружки(к, 'hud-pc-ava').find(x => x.имя === имя) || {}).фото;
  проверить('«Контакты» и «Сообщения» показывают одно и то же фото', адрес('Марк') && адрес('Марк') === кружки(h, 'hud-phone-chat-ava').find(x => x.имя === 'Марк').фото);
  проверить('«Контакты»: мастерская тоже без чужого лица', !адрес('Марк Авто'));
  проверить('обновление на месте знает про общий чат', кружки(h, 'hud-phone-chat-ava').find(x => x.имя === 'Марк и друзья').точно);
}

// --- Картинка, вписанная вручную, главнее ---------------------------------------------
settings.avatarOverrides = [{ id: 'm', names: 'Марк, Марк Грей', img: '/ruka.png' }];
свежо();
{
  const h = тел();
  for (const [где, класс] of МЕСТА) проверить(`${где}: ручная картинка главнее карточки`, (кружки(h, класс).find(x => x.имя === 'Марк') || {}).фото === '/ruka.png', JSON.stringify(кружки(h, класс)));
  проверить('ручная картинка «Марк» не уходит к «Марк Авто» и общему чату', !кружки(h, 'hud-phone-chat-ava').some(x => /друзья|Авто/.test(x.имя) && x.фото));
}
settings.avatarOverrides = [{ id: 'g', names: 'Марк и друзья', img: '/gruppa.png' }, { id: 'a', names: 'Марк Авто', img: '/avto.png' }];
свежо();
{
  const к = кружки(тел(), 'hud-phone-chat-ava');
  проверить('общему чату и мастерской картинку можно вписать по их имени', к.find(x => x.имя === 'Марк и друзья').фото === '/gruppa.png' && к.find(x => x.имя === 'Марк Авто').фото === '/avto.png', JSON.stringify(к));
}
settings.avatarOverrides = [];
свежо();

// --- Общий чат или личный --------------------------------------------------------------
проверить('личная переписка с одной чужой строкой — не общий чат', !PC.чатОбщий({ messages: ['Марк -> Ада: Я', 'Глеб -> Ада: И я'] }, 'Марк', 'Ада'));
проверить('трое и своё название — общий чат', PC.чатОбщий({ messages: ['Марк -> Ада: Я', 'Глеб -> Ада: И я'] }, 'Поездка', 'Ада'));
проверить('в participants только двое — личный чат', !PC.чатОбщий({ participants: 'Ада, Марк', messages: ['Марк -> Ада: Я'] }, 'Марк', 'Ада'));
проверить('participants на троих — общий чат', PC.чатОбщий({ participants: ['Ада', 'Марк', 'Глеб'], messages: [] }, 'Марк', 'Ада'));
проверить('пустой чат не ломает проверку', PC.чатОбщий(null, '', '') === false);

// --- Имена людей и не людей --------------------------------------------------------------
for (const имя of ['Марк Авто', 'Аптека «Вера»', 'Вера, Глеб', 'Вера и Глеб', 'Семья Грей', 'Доставка Олег', 'Новости Марка — канал', 'Mark Taxi']) проверить(`не человек: «${имя}»`, A.неЧеловек(имя));
for (const имя of ['Марк Грей', 'И. Грей', 'Ада', 'Артём Волк', 'Бартоломей', 'Клубков Олег', 'Mark Barton', 'Андрей Ботов', '']) проверить(`человек: «${имя}»`, !A.неЧеловек(имя));

// --- Игрок --------------------------------------------------------------------------------
проверить('у игрока — фото его персоны', /vera-persona\.png/.test(A.фотоПоИмени('Вера')) && /vera-persona\.png/.test(PC.avaFace('Вера', 'x', '')));
проверить('пустое имя — без фото и без ошибки', A.фотоПоИмени('', true) === '' && PC.avaFace('', 'x', '').includes('>?<'));

// --- Группа Таверны: похожее имя у двух участников ------------------------------------------
{
  Object.assign(ctx, { groupId: '7', groups: [{ id: '7', members: ['mark.png', 'oleg.png'] }] });
  свежо();
  проверить('в группе Таверны лицо у каждого своё', /oleg\.png/.test(A.фотоПоИмени('Олег')) && /mark\.png/.test(A.фотоПоИмени('Марк')));
  delete ctx.groupId; delete ctx.groups;
  свежо();
}

// --- Водители и курьеры -----------------------------------------------------------------------
{
  const было = settings.phoneOwner;
  settings.phoneOwner = 'char';
  const hud = (or) => ({ is_user: false, name: 'Ада', mes: 'Ада ждёт.\n\n[HUD]\n```json\n' + JSON.stringify({ sc: { T: '20:00', Dt: 'Четверг, 17.12.2026', Wt: 'ясно' }, phn: { ow: 'Ада', or } }) + '\n```' });
  ctx.chatMetadata = {};
  ctx.chat = [hud([{ kd: 'taxi', sv: 'Яндекс Go', fr: 'Офис', to: 'Дом', tm: '19:58' }, { kd: 'food', sv: 'Самокат', fr: 'Лавка', to: 'Дом', ti: 'Суп', tm: '19:40' }])];
  const п = { mesId: 0, live: true, own: false, ownerName: 'Ада', userName: 'Вера Грей', people: [], sceneDate: '17.12.2026', sceneTime: '20:03', weather: 'ясно', balance: NaN, currency: '₽' };
  const экраны = () => {
    const h = D.приложениеДоставки('trips', 'phone-л', п);
    return h + D.заказыКарточки(п).orders.map(o => {
      const el = { dataset: {}, innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
      D.показатьЗаказ({ dataset: { dlvKey: h.match(/data-dlv-key="([^"]+)"/)[1], dlv: 'trips' }, querySelector: () => el }, o.id);
      return el.innerHTML;
    }).join('');
  };
  const кто = D.заказыКарточки(п).orders.map(o => o.who && o.who.n).filter(Boolean);
  const лица = (h) => кружки(h, 'ava').filter(x => кто.includes(x.имя));
  проверить('у водителя и курьера есть имя и кружок', кто.length === 2 && лица(экраны()).length > 0, JSON.stringify(кто));
  проверить('нет фото — буква имени', лица(экраны()).every(x => !x.фото) && экраны().includes(`data-i18n-skip>${кто[0][0]}<`), JSON.stringify(лица(экраны())));
  ctx.characters[0].name = кто[0] + ' Грей';
  свежо();
  проверить('персонаж с тем же именем и фамилией — другой человек, лица нет', лица(экраны()).every(x => !x.фото), JSON.stringify(лица(экраны())));
  settings.avatarOverrides = [{ id: 'в', names: кто[0], img: '/voditel.png' }];
  свежо();
  проверить('картинка, вписанная этому имени, у водителя есть', лица(экраны()).some(x => x.имя === кто[0] && x.фото === '/voditel.png'), JSON.stringify(лица(экраны())));
  settings.avatarOverrides = [];
  ctx.characters[0].name = кто[0];
  свежо();
  проверить('полный тёзка с карточкой — фото', лица(экраны()).some(x => x.имя === кто[0] && /mark\.png/.test(x.фото)), JSON.stringify(лица(экраны())));
  settings.phoneOwner = было;
}

// --- Окно «Кому написать» ------------------------------------------------------------------------
{
  const код = fs.readFileSync(ROOT + 'user-chat-ui.js', 'utf8');
  const окно = код.slice(код.indexOf('function открытьНовый'), код.indexOf('Кому написать</div>'));
  проверить('«Кому написать» рисует людей через кружокФото, как «Переслать»', /кружокФото\('span', 'hud-uc-who-ava'/.test(окно) && !/class="hud-uc-who-ava"/.test(код));
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
if (провалов) process.exitCode = 1;
setTimeout(() => process.exit(), 200);
