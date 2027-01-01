// hud-manager/card-menu.js
//
// Меню «⋯» в шапке карточки. На виду остаются колокольчик, ⚖, цена в токенах и стрелка,
// остальные кнопки лежат в меню. Сами кнопки по-прежнему в шапке, только спрятаны
// (css/card-menu.css): меню нажимает настоящую, поэтому их слушатели, счётчики и состояния
// работают как раньше. Две выходят из меню сами: 🔄, пока HUD создаётся (нажатие отменяет),
// и ✎ в режиме правки (нажатие заканчивает).
//
// Меню живёт в body: карточка обрезает всё, что выходит за её край.

import { меткаШапки } from './render/topbar-icons.js?v=23.91.41-species.1';

const ПУНКТЫ = [
  { где: '.hud-regen-btn', имя: 'Обновить HUD', идёт: 'Остановить создание HUD', значок: () => меткаШапки('обновить'), вкл: (к) => к.classList.contains('hud-spinning') },
  { где: '.hud-edit-btn', имя: 'Исправить в карточке', идёт: 'Закончить правку', вкл: (к) => к.getAttribute('aria-pressed') === 'true' },
  { где: '.hud-ask-btn', имя: 'Спросить ассистента' },
  { где: '.hud-versions-btn', имя: 'Прошлые версии HUD', значок: () => '↶', число: (к) => к.querySelector('small')?.textContent || '' },
  { где: '.hud-bp-open', имя: 'Порядок плашек' },
  { где: '.hud-help-btn', имя: 'Что-то не так?' },
];

let открыто = null; // { меню, кнопка, id, сбоку, сообщение, часы }

const правая = (кнопка) => кнопка && кнопка.closest('.hud-os-topbar-right');
const чатСейчас = () => { try { return globalThis.SillyTavern?.getContext?.()?.chat || []; } catch (_) { return []; } };

/** Карточку могли перерисовать, пока меню открыто: берём «⋯» того же сообщения. Чат или ход сменились — ничего. */
function живаяКнопка() {
  if (!открыто) return null;
  const { кнопка, id, сбоку, сообщение } = открыто;
  if (id !== null && чатСейчас()[id] !== сообщение) return null;
  if (кнопка.isConnected) return кнопка;
  const новая = id === null ? null : document.querySelector(`${сбоку ? '.hud-side-mes' : '#chat .mes'}[mesid="${id}"] .hud-cm-btn`);
  if (новая) { открыто.кнопка = новая; новая.setAttribute('aria-expanded', 'true'); }
  return новая;
}

export function закрытьМеню(вернутьФокус = false) {
  if (!открыто) return;
  const { меню, кнопка, часы } = открыто;
  открыто = null;
  clearInterval(часы);
  меню.remove();
  кнопка.setAttribute('aria-expanded', 'false');
  if (вернутьФокус && кнопка.isConnected) кнопка.focus({ preventScroll: true });
}

/** Под кнопкой, а не помещается — над ней. Кнопку увели с экрана — меню закрывается. */
function поставить() {
  const к = живаяКнопка();
  const р = к && к.getBoundingClientRect();
  if (!р || !р.width || р.bottom < 0 || р.top > innerHeight || р.right < 0 || р.left > innerWidth || к.checkVisibility?.({ visibilityProperty: true }) === false) { закрытьМеню(); return; }
  const { меню } = открыто, поле = 8, под = innerHeight - р.bottom - 6 - поле, над = р.top - 6 - поле, листали = меню.scrollTop;
  меню.style.maxHeight = '';
  const высота = меню.offsetHeight, снизу = высота <= под || под >= над;
  меню.style.maxHeight = Math.max(120, снизу ? под : над) + 'px';
  меню.style.top = Math.max(поле, снизу ? р.bottom + 6 : р.top - 6 - Math.min(высота, над)) + 'px';
  меню.style.left = Math.min(Math.max(поле, р.right - меню.offsetWidth), Math.max(поле, innerWidth - меню.offsetWidth - поле)) + 'px';
  меню.classList.toggle('is-up', !снизу);
  // Мерили без ограничения высоты — прокрутка меню на низком экране сбилась бы к началу.
  if (листали) меню.scrollTop = листали;
}

function пункт(о, кнопка) {
  const идёт = !!о.вкл?.(кнопка), п = document.createElement('button');
  п.type = 'button'; п.className = 'hud-cm-item' + (идёт ? ' is-on' : ''); п.dataset.find = о.где;
  п.setAttribute('role', 'menuitem'); п.tabIndex = -1;
  if (кнопка.title) п.title = кнопка.title;
  const значок = document.createElement('i'), имя = document.createElement('span');
  значок.setAttribute('aria-hidden', 'true');
  значок.innerHTML = о.значок ? о.значок() : кнопка.innerHTML;
  имя.textContent = идёт ? о.идёт : о.имя;
  п.append(значок, имя);
  const число = о.число?.(кнопка);
  if (число) { const ч = document.createElement('small'); ч.textContent = число; п.append(ч); }
  return п;
}

function открыть(кнопка, сКлавиатуры) {
  закрытьМеню();
  const место = правая(кнопка), mes = кнопка.closest('.mes, .hud-side-mes');
  const id = mes ? parseInt(mes.getAttribute('mesid'), 10) : NaN, номер = Number.isInteger(id) ? id : null;
  const меню = document.createElement('div');
  меню.className = 'hud-cm-pop'; меню.setAttribute('role', 'menu'); меню.setAttribute('aria-label', 'Кнопки карточки');
  for (const о of ПУНКТЫ) { const к = место.querySelector(':scope > ' + о.где); if (к) меню.append(пункт(о, к)); }
  document.body.append(меню);
  открыто = { меню, кнопка, id: номер, сбоку: !!mes?.matches('.hud-side-mes'), сообщение: номер === null ? null : чатСейчас()[номер] };
  кнопка.setAttribute('aria-expanded', 'true');
  меню.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const п = e.target.closest('.hud-cm-item');
    if (!п) return;
    const к = живаяКнопка(), цель = правая(к)?.querySelector(':scope > ' + п.dataset.find);
    // Пока меню было открыто, HUD мог досоздаться или начать создаваться сам: «Остановить»
    // тогда запустило бы новое создание, а «Обновить» — отменило идущее.
    const о = ПУНКТЫ.find(x => x.где === п.dataset.find), устарел = !!цель && !!о.вкл && !!о.вкл(цель) !== п.classList.contains('is-on');
    // Фокус — на «⋯»: окно, которое откроется, вернёт его сюда же.
    закрытьМеню(true);
    if (!устарел) цель?.click();
  });
  поставить();
  // Кнопка пропадает и без прокрутки: закрыли панель сбоку, начали править сообщение, удалили ответ.
  if (открыто) открыто.часы = setInterval(поставить, 400);
  if (сКлавиатуры) меню.querySelector('.hud-cm-item')?.focus({ preventScroll: true });
}

export function подключитьМенюКарточки() {
  document.addEventListener('click', (e) => {
    const к = e.target.closest && e.target.closest('.hud-cm-btn');
    if (!к) return;
    // Кнопка внутри подписи-переключателя: без этого карточка сворачивалась бы. В образцах — просто рисунок.
    e.preventDefault();
    if (к.closest('.hud-theme-preview, .hud-custom-preview-body')) return;
    e.stopPropagation();
    if (открыто && открыто.кнопка === к) закрытьМеню(); else открыть(к, false);
  }, true);
  document.addEventListener('pointerdown', (e) => {
    if (открыто && !открыто.меню.contains(e.target) && !открыто.кнопка.contains(e.target)) закрытьМеню();
  }, true);
  document.addEventListener('keydown', (e) => {
    const к = e.target.closest && e.target.closest('.hud-cm-btn');
    if (к && ['Enter', ' ', 'ArrowDown'].includes(e.key) && !к.closest('.hud-theme-preview, .hud-custom-preview-body')) {
      e.preventDefault(); e.stopPropagation();
      if (открыто && открыто.кнопка === к && e.key !== 'ArrowDown') закрытьМеню(); else открыть(к, true);
      return;
    }
    if (!открыто) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); закрытьМеню(true); return; }
    if (!открыто.меню.contains(e.target)) return;
    if (e.key === 'Tab') { закрытьМеню(true); return; }
    const все = [...открыто.меню.querySelectorAll('.hud-cm-item')], i = все.indexOf(document.activeElement);
    const куда = { ArrowDown: (i + 1) % все.length, ArrowUp: (i - 1 + все.length) % все.length, Home: 0, End: все.length - 1 }[e.key];
    if (куда === undefined) return;
    e.preventDefault(); e.stopPropagation();
    все[куда].focus({ preventScroll: false });
  }, true);
  // Чат листается сам, пока идёт ответ: меню держится у кнопки, а не закрывается.
  let ждём = false;
  const скоро = () => { if (!открыто || ждём) return; ждём = true; requestAnimationFrame(() => { ждём = false; if (открыто) поставить(); }); };
  addEventListener('scroll', (e) => { if (открыто && !открыто.меню.contains(e.target)) скоро(); }, { capture: true, passive: true });
  addEventListener('resize', скоро, { passive: true });
}
