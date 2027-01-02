/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "user-chat-ui_js";
export const __webpack_esm_ids__ = ["user-chat-ui_js"];
export const __webpack_esm_modules__ = {

  "./user-chat-ui.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
  __webpack_require__.d(__webpack_exports__, {
    "вернутьЭкранЗвонка": () => (  вернутьЭкранЗвонка),
    "записьОтвета": () => (  записьОтвета),
    "кончаетсяОтветом": () => (  кончаетсяОтветом),
    "лимитПереписки": () => (  лимитПереписки),
    "нажатие": () => (  нажатие),
    "обновитьСтрокиPhoneST": () => (  обновитьСтрокиPhoneST),
    "обновитьЭкранЗвонка": () => (  обновитьЭкранЗвонка),
    "печатает": () => (  печатает),
    "пилюляЗвонка": () => (  пилюляЗвонка),
    "подключить": () => (  подключить),
    "полноеДо": () => (  полноеДо),
    "послеОтрисовки": () => (  послеОтрисовки),
    "собратьЭкранЗвонка": () => (  собратьЭкранЗвонка),
    "состояниеЗвонка": () => (  состояниеЗвонка),
    "убратьЭкранПлавно": () => (  убратьЭкранПлавно),
    "фокусПоля": () => (  фокусПоля)
  });
  var _hud_diagnostics_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./hud-diagnostics.js");
  var _settings_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./settings.js");
  var _profile_guard_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./profile-guard.js");
  var _deep_fields_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./deep-fields.js");
  var _phone_image_gen_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("./phone-image-gen.js");
  var _phone_owner_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("./phone-owner.js");
  var _utils_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("./utils.js");
  var _render_icons_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("./render/icons.js");
  var _render_phone_common_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("./render/phone-common.js");
  var _names_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("./names.js");
  var _render_msg_parts_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__("./render/msg-parts.js");
  var _render_msg_feed_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__("./render/msg-feed.js");
  var _render_phone_extra_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__("./render/phone-extra.js");
  var _photo_album_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__("./photo-album.js");
  var _hud_block_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__("./hud-block.js");
  var _offload_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__("./offload.js");
  var _hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__("./hud-snapshot.js");
  var _i18n_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__("./i18n.js");
  var _avatars_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__("./avatars.js");
  var _user_chat_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__("./user-chat.js");
  var _phone_hand_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__("./phone-hand.js");
  var _phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__("./phone-draft-chat.js");
  var _phone_st_link_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__("./phone-st-link.js");
  var _chat_save_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__("./chat-save.js");
  var _render_phone_depth_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__("./render/phone-depth.js");


















































let основа = null;
function подключить(связь) { основа = связь; }

function обновитьСтрокиPhoneST() { try { обновитьСтроки(); } catch (_) {   } }

const тост = (вид, заголовок, текст) => { try { основа.showHudToast(вид, заголовок, текст); } catch (_) {   } };
const игрок = () => (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  ._D)();
const пауза = (мс) => new Promise(r => setTimeout(r, мс));



const mesУзла = (узел) => узел && узел.closest ? узел.closest('.mes, .hud-side-mes') : null;
const номерУзла = (узел) => { const м = mesУзла(узел); const n = м ? Number(м.getAttribute('mesid')) : NaN; return Number.isInteger(n) ? n : null; };


function телефонУзла(узел) {
  const вид = узел.closest('[data-phone-uid]');
  const uid = вид ? String(вид.dataset.phoneUid || '') : '';
  return uid.startsWith('phone2-') ? 'phx' : 'cm';
}


function местоУзла(узел) {
  const тело = узел && узел.closest ? узел.closest('.hud-phone-subbody[data-user-chat]') : null;
  if (!тело) return null;
  if (тело.dataset.ucWhere === 'tp') return { где: 'tp', цель: тело.dataset.ucTarget || '', чат: тело.dataset.ucChat || '', тело, игрок: игрок() };
  return { где: телефонУзла(тело), ключ: тело.dataset.chatKey || '', тело, игрок: игрок(), рука: тело.dataset.ucHand || '', gp: тело.dataset.gpKey || '', имена: (() => { try { return JSON.parse(тело.dataset.ucNames || '[]'); } catch (_) { return []; } })() };
}

const отКого = (место) => (место && место.рука) || игрок();
const кемНабрано = (место) => (место && место.рука ? игрок() : '');
const чатТаверны = () => { try { return String(основа.getStContextSafe()?.getCurrentChatId?.() ?? ''); } catch (_) { return ''; } };
const свайпНомера = (номер) => { const м = основа.getStContextSafe()?.chat?.[номер]; return м && Number.isInteger(м.swipe_id) ? м.swipe_id : 0; };
const ключМеста = (номер, место) => [чатТаверны(), номер, свайпНомера(номер), место.где, место.где === 'tp' ? место.цель + '\u0000' + место.чат : место.ключ].join('|');
const подписьЧата = (место) => место.где === 'tp' ? (место.цель || '') : (место.ключ || '');


function именаМеста(место, номер = null) {
  try { const из = JSON.parse((место && место.тело && место.тело.dataset.ucNames) || '[]'); if (Array.isArray(из) && из.length) return из; } catch (_) {   }
  if (место && место.где !== 'tp' && номер !== null) {
    const д = основа.разборНомера(номер);
    const контакты = место.где === 'phx' ? д && д.phone2 && д.phone2.phone && д.phone2.phone.contacts : д && д.phone && д.phone.contacts;
    return (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .aq)(игрок(), контакты || []);
  }
  return [игрок()];
}









function наСвоёмТелефоне(номер, узел, место = null) {
  if (место && место.где) return место.где !== 'tp' && (0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(место.где);
  if (!узел || !узел.closest) return false;
  const тело = узел.closest('.hud-phone-subbody[data-user-chat]');
  if (тело) { const м = местоУзла(тело); return !!м && м.где !== 'tp' && (0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(м.где); }
  const лист = узел.closest('.hud-uc-sheet');
  if (лист) return !!лист.dataset.own && (0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(лист.dataset.own);

  if (узел.closest('.hud-phone-subbody') || (узел.matches && узел.matches('.hud-uc-new-tab')) || !узел.closest('[data-phone-uid]')) return false;
  return (0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(телефонУзла(узел));
}


function можноПисать(номер, узел = null, место = null) {
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChat === false && !наСвоёмТелефоне(номер, узел, место)) { тост('info', 'Переписка', 'Переписка от лица игрока выключена в настройках.'); return false; }
  if (основа.идётОтвет()) { тост('info', 'Переписка', 'Дождитесь конца ответа модели.'); return false; }
  const последний = основа.последнийHUD();
  if (номер === null || последний < 0) { тост('info', 'Переписка', 'В чате нет HUD — писать некуда.'); return false; }
  if (номер !== последний) { тост('info', 'Переписка', 'Писать можно только в последнем HUD: следующий ответ модели продолжит переписку оттуда.'); return false; }
  return true;
}


function владелецТелефона(hud, где, данные) {
  if ((0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(где)) return игрок();
  const из = где === 'phx' ? (hud && hud.phx) : hud;
  const явно = из && из.phn && typeof из.phn === 'object' ? String(из.phn.ow || '').trim() : '';
  if (где === 'phx' && из?.ow) return String(из.ow).trim();
  if (явно && !/^(?:empty|none)$/i.test(явно)) return явно;
  const чаты = из && из.cm && typeof из.cm === 'object' ? Object.values(из.cm) : [];
  const ow = чаты.map(ч => ч && String(ч.ow || '').trim()).find(Boolean);
  if (ow) return ow;
  const ctx = основа.getStContextSafe();
  return String((где === 'phx' ? данные?.phone2?.phone?.owner : данные?.phone?.owner) || (ctx && ctx.name2) || '').trim();
}


function свойТелефон(hud, где, данные) {
  return где !== 'tp' && ((0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(где) || (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(владелецТелефона(hud, где, данные), игрок()));
}


function собеседники(место, hud, найдено, данные, номер) {
  const запись = найдено && найдено.запись;
  const pp = String((запись && запись.pp) || '').split(/[;,]/).map(s => s.trim()).filter(Boolean).filter(и => !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(и, игрок()));
  if (место.где === 'tp') return { кто: место.цель || (запись && запись.tg) || '', состав: pp.length > 1 ? pp : [] };

  if (место.рука) {
    const телефон = место.где === 'phx' ? данные?.phone2 : данные;
    const показан = телефон?.chatsMap?.[место.ключ];
    const люди = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .cL)(место.ключ, { pp: запись?.pp || показан?.participants, ms: найдено?.ms.length ? найдено.ms : показан?.messages },
      [место.рука], имя => (0,_render_phone_common_js__WEBPACK_IMPORTED_MODULE_8__  .I9)(телефон?.phone?.contacts, имя)?.настоящее || имя).filter(и => !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(и, игрок()));
    return { кто: люди.length === 1 ? люди[0] : место.ключ, состав: люди.length > 1 ? люди : [] };
  }
  if (свойТелефон(hud, место.где, данные)) {
    const телефон = место.где === 'phx' ? данные?.phone2 : данные;
    const показан = телефон?.chatsMap?.[место.ключ];
    const люди = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .cL)(место.ключ, {
      pp: запись?.pp || показан?.participants,
      ms: найдено?.ms.length ? найдено.ms : показан?.messages,
    }, место.имена?.length ? место.имена : именаМеста(место, номер),
      имя => (0,_render_phone_common_js__WEBPACK_IMPORTED_MODULE_8__  .I9)(телефон?.phone?.contacts, имя)?.настоящее || имя);
    return { кто: люди.length === 1 ? люди[0] : место.ключ, состав: люди.length > 1 ? люди : [] };
  }
  const ow = String((запись && запись.ow) || '').trim() || владелецТелефона(hud, место.где);
  return { кто: ow, состав: pp.length > 1 ? pp : [] };
}





function прежниеСтроки(номер, место) {
  const близкие = строкиПереписки(номер, место, true);
  if (близкие.length || !(0,_render_phone_depth_js__WEBPACK_IMPORTED_MODULE_24__  .hk)()) return близкие;
  return строкиПереписки(номер, место, false).slice(-Math.max(1, Number(_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.carryMaxMessages) || 60));
}
function строкиПереписки(номер, место, мелко) {
  try {
    const данные = основа.разборНомера(номер, { мелко });
    if (!данные) return [];
    if (место.где === 'tp') {
      const п = (данные.intercepts || []).find(x => x && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(String(x.target || ''), место.цель) && (!место.чат || String(x.chatName || '').trim().toLowerCase() === место.чат.toLowerCase()));
      return п && Array.isArray(п.messages) ? п.messages : [];
    }
    const карта = место.где === 'phx' ? (данные.phone2 && данные.phone2.chatsMap) : данные.chatsMap;
    const ч = карта && карта[место.ключ];
    return ч && Array.isArray(ч.messages) ? ч.messages : [];
  } catch (_) { return []; }
}



function полеИз(бар) { return бар && бар.querySelector('.hud-uc-input'); }


function очиститьПоле(поле, текст) {
  if (!поле) return;
  поле.value = текст;
  const есть = !!текст.trim();
  поле.closest('.hud-phone-input-bar')?.classList.toggle('has-text', есть);
  поле.closest('.hud-uc-field')?.classList.toggle('has-draft', есть);
  поле.style.height = '';
  поле.style.overflowY = '';
}


function полеЧата(ключ) {
  for (const бар of document.querySelectorAll('.hud-phone-input-bar[data-uc-bar]')) {
    const м = местоУзла(бар);
    if (м && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Cg)(м.где, подписьЧата(м)) === ключ) return полеИз(бар);
  }
  return null;
}


function открытьПоле(бар) {
  const поле = полеИз(бар);
  if (поле) {
    try { поле.focus({ preventScroll: true }); } catch (_) { поле.focus(); }
    try { поле.setSelectionRange(поле.value.length, поле.value.length); } catch (_) {   }
  }
  return поле;
}


function фокусПоля(поле) {
  if (!поле || !поле.isConnected) return;
  const номер = номерУзла(поле);
  const последний = основа.последнийHUD();
  if (номер === null || последний < 0 || номер === последний) return;
  поле.blur();
  можноПисать(номер, поле);
}



const цитаты = new Map();

try { const c = основа && основа.getStContextSafe ? основа.getStContextSafe() : globalThis.SillyTavern?.getContext?.(); c?.eventSource?.on?.(c.eventTypes?.CHAT_CHANGED || c.event_types?.CHAT_CHANGED, () => { цитаты.clear(); (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .yP)(); }); } catch (_) {   }


try {
  const c = основа && основа.getStContextSafe ? основа.getStContextSafe() : globalThis.SillyTavern?.getContext?.();
  const т = c?.eventTypes || c?.event_types || {};
  for (const имя of ['MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MESSAGE_SENT']) if (т[имя]) c.eventSource.on(т[имя], () => (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .yP)());

  for (const имя of ['MESSAGE_SWIPED', 'MESSAGE_DELETED', 'CHARACTER_MESSAGE_RENDERED', 'CHAT_CHANGED']) if (т[имя]) c.eventSource.on(т[имя], () => { setTimeout(() => { try { обновитьСтроки(); } catch (_) {   } }, 900); });
} catch (_) {   }
function показатьЦитату(бар, место) {
  const ц = цитаты.get((0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Cg)(место.где, подписьЧата(место)));
  let полка = бар.parentElement && бар.parentElement.querySelector(':scope > .hud-uc-quote');
  if (!ц) { if (полка) полка.remove(); return; }
  if (!полка) {
    полка = document.createElement('div');
    полка.className = 'hud-uc-quote';
    бар.before(полка);
  }
  полка.innerHTML = `<span class="hud-uc-quote-ico">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.chat}</span><span class="hud-uc-quote-body"><b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(ц.кто || 'Ответ')}</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(ц.что)}</small></span><span class="hud-uc-quote-x" data-uc="unquote" role="button" tabindex="0" aria-label="Не отвечать" title="Не отвечать">✕</span>`;
}







async function записатьСтрокиИгрока(узел, место, сообщения) {
  const номер = номерУзла(узел);
  if (!можноПисать(номер, узел, место)) return false;
  const hud = основа.hudНомера(номер);
  if (!hud) { тост('error', 'Переписка', 'HUD сообщения не разобрался — ничего не записано.'); return false; }
  const данные = основа.разборНомера(номер);
  const времяСцены = данные && данные.scene ? String(данные.scene['Время'] || '') : '';
  const найдено = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место);
  const прежние = найдено && найдено.ms.length ? [] : прежниеСтроки(номер, место);
  const { кто, состав } = собеседники(место, hud, найдено, данные, номер);
  const кому = состав.length ? (место.где === 'tp' ? место.цель : место.ключ) : кто;
  const время = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qE)(времяСцены, [...прежние, ...((найдено && найдено.ms) || [])]);
  const свой = !!место.рука || свойТелефон(hud, место.где, данные);

  for (const м of сообщения) м.когда = (0,_render_msg_feed_js__WEBPACK_IMPORTED_MODULE_11__  .bs)('|' + время, данные && данные.scene ? String(данные.scene['Дата'] || '') : '').slice(1);
  const строки = сообщения.map(м => (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dD)({ игрок: отКого(место), кому, время, м, свой, кем: кемНабрано(место) }));
  const владелец = место.где === 'tp' ? '' : владелецТелефона(hud, место.где, данные);
  try {
    await основа.записатьПереписку(номер, (h, message) => {
      const pp = свой && (место.где === 'phx' ? данные?.phone2 : данные)?.chatsMap?.[место.ключ]?.participants;
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .b7)(h, pp ? { ...место, pp } : место, строки, { прежние, владелец, игрок: отКого(место) });
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .wW)(message, { чат: подписьЧата(место), где: место.где, строки });


      if (место.где !== 'tp') (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .NE)(номер, место.где);
    }, место.тело);
  } catch (e) {
    тост('error', 'Не отправлено', String((e && e.message) || e));
    return false;
  }

  if (место.где !== 'tp') (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .NE)(номер, место.где);
  return true;
}



const пишутся = new Set();
async function отправитьТекст(бар) {
  const место = местоУзла(бар);
  const поле = полеИз(бар);
  if (!место) return;
  const занято = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Cg)(место.где, подписьЧата(место));
  if (пишутся.has(занято)) return;
  const текст = поле ? поле.value.replace(/\s*\n+\s*/g, ' ').trim() : '';
  if (!текст) { открытьПоле(бар); return; }
  const ключ = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Cg)(место.где, подписьЧата(место));
  const м = { текст };
  const ц = цитаты.get(ключ);
  if (ц) м.ответ = ц;
  пишутся.add(занято);



  const черновик = поле.value;
  (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .PQ)(ключ, '');
  цитаты.delete(ключ);
  очиститьПоле(поле, '');
  let ок = false;
  try {
    ок = await отправить(бар, место, [м]);
  } catch (e) {

    console.error('[TavernOS HUD] переписка: не отправлено', e);
    тост('error', 'Не отправлено', String((e && e.message) || e));
  } finally { пишутся.delete(занято); }
  if (ок) return;


  if (!(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .XN)(ключ)) (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .PQ)(ключ, черновик);
  if (ц && !цитаты.has(ключ)) цитаты.set(ключ, ц);

  const живое = поле.isConnected ? поле : полеЧата(ключ);
  if (живое && !живое.value.trim()) очиститьПоле(живое, черновик);
  const живойБар = живое && живое.closest('.hud-phone-input-bar[data-uc-bar]');
  if (живойБар) показатьЦитату(живойБар, местоУзла(живойБар) || место);
}


async function отправить(узел, место, сообщения) {
  if (черезPhoneST(место)) return отправитьЧерезPhoneST(узел, место, сообщения);
  const номер = номерУзла(узел);
  const печатал = !!(полеИз(узел.closest('.hud-phone-subbody')?.querySelector('.hud-phone-input-bar') || null));
  const ок = await записатьСтрокиИгрока(узел, место, сообщения);
  if (!ок) return false;
  const ключ = ключМеста(номер, место);

  if (отложено(номер, место)) обновитьСтроки();
  else запланироватьОтвет(ключ, номер, { ...место, тело: null });
  void вернутьЧат(номер, место, { поле: печатал });
  return true;
}







const черезPhoneST = (место) => !!(место && место.gp && место.где !== 'tp' && !место.рука && (0,_phone_st_link_js__WEBPACK_IMPORTED_MODULE_22__  .am)());
const МОЖНО_В_PHONE_ST = new Set(['text', 'voice', 'transfer']);
async function отправитьЧерезPhoneST(узел, место, сообщения) {
  const номер = номерУзла(узел);
  if (основа.идётОтвет()) { тост('info', 'Переписка', 'Дождитесь конца ответа модели.'); return false; }
  if (номер === null || номер !== основа.последнийHUD()) { тост('info', 'Переписка', 'Писать можно только в последнем HUD.'); return false; }
  const м = сообщения[0] || {};
  const текст = String(м.текст || '').trim();
  if (сообщения.length !== 1 || м.файл || м.что || м.опрос || м.переслано || !текст || (м.вид && !МОЖНО_В_PHONE_ST.has(м.вид))) {
    тост('info', 'Phone-ST', 'В переписки Phone-ST отсюда уходят текст и голосовые.');
    return false;
  }
  const итог = await (0,_phone_st_link_js__WEBPACK_IMPORTED_MODULE_22__  .Pw)(место.gp, текст, { голос: м.вид === 'voice' });


  if (итог && (итог.ok || итог.reason === 'failed')) return true;
  тост('info', 'Phone-ST', итог && итог.reason === 'busy' ? 'Телефон ещё ждёт прошлый ответ.' : 'Phone-ST сейчас не принимает сообщения.');
  return false;
}




const ждут = new Map();
const ПАУЗА_ДО_ОТВЕТА = 2500;

let часыСтрок = 0;
function следитьЗаСтроками() {

  if (часыСтрок || !ждут.size) return;
  часыСтрок = setInterval(() => { if (!ждут.size) { clearInterval(часыСтрок); часыСтрок = 0; } обновитьСтроки(); }, 1000);
}
function запланироватьОтвет(ключ, номер, место, { перегенерация = null, повтор = false, пауза = ПАУЗА_ДО_ОТВЕТА } = {}) {
  const было = ждут.get(ключ);
  if (было) { clearTimeout(было.таймер); if (было.отмена) было.отмена.abort(); }



  const з = { таймер: 0, отмена: null, сост: 'wait', кто: '', место, номер, чат: чатТаверны(), свайп: свайпНомера(номер), сообщение: основа.getStContextSafe()?.chat?.[номер] || null, ждалОтвета: 0, перегенерация: перегенерация || (повтор && было && было.перегенерация) || null };
  з.таймер = setTimeout(() => { void запроситьОтвет(ключ); }, пауза);
  ждут.set(ключ, з);
  обновитьСтроки();
  следитьЗаСтроками();
}


const меткаЧата = (место) => ({ чат: подписьЧата(место), где: место.где });
const отложено = (номер, место) => (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Vm)(основа.getStContextSafe()?.chat?.[номер], меткаЧата(место));
function отметитьОтложено(номер, место, да) {
  const ctx = основа.getStContextSafe();
  if (!(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .$r)(ctx?.chat?.[номер], меткаЧата(место), да)) return;

  if (основа.идётОтвет()) return;
  (0,_chat_save_js__WEBPACK_IMPORTED_MODULE_23__  .HD)(ctx).catch(e => console.warn('[TavernOS HUD] переписка: чат не сохранён', e));
}

function снятьОжидание(ключ) {
  const з = ждут.get(ключ);
  if (!з) return null;
  ждут.delete(ключ);
  clearTimeout(з.таймер);
  if (з.отмена) з.отмена.abort();
  return з;
}

function остановитьОтвет(узел) {
  const тело = узел.closest('.hud-phone-subbody[data-user-chat]');
  const место = тело && местоУзла(тело);
  const номер = номерУзла(тело);
  if (!место || номер === null) return;

  if (!снятьОжидание(ключМеста(номер, место))) return;
  отметитьОтложено(номер, место, true);
  обновитьСтроки();
}

function ответПотом(узел, да) {
  const тело = узел.closest('.hud-phone-subbody[data-user-chat]');
  const место = тело && местоУзла(тело);
  const номер = номерУзла(тело);
  if (!место || номер === null || !можноПисать(номер, узел, место)) return false;
  const ключ = ключМеста(номер, место);
  if (да) снятьОжидание(ключ);
  отметитьОтложено(номер, место, да);

  if (!да && !ждут.has(ключ)) void попроситьОтвет(ключ, номер, место);
  обновитьСтроки();
  return true;
}




async function попроситьОтвет(ключ, номер, место) {
  const hud = основа.hudНомера(номер);
  const найдено = hud && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место);
  if (!(найдено && найдено.ms.length)) {
    const прежние = прежниеСтроки(номер, место);
    if (!hud || !прежние.length) return;
    const данные = основа.разборНомера(номер);
    const владелец = место.где === 'tp' ? '' : владелецТелефона(hud, место.где, данные);
    const pp = (место.где === 'phx' ? данные?.phone2 : данные)?.chatsMap?.[место.ключ]?.participants;
    try {
      await основа.записатьПереписку(номер, (h) => { (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .b7)(h, pp && место.где !== 'tp' ? { ...место, pp } : место, [], { прежние, владелец, игрок: отКого(место) }); }, место.тело);
    } catch (e) { тост('error', 'Ответ не пришёл', String((e && e.message) || e)); return; }
    void вернутьЧат(номер, место);
  }
  if (!ждут.has(ключ)) запланироватьОтвет(ключ, номер, { ...место, тело: null }, { пауза: 250 });
}


function карточкаИПерсона(кто) {
  const ctx = основа.getStContextSafe();
  let поля = null;
  try { поля = ctx && typeof ctx.getCharacterCardFields === 'function' ? ctx.getCharacterCardFields() : null; } catch (_) { поля = null; }
  const персонаж = String((ctx && ctx.name2) || '');
  let карточка = '';
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatCard !== false && поля && персонаж && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(кто, персонаж)) {
    карточка = [поля.description, поля.personality && 'Personality: ' + поля.personality, поля.scenario && 'Scenario: ' + поля.scenario].filter(Boolean).join('\n');
  }
  const персона = _settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatPersona !== false && поля ? String(поля.persona || '') : '';
  return { карточка, персона };
}


const лимитПереписки = (ctx) => (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .tk)(_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatMaxTokens, 2048) || (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .LC)(ctx) || 2048;
const ОБОРВАЛСЯ = 'Ответ оборвался на лимите токенов. Поднять его можно в настройках HUD: «Токенов на ответ в переписке».';


function историяЧата(доНомера) {
  const n = Math.max(0, parseInt(_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatHistory ?? 6, 10) || 0);
  if (!n) return '';
  const ctx = основа.getStContextSafe();
  const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
  const out = [];
  for (let i = Math.min(доНомера, чат.length - 1); i >= 0 && out.length < n; i--) {
    const м = чат[i];
    if (!м || м.is_system) continue;
    const т = (0,_hud_block_js__WEBPACK_IMPORTED_MODULE_14__  .bV)(основа.текстСообщенияЧата(м), '').replace(/<[^>]+>/g, '').trim();
    if (!т) continue;
    out.unshift(`${м.name || (м.is_user ? игрок() : '')}: ${т}`);
  }
  return out.join('\n\n');
}





function картинкиМожно(ctx) {
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.regenProfileId) return true;
  return String((ctx && ctx.mainApi) || 'openai') === 'openai';
}

async function картинкиСнимков(снимки) {
  const out = [];
  for (const с of снимки) {
    try {
      const r = await fetch((0,_render_msg_parts_js__WEBPACK_IMPORTED_MODULE_10__  .bx)(с.файл), { cache: 'force-cache' });
      if (!r.ok) continue;
      const blob = await r.blob();
      out.push(`data:${blob.type || 'image/jpeg'};base64,${await blobВBase64(blob)}`);
    } catch (_) {   }
  }
  return out;
}

const языкПереписки = () => ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_17__  .Rn)() ? 'English' : ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_17__  .Ev)() || 'Russian'));

async function запроситьОтвет(ключ) {
  const з = ждут.get(ключ);
  if (!з) return;
  const { номер, место } = з;
  const ctx = основа.getStContextSafe();
  const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
  const сообщение = чат[номер];

  if (!сообщение || сообщение !== з.сообщение || чатТаверны() !== з.чат || свайпНомера(номер) !== з.свайп || основа.последнийHUD() !== номер) { ждут.delete(ключ); обновитьСтроки(); return; }

  if (основа.идётОтвет()) {
    if (++з.ждалОтвета > 60) { ждут.delete(ключ); обновитьСтроки(); return; }
    з.таймер = setTimeout(() => { void запроситьОтвет(ключ); }, 2000);
    return;
  }
  const свайп = сообщение.swipe_id;
  const чатВНачале = з.чат;
  const hud = основа.hudНомера(номер);
  const найдено = hud && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место);
  if (!найдено || !найдено.ms.length) { ждут.delete(ключ); обновитьСтроки(); return; }


  const перег = з.перегенерация;
  if (перег && !кончаетсяОтветом(найдено.ms, перег.ответ)) { ждут.delete(ключ); обновитьСтроки(); тост('info', 'Другой ответ', 'После этого ответа в чате уже что-то изменилось — перегенерировать нечего.'); return; }
  const ms = перег ? полноеДо(найдено.ms, перег) : найдено.ms;


  let новых = 0, живых = 0;
  const имена = (место.имена && место.имена.length) ? место.имена : именаМеста(место, номер);
  let первая = -1;
  for (let i = ms.length - 1; i >= 0 && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)((0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Ku)(ms[i]).от, имена); i--) { if (/\|\s*unread\s*$/i.test(ms[i]) && (!место.рука || /\[(?:BY|ЧУЖАЯ РУКА)\s*:/i.test(ms[i]))) { живых++; первая = i; } }
  новых = первая > -1 ? ms.length - первая : 0;
  if (!живых) { ждут.delete(ключ); обновитьСтроки(); return; }
  const данные = основа.разборНомера(номер);
  const { кто, состав } = собеседники(место, hud, найдено, данные, номер);
  if ((0,_profile_guard_js__WEBPACK_IMPORTED_MODULE_2__  .c6)('regenProfileId')) {

    if (await (0,_profile_guard_js__WEBPACK_IMPORTED_MODULE_2__  .pG)('regenProfileId')) return запроситьОтвет(ключ);

    if (ждут.get(ключ) === з) { з.сост = 'error'; з.ошибка = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_17__  .hC)('Запрос не отправлен: профиль подключения не найден. Выберите другой в настройках.'); обновитьСтроки(); }
    return;
  }
  з.кто = состав.length ? '' : кто;
  з.сост = 'typing';
  з.отмена = new AbortController();
  обновитьСтроки();
  const времяСцены = данные && данные.scene ? String(данные.scene['Время'] || '') : '';

  const { карточка, персона } = место.рука
    ? { карточка: карточкаИПерсона(кто).карточка, персона: карточкаИПерсона(место.рука).карточка }
    : карточкаИПерсона(кто);
  let снимок = '';
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatHud !== false) {
    try {
      const блок = (0,_hud_block_js__WEBPACK_IMPORTED_MODULE_14__  .kx)((0,_offload_js__WEBPACK_IMPORTED_MODULE_15__  .IP)(основа.текстСообщенияЧата(сообщение)));
      const объект = блок ? (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .lS)(блок) : null;

      if (объект && перег) { const н = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(объект, место); if (н) н.запись.ms = ms.slice(); }
      if (объект) снимок = (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .Gj)(объект, (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .kL)(объект, (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .x4)(чат, номер + 1)));

      снимок = снимок.replace(/,\s*"[^"]+"\s*:\s*(?:"<new this turn>"|\[\s*"<new this turn>"\s*\])/g, '')
        .replace(/"[^"]+"\s*:\s*(?:"<new this turn>"|\[\s*"<new this turn>"\s*\])\s*,?/g, '');
    } catch (_) { снимок = ''; }
  }
  const история = историяЧата(номер);
  let лор = '';
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatLore === true) {
    try { лор = String(await основа.buildHudLoreContext([история, ...ms.slice(-6)].join('\n')) || ''); } catch (_) { лор = ''; }
  }

  const снимки = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .mA)(ms, отКого(место));
  const картинки = снимки.length && _settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatImages !== false && картинкиМожно(ctx) ? await картинкиСнимков(снимки) : [];
  const промптС = (видно) => (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qZ)({
    игрок: отКого(место), рука: !!место.рука, кто, состав, где: место.где, свой: !!место.рука || свойТелефон(hud, место.где, данные), чат: место.где === 'tp' ? (место.цель || '') : (место.ключ || ''),
    ms, новых, время: (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qE)(времяСцены, ms), язык: языкПереписки(), карточка, персона, лор, снимок, история,
    снимков: снимки.length, видноСнимки: видно, имена,
  });
  const сообщенияЗапроса = (видно) => [{ role: 'user', content: видно && картинки.length
    ? [{ type: 'text', text: промптС(true) }, ...картинки.map(url => ({ type: 'image_url', image_url: { url, detail: 'auto' } }))]
    : промптС(false) }];

  try {
    const рег = await основа.загрузитьПерегенерацию();

    if (з.отмена.signal.aborted || ждут.get(ключ) !== з) return;
    const лимит = лимитПереписки(ctx);
    const пусто = (data, извлечь) => { try { return !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .oG)(рег.текстОтвета(data, извлечь), { игрок: имена }).строки.length; } catch (_) { return true; } };

    const пределМин = Math.max(0, Number(_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.hudRegenTimeout ?? 6) || 0);
    let молчание = 0, вышлоВремя = false;
    const живой = () => { clearTimeout(молчание); молчание = пределМин ? setTimeout(() => { вышлоВремя = true; з.отмена.abort(); }, пределМин * 60000) : 0; };
    живой();
    let текст = '', оборвался = false;
    try {
      const спросить = (видно) => рег.запросКМодели({
        stContext: ctx, сообщения: сообщенияЗапроса(видно), лимит, отмена: з.отмена, живой,
        повторЕсли: (data, извлечь) => рег.обрывПоЛимиту(data) && пусто(data, извлечь),
      });
      try {
        ({ текст, оборвался } = await спросить(картинки.length > 0));
      } catch (e) {


        if (!картинки.length || з.отмена.signal.aborted || вышлоВремя || (0,_hud_diagnostics_js__WEBPACK_IMPORTED_MODULE_0__  .AD)(e)) throw e;
        console.warn('[TavernOS HUD] переписка: с картинкой не вышло, без неё', e);
        живой();
        ({ текст, оборвался } = await спросить(false));
      }
    } catch (e) {
      if (вышлоВремя) throw new Error(`провайдер не ответил за ${пределМин} мин`);
      throw e;
    } finally { clearTimeout(молчание); }
    if (з.отмена.signal.aborted) return;
    if (ждут.get(ключ) !== з) return;
    const чатСейчас = (() => { try { return String(ctx.getCurrentChatId?.() ?? ''); } catch (_) { return ''; } })();
    if (чат[номер] !== сообщение || сообщение.swipe_id !== свайп || чатСейчас !== чатВНачале || основа.последнийHUD() !== номер) {

      ждут.delete(ключ); обновитьСтроки();
      тост('info', 'Переписка', 'Пока шёл ответ, сообщение сменилось: другой свайп, другой чат или новый ход — ответ не вписан.');
      return;
    }

    for (let i = 0; i < 60 && основа.идётОтвет(); i++) await пауза(2000);

    if (ждут.get(ключ) !== з) return;
    if (основа.последнийHUD() !== номер || чатТаверны() !== чатВНачале || сообщение.swipe_id !== свайп) {
      ждут.delete(ключ); обновитьСтроки();
      тост('info', 'Переписка', 'Пока шёл ответ, появился новый ход — ответ в прошлый HUD не вписан.');
      return;
    }

    const р = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .oG)(текст, { игрок: имена, отвечают: состав.length ? состав : [кто] });
    ждут.delete(ключ);

    if (оборвался && !р.строки.length) { обновитьСтроки(); тост('error', 'Переписка', ОБОРВАЛСЯ); return; }
    if (оборвался) тост('info', 'Переписка', ОБОРВАЛСЯ);
    if (перег && !р.строки.length) { обновитьСтроки(); тост('info', 'Другой ответ', 'Новый ответ не пришёл — оставлен прежний.'); return; }
    if (перег && !кончаетсяОтветом((0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(основа.hudНомера(номер), место)?.ms, перег.ответ)) {
      обновитьСтроки(); тост('info', 'Другой ответ', 'После этого ответа в чате уже что-то изменилось — перегенерировать нечего.'); return;
    }
    if (!р.строки.length && !р.прочитано && !р.звонок) {
      обновитьСтроки();

      if (String(текст || '').trim().length > 40) { тост('error', 'Переписка', 'Ответ модели не разобрался — отправьте ещё раз или выберите другую модель.'); return; }
      тост('info', 'Переписка', `${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(кто) || 'Собеседник'}: пока не прочитано.`);
      return;
    }

    const открытое = картыСообщения(номер).map(к => телоВКарте(к, место)).find(т => т && т.offsetParent && т.classList.contains('active')) || null;
    if (открытое && р.строки.length > 1) заранееСпрятать(открытое, р.строки.length - 1);
    const былФокус = !!(открытое && document.activeElement && открытое.contains(document.activeElement));
    await основа.записатьПереписку(номер, (h, message) => {
      const н = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(h, место);
      if (!н) throw new Error('переписка пропала из HUD — ответ не вписан');

      if (перег) {
        const потом = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Vm)(message, меткаЧата(место));
        н.запись.ms = полноеДо(н.запись.ms, перег);
        поставитьЗаписьПереписки(message, место, записьБезОтвета(записьПереписки(message, место), перег));
        забытьОтвет(message, место);
        (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .$r)(message, меткаЧата(место), потом);
      }

      const до = Array.isArray(н.запись.ms) ? н.запись.ms.map(String) : [];
      const записьДо = клон(записьПереписки(message, место));
      if (р.звонок) н.запись.ms = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Ee)(н.запись.ms, отКого(место), р.звонок);

      if (р.описанияСнимков.length) н.запись.ms = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .h4)(н.запись.ms, отКого(место), р.описанияСнимков);
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .b7)(h, место, р.строки, { игрок: отКого(место), прочитано: р.прочитано });
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .wW)(message, { чат: подписьЧата(место), где: место.где, строки: р.строки, прочитано: р.прочитано, игрок: игрок(), звонок: р.звонок, описанияСнимков: р.описанияСнимков });
      if (место.где !== 'tp' && р.строки.length) запомнитьОтвет(message, место, { до, ответ: р.строки.map(String), записьДо });
    }, открытое);
    обновитьСтроки();
    if (!р.строки.length && !р.звонок) тост('info', 'Переписка', `${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(кто) || 'Собеседник'}: прочитано, без ответа.`);
    вернутьЧат(номер, место, { поле: былФокус, тихо: !открытое }).then(т => { if (т && т.offsetParent) void показатьПоОдному(т, р.строки.length, состав.length ? '' : кто).finally(убратьЗаранее); else убратьЗаранее(); }).catch(убратьЗаранее);
  } catch (e) {
    if (з.отмена && з.отмена.signal.aborted && ждут.get(ключ) !== з) return;
    з.сост = 'error';
    з.ошибка = (0,_hud_diagnostics_js__WEBPACK_IMPORTED_MODULE_0__  .N9)(e);
    обновитьСтроки();
    if (!(e && e.name === 'AbortError')) тост('error', 'Ответ не пришёл', з.ошибка);
  }
}


function обновитьСтроки() {
  const последний = основа.последнийHUD();
  document.querySelectorAll('.hud-uc-status').forEach(у => {
    if (у.dataset.ucReveal) return;
    const тело = у.closest('.hud-phone-subbody');
    const номер = номерУзла(у);
    const место = тело && местоУзла(тело);

    if (черезPhoneST(место)) {

      const кто = тело.hasAttribute('data-chat-group') ? '' : место.ключ;
      if ((0,_phone_st_link_js__WEBPACK_IMPORTED_MODULE_22__  .UM)() === место.gp) вписатьСтроку(у, `<span class="hud-ask-typing"><i></i><i></i><i></i></span><span class="hud-uc-status-text">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(кто ? (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(кто) + ' печатает…' : 'Печатают…')}</span>`);
      else { у.hidden = true; у.innerHTML = ''; }
      у.classList.remove('is-later', 'is-live');
      return;
    }
    const найден = место && номер !== null ? ждут.get(ключМеста(номер, место)) : null;

    const з = найден && найден.чат === чатТаверны() && найден.сообщение === основа.getStContextSafe()?.chat?.[номер] && найден.свайп === свайпНомера(номер) ? найден : null;

    спрятатьПрежний(тело, з && з.перегенерация && з.сост !== 'error' ? з.перегенерация.ответ.length : 0);
    const потом = !з && место && номер !== null && номер === последний && отложено(номер, место);
    const раньше = !з && !потом && номер === последний && !!у.dataset.ucUnread;
    у.classList.toggle('is-later', !!(потом || раньше));

    у.classList.toggle('is-live', !!(потом || раньше));
    if (потом || раньше) { вписатьСтроку(у, (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .r$)(раньше)); return; }
    if (!з || (з.сост === 'wait' && з.перегенерация)) { у.hidden = true; у.innerHTML = ''; return; }
    const отмена = з.перегенерация ? `<button type="button" class="hud-uc-retry hud-uc-regen-undo" data-uc="regen-cancel" title="Вернуть прежний ответ">Отменить</button>` : '';
    const стоп = отмена || КНОПКА_СТОП;
    вписатьСтроку(у, з.сост === 'wait'
      ? `<span class="hud-uc-status-text">Ждём ответ</span>${стоп}`
      : з.сост === 'typing'
      ? `<span class="hud-ask-typing"><i></i><i></i><i></i></span><span class="hud-uc-status-text">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(з.кто ? (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(з.кто) + ' печатает…' : 'Печатают…')}</span>${стоп}`
      : `<span class="hud-uc-status-text">Ответ не пришёл</span><button type="button" class="hud-uc-retry" data-uc="retry">Повторить</button>${отмена || '<button type="button" class="hud-uc-retry hud-uc-regen-undo" data-uc="reply-stop" title="Не отвечать сейчас: сообщение останется непрочитанным">Потом</button>'}`);
  });
}
const КНОПКА_СТОП = '<button type="button" class="hud-uc-retry hud-uc-stop" data-uc="reply-stop" title="Не отвечать сейчас: сообщение останется непрочитанным"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="hud-uc-stop-ring" cx="12" cy="12" r="9.5"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5"/></svg><span>Стоп</span></button>';




const вписано = new WeakMap();
function вписатьСтроку(у, html) {
  у.hidden = false;
  if (вписано.get(у) === html && у.firstChild) return;
  у.innerHTML = html;
  вписано.set(у, html);
}



function картыСообщения(номер) {
  return [...document.querySelectorAll(`#chat .mes[mesid="${номер}"] .hud-os-card, .hud-side-mes[mesid="${номер}"] .hud-os-card`)];
}


function картаПереписки(номер) {
  const карты = картыСообщения(номер);
  return карты.find(к => к.isConnected && к.closest('.hud-pf.is-open') && к.querySelector('.hud-tab[data-tab-id="phone"]'))
    || карты.find(к => к.isConnected && !к.closest('.hud-side-mes')) || карты[0];
}
function телоВКарте(карта, место) {
  return [...карта.querySelectorAll('.hud-phone-subbody[data-user-chat]')].find(т => {
    const м = местоУзла(т);
    if (!м || м.где !== место.где) return false;
    if (м.где === 'tp') return (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(м.цель, место.цель) && (!место.чат || !м.чат || м.чат === место.чат);
    return м.ключ === место.ключ || м.ключ.toLowerCase() === String(место.ключ).toLowerCase();
  }) || null;
}


async function открытьЧат(карта, место) {
  for (let i = 0; i < 30; i++) {
    const тело = телоВКарте(карта, место);
    if (тело && тело.offsetParent && тело.classList.contains('active')) return тело;
    if (место.где === 'tp') {
      const вкладка = карта.querySelector('.hud-tab[data-tab-id="intercepts"]');
      if (вкладка && !вкладка.classList.contains('active')) { вкладка.click(); await пауза(80); continue; }
      if (тело) { const ярлык = карта.querySelector(`.hud-phone-subtab[data-subtarget="${CSS.escape(тело.id)}"]`); if (ярлык) ярлык.click(); }
    } else {
      const uidТел = место.где === 'phx' ? 'phone2-' : 'phone-';
      const вкладка = [...карта.querySelectorAll('.hud-tab[data-tab-id="phone"]')].find(т => String(т.dataset.target || '').startsWith('content-' + uidТел));
      if (вкладка && !вкладка.classList.contains('active')) { вкладка.click(); await пауза(80); continue; }
      if (тело) {
        const эмулятор = тело.closest('.hud-phone-emulator');
        if (эмулятор) эмулятор.classList.add('unlocked');
        const вид = тело.closest('.hud-phone-app-view');
        if (вид && !вид.classList.contains('active')) { эмулятор?.querySelector('.hud-phone-app[data-phone-app="messages"]')?.click(); await пауза(60); continue; }
        const ряд = карта.querySelector(`.hud-phone-chat-row[data-chat-target="${CSS.escape(тело.id)}"]`);
        if (ряд) ряд.click();
      }
    }
    await пауза(100);
  }
  return телоВКарте(карта, место);
}

async function вернутьЧат(номер, место, { поле = false, тихо = false } = {}) {

  for (let i = 0; i < 40; i++) {
    await пауза(i < 5 ? 60 : 120);
    const карта = картаПереписки(номер);
    if (!карта || !карта.querySelector('.hud-tab')) continue;


    const открыто = тихо ? телоВКарте(карта, место) : await открытьЧат(карта, место);
    if (!открыто) return null;
    const лента = открыто.querySelector('.hud-phone-chat-area');
    if (лента && (!тихо || лента.scrollHeight - лента.scrollTop - лента.clientHeight < 200)) лента.scrollTop = лента.scrollHeight;
    const бар = открыто.querySelector('.hud-phone-input-bar[data-uc-bar]');
    if (бар) {
      показатьЦитату(бар, местоУзла(бар) || место);
      if (поле) открытьПоле(бар);
    }
    обновитьСтроки();
    return открыто;
  }
  return null;
}










const клон = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const объектЛи = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const подЧат = (з, место) => з && з.чат === подписьЧата(место) && з.где === место.где;


function вСвайп(message, поле) {
  const свайп = Array.isArray(message.swipe_info) && Number.isInteger(message.swipe_id) ? message.swipe_info[message.swipe_id] : null;
  if (!объектЛи(свайп)) return;
  if (!объектЛи(свайп.extra)) свайп.extra = {};
  if (message.extra[поле] === undefined) delete свайп.extra[поле]; else свайп.extra[поле] = message.extra[поле];
}

function записьПереписки(message, место) {
  const все = message && объектЛи(message.extra) && Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : [];
  return все.find(з => подЧат(з, место));
}

function записьОтвета(message, место) {
  const все = message && объектЛи(message.extra) && Array.isArray(message.extra.hud_uc_regen) ? message.extra.hud_uc_regen : [];
  return все.find(з => подЧат(з, место)) || null;
}
function запомнитьОтвет(message, место, { до, ответ, записьДо }) {
  if (!message) return;
  if (!объектЛи(message.extra)) message.extra = {};
  const все = (Array.isArray(message.extra.hud_uc_regen) ? message.extra.hud_uc_regen : []).filter(з => !подЧат(з, место));
  все.push({ чат: подписьЧата(место), где: место.где, до: до.slice(-60), ответ, записьДо });
  message.extra.hud_uc_regen = все.slice(-6);
  вСвайп(message, 'hud_uc_regen');
}
function забытьОтвет(message, место) {
  if (!message || !объектЛи(message.extra) || !Array.isArray(message.extra.hud_uc_regen)) return;
  message.extra.hud_uc_regen = message.extra.hud_uc_regen.filter(з => !подЧат(з, место));
  if (!message.extra.hud_uc_regen.length) delete message.extra.hud_uc_regen;
  вСвайп(message, 'hud_uc_regen');
}

function поставитьЗаписьПереписки(message, место, запись) {
  if (!объектЛи(message.extra)) message.extra = {};
  const все = (Array.isArray(message.extra.hud_user_chat) ? message.extra.hud_user_chat : []).filter(з => !подЧат(з, место));
  if (запись) все.push(клон(запись));
  if (все.length) message.extra.hud_user_chat = все; else delete message.extra.hud_user_chat;
  вСвайп(message, 'hud_user_chat');
}

const сутьСтроки = (s) => { const t = String(s || ''); const i = t.indexOf(':'); return (i >= 0 ? t.slice(i + 1) : t).split('|')[0].replace(/\s+/g, ' ').trim(); };

function кончаетсяОтветом(ms, ответ) {
  if (!Array.isArray(ms) || !Array.isArray(ответ) || !ответ.length || ms.length < ответ.length) return false;
  const хвост = ms.slice(-ответ.length);
  return хвост.every((s, i) => сутьСтроки(s) === сутьСтроки(ответ[i]));
}

async function перегенерировать(узел) {
  const тело = узел.closest('.hud-phone-subbody[data-user-chat]');
  const место = тело && местоУзла(тело);
  const номер = номерУзла(тело);
  if (!место || место.где === 'tp' || !можноПисать(номер, тело, место)) return;
  const ключ = ключМеста(номер, место);
  if (ждут.has(ключ)) return;
  const сообщение = основа.getStContextSafe()?.chat?.[номер];
  const запись = записьОтвета(сообщение, место);
  const hud = основа.hudНомера(номер);
  const найдено = hud && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место);
  if (!запись || !Array.isArray(запись.до) || !найдено || !кончаетсяОтветом(найдено.ms, запись.ответ)) { тост('info', 'Другой ответ', 'После этого ответа в чате уже что-то изменилось — перегенерировать нечего.'); return; }


  запланироватьОтвет(ключ, номер, { ...место, тело: null }, { перегенерация: { до: запись.до.map(String), ответ: запись.ответ.map(String), записьДо: клон(запись.записьДо) }, пауза: 250 });
}






function полноеДо(ms, рег) {
  const сейчас = Array.isArray(ms) ? ms.map(String) : [];
  const ответ = Array.isArray(рег && рег.ответ) ? рег.ответ.length : 0;
  const без = сейчас.slice(0, Math.max(0, сейчас.length - ответ));
  const до = Array.isArray(рег && рег.до) ? рег.до.map(String) : [];
  for (let i = 1; i <= Math.min(без.length, до.length); i++) {
    const с = без[без.length - i], д = до[до.length - i];
    if (сутьСтроки(с) !== сутьСтроки(д)) break;
    if (/\|\s*unread\s*$/i.test(д) && /\|\s*read\s*$/i.test(с)) без[без.length - i] = с.replace(/\|\s*read\s*$/i, '| Unread');
  }
  return без;
}

function записьБезОтвета(сейчас, рег) {
  const прежняя = рег && рег.записьДо;
  if (!объектЛи(сейчас) || !Array.isArray(сейчас.строки) || !кончаетсяОтветом(сейчас.строки, рег.ответ)) return клон(прежняя) || null;
  if (!объектЛи(прежняя)) return null;
  return { ...клон(прежняя), строки: полноеДо(сейчас.строки, { до: Array.isArray(прежняя.строки) ? прежняя.строки : [], ответ: рег.ответ }) };
}


function спрятатьПрежний(тело, сколько) {
  const лента = тело && тело.querySelector('.hud-phone-chat-area');
  if (!лента) return;
  тело.classList.toggle('hud-uc-regen-wait', сколько > 0);
  const ряды = [...лента.children].filter(у => у.matches('.hud-msg-wrapper, .hud-call-row, .hud-offscreen'));
  const прятать = new Set(сколько > 0 ? ряды.slice(-сколько) : []);
  for (const р of ряды) р.classList.toggle('hud-uc-regen-old', прятать.has(р));
}

function отменитьПерегенерацию(узел) {
  const тело = узел.closest('.hud-phone-subbody[data-user-chat]');
  const место = тело && местоУзла(тело);
  const номер = номерУзла(тело);
  if (!место || номер === null) return;
  const ключ = ключМеста(номер, место);
  const з = ждут.get(ключ);
  if (!з || !з.перегенерация) return;


  ждут.delete(ключ);
  clearTimeout(з.таймер);
  if (з.отмена) з.отмена.abort();
  обновитьСтроки();
  тост('info', 'Другой ответ', 'Отменено — прежний ответ на месте.');
}






const ДЕРЖАТЬ = 'hud-uc-hold';


let заранее = null;
function заранееСпрятать(тело, сколько) {
  убратьЗаранее();
  const выбор = тело.dataset.ucWhere === 'tp'
    ? `.hud-phone-subbody[data-uc-where="tp"][data-uc-target="${CSS.escape(тело.dataset.ucTarget || '')}"]`
    : `.hud-phone-subbody[data-user-chat][data-chat-key="${CSS.escape(тело.dataset.chatKey || '')}"]`;
  const стиль = document.createElement('style');
  стиль.textContent = `${выбор} .hud-phone-chat-area > :nth-last-child(-n+${Math.max(1, сколько)}) { display: none !important; }`;
  document.head.appendChild(стиль);
  заранее = { стиль, таймер: setTimeout(убратьЗаранее, 6000) };
}
function убратьЗаранее() { if (!заранее) return; clearTimeout(заранее.таймер); заранее.стиль.remove(); заранее = null; }
async function показатьПоОдному(тело, сколько, кто) {
  if (!тело || !тело.isConnected || сколько < 2) return;
  const лента = тело.querySelector('.hud-phone-chat-area');
  const статус = тело.querySelector('.hud-uc-status');
  if (!лента || !статус) return;
  const ряды = [...лента.children].filter(у => у.matches('.hud-msg-wrapper, .hud-call-row, .hud-offscreen')).slice(-сколько);
  if (ряды.length < 2) return;

  ряды.slice(1).forEach(р => р.classList.add(ДЕРЖАТЬ));
  убратьЗаранее();
  статус.dataset.ucReveal = '1';
  const вниз = () => { лента.scrollTop = лента.scrollHeight; };
  вниз();
  for (const р of ряды.slice(1)) {
    if (!р.isConnected) return;
    статус.hidden = false;
    вписано.delete(статус);
    статус.innerHTML = `<span class="hud-ask-typing"><i></i><i></i><i></i></span><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(кто ? (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(кто) + ' печатает…' : 'Печатают…')}</span>`;

    const длина = (р.querySelector('.hud-msg-text, .hud-voice-text')?.textContent || '').length;
    await пауза(Math.max(700, Math.min(2400, 300 + длина * 40)));
    if (!р.isConnected) return;
    р.classList.remove(ДЕРЖАТЬ);
    вниз();
  }
  delete статус.dataset.ucReveal;
  статус.hidden = true;
  статус.innerHTML = '';
}


function собеседникТела(место) {
  const номер = номерУзла(место.тело);
  const hud = основа.hudНомера(номер);
  return собеседники(место, hud, (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место), основа.разборНомера(номер), номер).кто;
}





function закрытьЛисты(корень = document) { корень.querySelectorAll('.hud-uc-sheet').forEach(л => { л.__отменитьФото?.(); л.remove(); }); }

function убратьЛист(л, мс = 220) {
  if (!л || л.classList.contains('is-closing')) return;
  л.__отменитьФото?.();
  л.__сберечьФото?.();
  л.classList.add('is-closing');
  setTimeout(() => л.remove(), мс);
}

function лист(тело, html) {
  закрытьЛисты();
  const л = document.createElement('div');
  л.className = 'hud-uc-sheet';
  л.innerHTML = `<div class="hud-uc-sheet-box">${html}</div>`;

  if (getComputedStyle(тело).position === 'static') тело.classList.add('hud-uc-host');
  тело.appendChild(л);
  л.addEventListener('click', (e) => { if (e.target === л) убратьЛист(л); });
  л.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') убратьЛист(л); });
  for (const тип of ['keyup', 'keypress']) л.addEventListener(тип, (e) => e.stopPropagation());
  const первое = л.querySelector('textarea, input');
  if (первое) setTimeout(() => { try { первое.focus({ preventScroll: true }); } catch (_) {} }, 30);
  return л;
}

const ВИДЫ = [
  ['voice', 'mic', 'Голосовое'], ['photo', 'image', 'Фото'], ['video', 'video', 'Видео'], ['call', 'handset', 'Звонок'], ['poll', 'people', 'Опрос'], ['transfer', 'card', 'Деньги'],
];


function валютаМеста(место, номер) {
  if (номер === null) return '';
  const д = основа.разборНомера(номер);
  const кош = место && место.где === 'phx' ? д && д.phone2 && д.phone2.phone && д.phone2.phone.wallet : д && д.phone && д.phone.wallet;
  const в = String((кош && кош.currency) || '').trim();
  return /^(?:empty|none|unknown)?$/i.test(в) ? '' : в;
}

function открытьВложения(бар) {
  const место = местоУзла(бар);
  if (!место || !можноПисать(номерУзла(бар), бар, место)) return;
  const группа = !!место.тело.dataset.chatGroup || место.тело.querySelector('.hud-phone-chat-area.is-group');
  const кнопки = ВИДЫ.filter(([в]) => (в !== 'poll' || группа) && ((в !== 'call' && в !== 'transfer') || !группа) && (в !== 'transfer' || (0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_3__  .V_)(_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0, 'ui.xfer.kind'))).map(([в, ико, подпись]) =>
    `<button type="button" class="hud-uc-kind" data-uc="kind" data-kind="${в}"><span>${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p[ико] || ''}</span><small>${подпись}</small></button>`).join('');
  лист(место.тело, `<div class="hud-uc-sheet-title">Отправить</div><div class="hud-uc-kinds">${кнопки}</div>${(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .zY)(отложено(номерУзла(бар), место))}`);
}

function формаВида(узел, вид) {
  const место = местоУзла(узел);
  if (!место) return;
  const кому = вид === 'call' || вид === 'transfer' ? собеседникТела(место) : '';
  const валюта = вид === 'transfer' ? валютаМеста(место, номерУзла(узел)) : '';
  const поля = {
    voice: `<label>Что говоришь голосом<textarea class="hud-uc-f" data-f="текст" rows="3" placeholder="Слова голосового — модель их «услышит»"></textarea></label>`,
    photo: `<div class="hud-uc-seg" role="tablist">
        <button type="button" class="is-on" data-uc="photo-mode" data-mode="desc">Описание</button>
        <button type="button" data-uc="photo-mode" data-mode="file">Своя картинка</button>
      </div>
      <label>Что на снимке<textarea class="hud-uc-f" data-f="что" rows="2" placeholder="Селфи у окна"></textarea></label>
      <button type="button" class="hud-uc-pick-btn" data-phone-generate>Сгенерировать</button>
      <button type="button" data-uc="shot-options" aria-haspopup="dialog">Детали кадра</button><small role="status" data-phone-gen-status></small>
      <div class="hud-uc-mode" data-mode="file" hidden>
        <label class="hud-uc-pick"><input type="file" class="hud-uc-file" accept="image/png,image/jpeg,image/webp,image/gif"><span class="hud-uc-pick-btn">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.image}<span>Выбрать картинку</span></span></label>
        <div class="hud-uc-preview" hidden><img alt=""></div>
        <label>Кто или что на фото<input class="hud-uc-f" data-f="кто" placeholder="Необязательно — например: это я"></label>
      </div>
      <label>Подпись<input class="hud-uc-f" data-f="текст" placeholder="Необязательно"></label>`,
    video: `<label>Что в кадре<textarea class="hud-uc-f" data-f="что" rows="2" placeholder="Снимаю дождь с балкона"></textarea></label><label>Подпись<input class="hud-uc-f" data-f="текст" placeholder="Необязательно"></label>`,
    call: `<p class="hud-uc-sheet-note">Кому: ${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(кому || 'собеседнику')}. Возьмёт ли трубку, решит модель.</p><label>Что хочешь сказать<textarea class="hud-uc-f" data-f="тема" rows="2" placeholder="Необязательно — например: жду у ворот, замёрзла"></textarea></label><p class="hud-uc-sheet-note">«Позвонить» — модель сразу пишет короткий разговор. «Живой звонок» — говоришь сама, реплика за репликой.</p>`,
    transfer: `<p class="hud-uc-sheet-note">Кому: ${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(кому || 'собеседнику')}. Деньги придут сразу: в «Быте» видно, модель запишет перевод в кошелёк.</p><div class="hud-uc-row"><label>Сколько<input class="hud-uc-f" data-f="сумма" inputmode="decimal" placeholder="500"></label><label class="is-short">Валюта<input class="hud-uc-f" data-f="валюта" value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(валюта)}" placeholder="₽"></label></div><label>Комментарий к переводу<input class="hud-uc-f" data-f="текст" placeholder="Необязательно — например: на такси"></label>`,
    poll: `<label>Вопрос<input class="hud-uc-f" data-f="вопрос" placeholder="Куда идём в субботу?"></label><label>Варианты, каждый с новой строки<textarea class="hud-uc-f" data-f="варианты" rows="3"></textarea></label>`,
  }[вид];
  if (!поля) return;
  const заголовок = (ВИДЫ.find(([в]) => в === вид) || [])[2] || '';
  const л = лист(место.тело, `<div class="hud-uc-sheet-title">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p[(ВИДЫ.find(([в]) => в === вид) || [])[1]] || ''} ${заголовок}</div>${поля}
    <div class="hud-uc-sheet-btns${вид === 'call' ? ' is-call' : ''}"><button type="button" class="hud-uc-cancel" data-uc="sheet-close">Отмена</button><button type="button" class="hud-uc-go" data-uc="kind-send" data-kind="${вид}">${вид === 'call' ? 'Позвонить' : 'Отправить'}</button>${вид === 'call' ? '<button type="button" class="hud-uc-go is-live" data-uc="kind-send" data-kind="call" data-live="1">Живой звонок</button>' : ''}</div>`);
  if (вид === 'photo') {
    л.dataset.mode = 'desc';
    л.dataset.shotAuthor = отКого(место);
    const файл = л.querySelector('.hud-uc-file');
    файл.addEventListener('change', (e) => { л.__сжатие = выбранаКартинка(л, e.target.files && e.target.files[0]); });

    const сберегать = (снимок) => { л.__сберечьФото = () => {
      if (!л.__снимок?.создан) return;
      готовыйСнимок = снимок;
      тост('info', 'Фото', 'Снимок сохранён. Откройте «+» → «Фото» — он подставится сам.');
    }; };
    const ждёт = готовыйСнимок;
    if (ждёт && ждёт.мета === метаСейчас() && ждёт.автор === отКого(место)) {
      готовыйСнимок = null;
      сберегать(ждёт);
      л.__сжатие = подставитьСнимок(л, ждёт.снимок, ждёт.описание);
    }
    л.querySelector('[data-phone-generate]').addEventListener('click', async () => {
      const автор = отКого(место);
      const описание = л.querySelector('[data-f="что"]').value.trim() || л.querySelector('[data-f="кто"]').value.trim();
      const отправить = л.querySelector('[data-uc="kind-send"]');
      if (отправить.disabled) return;
      файл.disabled = отправить.disabled = true;
      try {
        await (0,_phone_image_gen_js__WEBPACK_IMPORTED_MODULE_4__  .wf)(л, { автор, описание, игрок: (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(автор, игрок()), сообщение: true }, async снимок => {

          if (!л.isConnected) {
            готовыйСнимок = { мета: метаСейчас(), автор, снимок, описание };
            тост('info', 'Фото', 'Снимок готов. Откройте «+» → «Фото» — он подставится сам.');
            return;
          }
          await подставитьСнимок(л, снимок, описание);
          сберегать({ мета: метаСейчас(), автор, снимок, описание });
        });
      } finally { файл.disabled = отправить.disabled = false; }
    });
  }
}



const ДО_ПИКСЕЛЕЙ = 1280;
const blobВBase64 = (blob) => new Promise((готово, сбой) => {
  const ч = new FileReader();
  ч.onload = () => готово(String(ч.result || '').replace(/^data:[^,]*,/, ''));
  ч.onerror = () => сбой(ч.error || new Error('файл не прочитан'));
  ч.readAsDataURL(blob);
});







async function сжатьКартинку(файл, { анимация = true } = {}) {
  if (!файл || !/^image\//.test(файл.type)) throw new Error('это не картинка');
  if (файл.size > 25 * 1024 * 1024) throw new Error('картинка больше 25 МБ');
  if (анимация && файл.type === 'image/gif' && файл.size <= 3 * 1024 * 1024) {
    return { base64: await blobВBase64(файл), расширение: 'gif', тип: 'image/gif' };
  }
  const адрес = URL.createObjectURL(файл);
  try {
    const кадр = await new Promise((готово, сбой) => { const и = new Image(); и.onload = () => готово(и); и.onerror = () => сбой(new Error('картинка не открылась')); и.src = адрес; });
    const м = Math.min(1, ДО_ПИКСЕЛЕЙ / Math.max(кадр.naturalWidth || 1, кадр.naturalHeight || 1));
    const холст = document.createElement('canvas');
    холст.width = Math.max(1, Math.round(кадр.naturalWidth * м));
    холст.height = Math.max(1, Math.round(кадр.naturalHeight * м));
    const г = холст.getContext('2d');
    г.fillStyle = '#fff'; г.fillRect(0, 0, холст.width, холст.height);
    г.drawImage(кадр, 0, 0, холст.width, холст.height);
    const blob = await new Promise(r => холст.toBlob(r, 'image/jpeg', 0.85));
    if (!blob) throw new Error('картинка не сжалась');
    return { base64: await blobВBase64(blob), расширение: 'jpg', тип: 'image/jpeg' };
  } finally { URL.revokeObjectURL(адрес); }
}

let готовыйСнимок = null;
const метаСейчас = () => { const ctx = основа.getStContextSafe(); return (ctx?.chatMetadata ?? ctx?.chat_metadata) || null; };
async function подставитьСнимок(л, снимок, описание) {
  await л.__сжатие;
  if (!await выбранаКартинка(л, снимок, { анимация: false })) return false;
  режимФото(л.querySelector('[data-uc="photo-mode"][data-mode="file"]'));
  const подпись = л.querySelector('[data-f="кто"]');
  if (подпись && !подпись.value.trim()) подпись.value = описание;
  л.__снимок.создан = true;
  return true;
}
async function выбранаКартинка(л, файл, настройки) {
  if (!л || !файл) return;
  try {
    const к = await сжатьКартинку(файл, настройки);
    л.__снимок = к;
    const просмотр = л.querySelector('.hud-uc-preview');
    if (просмотр) { просмотр.hidden = false; просмотр.querySelector('img').src = `data:${к.тип};base64,${к.base64}`; }
    const кнопка = л.querySelector('.hud-uc-pick-btn span');
    if (кнопка) кнопка.textContent = 'Другая картинка';
    return true;
  } catch (e) { тост('error', 'Фото', String((e && e.message) || e)); }
}

async function загрузитьСнимок(к) {
  const ctx = основа.getStContextSafe();
  const заголовки = ctx && typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' };
  const имя = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Mk)(к.расширение);
  const r = await fetch('/api/files/upload', { method: 'POST', headers: заголовки, body: JSON.stringify({ name: имя, data: к.base64 }) });
  if (!r.ok) throw new Error('файл не сохранился (' + r.status + ')');
  return имя;
}



const вРаботеФото = new Set();

const телефонСнимка = (узел) => узел?.closest('.hud-phone-emulator[data-phone-owner]') || null;
const записьСнимка = (форма, описание, файл) => ({
  id: форма.dataset.shotKey, файл, описание, подпись: форма.dataset.shotCap || '', от: форма.dataset.shotFrom || '', время: форма.dataset.shotTime || '',
});
function снимокВГалерею(кнопка) {
  const форма = кнопка.closest('.hud-message-photo-action'), телефон = телефонСнимка(форма);
  const плитка = форма?.parentElement.querySelector('.hud-msg-photo');
  const ctx = основа.getStContextSafe(), мета = метаСейчас();
  менюСнимка(null);
  if (!телефон || !плитка || !(0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .nr)(мета, { владелец: телефон.dataset.phoneOwner, ...записьСнимка(форма, плитка.dataset.mediaDesc, (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .Am)(плитка.dataset.mediaSrc)) })) return;
  void (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx);
  (0,_render_phone_extra_js__WEBPACK_IMPORTED_MODULE_12__  .pK)();
  тост('success', 'Галерея', 'Снимок сохранён в галерее этого телефона.');
}

let закрытьМенюСнимка = null;
function менюСнимка(кнопка) {
  const была = кнопка?.getAttribute('aria-expanded') === 'true';
  закрытьМенюСнимка?.();
  if (!кнопка || была) return;
  const форма = кнопка.closest('.hud-message-photo-action');
  const телефон = телефонСнимка(форма), вГалерею = форма.querySelector('[data-uc="shot-to-gallery"]');
  const адрес = форма.parentElement.querySelector('.hud-msg-photo.has-img')?.dataset.mediaSrc || '', прежняя = форма.querySelector('[data-uc="shot-prev"]'), скачать = форма.querySelector('[data-uc="shot-save"]');

  if (прежняя) прежняя.hidden = !адрес || вРаботеФото.has(форма.dataset.shotKey) || !(0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .wc)(форма.dataset.shotKey).some(ф => ф !== (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .Am)(адрес));
  if (скачать) скачать.hidden = !(0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .Am)(адрес);
  if (вГалерею) вГалерею.hidden = !телефон?.querySelector('[data-phone-view="gallery"]') || !форма.parentElement.querySelector('.hud-msg-photo.has-img') || (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .c3)(телефон.dataset.phoneOwner, форма.dataset.shotKey);
  const мимо = (e) => {
    if (e.type === 'keydown' ? e.key !== 'Escape' : форма.contains(e.target)) return;
    if (e.type === 'keydown') { e.stopPropagation(); кнопка.focus({ preventScroll: true }); }
    закрытьМенюСнимка?.();
  };
  закрытьМенюСнимка = () => {
    закрытьМенюСнимка = null;
    форма.classList.remove('is-open');
    кнопка.setAttribute('aria-expanded', 'false');
    for (const тип of ['pointerdown', 'keydown']) document.removeEventListener(тип, мимо, true);
  };
  форма.classList.add('is-open');
  кнопка.setAttribute('aria-expanded', 'true');
  for (const тип of ['pointerdown', 'keydown']) document.addEventListener(тип, мимо, true);
}

function показатьКартинку(ключ, имя, описание) {
  for (const блок of document.querySelectorAll(`.hud-message-photo-action[data-shot-key="${ключ}"]`)) {
    const фото = блок.parentElement.querySelector('.hud-msg-photo');
    if (!фото) continue;
    const img = фото.querySelector('img') || document.createElement('img');
    img.className = 'hud-msg-photo-img';
    img.alt = описание;
    img.src = фото.dataset.mediaSrc = (0,_render_msg_parts_js__WEBPACK_IMPORTED_MODULE_10__  .bx)(имя);
    if (!img.parentNode) фото.querySelector('.hud-msg-photo-frame').after(img);
    фото.classList.add('has-img');
    if (фото.dataset.media === 'photo') фото.title = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_17__  .hC)('Открыть во весь экран');
    блок.querySelector('[data-phone-generate] span').textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_17__  .hC)('Сгенерировать заново');
    const стрелки = блок.querySelector('[data-uc="shot-again"]');
    if (стрелки) стрелки.hidden = !(0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .Dl)(метаСейчас(), (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .HP)(ключ));
  }
}

function прежняяКартинка(кнопка) {
  const форма = кнопка.closest('.hud-message-photo-action'), ключ = форма?.dataset.shotKey;
  const ctx = основа.getStContextSafe(), мета = метаСейчас();
  менюСнимка(null);
  if (!мета || !ключ || вРаботеФото.has(ключ)) return;
  const имя = (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .H9)(мета, ключ, мета.tavernosMessagePhotos?.[ключ]);
  if (!имя) return;
  (мета.tavernosMessagePhotos ??= {})[ключ] = имя;
  (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .JT)(мета, ключ, имя);
  (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .Qy)(мета, (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .HP)(ключ), имя);
  void (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx);
  показатьКартинку(ключ, имя, форма.parentElement.querySelector('.hud-msg-photo')?.dataset.mediaDesc || '');
  (0,_render_phone_extra_js__WEBPACK_IMPORTED_MODULE_12__  .pK)();
}

async function фотоИзПереписки(кнопка, повтор = false) {
  const форма = кнопка.closest('.hud-message-photo-action');
  const плитка = форма?.parentElement.querySelector('.hud-msg-photo');
  const ключ = форма?.dataset.shotKey;
  const ctx = основа.getStContextSafe();
  const мета = ctx?.chatMetadata ?? ctx?.chat_metadata;
  if (!мета || !плитка || !форма.isConnected || !/^[a-z0-9]+-[a-z0-9]+-\d+$/.test(ключ) || вРаботеФото.has(ключ)) return;
  const автор = форма.dataset.shotAuthor;
  const описание = плитка.dataset.mediaDesc;

  const телефон = телефонСнимка(форма), владелец = телефон?.dataset.phoneOwner;


  const актуально = () => {
    const сейчас = основа.getStContextSafe();
    return (сейчас?.chatMetadata ?? сейчас?.chat_metadata) === мета;
  };
  вРаботеФото.add(ключ);
  try {
    await (0,_phone_image_gen_js__WEBPACK_IMPORTED_MODULE_4__  .wf)(форма, { автор, описание, повтор, игрок: (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(автор, игрок()), сообщение: true, видео: плитка.dataset.media === 'video' }, async файл => {
      const сжатое = await сжатьКартинку(файл, { анимация: false });
      if (!актуально()) return;
      const имя = await загрузитьСнимок(сжатое);
      if (!актуально()) return;
      мета.tavernosMessagePhotos ??= {};
      (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .LH)(мета, ключ, мета.tavernosMessagePhotos[ключ]);
      мета.tavernosMessagePhotos[ключ] = имя;
      (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .y_)(мета, (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .HP)(ключ), имя);
      if (телефон) { (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .nr)(мета, { владелец, ...записьСнимка(форма, описание, имя) }); (0,_render_phone_extra_js__WEBPACK_IMPORTED_MODULE_12__  .pK)(); }
      await (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx);
      if (!актуально()) return;
      показатьКартинку(ключ, имя, описание);
    });
  } finally { вРаботеФото.delete(ключ); }
}
function режимФото(кнопка) {
  const л = кнопка.closest('.hud-uc-sheet');
  if (!л) return;
  const режим = кнопка.dataset.mode === 'file' ? 'file' : 'desc';
  л.dataset.mode = режим;
  л.querySelectorAll('[data-uc="photo-mode"]').forEach(б => б.classList.toggle('is-on', б === кнопка));
  л.querySelectorAll('.hud-uc-mode').forEach(б => { б.hidden = б.dataset.mode !== режим; });
}

async function отправитьВид(кнопка) {
  const место = местоУзла(кнопка);
  const л = кнопка.closest('.hud-uc-sheet');
  if (!место || !л) return;
  const вид = кнопка.dataset.kind;
  if (черезPhoneST(место) && !МОЖНО_В_PHONE_ST.has(вид)) { тост('info', 'Phone-ST', 'В переписки Phone-ST отсюда уходят текст и голосовые.'); return; }
  const з = {};
  л.querySelectorAll('.hud-uc-f').forEach(п => { з[п.dataset.f] = String(п.value || '').trim(); });
  const м = { вид };

  if (вид === 'call') { убратьЛист(л, 480); void начатьЗвонок(место, кнопка.dataset.live ? { живой: true } : { тема: з.тема || '' }); return; }
  if (вид === 'voice') { if (!з.текст) return; м.текст = з.текст; }
  if (вид === 'photo' && л.dataset.mode === 'file') {

    if (л.__сжатие) { try { await л.__сжатие; } catch (_) {   } }
    if (!л.__снимок) { тост('info', 'Фото', 'Выбери картинку.'); return; }
    const кнопкаОтправки = л.querySelector('[data-uc="kind-send"]');
    if (кнопкаОтправки) { кнопкаОтправки.disabled = true; кнопкаОтправки.textContent = 'Загружаю…'; }
    try { м.файл = await загрузитьСнимок(л.__снимок); }
    catch (e) { тост('error', 'Фото', String((e && e.message) || e)); if (кнопкаОтправки) { кнопкаОтправки.disabled = false; кнопкаОтправки.textContent = 'Отправить'; } return; }
    м.что = з.кто || з.что || ''; м.текст = з.текст || '';
  } else if (вид === 'photo' || вид === 'video') { if (!з.что) return; м.что = з.что; м.текст = з.текст || ''; }
  if (вид === 'transfer') {
    const сумма = Number(String(з.сумма || '').replace(/[\s ]+/g, '').replace(',', '.'));
    if (!Number.isFinite(сумма) || сумма <= 0) { тост('info', 'Перевод', 'Сколько перевести? Нужно число больше нуля.'); return; }
    м.вид = 'text';
    м.текст = (0,_render_msg_parts_js__WEBPACK_IMPORTED_MODULE_10__  .Xn)(сумма, з.валюта || '', з.текст || '');
  }
  if (вид === 'poll') {
    const варианты = String(з.варианты || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
    if (!з.вопрос || варианты.length < 2) { тост('info', 'Опрос', 'Нужны вопрос и хотя бы два варианта.'); return; }
    м.опрос = { вопрос: з.вопрос, варианты };
  }
  const телефон = м.файл && л.__снимок.создан ? телефонСнимка(л) : null, владелец = телефон?.dataset.phoneOwner, мета = метаСейчас();
  const от = отКого(место);



  const вАльбом = async () => {
    const чужой = владелец && !(0,_names_js__WEBPACK_IMPORTED_MODULE_9__  .xu)(от, владелец) ? от : '';
    if (!(0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .nr)(мета, { владелец, id: м.файл, файл: м.файл, подпись: м.текст, описание: м.что, от: чужой, время: м.когда })) return;
    (0,_render_phone_extra_js__WEBPACK_IMPORTED_MODULE_12__  .pK)();
    const ctx = основа.getStContextSafe();
    await (ctx.saveMetadataDebounced || ctx.saveMetadata)?.call(ctx);
  };
  л.remove();
  if (телефон) await вАльбом();
  await отправить(место.тело, место, [м]);

  if (телефон && м.когда && метаСейчас() === мета && (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .c3)(владелец, м.файл, мета)) await вАльбом();
}




function кандидаты(hud, данные) {
  const имена = [];
  const добавить = (и, куда) => {
    const v = String(и || '').trim();
    if (!v || /^(?:empty|none|unknown)$/i.test(v) || (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(v, игрок())) return;
    if (имена.some(x => x.имя.toLowerCase() === v.toLowerCase())) return;
    имена.push({ имя: v, куда });
  };
  добавить(владелецТелефона(hud, 'cm', данные), 'cm');
  for (const c of (данные && Array.isArray(данные.characters) ? данные.characters : [])) добавить(c && c['Имя'], 'tp');
  return имена;
}


function кандидатыСвоего(данные, где) {
  const контакты = (где === 'phx' ? данные?.phone2 : данные)?.phone?.contacts || [];
  const своиИмена = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .aq)(игрок(), контакты);
  const имена = [];
  const добавить = (и) => {

    const v = (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(String(и || '').trim());
    if (!v || /^(?:empty|none|unknown)$/i.test(v) || (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(v, своиИмена)) return;
    if (имена.some(x => x.имя.toLowerCase() === v.toLowerCase())) return;
    имена.push({ имя: v, куда: где });
  };
  for (const c of (данные && Array.isArray(данные.characters) ? данные.characters : [])) добавить(c && c['Имя']);
  for (const c of Array.isArray(контакты) ? контакты : []) {

    const настоящее = (0,_names_js__WEBPACK_IMPORTED_MODULE_9__  .ZE)(c);
    if (настоящее && имена.some(x => (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(x.имя, настоящее))) continue;
    добавить(c && typeof c === 'object' ? (c.name || c.n) : c);
  }
  return имена;
}

function открытьНовый(кнопка) {
  const номер = номерУзла(кнопка);
  if (!можноПисать(номер, кнопка)) return;
  const hud = основа.hudНомера(номер);
  const данные = основа.разборНомера(номер);
  if (!hud) { тост('error', 'Переписка', 'HUD сообщения не разобрался.'); return; }

  const гдеТелефон = !кнопка.matches('.hud-uc-new-tab') && кнопка.closest('[data-phone-uid]') ? телефонУзла(кнопка) : '';
  const своё = гдеТелефон && свойТелефон(hud, гдеТелефон, данные) ? гдеТелефон : '';
  const список = своё ? кандидатыСвоего(данные, своё) : кандидаты(hud, данные).filter(к => к.куда === 'cm' || _settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.enableIntercepts !== false);
  const место = кнопка.closest('.hud-phone-app-view, .hud-phone-mockup, .hud-intercepts-alt, .hud-tab-content');
  if (!место) return;
  const куда = (к) => своё ? 'в «Сообщения» вашего телефона' : к.куда === 'cm' ? 'в «Сообщения» — телефон персонажа' : 'в «Перехваты» — телефон этого человека';

  const контакты = ((своё || гдеТелефон) === 'phx' ? данные?.phone2 : данные)?.phone?.contacts || [];
  const ряды = список.map(к => `<button type="button" class="hud-uc-who" data-uc="pick" data-name="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(к.имя)}" data-where="${к.куда}">
      ${(0,_avatars_js__WEBPACK_IMPORTED_MODULE_18__  .IP)('span', 'hud-uc-who-ava', (0,_render_phone_common_js__WEBPACK_IMPORTED_MODULE_8__  .GP)(к.имя, (0,_render_phone_common_js__WEBPACK_IMPORTED_MODULE_8__  .I9)(контакты, к.имя)), (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .QF)(к.имя, 1))}
      <span class="hud-uc-who-meta"><b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)((0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(к.имя))}</b><small>${куда(к)}</small></span></button>`).join('');
  const другое = своё || _settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.enableIntercepts !== false;
  const л = лист(место, `<div class="hud-uc-sheet-title">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.pen} Кому написать</div>
    <div class="hud-uc-who-list">${ряды || '<p class="hud-uc-sheet-note">В HUD нет никого, кому можно написать.</p>'}</div>
    ${другое ? `<label class="hud-uc-who-other">Другое имя<input class="hud-uc-f" data-f="имя" placeholder="${своё ? 'Кому — новый чат в вашем телефоне' : 'Кому — переписка уйдёт в «Перехваты»'}"></label>
    <div class="hud-uc-sheet-btns"><button type="button" class="hud-uc-cancel" data-uc="sheet-close">Отмена</button><button type="button" class="hud-uc-go" data-uc="pick-other">Написать</button></div>` : ''}`);
  л.classList.add('is-picker');
  л.dataset.mes = String(номер);
  if (своё) л.dataset.own = своё;
}






function открытьСвойЧат(номер, hud, данные, своё, имя) {
  const телефон = своё === 'phx' ? hud.phx : hud;
  const cm = телефон && телефон.cm && typeof телефон.cm === 'object' ? телефон.cm : {};
  const показано = своё === 'phx' ? данные && данные.phone2 && данные.phone2.chatsMap : данные && данные.chatsMap;
  const имена = именаМеста({ где: своё }, номер);
  const контакты = (своё === 'phx' ? данные?.phone2 : данные)?.phone?.contacts;
  const настоящее = и => (0,_render_phone_common_js__WEBPACK_IMPORTED_MODULE_8__  .I9)(контакты, и)?.настоящее || и;
  const ключи = [...new Set([...Object.keys(cm), ...Object.keys(показано || {})])];
  const ключ = ключи.find(к => к.toLowerCase() === имя.toLowerCase()) || ключи.find(к => {
    const люди = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .cL)(к, показано?.[к] || cm[к], имена, настоящее);
    return люди.length === 1 && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(люди[0], настоящее(имя));
  }) || (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(имя);
  const место = { где: своё, ключ, игрок: игрок() };
  if (!(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место) && !(показано && показано[ключ])) {
    (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .so)(номер, своё, ключ);
    основа.перерисоватьНомер(номер);
  }
  void вернутьЧат(номер, место, { поле: true });
}


function написатьКонтакту(узел) {
  const номер = номерУзла(узел);
  if (!можноПисать(номер, узел)) return;
  const где = телефонУзла(узел);
  const hud = основа.hudНомера(номер);
  const данные = основа.разборНомера(номер);
  const имя = String(узел.dataset.name || '').trim();
  if (!hud) { тост('error', 'Переписка', 'HUD сообщения не разобрался.'); return; }
  if (!имя || !свойТелефон(hud, где, данные)) return;
  открытьСвойЧат(номер, hud, данные, где, имя);
}



document.addEventListener('hud-phone-chat-left', (e) => {
  const тело = e.detail && e.detail.body;
  if (!тело || !тело.isConnected) return;
  const место = местоУзла(тело);
  const номер = номерУзла(тело);
  if (!место || место.где === 'tp' || номер === null) return;
  const черновой = (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .oM)(номер, место.где);
  if (!черновой || черновой.toLowerCase() !== String(место.ключ).toLowerCase()) return;
  (0,_phone_draft_chat_js__WEBPACK_IMPORTED_MODULE_21__  .NE)(номер, место.где);
  const ид = тело.id;
  const корень = тело.closest('.hud-phone-emulator') || document;

  if (ид) корень.querySelectorAll(`[data-chat-target="${CSS.escape(ид)}"]`).forEach(у => {
    if (!у.classList.contains('hud-pc-go')) { у.remove(); return; }
    у.removeAttribute('data-chat-target');
    у.classList.remove('hud-pc-msg');
    у.dataset.uc = 'contact-new';
    у.dataset.name = черновой;
  });
  тело.remove();
});

async function начатьЧат(узел, имя, куда) {
  const номер = Number(узел.closest('.hud-uc-sheet')?.dataset.mes);
  const своё = узел.closest('.hud-uc-sheet')?.dataset.own || '';
  закрытьЛисты();
  if (!можноПисать(номер, узел, своё ? { где: своё } : null)) return;
  const hud = основа.hudНомера(номер);
  const данные = основа.разборНомера(номер);
  if (!hud) return;
  if (своё) { открытьСвойЧат(номер, hud, данные, своё, имя); return; }
  const место = куда === 'cm'
    ? (() => {

        const cm = hud.cm && typeof hud.cm === 'object' ? hud.cm : {};
        const имена = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .aq)(игрок(), (данные && данные.phone && данные.phone.contacts) || []);
        const ключ = Object.keys(cm).find(к => (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .KA)(к, cm[к], имена) && !String(cm[к].pp || '').trim());
        const показан = данные && данные.chatsMap ? Object.keys(данные.chatsMap).find(к => (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .KA)(к, { pp: данные.chatsMap[к].participants, ms: данные.chatsMap[к].messages }, имена) && !данные.chatsMap[к].participants) : '';
        return { где: 'cm', ключ: ключ || показан || игрок(), игрок: игрок() };
      })()
    : { где: 'tp', цель: имя, чат: игрок(), игрок: игрок() };
  const есть = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место) || (место.где === 'cm' && данные && данные.chatsMap && данные.chatsMap[место.ключ])
    || (место.где === 'tp' && данные && (данные.intercepts || []).some(п => п && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(String(п.target || ''), имя) && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qL)({ tg: п.target, cn: п.chatName, pp: п.participants, ms: п.messages }, игрок())));
  if (!есть) {
    try {
      await основа.записатьПереписку(номер, (h) => {
        (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .b7)(h, место, [], { владелец: место.где === 'cm' ? владелецТелефона(h, 'cm', данные) : '', игрок: игрок() });
      }, null);
    } catch (e) { тост('error', 'Чат не создан', String((e && e.message) || e)); return; }
  } else if (место.где === 'tp') {

    const п = (данные.intercepts || []).find(x => x && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(String(x.target || ''), имя) && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qL)({ tg: x.target, cn: x.chatName, pp: x.participants, ms: x.messages }, игрок()));
    if (п) { место.цель = String(п.target || '').trim(); место.чат = String(п.chatName || '').trim(); }
  }
  void вернутьЧат(номер, место, { поле: true });
}



function текстПузыря(пузырь) {
  const копия = пузырь.cloneNode(true);
  копия.querySelectorAll('.hud-msg-meta, .hud-reaction-palette, .hud-msg-reactions, .hud-uc-actions, .hud-msg-draft-mark, .hud-msg-reply, .hud-msg-fwd, .hud-msg-by').forEach(у => у.remove());
  return безРазрывов(копия.textContent);
}

const безРазрывов = (s) => String(s || '').replace(/[​-‍⁠﻿]/g, '').replace(/\s+/g, ' ').trim();
const ктоПузыря = (пузырь) => безРазрывов(пузырь.closest('.hud-msg-content')?.querySelector('.hud-msg-sender')?.textContent);

function ответитьНа(пузырь) {
  const тело = пузырь.closest('.hud-phone-subbody[data-user-chat]');
  const бар = тело && тело.querySelector('.hud-phone-input-bar[data-uc-bar]');
  const место = тело && местоУзла(тело);
  if (!бар || !место || !можноПисать(номерУзла(тело), тело, место)) return;
  const что = текстПузыря(пузырь);
  цитаты.set((0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Cg)(место.где, подписьЧата(место)), { кто: ктоПузыря(пузырь), что });
  показатьЦитату(бар, место);
  открытьПоле(бар);
}






function перепискиИгрока(номер) {
  const данные = основа.разборНомера(номер);
  const hud = основа.hudНомера(номер);
  if (!данные) return [];
  const out = [];

  const выкл = _settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChat === false;
  const изТелефона = (карта, где) => {
    if (выкл && !(0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .b0)(где)) return;
    const свой = свойТелефон(hud, где, данные);
    const имена = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .aq)(игрок(), (где === 'phx' ? данные.phone2 : данные)?.phone?.contacts);
    for (const [ключ, ч] of Object.entries(карта || {})) {
      if (!ч || (!свой && !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .KA)(ключ, { pp: ч.participants, ms: ч.messages }, имена))) continue;
      const pp = String(ч.participants || '').split(/[;,]/).map(x => x.trim()).filter(Boolean).filter(x => !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(x, игрок()));

      const владелец = String(ч.owner || '').trim() || владелецТелефона(hud, где, данные) || '';
      const имя = свой || pp.length > 1 || !владелец || (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(владелец, игрок()) ? ключ : владелец;
      out.push({ место: { где, ключ, игрок: игрок(), тело: null }, имя, подпись: где === 'phx' ? ((0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .X7)() ? 'Телефон игрока' : 'Второй телефон') : 'Сообщения' });
    }
  };
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.enablePhone !== false) изТелефона(данные.chatsMap, 'cm');
  if (данные.phone2 && (0,_phone_owner_js__WEBPACK_IMPORTED_MODULE_5__  .e)()) изТелефона(данные.phone2.chatsMap, 'phx');
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.enableIntercepts !== false && !выкл) {
    for (const п of данные.intercepts || []) {
      if (!п || !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qL)({ tg: п.target, cn: п.chatName, pp: п.participants, ms: п.messages }, игрок())) continue;
      const цель = String(п.target || '').trim();
      out.push({ место: { где: 'tp', цель, чат: String(п.chatName || '').trim(), игрок: игрок(), тело: null }, имя: цель, подпись: 'Перехваты' });
    }
  }
  return out;
}
const тотЖеМесто = (а, б) => а.где === б.где && (а.где === 'tp' ? (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(а.цель, б.цель) && (!а.чат || !б.чат || а.чат.toLowerCase() === б.чат.toLowerCase()) : String(а.ключ).toLowerCase() === String(б.ключ).toLowerCase());

function переслать(пузырь) {
  const тело = пузырь.closest('.hud-phone-subbody[data-user-chat]');
  const номер = номерУзла(тело);
  if (!тело || !можноПисать(номер, тело)) return;
  const здесь = местоУзла(тело);
  const куда = перепискиИгрока(номер);
  const ряды = куда.map((к, i) => `<button type="button" class="hud-uc-who" data-uc="fwd-to" data-i="${i}">${(0,_avatars_js__WEBPACK_IMPORTED_MODULE_18__  .IP)('span', 'hud-uc-who-ava', к.имя, (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .QF)(к.имя, 1))}<span class="hud-uc-who-meta"><b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)((0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(к.имя))}</b><small>${к.подпись}${здесь && тотЖеМесто(к.место, здесь) ? ' · этот чат' : ''}</small></span></button>`).join('');
  const л = лист(тело, `<div class="hud-uc-sheet-title">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.forward} Переслать</div><div class="hud-uc-who-list">${ряды || '<p class="hud-uc-sheet-note">Других переписок нет.</p>'}</div>`);
  л.__пересылка = { от: ктоПузыря(пузырь), текст: текстПузыря(пузырь), куда, тело };
}

async function переслатьВ(кнопка) {
  const л = кнопка.closest('.hud-uc-sheet');
  const п = л && л.__пересылка;
  const цель = п && п.куда[Number(кнопка.dataset.i)];
  if (!цель || !п.тело) return;
  л.remove();

  await отправить(п.тело, { ...цель.место }, [{ текст: п.текст, переслано: п.от || '?' }]);
}

async function удалить(пузырь) {
  const тело = пузырь.closest('.hud-phone-subbody[data-user-chat]');
  const место = тело && местоУзла(тело);
  const номер = номерУзла(тело);
  if (!место || !можноПисать(номер, тело, место)) return;
  const ключ = пузырь.dataset.msgKey;
  try {
    await основа.записатьПереписку(номер, (h) => {
      const н = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(h, место);

      const i = н ? н.запись.ms.findLastIndex(s => (0,_render_msg_parts_js__WEBPACK_IMPORTED_MODULE_10__  .PR)((0,_render_msg_feed_js__WEBPACK_IMPORTED_MODULE_11__  .z0)(s).текст) === ключ && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)((0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Ku)(s).от, отКого(место)) && (!место.рука || /\[(?:BY|ЧУЖАЯ РУКА)\s*:/i.test(s))) : -1;
      if (i < 0) throw new Error('это сообщение лежит в прошлом ходе — удалить можно только написанное в этом');
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ey)(н.запись.ms, i, отКого(место));
    }, тело);
  } catch (e) { тост('error', 'Не удалено', String((e && e.message) || e)); return; }
  void вернутьЧат(номер, место, {});
}









let звонок = null;
let часыЗвонка = 0;


async function контекстЗвонка(з) {
  const ctx = основа.getStContextSafe();
  const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
  const сообщение = чат[з.номер];
  const { карточка, персона } = карточкаИПерсона(з.кто);
  let снимок = '';
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatHud !== false && сообщение) {
    try {
      const блок = (0,_hud_block_js__WEBPACK_IMPORTED_MODULE_14__  .kx)((0,_offload_js__WEBPACK_IMPORTED_MODULE_15__  .IP)(основа.текстСообщенияЧата(сообщение)));
      const объект = блок ? (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .lS)(блок) : null;
      if (объект) снимок = (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .Gj)(объект, (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .kL)(объект, (0,_hud_snapshot_js__WEBPACK_IMPORTED_MODULE_16__  .x4)(чат, з.номер + 1)))
        .replace(/,\s*"[^"]+"\s*:\s*(?:"<new this turn>"|\[\s*"<new this turn>"\s*\])/g, '')
        .replace(/"[^"]+"\s*:\s*(?:"<new this turn>"|\[\s*"<new this turn>"\s*\])\s*,?/g, '');
    } catch (_) { снимок = ''; }
  }
  const история = историяЧата(з.номер);
  let лор = '';
  if (_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.userChatLore === true) { try { лор = String(await основа.buildHudLoreContext(история) || ''); } catch (_) { лор = ''; } }
  return { карточка, персона, снимок, история, лор };
}

async function спроситьЗвонок(этап) {
  const з = звонок;
  const ctx = основа.getStContextSafe();
  const hud = основа.hudНомера(з.номер);
  const найдено = hud && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, з.место);
  const к = await контекстЗвонка(з);
  const разбор = (т) => этап === 'quick' ? (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Qo)(т, { игрок: з.имена, кто: з.кто }) : (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Nm)(т, { игрок: з.имена, кто: з.кто });
  const промпт = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Jf)({ этап, тема: з.тема, игрок: игрок(), рука: з.место.рука || '', кто: з.кто, время: з.время, язык: языкПереписки(), ms: (найдено && найдено.ms) || [], реплики: з.реплики, ...к });
  const рег = await основа.загрузитьПерегенерацию();
  з.отмена = new AbortController();
  const пределМин = Math.max(0, Number(_settings_js__WEBPACK_IMPORTED_MODULE_1__  .W0.hudRegenTimeout ?? 6) || 0);
  let молчание = 0, вышлоВремя = false;
  const живой = () => { clearTimeout(молчание); молчание = пределМин ? setTimeout(() => { вышлоВремя = true; з.отмена.abort(); }, пределМин * 60000) : 0; };
  живой();
  try {
    const лимит = лимитПереписки(ctx);
    const { текст, оборвался } = await рег.запросКМодели({ stContext: ctx, сообщения: [{ role: 'user', content: промпт }], лимит, отмена: з.отмена, живой,
      повторЕсли: (data, извлечь) => { if (!рег.обрывПоЛимиту(data)) return false; const р = разбор(рег.текстОтвета(data, извлечь)); return !(р.реплики || р.расшифровка || []).length && !р.исход; } });
    if (оборвался) тост('info', 'Звонок', ОБОРВАЛСЯ);
    return разбор(текст);
  } catch (e) {
    if (вышлоВремя) throw new Error(`провайдер не ответил за ${пределМин} мин`);
    throw e;
  } finally { clearTimeout(молчание); з.отмена = null; }
}

const СЛОВО_ИСХОДА = { declined: 'Звонок отклонён', missed: 'Не отвечает', answered: 'Звонок завершён' };
const СТРЕЛКА = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';

const звучит = (т) => Math.min(4200, 900 + String(т || '').split(/\s+/).length * 260);

function репликаЗвонка(р, кто, старая) {
  const д = document.createElement('div');
  д.className = `hud-uc-call-line is-${р.кто === 'me' ? 'me' : 'them'}${старая ? ' is-old' : ''}`;
  д.setAttribute('data-i18n-skip', '');
  д.innerHTML = `<b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(р.кто === 'me' ? (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(игрок()) : (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(кто))}</b><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(р.текст)}</span>`;
  return д;
}
function строкаОжидания(кто) {
  const д = document.createElement('div');
  д.className = 'hud-uc-call-line is-them is-wait';
  д.innerHTML = `<b data-i18n-skip>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)((0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(кто))}</b><span class="hud-ask-typing"><i></i><i></i><i></i></span>`;
  return д;
}

function состояниеЗвонка(з) {
  if (з.сост === 'вызов') return 'Вызов…';
  if (з.сост === 'разговор') return (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .A1)((Date.now() - з.начало) / 1000);
  return [СЛОВО_ИСХОДА[з.исход] || 'Звонок завершён', з.исход === 'answered' ? з.длитИтог : ''].filter(Boolean).join(' · ');
}






function собратьЭкранЗвонка(з, { восстановлен = false } = {}) {
  const э = document.createElement('div');
  э.className = 'hud-uc-call' + (восстановлен ? ' is-restored' : '');
  let фото = '';
  try { фото = String((0,_avatars_js__WEBPACK_IMPORTED_MODULE_18__  .An)(з.кто) || ''); } catch (_) { фото = ''; }
  const имя = (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(з.кто);
  if (фото) э.style.setProperty('--uc-ava', `url("${фото.replace(/["\\\n]/g, encodeURIComponent)}")`);
  э.innerHTML = `<div class="hud-uc-call-bg${фото ? ' has-img' : ''}" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="hud-uc-call-top">
      <div class="hud-uc-call-halo"><span class="hud-uc-call-ripple"></span><span class="hud-uc-call-ripple"></span><span class="hud-uc-call-ripple"></span><span class="hud-uc-call-ava${фото ? ' has-img' : ''}">${фото ? '' : (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)((0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .QF)(имя, 1))}</span></div>
      <b class="hud-uc-call-name" data-i18n-skip>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(имя)}</b>
      <small class="hud-uc-call-state"></small>
      <span class="hud-uc-call-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
    </div>
    <div class="hud-uc-call-lines" role="log" aria-live="polite"></div>
    <div class="hud-uc-call-bar"><textarea class="hud-uc-input hud-uc-call-input" rows="1" enterkeyhint="send" placeholder="Сказать…" aria-label="Сказать"></textarea><button type="button" class="hud-uc-call-say" data-uc="call-say" aria-label="Сказать">${СТРЕЛКА}</button></div>
    <div class="hud-uc-call-ctl">
      <button type="button" class="hud-uc-call-end" data-uc="call-end" aria-label="Сбросить звонок" title="Сбросить звонок">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.handset}</button>
      <button type="button" class="hud-uc-call-close" data-uc="call-close">Закрыть</button>
    </div>`;
  const поле = э.querySelector('.hud-uc-call-input');
  поле.value = з.черновик || '';
  const лента = э.querySelector('.hud-uc-call-lines');
  з.реплики.forEach(р => лента.appendChild(репликаЗвонка(р, з.кто, true)));
  э.__строк = з.реплики.length;
  э.__сост = з.сост;
  обновитьЭкранЗвонка(э, з, { сразу: true });
  return э;
}


function обновитьЭкранЗвонка(э, з, { сразу = false } = {}) {
  if (!э) return;
  const было = э.__сост;
  э.dataset.state = з.сост;
  э.dataset.outcome = з.исход || '';
  э.classList.toggle('is-waiting', !!з.ждёт && з.сост === 'разговор');
  э.classList.toggle('is-held', з.сост === 'конец' && !!з.держать);
  э.classList.toggle('has-lines', з.реплики.length > 0);

  if (!сразу && было === 'вызов' && з.сост === 'разговор') {
    э.classList.remove('is-connected'); void э.offsetWidth; э.classList.add('is-connected');
    setTimeout(() => э.classList.remove('is-connected'), 900);
  }
  э.__сост = з.сост;
  const сост = э.querySelector('.hud-uc-call-state');
  const надпись = состояниеЗвонка(з);

  if (сост && э.__надпись !== надпись) { э.__надпись = надпись; сост.textContent = надпись; }
  const лента = э.querySelector('.hud-uc-call-lines');
  let ожидание = лента.querySelector(':scope > .is-wait');

  if (з.реплики.length < (э.__строк || 0)) {
    [...лента.querySelectorAll(':scope > .hud-uc-call-line:not(.is-wait)')].slice(з.реплики.length).forEach(у => у.remove());
    э.__строк = з.реплики.length;
  }
  let новыеЕго = '';
  const сначала = э.__строк || 0;
  for (let i = сначала; i < з.реплики.length; i++) {
    const р = з.реплики[i];
    const у = репликаЗвонка(р, з.кто, сразу);

    const задержка = !сразу && i > сначала ? (i - сначала) * 320 : 0;
    if (задержка) у.style.animationDelay = (задержка / 1000).toFixed(2) + 's';
    у.__старт = performance.now() + задержка;
    лента.insertBefore(у, ожидание || null);
    if (р.кто !== 'me') новыеЕго = р.текст;
  }
  const добавлено = з.реплики.length - (э.__строк || 0);
  э.__строк = з.реплики.length;
  if (з.ждёт && з.сост === 'разговор' && !ожидание) { ожидание = строкаОжидания(з.кто); лента.appendChild(ожидание); }
  else if ((!з.ждёт || з.сост !== 'разговор') && ожидание) ожидание.remove();
  if (добавлено > 0 || з.ждёт) {
    const вниз = () => { try { лента.scrollTo({ top: лента.scrollHeight, behavior: сразу ? 'auto' : 'smooth' }); } catch (_) { лента.scrollTop = лента.scrollHeight; } };
    вниз(); if (!сразу) setTimeout(вниз, 60);
  } else if (сразу) лента.scrollTop = лента.scrollHeight;
  if (новыеЕго && !сразу && з.сост !== 'конец') {
    э.classList.add('is-speaking');
    clearTimeout(э.__звучит);
    э.__звучит = setTimeout(() => э.classList.remove('is-speaking'), звучит(новыеЕго));
  }
  if (з.сост === 'конец') { clearTimeout(э.__звучит); э.classList.remove('is-speaking'); }
  const сказать = э.querySelector('.hud-uc-call-say');
  if (сказать) сказать.disabled = !!з.ждёт || з.сост !== 'разговор';
  const поле = э.querySelector('.hud-uc-call-input');
  if (поле) поле.disabled = з.сост !== 'разговор';
  const конец = э.querySelector('.hud-uc-call-end');
  if (конец) конец.disabled = з.сост === 'конец';
  const закрыть = э.querySelector('.hud-uc-call-close');
  if (закрыть) закрыть.disabled = !(з.сост === 'конец' && з.держать);
}





function вернутьЭкранЗвонка(э) {
  э.classList.add('is-restored');
  const сейчас = performance.now();
  э.querySelectorAll('.hud-uc-call-line:not(.is-old)').forEach(л => {
    const осталось = (л.__старт ?? -1e9) - сейчас;
    if (осталось + 400 <= 0) л.classList.add('is-old');
    else л.style.animationDelay = (осталось / 1000).toFixed(3) + 's';
  });
  return э;
}


function убратьЭкранПлавно(э, готово) {
  if (!э || !э.isConnected) { if (готово) готово(); return; }
  э.classList.add('is-leaving');
  setTimeout(() => { э.remove(); if (готово) готово(); }, 340);
}


function телоЗвонка() {
  if (!звонок) return null;
  const карта = картаПереписки(звонок.номер);
  return карта ? телоВКарте(карта, звонок.место) : null;
}

const хозяинЭкрана = (тело) => (тело && тело.closest('.hud-phone-app-view')) || тело;
const экранЗвонкаВ = (тело) => { const х = хозяинЭкрана(тело); return х ? х.querySelector(':scope > .hud-uc-call') : null; };

function нарисоватьЗвонок() {
  const з = звонок;
  if (!з || з.уходит) return;
  const тело = телоЗвонка();
  if (!тело) return;
  const хозяин = хозяинЭкрана(тело);
  let экран = хозяин.querySelector(':scope > .hud-uc-call');
  if (!экран) {
    if (getComputedStyle(хозяин).position === 'static') хозяин.classList.add('hud-uc-host');
    if (з.экран && !з.экран.isConnected) {
      экран = вернутьЭкранЗвонка(з.экран);
      хозяин.appendChild(экран);
      const лента = экран.querySelector('.hud-uc-call-lines');
      if (лента) лента.scrollTop = лента.scrollHeight;
      обновитьЭкранЗвонка(экран, з);
    } else {
      экран = собратьЭкранЗвонка(з, { восстановлен: !!з.показан });
      хозяин.appendChild(экран);
    }
    з.экран = экран;
    з.показан = true;
    if (з.фокус) { з.фокус = false; фокусЗвонка(экран); }
    пилюляЗвонка(экран, з);
    return;
  }
  const поле = экран.querySelector('.hud-uc-call-input');
  if (поле) з.черновик = поле.value;
  обновитьЭкранЗвонка(экран, з);
  if (з.фокус) { з.фокус = false; фокусЗвонка(экран); }
  пилюляЗвонка(экран, з);
}




function пилюляЗвонка(экран, з) {
  const эм = экран && экран.closest('.hud-phone-emulator');
  document.querySelectorAll('.hud-uc-call-pill').forEach(п => { if (п.closest('.hud-phone-emulator') !== эм) п.remove(); });
  if (!эм) return;
  let п = эм.querySelector(':scope > .hud-uc-call-pill');
  if (з.сост === 'конец' || экран.offsetParent) { if (п) п.remove(); return; }
  if (!п) {
    п = document.createElement('button');
    п.type = 'button'; п.className = 'hud-uc-call-pill'; п.dataset.uc = 'call-back'; п.title = 'Вернуться к звонку';
    п.innerHTML = `${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.handset}<span data-i18n-skip></span>`;
    эм.appendChild(п);
  }
  const т = `${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(з.кто)} · ${состояниеЗвонка(з)}`;
  if (п.__т !== т) { п.__т = т; п.querySelector('span').textContent = т; }
}
async function вернутьсяКЗвонку() {
  const з = звонок;
  if (!з || з.сост === 'конец') return;
  const карта = картаПереписки(з.номер);
  if (карта) await открытьЧат(карта, з.место);
  з.фокус = true;
  нарисоватьЗвонок();
}
function фокусЗвонка(экран) {
  const поле = экран.querySelector('.hud-uc-call-input');
  if (!поле || поле.disabled) return;
  try { поле.focus({ preventScroll: true }); поле.setSelectionRange(поле.value.length, поле.value.length); } catch (_) {}
}
function убратьЭкранЗвонка() {
  document.querySelectorAll('.hud-uc-call, .hud-uc-call-pill').forEach(э => э.remove());
  clearInterval(часыЗвонка); часыЗвонка = 0;
}

async function начатьЗвонок(место, { живой = false, тема = '' } = {}) {
  const номер = номерУзла(место.тело);
  if (!можноПисать(номер, место.тело, место)) return;
  if (звонок && звонок.сост !== 'конец') { тост('info', 'Звонок', 'Уже идёт звонок — сначала сбрось его.'); return; }
  if ((0,_profile_guard_js__WEBPACK_IMPORTED_MODULE_2__  .c6)('regenProfileId')) { if (await (0,_profile_guard_js__WEBPACK_IMPORTED_MODULE_2__  .pG)('regenProfileId')) return начатьЗвонок(место, { живой, тема }); return; }
  if (звонок) { убратьЭкранЗвонка(); звонок = null; }
  const hud = основа.hudНомера(номер);
  if (!hud) { тост('error', 'Звонок', 'HUD сообщения не разобрался.'); return; }
  const найдено = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, место);
  const данные = основа.разборНомера(номер);
  const { кто, состав } = собеседники(место, hud, найдено, данные, номер);
  if (состав.length || !кто) { тост('info', 'Звонок', 'Звонить можно в личном чате.'); return; }
  const времяСцены = данные && данные.scene ? String(данные.scene['Время'] || '') : '';
  const ctx = основа.getStContextSafe();
  звонок = {
    номер, место: { ...место, тело: null }, кто, имена: (место.имена && место.имена.length) ? место.имена : именаМеста(место, номер),
    сост: 'вызов', исход: '', начало: 0, реплики: [], итог: '', черновик: '', ждёт: false, отмена: null,
    живой, тема: String(тема || '').trim(), длит: '', держать: false, показан: false,
    время: (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .qE)(времяСцены, [...прежниеСтроки(номер, место), ...((найдено && найдено.ms) || [])]),
    чат: чатТаверны(), свайп: свайпНомера(номер), сообщение: ctx && ctx.chat ? ctx.chat[номер] : null, сообщенияПосле: [],
  };
  const з = звонок;
  нарисоватьЗвонок();

  clearInterval(часыЗвонка);
  часыЗвонка = setInterval(() => {
    if (звонок !== з) return;
    if (чатТаверны() !== з.чат) { убратьЭкранЗвонка(); if (з.отмена) { try { з.отмена.abort(); } catch (_) {} } звонок = null; return; }

    if (!з.предупреждён && з.сост !== 'конец') {
      const сейчас = основа.getStContextSafe()?.chat?.[з.номер];
      if (основа.идётОтвет() || сейчас !== з.сообщение || свайпНомера(з.номер) !== з.свайп || основа.последнийHUD() !== з.номер) {
        з.предупреждён = true;
        тост('info', 'Звонок', 'В Таверне пошёл новый ход — этот звонок в HUD уже не запишется.');
      }
    }

    if (з.сост !== 'конец' || з.держать) нарисоватьЗвонок();
  }, 1000);
  try {
    const р = await спроситьЗвонок(живой ? 'pickup' : 'quick');
    if (звонок !== з || з.сост !== 'вызов') return;
    if (!живой) {

      з.исход = р.исход || 'missed';
      if (з.исход === 'answered') { з.реплики = р.расшифровка; з.итог = р.итог; з.длит = р.длит; з.держать = з.реплики.length > 0; }
      else з.сообщенияПосле = р.сообщения;
      return void завершитьЗвонок('они');
    }
    if (р.исход !== 'answered') {
      з.исход = р.исход || 'missed';
      з.сообщенияПосле = р.сообщения;
      з.итог = '';
      return void завершитьЗвонок('они');
    }
    з.сост = 'разговор'; з.начало = Date.now(); з.итог = р.итог; з.фокус = true;
    р.реплики.forEach(т => з.реплики.push({ кто: 'them', текст: т }));
    нарисоватьЗвонок();
  } catch (e) {
    if (звонок !== з || з.сост !== 'вызов') return;

    if (!(e && e.name === 'AbortError')) тост('error', 'Ответ не пришёл', String((e && e.message) || e));
    з.уходит = true; clearInterval(часыЗвонка); часыЗвонка = 0;
    убратьЭкранПлавно(экранЗвонкаВ(телоЗвонка()), () => { if (звонок === з) звонок = null; });
  }
}

async function сказатьВЗвонке() {
  const з = звонок;
  if (!з || з.сост !== 'разговор' || з.ждёт) return;
  const поле = экранЗвонкаВ(телоЗвонка())?.querySelector('.hud-uc-call-input');
  const текст = поле ? поле.value.replace(/\s*\n+\s*/g, ' ').trim() : '';
  if (!текст) return;
  if ((0,_profile_guard_js__WEBPACK_IMPORTED_MODULE_2__  .c6)('regenProfileId') && (!await (0,_profile_guard_js__WEBPACK_IMPORTED_MODULE_2__  .pG)('regenProfileId') || звонок !== з || з.сост !== 'разговор' || з.ждёт)) return;
  з.черновик = '';
  з.реплики.push({ кто: 'me', текст });
  з.ждёт = true; з.фокус = true;
  if (поле) { поле.value = ''; поле.style.height = ''; }
  нарисоватьЗвонок();
  try {
    const р = await спроситьЗвонок('talk');
    if (звонок !== з || з.сост !== 'разговор') return;
    р.реплики.forEach(т => з.реплики.push({ кто: 'them', текст: т }));
    if (р.итог) з.итог = р.итог;
    if (!р.реплики.length && !р.конец) тост('info', 'Звонок', `${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(з.кто)} молчит — скажи ещё раз или сбрось.`);
    з.ждёт = false; з.фокус = true;
    нарисоватьЗвонок();
    if (р.конец) setTimeout(() => { if (звонок === з && з.сост === 'разговор') void завершитьЗвонок('они'); }, 1600);
  } catch (e) {
    if (звонок !== з || з.сост !== 'разговор') return;
    з.ждёт = false;

    const последняя = з.реплики[з.реплики.length - 1];
    if (последняя && последняя.кто === 'me' && последняя.текст === текст) {
      з.реплики.pop();
      const п = экранЗвонкаВ(телоЗвонка())?.querySelector('.hud-uc-call-input');
      if (п && !п.value.trim()) п.value = текст;
      else if (!п) з.черновик = текст;
    }
    з.фокус = true;
    нарисоватьЗвонок();
    if (!(e && e.name === 'AbortError')) тост('error', 'Ответ не пришёл', String((e && e.message) || e));
  }
}


async function завершитьЗвонок(кто) {
  const з = звонок;
  if (!з || з.сост === 'конец') return;
  const былРазговор = з.сост === 'разговор' || (!з.живой && з.исход === 'answered');
  if (з.отмена) { try { з.отмена.abort(); } catch (_) {} }
  if (!былРазговор && !з.исход) з.исход = 'missed';
  if (былРазговор) з.исход = 'answered';
  const длит = !былРазговор ? '' : з.живой ? (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .A1)((Date.now() - з.начало) / 1000) : (з.длит || '0:30');
  з.сост = 'конец'; з.ждёт = false; з.длитИтог = длит;
  нарисоватьЗвонок();
  const id = былРазговор && з.реплики.length ? (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .FC)() : '';
  const ctx = основа.getStContextSafe();
  const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
  const сменилось = чат[з.номер] !== з.сообщение || чатТаверны() !== з.чат || свайпНомера(з.номер) !== з.свайп || основа.последнийHUD() !== з.номер;

  if (!з.держать) setTimeout(() => { if (звонок !== з) return; з.уходит = true; clearInterval(часыЗвонка); часыЗвонка = 0; убратьЭкранПлавно(экранЗвонкаВ(телоЗвонка()), () => { if (звонок === з) звонок = null; }); }, 1500);
  if (сменилось) { тост('info', 'Звонок', 'Пока шёл звонок, сообщение сменилось — звонок в HUD не записан.'); return; }
  const hud = основа.hudНомера(з.номер);
  const найдено = hud && (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .dp)(hud, з.место);
  const прежние = найдено && найдено.ms.length ? [] : прежниеСтроки(з.номер, з.место);
  const данные = основа.разборНомера(з.номер);
  const строка = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .KY)({ игрок: отКого(з.место), кем: кемНабрано(з.место), кому: з.кто, время: з.время, исход: з.исход, длит, итог: былРазговор ? з.итог : '', номер: id, свой: !!з.место.рука || свойТелефон(hud, з.место.где, данные) });
  const строки = [строка, ...(з.сообщенияПосле || [])];
  try {
    await основа.записатьПереписку(з.номер, (h, message) => {
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .b7)(h, з.место, строки, { прежние, владелец: з.место.где === 'tp' ? '' : владелецТелефона(h, з.место.где, данные), игрок: отКого(з.место) });
      if (id) (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Ii)(message, id, { с: з.кто, время: з.время, длит, итог: з.итог, реплики: з.реплики.map(р => ({ кто: р.кто, текст: р.текст })) });
      (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .wW)(message, { чат: подписьЧата(з.место), где: з.место.где, строки, игрок: игрок(), разговор: id ? { с: з.кто, итог: з.итог, реплики: з.реплики } : null });
    }, null);
  } catch (e) { тост('error', 'Звонок не записан', String((e && e.message) || e)); return; }

  await вернутьЧат(з.номер, з.место, { тихо: false });
  if (звонок === з) нарисоватьЗвонок();
}


function показатьРасшифровку(узел) {
  const номер = узел.dataset.callId;
  const з = (0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .P3)(основа.getStContextSafe()?.chat, номер);
  if (!з) { тост('info', 'Звонок', 'Расшифровка этого звонка не сохранилась — она живёт в том свайпе, где звонили.'); return; }
  document.querySelectorAll('.hud-uc-tr').forEach(о => о.remove());
  const игр = (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(игрок()), он = (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(з.с || '');
  const о = document.createElement('div');
  о.className = 'hud-modal-overlay hud-uc-tr';
  о.innerHTML = `<div class="hud-modal hud-uc-tr-box" role="dialog" aria-modal="true" aria-label="Расшифровка звонка">
      <div class="hud-uc-tr-head">${_render_icons_js__WEBPACK_IMPORTED_MODULE_7__  .p.handset}<b data-i18n-skip>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(он || 'Звонок')}</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)([з.время, з.длит].filter(Boolean).join(' · '))}</small></div>
      ${з.итог ? `<div class="hud-uc-tr-sum" data-i18n-skip>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(з.итог)}</div>` : ''}
      <div class="hud-uc-tr-lines">${(з.реплики || []).map(р => `<div class="hud-uc-call-line is-${р.кто === 'me' ? 'me' : 'them'}" data-i18n-skip><b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(р.кто === 'me' ? игр : он)}</b><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .ZD)(р.текст)}</span></div>`).join('')}</div>
      <div class="hud-modal-foot"><button type="button" class="hud-modal-btn cancel">Закрыть</button></div>
    </div>`;
  document.body.appendChild(о);
  const закрыть = () => { о.remove(); document.removeEventListener('keydown', клавиша, true); };
  const клавиша = (e) => { if (e.key === 'Escape') { e.stopPropagation(); закрыть(); } };
  document.addEventListener('keydown', клавиша, true);
  о.addEventListener('click', (e) => { if (e.target === о || e.target.closest('.cancel')) закрыть(); });
}



function нажатие(узел) {
  const что = узел.dataset.uc;
  const бар = узел.closest('.hud-phone-input-bar[data-uc-bar]');
  switch (что) {
    case 'shot-options': менюСнимка(null); return (0,_phone_image_gen_js__WEBPACK_IMPORTED_MODULE_4__  .nV)(узел, отКого(местоУзла(узел)), игрок());
    case 'generate-sent-photo': менюСнимка(null); return фотоИзПереписки(узел);
    case 'shot-again': менюСнимка(null); return фотоИзПереписки(узел, true);
    case 'shot-menu': менюСнимка(узел); return;
    case 'shot-prev': прежняяКартинка(узел); return;
    case 'shot-save': { const ф = узел.closest('.hud-message-photo-action')?.parentElement.querySelector('.hud-msg-photo'); менюСнимка(null); (0,_photo_album_js__WEBPACK_IMPORTED_MODULE_13__  .Bc)(ф?.dataset.mediaSrc, ф?.dataset.mediaDesc); return; }
    case 'shot-to-gallery': снимокВГалерею(узел); return;
    case 'field': if (можноПисать(номерУзла(узел), узел)) { открытьПоле(бар); показатьЦитату(бар, местоУзла(бар)); } return;
    case 'send': {
      if (!полеИз(бар)) { if (можноПисать(номерУзла(узел), узел)) открытьПоле(бар); return; }
      void отправитьТекст(бар); return;
    }
    case 'attach': открытьВложения(бар); return;
    case 'kind': формаВида(узел, узел.dataset.kind); return;
    case 'kind-send': void отправитьВид(узел); return;
    case 'photo-mode': режимФото(узел); return;
    case 'sheet-close': убратьЛист(узел.closest('.hud-uc-sheet')); return;
    case 'unquote': {
      const место = местоУзла(узел);
      if (место) { цитаты.delete((0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .Cg)(место.где, подписьЧата(место))); узел.closest('.hud-uc-quote')?.remove(); }
      return;
    }
    case 'new': открытьНовый(узел); return;
    case 'pick': void начатьЧат(узел, узел.dataset.name, узел.dataset.where); return;
    case 'contact-new': написатьКонтакту(узел); return;
    case 'regen': void перегенерировать(узел); return;
    case 'regen-cancel': void отменитьПерегенерацию(узел); return;
    case 'pick-other': {
      const имя = String(узел.closest('.hud-uc-sheet')?.querySelector('[data-f="имя"]')?.value || '').trim();
      if (имя && !(0,_user_chat_js__WEBPACK_IMPORTED_MODULE_19__  .ZJ)(имя, игрок())) void начатьЧат(узел, имя, узел.closest('.hud-uc-sheet')?.dataset.own || 'tp');
      return;
    }
    case 'retry': {
      const тело = узел.closest('.hud-phone-subbody');
      const место = тело && местоУзла(тело);
      const номер = номерУзла(узел);
      if (место && номер !== null && можноПисать(номер, узел, место)) запланироватьОтвет(ключМеста(номер, место), номер, { ...место, тело: null }, { повтор: true });
      return;
    }
    case 'reply-stop': остановитьОтвет(узел); return;
    case 'reply-now': ответПотом(узел, false); return;
    case 'later': {
      const да = узел.getAttribute('aria-checked') !== 'true';
      if (!ответПотом(узел, да)) return;
      узел.setAttribute('aria-checked', String(да));

      setTimeout(() => убратьЛист(узел.closest('.hud-uc-sheet')), 260);
      return;
    }
    case 'reply': case 'forward': case 'delete': {
      const пузырь = узел.closest('.hud-msg-bubble');
      узел.closest('.hud-reaction-palette')?.remove();
      if (!пузырь) return;
      if (что === 'reply') ответитьНа(пузырь);
      else if (что === 'forward') переслать(пузырь);
      else void удалить(пузырь);
      return;
    }
    case 'fwd-to': void переслатьВ(узел); return;
    case 'call-say': void сказатьВЗвонке(); return;
    case 'call-end': void завершитьЗвонок('я'); return;
    case 'call-close': if (звонок && звонок.сост === 'конец') { const з = звонок; з.уходит = true; clearInterval(часыЗвонка); часыЗвонка = 0; убратьЭкранПлавно(узел.closest('.hud-uc-call'), () => { if (звонок === з) звонок = null; }); } return;
    case 'call-tr': показатьРасшифровку(узел); return;
    case 'call-back': void вернутьсяКЗвонку(); return;
    case 'hand-take': case 'hand-return': case 'hand-how': void рукой(узел, что); return;
    case 'hand-unlock': {
      const пути = узел.closest('.hud-hand-bar')?.querySelector('.hud-hand-ways');
      if (пути) { пути.hidden = !пути.hidden; узел.setAttribute('aria-expanded', String(!пути.hidden)); }
      return;
    }
    default:
  }
}




async function вернутьСписок(номер, где) {
  for (let i = 0; i < 40; i++) {
    await пауза(i < 5 ? 60 : 120);
    const карта = картаПереписки(номер);
    if (!карта || !карта.querySelector('.hud-tab')) continue;
    const uidТел = где === 'phx' ? 'phone2-' : 'phone-';
    const вкладка = [...карта.querySelectorAll('.hud-tab[data-tab-id="phone"]')].find(т => String(т.dataset.target || '').startsWith('content-' + uidТел));
    if (вкладка && !вкладка.classList.contains('active')) { вкладка.click(); continue; }
    const плашка = карта.querySelector('.hud-hand-bar');
    const эмулятор = плашка ? плашка.closest('.hud-phone-emulator') : null;
    if (!плашка || !эмулятор) continue;
    эмулятор.classList.add('unlocked');
    const вид = плашка.closest('.hud-phone-app-view');
    if (вид && !вид.classList.contains('active')) { эмулятор.querySelector('.hud-phone-app[data-phone-app="messages"]')?.click(); continue; }
    return плашка;
  }
  return null;
}
async function рукой(узел, что) {
  const номер = номерУзла(узел);
  if (!можноПисать(номер)) return;
  const где = телефонУзла(узел);
  const владелец = владелецТелефона(основа.hudНомера(номер), где, основа.разборНомера(номер));
  const кто = (0,_utils_js__WEBPACK_IMPORTED_MODULE_6__  .FQ)(владелец) || 'владельца';
  if (что === 'hand-take') { (0,_phone_hand_js__WEBPACK_IMPORTED_MODULE_20__  .zT)(номер, где); тост('success', 'Телефон у вас', `Телефон ${кто} заблокирован — «Разблокировать», если знаете, как открыть.`); }
  else if (что === 'hand-return') { (0,_phone_hand_js__WEBPACK_IMPORTED_MODULE_20__  .Y7)(номер, где); тост('success', 'Телефон возвращён', `Телефон снова у ${кто}. Модель узнает об этом в следующем ответе.`); }
  else if (что === 'hand-how') { (0,_phone_hand_js__WEBPACK_IMPORTED_MODULE_20__  .yD)(номер, узел.dataset.how, где); тост('success', 'Телефон открыт', `Пишите контактам ${кто} от имени владельца — они не узнают, что это вы.`); }
  основа.перерисоватьНомер(номер);
  await вернутьСписок(номер, где);
}


function печатает(поле) {
  const тело = поле && поле.closest ? поле.closest('.hud-phone-subbody[data-user-chat]') : null;
  const место = тело && местоУзла(тело);
  const номер = тело ? номерУзла(тело) : null;
  if (!место || номер === null) return;
  const з = ждут.get(ключМеста(номер, место));
  if (!з || з.сост !== 'wait') return;
  clearTimeout(з.таймер);
  з.таймер = setTimeout(() => { void запроситьОтвет(ключМеста(номер, место)); }, ПАУЗА_ДО_ОТВЕТА);
}


function послеОтрисовки() { if (ждут.size) обновитьСтроки(); }




  }

};
