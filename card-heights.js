// hud-manager/card-heights.js
//
// Высота вкладок, «Памяти» и телефона — прямо на тех блоках, которым она нужна.
//
// Раньше число лежало переменной на <html>. Переменная наследуется, и каждая её правка
// заставляла браузер пересчитать стили всей страницы: чат, карточки, панели Таверны —
// 200–270 мс на ПК, на телефоне в разы больше. Здесь то же число стоит в своём правиле
// на самих блоках, а сами переменные не наследуются (@property в css/base.css): браузер
// трогает только эти блоки.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

// Кто читает высоту вкладок. Тот же список — в css/base.css (--hud-tab-full) и css/wide.css;
// сверяет их tests/card-heights.mjs.
export const БЛОКИ_ВКЛАДОК = '.hud-tab-content, .hud-body, .hud-user-body, .hud-world-container, .hud-dream-container, .hud-diary-container, .hud-intercepts-alt, .hud-kids, .hud-cask, .hud-overheard, .hud-memory-scroll, .hud-phone-mockup, .hud-phone-subbody';
export const КОМУ = {
  '--hud-tab-max-height': БЛОКИ_ВКЛАДОК,
  '--hud-memory-max-height': '.hud-memory-scroll',
  '--hud-phone-h': '.hud-phone-emulator',
  '--hud-phone-h-narrow': '.hud-phone-emulator',
};

let правила = null;
const числа = {};
function завести() {
  const лист = document.createElement('style');
  лист.id = 'hud-card-heights';
  лист.textContent = Object.values(КОМУ).map(кому => `:is(${кому}) {}`).join(' ');
  document.head.append(лист);
  правила = {};
  Object.keys(КОМУ).forEach((имя, i) => {
    правила[имя] = { лист, стиль: лист.sheet.cssRules[i].style };
    if (числа[имя]) правила[имя].стиль.setProperty(имя, числа[имя]);
  });
}

/** Поставить высоту («540px») или снять ('' — работает стандартная из CSS). true — число поменялось. */
export function задатьВысоту(имя, значение = '') {
  if (typeof document === 'undefined' || !document.head || !КОМУ[имя]) return false;
  // Лист могли убрать вместе с чужими стилями: заводим заново со всеми числами.
  if (!правила || !правила[имя].лист.isConnected) завести();
  const с = правила[имя].стиль;
  if (с.getPropertyValue(имя).trim() === значение) return false;
  числа[имя] = значение;
  if (значение) с.setProperty(имя, значение); else с.removeProperty(имя);
  return true;
}
/** Что стоит сейчас: «540px» или ''. */
export const высотаСейчас = (имя) => (правила && правила[имя] ? правила[имя].стиль.getPropertyValue(имя).trim() : '');
