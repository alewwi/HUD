// hud-manager/render/phone-widgets.js
//
// Виджеты главного экрана телефона: дела, погода, здоровье, музыка,
// последнее сообщение, заметка, своё фото.
//
// Всё, что они показывают, в HUD уже есть: плашка сцены, «Мир», журнал часов,
// музыка телефона, переписки и заметки. Модель для них ничего не пишет.
//
// Раскладка живёт в настройках, а не в телефоне: телефон собирается заново
// каждый ход и есть в каждой карточке.
//   phoneWidgets   — [{ k: вид, s: 's' | 'w' }]: какие виджеты стоят и какого
//                    размера (малый — 2×2 клетки, широкий — на всю строку);
//   phoneHomeOrder — общий порядок плиток и виджетов (виджет — 'w:вид').
// Виджеты, которых нет на экране, всё равно собираются и лежат в скрытом
// «запасе» (.hud-pw-pool): режим правки (phone-home-edit.js) достаёт их оттуда
// без перерисовки карточки.
//
// Картинка у «Фото» — только наш сжатый снимок в метаданных чата, рядом с
// обоями этого владельца (render/phone-settings.js). Ссылок на чужие сайты нет.

import { escapeHtml, defeatWI, hudHashSeed, sanitizeText } from '../utils.js?v=23.91.30-omega.1';
import { settings } from '../settings.js?v=23.91.30-omega.1';
import { градусы } from '../units.js?v=23.91.30-omega.1';
import { английский } from '../i18n.js?v=23.91.30-omega.1';
import { HUD_AVATAR_COLORS } from '../avatars.js?v=23.91.30-omega.1';
import { G_ICONS } from './icons.js?v=23.91.30-omega.1';
import { W_ICONS, forecastLook, parseForecastRow, parseTempC } from './world.js?v=23.91.30-omega.1';
import { разобратьПогоду, записьЗдоровья, склеитьЗдоровье, небо, КАРТИНКА_СНИМКА } from './phone-extra.js?v=23.91.30-omega.1';
import { музыкаТелефона } from './music.js?v=23.91.30-omega.1';
import { avaFace, чатОбщий, collectCounterparts, parseMsgParties, контактСНастоящимИменем, имяДляФото } from './phone-common.js?v=23.91.30-omega.1';
import { безШапокСообщения } from './msg-parts.js?v=23.91.30-omega.1';
import { разобратьСообщение, непрочитанные, времяВСписке, поВремениСверху } from './msg-feed.js?v=23.91.30-omega.1';
import { операцииСначалаНовые } from './wallet-transfers.js?v=23.91.30-omega.1';
import { namesLikelySame } from '../names.js?v=23.91.30-omega.1';
import { ВИДЖЕТЫ, виджетыНастроек, виджетДоступен, idВиджета, названиеВиджета } from './phone-widget-list.js?v=23.91.30-omega.1';
import { жарЧеловекаПоДанным, предвестиеЖара, срокСловами } from './omega-heat.js?v=23.91.30-omega.1';
import { владелецИгрок } from '../phone-owner.js?v=23.91.30-omega.1';
export * from './phone-widget-list.js?v=23.91.30-omega.1';


// --- Мелочь ------------------------------------------------------------------
const текст = (v) => (v === null || v === undefined ? '' : String(v)).trim();
const пусто = (v) => !текст(v) || /^(empty|none|null|нет|пусто)$/i.test(текст(v));
const цветПо = (s) => HUD_AVATAR_COLORS[hudHashSeed(String(s || '')) % HUD_AVATAR_COLORS.length];
const тысячи = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, английский() ? ',' : ' ');
const ЦЕЛЬ_ШАГОВ = 8000;
const минутыИз = (v) => { const m = текст(v).match(/\b(\d{1,2}):(\d{2})\b/); return m && +m[1] < 24 ? +m[1] * 60 + +m[2] : null; };
// Коротко, как на циферблате часов: «6 ч 40 м» помещается и в малый виджет.
const длительность = (мин) => { const ч = Math.floor(мин / 60), м = Math.round(мин % 60); return ч ? `${ч} ч${м ? ` ${м} м` : ''}` : `${м} мин`; };
const ЛУНА = '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-moon" d="M19.4 14.6A7.6 7.6 0 0 1 9.4 4.6a7.6 7.6 0 1 0 10 10Z"/></svg>';
const ночь = (час) => час !== null && (час >= 21 || час < 6);

// Кнопки режима правки: в разметке всегда, видны только в .is-editing.
const правка = (k, s) => `<button type="button" class="hud-pw-x" data-pw-remove="${k}" aria-label="Убрать виджет" title="Убрать виджет"><i aria-hidden="true"></i></button>`
  + `<button type="button" class="hud-pw-size" data-pw-size="${k}" aria-label="Размер: нажать — сменить, тянуть — растянуть или уменьшить" title="Размер: нажать — сменить, тянуть — растянуть или уменьшить"><i aria-hidden="true"></i></button>`;

// Оболочка виджета. data-phone-app — тот же обработчик, что у плиток
// (events.js): нажатие открывает приложение.
function оболочка(k, s, тело, { пустой = false, приложение = '', класс = '', стиль = '' } = {}) {
  const app = приложение && виджетДоступен(k) && (k !== 'photo' || settings.phoneAppGallery !== false) ? ` data-phone-app="${приложение}"` : '';
  return `<div class="hud-phone-widget hud-pw hud-pw-${k}${пустой ? ' is-empty' : ''}${класс ? ' ' + класс : ''}" data-home-id="${idВиджета(k)}" data-w="${k}" data-s="${s}"${app} role="button" tabindex="0" aria-label="${escapeHtml(названиеВиджета(k))}"${стиль ? ` style="${стиль}"` : ''}>`
    + `<div class="hud-pw-in">${тело}</div>${правка(k, s)}</div>`;
}
const заглушка = (значок, подпись, строка) => `<div class="hud-pw-head">${значок}<span>${escapeHtml(подпись)}</span></div><div class="hud-pw-none">${escapeHtml(строка)}</div>`;

// --- Дела ----------------------------------------------------------------------
// День недели и число сцены — как у виджета календаря: «ЧЕТВЕРГ / 17».
function деньСцены(дата) {
  const s = текст(дата);
  const день = (s.match(/\b(\d{1,2})[./]\d{1,2}(?:[./]\d{2,4})?\b/) || [])[1] || (s.match(/^\D*?(\d{1,2})\s+\p{L}/u) || [])[1] || '';
  const неделя = (s.match(/^\s*(\p{L}{3,})(?=[\s,])/u) || [])[1] || '';
  return { день: день ? String(+день) : '', неделя };
}
function виджетДел(s, о) {
  const дела = Array.isArray(о.дела) ? о.дела : [];
  const { день, неделя } = деньСцены(о.sceneDate);
  const шапка = `<div class="hud-pw-cal"><small>${escapeHtml(неделя || 'Сегодня')}</small><b>${escapeHtml(день || '·')}</b></div>`;
  const строки = дела.slice(0, 3).map((д, i) => `<li class="${д.тип === 'birthday' ? 'is-bday' : ''}${i > 1 ? ' pw-wo' : ''}"><i aria-hidden="true"></i><span><b>${defeatWI(escapeHtml(текст(д.название)))}</b><small>${escapeHtml(текст(д.когда))}</small></span></li>`).join('');
  const тело = шапка + (строки ? `<ul class="hud-pw-evs">${строки}</ul>` : '<div class="hud-pw-none">Дел нет</div>');
  return оболочка('next', s, тело, { пустой: !дела.length, приложение: 'calendar' });
}

// --- Погода ----------------------------------------------------------------------
// Небо карточки — по погоде и времени суток, как у настоящего виджета.
const НЕБО = { clear: 'clear', partly: 'clear', cloudy: 'cloud', overcast: 'cloud', fog: 'cloud', wind: 'cloud', rain: 'rain', drizzle: 'rain', shower: 'rain', storm: 'storm', snow: 'snow' };
function виджетПогоды(s, о) {
  const sc = о.scene && typeof о.scene === 'object' ? о.scene : {};
  const строка = пусто(sc['Погода']) ? '' : текст(sc['Погода']);
  const прогноз = (о.world && Array.isArray(о.world.forecast) ? о.world.forecast : []).filter(r => !пусто(r));
  if (!строка && !прогноз.length) return оболочка('weather', s, заглушка(G_ICONS.weather, 'Погода', 'Появится с плашкой сцены'), { пустой: true, приложение: 'weather', класс: 'sky-cloud' });
  const п = разобратьПогоду(строка);
  const первый = прогноз.length ? parseForecastRow(прогноз[0]) : null;
  const вид = forecastLook(строка || (первый ? первый.weather + ' ' + первый.note : ''));
  const час = (() => { const m = текст(sc['Время']).match(/\b(\d{1,2}):\d{2}\b/); return m ? +m[1] : null; })();
  const темно = ночь(час);
  const значок = вид.icon === 'clear' && темно && !вид.явление ? ЛУНА : W_ICONS[вид.явление] || W_ICONS[вид.icon] || W_ICONS.cloudy;
  const t = п.градусы !== null ? п.градусы : первый ? parseTempC(первый.temp) : null;
  const где = пусто(о.место) ? '' : текст(о.место).split(',')[0];
  const состояние = п.главное || вид.label || (первый && первый.weather) || '';
  const ряд = прогноз.slice(0, 4).map(r => {
    const f = parseForecastRow(r);
    const look = forecastLook(f.weather + ' ' + f.note);
    const tt = parseTempC(f.temp);
    return `<span class="hud-pw-fc"><small>${escapeHtml(текст(f.period).split(/[\s,(]/)[0] || '—')}</small><i class="w-${look.icon}">${/ночь|night/i.test(f.period) && look.icon === 'clear' && !look.явление ? ЛУНА : W_ICONS[look.явление] || W_ICONS[look.icon] || W_ICONS.cloudy}</i><b>${tt === null ? escapeHtml(текст(f.temp)) : escapeHtml(градусы(tt))}</b></span>`;
  }).join('');
  // Живое небо — то же, что у приложения «Погода» (render/phone-extra.js).
  const тело = небо(вид.icon, темно, hudHashSeed(где + строка)) + `<div class="hud-pw-wx-top"><span class="hud-pw-place">${где ? defeatWI(escapeHtml(где)) : 'Сейчас'}${где ? G_ICONS.pin : ''}</span>`
    + `<b class="hud-pw-temp">${t === null ? '—' : escapeHtml(градусы(t))}</b></div>`
    + `<div class="hud-pw-wx-low"><i class="hud-pw-wx-ico w-${вид.icon}">${значок}</i><span>${escapeHtml(состояние)}</span></div>`
    + (ряд ? `<div class="hud-pw-fcs pw-wo">${ряд}</div>` : '');
  return оболочка('weather', s, тело, { приложение: 'weather', класс: `sky-${НЕБО[вид.icon] || 'cloud'}${темно ? ' is-night' : ''}` });
}

// --- Здоровье ------------------------------------------------------------------
function разобратьСон(s) {
  const t = текст(s);
  const m = t.match(/(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/);
  if (m) { const a = минутыИз(m[1]), b = минутыИз(m[2]); return { мин: a !== null && b !== null ? (b - a + 1440) % 1440 || null : null, ярлык: '' }; }
  const ч = t.match(/(\d+(?:[.,]\d+)?)\s*(?:ч|h)/i);
  if (ч) return { мин: Math.round(parseFloat(ч[1].replace(',', '.')) * 60), ярлык: '' };
  return { мин: null, ярлык: t.split(/[,;(]/)[0].trim().slice(0, 18) };
}
function кольцо(доля, класс) {
  const r = 15, длина = 2 * Math.PI * r;
  return `<svg class="hud-pw-ring ${класс}" viewBox="0 0 38 38" aria-hidden="true"><circle class="r-bg" cx="19" cy="19" r="${r}"/><circle class="r-fg" cx="19" cy="19" r="${r}" stroke-dasharray="${(длина * Math.max(0, Math.min(1, доля))).toFixed(1)} ${длина.toFixed(1)}" transform="rotate(-90 19 19)"/></svg>`;
}
function виджетЗдоровья(s, о) {
  const тел = о.phone && typeof о.phone === 'object' ? о.phone : {};
  let сейчас = null, журнал = [];
  try {
    сейчас = записьЗдоровья({ phone: { ...тел, owner: о.владелец }, scene: о.scene, characters: о.characters, user: о.user });
    журнал = склеитьЗдоровье(Array.isArray(тел.healthLog) ? тел.healthLog : [], сейчас);
  } catch (_) { журнал = []; }
  const день = сейчас ? сейчас.день : (журнал[журнал.length - 1] || {}).день;
  const сегодня = журнал.filter(з => з && з.день === день);
  const шагиДня = сегодня.map(з => з.шаги).filter(v => Number.isFinite(v));
  const шаги = шагиДня.length ? Math.max(...шагиДня) : null;
  const последнее = (к) => { for (let i = сегодня.length - 1; i >= 0; i--) { const v = сегодня[i][к]; if (v !== null && v !== undefined && v !== '') return v; } return null; };
  const пульсСырой = сейчас && сейчас.пульс !== null ? сейчас.пульс : последнее('пульс');
  const пульс = Number.isFinite(пульсСырой) && пульсСырой >= 25 && пульсСырой <= 260 ? Math.round(пульсСырой) : null;
  const сонТекст = последнее('сон');
  const сон = сонТекст ? разобратьСон(сонТекст) : null;
  if (шаги === null && пульс === null && !сон) return оболочка('health', s, заглушка(G_ICONS.health, 'Здоровье', 'Часы пока ничего не записали'), { пустой: true, приложение: 'health' });
  const доля = шаги === null ? 0 : шаги / ЦЕЛЬ_ШАГОВ;
  const колонки = [
    шаги !== null && `<span class="hud-pw-hl is-steps"><small>Шаги</small><b>${тысячи(шаги)}</b></span>`,
    сон && `<span class="hud-pw-hl is-sleep"><small>Сон</small><b>${escapeHtml(сон.мин ? длительность(сон.мин) : сон.ярлык)}</b></span>`,
    пульс !== null && `<span class="hud-pw-hl is-pulse"><small><svg class="hud-pw-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.9c0 5.6-7.5 10.2-7.5 10.2z"/></svg>Пульс</small><b>${пульс}<em> уд/мин</em></b></span>`,
  ].filter(Boolean);
  const тело = `<div class="hud-pw-head">${G_ICONS.health}<span>Здоровье</span></div>`
    + `<div class="hud-pw-hl-row">${шаги !== null ? `<span class="hud-pw-hl-ring">${кольцо(доля, 'is-steps')}<small>${Math.round(Math.min(1, доля) * 100)}%</small></span>` : ''}`
    + `<span class="hud-pw-hl-cols">${колонки.join('')}</span></div>`;
  return оболочка('health', s, тело, { приложение: 'health', класс: шаги === null ? 'no-ring' : '' });
}

// --- Музыка ----------------------------------------------------------------------
// Обложка — своя, из названия трека: картинки треков приходят с чужих сайтов.
function обложка(тр, класс) {
  const a = цветПо(текст(тр && тр.a) + текст(тр && тр.t)), b = цветПо(текст(тр && тр.t));
  return `<span class="${класс}" style="--c1:${a};--c2:${b}" aria-hidden="true">${G_ICONS.music}</span>`;
}
function виджетМузыки(s, о) {
  let т = null;
  try { т = Number.isInteger(о.mesId) ? музыкаТелефона(о.mesId) : null; } catch (_) { т = null; }
  const треки = т && Array.isArray(т.tracks) ? т.tracks.filter(x => x && текст(x.t)) : [];
  if (!треки.length) return оболочка('music', s, заглушка(G_ICONS.music, 'Музыка', 'Здесь будет то, что слушает владелец'), { пустой: true, приложение: 'music' });
  const [первый, ...ещё] = треки;
  const список = ещё.length ? `<ol class="hud-pw-mu-list pw-wo">${ещё.slice(0, 3).map(тр => `<li><b>${escapeHtml(текст(тр.t))}</b><small>${escapeHtml(текст(тр.a))}</small></li>`).join('')}</ol>` : '';
  const тело = `<div class="hud-pw-mu-now">${обложка(первый, 'hud-pw-cover')}<span class="hud-pw-mu-tt"><small>Недавно</small><b>${escapeHtml(текст(первый.t))}</b><em>${escapeHtml(текст(первый.a))}</em></span></div>`
    + `<div class="hud-pw-mu-bar" aria-hidden="true"><i></i></div>` + список;
  return оболочка('music', s, тело, { приложение: 'music', стиль: `--mu:${цветПо(текст(первый.a) + текст(первый.t))}` });
}

// --- Последнее сообщение -----------------------------------------------------------
// Переписки уже идут от свежих к старым (сортироватьЧаты в render/phone.js),
// номер чата — тот же, что у строки в «Сообщениях» (subchat-uid-номер).
// Текст есть — показываем его; одно вложение — его словом, как в уведомлении.
const ВЛОЖЕНИЯ = [
  [/\[(?:VIDEO|ВИДЕО|VID|РОЛИК)[ _]?\d{0,2}:?\d{0,2}\s*:?\s*[^\]]*\]/gi, 'Видео'],
  [/\[(?:VOICE|ГОЛОС)_?\d{0,2}:?\d{0,2}\]/gi, 'Голосовое сообщение'],
  [/\[(?:PHOTO|ФОТО|IMG|СНИМОК)\s*:?\s*[^\]]*\]/gi, 'Фото'],
  [/\[(?:CALL|ЗВОНОК)\s*:?\s*([^\]]*)\]/gi, 'Звонок'],
];
const БЕЗ_ВЛОЖЕНИЙ = (s) => {
  let т = безШапокСообщения(s).replace(/\[\s*(?:удалено|deleted?|черновик|draft)\s*\]|✓+/gi, '');
  let слово = '';
  for (const [rx, имя] of ВЛОЖЕНИЯ) т = т.replace(rx, () => { слово = слово || имя; return ' '; });
  т = т.replace(/\s+/g, ' ').trim();
  return т || слово;
};
export function последниеПереписки(chatsMap, владелецТелефона, sceneDate, uid, контакты, сколько = 3) {
  const out = [];
  Object.keys(chatsMap || {}).forEach((rawName, idx) => {
    if (out.length >= сколько) return;
    const c = chatsMap[rawName] || {};
    const msgs = Array.isArray(c.messages) ? c.messages : [];
    let i = msgs.length - 1;
    while (i >= 0 && !текст(msgs[i])) i--;
    if (i < 0) return;
    const o = текст(c.owner);
    const владелец = o && !/^(empty|none)$/i.test(o) ? o : владелецТелефона;
    const s = String(msgs[i]);
    const parties = parseMsgParties(s);
    let имя = sanitizeText(rawName).trim();
    if (!имя || namesLikelySame(имя, владелец)) {
      const те = collectCounterparts(msgs, владелец);
      имя = !c.participants && те.length === 1 ? те[0] : (parties.sender || '');
    }
    const какВТелефоне = (x) => (контактСНастоящимИменем(контакты, x) || { сохранён: x }).сохранён;
    // «Любимая» с «Кто это» — аватар по настоящему имени, буква — по записанному.
    const личность = имя && !c.participants ? контактСНастоящимИменем(контакты, имя) : null;
    if (личность) имя = личность.сохранён;
    const фото = личность ? имяДляФото(имя, личность) : '';
    const свой = parties.sender && namesLikelySame(parties.sender, владелец);
    const кто = c.participants && parties.sender && !свой ? какВТелефоне(parties.sender) : '';
    out.push({
      имя: имя || 'Сообщение', фото, общий: чатОбщий(c, имя, владелец), кто, свой: !!свой,
      текст: БЕЗ_ВЛОЖЕНИЙ(разобратьСообщение(s).текст),
      время: времяВСписке(msgs, i, sceneDate),
      новых: непрочитанные(msgs, владелец).length,
      цель: `subchat-${uid}-${idx}`,
    });
  });
  return out;
}
function виджетСообщения(s, о) {
  const чаты = последниеПереписки(о.chatsMap, о.владелец, о.sceneDate, о.uid, о.phone && о.phone.contacts, 3);
  if (!чаты.length) return оболочка('message', s, заглушка(G_ICONS.chat, 'Сообщения', 'Переписок нет'), { пустой: true, приложение: 'messages' });
  const строка = (ч, главный) => `<div class="hud-pw-msg${главный ? ' is-main' : ' pw-wo'}${ч.новых ? ' is-new' : ''}" data-pw-chat="${ч.цель}">`
    + avaFace(ч.фото || ч.имя, 'hud-pw-ava', `linear-gradient(150deg, ${цветПо(ч.имя)}, rgba(0,0,0,.5))`, '', ч.имя, ч.общий)
    + `<span class="hud-pw-msg-b"><span class="hud-pw-msg-h"><b>${defeatWI(escapeHtml(ч.имя))}</b><em>${escapeHtml(ч.время)}</em></span>`
    + `<small>${ч.свой ? '<i>Вы: </i>' : ч.кто ? `<i>${defeatWI(escapeHtml(ч.кто))}: </i>` : ''}${escapeHtml(ч.текст || 'Сообщение')}</small></span>`
    + (ч.новых ? `<i class="hud-pw-badge">${ч.новых > 9 ? '9+' : ч.новых}</i>` : '') + `</div>`;
  const тело = `<div class="hud-pw-head">${G_ICONS.chat}<span>Сообщения</span></div><div class="hud-pw-msgs">${чаты.map((ч, i) => строка(ч, i === 0)).join('')}</div>`;
  return оболочка('message', s, тело, { приложение: 'messages' });
}

// --- Заметка ---------------------------------------------------------------------
// Сверху — самая свежая, как в приложении «Заметки» (render/phone-extra.js):
// склейка ходов отдаёт новое первым, а время ставит на место то, что модель
// записала не по порядку.
function виджетЗаметки(s, о) {
  const заметки = поВремениСверху((о.phone && Array.isArray(о.phone.notes) ? о.phone.notes : []).filter(n => n && typeof n === 'object' && (текст(n.title) || текст(n.text))), n => текст(n.time), о.sceneDate);
  if (!заметки.length) return оболочка('note', s, заглушка(G_ICONS.note, 'Заметки', 'Заметок нет'), { пустой: true, приложение: 'notes' });
  const n = заметки[0];
  const ещё = заметки.length > 1 ? заметки.slice(1, 3).map(x => `<li>${defeatWI(escapeHtml(текст(x.title) || текст(x.text).slice(0, 40)))}</li>`).join('') : '';
  const тело = `<div class="hud-pw-head is-note">${G_ICONS.note}<span>Заметки</span>${заметки.length > 1 ? `<em>${заметки.length}</em>` : ''}</div>`
    + `<div class="hud-pw-note"><b>${defeatWI(escapeHtml(текст(n.title) || 'Без названия'))}</b>${текст(n.time) ? `<small>${escapeHtml(текст(n.time))}</small>` : ''}${текст(n.text) ? `<p>${defeatWI(escapeHtml(текст(n.text)))}</p>` : ''}</div>`
    + (ещё ? `<ul class="hud-pw-note-more pw-wo">${ещё}</ul>` : '');
  return оболочка('note', s, тело, { приложение: 'notes' });
}

// --- Фото ------------------------------------------------------------------------
// Сам снимок рисует правило стиля по ключу владельца (phone-settings.js,
// правилоОбоев): в разметке карточки картинки нет, она не тянется в каждый ход.
const СНИМОК = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
export function фотоЕсть(ключ) {
  try {
    const ctx = window.SillyTavern?.getContext?.();
    const мета = ctx && (ctx.chatMetadata || ctx.chat_metadata);
    const з = мета && мета.hud_phone_wall && мета.hud_phone_wall[ключ];
    const img = з && з.pw && з.pw.img;
    return typeof img === 'string' && img.length < 4e6 && СНИМОК.test(img);
  } catch (_) { return false; }
}
function виджетФото(s, о) {
  const есть = фотоЕсть(о.ключ);
  // Своего фото ещё нет — та же абстракция, что у снимков в «Галерее».
  const тело = (есть ? '' : `<span class="hud-pw-art hud-pgl-art" aria-hidden="true">${КАРТИНКА_СНИМКА}</span>`) + `<i class="hud-pw-img" aria-hidden="true"></i>`
    + `<div class="hud-pw-ph">${G_ICONS.image}<span>${есть ? '' : 'Своё фото'}</span></div>`
    + `<button type="button" class="hud-pw-pick" data-pw-photo="${escapeHtml(о.ключ)}">${есть ? 'Другое фото' : 'Выбрать фото'}</button>`;
  return оболочка('photo', s, тело, { пустой: !есть, приложение: 'gallery', класс: есть ? 'has-img' : '' });
}

// --- Кошелёк ---------------------------------------------------------------------
// Как банковская карта на экране: малый — только баланс, широкий и большой —
// ещё последние списания и пополнения (у большого их больше). Данные — те же,
// что у приложения «Кошелёк» (phn.wl): модель для виджета ничего не пишет.
const деньги = (v) => {
  const raw = текст(v);
  const m = raw.match(/^([+\-−]?)\s*(\d+)([.,]\d+)?/);
  if (!m) return raw;
  return m[1].replace('-', '−') + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, английский() ? ',' : '\u00A0') + (m[3] ? m[3].replace(',', '.') : '');
};
function виджетКошелька(s, о) {
  const w = о.phone && о.phone.wallet && typeof о.phone.wallet === 'object' ? о.phone.wallet : {};
  // Последние операции — по времени, как в приложении «Кошелёк».
  const операции = операцииСначалаНовые(w.transactions, о.sceneDate).filter(t => текст(t.title) || текст(t.amount));
  if (пусто(w.balance) && !операции.length) return оболочка('wallet', s, заглушка(G_ICONS.card, 'Кошелёк', 'Счёт пока не заведён'), { пустой: true, приложение: 'wallet' });
  const валюта = текст(w.currency);
  const строки = операции.slice(0, 5).map((t, i) => {
    const сумма = текст(t.amount), минус = /^[-−]/.test(сумма);
    return `<li class="${минус ? 'is-out' : 'is-in'}${i >= 3 ? ' pw-lo' : ''}"><i aria-hidden="true">${минус ? '↗' : '↙'}</i>`
      + `<span>${defeatWI(escapeHtml(текст(t.title) || 'Операция'))}${текст(t.time) ? `<small>${escapeHtml(текст(t.time))}</small>` : ''}</span>`
      + `<b>${escapeHtml(деньги(сумма))}</b></li>`;
  }).join('');
  const тело = `<span class="hud-pw-wl-shine" aria-hidden="true"></span><div class="hud-pw-head is-wallet">${G_ICONS.card}<span>Кошелёк</span></div>`
    // Чип и маска номера, как на карте; последние цифры — постоянные у владельца.
    + `<span class="hud-pw-wl-card" aria-hidden="true"><i></i><span>•••• ${String(1000 + hudHashSeed(текст(о.владелец) || 'owner') % 9000)}</span></span>`
    + `<div class="hud-pw-wl-bal"><small>Баланс</small><b>${пусто(w.balance) ? '—' : escapeHtml(деньги(w.balance))}${валюта ? `<em>${escapeHtml(валюта)}</em>` : ''}</b></div>`
    + (строки ? `<ul class="hud-pw-wl-tx pw-wo">${строки}</ul>` : '');
  return оболочка('wallet', s, тело, { приложение: 'wallet' });
}

// --- 🐺 Течка и гон ----------------------------------------------------------------
// Как виджет трекера цикла: сколько ждать или какой день идёт, под этим неделя
// от сегодня — дни течки залиты, предтечка штрихом. Календарь — тот же, что у
// блока «Течка» в карточке владельца (render/omega-heat.js через
// жарЧеловекаПоДанным), модель для виджета ничего не пишет. Из отсвета снизу
// поднимаются искры: чем ближе течка, тем их больше и ярче (--warm); летят
// только при наведении или после касания, как все виджеты.
const ДЕНЬ_МС = 864e5, ЧАС_МС = 36e5;
// Дни недели по-русски: ENG-оверлей (i18n.js) переводит их сам.
const ДНИ_НЕДЕЛИ = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const ВЕРХ_ДНЯ = (t) => Math.floor(t / ДЕНЬ_МС) * ДЕНЬ_МС;
const дм = (t) => { const d = new Date(t); return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`; };
const чм = (t) => { const d = new Date(t); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
// Искры: места и скорость — в css/omegaverse.css по порядку (без style в разметке).
const ИСКРЫ = '<i class="hud-pw-ht-embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></i>';
// Чей телефон: персонаж сцены по имени, иначе игрок. → { данные, кто } или null.
function данныеВладельца(о) {
  const имя = текст(о.владелец);
  if (!имя) return null;
  const люди = Array.isArray(о.characters) ? о.characters : [];
  const п = люди.find(c => c && typeof c === 'object' && текст(c['Имя']) && namesLikelySame(текст(c['Имя']), имя));
  if (п) return { данные: п, кто: 'char:' + текст(п['Имя']) };
  if (о.user && typeof о.user === 'object' && владелецИгрок(имя)) return { данные: о.user, кто: 'user' };
  return null;
}
function виджетТечки(s, о) {
  const приложение = settings.phoneAppHealth !== false ? 'health' : '';
  const в = данныеВладельца(о);
  const р = в ? жарЧеловекаПоДанным(в.данные, в.кто) : null;
  const ж = р && р.жар, T = р && р.T;
  if (!ж || (ж.вид !== 'heat' && ж.вид !== 'rut') || !Number.isFinite(T)) {
    // Течка есть, а даты сцены нет — честно: посчитать не от чего.
    const безДаты = ж && (ж.вид === 'heat' || ж.вид === 'rut');
    // Игрок в сцене всегда, а телефон без имени — неизвестно чей.
    const чей = текст(о.владелец), нет = !в && чей && !владелецИгрок(чей);
    return оболочка('heat', s, заглушка(G_ICONS.health, 'Течка и гон', безДаты ? 'Нет даты сцены — сроки не посчитать' : нет ? 'Владельца нет в сцене' : 'У владельца нет течки и гона'), { пустой: true, приложение });
  }
  const течка = ж.вид === 'heat';
  const имя = течка ? 'Течка' : 'Гон';
  const часы = Number.isFinite(ж.I) && ж.I < 4 * ДЕНЬ_МС;
  const пауза = ж.фаза === 'pregnant' || ж.фаза === 'postpartum';
  const активна = ж.фаза === 'active', держат = ж.фаза === 'held', пред = ж.фаза === 'pre';
  // Окно ближайшей (или идущей) течки.
  // Затянулась сверх срока (конца нет) — в неделе горит хотя бы сегодня.
  const окно = активна ? { с: Number.isFinite(ж.начало) ? ж.начало : ВЕРХ_ДНЯ(T), по: Number.isFinite(ж.конец) ? ж.конец : Math.max(T, ВЕРХ_ДНЯ(T) + ДЕНЬ_МС) } : (Array.isArray(ж.окна) && ж.окна[0]) || (Number.isFinite(ж.след) ? { с: ж.след, по: ж.след + 4 * ДЕНЬ_МС } : null);
  // Большое число и подпись под ним.
  let число = '', подпись = '';
  if (пауза) { число = '—'; подпись = ж.фаза === 'pregnant' ? 'пауза: беременность' : 'пауза после родов'; }
  else if (активна && часы && окно && Number.isFinite(окно.с)) {
    const идёт = Math.max(1, Math.ceil((T - окно.с) / ЧАС_МС));
    число = String(идёт); подпись = `ч из ${Math.max(идёт, Math.round(((окно.по || T) - окно.с) / ЧАС_МС))}`;
  } else if (активна) { число = String(ж.день || 1); подпись = `день из ${ж.дней || ж.день || 1}`; }
  else if (держат) { число = '·'; подпись = течка ? 'сдержана' : 'сдержан'; }
  else if (Number.isFinite(ж.след) && ж.след > T) {
    const ч = (ж.след - T) / ЧАС_МС;
    if (ч < 36) { число = String(Math.max(1, Math.round(ч))); подпись = `ч до ${течка ? 'течки' : 'гона'}`; }
    else { число = String(Math.round(ч / 24)); подпись = `дн. до ${течка ? 'течки' : 'гона'}`; }
  } else { число = '·'; подпись = 'ждём'; }
  const пилюля = пауза ? '' : активна ? 'идёт' : держат ? 'подавители' : пред ? 'скоро' : '';
  // Тепло искр: в течку — полное, перед ней — сильное, в ожидании растёт к сроку.
  const доля = !активна && !держат && !пауза && Number.isFinite(ж.след) && ж.I > 0 ? Math.max(0, Math.min(1, 1 - (ж.след - T) / ж.I)) : 0;
  const тепло = пауза || держат ? 0.1 : активна ? 1 : пред ? 0.8 : 0.15 + 0.45 * доля * доля;
  // Неделя от сегодня (у коротких сроков вместо неё — время следующей).
  let неделя = '';
  if (!пауза && !часы) {
    const до = окно && Number.isFinite(окно.с) ? окно.с - предвестиеЖара(ж.I || ДЕНЬ_МС) : null;
    const дни = [];
    for (let i = 0; i < 7; i++) {
      const н = ВЕРХ_ДНЯ(T) + i * ДЕНЬ_МС, к = н + ДЕНЬ_МС;
      const вТечку = !держат && окно && Number.isFinite(окно.с) && Number.isFinite(окно.по) && н < окно.по && к > окно.с;
      const вПред = !вТечку && !держат && до !== null && н < окно.с && к > до;
      const d = new Date(н);
      const подсказка = `${дм(н)}${вТечку ? ` · ${имя.toLowerCase()}` : вПред ? ' · скоро' : ''}`;
      дни.push(`<li class="${i === 0 ? 'is-today' : ''}${вТечку ? ' is-heat' : ''}${вПред ? ' is-pre' : ''}" title="${escapeHtml(подсказка)}"><small>${ДНИ_НЕДЕЛИ[d.getUTCDay()]}</small><b>${d.getUTCDate()}</b></li>`);
    }
    неделя = `<ol class="hud-pw-ht-week pw-wo" aria-label="${escapeHtml(имя)}">${дни.join('')}</ol>`;
  } else if (!пауза && Number.isFinite(ж.след) && ж.след > T) {
    неделя = `<div class="hud-pw-ht-soon pw-wo">${escapeHtml(течка ? 'Следующая' : 'Следующий')} ≈ ${escapeHtml(Math.abs(ж.след - T) < ДЕНЬ_МС ? чм(ж.след) : `${дм(ж.след)} ${чм(ж.след)}`)}</div>`;
  }
  // Большой: когда следующая, как часто и чем отличается этот раз.
  const строки = [];
  if (!пауза && Number.isFinite(ж.след) && (активна || ж.след > T)) строки.push([течка ? 'Следующая' : 'Следующий', `≈ ${часы ? `${дм(ж.след)} ${чм(ж.след)}` : дм(ж.след)}`]);
  if (активна && Number.isFinite(ж.конец)) строки.push(['Закончится', `≈ ${часы ? чм(ж.конец) : дм(ж.конец)}`]);
  if (Number.isFinite(ж.I)) строки.push(['Как часто', срокСловами(ж.I)]);
  if (ж.синхронИмя) строки.push(['Вместе с', ж.синхронИмя]);
  const большой = строки.length ? `<dl class="hud-pw-ht-rows pw-lo">${строки.map(([к, з]) => `<div><dt>${escapeHtml(к)}</dt><dd>${defeatWI(escapeHtml(з))}</dd></div>`).join('')}</dl>` : '';
  const значок = `<svg class="hud-g-ico hud-pw-ht-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a6 6 0 0 1-6-6c0-4 3-5.5 3.5-9.5 1.5 1.5 2.5 3 2.5 5 1.5-1 2-3 2-4.5 2 2 4 4.8 4 9a6 6 0 0 1-6 6Z"/></svg>`;
  const тело = `<i class="hud-pw-ht-glow" aria-hidden="true"></i>${ИСКРЫ}`
    + `<div class="hud-pw-head">${значок}<span>${escapeHtml(имя)}</span>${пилюля ? `<em class="hud-pw-ht-pill">${escapeHtml(пилюля)}</em>` : ''}</div>`
    + `<div class="hud-pw-ht-now"><b>${escapeHtml(число)}</b><small>${escapeHtml(подпись)}</small></div>`
    + неделя + большой;
  return оболочка('heat', s, тело, { приложение, класс: `${течка ? 'is-omega' : 'is-alpha'} is-${ж.фаза}`, стиль: `--warm:${тепло.toFixed(2)}` });
}

const СТРОИТЕЛИ = { wallet: виджетКошелька, next: виджетДел, weather: виджетПогоды, health: виджетЗдоровья, music: виджетМузыки, message: виджетСообщения, note: виджетЗаметки, photo: виджетФото, heat: виджетТечки };

/**
 * Разметка одного виджета: вид, размер, данные телефона. Содержимое у обоих
 * размеров одно: то, что помещается только в широкий, помечено .pw-wo и
 * прячется стилем — так размер меняется без пересборки.
 */
export function разметкаВиджета(k, s, о) {
  const f = СТРОИТЕЛИ[k];
  if (!f) return '';
  // Большой (4×4) собирается как широкий и вытягивается на две строки виджетов (data-l).
  try { const html = f(s === 's' ? 's' : 'w', о || {}); return s === 'l' ? html.replace('data-s="w"', 'data-s="w" data-l="1"') : html; } catch (e) { console.warn('[TavernOS HUD] виджет не собрался', k, e); return ''; }
}

/**
 * Виджеты телефона: { элементы: [{ id, html }] для сетки, пул: скрытый запас }.
 * о — данные телефона: uid, владелец, ключ (обоев владельца), chatsMap, phone,
 * scene, world, место, characters, user, mesId, sceneDate, дела.
 */
export function собратьВиджеты(о) {
  const стоят = виджетыНастроек().filter(в => виджетДоступен(в.k));
  const элементы = стоят.map(в => ({ id: idВиджета(в.k), виджет: true, html: разметкаВиджета(в.k, в.s, о) })).filter(x => x.html);
  const запас = ВИДЖЕТЫ.filter(([k]) => виджетДоступен(k) && !стоят.some(в => в.k === k))
    .map(([k]) => разметкаВиджета(k, 's', о)).join('');
  return { элементы, пул: `<div class="hud-pw-pool" hidden>${запас}</div>` };
}

// Полоса режима правки и лист «Добавить виджет»: в разметке всегда, видны
// только в .is-editing (css/phone-widgets.css).
export const ПОЛОСА_ПРАВКИ = `<div class="hud-pw-bar"><button type="button" class="hud-pw-add" data-pw-add><i aria-hidden="true"></i>Виджет</button><button type="button" class="hud-pw-done" data-pw-done>Готово</button></div>`;
