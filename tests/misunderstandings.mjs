// hud-manager/tests/misunderstandings.mjs
//
// «Недопонимания» (me.mis): разбор пункта, память обновлениями (номер u2,
// изменения поверх прежнего, развязанное живёт один ход), номера снимка,
// коды и схема, кнопки игрока (уже поговорили, замок «вместе со мной»),
// заметки модели — один раз и снова на свайпе, сдвиг номеров после удаления,
// отрисовка и промт. Имена выдуманные. Без модели: node tests/misunderstandings.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, appendChild() {}, setAttribute() {}, getAttribute: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
let чат = [];
const мета = {};
const контекст = { get chat() { return чат; }, chatMetadata: мета, name1: 'Ада', name2: 'Глеб', chatId: 'недопонимания', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const M = await м('misunderstandings.js'), R = await м('render/misunderstandings.js'), X = await м('hud-expand.js');
const C = await м('codes.js'), A = await м('memory-age.js'), Sch = await м('schema.js'), P = await м('prompt.js'), CS = await м('chat-shift.js');
const E = await м('hud-erase.js'), Mem = await м('render/memory.js');
Object.assign(settings, { enableMemory: true, misList: true, misResolve: 'model', hudMemoryDelta: true });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 500)); } else console.log('✓', что); };

const ВЕРА_МАРК = () => ({ ev: 'Вера видела, как Марк обнял у кафе незнакомую девушку', tr: 'Это была его сестра', st: 'tense',
  v: [{ n: 'Вера', b: 'У Марка другая', ok: 'f', fl: 'ревность, обида', why: 'гордость' }, { n: 'Марк', b: 'Вера охладела без причины', ok: 'f', fl: 'растерянность', why: 'не хочет давить' }] });
const ГЛЕБ_АДА = () => ({ ev: 'Глеб не пришёл на выставку Ады', tr: '?', st: 'brew',
  v: [{ n: 'Ада', b: 'Ему всё равно', ok: '?', fl: 'обида' }, { n: 'Глеб', b: 'Она его не звала', ok: 'unknown' }] });

// ── Разбор пункта ──────────────────────────────────────────────────
{
  const п = M.разобратьПункт(ВЕРА_МАРК());
  проверить('разбор: событие, две версии, стадия', п && п.ev.startsWith('Вера видела') && п.v.length === 2 && п.st === 'tense', JSON.stringify(п));
  проверить('разбор: ok t/f/? → yes/no/unk', п.v[0].ok === 'no' && M.разобратьПункт(ГЛЕБ_АДА()).v[0].ok === 'unk' && M.разобратьПункт({ ev: 'x', v: [{ n: 'А', ok: 't' }, { n: 'Б', ok: true }] }).v[1].ok === 'yes');
  проверить('разбор: правда «?» — пусто', M.разобратьПункт(ГЛЕБ_АДА()).tr === '');
  проверить('разбор: длинные ключи модели', M.разобратьПункт({ event: 'Ссора', stage: 'broke', views: [{ name: 'А', belief: 'б', right: 'false' }, { name: 'Б' }] })?.st === 'broke');
  проверить('разбор: без второй стороны — не пункт', M.разобратьПункт({ ev: 'x', v: [{ n: 'А' }] }) === null && M.разобратьПункт({ v: [{ n: 'А' }, { n: 'Б' }] }) === null);
  проверить('разбор: стадии словами', ['clear', 'ready', 'broke', 'edge', 'tense', 'brew'].every(к => M.кодСтадии(к) === к) && M.кодСтадии('resolved') === 'clear' && M.кодСтадии('чтото') === 'brew');
}

// ── Память обновлениями ────────────────────────────────────────────
{
  const прошлый = { sc: {}, cs: [], me: { mis: [ВЕРА_МАРК(), ГЛЕБ_АДА()] } };
  const hud = { sc: {}, cs: [], me: { mis: [{ id: 'u1', st: 'edge', v: [{ n: 'Вера', ok: 't' }] }, { ev: 'Ева решила, что Лев её избегает', v: [{ n: 'Ева', b: 'избегает' }, { n: 'Лев', b: 'занят' }] }] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['mis'] });
  const [а, б, в] = hud.me.mis;
  проверить('обновления: u1 — стадия поверх прежнего, событие и правда на месте', hud.me.mis.length === 3 && а.st === 'edge' && а.ev.startsWith('Вера видела') && а.tr === 'Это была его сестра', JSON.stringify(hud.me.mis));
  проверить('обновления: версия Веры — ok новый, мысль прежняя; Марк не тронут', а.v[0].ok === 't' && а.v[0].b === 'У Марка другая' && а.v[1].b === 'Вера охладела без причины', JSON.stringify(а.v));
  проверить('обновления: прежнее без правок остаётся, новое — в конце', б.ev.startsWith('Глеб') && в.ev.startsWith('Ева'));
  проверить('обновления: id из ответа не остаётся в пункте', !('id' in а), JSON.stringify(а));
}
{
  const прошлый = { sc: {}, cs: [], me: { mis: [ВЕРА_МАРК(), ГЛЕБ_АДА()] } };
  const hud = { sc: {}, cs: [], me: { mis: ['- [u1]'] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['mis'] });
  проверить('обновления: «- [u1]» убирает первое', hud.me.mis.length === 1 && hud.me.mis[0].ev.startsWith('Глеб'), JSON.stringify(hud.me.mis));
}
{
  const прошлый = { sc: {}, cs: [], me: { mis: [ВЕРА_МАРК(), ГЛЕБ_АДА()] } };
  const hud = { sc: {}, cs: [], me: { mis: [{ id: 'u2', st: 'clear', how: 'поговорили на кухне' }] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['mis'] });
  проверить('развязано: в своём ходу видно', hud.me.mis.length === 2 && hud.me.mis[1].st === 'clear' && hud.me.mis[1].how === 'поговорили на кухне', JSON.stringify(hud.me.mis));
  const дальше = { sc: {}, cs: [], me: { mis: [] } };
  X.развернутьКраткое(дальше, [hud], { память: ['mis'] });
  проверить('развязано: следующий ход — уже нет', дальше.me.mis.length === 1 && дальше.me.mis[0].ev.startsWith('Вера'), JSON.stringify(дальше.me.mis));
}
{
  const прошлый = { sc: {}, cs: [], me: { mis: [ВЕРА_МАРК()] } };
  const hud = { sc: {}, cs: [], me: { mis: [{ id: 'u1', st: 'nc', fl: 'nc', v: [{ n: 'Марк', fl: 'nc', why: 'боится' }] }] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['mis'] });
  const п = hud.me.mis[0];
  проверить('обновления: «nc» не затирает прежнее', п.st === 'tense' && п.v[1].fl === 'растерянность' && п.v[1].why === 'боится', JSON.stringify(п));
}

// ── Номера снимка ─────────────────────────────────────────────────
{
  const снимок = { sc: {}, me: { mis: [ВЕРА_МАРК(), ГЛЕБ_АДА()] } };
  A.пометитьПамятьСнимка(снимок, []);
  проверить('снимок: номера u1, u2', снимок.me.mis[0].id === 'u1' && снимок.me.mis[1].id === 'u2', JSON.stringify(снимок.me.mis.map(x => x.id)));
}

// ── Коды и схема ──────────────────────────────────────────────────
{
  const к = { me: { mis: [ВЕРА_МАРК(), { ev: 'nc', v: [] }] } };
  C.развернутьКоды(к);
  проверить('коды: mis → misunderstandings, вложенные ключи короткие', Array.isArray(к.memory?.misunderstandings) && к.memory.misunderstandings[0].ev && к.memory.misunderstandings[0].v[0].n === 'Вера', JSON.stringify(к));
  C.безNCвПамяти(к.memory);
  проверить('коды: «nc» вместо события — не пункт', к.memory.misunderstandings.length === 1);
  C.свернутьКоды(к);
  проверить('коды: обратно — mis', Array.isArray(к.me?.mis) && к.me.mis.length === 1, JSON.stringify(Object.keys(к.me || {})));
  const д = Sch.normalizeJSONData({ sc: {}, cs: [], me: { mis: [ВЕРА_МАРК(), 'мусор'] } });
  проверить('схема: недопонимания в памяти, мусор убран', Array.isArray(д.memory.misunderstandings) && д.memory.misunderstandings.length === 1, JSON.stringify(д.memory.misunderstandings));
  const дР = Sch.normalizeJSONData({ sc: {}, cs: [], memory: { 'недопонимания': [ГЛЕБ_АДА()] } });
  проверить('схема: русское имя раздела', дР.memory.misunderstandings?.length === 1);
}

// ── Кнопки игрока ─────────────────────────────────────────────────
const сообщение = (i, user) => ({ is_user: user, mes: 'x', send_date: 'd' + i });
const чатИз = (n) => Array.from({ length: n }, (_, i) => сообщение(i, i % 2 === 1));   // 0,2,4… — ответы модели
{
  чат = чатИз(7);
  delete мета[M.КЛЮЧ_МЕТА];
  const ев = ВЕРА_МАРК().ev;
  M.записатьДействие(ев, 'done', 4);
  проверить('кнопка: запись в метаданных чата', мета[M.КЛЮЧ_МЕТА]?.д?.length === 1);
  проверить('кнопка: ключ без регистра и знаков', !!M.действиеДля(ев.toUpperCase() + '!!', 'done', 6));
  const ход6 = { me: { mis: [ВЕРА_МАРК(), ГЛЕБ_АДА()] } };
  проверить('уже поговорили: следующий ответ — развязано', M.применитьКОтвету(ход6, 6) && ход6.me.mis[0].st === 'clear' && ход6.me.mis[0].pl === 1 && ход6.me.mis[1].st === 'brew', JSON.stringify(ход6.me.mis));
  const ход4 = { me: { mis: [ВЕРА_МАРК()] } };
  проверить('уже поговорили: на ходе самой кнопки — ничего', !M.применитьКОтвету(ход4, 4) && ход4.me.mis[0].st === 'tense');
  чат = чатИз(9);
  const ход8 = { me: { mis: [ВЕРА_МАРК()] } };
  проверить('уже поговорили: через ответ — уже не трогает (событие вернулось в сюжет)', !M.применитьКОтвету(ход8, 8) && ход8.me.mis[0].st === 'tense');
  M.снятьДействие(ев, 'done');
  проверить('кнопка «Вернуть» снимает запись', !M.действиеДля(ев, 'done', 99));
}
{
  чат = чатИз(7);
  delete мета[M.КЛЮЧ_МЕТА];
  settings.misResolve = 'together';
  const ход = { me: { mis: [{ ...ВЕРА_МАРК(), st: 'clear' }] } };
  проверить('вместе со мной: развязку модели HUD держит как «хотят объясниться»', M.применитьКОтвету(ход, 6) && ход.me.mis[0].st === 'ready');
  M.записатьДействие(ВЕРА_МАРК().ev, 'allow', 4);
  const ход2 = { me: { mis: [{ ...ВЕРА_МАРК(), st: 'clear' }] } };
  проверить('вместе со мной: после «Разрешить развязку» — развязано', !M.применитьКОтвету(ход2, 6) && ход2.me.mis[0].st === 'clear');
  settings.misResolve = 'model';
  const ход3 = { me: { mis: [{ ...ГЛЕБ_АДА(), st: 'clear' }] } };
  проверить('модель сама: развязку не трогаем', !M.применитьКОтвету(ход3, 6) && ход3.me.mis[0].st === 'clear');
}
{
  // Заметка «пусть поговорят»: один раз, свайп того ответа — снова.
  delete мета[M.КЛЮЧ_МЕТА];
  const пункты = M.разобратьСписок([ВЕРА_МАРК(), ГЛЕБ_АДА()]);
  M.записатьДействие(ВЕРА_МАРК().ev, 'talk', 4);
  const новый = M.заметкиМодели(пункты, 6, [0, 2, 4]);
  проверить('заметка: новый ответ получает просьбу', новый.includes('The player asks') && новый.includes('Вера and Марк') && !новый.includes('Глеб'), новый);
  проверить('заметка: свайп того же ответа — снова', M.заметкиМодели(пункты, 6, [0, 2, 4, 6]).includes('The player asks'));
  проверить('заметка: следующий ответ — уже нет', M.заметкиМодели(пункты, 8, [0, 2, 4, 6]) === '');
  проверить('заметка: до кнопки — нет', M.заметкиМодели(пункты, 4, [0, 2, 4]) === '');
  settings.misList = false;
  проверить('заметка: галка выключена — пусто', M.заметкиМодели(пункты, 6, [0, 2, 4]) === '');
  settings.misList = true;
}
{
  // Удалили два сообщения выше кнопки — запись едет за своим ходом.
  чат = чатИз(9);
  delete мета[M.КЛЮЧ_МЕТА];
  M.записатьДействие(ВЕРА_МАРК().ev, 'talk', 6);
  CS.запомнитьНомера(); чат.splice(1, 2); CS.послеУдаленияНомера();
  проверить('сдвиг: удалили выше — номер хода кнопки −2', M.действия()[0]?.ход === 4, JSON.stringify(M.действия()));
  CS.запомнитьНомера(); чат.splice(4, 1); CS.послеУдаленияНомера();
  проверить('сдвиг: удалили сам ход — ближайший выше', M.действия()[0]?.ход === 3, JSON.stringify(M.действия()));
}

// ── Ревизия: пересказ события, разрешение, кнопки на следующей карточке ──
{
  чат = чатИз(9);
  delete мета[M.КЛЮЧ_МЕТА];
  // Модель переписала список целиком и чуть иначе пересказала событие.
  M.записатьДействие('Вера видела, как Марк обнял у кафе незнакомую девушку', 'done', 4);
  const ход6 = { me: { mis: [{ ...ВЕРА_МАРК(), ev: 'Вера видела, как Марк обнял возле кафе незнакомую девушку' }] } };
  проверить('пересказ события: кнопка не теряется', M.применитьКОтвету(ход6, 6) && ход6.me.mis[0].st === 'clear', JSON.stringify(ход6.me.mis[0]));
  проверить('пересказ: другое событие не цепляется', !M.действиеДля('Глеб не пришёл на выставку Ады', 'done', 6) && !M.тотЖеКлюч('глеб не пришел', 'глеб пришел'));
  проверить('пересказ: точный ключ главнее похожего', (() => { M.записатьДействие('Ада видела Глеба в баре с другом', 'talk', 2); M.записатьДействие('Ада видела Глеба в баре с другой', 'talk', 4); return M.действиеДля('Ада видела Глеба в баре с другой', 'talk', 9)?.ход === 4; })());
  // В памяти обновлениями модель не переписывает событие пункта.
  const прошлый = { sc: {}, cs: [], me: { mis: [ВЕРА_МАРК()] } };
  const hud = { sc: {}, cs: [], me: { mis: [{ id: 'u1', ev: 'Вера застала Марка с другой', st: 'edge' }] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['mis'] });
  проверить('обновления: событие остаётся прежним, стадия новая', hud.me.mis[0].ev === ВЕРА_МАРК().ev && hud.me.mis[0].st === 'edge', JSON.stringify(hud.me.mis[0]));
  const дальше = { sc: {}, cs: [], me: { mis: [] } };
  X.развернутьКраткое(дальше, [{ sc: {}, cs: [], me: { mis: [{ ...ВЕРА_МАРК(), st: 'развязано' }] } }], { память: ['mis'] });
  проверить('развязано по-русски: следующий ход — уже нет', дальше.me.mis.length === 0, JSON.stringify(дальше.me.mis));
}
{
  // «Пусть поговорят» и «Уже поговорили» видны только на своей карточке;
  // «Разрешить развязку» — и дальше, и напоминается модели каждый ход.
  чат = чатИз(9);
  delete мета[M.КЛЮЧ_МЕТА];
  M.записатьДействие(ВЕРА_МАРК().ev, 'talk', 4);
  M.записатьДействие(ГЛЕБ_АДА().ev, 'done', 4);
  const на4 = R.блокНедопониманий([ВЕРА_МАРК(), ГЛЕБ_АДА()], { ход: 4, последний: true, uid: 't' });
  проверить('своя карточка: «Вы попросили» и «Вернуть»', на4.includes('Вы попросили') && на4.includes('data-hud-mis="undo-done"'));
  const на6 = R.блокНедопониманий([ВЕРА_МАРК(), { ...ГЛЕБ_АДА(), st: 'clear', pl: 1 }], { ход: 6, последний: true, uid: 't' });
  проверить('следующая карточка: просьба уже ушла — снова кнопка, без «Вернуть»', !на6.includes('Вы попросили') && на6.includes('data-hud-mis="talk"') && !на6.includes('undo-done') && на6.includes('отметили вы'), на6.slice(0, 200));
  settings.misResolve = 'together';
  M.записатьДействие(ВЕРА_МАРК().ev, 'allow', 4);
  const пункты = M.разобратьСписок([ВЕРА_МАРК()]);
  проверить('разрешение: напоминается и через ход', M.заметкиМодели(пункты, 8, [0, 2, 4, 6]).includes('The player allows'));
  const разр6 = R.блокНедопониманий([ВЕРА_МАРК()], { ход: 6, последний: true, uid: 't' });
  проверить('разрешение: видно и на следующей карточке', разр6.includes('Развязка разрешена') && разр6.includes('undo-allow'));
  settings.misResolve = 'model';
  проверить('разрешение: в режиме «модель сама» не шлётся', !M.заметкиМодели(пункты, 8, [0, 2, 4, 6]).includes('The player allows'));
  const два = R.блокНедопониманий([ВЕРА_МАРК(), { ...ВЕРА_МАРК(), tr: 'другое' }], { ход: 6, uid: 'z' });
  const иды = [...два.matchAll(/ id="(hud-mis-z-[^"]+)"/g)].map(x => x[1]);
  проверить('вид: id раскрытия разные даже у похожих событий', иды.length === 2 && иды[0] !== иды[1], JSON.stringify(иды));
  const BE = await м('block-edit.js');
  проверить('правка ✎: у недопонимания своя форма, без кодов', BE.формаЗначения(['me', 'mis', 0], ВЕРА_МАРК()).вид === 'недопонимание' && BE.формаЗначения(['me', 'sec', 0], { f: 'x' }).вид === 'секрет');
  const форма = fs.readFileSync(ROOT + 'block-edit-ui.js', 'utf8');
  проверить('правка ✎: стадия и «прав ли» — плашками выбора', /плашкиВыбора\(СТАДИИ_НЕДОПОНИМАНИЯ/.test(форма) && /плашкиВыбора\(ПРАВ_ЛИ/.test(форма) && /case 'недопонимание'/.test(форма));
  const код = fs.readFileSync(ROOT + 'render/misunderstandings.js', 'utf8');
  проверить('панель сбоку: кнопки находят своё сообщение через .hud-side-mes', код.includes("closest('.mes, .hud-side-mes')"));
}

// ── Отрисовка ─────────────────────────────────────────────────────
{
  чат = чатИз(7);
  delete мета[M.КЛЮЧ_МЕТА];
  const сырой = [ГЛЕБ_АДА(), ВЕРА_МАРК(), { ...ВЕРА_МАРК(), ev: 'Старое, уже развязано', st: 'clear', how: 'объяснились' }];
  const html = R.блокНедопониманий(сырой, { ход: 6, последний: true, uid: 't' });
  const порядок = [...html.matchAll(/class="hud-mis-event">([^<]+)</g)].map(x => x[1]);
  проверить('вид: неразвязанные сверху, новые первыми, развязанное — вниз', порядок[0].startsWith('Вера') && порядок[1].startsWith('Глеб') && порядок[2].startsWith('Старое'), JSON.stringify(порядок));
  проверить('вид: стадии стены', /data-st="2"/.test(html) && /data-st="1"/.test(html) && /data-st="5"/.test(html));
  проверить('вид: кнопки игрока у последнего хода', html.includes('data-hud-mis="talk"') && html.includes('data-hud-mis="done"') && !html.includes('data-hud-mis="allow"'));
  проверить('вид: правда под шторкой, неизвестная — словами', html.includes('is-veiled') && html.includes('Сюжет её ещё не открыл'));
  const старый = R.блокНедопониманий(сырой, { ход: 2, последний: false, uid: 't' });
  проверить('вид: старый ход — без кнопок', !старый.includes('data-hud-mis="talk"') && !старый.includes('data-hud-mis="done"'));
  M.записатьДействие(ВЕРА_МАРК().ev, 'done', 6);
  const послеКнопки = R.блокНедопониманий([ВЕРА_МАРК()], { ход: 6, последний: true, uid: 't' });
  проверить('вид: «Уже поговорили» — стена рухнула, «Вернуть»', /data-st="5"/.test(послеКнопки) && послеКнопки.includes('Вы отметили') && послеКнопки.includes('data-hud-mis="undo-done"'));
  settings.misResolve = 'together';
  const замок = R.блокНедопониманий([{ ...ГЛЕБ_АДА(), st: 'ready' }], { ход: 6, последний: true, uid: 't' });
  проверить('вид: вместе со мной — «Хотят объясниться» и «Разрешить развязку»', замок.includes('Хотят объясниться') && замок.includes('data-hud-mis="allow"') && замок.includes('is-main'));
  settings.misResolve = 'model';
  const ехидно = R.блокНедопониманий([{ ...ВЕРА_МАРК(), ev: '<img src=x onerror=alert(1)>' }], { ход: 6, last: true });
  проверить('вид: текст модели экранирован', !ехидно.includes('<img'));
  const память = Mem.buildMemoryHTML({ misunderstandings: [ВЕРА_МАРК()] }, 'mem', true, {}, { ход: 6, последнийХод: true });
  проверить('Память: ряд «Недопонимания» с корзиной', память.includes('hud-mis-row') && память.includes('data-hud-erase="misunderstandings"'));
  settings.misList = false;
  проверить('Память: галка выключена — ряда нет', !Mem.buildMemoryHTML({ misunderstandings: [ВЕРА_МАРК()] }, 'mem', true, {}, {}).includes('hud-mis-row'));
  settings.misList = true;
}

// ── Удаление из HUD ───────────────────────────────────────────────
{
  проверить('удаление: пункты по событию', JSON.stringify(E.пунктыHUD({ me: { mis: [ВЕРА_МАРК()] } }, 'misunderstandings')) === JSON.stringify([ВЕРА_МАРК().ev]));
}

// ── Промт ─────────────────────────────────────────────────────────
{
  P.подключить({ сверитьРоды() {}, последнийСнимокОбъект: () => null, последнийHUDКакЕсть: () => null });
  const есть = P.buildDynamicPrompt({ cacheStable: true });
  проверить('промт: схема mis и правило стадий', есть.includes('"mis": [') && есть.includes('broke — an open fight happened'));
  проверить('промт: модель сама — может развязать', есть.includes('they truly talked it out in this reply') && !есть.includes('THE PLAYER DECIDES'));
  settings.misResolve = 'together';
  const замок = P.buildDynamicPrompt({ cacheStable: true });
  проверить('промт: вместе со мной — модель не развязывает сама', замок.includes('THE PLAYER DECIDES') && замок.includes('brew | tense | edge | broke | ready | clear'));
  settings.misResolve = 'model';
  проверить('промт: обновления — пример {"id": "u2"…}', есть.includes('{"id": "u2", "st": "edge"}'));
  settings.misList = false;
  const нет = P.buildDynamicPrompt({ cacheStable: true });
  проверить('промт: галка выключена — ни схемы, ни правила', !нет.includes('"mis": [') && !нет.includes('misunderstandings in mis'));
  settings.misList = true;
  settings.fieldsOff = ['me.mis.tr'];
  const безПравды = P.buildDynamicPrompt({ cacheStable: true });
  проверить('промт: глубокая настройка вырезает «правду»', безПравды.includes('"mis": [') && !безПравды.includes('"tr": "[the truth behind it'));
  settings.fieldsOff = [];
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
if (провалов) process.exit(1);
