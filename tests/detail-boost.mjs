// hud-manager/tests/detail-boost.mjs
//
// «Подробно» (settings.detailBoost, detail-boost.js): правило в инструкции HUD
// (поля полнее, без выдумки) и отдельная вставка к каждому обычному ответу
// персонажа — в любом режиме HUD, как «антивсезнание». Выключено — промт и
// вставки прежние. Без модели: node tests/detail-boost.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };

const обработчики = {};
const вставки = {};
const ТИПЫ = { GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped' };
const контекст = {
  chat: [], chatMetadata: {}, name1: 'Ида', name2: 'Тео', mainApi: 'openai',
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
const D = await import('file:///' + ROOT + 'detail-boost.js?v=' + v);
const E = await import('file:///' + ROOT + 'i18n-en.js?v=' + v);
P.подключить({ сверитьРоды() {}, последнийСнимокОбъект() { return null; }, последнийHUDКакЕсть() { return ''; } });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };

// --- Модуль -----------------------------------------------------------------------
проверить('по умолчанию выключено', S.defaultSettings.detailBoost === 'off' && D.режимПодробности({}) === 'off');
проверить('мусор в настройке = выключено', D.режимПодробности({ detailBoost: 'yes' }) === 'off' && D.режимПодробности(null) === 'off');
проверить('hud: только поля', D.подробныйHUD({ detailBoost: 'hud' }) && !D.подробныйОтвет({ detailBoost: 'hud' }));
проверить('reply: только ответ', !D.подробныйHUD({ detailBoost: 'reply' }) && D.подробныйОтвет({ detailBoost: 'reply' }));
проверить('all: оба', D.подробныйHUD({ detailBoost: 'all' }) && D.подробныйОтвет({ detailBoost: 'all' }));
проверить('оба текста запрещают выдумку', /never invent/.test(D.ПРАВИЛО_HUD_ПОДРОБНО) && /never from invented/.test(D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО));
проверить('правило HUD бережёт коды и числа', /Codes, numbers, dates, names/.test(D.ПРАВИЛО_HUD_ПОДРОБНО));
проверить('в текстах нет обратных слэшей и кавычек, ломающих JSON-пример', !/[\\`]/.test(D.ПРАВИЛО_HUD_ПОДРОБНО + D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО));

// --- Инструкция HUD ----------------------------------------------------------------
const промт = (режим, доп = {}) => { Object.assign(S.settings, { detailBoost: режим }, доп); return P.buildDynamicPrompt({ nsfw: true }); };
const выкл = промт('off');
проверить('выкл: правила DETAIL нет', !выкл.includes('📝 DETAIL'));
for (const режим of ['hud', 'all']) {
  const п = промт(режим);
  проверить(`${режим}: правило DETAIL в правилах`, п.includes(D.ПРАВИЛО_HUD_ПОДРОБНО.trim()) && п.indexOf('📝 DETAIL') > п.indexOf('## 📐 RULES') && п.indexOf('📝 DETAIL') < п.indexOf('## 🧾 SCHEMA'));
  проверить(`${режим}: стоит своей строкой после «сколько пунктов»`, /\n- 📝 DETAIL/.test(п) && п.indexOf('📏 HOW MANY ITEMS') < п.indexOf('📝 DETAIL'));
  проверить(`${режим}: остальной промт не изменился (кроме размеров полей)`, п.replace(D.ПРАВИЛО_HUD_ПОДРОБНО, '').replace(D.НАПОМИНАНИЕ_HUD_ПОДРОБНО, '') === D.подробнееОписания(выкл));
  проверить(`${режим}: описания «in a phrase» стали полными предложениями`, выкл.includes('in a phrase') && !п.includes('in a phrase') && !п.includes('one short line') && п.includes('in two or three full sentences'));
  const безПравила = п.replace(D.ПРАВИЛО_HUD_ПОДРОБНО, '');
  проверить(`${режим}: ярлыки «in a word or two» и «1-3 words» не тронуты`, (безПравила.match(/in a word or two/g) || []).length === (выкл.match(/in a word or two/g) || []).length && (безПравила.match(/1-3 words/g) || []).length === (выкл.match(/1-3 words/g) || []).length && (выкл.match(/in a word or two/g) || []).length > 0);
  const нап = п.indexOf(D.НАПОМИНАНИЕ_HUD_ПОДРОБНО.trim());
  проверить(`${режим}: напоминание с длинами в самом конце, перед языком`, нап > п.indexOf('## 🧾 SCHEMA') && нап < п.indexOf('Write all HUD values') && п.indexOf('Write all HUD values') - нап < D.НАПОМИНАНИЕ_HUD_ПОДРОБНО.length + 20);
}
проверить('длины как в её подробных HUD: Th 150-250, D 250-400', /Th\) about 150-250 characters/.test(D.ПРАВИЛО_HUD_ПОДРОБНО) && /\(D\)[^.]*250-400/.test(D.ПРАВИЛО_HUD_ПОДРОБНО) && /Th about 150-250/.test(D.НАПОМИНАНИЕ_HUD_ПОДРОБНО));
проверить('короткий прошлый HUD не повторять, «nc» один раз уступает', /do not imitate their brevity/.test(D.ПРАВИЛО_HUD_ПОДРОБНО) && /instead of "nc"/.test(D.ПРАВИЛО_HUD_ПОДРОБНО));
проверить('выкл: описания полей прежние, напоминания нет', выкл.includes('in a phrase or two') && !выкл.includes('DETAIL is on'));
проверить('напоминание тоже без слэшей и обратных кавычек', !/[\\`]/.test(D.НАПОМИНАНИЕ_HUD_ПОДРОБНО));
проверить('reply: в инструкции HUD правила нет', !промт('reply').includes('📝 DETAIL'));
проверить('короткая инструкция: правило остаётся', промт('all', { hudPromptShort: true }).includes('📝 DETAIL'));
проверить('английский интерфейс модели: правило остаётся', промт('all', { hudPromptShort: false, language: 'en' }).includes('📝 DETAIL'));
проверить('кэш KoboldCpp: правило остаётся, текст постоянный', промт('all', { language: 'ru', hudCacheStable: true }).includes(D.ПРАВИЛО_HUD_ПОДРОБНО.trim()));
проверить('перегенерация HUD тоже подробная', (Object.assign(S.settings, { hudCacheStable: false }), P.buildDynamicPrompt({ nsfw: true, режим: 'regen' })).includes('📝 DETAIL'));

// --- Вставка к ответу --------------------------------------------------------------
const старт = (тип, dry = false) => (обработчики[ТИПЫ.GENERATION_STARTED] || []).forEach(f => { try { f(тип, {}, dry); } catch (_) {} });
const конец = () => (обработчики[ТИПЫ.GENERATION_ENDED] || []).forEach(f => { try { f(); } catch (_) {} });
const вставка = () => вставки[D.КЛЮЧ_ПОДРОБНОСТИ] || {};
for (const [режим, ждём] of [['off', ''], ['hud', ''], ['reply', D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО], ['all', D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО]]) {
  S.settings.detailBoost = режим; конец(); старт('normal');
  проверить(`${режим}: вставка к ответу ${ждём ? 'есть' : 'пустая'}`, (вставка().текст || '') === ждём, JSON.stringify(вставка()));
}
S.settings.detailBoost = 'all';
проверить('в конце истории (в чате, глубина 0), как антивсезнание', вставка().позиция === 1 && вставка().глубина === 0);
for (const тип of ['swipe', 'regenerate', 'continue']) { конец(); старт(тип); проверить(`${тип}: вставка есть`, вставка().текст === D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО); }
конец(); старт('quiet');
проверить('тихий запрос (саммари, отдельный HUD): без вставки', вставка().текст === '');
конец(); старт('impersonate');
проверить('ответ за игрока: без вставки', вставка().текст === '');
конец(); старт('normal'); старт('quiet');
проверить('тихий запрос во время ответа вставку не снимает', вставка().текст === D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО);
конец();
S.settings.hudCacheStable = true; контекст.mainApi = 'textgenerationwebui'; старт('normal');
проверить('кэш KoboldCpp: вставка в начале промпта', вставка().текст === D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО && вставка().позиция === 0);
S.settings.hudCacheStable = false; контекст.mainApi = 'openai'; конец();
S.settings.antiOmniscience = false; старт('normal');
проверить('антивсезнание выключено — подробность всё равно уходит', вставка().текст === D.ПРАВИЛО_ОТВЕТА_ПОДРОБНО);
S.settings.antiOmniscience = true; S.settings.detailBoost = 'off'; конец(); старт('normal');
проверить('выключила — вставка очищается', вставка().текст === '');

// --- Настройки и перевод -----------------------------------------------------------
const ui = fs.readFileSync(ROOT + 'settings-ui.js', 'utf8');
проверить('в настройках есть выбор и обработчик', ui.includes('id="hud-detail-boost"') && ui.includes("settings.detailBoost = e.target.value"));
const заголовок = (ui.match(/title="(Если модель стала писать скомканно[^"]+)"/) || [])[1];
for (const с of ['Подробно', 'выкл', 'поля HUD', 'ответ', 'ответ и HUD', заголовок]) проверить(`перевод: «${String(с).slice(0, 30)}»`, !!с && !!E.СЛОВАРЬ_EN[с]);

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
