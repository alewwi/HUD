// hud-manager/phone-owner.js
//
// Чей телефон в HUD — настройка «📱 Чей телефон» (settings.phoneOwner):
//  'char' — персонажа карточки (как было всегда). Телефон юзера HUD тогда не
//           ведёт вовсе: ход, где модель записала владельцем {{user}}, не
//           показывается и не переносится в следующие.
//  'user' — телефон {{user}}: основной (cm, phn), владелец всегда {{user}}.
//           Настройка «Персонажа нет в сцене — телефон» тогда ни при чём.
//  'both' — две вкладки: основной телефон персонажа (как при 'char') и
//           второй (phx) — всегда {{user}}. Слот второго телефона занят,
//           поэтому «оба» из настройки отсутствия здесь работает как «его же».
// Все проверки режимов — здесь, чтобы промпт, снимок, перенос, вкладки и
// плавающий телефон понимали настройку одинаково.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings } from './settings.js?v=23.90.100-species.1';
import { getSafeUserName } from './utils.js?v=23.90.100-species.1';
import { namesLikelySame } from './names.js?v=23.90.100-species.1';

/** 'char' | 'user' | 'both'. */
export function чейТелефон(s = settings) {
  const v = s && s.phoneOwner;
  return v === 'user' || v === 'both' ? v : 'char';
}

/** Настройка «Персонажа нет в сцене — телефон» с поправкой на владельца: 'char' | 'present' | 'both'. */
export function телефонВОтсутствие(s = settings) {
  const чей = чейТелефон(s);
  if (чей === 'user') return 'char';
  const v = s && s.phoneWhenCharAway;
  if (v === 'present') return 'present';
  if (v === 'both' && чей === 'char') return 'both';
  return 'char';
}

/** Второй телефон (phx) — телефон {{user}} (режим «юзера и персонажа»). */
export const телефонИгрокаВторым = (s = settings) => чейТелефон(s) === 'both';
/** Основной телефон (cm, phn) — телефон {{user}}. */
export const телефонИгрокаОсновным = (s = settings) => чейТелефон(s) === 'user';
/** Этот телефон ('cm' — основной, 'phx' — второй) — телефон {{user}}: переписку в нём ведёт сам игрок. */
export const телефонИгрокаЗдесь = (где, s = settings) => (где === 'phx' ? телефонИгрокаВторым(s) : где === 'cm' ? телефонИгрокаОсновным(s) : false);
/** Раздел phx в ходу вообще бывает: телефон {{user}} или «оба» при отсутствии. */
export const естьВторойТелефон = (s = settings) => телефонИгрокаВторым(s) || телефонВОтсутствие(s) === 'both';

/** Имя игрока, как его знает Таверна. '' — не знает. */
export function имяИгрока() {
  let имя = '';
  try { имя = String(getSafeUserName() || '').trim(); } catch (_) { имя = ''; }
  return /^\{\{user\}\}$/i.test(имя) ? '' : имя;
}

/** Владелец — это {{user}}: имя игрока или сам макрос. */
export function владелецИгрок(имя) {
  const s = String(имя || '').trim();
  if (!s) return false;
  if (/^\{\{user\}\}$/i.test(s)) return true;
  const игрок = имяИгрока();
  return !!игрок && namesLikelySame(s, игрок);
}

// Владелец телефона хода (после разбора: phone.owner, иначе самый частый
// owner переписок). Та же логика, что владелецТелефонаХода в render/carryover.js.
const пустоеИмя = (v) => !v || /^(?:empty|none|null|нет|-|—)$/i.test(String(v).trim());
export function владелецТелефона(тел) {
  const явно = тел && тел.phone && тел.phone.owner;
  if (!пустоеИмя(явно)) return String(явно).trim();
  const голоса = new Map();
  for (const ч of Object.values((тел && тел.chatsMap) || {})) {
    const о = ч && ч.owner;
    if (!пустоеИмя(о)) голоса.set(String(о).trim(), (голоса.get(String(о).trim()) || 0) + 1);
  }
  return [...голоса].sort((а, б) => б[1] - а[1])[0]?.[0] || '';
}

// Редактор работает в координатах вкладки. В старом HUD оба физических
// слота могут уже принадлежать другим людям. Тогда личная запись игрока
// хранится отдельно, чтобы смена настройки не перезаписала их данные.
export function чатыПоВладельцу(hud, изменить = null) {
  if (!hud) return hud;
  const хозяин = т => [т?.phn?.ow, т?.ow, ...Object.values(т?.cm || {}).map(ч => ч?.ow)].find(и => !пустоеИмя(и));
  const первый = хозяин(hud), второй = хозяин(hud.phx);
  const свой = чейТелефон();
  const запас = второй && !владелецИгрок(второй) ? 'phu' : 'phx';
  if ((свой === 'user' && первый && !владелецИгрок(первый)) ||
      (свой === 'user' && !первый && (владелецИгрок(второй) || hud.phu))) {
    const тел = hud[запас] || {};
    const вид = { ...hud, cm: тел.cm || {}, phn: тел.phn || { ow: имяИгрока() || '{{user}}' } };
    if (изменить) {
      изменить(вид);
      hud[запас] = { ...тел, cm: вид.cm, phn: вид.phn, ow: вид.phn.ow };
      if (вид.tp) hud.tp = вид.tp;
    }
    return вид;
  }
  if (свой === 'both' && владелецИгрок(первый) && !владелецИгрок(второй)) {
    const вид = { ...hud, cm: hud.phx?.cm || {}, phn: hud.phx?.phn || {}, phx: { ow: первый, cm: hud.cm || {}, phn: hud.phn || { ow: первый } } };
    if (изменить) {
      изменить(вид);
      hud.cm = вид.phx.cm;
      hud.phn = вид.phx.phn;
      hud.phx = { ...hud.phx, cm: вид.cm, phn: вид.phn };
      if (вид.tp) hud.tp = вид.tp;
    }
    return вид;
  }
  if (свой === 'both' && запас === 'phu') {
    const вид = { ...hud, phx: hud.phu };
    if (изменить) {
      изменить(вид);
      if (вид.phx) hud.phu = вид.phx;
      if (вид.cm) hud.cm = вид.cm;
      if (вид.tp) hud.tp = вид.tp;
    }
    return вид;
  }
  if (изменить) изменить(hud);
  return hud;
}

/** Основной телефон этого владельца не по настройке: при «юзера» — не {{user}}, иначе — {{user}}. */
export function основнойНеПоНастройке(владелец, s = settings) {
  return !!владелец && (чейТелефон(s) === 'user') !== владелецИгрок(владелец);
}

/** Второй телефон (phx) этого владельца на месте: при «юзера и персонажа» — {{user}}, при «оба» — не {{user}}. */
export function второйПоНастройке(владелец, s = settings) {
  if (телефонИгрокаВторым(s)) return !владелец || владелецИгрок(владелец);
  if (телефонВОтсутствие(s) === 'both') return !владелецИгрок(владелец);
  return false;
}

/**
 * Ход (после разбора) с телефонами только тех владельцев, что по настройке.
 * Не тот основной — без переписок и данных телефона (слухи города остаются:
 * они общие для мира); не тот второй — без второго. Ход не меняется: копия.
 */
export function телефонПоНастройке(data, s = settings) {
  if (!data || typeof data !== 'object') return data;
  let итог = data;
  const основной = владелецТелефона(data);
  // «Юзера и персонажа»: модель записала телефон {{user}} в основной, а
  // второго не прислала — это и есть телефон {{user}}, переносим его во второй.
  const второйПуст = !data.phone2 || typeof data.phone2 !== 'object' || (!Object.keys(data.phone2.chatsMap || {}).length && !владелецТелефона(data.phone2));
  if (телефонИгрокаВторым(s) && основной && владелецИгрок(основной) && второйПуст) итог = { ...итог, phone2: { chatsMap: data.chatsMap || {}, phone: data.phone || {} } };
  if (основнойНеПоНастройке(основной, s)) {
    const тел = data.phone && typeof data.phone === 'object' ? data.phone : {};
    const общее = {};
    for (const поле of ['rumors', 'cityTalk']) if (Array.isArray(тел[поле])) общее[поле] = тел[поле];
    итог = { ...итог, chatsMap: {}, phone: общее };
  }
  if (телефонИгрокаОсновным(s) && (!основной || !владелецИгрок(основной))) {
    const свой = data.playerPhone || (владелецИгрок(владелецТелефона(data.phone2)) ? data.phone2 : null);
    if (свой) итог = { ...итог, chatsMap: свой.chatsMap, phone: свой.phone };
  }
  if (телефонИгрокаВторым(s) && data.playerPhone) итог = { ...итог, phone2: data.playerPhone };
  if (телефонИгрокаВторым(s) && владелецИгрок(основной) && data.phone2 && !владелецИгрок(владелецТелефона(data.phone2))) {
    итог = { ...итог, chatsMap: data.phone2.chatsMap, phone: data.phone2.phone, phone2: { chatsMap: data.chatsMap, phone: data.phone } };
  }
  if (итог.phone2 && typeof итог.phone2 === 'object' && !второйПоНастройке(владелецТелефона(итог.phone2), s)) итог = { ...итог, phone2: null };
  // Пустой аппарат нужен уже в первом HUD, в том числе без переноса между ходами.
  if (телефонИгрокаОсновным(s) && !итог.phone?.owner) {
    итог = { ...итог, phone: { ...итог.phone, owner: имяИгрока() || '{{user}}' } };
  }
  if (телефонИгрокаВторым(s) && !итог.phone2?.phone?.owner) {
    const свой = итог.phone2 || { chatsMap: {} };
    итог = { ...итог, phone2: { ...свой, phone: { ...свой.phone, owner: имяИгрока() || '{{user}}' } } };
  }
  return итог;
}
