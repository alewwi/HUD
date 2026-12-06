// hud-manager/render/assistant-parts.js
//
// Мелочи окна ассистента: значки, узлы, права. Общие у самого окна
// (render/assistant.js) и его панелей (render/assistant-menu.js).

import { settings } from '../settings.js?v=23.90.61-species.1';
import { т } from '../i18n.js?v=23.90.61-species.1';

export const ПРАВА = [['ask', 'спрашивать'], ['allow', 'разрешать'], ['deny', 'нельзя']];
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
