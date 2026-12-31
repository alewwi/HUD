/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "phone-float_js";
export const __webpack_esm_ids__ = ["phone-float_js"];
export const __webpack_esm_modules__ = {

  "./phone-float.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
  __webpack_require__.d(__webpack_exports__, {
    "_дляТестов": () => (  _дляТестов),
    "включить": () => (  включить),
    "выключить": () => (  выключить),
    "закрыть": () => (  закрыть),
    "заметить": () => (  заметить),
    "открыть": () => (  открыть),
    "переключить": () => (  переключить),
    "подключить": () => (  подключить)
  });
  var _settings_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./settings.js");
  var _phone_owner_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./phone-owner.js");
  var _render_msg_feed_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./render/msg-feed.js");
  var _names_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./names.js");

























let основа = null;
function подключить(связь) { основа = связь; }


const размер = () => (кнопка && кнопка.offsetWidth) || 50;
const ПОРОГ = 6;
const ПОЛЯ = 6;
const УХОД = 320;

let включена = false;
let кнопка = null, значок = null, окно = null, обёртка = null, владельцы = null, пусто = null;
let показан = null, ключ = '', таймер = 0, таймерЗначка = 0, таймерУхода = 0, нужнаСила = false;

let выбран = 0;

let прошлыйВид = null;
const подписки = [];
const таймерыРазвода = [];

const открыто = () => !!(окно && окно.classList.contains('is-open'));


const ЗНАЧОК_ТЕЛЕФОНА = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.4 5h3.2"/><circle cx="12" cy="18.2" r=".9"/></svg>';
const ЗНАЧОК_ЗАКРЫТЬ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';


function включить() {


  if (включена) { разложить(); показатьКнопку(); значокПозже(); return; }
  включена = true;
  кнопка = document.createElement('button');
  кнопка.type = 'button';
  кнопка.id = 'hud-pf-btn';
  кнопка.className = 'hud-pf-btn';
  кнопка.setAttribute('aria-label', 'Телефон');
  кнопка.title = 'Телефон. Перетащите, чтобы передвинуть';
  кнопка.innerHTML = ЗНАЧОК_ТЕЛЕФОНА + '<span class="hud-pf-badge" hidden></span>';
  значок = кнопка.querySelector('.hud-pf-badge');
  document.body.appendChild(кнопка);
  кнопка.addEventListener('pointerdown', тянуть);
  кнопка.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); переключить(); } });

  ['touchstart', 'touchmove', 'touchend'].forEach(тип => кнопка.addEventListener(тип, e => e.stopPropagation(), { passive: true }));
  window.addEventListener('resize', разложить, { passive: true });
  document.addEventListener('keydown', поEsc, true);
  document.addEventListener('click', отметитьПрочтение, true);

  const ctx = основа.getStContextSafe();
  const ист = ctx && ctx.eventSource, типы = ctx && (ctx.event_types || ctx.eventTypes);
  if (ист && типы) {
    const на = (имя, f) => { if (типы[имя]) { ист.on(типы[имя], f); подписки.push([типы[имя], f]); } };
    на('CHAT_CHANGED', () => { показан = null; ключ = ''; прошлыйВид = null; выбран = 0; if (открыто()) закрыть(); заметить(null, true); });
    ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'CHARACTER_MESSAGE_RENDERED', 'GENERATION_ENDED']
      .forEach(имя => на(имя, () => заметить()));
  }
  разложить();
  показатьКнопку();
  значокПозже();


  for (const мс of [1500, 5000]) таймерыРазвода.push(setTimeout(разложить, мс));
}


function выключить() {
  if (!включена) return;
  включена = false;
  [таймер, таймерЗначка, таймерУхода, таймерПоля, ...таймерыРазвода].forEach(clearTimeout);
  таймерыРазвода.length = 0;
  const ctx = основа.getStContextSafe();
  const ист = ctx && ctx.eventSource;
  if (ист) подписки.forEach(([тип, f]) => { try { (ист.removeListener || ист.off).call(ист, тип, f); } catch (_) {} });
  подписки.length = 0;
  window.removeEventListener('resize', разложить);
  window.visualViewport?.removeEventListener('resize', подогнатьОкно);
  window.visualViewport?.removeEventListener('scroll', подогнатьОкно);
  document.removeEventListener('keydown', поEsc, true);
  document.removeEventListener('click', отметитьПрочтение, true);
  document.documentElement.classList.remove('hud-pf-open');
  [кнопка, окно].forEach(у => у && у.remove());
  кнопка = значок = окно = обёртка = владельцы = пусто = null;
  показан = null; ключ = ''; прошлыйВид = null;
}


function показатьКнопку() {
  if (!кнопка) return;
  let есть = false;
  try { есть = основа.последнийСHud() != null; } catch (_) { есть = false; }
  кнопка.hidden = !есть;
}









const видЭкрана = () => {
  const ш = window.innerWidth, в = window.innerHeight;
  if (ш <= 600) return 'narrow';
  let палец = false;
  try { палец = !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches; } catch (_) { палец = false; }
  return палец && Math.min(ш, в) <= 600 ? 'narrow' : 'wide';
};
function запомненноеМесто() {
  const п = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.phoneFloatPos;
  if (!п || typeof п !== 'object') return null;
  return п[видЭкрана()] || (Number.isFinite(п.x) ? п : null);
}
function запомнитьМесто(x, y) {
  const было = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.phoneFloatPos && typeof _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.phoneFloatPos === 'object' ? _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.phoneFloatPos : {};
  const п = { wide: было.wide || (Number.isFinite(было.x) ? { x: было.x, y: было.y } : undefined), narrow: было.narrow || (Number.isFinite(было.x) ? { x: было.x, y: было.y } : undefined) };
  п[видЭкрана()] = { x, y };
  _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.phoneFloatPos = Object.fromEntries(Object.entries(п).filter(([, з]) => з));
}
function место() {
  const ш = window.innerWidth, в = window.innerHeight;
  const п = запомненноеМесто();
  let x, y;
  if (п && Number.isFinite(п.x) && Number.isFinite(п.y)) { x = п.x * ш - размер() / 2; y = п.y * в - размер() / 2; }

  else { x = ш - размер() - 14; y = Math.round(в * 0.36); }
  return прижать(x, y);
}
const прижать = (x, y) => ({
  x: Math.round(Math.max(ПОЛЯ, Math.min(x, window.innerWidth - размер() - ПОЛЯ))),
  y: Math.round(Math.max(ПОЛЯ, Math.min(y, window.innerHeight - размер() - ПОЛЯ))),
});
function поставить(x, y) {
  кнопка.style.left = x + 'px';
  кнопка.style.top = y + 'px';
}

function разложить() {
  if (!кнопка) return;
  const м = место();
  поставить(м.x, м.y);
  развести(м);
}



function развести(м) {
  const чужая = document.getElementById('gp-fab');
  if (!чужая || чужая.classList.contains('gp-hidden') || !чужая.getClientRects().length) return;
  const r = чужая.getBoundingClientRect();
  const зазор = 10;
  const пересеклись = м.x < r.right + зазор && м.x + размер() > r.left - зазор && м.y < r.bottom + зазор && м.y + размер() > r.top - зазор;
  if (!пересеклись) return;
  const выше = r.top - зазор - размер();
  const ниже = r.bottom + зазор;
  const н = прижать(м.x, выше >= ПОЛЯ ? выше : ниже);
  поставить(н.x, н.y);
}



function тянуть(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const начало = { x: e.clientX, y: e.clientY };
  const r = кнопка.getBoundingClientRect();
  let сдвиг = false;
  try { кнопка.setPointerCapture(e.pointerId); } catch (_) {   }
  const ход = (ev) => {
    const dx = ev.clientX - начало.x, dy = ev.clientY - начало.y;
    if (!сдвиг && Math.hypot(dx, dy) < ПОРОГ) return;
    if (!сдвиг) { сдвиг = true; кнопка.classList.add('is-dragging'); }
    const н = прижать(r.left + dx, r.top + dy);
    поставить(н.x, н.y);
  };
  const конец = (ev) => {
    кнопка.removeEventListener('pointermove', ход);
    кнопка.removeEventListener('pointerup', конец);
    кнопка.removeEventListener('pointercancel', конец);
    кнопка.classList.remove('is-dragging');
    if (сдвиг) {
      const к = кнопка.getBoundingClientRect();
      запомнитьМесто(+((к.left + размер() / 2) / window.innerWidth).toFixed(4), +((к.top + размер() / 2) / window.innerHeight).toFixed(4));
      основа.saveSettings();
    } else if (ev.type === 'pointerup') переключить();
  };
  кнопка.addEventListener('pointermove', ход);
  кнопка.addEventListener('pointerup', конец);
  кнопка.addEventListener('pointercancel', конец);
}





function значокПозже() {
  clearTimeout(таймерЗначка);
  таймерЗначка = setTimeout(обновитьЗначок, 700);
}




const владелецИли = (имя, запас) => { const в = String(имя || '').trim(); return в && !/^(empty|none)$/i.test(в) ? в : запас; };

function обновитьЗначок() {
  if (!значок) return;
  let n = 0;
  try {
    const id = основа.последнийСHud();
    const данные = id == null ? null : основа.разборНомера(id);
    const сосчитать = (чаты, телефон) => {
      const хозяин = String((телефон && телефон.owner) || '').trim();
      for (const ч of Object.values(чаты || {})) {
        const строки = Array.isArray(ч && ч.messages) ? ч.messages : [];
        n += (0,_render_msg_feed_js__WEBPACK_IMPORTED_MODULE_2__  .Db)(строки, владелецИли(ч && ч.owner, хозяин)).length;
      }
    };
    if (данные && _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.phoneAppMessages !== false) {
      сосчитать(данные.chatsMap, данные.phone);
      if (второйВиден(данные)) сосчитать(данные.phone2.chatsMap, данные.phone2.phone);
    }
  } catch (_) { n = 0; }
  значок.hidden = n <= 0;
  значок.textContent = n > 9 ? '9+' : String(n);
  кнопка.classList.toggle('has-unread', n > 0);
}




function второйВиден(данные) {
  if (!данные.phone2 || typeof данные.phone2 !== 'object') return false;

  if ((0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_1__  .X7)()) return (0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_1__  .n6)((0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_1__  .Vr)(данные.phone2));
  if ((0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_1__  .bO)() !== 'both') return false;
  const втор = данные.phone2;
  const чей = владелецИли((втор.phone && втор.phone.owner) || Object.values(втор.chatsMap || {}).map(ч => ч && ч.owner).find(Boolean), '');
  const основной = String((данные.phone && данные.phone.owner) || '').trim();
  let чар = '';
  try { чар = String(основа.getStContextSafe()?.name2 || '').trim(); } catch (_) { чар = ''; }
  if (чей && основной && (0,_names_js__WEBPACK_IMPORTED_MODULE_3__  .xu)(чей, основной)) return false;
  if (чей && чар && (0,_names_js__WEBPACK_IMPORTED_MODULE_3__  .xu)(чей, чар)) return false;
  return !(чар && (данные.characters || []).some(c => c && c['Имя'] && (0,_names_js__WEBPACK_IMPORTED_MODULE_3__  .xu)(String(c['Имя']), чар)));
}



function отметитьПрочтение(e) {
  const цель = e.target && e.target.closest && e.target.closest('.hud-phone-chat-row, .hud-phone-notif[data-chat-target], .hud-phone-lock-notice[data-chat-target]');
  if (цель) значокПозже();
}


function создатьОкно() {
  окно = document.createElement('div');
  окно.className = 'hud-pf';
  окно.hidden = true;
  окно.setAttribute('role', 'dialog');
  окно.setAttribute('aria-modal', 'true');
  окно.setAttribute('aria-label', 'Телефон');
  окно.innerHTML = `<div class="hud-pf-stage">
      <div class="hud-pf-bar">
        <div class="hud-pf-owners" role="tablist" aria-label="Чей телефон" hidden></div>
        <button type="button" class="hud-pf-close" aria-label="Закрыть телефон" title="Закрыть телефон">${ЗНАЧОК_ЗАКРЫТЬ}</button>
      </div>
      <div class="hud-pf-hold">
        <div class="hud-side-mes hud-pf-mes"><div class="mes_text"></div></div>
        <div class="hud-pf-empty" hidden>${ЗНАЧОК_ТЕЛЕФОНА}<b>В последнем ходе телефона нет</b><small>Он появится, когда модель впишет телефон в HUD</small></div>
      </div>
    </div>`;
  обёртка = окно.querySelector('.hud-pf-mes');
  владельцы = окно.querySelector('.hud-pf-owners');
  пусто = окно.querySelector('.hud-pf-empty');
  document.body.appendChild(окно);
  окно.querySelector('.hud-pf-close').addEventListener('click', () => закрыть());



  let нажатоМимо = false;
  окно.addEventListener('pointerdown', (e) => { нажатоМимо = подложка(e.target); });
  окно.addEventListener('click', (e) => {
    const мимо = нажатоМимо && подложка(e.target);
    нажатоМимо = false;

    if (мимо && !занят()) закрыть();
  });
  владельцы.addEventListener('click', выбратьВладельца);
  ['touchstart', 'touchend'].forEach(тип => окно.addEventListener(тип, e => e.stopPropagation(), { passive: true }));


  окно.addEventListener('touchmove', (e) => {
    e.stopPropagation();
    const замок = e.target.closest && e.target.closest('.hud-phone-lockscreen');
    const корпус = замок && замок.closest('.hud-phone-emulator');
    if (корпус && !корпус.classList.contains('unlocked') && e.touches.length < 2 && e.cancelable) e.preventDefault();
  }, { passive: false });

  окно.addEventListener('keydown', держатьФокус);
  window.visualViewport?.addEventListener('resize', подогнатьОкно, { passive: true });
  window.visualViewport?.addEventListener('scroll', подогнатьОкно, { passive: true });
}




function подогнатьОкно() {
  if (!окно || окно.hidden) return;
  const вв = window.visualViewport;
  if (!вв || (вв.scale && Math.abs(вв.scale - 1) > 0.05)) { окно.style.removeProperty('--hud-pf-h'); окно.style.removeProperty('--hud-pf-top'); return; }
  окно.style.setProperty('--hud-pf-h', Math.round(вв.height) + 'px');
  окно.style.setProperty('--hud-pf-top', Math.round(вв.offsetTop || 0) + 'px');


  const поле = document.activeElement;
  if (поле && окно.contains(поле) && поле.matches && поле.matches('textarea, input')) {
    clearTimeout(таймерПоля);
    таймерПоля = setTimeout(() => { try { поле.scrollIntoView({ block: 'nearest' }); } catch (_) {   } }, 80);
  }
}
let таймерПоля = 0;

function переключить() { открыто() ? закрыть() : открыть(); }

function открыть() {
  if (!включена) return;
  if (!окно) создатьОкно();
  clearTimeout(таймерУхода);
  окно.hidden = false;
  подогнатьОкно();
  обновить(false);


  void окно.offsetWidth;
  окно.classList.add('is-open');
  кнопка.classList.add('is-on');
  кнопка.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('hud-pf-open');
  setTimeout(() => { if (открыто()) окно.querySelector('.hud-pf-close')?.focus({ preventScroll: true }); }, 60);
}

function закрыть() {
  if (!открыто()) return;
  окно.classList.remove('is-open');
  кнопка.classList.remove('is-on');
  кнопка.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('hud-pf-open');

  if (обёртка && обёртка.querySelector('.hud-os-card')) прошлыйВид = снятьВид();
  clearTimeout(таймерУхода);
  таймерУхода = setTimeout(() => {
    if (открыто() || !окно) return;
    окно.hidden = true;


    обёртка.querySelector('.mes_text').innerHTML = '';
    обёртка.removeAttribute('mesid');
    показан = null; ключ = '';
    кнопка?.focus({ preventScroll: true });
  }, УХОД);
}

const подложка = (у) => !!у && (у === окно || (у.classList && (у.classList.contains('hud-pf-stage') || у.classList.contains('hud-pf-hold'))));

const занят = () => !!(окно && окно.querySelector('.hud-uc-call, .hud-uc-sheet, .hud-chatbg-sheet'));

function поEsc(e) {
  if (e.key !== 'Escape' || !открыто() || e.defaultPrevented) return;

  if (document.querySelector('.hud-modal-overlay, .hud-be-overlay, .hud-cp')) return;


  const ц = e.target;
  if (ц && ц.closest && (ц.closest('textarea, input, select, [contenteditable="true"]'))) return;
  if (занят()) return;
  e.preventDefault();
  закрыть();
}

function держатьФокус(e) {
  if (e.key !== 'Tab' || !открыто()) return;
  const все = [...окно.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter(у => !у.disabled && !у.closest('[hidden]') && у.getClientRects().length);
  if (!все.length) return;
  const первый = все[0], последний = все[все.length - 1];
  if (e.shiftKey && document.activeElement === первый) { e.preventDefault(); последний.focus(); }
  else if (!e.shiftKey && document.activeElement === последний) { e.preventDefault(); первый.focus(); }
}


function заметить(id = null, сила = false) {
  if (!включена) return;
  if (сила) нужнаСила = true;
  показатьКнопку();
  значокПозже();
  развести(место());
  clearTimeout(таймер);




  if (сила && открыто() && Number.isInteger(id) && id === показан) return обновить(true);
  таймер = setTimeout(() => обновить(false), 150);
}



let собираю = false;
function обновить(сила) {
  if (!включена) return;
  clearTimeout(таймер);
  if (собираю) { if (сила) нужнаСила = true; таймер = setTimeout(() => обновить(false), 60); return; }
  if (нужнаСила) { сила = true; нужнаСила = false; }
  if (!окно || окно.hidden) { ключ = ''; return; }
  let последний = null;
  try { последний = основа.последнийСHud(); } catch (_) { последний = null; }
  собираю = true;
  try { показать(последний, сила); } finally { собираю = false; }
}

function показать(id, сила) {
  const текст = обёртка.querySelector('.mes_text');
  const нет = () => {
    текст.innerHTML = ''; обёртка.removeAttribute('mesid');
    показан = null; ключ = '';
    пусто.hidden = false; владельцы.hidden = true;
  };
  if (id == null) return нет();
  const новый = основа.ключКарточкиПанели(id);
  if (!сила && новый === ключ && id === показан && текст.querySelector('.hud-os-card')) return;

  const состояние = текст.querySelector('.hud-os-card') ? снятьВид() : прошлыйВид;
  обёртка.setAttribute('mesid', String(id));
  let итог = null;
  try { итог = основа.собратьКарточкуПанели(id, обёртка, { телефоны: true }); } catch (err) { console.error('[TavernOS HUD] плавающий телефон: карточка не собралась', err); }
  if (!итог || !/data-tab-id="phone"/.test(итог.html)) {

    if (итог || !текст.querySelector('.hud-os-card')) нет();
    return;
  }
  пусто.hidden = true;
  текст.innerHTML = итог.html;
  показан = id; ключ = новый;
  const карточка = текст.querySelector('.hud-os-card');
  if (!карточка) return нет();

  const свёртка = карточка.querySelector(':scope > .hud-toggle-input');
  if (свёртка) { свёртка.checked = true; свёртка.disabled = true; }
  основа.оживитьКарточкуПанели(обёртка, итог.лень);
  if (состояние) {
    обёртка.__hudUiState = { ...состояние, свёрнута: true };
    try { основа.applyCardUiState(обёртка); } catch (_) {   }
  }
  прошлыйВид = null;
  разметитьВладельцев(карточка);
  if (состояние && состояние.чат) вернутьЧат(карточка, состояние.чат, состояние);
}






function снятьВид() {
  let вид = null;
  try { вид = основа.readCardUiState(обёртка); } catch (_) { вид = null; }
  const тело = обёртка.querySelector('.hud-tab-content.active .hud-phone-subbody.active[data-chat-key]');
  const лента = тело && тело.querySelector('.hud-phone-chat-area');


  const внизу = !лента || лента.scrollHeight - лента.scrollTop - лента.clientHeight < 200;
  return вид ? { ...вид, чат: тело ? тело.dataset.chatKey : '', лентаВнизу: внизу, лентаСверху: лента ? лента.scrollTop : 0 } : null;
}
function вернутьЧат(карточка, ключЧата, { лентаВнизу = true, лентаСверху = 0 } = {}) {
  const вкладка = карточка.querySelector('.hud-tab-content.active');
  const тело = вкладка && [...вкладка.querySelectorAll('.hud-phone-subbody[data-chat-key]')].find(т => т.dataset.chatKey === ключЧата);
  if (!тело) return;
  const эмулятор = тело.closest('.hud-phone-emulator');
  if (эмулятор && !эмулятор.classList.contains('unlocked')) return;
  if (!тело.classList.contains('active')) {
    const ряд = вкладка.querySelector(`.hud-phone-chat-row[data-chat-target="${CSS.escape(тело.id)}"]`);
    if (ряд) ряд.click();
  }
  const лента = тело.querySelector('.hud-phone-chat-area');
  if (лента) лента.scrollTop = лентаВнизу ? лента.scrollHeight : лентаСверху;
}




function вкладкиТелефонов(карточка) {
  return [...карточка.querySelectorAll('.hud-tab[data-tab-id="phone"]')];
}
function имяВладельца(карточка, вкладка, i) {
  const тело = карточка.querySelector('#' + CSS.escape(вкладка.dataset.target || ''));
  const имя = тело && тело.querySelector('.hud-phone-app-owner');
  const текст = (имя && имя.textContent || '').trim();
  return текст || (i === 0 ? 'Телефон' : 'Второй телефон');
}
function разметитьВладельцев(карточка) {
  const вкладки = вкладкиТелефонов(карточка);
  if (вкладки.length < 2) { владельцы.hidden = true; владельцы.innerHTML = ''; выбран = 0; return; }
  if (выбран >= вкладки.length) выбран = 0;
  const активная = вкладки[выбран];
  if (активная && !активная.classList.contains('active')) активная.click();
  владельцы.innerHTML = вкладки.map((в, i) => `<button type="button" class="hud-pf-owner${i === выбран ? ' is-on' : ''}" role="tab" aria-selected="${i === выбран}" data-pf-owner="${i}">${ЗНАЧОК_ТЕЛЕФОНА}<span data-i18n-skip></span></button>`).join('');
  владельцы.querySelectorAll('[data-pf-owner] span').forEach((s, i) => { s.textContent = имяВладельца(карточка, вкладки[i], i); });
  владельцы.hidden = false;
}
function выбратьВладельца(e) {
  const кн = e.target.closest && e.target.closest('[data-pf-owner]');
  if (!кн) return;
  const i = Number(кн.dataset.pfOwner);
  const карточка = обёртка.querySelector('.hud-os-card');
  const вкладка = карточка && вкладкиТелефонов(карточка)[i];
  if (!вкладка) return;
  выбран = i;
  if (!вкладка.classList.contains('active')) вкладка.click();
  владельцы.querySelectorAll('[data-pf-owner]').forEach((b, j) => { b.classList.toggle('is-on', j === i); b.setAttribute('aria-selected', String(j === i)); });
}

const _дляТестов = { место, прижать, запомнитьМесто };




  }

};
