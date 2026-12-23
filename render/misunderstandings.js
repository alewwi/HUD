// hud-manager/render/misunderstandings.js
//
// Плашка «Недопонимания» во вкладке «Память», вид «Стена молчания».
// Между двумя людьми кирпичная стена: копится — ряд, натянуто — три,
// на грани — выше голов, сорвались — пролом и кирпичи у подножия,
// развязано — стены нет, над кучкой кирпичей дуга разговора.
// Кратко: лица, стена, событие, стадия. По нажатию — две версии через
// полосу кладки, правда под шторкой, кто знает обе стороны, кнопки игрока.
// Данные и кнопки — misunderstandings.js; стили — css/misunderstandings.css.
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { escapeHtml, getSafeUserName } from '../utils.js?v=23.91.11-species.1';
import { гдеПункт } from '../edit-mark.js?v=23.91.11-species.1';
import { namesLikelySame } from '../names.js?v=23.91.11-species.1';
import { getAvatarUrl, getUserAvatarUrl } from '../avatars.js?v=23.91.11-species.1';
import { разобратьСписок, стена as номерСтены, ключСобытия, действиеНаХоде, вместе, записатьДействие, снятьДействие } from '../misunderstandings.js?v=23.91.11-species.1';
import { т } from '../i18n.js?v=23.91.11-species.1';

const экр = (s) => escapeHtml(String(s ?? ''));

export const СЛОВО_СТАДИИ = { brew: 'Копится', tense: 'Натянуто', edge: 'На грани', ready: 'Хотят объясниться', broke: 'Сорвались', clear: 'Развязано' };
const ВЕРДИКТ = { yes: 'верно', no: 'ошибается', unk: 'неясно' };

// Иконки линией (currentColor), как ико() в остальных видах.
const ИКО = {
  no: '<path d="M7 7l10 10M17 7L7 17"/>',
  yes: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  unk: '<path d="M9.2 9a2.9 2.9 0 1 1 4.1 2.6c-.9.4-1.3 1-1.3 2v.6"/><path d="M12 17.6v.2"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  heart: '<path d="M12 19.5S4.5 15 4.5 9.6A3.9 3.9 0 0 1 12 7.8a3.9 3.9 0 0 1 7.5 1.8C19.5 15 12 19.5 12 19.5Z"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  bridge: '<path d="M3 16c3-6 15-6 18 0"/><path d="M3 16v3M21 16v3M8 12.6V19M16 12.6V19M12 11.5V19"/>',
  talk: '<path d="M4.5 6.5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3.5 3v-3h-1a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z"/><path d="M16.5 10h3a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2h-.5v2.5l-3-2.5"/>',
  key: '<circle cx="8" cy="14" r="3.5"/><path d="M10.5 11.5L19 3M15.5 6.5l2.5 2.5M13 9l2 2"/>',
  chev: '<path d="M7 10l5 5 5-5"/>',
};
const ико = (имя, класс = '') => `<svg class="hud-mis-ico${класс ? ' ' + класс : ''}" viewBox="0 0 24 24" aria-hidden="true">${ИКО[имя]}</svg>`;

// ── Стена в шапке ───────────────────────────────────────────────
// viewBox 60×44: стена 40 шириной (x 10…50), земля y=42, кирпич 13×6, шаг 14.4×7.4.
const ШАГ_Х = 14.4, ШАГ_У = 7.4, КИРП_Ш = 13, КИРП_В = 6, ЗЕМЛЯ = 42, Л = 10, П = 50;
const РЯДЫ = [0, 1, 3, 5, 5, 0];

function кирпичиРяда(р) {
  const out = [];
  const сдвиг = р % 2 ? -ШАГ_Х / 2 : 0;
  const y = ЗЕМЛЯ - (р + 1) * ШАГ_У + (ШАГ_У - КИРП_В);
  for (let i = -1; i < 4; i++) {
    const x0 = Math.max(Л, Л + сдвиг + i * ШАГ_Х), x1 = Math.min(П, Л + сдвиг + i * ШАГ_Х + КИРП_Ш);
    if (x1 - x0 < 2) continue;
    out.push({ x: x0, y, w: x1 - x0, ряд: р, номер: out.length, центр: (x0 + x1) / 2 });
  }
  return out;
}
const оттенок = (к) => ['', ' b2', ' b3'][(к.ряд * 2 + к.номер * 5) % 3];
const кирпич = (к, класс = '') => `<rect class="b${оттенок(к)}${класс ? ' ' + класс : ''}" x="${к.x.toFixed(1)}" y="${к.y.toFixed(1)}" width="${к.w.toFixed(1)}" height="${КИРП_В}" rx="1"/>`;

/** SVG стены для стадии 1…5. */
export function стенаSVG(номер) {
  const ряды = РЯДЫ[номер] || 0;
  let все = [];
  for (let р = 0; р < ряды; р++) все.push(...кирпичиРяда(р));
  let верх = '', упавшие = '';
  if (номер === 4) {
    // Пролом: из верхних рядов выбит центр, кирпичи лежат у подножия.
    все = все.filter(к => !(к.ряд >= 3 && Math.abs(к.центр - 30) < 10) && !(к.ряд === 2 && Math.abs(к.центр - 30) < 4));
    упавшие = '<g class="fallen"><rect class="b" x="1.5" y="36" width="9" height="6" rx="1" transform="rotate(-14 6 39)"/>'
      + '<rect class="b b2" x="50" y="36.2" width="9" height="5.8" rx="1" transform="rotate(10 54.5 39)"/></g>';
  }
  if (номер === 5) {
    упавшие = '<g class="fallen"><rect class="b" x="18" y="36" width="11" height="6" rx="1"/><rect class="b b2" x="30.5" y="36" width="11" height="6" rx="1"/>'
      + '<rect class="b b3" x="24" y="29.6" width="11" height="6" rx="1" transform="rotate(-7 29.5 32.6)"/></g>'
      + '<path class="talk" d="M2 24 C 16 4, 44 4, 58 24"/>';
  }
  // Шатается верхний кирпич: у целой стены — средний, у пролома — край пролома.
  if (номер >= 1 && номер <= 4 && все.length) {
    const верхРяд = Math.max(...все.map(к => к.ряд));
    const кандидаты = все.filter(к => к.ряд === верхРяд && к.w > 8);
    const шат = номер === 4 ? кандидаты[0] : кандидаты.sort((а, б) => Math.abs(а.центр - 30) - Math.abs(б.центр - 30))[0];
    if (шат) {
      все = все.filter(к => к !== шат);
      верх = кирпич(шат, 'teeter') + `<g class="dust"><circle cx="${(шат.x + шат.w + 1).toFixed(1)}" cy="${(шат.y + 1).toFixed(1)}" r=".9"/>`
        + `<circle cx="${(шат.x + шат.w + 2.6).toFixed(1)}" cy="${(шат.y + 3).toFixed(1)}" r=".6"/><circle cx="${(шат.x - 1.2).toFixed(1)}" cy="${(шат.y + 2).toFixed(1)}" r=".7"/></g>`;
    }
  }
  const тень = ряды ? `<ellipse class="shade" cx="30" cy="43" rx="${номер === 1 ? 17 : 23}" ry="1.7"/>` : '';
  return `<svg class="hud-mis-wall" viewBox="0 0 60 44" aria-hidden="true"><path class="ground" d="M0 42.6H60"/>${тень}${все.map(к => кирпич(к)).join('')}${верх}${упавшие}</svg>`;
}

// ── Полоса кладки между версиями ────────────────────────────────
let счётчик = 0;
function кладка() {
  const id = 'hud-mis-p' + (++счётчик).toString(36) + Math.random().toString(36).slice(2, 6);
  return `<div class="hud-mis-strip" aria-hidden="true"><svg><defs><pattern id="${id}" width="26" height="16" patternUnits="userSpaceOnUse">`
    + '<rect class="b" x="0" y="0" width="12" height="7" rx="1"/><rect class="b b2" x="13" y="0" width="12" height="7" rx="1"/>'
    + '<rect class="b b2" x="0" y="8" width="5.5" height="7" rx="1"/><rect class="b" x="6.5" y="8" width="12" height="7" rx="1"/><rect class="b b3" x="19.5" y="8" width="6.5" height="7" rx="1"/>'
    + `</pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg></div>`;
}

// ── Лица ────────────────────────────────────────────────────────
function лицо(имя) {
  let url = '';
  let игрок = false;
  try { игрок = namesLikelySame(имя, getSafeUserName() || ''); } catch (_) { игрок = false; }
  try { url = игрок ? getUserAvatarUrl() : ((getAvatarUrl(имя) || {}).thumbUrl || (getAvatarUrl(имя) || {}).url || ''); } catch (_) { url = ''; }
  const буква = экр((String(имя).match(/\p{L}/u) || ['?'])[0].toUpperCase());
  // Тон заглушки — от имени: у разных людей разный, у одного — всегда тот же.
  let h = 0; for (const ch of String(имя)) h = (h * 31 + ch.codePointAt(0)) % 360;
  return `<span class="hud-mis-face${url ? ' has-img' : ''}" style="--h:${h}${url ? `;background-image:url('${String(url).replace(/'/g, '%27')}')` : ''}" aria-hidden="true">${url ? '' : буква}</span>`;
}
const перваяЭмоция = (в) => String(в.fl || '').split(/[,;]/)[0].trim();

function сторона(в) {
  const строки = [
    в.fl ? `<div><dt>${ико('heart')}Чувствует</dt><dd>${экр(в.fl)}</dd></div>` : '',
    в.why ? `<div><dt>${ико('lock')}Молчит, потому что</dt><dd>${экр(в.why)}</dd></div>` : '',
  ].join('');
  return `<div class="hud-mis-side">
    <div class="hud-mis-who"><b>${экр(в.n)}</b><span class="hud-mis-ok is-${в.ok}">${ико(в.ok)}${ВЕРДИКТ[в.ok]}</span></div>
    ${в.b ? `<p class="hud-mis-thinks">${экр(в.b)}</p>` : ''}
    ${строки ? `<dl class="hud-mis-dl">${строки}</dl>` : ''}
  </div>`;
}

const кнопка = (действие, ключ, текст, класс = '', иконка = '') =>
  `<button type="button" class="hud-mis-btn${класс ? ' ' + класс : ''}" data-hud-mis="${действие}" data-mis-k="${экр(ключ)}">${иконка ? ико(иконка) : ''}${текст}</button>`;

/**
 * Одна плашка. ход — номер ответа в чате (для кнопок игрока), последний —
 * карточка последнего хода: кнопки только у неё, старые ходы — история.
 */
export function плашкаНедопонимания(п, { ход = -1, последний = false, uid = '', номер: место = 0 } = {}) {
  const ключ = ключСобытия(п.ev);
  // «Уже поговорили» и «Пусть поговорят» — решение для одного следующего
  // ответа: видны (и отменяются) только на карточке, где их нажали. Дальше
  // их итог уже в самом HUD (pl: 1, st). «Разрешить развязку» — действует,
  // пока не развязали, поэтому видна и на следующих карточках.
  const наЭтой = (з) => (з && з.ход === ход ? з : null);
  const сделано = ход >= 0 ? наЭтой(действиеНаХоде(п.ev, 'done', ход)) : null;
  const попросили = ход >= 0 && !сделано ? наЭтой(действиеНаХоде(п.ev, 'talk', ход)) : null;
  const разрешили = ход >= 0 && !сделано ? действиеНаХоде(п.ev, 'allow', ход) : null;
  const стадия = сделано ? 'clear' : п.st;
  const игрокРазвязал = !!сделано || п.pl === 1;
  const развязано = стадия === 'clear';
  const номер = номерСтены(стадия);
  const [а, б] = п.v;
  const прочие = п.v.slice(2);
  const ид = `hud-mis-${uid || 'x'}-${место}-${ключ.replace(/[^a-zа-я0-9]+/gi, '').slice(0, 24)}`;

  const правда = развязано
    ? `<div class="hud-mis-truth is-done"><span class="hud-mis-label">${ико('yes')}Как развязалось</span><p class="hud-mis-truth-text">${экр(п.how || (игрокРазвязал ? 'Уже поговорили — отметили вы.' : п.tr || 'Объяснились.'))}</p>${п.tr && (п.how || игрокРазвязал) ? `<p class="hud-mis-truth-text is-sub">${экр(п.tr)}</p>` : ''}</div>`
    : п.tr
      ? `<div class="hud-mis-truth"><span class="hud-mis-label">${ико('eye')}Правда</span><p class="hud-mis-truth-text is-veiled" aria-hidden="true">${экр(п.tr)}</p><button type="button" class="hud-mis-btn" data-hud-mis="peek" aria-expanded="false">Подсмотреть</button></div>`
      : `<div class="hud-mis-truth is-unknown"><span class="hud-mis-label">${ико('unk')}Правда</span><p class="hud-mis-truth-text">Сюжет её ещё не открыл — ошибаться могут оба.</p></div>`;
  const мост = п.brg && !развязано ? `<p class="hud-mis-bridge">${ико('bridge')}<span><span>Знает обе стороны и может всё объяснить:</span> <b>${экр(п.brg)}</b></span></p>` : '';

  // Кнопки игрока — только у последнего хода.
  let действия = '';
  if (последний && ход >= 0) {
    if (сделано) действия = `<p class="hud-mis-wish is-done">${ико('yes')}<span>Вы отметили: уже поговорили.</span>${кнопка('undo-done', ключ, 'Вернуть')}</p>`;
    else if (!развязано) {
      const строки = [];
      if (попросили) строки.push(`<p class="hud-mis-wish">${ико('talk')}<span>Вы попросили: пусть поговорят в следующем ответе.</span>${кнопка('undo-talk', ключ, 'Отменить')}</p>`);
      if (вместе() && разрешили && !попросили) строки.push(`<p class="hud-mis-wish">${ико('key')}<span>Развязка разрешена: модель объяснит их, когда сюжет подведёт.</span>${кнопка('undo-allow', ключ, 'Отменить')}</p>`);
      const кн = [];
      if (!попросили) кн.push(кнопка('talk', ключ, 'Пусть поговорят', '', 'talk'));
      кн.push(кнопка('done', ключ, 'Уже поговорили', '', 'yes'));
      if (вместе() && !разрешили && !попросили) кн.push(кнопка('allow', ключ, 'Разрешить развязку', стадия === 'ready' ? 'is-main' : '', 'key'));
      действия = строки.join('') + `<div class="hud-mis-acts">${кн.join('')}</div>`;
    }
  }

  const когда = развязано && игрокРазвязал ? 'отметили вы' : '';
  const подпись = п.v.length > 2 ? `<small class="hud-mis-more-people"><span>и ещё</span> ${прочие.map(в => экр(в.n)).join(', ')}</small>` : '';
  return `<article class="hud-mis${развязано ? ' is-resolved' : ''}${стадия === 'ready' ? ' is-ready' : ''}" data-st="${номер}" data-mis-k="${экр(ключ)}"${гдеПункт('me/mis', п.ev)}>
  <div class="hud-mis-head" role="button" tabindex="0" aria-expanded="false" aria-controls="${ид}">
    <div class="hud-mis-scene">
      <div class="hud-mis-person is-a">${лицо(а.n)}<b title="${экр(а.n)}">${экр(а.n)}</b><small title="${экр(перваяЭмоция(а))}">${экр(перваяЭмоция(а))}</small></div>
      ${стенаSVG(номер)}
      <div class="hud-mis-person is-b">${лицо(б.n)}<b title="${экр(б.n)}">${экр(б.n)}</b><small title="${экр(перваяЭмоция(б))}">${экр(перваяЭмоция(б))}</small></div>
    </div>
    ${подпись}
    <p class="hud-mis-event">${экр(п.ev)}</p>
    <div class="hud-mis-meta"><span class="hud-mis-stage">${СЛОВО_СТАДИИ[стадия] || СЛОВО_СТАДИИ.brew}</span>${когда ? `<span class="hud-mis-when">${когда}</span>` : ''}${ико('chev', 'hud-mis-chev')}</div>
  </div>
  <div class="hud-mis-more" id="${ид}"><div class="hud-mis-more-in">
    <div class="hud-mis-sides">${сторона(а)}${кладка()}${сторона(б)}${прочие.map(в => `<div class="hud-mis-extra">${сторона(в)}</div>`).join('')}</div>
    ${правда}
    ${мост}
    ${действия}
  </div></div>
</article>`;
}

/** Все недопонимания хода: список пунктов me.mis (как написала модель). */
export function блокНедопониманий(сырой, опции = {}) {
  const список = разобратьСписок(сырой);
  if (!список.length) return '';
  // Развязанные — вниз: сначала то, что ещё болит; внутри — новые сверху
  // (её правило для всех списков, lists-newest-first).
  const порядок = список.map((п, i) => [п, i]).sort((а, б) => ((а[0].st === 'clear') - (б[0].st === 'clear')) || (б[1] - а[1])).map(([п]) => п);
  return `<div class="hud-mis-list">${порядок.map((п, i) => плашкаНедопонимания(п, { ...опции, номер: i })).join('')}</div>`;
}

// ── Нажатия ─────────────────────────────────────────────────────
// Шапка раскрывает подробности, «Подсмотреть» снимает шторку с правды,
// кнопки игрока пишут решение в метаданные чата и пересобирают карточку
// (index.js, событие hud-mis-decided). Ловим на документе: карточки
// пересобираются, а слушатель на узле при этом терялся бы.
function раскрыть(плашка, вкл = !плашка.classList.contains('is-open')) {
  плашка.classList.toggle('is-open', вкл);
  плашка.querySelector('.hud-mis-head')?.setAttribute('aria-expanded', String(вкл));
}
function подсмотреть(кнопка) {
  const текст = кнопка.closest('.hud-mis-truth')?.querySelector('.hud-mis-truth-text');
  if (!текст) return;
  const скрыта = текст.classList.toggle('is-veiled');
  текст.setAttribute('aria-hidden', String(скрыта));
  кнопка.setAttribute('aria-expanded', String(!скрыта));
  кнопка.textContent = т(скрыта ? 'Подсмотреть' : 'Спрятать');
}
const тихо = () => {
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('hud-no-fx'); } catch (_) { return true; }
};
function решить(кнопка, плашка) {
  const действие = кнопка.dataset.hudMis;
  const ключ = кнопка.dataset.misK || плашка.dataset.misK || '';
  // Карточка в чате (.mes) или в панели сбоку (.hud-side-mes, sidebar.js).
  const mes = плашка.closest('.mes, .hud-side-mes');
  const ход = mes && mes.hasAttribute('mesid') ? Number(mes.getAttribute('mesid')) : NaN;
  // Пример «Кастомизации» и прошлый ход в просмотре: в настоящий чат ничего не пишем.
  if (плашка.closest('.hud-custom-preview-body, .hud-theme-preview') || !Number.isInteger(ход) || !ключ) {
    const место = плашка.querySelector('.hud-mis-acts') || кнопка;
    const старое = место.parentElement?.querySelector('.hud-mis-wish.is-preview');
    if (!старое) место.insertAdjacentHTML('beforebegin', `<p class="hud-mis-wish is-preview">${ико('unk')}<span>${экр(т('Это предпросмотр: отсюда в чат ничего не уходит.'))}</span></p>`);
    return;
  }
  const сделано = действие.startsWith('undo-') ? снятьДействие(ключ, действие.slice(5)) : записатьДействие(ключ, действие, ход);
  if (!сделано) return;
  const готово = () => document.dispatchEvent(new CustomEvent('hud-mis-decided', { detail: { mes, ход } }));
  // «Уже поговорили»: стена рассыпается, потом карточка показывает развязку.
  const стена = плашка.querySelector('.hud-mis-wall');
  if (действие === 'done' && стена && !тихо()) { стена.classList.add('is-falling'); setTimeout(готово, 650); }
  else готово();
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudMisBound) {
  globalThis.__hudMisBound = true;
  const обработать = (e) => {
    const t = e.target && e.target.closest ? e.target : null;
    const плашка = t && t.closest('.hud-mis');
    if (!плашка || !плашка.closest('.hud-os-card, .hud-custom-preview-body')) return;
    // Выбор плашки для удаления или подсказки — свой режим: не мешаем ему.
    if (плашка.closest('.is-erasing, .is-hinting')) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    const кнопка = t.closest('[data-hud-mis]');
    if (кнопка) {
      // Клавиатура на настоящей кнопке даст и click: ждём его.
      if (e.type === 'keydown') return;
      e.preventDefault(); e.stopPropagation();
      if (кнопка.dataset.hudMis === 'peek') подсмотреть(кнопка);
      else решить(кнопка, плашка);
      return;
    }
    const шапка = t.closest('.hud-mis-head');
    if (!шапка) return;
    // В режиме правки нажатие на шапку — правка блока (index.js), не раскрытие.
    if (e.type === 'click' && плашка.closest('.hud-os-card.hud-edit-mode')) return;
    e.preventDefault();
    раскрыть(плашка);
  };
  document.addEventListener('click', обработать, true);
  document.addEventListener('keydown', обработать, true);
}
