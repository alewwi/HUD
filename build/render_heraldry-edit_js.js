/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "render_heraldry-edit_js";
export const __webpack_esm_ids__ = ["render_heraldry-edit_js"];
export const __webpack_esm_modules__ = {

  "./render/heraldry-edit.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "открытьГерб": () => (  открытьГерб)
  });
  var _utils_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("./utils.js");
  var _i18n_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("./i18n.js");
  var _holiday_lore_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("./render/holiday-lore.js");
  var _heraldry_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("./render/heraldry.js");














const РЕМЁСЛА = { hammer: 'кузнец', shears: 'портной, ткач', pretzel: 'пекарь', wheel: 'мельник', axe: 'плотник', fish: 'рыбак', mug: 'трактир', cup: 'лекарь', scales: 'купец', jug: 'гончар' };
let открыто = false;

function открытьГерб(род, роль = '') {
  if (открыто || !род) return;
  открыто = true;
  const п = (s) => (0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_1__  .hC)(s));
  const было = (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .lA)(род) || {};
  let вид = было.вид || (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .hw)(роль);
  let вариант = было.вариант || 0;
  let герб = было.герб ? (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .SX)(было.герб) : (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .kJ)(род, вариант);
  const опции = (словарь, текущее) => Object.entries(словарь).map(([к, в]) => `<option value="${к}"${к === текущее ? ' selected' : ''}>${п(Array.isArray(в) ? в[0] : в)}</option>`).join('');
  const тинктуры = { ..._heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .D8, ..._heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .ij };

  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay';
  overlay.innerHTML = `
    <div class="hud-modal hud-holgen hud-armsgen" role="dialog" aria-modal="true" aria-label="${п('Знак рода')}">
      <div class="hud-modal-head"><span class="hud-holgen-orb" aria-hidden="true"></span><span class="hud-holgen-title">${п('Знак рода')} <b data-i18n-skip>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(род.replace(/^./, (c) => c.toUpperCase()))}</b></span><button type="button" class="hud-modal-x" aria-label="${п('Закрыть')}">✕</button></div>
      <div class="hud-modal-body">
        <div class="hud-armsgen-top"><div class="hud-armsgen-preview"></div>
          <label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Что носит род')}</span><select class="hud-armsgen-kind">
            <option value="arms">${п('Герб — знать')}</option>${Object.entries(РЕМЁСЛА).map(([к, в]) => `<option value="craft:${к}">${п('Знак ремесла')} — ${п(в)}</option>`).join('')}<option value="mark">${п('Домовая метка')}</option>
          </select></label></div>
        <div class="hud-armsgen-arms">
          <div class="hud-holgen-row">
            <label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Поле')}</span><select data-part="поле">${опции(тинктуры, герб.поле)}</select></label>
            <label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Второй цвет')}</span><select data-part="второй">${опции(тинктуры, герб.второй)}</select></label>
          </div>
          <div class="hud-holgen-row">
            <label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Деление')}</span><select data-part="деление">${опции(_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .GS, герб.деление)}</select></label>
            <label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Фигура')}</span><select data-part="фигура">${опции(_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .qH, герб.фигура)}</select></label>
          </div>
          <p class="hud-holgen-note">${п('Металл не кладут на металл: второй цвет HUD поправит сам.')}</p>
        </div>
        <div class="hud-prepgen-buttons"><button type="button" class="hud-prepgen-again hud-armsgen-roll">↻ ${п('Другой вариант')}</button><button type="button" class="hud-prepgen-again hud-armsgen-reset">${п('Как было')}</button><button type="button" class="hud-prepgen-ok">${п('Сохранить')}</button><button type="button" class="hud-prepgen-cancel">${п('Отмена')}</button></div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const окно = overlay.querySelector('.hud-armsgen');
  const вид_ = окно.querySelector('.hud-armsgen-kind');
  вид_.value = вид;
  if (вид_.value !== вид) { вид = 'mark'; вид_.value = 'mark'; }

  const показать = () => {
    окно.querySelector('.hud-armsgen-preview').innerHTML = вид === 'arms' ? (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .gm)(герб, 'hud-arms is-big') : вид.startsWith('craft:') ? (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .tt)(вид.slice(6), 'hud-arms is-craft is-big') : (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .GF)(род, вариант, 'hud-arms is-mark is-big');
    окно.querySelector('.hud-armsgen-arms').hidden = вид !== 'arms';
    окно.querySelector('.hud-armsgen-roll').hidden = вид.startsWith('craft:');
    for (const sel of окно.querySelectorAll('[data-part]')) sel.value = герб[sel.dataset.part];
  };
  показать();

  const закрыть = () => { overlay.remove(); открыто = false; document.removeEventListener('keydown', поEsc, true); };
  const поEsc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); закрыть(); } };
  document.addEventListener('keydown', поEsc, true);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) закрыть(); });
  окно.querySelector('.hud-modal-x').addEventListener('click', закрыть);
  окно.querySelector('.hud-prepgen-cancel').addEventListener('click', закрыть);
  вид_.addEventListener('change', () => { вид = вид_.value; показать(); });
  окно.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-part]');
    if (!sel) return;
    герб = (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .SX)({ ...герб, [sel.dataset.part]: sel.value, ...(sel.dataset.part === 'поле' ? { второй: герб.второй } : {}) });
    показать();
  });
  окно.querySelector('.hud-armsgen-roll').addEventListener('click', () => { вариант += 1; if (вид === 'arms') герб = (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .kJ)(род, вариант); показать(); });
  окно.querySelector('.hud-armsgen-reset').addEventListener('click', () => { вид = (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .hw)(роль); вид_.value = вид; вариант = 0; герб = (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .kJ)(род, 0); показать(); });
  окно.querySelector('.hud-prepgen-ok').addEventListener('click', () => {

    const сам = вид === (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .hw)(роль) && вариант === 0 && JSON.stringify(герб) === JSON.stringify((0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .kJ)(род, 0));
    (0,_heraldry_js__WEBPACK_IMPORTED_MODULE_3__  .c1)(род, сам ? null : { вид, вариант, ...(вид === 'arms' ? { герб } : {}) });
    закрыть();
    try { (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_2__  .TA)().перерисовать?.(); } catch (_) {   }
  });
}




  }

};
