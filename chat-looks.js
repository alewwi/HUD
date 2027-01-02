// hud-manager/chat-looks.js
//
// Своё оформление у каждого чата (настройка lookPerChat). Эпоха, тема,
// палитра, шрифты, виды блоков, украшения — всё, что меняет вид, HUD
// запоминает отдельно для каждой истории и возвращает при переходе в неё.
// Остальное — промпты, лимиты, блоки, модели — общее для всех чатов.
//
// Как устроено:
// — снимок вида — значения ключей из КЛЮЧИ_ВИДА_ЧАТА;
// — settings.chatLooks[id чата] = { name, at, vars } — свой вид чата;
//   settings.lookCommon — общий вид: для чатов, у которых своего нет;
// — saveSettings (index.js) зовёт запомнитьВидЧата: вид поменялся — снимок
//   уходит в открытый чат, без чата — в общий. Неизменный вид ничего не
//   создаёт: чат получает свой вид, только когда в нём что-то поменяли;
// — при смене чата видЧатаПриСмене кладёт его вид (или общий) в settings;
// — свой вид чата лежит ещё и в самом чате (chat_metadata, КЛЮЧ_В_ЧАТЕ).
//   Настройки HUD — одна копия на всё, и вкладка, открытая на другом
//   устройстве, сохраняя свою копию, затирала виды чатов, заведённые тут:
//   чат терял свой вид и брал общий, а с ним — правки из другого чата.
//   Свой файл чат хранит сам, и из двух записей берётся более свежая;
//   chatLooks остаётся списком для «Взять в этот чат»;
// — вид в settings всегда чей-то: чатВида. Сохранение, пришедшее, когда
//   чат уже сменился, а его вид ещё не лёг, не пишет прежний вид в новый чат.
// — ОБЩИЕ_КЛЮЧИ (подсказки, высоты, раскладка телефона) у всех чатов одни,
//   они лежат в lookCommon. Но тема из файла ставит и их, и только в свой чат:
//   пока она там стоит, чат держит их сами (themeBefore, «закреплено»).
//
// Картинка фона в снимок не входит: она тяжёлая (до 3 МБ) и общая.

import { settings, defaultSettings, КЛЮЧИ_АВТО, КЛЮЧИ_МЕСТ } from './settings.js?v=23.91.44-species.1';
import { КЛЮЧИ_ВИДА } from './themes.js?v=23.91.44-species.1';
import { ВИДЫ_БЛОКОВ } from './render/views.js?v=23.91.44-species.1';
import { КЛЮЧИ_ПАНЕЛИ, забытьШагиВида } from './events.js?v=23.91.44-species.1';
import { ОБЩИЕ_КЛЮЧИ } from './theme-file.js?v=23.91.44-species.1';
import { escapeHtml } from './utils.js?v=23.91.44-species.1';
import { база, присутствиеМагии, магияВМире, видМагииВМире, технологии } from './era.js?v=23.91.44-species.1';

// Эпоха — тоже вид истории: в средневековом чате нет телефона.
const ЭПОХА = ['era', 'fantasyMagic', 'magicPresence', 'techLevel', 'modernComms', 'eraModern', 'eraMagic'];
const ЕЩЁ = ['themePreset', 'themePalette', 'tavernThemeVars', 'tavernAuto', 'tavernBefore', 'themeBefore', 'themeBase', 'iconSet', 'glassType', 'themeScene', 'noImages', 'headerOrnament', 'avatarDeco', 'avatarShape', 'sceneHidden', 'petPortrait',
  // Вкладки (Кастомизация → Вкладки): порядок, закреплённые, скрытые.
  'tabOrder', 'tabPinned', 'tabHidden',
  // Что стояло до «Минимализма»: снять его в чате — вернуть вид этого чата.
  'minimalBackup',
  // Тема из файла, загруженная в этом чате: «★» его ряда тем. Своя тема игрока (customTheme) — общая.
  'customThemeFile'];
// Не вид или не для снимка: картинки тяжёлые, остальное — поведение окна.
const НЕ_В_СНИМОК = new Set(['bgImage', 'customDetailMode', 'customClickNav', 'tokenBudget', 'containerQueries', 'wideLayout', 'blockPinHint', 'startingStyle', 'themeSwitchFade', 'secretsAutoRaise']);

let ключи = null;
/** Ключи, которые чат помнит сам (сОбщими — и те, что бывают его под темой из файла). Список собирается один раз. */
export function КЛЮЧИ_ВИДА_ЧАТА(сОбщими = false) {
  if (!ключи) ключи = [...new Set([...ЭПОХА, ...ЕЩЁ, ...КЛЮЧИ_ВИДА, ...КЛЮЧИ_АВТО, ...Object.values(КЛЮЧИ_МЕСТ), ...ВИДЫ_БЛОКОВ.map(б => б.ключ), ...КЛЮЧИ_ПАНЕЛИ])]
    .filter(k => k && !НЕ_В_СНИМОК.has(k));
  return сОбщими ? [...ключи, ...ОБЩИЕ_КЛЮЧИ] : ключи;
}
// Вид блока, который не выбирали, — первый в списке («как было»). В снимке он
// назван прямо: иначе чат без него взял бы вид блока у общего оформления.
const ПЕРВЫЙ_ВИД = new Map(ВИДЫ_БЛОКОВ.filter(б => б.ключ !== 'bodyMapView').map(б => [б.ключ, Object.keys(б.виды)[0]]));
/** Общий ключ держит этот чат: на нём тема из файла. */
const закреплён = (к, вид = settings) => Array.isArray(вид.themeBefore && вид.themeBefore[к]);

const копия = (v) => (v && typeof v === 'object' ? structuredClone(v) : v);
/** Снимок текущего вида: только заданные значения. */
export function снимокВидаЧата() {
  const о = {};
  for (const k of КЛЮЧИ_ВИДА_ЧАТА()) {
    if (settings[k] !== undefined) о[k] = копия(settings[k]);
    else if (ПЕРВЫЙ_ВИД.has(k)) о[k] = ПЕРВЫЙ_ВИД.get(k);
  }
  for (const k of ОБЩИЕ_КЛЮЧИ) if (закреплён(k) && settings[k] !== undefined) о[k] = копия(settings[k]);
  return о;
}
/** Снимок для общего вида: в нём и общие ключи. */
function снимокОбщего() {
  const о = снимокВидаЧата();
  for (const k of ОБЩИЕ_КЛЮЧИ) if (settings[k] !== undefined) о[k] = копия(settings[k]);
  return о;
}

let связь = { applyThemeColors() {}, перерисовать() {}, showHudToast() {} };
export function подключитьВидЧатов(с) { связь = { ...связь, ...с }; }

const контекст = () => { try { return window.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };
/** Id открытого чата или '' (стартовый экран). */
export function idЧата() {
  const ctx = контекст();
  try { return String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { return ''; }
}
/** Подпись чата для списка «взять из чата»: персонаж или группа. */
function имяЧата() {
  const ctx = контекст();
  if (!ctx) return '';
  if (ctx.groupId) { const г = (ctx.groups || []).find(x => String(x.id) === String(ctx.groupId)); return (г && г.name) || 'Группа'; }
  return String(ctx.name2 || (ctx.characters && ctx.characters[ctx.characterId] && ctx.characters[ctx.characterId].name) || '');
}

const включено = () => settings.lookPerChat !== false;
const виды = () => (settings.chatLooks && typeof settings.chatLooks === 'object' ? settings.chatLooks : (settings.chatLooks = {}));
let последний = '';   // снимок вида, который уже записан (или только что положен)
let начато = false;
let чатВида = null;   // чей вид сейчас в settings: id чата, '' — общий, null — ещё ничей

// --- Общие ключи ------------------------------------------------------------------
const общиеБыло = new Map();   // какими их положили: отличие — правка игрока
/** Значение у всех чатов. Общий вид сам под темой из файла — то, что было до неё. */
function общееЗначение(к) {
  const общий = settings.lookCommon;
  if (!общий || typeof общий !== 'object') return undefined;
  const до = закреплён(к, общий) ? общий.themeBefore[к] : null;
  return до ? (до.length > 1 ? до[1] : defaultSettings[к]) : общий[к];
}
/** Для «Кастомизации»: каким ключ станет, когда чат снимет тему из файла. */
export const общееДляЧата = (к) => (включено() ? общееЗначение(к) : undefined);
function записатьОбщее(к, v) {
  const общий = settings.lookCommon;
  if (!общий || typeof общий !== 'object') return;
  if (закреплён(к, общий)) общий.themeBefore[к] = [общий.themeBefore[к][0], ...(v === undefined ? [] : [копия(v)])];
  else if (v !== undefined) общий[к] = копия(v);
}
/** Запомнить общие ключи; правка — игрока, значит она для всех чатов. */
function запомнитьОбщие(правка) {
  for (const к of ОБЩИЕ_КЛЮЧИ) {
    if (закреплён(к)) continue;
    const j = JSON.stringify(settings[к] ?? null);
    if (правка && (!включено() || (общиеБыло.has(к) && общиеБыло.get(к) !== j))) записатьОбщее(к, settings[к]);
    общиеБыло.set(к, j);
  }
}

/** Первый запуск: нынешний вид — общий, от него и считаем изменения. */
function начать() {
  if (начато) return;
  начато = true;
  if (!settings.lookCommon || typeof settings.lookCommon !== 'object') settings.lookCommon = снимокОбщего();
  // Ключи, которых общий вид ещё не знал (появились в новых версиях), — какие
  // есть сейчас. Иначе смена чата сбрасывала бы их к заводским. Но не те, что
  // уже выбрал какой-то чат: это его вид (вид блока, которого в общем не
  // выбирали), и в настройках он лежит потому, что тот чат открыт.
  const своё = Object.values(виды()).map(в => (в && в.vars) || {});
  for (const k of КЛЮЧИ_ВИДА_ЧАТА()) if (!(k in settings.lookCommon) && settings[k] !== undefined && !своё.some(в => k in в)) settings.lookCommon[k] = копия(settings[k]);
  for (const k of ОБЩИЕ_КЛЮЧИ) {
    if (k in settings.lookCommon) continue;
    const до = закреплён(k) ? settings.themeBefore[k][1] : settings[k];
    if (до !== undefined) settings.lookCommon[k] = копия(до);
  }
  запомнитьОбщие(false);
  последний = JSON.stringify(снимокВидаЧата());
}

// --- Вид в самом чате ----------------------------------------------------------

export const КЛЮЧ_В_ЧАТЕ = 'tavernOS_hud_look';
// Виды, убранные из списка кнопкой ✕, — когда: запись в чате старее — не в счёт.
const забытые = () => (settings.chatLooksGone && typeof settings.chatLooksGone === 'object' ? settings.chatLooksGone : (settings.chatLooksGone = {}));
/** Вид, записанный в открытом чате: { at, vars } или null. */
function видВЧате() {
  const м = контекст()?.chatMetadata;
  const в = м && м[КЛЮЧ_В_ЧАТЕ];
  return в && typeof в === 'object' && в.vars && typeof в.vars === 'object' ? в : null;
}
// Чат загружен: пока Таверна его грузит, id уже новый, а метаданные — пустая
// заготовка и сообщений нет. Запись туда пропала бы, а её сохранение
// записало бы в файл недогруженный чат.
const чатГотов = (ctx) => !!ctx && ((Array.isArray(ctx.chat) && ctx.chat.length > 0) || !!(ctx.chatMetadata && ctx.chatMetadata.integrity));
/** Записать вид в открытый чат (null — убрать). Сам файл чата сохраняет Таверна. */
function записатьВЧат(запись) {
  const ctx = контекст();
  const м = ctx?.chatMetadata;
  if (!м || typeof м !== 'object' || !чатГотов(ctx)) return;
  if (запись) м[КЛЮЧ_В_ЧАТЕ] = { at: запись.at || Date.now(), vars: копия(запись.vars) };
  else if (КЛЮЧ_В_ЧАТЕ in м) delete м[КЛЮЧ_В_ЧАТЕ];
  else return;
  try {
    if (typeof ctx.saveMetadataDebounced === 'function') ctx.saveMetadataDebounced();
    else if (typeof ctx.saveMetadata === 'function') Promise.resolve(ctx.saveMetadata()).catch(e => console.warn('[TavernOS HUD] вид не записан в чат', e));
  } catch (e) { console.warn('[TavernOS HUD] вид не записан в чат', e); }
}
const время = (в) => Number(в && в.at) || 0;
/** Свой вид открытого чата: более свежий из записи в чате и из списка. */
function свойВид(id) {
  if (!id) return null;
  let свой = виды()[id] || null;
  const вЧате = видВЧате();
  if (вЧате) {
    // Вид убрали из списка позже, чем записали в чат, — его больше нет.
    const убран = Number(забытые()[id]) || 0;
    if (убран && убран >= время(вЧате)) { записатьВЧат(null); return свой && время(свой) > убран ? свой : null; }
    if (!свой || время(вЧате) > время(свой)) свой = виды()[id] = { name: имяЧата(), at: время(вЧате) || Date.now(), vars: копия(вЧате.vars) };
    else if (время(свой) > время(вЧате)) записатьВЧат(свой);
  } else if (свой) записатьВЧат(свой);   // вид из прежних версий — переезжает в чат
  return свой;
}
/** Запомнить вид за открытым чатом: в список и в сам чат. */
function запомнитьЗаЧатом(id, vars) {
  const запись = { name: имяЧата(), at: Date.now(), vars };
  виды()[id] = запись;
  delete забытые()[id];
  записатьВЧат(запись);
}

/** Из saveSettings: вид поменялся — запомнить его за открытым чатом (или общим). */
export function запомнитьВидЧата() {
  if (!включено()) { запомнитьОбщие(true); return; }
  начать();
  const id = idЧата();
  // Чат уже другой, а вид в настройках — прежнего (или ещё ничей): сначала
  // положить вид этого чата. Иначе прежний вид записался бы за новым чатом.
  // Пока чат грузится — ждём CHAT_CHANGED, ничего не пишем.
  if (чатВида !== id) { if (!id || чатГотов(контекст())) видЧатаПриСмене(); return; }
  запомнитьОбщие(true);
  const снимок = снимокВидаЧата();
  const json = JSON.stringify(снимок);
  if (json === последний) return;
  последний = json;
  if (!id) { settings.lookCommon = снимокОбщего(); return; }
  const новый = !виды()[id];
  запомнитьЗаЧатом(id, снимок);
  запомнитьЭпоху();
  if (новый) связь.showHudToast('info', 'Оформление этого чата', 'HUD запомнил вид для этой истории. Другие чаты остались как были. Сделать вид общим — в настройках, «Оформление по чатам».');
}

/** Положить вид в настройки: чего в нём нет — из общего, потом заводское. */
function положить(vars) {
  const общий = settings.lookCommon || {}, доТемы = settings.themeBefore;
  for (const k of ОБЩИЕ_КЛЮЧИ) {
    let v = vars && (vars === общий || закреплён(k, vars)) ? vars[k] : undefined;
    if (v === undefined) v = общееЗначение(k);
    // Общий вид этого ключа не знает: остаётся как есть — но не от темы прошлого чата.
    if (v === undefined && Array.isArray(доТемы && доТемы[k])) v = доТемы[k].length > 1 ? доТемы[k][1] : defaultSettings[k];
    if (v !== undefined) settings[k] = копия(v);
  }
  for (const k of КЛЮЧИ_ВИДА_ЧАТА()) {
    if (vars && k in vars) settings[k] = копия(vars[k]);
    else if (k in общий) settings[k] = копия(общий[k]);
    else if (defaultSettings[k] !== undefined) settings[k] = копия(defaultSettings[k]);
    // Заводского нет (вид блока, запас «Минимализма») и в виде чата нет — нет и в
    // настройках: иначе сюда переезжал бы вид прошлого чата.
    else delete settings[k];
  }
  // «Как в Таверне»: в записанном виде — цвета темы, какой Таверна была тогда.
  // Сразу ставим нынешние, иначе чат мигал бы старыми и записывал их заново.
  try { связь.сверитьТаверну?.(); } catch (e) { console.warn('[TavernOS HUD] тема Таверны', e); }
}

/** Вид поменялся сам — «Как в Таверне» пошла за темой SillyTavern. Это не правка
 *  игрока: своего вида чату не заводим и в файл чата не пишем. */
export function видБезПравки() {
  if (начато && чатВида === idЧата()) последний = JSON.stringify(снимокВидаЧата());
}

// Переменились подсказки, телефон, высоты: обновить и панель настроек, и окна.
const общиеРазные = (до, после) => { const а = JSON.parse(до), б = JSON.parse(после); return ОБЩИЕ_КЛЮЧИ.some(к => JSON.stringify(а[к]) !== JSON.stringify(б[к])); };
/** Применить вид без записи его куда-либо: тема, стили, карточки, поля настроек. */
function применить(vars, { тихо = false } = {}) {
  const до = JSON.stringify(снимокОбщего());
  положить(vars);
  const после = JSON.stringify(снимокОбщего());
  последний = JSON.stringify(снимокВидаЧата());
  запомнитьОбщие(false);
  // «Шаг назад» из прошлого чата вернул бы сюда его вид.
  if (чатВида !== null && чатВида !== idЧата()) забытьШагиВида();
  чатВида = idЧата();
  if (до === после) return false;
  связь.saveSettings?.();
  try { связь.applyThemeColors(); } catch (e) { console.warn('[TavernOS HUD] вид чата', e); }
  синхронизироватьПоля();
  связь.перерисовать(общиеРазные(до, после));
  if (!тихо) обновитьПанель();
  return true;
}

// --- Эпоха переходит в новый чат персонажа --------------------------------------
// Та же история обычно продолжается в новом чате, и средневековому персонажу незачем
// просыпаться с телефоном. Переносится только эпоха: тема и блоки нового чата — общие.
const персонажЧата = () => { const ctx = контекст(); return ctx?.groupId ? 'group:' + ctx.groupId : String(ctx?.characters?.[ctx.characterId]?.avatar || ''); };
const эпохи = () => (settings.eraByCharacter && typeof settings.eraByCharacter === 'object' ? settings.eraByCharacter : (settings.eraByCharacter = {}));
const толькоЭпоха = (vars) => Object.fromEntries(ЭПОХА.filter(k => vars && vars[k] !== undefined).map(k => [k, копия(vars[k])]));
/** Запомнить эпоху открытого чата за его персонажем. true — она другая, чем была. */
function запомнитьЭпоху() {
  const кто = idЧата() && персонажЧата();
  if (!кто) return false;
  const новая = толькоЭпоха(settings);
  if (JSON.stringify(эпохи()[кто]) === JSON.stringify(новая)) return false;
  эпохи()[кто] = новая;
  return true;
}
/** Персонажа переименовали (стал — новый файл карточки) или удалили (стал пуст). */
export function эпохаПерсонажа(был, стал = '') {
  if (!был || !(был in эпохи())) return;
  if (стал) эпохи()[стал] = эпохи()[был];
  delete эпохи()[был];
  связь.saveSettings?.();
}
/** Вид нового чата (игрок ещё ничего не написал): эпоха прошлого чата персонажа — или null. */
function эпохаИзПрошлого(id) {
  const ctx = контекст(), было = эпохи()[персонажЧата()];
  if (!id || !было || !чатГотов(ctx) || забытые()[id] || (ctx.chat || []).some(м => м && м.is_user)) return null;
  const общая = толькоЭпоха(settings.lookCommon);
  // Общая и так такая же — своего вида чату не нужно.
  return JSON.stringify({ ...общая, ...было }) === JSON.stringify(общая) ? null : копия(было);
}

/** CHAT_CHANGED: вид этого чата, а если своего нет — общий; новому чату — эпоха прошлого. */
export function видЧатаПриСмене() {
  if (!включено()) { обновитьПанель(); return; }
  начать();
  const id = idЧата();
  let свой = свойВид(id);
  if (свой && имяЧата() && свой.name !== имяЧата()) свой.name = имяЧата();
  const эпоха = свой ? null : эпохаИзПрошлого(id);
  if (эпоха) { запомнитьЗаЧатом(id, эпоха); свой = виды()[id]; }
  применить(свой ? свой.vars : settings.lookCommon, { тихо: true });
  if (эпоха) связь.showHudToast('info', 'Эпоха перенесена', 'Новый чат получил эпоху и магию из прошлого чата с этим персонажем. Поменять: настройки HUD → «Какой мир».');
  if ((чатГотов(контекст()) && запомнитьЭпоху()) || эпоха) связь.saveSettings?.();
  обновитьПанель();
}

// Поля, которые уже на странице (панель, открытая Кастомизация), — к новым значениям.
function синхронизироватьПоля() {
  if (typeof document === 'undefined') return;
  const свои = new Set(КЛЮЧИ_ВИДА_ЧАТА());
  document.querySelectorAll('[data-key]').forEach(inp => {
    const k = inp.dataset.key;
    if (!свои.has(k) || !('value' in inp) || settings[k] === undefined || typeof settings[k] === 'object') return;
    if (inp.type === 'checkbox') inp.checked = !!settings[k];
    else if (inp.type === 'color' && !settings[k]) return;
    else inp.value = String(settings[k]);
  });
  // Эпоха — три настройки (era.js): база, магия в мире и её вид, технологии.
  const поле = (id, v) => { const э = document.getElementById(id); if (э && v) э.value = v; };
  поле('hud-era', база()); поле('hud-magic-presence', присутствиеМагии()); поле('hud-tech-level', технологии());
  if (магияВМире()) поле('hud-fantasy-magic', видМагииВМире());
  document.querySelectorAll('.hud-era-magic, .hud-era-powers').forEach(б => { б.hidden = !магияВМире(); });
  document.querySelectorAll('.hud-era-block').forEach(б => { б.hidden = б.dataset.era !== (/medieval/.test(String(settings.era || '')) ? 'medieval' : 'modern'); });
}

// --- Действия из панели ------------------------------------------------------

/** Нынешний вид — общий для всех чатов без своего. */
export function сделатьОбщим() {
  начать();
  settings.lookCommon = снимокОбщего();
  связь.saveSettings?.();
  связь.showHudToast('success', 'Общее оформление', 'Этот вид получат все чаты, у которых нет своего.');
  обновитьПанель();
}
/** Забыть свой вид открытого чата и вернуть общий. */
export function вернутьОбщий() {
  const id = idЧата();
  // Отметка «убран»: иначе вид вернулся бы из копии настроек другого устройства.
  if (id) { delete виды()[id]; забытые()[id] = Date.now(); записатьВЧат(null); }
  применить(settings.lookCommon, { тихо: true });
  запомнитьЭпоху();
  связь.saveSettings?.();
  связь.showHudToast('success', 'Общее оформление', 'У этого чата больше нет своего вида.');
  обновитьПанель();
}
/** Взять вид другого чата (или общий) — он станет видом открытого. */
export function взятьВид(откуда) {
  const id = idЧата();
  const источник = откуда === 'common' ? settings.lookCommon : виды()[откуда]?.vars;
  if (!источник) return;
  применить(источник, { тихо: true });
  if (id) запомнитьЗаЧатом(id, снимокВидаЧата());
  else settings.lookCommon = снимокОбщего();
  последний = JSON.stringify(снимокВидаЧата());
  запомнитьЭпоху();
  связь.saveSettings?.();
  связь.showHudToast('success', 'Оформление перенесено', откуда === 'common' ? 'Чат получил общий вид.' : `Вид из чата «${виды()[откуда]?.name || ''}».`);
  обновитьПанель();
}
/** Убрать сохранённый вид чата из списка. */
export function забытьВид(id) {
  if (!id || !виды()[id]) return;
  const открытый = id === idЧата();
  delete виды()[id];
  // Запись в том чате останется в его файле: помечаем, что вид убран.
  забытые()[id] = Date.now();
  if (открытый) { записатьВЧат(null); применить(settings.lookCommon, { тихо: true }); запомнитьЭпоху(); }
  связь.saveSettings?.();
  обновитьПанель();
}

// --- Панель ------------------------------------------------------------------

const дата = (t) => { try { return new Date(t).toLocaleDateString(); } catch (_) { return ''; } };
// Подпись в списке: название чата, как в списке чатов Таверны; имя
// персонажа — впереди, если его нет в названии; в конце — когда сохранён.
const сжать = (s) => String(s || '').toLowerCase().replace(/[\s_\-]+/g, '');
function подпись(id, в) {
  const название = id.length > 44 ? id.slice(0, 43) + '…' : id;
  const имя = в.name && !сжать(id).includes(сжать(в.name)) ? в.name + ' · ' : '';
  return имя + название + (в.at ? ' · ' + дата(в.at) : '');
}
/** Разметка блока «Оформление по чатам» (settings-ui.js). */
export function разметкаВидаЧатов() {
  const id = idЧата();
  const список = Object.entries(виды()).filter(([к]) => к !== id).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const статус = !включено() ? 'Выключено: оформление одно на все чаты.'
    : !id ? 'Чат не открыт — правки идут в общее оформление.'
      : виды()[id] ? 'У этого чата своё оформление.' : 'Этот чат на общем оформлении. Поменяете вид — он запомнится за чатом.';
  const опции = `<option value="common">Общее оформление</option>` + список.map(([к, в]) => `<option value="${escapeHtml(к)}">${escapeHtml(подпись(к, в))}</option>`).join('');
  return `<div class="hud-chatlook-status">${escapeHtml(статус)}</div>`
    + (включено() ? `<div class="hud-chatlook-row"><select class="hud-theme-select-input hud-chatlook-from" aria-label="Чей вид взять">${опции}</select>`
      + `<button type="button" class="hud-set-tool-btn" data-chatlook="take" title="Поставить этому чату оформление чата, выбранного в списке"${id ? '' : ' disabled'}>Взять в этот чат</button>`
      + `<button type="button" class="hud-set-tool-btn" data-chatlook="forget" title="Убрать вид выбранного чата из списка">✕</button></div>`
      + `<div class="hud-chatlook-row"><button type="button" class="hud-set-tool-btn" data-chatlook="common" title="Сделать оформление этого чата общим для всех чатов без своего вида">Сделать общим</button>`
      + `<button type="button" class="hud-set-tool-btn" data-chatlook="reset" title="Убрать у этого чата своё оформление — он вернётся к общему"${id && виды()[id] ? '' : ' disabled'}>Вернуть общее</button></div>` : '');
}
/** Та же правда одной строкой в «Кастомизации»: в новом чате вид «пропадал», а почему — было видно только в настройках. */
export function строкаВидаЧата() {
  if (!включено() || !idЧата()) return '';
  return `<span>${escapeHtml('Вид запоминается за этим чатом. Новые чаты берут общий, а эпоху — из прошлого чата с тем же персонажем.')}</span> <button type="button" class="hud-theme-act" data-chatlook="common" title="Сделать оформление этого чата общим для всех чатов без своего вида">${escapeHtml('Сделать общим')}</button>`;
}
export function обновитьПанель() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.hud-chatlook-line').forEach(б => { б.innerHTML = строкаВидаЧата(); });
  document.querySelectorAll('.hud-chatlook-box').forEach(б => { б.innerHTML = разметкаВидаЧатов(); });
}
/** Кнопки блока — один обработчик на документ. */
export function обработатьНажатие(e) {
  const кн = e.target.closest?.('[data-chatlook]');
  if (!кн) return false;
  e.preventDefault();
  const выбор = кн.closest('.hud-chatlook-box')?.querySelector('.hud-chatlook-from')?.value || '';
  const д = кн.dataset.chatlook;
  if (д === 'take') взятьВид(выбор);
  else if (д === 'forget') { if (выбор && выбор !== 'common') забытьВид(выбор); }
  else if (д === 'common') сделатьОбщим();
  else if (д === 'reset') вернутьОбщий();
  return true;
}
