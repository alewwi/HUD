// hud-manager/tests/phone-depth.mjs
//
// «Сообщений чата для телефона» (settings.phoneTurns, render/phone-depth.js):
// одно число на телефон персонажа и игрока и на все приложения. Пусто — как
// раньше. Всё выдумано. Без модели: node tests/phone-depth.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, getAttribute: () => null, appendChild() {}, append() {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, set textContent(v) { t = String(v ?? ''); }, get textContent() { return t; }, get innerHTML() { return t; }, set innerHTML(v) { t = v; }, get value() { return t; }, set value(v) { t = v; } }; };
const события = [];
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {}, removeEventListener() {}, dispatchEvent(e) { события.push(e.type); } };
globalThis.addEventListener = () => {};
const чат = [];
const контекст = { chat: чат, chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'глубина' };
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const D = await м('render/phone-depth.js'), C = await м('render/carryover.js'), Pr = await м('hud-parser.js'), Sc = await м('schema.js'), B = await м('hud-block.js'), LL = await м('render/long-list.js'), Apps = await м('render/phone-apps.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };

// --- Чат в 520 сообщений: в каждом ответе своя строка везде --------------------
const ВСЕГО = 520, два = (n) => String(n).padStart(2, '0');
const дата = (n) => { const д = new Date(Date.UTC(2026, 0, 5) + Math.floor(n / 4) * 86400000); return `${два(д.getUTCDate())}.${два(д.getUTCMonth() + 1)}.${д.getUTCFullYear()}`; };
// Слова разные целиком: похожие строки склейка справедливо считала бы одной.
const слова = ['якорь', 'берёза', 'вагон', 'гитара', 'домино', 'ёлка', 'жираф', 'зонтик', 'иголка', 'кактус', 'лимон', 'маяк', 'ножницы', 'облако', 'пуговица', 'радуга', 'самовар', 'тыква', 'утюг', 'флейта'];
const метка = (n) => `${слова[n % 20]} ${слова[Math.floor(n / 20) % 20]} номер ${n}`;
const телефон = (n, кто) => ({
  ow: кто, bt: '80',
  ct: [{ n: `Знакомый${n}${кто}`, nte: `роль ${метка(n)}` }],
  nb: [{ ti: `${метка(n)} ${кто}`, tx: `заметка ${метка(n)}` }],
  gl: [{ ti: `${метка(n)} ${кто}`, dsc: `снимок ${метка(n)}` }],
  mp: [{ pl: `${метка(n)} ${кто}`, nt: 'место' }],
  cl: [{ dt: дата(n), ti: `${метка(n)} ${кто}`, tm: '12:00' }],
  sq: [`${метка(n)} ${кто}`],
});
const ход = (n) => ({
  sc: { Dt: дата(n), T: `${два(9 + (n % 4) * 3)}:00`, L: 'Дом' },
  us: { N: 'Вера', L: 'Дом' }, cs: [{ N: 'Глеб', L: 'Дом' }],
  wd: { rm: [`слух ${метка(n)}`], com: [`речь ${метка(n)}`] },
  me: { fct: [`важное ${метка(n)}`] },
  cm: { 'Артём Волк': { ms: [`Артём Волк: письмо ${метка(n)} | ${два(9 + (n % 4) * 3)}:05 | Unread`] } },
  phn: телефон(n, 'Глеб'),
  phx: { cm: { 'Павел': { ms: [`Павел: весть ${метка(n)} | ${два(9 + (n % 4) * 3)}:10 | Read`] } }, phn: телефон(n, 'Вера') },
});
for (let i = 0; i < ВСЕГО; i++) чат.push(i % 2 ? { is_user: false, mes: `Ответ ${i}.\n[HUD]\n${JSON.stringify(ход((i - 1) / 2))}\n[/HUD]` } : { is_user: true, mes: `Реплика ${i}` });
const ОТВЕТОВ = ВСЕГО / 2;
Object.assign(settings, { enableMemory: true, enablePhone: true, enableWorld: true, enableIntercepts: true, enableUserBlock: true, carryOver: true, carryTurns: 20, carryMaxItems: 30, carryMaxMessages: 60, phoneOwner: 'both', phoneWhenCharAway: 'both' });
const собрать = (i, опции) => C.mergeCarryOver(Sc.normalizeJSONData(Pr.parseHUDComplex(B.extractHudBlock(чат[i].mes))), { getAttribute: (к) => (к === 'mesid' ? String(i) : null) }, опции);
const сообщений = (д, кто) => ((д.chatsMap || {})[кто] || { messages: [] }).messages;
const последний = ВСЕГО - 1;

// --- По умолчанию — как раньше ------------------------------------------------------
проверить('по умолчанию числа нет', settings.phoneTurns === null && !D.телефонСвоимЧислом() && D.глубинаТелефона() === 20);
const обычный = собрать(последний);
проверить('по умолчанию — двадцать сообщений назад: одиннадцать ответов', сообщений(обычный, 'Артём Волк').length === 11, сообщений(обычный, 'Артём Волк').length);
проверить('непрочитанные по умолчанию остаются непрочитанными', сообщений(обычный, 'Артём Волк').every(с => /Unread/.test(с)));
settings.carryTurns = 200;
проверить('по умолчанию пределы списков действуют', собрать(последний).phone.notes.length === 30 && сообщений(собрать(последний), 'Артём Волк').length === 60);
settings.carryTurns = 20;

// --- Своё число: прогрев, потом весь чат ------------------------------------------------
settings.phoneTurns = 1000;
const холодный = собрать(последний);
проверить('до прогрева карточка не разбирает сотни ходов сама', сообщений(холодный, 'Артём Волк').length < ОТВЕТОВ);
проверить('прогрев добавил дальние ходы', await C.прогретьТелефон(чат) >= 0);
проверить('и сказал карточкам перерисоваться', события.includes('hud:phone-warm'), события);
const весь = собрать(последний);
const полон = (имя, список, вид = (x) => JSON.stringify(x)) => {
  const т = (список || []).map(вид).join('\n');
  проверить(`${имя}: от первого до последнего`, (список || []).length === ОТВЕТОВ && т.includes('номер 0') && т.includes('номер 130') && т.includes(`номер ${ОТВЕТОВ - 1}`), (список || []).length);
};
полон('переписка персонажа', сообщений(весь, 'Артём Волк'));
полон('заметки', весь.phone.notes); полон('галерея', весь.phone.gallery); полон('карты', весь.phone.maps);
полон('календарь', весь.phone.calendar); полон('поиск', весь.phone.search);
полон('слухи', весь.phone.rumors); полон('городская лента', весь.phone.cityTalk);
проверить('контакты — все', весь.phone.contacts.filter(к => /Знакомый/.test(к.name || к['Имя'])).length === ОТВЕТОВ, весь.phone.contacts.length);
const второй = весь.phone2;
проверить('телефон игрока: переписка — вся', второй && второй.chatsMap['Павел'].messages.length === ОТВЕТОВ, второй && второй.chatsMap['Павел'].messages.length);
for (const [имя, поле] of [['заметки', 'notes'], ['галерея', 'gallery'], ['карты', 'maps'], ['календарь', 'calendar'], ['поиск', 'search']]) полон('телефон игрока: ' + имя, второй.phone[поле]);
проверить('чужого в телефонах нет', !JSON.stringify(весь.phone.notes).includes('Вера') && !JSON.stringify(второй.phone.notes).includes('Глеб'));
const непрочитано = сообщений(весь, 'Артём Волк').filter(с => /Unread/.test(с)).length;
проверить('старые непрочитанные не звенят: только из «Ходов назад»', непрочитано === 11, непрочитано);
проверить('память — по-прежнему по «Ходов назад»', JSON.stringify(весь.memory) === JSON.stringify(обычный.memory));
проверить('мелко — как без своего числа: для запросов к модели', JSON.stringify(собрать(последний, { мелко: true })) === JSON.stringify(обычный));
проверить('повторная сборка — то же самое', JSON.stringify(собрать(последний)) === JSON.stringify(весь));

// --- Ровно столько, сколько вписано -------------------------------------------------------
settings.phoneTurns = 100;
проверить('100 сообщений — 51 ответ', сообщений(собрать(последний), 'Артём Волк').length === 51, сообщений(собрать(последний), 'Артём Волк').length);
settings.phoneTurns = 0;
проверить('0 — только последний HUD', сообщений(собрать(последний), 'Артём Волк').length === 1 && собрать(последний).phone.notes.length === 1);
проверить('0 у телефона память не трогает', JSON.stringify(собрать(последний).memory) === JSON.stringify(обычный.memory));
settings.phoneTurns = 1000; settings.carryOver = false;
проверить('«Держать списки» выключено — телефон со своим числом собирается', сообщений(собрать(последний), 'Артём Волк').length === ОТВЕТОВ, сообщений(собрать(последний), 'Артём Волк').length);
settings.carryOver = true;
проверить('карточка из середины чата не видит будущего', сообщений(собрать(201), 'Артём Волк').length === 101 && !JSON.stringify(собрать(201).phone).includes('номер 101"'), сообщений(собрать(201), 'Артём Волк').length);

// --- Правка старого сообщения видна сразу ----------------------------------------------------
{
  const было = чат[41].mes;
  чат[41].mes = было.replace(/письмо [^|]+\|/, 'письмо переписано игроком |');
  проверить('правка старого хода доходит до телефона', JSON.stringify(сообщений(собрать(последний), 'Артём Волк')).includes('переписано игроком'));
  чат[41].mes = было;
  const удалено = чат.splice(40, 2);
  проверить('удалённый ход из телефона уходит', !сообщений(собрать(чат.length - 1), 'Артём Волк').some(с => с.includes('номер 20 ')) && сообщений(собрать(чат.length - 1), 'Артём Волк').length === ОТВЕТОВ - 1, сообщений(собрать(чат.length - 1), 'Артём Волк').length);
  чат.splice(40, 0, ...удалено);
}

// --- Экран: порциями, но целиком --------------------------------------------------------------
{
  const пункты = Array.from({ length: 260 }, (_, i) => `<i>${i}</i>`);
  const п = LL.порциями(пункты);
  проверить('список порциями: все пункты в разметке, кнопка одна', пункты.every(x => п.тело.includes(x)) && п.класс.includes('hud-longlist') && (п.тело.match(/hud-more-btn/g) || []).length === 1);
  проверить('короткий список — как был', LL.порциями(пункты.slice(0, 30)).тело === пункты.slice(0, 30).join('') && LL.порциями(пункты.slice(0, 30)).класс === '');
  let html = ''; const границы = [];
  for (let i = 0; i < 260; i++) { границы.push(html.length); html += `<p>${i}</p>`; }
  const л = LL.длиннаяЛента(html, границы), видно = л.slice(л.indexOf('</div>'));
  проверить('переписка: последние видны, ранние лежат над ними порциями', видно.includes('<p>259</p>') && видно.includes('<p>200</p>') && !видно.includes('<p>199</p>'));
  const изПорций = [...л.matchAll(/<template[^>]*data-n="(\d+)"[^>]*>(.*?)<\/template>/g)];
  проверить('порции целы и по порядку, число на кнопке верное', изПорций.map(x => x[2]).join('') === html.slice(0, границы[200]) && изПорций.reduce((с, x) => с + Number(x[1]), 0) === 200 && л.includes('<b>200</b>'));
  проверить('короткая переписка — как была', LL.длиннаяЛента('<p>1</p>', [0]) === '<p>1</p>');
  const карта = Apps.buildMapsApp(весь.phone.maps, '', 'u1');
  проверить('«Карты»: места списком все, булавок — двенадцать', (карта.match(/class="hud-pm-row/g) || []).length === ОТВЕТОВ && (карта.match(/class="hud-pm-pin/g) || []).length === 12, [(карта.match(/class="hud-pm-row/g) || []).length, (карта.match(/class="hud-pm-pin/g) || []).length]);
  settings.phoneTurns = null;
  проверить('«Карты» по умолчанию — двенадцать, как раньше', (Apps.buildMapsApp(весь.phone.maps, '', 'u1').match(/class="hud-pm-row/g) || []).length === 12);
}
проверить('цель правки в телефоне', D.цельТелефона({ переписки: ['cm'] }) && D.цельТелефона({ список: ['phx', 'phn', 'nb'] }) && D.цельТелефона({ список: ['wd', 'rm'] }) && !D.цельТелефона({ переписки: ['tp'] }) && !D.цельТелефона({ список: ['me', 'sec'] }) && !D.цельТелефона({ кто: 'Вера', убрать: [] }));

// Карандаш на записи из дальнего хода: та самая, а не похожая, и так глубоко, как показывает телефон.
{
  const ver = JSON.parse((await import('fs')).readFileSync(new URL('../manifest.json', import.meta.url), 'utf8')).version;
  const { дословно } = await import(new URL('../edit-target.js?v=' + ver, import.meta.url));
  проверить('дословно: та же запись', дословно('вагон якорь 2', ' Вагон\u2060 якорь 2 ') && дословно({ ti: 'Купить хлеб' }, 'купить хлеб'));
  проверить('дословно: рядом время и подпись', дословно('Дело жираф 6', '12:00 Дело жираф 6 сегодня'));
  проверить('похожая запись — не та', !дословно('Купить хлеб', 'Купить хлеб и сыр'.replace('хлеб и', 'хлебцы')) && !дословно('вагон якорь 2', 'вагон якорь 28') && !дословно('утюг пуговица 298', 'вагон якорь 2') && !дословно('', 'а') && !дословно(undefined, undefined));
  const код = (await import('fs')).readFileSync(new URL('../index.js', import.meta.url), 'utf8');
  проверить('карандаш ищет не мельче телефона', (код.match(/глубинаПравки\(/g) || []).length >= 3 && !/данные\.id - 80\); [jk]/.test(код));
  проверить('ход вне страницы не рисуем', /if \(обновить && document\.querySelector\(`#chat \.mes\[mesid="\$\{id\}"\]`\)\)/.test(код));
}

console.log(`\nглубина телефона\nпроверок: ${проб}, провалов: ${провалов}`);
if (провалов) process.exitCode = 1;
