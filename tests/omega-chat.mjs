// hud-manager/tests/omega-chat.mjs
//
// 💬 Омегаверс и мужская беременность — свои у чата (omega-chat.js): выбор чата
// поверх общей галки, инструкция и снимок модели, карточки, ручной пол, цена в
// бюджете. Без модели: node tests/omega-chat.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, getAttribute: () => null, appendChild() {}, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
// Два чата, между которыми переходим: у каждого свои метаданные.
let чат = 'А', записей = 0;
const меты = { А: {}, Б: {}, '': {} };
globalThis.SillyTavern = { getContext: () => ({ chat: [], chatMetadata: меты[чат], name1: 'Эмиль', name2: 'Сорен', chatId: чат, getCurrentChatId: () => чат || undefined, saveMetadata() { записей++; return Promise.resolve(); } }) };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings, defaultSettings } = await м('settings.js');
const C = await м('omega-chat.js');
const К = await м('cast.js');
const Г = await м('manual-gender.js');
const P = await м('prompt.js');
const E = await м('prompt-en.js');
const H = await м('hud-snapshot.js');
const Т = await м('token-budget.js');
const З = await м('pinned-fields.js');
const Ж = await м('render/omega-heat.js');
const В = await м('render/phone-widget-list.js');
const Ч = await м('render/character.js');
const О = await м('render/omegaverse.js');
P.подключить({ сверитьРоды() {}, последнийСнимокОбъект() { return null; }, последнийHUDКакЕсть() { return ''; } });
Object.assign(settings, { enableUserBlock: true, enableMemory: true, enablePregnancy: true, enableMenstruation: true, omegaverse: false, menCarry: false, malePairs: false });

let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };
const с = (настройки, f) => { const было = {}; for (const k of Object.keys(настройки)) было[k] = settings[k]; Object.assign(settings, настройки); try { return f(); } finally { Object.assign(settings, было); } };
const в = (имя, f) => { const было = чат; чат = имя; try { return f(); } finally { чат = было; } };
const собрать = (настройки = {}) => с(настройки, () => P.buildDynamicPrompt({ nsfw: true, бой: false }));

// --- Выбор чата ----------------------------------------------------------------
проверить('по умолчанию всё выключено', defaultSettings.omegaverse === false && defaultSettings.menCarry === false && !C.омегаверсВкл() && !C.мужчиныНосят());
проверить('без выбора чат слушается галки', с({ omegaverse: true }, () => C.омегаверсВкл()) && с({ menCarry: true }, () => C.мужчиныНосят()));
проверить('включить в чате А', C.задатьВыборЧата('omega', 'on') && C.омегаверсВкл() && записей === 1 && меты.А.tavernosHudOmega.omega === 'on');
проверить('чат Б не тронут', в('Б', () => !C.омегаверсВкл()) && !('tavernosHudOmega' in меты.Б));
проверить('общая галка не тронута', settings.omegaverse === false);
в('Б', () => C.задатьВыборЧата('omega', 'off'));
проверить('выключен в Б при общей галке', с({ omegaverse: true }, () => в('Б', () => !C.омегаверсВкл()) && C.омегаверсВкл()));
проверить('«как везде» убирает запись целиком', C.задатьВыборЧата('omega', 'auto') && !('tavernosHudOmega' in меты.А) && !C.омегаверсВкл());
{
  C.задатьВыборЧата('omega', 'off'); C.задатьВыборЧата('men', 'on');
  проверить('два выбора живут рядом', меты.А.tavernosHudOmega.omega === 'off' && меты.А.tavernosHudOmega.men === 'on' && с({ omegaverse: true }, () => !C.омегаверсВкл() && C.мужчиныНосят()));
  C.задатьВыборЧата('omega', 'auto');
  проверить('сняли один — второй остался', JSON.stringify(меты.А.tavernosHudOmega) === '{"men":"on"}');
  C.задатьВыборЧата('men', 'auto');
}
проверить('чат не открыт — не пишем', в('', () => !C.задатьВыборЧата('omega', 'on') && !Object.keys(меты['']).length));
проверить('чужое поле не пишем', !C.задатьВыборЧата('что-то', 'on') && !('tavernosHudOmega' in меты.А));
for (const мусор of ['on', 7, [], null, { omega: 'yes', men: 1 }]) {
  меты.А.tavernosHudOmega = мусор;
  проверить(`мусор в метаданных (${JSON.stringify(мусор)}) — как везде`, !C.омегаверсВкл() && !C.мужчиныНосят() && с({ omegaverse: true }, () => C.омегаверсВкл()));
  C.задатьВыборЧата('omega', 'on');
  проверить(`…и выбор поверх мусора пишется`, C.омегаверсВкл() && меты.А.tavernosHudOmega.omega === 'on');
  delete меты.А.tavernosHudOmega;
}
проверить('в омегаверсе «мужчины могут беременеть» не действует', с({ omegaverse: true, menCarry: true }, () => !C.мужчиныНосят()));

// --- Инструкция, снимок, карточки по выбору чата -----------------------------------
const обычная = собрать();
меты.А.tavernosHudOmega = { omega: 'on' };
меты.Б.tavernosHudOmega = { omega: 'off' };
проверить('инструкция чата А — омегаверс при выключенной галке', собрать() === в('', () => собрать({ omegaverse: true })) && собрать().includes('OMEGAVERSE'));
проверить('инструкция чата Б — без омегаверса при включённой галке', в('Б', () => собрать({ omegaverse: true })) === обычная && !обычная.includes('"Ov"'));
const блок = (о) => '[HUD]' + JSON.stringify(о) + '[/HUD]';
const ход = { sc: { T: '10:00', Dt: '05.06.2031', L: 'дом' }, cs: [{ N: 'Тимур', sx: 'м', Ap: 'М, 180 см', C: 'рубашка', Ov: 'ss: omega; sc: мёд', Prg: 'wk: 9; knw: nobody', Mns: 'cyd: 3' }], us: { sx: 'ж', Ap: 'Ж, 165 см', C: 'платье' } };
{
  const сн = (имя, н = {}) => в(имя, () => с(н, () => JSON.stringify(H.собратьСнимок(блок(ход)) || {})));
  проверить('снимок чата А видит Ov', сн('А').includes('"Ov"'));
  проверить('снимок чата Б — нет, хоть галка и стоит', !сн('Б', { omegaverse: true }).includes('"Ov"'));
}
const Тимур = () => ({ 'Имя': 'Тимур', 'Внешность': 'М, 180 см', 'Вторичный пол': 'ss: omega', 'Беременность': 'wk: 9', 'Цикл': 'cyd: 3', 'Послеродовое': 'bf: breast' });
const показ = (о) => К.составДляПоказа({ characters: [о], user: null }).characters[0];
{
  const а = показ(Тимур());
  проверить('карточка чата А: омега-мужчина носит, месячных нет', 'Беременность' in а && 'Послеродовое' in а && !('Цикл' in а));
  const б = в('Б', () => с({ omegaverse: true }, () => показ(Тимур())));
  проверить('карточка чата Б: обычный мужчина', !('Беременность' in б) && !('Цикл' in б), JSON.stringify(б));
}
{
  const пины = {};
  З.закрепить(пины, { кто: 'Тимур', код: 'Ov' }, 'ss: alpha');
  const было = () => { const h = structuredClone(ход); return { тронул: З.применитьЗакреплённое(h, пины), ov: h.cs[0].Ov }; };
  const а = было(), б = в('Б', () => с({ omegaverse: true }, было));
  проверить('закреплённый Ov: в чате А пишется, в чате Б ждёт', а.тронул && /alpha/.test(а.ov) && !б.тронул && б.ov === ход.cs[0].Ov, JSON.stringify([а, б]));
  проверить('заметка о закреплённом Ov — по чату', !!З.заметкаЗакреплённого(пины) && в('Б', () => с({ omegaverse: true }, () => !З.заметкаЗакреплённого(пины))));
}
проверить('виджет течки — по чату', В.виджетДоступен('heat') && в('Б', () => с({ omegaverse: true }, () => !В.виджетДоступен('heat'))));
проверить('календарь течки молчит в чате Б', в('Б', () => с({ omegaverse: true }, () => Ж.скрытыеФактыЖара(ход, Date.UTC(2031, 5, 5), О.видВторичногоПола) === '')));
проверить('течка человека — по чату', в('Б', () => с({ omegaverse: true }, () => Ч.жарЧеловека({ ...Тимур(), __датаСцены: '05.06.2031' }, 'char:Тимур') === null)));

// --- Цена в бюджете -----------------------------------------------------------------
{
  const разбор = () => Т.бюджетИнструкции(({ nsfw, бой }) => P.buildDynamicPrompt({ nsfw, бой })).разделы.find(р => р.ключ === 'omegaverse');
  const свой = разбор(), общий = в('', () => с({ omegaverse: true }, разбор));
  проверить('омегаверс чата виден в бюджете, цена та же', !!свой && !!общий && свой.цена === общий.цена && свой.цена > 0, JSON.stringify([свой, общий]));
  проверить('в чате без омегаверса его в бюджете нет', в('Б', () => с({ omegaverse: true }, () => !разбор())));
  проверить('после замера омегаверс на месте', C.омегаверсВкл());
  проверить('подпись бюджета меняется от выбора чата', Т.подписьБюджета() !== в('', () => Т.подписьБюджета()));
  let упало = false;
  try { C.безОмегаверса(() => { throw new Error('проба'); }); } catch (_) { упало = true; }
  проверить('сборка упала — глушитель снят', упало && C.омегаверсВкл());
}

// --- Мужчины могут беременеть ---------------------------------------------------------
меты.А = { tavernosHudOmega: { omega: 'off', men: 'on' } };
меты.Б = {};
const носят = собрать({ omegaverse: true });
проверить('инструкция: мужчина носит, омегаверса нет', носят.includes('MEN CAN CARRY TOO') && !носят.includes('OMEGAVERSE') && !носят.includes('"Ov"') && !носят.includes('Never on a man'));
проверить('инструкция: Prg мужчины — всегда, месячных нет', носят.includes('A man who carries the baby himself gets it always') && носят.includes('never for a man, whoever he is with, even one who carries a child'));
проверить('без настройки инструкция прежняя', в('Б', () => собрать()) === обычная && обычная.includes('Never on a man: her husband') && !обычная.includes('MEN CAN CARRY'));
проверить('беременность выключена — правила нет', !собрать({ enablePregnancy: false }).includes('MEN CAN CARRY'));
{
  const en = E.промптНаАнглийском(носят);
  const строка = (начало) => en.split('\n').find(l => l.includes(начало)) || '';
  const правило = строка('MEN CAN CARRY TOO'), prg = строка('"Prg": "[pregnancy, ONLY');
  проверить('английская инструкция: правило на месте, без кириллицы', правило.length > 100 && prg.length > 100 && !/[а-яё]/i.test(правило + prg), правило + prg);
}
{
  const us = (т) => т.slice(т.indexOf('"us": {'));
  const пары = us(собрать({ malePairs: true }));
  проверить('мужские пары: у игрока есть Prg, нет Mns и слова «омега»', пары.includes('"Prg": "[pregnancy of {{user}}, ONLY if pregnant') && !пары.includes('"Mns"') && !/omega/i.test(пары), пары.slice(0, 300));
  проверить('мужские пары без настройки — как прежде, без Prg', !us(в('Б', () => собрать({ malePairs: true }))).includes('"Prg"'));
}
{
  const о = показ(Тимур());
  проверить('карточка мужчины: беременность и роды есть, месячных нет', 'Беременность' in о && 'Послеродовое' in о && !('Цикл' in о));
  const б = в('Б', () => показ(Тимур()));
  проверить('в соседнем чате мужчина не беременеет', !('Беременность' in б) && !('Послеродовое' in б) && !('Цикл' in б));
  const Зоя = { 'Имя': 'Зоя', 'Внешность': 'Ж, 165 см', 'Цикл': 'cyd: 3', 'Беременность': 'wk: 4' };
  проверить('женщине ничего не убрали', показ({ ...Зоя }) && 'Цикл' in показ({ ...Зоя }) && 'Беременность' in показ({ ...Зоя }));
  const транс = { 'Имя': 'Лука', 'Внешность': 'М, 170 см', 'Роль': 'трансгендерный мужчина', 'Цикл': 'cyd: 3', 'Беременность': 'wk: 4' };
  проверить('у трансмужчины цикл остаётся', 'Цикл' in показ({ ...транс }));
  проверить('mpreg в теле цикл не открывает', !('Цикл' in показ({ 'Имя': 'Тимур', 'Внешность': 'М, 180 см', 'Роль': 'русал, mpreg', 'Цикл': 'cyd: 3', 'Беременность': 'wk: 4' })));
  const игрок = с({ malePairs: true }, () => К.составДляПоказа({ characters: [], user: { 'Внешность': 'М, 180 см', 'Беременность': 'wk: 4', 'Цикл': 'cyd: 3' } }).user);
  проверить('игрок в мужских парах носит', 'Беременность' in игрок && !('Цикл' in игрок));
  const сн = с({ malePairs: true }, () => H.собратьСнимок(блок({ ...ход, us: { sx: 'м', Ap: 'М, 180 см', Prg: 'wk: 5; knw: nobody', Mns: 'cyd: 3' } })));
  проверить('снимок: беременность игрока и персонажа доходит до модели', /wk: 5/.test(JSON.stringify(сн.us)) && !('Mns' in сн.us), JSON.stringify(сн.us));
  К.составСнимка(сн);
  проверить('снимок персонажа: Prg есть, Mns нет', 'Prg' in сн.cs[0] && !('Mns' in сн.cs[0]) && !('Ov' in сн.cs[0]), JSON.stringify(сн.cs[0]));
}
проверить('безМатки: мужчин без матки нет, по телу — есть', !К.безМатки({ 'Имя': 'Тимур', 'Внешность': 'М, 180 см' }) && К.безМатки({ 'Имя': 'Тимур', 'Внешность': 'М, 180 см' }, { анатомия: true }) && в('Б', () => К.безМатки({ 'Имя': 'Тимур', 'Внешность': 'М, 180 см' })));
// Ручной пол: «м» убирает только месячные.
меты.А.tavernosHudGender = { 'char:Тимур': 'm', user: 'm' };
меты.Б.tavernosHudGender = { 'char:Тимур': 'm' };
{
  const сн = structuredClone(ход);
  Г.применитьРучнойПол(сн);
  проверить('ручной «м»: беременность остаётся, месячные уходят', 'Prg' in сн.cs[0] && !('Mns' in сн.cs[0]));
  const б = structuredClone(ход);
  в('Б', () => Г.применитьРучнойПол(б));
  проверить('ручной «м» в обычном чате убирает и беременность', !('Prg' in б.cs[0]) && !('Mns' in б.cs[0]));
  const строка = Г.полДляМодели();
  проверить('модели: мужчина, но носит — без «омеги»', /is male, and in this story men can carry: he has no periods — omit Mns for him — but he can carry a child, so keep Prg/.test(строка) && !/omega/.test(строка), строка);
  проверить('модели в обычном чате: Prg ему не нужен', /is male\. Omit Mns, Prg and Pp/.test(в('Б', () => Г.полДляМодели())));
  проверить('неНосит — по чату', !Г.неНосит('char:Тимур') && в('Б', () => Г.неНосит('char:Тимур')));
  проверить('ручной «м» по телу — мужчина', К.безМатки({ 'Имя': 'Тимур' }, { анатомия: true }));
}
меты.А = { tavernosHudOmega: { omega: 'on' }, tavernosHudGender: { 'char:Тимур': 'm' } };
{
  const сн = structuredClone(ход); Г.применитьРучнойПол(сн);
  проверить('вернули омегаверс в чате — омега носит, словами про омегу', 'Prg' in сн.cs[0] && (К.составДляПоказа({ characters: [Тимур()], user: null }), / is male and an omega: he has no periods — omit Mns/.test(Г.полДляМодели())), Г.полДляМодели());
}

// --- Никто не спрашивает галку мимо выбора чата -------------------------------------------
{
  const свои = new Set(['omega-chat.js', 'settings-ui.js', 'omega-kinds.js']);
  const мимо = [];
  for (const п of ['', 'render/']) for (const f of fs.readdirSync(ROOT + п)) {
    if (!f.endsWith('.js') || свои.has(f)) continue;
    fs.readFileSync(ROOT + п + f, 'utf8').split('\n').forEach((l, i) => { if (/settings\.(?:omegaverse|menCarry)\b/.test(l) && !/^\s*(?:\/\/|\*)/.test(l)) мимо.push(п + f + ':' + (i + 1)); });
  }
  проверить('settings.omegaverse и menCarry читает только omega-chat.js и панель', !мимо.length, мимо.join(', '));
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
