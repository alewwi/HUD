// hud-manager/settings-sections.js
//
// Разделы внутри подгруппы настроек («Телефон» → «Экраны», «Чужая рука»…).
//
// Раньше подгруппа раскрывалась вся сразу: десятки пунктов одним полотном.
// Теперь сверху главное, а остальное — свёрнутые строки: название, зачем сюда
// заходить и что сейчас стоит («вкл», «3 из 7»). Раздел — обычный <details>
// с классом .hud-set-group, поэтому поиск, переходы к настройке, ассистент и
// гайд видят его как любую другую группу.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { т } from './i18n.js?v=23.91.35-species.1';

/**
 * Разметка раздела. главная — id галки, по которой видно, включён ли раздел;
 * без неё на строке — сколько галок внутри включено. тонкий — только в «Все».
 */
export const разметкаРаздела = (имя, зачем, тело, главная = '', тонкий = false) =>
  `<details class="hud-set-group hud-set-sub hud-set-sec${тонкий ? ' hud-set-adv' : ''}"${главная ? ` data-sec-main="${главная}"` : ''}${тонкий ? ' data-sec-adv' : ''}>`
  + `<summary><span class="hud-set-sec-name">${имя}</span><span class="hud-set-sec-badge" hidden></span><span class="hud-set-why">${зачем}</span></summary>`
  + `<div class="hud-set-body">${тело}</div></details>`;

const ПОЛЯ = 'input:not([type="hidden"]):not([type="file"]), select, textarea, button:not(.hud-set-q):not(.hud-term)';

/** Что написать на строке раздела: { вид: 'on' | 'off' | 'part', текст } или null. */
export function состояниеРаздела(галки, главная) {
  if (главная?.tagName === 'SELECT') {
    const выбор = (главная.selectedOptions[0]?.textContent || '').split(' — ')[0].replace(/^[^\p{L}\p{N}]+/u, '').trim();
    return выбор ? { вид: 'part', текст: выбор } : null;
  }
  if (главная) return главная.checked ? { вид: 'on', текст: т('вкл') } : { вид: 'off', текст: т('выкл') };
  if (галки.length < 2) return null;
  const n = галки.filter(г => г.checked).length;
  return { вид: n ? 'part' : 'off', текст: `${n} ${т('из')} ${галки.length}` };
}

/** Метки, бледность и видимость всех разделов — по нынешним полям панели. */
export function обновитьРазделы(корень) {
  if (!корень) return;
  const просто = корень.classList.contains('hud-set-simple');
  for (const раздел of корень.querySelectorAll('.hud-set-sec')) {
    const тело = раздел.querySelector(':scope > .hud-set-body');
    if (!тело) continue;
    // Спрятанное другой настройкой: внутри раздела, а не он сам.
    const спрятано = (п) => { const х = п.closest('[hidden]'); return !!х && тело.contains(х); };
    const тонкое = (п) => { const х = п.closest('.hud-set-adv'); return !!х && тело.contains(х); };
    // Живая миниатюра (size-preview.js) — картинка: её кнопки и галки внутри карточки не настройки.
    const поля = [...тело.querySelectorAll(ПОЛЯ)].filter(п => !спрятано(п) && !п.closest('.hud-sz'));
    // Открывать нечего — строки нет. Всё внутри тонкое — раздел тоже тонкий.
    if (раздел.hidden !== !поля.length) раздел.hidden = !поля.length;
    if (!('secAdv' in раздел.dataset)) раздел.classList.toggle('hud-set-adv', поля.length > 0 && поля.every(тонкое));
    const видно = просто ? поля.filter(п => !тонкое(п)) : поля;
    // Вложенный раздел считает свои галки сам.
    const галки = видно.filter(п => п.type === 'checkbox' && п.closest('.hud-set-sec') === раздел);
    const главная = раздел.dataset.secMain ? тело.querySelector('#' + CSS.escape(раздел.dataset.secMain)) : null;
    const с = состояниеРаздела(галки, главная);
    const метка = раздел.querySelector(':scope > summary > .hud-set-sec-badge');
    if (метка) {
      if (метка.hidden !== !с) метка.hidden = !с;
      // Слово — в атрибуте (рисует CSS): в поиск, гайд и имя раздела оно не попадает.
      if (с) { метка.dataset.state = с.текст; метка.dataset.kind = с.вид; }
    }
    // Раздел ждёт другую, выключенную настройку — строка бледная, как и его пункты.
    раздел.classList.toggle('is-idle', главная ? !!главная.closest('.hud-set-dep-off') : поля.length > 0 && поля.every(п => п.closest('.hud-set-dep-off')));
  }
}

/** Подключить после подключитьЛёгкость: метки считаются по уже размеченной панели. */
export function подключитьРазделыПанели(корень) {
  if (!корень || корень.dataset.sections) return;
  корень.dataset.sections = '1';
  let таймер = 0;
  // Поле меняет своё состояние, потом обработчики прячут зависимое — считаем после них.
  const позже = () => { clearTimeout(таймер); таймер = setTimeout(() => обновитьРазделы(корень), 30); };
  for (const событие of ['change', 'click']) корень.addEventListener(событие, позже);
  // toggle не всплывает: ловим на спуске. Открыли группу — метки свежие.
  корень.addEventListener('toggle', позже, true);
  // Поле спрятали, показали или дорисовали не нажатием в панели (сменился чат,
  // эпоха, правка ассистента): без этого раздел остался бы спрятанным, и его
  // настройки не нашли бы ни поиск, ни ассистент.
  if (typeof MutationObserver === 'function') {
    new MutationObserver((записи) => {
      if (записи.some(з => з.type === 'attributes' ? !з.target.matches('.hud-set-sec, .hud-set-sec-badge') : з.target.closest?.('.hud-set-sec'))) позже();
    }).observe(корень, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
  }
  обновитьРазделы(корень);
}
