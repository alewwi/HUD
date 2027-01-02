// hud-manager/render/long-list.js
//
// Длинные списки памяти (таймлайн, «Важное») за двадцать-двести ходов
// вырастают до сотен пунктов. Списки идут от свежих к старым (склейка ходов,
// carryover.js → новыеСверху): на экране — первые, свежие; ранние лежат
// порциями в <template> под ними: браузер разбирает их, но не строит, не
// раскладывает и не рисует. Кнопка «Показать ранние» под списком достаёт по
// одной порции — ближайшей к видимым, так что порядок пунктов не меняется.
// Обработчик — events.js.

export const ВИДНО_СРАЗУ = 25;
export const ПОРЦИЯ = 30;

// пункты — готовые куски разметки от свежих к старым.
export function длинныйСписок(пункты, классСписка, подпись = 'ранние') {
  const все = (Array.isArray(пункты) ? пункты : []).filter(Boolean);
  if (все.length <= ВИДНО_СРАЗУ + 10) return `<div class="${классСписка}">${все.join('')}</div>`;
  const видно = все.slice(0, ВИДНО_СРАЗУ);
  const скрыто = все.slice(ВИДНО_СРАЗУ);
  // Порции режем от видимых к старым: первой раскроется ближайшая.
  const порции = [];
  for (let начало = 0; начало < скрыто.length; начало += ПОРЦИЯ) порции.push(скрыто.slice(начало, начало + ПОРЦИЯ).join(''));
  return `<div class="hud-longlist"><div class="${классСписка}">${видно.join('')}${порции.map(п => `<template class="hud-more-tpl">${п}</template>`).join('')}</div>`
    + `<button type="button" class="hud-more-btn" data-more-left="${скрыто.length}">Показать ${подпись} <b>${скрыто.length}</b></button></div>`;
}

/**
 * То же для списков телефона: контейнер свой (grid, ol, радио-вкладки ищут его
 * соседом), поэтому класс и кнопка — внутрь него. → { класс, тело }.
 */
export function порциями(пункты, тег = 'div') {
  const все = (Array.isArray(пункты) ? пункты : []).filter(Boolean);
  if (все.length <= ВИДНО_СРАЗУ + 15) return { класс: '', тело: все.join('') };
  const порции = [];
  for (let i = ВИДНО_СРАЗУ; i < все.length; i += ПОРЦИЯ) порции.push(`<template class="hud-more-tpl">${все.slice(i, i + ПОРЦИЯ).join('')}</template>`);
  return { класс: ' hud-longlist', тело: все.slice(0, ВИДНО_СРАЗУ).join('') + порции.join('')
    + `<${тег} class="hud-more-li"><button type="button" class="hud-more-btn" data-more-left="${все.length - ВИДНО_СРАЗУ}">Показать ранние <b>${все.length - ВИДНО_СРАЗУ}</b></button></${тег}>` };
}

// Раскрыть одну порцию — ближайшую к видимым. Возвращает раскрытые узлы — им
// нужны те же пометки, что и остальным (реакции, вопросики).
export function раскрытьПорцию(кнопка) {
  const список = кнопка && кнопка.closest('.hud-longlist');
  if (!список) return [];
  const шаблон = список.querySelector('template.hud-more-tpl');
  if (!шаблон) { кнопка.remove(); return []; }
  const узлы = [...шаблон.content.childNodes];
  шаблон.replaceWith(шаблон.content);
  const осталось = [...список.querySelectorAll('template.hud-more-tpl')].reduce((n, т) => n + т.content.children.length, 0);
  if (!осталось) (кнопка.closest('.hud-more-li') || кнопка).remove();
  else {
    кнопка.dataset.moreLeft = String(осталось);
    const число = кнопка.querySelector('b');
    if (число) число.textContent = String(осталось);
  }
  return узлы.filter(у => у.nodeType === 1);
}

// --- Длинная переписка -----------------------------------------------------------
// Читается сверху вниз, и открывают её на последних сообщениях: ранние лежат
// порциями НАД видимыми. Достаёт кнопка или прокрутка к самому верху; место,
// где читали, не сдвигается.
export const ЛЕНТЫ_СРАЗУ = 60;
/** html ленты и начала сообщений в нём (собратьЛенту → границы) → лента с порциями. */
export function длиннаяЛента(html, границы) {
  const n = Array.isArray(границы) ? границы.length : 0;
  if (n <= ЛЕНТЫ_СРАЗУ + 20) return html;
  const резы = [];
  for (let i = n - ЛЕНТЫ_СРАЗУ; i > 0; i -= ЛЕНТЫ_СРАЗУ) резы.unshift(i);
  const порции = резы.map((i, k) => { const от = k ? резы[k - 1] : 0; return `<template class="hud-feed-tpl" data-n="${i - от}">${html.slice(границы[от], границы[i])}</template>`; });
  const скрыто = n - ЛЕНТЫ_СРАЗУ;
  return `<div class="hud-feed-older"><button type="button" class="hud-more-btn hud-feed-more">Показать ранние <b>${скрыто}</b></button>${порции.join('')}</div>` + html.slice(0, границы[0]) + html.slice(границы[n - ЛЕНТЫ_СРАЗУ]);
}
/** Достать ближайшую порцию ранних сообщений. Возвращает раскрытые узлы. */
export function раннееВЛенте(короб) {
  const порция = короб && [...короб.querySelectorAll(':scope > template.hud-feed-tpl')].pop();
  if (!порция) { короб?.remove(); return []; }
  const лента = короб.parentElement, снизу = лента.scrollHeight - лента.scrollTop;
  const узлы = [...порция.content.children], n = Number(порция.dataset.n) || узлы.length;
  // Кнопка уходит — фокус с клавиатуры остаётся в ленте.
  const вФокусе = короб.contains(document.activeElement);
  короб.after(порция.content);
  порция.remove();
  const число = короб.querySelector('b'), осталось = (Number(число?.textContent) || 0) - n;
  if (!короб.querySelector('template.hud-feed-tpl')) { короб.remove(); if (вФокусе && узлы[0]) { узлы[0].tabIndex = -1; узлы[0].focus({ preventScroll: true }); } }
  else if (число) число.textContent = String(осталось);
  лента.scrollTop = лента.scrollHeight - снизу;
  return узлы;
}
