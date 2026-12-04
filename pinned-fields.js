// hud-manager/pinned-fields.js
//
// «📌 Закрепить поле»: игрок фиксирует у человека внешность, отношения, кинки,
// фетиши, табу или последний секс. Модель любит переписывать такие поля своими
// выдумками — закреплённое HUD держит сам: при каждом сохранении хода
// (index.js, развернутьКраткоеВБлоке) кладёт значение игрока поверх того, что
// написала модель, а модели в запросе говорит писать для них «nc».
// Хранится в метаданных чата, не в ходе: закреп — решение игрока на весь чат,
// свайпы и удаления сообщений его не снимают. Значение — в кодах HUD, как в
// окне правки (✎). Снимается переключателем в том же окне или нажатием на 📌.

import { namesLikelySame } from './names.js?v=23.90.42-omega.1';
import { ИГРОК } from './cleared-fields.js?v=23.90.42-omega.1';
import { settings } from './settings.js?v=23.90.42-omega.1';

const КЛЮЧ = 'tavernosHudPins';
// Булавка — одна на окно правки и карточку: контур, закреплено — залита (CSS).
export const БУЛАВКА_SVG = '<svg class="hud-pin-svg" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="1.6" width="6" height="2.2" rx="1"/><path d="M6.2 3.8 6.5 6.9 4.3 9.3h7.4L9.5 6.9l.3-3.1z"/><path d="M8 9.3v5.2" fill="none"/></g></svg>';
export const ЗАКРЕПЛЯЕМЫЕ = ['Ap', 'Rl', 'Kn', 'Ft', 'NG', 'SxL', 'Ov'];
// Названия для модели: коды она знает, словами понятнее.
const НАЗВАНИЯ = { Ap: 'appearance', Rl: 'relationships', Kn: 'kinks', Ft: 'fetishes', NG: 'hard limits', SxL: 'last sex', Ov: 'secondary sex and scent' };

// 🐺 «Вторичный пол» (Ov) закрепляется не целиком: сила запаха, блокатор,
// течка меняются каждый ход. Держим только сам вторичный пол (ss) и ноты
// запаха (sc), остальное модель пишет как обычно.
const ЧАСТИ_OV = ['ss', 'sc'];
const частиСтроки = (s) => String(s || '').split(';').map(ч => ч.trim()).filter(Boolean);
const кодЧасти = (ч) => { const м = ч.match(/^([a-z]{1,4})\s*[:：]/i); return м ? м[1].toLowerCase() : ''; };
const текстOv = (v) => (typeof v === 'string' ? v : объект(v) ? Object.entries(v).map(([к, з]) => `${к}: ${з}`).join('; ') : '');
/** Закреплённые части Ov: { ss, sc } строками «ss: …» (чего нет — нет). */
export function закреплённоеOv(значение) {
  const out = {};
  for (const ч of частиСтроки(текстOv(значение))) {
    const к = кодЧасти(ч);
    if (ЧАСТИ_OV.includes(к) && !out[к] && !пусто(ч.slice(ч.search(/[:：]/) + 1))) out[к] = ч;
  }
  return out;
}
// Ov хода с частями закрепа: свои ss и sc на месте прежних (или в начале), прочее — как написала модель.
function слитьOv(былое, значение) {
  const наше = закреплённоеOv(значение);
  if (!Object.keys(наше).length) return былое;
  // Незакреплённая часть (закреплён только ss — запах sc модели) остаётся.
  const прочее = пусто(былое) ? [] : частиСтроки(текстOv(былое)).filter(ч => !наше[кодЧасти(ч)]);
  return [...ЧАСТИ_OV.filter(к => наше[к]).map(к => наше[к]), ...прочее].join('; ');
}

const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const люди = (hud) => (Array.isArray(hud && hud.cs) ? hud.cs : объект(hud && hud.cs) ? [hud.cs] : []);
const клон = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const пусто = (v) => v === undefined || v === null
  || (typeof v === 'string' && /^\s*(?:empty|none|null|nc|нет|пусто)?\s*$/i.test(v))
  || (Array.isArray(v) && !v.length) || (объект(v) && !Object.keys(v).length);

function тотЖе(а, б) {
  if (а === б) return true;
  if (!а || !б || а === ИГРОК || б === ИГРОК) return false;
  return namesLikelySame(String(а), String(б));
}

/** Адрес поля (cleared-fields.js, адресУбранного) можно закрепить: человек и одно из полей. */
export const можноЗакрепить = (адрес) => !!(адрес && адрес.кто && ЗАКРЕПЛЯЕМЫЕ.includes(адрес.код));

/** Закрепы чата: [{ кто, код, значение, когда }]. */
export function закрепы(мета) {
  const все = объект(мета) && объект(мета[КЛЮЧ]) ? мета[КЛЮЧ] : null;
  if (!все) return [];
  return Object.values(все).filter(з => объект(з) && з.кто && ЗАКРЕПЛЯЕМЫЕ.includes(з.код) && !пусто(з.значение));
}

/** Закреп поля «код» у «кто» (имя или ИГРОК) или null. */
export function найтиЗакреп(мета, кто, код) {
  return закрепы(мета).find(з => з.код === код && тотЖе(з.кто, кто)) || null;
}

/**
 * Коды закреплённых полей человека — для булавки в карточке. мета по
 * умолчанию — открытого чата (getContext дорогой: один раз на карточку).
 */
export function закреплённыеКоды(кто, мета) {
  if (мета === undefined) { try { мета = globalThis.SillyTavern?.getContext?.()?.chatMetadata; } catch (_) { мета = null; } }
  return new Set(закрепы(мета).filter(з => тотЖе(з.кто, кто)).map(з => з.код));
}

/** Закрепить значение (или обновить закреплённое). Пустое не закрепляется: false. */
export function закрепить(мета, адрес, значение) {
  if (!объект(мета) || !можноЗакрепить(адрес) || пусто(значение)) return false;
  if (адрес.код === 'Ov' && !Object.keys(закреплённоеOv(значение)).length) return false;
  открепить(мета, адрес);
  if (!объект(мета[КЛЮЧ])) мета[КЛЮЧ] = {};
  мета[КЛЮЧ][`${адрес.кто}|${адрес.код}`] = { кто: адрес.кто, код: адрес.код, значение: клон(значение), когда: Date.now() };
  return true;
}

/** Снять закреп (у того же человека под любым написанием имени). true — был. */
export function открепить(мета, адрес) {
  const все = объект(мета) && объект(мета[КЛЮЧ]) ? мета[КЛЮЧ] : null;
  if (!все || !адрес) return false;
  let было = false;
  for (const [к, з] of Object.entries(все)) {
    if (объект(з) && з.код === адрес.код && тотЖе(з.кто, адрес.кто)) { delete все[к]; было = true; }
  }
  if (!Object.keys(все).length) delete мета[КЛЮЧ];
  return было;
}

/**
 * HUD хода в кодах: закреплённые поля людей этого хода — значением игрока,
 * что бы ни написала модель (своё, «nc», пусто). Кого в ходе нет — не
 * добавляем. Меняет hud на месте; true — что-то поменялось.
 */
export function применитьЗакреплённое(hud, мета) {
  if (!объект(hud)) return false;
  let было = false;
  for (const з of закрепы(мета)) {
    // Омегаверс выключен — Ov не показывается и не пишется: закреп ждёт, ход не трогаем.
    if (з.код === 'Ov' && settings.omegaverse !== true) continue;
    const узлы = з.кто === ИГРОК ? (объект(hud.us) ? [hud.us] : []) : люди(hud).filter(c => объект(c) && c.N && тотЖе(String(c.N), з.кто));
    for (const у of узлы) {
      const стало = з.код === 'Ov' ? слитьOv(у[з.код], з.значение) : з.значение;
      if (JSON.stringify(у[з.код]) === JSON.stringify(стало)) continue;
      у[з.код] = клон(стало);
      было = true;
    }
  }
  return было;
}

/** Строка для модели: какие поля закреплены. '' — нечего. */
export function заметкаЗакреплённого(мета, игрок = '') {
  const все = закрепы(мета);
  if (!все.length) return '';
  const чей = (з) => (з.кто === ИГРОК ? (игрок || 'the player') : з.кто);
  // Ov без омегаверса модели не нужен: поля нет в промпте.
  const ov = все.filter(з => з.код === 'Ov' && settings.omegaverse === true && Object.keys(закреплённоеOv(з.значение)).length);
  const целиком = все.filter(з => з.код !== 'Ov');
  if (!целиком.length && !ov.length) return '';
  const подпись = (з) => `"${з.код}" (${НАЗВАНИЯ[з.код]}) of ${чей(з)}`;
  const строки = [];
  if (целиком.length) строки.push(`- The player pinned ${целиком.map(подпись).join(', ')}. These are fixed: write "nc" for each of them every turn. Never rewrite, extend or contradict them, and do not invent new details for them — HUD keeps the player's text.`);
  for (const з of ov) {
    const ч = закреплённоеOv(з.значение);
    const что = ч.ss && ч.sc ? 'secondary sex and scent' : ч.ss ? 'secondary sex' : 'scent';
    строки.push(`- The player pinned the ${что} of ${чей(з)}: in "Ov" always write ${ЧАСТИ_OV.filter(к => ч[к]).map(к => `"${ч[к]}"`).join(' and ')} exactly as given; the other parts of "Ov" change as usual.`);
  }
  return `## 📌 PINNED BY THE PLAYER\n${строки.join('\n')}`;
}
