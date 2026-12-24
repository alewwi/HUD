// hud-manager/tests/prompt-fixes.mjs
//
// Что уходит модели (без сети, fetch — заглушка):
// — оборванная [HUD_SUMMARY] не съедает историю до следующей закрытой сводки;
// — «HUD раз в N ответов» вместе с ответом: в пропущенном ходе история та же
//   (сводки и HUD остаются), меняется только инструкция — кэш не сбивается;
// — перегенерация через профиль Connection Manager: метки [HUD_OFF:…] уходят
//   сводками, а не сырыми;
// — удалённый профиль HUD: запрос идёт обычным подключением, одно предупреждение;
// — длинные причины шрамов и сообщения лорбука в запросе обрезаются;
// — выжимка HUD для истории в английском чате — по-английски.
// Запуск: node tests/prompt-fixes.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
const чат = [];
const слушатели = {};
const eventSource = { on(e, f) { (слушатели[e] ||= []).push(f); }, once() {}, removeListener() {}, async emit(e, ...a) { for (const f of слушатели[e] || []) await f(...a); } };
const eventTypes = { GENERATION_STARTED: 'generation_started', GENERATE_AFTER_DATA: 'generate_after_data', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped' };
const ctx = { chat: чат, chatMetadata: {}, name1: 'Мари', name2: 'Дамиан', mainApi: 'openai', eventSource, eventTypes, event_types: eventTypes, setExtensionPrompt() {}, extensionSettings: {} };
globalThis.SillyTavern = { getContext: () => ctx };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const ушло = [];
globalThis.fetch = async (url, options) => { ушло.push(JSON.parse(options.body)); return { ok: true, clone() { return this; } }; };
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const S = await м('settings.js');
const settings = S.settings;
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };
const URL_CC = '/api/backends/chat-completions/generate';
const отправить = async (тело, тип = 'normal') => {
  await eventSource.emit(eventTypes.GENERATION_STARTED, тип, {}, false);
  await window.tavernOSGenerateInterceptor([], 8192, () => {}, тип);
  await eventSource.emit(eventTypes.GENERATE_AFTER_DATA, {}, false);
  await fetch(URL_CC, { method: 'POST', body: JSON.stringify({ max_tokens: 200, ...тело }) });
  return ушло.at(-1);
};

// --- 1. Оборванная сводка ----------------------------------------------------
{
  const HC = await м('history-context.js');
  const текст = 'Story A. [HUD_SUMMARY] cut off\nUser: I open the door.\nStory B\n[HUD_SUMMARY] x [/HUD_SUMMARY]\nStory C.';
  const итог = HC.убратьHUDИзКонтекстаИстории(текст);
  проверить('оборванная сводка не съедает историю до закрытой', итог.includes('Story B') && итог.includes('I open the door') && итог.includes('Story C.'), итог);
  проверить('закрытая сводка вырезается', !итог.includes('[/HUD_SUMMARY]') && !итог.includes(' x '), итог);
  проверить('обычная сводка вырезается как раньше', HC.убратьHUDИзКонтекстаИстории('А [HUD_SUMMARY] 1 [/HUD_SUMMARY] Б [HUD_SUMMARY] 2 [/HUD_SUMMARY] В') === 'А  Б  В');
}

// --- 2. HUD раз в N ответов, вместе с ответом --------------------------------
{
  const hud = (т) => '[HUD]{"sc":{"Dt":"01.01.2026","T":"' + т + '"},"cs":[{"N":"Дамиан","L":"Маяк"}]}[/HUD]';
  const ответ = (т) => ({ is_user: false, name: 'Дамиан', mes: 'Он кивнул.' + (т ? '\n' + hud(т) : '') });
  const игрок = () => ({ is_user: true, name: 'Мари', mes: 'Дальше' });
  Object.assign(settings, { autoInject: true, hudSeparate: false, hudCacheStable: false, hudEvery: 2, hudsToKeep: 1 });
  const история = [
    { role: 'assistant', content: 'Первый ход.\n' + hud('10:00') },
    { role: 'user', content: 'Дальше' },
    { role: 'assistant', content: 'Второй ход.\n' + hud('11:00') },
    { role: 'user', content: 'Дальше' },
  ];
  // Пропущенный ход: последний ответ с HUD, ответов без HUD перед целью нет.
  чат.splice(0, чат.length, ответ('10:00'), игрок(), ответ('11:00'), игрок());
  const пропуск = await отправить({ messages: JSON.parse(JSON.stringify(история)) });
  const весьПропуск = JSON.stringify(пропуск.messages);
  проверить('пропущенный ход: без инструкции HUD', !весьПропуск.includes('<hud_instructions>'), весьПропуск.slice(0, 300));
  проверить('пропущенный ход: старый HUD — сводкой, а не вырезан', пропуск.messages[0].content.includes('[HUD_SUMMARY]'), пропуск.messages[0].content);
  проверить('пропущенный ход: последний HUD остаётся в истории', пропуск.messages[2].content.includes('[HUD]'), пропуск.messages[2].content);
  // Ход с HUD: та же история, инструкция есть.
  чат.splice(0, чат.length, ответ('10:00'), игрок(), ответ('11:00'), игрок(), ответ(''), игрок());
  const сHUD = await отправить({ messages: JSON.parse(JSON.stringify(история)) });
  проверить('ход с HUD: инструкция есть', JSON.stringify(сHUD.messages).includes('<hud_instructions>'));
  проверить('начало истории в обоих ходах одно и то же (кэш префикса)', сHUD.messages[0].content === пропуск.messages[0].content, сHUD.messages[0].content + ' | ' + пропуск.messages[0].content);
  // Отдельный режим — по-прежнему без HUD и сводок.
  Object.assign(settings, { autoInject: false, hudSeparate: true });
  const отдельно = await отправить({ messages: JSON.parse(JSON.stringify(история)) });
  проверить('отдельный HUD: история без HUD и сводок, как раньше', !JSON.stringify(отдельно.messages).includes('[HUD') , JSON.stringify(отдельно.messages).slice(0, 300));
  // Перехватчик: в пропущенном ходе копии сообщений не вычищаются.
  Object.assign(settings, { autoInject: true, hudSeparate: false });
  чат.splice(0, чат.length, ответ('10:00'), игрок(), ответ('11:00'), игрок());
  const копии = [{ mes: 'Первый.\n' + hud('10:00') }, { mes: 'Второй.\n' + hud('11:00') }];
  await window.tavernOSGenerateInterceptor(копии, 0, () => {}, 'normal');
  проверить('перехватчик, пропущенный ход: старый HUD — сводкой', копии[0].mes.includes('[HUD_SUMMARY]'), копии[0].mes);
  проверить('перехватчик, пропущенный ход: последний HUD на месте', копии[1].mes.includes('[HUD]'), копии[1].mes);
  Object.assign(settings, { autoInject: false, hudSeparate: true });
  const копии2 = [{ mes: 'Первый.\n' + hud('10:00') }];
  await window.tavernOSGenerateInterceptor(копии2, 0, () => {}, 'normal');
  проверить('перехватчик, отдельный HUD: блок вырезан', копии2[0].mes === 'Первый.', копии2[0].mes);
  Object.assign(settings, { autoInject: true, hudSeparate: false, hudEvery: 1 });
  чат.length = 0;
}

// --- 3. Профиль Connection Manager и метки разгрузки ------------------------
{
  const { profileRequests } = await м('hud-diagnostics.js');
  const сигнал = new AbortController().signal;
  let увидел = false;
  profileRequests.set(сигнал, () => { увидел = true; });
  const тело = { messages: [{ role: 'user', content: 'Ход.\n[HUD_OFF:0abc] 01.01 · 10:00 [/HUD_OFF]\nДальше' }, { role: 'system', content: '<hud_instructions>x</hud_instructions>' }] };
  await fetch(URL_CC, { method: 'POST', body: JSON.stringify(тело), signal: сигнал });
  const у = JSON.stringify(ушло.at(-1));
  проверить('профиль: ответ дошёл до наблюдателя', увидел);
  проверить('профиль: метка разгрузки ушла сводкой', !у.includes('HUD_OFF') && у.includes('[HUD_SUMMARY] 01.01 · 10:00 [/HUD_SUMMARY]'), у);
  const сигнал2 = new AbortController().signal;
  profileRequests.set(сигнал2, () => {});
  const былоБез = settings.hudSummaryCut;
  settings.hudSummaryCut = true;
  await fetch(URL_CC, { method: 'POST', body: JSON.stringify(тело), signal: сигнал2 });
  const у2 = JSON.stringify(ушло.at(-1));
  проверить('профиль: «без сводок» — метка убрана целиком', !у2.includes('HUD_OFF') && !у2.includes('HUD_SUMMARY') && у2.includes('Дальше'), у2);
  settings.hudSummaryCut = былоБез;
}

// --- 4. Удалённый профиль HUD ------------------------------------------------
{
  const R = await м('regen.js');
  const тосты = [];
  R.подключить({ showHudToast: (...a) => тосты.push(a) });
  const ст = (профили) => ({ extensionSettings: профили === undefined ? {} : { connectionManager: { profiles: профили } } });
  проверить('профиль на месте — идём через него', R.живойПрофильHUD(ст([{ id: 'p1' }]), 'p1') === 'p1' && !тосты.length);
  проверить('Connection Manager ещё не загрузился — профиль не трогаем', R.живойПрофильHUD(ст(undefined), 'p1') === 'p1' && !тосты.length);
  проверить('профиль удалён — обычное подключение', R.живойПрофильHUD(ст([{ id: 'p2' }]), 'p1') === '' && тосты.length === 1);
  R.живойПрофильHUD(ст([{ id: 'p2' }]), 'p1');
  проверить('предупреждение — один раз', тосты.length === 1);
  проверить('профиль не выбран — пусто', R.живойПрофильHUD(ст([]), '') === '');
  // Запрос с удалённым профилем не идёт в sendRequest.
  let черезСлужбу = 0;
  const stContext = { ...ст([{ id: 'p2' }]), mainApi: 'openai', ConnectionManagerRequestService: { sendRequest: async () => { черезСлужбу++; return { content: 'x' }; } }, chatCompletionSettings: { chat_completion_source: 'openai' } };
  const былоFetch = globalThis.fetch;
  let прямой = 0;
  globalThis.fetch = async () => { прямой++; return { ok: true, status: 200, headers: { get: () => 'application/json' }, json: async () => ({ choices: [{ message: { content: 'ok' } }] }), text: async () => '{"choices":[{"message":{"content":"ok"}}]}', body: null, clone() { return this; } }; };
  try { await R.запросКМодели({ stContext, сообщения: [{ role: 'user', content: 'hi' }], лимит: 50, отмена: new AbortController(), профиль: 'p1' }); } catch (_) { /* разбор ответа заглушки не важен */ }
  globalThis.fetch = былоFetch;
  проверить('удалённый профиль: запрос ушёл обычным подключением, не в службу', черезСлужбу === 0 && прямой > 0, черезСлужбу + '/' + прямой);
  const диалог = fs.readFileSync(ROOT + 'lore-dialog.js', 'utf8');
  const спрос = диалог.indexOf("await можноСпросить('regenProfileId')"), запрос = диалог.indexOf('sendRequest(профильЗапроса');
  проверить('окно лорбука: удалённый профиль — сначала вопрос игроку, потом запрос', спрос > 0 && запрос > спрос && /профильЗапроса \? ctx\.ConnectionManagerRequestService\.sendRequest\(профильЗапроса/.test(диалог));
}

// --- 5. Длина того, что уходит в запрос ---------------------------------------
{
  const T = await м('turn-notes.js');
  const длинная = ('слово ').repeat(300).trim();
  const к = T.причинаДляМодели(длинная);
  проверить('причина шрама уходит модели целиком', к === длинная, к.length);
  проверить('короткая причина — как есть', T.причинаДляМодели('  ударила  при всех ') === 'ударила при всех');
  проверить('разбор причины длинный текст не теряет (для экрана)', T.разобратьПричину('40 (!' + длинная + ')').почему === длинная);
  const L = await м('lore.js');
  const много = Array.from({ length: 30 }, (_, i) => ({ name: 'Дамиан', text: 'начало' + i + ' ' + ('текст ').repeat(600) + ' конец' + i }));
  const п = L.buildLoreGenPrompt({ fact: 'факт', messages: много });
  проверить('лор: сообщения целиком, ни одно не обрезано', п.split(('текст ').repeat(600)).length === 31 && п.includes('начало29') && п.includes('конец29'));
  проверить('лор: история вся, с первого сообщения', п.includes('начало0 ') && п.includes('конец0') && !п.includes('skipped') && L.ЛОР_ЗНАКОВ_ИСТОРИИ === undefined);
}

// --- 6. Выжимка HUD для истории по-английски ---------------------------------
{
  Object.assign(settings, { autoInject: false, hudSeparate: true, language: 'en', hudStoryContextFields: ['sc.Dt', 'cs.L', 'us.L'] });
  const блок = '[HUD]{"sc":{"Dt":"01.01.2026"},"cs":[{"N":"Вера","L":"Маяк"}],"us":{"L":"Порт"}}[/HUD]';
  чат.splice(0, чат.length, { is_user: false, name: 'Дамиан', mes: 'Ход.\n' + блок }, { is_user: true, name: 'Мари', mes: 'Дальше' });
  const тело = await отправить({ messages: [{ role: 'assistant', content: 'Ход.\n' + блок }, { role: 'user', content: 'Дальше' }] });
  const все = JSON.stringify(тело.messages);
  проверить('выжимка: подписи по-английски', все.includes('place: Маяк') && все.includes('Scene — date: 01.01.2026') && все.includes('Player — place: Порт'), все);
  проверить('выжимка: русских подписей нет', !/Сцена —|место:|Игрок —|дата:/.test(все), все);
  settings.language = 'ru';
  const ру = JSON.stringify((await отправить({ messages: [{ role: 'assistant', content: 'Ход.\n' + блок }, { role: 'user', content: 'Дальше' }] })).messages);
  // Промпт HUD английский при любом языке: подписи выжимки тоже, значения — как в HUD.
  проверить('выжимка в русском чате — подписи тоже английские', ру.includes('place: Маяк') && ру.includes('Scene — date: 01.01.2026') && !/Сцена —|место:/.test(ру), ру);
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
