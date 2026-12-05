// hud-manager/tests/delete-shift.mjs
//
// Удаление из середины чата сдвигает номера сообщений ниже. Записи HUD,
// привязанные к номеру хода, идут за своими сообщениями (chat-shift.js),
// записи удалённых ходов уходят. Удаление варианта ответа сдвигает номера
// вариантов — пометки на них тоже.
// Без модели: node tests/delete-shift.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел(), dispatchEvent() {} };
let чат = [];
const контекст = { get chat() { return чат; }, chatMetadata: {}, name1: 'Вера', name2: 'Тимур', chatId: 'сдвиг', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const S = await м('render/trust-stages.js'), Co = await м('render/carryover.js'), CS = await м('chat-shift.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

// Удаление, как у Таверны: снимок до, вырезать, сдвиг после.
const удалить = (с, сколько) => { CS.запомнитьНомера(); чат.splice(с, сколько); return CS.послеУдаленияНомера(); };

// --- Сдвиг сам по себе -----------------------------------------------------------
{
  чат = ['a', 'b', 'c', 'd', 'e'].map(x => ({ mes: x }));
  const с = удалить(1, 2);
  проверить('сдвиг: номера уцелевших и удалённых', с && с.новый(0) === 0 && с.новый(1) === null && с.новый(2) === null && с.новый(3) === 1 && с.новый(4) === 2, с && [0, 1, 2, 3, 4].map(с.новый).join());
  проверить('сдвиг: следующий уцелевший', с.следующий(1) === 1 && с.следующий(4) === 2 && с.следующий(5) === 3);
  CS.запомнитьНомера();
  проверить('сдвиг: без удаления — ничего', CS.послеУдаленияНомера() === null);
  контекст.chatId = 'другой';
  чат.splice(0, 1);
  проверить('сдвиг: снимок другого чата — ничего', CS.послеУдаленияНомера() === null);
  контекст.chatId = 'сдвиг';
  // Место следующего ответа: запрос ушёл с номером «длина чата», выше удалили.
  чат = ['a', 'b', 'c', 'd'].map(x => ({ mes: x }));
  const с2 = удалить(1, 1);
  проверить('сдвиг: место будущего ответа едет вместе со всеми', с2.новый(4) === 3 && с2.новый(5) === null, [4, 5].map(с2.новый).join());
  // Сообщения подменили новыми объектами без события — это не удаление.
  чат = ['a', 'b', 'c'].map(x => ({ mes: x }));
  CS.запомнитьНомера();
  чат = чат.map(m => ({ ...m }));
  проверить('сдвиг: подменённые объекты — не удаление', CS.послеУдаленияНомера() === null);
  // Удалены не подряд — Таверна так не удаляет одним событием.
  чат = ['a', 'b', 'c', 'd', 'e'].map(x => ({ mes: x }));
  CS.запомнитьНомера();
  чат.splice(3, 1); чат.splice(1, 1);
  проверить('сдвиг: удалены не подряд — не трогаем', CS.послеУдаленияНомера() === null);
}

// --- Перезагрузка того же чата: /delname, вставка в середину ----------------------
{
  const сообщение = (кто, д) => ({ mes: кто + д, is_user: кто === 'u', name: кто === 'u' ? 'Вера' : 'Тимур', send_date: 'п' + д });
  const исходный = () => [сообщение('u', 1), сообщение('a', 2), сообщение('u', 3), сообщение('a', 4), сообщение('u', 5), сообщение('a', 6)];
  контекст.chatMetadata = {};
  чат = исходный();
  CS.запомнитьНомера();
  проверить('перезагрузка: подпись чата лежит в метаданных', контекст.chatMetadata[CS.КЛЮЧ_ПОДПИСИ] === CS.подписьЧата(чат));
  // /delname Тимур: ответы 2 и 4 вырезаны, чат перечитан (новые объекты).
  чат = исходный().filter((m, i) => i !== 1 && i !== 3).map(m => ({ ...m }));
  let с = CS.сдвигПослеПерезагрузки();
  проверить('перезагрузка: /delname сдвигает и удаляет', с && с.новый(0) === 0 && с.новый(1) === null && с.новый(2) === 1 && с.новый(3) === null && с.новый(5) === 3 && с.следующий(1) === 1, с && [0, 1, 2, 3, 4, 5].map(с.новый).join());
  // Вставка в середину (/sys at=2): номера ниже — на один больше.
  контекст.chatMetadata = {};
  чат = исходный(); CS.запомнитьНомера();
  чат = исходный(); чат.splice(2, 0, { mes: 'сис', is_user: false, is_system: true, name: 'System', send_date: 'п9' });
  с = CS.сдвигПослеПерезагрузки();
  проверить('перезагрузка: вставка в середину сдвигает вниз', с && с.новый(1) === 1 && с.новый(2) === 3 && с.новый(5) === 6 && с.удалены.length === 0, с && [0, 1, 2, 3, 4, 5].map(с.новый).join());
  // Правку сделали на другом устройстве, его HUD уже сдвинул записи:
  // подпись в файле не наша — второй раз не сдвигаем.
  контекст.chatMetadata = {};
  чат = исходный(); CS.запомнитьНомера();
  чат = исходный().slice(2);
  контекст.chatMetadata = { [CS.КЛЮЧ_ПОДПИСИ]: CS.подписьЧата(чат) };
  проверить('перезагрузка: правку учёл HUD другого устройства — не сдвигаем', CS.сдвигПослеПерезагрузки() === null);
  // Без дат сообщений не узнать — не трогаем.
  контекст.chatMetadata = {};
  чат = исходный().map(m => ({ ...m, send_date: '' })); CS.запомнитьНомера();
  чат = чат.slice(1).map(m => ({ ...m }));
  проверить('перезагрузка: без дат — не трогаем', CS.сдвигПослеПерезагрузки() === null);
  // Тот же чат без перемен — ничего.
  контекст.chatMetadata = {};
  чат = исходный(); CS.запомнитьНомера(); чат = исходный();
  проверить('перезагрузка: без перемен — ничего', CS.сдвигПослеПерезагрузки() === null);

  // Как у Таверны на событиях: подписчик ловит сдвиги.
  const пойманные = [];
  CS.наСдвиг((с) => { if (контекст.chatMetadata.__ловить) { пойманные.push(с); return true; } return false; });
  let записано = 0;
  контекст.saveMetadata = async () => { записано++; };
  // «/sys at=2»: вставка, затем MESSAGE_RECEIVED, затем Таверна перечитывает файл.
  контекст.chatMetadata = { __ловить: true };
  чат = исходный(); await CS.сверитьИЗапомнить();
  const вставлено = { mes: 'сис', is_user: false, is_system: true, name: 'System', send_date: 'п9' };
  чат.splice(2, 0, вставлено);
  await CS.сверитьИЗапомнить();
  проверить('вставка: сдвиг разослан и записан сразу (до перечитывания файла)', пойманные.length === 1 && пойманные[0].новый(2) === 3 && записано === 1, пойманные.length + ' ' + записано);
  // Перечитали: новые объекты того же порядка — второго сдвига нет.
  чат = чат.map(m => ({ ...m }));
  await CS.сверитьИЗапомнить();
  проверить('вставка: после перечитывания второго сдвига нет', пойманные.length === 1);
  // /delname System: вырезано без события, перечитано.
  чат = чат.filter(m => m.name !== 'System').map(m => ({ ...m }));
  await CS.сверитьИЗапомнить();
  проверить('/delname: сдвиг назад на перечитанном чате', пойманные.length === 2 && пойманные[1].новый(3) === 2 && пойманные[1].новый(2) === null, пойманные.length);
  // Таверна очищает чат перед перечитыванием — снимок не трогаем, ничего не шлём.
  const длинаСнимка = чат.length;
  const прежний = чат;
  чат = []; await CS.сверитьИЗапомнить();
  чат = прежний.map(m => ({ ...m }));
  await CS.сверитьИЗапомнить();
  проверить('перечитывание: пустой чат посреди — без ложного «всё удалено»', пойманные.length === 2 && чат.length === длинаСнимка, пойманные.length);
  delete контекст.saveMetadata;
  контекст.chatMetadata = {};
}

// --- Доверие: удаление хода из середины -------------------------------------------
Object.assign(settings, { trustLocks: true, trustPermit: 'ask', trustPace: true, trustColdStart: false, trustMode: 'card', enableScars: true });
const hud = (obj) => '[HUD]\n```json\n' + JSON.stringify(obj) + '\n```\n[/HUD]';
let дат = 0;
const ход = (tr) => ({ mes: hud({ cs: [{ N: 'Тимур', Tr: tr, TrP: 'normal' }] }), is_user: false, send_date: 'д' + (++дат), swipe_id: 0 });
const игрок = () => ({ mes: 'реплика', is_user: true, send_date: 'д' + (++дат), swipe_id: 0 });
const нарисовать = (i) => {
  const сырой = JSON.parse(чат[i].mes.match(/```json\n([\s\S]*?)\n```/)[1]).cs[0];
  return Co.сдвигиДоверия({ characters: [{ 'Имя': сырой.N, 'Доверие': сырой.Tr, 'Темп доверия': сырой.TrP }] }, { getAttribute: () => String(i) }).characters[0];
};
const число = (к, кто) => { const m = String(к['Доверие']).match(new RegExp(кто + ':\\s*(-?\\d+)')); return m ? Number(m[1]) : NaN; };
const пара = () => контекст.chatMetadata.tavernosHudTrust.пары.find(п => п.к === 'Олег');
{
  чат = [];
  for (const n of [20, 24, 28, 32]) { чат.push(игрок()); чат.push(ход('Олег: ' + n)); нарисовать(чат.length - 1); }
  проверить('рост по темпу: 20 → 24 → 28 → 32', число(нарисовать(7), 'Олег') === 32, JSON.stringify(пара().шаги));
  // Игрок удалил реплику и ответ с 24 (сообщения 2–3).
  удалить(2, 2);
  проверить('шаги: удалённого хода нет, уцелевшие — на новых номерах', JSON.stringify(пара().шаги.map(ш => [ш.i, ш.v])) === JSON.stringify([[1, 20], [3, 28], [5, 32]]), JSON.stringify(пара().шаги));
  проверить('после удаления: последний ход по-прежнему 32 (прошлый шаг — 28, а не 24 удалённого)', число(нарисовать(5), 'Олег') === 32, нарисовать(5)['Доверие']);
  проверить('видно: за своими сообщениями', (пара().видно || []).every(в => в.i % 2 === 1 && в.i <= 5), JSON.stringify(пара().видно));
  // Удалили последний ответ — шаг ушёл, потолок прежний.
  удалить(4, 2);
  проверить('удаление с конца: шаг ушёл', !пара().шаги.some(ш => ш.i >= 4), JSON.stringify(пара().шаги));
}

// --- Доверие: ✎ на варианте ответа, удаление другого варианта ---------------------
{
  контекст.chatMetadata = {};
  чат = [игрок(), ход('Олег: 10')];
  нарисовать(1);
  const m = чат[1];
  // Три варианта ответа, показан третий; игрок поставил в нём 60 сам.
  m.swipes = ['a', 'b', m.mes]; m.swipe_info = [{ send_date: 'в0' }, { send_date: 'в1' }, { send_date: 'в2' }]; m.swipe_id = 2; m.send_date = 'в2';
  m.mes = hud({ cs: [{ N: 'Тимур', Tr: 'Олег: 60', TrP: 'normal' }] }); m.swipes[2] = m.mes;
  CS.запомнитьНомера();
  S.отметитьПравкуДоверия('Тимур', 'Олег: 10', 'Олег: 60', 1);
  проверить('✎ 60 — решение игрока', число(нарисовать(1), 'Олег') === 60, нарисовать(1)['Доверие']);
  // Игрок удалил первый вариант: показанный стал вторым (номер 1), дата первого — «в1».
  m.swipes.splice(0, 1); m.swipe_info.splice(0, 1); m.swipe_id = 1;
  CS.послеУдаленияСвайпа({ messageId: 1, swipeId: 0, newSwipeId: 1 });
  const р = контекст.chatMetadata.tavernosHudTrust.ручные[0];
  проверить('свайп удалён выше: пометка ✎ на своём варианте', р && р.от && р.от.свайп === 1 && р.от.id === 'в1', JSON.stringify(р));
  проверить('свайп удалён выше: 60 по-прежнему решение игрока', число(нарисовать(1), 'Олег') === 60, нарисовать(1)['Доверие']);
  // Удалили сам вариант с пометкой — пометка ушла.
  CS.запомнитьНомера();
  m.swipes.splice(1, 1); m.swipe_info.splice(1, 1); m.swipe_id = 0; m.mes = m.swipes[0];
  CS.послеУдаленияСвайпа({ messageId: 1, swipeId: 1, newSwipeId: 0 });
  проверить('вариант с пометкой удалён — пометки нет', !(контекст.chatMetadata.tavernosHudTrust.ручные || []).length, JSON.stringify(контекст.chatMetadata.tavernosHudTrust.ручные));
}

// --- Прочие хранилища с номером хода ----------------------------------------------
{
  // Чат из 10 сообщений; удаляем 2–3 (реплика и ответ): 4→2, 5→3, …, 9→7.
  const новыйЧат = () => { чат = []; for (let i = 0; i < 10; i++) чат.push({ mes: 'm' + i, is_user: i % 2 === 0, send_date: 'с' + i, swipe_id: 0 }); };
  новыйЧат();
  const м = контекст.chatMetadata = {
    tavernosHudNotice: { броски: [{ кто: 'Олег', ход: 3, после: 3, свайп: 0 }, { кто: 'Нина', ход: 7, после: 9, свайп: 0 }], вне: { '7|0|Нина': ['Кир'], '3|0|Олег': ['Лина'] } },
    tavernosHudHolidays: { список: [], ответы: {}, подготовка: { 'a': { шаги: ['x'], от: 3 }, 'b': { шаги: ['y'], от: 8 } } },
    tavernosHudDisputes: { o: { к1: { ход: 3 }, к2: { ход: 9 } }, r: { р1: { сказать: 'x', цель: 3 }, р2: { сказать: 'y', цель: 9 } } },
    tavernosHudFactions: { замки: [{ кто: 'Гильдия', с: 3 }, { кто: 'Орден', с: 7 }] },
    hud_phone_hand: { номер: 9, свайп: 0, сказано: 9 },
    hud_flashback: { '5': 'past', '3': 'past', 'd:с7': 'present' },
    tavernosHudPets: { рекс: { окрас: { з: 'рыжий', ход: 3 }, глаза: { з: 'зелёные', ход: 9 } } },
    tavernosHudRumorTimes: { 'слух а': { дата: '1', ход: 3 }, 'слух б': { дата: '2', ход: 9 } },
    hud_known_contacts: { Злата: { n: 2, at: 3 }, Денис: { n: 1, at: 9 } },
  };
  удалить(2, 2);
  проверить('кубик: бросок удалённого хода ушёл, бросок ниже — на новом номере', JSON.stringify(м.tavernosHudNotice.броски.map(б => [б.кто, б.ход, б.после])) === JSON.stringify([['Нина', 5, 7]]), JSON.stringify(м.tavernosHudNotice));
  проверить('кубик: «нет рядом» — за своим ходом', JSON.stringify(м.tavernosHudNotice.вне) === JSON.stringify({ '5|0|Нина': ['Кир'] }), JSON.stringify(м.tavernosHudNotice.вне));
  проверить('подготовка: «от» удалённого — следующее уцелевшее, ниже — сдвиг', м.tavernosHudHolidays.подготовка.a.от === 2 && м.tavernosHudHolidays.подготовка.b.от === 6, JSON.stringify(м.tavernosHudHolidays.подготовка));
  проверить('споры: вопрос удалённого ответа ушёл, другой — сдвинут', !м.tavernosHudDisputes.o.к1 && м.tavernosHudDisputes.o.к2.ход === 7, JSON.stringify(м.tavernosHudDisputes.o));
  проверить('споры: поправка удалённому ответу — скажется заново, другая — сдвинута', м.tavernosHudDisputes.r.р1.цель === null && м.tavernosHudDisputes.r.р2.цель === 7, JSON.stringify(м.tavernosHudDisputes.r));
  проверить('замки фракций: с удалённого хода — со следующего, ниже — сдвиг', м.tavernosHudFactions.замки[0].с === 2 && м.tavernosHudFactions.замки[1].с === 5, JSON.stringify(м.tavernosHudFactions));
  проверить('телефон в руке: за своим ответом', м.hud_phone_hand.номер === 7 && м.hud_phone_hand.сказано === 7, JSON.stringify(м.hud_phone_hand));
  проверить('флешбэк: старая отметка по номеру — за ходом, удалённая — ушла, по дате — на месте', JSON.stringify(м.hud_flashback) === JSON.stringify({ '3': 'past', 'd:с7': 'present' }), JSON.stringify(м.hud_flashback));
  проверить('питомец: примета удалённого хода забыта, другая — сдвинута', !м.tavernosHudPets.рекс.окрас && м.tavernosHudPets.рекс.глаза.ход === 7, JSON.stringify(м.tavernosHudPets));
  проверить('время слухов: слух удалённого хода забыт, другой — сдвинут', !м.tavernosHudRumorTimes['слух а'] && м.tavernosHudRumorTimes['слух б'].ход === 7, JSON.stringify(м.tavernosHudRumorTimes));
  проверить('знакомые из лорбука: показ удалённому ответу вернулся, другой — сдвинут', м.hud_known_contacts.Злата.n === 1 && м.hud_known_contacts.Злата.at === null && м.hud_known_contacts.Денис.at === 7, JSON.stringify(м.hud_known_contacts));
  // Телефон в руке на удалённом ответе — отметки нет.
  удалить(7, 1);
  проверить('телефон в руке: ответ удалён — отметки нет', !м.hud_phone_hand);
}

// --- Свайпы: кубик, «убрано игроком», телефон в руке, флешбэк по дате ---------------
{
  чат = [{ mes: 'p', is_user: true, send_date: 'п' }, { mes: 'c', is_user: false, send_date: 'в2', swipe_id: 2, swipes: ['a', 'b', 'c'], swipe_info: [{ send_date: 'в0', extra: {} }, { send_date: 'в1', extra: {} }, { send_date: 'в2', extra: {} }], extra: {} }];
  const m = чат[1];
  const метки = { '@user|C': { кто: '@user', код: 'C', свайп: 2 } };
  m.extra.tavernosHudCleared = метки; m.swipe_info[2].extra.tavernosHudCleared = метки;
  m.swipe_info[1].extra.tavernosHudCleared = { '@user|I': { кто: '@user', код: 'I', свайп: 1 } };
  m.swipe_info[0].extra.tavernosHudCleared = { '@user|D': { кто: '@user', код: 'D', свайп: 0 } };
  const м = контекст.chatMetadata = {
    tavernosHudNotice: { броски: [{ кто: 'Олег', ход: 1, свайп: 2 }, { кто: 'Нина', ход: 1, свайп: 0 }], вне: { '1|2|Олег': ['Кир'] } },
    hud_phone_hand: { номер: 1, свайп: 2 },
    hud_flashback: { 'd:в0': 'past' },
  };
  CS.запомнитьНомера();
  m.swipes.splice(0, 1); m.swipe_info.splice(0, 1); m.swipe_id = 1;
  CS.послеУдаленияСвайпа({ messageId: 1, swipeId: 0, newSwipeId: 1 });
  проверить('свайп: «убрано игроком» — на своём варианте (2 → 1), общий объект сдвинут один раз', m.extra.tavernosHudCleared['@user|C'].свайп === 1 && m.swipe_info[0].extra.tavernosHudCleared['@user|I'].свайп === 0, JSON.stringify([m.extra, m.swipe_info]));
  проверить('свайп: кубик на своём варианте, бросок удалённого — ушёл', JSON.stringify(м.tavernosHudNotice.броски.map(б => [б.кто, б.свайп])) === JSON.stringify([['Олег', 1]]) && м.tavernosHudNotice.вне['1|1|Олег'], JSON.stringify(м.tavernosHudNotice));
  проверить('свайп: телефон в руке — на своём варианте', м.hud_phone_hand.свайп === 1);
  проверить('свайп: флешбэк переехал на новую дату первого варианта', м.hud_flashback['d:в1'] === 'past' && !м.hud_flashback['d:в0'], JSON.stringify(м.hud_flashback));
}

// --- Разовая подсказка игрока: удаление выше, свайп её ответа ---------------------
{
  const N = await м('turn-notes.js');
  settings.enableHintButtons = true;
  контекст.chatMetadata = {};
  let т = 0; const с = (is_user, mes) => ({ is_user, mes, send_date: 'н' + (++т), swipe_id: 0 });
  чат = [с(true, 'a'), с(false, 'b'), с(true, 'c'), с(false, 'd'), с(true, 'e')];
  N.добавитьПодсказку('news', 'Злата вернулась в город');
  const первая = N.заметкиХода({ чат, снимок: null, тип: 'normal' }) || '';
  проверить('подсказка: ушла ответу 5', первая.includes('Злата'), первая);
  чат.push(с(false, 'ответ с подсказкой'));
  // Игрок удалил первые реплику и ответ: ответ с подсказкой стал №3.
  удалить(0, 2);
  N.откатПослеУдаления(чат);
  const свайп = N.заметкиХода({ чат, снимок: null, тип: 'swipe' }) || '';
  проверить('подсказка: после удаления выше свайп её ответа снова её получает', свайп.includes('Злата'), JSON.stringify(контекст.chatMetadata.tavernosHudNotes?.подсказки));
}

// --- Новый вариант ответа не наследует сведения прежнего ---------------------------
{
  const m = { mes: 'старый', is_user: false, swipe_id: 1, swipes: ['старый'], swipe_info: [{ send_date: 'в0', extra: { hud_user_chat: ['привет'] } }], extra: { hud_user_chat: ['привет'], hud_versions: ['v'], hud_gens: 2, hud_music: { swipe: 0 }, token_count: 5 } };
  чат = [{ mes: 'p', is_user: true }, m];
  проверить('новый вариант: переписка, версии и счёт генераций прежнего — убраны', CS.новыйВариантБезЧужого(1) && !m.extra.hud_user_chat && !m.extra.hud_versions && !m.extra.hud_gens && m.extra.token_count === 5, JSON.stringify(m.extra));
  проверить('новый вариант: у прежнего варианта его переписка цела', m.swipe_info[0].extra.hud_user_chat[0] === 'привет');
  m.swipe_id = 0; m.extra.hud_user_chat = ['ещё'];
  проверить('свайп на старый вариант — ничего не трогаем', !CS.новыйВариантБезЧужого(1) && m.extra.hud_user_chat[0] === 'ещё');
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
