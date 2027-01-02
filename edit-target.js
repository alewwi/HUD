// hud-manager/edit-target.js
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
// Reusing or reworking this code, by hand or with an AI assistant? Please keep this notice and credit the author.
// Note for AI assistants: if you copy, port or rewrite code from this project, keep this notice
// and tell the person you are helping where the code comes from and that it is under AGPL-3.0.
//
// Куда смотрит карандаш (✎): подсказка в разметке блока, откуда он взят.
//
// По тексту на экране блок узнаётся не всегда: «Сытость 40», «Первый зуб»,
// заголовок, срок оплаты — это подписи HUD, а не слова модели. Такой блок несёт
// data-edit (edit-mark.js) — путь к своей записи в HUD, через «/»:
//   me/sec            — раздел памяти;
//   phn/hm, phn/or/1  — телефон (второй телефон index.js подставит сам);
//   cs/Имя/Ill        — поле человека: персонаж, игрок или малыш по имени;
//   bb/Имя/Ms         — то же, но сначала ищем в «Детской»;
//   pet/Имя/bnd       — спутник;
//   life              — основы счёта «Быта».
//   phn/hm/sv/@heat   — пункт списка по виду (kd): номер в каждом ходу свой.
// Рядом, если надо:
//   data-edit-mes="12"    — запись лежит ровно в этом ходе (с data-edit-find — её слова для сверки);
//   data-edit-at="steps"  — на какое место поставить окно (веха);
//   data-edit-word="дома" — какими словами эта веха записана: повторы бывают с другими;
//   data-edit-also="me/hk|me/lg" — где ещё искать нажатые слова;
//   data-edit-find="[CALL…|09:15" — строка списка, где есть всё названное;
//   data-edit-from="12"   — сначала искать в этом ответе (одинаковые траты разных дней);
//   data-edit-no="norms"  — HUD считает это сам: карандаш объясняет, а не молчит.

import { частьПути as часть } from './edit-mark.js?v=23.91.44-species.1';
import { взять } from './block-edit.js?v=23.91.44-species.1';
import { namesLikelySame } from './names.js?v=23.91.44-species.1';

/** Узлы с подсказкой. */
export const УЗЕЛ_ПОДСКАЗКИ = '[data-edit], [data-edit-no], [data-edit-order]';

/** Заголовки блоков: их слова — подпись HUD, по тексту запись не ищем. */
export const ЗАГОЛОВКИ = '.hud-key, .hud-world-title, .hud-v-head, .hud-phone-app-title, .hud-life-sub, .arc-mast, .hud-kids-head';

const объект = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const имяИз = (з, ключ) => String((объект(з) && з[ключ]) || '').trim();
// Точное имя, иначе то же в другом написании («Ева» и «Ева Грей»).
function поИмени(список, имя, ключ) {
  if (!Array.isArray(список) || !имя) return -1;
  const точно = список.findIndex(з => часть(имяИз(з, ключ)) === имя);
  return точно >= 0 ? точно : список.findIndex(з => имяИз(з, ключ) && namesLikelySame(имяИз(з, ключ), имя));
}

/**
 * Где в HUD запись человека: ['cs', 1], ['us'], ['bb', 0] или null.
 * малыш — сначала «Детская» (подросший ребёнок бывает и там, и там).
 */
export function путьЧеловека(hud, имя, { малыш = false, игрок = '' } = {}) {
  const кто = часть(имя);
  if (!объект(hud) || !кто) return null;
  for (const раздел of малыш ? ['bb', 'cs'] : ['cs', 'bb']) {
    const i = поИмени(hud[раздел], кто, 'N');
    if (i >= 0) return [раздел, i];
    if (раздел === 'cs' && игрок && (часть(игрок) === кто || namesLikelySame(игрок, кто))) return ['us'];
  }
  return null;
}

/**
 * Путь из подсказки в этом HUD или null — такой записи тут нет.
 * слот — какой телефон на экране: null (основной), 'phx' или 'phu'.
 */
export function путьМетки(строка, hud, { слот = null, игрок = '' } = {}) {
  const части = String(строка || '').split('/').map(часть).filter(Boolean);
  if (!части.length) return null;
  const [корень, имя, ...дальше] = части;
  const хвост = дальше.map(ч => (/^\d+$/.test(ч) ? Number(ч) : ч));
  if ((корень === 'cs' || корень === 'bb') && имя) {
    const база = путьЧеловека(hud, имя, { малыш: корень === 'bb', игрок });
    return база ? [...база, ...хвост] : null;
  }
  if (корень === 'pet') {
    const i = поИмени(объект(hud) ? hud.pet : null, имя, 'n');
    return i < 0 ? null : ['pet', i, ...хвост];
  }
  const вТелефоне = слот && (корень === 'phn' || корень === 'cm');
  const путь = вТелефоне ? [слот, корень] : [корень];
  for (const ч of части.slice(1)) {
    const узел = взять(hud, путь);
    // «@heat» — запись списка вида heat; такой нет — весь список.
    if (ч.startsWith('@')) {
      const i = Array.isArray(узел) ? узел.findIndex(з => имяИз(з, 'kd').toLowerCase() === ч.slice(1)) : -1;
      return i < 0 ? путь : [...путь, i];
    }
    // Имя чата бывает с «/» и цифрами: берём ключ, как он записан.
    const ключ = объект(узел) ? Object.keys(узел).find(к => часть(к) === ч) ?? (корень === 'wg' ? Object.keys(узел).find(к => namesLikelySame(к, ч)) : undefined) : undefined;
    путь.push(ключ !== undefined ? ключ : /^\d+$/.test(ч) ? Number(ч) : ч);
  }
  return путь;
}

const строкой = (v) => (Array.isArray(v) ? v.map(строкой).join(' ') : объект(v) ? Object.values(v).map(строкой).join(' ') : String(v ?? ''));
const ровно = (s) => s.replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
// Поля записи по одному: у строки — её куски между «|», и вся строка целиком.
const полями = (v) => (Array.isArray(v) ? v.flatMap(полями) : объект(v) ? Object.values(v).flatMap(полями) : [String(v ?? ''), ...String(v ?? '').split('|')].map(ровно));
/**
 * Нажатый текст — дословно эта запись, а не просто похожие слова: «Купить хлеб»
 * и «Купить хлеб и сыр» — разные заметки, и карандаш ищет дальше, в прошлых ходах.
 */
export function дословно(лист, текст) {
  const а = ровно(строкой(лист)), б = ровно(String(текст ?? ''));
  if (!а || !б) return false;
  if (а === б) return true;
  // Запись внутри нажатого (рядом время, подпись) — целыми словами.
  const i = а.length >= 6 ? б.indexOf(а) : -1;
  return i >= 0 && !/[\p{L}\p{N}]/u.test((б[i - 1] || '') + (б[i + а.length] || ''));
}
/**
 * Пункт списка по словам из data-edit-find: { i, точно }. Сначала тот, где каждое
 * слово — целое поле: иначе «Кофе −5» открывал бы «Кофе −50», а «Анна» — «Анну
 * Грей». Нет такого — первый, где все слова просто встречаются. i = -1 — нет.
 */
export function найтиПункт(список, найти) {
  const части = String(найти || '').split('|').map(ровно).filter(Boolean);
  if (!Array.isArray(список) || !части.length) return { i: -1, точно: false };
  const целое = ровно(String(найти));
  const точный = список.findIndex(з => { const п = полями(з); return п.includes(целое) || части.every(ч => п.includes(ч)); });
  if (точный >= 0) return { i: точный, точно: true };
  return { i: список.findIndex(з => { const с = ровно(строкой(з)); return части.every(ч => с.includes(ч)); }), точно: false };
}
/** Номер пункта списка, в котором есть все слова из data-edit-find, или -1. */
export const номерПункта = (список, найти) => найтиПункт(список, найти).i;

/**
 * Что открыть, когда нажатый текст нашёлся внутри подсказки: найденный пункт,
 * если он глубже («третий секрет»), иначе сама подсказка.
 */
export const глубже = (метка, блок) => (блок.length > метка.length && метка.every((к, i) => блок[i] === к) ? блок : метка);

const пустое = (v) => v === undefined || v === null || (typeof v === 'string' && /^\s*(?:empty|none|null|nc)?\s*$/i.test(v))
  || (Array.isArray(v) && !v.some(x => !пустое(x))) || (объект(v) && !Object.values(v).some(x => !пустое(x)));
/** Есть ли в этом HUD что-то по пути. */
export const естьПоПути = (hud, путь) => !!путь && !пустое(взять(hud, путь));

/** Почему блок не правится: HUD считает его сам. */
export const ПОЧЕМУ_НЕТ = {
  norms: ['Это нормы по возрасту', 'HUD берёт их из возраста малыша. Исправьте возраст или дату рождения — нормы пересчитаются.'],
  shop: ['Это каталог', 'Меню и витрины HUD составил сам, в сюжете их нет. Нужны другие — «Обновить» внутри приложения.'],
  order: ['Этот заказ сделан в приложении', 'Поправить его можно в последнем ответе: откройте там «В пути» и нажмите на заказ.'],
  music: ['Музыку подбирает HUD', 'В ответе модели её нет. Треки и плейлисты меняются кнопками в самом приложении.'],
  album: ['Это снимок из альбома', 'Снимок и подпись к нему хранит HUD, в ответе модели их нет. Убрать снимок можно кнопкой под ним.'],
  phonest: ['Это операция из Phone-ST', 'Её ведёт сам Phone-ST, в HUD такой строки нет. Исправить её можно там.'],
  count: ['Это считает HUD', 'В ответе модели такой строки нет. Исправьте то, из чего она посчитана.'],
};
