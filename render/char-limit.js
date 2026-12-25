// hud-manager/render/char-limit.js
//
// «Сколько знаков» — число игрока, а не HUD. Строка под полем: сколько уже
// написано, предел (его меняют тут же) и что будет с лишним. Сам текст хранится
// целиком: предел действует только там, где он назван, — в запросе к модели или
// в записи календаря. 0 — без предела.
//
// История, карточки, персона и лорбуки пределов не имеют вовсе.

import { settings } from '../settings.js?v=23.91.18-species.1';
import { escapeHtml } from '../utils.js?v=23.91.18-species.1';
import { т } from '../i18n.js?v=23.91.18-species.1';

/** Умолчания: столько HUD брал и раньше, только молча. */
export const ЗНАКОВ = { holidayWishChars: 300, holidayAboutChars: 220, shopWishChars: 300, placeWishChars: 300, musicWishChars: 300 };

/** Предел из настройки: ни разу не задан — умолчание, 0 — без предела. */
export function пределЗнаков(ключ, v = settings[ключ]) {
  if (v === undefined || v === null || v === '') return ЗНАКОВ[ключ] || 0;
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
}
// Знаки считаем как видит человек: эмодзи — один знак, и пополам не режется.
const знаки = (s) => [...String(s ?? '').trim()];
export const сколькоЗнаков = (s) => знаки(s).length;
/** Текст в пределах, заданных игроком. поСловам — не рвать слово и показать «…». */
export function вПределах(текст, ключ, { поСловам = false } = {}) {
  const все = знаки(текст), n = пределЗнаков(ключ);
  if (!n || все.length <= n) return все.join('');
  const кусок = все.slice(0, n).join('');
  if (!поСловам) return кусок;
  const доСлова = кусок.replace(/\s+\S*$/u, '');
  return (доСлова.length > кусок.length * 0.6 ? доСлова : кусок).replace(/[\s,;:—–-]+$/u, '') + '…';
}

// Что станет с лишним — своими словами для каждого места.
const ЛИШНЕЕ = { holidayAboutChars: 'в календарь попадут первые' };
function пояснение(ключ, написано) {
  const n = пределЗнаков(ключ);
  if (!n) return т('без предела');
  return написано > n ? `${т(ЛИШНЕЕ[ключ] || 'модели уйдут первые')} ${n}` : т('0 — без предела');
}

/** Строка под полем. счёт: false — без счётчика (предел для ответа модели). */
export function строкаЗнаков(ключ, текст = '', { подпись = 'Предел пожелания, знаков', счёт = true } = {}) {
  const есть = сколькоЗнаков(текст), n = пределЗнаков(ключ);
  return `<div class="hud-lim${счёт && n && есть > n ? ' is-over' : ''}" data-lim="${escapeHtml(ключ)}">`
    + (счёт ? `<span class="hud-lim-now">${есть}</span><i aria-hidden="true">/</i>` : `<span class="hud-lim-name">${escapeHtml(т(подпись))}</span>`)
    + `<input type="number" class="hud-lim-max" min="0" step="50" inputmode="numeric" value="${n}" aria-label="${escapeHtml(т(подпись))}">`
    + `<span class="hud-lim-unit">${escapeHtml(т('знаков'))}</span><small class="hud-lim-note" aria-live="polite">${escapeHtml(пояснение(ключ, счёт ? есть : 0))}</small></div>`;
}

/** Обновить одну строку: текст — что сейчас в поле (без него — только предел). */
export function показатьЗнаки(узел, текст) {
  if (!узел) return;
  const ключ = узел.dataset.lim, n = пределЗнаков(ключ), сейчас = узел.querySelector('.hud-lim-now');
  if (сейчас && текст !== undefined) сейчас.textContent = String(сколькоЗнаков(текст));
  const есть = сейчас ? Number(сейчас.textContent) || 0 : 0;
  const поле = узел.querySelector('.hud-lim-max');
  if (поле && поле !== document.activeElement) поле.value = String(n);
  узел.classList.toggle('is-over', !!n && есть > n);
  const слова = пояснение(ключ, есть), заметка = узел.querySelector('.hud-lim-note');
  if (заметка && заметка.textContent !== слова) заметка.textContent = слова;
}
/** Принять число из поля предела. true — настройка поменялась. */
export function принятьПредел(поле) {
  const ключ = поле?.closest?.('.hud-lim')?.dataset.lim;
  if (!ключ || !(ключ in ЗНАКОВ)) return false;
  // Стёрли число — вернулось умолчание, а не «без предела»: ноль пишут нарочно.
  const n = пределЗнаков(ключ, поле.value), было = settings[ключ];
  settings[ключ] = n;
  поле.value = String(n);
  return было !== n;
}
/** Окно: пары [строка предела, поле текста]. сменился(ключ) — перерисовать, что зависит от числа. */
export function подключитьЗнаки(окно, пары, { сохранить = () => {}, сменился = () => {} } = {}) {
  const обновить = () => пары.forEach(([узел, поле]) => показатьЗнаки(узел, поле ? поле.value : undefined));
  for (const [узел, поле] of пары) {
    поле?.addEventListener('input', обновить);
    узел?.querySelector('.hud-lim-max')?.addEventListener('change', (e) => {
      if (принятьПредел(e.target)) { сохранить(); сменился(узел.dataset.lim); }
      обновить();
    });
  }
  обновить();
  return обновить;
}
