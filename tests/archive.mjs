// hud-manager/tests/archive.mjs
//
// Архив HUD (render/archive.js, history-analyzer.js):
// — длинные вкладки сверху новые, порцией, остальное по кнопке;
// — фильтры по статусам: секреты, ружья, отношения, хронология, беременности;
// — беременность после потери, отмеченной кнопкой, — отдельная, даже если
//   модель не записала «lost» в HUD;
// — подтверждённое тестом зачатие без беременности в ходах — тоже в архиве.
// node tests/archive.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, set textContent(x) { t = String(x); }, get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }, set innerHTML(x) { t = String(x); }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, getAttribute: () => null, appendChild() {}, append() {}, addEventListener() {}, remove() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null };
let контекст = { chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан' };
globalThis.SillyTavern = { getContext: () => контекст };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, String(подробно).slice(0, 300)); } else console.log('✓', что); };

const H = await модуль('history-analyzer.js');
const A = await модуль('render/archive.js');

// --- Беременность после выкидыша, отмеченного кнопкой ---------------------------
// Как в живом чате: после потери модель пишет прежний срок без «lost», спустя
// полгода — новую беременность с меньшим сроком (6 → 3, меньше чем на 4 недели).
{
  const ход = (dt, prg) => ({ is_user: false, send_date: 'a' + dt, mes: '[HUD]' + JSON.stringify({ sc: { T: '20:00', Dt: dt }, us: { L: 'Дом', Prg: prg } }) + '[/HUD]' });
  const чат = [
    ход('16.11.2026', 'wk: 3; fa: Дамиан'),
    { is_user: true, mes: '…' },
    ход('07.12.2026', 'wk: 6; fa: Дамиан'),
    { is_user: true, mes: '…' },
    ход('08.12.2026', 'wk: 6; fa: Дамиан; sy: кровотечение'),
    { is_user: true, mes: '…' },
    ход('18.05.2027', 'wk: 3; fa: Дамиан; sy: первые сутки'),
  ];
  const семья = { потери: [{ кто: 'user', вид: 'miscarriage', дата: Date.UTC(2026, 11, 8), неделя: 6, сообщение: 3, когда: '08.12.2026 — выкидыш' }],
    роды: [], журнал: [], осмотры: {}, угрозы: {}, броски: {}, зачатие: { user: { когда: '17.05.2027, 21:20', проверено: true } }, судьба: {}, плоды: {} };
  контекст = { chat: чат, chatMetadata: { tavernosHudConception: семья }, name1: 'Мари', name2: 'Дамиан' };
  const о = await H.analyzeChat(0, чат.length - 1);
  const б = о.pregnancies || [];
  проверить('беременность после потери кнопкой — отдельная, хоть срок упал всего на 3 недели', б.length === 2 && б[0].to === 4 && б[0].outcome && б[0].outcome.kind === 'loss' && б[1].from === 6 && !б[1].outcome,
    JSON.stringify(б.map(э => [э.from, э.to, э.weekFrom, э.weekTo, э.outcome && э.outcome.kind])));
  const html = A.вкладкаБеременностей(о, '');
  const карточки = [...html.matchAll(/hud-arc-preg is-([a-z]+)/g)].map(m => m[1]);
  проверить('в архиве обе: идущая сверху, выкидыш ниже', карточки.join() === 'going,miscarriage', карточки.join());
  проверить('зачатие уже есть в ходах — второй карточки «по записи зачатия» нет', !/по записи зачатия/.test(html));
  const хр = A.вкладкаХронологии(о, '');
  проверить('хронология: начало каждой беременности и выкидыш', (хр.match(/Беременность · Мари/g) || []).length === 2 && /Самопроизвольный выкидыш|Выкидыш/i.test(хр), хр.replace(/<[^>]+>/g, ' ').replace(/s+/g, ' ').slice(0, 300));
  проверить('фильтр беременностей: идут и прервались', /data-arc-filter="pregnancies:going"/.test(html) && /data-arc-filter="pregnancies:lost"/.test(html));
  A.выбратьФильтр('pregnancies', 'lost');
  const толькоПотери = [...A.вкладкаБеременностей(о, '').matchAll(/hud-arc-preg is-([a-z]+)/g)].map(m => m[1]);
  проверить('фильтр «Прервались» — только выкидыш', толькоПотери.join() === 'miscarriage', толькоПотери.join());
  A.выбратьФильтр('pregnancies', 'all');

  // Без беременности в ходах: подтверждённое тестом зачатие — карточка «идёт»; неподтверждённое — нет.
  const безХодов = { ...о, pregnancies: [] };
  контекст.chatMetadata.tavernosHudConception = { ...семья, потери: [] };
  проверить('подтверждённое зачатие без ходов — карточка «идёт»', /по записи зачатия/.test(A.вкладкаБеременностей(безХодов, '')));
  контекст.chatMetadata.tavernosHudConception = { ...семья, потери: [], зачатие: { user: { когда: '17.05.2027', проверено: false } } };
  проверить('неподтверждённое зачатие не раскрывается', !/по записи зачатия/.test(A.вкладкаБеременностей(безХодов, '')));
}

// --- Порции, порядок и фильтры -----------------------------------------------
{
  контекст = { chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан' };
  const секреты = Array.from({ length: 25 }, (_, i) => ({ fact: 'Секрет ' + i, firstFact: '', level: 'low', firstSeen: i, lastSeen: 30,
    statusHistory: [{ status: i % 3 === 0 ? 'revealed' : 'unknown', at: i }], knows: [], unaware: [] }));
  const ружья = Array.from({ length: 14 }, (_, i) => ({ setup: 'Ружьё ' + i, firstSetup: '', tiedTo: '', firstSeen: i, lastSeen: 30,
    statusHistory: [{ status: ['open', 'building', 'fired'][i % 3], at: i }] }));
  const отчёт = { secrets: секреты, guns: ружья, relations: {}, dates: [], locations: [], moments: {}, stats: { storyDays: null }, range: { from: 0, to: 30 } };
  A.сброситьПоказанное();
  const с = A.вкладкаСекретов(отчёт, '');
  const номера = [...с.matchAll(/<b>Секрет (\d+)<\/b>/g)].map(m => +m[1]);
  проверить('секреты: сначала 10, сверху новые', номера.length === 10 && номера[0] === 24 && номера[9] === 15, номера.join());
  проверить('секреты: кнопка «Ещё 15 из 15»', /data-arc-more="secrets">Ещё <b>15<\/b> <small>из 15<\/small>/.test(с));
  A.показатьЕщё('secrets');
  const с2 = A.вкладкаСекретов(отчёт, '');
  проверить('секреты: «ещё» — все 25 и «Свернуть»', (с2.match(/<b>Секрет \d+<\/b>/g) || []).length === 25 && /data-arc-less="secrets"/.test(с2));
  A.выбратьФильтр('secrets', 'open');
  const с3 = A.вкладкаСекретов(отчёт, '');
  проверить('секреты: фильтр «Раскрытые» — только раскрытые', [...с3.matchAll(/<b>Секрет (\d+)<\/b>/g)].every(m => +m[1] % 3 === 0) && /aria-pressed="true" data-arc-filter="secrets:open"/.test(с3));
  A.выбратьФильтр('secrets', 'all');
  A.выбратьФильтр('guns', 'fired');
  const р = A.вкладкаРужей(отчёт, '');
  проверить('ружья: фильтр «Выстрелили» — только выстрелившие, сверху новые', [...р.matchAll(/<b>Ружьё (\d+)<\/b>/g)].map(m => +m[1]).join() === '11,8,5,2', [...р.matchAll(/<b>Ружьё (\d+)<\/b>/g)].map(m => m[1]).join());
  проверить('ружья: в ряду фильтров висят, назревают, выстрелили', /guns:open/.test(р) && /guns:building/.test(р) && /guns:fired/.test(р));
  A.выбратьФильтр('guns', 'all');

  // Хронология: последний день сверху, внутри дня — последнее событие первым.
  const хрон = { ...отчёт, dates: [{ at: 1, date: '01.11' }, { at: 5, date: '02.11' }], locations: [{ at: 2, place: 'Бар' }, { at: 3, place: 'Улица' }, { at: 6, place: 'Дом' }] };
  const т = A.вкладкаХронологии(хрон, '');
  проверить('хронология: новые сверху, внутри дня — последнее первым', т.indexOf('02.11') < т.indexOf('01.11') && т.indexOf('Улица') < т.indexOf('Бар'), т.replace(/<[^>]+>/g, ' ').replace(/s+/g, ' ').slice(0, 200));
  A.выбратьФильтр('timeline', 'place');
  const тм = A.вкладкаХронологии(хрон, '');
  проверить('хронология: фильтр «Места» — места и заголовки дней', /Дом/.test(тм) && /02.11/.test(тм));
  A.выбратьФильтр('timeline', 'all');
}

// --- Сколько вы ролите: генерации по дням ----------------------------------------
{
  const S = await модуль('chat-stats.js');
  const R = await модуль('regen.js');
  const д1 = 'November 20, 2026 8:00pm', д2 = 'November 21, 2026 9:15pm';
  const hud = '[HUD]{"sc":{"T":"20:00"}}[/HUD]';
  const чат = [
    // Приветствие с альтернативами — не генерации.
    { is_user: false, name: 'Дамиан', send_date: д1, mes: 'Привет', swipes: ['Привет', 'Здравствуй'], swipe_id: 0, swipe_info: [{ send_date: д1 }, { send_date: д1 }] },
    { is_user: true, name: 'Мари', send_date: д1, mes: 'Ход 1' },
    // Ответ и два свайпа: свайп ушёл на второй день, у него метка — две генерации HUD.
    { is_user: false, name: 'Дамиан', send_date: д2, mes: 'Вариант 3 ' + hud, swipe_id: 2,
      swipes: ['Вариант 1 ' + hud, 'Вариант 2', 'Вариант 3 ' + hud],
      swipe_info: [{ send_date: д1, extra: { hud_versions: [{ hud: 'x', when: new Date(2026, 10, 20, 20, 5).getTime(), note: 'до перегенерации' }] } }, { send_date: д2 }, { send_date: д2 }],
      extra: { hud_gens: [new Date(2026, 10, 21, 21, 16).getTime(), new Date(2026, 10, 21, 21, 20).getTime()] } },
    { is_user: true, name: 'Мари', send_date: д2, mes: 'Ход 2', is_system: true },
    { is_user: false, name: 'SillyTavern System', is_system: true, extra: { type: 'help' }, mes: 'Справка' },
    { is_user: false, name: 'Дамиан', mes: 'Без даты' },
  ];
  const счёт = (hudSeparate) => { const d = S.createDashboard({ userName: 'Мари', hudSeparate }); чат.forEach((m, i) => d.add(m, null, i)); return d.finish().activity; };
  const а = счёт(true);
  проверить('генерации: игрок 2, персонажи 2, свайпы 2 — приветствие и справка не в счёт', а.totals.user === 2 && а.totals.ai === 2 && а.totals.swipes === 2, JSON.stringify(а.totals));
  // HUD: свайп 1 — версия «до перегенерации» + первый HUD (отдельно включён) = 2;
  // свайп 2 без HUD — 0; текущий свайп 3 — по метке, 2. Ответ без даты без HUD.
  проверить('генерации: HUD — по меткам точно, у старых свайпов — по версиям и HUD в тексте', а.totals.hud === 4 && а.hudExact === 2 && а.hudApprox === 2, JSON.stringify([а.totals, а.hudExact, а.hudApprox]));
  const [день1, день2] = а.recent;
  проверить('генерации: у каждого свайпа своя дата', а.days === 2 && день1.day === '2026-11-20' && день1.user === 1 && день1.ai === 1 && день1.swipes === 0 && день1.hud === 2
    && день2.user === 1 && день2.swipes === 2 && день2.hud === 2, JSON.stringify(а.recent));
  проверить('генерации: в день — среднее по дням игры, без даты — только в итогах', а.undated === 1 && а.perDay.user === 1 && а.perDay.swipes === 1 && а.perDay.all === 4.5 && а.totals.all === 10, JSON.stringify([а.perDay, а.undated, а.totals.all]));
  const б = счёт(false);
  проверить('генерации: без «HUD отдельно» первый HUD свайпа не запрос, перегенерации — да', б.totals.hud === 3 && !б.hudSeparate, JSON.stringify(б.totals));

  const html = A.карточкаГенераций({ dashboard: { activity: а } });
  const подписи = [...html.matchAll(/<span>([^<]+)<\/span>/g)].map(m => m[1]).filter(x => /в день$/.test(x));
  проверить('карточка: сначала игрок и персонажи, потом свайпы, HUD, всё вместе', подписи.join('|') === 'ваших сообщений в день|ответов персонажей в день|свайпов в день|HUD отдельно в день|всего генераций в день', подписи.join('|'));
  const поДням = html.slice(html.indexOf('hud-gens-days'));
  проверить('карточка: по дням — новые сверху, легенда с HUD', поДням.indexOf('21 нояб') < поДням.indexOf('20 нояб') && /<\/i>HUD<\/span>/.test(html), html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400));
  const безHUD = A.карточкаГенераций({ dashboard: { activity: { ...а, hudSeparate: false, totals: { ...а.totals, hud: 0 } } } });
  проверить('карточка: HUD не отдельно и не перегенерировался — его строки нет', !/HUD отдельно в день/.test(безHUD) && !/<\/i>HUD<\/span>/.test(безHUD));
  // «Сколько вы ролите» — первая карточка вкладки «Чат», не в «Статистике»;
  // смены настроения — во вкладке «Настроение».
  const вкладкаЧат = A.buildDashboardHTML({ dashboard: { activity: а } });
  const перваяКарточка = вкладкаЧат.slice(вкладкаЧат.indexOf('<section'), вкладкаЧат.indexOf('<section') + 120);
  проверить('вкладка «Чат»: «Сколько вы ролите» — первой карточкой', перваяКарточка.includes('data-widget="activity"') && вкладкаЧат.includes('Сколько вы ролите') && вкладкаЧат.includes('ваших сообщений в день'), перваяКарточка);
  const статистика = A.вкладкаСтатистики({ stats: { totalMessages: 3, withHud: 2, brokenHud: 0, uniqueCharacters: 1, storyDays: 1, uniqueLocations: 1, locationChanges: 0, moodChanges: 1, secretsTotal: 0, secretsRevealedToSomeone: 0, relationPairs: 0, gunsTotal: 0, gunsFired: 0, characters: ['Мари'], weather: [{ kind: 'дождь', times: 2, example: 'ливень, +5°C' }] }, moods: [{ name: 'Мари', changes: [{ mood: 'спокойна', at: 1 }] }], dashboard: { activity: а } });
  проверить('вкладка «Статистика»: без «Сколько вы ролите» и смен настроения, погода по видам с примером', !статистика.includes('Сколько вы ролите') && !статистика.includes('спокойна') && статистика.includes('дождь <small>×2</small>') && статистика.includes('например: ливень, +5°C'), статистика.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
  проверить('вкладка «Настроение»: смены настроения по ходам', A.сменыНастроенияHTML({ moods: [{ name: 'Мари', changes: [{ mood: 'спокойна', at: 1 }] }] }).includes('спокойна') && A.сменыНастроенияHTML({ moods: [] }) === '');

  const m = { extra: {}, swipe_id: 1, swipe_info: [{}, {}] };
  R.отметитьГенерациюHUD(m, 111); R.отметитьГенерациюHUD(m, 222);
  проверить('метка генерации HUD — у сообщения и в swipe_info текущего свайпа', m.extra.hud_gens.join() === '111,222' && m.swipe_info[1].extra.hud_gens.join() === '111,222' && !m.swipe_info[0].extra);
  for (let i = 0; i < 60; i++) R.отметитьГенерациюHUD(m, i);
  проверить('метка генерации HUD — не больше 50 на свайп', m.extra.hud_gens.length === S.ГЕНЕРАЦИЙ_HUD_НА_СВАЙП && m.extra.hud_gens[49] === 59);
  проверить('регенерация ставит метку после вставки HUD', /updateMessageDataForCurrentSwipe\(targetMessage, updatedFullText\);\r?\n\s+отметитьГенерациюHUD\(targetMessage\);/.test(fs.readFileSync(path.join(КОРЕНЬ, 'regen.js'), 'utf8')));

  // Серии: 3 дня подряд неделю назад — лучшая, вчера и сегодня — текущая.
  const деньНазад = (n, час = 20) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(час, 0, 0, 0); return d.getTime(); };
  const с = S.createActivity();
  [10, 9, 8, 1, 0].forEach(n => с.add({ is_user: true, send_date: деньНазад(n) }, null, 1));
  const сер = с.finish().streaks;
  проверить('серии: текущая — вчера и сегодня, лучшая — три дня подряд', сер.current === 2 && сер.best.len === 3 && сер.last.len === 2, JSON.stringify(сер));
  const с2 = S.createActivity();
  [5, 4].forEach(n => с2.add({ is_user: true, send_date: деньНазад(n) }, null, 1));
  проверить('серии: позавчера не играли — текущей нет, последняя видна', с2.finish().streaks.current === 0 && с2.finish().streaks.last.len === 2);

  // Детали дня: модель, кто отвечал, токены и ожидание — из полей Таверны у свайпа.
  const ч = new Date(2026, 10, 20, 21, 0);
  const iso = (мин, сек = 0) => new Date(ч.getTime() + мин * 60000 + сек * 1000).toISOString();
  const д = S.createActivity();
  д.add({ is_user: true, send_date: ч.getTime() }, null, 1);
  д.add({ is_user: false, name: 'Дамиан', send_date: ч.getTime() + 120000, swipe_id: 1, mes: 'б', swipes: ['а', 'б'], gen_started: iso(2), gen_finished: iso(2, 30), extra: { model: 'model-b', token_count: 300 },
    swipe_info: [{ send_date: ч.getTime() + 60000, gen_started: iso(1), gen_finished: iso(1, 10), extra: { model: 'model-a', token_count: 100 } }, { send_date: ч.getTime() + 120000 }] }, null, 2);
  д.add({ is_user: false, name: 'Ада', send_date: ч.getTime() + 180000, mes: 'в', gen_started: iso(3), gen_finished: iso(3, 20), extra: { model: 'model-b', token_count: 200 } }, null, 3);
  const дд = д.finish().recent[0];
  проверить('детали дня: модели, кто отвечал, токены, среднее ожидание, время игры', дд.models.map(m => m.name + m.count).join() === 'model-b2,model-a1' && дд.speakers.length === 2 && дд.tokens === 600 && дд.avgWaitSec === 20
    && new Date(дд.first).getMinutes() === 0 && new Date(дд.last).getMinutes() === 3, JSON.stringify(дд));
  const сДеталями = A.карточкаГенераций({ dashboard: { activity: { ...а, streaks: сер, recent: [{ ...дд }] } } });
  проверить('карточка: день раскрывается — модели, отвечали, токены, ожидание', /<details class="hud-gens-day"><summary/.test(сДеталями) && /Модели<\/label><span>model-b ×2, model-a ×1/.test(сДеталями)
    && /Отвечали<\/label>/.test(сДеталями) && /600 · ≈ 200 на ответ/.test(сДеталями) && /20 с в среднем/.test(сДеталями) && /Играли<\/label><span>21:00–21:03/.test(сДеталями), сДеталями.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(-500));
  проверить('карточка: серии — сейчас и лучшая', /дня подряд сейчас/.test(сДеталями) && /дня — лучшая серия/.test(сДеталями));
}

// --- Имя карточки с приставкой в видах «Не знает» -------------------------------
{
  const V = await модуль('render/views-plus.js');
  const имя = 'THE LANTERNS  Damian Hartley';
  const виды = ['redacted', 'blindspot', 'puzzle'].map(вид => V.видНеЗнает('кто украл ключ; где письмо', имя, вид));
  // Название группы совпадает с приставкой карточки: в списке аватарок она
  // не делает группу персонажем, и чат телефона остаётся с названием.
  const { settings: Н } = await модуль('settings.js');
  const N = await модуль('names.js');
  const M = await модуль('render/messenger.js');
  const было = Н.avatarCharNames;
  Н.avatarCharNames = 'THE LANTERNS Damian Hartley, Damian Hartley, Дамиан Хартли';
  const чатыТел = { 'The Lanterns': { owner: имя, participants: имя + '; Nolan Reyes; Ivy Moss', messages: ['Ivy Moss -> The Lanterns: в библиотеке в семь | 21:35 | Read', 'Nolan Reyes -> The Lanterns: буду | 21:40 | Read'] } };
  const заголовки = [...M.buildMessengerHTML(чатыТел, 'u1', имя, '').matchAll(/class="hud-phone-name"[^>]*>([^<]*)/g)].map(m => m[1].replace(/[\u200B\u2060]/g, '').trim());
  проверить('приставка карточки в списке аватарок: группа «The Lanterns» — не персонаж, чат с названием', !N.namesLikelySame('The Lanterns', имя) && N.namesLikelySame('Damian', имя) && заголовки.join() === 'The Lanterns', заголовки.join());
  Н.avatarCharNames = было;
  проверить('«Не знает»: имя без приставки карточки во всех трёх видах', виды.every(h => /<b>Damian<\/b> не (знает|видит)/.test(h) && !/<b>THE<\/b>/.test(h)), виды.map(h => (h.match(/<b>[^<]*<\/b> не \S+/) || [''])[0]).join(' | '));
}

// --- Окно: обработчики и стили на месте ---------------------------------------
{
  const код = fs.readFileSync(path.join(КОРЕНЬ, 'render/archive.js'), 'utf8');
  const стиль = fs.readFileSync(path.join(КОРЕНЬ, 'css/themes.css'), 'utf8');
  проверить('окно: фильтр, «ещё», «все», «свернуть» обрабатываются', /data-arc-filter\], \[data-arc-more\], \[data-arc-all\], \[data-arc-less\]/.test(код));
  проверить('окно: новый отчёт и поиск — снова с первой порции', (код.match(/сброситьПоказанное\(\)/g) || []).length >= 3);
  проверить('стили фильтра и кнопок «ещё»', /\.hud-arc-filter \{/.test(стиль) && /\.hud-arc-pager \{/.test(стиль));
  проверить('анализатор: новая версия отчёта — старый кэш пересчитается', H.ВЕРСИЯ_ОТЧЁТА >= 3);
}

// --- Летопись: прежние версии ответов не встают лишними ходами -----------------
// Ключ летописи — время отправки. Свайп и перегенерация дают ответу новое, и
// старая версия остаётся в летописи без сообщения. Вычищенное начало чата и
// хвост после последнего сообщения — по-прежнему в архиве.
{
  const CH = await модуль('chronicle.js');
  const ход = (t, место, тайна) => CH.выжимкаHUD({ scene: { 'Дата': '01.11.2024', 'Время': t }, user: { 'Место': место }, characters: [], memory: { secrets: [{ fact: тайна, status: 'hidden' }] } });
  const Т = (м) => `2026-11-01T10:${String(м).padStart(2, '0')}:00.000Z`;
  const мета = {};
  CH.дописатьЛетопись(мета, new Map([
    [Т(0), ход('09:00', 'Холл', 'вычищенное начало')],
    [Т(10), ход('10:00', 'Сад', 'первая')],
    [Т(14), ход('10:30', 'Пруд', 'перегенерированная версия')],
    [Т(15), ход('10:30', 'Беседка', 'вторая')],
    [Т(18), ход('11:05', 'Крыша', 'старая версия с игроком')],
    [Т(21), ход('11:00', 'Кухня', 'прежний свайп')],
    [Т(23), ход('11:00', 'Терраса', 'третья')],
    [Т(40), ход('12:00', 'Подвал', 'хвост')],
  ]), []);
  const чат = [
    { is_user: false, send_date: Т(10), mes: 'HUD вычищен' },
    { is_user: true, send_date: Т(12), mes: '…' },
    { is_user: false, send_date: Т(15), mes: 'HUD вычищен' },
    { is_user: true, send_date: Т(20), mes: '…' },
    { is_user: false, send_date: Т(23), mes: 'HUD вычищен', swipe_id: 1, swipes: ['a', 'b'], swipe_info: [{ send_date: Т(21) }, { send_date: Т(23) }] },
  ];
  const fetchБыл = globalThis.fetch;
  globalThis.fetch = async (url, init) => (init && init.method === 'POST') ? { ok: true, json: async () => ({}) }
    : String(url) === '/user/files/hud-chronicle-arc-replaced.json' ? { ok: true, json: async () => мета[CH.КЛЮЧ_ЛЕТОПИСИ] } : { ok: false, status: 404, json: async () => null };
  контекст = { chat: чат, chatMetadata: { integrity: 'arc-replaced' }, name1: 'Мари', name2: 'Дамиан' };
  const о = await H.analyzeChat(0, чат.length - 1);
  globalThis.fetch = fetchБыл;
  const тайны = о.secrets.map(s => s.fact);
  проверить('летопись: прежний свайп, перегенерированный ответ и ход «позже следующего» — не в архиве', !тайны.includes('прежний свайп') && !тайны.includes('перегенерированная версия') && !тайны.includes('старая версия с игроком'), тайны.join(' | '));
  проверить('летопись: вычищенное начало и хвост — в архиве, на своих местах', о.stats.fromChronicle === 3 && о.stats.chronicleOnly === 2 && о.locations.map(l => l.place).join('|') === 'Холл|Сад|Беседка|Терраса|Подвал', JSON.stringify([о.stats.chronicleOnly, о.locations.map(l => l.place)]));
}

// --- Летопись: удалённый с конца ответ не возвращается в архив -----------------
// Игрок удалил последнюю реплику и ответ и переписал сцену: удалённый ответ
// остался в летописи и вставал бы настоящим ходом. срезатьХвостЛетописи()
// убирает ходы новее всего, что осталось в чате; вычищенное начало, ход без
// даты и свайпы оставшихся сообщений — на месте.
{
  const CH = await модуль('chronicle.js');
  const CS = await модуль('chronicle-store.js');
  const ход = (t, место, тайна) => CH.выжимкаHUD({ scene: { 'Дата': '02.11.2024', 'Время': t }, user: { 'Место': место }, characters: [], memory: { secrets: [{ fact: тайна, status: 'hidden' }] } });
  const Т = (м) => `2026-11-02T10:${String(м).padStart(2, '0')}:00.000Z`;
  const мета = {};
  CH.дописатьЛетопись(мета, new Map([
    [Т(0), ход('09:00', 'Холл', 'вычищенное начало')],
    ['#1', ход('09:30', 'Двор', 'ход без даты')],
    [Т(10), ход('10:00', 'Сад', 'первая')],
    [Т(15), ход('10:30', 'Беседка', 'вторая')],
    [Т(16), ход('10:30', 'Пруд', 'другой свайп второй')],
    [Т(30), ход('11:00', 'Крыша', 'удалённый ответ')],
  ]), []);
  const чат = [
    { is_user: false, send_date: Т(10), mes: 'HUD вычищен' },
    { is_user: true, send_date: Т(12), mes: '…' },
    { is_user: false, send_date: Т(15), mes: 'HUD вычищен', swipe_id: 0, swipes: ['a', 'b'], swipe_info: [{ send_date: Т(15) }, { send_date: Т(16) }] },
  ];
  const залито = [];
  const fetchБыл = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (init && init.method === 'POST') { const т = JSON.parse(init.body); if (т.name === 'hud-chronicle-arc-cut.json') залито.push(JSON.parse(Buffer.from(т.data, 'base64').toString('utf8'))); return { ok: true, json: async () => ({}) }; }
    return String(url) === '/user/files/hud-chronicle-arc-cut.json' ? { ok: true, json: async () => мета[CH.КЛЮЧ_ЛЕТОПИСИ] } : { ok: false, status: 404, json: async () => null };
  };
  // Ветка (закладка) того же чата: integrity общий, летопись одна. В ветке —
  // только первое сообщение; свайп в ней не должен срезать ходы основного чата.
  контекст = { chat: [чат[0]], chatMetadata: { integrity: 'arc-cut' }, chatId: 'arc-cut-ветка', name1: 'Мари', name2: 'Дамиан' };
  await CS.пополнитьЛетопись();
  проверить('срезать хвост: ветка с общей летописью не трогает ходы основного чата', await CS.срезатьХвостЛетописи() === 0 && (await CS.летописьЧата()).size === 6 && залито.length === 0);
  // Основной чат видел свой последний ответ (Т(30)), потом его удалили.
  контекст = { chat: [...чат, { is_user: true, send_date: Т(20), mes: '…' }, { is_user: false, send_date: Т(30), mes: 'HUD вычищен' }], chatMetadata: { integrity: 'arc-cut' }, chatId: 'arc-cut-основной', name1: 'Мари', name2: 'Дамиан' };
  await CS.пополнитьЛетопись();
  контекст = { chat: чат, chatMetadata: { integrity: 'arc-cut' }, chatId: 'arc-cut-основной', name1: 'Мари', name2: 'Дамиан' };
  const до = [...(await CS.летописьЧата()).keys()];
  const убрано = await CS.срезатьХвостЛетописи();
  const после = [...(await CS.летописьЧата()).keys()];
  проверить('срезать хвост: убран только ход новее чата, порядок прежний', до.length === 6 && убрано === 1 && после.join() === [Т(0), '#1', Т(10), Т(15), Т(16)].join(), JSON.stringify([убрано, после]));
  проверить('срезать хвост: своя летопись сразу записана без удалённого хода', залито.length === 1 && залито[0].ходы.map(х => х[0]).join() === после.join() && !JSON.stringify(залито[0]).includes('удалённый ответ'), JSON.stringify(залито.map(з => з.ходы.map(х => х[0]))));
  проверить('срезать хвост: записанное читается теми же выжимками', JSON.stringify(CH.прочитатьЛетопись({ [CH.КЛЮЧ_ЛЕТОПИСИ]: залито[0] }).get(Т(15))) === JSON.stringify(ход('10:30', 'Беседка', 'вторая')));
  проверить('срезать хвост: повтор — ничего не убирает и не пишет', await CS.срезатьХвостЛетописи() === 0 && залито.length === 1);
  проверить('срезать хвост: запоздалый проход архива удалённый ход не возвращает', await CS.дописатьВЛетопись(new Map([[Т(30), ход('11:00', 'Крыша', 'удалённый ответ')]])) === false);
  const о = await H.analyzeChat(0, чат.length - 1);
  const тайны = о.secrets.map(s => s.fact);
  проверить('срезать хвост: в архиве нет удалённого ответа, вычищенное начало есть', !тайны.includes('удалённый ответ') && тайны.includes('вычищенное начало'), тайны.join(' | '));
  // Пустой чат — сравнивать не с чем: летопись не трогаем.
  контекст = { chat: [], chatMetadata: { integrity: 'arc-cut' }, name1: 'Мари', name2: 'Дамиан' };
  проверить('срезать хвост: пустой чат — ничего не убираем', await CS.срезатьХвостЛетописи() === 0);
  globalThis.fetch = fetchБыл;
  контекст = { chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан' };
}

// --- Атлас: где кто живёт ----------------------------------------------------------
// Ночь в месте — ещё не дом: гости, балы в отеле, переезды за годы сюжета.
{
  const К = await модуль('history-maps.js');
  const AM = await модуль('render/archive-maps.js');
  const к = К.создатьКарты();
  const ход = (дата, время, люди, at) => к.учесть({ scene: { 'Время': время }, characters: люди.map(([Имя, Место]) => ({ Имя, Место })) }, at, дата);
  let at = 0;
  // Одна долгая ночь — десять ходов, но одна ночь: Лоренс у Норы в гостях.
  for (let i = 0; i < 10; i++) ход('14.10.2024', '23:' + String(10 + i).padStart(2, '0'), [['Нора', 'Кампус Олдбриджа, общежитие Брукфилд-холл, комната 307, на своей кровати'], ['Лоренс', 'Кампус Олдбриджа, общежитие Брукфилд-холл, комната 307, на ковре'], ['Селена', 'Бостон, венецианский бальный зал отеля']], at++);
  ход('15.10.2024', '00:40', [['Лоренс', 'Кампус Олдбриджа, общежитие Брукфилд-холл, комната 307'], ['Селена', 'Бостон, венецианский бальный зал отеля']], at++);
  ход('15.10.2024', '23:00', [['Лоренс', 'Кампус Олдбриджа, общежитие Брукфилд-холл, комната 307'], ['Селена', 'Бостон, венецианский бальный зал отеля'], ['Нико', 'Пригород Кембриджа, особняк Сенаторов, серверная']], at++);
  ход('16.10.2024', '14:00', [['Лоренс', 'Пентхаус Лоренса Ларсен в центре города, гостиная']], at++);
  for (const д of ['16.10.2024', '17.10.2024', '18.10.2024']) ход(д, '23:30', [['Нико', 'Пригород Кембриджа, особняк Сенаторов, серверная'], ['Эдвин', 'Пригород Кембриджа, особняк Сенаторов, гостевая спальня']], at++);
  // Дом семьи (одна фамилия в названии): Феликсу — с двух ночей, Марку одной мало.
  for (const д of ['16.10.2024', '17.10.2024']) ход(д, '23:45', [['Феликс Делакур', 'Массачусетс, загородное поместье семьи Делакур, западное крыло']], at++);
  ход('18.10.2024', '23:45', [['Марк Делакур', 'Массачусетс, загородное поместье семьи Делакур, восточное крыло']], at++);
  ход('19.10.2024', '23:30', [['Селена', 'Бостон, венецианский бальный зал отеля']], at++);
  ход('14.11.2026', '22:30', [['Нора', 'Бостон, район Норт-Энд, кухня скромной съемной квартиры на втором этаже']], at++);
  const и = к.итог();
  const дома = (имя) => (и.homes.find(ч => ч.name === имя) || { homes: [], stays: [] });
  const л = дома('Нора');
  проверить('дома: Нора переехала — общежитие раньше, съёмная квартира сейчас', л.homes.length === 2 && л.homes[0].place === 'общежитие Брукфилд-холл' && л.homes[0].past && л.homes[1].place === 'квартира' && !л.homes[1].past, JSON.stringify(л.homes));
  const т = дома('Лоренс');
  проверить('дома: у Норы Лоренс в гостях (одна долгая ночь и ещё одна — две ночи, не дом), пентхаус с его именем — его дом', т.homes.length === 1 && т.homes[0].place === 'Пентхаус Лоренса Ларсен' && т.stays.length === 1 && т.stays[0].nights === 2, JSON.stringify(т));
  проверить('дома: бальный зал отеля — не дом, хоть там четыре ночи', !и.homes.some(ч => ч.name === 'Селена') && !и.atlas.some(м => м.lives.includes('Селена')), JSON.stringify(и.homes.map(ч => ч.name)));
  проверить('дома: три ночи в особняке без имени — дом; в гостевой — ночёвка; поместье семьи — с двух ночей', дома('Нико').homes.length === 1 && !дома('Эдвин').homes.length && дома('Эдвин').stays[0].nights === 3
    && дома('Феликс Делакур').homes[0] && дома('Феликс Делакур').homes[0].place === 'загородное поместье семьи Делакур' && !дома('Марк Делакур').homes.length && дома('Марк Делакур').stays.length === 1,
    JSON.stringify([дома('Нико'), дома('Эдвин'), дома('Феликс Делакур'), дома('Марк Делакур')]));
  const общага = и.atlas.find(м => м.place === 'общежитие Брукфилд-холл');
  проверить('атлас: в общежитии — Нора жила раньше, Лоренс ночью был', общага && !общага.lives.length && общага.lived[0].name === 'Нора' && общага.stayed.some(x => x.name === 'Лоренс' && x.nights === 2), JSON.stringify(общага));
  проверить('атлас: ключ места — названное жилище, здание, а не улица, этаж или район',
    К.ключМеста('Нью-Йорк, Манхэттен, Ист 72-я улица, второй уровень пентхауса Делакуров') === 'пентхаус Делакуров' && К.ключМеста('Бостон, Ларсен-Тауэр, 45-й этаж, мастер-спальня') === 'Ларсен-Тауэр'
    && К.ключМеста('Бостон, район Риверсайд, кафе «Луна»') === 'кафе «Луна»' && К.ключМеста('Штат Мэн, Портленд, мотель «Прибой»') === 'мотель «Прибой»' && К.ключМеста('Бостон, район Норт-Энд, кухня скромной съемной квартиры') !== 'квартира',
    [К.ключМеста('Нью-Йорк, Манхэттен, Ист 72-я улица, второй уровень пентхауса Делакуров'), К.ключМеста('Бостон, Ларсен-Тауэр, 45-й этаж, мастер-спальня'), К.ключМеста('Бостон, район Риверсайд, кафе «Луна»')].join(' | '));
  const html = AM.вкладкаАтласа({ maps: и }, '');
  проверить('вкладка: «Где кто живёт» — переезд стрелкой, ночёвки в гостях числом', html.includes('Где кто живёт') && /Общежитие Брукфилд-холл[\s\S]*?<i>→<\/i>[\s\S]*?Квартира/.test(html) && html.includes('ночью в гостях: 1 место') && html.includes('жили раньше') && html.includes('ночью были'));
  проверить('вкладка: отчёт старой версии без домов — рисуется', AM.вкладкаАтласа({ maps: { atlas: [{ place: 'квартира Анны', visits: 2, turns: 3, people: [], lives: ['Анна'], works: [] }] } }, '').includes('живёт: Анна'));
}

// --- Репутация фракций: вся история числа ---------------------------------------
{
  const ход = (dt, rep) => ({ is_user: false, send_date: 'r' + dt, mes: '[HUD]' + JSON.stringify({ sc: { T: '12:00', Dt: dt }, wd: { rep } }) + '[/HUD]' });
  const чат = [
    ход('01.03.2030', ['Гильдия стекольщиков | {{user}} | 10 | терпят | новенькая']),
    { is_user: true, mes: '…' },
    ход('02.03.2030', ['Гильдия стекольщиков | {{user}} | 10 | терпят | новенькая', 'Речная стража | {{user}} | -5 | косятся | чужая']),
    { is_user: true, mes: '…' },
    ход('03.03.2030', ['Гильдия стекольщиков | {{user}} | 25 | уважают | починила печь', 'Речная стража | {{user}} | -5 | косятся | чужая']),
    { is_user: true, mes: '…' },
    ход('04.03.2030', ['Гильдия стекольщиков | {{user}} | 15 | сомневаются | сорвала заказ', 'Речная стража | {{user}} | -5 | косятся | чужая']),
  ];
  контекст = { chat: чат, chatMetadata: {}, name1: 'Ивета', name2: 'Орин' };
  const о = await H.analyzeChat(0, чат.length - 1);
  const гильдия = (о.reputation || []).find(л => /стекольщ/.test(л.name));
  проверить('архив: репутация — весь путь числа и причины', гильдия && гильдия.start === 10 && гильдия.changes.map(с => с.to).join() === '25,15' && гильдия.changes[1].why === 'сорвала заказ' && гильдия.now === 15, JSON.stringify(о.reputation));
  const стража = (о.reputation || []).find(л => /стража/.test(л.name));
  проверить('архив: без сдвигов — одна строка «впервые», без изменений', стража && !стража.changes.length && стража.firstSeen === 2);
  const html = A.вкладкаРепутации(о, '');
  проверить('вкладка «Репутация»: путь +10 → +25 → +15 и сдвиги со знаком', html.includes('+10 → +25 → +15') && html.includes('сорвала заказ') && />−10</.test(html) && />\+15</.test(html) && html.includes('−5'), html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
  проверить('вкладка «Репутация»: сверху — кто менялся последним', html.indexOf('стекольщ') < html.indexOf('Речная') && гильдия.touched === 6 && стража.touched === 2, гильдия.touched + '/' + стража.touched);
  {
    const старый = { ...о, reputation: о.reputation.map(({ touched, ...л }) => л).reverse() };
    const h2 = A.вкладкаРепутации(старый, '');
    проверить('и у отчёта, посчитанного раньше', h2.indexOf('стекольщ') < h2.indexOf('Речная'));
  }
  const сРостом = { ...о, reputation: [...о.reputation, { name: 'Мельники', target: '{{user}}', firstSeen: 4, lastSeen: 6, start: 20, now: 0, changes: [{ from: 20, to: 0, why: 'сорванный заказ', at: 6 }] }] };
  const сФильтром = A.вкладкаРепутации(сРостом, '');
  проверить('вкладка «Репутация»: фильтр «Выросли» и «Упали» по итогу отрезка', /data-arc-filter="reputation:up"/.test(сФильтром) && /data-arc-filter="reputation:down"/.test(сФильтром), сФильтром.slice(0, 300));
  A.выбратьФильтр('reputation', 'down');
  const упали = A.вкладкаРепутации(сРостом, '');
  A.выбратьФильтр('reputation', 'all');
  проверить('вкладка «Репутация»: «Упали» — мельники, гильдия (+10 → +15) выросла', упали.includes('Мельники') && !упали.includes('стекольщ'), упали.replace(/<[^>]+>/g, ' ').slice(0, 200));
  проверить('вкладка «Репутация»: поиск по причине', A.вкладкаРепутации(о, 'печь').includes('стекольщ') && !A.вкладкаРепутации(о, 'печь').includes('Речная'));
  проверить('вкладка «Репутация»: старый отчёт без поля — пусто, без ошибки', A.вкладкаРепутации({ moments: {} }, '').includes('нет фракций'));
}

// Длинное свёрнуто: путь отношения — два последних шага, ранние по «раньше»
// (дорисовываются при раскрытии); места атласа — порциями; строки сверх шести — под «Ещё».
{
  const AM = await модуль('render/archive-maps.js');
  контекст = { chat: [], chatMetadata: {}, name1: 'Ивета', name2: 'Орин' };
  const смены = Array.from({ length: 9 }, (_, i) => ({ rel: 'ступень ' + (i + 1), at: i + 1 }));
  const цели = Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['Гость ' + i, i ? [{ rel: 'знакомый', at: i }] : смены]));
  const о = { moments: {}, relations: { 'Орин': цели }, secrets: [], moods: [] };
  const html = A.вкладкаОтношений(о, '');
  const видно = html.replace(/<details class="hud-arc-earlier"[^>]*>[\s\S]*?<\/details>/g, '');
  проверить('свёртка: путь отношения — два последних шага и «раньше 7»', видно.includes('ступень 9') && видно.includes('ступень 8') && !видно.includes('ступень 7') && /раньше<\/span><span class="is-open">Свернуть<\/span><i class="hud-arc-count">7</.test(html), видно.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
  проверить('свёртка: ранние шаги не в разметке, пока не раскрыли', !html.includes('ступень 1 ') && /data-arc-lazy="1"/.test(html));
  проверить('свёртка: поиск показывает весь путь', A.вкладкаОтношений(о, 'ступень').includes('ступень 1 '));
  проверить('свёртка: людей сверх шести — под «Ещё» со «Свернуть» в шапке', /<span class="is-shut">Ещё<\/span><span class="is-open">Свернуть<\/span><i class="hud-arc-count">2</.test(html));
  const места = Array.from({ length: 25 }, (_, i) => ({ place: 'Место ' + i, visits: 30 - i, turns: 30 - i, people: [], works: [] }));
  A.сброситьПоказанное();
  const атлас = AM.вкладкаАтласа({ maps: { atlas: места } }, '');
  проверить('свёртка: атлас — 10 мест и «Ещё 15»', (атлас.match(/class="hud-arc-place"/g) || []).length === 10 && /data-arc-more="atlas">Ещё <b>15<\/b>/.test(атлас), атлас.slice(-400));
  A.показатьЕщё('atlas', true);
  const весь = AM.вкладкаАтласа({ maps: { atlas: места } }, '');
  проверить('свёртка: «Показать все» — 25 мест и «Свернуть»', (весь.match(/class="hud-arc-place"/g) || []).length === 25 && весь.includes('data-arc-less="atlas"'));
  A.сброситьПоказанное();
}

// --- Чтение HUD: игрок без «Имя», единые имена, погода по видам (2026-11-30) ---
{
  const ход = (cs, us, wth) => ({ is_user: false, send_date: 'x', mes: '[HUD]' + JSON.stringify({ sc: { T: '20:00', Dt: '01.03.2026', L: 'Дом', Wth: wth }, us, cs }) + '[/HUD]' });
  const чат = [
    ход([{ N: 'THE LANTERNS  Damian Hartley', Rl: 'Мари: напарница' }, { N: 'Selena Marsh', Rl: 'Мари: соперница' }], { Rl: 'Дамиан Хартли: напарник' }, 'проливной дождь, +6°C, над доками'),
    { is_user: true, mes: 'ход' },
    ход([{ N: 'Дамиан Хартли', Rl: 'Мари: напарница, почти друг' }, { N: 'Нолан', Rl: 'Damian Hartley (считает его братом): друг' }], { Rl: 'Damian: напарник' }, 'ливень и ветер у причала, +5°C'),
    { is_user: true, mes: 'ход' },
    ход([{ N: 'Damian Hartley', Rl: 'Мари: друг' }, { N: 'Селена Морроу', Rl: 'Мари: тётя' }], {}, 'безоблачно, штиль, +20°C'),
  ];
  контекст = { chat: чат, chatMetadata: {}, name1: 'Мари', name2: 'THE LANTERNS  Damian Hartley' };
  const о = await H.analyzeChat(0, чат.length - 1);
  const люди = Object.keys(о.relations);
  проверить('отношения игрока без поля «Имя» — под именем из Таверны', люди.includes('Мари') && Object.keys(о.relations['Мари']).length >= 1, JSON.stringify(о.relations));
  проверить('один человек — одно имя: латиница, кириллица, без приставки карточки и пометки в скобках', люди.filter(x => /Damian|Дамиан/.test(x)).join('|') === 'Damian Hartley' && Object.keys(о.relations['Мари']).join('|') === 'Damian Hartley' && Object.keys(о.relations['Нолан'] || {}).join('|') === 'Damian Hartley', JSON.stringify(Object.fromEntries(Object.entries(о.relations).map(([k, v]) => [k, Object.keys(v)]))));
  проверить('смены одного человека под двумя написаниями — одной лентой по ходам', о.relations['Damian Hartley']['Мари'].map(c => c.rel).join(' → ') === 'напарница → напарница, почти друг → друг', JSON.stringify(о.relations['Damian Hartley']));
  проверить('разные фамилии — разные люди, даже с одним именем', люди.includes('Selena Marsh') && люди.includes('Селена Морроу'), люди.join(', '));
  проверить('погода по видам, «безоблачно» — ясно', JSON.stringify(о.stats.weather.map(w => [w.kind, w.times])) === '[["дождь",2],["ясно",1]]' && о.stats.weather[0].example.includes('проливной'), JSON.stringify(о.stats.weather));
  проверить('персонажи без повторов одного человека', о.stats.characters.filter(x => /Damian|Дамиан/.test(x)).length === 1 && о.stats.uniqueCharacters === о.stats.characters.length, о.stats.characters.join(', '));
  контекст = { chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан' };

  const N = await модуль('archive-names.js');
  const имена = new Map([['Селена', 3], ['Selena Marsh', 2], ['Селена Морроу', 2], ['Нолан', 4], ['Nolan Reyes', 1], ['Нолан Рейес', 2]]);
  const карта = N.картаИмён(имена, { главный: '' });
  проверить('короткое имя при двух людях — само по себе; при одном — к нему', !карта.has('Селена') && карта.get('Нолан') === 'Нолан Рейес' && карта.get('Nolan Reyes') === 'Нолан Рейес', JSON.stringify([...карта]));
  проверить('сёстры и тёзки: «Нина/Анна Морозова», «Кира/Мира Белова» — разные; «Пётр Белов» и «Пётр Седов» — разные', !N.одинЧеловек('Нина Морозова', 'Анна Морозова') && !N.одинЧеловек('Кира Белова', 'Мира Белова') && !N.одинЧеловек('Пётр Белов', 'Пётр Седов') && N.одинЧеловек('Маргарита «Рита» Ланская', 'Рита Ланская'));
  проверить('фамилии на слух: Уитфилд и Whitfield — один, Хейл и Морроу — разные',N.одинЧеловек('Нора Уитфилд', 'Nora Whitfield') && !N.одинЧеловек('Selena Marsh', 'Selena Morrow'));
  // Сменила фамилию в браке: невеста Дамиана Mira Holt и жена
  // Дамиана «Мира Хартли» — одна; мать «Мира Хартли» замужем за
  // Леонардом — не невеста Дамиана.
  const связи = [['Mira Holt', 'Damian Hartley'], ['Damian Hartley', 'Mira Holt'], ['Мира Хартли', 'Дамиан Хартли']];
  проверить('сменила фамилию: невеста и жена одного человека — одна', N.сменилаФамилию('Mira Holt', 'Мира Хартли', связи));
  проверить('сменила фамилию: та же фамилия, но другой муж — разные', !N.сменилаФамилию('Mira Holt', 'Мира Хартли', [['Mira Holt', 'Damian Hartley'], ['Мира Хартли', 'Леонард Хартли']]));
  const карта2 = N.картаИмён(new Map([['Mira Holt', 3], ['Мира Хартли', 1], ['Мира', 2]]), { связи });
  проверить('сменила фамилию: одно имя в отчёте, короткое «Мира» — к ней же', карта2.get('Мира Хартли') === 'Mira Holt' && карта2.get('Мира') === 'Mira Holt', JSON.stringify([...карта2]));
}

// --- Родные тёзки: родство в «Отношениях» — разные люди -------------------------
{
  const ход = (cs, us = {}) => ({ is_user: false, send_date: 'x', mes: '[HUD]' + JSON.stringify({ sc: { T: '20:00', Dt: '01.03.2026', L: 'Дом' }, us, cs }) + '[/HUD]' });
  // Сначала оба без родства (сливаются по созвучию), родство — только в третьем ходу.
  const сРодством = [
    ход([{ N: 'Леонард Эшби', Rl: 'Мари: гостья', L: 'Особняк Эшби' }, { N: 'Leonard Ashby', Rl: 'Мари: подруга', L: 'Особняк Эшби' }], { L: 'Особняк Эшби' }),
    { is_user: true, mes: 'ход' },
    ход([{ N: 'Леонард Эшби', Rl: 'Leonard Ashby: сын, наследник', L: 'Особняк Эшби' }, { N: 'Leonard Ashby', Rl: 'Леонард Эшби: отец, строгий', L: 'Особняк Эшби' }]),
  ];
  контекст = { chat: сРодством, chatMetadata: {}, name1: 'Мари', name2: 'Леонард Эшби' };
  const о = await H.analyzeChat(0, сРодством.length - 1);
  const кто = Object.keys(о.relations).sort();
  проверить('родные тёзки: отец и сын — два человека в отношениях, со связью друг к другу', кто.includes('Леонард Эшби') && кто.includes('Leonard Ashby') && Object.keys(о.relations['Леонард Эшби']).includes('Leonard Ashby') && Object.keys(о.relations['Leonard Ashby']).includes('Леонард Эшби'), JSON.stringify(Object.fromEntries(Object.entries(о.relations).map(([k, v]) => [k, Object.keys(v)]))));
  проверить('родные тёзки: раннее отношение к Мари — у каждого своё, не слито', о.relations['Леонард Эшби']['Мари'].map(c => c.rel).join() === 'гостья' && о.relations['Leonard Ashby']['Мари'].map(c => c.rel).join() === 'подруга', JSON.stringify([о.relations['Леонард Эшби'], о.relations['Leonard Ashby']]));
  проверить('родные тёзки: два человека в персонажах и в «Местах»', о.stats.characters.filter(x => /Леонард|Leonard/.test(x)).length === 2 && о.maps.atlas[0].people.filter(p => /Леонард|Leonard/.test(p.name)).length === 2, JSON.stringify([о.stats.characters, о.maps.atlas[0] && о.maps.atlas[0].people]));
  // Без родства те же два написания — один человек.
  const безРодства = [сРодством[0]];
  контекст = { chat: безРодства, chatMetadata: {}, name1: 'Мари', name2: 'Леонард Эшби' };
  const о2 = await H.analyzeChat(0, 0);
  проверить('без записи о родстве — одно имя', о2.stats.characters.filter(x => /Леонард|Leonard/.test(x)).length === 1, JSON.stringify(о2.stats.characters));
  контекст = { chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан' };
  const RG = await модуль('render/relations-graph.js');
  const записи = RG.mergeCharacterRecords([{ N: 'Леонард Эшби', Rl: 'Leonard Ashby: сын' }, { N: 'Leonard Ashby', Rl: 'Мари: подруга' }]);
  const слитые = RG.mergeCharacterRecords([{ N: 'Леонард Эшби', Rl: 'Мари: гость' }, { N: 'Leonard Ashby', Rl: 'Мари: подруга' }]);
  проверить('карточка HUD: отец и сын с одним именем — две записи, без родства — одна', записи.length === 2 && слитые.length === 1, JSON.stringify([записи.length, слитые.length]));
  RG.задатьРодныхТёзок(new Set(['леонард эшби', 'leonard ashby']));
  const наВремя = RG.mergeCharacterRecords([{ N: 'Леонард Эшби' }, { N: 'Leonard Ashby' }]).length;
  RG.задатьРодныхТёзок(null);
  проверить('разбор во время анализа: известные родные тёзки — порознь и без родства в этом ходу, после — как обычно', наВремя === 2 && RG.mergeCharacterRecords([{ N: 'Леонард Эшби' }, { N: 'Leonard Ashby' }]).length === 1);
  const N2 = await модуль('archive-names.js');
  проверить('родные тёзки в карте имён — порознь, короткое «Леонард» — ни к кому', (() => { const к = N2.картаИмён(new Map([['Леонард Эшби', 2], ['Leonard Ashby', 2], ['Леонард', 1]]), { родня: [['Леонард Эшби', 'Leonard Ashby']] }); return !к.has('Леонард Эшби') && !к.has('Leonard Ashby') && !к.has('Леонард'); })());
}

// --- Места: одно место по-русски и по-английски ---------------------------------
{
  const HM = await модуль('history-maps.js');
  const да = [['Ларсен-Тауэр', 'Larsen Tower'], ['Брукфилд-Холл', 'Brookfield Hall'], ['Хартвуд-Филд', 'Hartwood Field'], ['Делакур-Тауэр', 'Delacour Tower']];
  const нет = [['Larsen Tower', 'Larson Tower'], ['Ларсен-Тауэр', 'Larsen Mansion'], ['Бостон', 'Boston Harbor'], ['Larsen Tower', 'Larsen Tower Two'], ['Парк', 'Park']];
  проверить('место на другом языке: «Ларсен-Тауэр» = Larsen Tower, «Брукфилд-Холл» = Brookfield Hall', да.every(([a, b]) => HM.тоЖеМестоНаДругомЯзыке(a, b)), JSON.stringify(да.filter(([a, b]) => !HM.тоЖеМестоНаДругомЯзыке(a, b))));
  проверить('место на другом языке: внутри одного письма и разные здания — разные', нет.every(([a, b]) => !HM.тоЖеМестоНаДругомЯзыке(a, b)), JSON.stringify(нет.filter(([a, b]) => HM.тоЖеМестоНаДругомЯзыке(a, b))));
  const карты = HM.создатьКарты();
  const ход = (место) => ({ scene: { 'Время': '23:00', 'Дата': '01.03.2026' }, characters: [{ 'Имя': 'Дамиан', 'Место': место }], user: { 'Место': место } });
  карты.учесть(ход('Larsen Tower, 45-й этаж'), 1, '01.03.2026');
  карты.учесть(ход('Ларсен-Тауэр, кухня'), 3, '01.03.2026');
  карты.учесть(ход('14, задний двор'), 5, '01.03.2026');
  const атлас = карты.итог().atlas;
  проверить('атлас: одно место под русским названием, номер дома — не место', атлас.length === 1 && атлас[0].place === 'Ларсен-Тауэр' && атлас[0].turns === 4, JSON.stringify(атлас.map(a => [a.place, a.turns])));
}

// --- Фильтр, равный «Все», не показывается ------------------------------------
{
  A.выбратьФильтр('secrets', 'all');
  const секреты = [1, 2].map(i => ({ fact: 'Секрет ' + i, firstFact: 'Секрет ' + i, level: 'high', firstSeen: i, lastSeen: i, statusHistory: [{ status: 'unknown', at: i }], knows: [], unaware: [] }));
  проверить('фильтр: «Нераскрытые 2» при «Все 2» — ряда нет', !A.вкладкаСекретов({ secrets: секреты, moments: {} }, '').includes('hud-arc-filter'));
}

// --- Список чатов персонажа: сразу из прошлого знания, метаданные — только для новых ---
{
  const CS = await модуль('chronicle-store.js');
  const хранилище = {};
  const былоLS = globalThis.localStorage, былFetch = globalThis.fetch;
  globalThis.localStorage = { getItem: (k) => (k in хранилище ? хранилище[k] : null), setItem: (k, v) => { хранилище[k] = String(v); }, removeItem: (k) => { delete хранилище[k]; } };
  const тела = [];
  let файлы = ['a', 'b'];
  globalThis.fetch = async (url, init) => {
    const тело = JSON.parse(init.body); тела.push(тело);
    if (тело.simple) return { ok: true, json: async () => файлы.map(id => ({ file_id: id, file_name: id + '.jsonl' })) };
    return { ok: true, json: async () => файлы.map((id, i) => ({ file_id: id, chat_items: 10 + i, ...(тело.metadata ? { chat_metadata: { integrity: 'int-' + id } } : {}) })) };
  };
  контекст = { chat: [], chatMetadata: {}, characterId: 0, characters: [{ name: 'Дамиан', avatar: 'd.png' }], name2: 'Дамиан' };
  const сразу1 = await CS.чатыПерсонажаСразу();
  проверить('чаты сразу: впервые — только имена, без числа и летописи', сразу1.length === 2 && сразу1.every(ч => ч.известен === false && ч.летопись === null), JSON.stringify(сразу1));
  тела.length = 0;
  const полные1 = await CS.чатыПерсонажа();
  проверить('чаты полностью: новые — с метаданными (integrity → летопись)', тела.some(т => т.metadata) && полные1[0].летопись === 'hud-chronicle-int-a.json' && полные1[1].сообщений === 11, JSON.stringify([тела, полные1]));
  const сразу2 = await CS.чатыПерсонажаСразу();
  проверить('чаты сразу: второй раз — число и летопись из прошлого знания', сразу2[0].известен && сразу2[0].летопись === 'hud-chronicle-int-a.json' && сразу2[1].сообщений === 11, JSON.stringify(сразу2));
  тела.length = 0;
  await CS.чатыПерсонажа();
  проверить('чаты полностью: все знакомы — без метаданных', тела.length === 2 && !тела.some(т => т.metadata), JSON.stringify(тела));
  файлы = ['a', 'b', 'c'];
  тела.length = 0;
  const полные3 = await CS.чатыПерсонажа();
  проверить('чаты полностью: появился новый — снова с метаданными', тела.some(т => т.metadata) && полные3.length === 3 && полные3[2].летопись === 'hud-chronicle-int-c.json', JSON.stringify(тела));
  // Файл «a» заменили другим чатом: сообщений меньше — integrity переспрашиваем.
  const былFetch2 = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const тело = JSON.parse(init.body); тела.push(тело);
    if (тело.simple) return { ok: true, json: async () => файлы.map(id => ({ file_id: id })) };
    return { ok: true, json: async () => файлы.map((id, i) => ({ file_id: id, chat_items: id === 'a' ? 2 : 10 + i, ...(тело.metadata ? { chat_metadata: { integrity: id === 'a' ? 'int-new' : 'int-' + id } } : {}) })) };
  };
  тела.length = 0;
  const полные4 = await CS.чатыПерсонажа();
  проверить('чаты: сообщений стало меньше — integrity переспрошен', тела.filter(т => т.metadata).length === 1 && полные4[0].летопись === 'hud-chronicle-int-new.json', JSON.stringify([тела, полные4[0]]));
  globalThis.fetch = былFetch2;
  globalThis.localStorage = былоLS; globalThis.fetch = былFetch;
  контекст = { chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан' };
}

// --- Частые слова: n лучших без полной сортировки — тот же итог ----------------
{
  const CS2 = await модуль('chat-stats.js');
  const д = CS2.createDashboard({ userName: 'Мари' });
  д.add({ is_user: false, name: 'THE LANTERNS  Дамиан', mes: 'гроза гроза гроза ветер ветер берег берег берег берег маяк' }, null, 1);
  const итог = д.finish();
  проверить('частые слова: по убыванию, при равенстве — по алфавиту', итог.words.map(w => w.word + w.count).join(' ') === 'берег4 гроза3 ветер2 маяк1', JSON.stringify(итог.words));
  проверить('говорящий — без приставки карточки', итог.speakers[0].name === 'Дамиан', JSON.stringify(итог.speakers));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
