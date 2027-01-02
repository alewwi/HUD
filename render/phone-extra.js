// hud-manager/render/phone-extra.js
//
// Приложения телефона, которым модель ничего нового не пишет:
//   «Погода»  — плашка сцены (sc.Wt, время, дата) и прогноз из «Мира»;
//   «Звонки»  — журнал из тегов [CALL: …] во всех переписках, и нынешних, и
//               прошлых ходов (их собирает render/carryover.js);
//   «Здоровье» — сон, шаги и пульс из phn.hl, день и неделя из прошлых ходов,
//               «Тело сейчас» из Vit, карты тела и болезней владельца;
// Кроме «Здоровья» всё строится из того, что уже есть в HUD.

import { порциями } from './long-list.js?v=23.91.43-species.1';
import { телефонСвоимЧислом } from './phone-depth.js?v=23.91.43-species.1';
import { escapeHtml, defeatWI, hudHashSeed, инициалыИмени, адресДляCss } from '../utils.js?v=23.91.43-species.1';
import { гдеПравка } from '../edit-mark.js?v=23.91.43-species.1';
import { владелецИгрок } from '../phone-owner.js?v=23.91.43-species.1';
import { т, английский } from '../i18n.js?v=23.91.43-species.1';
import { градусы, ДЛИТ } from '../units.js?v=23.91.43-species.1';
import { HUD_AVATAR_COLORS, фотоПоИмени } from '../avatars.js?v=23.91.43-species.1';
import { G_ICONS } from './icons.js?v=23.91.43-species.1';
import { parseCall, безШапокСообщения, путьСнимка } from './msg-parts.js?v=23.91.43-species.1';
import { контактСНастоящимИменем, ложноеИмяHTML, имяКонтактаHTML, имяДляФото } from './phone-common.js?v=23.91.43-species.1';
import { parseMsgParties } from './phone-common.js?v=23.91.43-species.1';
import { дниСообщений, моментПоследнего, полеВремени, поВремениСверху, проставитьДень } from './msg-feed.js?v=23.91.43-species.1';
import { снимкиАльбома, перваяПлитка } from '../photo-album.js?v=23.91.43-species.1';
import { W_ICONS, forecastLook, parseForecastRow, parseTempC } from './world.js?v=23.91.43-species.1';
import { namesLikelySame } from '../names.js?v=23.91.43-species.1';
import { зоныКарты } from './intimacy.js?v=23.91.43-species.1';
import { сводкаБолезней } from './character.js?v=23.91.43-species.1';

const текст = (v) => (v === null || v === undefined ? '' : String(v)).trim();
const пусто = (v) => !текст(v) || /^(empty|none|null|нет|пусто)$/i.test(текст(v));
const пустойЭкран = (icon, text) => `<div class="hud-phone-empty-app"><div class="hud-phone-empty-icon">${icon}</div><div class="hud-phone-empty-line">${escapeHtml(text)}</div></div>`;

// Лицо собеседника: ручная аватарка, аватарка персоны игрока, карточка
// персонажа в Таверне — что найдётся первым. Иначе кружок с буквой.
// подпись — имя на экране, если фото ищем по другому: «Любимая» — буква «Л»,
// а фото — её настоящего имени (phone-common.js → имяДляФото).
export function лицо(имя, класс, подпись = '') {
  const url = фотоПоИмени(имя);
  const наЭкране = текст(подпись) || текст(имя);
  const буква = наЭкране ? инициалыИмени(наЭкране, 1) : '?';
  const фон = `linear-gradient(150deg, ${HUD_AVATAR_COLORS[hudHashSeed(наЭкране) % HUD_AVATAR_COLORS.length]}, rgba(0,0,0,.5))`;
  return `<span class="${класс}${url ? ' has-img' : ''}" data-ava-name="${escapeHtml(имя)}" data-ava-auto="1" data-ava-bg="${escapeHtml(фон)}" style="background-image:${url && адресДляCss(url) ? `url('${адресДляCss(url)}')` : фон}">${escapeHtml(буква)}</span>`;
}

// --- Погода ----------------------------------------------------------------

const ЛУНА = '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-moon" d="M19.4 14.6A7.6 7.6 0 0 1 9.4 4.6a7.6 7.6 0 1 0 10 10Z"/></svg>';

// «мелкий дождь, +9°C, ветер с реки» → температура, главное и подробности.
export function разобратьПогоду(строка) {
  const s = текст(строка);
  const t = s.match(/[+\-−]?\s?\d+(?:[.,]\d+)?\s*°\s*[CСF]?/i);
  const градусы = t ? parseTempC(t[0].replace('−', '-').replace(/\s/g, '')) : null;
  const части = s.replace(t ? t[0] : '', '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
  return { градусы, главное: части[0] || '', подробности: части.slice(1) };
}

const часСцены = (время) => { const m = текст(время).match(/\b(\d{1,2}):\d{2}\b/); return m ? +m[1] : null; };
const ночь = (час) => час !== null && (час >= 21 || час < 6);
const знак = (t) => градусы(t);

// Штриховые значки приложений: 24×24, линия currentColor (css/phone-apps.css, .hud-pa-ico).
const ико = (тело, класс = '') => `<svg class="hud-pa-ico${класс ? ' ' + класс : ''}" viewBox="0 0 24 24" aria-hidden="true">${тело}</svg>`;
const И = {
  pin: ико('<path d="M12 20.5s6.5-5.6 6.5-10.8a6.5 6.5 0 0 0-13 0c0 5.2 6.5 10.8 6.5 10.8z"/><circle cx="12" cy="9.8" r="2.4"/>'),
  cal: ико('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/>'),
  wind: ико('<path d="M3.5 9h10a2.6 2.6 0 1 0-2.6-2.6"/><path d="M3.5 13.5h14a2.6 2.6 0 1 1-2.6 2.6"/><path d="M3.5 18h6"/>'),
  drop: ико('<path d="M12 3.8s5.8 6.3 5.8 10.3a5.8 5.8 0 0 1-11.6 0C6.2 10.1 12 3.8 12 3.8z"/>'),
  thermo: ико('<path d="M14 14.6V5.5a2 2 0 0 0-4 0v9.1a3.8 3.8 0 1 0 4 0z"/><path d="M12 9.5v6.5"/>'),
  gauge: ико('<path d="M4.5 16.5a7.5 7.5 0 1 1 15 0"/><path d="m12 16.5 3.2-4.6"/>'),
  eye: ико('<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>'),
  umbrella: ико('<path d="M3.5 12a8.5 8.5 0 0 1 17 0z"/><path d="M12 12v6.2a2 2 0 0 1-4 0"/>'),
  sun: ико('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
  info: ико('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8v.1"/>'),
  heart: ико('<path d="M12 19.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10-7.5 10z"/>'),
  steps: ико('<path d="M8.2 3.8c1.6 0 2.4 1.9 2.4 4.1s-.9 3.7-2.4 3.7-2.4-1.5-2.4-3.7.8-4.1 2.4-4.1z"/><path d="M6.4 14h3.6v1.4a1.8 1.8 0 0 1-3.6 0z"/><path d="M15.8 7.8c1.6 0 2.4 1.9 2.4 4.1s-.9 3.7-2.4 3.7-2.4-1.5-2.4-3.7.8-4.1 2.4-4.1z"/><path d="M14 18h3.6v.4a1.8 1.8 0 0 1-3.6 0z"/>'),
  moon: ико('<path d="M18.6 14.8A7.2 7.2 0 0 1 9.2 5.4a7.2 7.2 0 1 0 9.4 9.4z"/>'),
  body: ико('<circle cx="12" cy="5.2" r="2"/><path d="M6 9h12M12 9v5.5M12 14.5l-3 6M12 14.5l3 6"/>'),
  glass: ико('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.4 4.4"/>'),
  mic: ико('<rect x="9.2" y="3.5" width="5.6" height="10.5" rx="2.8"/><path d="M6 11.2a6 6 0 0 0 12 0M12 17.2v3.3"/>'),
  chev: ико('<path d="m9.5 6 6 6-6 6"/>'),
  check: ико('<path d="m7.5 12.3 3 3 6-6.3"/>'),
  list: ико('<path d="M9.5 7h10M9.5 12h10M9.5 17h10"/><circle cx="5.2" cy="7" r="1"/><circle cx="5.2" cy="12" r="1"/><circle cx="5.2" cy="17" r="1"/>'),
  camera: ико('<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v10H4z"/><circle cx="12" cy="13.2" r="3.2"/>'),
  pen: ико('<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="m13 7 4 4"/>'),
  compose: ико('<path d="M11 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13"/><path d="m17.5 4.5 2 2-7.5 7.5H10V12z"/>'),
};

// Цвет температуры, как у полосок в погоде телефона: холод — синий, жара — оранжевый.
const ШКАЛА_ТЕПЛА = [[-20, [143, 182, 255]], [-5, [104, 196, 255]], [5, [94, 214, 192]], [14, [166, 221, 92]], [22, [255, 211, 78]], [30, [255, 154, 60]], [38, [255, 91, 74]]];
function цветТепла(c) {
  const ш = ШКАЛА_ТЕПЛА;
  if (c <= ш[0][0]) return `rgb(${ш[0][1].join(',')})`;
  for (let i = 1; i < ш.length; i++) {
    if (c <= ш[i][0]) {
      const [a, ca] = ш[i - 1], [b, cb] = ш[i], k = (c - a) / (b - a);
      return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`;
    }
  }
  return `rgb(${ш[ш.length - 1][1].join(',')})`;
}

// Плитки подробностей: подпись — по слову в самой подробности.
const ПЛИТКИ_ПОГОДЫ = [
  [/ветер|ветр|порыв|штиль|wind|gust|breeze|calm/iu, 'Ветер', И.wind],
  [/влажн|сыро|humid|damp/iu, 'Влажность', И.drop],
  [/ощущ|feels/iu, 'Ощущается', И.thermo],
  [/давлен|pressure/iu, 'Давление', И.gauge],
  [/видим|visib/iu, 'Видимость', И.eye],
  [/осадк|дожд|ливн|снег|град|морос|precip|rain|snow|hail/iu, 'Осадки', И.umbrella],
  [/уф|солн|uv\b|sun/iu, 'Солнце', И.sun],
];

// Небо на заставке: звёзды ночью, косые струи в дождь, хлопья в снег.
// Рисунок неподвижный: анимации HUD часто стоят на паузе, и тогда видно
// только первый кадр (css/phone-apps.css, .hud-pwx-sky).
// Живое небо: облака плывут, дождь и снег падают, звёзды мерцают, в грозу —
// вспышка. Каждый слой — цикл, чей первый кадр сам по себе готовый рисунок:
// когда HUD ставит анимации на паузу, небо просто замирает, а не пустеет.
// Капли и хлопья нарисованы дважды (второй ряд — выше на высоту неба):
// слой едет вниз на эту высоту и начинается заново без шва.
const ОБЛАКО = (x, y, k, кл) => `<g class="${кл}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="8" r="9"/><circle cx="11" cy="2" r="12"/><circle cx="25" cy="6" r="10"/><circle cx="35" cy="10" r="7"/><rect x="-6" y="8" width="45" height="9" rx="4.5"/></g>`;
export function небо(значок, ночью, зерно) {
  let s = (зерно >>> 0) || 7;
  const сл = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const ч = (v) => v.toFixed(1);
  const части = [];
  const ясно = ['clear', 'partly', 'wind'].includes(значок);
  if (ночью && ясно) {
    for (let i = 0; i < 26; i++) части.push(`<circle class="st t${i % 4}" cx="${ч(сл() * 200)}" cy="${ч(сл() * 84)}" r="${(0.5 + сл() * 0.9).toFixed(2)}" opacity="${(0.35 + сл() * 0.6).toFixed(2)}"/>`);
    // Луна с тенью кратеров и мягким ореолом.
    части.push('<g class="mn"><circle cx="164" cy="26" r="22" class="mn-halo"/><circle cx="164" cy="26" r="10" class="mn-disc"/><circle cx="160.5" cy="23" r="2" class="mn-cr"/><circle cx="167" cy="29.5" r="1.4" class="mn-cr"/><circle cx="166.5" cy="21.5" r="1" class="mn-cr"/></g>');
  } else if (!ночью && ['clear', 'partly'].includes(значок)) {
    // Солнце: диск, ореол и медленно вращающиеся лучи.
    let лучи = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; лучи += `<path d="M${ч(170 + Math.cos(a) * 17)} ${ч(22 + Math.sin(a) * 17)}L${ч(170 + Math.cos(a) * 25)} ${ч(22 + Math.sin(a) * 25)}"/>`; }
    части.push(`<circle cx="170" cy="22" r="40" class="sun-halo"/><g class="sun-rays">${лучи}</g><circle cx="170" cy="22" r="12" class="sun-disc"/>`);
  }
  const облачно = ['cloudy', 'overcast', 'partly', 'rain', 'drizzle', 'shower', 'storm', 'snow', 'fog', 'wind'].includes(значок);
  if (облачно) {
    const густо = ['overcast', 'storm', 'rain', 'shower'].includes(значок);
    части.push(`<g class="cl-far">${ОБЛАКО(6, 10, 1.3, 'cl')}${ОБЛАКО(120, 4, 1.1, 'cl')}${густо ? ОБЛАКО(62, 0, 1.5, 'cl') : ''}</g>`);
    части.push(`<g class="cl-near">${ОБЛАКО(-14, 24, 1.6, 'cl cl2')}${ОБЛАКО(140, 30, 1.4, 'cl cl2')}${густо ? ОБЛАКО(70, 18, 1.2, 'cl cl2') : ''}</g>`);
  }
  if (['rain', 'drizzle', 'shower', 'storm'].includes(значок)) {
    const n = значок === 'drizzle' ? 14 : 26, д = значок === 'drizzle' ? 5 : 9;
    let капли = '';
    for (let i = 0; i < n; i++) {
      const x = сл() * 230 - 10, y = сл() * 120;
      const капля = (yy) => `<path d="M${ч(x)} ${ч(yy)}l-${(д * 0.35).toFixed(1)} ${д}"/>`;
      капли += капля(y) + капля(y - 120);
    }
    части.push(`<g class="rn ${значок === 'drizzle' ? 'is-light' : ''}">${капли}</g>`);
  }
  if (значок === 'storm') части.push('<path class="bolt" d="M118 30l-9 18h7l-5 16 14-21h-8l6-13z"/>');
  if (значок === 'snow') {
    let хлопья = '';
    for (let i = 0; i < 28; i++) {
      const x = сл() * 200, y = сл() * 120, r = (0.8 + сл() * 1.4).toFixed(2);
      хлопья += `<circle cx="${ч(x)}" cy="${ч(y)}" r="${r}"/><circle cx="${ч(x)}" cy="${ч(y - 120)}" r="${r}"/>`;
    }
    части.push(`<g class="sn">${хлопья}</g>`);
  }
  if (значок === 'fog') части.push('<g class="fg"><path d="M-40 70h280M-60 84h300M-40 98h280"/></g>');
  if (значок === 'wind') части.push('<g class="wd"><path d="M-10 70q30-6 60 0t60 0"/><path d="M40 86q30-6 60 0t60 0"/><path d="M-30 100q30-6 60 0t60 0"/></g>');
  return части.length ? `<svg class="hud-pwx-sky" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${части.join('')}</svg>` : '';
}

export function buildWeatherApp(scene, world, место) {
  const sc = scene && typeof scene === 'object' ? scene : {};
  const строка = пусто(sc['Погода']) ? '' : текст(sc['Погода']);
  const прогноз = (world && Array.isArray(world.forecast) ? world.forecast : []).filter(r => !пусто(r));
  if (!строка && !прогноз.length) return пустойЭкран(W_ICONS.cloudy, 'Погоды пока нет — она появится с плашкой сцены');

  const п = разобратьПогоду(строка);
  const вид = forecastLook(строка);
  const час = часСцены(sc['Время']);
  const ночью = ночь(час);
  const значок = вид.icon === 'clear' && ночью && !вид.явление ? ЛУНА : W_ICONS[вид.явление] || W_ICONS[вид.icon];
  const где = пусто(место) ? '' : текст(место).split(',')[0];
  const время = (текст(sc['Время']).match(/\b\d{1,2}:\d{2}\b/) || [''])[0];
  const дата = пусто(sc['Дата']) ? '' : текст(sc['Дата']);

  const строкиПрогноза = прогноз.map((r, место) => {
    const f = parseForecastRow(r);
    const look = forecastLook(f.weather + ' ' + f.note);
    return { f, look, место, t: parseTempC(f.temp) };
  });
  // Размах дня — для «Макс./Мин.» и полосок: сейчас плюс все времена суток.
  const все = [п.градусы, ...строкиПрогноза.map(r => r.t)].filter(t => t !== null && Number.isFinite(t));
  const lo = все.length ? Math.min(...все) : null, hi = все.length ? Math.max(...все) : null;

  const сейчас = строка ? `<div class="hud-pwx-hero sky-${вид.icon}${ночью ? ' is-night' : ''}" data-edit="sc/Wt">
      ${небо(вид.icon, ночью, hudHashSeed(где + строка))}
      <div class="hud-pwx-place" data-edit="sc/Wt" data-edit-also="cs|us|sc">${где ? `${И.pin}<span data-i18n-skip>${defeatWI(escapeHtml(где))}</span>` : '<span>Сейчас</span>'}</div>
      <div class="hud-pwx-temp">${п.градусы === null ? '—' : escapeHtml(знак(п.градусы))}</div>
      <div class="hud-pwx-cond"><span class="hud-pwx-ci w-${ночью && вид.icon === 'clear' ? 'moon' : вид.icon}">${значок}</span><span>${escapeHtml(п.главное || вид.label || строка)}</span></div>
      ${lo !== null && hi !== lo ? `<div class="hud-pwx-hl"><span>Макс.: ${escapeHtml(знак(hi))}</span><span>Мин.: ${escapeHtml(знак(lo))}</span></div>` : ''}
      ${время || дата ? `<div class="hud-pwx-when">${escapeHtml([дата, время].filter(Boolean).join(' · '))}</div>` : ''}
    </div>` : '';

  // Времена суток — как список дней в погоде телефона: значок, полоска размаха
  // с точкой этого времени и температура справа; описание — второй строкой.
  const строки = строкиПрогноза.map(({ f, look, место, t }) => {
    const ночьРяда = /ночь|ночью|night/i.test(f.period) && look.icon === 'clear';
    const доля = t === null || lo === null || hi === lo ? null : (t - lo) / (hi - lo);
    const полоска = t === null || lo === null ? '<span class="hud-pwx-bar is-empty"></span>'
      : `<span class="hud-pwx-bar" style="--c1:${цветТепла(lo)};--c2:${цветТепла(hi)};--x:${доля === null ? '.5' : доля.toFixed(3)}"><i></i></span>`;
    // Модель повторяет погоду в примечании («морось | +9 | морось») — второй раз не пишем.
    const описание = [f.weather || look.label, f.note].filter((x, i, все) => x && все.findIndex(y => текст(y).toLowerCase() === текст(x).toLowerCase()) === i);
    return `<div class="hud-pwx-row"${гдеПравка('wd', 'fc', место)}>
      <span class="hud-pwx-p"><b>${escapeHtml(f.period || '—')}</b>${описание.length ? `<small>${описание.map(escapeHtml).join(' · ')}</small>` : ''}</span>
      <span class="hud-pwx-ri w-${ночьРяда ? 'moon' : look.icon}">${ночьРяда && !look.явление ? ЛУНА : W_ICONS[look.явление] || W_ICONS[look.icon]}</span>
      ${полоска}
      <span class="hud-pwx-t">${t === null ? escapeHtml(f.temp || '—') : escapeHtml(знак(t))}</span>
    </div>`;
  }).join('');
  const карточкаПрогноза = строки ? `<div class="hud-pwx-card"><div class="hud-pwx-h">${И.cal}<span>Прогноз на сегодня</span></div>${строки}</div>` : '';

  // Подробности сейчас — плитками, как «Ветер» и «Влажность» в погоде телефона.
  const плитки = п.подробности.map(x => {
    const тип = ПЛИТКИ_ПОГОДЫ.find(([rx]) => rx.test(x));
    return `<div class="hud-pwx-tile" data-edit="sc/Wt">${тип ? `<div class="hud-pwx-h">${тип[2]}<span>${тип[1]}</span></div>` : `<div class="hud-pwx-h">${И.info}<span>Подробности</span></div>`}<b>${escapeHtml(x)}</b></div>`;
  }).join('');

  return `<div class="hud-pwx">${сейчас}${карточкаПрогноза}${плитки ? `<div class="hud-pwx-tiles">${плитки}</div>` : ''}</div>`;
}

// --- Звонки ------------------------------------------------------------------

const ОБЩИЙ_АДРЕСАТ = /^(all|все|группа|group|чат|chat)$/i;

// Строки со звонками из всех переписок: { чат, строка, группа }.
export function звонкиИзЧатов(chatsMap) {
  const out = [];
  for (const [имя, чат] of Object.entries(chatsMap || {})) {
    const msgs = Array.isArray(чат && чат.messages) ? чат.messages : [];
    for (const m of msgs) {
      if (/\[(?:CALL|ЗВОНОК)(?![\wа-яё])/i.test(String(m))) out.push({ чат: имя, строка: String(m), группа: !пусто(чат && чат.participants) });
    }
  }
  return out;
}

// Один звонок в понятном виде. Направление — из тега, иначе по отправителю:
// владелец позвонил сам — исходящий.
function разобратьЗвонок(запись, владелец, сцена) {
  const call = parseCall(запись.строка);
  if (!call) return null;
  const { sender, recipient } = parseMsgParties(запись.строка);
  const отВладельца = sender && владелец && namesLikelySame(sender, владелец);
  const dir = call.dir || (отВладельца ? 'out' : 'in');
  let кто = отВладельца ? recipient : sender;
  // Собеседник — «другая» сторона; если стороны перепутаны, берём ту, что не владелец.
  if (кто && владелец && namesLikelySame(кто, владелец)) кто = отВладельца ? sender : recipient;
  if (запись.группа || !кто || ОБЩИЙ_АДРЕСАТ.test(кто) || (владелец && namesLikelySame(кто, владелец))) кто = запись.чат;
  const день = дниСообщений([запись.строка], сцена)[0] || {};
  const часы = (полеВремени(запись.строка).match(/\d{1,2}:\d{2}/) || [''])[0];
  const заметка = безШапокСообщения(String(запись.строка.split('|')[0]).replace(/^[^:]*:\s*/, '').replace(call.tag, '').trim());
  return {
    кто: текст(кто) || 'Неизвестный', dir, outcome: call.outcome, dur: call.dur, заметка, часы,
    деньКлюч: день.ключ || '', деньПодпись: день.подпись || '',
    момент: моментПоследнего([запись.строка], сцена),
    // Карандашу: та же строка переписки (edit-target.js).
    правка: гдеПравка('cm', запись.чат, 'ms') + ` data-edit-find="${escapeHtml([call.tag, часы, заметка].filter(Boolean).join('|'))}"`,
  };
}

const ИСХОД = { answered: '', declined: 'отклонён', missed: 'пропущен' };

export function buildCallsApp(chatsMap, журнал, владелец, сцена, uid = '', контакты = null) {
  // Звонки текущих переписок плюс журнал прошлых ходов; повторы — одна запись.
  const все = [...(Array.isArray(журнал) ? журнал : []), ...звонкиИзЧатов(chatsMap)];
  const виден = new Set();
  const звонки = [];
  for (const запись of все) {
    const з = запись && запись.строка ? разобратьЗвонок(запись, владелец, сцена) : null;
    if (!з) continue;
    // День в ключ не входит: прошлый ход проставил звонку дату, а текущий
    // повторяет его голыми часами. Раньше в списке — журнал, он точнее.
    const k = [з.кто.toLowerCase(), з.dir, з.outcome, з.часы, з.заметка.toLowerCase()].join('|');
    if (виден.has(k)) continue;
    виден.add(k);
    звонки.push(з);
  }
  if (!звонки.length) return пустойЭкран(G_ICONS.callIn, 'Журнал звонков пуст');
  звонки.sort((a, b) => b.момент - a.момент);

  // Подряд идущие одинаковые звонки одного человека в один день — одна
  // строка с числом, как в настоящем журнале.
  const строки = [];
  for (const з of звонки) {
    const пред = строки[строки.length - 1];
    if (пред && пред.кто === з.кто && пред.dir === з.dir && пред.outcome === з.outcome && пред.деньКлюч === з.деньКлюч && з.outcome !== 'answered') { пред.раз++; continue; }
    строки.push({ ...з, раз: 1 });
  }
  // Три непересекающихся вида, как в журнале телефона: пропущенные — это
  // входящие без ответа; исходящие — все мои, дозвонилась или нет; входящие —
  // принятые и сброшенные.
  const видЗвонка = (з) => з.dir === 'out' ? 'out' : з.outcome === 'missed' ? 'miss' : 'in';
  const пропущено = звонки.filter(з => видЗвонка(з) === 'miss').length;

  // Строки по дням: у дня отмечено, какие виды в нём есть, — при фильтре
  // пустой день прячется вместе с заголовком.
  const дни = [];
  for (const з of строки) {
    const посл = дни[дни.length - 1];
    if (посл && посл.ключ === з.деньКлюч) посл.строки.push(з);
    else дни.push({ ключ: з.деньКлюч, подпись: з.деньПодпись || 'Раньше', строки: [з] });
  }
  // Журнал как «Недавние» в телефоне: дни — подписью над скруглённой группой,
  // в строке лицо, имя (пропущенный — красным), вид и длительность со
  // стрелкой, справа время и «i». Заметка к звонку — третьей строкой.
  const тело = порциями(дни.map(д => {
    const виды = new Set(д.строки.map(видЗвонка));
    return `<section class="hud-pcl-day${[...виды].map(в => ' has-' + в).join('')}"><h5 class="hud-pcl-dh">${escapeHtml(д.подпись)}</h5><div class="hud-pcl-group">` + д.строки.map(з => {
      const значок = з.outcome === 'missed' ? G_ICONS.callMiss : з.dir === 'out' ? G_ICONS.callOut : G_ICONS.callIn;
      const вид = з.dir === 'out' ? 'Исходящий' : 'Входящий';
      const исход = ИСХОД[з.outcome];
      const подпись = [исход ? `${вид}, ${исход}` : вид, з.outcome === 'answered' && з.dur ? ДЛИТ + з.dur : ''].filter(Boolean).join(' · ');
      const личность = контактСНастоящимИменем(контакты, з.кто);
      return `<div class="hud-pcl-call is-${з.outcome} dir-${з.dir} kind-${видЗвонка(з)}"${з.правка}>
      ${лицо(имяДляФото(личность ? личность.сохранён : з.кто, личность), 'hud-pcl-ava', личность ? личность.сохранён : з.кто)}
      <span class="hud-pcl-txt">
        <b>${имяКонтактаHTML(личность ? личность.сохранён : з.кто, личность)}${з.раз > 1 ? ` <em>(${з.раз})</em>` : ''}</b>${личность && личность.ложное ? ложноеИмяHTML(личность) : ''}
        <small><i class="hud-pcl-dir">${значок}</i><span>${escapeHtml(подпись)}</span></small>
        ${з.заметка ? `<span class="hud-pcl-note">${defeatWI(escapeHtml(з.заметка))}</span>` : ''}
      </span>
      <span class="hud-pcl-side"><time>${escapeHtml(з.часы)}</time><span class="hud-pcl-i">${И.info}</span></span>
    </div>`;
    }).join('') + '</div></section>';
  }));

  // Вкладки-фильтры — радиокнопками, без скриптов; сегменты с ползунком.
  // На узком экране у «Пропущенных», «Исходящих» и «Входящих» — только значки.
  const id = 'hud-calls-' + (uid || hudHashSeed(тело.тело).toString(36));
  const вкладки = [['all', 'Все', 'Все звонки', ''], ['miss', 'Пропущ.', 'Пропущенные', G_ICONS.callMiss], ['out', 'Исходящ.', 'Исходящие', G_ICONS.callOut], ['in', 'Входящ.', 'Входящие', G_ICONS.callIn]];
  const есть = new Set(звонки.map(видЗвонка));
  const пустые = ['miss', 'out', 'in'].filter(в => !есть.has(в)).map(в => ' none-' + в).join('');
  return `<div class="hud-pcl${пустые}">
    ${вкладки.map(([к], i) => `<input type="radio" name="${id}" id="${id}-${к}" class="hud-pcl-in is-${к}"${i ? '' : ' checked'}>`).join('')}
    <div class="hud-pcl-seg">
      ${вкладки.map(([к, коротко, полно, знак]) => `<label for="${id}-${к}" class="t-${к}" title="${полно}">${знак ? `<span class="hud-pcl-sg-i">${знак}</span>` : ''}<span class="hud-pcl-sg-t">${коротко}</span>${к === 'miss' && пропущено ? `<i>${пропущено}</i>` : ''}</label>`).join('')}
    </div>
    <div class="hud-pcl-list${тело.класс}">${тело.тело}<div class="hud-pcl-none">Таких звонков нет</div></div>
  </div>`;
}

// --- Здоровье ----------------------------------------------------------------
// Как приложение часов: сон прошлой ночи, шаги и пульс за день. Модель пишет
// в phn.hl только «сейчас»; день складывается из прошлых ходов (журнал копит
// render/carryover.js). Во время сцены пульс берётся из Vit, а «Тело» внизу —
// из карты тела и болезней владельца: одни и те же числа, что в карточке.

const ЦЕЛЬ_ШАГОВ = 8000;
const числоИз = (v) => { const m = текст(v).replace(/[\s ]/g, '').match(/\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(',', '.')) : null; };
const минутыИз = (v) => { const m = текст(v).match(/\b(\d{1,2}):(\d{2})\b/); return m && +m[1] < 24 ? +m[1] * 60 + +m[2] : null; };
const ЧЧММ = (м0) => { const м = Math.round(м0); return String(Math.floor(м / 60) % 24).padStart(2, '0') + ':' + String(м % 60).padStart(2, '0'); };
// «8,500» и «8 500» — восемь с половиной тысяч шагов, а не 8,5.
const шагиИз = (v) => { const m = текст(v).replace(/[\s ]/g, '').match(/\d{1,3}(?:[.,]\d{3})+(?!\d)|\d+/); return m ? +m[0].replace(/[.,]/g, '') : null; };
// «hr: 0» модель пишет, когда часы сняты или данных нет: живого пульса 0 не бывает.
const годныйПульс = (n) => (n !== null && n >= 25 && n <= 260 ? n : null);
const СОН_БЕЗ_ДАННЫХ = /нет данных|нет синхрон|не синхрон|не записан|no data|not synced|not recorded/iu;
const годныйСон = (s) => (s && !СОН_БЕЗ_ДАННЫХ.test(s) ? s : '');
const безСкобок = (s) => String(s || '').replace(/^\(([^()]*)\)$/, '$1').trim();
const тысячи = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, английский() ? ',' : ' ');

// «Четверг, 17.10.2024» → «17.10»: неделя уложится без года.
function деньИз(дата) {
  const m = текст(дата).match(/\b(\d{1,2})[./](\d{1,2})(?:[./]\d{2,4})?\b/);
  return m ? m[1].padStart(2, '0') + '.' + m[2].padStart(2, '0') : '';
}

// Тело чужого человека телефону показывать нельзя: первая карточка — только
// когда хозяин вообще неизвестен. Телефон игрока — его блок (user).
function телоХозяина(characters, владелец, user) {
  if (владелецИгрок(владелец)) return user || null;
  if (!владелец) return Array.isArray(characters) ? characters[0] || null : null;
  return карточкаВладельца(characters, владелец);
}

function карточкаВладельца(characters, владелец) {
  const все = (Array.isArray(characters) ? characters : []).filter(c => c && typeof c === 'object');
  return все.find(c => владелец && c['Имя'] && namesLikelySame(c['Имя'], владелец)) || null;
}

const поле = (о, ключ) => (о && !пусто(о[ключ]) ? текст(Array.isArray(о[ключ]) ? о[ключ].join('; ') : о[ключ]) : '');
function витал(о) {
  const v = поле(о, 'Жизненные показатели');
  const взять = (rx) => { const m = v.match(rx); return m ? m[1].trim() : ''; };
  return {
    пульс: годныйПульс(числоИз(взять(/(?:^|[;\n])\s*(?:hr|пульс)\s*[:：]\s*([^;\n]+)/i))),
    дыхание: взять(/(?:^|[;\n])\s*(?:br|дыхание)\s*[:：]\s*([^;\n]+)/i),
    t: числоИз(взять(/(?:^|[;\n])\s*(?:tmp|температура)\s*[:：]\s*([^;\n]+)/i)),
  };
}

// Одна запись журнала из хода: день, минута сцены, сон, шаги, пульс.
export function записьЗдоровья(ход) {
  if (!ход || typeof ход !== 'object') return null;
  const тел = ход.phone && typeof ход.phone === 'object' ? ход.phone : {};
  const зд = тел.health && typeof тел.health === 'object' ? тел.health : {};
  const сц = ход.scene && typeof ход.scene === 'object' ? ход.scene : {};
  const о = телоХозяина(ход.characters, тел.owner, ход.user);
  const изСцены = витал(о).пульс;
  const пульс = изСцены ?? годныйПульс(числоИз(зд.pulse));
  const шаги = шагиИз(зд.steps);
  // Сон хозяина — тот же, что в «Быте»: из его «Состояния тела» (slp). Часы
  // телефона (phn.hl) — только если там о сне ни слова. Раньше они жили
  // порознь, и одна и та же ночь в двух вкладках длилась по-разному.
  const хозяин = о;
  const slp = ((поле(хозяин, 'Состояние тела').match(/(?:^|[;\s])slp\s*:\s*([^;]+)/i) || [])[1] || '').trim();
  const сон = годныйСон(slp) || (пусто(зд.sleep) ? '' : годныйСон(текст(зд.sleep)));
  if (пульс === null && шаги === null && !сон) return null;
  return { день: деньИз(сц['Дата']), мин: минутыИз(сц['Время']), пульс, шаги, сон, сцена: изСцены !== null };
}

const таЖеЗапись = (a, b) => a.день === b.день && a.мин === b.мин && a.пульс === b.пульс && a.шаги === b.шаги && a.сон === b.сон;

// Журнал без повторов подряд: перегенерация одного хода не удваивает точки.
export function склеитьЗдоровье(журнал, запись, предел = 150) {
  const out = Array.isArray(журнал) ? [...журнал] : [];
  if (запись && !(out.length && таЖеЗапись(out[out.length - 1], запись))) out.push(запись);
  return out.slice(-предел);
}

// «00:40–07:10, прерывистый» → { мин: 390, с: '00:40', до: '07:10', заметка }.
function разобратьСон(s) {
  const t = текст(s);
  const m = t.match(/(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/);
  if (m) {
    const a = минутыИз(m[1]), b = минутыИз(m[2]);
    return { мин: (b - a + 1440) % 1440 || null, с: m[1], до: m[2], заметка: безСкобок(t.replace(m[0], '').replace(/^[\s,;.—-]+|[\s,;.]+$/g, '')) };
  }
  // «без сна (ночное дежурство)» — короткое значение и заметка, а не вся фраза крупно.
  const бессонница = t.match(/^(?:без сна|не спал\p{L}*|no sleep|didn'?t sleep)(?![\p{L}])/iu);
  if (бессонница) return { мин: null, с: '', до: '', ярлык: 'Без сна', заметка: безСкобок(t.slice(бессонница[0].length).replace(/^[\s,;.—-]+|[\s,;.]+$/g, '')) };
  // «4 часа (на раскладушке)» целиком: иначе «4 ч» откусывалось, а в заметке оставалось «аса».
  const ч = t.match(/(\d+(?:[.,]\d+)?)\s*(?:hours?|hrs?|h|час(?:а|ов)?|ч)(?![\p{L}])/iu), мм = t.match(/(\d+)\s*(?:minutes?|mins?|m|мин\p{L}*|м)(?![\p{L}])/iu);
  const мин = (ч ? parseFloat(ч[1].replace(',', '.')) * 60 : 0) + (мм ? +мм[1] : 0);
  // «4 ч 10 мин, легла в 03:20» (так пишет «Состояние тела») → 03:20–07:30.
  // …и «4 h, 01:00» — так просит промпт: время отбоя сразу после часов, без слова.
  // «лёг в 00:50» — целиком, иначе «лёг» оставался в заметке.
  const легла = t.match(/(?:(?:лёг|лег|легл\p{L}*|уснул\p{L}*)(?:\s+в)?|в|went to bed at|fell asleep at|at)\s*(\d{1,2}[:.]\d{2})/iu)
    || t.match(/(?<=\d\s*(?:ч|час\p{L}*|мин\p{L}*|h|hours?|hrs?|min|mins|minutes?)\s*,\s*)(\d{1,2}[:.]\d{2})(?!\s*[–—-]\s*\d)/iu);
  const с = легла && мин ? легла[1].replace('.', ':') : '';
  const до = с ? ЧЧММ(минутыИз(с) + мин) : '';
  const заметка = безСкобок(t.replace(ч ? ч[0] : '', '').replace(мм ? мм[0] : '', '').replace(легла && с ? легла[0] : '', '').replace(/^[\s,;.—-]+|[\s,;.]+$/g, ''));
  return { мин: мин || null, с, до, заметка };
}
const длительность = (м0) => { const м = Math.round(м0); return Math.floor(м / 60) + ' ч' + (м % 60 ? ' ' + (м % 60) + ' мин' : ''); };

// Цвета разделов, как в «Здоровье» телефона: шаги, сон, сердце — у каждого свой.
// Числа те же, что и раньше; рисунок — кольца и плитки.
function графикПульса(все) {
  // Замеры ближе 40 минут почти с тем же числом — одна точка (последняя): иначе
  // четыре хода подряд с «128» рисовали слипшуюся гусеницу.
  const точки = [];
  for (const т of все) { const п = точки[точки.length - 1]; if (п && т.мин - п.мин < 40 && Math.abs(т.пульс - п.пульс) < 4) { точки[точки.length - 1] = т; continue; } точки.push(т); }
  const W = 300, H = 112, L = 26, R = 8, T = 10, B = 20;
  const знач = точки.map(т => т.пульс);
  const lo = Math.min(50, ...знач.map(v => v - 6)), hi = Math.max(120, ...знач.map(v => v + 6));
  const x = (м) => L + (м / 1440) * (W - L - R);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const сетка = [0, 360, 720, 1080, 1440].map(м => `<line class="g" x1="${x(м).toFixed(1)}" x2="${x(м).toFixed(1)}" y1="${T}" y2="${H - B}"/><text class="tk" x="${x(м).toFixed(1)}" y="${H - 6}">${м === 1440 ? '24' : String(м / 60).padStart(2, '0')}</text>`).join('');
  const ось = [60, 100].filter(v => v > lo && v < hi).map(v => `<text class="tk is-y" x="${L - 4}" y="${(y(v) + 3).toFixed(1)}">${v}</text>`).join('');
  // Полоса покоя 60–100: всё, что выше, — нагрузка, волнение или сцена.
  const покой = `<rect class="rest" x="${L}" y="${y(Math.min(100, hi)).toFixed(1)}" width="${W - L - R}" height="${(y(Math.max(60, lo)) - y(Math.min(100, hi))).toFixed(1)}" rx="3"/>`;
  const путь = точки.length > 1 ? `<path class="ln" d="${точки.map((т, i) => (i ? 'L' : 'M') + x(т.мин).toFixed(1) + ' ' + y(т.пульс).toFixed(1)).join(' ')}"/>` : '';
  const точкиSvg = точки.map((т, i) => `<g class="pt${т.сцена ? ' is-scene' : ''}${i === точки.length - 1 ? ' is-now' : ''}"><circle class="hit" cx="${x(т.мин).toFixed(1)}" cy="${y(т.пульс).toFixed(1)}" r="9"/><circle class="dot" cx="${x(т.мин).toFixed(1)}" cy="${y(т.пульс).toFixed(1)}" r="3.6"/><title>${ЧЧММ(т.мин)} — ${Math.round(т.пульс)} уд/мин${т.сцена ? ' · во время сцены' : ''}</title></g>`).join('');
  return `<svg class="hud-phl-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Пульс за день">${покой}${сетка}${ось}${путь}${точкиSvg}</svg>`;
}

// Кольца «за день»: внешнее — шаги от цели, внутреннее — сон от восьми часов.
// В середине — сердце и пульс сейчас. Каждое кольцо рисуется, только если
// есть число: пустое кольцо выглядело бы как «ноль».
function кольца(шаги, сонМин, пульс) {
  const есть = [шаги !== null && { к: 'steps', доля: шаги / ЦЕЛЬ_ШАГОВ }, сонМин && { к: 'sleep', доля: сонМин / 480 }].filter(Boolean);
  const r0 = 42, шаг = 12;
  const круги = есть.map((о, i) => {
    const r = r0 - i * шаг, длина = 2 * Math.PI * r, доля = Math.max(0, Math.min(1, о.доля));
    return `<circle class="tr is-${о.к}" cx="50" cy="50" r="${r}"/>`
      + (доля > 0 ? `<circle class="rg is-${о.к}" cx="50" cy="50" r="${r}" stroke-dasharray="${Math.max(0.1, длина * доля).toFixed(1)} ${длина.toFixed(1)}" transform="rotate(-90 50 50)"/>` : '');
  }).join('');
  const середина = пульс !== null
    ? `<g class="mid"><path class="hr" d="M50 47.5s-5-3-5-6.6a2.9 2.9 0 0 1 5-1.9 2.9 2.9 0 0 1 5 1.9c0 3.6-5 6.6-5 6.6z"/><text x="50" y="60">${Math.round(пульс)}</text></g>` : '';
  return `<svg class="hud-phl-rings" viewBox="0 0 100 100" aria-hidden="true">${круги}${середина}</svg>`;
}

// Ночь на шкале 20:00 → 12:00: где лёг и где встал.
function шкалаСна(с) {
  if (!с.с || !с.мин) return '';
  const от = (минутыИз(с.с) - 1200 + 1440) % 1440;
  if (от >= 960) return '';
  const до = Math.min(960, от + с.мин);
  const метки = [['20', 0], ['00', 240], ['04', 480], ['08', 720], ['12', 960]];
  return `<div class="hud-phl-night" aria-hidden="true"><span class="hud-phl-night-t"><i style="left:${(от / 9.6).toFixed(1)}%;width:${((до - от) / 9.6).toFixed(1)}%"></i></span>`
    + `<span class="hud-phl-night-x">${метки.map(([м]) => `<small>${м}</small>`).join('')}</span></div>`;
}

export function buildHealthApp(phone, scene, characters, владелец, user = null) {
  const тел = phone && typeof phone === 'object' ? phone : {};
  const о = телоХозяина(characters, владелец, user);
  const сейчас = записьЗдоровья({ phone: { ...тел, owner: владелец }, scene, characters, user });
  // Старые записи журнала могли сохранить «пульс 0» и «Нет данных» — на экран не идут.
  const журнал = склеитьЗдоровье(Array.isArray(тел.healthLog) ? тел.healthLog : [], сейчас)
    .map(з => ({ ...з, пульс: годныйПульс(з.пульс), сон: годныйСон(з.сон) }));

  const в = витал(о);
  let болезни = [], зоны = [];
  try { болезни = о ? сводкаБолезней(о) : []; } catch (_) { болезни = []; }
  try { зоны = о ? зоныКарты(поле(о, 'Карта тела')).зоны.filter(з => з.v !== null && Number.isFinite(з.v)).sort((a, b) => b.v - a.v).slice(0, 5) : []; } catch (_) { зоны = []; }
  if (!журнал.length && !болезни.length && !зоны.length && в.пульс === null) return пустойЭкран(G_ICONS.health, 'Часы пока ничего не записали');

  const день = сейчас ? сейчас.день : (журнал[журнал.length - 1] || {}).день;
  const сегодня = журнал.filter(з => з.день === день);
  const последнее = (ключ) => { for (let i = сегодня.length - 1; i >= 0; i--) if (сегодня[i][ключ] !== null && сегодня[i][ключ] !== '') return сегодня[i][ключ]; return null; };
  // Шаги за день только растут: берём наибольшее, как в столбиках «по дням».
  const шагиДня = сегодня.map(з => з.шаги).filter(v => v !== null && v !== undefined);
  const шаги = шагиДня.length ? Math.max(...шагиДня) : null, сонТекст = последнее('сон');
  const пульсы = сегодня.filter(з => з.пульс !== null && з.мин !== null).sort((a, b) => a.мин - b.мин);
  const пульсСейчас = (сейчас && сейчас.пульс) ?? последнее('пульс');
  const с = сонТекст ? разобратьСон(сонТекст) : null;
  const карточки = [];
  const шапка = (к, ико_, имя, справа = '') => `<div class="hud-phl-h is-${к}">${ико_}<span>${имя}</span>${справа ? `<em>${справа}</em>` : ''}</div>`;

  // Сводка дня: кольца и подписи к ним.
  if (шаги !== null || (с && с.мин)) {
    const строки = [
      шаги !== null ? `<div class="hud-phl-lg is-steps" title="Цель — ${тысячи(ЦЕЛЬ_ШАГОВ)} шагов"><small>Шаги</small><b>${тысячи(шаги)}<i>/${тысячи(ЦЕЛЬ_ШАГОВ)}</i></b></div>` : '',
      с && с.мин ? `<div class="hud-phl-lg is-sleep"><small>Сон</small><b>${escapeHtml(длительность(с.мин))}</b></div>` : '',
      пульсСейчас !== null ? `<div class="hud-phl-lg is-pulse"><small>Пульс</small><b>${Math.round(пульсСейчас)}<i>уд/мин</i></b></div>` : '',
    ].join('');
    карточки.push(`<div class="hud-phl-card hud-phl-sum">${кольца(шаги, с && с.мин, пульсСейчас)}<div class="hud-phl-legend">${строки}</div></div>`);
  }

  // Плитки: сон и пульс, как в «Сводке» — цветная шапка, крупное число.
  const плитки = [];
  if (с) {
    плитки.push(`<div class="hud-phl-card hud-phl-tile is-sleep${с.мин || с.ярлык ? '' : ' is-words'}">${шапка('sleep', И.moon, 'Сон')}
      <div class="hud-phl-big"><b>${с.мин ? escapeHtml(длительность(с.мин)) : escapeHtml(с.ярлык || сонТекст)}</b>${с.с ? `<small>${escapeHtml(с.с)} – ${escapeHtml(с.до)}</small>` : ''}</div>
      ${шкалаСна(с)}
      ${с.заметка ? `<small class="hud-phl-note">${escapeHtml(с.заметка)}</small>` : ''}</div>`);
  }
  if (пульсСейчас !== null) {
    const все = пульсы.map(з => з.пульс);
    const мин = все.length ? Math.min(...все) : пульсСейчас, макс = все.length ? Math.max(...все) : пульсСейчас;
    плитки.push(`<div class="hud-phl-card hud-phl-tile is-pulse${пульсСейчас > 100 ? ' is-high' : ''}">${шапка('pulse', И.heart, 'Пульс', день ? escapeHtml(день) : '')}
      <div class="hud-phl-big"><b>${Math.round(пульсСейчас)}<i>уд/мин</i></b>${все.length > 1 && Math.round(мин) !== Math.round(макс) ? `<small>за день ${Math.round(мин)}–${Math.round(макс)}</small>` : ''}</div>
      ${пульсы.length ? графикПульса(пульсы) : ''}
      ${пульсы.length && пульсы.length < 2 ? '<small class="hud-phl-note">Точки прибавятся с ходами — часы меряют пульс каждый раз, когда о нём пишут.</small>' : ''}
      ${пульсы.some(т => т.сцена) ? '<small class="hud-phl-legend-sc"><i></i>во время сцены — из жизненных показателей</small>' : ''}</div>`);
  }
  карточки.push(...плитки);

  // Неделя: по дню — последние шаги и сон. Больше одного дня — иначе не с чем сравнить.
  const дни = [];
  for (const з of журнал) {
    if (!з.день) continue;
    let д = дни.find(x => x.день === з.день);
    if (!д) дни.push(д = { день: з.день, шаги: null, сон: null });
    if (з.шаги !== null) д.шаги = Math.max(д.шаги || 0, з.шаги);
    if (з.сон) д.сон = разобратьСон(з.сон).мин;
  }
  const неделя = дни.slice(-7);
  const максШаги = Math.max(ЦЕЛЬ_ШАГОВ, ...неделя.map(д => д.шаги || 0));
  const столбики = (неделя, максШаги) => `<div class="hud-phl-week" style="--goal:${(ЦЕЛЬ_ШАГОВ / максШаги).toFixed(3)}">${неделя.map(д => `<span class="hud-phl-day${д.день === день ? ' is-today' : ''}${д.шаги !== null && д.шаги >= ЦЕЛЬ_ШАГОВ ? ' is-goal' : ''}" title="${escapeHtml(д.день)}: ${д.шаги === null ? 'нет данных' : тысячи(д.шаги) + ' шагов'}${д.сон ? ' · сон ' + длительность(д.сон) : ''}"><span class="b"><i style="height:${д.шаги === null ? 0 : Math.max(4, д.шаги / максШаги * 100).toFixed(0)}%"></i></span><small>${escapeHtml(д.день.slice(0, 5))}</small></span>`).join('')}</div>`;
  if (неделя.length > 1 && неделя.some(д => д.шаги !== null)) {
    const среднее = (() => { const ш = неделя.map(д => д.шаги).filter(v => v !== null); return ш.length ? ш.reduce((a, b) => a + b, 0) / ш.length : null; })();
    // Своё число у телефона (phone-depth.js): дни раньше недели — под «Раньше», по семь в ряд.
    const раньше = телефонСвоимЧислом() ? дни.slice(0, -7) : [], ряды = [];
    for (let к = раньше.length; к > 0; к -= 7) ряды.push(раньше.slice(Math.max(0, к - 7), к));
    const максРаньше = Math.max(ЦЕЛЬ_ШАГОВ, ...раньше.map(д => д.шаги || 0));
    карточки.push(`<div class="hud-phl-card is-week">${шапка('steps', И.steps, 'Шаги по дням', среднее !== null ? 'в среднем ' + тысячи(среднее) : '')}
      ${столбики(неделя, максШаги)}${ряды.length ? `<details class="hud-phl-older"><summary><span>Раньше</span> <b>${раньше.length}</b></summary>${ряды.map(р => столбики(р, максРаньше)).join('')}</details>` : ''}</div>`);
  }

  // «Тело сейчас»: жизненные показатели, карта тела и болезни — без описаний,
  // только имена и числа: телефон не пересказывает сцену.
  const тело = [];
  if (в.пульс !== null || в.дыхание || в.t !== null) {
    тело.push(`<div class="hud-phl-vitals">${[в.пульс !== null ? `<span class="is-pulse"><small>пульс</small><b>${Math.round(в.пульс)}</b></span>` : '',
      в.дыхание ? `<span class="is-breath"><small>дыхание</small><b>${escapeHtml((в.дыхание.match(/\d+/) || [в.дыхание])[0])}</b></span>` : '',
      в.t !== null ? `<span class="is-temp"><small>t°</small><b>${градусы(в.t, { дробь: true }).replace('°', '')}</b></span>` : ''].join('')}</div>`);
  }
  if (зоны.length) {
    тело.push(`<div class="hud-phl-zones">${зоны.map(з => `<span class="hud-phl-zone" title="${escapeHtml(з.имя)}: ${з.v} из 10"><em>${escapeHtml(з.имя)}</em><i><b style="width:${Math.max(0, Math.min(10, з.v)) * 10}%"></b></i><small>${з.v}</small></span>`).join('')}</div>`);
  }
  if (болезни.length) {
    тело.push(`<div class="hud-phl-ills">${болезни.map(б => `<span class="hud-phl-ill"><i aria-hidden="true">${б.значок}</i><span><em>${escapeHtml(б.что)}</em>${б.стадия ? `<small>${escapeHtml(б.стадия)}</small>` : ''}</span>${б.выздоровление !== null ? `<b>${Math.round(б.выздоровление)}%</b>` : ''}</span>`).join('')}</div>`);
  }
  // Нет карточки хозяина — про его тело ничего не известно, а «Жалоб нет» было бы выдумкой.
  if (о) карточки.push(`<div class="hud-phl-card is-body">${шапка('body', И.body, 'Тело сейчас')}${тело.length ? тело.join('') : '<small class="hud-phl-note is-ok">Жалоб нет</small>'}</div>`);

  return `<div class="hud-phl">${карточки.join('')}</div>`;
}

// --- Галерея -----------------------------------------------------------------
// Настоящих снимков у модели нет — есть название, время и описание, и угадывать
// сюжет по словам HUD не берётся: бокалы на чужом фото врали. Миниатюра у всех
// одна — абстракция, которая подходит к любому снимку (css/phone-apps.css,
// .hud-pgl-art): размытые цветные пятна плывут, поверх боке и стеклянный блик.
// Сетка — как в галерее телефона: квадраты по три в ряд; касание раскрывает
// снимок во всю ширину с подписью (details, без скриптов).
// Раскрытую плитку с картинкой нажатие открывает во весь экран, а сворачивает стрелка в углу.
const СВЕРНУТЬ = '<span class="hud-pgl-fold" title="Свернуть"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 14.5 12 9l5.5 5.5"/></svg></span>';
export const КАРТИНКА_СНИМКА = '<span class="a-o a-o1"></span><span class="a-o a-o2"></span><span class="a-o a-o3"></span><span class="a-bokeh"></span><span class="a-glass"></span>';
function снимок(p, класс) {
  return `<span class="${класс} hud-pgl-art" aria-hidden="true">${КАРТИНКА_СНИМКА}</span>`;
}
// Своё фото на место абстракции: кнопка в раскрытом снимке, сам снимок лежит
// у владельца телефона в метаданных чата (render/phone-settings.js, фотоГалереи)
// и рисуется стилем по ключу — по названию, оно у снимка постоянное.
// Снимок без названия и подписи держится за время.
export const ключСнимка = (p) => hudHashSeed(String(текст(p && p.title) || текст(p && p.desc) || ('t:' + текст(p && p.time))).trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 120)).toString(36);

const сколькоФото = (n) => (английский() ? `${n} ${n === 1 ? 'photo' : 'photos'}` : `${n} фото`);
const ПУСТАЯ_ГАЛЕРЕЯ = () => пустойЭкран(G_ICONS.image, 'В галерее пока пусто');
const оболочкаГалереи = (плитки, n, сцена) => `<div class="hud-pgl" data-pgl-scene="${escapeHtml(текст(сцена))}">
    <div class="hud-pgl-top"><b>Недавние</b><span data-i18n-skip>${сколькоФото(n)}</span></div>
    <div class="hud-pgl-grid">${плитки}</div>
  </div>`;

// Снимок из альбома (photo-album.js) — сгенерированная картинка, которую HUD
// сохранил в этом телефоне: что на снимке и внизу — от кого. Подпись сообщения
// не пишем (решение Саши): она видна в переписке и здесь нужна, только если описания нет.
function плиткаАльбома(с) {
  const путь = escapeHtml(путьСнимка(с.файл));
  const текст = с.описание || с.подпись, имя = текст || т('Фото');
  const есть = (v) => defeatWI(escapeHtml(v));
  return `<details class="hud-pgl-item is-saved" data-edit-no="album" data-pgl-id="${escapeHtml(с.id)}" data-pgl-file="${escapeHtml(с.файл)}" data-pgl-time="${escapeHtml(с.время)}">
      <summary title="${escapeHtml(имя)}" aria-label="${escapeHtml(имя)}" data-i18n-skip><span class="hud-pgl-ph hud-pgl-art has-img">${КАРТИНКА_СНИМКА}<img class="hud-pgl-img" src="${путь}" alt="" loading="lazy" decoding="async"></span>${СВЕРНУТЬ}</summary>
      <div class="hud-pgl-info">
        ${с.время ? `<time>${escapeHtml(с.время)}</time>` : ''}
        ${текст ? `<p data-i18n-skip>${есть(текст)}</p>` : ''}
        ${с.от ? `<div class="hud-pgl-from">${G_ICONS.person}<span>От</span><b data-i18n-skip>${есть(с.от)}</b></div>` : ''}
        <div class="hud-pgl-own"><button type="button" class="hud-pgl-btn hud-msg-media" data-media="photo" data-media-src="${путь}" data-media-desc="${escapeHtml(текст)}" data-media-from="${escapeHtml(с.от)}" data-media-time="${escapeHtml(с.время)}">Открыть целиком</button><button type="button" class="hud-pgl-btn" data-pgl-save>Скачать</button><button type="button" class="hud-pgl-btn is-del" data-pgl-del>Убрать из галереи</button></div>
      </div>
    </details>`;
}

/** Альбом изменился: показать его в уже нарисованных телефонах, не перерисовывая карточку. */
export function обновитьГалереи(корень = document) {
  const телефоны = корень.matches?.('.hud-phone-emulator') ? [корень] : корень.querySelectorAll('.hud-phone-emulator[data-phone-owner]');
  for (const телефон of телефоны) {
    const экран = телефон.querySelector('[data-phone-view="gallery"]');
    if (!экран) continue;
    const модели = [...экран.querySelectorAll('.hud-pgl-item:not(.is-saved)')], прежние = [...экран.querySelectorAll('.hud-pgl-item.is-saved')];
    const занятые = new Set(модели.map(п => 'g-' + п.dataset.pglK));
    const снимки = снимкиАльбома(телефон.dataset.phoneOwner).filter(с => !занятые.has(с.id));
    const след = (список) => список.map(x => JSON.stringify(x)).sort().join();
    if (след(снимки.map(с => [с.id, с.файл])) === след(прежние.map(п => [п.dataset.pglId, п.dataset.pglFile]))) continue;
    const открыты = new Set(прежние.filter(п => п.open).map(п => п.dataset.pglId));
    const короб = document.createElement('template');
    короб.innerHTML = снимки.map(плиткаАльбома).join('');
    const плитки = [...короб.content.children, ...модели];
    for (const п of плитки) if (открыты.has(п.dataset.pglId)) п.open = true;
    const была = экран.querySelector('.hud-pgl, .hud-phone-empty-app');
    const сцена = экран.querySelector('.hud-pgl')?.dataset.pglScene || '';
    const новая = document.createElement('template');
    новая.innerHTML = плитки.length ? оболочкаГалереи('', плитки.length, сцена) : ПУСТАЯ_ГАЛЕРЕЯ();
    новая.content.querySelector('.hud-pgl-grid')?.append(...поВремениСверху(плитки, п => п.dataset.pglTime || '', сцена));
    if (была) была.replaceWith(новая.content); else экран.append(новая.content);
  }
}

// Раскрытый снимок встаёт под заголовок приложения: в своих пропорциях он высокий,
// и без этого подпись и «От» остались бы за нижним краем экрана.
// Только после нажатия: снимок, который снова открыла сама перерисовка, экран не двигает.
let нажатыйСнимок = null;
globalThis.document?.addEventListener?.('click', (e) => { нажатыйСнимок = e.target?.closest?.('.hud-pgl-item.is-saved > summary')?.parentElement || null; }, true);
globalThis.document?.addEventListener?.('toggle', (e) => {
  const пункт = e.target;
  if (!пункт || пункт !== нажатыйСнимок || !пункт.matches('.hud-pgl-item.is-saved[open]')) return;
  нажатыйСнимок = null;
  const экран = пункт.closest('.hud-phone-app-view');
  const верх = экран?.querySelector('.hud-phone-app-title')?.getBoundingClientRect().bottom;
  if (верх === undefined) return;
  const плавно = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  экран.scrollBy({ top: пункт.getBoundingClientRect().top - верх - 4, behavior: плавно ? 'smooth' : 'auto' });
}, true);

export function buildGalleryApp(gallery, сцена = '', владелец = null) {
  // Сначала свежие снимки, ниже — старые.
  const все = (Array.isArray(gallery) ? gallery : []).filter(p => p && typeof p === 'object');
  // Название поправили (photo-edits.js), а прошлый ход ещё приносит снимок под старым:
  // это он же, вторая плитка не нужна. Другой снимок с таким названием узнаём по времени и описанию.
  const первый = new Map(все.map(p => [p, перваяПлитка(ключСнимка(p))]));
  const правлен = (p) => первый.get(p) !== ключСнимка(p);
  const прежний = (p) => !правлен(p) && все.some(н => правлен(н) && первый.get(н) === первый.get(p)
    && ((!!текст(н.time) && текст(н.time) === текст(p.time)) || (!!текст(н.desc) && текст(н.desc) === текст(p.desc))));
  const снимки = поВремениСверху(все.filter(p => !прежний(p)), p => текст(p.time), сцена);
  // Два снимка с одним названием — разные ключи. Номер повтора считаем от
  // старых: новый снимок встаёт сверху, и своё фото не перепрыгивает на него.
  const занятые = new Map();
  const ключи = new Map();
  // Поправленный снимок держит свой прежний ключ — раньше тёзки.
  const отСтарых = снимки.slice().reverse();
  for (const p of [...отСтарых.filter(правлен), ...отСтарых.filter(p => !правлен(p))]) {
    const первая = первый.get(p), повтор = занятые.get(первая) || 0;
    занятые.set(первая, повтор + 1);
    ключи.set(p, повтор ? (первая + повтор).slice(0, 16) : первая);
  }
  // Снимок самой галереи, который модель ещё помнит, показывает её же плитка.
  const свои = new Set([...ключи.values()].map(к => 'g-' + к));
  const альбом = (владелец === null ? [] : снимкиАльбома(владелец)).filter(с => !свои.has(с.id));
  const n = снимки.length + альбом.length;
  if (!n) return ПУСТАЯ_ГАЛЕРЕЯ();
  const плитки = поВремениСверху([...альбом.map(с => ({ с, time: с.время })), ...снимки], p => текст(p.time), сцена).map(p => {
    if (p.с) return плиткаАльбома(p.с);
    const название = текст(p.title) || 'Без названия';
    const к = ключи.get(p);
    return `<details class="hud-pgl-item" data-pgl-k="${к}" data-pgl-time="${escapeHtml(проставитьДень('|' + текст(p.time), сцена).slice(1))}">
      <summary title="${escapeHtml(название)}">${снимок(p, 'hud-pgl-ph')}${СВЕРНУТЬ}</summary>
      <div class="hud-pgl-info">
        ${текст(p.time) ? `<time>${escapeHtml(текст(p.time))}</time>` : ''}
        <b>${defeatWI(escapeHtml(название))}</b>
        ${текст(p.desc) ? `<p>${defeatWI(escapeHtml(текст(p.desc)))}</p>` : ''}
        ${текст(p.meta) ? `<em>${И.info}<span>${defeatWI(escapeHtml(текст(p.meta)))}</span></em>` : ''}
        <div class="hud-pgl-own"><button type="button" class="hud-pgl-btn" data-pgl-photo>${G_ICONS.image}<span>Своё фото</span></button><button type="button" class="hud-pgl-btn" data-phone-generate="${escapeHtml([текст(p.title), текст(p.desc)].filter(Boolean).join('. '))}">Сгенерировать</button><button type="button" class="hud-pgl-btn is-clear" data-pgl-again title="Перерисовать только картинку: промпт останется прежним">Только картинка</button><button type="button" class="hud-pgl-btn is-clear" data-pgl-prev title="Поставить прежнюю картинку. Нынешняя не пропадёт: нажмите ещё раз — и она вернётся">Вернуть прежнюю</button><button type="button" class="hud-pgl-btn is-clear" data-pgl-save>Скачать</button><button type="button" class="hud-pgl-btn is-clear" data-pgl-clear>Убрать фото</button></div>
        <button type="button" data-uc="shot-options" aria-haspopup="dialog">Детали кадра</button><small role="status" data-phone-gen-status></small>
      </div>
    </details>`;
  }).join('');
  return оболочкаГалереи(плитки, n, сцена);
}

// --- Заметки -----------------------------------------------------------------
// Как приложение заметок: строка поиска, список в скруглённой группе —
// заголовок, под ним время и начало текста. Касание открывает лист заметки
// (details): время, текст, подпись внизу. Текст из коротких пунктов через «;»
// — список с кружками, как чек-лист.

// Список — короткие пункты через «;» без предложений внутри или строки с
// маркерами («- », «• », «✓ »). Обычный текст в несколько строк — текстом.
const МАРКЕР = /^(?:[-–•*]|\[[ xх✓]?\]|[✓✔☑])\s*/iu;
function пункты(t) {
  const строки = текст(t).split(/\n+/).map(x => x.trim()).filter(Boolean);
  let части;
  if (строки.length > 1 && строки.every(x => МАРКЕР.test(x))) части = строки.map(x => x.replace(/^[-–•*]\s*/u, ''));
  else {
    части = текст(t).split(/\s*;\s*/).map(x => x.trim()).filter(Boolean);
    if (части.length < 2 || части.some(x => x.length > 60 || /[.!?]\s+\S/u.test(x))) return null;
  }
  return части.map(x => {
    const м = x.match(/^(?:\[([xх✓ ]?)\]|[✓✔☑]|\+)\s*/iu);
    return { готово: !!м && м[1] !== ' ' && м[1] !== '', что: м ? x.slice(м[0].length) : x };
  });
}

export function buildNotesApp(notes, сцена = '') {
  // Сначала свежие заметки, ниже — старые.
  const список = поВремениСверху((Array.isArray(notes) ? notes : []).filter(n => n && typeof n === 'object'), z => текст(z.time), сцена);
  if (!список.length) return пустойЭкран(G_ICONS.note, 'Заметок нет');
  const n = список.length;
  const склон = (k) => { const к = k % 100, е = к % 10; return к > 10 && к < 20 ? 'заметок' : е === 1 ? 'заметка' : е >= 2 && е <= 4 ? 'заметки' : 'заметок'; };
  const итог = английский() ? `${n} ${n === 1 ? 'note' : 'notes'}` : `${n} ${склон(n)}`;
  const строки = порциями(список.map(z => {
    const заголовок = текст(z.title) || 'Без названия';
    const тело = текст(z.text), время = текст(z.time), подпись = текст(z.footer);
    const чек = пункты(тело);
    const лист = чек
      ? `<ul class="hud-pnt-check">${чек.map(п => `<li${п.готово ? ' class="is-done"' : ''}><i>${п.готово ? И.check : ''}</i><span>${defeatWI(escapeHtml(п.что))}</span></li>`).join('')}</ul>`
      : (тело ? `<p class="hud-pnt-text">${defeatWI(escapeHtml(тело))}</p>` : '');
    return `<details class="hud-pnt-item">
      <summary class="hud-pnt-row"><span class="hud-pnt-txt"><b>${defeatWI(escapeHtml(заголовок))}</b><small>${время ? `<time>${escapeHtml(время)}</time>` : ''}<span>${defeatWI(escapeHtml(тело || подпись || 'Нет текста'))}</span></small></span>${И.chev}</summary>
      <div class="hud-pnt-sheet">
        ${время ? `<div class="hud-pnt-date">${escapeHtml(время)}</div>` : ''}
        ${лист || '<p class="hud-pnt-text is-empty">Нет текста</p>'}
        ${подпись ? `<footer>${defeatWI(escapeHtml(подпись))}</footer>` : ''}
        <div class="hud-pnt-tools" aria-hidden="true">${И.list}${И.camera}${И.pen}${И.compose}</div>
      </div>
    </details>`;
  }));
  return `<div class="hud-pnt">
    <div class="hud-pa-find" aria-hidden="true">${И.glass}<span>Поиск</span>${И.mic}</div>
    <div class="hud-pnt-list${строки.класс}">${строки.тело}</div>
    <div class="hud-pnt-total" data-i18n-skip>${итог}</div>
  </div>`;
}

// --- Движение по требованию (css/phone-apps.css, «Движение по требованию») ----
// Как во всём HUD (правило Саши): на компьютере движется только под курсором —
// щелчок мышью ничего не включает и не выключает; на телефоне касание оживляет
// небо, карточку или снимок, следующее касание замораживает на том же кадре,
// следующее — продолжает с него (fx-run).
const ЖИВЫЕ = '.hud-mphone, .hud-wallet-balance, .hud-pw, .hud-pwx-hero, .hud-pwx-card, .hud-pwx-tile, .hud-phl-card, .hud-pcl-group, .hud-pcl-seg, .hud-pgl-item, .hud-pnt-list, .hud-pm-canvas, .hud-rf-top, .hud-cal-month';
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudPaLive) {
  globalThis.__hudPaLive = true;
  document.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse') return;
    const эл = e.target && e.target.closest && e.target.closest(ЖИВЫЕ);
    if (!эл) return;
    эл.classList.remove('fx-stop');
    эл.classList.toggle('fx-run');
  }, { passive: true });
}
