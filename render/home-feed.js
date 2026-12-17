// hud-manager/render/home-feed.js — «Дом» из чата.
//
// Модель пишет жильё владельца телефона (phn.hm) один раз и снова — только
// когда что-то меняется: переезд, новый сосед, другой поставщик. Здесь:
//   • последнее жильё владельца из прошлых HUD (тот же разбор с кэшем, что у
//     переноса, carryover.js);
//   • дни для счётчиков: погода сцены, ночи дома и вне дома (где владелец
//     поздно вечером и ночью), душ, готовка и стирка из «Быта» (life.js);
//   • оплаты счетов — операции кошелька владельца (bank-feed.js);
//   • напоминания модели (turn-notes.js): долги, срок сегодня, перерасчёт и
//     «жильё уже записано — hm не повторяй».
// Расчёт — home-logic.js, вид — home.js.

import { разборХода } from './carryover.js?v=23.90.94-species.1';
import { namesLikelySame } from '../names.js?v=23.90.94-species.1';
import { развернутьHUD } from '../offload.js?v=23.90.94-species.1';
import { телефонИгрокаИзPhoneST, кошелёкPhoneST } from '../phone-st-link.js?v=23.90.94-species.1';
import { владелецИгрок } from '../phone-owner.js?v=23.90.94-species.1';
import { settings } from '../settings.js?v=23.90.94-species.1';
import { журналБыта, температураИз, видыПогоды } from './life.js?v=23.90.94-species.1';
import { ходыКошелька } from './bank-feed.js?v=23.90.94-species.1';
import { историяОпераций, датаСцены } from './wallet-plan-logic.js?v=23.90.94-species.1';
import { разобратьДом, сводкаДома, напоминанияДома, ВИДЫ } from './home-logic.js?v=23.90.94-species.1';

const ДЕНЬ = 864e5;
const ГЛУБИНА = 300;
// Разрыв без ходов дольше — «полгода спустя»: дни дома начинаются заново.
const РАЗРЫВ = 45;
const текст = (v) => String(v ?? '').trim();

/** Телефоны хода: основной и второй (phx). */
function телефоныХода(d) {
  return [d && d.phone, d && d.phone2 && d.phone2.phone].filter(т => т && typeof т === 'object');
}
// Свой телефон игрока: «{{user}}» в промпте и имя игрока после разбора — один владелец.
const тотВладелец = (т, владелец) => {
  const а = текст(т && т.owner), б = текст(владелец);
  if (!а && !б) return true;
  if (!а || !б) return false;
  return namesLikelySame(а, б) || (владелецИгрок(а) && владелецИгрок(б));
};

// Телефоны с жильём по каждому ходу: жильё пишут один раз и не повторяют,
// так что искать его приходится до начала чата. Общий кэш разборов держит
// 400 ходов, и проход по длинному чату вытеснял бы его у всего HUD; здесь
// о ходе помним только, есть ли в нём жильё, пока текст хода тот же.
// Без ключа жилья (hm, после разворота кодов — home) ход не разбираем вовсе:
// на длинном чате это тысячи разборов при первом открытии.
const жильёХода = new WeakMap();
const КЛЮЧ_ЖИЛЬЯ = /(?:^|[^\p{L}\p{N}_])(?:hm|home)["']?\s*[:=]/iu;
function телефоныСЖильём(m) {
  const з = жильёХода.get(m);
  if (з && з.mes === m.mes) return з.тел;
  let d = null;
  let сКлючом = true;
  try { сКлючом = КЛЮЧ_ЖИЛЬЯ.test(развернутьHUD(текст(m.mes))); } catch (_) { сКлючом = true; }
  if (сКлючом) { try { d = разборХода(m); } catch (_) { d = null; } }
  const тел = d ? телефоныХода(d).filter(x => x.home) : [];
  жильёХода.set(m, { mes: m.mes, тел });
  return тел;
}

/**
 * Последнее жильё владельца до сообщения конец (не включая): { hm, j } или
 * null. Жильё этого хода (свой телефон уже разобран) — сразу. Глубина не
 * ограничена: модели сказано не повторять hm (напоминанияДомов).
 */
export function последнееЖильё(чат, конец, владелец, свой = null) {
  if (свой && свой.home) return { hm: свой.home, j: конец };
  if (!Array.isArray(чат)) return null;
  for (let j = Math.min(конец, чат.length) - 1; j >= 0; j--) {
    const m = чат[j];
    if (!m || typeof m !== 'object' || m.is_user) continue;
    const т = телефоныСЖильём(m).find(x => тотВладелец(x, владелец));
    if (т) return { hm: т.home, j };
  }
  return null;
}

// Дома ли: место сцены похоже на адрес жилья («Квартира на Бикон-стрит,
// кухня») или это голое «дома», «квартира», «спальня» без чужого хозяина.
// «Дом родителей», «кухня ресторана» — не дома.
const ГОЛОЕ = /^(?:(?:у себя )?дома?|домой|у себя|(?:моя |своя )?квартира|(?:моя |своя )?(?:спальня|кухня|гостиная|ванная(?: комната)?|прихожая|балкон|детская)|(?:at )?home|(?:my |the |our )?(?:apartment|flat|house|bedroom|kitchen|living room|bathroom|hallway|balcony))$/iu;
const СЛОВА_АДРЕСА = (ad) => текст(ad).toLowerCase().replace(/ё/g, 'е').split(/[^\p{L}\p{N}]+/u)
  .filter(w => w.length >= 4 && !/^(?:квартир|apartment|house|street|улиц|проспект|avenue|road)/.test(w)).map(w => w.slice(0, Math.max(4, w.length - 2)));
function домаЛи(место, слова) {
  const s = текст(место).toLowerCase().replace(/ё/g, 'е');
  if (!s) return null;
  if (слова.some(w => s.includes(w))) return true;
  // Первая часть до запятой: «Кухня, утро» — та же кухня.
  return ГОЛОЕ.test(s.split(/[,(—–-]/)[0].replace(/[.!]+$/, '').trim());
}

/** Градусы сцены: число из погоды, иначе по словам (мороз, жара…), иначе null. */
function градусыСцены(сцена) {
  const погода = текст(сцена && сцена['Погода']);
  if (!погода) return null;
  const t = температураИз(погода);
  if (t !== null) return t;
  const в = видыПогоды(погода);
  return в.includes('мороз') ? -8 : в.includes('жара') ? 30 : в.includes('холод') ? 4 : null;
}

function местоВладельца(d, владелец) {
  if (владелецИгрок(владелец) || !текст(владелец)) return текст(d.user && d.user['Место']);
  const к = (Array.isArray(d.characters) ? d.characters : []).find(c => c && c['Имя'] && namesLikelySame(c['Имя'], владелец));
  return к ? текст(к['Место']) : '';
}

/**
 * Дни для счётчиков к ходу (конец — не включая): [{ t, tC, дома, люди, душ,
 * еда, стирка, душЛог, едаЛог, стиркаЛог, оценка }] по порядку. Дни без
 * ходов между известными — по соседям (оценка: true).
 */
export function дниДома(чат, конец, дом, владелец, ad = '') {
  if (!Array.isArray(чат) || !дом) return [];
  const слова = СЛОВА_АДРЕСА(ad);
  const поДням = new Map();
  const день = (t) => { if (!поДням.has(t)) поДням.set(t, { градусы: [], ночь: null, днём: null }); return поДням.get(t); };
  for (let j = Math.min(конец, чат.length) - 1, n = 0; j >= 0 && n < ГЛУБИНА; j--) {
    const m = чат[j];
    if (!m || m.is_user) continue;
    n++;
    let d = null;
    try { d = разборХода(m); } catch (_) { d = null; }
    const сцена = d && d.scene;
    const t0 = датаСцены(сцена && сцена['Дата']);
    if (!Number.isFinite(t0)) continue;
    const ч = текст(сцена['Время']).match(/(\d{1,2})[:.](\d{2})/);
    const час = ч ? +ч[1] : 12;
    const дн = день(t0);
    const г = градусыСцены(сцена);
    if (г !== null) дн.градусы.push(г);
    const дома = домаЛи(местоВладельца(d, владелец), слова);
    if (дома === null) continue;
    // Ночь: с 22:00 — ночь этого дня, до 06:00 — прошлого. Дома хоть раз — дома.
    const ночь = час >= 22 ? дн : час < 6 ? день(t0 - ДЕНЬ) : null;
    if (ночь) ночь.ночь = ночь.ночь === true ? true : дома;
    else дн.днём = дн.днём === true ? true : дома;
  }
  if (!поДням.size) return [];
  // События «Быта»: душ, еда, стирка по дням.
  const лог = new Map();
  try {
    const ж = журналБыта(чат, Math.min(конец, чат.length));
    for (const с of (ж && ж.события) || []) {
      const к = с.вид === 'wash' ? 'душЛог' : с.вид === 'eat' ? 'едаЛог' : с.вид === 'laundry' ? 'стиркаЛог' : '';
      if (!к || !Number.isFinite(с.t)) continue;
      const t = Math.floor(с.t / ДЕНЬ) * ДЕНЬ;
      if (!лог.has(t)) лог.set(t, { душЛог: 0, едаЛог: 0, стиркаЛог: 0 });
      лог.get(t)[к]++;
    }
  } catch (_) { /* без «Быта» — по жильцам */ }
  const ключи = [...поДням.keys()].sort((a, b) => a - b);
  // Длинный разрыв — начинаем после него.
  let начало = 0;
  for (let i = 1; i < ключи.length; i++) if ((ключи[i] - ключи[i - 1]) / ДЕНЬ > РАЗРЫВ) начало = i;
  const первый = ключи[начало], последний = ключи[ключи.length - 1];
  const итог = [];
  let tC = null, дома = true;
  for (let t = первый; t <= последний; t += ДЕНЬ) {
    const дн = поДням.get(t);
    if (дн && дн.градусы.length) tC = Math.round(дн.градусы.reduce((с, x) => с + x, 0) / дн.градусы.length);
    // Ночь известна — по ней; только день — дома, если днём дома; иначе как вчера.
    if (дн && дн.ночь !== null) дома = дн.ночь;
    else if (дн && дн.днём === true) дома = true;
    const л = лог.get(t) || { душЛог: 0, едаЛог: 0, стиркаЛог: 0 };
    итог.push({
      t, tC, дома, люди: дом.люди,
      душ: дома ? Math.max(л.душЛог, дом.люди) : 0,
      еда: дома ? Math.max(1, Math.min(3, л.едаЛог)) : 0,
      стирка: дома ? л.стиркаЛог : 0,
      ...л, оценка: !дн,
    });
  }
  return итог;
}

/** Валюта кошелька владельца (символ или код), если есть. */
const валютаКошелька = (w) => текст(w && w.currency);

// Кэш сводок: одна и та же карточка рисует телефон не раз. Ключ по
// последнему ходу мало: правка старого хода (жильё, оплата) или другой чат
// той же длины отдавали старую сводку. Поэтому рядом с ключом лежат тексты
// всех ходов до карточки: правка, свайп или удаление дают другую строку, а
// та же строка сравнивается по ссылке — без разбора и без общего кэша.
const кэш = new Map();
const следыЧата = (чат, mesId) => {
  const с = [];
  for (let j = 0; j <= mesId && j < чат.length; j++) {
    const m = чат[j];
    с.push(m && typeof m === 'object' ? m.mes : m);
  }
  return с;
};
const теЖеСледы = (а, б) => а.length === б.length && а.every((x, i) => x === б[i]);

/**
 * Сводка «Дома» для телефона в ходе mesId: { св, валюта, место } или null
 * (жилья нет). владелец — phn.ow; телефон — разобранный телефон этого хода.
 */
export function домТелефона(чат, mesId, телефон, владелец, датаСценыСтрокой) {
  if (!Array.isArray(чат) || !Number.isInteger(mesId)) return null;
  const жильё = последнееЖильё(чат, mesId, владелец, телефон);
  if (!жильё) return null;
  const дом = разобратьДом(жильё.hm);
  if (!дом) return null;
  const сейчас = датаСцены(датаСценыСтрокой);
  if (!Number.isFinite(сейчас)) return null;
  const м = чат[mesId];
  // Кошелёк в ключе: карточка может дополнить его планом из метаданных чата,
  // и тот же ход даёт другие операции и валюту.
  let кошелёкКлюч = '';
  try { кошелёкКлюч = JSON.stringify(телефон && телефон.wallet || null); } catch (_) { кошелёкКлюч = String(Math.random()); }
  const ключ = [mesId, чат.length, м && м.swipe_id, текст(м && м.mes).length, владелец, датаСценыСтрокой, кошелёкКлюч].join('|');
  const следы = следыЧата(чат, mesId);
  const было = кэш.get(ключ);
  if (было && теЖеСледы(было.следы, следы)) return было.итог;
  const дни = дниДома(чат, mesId + 1, дом, владелец, жильё.hm.ad);
  const кошелёк = телефон && телефон.wallet;
  let trx = [];
  try {
    const ходы = ходыКошелька(mesId, владелец, кошелёк || {}, датаСценыСтрокой, чат);
    trx = историяОпераций(ходы, ходы.length - 1, 400).map(о => ({ ti: о.ti, am: String(о.n), t: о.t }));
  } catch (_) { trx = []; }
  const св = сводкаДома(дом, дни, сейчас, trx);
  // Валюта тарифов — та, в которой модель пишет кошелёк в HUD (этот ход или
  // ход с жильём); кошелёк телефона может прийти из Phone-ST в своей валюте
  // (рубли в Бостоне), и экран расходился бы с заметкой модели.
  const валютаHUD = (j) => {
    try {
      const d = Number.isInteger(j) && чат[j] && !чат[j].is_user ? разборХода(чат[j]) : null;
      const т = d && телефоныХода(d).find(x => тотВладелец(x, владелец));
      return валютаКошелька(т && т.wallet);
    } catch (_) { return ''; }
  };
  const валюта = валютаHUD(mesId) || валютаHUD(жильё.j) || валютаКошелька(кошелёк);
  const итог = св ? { св, валюта, место: { ad: текст(жильё.hm.ad), площадь: текст(жильё.hm.ar) } } : null;
  кэш.delete(ключ);
  if (кэш.size > 24) кэш.delete(кэш.keys().next().value);
  кэш.set(ключ, { следы, итог });
  return итог;
}

const деньгиМодели = (n, валюта) => (Math.round(n * 100) / 100).toFixed(Math.abs(n) >= 1000 ? 0 : 2) + (валюта ? ' ' + валюта : '');

// Старый чат, начатый до «Дома»: жильё модель пишет «когда дом станет важен»
// и может так и не написать. Просим один раз на владельца телефона — в
// метаданных чата номер хода, куда ушла просьба. Тот же ход (свайп) и ход
// раньше записанного (сообщения удалили) получают её снова; мир без счетов
// не слышит её каждый ход.
const КЛЮЧ_СПРОСИЛИ = 'tavernosHudHomeAsked';
function спроситьЖильё(владелец, цель) {
  let мета = null;
  try { мета = globalThis.SillyTavern?.getContext?.()?.chatMetadata || null; } catch (_) { мета = null; }
  if (!мета) return true;
  const к = текст(владелец).toLowerCase() || '{{char}}';
  const все = мета[КЛЮЧ_СПРОСИЛИ] && typeof мета[КЛЮЧ_СПРОСИЛИ] === 'object' && !Array.isArray(мета[КЛЮЧ_СПРОСИЛИ]) ? мета[КЛЮЧ_СПРОСИЛИ] : {};
  const был = Object.keys(все).find(x => x === к || namesLikelySame(x, к));
  if (был !== undefined && Number.isInteger(все[был]) && все[был] < цель) return false;
  if (был !== undefined && был !== к) delete все[был];
  все[к] = цель;
  мета[КЛЮЧ_СПРОСИЛИ] = все;
  try { const ctx = globalThis.SillyTavern?.getContext?.(); (ctx?.saveMetadataDebounced || ctx?.saveMetadata)?.call(ctx); } catch (_) { /* сохранится со следующей записью чата */ }
  return true;
}

/**
 * Напоминания модели к ответу на месте цель: по последнему HUD до цели —
 * каждый телефон с жильём. Первая строка о телефоне — что жильё уже
 * записано и повторять hm не нужно. Телефон без жилья — разовая просьба
 * записать hm (спроситьЖильё).
 */
export function напоминанияДомов(чат, цель) {
  if (!Array.isArray(чат)) return [];
  for (let j = Math.min(цель, чат.length) - 1, n = 0; j >= 0 && n < 30; j--) {
    const m = чат[j];
    if (!m || m.is_user) continue;
    n++;
    let d = null;
    try { d = разборХода(m); } catch (_) { d = null; }
    if (!d) continue;
    const дата = d.scene && d.scene['Дата'];
    const итог = [];
    for (const т of телефоныХода(d)) {
      const владелец = текст(т.owner);
      const жильё = последнееЖильё(чат, j, владелец, т);
      const дом = жильё && разобратьДом(жильё.hm);
      const кто = владелец ? `${владелец}'s home` : 'Home';
      if (!дом) {
        // Пустой телефон разбор собирает и без phn — просим только у живого.
        const живой = владелец || Object.values(т).some(x => Array.isArray(x) ? x.length : x && typeof x === 'object');
        if (живой && спроситьЖильё(владелец, цель)) итог.push(`${кто} is not on file yet. If the owner has a home of their own that gets utility bills, write hm once in this reply from what the story already shows — where it is, who lives there, which providers bill it; then HUD keeps it. If homes get no such bills here, leave hm out. This reminder is sent once`);
        continue;
      }
      const услуги = дом.услуги.map(у => у.вид).filter((в, i, все) => все.indexOf(в) === i);
      итог.push(`${кто} is on file (${текст(жильё.hm.ad) || дом.тип}, ${дом.люди} living there; ${услуги.join(', ')}): HUD keeps it — write hm again only if something changes (a move, a flatmate, a new provider or tariff)`);
      const д = домТелефона(чат, j, т, владелец, дата);
      const валюта = д ? д.валюта : '';
      // Кошелёк игрока из Phone-ST: модели сказано его не писать (prompt.js).
      let банкСам = false;
      try { банкСам = владелецИгрок(владелец || '{{user}}') && телефонИгрокаИзPhoneST() && !!кошелёкPhoneST(); } catch (_) { банкСам = false; }
      for (const с of напоминанияДома(д && д.св, (x) => деньгиМодели(x, валюта), { банкСам })) итог.push(`${кто}: ${с}`);
    }
    return итог;
  }
  return [];
}

// --- Счета «Дома» в банке Phone-ST -----------------------------------------
// Кошелёк игрока ведёт Phone-ST: модель операций не пишет, игрок платит сам в
// банке телефона. Чтобы не вбивать квитанцию руками, каждый счёт месяца HUD
// кладёт в банк форка разовым платежом — как «Добавить платёж» там: название —
// поставщик, сумма — к оплате, дата — срок (в срок форк скажет «Пора
// оплатить»). «Внести платёж» в форке даёт операцию с тем же названием —
// «Дом» узнаёт её и закрывает счёт. Наши платежи помечены полем hudHome.
const МЕТКА_PHONE_ST = 'hudHome';
const КЛЮЧ_ВЫСТАВЛЕНЫ = 'tavernosHudHomeBills';
const КОД_ВАЛЮТЫ = {
  '₽': 'RUB', 'руб': 'RUB', 'р': 'RUB', '$': 'USD', '€': 'EUR', '£': 'GBP', '¥': 'JPY', '₸': 'KZT',
  '₴': 'UAH', 'br': 'BYN', '₺': 'TRY', '₹': 'INR', '₩': 'KRW', 'a$': 'AUD', 'c$': 'CAD', 'chf': 'CHF',
};
const кодВалюты = (в) => { const s = текст(в).toLowerCase().replace(/\.$/, ''); return КОД_ВАЛЮТЫ[s] || s.toUpperCase(); };
const датаISO = (t) => new Date(t).toISOString().slice(0, 10);
const банкPhoneST = () => {
  try {
    const б = globalThis.SillyTavern?.getContext?.()?.chatMetadata?.glassphone?.bank;
    return б && typeof б === 'object' && !Array.isArray(б) ? б : null;
  } catch (_) { return null; }
};

function связьБанка(д) {
  if (!д || !д.св) return null;
  let кош = null;
  try { кош = телефонИгрокаИзPhoneST() ? кошелёкPhoneST() : null; } catch (_) { кош = null; }
  const б = кош && банкPhoneST();
  return б ? { б, банк: текст(кош.currency), совпала: !!д.валюта && кодВалюты(д.валюта) === кодВалюты(кош.currency) } : null;
}

/**
 * Для экрана «Дома» на телефоне игрока: null — связи с банком форка нет;
 * { валюта: true } — счета уходят в банк телефона; { валюта: false, банк } —
 * банк в другой валюте, счета туда не кладём (доллары стали бы рублями).
 */
export function банкДомаPhoneST(д) {
  const с = связьБанка(д);
  return с ? { валюта: с.совпала, банк: с.банк } : null;
}

/**
 * Свести счета «Дома» (д — из домТелефона, телефон игрока, последний ход) с
 * разовыми платежами банка Phone-ST. Отдаёт то же, что банкДомаPhoneST, и
 * для валюты true — счётов: сколько наших неоплаченных в банке.
 */
export function счетаДомаВPhoneST(д) {
  const с = связьБанка(д);
  if (!с || !с.совпала) return с ? { валюта: false, банк: с.банк } : null;
  const б = с.б;
  if (!Array.isArray(б.recurring)) б.recurring = [];
  // Какие счета HUD уже выставлял — в своих метаданных чата: счёт, который
  // игрок сам удалил в банке телефона, второй раз не появится.
  let мета = null;
  try { мета = globalThis.SillyTavern?.getContext?.()?.chatMetadata || null; } catch (_) { мета = null; }
  const выставлены = мета && Array.isArray(мета[КЛЮЧ_ВЫСТАВЛЕНЫ]) ? мета[КЛЮЧ_ВЫСТАВЛЕНЫ] : [];
  if (мета && !Array.isArray(мета[КЛЮЧ_ВЫСТАВЛЕНЫ])) мета[КЛЮЧ_ВЫСТАВЛЕНЫ] = выставлены;
  if (свестиСчетаPhoneST(б.recurring, д.св, выставлены)) {
    try { const ctx = globalThis.SillyTavern?.getContext?.(); (ctx?.saveMetadataDebounced || ctx?.saveMetadata)?.call(ctx); } catch (_) { /* сохранится со следующей записью чата */ }
  }
  return { валюта: true, банк: с.банк, счетов: б.recurring.filter(x => x && x[МЕТКА_PHONE_ST] && !x.paidAt).length };
}

/**
 * Само сведение: recurring — массив платежей банка форка (меняется на месте),
 * св — сводка «Дома», выставлены — ключи счетов, которые HUD уже клал в банк
 * (меняется на месте). true — что-то поменяли. В названии счёта — месяц
 * («Harbor Gas · 11.2026»): оплата старого долга не закроет счёт этого
 * месяца (home-logic.js очкиОплаты).
 */
export function свестиСчетаPhoneST(recurring, св, выставлены = []) {
  if (!Array.isArray(recurring) || !св || !Array.isArray(выставлены)) return false;
  const б = { recurring };
  const сейчас = св.сейчас;
  const мНач = Date.UTC(new Date(сейчас).getUTCFullYear(), new Date(сейчас).getUTCMonth(), 1);
  const нужные = new Map();
  for (const к of св.конверты) {
    if (!['wait', 'today', 'late', 'part'].includes(к.статус)) continue;
    const сумма = Math.round((к.статус === 'part' ? к.остаток : к.сумма) * 100) / 100;
    if (!(сумма > 0)) continue;
    const дата = датаISO(к.срок);
    const месяц = `${дата.slice(5, 7)}.${дата.slice(0, 4)}`;
    нужные.set(к.ключ + '|' + дата.slice(0, 7), { name: `${текст(к.ti).slice(0, 30) || 'ЖКХ'} · ${месяц}`, amount: сумма, date: дата, day: Number(дата.slice(8)) });
  }
  let менял = false;
  const запомнить = (ключ) => { if (!выставлены.includes(ключ)) { выставлены.push(ключ); менял = true; } };
  const забыть = (ключ) => { const i = выставлены.indexOf(ключ); if (i >= 0) { выставлены.splice(i, 1); менял = true; } };
  for (const р of б.recurring.filter(x => x && typeof x === 'object' && x[МЕТКА_PHONE_ST])) {
    const н = нужные.get(р[МЕТКА_PHONE_ST]);
    const оплачен = !!р.paidAt;
    запомнить(р[МЕТКА_PHONE_ST]);
    if (н) {
      нужные.delete(р[МЕТКА_PHONE_ST]);
      // Тариф или жильё поправили — неоплаченный счёт следует за «Домом».
      if (!оплачен && (р.amount !== н.amount || р.name !== н.name || р.date !== н.date)) { Object.assign(р, н); менял = true; }
      continue;
    }
    // Счёта этого месяца больше нет (оплачен иначе, жильё сменилось, свайп) —
    // неоплаченный убираем. Долг прошлых месяцев остаётся в банке, пока его
    // не оплатят; оплаченные храним три месяца.
    const месяцСчёта = Date.parse(р.date || '');
    const убрать = оплачен ? месяцСчёта < мНач - 92 * ДЕНЬ : !(месяцСчёта < мНач);
    // Убрали сами — забываем: вернётся счёт (свайп назад) — выставим снова.
    if (убрать) { б.recurring.splice(б.recurring.indexOf(р), 1); забыть(р[МЕТКА_PHONE_ST]); менял = true; }
  }
  for (const [ключ, н] of нужные) {
    // Выставляли, а в банке его нет — игрок удалил сам: не навязываем.
    if (выставлены.includes(ключ)) continue;
    б.recurring.push({ id: 'hudhome-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ...н, repeat: 'once', category: 'жильё', lastPaidMonth: null, [МЕТКА_PHONE_ST]: ключ });
    запомнить(ключ);
    менял = true;
  }
  // Память о старых месяцах не копится: держим последние 120 ключей.
  if (выставлены.length > 120) { выставлены.splice(0, выставлены.length - 120); менял = true; }
  return менял;
}

/**
 * «Дом» телефона игрока в последнем ходе с HUD — для синхронизации с банком
 * Phone-ST. Кошелёк — как на экране: из Phone-ST (там видны оплаты игрока).
 */
export function домИгрокаСейчас(чат) {
  if (!Array.isArray(чат)) return null;
  for (let j = чат.length - 1, n = 0; j >= 0 && n < 30; j--) {
    const m = чат[j];
    if (!m || m.is_user) continue;
    n++;
    let d = null;
    try { d = разборХода(m); } catch (_) { d = null; }
    if (!d) continue;
    // Свой телефон игрока; если модель его не пишет (его ведёт Phone-ST) —
    // пустой: жильё «Дом» найдёт в ходах раньше.
    const т = телефоныХода(d).find(x => владелецИгрок(текст(x.owner) || '{{user}}')) || { owner: '{{user}}' };
    // Целиком, как на экране последней карточки (сPhoneST): оплата в форке
    // бывает и после последнего ответа модели.
    let кош = null;
    try { кош = кошелёкPhoneST(); } catch (_) { кош = null; }
    return домТелефона(чат, j, кош ? { ...т, wallet: кош } : т, текст(т.owner) || '{{user}}', d.scene && d.scene['Дата']);
  }
  return null;
}

// Синхронизация — по событиям чата, а не при отрисовке: вкладку телефона HUD
// собирает только по первому нажатию, а счёт должен прийти в форк сразу.
let таймерСчетов = 0;
export function синхронизироватьСчетаPhoneST() {
  try {
    if (settings.enablePhone === false || settings.phoneAppHome === false) return null;
    return счетаДомаВPhoneST(домИгрокаСейчас(globalThis.SillyTavern?.getContext?.()?.chat));
  } catch (e) { console.warn('[TavernOS HUD] счета «Дома» в Phone-ST:', e); return null; }
}
function позжеСчета(мс = 400) {
  clearTimeout(таймерСчетов);
  таймерСчетов = setTimeout(синхронизироватьСчетаPhoneST, мс);
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudHomeBillsReady) {
  globalThis.__hudHomeBillsReady = true;
  const подписаться = () => {
    const ctx = globalThis.SillyTavern?.getContext?.();
    const es = ctx?.eventSource, et = ctx?.eventTypes || ctx?.event_types;
    if (!es || !et) return false;
    for (const имя of ['CHARACTER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'MESSAGE_UPDATED']) if (et[имя]) es.on(et[имя], () => позжеСчета());
    // Phone-ST находится не сразу после открытия чата — вторая попытка позже.
    if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, () => { позжеСчета(1500); setTimeout(() => позжеСчета(), 5000); });
    позжеСчета(3000);
    return true;
  };
  if (!подписаться()) setTimeout(подписаться, 2000);
}

export { ВИДЫ };
