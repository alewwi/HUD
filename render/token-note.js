// hud-manager/render/token-note.js
//
// Подпись под каждым полем «Токенов на ответ» — одна на все окна и настройки:
// что значит 0 и сколько это сейчас. Число — длина ответа из настроек Таверны;
// поменяли её там — подписи на экране обновляются.

import { escapeHtml, длинаОтветаТаверны } from '../utils.js?v=23.91.22-species.1';
import { т } from '../i18n.js?v=23.91.22-species.1';

export function словаТокенов(n = длинаОтветаТаверны()) {
  return т(n ? `0 — как в Таверне (сейчас ${n}) · без потолка` : '0 — как в Таверне · без потолка');
}
export const подписьТокенов = (класс = 'hud-set-max') => `<small class="${класс}" data-hud-tok>${escapeHtml(словаТокенов())}</small>`;

export function обновитьПодписиТокенов() {
  const слова = словаТокенов();
  for (const у of document.querySelectorAll('[data-hud-tok]')) if (у.textContent !== слова) у.textContent = слова;
}

let следим = false;
/** Длину ответа в Таверне меняют ползунком, пресетом и сменой API. Она шлёт об этом события jQuery. */
export function следитьЗаДлинойТаверны() {
  const $ = globalThis.jQuery;
  if (следим || typeof $ !== 'function') return;
  следим = true;
  $(document).on('input change', '#openai_max_tokens, #amount_gen, #main_api', () => setTimeout(обновитьПодписиТокенов, 0));
  // Панель настроек живёт весь сеанс: раскрыли раздел — число свежее.
  document.addEventListener('toggle', (e) => { if (e.target?.querySelector?.('[data-hud-tok]')) обновитьПодписиТокенов(); }, true);
}
