/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "memory-restore-ui_js";
export const __webpack_esm_ids__ = ["memory-restore-ui_js"];
export const __webpack_esm_modules__ = {

  "./memory-restore-ui.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "открытьВозвратПамяти": () => (  открытьВозвратПамяти)
  });
  var _i18n_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./i18n.js");
  var _block_edit_ui_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./block-edit-ui.js");
  var _memory_restore_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./memory-restore.js");











const эл = (тег, класс = '', текст) => { const у = document.createElement(тег); if (класс) у.className = класс; if (текст !== undefined) у.textContent = текст; return у; };
const ЗАГОЛОВКИ = { sec: ['🤫', 'Секреты'], fct: ['📌', 'Важное'], prm: ['🤝', 'Обещания'] };
const ПРИЧИНЫ = {
  обрыв: 'пропало вместе со списком',
  предел: 'не поместилось в список',
  модель: 'убрала сама модель',
};
const УРОВНИ = [[/crit/i, 'особой важности'], [/high/i, 'строго секретно'], [/low/i, 'мелкий секрет']];


function строкаОбещания(текст) {
  const [кто = '', что = '', срок = ''] = текст.split('|').map(x => x.trim());
  const безСрока = !срок || /^(?:open|none|empty|нет|без срока|—|-)$/i.test(срок);
  return { главное: что || кто, под: [что ? кто.replace(/\s*(?:->|=>)\s*/g, ' → ') : '', безСрока ? '' : срок].filter(Boolean).join(' · ') };
}
const имяИз = (x) => String((x && typeof x === 'object' ? x.n ?? x.name : x) ?? '').trim();
function кругСекрета(с) {
  const знают = (Array.isArray(с.knw) ? с.knw : с.knw ? [с.knw] : []).map(x => { const n = имяИз(x), src = String((x && x.src) || '').trim(); return n && src ? `${n} — ${src}` : n; }).filter(Boolean);
  const нет = (Array.isArray(с.hd) ? с.hd : с.hd ? [с.hd] : []).map(имяИз).filter(Boolean);
  return [знают.length ? ['Знают', знают] : null, нет.length ? ['Не знают', нет] : null].filter(Boolean);
}

function строкаЗаписи(п, номер, изменилось) {
  const ряд = эл('div', 'hud-mr-row');
  const метка = эл('label', 'hud-mr-pick');
  const галка = эл('input', 'hud-mr-box');
  галка.type = 'checkbox';
  галка.checked = п.отмечено;
  галка.addEventListener('change', изменилось);
  const тело = эл('span', 'hud-mr-text');
  const об = п.вид === 'prm' ? строкаОбещания(п.текст) : null;
  const главное = Object.assign(эл('span', 'hud-mr-main', об ? об.главное : п.текст), { dir: 'auto' });
  тело.append(главное);

  const тайна = п.вид === 'sec' && !п.раскрыт;
  const скрыть = (да) => { главное.classList.toggle('is-veiled', да); if (да) главное.setAttribute('aria-hidden', 'true'); else главное.removeAttribute('aria-hidden'); };
  if (тайна) { скрыть(true); тело.append(эл('span', 'hud-mr-sr', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('Текст секрета скрыт'))); }
  if (об && об.под) тело.append(Object.assign(эл('span', 'hud-mr-who', об.под), { dir: 'auto' }));
  const уровень = п.вид === 'sec' ? (УРОВНИ.find(([р]) => р.test(String(п.запись.lv ?? ''))) || [])[1] : '';
  тело.append(эл('span', 'hud-mr-meta', [`${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('Ход')} №${п.ход}`, (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(п.раскрыт ? 'уже раскрыт' : ПРИЧИНЫ[п.причина]), уровень ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(уровень) : ''].filter(Boolean).join(' · ')));
  метка.append(галка, тело);
  ряд.append(метка);
  const круг = п.вид === 'sec' ? кругСекрета(п.запись) : [];
  if (круг.length || тайна) {
    const ещё = эл('details', 'hud-mr-more'), имя = эл('summary', '', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(тайна ? 'Показать секрет' : 'Кто знает'));
    ещё.append(имя);
    if (тайна) ещё.addEventListener('toggle', () => {
      скрыть(!ещё.open);
      имя.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(ещё.open ? 'Скрыть секрет' : 'Показать секрет');
      тело.querySelector('.hud-mr-sr').hidden = ещё.open;
    });
    for (const [имя, список] of круг) {
      const строка = эл('p', 'hud-mr-know');
      строка.append(эл('b', '', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(имя) + ': '), Object.assign(эл('span', '', список.join('; ')), { dir: 'auto' }));
      ещё.append(строка);
    }
    ряд.append(ещё);
  }
  return { ряд, галка, п };
}

function собратьФорму(найдено, hud) {
  const узел = эл('div', 'hud-mr');
  const разделы = [];
  for (const вид of _memory_restore_js__WEBPACK_IMPORTED_MODULE_2__  .cy) {
    if (!найдено[вид].length) continue;
    const блок = эл('section', 'hud-mr-kind');
    const шапка = эл('div', 'hud-mr-head');
    const [значок, имя] = ЗАГОЛОВКИ[вид];
    const титул = эл('h4', 'hud-mr-title');
    титул.append(Object.assign(эл('span', '', значок), { ariaHidden: 'true' }), ' ', (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(имя));
    const счёт = эл('span', 'hud-mr-count');
    счёт.setAttribute('role', 'status');
    const все = эл('button', 'hud-mr-all');
    все.type = 'button';
    шапка.append(титул, счёт, все);
    const нить = эл('div', 'hud-mr-thread');
    const обновить = () => {
      const выбрано = записи.filter(з => з.галка.checked).length, лишних = (0,_memory_restore_js__WEBPACK_IMPORTED_MODULE_2__  .Wy)(hud, вид, выбрано);

      счёт.textContent = лишних ? `${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('Не поместится')}: ${лишних} (${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('в списке до')} ${_memory_restore_js__WEBPACK_IMPORTED_MODULE_2__  .XB[вид]}, ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('уже есть')} ${(0,_memory_restore_js__WEBPACK_IMPORTED_MODULE_2__  .SV)(hud, вид).length})` : `${выбрано} ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('из')} ${записи.length}`;
      блок.classList.toggle('is-over', лишних > 0);
      все.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(выбрано === записи.length ? 'Снять все' : 'Отметить все');
    };
    const записи = найдено[вид].map((п, i) => строкаЗаписи(п, i, обновить));
    все.addEventListener('click', () => { const да = записи.some(з => !з.галка.checked); for (const з of записи) з.галка.checked = да; обновить(); });
    нить.append(...записи.map(з => з.ряд));
    блок.append(шапка, нить);
    узел.append(блок);
    обновить();
    разделы.push({ вид, записи });
  }
  return { узел, взять: () => разделы.flatMap(р => р.записи.filter(з => з.галка.checked).map(з => з.п)) };
}


function открытьВозвратПамяти({ найдено, hud, ход, вернуть, закрыто }) {
  return (0,_block_edit_ui_js__WEBPACK_IMPORTED_MODULE_1__  .Yq)({
    заголовок: (0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('🧵 Вернуть память'),
    пояснение: 'Это было в прошлых HUD, а в последнем пропало. Отмеченное вернётся в последний HUD, и модель снова будет это помнить. Запроса к модели нет.',
    путь: [], значение: null, номерХода: ход,
    создатьФорму: () => собратьФорму(найдено, hud),
    текстСохранения: 'Вернуть отмеченное', текстСброса: 'Как было отмечено',
    сохранить: async (выбранное) => {
      if (!выбранное || !выбранное.length) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('Ничего не отмечено.'));
      for (const вид of _memory_restore_js__WEBPACK_IMPORTED_MODULE_2__  .cy) {
        const лишних = (0,_memory_restore_js__WEBPACK_IMPORTED_MODULE_2__  .Wy)(hud, вид, выбранное.filter(п => п.вид === вид).length);
        if (лишних) throw new Error(`${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)(ЗАГОЛОВКИ[вид][1])}: ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('не поместится')} ${лишних}. ${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_0__  .hC)('Снимите лишние галочки.')}`);
      }
      await вернуть(выбранное);
    },
    закрыто,
  });
}




  }

};
