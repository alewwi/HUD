// hud-manager/tests/reply-knowledge.mjs
//
// «Антивсезнание» (settings.antiOmniscience, reply-knowledge.js): правило к
// каждому обычному ответу персонажа в любом режиме HUD, «сначала ответ, потом
// HUD» в задаче инструкции, пометки «чьё это знание» у снимка и сводок.
// Выключено — инструкция прежняя. Без модели: node tests/reply-knowledge.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };

// Таверна: события и вставки расширений записываем.
const обработчики = {};
const вставки = {};
const ТИПЫ = { GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped' };
const контекст = {
  chat: [], chatMetadata: {}, name1: 'Мари', name2: 'Дамиан', mainApi: 'openai',
  eventSource: { on(имя, f) { (обработчики[имя] ||= []).push(f); }, once() {}, removeListener() {}, emit() {} },
  event_types: ТИПЫ,
  setExtensionPrompt(ключ, текст, позиция, глубина) { вставки[ключ] = { текст, позиция, глубина }; },
};
globalThis.SillyTavern = { getContext: () => контекст };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const S = await import('file:///' + ROOT + 'settings.js?v=' + v);
const P = await import('file:///' + ROOT + 'prompt.js?v=' + v);
const R = await import('file:///' + ROOT + 'reply-knowledge.js?v=' + v);
const E = await import('file:///' + ROOT + 'i18n-en.js?v=' + v);
P.подключить({ сверитьРоды() {}, последнийСнимокОбъект() { return null; }, последнийHUDКакЕсть() { return ''; } });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };

// --- Модуль ---------------------------------------------------------------------
проверить('по умолчанию включено', S.defaultSettings.antiOmniscience === true && R.антивсезнание({}) && !R.антивсезнание({ antiOmniscience: false }));
const правило = R.правилоЗнания('Мари');
проверить('правило: имя игрока подставлено, макросов нет', правило.includes("Мари's thoughts") && !правило.includes('{{'));
проверить('правило: мысли из сообщения игрока никто не слышит', /thoughts written in Мари's message are heard by no one/.test(правило));
проверить('правило: тайны без повода не подозревают', правило.includes('without a real clue in the scene'));
проверить('правило: HUD и сводки — закулисье', правило.includes('[HUD] and [HUD_SUMMARY] blocks are the author\'s backstage notes'));
проверить('правило: без имени — {{user}}', R.правилоЗнания('').includes("{{user}}'s thoughts"));
проверить('правило: текст постоянный (кэш не сбивается)', R.правилоЗнания('Мари') === R.правилоЗнания('Мари'));
проверить('пометки: мысли, скрытое, дневник, сны — «только сам»', ['cs.Th', 'cs.K', 'cs.D', 'cs.Ex', 'us.Th', 'dy.tx', 'dy.ab', 'bd.tx', 'dr.tx'].every(п => R.пометкаЗнания(п) === 'закулисье: знает только сам'));
проверить('пометки: «тем временем» и секреты', R.пометкаЗнания('mw.tx') === 'закулисье: в сцене не знают' && R.пометкаЗнания('me.sec') === 'знают только посвящённые');
проверить('пометки: одежда, место, ружья — без пометки', ['cs.C', 'cs.L', 'me.gun', 'sc.At', 'cm'].every(п => R.пометкаЗнания(п) === ''));
проверить('знающие секрет: строки, объекты, пустые отброшены', JSON.stringify(R.знающиеСекрет({ knows: [{ n: 'Вера', src: 'видела' }, 'Павел', 'none', ''] })) === '["Вера","Павел"]' && JSON.stringify(R.знающиеСекрет({ knows: 'Вера; Павел' })) === '["Вера","Павел"]' && R.знающиеСекрет(null).length === 0);
const словарь = E.СЛОВАРЬ_EN || E.default || {};
проверить('пометки переведены', R.ПОМЕТКИ_ЗНАНИЯ.every(п => typeof словарь[п] === 'string' && словарь[п].length > 0));

// --- Инструкция HUD ---------------------------------------------------------------
const собрать = (настройки, опции = {}) => {
  const было = {};
  for (const k of Object.keys(настройки)) было[k] = S.settings[k];
  Object.assign(S.settings, настройки);
  try { return P.buildDynamicPrompt({ nsfw: true, бой: true, ...опции }); } finally { Object.assign(S.settings, было); }
};
const вкл = собрать({ antiOmniscience: true, enableUserBlock: true, meanwhile: true });
const выкл = собрать({ antiOmniscience: false });
const БУДТО = 'as if the HUD were not on the page';
проверить('с ответом: сначала ответ, будто HUD нет', вкл.includes(R.ПОРЯДОК_ОТВЕТА.trim()) && !выкл.includes(БУДТО));
// Без жёстких запретов и без выделения одних мыслей: иначе модель решит, что
// важно только это, а не мир, где идёт война, и не телефон с сообщениями.
проверить('с ответом: всё содержание HUD в голове, как у стороннего наблюдателя', R.ПОРЯДОК_ОТВЕТА.includes('keeping everything in the HUD in mind, like an outside observer who knows it all') && !/phones|bodies|relationships|fears/.test(R.ПОРЯДОК_ОТВЕТА));
проверить('без жёстких запретов: ни never, ни only в порядке ответа и у снимка', !/\b(never|only|must)\b/i.test(R.ПОРЯДОК_ОТВЕТА + R.закулисьеСнимка()));
проверить('снимок: закулисье для прозы — всё держит историю', вкл.includes('For the prose this copy is backstage: all of it keeps the story consistent'));
проверить('снимок: пометка внутри {{if hudLast}}', /\{\{if hudLast\}\}[\s\S]*For the prose this copy is backstage[\s\S]*\{\{\/if\}\}/.test(вкл));
проверить('выключено — без пометки у снимка', !выкл.includes('For the prose this copy is backstage'));
const перегенерация = собрать({ antiOmniscience: true }, { режим: 'regen' });
проверить('перегенерация HUD: ни порядка ответа, ни пометки для прозы', !перегенерация.includes(БУДТО) && !перегенерация.includes('For the prose this copy is backstage'));
const кэш = собрать({ antiOmniscience: true }, { cacheStable: true });
проверить('режим кэша KoboldCpp: порядок ответа есть, снимка нет', кэш.includes(БУДТО) && !кэш.includes('{{if hudLast}}'));
проверить('выключено — остальная инструкция та же', выкл === собрать({ antiOmniscience: false }) && вкл.replace(R.ПОРЯДОК_ОТВЕТА, '').replace(R.закулисьеСнимка(), '') === собрать({ antiOmniscience: false, enableUserBlock: true, meanwhile: true }));

// --- Вставка к ответу персонажа (index.js) ------------------------------------------
const старт = (тип) => (обработчики[ТИПЫ.GENERATION_STARTED] || []).forEach(f => { try { f(тип, {}, false); } catch (_) {} });
const текст = () => (вставки[R.КЛЮЧ_ПРАВИЛА_ЗНАНИЯ] || {}).текст;
const конец = () => (обработчики[ТИПЫ.GENERATION_ENDED] || []).forEach(f => { try { f(); } catch (_) {} });
S.settings.antiOmniscience = true;
for (const [режим, настройки] of [['с ответом', { autoInject: true, hudSeparate: false }], ['отдельным запросом', { autoInject: false, hudSeparate: true }], ['по кнопке', { autoInject: false, hudSeparate: false }]]) {
  Object.assign(S.settings, настройки);
  старт('normal');
  проверить(`${режим}: правило уходит с обычным ответом`, текст() === R.правилоЗнания('Мари'), JSON.stringify(вставки[R.КЛЮЧ_ПРАВИЛА_ЗНАНИЯ]));
}
Object.assign(S.settings, { autoInject: true, hudSeparate: false });
проверить('вставка в самом конце истории (в чате, глубина 0)', вставки[R.КЛЮЧ_ПРАВИЛА_ЗНАНИЯ].позиция === 1 && вставки[R.КЛЮЧ_ПРАВИЛА_ЗНАНИЯ].глубина === 0);
for (const тип of ['swipe', 'regenerate', 'continue']) { конец(); старт('quiet'); старт(тип); проверить(`${тип}: правило есть`, текст() === R.правилоЗнания('Мари')); }
конец(); старт('quiet');
проверить('тихий запрос (саммари) — без правила', текст() === '');
старт('impersonate');
проверить('ответ за игрока — без правила', текст() === '');
// Тихий запрос, начавшийся, пока собирается ответ, правило с ответа не снимает.
старт('normal'); старт('quiet');
проверить('тихий во время ответа — правило ответа остаётся', текст() === R.правилоЗнания('Мари'));
конец(); старт('quiet');
проверить('после конца ответа тихий — снова без правила', текст() === '');
// Пробная сборка (подсчёт токенов) ответа не начинает: тихий после неё — без правила.
(обработчики[ТИПЫ.GENERATION_STARTED] || []).forEach(f => { try { f('normal', {}, true); } catch (_) {} });
старт('quiet');
проверить('пробная сборка не держит правило для следующего тихого', текст() === '');
// Кэш KoboldCpp (текстовое подключение): правило в начале, после описания персонажа.
Object.assign(S.settings, { hudCacheStable: true }); контекст.mainApi = 'textgenerationwebui';
конец(); старт('normal');
проверить('кэш KoboldCpp: правило в начале промпта (не сбивает конец истории)', текст() === R.правилоЗнания('Мари') && вставки[R.КЛЮЧ_ПРАВИЛА_ЗНАНИЯ].позиция === 0);
контекст.mainApi = 'openai'; конец(); старт('normal');
проверить('кэш включён, но Chat Completion — в конце истории, как обычно', вставки[R.КЛЮЧ_ПРАВИЛА_ЗНАНИЯ].позиция === 1);
S.settings.hudCacheStable = false;
S.settings.antiOmniscience = false;
конец(); старт('normal');
проверить('выключено — правило снимается', текст() === '');
S.settings.antiOmniscience = true;
// Карточка сводки узнаёт метку и с пометкой.
const SF = await import('file:///' + ROOT + 'summary-fields.js?v=' + v);
проверить('карточка сводки узнаёт «Мысли (закулисье: знает только сам)»', SF.меткиСводки().has('мысли (закулисье: знает только сам)') && SF.меткиСводки().has('мысли'));

// --- Панель -----------------------------------------------------------------------
const ui = fs.readFileSync(ROOT + 'settings-ui.js', 'utf8');
проверить('панель: свой раздел «Как пишет персонаж», не внутри HUD-разделов', /группа\('💬 Как пишет персонаж'[\s\S]{0,400}hud-anti-omni/.test(ui) && ui.indexOf("группа('💬 Как пишет персонаж'") < ui.indexOf("группа('🧩 Что будет в HUD'"));
проверить('панель: галка сохраняется', ui.includes("['hud-anti-omni', 'antiOmniscience']"));
проверить('панель: подпись и пояснение переведены', typeof словарь['Герои не знают лишнего'] === 'string' && typeof словарь['Как пишет персонаж'] === 'string' && Object.keys(словарь).some(к => к.startsWith('Модель в ответе не знает лишнего')));

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
