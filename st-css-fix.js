// hud-manager/st-css-fix.js
//
// Два правила самой Таверны (public/css/toggle-dependent.css) делают ЛЮБУЮ
// запись в element.style внутри чата дорогой: у них внутри :has() стоит
// атрибут [style*=…], и браузер на каждое изменение style перепроверяет весь
// документ. Замер на чате в 60 МБ: изменение style у одного узла в сообщении —
// 110–130 мс пересчёта стилей, без этих правил — 1 мс. HUD (плавная смена
// вкладок, потолки списков, анимации) и сама Таверна пишут в style постоянно.
//
//   1. body.documentstyle #chat .last_mes:has(> .del_checkbox[style*="display: block"]) .mes_text
//      Работает только в виде чата «Документ». В других видах правило не
//      может совпасть ни с чем — снимаем, пока на body нет .documentstyle,
//      и возвращаем на прежнее место, как только вид переключат.
//   2. #adaptive_p_block:has([…adaptive_target][style*="display: none"]):has([…adaptive_decay][style*="display: none"])
//      Прячет блок адаптивного сэмплера в настройках Text Completion, когда
//      оба его ползунка скрыты. Заменяем правилом по классу, а класс ставит
//      наблюдатель за этими двумя ползунками — вид тот же.
//
//   3. Правила с «:has(…) … div» на конце: quick-reply/style.css (почти две сотни
//      «.popup:has(#qr--modalEditor) … #qr--modalEditor …»), заметка временного
//      чата в style.css и карточка промпта в promptmanager.css. Браузер держит
//      всё, что стоит после любого :has(), одним общим списком: стоит в нём
//      оказаться голому «div» — и каждая смена класса у меню Таверны
//      пересчитывает всю страницу. Открытие чата в 150 ходов: 25 полных
//      пересчётов и ~3 с, без «div» в списке — 2 и ~0,6 с. Селекторы
//      переписываем на равнозначные: совпадают с теми же узлами, вес тот же.
//
// Настройка fixStSlowCss (по умолчанию включена); выключение возвращает всё как было.

import { settings } from './settings.js?v=23.91.36-species.1';

const ПРИЗНАК_1 = ':has(> .del_checkbox[style*=';
const ПРИЗНАК_2 = '#adaptive_p_block:has(';
const КЛАСС_2 = 'hud-st-adaptive-off';

const снятые = []; // { лист, индекс, текст, вид }
let наблюдательТела = null, наблюдательБлока = null, вдогонку = 0;

function листыТаверны() {
  const out = [];
  for (const лист of document.styleSheets) {
    let правила;
    try { правила = лист.cssRules; } catch (_) { continue; }
    if (правила && /toggle-dependent\.css/.test(лист.href || '')) out.push(лист);
  }
  return out;
}

function найти(признак) {
  for (const лист of листыТаверны()) {
    const правила = [...лист.cssRules];
    const i = правила.findIndex(п => п.cssText.includes(признак));
    if (i >= 0) return { лист, индекс: i, текст: правила[i].cssText };
  }
  return null;
}

function снять(признак, вид, замена = '') {
  if (снятые.some(с => с.вид === вид)) return;
  const н = найти(признак);
  if (!н) return;
  н.лист.deleteRule(н.индекс);
  if (замена) н.лист.insertRule(замена, н.индекс);
  снятые.push({ ...н, вид, замена: !!замена });
}

function вернуть(вид) {
  const i = снятые.findIndex(с => с.вид === вид);
  if (i < 0) return;
  const с = снятые[i];
  снятые.splice(i, 1);
  try {
    if (с.замена) {
      const правила = [...с.лист.cssRules];
      const k = правила.findIndex(п => п.cssText.includes(КЛАСС_2));
      if (k >= 0) с.лист.deleteRule(k);
    }
    с.лист.insertRule(с.текст, Math.min(с.индекс, с.лист.cssRules.length));
  } catch (e) { console.warn('[TavernOS HUD] правило Таверны не вернулось', e); }
}

// --- Правило 3: «div» после :has() ---------------------------------------
const ПОПАП_QR = '.popup:has(#qr--modalEditor) ';
// Пара :not(#…) весит столько же, сколько :has(#…), а совпадает всегда: сам
// #qr--modalEditor и так назван дальше в селекторе.
const ПОПАП_QR_ЛЁГКИЙ = '.popup:not(#hud-st-none) ';
const ЗАМЕТКА = '.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) > div';
const ПРОМПТ = '.completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt:disabled)';
const ПРОМПТ_ХВОСТ = ' > div:first-child::after';

/** Равнозначный селектор без «div» после :has() — или тот же, если менять нечего. */
export function лёгкийСелектор(селектор) {
  if (селектор === ЗАМЕТКА) return ЗАМЕТКА.replace(/> div$/, '> .assistant_note_title');
  if (!селектор.includes(ПОПАП_QR)) return селектор;
  // Запятые верхнего уровня; часть меняем, только если редактор назван в ней и дальше.
  const части = ['']; let г = 0;
  for (const з of селектор) { if (з === '(') г++; else if (з === ')') г--; if (з === ',' && !г) части.push(''); else части[части.length - 1] += з; }
  return части.map(ч => { const с = ч.trim(); return с.startsWith(ПОПАП_QR) && с.slice(ПОПАП_QR.length).includes('#qr--modalEditor') ? ПОПАП_QR_ЛЁГКИЙ + с.slice(ПОПАП_QR.length) : с; }).join(', ');
}

const переписанные = []; // { правило, было } и { правило, было, лист, добавлено }
function переписатьХвосты() {
  const уже = new Set(переписанные.map(п => п.правило));
  const обойти = (лист, правила) => {
    for (const п of [...правила]) {
      if (п.styleSheet) { try { обойти(п.styleSheet, п.styleSheet.cssRules); } catch (_) { /* чужой адрес */ } continue; }
      if (п.selectorText && !уже.has(п)) {
        const было = п.selectorText;
        if (было === ПРОМПТ + ПРОМПТ_ХВОСТ && п.style.display === 'block') {
          // Условие — на самой карточке, а подпись берёт его переменной.
          const добавлено = лист.cssRules[лист.insertRule(ПРОМПТ + ' { --hud-st-piece: block; }', лист.cssRules.length)];
          п.selectorText = '.completion_prompt_manager_popup_entry_form_control' + ПРОМПТ_ХВОСТ;
          п.style.display = 'var(--hud-st-piece, none)';
          переписанные.push({ правило: п, было, лист, добавлено });
        } else {
          const стало = лёгкийСелектор(было);
          if (стало !== было) { п.selectorText = стало; переписанные.push({ правило: п, было }); }
        }
      }
      if (п.cssRules && п.cssRules.length && п.type !== 7) обойти(лист, п.cssRules);
    }
  };
  for (const лист of document.styleSheets) {
    // HUD чинит себя сам, чужие расширения не трогаем.
    if (/third-party/.test(лист.href || '')) continue;
    try { обойти(лист, лист.cssRules); } catch (_) { /* лист ещё грузится */ }
  }
}
function вернутьХвосты() {
  for (const { правило, было, лист, добавлено } of переписанные.splice(0)) {
    try {
      правило.selectorText = было;
      if (!добавлено) continue;
      правило.style.display = 'block';
      const i = [...лист.cssRules].indexOf(добавлено);
      if (i >= 0) лист.deleteRule(i);
    } catch (e) { console.warn('[TavernOS HUD] правило Таверны не вернулось', e); }
  }
}

// Правило 1: только пока вид чата не «Документ».
function сверитьВидЧата() {
  if (document.body.classList.contains('documentstyle')) вернуть('документ');
  else снять(ПРИЗНАК_1, 'документ');
}

// Правило 2: класс вместо :has([style*=…]).
function сверитьСэмплер() {
  const блок = document.getElementById('adaptive_p_block');
  if (!блок) return;
  const скрыт = (имя) => { const у = блок.querySelector(`[data-tg-samplers="${имя}"]`); return !!у && у.style.display === 'none'; };
  блок.classList.toggle(КЛАСС_2, скрыт('adaptive_target') && скрыт('adaptive_decay'));
}

export function применитьПравкуCSSТаверны() {
  if (typeof document === 'undefined' || !document.body) return;
  try {
    if (settings.fixStSlowCss === false) {
      вернуть('документ'); вернуть('сэмплер'); вернутьХвосты();
      наблюдательТела?.disconnect(); наблюдательТела = null;
      наблюдательБлока?.disconnect(); наблюдательБлока = null;
      document.getElementById('adaptive_p_block')?.classList.remove(КЛАСС_2);
      return;
    }
    переписатьХвосты();
    // Стили быстрых ответов бывают готовы позже HUD — ещё один проход вдогонку.
    clearTimeout(вдогонку); вдогонку = setTimeout(() => { if (settings.fixStSlowCss !== false) переписатьХвосты(); }, 8000);
    сверитьВидЧата();
    if (!наблюдательТела) {
      наблюдательТела = new MutationObserver(сверитьВидЧата);
      наблюдательТела.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    const блок = document.getElementById('adaptive_p_block');
    if (блок) {
      сверитьСэмплер();
      снять(ПРИЗНАК_2, 'сэмплер', `#adaptive_p_block.${КЛАСС_2} { display: none; }`);
      if (!наблюдательБлока) {
        наблюдательБлока = new MutationObserver(сверитьСэмплер);
        наблюдательБлока.observe(блок, { attributes: true, attributeFilter: ['style'], subtree: true });
      }
    }
  } catch (e) { console.warn('[TavernOS HUD] правка правил Таверны', e); }
}
