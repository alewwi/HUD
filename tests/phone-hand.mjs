// hud-manager/tests/phone-hand.mjs
//
// Чужая рука (phone-hand.js, user-chat.js, render/messenger.js): телефон
// персонажа в руках игрока. Кто держит — поле hd или кнопка; заблокированный —
// только читать; открытый — писать контактам владельца от его имени; ответ
// просят у собеседника без метки [BY]; модель узнаёт всё заметкой. Установки
// «вы пишете от лица …» вместо запретов. Имена и тексты выдуманы.
// node tests/phone-hand.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [{ is_user: false, mes: 'a', swipe_id: 0 }, { is_user: true, mes: 'b' }, { is_user: false, mes: 'c', swipe_id: 0 }], chatMetadata: {}, name1: 'Вера', name2: 'Олег', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.fetch = async () => ({ ok: true, json: async () => ({}) });
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
await import('file:///' + path.join(КОРЕНЬ, 'index.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ + '&t=' + Date.now());

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, String(подробно).slice(0, 500)); } else console.log('✓', что); };

const { settings } = await модуль('settings.js');
settings.language = 'ru';
Object.assign(settings, { userChat: true, phoneHand: true, enablePhone: true });
const H = await модуль('phone-hand.js');
const U = await модуль('user-chat.js');
const M = await модуль('render/messenger.js');
const Sc = await модуль('schema.js');
const P = await модуль('prompt.js');
P.подключить({ сверитьРоды() {}, последнийСнимокОбъект() { return null; }, последнийHUDКакЕсть() { return ''; } });

// --- Поле hd ------------------------------------------------------------------
проверить('«Вера; o» — у Веры, открыт', JSON.stringify(H.разобратьДержателя('Вера; o')) === JSON.stringify({ кто: 'Вера', открыт: true }));
проверить('«Вера; lc» — заблокирован', H.разобратьДержателя('Вера; lc').открыт === false);
проверить('без отметки — неизвестно', H.разобратьДержателя('Вера').открыт === null);
проверить('пусто и «empty» — у владельца', H.разобратьДержателя('') === null && H.разобратьДержателя('empty') === null);
{
  const д = Sc.normalizeJSONData({ sc: { T: '22:00' }, cm: { 'Лида': { ow: 'Олег', ms: ['Лида -> Олег: ты где? | 21:50 | Read'] } }, phn: { ow: 'Олег', hd: 'Вера; o' } });
  проверить('phn.hd разбирается в phone.holder', д.phone && д.phone.holder === 'Вера; o', JSON.stringify(д.phone));
}

// --- Кто держит: поле и кнопки ---------------------------------------------------
проверить('по полю: у игрока, открыт', JSON.stringify(H.рукаНомера({ номер: 2, держатель: 'Вера; o', владелец: 'Олег', игрок: 'Вера' })) === JSON.stringify({ кто: 'Вера', открыт: true, вручную: false }));
проверить('у владельца — никого', H.рукаНомера({ номер: 2, держатель: 'Олег; o', владелец: 'Олег', игрок: 'Вера' }) === null);
H.взятьТелефон(2);
let р = H.рукаНомера({ номер: 2, держатель: '', владелец: 'Олег', игрок: 'Вера' });
проверить('взяла кнопкой — у неё, заблокирован', р && р.кто === 'Вера' && р.открыт === false && р.вручную, JSON.stringify(р));
проверить('на другом HUD кнопка не действует', H.рукаНомера({ номер: 0, держатель: '', владелец: 'Олег', игрок: 'Вера' }) === null);
let заметка = H.заметкаРуки({ номер: 2, цель: 4, игрок: 'Вера', владелец: 'Олег' });
проверить('заметка: взяла, заблокирован, писать hd', /Вера has Олег's phone in hand now \(still locked\)/.test(заметка) && /'Вера; lc'/.test(заметка), заметка);
H.разблокироватьТелефон(2, 'sleep');
р = H.рукаНомера({ number: 0, номер: 2, держатель: '', владелец: 'Олег', игрок: 'Вера' });
проверить('разблокировала — открыт, способ запомнен', р.открыт === true && р.способ === 'sleep');
заметка = H.заметкаРуки({ номер: 2, цель: 4, игрок: 'Вера', владелец: 'Олег' });
проверить('заметка: как открыла', /unlocked — Вера used the sleeping owner's finger or face/.test(заметка) && /'Вера; o'/.test(заметка), заметка);
проверить('свайп того же ответа получает ту же заметку', H.заметкаРуки({ номер: 2, цель: 4, игрок: 'Вера', владелец: 'Олег' }) === заметка);
проверить('следующий ответ — уже нет', H.заметкаРуки({ номер: 2, цель: 6, игрок: 'Вера', владелец: 'Олег' }) === '');
контекст.chat[2].swipe_id = 1;
проверить('другой свайп — кнопки того свайпа не действуют', H.рукаНомера({ номер: 2, держатель: '', владелец: 'Олег', игрок: 'Вера' }) === null);
контекст.chat[2].swipe_id = 0;
контекст.chat[2].send_date = 'другой ответ';
проверить('ответ удалили, на его месте новый — отметка не его', H.рукаНомера({ номер: 2, держатель: '', владелец: 'Олег', игрок: 'Вера' }) === null);
delete контекст.chat[2].send_date;
H.вернутьТелефон(2);
проверить('вернула — даже поле hd не держит', H.рукаНомера({ номер: 2, держатель: 'Вера; o', владелец: 'Олег', игрок: 'Вера' }) === null);
проверить('заметка: вернула', /put Олег's phone back/.test(H.заметкаРуки({ номер: 2, цель: 4, игрок: 'Вера', владелец: 'Олег' })));
контекст.chatMetadata = {};
H.взятьТелефон(2, 'phx');
проверить('взяла второй телефон — основной не тронут', H.рукаНомера({ номер: 2, держатель: '', владелец: 'Олег', игрок: 'Вера', где: 'cm' }) === null
  && H.рукаНомера({ номер: 2, держатель: '', владелец: 'Лида', игрок: 'Вера', где: 'phx' })?.кто === 'Вера');
const заметкаВторого = H.заметкаРуки({ номер: 2, цель: 4, игрок: 'Вера', владелец: 'Олег', владельцы: { cm: 'Олег', phx: 'Лида' } });
проверить('заметка о втором телефоне — его владелец и phx.phn.hd', /Вера has Лида's phone/.test(заметкаВторого) && /phx\.phn\.hd/.test(заметкаВторого), заметкаВторого);
контекст.chatMetadata = {};
settings.phoneHand = false;
проверить('настройка выключена — руки нет', H.рукаНомера({ номер: 2, держатель: 'Вера; o', владелец: 'Олег', игрок: 'Вера' }) === null);
settings.phoneHand = true;
контекст.chatMetadata = {};
// Игрок-мужчина, телефон у владелицы: ни в полях, ни в заметке рода нет.
H.взятьТелефон(2);
const заметкаЕго = H.заметкаРуки({ номер: 2, цель: 4, игрок: 'Глеб', владелец: 'Лида' });
проверить('игрок-мужчина и владелица — та же заметка, без рода', /Глеб has Лида's phone in hand now/.test(заметкаЕго) && H.рукаНомера({ номер: 2, держатель: '', владелец: 'Лида', игрок: 'Глеб' })?.кто === 'Глеб'
  && контекст.chatMetadata.hud_phone_hand.взят === true && !('взяла' in контекст.chatMetadata.hud_phone_hand), заметкаЕго);
// Запись прежнего вида («взяла») читается.
контекст.chatMetadata = { hud_phone_hand: { номер: 2, свайп: 0, где: 'cm', взяла: true, вернула: false, открыт: true, способ: 'code' } };
проверить('старая запись «взяла» читается', H.рукаНомера({ номер: 2, держатель: '', владелец: 'Олег', игрок: 'Вера' })?.открыт === true);
контекст.chatMetadata = {};

// --- Мессенджер ---------------------------------------------------------------
const чаты = {
  'Лида': { owner: 'Олег', messages: ['Лида -> Олег: ты где? | 21:50 | Read', 'Олег -> Лида: дома | 21:52 | Read'] },
  'Вера': { owner: 'Олег', messages: ['Вера -> Олег: спишь? | 21:55 | Read'] },
};
{
  const html = M.buildMessengerHTML(чаты, 'phone-t1', 'Олег', '', [], { кто: 'Вера', открыт: true });
  проверить('открыт: в чате с Лидой поле от имени владельца', /data-chat-key="Лида"[^>]*data-user-chat="1" data-uc-hand="Олег"/.test(html), html.slice(0, 600));
  проверить('открыт: напоминание «пишете с телефона Олег»', /Пишете с телефона Олег — от имени владельца/.test(html));
  проверить('чат с самим игроком — обычное поле игрока', /data-chat-key="Вера"[^>]*data-user-chat="1" data-uc-names="[^"]*Вера/.test(html) && !/data-chat-key="Вера"[^>]*data-uc-hand/.test(html));
  проверить('плашка: телефон у вас, открыт, вернуть', /hud-hand-bar is-mine is-open/.test(html) && /data-uc="hand-return"/.test(html) && !/data-uc="hand-unlock"/.test(html));
}
{
  const html = M.buildMessengerHTML(чаты, 'phone-t2', 'Олег', '', [], { кто: 'Вера', открыт: false });
  проверить('заблокирован: писать Лиде нельзя', !/data-chat-key="Лида"[^>]*data-user-chat/.test(html));
  проверить('заблокирован: «Разблокировать» и способы', /data-uc="hand-unlock"/.test(html) && /data-how="code"/.test(html) && /data-how="sleep"/.test(html) && /data-how="given"/.test(html));
}
{
  const html = M.buildMessengerHTML(чаты, 'phone-t3', 'Олег', '', [], null);
  проверить('телефон у владельца: предложение «Взять телефон»', /data-uc="hand-take"/.test(html) && !/data-chat-key="Лида"[^>]*data-user-chat/.test(html));
  const чужой = M.buildMessengerHTML(чаты, 'phone-t4', 'Олег', '', [], { кто: 'Лида', открыт: false });
  проверить('у другого человека — только сведения', /Телефон сейчас у Лида, заблокирован/.test(чужой) && !/data-uc="hand-take"/.test(чужой));
  settings.phoneHand = false;
  проверить('настройка выключена — плашки нет', !/hud-hand-bar/.test(M.buildMessengerHTML(чаты, 'phone-t5', 'Олег', '', [], null)));
  settings.phoneHand = true;
}

// --- Строка, ответ, заметка ---------------------------------------------------------
const строка = U.строкаИгрока({ игрок: 'Олег', кому: 'Лида', время: '22:01', м: { текст: 'приезжай' }, свой: true, кем: 'Вера' });
проверить('строка уходит от владельца с меткой [BY: Вера]', /^Олег -> Лида: \[BY: Вера\] приезжай \| 22:01 \| Unread$/.test(строка), строка);
{
  const ms = [...чаты['Лида'].messages, строка];
  const пр = U.промптОтвета({ игрок: 'Олег', рука: true, свой: true, кто: 'Лида', состав: [], где: 'cm', чат: 'Лида', ms, новых: 1, время: '22:01', имена: ['Олег'],
    снимок: JSON.stringify({ cm: { 'Лида': { ms: [строка] } } }) });
  проверить('собеседник метки [BY] не видит — ни в переписке, ни в снимке HUD', !/\[BY/.test(пр) && /Current state of the story/.test(пр), пр.slice(-400));
  проверить('установка: пишет Лида и только Лида', /You write as Лида and only as Лида: every line in "ms" is from Лида/.test(пр));
  проверить('Лида видит только номер Олега', /Лида sees only messages from Олег's number/.test(пр));
  проверить('без запретов NEVER', !/NEVER/.test(пр));
  const р = U.разобратьОтвет('{"read": true, "ms": ["Олег -> Лида: [BY: Вера] это я", "Лида -> Олег: еду | 22:03 | Unread"]}', { игрок: ['Олег'], отвечают: ['Лида'] });
  проверить('строки от владельца из ответа выброшены', р.строки.length === 1 && /^Лида -> Олег/.test(р.строки[0]), JSON.stringify(р.строки));
}
{
  const группа = U.промптОтвета({ игрок: 'Вера', кто: 'Дача', состав: ['Лида', 'Сеня'], где: 'cm', свой: true, чат: 'Дача', ms: ['Вера -> Дача: кто едет? | 10:00 | Unread'], новых: 1 });
  проверить('группа: установка на всех участников', /You write as Лида, Сеня and only as them, each in their own voice/.test(группа));
}
{
  const звонок = U.промптЗвонка({ этап: 'pickup', игрок: 'Вера', рука: 'Олег', кто: 'Лида', ms: [строка] });
  проверить('звонок чужой рукой: экран показывает Олега, голос Веры', /screen shows Олег, but the voice is Вера's/.test(звонок) && !/\[BY/.test(звонок));
  const разговор = U.промптЗвонка({ этап: 'talk', игрок: 'Вера', кто: 'Лида', реплики: [{ кто: 'me', текст: 'алло' }] });
  проверить('разговор: установка вместо запрета', /You speak as Лида and only as Лида/.test(разговор) && !/NEVER/.test(разговор));
  проверить('строка звонка чужой рукой', /^Олег -> Лида: \[BY: Вера\] \[CALL: outgoing/.test(U.строкаЗвонка({ игрок: 'Олег', кем: 'Вера', кому: 'Лида', время: '22:05', свой: true })));
}
{
  const з = U.заметкаДляОтвета([{ чат: 'Лида', где: 'cm', строки: [строка, 'Лида -> Олег: еду | 22:03 | Read'] }, { чат: 'Вера', где: 'cm', строки: ['Вера -> Олег: ты где? | 22:04 | Unread'] }], { игрок: 'Вера', персонаж: 'Олег' });
  проверить('заметка: тайно писала с телефона Олега', /Вера SECRETLY TEXTED FROM Олег'S PHONE/.test(з) && /believe it was Олег/.test(з), з);
  проверить('своя переписка — отдельным абзацем', /BETWEEN TURNS Вера TEXTED/.test(з));
}

// --- Поле hd в промте ---------------------------------------------------------------
{
  const с = P.buildDynamicPrompt({ nsfw: false, бой: false, тип: 'normal' });
  проверить('промт просит phn.hd с кодами o и lc', /"hd": "\[OPTIONAL — who physically has this phone/.test(с) && /'<name>; o' when unlocked, '<name>; lc' when locked/.test(с));
  settings.phoneHand = false;
  проверить('выключено — поля hd нет', !/who physically has this phone/.test(P.buildDynamicPrompt({ nsfw: false, бой: false, тип: 'normal' })));
  settings.phoneHand = true;
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
if (провалов) process.exit(1);
