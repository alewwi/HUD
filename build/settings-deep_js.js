/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "settings-deep_js";
export const __webpack_esm_ids__ = ["settings-deep_js"];
export const __webpack_esm_modules__ = {

  "./settings-deep.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
  __webpack_require__.d(__webpack_exports__, {
    "подключитьРазделы": () => (  подключитьРазделы),
    "разметкаВыбораСводки": () => (  разметкаВыбораСводки),
    "разметкаГлубокой": () => (  разметкаГлубокой),
    "разметкаРазмеров": () => (  разметкаРазмеров),
    "разметкаСвоихСтатов": () => (  разметкаСвоихСтатов),
    "разметкаСжатия": () => (  разметкаСжатия),
    "собратьДеревья": () => (  собратьДеревья)
  });
  var _settings_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./settings.js");
  var _utils_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./utils.js");
  var _i18n_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./i18n.js");
  var _confirm_erase_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./confirm-erase.js");
  var _deep_fields_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("./deep-fields.js");
  var _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("./compact-fields.js");
  var _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("./summary-fields.js");
  var _hud_block_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("./hud-block.js");
  var _offload_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("./offload.js");
  var _render_summary_card_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("./render/summary-card.js");
  var _token_budget_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__("./token-budget.js");
  var _stats_chat_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__("./stats-chat.js");
  var _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__("./custom-stats.js");




























function разметкаГлубокой() {
  return `<details class="hud-set-group hud-set-sub hud-fine" id="hud-fine">
    <summary>🔬 Глубокая настройка <span class="hud-fine-count"></span></summary>
    <div class="hud-set-body">
      <div class="hud-set-note">Внутри каждого блока — каждое поле, а где в поле несколько данных, то и каждое из них. Снятая галочка убирает это из промта (инструкции модели) (модель перестаёт писать) и с карточки — и в старых сообщениях тоже. Блок целиком выключается галочками выше.</div>
      <label class="hud-set-check hud-fine-comms" title="Современный мир, где люди пишут друг другу бумажные письма">✉️ Связь в современности:
        <select id="hud-modern-comms" class="hud-theme-select-input">
          ${[['phone', '📱 Телефон'], ['letters', '✉️ Письма вместо телефона'], ['both', '📱✉️ Телефон и письма']].map(([к, п]) => `<option value="${к}"${(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.modernComms || 'phone') === к ? ' selected' : ''}>${п}</option>`).join('')}
        </select>
      </label>
      <div class="hud-set-note">Для современных миров, где пишут письма: эпистолярный роман, пансион, переписка через океан, мир без связи. «Письма вместо телефона» убирают телефон из промта, модель ведёт письма — с конвертом, доставкой и статусом, — и в карточке появляется вкладка «Письма». «Телефон и письма» оставляют оба. В средневековье письма и так в шкатулке.</div>
      <div class="hud-fine-tree" id="hud-fine-tree"></div>
      <div class="hud-set-apps"><button type="button" class="hud-theme-act" id="hud-fine-all" title="Снова включить все поля всех блоков в глубокой настройке">Включить всё</button></div>
    </div>
  </details>`;
}

function деревоГлубокой() {
  const выкл = new Set((0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .L1)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0));
  const галка = (путь, имя, класс = '') => `<label class="hud-set-check hud-fine-item${класс}"><input type="checkbox" data-deep="${путь}" ${выкл.has(путь) ? '' : 'checked'}> <span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(имя)}</span></label>`;
  return разделЧисел() + (0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .wA)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0).map(р => {
    const группы = р.группы.map(г => {
      const поля = г.поля.map(([к, имя, под]) => {
        const путь = (г.код || р.код) + '.' + к;
        const подметки = под ? `<div class="hud-fine-subs"${выкл.has(путь) ? ' data-off' : ''}>${под.map(([пк, пимя]) => галка(путь + '.' + пк, пимя, ' is-sub')).join('')}</div>` : '';
        return `<div class="hud-fine-field">${галка(путь, имя)}${подметки}</div>`;
      }).join('');

      return р.группы.length > 1 ? `<details class="hud-set-group hud-set-sub hud-fine-grp"><summary>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(г.имя)}</summary><div class="hud-set-body">${поля}</div></details>` : поля;
    }).join('');


    const пути = р.группы.flatMap(г => г.поля.map(([к]) => (г.код || р.код) + '.' + к)).join(' ');
    return `<details class="hud-set-group hud-set-sub hud-fine-sec" data-sec="${[...new Set(р.группы.map(г => г.код || р.код))].join(' ')}" data-paths="${пути}"><summary>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(р.имя)} <span class="hud-fine-count"></span></summary><div class="hud-set-body">${группы}</div></details>`;
  }).join('');
}


function разделЧисел() {
  return `<details class="hud-set-group hud-set-sub hud-fine-nums"><summary>🔢 Сколько за ход</summary><div class="hud-set-body">
    <div class="hud-set-note">0 — без числа: сколько даёт сюжет. Число модель держит как цель, но ничего не выдумывает, если писать не о чем.</div>
    ${_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .yU.map(ч => `<label class="hud-set-check hud-fine-num" title="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ч.о)}."><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ч.имя)}</span><input type="number" class="hud-set-num" data-per-turn="${ч.ключ}" min="0" max="${ч.макс}" step="1" value="${(0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .BQ)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, ч.ключ)}"></label>`).join('')}
  </div></details>`;
}

const выклСколько = (n) => (n ? ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .Rn)() ? `(${n} off)` : `(${n} выкл.)`) : '');
function счётчики(корень) {
  const выкл = (0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .L1)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0);
  const общий = корень.querySelector(':scope > summary .hud-fine-count');
  if (общий) общий.textContent = выклСколько(выкл.length);
  корень.querySelectorAll('.hud-fine-sec').forEach(р => {
    const пути = (р.dataset.paths || '').split(' ').filter(Boolean);
    const коды = р.dataset.sec.split(' ');
    const n = пути.length ? выкл.filter(п => пути.some(x => п === x || п.startsWith(x + '.'))).length : выкл.filter(п => коды.includes(п.split('.')[0])).length;
    const м = р.querySelector(':scope > summary .hud-fine-count');
    if (м) м.textContent = выклСколько(n);
  });
}






function разметкаСжатия() {
  return `<details class="hud-set-group hud-set-sub hud-squeeze" id="hud-squeeze">
    <summary>🗜️ Сжатые значения <span class="hud-fine-count"></span></summary>
    <div class="hud-set-body">
      <label class="hud-set-check" title="Промт перестаёт просить «как можно подробнее»: у отмеченных полей появляется жёсткий размер — сколько слов и пунктов. HUD короче, ответ дешевле и быстрее. Размеры — в «Глубокой настройке» ниже."><input type="checkbox" id="hud-compact" ${_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudCompact === true ? 'checked' : ''}><span>🗜️ Сжимать значения полей</span></label>
      <div class="hud-set-note">Отмеченные поля модель пишет коротко, в пределах размера: мысли — до 15 слов, ключевые мысли — до 3 пунктов по 6 слов, дневник — до 80 слов. Неотмеченные — как прежде, подробно. Поле выключенного блока не сжимается — его и так нет в промте (инструкции модели).</div>
      <div class="hud-fine-tree" id="hud-squeeze-tree"></div>
      <div class="hud-set-apps"><button type="button" class="hud-theme-act" id="hud-squeeze-all" title="Сжать все поля из списка">Отметить все</button><button type="button" class="hud-theme-act" id="hud-squeeze-none" title="Вернуть всем полям обычную длину">Снять все</button></div>
    </div>
  </details>`;
}

function разметкаРазмеров() {
  return `<details class="hud-set-group hud-set-sub hud-sizes" id="hud-sizes">
    <summary>🎛️ Глубокая настройка <span class="hud-fine-count"></span></summary>
    <div class="hud-set-body">
      <div class="hud-set-note">Размер каждого сжатого поля: сколько слов, а у списков — сколько пунктов и слов в каждом (0 пунктов — сколько угодно, каждый короткий). Правки вступают в силу по «Сохранить». «По умолчанию» возвращает встроенные размеры всем полям.</div>
      <div class="hud-sizes-list" id="hud-sizes-list"></div>
      <div class="hud-set-apps"><button type="button" class="hud-theme-act" id="hud-sizes-save" title="Запомнить размеры, заданные выше">Сохранить</button><button type="button" class="hud-theme-act" id="hud-sizes-default" title="Вернуть всем сжатым полям размеры по умолчанию">По умолчанию</button></div>
    </div>
  </details>`;
}

function деревоСжатия() {
  const снято = new Set(Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff) ? _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff : []);
  return _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .ir.map(г => `<details class="hud-set-group hud-set-sub hud-fine-grp"><summary>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(г.имя)}</summary><div class="hud-set-body">${г.поля.map(([путь, имя]) =>
    `<label class="hud-set-check hud-fine-item"><input type="checkbox" data-squeeze="${путь}" ${снято.has(путь) ? '' : 'checked'}> <span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(имя)}<small class="hud-sizes-hint">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .f2)((0,_compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .RP)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, путь)))}</small></span></label>`).join('')}</div></details>`).join('');
}

function списокРазмеров() {
  const число = (путь, ключ, значение, мин, макс) => `<input type="number" class="hud-set-num" data-size="${путь}" data-k="${ключ}" min="${мин}" max="${макс}" step="1" value="${значение}">`;
  return _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .ir.map(г => `<details class="hud-set-group hud-set-sub hud-fine-grp"><summary>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(г.имя)}</summary><div class="hud-set-body">${г.поля.map(([путь, имя]) => {
    const л = (0,_compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .RP)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, путь);
    const своё = !!(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactLimits && _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactLimits[путь]);
    const поля = 'i' in л
      ? `${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('не больше')} ${число(путь, 'i', л.i, 0, _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .OD)} ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('пунктов по')} ${число(путь, 'w', л.w, 1, _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .Be)} ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('слов')}`
      : `${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('не больше')} ${число(путь, 'w', л.w, 1, _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .Be)} ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('слов')}`;
    return `<div class="hud-sizes-row${своё ? ' is-own' : ''}"><span class="hud-sizes-name">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(имя)}</span><span class="hud-sizes-val">${поля}</span></div>`;
  }).join('')}</div></details>`).join('');
}

function счётчикиСжатия() {
  const сжато = document.querySelector('#hud-squeeze > summary .hud-fine-count');
  if (сжато) {
    const n = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudCompact === true ? _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .UO.length - (Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff) ? _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff.filter(п => _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .UO.includes(п)).length : 0) : 0;
    сжато.textContent = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudCompact === true ? ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .Rn)() ? `(${n} compressed)` : `(сжато: ${n})`) : ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .Rn)() ? '(off)' : '(выкл.)');
  }
  const размеры = document.querySelector('#hud-sizes > summary .hud-fine-count');
  if (размеры) { const n = Object.keys((0,_compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .$p)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactLimits)).length; размеры.textContent = n ? ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .Rn)() ? `(${n} changed)` : `(изменено: ${n})`) : ''; }
}






function разметкаВыбораСводки() {
  return `<details class="hud-set-group hud-set-sub hud-sumpick" id="hud-sumpick">
    <summary><span class="hud-sumpick-title">📋 Что входит в сводку</span> <span class="hud-sumpick-now"></span></summary>
    <div class="hud-set-body">
      <div class="hud-set-note">Отмеченное уходит модели в сводке [HUD_SUMMARY] каждого старого хода. Основа — то, что сводка писала всегда; остальное — любые данные HUD на ваш выбор. Каждый пункт сверх основы — ещё немного токенов за каждый старый ход в истории. Сам чат не меняется.</div>
      <div class="hud-set-note hud-sumpick-warn" hidden></div>
      <div class="hud-sumpick-acts"><button type="button" class="hud-theme-act" id="hud-sumpick-base" title="Вернуть сводку как была: дата, время, погода, кто где, событие хода и новое">Как было</button><button type="button" class="hud-theme-act" id="hud-sumpick-none" title="Снять все галочки: старые HUD уйдут модели без сводки">Снять всё</button></div>
      <div class="hud-sumpick-preview" aria-live="polite"></div>
      <div class="hud-sumpick-tree" id="hud-sumpick-tree"></div>
    </div>
  </details>`;
}

function деревоСводки() {
  const выбор = (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .M7)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0);
  return _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .zv.map(р => {

    const выкл = р.группы.every(г => г.поля.every(([путь]) => (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .V9)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, путь)));
    const группы = р.группы.map(г => `<div class="hud-sumpick-grp">${р.группы.length > 1 ? `<span class="hud-sumpick-gname">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)(г.имя))}</span>` : ''}<div class="hud-sumpick-chips">${г.поля.map(([путь, имя]) => {
      const тихо = !выкл && (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .V9)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, путь);
      return `<label class="hud-sumpick-chip${тихо ? ' is-muted' : ''}"${тихо ? ` title="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Выключено в настройках: в сводку не попадёт'))}"` : ''}><input type="checkbox" data-sum="${путь}"${выбор.has(путь) ? ' checked' : ''}><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)(имя))}</span></label>`;
    }).join('')}</div></div>`).join('');

    return `<details class="hud-sumpick-sec${р.код === 'base' ? ' is-base' : ''}${выкл ? ' is-off' : ''}" data-sec="${р.код}"><summary class="hud-sumpick-head"><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)(р.имя))}</span><small class="hud-sumpick-count"></small>${выкл ? `<small class="hud-sumpick-offnote">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('блок выключен'))}</small>` : ''}</summary><div class="hud-sumpick-body">${группы}</div></details>`;
  }).join('');
}



function подписьВыбора() {
  const выбор = (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .M7)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0);
  if (!выбор.size) return (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('ничего — сводки нет');
  const вся = _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .rF.every(п => выбор.has(п));

  const имена = [...new Set(_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .dM.filter(п => выбор.has(п) && !(вся && _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .rF.includes(п))).map(п => (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)((0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .VY)(п)).toLowerCase()))];
  const n = вся ? 4 : 6;
  const список = имена.length <= n ? имена.join(', ') : имена.slice(0, n).join(', ') + ((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .Rn)() ? ` and ${имена.length - n} more` : ` и ещё ${имена.length - n}`);
  if (!вся) return список;
  return имена.length ? `${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('основа')} + ${список}` : (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('основа: дата, время, погода, кто где, событие, новое');
}

function счётчикиСводки(корень) {
  const выбор = (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .M7)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0);
  const сейчас = корень.querySelector(':scope > summary .hud-sumpick-now');
  if (сейчас) { сейчас.textContent = подписьВыбора(); сейчас.classList.toggle('is-own', (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .zl)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0)); }
  корень.querySelectorAll('.hud-sumpick-sec').forEach(р => {

    const n = [...р.querySelectorAll('input[data-sum]')].filter(г => выбор.has(г.dataset.sum) && !(0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .V9)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0, г.dataset.sum)).length;
    const м = р.querySelector('.hud-sumpick-count');
    if (м) м.textContent = n ? String(n) : '';
  });
  const пред = корень.querySelector('.hud-sumpick-warn');
  if (пред) {
    const текст = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudSummaryCut === true ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Сейчас включено «Старые HUD убирать совсем»: сводки нет, выбор заработает, когда снимете ту галочку.')
      : !выбор.size ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Ничего не выбрано: старые HUD уходят модели без сводки, как при «Старые HUD убирать совсем».') : '';
    пред.textContent = текст; пред.hidden = !текст;
  }
}


function примерСводки(основа, корень) {
  const место = корень.querySelector('.hud-sumpick-preview');
  if (!место) return;
  let чат = [];
  try { чат = основа.getStContextSafe()?.chat || []; } catch (_) { чат = []; }
  const блоки = [];
  for (let i = чат.length - 1; i >= 0 && блоки.length < 2; i--) {
    const m = чат[i];
    if (!m || m.is_user || typeof m.mes !== 'string' || !m.mes.includes('[')) continue;
    const б = (0,_hud_block_js__WEBPACK_IMPORTED_MODULE_7__  .mD)((0,_offload_js__WEBPACK_IMPORTED_MODULE_8__  .IP)(m.mes));
    for (let k = б.length - 1; k >= 0 && блоки.length < 2; k--) блоки.push(б[k].full);
  }
  if (!блоки.length || typeof основа.сводкаHUD !== 'function') {
    место.innerHTML = `<div class="hud-sumpick-empty">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Откройте чат с HUD — здесь появится пример сводки по его последнему ходу.'))}</div>`;
    return;
  }
  if (!(0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .M7)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0).size || _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudSummaryCut === true) {
    место.innerHTML = `<div class="hud-sumpick-empty">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Сводки нет: старые HUD уходят модели без неё.'))}</div>`;
    return;
  }
  let строка = '';
  try { строка = основа.сводкаHUD(блоки[0], блоки[1] || ''); } catch (_) { строка = ''; }
  const суть = строка.replace('[HUD_SUMMARY]', '').replace('[/HUD_SUMMARY]', '').trim();
  if (!суть) {
    место.innerHTML = `<div class="hud-sumpick-empty">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('В последнем HUD нет ничего из выбранного.'))}</div>`;
    return;
  }
  const токенов = (0,_token_budget_js__WEBPACK_IMPORTED_MODULE_10__  .Jh)(строка), полный = (0,_token_budget_js__WEBPACK_IMPORTED_MODULE_10__  .Jh)(блоки[0]);

  const строкаОткрыта = !!место.querySelector('.hud-sumpick-rawbox[open]');
  место.innerHTML = `<div class="hud-sumpick-cap"><span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Пример по последнему ходу'))}</span><b>≈ ${токенов} ${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('токенов за ход'))}</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('полный HUD'))} ≈ ${полный}</small></div>${(0,_render_summary_card_js__WEBPACK_IMPORTED_MODULE_9__  .FR)(строка)}<details class="hud-sumpick-rawbox"${строкаОткрыта ? ' open' : ''}><summary>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Как это видит модель'))}</summary><code class="hud-sumpick-raw">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(строка)}</code></details>`;
  (0,_render_summary_card_js__WEBPACK_IMPORTED_MODULE_9__  .b4)(место.querySelector('.hud-sum'));
}




const ПОЛЯ_ДЛЯ_МЕСТА = {
  chars: _deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .Lh.find(р => р.код === 'cs').группы.flatMap(г => г.поля).map(([к, имя]) => [(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .a0)(к).toLowerCase(), имя]),

  get user() { return (0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .wA)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0).find(р => р.код === 'us').группы.flatMap(г => г.поля).map(([к, имя]) => [(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .a0)(к).toLowerCase(), имя]); },
};

function опции(список, выбрано) {
  return список.map(([v, имя]) => `<option value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(v)}"${v === выбрано ? ' selected' : ''}>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(имя)}</option>`).join('');
}


const галкаЧата = (вкл) => `<label class="hud-cst-on" title="Работает ли этот стат в открытом чате. В других чатах — своя галочка"><input type="checkbox" class="hud-cst-ed-on" aria-label="Работает в этом чате" ${вкл ? 'checked' : ''}></label>`;


function строкаВыключенного(ст) {
  const чей = _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .lV.find(в => в.id === ст.who) || _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .lV[0], имя = String(ст.name || '').trim();
  return `<div class="hud-cst-ed is-off${(0,_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Xd)(ст).класс}"${(0,_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Xd)(ст).стиль} data-id="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ст.id)}">
    <div class="hud-cst-ed-top">${галкаЧата(false)}<span class="hud-v hud-cst-off-ico">${(0,_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .iG)(ст)}</span>
      <span class="hud-cst-off-text"><b${имя ? ' data-i18n-skip' : ''}>${имя ? (0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(имя) : 'Без названия'}</b><small>${чей.имя}</small></span>
      <button type="button" class="hud-ava-btn hud-cst-ed-del" title="Удалить стат из всех чатов">🗑️</button></div>
  </div>`;
}

function редакторСтата(ст, вЧате = !!(0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .jL)()) {
  const кто = ['chars', 'user', 'story'].includes(ст.who) ? ст.who : 'chars';
  const место = typeof ст.after === 'string' ? ст.after : '';
  const свой = _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .rM.test(ст.color || '');
  const места = [['^', 'В начале вкладки'], ['', 'В конце вкладки'], ...(ПОЛЯ_ДЛЯ_МЕСТА[кто] || []).map(([к, имя]) => [к, (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('После поля') + ' «' + (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)(имя) + '»'])];
  return `<div class="hud-cst-ed" data-id="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ст.id)}">
    <div class="hud-cst-ed-top">
      ${вЧате ? галкаЧата(true) : ''}<input type="text" class="text_pole hud-cst-ed-name" data-f="name" value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ст.name || '')}" placeholder="Название, например «Голод»">
      <button type="button" class="hud-ava-btn hud-cst-ed-del" title="Удалить стат из всех чатов">🗑️</button>
    </div>
    <textarea class="text_pole hud-cst-ed-hint" data-f="hint" rows="2" placeholder="Что значит и от чего меняется — модель прочтёт это как правило. Например: «насколько персонаж голоден; растёт с часами без еды, падает после еды»">${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ст.hint || '')}</textarea>
    <div class="hud-cst-ed-row">
      <label>Вид <select class="hud-theme-select-input" data-f="view">${опции(_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .mt.map(в => [в.id, в.имя]), ст.view || 'num')}</select></label>
      <label>Значок <select class="hud-theme-select-input" data-f="icon">${опции(_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .jU, ст.icon || '')}</select></label>
      <label>Цвет <span class="hud-cst-ed-color"><i class="hud-cst-ed-dot${(0,_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Xd)(ст).класс}"${(0,_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Xd)(ст).стиль} aria-hidden="true"></i><select class="hud-theme-select-input" data-f="color">${опции(_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .YE, свой ? 'custom' : (_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .YE.some(([v]) => v === ст.color) ? ст.color : ''))}</select>${свой ? `<input type="color" data-f="color" value="${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)(ст.color)}" title="Свой цвет">` : ''}</span></label>
      <label>Чей <select class="hud-theme-select-input" data-f="who">${опции(_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .lV.map(в => [в.id, в.имя]), кто)}</select></label>
      <label${кто === 'story' ? '' : ' hidden'}>Вкладка <select class="hud-theme-select-input" data-f="tab">${опции(_custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .K3.map(в => [в.id, в.имя]), ст.tab || 'memory')}</select></label>
      <label>Где <select class="hud-theme-select-input" data-f="after">${опции(места, места.some(([v]) => v === место) ? место : '')}</select></label>
    </div>
  </div>`;
}

function разметкаСвоихСтатов() {
  return `<label class="hud-set-check hud-cst-master" title="Главный выключатель своих статов: выключено — модель о них не пишет, карточка их не показывает, список сохраняется"><input type="checkbox" id="hud-cst-on" ${_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsOn !== false ? 'checked' : ''}> <span>Свои статы включены</span></label>
    <div class="hud-set-note">Выключено — модели не уходит ни строчки о своих статах и карточка их не показывает. Список и настройки ниже сохраняются: включите снова — всё на месте.</div>
    <div class="hud-set-note">Свои статы: модель пишет их каждый ход рядом с остальным HUD, а карточка показывает блоком с вашим названием. Назовите стат, опишите, что он значит, выберите вид и где показывать. Место в карточке можно поменять и прямо там: зажмите блок и тяните.</div>
    <div class="hud-set-note">В каждом чате свой набор: снимите галочку — стат перестанет работать только в этой истории. Название, смысл и вид у стата общие для всех чатов.</div>
    <div class="hud-cst-allrow"><button type="button" class="hud-cst-all" id="hud-cst-all" role="checkbox" aria-checked="false" hidden><svg viewBox="0 0 24 16" aria-hidden="true"><path d="M2 8.5 6.5 13 15 3.5"/><path d="M11.5 12 12.7 13 21.5 3.5"/></svg><span>Все</span></button>
      <div class="hud-cst-state" id="hud-cst-state" role="status"></div>
      <div class="hud-cst-paused" id="hud-cst-paused" hidden>Главный выключатель выше снят — пока не работает ни один.</div></div>
    <div class="hud-cst-list" id="hud-cst-list"></div>
    <div class="hud-set-apps"><button type="button" class="hud-theme-act" id="hud-cst-add" title="Новый стат: название, что он значит для модели, вид, значок, цвет и у кого он есть">➕ Добавить стат</button><button type="button" class="hud-theme-act" id="hud-cst-take" title="Окошко со статами, которые были в других историях: отметьте, какие взять в этот чат" hidden>📚 Взять из прошлых чатов</button></div>
    <label class="hud-set-check" title="Открыли новый чат — над полем ввода появится окошко со статами из прошлых историй: можно взять нужные или начать без них"><input type="checkbox" id="hud-cst-offer" ${_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsOffer !== false ? 'checked' : ''}> <span>Предлагать статы из прошлых чатов в новом чате</span></label>
    <details class="hud-set-group hud-set-sub">
      <summary>📝 Промт своих статов</summary>
      <div class="hud-set-body">
        <div class="hud-set-note">Общий текст для всех статов. Список статов встаёт на место {{stats}} (если его убрать — в конец). Пусто — общий текст по умолчанию.</div>
        <textarea class="text_pole hud-cst-prompt" id="hud-cst-prompt" rows="6"></textarea>
        <div class="hud-set-apps"><button type="button" class="hud-theme-act" id="hud-cst-prompt-reset" title="Вернуть общий текст промта (инструкции модели) своих статов по умолчанию вместо своего">Вернуть общий текст</button></div>
      </div>
    </details>`;
}

function списокСтатов() {
  if (!Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStats)) _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStats = [];
  return _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStats;
}

const ВЫКЛЮЧЕННЫХ_ВИДНО = 3;





let деревья = [];

function собратьДеревья() { деревья.forEach(f => f()); }

function подключитьРазделы(основа) {
  деревья = [];

  let таймер = 0;
  const перерисовать = () => { clearTimeout(таймер); таймер = setTimeout(() => { try { основа.перерисоватьКарточкиЧата(); } catch (_) {   } }, 700); };
  const сохранить = () => { основа.saveSettings(); перерисовать(); };


  document.getElementById('hud-modern-comms')?.addEventListener('change', (e) => {
    _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.modernComms = ['letters', 'both'].includes(e.target.value) ? e.target.value : 'phone';
    сохранить();
  });


  const выборС = document.getElementById('hud-sumpick');
  const деревоСв = document.getElementById('hud-sumpick-tree');
  if (выборС && деревоСв) {
    let таймерПримера = 0;
    const пример = () => { clearTimeout(таймерПримера); таймерПримера = setTimeout(() => { try { примерСводки(основа, выборС); } catch (_) {   } }, 120); };

    const собратьСв = () => {
      const раскрыты = new Set([...деревоСв.querySelectorAll('.hud-sumpick-sec[open]')].map(р => р.dataset.sec));
      деревоСв.innerHTML = деревоСводки();
      деревоСв.querySelectorAll('.hud-sumpick-sec').forEach(р => { if (раскрыты.has(р.dataset.sec)) р.open = true; });
      счётчикиСводки(выборС); пример();
    };


    выборС.addEventListener('toggle', () => { if (выборС.open) собратьСв(); });
    деревья.push(() => { if (!деревоСв.firstChild) деревоСв.innerHTML = деревоСводки(); });
    счётчикиСводки(выборС);
    деревоСв.addEventListener('change', (e) => {
      const г = e.target.closest('input[data-sum]');
      if (!г) return;
      const выбор = (0,_summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .M7)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0);
      if (г.checked) выбор.add(г.dataset.sum); else выбор.delete(г.dataset.sum);


      const список = _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .dM.filter(п => выбор.has(п));
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.summaryFields = список.length === _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .rF.length && _summary_fields_js__WEBPACK_IMPORTED_MODULE_6__  .rF.every(п => выбор.has(п)) ? null : список;
      счётчикиСводки(выборС);
      пример();
      основа.saveSettings();
    });
    const задать = (знач) => { _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.summaryFields = знач; if (деревоСв.firstChild) собратьСв(); else счётчикиСводки(выборС); основа.saveSettings(); };
    document.getElementById('hud-sumpick-base')?.addEventListener('click', () => задать(null));
    document.getElementById('hud-sumpick-none')?.addEventListener('click', () => задать([]));

    document.getElementById('hud-summary-cut')?.addEventListener('change', () => setTimeout(() => { счётчикиСводки(выборС); if (выборС.open) пример(); }, 0));
  }


  const глубокая = document.getElementById('hud-fine');
  const дерево = document.getElementById('hud-fine-tree');
  if (глубокая && дерево) {
    const собрать = () => { дерево.innerHTML = деревоГлубокой(); счётчики(глубокая); };
    глубокая.addEventListener('toggle', () => { if (глубокая.open && !дерево.firstChild) собрать(); });
    деревья.push(() => { if (!дерево.firstChild) собрать(); });
    счётчики(глубокая);
    дерево.addEventListener('change', (e) => {
      const число = e.target.closest('input[data-per-turn]');
      if (число) {
        const ключ = число.dataset.perTurn;
        _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[ключ] = (0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .BQ)({ [ключ]: число.value }, ключ);
        число.value = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0[ключ];
        основа.saveSettings();
        return;
      }
      const г = e.target.closest('input[data-deep]');
      if (!г) return;
      const выкл = new Set((0,_deep_fields_js__WEBPACK_IMPORTED_MODULE_4__  .L1)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0));
      if (г.checked) выкл.delete(г.dataset.deep); else выкл.add(г.dataset.deep);
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.fieldsOff = [...выкл];

      const под = г.closest('.hud-fine-field')?.querySelector('.hud-fine-subs');
      if (под && !г.closest('.hud-fine-subs')) под.toggleAttribute('data-off', !г.checked);
      счётчики(глубокая);
      сохранить();
    });
    document.getElementById('hud-fine-all')?.addEventListener('click', () => {
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.fieldsOff = [];
      if (дерево.firstChild) собрать(); else счётчики(глубокая);
      сохранить();
    });
  }


  const сжатие = document.getElementById('hud-squeeze');
  const деревоС = document.getElementById('hud-squeeze-tree');
  if (сжатие && деревоС) {
    const собратьС = () => { деревоС.innerHTML = деревоСжатия(); счётчикиСжатия(); };
    сжатие.addEventListener('toggle', () => { if (сжатие.open && !деревоС.firstChild) собратьС(); });
    деревья.push(() => { if (!деревоС.firstChild) собратьС(); });
    счётчикиСжатия();
    document.getElementById('hud-compact')?.addEventListener('change', (e) => { _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudCompact = e.target.checked; счётчикиСжатия(); основа.saveSettings(); });
    деревоС.addEventListener('change', (e) => {
      const г = e.target.closest('input[data-squeeze]');
      if (!г) return;
      const снято = new Set(Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff) ? _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff : []);
      if (г.checked) снято.delete(г.dataset.squeeze); else снято.add(г.dataset.squeeze);
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff = [...снято].filter(п => _compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .UO.includes(п));
      счётчикиСжатия();
      основа.saveSettings();
    });
    const всем = (вкл) => { _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactOff = вкл ? [] : [..._compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .UO]; if (деревоС.firstChild) собратьС(); else счётчикиСжатия(); основа.saveSettings(); };
    document.getElementById('hud-squeeze-all')?.addEventListener('click', () => всем(true));
    document.getElementById('hud-squeeze-none')?.addEventListener('click', () => всем(false));
  }


  const размеры = document.getElementById('hud-sizes');
  const списокР = document.getElementById('hud-sizes-list');
  if (размеры && списокР) {
    const собратьР = () => { списокР.innerHTML = списокРазмеров(); счётчикиСжатия(); };

    const обновитьДерево = () => { if (деревоС && деревоС.firstChild) деревоС.innerHTML = деревоСжатия(); };
    размеры.addEventListener('toggle', () => { if (размеры.open && !списокР.firstChild) собратьР(); });
    счётчикиСжатия();
    списокР.addEventListener('input', (e) => { e.target.closest('.hud-sizes-row')?.classList.add('is-dirty'); });
    document.getElementById('hud-sizes-save')?.addEventListener('click', () => {
      const сырые = {};
      списокР.querySelectorAll('input[data-size]').forEach(п => { (сырые[п.dataset.size] ||= {})[п.dataset.k] = п.value; });

      if (!Object.keys(сырые).length) return;
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactLimits = (0,_compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .$p)(сырые);
      собратьР();
      обновитьДерево();
      основа.saveSettings();
      основа.showHudToast?.('success', 'Размеры сохранены', _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.hudCompact === true ? 'Новые размеры уйдут модели со следующим ответом.' : 'Они начнут действовать, когда включите «Сжимать значения полей».');
    });
    document.getElementById('hud-sizes-default')?.addEventListener('click', async () => {
      if (Object.keys((0,_compact_fields_js__WEBPACK_IMPORTED_MODULE_5__  .$p)(_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactLimits)).length && !await (0,_confirm_erase_js__WEBPACK_IMPORTED_MODULE_3__["уверены"])({ текст: 'Свои размеры всех полей заменятся встроенными.', кнопка: 'Вернуть встроенные' })) return;
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.compactLimits = {};
      if (списокР.firstChild || размеры.open) собратьР(); else счётчикиСжатия();
      обновитьДерево();
      основа.saveSettings();
    });
  }


  let подписать = null;
  document.getElementById('hud-cst-on')?.addEventListener('change', (e) => { _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsOn = e.target.checked; подписать?.(); сохранить(); });
  const список = document.getElementById('hud-cst-list');
  if (!список) return;
  const состояние = document.getElementById('hud-cst-state'), изПрошлых = document.getElementById('hud-cst-take'), все = document.getElementById('hud-cst-all');
  подписать = () => {

    const сИменем = списокСтатов().filter(с => с && String(с.name || '').trim()), отмечены = new Set((0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .yh)());
    const всего = сИменем.length, вЧате = !!(0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .jL)(), вкл = сИменем.filter(с => отмечены.has(String(с.id))).length;
    const выключены = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsOn === false;
    document.getElementById('hud-cst-paused').hidden = !выключены;
    состояние.parentElement.hidden = !всего;

    все.hidden = !вЧате || !всего;
    все.setAttribute('aria-checked', !вкл ? 'false' : вкл < всего ? 'mixed' : 'true');
    все.title = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)(всего && вкл === всего ? 'Выключить все статы в этом чате' : 'Включить все статы в этом чате');
    все.setAttribute('aria-label', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Все статы в этом чате'));
    состояние.innerHTML = вЧате ? `<span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)(выключены ? 'Отмечены в этом чате:' : 'Работают в этом чате:'))}</span> <span class="hud-cst-count"><b>${вкл}</b> ${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('из'))} ${всего}</span>`
      : `<span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Чат не открыт. Откройте его — и здесь можно будет выбрать, какие статы в нём работают.'))}</span>`;
    изПрошлых.hidden = !вЧате || !(0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .w2)().length;
  };

  const показать = () => {
    const статы = списокСтатов().filter(Boolean), вЧате = !!(0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .jL)(), вкл = new Set((0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .yh)());
    const свои = статы.filter(с => вкл.has(String(с.id))), нет = статы.filter(с => !вкл.has(String(с.id))).map(строкаВыключенного);
    const открыто = !!список.querySelector('.hud-cst-rest[open]');
    const лишние = нет.length > ВЫКЛЮЧЕННЫХ_ВИДНО + 1 ? нет.splice(ВЫКЛЮЧЕННЫХ_ВИДНО) : [];
    список.innerHTML = статы.length ? свои.map(с => редакторСтата(с, вЧате)).join('') + нет.join('')
      + (лишние.length ? `<details class="hud-cst-rest"${открыто ? ' open' : ''}><summary>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_1__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_2__  .hC)('Ещё'))}: ${лишние.length}</summary>${лишние.join('')}</details>` : '')
      : '<div class="hud-ava-empty">Пока ни одного. Нажмите «Добавить стат».</div>';
    подписать();
  };

  (0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .Tn)(() => {
    if (!список.isConnected) return;
    показать();
    const предлагать = document.getElementById('hud-cst-offer');
    if (предлагать) предлагать.checked = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsOffer !== false;
  });
  показать();
  изПрошлых.addEventListener('click', () => (0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .Mj)());

  все.addEventListener('click', () => {
    (0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .oK)(списокСтатов().filter(Boolean).map(с => с.id), все.getAttribute('aria-checked') !== 'true');
    показать();
  });
  document.getElementById('hud-cst-offer')?.addEventListener('change', (e) => { _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsOffer = e.target.checked; основа.saveSettings(); });
  document.getElementById('hud-cst-add')?.addEventListener('click', () => {
    const id = 'cst' + Date.now().toString(36);
    (0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .OY)({ id, name: '', hint: '', view: 'num', who: 'chars', tab: 'memory', after: '' });
    показать();
    список.querySelector(`.hud-cst-ed[data-id="${id}"] .hud-cst-ed-name`)?.focus();
    основа.saveSettings();
  });


  const переключить = (галка) => {
    const ред = галка.closest('.hud-cst-ed'), ст = списокСтатов().find(с => с && String(с.id) === ред.dataset.id);
    if (!ст) return;
    if (!(0,_stats_chat_js__WEBPACK_IMPORTED_MODULE_11__  .oK)([ст.id], галка.checked)) { показать(); return; }
    ред.outerHTML = галка.checked ? редакторСтата(ст, true) : строкаВыключенного(ст);
    список.querySelector(`.hud-cst-ed[data-id="${CSS.escape(String(ст.id))}"] .hud-cst-ed-on`)?.focus({ preventScroll: true });
    подписать();
  };
  const правка = (e) => {
    const ред = e.target.closest('.hud-cst-ed');
    const поле = e.target.closest('[data-f]');
    if (!ред || !поле) return;
    const ст = списокСтатов().find(с => с && с.id === ред.dataset.id);
    if (!ст) return;
    ст[поле.dataset.f] = поле.value;
    if (поле.dataset.f === 'name') подписать();


    if (поле.dataset.f === 'color' && поле.tagName === 'SELECT') {
      if (поле.value === 'custom') ст.color = _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .rM.test(ст.ownColor || '') ? ст.ownColor : '#d9548a';
      ред.outerHTML = редакторСтата(ст);
    } else if (поле.dataset.f === 'color') ст.ownColor = ст.color;

    if (поле.dataset.f === 'who') { ст.after = ''; ред.outerHTML = редакторСтата(ст); }
    сохранить();
  };
  список.addEventListener('input', (e) => { if (e.target.matches('input, textarea')) правка(e); });
  список.addEventListener('change', (e) => { if (e.target.matches('.hud-cst-ed-on')) переключить(e.target); else if (e.target.matches('select')) правка(e); });
  список.addEventListener('click', async (e) => {
    const del = e.target.closest('.hud-cst-ed-del');
    if (!del) return;
    const ред = del.closest('.hud-cst-ed');
    const имя = String(списокСтатов().find(с => с && String(с.id) === ред.dataset.id)?.name || '').trim();
    if (имя && !await (0,_confirm_erase_js__WEBPACK_IMPORTED_MODULE_3__["уверены"])({ что: имя, текст: 'Стат исчезнет из всех чатов. Чтобы убрать его только из этого, снимите галочку рядом с названием. Его значения в прошлых ходах показываться не будут.' })) return;
    _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStats = списокСтатов().filter(с => с && с.id !== ред.dataset.id);
    показать();
    сохранить();
  });

  const промт = document.getElementById('hud-cst-prompt');
  if (промт) {
    промт.value = _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsPrompt && _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsPrompt.trim() ? _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsPrompt : _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Rt;
    промт.addEventListener('input', () => {

      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsPrompt = промт.value.trim() === _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Rt.trim() ? '' : промт.value;
      основа.saveSettings();
    });
    document.getElementById('hud-cst-prompt-reset')?.addEventListener('click', async () => {
      if (_settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsPrompt && !await (0,_confirm_erase_js__WEBPACK_IMPORTED_MODULE_3__["уверены"])({ текст: 'Ваш текст промпта (инструкции модели) заменится встроенным.', кнопка: 'Вернуть встроенный' })) return;
      _settings_js__WEBPACK_IMPORTED_MODULE_0__  .W0.customStatsPrompt = '';
      промт.value = _custom_stats_js__WEBPACK_IMPORTED_MODULE_12__  .Rt;
      основа.saveSettings();
    });
  }
}




  }

};
