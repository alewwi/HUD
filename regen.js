// hud-manager/regen.js
//
// Перегенерация HUD по кнопке 🔄 / ➕ на карточке и досоздание после проверки
// полноты: собрать снимок и инструкцию, отправить отдельный запрос, вставить
// новый блок в сообщение. Вынесено из index.js и грузится через import() при
// первом нажатии (загрузитьПерегенерацию).

import { т } from './i18n.js?v=23.91.42-species.1';
import { profileRequests, finishOf, usageOf, diagnosis, failureCode, reasonFor, explanation, showProblem, clearProblem } from './hud-diagnostics.js?v=23.91.42-species.1';
import { открытьОтчёт } from './report-window.js?v=23.91.42-species.1';
import { настройка, settings, defaultSettings } from './settings.js?v=23.91.42-species.1';
import { профильПропал, можноСпросить } from './profile-guard.js?v=23.91.42-species.1';
import { заменитьHudБлоки, вставитьHUD, вырезатьHUD, версииИзКусков, extractHudBlock, hudБлоки, hudCloseRe, естьЗаглушкаHUD, блокКакБыл } from './hud-block.js?v=23.91.42-species.1';
import { дождатьсяБлоков, развернутьПоследниеHUD } from './offload.js?v=23.91.42-species.1';
import { непусто, собратьСнимок, решитьNSFW, решитьБой, основаПоНастройкам, последниеТекстыЧата, строкаСнимка, короткиеВСнимке, HUDвКодах } from './hud-snapshot.js?v=23.91.42-species.1';
import { заметкаЗакреплённого } from './pinned-fields.js?v=23.91.42-species.1';
import { заметкиКубика } from './render/notice-dice.js?v=23.91.42-species.1';
import { заметкиСтупеней } from './render/trust-stages.js?v=23.91.42-species.1';
import { заметкиЗамковФракций, естьЗамкиФракций } from './render/faction-locks.js?v=23.91.42-species.1';
import { repairGeneratedHudBlock, parseHUDComplex } from './hud-parser.js?v=23.91.42-species.1';
import { генерацияТаверны, длинаОтветаТаверны, битыеСлэши, лимитИгрока, поставитьЛимит } from './utils.js?v=23.91.42-species.1';
import { вырезатьТелефон, вставитьТелефон } from './phone-regen.js?v=23.91.42-species.1';
import { ГЕНЕРАЦИЙ_HUD_НА_СВАЙП } from './chat-stats.js?v=23.91.42-species.1';
import { пометитьПамятьСнимка } from './memory-age.js?v=23.91.42-species.1';
import { сводкаВыключена } from './summary-fields.js?v=23.91.42-species.1';
import { перепискаСвайпа, вернутьПереписку } from './user-chat.js?v=23.91.42-species.1';
import { getSafeUserName } from './utils.js?v=23.91.42-species.1';
import { строкиПропусков } from './hud-check.js?v=23.91.42-species.1';
import { дополнитьВоспоминанияСнимка, дополнитьКарточкиСнимка } from './render/carryover.js?v=23.91.42-species.1';
import { безУбранного } from './cleared-fields.js?v=23.91.42-species.1';
import { последнийСHUD } from './last-hud.js?v=23.91.42-species.1';
import { запомнитьHUD } from './request-memory.js?v=23.91.42-species.1';
import { разрезатьИнструкцию, поставитьГолову } from './prompt-cache.js?v=23.91.42-species.1';
import { сохранитьЧат } from './chat-save.js?v=23.91.42-species.1';

/**
 * Переписка игрока, написанная в этом свайпе (user-chat.js), — обратно в
 * перегенерированный блок: модель старого блока этого сообщения не видела.
 */
function сПерепискойИгрока(блок, message) {
  const записи = перепискаСвайпа(message);
  if (!блок || !записи.length) return блок;
  try {
    const hud = HUDвКодах(блок, { сПоворотом: true });
    if (!hud || !вернутьПереписку(hud, записи, getSafeUserName())) return блок;
    const новый = блокКакБыл(hud, блок);
    return HUDвКодах(новый, { сПоворотом: true }) ? новый : блок;
  } catch (e) {
    console.warn('[TavernOS HUD] переписка игрока не вернулась в HUD', e);
    return блок;
  }
}

// Всё нужное из index.js приходит в «основа» (геттеры — значения живые):
// buildHudLoreContext, readHudApiError, replaceHudBlockInText, safeProcessMessage, showHudToast, updateMessageDataForCurrentSwipe, генерацииHUD, загрузитьПромпт, запомнитьВерсиюHUD, отменитьГенерациюHUD, показатьИндикаторHUD, раскрытьИнструкцию, сводкаHUD, текстСообщенияЧата.
let основа = null;
// Обновляем только HUD: разметка истории может содержать живые виджеты других расширений.
export function показатьБлок(id, блок) {
  const mes = document.querySelector(`#chat .mes[mesid="${id}"]`);
  const текст = mes?.querySelector('.mes_text');
  // Открыто окно правки: блок лёг бы под ним сырым кодом. Закроют — Таверна нарисует сама.
  if (!текст || текст.querySelector('.edit_textarea')) return;
  const источник = document.createTextNode(блок);
  const карточка = текст.querySelector('.hud-os-card, .hud-evicted, .hud-missing-placeholder');
  if (карточка) карточка.replaceWith(источник);
  else текст.appendChild(источник);
  delete mes.__hudRenderSig;
  delete mes.__hudLiveKey;
  mes.__hudLiveCard = null;
  основа.safeProcessMessage(mes);
}

export function подключить(связь) { основа = связь; }

// Время каждой генерации HUD отдельным запросом — для подсчёта генераций в
// статистике архива (chat-stats.js). Своё у каждого свайпа, как версии HUD.
export function отметитьГенерациюHUD(message, когда = Date.now()) {
  if (!message) return;
  if (!message.extra || typeof message.extra !== 'object') message.extra = {};
  const было = Array.isArray(message.extra.hud_gens) ? message.extra.hud_gens.filter(Number.isFinite) : [];
  message.extra.hud_gens = [...было, когда].slice(-ГЕНЕРАЦИЙ_HUD_НА_СВАЙП);
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (свайп && typeof свайп === 'object') {
    if (!свайп.extra || typeof свайп.extra !== 'object') свайп.extra = {};
    свайп.extra.hud_gens = message.extra.hud_gens;
  }
}

// --- Подключение для прямого запроса -------------------------------------------
// Таверна сама кладёт в запрос генерации поля подключения выбранного источника
// (public/scripts/openai.js, createGenerationParameters): адрес Custom-эндпоинта,
// прокси, Azure, Vertex… Регенерация брала их только из клона последнего
// запроса Таверны — а в новой вкладке (или выгруженной на телефоне) его нет,
// и запрос уходил без custom_url: сервер отвечал «502: Invalid URL». Теперь —
// из текущих настроек Таверны, по тем же правилам.
export const ПОЛЯ_ПОДКЛЮЧЕНИЯ = ['custom_url', 'custom_include_body', 'custom_exclude_body', 'custom_include_headers',
  'reverse_proxy', 'proxy_password', 'azure_base_url', 'azure_deployment_name', 'azure_api_version',
  'vertexai_auth_mode', 'vertexai_region', 'vertexai_express_project_id', 'zai_endpoint',
  'siliconflow_endpoint', 'minimax_endpoint', 'nanogpt_provider', 'nanogpt_payg_override',
  'use_fallback', 'provider', 'quantizations', 'allow_fallbacks', 'middleout', 'workers_ai_account_id'];
// Ошибка без описания. Сервер Таверны на отсутствующий ключ отвечает 400 с
// {error: true} — человеку доставалось одно «Bad Request». Поясняем по статусу.
const ПУСТЫЕ_ОШИБКИ = /^(?:bad request|unauthorized|forbidden|http \d{3}|internal server error|)$/i;
export function пояснитьОшибку(ошибка, источник = '') {
  const статус = Number(ошибка && ошибка.status) || 0;
  const текст = String((ошибка && ошибка.message) || '').trim();
  if (!ПУСТЫЕ_ОШИБКИ.test(текст)) return текст;
  const где = источник ? `«${источник}»` : 'этого источника';
  if (статус === 400) return `сервер Таверны отклонил запрос без пояснения — чаще всего не задан ключ API для ${где} или не выбрана модель; подробности в консоли сервера Таверны`;
  if (статус === 401 || статус === 403) return `провайдер не принял ключ API для ${где} — проверь ключ и доступ к модели`;
  return текст || `HTTP ${статус}`;
}
// Источники, у которых Таверна пускает запрос через обратный прокси.
const С_ПРОКСИ = ['claude', 'openai', 'mistralai', 'makersuite', 'vertexai', 'deepseek', 'xai', 'zai', 'moonshot'];
/** Поля подключения текущего источника из настроек Chat Completion Таверны. */
export function поляПодключения(s) {
  const out = {};
  if (!s || typeof s !== 'object') return out;
  const источник = String(s.chat_completion_source || '');
  if (источник === 'custom') {
    out.custom_url = s.custom_url || '';
    out.custom_include_body = s.custom_include_body;
    out.custom_exclude_body = s.custom_exclude_body;
    out.custom_include_headers = s.custom_include_headers;
  }
  if (источник === 'azure_openai') {
    out.azure_base_url = s.azure_base_url;
    out.azure_deployment_name = s.azure_deployment_name;
    out.azure_api_version = s.azure_api_version;
  }
  if (источник === 'vertexai') {
    out.vertexai_auth_mode = s.vertexai_auth_mode;
    out.vertexai_region = s.vertexai_region;
    out.vertexai_express_project_id = s.vertexai_express_project_id;
  }
  if (источник === 'zai') out.zai_endpoint = s.zai_endpoint || 'common';
  if (источник === 'siliconflow') out.siliconflow_endpoint = s.siliconflow_endpoint || 'global';
  if (источник === 'minimax') out.minimax_endpoint = s.minimax_endpoint || 'global';
  // NanoGPT: провайдер (X-Provider) и оплата «pay as you go» — без них в новой
  // вкладке запрос уходил не туда, куда настроена Таверна.
  if (источник === 'nanogpt') {
    out.nanogpt_provider = s.nanogpt_provider;
    out.nanogpt_payg_override = s.nanogpt_payg_override;
  }
  // Cloudflare Workers AI: без аккаунта сервер не знает, куда слать запрос.
  if (источник === 'workers_ai') out.workers_ai_account_id = s.workers_ai_account_id;
  // OpenRouter: провайдеры, квантования, запасные модели и middle-out.
  if (источник === 'openrouter') {
    out.use_fallback = s.openrouter_use_fallback;
    out.provider = s.openrouter_providers;
    out.quantizations = s.openrouter_quantizations;
    out.allow_fallbacks = s.openrouter_allow_fallbacks;
    out.middleout = s.openrouter_middleout;
  }
  if (s.reverse_proxy && С_ПРОКСИ.includes(источник)) {
    out.reverse_proxy = s.reverse_proxy;
    out.proxy_password = s.proxy_password;
  }
  Object.keys(out).forEach(k => { if (out[k] === undefined) delete out[k]; });
  return out;
}

// --- Ответ ---------------------------------------------------------------------
// Ошибку провайдера Таверна часто отдаёт с кодом 200: {error: {message}}
// (Custom, OpenAI, OpenRouter — «Bad Request», «Unauthorized»; Gemini — «нет
// кандидатов», «запрос заблокирован»). Раньше такой ответ уходил в разбор как
// текст и кончался «Не удалось найти HUD в ответе ИИ».
export function текстОтвета(data, извлечь = null) {
  if (typeof data === 'string') { if (!data.trim()) throw new Error(explanation('empty')); return data; }
  const stop = finishOf(data);
  if (stop === 'blocked' || stop === 'context') throw new Error(explanation(stop));
  const обрыв = обрывПоЛимиту(data);
  if (data && typeof data === 'object' && data.error) {
    const e = data.error;
    const текст = (typeof e === 'string' && e) || (e && typeof e.message === 'string' && e.message) || (typeof data.message === 'string' && data.message) || 'без описания';
    throw new Error(`API Error: ${текст.trim()}; подробности в консоли сервера SillyTavern`);
  }
  let t = '';
  // Разбор самой Таверны знает все форматы: Claude, Gemini, Cohere…
  try { if (typeof извлечь === 'function') t = извлечь(data, 'openai'); } catch (_) { t = ''; }
  if (typeof t !== 'string' || !t.trim()) {
    const ch = data && Array.isArray(data.choices) ? data.choices[0] : null;
    if (ch) t = ch.message ? ch.message.content : ch.text;
    // Блоки рассуждений (thinking у Claude, thought у Gemini) — не ответ.
    else if (data && Array.isArray(data.content)) t = data.content.filter(c => c && c.type !== 'thinking' && c.type !== 'redacted_thinking' && typeof c.text === 'string').map(c => c.text).join('');
    else if (data && typeof data.content === 'string') t = data.content;
    else if (data && typeof data.text === 'string') t = data.text;
    else if (data && data.candidates && data.candidates[0] && data.candidates[0].content) t = (data.candidates[0].content.parts || []).filter(p => p && !p.thought).map(p => p.text || '').join('');
  }
  if (typeof t !== 'string' || /^["'`\s]*$/.test(t)) {
    // Рассуждающие модели (GLM, DeepSeek, Gemini thinking) тратят лимит ответа
    // на рассуждения — и до текста дело не доходит.
    if (обрыв) {
      const r = diagnosis(data);
      throw new Error(r.thoughts ? ОБРЫВ_РАССУЖДЕНИЯ : explanation('limit'));
    }
    if (diagnosis(data).thoughts) throw new Error(explanation('thoughts'));
    throw new Error(explanation('empty'));
  }
  return t;
}

const ОБРЫВ_РАССУЖДЕНИЯ = 'достигнут лимит ответа. Получены данные о затратах на рассуждения, но нет текста HUD';
export const ОБРЫВ_ДО_HUD = 'Провайдер сообщил о лимите ответа до завершения HUD.';
/**
 * Ответ оборвался по лимиту, и целого блока HUD в нём нет: весь лимит ушёл на
 * рассуждения или HUD не дописан. Сам HUD — около 7 тыс. токенов, и
 * рассуждающей модели при лимите 8192 на раздумья почти ничего не остаётся.
 */
export function нуженЛимитБольше(data, извлечь = null) {
  if (!обрывПоЛимиту(data)) return false;
  let текст = '';
  try { текст = текстОтвета(data, извлечь); } catch (_) { текст = ''; }
  if (закрытыйHUD(текст)) return false;
  if (текст.trim() && !/^[\"'\x60\s]*$/.test(текст) && !/\[HUD\]|^\s*(?:\x60{3}(?:json)?\s*)?\{/i.test(текст)) return false;
  // Даже при length не платим за повтор, если готовый JSON уже пригоден.
  try {
    const raw = текст.replace(/^\s*(?:\[HUD\]\s*)?(?:\x60{3}(?:json)?\s*)?/i, '').replace(/\x60{3}\s*$/, '');
    if (естьОсноваHUD(JSON.parse(битыеСлэши(raw)))) return false;
  } catch { /* обрыв посередине JSON */ }
  return true;
}
/** Лимит для повтора, когда рассуждения съели весь прежний: ровно вдвое, как обещает галка. */
export const лимитПовтора = (лимит) => лимит * 2;
/** В разобранном HUD есть основа — сцена или персонажи. */
export function естьОсноваHUD(р) {
  if (!р || typeof р !== 'object') return false;
  const сцена = р.scene ?? р.sc, персонажи = р.characters ?? р.cs;
  // Разбор дополняет сцену пустыми полями, поэтому смотрим на значения, а не на ключи.
  return непусто(сцена) || непусто(персонажи);
}
/** Ответ оборвался по лимиту токенов: OpenAI-формат, Claude, Gemini. */
export function обрывПоЛимиту(data) {
  return finishOf(data) === 'limit';
}

// --- Ответ потоком -------------------------------------------------------------
// HUD отдельным запросом раньше ждали одним куском: рассуждающая модель думает и
// пишет минутами, соединение всё это время молчит, и его рвёт тот, у кого первым
// кончится терпение, — наш предел ожидания (он мерил всё время ответа, а не
// молчание), браузер или прокси. В журнале провайдера это «499: клиент
// отключился». Потоком видно, что модель жива, и предел меряет именно молчание.

const текстЧастей = (v) => (Array.isArray(v) ? v.filter(x => x && x.type !== 'thinking').map(x => (typeof x === 'string' ? x : x.text || '')).join('') : typeof v === 'string' ? v : '');
/** Кусок потока любого источника: { текст, мысли, причина, ошибка }. */
export function кусокПотока(d) {
  const пусто = { текст: '', мысли: '', причина: '', ошибка: null };
  if (!d || typeof d !== 'object') return пусто;
  if (d.error) return { ...пусто, ошибка: d.error };
  // Gemini: мысли — части с thought.
  if (Array.isArray(d.candidates)) {
    const части = (d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
    return { ...пусто, текст: части.filter(p => p && !p.thought).map(p => p.text || '').join(''), мысли: части.filter(p => p && p.thought).map(p => p.text || '').join(''), причина: String((d.candidates[0] && d.candidates[0].finishReason) || '') };
  }
  const ch = Array.isArray(d.choices) ? d.choices[0] : null;
  if (ch) {
    // Второй вариант ответа (n > 1) — не продолжение первого.
    if (ch.index > 0) return пусто;
    const из = ch.delta || ch.message || {};
    const мысли = из.reasoning_content || из.reasoning;
    return { ...пусто, текст: текстЧастей(из.content) || (typeof ch.text === 'string' ? ch.text : ''), мысли: typeof мысли === 'string' ? мысли : Array.isArray(из.content) ? ' '.repeat(из.content.filter(x => x && x.type === 'thinking').length) : '', причина: String(ch.finish_reason || '') };
  }
  // Claude и Cohere: delta на верхнем уровне.
  const дельта = d.delta;
  if (дельта && typeof дельта === 'object') {
    const сообщение = дельта.message && дельта.message.content;
    return { ...пусто, текст: typeof дельта.text === 'string' ? дельта.text : (сообщение && сообщение.text) || '', мысли: дельта.thinking || (сообщение && сообщение.thinking) || '', причина: String(дельта.stop_reason || дельта.finish_reason || '') };
  }
  return пусто;
}

export const ОБРЫВ_СВЯЗИ = 'соединение оборвалось раньше, чем модель дописала HUD; попробуй ещё раз или другое подключение';
const закрытыйHUD = (т) => hudБлоки(String(т || '')).some(б => hudCloseRe().test(б.full));
/**
 * Ответ сервера Таверны на запрос с stream: true. Возвращает то же, что пришло
 * бы одним куском: { choices: [{ message, finish_reason }] }, { error } — или
 * разобранный JSON, если провайдер потоком не умеет. живой() — на каждый
 * пришедший кусок, ход({ текст, мысли }) — сколько символов уже есть.
 */
export async function прочитатьПоток(ответ, { живой = () => {}, ход = () => {} } = {}) {
  if (!ответ.body || typeof ответ.body.getReader !== 'function') return ответ.json();
  const читатель = ответ.body.getReader(), декодер = new TextDecoder();
  let хвост = '', сырое = '', событий = 0, текст = '', мыслей = 0, причина = '', ошибка = null, конец = false;
  const hudUsage = {};
  let model;
  const событие = (строка) => {
    const данные = строка.trim();
    if (!данные) return;
    событий++;
    if (данные === '[DONE]') { конец = true; return; }
    let d; try { d = JSON.parse(данные); } catch (_) { return; }
    Object.assign(hudUsage, usageOf(d));
    model ||= d.model || d.modelVersion || d.message?.model;
    const к = кусокПотока(d);
    if (finishOf(d) === 'blocked') причина = 'blocked';
    if (к.ошибка) { ошибка = к.ошибка; конец = true; return; }
    текст += к.текст; мыслей += к.мысли.length;
    if (к.причина && причина !== 'blocked') причина = к.причина;
    if (d.type === 'message_stop' || d.type === 'message-end') конец = true;
  };
  // Строки «data:» до пустой строки — одно событие.
  let данныеСобытия = [];
  const строка = (с) => {
    if (с === '') { if (данныеСобытия.length) { const д = данныеСобытия.join('\n'); данныеСобытия = []; событие(д); } return; }
    if (с.startsWith('data:')) данныеСобытия.push(с.slice(5).replace(/^ /, ''));
  };
  for (;;) {
    const { done, value } = await читатель.read();
    if (!done) живой();
    const кусок = done ? декодер.decode() : декодер.decode(value, { stream: true });
    if (!событий && сырое.length < 2e6) сырое += кусок;
    хвост += кусок;
    const строки = хвост.split(/\r\n|\n|\r(?!$)/);
    хвост = done ? '' : строки.pop();
    for (const с of строки) { строка(с); if (конец) break; }
    if (done) строка('');
    ход({ текст: текст.length, мысли: мыслей, сам: текст });
    if (done || конец) break;
  }
  if (конец) { try { читатель.cancel().catch(() => {}); } catch (_) { /* уже закрыт */ } }
  if (ошибка) return { error: ошибка, hudUsage, model };
  // Не поток: провайдер ответил обычным JSON — ответом или ошибкой.
  if (!событий) { try { return JSON.parse(сырое); } catch (_) { return { choices: [{ message: { content: '' }, finish_reason: '' }] }; } }
  // Поток кончился без слова о конце, и HUD не дописан — это обрыв связи.
  if (!конец && !причина && (текст.trim() || мыслей) && !закрытыйHUD(текст)) throw new Error(ОБРЫВ_СВЯЗИ);
  return { hudUsage, model, choices: [{ message: { content: текст, reasoning_content: мыслей ? '…' : '' }, finish_reason: причина.toLowerCase() === 'max_tokens' ? 'length' : причина.toLowerCase() }] };
}

// Connection Manager часто не передаёт причину. Не восстанавливаем её по пунктуации.
export async function собратьПоток(генератор, { живой = () => {}, ход = () => {} } = {}) {
  let текст = '', мыслей = 0, причина = '', model;
  const hudUsage = {};
  for await (const к of генератор) {
    живой();
    if (к && typeof к.text === 'string') текст = к.text;
    if (к?.error) return { error: к.error, hudUsage, model };
    мыслей = Math.max(мыслей, String(к?.state?.reasoning || '').length);
    Object.assign(hudUsage, usageOf(к?.state), usageOf(к));
    model ||= к?.model || к?.state?.model;
    const reason = к?.finish_reason || к?.finishReason || к?.state?.finish_reason || к?.state?.finishReason || к?.stop_reason;
    if (finishOf(к) === 'blocked' || finishOf(к?.state) === 'blocked') причина = 'blocked';
    else if (reason && причина !== 'blocked') причина = String(reason);
    ход({ текст: текст.length, мысли: мыслей, сам: текст });
  }
  return { hudUsage, model, choices: [{ message: { content: текст, reasoning_content: мыслей ? '…' : '' }, finish_reason: причина }] };
}
/** Пустой ответ сам по себе не подтверждает отсутствие поддержки потока. */
export const пустойПоток = (data) => !!data && !data.error && Array.isArray(data.choices) && !!data.choices[0] && !!data.choices[0].message
  && !String(data.choices[0].message.content || '').trim() && !data.choices[0].message.reasoning_content && !data.choices[0].finish_reason;
const ПРО_ПОТОК = /(?:unsupported|does not support|not support(?:ed)?|cannot use|unknown (?:parameter|field)).{0,45}\bstream(?:ing)?\b|\bstream(?:ing)?\b.{0,45}(?:not supported|unsupported|not available|must be false|disabled)/i;

/**
 * «Меньше рассуждений» (hudRegenReasoning: 'low'): HUD — заполнение полей, долгих
 * раздумий ему не нужно. Значение — в тех словах, в каких его ждёт сервер Таверны:
 * у Claude и Gemini «min» — самый малый запас, у DeepSeek меньшего нет, прочим — 'low'.
 */
export function меньшеРассуждений(источник) {
  if (источник === 'deepseek') return undefined;
  return ['claude', 'makersuite', 'vertexai'].includes(источник) ? 'min' : 'low';
}

/** Ошибка профиля Connection Manager: Таверна заворачивает её в «API request failed». */
export function текстОшибки(err) {
  const своё = String((err && err.message) || err || '');
  const причина = err && err.cause && (err.cause.message || String(err.cause));
  return причина && !своё.includes(причина) ? `${своё}: ${причина}` : своё;
}

// О пропавшем профиле предупреждаем один раз на профиль, а не на каждый запрос.
const пропавшиеПрофили = new Set();
/**
 * Профиль HUD, если он есть в Connection Manager; удалённый — пусто (обычное
 * подключение) и одно предупреждение. Список профилей ещё не загружен —
 * профиль оставляем как есть: судить пока не по чему.
 */
export function живойПрофильHUD(stContext, профиль) {
  const id = String(профиль || '');
  if (!id) return '';
  const cm = stContext?.extensionSettings?.connectionManager;
  if (!cm || !Array.isArray(cm.profiles)) return id;
  if (cm.profiles.some(p => p && String(p.id) === id)) { пропавшиеПрофили.delete(id); return id; }
  if (!пропавшиеПрофили.has(id)) {
    пропавшиеПрофили.add(id);
    try { основа?.showHudToast?.('warning', 'HUD', 'Профиль HUD не найден в Connection Manager — запрос идёт через обычное подключение. Выберите профиль заново в настройках.'); } catch (_) { /* без уведомления */ }
  }
  return '';
}

/**
 * Запрос к модели мимо пресета Таверны: те же источник, модель, прокси и
 * профиль подключения, что у перегенерации HUD. Перегенерация, телефон и
 * ответы в переписке игрока (user-chat-ui.js) ходят одной дорогой.
 * сообщения — уже готовый промпт; лимит — токены ответа; отмена — AbortController.
 * повторЕсли(data, извлечь) — ответ оборвался и стоит повторить с вдвое большим лимитом.
 * → { текст, оборвался, символов }
 */
export async function запросКМодели({ stContext, сообщения, лимит, отмена, живой = () => {}, ход = () => {}, повторЕсли = нуженЛимитБольше, профиль = settings.regenProfileId, отчёт = {} }) {
  const freshMessages = сообщения;
  const hudMaxTokens = лимит;
  const отменено = () => отмена.signal.aborted;
  // Для старых сообщений в текущей вкладке может не существовать lastTavernRequest.
  // В таком случае берём живые настройки Chat Completion из ST вместо обращения
  // к несуществующим переменным currentModel/currentSource/etc.
  const liveOpenAISettings =
      (typeof window !== 'undefined' && window.oai_settings && typeof window.oai_settings === 'object')
          ? window.oai_settings
          : {};
  const liveChatCompletionSettings =
      (stContext && stContext.chatCompletionSettings && typeof stContext.chatCompletionSettings === 'object')
          ? stContext.chatCompletionSettings
          : {};
  const liveExtensionOpenAI =
      (stContext?.extensionSettings?.openai && typeof stContext.extensionSettings.openai === 'object')
          ? stContext.extensionSettings.openai
          : {};

  // HUD regeneration must use the current SillyTavern Chat Completions
  // backend, not the legacy /api/chat/completions route captured from an
  // older request. The latter is not the generation endpoint in current ST
  // and can return 403. The captured request is still useful as a source of
  // provider/model/token settings, but its URL is deliberately NOT reused.
  const sourceBody = window.lastTavernRequest?.body;
  const reqBody = sourceBody && typeof sourceBody === 'object' ? sourceBody : {};
  const requestUrl = '/api/backends/chat-completions/generate';
  // Заголовки — из контекста Таверны: в них X-CSRF-Token. На window
  // getRequestHeaders в ST 1.18 нет — без токена сервер отвечал
  // 403 «Invalid CSRF token».
  const requestHeaders =
      (typeof stContext?.getRequestHeaders === 'function' ? stContext.getRequestHeaders() : null) ||
      (typeof window.getRequestHeaders === 'function' ? window.getRequestHeaders() : null) ||
      { 'Content-Type': 'application/json' };

  // SillyTavern stores provider/model selections in source-specific fields.
  // See the default Chat Completion preset: chat_completion_source plus
  // openai_model / google_model / vertexai_model / custom_model, etc.
  // Источник и модель — сначала из текущих настроек Таверны: клон
  // последнего запроса мог остаться от прошлого источника, а модель
  // раньше бралась из первого непустого поля любого источника — у Custom
  // уходила openai_model («gpt-4-turbo»). Таверна выбирает модель по
  // источнику сама — getChatCompletionModel.
  const живыеНастройки = Object.keys(liveChatCompletionSettings).length ? liveChatCompletionSettings : liveOpenAISettings;
  const живойИсточник = String(живыеНастройки.chat_completion_source || '');
  const живаяМодель = (() => {
      try { return typeof stContext?.getChatCompletionModel === 'function' && живойИсточник ? String(stContext.getChatCompletionModel(живыеНастройки) || '') : ''; } catch (_) { return ''; }
  })();
  const currentSource = String(
      живойИсточник ||
      reqBody.chat_completion_source ||
      liveChatCompletionSettings.chat_completion_source ||
      liveExtensionOpenAI.chat_completion_source ||
      liveOpenAISettings.chat_completion_source ||
      ''
  );
  const currentModel = String(
      reqBody.model ||
      liveChatCompletionSettings.model ||
      liveChatCompletionSettings.openai_model ||
      liveChatCompletionSettings.google_model ||
      liveChatCompletionSettings.vertexai_model ||
      liveChatCompletionSettings.openrouter_model ||
      liveChatCompletionSettings.custom_model ||
      liveExtensionOpenAI.model ||
      liveExtensionOpenAI.openai_model ||
      liveExtensionOpenAI.google_model ||
      liveExtensionOpenAI.vertexai_model ||
      liveExtensionOpenAI.openrouter_model ||
      liveExtensionOpenAI.custom_model ||
      liveOpenAISettings.model ||
      liveOpenAISettings.openai_model ||
      liveOpenAISettings.google_model ||
      liveOpenAISettings.vertexai_model ||
      liveOpenAISettings.openrouter_model ||
      liveOpenAISettings.custom_model ||
      ''
  );
  function getHudConnectionProfile(profileId) {
      try {
          const cm = stContext?.extensionSettings?.connectionManager;
          const profiles = Array.isArray(cm?.profiles) ? cm.profiles : [];
          return profileId ? (profiles.find(p => String(p.id) === String(profileId)) || null) : null;
      } catch (_) { return null; }
  }

  // Профиль удалили в Connection Manager — идём обычным подключением, а не
  // падаем на каждом запросе. Настройка остаётся: профиль вернётся, если
  // Connection Manager просто загрузился позже.
  профиль = живойПрофильHUD(stContext, профиль);
  const selectedProfile = getHudConnectionProfile(профиль);
  const тотЖеИсточник = !reqBody.chat_completion_source || reqBody.chat_completion_source === currentSource;
  const requestModel = String(selectedProfile?.model || живаяМодель || (тотЖеИсточник ? reqBody?.model : '') || currentModel || '');

  let aiText = '';
  let оборвался = false;
  // Тело переиспользуем от последнего рабочего запроса ST: провайдер-специфичные
  // поля (ключи, прокси, семплеры) нужны, иначе часть бэкендов отвергает запрос.
  // НО из клона вычищаем всё, что несёт ТЕКСТ промпта: иначе вместе с настройками
  // соединения уезжает весь пресет SillyTavern, его World Info и карточка,
  // и наш HUD-контракт с выбранным лорбуком тонет в этом объёме.
  const HUD_PROMPT_FIELDS = [
      'prompt', 'prompts', 'prompt_order', 'system_prompt', 'main_prompt',
      'nsfw_prompt', 'jailbreak_prompt', 'impersonation_prompt', 'new_chat_prompt',
      'new_group_chat_prompt', 'new_example_chat_prompt', 'continue_nudge_prompt',
      'group_nudge_prompt', 'negative_prompt', 'assistant_prefill',
      'assistant_impersonation', 'human_sysprompt_message',
      'char_name', 'user_name', 'char_description', 'char_personality',
      'scenario', 'persona_description', 'world_info', 'worldInfoBefore',
      'worldInfoAfter', 'wi_format', 'scenario_format', 'personality_format',
      'bias_preset_selected', 'extensions',
  ];
  const capturedBody = (window.lastTavernRequest?.body && typeof window.lastTavernRequest.body === 'object')
      ? window.lastTavernRequest.body : null;
  const hudRequestBody = capturedBody ? JSON.parse(JSON.stringify(capturedBody)) : {};
  HUD_PROMPT_FIELDS.forEach(k => { delete hudRequestBody[k]; });
  // Инструменты, JSON-схема, несколько вариантов, картинки — от обычного
  // ответа: с ними модель отвечает вызовом функции или картинкой, а не HUD.
  ['tools', 'tool_choice', 'json_schema', 'n', 'logprobs'].forEach(k => { delete hudRequestBody[k]; });
  if ('request_images' in hudRequestBody) hudRequestBody.request_images = false;
  // Штрафы за повторы пресета написаны для прозы. JSON HUD — сплошь
  // повторы: кавычки, ключи, «[чч:мм] - …». Со штрафом модель обходит их и
  // ломает разметку или скатывается в словесную кашу.
  ['frequency_penalty', 'presence_penalty'].forEach(k => { if (k in hudRequestBody) hudRequestBody[k] = 0; });
  if ('repetition_penalty' in hudRequestBody) hudRequestBody.repetition_penalty = 1;
  hudRequestBody.messages = freshMessages;
  hudRequestBody.stream = true;
  if (requestModel) hudRequestBody.model = requestModel;
  const hudSource = String(currentSource || reqBody?.chat_completion_source || '');
  if (hudSource) hudRequestBody.chat_completion_source = hudSource;
  // Поля подключения — текущего источника из настроек Таверны. Клон от
  // другого источника своих (чужой custom_url, прокси) не передаёт.
  if (живойИсточник) {
      if (!тотЖеИсточник) ПОЛЯ_ПОДКЛЮЧЕНИЯ.forEach(k => { delete hudRequestBody[k]; });
      Object.assign(hudRequestBody, поляПодключения(живыеНастройки));
  }
  // Куда идёт запрос: профиль Connection Manager; Text Completion, Kobold,
  // NovelAI… — через generateRaw Таверны (свой формат и шаблон instruct);
  // Chat Completion — прямым запросом с телом выше.
  const служба = stContext && stContext.ConnectionManagerRequestService;
  const черезПрофиль = !!(профиль && служба && typeof служба.sendRequest === 'function');
  const основнойAPI = String((stContext && stContext.mainApi) || 'openai');
  const черезТаверну = !черезПрофиль && основнойAPI !== 'openai' && typeof stContext?.generateRaw === 'function';
  // Без адреса Custom-эндпоинта сервер ответил бы невнятным «Invalid URL».
  if (!черезПрофиль && !черезТаверну && hudSource === 'custom' && !hudRequestBody.custom_url) {
      throw new Error('в Таверне не задан адрес Custom-эндпоинта; поле Custom Endpoint URL на вкладке API');
  }
  const поставить = (n) => поставитьЛимит(hudRequestBody, n, { модель: requestModel, источник: hudSource, модельКлона: String(capturedBody?.model || '') });
  поставить(hudMaxTokens);
  const меньше = settings.hudRegenReasoning === 'low';
  if (меньше) {
      const усилие = меньшеРассуждений(hudSource);
      if (усилие) hudRequestBody.reasoning_effort = усилие; else delete hudRequestBody.reasoning_effort;
  }

  // Страховка от НЕИЗВЕСТНЫХ текстовых полей. Список HUD_PROMPT_FIELDS
  // перечисляет то, что мы знаем сегодня; завтра ST или провайдер могут
  // добавить своё поле с текстом промпта, и оно снова уедет в регенерацию.
  // Настройки соединения — это имена моделей, URL, числа и флаги; длинных
  // строк среди них не бывает. Поэтому всё, что длиннее порога и не входит
  // в белый список, из клона вычищаем.
  const HUD_ALLOWED_LONG_FIELDS = new Set(['messages', 'reverse_proxy', 'proxy_password', 'custom_url']);
  const HUD_LONG_FIELD_LIMIT = 400;
  Object.keys(hudRequestBody).forEach(key => {
      if (HUD_ALLOWED_LONG_FIELDS.has(key)) return;
      const value = hudRequestBody[key];
      if (typeof value === 'string' && value.length > HUD_LONG_FIELD_LIMIT) delete hudRequestBody[key];
  });

  // Размер запроса — единственный честный ответ на вопрос «а не уехал ли
  // туда пресет?». Считаем то, что реально уходит на провайдер.
  const hudPromptChars = freshMessages.reduce(
      (sum, m) => sum + (typeof m.content === 'string' ? m.content.length : 0), 0);
  const hudPayloadStats = {
      сообщений: freshMessages.length,
      символов: hudPromptChars,
      'полей в теле': Object.keys(hudRequestBody).join(', '),
  };
  console.info('[TavernOS HUD] Регенерация: что уходит на провайдер', hudPayloadStats);

  Object.assign(отчёт, { model: черезПрофиль ? selectedProfile?.model : черезТаверну ? null : requestModel,
    count: freshMessages.length, chars: hudPromptChars, limit: hudMaxTokens, attempts: 0 });
  const получено = data => {
    const meta = diagnosis(data);
    Object.assign(отчёт, meta, { received: true, finish: meta.finish || отчёт.finish, thoughts: meta.thoughts || отчёт.thoughts });
    return data;
  };
  const извлечь = typeof stContext?.extractMessageFromData === 'function' ? stContext.extractMessageFromData : null;
  // Профиль и прямой запрос — одной функцией от лимита: её можно повторить.
  let запросить = null;
  if (черезПрофиль) {
      // ConnectionManagerRequestService accepts a ChatMessage[] as its prompt.
      // Preset off: the profile supplies only the connection details, and our
      // HUD messages remain the actual prompt. Instruct on: for a Text
      // Completion profile (a local model) ST formats the messages with the
      // profile's instruct template; without it they were glued into plain
      // text with no roles. Chat Completion ignores the flag.
      let метаданные;
      const черезСлужбу = (лимит, потоком) => {
        метаданные = null;
        отчёт.finish = '';
        profileRequests.set(отмена.signal, res => {
          отчёт.http = res.status;
          // Connection Manager возвращает только текст и мысли. Читаем копию
          // параллельно, оставляя только признаки остановки и счётчики.
          метаданные = прочитатьПоток(res).then(d => {
            const meta = diagnosis(d);
            return { ...meta, usage: usageOf(d), unsupported: finishOf(d) === 'api' && ПРО_ПОТОК.test(String(d?.error?.message || d?.error)) };
          }).catch(e => ({ finish: failureCode(e) }));
        });
        отчёт.attempts++;
        return служба.sendRequest(
          профиль,
          freshMessages,
          лимит,
          { stream: потоком, includePreset: false, includeInstruct: true, extractData: false, signal: отмена.signal },
          меньше ? { reasoning_effort: меньшеРассуждений(hudSource) ?? 'low' } : {}
        );
      };
      async function служебные() {
        if (!метаданные) return null;
        // Не задерживаем готовый ответ, если провайдер держит поток открытым.
        const meta = await Promise.race([метаданные, new Promise(resolve => setTimeout(resolve, 500, null))]);
        if (meta) Object.assign(отчёт, meta);
        return meta;
      }
      запросить = async (лимит) => {
          try {
              // Повтор без потока допустим только при явной ошибке поддержки stream.
              try {
                  const поток = await черезСлужбу(лимит, true);
                  const data = typeof поток === 'function' ? await собратьПоток(поток(), { живой, ход }) : поток;
                  const meta = await служебные();
                  if (meta && data && typeof data === 'object') {
                    data.hudUsage = { ...usageOf(data), ...meta.usage };
                    if (meta.model) data.model = meta.model;
                    if (data.choices?.[0] && meta.finish && meta.finish !== 'api') {
                      data.choices[0].finish_reason = ({ limit: 'length', context: 'context_length_exceeded' })[meta.finish] || meta.finish;
                    }
                  }
                  if (!data?.error || finishOf(data) !== 'api' || !ПРО_ПОТОК.test(String(data.error.message || data.error))) return data;
              } catch (e) {
                  const meta = await служебные();
                  if (отменено() || e?.name === 'AbortError' || failureCode(текстОшибки(e)) || ['blocked', 'context', 'connection', 'timeout'].includes(meta?.finish)
                      || (!meta?.unsupported && !ПРО_ПОТОК.test(текстОшибки(e)))) throw e;
                  console.warn('[TavernOS HUD] профиль: поток не вышел, без него', e);
              }
              живой();
              const обычный = await черезСлужбу(лимит, false);
              await служебные();
              return обычный;
          } catch (e) {
              if (отменено() || (e && e.name === 'AbortError')) throw e;
              await служебные();
              throw new Error('профиль подключения — ' + текстОшибки(e));
          } finally { profileRequests.delete(отмена.signal); }
      };
  } else if (черезТаверну) {
      // Сигнал обрывает сам запрос (utils.js, перехват в index.js).
      const ответ = генерацияТаверны(stContext, { prompt: freshMessages, responseLength: hudMaxTokens, signal: отмена.signal });
      отчёт.attempts++;
      aiText = текстОтвета(получено(await new Promise((готово, сбой) => {
          ответ.then(готово, сбой);
          отмена.signal.addEventListener('abort', () => сбой(new DOMException('Отменено', 'AbortError')), { once: true });
      })));
  } else {
      // Перехват узнаёт этот запрос по <hud_instructions> в теле и
      // пропускает — глобальный флаг здесь больше не нужен.
      запросить = async (лимит) => {
          поставить(лимит);
          const отправить = () => fetch(requestUrl, { method: 'POST', headers: requestHeaders, cache: 'no-cache', body: JSON.stringify(hudRequestBody), signal: отмена.signal });
          for (;;) {
              отчёт.attempts++;
              const res = await отправить();
              отчёт.http = res.status;
              живой();
              if (!res.ok) {
                  const apiError = await основа.readHudApiError(res);
                  // Модель потоком не отвечает — тем же запросом одним куском.
                  отчёт.finish = failureCode(apiError);
                  if (hudRequestBody.stream && !отчёт.finish && [400, 422, 501].includes(res.status) && ПРО_ПОТОК.test(String(apiError.message || ''))) { hudRequestBody.stream = false; continue; }
                  throw new Error(`API Error ${apiError.status}: ${пояснитьОшибку(apiError, hudSource)}`);
              }
              if (!hudRequestBody.stream) return res.json();
              const data = await прочитатьПоток(res, { живой, ход });
              const сказано = data && data.error ? String(data.error.message || data.error) : '';
              if (сказано && finishOf(data) === 'api' && ПРО_ПОТОК.test(сказано)) { hudRequestBody.stream = false; живой(); continue; }
              return data;
          }
      };
  }
  if (запросить) {
      let data = получено(await запросить(hudMaxTokens));
      // Ответ оборвался раньше конца HUD (чаще всего рассуждающая модель —
      // DeepSeek, GLM — потратила лимит на рассуждения): один повтор с
      // вдвое большим лимитом. Только по галке «Повтор с удвоенным лимитом»:
      // второй запрос — снова деньги.
      if (settings.hudRetryDouble === true && повторЕсли(data, извлечь) && !отчёт.light && обрывПоЛимиту(data) && !отменено()) {
          const больше = лимитПовтора(hudMaxTokens);
          основа.showHudToast('info', 'HUD', 'Ответ оборвался по лимиту токенов — повторяю с удвоенным лимитом.');
          живой();
          Object.assign(отчёт, { limit: больше, finish: '', received: false, input: undefined, output: undefined, total: undefined, reasoning: undefined, thoughts: false, http: undefined, text: 0 });
          ход({ текст: 0, мысли: 0, сам: '' }); // Начало прошлой попытки к новой не относится.
          data = получено(await запросить(больше));
      }
      оборвался = обрывПоЛимиту(data);
      aiText = текстОтвета(data, извлечь);
  }
  return { текст: aiText, оборвался, символов: hudPromptChars };
}
export async function handleHudRegenButton(regenBtn, { light = false, авто = false } = {}) {
  if (!regenBtn) return;
  // Выбранного профиля больше нет — сначала вопрос игроку, потом запрос (profile-guard.js).
  if (!regenBtn.classList.contains('hud-spinning') && профильПропал('regenProfileId')) {
    if (!await можноСпросить('regenProfileId', { авто }) || !regenBtn.isConnected) return;
  }
  if (regenBtn.classList.contains('hud-spinning')) {
    // Повторное нажатие отменяет. Одно касание мышью приходит дважды
    // (pointerup и click) — первые 0,8 с второе событие не считаем отменой.
    const начато = Number(regenBtn.dataset.hudStartedAt || 0);
    if (Date.now() - начато > 800) {
      const mes = regenBtn.closest('.mes, .hud-side-mes');
      if (mes) основа.отменитьГенерациюHUD(mes.getAttribute('mesid'));
    }
    return;
  }
  // Для этого сообщения генерация уже идёт (другой кнопкой: HUD целиком или
  // телефон): вторая затёрла бы её отмену и вставила свой ответ поверх.
  {
    const mes = regenBtn.closest('.mes, .hud-side-mes');
    if (mes && основа.генерацииHUD.has(основа.ключГенерацииHUD(mes.getAttribute('mesid')))) {
      основа.showHudToast('info', 'HUD', 'Для этого сообщения уже идёт генерация — дождись её или отмени.');
      return;
    }
  }

      const isCreateBtn = regenBtn.classList.contains('hud-create-btn');
      // Кнопка в строке состояния телефона: перегенерировать только телефон
      // (phone-regen.js). Значок крутится сам, звёзд в нём нет — он крошечный.
      const телефон = regenBtn.classList.contains('hud-phone-regen');
      const originalBtnContent = regenBtn.innerHTML;
      
      if (!телефон) regenBtn.innerHTML = isCreateBtn 
          ? `<div style="display:flex; align-items:center; gap:6px;"><div class="hud-stars"><svg class="hud-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg><svg class="hud-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg><svg class="hud-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg></div> Создаю...</div>`
          : `<div class="hud-stars"><svg class="hud-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg><svg class="hud-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg><svg class="hud-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg></div>`;
      regenBtn.classList.add('hud-spinning');
      regenBtn.dataset.hudStartedAt = String(Date.now());
      regenBtn.title = телефон ? 'Телефон генерируется — нажми ещё раз, чтобы отменить' : 'HUD генерируется — нажми ещё раз, чтобы отменить';

      let mesEl = regenBtn.closest('.mes, .hud-side-mes');
      const отмена = new AbortController();
      // Вид кнопки — для той, что встанет на её место, если карточку перерисуют (bindHudRegenButton).
      отмена.вид = { телефон, создание: isCreateBtn, html: regenBtn.innerHTML, title: regenBtn.title, начато: regenBtn.dataset.hudStartedAt };
      const ключГенерации = основа.ключГенерацииHUD(mesEl && mesEl.getAttribute('mesid'));
      основа.генерацииHUD.set(ключГенерации, отмена);
      const отменено = () => отмена.signal.aborted;
      // Предел ожидания (Настройки → Если HUD не появляется → Перегенерация HUD):
      // сколько модель может молчать. Каждый кусок потока и каждый новый запрос
      // отсчёт начинают заново; без потока (generateRaw) молчание — весь ответ.
      // 0 — ждать сколько угодно.
      const пределМин = Math.max(0, Number(settings.hudRegenTimeout ?? 6) || 0);
      let вышлоВремя = false;
      let таймерОжидания = 0;
      const живой = () => {
        if (таймерОжидания) clearTimeout(таймерОжидания);
        таймерОжидания = пределМин && !отменено() ? setTimeout(() => { вышлоВремя = true; отмена.abort(); }, пределМин * 60000) : 0;
      };
      живой();
      let loadingToast = основа.showHudToast('loading', 'Загрузка', телефон ? 'Телефон генерируется. Подождите.' : 'HUD генерируется. Подождите.');
      const убратьИндикатор = настройка('genIndicator') === 'on' ? основа.показатьИндикаторHUD(mesEl) : null;
      if (loadingToast) {
        const место = loadingToast.querySelector('.hud-toast-content') || loadingToast;
        место.insertAdjacentHTML('beforeend', '<button type="button" class="hud-toast-cancel">Отменить</button>');
        место.querySelector('.hud-toast-cancel').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); отмена.abort(); });
      }
      // Ход генерации в уведомлении: думает модель или уже пишет и сколько идёт.
      const началось = Date.now();
      const отчёт = { light };
      let ошибкаHUD = null;
      let этап = 'Жду ответа модели', написано = 0, черновик = '';
      const ход = ({ текст, мысли, сам = '' }) => { написано = текст; черновик = сам; этап = текст ? 'Модель пишет HUD' : мысли ? 'Модель думает' : этап; };
      const показатьХод = () => {
        const где = loadingToast && loadingToast.querySelector('.hud-toast-msg');
        if (!где) return;
        if (!где.querySelector('.hud-toast-stage')) где.innerHTML = '<span class="hud-toast-stage"></span> <span class="hud-toast-time"></span>';
        const с = Math.round((Date.now() - началось) / 1000);
        const метка = где.querySelector('.hud-toast-stage');
        if (метка.dataset.stage !== этап) { метка.dataset.stage = этап; метка.textContent = этап; }
        где.querySelector('.hud-toast-time').textContent = `${Math.floor(с / 60)}:${String(с % 60).padStart(2, '0')}${написано ? ' · ' + (написано / 1000).toFixed(1) + 'k' : ''}`;
      };
      const таймерХода = setInterval(показатьХод, 1000);

      try {
          const mesId = mesEl.getAttribute('mesid');
          
          let stContext = null;
          if (typeof window.SillyTavern !== 'undefined' && typeof window.SillyTavern.getContext === 'function') {
              stContext = window.SillyTavern.getContext();
          } else if (typeof getContext === 'function') {
              stContext = getContext();
          } else if (typeof window.getContext === 'function') {
              stContext = window.getContext();
          }

          let chatData = null;
          if (stContext && Array.isArray(stContext.chat)) {
              chatData = stContext.chat;
          } else if (typeof chat !== 'undefined' && Array.isArray(chat)) {
              chatData = chat;
          } else if (typeof window.chat !== 'undefined' && Array.isArray(window.chat)) {
              chatData = window.chat;
          }

          let targetMessage = null;
          let mesIdNum = parseInt(mesId, 10);
          
          if (chatData) {
              let foundIndex = chatData.findIndex(m => String(m._id) === String(mesId) || String(m.mesId) === String(mesId));
              if (foundIndex !== -1) {
                  mesIdNum = foundIndex;
                  targetMessage = chatData[foundIndex];
              } else if (!isNaN(mesIdNum) && mesIdNum >= 0 && mesIdNum < chatData.length) {
                  targetMessage = chatData[mesIdNum];
              }
          }

          if (!targetMessage) throw new Error('Не найдено сообщение в chat[].');
          // Пока ждём ответ, игрок может пролистать свайп, сменить чат или
          // удалить сообщение: тогда HUD вставлять некуда — не затираем чужое.
          const ключЧата = () => { try { return String(stContext?.getCurrentChatId?.() ?? ''); } catch (_) { return ''; } };
          const чатВНачале = ключЧата();
          const свайпВНачале = targetMessage.swipe_id;
          // Удалили сообщение выше — у нашего другой номер, но HUD ему по-прежнему нужен.
          const valid = () => {
            const j = chatData.indexOf(targetMessage);
            if (j < 0 || ключЧата() !== чатВНачале || targetMessage.swipe_id !== свайпВНачале) return false;
            mesIdNum = j;
            return true;
          };
          {
            const before = основа.текстСообщенияЧата(targetMessage);
            // aiText пуст, если ответ не дошёл до конца: тогда — то, что успело прийти.
            ошибкаHUD = () => showProblem({
              chat: chatData, mes: mesEl, report: отчёт, ответ: aiText || черновик, чат: чатВНачале,
              valid: () => valid() && основа.текстСообщенияЧата(targetMessage) === before,
              retry: телефон || light || отчёт.code === 'blocked' ? null : () => {
                if (!valid() || !mesEl?.isConnected || mesEl.getAttribute('mesid') !== String(mesIdNum)) return;
                const btn = mesEl.querySelector('.hud-regen-btn:not(.hud-phone-regen), .hud-create-btn');
                if (btn && !btn.classList.contains('hud-spinning')) void handleHudRegenButton(btn, { light: true });
              },
            });
          }

          let freshMessages = [];
          // Only real chat-history messages are eligible for HUD summarization.
          // Injected HUD instructions contain a literal [HUD] schema example, which
          // must NEVER be mistaken for an actual historical HUD block.
          const hudSummaryEligibleMessages = new Set();

          // Сколько сообщений истории уходит в регенерацию. Раньше при 0 или
          // нечитаемом значении startIndex обнулялся и в запрос улетал ВЕСЬ чат.
          const parsedKeep = parseInt(settings.regenContextMessages, 10);
          const keepN = Number.isFinite(parsedKeep) && parsedKeep > 0
              ? parsedKeep
              : (defaultSettings.regenContextMessages || 6);
          const startIndex = Math.max(0, mesIdNum - (light ? Math.min(2, keepN) : keepN) + 1);

          // Роли — как у самой Таверны: user / assistant. Для Gemini и Claude
          // сервер ST переводит их сам (src/prompt-converters.js), и только для
          // своих источников. Раньше HUD ставил «model» по имени модели — и
          // Gemini через Custom или OpenRouter получал роль, которой в формате
          // OpenAI нет.
          const regenRoleForBackend = (role) => (role === 'assistant' ? 'assistant' : role === 'system' ? 'system' : 'user');
          // НЕ подмешиваем системное сообщение из захваченного запроса ST.
          // Раньше сюда уезжал весь пресет SillyTavern вместе с его World Info,
          // и он заглушал наш HUD-контракт и лорбук, выбранный в настройках.
          // Регенерации нужен только strictBasePrompt + hudExternalContext ниже.
          // IMPORTANT: HUD Regen must receive the FULL HUD contract, not only a short
          // command. The previous version sent only strictBasePrompt, which left the
          // model without the complete schema/field definitions and caused it to return
          // an all-empty HUD. Reuse the exact same dynamic HUD prompt as normal chat
          // generation, then add the Regen-specific instruction.
          // Снимок — последний HUD до перегенерируемого сообщения; решение о
          // близости — по нему и по самому сообщению, для которого пишем HUD.
          let объектСнимкаРеген = null;
          // Число развёрнутых читаем так же, как перехват запроса: нечитаемое
          // значение — это значение по умолчанию, а не 0. Раньше здесь пустое поле
          // выключало снимок, а в обычном ответе снимок был.
          const развёрнутыхРеген = (() => { const n = parseInt(settings.hudsToKeep, 10); return isNaN(n) || n < 0 ? (defaultSettings.hudsToKeep ?? 1) : n; })();
          const соСнимком = settings.hudSnapshot !== false && развёрнутыхРеген > 0;
          // Прошлые HUD могли выгрузить в файл — читаем их до сборки запроса.
          await дождатьсяБлоков(chatData);
          if (соСнимком || (!телефон && (settings.trustLocks !== false || естьЗамкиФракций()))) {
              // Все прошлые ходы спрятаны (/hide) — снимок из последнего спрятанного.
              const последний = последнийСHUD(chatData, основа.блокСообщения, { до: mesIdNum });
              if (последний) объектСнимкаРеген = собратьСнимок(последний.блок);
          }
          const nsfwРеген = решитьNSFW(объектСнимкаРеген, последниеТекстыЧата(chatData, mesIdNum + 1));
          const { buildDynamicPrompt, промптТелефона } = await основа.загрузитьПромпт();
          // Телефон: в HUD этого сообщения должен быть блок — в него и встанет новый телефон.
          if (телефон && !extractHudBlock(основа.текстСообщенияЧата(targetMessage))) {
            throw new Error(естьЗаглушкаHUD(основа.текстСообщенияЧата(targetMessage)) ? 'HUD этого сообщения выгружен — сначала верни его в чат' : 'в сообщении нет HUD — сначала создай HUD целиком');
          }
          const инструкцияРеген = buildDynamicPrompt({ nsfw: nsfwРеген, режим: 'regen', бой: решитьБой(объектСнимкаРеген, последниеТекстыЧата(chatData, mesIdNum + 1)) });
          const инструкция = телефон ? промптТелефона(инструкцияРеген) : инструкцияРеген;
          if (!инструкция) throw new Error('телефон выключен в настройках — перегенерировать нечего');
          // 📌 Закреплённое игроком (pinned-fields.js): модели — «nc», HUD подставит сам.
          const ctxЗакреп = globalThis.SillyTavern?.getContext?.();
          const закреп = телефон ? '' : заметкаЗакреплённого(ctxЗакреп?.chatMetadata, ctxЗакреп?.name1 || '');
          const факты = телефон ? [] : [...заметкиСтупеней(объектСнимкаРеген), ...заметкиЗамковФракций(объектСнимкаРеген), ...заметкиКубика(chatData, mesIdNum), ...(закреп ? [закреп] : [])];
          // Знакомые из лорбуков без контакта (phone-known.js) — и в перегенерации, и в «только телефоне».
          { let знакомые = ''; try { знакомые = typeof основа.заметкаКонтактов === 'function' ? основа.заметкаКонтактов(chatData, 'regenerate', mesIdNum) : ''; } catch (_) { знакомые = ''; } if (знакомые) факты.push(знакомые); }
          // Что игрок попросил передать модели именно этому ответу (звёздочки, ⚖,
          // недопонимания, телефон в руке): при отдельном HUD их получил рассказчик,
          // а поля пишет эта модель — без них поправка до HUD не доходила.
          if (!телефон && typeof основа.просьбыОтветаДляHUD === 'function') {
            try { const просьбы = основа.просьбыОтветаДляHUD(chatData, mesIdNum, объектСнимкаРеген); if (просьбы) факты.push(просьбы); } catch (e) { console.warn('[TavernOS HUD] просьбы игрока для HUD', e); }
          }
          // «Дописывать пропущенное» (hud-check.js): чего не было в HUD этого
          // ответа (досоздание после проверки полноты, 🔄) и в HUD прошлого хода
          // (HUD отдельным запросом) — модель старого блока не увидит, он вырезан.
          if (!телефон && settings.hudFillGaps !== false) {
            try {
              let прошлыйТекст = '', прошлоеСообщение = null;
              const последний = последнийСHUD(chatData, основа.блокСообщения, { до: mesIdNum });
              if (последний) { прошлыйТекст = последний.блок; прошлоеСообщение = chatData[последний.j]; }
              факты.push(...строкиПропусков({
                прошлый: прошлыйТекст,
                отвергнутый: основа.текстСообщенияЧата(targetMessage),
                фильтр: (нет, чей) => безУбранного(нет, чей === 'прошлый' ? прошлоеСообщение : targetMessage),
              }));
            } catch (e) { console.warn('[TavernOS HUD] пропуски для перегенерации', e); }
          }
          // Как в обычном ответе (index.js): последние воспоминания, кто вне сцены —
          // коротко, вернувшимся — их карточка из истории. Тексты — вместе с этим
          // ответом: кто в нём назван, тот в сцене. «Только телефон» — без сокращений:
          // персонажей он не пишет.
          let короткие = [];
          if (соСнимком && объектСнимкаРеген) {
            const до = chatData.slice(0, mesIdNum);
            try {
              дополнитьВоспоминанияСнимка(объектСнимкаРеген, до);
              короткие = короткиеВСнимке(объектСнимкаРеген);
              if (!телефон) дополнитьКарточкиСнимка(объектСнимкаРеген, до);
            } catch (e) { console.warn('[TavernOS HUD] снимок для перегенерации', e); }
          }
          const снимокРеген = соСнимком && объектСнимкаРеген ? строкаСнимка(объектСнимкаРеген, nsfwРеген, { толькоПометки: телефон, тексты: последниеТекстыЧата(chatData, mesIdNum + 1), главный: ctxЗакреп?.name2 || '', короткие, пометить: (к) => пометитьПамятьСнимка(к, chatData.slice(0, mesIdNum)) }) : '';
          let strictBasePrompt = [основа.раскрытьИнструкцию(инструкция, снимокРеген), ...факты].join('\n');
          // Кэш провайдера (prompt-cache.js): задача, правила и схема — в начало
          // запроса, одни и те же от хода к ходу; здесь остаётся то, что меняется.
          let головаКэша = '';
          if (settings.hudPromptCache === true && !телефон && String(stContext?.mainApi || 'openai') === 'openai') {
            try {
              const разрез = разрезатьИнструкцию(strictBasePrompt, основа.раскрытьИнструкцию(buildDynamicPrompt({ ...основаПоНастройкам(), режим: 'regen', основаКэша: true }), ''), 'regen');
              if (разрез) { головаКэша = разрез.голова; strictBasePrompt = разрез.хвост; }
            } catch (e) { console.warn('[TavernOS HUD] кэш для отдельного запроса', e); }
          }

          for (let i = startIndex; i <= mesIdNum; i++) {
          let msg = chatData[i];
          if (!msg || (msg.is_system && i !== mesIdNum)) continue;
          let role = regenRoleForBackend(msg.is_user ? 'user' : 'assistant');
          let content = msg.swipes && msg.swipes[msg.swipe_id] !== undefined ? msg.swipes[msg.swipe_id] : msg.mes;
          
          if (light && i !== mesIdNum) content = заменитьHudБлоки(content, '').trim();
          if (i === mesIdNum) {
              // У текущего сообщения вырезаем старый HUD полностью, так как будем генерировать новый
              content = вырезатьHUD(content).текст.trim();
              if (content.length > 0) {
                  const message = { role: regenRoleForBackend('assistant'), content: content };
                  freshMessages.push(message);
                  hudSummaryEligibleMessages.add(message);
              }
              // strictPrompt ещё не существует на этой стадии: Lorebook-контекст
              // рассчитывается после сборки истории. Ставим базовый маркер, а ниже
              // он будет заменён на полный strictPrompt + HUD lore context.
              freshMessages.push({ role: regenRoleForBackend('user'), content: strictBasePrompt });
          } else {
              // В старых сообщениях оставляем текст как есть, чтобы скрипт ниже смог найти и сжать HUD
              if (content.trim().length > 0) {
                  const message = { role: role, content: content.trim() };
                  freshMessages.push(message);
                  hudSummaryEligibleMessages.add(message);
              }
          }
      }

      const loreScanText = freshMessages.map(m => typeof m.content === 'string' ? m.content : '').join('\n');
      const hudExternalContext = light ? '' : await основа.buildHudLoreContext(loreScanText);
      const strictPrompt = strictBasePrompt + hudExternalContext;
      let strictPromptMessage = null;
      for (let i = freshMessages.length - 1; i >= 0; i--) {
          const candidate = freshMessages[i];
          if (candidate && candidate.role === regenRoleForBackend('user') && candidate.content === strictBasePrompt) {
              strictPromptMessage = candidate;
              break;
          }
      }
      if (strictPromptMessage) strictPromptMessage.content = strictPrompt;
      else freshMessages.push({ role: regenRoleForBackend('user'), content: strictPrompt });


      // Последние HUD, выгруженные «Разгрузить чат», — полными, как невыгруженные.
      развернутьПоследниеHUD(freshMessages.filter(m => hudSummaryEligibleMessages.has(m)), (() => { const n = parseInt(settings.hudsToKeep, 10); return isNaN(n) || n < 0 ? (defaultSettings.hudsToKeep ?? 1) : n; })(), 'content');
      let allMatchesRegen = [];
      freshMessages.forEach((msg, mIdx) => {
          // Do not scan injected system/HUD instructions. buildDynamicPrompt()
          // intentionally contains a literal [HUD] schema example. Scanning it here
          // makes the regen code try to parse its own instructions as an old HUD,
          // which can fail BEFORE the API request is even sent.
          if (!hudSummaryEligibleMessages.has(msg)) return;
          if (typeof msg.content === 'string') {
              for (const б of hudБлоки(msg.content)) allMatchesRegen.push({ mIdx, index: б.index, length: б.length });
          }
      });

      let hudsToKeep = parseInt(settings.hudsToKeep, 10);
      if (isNaN(hudsToKeep) || hudsToKeep < 0) hudsToKeep = defaultSettings.hudsToKeep ?? 1;
      
      {
          // Со снимком последний блок истории вырезается (он уже в снимке),
          // полными остаются hudsToKeep − 1 перед ним, старше — сводки. Без
          // снимка — полными последние hudsToKeep, как раньше.
          const естьСнимок = !!объектСнимкаРеген && allMatchesRegen.length > 0;
          const конец = естьСнимок ? allMatchesRegen.length - 1 : allMatchesRegen.length;
          const начало = Math.max(0, конец - (естьСнимок ? hudsToKeep - 1 : hudsToKeep));
          const toSummarize = allMatchesRegen.filter((_, i) => i < начало || i >= конец);
          // Сортируем с конца в начало, чтобы не сбить индексы при замене текста
          toSummarize.sort((a, b) => (a.mIdx !== b.mIdx ? b.mIdx - a.mIdx : b.index - a.index));

          // Последний блок истории уходит в снимок — из истории вырезаем целиком.
          const вСнимке = естьСнимок ? allMatchesRegen[allMatchesRegen.length - 1] : null;
          toSummarize.forEach(rm => {
              let content = freshMessages[rm.mIdx].content;
              // «Без сводки» (hudSummaryCut или пустой выбор): старые блоки вырезаются так же, как снимок.
              if (rm === вСнимке || сводкаВыключена(settings)) {
                  const хвостДо = content.slice(0, rm.index).match(/\s*$/)[0];
                  const головаПосле = content.slice(rm.index + rm.length).match(/^\s*/)[0];
                  const до = content.slice(0, rm.index - хвостДо.length);
                  const после = content.slice(rm.index + rm.length + головаПосле.length);
                  const без = до && после ? до + (головаПосле || хвостДо) + после : (до || после);
                  if (без.trim()) { freshMessages[rm.mIdx].content = без; return; }
              }
              let hudBlockText = content.substring(rm.index, rm.index + rm.length);
              const прошлый = allMatchesRegen[allMatchesRegen.indexOf(rm) - 1];
              const прошлыйТекст = прошлый ? freshMessages[прошлый.mIdx].content.substring(прошлый.index, прошлый.index + прошлый.length) : '';
              let сводка;
              if (сводкаВыключена(settings)) { freshMessages[rm.mIdx].content = '…'; return; }
              try { сводка = основа.сводкаHUD(hudBlockText, прошлыйТекст); } catch (_) { return; }
              freshMessages[rm.mIdx].content = content.slice(0, rm.index) + '\n' + сводка + '\n' + content.slice(rm.index + rm.length);
          });
      }

      // После разбора старых HUD: там сообщения ищутся по номеру.
      поставитьГолову(freshMessages, головаКэша);

      let aiText = '';
      let оборвался = false;
      // Лимиты — Настройки → Перегенерация HUD; у телефона свой. 0 — длина
      // ответа из настроек Таверны; ни разу не задан — 8192.
      const лимитЗадан = телефон ? settings.phoneMaxTokens : settings.hudMaxTokens;
      // Ни потолка, ни «не меньше»: сколько поставили, столько и просим.
      const hudMaxTokens = лимитИгрока(лимитЗадан, 8192) || длинаОтветаТаверны(stContext) || 8192;

      const { текст: присланоМоделью, оборвался: обрывОтвета, символов: hudPromptChars } = await запросКМодели({ stContext, сообщения: freshMessages, лимит: hudMaxTokens, отмена, живой, ход, отчёт });
      aiText = присланоМоделью;
      отчёт.text = aiText.trim().length;
      отчёт.started = /\[HUD\]|"sc"\s*:|"cs"\s*:/i.test(aiText);
      оборвался = обрывОтвета;

          if (отменено()) throw new DOMException('Отменено', 'AbortError');
          if (телефон) {
            // Из ответа — только телефон, даже если модель прислала весь HUD или
            // целое сообщение. Остальной HUD сообщения не трогаем.
            if (!valid()) {
              throw new Error('пока телефон генерировался, сообщение сменилось: другой свайп, другой чат или его удалили — HUD не изменён');
            }
            const присланное = вырезатьТелефон(aiText);
            if (!присланное) throw new Error(оборвался ? ОБРЫВ_ДО_HUD : 'в ответе нет телефона — HUD не изменён');
            const текст = основа.текстСообщенияЧата(targetMessage);
            const прежний = extractHudBlock(текст);
            const новый = прежний && сПерепискойИгрока(вставитьТелефон(прежний, присланное), targetMessage);
            if (!новый) throw new Error('HUD сообщения не разобрался — телефон не вставлен');
            ошибкаHUD = null;
            clearProblem(chatData, mesEl);
            основа.запомнитьВерсиюHUD(targetMessage, прежний, 'до перегенерации телефона');
            основа.updateMessageDataForCurrentSwipe(targetMessage, основа.replaceHudBlockInText(текст, новый));
            показатьБлок(mesIdNum, новый);
            if (loadingToast) { loadingToast.classList.add('hide'); setTimeout(() => loadingToast.remove(), 400); }
            основа.showHudToast('success', 'Телефон обновлён', 'Телефон вшит в HUD, остальное не тронуто. Прежний телефон — в меню «⋯» карточки → «↶ Прошлые версии HUD».');
            if (оборвался) основа.showHudToast('info', 'Телефон неполный', 'Ответ оборвался по лимиту токенов — последние разделы телефона могли не войти. Поднимите «Токенов на ответ для телефона» в настройках.');
            сохранитьЧат(stContext).catch(e => основа.showHudToast('error', 'Не сохранено', 'Телефон показан, но не записан: ' + e.message));
            return;
          }
          let newHudText;
          try { newHudText = repairGeneratedHudBlock(aiText); } catch (e) { throw оборвался ? new Error(ОБРЫВ_ДО_HUD) : e; }
          // Без сцены и персонажей это не HUD, а обломок (кусок настроений, мира…):
          // записать его — значит затереть прошлый HUD почти пустым.
          if (!естьОсноваHUD(parseHUDComplex(newHudText))) throw new Error(оборвался ? ОБРЫВ_ДО_HUD : 'в ответе нет сцены и персонажей — HUD не записан');
          // Сохраняем HUD в кодах — тем же форматом, каким его пишет модель.
          // Развёрнутые русские ключи в истории противоречили правилу «только
          // коды» и учили модель обратному. Страховка: если разбор кодовой
          // версии хоть в чём-то расходится с исправленной, оставляем её.
          try {
            // Из исправленного блока, а не из сырого ответа: там JSON уже починен,
            // а метки снимка «<new this turn>» сняты — в сообщение они не идут.
            const внутри = (hudБлоки(String(newHudText))[0] || {}).inner;
            const вКодах = внутри ? HUDвКодах(внутри, { сПоворотом: true }) : null;
            if (вКодах && Object.keys(вКодах).length) {
              const кодами = блокКакБыл(вКодах, newHudText);
              if (JSON.stringify(parseHUDComplex(кодами)) === JSON.stringify(parseHUDComplex(newHudText))) newHudText = кодами;
            }
          } catch (_) { /* остаётся исправленный блок */ }

          if (!valid()) {
              throw Object.assign(new Error('пока HUD генерировался, сообщение сменилось: другой свайп, другой чат или его удалили — HUD не вставлен'), { сменилось: true });
          }
          // Ответ оборвался, и пришёл только кусок HUD: полный прежний им не затираем.
          const былоHUD = String((hudБлоки(основа.текстСообщенияЧата(targetMessage)).at(-1) || {}).inner || '').length;
          if (оборвался && былоHUD && String((hudБлоки(String(newHudText))[0] || {}).inner || '').length < былоHUD * .7) throw Object.assign(new Error(ОБРЫВ_ДО_HUD), { прежний: true });
          ошибкаHUD = null; // Дальше ошибки записи и отрисовки, ответ модели уже разобран.
          newHudText = сПерепискойИгрока(newHudText, targetMessage);
          // Текст — нынешний: правка сообщения за время ожидания не теряется.
          const текущийТекст = основа.текстСообщенияЧата(targetMessage);
          // «nc», мир раз в день, память обновлениями — в полный HUD (hud-expand.js).
          newHudText = основа.развернутьКраткоеВБлоке(newHudText, mesIdNum, { закрепы: true });
          // Лишние блоки и обломки прежней попытки уходят: незакрытый код-блок прятал новый HUD.
          const updatedFullText = вставитьHUD(текущийТекст, newHudText) ?? основа.replaceHudBlockInText(текущийТекст, newHudText);

          // Прошлый HUD не теряется: он уходит в версии этого свайпа, и его
          // можно вернуть кнопкой «↶» на карточке.
          for (const прежний of версииИзКусков(вырезатьHUD(текущийТекст).куски)) основа.запомнитьВерсиюHUD(targetMessage, прежний, 'до перегенерации');
          основа.updateMessageDataForCurrentSwipe(targetMessage, updatedFullText);
          отметитьГенерациюHUD(targetMessage);
          clearProblem(chatData, mesEl);
          // Этим запросом написан HUD — ассистенту, для «почему так» (request-memory.js).
          if (settings.enableAssistant !== false && settings.assistantRequest !== false) { try { запомнитьHUD(targetMessage, { чат: '', цель: mesIdNum, тип: 'hud', тело: { messages: freshMessages }, части: [['facts', факты.join('\n')], ['snapshot', снимокРеген]] }); } catch (e) { console.warn('[TavernOS HUD] память запроса', e); } }

          const saveFn =
              (stContext && (typeof stContext.saveChatConditional === 'function' || typeof stContext.saveChat === 'function')) ? () => сохранитьЧат(stContext) :
              (typeof saveChatConditional === 'function') ? saveChatConditional :
              (typeof window.saveChatConditional === 'function') ? window.saveChatConditional :
              (typeof window.saveChat === 'function') ? window.saveChat : null;

          показатьБлок(mesIdNum, newHudText);

          if (loadingToast) {
              loadingToast.classList.add('hide');
              setTimeout(() => loadingToast.remove(), 400);
          }

          основа.showHudToast('success', 'Успех',
              `HUD готов. В запрос ушло ${freshMessages.length} сообщ., ${Math.round(hudPromptChars / 1000)} тыс. символов — пресет SillyTavern не отправляется.`);
          // Ответ оборвался, но HUD дочинился: последних разделов может не быть.
          if (оборвался) основа.showHudToast('info', 'HUD неполный', 'Ответ оборвался по лимиту токенов — последние разделы HUD могли не войти. Поднимите «Токенов на ответ для HUD» в настройках.');

          if (saveFn) {
              saveFn().catch(saveErr => основа.showHudToast('error', 'Не сохранено', 'HUD показан, но не записан: ' + saveErr.message));
          } else {
              основа.showHudToast('error', 'Не сохранено', 'Функция сохранения чата не найдена.');
          }

      } catch (err) {
          if (loadingToast) {
              loadingToast.classList.add('hide');
              setTimeout(() => loadingToast.remove(), 400);
          }
          if (телефон && ошибкаHUD && отчёт.attempts && !вышлоВремя && !отменено() && err?.name !== 'AbortError') {
            // О самой ошибке скажет тост ниже — у телефона свои советы.
            отчёт.text ??= написано;
            const код = reasonFor(отчёт, err);
            отчёт.code = ['missing', 'partial'].includes(код) ? 'phone' : код;
            ошибкаHUD();
          }
          if (!телефон && ошибкаHUD && !err?.сменилось && отчёт.attempts && (вышлоВремя || (!отменено() && err?.name !== 'AbortError'))) {
            отчёт.text ??= написано;
            отчёт.code = вышлоВремя ? 'timeout' : reasonFor(отчёт, err);
            const разобраться = ошибкаHUD();
            основа.showHudToast('error', 'HUD не собрался', explanation(отчёт.code) + (err?.прежний ? ' ' + т('Прежний HUD остался на месте.') : ''), разобраться ? { кнопка: 'Разобраться', действие: разобраться } : {});
          }
          else if (вышлоВремя) основа.showHudToast('error', 'Нет ответа', `Провайдер не ответил за ${пределМин} мин — HUD не записан. Рассуждающие модели думают долго: увеличь «Ждать ответа» или поставь «Рассуждения: поменьше» (Если HUD не появляется → Пересоздание HUD).`);
          else if (отменено() || (err && err.name === 'AbortError')) основа.showHudToast('success', 'Отменено', телефон ? 'Генерация телефона остановлена, сообщение не изменилось.' : 'Генерация HUD остановлена, сообщение не изменилось.');
          else {
            // Ошибка самого HUD: без записи в консоли её нет и в отчёте «Что-то не так?».
            // Игрок сам ушёл в другой чат или свайп — не поломка: ни записи, ни «Разобраться».
            if (!err?.сменилось) console.error('[TavernOS HUD] HUD не обновлён', err);
            // У телефона свой лимит — и совет поднимать его, а не лимит HUD.
            const текстОшибки = телефон && err.message === ОБРЫВ_ДО_HUD ? 'ответ оборвался по лимиту токенов, телефон не дописан; подними «Токенов на ответ для телефона» в настройках.' : err.message;
            основа.showHudToast('error', 'Ошибка', (телефон ? 'Не удалось обновить телефон: ' : 'Не удалось обновить HUD: ') + текстОшибки, err?.сменилось ? {} : { кнопка: 'Разобраться', действие: () => открытьОтчёт({ mesId: parseInt(mesEl?.getAttribute('mesid'), 10) }) });
          }
      } finally {
          clearInterval(таймерХода);
          if (таймерОжидания) clearTimeout(таймерОжидания);
          if (основа.генерацииHUD.get(ключГенерации) === отмена) основа.генерацииHUD.delete(ключГенерации);
          if (убратьИндикатор) убратьИндикатор();
          regenBtn.removeAttribute('title');
          if (regenBtn.isConnected) {
              regenBtn.innerHTML = originalBtnContent;
              regenBtn.classList.remove('hud-spinning');
          } else {
              const strandedBtn = mesEl && mesEl.querySelector('.hud-regen-btn.hud-spinning');
              if (strandedBtn) strandedBtn.classList.remove('hud-spinning');
          }
          // Кнопки, вставшие на место прежней при перерисовке, — тоже в обычный вид.
          document.querySelectorAll('.hud-regen-btn').forEach(к => {
            const было = к.__доСоздания;
            if (!было || было.ключ !== ключГенерации) return;
            к.innerHTML = было.html; к.title = было.title; к.classList.remove('hud-spinning');
            delete к.__доСоздания;
          });
      }
      return;
}
