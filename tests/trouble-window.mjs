// hud-manager/tests/trouble-window.mjs
//
// «Что-то не так?»: журнал ошибок HUD без текста истории, отчёт без личного,
// частые причины и проверка ассистентом только одного сообщения.
// node tests/trouble-window.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const код = (ф) => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8').replace(/\r\n/g, '\n');
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const ящик = new Map();
globalThis.sessionStorage = { getItem: (к) => ящик.get(к) ?? null, setItem: (к, v) => ящик.set(к, String(v)), removeItem: (к) => ящик.delete(к) };
const узел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, append() {}, appendChild() {}, addEventListener() {} });
globalThis.document = { createElement: узел, createElementNS: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null, addEventListener() {}, head: null, body: узел() };
globalThis.SillyTavern = { getContext: () => ({ chat: [] }) };

const м = (ф) => import(pathToFileURL(path.join(КОРЕНЬ, ф)).href + '?v=' + ВЕРСИЯ);
let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно); } else console.log('✓', что); };

const J = await м('hud-errors.js');
const S = await м('settings.js');
const T = await м('trouble-report.js');
const { т } = await м('i18n.js');
const ОСНОВА = pathToFileURL(КОРЕНЬ).href + '/';
const сбой = (имя, сообщение, места = ['regen.js']) => ({ name: имя, message: сообщение, stack: `${имя}: ${сообщение}\n` + места.map((ф, i) => `    at f (${ОСНОВА}${ф}?v=${ВЕРСИЯ}:${10 + i}:5)`).join('\n') });

/* --- Маскировка --- */
{
  const пары = [
    ["Cannot read properties of undefined (reading 'length')", "Cannot read properties of undefined (reading 'length')"],
    ["Cannot read properties of null (reading 'дополнить')", "Cannot read properties of null (reading 'дополнить')"],
    ['Failed to fetch', 'Failed to fetch'],
    ['foo.bar is not a function', 'foo.bar is not a function'],
    ['x is not defined', 'x is not defined'],
    ['API Error 429: {"error":"слово Веры"}', 'HTTP 429'],
  ];
  for (const [было, стало] of пары) проверить('видно: ' + стало, J.безТекста(было) === стало, J.безТекста(было));
  const тайные = [
    `Unexpected token 'В', "Вера врёт про письмо" is not valid JSON`,
    `Expected ',' or '}' after property value in JSON at position 12 (line 1 column 13) near "Вера врёт"`,
    "Cannot read properties of undefined (reading 'Вера Грей')",
    "Cannot read properties of undefined (reading 'Вера')",
    'Вера пришла домой is not a function',
    'Лорбук «Вера и письмо» не найден',
    'Vera lied about the letter',
    `Failed to execute 'querySelector' on 'Document': '[data-name="Вера"]' is not a valid selector.`,
    "Cannot access 'Вера Грей' before initialization",
    `can't access property "Вера", x is undefined`,
    `undefined is not an object (evaluating 'люди["Вера"].имя')`,
  ];
  for (const s of тайные) { const т1 = J.безТекста(s); проверить('спрятано: ' + s.slice(0, 40), !/вера|vera|письм|letter|врёт|грей/i.test(т1), т1); }
  проверить('пустая ошибка не падает', J.безТекста(undefined) === '' && J.безТекста(null) === '' && typeof J.безТекста(5) === 'string');
}

/* --- Журнал --- */
{
  J.забытьОшибки();
  J.записатьОшибку(сбой('TypeError', "Cannot read properties of undefined (reading 'length')", ['regen.js', 'render/world.js']));
  J.записатьОшибку(сбой('TypeError', "Cannot read properties of undefined (reading 'length')", ['regen.js', 'render/world.js']));
  const с = J.ошибкиHUD();
  проверить('повтор той же ошибки — одна строка со счётчиком', с.length === 1 && с[0].раз === 2);
  проверить('место: файл и строка, без пути к папке', с[0].места.join() === 'regen.js:10,render/world.js:11', с[0].места.join());
  проверить('отмена — не ошибка', J.записатьОшибку({ name: 'AbortError', message: 'x' }) === null && J.ошибкиHUD().length === 1);
  for (let i = 0; i < 40; i++) J.записатьОшибку(сбой('Error', 'x' + i + ' is not defined', ['a' + i + '.js']));
  проверить('журнал не растёт без конца', J.ошибкиHUD().length === 20);
  проверить('чужие адреса в места не попадают', !J.местаКода('at f (https://example.com/other.js:1:2)\nat g (http://127.0.0.1:8000/script.js:3:4)').length);
  J.забытьОшибки();

  const слушатели = {}, написано = [];
  const окно = { addEventListener: (и, f) => { слушатели[и] = f; }, console: { warn: (...а) => написано.push(а), error: (...а) => написано.push(а) } };
  J.следитьЗаОшибками(окно);
  окно.console.warn('[TavernOS HUD] проверка', сбой('TypeError', 'x is not defined'));
  окно.console.warn('чужое расширение', сбой('TypeError', 'y is not defined'));
  окно.console.error('[TavernOS HUD] без ошибки');
  проверить('консоль: в журнал — только ошибки HUD, в консоль — всё как было', J.ошибкиHUD().length === 1 && написано.length === 3);
  слушатели.error({ filename: 'https://example.com/other.js', message: 'z is not defined', error: { name: 'Error', message: 'z', stack: 'at f (https://example.com/other.js:1:1)' } });
  слушатели.unhandledrejection({ reason: 'строка, а не ошибка' });
  слушатели.unhandledrejection({ reason: null });
  проверить('чужие ошибки страницы не берём', J.ошибкиHUD().length === 1);
  слушатели.error({ filename: ОСНОВА + 'index.js?v=1', lineno: 7, message: 'Uncaught ReferenceError: q is not defined', error: null });
  проверить('ошибка из файла HUD без объекта — с местом', J.ошибкиHUD().at(-1).места[0] === 'index.js:7' && J.ошибкиHUD().at(-1).текст === 'q is not defined', JSON.stringify(J.ошибкиHUD().at(-1)));
  J.забытьОшибки();
}

/* --- Настройки в отчёте --- */
{
  const было = { hudEvery: 1, enablePhone: true, era: 'modern', assistantPrompt: '', customStats: [], ownName: 'x', key: '', styleWord: 'plain', tint: null };
  const сейчас = { hudEvery: 3, enablePhone: false, era: 'medieval', assistantPrompt: 'Вера не должна знать', customStats: [{ имя: 'Ревность Веры' }], ownName: 'Вера', key: 'sk-12345', styleWord: 'plain', tint: '#ff0000' };
  const строки = T.изменённыеНастройки(сейчас, было).join(', ');
  проверить('видно: числа, да/нет, варианты из списка', /hudEvery=3/.test(строки) && /enablePhone=false/.test(строки) && /era=medieval/.test(строки), строки);
  проверить('спрятано: тексты, имена, ключи, списки', !/Вер|sk-|ff0000/.test(строки) && /assistantPrompt=\*/.test(строки) && /key=\*/.test(строки), строки);
  проверить('неизменённое не пишем', !/styleWord/.test(строки));
  проверить('короткое английское слово в текстовой настройке — тоже спрятано', T.изменённыеНастройки({ a: 'secret' }, { a: '' })[0] === 'a=*');
}

/* --- Отчёт --- */
{
  J.записатьОшибку(сбой('SyntaxError', `Unexpected token 'В', "Вера врёт" is not valid JSON`));
  const отчёт = T.собратьОтчёт({ вид: 'looks', слова: 'поехала вкладка', состояние: { есть: true } });
  проверить('отчёт: версия, вид, слова игрока, ошибка с местом', отчёт.startsWith('TavernOS HUD ' + ВЕРСИЯ) && отчёт.includes(т('Криво выглядит')) && отчёт.includes('поехала вкладка') && отчёт.includes('regen.js:10'), отчёт);
  проверить('в отчёте нет текста истории', !/врёт/.test(отчёт));
  проверить('пустой вызов не падает', T.собратьОтчёт().includes('TavernOS HUD'));
  проверить('сломанный ответ — отдельной частью', T.собратьОтчёт({ сбой: 'СКЕЛЕТ' }).trim().endsWith('СКЕЛЕТ'));
  const ua = {
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36': 'Chrome 131, Windows',
    'Mozilla/5.0 (Linux; Android 14; Pixel) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36': 'Chrome 130, Android 14',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1': 'Safari 17.5, iPhone iOS 17',
    'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0': 'Firefox 128, Linux',
    '': '?, ?',
  };
  for (const [s, ждём] of Object.entries(ua)) проверить('браузер: ' + ждём, T.браузерСловами(s) === ждём, T.браузерСловами(s));
  J.забытьОшибки();
}

/* --- Частые причины --- */
{
  const н = (о) => T.находки({ ошибки: [], сервер: ВЕРСИЯ, версия: ВЕРСИЯ, s: { hudEvery: 1 }, состояние: { есть: true }, ...о }).map(x => x.к).join();
  проверить('всё хорошо — советов нет', н({}) === '');
  проверить('в браузере старая версия', н({ сервер: '99.0.0' }) === 'cache');
  проверить('версию сервера не узнали — молчим', н({ сервер: '' }) === '');
  проверить('HUD не в каждом ответе — только когда его нет', н({ s: { hudEvery: 3 }, состояние: {} }) === 'every' && н({ s: { hudEvery: 3 } }) === '' && н({ s: { hudEvery: 3 }, состояние: { сломан: true } }) === '');
  проверить('тормозит — готовые настройки', н({ вид: 'slow' }) === 'slow');
  const среда = await T.узнатьСреду({ взять: async () => { throw new Error('нет сети'); } });
  проверить('Таверна не ответила — не падает', среда.таверна === '' && среда.наСервере === '');
  const чужое = await T.узнатьСреду({ взять: async () => ({ ok: true, json: async () => ({ pkgVersion: '<b>x</b>', version: '1.2.3' }) }) });
  проверить('в версию не попадёт разметка', чужое.таверна === '' && чужое.наСервере === '1.2.3');
}

/* --- Вопрос ассистенту --- */
{
  const { проПропуски } = await м('assistant-fill.js');
  проверить('«не хватает» просит дописать: список полей уйдёт', проПропуски(T.вопросАсику('empty')));
  // Список полей — до 17 тысяч токенов: он нужен, только чтобы дописать.
  проверить('остальные виды список полей не тянут', ['wrong', 'other', 'missing', ''].every(к => !проПропуски(T.вопросАсику(к))));
  проверить('слова игрока идут вслед за вопросом', T.вопросАсику('wrong', '  не тот город ').endsWith('\n\nне тот город'));
  проверить('с видом и кнопками ассистент не предлагается', ['looks', 'dead', 'save', 'slow'].every(к => !T.вид(к).асик) && ['empty', 'wrong', 'missing', 'other'].every(к => T.вид(к).асик));
  const правила = T.правилаПроверки({ id: 7, есть: false, s: { hudEvery: 3 } });
  проверить('ассистент знает, что HUD пишется не каждый раз', правила.includes('#7') && правила.includes('every 3th'));
  const а = код('render/assistant.js');
  for (const [что, кусок] of [['одно сообщение', 'проверка ? 1 : settings.assistantContextMessages'], ['без карточек', 'cards: !проверка &&'], ['без персоны', 'persona: !проверка &&'], ['без заметок автора', 'note: !проверка &&'], ['без лорбуков', "!проверка && typeof О.лорбуки"], ['без памяти', 'помнить = !проверка &&'], ['без свайпов', 'swipes: проверка ? null'], ['без запроса к модели', '!в.запросы.length && !проверка'], ['доступ к прошлому — всегда спросить', "р.сессия.проверка !== true) { await решить"], ['правки сами не применяются', "=== 'allow' && р.сессия.проверка !== true) в.сами"]]) проверить('проверка: ' + что, а.includes(кусок));
}

/* --- Кнопки на местах --- */
{
  const и = код('index.js');
  проверить('журнал подключён первым', и.trimStart().startsWith("import './hud-errors.js"));
  проверить('значок в шапке, строка внизу карточки и «Что случилось?»', (и.match(/class="hud-help-btn"/g) || []).length === 2 && и.includes("'hud-restore-btn hud-help-btn hud-help-why'"));
  проверить('уведомление зовёт разобраться: и отдельный HUD, и вместе с ответом', код('regen.js').includes("кнопка: 'Разобраться'") && и.includes("кнопка: 'Разобраться'"));
  проверить('в настройках окно открывается всегда', код('settings-friendly.js').includes('открыть: () => открытьОтчёт()'));
}

/* --- Найдено ревизией --- */
{
  const L = await м('assistant-log.js');
  const сесс = (id, когда, проверка) => ({ ...L.новаяСессия(), id, когда, разговор: [], ...(проверка ? { проверка: true, проСообщение: { дата: 'д', имя: 'Вера', номер: 4 } } : {}) });
  const прежний = S.settings.assistantKeepSessions;
  S.settings.assistantKeepSessions = 1;
  const мета = {}, есть = () => L.сессииЧата(мета).map(с => с.id).sort().join();
  L.вписатьСессию(мета, сесс('разговор', 10), true);
  L.вписатьСессию(мета, сесс('п1', 20, true), true);
  проверить('проверка не стирает обычный разговор', есть() === 'п1,разговор', есть());
  L.вписатьСессию(мета, сесс('п2', 30, true), true);
  проверить('новая проверка сменяет прежнюю', есть() === 'п2,разговор', есть());
  S.settings.assistantKeepSessions = прежний;
  const откуда = { ...сесс('п3', 40, true), разговор: [{ id: 'з', q: 'в', a: 'о', карты: [] }] }, ветка = L.веткаСессии(откуда, 'з', 'a', 'Ветка');
  проверить('ветка проверки остаётся проверкой того же сообщения', ветка.проверка === true && ветка.проСообщение.номер === 4);
  const чат = [{ name: 'Вера', send_date: 'а' }, { name: 'Вера', send_date: 'б' }];
  проверить('сообщение проверки удалили — чужое не подставится', L.найтиСообщение([чат[1]], L.отпечаток(чат[0], 0)) === -1);

  проверить('готовая тема в отчёте словом, своё значение — нет', T.изменённыеНастройки({ themePreset: 'kawaii' }, { themePreset: '' }).join() === 'themePreset=kawaii' && T.изменённыеНастройки({ themePreset: 'vera' }, { themePreset: '' }).join() === 'themePreset=*' && T.изменённыеНастройки({ note: 'kawaii' }, { note: '' }).join() === 'note=*');
  const н = (s, состояние = {}) => T.находки({ ошибки: [], сервер: ВЕРСИЯ, версия: ВЕРСИЯ, s, состояние }).map(x => x.к).join();
  проверить('HUD только по кнопке — причина названа', н({ autoInject: false, hudSeparate: false }) === 'button' && н({ autoInject: false, hudSeparate: true, hudEvery: 1 }) === '' && н({ autoInject: false }, { есть: true }) === '');
  const о = код('report-window.js'), и = код('index.js'), р = код('regen.js');
  проверить('окно устарело — токены не тратятся', о.includes('if (устарело()) { открытьОтчёт(); return; }') && о.includes('if (устарело()) открытьОтчёт(); else помощь.создать(id)'));
  проверить('пока ответ пишется, создавать и спрашивать не предлагаем', о.includes('id !== null && !пишется && !МОДЕЛЬ_МОЛЧИТ.has(код) && !сразу.есть') && о.includes('помощь?.ассистент && id !== null && !пишется') && и.includes('генерацииHUD.has(ключГенерацииHUD(String(id)))'));
  проверить('поломку уже исправили — «Разобраться» всё равно откроет окно', код('hud-diagnostics.js').includes('if (!valid()) { bar?.remove(); открытьОтчёт(); return; }'));
  проверить('первое нажатие переживает перерисовку карточки', и.includes('if (кнопка && !кнопка.isConnected && m &&'));
  проверить('ошибка самого HUD попадает в журнал', р.includes("console.error('[TavernOS HUD] HUD не обновлён', err)"));
}

/* --- «Починить HUD»: вырезать всё, что осталось от HUD, и ничего больше --- */
{
  const H = await м('hud-block.js'), Р = 'Вера открыла дверь.\n\n— Заходи.', К = '\x60\x60\x60';
  const J = '{"sc":{"T":"10:05"},"cs":[{"N":"Вера","H":"здорова"}]}', Ц = '[HUD]\n' + К + 'json\n' + J + '\n' + К + '\n[/HUD]';
  const обломки = {
    'целый': Ц, 'ломаный': '[HUD]\n' + К + 'json\n{"sc":["T":"1"}},"cs":[{"N":"Вера"}}}]\n' + К + '\n[/HUD]',
    'оборван в середине': '[HUD]\n' + К + 'json\n{"sc":{"T":"10:05"},"cs":[{"N":"Ве', 'оборван на «{»': '[HUD]\n' + К + 'json\n{', 'оборван на код-блоке': '[HUD]\n' + К,
    'одна метка': '[HUD]', 'обрывок метки': '[HU', 'пустая пара': '[HUD]\n[/HUD]', 'слова вместо данных': '[HUD]\nбез изменений\n[/HUD]',
    'закрывающая оборвана': Ц.slice(0, -2), 'без открывающей': Ц.slice(6), 'без меток': К + 'json\n' + J + '\n' + К, 'голый JSON': J,
    'начат дважды': '[HUD]\n' + К + 'json\n{\n\n' + Ц, 'два целых': Ц + '\n\n' + Ц, 'жирные метки': '**[HUD]**\n' + К + 'json\n' + J + '\n' + К + '\n**[/HUD]**', 'в общем код-блоке': К + 'json\n[HUD]\n' + J + '\n[/HUD]\n' + К,
  };
  for (const [что, о] of Object.entries(обломки)) {
    const конец = H.вырезатьHUD(Р + '\n\n' + о), начало = H.вырезатьHUD(о + '\n\n' + Р);
    проверить('вырезан: ' + что, конец.текст === Р && конец.куски.length > 0, JSON.stringify(конец.текст));
    if (что !== 'обрывок метки' && что !== 'закрывающая оборвана' && что !== 'оборван на код-блоке') проверить('вырезан в начале ответа: ' + что, начало.текст === Р, JSON.stringify(начало.текст));
  }
  const целы = ['Он сказал [HUD] и ушёл.', '(OOC: [HUD] не пиши)\nДальше', К + 'js\nlet a = {"x":1}\n' + К, К + 'json\n{"name":"чужой трекер","scene":{"a":1}}\n' + К, '<think>[HUD]\n' + Ц + '</think>Рассказ', 'Текст\n[HUD_SUMMARY]итог[/HUD_SUMMARY]', 'Текст\n[HUD_OFF:abc123] итог [/HUD_OFF]', '  отступ\n\n\nдальше  ', 'сердце <3', ''];
  проверить('рассказ, рассуждения, сводки и чужой код не тронуты', целы.every(t => { const р = H.вырезатьHUD(t); return р.текст === t && !р.куски.length; }), целы.filter(t => H.вырезатьHUD(t).куски.length).join(' | '));
  проверить('сводка после оборванного HUD остаётся', H.вырезатьHUD(Р + '\n\n[HUD]\n' + К + 'json\n{"sc":{"T":"1\n\n[HUD_SUMMARY]итог[/HUD_SUMMARY]').текст === Р + '\n\n[HUD_SUMMARY]итог[/HUD_SUMMARY]');
  проверить('новый HUD — вместо последнего, обломок уходит, текст вокруг цел', H.вставитьHUD('А\n\n[HUD]\n' + К + 'json\n{\n\n' + Ц + '\n\nБ', '§') === 'А\n\n§\n\nБ' && H.вставитьHUD(Р, '§') === null);
  const хвост = '",\n "H": "здорова",\n "W": [\n  {"i": "плащ", "s": "цел"},\n  {"i": "шарф"}\n ]\n  }\n ],\n "us": {\n  "N": "Артём"\n }\n}\n' + К + '\n[/HUD]', словами = '[HUD]\n== Сцена ==\nВремя: 10:05\nПогода: ясно\n(заметка)\n== Вера ==\nМысли: хорошо';
  проверить('хвост HUD без начала уходит целиком, реплика перед ним цела', H.вырезатьHUD('"Привет", — сказала она.\n' + хвост).текст === '"Привет", — сказала она.' && H.версииИзКусков(H.вырезатьHUD(хвост).куски).length === 1);
  проверить('HUD обычным текстом уходит, рассказ после него остаётся', H.вырезатьHUD(Р + '\n\n' + словами + '\n\nОна ушла.').текст === Р + '\n\nОна ушла.' && H.вырезатьHUD('[HUD]\nОн сказал: привет.\nИ ушёл.').текст === 'Он сказал: привет.\nИ ушёл.');
  { const т0 = performance.now(); H.вырезатьHUD('[HUD]\n' + ' '.repeat(50000) + '\n' + '- * '.repeat(8000) + 'ы\n' + 'Ключ: знач\n'.repeat(20000)); проверить('длинный мусор разбирается быстро', performance.now() - т0 < 500); }
  проверить('в версии идёт то, что можно вернуть', H.версииИзКусков(['[HUD]', Ц, К + 'json\n' + J + '\n' + К]).join() === [Ц, Ц].join());
  const и = код('index.js'), р = код('regen.js');
  проверить('кнопка режет через вырезатьHUD и не мешает идущей генерации', и.includes('= вырезатьHUD(oldText);') && и.includes("if (Date.now() - нажато < 1500) return;") && и.includes("createBtn?.classList.contains('hud-spinning')) return;"));
  проверить('«Создать HUD» тоже убирает обломки', р.includes('вставитьHUD(текущийТекст, newHudText)') && и.includes("вырезатьHUD(source).текст.trimEnd()"));
}

/* --- Осколок вместо HUD --- */
{
  // Разбор снимает экранирование через textarea: у заглушки значение — её же текст.
  const прежний = document.createElement;
  document.createElement = () => ({ ...узел(), set innerHTML(v) { this.value = v; } });
  const П = await м('hud-parser.js'), Сн = await м('hud-snapshot.js'), Р = await м('regen.js'), Д = await м('hud-diagnostics.js');
  const осколки = ['{"T":"10:00","Dt":"12.05.2026"}', '{"N":"Вера","Th":"молчит"}'], целый = '{"sc":{"T":"10:00"},"cs":[{"N":"Вера","H":"здорова"}]}';
  // Разбор дополняет любую находку пустой схемой: по ключам осколок неотличим от HUD.
  проверить('осколок показывать нечем, целый HUD есть чем', осколки.every(о => !Сн.непусто(П.parseHUDComplex(о))) && Сн.непусто(П.parseHUDComplex(целый)));
  проверить('перегенерация осколок не записывает', осколки.every(о => !Р.естьОсноваHUD(П.parseHUDComplex(о))) && Р.естьОсноваHUD(П.parseHUDComplex(целый)));
  проверить('карточка из осколка не собирается', код('index.js').includes('if (block.closed && !непусто(data)) throw'));
  const сломан = 'Вера молчит.\n\n[HUD]\n```json\n{"sc":["T":"10:05"}},"cs":[{"N":"Вера"}}}]\n```\n[/HUD]';
  const сбой = Д.сбойСообщения({ chat: [{ mes: сломан }] }, 0, false);
  проверить('ассистент видит место поломки и без сохранённого отчёта', /broken/.test(сбой) && сбой.includes('👉'), сбой.slice(0, 200));
  проверить('целому HUD сбой не приписан', Д.сбойСообщения({ chat: [{ mes: сломан }] }, 0, true) === '' && Д.сбойОтвета('[HUD]\n```json\n' + целый + '\n```\n[/HUD]') === null);
  document.createElement = прежний;
}

/* --- Перевод --- */
{
  const словарь = код('i18n-en.js');
  const строки = [...T.ВИДЫ.flatMap(в => [в.имя, в.вопрос]), ...[...код('trouble-report.js').matchAll(/т\('([^']*[а-яё][^']*)'\)/gi), ...код('report-window.js').matchAll(/(?:т|раздел|кнопка|раскрыть)\('([^']*[а-яё][^']*)'/gi)].map(x => x[1])].filter(Boolean);
  const нет = [...new Set(строки)].filter(s => !словарь.includes(JSON.stringify(s) + ':'));
  проверить('перевод: все подписи окна в словаре', !нет.length, нет.join(' | '));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
