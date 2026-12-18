// hud-manager/cleared-fields.js
//
// Поля, которые игрок сам убрал карандашом (✎): одежду, внешность, цикл,
// кинки, сны… HUD подставляет многие поля из прошлых ходов, когда модель их
// не прислала или написала «nc»: render/carryover.js (вернутьЧерты,
// вернутьЦикл, снимок для модели), hud-expand.js («nc» постоянных полей),
// render/intimacy.js (одежда в кадрах «как менялась»). Убранное игроком так
// возвращаться не должно. Метка лежит на самом ходе (у того свайпа, где
// убрали) и останавливает поиск назад: старше неё значение не берётся. Модель в
// следующем ответе получает просьбу записать поле заново — только если оно
// сейчас есть в сюжете (сны после пробуждения возвращать незачем).
// Игрок вписал в поле новое значение или вернул прежнее — метка снимается.

import { namesLikelySame } from './names.js?v=23.90.100-omega.1';
import { наСдвигСвайпов, новыйСвайп } from './chat-shift.js?v=23.90.100-omega.1';

const КЛЮЧ = 'tavernosHudCleared';
export const ИГРОК = '@user';

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const людиHUD = (hud) => (Array.isArray(hud && hud.cs) ? hud.cs : объект(hud && hud.cs) ? [hud.cs] : []);

/**
 * Путь в кодах → { кто, код }: поле человека (cs[i].X, us.X) или раздел
 * корня (dr, wd.nws). Глубже — часть поля, это обычная правка: null.
 */
export function адресУбранного(hud, путь) {
  if (!Array.isArray(путь) || !путь.length) return null;
  if (путь[0] === 'us') return путь.length === 2 ? { кто: ИГРОК, код: String(путь[1]) } : null;
  if (путь[0] === 'cs') {
    if (путь.length !== 3) return null;
    const имя = String((людиHUD(hud)[путь[1]] || {}).N || '').trim();
    return имя ? { кто: имя, код: String(путь[2]) } : null;
  }
  // Переписки и перехваты — по одной, их чистит перенос (block-edit.js, ПЕРЕПИСКИ).
  if (['bb', 'tp', 'cm', 'phx', 'phu'].includes(путь[0]) || путь.length > 2 || !путь.every(к => typeof к === 'string')) return null;
  return { кто: '', код: путь.join('.') };
}

/** Значение после правки пустое — поле убрано так же, как удалением. */
export const пустоПослеПравки = (v) => v === undefined || v === null
  || (typeof v === 'string' && /^\s*(?:empty|none|null|нет|пусто)?\s*$/i.test(v))
  || (Array.isArray(v) && !v.length) || (объект(v) && !Object.keys(v).length);

const ключ = (адрес) => `${адрес.кто}|${адрес.код}`;
const свайпСообщения = (message) => (Number.isInteger(message && message.swipe_id) ? message.swipe_id : 0);
// Таверна при смене свайпа берёт extra из swipe_info: без копии там метка
// пропадала после свайпа туда-обратно (как правки и версии «↶» в index.js).
function вСвайп(message, метки) {
  const инфо = Array.isArray(message.swipe_info) ? message.swipe_info[свайпСообщения(message)] : null;
  if (!объект(инфо)) return;
  if (!объект(инфо.extra)) инфо.extra = {};
  if (метки) инфо.extra[КЛЮЧ] = метки; else delete инфо.extra[КЛЮЧ];
}

/** Поставить метку «убрано игроком» на ход. true — поставлена. */
export function пометитьУбранное(message, адрес) {
  if (!message || !адрес || !адрес.код) return false;
  if (!объект(message.extra)) message.extra = {};
  const метки = объект(message.extra[КЛЮЧ]) ? message.extra[КЛЮЧ] : (message.extra[КЛЮЧ] = {});
  метки[ключ(адрес)] = { кто: адрес.кто, код: адрес.код, свайп: свайпСообщения(message), когда: Date.now() };
  вСвайп(message, метки);
  return true;
}

/** Снять метку: игрок вписал значение или вернул прежнее. true — была. */
export function снятьУбранное(message, адрес) {
  const метки = message && объект(message.extra) && объект(message.extra[КЛЮЧ]) ? message.extra[КЛЮЧ] : null;
  if (!метки || !адрес) return false;
  let было = false;
  for (const [к, з] of Object.entries(метки)) {
    if (з && з.код === адрес.код && тотЖеЧеловек(з.кто, адрес.кто)) { delete метки[к]; было = true; }
  }
  if (!Object.keys(метки).length) delete message.extra[КЛЮЧ];
  if (было) вСвайп(message, message.extra[КЛЮЧ] || null);
  return было;
}

/** После возврата версии HUD («↶»): поле снова есть — его метка больше не нужна. */
export function сверитьУбранное(message, hud) {
  let снято = false;
  for (const з of меткиХода(message)) {
    const узлы = з.кто === ИГРОК ? [hud && hud.us] : з.кто ? людиHUD(hud).filter(c => объект(c) && c.N && тотЖеЧеловек(String(c.N), з.кто)) : [hud];
    const путь = з.кто ? [з.код] : з.код.split('.');
    const есть = узлы.some(у => { let v = у; for (const к of путь) v = объект(v) ? v[к] : undefined; return !пустоПослеПравки(v); });
    if (есть && снятьУбранное(message, з)) снято = true;
  }
  return снято;
}

// Удалили вариант ответа (chat-shift.js): Таверна вырезает его из swipe_info,
// варианты после него получают номер на единицу меньше. Метки в них помнят
// прежний номер — без поправки метка «убрано» переставала действовать, старое
// значение возвращалось из прошлых ходов, а модель не слышала просьбу.
наСдвигСвайпов(({ сообщение, удалён }) => {
  const m = (() => { try { return window.SillyTavern?.getContext?.()?.chat?.[сообщение]; } catch (_) { return null; } })();
  if (!m) return false;
  let изменено = false;
  // Сообщение и его вариант делят один объект меток (вСвайп): двигаем каждый раз один.
  const пройдены = new Set();
  const поправить = (extra) => {
    const метки = объект(extra) ? extra[КЛЮЧ] : null;
    if (!объект(метки)) return;
    if (!пройдены.has(метки)) {
      пройдены.add(метки);
      for (const [к, з] of Object.entries(метки)) {
        if (!з || !Number.isInteger(з.свайп)) continue;
        const св = новыйСвайп(з.свайп, удалён);
        if (св === null) { delete метки[к]; изменено = true; } else if (св !== з.свайп) { з.свайп = св; изменено = true; }
      }
    }
    if (!Object.keys(метки).length) delete extra[КЛЮЧ];
  };
  if (Array.isArray(m.swipe_info)) for (const и of m.swipe_info) if (объект(и)) поправить(и.extra);
  поправить(m.extra);
  // Метки в сообщении, а не в метаданных: Таверна сохранит чат сама.
  if (изменено) try { window.SillyTavern?.getContext?.()?.saveChatDebounced?.(); } catch (_) { /* со следующим сохранением */ }
  return false;
});

/** Метки хода — только того свайпа, что на экране: другой вариант ответа их не несёт. */
export function меткиХода(message) {
  const метки = message && объект(message.extra) && объект(message.extra[КЛЮЧ]) ? message.extra[КЛЮЧ] : null;
  if (!метки) return [];
  const свайп = свайпСообщения(message);
  return Object.values(метки).filter(з => з && з.код && (Number.isInteger(з.свайп) ? з.свайп : 0) === свайп);
}

// Имя в другом ходу бывает записано иначе («Damian» и «Damian Hartley»).
function тотЖеЧеловек(а, б) {
  if (а === б) return true;
  if (!а || !б || а === ИГРОК || б === ИГРОК) return false;
  return namesLikelySame(String(а), String(б));
}

/** Убрал ли игрок в этом ходу поле «код» у «кто» ('' — раздел корня, ИГРОК — игрок). */
export function убраноВХоде(message, кто, код) {
  return меткиХода(message).some(з => з.код === код && тотЖеЧеловек(з.кто, кто));
}

/**
 * Копии прошлых HUD (новые первыми, у каждого __ход — номер сообщения):
 * убранное игроком вычёркиваем из хода с меткой и из всех старше. Так «nc»
 * (hud-expand.js) не найдёт старого значения. Меняет копии на месте.
 */
export function вычеркнутьУбранное(прошлые, чат) {
  if (!Array.isArray(прошлые) || !Array.isArray(чат)) return прошлые;
  const адреса = [];
  for (const h of прошлые) {
    if (!объект(h)) continue;
    if (Number.isInteger(h.__ход)) адреса.push(...меткиХода(чат[h.__ход]));
    for (const а of адреса) вычеркнуть(h, а);
  }
  return прошлые;
}
function вычеркнуть(hud, а) {
  if (а.кто === ИГРОК) { if (объект(hud.us)) delete hud.us[а.код]; return; }
  if (а.кто) { for (const c of людиHUD(hud)) if (объект(c) && c.N && тотЖеЧеловек(String(c.N), а.кто)) delete c[а.код]; return; }
  const путь = а.код.split('.');
  let узел = hud;
  for (const к of путь.slice(0, -1)) { узел = объект(узел) ? узел[к] : null; if (!узел) return; }
  if (объект(узел)) delete узел[путь.at(-1)];
}

/**
 * «Last HUD missed: …» (hud-check.js чегоНеХватает, строки вида «Th (thoughts) (Имя)»,
 * «dy (diary)»): убранное игроком в этом ходу — не пропуск, просить его не надо.
 */
export function безУбранного(строки, message) {
  const метки = меткиХода(message);
  if (!метки.length || !Array.isArray(строки)) return строки;
  return строки.filter(с => !метки.some(з => {
    const s = String(с);
    if (!s.startsWith(з.код + ' ') && s !== з.код) return false;
    if (!з.кто) return true;
    const имя = (s.match(/\(([^()]*)\)\s*$/) || [])[1] || '';
    return з.кто === ИГРОК ? !имя || /user|игрок/i.test(имя) : тотЖеЧеловек(имя, з.кто);
  }));
}

// Названия полей для модели: коды она знает, словами — понятнее, что убрано.
const НАЗВАНИЯ = {
  Ap: 'appearance', C: 'clothing', I: 'inventory', Ln: 'lines', Fr: 'fears', Mrk: 'marks on the body', Mm: 'shared memories',
  Kn: 'kinks', Ft: 'fetishes', NG: 'hard limits', NT: 'turn-offs', SxL: 'last sex', SxC: 'partner count', SxR: 'sex regularity',
  Mns: 'menstrual cycle', Prg: 'pregnancy', Ov: 'secondary sex', Ill: 'illness', Bs: 'body state', Th: 'thoughts', dr: 'dreams', dy: 'diary',
};
const подпись = (з, игрок) => {
  const поле = `"${з.код}"${НАЗВАНИЯ[з.код] ? ` (${НАЗВАНИЯ[з.код]})` : ''}`;
  if (!з.кто) return поле;
  return `${поле} of ${з.кто === ИГРОК ? (игрок || 'the player') : з.кто}`;
};

/**
 * Просьба модели на следующий ответ: поля, которые игрок убрал в последнем
 * ходе с HUD до «цели» (на свайпе цель — переписываемый ответ). '' — нечего.
 */
export function заметкаУбранного(чат, цель, игрок = '') {
  if (!Array.isArray(чат)) return '';
  const до = Number.isInteger(цель) ? Math.min(цель, чат.length) : чат.length;
  for (let j = до - 1; j >= 0; j--) {
    const m = чат[j];
    if (!m || m.is_user || m.is_system) continue;
    const метки = меткиХода(m);
    if (!метки.length) return '';
    return `## ✂️ REMOVED BY THE PLAYER\n- The player removed ${метки.map(з => подпись(з, игрок)).join(', ')} from the HUD on purpose. Do not bring the old value back and do not copy it from earlier turns. Write such a field again only if it is true right now in the story — fresh, from what happens now; if it no longer applies (the dream ended, the person woke up, the item is gone), leave it out.`;
  }
  return '';
}
