/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "render_delivery-gen_js";
export const __webpack_esm_ids__ = ["render_delivery-gen_js"];
export const __webpack_esm_modules__ = {

  "./render/delivery-gen.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "открытьСборкуВитрины": () => (  открытьСборкуВитрины)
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
  var _delivery_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("./render/delivery.js");
























function контекст() { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } }
function сохранитьНастройки() { try { (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)().сохранить?.(); } catch (_) {   } }
const источник = (ключ) => _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0[ключ] !== false;
const ТОКЕНЫ = 'shopGenMaxTokens', ТОКЕНОВ = 4000;


const ВИДЫ_ЕДЫ = 'pizza, pasta, soup, salad, roll, set, burger, fries, drink, shake, coffee, tea, dessert, bake, dumpl, main, khachapuri';
const ВИДЫ_ВЕЩЕЙ = 'dress, tee, hoodie, jeans, coat, sneaker, boot, bag, mug, candle, plaid, plant, lamp, lipstick, perfume, cream, headphones, case, watch, book, ukulele, puzzle, gift';


function промптВитрины({ app = 'food', сцена = {}, сколько = 0, карточка = '', персона = '', лор = '', история = '', эпоха = '', язык = 'Russian', пожелание = '' } = {}) {
  const блоки = [];
  const желание = String(пожелание || '').trim();
  if (желание) блоки.push(`<player_wish>\n${желание}\n</player_wish>`);
  if (карточка) блоки.push(`<character_card>\n${карточка}\n</character_card>`);
  if (персона) блоки.push(`<player_persona>\n${персона}\n</player_persona>`);
  if (лор) блоки.push(`<lorebook>\n${лор}\n</lorebook>`);
  if (история) блоки.push(`<recent_story>\n${история}\n</recent_story>`);
  const день = { ny: "It is New Year's Eve.", hol: 'Today is a holiday.' }[сцена.праздник] || '';
  const когда = [сцена.день, сцена.дата, сцена.время].filter(Boolean).join(', ');
  const где = [`The player is at: ${сцена.место || 'unknown'}.`, когда && `Now: ${когда}.`, `Weather: ${сцена.погода || 'unknown'}.`, день,
    `Money: prices in "${сцена.валюта || '₽'}".`, сцена.люди && сцена.люди.length ? `People in the story: ${сцена.люди.join(', ')}.` : '']
    .filter(Boolean).join(' ') + (эпоха ? `\n${эпоха}` : '');
  const общие = `- ${блоки.length ? 'Use the materials — the city, the country, the world and the story so far. Places and brands must fit this world; invent local names rather than real chains unless the world clearly has them.' : 'There are no materials: invent from the place, the time and the currency alone.'}
- Prices are realistic for this world and currency. Write numbers only, no currency signs.${желание ? '\n- The player asked for something: see <player_wish>. Follow it as far as the world allows.' : ''}
- Write all names and texts in ${язык}; "kind", "id" and colors stay as codes.`;
  let user;
  if (app === 'food') {
    const n = Math.min(6, Math.max(3, сколько || 4));
    user = `${блоки.length ? блоки.join('\n\n') + '\n\n' : ''}${где}

Make the storefront of a food delivery app for this spot: ${n} places that deliver here right now (cafés, restaurants, a bakery, a grocery store — whatever fits the place and the hour). Each with 5 to 10 menu items.
- Different cuisines; at least one place may be closed now or closing soon (opening hours vs the time above).
- "service": the delivery app that brings the order (${сцена.страна === 'ru' ? 'Яндекс Еда, Delivery Club, Самокат' : 'Uber Eats, DoorDash, Deliveroo, Glovo, Wolt'}) or "" if the place has its own couriers.
- "open": [from_hour, to_hour] in 24h; to_hour may be over 24 for after midnight (e.g. 26 = 02:00).
- "kind": the dish kind as one code — ${ВИДЫ_ЕДЫ} — or a new short English word if none fits.
- "options": only where real (size, volume, extras): {"name": "…", "one": true for a single choice, "default": index, "values": [["label", price_delta], …]}.
${общие}

Answer with JSON only, no other text:
{"places": [{"name": "…", "address": "…", "cuisines": ["…"], "service": "", "rating": 4.7, "votes": "860", "open": [10, 24], "min_order": 600, "delivery_fee": 99, "free_from": 1500, "eta": [25, 40], "items": [{"name": "…", "desc": "…", "portion": "300 g", "price": 450, "kind": "soup", "section": "…", "hit": false, "options": []}]}]}`;
  } else {
    const n = Math.min(30, Math.max(10, сколько || 18));
    user = `${блоки.length ? блоки.join('\n\n') + '\n\n' : ''}${где}

Make the catalogue of an online marketplace for this world: 4 to 6 departments and ${n} goods across them, the kind of things people here would actually buy now.
- "kind": the item kind as one code — ${ВИДЫ_ВЕЩЕЙ} — or a new short English word if none fits.
- "colors": 1 to 3 variants as [["colour name", "#hex"], …]; "sizes" only for clothes and shoes, else [].
- "old_price" only for items on sale (higher than "price"), else 0. A few "hit": true.
- "pick": a small selection for this exact moment (weather, hour, holiday, the story) — "title", "subtitle" and "items" as 1-based numbers of goods in the list.
${общие}

Answer with JSON only, no other text:
{"cats": [{"id": "wear", "name": "…", "kind": "dress"}], "goods": [{"name": "…", "desc": "…", "price": 2990, "old_price": 0, "kind": "hoodie", "cat": "wear", "colors": [["…", "#8d939d"]], "sizes": ["S", "M", "L"], "seller": "…", "rating": 4.7, "votes": 860, "hit": false}], "pick": {"title": "…", "subtitle": "…", "items": [1, 4, 7]}}`;
  }
  const system = 'You are a worldbuilder for an ongoing roleplay story. You invent concrete, believable everyday detail that fits the world, and return structured data only.';
  return { system, user };
}


function разобратьОтвет(app, текст, рубли = true) {
  const s = String(текст || '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let данные = null;
  try { данные = JSON.parse((0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .HN)(s.slice(a, b + 1))); } catch (_) { данные = null; }
  return данные ? (0,_delivery_js__WEBPACK_IMPORTED_MODULE_9__  .hr)(app, данные, { рубли }) : null;
}

let открыто = false;


async function открытьСборкуВитрины(сцена = {}, поставить = () => {}) {
  if (открыто) return;
  открыто = true;
  try { await собрать(сцена, поставить); } catch (e) { открыто = false; console.warn('[TavernOS HUD] окно витрины', e); }
}

async function собрать(сцена, поставить) {
  const app = сцена.app === 'goods' ? 'goods' : 'food';
  const ctx = контекст();
  const с = (0,_holiday_lore_js__WEBPACK_IMPORTED_MODULE_5__  .TA)();
  let книгиВсе = [];
  try { книгиВсе = (await с.списокЛорбуков?.()) || []; } catch (_) { книгиВсе = []; }
  const свои = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l2)(ctx);
  const выбраны = new Set((Array.isArray(_settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks) && _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks.length ? _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks : свои).filter(к => книгиВсе.includes(к) || свои.includes(к)));
  const книги = [...new Set([...свои, ...книгиВсе])];
  const п = (s) => (0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)(s));
  const еда = app === 'food';
  const заголовок = еда ? 'Собрать витрину' : 'Собрать каталог';
  const сколько = еда ? [3, 4, 5, 6] : [12, 18, 24];
  const поУмолч = еда ? 4 : 18;
  const чипы = [сцена.место, [сцена.день, сцена.время].filter(Boolean).join(', '), сцена.погода, сцена.валюта && `${(0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('цены в')} ${сцена.валюта}`].filter(Boolean);

  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay';
  overlay.innerHTML = `
    <div class="hud-modal hud-holgen hud-shopgen" data-app="${app}" role="dialog" aria-modal="true" aria-label="${п(заголовок)}">
      <div class="hud-modal-head"><span class="hud-holgen-orb" aria-hidden="true"></span><span class="hud-holgen-title">${п(заголовок)}<small>${п(еда ? 'модель придумает заведения рядом и их меню — вы выберете, что оставить' : 'модель придумает отделы и товары — вы выберете, что оставить')}</small></span><button type="button" class="hud-modal-x" aria-label="${п('Закрыть')}">✕</button></div>
      <div class="hud-modal-body">
        <div class="hud-holgen-sec"><span class="hud-holgen-lbl">${п('Что знает HUD')}</span>
          <div class="hud-shopgen-scene" data-i18n-skip>${чипы.map(ч => `<span>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(ч)}</span>`).join('')}</div></div>
        <div class="hud-holgen-sec"><span class="hud-holgen-lbl">${п(еда ? 'Сколько заведений' : 'Сколько товаров')}</span>
          <div class="hud-holgen-src" role="radiogroup" aria-label="${п(еда ? 'Сколько заведений' : 'Сколько товаров')}">${сколько.map(n => `<button type="button" class="hud-holgen-toggle" data-count="${n}" role="radio" aria-pressed="${n === поУмолч}" aria-checked="${n === поУмолч}">${n}</button>`).join('')}</div></div>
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
        <div class="hud-holgen-row"><label class="hud-holgen-field"><span class="hud-holgen-lbl">${п('Профиль подключения')}</span>${(0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .XH)()}</label>${(0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .cT)(ТОКЕНЫ, ТОКЕНОВ)}</div>
        <label class="hud-holgen-field hud-holgen-wish-field"><span class="hud-holgen-lbl">${п('Пожелание')}</span>
          <textarea class="hud-holgen-wish hud-shopgen-wish" rows="2" placeholder="${п(еда ? 'Например: побольше домашней кухни и одна ночная шаурма' : 'Например: магазин винтажной одежды и книжная лавка')}"></textarea></label>
        ${(0,_char_limit_js__WEBPACK_IMPORTED_MODULE_8__  .cj)('shopWishChars')}
        <div class="hud-holgen-actions"><button type="button" class="hud-holgen-run">✨ ${п('Сгенерировать')}</button><span class="hud-holgen-status" aria-live="polite"></span></div>
        <div class="hud-holgen-result" hidden></div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const окно = overlay.querySelector('.hud-shopgen');
  const статус = окно.querySelector('.hud-holgen-status');
  const итог = окно.querySelector('.hud-holgen-result');
  const кнопка = окно.querySelector('.hud-holgen-run');
  let отмена = null, найдено = null;

  const цена = (n) => Number(n).toLocaleString((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .Rn)() ? 'en-US' : 'ru-RU') + ' ' + (сцена.валюта || '₽');
  const показать = () => {
    итог.hidden = !найдено;
    if (!найдено) { итог.innerHTML = ''; return; }
    const пункт = (х, i, тело) => `<li data-i="${i}"${х.убран ? ' class="is-off"' : ''}>${тело}<button type="button" class="hud-holgen-x" aria-pressed="${!!х.убран}" aria-label="${п(х.убран ? 'Вернуть' : 'Не брать')}" title="${п(х.убран ? 'Вернуть' : 'Не брать')}">${х.убран ? '↺' : '✕'}</button></li>`;
    const берём = найдено.list.filter(х => !х.убран).length;
    const список = еда
      ? найдено.list.map((r, i) => пункт(r, i, `<span class="hud-shopgen-art" style="--dc:${r.c}" aria-hidden="true">${(0,_delivery_js__WEBPACK_IMPORTED_MODULE_9__  .gu)((r.items[0] || {}).k, (r.items[0] || {}).c, { food: 1 })}</span><span class="hud-holgen-name" data-i18n-skip><b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(r.n)}</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)([r.cuis.join(', '), r.items.length + ' ' + (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('поз.'), r.open.map(h => String(h % 24).padStart(2, '0') + ':00').join('–')].join(' · '))}</small></span>`)).join('')
      : найдено.list.map((g, i) => пункт(g, i, `<span class="hud-shopgen-art" style="--dc:${g.cols[0][1]}" aria-hidden="true">${(0,_delivery_js__WEBPACK_IMPORTED_MODULE_9__  .gu)(g.k, g.cols[0][1], g)}</span><span class="hud-holgen-name" data-i18n-skip><b>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)(g.n)}</b><small>${(0,_utils_js__WEBPACK_IMPORTED_MODULE_0__  .ZD)([цена(g.p) + (g.old ? ' (' + цена(g.old) + ')' : ''), g.seller].join(' · '))}</small></span>`)).join('');
    итог.innerHTML = `<div class="hud-holgen-lbl">${п(еда ? 'Заведения' : 'Товары')} · ${найдено.list.length} <small>${п('крестик — не брать')}</small></div><ul class="hud-holgen-list hud-shopgen-list">${список}</ul>`
      + `<button type="button" class="hud-holgen-add"${берём ? '' : ' disabled'}>${п(еда ? 'Поставить на витрину' : 'Добавить в каталог')} · ${берём}</button>`;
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
    if (t.dataset.count) {
      окно.querySelectorAll('[data-count]').forEach(б => { б.setAttribute('aria-pressed', String(б === t)); б.setAttribute('aria-checked', String(б === t)); });
    } else if (t.dataset.src) {
      const вкл = t.getAttribute('aria-pressed') !== 'true';
      t.setAttribute('aria-pressed', String(вкл));
      _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0[t.dataset.src] = вкл; сохранитьНастройки();
      if (t.dataset.src === 'holidayUseLore') { const б = окно.querySelector('.hud-prepgen-books'); if (б) б.hidden = !вкл; }
    } else if (t.matches('.hud-holgen-x')) {
      const х = найдено.list[+t.closest('li').dataset.i];
      х.убран = !х.убран; показать();
    } else if (t.matches('.hud-holgen-add')) {
      const list = найдено.list.filter(х => !х.убран).map(({ убран, ...х }) => х);
      if (!list.length) return;
      const ids = new Set(list.map(х => х.id));
      const витрина = { list };
      if (!еда) {
        витрина.cats = (найдено.cats || []).filter(к => list.some(х => х.cat === к.id));
        if (найдено.pick) { const p = найдено.pick.ids.filter(id => ids.has(id)); if (p.length >= 2) витрина.pick = { ...найдено.pick, ids: p }; }
      }
      try { поставить(витрина); } catch (err) { console.warn('[TavernOS HUD] витрина', err); }
      закрыть();
    }
  });
  окно.querySelector('.hud-holgen-books')?.addEventListener('change', () => {
    _settings_js__WEBPACK_IMPORTED_MODULE_2__  .W0.holidayLorebooks = [...окно.querySelectorAll('.hud-holgen-book input:checked')].map(и => и.value); сохранитьНастройки();
  });
  отписаться = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .Qc)(окно, статус, сохранитьНастройки);
  (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .pd)(окно, ТОКЕНЫ, сохранитьНастройки, ТОКЕНОВ);
  (0,_holiday_day_js__WEBPACK_IMPORTED_MODULE_7__  .M5)(окно, сохранитьНастройки);
  (0,_char_limit_js__WEBPACK_IMPORTED_MODULE_8__  .YN)(окно, [[окно.querySelector('.hud-lim'), окно.querySelector('.hud-shopgen-wish')]], { сохранить: сохранитьНастройки });

  кнопка.addEventListener('click', async () => {
    if (отмена) { отмена.abort(); return; }
    const ctx2 = контекст();
    if (!ctx2) { статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Таверна ещё не готова'); return; }
    if (!await (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  ._j)(окно)) return;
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
      const n = +(окно.querySelector('[data-count][aria-pressed="true"]')?.dataset.count || поУмолч);
      const { system, user } = промптВитрины({
        app, сцена, сколько: n, карточка: карта ? `${карта.name}\n${карта.text}` : '', персона, лор, история,
        эпоха: (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .ng)(), язык: (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .PJ)(), пожелание: (0,_char_limit_js__WEBPACK_IMPORTED_MODULE_8__  .Yh)(окно.querySelector('.hud-shopgen-wish')?.value, 'shopWishChars'),
      });
      статус.textContent = (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Модель думает…');
      window.__tavernOSHudSkipInject = (window.__tavernOSHudSkipInject || 0) + 1;
      безHud = true;
      let таймерОжидания = 0;
      const raw = await Promise.race([
        (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .e1)(ctx2, system, user, signal, (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .t_)(окно, ТОКЕНЫ, сохранитьНастройки, ТОКЕНОВ)),
        new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('модель молчит дольше') + ' ' + (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l4)() / 1000 + ' с')); отмена?.abort(); }, (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .l4)()); }),
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true })),
      ]).finally(() => clearTimeout(таймерОжидания));
      signal.throwIfAborted();
      const текст = (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .Uw)(raw);
      найдено = разобратьОтвет(app, текст, сцена.страна === 'ru');

      if (!найдено) throw new Error((0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)(еда ? 'в ответе модели не нашлось витрины в нужном виде — попробуйте ещё раз или другой профиль' : 'в ответе модели не нашлось каталога в нужном виде — попробуйте ещё раз или другой профиль'));
      статус.textContent = '';
      показать();
    } catch (e) {
      статус.textContent = e && e.name === 'AbortError' ? (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Отменено') : (0,_i18n_js__WEBPACK_IMPORTED_MODULE_3__  .hC)('Не получилось:') + ' ' + (0,_holiday_gen_js__WEBPACK_IMPORTED_MODULE_6__  .bk)(e);
      if (!(e && e.name === 'AbortError')) console.warn('[TavernOS HUD] Витрина:', e);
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
