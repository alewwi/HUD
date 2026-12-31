// hud-manager/tests/no-hidden-limits.mjs
//
// Никаких скрытых лимитов: история, карточки, персона и лорбуки уходят модели
// целиком; пожелания и описания режутся только по числу, которое игрок видит и
// меняет; лимит токенов — ровно число игрока; названия хранятся целиком.
// Тексты выдуманы.   node tests/no-hidden-limits.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = x; }, get innerHTML() { return t; }, set textContent(x) { t = x; }, get textContent() { return t; }, appendChild() {}, append() {}, remove() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {}, removeEventListener() {} };
globalThis.SillyTavern = { getContext: () => ({ chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Олег' }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
await import('file:///' + path.join(КОРЕНЬ, 'index.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ + '&t=' + Date.now());
await (await модуль('i18n.js')).загрузитьАнглийский(); // словарь грузится по надобности

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, String(подробно).slice(0, 300)); } else console.log('✓', что); };
const { settings, defaultSettings } = await модуль('settings.js');
settings.language = 'ru';
const код = (ф) => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8');

const ДЛИНА = 40000;
const длинный = (имя) => `${имя}-начало ${'слово '.repeat(ДЛИНА / 6)}${имя}-конец`;
const целиком = (где, что) => где.includes(что);

// --- История, карточки, персона, лорбуки ---------------------------------------
{
  const М = await модуль('render/music.js');
  const сообщения = Array.from({ length: 40 }, (_, i) => ({ name: 'Олег', text: длинный('ход' + i) }));
  const контекст = { сообщения, карточка: { name: 'Олег', text: длинный('карта') }, персона: длинный('персона') };
  const сцена = { эра: 'modern', люди: [], место: 'Причал' };
  for (const [имя, з] of [['подборка', М.промптМузыки({ сцена, контекст })], ['плейлист', М.промптПлейлиста({ владелец: 'Олег', сцена, контекст })]]) {
    проверить(`музыка, ${имя}: все 40 сообщений целиком`, сообщения.every(с => целиком(з.user, с.text)));
    проверить(`музыка, ${имя}: карточка и персона целиком`, целиком(з.user, контекст.карточка.text) && целиком(з.user, контекст.персона));
  }
  проверить('музыка: последний ответ целиком', целиком(М.промптМузыки({ сцена, проза: длинный('ответ') }).user, длинный('ответ')));

  const Д = await модуль('render/holiday-day.js');
  const чат = Array.from({ length: 50 }, (_, i) => ({ name: 'Олег', mes: длинный('сцена' + i) }));
  const и = Д.историяДляПраздника(чат, 50);
  проверить('праздники, витрина, место: история целиком, без вычета старых', чат.every(m => целиком(и, m.mes)), и.length);

  settings.holidayChatCount = 20; const и20 = Д.историяДляПраздника(чат); delete settings.holidayChatCount;
  проверить('витрина, место, подготовка: сообщений — сколько поставил игрок, без числа — 6', и20.split('-начало').length === 21 && Д.историяДляПраздника(чат).split('-начало').length === 7);
  for (const ф of ['holiday-day', 'delivery-gen', 'place-gen', 'holiday-prep']) проверить(`${ф}: число сообщений видно в окне и меняется`, код(`render/${ф}.js`).includes('${полеСообщений()}') && код(`render/${ф}.js`).includes('подключитьСообщения(окно'));

  const Г = await модуль('group-cards.js');
  const к = { groupId: 'г', groups: [{ id: 'г', members: ['а.png', 'б.png'], generation_mode: 0, disabled_members: [] }], characterId: 0,
    characters: [{ name: 'Анна', avatar: 'а.png', description: 'x', personality: '' }, { name: 'Ефим', avatar: 'б.png', description: длинный('облик'), personality: длинный('нрав') }], name1: 'Вера', name2: 'Анна' };
  const карты = Г.карточкиГруппы(к, { всех: true });
  проверить('группа: описание и характер целиком', целиком(карты, длинный('облик')) && целиком(карты, длинный('нрав')), карты.length);

  const Л = await модуль('lore.js');
  const с = Array.from({ length: 60 }, (_, i) => ({ name: 'Олег', text: длинный('факт' + i) }));
  const п = Л.buildLoreGenPrompt({ fact: 'факт', messages: с });
  проверить('запись лорбука: вся история целиком', с.every(m => целиком(п, m.text)));

  const П = await модуль('user-chat.js');
  const ms = Array.from({ length: 40 }, (_, i) => `Олег -> Вера: ${длинный('смс' + i)} | 10:00 | Read`);
  const реплики = Array.from({ length: 90 }, (_, i) => ({ кто: 'them', текст: длинный('реплика' + i) }));
  const звонок = П.промптЗвонка({ этап: 'talk', игрок: 'Вера', кто: 'Олег', ms, реплики });
  проверить('звонок: переписка и разговор целиком', реплики.every(р => целиком(звонок, р.текст)) && ms.every((_, i) => целиком(звонок, длинный('смс' + i))));
  const строки = Array.from({ length: 30 }, (_, i) => `Олег -> Вера: ответ ${i}`);
  проверить('ответ в переписке: все строки модели на месте', П.разобратьОтвет(JSON.stringify({ read: true, ms: строки }), { игрок: 'Вера', отвечают: ['Олег'] }).строки.length === 30);
  const разговор = П.разобратьЗвонокСТемой(JSON.stringify({ call: 'answered', lines: Array.from({ length: 40 }, (_, i) => `Олег: ${длинный('фраза' + i)}`) }), { игрок: 'Вера', кто: 'Олег' });
  проверить('звонок с темой: расшифровка вся', разговор.расшифровка.length === 40 && разговор.расшифровка.at(-1).текст === длинный('фраза39'), разговор.расшифровка.length);
}

// --- Предел знаков: только видимое число ---------------------------------------
{
  const З = await модуль('render/char-limit.js');
  проверить('умолчания прежние: пожелание 300, описание 220', defaultSettings.holidayWishChars === 300 && defaultSettings.holidayAboutChars === 220 && defaultSettings.musicWishChars === 300
    && Object.entries(З.ЗНАКОВ).every(([к, n]) => defaultSettings[к] === n));
  const т = 'а'.repeat(1000);
  settings.holidayWishChars = 300; проверить('300 — первые 300 знаков', З.вПределах(т, 'holidayWishChars').length === 300);
  settings.holidayWishChars = 700; проверить('число игрока — ровно оно', З.вПределах(т, 'holidayWishChars').length === 700);
  settings.holidayWishChars = 0; проверить('0 — без предела', З.вПределах(т, 'holidayWishChars').length === 1000);
  delete settings.holidayWishChars; проверить('настройка старая, числа нет — умолчание', З.пределЗнаков('holidayWishChars') === 300);
  for (const [v, n] of [['', 300], [null, 300], ['абв', 0], [-5, 0], ['450', 450], [12.9, 12], [1e7, 1e7]]) проверить(`предел из «${v}» — ${n}`, З.пределЗнаков('holidayWishChars', v) === n, З.пределЗнаков('holidayWishChars', v));
  settings.holidayAboutChars = 3; проверить('эмодзи не режется пополам', З.вПределах('🎪🎪🎪🎪', 'holidayAboutChars') === '🎪🎪🎪');
  settings.holidayAboutChars = 20; const о = З.вПределах('Жители пускают фонари по реке', 'holidayAboutChars', { поСловам: true });
  проверить('описание режется по слову и видно, что не всё', /…$/.test(о) && 'Жители пускают фонари по реке'.startsWith(о.slice(0, -1)) && !/фон…/.test(о), о);
  settings.holidayWishChars = 300;
  const строка = З.строкаЗнаков('holidayWishChars', т);
  проверить('под полем: счёт, предел и предупреждение', строка.includes('is-over') && строка.includes('>1000<') && /value="300"/.test(строка) && строка.includes('модели уйдут первые 300'), строка);
  settings.holidayWishChars = 0; проверить('под полем: без предела', !З.строкаЗнаков('holidayWishChars', т).includes('is-over') && З.строкаЗнаков('holidayWishChars', т).includes('без предела'));
  Object.assign(settings, { holidayWishChars: 300, holidayAboutChars: 220 });

  const ПГ = await модуль('render/holiday-gen.js');
  проверить('праздники: модель знает предел описания', ПГ.промптПраздников({ карточка: 'x' }).user.includes('within 220 characters') && ПГ.промптЯрмарок({}).user.includes('within 220 characters'));
  settings.holidayAboutChars = 0;
  проверить('праздники: 0 — в запросе предела нет', !/within \d+ characters/.test(ПГ.промптПраздников({ карточка: 'x' }).user));
  settings.holidayAboutChars = 220;
  проверить('праздники: сам запрос пожелание не режет — это делает число в окне', целиком(ПГ.промптПраздников({ пожелание: длинный('хочу') }).user, длинный('хочу')));
  const ПЛ = await модуль('render/holiday-lore.js');
  const день = ПЛ.разобратьПраздники(JSON.stringify([{ date: '21.06', name: длинный('День'), about: длинный('о') }]))[0];
  проверить('праздники: ответ модели разобран целиком', день.имя === длинный('День') && день.о === длинный('о'));

  const М = await модуль('render/music.js');
  settings.musicWishChars = 5000; const з = 'б'.repeat(4000);
  проверить('музыка: пожелание по числу игрока', целиком(М.промптМузыки({ сцена: { эра: 'modern', люди: [] }, пожелание: з }).user, з));
  settings.musicWishChars = 300;
  for (const [ф, ключи] of Object.entries({ 'render/holiday-gen.js': ['holidayWishChars', 'holidayAboutChars'], 'render/delivery-gen.js': ['shopWishChars'], 'render/place-gen.js': ['placeWishChars'], 'render/music.js': ['musicWishChars'] })) {
    for (const к of ключи) проверить(`${ф}: число ${к} видно в окне и действует`, код(ф).includes(`строкаЗнаков('${к}'`) && new RegExp(`вПределах\\([^\\n]*'${к}'`).test(код(ф)));
  }
}

// --- Лимит токенов — ровно число игрока ------------------------------------------
{
  const У = await модуль('utils.js');
  for (const [v, n] of [[1, 1], [100, 100], ['777', 777], [1e6, 1e6], ['1e6', 1e6], [0, 0], [-3, 0], ['x', 0], [undefined, 1500], [null, 1500], ['', 1500]]) проверить(`лимит из «${v}» — ${n}`, У.лимитИгрока(v, 1500) === n);
  const Р = await модуль('regen.js');
  проверить('повтор — ровно вдвое, без потолка', Р.лимитПовтора(131072) === 262144 && Р.лимитПовтора(1e6) === 2e6);
  проверить('повтор — только по галке игрока', код('regen.js').includes('settings.hudRetryDouble === true &&') && defaultSettings.hudRetryDouble === false);
  const Ч = await модуль('user-chat-ui.js');
  settings.userChatMaxTokens = 60000; проверить('переписка: больше 16000 — можно', Ч.лимитПереписки({}) === 60000);
  settings.userChatMaxTokens = 50; проверить('переписка: малое число не поднимаем', Ч.лимитПереписки({}) === 50);
  settings.userChatMaxTokens = 2048;
  const Ф = await модуль('photo-prompt.js'), К = await модуль('photo-context.js');
  проверить('фото: слов в промпте — число игрока, 0 — без просьбы', К.словПромпта({}) === 120 && К.словПромпта({ photoPromptWords: 0 }) === 0 && К.словПромпта({ photoPromptWords: 400 }) === 400);
  const снимок = { imgDesc: 'Кот на окне', author: 'Олег' }, лица = Ф.ктоВКадре(снимок, { игрок: 'Вера', персонажи: ['Олег'], люди: [] });
  const вопрос = (n) => Ф.вопросПромпта(снимок, лица, 'text', [], '', [], n);
  проверить('фото: число слов уходит в вопрос', вопрос(400).includes('up to 400 words') && !/up to \d+ words/.test(вопрос(0)) && вопрос().includes('up to 120 words'));
  const поля = код('settings-ui.js');
  for (const id of ['hud-max-tokens', 'hud-phone-max-tokens', 'hud-music-tokens', 'hud-ask-tokens', 'hud-lore-limit', 'hud-user-chat-tokens']) проверить(`поле ${id}: без максимума, подпись честная`, new RegExp(`число\\('${id}', 0, '',[^\\n]*подписьТокенов\\(\\)`).test(поля));
  проверить('нигде не обещан старый максимум', !/максимум (?:65536|16000)|не больше 131072|Не меньше 2048/.test(поля + код('lore-dialog.js') + код('photo-options.js') + код('render/holiday-gen.js')));
}

// --- Число игрока доходит до самого запроса — у каждого, кто спрашивает модель ------
{
  const У = await модуль('utils.js');
  // Новые модели OpenAI: лимит под другим именем, число Таверны не остаётся рядом.
  const тело = (о, как) => У.поставитьЛимит({ ...о }, 777, как);
  const новое = тело({ model: 'gpt-5', max_completion_tokens: 300 }, { модель: 'gpt-5', источник: 'openai', модельКлона: 'gpt-5' });
  проверить('gpt-5: лимит один и он игрока', новое.max_completion_tokens === 777 && !('max_tokens' in новое), JSON.stringify(новое));
  проверить('o3 без прошлого запроса Таверны — тоже новое имя', тело({}, { модель: 'openai/o3', источник: 'openrouter' }).max_completion_tokens === 777);
  const сменили = тело({ max_completion_tokens: 300 }, { модель: 'claude-opus-4-1', источник: 'claude', модельКлона: 'gpt-5' });
  проверить('сменили модель на Claude — обычное имя, старого числа нет', сменили.max_tokens === 777 && !('max_completion_tokens' in сменили), JSON.stringify(сменили));
  проверить('обычная модель — max_tokens', тело({ max_tokens: 300 }, { модель: 'gpt-4o', источник: 'openai', модельКлона: 'gpt-4o' }).max_tokens === 777);
  // Вопрос ассистенту, пока Таверна занята: число ставится в готовое тело.
  const т = JSON.parse(У.лимитВТеле(JSON.stringify({ prompt: 'пример: {"max_tokens":5,"n_predict":6}', max_new_tokens: 300, max_tokens: 300, n_predict: 300, num_predict: -1, max_context_length: 8192, truncation_length: 8192 }), 777));
  проверить('занятая Таверна: все имена лимита — число игрока, контекст и сам текст не тронуты', т.max_new_tokens === 777 && т.max_tokens === 777 && т.n_predict === 777 && т.num_predict === 777
    && т.max_context_length === 8192 && т.truncation_length === 8192 && т.prompt.includes('"max_tokens":5,"n_predict":6'), JSON.stringify(т));
  проверить('занятая Таверна: 0 — её число', У.лимитВТеле('{"max_tokens":300}', 0) === '{"max_tokens":300}');
  проверить('ассистент при занятой Таверне отдаёт число перехвату', код('render/assistant.js').includes("токены: занята && !settings.assistantProfileId ? з.лимит : 0") && код('index.js').includes('options.body = лимитВТеле(options.body, токены)'));

  // Все, кто зовёт модель: новый файл без поля «Токенов на ответ» здесь и споткнётся.
  const файлы = (п) => fs.readdirSync(path.join(КОРЕНЬ, п)).filter(ф => ф.endsWith('.js')).map(ф => (п ? п + '/' : '') + ф);
  const зовут = [...файлы(''), ...файлы('render')].filter(ф => !['utils.js', 'index.js'].includes(ф) && /\.sendRequest\(|генерацияТаверны\(|запросКМодели\(/.test(код(ф))).sort();
  const знаем = { 'lore-dialog.js': 'лимитЛора(', 'photo-engine.js': 'лимитПромпта()', 'regen.js': 'лимитИгрока(лимитЗадан, 8192)', 'species-ui.js': 'токеновЛора()', 'render/assistant.js': 'лимитАссистента', 'render/holiday-gen.js': 'полеТокенов', 'render/music.js': 'лимитОтвета()', 'user-chat-ui.js': 'лимитПереписки(ctx)' };
  проверить('каждый запрос к модели — с лимитом игрока', зовут.join() === Object.keys(знаем).sort().join() && зовут.every(ф => код(ф).includes(знаем[ф])), зовут.join());
  for (const ф of ['holiday-gen', 'holiday-day', 'holiday-prep', 'place-gen', 'delivery-gen']) проверить(`${ф}: поле в окне, и число из него уходит в запрос`, /полеТокенов\(/.test(код(`render/${ф}.js`)) && /signal, токеныОкна\(окно/.test(код(`render/${ф}.js`)));

  // Подпись: что значит 0 и сколько это сейчас.
  const Т = await модуль('render/token-note.js');
  проверить('подпись: видно число Таверны', Т.словаТокенов(4096) === '0 — как в Таверне (сейчас 4096) · без потолка' && Т.словаТокенов(0) === '0 — как в Таверне · без потолка');
  settings.language = 'en'; const анг = Т.словаТокенов(4096); settings.language = 'ru';
  проверить('подпись по-английски', анг === '0 — as set in Tavern (now 4096) · no upper limit', анг);
  const Л = await модуль('settings-easy.js');
  проверить('в «Основных» настройках поля токенов не спрятаны', !Л.ТОНКИЕ.some(id => /tokens|lore-limit/.test(id)) && код('settings-ui.js').includes("`, '', 'Токенов на ответ, проверка и пересоздание HUD')"));
}

// --- Ответ оборвался на лимите — об этом сказано ----------------------------------
{
  const С = await модуль('assistant-stream.js');
  const адрес = '/api/backends/chat-completions/generate', сеть = (т) => async () => new Response(т, { status: 200 });
  const ответ = (r) => JSON.stringify({ choices: [{ finish_reason: r, message: { content: 'половина' } }] });
  let итог = {}; const о = await С.отправитьВопрос(сеть(ответ('length')), адрес, { body: '{}' }, 'as1', { итог });
  проверить('ассистент без печати: обрыв замечен, ответ цел', итог.лимит === true && (await о.json()).choices[0].message.content === 'половина');
  итог = {}; await С.отправитьВопрос(сеть(ответ('stop')), адрес, { body: '{}' }, 'as1', { итог });
  проверить('ассистент: дописал сам — молчим', !итог.лимит);
  итог = {}; const поток = { текст: '', мысли: '' };
  await С.отправитьВопрос(сеть('data: {"choices":[{"delta":{"content":"поло"}}]}\n\ndata: {"choices":[{"delta":{"content":"вина"},"finish_reason":"length"}]}\n\ndata: [DONE]\n\n'), адрес, { body: '{}' }, 'as1', { поток, итог });
  проверить('ассистент с печатью: обрыв замечен', итог.лимит === true && поток.текст === 'половина');
  итог = {}; await С.отправитьВопрос(сеть('не json'), адрес, { body: '{}' }, 'as1', { итог });
  проверить('ассистент: непонятный ответ не ломает запрос', !итог.лимит);
  проверить('ассистент и переписка говорят, где поднять', код('render/assistant.js').includes('кончился лимит токенов. Поднять его можно') && код('user-chat-ui.js').includes('оборвался на лимите токенов. Поднять его можно'));
}

// --- Названия и слова игрока --------------------------------------------------------
{
  const Т = await модуль('turn-notes.js');
  проверить('причина для модели целиком', Т.причинаДляМодели(длинный('шрам')) === длинный('шрам'));
  const А = await модуль('assistant-actions.js');
  const блок = (д) => 'Вот.\n```assistant_actions\n' + JSON.stringify(д) + '\n```';
  const р = А.разобратьПредложения(блок({ edits: [{ path: 'sc.L', old: 'а', new: длинный('стало'), why: длинный('почему') }], memory: [{ add: длинный('память') }] }));
  проверить('ассистент: правка, причина и память целиком', р.правки[0]?.new === длинный('стало') && р.правки[0]?.why === длинный('почему') && р.память[0]?.add === длинный('память'));
  const запрет = [['user-chat-ui.js', /maxlength/i], ['render/phone-settings.js', /maxlength/], ['render/pregnancy-plus.js', /maxlength|slice\(0, 24\)/], ['render/assistant-sessions.js', /maxLength/], ['render/assistant-menu.js', /maxLength/],
    ['render/assistant-prompt-edit.js', /maxLength/], ['render/music.js', /maxlength/], ['settings-ui.js', /maxlength/], ['settings-deep.js', /maxlength/], ['trust-stages-settings.js', /maxlength/],
    ['photo-cast.js', /maxLength/], ['milestone-form.js', /maxLength/], ['render/notice-dice.js', /maxlength/], ['render/fetus.js', /maxlength/]];
  for (const [ф, что] of запрет) проверить(`${ф}: поля игрока без тайного предела`, !что.test(код(ф)));
  // Название фирмы в оплате «Дома» — целиком; старая оплата с обрезанным именем — та же.
  const Панель = await модуль('render/home-panel.js'), Долги = await модуль('render/home-debt.js');
  const фирма = 'Заречная объединённая управляющая компания «Тёплый дом»', срок = Date.UTC(2026, 10, 10);
  const счёт = { ti: фирма, срок, остаток: 1200, услуги: [{ вид: 'mgmt' }] }, оп = Панель.операция(счёт);
  проверить('«Дом»: название фирмы в оплате целиком', оп.title === фирма + ' · 11.2026', оп.title);
  проверить('«Дом»: новая оплата узнаётся', Долги.совпадение({ ti: оп.title }, счёт)?.б === 5);
  проверить('«Дом»: старая оплата с обрезанным названием узнаётся', Долги.совпадение({ ti: фирма.slice(0, 30).trim() + ' · 11.2026' }, счёт)?.б === 5);
  проверить('«Дом»: оплата за другой месяц — не этот счёт', Долги.совпадение({ ti: фирма + ' · 10.2026' }, счёт) === null);
  // Ассистент ставит лимит: «12 000» — это двенадцать тысяч, а не 12.
  const Н = await модуль('assistant-settings.js');
  const ток = { тип: 'число', мин: 0, макс: null, варианты: [] }, сто = { ...ток, макс: 100 };
  for (const [to, ждём] of [['12 000', '12000'], ['12\u00a0000 токенов', '12000'], ['12,000', '12000'], ['12.000', '12000'], ['1 250 000', '1250000'], ['16k', '16000'], ['16 тыс.', '16000'], ['250000', '250000'], [8192, '8192'], ['-5', '0'], ['0', '0'], ['1,5', '1.5'], ['много', null]]) {
    проверить(`ассистент, лимит «${to}» → ${ждём}`, Н.годное(ток, to) === ждём, Н.годное(ток, to));
  }
  проверить('ассистент: у настройки с пределом «50%» и «1,250» остаются собой', Н.годное(сто, '50%') === '50' && Н.годное(сто, '1,250') === '1.25' && Н.годное(сто, '70 к') === '100');
  // Подсказка об обрыве переведена целиком, для HUD и для телефона.
  const Я = await модуль('i18n.js');
  settings.language = 'en';
  for (const что of ['HUD', 'телефона']) {
    const фраза = `Ответ оборвался по лимиту токенов — последние разделы ${что} могли не войти. Поднимите «Токенов на ответ для ${что}» в настройках.`, а = Я.т(фраза);
    проверить(`обрыв, ${что}: подсказка есть и по-английски`, код('regen.js').includes(фраза) && !/[А-Яа-яЁё]/.test(а), а);
  }
  for (const фраза of ['Не удалось обновить телефон: ответ оборвался по лимиту токенов, телефон не дописан; подними «Токенов на ответ для телефона» в настройках.', 'Не удалось обновить HUD: Провайдер сообщил о лимите ответа до завершения HUD.']) {
    const а = Я.т(фраза);
    проверить('обрыв до конца: по-английски целиком', !/[А-Яа-яЁё]/.test(а), а);
  }
  проверить('телефон обновлён: по-английски целиком', !/[А-Яа-яЁё]/.test(Я.т('Телефон вшит в HUD, остальное не тронуто. Прежний телефон — в меню «⋯» карточки → «↶ Прошлые версии HUD».')));
  settings.language = 'ru';
  проверить('старых названий поля нигде не осталось', !['regen.js', 'i18n-en.js', 'settings-ui.js', 'user-chat-ui.js', 'GUIDE.md', 'GUIDE.en.md'].some(ф => /Длина ответа (?:HUD|телефона)|HUD reply length|Phone reply length/.test(код(ф))));
  проверить('пресеты телефона: новый не вытесняет старый', !/phonePresets: \[[^\n]*slice\(/.test(код('render/phone-settings.js')));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
