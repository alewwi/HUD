// hud-manager/render/assistant-parts.js
//
// Мелочи окна ассистента: значки, узлы, права. Общие у самого окна
// (render/assistant.js) и его панелей (render/assistant-menu.js).

import { settings, меньшеДвижения } from '../settings.js?v=23.91.43-species.1';
import { т } from '../i18n.js?v=23.91.43-species.1';

export const ПРАВА = [['ask', 'спрашивать'], ['allow', 'разрешать'], ['deny', 'нельзя']];
export const легкоЧитать = () => settings.assistantEasyRead === 'on' || (settings.assistantEasyRead !== 'off' && settings.settingsEasyRead === true);
/** Сколько минут ждать ответа модели: своё число или как у HUD. Без предела у HUD — здесь всё равно предел. */
export const ЖДАТЬ_НЕ_БОЛЬШЕ = 30;
export function сколькоЖдать() {
  const своё = Number(settings.assistantWait), какHUD = Number(settings.hudRegenTimeout ?? 6);
  return Math.min(ЖДАТЬ_НЕ_БОЛЬШЕ, своё > 0 ? своё : какHUD > 0 ? какHUD : ЖДАТЬ_НЕ_БОЛЬШЕ);
}
export const размерТекста = () => (['l', 'xl'].includes(settings.assistantTextSize) ? settings.assistantTextSize : 'm');
export const цветаТемы = () => settings.assistantColors === 'theme';
export const право = (ключ) => (['ask', 'allow', 'deny'].includes(settings[ключ]) ? settings[ключ] : 'ask');

const SVG = (тело, размер = 20) => `<svg viewBox="0 0 24 24" width="${размер}" height="${размер}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${тело}</svg>`;
export const ЗНАЧКИ = {
  // Карандаш правщика: перо и черта, которую он ведёт.
  правка: SVG('<path class="hud-as-line" d="M3 21h11"/><g class="hud-as-pencil"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></g>'),
  // Запечатанный лист с замком.
  доступ: SVG('<path d="M4 9.5 12 4l8 5.5V20H4z"/><path class="hud-as-shackle" d="M9.6 14v-1.6a2.4 2.4 0 0 1 4.8 0V14"/><rect x="8.4" y="14" width="7.2" height="4.4" rx="1.2" fill="currentColor" stroke="none"/>'),
  // Следы по снегу.
  след: SVG('<g class="hud-as-step a"><ellipse cx="7.5" cy="7.4" rx="2.3" ry="3.4"/><path d="M6.1 13.4h2.8"/></g><g class="hud-as-step b"><ellipse cx="16.5" cy="13.4" rx="2.3" ry="3.4"/><path d="M15.1 19.4h2.8"/></g>'),
  // Телетайп: лента выходит из щели.
  строка: SVG('<path d="M3 9.5V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5"/><path d="M2.5 9.5h19"/><g class="hud-as-feed"><path d="M6 9.5V20h12V9.5"/><path d="M9 13h6M9 16.5h4"/></g>'),
  // Рычажки пульта.
  настройка: SVG('<path d="M7 4v16M17 4v16"/><circle class="hud-as-knob a" cx="7" cy="15" r="2.6" fill="currentColor"/><circle class="hud-as-knob b" cx="17" cy="9" r="2.6" fill="currentColor"/>'),
  шестерня: SVG('<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.8" cy="7" r="2.5"/><circle cx="8.2" cy="17" r="2.5"/>'),
  закрыть: SVG('<path d="M6 6l12 12M18 6 6 18"/>'),
  изменения: SVG('<path d="M4.5 9.5A8 8 0 1 1 4 13"/><path d="M4 4.5v5h5"/><path d="M12 8.5V13l3 1.8"/>'),
  отправить: SVG('<path d="M12 19V5.5M6 11.5l6-6 6 6"/>', 22),
  стоп: SVG('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/>', 22),
  // Кнопки под сообщением: подвижная часть — .hud-as-mv.
  копия: SVG('<path d="M15.5 8.5V5.6A1.6 1.6 0 0 0 13.9 4H5.6A1.6 1.6 0 0 0 4 5.6v8.3a1.6 1.6 0 0 0 1.6 1.6h2.9"/><rect class="hud-as-mv" x="8.5" y="8.5" width="11.5" height="11.5" rx="1.6"/>', 17),
  перо: SVG('<g class="hud-as-mv"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></g>', 17),
  заново: SVG('<g class="hud-as-mv"><path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4"/><path d="M19.8 3.4v4.2h-4.2"/></g>', 17),
  ветка: SVG('<path d="M7 8.2v7.6"/><path class="hud-as-mv" d="M7 13.5c0-2.6 10-1.4 10-5.3" pathLength="1"/><circle cx="7" cy="5.8" r="2.3"/><circle cx="7" cy="18.2" r="2.3"/><circle cx="17" cy="5.8" r="2.3"/>', 17),
  корзина: SVG('<path class="hud-as-mv" d="M4.5 7h15M9.5 7V4.6h5V7"/><path d="M6.5 7l.8 12.2h9.4L17.5 7M10.3 10.8v5M13.7 10.8v5"/>', 17),
  влево: SVG('<path class="hud-as-mv" d="M14.5 6l-6 6 6 6"/>', 18),
  вправо: SVG('<path class="hud-as-mv" d="M9.5 6l6 6-6 6"/>', 18),
  // Продолжить: строки и стрелка дальше.
  дальше: SVG('<path d="M4 6.5h16M4 12h10M4 17.5h4"/><path class="hud-as-mv" d="M11.5 17.5h8M16.5 14.5l3 3-3 3"/>', 17),
  // Раскрытая книга: правый лист переворачивается.
  лорбук: SVG('<path d="M12 6.4C10 4.9 7 4.5 4 4.9v13.6c3-.4 6 0 8 1.5"/><path class="hud-as-mv is-page" d="M12 6.4c2-1.5 5-1.9 8-1.5v13.6c-3-.4-6 0-8 1.5z"/>'),
  // Узелок на память: бант.
  память: SVG('<g class="hud-as-mv is-bow"><path d="M12 10.5C10 6 3.5 5 3.5 9.2S9.6 13.6 12 10.5zM12 10.5c2-4.5 8.5-5.5 8.5-1.3s-6.1 4.4-8.5 1.3z"/><path d="M11 12.2 7.8 20M13 12.2l3.2 7.8"/></g>'),
  // Камера: лепестки диафрагмы поворачиваются.
  фото: SVG('<path d="M4 8h3.600L9 5.500h6L16.400 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="4"/><path class="hud-as-mv is-iris" d="M12 9.500l1.700 3.200M16 13.500l-3.600.100M12 17.500l-1.700-3.200M8 13.500l3.600-.1"/>'),
  // Реплика в чате: вторую строку пишут заново.
  сообщение: SVG('<path d="M5.500 4h13A2.500 2.500 0 0 1 21 6.500v8a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 3.600V17h-1A2.500 2.500 0 0 1 3 14.500v-8A2.500 2.500 0 0 1 5.500 4z"/><path d="M7.500 8.500h6"/><path class="hud-as-mv is-said" d="M7.500 12.500h9" pathLength="1"/>'),
  скрепка: SVG('<path class="hud-as-mv is-clip" d="M20 11.2l-8.3 8.3a5 5 0 0 1-7.1-7.1L13.2 3.9a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.5a1.7 1.7 0 0 1-2.4-2.4l7.7-7.6"/>', 22),
  файл: SVG('<path d="M6 3.5h7.5L18.5 8.5v12H6z"/><path d="M13.2 3.8v5h5"/><path class="hud-as-mv" d="M9 13h6M9 16.5h4"/>'),
  // Блок с оформлением и кисть, которой делают такой же.
  образец: SVG('<path d="M12 19.500H5a1.500 1.500 0 0 1-1.500-1.500V6A1.500 1.500 0 0 1 5 4.500h14A1.500 1.500 0 0 1 20.500 6v3M3.500 9h17M7 13h5"/><path class="hud-as-mv is-brush" d="M20.600 12.400l-4.900 5.300c1 .2 1.500.8 1.600 1.700l4.900-5.300c.9-1.200-.500-2.700-1.600-1.700zM15.700 17.700c-1.700 0-1.500 1.900-2.900 2.700 1.700.8 4.300.6 4.500-1"/>'),
  поиск: SVG('<circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2l5.3 5.3"/>', 18),
  плюс: SVG('<path d="M12 5v14M5 12h14"/>', 18),
  минус: SVG('<path d="M5 12h14"/>', 18),
  // Углы рисунка расходятся к краям экрана.
  развернуть: SVG('<path class="hud-as-mv is-out a" d="M14 4.5h5.5V10M19.500 4.500 13.500 10.500"/><path class="hud-as-mv is-out b" d="M10 19.5H4.5V14M4.500 19.500 10.500 13.500"/>', 17),
  вверх: SVG('<path class="hud-as-mv" d="M6 14.5l6-6 6 6"/>', 18),
  вниз: SVG('<path class="hud-as-mv" d="M6 9.5l6 6 6-6"/>', 18),
  // Закладки настроек.
  видит: SVG('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle class="hud-as-mv is-eye" cx="12" cy="12" r="2.8" fill="currentColor"/>'),
  модель: SVG('<rect x="6" y="6" width="12" height="12" rx="2.6"/><path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3"/><path class="hud-as-mv is-core" d="M12 8.8c.35 2.2 1 2.85 3.2 3.2-2.2.35-2.85 1-3.2 3.2-.35-2.2-1-2.85-3.2-3.2 2.2-.35 2.85-1 3.2-3.2z" fill="currentColor" stroke="none"/>'),
  права: SVG('<g class="hud-as-mv is-key"><circle cx="7.8" cy="15.8" r="3.9"/><path d="M10.7 13 19.5 4.2M16.3 7.4l2.9 2.9M13.4 10.3l1.9 1.9"/></g>'),
  кнопки: SVG('<rect x="3.5" y="4.5" width="13" height="6.2" rx="3.1"/><rect class="hud-as-mv is-chip" x="7.5" y="13.3" width="13" height="6.2" rx="3.1" fill="currentColor"/>'),
  окно: SVG('<rect x="3.5" y="4.5" width="17" height="15" rx="2.6"/><path d="M3.5 9.2h17"/><path class="hud-as-mv is-corner" d="M17.5 13.2v3.3h-3.3"/>'),
  галочка: SVG('<path d="M5 12.8l4.6 4.6L19.5 7"/>', 17),
  карандаш: SVG('<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/>', 18),
  // Плавающая кнопка: искра ассистента внутри реплики (саму реплику рисует CSS).
  ассистент: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path class="hud-as-spark" d="M10.5 4.5c.8 4.6 2.6 6.4 7.2 7.2-4.6.8-6.4 2.6-7.2 7.2-.8-4.6-2.6-6.4-7.2-7.2 4.6-.8 6.4-2.6 7.2-7.2z"/><path class="hud-as-spark b" d="M18.4 3.2c.35 1.9 1.1 2.65 3 3-1.9.35-2.65 1.1-3 3-.35-1.9-1.1-2.65-3-3 1.9-.35 2.65-1.1 3-3z"/></svg>',
};

export const эл = (тег, класс = '', текст = null) => { const у = document.createElement(тег); if (класс) у.className = класс; if (текст !== null) у.textContent = текст; return у; };
// Текст модели, HUD и игрока: переводчик интерфейса его не трогает.
export const чужой = (тег, класс, текст) => { const у = эл(тег, класс, текст); у.setAttribute('data-i18n-skip', ''); у.dir = 'auto'; return у; };
export const кнопка = (класс, текст, действие) => { const к = эл('button', класс, т(текст)); к.type = 'button'; к.addEventListener('click', (e) => { e.stopPropagation(); действие(к); }); return к; };
/** Кнопка-значок: рисунок и название для тех, кто его не видит. */
export const значком = (класс, рисунок, название, действие) => {
  const к = кнопка(класс, '', действие);
  к.innerHTML = ЗНАЧКИ[рисунок];
  к.title = т(название); к.setAttribute('aria-label', т(название));
  return к;
};
// Опасная кнопка: первое нажатие переспрашивает, второе делает.
export function наверняка(класс, текст, переспросить, действие) {
  return кнопка(класс, текст, (к) => {
    if (!к.dataset.sure) { к.dataset.sure = '1'; к.textContent = т(переспросить); setTimeout(() => { delete к.dataset.sure; к.textContent = т(текст); }, 4000); return; }
    действие();
  });
}

// Лента в одну строку: пальцем, колесом, мышью и стрелками по краям. → обновить края.
export function листание(ряд, лента) {
  const края = () => {
    const запас = лента.scrollWidth - лента.clientWidth;
    ряд.classList.toggle('has-prev', запас > 2 && лента.scrollLeft > 2);
    ряд.classList.toggle('has-next', запас > 2 && лента.scrollLeft < запас - 2);
  };
  const плавно = () => (меньшеДвижения() ? 'auto' : 'smooth');
  for (const [класс, куда] of [['is-prev', -1], ['is-next', 1]]) ряд.querySelector('.' + класс).addEventListener('click', (e) => { e.stopPropagation(); лента.scrollBy({ left: куда * Math.max(120, лента.clientWidth * 0.75), behavior: плавно() }); });
  лента.addEventListener('scroll', края, { passive: true });
  лента.addEventListener('wheel', (e) => {
    const шаг = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY * (e.deltaMode === 1 ? 24 : 1) : 0;
    const было = лента.scrollLeft;
    if (шаг) лента.scrollLeft += шаг;
    if (лента.scrollLeft !== было) e.preventDefault();
  }, { passive: false });
  // Мышью — потянуть; отпустили после рывка — это не нажатие на подсказку.
  let тянем = null, сдвинули = false;
  лента.addEventListener('pointerdown', (e) => { сдвинули = false; if (e.pointerType === 'mouse' && e.button === 0 && лента.scrollWidth > лента.clientWidth) тянем = { x: e.clientX, от: лента.scrollLeft }; });
  лента.addEventListener('pointermove', (e) => {
    if (!тянем) return;
    if (!(e.buttons & 1)) { тянем = null; return; } // Кнопку отпустили за окном.
    const dx = e.clientX - тянем.x;
    if (!сдвинули && Math.abs(dx) < 5) return;
    if (!сдвинули) { сдвинули = true; try { лента.setPointerCapture(e.pointerId); } catch (_) { /* без захвата */ } }
    лента.scrollLeft = тянем.от - dx;
  });
  for (const конец of ['pointerup', 'pointercancel', 'lostpointercapture']) лента.addEventListener(конец, () => { тянем = null; setTimeout(() => { сдвинули = false; }, 0); });
  лента.addEventListener('click', (e) => { if (сдвинули) { e.preventDefault(); e.stopPropagation(); } сдвинули = false; }, true);
  лента.addEventListener('dragstart', (e) => e.preventDefault());
  new ResizeObserver(края).observe(лента);
  return края;
}

/** Лента со стрелками по краям. → { ряд, лента }; оживляет её листание(). */
export function лентой(классРяда, классЛенты) {
  const ряд = эл('div', 'hud-as-strip ' + классРяда), лента = эл('div', классЛенты);
  const край = (класс, знак, имя) => { const к = эл('button', 'hud-as-strip-b ' + класс); к.type = 'button'; к.tabIndex = -1; к.innerHTML = ЗНАЧКИ[знак]; к.title = т(имя); к.setAttribute('aria-label', к.title); return к; };
  ряд.append(край('is-prev', 'влево', 'Листать назад'), лента, край('is-next', 'вправо', 'Листать вперёд'));
  return { ряд, лента };
}

/* Рисунки режимов: заливка — тот же цвет вполсилы (.f), подвижное — .hud-as-mv. */
const РИС = (тело) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${тело}</svg>`;
const РИСУНКИ = {
  // Две реплики.
  talk: РИС('<path class="f" d="M4 8.5A3.5 3.5 0 0 1 7.5 5h10A3.5 3.5 0 0 1 21 8.5v5a3.5 3.5 0 0 1-3.5 3.5H11l-4.5 4v-4.2A3.5 3.5 0 0 1 4 13.5z"/><path class="hud-as-mv is-pop" d="M24.5 12.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1-2.5 3.350V27l-4-3.5H17a3.5 3.5 0 0 1-3.2-2.100"/><path d="M9 11h7"/>'),
  // Лист с отмеченными строками.
  hud: РИС('<rect class="f" x="5" y="4" width="22" height="24" rx="4"/><path d="M16 11.5h6M16 20.5h6"/><path class="hud-as-mv is-mark" d="M9 11.5l1.8 1.8 3-3.6M9 20.5l1.8 1.8 3-3.6" pathLength="1"/>'),
  // Перо ведёт волну.
  style: РИС('<path class="hud-as-mv is-wave" d="M4 26.5c3-3 5 2 8 0s4-2 6 0 5 1.5 9-1" pathLength="1"/><path class="f hud-as-mv is-pen" d="M26.5 3.5C17 4.5 11 11 9.5 21.5 18 20.5 25 15 26.5 3.5z"/><path class="hud-as-mv is-pen" d="M9.5 21.5 19 11"/>'),
  // Дорога расходится: звезда на одной из развилок.
  plot: РИС('<path d="M6 28c0-7 4-8.5 8-10.5S21 12 21 8.5"/><path d="M14 17.5c3 1.3 8 1 11.5 5"/><circle class="f" cx="6.5" cy="26.5" r="2.6"/><circle class="f" cx="26" cy="23.5" r="2.6"/><path class="f hud-as-mv is-star" d="M21 2.5l1.5 3.2 3.5.4-2.6 2.400.7 3.5-3.100-1.8-3.100 1.8.7-3.5L16 6.100l3.5-.4z"/>'),
  // Человек, которого ещё нет: плюс у плеча.
  npc: РИС('<circle class="f" cx="13" cy="10.5" r="5.5"/><path class="f" d="M3.5 27c.6-6 4.6-8.8 9.5-8.8 3 0 5.700 1 7.5 3.2"/><path class="hud-as-mv is-plus" d="M25 19.5v9M20.5 24h9"/>'),
  // Кубики: верхний ставят на место.
  build: РИС('<rect class="f is-b1" x="3.5" y="17" width="11.5" height="11.5" rx="2.6"/><rect class="f is-b2" x="17" y="17" width="11.5" height="11.5" rx="2.6"/><g class="hud-as-mv is-block"><rect class="f is-b3" x="10.2" y="3.5" width="11.5" height="11.5" rx="2.6"/></g>'),
  // Раскрытая книга.
  lore: РИС('<path class="f" d="M16 8C13 5.8 8.5 5.2 4 5.8v18.700c4.5-.6 9 0 12 2.2"/><path class="f hud-as-mv is-page" d="M16 8c3-2.2 7.5-2.8 12-2.2v18.700c-4.5-.6-9 0-12 2.2z"/>'),
  // Лупа.
  find: РИС('<g class="hud-as-mv is-look"><circle class="f" cx="13.5" cy="13.5" r="8.5"/><path d="M20 20l8 8"/><path d="M11.3 11.5a2.400 2.400 0 1 1 3.5 2.100c-.9.5-1.3.9-1.3 1.700M13.5 18.3v.1"/></g>'),
  // Реплика в кавычках.
  lines: РИС('<path class="f" d="M4 9a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9l-6 5v-5H8a4 4 0 0 1-4-4z"/><path class="hud-as-mv is-pop" d="M14 10l-3.5 3.5L14 17M21 10l-3.5 3.5L21 17"/>'),
  // Снимок в рамке: солнце поднимается над горами.
  pics: РИС('<rect class="f" x="4" y="5.500" width="24" height="21" rx="4"/><circle class="hud-as-mv is-sun" cx="21.500" cy="12" r="2.400"/><path d="M4.500 23l7-7.500 5 5 3.500-3.500 7.500 6.500"/>'),
  // Рычажки.
  set: РИС('<path d="M9 4v24M23 4v24"/><circle class="f is-solid hud-as-mv is-up" cx="9" cy="20" r="4"/><circle class="f is-solid hud-as-mv is-down" cx="23" cy="11.5" r="4"/>'),
};
export const рисунок = (ключ) => РИСУНКИ[ключ] || РИСУНКИ.talk;
