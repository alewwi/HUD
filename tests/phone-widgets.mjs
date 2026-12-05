// hud-manager/tests/phone-widgets.mjs
//
// Виджеты главного экрана телефона (render/phone-widgets.js, phone-widget-list.js)
// и их раскладка в настройках (render/phone-settings.js):
// — по умолчанию стоят одни «дела» во всю ширину, как было до виджетов;
// — испорченные настройки (чужой вид, повтор, не тот размер) не ломают экран;
// — виджеты и плитки стоят в одном порядке, виджет без места — наверху;
// — каждый вид собирается из данных, которые HUD уже хранит, и прячется пустым;
// — в запасе лежат виджеты, которых нет на экране, — для правки без перерисовки;
// — фото виджета — только наш data:-снимок, ключ — из букв и цифр.
// Без модели: node tests/phone-widgets.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.innerWidth = 1000; globalThis.innerHeight = 800;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {} };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };

const { settings } = await м('settings.js');
const список = await м('render/phone-widget-list.js');
const В = await м('render/phone-widgets.js');
const н = await м('render/phone-settings.js');
const PH = await м('render/phone.js');
const чисто = (s) => String(s).replace(/[​-‍⁠﻿]/g, '');

// --- Настройки ---------------------------------------------------------------------
settings.phoneWidgets = null;
проверить('по умолчанию — одни «дела» во всю ширину', JSON.stringify(список.виджетыНастроек()) === '[{"k":"next","s":"w"}]');
settings.phoneWidgets = [{ k: 'weather', s: 's' }, { k: 'weather', s: 'w' }, { k: 'evil', s: 's' }, null, 'x', { k: 'note', s: 'huge' }];
проверить('чужой вид и повтор отброшены, размер — малый или широкий',
  JSON.stringify(список.виджетыНастроек()) === '[{"k":"weather","s":"s"},{"k":"note","s":"w"}]', JSON.stringify(список.виджетыНастроек()));
settings.phoneWidgets = [];
проверить('пустой список — виджетов нет совсем', список.виджетыНастроек().length === 0);
проверить('id виджета не путается с приложением', список.этоВиджет('w:weather') && !список.этоВиджет('weather') && !список.этоВиджет('w:evil'));

settings.enableMusic = false;
проверить('«Музыка» без музыки сцены недоступна', !список.виджетДоступен('music'));
settings.enableMusic = true;
проверить('с музыкой сцены — доступна', список.виджетДоступен('music'));
settings.phoneAppWeather = false;
проверить('выключенное приложение — без виджета', !список.виджетДоступен('weather'));
settings.phoneAppWeather = true;
проверить('«Фото» не зависит от приложений', список.виджетДоступен('photo'));

// --- Порядок -------------------------------------------------------------------------
settings.phoneWidgets = [{ k: 'weather', s: 's' }, { k: 'note', s: 'w' }];
settings.phoneHomeOrder = ['calls', 'w:note', 'messages'];
settings.phoneDock = ['w:weather', 'calls'];
{
  const п = н.порядокГлавного();
  проверить('виджет без места в порядке — наверху', п[0] === 'w:weather', п.join(','));
  проверить('виджет со своим местом стоит там', п.indexOf('w:note') === 2 && п[1] === 'calls', п.join(','));
  проверить('в док виджет не попадает', JSON.stringify(н.докГлавного()) === '["calls"]', JSON.stringify(н.докГлавного()));
}
settings.phoneHomeOrder = ['w:music', 'calls'];
проверить('убранный виджет из порядка выпадает', !н.порядокГлавного().includes('w:music'));
{
  const р = н.раскладкаГлавного([{ id: 'w:weather' }, { id: 'w:note' }, { id: 'calls' }, { id: 'messages' }]);
  проверить('сетка смешивает виджеты и плитки по порядку', р.сетка.map(a => a.id).join(',') === 'w:weather,w:note,messages', р.сетка.map(a => a.id).join(','));
  проверить('док — только плитки', р.док.map(a => a.id).join(',') === 'calls');
}
settings.phoneDock = [];

// --- Правка ----------------------------------------------------------------------------
settings.phoneWidgets = [{ k: 'weather', s: 's' }];
settings.phoneHomeOrder = ['calls', 'w:weather'];
{
  const д = н.правкаВиджетов('add', 'note');
  проверить('новый виджет — малый и наверху', д.phoneWidgets[0].k === 'note' && д.phoneWidgets[0].s === 's' && д.phoneHomeOrder[0] === 'w:note', JSON.stringify(д));
  проверить('второй такой же не добавляется', н.правкаВиджетов('add', 'weather') === null);
  const р = н.правкаВиджетов('size', 'weather');
  проверить('размер переключается', р.phoneWidgets[0].s === 'w');
  const у = н.правкаВиджетов('remove', 'weather');
  проверить('убранный уходит и из порядка', !у.phoneWidgets.length && !у.phoneHomeOrder.includes('w:weather'));
  settings.phoneAppNotes = false;
  проверить('виджет выключенного приложения не добавляется', н.правкаВиджетов('add', 'note') === null);
  settings.phoneAppNotes = true;
}

// --- Сборка на телефоне --------------------------------------------------------------
settings.phoneWidgets = [{ k: 'next', s: 'w' }, { k: 'weather', s: 's' }, { k: 'health', s: 'w' }, { k: 'message', s: 's' }, { k: 'note', s: 'w' }, { k: 'photo', s: 's' }];
settings.phoneHomeOrder = [];
settings.enableMusic = false;
const чаты = {
  'Олег': { owner: 'Вера', messages: ['Олег → Вера: Ты где? | 14:02 | unread', 'Олег → Вера: Позвони, как сможешь [PHOTO: закат] | 14:05 | unread'] },
  'Мама': { owner: 'Вера', messages: ['Вера → Мама: Буду к ужину | 09:10 | read'] },
};
const phone = {
  owner: 'Вера',
  notes: [{ title: 'Купить', text: 'Хлеб, молоко, батарейки для пульта', time: '12:40' }, { title: 'Идеи подарка', time: '05.03.2031, 18:00' }],
  health: { steps: '6 400', pulse: '74', sleep: '00:30–07:10' },
  calendar: [{ date: '06.03.2031', title: 'Стоматолог', time: '16:00' }],
};
const scene = { 'Погода': 'мелкий дождь, +9°C, ветер с реки', 'Время': '15:10', 'Дата': 'Четверг, 06.03.2031' };
const world = { forecast: ['Вечер | Дождь | +7°C', 'Ночь | Ясно | +3°C', 'Утро | Облачно | +5°C'] };
const html = чисто(PH.buildPhoneTabsHTML(чаты, 'u', true, 'Вера', phone, 'Четверг, 06.03.2031', '15:10', [{ 'Имя': 'Вера', 'Место': 'Набережная, у моста' }], { scene, world, mesId: 0 }));
const сетка = (html.match(/<div class="hud-phone-app-grid">([\s\S]*?)<\/div>\s*<div class="hud-pw-pool"/) || [])[1] || '';
const виджет = (k) => (сетка.match(new RegExp(`<div class="hud-phone-widget hud-pw hud-pw-${k}[^"]*"[^>]*>`)) || [])[0] || '';
проверить('виджеты стоят в сетке рядом с плитками', /data-home-id="w:weather"/.test(сетка) && /data-home-id="calls"/.test(сетка));
проверить('порядок виджетов — как в настройках', сетка.indexOf('w:next') < сетка.indexOf('w:weather') && сетка.indexOf('w:weather') < сетка.indexOf('w:note'));
проверить('размер — в data-s', /data-s="w"/.test(виджет('next')) && /data-s="s"/.test(виджет('weather')));
проверить('виджет открывает своё приложение', /data-phone-app="weather"/.test(виджет('weather')) && /data-phone-app="notes"/.test(виджет('note')));
проверить('погода: температура, место и небо по погоде', /hud-pw-temp">\+9°/.test(сетка) && сетка.includes('Набережная') && /hud-pw-weather sky-rain/.test(виджет('weather')), виджет('weather'));
проверить('погода: прогноз — только в широком (.pw-wo)', /hud-pw-fcs pw-wo/.test(сетка));
проверить('здоровье: шаги, сон и пульс', /6 400|6,400/.test(сетка) && сетка.includes('6 ч 40 м<') && /74<em>/.test(сетка), (сетка.match(/hud-pw-health[\s\S]{0,900}/) || [''])[0]);
проверить('сообщение: свежая переписка первой, вложение словом', /data-pw-chat="subchat-u-0"/.test(сетка) && сетка.includes('Позвони, как сможешь</small>'), (сетка.match(/hud-pw-msgs[\s\S]{0,600}/) || [''])[0]);
проверить('сообщение: непрочитанные — значком', /hud-pw-badge">2</.test(сетка));
проверить('сообщение: своё — с «Вы:»', сетка.includes('<i>Вы: </i>Буду к ужину'));
проверить('заметка: заголовок, текст и счёт', сетка.includes('Купить') && сетка.includes('батарейки') && /is-note[^>]*>[\s\S]*?<em>2<\/em>/.test(сетка));
// Сверху — самое последнее по времени, как в приложениях «Заметки» и «Кошелёк»:
// склейка ходов дописывает новое в конец, а модель пишет и от новых к старым.
{
  const о = (тел) => ({ uid: 'u', владелец: 'Вера', phone: тел, sceneDate: 'Четверг, 31.10.2024' });
  const главная = (h) => ((h.match(/hud-pw-note"><b>([^<]*)</) || [])[1] || '');
  const склеено = { notes: [{ title: 'Список дел', time: '21.10.2024, 09:30' }, { title: 'Пароль от Wi-Fi', time: '27.10.2024, 08:35' }, { title: 'Позвонить маме', time: 'Вчера, 19:55' }, { title: 'Свежая мысль', time: 'Сегодня, 21:28' }] };
  проверить('заметка: свежая из конца склеенного списка, а не давняя первая', главная(чисто(В.разметкаВиджета('note', 'w', о(склеено)))) === 'Свежая мысль', главная(чисто(В.разметкаВиджета('note', 'w', о(склеено)))));
  const отНовых = { notes: [{ title: 'Позвонить маме', time: 'Вчера, 19:55' }, { title: 'Пароль от Wi-Fi', time: '27.10.2024, 08:35' }, { title: 'Свежая мысль', time: '21:28' }] };
  проверить('заметка: голые часы — это день сцены, свежее вчерашней', главная(чисто(В.разметкаВиджета('note', 'w', о(отНовых)))) === 'Свежая мысль');
  const безВремени = { notes: [{ title: 'Новая' }, { title: 'Старая' }] };
  проверить('заметка без времени: первая в списке (склейка ставит новое в начало) — свежая', главная(чисто(В.разметкаВиджета('note', 'w', о(безВремени)))) === 'Новая');
  const кош = { wallet: { balance: '1000', currency: '₽', transactions: [{ title: 'Кофейня', amount: '-300', time: 'Вчера, 09:00' }, { title: 'Такси', amount: '-450' }, { title: 'Зарплата', amount: '+50000', time: '14:30' }] } };
  const строкиКош = (h) => [...h.matchAll(/<li class="is-(?:in|out)[^"]*"><i[^>]*>[^<]*<\/i><span>([^<]*)</g)].map(x => x[1]);
  const вид = строкиКош(чисто(В.разметкаВиджета('wallet', 'w', о(кош))));
  проверить('кошелёк: свежая операция сверху, без времени — на своём месте', вид.join(',') === 'Зарплата,Такси,Кофейня', вид.join(','));
  const W = await м('render/wallet-transfers.js');
  проверить('приложение «Кошелёк» — в том же порядке, что виджет', W.операцииСначалаНовые(кош.wallet.transactions, 'Четверг, 31.10.2024').map(t => t.title).join(',') === 'Зарплата,Такси,Кофейня');
  проверить('кошелёк: пусто и мусор не роняют', W.операцииСначалаНовые(null, '').length === 0 && W.операцииСначалаНовые([null, 5, { title: 'Ок' }], '').length === 1);
  const приложение = чисто(PH.buildPhoneTabsHTML({}, 'q', true, 'Вера', { owner: 'Вера', ...склеено, ...кош }, 'Четверг, 31.10.2024', '22:30', [], {}));
  const видЗаметок = приложение.slice(приложение.indexOf('data-phone-view="notes"'));
  const перваяВПриложении = приложение.includes('data-phone-view="notes"') ? (видЗаметок.match(/Свежая мысль|Позвонить маме|Пароль от Wi-Fi|Список дел/) || [])[0] : 'нет вида заметок';
  проверить('приложение «Заметки» и виджет начинают с одной и той же', перваяВПриложении === 'Свежая мысль', перваяВПриложении);
}
// Склейка ходов: все списки, которые видит игрок, — новое в начале (carryover.js → новыеСверху).
{
  const К = await м('render/carryover.js');
  const тел = { owner: 'Вера', notes: [{ title: 'Давняя', time: '20.10.2024, 09:00' }, { title: 'Свежая', time: 'Сегодня, 21:00' }, { title: 'Средняя', time: 'Вчера, 18:00' }],
    search: ['первый', 'второй'], maps: ['Дом', 'Работа'], rumors: ['р1', 'р2'], cityTalk: ['к1', 'к2'],
    contacts: [{ name: 'Ада' }, { name: 'Богдан' }], calendar: [{ date: '01.11', title: 'А' }, { date: '02.11', title: 'Б' }], healthLog: [{ день: 1 }, { день: 2 }] };
  Object.defineProperty(тел, '__слухиВпервые', { value: { р1: 1 }, enumerable: false });
  const сырые = { scene: { 'Дата': 'Четверг, 31.10.2024' }, phone: тел,
    chatsMap: { 'Мама': { messages: ['m1', 'm2'] } },
    memory: { timeline: ['08:00 - встала', '09:00 - кофе'], important: ['ф1', 'ф2'], secrets: [{ fact: 'с1' }, { fact: 'с2' }], guns: ['г1', 'г2'] },
    letters: [{ text: 'п1' }, { text: 'п2' }], satchel: { notes: [{ title: 'з1' }, { title: 'з2' }] } };
  const снимок = JSON.stringify(сырые);
  const н = К.новыеСверху(сырые);
  проверить('склейка: хронология, важное, секреты, ружья — новое в начале', н.memory.timeline.join('|') === '09:00 - кофе|08:00 - встала' && н.memory.important.join() === 'ф2,ф1' && н.memory.secrets[0].fact === 'с2' && н.memory.guns.join() === 'г2,г1');
  проверить('склейка: заметки по времени, свежая первой', н.phone.notes.map(x => x.title).join() === 'Свежая,Средняя,Давняя', н.phone.notes.map(x => x.title).join());
  проверить('склейка: поиск, карты, слухи, письма, шкатулка — новое в начале', н.phone.search.join() === 'второй,первый' && н.phone.maps.join() === 'Работа,Дом' && н.phone.rumors.join() === 'р2,р1' && н.letters[0].text === 'п2' && н.satchel.notes[0].title === 'з2');
  проверить('склейка: контакты, календарь, журнал здоровья и переписка не тронуты', н.phone.contacts[0].name === 'Ада' && н.phone.calendar[0].title === 'А' && н.phone.healthLog[0].день === 1 && н.chatsMap['Мама'].messages.join() === 'm1,m2');
  проверить('склейка: невидимые пометки телефона (впервые увиденные слухи) на месте', н.phone.__слухиВпервые && н.phone.__слухиВпервые.р1 === 1);
  проверить('склейка: исходные данные не меняются', JSON.stringify(сырые) === снимок);
  проверить('склейка: повторный проход ничего не переворачивает обратно', К.новыеСверху(н) === н);
  проверить('склейка: пустое и странное не роняет', К.новыеСверху(null) === null && К.новыеСверху({}).constructor === Object && !!К.новыеСверху({ memory: null, phone: [], satchel: 5 }));
}
проверить('дела: день недели и число сцены', /hud-pw-cal"><small>Четверг<\/small><b>6<\/b>/.test(сетка));
проверить('фото без снимка — пустое (прячется вне правки)', /is-empty/.test(виджет('photo')) && !/<img/.test(виджет('photo')));
проверить('ни одной картинки по ссылке', !/src="http|url\(['"]?http/.test(сетка));
const запас = (html.match(/<div class="hud-pw-pool" hidden>([\s\S]*?)<\/div>\s*<\/div>\s*<div class="hud-phone-app-view/) || html.match(/<div class="hud-pw-pool" hidden>([\s\S]*)$/) || [])[1] || '';
проверить('в запасе — виджеты, которых нет на экране', /data-w="calls"|data-w="music"/.test(запас) === false && !/data-w="weather"/.test(запас));
проверить('полоса правки в разметке', html.includes('data-pw-done') && html.includes('data-pw-add'));
проверить('старого виджета дел нет', !/<button type="button" class="hud-phone-widget" data-phone-app="calendar">/.test(html));

// Пустые данные: виджет собирается, но помечен пустым.
{
  const пусто = чисто(PH.buildPhoneTabsHTML({}, 'e', true, 'Вера', { owner: 'Вера' }, '', '', [], {}));
  проверить('без данных виджеты пустые, а не сломанные', /hud-pw-weather is-empty/.test(пусто) && /hud-pw-message is-empty/.test(пусто) && /hud-pw-note is-empty/.test(пусто), пусто.slice(0, 300));
}
// Экран без виджетов: только плитки, как до них.
settings.phoneWidgets = [];
{
  const без = чисто(PH.buildPhoneTabsHTML(чаты, 'b', true, 'Вера', phone, '06.03.2031', '15:10', [], { scene, world }));
  const с = (без.match(/<div class="hud-phone-app-grid">([\s\S]*?)<\/div>\s*<div class="hud-pw-pool"/) || [])[1] || '';
  проверить('без виджетов в сетке одни плитки', !/hud-pw /.test(с) && /data-home-id="calls"/.test(с));
  проверить('все виджеты ждут в запасе', (без.match(/data-w="/g) || []).length >= 5);
}

// --- Последние переписки ----------------------------------------------------------------
{
  const п = В.последниеПереписки(чаты, 'Вера', '06.03.2031', 'u', [{ name: 'Котик', realName: 'Олег' }], 3);
  проверить('контакт под своим именем — как записан в телефоне', п[0].имя === 'Котик', JSON.stringify(п[0]));
  проверить('номер чата — тот же, что у строки в «Сообщениях»', п[1].цель === 'subchat-u-1');
}

// --- Фото: только наш снимок ------------------------------------------------------------
const снимок = 'data:image/webp;base64,AAAA';
проверить('снимок виджета — в правиле обоев владельца', н.правилоОбоев('abc1', { pw: { img: снимок } }).includes('.hud-pw-photo .hud-pw-img') && н.правилоОбоев('abc1', { pw: { img: снимок } }).includes(снимок));
проверить('ссылка вместо снимка не проходит', !н.правилоОбоев('abc1', { pw: { img: 'https://evil.example/x.png' } }).includes('evil'));
проверить('кусок CSS вместо снимка не проходит', !н.правилоОбоев('abc1', { pw: { img: 'data:image/png;base64,A"}body{x' } }).includes('body{'));
проверить('чужой ключ не проходит', н.правилоОбоев('a"]{x', { pw: { img: снимок } }) === '');
проверить('фото не ломает обои рядом', н.правилоОбоев('abc1', { pw: { img: снимок }, lock: { p: 'aurora' } }).includes('.hud-phone-lockscreen'));
globalThis.SillyTavern = { getContext: () => ({ chatMetadata: { hud_phone_wall: { abc1: { pw: { img: снимок } }, bad: { pw: { img: 'http://x/y.png' } } } } }) };
проверить('фото есть — по метаданным чата', В.фотоЕсть('abc1') && !В.фотоЕсть('bad') && !В.фотоЕсть('none'));
delete globalThis.SillyTavern;

// --- Настройки телефона: раздел «Главный экран» -------------------------------------------
settings.phoneWidgets = [{ k: 'weather', s: 's' }];
settings.phoneHomeOrder = [];
{
  const р = н.разметкаНастроек();
  проверить('строка виджета со стрелками, размером и «убрать»', /data-home-app="w:weather"[\s\S]*?data-home-size[\s\S]*?data-home-remove/.test(р));
  проверить('у виджета нет кнопки дока', !/data-home-app="w:weather"[^]*?data-home-dock[^]*?<\/div>/.test(р.match(/<div class="hud-phome-row is-widget"[\s\S]*?<\/div>/)[0]));
  проверить('кнопки «Добавить виджет» — для тех, что не стоят', р.includes('data-home-add="note"') && !р.includes('data-home-add="weather"'));
}

// --- CSS -------------------------------------------------------------------------------------
const css = fs.readFileSync(ROOT + 'css/phone-widgets.css', 'utf8');
проверить('стили подключены в загрузчике и в all.css', fs.readFileSync(ROOT + 'css-loader.js', 'utf8').includes("['phone-widgets']") && fs.readFileSync(ROOT + 'css/all.css', 'utf8').includes('phone-widgets.css'));
проверить('пустой виджет прячется только вне правки', css.includes('.hud-phone-home-screen:not(.is-editing) .hud-pw.is-empty { display: none; }'));
проверить('наведение — только мышью', !/:hover/.test(css.replace(/@media \(hover: hover\) and \(pointer: fine\) \{[^\n]*\}/g, '')));
проверить('кнопки правки видны только в правке', /\.hud-pw-x, \.hud-pw-size \{ display: none; \}/.test(css));
проверить('эмодзи в стилях нет', !/[\u{1F300}-\u{1FAFF}]/u.test(css));
const js = fs.readFileSync(ROOT + 'render/phone-home-edit.js', 'utf8');
проверить('тянем не через style (дорого в чате)', !/\.style\.(transform|left|top)\s*=/.test(js) && js.includes('.animate('));
проверить('непассивный touchmove — на экране, не на документе', !/document\.addEventListener\('touchmove'/.test(js));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
