// hud-manager/block-pins-ui.js
//
// Прищепки руками (что и как переставляется — block-pins.js):
//   • на плашке, в её углу: бледная прищепка — плашка свободна, яркая и с рамкой вокруг плашки — прищеплена.
//     Нажали — плашка первая, нажали ещё раз — вернулась на своё место;
//   • «Порядок плашек» (меню «⋯» в шапке карточки):
//     только прищепленные плашки открытой вкладки, их двигают ↑ ↓ или за ручку;
//   • «Кастомизация» → «Прищепки»: всё прищепленное по вкладкам.
// blockPinHint 'on' — бледные прищепки стоят на всех плашках открытой вкладки,
// 'hover' — одна на страницу: на плашке под мышью или после нажатия пальцем.

import { settings } from './settings.js?v=23.91.42-species.1';
import { запомнитьШаг } from './events.js?v=23.91.42-species.1';
import { ВКЛАДКИ } from './tabs-order.js?v=23.91.42-species.1';
import { ТЕЛА_ПЛАШЕК, ПРИЩЕПКА_SVG, ключПлашки, имяПлашки, прищепленные, задатьПрищепленные, можноПрищепить, разложитьПанель, статыСнаружи, отметить, кнопкаПрищепки, своя } from './block-pins.js?v=23.91.42-species.1';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let связь = { saveSettings() {}, showHudToast() {} };

const вкладкаПанели = (панель) => {
  if (!панель || !панель.id) return '';
  const ярлык = [...(панель.closest('.hud-os-card')?.querySelectorAll('.hud-tab[data-tab-id]') || [])].find(я => я.dataset.target === панель.id);
  return ярлык ? ярлык.dataset.tabId : '';
};
// Просмотр в «Кастомизации» показывает прищепки, но не меняет их: там нажатие ведёт к настройке.
const просмотр = (э) => !!э.closest('.hud-custom-preview-body, .hud-custom-overlay, .hud-sz-dev');
const тела = (панель) => [...панель.querySelectorAll(ТЕЛА_ПЛАШЕК)];

/** Плашка, внутри которой стоит узел: прямой ребёнок тела вкладки, у которого есть ключ. */
function плашкаПод(узел) {
  const тело = узел && узел.closest && узел.closest(ТЕЛА_ПЛАШЕК);
  if (!тело) return (узел && узел.closest && узел.closest('.hud-tab-content > .hud-cst[data-cst]')) || null;
  let э = узел;
  while (э && э.parentElement !== тело) э = э.parentElement;
  return э && ключПлашки(э) ? э : null;
}

/* --- Живые вкладки --- */

/** Переложить уже собранные вкладки: все карточки на экране, только этой вкладки (или всех). */
export function переложитьПлашки(вкладка = '') {
  document.querySelectorAll('.hud-os-card .hud-tab-content:not(.hud-tab-lazy)').forEach(панель => {
    const в = вкладкаПанели(панель);
    if (!можноПрищепить(в) || (вкладка && в !== вкладка)) return;
    const ключи = прищепленные(в);
    разложитьПанель(панель, ключи, отметить);
  });
  расставитьПрищепки();
}

const наВсех = () => settings.blockPinHint !== 'hover';
/** Бледные прищепки — на плашках открытой вкладки раскрытой карточки: там, где на них смотрят. */
export function расставитьПрищепки() {
  document.querySelectorAll('.hud-os-card .hud-tab-content.active').forEach(панель => {
    // Живой пример размера карточки (size-preview.js) — без прищепок.
    if (панель.closest('.hud-sz-dev')) return;
    const свёртка = панель.closest('.hud-os-card').querySelector(':scope > .hud-toggle-input');
    if ((свёртка && !свёртка.checked) || !можноПрищепить(вкладкаПанели(панель))) return;
    for (const э of [...тела(панель).flatMap(тело => [...тело.children]), ...статыСнаружи(панель)]) {
      if (!ключПлашки(э)) continue;
      const была = своя(э);
      // Место под прищепку — в обоих режимах: под мышью ничего не должно сдвигаться.
      э.classList.add('hud-bp-can');
      if (наВсех() && !была) э.insertAdjacentHTML('beforeend', кнопкаПрищепки(false));
      else if (!наВсех() && была && была !== невидимка && !была.classList.contains('is-on')) была.remove();
    }
  });
}
// Несколько перемен подряд — один проход перед отрисовкой.
let ждёмРасстановки = false;
function расставитьСкоро() {
  if (ждёмРасстановки) return;
  ждёмРасстановки = true;
  requestAnimationFrame(() => { ждёмРасстановки = false; расставитьПрищепки(); });
}

// Соседняя плашка остаётся на экране там же: список не прыгает, когда плашка уехала наверх.
function безПрыжка(плашка, дело) {
  const сосед = плашка.nextElementSibling || плашка.previousElementSibling;
  const было = сосед ? сосед.getBoundingClientRect().top : 0;
  дело();
  if (!сосед) return;
  const сдвиг = сосед.getBoundingClientRect().top - было;
  if (Math.abs(сдвиг) < 1) return;
  for (let э = сосед.parentElement; э && э !== document.body; э = э.parentElement) {
    if (э.scrollHeight > э.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(э).overflowY)) { э.scrollTop += сдвиг; return; }
  }
}

function записать(вкладка, ключи) {
  запомнитьШаг('', ['blockPins']);
  задатьПрищепленные(вкладка, ключи);
  связь.saveSettings();
}

function переключить(плашка) {
  const панель = плашка.closest('.hud-tab-content'), вкладка = вкладкаПанели(панель), ключ = ключПлашки(плашка);
  if (!ключ || !можноПрищепить(вкладка)) return;
  const было = прищепленные(вкладка), снимаем = было.includes(ключ);
  убратьНевидимку();
  записать(вкладка, снимаем ? было.filter(к => к !== ключ) : [...было, ключ]);
  безПрыжка(плашка, () => переложитьПлашки(вкладка));
  своя(плашка)?.classList.add(снимаем ? 'is-off-snap' : 'is-snap');
  обновитьПанели();
  const имя = имяНаКарточке(плашка, ключ);
  const показать = () => {
    if (!плашка.isConnected) return;
    плашка.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  // Прищепляют несколько плашек подряд: на экране только последнее уведомление.
  document.querySelectorAll('.hud-toast.is-bp').forEach(т => т.remove());
  связь.showHudToast('success', снимаем ? 'Прищепка снята' : 'Прищеплено',
    снимаем ? `«${имя}» — снова на своём месте.` : было.length ? `«${имя}» — место ${было.length + 1} на вкладке.` : `«${имя}» теперь первая на вкладке.`,
    { действие: показать, кнопка: 'Показать' });
  document.querySelector('#hud-toast-container > .hud-toast:last-child')?.classList.add('is-bp');
}

/* --- Имя плашки --- */

const ЗАГОЛОВКИ = '.hud-key, .hud-key-label, .hud-world-title, .hud-scene-mods-title, .hud-cst-name, .hud-v-head b, .hud-diary-author';
// Заголовок с карточки — на языке интерфейса; значки, «?» и двоеточие в список не нужны.
function имяНаКарточке(плашка, ключ) {
  if (/^(?:кто:|pet\/)/.test(ключ)) return имяПлашки(ключ);
  const з = плашка.querySelector(ЗАГОЛОВКИ);
  if (!з) return имяПлашки(ключ);
  const к = з.cloneNode(true);
  к.querySelectorAll('button, svg, small, [role="button"], .hud-bp-btn, .hud-i').forEach(x => x.remove());
  const т = к.textContent.replace(/[\p{Extended_Pictographic}\uFE0F\u200D✦✎]/gu, '').replace(/\s+/g, ' ').replace(/[\s:.]+$/, '').trim();
  return т && т.length <= 60 ? т.charAt(0).toUpperCase() + т.slice(1) : имяПлашки(ключ);
}

/* --- Прищепка-невидимка --- */

let невидимка = null;
function убратьНевидимку() { if (невидимка) { невидимка.remove(); невидимка = null; } }
function показатьНевидимку(плашка) {
  if (невидимка && невидимка.parentElement === плашка) return;
  убратьНевидимку();
  if (!плашка || своя(плашка) || просмотр(плашка)) return;
  // У ✎, подсказок ✦ и удаления нажатие на плашку занято.
  if (плашка.closest('.hud-edit-mode, .is-hinting, .is-erasing')) return;
  if (!можноПрищепить(вкладкаПанели(плашка.closest('.hud-tab-content')))) return;
  плашка.insertAdjacentHTML('beforeend', кнопкаПрищепки(false));
  невидимка = своя(плашка);
}

/* --- Порядок плашек --- */

// Только прищепленные: выбирают прищепкой на самой плашке, здесь — их порядок.
// Снять отсюда можно лишь ту, которой на вкладке сейчас нет: нажать на ней самой негде.
function строкиПанели(панель, вкладка) {
  const ключи = прищепленные(вкладка), есть = new Map();
  [...тела(панель).flatMap(тело => [...тело.children]), ...статыСнаружи(панель)].forEach(э => { const к = ключПлашки(э); if (к && !есть.has(к)) есть.set(к, имяНаКарточке(э, к)); });
  return ключи.map((к, i) => {
    const имя = есть.get(к) || имяПлашки(к);
    return `<li class="hud-bp-row" data-key="${esc(к)}"><span class="hud-bp-grip" aria-hidden="true" title="Перетащить">${i + 1}</span>`
      + `<span class="hud-bp-name"><span>${esc(имя)}</span>${есть.has(к) ? '' : '<small>сейчас её на вкладке нет</small>'}</span>`
      + (есть.has(к) ? '' : `<button type="button" class="hud-bp-move" data-bp-do="drop" aria-label="Снять прищепку: ${esc(имя)}" title="Снять прищепку">✕</button>`)
      + `<button type="button" class="hud-bp-move" data-bp-do="up" aria-label="Выше: ${esc(имя)}"${i ? '' : ' disabled'}>↑</button><button type="button" class="hud-bp-move" data-bp-do="down" aria-label="Ниже: ${esc(имя)}"${i < ключи.length - 1 ? '' : ' disabled'}>↓</button></li>`;
  }).join('');
}

function наполнитьПанель(окно) {
  const карта = окно.closest('.hud-os-card'), панель = карта && карта.querySelector('.hud-tab-content.active');
  const вкладка = вкладкаПанели(панель), о = ВКЛАДКИ.find(в => в.id === вкладка);
  const строки = можноПрищепить(вкладка) ? строкиПанели(панель, вкладка) : null;
  const прокрутка = окно.querySelector('.hud-bp-scroll')?.scrollTop || 0;
  окно.dataset.tab = вкладка;
  окно.innerHTML = `<div class="hud-bp-head">${ПРИЩЕПКА_SVG}<b>Порядок плашек</b><span>${esc(о ? о.имя : '')}</span><button type="button" class="hud-bp-close" data-bp-do="close" aria-label="Закрыть «Порядок плашек»">✕</button></div>`
    + `<div class="hud-bp-scroll">${строки === null ? '<p class="hud-bp-sub">На этой вкладке прищепок нет: у телефона и перехватов свой порядок.</p>'
      : строки ? `<ul class="hud-bp-list" role="list">${строки}</ul>` : '<p class="hud-bp-sub">Пока ничего не прищеплено. Нажмите прищепку в углу плашки — плашка встанет первой и появится здесь.</p>'}</div>`;
  окно.querySelector('.hud-bp-scroll').scrollTop = прокрутка;
}
const обновитьПанели = () => document.querySelectorAll('.hud-bp-panel').forEach(наполнитьПанель);

function панельКарточки(карта, открыть = null) {
  const была = карта.querySelector('.hud-bp-panel'), да = открыть === null ? !была : открыть;
  // Сначала раскрыть: давний ход лежит полосой, и при раскрытии вместо неё встаёт новая карточка.
  const раскрыть = да && карта.querySelector(':scope > .hud-toggle-input'), mes = карта.closest('.mes, .hud-side-mes');
  if (раскрыть && !раскрыть.checked) раскрыть.click();
  if (!карта.isConnected) карта = mes?.querySelector('.hud-os-card') || карта;
  карта.querySelectorAll('.hud-bp-open').forEach(к => к.setAttribute('aria-expanded', String(да)));
  if (была) была.remove();
  if (!да) return;
  const окно = document.createElement('section');
  окно.className = 'hud-bp-panel'; окно.setAttribute('aria-label', 'Порядок плашек');
  const место = карта.querySelector('.hud-tabs-body');
  if (!место) return;
  место.before(окно);
  наполнитьПанель(окно);
  окно.scrollIntoView({ block: 'nearest' });
}

function изПанели(кнопка, дело) {
  const окно = кнопка.closest('.hud-bp-panel'), карта = окно.closest('.hud-os-card'), вкладка = окно.dataset.tab;
  if (дело === 'close') { панельКарточки(карта, false); карта.querySelector('.hud-cm-btn')?.focus({ preventScroll: true }); return; }
  let ключи = прищепленные(вкладка);
  const ключ = кнопка.closest('.hud-bp-row')?.dataset.key, i = ключи.indexOf(ключ);
  if (дело === 'drop') ключи = ключи.filter(к => к !== ключ);
  else { const j = i + (дело === 'up' ? -1 : 1); if (i < 0 || j < 0 || j >= ключи.length) return; [ключи[i], ключи[j]] = [ключи[j], ключи[i]]; }
  записать(вкладка, ключи);
  переложитьПлашки(вкладка);
  наполнитьПанель(окно);
  // Клавиатура остаётся на той же строке.
  const ряд = [...окно.querySelectorAll('.hud-bp-row')].find(р => р.dataset.key === ключ);
  (ряд?.querySelector(`[data-bp-do="${дело}"]:not(:disabled)`) || ряд?.querySelector('.hud-bp-move:not(:disabled)') || окно.querySelector('.hud-bp-close'))?.focus({ preventScroll: true });
}

/* --- Перетаскивание в списке: Pointer Events, как у вкладок (customize-tabs.js) --- */

let тянем = null;
function начатьТягу(e) {
  const ручка = e.target.closest && e.target.closest('.hud-bp-grip');
  if (!ручка || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  try { ручка.setPointerCapture(e.pointerId); } catch (_) { /* старый браузер */ }
  тянем = { ряд: ручка.closest('.hud-bp-row'), id: e.pointerId };
  тянем.ряд.classList.add('is-dragging');
}
function тянуть(e) {
  if (!тянем || e.pointerId !== тянем.id) return;
  const { ряд } = тянем, пред = ряд.previousElementSibling, след = ряд.nextElementSibling;
  if (пред && e.clientY < пред.getBoundingClientRect().top + пред.offsetHeight / 2) ряд.after(пред);
  else if (след && e.clientY > след.getBoundingClientRect().top + след.offsetHeight / 2) ряд.before(след);
}
function отпустить(e) {
  if (!тянем || e.pointerId !== тянем.id) return;
  const { ряд } = тянем, окно = ряд.closest('.hud-bp-panel');
  тянем = null;
  ряд.classList.remove('is-dragging');
  if (!окно) return;
  const ключи = [...ряд.parentElement.children].map(р => р.dataset.key), вкладка = окно.dataset.tab;
  if (ключи.join('\n') !== прищепленные(вкладка).join('\n')) { записать(вкладка, ключи); переложитьПлашки(вкладка); }
  наполнитьПанель(окно);
}

/* --- «Кастомизация» → «Прищепки» --- */

export function списокПрищепок() {
  const ряды = ВКЛАДКИ.filter(в => прищепленные(в.id).length && можноПрищепить(в.id)).map(в => `<li><b>${esc(в.значок)} ${esc(в.имя)}</b><span class="hud-bp-chips">`
    + прищепленные(в.id).map((к, i) => `<button type="button" class="hud-bp-chip" data-bp-set="${esc(в.id)}" data-key="${esc(к)}" title="Снять прищепку">${i + 1}. <span>${esc(имяПлашки(к))}</span> ✕</button>`).join('') + `</span></li>`);
  return ряды.length ? `<ul class="hud-bp-tabs" role="list">${ряды.join('')}</ul><button type="button" class="menu_button" data-bp-set="*">Снять все прищепки</button>`
    : '<p class="hud-ct-note">Пока ничего не прищеплено.</p>';
}
export function разметкаПрищепок(основа) {
  return `<details class="hud-custom-views hud-custom-pins hud-smooth"><summary>📎 Прищепки: какие плашки первые</summary>`
    + `<p class="hud-ct-note">Прищепленная плашка стоит на вкладке первой, остальные — за ней, как обычно. Сколько прищепить — решаете вы. Нажмите бледную прищепку в углу плашки: она станет яркой, а плашка встанет первой. Нажмите ещё раз — плашка вернётся на место. Порядок прищепленных — в меню «⋯» карточки, пункт «Порядок плашек». Работает во всех чатах и у всех персонажей; у телефона и перехватов прищепок нет.</p>`
    + `<div class="hud-theme-grid">${основа.выбор('blockPinHint', 'Прищепка на плашках', 'Бледная прищепка в углу — плашка свободна, яркая и с рамкой вокруг плашки — прищеплена. Бледные можно показывать, только когда плашка под мышью или на неё нажали пальцем', [['on', 'На всех плашках'], ['hover', 'Под мышью и по нажатию']])}</div>`
    + `<div class="hud-bp-saved">${списокПрищепок()}</div></details>`;
}
export function подключитьРазделПрищепок(окно, основа, обновить) {
  // Разделы окна собираются позже и пересобираются — слушаем само окно.
  const нарисовать = () => { const м = окно.querySelector('.hud-custom-pins .hud-bp-saved'); if (м) м.innerHTML = списокПрищепок(); };
  окно.addEventListener('toggle', (e) => { if (e.target.matches?.('.hud-custom-pins') && e.target.open) нарисовать(); }, true);
  document.addEventListener('hud-theme-changed', нарисовать);
  окно.addEventListener('click', (e) => {
    const к = e.target.closest('.hud-custom-pins [data-bp-set]');
    if (!к) return;
    запомнитьШаг('', ['blockPins']);
    if (к.dataset.bpSet === '*') settings.blockPins = {};
    else задатьПрищепленные(к.dataset.bpSet, прищепленные(к.dataset.bpSet).filter(x => x !== к.dataset.key));
    основа.saveSettings();
    переложитьПлашки(); обновитьПанели(); нарисовать(); обновить();
  });
}

/* --- Слушатели --- */

let подключено = false;
export function подключитьПрищепки(ctx) {
  связь = { ...связь, ...ctx };
  if (подключено) return;
  подключено = true;

  // Раньше всех обработчиков карточки (window, перехват): нажатие на прищепку не
  // раскрывает плашку, не открывает правку и не сворачивает шапку.
  const нажато = (e) => {
    const к = e.target.closest && e.target.closest('[data-bp-do]');
    if (!к || просмотр(к)) return false;
    e.preventDefault(); e.stopImmediatePropagation();
    if (к.dataset.bpDo === 'toggle') { const п = плашкаПод(к); if (п) переключить(п); }
    else if (к.dataset.bpDo === 'panel') панельКарточки(к.closest('.hud-os-card'));
    else изПанели(к, к.dataset.bpDo);
    return true;
  };
  let палец = false;
  window.addEventListener('pointerdown', (e) => { палец = e.pointerType !== 'mouse'; начатьТягу(e); }, true);
  window.addEventListener('pointermove', тянуть, true);
  window.addEventListener('pointerup', отпустить, true);
  window.addEventListener('pointercancel', отпустить, true);
  window.addEventListener('click', (e) => {
    if (нажато(e)) return;
    // Палец: прищепка появляется после нажатия на плашку и ждёт второго. Мимо — уходит.
    if (палец) показатьНевидимку(плашкаПод(e.target));
    // Другая вкладка — другой список; она собирается в своих обработчиках, поэтому чуть позже.
    if (e.target.closest && e.target.closest('.hud-tab')) { setTimeout(обновитьПанели, 60); расставитьСкоро(); }
  }, true);
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.hud-bp-open')) нажато(e);
    else if (e.key === 'Escape' && e.target.closest && e.target.closest('.hud-bp-panel')) { e.stopPropagation(); панельКарточки(e.target.closest('.hud-os-card'), false); }
  }, true);
  window.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const п = плашкаПод(e.target);
    if (п) показатьНевидимку(п); else if (невидимка && !невидимка.contains(e.target)) убратьНевидимку();
  }, { capture: true, passive: true });

  // «Шаг назад» и загрузка настроек меняют прищепки мимо карточки.
  document.addEventListener('hud-theme-changed', () => { переложитьПлашки(); обновитьПанели(); });
  document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('.hud-toggle-input, [data-key="blockPinHint"]')) расставитьСкоро(); });

  // Плашку заменили на месте (правка, ответ на вопрос): прищепка и порядок — снова.
  if (typeof MutationObserver !== 'undefined') new MutationObserver((записи) => {
    const есть = settings.blockPins && Object.keys(settings.blockPins).length;
    let да = false, новые = false;
    for (const з of записи) {
      if (з.target.nodeType !== 1 || !з.addedNodes.length) continue;
      const тело = з.target.matches(ТЕЛА_ПЛАШЕК), внутри = тело || !!з.target.closest('.hud-tab-content');
      for (const у of з.addedNodes) {
        if (у.nodeType !== 1 || у.classList.contains('hud-bp-btn')) continue;
        // Собралась карточка или вкладка — на её плашки нужны прищепки.
        новые ||= внутри || у.classList.contains('hud-os-card') || !!у.querySelector('.hud-os-card');
        if (есть && тело && !у.classList.contains('hud-bp') && ключПлашки(у) && прищепленные(вкладкаПанели(з.target.closest('.hud-tab-content'))).includes(ключПлашки(у))) да = true;
      }
    }
    if (да) переложитьПлашки(); else if (новые) расставитьСкоро();
  }).observe(document.body, { childList: true, subtree: true });
}
