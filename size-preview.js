// hud-manager/size-preview.js
//
// «Как это будет выглядеть» в разделе «Ширина и высота HUD»: экран в миниатюре, на
// нём настоящая карточка с выдуманным примером. Край вкладки тянется прямо на
// картинке или ползунком; рядом — сколько экрана это займёт и сколько видно без
// прокрутки. Поля с числами ниже остаются главными: превью пишет в них, а они — в него.
//
// Это ещё одна карточка HUD, и правила у неё те же, что у карточек чата, и строже:
// собирается, только когда раздел открыт и виден; строится одна открытая вкладка;
// анимаций нет совсем — навести на миниатюру нельзя, а каждая стоящая держит слой
// видеокарты; закрыли раздел или ушли из настроек — карточка убирается.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings } from './settings.js?v=23.91.42-species.1';
import { escapeHtml } from './utils.js?v=23.91.42-species.1';
import { т } from './i18n.js?v=23.91.42-species.1';
import { КРАЙ } from './phone-width.js?v=23.91.42-species.1';

const тэ = (s) => escapeHtml(т(s));

// Что показываем: поле панели, вкладка примера, что в ней меняет высоту. Границы — как у
// самих полей (settings-ui.js); добавка — шапка вкладки, которую CSS прибавляет к числу.
export const ЧТО = {
  width: { имя: '↔️ Ширина', вкладка: 'character' },
  tabs: { имя: '📑 Вкладки', вкладка: 'character', поле: 'hud-tab-max-height', ключ: 'tabMaxHeight', от: 200, до: 1500 },
  memory: { имя: '🧠 Память', вкладка: 'memory', поле: 'hud-memory-max-height', ключ: 'memoryMaxHeight', от: 200, до: 1500, коробка: '.hud-memory-body' },
  phone: { имя: '📱 Телефон в HUD', вкладка: 'phone', поле: 'hud-phone-height', ключ: 'phoneHeight', от: 360, до: 1200, стандарт: 610, коробка: '.hud-phone-emulator' },
  narrow: { имя: '📱 Телефон в HUD', вкладка: 'phone', поле: 'hud-phone-height-narrow', ключ: 'phoneHeightNarrow', от: 360, до: 1200, стандарт: 520, коробка: '.hud-phone-emulator' },
};
const ПОЛЗУНОК_ДО = 1000;
// Верх и низ экрана Таверны: панель значков и строка ввода.
const ВЕРХ = 36, НИЗ = 46;
// Цвета, которые панель настроек переопределяет для себя.
const СВОИ_У_ПАНЕЛИ = ['--hud-text', '--hud-border', '--hud-text-muted', '--hud-accent-text'];
// Строка текста чата, px.
const СТРОКА = 23;

/** Число поля: 0 и пустое — стандартная высота, иначе в границах поля. */
export function вГраницах(v, что) {
  const n = Math.round(Number(v));
  return !Number.isFinite(n) || n <= 0 ? 0 : Math.max(что.от, Math.min(что.до, n));
}
/** Насколько прокручен чат: блок виден весь, а если не влез — с его начала. */
export function прокрутка({ верх, низ, низКарты, окно }) {
  const сНиза = Math.max(низ, низКарты) + 12 - окно;
  return Math.max(0, Math.round(Math.min(верх - 10, сНиза)));
}
/** Что сказать словами: доля экрана, сколько строк чата видно рядом, вывод. */
export function вывод({ высота, экран, окно }) {
  const доля = Math.round(высота / экран * 100), строк = Math.max(0, Math.floor((окно - высота) / СТРОКА));
  const итог = высота > окно ? 'много' : доля >= 60 ? 'крупно' : доля < 30 ? 'мало' : 'удобно';
  return { доля, строк, итог };
}
const ВЫВОДЫ = {
  много: 'Не помещается на экран: листать придётся и вкладку, и чат',
  крупно: 'Почти весь экран занят HUD, листать меньше',
  удобно: 'Удобно: и HUD видно, и чат рядом',
  мало: 'Низко: листать внутри придётся часто',
};

export const разметкаПревью = () => `<div class="hud-sz" data-guide-skip></div>`;

// Экран игрока, если он сейчас с телефона, иначе — обычный телефон.
const сТелефона = () => window.innerWidth <= 1000;
function экранДля(где) {
  if (где === 'pc') {
    const чат = document.getElementById('chat')?.clientWidth || 0;
    return { ш: Math.round(Math.max(420, Math.min(1400, чат || 760))), в: Math.max(480, window.innerHeight) };
  }
  return сТелефона() ? { ш: window.innerWidth, в: Math.max(480, window.innerHeight) } : { ш: 390, в: 780 };
}

// Шрифт сообщений и поля вокруг карточки задаёт тема Таверны: берём их у последнего ответа
// открытого чата. Чата нет — остаются обычные поля Таверны из css/settings-friendly.css.
function чатИгрока() {
  const mes = document.querySelector('#chat .mes.last_mes:not([is_user="true"])') || [...document.querySelectorAll('#chat .mes:not([is_user="true"])')].pop();
  const место = mes?.querySelector('.hud-os-card:not(.hud-side-stub), .hud-evicted')?.parentElement || mes?.querySelector('.mes_text');
  if (!место) return null;
  const с = getComputedStyle(место), м = место.getBoundingClientRect(), о = mes.getBoundingClientRect(), телефон = сТелефона();
  const шрифт = { 'font-family': с.fontFamily, 'font-size': с.fontSize, 'line-height': с.lineHeight, 'letter-spacing': с.letterSpacing };
  if (!м.width) return { шрифт, телефон, поля: null };
  const чат = document.getElementById('chat').getBoundingClientRect(), от = телефон ? { left: 0, right: window.innerWidth } : { left: чат.left, right: чат.left + document.getElementById('chat').clientWidth };
  const n = (v) => parseFloat(v) || 0;
  const лево = м.left + n(с.borderLeftWidth) + n(с.paddingLeft), право = м.right - n(с.borderRightWidth) - n(с.paddingRight);
  const поля = (л, п) => [Math.max(0, Math.round(л - от.left)), Math.max(0, Math.round(от.right - п))];
  return { шрифт, телефон, поля: { узкая: поля(лево, право), широкая: поля(Math.min(лево, о.left + КРАЙ), Math.max(право, о.right - КРАЙ)) } };
}

// Текст меняем в готовом узле: новый узел внутри панели заставлял браузер заново
// разбирать стили всего раздела вместе с карточкой, на каждом шаге ползунка.
function написать(узел, слова) {
  if (!узел) return;
  const т0 = узел.firstChild, с = String(слова);
  if (т0 && т0.nodeType === 3 && !т0.nextSibling) { if (т0.data !== с) т0.data = с; } else узел.textContent = с;
}
function стиль(эл, имя, v) { if (эл.style.getPropertyValue(имя) !== v) { if (v) эл.style.setProperty(имя, v, 'important'); else эл.style.removeProperty(имя); } }

// Два пробных правила в своей таблице стилей: меняем в них только числа.
const пробные = {
  правила: null,
  поставить(имя, свойства) {
    if (!this.правила) {
      const лист = document.createElement('style');
      лист.textContent = ['is-box', 'is-screen'].map(и => `.hud-sz.hud-sz.hud-sz .hud-sz-${и}.hud-sz-${и} {}`).join('\n');
      document.head.append(лист);
      this.правила = { 'is-box': лист.sheet.cssRules[0].style, 'is-screen': лист.sheet.cssRules[1].style };
    }
    for (const п of ['height', 'max-height', 'min-height']) {
      const с = this.правила[имя], v = свойства[п] || '';
      if (с.getPropertyValue(п) === v) continue;
      if (v) с.setProperty(п, v, 'important'); else с.removeProperty(п);
    }
  },
};

// Анимации миниатюры — в неподвижный кадр: то, что они показывали, пишем в сам элемент, а
// анимацию снимаем. Просто выключить нельзя: у части видов без неё пропадают лучи и ореолы.
// Сначала всё читаем, потом пишем: стили пересчитываются один раз.
const НЕ_СВОЙСТВА = new Set(['offset', 'computedOffset', 'easing', 'composite']);
// Имя из кадра анимации (strokeDashoffset, webkitMaskSize, cssOffset) → имя в CSS.
export const имяВCSS = (п) => (п.startsWith('--') ? п : п.replace(/^css(?=[A-Z])/, '').replace(/^[wW]ebkit/, '-webkit').replace(/[A-Z]/g, (б, i) => (i ? '-' : '') + б.toLowerCase()));
let меток = 0;
function замереть(корень) {
  if (!корень || typeof корень.getAnimations !== 'function') return;
  // Идущее (проявление вкладки, разовые появления) — сразу к концу: на первом кадре
  // оно ещё прозрачно. Стоящее на паузе остаётся на своём кадре.
  for (const а of корень.getAnimations({ subtree: true })) if (а.playState === 'running') { try { а.finish(); } catch (_) { /* бесконечная: останется на текущем кадре */ } }
  const кадр = new Map();
  for (const а of корень.getAnimations({ subtree: true })) {
    const узел = а.effect?.target, псевдо = а.effect?.pseudoElement || '';
    if (!узел || !а.animationName) continue;
    if (!кадр.has(узел)) кадр.set(узел, {});
    const свойства = (кадр.get(узел)[псевдо] ||= {}), с = getComputedStyle(узел, псевдо || null);
    for (const к of а.effect.getKeyframes()) for (const п of Object.keys(к)) if (!НЕ_СВОЙСТВА.has(п)) { const имя = имяВCSS(п), v = с.getPropertyValue(имя); if (v) свойства[имя] = v; }
  }
  let правила = '';
  for (const [узел, части] of кадр) for (const [псевдо, свойства] of Object.entries(части)) {
    if (!псевдо) {
      for (const [п, v] of Object.entries(свойства)) узел.style.setProperty(п, v);
      узел.style.setProperty('animation', 'none', 'important');
      continue;
    }
    // У ::before и ::after своего style нет: правило по метке, в листе рядом с карточкой.
    узел.dataset.szStill ||= String(++меток);
    правила += `.hud-sz-card [data-sz-still="${узел.dataset.szStill}"]${псевдо} { ${Object.entries(свойства).map(([п, v]) => `${п}: ${v} !important; `).join('')}animation: none !important; }\n`;
  }
  if (правила) { const лист = document.createElement('style'); лист.textContent = правила; корень.after(лист); }
}

const живые = new WeakSet();
/** Подключить к готовой панели. связь.пример(вкладки) → Promise<{ html, собрать(вид) } | null>. */
export function подключитьПревью(корень, связь) {
  const блок = корень?.querySelector('.hud-sz');
  if (!блок || живые.has(блок)) return;
  живые.add(блок);
  const раздел = блок.closest('details');
  let где = сТелефона() ? 'phone' : 'pc', что = где === 'phone' ? 'width' : 'tabs';
  let карта = null, масштаб = 1, экран = null, номер = 0, пора = 0, кадр = 0, проба = null, одета = false, сами = false, вкладкаПримера = null;

  const поле = (к) => корень.querySelector('#' + ЧТО[к].поле);
  const полеШирины = () => корень.querySelector('#hud-phone-card-width');
  // На ПК карточка бывает узкой (чат в одну колонку): тогда высоту телефона берут из «узкого» поля.
  const ключТелефона = () => (где === 'phone' || (карта && карта.clientWidth > 0 && карта.clientWidth <= 470) ? 'narrow' : 'phone');
  const ключ = () => (что === 'phone' ? ключТелефона() : что);
  const сейчас = (к = ключ()) => (проба && проба.к === к ? проба.v : вГраницах(поле(к)?.value, ЧТО[к]));

  function собратьРамку() {
    экран = экранДля(где);
    const виды = где === 'phone' ? ['width', 'tabs', 'memory', 'phone'] : ['tabs', 'memory', 'phone'];
    if (!виды.includes(что)) что = 'tabs';
    блок.innerHTML = `<div class="hud-sz-head"><b>${тэ('Как это будет выглядеть')}</b>
        ${сТелефона() ? '' : `<span class="hud-sz-where" role="group" aria-label="${тэ('Экран')}">
          <button type="button" class="hud-set-chipbtn" data-sz-where="pc" aria-pressed="${где === 'pc'}">💻 ${тэ('На ПК')}</button>
          <button type="button" class="hud-set-chipbtn" data-sz-where="phone" aria-pressed="${где === 'phone'}">📱 ${тэ('На телефоне')}</button></span>`}</div>
      <div class="hud-sz-what" role="group" aria-label="${тэ('Что меняем')}">${виды.map(к => `<button type="button" class="hud-set-chipbtn" data-sz-what="${к}" aria-pressed="${к === что}">${тэ(ЧТО[к].имя)}</button>`).join('')}</div>
      <div class="hud-sz-main">
        <div class="hud-sz-stage" aria-hidden="true">
          <div class="hud-sz-dev is-${где}" inert style="width:${экран.ш}px;height:${экран.в}px">
            <div class="hud-sz-top">${'<i></i>'.repeat(9)}</div>
            <div class="hud-sz-view"><div class="hud-sz-chat">
              <div class="hud-sz-msg is-user"><i></i><div><b></b><p></p></div></div>
              <div class="hud-sz-msg"><i></i><div><b></b><p></p><p></p><p></p></div></div>
              <div class="hud-sz-card hud-custom-preview-body mes_text"><div class="hud-sz-wait">${тэ('Собираю пример…')}</div></div>
            </div></div>
            <div class="hud-sz-bottom"><i></i><span></span><i></i></div>
          </div>
          <div class="hud-sz-ruler"><span></span></div>
          <div class="hud-sz-grip"><i></i></div>
        </div>
        <div class="hud-sz-side"></div>
      </div>`;
    вписать();
  }
  function вписать() {
    const сцена = блок.querySelector('.hud-sz-stage'), дев = блок.querySelector('.hud-sz-dev');
    if (!дев) return;
    // Справа — место под размерную линейку.
    const ширина = блок.querySelector('.hud-sz-main').clientWidth - 40;
    if (ширина <= 0) return;
    const рядом = где === 'phone' && ширина > 400;
    масштаб = Math.min(1, (рядом ? ширина * .5 : ширина) / экран.ш, (где === 'phone' ? 460 : 430) / экран.в);
    дев.style.transform = `scale(${масштаб})`;
    сцена.style.width = Math.round(экран.ш * масштаб) + 'px'; сцена.style.height = Math.round(экран.в * масштаб) + 'px';
    блок.classList.toggle('is-row', рядом);
  }

  // Правая (на телефоне — нижняя) часть: ползунок, готовые размеры, слова.
  function собратьРучки() {
    const место = блок.querySelector('.hud-sz-side');
    if (что === 'width') {
      const з = полеШирины()?.value || 'full';
      место.innerHTML = `<div class="hud-sz-quick" role="group" aria-label="${тэ('Ширина HUD на телефоне')}">
          <button type="button" class="hud-set-chipbtn" data-sz-width="full" aria-pressed="${з === 'full'}">${тэ('во весь экран')}</button>
          <button type="button" class="hud-set-chipbtn" data-sz-width="text" aria-pressed="${з !== 'full'}">${тэ('как текст сообщения')}</button></div>
        <div class="hud-sz-facts" role="status"><p>${тэ('Занимает ширины экрана')}: <b>0%</b></p></div>`;
      return;
    }
    const к = ключ(), ч = ЧТО[к];
    место.innerHTML = `<label class="hud-sz-range"><span>${тэ('Высота')}</span><output></output>
        <input type="range" min="${ч.от}" max="${Math.max(Math.min(ПОЛЗУНОК_ДО, ч.до), сейчас(к))}" step="10" aria-label="${тэ('Высота')}: ${тэ(ч.имя)}"></label>
      <div class="hud-sz-quick" role="group" aria-label="${тэ('Готовые размеры')}">
        <button type="button" class="hud-set-chipbtn" data-sz-set="0">${тэ('Стандартная')}</button>
        <button type="button" class="hud-set-chipbtn" data-sz-set="half">${тэ('Пол-экрана')}</button>
        <button type="button" class="hud-set-chipbtn" data-sz-set="fit">${тэ('Почти весь экран')}</button></div>
      <div class="hud-sz-facts" role="status"><p>${тэ('Занимает экрана')}: <b>0%</b></p><p>${тэ('Строк чата рядом')}: <b>0</b></p><p class="hud-sz-verdict">${тэ(ВЫВОДЫ.удобно)}</p>
        <p class="hud-sz-verdict is-low" data-sz-memory hidden>${тэ('Память отличается от остальных вкладок: у неё своя высота. 0 в поле ниже — снова одинаковые')}</p></div>`;
  }

  const коробка = () => {
    const вкладка = карта?.querySelector('.hud-tab-content.active');
    if (!вкладка) return null;
    return ЧТО[ключ()].коробка ? вкладка.querySelector(ЧТО[ключ()].коробка) : вкладка;
  };
  const добавка = () => (/^(tabs|memory)$/.test(ключ()) ? 60 : 0);

  // Оформление карточки, как в чате: цвета, шрифт, поля, высота телефона по полям панели.
  function одеть(дев) {
    // Панель настроек красит себя своими оттенками (settings-friendly.css): карточке возвращаем цвета чата.
    const корень = getComputedStyle(document.documentElement), чатТемы = чатИгрока();
    const цвета = СВОИ_У_ПАНЕЛИ.map(п => [п, корень.getPropertyValue(п).trim() || 'initial']);
    for (const [п, v] of цвета) if (дев.style.getPropertyValue(п) !== v) дев.style.setProperty(п, v);
    const т_ = карта?.querySelector('.hud-phone-emulator'), кт = ключТелефона(), вт = (вГраницах(поле(кт)?.value, ЧТО[кт]) || ЧТО[кт].стандарт) + 'px';
    if (т_ && т_.style.getPropertyValue('--hud-ph') !== вт) т_.style.setProperty('--hud-ph', вт);
    const широкая = где === 'phone' && (полеШирины()?.value || 'full') === 'full';
    блок.classList.toggle('is-full', широкая);
    const место = блок.querySelector('.hud-sz-card');
    for (const [имя, v] of Object.entries(чатТемы?.шрифт || {})) стиль(место, имя, v);
    // Поля верны только для того экрана, на котором их меряли.
    const поля = чатТемы?.поля && чатТемы.телефон === (где === 'phone') ? чатТемы.поля[широкая ? 'широкая' : 'узкая'] : null;
    стиль(место, 'padding', поля ? `0px ${поля[1]}px 0px ${поля[0]}px` : '');
    одета = true;
  }
  // Высота, которую примеряют, — отдельным правилом на сам блок. Переменная на карточке
  // меняла стиль всем её узлам, а атрибут style на вкладке — всем, у кого он тоже есть:
  // ползунок шёл рывками. Записанную высоту карточка берёт с :root, как в чате: её ставит
  // applyThemeColors, когда поле сохранилось.
  function примерка() {
    const к = ключ(), v = проба && проба.к === к ? проба.v || ЧТО[к].стандарт || 300 : 0;
    const вкладка = /^(tabs|memory)$/.test(к), в = v + 60;
    пробные.поставить('is-box', !v ? {} : вкладка
      ? { 'max-height': в + 'px', 'min-height': (экран.в >= в ? в : Math.min(в, 360)) + 'px' }
      : { 'min-height': `calc(${v}px + 2 * var(--hud-phone-frame-w, 9px))` });
    пробные.поставить('is-screen', v && !вкладка ? { height: v + 'px', 'min-height': v + 'px' } : {});
  }
  // Метки для пробных правил — на блоке открытой вкладки, ставим один раз при выборе.
  function пометить() {
    карта.querySelectorAll('.hud-sz-is-box, .hud-sz-is-screen').forEach(э => э.classList.remove('hud-sz-is-box', 'hud-sz-is-screen'));
    if (что === 'width') return;
    const эл = коробка();
    эл?.classList.add('hud-sz-is-box');
    if (что === 'phone') эл?.querySelectorAll('.hud-phone-unlocked, .hud-phone-lockscreen').forEach(э => э.classList.add('hud-sz-is-screen'));
  }

  function показать() {
    cancelAnimationFrame(кадр);
    кадр = requestAnimationFrame(нарисовать);
  }
  function нарисовать() {
    const дев = блок.querySelector('.hud-sz-dev');
    if (!дев || !карта || !блок.clientWidth) return;
    // Пока тянут, меняется только высота: цвета, шрифт и поля уже стоят.
    if (!проба || !одета) { замереть(карта); одеть(дев); }
    примерка();
    const эл = коробка();
    if (!эл) return;
    // Прямоугольники — в пикселях экрана игрока; делим на масштаб.
    const чат = блок.querySelector('.hud-sz-chat'), вид = блок.querySelector('.hud-sz-view');
    const ч = чат.getBoundingClientRect(), р = эл.getBoundingClientRect(), м = карта.getBoundingClientRect();
    const px = (x) => x / масштаб, окно = экран.в - ВЕРХ - НИЗ, левоВида = вид.getBoundingClientRect().left;
    const верх = px(р.top - ч.top), высота = px(р.height), // Ширину сравнивают с текстом и аватаркой: над карточкой оставляем кусок сообщения.
      надо = что === 'width' ? Math.max(0, px(м.top - ч.top) - 170) : прокрутка({ верх, низ: верх + высота, низКарты: px(м.bottom - ч.top), окно });
    // Прокрутка, а не transform: стилей она не трогает. Дальше конца не уходит.
    вид.scrollTop = надо;
    const сдвиг = вид.scrollTop;
    линейка({ верх: ВЕРХ + верх - сдвиг, высота, лево: px(м.left - левоВида), ширина: px(м.width), картаСверху: ВЕРХ + px(м.top - ч.top) - сдвиг });
    слова({ эл, высота, окно, ширина: px(м.width) });
  }

  function линейка({ верх, высота, лево, ширина, картаСверху }) {
    const л = блок.querySelector('.hud-sz-ruler'), ручка = блок.querySelector('.hud-sz-grip'), низОкна = экран.в - НИЗ;
    const вбок = что === 'width';
    л.classList.toggle('is-x', вбок);
    ручка.hidden = вбок;
    if (вбок) {
      const у = Math.max(ВЕРХ + 4, картаСверху - 7);
      л.style.cssText = `left:${лево * масштаб}px;width:${ширина * масштаб}px;top:${у * масштаб}px`;
      написать(л.firstElementChild, Math.round(ширина) + ' px');
      return;
    }
    const низ = Math.min(верх + высота, низОкна), сверху = Math.max(ВЕРХ, верх);
    л.classList.toggle('is-cut', верх + высота > низОкна + 1);
    л.style.cssText = `top:${сверху * масштаб}px;height:${Math.max(8, (низ - сверху) * масштаб)}px`;
    ручка.style.cssText = `top:${низ * масштаб}px;left:${лево * масштаб}px;width:${ширина * масштаб}px`;
  }

  function слова({ эл, высота, окно, ширина }) {
    const место = блок.querySelector('.hud-sz-facts');
    if (что === 'width') {
      const доля = Math.round(ширина / экран.ш * 100);
      написать(место.querySelector('b'), доля + '%');
      return;
    }
    const к = ключ(), v = сейчас(к);
    const о = вывод({ высота, экран: экран.в, окно });
    const ползунок = блок.querySelector('.hud-sz-range input'), вышло = блок.querySelector('.hud-sz-range output');
    const число = v || ЧТО[к].стандарт || Math.round((parseFloat(getComputedStyle(эл).maxHeight) || высота) - добавка());
    if (Number(ползунок.max) < число) ползунок.max = String(число);
    if (!проба || !проба.ползунок) ползунок.value = String(число);
    // На линейке — то же число, что в поле: рамку телефона и шапку вкладки CSS добавляет сам.
    написать(вышло, число + ' px'); написать(блок.querySelector('.hud-sz-ruler > span'), число + ' px');
    const стандарт = блок.querySelector('[data-sz-set="0"]');
    if (стандарт.getAttribute('aria-pressed') !== String(!v)) стандарт.setAttribute('aria-pressed', String(!v));
    const [доля, строк] = место.querySelectorAll('b'), итог = место.querySelector('.hud-sz-verdict'), отличие = место.querySelector('[data-sz-memory]');
    написать(доля, о.доля + '%'); написать(строк, о.строк); написать(итог, т(ВЫВОДЫ[о.итог]));
    const цвет = 'hud-sz-verdict is-' + ({ много: 'much', мало: 'low' }[о.итог] || 'ok');
    if (итог.className !== цвет) итог.className = цвет;
    const своя = к === 'memory' && !!v && v !== сейчас('tabs');
    if (отличие.hidden === своя) отличие.hidden = !своя;
  }

  // Записываем через само поле панели: проверка границ, сохранение и применение — там.
  function записать(v) {
    const к = ключ(), п = поле(к);
    проба = null;
    if (!п) return;
    п.value = String(v);
    // Поле «узкого экрана» ведёт и узкая карточка на ПК: своя запись экран примера не меняет.
    сами = true;
    try { п.dispatchEvent(new Event('change', { bubbles: true })); } finally { сами = false; }
    показать();
  }
  function примерить(v, ползунок = false) { const к = ключ(); проба = { к, v: вГраницах(v, ЧТО[к]), ползунок }; показать(); }

  function открытьВкладку() {
    if (!карта) return;
    const нужна = ЧТО[ключ()].вкладка;
    let есть = false;
    // Вкладку строим, когда её выбрали: три сразу — это четыре тысячи лишних узлов.
    const заготовка = карта.querySelector(`.hud-tab-lazy[data-sz-tab="${нужна}"]`);
    if (заготовка && вкладкаПримера) {
      const лист = document.createElement('template');
      лист.innerHTML = вкладкаПримера(нужна);
      const готовая = лист.content.firstElementChild;
      if (готовая) {
        готовая.dataset.szTab = нужна;
        готовая.querySelector('.hud-phone-emulator')?.classList.add('unlocked');
        одета = false;
        заготовка.replaceWith(готовая);
        // Списки в ней сворачиваются следом (events.js): перемерить.
        const мой = номер;
        for (const мс of [250, 700]) setTimeout(() => { if (мой === номер) показать(); }, мс);
      }
    }
    for (const в of карта.querySelectorAll('.hud-tab-content')) { const та = в.dataset.szTab === нужна; в.classList.toggle('active', та); есть ||= та; }
    карта.querySelectorAll('.hud-tabs-header .hud-tab').forEach(я => я.classList.toggle('active', я.dataset.szTab === нужна));
    пометить();
    return есть;
  }
  function выбрать(новое) {
    что = новое; проба = null; одета = false;
    блок.querySelectorAll('[data-sz-what]').forEach(б => б.setAttribute('aria-pressed', String(б.dataset.szWhat === что)));
    открытьВкладку();
    собратьРучки();
    показать();
  }

  async function собрать() {
    const мой = ++номер;
    собратьРамку();
    собратьРучки();
    let готово = null;
    try { готово = await связь.пример(['character', 'memory', 'phone']); } catch (e) { console.warn('[HUD] превью размеров', e); }
    const место = блок.querySelector('.hud-sz-card');
    if (мой !== номер || !место) return;
    if (!готово) { место.innerHTML = `<div class="hud-sz-wait">${тэ('Пример не собрался, числа ниже работают как обычно')}</div>`; return; }
    вкладкаПримера = готово.собрать;
    // Цвета, шрифт и поля — до вставки: иначе стили карточки считаются дважды.
    одеть(блок.querySelector('.hud-sz-dev'));
    место.innerHTML = готово.html;
    карта = место.querySelector('.hud-os-card');
    // Вкладок, выключенных в настройках, в примере нет — и кнопок для них тоже.
    const есть = new Set([...карта.querySelectorAll('.hud-tab-content')].map(в => в.dataset.szTab));
    блок.querySelectorAll('[data-sz-what]').forEach(б => { б.hidden = !есть.has(ЧТО[б.dataset.szWhat].вкладка); });
    const свёртка = карта.querySelector(':scope > .hud-toggle-input');
    if (свёртка) свёртка.checked = true;
    if (!есть.has(ЧТО[что].вкладка)) { const другой = блок.querySelector('[data-sz-what]:not([hidden])'); if (другой) что = другой.dataset.szWhat; }
    выбрать(что);
    // Списки сворачиваются и блоки раскладываются следом (events.js, wide-layout.js).
    for (const мс of [250, 700]) setTimeout(() => { if (мой === номер) показать(); }, мс);
  }
  function убрать() { номер++; карта = null; вкладкаПримера = null; проба = null; одета = false; блок.replaceChildren(); }

  // Виден раздел — собираем; закрыт или давно за краем — убираем.
  let виден = false;
  // Пролистали — может вернуться, ждём 15 секунд; настройки закрыли — убираем сразу. Панель
  // прячется с анимацией, поэтому смотрим на неё раз в секунду, а не один раз.
  const ждать = (раз) => { if (раз >= 15 || !блок.getClientRects().length) убрать(); else пора = setTimeout(ждать, 1000, раз + 1); };
  const решить = () => {
    clearTimeout(пора);
    const нужен = виден && раздел.open;
    if (нужен && !блок.childElementCount) собрать();
    else if (!нужен && блок.childElementCount) { if (раздел.open) пора = setTimeout(ждать, 1000, 1); else убрать(); }
  };
  if (typeof IntersectionObserver === 'function') new IntersectionObserver((з) => { виден = з[з.length - 1].isIntersecting; решить(); }, { rootMargin: '200px' }).observe(блок);
  раздел.addEventListener('toggle', решить);
  let ширинаБлока = 0;
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => {
    const ш = блок.clientWidth;
    if (!ш || ш === ширинаБлока || !блок.childElementCount) return;
    ширинаБлока = ш;
    // Телефон повернули или окно сменило размер — экран уже другой.
    const стало = экранДля(где);
    if (экран && (стало.ш !== экран.ш || Math.abs(стало.в - экран.в) > 120)) { убрать(); решить(); return; }
    вписать(); показать();
  }).observe(блок);

  блок.addEventListener('click', (e) => {
    const б = e.target.closest('button');
    if (!б) return;
    if (б.dataset.szWhere) { где = б.dataset.szWhere; if (где === 'phone' && что === 'tabs') что = 'width'; убрать(); собрать(); }
    else if (б.dataset.szWhat) выбрать(б.dataset.szWhat);
    else if (б.dataset.szWidth) {
      const п = полеШирины();
      if (п) { п.value = б.dataset.szWidth; п.dispatchEvent(new Event('change', { bubbles: true })); }
    } else if (б.dataset.szSet) {
      const окно = экран.в - ВЕРХ - НИЗ, как = б.dataset.szSet;
      записать(как === '0' ? 0 : Math.round(((как === 'half' ? экран.в / 2 : окно - 20) - добавка()) / 10) * 10);
    }
  });
  блок.addEventListener('input', (e) => { if (e.target.matches('.hud-sz-range input')) { e.stopPropagation(); примерить(e.target.value, true); } });
  блок.addEventListener('change', (e) => { if (e.target.matches('.hud-sz-range input')) { e.stopPropagation(); записать(e.target.value); } });

  // Касание ползунка на телефоне не забирает фокус: он остаётся в поле сообщения, и браузер
  // подтягивает страницу туда (клавиатура, половина экрана). Пока палец на ползунке или
  // ручке и чуть после, фокус держим здесь; ткнули в другое место — отпускаем.
  let держим = 0;
  const сюда = () => блок.querySelector('.hud-sz-range input')?.focus({ preventScroll: true });
  const поймать = (e) => { if (!блок.contains(e.target) && e.target.matches?.('input, textarea, [contenteditable]')) сюда(); };
  const отпуститьФокус = () => { clearTimeout(держим); document.removeEventListener('focusin', поймать, true); document.removeEventListener('pointerdown', отпуститьФокус, true); };
  блок.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.hud-sz-range input, .hud-sz-grip')) return;
    отпуститьФокус();
    сюда();
    document.addEventListener('focusin', поймать, true);
    document.addEventListener('pointerdown', отпуститьФокус, true);
  });
  for (const событие of ['pointerup', 'pointercancel']) блок.addEventListener(событие, () => { clearTimeout(держим); держим = setTimeout(отпуститьФокус, 800); });

  // Край вкладки — за ручку.
  let тянем = null;
  блок.addEventListener('pointerdown', (e) => {
    const р = e.target.closest('.hud-sz-grip');
    if (!р || !карта) return;
    e.preventDefault();
    const эл = коробка();
    тянем = { у: e.clientY, было: Math.round(parseFloat(getComputedStyle(эл).maxHeight) || эл.getBoundingClientRect().height / масштаб) - добавка(), id: e.pointerId };
    if (что === 'phone') тянем.было = сейчас() || ЧТО[ключ()].стандарт;
    р.setPointerCapture(e.pointerId); р.classList.add('is-drag');
  });
  блок.addEventListener('pointermove', (e) => { if (тянем && e.pointerId === тянем.id) примерить(Math.max(ЧТО[ключ()].от, Math.round((тянем.было + (e.clientY - тянем.у) / масштаб) / 10) * 10)); });
  const отпустить = (e) => {
    if (!тянем || e.pointerId !== тянем.id) return;
    тянем = null;
    блок.querySelector('.hud-sz-grip')?.classList.remove('is-drag');
    if (!проба) return;
    if (e.type === 'pointerup') записать(проба.v); else { проба = null; показать(); }
  };
  блок.addEventListener('pointerup', отпустить);
  блок.addEventListener('pointercancel', отпустить);

  // Поля с числами: взялись за поле — превью показывает его; печатают — меняется сразу.
  const чьё = (п) => (п?.id === 'hud-phone-card-width' ? 'width' : Object.keys(ЧТО).find(к => ЧТО[к].поле && ЧТО[к].поле === п?.id));
  const кПолю = (e) => {
    if (сами) return;
    const к = чьё(e.target);
    if (!к || !карта) return;
    const вид = к === 'narrow' ? 'phone' : к;
    // Поле другого экрана: показываем тот экран, где оно работает.
    const нужен = к === 'width' || к === 'narrow' ? 'phone' : к === 'phone' ? 'pc' : где;
    if (нужен !== где) { if (сТелефона()) return; где = нужен; что = вид; убрать(); собрать(); return; }
    if (вид !== что) выбрать(вид);
    if (e.type === 'input' && к !== 'width') { проба = { к, v: вГраницах(e.target.value, ЧТО[к]) }; показать(); }
    if (e.type === 'change') { проба = null; if (к === 'width') собратьРучки(); показать(); }
  };
  for (const событие of ['focusin', 'input', 'change']) раздел.addEventListener(событие, кПолю);
}
