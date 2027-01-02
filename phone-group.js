// hud-manager/phone-group.js
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Окошко группового чата в телефоне: нажали на название — картинка группы, участники,
// фото и видео из переписки. Здесь же игрок ставит группе свою картинку и меняет название.
// Разметку кладёт render/messenger.js (<template class="hud-pgi-t">), вид — css/phone-apps.css.

import { escapeHtml } from './utils.js?v=23.91.44-species.1';
import { картинкаГруппы, записатьКартинкуГруппы, названиеГруппы } from './group-look.js?v=23.91.44-species.1';
import { refreshAvatarFaces } from './avatars.js?v=23.91.44-species.1';
import { namesLikelySame, тотЖеСтрого } from './names.js?v=23.91.44-species.1';
import { т } from './i18n.js?v=23.91.44-species.1';
import { G_ICONS } from './render/icons.js?v=23.91.44-species.1';
import { сжатьСнимок } from './render/phone-settings.js?v=23.91.44-species.1';
import { openPhoneMediaViewer } from './render/phone.js?v=23.91.44-species.1';

// { showHudToast, сохранитьМету(), перерисовать(), переименовать(тело, название) → true | false } — даёт index.js.
let основа = null;
export function подключитьГруппу(связь) { основа = связь; }

const ШАПКА = '.hud-phone-subbody[data-group-win] > .hud-phone-header :is(.hud-phone-title-group, .hud-phone-head-ava)';
const окно = (тело) => тело?.querySelector(':scope > .hud-pgi') || null;
const телоУзла = (узел) => узел?.closest?.('.hud-phone-subbody[data-group-win]') || null;
const название = (тело) => тело.dataset.groupWin;
const пример = (тело) => {
  if (!тело.closest('.hud-custom-preview-body')) return false;
  основа?.showHudToast('info', 'Это пример', 'В просмотре менять нечего: откройте карточку в чате.');
  return true;
};

/** Открытое окошко группы — чтобы после перерисовки вернуть его тем же: вкладка, прокрутка, начатое название. */
export const видГруппы = (тело) => {
  const о = окно(тело);
  if (!о) return null;
  const форма = о.querySelector('.hud-pgi-form'), поле = форма.querySelector('input');
  return { вкладка: о.dataset.tab, сверху: о.querySelector('.hud-pgi-scroll').scrollTop, название: форма.hidden || форма.classList.contains('is-busy') ? null : поле.value, вПоле: document.activeElement === поле };
};

export function открытьГруппу(тело, { вкладка = 'men', сверху = 0, название: начатое = null, вПоле = false, фокус = true } = {}) {
  const заготовка = тело?.querySelector(':scope > template.hud-pgi-t');
  if (!заготовка) return false;
  if (окно(тело)) return true;
  тело.append(заготовка.content.cloneNode(true));
  const о = окно(тело);
  тело.querySelector(':scope > .hud-chatbg-sheet')?.remove();
  связатьЛюдей(тело, о);
  разложитьСнимки(тело, о);
  показатьВкладку(о, вкладка);
  показатьКартинку(тело);
  тело.classList.add('is-group-open');
  // У снимков в ленте кнопки видны сами по себе (visibility) — под окошком до них не дотянуться и клавишей.
  const лента = тело.querySelector(':scope > .hud-phone-chat-area');
  if (лента) лента.inert = true;
  if (начатое !== null) { правитьНазвание(тело, true, вПоле); о.querySelector('.hud-pgi-form input').value = начатое; }
  if (сверху) о.querySelector('.hud-pgi-scroll').scrollTop = сверху;
  if (фокус) { о.classList.add('is-in'); о.querySelector('.hud-phone-back').focus({ preventScroll: true }); }
  return true;
}
/** true — окошко было открыто и закрылось. */
export function закрытьГруппу(тело, { фокус = true } = {}) {
  const о = окно(тело);
  if (!о) return false;
  о.remove();
  тело.classList.remove('is-group-open');
  const лента = тело.querySelector(':scope > .hud-phone-chat-area');
  if (лента) лента.inert = false;
  if (фокус) тело.querySelector('.hud-phone-title-group')?.focus({ preventScroll: true });
  return true;
}

// С участником есть личная переписка — строка открывает её.
function связатьЛюдей(тело, о) {
  const вид = тело.closest('.hud-phone-app-view');
  const личные = [...(вид?.querySelectorAll('.hud-phone-chat-row[data-chat-target]') || [])]
    .filter(р => !вид.querySelector('#' + CSS.escape(р.dataset.chatTarget))?.hasAttribute('data-group-win'))
    .map(р => ({ куда: р.dataset.chatTarget, имя: р.querySelector('[data-ava-name]')?.dataset.avaName || '' })).filter(р => р.имя);
  for (const ряд of о.querySelectorAll('.hud-pgi-man:not(.is-owner)')) {
    const имя = ряд.querySelector('[data-ava-name]')?.dataset.avaName || '';
    const чат = личные.find(л => л.имя === имя) || личные.find(л => тотЖеСтрого(л.имя, имя));
    if (!чат) continue;
    ряд.dataset.pgiChat = чат.куда;
    ряд.setAttribute('role', 'button');
    ряд.tabIndex = 0;
    ряд.title = 'Открыть личный чат';
    ряд.insertAdjacentHTML('beforeend', `<span class="hud-pgi-go" aria-hidden="true">${G_ICONS.chat}</span>`);
  }
}

// Фото и видео берём из открытой ленты: там у снимков уже стоят свои картинки. Новые сверху.
const снимки = new WeakMap();
function разложитьСнимки(тело, о) {
  const все = [...тело.querySelectorAll('.hud-phone-chat-area .hud-msg-media')].reverse();
  о.querySelector('[data-pgi-tab="media"] i').textContent = все.length;
  const место = о.querySelector('[data-pgi-pane="media"]');
  if (!все.length) { место.innerHTML = `<div class="hud-pgi-none">${G_ICONS.image}<span>Фото и видео в этом чате пока нет</span></div>`; return; }
  место.innerHTML = '<div class="hud-pgi-shots"></div>';
  for (const узел of все) {
    const видео = узел.dataset.media === 'video', картинка = узел.querySelector('.hud-msg-photo-img')?.getAttribute('src') || '', подпись = узел.dataset.mediaDesc || '';
    const п = document.createElement('button');
    п.type = 'button';
    п.dataset.i18nSkip = '';
    п.className = 'hud-pgi-shot' + (картинка ? ' has-img' : '');
    п.style.setProperty('--shot', узел.style.getPropertyValue('--shot') || '#4a5570');
    п.setAttribute('aria-label', т(видео ? 'Видео' : 'Фото') + (подпись ? ': ' + подпись : ''));
    п.title = подпись;
    п.innerHTML = (картинка ? `<img src="${escapeHtml(картинка)}" alt="" loading="lazy" decoding="async">` : `<span class="hud-pgi-shot-ico">${видео ? G_ICONS.video : G_ICONS.image}</span><span class="hud-pgi-shot-cap">${escapeHtml(подпись)}</span>`)
      + (видео && узел.dataset.mediaDur ? `<em>${escapeHtml(узел.dataset.mediaDur)}</em>` : '');
    снимки.set(п, узел);
    место.firstChild.append(п);
  }
}
function показатьВкладку(о, вкладка) {
  о.dataset.tab = вкладка;
  for (const к of о.querySelectorAll('[data-pgi-tab]')) к.setAttribute('aria-selected', String(к.dataset.pgiTab === вкладка));
  for (const п of о.querySelectorAll('[data-pgi-pane]')) п.hidden = п.dataset.pgiPane !== вкладка;
}
function показатьКартинку(тело) {
  const есть = !!картинкаГруппы(название(тело)), о = окно(тело);
  if (!о) return;
  о.classList.toggle('has-pic', есть);
  о.querySelector('[data-pgi="unpic"]').hidden = !есть;
}

function сменитьКартинку(тело) {
  if (пример(тело)) return;
  const поле = document.createElement('input');
  поле.type = 'file'; поле.accept = 'image/*';
  const чат = основа.чат();
  поле.onchange = async () => {
    const файл = поле.files && поле.files[0];
    if (!файл) return;
    try {
      const img = await сжатьСнимок(файл, 360);
      // Пока выбирали файл, открыли другой чат — чужой группе картинку не ставим.
      if (основа.чат() !== чат) return;
      записать(тело, img);
    } catch (err) { основа.showHudToast('error', 'Картинка не подошла', err.message); }
  };
  поле.click();
}
function записать(тело, img) {
  if (!записатьКартинкуГруппы(название(тело), img)) { основа.showHudToast('warning', 'Картинка не сохранена', 'Откройте чат Таверны и попробуйте снова.'); return; }
  основа.сохранитьМету();
  // Группе из двух человек лицо ищут по похожему имени, а картинка ставится по точному.
  for (const у of document.querySelectorAll('.hud-phone-subbody[data-group-win] [data-ava-name], .hud-phone-chat-row [data-ava-name]')) if (img && у.dataset.avaName === название(тело)) у.dataset.avaExact = '1';
  refreshAvatarFaces();
  показатьКартинку(тело);
  основа.перерисовать();
}

// --- Название ---------------------------------------------------------------------
function правитьНазвание(тело, вкл, фокус = true) {
  const о = окно(тело), строка = о.querySelector('.hud-pgi-name'), форма = о.querySelector('.hud-pgi-form');
  if (вкл && пример(тело)) return;
  строка.hidden = вкл; форма.hidden = !вкл;
  сказать(о, '');
  const поле = форма.querySelector('input');
  if (вкл) { поле.value = название(тело); if (фокус) { поле.focus({ preventScroll: true }); поле.select(); } } else строка.focus({ preventScroll: true });
}
const сказать = (о, текст) => { о.querySelector('.hud-pgi-note').textContent = т(текст); };
async function сохранитьНазвание(тело) {
  const о = окно(тело), форма = о.querySelector('.hud-pgi-form');
  if (форма.classList.contains('is-busy')) return;
  const стало = названиеГруппы(форма.querySelector('input').value);
  if (стало === название(тело)) return правитьНазвание(тело, false);
  if (!стало) return сказать(о, 'Название не может быть пустым.');
  // Чат с именем владельца телефон подписывает участниками: такое название на экране не появилось бы.
  if (namesLikelySame(стало, тело.dataset.readOwner)) return сказать(о, 'Так зовут владельца телефона. Выберите другое название.');
  const занято = [...тело.parentElement.querySelectorAll(':scope > .hud-phone-subbody')].some(б => б !== тело && String(б.dataset.chatKey).trim().toLowerCase() === стало.toLowerCase());
  if (занято) return сказать(о, 'Чат с таким названием уже есть.');
  форма.classList.add('is-busy');
  try {
    await основа.переименовать(тело, стало);
    основа.showHudToast('success', 'Переименовано', 'Модель в следующем ходу увидит новое название группы.');
    if (окно(тело)) { о.querySelector('.hud-pgi-name > span').textContent = стало; правитьНазвание(тело, false); }
  } catch (err) { if (окно(тело)) сказать(о, err.message); else основа.showHudToast('error', 'Не переименовано', err.message); } finally { форма.classList.remove('is-busy'); }
}

/** Нажатия по окошку и по шапке группы. true — нажатие было здесь. */
export function кликГруппы(e) {
  const цель = e.target;
  if (!цель?.closest) return false;
  // «Назад» — и в окошке, и кнопкой телефона (она нажимает стрелку чата под окошком).
  const назад = цель.closest('.hud-phone-back');
  if (назад && закрытьГруппу(телоУзла(назад))) { e.preventDefault(); return true; }
  const шапка = цель.closest(ШАПКА);
  // «Ложное имя» в шапке раскрывается само.
  if (шапка && !цель.closest('summary, details')) { e.preventDefault(); return открытьГруппу(телоУзла(шапка)); }
  const о = цель.closest('.hud-pgi');
  if (!о || цель.closest('input, summary, details')) return !!о;
  const тело = телоУзла(о);
  e.preventDefault();
  const вкладка = цель.closest('[data-pgi-tab]');
  if (вкладка) { показатьВкладку(о, вкладка.dataset.pgiTab); return true; }
  const снимок = цель.closest('.hud-pgi-shot');
  if (снимок) { openPhoneMediaViewer(снимки.get(снимок)); return true; }
  const человек = цель.closest('[data-pgi-chat]');
  if (человек) {
    const ряд = тело.closest('.hud-phone-app-view').querySelector(`.hud-phone-chat-row[data-chat-target="${CSS.escape(человек.dataset.pgiChat)}"]`);
    закрытьГруппу(тело, { фокус: false });
    ряд?.click();
    return true;
  }
  const что = цель.closest('[data-pgi]')?.dataset.pgi;
  if (что === 'pic') сменитьКартинку(тело);
  else if (что === 'unpic') { if (!пример(тело)) записать(тело, ''); }
  else if (что === 'name') правитьНазвание(тело, true);
  else if (что === 'name-no') правитьНазвание(тело, false);
  else if (что === 'name-ok') void сохранитьНазвание(тело);
  else if (что === 'wall') { закрытьГруппу(тело, { фокус: false }); тело.querySelector(':scope > .hud-phone-header .hud-phone-options')?.click(); }
  return true;
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudPhoneGroup) {
  globalThis.__hudPhoneGroup = true;
  // На погружении: набор названия не должен дойти до горячих клавиш Таверны (стрелки листают свайпы).
  document.addEventListener('keydown', (e) => {
    const о = e.target?.closest?.('.hud-pgi'), поле = о && e.target.matches('.hud-pgi-form input');
    if (поле) e.stopPropagation();
    if (e.isComposing) return;
    if (о && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (поле) правитьНазвание(телоУзла(о), false); else закрытьГруппу(телоУзла(о)); return; }
    if (поле) { if (e.key === 'Enter') { e.preventDefault(); void сохранитьНазвание(телоУзла(о)); } return; }
    if ((e.key === 'Enter' || e.key === ' ') && (e.target?.matches?.('.hud-pgi [role="button"]') || e.target?.matches?.(ШАПКА))) { e.preventDefault(); e.target.click(); }
  }, true);
  // Из чата вышли — в следующий раз он откроется перепиской, а не окошком.
  document.addEventListener('hud-phone-chat-left', (e) => { закрытьГруппу(e.detail?.body, { фокус: false }); });
}
