// hud-manager/render/views-things.js
//
// Виды-предметы: вид блока — та вещь, которой он назван, и текст живёт на ней.
// Бусины и плёнка (общие воспоминания), шипы (ревность), блокнот и свиток
// (важное), кармашки и «по важности» (инвентарь), барабан (ружья Чехова),
// шкалы (секреты). Разбор данных — в render/views.js, рисунки — в
// view-props.js и view-props-art.js, оформление — css/views-things.css.

import { escapeHtml, applyTooltips, безБуквицы } from '../utils.js?v=23.91.43-species.1';
import { ико } from './view-icons.js?v=23.91.43-species.1';
import { рисунокВещи } from './view-props.js?v=23.91.43-species.1';
import { пометка, карандаш, сургуч, шишка, нажатиеХранимого } from './vid-keeps.js?v=23.91.43-species.1';
import { бусина, породаБусины, кадрПлёнки, катушка, роза, прутик, барабан, курок, дымок, гильза, замок, голос } from './view-props-art.js?v=23.91.43-species.1';

const ф = (x) => +x.toFixed(1);

// Имена внутри текста — своим цветом: слово с заглавной не в начале фразы.
// Готовый HTML режем по тегам и трогаем только текст между ними.
const ИМЯ_В_ТЕКСТЕ = /(^|[^\p{L}&#])(\p{Lu}[\p{L}\u2060'’-]*\p{Ll}[\p{L}\u2060'’-]*)/gu;
// Первое слово фразы — имя, если сразу за ним фамилия («Константин Вознесенский…»).
const ДАЛЬШЕ_ФАМИЛИЯ = /^\s+\p{Lu}\p{L}*(?:ск(?:ий|ая|ого|ой|ому|им)|[оеё]в(?:а|у|ой|ым|ы)?|ин(?:а|у|ой|ым)?|енко|ич|ян)(?!\p{L})/u;
function сИменами(html) {
  let начало = true;
  return String(html).split(/(<[^>]*>)/).map((кусок, i) => {
    if (i % 2) return кусок;
    const out = кусок.replace(ИМЯ_В_ТЕКСТЕ, (всё, до, слово, где) => {
      const раньше = кусок.slice(0, где) + до;
      const первое = раньше.trim() ? /[.!?…:]\s*[«"„(]*\s*$/.test(раньше) : начало;
      return первое && !ДАЛЬШЕ_ФАМИЛИЯ.test(кусок.slice(где + всё.length)) ? всё : `${до}<b class="nm">${слово}</b>`;
    });
    if (кусок.trim()) начало = false;
    return out;
  }).join('');
}
const текстПункта = (п) => `<span class="hud-lore-text${безБуквицы(п.текст)}">${сИменами(applyTooltips(String(п.текст)))}</span>`;
// По сколько штук в ряду: не больше «по», последний ряд не остаётся с одной.
function рядами(список, по) {
  const рядов = Math.ceil(список.length / по), out = [];
  for (let i = 0, k = 0; k < рядов; k++) { const n = Math.ceil((список.length - i) / (рядов - k)); out.push(список.slice(i, i + n)); i += n; }
  return out;
}

/* --- Бусины -------------------------------------------------------------------- */

// Нить провисает дугой от застёжки к кисти. Единица — 1/480 ширины нити.
const НИТЬ = 480, дуга = (x, провис) => 20 + провис * 4 * (x / НИТЬ) * (1 - x / НИТЬ);
function нить(n, первая, последняя, провис) {
  const центры = Array.from({ length: n }, (_, i) => (i + .5) * НИТЬ / n);
  const путь = Array.from({ length: 41 }, (_, i) => `${i * 12} ${ф(дуга(i * 12, провис))}`).join('L');
  let мелкие = '', i = 0;
  for (let x = 22; x < НИТЬ - 18; i++) {
    const крупная = i % 4 === 2, r = крупная ? 6.2 : 3.7, c = центры.find(c => Math.abs(c - x) < 36 + r);
    if (c !== undefined) { x = c + 36 + r + .1; i = 0; continue; }
    мелкие += `<circle class="${крупная ? 'gl' : 'gd'}" cx="${ф(x)}" cy="${ф(дуга(x, провис))}" r="${r}"/><circle cx="${ф(x - r * .3)}" cy="${ф(дуга(x, провис) - r * .35)}" r="${ф(r * .3)}" fill="#fff" opacity=".85"/>`;
    x += r + (i % 4 === 1 || крупная ? 5.4 : 4.2);
  }
  return `<svg class="cord" viewBox="0 0 ${НИТЬ} 130" aria-hidden="true"><path class="thread" d="M${путь}"/>${мелкие}`
    + (первая ? `<g class="clasp"><circle cx="8" cy="16" r="6"/><path d="M12 17h9v6h-9Z"/></g>` : `<circle class="knot" cx="6" cy="22" r="4.5"/>`)
    + (последняя ? `<g class="tassel"><circle class="gd" cx="472" cy="22" r="6"/><path class="cap" d="M466 28h12l2 9h-16Z"/><path class="silk" d="M464.500 37h15l2.500 34-3-3-2 5-3-4-2.500 5-2.500-5-3 4-2-5-3 3Z"/><path class="fold" d="M468 39l-1.500 28M472 39v30M476 39l1.500 28"/></g>` : `<circle class="knot" cx="474" cy="22" r="4.5"/>`) + '</svg>';
}
export function видБусины(все) {
  const породы = все.map((_, k) => породаБусины(k)), ряды = рядами(все, 3);
  let i = 0;
  return `<div class="hud-v hud-v-mem hud-ob-beads">${ряды.map((р, k) => {
    const n = р.length, провис = n === 1 ? 44 : 58, старт = i + 1;
    return `<div class="strand" style="--n:${n}">${нить(n, k === 0, k === ряды.length - 1, провис)}<ol start="${старт}">${р.map((п, j) =>
      `<li class="hud-lore-item is-${породы[i]}" style="--y:${ф(дуга((j + .5) * НИТЬ / n, провис))};--i:${i++}"><button type="button" class="bead" data-ob-lit aria-pressed="false" aria-label="Зажечь бусину">${бусина(породы[i - 1])}</button><span class="plate"><i class="eyelet" aria-hidden="true"></i>${текстПункта(п)}${п.кнопка}</span></li>`).join('')}</ol></div>`;
  }).join('')}</div>`;
}

/* --- Плёнка -------------------------------------------------------------------- */

const ракорд = (n) => `<span class="leader" aria-hidden="true"><svg viewBox="0 0 120 100"><path d="M0 50h120M60 0v100"/><circle cx="60" cy="50" r="40"/><circle cx="60" cy="50" r="34"/><path class="sweep" d="M60 50V6A44 44 0 0 1 104 50Z"/><text x="60" y="66">${n}</text></svg></span>`;
export function видПлёнки(все) {
  const куски = все.length < 3 ? [все] : [все.slice(0, 2), ...рядами(все.slice(2), 2)];
  let i = 0;
  return `<div class="hud-v hud-v-mem hud-ob-film">${куски.map((р, k) => `${k ? '<i class="back" aria-hidden="true"></i>' : ''}<div class="run${k ? '' : ' is-first'}${k === куски.length - 1 ? ' is-last' : ''}">${k ? '' : катушка()}<ol class="tape" start="${i + 1}">${р.map(п => {
    const ход = i++;
    return `<li class="frame hud-lore-item" style="--i:${ход}"><span class="shot">${кадрПлёнки(ход)}<i class="beam" aria-hidden="true"></i>${текстПункта(п)}</span><button type="button" class="no" data-ob-lit aria-pressed="false" aria-label="Осветить кадр ${ход + 1}">${String(ход + 1).padStart(2, '0')}<small>A ▸</small></button>${п.кнопка}</li>`;
  }).join('')}${k && р.length === 1 ? `<li class="tail" aria-hidden="true">${ракорд(все.length)}</li>` : ''}</ol></div>`).join('')}</div>`;
}

/* --- Шипы ----------------------------------------------------------------------- */

/** шапка: { кого, соперник } — готовые «лицо + имя»; слово — сила ревности словом. */
export function видШипов({ сила, деталь, кого, соперник, слово }) {
  const шипы = Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 14 18" class="${i < сила ? 'is-on' : ''}"><path d="M1 17Q5 10 3 1Q12 7 13 17Q7 14 1 17Z"/></svg>`).join('');
  return `<div class="hud-v hud-v-jeal hud-ob-thorns s${сила}"><div class="hud-ob-in"><div class="art">${роза(сила)}</div>`
    + `<div class="lead"><span class="word">${escapeHtml(слово)}</span><span class="pricks" aria-hidden="true">${шипы}</span></div>`
    + (соперник ? `<div class="pair${кого ? '' : ' is-one'}">${кого ? `<span class="who">${кого}</span>` : ''}${прутик()}<span class="who is-rival">${соперник}</span></div>` : '')
    + (деталь ? `<p>${сИменами(applyTooltips(деталь))}</p>` : '') + '</div></div>';
}

/* --- Блокнот и свиток -------------------------------------------------------------- */

// Росчерк ручкой под записью: у соседних записей штрих и цвет чернил разные. .gl — блик, бежит по штриху под мышью.
const РОСЧЕРКИ = [
  'M3 8Q10 1 18 8T33 8T48 8T63 8T78 8T93 8T108 8T123 8Q131 3 142 7C158 11 178 9 197 5',
  'M3 5C50 1 120 8 197 3M24 11C70 8 120 13 166 9',
  'M3 9C14 9 24 3 20 2S13 11 27 10S46 3 42 2S35 11 49 10S68 3 64 2S57 11 71 10S90 3 86 2S79 11 93 10C120 12 160 5 197 8',
  'M3 8C30 4 58 10 84 7M116 7C142 10 170 4 197 7M100 1.5V12.5M95 4L105 10M105 4L95 10',
  'M5 4C70 1 130 3 194 4C130 5 76 6 30 9C80 8 120 8 158 11',
  'M3 7H15M23 7H35M43 7H55M63 7H75M83 7H95M103 7H115M123 7C146 7 164 12 173 7S160 0 163 6S184 12 197 4',
];
const росчерк = (i) => `<svg class="sep" viewBox="0 0 200 14" aria-hidden="true"><path pathLength="100" d="${РОСЧЕРКИ[i % 6]}"/><path class="gl" pathLength="100" d="${РОСЧЕРКИ[i % 6]}"/></svg>`;
export function видБлокнота(все) {
  return `<div class="hud-v hud-v-imp hud-ob-note vk"><div class="board"><i class="under" aria-hidden="true"></i><div class="sheet"><i class="coil" aria-hidden="true"></i><ol class="hud-ob-lines">${все.map((п, i) =>
    `<li class="hud-lore-item pc${i % 5}"><span class="num">${i + 1}${пометка(i, п.текст)}</span><span class="ink">${текстПункта(п)}</span>${п.кнопка}${росчерк(i)}</li>`).join('')}</ol><i class="curl" aria-hidden="true"></i></div></div>${карандаш()}</div>`;
}
// Каждый параграф начинается буквицей (::first-letter), номер стоит в разрыве росчерка, внизу сургуч в цвет темы.
export function видСвитка(все) {
  const валик = (класс) => `<div class="rod${класс}" aria-hidden="true">${шишка()}<i></i>${шишка()}</div>`;
  return `<div class="hud-v hud-v-imp hud-ob-scroll vk">${валик('')}<div class="skin"><ol>${все.map((п, i) => `<li class="hud-lore-item"><span class="par"><small>§</small>${i + 1}</span>${текстПункта(п)}${п.кнопка}</li>`).join('')}</ol></div>${валик(' is-b')}<div class="seal" aria-hidden="true">${сургуч()}</div></div>`;
}

/* --- Инвентарь: кармашки и «по важности» --------------------------------------------- */

const имяВещи = (в) => `<b>${escapeHtml(в.имя)}</b>${в.кол ? `<em class="qty">×${escapeHtml(в.кол)}</em>` : ''}`;
const подсказка = (в) => `${escapeHtml(в.имя)}${в.текст ? ': ' + escapeHtml(в.текст) : ''}`;
/** Полотно-органайзер: у каждой вещи свой кармашек, группы сворачиваются нажатием на нашивку. группы: [[имя, значок, вещи]]. */
export function видКармашков(группы) {
  // Группы раскладываем по полкам так, чтобы вещей на полке было поровну (до пяти).
  const вес = (г) => Math.min(4, Math.max(1, г[2].length)), всего = группы.reduce((a, г) => a + вес(г), 0), полок = Math.ceil(всего / 4), цель = всего / полок;
  const полки = [[]]; let сумма = 0;
  for (const г of группы) { const w = вес(г), п = полки.at(-1), тут = п.reduce((a, x) => a + вес(x), 0); if (п.length && (тут + w > 5 || (сумма >= цель * полки.length - .01 && полки.length < полок))) полки.push([]); полки.at(-1).push(г); сумма += w; }
  return `<div class="hud-v hud-v-inv hud-ob-pockets"><div class="cloth"><i class="loop" aria-hidden="true"></i><i class="loop" aria-hidden="true"></i>${полки.map(п => `<div class="tier${п.length > 3 ? ' is-tight' : ''}">${п.map(([имя, , вещи]) =>
    `<details class="group" open style="--w:${вес([0, 0, вещи])}"><summary><span class="tag">${escapeHtml(имя)}${вещи.length > 1 ? `<wbr><em>${вещи.length}</em>` : ''}</span><span class="brief">${вещи.map(в => escapeHtml(в.имя)).join(', ')}</span></summary>`
    + `<ul>${вещи.map((в, i) => `<li style="--i:${i}" title="${подсказка(в)}"><i class="pic" aria-hidden="true">${рисунокВещи(в.имя, в.значок, в.текст)}</i><span class="pill"><span class="nm">${имяВещи(в)}</span>${в.текст ? `<small>${escapeHtml(в.текст)}</small>` : ''}</span></li>`).join('')}</ul></details>`).join('')}</div>`).join('')}</div></div>`;
}
/** Витрина: главная вещь под светом, две следующие на полке, прочее — в лотке. */
export function видВажности(по) {
  const вещь = (в, место, класс) => `<div class="${класс}" title="${подсказка(в)}"><span class="show">${место ? `<i class="rank">${место}</i>` : ''}${рисунокВещи(в.имя, в.значок, в.текст)}</span><span class="label"><span class="nm">${имяВещи(в)}</span>${в.текст ? `<small>${escapeHtml(в.текст)}</small>` : ''}</span></div>`;
  const [первая, ...ещё] = по, полка = ещё.slice(0, 2), лоток = ещё.slice(2);
  return `<div class="hud-v hud-v-inv hud-ob-case${ещё.length ? '' : ' is-solo'}${лоток.length ? '' : ' is-few'}${лоток.length > 3 ? ' is-many' : ''}"><div class="hud-ob-in">${вещь(первая, 1, 'star')}${полка.length ? `<div class="shelf">${полка.map((в, i) => вещь(в, i + 2, 'item')).join('')}</div>` : ''}${лоток.length ? `<div class="tray">${лоток.map(в => вещь(в, 0, 'bit')).join('')}</div>` : ''}</div></div>`;
}

/* --- Барабан --------------------------------------------------------------------------- */

export function видБарабана(все) {
  const n = Math.max(6, все.length), выбран = Math.max(0, все.findIndex(р => р.ключ === 'building'));
  const гнёзда = Array.from({ length: n }, (_, i) => все[i] ? { ключ: все[i].ключ, номер: i + 1 } : { ключ: '', номер: 0 });
  return `<div class="hud-v hud-ob-cyl is-${все[выбран].ключ}" data-n="${n}" style="--turn:${ф(-выбран * 360 / n)}deg"><div class="hud-ob-in"><div class="gun">${курок()}${барабан(гнёзда)}${дымок()}</div>`
    + `<ol class="hud-ob-rounds">${все.map((р, i) => `<li class="is-${р.ключ}${i === выбран ? ' is-top' : ''}" data-ob-round="${i}" data-state="${р.ключ}"><button type="button" class="shell" aria-label="Повернуть барабан к патрону ${i + 1}" aria-pressed="${i === выбран}">${гильза(р.ключ, i + 1)}</button><div class="body"><p>${сИменами(applyTooltips(р.завязка))}</p><span class="foot">${р.кто ? `<small>${escapeHtml(р.кто)}</small>` : ''}<em>${escapeHtml(р.текст)}</em></span>${р.метки || ''}${р.кнопка || ''}</div></li>`).join('')}</ol></div></div>`;
}

/* --- Секреты: шкалы ----------------------------------------------------------------------- */

/** секреты: [{ уровень 1–3, огласка 0–3, тайна, кто, гриф, статус, счёт }] — строки уже готовы. */
export function видШкалСекретов(секреты) {
  const волны = (n) => `<svg class="waves" viewBox="0 0 96 60" aria-hidden="true">${[0, 1, 2, 3].map(i => { const r = 14 + i * 20; return `<path class="${i < n ? 'is-on' : ''}" style="--i:${i}" d="M${ф(2 + r * .8)} ${ф(30 - r * .42)}Q${ф(8 + r * 1.06)} 30 ${ф(2 + r * .8)} ${ф(30 + r * .42)}"/>`; }).join('')}</svg>`;
  return `<div class="hud-v hud-ob-secrets">${секреты.map(с => `<article class="hud-ob-secret l${с.уровень} o${с.огласка}"${с.где || ''}><div class="fact">${с.тайна}</div>`
    + `<div class="gauges"><div class="gauge is-lock"><h6>гриф</h6><div class="locks" aria-hidden="true">${[1, 2, 3].map(i => замок(i <= с.уровень)).join('')}</div><strong>${escapeHtml(с.гриф)}</strong></div>`
    + `<div class="gauge is-voice"><h6>огласка</h6><div class="sound" aria-hidden="true">${голос(с.огласка)}${волны(с.огласка === 3 ? 4 : с.огласка)}</div><strong>${escapeHtml(с.статус)}${с.счёт ? `<span class="count">${ико('eye')}${escapeHtml(с.счёт)}</span>` : ''}</strong></div></div>${с.кто}</article>`).join('')}</div>`;
}

/* --- Нажатия --------------------------------------------------------------------------------- */

/**
 * Нажатие внутри видов-предметов (events.js): пункт барабана подводит свою
 * камору под курок, бусина и кадр загораются. true — нажатие обработано.
 */
export function действиеПредметов(e) {
  const узел = e.target && e.target.closest ? e.target : null;
  if (!узел || узел.closest('.hud-remember, a, .hud-help-mark')) return false;
  // Выключатель вывески и печать с ручкой («Статус»).
  if (нажатиеХранимого(узел)) return true;
  // Медальон: длинное описание сложено до пяти строк, нажатие раскрывает.
  const описание = узел.closest('.hud-rl-lk [data-rl-more]');
  if (описание) { описание.setAttribute('aria-expanded', String(описание.classList.toggle('is-full'))); return true; }
  const пункт = узел.closest('.hud-ob-cyl [data-ob-round]');
  if (пункт) {
    const вид = пункт.closest('.hud-ob-cyl'), n = Number(вид.dataset.n) || 6, шаг = 360 / n;
    const сейчас = parseFloat(вид.style.getPropertyValue('--turn')) || 0, надо = -Number(пункт.dataset.obRound) * шаг;
    // Кратчайшим путём: разница — в пределах полуоборота.
    const ход = ((надо - сейчас) % 360 + 540) % 360 - 180;
    вид.style.setProperty('--turn', ф(сейчас + ход) + 'deg');
    вид.classList.remove('is-open', 'is-building', 'is-fired');
    вид.classList.add('is-' + пункт.dataset.state);
    вид.querySelectorAll('[data-ob-round]').forEach(п => { const да = п === пункт; п.classList.toggle('is-top', да); п.querySelector('.shell')?.setAttribute('aria-pressed', String(да)); });
    return true;
  }
  const огонёк = узел.closest('.hud-ob-beads li, .hud-ob-film .frame');
  if (огонёк) {
    const вид = огонёк.closest('.hud-v'), да = огонёк.classList.contains('is-lift');   // подняли — светится (lift.js)
    вид.querySelectorAll('.is-lit').forEach(x => { x.classList.remove('is-lit'); x.querySelector('[data-ob-lit]')?.setAttribute('aria-pressed', 'false'); });
    огонёк.classList.toggle('is-lit', да);
    огонёк.querySelector('[data-ob-lit]')?.setAttribute('aria-pressed', String(да));
    return true;
  }
  return false;
}
