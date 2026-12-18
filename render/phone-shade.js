// hud-manager/render/phone-shade.js
//
// Шторка уведомлений телефона — как на настоящем. На домашнем экране стопки
// уведомлений больше нет: в строке состояния остались маленькие значки
// приложений, где что-то случилось, а всё целиком — в шторке. Её тянут вниз
// от строки состояния (или нажимают строку). Сверху часы и дата, быстрые
// плитки (Wi-Fi, без звука, авиарежим) и яркость, под ними уведомления по
// приложениям: «Сообщения», «В пути» — список листается. Группа длиннее двух
// уведомлений свёрнута в пачку, раскрывается кнопкой «Ещё N».
//
// Разметку собирает phone.js (шторкаТелефона), жесты и нажатия — здесь, один
// раз на документ. Переписку открывает events.js: у строки сообщения тот же
// data-chat-target, что у строки списка чатов. Новые группы (кошелёк) —
// просто ещё один элемент массива групп.

import { escapeHtml, defeatWI } from '../utils.js?v=23.90.100-species.1';
import { G_ICONS } from './icons.js?v=23.90.100-species.1';
import { показатьЗаказ } from './delivery.js?v=23.90.100-species.1';

const svg = (d, cls = '') => `<svg class="hud-shade-svg${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ЗНАК = {
  wifi: svg('<path d="M2.8 9.2a13.5 13.5 0 0 1 18.4 0"/><path d="M5.9 12.6a9 9 0 0 1 12.2 0"/><path d="M9 15.9a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19" r="1.1"/>'),
  mute: svg('<path d="M6 17.5h12l-1.6-2.3V10.5a4.4 4.4 0 0 0-8.8 0v4.7Z"/><path d="M10.3 20.2a2 2 0 0 0 3.4 0"/><path d="M4 4l16 16"/>'),
  plane: svg('<path d="M10.6 3.7a1.4 1.4 0 0 1 2.8 0V9l7.1 4.3v2l-7.1-2.3v4.8l2 1.6v1.8L12 20.3l-3.4.9v-1.8l2-1.6V13l-7.1 2.3v-2L10.6 9Z"/>', ' is-fill'),
  sun: svg('<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
  chevron: svg('<path d="m7 10 5 5 5-5"/>'),
  // Пара кнопке в строке состояния: та открывает (стрелка вниз), эта закрывает.
  up: svg('<path d="m7 14 5-5 5 5"/>'),
  bell: svg('<path d="M6 17.5h12l-1.6-2.3V10.5a4.4 4.4 0 0 0-8.8 0v4.7Z"/><path d="M10.3 20.2a2 2 0 0 0 3.4 0"/>'),
};
const ПЛИТКИ = [['wifi', 'Wi-Fi'], ['mute', 'Без звука'], ['plane', 'Авиарежим']];
const ЯРКОСТЬ_МИН = 30;

// Плитки и яркость — игрушки телефона: помним их, пока открыта страница,
// по владельцу телефона, чтобы перерисовка карточки их не сбрасывала.
const СОСТОЯНИЕ = new Map();
const состояние = (ключ) => {
  if (!СОСТОЯНИЕ.has(ключ)) СОСТОЯНИЕ.set(ключ, { wifi: false, mute: false, plane: false, bright: 100 });
  return СОСТОЯНИЕ.get(ключ);
};
const затемнение = (яркость) => ((100 - яркость) / (100 - ЯРКОСТЬ_МИН) * .55).toFixed(3);
const текст = (s) => defeatWI(escapeHtml(String(s ?? '')));

/**
 * Шторка и всё, что она добавляет в телефон.
 * группы: [{ id, label, icon, items: [{ cls, attrs, face, title, who, text, time, eta }] }]
 * (face и attrs — готовая разметка, остальное — текст). Отдаёт
 * { html, значки, глифы, классы, стиль }: значки — в строку состояния рядом
 * со временем, глифы — к значкам сети, классы и стиль — на .hud-phone-emulator.
 */
export function шторкаТелефона({ ключ = '', время = '', дата = '', группы = [], настройки = false } = {}) {
  const с = состояние(String(ключ));
  const полные = группы.filter(г => г && Array.isArray(г.items) && г.items.length);
  const всего = полные.reduce((a, г) => a + г.items.length, 0);

  const значки = `<button type="button" class="hud-sb-notes" aria-label="Уведомления${всего ? ': ' + всего : ''}" aria-expanded="false">`
    + полные.slice(0, 3).map(г => `<i class="hud-sb-note" data-g="${escapeHtml(г.id)}">${г.icon}</i>`).join('')
    + `<i class="hud-sb-more">${ЗНАК.chevron}</i></button>`;
  const глифы = ПЛИТКИ.map(([к]) => `<i class="hud-sb-g is-${к}">${ЗНАК[к]}</i>`).join('');
  const классы = ПЛИТКИ.filter(([к]) => с[к]).map(([к]) => ' shade-' + к).join('');
  const стиль = с.bright < 100 ? `--hud-dim:${затемнение(с.bright)};` : '';

  const пункт = (п) => `<div class="hud-shade-item ${п.cls || ''}" ${п.attrs || ''} role="button" tabindex="0">
      ${п.face || ''}
      <span class="hud-shade-txt">
        <span class="hud-shade-row"><b>${текст(п.title)}${п.who ? `<em>${текст(п.who)}</em>` : ''}</b>${п.time ? `<time>${текст(п.time)}</time>` : ''}</span>
        <small>${текст(п.text)}</small>
        ${п.eta ? `<span class="hud-shade-eta">${текст(п.eta)}</span>` : ''}
      </span>
    </div>`;
  const группа = (г) => {
    const лишних = г.items.length - 2;
    return `<section class="hud-shade-group${лишних > 0 ? ' is-folded' : ''}" data-g="${escapeHtml(г.id)}">
      <header class="hud-shade-gh"><span class="hud-shade-gi">${г.icon}</span><b>${текст(г.label)}</b><em>${г.items.length}</em>
        ${лишних > 0 ? `<button type="button" class="hud-shade-fold" aria-expanded="false"><span class="is-more">Ещё ${лишних}</span><span class="is-less">Свернуть</span>${ЗНАК.chevron}</button>` : ''}
      </header>
      <div class="hud-shade-items">${г.items.map(пункт).join('')}</div>
    </section>`;
  };
  const пусто = `<div class="hud-shade-empty">${ЗНАК.bell}<b>Нет уведомлений</b><small>Здесь появятся новые сообщения и заказы в пути</small></div>`;

  const html = `<div class="hud-shade" aria-hidden="true" inert data-shade-key="${escapeHtml(String(ключ))}">
    <div class="hud-shade-sheet" role="dialog" aria-label="Уведомления">
      <div class="hud-shade-head" data-shade-drag>
        <div class="hud-shade-clock"><b>${текст(время)}</b><span>${текст(дата)}</span></div>
        <span class="hud-shade-acts">
          ${настройки ? `<button type="button" class="hud-shade-gear" data-shade-go="settings" aria-label="Настройки" title="Настройки">${G_ICONS.gear}</button>` : ''}
          <button type="button" class="hud-shade-gear hud-shade-close" aria-label="Закрыть уведомления" title="Закрыть уведомления">${ЗНАК.up}</button>
        </span>
      </div>
      <div class="hud-shade-tiles">${ПЛИТКИ.map(([к, имя]) => `<button type="button" class="hud-shade-tile${с[к] ? ' is-on' : ''}" data-shade-tile="${к}" aria-pressed="${с[к]}"><span>${ЗНАК[к]}</span><small>${имя}</small></button>`).join('')}</div>
      <label class="hud-shade-bright">${ЗНАК.sun}<input type="range" min="${ЯРКОСТЬ_МИН}" max="100" step="5" value="${с.bright}" aria-label="Яркость" style="--sh-v:${Math.round((с.bright - ЯРКОСТЬ_МИН) / (100 - ЯРКОСТЬ_МИН) * 100)}%"></label>
      <div class="hud-shade-list">${всего ? полные.map(группа).join('') : пусто}</div>
      <button type="button" class="hud-shade-grip" data-shade-drag aria-label="Закрыть уведомления"><i></i></button>
    </div>
  </div>`;
  return { html, значки, глифы, классы, стиль };
}

/** Прочитали чат: его уведомление уходит, пустые группы — тоже (зовёт events.js). */
export function пересчитатьШторку(emulator) {
  const шт = emulator && emulator.querySelector('.hud-shade');
  if (!шт) return;
  шт.querySelectorAll('.hud-shade-group').forEach(г => {
    const n = г.querySelectorAll('.hud-shade-item').length;
    if (!n) {
      emulator.querySelectorAll(`.hud-sb-note[data-g="${CSS.escape(г.dataset.g)}"]`).forEach(з => з.remove());
      г.remove();
      return;
    }
    const счёт = г.querySelector('.hud-shade-gh > em');
    if (счёт) счёт.textContent = String(n);
    const ещё = г.querySelector('.hud-shade-fold .is-more');
    if (ещё) ещё.textContent = 'Ещё ' + (n - 2);
    if (n <= 2) { г.querySelector('.hud-shade-fold')?.remove(); г.classList.remove('is-folded'); }
  });
  const список = шт.querySelector('.hud-shade-list');
  if (список && !список.querySelector('.hud-shade-group')) {
    список.innerHTML = `<div class="hud-shade-empty">${ЗНАК.bell}<b>Нет уведомлений</b><small>Здесь появятся новые сообщения и заказы в пути</small></div>`;
  }
  const всего = шт.querySelectorAll('.hud-shade-item').length;
  emulator.querySelectorAll('.hud-sb-notes').forEach(к => к.setAttribute('aria-label', 'Уведомления' + (всего ? ': ' + всего : '')));
}

// --- Открыть и закрыть ----------------------------------------------------------

const шторкаУ = (el) => { const экран = el && el.closest('.hud-phone-unlocked'); return экран ? экран.querySelector(':scope > .hud-shade') : null; };
function открыть(шт, да, { фокус = true } = {}) {
  if (!шт) return;
  шт.classList.toggle('is-open', да);
  шт.setAttribute('aria-hidden', String(!да));
  шт.toggleAttribute('inert', !да);
  шт.style.removeProperty('--shade-y');
  const экран = шт.parentElement;
  экран.classList.toggle('is-shade-open', да);
  экран.querySelectorAll('.hud-sb-notes').forEach(к => к.setAttribute('aria-expanded', String(да)));
  if (!фокус) return;
  if (да) шт.querySelector('.hud-shade-grip')?.focus({ preventScroll: true });
  else if (шт.contains(document.activeElement) || document.activeElement === document.body) экран.querySelector('.hud-sb-notes')?.focus({ preventScroll: true });
}

function применить(шт) {
  const с = состояние(шт.dataset.shadeKey || '');
  const телефон = шт.closest('.hud-phone-emulator');
  if (!телефон) return;
  ПЛИТКИ.forEach(([к]) => телефон.classList.toggle('shade-' + к, !!с[к]));
  if (с.bright < 100) телефон.style.setProperty('--hud-dim', затемнение(с.bright));
  else телефон.style.removeProperty('--hud-dim');
}

// Перетаскивание: от строки состояния вниз — открыть, за ручку или шапку вверх — закрыть.
const ПОРОГ = 6;
// Свои кнопки строки состояния (обновить телефон) шторку не открывают.
const СВОИ = 'button:not(.hud-sb-notes), a, input, [role="button"]:not(.hud-sb-notes)';
let проглотитьКлик = 0;
function тянуть(e) {
  if (e.button != null && e.button !== 0) return;
  const строка = e.target.closest('.hud-phone-top-status');
  const ручка = e.target.closest('.hud-shade [data-shade-drag]');
  const шт = шторкаУ(строка || ручка);
  if (!шт || getComputedStyle(шт).display === 'none') return;
  if (строка && (шт.classList.contains('is-open') || e.target.closest(СВОИ))) return;
  if (ручка && (!шт.classList.contains('is-open') || e.target.closest('.hud-shade-acts'))) return;
  const откр = !строка, начало = e.clientY, когда = Date.now(), высота = шт.offsetHeight || 1;
  let dy = 0, тянем = false;
  const ход = (ev) => {
    dy = ev.clientY - начало;
    if (!тянем && Math.abs(dy) < ПОРОГ) return;
    тянем = true;
    шт.classList.add('is-dragging');
    шт.style.setProperty('--shade-y', откр ? Math.min(0, dy) + 'px' : `calc(-100% + ${Math.max(0, Math.min(dy, высота))}px)`);
  };
  const конец = (ev) => {
    document.removeEventListener('pointermove', ход);
    document.removeEventListener('pointerup', конец);
    document.removeEventListener('pointercancel', конец);
    шт.classList.remove('is-dragging');
    if (!тянем) return;
    проглотитьКлик = Date.now();
    if (ev.type === 'pointercancel') { открыть(шт, откр, { фокус: false }); return; }
    const рывок = Date.now() - когда < 260 && Math.abs(dy) > 24;
    const далеко = Math.abs(dy) > высота * .22;
    открыть(шт, откр ? !(dy < 0 && (рывок || далеко)) : (dy > 0 && (рывок || далеко)), { фокус: false });
  };
  document.addEventListener('pointermove', ход);
  document.addEventListener('pointerup', конец);
  document.addEventListener('pointercancel', конец);
}

function нажатие(e) {
  if (Date.now() - проглотитьКлик < 350) {
    if (e.target.closest('.hud-phone-top-status, .hud-shade')) { e.preventDefault(); e.stopPropagation(); }
    return;
  }
  const t = e.target;
  // Строка состояния: всё, кроме своих кнопок (обновить телефон), открывает шторку.
  const строка = t.closest('.hud-phone-top-status');
  if (строка && !t.closest(СВОИ)) {
    const шт = шторкаУ(строка);
    if (!шт || getComputedStyle(шт).display === 'none') return;
    e.preventDefault(); e.stopPropagation();
    открыть(шт, !шт.classList.contains('is-open'));
    return;
  }
  const шт = t.closest('.hud-shade');
  if (!шт) return;
  if (t.closest('.hud-shade-grip, .hud-shade-close')) { открыть(шт, false); return; }
  const плитка = t.closest('[data-shade-tile]');
  if (плитка) {
    const с = состояние(шт.dataset.shadeKey || ''), к = плитка.dataset.shadeTile;
    с[к] = !с[к];
    плитка.classList.toggle('is-on', с[к]);
    плитка.setAttribute('aria-pressed', String(с[к]));
    применить(шт);
    return;
  }
  const свернуть = t.closest('.hud-shade-fold');
  if (свернуть) {
    const г = свернуть.closest('.hud-shade-group');
    const раскрыта = г.classList.toggle('is-folded') === false;
    свернуть.setAttribute('aria-expanded', String(раскрыта));
    return;
  }
  const телефон = шт.closest('.hud-phone-emulator');
  const плиткаПриложения = (id) => телефон && телефон.querySelector(`.hud-phone-app[data-phone-app="${id}"]`);
  const куда = t.closest('[data-shade-go]');
  if (куда) {
    const ярлык = плиткаПриложения(куда.dataset.shadeGo);
    открыть(шт, false, { фокус: false });
    if (ярлык) ярлык.click();
    return;
  }
  // Переписку дальше открывает events.js (data-chat-target) — шторка просто уезжает.
  if (t.closest('.hud-shade-msg')) { открыть(шт, false, { фокус: false }); return; }
  const заказ = t.closest('.hud-shade-trip[data-order]');
  if (заказ) {
    e.preventDefault(); e.stopPropagation();
    открыть(шт, false, { фокус: false });
    const ярлык = плиткаПриложения('trips');
    if (ярлык) ярлык.click();
    const вид = телефон && телефон.querySelector('.hud-phone-app-view[data-phone-view="trips"] .hud-dlv');
    if (вид) показатьЗаказ(вид, заказ.dataset.order);
  }
}

function клавиша(e) {
  const t = e.target;
  if (!t || !t.closest) return;
  if (e.key === 'Escape') {
    const шт = t.closest('.hud-shade.is-open');
    if (шт) { e.preventDefault(); открыть(шт, false); }
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && t.matches('.hud-shade-item[role="button"]')) { e.preventDefault(); t.click(); }
}

function яркость(e) {
  const ползунок = e.target.closest && e.target.closest('.hud-shade-bright input');
  if (!ползунок) return;
  const шт = ползунок.closest('.hud-shade');
  const v = Math.max(ЯРКОСТЬ_МИН, Math.min(100, Number(ползунок.value) || 100));
  состояние(шт.dataset.shadeKey || '').bright = v;
  ползунок.style.setProperty('--sh-v', Math.round((v - ЯРКОСТЬ_МИН) / (100 - ЯРКОСТЬ_МИН) * 100) + '%');
  применить(шт);
}

// Тесты подсовывают заглушку document без addEventListener — тогда без жестов.
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudShadeReady) {
  globalThis.__hudShadeReady = true;
  document.addEventListener('pointerdown', тянуть);
  // Захват: шторка решает раньше, чем общие обработчики телефона (events.js).
  document.addEventListener('click', нажатие, true);
  document.addEventListener('keydown', клавиша);
  document.addEventListener('input', яркость);
}
