/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "render_holiday-prep_js";
export const __webpack_esm_ids__ = ["render_holiday-prep_js"];
export const __webpack_esm_modules__ = {

  "./render/holiday-prep.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "открытьПодготовку": () => (  открытьПодготовку)
  });

  var _utils_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./utils.js");
  var _lore_share_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./render/lore-share.js");
  var _settings_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./settings.js");
  var _i18n_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./i18n.js");
  var _assistant_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("./render/assistant.js");
  var _holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("./render/holiday-lore.js");
  var _holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("./render/holiday-gen.js");
  var _holiday_day_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("./render/holiday-day.js");
  var _turn_notes_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("./turn-notes.js");




























function контекст() { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } }
function сохранитьНастройки() { try { (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)().сохранить?.(); } catch (_) {   } }
const источник = (ключ) => _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0[ключ] !== false;


function промптПодготовки({ имя = '', о = '', когда = '', через = 0, ярмарка = false, встреча = false, кто = '', карточка = '', персона = '', лор = '', история = '', эпоха = '', язык = 'Russian', было = [] } = {}) {
  const блоки = [];
  if (карточка) блоки.push(`<character_card>\n${карточка}\n</character_card>`);
  if (персона) блоки.push(`<player_persona>\n${персона}\n</player_persona>`);
  if (лор) блоки.push(`<lorebook>\n${лор}\n</lorebook>`);
  if (история) блоки.push(`<recent_story>\n${история}\n</recent_story>`);
  const что = встреча ? `A meeting with ${кто || 'someone'} — «${имя}» —` : ярмарка ? `A fair${имя ? ` «${имя}»` : ''}` : `The holiday «${имя}»`;
  const user = `${блоки.length ? блоки.join('\n\n') + '\n\n' : ''}${что} comes in ${через} ${через === 1 ? 'day' : 'days'}${когда ? ` (${когда})` : ''}.${о ? ` What is known: ${о}` : ''}${эпоха ? `\n${эпоха}` : ''}

The player's character wants to get ready for it. Suggest 2 to 4 concrete preparation steps they could take before that day — ${встреча ? 'a plan for it: what to wear, a small gift or flowers, where exactly to go and how to get there, something to ask or tell them, what to book or arrange; the steps are the player\'s side only, never what the other person does or feels' : ярмарка ? 'what to bring to sell, what to look for, coin to set aside, whom to find there' : 'what to make, cook, sew, buy or gather, whom to invite or ask, what to rehearse'}.
- Fit the world, its era, technology and magic, and the character's situation${блоки.length ? ' from the materials' : ''}.
- Each step is one short sentence starting with a verb. Things to do, not outcomes: never decide what the character feels or how it goes.${было.length ? `\n- Earlier you suggested: ${было.join('; ')}. Now give different steps.` : ''}
- Write the steps in ${язык}.

Answer with JSON only, no other text:
{"steps": ["…", "…"]}`;
  const system = 'You are a helpful planner inside an ongoing roleplay story. You suggest concrete, playable steps that fit the world, and return structured data only.';
  return { system, user };
}


function разобратьПодготовку(ответ) {
  let s = String(ответ ?? '').replace(/<think(?:ing)?\b[^>]*>[\s\S]*?<\/think(?:ing)?>/gi, ' ');
  const код = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (код) s = код[1];
  const начало = s.search(/[[{]/);
  if (начало < 0) return [];
  s = s.slice(начало);
  const конец = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}'));
  if (конец < 0) return [];
  let д;
  try { д = JSON.parse((0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .HN)(s.slice(0, конец + 1)).replace(/,\s*([\]}])/g, '$1')); } catch (_) { return []; }
  const список = Array.isArray(д) ? д : Array.isArray(д?.steps) ? д.steps : Object.values(д || {}).find(Array.isArray) || [];
  return список.map(ш => String(typeof ш === 'object' && ш ? (ш.step ?? ш.text ?? '') : ш ?? '').replace(/^\s*\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 4);
}

const ДЕЙСТВИЯ = [
  ['both', 'Отправить модели и сохранить мне (визуально)'],
  ['me', 'Сохранить только мне (визуально)'],
  ['model', 'Отправить только модели'],
  ['none', 'Ничего не отправлять'],
];

let открыто = false;


async function открытьПодготовку(данные = {}) {
  if (открыто || !данные.ключ) return;
  открыто = true;
  const ctx = контекст();
  const с = (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)();
  let книгиВсе = [];
  try { книгиВсе = (await с.списокЛорбуков?.()) || []; } catch (_) { книгиВсе = []; }
  const свои = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l2)(ctx);
  const выбраны = new Set((Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks) && _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks.length ? _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks : свои).filter(к => книгиВсе.includes(к) || свои.includes(к)));
  const книги = [...new Set([...свои, ...книгиВсе])];
  const п = (s) => (0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)(s));

  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay';
  overlay.innerHTML = `
    <div class="hud-modal hud-holgen hud-prepgen" role="dialog" aria-modal="true" aria-label="${п('Подготовка')}">
      <div class="hud-modal-head"><span class="hud-holgen-orb" aria-hidden="true"></span><span class="hud-holgen-title">${п('Подготовка')} <b data-i18n-skip>«${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(данные.имя || '')}»</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(данные.срок || данные.когда || '')}</small></span><button type="button" class="hud-modal-x" aria-label="${п('Закрыть')}">✕</button></div>
      <div class="hud-modal-body">
        <div class="hud-holgen-sec"><span class="hud-holgen-lbl">${п('Откуда брать контекст')} <small>${п('необязательно')}</small></span>
          <div class="hud-holgen-src" role="group">
            <button type="button" class="hud-holgen-toggle" data-src="holidayUseLore" aria-pressed="${источник('holidayUseLore')}">📚 ${п('Лорбук')}</button>
            <button type="button" class="hud-holgen-toggle" data-src="holidayUsePersona" aria-pressed="${источник('holidayUsePersona')}">👤 ${п('Персона')}</button>
            <button type="button" class="hud-holgen-toggle" data-src="holidayUseCard" aria-pressed="${источник('holidayUseCard')}">🎭 ${п('Карточка')}</button>
            <button type="button" class="hud-holgen-toggle" data-src="holidayUseChat" aria-pressed="${источник('holidayUseChat')}">💬 ${п('Сообщения')}</button>
          </div>
          ${(0,_holiday_day_js__WEBPACK_IMPORTED_MODULE_7__  .ID)()}
          ${книги.length ? `<details class="hud-prepgen-books"${источник('holidayUseLore') ? '' : ' hidden'}><summary class="hud-holgen-note">${п('Какие лорбуки')}</summary><div class="hud-holgen-books">${книги.map(к => `<label class="hud-holgen-book"><input type="checkbox" value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(к)}"${выбраны.has(к) ? ' checked' : ''}><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(к)}</span></label>`).join('')}</div></details>` : ''}
        </div>
        <div class="hud-holgen-row"><label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Профиль подключения')}</span>${(0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .XH)()}</label>${(0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .cT)('holidayPrepMaxTokens')}</div>
        <div class="hud-holgen-actions"><button type="button" class="hud-holgen-run">✨ ${п('Сгенерировать')}</button><span class="hud-holgen-status" aria-live="polite"></span></div>
        <div class="hud-prepgen-result" hidden>
          <div class="hud-prepgen-top"><span class="hud-holgen-lbl">${п('Шаги подготовки')} <small>${п('галочка — взять')}</small></span><button type="button" class="hud-prepgen-again" title="${п('Сгенерировать заново')}">↻ ${п('Заново')}</button></div>
          <ol class="hud-prepgen-steps"></ol>
          <div class="hud-prepgen-what" role="radiogroup" aria-label="${п('Что сделать')}">${ДЕЙСТВИЯ.map(([к, подпись], i) => `<label class="hud-prepgen-opt"><input type="radio" name="hud-prepgen-what" value="${к}"${i === 0 ? ' checked' : ''}><span>${п(подпись)}</span></label>`).join('')}</div>
        </div>
        <div class="hud-prepgen-buttons"><button type="button" class="hud-prepgen-ok" hidden>${п('Готово')}</button><button type="button" class="hud-prepgen-cancel">${п('Отмена')}</button></div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const окно = overlay.querySelector('.hud-prepgen');
  const статус = окно.querySelector('.hud-holgen-status');
  const итог = окно.querySelector('.hud-prepgen-result');
  const список = окно.querySelector('.hud-prepgen-steps');
  const кнопка = окно.querySelector('.hud-holgen-run');
  const готово = окно.querySelector('.hud-prepgen-ok');
  let отмена = null, шаги = [], было = ((0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .HY)(данные.ключ)?.шаги) || [];

  const показать = () => {
    итог.hidden = готово.hidden = !шаги.length;
    список.innerHTML = шаги.map((ш, i) => `<li><label><input type="checkbox" data-i="${i}" checked><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(ш)}</span></label></li>`).join('');
  };

  let отписаться = () => {};
  const закрыть = () => { if (отмена) отмена.abort(); overlay.remove(); открыто = false; document.removeEventListener('keydown', поEsc, true); отписаться(); };
  const поEsc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); закрыть(); } };
  document.addEventListener('keydown', поEsc, true);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) закрыть(); });
  окно.querySelector('.hud-modal-x').addEventListener('click', закрыть);
  окно.querySelector('.hud-prepgen-cancel').addEventListener('click', закрыть);
  окно.querySelector('.hud-holgen-books')?.addEventListener('change', () => {
    _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks = [...окно.querySelectorAll('.hud-holgen-book input:checked')].map(и => и.value); сохранитьНастройки();
  });
  отписаться = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .Qc)(окно, статус, сохранитьНастройки);
  (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .pd)(окно, 'holidayPrepMaxTokens', сохранитьНастройки);
  (0,_holiday_day_js__WEBPACK_IMPORTED_MODULE_7__  .M5)(окно, сохранитьНастройки);

  окно.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !t.dataset.src) return;
    const вкл = t.getAttribute('aria-pressed') !== 'true';
    t.setAttribute('aria-pressed', String(вкл));
    _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0[t.dataset.src] = вкл; сохранитьНастройки();
    if (t.dataset.src === 'holidayUseLore') { const б = окно.querySelector('.hud-prepgen-books'); if (б) б.hidden = !вкл; }
  });

  const сгенерировать = async () => {
    if (отмена) { отмена.abort(); return; }
    const ctx2 = контекст();
    if (!ctx2) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Таверна ещё не готова'); return; }
    if (!await (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  ._j)(окно)) return;
    отмена = new AbortController();
    const { signal } = отмена;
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
      const { system, user } = промптПодготовки({
        имя: данные.модели || данные.имя, о: данные.о, когда: данные.когда, через: данные.через, ярмарка: данные.ярмарка, встреча: !!данные.встреча, кто: данные.кто || '',
        карточка: карта ? `${карта.name}\n${карта.text}` : '', персона, лор, история, эпоха: (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .ng)(), язык: (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .PJ)(), было,
      });
      статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Модель думает…');
      window.__tavernOSHudSkipInject = (window.__tavernOSHudSkipInject || 0) + 1;
      безHud = true;
      let таймерОжидания = 0;
      const raw = await Promise.race([
        (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .e1)(ctx2, system, user, signal, (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .t_)(окно, 'holidayPrepMaxTokens', сохранитьНастройки)),
        new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('модель молчит дольше') + ' ' + (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l4)() / 1000 + ' с')); отмена?.abort(); }, (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l4)()); }),
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true })),
      ]).finally(() => clearTimeout(таймерОжидания));
      signal.throwIfAborted();
      const новые = разобратьПодготовку((0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .Uw)(raw));
      if (!новые.length) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('в ответе модели не нашлось шагов подготовки — попробуйте ещё раз или другой профиль'));
      шаги = новые;
      было = было.concat(новые).slice(-8);
      статус.textContent = '';
      показать();
    } catch (e) {
      статус.textContent = e && e.name === 'AbortError' ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Отменено') : (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Не получилось:') + ' ' + (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .bk)(e);
      if (!(e && e.name === 'AbortError')) console.warn('[TavernOS HUD] Подготовка:', e);
    } finally {
      if (безHud) window.__tavernOSHudSkipInject = Math.max(0, (window.__tavernOSHudSkipInject || 1) - 1);
      отмена = null;
      кнопка.textContent = '✨ ' + (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Сгенерировать');
      окно.classList.remove('is-busy');
    }
  };
  кнопка.addEventListener('click', сгенерировать);
  окно.querySelector('.hud-prepgen-again').addEventListener('click', сгенерировать);

  готово.addEventListener('click', () => {
    const что = окно.querySelector('input[name="hud-prepgen-what"]:checked')?.value || 'both';
    const взяты = [...список.querySelectorAll('input[type="checkbox"]')].filter(и => и.checked).map(и => шаги[+и.dataset.i]).filter(Boolean);

    if (что === 'none') { закрыть(); return; }
    if (!взяты.length) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Отметьте хотя бы один шаг'); return; }
    const модели = что === 'model' || что === 'both';
    const мне = что === 'me' || что === 'both';


    const вести = модели && (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .Uh)();
    if (модели && !вести) {
      const текст = `${данные.текст}. Preparation the player chose: ${взяты.map((ш, i) => `${i + 1}) ${ш.replace(/[.!…\s]+$/u, '')}`).join('; ')}. Let the character's preparations show in the story where it fits; never decide how it goes.`;
      if (!(0,_turn_notes_js__WEBPACK_IMPORTED_MODULE_8__["добавитьПодсказку"])('holidayPrep', текст, данные.ключ)) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Очередь подсказок полна (до трёх на ответ) — отправьте после следующего ответа.'); return; }
    }
    if (мне || вести) (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .Jq)(данные.ключ, взяты, { вести, показ: мне, дата: данные.дата, имя: данные.имя, модели: данные.модели, ярмарка: данные.ярмарка });
    (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .cg)(данные.ключ, 'yes');
    закрыть();
    try { (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)().перерисовать?.(); } catch (_) {   }
  });
}




  }

};
