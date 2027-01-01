/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "render_archive_js";
export const __webpack_esm_ids__ = ["render_archive_js"];
export const __webpack_esm_modules__ = {

  "./render/archive.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {



__webpack_require__.d(__webpack_exports__, {
  openArchiveDialog: () => (  openArchiveDialog),
  MZ: () => (  порцией)
});




var utils = __webpack_require__("./utils.js");

var i18n = __webpack_require__("./i18n.js");

var settings = __webpack_require__("./settings.js");

var units = __webpack_require__("./units.js");

var view_icons = __webpack_require__("./render/view-icons.js");

var diary = __webpack_require__("./render/diary.js");

var history_analyzer = __webpack_require__("./history-analyzer.js");
;





















const L = (ru, en) => ((0,i18n .Rn)() ? en : ru);

const значок = (имя) => (0,view_icons .Z9)(имя, 'hud-arc-ico');
const пусто = (текст) => `<div class="hud-arc-empty">${текст}</div>`;
const поиском = (поиск, ...строки) => !поиск || строки.some(s => String(s || '').toLowerCase().includes(поиск));
const ДЕНЬ = 864e5;


function главноеНастроение(настроения) {
  const счёт = new Map();
  for (const н of настроения) { const к = (0,diary ._E)(н); счёт.set(к, (счёт.get(к) || 0) + 1); }

  const ряд = [...счёт.entries()].sort((а, б) => (б[0] !== 'neutral') - (а[0] !== 'neutral') || б[1] - а[1]);
  return ряд.length ? ряд[0][0] : 'neutral';
}
function вкладкаКалендаря(отчёт, поиск = '') {
  const люди = ((отчёт.maps && отчёт.maps.moodDays) || []).filter(л => поиском(поиск, л.name, ...л.days.flatMap(д => д.moods)));
  if (!люди.length) return пусто('Настроений за этот отрезок нет: их пишут трекер настроения и записи дневника.');
  const использовано = new Set();
  const ряды = люди.map(л => {



    const дни = л.days.map(д => ({ ...д, t: (0,history_analyzer .kz)(д.date) }));
    const сДатой = дни.filter(д => д.t !== null).sort((а, б) => а.t - б.t);
    const клетки = [];
    if (сДатой.length === дни.length && сДатой.length > 1) {
      let прошлый = null;
      for (const д of сДатой) {
        const k = Math.round(д.t / ДЕНЬ);
        const пропуск = прошлый === null ? 0 : k - прошлый - 1;
        if (пропуск > 7) клетки.push({ разрыв: пропуск });
        else for (let i = 0; i < пропуск; i++) клетки.push(null);
        клетки.push(д);
        прошлый = k;
      }
    } else клетки.push(...дни);
    return `<div class="hud-arc-mood-row"><b class="who">${(0,utils .ZD)(л.name)}</b><div class="hud-arc-mood-grid">${клетки.map(д => {
      if (!д) return '<i class="cell is-gap" title="нет записей"></i>';
      if (д.разрыв) return `<span class="cell-break" title="нет записей"><b>${д.разрыв}</b> <span>дн.</span></span>`;
      const к = главноеНастроение(д.moods);
      использовано.add(к);
      const имя = (diary .Pb[к] || {}).имя || к;
      return `<i class="cell hud-diary-mood-${к}" title="${(0,utils .ZD)(д.date)} — ${(0,utils .ZD)(имя)}: ${(0,utils .ZD)([...new Set(д.moods)].slice(0, 4).join(', '))}"></i>`;
    }).join('')}</div></div>`;
  }).join('');
  const легенда = [...использовано].map(к => `<span class="hud-diary-mood-${к}"><i></i>${(0,utils .ZD)((diary .Pb[к] || {}).имя || к)}</span>`).join('');
  return `<section class="hud-arc-card hud-arc-moodcal"><div class="hud-arc-card-head">${значок('calendar')} <b>Календарь настроения</b></div>`
    + `<p class="hud-arc-note">Клетка — день сюжета, цвет — настроение, которое за день преобладало. Наведите на клетку, чтобы увидеть дату и слова.</p>`
    + ряды + `<div class="hud-arc-mood-legend">${легенда}</div></section>`;
}



const дата = (s) => { const t = (0,history_analyzer .kz)(s); if (t === null) return String(s || ''); const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${z(d.getUTCDate())}.${z(d.getUTCMonth() + 1)}` + (d.getUTCFullYear() !== 2000 || /2000/.test(s) ? '.' + d.getUTCFullYear() : ''); };
const срок = (с, по) => { const а = дата(с), б = дата(по); if (!а || !б || а === б) return а || б; const [, , га] = а.split('.'), [, , гб] = б.split('.'); return (га && га === гб ? а.slice(0, 5) : а) + ' – ' + б; };
const заглавная = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const тотЖеДом = (дом, место) => { const а = String(дом || '').toLowerCase(), б = String(место || '').toLowerCase(); return а.startsWith(б) || б.startsWith(а); };


function гдеКтоЖивёт(отчёт, поиск) {
  const люди = ((отчёт.maps && отчёт.maps.homes) || []).filter(ч => ч.homes.length && поиском(поиск, ч.name, ...ч.homes.map(д => д.place)));
  if (!люди.length) return '';
  const ряд = (ч) => ч.homes.map((д, i) => {
    const до = i ? (ч.homes[i - 1].toAt < д.fromAt ? '<i>→</i>' : '<i>·</i>') : '';
    return до + `<span class="hud-arc-status">${(0,utils .ZD)(заглавная(д.place))} <small>${(0,utils .ZD)(срок(д.from, д.to))}</small></span>`;
  }).join('') + (ч.stays.length ? `<span class="hud-arc-tag" title="${(0,utils .ZD)(ч.stays.map(г => заглавная(г.place)).join(', '))}">${L(`ночью в гостях: ${ч.stays.length} ${склон(ч.stays.length, 'место', 'места', 'мест')}`, `nights as a guest: ${ч.stays.length} ${ч.stays.length === 1 ? 'place' : 'places'}`)}</span>` : '');
  return `<section class="hud-arc-card hud-arc-homes"><div class="hud-arc-card-head">${значок('house')} <b>${L('Где кто живёт', 'Where people live')}</b></div>`
    + `<p class="hud-arc-note">${L('Дом — жилище с именем человека («пентхаус Эдвина»), «своя кровать» или «съёмная квартира» в адресе, дом семьи с двух ночей, без имени — с трёх разных ночей сюжета не в гостевой. Стрелка — переехал, точка — два дома сразу. Остальное — ночь в гостях или на событии.', 'A home is a dwelling named after the person (“Edwin’s penthouse”), “own bed” or “rented flat” in the address, a family home after two nights, an unnamed one after three different story nights outside a guest room. An arrow means they moved, a dot means two homes at once. Everything else is a night as a guest or at an event.')}</p>`
    + люди.map(ч => `<div class="hud-arc-row"><label>${(0,utils .ZD)(ч.name)}</label><div class="hud-arc-path">${ряд(ч)}</div></div>`).join('') + '</section>';
}
function вкладкаАтласа(отчёт, поиск = '') {
  const места = ((отчёт.maps && отчёт.maps.atlas) || []).filter(м => поиском(поиск, м.place, ...м.people.map(п => п.name)));
  const дома = гдеКтоЖивёт(отчёт, поиск);
  if (!места.length) return дома || пусто('Мест за этот отрезок нет: их пишет поле «Место» у персонажей.');
  const наибольшее = Math.max(...места.map(м => м.visits), 1);
  const кто = (x, место) => (0,utils .ZD)(x.name) + (тотЖеДом(x.home, место) || !x.home ? '' : ` <small>(${(0,utils .ZD)(x.home)})</small>`);

  const живут = (м) => (м.livesAt || (м.lives || []).map(name => ({ name })));
  const жильё = (м) => (живут(м).length ? `<span class="lives">${значок('house')} живёт: ${живут(м).map(x => кто(x, м.place)).join(', ')}</span>` : '')
    + ((м.lived || []).length ? `<span class="lived">${значок('house')} ${L('жили раньше', 'lived here before')}: ${м.lived.map(x => кто(x, м.place) + (x.until ? ` <small>${L('до', 'until')} ${(0,utils .ZD)(дата(x.until))}</small>` : '')).join(', ')}</span>` : '')
    + ((м.stayed || []).length ? `<span class="stayed">${значок('moon')} ${L('ночью были', 'here at night')}: ${м.stayed.slice(0, 4).map(x => (0,utils .ZD)(x.name) + (x.nights > 1 ? ` <small>×${x.nights}</small>` : '')).join(', ')}${м.stayed.length > 4 ? ` <small>${L('и ещё', 'and')} ${м.stayed.length - 4}${L('', ' more')}</small>` : ''}</span>` : '');
  return дома + `<section class="hud-arc-card hud-arc-atlas"><div class="hud-arc-card-head">${значок('pin')} <b>Атлас мест</b><span class="hud-arc-tag">${места.length}</span></div>`
    + порцией('atlas', места.map(м => `<div class="hud-arc-place"><div class="top"><b>${(0,utils .ZD)(заглавная(м.place))}</b><span class="visits" style="--arc-v:${Math.round(м.visits / наибольшее * 100)}%"><i></i>${м.visits} ${склон(м.visits, 'визит', 'визита', 'визитов')}</span></div>`
      + `<div class="meta">${м.lastDate ? `<span>${значок('clock')} последний раз ${(0,utils .ZD)(м.lastDate)}</span>` : ''}${жильё(м)}${м.works.length ? `<span class="works">${значок('tool')} работает: ${(0,utils .ZD)(м.works.join(', '))}</span>` : ''}</div>`
      + (м.people.length ? `<div class="people">${м.people.map(п => `<span>${(0,utils .ZD)(п.name)} <small>${п.turns}</small></span>`).join('')}</div>` : '')
      + '</div>')) + '</section>';
}
const склон = (n, один, два, пять) => { const д = n % 100, е = n % 10; return д > 10 && д < 20 ? пять : е === 1 ? один : е >= 2 && е <= 4 ? два : пять; };



const падение = (ряд) => (ряд.length >= 2 ? Math.max(...ряд) - ряд[ряд.length - 1] : 0);
function вкладкаКартыОтношений(отчёт, поиск = '') {
  const карта = (отчёт.maps && отчёт.maps.heat) || { people: [], pairs: [] };
  const люди = карта.people.filter(и => поиском(поиск, и));
  if (люди.length < 2) return пусто('Для карты нужны хотя бы двое, кто появлялся в сюжете вместе.');
  const пара = (а, б) => карта.pairs.find(п => (п.a === а && п.b === б) || (п.a === б && п.b === а));
  const наибольшее = Math.max(...карта.pairs.map(п => п.together), 1);
  const последнийХод = отчёт.range ? отчёт.range.to : 0;
  const давно = (п) => п.together > 0 && п.lastAt !== null && последнийХод - п.lastAt >= Math.max(30, (отчёт.range.to - отчёт.range.from) / 4);
  const ячейка = (а, б) => {
    if (а === б) return '<td class="self"></td>';
    const п = пара(а, б);
    if (!п) return '<td class="none"></td>';
    const напряжение = Math.max(падение(п.trustAB), падение(п.trustBA));
    const кл = [напряжение >= 15 ? 'is-tense' : '', давно(п) ? 'is-cold' : ''].filter(Boolean).join(' ');
    const подсказка = `${п.a} и ${п.b}: вместе ${п.together}${п.lastDate ? `, последний раз ${п.lastDate}` : ''}${напряжение >= 15 ? `; доверие упало на ${напряжение}` : ''}`;
    return `<td class="${кл}" style="--h:${(п.together / наибольшее).toFixed(2)}" title="${(0,utils .ZD)(подсказка)}">${п.together || ''}</td>`;
  };
  const таблица = `<div class="hud-arc-heat-wrap"><table class="hud-arc-heat"><thead><tr><th></th>${люди.map(и => `<th><span>${(0,utils .ZD)(и)}</span></th>`).join('')}</tr></thead><tbody>`
    + люди.map(а => `<tr><th>${(0,utils .ZD)(а)}</th>${люди.map(б => ячейка(а, б)).join('')}</tr>`).join('') + '</tbody></table></div>';
  const пары = карта.pairs.filter(п => люди.includes(п.a) && люди.includes(п.b));
  const напряжённые = пары.map(п => ({ п, d: Math.max(падение(п.trustAB), падение(п.trustBA)) })).filter(x => x.d >= 15).sort((а, б) => б.d - а.d).slice(0, 6);
  const холодные = пары.filter(давно).sort((а, б) => а.lastAt - б.lastAt).slice(0, 6);
  const частые = [...пары].sort((а, б) => б.together - а.together).filter(п => п.together).slice(0, 5);
  const список = (заголовок, ико, строки) => строки.length ? `<div class="hud-arc-heat-list"><b>${значок(ико)} ${заголовок}</b><ul>${строки.join('')}</ul></div>` : '';
  return `<section class="hud-arc-card hud-arc-heatmap"><div class="hud-arc-card-head">${значок('chain')} <b>Карта отношений</b></div>`
    + `<p class="hud-arc-note">Число и цвет — сколько ходов двое были в одном месте. Красная рамка — доверие пары падает, бледная клетка — давно не пересекались.</p>`
    + таблица
    + список('Чаще всего вместе', 'heart', частые.map(п => `<li>${(0,utils .ZD)(п.a)} ↔ ${(0,utils .ZD)(п.b)} <small>${п.together}</small></li>`))
    + список('Растёт напряжение', 'alert', напряжённые.map(({ п, d }) => `<li>${(0,utils .ZD)(п.a)} ↔ ${(0,utils .ZD)(п.b)} <small>доверие −${d}</small></li>`))
    + список('Давно не пересекались', 'clock', холодные.map(п => `<li>${(0,utils .ZD)(п.a)} ↔ ${(0,utils .ZD)(п.b)} <small>${п.lastDate ? 'последний раз ' + (0,utils .ZD)(п.lastDate) : 'давно'}</small></li>`))
    + '</section>';
}




var canon = __webpack_require__("./render/canon.js");

var heights = __webpack_require__("./heights.js");
;




















const archive_height_L = (ru, en) => ((0,i18n .Rn)() ? en : ru);
const ЦВЕТА = ['pink', 'blue', 'amber', 'green', 'violet', 'orange', 'teal', 'red'];



function фигура(см) {
  const малыш = Math.max(0, Math.min(1, (150 - см) / 60));
  const m = (a, b) => a + (b - a) * малыш, n = (x) => String(Math.round(x * 100) / 100);
  const r = m(9.6, 12.2), верх = 2 * r + m(2.9, 2.6), плечо = m(10.5, 9.5), пах = m(69, 75), кисть = m(70, 74), мышка = верх + m(13.5, 12.5);
  const Л = m(1, 2.5), П = 42 - Л, рука = m(7.2, 7), щель = 1.9, нога = (П - Л - 2 * (рука + щель) - 2.6) / 2;
  const дуга = (R, вых, x, y) => `A${n(R)} ${n(R)} 0 0 ${вых} ${n(x)} ${n(y)}`;

  const тело = `M${n(Л)} ${n(верх + плечо)}` + дуга(плечо, 1, Л + плечо, верх) + `H${n(П - плечо)}` + дуга(плечо, 1, П, верх + плечо)
    + `V${n(кисть - рука / 2)}` + дуга(рука / 2, 1, П - рука, кисть - рука / 2) + `V${n(мышка + щель / 2)}` + дуга(щель / 2, 0, П - рука - щель, мышка + щель / 2)
    + `V${n(120 - нога / 2)}` + дуга(нога / 2, 1, 22.3, 120 - нога / 2) + `V${n(пах + 1.3)}` + дуга(1.3, 0, 19.7, пах + 1.3)
    + `V${n(120 - нога / 2)}` + дуга(нога / 2, 1, Л + рука + щель, 120 - нога / 2) + `V${n(мышка + щель / 2)}` + дуга(щель / 2, 0, Л + рука, мышка + щель / 2)
    + `V${n(кисть - рука / 2)}` + дуга(рука / 2, 1, Л, кисть - рука / 2) + 'Z';
  return `<svg class="fig" viewBox="0 0 42 120" aria-hidden="true" focusable="false"><circle cx="21" cy="${n(r)}" r="${n(r)}"/><path d="${тело}"/></svg>`;
}


const ч = (n) => String(Math.round(n * 10) / 10).replace('.', (0,i18n .Rn)() ? '.' : ',');

const примерно = (л) => (л.откуда === 'grown' || л.откуда === 'age' ? '≈\u00a0' : '');

function возраст(д) {
  if (д === null) return '';
  const г = Math.floor(д / 365), м = Math.floor((д - г * 365) / 30.4);
  if (!г && !м) return archive_height_L(`${д} дн.`, `${д} d`);
  const годы = г % 10 === 1 && г % 100 !== 11 ? archive_height_L(`${г} год`, `${г} yr`) : г % 10 > 1 && г % 10 < 5 && (г % 100 < 10 || г % 100 > 20) ? archive_height_L(`${г} года`, `${г} yr`) : archive_height_L(`${г} лет`, `${г} yr`);
  return [г && годы, м && г < 6 && archive_height_L(`${м} мес.`, `${м} mo`)].filter(Boolean).join(' ');
}
const футы = (см) => { const д = Math.round(см / 2.54); return `${Math.floor(д / 12)}′${д % 12}″`; };

const ростСловами = (см) => ((0,i18n .Rn)() ? `${ч(см)} cm (${футы(см)})` : `${ч(см)} см`);
const ОТКУДА = {
  hand: () => archive_height_L('вписан вами', 'entered by you'),
  weight: () => archive_height_L('из «Веса и роста»', 'from “Weight & height”'),
  hud: (л) => (л.малыш ? archive_height_L('из «Детской»', 'from the nursery') : archive_height_L('из HUD', 'from the HUD')),
  grown: () => archive_height_L('с последнего измерения прибавлено по возрасту', 'has grown since the last measurement, added by age'),
  age: () => archive_height_L('рост не назван — средний для возраста', 'not stated — the average for the age'),
  canon: (л) => (л.вы ? archive_height_L('из персоны', 'from your persona') : archive_height_L('из карточки или лорбука', 'from the card or lorebook')),
};

const ДОКУДА = {
  'до макушки': () => archive_height_L('почти вровень', 'almost level'),
  'до лба': () => archive_height_L('достаёт до лба', 'comes up to the forehead'),
  'до глаз': () => archive_height_L('достаёт до глаз', 'comes up to the eyes'),
  'до носа': () => archive_height_L('достаёт до носа', 'comes up to the nose'),
  'до губ': () => archive_height_L('достаёт до губ', 'comes up to the lips'),
  'до подбородка': () => archive_height_L('достаёт до подбородка', 'comes up to the chin'),
  'до плеча': () => archive_height_L('достаёт до плеча', 'comes up to the shoulder'),
  'до груди': () => archive_height_L('достаёт до груди', 'comes up to the chest'),
  'до рёбер': () => archive_height_L('достаёт до рёбер', 'comes up to the ribs'),
  'до пояса': () => archive_height_L('достаёт до пояса', 'comes up to the waist'),
  'до бедра': () => archive_height_L('достаёт до бедра', 'comes up to the thigh'),
  'до колена': () => archive_height_L('достаёт до колена', 'comes up to the knee'),
  'до голени': () => archive_height_L('достаёт до голени', 'comes up to the shin'),
  'до щиколотки': () => archive_height_L('достаёт до щиколотки', 'comes up to the ankle'),
};


let люди = [], правим = null, живой = null, шириной = 0;

let канон = new Map(), чейКанон = null;

let черновики = new Map();


const вРяду = (ширина) => Math.max(2, Math.floor((ширина - 46) / 74));

const имяHTML = (имя) => `<span data-i18n-skip>${(0,utils .ZD)(имя)}</span>`;
function разница(л, э) {
  const д = Math.round((л.см - э.см) * 10) / 10;
  if (!д) return { знак: '', фраза: `<span>${archive_height_L('одного роста', 'same height')}</span>` };
  const n = ч(Math.abs(д));
  const докуда = (0,heights .Ed)(Math.min(л.см, э.см), Math.max(л.см, э.см));

  const кто = д > 0 && докуда !== 'до макушки' ? имяHTML(э.имя) + ' ' : '';
  return { знак: (д > 0 ? '+' : '−') + n,
    фраза: `<span>${д > 0 ? archive_height_L(`выше на ${n} см`, `${n} cm taller`) : archive_height_L(`ниже на ${n} см`, `${n} cm shorter`)}</span> · ${кто}<span>${ДОКУДА[докуда]()}</span>` };
}

const номер = (л) => люди.indexOf(л);

const слогами = (имя) => имя.replace(/[\p{L}]{9,}/gu, с => с.replace(/(?<=\p{L})([аеёиоуыэюяaeiouy])(?=[бвгджзклмнпрстфхцчшщbcdfghjklmnpqrstvwxz][аеёиоуыэюяaeiouy]\p{L})/giu, '$1\u00ad'));
const пилюля = (л, э) => `<span class="hud-hgt-name k-${л.цвет}${л === э ? ' is-ref' : ''}">${имяHTML(слогами(л.имя))}${л.вы ? ` <small>${archive_height_L('вы', 'you')}</small>` : ''}</span>`;
const форма = (л) => `<form class="hud-hgt-form" data-hgt-form="${номер(л)}" novalidate>
  <label><span>${(0,utils .ZD)(archive_height_L('Рост', 'Height'))}</span><input type="text" name="cm" autocomplete="off" value="${(0,utils .ZD)(черновики.get(л.имя) ?? (л.см === null ? '' : ч(л.см)))}" aria-label="${(0,utils .ZD)(archive_height_L(`Рост: ${л.имя}`, `Height: ${л.имя}`))}"></label>
  <button type="submit" class="hud-hgt-btn is-main">${archive_height_L('Вписать', 'Save')}</button>
  ${л.откуда === 'hand' ? `<button type="button" class="hud-hgt-btn" data-hgt-back="${номер(л)}">${archive_height_L('Вернуть как было', 'Undo my value')}</button>` : ''}
  <small>${archive_height_L('Можно так: 172, 1,72 м или 5′8″', 'Like this: 172, 1.72 m or 5′8″')}</small></form>`;

function стена(ряд, э, шкала) {
  const доля = (см) => (см / шкала.верх * 100).toFixed(2) + '%';
  const деления = [];
  for (let n = 0; n <= шкала.верх; n += шкала.шаг) деления.push(`<i style="--y:${доля(n)}"><b>${n}</b></i>`);
  return `<div class="hud-hgt-row"><div class="hud-hgt-wall" style="--step:${доля(шкала.шаг)};--ref:${доля(э.см)};--rc:var(--hud-k-${э.цвет})"><div class="hud-hgt-rule" aria-hidden="true">${деления.join('')}</div>
    ${ряд.map(л => {
    const я = л === э, р = я ? null : разница(л, э);

    const поЧислу = э.см > л.см && (э.см - л.см) / шкала.верх < .13;
    return `<button type="button" class="hud-hgt-p k-${л.цвет}${я ? ' is-ref' : ''}${поЧислу ? ' is-gap' : ''}${живой === л.имя ? ' fx-hold fx-tap' : ''}" data-hgt-ref="${номер(л)}" aria-pressed="${я}" aria-label="${(0,utils .ZD)(`${л.имя}, ${примерно(л)}${ростСловами(л.см)}${р && р.знак ? ', ' + р.знак : ''}. ${я ? archive_height_L('Сравниваем с этим ростом', 'Everyone is compared with this height') : archive_height_L('Сравнить всех с этим ростом', 'Compare everyone with this height')}`)}" style="--y:${доля(л.см)}" title="${(0,utils .ZD)(я ? archive_height_L('Сравниваем с этим ростом', 'Everyone is compared with this height') : archive_height_L(`Сравнить всех с: ${л.имя}`, `Compare everyone with: ${л.имя}`))}">
      <span class="up"><span class="cm"><b>${примерно(л).trim()}${ч(л.см)}</b>${р && р.знак ? `<small>${р.знак}</small>` : ''}</span><span class="bar" aria-hidden="true"></span></span>${фигура(л.см)}
    </button>`;
  }).join('')}</div>
    <div class="hud-hgt-names">${ряд.map(л => пилюля(л, э)).join('')}</div></div>`;
}

function вкладкаРоста(отчёт, поиск = '', ширина = 700) {
  шириной = ширина;
  if (отчёт !== чейКанон) { канон = new Map(); чейКанон = отчёт; правим = живой = null; черновики = new Map(); }
  люди = (0,heights .J9)(отчёт, канон);
  const выбраны = (0,heights .AQ)(люди);
  const стоят = выбраны.filter(л => л.см !== null);
  const без = выбраны.filter(л => л.см === null);
  выбраны.forEach((л, i) => { л.цвет = ЦВЕТА[i % ЦВЕТА.length]; });
  const э = (0,heights .lk)(стоят);
  const поРосту = (0,heights .N3)() !== 'pick';
  const порядок = поРосту ? [...стоят].sort((а, б) => б.см - а.см) : стоят;

  let стены = '';
  if (э) {
    const шкала = (0,heights .nx)(Math.max(...стоят.map(л => л.см)));
    const n = вРяду(ширина), рядов = Math.ceil(порядок.length / n), по = Math.ceil(порядок.length / рядов);
    for (let i = 0; i < порядок.length; i += по) стены += стена(порядок.slice(i, i + по), э, шкала);
  } else стены = `<div class="hud-arc-empty">${archive_height_L('У стены пока никого. Выберите людей ниже — или впишите рост тем, у кого он не указан.', 'Nobody is standing here yet. Pick people below, or enter a height for those who have none.')}</div>`;

  const верх = стоят.length > 1 ? `<div class="hud-hgt-top"><div class="hud-arc-filter" role="group" aria-label="${archive_height_L('Порядок', 'Order')}">${[['', archive_height_L('По росту', 'By height')], ['pick', archive_height_L('Как добавлены', 'As added')]].map(([id, подпись]) =>
    `<button type="button" class="${(id === 'pick') !== поРосту ? 'is-on' : ''}" aria-pressed="${(id === 'pick') !== поРосту}" data-hgt-sort="${id}"><span>${подпись}</span></button>`).join('')}</div>
    <small>${archive_height_L('Нажмите на фигурку, чтобы сравнивать с ней', 'Tap a figure to compare with it')}</small></div>` : '';


  const строки = [...без, ...порядок].map(л => {
    const своя = правим === л.имя || л.см === null;
    return `<li class="k-${л.цвет}"><div class="l">${пилюля(л, э)}
      <span class="t">${л.см === null ? `<b>${archive_height_L('рост не указан', 'height unknown')}</b>` : `<b>${примерно(л)}${ростСловами(л.см)}</b><span>${л === э ? archive_height_L('с этим ростом сравниваем', 'everyone is compared with this') : разница(л, э).фраза}</span><small>${[возраст(л.дней), ОТКУДА[л.откуда] ? ОТКУДА[л.откуда](л) : ''].filter(Boolean).join(' · ')}</small>`}</span>
      ${л.см === null ? '' : `<button type="button" class="hud-hgt-btn is-ico" data-hgt-edit="${номер(л)}" aria-expanded="${своя}" aria-label="${(0,utils .ZD)(archive_height_L(`Поправить рост: ${л.имя}`, `Edit height: ${л.имя}`))}" title="${archive_height_L('Поправить рост', 'Edit height')}">✎</button>`}</div>${своя ? форма(л) : ''}</li>`;
  });

  const видно = люди.filter(л => !поиск || л.имя.toLowerCase().includes(поиск));
  const чипы = видно.map(л => {
    const стоит = выбраны.includes(л);
    return `<button type="button" class="hud-hgt-chip${стоит ? ` is-on k-${л.цвет}` : ''}" aria-pressed="${стоит}" data-hgt-pick="${номер(л)}"><i aria-hidden="true">${стоит ? '✓' : '+'}</i>${имяHTML(л.имя)}${л.вы ? `<small>${archive_height_L('вы', 'you')}</small>` : ''}${л.см === null ? '' : `<small>${примерно(л)}${ч(л.см)}</small>`}</button>`;
  });

  const { from = 0, to, chatLength } = отчёт.range || {};
  const частьЧата = Number(from) > 0 || Number(to) < Number(chatLength) - 1;
  const всеСтоят = выбраны.length === люди.length;
  return `<div class="hud-hgt">${верх}${стены}
    <section class="hud-hgt-pick"><h4>${archive_height_L('Кто у стены', 'Who stands here')} <small>${выбраны.length} ${archive_height_L('из', 'of')} ${люди.length}</small></h4>
      <div class="all">${всеСтоят ? '' : `<button type="button" class="hud-hgt-btn" data-hgt-all="1">${archive_height_L('Поставить всех', 'Add everyone')}</button>`}${выбраны.length ? `<button type="button" class="hud-hgt-btn" data-hgt-all="0">${archive_height_L('Убрать всех', 'Clear')}</button>` : ''}</div>
      <div class="hud-hgt-chips">${чипы.length ? порцией('heights-pick', чипы) : `<div class="hud-arc-empty">${archive_height_L('По запросу никого не нашлось', 'Nobody matches the search')}</div>`}</div>${частьЧата ? `
      <small class="note">${archive_height_L('Кого-то не хватает? Архив прочитал не весь чат — нажмите вверху «весь чат», потом «Анализировать».', 'Someone missing? The archive has not read the whole chat. Press “the whole chat” at the top, then “Analyze”.')}</small>` : ''}
    </section>${строки.length ? `<ul class="hud-hgt-list">${порцией('heights', строки)}</ul>` : ''}</div>`;
}


function слушатьРост(тело, показать, открыта) {


  const заново = (фокус) => {
    показать(тело.scrollTop);
    if (typeof фокус === 'function') фокус = фокус();
    const эл = фокус && тело.querySelector(фокус);
    if (эл) эл.focus({ preventScroll: true });
  };
  const правка = (имя) => () => { const n = люди.findIndex(л => л.имя === имя); return n < 0 ? '' : `[data-hgt-edit="${n}"], [data-hgt-form="${n}"] input`; };
  const вписать = (л, см) => (0,heights .g1)(л.имя, см, люди.map(x => x.имя));
  let касание = false;
  тело.addEventListener('pointerdown', (e) => { касание = e.pointerType !== '' && e.pointerType !== 'mouse'; }, { passive: true });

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

      if (к.getAttribute('aria-pressed') === 'true') {
        if (касание) { к.classList.add('fx-hold'); живой = к.classList.toggle('fx-tap') ? л.имя : null; }
        return;
      }
      живой = касание ? л.имя : null;
      (0,heights .bX)(л.имя);
      заново(`[data-hgt-ref="${д.hgtRef}"]`);
      return;
    }
    if ('hgtSort' in д) { (0,heights .mT)(д.hgtSort); заново(`[data-hgt-sort="${д.hgtSort}"]`); return; }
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
    const стоят = (0,heights .AQ)(люди).map(л => л.имя);
    if ('hgtAll' in д) {

      (0,heights .Oj)(д.hgtAll === '1' ? [...стоят, ...люди.map(л => л.имя).filter(и => !стоят.includes(и))] : []);
      заново('[data-hgt-all]');
      return;
    }
    const л = люди[д.hgtPick];
    if (!л) return;
    (0,heights .Oj)(стоят.includes(л.имя) ? стоят.filter(и => и !== л.имя) : [...стоят, л.имя]);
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
    const см = (0,heights .Xt)(поле.value);
    if (см === null) {

      поле.setAttribute('aria-invalid', 'true');
      const п = ф.querySelector('small');
      if (п) { п.classList.add('is-bad'); п.setAttribute('role', 'alert'); }
      поле.focus();
      return;
    }
    правим = null;
    черновики.delete(л.имя);

    if (см !== л.см || л.откуда !== 'hand') вписать(л, см);
    заново(правка(л.имя));
  });

  тело.addEventListener('keydown', (e) => {
    const ф = e.key === 'Escape' && e.target.closest('[data-hgt-form]');
    if (!ф) return;
    e.stopPropagation();
    const л = люди[ф.dataset.hgtForm];

    if (!л || правим !== л.имя) { e.target.blur(); return; }
    черновики.delete(л.имя);
    правим = null;
    заново(`[data-hgt-edit="${ф.dataset.hgtForm}"]`);
  });

  const поРазмеру = () => {
    if (!тело.isConnected) { window.removeEventListener('resize', поРазмеру); return; }
    if (открыта() && !тело.contains(document.activeElement?.closest?.('.hud-hgt-form')) && вРяду(ширинаРоста(тело)) !== вРяду(шириной)) заново();
  };
  window.addEventListener('resize', поРазмеру);

  let лор = false;
  return () => {
    if (лор) return;
    лор = true;
    Promise.resolve((0,canon["подтянутьЛор"])()).then(() => {
      канон = new Map();
      if (тело.isConnected && открыта() && !тело.querySelector('.hud-hgt-form input:focus')) заново();
    }).catch(() => { лор = false; });
  };
}

const ширинаРоста = (тело) => Math.max(200, (тело.clientWidth || 700) - 32);




var avatars = __webpack_require__("./avatars.js");

var trust_stages = __webpack_require__("./render/trust-stages.js");

var trust_curves = __webpack_require__("./trust-curves.js");
;





















const сЗнаком = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
const число = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
const archive_trust_ = (n, один, два, пять) => { const д = Math.abs(n) % 100, е = д % 10; return д > 10 && д < 20 ? пять : е === 1 ? один : е >= 2 && е <= 4 ? два : пять; };
const имя = (s) => (0,utils .FQ)(String(s || '')) || String(s || '');
const буква = (s) => (имя(s).match(/\p{L}/u) || ['?'])[0].toUpperCase();
const ЗВЕЗДА = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.5 3.3 3.6.4-2.7 2.4.8 3.5L6 8.6 2.8 10.4l.8-3.5L.9 4.5l3.6-.4z"/></svg>';
const СТРОК = 6;


const ОТМЕТОК = 60;

const УДЕРЖАНИЕ = { pace: 'темп удержал', stage: 'ступень закрыта', mode: 'режим уронил сильнее' };
const хотела = (т) => (т.hold === 'mode' ? `модель писала ${число(т.want)}` : `модель хотела ${число(т.want)}`);





const ЗОНА_ПРОШЛОГО = 18;


function шкала(точки, прошлое = [], времена = []) {
  const все = точки.map(т => т.v).concat(точки.filter(т => Number.isFinite(т.want)).map(т => т.want), прошлое.map(т => т.v));
  let мин = Math.min(...все), макс = Math.max(...все);
  const размах = Math.max(30, макс - мин + 12);
  const середина = (мин + макс) / 2;
  мин = Math.max(-100, середина - размах / 2); макс = Math.min(100, мин + размах); мин = Math.max(-100, макс - размах);
  const ats = точки.map(т => т.at);

  const естьНастоящее = ats.length > 0;
  const от = естьНастоящее ? Math.min(...ats) : 0, до = естьНастоящее ? Math.max(...ats) : 0;

  const изШкалы = (Array.isArray(времена) ? времена : []).filter(з => Array.isArray(з) && з[0] >= от && з[0] <= до && Number.isFinite(з[1])).map(з => ({ at: з[0], t: з[1] }));
  const сДатой = (изШкалы.length ? изШкалы : точки.filter(т => Number.isFinite(т.t))).slice().sort((а, б) => а.at - б.at);
  const началоT = естьНастоящее && сДатой.length ? Math.min(...сДатой.map(т => т.t)) : null;
  const слева = (т) => т.someday || !Number.isFinite(т.t) || началоT === null || т.t < началоT;
  const левые = прошлое.filter(слева).sort((а, б) => (б.someday ? 1 : 0) - (а.someday ? 1 : 0) || (а.t ?? -Infinity) - (б.t ?? -Infinity) || а.at - б.at);
  const зона = !естьНастоящее ? 100 : левые.length ? ЗОНА_ПРОШЛОГО : 0;
  const x = (at) => (до === от ? (зона ? зона + (100 - зона) / 2 : 50) : зона + 3 + (94 - зона) * (at - от) / (до - от));
  const местоЛевых = new Map(левые.map((т, n) => [т, левые.length === 1 ? зона / 2 : 3 + (зона - 7) * n / (левые.length - 1)]));
  const xПрошлого = (т) => {
    if (местоЛевых.has(т)) return местоЛевых.get(т);

    let n = -1;
    for (let k = 0; k < сДатой.length; k++) if (сДатой[k].t <= т.t) n = k;
    const а = сДатой[n], б = сДатой[n + 1];
    if (!а) return x(от);
    if (!б || б.t === а.t) return x(а.at);
    return x(а.at) + (x(б.at) - x(а.at)) * (т.t - а.t) / (б.t - а.t);
  };


  const кусок = (т) => {
    if (местоЛевых.has(т)) return т.fb + '|L';
    let n = -1;
    for (let k = 0; k < сДатой.length; k++) if (сДатой[k].t <= т.t) n = k;
    return т.fb + '|M' + n;
  };
  return {
    мин, макс, от, до, зона,
    x, xПрошлого, кусок,
    y: (v) => 8 + 84 * (макс - Math.max(мин, Math.min(макс, v))) / (макс - мин || 1),
  };
}

function путь(точки, ш) {
  if (!точки.length) return '';
  let d = `M${ш.x(точки[0].at).toFixed(2)} ${ш.y(точки[0].v).toFixed(2)}`;
  for (let i = 1; i < точки.length; i++) {
    const x0 = ш.x(точки[i - 1].at), x1 = ш.x(точки[i].at), y0 = ш.y(точки[i - 1].v), y1 = ш.y(точки[i].v);
    if (y1 !== y0) { const δ = Math.min(4, (x1 - x0) * 0.45); d += `L${(x1 - δ).toFixed(2)} ${y0.toFixed(2)}`; }
    d += `L${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }
  return d;
}


function потокиПрошлого(л, ш) {
  const по = new Map();
  for (const т of л.past || []) { const к = ш.кусок(т); if (!по.has(к)) по.set(к, []); по.get(к).push(т); }
  return [...по.values()].filter(ряд => ряд.length > 1);
}

let render_archive_trust_ = 0;
function графикПары(пара) {
  const все = пара.lines.flatMap(л => л.points);
  const прошлое = пара.lines.flatMap(л => л.past || []);
  const ш = шкала(все, прошлое, пара.times);
  const id = 'hud-tc-g' + (++render_archive_trust_);

  const линииСтупеней = (0,trust_stages .go)().filter(с => с.min > ш.мин + 2 && с.min < ш.макс - 2);
  let прошлая = -99;
  const подписи = [];
  for (const с of линииСтупеней.slice().reverse()) {
    const у = ш.y(с.min);
    if (у - прошлая < 13) continue;
    прошлая = у;
    подписи.push(`<span class="hud-v-tc-st" style="top:${у.toFixed(1)}%">${(0,utils .ZD)(с.name)}</span>`);
  }
  const ноль = ш.мин < 0 && ш.макс > 0 ? `<line class="zero" x1="0" x2="100" y1="${ш.y(0).toFixed(2)}" y2="${ш.y(0).toFixed(2)}"/>` : '';
  const svg = `<svg class="hud-v-tc-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset="1" class="s1"/></linearGradient></defs>`
    + линииСтупеней.map(с => `<line class="st" x1="0" x2="100" y1="${ш.y(с.min).toFixed(2)}" y2="${ш.y(с.min).toFixed(2)}"/>`).join('') + ноль
    + пара.lines.map((л, k) => {
      const d = путь(л.points, ш);
      const последняя = л.points[л.points.length - 1];
      const площадь = k === 0 && л.points.length > 1 ? `<path class="area" fill="url(#${id})" d="${d}L${ш.x(последняя.at).toFixed(2)} 100L${ш.x(л.points[0].at).toFixed(2)} 100Z"/>` : '';
      return площадь + `<path class="ln is-${k ? 'b' : 'a'}" d="${d}"/>`;
    }).join('')

    + пара.lines.map((л, k) => потокиПрошлого(л, ш).map(ряд => `<path class="ln-past is-${k ? 'b' : 'a'}" d="${ряд.slice().sort((а, б) => ш.xПрошлого(а) - ш.xПрошлого(б)).map((т, n) => `${n ? 'L' : 'M'}${ш.xПрошлого(т).toFixed(2)} ${ш.y(т.v).toFixed(2)}`).join('')}"/>`).join('')).join('')
    + (ш.зона && ш.зона < 100 ? `<line class="sep" x1="${(ш.зона - 1).toFixed(2)}" x2="${(ш.зона - 1).toFixed(2)}" y1="0" y2="100"/>` : '')
    + '</svg>';

  const отметки = пара.lines.flatMap((л, k) => {
    const сторона = k ? 'b' : 'a';
    const кто = `${имя(л.from)} → ${имя(л.to)}`;
    const out = [];
    const свежие = new Set([...л.points.filter(т => Number.isFinite(т.want)).slice(-ОТМЕТОК), ...л.points.filter(т => т.star).slice(-ОТМЕТОК)]);
    for (const т of л.points) {
      if (!свежие.has(т)) continue;
      const x = ш.x(т.at).toFixed(1), y = ш.y(т.v).toFixed(1);
      if (Number.isFinite(т.want)) {
        const yw = ш.y(т.want);
        out.push(`<i class="hud-v-tc-hold is-${сторона}" style="left:${x}%;top:${yw.toFixed(1)}%;height:${Math.max(0, ш.y(т.v) - yw).toFixed(1)}%" title="${(0,utils .ZD)(`${кто}: ${число(т.v)} · ${хотела(т)}`)}"></i>`);
      }
      if (т.star) out.push(`<i class="hud-v-tc-m is-star is-${сторона}" style="left:${x}%;top:${y}%;--d:${(out.length % 5) * 0.37}s" title="${(0,utils .ZD)(`${кто}: ${число(т.v)}${т.why ? ' · ' + т.why : ''}`)}">${ЗВЕЗДА}</i>`);
    }
    for (const т of (л.past || []).slice(-ОТМЕТОК)) {
      out.push(`<i class="hud-v-tc-m is-past is-${сторона}${т.star ? ' is-key' : ''}" style="left:${ш.xПрошлого(т).toFixed(1)}%;top:${ш.y(т.v).toFixed(1)}%" title="${(0,utils .ZD)(`${кто}: ${число(т.v)} · ${т.label || 'прошлое'}${т.why ? ' · ' + т.why : ''}`)}"></i>`);
    }
    if (!л.points.length || !л.stats) return out;
    const п = л.stats.peak, послед = л.points[л.points.length - 1];
    if (л.points.length > 2 && п.at !== послед.at) out.push(`<i class="hud-v-tc-m is-peak is-${сторона}" style="left:${ш.x(п.at).toFixed(1)}%;top:${ш.y(п.v).toFixed(1)}%" title="${(0,utils .ZD)(`${кто}: пик ${число(п.v)}`)}"></i>`);
    out.push(`<i class="hud-v-tc-m is-now is-${сторона}" style="left:${ш.x(послед.at).toFixed(1)}%;top:${ш.y(послед.v).toFixed(1)}%" title="${(0,utils .ZD)(`${кто}: сейчас ${число(послед.v)}`)}"></i>`);
    return out;
  });
  const ход = (at) => '#' + (Number.isInteger(at) ? at : Math.floor(at));
  return `<div class="hud-v-tc-plot">${svg}${подписи.join('')}${отметки.join('')}<i class="hud-v-tc-sheen" aria-hidden="true"></i></div>`
    + `<div class="hud-v-tc-axis${ш.зона ? ' has-past' : ''}"${ш.зона ? ` style="--tc-zone:${ш.зона}%"` : ''}>${ш.зона ? '<span class="past">прошлое</span>' : ''}${ш.зона === 100 ? '' : `<span>${ход(ш.от)}</span><span>${ш.от === ш.до ? '' : ход(ш.до)}</span>`}</div>`;
}



function догадкаСтупеней(пара) {
  const до = Math.max(...пара.lines.map(л => (л.points.some(т => т.hold === 'stage' && !(Number.isInteger(л.journalFrom) && т.at >= л.journalFrom))
    ? (Number.isInteger(л.journalFrom) ? л.journalFrom : Infinity) : -1)));
  if (до < 0) return '';
  return `<p class="hud-v-tc-guess">${до === Infinity ? 'Закрытые ступени — по нынешнему потолку пары: журнал для неё ещё не вёлся' : `Закрытые ступени до #${до} — по нынешнему потолку пары: точный журнал ведётся с этого хода`}</p>`;
}
function строкаЛинии(л, k) {

  if (!л.stats) {
    const последнее = (л.past || [])[л.past.length - 1];
    return `<div class="hud-v-tc-line is-${k ? 'b' : 'a'}"><div class="hud-v-tc-who"><i class="sw" aria-hidden="true"></i><span><b>${(0,utils .ZD)(имя(л.from))}</b> → <b>${(0,utils .ZD)(имя(л.to))}</b></span><span class="rel">только во флешбэке</span></div>`
      + (последнее ? `<div class="hud-v-tc-now"><b class="hud-v-num">${число(последнее.v)}</b><span class="hud-arc-past">${(0,utils .ZD)(последнее.label || 'прошлое')}</span></div>` : '') + '</div>';
  }
  const с = л.stats;
  const рост = с.recent.turns > 0 ? `<div class="${с.recent.d > 0 ? 'is-up' : с.recent.d < 0 ? 'is-down' : ''}"><dt>за ${с.recent.turns} ${archive_trust_(с.recent.turns, 'ход', 'хода', 'ходов')}</dt><dd>${сЗнаком(с.recent.d)}</dd></div>` : '';
  return `<div class="hud-v-tc-line is-${k ? 'b' : 'a'}">`
    + `<div class="hud-v-tc-who"><i class="sw" aria-hidden="true"></i><span><b>${(0,utils .ZD)(имя(л.from))}</b> → <b>${(0,utils .ZD)(имя(л.to))}</b></span>${л.rel ? `<span class="rel">${(0,utils .ZD)(л.rel)}</span>` : ''}</div>`
    + `<div class="hud-v-tc-now"><b class="hud-v-num">${число(с.now)}</b>${с.stage ? `<em class="hud-v-tag">${(0,utils .ZD)(с.stage)}</em>` : ''}</div>`
    + `<dl class="hud-v-tc-stats"><div><dt>пик</dt><dd>${число(с.peak.v)}</dd></div><div><dt>минимум</dt><dd>${число(с.low.v)}</dd></div>${рост}<div><dt>начало</dt><dd>${число(с.start)}</dd></div></dl>`
    + '</div>';
}


function моментыПары(пара, ссылка, ещёHTML, отложить) {
  const строки = [];
  пара.lines.forEach((л, k) => {
    const кто = `${имя(л.from)} → ${имя(л.to)}`;
    const сторона = k ? 'b' : 'a';
    л.points.forEach((т, i) => {
      const было = i > 0 ? л.points[i - 1].v : null;
      if (т.star) строки.push({ at: т.at, html: `<div class="hud-arc-row hud-v-tc-ev is-${сторона}"><label class="is-star">${ЗВЕЗДА}</label><div class="hud-arc-path">${(0,utils .ZD)(кто)}: ${было !== null ? `${число(было)} → ` : ''}<b>${число(т.v)}</b>${т.why ? ` · ${(0,utils .ZD)(т.why)}` : ''} ${ссылка(т.at)}</div></div>` });
      if (Number.isFinite(т.want)) строки.push({ at: т.at, html: `<div class="hud-arc-row hud-v-tc-ev is-${сторона}"><label class="is-hold">${(0,view_icons .Z9)(т.hold === 'stage' ? 'stairs' : т.hold === 'mode' ? 'fall' : 'hourglass')}</label><div class="hud-arc-path"><span>${УДЕРЖАНИЕ[т.hold] || УДЕРЖАНИЕ.pace}</span> · ${(0,utils .ZD)(кто)}: <b>${число(т.v)}</b> · <span>${хотела(т)}</span> ${ссылка(т.at)}</div></div>` });
    });
    for (const т of л.past || []) if (т.star) строки.push({ at: т.at, html: `<div class="hud-arc-row hud-v-tc-ev is-${сторона} is-past"><label class="is-star">${ЗВЕЗДА}</label><div class="hud-arc-path">${(0,utils .ZD)(кто)}: <b>${число(т.v)}</b>${т.why ? ` · ${(0,utils .ZD)(т.why)}` : ''} <span class="hud-arc-past">${(0,utils .ZD)(т.label || 'прошлое')}</span> ${ссылка(т.at)}</div></div>` });
    for (const с of л.stats ? л.stats.stages : []) строки.push({ at: с.at, html: `<div class="hud-arc-row hud-v-tc-ev is-${сторона}"><label class="${с.up ? 'is-up' : 'is-down'}">${(0,view_icons .Z9)('stairs')}</label><div class="hud-arc-path">${(0,utils .ZD)(кто)}: <span>${с.up ? 'выше' : 'ниже'}</span> — «${(0,utils .ZD)(с.name)}» (${число(с.v)}) ${ссылка(с.at)}</div></div>` });
  });
  if (!строки.length) return '';
  строки.sort((а, б) => б.at - а.at);
  const html = строки.map(с => с.html);
  const шапка = `<summary>${(0,view_icons .Z9)('clock', 'hud-arc-ico')}<span>Моменты</span><i class="hud-arc-count">${строки.length}</i></summary>`;
  const тело = html.slice(0, СТРОК).join('') + ещёHTML(html.slice(СТРОК));


  if (отложить) return `<details class="hud-arc-more hud-v-tc-more" data-arc-lazy="${отложить(тело)}">${шапка}</details>`;
  return `<details class="hud-arc-more hud-v-tc-more">${шапка}${тело}</details>`;
}






function кривыеДоверияHTML(отчёт, поиск = '', ссылка = () => '', ещёHTML = () => '', отложить = null) {
  const пары = ((отчёт && отчёт.trustCurves) || []).filter(п => !поиск
    || [п.a, п.b, ...п.lines.map(л => л.rel)].join(' ').toLowerCase().includes(поиск));
  if (!пары.length) return '';
  const карточки = пары.map(п => {
    const вид = п.kind === 'main' ? 'main' : 'love';
    const ярлык = п.kind === 'main' ? 'персонаж и игрок' : 'пара';
    return `<article class="hud-v hud-v-card hud-v-tc is-${вид}${п.love ? ' is-romance' : ''}">`
      + `<header class="hud-v-tc-head"><span class="hud-v-tc-faces" aria-hidden="true">${(0,avatars .IP)('i', 'hud-v-face', п.a, буква(п.a))}<i class="hud-v-tc-link">${(0,view_icons .Z9)(п.love ? 'heart' : 'chain')}</i>${(0,avatars .IP)('i', 'hud-v-face is-b', п.b, буква(п.b))}</span>`
      + `<b class="hud-v-tc-title">${(0,utils .ZD)(имя(п.a))} <span>↔</span> ${(0,utils .ZD)(имя(п.b))}</b><em class="hud-v-tag">${ярлык}</em></header>`
      + графикПары(п)
      + догадкаСтупеней(п)
      + `<div class="hud-v-tc-lines">${п.lines.map(строкаЛинии).join('')}</div>`
      + моментыПары(п, ссылка, ещёHTML, отложить)
      + '</article>';
  });
  return `<section class="hud-v-tcurves" aria-label="Кривые доверия">`
    + `<div class="hud-v-tc-intro">${(0,view_icons .Z9)('hearts', 'hud-arc-ico')}<b>Кривые доверия</b><span>основные пары</span></div>`
    + `<p class="hud-arc-note">Доверие по ходам — как его показал HUD: со ступенями, замками и темпом. Звезда — ключевое событие, пунктир вверх — сколько хотела модель, когда темп или ступень удержали число. Рост — за последние ${trust_curves .IS} ходов пары.</p>`
    + карточки.join('') + '</section>';
}




var chronicle_store = __webpack_require__("./chronicle-store.js");

var music = __webpack_require__("./render/music.js");

var conception = __webpack_require__("./render/conception.js");

var turn_notes = __webpack_require__("./turn-notes.js");

var names = __webpack_require__("./names.js");

var era = __webpack_require__("./era.js");
;
























let окноОткрыто = false;

let моменты = {};



function момент(at, часть = 'all') {
  const м = моменты && (моменты[String(at)] || null);
  if (!м) return '';
  let день = '';
  if (часть !== 'time' && м.date) {
    const ms = (0,history_analyzer .kz)(м.date);
    if (ms !== null) {
      const d = new Date(ms), z = (n) => String(n).padStart(2, '0');
      const год = d.getUTCFullYear();
      день = `${z(d.getUTCDate())}.${z(d.getUTCMonth() + 1)}` + (год !== 2000 || /2000/.test(м.date) ? '.' + год : '');
    } else день = м.date.length > 22 ? м.date.slice(0, 21) + '…' : м.date;
  }
  const t = String(м.time || '').match(/(\d{1,2})[:.](\d{2})/);
  const время = t ? `${t[1].padStart(2, '0')}:${t[2]}` : String(м.time || '').split('|')[0].trim().slice(0, 16);
  return [день, время].filter(Boolean).join(', ');
}






const ссылка = (at, часть = 'all') => {
  const когда = часть === 'none' ? '' : момент(at, часть);
  const время = когда ? `<time>${(0,utils .ZD)(когда)}</time>` : '';
  return Number.isInteger(at)
    ? `<button type="button" class="hud-arc-ref" data-mes="${at}" title="Перейти к сообщению"><b>#${at}</b>${время}</button>`
    : `<span class="hud-arc-ref is-chron" title="Ход из летописи — в этом чате такого сообщения нет"><b>летопись${at > 0 ? ', после #' + Math.floor(at) : ''}</b>${время}</span>`;
};
const archive_ = (имя) => (0,view_icons .Z9)(имя, 'hud-arc-ico');
const render_archive_ = (поиск, пустой) => `<div class="hud-arc-empty">${поиск ? 'По запросу ничего не нашлось' : пустой}</div>`;



const вопрос = (текст, подпись = '') => `<details class="hud-arc-q"><summary aria-label="Что это?" title="Что это?"><i aria-hidden="true">?</i>${подпись ? `<span>${(0,utils .ZD)(подпись)}</span>` : ''}</summary><div class="hud-arc-q-body">${(0,utils .ZD)(текст)}</div></details>`;

const ПОЯСНЕНИЯ_ВКЛАДОК = {
  secrets: 'Тайны из HUD: что скрывают герои, кто уже знает и кто ещё нет. Секрет показан таким, каким он записан в последний раз; «Кто и когда узнал» — по ходам. «#12» — номер сообщения в чате: нажмите, и чат прокрутится к нему.',
  guns: '«Ружьё» — деталь сюжета, которая должна когда-нибудь сыграть, как ружьё на стене у Чехова. «Висит» — только появилось, «назревает» — к нему подводят, «выстрелило» — случилось. Модель пересказывает одну нить разными словами — похожие формулировки архив склеивает в одну.',
  relations: 'Как герои относятся друг к другу по HUD и как это менялось. Сверху — доверие главных пар по ходам, ниже — карточка каждого героя: к кому и как он относится. Последние перемены видны сразу, ранние — по «раньше».',
  reputation: 'Как к героям относятся группы — семьи, компании, город. Число от −100 до +100: откуда началось, куда пришло и за что менялось.',
  timeline: 'Дни сюжета по датам из HUD и места, где шла сцена. Сверху — последний день, внутри дня — последнее событие.',
  moodcal: 'Настроение героев: сверху — по дням сюжета, цвет клетки — настроение, которое за день преобладало. Ниже — каждая смена настроения по ходам.',
  atlas: 'Места, где бывали герои: сколько раз туда приходили, кто бывал чаще, кто где живёт и у кого ночевал.',
  heat: 'Кто с кем проводил время. Число в клетке — сколько ходов двое были в одном месте. Ниже — пары, у которых падает доверие, и те, кто давно не виделся.',
  heights: 'Люди чата у одной стены — видно, кто насколько выше. Рост берётся из HUD, из «Веса и роста», из карточек, лорбуков и вашей персоны; где его нет, впишите сами. Дети растут: рост со знаком «≈» посчитан по возрасту. Вписанное нужно только для этой стены: в HUD и в запрос модели оно не уходит.',
  pregnancies: 'Беременности по HUD ходов: срок, кто отец, кто знает, как проходит. Роды и потери — по отметкам в чате.',
  soundtrack: 'Музыка, которую HUD подбирал к сценам («Музыка сцены» в настройках), по главам сюжета.',
  stats: 'Итоги выбранных сообщений по HUD: сколько ходов прочитано, сколько людей, мест, секретов. «HUD не прочитался» — блок, который не удалось разобрать: обычно ответ оборвался посередине HUD.',
  dash: 'Цифры про сам чат, а не про сюжет: сколько и когда вы играете, длина ответов, свайпы, повторы. Галочками сверху выбирается, какие карточки показывать.',
};
const пояснениеВкладки = (вкладка) => (ПОЯСНЕНИЯ_ВКЛАДОК[вкладка] ? `<div class="hud-arc-help">${вопрос(ПОЯСНЕНИЯ_ВКЛАДОК[вкладка], 'Что здесь')}</div>` : '');




const ПОРЦИЯ = 10;
let показано = {};
const фильтры = {};
const сброситьПоказанное = () => { показано = {}; };
const выбратьФильтр = (вкладка, id) => { фильтры[вкладка] = id; delete показано[вкладка]; };
const показатьЕщё = (вкладка, все = false) => { показано[вкладка] = все ? Infinity : (показано[вкладка] || ПОРЦИЯ) + ПОРЦИЯ * 2; };
const свернуть = (вкладка) => { delete показано[вкладка]; };
const фильтр = (вкладка) => фильтры[вкладка] || 'all';



function фильтрыHTML(вкладка, варианты) {
  const выбран = фильтр(вкладка);
  const всего = (варианты.find(([id]) => id === 'all') || [])[2];
  const видимые = варианты.filter(([id, , n]) => id === 'all' || id === выбран || (n && n !== всего));
  if (видимые.length < 3 && выбран === 'all') return '';
  return `<div class="hud-arc-filter" role="group">${видимые.map(([id, подпись, n]) =>
    `<button type="button" class="${выбран === id ? 'is-on' : ''}" aria-pressed="${выбран === id}" data-arc-filter="${вкладка}:${id}"><span>${подпись}</span><i class="hud-arc-count">${n}</i></button>`).join('')}</div>`;
}

function порцией(вкладка, записи) {
  const n = Math.min(записи.length, показано[вкладка] || ПОРЦИЯ);
  const осталось = записи.length - n;
  let низ = '';
  if (осталось > 0) {
    низ = `<div class="hud-arc-pager"><button type="button" data-arc-more="${вкладка}">Ещё <b>${Math.min(ПОРЦИЯ * 2, осталось)}</b> <small>из ${осталось}</small></button>`
      + (осталось > ПОРЦИЯ * 2 ? `<button type="button" data-arc-all="${вкладка}">Показать все</button>` : '')
      + (n > ПОРЦИЯ ? `<button type="button" data-arc-less="${вкладка}">Свернуть</button>` : '') + '</div>';
  } else if (n > ПОРЦИЯ) низ = `<div class="hud-arc-pager"><button type="button" data-arc-less="${вкладка}">Свернуть</button></div>`;
  return записи.slice(0, n).join('') + низ;
}


const СВЕРНУТЬ_ВНИЗУ = 6;
const кнопкаСвернуть = (n) => (n > СВЕРНУТЬ_ВНИЗУ ? '<button type="button" class="hud-arc-fold" data-arc-fold="1">Свернуть</button>' : '');
function ещёHTML(строки, подпись = 'Ещё') {
  if (!строки.length) return '';
  return `<details class="hud-arc-more"><summary>${archive_('clock')}<span class="is-shut">${подпись}</span><span class="is-open">Свернуть</span><i class="hud-arc-count">${строки.length}</i></summary>`
    + строки.join('') + кнопкаСвернуть(строки.length) + '</details>';
}




let отложенное = new Map();
const сброситьОтложенное = () => { отложенное = new Map(); };

const отложитьHTML = (html) => { const id = String(отложенное.size + 1); отложенное.set(id, html); return id; };
function путьHTML(шаги, сразу, поиск) {
  if (поиск || шаги.length <= сразу + 1) return шаги.join('<i>→</i>');
  const ранние = шаги.slice(0, -сразу);
  const id = String(отложенное.size + 1);
  отложенное.set(id, ранние.join('<i>→</i>') + кнопкаСвернуть(ранние.length));
  return `<details class="hud-arc-earlier" data-arc-lazy="${id}"><summary><span class="is-shut">раньше</span><span class="is-open">Свернуть</span><i class="hud-arc-count">${ранние.length}</i></summary></details>`
    + '<i>→</i>' + шаги.slice(-сразу).join('<i>→</i>');
}

function дорисовать(d) {
  if (!d.open || !d.dataset.arcLazy || d.dataset.arcFilled) return;
  const html = отложенное.get(d.dataset.arcLazy);
  if (html === undefined) return;
  d.dataset.arcFilled = '1';
  d.insertAdjacentHTML('beforeend', `<div class="hud-arc-earlier-body">${(0,units .lE)(html)}</div>`);
}

const новыеСверху = (a, b) => b.ключ - a.ключ || b.с - a.с;

const безПриставок = (s) => String(s || '').split(/\s*,\s*/).map(x => (0,utils .FQ)(x)).join(', ');

const ЯРЛЫКИ_СТАТУСА = {
  unknown: 'никто не знает', suspected: 'подозревают', partial: 'знают частично',
  known: 'знают', revealed: 'раскрыт', rumor: 'слухи', hidden: 'скрыт',
};
const статус = (s) => ЯРЛЫКИ_СТАТУСА[String(s || '').toLowerCase()] || String(s || '');

const ЯРЛЫКИ_УРОВНЯ = { low: 'низкий', medium: 'средний', high: 'высокий', critical: 'критический' };




const историяHTML = (заголовок, число, шаги) => `<details class="hud-arc-more"><summary>${archive_('clock')}<span>${заголовок}</span>${число ? `<i class="hud-arc-count">${число}</i>` : ''}</summary>`
  + `<ol class="hud-arc-steps">${шаги.map(ш => `<li class="is-${ш.вид}"><span class="hud-arc-step-at">${ссылка(ш.at)}</span><span class="hud-arc-step-what">${ш.html}</span></li>`).join('')}</ol>${кнопкаСвернуть(шаги.length)}</details>`;


const РАСКРЫТЫЕ = new Set(['known', 'revealed']);
function вкладкаСекретов(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};
  const найдены = отчёт.secrets.filter(s => !поиск || [s.fact, s.firstFact, ...s.knows.flatMap(k => [k.name, k.source]), ...s.unaware]
    .some(x => String(x || '').toLowerCase().includes(поиск)));
  if (!найдены.length) return render_archive_(поиск, 'В этом отрезке секретов не было');
  const статусСейчас = (s) => String((s.statusHistory[s.statusHistory.length - 1] || {}).status || 'unknown').toLowerCase();
  const раскрыт = (s) => РАСКРЫТЫЕ.has(статусСейчас(s));
  const раскрытых = найдены.filter(раскрыт).length;
  const ряд = фильтрыHTML('secrets', [['all', 'Все', найдены.length], ['hidden', 'Нераскрытые', найдены.length - раскрытых], ['open', 'Раскрытые', раскрытых]]);
  const ф = фильтр('secrets');
  const список = найдены.filter(s => ф === 'all' || (ф === 'open') === раскрыт(s));
  const известны = найдены.filter(s => s.knows.length).length;
  const шапка = `<div class="hud-arc-note">Секретов: <b>${найдены.length}</b>, хоть кому-то известны: ${известны}. Сверху — секрет на последний момент, ниже — кто и когда о нём узнал.</div>`;
  if (!список.length) return шапка + ряд + render_archive_(true, '');

  return шапка + ряд + порцией('secrets', список.map(s => {
    const последний = s.statusHistory[s.statusHistory.length - 1] || { status: 'unknown', at: s.firstSeen };
    const знают = s.knows.length
      ? s.knows.map(k => `<span class="hud-arc-who">${(0,utils .ZD)(k.name)}</span>`).join('')
      : '<span class="hud-arc-who is-none">никто</span>';
    const неЗнают = s.unaware.map(n => `<span class="hud-arc-who is-out">${(0,utils .ZD)(n)}</span>`).join('');
    const уровень = s.level ? (ЯРЛЫКИ_УРОВНЯ[s.level] || s.level) : '';

    const шаги = [
      { at: s.firstSeen, вид: 'start', порядок: 0, html: `<b>Секрет появился</b>${s.firstFact && s.firstFact !== s.fact ? `<em>${(0,utils .ZD)(s.firstFact)}</em>` : ''}` },
      ...s.statusHistory.slice(1).map(h => ({ at: h.at, вид: 'status', порядок: 1, html: `<b>${(0,utils .ZD)(статус(h.status))}</b>` })),
      ...s.knows.map(k => ({ at: k.since, вид: 'learn', порядок: 2,
        html: `<b>${(0,utils .ZD)(k.name)}</b>${k.since === s.firstSeen ? '<small>в курсе с самого начала</small>' : ''}<em>${k.source ? (0,utils .ZD)(k.source) : 'как узнал(а) — не записано'}</em>` })),
    ].sort((a, b) => a.at - b.at || a.порядок - b.порядок);

    const ключ = Math.max(...шаги.map(ш => Number(ш.at) || 0));
    return { ключ, с: Number(s.firstSeen) || 0, html: `<article class="hud-arc-card hud-arc-secret lvl-${(0,utils .ZD)(s.level || 'none')}">
      <div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('lock')}</i><b>${(0,utils .ZD)(s.fact)}</b>${уровень ? `<span class="hud-arc-tag">${(0,utils .ZD)(уровень)}</span>` : ''}</div>
      <div class="hud-arc-state"><span class="hud-arc-badge is-${(0,utils .ZD)(последний.status)}">${(0,utils .ZD)(статус(последний.status))}</span><span class="hud-arc-since">${ссылка(последний.at)}</span></div>
      <div class="hud-arc-row"><label>Знают</label><div>${знают}</div></div>
      ${неЗнают ? `<div class="hud-arc-row"><label>Не знают</label><div>${неЗнают}</div></div>` : ''}
      ${историяHTML('Кто и когда узнал', s.knows.length, шаги)}
      <div class="hud-arc-foot">появился ${ссылка(s.firstSeen)} · последнее упоминание ${ссылка(s.lastSeen)}</div>
    </article>` };
  }).sort(новыеСверху).map(к => к.html));
}

const ЯРЛЫКИ_РУЖЬЯ = { open: 'висит', building: 'назревает', fired: 'выстрелило' };

function вкладкаРужей(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};
  if (!Array.isArray(отчёт.guns)) return '<div class="hud-arc-empty">Этот отчёт посчитан до появления ружей — нажмите «пересчитать».</div>';
  const найдены = отчёт.guns.filter(g => !поиск || [g.setup, g.firstSetup, g.tiedTo].some(x => String(x || '').toLowerCase().includes(поиск)));
  if (!найдены.length) return render_archive_(поиск, 'В этом отрезке ружей не было');
  const сейчас = (g) => (g.statusHistory[g.statusHistory.length - 1] || {}).status || 'open';
  const сколько = (ст) => найдены.filter(g => сейчас(g) === ст).length;
  const ряд = фильтрыHTML('guns', [['all', 'Все', найдены.length], ['open', 'Висят', сколько('open')], ['building', 'Назревают', сколько('building')], ['fired', 'Выстрелили', сколько('fired')]]);
  const ф = фильтр('guns');
  const список = найдены.filter(g => ф === 'all' || сейчас(g) === ф);
  const открытых = найдены.filter(g => сейчас(g) !== 'fired').length;
  const шапка = `<div class="hud-arc-note">Незакрытых нитей: <b>${открытых}</b> из ${найдены.length}. Выстрелившие остаются здесь вместе с моментом, когда это случилось.</div>`;
  if (!список.length) return шапка + ряд + render_archive_(true, '');
  return шапка + ряд + порцией('guns', список.map(g => {
    const последний = g.statusHistory[g.statusHistory.length - 1] || { status: 'open', at: g.firstSeen };
    const шаги = [
      { at: g.firstSeen, вид: 'start', html: `<b>Нить появилась</b>${g.firstSetup && g.firstSetup !== g.setup ? `<em>${(0,utils .ZD)(g.firstSetup)}</em>` : ''}` },
      ...g.statusHistory.slice(1).map(h => ({ at: h.at, вид: 'status', html: `<b>${(0,utils .ZD)(ЯРЛЫКИ_РУЖЬЯ[h.status] || h.status)}</b>` })),
    ];
    return { ключ: Number(последний.at) || 0, с: Number(g.firstSeen) || 0, html: `<article class="hud-arc-card hud-arc-gun is-${(0,utils .ZD)(последний.status)}">
      <div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_(последний.status === 'fired' ? 'burst' : 'target')}</i><b>${(0,utils .ZD)(g.setup)}</b></div>
      <div class="hud-arc-state"><span class="hud-arc-badge is-${(0,utils .ZD)(последний.status)}">${(0,utils .ZD)(ЯРЛЫКИ_РУЖЬЯ[последний.status] || последний.status)}</span><span class="hud-arc-since">${ссылка(последний.at)}</span></div>
      ${g.tiedTo ? `<div class="hud-arc-row"><label>Связано с</label><div>${g.tiedTo.split(/\s*,\s*/).map(x => `<span class="hud-arc-who">${(0,utils .ZD)(x)}</span>`).join('')}</div></div>` : ''}
      ${шаги.length > 1 || шаги[0].html.includes('<em>') ? историяHTML('История нити', 0, шаги) : ''}
      <div class="hud-arc-foot">появилась ${ссылка(g.firstSeen)} · последнее упоминание ${ссылка(g.lastSeen)}</div>
    </article>` };
  }).sort(новыеСверху).map(к => к.html));
}


function графикДоверия(записи) {
  const точки = [записи[0].было, ...записи.map(з => з.стало)];
  const минимум = точки.some(т => т < 0) ? -100 : 0;
  const x = i => (i / Math.max(1, точки.length - 1) * 200).toFixed(1);
  const y = v => (40 - 38 * (Math.max(минимум, Math.min(100, v)) - минимум) / (100 - минимум)).toFixed(1);
  return `<svg class="hud-arc-trust" viewBox="0 0 200 42" preserveAspectRatio="none" aria-hidden="true"><path d="M${точки.map((v, i) => `${x(i)} ${y(v)}`).join('L')}"/></svg>`;
}

function причиныДоверия(записи) {
  const строки = записи.filter(з => з.почему || з.шрам || Math.abs(з.d) >= 15).reverse().map(з => `<div class="hud-arc-row"><label class="${з.d > 0 ? 'is-up' : 'is-down'}">${з.d > 0 ? '+' : ''}${з.d}${з.шрам ? ' 🩹' : ''}</label><div class="hud-arc-path">${(0,utils .ZD)((0,turn_notes .b0)(з.почему) || 'без причины')} ${ссылка(з.индекс)}</div></div>`);
  return строки.slice(0, СТРОК_ОТНОШЕНИЙ).join('') + ещёHTML(строки.slice(СТРОК_ОТНОШЕНИЙ));
}
function поворотыДоверия(поиск) {
  const пары = new Map();
  for (const з of (0,turn_notes .UT)()) {
    const имя = `${(0,utils .FQ)(з.кто)} → ${(0,utils .FQ)(з.кому)}`;
    if (поиск && !(имя + ' ' + з.почему).toLowerCase().includes(поиск)) continue;
    if (!пары.has(имя)) пары.set(имя, []);
    пары.get(имя).push(з);
  }
  return [...пары].map(([имя, записи]) => ({ вид: 'trust', менялись: true, ключ: Math.max(...записи.map(з => Number(з.индекс) || 0)), с: Number(записи[0].индекс) || 0,
    html: `<div class="hud-arc-card"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('heart')}</i><b>${(0,utils .ZD)(имя)}</b><span class="hud-arc-tag">доверие</span></div>${графикДоверия(записи)}`
    + причиныДоверия(записи) + `</div>` }));
}

const СТРОК_ОТНОШЕНИЙ = 6;
function вкладкаОтношений(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};
  сброситьОтложенное();
  const карточки = поворотыДоверия(поиск);
  for (const субъект of Object.keys(отчёт.relations)) {
    const цели = отчёт.relations[субъект];
    const строки = Object.keys(цели).filter(цель => !поиск ||
      субъект.toLowerCase().includes(поиск) || цель.toLowerCase().includes(поиск) ||
      цели[цель].some(c => c.rel.toLowerCase().includes(поиск)))

      .map(цель => ({ цель, at: Math.max(...цели[цель].map(c => Number(c.at) || 0)), смен: цели[цель].length - 1 }))
      .sort((a, b) => b.at - a.at);
    if (!строки.length) continue;
    const строка = ({ цель, смен }) => {
      const путь = путьHTML(цели[цель].map(c => `<span class="hud-arc-status">${(0,utils .ZD)(c.rel)} ${ссылка(c.at)}</span>`), 2, поиск);
      const менялось = смен ? `<span class="hud-arc-tag">${смен} смен${смен === 1 ? 'а' : ''}</span>` : '';
      return `<div class="hud-arc-row"><label>→ ${(0,utils .ZD)((0,utils .FQ)(цель))}</label><div class="hud-arc-path">${путь}${менялось}</div></div>`;
    };
    const лишние = строки.slice(СТРОК_ОТНОШЕНИЙ);
    карточки.push({ вид: 'rel', менялись: строки.some(x => x.смен), ключ: строки[0].at, с: Math.min(...строки.map(x => x.at)), html: `<div class="hud-arc-card">
      <div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('head')}</i><b>${(0,utils .ZD)((0,utils .FQ)(субъект))}</b></div>
      ${строки.slice(0, СТРОК_ОТНОШЕНИЙ).map(строка).join('')}
      ${ещёHTML(лишние.map(строка))}
    </div>` });
  }

  const ф = фильтр('relations');
  const кривые = ф === 'changed' ? '' : кривыеДоверияHTML(отчёт, поиск, ссылка, ещёHTML, отложитьHTML);
  if (!карточки.length) return кривые || (поиск ? render_archive_(true, '') : '<div class="hud-arc-empty">В этом отрезке отношения не менялись</div>');
  const ряд = фильтрыHTML('relations', [['all', 'Все', карточки.length], ['changed', 'Менялись', карточки.filter(к => к.менялись).length], ['trust', 'Доверие', карточки.filter(к => к.вид === 'trust').length]]);
  const список = карточки.filter(к => ф === 'all' || (ф === 'trust' ? к.вид === 'trust' : к.менялись));
  if (!список.length) return ряд + кривые + render_archive_(true, '');
  return ряд + кривые + порцией('relations', список.sort(новыеСверху).map(к => к.html));
}




const render_archive_0 = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

function графикРепутации(точки) {
  const мин = Math.min(...точки), макс = Math.max(...точки), размах = Math.max(10, макс - мин);
  const низ = (мин + макс - размах) / 2;
  const x = i => (i / Math.max(1, точки.length - 1) * 200).toFixed(1);
  const y = v => (38 - 34 * (v - низ) / размах).toFixed(1);
  return `<svg class="hud-arc-trust" viewBox="0 0 200 42" preserveAspectRatio="none" aria-hidden="true"><path d="M${точки.map((v, i) => `${x(i)} ${y(v)}`).join('L')}"/></svg>`;
}
function вкладкаРепутации(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};
  const линии = ((отчёт && отчёт.reputation) || []).filter(л => !поиск
    || [л.name, л.target, л.attitude, л.startWhy, ...л.changes.map(с => с.why)].join(' ').toLowerCase().includes(поиск));
  if (!линии.length) return render_archive_(поиск, 'В этом отрезке нет фракций и репутации');
  const карточки = линии.map(л => {
    const путь = [л.start, ...л.changes.map(с => с.to)].map(render_archive_0).join(' → ');
    const график = л.changes.length ? графикРепутации([л.start, ...л.changes.map(с => с.to)]) : '';
    const строка = (с) => `<div class="hud-arc-row"><label class="${с.to > с.from ? 'is-up' : 'is-down'}">${с.to > с.from ? '+' : '−'}${Math.abs(с.to - с.from)}</label><div class="hud-arc-path">${render_archive_0(с.from)} → ${render_archive_0(с.to)}${с.why ? ` · ${(0,utils .ZD)(с.why)}` : ''} ${ссылка(с.at)}</div></div>`;
    const сдвиги = л.changes.slice().reverse();
    const лишние = сдвиги.slice(СТРОК_ОТНОШЕНИЙ);
    const итог = (л.now ?? л.start) - л.start;
    return { куда: итог > 0 ? 'up' : итог < 0 ? 'down' : '', ключ: л.touched ?? л.changes.at(-1)?.at ?? л.firstSeen, с: л.firstSeen, html: `<div class="hud-arc-card"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('shield')}</i><b>${(0,utils .ZD)(л.name)}</b>${л.target ? `<span class="hud-arc-tag">→&nbsp;${(0,utils .ZD)((0,utils .FQ)(л.target))}</span>` : ''}</div>`
      + график
      + `<div class="hud-arc-row"><label>сейчас</label><div class="hud-arc-path"><b>${render_archive_0(л.now ?? л.start)}</b>${л.attitude ? ' · ' + (0,utils .ZD)(л.attitude) : ''}</div></div>`
      + (л.changes.length ? `<div class="hud-arc-row"><label>путь</label><div class="hud-arc-path">${путь}</div></div>` : '')
      + `<div class="hud-arc-row"><label>впервые</label><div class="hud-arc-path">${render_archive_0(л.start)}${л.startWhy ? ` · ${(0,utils .ZD)(л.startWhy)}` : ''} ${ссылка(л.firstSeen)}</div></div>`
      + сдвиги.slice(0, СТРОК_ОТНОШЕНИЙ).map(строка).join('')
      + ещёHTML(лишние.map(строка))
      + `</div>` };
  });

  const ряд = фильтрыHTML('reputation', [['all', 'Все', карточки.length], ['up', 'Выросли', карточки.filter(к => к.куда === 'up').length], ['down', 'Упали', карточки.filter(к => к.куда === 'down').length]]);
  const список = карточки.filter(к => фильтр('reputation') === 'all' || к.куда === фильтр('reputation'));
  if (!список.length) return ряд + render_archive_(true, '');
  return ряд + порцией('reputation', список.sort(новыеСверху).map(к => к.html));
}



const имяМатери = (кто) => кто === 'user' ? (window.SillyTavern?.getContext?.()?.name1 || 'Игрок') : (0,utils .FQ)(String(кто).replace(/^char:/, ''));
const названиеИсхода = (з) => з.вид === 'birth' ? (з.было > 1 ? 'Роды, ' + з.было : 'Роды')
  : (conception .ng[з.вид] || conception .ng.miscarriage).имя + (з.часть ? ` одного из ${з.было}` : '');



const ЭТО_ИГРОК = (з, имя) => з.кто === 'user' ? (э) => э.player || (0,names .xu)(э.name, имя) : (э) => (0,names .xu)(э.name, имя);
function беременностиОтчёта(отчёт) {
  const эпизоды = (Array.isArray(отчёт && отчёт.pregnancies) ? отчёт.pregnancies : []).map(э => ({ ...э, запись: null }));
  const свободные = [];
  for (const з of (0,conception .cM)()) {
    const имя = имяМатери(з.кто), чья = ЭТО_ИГРОК(з, имя);

    const к = Number.isInteger(з.сообщение) ? з.сообщение : null;
    const э = эпизоды.filter(x => !x.запись && чья(x)).find(x => к !== null ? к >= x.from - 2 && к <= x.to + 30 : !!x.outcome);
    if (э) э.запись = з; else свободные.push(з);
  }
  return { эпизоды, свободные };
}
const срокТекстом = (с, по) => с !== null && по !== null && с !== по ? `с ${с}-й по ${по}-ю неделю` : (по ?? с) !== null ? `${по ?? с}-я неделя` : '';


const ИСХОДЫ_УГРОЗЫ = { keep: 'беременность сохранится', one: 'один малыш не выживет', all: 'беременность не сохранить' };
const метка = (вид, текст) => `<span class="hud-arc-badge is-${вид}">${(0,utils .ZD)(текст)}</span>`;

const меткаОсмотра = (вид, неделя, итог) => `<span class="hud-arc-badge is-${вид}"><span>${неделя}-я неделя:</span> <span>${(0,utils .ZD)(итог)}</span></span>`;
function осложненияHTML(кто, з) {
  let список = [];
  try { список = (0,conception .ue)(кто, з && з.был ? з.был : null); } catch (_) { список = []; }
  const осмотры = список.filter(о => о.вид === 'exam').sort((a, b) => a.порог - b.порог).map(о => о.закрыт ? меткаОсмотра('unknown', о.порог, 'не открыт')
    : о.что.length ? о.что.map(т => меткаОсмотра('known', о.порог, т)).join('') : меткаОсмотра('birth', о.порог, 'в норме')).join('');
  const у = список.find(о => о.вид === 'threat');
  const угроза = у ? (у.закрыт ? метка('unknown', 'исход не открыт') : метка(у.итог === 'keep' ? 'birth' : 'known', ИСХОДЫ_УГРОЗЫ[у.итог] || у.итог)) : '';
  return (осмотры ? '<dt>Осмотры</dt><dd class="hud-arc-tags">' + осмотры + '</dd>' : '')
    + (угроза ? '<dt>Угроза прерывания</dt><dd class="hud-arc-tags">' + угроза + '</dd>' : '')
    + (з && з.осложнение ? '<dt>Осложнение</dt><dd class="hud-arc-tags">' + метка('known', 'операция, травма или инфекция') + '</dd>' : '');
}

const чтоСлучилось = (з, э) => {
  const т = (з && з.текст ? з.текст.replace(/^[^—]*\d[^—]*—\s*/, '') : (э && э.outcome ? э.outcome.text : '')).trim();
  return т && !/^\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?(?:,?\s*\d{1,2}:\d{2})?$/.test(т) ? т : '';
};



function зачатияБезХодов(эпизоды, свободные) {
  let список = [];
  try { список = (0,conception .FE)(); } catch (_) { список = []; }
  return список.filter(з => {
    const имя = имяМатери(з.кто), чья = ЭТО_ИГРОК(з, имя);

    return !эпизоды.some(э => чья(э) && !э.запись && !э.outcome) && !свободные.some(с => с.кто === з.кто && Number.isFinite(с.дата) && Number.isFinite((0,conception .Yb)(з.когда)) && с.дата >= (0,conception .Yb)(з.когда));
  });
}
const видБеременности = (вид) => (вид === 'going' || вид === 'quiet' ? 'going' : вид === 'birth' ? 'birth' : 'lost');
function вкладкаБеременностей(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};
  const { эпизоды, свободные } = беременностиОтчёта(отчёт);
  const есть = (...части) => !поиск || части.join(' ').toLowerCase().includes(поиск);
  const карточки = [];

  const добавить = (html, вид, ключ, с) => карточки.push({ html, вид: видБеременности(вид), ключ: Number(ключ) || 0, с: Number(с) || 0 });
  for (const э of эпизоды) {
    const з = э.запись;
    const исход = з ? названиеИсхода(з) : э.outcome ? (э.outcome.kind === 'birth' ? 'Роды' : 'Потеря') : '';

    const молчит = !исход && отчёт.range && э.to < отчёт.range.to - 40;
    const вид = з ? з.вид : э.outcome ? э.outcome.kind : молчит ? 'quiet' : 'going';
    const ярлык = исход || (молчит ? 'нет вестей' : 'идёт');
    if (!есть(э.name, ярлык, э.father, э.knows, э.state, э.due, э.symptoms, чтоСлучилось(з, э))) continue;
    const когдаИсход = з && Number.isFinite(з.дата) ? (0,conception .J2)(з.дата) : э.outcome ? э.outcome.date : '';
    const период = э.dateFrom && э.dateTo && э.dateFrom !== э.dateTo ? `${э.dateFrom} — ${э.dateTo}` : (э.dateTo || э.dateFrom);
    const ключЭп = з && Number.isInteger(з.сообщение) ? Math.max(з.сообщение, э.to) : э.to;
    добавить(`<article class="hud-arc-card hud-arc-preg is-${(0,utils .ZD)(вид)}">`
      + `<div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_(вид === 'going' ? 'hearts' : вид === 'birth' ? 'star' : 'heartbreak')}</i><b>${(0,utils .ZD)(э.name)}</b><span class="hud-arc-badge is-${(0,utils .ZD)(вид)}">${(0,utils .ZD)(ярлык)}</span></div>`
      + `<dl>`
      + (срокТекстом(э.weekFrom, з && Number.isFinite(з.неделя) ? з.неделя : э.weekTo) ? `<dt>Срок</dt><dd>${(0,utils .ZD)(срокТекстом(э.weekFrom, з && Number.isFinite(з.неделя) ? з.неделя : э.weekTo))}</dd>` : '')
      + (период ? `<dt>В сюжете</dt><dd>${(0,utils .ZD)(период)}</dd>` : '')
      + (когдаИсход ? `<dt>${(0,utils .ZD)(исход || 'Исход')}</dt><dd>${(0,utils .ZD)(когдаИсход)}</dd>` : '')
      + (э.due && вид === 'going' ? `<dt>Роды ожидаются</dt><dd>${(0,utils .ZD)(э.due)}</dd>` : '')
      + ((з && з.отец) || э.father ? `<dt>Отец</dt><dd>${(0,utils .ZD)((0,utils .FQ)((з && з.отец) || э.father))}</dd>` : '')
      + `<dt>Кто знает</dt><dd>${(0,utils .ZD)(безПриставок((з && з.знают) || э.knows) || 'не записано')}</dd>`
      + (э.state ? `<dt>${вид === 'going' ? 'Как проходит' : 'Как проходила'}</dt><dd>${(0,utils .ZD)(э.state)}</dd>` : '')
      + (э.symptoms ? `<dt>Симптомы</dt><dd>${(0,utils .ZD)(э.symptoms)}</dd>` : '')
      + (э.visit && вид === 'going' ? `<dt>${(0,era .zO)() ? 'Визит повитухи' : 'Визит к врачу'}</dt><dd>${(0,utils .ZD)(э.visit)}</dd>` : '')
      + осложненияHTML(з ? з.кто : (э.player ? 'user' : э.name), з)
      + (чтоСлучилось(з, э) ? `<dt>Что случилось</dt><dd>${(0,utils .ZD)(чтоСлучилось(з, э))}</dd>` : '')
      + `</dl>${Array.isArray(э.course) && э.course.length > 1 ? историяHTML(вид === 'going' ? 'Как проходит' : 'Как проходила', э.course.length, э.course.map((c, i) => ({ at: c.at, вид: i ? 'status' : 'start', html: `<b>${(0,utils .ZD)(c.text)}</b>` }))) : ''}<div class="hud-arc-foot">ходы ${ссылка(э.from)} — ${ссылка(э.to)}${з && Number.isInteger(з.сообщение) && з.сообщение !== э.to ? ` · исход ${ссылка(з.сообщение)}` : ''}</div></article>`, вид, ключЭп, э.from);
  }


  for (const з of свободные) {
    if (!есть(имяМатери(з.кто), названиеИсхода(з), з.отец, з.знают)) continue;
    добавить(`<article class="hud-arc-card hud-arc-preg is-${з.вид}"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_(з.вид === 'birth' ? 'star' : 'heartbreak')}</i><b>${(0,utils .ZD)(имяМатери(з.кто))}</b><span class="hud-arc-badge is-${з.вид}">${(0,utils .ZD)(названиеИсхода(з))}</span></div>`
      + `<dl>${Number.isFinite(з.дата) ? `<dt>Когда</dt><dd>${(0,conception .J2)(з.дата)}</dd>` : ''}`
      + (Number.isFinite(з.неделя) ? `<dt>Срок</dt><dd>${з.неделя}-я неделя</dd>` : '')
      + (з.отец ? `<dt>Отец</dt><dd>${(0,utils .ZD)((0,utils .FQ)(з.отец))}</dd>` : '')
      + `<dt>Кто знает</dt><dd>${з.знают ? (0,utils .ZD)(безПриставок(з.знают)) : 'не записано'}</dd>`
      + осложненияHTML(з.кто, з)
      + (чтоСлучилось(з, null) ? `<dt>Что случилось</dt><dd>${(0,utils .ZD)(чтоСлучилось(з, null))}</dd>` : '') + `</dl>`
      + (Number.isInteger(з.сообщение) ? `<div class="hud-arc-foot">исход ${ссылка(з.сообщение)}</div>` : '') + `</article>`,
      з.вид, Number.isInteger(з.сообщение) ? з.сообщение : (Number.isFinite(з.дата) ? -1 : -2), з.дата);
  }

  const послед = отчёт.range ? отчёт.range.to : 0;
  for (const з of зачатияБезХодов(эпизоды, свободные)) {
    const имя = имяМатери(з.кто);
    if (!есть(имя, 'идёт')) continue;
    const дата = (0,conception .Yb)(з.когда);
    добавить(`<article class="hud-arc-card hud-arc-preg is-going"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('hearts')}</i><b>${(0,utils .ZD)(имя)}</b><span class="hud-arc-badge is-going">идёт</span></div>`
      + `<dl>${Number.isFinite(дата) ? `<dt>Зачатие</dt><dd>${(0,conception .J2)(дата)}</dd>` : ''}<dt>Кто знает</dt><dd>не записано</dd>${осложненияHTML(з.кто, null)}</dl>`
      + `<div class="hud-arc-foot">по записи зачатия: в HUD ходов беременности ещё нет</div></article>`, 'going', послед + 1, послед + 1);
  }
  if (!карточки.length) return render_archive_(поиск, 'Беременностей в этом отрезке не было');
  const идут = карточки.filter(к => к.вид === 'going').length;
  const ряд = фильтрыHTML('pregnancies', [['all', 'Все', карточки.length], ['going', 'Идут', идут], ['birth', 'Роды', карточки.filter(к => к.вид === 'birth').length], ['lost', 'Прервались', карточки.filter(к => к.вид === 'lost').length]]);
  const ф = фильтр('pregnancies');
  const список = карточки.filter(к => ф === 'all' || к.вид === ф);
  const шапка = `<div class="hud-arc-note">Беременностей: <b>${карточки.length}</b>${идут ? `, идут сейчас: ${идут}` : ''}. Срок и даты — по HUD ходов, исход — по отметке родов или потери.</div>`;
  return шапка + ряд + (список.length ? порцией('pregnancies', список.sort(новыеСверху).map(к => к.html)) : render_archive_(true, '')) + журналБеременностейHTML();
}
function журналБеременностейHTML() {
  const журнал = (0,conception .jg)();
  if (!журнал.length) return '';
  return `<details class="hud-arc-card hud-arc-preglog"><summary>Журнал событий</summary><ul>${журнал.slice(-40).reverse().map(з => `<li>${Number.isFinite(з.дата) ? `<time>${(0,conception .J2)(з.дата)}</time> ` : ''}<b>${(0,utils .ZD)(имяМатери(з.кто))}</b> ${(0,utils .ZD)(з.что)}</li>`).join('')}</ul>`
    + `<button type="button" class="hud-arc-again" data-arc-preglog="1">Скачать журнал</button>${кнопкаСвернуть(журнал.length)}</details>`;
}

function вкладкаХронологии(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};





  const прошлое = (x) => (x && x.past ? { past: 1, t: x.t ?? null, someday: x.someday ? 1 : 0, label: x.label || '', stream: x.stream || 1 } : {});
  const все = [
    ...отчёт.dates.map(d => ({ at: d.at, kind: 'date', raw: d.date, text: d.date + (d.time ? `, ${String(d.time).split(/\s*\|\s*/).filter(Boolean).join(' · ')}` : ''), ...прошлое(d) })),
    ...отчёт.locations.map(l => ({ at: l.at, kind: 'place', text: l.place, ...прошлое(l) })),
    ...(0,conception .cM)().filter(з => Number.isInteger(з.сообщение)).map(з => ({ at: з.сообщение, kind: 'life', значок: з.вид === 'birth' ? 'star' : 'heartbreak', text: `${названиеИсхода(з)} · ${имяМатери(з.кто)}` })),

    ...(Array.isArray(отчёт.pregnancies) ? отчёт.pregnancies : []).map(э => ({ at: э.from, kind: 'life', значок: 'hearts', text: `Беременность · ${(0,utils .FQ)(э.name)}${Number.isFinite(э.weekFrom) ? ` · ${э.weekFrom}-я неделя` : ''}` })),


  ].sort((a, b) => a.at - b.at || (a.kind === 'date' ? 0 : 1) - (b.kind === 'date' ? 0 : 1));
  const найдены = все.filter(e => !поиск || e.text.toLowerCase().includes(поиск));
  if (!найдены.length) return render_archive_(поиск, 'В этом отрезке сцена не менялась');

  const дней = отчёт.stats.storyDays;
  const годы = Array.isArray(отчёт.stats.flashbackYears) ? отчёт.stats.flashbackYears : [];
  const толькоПрошлое = дней === null && !!отчёт.stats.flashbacks && !отчёт.dates.some(d => !d.past);
  const флешбэки = толькоПрошлое ? '' : годы.length ? ` <span>Плюс флешбэки: ${годы.join(', ')}.</span>` : отчёт.stats.flashbacks ? ' <span>Плюс флешбэки без даты.</span>' : '';
  const шапка = `<div class="hud-arc-note">${толькоПрошлое ? 'В этом отрезке только флешбэки — у настоящего дат нет.' : дней === null
    ? 'Длительность сюжета посчитать не вышло: даты в HUD записаны в свободной форме.'
    : `В сюжете прошло <b>${дней}</b> ${render_archive_2(дней, 'день', 'дня', 'дней')} — по датам из HUD.`}${флешбэки}</div>`;
  const сколько = (вид) => найдены.filter(e => e.kind === вид).length;
  const ряд = фильтрыHTML('timeline', [['all', 'Все', найдены.length], ['date', 'Даты', сколько('date')], ['place', 'Места', сколько('place')], ['life', 'Беременности', сколько('life')]]);
  const ф = фильтр('timeline');





  const дни = [];
  const последний = new Map();
  for (const e of все) {
    const поток = e.past ? 'f' + e.stream : 'n';
    let д = последний.get(поток);
    if (e.kind === 'date' || !д) {

      if (e.kind === 'date' && д && д.дата && д.дата.raw === e.raw) { последний.set(поток, д); continue; }
      д = { дата: e.kind === 'date' ? e : null, события: [], past: !!e.past, someday: !!e.someday, t: e.past ? e.t : (e.kind === 'date' ? (0,history_analyzer .kz)(e.raw) : null), label: e.label || '' };
      дни.push(д);
      последний.set(поток, д);
    }
    if (e.kind !== 'date') д.события.push(e);
  }



  const линия = дни.filter(д => !д.past);
  const когдаТо = дни.filter(д => д.past && (д.someday || !Number.isFinite(д.t)));
  const датированные = дни.filter(д => д.past && !д.someday && Number.isFinite(д.t)).sort((а, б) => а.t - б.t);
  for (const д of датированные) {
    let куда = линия.findIndex(x => !x.past && Number.isFinite(x.t) && x.t > д.t);
    if (куда < 0) куда = линия.some(x => !x.past && Number.isFinite(x.t)) ? линия.length : 0;

    while (куда > 0 && линия[куда - 1].past && Number.isFinite(линия[куда - 1].t) && линия[куда - 1].t > д.t) куда--;
    линия.splice(куда, 0, д);
  }
  const подходит = (e) => (!поиск || e.text.toLowerCase().includes(поиск)) && (ф === 'all' || e.kind === ф);
  const ИКОНКИ_СОБЫТИЙ = { date: 'calendar', when: 'calendar', place: 'pin', life: 'heartbreak' };

  const меткаПрошлого = (д) => `<span class="hud-arc-past">${(0,utils .ZD)(/назад|ago/i.test(д.label) ? д.label : 'прошлое')}</span>`;
  const строкаДаты = (e, д) => `<div class="hud-arc-event is-date"><span class="hud-arc-dot"></span><span class="hud-arc-when">${archive_('calendar')}<b>${(0,utils .ZD)(e.text)}</b>${д.past ? меткаПрошлого(д) : ''}</span>${ссылка(e.at, 'none')}</div>`;
  const строка = (e) => `<div class="hud-arc-event is-${e.kind}"><span class="hud-arc-dot"></span><span class="hud-arc-when">${archive_(e.значок || ИКОНКИ_СОБЫТИЙ[e.kind])}${(0,utils .ZD)(e.text)}</span>${ссылка(e.at, 'time')}</div>`;
  const деньHTML = (д) => {
    const события = д.события.filter(подходит).reverse();
    const датаПодходит = д.дата && подходит(д.дата);
    if (!события.length && !датаПодходит) return '';
    return `<div class="hud-arc-timeline${д.past ? ' is-past' : ''}">` + (д.дата ? строкаДаты(д.дата, д) : '') + события.map(строка).join('') + '</div>';
  };
  const блоки = линия.slice().reverse().map(деньHTML).filter(Boolean);


  const раньше = когдаТо.slice().reverse().flatMap(д => [...д.события.filter(подходит).reverse().map(строка), ...(д.дата && подходит(д.дата) ? [строка({ ...д.дата, kind: 'when' })] : [])]);
  if (раньше.length) блоки.push(`<div class="hud-arc-timeline is-past is-someday"><div class="hud-arc-event is-date"><span class="hud-arc-dot"></span><span class="hud-arc-when">${archive_('hourglass')}<b>Когда-то раньше</b><span class="hud-arc-past">прошлое без даты</span></span></div>${раньше.join('')}</div>`);
  if (!блоки.length) return шапка + ряд + render_archive_(true, '');
  return шапка + ряд + порцией('timeline', блоки);
}



const НОТА = '<svg class="hud-arc-st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0 M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0"/></svg>';
function трекиГлавы(треки) {
  return '<ol class="hud-arc-st-list">' + треки.map(т => `<li class="${т.ok === false ? 'is-unfound' : ''}">`
    + (т.art ? `<img src="${(0,utils .ZD)(т.art)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '<i class="hud-arc-st-blank" aria-hidden="true"></i>')
    + `<span class="hud-arc-st-tt"><b>${(0,utils .ZD)(т.t)}</b><em>${(0,utils .ZD)(т.a)}</em></span><span class="hud-arc-st-go">${(0,music .eZ)(т)}</span></li>`).join('') + '</ol>';
}
function вкладкаСаундтрека(отчёт, поиск) {
  моменты = (отчёт && отчёт.moments) || {};
  if (!Array.isArray(отчёт.soundtrack)) return '<div class="hud-arc-empty">Отчёт посчитан до появления саундтрека — нажмите «пересчитать».</div>';
  const есть = (г) => !поиск || [г.label, г.place, г.date, ...(г.soundtrack || []).flatMap(т => [т.a, т.t]), ...((г.scene && г.scene.tracks) || []).flatMap(т => [т.a, т.t])]
    .some(x => String(x || '').toLowerCase().includes(поиск));
  const главы = отчёт.soundtrack.map((г, n) => ({ ...г, n })).filter(есть);
  if (!главы.length) return `<div class="hud-arc-empty">${поиск ? 'По запросу ничего не нашлось' : 'В этом отрезке музыку не подбирали — включите «Музыку сцены» в настройках'}</div>`;
  const дни = [];
  for (const г of главы) {
    const день = г.date || (дни.length ? дни[дни.length - 1].день : '');
    if (!дни.length || дни[дни.length - 1].день !== день) дни.push({ день, главы: [] });
    дни[дни.length - 1].главы.push(г);
  }
  const треков = отчёт.stats && отчёт.stats.soundtrackTracks;
  const шапка = `<div class="hud-arc-note">${главы.length} ${главы.length === 1 ? 'глава' : главы.length < 5 ? 'главы' : 'глав'} саундтрека${треков ? ', треков — ' + треков : ''}. Глава — ходы, пока играла одна подборка.</div>`;
  return шапка + порцией('soundtrack', дни.reverse().map(д => `<div class="hud-arc-st-day"><div class="hud-arc-st-date">${(0,utils .ZD)(д.день || 'Дата не указана')}</div>`
    + д.главы.slice().reverse().map(г => {
      const ходы = г.from === г.to ? ссылка(г.from) : ссылка(г.from) + '<i>–</i>' + ссылка(г.to);
      const телефон = г.phone && г.phone.tracks && г.phone.tracks.length
        ? `<div class="hud-arc-st-phone">В телефоне у ${(0,utils .ZD)((0,utils .FQ)(г.phone.owner || ''))}: ${г.phone.tracks.slice(0, 4).map(т => (0,utils .ZD)(т.a + ' — ' + т.t)).join('; ')}</div>` : '';
      return `<div class="hud-arc-card hud-arc-st">
        <div class="hud-arc-card-head">${НОТА}<b>${(0,utils .ZD)(г.label || 'Подборка')}</b>${г.why ? `<span class="hud-arc-tag">${(0,utils .ZD)(г.why)}</span>` : ''}</div>
        <div class="hud-arc-st-meta">${г.place ? (0,utils .ZD)(г.place) + ' · ' : ''}ходы ${ходы}<button type="button" class="hud-arc-st-mt" data-arc-mt="${г.n}" title="Отдать саундтрек главы в очередь MoodTube">в очередь MoodTube</button></div>
        ${(г.soundtrack || []).length ? трекиГлавы(г.soundtrack) : ''}
        ${г.scene && г.scene.tracks && г.scene.tracks.length ? `<div class="hud-arc-st-sub">В сцене${г.scene.src ? ': ' + (0,utils .ZD)(г.scene.src) : ''}</div>${трекиГлавы(г.scene.tracks)}` : ''}
        ${телефон}
      </div>`;
    }).join('') + '</div>'));
}

function вкладкаСтатистики(отчёт) {
  моменты = (отчёт && отчёт.moments) || {};
  const s = отчёт.stats;
  const плитка = (значение, подпись, пояснение) => `<div class="hud-arc-tile">
    <b>${(0,utils .ZD)(String(значение))}</b><span>${(0,utils .ZD)(подпись)}</span>
    ${пояснение ? `<small>${(0,utils .ZD)(пояснение)}</small>` : ''}</div>`;

  const доля = s.totalMessages ? Math.round(s.withHud / s.totalMessages * 100) : 0;
  const плитки = [
    плитка(s.totalMessages, 'сообщений в отрезке'),

    плитка(s.withHud, 'из них с HUD', доля + '% отрезка' + (s.fromChronicle ? ', ' + s.fromChronicle + ' — из летописи' : '') + (s.chronicleOnly ? ', ещё ' + s.chronicleOnly + ' — из летописи, которых в чате нет' : '')),
    плитка(s.brokenHud, 'HUD не прочитались', s.brokenHud ? 'обычно ответ оборвался' : 'все прочитались'),
    плитка(s.uniqueCharacters, 'персонажей'),
    плитка(s.storyDays === null ? '—' : s.storyDays, `${render_archive_2(Number(s.storyDays) || 0, 'день', 'дня', 'дней')} в сюжете`, s.storyDays === null ? 'даты не разобрались' : (s.datesFromTags ? 'часть дат — из тега <time>' : '')),
    плитка(s.uniqueLocations, 'мест', s.locationChanges + ' переходов между ними'),
    плитка(s.moodChanges, 'смен настроения'),
    плитка(s.secretsTotal, 'секретов', s.secretsRevealedToSomeone + ' хоть кому-то известны'),
    плитка(s.relationPairs, 'связей между героями', 'кто к кому как относится'),
    плитка(s.gunsTotal ?? '—', 'ружей', s.gunsTotal ? `${s.gunsFired} выстрелило` : ''),
  ].join('');



  const погода = s.weather.length
    ? `<div class="hud-arc-card"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('cloud')}</i><b>Погода</b><small class="hud-arc-head-note">сколько ходов</small></div>
        <div class="hud-arc-row"><div>${s.weather.map(w => `<span class="hud-arc-who"${w.example ? ` title="${(0,utils .ZD)('например: ' + w.example)}"` : ''}>${(0,utils .ZD)(w.kind)} <small>×${w.times}</small></span>`).join('')}</div></div></div>`
    : '';

  const люди = s.characters.length
    ? `<div class="hud-arc-card"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('mask')}</i><b>Кто встречался</b></div>
        <div class="hud-arc-row"><div>${s.characters.map(n => `<span class="hud-arc-who">${(0,utils .ZD)(n)}</span>`).join('')}</div></div></div>`
    : '';



  return `<div class="hud-arc-tiles">${плитки}</div>${люди}${погода}`;
}



function сменыНастроенияHTML(отчёт, поиск = '') {
  моменты = (отчёт && отчёт.moments) || {};
  сброситьОтложенное();
  const люди = ((отчёт && отчёт.moods) || []).filter(m => !поиск
    || [m.name, ...m.changes.map(c => c.mood)].join(' ').toLowerCase().includes(поиск));
  if (!люди.length) return '';
  const строкаНастроения = (m) => `<div class="hud-arc-row"><label>${(0,utils .ZD)(m.name)}</label>
          <div class="hud-arc-path">${путьHTML(m.changes.map(c => `<span class="hud-arc-status">${(0,utils .ZD)(c.mood)} ${ссылка(c.at)}</span>`), 6, поиск)}</div></div>`;
  return `<div class="hud-arc-card"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('wave')}</i><b>Смены настроения</b><small class="hud-arc-head-note">по ходам</small></div>
        ${люди.slice(0, 8).map(строкаНастроения).join('')}${ещёHTML(люди.slice(8).map(строкаНастроения))}
      </div>`;
}




const ЦВЕТА_ГЕНЕРАЦИЙ = { user: '#3987e5', ai: '#2fa37a', swipes: '#d9a326', hud: '#d95926' };
function деньКоротко(ключ) {
  const [г, м, д] = String(ключ).split('-').map(Number);
  const дата = new Date(г, м - 1, д);
  return isNaN(дата) ? ключ : дата.toLocaleDateString((0,i18n .Rn)() ? 'en-US' : 'ru-RU', { day: 'numeric', month: 'short' });
}
const часМинуты = (t) => { const d = new Date(t); return isNaN(d) ? '—' : String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

function карточкаГенераций(отчёт, внутри = false) {
  const а = отчёт && отчёт.dashboard && отчёт.dashboard.activity;
  if (!а) return '';
  const т = а.totals, вд = а.perDay;
  if (!т.all) return '';
  const сHUD = а.hudSeparate || т.hud > 0;
  const вДень = (v) => (v === null ? '—' : render_archive_1(v));
  const всего = (n) => `всего ${render_archive_1(n)}`;
  const плитки = [
    плитка(вДень(вд.user), 'ваших сообщений в день', всего(т.user)),
    плитка(вДень(вд.ai), 'ответов персонажей в день', всего(т.ai)),
    плитка(вДень(вд.swipes), 'свайпов в день', всего(т.swipes)),
    сHUD ? плитка(вДень(вд.hud), 'HUD отдельно в день', всего(т.hud)) : '',
    плитка(вДень(вд.all), 'всего генераций в день', всего(т.all)),
  ].join('');
  const виды = [['user', 'вы'], ['ai', 'персонажи'], ['swipes', 'свайпы'], ...(сHUD ? [['hud', 'HUD']] : [])];
  const максимум = Math.max(1, ...а.recent.map(д => виды.reduce((s, [в]) => s + д[в], 0)));


  const дни = а.recent.slice().reverse().map(д => {
    const сумма = виды.reduce((s, [в]) => s + д[в], 0);
    const подсказка = `${деньКоротко(д.day)}: ` + виды.map(([в, имя]) => `${имя} ${д[в]}`).join(' · ');
    const ответов = д.ai + д.swipes;
    const строки = [
      [Number.isFinite(д.first) && Number.isFinite(д.last) ? 'Играли' : '', `${часМинуты(д.first)}–${часМинуты(д.last)}`],
      [д.models && д.models.length ? 'Модели' : '', (д.models || []).map(m => `${m.name} ×${m.count}`).join(', ')],
      [д.speakers && д.speakers.length > 1 ? 'Отвечали' : '', (д.speakers || []).map(m => `${(0,utils .FQ)(m.name)} ×${m.count}`).join(', ')],
      [д.tokens ? 'Токенов в ответах' : '', `${render_archive_1(д.tokens)}${ответов ? ` · ≈ ${render_archive_1(Math.round(д.tokens / ответов))} на ответ` : ''}`],
      [д.avgWaitSec !== null && д.avgWaitSec !== undefined ? 'Ждали ответа' : '', д.avgWaitSec >= 90 ? `≈ ${render_archive_1(Math.round(д.avgWaitSec / 60))} мин в среднем` : `${render_archive_1(д.avgWaitSec)} с в среднем`],
    ].filter(([подпись]) => подпись);
    const состав = виды.map(([в, имя]) => `<span><i style="background:${ЦВЕТА_ГЕНЕРАЦИЙ[в]}"></i>${(0,utils .ZD)(имя)} ${render_archive_1(д[в])}</span>`).join('');
    return `<details class="hud-gens-day"><summary title="${(0,utils .ZD)(подсказка)}"><span class="hud-gens-date">${(0,utils .ZD)(деньКоротко(д.day))}</span>`
      + `<span class="hud-gens-track">${виды.filter(([в]) => д[в]).map(([в]) => `<i style="width:${(д[в] / максимум * 100).toFixed(2)}%;background:${ЦВЕТА_ГЕНЕРАЦИЙ[в]}"></i>`).join('')}</span>`
      + `<span class="hud-gens-val">${render_archive_1(сумма)}</span></summary>`
      + `<div class="hud-gens-more"><div class="hud-dash-legend">${состав}</div>`
      + строки.map(([подпись, значение]) => `<div class="hud-gens-line"><label>${(0,utils .ZD)(подпись)}</label><span>${(0,utils .ZD)(значение)}</span></div>`).join('')
      + `</div></details>`;
  }).join('');
  const с = а.streaks;
  const серии = с && а.days ? `<div class="hud-dash-sub">Серии</div><div class="hud-arc-tiles hud-gens-streaks">`
    + плитка(render_archive_1(с.current), `${render_archive_2(с.current, 'день', 'дня', 'дней')} подряд сейчас`,
      с.current ? (с.last ? `с ${деньКоротко(с.last.from)}` : '') : (с.last ? `последняя — ${render_archive_1(с.last.len)} ${render_archive_2(с.last.len, 'день', 'дня', 'дней')}, до ${деньКоротко(с.last.to)}` : ''))
    + (с.best ? плитка(render_archive_1(с.best.len), `${render_archive_2(с.best.len, 'день', 'дня', 'дней')} — лучшая серия`, с.best.len > 1 ? `${деньКоротко(с.best.from)} — ${деньКоротко(с.best.to)}` : деньКоротко(с.best.from)) : '')
    + `</div>` : '';
  const легенда = `<div class="hud-dash-legend">${виды.map(([в, имя]) => `<span><i style="background:${ЦВЕТА_ГЕНЕРАЦИЙ[в]}"></i>${(0,utils .ZD)(имя)}</span>`).join('')}</div>`;
  const пояснения = [
    а.days ? `В день — среднее по дням, когда вы играли: ${render_archive_1(а.days)} ${render_archive_2(а.days, 'день', 'дня', 'дней')}${а.span && а.span > а.days ? ` из ${render_archive_1(а.span)} по календарю` : ''}.` : 'Дат отправки нет — только итоги.',
    а.busiest && а.days > 1 ? `Больше всего — ${деньКоротко(а.busiest.day)}: ${render_archive_1(а.busiest.all)}.` : '',
    а.undated ? `Без даты отправки: ${render_archive_1(а.undated)} — в итогах, но не в днях.` : '',
    сHUD && а.hudApprox ? (а.hudSeparate ? 'HUD отдельно у старых ходов посчитан примерно: по сохранённым версиям HUD и включённому «HUD отдельным запросом».' : 'HUD отдельно у старых ходов посчитан примерно: по сохранённым версиям HUD.') : '',
    'Приветствие карточки и его альтернативы не считаются.',
  ].filter(Boolean).map(x => `<span>${(0,utils .ZD)(x)}</span>`).join(' ');
  const тело = `<div class="hud-arc-tiles${сHUD ? ' has-hud' : ''}">${плитки}</div>`
    + серии
    + (дни ? `<div class="hud-dash-sub">По дням <small>— нажмите на день, чтобы раскрыть</small></div><div class="hud-gens-days">${дни}</div>${легенда}` : '')
    + `<div class="hud-dash-foot">${пояснения}</div>`;
  return внутри ? `<div class="hud-gens">${тело}</div>`
    : `<div class="hud-arc-card hud-gens"><div class="hud-arc-card-head"><i class="hud-arc-medal">${archive_('chart')}</i><b>Сколько вы ролите</b></div>${тело}</div>`;
}







const ВИДЖЕТЫ = [
  ['activity', '📅', 'Сколько вы ролите'],
  ['health', '🩺', 'Чат в целом'],
  ['speakers', '🗣', 'Кто чаще говорит'],
  ['heatmap', '🕰', 'Во сколько идёт действие'],
  ['words', '🔤', 'Частые слова и фразы'],
  ['length', '📏', 'Длина ответов модели'],
  ['engagement', '🔁', 'Свайпы'],
  ['boring', '🥱', 'Повторы'],
  ['scenes', '🎬', 'Сцены'],
  ['dialogue', '💬', 'Диалог и описание'],
  ['nsfw', '🔞', 'Близость (NSFW)'],
  ['mentions', '🕸', 'Кто кого упоминает'],
];
const КЛЮЧ_ВИДЖЕТОВ = 'hud_archive_widgets';
function выборВиджетов() {
  try {
    const v = JSON.parse(localStorage.getItem(КЛЮЧ_ВИДЖЕТОВ) || 'null');
    if (v && typeof v === 'object') return v;
  } catch (_) {}
  return {};
}
function запомнитьВиджет(id, включён) {
  const v = выборВиджетов();
  v[id] = !!включён;
  try { localStorage.setItem(КЛЮЧ_ВИДЖЕТОВ, JSON.stringify(v)); } catch (_) {}
}

const render_archive_1 = (n) => (n === null || n === undefined ? '—' : Number(n).toLocaleString((0,i18n .Rn)() ? 'en-US' : 'ru-RU'));
const плитка = (значение, подпись, пояснение) => `<div class="hud-arc-tile"><b>${(0,utils .ZD)(String(значение))}</b><span>${(0,utils .ZD)(подпись)}</span>${пояснение ? `<small>${(0,utils .ZD)(пояснение)}</small>` : ''}</div>`;
const полоса = (подпись, доля, значение, пояснение) => `<div class="hud-dash-bar"${пояснение ? ` title="${(0,utils .ZD)(пояснение)}"` : ''}>`
  + `<span class="hud-dash-bar-label">${подпись}</span>`
  + `<span class="hud-dash-bar-track"><i style="width:${Math.max(0, Math.min(100, доля)).toFixed(1)}%"></i></span>`
  + `<span class="hud-dash-bar-val">${(0,utils .ZD)(значение)}</span></div>`;
const render_archive_2 = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; };


const ШКАЛА = ['#184f95', '#1c5cab', '#256abf', '#2a78d6', '#3987e5', '#5598e7', '#86b6ef'];

const РИСУНКИ = {
  activity(д, отчёт) { return карточкаГенераций(отчёт, true); },
  health(д) {
    const h = д.health;
    return `<div class="hud-arc-tiles">`
      + плитка(render_archive_1(h.messages), 'сообщений', `вы ${render_archive_1(h.user)} · модель ${render_archive_1(h.ai)}`)
      + плитка(render_archive_1(h.avgChars), 'знаков в среднем', `≈ ${render_archive_1(h.avgWords)} слов`)


      + плитка(h.medianGapMin === null ? '—' : render_archive_1(h.medianGapMin) + ' мин', 'обычная пауза', 'между сообщениями: половина пауз короче')
      + плитка(render_archive_1(h.sessions), render_archive_2(h.sessions, 'заход', 'захода', 'заходов'), 'перерыв больше двух часов — новый заход')
      + `</div>`;
  },
  speakers(д) {
    if (!д.speakers.length) return '';
    const максимум = Math.max(...д.speakers.map(s => s.share)) || 1;
    return `<div class="hud-dash-bars">` + д.speakers.map(s => полоса(
      (0,utils .ZD)((0,utils .FQ)(s.name)) + (s.isUser ? ' <em>вы</em>' : ''), s.share / максимум * 100,
      `${render_archive_1(s.share)}% · ${render_archive_1(s.count)}`, `${s.name}: ${s.count} сообщений, ${s.share}%`)).join('') + `</div>`;
  },
  heatmap(д) {
    const { hours, total } = д.heatmap;
    if (!total) return '<div class="hud-arc-note">В HUD этого отрезка не записано время сцены.</div>';
    const максимум = Math.max(...hours) || 1;
    const клетки = hours.map((n, h) => {
      const цвет = n ? ШКАЛА[Math.min(ШКАЛА.length - 1, Math.floor(n / максимум * (ШКАЛА.length - 1) + 0.0001))] : '';
      const подсказка = `${String(h).padStart(2, '0')}:00–${String(h).padStart(2, '0')}:59 — ${n} ${render_archive_2(n, 'ход', 'хода', 'ходов')}`;
      return `<span class="hud-dash-cell${n ? '' : ' is-zero'}" style="${цвет ? `background:${цвет}` : ''}" title="${подсказка}" aria-label="${подсказка}"></span>`;
    }).join('');
    const пик = hours.indexOf(максимум);
    return `<div class="hud-dash-heat">${клетки}</div>`
      + `<div class="hud-dash-heat-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>`
      + `<div class="hud-dash-foot">Чаще всего действие идёт с ${String(пик).padStart(2, '0')}:00 — ${максимум} ${render_archive_2(максимум, 'ход', 'хода', 'ходов')}. <span class="hud-dash-ramp">${ШКАЛА.map(c => `<i style="background:${c}"></i>`).join('')}</span> меньше → больше</div>`;
  },
  words(д) {
    if (!д.words.length) return '';
    const максС = д.words[0].count || 1;
    const слова = д.words.map(w => полоса((0,utils .ZD)(w.word), w.count / максС * 100, render_archive_1(w.count))).join('');
    const максФ = д.phrases.length ? д.phrases[0].count : 1;
    const фразы = д.phrases.length ? д.phrases.map(p => полоса((0,utils .ZD)(p.phrase), p.count / максФ * 100, render_archive_1(p.count))).join('') : '<div class="hud-arc-empty">Повторяющихся фраз нет</div>';
    return `<div class="hud-dash-cols"><div><div class="hud-dash-sub">Слова</div><div class="hud-dash-bars">${слова}</div></div><div><div class="hud-dash-sub">Фразы</div><div class="hud-dash-bars">${фразы}</div></div></div>`;
  },
  length(д) {
    const { points, firstAvg, lastAvg, changePct } = д.length;
    if (points.length < 2) return '<div class="hud-arc-note">Ответов модели слишком мало для графика.</div>';
    const W = 320, H = 120, Л = 36, П = 10, В = 10, Н = 20;
    const максимум = Math.max(...points.map(p => p.len)) || 1;
    const x = (i) => Л + (W - Л - П) * i / (points.length - 1);
    const y = (v) => В + (H - В - Н) * (1 - v / максимум);
    const линия = points.map((p, i) => `${x(i).toFixed(1)},${y(p.len).toFixed(1)}`).join(' ');
    const сетка = [0, 0.5, 1].map(k => `<line class="hud-dash-grid" x1="${Л}" x2="${W - П}" y1="${y(максимум * k).toFixed(1)}" y2="${y(максимум * k).toFixed(1)}"/><text class="hud-dash-tick" x="${Л - 5}" y="${(y(максимум * k) + 3).toFixed(1)}" text-anchor="end">${Math.round(максимум * k)}</text>`).join('');
    const точки = points.map((p, i) => `<circle class="hud-dash-hit" cx="${x(i).toFixed(1)}" cy="${y(p.len).toFixed(1)}" r="9"><title>#${p.at}: ${p.len} знаков</title></circle>`).join('');
    const последняя = points[points.length - 1];
    const вывод = changePct === null ? 'Для сравнения нужно больше ответов.'
      : Math.abs(changePct) < 10 ? `Длина держится: ${render_archive_1(firstAvg)} → ${render_archive_1(lastAvg)} знаков в среднем.`
      : changePct < 0 ? `Модель стала писать короче на ${Math.abs(changePct)}%: ${render_archive_1(firstAvg)} → ${render_archive_1(lastAvg)} знаков в среднем.`
      : `Модель стала писать длиннее на ${changePct}%: ${render_archive_1(firstAvg)} → ${render_archive_1(lastAvg)} знаков в среднем.`;
    return `<svg class="hud-dash-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Длина ответов модели по ходу чата">${сетка}`
      + `<polyline class="hud-dash-series" points="${линия}"/>`
      + `<circle class="hud-dash-end" cx="${x(points.length - 1).toFixed(1)}" cy="${y(последняя.len).toFixed(1)}" r="4"/>`
      + `<text class="hud-dash-endlabel" x="${(x(points.length - 1) - 6).toFixed(1)}" y="${(y(последняя.len) - 8).toFixed(1)}" text-anchor="end">${последняя.len}</text>`
      + `<text class="hud-dash-tick" x="${Л}" y="${H - 5}">#${points[0].at}</text><text class="hud-dash-tick" x="${W - П}" y="${H - 5}" text-anchor="end">#${последняя.at}</text>`
      + `${точки}</svg><div class="hud-dash-foot">${(0,utils .ZD)(вывод)}</div>`;
  },
  engagement(д) {
    const e = д.engagement;
    const доля = e.aiMessages ? Math.round(e.swiped / e.aiMessages * 100) : 0;
    const список = e.top.length
      ? `<div class="hud-arc-row"><label>Чаще свайпали</label><div>${e.top.map(t => `<span class="hud-arc-who">${ссылка(t.at)} <small>×${t.swipes}</small></span>`).join('')}</div></div>` : '';
    return `<div class="hud-arc-tiles">`
      + плитка(render_archive_1(e.swiped), 'ответов со свайпами', `${доля}% из ${render_archive_1(e.aiMessages)}`)
      + плитка(render_archive_1(e.extraSwipes), 'лишних вариантов', e.aiMessages ? `≈ ${render_archive_1(Math.round(e.extraSwipes / e.aiMessages * 10) / 10)} на ответ` : '')
      + `</div>${список}<div class="hud-dash-foot">Правки текста SillyTavern не запоминает — считаются только свайпы.</div>`;
  },
  boring(д) {
    const b = д.boring;
    if (b.avgSimilarity === null) return '<div class="hud-arc-note">Ответов модели слишком мало для сравнения.</div>';
    const зоны = b.zones.length
      ? `<div class="hud-dash-bars">${b.zones.map(z => полоса(`${ссылка(z.prev)} → ${ссылка(z.at)}${z.phrase ? ` <em>«${(0,utils .ZD)(z.phrase)}…»</em>` : ''}`, z.similarity, z.similarity + '%', `Совпадает ${z.similarity}% троек слов с прошлым ответом`)).join('')}</div>`
      : '<div class="hud-arc-empty">Заметных повторов нет</div>';
    return `<div class="hud-arc-tiles">${плитка(b.avgSimilarity + '%', 'среднее совпадение', 'соседних ответов модели')}</div>${зоны}`
      + `<div class="hud-dash-foot">Сравниваются соседние ответы модели: сколько в них одинаковых сочетаний из трёх слов подряд. От 12% — уже повтор.</div>`;
  },
  scenes(д) {
    const s = д.scenes;
    if (!s.count) return '<div class="hud-arc-note">В HUD этого отрезка нет мест — сцены не разделить.</div>';
    const максимум = Math.max(...s.list.map(x => x.turns)) || 1;
    const длиннее = s.longest;
    return `<div class="hud-arc-tiles">`
      + плитка(render_archive_1(s.count), render_archive_2(s.count, 'сцена', 'сцены', 'сцен'))
      + плитка(render_archive_1(s.avgTurns), 'ходов на сцену')
      + (длиннее ? плитка(render_archive_1(длиннее.turns), 'ходов в самой долгой', длиннее.place) : '')
      + `</div><div class="hud-dash-bars">${s.list.map(x => полоса(`${(0,utils .ZD)(x.place.length > 30 ? x.place.slice(0, 29) + '…' : x.place)} ${ссылка(x.from)}`, x.turns / максимум * 100,
        `${x.turns} ${render_archive_2(x.turns, 'ход', 'хода', 'ходов')}${x.minutes !== null ? ' · ' + x.minutes + ' мин' : ''}`)).join('')}</div>`;
  },
  dialogue(д) {
    const { share, dialogueChars, descriptionChars } = д.dialogue;
    if (share === null) return '';
    return `<div class="hud-dash-split" role="img" aria-label="Диалог ${share}%, описание ${100 - share}%">`
      + `<i class="is-dialogue" style="flex:${Math.max(share, 0.5)}" title="Диалог: ${share}%"></i>`
      + `<i class="is-description" style="flex:${Math.max(100 - share, 0.5)}" title="Описание: ${100 - share}%"></i></div>`
      + `<div class="hud-dash-legend"><span><i class="is-dialogue"></i>Диалог ${share}% · ${render_archive_1(dialogueChars)} знаков</span>`
      + `<span><i class="is-description"></i>Описание ${100 - share}% · ${render_archive_1(descriptionChars)} знаков</span></div>`
      + `<div class="hud-dash-foot">Диалог — текст в кавычках и реплики через тире в ответах модели.</div>`;
  },
  nsfw(д) {
    const n = д.nsfw;
    if (!n.nsfwTurns) return '';
    return `<div class="hud-arc-tiles">`
      + плитка(n.share + '%', 'ходов с близостью', `${render_archive_1(n.nsfwTurns)} из ${render_archive_1(n.hudTurns)} с HUD`)
      + плитка(render_archive_1(n.scenes), render_archive_2(n.scenes, 'сцена', 'сцены', 'сцен'), 'подряд идущие ходы — одна')
      + `</div>`;
  },
  mentions(д) {
    if (!д.mentions.length) return '';
    const максимум = д.mentions[0].count || 1;
    return `<div class="hud-dash-bars">${д.mentions.map(m => полоса(`${(0,utils .ZD)((0,utils .FQ)(m.from))} <em>→</em> ${(0,utils .ZD)((0,utils .FQ)(m.to))}`, m.count / максимум * 100,
      `${render_archive_1(m.count)} ${render_archive_2(m.count, 'сообщение', 'сообщения', 'сообщений')}`)).join('')}</div>`
      + `<div class="hud-dash-foot">Сколько сообщений одного говорящего называют другого по имени.</div>`;
  },
};

function buildDashboardHTML(отчёт) {
  const д = отчёт && отчёт.dashboard;
  if (!д) return '<div class="hud-arc-empty">Этот отчёт посчитан до появления этой вкладки — нажмите «пересчитать».</div>';
  const выбор = выборВиджетов();
  const включён = (id) => выбор[id] !== false;
  const галочки = `<div class="hud-dash-pick" role="group" aria-label="Какие карточки показывать">${ВИДЖЕТЫ.map(([id, значок, имя]) =>
    `<label class="hud-dash-chip${включён(id) ? ' is-on' : ''}"><input type="checkbox" data-widget="${id}"${включён(id) ? ' checked' : ''}> ${значок} ${(0,utils .ZD)(имя)}</label>`).join('')}</div>`;
  const карточки = ВИДЖЕТЫ.filter(([id]) => включён(id)).map(([id, значок, имя]) => {
    let тело = '';
    try { тело = РИСУНКИ[id](д, отчёт); } catch (e) { console.warn('[TavernOS HUD] Дашборд: виджет не собрался', id, e); тело = ''; }
    return тело ? `<section class="hud-arc-card hud-dash-card" data-widget="${id}"><div class="hud-arc-card-head">${значок} <b>${(0,utils .ZD)(имя)}</b></div>${тело}</section>` : '';
  }).join('');
  return галочки + `<div class="hud-dash-grid">${карточки || '<div class="hud-arc-empty">Нечего показать: отметьте карточки выше.</div>'}</div>`;
}



function openArchiveDialog() {
  if (окноОткрыто) return;
  const chat = (0,history_analyzer .Zm)();
  if (!chat.length) {
    alert('Чат пуст — анализировать нечего.');
    return;
  }
  окноОткрыто = true;

  const последний = chat.length - 1;
  const начало = Math.max(0, последний - 199);

  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay hud-arc-overlay';
  overlay.innerHTML = `
    <div class="hud-modal hud-arc-modal" role="dialog" aria-modal="true" aria-label="Архив HUD">
      <div class="hud-modal-head hud-arc-head"><i class="hud-arc-medal">${archive_('book')}</i><span>Архив HUD <small>сводка по сохранённым HUD-блокам</small></span><button type="button" class="hud-arc-x" aria-label="Закрыть" title="Закрыть">✕</button></div>
      <div class="hud-arc-controls">
        <div class="hud-arc-range">
          <label>${(0,i18n .Rn)() ? 'from' : 'с'} <input type="number" class="hud-arc-from" min="0" max="${последний}" value="${начало}"></label>
          <label>по <input type="number" class="hud-arc-to" min="0" max="${последний}" value="${последний}"></label>
          <span class="hud-arc-total">всего ${chat.length} сообщ.</span>
          ${вопрос('«с» и «по» — номера сообщений в чате, те же, что у сообщений в Таверне. Архив прочитает HUD в этих сообщениях и соберёт из них отчёт. Готовый отчёт запоминается: пока в чате ничего не поменялось, он откроется сразу.')}
        </div>
        <div class="hud-arc-sliders">
          <input type="range" class="hud-arc-slide-from" min="0" max="${последний}" value="${начало}">
          <input type="range" class="hud-arc-slide-to" min="0" max="${последний}" value="${последний}">
        </div>
        <div class="hud-arc-quick">
          <button type="button" data-quick="all">весь чат</button>
          <button type="button" data-quick="50">последние 50</button>
          <button type="button" data-quick="200">последние 200</button>
          <button type="button" class="hud-arc-run">Анализировать</button>
        </div>
        <div class="hud-arc-progress" hidden><div class="hud-arc-bar"></div><span></span></div>
        <div class="hud-arc-chron">
          <label>Летопись: своя + <select class="hud-arc-chron-sel" disabled><option value="">ищу чаты…</option></select></label>
          ${вопрос('Летопись — копия HUD каждого хода в отдельном файле. Она выручает, когда HUD уже убран из сообщений: архив возьмёт его оттуда. Своя летопись ведётся сама. Если старые ходы этой истории остались в другом чате — копии, ветке, старом файле, — выберите его здесь: архив прочитает его HUD и добавит недостающие ходы без повторов. Сам тот чат не меняется.')}
          <small class="hud-arc-chron-info" aria-live="polite"><i class="hud-arc-spin" aria-hidden="true"></i>ищу другие чаты персонажа и летописи…</small>
        </div>
      </div>
      <div class="hud-arc-tabs" hidden>
        <button type="button" class="active" data-tab="secrets">${archive_('lock')}<span>Секреты</span></button>
        <button type="button" data-tab="guns">${archive_('target')}<span>Ружья</span></button>
        <button type="button" data-tab="relations">${archive_('heart')}<span>Отношения</span></button>
        <button type="button" data-tab="reputation">${archive_('shield')}<span>Репутация</span></button>
        <button type="button" data-tab="timeline">${archive_('calendar')}<span>Хронология</span></button>
        <button type="button" data-tab="moodcal">${archive_('sun')}<span>Настроение</span></button>
        <button type="button" data-tab="atlas">${archive_('pin')}<span>Места</span></button>
        <button type="button" data-tab="heat">${archive_('chain')}<span>Кто с кем</span></button>
        <button type="button" data-tab="heights">${archive_('height')}<span>Рост</span></button>
        <button type="button" data-tab="pregnancies">${archive_('hearts')}<span>Беременности</span></button>
        <button type="button" data-tab="soundtrack">${archive_('music')}<span>Музыка</span></button>
        <button type="button" data-tab="stats">${archive_('chart')}<span>Статистика</span></button>
        <button type="button" data-tab="dash">${archive_('frame')}<span>Чат</span></button>
        <input type="search" class="hud-arc-search" placeholder="Поиск по отчёту…">
      </div>
      <div class="hud-modal-body hud-arc-body"><div class="hud-arc-empty">Выберите диапазон и нажмите «Анализировать».</div></div>
      <div class="hud-modal-foot">
        <span class="hud-arc-meta"></span>
        <button type="button" class="hud-modal-btn hud-arc-export" disabled>Экспорт JSON</button>
        <button type="button" class="hud-modal-btn cancel">Закрыть</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  (0,utils .Rs)(overlay);

  const $ = (s) => overlay.querySelector(s);
  const тело = $('.hud-arc-body');
  const вкладки = $('.hud-arc-tabs');
  const прогресс = $('.hud-arc-progress');

  let отчёт = null;
  let активная = 'secrets';
  let идётАнализ = false;
  let отменено = false;

  const закрыть = () => { отменено = true; окноОткрыто = false; overlay.remove(); document.removeEventListener('keydown', поКлавише); };
  const поКлавише = (e) => { if (e.key === 'Escape') закрыть(); };
  document.addEventListener('keydown', поКлавише);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) закрыть(); });
  $('.cancel').addEventListener('click', закрыть);

  $('.hud-arc-x').addEventListener('click', закрыть);


  const поля = { from: $('.hud-arc-from'), to: $('.hud-arc-to'), sFrom: $('.hud-arc-slide-from'), sTo: $('.hud-arc-slide-to') };



  const число = (поле, поумолчанию) => {
    const v = parseInt(поле.value, 10);
    return Number.isNaN(v) ? поумолчанию : Math.max(0, Math.min(последний, v));
  };
  const диапазон = () => {
    let a = число(поля.from, 0);
    let b = число(поля.to, последний);
    if (b < a) [a, b] = [b, a];
    return [a, b];
  };
  const синхронизировать = (изПолзунка) => {
    if (изПолзунка) { поля.from.value = поля.sFrom.value; поля.to.value = поля.sTo.value; }
    const [a, b] = диапазон();
    поля.from.value = a; поля.to.value = b; поля.sFrom.value = a; поля.sTo.value = b;
    $('.hud-arc-total').textContent = `выбрано ${b - a + 1} из ${chat.length}`;
  };
  ['input', 'change'].forEach(ev => {
    поля.from.addEventListener(ev, () => синхронизировать(false));
    поля.to.addEventListener(ev, () => синхронизировать(false));
    поля.sFrom.addEventListener(ev, () => синхронизировать(true));
    поля.sTo.addEventListener(ev, () => синхронизировать(true));
  });
  overlay.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', () => {
    const q = b.dataset.quick;
    поля.to.value = последний;
    поля.from.value = q === 'all' ? 0 : Math.max(0, последний - (parseInt(q, 10) - 1));
    синхронизировать(false);
  }));
  синхронизировать(false);


  const показать = (прокрутка = 0) => {
    if (!отчёт) return;
    моменты = отчёт.moments || {};
    const поиск = ($('.hud-arc-search').value || '').trim().toLowerCase();
    вкладки.hidden = false;

    const числа = { secrets: отчёт.secrets.length, guns: (отчёт.guns || []).length, reputation: (отчёт.reputation || []).length, atlas: ((отчёт.maps && отчёт.maps.atlas) || []).length, pregnancies: беременностиОтчёта(отчёт).эпизоды.length + беременностиОтчёта(отчёт).свободные.length };
    вкладки.querySelectorAll('[data-tab]').forEach(b => {
      let n = b.querySelector('.hud-arc-count');
      if (!(b.dataset.tab in числа)) return;
      if (!n) { n = document.createElement('i'); n.className = 'hud-arc-count'; b.append(n); }
      n.textContent = числа[b.dataset.tab];
      n.hidden = !числа[b.dataset.tab];
    });
    (0,units .VQ)(settings .W0);
    тело.innerHTML = (0,units .lE)(пояснениеВкладки(активная) + (
      активная === 'secrets' ? вкладкаСекретов(отчёт, поиск)
      : активная === 'guns' ? вкладкаРужей(отчёт, поиск)
      : активная === 'relations' ? вкладкаОтношений(отчёт, поиск)
      : активная === 'reputation' ? вкладкаРепутации(отчёт, поиск)
      : активная === 'timeline' ? вкладкаХронологии(отчёт, поиск)
      : активная === 'moodcal' ? вкладкаКалендаря(отчёт, поиск) + сменыНастроенияHTML(отчёт, поиск)
      : активная === 'atlas' ? вкладкаАтласа(отчёт, поиск)
      : активная === 'heat' ? вкладкаКартыОтношений(отчёт, поиск)
      : активная === 'heights' ? вкладкаРоста(отчёт, поиск, ширинаРоста(тело))
      : активная === 'pregnancies' ? вкладкаБеременностей(отчёт, поиск)
      : активная === 'soundtrack' ? вкладкаСаундтрека(отчёт, поиск)
      : активная === 'dash' ? buildDashboardHTML(отчёт)
      : вкладкаСтатистики(отчёт)));
    тело.scrollTop = прокрутка;
    if (активная === 'heights') ждатьЛорРоста();
  };
  const ждатьЛорРоста = слушатьРост(тело, показать, () => активная === 'heights');



  const подвести = (к) => {
    const окно = $('.hud-arc-modal');
    if (!к || !к.isConnected || вкладки.hidden || !/auto|scroll/.test(getComputedStyle(окно).overflowY) || окно.scrollHeight - окно.clientHeight < 2) return;
    const top = окно.scrollTop + к.getBoundingClientRect().top - $('.hud-arc-head').getBoundingClientRect().bottom - 8;
    окно.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  вкладки.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    вкладки.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x === b));
    активная = b.dataset.tab;
    показать();
    подвести($('.hud-arc-search'));
  }));

  $('.hud-arc-search').addEventListener('input', () => { сброситьПоказанное(); показать(); });

  тело.addEventListener('toggle', (e) => дорисовать(e.target), true);

  тело.addEventListener('click', (e) => {
    const к = e.target.closest('[data-arc-fold]');
    const d = к && к.closest('details');
    if (!d) return;
    d.open = false;
    const шапка = d.querySelector(':scope > summary');
    if (шапка) шапка.scrollIntoView({ block: 'nearest' });
  });

  тело.addEventListener('click', (e) => {
    const к = e.target.closest('[data-arc-filter], [data-arc-more], [data-arc-all], [data-arc-less]');
    if (!к) return;
    const прокрутка = тело.scrollTop;
    if (к.dataset.arcFilter) { const [вкладка, id] = к.dataset.arcFilter.split(':'); выбратьФильтр(вкладка, id); показать(); return; }
    if (к.dataset.arcLess) { свернуть(к.dataset.arcLess); показать(); return; }
    показатьЕщё(к.dataset.arcMore || к.dataset.arcAll, !!к.dataset.arcAll);
    показать(прокрутка);
  });
  тело.addEventListener('change', (e) => {
    const галочка = e.target.closest('.hud-dash-pick input[data-widget]');
    if (!галочка) return;
    const прокрутка = тело.scrollTop;
    запомнитьВиджет(галочка.dataset.widget, галочка.checked);
    показать();
    тело.scrollTop = прокрутка;
  });


  тело.addEventListener('click', (e) => {
    const мт = e.target.closest('[data-arc-mt]');
    if (!мт || !отчёт || !Array.isArray(отчёт.soundtrack)) return;
    const г = отчёт.soundtrack[Number(мт.dataset.arcMt)];
    const api = window.MoodTubeAPI;
    if (!г || !api || typeof api.enqueueMany !== 'function') return;
    const треки = (г.soundtrack || []).filter(т => т.ok !== false).map(т => т.a + ' - ' + т.t);
    try { api.enqueueMany(треки); мт.textContent = 'в очереди: ' + треки.length; } catch (_) { мт.textContent = 'MoodTube не принял'; }
  });


  тело.addEventListener('click', (e) => {
    if (!e.target.closest('[data-arc-preglog]')) return;
    const ссылкаНаФайл = document.createElement('a');
    ссылкаНаФайл.href = URL.createObjectURL(new Blob([JSON.stringify((0,conception .jg)(), null, 2)], { type: 'application/json' }));
    ссылкаНаФайл.download = 'hud-pregnancy-log.json';
    ссылкаНаФайл.click();
    setTimeout(() => URL.revokeObjectURL(ссылкаНаФайл.href), 5000);
  });


  тело.addEventListener('click', (e) => {
    const btn = e.target.closest('.hud-arc-ref[data-mes]');
    if (!btn) return;
    const el = document.querySelector(`#chat .mes[mesid="${btn.dataset.mes}"]`);
    if (!el) { btn.classList.add('is-missing'); setTimeout(() => btn.classList.remove('is-missing'), 900); return; }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('hud-arc-flash');
    setTimeout(() => el.classList.remove('hud-arc-flash'), 1600);
  });


  const мета = $('.hud-arc-meta');
  const запустить = async (изКэша) => {
    if (идётАнализ) return;
    const [a, b] = диапазон();



    let освежён = false;
    try { освежён = await освежитьЧат(); } catch (e) { console.warn('[TavernOS HUD] добавленный чат не перечитался', e); }
    if (изКэша !== false && !освежён) {
      const кэш = await (0,history_analyzer .xe)(a, b);
      if (кэш && !кэш.stale) {
        отчёт = кэш.report;
        сброситьПоказанное();
        мета.innerHTML = `из кэша от ${new Date(кэш.savedAt).toLocaleString()} · <button type="button" class="hud-arc-again">пересчитать</button>`;
        мета.querySelector('.hud-arc-again').addEventListener('click', () => запустить(false));
        $('.hud-arc-export').disabled = false;
        показать();
        return;
      }
    }

    идётАнализ = true;
    прогресс.hidden = false;
    $('.hud-arc-run').disabled = true;
    тело.innerHTML = '<div class="hud-arc-empty">Разбираю сообщения…</div>';
    const полоса = прогресс.querySelector('.hud-arc-bar');
    const подпись = прогресс.querySelector('span');

    try {
      отчёт = await (0,history_analyzer .Lt)(a, b, {
        shouldStop: () => отменено,
        onProgress: (готово, всего) => {
          const pct = Math.round(готово / всего * 100);
          полоса.style.width = pct + '%';
          подпись.textContent = `${готово} из ${всего}`;
        },
      });
    } catch (e) {
      console.error('[TavernOS HUD] Архив: анализ не удался', e);
      тело.innerHTML = `<div class="hud-arc-empty">Не получилось разобрать чат: ${(0,utils .ZD)(String(e && e.message || e))}</div>`;
      идётАнализ = false; прогресс.hidden = true; $('.hud-arc-run').disabled = false;
      return;
    }
    идётАнализ = false;
    прогресс.hidden = true;
    $('.hud-arc-run').disabled = false;
    if (!отчёт) return;

    сброситьПоказанное();
    const сохранён = await (0,history_analyzer .aR)(a, b, отчёт);
    мета.textContent = `сообщений с HUD: ${отчёт.stats.withHud} из ${отчёт.stats.totalMessages}`
      + (отчёт.stats.brokenHud ? ` · битых: ${отчёт.stats.brokenHud}` : '')
      + (отчёт.stats.fromChronicle ? ` · из летописи: ${отчёт.stats.fromChronicle}` : '')
      + (отчёт.stats.chronicleOnly ? ` · вне чата: ${отчёт.stats.chronicleOnly}` : '')
      + (сохранён ? '' : ' · кэш не поместился');
    $('.hud-arc-export').disabled = false;
    показать();
  };
  $('.hud-arc-run').addEventListener('click', async () => { await запустить(true); подвести(вкладки); });


  const выборЛетописи = $('.hud-arc-chron-sel');
  const инфоЛетописи = $('.hud-arc-chron-info');
  const ctxЛ = () => window.SillyTavern?.getContext?.();
  const диапазонДат = (л) => л.с ? ' · ' + л.с + (л.по && л.по !== л.с ? ' – ' + л.по : '') : '';
  const показатьСовпадения = async () => {
    const c = ctxЛ(), доп = (0,chronicle_store .EF)(c);
    if (!доп) {
      const { совпало } = await (0,chronicle_store .Wc)((0,chronicle_store .PR)(c));
      инфоЛетописи.textContent = совпало ? `своя совпадает с сообщениями чата: ${совпало}` : 'в своей пока нет ходов этого чата';
      return;
    }
    const { совпало, новых, вне } = await (0,chronicle_store .Wc)(доп);
    инфоЛетописи.textContent = `совпадает с сообщениями чата: ${совпало}, из них нет в своей: ${новых}`
      + (вне ? `; ходов, которых в чате нет: ${вне} — архив добавит их без дублей` : '');
  };




  const ищу = (текст) => {
    выборЛетописи.disabled = true;
    выборЛетописи.innerHTML = '<option value="">ищу чаты…</option>';
    инфоЛетописи.innerHTML = `<i class="hud-arc-spin" aria-hidden="true"></i>${(0,utils .ZD)(текст)}`;
  };





  let найденныеЧаты = null, быстрыеЧаты = null, полныеЧаты = null, чатыНеПрочитались = false;
  const ждатьВсеЧаты = async () => найденныеЧаты || (полныеЧаты ? await полныеЧаты : null) || быстрыеЧаты || [];
  const уточнитьЧаты = () => {
    полныеЧаты ||= (0,chronicle_store .V1)()
      .then(ч => { найденныеЧаты = ч; чатыНеПрочитались = false; return ч; })


      .catch(e => { console.warn('[TavernOS HUD] чаты персонажа', e); if (быстрыеЧаты) найденныеЧаты = быстрыеЧаты; else чатыНеПрочитались = true; return быстрыеЧаты || []; });
    return полныеЧаты;
  };
  const заполнитьСписок = async () => {
    if (!найденныеЧаты && !быстрыеЧаты) ищу('ищу другие чаты персонажа и летописи…');
    const c = ctxЛ();
    const своя = (0,chronicle_store .PR)(c), текущая = (0,chronicle_store .EF)(c), чатВыбран = (0,chronicle_store .om)(c);
    const идЧата = String((typeof c?.getCurrentChatId === 'function' && c.getCurrentChatId()) || '');
    if (!найденныеЧаты && !быстрыеЧаты) {
      try { быстрыеЧаты = await (0,chronicle_store .WU)(); } catch (_) { быстрыеЧаты = null; }

      if (!быстрыеЧаты) await уточнитьЧаты();
    }
    const уточняется = !найденныеЧаты && !чатыНеПрочитались;
    const список = await (0,chronicle_store .A_)();
    const чаты = найденныеЧаты || быстрыеЧаты || [];
    const поФайлу = new Map(список.map(л => [л.файл, л]));
    const моя = поФайлу.get(своя);

    const ходовЛетописи = (n) => ((0,i18n .Rn)() ? `${n || 0} turns` : `${n || 0} ход.`);
    const летописьЧата = (л) => л ? ` · летопись: ${ходовЛетописи(л.ходов)}${диапазонДат(л)}` : '';
    const другиеЧаты = чаты.filter(ч => ч.id !== идЧата);

    const сообщенийЧата = (ч) => (ч.известен === false ? 'новый' : `${ч.сообщений} сообщ.`);
    const опцииЧатов = другиеЧаты.map(ч => `<option value="chat:${(0,utils .ZD)(ч.id)}">${(0,utils .ZD)(ч.id)} · ${сообщенийЧата(ч)}${ч.летопись === своя ? ' · копия этого чата' : (0,utils .ZD)(летописьЧата(поФайлу.get(ч.летопись)))}</option>`).join('');
    const уЧатов = new Set(чаты.map(ч => ч.летопись).filter(Boolean));
    const чужие = список.filter(л => л.файл !== своя && !уЧатов.has(л.файл));
    if (текущая && !уЧатов.has(текущая) && !чужие.some(л => л.файл === текущая)) чужие.unshift({ файл: текущая });
    const опцииЛетописей = чужие.map(л => `<option value="chron:${(0,utils .ZD)(л.файл)}">${(0,utils .ZD)(`${л.чат || л.файл}${л.персонаж ? ' — ' + (0,utils .FQ)(л.персонаж) : ''} · ${ходовЛетописи(л.ходов)}${диапазонДат(л)}`)}</option>`).join('');
    выборЛетописи.innerHTML = `<option value="">только своя${моя ? ` (${ходовЛетописи(моя.ходов)}${диапазонДат(моя)})` : ''}</option>`
      + (опцииЧатов ? `<optgroup label="Чаты персонажа">${опцииЧатов}</optgroup>` : '')
      + (опцииЛетописей ? `<optgroup label="Другие летописи">${опцииЛетописей}</optgroup>` : '');


    const этотЧат = (чатВыбран && другиеЧаты.find(ч => ч.id === чатВыбран.id)) || (текущая && другиеЧаты.find(ч => ч.летопись === текущая));
    выборЛетописи.value = этотЧат ? 'chat:' + этотЧат.id : (текущая ? 'chron:' + текущая : '');
    await показатьСовпадения();

    const найдено = чатыНеПрочитались ? 'чаты персонажа не прочитались' : `найдено других чатов: ${другиеЧаты.length}${чужие.length ? `, летописей: ${чужие.length}` : ''}`;
    инфоЛетописи.textContent = найдено + ' · ' + инфоЛетописи.textContent;
    if (уточняется) инфоЛетописи.insertAdjacentHTML('beforeend', ' · <i class="hud-arc-spin" aria-hidden="true"></i>уточняю число сообщений…');
    выборЛетописи.disabled = false;

    if (уточняется) уточнитьЧаты().then(() => { if (!отменено && !выборЛетописи.disabled) заполнитьСписок().catch(() => {}); });
  };

  const добавитьЧат = async (id) => {
    const итог = await (0,chronicle_store .XM)(id, (i, n) => { инфоЛетописи.innerHTML = `<i class="hud-arc-spin" aria-hidden="true"></i>читаю чат: ${i} из ${n} сообщений`; });
    const ч = (await ждатьВсеЧаты()).find(x => x.id === id);
    await (0,chronicle_store .LR)(итог.файл, { id, сообщений: ч ? ч.сообщений : 0 });
    return итог;
  };

  const освежитьЧат = async () => {
    const в = (0,chronicle_store .om)(ctxЛ());
    const ч = в && (await ждатьВсеЧаты()).find(x => x.id === в.id);

    const открыт = String((typeof ctxЛ()?.getCurrentChatId === 'function' && ctxЛ().getCurrentChatId()) || '');
    if (!ч || ч.id === открыт || ч.сообщений === в.сообщений) return false;
    выборЛетописи.disabled = true;
    try {
      const итог = await добавитьЧат(в.id);
      await заполнитьСписок();
      инфоЛетописи.textContent = `чат добавлен, ходов: ${итог.ходов}` + ' · ' + инфоЛетописи.textContent;
    } finally { выборЛетописи.disabled = false; }
    return true;
  };
  заполнитьСписок().catch(e => { выборЛетописи.disabled = false; инфоЛетописи.textContent = 'список летописей не загрузился'; console.warn('[TavernOS HUD] летописи', e); });
  выборЛетописи.addEventListener('change', async () => {
    const v = выборЛетописи.value;
    выборЛетописи.disabled = true;
    let итогЧата = '';
    try {
      if (v.startsWith('chat:')) {

        инфоЛетописи.innerHTML = '<i class="hud-arc-spin" aria-hidden="true"></i>читаю выбранный чат…';
        const итог = await добавитьЧат(v.slice(5));

        if (итог.файл === (0,chronicle_store .PR)(ctxЛ())) итогЧата = `это ветка открытого чата: её ходы вошли в свою летопись, новых: ${итог.новых}`;
        else итогЧата = `чат добавлен, ходов: ${итог.ходов}`;
      } else await (0,chronicle_store .LR)(v.startsWith('chron:') ? v.slice(6) : null);
      await заполнитьСписок();
      if (итогЧата) инфоЛетописи.textContent = итогЧата + ' · ' + инфоЛетописи.textContent;
    } catch (e) {

      try { await заполнитьСписок(); } catch (_) {   }
      инфоЛетописи.textContent = 'не получилось: ' + (e && e.message || e);
      console.warn('[TavernOS HUD] летопись из чата', e);
    } finally { выборЛетописи.disabled = false; }
    if (отчёт) запустить(false);
  });


  $('.hud-arc-export').addEventListener('click', () => {
    if (!отчёт) return;
    const blob = new Blob([JSON.stringify(отчёт, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hud-архив-${отчёт.range.from}-${отчёт.range.to}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}




  }

};
