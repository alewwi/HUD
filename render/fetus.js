// hud-manager/render/fetus.js
//
// Блок «Малыши в животе»: сколько их и какого пола. Число решает кубик при
// зачатии, пол — кубик по кнопке «Узнать пол», если в сюжете ещё не было УЗИ.
// «✦ Изменить судьбу» открывает выбор: один малыш, близнецы, двойняшки,
// тройня — и сочетания пола под каждый тип. «↺ Откатить» возвращает кубик.
// «Убрать беременность» стирает её из HUD совсем (hud-erase.js).
// Клики ловит index.js (data-hud-fetus). Оформление — css/family.css.

import { escapeHtml } from '../utils.js?v=23.91.21-species.1';
import { settings } from '../settings.js?v=23.91.21-species.1';
import { старина, основаЭпохи, фэнтези } from '../era.js?v=23.91.21-species.1';
import { плодыОт, ТИПЫ_ПЛОДОВ, СОЧЕТАНИЯ, словоПолов } from './conception.js?v=23.91.21-species.1';
import { наследование, узнатьЧерты } from './fertility.js?v=23.91.21-species.1';
import { видСемьи, видПлодов } from './family-views.js?v=23.91.21-species.1';
import { ЗНАЧОК_КОРЗИНЫ } from './erase-button.js?v=23.91.21-species.1';
import { английский, тМодели } from '../i18n.js?v=23.91.21-species.1';

// Малыш в плодном пузыре: свернувшийся эмбрион (голова, спинка дугой,
// ручка у лица, ножки), пуповина, объём от градиента и блик.
const ГОЛОВА = 'M28.4 9.6a7.6 7.6 0 1 1 0 15.2 7.6 7.6 0 0 1 0-15.2Z';
const ТЕЛО = 'M22.6 21.4c-5.6 2.2-8.6 8.4-6.6 14 1.8 5 7.6 7.8 12.8 6.2 4.4-1.4 6.8-5.6 5.6-9.4-.8-2.6-3.2-4-5.6-3.6';
// Ручка тянется к голове, ножки поджаты. Лица нет, как у всех фигур HUD.
const НОГА_ДАЛЬНЯЯ = 'M28.6 38.2C31.4 37.6 33.8 35.6 35.4 33.2C36 35 36.4 36.4 36.8 37.6';
const НОГА = 'M25.4 37.6C28.4 38 31 36.6 33 34.4C33.2 36.6 33.4 38.6 33.2 40.4';
const РУКА = 'M25.8 26.8C26.8 29.2 28.8 30.4 31 29.8C32.6 29.2 33.8 27.8 34.6 26.2';
const ПУПОВИНА = 'M24.6 34.4c-2.4 1-3.4-1.6-5.8-.6s-2.2 3.8-4.8 3.6c-2-.2-3-1.6-4.6-1';
const конечность = (d, кончик) => `<path class="limb-line" pathLength="100" d="${d}"/>${кончик}<path class="limb" d="${d}"/>`;
const НОЖКИ = '<g class="legs"><g transform="translate(-2.2 -1.4)">' + конечность(НОГА_ДАЛЬНЯЯ, '<ellipse class="tip" cx="37.6" cy="38.2" rx="2.1" ry="1.3" transform="rotate(14 37.6 38.2)"/>')
  + конечность(НОГА, '<ellipse class="tip" cx="34.2" cy="41" rx="2.3" ry="1.4" transform="rotate(10 34.2 41)"/>') + '</g></g>';
const РУЧКА = '<g class="hand">' + конечность(РУКА, '<circle class="tip" cx="35" cy="25.4" r="1.5"/>') + '</g>';
let счётчик = 0;

function значокМалыша(пол, i) {
  const класс = пол === 'f' ? 'is-girl' : пол === 'm' ? 'is-boy' : 'is-unknown';
  const id = 'fz' + (++счётчик);
  return `<svg class="hud-fetus-baby ${класс}" style="--i:${i}" viewBox="0 0 48 48" aria-hidden="true"><defs>`
    + `<radialGradient id="${id}s" cx=".4" cy=".34" r=".7"><stop offset="0" class="s0"/><stop offset=".7" class="s1"/><stop offset="1" class="s2"/></radialGradient>`
    + `<radialGradient id="${id}b" cx=".42" cy=".3" r=".75"><stop offset="0" class="b0"/><stop offset="1" class="b1"/></radialGradient></defs>`
    + `<circle class="halo" cx="24" cy="24" r="23"/><circle class="sac" cx="24" cy="24" r="21" fill="url(#${id}s)"/>`
    + `<path class="cord" d="${ПУПОВИНА}"/>`
    + `<g class="baby"><path class="body" d="${ТЕЛО}" fill="url(#${id}b)"/>${НОЖКИ}<path class="head" d="${ГОЛОВА}" fill="url(#${id}b)"/>${РУЧКА}</g>`
    + `<ellipse class="gloss" cx="15" cy="12.6" rx="7" ry="3.4" transform="rotate(-36 15 12.6)"/><circle class="rim" cx="24" cy="24" r="21"/></svg>`;
}
// Образец цвета для прогноза глаз и волос.
const ОБРАЗЦЫ = { карие: '#7a4a2a', зелёные: '#5f9a5a', серые: '#8e9aa6', голубые: '#6fa8dc', чёрные: '#1e1a1a', тёмные: '#4a3020', русые: '#a8865e', рыжие: '#c8602e', светлые: '#ecd28c' };

/**
 * кто — «user» или «char:Имя»; вСюжете — беременность уже есть в Prg;
 * полИзСюжета — пол, который модель уже написала (УЗИ было), тогда кубика нет.
 * мама/папа — тексты внешности, чтобы прикинуть глаза и волосы.
 */
// Черты родителей своими словами. Прячутся за карандашиком у «на кого похож»:
// раскрываются по нажатию, после записи сворачиваются. В полях — то, что HUD
// нашёл сам (по HUD и карточкам): поправь — и прогноз считается по-твоему.
const описатьЧерты = (тексты) => {
  const ч = узнатьЧерты(тексты);
  return [ч.глаза && `${ч.глаза} глаза`, ч.волосы && `${ч.волосы} волосы`].filter(Boolean).join(', ');
};
// То же для самого поля ввода. Переводчик страницы полей не касается, поэтому
// слова сразу на языке интерфейса; на языках из таблицы — по-английски, потому
// что узнатьЧерты понимает только русский и английский.
const чертыВПоле = (тексты) => тМодели(описатьЧерты(тексты));
// Подписи родителей по их полу. «mama» — тот, кто вынашивает: у омеги-мужчины
// (омегаверс) это «Папа». Оба одного пола — рядом имя, чтобы два «Папы» не путались.
function подписиРодителей(родители) {
  const р = родители || {};
  const роль = (пол, своя) => (пол === 'm' ? ['Папа', '♂'] : пол === 'f' ? ['Мама', '♀'] : своя);
  const м = роль(р.мама && р.мама.пол, ['Мама', '♀']);
  const п = роль(р.папа && р.папа.пол, ['Папа', '♂']);
  const имя = (кто) => String((кто && кто.имя) || '').trim();
  if (м[0] !== п[0]) return { mama: [...м, ''], papa: [...п, ''] };
  // Одного пола: оба имени известны — имена, иначе отмечаем того, кто вынашивает.
  if (имя(р.мама) && имя(р.папа)) return { mama: [...м, имя(р.мама)], papa: [...п, имя(р.папа)] };
  return { mama: [...м, английский() ? 'carrying' : 'вынашивает'], papa: [...п, ''] };
}
function панельЧерт(кто, черты, найдено, родители) {
  const своё = { mama: черты && черты.мама, papa: черты && черты.папа };
  const нашёл = { mama: чертыВПоле((найдено && найдено.мама) || []), papa: чертыВПоле((найдено && найдено.папа) || []) };
  const подписи = подписиРодителей(родители);
  const поле = (кого) => {
    const [имя, знак, чьё] = подписи[кого];
    const значение = своё[кого] || нашёл[кого] || '';
    const ч = значение ? описатьЧерты(значение) : '';
    const подпись = своё[кого]
      ? (ч ? `<small class="ok">считаю: ${ч}</small>` : '<small class="warn">не узнала цвет — например, «зелёные глаза, чёрные волосы»</small>')
      : нашёл[кого] ? '<small>нашёл сам — поправь, если не так</small>' : '<small>не нашёл — впиши</small>';
    return `<label class="trait-field"><span class="who"><i aria-hidden="true">${знак}</i>${имя}${чьё ? `<em class="whose" data-i18n-skip> · ${escapeHtml(чьё)}</em>` : ''}</span>`
      + `<input type="text" data-trait="${кого}" data-found="${escapeHtml(нашёл[кого])}" value="${escapeHtml(значение)}" placeholder="${кого === 'mama' ? 'зелёные глаза, чёрные волосы' : 'голубые глаза, светлые волосы'}" autocomplete="off" spellcheck="false">${подпись}</label>`;
  };
  const есть = своё.mama || своё.papa;
  return `<details class="hud-fetus-traits"${есть ? ' data-set="1"' : ''}><summary title="Черты родителей: глаза и волосы" aria-label="Черты родителей">`
    + `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/></svg>${есть ? '<b>свои</b>' : ''}</summary>`
    + `<div class="pane"><p class="lead">Черты родителей — по ним считается, на кого похож малыш.</p>`
    + поле('mama') + поле('papa')
    + `<div class="row"><button type="button" class="hud-fetus-btn is-on" data-hud-fetus="traits" data-kto="${escapeHtml(кто)}">Записать</button>`
    + (есть ? `<button type="button" class="hud-fetus-btn is-undo" data-hud-fetus="traits-clear" data-kto="${escapeHtml(кто)}" title="Вернуть то, что нашёл HUD">Как нашёл HUD</button>` : '')
    + `</div></div></details>`;
}

export function блокПлодов(кто, { вСюжете = false, полИзСюжета = '', мама = '', папа = '', черты = null, найдено = null, неделя = null, текстСюжета = '', родители = null } = {}) {
  const п = плодыОт(кто, { вСюжете, изСюжета: текстСюжета + ' ' + полИзСюжета });
  if (!п) return '';
  const данные = `data-kto="${escapeHtml(п.кто)}"`;
  const полы = п.полы || Array(п.число).fill('');
  const полСюжета = String(полИзСюжета || '').trim();
  const подписьПола = полСюжета
    ? `<span class="sex is-story">${старина() ? 'по приметам' : 'по УЗИ'}: <b>${escapeHtml(полСюжета)}</b></span>`
    : п.полы
      ? `<span class="sex"><b>${escapeHtml(п.словоПолов)}</b>${п.судьбаПола ? '<i class="fate-mark" title="Изменено судьбой">✦︎</i>' : ''}</span>`
      : `<button type="button" class="hud-fetus-btn is-roll" data-hud-fetus="roll" ${данные} title="Бросить кубик на пол — увидишь только ты и HUD">🎲 Узнать пол</button>`;
  // Глаза и волосы — по одному прогнозу на малыша.
  const похож = [].concat(мама, папа).some(Boolean) ? полы.map((_, i) => наследование(мама, папа, п.кто + '|' + i)).filter(Boolean) : [];
  const черта = (ч, что, вид) => ч ? `<span class="trait is-${вид}" style="--chance:${ч.шанс}%"><i style="--tone:${ОБРАЗЦЫ[ч.имя] || '#999'}"></i>${ч.имя} ${что}<small>${ч.шанс}%</small></span>` : '';
  // Черты родителей — только у беременности из сюжета: карандашик в заголовке «на кого похож».
  const правкаЧерт = вСюжете ? панельЧерт(п.кто, черты, найдено, родители) : '';
  const строкаПохож = похож.length || правкаЧерт
    ? `<div class="looks"><div class="looks-top"><small class="looks-head">на кого похож${п.число > 1 ? 'и' : ''}</small>${правкаЧерт}</div>`
      + (похож.length ? похож.map((н, i) => `<span class="looks-row">${п.число > 1 ? `<b>${i + 1}</b>` : ''}${черта(н.глаза, 'глаза', 'eye')}${черта(н.волосы, 'волосы', 'hair')}</span>`).join('') : '<small class="looks-empty">впиши черты родителей — карандаш справа</small>')
      + `</div>`
    : '';
  // Выбор судьбы: тип и сочетания пола под него.
  const кнопкаТипа = (т) => `<button type="button" class="hud-fetus-btn${т === п.тип ? ' is-on' : ''}" data-hud-fetus="type" data-val="${т}" ${данные}>${ТИПЫ_ПЛОДОВ[т].имя}</button>`;
  const кнопкаПола = (сочетание) => { const код = сочетание.join(''); const вкл = п.полы && п.полы.join('') === код;
    return `<button type="button" class="hud-fetus-btn${вкл ? ' is-on' : ''}" data-hud-fetus="sex" data-val="${код}" ${данные}>${escapeHtml(словоПолов(сочетание))}</button>`; };
  const судьба = `<details class="hud-fetus-fate"><summary>✦︎ Изменить судьбу</summary><div class="opts"><small>сколько</small><div class="row">${Object.keys(ТИПЫ_ПЛОДОВ).map(кнопкаТипа).join('')}</div>`
    + (полСюжета ? '' : `<small>пол</small><div class="row">${СОЧЕТАНИЯ[п.тип].map(кнопкаПола).join('')}</div>`) + `</div></details>`;
  const откат = (п.судьбаТипа || п.судьбаПола) ? `<button type="button" class="hud-fetus-btn is-undo" data-hud-fetus="undo" ${данные} title="Вернуть то, что выпало на кубике">↺ Откатить</button>` : '';
  const стереть = `<button type="button" class="hud-fetus-btn is-erase" data-hud-erase="pregnancy" ${данные} title="Удалить беременность из HUD">${ЗНАЧОК_КОРЗИНЫ}Убрать беременность</button>`;
  // Другие виды (Кастомизация → Блоки: Семья) — render/family-views.js.
  const вид = видСемьи('fetusView');
  if (вид !== 'classic') return видПлодов(вид, { п, полы, кто: п.кто, неделя, подписьПола, строкаПохож, acts: судьба + откат + стереть });
  return `<div class="hud-fetus${п.число > 1 ? ' is-multi' : ''}"><div class="womb-row"><div class="wombs">${полы.map(значокМалыша).join('')}</div>`
    + `<svg class="beat" viewBox="0 0 64 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 7h16l2.4-4 3.6 9 3-11 2.6 9 1.8-3H64"/></svg></div>`
    + `<div class="txt"><b class="kind">${п.имяТипа}${п.судьбаТипа ? '<i class="fate-mark" title="Изменено судьбой">✦︎</i>' : ''}</b>${п.пояснение ? `<small>${п.пояснение}</small>` : ''}${подписьПола}${строкаПохож}`
    + `<div class="acts">${судьба}${откат}${стереть}</div></div></div>`;
}
