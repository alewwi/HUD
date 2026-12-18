// hud-manager/tests/pencil-coverage.mjs
//
// Карандаш (✎): у блоков, телефона, шкатулки, «Детской» и боя есть подсказка
// data-edit, и каждая ведёт в настоящую запись HUD (edit-target.js). Пример
// целиком рисуется теми же функциями, что и карточка.
// Запуск без модели: node tests/pencil-coverage.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = x; }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, appendChild() {}, setAttribute() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], remove() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {}, removeEventListener() {} };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'карандаш', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.debug = () => {}; console.warn = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const C = await м('codes.js');
const { normalizeJSONData } = await м('schema.js');
const Ц = await м('edit-target.js');
const Б = await м('block-edit.js');
const В = await м('milestone-form.js');
const { ПРИМЕР_HUD } = await м('render/sample-hud.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 900)); } else console.log('✓', что); };
const копия = (x) => JSON.parse(JSON.stringify(x));

// --- Пример плюс то, чего в нём нет: дом, заказы, счета, бой ---------------------
const H = копия(ПРИМЕР_HUD);
H.phn.hm = { tp: 'apt', pp: '2', ar: '720 sq ft', ad: 'Квартира на Садовой', sv: [
  { kd: 'power', ti: 'Harbor Light', py: 'self', bm: 'meter', tr: '0.31/kWh', dd: '12' }, { kd: 'net', ti: 'Beacon Net', py: 'self', bm: 'flat', am: '-65', dd: '5' }] };
H.phn.or = [{ kd: 'taxi', sv: 'Bolt', fr: 'Вокзальная площадь', to: 'Театральный проезд', ti: 'Комфорт' }, { kd: 'food', sv: 'Пиццерия', fr: 'Пиццерия Везувий', to: 'Квартира на Садовой', ti: 'Маргарита x2' }];
H.phn.wl = { ...H.phn.wl, inc: [{ ti: 'Стипендия фонда', am: '+42000', dd: '25' }], bil: [{ ti: 'Аренда студии', am: '-9000', dd: '10' }] };
H.cb = { st: 'схватка', pt: 'Артём Вольф: своя; вплотную; нож; ранен | Громила: враг; вплотную; бита; цел', ad: 'Артём Вольф: 90, боли не чувствует' };
H.bb = H.bb.map((x, i) => (i ? x : { ...x, Ms: 'steps: три шага к дивану' }));
const D = normalizeJSONData(C.развернутьКоды(копия(H)));
Object.assign(settings, { phoneOwner: 'char', phoneAppHome: true, phoneAppTrips: true, enableCity: true, enableHoroscope: true, enableEvents: true, enableEconomy: true, enableCasket: true, secretsGrid: true });
контекст.chat = [{ is_user: false, mes: '', send_date: '1' }];

// --- Рисуем --------------------------------------------------------------------
const R = {};
for (const ф of ['babies', 'world', 'memory', 'medieval', 'phone', 'combat', 'companions', 'life', 'home', 'calendar', 'phone-extra']) R[ф] = await м(`render/${ф}.js`);
const люди = [...(D.characters || [])];
const разметка = {
  'Детская': R.babies.buildBabiesHTML(D.babies, 'б', true, D.scene || {}),
  'Мир': R.world.buildWorldHTML(D.world, 'м', true, true),
  'Память': R.memory.buildMemoryHTML(D.memory, 'п', true, D, {}),
  'Спутники': R.companions.buildCompanionsHTML(D.companions, 'с', true),
  'Бой': R.combat.buildCombatHTML(D.combat || D.cb || H.cb, D, 'б2', true),
  'Шкатулка': R.medieval.buildCasketHTML(D.satchel, D.letters, 'ш', true, 'Лилиан Грей', D.scene && D.scene['Дата'], люди),
  'Подслушанное': R.medieval.buildOverheardHTML(D.overheard, 'о', true),
  'Телефон': R.phone.buildPhoneTabsHTML(D.chatsMap, 'т', true, 'Глеб', D.phone, D.scene && D.scene['Дата'], '21:40', люди, { scene: D.scene, world: D.world, mesId: 0 }),
};
const раскрыть = (s) => s.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const подсказки = (html) => [...html.matchAll(/<[a-z][^>]*?\sdata-edit="([^"]*)"[^>]*>/g)].map(([тег, п]) => ({
  путь: раскрыть(п), найти: раскрыть((тег.match(/\sdata-edit-find="([^"]*)"/) || [, ''])[1]), мес: /\sdata-edit-mes="/.test(тег) }));

for (const [имя, html] of Object.entries(разметка)) {
  const все = подсказки(html);
  проверить(`${имя}: подсказки карандашу есть`, все.length > 0, html.slice(0, 200));
  const мимо = все.filter(п => п.путь !== 'life' && !Ц.путьМетки(п.путь, H, { игрок: 'Вера' }));
  проверить(`${имя}: каждая подсказка — путь в HUD`, !мимо.length, [...new Set(мимо.map(п => п.путь))].join(' ; '));
  // Календарь у телефона и шкатулки один: в шкатулке «phn/cl» пуст, и карандаш идёт дальше, к «sm/cl».
  const неНашли = все.filter(п => п.найти && !(имя === 'Шкатулка' && п.путь === 'phn/cl') && Ц.номерПункта(Б.взять(H, Ц.путьМетки(п.путь, H, { игрок: 'Вера' }) || []), п.найти) < 0);
  проверить(`${имя}: пункты списков находятся`, !неНашли.length, неНашли.map(п => `${п.путь} «${п.найти}»`).join(' ; '));
}

// --- Что обязано правиться -------------------------------------------------------
const есть = (где, путь) => подсказки(разметка[где]).some(п => п.путь === путь || (путь instanceof RegExp && путь.test(п.путь)));
for (const [где, путь] of [
  ['Детская', 'bb'], ['Детская', /^bb\/.+\/Ms$/], ['Мир', /^wd\/fc\/\d/], ['Мир', /^wd\/zd\/\d/], ['Мир', 'wd/afs'],
  ['Память', 'me/sec'], ['Бой', 'cb/st'], ['Бой', 'cb/pt'], ['Бой', 'cb/ad'], ['Бой', /^cs\/.+\/Ill$/],
  ['Шкатулка', 'lt'], ['Шкатулка', 'sm/cl'], ['Шкатулка', 'sm/wl'], ['Шкатулка', 'sm/nb'], ['Шкатулка', 'sm/mp'], ['Шкатулка', 'sm/doc'], ['Шкатулка', 'sm/kp'], ['Подслушанное', 'ov'],
]) проверить(`${где} → ${путь}`, есть(где, путь), [...new Set(подсказки(разметка[где]).map(п => п.путь))].join(' ; '));

// Каждый экран телефона либо ведёт в HUD, либо объясняет, почему не правится.
const экраны = [...разметка['Телефон'].matchAll(/<div class="hud-phone-app-view" data-phone-view="([a-z]+)"[^>]*>/g)];
проверить('телефон: экраны нарисованы', экраны.length >= 10, экраны.map(э => э[1]).join());
const немые = экраны.filter(([тег, id]) => id !== 'settings' && !/\sdata-edit(?:-no)?="/.test(тег)).map(э => э[1]);
проверить('телефон: немых экранов нет (кроме настроек)', !немые.length, немые.join());
for (const id of ['home', 'trips', 'wallet', 'calendar']) проверить(`телефон: экран «${id}» есть`, экраны.some(э => э[1] === id));
for (const [, почему] of разметка['Телефон'].matchAll(/\sdata-edit-no="([^"]*)"/g)) if (!Ц.ПОЧЕМУ_НЕТ[почему]) проверить(`объяснение «${почему}» есть`, false);

// --- Поиск пункта -----------------------------------------------------------------
проверить('пункт: среди строк', Ц.номерПункта(['a | b', 'Морось | +10'], 'морось') === 1);
проверить('пункт: среди записей, все слова сразу', Ц.номерПункта([{ ti: 'Кофе', am: '-5' }, { ti: 'Кофе', am: '-7' }], 'Кофе|-7') === 1);
проверить('пункт: невидимые знаки не мешают', Ц.номерПункта([{ n: 'Анна Грей' }], 'А\u200bнна  Грей') === 0);
проверить('пункт: пустые слова — не первый попавшийся', Ц.номерПункта(['a'], '') === -1 && Ц.номерПункта(['a'], '|') === -1);
проверить('пункт: не список — нет пункта', Ц.номерПункта(null, 'a') === -1 && Ц.номерПункта({ a: 1 }, 'a') === -1);

проверить('пункт: целое поле важнее похожего', Ц.номерПункта([{ ti: 'Кофе', am: '-50' }, { ti: 'Кофе', am: '-5' }], 'Кофе|-5') === 1);
проверить('пункт: целое имя важнее длинного', Ц.номерПункта([{ n: 'Анна Грей' }, { n: 'Анна' }], 'Анна') === 1);
проверить('пункт: целого нет — похожий, с пометкой', (({ i, точно }) => i === 0 && !точно)(Ц.найтиПункт([{ n: 'Анна Грей' }], 'Анна')));
проверить('пункт: секрет со знаком «|» внутри', Ц.найтиПункт([{ f: 'а | б и ещё' }, { f: 'а | б' }], 'а | б').i === 1);
проверить('пункт: две услуги одного вида различает поставщик', Ц.номерПункта([{ kd: 'heat', ti: 'Harbor Gas' }, { kd: 'heat', ti: 'Boiler Co' }], 'heat|Boiler Co') === 1);

// --- Повторы правки в соседних ответах (edit-copies.js) -----------------------------
const К = await м('edit-copies.js');
const трата = (ti, am, tm = 'Сегодня, 18:25') => ({ ti, am, tm });
const ходТрат = (Dt, ...trx) => ({ sc: { Dt, T: '20:00' }, phn: { hd: 'Глеб', wl: { bl: '100', trx } } });
const повторы = (чат, id, путь, после) => {
  const прав = К.правкиПовторов({ id, путь, до: чат[id], после, всего: чат.length, ход: (j) => копия(чат[j] || null), слотВ: () => null });
  return чат.map((h, j) => { const п = прав.find(x => x.j === j), к = копия(j === id ? после : h); if (п) п.изменить(к); return к; });
};
const суть = (чат) => чат.map(h => (h && h.phn ? h.phn.wl.trx.map(x => x.ti + x.am).join(',') : '·')).join(' | ');
{
  const чат = [ходТрат('07.10.2028', трата('Свечи', '-650')), null, ходТрат('07.10.2028', трата('Свечи', '-650'), трата('Хлеб', '-40')), null, ходТрат('08.10.2028', трата('Свечи', '-650', 'Вчера')), null, ходТрат('20.10.2028', трата('Свечи', '-650'))];
  const п = ['phn', 'wl', 'trx', 0];
  const правка = (id, f) => { const х = копия(чат[id]); f(х.phn.wl.trx); return х; };
  проверить('повтор траты: новое имя — во всех её копиях, другая такая же через две недели цела',
    суть(повторы(чат, 2, п, правка(2, t => { t[0].ti = 'Фонарики'; }))) === 'Фонарики-650 | · | Фонарики-650,Хлеб-40 | · | Фонарики-650 | · | Свечи-650');
  проверить('повтор траты: время копии остаётся её', повторы(чат, 0, п, правка(0, t => { t[0].am = '-700'; }))[4].phn.wl.trx[0].tm === 'Вчера');
  проверить('повтор траты: удалили — ушла и из копий', суть(повторы(чат, 0, п, правка(0, t => t.splice(0, 1)))) === ' | · | Хлеб-40 | · |  | · | Свечи-650');
  проверить('повтор траты: правка другого раздела прошлое не трогает', суть(повторы(чат, 2, ['phn', 'nb'], правка(2, t => { t[0].ti = 'Ой'; }))).startsWith('Свечи'));
  const без = копия(чат[2]); delete без.phn.wl;
  проверить('повтор траты: убрали весь кошелёк хода — прошлые траты целы', К.правкиПовторов({ id: 2, путь: ['phn', 'wl'], до: чат[2], после: без, всего: 7, ход: j => чат[j], слотВ: () => null }).length === 0);
  const два = [ходТрат('07.10.2028', трата('Кофе', '-5'), трата('Кофе', '-5')), ходТрат('07.10.2028', трата('Кофе', '-5'), трата('Кофе', '-5'))];
  const одна = копия(два[1]); одна.phn.wl.trx.splice(1, 1);
  проверить('повтор траты: из двух одинаковых убрали одну — вторая осталась везде', суть(повторы(два, 1, ['phn', 'wl', 'trx', 1], одна)) === 'Кофе-5 | Кофе-5');
}
{
  const малыш = (Ms, N = 'Лев') => ({ sc: { Dt: '07.10.2028' }, bb: [{ N: 'Ева', Ms: 'steps: дома' }, { N, Ms }] });
  const чат = [малыш('steps: дома; tooth: нашёл папа'), малыш('steps: дома'), малыш('steps: на кухне')];
  const после = копия(чат[1]); после.bb[1].Ms = 'steps: в саду';
  const итог = повторы(чат, 1, ['bb', 1, 'Ms'], после);
  проверить('повтор вехи: те же слова правятся и там, чужое цело', итог[0].bb[1].Ms === 'steps: в саду; tooth: нашёл папа' && итог[0].bb[0].Ms === 'steps: дома' && итог[2].bb[1].Ms === 'steps: на кухне', JSON.stringify(итог.map(h => h.bb)));
  const убрали = копия(чат[1]); убрали.bb[1].Ms = 'empty';
  проверить('повтор вехи: сняли отметку — ушла и из повтора', повторы(чат, 1, ['bb', 1, 'Ms'], убрали)[0].bb[1].Ms === 'tooth: нашёл папа');
}

// --- Подписи в окне и вехи ---------------------------------------------------------
const голые = [['phn', 'hm'], ['phn', 'or'], ['phn', 'wl', 'inc'], ['phn', 'wl', 'bil'], ['phn', 'hm', 'sv', 0, 'kd'], ['phn', 'hm', 'sv', 0, 'bm'], ['phn', 'hm', 'sv', 0, 'co'], ['phn', 'or', 0, 'kd'], ['phn', 'or', 0, 'fr']]
  .filter(п => !/[а-яё]/i.test(Б.подписьКлюча(п)));
проверить('у полей Дома, поездок и счетов есть русские подписи', !голые.length, голые.map(п => п.join('/') + '=' + Б.подписьКлюча(п)).join(' ; '));
const вехи = 'tooth: первый зуб; steps: три шага к дивану';
проверить('веха находится по коду', В.естьВеха(вехи, 'tooth') && !В.естьВеха(вехи, 'word'));
проверить('веха находится по своим словам', В.естьВеха(вехи, 'steps', 'три шага к дивану') && !В.естьВеха(вехи, 'steps', 'дома') && !В.естьВеха(вехи, 'steps', ''));
// Вопрос о возрасте и карточка малыша не делят один атрибут (двойня правилась не та).
проверить('карточка малыша — data-kid-who', /class="hud-kid-card[^>]*data-kid-who="/.test(разметка['Детская']) && !/class="hud-kid-card[^>]*data-kid-name="/.test(разметка['Детская']));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
