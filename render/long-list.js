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
  if (!осталось) кнопка.remove();
  else {
    кнопка.dataset.moreLeft = String(осталось);
    const число = кнопка.querySelector('b');
    if (число) число.textContent = String(осталось);
  }
  return узлы.filter(у => у.nodeType === 1);
}
