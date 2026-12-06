// hud-manager/tests/phone-own-write.mjs
//
// Телефон самого игрока: писать в нём можно и без «Переписки от лица игрока»
// (она — про телефон персонажа и перехваты); «Написать» у каждого контакта
// заводит пустой чат только на экране; «Другой ответ» под ответом, пришедшим
// запросом переписки. Имена и тексты выдуманы. node tests/phone-own-write.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
const чатТаверны = [];
globalThis.SillyTavern = { getContext: () => ({ chat: чатТаверны, chatMetadata: {}, name1: 'Вера', name2: 'Олег' }) };
globalThis.fetch = async () => ({ ok: true, json: async () => ({}) });
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
await import('file:///' + path.join(КОРЕНЬ, 'index.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ + '&t=' + Date.now());

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, String(подробно).slice(0, 400)); } else console.log('✓', что); };

const { settings } = await модуль('settings.js');
settings.language = 'ru';
const M = await модуль('render/messenger.js');
const A = await модуль('render/phone-apps.js');
const P = await модуль('render/phone.js');
const Ч = await модуль('phone-draft-chat.js');
const UI = await модуль('user-chat-ui.js');
const был = { userChat: settings.userChat, phoneOwner: settings.phoneOwner };

// --- Свой телефон без «Переписки от лица игрока» ---------------------------------
settings.userChat = false;
settings.phoneOwner = 'both';
const свой = M.buildMessengerHTML({ Лида: { owner: 'Вера', messages: ['Лида -> Вера: ты где? | 9:00 | Unread'] } }, 'phone2-t', 'Вера', '');
проверить('настройка выключена: в своём телефоне поле ввода есть', свой.includes('hud-uc-input') && свой.includes('data-uc-own="1"'));
const персонажа = M.buildMessengerHTML({ Вера: { owner: 'Олег', messages: ['Вера -> Олег: привет | 9:00 | Read'] } }, 'phone-t', 'Олег', '');
проверить('настройка выключена: в телефоне персонажа чат с игроком только читать', !персонажа.includes('hud-uc-input') && !персонажа.includes('data-user-chat'));
settings.userChat = true;
const персонажаВкл = M.buildMessengerHTML({ Вера: { owner: 'Олег', messages: ['Вера -> Олег: привет | 9:00 | Read'] } }, 'phone-t', 'Олег', '');
проверить('настройка включена: в телефоне персонажа поле есть, отметки «свой» нет', персонажаВкл.includes('hud-uc-input') && !персонажаВкл.includes('data-uc-own'));
settings.userChat = false;
// «Чей телефон» — персонажа, а HUD назвал владельцем игрока: свой только по настройке,
// иначе поле было бы, а заметка модели и стили — нет.
settings.phoneOwner = 'char';
const подмена = M.buildMessengerHTML({ Лида: { owner: 'Вера', messages: ['Лида -> Вера: ты где? | 9:00 | Unread'] } }, 'phone-t', 'Вера', '');
проверить('настройка выключена, телефон персонажа с владельцем-игроком: писать нельзя', !подмена.includes('hud-uc-input') && !подмена.includes('data-uc-own'));
settings.phoneOwner = 'both';

// --- «Написать» у каждого контакта ------------------------------------------------
const контакты = [{ name: 'Лида', note: 'соседка' }, { name: 'Сеня', note: 'брат' }];
const сКнопкой = A.buildContactsApp(контакты, { владелец: 'Вера', чаты: [{ имя: 'Лида', цель: 'subchat-x-0' }], написать: true });
проверить('свой телефон: у контакта с чатом — переход в чат', /data-chat-target="subchat-x-0"/.test(сКнопкой));
проверить('свой телефон: у контакта без чата — «Написать» новый чат', /data-uc="contact-new" data-name="Сеня"/.test(сКнопкой));
const безКнопки = A.buildContactsApp(контакты, { владелец: 'Олег', чаты: [] });
проверить('телефон персонажа: без чата кнопки нет, как раньше', !безКнопки.includes('contact-new') && !безКнопки.includes('hud-pc-go'));

// --- Пустой чат только на экране ----------------------------------------------------
const тел = { owner: 'Вера', contacts: контакты };
const доПустого = P.buildPhoneTabsHTML({}, 'phone2-t', true, 'Вера', тел, '', '09:00', [], { mesId: 7 });
проверить('без пустого чата его нет', !доПустого.includes('data-chat-key="Сеня"'));
Ч.завестиЧерновой(7, 'phx', 'Сеня');
const сПустым = P.buildPhoneTabsHTML({}, 'phone2-t', true, 'Вера', тел, '', '09:00', [], { mesId: 7 });
проверить('пустой чат на экране: тело с полем ввода', сПустым.includes('data-chat-key="Сеня"') && /data-chat-key="Сеня"[^>]*data-user-chat="1"/.test(сПустым));
проверить('пустой чат не на том телефоне не появляется', !P.buildPhoneTabsHTML({}, 'phone-t', true, 'Олег', { owner: 'Олег', contacts: контакты }, '', '09:00', [], { mesId: 7 }).includes('data-chat-key="Сеня"'));
проверить('чужое сообщение пустого чата не видит', !P.buildPhoneTabsHTML({}, 'phone2-t', true, 'Вера', тел, '', '09:00', [], { mesId: 8 }).includes('data-chat-key="Сеня"'));
const сНастоящим = P.buildPhoneTabsHTML({ Сеня: { owner: 'Вера', messages: ['Вера -> Сеня: ау | 9:00 | Unread'] } }, 'phone2-t', true, 'Вера', тел, '', '09:00', [], { mesId: 7 });
проверить('чат уже в HUD — второй пустой не заводится', (сНастоящим.match(/data-chat-key="Сеня"/g) || []).length === 1);
Ч.убратьЧерновой(7, 'phx');
проверить('убранный пустой чат исчезает', !P.buildPhoneTabsHTML({}, 'phone2-t', true, 'Вера', тел, '', '09:00', [], { mesId: 7 }).includes('data-chat-key="Сеня"'));

// --- «Другой ответ» -----------------------------------------------------------------
const ответ = ['Лида -> Вера: дома уже | 9:02 | Unread', 'Лида -> Вера: а что? | 9:02 | Unread'];
const ms = ['Вера -> Лида: ты где? | 9:01 | Read', ...ответ];
const сОтветом = M.buildMessengerHTML({ Лида: { owner: 'Вера', messages: ms } }, 'phone2-t', 'Вера', '', null, null, { перегенерация: { Лида: ответ } });
проверить('чат кончается ответом переписки — кнопка «Другой ответ»', сОтветом.includes('data-uc="regen"'));
const после = M.buildMessengerHTML({ Лида: { owner: 'Вера', messages: [...ms, 'Вера -> Лида: ок | 9:03 | Unread'] } }, 'phone2-t', 'Вера', '', null, null, { перегенерация: { Лида: ответ } });
проверить('после ответа игрок написал ещё — кнопки нет', !после.includes('data-uc="regen"'));
const изХода = M.buildMessengerHTML({ Лида: { owner: 'Вера', messages: ms } }, 'phone2-t', 'Вера', '');
проверить('ответ из самого хода (нет записи) — кнопки нет', !изХода.includes('data-uc="regen"'));
проверить('сверка хвоста: пробелы не мешают', UI.кончаетсяОтветом(['a', 'b  c '], ['b c']) && !UI.кончаетсяОтветом(['a'], ['a', 'b']) && !UI.кончаетсяОтветом(['a'], []));
const сообщение = { extra: { hud_uc_regen: [{ чат: 'Лида', где: 'phx', до: ['x'], ответ: ['y'] }] } };
// Длинный чат: в записи только хвост «до» — начало чата не должно пропасть.
const длинный = [...Array.from({ length: 70 }, (_, i) => `Лида -> Вера: строка ${i} | 8:00 | Read`), 'Вера -> Лида: ты где? | 9:01 | Read', 'Лида -> Вера: дома | 9:02 | Unread'];
const рег = { до: длинный.slice(0, 71).slice(-60).map(s => s.replace('9:01 | Read', '9:01 | Unread')), ответ: ['Лида -> Вера: дома'] };
const целиком = UI.полноеДо(длинный, рег);
проверить('полноеДо: длинный чат целиком, без ответа, строка игрока снова Unread', целиком.length === 71 && целиком[0].includes('строка 0') && /9:01 \| Unread$/.test(целиком[70]) && !целиком.some(s => s.includes('дома')));
проверить('полноеДо: правка ✎ после ответа не откатывается', UI.полноеДо(['Вера -> Лида: a | 9:00 | Read', 'Вера -> Лида: b2 | 9:01 | Read', 'Лида -> Вера: c'], { до: ['Вера -> Лида: a | 9:00 | Unread', 'Вера -> Лида: b | 9:01 | Unread'], ответ: ['Лида -> Вера: c'] }).join('/') === 'Вера -> Лида: a | 9:00 | Read/Вера -> Лида: b2 | 9:01 | Read');
проверить('полноеДо: строка удалена ✎ — ничего не пропадает и не возвращается', UI.полноеДо(['x | 1 | Read', 'Лида -> Вера: c'], { до: ['w | 0 | Read', 'x | 1 | Unread'], ответ: ['Лида -> Вера: c'] }).join('/') === 'x | 1 | Unread');
проверить('«Другой ответ» ничего не пишет до нового ответа', (() => { const т = fs.readFileSync(path.join(КОРЕНЬ, 'user-chat-ui.js'), 'utf8'); const s = т.slice(т.indexOf('async function перегенерировать'), т.indexOf('export function полноеДо')); return s.length > 100 && !s.includes('записатьПереписку'); })());
проверить('запись ответа ищется по чату и телефону', !!UI.записьОтвета(сообщение, { где: 'phx', ключ: 'Лида' }) && !UI.записьОтвета(сообщение, { где: 'cm', ключ: 'Лида' }));

// --- Подключение -----------------------------------------------------------------------
const ui = fs.readFileSync(path.join(КОРЕНЬ, 'user-chat-ui.js'), 'utf8');
проверить('проверка «можно писать» знает свой телефон', /settings\.userChat === false && !наСвоёмТелефоне\(/.test(ui));
проверить('первое сообщение делает пустой чат настоящим', /убратьЧерновой\(номер, место\.где\)/.test(ui));
{
  // Внутри ответа «рег» — модуль запроса к модели: имя перегенерации с ним совпадало,
  // и обычный ответ принимался за «Другой ответ» и молча не вписывался.
  const тело = ui.slice(ui.indexOf('async function запроситьОтвет('), ui.indexOf('function обновитьСтроки('));
  проверить('ответ: перегенерация не перекрыта модулем запроса', /const перег = з\.перегенерация/.test(тело) && !/(?<![а-яё])рег(?: &&|\)|\.ответ)/.test(тело.replace(/рег\.(?:запросКМодели|текстОтвета|обрывПоЛимиту)/g, '')));
}
проверить('свой телефон решает место, куда пишут (пересылка в телефон персонажа — нельзя)', /if \(место && место\.где\) return место\.где !== 'tp' && телефонИгрокаЗдесь\(место\.где\)/.test(ui));
проверить('пересылка при выключенной настройке — только в свой телефон', /if \(выкл && !телефонИгрокаЗдесь\(где\)\) return;/.test(ui) && /enableIntercepts !== false && !выкл/.test(ui));
проверить('пустые чаты убираются на свайпе, удалении и новом сообщении', /'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MESSAGE_SENT'/.test(ui));
const тф = fs.readFileSync(path.join(КОРЕНЬ, 'render/phone.js'), 'utf8');
проверить('«Другой ответ» — только в последнем HUD', /естьHudБлок\(String\(м\.mes/.test(тф) && /if \(последний\) for/.test(тф));
const idx = fs.readFileSync(path.join(КОРЕНЬ, 'index.js'), 'utf8');
проверить('заметка следующему ответу: свой телефон и при выключенной настройке', /filter\(з => !выкл \|\| телефонИгрокаЗдесь\(з\.где\)\)/.test(idx));
проверить('после записи карточка собирается сразу, без заглушки', /const сразу = document\.querySelector/.test(idx));
проверить('открытый чат телефона переживает перерисовку', /чатТелефона: \(\(\) =>/.test(idx) && /состояние\.чатТелефона/.test(idx));
const ev = fs.readFileSync(path.join(КОРЕНЬ, 'events.js'), 'utf8');
проверить('уход из чата сообщается (пустой чат убирается)', ev.includes("'hud-phone-chat-left'"));
const C = await модуль('css-loader.js');
const стильПереписки = (C.ЧАСТИ.find(ч => ч[0] === 'user-chat') || [])[1];
проверить('стили переписки грузятся и для своего телефона при выключенной настройке', !!стильПереписки && стильПереписки({ userChat: false, phoneOwner: 'both', enablePhone: true }) && стильПереписки({ userChat: false, phoneOwner: 'user' }) && !стильПереписки({ userChat: false, phoneOwner: 'char' }) && стильПереписки({ userChat: true }));
const E = await модуль('i18n-en.js');
for (const с of ['Другой ответ', 'Отменить', 'Новый ответ не пришёл — оставлен прежний', 'Отменено — прежний ответ на месте','Вернуть прежний ответ', 'Попросить другой ответ. Пока он печатается, его можно отменить — вернётся прежний', 'После этого ответа в чате уже что-то изменилось — перегенерировать нечего']) проверить(`перевод: «${с.slice(0, 32)}»`, !!E.СЛОВАРЬ_EN[с]);

// Отправленное не остаётся в поле: карточка собирается сразу во время записи и
// брала поле из черновика — черновик и поле чистятся до записи, а не после.
const отпр = ui.slice(ui.indexOf('async function отправитьТекст'), ui.indexOf('async function отправить('));
const доЗаписи = отпр.slice(0, отпр.indexOf('await отправить('));
проверить('отправка: черновик стирается до записи', /запомнитьЧерновик\(ключ, ''\)/.test(доЗаписи) && /цитаты\.delete\(ключ\)/.test(доЗаписи) && /очиститьПоле\(поле, ''\)/.test(доЗаписи));
const послеЗаписи = отпр.slice(отпр.indexOf('if (ок) return;'));
проверить('отправка не удалась — текст и цитата возвращаются', отпр.includes('if (ок) return;') && /запомнитьЧерновик\(ключ, черновик\)/.test(послеЗаписи) && /цитаты\.set\(ключ, ц\)/.test(послеЗаписи) && /очиститьПоле\(живое, черновик\)/.test(послеЗаписи));
проверить('ошибка посреди записи текст не теряет', /catch \(e\) \{[\s\S]*?тост\('error', 'Не отправлено'/.test(отпр.slice(отпр.indexOf('await отправить('), отпр.indexOf('if (ок) return;'))));
проверить('новое сообщение, набранное во время записи, не затирается', /if \(!черновикИгрока\(ключ\)\) запомнитьЧерновик\(ключ, черновик\)/.test(послеЗаписи) && /живое && !живое\.value\.trim\(\)/.test(послеЗаписи));
const U = await модуль('user-chat.js');
const ключТеста = U.ключЧерновика('cm', 'Лили');
U.запомнитьЧерновик(ключТеста, 'привет, ты где?');
проверить('черновик есть — поле с ним', M.строкаВводаИгрока({ где: 'cm', чат: 'Лили' }).includes('привет, ты где?</textarea>'));
U.запомнитьЧерновик(ключТеста, '');
const послеОтправки = M.строкаВводаИгрока({ где: 'cm', чат: 'Лили' });
проверить('черновик стёрт — новая карточка с пустым полем', /placeholder="Сообщение…"><\/textarea>/.test(послеОтправки) && !послеОтправки.includes('has-text'));

Object.assign(settings, был);
console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
