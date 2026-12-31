/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "render_place-gen_js";
export const __webpack_esm_ids__ = ["render_place-gen_js"];
export const __webpack_esm_modules__ = {

  "./render/place-gen.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "открытьПравилаМеста": () => (  открытьПравилаМеста)
  });

  var _utils_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./utils.js");
  var _lore_share_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./render/lore-share.js");
  var _settings_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./settings.js");
  var _i18n_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./i18n.js");
  var _assistant_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("./render/assistant.js");
  var _holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("./render/holiday-lore.js");
  var _holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("./render/holiday-gen.js");
  var _holiday_day_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("./render/holiday-day.js");
  var _char_limit_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("./render/char-limit.js");
  var _place_lore_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("./render/place-lore.js");

























function контекст() { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } }
function сохранитьНастройки() { try { (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)().сохранить?.(); } catch (_) {   } }
const источник = (ключ) => _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0[ключ] !== false;


function промптМеста({ место = '', адрес = '', карточка = '', персона = '', лор = '', история = '', дата = '', время = '', эпоха = '', язык = 'Russian', пожелание = '', правила = true, власть = true } = {}) {
  const блоки = [];
  const желание = String(пожелание || '').trim();
  if (желание) блоки.push(`<player_wish>\n${желание}\n</player_wish>`);
  if (карточка) блоки.push(`<character_card>\n${карточка}\n</character_card>`);
  if (персона) блоки.push(`<player_persona>\n${персона}\n</player_persona>`);
  if (лор) блоки.push(`<lorebook>\n${лор}\n</lorebook>`);
  if (история) блоки.push(`<recent_story>\n${история}\n</recent_story>`);
  const что = [правила && 'rules', власть && 'power'].filter(Boolean);
  const user = `${блоки.length ? блоки.join('\n\n') + '\n\n' : ''}Place: «${место}».${адрес && адрес !== место ? ` The scene is now at: ${адрес}.` : ''}${эпоха ? `\n${эпоха}` : ''}${дата ? `\nThe story's date now: ${дата}${время ? ', ' + время : ''}.` : ''}

Describe this place's local order as the people who live here know it.${правила ? `
- rules: 3 to 7 rules in force here that a visitor could actually run into — curfews and gates, market days, tolls, bans (no felling in the grove), weapons, who may enter where. Concrete and local, not general morals. Fields: "rule" (one short sentence); "when": "always", "day", "night" or "HH:MM-HH:MM"; "when_text" (short wording of when, or empty); "days": [] or some of "mon","tue","wed","thu","fri","sat","sun"; "who" (whom it binds — everyone, strangers, women, the unarmed…); "where" (the part of the place it concerns, empty if the whole place); "if_broken" (what usually follows).` : ''}${власть ? `
- power: 4 to 7 entries — who holds each kind of authority here. Fields: "area": one of land, bridge, toll, market, court, guards, complaints, church, crossing, other; "label" (short name of that authority); "holder" (a person, family or body); "note" (short detail, or empty). Power may be split and overlap — the land of one lord, the bridge of another, armed men answering to a third. Show that where the world suggests it.` : ''}
- ${блоки.length ? 'Use the materials — places, people, customs and history of this world — and stay consistent with the story so far. Invent only what fits them.' : 'There are no materials: invent from the place name and the era alone.'} Do not force any one real culture.${желание ? '\n- The player asked for something: see <player_wish>. Follow it as far as the world allows.' : ''}
- Write all values in ${язык}.

Answer with JSON only, no other text:
{${что.map(к => к === 'rules' ? '"rules": [{"rule": "…", "when": "night", "when_text": "…", "days": [], "who": "…", "where": "", "if_broken": "…"}]' : '"power": [{"area": "land", "label": "…", "holder": "…", "note": ""}]').join(', ')}}`;
  const system = 'You are a worldbuilder for an ongoing roleplay story. You invent concrete, playable local detail that fits the world, and return structured data only.';
  return { system, user };
}

let открыто = false;


async function открытьПравилаМеста({ адрес = '', время = '', дата = '' } = {}) {
  if (открыто) return;
  открыто = true;
  const ctx = контекст();
  const с = (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)();
  let книгиВсе = [];
  try { книгиВсе = (await с.списокЛорбуков?.()) || []; } catch (_) { книгиВсе = []; }
  const свои = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l2)(ctx);
  const выбраны = new Set((Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks) && _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks.length ? _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks : свои).filter(к => книгиВсе.includes(к) || свои.includes(к)));
  const книги = [...new Set([...свои, ...книгиВсе])];
  const части = (0,_place_lore_js__WEBPACK_IMPORTED_MODULE_9__  .tO)(адрес);
  const п = (s) => (0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)(s));

  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay';
  overlay.innerHTML = `
    <div class="hud-modal hud-holgen hud-plcgen" role="dialog" aria-modal="true" aria-label="${п('Правила и власть места')}">
      <div class="hud-modal-head"><span class="hud-holgen-orb" aria-hidden="true"></span><span class="hud-holgen-title">${п('Правила и власть места')}<small>${п('модель опишет порядки и власть — вы выберете, что оставить')}</small></span><button type="button" class="hud-modal-x" aria-label="${п('Закрыть')}">✕</button></div>
      <div class="hud-modal-body">
        <div class="hud-holgen-sec"><span class="hud-holgen-lbl">${п('Какое место')}</span>
          ${части.length > 1 ? `<div class="hud-holgen-src hud-plcgen-parts" role="group" aria-label="${п('Какое место')}">${части.map((ч, i) => `<button type="button" class="hud-holgen-toggle" data-part="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(ч)}" aria-pressed="${i === 0}">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(ч)}</button>`).join('')}</div>` : ''}
          <input type="text" class="hud-plcgen-name" value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(части[0] || '')}" placeholder="${п('Деревня, город, переправа, дом…')}">
        </div>
        <div class="hud-holgen-sec"><span class="hud-holgen-lbl">${п('Что узнать')}</span>
          <div class="hud-holgen-src" role="group">
            <button type="button" class="hud-holgen-toggle" data-what="rules" aria-pressed="true">📜 ${п('Правила')}</button>
            <button type="button" class="hud-holgen-toggle" data-what="power" aria-pressed="true">⚖️ ${п('Власть')}</button>
          </div>
        </div>
        <div class="hud-holgen-sec"><span class="hud-holgen-lbl">${п('Откуда брать контекст')} <small>${п('необязательно')}</small></span>
          <div class="hud-holgen-src" role="group" aria-label="${п('Откуда брать контекст')}">
            <button type="button" class="hud-holgen-toggle" data-src="holidayUseLore" aria-pressed="${источник('holidayUseLore')}">📚 ${п('Лорбук')}</button>
            <button type="button" class="hud-holgen-toggle" data-src="holidayUsePersona" aria-pressed="${источник('holidayUsePersona')}">👤 ${п('Персона')}</button>
            <button type="button" class="hud-holgen-toggle" data-src="holidayUseCard" aria-pressed="${источник('holidayUseCard')}">🎭 ${п('Карточка')}</button>
            <button type="button" class="hud-holgen-toggle" data-src="holidayUseChat" aria-pressed="${источник('holidayUseChat')}">💬 ${п('Сообщения')}</button>
          </div>
          ${(0,_holiday_day_js__WEBPACK_IMPORTED_MODULE_7__  .ID)()}
          ${книги.length ? `<details class="hud-prepgen-books"${источник('holidayUseLore') ? '' : ' hidden'}><summary class="hud-holgen-note">${п('Какие лорбуки')}</summary><div class="hud-holgen-books">${книги.map(к => `<label class="hud-holgen-book"><input type="checkbox" value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(к)}"${выбраны.has(к) ? ' checked' : ''}><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(к)}</span>${свои.includes(к) ? `<small>${п('этого чата')}</small>` : ''}</label>`).join('')}</div></details>` : ''}
        </div>
        <div class="hud-holgen-row"><label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Профиль подключения')}</span>${(0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .XH)()}</label>${(0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .cT)('placeGenMaxTokens')}</div>
        <label class="hud-holgen-field hud-holgen-wish-field"><span class="hud-holgen-lbl">${п('Пожелание')}</span>
          <textarea class="hud-holgen-wish hud-plcgen-wish" rows="2" placeholder="${п('Например: город держит строгий епископ, а мост — гильдия')}"></textarea></label>
          ${(0,_char_limit_js__WEBPACK_IMPORTED_MODULE_8__  .cj)('placeWishChars')}
        <div class="hud-holgen-actions"><button type="button" class="hud-holgen-run">✨ ${п('Сгенерировать')}</button><span class="hud-holgen-status" aria-live="polite"></span></div>
        <div class="hud-holgen-result" hidden></div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const окно = overlay.querySelector('.hud-plcgen');
  const статус = окно.querySelector('.hud-holgen-status');
  const итог = окно.querySelector('.hud-holgen-result');
  const кнопка = окно.querySelector('.hud-holgen-run');
  const поле = окно.querySelector('.hud-plcgen-name');
  let отмена = null, найдено = null, дляМеста = '';

  const показать = () => {
    итог.hidden = !найдено;
    if (!найдено) { итог.innerHTML = ''; return; }
    const пункт = (вид, х, i, тело) => `<li data-kind="${вид}" data-i="${i}"${х.убран ? ' class="is-off"' : ''}><span class="hud-holgen-name">${тело}</span><button type="button" class="hud-holgen-x" aria-pressed="${!!х.убран}" aria-label="${п(х.убран ? 'Вернуть' : 'Не брать')}" title="${п(х.убран ? 'Вернуть' : 'Не брать')}">${х.убран ? '↺' : '✕'}</button></li>`;
    const берём = найдено.правила.filter(х => !х.убран).length + найдено.власть.filter(х => !х.убран).length;
    const было = (0,_place_lore_js__WEBPACK_IMPORTED_MODULE_9__  .QO)().some(м => м.имя.toLowerCase() === дляМеста.toLowerCase());
    итог.innerHTML = (найдено.правила.length ? `<div class="hud-holgen-lbl">📜 ${п('Правила')} · ${найдено.правила.length} <small>${п('крестик — не брать')}</small></div><ul class="hud-holgen-list">${найдено.правила.map((х, i) => пункт('rule', х, i, `<b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(х.текст)}</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)([х.когдаСлово, х.кого, х.где, х.иначе].filter(Boolean).join(' · '))}</small>`)).join('')}</ul>` : '')
      + (найдено.власть.length ? `<div class="hud-holgen-lbl">⚖️ ${п('Власть')} · ${найдено.власть.length}</div><ul class="hud-holgen-list">${найдено.власть.map((х, i) => пункт('power', х, i, `<b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(х.подпись || х.сфера)} — ${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(х.кто)}</b>${х.заметка ? `<small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(х.заметка)}</small>` : ''}`)).join('')}</ul>` : '')
      + `<button type="button" class="hud-holgen-add"${берём ? '' : ' disabled'}>${п(было ? 'Заменить описание места' : 'Сохранить для места')} «${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(дляМеста)}» · ${берём}</button>`;
  };

  let отписаться = () => {};
  const закрыть = () => { if (отмена) отмена.abort(); overlay.remove(); открыто = false; document.removeEventListener('keydown', поEsc, true); отписаться(); };
  const поEsc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); закрыть(); } };
  document.addEventListener('keydown', поEsc, true);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) закрыть(); });
  окно.querySelector('.hud-modal-x').addEventListener('click', закрыть);

  окно.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.part !== undefined) {
      окно.querySelectorAll('[data-part]').forEach(б => б.setAttribute('aria-pressed', String(б === t)));
      поле.value = t.dataset.part;
    } else if (t.dataset.what) {
      t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
    } else if (t.dataset.src) {
      const вкл = t.getAttribute('aria-pressed') !== 'true';
      t.setAttribute('aria-pressed', String(вкл));
      _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0[t.dataset.src] = вкл; сохранитьНастройки();
      if (t.dataset.src === 'holidayUseLore') { const б = окно.querySelector('.hud-prepgen-books'); if (б) б.hidden = !вкл; }
    } else if (t.matches('.hud-holgen-x')) {
      const li = t.closest('li');
      const х = (li.dataset.kind === 'rule' ? найдено.правила : найдено.власть)[+li.dataset.i];
      х.убран = !х.убран; показать();
    } else if (t.matches('.hud-holgen-add')) {
      const чисто = (список) => список.filter(х => !х.убран).map(({ убран, ...х }) => х);
      const id = (0,_place_lore_js__WEBPACK_IMPORTED_MODULE_9__  .uy)(дляМеста, { правила: чисто(найдено.правила), власть: чисто(найдено.власть) });
      статус.textContent = id ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Сохранено — карточка «Правила места» обновится') : (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Нечего сохранять');
      найдено = null; показать();
      try { (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)().перерисовать?.(); } catch (_) {   }
    }
  });
  окно.querySelector('.hud-holgen-books')?.addEventListener('change', () => {
    _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks = [...окно.querySelectorAll('.hud-holgen-book input:checked')].map(и => и.value); сохранитьНастройки();
  });
  отписаться = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .Qc)(окно, статус, сохранитьНастройки);
  (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .pd)(окно, 'placeGenMaxTokens', сохранитьНастройки);
  (0,_holiday_day_js__WEBPACK_IMPORTED_MODULE_7__  .M5)(окно, сохранитьНастройки);
  (0,_char_limit_js__WEBPACK_IMPORTED_MODULE_8__  .YN)(окно, [[окно.querySelector('.hud-lim'), окно.querySelector('.hud-plcgen-wish')]], { сохранить: сохранитьНастройки });

  кнопка.addEventListener('click', async () => {
    if (отмена) { отмена.abort(); return; }
    const ctx2 = контекст();
    if (!ctx2) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Таверна ещё не готова'); return; }
    if (!await (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  ._j)(окно)) return;
    const место = String(поле.value || '').trim();
    if (!место) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Назовите место'); return; }
    const правила = окно.querySelector('[data-what="rules"]').getAttribute('aria-pressed') === 'true';
    const власть = окно.querySelector('[data-what="power"]').getAttribute('aria-pressed') === 'true';
    if (!правила && !власть) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Выберите правила, власть или и то и другое'); return; }
    отмена = new AbortController();
    const { signal } = отмена;
    найдено = null; показать();
    кнопка.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Остановить');
    окно.classList.add('is-busy');
    let безHud = false;
    try {
      статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Собираю контекст…');
      const карта = источник('holidayUseCard') ? (0,_assistant_js__WEBPACK_IMPORTED_MODULE_4__["карточкаПерсонажа"])(ctx2) : null;
      const персона = источник('holidayUsePersona') ? (0,_assistant_js__WEBPACK_IMPORTED_MODULE_4__["персонаИгрока"])(ctx2) : '';
      const история = источник('holidayUseChat') ? (0,_holiday_day_js__WEBPACK_IMPORTED_MODULE_7__  .gN)(ctx2.chat) : '';
      let лор = '';
      if (источник('holidayUseLore')) {
        const имена = [...окно.querySelectorAll('.hud-holgen-book input:checked')].map(и => и.value);
        const записи = имена.length && с.лорбуки ? await с.лорбуки(имена, '', true) : [];
        signal.throwIfAborted();
        лор = (0,_lore_share_js__WEBPACK_IMPORTED_MODULE_1__  .O)(записи);
      }
      const { system, user } = промптМеста({
        место, адрес, карточка: карта ? `${карта.name}\n${карта.text}` : '', персона, лор, история, дата, время,
        эпоха: (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .ng)(), язык: (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .PJ)(), пожелание: (0,_char_limit_js__WEBPACK_IMPORTED_MODULE_8__  .Yh)(окно.querySelector('.hud-plcgen-wish')?.value, 'placeWishChars'), правила, власть,
      });
      статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Модель думает…');
      window.__tavernOSHudSkipInject = (window.__tavernOSHudSkipInject || 0) + 1;
      безHud = true;
      let таймерОжидания = 0;
      const raw = await Promise.race([
        (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .e1)(ctx2, system, user, signal, (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .t_)(окно, 'placeGenMaxTokens', сохранитьНастройки)),
        new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('модель молчит дольше') + ' ' + (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l4)() / 1000 + ' с')); отмена?.abort(); }, (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l4)()); }),
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true })),
      ]).finally(() => clearTimeout(таймерОжидания));
      signal.throwIfAborted();
      найдено = (0,_place_lore_js__WEBPACK_IMPORTED_MODULE_9__  .zz)((0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .Uw)(raw));
      if (!найдено) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('в ответе модели не нашлось правил и власти в нужном виде — попробуйте ещё раз или другой профиль'));
      дляМеста = место;
      статус.textContent = '';
      показать();
    } catch (e) {
      статус.textContent = e && e.name === 'AbortError' ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Отменено') : (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Не получилось:') + ' ' + (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .bk)(e);
      if (!(e && e.name === 'AbortError')) console.warn('[TavernOS HUD] Правила места:', e);
    } finally {
      if (безHud) window.__tavernOSHudSkipInject = Math.max(0, (window.__tavernOSHudSkipInject || 1) - 1);
      отмена = null;
      кнопка.textContent = '✨ ' + (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Сгенерировать');
      окно.classList.remove('is-busy');
    }
  });
}




  }

};
