// hud-manager/render/icons.js
//
// Значки телефона: строчные SVG без единого внешнего запроса. Лежат
// отдельным модулем, потому что нужны и мессенджеру, и разбору сообщений, и
// самим приложениям — держать их в одном из трёх было бы произволом.

// Иконки поиска — svg, а не эмодзи. Эмодзи рисуются шрифтом системы, у
// каждой ОС по-своему, и экран сразу читается как самоделка; тонкие
// штриховые значки выглядят как настоящий интерфейс браузера.
export const G_ICONS = {
  glass: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 21 21"/></svg>',
  clock: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3.2 2"/></svg>',
  arrow: '<svg class="hud-g-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 16.5 8 8"/><path d="M8 14.5V8h6.5"/></svg>',
  mic:   '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="9.4" y="3.4" width="5.2" height="10" rx="2.6"/><path d="M6.2 11.4a5.8 5.8 0 0 0 11.6 0"/><path d="M12 17.2V20.6"/></svg>',
  lens:  '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5.6A1.6 1.6 0 0 1 5.6 4H9"/><path d="M15 4h3.4A1.6 1.6 0 0 1 20 5.6V9"/><path d="M20 15v3.4a1.6 1.6 0 0 1-1.6 1.6H15"/><path d="M9 20H5.6A1.6 1.6 0 0 1 4 18.4V15"/><circle cx="12" cy="12" r="2.6"/></svg>',
  chat:  '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12.4c0 4-3.8 7.2-8.5 7.2-1 0-2-.15-2.9-.42L4 20.8l1.7-3.9A6.9 6.9 0 0 1 3.5 12.4C3.5 8.4 7.3 5.2 12 5.2s8.5 3.2 8.5 7.2Z"/></svg>',
  person:'<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.4" r="3.7"/><path d="M4.8 20.2a7.2 7.2 0 0 1 14.4 0"/></svg>',
  people:'<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.6" r="3.2"/><path d="M3 19.6a6 6 0 0 1 12 0"/><path d="M16.2 6.1a3.2 3.2 0 0 1 0 6"/><path d="M17.6 14.2a6 6 0 0 1 3.4 5.4"/></svg>',
  image: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="5" width="17.2" height="14" rx="2.4"/><circle cx="9" cy="10" r="1.7"/><path d="m4.6 17.4 4.6-4.3 3.3 3 2.7-2.3 4.2 3.6"/></svg>',
  note:  '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.6h8.4L19 8.2v12.2H6z"/><path d="M14.2 3.7v4.6h4.6"/><path d="M9 12.6h6M9 16h4.4"/></svg>',
  map:   '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m3.6 6.4 5.4-2.2 6 2.2 5.4-2.2v13.4l-5.4 2.2-6-2.2-5.4 2.2z"/><path d="M9 4.2v13.4M15 6.4v13.4"/></svg>',
  callOut: '<svg class="hud-call-svg" viewBox=".5 -1.5 24 24" aria-hidden="true"><path class="hud-call-hs" d="M6.4 3.6c.7-.6 1.8-.4 2.3.4l1.5 2.2c.4.6.3 1.4-.2 1.9l-.8.8c-.2.2-.3.5-.1.8.8 1.4 2 2.6 3.4 3.4.3.2.6.1.8-.1l.8-.8c.5-.5 1.3-.6 1.9-.2l2.2 1.5c.8.5 1 1.6.4 2.3l-1 1.1c-.7.8-1.9 1.1-2.9.7-4.6-1.7-8.2-5.3-9.9-9.9-.4-1-.1-2.2.7-2.9z"/><path class="hud-call-ar" d="M15.6 8.4 20.4 3.6"/><path class="hud-call-ar" d="M16.8 3.6h3.6v3.6"/></svg>',
  callIn:  '<svg class="hud-call-svg" viewBox=".5 -1.5 24 24" aria-hidden="true"><path class="hud-call-hs" d="M6.4 3.6c.7-.6 1.8-.4 2.3.4l1.5 2.2c.4.6.3 1.4-.2 1.9l-.8.8c-.2.2-.3.5-.1.8.8 1.4 2 2.6 3.4 3.4.3.2.6.1.8-.1l.8-.8c.5-.5 1.3-.6 1.9-.2l2.2 1.5c.8.5 1 1.6.4 2.3l-1 1.1c-.7.8-1.9 1.1-2.9.7-4.6-1.7-8.2-5.3-9.9-9.9-.4-1-.1-2.2.7-2.9z"/><path class="hud-call-ar" d="M20.4 3.6 15.6 8.4"/><path class="hud-call-ar" d="M19.2 8.4h-3.6V4.8"/></svg>',
  callMiss:'<svg class="hud-call-svg" viewBox=".5 -1.5 24 24" aria-hidden="true"><path class="hud-call-hs" d="M6.4 3.6c.7-.6 1.8-.4 2.3.4l1.5 2.2c.4.6.3 1.4-.2 1.9l-.8.8c-.2.2-.3.5-.1.8.8 1.4 2 2.6 3.4 3.4.3.2.6.1.8-.1l.8-.8c.5-.5 1.3-.6 1.9-.2l2.2 1.5c.8.5 1 1.6.4 2.3l-1 1.1c-.7.8-1.9 1.1-2.9.7-4.6-1.7-8.2-5.3-9.9-9.9-.4-1-.1-2.2.7-2.9z"/><path class="hud-call-ar" d="M15.6 3.6 20.4 8.4"/><path class="hud-call-ar" d="M20.4 3.6 15.6 8.4"/></svg>',
  card:  '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="5.4" width="18.8" height="13.2" rx="2.4"/><path d="M2.6 10h18.8"/><path d="M6 14.6h3.4"/></svg>',
  cal:   '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2.2"/><path d="M3.4 10h17.2"/><path d="M8 3.4v3.6M16 3.4v3.6"/></svg>',
  // «Погода» и «Звонки» на домашнем экране — тем же тонким штрихом.
  weather: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.6" r="3.4"/><path d="M9 2.6v1.2M3 8.6h1.2M4.8 4.4l.9.9M13.2 4.4l-.9.9"/><path d="M8.6 19.4h8.2a3.4 3.4 0 0 0 .2-6.8 4.8 4.8 0 0 0-9.2 1.2 2.8 2.8 0 0 0 .8 5.6Z"/></svg>',
  handset: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.8c.7-.6 1.7-.4 2.2.3l1.6 2.3c.4.6.3 1.4-.2 1.9l-1 1c.9 1.9 2.4 3.4 4.4 4.4l1-1c.5-.5 1.3-.6 1.9-.2l2.3 1.6c.7.5.9 1.5.3 2.2l-1.2 1.4c-.8.9-2.1 1.2-3.2.8C9.6 16.8 7.2 14.4 5.5 9.3c-.4-1.1-.1-2.4.8-3.2Z"/></svg>',
  health: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2s-7.8-4.6-7.8-10.2A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.8 2.6c0 5.6-7.8 10.2-7.8 10.2Z"/><path d="M5.6 12.4h3.2l1.4-2.4 2.2 4.6 1.4-2.2h4.6"/></svg>',
  pin:   '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.4-6 6.4-11a6.4 6.4 0 1 0-12.8 0c0 5 6.4 11 6.4 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  music: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.4 17.8V5.6l10.4-2v12"/><circle cx="6.8" cy="17.8" r="2.6"/><circle cx="17.2" cy="15.6" r="2.6"/></svg>',
  phone: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.4" y="2.8" width="11.2" height="18.4" rx="2.6"/><path d="M10.6 18.4h2.8"/></svg>',
  // Видеокамера: корпус и объектив-клин сбоку — тот же силуэт, что у значка
  // видео в мессенджерах, поэтому читается сразу и без подписи.
  video: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="6.4" width="12.8" height="11.2" rx="2.4"/><path d="m15.6 12 5.6-3.4v6.8z"/></svg>',
  // Пересылка: стрелка, уходящая вправо через сгиб — привычный силуэт.
  gear: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M10.4 2.5h3.2l.5 2.6c.6.2 1.2.5 1.7.8l2.2-1.5 2.3 2.3-1.5 2.2c.3.5.6 1.1.8 1.7l2.6.5v3.2l-2.6.5c-.2.6-.5 1.2-.8 1.7l1.5 2.2-2.3 2.3-2.2-1.5c-.5.3-1.1.6-1.7.8l-.5 2.6h-3.2l-.5-2.6c-.6-.2-1.2-.5-1.7-.8l-2.2 1.5-2.3-2.3 1.5-2.2c-.3-.5-.6-1.1-.8-1.7l-2.6-.5v-3.2l2.6-.5c.2-.6.5-1.2.8-1.7L3.7 6.7 6 4.4l2.2 1.5c.5-.3 1.1-.6 1.7-.8zM12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6z"/></svg>',
  mask: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M2 8c3-1.6 6-2 10-2s7 .4 10 2c0 6-2.6 10-6 10-2 0-3-1.6-4-3-1 1.4-2 3-4 3-3.4 0-6-4-6-10zm5.2 2.6c-1.2 0-2.2.5-2.7 1.4.7 1 1.6 1.5 2.7 1.5s2-.5 2.7-1.5c-.5-.9-1.5-1.4-2.7-1.4zm9.6 0c-1.2 0-2.2.5-2.7 1.4.7 1 1.6 1.5 2.7 1.5s2-.5 2.7-1.5c-.5-.9-1.5-1.4-2.7-1.4z"/></svg>',
  block: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6.9 8.3l8.8 8.8a6.5 6.5 0 0 1-8.8-8.8zm1.4-1.4a6.5 6.5 0 0 1 8.8 8.8z"/></svg>',
  pen: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.1-4.6L16.4 4.1a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.6 18.9z"/></svg>',
  forward: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 5.4 20.4 11l-6.8 5.6v-3.2c-4.6 0-7.4 1.4-9.2 4.4.6-5.4 3.6-8.4 9.2-8.8z"/></svg>',
  // «В пути», «Еда», «Товары» (render/delivery.js): маршрут с точками, миска, пакет.
  route: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2.2"/><path d="M18 9.6s3-2.8 3-5a3 3 0 0 0-6 0c0 2.2 3 5 3 5Z"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h3"/></svg>',
  bowl: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 11.6h17.2a8.6 8.6 0 0 1-17.2 0Z"/><path d="M9 20.2h6"/><path d="M9.6 8.2c0-1.6 1.4-1.8 1.4-3.6M13.6 8.2c0-1.6 1.4-1.8 1.4-3.6"/></svg>',
  bag: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2H6.2Z"/><path d="M9 10.4V6.6a3 3 0 0 1 6 0v3.8"/></svg>',
  // «Дом» (render/home.js): дом с окном-счётчиком.
  house: '<svg class="hud-g-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 11.2 12 4.2l8.4 7"/><path d="M5.8 9.6v10.2h12.4V9.6"/><path d="M10 19.8v-4.6h4v4.6"/><path d="M15.6 5.6V3.8h2v3.4"/></svg>'
};
