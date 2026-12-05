// hud-manager/tests/hud-every.mjs
//
// «HUD раз в N ответов» (settings.hudEvery, hud-every.js): счёт по чату —
// ответы персонажа подряд без HUD перед целью. Без модели: node tests/hud-every.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const H = await import('file:///' + ROOT + 'hud-every.js?v=' + v);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };

// --- Настройка ----------------------------------------------------------------------
проверить('по умолчанию — каждый ответ', H.частотаHUD({}) === 1 && H.частотаHUD(null) === 1);
проверить('строка из списка читается числом', H.частотаHUD({ hudEvery: '3' }) === 3 && H.частотаHUD({ hudEvery: 10 }) === 10);
проверить('мусор и чужие числа — каждый ответ', [0, -2, 7, 99, 'abc', NaN].every(x => H.частотаHUD({ hudEvery: x }) === 1));

// --- Счёт ---------------------------------------------------------------------------
const есть = (м) => /\[HUD\]/.test(м.mes);
const игрок = () => ({ is_user: true, mes: 'привет' });
const ответ = (hud) => ({ is_user: false, mes: 'ответ' + (hud ? '\n[HUD]{}[/HUD]' : '') });
// Играем ходы: в каждом новом ответе HUD появляется, только если его просили.
function сыграть(n, ходов, приветствие = true) {
  const чат = приветствие ? [ответ(false)] : [];
  const сHUD = [];
  for (let i = 0; i < ходов; i++) {
    чат.push(игрок());
    const нужен = H.нуженHUDвОтвете(чат, чат.length, n, есть);
    сHUD.push(нужен ? 1 : 0);
    чат.push(ответ(нужен));
  }
  return { чат, сHUD: сHUD.join('') };
}
проверить('N=1: HUD в каждом ответе', сыграть(1, 6).сHUD === '111111');
проверить('N=2: через ответ, первый ответ — с HUD', сыграть(2, 6).сHUD === '101010', сыграть(2, 6).сHUD);
проверить('N=3: каждый третий', сыграть(3, 7).сHUD === '1001001', сыграть(3, 7).сHUD);
проверить('N=5 без приветствия', сыграть(5, 11, false).сHUD === '10000100001', сыграть(5, 11, false).сHUD);

// Свайп: цель — уже лежащий ответ, он сам не считается.
{
  const { чат } = сыграть(3, 3); // ответы: HUD, -, -
  const посл = чат.length - 1;
  проверить('свайп пропущенного ответа — снова без HUD', H.нуженHUDвОтвете(чат, посл, 3, есть) === false);
  const { чат: ч2 } = сыграть(3, 4); // HUD, -, -, HUD
  проверить('свайп ответа с HUD — снова с HUD', H.нуженHUDвОтвете(ч2, ч2.length - 1, 3, есть) === true);
}
// HUD, созданный кнопкой в пропущенном ответе, начинает счёт заново.
{
  const { чат } = сыграть(3, 2); // HUD, -
  чат[чат.length - 1] = ответ(true); // ➕ Создать HUD
  чат.push(игрок());
  проверить('HUD по кнопке начинает счёт заново', H.нуженHUDвОтвете(чат, чат.length, 3, есть) === false);
}
// Реплики игрока и скрытые сообщения не считаются.
{
  const чат = [ответ(true), игрок(), { is_system: true, mes: 'скрыто' }, ответ(false), игрок(), игрок()];
  проверить('скрытые и реплики игрока не в счёт', H.нуженHUDвОтвете(чат, чат.length, 3, есть) === false && H.нуженHUDвОтвете(чат, чат.length, 2, есть) === true);
}
проверить('пустой чат — HUD нужен', H.нуженHUDвОтвете([], 0, 4, есть) === true);
проверить('чат без HUD вовсе — HUD нужен', H.нуженHUDвОтвете([ответ(false), игрок()], 2, 5, есть) === true);
проверить('цель за концом чата — как новый ответ', H.нуженHUDвОтвете([ответ(true), игрок()], 99, 2, есть) === false);
// Длинный чат: смотрим не дальше N ответов назад.
{
  let вызовов = 0;
  const чат = Array.from({ length: 5000 }, (_, i) => (i % 2 ? игрок() : ответ(false)));
  H.нуженHUDвОтвете(чат, чат.length, 4, (м) => { вызовов++; return есть(м); });
  проверить('длинный чат: просмотр не дальше N ответов', вызовов <= 4, вызовов);
}

// --- Подключение ------------------------------------------------------------------
const idx = fs.readFileSync(ROOT + 'index.js', 'utf8');
проверить('инструкция в ответе — только в ход с HUD', /const инжект = !!settings\.autoInject && hudВЭтомХоде\(effectiveGenType\);/.test(idx));
проверить('снимок не вырезается из истории в пропущенный ход', /settings\.hudSnapshot !== false && оставить > 0 && hudВЭтомХоде\(type\)/.test(idx));
проверить('проверка полноты, учёт полей и отдельный HUD — только в ответе с HUD',
  /!сHUD\) return; проверкаПолноты\.послеОтвета/.test(idx) && /тотЖеЧат\(\) && сHUD\) учестьПоляОтвета/.test(idx) && /!сHUD\) return; отдельныйHUD/.test(idx));
проверить('кэш KoboldCpp не пропускает', /hudCacheStable && ctx\?\.mainApi && ctx\.mainApi !== 'openai'\) return true;/.test(idx));
const S = fs.readFileSync(ROOT + 'settings.js', 'utf8');
проверить('настройка по умолчанию 1', /hudEvery: 1,/.test(S));
const ui = fs.readFileSync(ROOT + 'settings-ui.js', 'utf8');
проверить('в настройках есть список и обработчик', ui.includes('id="hud-every"') && ui.includes('settings.hudEvery = parseInt(e.target.value, 10) || 1'));
const варианты = [...ui.matchAll(/\['(\d+)', 'Каждый[^']*'\]/g)].map(m => Number(m[1]));
проверить('варианты списка = ВАРИАНТЫ_ЧАСТОТЫ', JSON.stringify(варианты) === JSON.stringify(H.ВАРИАНТЫ_ЧАСТОТЫ), варианты);
const E = await import('file:///' + ROOT + 'i18n-en.js?v=' + v);
const заголовок = (ui.match(/id="hud-every-row" title="([^"]+)"/) || [])[1];
for (const с of ['🔁 Как часто:', ...[...ui.matchAll(/\['\d+', '(Каждый[^']*)'\]/g)].map(m => m[1]), заголовок]) проверить(`перевод: «${String(с).slice(0, 30)}»`, !!с && !!E.СЛОВАРЬ_EN[с]);
// Перевод списка «Когда пишется HUD» (issue: опция оставалась русской в ENG).
for (const с of ['Вместе с ответом персонажа', 'Отдельным запросом после ответа', 'Только по кнопке «➕ Создать HUD»', 'Та же, что пишет историю']) проверить(`перевод опции: «${с}»`, !!E.СЛОВАРЬ_EN[с]);

// --- Рассказчик в пропущенном ответе -------------------------------------------------
// Вместе с ответом заметки хода едут внутри инструкции HUD. В пропущенном
// ответе её нет — заметки получает рассказчик, как при отдельном HUD.
{
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
  globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, head: узел() };
  const обработчики = {}, вставки = {};
  const ТИПЫ = { GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped' };
  const контекст = {
    chat: [], chatMetadata: {}, name1: 'Ида', name2: 'Тео', mainApi: 'openai',
    eventSource: { on(имя, f) { (обработчики[имя] ||= []).push(f); }, once() {}, removeListener() {}, emit() {} },
    event_types: ТИПЫ,
    setExtensionPrompt(ключ, текст) { вставки[ключ] = текст; },
  };
  globalThis.SillyTavern = { getContext: () => контекст };
  const тихо = { info: console.info, warn: console.warn, debug: console.debug };
  console.info = () => {}; console.warn = () => {}; console.debug = () => {};
  await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
  const S = await import('file:///' + ROOT + 'settings.js?v=' + v);
  const старт = async (тип = 'normal') => { delete вставки.tavernos_hud_player_facts; for (const f of обработчики[ТИПЫ.GENERATION_STARTED] || []) await f(тип, {}, false); };
  const факты = () => String(вставки.tavernos_hud_player_facts ?? '');
  const МЕТКА = 'Leave who noticed concealed pain';
  const ответ = (hud) => ({ is_user: false, mes: 'Он кивнул.' + (hud ? '\n[HUD]\n{"time":"09:00"}\n[/HUD]' : '') });
  const игрок = () => ({ is_user: true, mes: 'Привет' });
  Object.assign(S.settings, { autoInject: true, hudSeparate: false, hudCacheStable: false, noticeDice: true, hudEvery: 2 });
  контекст.chat = [ответ(true), игрок()];
  await старт();
  проверить('вместе с ответом, пропущенный ответ: заметки рассказчику уходят', факты().includes(МЕТКА), факты());
  контекст.chat = [ответ(true), игрок(), ответ(false), игрок()];
  await старт();
  проверить('вместе с ответом, ответ с HUD: заметки только в инструкции', !факты().includes(МЕТКА), факты());
  S.settings.hudEvery = 1; контекст.chat = [ответ(true), игрок()];
  await старт();
  проверить('каждый ответ: как раньше, рассказчику ничего', !факты().includes(МЕТКА));
  Object.assign(S.settings, { autoInject: false, hudSeparate: true, hudEvery: 2 });
  await старт();
  проверить('отдельный HUD: заметки рассказчику, как раньше', факты().includes(МЕТКА));
  Object.assign(S.settings, { autoInject: false, hudSeparate: false });
  await старт();
  проверить('только по кнопке: рассказчику ничего, как раньше', !факты().includes(МЕТКА));
  Object.assign(S.settings, { autoInject: true, hudEvery: 2 }); контекст.chat = [ответ(true), игрок()];
  await старт('quiet');
  проверить('тихий запрос (саммари): без заметок', !факты().includes(МЕТКА));
  Object.assign(console, тихо);
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
