// hud-manager/tests/player-requests.mjs
//
// Всё, что игрок просит «сообщить модели» (звёздочки ✨, ⚖, приглашения,
// недопонимания, телефон в руке, оплата в «Доме»), доходит ровно до одного
// ответа и всех его свайпов — в каждом режиме HUD: вместе с ответом, отдельным
// запросом, по кнопке, «раз в N», кэш KoboldCpp. Сорвавшаяся генерация просьбу
// не съедает. Идёт через настоящий перехватчик запроса index.js, без модели.
// node tests/player-requests.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let всего = 0, провалов = 0;
const проверить = (что, ок) => { всего++; if (!ок) { провалов++; лог('✗', что); } else лог('✓', что); };
const лог = console.log;

globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, appendChild() {}, append() {}, remove() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], closest: () => null, children: [], isConnected: false }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const слушатели = {}, вставки = {};
const ТИПЫ = { GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped' };
const ctx = {
  chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'чат', mainApi: 'openai', characters: [], saveMetadata() {}, saveMetadataDebounced() {},
  eventSource: { on(и, f) { (слушатели[и] ||= []).push(f); }, once() {}, removeListener() {}, emit() {}, makeLast() {}, makeFirst() {} }, event_types: ТИПЫ,
  setExtensionPrompt(к, т) { вставки[к] = т; },
};
globalThis.SillyTavern = { getContext: () => ctx };
let ушло = '';
globalThis.fetch = async (_url, o) => { if (o?.body) ушло = o.body; return new Response('{}', { status: 200 }); };
console.info = console.warn = console.debug = () => {};
const версия = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const м = (ф) => import(pathToFileURL(path.join(КОРЕНЬ, ф)).href + '?v=' + версия);
await м('index.js');
const { settings } = await м('settings.js');
const N = await м('turn-notes.js'), D = await м('disputes.js'), M = await м('misunderstandings.js'), H = await м('phone-hand.js'), Dl = await м('render/delivery.js');

let час = 9, дата = 0;
const hud = () => JSON.stringify({ sc: { Dt: '10.10.2028', T: `${час++ % 24}:00`.padStart(5, '0') }, us: { N: 'Вера' }, cs: [{ N: 'Глеб', L: 'кухня', Ap: 'М, 30', Tr: 'Вера: 60' }], phn: { ow: 'Глеб', ct: [], wl: { bl: '500 $', cu: '$' } },
  me: { mis: [{ ev: 'письмо от Павла', st: 'wall', v: [{ n: 'Вера', t: 'он скрывает' }, { n: 'Глеб', t: 'она не доверяет' }], tr: 'письмо старое' }] } });
const метка = () => '2028-12-01T10:' + String(Math.floor(дата / 60)).padStart(2, '0') + ':' + String(дата++ % 60).padStart(2, '0');
const ответ = (есть = true) => ({ is_user: false, name: 'Глеб', send_date: метка(), mes: 'Он кивнул.' + (есть ? '\n[HUD]\n' + hud() + '\n[/HUD]' : ''), extra: {} });
const игрок = () => ({ is_user: true, name: 'Вера', send_date: метка(), mes: 'Дальше', extra: {} });

// Запрос ответа в чат: тело, которое ушло бы модели, вместе со вставками Таверны.
async function запрос(тип = 'normal', текстом = false) {
  for (const к of Object.keys(вставки)) delete вставки[к];
  for (const f of слушатели[ТИПЫ.GENERATION_STARTED] || []) await f(тип, {}, false);
  const чат = тип === 'swipe' ? ctx.chat.slice(0, -1) : ctx.chat;
  await window.tavernOSGenerateInterceptor(чат.map(x => ({ ...x })), 100000, () => {}, тип);
  ушло = '';
  const тело = текстом
    ? { prompt: чат.map(x => `${x.name}: ${x.mes}`).join('\n') + '\nГлеб:', max_tokens: 100, temperature: 1 }
    : { messages: чат.map(x => ({ role: x.is_user ? 'user' : 'assistant', content: x.mes })), max_tokens: 100, temperature: 1 };
  await window.fetch(`/api/backends/${текстом ? 'text' : 'chat'}-completions/generate`, { method: 'POST', body: JSON.stringify(тело) });
  for (const f of слушатели[ТИПЫ.GENERATION_ENDED] || []) await f(ctx.chat.length);
  return ушло + '\n' + Object.values(вставки).join('\n');
}

const тут = () => ctx.chat.length - 1;
const ПРОСЬБЫ = {
  'звёздочка «ружьё»': [() => N.добавитьПодсказку('guns', 'МЕТКА-РУЖЬЁ', '', тут()), 'МЕТКА-РУЖЬЁ'],
  'звёздочка «пусть узнает»': [() => N.добавитьПодсказку('pregTell', 'МЕТКА-УЗНАЕТ', '', тут()), 'МЕТКА-УЗНАЕТ'],
  '⚖ правка': [() => D.задатьОснову('сон|Глеб', { что: 'сон', кто: 'Глеб', своё: '8', сказать: 'МЕТКА-СПОР' }), 'МЕТКА-СПОР'],
  'ответ на приглашение': [() => {
    N.подсказки();
    const х = Object.values(ctx.chatMetadata).find(o => o && Array.isArray(o.приглашения));
    х.приглашения.push({ id: 'п1', кто: 'Павел', что: 'МЕТКА-УЖИН', когда: '', дата: null, ждёт: true, индекс: 0 });
    N.ответитьНаПриглашение('п1', 'yes');
  }, 'МЕТКА-УЖИН'],
  'недопонимание «пусть поговорят»': [() => M.записатьДействие('письмо от Павла', 'talk', тут()), 'The player asks: in this reply'],
  'недопонимание «уже поговорили»': [() => M.записатьДействие('письмо от Павла', 'done', тут()), 'have already talked'],
  'взять телефон': [() => H.взятьТелефон(тут(), 'cm'), 'phone in hand now'],
  'счёт «Дома»': [() => Dl.оплатитьДома({ mes: тут(), t: Date.UTC(2028, 9, 10, 9), title: 'Вода', sum: 10, text: 'МЕТКА-СЧЁТ' }), 'МЕТКА-СЧЁТ'],
};
const БАЗА = { enableMemory: true, misList: true, misResolve: 'model', enableHintButtons: true, enablePhone: true, autoInject: true, hudSeparate: false, hudEvery: 1, hudCacheStable: false };
const РЕЖИМЫ = {
  'вместе с ответом': {},
  'отдельным запросом': { autoInject: false, hudSeparate: true },
  'по кнопке': { autoInject: false },
  'кэш KoboldCpp': { hudCacheStable: true, api: 'textgenerationwebui' },
};
let номерЧата = 0;
function новыйЧат() { ctx.chatMetadata = {}; ctx.chatId = 'чат' + номерЧата++; ctx.chat = [ответ(), игрок(), ответ()]; }
const сколько = (т, что) => т.split(что).length - 1;

for (const [режим, { api = 'openai', ...н }] of Object.entries(РЕЖИМЫ)) {
  Object.assign(settings, БАЗА, н);
  ctx.mainApi = api;
  const текстом = api !== 'openai';
  for (const [имя, [нажать, знак]] of Object.entries(ПРОСЬБЫ)) {
    новыйЧат(); нажать();
    const есть = [];
    const шаг = async (тип) => есть.push(сколько(await запрос(тип, текстом), знак));
    ctx.chat.push(игрок()); await шаг('normal');
    ctx.chat.push(ответ()); await шаг('swipe'); await шаг('swipe'); await шаг('continue');
    ctx.chat.push(игрок()); await шаг('normal');
    ctx.chat.push(ответ()); await шаг('swipe');
    проверить(`${режим}: ${имя} — один ответ и его свайпы, по одному разу (${есть})`, есть.join() === '1,1,1,1,0,0');

    новыйЧат(); нажать(); ctx.chat.push(игрок()); await запрос('normal', текстом);
    ctx.chat.push(игрок());
    const после = сколько(await запрос('normal', текстом), знак);
    ctx.chat.push(ответ()); const свайп = сколько(await запрос('swipe', текстом), знак);
    ctx.chat.push(игрок()); const дальше = сколько(await запрос('normal', текстом), знак);
    проверить(`${режим}: ${имя} — ответ сорвался, реплику дописали: дошло и не тянется (${[после, свайп, дальше]})`, после === 1 && свайп === 1 && дальше === 0);
  }
}

// Кэш KoboldCpp: без просьб запрос уходит как есть, с просьбой — меняется только конец.
{
  Object.assign(settings, БАЗА, { hudCacheStable: true }); ctx.mainApi = 'textgenerationwebui';
  новыйЧат(); ctx.chat.push(игрок());
  await запрос('normal', true);
  const без = JSON.parse(ушло).prompt;
  проверить('кэш KoboldCpp: без просьб промпт не тронут', без === ctx.chat.map(x => `${x.name}: ${x.mes}`).join('\n') + '\nГлеб:');
  N.добавитьПодсказку('guns', 'МЕТКА-КЭШ'); await запрос('normal', true);
  const с = JSON.parse(ушло).prompt, начало = без.slice(0, без.lastIndexOf('\nГлеб:'));
  проверить('кэш KoboldCpp: просьба — в конце, история до неё та же, «Глеб:» остаётся последним', с.startsWith(начало) && с.includes('МЕТКА-КЭШ') && с.endsWith('\nГлеб:'));
  ctx.mainApi = 'openai';
}

// «HUD раз в N ответов»: просьбы ждут ответа с HUD — и недопонимания тоже.
{
  Object.assign(settings, БАЗА, { hudEvery: 3 });
  новыйЧат();
  for (const к of ['звёздочка «ружьё»', '⚖ правка', 'ответ на приглашение', 'недопонимание «уже поговорили»']) ПРОСЬБЫ[к][0]();
  const знаки = ['МЕТКА-РУЖЬЁ', 'МЕТКА-СПОР', 'МЕТКА-УЖИН', 'have already talked'], ходы = [];
  for (let i = 0; i < 6; i++) { ctx.chat.push(игрок()); const т = await запрос('normal'); ходы.push(знаки.map(з => сколько(т, з)).join('')); ctx.chat.push(ответ(т.length > 30000)); }
  проверить(`раз в 3 ответа: всё уходит в ближайший ответ с HUD, один раз (${ходы})`, ходы.join() === '0000,0000,1111,0000,0000,0000');
}

// Рассказчик без HUD: просьба с оговоркой, что HUD здесь писать не надо; запрос HUD к этому ответу — те же просьбы.
{
  Object.assign(settings, БАЗА, { autoInject: false, hudSeparate: true });
  новыйЧат(); ПРОСЬБЫ['звёздочка «ружьё»'][0](); ПРОСЬБЫ['⚖ правка'][0](); ПРОСЬБЫ['ответ на приглашение'][0]();
  ctx.chat.push(игрок());
  const т = await запрос('normal');
  проверить('отдельный HUD: рассказчику сказано HUD не писать', /do not write a HUD block/.test(т));
  проверить('отдельный HUD: номер ответа ещё не наступил — запросу HUD прошлого ответа просьб нет', N.просьбыДляHUD({ номер: 2 }) === '');
  ctx.chat.push(ответ(false));
  const д = N.просьбыДляHUD({ номер: 4 });
  проверить('отдельный HUD: запрос HUD к этому ответу получает те же просьбы', /МЕТКА-РУЖЬЁ/.test(д) && /МЕТКА-СПОР/.test(д));
  проверить('отдельный HUD: запрос HUD видит и ответ на приглашение', /accepted Павел's invitation: МЕТКА-УЖИН/.test(д));
  проверить('отдельный HUD: повторный запрос HUD — то же самое, ничего не потрачено', N.просьбыДляHUD({ номер: 4 }) === д);
  ctx.chat.push(игрок());
  const пусто = await запрос('normal');
  проверить('отдельный HUD: дальше ни просьб, ни оговорки', !/МЕТКА-|do not write a HUD block/.test(пусто));
  проверить('отдельный HUD: и плашки над полем ввода больше нет', N.подсказки().length === 0);
}

// Скрытые (/hide) ответы — тоже ответы: просьба прошлого хода не возвращается.
for (const [режим, н] of Object.entries({ 'вместе': {}, 'отдельно': { autoInject: false, hudSeparate: true } })) {
  Object.assign(settings, БАЗА, н);
  новыйЧат(); for (const к of ['звёздочка «ружьё»', '⚖ правка', 'ответ на приглашение', 'взять телефон']) ПРОСЬБЫ[к][0]();
  ctx.chat.push(игрок()); await запрос('normal'); ctx.chat.push(ответ());
  ctx.chat.forEach(x => { x.is_system = true; });
  ctx.chat.push(игрок());
  проверить(`${режим}: прошлые ответы скрыли — просьбы не пришли второй раз`, !/МЕТКА-|phone in hand now/.test(await запрос('normal')));
}

// Прошлые ответы скрыли: и недопонимание с перепиской второй раз не уходят.
{
  Object.assign(settings, БАЗА);
  новыйЧат(); ПРОСЬБЫ['недопонимание «пусть поговорят»'][0]();
  ctx.chat.push(игрок()); await запрос('normal'); ctx.chat.push(ответ());
  ctx.chat.forEach(x => { x.is_system = true; });
  ctx.chat.push(игрок());
  проверить('скрыли прошлые ответы — «пусть поговорят» не повторяется', !/The player asks: in this reply/.test(await запрос('normal')));
  новыйЧат(); ПРОСЬБЫ['взять телефон'][0](); ПРОСЬБЫ['счёт «Дома»'][0]();
  ctx.chat.forEach(x => { x.is_system = true; });
  ctx.chat.push(игрок());
  const т = await запрос('normal');
  проверить('последний ответ скрыт — телефон в руке и оплата на нём всё равно доходят', /phone in hand now/.test(т) && /МЕТКА-СЧЁТ/.test(т));
}

// Вставка рассказчика (/sys) и комментарий (/comment) — не ответ модели.
for (const [что, м] of Object.entries({ '/sys': { is_system: false, extra: { type: 'narrator' } }, '/comment': { is_system: true, extra: { type: 'comment' } } })) {
  const вставка = () => ({ is_user: false, name: 'x', send_date: метка(), mes: 'Наступил вечер.', ...м });
  for (const [режим, н] of Object.entries({ 'вместе': {}, 'отдельно': { autoInject: false, hudSeparate: true } })) {
    Object.assign(settings, БАЗА, н);
    const плохо = { до: [], после: [] };
    for (const [имя, [нажать, знак]] of Object.entries(ПРОСЬБЫ)) {
      новыйЧат(); нажать(); ctx.chat.push(вставка(), игрок());
      if (!(await запрос('normal')).includes(знак)) плохо.до.push(имя);
      ctx.chat.push(вставка(), игрок());
      if (!(await запрос('normal')).includes(знак)) плохо.после.push(имя);
    }
    проверить(`${режим}: ${что} перед репликой просьбу не съедает (${плохо.до})`, !плохо.до.length);
    проверить(`${режим}: ${что} после сорвавшегося ответа просьбу не съедает (${плохо.после})`, !плохо.после.length);
  }
}

// Игрок стёрла сорвавшийся ход целиком и написала заново: номер тот же — просьба с ней.
{
  Object.assign(settings, БАЗА);
  новыйЧат(); ПРОСЬБЫ['звёздочка «ружьё»'][0]();
  ctx.chat.push(игрок()); await запрос('normal'); ctx.chat.pop(); N.откатПослеУдаления(ctx.chat);
  ctx.chat.push(игрок());
  проверить('реплику стёрли и написали заново — просьба доходит', /МЕТКА-РУЖЬЁ/.test(await запрос('normal')));
  ctx.chat.push(ответ()); ctx.chat.pop(); N.откатПослеУдаления(ctx.chat);
  проверить('ответ удалили — следующему говорим снова', /МЕТКА-РУЖЬЁ/.test(await запрос('normal')));
}

// «Перегенерировать»: Таверна удаляет ответ, ждёт обработчики и сразу шлёт запрос.
// Отложенный откат приходил уже после него, и просьба уходила ещё раз — в следующий ответ.
{
  Object.assign(settings, БАЗА);
  const нет = [], снова = [];
  for (const [имя, [нажать, знак]] of Object.entries(ПРОСЬБЫ)) {
    новыйЧат(); нажать();
    ctx.chat.push(игрок()); await запрос('normal'); ctx.chat.push(ответ());
    ctx.chat.pop();
    N.откатПослеУдаления(ctx.chat);
    if (!(await запрос('regenerate')).includes(знак)) нет.push(имя);
    ctx.chat.push(ответ(), игрок());
    if ((await запрос('normal')).includes(знак)) снова.push(имя);
  }
  проверить('откат заметок — сразу на событии удаления, а не после паузы', /MESSAGE_DELETED, \(\) => \{ откатитьЗаметки\(\); setTimeout\(/.test(fs.readFileSync(path.join(КОРЕНЬ, 'index.js'), 'utf8')));
  проверить(`перегенерация: просьба доходит (${нет})`, !нет.length);
  проверить(`после перегенерации просьба не повторяется (${снова})`, !снова.length);
}

// Группа: на реплику отвечают двое. Просьба — первому; перегенерация стирает весь круг — первому снова.
for (const [режим, н] of Object.entries({ 'вместе': {}, 'отдельно': { autoInject: false, hudSeparate: true } })) {
  Object.assign(settings, БАЗА, н);
  const плохо = { второй: [], круг: [], дальше: [] };
  for (const [имя, [нажать, знак]] of Object.entries(ПРОСЬБЫ)) {
    новыйЧат(); нажать();
    ctx.chat.push(игрок()); await запрос('normal'); ctx.chat.push(ответ());
    if ((await запрос('normal')).includes(знак)) плохо.второй.push(имя);
    ctx.chat.push(ответ());
    for (let i = 0; i < 2; i++) { ctx.chat.pop(); N.откатПослеУдаления(ctx.chat); }
    if (!(await запрос('normal')).includes(знак)) плохо.круг.push(имя);
    ctx.chat.push(ответ()); await запрос('normal'); ctx.chat.push(ответ(), игрок());
    if ((await запрос('normal')).includes(знак)) плохо.дальше.push(имя);
  }
  проверить(`группа, ${режим}: второму отвечающему не повторяем (${плохо.второй})`, !плохо.второй.length);
  проверить(`группа, ${режим}: перегенерация круга — просьба снова доходит (${плохо.круг})`, !плохо.круг.length);
  проверить(`группа, ${режим}: в следующем ходе её нет (${плохо.дальше})`, !плохо.дальше.length);
}

// Новый ответ на том же месте (перегенерация, удаление) — проверка полноты идёт заново, а тот же не зацикливается.
{
  const { создатьПроверкуПолноты } = await м('hud-check.js');
  Object.assign(settings, БАЗА, { hudCompleteCheck: 'regen' });
  const чат = [игрок(), { ...ответ(false), gen_started: '2028-12-01T10:00:00.000Z' }]; let раз = 0;
  const п = создатьПроверкуПолноты({ чат: () => чат, перегенерировать: async () => { раз++; return true; } });
  await п.послеОтвета(1, 'normal'); await п.послеОтвета(1, 'normal');
  проверить('один и тот же ответ дособираем один раз', раз === 1);
  чат[1] = { ...чат[1], gen_started: '2028-12-01T10:05:00.000Z' };
  await п.послеОтвета(1, 'normal');
  проверить('перегенерированный ответ без HUD дособираем тоже', раз === 2);
}

// 🔄 HUD у ответа, которому просьбу не говорили, «взять телефон» не тратит.
{
  новыйЧат(); H.взятьТелефон(2, 'cm');
  const п = { номер: 2, цель: 4, чат: ctx.chat, игрок: 'Вера', владелец: 'Глеб' };
  проверить('запрос HUD: не сказанное рассказчику — молчит и не тратится', H.заметкаРуки({ ...п, толькоСказанное: true }) === '' && H.заметкаРуки(п) !== '');
  проверить('запрос HUD: сказанное — повторяет', H.заметкаРуки({ ...п, толькоСказанное: true }) !== '');
}

// Кнопка «уже поговорили»: первый ответ остался без HUD (HUD по кнопке) — поле ставит первый HUD.
{
  Object.assign(settings, БАЗА, { autoInject: false });
  новыйЧат(); ПРОСЬБЫ['недопонимание «уже поговорили»'][0]();
  const h = () => ({ me: { mis: [{ ev: 'письмо от Павла', st: 'wall' }] } });
  const а = h(), б = h(); let считали = 0;
  M.применитьКОтвету(а, 6, () => { считали++; return [2, 6]; });
  M.применитьКОтвету(б, 8, [2, 6, 8]);
  проверить('«уже поговорили»: ставит первый ответ с HUD, дальше — нет', а.me.mis[0].st === 'clear' && б.me.mis[0].st === 'wall');
  ctx.chatMetadata = {};
  M.применитьКОтвету(h(), 6, () => { считали++; return []; });
  проверить('без нажатых кнопок список ответов не считается', считали === 1);
}

// «Ответ за меня» и тихий запрос просьбу не тратят и не получают.
{
  Object.assign(settings, БАЗА, { autoInject: false, hudSeparate: true });
  новыйЧат(); ПРОСЬБЫ['звёздочка «ружьё»'][0](); ctx.chat.push(игрок());
  for (const тип of ['impersonate', 'quiet']) проверить(`${тип}: просьба не уходит`, !/МЕТКА-РУЖЬЁ/.test(await запрос(тип)));
  проверить('после них — уходит в настоящий ответ', /МЕТКА-РУЖЬЁ/.test(await запрос('normal')));
}

// Оплата счёта, когда «В пути», «Еда» и «Товары» выключены: валюта — из кошелька этого HUD.
{
  Object.assign(settings, БАЗА, { phoneAppTrips: false, phoneAppFood: false, phoneAppGoods: false });
  новыйЧат(); ПРОСЬБЫ['счёт «Дома»'][0](); ctx.chat.push(игрок());
  const т = await запрос('normal');
  проверить('без экранов доставки: оплата счёта доходит, сумма в валюте кошелька', /МЕТКА-СЧЁТ/.test(т) && /Wallet: -10 \$/.test(т));
}

лог(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
