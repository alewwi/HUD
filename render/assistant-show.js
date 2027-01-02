// hud-manager/render/assistant-show.js
//
// «Показать» под HTML-кодом в ответе ассистента: оформление рисуется тут же, под кодом.
//
// Рисует его закрытая рамка (iframe sandbox): стили из неё не попадают ни в HUD, ни в Таверну.
// Скрипты в ней не запускаются — это наш запрет, а не Таверны: код пишет модель, а у страницы
// Таверны есть доступ к чатам и ключам. Из интернета рамка ничего не грузит: по адресу картинки
// наружу можно унести текст чата. allow-same-origin без allow-scripts нужен, чтобы измерить высоту.

import { escapeHtml } from '../utils.js?v=23.91.44-species.1';
import { т } from '../i18n.js?v=23.91.44-species.1';
import { меньшеДвижения } from '../settings.js?v=23.91.44-species.1';
import { ЗНАЧКИ } from './assistant-parts.js?v=23.91.44-species.1';
import { высотаСтраницы, наВесьЭкран } from './assistant-full.js?v=23.91.44-species.1';

/* --- Что можно показать --- */

const РАЗМЕТКА = 'html|head|body|style|div|section|article|main|header|footer|nav|aside|table|svg|details|fieldset|figure|center|form|script';
const ВИДНОЕ = /<(?:div|section|article|main|header|footer|nav|aside|table|svg|details|fieldset|figure|center|form|body|h[1-6]|p|span|ul|ol|blockquote|pre|button|input|label|img|hr|b|i|em|strong|a)(?=[\s>/])/i;
// Без языка и в «xml» бывает и просто текст с тегами: показываем, только если всё начинается с разметки.
const С_РАЗМЕТКИ = new RegExp(`^\\s*(?:<\\?xml[^>]*>\\s*|<!--[^>]*-->\\s*)?<(?:!doctype\\s+html|(?:${РАЗМЕТКА}|h[1-6]|p|span|ul|ol)(?=[\\s>/]))`, 'i');

/** Есть ли в коде что нарисовать. */
export function рисуется(код, язык = '') {
  const я = String(язык).toLowerCase(), s = String(код || '');
  if (!/^(?:html?|xhtml|svg|xml|)$/.test(я)) return false;
  if (!/^(?:html?|xhtml|svg)$/.test(я) && !С_РАЗМЕТКИ.test(s)) return false;
  return ВИДНОЕ.test(s);
}

const НАЧАЛО = new RegExp(`^\\s*<(?:!(doctype)\\s+html\\b|(${РАЗМЕТКА})(?=[\\s>/]|$))([^<>]*)(>?)(.*)$`, 'i');
// «<div> — это блок» — фраза про тег, а не сам тег.
const начало = (строка) => {
  const м = НАЧАЛО.exec(строка);
  if (!м) return '';
  const тег = м[1] ? 'html' : м[2].toLowerCase(), дальше = м[5].trim();
  return м[1] || !дальше || дальше[0] === '<' || м[3].includes('=') || дальше.toLowerCase().endsWith(`</${тег}>`) ? тег : '';
};
// Строка из одних пометок и обёрток (<!-- блок -->, <снег>): сама по себе ничего не рисует.
const ОБЁРТКА = /^\s*(?:(?:<!--(?:(?!-->).)*-->|<\/?[a-z][\w-]*\s*>)\s*)+$/i;
/** HTML, который модель прислала без рамки: где кончается кусок со строки i; i — это не он. */
export function конецРазметки(строки, i, рамка) {
  let с = i;
  while (с < строки.length && !начало(строки[с]) && (ОБЁРТКА.test(строки[с]) || (с > i && !строки[с].trim()))) с++;
  let до = кусокРазметки(строки, с, рамка);
  if (до === с) return i;
  if (с === i) return до;
  // Обёртка над кодом — его часть, и её конец под ним тоже.
  for (let n = до; n < строки.length && (ОБЁРТКА.test(строки[n]) || !строки[n].trim()); n++) if (строки[n].trim()) до = n + 1;
  return до;
}
function кусокРазметки(строки, i, рамка) {
  let до = i;
  while (до < строки.length) {
    let j = до;
    while (j < строки.length && !строки[j].trim()) j++;
    const тег = j < строки.length ? начало(строки[j]) : '';
    if (!тег) break;
    const знак = new RegExp(`<(/?)${тег}(?=[\\s>/]|$)`, 'gi');
    let глубина = 0, закрыт = -1, похоже = j;
    for (let n = j; n < строки.length && !рамка(строки[n]); n++) {
      for (const м of строки[n].matchAll(знак)) глубина += м[1] ? -1 : 1;
      if (/[<>{};]/.test(строки[n])) похоже = n;
      if (глубина <= 0 && (n > j || /<\//.test(строки[n]))) { закрыт = n; break; }
    }
    // Не закрыт: ещё печатается или модель забыла. Слова после разметки остаются словами.
    до = (закрыт < 0 ? похоже : закрыт) + 1;
    if (закрыт < 0) break;
  }
  return до;
}

/** Стили к этому HTML, если модель дала их соседним блоком. блоки: [{ css, код }], какой — номер самого HTML. */
export function стилиК(блоки, какой) {
  const рисунки = блоки.map((б, n) => (б.css ? -1 : n)).filter(n => n >= 0);
  let от = 0, до = блоки.length;
  // Несколько вариантов подряд: у каждого свои стили, все — до него или все — после.
  if (рисунки.length > 1) {
    const м = рисунки.indexOf(какой);
    if (блоки[0].css) { от = м ? рисунки[м - 1] : 0; до = какой; } else { от = какой; до = рисунки[м + 1] ?? блоки.length; }
  }
  return блоки.slice(от, до).filter(б => б.css).map(б => б.код).join('\n');
}

/* --- Страница внутри рамки --- */

const ЗАМОК = "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'";
/** Код модели → страница для рамки. вид: { цвет, шрифт, размер } — от окна, чтобы текст без своих цветов читался. */
export function страница(код, стили = '', вид = {}) {
  const чисто = (s) => String(s || '').replace(/[<>{};]/g, '');
  // Страницу модель оформила сама — своих полей не добавляем.
  const сама = /<body\b|(?:^|[\s,}>])body\s*[{,]/i.test(стили + '\n' + код);
  return `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${ЗАМОК}">`
    + `<style>html{background:transparent}body{box-sizing:border-box;margin:0;padding:${сама ? 0 : '12px'};color:${чисто(вид.цвет) || 'CanvasText'};font:${чисто(вид.размер) || '15px'}/1.45 ${чисто(вид.шрифт) || 'sans-serif'};overflow-wrap:break-word}img,svg,video{max-width:100%}</style>`
    + (стили ? `<style>${String(стили).replace(/<\/(?=style)/gi, '<\\/')}</style>` : '') + String(код || '');
}

/** О чём предупредить: чего в рамке не будет. */
export function чегоНет(код) {
  const s = String(код || ''), out = [];
  if (/<script\b|\son[a-z]{3,}\s*=\s*["']|javascript:/i.test(s)) out.push('Скрипты здесь не запускаются.');
  if (/@import\b|<link\b|<iframe\b|url\(\s*["']?(?!["']?(?:data|blob):|["']?#)[^)\s]|<(?:img|image|video|audio|source)\b[^>]*?\s(?:src|srcset|href)\s*=\s*["']?(?!data:|blob:|#)[^\s"'>]/i.test(s)) out.push('Картинки и шрифты из интернета здесь не загружаются.');
  return out;
}

/* --- Показ --- */

const ОТКРЫТЬ = { duration: 260, easing: 'cubic-bezier(.2, 0, 0, 1)' };

function нарисовать(лист, корень) {
  const блоки = [...(лист.closest('.hud-ask-a') || лист.parentNode).querySelectorAll('.hud-as-print-in')]
    .map(у => ({ у, css: у.dataset.css === '1', код: у.dataset.code })).filter(б => б.css || б.у.closest('.hud-as-print').querySelector('.hud-as-print-show'));
  const свой = лист.querySelector('.hud-as-print-in');
  сценой(лист, свой.dataset.code, стилиК(блоки, блоки.findIndex(б => б.у === свой)), корень);
}
/** Оформление на карточке, в окне файла: рисуется, когда его место появилось на экране, ленту не двигает. */
export function рисунок(куда, код) {
  const у = document.createElement('div');
  куда.append(у);
  когдаВидно(у, () => { const корень = у.closest('.hud-modal-body, .hud-as-panel, .hud-as-view') || document.documentElement; сценой(у, код, '', корень, true); });
  return у;
}
// Цвета и ширина известны только на экране: разговор бывает собран заранее, а окно закрыто.
function когдаВидно(у, сделать) {
  if (typeof ResizeObserver !== 'function') { requestAnimationFrame(сделать); return; }
  const о = new ResizeObserver(() => { if (!у.isConnected || !у.clientWidth) return; о.disconnect(); сделать(); });
  о.observe(у);
}
/** Уменьшенный вид для выбора образца: без нажатий, анимации стоят. */
export function миниатюра(код) {
  const у = document.createElement('span');
  у.className = 'hud-as-mini';
  у.setAttribute('aria-hidden', 'true');
  когдаВидно(у, () => {
    const вид = getComputedStyle(у), рама = document.createElement('iframe');
    рама.setAttribute('sandbox', 'allow-same-origin');
    рама.setAttribute('referrerpolicy', 'no-referrer');
    рама.tabIndex = -1;
    рама.srcdoc = страница(код, '', { цвет: вид.color, шрифт: вид.fontFamily, размер: '15px' }) + '<style>html{overflow:hidden}*,*::before,*::after{animation-play-state:paused!important;transition:none!important}</style>';
    рама.addEventListener('load', () => {
      const д = рама.contentDocument;
      if (!д?.body) return;
      // Свёрнутый блок — одна строка с названием: выбирать не по чему.
      for (const с of д.querySelectorAll('details')) с.open = true;
      const высота = Math.ceil(Math.max(д.body.getBoundingClientRect().height, ...[...д.body.children].map(x => x.getBoundingClientRect().bottom)));
      у.classList.toggle('is-long', высота > рама.clientHeight);
      if (высота > 20 && высота < рама.clientHeight) { рама.style.height = высота + 'px'; рама.style.marginTop = (у.clientHeight - высота / 2) / 2 + 'px'; }
    }, { once: true });
    у.append(рама);
  });
  return у;
}

// Что в самом оформлении нажимается: вкладки, раскрывашки, поля. Остальное открывает его на весь экран.
const ЖИВОЕ = 'a, area, button, input, label, select, textarea, summary, audio, video, [tabindex], [contenteditable]';
const живое = (у) => (у?.closest ? у.closest(ЖИВОЕ) : null);
// Старый Safari не отдаёт нам события из рамки без скриптов. Слышно ли — спрашиваем саму рамку.
function слышно(д) {
  let да = false;
  const ответ = () => { да = true; };
  д.body.addEventListener('hud-as-проба', ответ);
  д.body.dispatchEvent(new д.defaultView.Event('hud-as-проба'));
  д.body.removeEventListener('hud-as-проба', ответ);
  return да;
}

function сценой(лист, код, стили, корень, тихо = false) {
  const сцена = document.createElement('div');
  сцена.className = 'hud-as-show';
  сцена.innerHTML = `<div class="hud-as-show-in"></div><button type="button" class="hud-as-show-full" hidden>${ЗНАЧКИ.развернуть}<b>${escapeHtml(т('На весь экран'))}</b></button>${чегоНет(стили + '\n' + код).map(с => `<small class="hud-as-show-note">${escapeHtml(т(с))}</small>`).join('')}`;
  лист.append(сцена);
  const место = сцена.firstChild, вид = getComputedStyle(сцена), рама = document.createElement('iframe');
  рама.setAttribute('sandbox', 'allow-same-origin');
  рама.setAttribute('referrerpolicy', 'no-referrer');
  рама.title = т('Оформление из ответа');
  const html = страница(код, стили, { цвет: вид.color, шрифт: вид.fontFamily, размер: вид.fontSize });
  рама.srcdoc = html;
  const воВесь = сцена.querySelector('.hud-as-show-full');
  const развернуть = () => { наВесьЭкран({ html, из: рама.contentDocument, откуда: сцена }); };
  воВесь.addEventListener('click', (e) => { e.stopPropagation(); развернуть(); });
  let щит = null;
  let первый = true, ждём = 0, ширина = 0, безПолей = false;

  // Картинка ушла под край окна — подвинем ленту, но не страницу.
  const подвинуть = () => {
    if (тихо) return;
    const о = корень.getBoundingClientRect(), б = сцена.getBoundingClientRect(), сдвиг = Math.min(б.bottom - о.bottom + 14, б.top - о.top - 48);
    if (сдвиг > 0) корень.scrollBy({ top: сдвиг, behavior: меньшеДвижения() ? 'auto' : 'smooth' });
  };
  const мерить = () => {
    ждём = 0;
    const д = рама.contentDocument, тело = д?.body;
    if (!рама.isConnected || !тело || !рама.clientWidth) return;
    const к = д.documentElement;
    // Меряем при нулевой высоте: иначе «min-height: 100vh» растёт вместе с рамкой. Место вокруг держит прежнюю высоту.
    к.style.zoom = ''; к.style.overflow = 'hidden'; рама.style.height = '0px';
    ширина = рама.clientWidth;
    const широко = к.scrollWidth, доля = широко > ширина + 1 ? Math.max(.35, ширина / широко) : 1;
    if (доля < 1) к.style.zoom = String(доля);
    const коробки = [...тело.querySelectorAll('*')].filter(у => !/^(?:script|style|template|link|meta|title)$/i.test(у.localName)).map(у => у.getBoundingClientRect()).filter(б => б.width > 1 && б.height > 1);
    const есть = коробки.length > 0 || !!тело.innerText.trim();
    let высота = высотаСтраницы(д);
    // Всё держится на высоте экрана или висит поверх — своей высоты нет.
    if (есть && высота < 40 && !тело.innerText.trim()) высота = 240;
    const видно = Math.max(220, Math.round((корень.clientHeight || window.innerHeight) * .8));
    // Чуть-чуть не влезло — покажем целиком: крутить ради пары строк незачем.
    const предел = высота <= видно * 1.3 ? Math.round(видно * 1.3) : видно;
    let итог = Math.min(высота, предел);
    рама.style.height = итог + 'px';
    // Вид «на весь экран» и наши поля вокруг него вместе выше рамки: поля лишние.
    if (есть && высота <= предел && !безПолей && к.scrollHeight > итог + 1) { безПолей = true; тело.style.padding = '0'; мерить(); return; }
    // Уменьшенную страницу Safari меряет чуть иначе: добираем разницу, а не прокручиваем её.
    if (есть && к.scrollHeight > итог + 1 && к.scrollHeight <= предел) { итог = к.scrollHeight; рама.style.height = итог + 'px'; }
    к.style.overflow = высота > предел || к.scrollHeight > итог + 1 || широко * доля > ширина + 1 ? 'auto' : 'hidden';
    if (!есть) {
      место.style.height = '';
      воВесь.hidden = true;
      место.innerHTML = `<p class="hud-as-show-empty">${escapeHtml(т(/<script\b/i.test(код) ? 'Рисовать нечего: это оформление собирают скрипты.' : 'Рисовать нечего: видимых частей в коде нет.'))}</p>`;
      подвинуть();
      return;
    }
    воВесь.hidden = false;
    // Щит поверх рамки ловит нажатия, поэтому листает не она, а место вокруг.
    if (щит) { const весь = Math.max(итог, высота, к.scrollHeight); рама.style.height = щит.style.height = весь + 'px'; к.style.overflow = 'hidden'; место.classList.toggle('is-long', весь > итог + 1); }
    const было = место.offsetHeight;
    место.style.height = итог + 'px';
    if (!первый) return;
    первый = false;
    if (!тихо && !меньшеДвижения() && место.animate) место.animate([{ height: было + 'px' }, { height: итог + 'px' }], ОТКРЫТЬ);
    подвинуть();
  };
  const потом = () => { ждём ||= setTimeout(мерить, 120); };
  const следим = typeof ResizeObserver === 'function' ? new ResizeObserver(потом) : null;
  const снаружи = следим && new ResizeObserver(() => { if (рама.clientWidth !== ширина) потом(); });
  рама.addEventListener('load', () => {
    const д = рама.contentDocument;
    if (!д?.body) return;
    // Ссылка увела бы рамку на другую страницу.
    for (const у of д.querySelectorAll('a, area')) { у.removeAttribute('href'); у.removeAttribute('xlink:href'); }
    щит?.remove(); щит = null;
    if (слышно(д)) {
      д.documentElement.style.cursor = matchMedia('(hover: hover) and (pointer: fine)').matches ? 'zoom-in' : 'pointer';
      д.documentElement.style.setProperty('-webkit-tap-highlight-color', 'transparent');
      // Выделяли слова — это не нажатие.
      const можно = (e) => !живое(e.target) && !String(д.getSelection?.() || '');
      д.addEventListener('click', (e) => { if (можно(e)) развернуть(); });
      // Из касания по простому тексту Safari щелчка не делает. Палец не сдвинулся и не держал — открываем сами.
      let палец = null;
      д.addEventListener('touchstart', (e) => { const п = e.touches[0]; палец = e.touches.length === 1 ? { x: п.screenX, y: п.screenY, когда: Date.now() } : null; }, { passive: true });
      д.addEventListener('touchmove', (e) => { const п = e.touches[0]; if (палец && Math.hypot(п.screenX - палец.x, п.screenY - палец.y) > 9) палец = null; }, { passive: true });
      д.addEventListener('touchcancel', () => { палец = null; }, { passive: true });
      д.addEventListener('touchend', (e) => {
        const был = палец;
        палец = null;
        if (!был || Date.now() - был.когда > 450 || !можно(e)) return;
        if (e.cancelable) e.preventDefault();
        развернуть();
      }, { passive: false });
    } else {
      щит = document.createElement('div');
      щит.className = 'hud-as-show-veil';
      щит.addEventListener('click', (e) => {
        e.stopPropagation();
        const б = рама.getBoundingClientRect(), у = живое(д.elementFromPoint(e.clientX - б.left, e.clientY - б.top));
        if (!у) развернуть();
        else if (у.matches('input:not([type="radio"], [type="checkbox"]), textarea, select')) у.focus();
        else у.click();
      });
      место.append(щит);
    }
    следим?.disconnect();
    мерить();
    следим?.observe(д.body); снаружи?.observe(место);
  });
  место.append(рама);
  сцена.__убрать = () => { clearTimeout(ждём); следим?.disconnect(); снаружи?.disconnect(); сцена.remove(); };
}

/** Кнопка «Показать» ⇄ «Скрыть». */
export function показать(лист, кнопка, корень) {
  const есть = лист.querySelector('.hud-as-show'), открыть = !есть || есть.classList.contains('is-off');
  кнопка.setAttribute('aria-expanded', String(открыть));
  кнопка.querySelector('b').textContent = т(открыть ? 'Скрыть' : 'Показать');
  if (открыть) { есть?.__убрать(); нарисовать(лист, корень); return; }
  есть.classList.add('is-off');
  if (меньшеДвижения() || !есть.animate) { есть.__убрать(); return; }
  есть.animate([{ height: есть.offsetHeight + 'px' }, { height: '0px' }], { ...ОТКРЫТЬ, duration: 180 }).finished.then(есть.__убрать, есть.__убрать);
}
