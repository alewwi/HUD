// render/bank-feed.js — ходы кошелька для банка (render/bank.js) из чата.
//
// Банк считает зарплаты, счета, траты по месяцам и график баланса по прошлым
// ходам. Здесь — кошельки владельца телефона из прошлых HUD (тот же разбор с
// кэшем, что у переноса, carryover.js) в кодах модели: { dt, wl: { bl, cu,
// lv, inc, bil, trx } }. Последний ход — кошелёк этого HUD как его показывает
// телефон (с переводами и оплатами доставки).

import { разборХода, ходТелефона } from './carryover.js?v=23.91.43-species.1';
import { неМеньшеТелефона } from './phone-depth.js?v=23.91.43-species.1';
import { namesLikelySame } from '../names.js?v=23.91.43-species.1';
import { сверка, напоминания, датаСцены as датаСценыЧислом } from './wallet-plan-logic.js?v=23.91.43-species.1';

const ГЛУБИНА = 300;
const список = (v) => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const строка = (v) => (v == null ? '' : String(v));

/**
 * Кошелёк HUD (schema.js) → коды банка. Пропущенные доходы и счета не
 * пишем: модель порой пропускает их в ходе, и план месяца не должен
 * пропадать. Пустой список, написанный явно (уволили, кредит закрыт), —
 * пишем: с этого хода план без них.
 */
export function кодыКошелька(w) {
  if (!w || typeof w !== 'object') return {};
  const wl = { bl: строка(w.balance), cu: строка(w.currency), lv: строка(w.level),
    trx: список(w.transactions).map(т => ({ ti: строка(т.title), am: строка(т.amount), tm: строка(т.time), nte: строка(т.note), ...(т.__изПереписки ? { см: т.__изПереписки } : {}), ...(т.__доставка ? { зак: true } : {}), ...(т.__phoneST || Number.isInteger(т.__ход) ? { phst: true } : {}) })) };
  const inc = список(w.income).map(п => ({ ti: строка(п.title), am: строка(п.amount), dd: строка(п.days) }));
  const bil = список(w.bills).map(п => ({ ti: строка(п.title), am: строка(п.amount), dd: строка(п.days), kd: строка(п.kind), ...(п.since ? { sn: строка(п.since) } : {}) }));
  if (inc.length || Array.isArray(w.income)) wl.inc = inc;
  if (bil.length || Array.isArray(w.bills)) wl.bil = bil;
  return wl;
}

// Кошелёк владельца в разобранном ходе: его телефон (основной или второй).
// Телефон без имени владельца — основной, как в самом HUD.
function кошелёкХода(d, владелец) {
  const телефоны = [d && d.phone, d && d.phone2 && d.phone2.phone].filter(т => т && typeof т === 'object');
  const имя = String(владелец || '').trim();
  const свой = имя && телефоны.find(т => String(т.owner || '').trim() && namesLikelySame(String(т.owner).trim(), имя));
  const т = свой || (телефоны[0] && !String(телефоны[0].owner || '').trim() ? телефоны[0] : null);
  return т && т.wallet && typeof т.wallet === 'object' ? т.wallet : null;
}

/**
 * Ходы кошелька до сообщения mesId (не включая) и сам этот ход последним.
 * Без чата (пример «Кастомизации») — один этот ход.
 */
export function ходыКошелька(mesId, владелец, кошелёк, датаСцены, чат = null) {
  const ходы = [];
  if (!Array.isArray(чат)) {
    try { чат = Number.isInteger(mesId) ? (globalThis.SillyTavern?.getContext?.()?.chat || []) : []; } catch (_) { чат = []; }
  }
  if (!Number.isInteger(mesId)) чат = [];
  const глубина = неМеньшеТелефона(ГЛУБИНА);
  for (let j = Math.min(mesId, чат.length) - 1, n = 0; j >= 0 && n < глубина; j--) {
    const m = чат[j];
    if (!m || m.is_user) continue;
    n++;
    let d = null;
    try { d = ходТелефона(m); } catch (_) { d = null; }
    const w = d && кошелёкХода(d, владелец);
    const дата = d && d.scene && d.scene['Дата'];
    if (!w || !дата) continue;
    ходы.push({ dt: строка(дата), hm: строка(d.scene['Время']), wl: кодыКошелька(w), j });
  }
  ходы.reverse();
  // Кошелёк из Phone-ST (phone-st-link.js): все операции приходят разом, у
  // каждой — номер сообщения (__ход). Раскладываем их по своим ходам с датой
  // сцены того хода, как «Быт». Иначе вся история банка вставала на сегодня:
  // у Ness Fork нет сюжетного времени операций.
  const свои = [], поХоду = new Map();
  for (const т of список(кошелёк && кошелёк.transactions)) {
    const j = т.__ход;
    if (!Number.isInteger(j) || !Number.isInteger(mesId) || j >= mesId) { свои.push(т); continue; }
    if (!поХоду.has(j)) поХоду.set(j, []);
    поХоду.get(j).push(т);
  }
  if (поХоду.size) {
    const датаХода = (j) => {
      for (let k = Math.min(j, чат.length - 1), n = 0; k >= 0 && n < 6; k--, n++) {
        const m = чат[k];
        if (!m || m.is_user) continue;
        let d = null;
        try { d = ходТелефона(m); } catch (_) { d = null; }
        const дата = d && d.scene && d.scene['Дата'];
        if (дата) return строка(дата);
      }
      return '';
    };
    for (const [j, операции] of поХоду) {
      const дата = датаХода(j);
      if (!дата) { свои.push(...операции); continue; }
      ходы.push({ dt: дата, wl: кодыКошелька({ transactions: операции }), j });
    }
    ходы.sort((a, b) => a.j - b.j);
  }
  // Счета Phone-ST (__phoneST) приходят только в этот ход. Без даты начала
  // банк счёл бы их заведёнными сегодня и не спросил бы за прошедшие дни
  // месяца; Phone-ST напоминает за весь текущий месяц сцены — так и считаем.
  let итог = поХоду.size ? { ...кошелёк, transactions: свои } : кошелёк;
  const t = датаСценыЧислом(датаСцены);
  if (Number.isFinite(t) && список(итог && итог.bills).some(п => п.__phoneST)) {
    const д = new Date(t), начало = `01.${String(д.getUTCMonth() + 1).padStart(2, '0')}.${д.getUTCFullYear()}`;
    итог = { ...итог, bills: итог.bills.map(п => (п.__phoneST ? { ...п, since: начало } : п)) };
  }
  let hm = '';
  try { const d = Number.isInteger(mesId) && чат[mesId] ? разборХода(чат[mesId]) : null; hm = строка(d && d.scene && d.scene['Время']); } catch (_) { /* без времени — по дню */ }
  ходы.push({ dt: строка(датаСцены), hm, wl: кодыКошелька(итог) });
  return ходы;
}

/**
 * Напоминания модели к ответу на месте цель (turn-notes.js): зарплаты и счета
 * из плана кошелька, срок которых прошёл, а операции нет. По последнему HUD
 * до цели — каждый телефон в нём (основной и второй).
 */
export function напоминанияКошельков(чат, цель) {
  if (!Array.isArray(чат)) return [];
  for (let j = Math.min(цель, чат.length) - 1, n = 0; j >= 0 && n < 30; j--) {
    const m = чат[j];
    if (!m || m.is_user) continue;
    n++;
    let d = null;
    try { d = ходТелефона(m); } catch (_) { d = null; }
    if (!d) continue;
    const дата = d.scene && d.scene['Дата'];
    const итог = [];
    for (const т of [d.phone, d.phone2 && d.phone2.phone]) {
      if (!т || typeof т !== 'object' || !т.wallet || typeof т.wallet !== 'object') continue;
      const владелец = String(т.owner || '').trim();
      const ходы = ходыКошелька(j, владелец, т.wallet, дата, чат);
      for (const строка of напоминания(сверка(ходы, ходы.length - 1))) итог.push(`${владелец ? владелец + "'s wallet" : 'Wallet'}: ${строка}`);
    }
    return итог;
  }
  return [];
}
