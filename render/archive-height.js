// hud-manager/render/archive-height.js
//
// Вкладка архива «Рост»: люди чата у одной стены с линейкой, чтобы разница в
// росте была видна глазами. Фигурки нарочно одинаковые и простые — сравнивается
// только рост; кто есть кто, говорит пилюля с именем под ногами.
//
// Нажали на фигурку — сравниваем с этим человеком: от его макушки через всю
// стену идёт пунктир, у остальных — разница. Кого поставить, выбирают ниже.
// Счёт и хранение — heights.js.
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { escapeHtml } from '../utils.js?v=23.91.42-species.1';
import { английский } from '../i18n.js?v=23.91.42-species.1';
import { подтянутьЛор } from './canon.js?v=23.91.42-species.1';
import { людиРоста, выбранныеРоста, эталонРоста, докудаДостаёт, шкалаРоста, ростИзВвода,
  вписатьРост, запомнитьВыбор, запомнитьЭталон, запомнитьПорядок, порядокЛинейки } from '../heights.js?v=23.91.42-species.1';
// Порции и «Ещё» — общие с остальными вкладками (цикл импорта: зовутся только при показе).
import { порцией } from './archive.js?v=23.91.42-species.1';

const L = (ru, en) => (английский() ? en : ru);
const ЦВЕТА = ['pink', 'blue', 'amber', 'green', 'violet', 'orange', 'teal', 'red'];
// Человечек — простая пиктограмма, одна на всех: круглая голова отдельно, под ней тело со скруглёнными плечами,
// руки и ноги — ровные столбики. 42×120, макушка — ровно верхний край, ступни — нижний.
// Ниже 150 см голова понемногу крупнее, ноги короче: к 90 см выходит малыш.
function фигура(см) {
  const малыш = Math.max(0, Math.min(1, (150 - см) / 60));
  const m = (a, b) => a + (b - a) * малыш, n = (x) => String(Math.round(x * 100) / 100);
  const r = m(9.6, 12.2), верх = 2 * r + m(2.9, 2.6), плечо = m(10.5, 9.5), пах = m(69, 75), кисть = m(70, 74), мышка = верх + m(13.5, 12.5);
  const Л = m(1, 2.5), П = 42 - Л, рука = m(7.2, 7), щель = 1.9, нога = (П - Л - 2 * (рука + щель) - 2.6) / 2;
  const дуга = (R, вых, x, y) => `A${n(R)} ${n(R)} 0 0 ${вых} ${n(x)} ${n(y)}`;
  // По часовой стрелке от левого плеча: выпуклое — 1, вырезы под мышкой и между ног — 0.
  const тело = `M${n(Л)} ${n(верх + плечо)}` + дуга(плечо, 1, Л + плечо, верх) + `H${n(П - плечо)}` + дуга(плечо, 1, П, верх + плечо)
    + `V${n(кисть - рука / 2)}` + дуга(рука / 2, 1, П - рука, кисть - рука / 2) + `V${n(мышка + щель / 2)}` + дуга(щель / 2, 0, П - рука - щель, мышка + щель / 2)
    + `V${n(120 - нога / 2)}` + дуга(нога / 2, 1, 22.3, 120 - нога / 2) + `V${n(пах + 1.3)}` + дуга(1.3, 0, 19.7, пах + 1.3)
    + `V${n(120 - нога / 2)}` + дуга(нога / 2, 1, Л + рука + щель, 120 - нога / 2) + `V${n(мышка + щель / 2)}` + дуга(щель / 2, 0, Л + рука, мышка + щель / 2)
    + `V${n(кисть - рука / 2)}` + дуга(рука / 2, 1, Л, кисть - рука / 2) + 'Z';
  return `<svg class="fig" viewBox="0 0 42 120" aria-hidden="true" focusable="false"><circle cx="21" cy="${n(r)}" r="${n(r)}"/><path d="${тело}"/></svg>`;
}

// До десятых — только если их вписали.
const ч = (n) => String(Math.round(n * 10) / 10).replace('.', английский() ? '.' : ',');
// Рост посчитан по возрасту, а не назван в чате.
const примерно = (л) => (л.откуда === 'grown' || л.откуда === 'age' ? '≈\u00a0' : '');
// Возраст ребёнка коротко. Взрослым он здесь ни к чему.
function возраст(д) {
  if (д === null) return '';
  const г = Math.floor(д / 365), м = Math.floor((д - г * 365) / 30.4);
  if (!г && !м) return L(`${д} дн.`, `${д} d`);
  const годы = г % 10 === 1 && г % 100 !== 11 ? L(`${г} год`, `${г} yr`) : г % 10 > 1 && г % 10 < 5 && (г % 100 < 10 || г % 100 > 20) ? L(`${г} года`, `${г} yr`) : L(`${г} лет`, `${г} yr`);
  return [г && годы, м && г < 6 && L(`${м} мес.`, `${м} mo`)].filter(Boolean).join(' ');
}
const футы = (см) => { const д = Math.round(см / 2.54); return `${Math.floor(д / 12)}′${д % 12}″`; };
// В английском интерфейсе рядом с сантиметрами — футы: там рост меряют ими.
const ростСловами = (см) => (английский() ? `${ч(см)} cm (${футы(см)})` : `${ч(см)} см`);
const ОТКУДА = {
  hand: () => L('вписан вами', 'entered by you'),
  weight: () => L('из «Веса и роста»', 'from “Weight & height”'),
  hud: (л) => (л.малыш ? L('из «Детской»', 'from the nursery') : L('из HUD', 'from the HUD')),
  grown: () => L('с последнего измерения прибавлено по возрасту', 'has grown since the last measurement, added by age'),
  age: () => L('рост не назван — средний для возраста', 'not stated — the average for the age'),
  canon: (л) => (л.вы ? L('из персоны', 'from your persona') : L('из карточки или лорбука', 'from the card or lorebook')),
};
// Фразы целиком: у других языков своя таблица, и собирать их из кусков нельзя.
const ДОКУДА = {
  'до макушки': () => L('почти вровень', 'almost level'),
  'до лба': () => L('достаёт до лба', 'comes up to the forehead'),
  'до глаз': () => L('достаёт до глаз', 'comes up to the eyes'),
  'до носа': () => L('достаёт до носа', 'comes up to the nose'),
  'до губ': () => L('достаёт до губ', 'comes up to the lips'),
  'до подбородка': () => L('достаёт до подбородка', 'comes up to the chin'),
  'до плеча': () => L('достаёт до плеча', 'comes up to the shoulder'),
  'до груди': () => L('достаёт до груди', 'comes up to the chest'),
  'до рёбер': () => L('достаёт до рёбер', 'comes up to the ribs'),
  'до пояса': () => L('достаёт до пояса', 'comes up to the waist'),
  'до бедра': () => L('достаёт до бедра', 'comes up to the thigh'),
  'до колена': () => L('достаёт до колена', 'comes up to the knee'),
  'до голени': () => L('достаёт до голени', 'comes up to the shin'),
  'до щиколотки': () => L('достаёт до щиколотки', 'comes up to the ankle'),
};

// Что на экране: люди последнего показа (кнопки знают только номер), кого правят, кто шевелится.
let люди = [], правим = null, живой = null, шириной = 0;
// Рост из карточек и лорбуков: читаем раз на отчёт, а не на каждое нажатие.
let канон = new Map(), чейКанон = null;
// Недописанное в полях: у кого роста нет, поля открыты все сразу, и перерисовка их не стирает.
let черновики = new Map();

/** Сколько фигурок встаёт в ряд при такой ширине. */
export const вРяду = (ширина) => Math.max(2, Math.floor((ширина - 46) / 74));

const имяHTML = (имя) => `<span data-i18n-skip>${escapeHtml(имя)}</span>`;
function разница(л, э) {
  const д = Math.round((л.см - э.см) * 10) / 10;
  if (!д) return { знак: '', фраза: `<span>${L('одного роста', 'same height')}</span>` };
  const n = ч(Math.abs(д));
  const докуда = докудаДостаёт(Math.min(л.см, э.см), Math.max(л.см, э.см));
  // «Мари достаёт до глаз» — имя нужно, только когда ниже тот, с кем сравниваем.
  const кто = д > 0 && докуда !== 'до макушки' ? имяHTML(э.имя) + ' ' : '';
  return { знак: (д > 0 ? '+' : '−') + n,
    фраза: `<span>${д > 0 ? L(`выше на ${n} см`, `${n} cm taller`) : L(`ниже на ${n} см`, `${n} cm shorter`)}</span> · ${кто}<span>${ДОКУДА[докуда]()}</span>` };
}

const номер = (л) => люди.indexOf(л);
// Длинному слову подсказываем слоги: в узком столбце оно перенесётся с дефисом, а не порвётся где попало.
const слогами = (имя) => имя.replace(/[\p{L}]{9,}/gu, с => с.replace(/(?<=\p{L})([аеёиоуыэюяaeiouy])(?=[бвгджзклмнпрстфхцчшщbcdfghjklmnpqrstvwxz][аеёиоуыэюяaeiouy]\p{L})/giu, '$1\u00ad'));
const пилюля = (л, э) => `<span class="hud-hgt-name k-${л.цвет}${л === э ? ' is-ref' : ''}">${имяHTML(слогами(л.имя))}${л.вы ? ` <small>${L('вы', 'you')}</small>` : ''}</span>`;
const форма = (л) => `<form class="hud-hgt-form" data-hgt-form="${номер(л)}" novalidate>
  <label><span>${escapeHtml(L('Рост', 'Height'))}</span><input type="text" name="cm" autocomplete="off" value="${escapeHtml(черновики.get(л.имя) ?? (л.см === null ? '' : ч(л.см)))}" aria-label="${escapeHtml(L(`Рост: ${л.имя}`, `Height: ${л.имя}`))}"></label>
  <button type="submit" class="hud-hgt-btn is-main">${L('Вписать', 'Save')}</button>
  ${л.откуда === 'hand' ? `<button type="button" class="hud-hgt-btn" data-hgt-back="${номер(л)}">${L('Вернуть как было', 'Undo my value')}</button>` : ''}
  <small>${L('Можно так: 172, 1,72 м или 5′8″', 'Like this: 172, 1.72 m or 5′8″')}</small></form>`;

function стена(ряд, э, шкала) {
  const доля = (см) => (см / шкала.верх * 100).toFixed(2) + '%';
  const деления = [];
  for (let n = 0; n <= шкала.верх; n += шкала.шаг) деления.push(`<i style="--y:${доля(n)}"><b>${n}</b></i>`);
  return `<div class="hud-hgt-row"><div class="hud-hgt-wall" style="--step:${доля(шкала.шаг)};--ref:${доля(э.см)};--rc:var(--hud-k-${э.цвет})"><div class="hud-hgt-rule" aria-hidden="true">${деления.join('')}</div>
    ${ряд.map(л => {
    const я = л === э, р = я ? null : разница(л, э);
    // Пунктир прошёл бы прямо по числу над головой — в этом столбце он расступается.
    const поЧислу = э.см > л.см && (э.см - л.см) / шкала.верх < .13;
    return `<button type="button" class="hud-hgt-p k-${л.цвет}${я ? ' is-ref' : ''}${поЧислу ? ' is-gap' : ''}${живой === л.имя ? ' fx-hold fx-tap' : ''}" data-hgt-ref="${номер(л)}" aria-pressed="${я}" aria-label="${escapeHtml(`${л.имя}, ${примерно(л)}${ростСловами(л.см)}${р && р.знак ? ', ' + р.знак : ''}. ${я ? L('Сравниваем с этим ростом', 'Everyone is compared with this height') : L('Сравнить всех с этим ростом', 'Compare everyone with this height')}`)}" style="--y:${доля(л.см)}" title="${escapeHtml(я ? L('Сравниваем с этим ростом', 'Everyone is compared with this height') : L(`Сравнить всех с: ${л.имя}`, `Compare everyone with: ${л.имя}`))}">
      <span class="up"><span class="cm"><b>${примерно(л).trim()}${ч(л.см)}</b>${р && р.знак ? `<small>${р.знак}</small>` : ''}</span><span class="bar" aria-hidden="true"></span></span>${фигура(л.см)}
    </button>`;
  }).join('')}</div>
    <div class="hud-hgt-names">${ряд.map(л => пилюля(л, э)).join('')}</div></div>`;
}

export function вкладкаРоста(отчёт, поиск = '', ширина = 700) {
  шириной = ширина;
  if (отчёт !== чейКанон) { канон = new Map(); чейКанон = отчёт; правим = живой = null; черновики = new Map(); }
  люди = людиРоста(отчёт, канон);
  const выбраны = выбранныеРоста(люди);
  const стоят = выбраны.filter(л => л.см !== null);
  const без = выбраны.filter(л => л.см === null);
  выбраны.forEach((л, i) => { л.цвет = ЦВЕТА[i % ЦВЕТА.length]; });
  const э = эталонРоста(стоят);
  const поРосту = порядокЛинейки() !== 'pick';
  const порядок = поРосту ? [...стоят].sort((а, б) => б.см - а.см) : стоят;

  let стены = '';
  if (э) {
    const шкала = шкалаРоста(Math.max(...стоят.map(л => л.см)));
    const n = вРяду(ширина), рядов = Math.ceil(порядок.length / n), по = Math.ceil(порядок.length / рядов);
    for (let i = 0; i < порядок.length; i += по) стены += стена(порядок.slice(i, i + по), э, шкала);
  } else стены = `<div class="hud-arc-empty">${L('У стены пока никого. Выберите людей ниже — или впишите рост тем, у кого он не указан.', 'Nobody is standing here yet. Pick people below, or enter a height for those who have none.')}</div>`;

  const верх = стоят.length > 1 ? `<div class="hud-hgt-top"><div class="hud-arc-filter" role="group" aria-label="${L('Порядок', 'Order')}">${[['', L('По росту', 'By height')], ['pick', L('Как добавлены', 'As added')]].map(([id, подпись]) =>
    `<button type="button" class="${(id === 'pick') !== поРосту ? 'is-on' : ''}" aria-pressed="${(id === 'pick') !== поРосту}" data-hgt-sort="${id}"><span>${подпись}</span></button>`).join('')}</div>
    <small>${L('Нажмите на фигурку, чтобы сравнивать с ней', 'Tap a figure to compare with it')}</small></div>` : '';

  // Без роста — первыми: там от игрока ждут число.
  const строки = [...без, ...порядок].map(л => {
    const своя = правим === л.имя || л.см === null;
    return `<li class="k-${л.цвет}"><div class="l">${пилюля(л, э)}
      <span class="t">${л.см === null ? `<b>${L('рост не указан', 'height unknown')}</b>` : `<b>${примерно(л)}${ростСловами(л.см)}</b><span>${л === э ? L('с этим ростом сравниваем', 'everyone is compared with this') : разница(л, э).фраза}</span><small>${[возраст(л.дней), ОТКУДА[л.откуда] ? ОТКУДА[л.откуда](л) : ''].filter(Boolean).join(' · ')}</small>`}</span>
      ${л.см === null ? '' : `<button type="button" class="hud-hgt-btn is-ico" data-hgt-edit="${номер(л)}" aria-expanded="${своя}" aria-label="${escapeHtml(L(`Поправить рост: ${л.имя}`, `Edit height: ${л.имя}`))}" title="${L('Поправить рост', 'Edit height')}">✎</button>`}</div>${своя ? форма(л) : ''}</li>`;
  });

  const видно = люди.filter(л => !поиск || л.имя.toLowerCase().includes(поиск));
  const чипы = видно.map(л => {
    const стоит = выбраны.includes(л);
    return `<button type="button" class="hud-hgt-chip${стоит ? ` is-on k-${л.цвет}` : ''}" aria-pressed="${стоит}" data-hgt-pick="${номер(л)}"><i aria-hidden="true">${стоит ? '✓' : '+'}</i>${имяHTML(л.имя)}${л.вы ? `<small>${L('вы', 'you')}</small>` : ''}${л.см === null ? '' : `<small>${примерно(л)}${ч(л.см)}</small>`}</button>`;
  });
  // Прочитан не весь чат — тех, кто был только раньше, здесь нет.
  const { from = 0, to, chatLength } = отчёт.range || {};
  const частьЧата = Number(from) > 0 || Number(to) < Number(chatLength) - 1;
  const всеСтоят = выбраны.length === люди.length;
  return `<div class="hud-hgt">${верх}${стены}
    <section class="hud-hgt-pick"><h4>${L('Кто у стены', 'Who stands here')} <small>${выбраны.length} ${L('из', 'of')} ${люди.length}</small></h4>
      <div class="all">${всеСтоят ? '' : `<button type="button" class="hud-hgt-btn" data-hgt-all="1">${L('Поставить всех', 'Add everyone')}</button>`}${выбраны.length ? `<button type="button" class="hud-hgt-btn" data-hgt-all="0">${L('Убрать всех', 'Clear')}</button>` : ''}</div>
      <div class="hud-hgt-chips">${чипы.length ? порцией('heights-pick', чипы) : `<div class="hud-arc-empty">${L('По запросу никого не нашлось', 'Nobody matches the search')}</div>`}</div>${частьЧата ? `
      <small class="note">${L('Кого-то не хватает? Архив прочитал не весь чат — нажмите вверху «весь чат», потом «Анализировать».', 'Someone missing? The archive has not read the whole chat. Press “the whole chat” at the top, then “Analyze”.')}</small>` : ''}
    </section>${строки.length ? `<ul class="hud-hgt-list">${порцией('heights', строки)}</ul>` : ''}</div>`;
}

/** Нажатия вкладки. показать(прокрутка) — перерисовать её, открыта() — она ли сейчас на экране. */
export function слушатьРост(тело, показать, открыта) {
  // Перерисовка не должна терять место: прокрутка и кнопка под клавиатурой — те же.
  // фокус — что искать; функция — если номера людей после перерисовки другие.
  const заново = (фокус) => {
    показать(тело.scrollTop);
    if (typeof фокус === 'function') фокус = фокус();
    const эл = фокус && тело.querySelector(фокус);
    if (эл) эл.focus({ preventScroll: true });
  };
  const правка = (имя) => () => { const n = люди.findIndex(л => л.имя === имя); return n < 0 ? '' : `[data-hgt-edit="${n}"], [data-hgt-form="${n}"] input`; };
  const вписать = (л, см) => вписатьРост(л.имя, см, люди.map(x => x.имя));
  let касание = false;
  тело.addEventListener('pointerdown', (e) => { касание = e.pointerType !== '' && e.pointerType !== 'mouse'; }, { passive: true });
  // Мышь ушла — движение замирает на месте, а не прыгает к началу.
  тело.addEventListener('pointerover', (e) => {
    const ф = e.pointerType === 'mouse' && e.target.closest('.hud-hgt-p');
    if (ф) ф.classList.add('fx-hold');
  }, { passive: true });
  тело.addEventListener('click', (e) => {
    const к = e.target.closest('[data-hgt-ref], [data-hgt-sort], [data-hgt-edit], [data-hgt-back], [data-hgt-pick], [data-hgt-all]');
    if (!к) return;
    const д = к.dataset;
    if ('hgtRef' in д) {
      const л = люди[д.hgtRef];
      if (!л) return;
      // Касание включает фигурку, второе — останавливает там, где она была.
      if (к.getAttribute('aria-pressed') === 'true') {
        if (касание) { к.classList.add('fx-hold'); живой = к.classList.toggle('fx-tap') ? л.имя : null; }
        return;
      }
      живой = касание ? л.имя : null;
      запомнитьЭталон(л.имя);
      заново(`[data-hgt-ref="${д.hgtRef}"]`);
      return;
    }
    if ('hgtSort' in д) { запомнитьПорядок(д.hgtSort); заново(`[data-hgt-sort="${д.hgtSort}"]`); return; }
    if ('hgtEdit' in д) {
      const л = люди[д.hgtEdit];
      if (!л) return;
      правим = правим === л.имя ? null : л.имя;
      черновики.delete(л.имя);
      заново(правим ? `[data-hgt-form="${д.hgtEdit}"] input` : `[data-hgt-edit="${д.hgtEdit}"]`);
      return;
    }
    if ('hgtBack' in д) {
      const л = люди[д.hgtBack];
      if (!л) return;
      правим = null;
      черновики.delete(л.имя);
      вписать(л, null);
      заново(правка(л.имя));
      return;
    }
    const стоят = выбранныеРоста(люди).map(л => л.имя);
    if ('hgtAll' in д) {
      // Уже стоящие держат свой порядок и цвет, остальные — за ними.
      запомнитьВыбор(д.hgtAll === '1' ? [...стоят, ...люди.map(л => л.имя).filter(и => !стоят.includes(и))] : []);
      заново('[data-hgt-all]');
      return;
    }
    const л = люди[д.hgtPick];
    if (!л) return;
    запомнитьВыбор(стоят.includes(л.имя) ? стоят.filter(и => и !== л.имя) : [...стоят, л.имя]);
    заново(`[data-hgt-pick="${д.hgtPick}"]`);
  });
  тело.addEventListener('input', (e) => {
    const ф = e.target.closest('[data-hgt-form]'), л = ф && люди[ф.dataset.hgtForm];
    if (л) черновики.set(л.имя, e.target.value);
  });
  тело.addEventListener('submit', (e) => {
    const ф = e.target.closest('[data-hgt-form]');
    if (!ф) return;
    e.preventDefault();
    const л = люди[ф.dataset.hgtForm], поле = ф.querySelector('input');
    if (!л || !поле) return;
    const см = ростИзВвода(поле.value);
    if (см === null) {
      // Написанное не стираем: показываем, как надо, и возвращаем в поле.
      поле.setAttribute('aria-invalid', 'true');
      const п = ф.querySelector('small');
      if (п) { п.classList.add('is-bad'); п.setAttribute('role', 'alert'); }
      поле.focus();
      return;
    }
    правим = null;
    черновики.delete(л.имя);
    // То же число, но от HUD или по возрасту — тоже записываем: игрок его подтвердил.
    if (см !== л.см || л.откуда !== 'hand') вписать(л, см);
    заново(правка(л.имя));
  });
  // Esc в поле закрывает поле, а не весь архив.
  тело.addEventListener('keydown', (e) => {
    const ф = e.key === 'Escape' && e.target.closest('[data-hgt-form]');
    if (!ф) return;
    e.stopPropagation();
    const л = люди[ф.dataset.hgtForm];
    // Поле того, у кого роста нет, открыто всегда: из него просто выходим.
    if (!л || правим !== л.имя) { e.target.blur(); return; }
    черновики.delete(л.имя);
    правим = null;
    заново(`[data-hgt-edit="${ф.dataset.hgtForm}"]`);
  });
  // Повернули экран или сузили окно — ряды собираются заново, если их число поменялось.
  const поРазмеру = () => {
    if (!тело.isConnected) { window.removeEventListener('resize', поРазмеру); return; }
    if (открыта() && !тело.contains(document.activeElement?.closest?.('.hud-hgt-form')) && вРяду(ширинаРоста(тело)) !== вРяду(шириной)) заново();
  };
  window.addEventListener('resize', поРазмеру);
  // Лорбуки грузятся не сразу: пришли — у кого-то мог найтись рост.
  let лор = false;
  return () => {
    if (лор) return;
    лор = true;
    Promise.resolve(подтянутьЛор()).then(() => {
      канон = new Map();
      if (тело.isConnected && открыта() && !тело.querySelector('.hud-hgt-form input:focus')) заново();
    }).catch(() => { лор = false; });
  };
}
/** Ширина под стену: окно архива без полей. */
export const ширинаРоста = (тело) => Math.max(200, (тело.clientWidth || 700) - 32);
