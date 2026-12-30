// hud-manager/render/cycle-libido.js
//
// Полоса влечения под блоком цикла. Промпт не нужен: фаза и день цикла уже
// приходят (Mns), стресс, силы и сон — в «Состоянии тела» (Bs), желание — в
// близости (ds: «strength of desire and for what»).
//
// Рисуются две вещи сразу, и это главное:
//   линия — склонность по фазе, её считает HUD: менструация — низко,
//           фолликулярная — рост, овуляция — пик, лютеиновая — спад,
//           окно ПМС — провал;
//   точки — фактическое желание из прошлых ходов, когда о нём писали.
// Расхождение линии и точек — не ошибка, а характер: фаза задаёт только фон.
// Поверх фона — поправка на сегодня: сильный стресс, мало сил, короткий сон
// снижают. Рядом с картинкой всегда те же значения словами.
// Отдельная строка под любым из семи видов цикла (settings.cycleLibido).

import { escapeHtml, flattenFieldValue, снятьЗаглушки } from '../utils.js?v=23.91.37-omega.1';
import { settings } from '../settings.js?v=23.91.37-omega.1';
import { ико } from './view-icons.js?v=23.91.37-omega.1';

const поле = (о, имя) => {
  if (!о || typeof о !== 'object') return '';
  const ключ = Object.keys(о).find(k => k.toLowerCase() === имя.toLowerCase());
  return ключ ? String(снятьЗаглушки(flattenFieldValue(о[ключ])) || '').trim() : '';
};
const ограничить = (x, a, b) => Math.max(a, Math.min(b, x));

/** Склонность по фазе, 0–1, для дня d цикла длины L с овуляцией в ov. */
export function фонВлечения(d, L, ov, pl = 5) {
  let v;
  if (d <= pl) v = .22 + .06 * (d - 1) / Math.max(1, pl - 1);
  else if (d < ov - 1) v = .35 + .37 * (d - pl - 1) / Math.max(1, ov - 2 - pl - 1);
  else if (d <= ov + 1) v = d === ov ? 1 : .9;
  else v = .7 - .3 * (d - ov - 2) / Math.max(1, L - ov - 2);
  // Окно ПМС — последние шесть дней: провал к двум дням до месячных.
  const доМесячных = L - d;
  if (доМесячных <= 6) v -= .15 * Math.exp(-((доМесячных - 2) ** 2) / 4);
  return ограничить(v, .05, 1);
}

// «Состояние тела»: «eng: 45 — усталость; str: 80; slp: 4 ч, лёг в 03:00».
function числоИз(текст, код) {
  const м = String(текст || '').match(new RegExp('(?:^|[;\\s])' + код + '\\s*:\\s*(\\d{1,3})', 'i'));
  return м ? +м[1] : null;
}
function часыСна(текст) {
  const s = (String(текст || '').match(/(?:^|[;\s])slp\s*:\s*([^;]+)/i) || [])[1] || '';
  const ч = s.match(/(\d+(?:[.,]\d)?)\s*(?:ч|час|h|hours?|hrs?)/i);
  if (ч) return parseFloat(ч[1].replace(',', '.'));
  const и = s.match(/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/);
  if (!и) return null;
  let мин = (+и[3] * 60 + +и[4]) - (+и[1] * 60 + +и[2]);
  if (мин < 0) мин += 1440;
  return мин / 60;
}
/** Поправка на сегодня: { доля, причины[] } — во сколько раз ниже фона. */
export function поправкаВлечения(владелец) {
  const bs = поле(владелец, 'Состояние тела');
  const причины = [];
  let доля = 1;
  const str = числоИз(bs, 'str'), eng = числоИз(bs, 'eng'), сон = часыСна(bs);
  if (str !== null && str > 60) { доля *= 1 - (str - 60) / 100; причины.push('стресс ' + str); }
  if (eng !== null && eng < 40) { доля *= 1 - (40 - eng) / 80; причины.push('мало сил'); }
  if (сон !== null && сон < 6) { доля *= .9; причины.push('недосып'); }
  return { доля: ограничить(доля, .4, 1), причины };
}

// Желание из «ds»: число, если оно есть, иначе по словам. Неясно — точки нет:
// лучше пропуск, чем выдуманная отметка.
const СИЛЬНО = /неистов|безумн|жажд|пожира|невыносим|сильн|остр|жгуч|пыла|всепоглощ|изныва|вожделен|голод|нестерпим|отчаянн|одержим|умоляет|не может ждать|frantic|insane|craving|crave|starving|devouring|unbearable|intense|strong|sharp|burning|feverish|consuming|aching for|lust|desperate|obsess|begging|can'?t wait/i;
const СЛАБО = /нет желани|не хочет|отвращ|отторж|холодн|равнодуш|нежелани|паник|ужас|страх|(?<![а-яё])бол(?:ь|и|ью)(?![а-яё])|сопротивл|принужд|онемел|пусто|no desire|doesn'?t want|disgust|revuls|cold\b|indifferent|unwilling|panic|terror|fear|\bpain\b|resist|forced|numb|empty/i;
const СРЕДНЕ = /желани|тянет|интерес|любопыт|влечени|тепл|хочет|нужда|ищет|desire|drawn|interest|curious|attract|warm|wants|need|seeking|longing/i;
export function желаниеИз(nsfw) {
  const ds = (String(nsfw || '').match(/(?:^|;)\s*ds\s*:\s*([^;]+)/i) || [])[1];
  if (!ds) return null;
  const ч = ds.match(/^\s*(\d{1,3})\s*%?/);
  if (ч) return { v: ограничить(+ч[1] / 100, 0, 1), текст: ds.trim() };
  const v = СЛАБО.test(ds) ? .2 : СИЛЬНО.test(ds) ? .85 : СРЕДНЕ.test(ds) ? .55 : null;
  return v === null ? null : { v, текст: ds.trim() };
}
const словоУровня = (v) => v >= .85 ? 'пик' : v >= .62 ? 'высокое' : v >= .4 ? 'среднее' : 'низкое';
const деньИз = (текст) => { const м = String(текст || '').match(/(?:cyd|день цикла|cycle day)\s*:\s*(\d{1,2})/i); return м ? +м[1] : null; };

// 🐺 Течка или гон на графике влечения: зона во всю высоту (снизу теплее) с
// огненной кромкой сверху и линия, которая над этими днями меняет цвет фазы
// на цвет огня. Отрезки — [x0, x1] в единицах viewBox 0…280. id градиента —
// свой у каждого графика: общий id брал бы градиент из первого на странице,
// а в свёрнутой вкладке (display: none) Chrome его не рисует.
const заливкаЛинии = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>`;
let номерГрадиента = 0;
const новыйIdГрадиента = () => 'hud-lib-h' + (++номерГрадиента).toString(36);
function градиентЖара(отрезки, id) {
  const огонь = 'var(--cyc-heat, var(--fl, #ff7a59))', фаза = 'var(--phase, var(--hud-accent, #d96a8a))';
  const в = (x) => (Math.max(0, Math.min(280, x)) / 280).toFixed(4);
  let стопы = `<stop offset="0" style="stop-color:${фаза}"/>`;
  for (const [x0, x1] of отрезки) {
    стопы += `<stop offset="${в(x0 - 4)}" style="stop-color:${фаза}"/><stop offset="${в(x0 + 2)}" style="stop-color:${огонь}"/>`
      + `<stop offset="${в(x1 - 2)}" style="stop-color:${огонь}"/><stop offset="${в(x1 + 4)}" style="stop-color:${фаза}"/>`;
  }
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="280" y2="0">${стопы}<stop offset="1" style="stop-color:${фаза}"/></linearGradient>`;
}
const зонаЖара = (x0, x1, имя) => `<g class="lib-heat-zone"><title>${имя}</title><rect class="lib-heat" x="${x0.toFixed(1)}" y="8" width="${Math.max(1, x1 - x0).toFixed(1)}" height="40" rx="3"/><rect class="lib-heat-top" x="${x0.toFixed(1)}" y="7" width="${Math.max(1, x1 - x0).toFixed(1)}" height="1.6" rx=".8"/></g>`;

/**
 * В — разбор цикла из buildCycle ({ L, день, ov, отрезки, опоздание });
 * владелец — объект персонажа (Bs, NSFW, история ходов).
 */
export function полосаВлечения(В, владелец) {
  const режим = settings.cycleLibido || 'phase+actual';
  if (режим === 'off' || !В || !В.день || В.опоздание || В.день > В.L) return '';
  const { L, день, ov } = В;
  // 🐺 Омега с циклом: в дни течки влечение на пике, перед ней растёт
  // (В.жарДня(d) — 0…1 из render/intimacy.js, по календарю течки).
  const жарДня = typeof В.жарДня === 'function' ? В.жарДня : () => 0;
  const уровень = (d) => Math.max(фонВлечения(d, L, ov), жарДня(d));
  const сТечкой = Array.from({ length: L }, (_, i) => жарДня(i + 1)).some(v => v > 0);
  const X = (d) => 8 + (d - 1) / (L - 1) * 264, Y = (v) => 46 - v * 36;
  let путь = '';
  for (let d = 1; d <= L; d++) путь += (d === 1 ? 'M' : 'L') + X(d).toFixed(1) + ' ' + Y(уровень(d)).toFixed(1);
  const фон = уровень(день);
  const п = поправкаВлечения(владелец);
  const сегодня = фон * п.доля;
  // Точки: прошлые ходы этого цикла, где желание названо.
  const точки = [];
  if (режим === 'phase+actual') {
    const сейчас = typeof владелец?.__hudМомент === 'function' ? владелец.__hudМомент() : null;
    let история = [];
    try { история = typeof владелец?.__hudИстория === 'function' ? владелец.__hudИстория() : []; } catch (_) { история = []; }
    const сегодняЖ = желаниеИз(поле(владелец, 'NSFW') || поле(владелец, 'NSFW (Юзер)'));
    if (сегодняЖ) точки.push({ d: день, ...сегодняЖ, когда: 'сейчас' });
    for (const х of история) {
      const ж = желаниеИз(поле(х.данные, 'NSFW') || поле(х.данные, 'NSFW (Юзер)'));
      if (!ж) continue;
      let d = деньИз(поле(х.данные, 'Цикл'));
      if (!d && сейчас && х.момент) d = день - Math.round((сейчас - х.момент) / 864e5);
      if (!d || d < 1 || d > L || d > день) continue;
      if (точки.some(т => т.d === d)) continue;
      точки.push({ d, ...ж, когда: х.назад === 1 ? 'ход назад' : х.назад + ' хода назад' });
    }
  }
  const пмс = `<rect class="lib-pms" x="${X(L - 6).toFixed(1)}" y="8" width="${(X(L) - X(L - 6)).toFixed(1)}" height="40" rx="3"><title>Окно ПМС</title></rect>`;
  // 🐺 Дни течки — тёплая зона, а линия над ними горит цветом огня (градиент по оси дней).
  const жарОтрезки = [];
  for (let d = 1; d <= L; d++) if (жарДня(d) >= 1) { const п0 = жарОтрезки[жарОтрезки.length - 1]; if (п0 && п0[1] === d - 1) п0[1] = d; else жарОтрезки.push([d, d]); }
  const жарX = жарОтрезки.map(([a, b]) => [X(Math.max(1, a - .5)), X(Math.min(L, b + .5))]);
  const жарЗона = жарX.map(([x0, x1]) => зонаЖара(x0, x1, 'Течка')).join('');
  const idЖара = жарX.length ? новыйIdГрадиента() : '', idЗаливки = новыйIdГрадиента();
  const отрезки = (В.отрезки || []).map(([k, a, b]) => `<rect class="lib-seg" x="${X(a).toFixed(1)}" y="48" width="${Math.max(1, X(b) - X(a)).toFixed(1)}" height="3" rx="1.5" style="fill:var(--cyc-${k})"/>`).join('');
  // Кружки — HTML поверх растянутого SVG: в процентах, чтобы не сплющивались.
  const где = (x, y) => `left:${(x / 280 * 100).toFixed(2)}%;top:${(y / 54 * 100).toFixed(2)}%`;
  const метки = точки.map(т => `<i class="lib-dot" style="${где(X(т.d), Y(т.v))}" title="${escapeHtml(`День ${т.d} (${т.когда}): ${т.текст}`)}"></i>`).join('');
  const svg = `<svg class="hud-libido-svg" viewBox="0 0 280 54" preserveAspectRatio="none" role="img" aria-label="Влечение по дням цикла: сегодня ${словоУровня(сегодня)}">`
    + пмс + жарЗона + отрезки
    // Заливка под линией — градиентом цвета фазы: видно, где пик, издалека.
    + `<defs>${заливкаЛинии(idЗаливки)}${idЖара ? градиентЖара(жарX, idЖара) : ''}</defs>`
    + `<path class="lib-area" d="${путь} L${X(L).toFixed(1)} 48 L${X(1).toFixed(1)} 48 Z" style="fill:url(#${idЗаливки})"/><path class="lib-line" d="${путь}"${idЖара ? ` style="stroke:url(#${idЖара})"` : ''}/>`
    + `<path class="lib-now" d="M${X(день).toFixed(1)} 6V48"/>`
    + `</svg>`
    + `<i class="lib-today" style="${где(X(день), Y(фон))}" title="Фон по фазе: ${словоУровня(фон)}"></i>`
    + (п.доля < .95 ? `<i class="lib-adj" style="${где(X(день), Y(сегодня))}" title="С поправкой: ${escapeHtml(п.причины.join(', '))}"></i>` : '')
    + метки;
  // Фаза строкой, причины — пилюлями своего цвета, пояснение к графику — мелкой подписью.
  const цветПричины = (т) => /стресс/.test(т) ? 'red' : /сил/.test(т) ? 'orange' : 'violet';
  const слова = `<p class="hud-libido-text"><b>${сТечкой ? 'Влечение по фазе и течке' : 'Влечение по фазе'}: ${словоУровня(фон)}</b></p>`
    + (п.доля < .95 ? `<p class="hud-libido-why"><span>сегодня ниже</span>${п.причины.map(т => `<b class="hud-kp k-${цветПричины(т)}">${escapeHtml(т)}</b>`).join('')}</p>` : '')
    + (точки.length ? `<p class="hud-libido-note"><i class="lib-dot" aria-hidden="true"></i><span>точки — как было на деле</span></p>` : '');
  return `<div class="hud-libido"><span class="hud-libido-title">${ико('flame')}Влечение<em>${словоУровня(сегодня)}</em></span><div class="hud-libido-plot">${svg}</div>${слова}</div>`;
}

/**
 * 🐺 Влечение по календарю течки или гона (render/heat-block.js) — для тех,
 * у кого нет цикла: омеги без месячных, альфы. Ось — та же, что у фитиля:
 * слева ожидание (fuse — доля ширины), дальше дни течки. Фон: ровно и низко,
 * перед течкой растёт, в течку пик. На подавителях фон приглушён.
 * м — { сейчас, предтечка, фитиль } в долях 0–1; ж — состояниеЖара.
 */
export function полосаВлеченияЖара(ж, м, владелец) {
  const режим = settings.cycleLibido || 'phase+actual';
  if (режим === 'off' || !ж || !м || !Number.isFinite(м.сейчас)) return '';
  const держат = ж.фаза === 'held';
  const гладко = (t) => t * t * (3 - 2 * t);
  const фон = (x) => {
    if (x < м.предтечка) return держат ? .26 : .3;
    if (x < м.фитиль) return (держат ? .26 : .3) + (держат ? .14 : .42) * гладко((x - м.предтечка) / Math.max(.001, м.фитиль - м.предтечка));
    return держат ? .45 : x > .93 ? .86 : 1;
  };
  const X = (x) => 8 + x * 264, Y = (v) => 46 - v * 36;
  let путь = '';
  for (let i = 0; i <= 60; i++) { const x = i / 60; путь += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(фон(x)).toFixed(1); }
  const сейчас = Math.max(0, Math.min(1, м.сейчас));
  const п = поправкаВлечения(владелец);
  const база = фон(сейчас), сегодня = база * п.доля;
  const где = (x, y) => `left:${(x / 280 * 100).toFixed(2)}%;top:${(y / 54 * 100).toFixed(2)}%`;
  const течка = ж.вид === 'heat';
  const idЖара = держат ? '' : новыйIdГрадиента(), idЗаливки = новыйIdГрадиента();
  const svg = `<svg class="hud-libido-svg" viewBox="0 0 280 54" preserveAspectRatio="none" role="img" aria-label="Влечение по календарю ${течка ? 'течки' : 'гона'}: сейчас ${словоУровня(сегодня)}">`
    + (держат ? `<g class="lib-heat-zone is-held"><title>${течка ? 'Течка' : 'Гон'}</title><rect class="lib-heat" x="${X(м.фитиль).toFixed(1)}" y="8" width="${(X(1) - X(м.фитиль)).toFixed(1)}" height="40" rx="3"/></g>` : зонаЖара(X(м.фитиль), X(1), течка ? 'Течка' : 'Гон'))
    // Заливка под линией объявлена здесь же: без блока цикла на странице её градиента не было, и заливка пропадала.
    + `<defs>${заливкаЛинии(idЗаливки)}${idЖара ? градиентЖара([[X(м.фитиль), X(1) + 8]], idЖара) : ''}</defs>`
    + `<path class="lib-area" d="${путь} L${X(1).toFixed(1)} 48 L${X(0).toFixed(1)} 48 Z" style="fill:url(#${idЗаливки})"/><path class="lib-line" d="${путь}"${idЖара ? ` style="stroke:url(#${idЖара})"` : ''}/>`
    + `<path class="lib-now" d="M${X(сейчас).toFixed(1)} 6V48"/></svg>`
    + `<i class="lib-today" style="${где(X(сейчас), Y(база))}" title="Фон по календарю: ${словоУровня(база)}"></i>`
    + (п.доля < .95 ? `<i class="lib-adj" style="${где(X(сейчас), Y(сегодня))}" title="С поправкой: ${escapeHtml(п.причины.join(', '))}"></i>` : '');
  const слова = `<b>${течка ? 'Влечение по течке' : 'Влечение по гону'}: ${словоУровня(база)}</b>`
    + (держат ? ' · подавители приглушают' : '')
    + (п.доля < .95 ? ` · сегодня ниже: ${escapeHtml(п.причины.join(', '))}` : '');
  return `<div class="hud-libido is-heat"><span class="hud-libido-title">${ико('flame')}Влечение<em>${словоУровня(сегодня)}</em></span><div class="hud-libido-plot">${svg}</div><p class="hud-libido-text">${слова}</p></div>`;
}
