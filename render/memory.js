// hud-manager/render/memory.js
//
// Домен «Память»: таймлайн, настроение, маршрут дня, кольцо секретов и
// сборка HTML вкладки. Вынесено из index.js без изменения поведения.
//
// Вкладка памяти встраивает граф отношений, поэтому модуль зависит от
// ./relations-graph.js.

import { parseSceneDate } from '../history-analyzer.js?v=23.91.18-species.1';
import { escapeHtml, applyTooltips, buildPillList, getSafeUserName } from '../utils.js?v=23.91.18-species.1';
import { сПравкой, гдеПункт } from '../edit-mark.js?v=23.91.18-species.1';
import { isNewLoreItem, loreButtonHTML } from '../lore.js?v=23.91.18-species.1';
import { buildRelGraphHTML, создатьДерево, hudHasRelations, данныеОтношений } from './relations-graph.js?v=23.91.18-species.1';
import { видТаймлайна, видЭмоций, видГрафа, видДрева } from './views-story.js?v=23.91.18-species.1';
import { отложитьРисунок } from './lazy-svg.js?v=23.91.18-species.1';
import { длинныйСписок } from './long-list.js?v=23.91.18-species.1';
import { видБлока, видМаршрута, видСекретов, видРужей, видВажного } from './views.js?v=23.91.18-species.1';
import { общиеМеста } from './route-places.js?v=23.91.18-species.1';
import { статусРужья } from '../codes.js?v=23.91.18-species.1';
import { сеткаСекретов, вопросыСекретов } from './secrets-grid.js?v=23.91.18-species.1';
import { кнопкаУдаления, кнопкаПодсказки } from './erase-button.js?v=23.91.18-species.1';
import { приглашенияБезОтвета, разобратьНить } from '../turn-notes.js?v=23.91.18-species.1';
import { срокНити, моментСцены, текущийХодСроков } from './thread-due.js?v=23.91.18-species.1';
import { дм } from './conception.js?v=23.91.18-species.1';
import { settings } from '../settings.js?v=23.91.18-species.1';
import { статусОбещания } from '../hud-expand.js?v=23.91.18-species.1';
import { фотоПоИмени } from '../avatars.js?v=23.91.18-species.1';
import { видПриглашений, видОбещаний, видТемВременем } from './views-plus.js?v=23.91.18-species.1';
import { видМираСтарины } from './medieval-views.js?v=23.91.18-species.1';
import { namesLikelySame } from '../names.js?v=23.91.18-species.1';
import { полеВкл } from '../deep-fields.js?v=23.91.18-species.1';
import { блокНедопониманий } from './misunderstandings.js?v=23.91.18-species.1';
import { включено as недопониманияВкл, разобратьСписок as недопониманияСписком } from '../misunderstandings.js?v=23.91.18-species.1';

function parseRoutePoint(item) {
  // Модель иногда ставит дату перед временем («09.11, 22:15») — дату отбрасываем.
  const parts = String(item).replace(/^\s*\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?\s*,?\s*(?=\d{1,2}\s*:\s*\d{2})/, '').split(/\s*[—–]\s*|\s+-\s*|\s*-\s+|(?<=:\d\d)-/).map(s => s.trim());
  const time = parts[0] || '';
  const place = parts[1] || '';
  const action = parts.slice(2).join(' — ') || '';
  if (time.match(/^\[?[\d]{1,2}\s*:\s*\d{2}\]?$/)) return { time, place: place || String(item), action };
  return { time: '', place: String(item), action: '' };
}

// Минуты из «21:40» — нужны, чтобы показать, сколько заняло между точками.
function routeMinutes(time) {
  const m = String(time || '').match(/(\d{1,2})\s*:\s*(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function buildRouteMapHTML(routeArr, entityLabel) {
  if (!routeArr || routeArr.length === 0) return '';
  const pts = routeArr.map(parseRoutePoint);
  // Схема маршрута вместо кривой на сетке. Кривая была нечитаемой: длинные
  // названия не помещались и обрезались, действие показать было негде,
  // а сама линия ничего не сообщала — только «точек три». Здесь маршрут
  // разложен как схема линии метро: время, номер остановки, место и что
  // там произошло, плюс перегон с длительностью между остановками.
  const rows = pts.map((p, i) => {
    const last = i === pts.length - 1;
    const prevMin = i > 0 ? routeMinutes(pts[i - 1].time) : null;
    const curMin = routeMinutes(p.time);
    let gap = '';
    if (prevMin !== null && curMin !== null) {
      let d = curMin - prevMin;
      if (d < 0) d += 24 * 60;               // маршрут через полночь
      if (d > 0 && d < 24 * 60) gap = d >= 60 ? `${Math.floor(d / 60)} ч ${d % 60 ? (d % 60) + ' мин' : ''}`.trim() : `${d} мин`;
    }
    const place = (p.place || '').trim() || 'Без названия';
    const time = (p.time || '').replace(/[\[\]]/g, '').trim();
    // Тот же адрес, что у прошлой точки, плюс уточнение («…, комната 307, у
    // тумбы»): общую часть не повторяем на каждой остановке — «↳ у тумбы».
    const части = place.split(/\s*,\s*/), прошлые = i > 0 ? String(pts[i - 1].place || '').split(/\s*,\s*/) : [];
    let общих = 0; while (общих < прошлые.length && общих < части.length - 1 && части[общих].toLowerCase() === прошлые[общих].toLowerCase()) общих++;
    const подпись = общих >= 2 ? `<span class="hud-route-same" aria-hidden="true">↳ </span>${escapeHtml(части.slice(общих).join(', '))}` : escapeHtml(place);
    return `${i > 0 ? `<li class="hud-route-leg"><span class="hud-route-leg-line"></span>${gap ? `<span class="hud-route-leg-time">${escapeHtml(gap)}</span>` : ''}</li>` : ''}
      <li class="hud-route-stop${last ? ' is-current' : ''}${i === 0 ? ' is-start' : ''}">
        <span class="hud-route-time">${escapeHtml(time)}</span>
        <span class="hud-route-pin"><i>${i + 1}</i></span>
        <span class="hud-route-info">
          <b${общих >= 2 ? ` title="${escapeHtml(place)}"` : ''}>${подпись}</b>
          ${p.action ? `<small>${escapeHtml(p.action)}</small>` : ''}
        </span>
      </li>`;
  }).join('');

  const first = (pts[0].time || '').replace(/[\[\]]/g, '').trim();
  const lastT = (pts[pts.length - 1].time || '').replace(/[\[\]]/g, '').trim();
  const span = first && lastT && first !== lastT ? `${first} — ${lastT}` : (first || lastT || '');
  const word = pts.length === 1 ? 'точка' : (pts.length < 5 ? 'точки' : 'точек');

  return `<div class="hud-route-map" title="Маршрут за текущий отрезок истории">
    <div class="hud-route-head">
      <span class="hud-route-name">${escapeHtml(entityLabel)}</span>
      <span class="hud-route-span">${span ? escapeHtml(span) + ' · ' : ''}${pts.length} ${word}</span>
    </div>
    <ol class="hud-route-strip">${rows}</ol>
  </div>`;
}

function buildSecretRingHTML(kCount, total) {
  const pct = total > 0 ? Math.max(0, Math.min(100, Math.round((kCount / total) * 100))) : 0;
  return `<div class="hud-secret-spread">
    <svg class="hud-secret-ring" viewBox="0 0 36 36" aria-hidden="true">
      <circle class="hud-secret-ring-bg" cx="18" cy="18" r="15.5" pathLength="100"/>
      <circle class="hud-secret-ring-fg" cx="18" cy="18" r="15.5" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 18 18)"/>
    </svg>
    <div class="hud-secret-spread-meta"><span>ЗНАЮТ</span><b>${kCount} / ${total}</b><small>${pct}%</small></div>
  </div>`;
}

const СВЕЖИХ_ФАКТОВ = 30;
const блокДавнего = (давнее) => давнее.length ? `<details class="hud-old-facts"><summary>Давнее: ${давнее.length}</summary><div class="hud-vertical-container">${давнее.map(п => `<div class="hud-detail-pill hud-lore-item"><span class="hud-lore-text">${escapeHtml(п.текст)}</span>${п.кнопка}</div>`).join('')}</div></details>` : '';
// Карточка решения: только если HUD не понял из текста, принял игрок или нет.
function блокПриглашений() {
  const все = приглашенияБезОтвета();
  if (!все.length) return '';
  const свой = видПриглашений(все, видБлока('invitesView'));
  if (свой) return `<div class="hud-row full-width" data-edit="me/inv"><span class="hud-key">✉️ Приглашения:</span> ${свой}</div>`;
  return `<div class="hud-row full-width" data-edit="me/inv"><span class="hud-key">✉️ Приглашения:</span> ${все.map(п => `<div class="hud-invite"><div><b>${escapeHtml(п.кто)}</b><small>${escapeHtml(п.что)}</small>${п.когда ? `<span class="hud-invite-when">${escapeHtml(п.когда)}</span>` : ''}</div>`
    + `<button type="button" class="hud-fetus-btn is-on" data-hud-invite="${escapeHtml(п.id)}" data-val="yes">Принять</button><button type="button" class="hud-fetus-btn" data-hud-invite="${escapeHtml(п.id)}" data-val="no">Отклонить</button></div>`).join('')}</div>`;
}
/** Сколько вопросов к игроку лежит в Памяти: приглашения и «всплыло в споре». */
export const вопросыПамяти = (memoryData, hudData) => (settings.enableAttnBadges === false || !полеВкл(settings, 'ui.attn.mem') ? 0 : приглашенияБезОтвета().length + вопросыСекретов(memoryData && memoryData.secrets, hudData));
// Срок нити и её вид: цветные метки, красная, если дата прошла.
const ЧАСЫ = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
// Срок — как его назвал сюжет (render/thread-due.js): «до 31.10, 24:00» для
// «в полночь», «на балу» для события; красное — срок прошёл или событие позади.
function меткаСрока(строка, hudData = null) {
  const сцена = моментСцены(hudData);
  const н = разобратьНить(строка, Number.isFinite(сцена) ? new Date(сцена).getUTCFullYear() : null);
  const вид = { main: 'главное', side: 'побочное', short: 'мелкое' }[н.вид] || '';
  let срок = '';
  if (н.срок) {
    let с = null;
    try { с = срокНити(строка, { индекс: Number.isInteger(hudData && hudData.__ходСроков) ? hudData.__ходСроков : текущийХодСроков(), data: hudData, сцена }); } catch (_) { с = null; }
    const выстрелило = /fired|выстрел|сработ|исполн|done/i.test(н.статус);
    // Событие без даты в Афише — словами; с датой из Афиши — как обычный срок.
    if (с && с.вид === 'событие' && !Number.isFinite(с.момент)) {
      const слово = выстрелило ? '' : с.прошло ? 'прошло: ' : с.сейчас ? 'сейчас: ' : 'когда: ';
      срок = `<small class="hud-gun-due${с.прошло && !выстрелило ? ' is-late' : ''}">${ЧАСЫ}${escapeHtml(слово + с.событие)}</small>`;
    } else if (с && Number.isFinite(с.момент)) {
      const поздно = с.прошло && !выстрелило;
      срок = `<small class="hud-gun-due${поздно ? ' is-late' : ''}">${ЧАСЫ}${поздно ? 'просрочено' : 'до'} ${escapeHtml(с.подпись)}</small>`;
    } else if (Number.isFinite(н.дата)) {
      срок = `<small class="hud-gun-due">${ЧАСЫ}до ${дм(н.дата)}</small>`;
    }
  }
  const метки = [вид ? `<small class="hud-gun-due is-${н.вид}">${вид}</small>` : '', срок].join('');
  return метки ? `<span class="hud-gun-tags">${метки}</span>` : '';
}

/**
 * «Тем временем» (за кадром). Стоит в «Мире» под газетами; в «Памяти» — только
 * когда вкладки «Мир» в этом ходе нет. вМире — заголовок в стиле разделов Мира.
 */
export function блокТемВременем(hudData, вМире = false) {
  let out = '';
  // «Тем временем»: 1–2 важных человека вне кадра — где они, что делают и
  // думают, и «островок знаний»: знает / не знает / догадывается. Свёрнуто.
  // Тот, кто сейчас в кадре (в карточке у него есть внешность или одежда),
  // сюда не попадает, даже если модель его записала.
  const вКадре = (Array.isArray(hudData && hudData.characters) ? hudData.characters : [])
    .filter(c => c && (String(c['Внешность'] || '').trim() || String(c['Одежда'] || '').trim())).map(c => String(c['Имя'] || ''));
  const тем = (settings.meanwhile !== false && hudData && Array.isArray(hudData.meanwhile) ? hudData.meanwhile : [])
    .filter(т => !вКадре.some(и => namesLikelySame(и, т.имя)));
  if (тем.length) {
    const пусто = (x) => !x || /^(empty|none|нет|—|-)$/i.test(String(x).trim());
    const строка = (класс, значок, подпись, текст) => пусто(текст) ? '' : `<div class="hud-mw-know ${класс}"><i aria-hidden="true">${значок}</i><b>${подпись}</b><span>${applyTooltips(текст)}</span></div>`;
    const лицо = (имя) => {
      const адрес = фотоПоИмени(имя);
      return адрес ? `<img class="hud-mw-face" src="${escapeHtml(адрес)}" alt="" loading="lazy">`
        : `<span class="hud-mw-face is-initials" aria-hidden="true">${escapeHtml(String(имя).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase())}</span>`;
    };
    const где = (т) => {
      const [первое, ...прочее] = String(т.где || '').split(/\s*·\s*/);
      const время = /^\d{1,2}:\d{2}$/.test(первое) ? первое : '';
      const место = время ? прочее.join(' · ') : String(т.где || '');
      return (время ? `<span><i aria-hidden="true">🕒</i>${escapeHtml(время)}</span>` : '') + (место ? `<span><i aria-hidden="true">📍</i>${escapeHtml(место)}</span>` : '');
    };
    // Средневековый и чародейский виды — блок целиком, со своей шапкой-долиной:
    // время суток — по времени сцены, как у плашки погоды.
    const видТем = видБлока('meanwhileView');
    if (видТем === 'medieval' || видТем === 'enchanted') {
      const сц = (hudData && hudData.scene) || {};
      const лист = видМираСтарины('meanwhile', видТем, тем, 'Тем временем', { время: сц['Время'] || '', дата: сц['Дата'] || '' });
      if (лист) return сПравкой(лист.replace('hud-world-section hud-mv-section', `hud-world-section hud-mv-section${вМире ? ' hud-world-section-mw' : ''}`), 'mw');
    }
    const свой = видТемВременем(тем, видТем);
    const карточки = свой ? '' : тем.map(т => `<div class="hud-v-card hud-mw-card">`
      + `<div class="hud-mw-head">${лицо(т.имя)}<div class="hud-mw-who"><b>${escapeHtml(т.имя)}</b><small class="hud-mw-where">${где(т)}</small></div></div>`
      + `<p class="hud-mw-text">${applyTooltips(т.текст)}</p>`
      + `<div class="hud-mw-island">${строка('is-yes', '👁', 'знает', т.знает)}${строка('is-no', '🔒', 'не знает', т.неЗнает)}${строка('is-guess', '✨', 'догадывается', т.догадки)}</div></div>`).join('');
    out += `<div class="hud-row full-width"><details class="hud-mw hud-smooth"><summary><span class="hud-key">🕰 Тем временем:</span> <small class="hud-mw-names">${тем.map(т => escapeHtml(т.имя)).join(', ')}</small></summary>${свой || `<div class="hud-v hud-mw-list">${карточки}</div>`}</details></div>`;
  }
  if (вМире && out) out = out.replace('<div class="hud-row full-width"><details class="hud-mw hud-smooth">', '<div class="hud-world-section hud-world-section-mw"><details class="hud-mw hud-smooth is-world">').replace('<summary><span class="hud-key">🕰 Тем временем:</span>', '<summary><span class="hud-world-title">🕰 Тем временем</span>');
  return out ? сПравкой(out, 'mw') : out;
}

export function buildMemoryHTML(memoryData, uid, isChecked, hudData, extra = {}) {
  if (!memoryData || typeof memoryData !== 'object') memoryData = {};
  let html = `<div class="hud-tab-content ${isChecked ? 'active' : ''}" id="content-${uid}"><div class="hud-memory-body hud-memory-scroll" style="grid-template-columns: 1fr;">`;
  // Сводка «что о тебе думают» живёт во вкладке игрока; когда той нет — здесь.
  if (extra && extra.perception) html += extra.perception;

  // Граф отношений — изолирован от остальных блоков памяти.
  // Любая неожиданная ошибка в данных Rel/узла не должна прерывать рендер
  // таймлайна, маршрутов, эмоций, важных фактов и секретов ниже.
  // Сам рисунок собирается, когда слот показался на экране (render/lazy-svg.js).
  try {
    const сломан = `<div class="hud-memory-relgraph-error" role="status">🕸 Граф отношений временно недоступен</div>`;
    // Свой вид графа и древа (Кастомизация → Вид блоков, render/views-story.js)
    // встают в ту же рамку, что прежний граф: «Связи / Семья», невысокое окошко
    // в карточке и большое окно с масштабом по нажатию.
    const видГр = видБлока('relGraphView') || 'classic', видДр = видБлока('familyTreeView') || 'classic';
    const опции = {
      свой: видГр !== 'classic' ? () => видГрафа(данныеОтношений(hudData || {}), видГр) : null,
      рисоватьДрево: видДр !== 'classic' ? (данные) => видДрева(данные, видДр) : null,
    };
    const граф = () => {
      try { return buildRelGraphHTML(hudData || {}, uid, extra && extra.ходыДерева, { свой: опции.свой && опции.свой(), рисоватьДрево: опции.рисоватьДрево }) || ''; }
      catch (e) { console.warn('[TavernOS HUD] Relationship graph render failed:', e); return сломан; }
    };
    const relGraphHtml = hudHasRelations(hudData || {}) ? отложитьРисунок(uid + '-relgraph', граф, 320) : '';
    if (relGraphHtml) html += `<div class="hud-memory-relgraph-slot">${relGraphHtml}</div>`;
    else html += создатьДерево(hudData);
  } catch (e) {
    console.warn('[TavernOS HUD] Relationship graph render failed; continuing memory render:', e);
    html += `<div class="hud-memory-relgraph-error" role="status">🕸 Граф отношений временно недоступен</div>`;
  }

  // 1. ТАЙМЛАЙН (Вертикальная линия)
  try {
  const свойТаймлайн = Array.isArray(memoryData.timeline) && memoryData.timeline.length > 0 && видБлока('timelineView') !== 'classic' ? видТаймлайна(memoryData.timeline, видБлока('timelineView')) : '';
  if (свойТаймлайн) html += `<div class="hud-row full-width" data-edit="me/lg"><span class="hud-key">⏳ Таймлайн:</span> ${свойТаймлайн}</div>`;
  else if (Array.isArray(memoryData.timeline) && memoryData.timeline.length > 0) {
    const пункты = memoryData.timeline.map(item => {
      let text = String(item).trim().replace(/\.$/, '');
      let timeMatch = text.match(/^\[?([\d]{1,2}\s*:\s*\d{2})\]?\s*[-—–:]?\s*(.*)$/);
      return timeMatch
          ? `<div class="hud-timeline-item"><div class="hud-timeline-time">${escapeHtml(timeMatch[1])}</div><div class="hud-timeline-content">${applyTooltips(timeMatch[2])}</div></div>`
          : `<div class="hud-timeline-item"><div class="hud-timeline-content">${applyTooltips(text)}</div></div>`;
    });
    html += `<div class="hud-row full-width" data-edit="me/lg"><span class="hud-key">⏳ Таймлайн:</span> ${длинныйСписок(пункты, 'hud-timeline-container', 'ранние события')}</div>`;
  }
  } catch (e) { console.warn('[TavernOS HUD] Memory timeline render failed:', e); }

  // 2. МАРШРУТЫ (Связанные узлы пути)
  // Точки обоих маршрутов разбираем один раз: одна локация у героя и игрока
  // под разными подписями — одна точка на схеме (render/route-places.js).
  const точкиИгрока = (memoryData.route && memoryData.route.user || []).map(parseRoutePoint);
  const точкиГероя = (memoryData.route && memoryData.route.char || []).map(parseRoutePoint);
  const ключМеста = общиеМеста(точкиИгрока, точкиГероя);
  const buildRouteHTML = (routeArr, entityLabel, точки) => {
      if (!routeArr || routeArr.length === 0) return '';
      return видМаршрута(точки, entityLabel, видБлока('routeView'), { ключМеста }) || buildRouteMapHTML(routeArr, entityLabel);
  };

  // Имя персонажа для подписей. Раньше маршрут его вычислял, а блок эмоций
  // рядом писал жёстко «NPC» — в интерфейсе с именем игрока это выглядело
  // как безымянный служебный ярлык. Считаем один раз на оба места.
  const charLabel = (hudData && hudData.characters && hudData.characters[0]
    && (hudData.characters[0]['Имя'] || hudData.characters[0].N)) || 'Персонаж';

  if (memoryData.route && (memoryData.route.user?.length > 0 || memoryData.route.char?.length > 0)) {
    let routeHtml = '';
    if (memoryData.route.user?.length > 0) routeHtml += buildRouteHTML(memoryData.route.user, getSafeUserName(), точкиИгрока);
    if (memoryData.route.char?.length > 0) {
      routeHtml += buildRouteHTML(memoryData.route.char, charLabel, точкиГероя);
    }
    html += `<div class="hud-row full-width" data-edit="me/rt"><span class="hud-key">🗺️ Мини-карта маршрутов:</span> ${routeHtml}</div>`;
  }

  // 3. ЭМОЦИИ (Горизонтальные чипы с прокруткой)
  const buildMoodHTML = (historyArr, currentMood, entityLabel) => {
      if (!currentMood && (!historyArr || historyArr.length === 0)) return '';
      let mHtml = `<div class="hud-mood-group"><div class="hud-mood-current">${escapeHtml(entityLabel)}${currentMood ? `: <span class="hud-mood-now">${escapeHtml(currentMood)}</span>` : ''}</div><div class="hud-mood-history">`;
      (historyArr || []).forEach(item => {
           let match = String(item).match(/^\[?([\d]{1,2}\s*:\s*\d{2})\]?\s*[-—–:]?\s*(.*)$/);
           mHtml += match
               ? `<div class="hud-mood-chip"><span class="hud-mood-chip-time">${escapeHtml(match[1])}</span><span class="hud-mood-chip-val">${escapeHtml(match[2])}</span></div>`
               : `<div class="hud-mood-chip"><span class="hud-mood-chip-val">${escapeHtml(item)}</span></div>`;
      });
      return mHtml + `</div></div>`;
  };

  if (memoryData.mood && (memoryData.mood.user?.current || memoryData.mood.char?.current || memoryData.mood.user?.history?.length > 0)) {
    let moodHtml = видБлока('moodView') !== 'classic' ? видЭмоций([
      { имя: getSafeUserName(), сейчас: memoryData.mood.user?.current, история: memoryData.mood.user?.history },
      { имя: charLabel, сейчас: memoryData.mood.char?.current, история: memoryData.mood.char?.history },
    ], видБлока('moodView')) : '';
    if (!moodHtml) moodHtml += buildMoodHTML(memoryData.mood.user?.history, memoryData.mood.user?.current, getSafeUserName());
    if (!moodHtml.includes('hud-em ')) moodHtml += buildMoodHTML(memoryData.mood.char?.history, memoryData.mood.char?.current, charLabel);
    html += `<div class="hud-row full-width" data-edit="me/md" style="overflow:hidden;"><span class="hud-key">🎭 Эмоции:</span> ${moodHtml}</div>`;
  }

  html += блокПриглашений();
  if (Array.isArray(memoryData.important) && memoryData.important.length > 0) {
    // Каждый пункт можно унести в Lorebook: это ровно тот сорт фактов, что
    // должен пережить откат чата и остаться в мире.
    const пункты = memoryData.important.map(item => { const isNew = isNewLoreItem(item); return { текст: String(item), isNew, кнопка: loreButtonHTML(item, [], isNew) }; });
    // Давнее сворачивается: список растёт весь чат, а нужны в основном свежие.
    // Список идёт от свежих к старым (carryover.js → новыеСверху): давнее — в конце.
    const давнее = пункты.length > СВЕЖИХ_ФАКТОВ ? пункты.splice(СВЕЖИХ_ФАКТОВ) : [];
    const важное = пункты.map(п => `<div class="hud-detail-pill drama-alert hud-lore-item${п.isNew ? ' is-new' : ''}">` +
      `<span class="hud-lore-text">${escapeHtml(п.текст)}</span>` + п.кнопка + `</div>`);
    html += `<div class="hud-row full-width" data-edit="me/fct"><span class="hud-key">❗ Важное:${кнопкаПодсказки('important', [...пункты, ...давнее].map(п => п.текст))}${кнопкаУдаления('important', [...пункты, ...давнее].map(п => п.текст))}</span> ${видВажного(пункты, видБлока('importantView')) || длинныйСписок(важное, 'hud-vertical-container', 'ранние')}${блокДавнего(давнее)}</div>`;
  }
  if (Array.isArray(memoryData.recently_learned) && memoryData.recently_learned.length > 0) {
    html += `<div class="hud-row full-width"><span class="hud-key">💡 Недавно узнали:</span> <div class="hud-vertical-container">${buildPillList(memoryData.recently_learned.join('; '), 'hud-detail-pill')}</div></div>`;
  }
  if (Array.isArray(memoryData.unknown) && memoryData.unknown.length > 0) {
    html += `<div class="hud-row full-width"><span class="hud-key">❓ Чего герои не знают:</span> <div class="hud-vertical-container">${buildPillList(memoryData.unknown.join('; '), 'hud-detail-pill')}</div></div>`;
  }

  // Ружья Чехова: незакрытые нити. Строка «завязка | к кому относится | статус».
  // В Lorebook — завязка, с кем связана и где нить сейчас. Ключи — имена из
  // «к кому относится»: по ним запись всплывёт, когда нить снова в сцене.
  const кнопкаРужья = (строка) => {
    const [завязка = '', кто = '', статус = ''] = String(строка).split('|').map(s => s.trim());
    if (!завязка) return '';
    const ключи = кто.split(/[;,]|\s+(?:и|and)\s+/i).map(x => x.trim()).filter(Boolean);
    return loreButtonHTML([завязка, кто ? 'Связано с: ' + кто : '', 'Статус: ' + статусРужья(статус).текст].filter(Boolean).join('\n'), ключи, isNewLoreItem(завязка));
  };
  const пунктыРужей = (Array.isArray(memoryData.guns) ? memoryData.guns : []).map(строка => String(строка).split('|')[0]);
  const удалитьРужья = кнопкаПодсказки('guns', пунктыРужей) + кнопкаУдаления('guns', пунктыРужей);
  const ружьяИначе = Array.isArray(memoryData.guns) && memoryData.guns.length ? видРужей(memoryData.guns, видБлока('gunsView'), memoryData.guns.map(строка => ({ метки: меткаСрока(строка, hudData), кнопка: кнопкаРужья(строка) }))) : '';
  if (ружьяИначе) html += `<div class="hud-row full-width" data-edit="me/gun"><span class="hud-key">🔫 Ружья Чехова:${удалитьРужья}</span> ${ружьяИначе}</div>`;
  else if (Array.isArray(memoryData.guns) && memoryData.guns.length > 0) {
    const ружья = memoryData.guns.map(строка => {
      const [завязка = '', кто = '', статусСырой = ''] = String(строка).split('|').map(s => s.trim());
      if (!завязка) return '';
      const с = статусРужья(статусСырой);
      const значок = с.ключ === 'fired' ? '💥' : с.ключ === 'building' ? '⏳' : '🔫';
      const новое = isNewLoreItem(завязка);
      return `<div class="hud-gun is-${с.ключ} hud-lore-item${новое ? ' is-new' : ''}"><span class="hud-gun-ico" aria-hidden="true">${значок}</span>`
        + `<div class="hud-gun-body"><p>${applyTooltips(завязка)}</p>${кто ? `<small>${escapeHtml(кто)}</small>` : ''}${меткаСрока(строка, hudData)}</div>`
        + `<em class="hud-gun-status">${escapeHtml(с.текст)}</em>`
        + кнопкаРужья(строка) + `</div>`;
    }).filter(Boolean).join('');
    if (ружья) html += `<div class="hud-row full-width" data-edit="me/gun"><span class="hud-key">🔫 Ружья Чехова:${удалитьРужья}</span> <div class="hud-guns">${ружья}</div></div>`;
  }

  // Обещания: «кто → кому | что | срок | open / kept / broken». Срок прошёл, а
  // обещание всё ещё в силе — «срок прошёл» (модели напоминает turn-notes.js).
  // Значки — эмодзи: при «Рисунки везде» (настройка iconSet) HUD сам меняет их
  // на рисунки своего набора (render/hud-icons.js), как во всей карточке.
  if (settings.promisesList !== false && Array.isArray(memoryData.promises) && memoryData.promises.length) {
    const сцена = parseSceneDate((hudData && hudData.scene || {})['Дата']);
    const ЗНАЧОК = { kept: '✅', broken: '💔', overdue: '⏳', open: '🔗' };
    const разобранные = [];
    const обещания = memoryData.promises.map(строка => {
      const [кто = '', что = '', срок = '', статус = ''] = String(строка).split('|').map(x => x.trim());
      if (!кто && !что) return '';
      const ключ = статусОбещания(статус);
      const безСрока = !срок || /^(?:open|нет|без срока|—|-)$/i.test(срок);
      const дата = безСрока ? null : parseSceneDate(срок);
      const просрочено = ключ === 'open' && дата !== null && сцена !== null && дата < сцена;
      const вид = просрочено ? 'overdue' : ключ;
      const слово = ключ === 'kept' ? 'сдержано' : ключ === 'broken' ? 'нарушено' : просрочено ? 'срок прошёл' : 'в силе';
      const [от = '', кому = ''] = кто.split(/\s*(?:→|->|=>)\s*/);
      разобранные.push({ от, кому, что, срок, безСрока, вид, слово });
      return `<div class="hud-v-card hud-promise is-${вид}"><span class="hud-promise-ico" aria-hidden="true">${ЗНАЧОК[вид]}</span>`
        + `<div class="hud-promise-body"><p>${applyTooltips(что || кто)}</p>`
        + (что ? `<small class="hud-promise-who">${escapeHtml(от)}${кому ? ` <i aria-hidden="true">→</i> ${escapeHtml(кому)}` : ''}</small>` : '')
        + `<div class="hud-promise-tags">${безСрока ? '' : `<span class="hud-promise-due"><i aria-hidden="true">📅</i>${escapeHtml(срок)}</span>`}<span class="hud-promise-state">${слово}</span></div></div></div>`;
    }).filter(Boolean).join('');
    const свои = обещания ? видОбещаний(разобранные, видБлока('promisesView')) : '';
    if (обещания) html += `<div class="hud-row full-width" data-edit="me/prm"><span class="hud-key">🤝 Обещания:</span> ${свои || `<div class="hud-v hud-promises">${обещания}</div>`}</div>`;
  }

  if (!extra.темВременемВМире) html += блокТемВременем(hudData);

  // 4. СЕКРЕТЫ (Кастомный скрытый спойлер + Уровни)
  // Кнопка «в Лорбук» у каждого секрета — и в списке, и во всех видах:
  // факт, кто знает (с пояснением, откуда), кто не в курсе, гриф. Пояснение
  // к имени — самое ценное после факта, без него запись пересказывает половину.
  const имяЧел = (x) => String((x && typeof x === 'object' ? (x.name || x.who) : x) || '').trim();
  const пустоеИмя = (n) => !n || /^(none|empty|null|нет|никто|-|—)$/i.test(n);
  const списком = (v) => (Array.isArray(v) ? v : (v ? [v] : []));
  const кругСекрета = (сек) => {
    const было = new Set();
    const уник = (список) => список.filter(x => { const n = имяЧел(x).toLowerCase(); if (пустоеИмя(n) || было.has(n)) return false; было.add(n); return true; });
    const знают = уник(списком(сек.knows));
    return { знают, неЗнают: уник(списком(сек.unaware ?? сек.hidden)) };
  };
  const грифСекрета = (сек) => { const l = String(сек.level || '').toLowerCase(); return l.includes('crit') ? 'ОСОБОЙ ВАЖНОСТИ' : l.includes('high') ? 'СТРОГО СЕКРЕТНО' : 'СЕКРЕТ'; };
  const кнопкаСекрета = (сек) => {
    const { знают, неЗнают } = кругСекрета(сек);
    const строки = [String(сек.fact || '').trim()];
    строки.push('Знают: ' + (знают.length ? знают.map(k => { const nm = имяЧел(k), src = String((k && k.source) || '').trim(); return src ? nm + ' (' + src + ')' : nm; }).filter(Boolean).join('; ') : 'никто'));
    if (неЗнают.length) строки.push('Не знают: ' + неЗнают.map(имяЧел).filter(Boolean).join('; '));
    строки.push('Уровень: ' + грифСекрета(сек));
    return loreButtonHTML(строки.join('\n'), [...знают, ...неЗнают].map(имяЧел).filter(Boolean), isNewLoreItem(сек.fact));
  };
  // Сетка «кто что знает» — над любым видом секретов (render/secrets-grid.js).
  const сетка = сеткаСекретов(memoryData.secrets, hudData);
  if (сетка) html += `<div class="hud-row full-width" data-edit="me/sec"><span class="hud-key">🗝 Кто что знает:</span> ${сетка}</div>`;
  const пунктыСекретов = (Array.isArray(memoryData.secrets) ? memoryData.secrets : []).map(с => с && с.fact);
  const удалитьСекреты = кнопкаПодсказки('secrets', пунктыСекретов) + кнопкаУдаления('secrets', пунктыСекретов);
  const секретыИначе = Array.isArray(memoryData.secrets) && memoryData.secrets.length ? видСекретов(memoryData.secrets, видБлока('secretsView'), memoryData.secrets.map(кнопкаСекрета)) : '';
  if (секретыИначе) html += `<div class="hud-row full-width" data-edit="me/sec"><span class="hud-key">🤫 Зашифрованные данные:${удалитьСекреты}</span> ${секретыИначе}</div>`;
  else if (Array.isArray(memoryData.secrets) && memoryData.secrets.length > 0) {
    let secHtml = memoryData.secrets.map(s => {
       let lvlStr = String(s.level || '').toLowerCase();
       let lvlText = '🔒 СЕКРЕТ'; let lvlClass = 'lvl-secret';
       if(lvlStr.includes('high')) { lvlText = '🔐 СТРОГО СЕКРЕТНО'; lvlClass = 'lvl-high'; }
       if(lvlStr.includes('crit')) { lvlText = '☠ ОСОБОЙ ВАЖНОСТИ'; lvlClass = 'lvl-critical'; }

       let statStr = String(s.status || '').toLowerCase();
       let statText = '🔴 НЕ РАСКРЫТ'; let statClass = 'stat-unknown';
       // «unknown» содержит «known»: проверяем его первым, иначе нераскрытый
       // секрет показывался известным.
       if (!/unknown|неизвест/.test(statStr)) {
         if (/suspect|подозр/.test(statStr)) { statText = '🟡 ПОДОЗРЕВАЮТ'; statClass = 'stat-suspected'; }
         else if (/part|частич/.test(statStr)) { statText = '🟠 ЧАСТИЧНО'; statClass = 'stat-known'; }
         else if (/known|извест/.test(statStr)) { statText = '🟢 ИЗВЕСТЕН'; statClass = 'stat-known'; }
       }

       const unawareValue = s.unaware ?? s.hidden;
       const имяЧеловека = (x) => String((x && typeof x === 'object' ? (x.name || x.who) : x) || '').trim();
       const пустое = (n) => !n || /^(none|empty|null|нет|никто|-|—)$/i.test(n);
       // Каждого считаем один раз; знающий не может быть и в неведении.
       const уникальные = (список, исключить) => {
         const было = new Set(исключить);
         return список.filter(x => { const n = имяЧеловека(x).toLowerCase(); if (пустое(n) || было.has(n)) return false; было.add(n); return true; });
       };
       const списком = (v) => (Array.isArray(v) ? v : (v ? [v] : []));
       const знающие = уникальные(списком(s.knows), []);
       const знают = знающие.map(x => имяЧеловека(x).toLowerCase());
       const незнающие = уникальные(списком(unawareValue), знают);
       let kCount = знающие.length;
       let uCount = незнающие.length;
       let total = kCount + uCount;
       let spreadText = total > 0 ? buildSecretRingHTML(kCount, total) : '';

       let knowsArr = знающие.filter(x => x && typeof x === 'object' || Array.isArray(s.knows));
       let unawareArr = незнающие;
       let knowsHtml = knowsArr.length > 0
           ? knowsArr.map(k => `<div class="hud-secret-person"><span class="hud-secret-pname">✔ ${escapeHtml(k.name || k)}</span> ${k.source ? `<span class="hud-secret-psource">${escapeHtml(k.source)}</span>` : ''}</div>`).join('')
           : '<div class="hud-secret-person" style="color: color-mix(in srgb, currentColor 60%, #8a8690);">Никто не знает</div>';
       let unawareHtml = unawareArr.length > 0
           ? unawareArr.map(u => `<div class="hud-secret-person unaware"><span class="hud-secret-pname">✖ ${escapeHtml(u.name || u)}</span></div>`).join('')
           : '';

       return `
       <details class="hud-secret-details"${гдеПункт('me/sec', s.fact)}>
          <summary class="hud-secret-summary ${lvlClass}">
              <div class="hud-secret-header">
                  <span class="hud-secret-lvl"><span class="hud-secret-lock"><span class="lck">🔒</span><span class="unl">🔓</span></span> ${lvlText}</span>
                  <span class="hud-secret-stat ${statClass}">${statText}</span>
              </div>
              ${spreadText}
          </summary>
          <div class="hud-secret-body">
              <div class="hud-secret-head-row">
                <div class="hud-secret-title">${escapeHtml(s.fact)}</div>
                ${кнопкаСекрета(s)}
              </div>
              <div class="hud-secret-cols">
                  <div class="hud-secret-col">
                      <div class="hud-secret-col-title">В КУРСЕ:</div>
                      ${knowsHtml}
                  </div>
                  ${unawareArr.length > 0 ? `
                  <div class="hud-secret-col">
                      <div class="hud-secret-col-title">В НЕВЕДЕНИИ:</div>
                      ${unawareHtml}
                  </div>` : ''}
              </div>
          </div>
       </details>`;
    }).join('');
    html += `<div class="hud-row full-width" data-edit="me/sec"><span class="hud-key">🤫 Зашифрованные данные:${удалитьСекреты}</span> <div class="hud-vertical-container" style="max-height: none;">${secHtml}</div></div>`;
  }

  // Недопонимания: «Стена молчания» (render/misunderstandings.js).
  if (недопониманияВкл(settings) && полеВкл(settings, 'me.mis') && Array.isArray(memoryData.misunderstandings) && memoryData.misunderstandings.length) {
    try {
      const стены = блокНедопониманий(memoryData.misunderstandings, { ход: Number.isInteger(extra.ход) ? extra.ход : -1, последний: !!extra.последнийХод, uid });
      if (стены) {
        const пункты = недопониманияСписком(memoryData.misunderstandings).map(п => п.ev);
        html += `<div class="hud-row full-width hud-mis-row" data-edit="me/mis"><span class="hud-key">🧱 Недопонимания:${кнопкаПодсказки('misunderstandings', пункты) + кнопкаУдаления('misunderstandings', пункты)}</span> ${стены}</div>`;
      }
    } catch (e) { console.warn('[TavernOS HUD] недопонимания', e); }
  }

  // «Вернуть память» (memory-restore.js) — у последнего ответа. Память пропала
  // целиком — вместо пустой вкладки сказано, что случилось.
  if (extra.последнийХод) html += `<div class="hud-memback${extra.памятьПропала ? ' is-lost' : ''}">`
    + (extra.памятьПропала ? '<p>В этом HUD память пустая, а в прошлых ходах она была.</p>' : '')
    + '<button type="button" class="hud-memback-btn" data-hud-memback title="Найти в прошлых ходах, и в спрятанных тоже, секреты, важное и обещания, которых нет в последнем HUD. Без запроса к модели"><span aria-hidden="true">🧵</span> <span data-memback-label>Вернуть память из прошлых ходов</span></button></div>';

  return html + `</div></div>`;
}
