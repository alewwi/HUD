/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "regen_js";
export const __webpack_esm_ids__ = ["regen_js"];
export const __webpack_esm_modules__ = {

  "./regen.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {



__webpack_require__.d(__webpack_exports__, {
  handleHudRegenButton: () => (  handleHudRegenButton),
  "ОБРЫВ_ДО_HUD": () => (  ОБРЫВ_ДО_HUD),
  "ОБРЫВ_СВЯЗИ": () => (  ОБРЫВ_СВЯЗИ),
  "ПОЛЯ_ПОДКЛЮЧЕНИЯ": () => (  ПОЛЯ_ПОДКЛЮЧЕНИЯ),
  "естьОсноваHUD": () => (  естьОсноваHUD),
  "живойПрофильHUD": () => (  живойПрофильHUD),
  "запросКМодели": () => (  запросКМодели),
  "кусокПотока": () => (  кусокПотока),
  "лимитПовтора": () => (  лимитПовтора),
  "меньшеРассуждений": () => (  меньшеРассуждений),
  "нуженЛимитБольше": () => (  нуженЛимитБольше),
  "обрывПоЛимиту": () => (  обрывПоЛимиту),
  "отметитьГенерациюHUD": () => (  отметитьГенерациюHUD),
  "подключить": () => (  подключить),
  "показатьБлок": () => (  показатьБлок),
  "поляПодключения": () => (  поляПодключения),
  "пояснитьОшибку": () => (  пояснитьОшибку),
  "прочитатьПоток": () => (  прочитатьПоток),
  "пустойПоток": () => (  пустойПоток),
  "собратьПоток": () => (  собратьПоток),
  "текстОтвета": () => (  текстОтвета),
  "текстОшибки": () => (  текстОшибки)
});

__webpack_require__.r(__webpack_exports__);


var i18n = __webpack_require__("./i18n.js");

var hud_diagnostics = __webpack_require__("./hud-diagnostics.js");

var report_window = __webpack_require__("./report-window.js");

var settings = __webpack_require__("./settings.js");

var profile_guard = __webpack_require__("./profile-guard.js");

var hud_block = __webpack_require__("./hud-block.js");

var offload = __webpack_require__("./offload.js");

var hud_snapshot = __webpack_require__("./hud-snapshot.js");

var pinned_fields = __webpack_require__("./pinned-fields.js");

var notice_dice = __webpack_require__("./render/notice-dice.js");

var trust_stages = __webpack_require__("./render/trust-stages.js");

var faction_locks = __webpack_require__("./render/faction-locks.js");

var hud_parser = __webpack_require__("./hud-parser.js");

var utils = __webpack_require__("./utils.js");
;














const РАЗДЕЛЫ_ТЕЛЕФОНА = { cm: ['cm', 'chatsMap', 'chats', 'Переписки'], phn: ['phn', 'phone', 'Телефон'], phx: ['phx', 'phone2'] };

const безОграды = (t) => String(t || '').replace(/^\s*`{3,}\s*json\s*/i, '').replace(/^\s*`{3,}\s*/, '').replace(/\s*`{3,}\s*$/, '').trim();


function объект(t) {
  const s = безОграды(t);
  const ц = (0,utils .HN)(s);
  for (const вариант of [s, ц, ц.replace(/,\s*([}\]])/g, '$1')]) {
    try { const о = JSON.parse(вариант); if (о && typeof о === 'object' && !Array.isArray(о)) return о; } catch (_) {   }
  }
  return null;
}






function местоКлюча(текст, имя, { верхний = false } = {}) {
  const s = String(текст || '');
  const re = new RegExp(`"${имя.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s*:\\s*[{[]`, 'g');

  const глубина = (до) => { let г = 0, вСтроке = false; for (let i = 0; i < до; i++) { const c = s[i]; if (вСтроке) { if (c === '\\') i++; else if (c === '"') вСтроке = false; continue; } if (c === '"') вСтроке = true; else if (c === '{' || c === '[') г++; else if (c === '}' || c === ']') г--; } return вСтроке ? -1 : г; };
  let м;
  while ((м = re.exec(s))) {

    const перед = s.slice(0, м.index).replace(/\s+$/, '').slice(-1);
    if (перед && !'{,'.includes(перед)) continue;
    if (верхний && глубина(м.index) !== 1) continue;
    const начало = м.index + м[0].length - 1;
    let г = 0, вСтроке = false;
    for (let i = начало; i < s.length; i++) {
      const c = s[i];
      if (вСтроке) { if (c === '\\') i++; else if (c === '"') вСтроке = false; continue; }
      if (c === '"') вСтроке = true;
      else if (c === '{' || c === '[') г++;
      else if ((c === '}' || c === ']') && !--г) return { от: м.index, до: i + 1, значение: s.slice(начало, i + 1) };
    }
    return null;
  }
  return null;
}

function изОбъекта(о) {
  const итог = {};
  if (!о) return итог;
  for (const [код, имена] of Object.entries(РАЗДЕЛЫ_ТЕЛЕФОНА)) {
    const ключ = имена.find(и => о[и] && typeof о[и] === 'object' && !Array.isArray(о[и]));
    if (ключ) итог[код] = о[ключ];
  }
  return итог;
}


function вырезатьТелефон(текст) {
  const s = String(текст || '');
  const кандидаты = [...(0,hud_block .mD)(s).map(б => б.inner), s];
  for (const к of кандидаты) {
    const итог = изОбъекта(объект(к));
    if (!итог.cm && !итог.phn) {

      for (const [код, имена] of Object.entries(РАЗДЕЛЫ_ТЕЛЕФОНА)) {
        for (const и of имена) {
          const м = местоКлюча(к, и);
          const о = м && объект(м.значение);
          if (о) { итог[код] = о; break; }
        }
      }
    }
    if (итог.cm || итог.phn) return итог;
  }
  return null;
}






function вставитьТелефон(блок, телефон) {
  const б = (0,hud_block .mD)(String(блок || ''))[0];
  if (!б || !телефон) return null;
  let inner = б.inner;

  const одной = !/\n/.test(inner.slice(inner.indexOf('{'), inner.lastIndexOf('}') + 1));
  for (const [код, имена] of Object.entries(РАЗДЕЛЫ_ТЕЛЕФОНА)) {
    if (!телефон[код]) continue;
    const новое = одной ? JSON.stringify(телефон[код]) : JSON.stringify(телефон[код], null, 2).replace(/\n/g, '\n  ');


    const м = имена.map(и => местоКлюча(inner, и, { верхний: true })).find(Boolean);
    if (м) { inner = inner.slice(0, м.от) + `"${код}": ` + новое + inner.slice(м.до); continue; }

    const конец = inner.lastIndexOf('}');
    if (конец < 0) return null;
    const до = inner.slice(0, конец).replace(/\s+$/, '');
    inner = до + (до.endsWith('{') ? '' : ',') + (одной ? `"${код}":` + новое : `\n  "${код}": ` + новое + '\n') + inner.slice(конец);
  }
  return б.full.replace(б.inner, () => inner);
}




var chat_stats = __webpack_require__("./chat-stats.js");

var memory_age = __webpack_require__("./memory-age.js");

var summary_fields = __webpack_require__("./summary-fields.js");

var user_chat = __webpack_require__("./user-chat.js");

var hud_check = __webpack_require__("./hud-check.js");

var carryover = __webpack_require__("./render/carryover.js");

var cleared_fields = __webpack_require__("./cleared-fields.js");

var last_hud = __webpack_require__("./last-hud.js");

var request_memory = __webpack_require__("./request-memory.js");

var prompt_cache = __webpack_require__("./prompt-cache.js");

var chat_save = __webpack_require__("./chat-save.js");
;







































function сПерепискойИгрока(блок, message) {
  const записи = (0,user_chat .ZE)(message);
  if (!блок || !записи.length) return блок;
  try {
    const hud = (0,hud_snapshot .Bt)(блок, { сПоворотом: true });
    if (!hud || !(0,user_chat .c0)(hud, записи, (0,utils ._D)())) return блок;
    const новый = (0,hud_block .Ap)(hud, блок);
    return (0,hud_snapshot .Bt)(новый, { сПоворотом: true }) ? новый : блок;
  } catch (e) {
    console.warn('[TavernOS HUD] переписка игрока не вернулась в HUD', e);
    return блок;
  }
}



let основа = null;

function показатьБлок(id, блок) {
  const mes = document.querySelector(`#chat .mes[mesid="${id}"]`);
  const текст = mes?.querySelector('.mes_text');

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

function подключить(связь) { основа = связь; }



function отметитьГенерациюHUD(message, когда = Date.now()) {
  if (!message) return;
  if (!message.extra || typeof message.extra !== 'object') message.extra = {};
  const было = Array.isArray(message.extra.hud_gens) ? message.extra.hud_gens.filter(Number.isFinite) : [];
  message.extra.hud_gens = [...было, когда].slice(-chat_stats .cr);
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (свайп && typeof свайп === 'object') {
    if (!свайп.extra || typeof свайп.extra !== 'object') свайп.extra = {};
    свайп.extra.hud_gens = message.extra.hud_gens;
  }
}








const ПОЛЯ_ПОДКЛЮЧЕНИЯ = ['custom_url', 'custom_include_body', 'custom_exclude_body', 'custom_include_headers',
  'reverse_proxy', 'proxy_password', 'azure_base_url', 'azure_deployment_name', 'azure_api_version',
  'vertexai_auth_mode', 'vertexai_region', 'vertexai_express_project_id', 'zai_endpoint',
  'siliconflow_endpoint', 'minimax_endpoint', 'nanogpt_provider', 'nanogpt_payg_override',
  'use_fallback', 'provider', 'quantizations', 'allow_fallbacks', 'middleout', 'workers_ai_account_id'];


const ПУСТЫЕ_ОШИБКИ = /^(?:bad request|unauthorized|forbidden|http \d{3}|internal server error|)$/i;
function пояснитьОшибку(ошибка, источник = '') {
  const статус = Number(ошибка && ошибка.status) || 0;
  const текст = String((ошибка && ошибка.message) || '').trim();
  if (!ПУСТЫЕ_ОШИБКИ.test(текст)) return текст;
  const где = источник ? `«${источник}»` : 'этого источника';
  if (статус === 400) return `сервер Таверны отклонил запрос без пояснения — чаще всего не задан ключ API для ${где} или не выбрана модель; подробности в консоли сервера Таверны`;
  if (статус === 401 || статус === 403) return `провайдер не принял ключ API для ${где} — проверь ключ и доступ к модели`;
  return текст || `HTTP ${статус}`;
}

const С_ПРОКСИ = ['claude', 'openai', 'mistralai', 'makersuite', 'vertexai', 'deepseek', 'xai', 'zai', 'moonshot'];

function поляПодключения(s) {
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


  if (источник === 'nanogpt') {
    out.nanogpt_provider = s.nanogpt_provider;
    out.nanogpt_payg_override = s.nanogpt_payg_override;
  }

  if (источник === 'workers_ai') out.workers_ai_account_id = s.workers_ai_account_id;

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






function текстОтвета(data, извлечь = null) {
  if (typeof data === 'string') { if (!data.trim()) throw new Error((0,hud_diagnostics .Qb)('empty')); return data; }
  const stop = (0,hud_diagnostics .hR)(data);
  if (stop === 'blocked' || stop === 'context') throw new Error((0,hud_diagnostics .Qb)(stop));
  const обрыв = обрывПоЛимиту(data);
  if (data && typeof data === 'object' && data.error) {
    const e = data.error;
    const текст = (typeof e === 'string' && e) || (e && typeof e.message === 'string' && e.message) || (typeof data.message === 'string' && data.message) || 'без описания';
    throw new Error(`API Error: ${текст.trim()}; подробности в консоли сервера SillyTavern`);
  }
  let t = '';

  try { if (typeof извлечь === 'function') t = извлечь(data, 'openai'); } catch (_) { t = ''; }
  if (typeof t !== 'string' || !t.trim()) {
    const ch = data && Array.isArray(data.choices) ? data.choices[0] : null;
    if (ch) t = ch.message ? ch.message.content : ch.text;

    else if (data && Array.isArray(data.content)) t = data.content.filter(c => c && c.type !== 'thinking' && c.type !== 'redacted_thinking' && typeof c.text === 'string').map(c => c.text).join('');
    else if (data && typeof data.content === 'string') t = data.content;
    else if (data && typeof data.text === 'string') t = data.text;
    else if (data && data.candidates && data.candidates[0] && data.candidates[0].content) t = (data.candidates[0].content.parts || []).filter(p => p && !p.thought).map(p => p.text || '').join('');
  }
  if (typeof t !== 'string' || /^["'`\s]*$/.test(t)) {


    if (обрыв) {
      const r = (0,hud_diagnostics .C1)(data);
      throw new Error(r.thoughts ? ОБРЫВ_РАССУЖДЕНИЯ : (0,hud_diagnostics .Qb)('limit'));
    }
    if ((0,hud_diagnostics .C1)(data).thoughts) throw new Error((0,hud_diagnostics .Qb)('thoughts'));
    throw new Error((0,hud_diagnostics .Qb)('empty'));
  }
  return t;
}

const ОБРЫВ_РАССУЖДЕНИЯ = 'достигнут лимит ответа. Получены данные о затратах на рассуждения, но нет текста HUD';
const ОБРЫВ_ДО_HUD = 'Провайдер сообщил о лимите ответа до завершения HUD.';





function нуженЛимитБольше(data, извлечь = null) {
  if (!обрывПоЛимиту(data)) return false;
  let текст = '';
  try { текст = текстОтвета(data, извлечь); } catch (_) { текст = ''; }
  if (закрытыйHUD(текст)) return false;
  if (текст.trim() && !/^[\"'\x60\s]*$/.test(текст) && !/\[HUD\]|^\s*(?:\x60{3}(?:json)?\s*)?\{/i.test(текст)) return false;

  try {
    const raw = текст.replace(/^\s*(?:\[HUD\]\s*)?(?:\x60{3}(?:json)?\s*)?/i, '').replace(/\x60{3}\s*$/, '');
    if (естьОсноваHUD(JSON.parse((0,utils .HN)(raw)))) return false;
  } catch {   }
  return true;
}

const лимитПовтора = (лимит) => лимит * 2;

function естьОсноваHUD(р) {
  if (!р || typeof р !== 'object') return false;
  const сцена = р.scene ?? р.sc, персонажи = р.characters ?? р.cs;

  return (0,hud_snapshot .O4)(сцена) || (0,hud_snapshot .O4)(персонажи);
}

function обрывПоЛимиту(data) {
  return (0,hud_diagnostics .hR)(data) === 'limit';
}








const текстЧастей = (v) => (Array.isArray(v) ? v.filter(x => x && x.type !== 'thinking').map(x => (typeof x === 'string' ? x : x.text || '')).join('') : typeof v === 'string' ? v : '');

function кусокПотока(d) {
  const пусто = { текст: '', мысли: '', причина: '', ошибка: null };
  if (!d || typeof d !== 'object') return пусто;
  if (d.error) return { ...пусто, ошибка: d.error };

  if (Array.isArray(d.candidates)) {
    const части = (d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
    return { ...пусто, текст: части.filter(p => p && !p.thought).map(p => p.text || '').join(''), мысли: части.filter(p => p && p.thought).map(p => p.text || '').join(''), причина: String((d.candidates[0] && d.candidates[0].finishReason) || '') };
  }
  const ch = Array.isArray(d.choices) ? d.choices[0] : null;
  if (ch) {

    if (ch.index > 0) return пусто;
    const из = ch.delta || ch.message || {};
    const мысли = из.reasoning_content || из.reasoning;
    return { ...пусто, текст: текстЧастей(из.content) || (typeof ch.text === 'string' ? ch.text : ''), мысли: typeof мысли === 'string' ? мысли : Array.isArray(из.content) ? ' '.repeat(из.content.filter(x => x && x.type === 'thinking').length) : '', причина: String(ch.finish_reason || '') };
  }

  const дельта = d.delta;
  if (дельта && typeof дельта === 'object') {
    const сообщение = дельта.message && дельта.message.content;
    return { ...пусто, текст: typeof дельта.text === 'string' ? дельта.text : (сообщение && сообщение.text) || '', мысли: дельта.thinking || (сообщение && сообщение.thinking) || '', причина: String(дельта.stop_reason || дельта.finish_reason || '') };
  }
  return пусто;
}

const ОБРЫВ_СВЯЗИ = 'соединение оборвалось раньше, чем модель дописала HUD; попробуй ещё раз или другое подключение';
const закрытыйHUD = (т) => (0,hud_block .mD)(String(т || '')).some(б => (0,hud_block .jM)().test(б.full));






async function прочитатьПоток(ответ, { живой = () => {}, ход = () => {} } = {}) {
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
    Object.assign(hudUsage, (0,hud_diagnostics .Fs)(d));
    model ||= d.model || d.modelVersion || d.message?.model;
    const к = кусокПотока(d);
    if ((0,hud_diagnostics .hR)(d) === 'blocked') причина = 'blocked';
    if (к.ошибка) { ошибка = к.ошибка; конец = true; return; }
    текст += к.текст; мыслей += к.мысли.length;
    if (к.причина && причина !== 'blocked') причина = к.причина;
    if (d.type === 'message_stop' || d.type === 'message-end') конец = true;
  };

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
  if (конец) { try { читатель.cancel().catch(() => {}); } catch (_) {   } }
  if (ошибка) return { error: ошибка, hudUsage, model };

  if (!событий) { try { return JSON.parse(сырое); } catch (_) { return { choices: [{ message: { content: '' }, finish_reason: '' }] }; } }

  if (!конец && !причина && (текст.trim() || мыслей) && !закрытыйHUD(текст)) throw new Error(ОБРЫВ_СВЯЗИ);
  return { hudUsage, model, choices: [{ message: { content: текст, reasoning_content: мыслей ? '…' : '' }, finish_reason: причина.toLowerCase() === 'max_tokens' ? 'length' : причина.toLowerCase() }] };
}


async function собратьПоток(генератор, { живой = () => {}, ход = () => {} } = {}) {
  let текст = '', мыслей = 0, причина = '', model;
  const hudUsage = {};
  for await (const к of генератор) {
    живой();
    if (к && typeof к.text === 'string') текст = к.text;
    if (к?.error) return { error: к.error, hudUsage, model };
    мыслей = Math.max(мыслей, String(к?.state?.reasoning || '').length);
    Object.assign(hudUsage, (0,hud_diagnostics .Fs)(к?.state), (0,hud_diagnostics .Fs)(к));
    model ||= к?.model || к?.state?.model;
    const reason = к?.finish_reason || к?.finishReason || к?.state?.finish_reason || к?.state?.finishReason || к?.stop_reason;
    if ((0,hud_diagnostics .hR)(к) === 'blocked' || (0,hud_diagnostics .hR)(к?.state) === 'blocked') причина = 'blocked';
    else if (reason && причина !== 'blocked') причина = String(reason);
    ход({ текст: текст.length, мысли: мыслей, сам: текст });
  }
  return { hudUsage, model, choices: [{ message: { content: текст, reasoning_content: мыслей ? '…' : '' }, finish_reason: причина }] };
}

const пустойПоток = (data) => !!data && !data.error && Array.isArray(data.choices) && !!data.choices[0] && !!data.choices[0].message
  && !String(data.choices[0].message.content || '').trim() && !data.choices[0].message.reasoning_content && !data.choices[0].finish_reason;
const ПРО_ПОТОК = /(?:unsupported|does not support|not support(?:ed)?|cannot use|unknown (?:parameter|field)).{0,45}\bstream(?:ing)?\b|\bstream(?:ing)?\b.{0,45}(?:not supported|unsupported|not available|must be false|disabled)/i;






function меньшеРассуждений(источник) {
  if (источник === 'deepseek') return undefined;
  return ['claude', 'makersuite', 'vertexai'].includes(источник) ? 'min' : 'low';
}


function текстОшибки(err) {
  const своё = String((err && err.message) || err || '');
  const причина = err && err.cause && (err.cause.message || String(err.cause));
  return причина && !своё.includes(причина) ? `${своё}: ${причина}` : своё;
}


const пропавшиеПрофили = new Set();





function живойПрофильHUD(stContext, профиль) {
  const id = String(профиль || '');
  if (!id) return '';
  const cm = stContext?.extensionSettings?.connectionManager;
  if (!cm || !Array.isArray(cm.profiles)) return id;
  if (cm.profiles.some(p => p && String(p.id) === id)) { пропавшиеПрофили.delete(id); return id; }
  if (!пропавшиеПрофили.has(id)) {
    пропавшиеПрофили.add(id);
    try { основа?.showHudToast?.('warning', 'HUD', 'Профиль HUD не найден в Connection Manager — запрос идёт через обычное подключение. Выберите профиль заново в настройках.'); } catch (_) {   }
  }
  return '';
}









async function запросКМодели({ stContext, сообщения, лимит, отмена, живой = () => {}, ход = () => {}, повторЕсли = нуженЛимитБольше, профиль = settings .W0.regenProfileId, отчёт = {} }) {
  const freshMessages = сообщения;
  const hudMaxTokens = лимит;
  const отменено = () => отмена.signal.aborted;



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






  const sourceBody = window.lastTavernRequest?.body;
  const reqBody = sourceBody && typeof sourceBody === 'object' ? sourceBody : {};
  const requestUrl = '/api/backends/chat-completions/generate';



  const requestHeaders =
      (typeof stContext?.getRequestHeaders === 'function' ? stContext.getRequestHeaders() : null) ||
      (typeof window.getRequestHeaders === 'function' ? window.getRequestHeaders() : null) ||
      { 'Content-Type': 'application/json' };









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




  профиль = живойПрофильHUD(stContext, профиль);
  const selectedProfile = getHudConnectionProfile(профиль);
  const тотЖеИсточник = !reqBody.chat_completion_source || reqBody.chat_completion_source === currentSource;
  const requestModel = String(selectedProfile?.model || живаяМодель || (тотЖеИсточник ? reqBody?.model : '') || currentModel || '');

  let aiText = '';
  let оборвался = false;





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


  ['tools', 'tool_choice', 'json_schema', 'n', 'logprobs'].forEach(k => { delete hudRequestBody[k]; });
  if ('request_images' in hudRequestBody) hudRequestBody.request_images = false;



  ['frequency_penalty', 'presence_penalty'].forEach(k => { if (k in hudRequestBody) hudRequestBody[k] = 0; });
  if ('repetition_penalty' in hudRequestBody) hudRequestBody.repetition_penalty = 1;
  hudRequestBody.messages = freshMessages;
  hudRequestBody.stream = true;
  if (requestModel) hudRequestBody.model = requestModel;
  const hudSource = String(currentSource || reqBody?.chat_completion_source || '');
  if (hudSource) hudRequestBody.chat_completion_source = hudSource;


  if (живойИсточник) {
      if (!тотЖеИсточник) ПОЛЯ_ПОДКЛЮЧЕНИЯ.forEach(k => { delete hudRequestBody[k]; });
      Object.assign(hudRequestBody, поляПодключения(живыеНастройки));
  }



  const служба = stContext && stContext.ConnectionManagerRequestService;
  const черезПрофиль = !!(профиль && служба && typeof служба.sendRequest === 'function');
  const основнойAPI = String((stContext && stContext.mainApi) || 'openai');
  const черезТаверну = !черезПрофиль && основнойAPI !== 'openai' && typeof stContext?.generateRaw === 'function';

  if (!черезПрофиль && !черезТаверну && hudSource === 'custom' && !hudRequestBody.custom_url) {
      throw new Error('в Таверне не задан адрес Custom-эндпоинта; поле Custom Endpoint URL на вкладке API');
  }
  const поставить = (n) => (0,utils .c1)(hudRequestBody, n, { модель: requestModel, источник: hudSource, модельКлона: String(capturedBody?.model || '') });
  поставить(hudMaxTokens);
  const меньше = settings .W0.hudRegenReasoning === 'low';
  if (меньше) {
      const усилие = меньшеРассуждений(hudSource);
      if (усилие) hudRequestBody.reasoning_effort = усилие; else delete hudRequestBody.reasoning_effort;
  }







  const HUD_ALLOWED_LONG_FIELDS = new Set(['messages', 'reverse_proxy', 'proxy_password', 'custom_url']);
  const HUD_LONG_FIELD_LIMIT = 400;
  Object.keys(hudRequestBody).forEach(key => {
      if (HUD_ALLOWED_LONG_FIELDS.has(key)) return;
      const value = hudRequestBody[key];
      if (typeof value === 'string' && value.length > HUD_LONG_FIELD_LIMIT) delete hudRequestBody[key];
  });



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
    const meta = (0,hud_diagnostics .C1)(data);
    Object.assign(отчёт, meta, { received: true, finish: meta.finish || отчёт.finish, thoughts: meta.thoughts || отчёт.thoughts });
    return data;
  };
  const извлечь = typeof stContext?.extractMessageFromData === 'function' ? stContext.extractMessageFromData : null;

  let запросить = null;
  if (черезПрофиль) {






      let метаданные;
      const черезСлужбу = (лимит, потоком) => {
        метаданные = null;
        отчёт.finish = '';
        hud_diagnostics .oR.set(отмена.signal, res => {
          отчёт.http = res.status;


          метаданные = прочитатьПоток(res).then(d => {
            const meta = (0,hud_diagnostics .C1)(d);
            return { ...meta, usage: (0,hud_diagnostics .Fs)(d), unsupported: (0,hud_diagnostics .hR)(d) === 'api' && ПРО_ПОТОК.test(String(d?.error?.message || d?.error)) };
          }).catch(e => ({ finish: (0,hud_diagnostics .AD)(e) }));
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

        const meta = await Promise.race([метаданные, new Promise(resolve => setTimeout(resolve, 500, null))]);
        if (meta) Object.assign(отчёт, meta);
        return meta;
      }
      запросить = async (лимит) => {
          try {

              try {
                  const поток = await черезСлужбу(лимит, true);
                  const data = typeof поток === 'function' ? await собратьПоток(поток(), { живой, ход }) : поток;
                  const meta = await служебные();
                  if (meta && data && typeof data === 'object') {
                    data.hudUsage = { ...(0,hud_diagnostics .Fs)(data), ...meta.usage };
                    if (meta.model) data.model = meta.model;
                    if (data.choices?.[0] && meta.finish && meta.finish !== 'api') {
                      data.choices[0].finish_reason = ({ limit: 'length', context: 'context_length_exceeded' })[meta.finish] || meta.finish;
                    }
                  }
                  if (!data?.error || (0,hud_diagnostics .hR)(data) !== 'api' || !ПРО_ПОТОК.test(String(data.error.message || data.error))) return data;
              } catch (e) {
                  const meta = await служебные();
                  if (отменено() || e?.name === 'AbortError' || (0,hud_diagnostics .AD)(текстОшибки(e)) || ['blocked', 'context', 'connection', 'timeout'].includes(meta?.finish)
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
          } finally { hud_diagnostics .oR.delete(отмена.signal); }
      };
  } else if (черезТаверну) {

      const ответ = (0,utils .b)(stContext, { prompt: freshMessages, responseLength: hudMaxTokens, signal: отмена.signal });
      отчёт.attempts++;
      aiText = текстОтвета(получено(await new Promise((готово, сбой) => {
          ответ.then(готово, сбой);
          отмена.signal.addEventListener('abort', () => сбой(new DOMException('Отменено', 'AbortError')), { once: true });
      })));
  } else {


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

                  отчёт.finish = (0,hud_diagnostics .AD)(apiError);
                  if (hudRequestBody.stream && !отчёт.finish && [400, 422, 501].includes(res.status) && ПРО_ПОТОК.test(String(apiError.message || ''))) { hudRequestBody.stream = false; continue; }
                  throw new Error(`API Error ${apiError.status}: ${пояснитьОшибку(apiError, hudSource)}`);
              }
              if (!hudRequestBody.stream) return res.json();
              const data = await прочитатьПоток(res, { живой, ход });
              const сказано = data && data.error ? String(data.error.message || data.error) : '';
              if (сказано && (0,hud_diagnostics .hR)(data) === 'api' && ПРО_ПОТОК.test(сказано)) { hudRequestBody.stream = false; живой(); continue; }
              return data;
          }
      };
  }
  if (запросить) {
      let data = получено(await запросить(hudMaxTokens));




      if (settings .W0.hudRetryDouble === true && повторЕсли(data, извлечь) && !отчёт.light && обрывПоЛимиту(data) && !отменено()) {
          const больше = лимитПовтора(hudMaxTokens);
          основа.showHudToast('info', 'HUD', 'Ответ оборвался по лимиту токенов — повторяю с удвоенным лимитом.');
          живой();
          Object.assign(отчёт, { limit: больше, finish: '', received: false, input: undefined, output: undefined, total: undefined, reasoning: undefined, thoughts: false, http: undefined, text: 0 });
          ход({ текст: 0, мысли: 0, сам: '' });
          data = получено(await запросить(больше));
      }
      оборвался = обрывПоЛимиту(data);
      aiText = текстОтвета(data, извлечь);
  }
  return { текст: aiText, оборвался, символов: hudPromptChars };
}
async function handleHudRegenButton(regenBtn, { light = false, авто = false } = {}) {
  if (!regenBtn) return;

  if (!regenBtn.classList.contains('hud-spinning') && (0,profile_guard .c6)('regenProfileId')) {
    if (!await (0,profile_guard .pG)('regenProfileId', { авто }) || !regenBtn.isConnected) return;
  }
  if (regenBtn.classList.contains('hud-spinning')) {


    const начато = Number(regenBtn.dataset.hudStartedAt || 0);
    if (Date.now() - начато > 800) {
      const mes = regenBtn.closest('.mes, .hud-side-mes');
      if (mes) основа.отменитьГенерациюHUD(mes.getAttribute('mesid'));
    }
    return;
  }


  {
    const mes = regenBtn.closest('.mes, .hud-side-mes');
    if (mes && основа.генерацииHUD.has(основа.ключГенерацииHUD(mes.getAttribute('mesid')))) {
      основа.showHudToast('info', 'HUD', 'Для этого сообщения уже идёт генерация — дождись её или отмени.');
      return;
    }
  }

      const isCreateBtn = regenBtn.classList.contains('hud-create-btn');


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

      отмена.вид = { телефон, создание: isCreateBtn, html: regenBtn.innerHTML, title: regenBtn.title, начато: regenBtn.dataset.hudStartedAt };
      const ключГенерации = основа.ключГенерацииHUD(mesEl && mesEl.getAttribute('mesid'));
      основа.генерацииHUD.set(ключГенерации, отмена);
      const отменено = () => отмена.signal.aborted;




      const пределМин = Math.max(0, Number(settings .W0.hudRegenTimeout ?? 6) || 0);
      let вышлоВремя = false;
      let таймерОжидания = 0;
      const живой = () => {
        if (таймерОжидания) clearTimeout(таймерОжидания);
        таймерОжидания = пределМин && !отменено() ? setTimeout(() => { вышлоВремя = true; отмена.abort(); }, пределМин * 60000) : 0;
      };
      живой();
      let loadingToast = основа.showHudToast('loading', 'Загрузка', телефон ? 'Телефон генерируется. Подождите.' : 'HUD генерируется. Подождите.');
      const убратьИндикатор = (0,settings .YG)('genIndicator') === 'on' ? основа.показатьИндикаторHUD(mesEl) : null;
      if (loadingToast) {
        const место = loadingToast.querySelector('.hud-toast-content') || loadingToast;
        место.insertAdjacentHTML('beforeend', '<button type="button" class="hud-toast-cancel">Отменить</button>');
        место.querySelector('.hud-toast-cancel').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); отмена.abort(); });
      }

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


          const ключЧата = () => { try { return String(stContext?.getCurrentChatId?.() ?? ''); } catch (_) { return ''; } };
          const чатВНачале = ключЧата();
          const свайпВНачале = targetMessage.swipe_id;

          const valid = () => {
            const j = chatData.indexOf(targetMessage);
            if (j < 0 || ключЧата() !== чатВНачале || targetMessage.swipe_id !== свайпВНачале) return false;
            mesIdNum = j;
            return true;
          };
          {
            const before = основа.текстСообщенияЧата(targetMessage);

            ошибкаHUD = () => (0,hud_diagnostics .Hi)({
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



          const hudSummaryEligibleMessages = new Set();



          const parsedKeep = parseInt(settings .W0.regenContextMessages, 10);
          const keepN = Number.isFinite(parsedKeep) && parsedKeep > 0
              ? parsedKeep
              : (settings .L6.regenContextMessages || 6);
          const startIndex = Math.max(0, mesIdNum - (light ? Math.min(2, keepN) : keepN) + 1);






          const regenRoleForBackend = (role) => (role === 'assistant' ? 'assistant' : role === 'system' ? 'system' : 'user');











          let объектСнимкаРеген = null;



          const развёрнутыхРеген = (() => { const n = parseInt(settings .W0.hudsToKeep, 10); return isNaN(n) || n < 0 ? (settings .L6.hudsToKeep ?? 1) : n; })();
          const соСнимком = settings .W0.hudSnapshot !== false && развёрнутыхРеген > 0;

          await (0,offload .N0)(chatData);
          if (соСнимком || (!телефон && (settings .W0.trustLocks !== false || (0,faction_locks .VT)()))) {

              const последний = (0,last_hud .L)(chatData, основа.блокСообщения, { до: mesIdNum });
              if (последний) объектСнимкаРеген = (0,hud_snapshot .lS)(последний.блок);
          }
          const nsfwРеген = (0,hud_snapshot .kL)(объектСнимкаРеген, (0,hud_snapshot .x4)(chatData, mesIdNum + 1));
          const { buildDynamicPrompt, промптТелефона } = await основа.загрузитьПромпт();

          if (телефон && !(0,hud_block .kx)(основа.текстСообщенияЧата(targetMessage))) {
            throw new Error((0,hud_block .Wv)(основа.текстСообщенияЧата(targetMessage)) ? 'HUD этого сообщения выгружен — сначала верни его в чат' : 'в сообщении нет HUD — сначала создай HUD целиком');
          }
          const инструкцияРеген = buildDynamicPrompt({ nsfw: nsfwРеген, режим: 'regen', бой: (0,hud_snapshot .i1)(объектСнимкаРеген, (0,hud_snapshot .x4)(chatData, mesIdNum + 1)) });
          const инструкция = телефон ? промптТелефона(инструкцияРеген) : инструкцияРеген;
          if (!инструкция) throw new Error('телефон выключен в настройках — перегенерировать нечего');

          const ctxЗакреп = globalThis.SillyTavern?.getContext?.();
          const закреп = телефон ? '' : (0,pinned_fields .vO)(ctxЗакреп?.chatMetadata, ctxЗакреп?.name1 || '');
          const факты = телефон ? [] : [...(0,trust_stages .Kp)(объектСнимкаРеген), ...(0,faction_locks .J6)(объектСнимкаРеген), ...(0,notice_dice .fK)(chatData, mesIdNum), ...(закреп ? [закреп] : [])];

          { let знакомые = ''; try { знакомые = typeof основа.заметкаКонтактов === 'function' ? основа.заметкаКонтактов(chatData, 'regenerate', mesIdNum) : ''; } catch (_) { знакомые = ''; } if (знакомые) факты.push(знакомые); }



          if (!телефон && typeof основа.просьбыОтветаДляHUD === 'function') {
            try { const просьбы = основа.просьбыОтветаДляHUD(chatData, mesIdNum, объектСнимкаРеген); if (просьбы) факты.push(просьбы); } catch (e) { console.warn('[TavernOS HUD] просьбы игрока для HUD', e); }
          }



          if (!телефон && settings .W0.hudFillGaps !== false) {
            try {
              let прошлыйТекст = '', прошлоеСообщение = null;
              const последний = (0,last_hud .L)(chatData, основа.блокСообщения, { до: mesIdNum });
              if (последний) { прошлыйТекст = последний.блок; прошлоеСообщение = chatData[последний.j]; }
              факты.push(...(0,hud_check .Mn)({
                прошлый: прошлыйТекст,
                отвергнутый: основа.текстСообщенияЧата(targetMessage),
                фильтр: (нет, чей) => (0,cleared_fields .LP)(нет, чей === 'прошлый' ? прошлоеСообщение : targetMessage),
              }));
            } catch (e) { console.warn('[TavernOS HUD] пропуски для перегенерации', e); }
          }




          let короткие = [];
          if (соСнимком && объектСнимкаРеген) {
            const до = chatData.slice(0, mesIdNum);
            try {
              (0,carryover .fw)(объектСнимкаРеген, до);
              короткие = (0,hud_snapshot .Tl)(объектСнимкаРеген);
              if (!телефон) (0,carryover .V6)(объектСнимкаРеген, до);
            } catch (e) { console.warn('[TavernOS HUD] снимок для перегенерации', e); }
          }
          const снимокРеген = соСнимком && объектСнимкаРеген ? (0,hud_snapshot .Gj)(объектСнимкаРеген, nsfwРеген, { толькоПометки: телефон, тексты: (0,hud_snapshot .x4)(chatData, mesIdNum + 1), главный: ctxЗакреп?.name2 || '', короткие, пометить: (к) => (0,memory_age .fM)(к, chatData.slice(0, mesIdNum)) }) : '';
          let strictBasePrompt = [основа.раскрытьИнструкцию(инструкция, снимокРеген), ...факты].join('\n');


          let головаКэша = '';
          if (settings .W0.hudPromptCache === true && !телефон && String(stContext?.mainApi || 'openai') === 'openai') {
            try {
              const разрез = (0,prompt_cache .Zp)(strictBasePrompt, основа.раскрытьИнструкцию(buildDynamicPrompt({ ...(0,hud_snapshot .p$)(), режим: 'regen', основаКэша: true }), ''), 'regen');
              if (разрез) { головаКэша = разрез.голова; strictBasePrompt = разрез.хвост; }
            } catch (e) { console.warn('[TavernOS HUD] кэш для отдельного запроса', e); }
          }

          for (let i = startIndex; i <= mesIdNum; i++) {
          let msg = chatData[i];
          if (!msg || (msg.is_system && i !== mesIdNum)) continue;
          let role = regenRoleForBackend(msg.is_user ? 'user' : 'assistant');
          let content = msg.swipes && msg.swipes[msg.swipe_id] !== undefined ? msg.swipes[msg.swipe_id] : msg.mes;

          if (light && i !== mesIdNum) content = (0,hud_block .bV)(content, '').trim();
          if (i === mesIdNum) {

              content = (0,hud_block .Hp)(content).текст.trim();
              if (content.length > 0) {
                  const message = { role: regenRoleForBackend('assistant'), content: content };
                  freshMessages.push(message);
                  hudSummaryEligibleMessages.add(message);
              }



              freshMessages.push({ role: regenRoleForBackend('user'), content: strictBasePrompt });
          } else {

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



      (0,offload .E0)(freshMessages.filter(m => hudSummaryEligibleMessages.has(m)), (() => { const n = parseInt(settings .W0.hudsToKeep, 10); return isNaN(n) || n < 0 ? (settings .L6.hudsToKeep ?? 1) : n; })(), 'content');
      let allMatchesRegen = [];
      freshMessages.forEach((msg, mIdx) => {




          if (!hudSummaryEligibleMessages.has(msg)) return;
          if (typeof msg.content === 'string') {
              for (const б of (0,hud_block .mD)(msg.content)) allMatchesRegen.push({ mIdx, index: б.index, length: б.length });
          }
      });

      let hudsToKeep = parseInt(settings .W0.hudsToKeep, 10);
      if (isNaN(hudsToKeep) || hudsToKeep < 0) hudsToKeep = settings .L6.hudsToKeep ?? 1;

      {



          const естьСнимок = !!объектСнимкаРеген && allMatchesRegen.length > 0;
          const конец = естьСнимок ? allMatchesRegen.length - 1 : allMatchesRegen.length;
          const начало = Math.max(0, конец - (естьСнимок ? hudsToKeep - 1 : hudsToKeep));
          const toSummarize = allMatchesRegen.filter((_, i) => i < начало || i >= конец);

          toSummarize.sort((a, b) => (a.mIdx !== b.mIdx ? b.mIdx - a.mIdx : b.index - a.index));


          const вСнимке = естьСнимок ? allMatchesRegen[allMatchesRegen.length - 1] : null;
          toSummarize.forEach(rm => {
              let content = freshMessages[rm.mIdx].content;

              if (rm === вСнимке || (0,summary_fields .Ro)(settings .W0)) {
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
              if ((0,summary_fields .Ro)(settings .W0)) { freshMessages[rm.mIdx].content = '…'; return; }
              try { сводка = основа.сводкаHUD(hudBlockText, прошлыйТекст); } catch (_) { return; }
              freshMessages[rm.mIdx].content = content.slice(0, rm.index) + '\n' + сводка + '\n' + content.slice(rm.index + rm.length);
          });
      }


      (0,prompt_cache ._9)(freshMessages, головаКэша);

      let aiText = '';
      let оборвался = false;


      const лимитЗадан = телефон ? settings .W0.phoneMaxTokens : settings .W0.hudMaxTokens;

      const hudMaxTokens = (0,utils .tk)(лимитЗадан, 8192) || (0,utils .LC)(stContext) || 8192;

      const { текст: присланоМоделью, оборвался: обрывОтвета, символов: hudPromptChars } = await запросКМодели({ stContext, сообщения: freshMessages, лимит: hudMaxTokens, отмена, живой, ход, отчёт });
      aiText = присланоМоделью;
      отчёт.text = aiText.trim().length;
      отчёт.started = /\[HUD\]|"sc"\s*:|"cs"\s*:/i.test(aiText);
      оборвался = обрывОтвета;

          if (отменено()) throw new DOMException('Отменено', 'AbortError');
          if (телефон) {


            if (!valid()) {
              throw new Error('пока телефон генерировался, сообщение сменилось: другой свайп, другой чат или его удалили — HUD не изменён');
            }
            const присланное = вырезатьТелефон(aiText);
            if (!присланное) throw new Error(оборвался ? ОБРЫВ_ДО_HUD : 'в ответе нет телефона — HUD не изменён');
            const текст = основа.текстСообщенияЧата(targetMessage);
            const прежний = (0,hud_block .kx)(текст);
            const новый = прежний && сПерепискойИгрока(вставитьТелефон(прежний, присланное), targetMessage);
            if (!новый) throw new Error('HUD сообщения не разобрался — телефон не вставлен');
            ошибкаHUD = null;
            (0,hud_diagnostics .B8)(chatData, mesEl);
            основа.запомнитьВерсиюHUD(targetMessage, прежний, 'до перегенерации телефона');
            основа.updateMessageDataForCurrentSwipe(targetMessage, основа.replaceHudBlockInText(текст, новый));
            показатьБлок(mesIdNum, новый);
            if (loadingToast) { loadingToast.classList.add('hide'); setTimeout(() => loadingToast.remove(), 400); }
            основа.showHudToast('success', 'Телефон обновлён', 'Телефон вшит в HUD, остальное не тронуто. Прежний телефон — в меню «⋯» карточки → «↶ Прошлые версии HUD».');
            if (оборвался) основа.showHudToast('info', 'Телефон неполный', 'Ответ оборвался по лимиту токенов — последние разделы телефона могли не войти. Поднимите «Токенов на ответ для телефона» в настройках.');
            (0,chat_save .HD)(stContext).catch(e => основа.showHudToast('error', 'Не сохранено', 'Телефон показан, но не записан: ' + e.message));
            return;
          }
          let newHudText;
          try { newHudText = (0,hud_parser .Jb)(aiText); } catch (e) { throw оборвался ? new Error(ОБРЫВ_ДО_HUD) : e; }


          if (!естьОсноваHUD((0,hud_parser .Pw)(newHudText))) throw new Error(оборвался ? ОБРЫВ_ДО_HUD : 'в ответе нет сцены и персонажей — HUD не записан');




          try {


            const внутри = ((0,hud_block .mD)(String(newHudText))[0] || {}).inner;
            const вКодах = внутри ? (0,hud_snapshot .Bt)(внутри, { сПоворотом: true }) : null;
            if (вКодах && Object.keys(вКодах).length) {
              const кодами = (0,hud_block .Ap)(вКодах, newHudText);
              if (JSON.stringify((0,hud_parser .Pw)(кодами)) === JSON.stringify((0,hud_parser .Pw)(newHudText))) newHudText = кодами;
            }
          } catch (_) {   }

          if (!valid()) {
              throw Object.assign(new Error('пока HUD генерировался, сообщение сменилось: другой свайп, другой чат или его удалили — HUD не вставлен'), { сменилось: true });
          }

          const былоHUD = String(((0,hud_block .mD)(основа.текстСообщенияЧата(targetMessage)).at(-1) || {}).inner || '').length;
          if (оборвался && былоHUD && String(((0,hud_block .mD)(String(newHudText))[0] || {}).inner || '').length < былоHUD * .7) throw Object.assign(new Error(ОБРЫВ_ДО_HUD), { прежний: true });
          ошибкаHUD = null;
          newHudText = сПерепискойИгрока(newHudText, targetMessage);

          const текущийТекст = основа.текстСообщенияЧата(targetMessage);

          newHudText = основа.развернутьКраткоеВБлоке(newHudText, mesIdNum, { закрепы: true });

          const updatedFullText = (0,hud_block .R3)(текущийТекст, newHudText) ?? основа.replaceHudBlockInText(текущийТекст, newHudText);



          for (const прежний of (0,hud_block .uX)((0,hud_block .Hp)(текущийТекст).куски)) основа.запомнитьВерсиюHUD(targetMessage, прежний, 'до перегенерации');
          основа.updateMessageDataForCurrentSwipe(targetMessage, updatedFullText);
          отметитьГенерациюHUD(targetMessage);
          (0,hud_diagnostics .B8)(chatData, mesEl);

          if (settings .W0.enableAssistant !== false && settings .W0.assistantRequest !== false) { try { (0,request_memory .J5)(targetMessage, { чат: '', цель: mesIdNum, тип: 'hud', тело: { messages: freshMessages }, части: [['facts', факты.join('\n')], ['snapshot', снимокРеген]] }); } catch (e) { console.warn('[TavernOS HUD] память запроса', e); } }

          const saveFn =
              (stContext && (typeof stContext.saveChatConditional === 'function' || typeof stContext.saveChat === 'function')) ? () => (0,chat_save .HD)(stContext) :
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

            отчёт.text ??= написано;
            const код = (0,hud_diagnostics .qo)(отчёт, err);
            отчёт.code = ['missing', 'partial'].includes(код) ? 'phone' : код;
            ошибкаHUD();
          }
          if (!телефон && ошибкаHUD && !err?.сменилось && отчёт.attempts && (вышлоВремя || (!отменено() && err?.name !== 'AbortError'))) {
            отчёт.text ??= написано;
            отчёт.code = вышлоВремя ? 'timeout' : (0,hud_diagnostics .qo)(отчёт, err);
            const разобраться = ошибкаHUD();
            основа.showHudToast('error', 'HUD не собрался', (0,hud_diagnostics .Qb)(отчёт.code) + (err?.прежний ? ' ' + (0,i18n .hC)('Прежний HUD остался на месте.') : ''), разобраться ? { кнопка: 'Разобраться', действие: разобраться } : {});
          }
          else if (вышлоВремя) основа.showHudToast('error', 'Нет ответа', `Провайдер не ответил за ${пределМин} мин — HUD не записан. Рассуждающие модели думают долго: увеличь «Ждать ответа» или поставь «Рассуждения: поменьше» (Если HUD не появляется → Пересоздание HUD).`);
          else if (отменено() || (err && err.name === 'AbortError')) основа.showHudToast('success', 'Отменено', телефон ? 'Генерация телефона остановлена, сообщение не изменилось.' : 'Генерация HUD остановлена, сообщение не изменилось.');
          else {


            if (!err?.сменилось) console.error('[TavernOS HUD] HUD не обновлён', err);

            const текстОшибки = телефон && err.message === ОБРЫВ_ДО_HUD ? 'ответ оборвался по лимиту токенов, телефон не дописан; подними «Токенов на ответ для телефона» в настройках.' : err.message;
            основа.showHudToast('error', 'Ошибка', (телефон ? 'Не удалось обновить телефон: ' : 'Не удалось обновить HUD: ') + текстОшибки, err?.сменилось ? {} : { кнопка: 'Разобраться', действие: () => (0,report_window ._y)({ mesId: parseInt(mesEl?.getAttribute('mesid'), 10) }) });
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

          document.querySelectorAll('.hud-regen-btn').forEach(к => {
            const было = к.__доСоздания;
            if (!было || было.ключ !== ключГенерации) return;
            к.innerHTML = было.html; к.title = было.title; к.classList.remove('hud-spinning');
            delete к.__доСоздания;
          });
      }
      return;
}




  }

};
