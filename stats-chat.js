// hud-manager/stats-chat.js
//
// Свои статы — у каждого чата свой набор. Сами статы (название, смысл, вид,
// цвет, место) общие и лежат в settings.customStats, а какие из них работают
// в этой истории, помнит сам чат: chat_metadata[КЛЮЧ_СТАТОВ] = { on: [id…] }.
//
// Чат без записи:
// — игрок в нём ещё ничего не написал — новый: статов нет, рядом с полем ввода
//   встаёт окошко «Взять свои показатели?» с теми, что были в прошлых историях;
// — старый, из версий до этой настройки: работают все прежние статы, как и
//   раньше. Созданные позже (byChat) сами в него не попадают.
// Чат не открыт — считаем включёнными все: это пример и подсчёт токенов.

import { settings } from './settings.js?v=23.91.37-species.1';
import { escapeHtml } from './utils.js?v=23.91.37-species.1';
import { т } from './i18n.js?v=23.91.37-species.1';
import { цветСтата, медальСтата, подключитьВыборСтатов } from './custom-stats.js?v=23.91.37-species.1';

export const КЛЮЧ_СТАТОВ = 'tavernosHudStats';

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const контекстСтраницы = () => { try { return globalThis.window?.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };
let с = { контекст: контекстСтраницы, сохранить() {}, сохранитьНастройки() {}, перерисовать() {} };
// Список статов в настройках: панель собирается позже index.js и отмечается сама.
let панель = () => {};
export function подключитьПанельСтатов(f) { панель = f; }
const обновитьПанель = () => { try { панель(); } catch (e) { console.warn('[TavernOS HUD] список статов', e); } };

/** id открытого чата или '' (стартовый экран). */
export function чатСтатов(ctx = с.контекст()) {
  try { return String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || ''); } catch (_) { return ''; }
}
// Пока Таверна грузит чат, id уже новый, а шапка — пустая заготовка: туда не пишем.
const готов = (ctx) => !!чатСтатов(ctx) && объект(ctx.chatMetadata) && ((Array.isArray(ctx.chat) && ctx.chat.length > 0) || !!ctx.chatMetadata.integrity);
const библиотека = (s = settings) => (Array.isArray(s.customStats) ? s.customStats : []).filter(объект);
const запись = (ctx) => { const з = ctx?.chatMetadata?.[КЛЮЧ_СТАТОВ]; return объект(з) && Array.isArray(з.on) ? з : null; };
/** Игрок здесь ещё не писал. HUD в приветствии не в счёт: он бывает в самой
 *  карточке, или его создали кнопкой до первого сообщения. */
export const новыйЧат = (ctx) => !(Array.isArray(ctx?.chat) ? ctx.chat : []).some((м, i) => м && (м.is_user || (i > 0 && typeof м.mes === 'string' && (м.mes.includes('[HUD]') || м.mes.includes('[HUD_OFF:')))));

// Новый чат, открытый сейчас: статов в нём нет и после первого сообщения.
let новый = '';

/** Проверка «стат работает в этом чате»; null — чат не открыт, работают все. */
export function проверкаСтатов(ctx = с.контекст()) {
  if (!чатСтатов(ctx)) return null;
  const з = запись(ctx);
  if (з) { const вкл = new Set(з.on.map(String)); return (ст) => вкл.has(String(ст.id)); }
  return новый === чатСтатов(ctx) || новыйЧат(ctx) ? () => false : (ст) => ст.byChat !== true;
}
подключитьВыборСтатов(() => проверкаСтатов());

/** id статов, включённых в открытом чате. */
export function включённые(ctx = с.контекст(), s = settings) {
  const годен = проверкаСтатов(ctx);
  return библиотека(s).filter(ст => !годен || годен(ст)).map(ст => String(ст.id));
}

function записать(ctx, ids) {
  if (!готов(ctx)) return false;
  ctx.chatMetadata[КЛЮЧ_СТАТОВ] = { on: [...new Set(ids.map(String))] };
  return true;
}
/** Включить или выключить статы в открытом чате. false — чат не открыт. */
export function переключитьСтаты(ids, вкл, ctx = с.контекст()) {
  const свои = new Set(включённые(ctx));
  for (const id of ids) if (вкл) свои.add(String(id)); else свои.delete(String(id));
  if (!записать(ctx, [...свои])) return false;
  // Выбрали в настройках — окошко нового чата уже не нужно.
  закрытьВыборСтатов();
  с.сохранить(ctx);
  с.перерисовать();
  return true;
}
/** Новый стат: работает в чате, где его создали, в остальных — по выбору. */
export function новыйСтатЧата(стат, ctx = с.контекст()) {
  const было = включённые(ctx);
  стат.byChat = true;
  библиотека().includes(стат) || (settings.customStats ||= []).push(стат);
  if (записать(ctx, [...было, стат.id])) с.сохранить(ctx);
  return стат;
}

// Стат без названия модели не уходит — предлагать его нечего. Одинаковые имена
// у одного владельца различаются описанием: показываем все.
export const можноВзять = (ctx = с.контекст(), s = settings) => {
  const вкл = new Set(включённые(ctx, s));
  return библиотека(s).filter(ст => String(ст.name || '').trim() && !вкл.has(String(ст.id)));
};

// --- Окошко --------------------------------------------------------------------

// Набросок вида: пустой, пока стат не взяли, и заполняется цветом, когда взяли.
const НАБРОСОК = {
  num: '<b>42</b>', pct: '<i class="is-ring"></i>', scale: '<i></i>'.repeat(5), stars: '<b>★★★</b>', text: '<i></i>'.repeat(3), tags: '<i></i>'.repeat(3),
};
const ЧЕЙ = { chars: 'У каждого персонажа', user: 'У игрока', story: 'Один на всю историю' };
function плитка(ст) {
  const вид = НАБРОСОК[ст.view] ? ст.view : 'num', ц = цветСтата(ст), суть = String(ст.hint || '').trim();
  return `<label class="hud-v hud-sp-item${ц.класс}"${ц.стиль}><input type="checkbox" value="${escapeHtml(String(ст.id))}">
    <span class="hud-sp-tile">${медальСтата(ст)}<span class="hud-sp-text"><b data-i18n-skip>${escapeHtml(String(ст.name).trim())}</b>
      <small>${escapeHtml(т(ЧЕЙ[ст.who] || ЧЕЙ.chars))}</small>${суть ? `<span class="hud-sp-hint" data-i18n-skip>${escapeHtml(суть)}</span>` : ''}</span>
      <span class="hud-sp-view is-${вид}" aria-hidden="true">${НАБРОСОК[вид]}</span></span></label>`;
}

let окно = null;   // { узел, закрыть, чат }
export const закрытьВыборСтатов = () => окно?.закрыть();

/** Окошко выбора: вНовом — над полем ввода, чат под ним живой; иначе — окно из настроек. */
export function показатьВыборСтатов({ вНовом = false } = {}) {
  закрытьВыборСтатов();
  const ctx = с.контекст(), статы = можноВзять(ctx), чат = чатСтатов(ctx);
  if (!чат || !статы.length) return null;
  const узел = document.createElement('div');
  узел.className = вНовом ? 'hud-sp-dock' : 'hud-modal-overlay';
  const имя = т(вНовом ? 'Взять свои показатели?' : 'Взять в этот чат');
  узел.innerHTML = `<div class="hud-modal hud-sp${вНовом ? ' is-dock' : ''}" role="dialog"${вНовом ? '' : ' aria-modal="true"'} aria-label="${escapeHtml(имя)}">
    <div class="hud-modal-head"><span>${escapeHtml(имя)}</span><button type="button" class="hud-sp-x" aria-label="${escapeHtml(т('Закрыть'))}" title="${escapeHtml(т('Закрыть'))}">✕</button></div>
    <div class="hud-modal-body"><p class="hud-sp-note">${escapeHtml(т('Они встречались в прошлых чатах. Отметьте, какие нужны в этом.'))}</p>
      <div class="hud-sp-list">${статы.map(плитка).join('')}</div></div>
    <div class="hud-sp-foot">${вНовом ? `<label class="hud-sp-auto"><input type="checkbox" checked><span>${escapeHtml(т('Предлагать в новых чатах'))}</span></label>` : ''}
      <span class="hud-sp-acts"><button type="button" class="hud-modal-btn hud-sp-all"></button><button type="button" class="hud-modal-btn save hud-sp-go"></button></span></div>
  </div>`;
  const галки = [...узел.querySelectorAll('.hud-sp-item input')], все = узел.querySelector('.hud-sp-all'), взять = узел.querySelector('.hud-sp-go');
  const отмечены = () => галки.filter(г => г.checked);
  const подписать = () => {
    const n = отмечены().length;
    все.textContent = т(n === галки.length ? 'Снять все' : 'Отметить все');
    все.hidden = галки.length < 2;
    взять.textContent = n ? `${т('Взять')} · ${n}` : т(вНовом ? 'Начать без них' : 'Взять');
    взять.classList.toggle('save', n > 0);
    взять.disabled = !n && !вНовом;
  };
  const закрыть = () => { document.removeEventListener('keydown', поКлавише, true); узел.remove(); if (окно?.узел === узел) окно = null; };
  // Над полем ввода Esc нужен и Таверне: берём его, только когда фокус в окошке.
  const поКлавише = (e) => { if (e.key === 'Escape' && (!вНовом || узел.contains(document.activeElement))) { e.preventDefault(); e.stopPropagation(); решить([]); } };
  const решить = (ids) => {
    закрыть();
    if (чатСтатов() !== чат) return;   // чат успели сменить
    // Ответ запоминаем и пустой: второй раз этот чат не спросит.
    if (ids.length || вНовом) переключитьСтаты(ids, true);
    обновитьПанель();
  };
  узел.addEventListener('change', (e) => {
    if (e.target.closest('.hud-sp-auto')) { settings.customStatsOffer = e.target.checked; с.сохранитьНастройки(); обновитьПанель(); } else подписать();
  });
  узел.addEventListener('click', (e) => {
    if (e.target.closest('.hud-sp-go')) решить(отмечены().map(г => г.value));
    else if (e.target.closest('.hud-sp-x')) решить([]);
    else if (e.target.closest('.hud-sp-all')) { const вкл = отмечены().length < галки.length; галки.forEach(г => { г.checked = вкл; }); подписать(); }
  });
  let наФоне = false;
  узел.addEventListener('pointerdown', (e) => { наФоне = e.target === узел; });
  if (!вНовом) узел.addEventListener('click', (e) => { if (e.target === узел && наФоне) закрыть(); });
  подписать();
  const ввод = вНовом && document.getElementById('form_sheld');
  if (ввод) ввод.prepend(узел); else { if (вНовом) узел.classList.add('is-free'); document.body.append(узел); }
  document.addEventListener('keydown', поКлавише, true);
  окно = { узел, закрыть, чат };
  // В новом чате игрок может уже печатать: фокус не забираем.
  if (!вНовом) галки[0].focus({ preventScroll: true });
  return узел;
}

/** CHAT_CHANGED: новому чату — свой пустой набор и предложение взять из прошлых. */
export function статыПриСмене() {
  const ctx = с.контекст();
  if (окно && окно.чат !== чатСтатов(ctx)) закрытьВыборСтатов();
  новый = готов(ctx) && !запись(ctx) && новыйЧат(ctx) ? чатСтатов(ctx) : '';
  обновитьПанель();
  // Тот же чат сверяется ещё раз, а игрок уже выбирает: отмеченное не сбрасываем.
  if (!новый || окно) return false;
  if (settings.customStatsOn === false || settings.customStatsOffer === false || !можноВзять(ctx).length) return false;
  показатьВыборСтатов({ вНовом: true });
  return true;
}

/** В новом чате пошла история: пустой набор ложится в чат вместе с сообщением.
 *  Раньше не пишем — карточку могли открыть только посмотреть. */
export function статыПриСообщении() {
  const ctx = с.контекст();
  if (!новый || новый !== чатСтатов(ctx)) return;
  if (!запись(ctx) && библиотека().length) записать(ctx, []);
  новый = '';
  // Игрок начал без выбора — предложение больше не держим на экране.
  if (окно?.узел.classList.contains('hud-sp-dock')) закрытьВыборСтатов();
}

/** index.js: чем сохранять и что перерисовать. */
export function подключитьСтатыЧата(связь) { с = { ...с, ...связь }; }
