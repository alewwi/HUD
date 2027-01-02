// hud-manager/render/secrets-grid.js
//
// Сетка «кто что знает» над списком секретов во вкладке «Память». Строки —
// секреты (опаснее — выше), столбцы — люди с аватарками. Три состояния из
// четырёх модель уже пишет: знает (knw, с обязательным «откуда»), не знает
// (hd или не в списке), подозревает (статус suspected/partial — кто не в
// списках, тот мог догадаться). Четвёртое — «ошибается» — единственная
// добавка в промпт: необязательный wrg «<имя>: во что верит вместо правды».
// У каждого состояния значок и цвет, не цвет один; подсказка клетки — откуда
// узнал или во что верит.
//
// Главная польза — предупреждение: в сцене есть тот, кто не знает опасного
// секрета, — «при нём об этом нельзя».
// На узком экране сетку заменяет список по людям (container query).

import { адресДляCss, escapeHtml, getSafeUserName } from '../utils.js?v=23.91.43-species.1';
import { гдеПункт } from '../edit-mark.js?v=23.91.43-species.1';
import { кнопкаПерехода } from '../secret-jump.js?v=23.91.43-species.1';
import { settings } from '../settings.js?v=23.91.43-species.1';
import { namesLikelySame, упомянутВТексте } from '../names.js?v=23.91.43-species.1';
import { getAvatarUrl, getUserAvatarUrl } from '../avatars.js?v=23.91.43-species.1';
import { ико, медаль } from './view-icons.js?v=23.91.43-species.1';
import { запаснойРяд } from './decor-memory.js?v=23.91.43-species.1';
import { правкаСекрета, всплывшиеСекреты, правитьСнимок, правки } from '../snapshot-edits.js?v=23.91.43-species.1';
import { разобратьДуэль } from './duel.js?v=23.91.43-species.1';
import { видБлока } from './views.js?v=23.91.43-species.1';
import { видСеткиСекретов } from './views-plus.js?v=23.91.43-species.1';
// Склонение по числу: склон(3, ['секрет', 'секрета', 'секретов']).
const склон = (n, [один, два, пять]) => { const к = Math.abs(n) % 100, е = к % 10; return к > 10 && к < 20 ? пять : е === 1 ? один : е >= 2 && е <= 4 ? два : пять; };

const ПРЕДЕЛ_ЛЮДЕЙ = 10;
const пустоеИмя = (n) => !n || /^(none|empty|null|нет|никто|все|-|—)$/i.test(n);
const имяЧел = (x) => String((x && typeof x === 'object' ? (x.name || x.who || x.n) : x) || '').trim();
const списком = (v) => (Array.isArray(v) ? v : (v ? [v] : []));
const имяКоротко = (имя) => String(имя || '').replace(/^.*\s{2,}/, '').trim();
// Сравниваем без приставки карточки: «THE LANTERNS  Damian Hartley» и «Дамиан».
const тот = (a, b) => a && b && (namesLikelySame(имяКоротко(a), имяКоротко(b)) || namesLikelySame(a, b));

const ВЕС = { critical: 0, high: 1, medium: 2, low: 3 };
const уровень = (s) => { const l = String(s.level || '').toLowerCase(); return l.includes('crit') ? 'critical' : l.includes('high') ? 'high' : l.includes('low') ? 'low' : 'medium'; };

/** «Лена: думает, что он в Цюрихе; Нолан: что это шантаж» → [{ имя, верит }]. */
export function ошибающиеся(v) {
  return списком(v).flatMap(x => {
    if (x && typeof x === 'object') return [{ имя: имяЧел(x), верит: String(x.belief || x.b || x.v || '').trim() }];
    return String(x || '').split(';').map(ч => ч.trim()).filter(Boolean).map(ч => {
      const м = ч.match(/^([^:：]{1,40})[:：]\s*(.*)$/);
      return м ? { имя: м[1].trim(), верит: м[2].trim() } : { имя: ч, верит: '' };
    });
  }).filter(о => о.имя && !пустоеИмя(о.имя) && !/^(empty|none)$/i.test(о.имя));
}

/** Состояние клетки: { вид: 'knows' | 'suspects' | 'not' | 'wrong', текст }. */
export function клеткаСекрета(сек, человек) {
  const ош = ошибающиеся(сек.wrong).find(о => тот(о.имя, человек));
  // «думает, что отец — Гордон» → «верит, что отец — Гордон», без двойного «что».
  if (ош) return { вид: 'wrong', текст: ош.верит ? 'верит, что ' + ош.верит.replace(/^(?:(?:думает|считает|верит|уверен[аы]?|полагает|решил[аи]?)\s*,?\s*)?что\s+|^(?:(?:thinks|believes|is sure|is convinced|assumes|decided|suspects)\s+)?that\s+/i, '') : 'введён в заблуждение' };
  const зн = списком(сек.knows).find(k => тот(имяЧел(k), человек));
  if (зн) { const src = String((зн && зн.source) || '').trim(); return { вид: 'knows', текст: src ? 'знает: ' + src : 'знает' }; }
  if (списком(сек.unaware ?? сек.hidden).some(k => тот(имяЧел(k), человек))) return { вид: 'not', текст: 'не знает' };
  // Участник секрета («Лилиан и Артём вместе») его и так знает — то же правило, что в snapshot-edits.js.
  if (упомянутВТексте(String(сек.fact || ''), имяКоротко(человек))) return { вид: 'knows', текст: 'знает: секрет о нём самом' };
  const ст = String(сек.status || '').toLowerCase();
  if (!/unknown|неизвест/.test(ст) && /suspect|подозр|part|частич/.test(ст)) return { вид: 'suspects', текст: 'мог догадаться — секрет уже расходится' };
  return { вид: 'not', текст: 'не знает' };
}

// Правка игрока (snapshot-edits.js) поверх данных модели. Если модель в том
// же поле пишет другое (снова числит человека в «не знает») — расхождение
// видно, а не чинится молча ни в ту, ни в другую сторону.
export function клеткаСПравкой(сек, человек, все = правки()) {
  const модель = клеткаСекрета(сек, человек);
  const п = правкаСекрета(сек.fact, человек, все);
  if (!п || !['known', 'suspected'].includes(п.значение)) return модель;
  const вид = п.значение === 'known' ? 'knows' : 'suspects';
  const явноНет = списком(сек.unaware ?? сек.hidden).some(k => тот(имяЧел(k), человек));
  const расходится = явноНет && модель.вид === 'not';
  return { вид, текст: `вы отметили: ${п.значение === 'known' ? 'знает' : 'подозревает'}${расходится ? ' · модель пишет «не знает»' : ''}`, правка: п, расходится };
}

// Знак, слово и линейный значок (view-icons.js) каждого состояния. Значок и
// подпись есть всегда — состояние не держится на одном цвете.
const ЗНАКИ = { knows: ['✓', 'знает', 'eye'], suspects: ['?', 'подозревает', ''], not: ['·', 'не знает', ''], wrong: ['✗', 'ошибается', 'mask'] };
const значокСостояния = (вид) => (ЗНАКИ[вид][2] ? ико(ЗНАКИ[вид][2]) : `<b>${ЗНАКИ[вид][0]}</b>`);
// «Таблица»: у каждого состояния рисунок — глаз, искра догадки, замок, маска.
const РИСУНОК = { knows: 'eye', suspects: 'sparkle', not: 'lock', wrong: 'mask' };
const рисунокСостояния = (вид) => ико(РИСУНОК[вид]);
const СЛОВО_УРОВНЯ = { critical: 'смертельно', high: 'опасно', medium: 'серьёзно', low: 'мелочь' };

// Группа, а не человек: «Пять Фонарщиков», «Пресса», «Совет», «все слуги».
// Числительные и «все» — только целым словом: «Дамиан» не «три».
const ГРУППА = /^(?:(?:\d+|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|вс[её]|двор)(?![\p{L}])|команд[аы](?![\p{L}])|семь[яи](?![\p{L}])|пресс|совет|слуг|прислуг|охран[аы](?![\p{L}])|полици|друзь|журналист|сосед|персонал|клан|банд[аы]|экипаж|гост[ия]|регент|орден|(?:two|three|four|five|six|seven|eight|nine|ten|all|everyone|the court)(?![\p{L}])|team|family|press|council|servants|staff|guards?|police|friends|journalists|neighbo|personnel|clan|gang|crew|guests|regents|order(?![\p{L}]))/iu;
export const этоГруппа = (имя) => ГРУППА.test(имяКоротко(имя).trim());

// Лицо в кольце: доля секретов, которые человек знает (--p, 0–100).
function лицо(имя, игрок, доля = null) {
  const кольцо = доля === null ? '' : ` style="--p:${доля}"`;
  if (!игрок && этоГруппа(имя)) return `<span class="hud-sgrid-ring"${кольцо}><span class="hud-sgrid-face is-group" title="группа">${ико('hearts')}</span></span>`;
  let url = '';
  try { url = игрок ? getUserAvatarUrl() : ((getAvatarUrl(имя) || {}).thumbUrl || (getAvatarUrl(имя) || {}).url || ''); } catch (_) { url = ''; }
  const буква = escapeHtml((имяКоротко(имя).match(/\p{L}/u) || ['?'])[0].toUpperCase());
  return `<span class="hud-sgrid-ring"${кольцо}><span class="hud-sgrid-face"${url ? ` style="background-image:url('${адресДляCss(url)}')"` : ''}>${url ? '' : буква}</span></span>`;
}

/** Люди для столбцов: игрок, персонажи хода, затем все из списков секретов. */
function людиСекретов(секреты, hudData) {
  const игрок = (() => { try { return getSafeUserName() || ''; } catch (_) { return ''; } })();
  const out = [];
  const добавить = (имя, свой = false) => { if (!имя || пустоеИмя(имя) || out.some(п => тот(п.имя, имя))) return; out.push({ имя, игрок: свой }); };
  if (игрок) добавить(игрок, true);
  (Array.isArray(hudData && hudData.characters) ? hudData.characters : []).forEach(c => добавить(c && c['Имя']));
  секреты.forEach(с => {
    списком(с.knows).forEach(k => добавить(имяЧел(k)));
    списком(с.unaware ?? с.hidden).forEach(k => добавить(имяЧел(k)));
    ошибающиеся(с.wrong).forEach(о => добавить(о.имя));
  });
  return out.slice(0, ПРЕДЕЛ_ЛЮДЕЙ);
}

const заголовок = (факт) => { const слова = String(факт || '').trim().split(/\s+/); if (слова.length <= 7) return слова.join(' '); const семь = слова.slice(0, 7);
  // «…способностью к…» — предлог без слова на конце не висит.
  while (семь.length > 3 && /^(?:[вкосуи]|во|ко|со|на|по|за|из|от|до|об|не|ни|и|а|но|что|как|для|при|под|над|про|без|или|the|an?|to|of|in|on|at|and|for|with|from|by)$/i.test(семь.at(-1))) семь.pop();
  return семь.join(' ').replace(/[,;:—–-]+$/, '').trimEnd() + '…'; };

/** Предупреждения: в сцене есть тот, кто не знает опасного секрета. */
export function предупрежденияСекретов(секреты, hudData) {
  const тут = (Array.isArray(hudData && hudData.characters) ? hudData.characters : []).map(c => c && c['Имя']).filter(Boolean);
  const out = [];
  for (const с of секреты) {
    if (!['critical', 'high'].includes(уровень(с))) continue;
    const кто = тут.filter(имя => ['not', 'wrong'].includes(клеткаСекрета(с, имя).вид));
    if (кто.length) out.push({ секрет: с, кто: кто.map(имяКоротко), полные: кто });
  }
  return out;
}

// Больше трёх вопросов разом не показываем: следующие приходят после ответа.
const ВОПРОСОВ_СРАЗУ = 3;
// Две реплики столкнулись, и в одной проглянула замочная скважина: тайна вышла наружу.
const РИСУНОК_СПОРА = '<i class="hud-sgrid-clash" aria-hidden="true"><svg viewBox="0 0 48 40"><path class="one" d="M5 8h18a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H13l-6 5v-5H5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Z"/><g class="two"><path d="M25 14h18a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-1v6l-7-6H25a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z"/><path class="key" d="M34 18a2.7 2.7 0 0 1 1.5 4.9l1 4.1h-5l1-4.1A2.7 2.7 0 0 1 34 18Z"/></g><path class="spark" d="M29 8.500V4M34 9l2.600-3.600M38.600 11.200l4-1.800"/></svg></i>';
// Всплыло в споре (snapshot-edits.js): уступка в дуэли — «знает», совпала
// только суть — «подозревает». По умолчанию спрашиваем; «auto» — сразу.
function предложенияСпора(секреты, люди, hudData, всеПравки) {
  const персонажи = Array.isArray(hudData && hudData.characters) ? hudData.characters : [];
  const дуэли = персонажи.map(c => {
    const д = разобратьДуэль(c && c['Словесная дуэль']);
    const суть = String((c && c['Глубина конфликта']) || '').replace(/;\s*(?:dys|sg)\s*:.*$/i, '').replace(/^\s*wy\s*[:：]\s*/i, '');
    return { уступка: д && д.уступка || '', суть: д ? суть : '' };
  }).filter(д => д.уступка || д.суть);
  const вСцене = люди.filter(п => п.игрок || персонажи.some(c => тот(c && c['Имя'], п.имя))).map(п => п.имя);
  return дуэли.length ? всплывшиеСекреты(секреты, дуэли, вСцене, клеткаСекрета, всеПравки) : [];
}

/** Сколько вопросов «всплыло в споре» ждёт игрока. Вкладка может быть ещё не собрана. */
export function вопросыСекретов(секретыВсе, hudData) {
  const режим = settings.secretsGrid || 'auto';
  if (settings.secretsAutoRaise === 'auto') return 0;
  const секреты = (Array.isArray(секретыВсе) ? секретыВсе : []).filter(с => с && typeof с === 'object' && String(с.fact || '').trim());
  if (режим === 'off' || !секреты.length || (режим === 'auto' && секреты.length < 3)) return 0;
  const люди = людиСекретов(секреты, hudData);
  return люди.length < 2 ? 0 : Math.min(ВОПРОСОВ_СРАЗУ, предложенияСпора(секреты, люди, hudData, правки()).length);
}

// Данные отрисованных сеток: после «отметить / нет / снять» сетка
// пересобирается на месте (обновитьСеткиСекретов), а не вся лента — прежде
// вкладка «Память» строилась заново и прыгала прокрутка.
const СЕТКИ = new Map();
let номерСетки = 0;
const ПРЕДЕЛ_СЕТОК = 24;
function запомнитьСетку(секретыВсе, hudData) {
  const id = 'sg' + (++номерСетки);
  СЕТКИ.set(id, { секретыВсе, hudData });
  // Сетку, что стоит на странице, не забываем: без её данных ответ на вопрос
  // перерисовывал всю карточку, и экран улетал.
  if (СЕТКИ.size > ПРЕДЕЛ_СЕТОК) {
    const живые = new Set(typeof document === 'undefined' ? [] : Array.from(document.querySelectorAll('[data-sgrid]'), el => el.dataset.sgrid));
    for (const к of [...СЕТКИ.keys()]) { if (СЕТКИ.size <= ПРЕДЕЛ_СЕТОК) break; if (к !== id && !живые.has(к)) СЕТКИ.delete(к); }
  }
  return id;
}
// По секрету или имени, а не по всему заголовку: в нём счётчик «знают N/M»,
// и он меняется той самой правкой.
const надписьРаскрытого = (d) => String((d.querySelector('summary .hud-sgrid-fact > span, summary > b') || d.querySelector('summary'))?.textContent || '').replace(/\s+/g, ' ').trim();
/**
 * Пересобрать на месте все сетки на странице (лента, панель сбоку). Раскрытые
 * строки остаются раскрытыми, значок вопросов на вкладке «Память» — по числу
 * оставшихся вопросов. false — какой-то сетки уже нет в памяти: нужна полная
 * перерисовка. послеЗамены(новая, старая) — свернуть списки новой сетки, как были.
 */
export function обновитьСеткиСекретов(корень = document, послеЗамены = null) {
  const сетки = Array.from(корень.querySelectorAll('.hud-sgrid-wrap[data-sgrid]'));
  if (!сетки.length || сетки.some(el => !СЕТКИ.has(el.dataset.sgrid))) return false;
  for (const el of сетки) {
    const { секретыВсе, hudData } = СЕТКИ.get(el.dataset.sgrid);
    const раскрыты = Array.from(el.querySelectorAll('details[open]')).map(надписьРаскрытого);
    const былоВопросов = el.querySelectorAll('.hud-sgrid-raise').length;
    const шаблон = document.createElement('template');
    шаблон.innerHTML = сеткаСекретов(секретыВсе, hudData);
    const новая = шаблон.content.firstElementChild;
    СЕТКИ.delete(el.dataset.sgrid);
    if (!новая) { el.remove(); continue; }
    новая.querySelectorAll('details').forEach(d => { if (раскрыты.includes(надписьРаскрытого(d))) d.open = true; });
    const сталоВопросов = новая.querySelectorAll('.hud-sgrid-raise').length;
    el.replaceWith(новая);
    if (послеЗамены) послеЗамены(новая, el);
    // Значок «ждёт ответа» на вкладке «Память» той же карточки.
    const разница = сталоВопросов - былоВопросов;
    const ярлык = разница && новая.closest('.hud-os-card')?.querySelector('.hud-tab[data-tab-id="memory"]');
    if (ярлык) {
      const знак = ярлык.querySelector('.hud-tab-attn');
      const n = Math.max(0, (знак ? parseInt(знак.textContent, 10) || 0 : 0) + разница);
      if (!n) знак?.remove();
      else if (знак) знак.textContent = String(n);
      else ярлык.insertAdjacentHTML('beforeend', `<span class="hud-tab-attn" title="Ждёт вашего ответа">${n}</span>`);
    }
  }
  return true;
}

export function сеткаСекретов(секретыВсе, hudData) {
  const режим = settings.secretsGrid || 'auto';
  const секреты = (Array.isArray(секретыВсе) ? секретыВсе : []).filter(с => с && typeof с === 'object' && String(с.fact || '').trim());
  if (режим === 'off' || !секреты.length || (режим === 'auto' && секреты.length < 3)) return '';
  секреты.sort((a, b) => ВЕС[уровень(a)] - ВЕС[уровень(b)]);
  const люди = людиСекретов(секреты, hudData);
  if (люди.length < 2) return '';
  // Таблица состояний: одна на всю отрисовку.
  const всеПравки = правки();
  let предложения = предложенияСпора(секреты, люди, hudData, всеПравки);
  if (предложения.length && settings.secretsAutoRaise === 'auto') { предложения.forEach(п => правитьСнимок(п.путь, п.значение)); предложения = []; }
  const клетка = секреты.map(с => люди.map(п => клеткаСПравкой(с, п.имя, правки())));
  const предложено = (с, имя) => предложения.some(п => п.факт === с.fact && тот(п.кто, имя));
  const долиЗнания = люди.map((_, j) => Math.round(секреты.filter((_, i) => клетка[i][j].вид === 'knows').length / секреты.length * 100));
  const предупреждения = предупрежденияСекретов(секреты, hudData);
  const опасных = секреты.filter(с => ['critical', 'high'].includes(уровень(с))).length;
  // Шапка: что это и сколько всего.
  const счёты = [`${секреты.length} ${склон(секреты.length, ['секрет', 'секрета', 'секретов'])}`, опасных ? `${опасных} ${склон(опасных, ['опасный', 'опасных', 'опасных'])}` : '', `${люди.length} ${склон(люди.length, ['человек', 'человека', 'человек'])}`];
  const итог = `<div class="hud-sgrid-title">${медаль('lock')}<span><b>Кто что знает</b><small>${счёты.map((x, i) => (x ? `<span class="hud-kp k-${['violet', 'red', 'blue'][i]}">${x}</span>` : '')).join('')}</small></span></div>`;
  const шапка = `<span class="hud-sgrid-corner"></span>` + люди.map((п, j) => `<span class="hud-sgrid-head" title="${escapeHtml(п.имя)} — знает ${долиЗнания[j]}%">${лицо(п.имя, п.игрок, долиЗнания[j])}<small>${escapeHtml(имяКоротко(п.имя).split(/\s+/)[0])}</small></span>`).join('');
  // Вес секрета не из словаря — запасной знак вместо замка.
  const весСекрета = запаснойРяд('вес', секреты.map(с => (/^\s*$|crit|high|med|low/i.test(String(с.level || '')) ? null : с.level + ' ' + с.fact)));
  const строки = секреты.map((с, i) => {
    const ур = уровень(с);
    const клетки = люди.map((п, j) => {
      const к = клетка[i][j];
      return `<span class="hud-sgrid-cell is-${к.вид}${к.правка ? ' has-edit' : ''}${к.расходится ? ' is-conflict' : ''}${предложено(с, п.имя) ? ' is-proposed' : ''}" title="${escapeHtml(имяКоротко(п.имя) + ' — ' + к.текст)}" aria-label="${escapeHtml(имяКоротко(п.имя) + ': ' + ЗНАКИ[к.вид][1])}">${рисунокСостояния(к.вид)}</span>`;
    }).join('');
    const знают = клетка[i].filter(к => к.вид === 'knows').length;
    // Раскрытая строка: полный текст и кто откуда знает, кто во что верит.
    const откуда = люди.map((п, j) => ({ п, к: клетка[i][j] })).filter(x => x.к.вид !== 'not')
      .map(({ п, к }) => `<li class="is-${к.вид}${к.расходится ? ' is-conflict' : ''}">${рисунокСостояния(к.вид)}<b>${escapeHtml(имяКоротко(п.имя))}</b><span>${escapeHtml(к.текст)}</span>${к.правка ? `<button type="button" class="hud-sgrid-undo" data-sec-edit="${escapeHtml(к.правка.путь)}" data-value="" title="Снять отметку — вернуть как пишет модель">снять</button>` : ''}</li>`).join('');
    return `<details class="hud-sgrid-row lvl-${ур}"${гдеПункт('me/sec', с.fact)}><summary><span class="hud-sgrid-fact" title="${escapeHtml(с.fact)} · знают ${знают} из ${люди.length}" style="--know:${Math.round(знают / люди.length * 100)}%"><i class="hud-sgrid-lvl" title="${СЛОВО_УРОВНЯ[ур]}">${весСекрета[i] || ико('lock')}</i><span>${escapeHtml(заголовок(с.fact))}</span><em>${знают}/${люди.length}</em></span>${клетки}</summary>`
      + `<div class="hud-sgrid-full"><p>${escapeHtml(с.fact)}</p><span class="hud-v-tag">${СЛОВО_УРОВНЯ[ур]}</span>${откуда ? `<ul>${откуда}</ul>` : ''}</div></details>`;
  }).join('');
  // Узкий экран: по человеку — что он знает, и полоска из четырёх долей.
  const поЛюдям = люди.map((п, j) => {
    const счёт = (вид) => секреты.filter((_, i) => клетка[i][j].вид === вид).length;
    const доли = ['knows', 'suspects', 'wrong', 'not'].map(вид => [вид, счёт(вид)]).filter(([, n]) => n);
    const полоска = `<span class="hud-sgrid-split">${доли.map(([вид, n]) => `<i class="is-${вид}" style="flex:${n}" title="${ЗНАКИ[вид][1]}: ${n}">${секреты.length <= 8 ? рисунокСостояния(вид).repeat(n) : ''}</i>`).join('')}</span>`;
    const пункты = секреты.map((с, i) => { const к = клетка[i][j]; return `<li class="is-${к.вид} lvl-${уровень(с)}"${гдеПункт('me/sec', с.fact)}>${рисунокСостояния(к.вид)}<span>${escapeHtml(заголовок(с.fact))}</span><small>${escapeHtml(к.текст)}</small></li>`; }).join('');
    return `<details class="hud-sgrid-person"><summary>${лицо(п.имя, п.игрок, долиЗнания[j])}<b>${escapeHtml(имяКоротко(п.имя))}</b><small>знает ${счёт('knows')} · не знает ${счёт('not')}${счёт('wrong') ? ' · ошибается ' + счёт('wrong') : ''}</small>${полоска}</summary><ul>${пункты}</ul></details>`;
  }).join('');
  // «Не знают: Дамиан, Лена» — без падежей: «при Дамиан» звучало бы неграмотно.
  const предупр = предупреждения.length && `<div class="hud-sgrid-warns">${предупреждения.map(п => `<div class="hud-sgrid-warn"${гдеПункт('me/sec', п.секрет.fact)}>${медаль('alert')}<span><small>в сцене — нельзя</small>${кнопкаПерехода(п.секрет.fact, заголовок(п.секрет.fact), escapeHtml)}<span class="hud-sgrid-nots"><i class="hud-kp k-red">${п.кто.length === 1 ? 'не знает' : 'не знают'}</i><span class="hud-sgrid-names">${п.кто.map((имя, i) => `<span class="hud-sgrid-name">${лицо(п.полные[i], false)}<span>${escapeHtml(имя)}</span></span>`).join('')}</span></span></span></div>`).join('')}</div>` || '';
  const свойВид = видБлока('secretsGridView') !== 'classic';
  const легенда = `<div class="hud-sgrid-legend">${Object.entries(ЗНАКИ).map(([к, [, с]]) => `<span class="is-${к}"><i class="hud-sgrid-cell is-${к}">${свойВид ? значокСостояния(к) : рисунокСостояния(к)}</i>${с}</span>`).join('')}</div>`;
  const подъём = предложения.slice(0, ВОПРОСОВ_СРАЗУ).map(п => `<div class="hud-sgrid-raise"${гдеПункт('me/sec', п.факт)}>${РИСУНОК_СПОРА}<span><small>всплыло в споре</small>${кнопкаПерехода(п.факт, заголовок(п.факт), escapeHtml)}<em>при ${escapeHtml(имяКоротко(п.кто))} — отметить «${п.значение === 'known' ? 'знает' : 'подозревает'}»?</em></span>`
    + `<span class="hud-sgrid-raise-btns"><button type="button" data-sec-edit="${escapeHtml(п.путь)}" data-value="${п.значение}">отметить</button><button type="button" data-sec-edit="${escapeHtml(п.путь)}" data-value="dismissed" title="Не спрашивать про это снова">нет</button></span></div>`).join('');
  const свой = видСеткиСекретов(видБлока('secretsGridView'), { секреты, люди, клетка, лицоСетки: (имя, игрок) => лицо(имя, игрок), заголовок, уровень });
  const id = запомнитьСетку(секретыВсе, hudData);
  if (свой) return `<div class="hud-sgrid-wrap hud-v hud-v-card is-view" data-sgrid="${id}">${итог}${предупр}${подъём}${свой}${легенда}</div>`;
  return `<div class="hud-sgrid-wrap hud-v hud-v-card mz-grid${люди.length <= 6 ? ' is-few' : ''}" data-sgrid="${id}">${итог}${предупр}${подъём}<div class="hud-sgrid" style="--cols:${люди.length}" role="table" aria-label="Кто что знает">`
    + `<div class="hud-sgrid-top">${шапка}</div>${строки}</div><div class="hud-sgrid-people">${поЛюдям}</div>${легенда}</div>`;
}
