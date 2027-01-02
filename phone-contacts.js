// hud-manager/phone-contacts.js
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Карандашик в «Контактах» телефона игрока: имя правится прямо в строке. Имя на экране
// меняется сразу, пишется в метаданные чата (contact-names.js) — ответы модели не трогаем.
// Разметку строки кладёт render/phone-apps.js, вид — css/phone-apps.css.

import { escapeHtml } from './utils.js?v=23.91.44-species.1';
import { записатьИмя, имяЗанято, прежнееИмя, чистоеИмя } from './contact-names.js?v=23.91.44-species.1';
import { т } from './i18n.js?v=23.91.44-species.1';

// { showHudToast, сохранитьМету(), перерисовать() } — даёт index.js.
let основа = null;
export function подключитьКонтакты(связь) { основа = связь; }

const норма = (s) => String(s ?? '').trim().toLowerCase().replace(/ё/g, 'е');
const ЗНАК = {
  да: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.3 4.3 8.7-9.3"/></svg>',
  нет: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>',
};

function закрыть(ряд, фокус = true) {
  ряд.querySelector(':scope > .hud-pc-form')?.remove();
  ряд.classList.remove('is-naming');
  if (фокус) ряд.querySelector('.hud-pc-pen')?.focus({ preventScroll: true });
}
function открыть(ряд) {
  for (const р of ряд.closest('.hud-pc-list').querySelectorAll('.is-naming')) закрыть(р, false);
  const имя = ряд.dataset.name, было = прежнееИмя(имя);
  const ф = document.createElement('form');
  ф.className = 'hud-pc-form';
  ф.innerHTML = `<input type="text" autocomplete="off" enterkeyhint="done" aria-label="${escapeHtml(т('Как записать контакт'))}" value="${escapeHtml(имя)}" placeholder="${escapeHtml(было || имя)}" data-i18n-skip>`
    + `<button type="submit" class="is-ok" title="${escapeHtml(т('Сохранить имя'))}" aria-label="${escapeHtml(т('Сохранить имя'))}">${ЗНАК.да}</button>`
    + `<button type="button" data-pc="no" title="${escapeHtml(т('Отмена'))}" aria-label="${escapeHtml(т('Отмена'))}">${ЗНАК.нет}</button>`
    + (было ? `<button type="button" class="hud-pc-was" data-pc="was"><span>${escapeHtml(т('Вернуть'))}</span> <b data-i18n-skip>${escapeHtml(было)}</b></button>` : '');
  ряд.classList.add('is-naming');
  ряд.append(ф);
  const поле = ф.querySelector('input');
  поле.focus({ preventScroll: true }); поле.select();
}
function сохранить(ряд, стало) {
  const имя = ряд.dataset.name, новое = чистоеИмя(стало);
  if (новое === имя) return закрыть(ряд);
  // Пустое поле — вернуть прежнее имя.
  const другие = [...ряд.closest('.hud-pc-list').querySelectorAll('.hud-pc-row')].filter(р => р !== ряд);
  const чаты = [...(ряд.closest('.hud-phone-emulator')?.querySelectorAll('[data-chat-key]') || [])].map(ч => ч.dataset.chatKey);
  if (новое && (другие.some(р => норма(р.dataset.name) === норма(новое)) || имяЗанято(новое, имя, чаты))) {
    основа.showHudToast('warning', 'Такой контакт уже есть', 'Выберите другое имя, чтобы не перепутать людей.');
    ряд.querySelector('.hud-pc-form input').focus();
    return;
  }
  const итог = записатьИмя(имя, новое);
  if (итог === null) { основа.showHudToast('warning', 'Не переименовано', 'Откройте чат Таверны и попробуйте снова.'); return; }
  // Сначала имя на экране, потом запись и порядок по алфавиту: ждать нечего.
  ряд.dataset.name = итог;
  const надпись = ряд.querySelector('.hud-pc-txt > b');
  if (надпись) надпись.textContent = итог;
  закрыть(ряд);
  основа.сохранитьМету();
  основа.перерисовать();
}

const рядУзла = (у) => у?.closest?.('.hud-pc-row[data-name]') || null;
/** Клик в «Контактах» → true, если это карандашик или его форма. */
export function кликКонтакта(e) {
  const ряд = рядУзла(e.target);
  if (!ряд) return false;
  if (e.target.closest('.hud-pc-pen')) {
    e.preventDefault();
    if (ряд.closest('.hud-custom-preview-body')) основа?.showHudToast('info', 'Это пример', 'В просмотре менять нечего: откройте карточку в чате.');
    else открыть(ряд);
    return true;
  }
  const форма = e.target.closest('.hud-pc-form');
  if (!форма) return false;
  const что = e.target.closest('[data-pc]')?.dataset.pc;
  if (что === 'no') закрыть(ряд);
  else if (что === 'was') сохранить(ряд, '');
  else if (e.target.closest('.is-ok')) сохранить(ряд, форма.querySelector('input').value);
  else return true;
  e.preventDefault();
  return true;
}
if (typeof document !== 'undefined') {
  document.addEventListener?.('submit', (e) => {
    const ф = e.target?.closest?.('.hud-pc-form');
    if (!ф) return;
    e.preventDefault(); e.stopPropagation();
    сохранить(рядУзла(ф), ф.querySelector('input').value);
  }, true);
  // Enter и Esc — наши: Таверна слушает их на всей странице.
  document.addEventListener?.('keydown', (e) => {
    const ф = e.target?.closest?.('.hud-pc-form');
    if (!ф || e.isComposing) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); закрыть(рядУзла(ф)); }
    else if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.stopPropagation(); сохранить(рядУзла(ф), e.target.value); }
  }, true);
}
