// hud-manager/phone-st-link.js
//
// Связь с расширением Phone-ST («Телефон», автор Delidgi1, данные в
// chat_metadata.glassphone). Phone-ST — телефон {{user}}: его SMS живут
// скрытыми метками в сообщениях чата (<!--tel:sms:…-->, <!--tel:out:…-->), а
// деньги — в данных чата (bank). HUD только читает:
//  - переписки — через модуль самого Phone-ST (state.js, getThreadList): тот
//    же разбор, что видит игрок в Phone-ST, без копии его кода;
//  - кошелёк — из chat_metadata.glassphone.bank как есть. getBank() Phone-ST
//    не зовём: в чате без банка он завёл бы банк со случайным балансом.
// Показываются они в телефоне {{user}} (настройка «Чей телефон»: «юзера» или
// «юзера и персонажа») и в «Быте». Модель переписки и кошелёк {{user}} тогда
// не пишет: они и так в чате, в метках Phone-ST (prompt.js).
// Phone-ST не установлен, выключен или устроен иначе (новая версия) —
// связи нет, HUD ведёт телефон и кошелёк сам, как без него.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings } from './settings.js?v=23.90.87-species.1';
import { собратьСообщение } from './block-edit.js?v=23.90.87-species.1';
import { чейТелефон, имяИгрока } from './phone-owner.js?v=23.90.87-species.1';

let модуль = null;     // state.js Phone-ST
let папкаPhoneST = '';
let поиск = null;      // промис поиска (один на сессию)

const контекст = () => { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };
// Обычный Phone-ST тоже умеет показывать ленту, но не заменяет Ness Fork.
export function этоNessFork(имя, manifest) {
  return /(?:^|[^a-z])ness(?:[^a-z]|$)/i.test([имя, manifest?.display_name, manifest?.author, manifest?.version].join(' '));
}
function мета() {
  const м = контекст()?.chatMetadata;
  return м && м.glassphone && typeof м.glassphone === 'object' && !Array.isArray(м.glassphone) ? м.glassphone : null;
}

/**
 * Найти Phone-ST среди включённых расширений Таверны. Модуль берём по тому
 * же адресу, что и сам Phone-ST, — значит, тот же экземпляр с его кэшами.
 */
export function найтиPhoneST() {
  if (поиск) return поиск;
  поиск = (async () => {
    try {
      const ext = await import('/scripts/extensions.js');
      const имена = Array.isArray(ext.extensionNames) ? ext.extensionNames : [];
      const выкл = (ext.extension_settings && Array.isArray(ext.extension_settings.disabledExtensions)) ? ext.extension_settings.disabledExtensions : [];
      for (const имя of имена) {
        if (!String(имя).startsWith('third-party/') || выкл.includes(имя)) continue;
        let м = null;
        try { м = typeof ext.getExtensionManifest === 'function' ? ext.getExtensionManifest(имя) : null; } catch (_) { м = null; }
        const форк = этоNessFork(имя, м);
        const похоже = /Delidgi1|glass\s*phone|phone[-_ ]?st|телефон.*ness/i.test(`${имя} ${м?.display_name || ''} ${м?.author || ''}`);
        if (!похоже) continue;
        try {
          const мод = await import(`/scripts/extensions/${имя}/state.js`);
          if (мод && мод.EXT_NAME === 'glassphone' && typeof мод.getThreadList === 'function') {
            модуль ??= мод;
            if (форк) { папкаPhoneST = имя; версияPhoneST = String(м?.version || ''); break; }
          }
        } catch (_) { /* не тот или не загрузился */ }
      }
    } catch (_) { /* старая Таверна без extensions.js — связи нет */ }
    return модуль;
  })();
  return поиск;
}

/** Для тестов (tests/phone-st.mjs): подставить модуль Phone-ST или убрать (null). */
let тестовыйМодуль = false;
export function задатьМодульPhoneST(мод) { модуль = мод || null; папкаPhoneST = ''; поиск = Promise.resolve(модуль); тестовыйМодуль = true; }

export async function генераторPhoneST() {
  // Форк могли включить уже после запуска HUD: не нашли — ищем заново, а не
  // помним первый ответ всю сессию. Список расширений Таверна держит в памяти.
  if (!папкаPhoneST && поиск && !тестовыйМодуль) поиск = null;
  await найтиPhoneST();
  if (!папкаPhoneST) return null;
  try {
    const api = await import(`/scripts/extensions/${папкаPhoneST}/social.js`);
    return typeof api.generatePostImage === 'function' ? api : null;
  } catch { return null; }
}

// Класс работает и для уже открытых карточек, и для новых. Никаких запросов к модели.
// Без патча HUD (integrations/phone-st) форк рисует только по английскому
// описанию: кнопки остаются, но «Детали кадра» и ошибка до запроса говорят,
// что нужен патч (phone-image-gen.js).
export const нуженПатчPhoneST = (api) => !!api && !api.supportsHudEnglishPrompt;
// Первый патч (+hud.english.1) тоже говорит supportsHudEnglishPrompt, но
// отклоняет фото, если стиль Phone-ST или библиотека SP Imagen по-русски.
// Отличаем по версии из manifest.json: нужен .2 (integrations/phone-st/README.md).
let версияPhoneST = '';
export const патчPhoneSTУстарел = (api) => !!api && !!api.supportsHudEnglishPrompt && /\+hud\.english\.1(?!\d)/.test(версияPhoneST);
let кнопкиСледят = false;
export async function обновитьКнопкиФото() {
  // Проверяем заново при каждой смене чата, а не один раз через 2 с после запуска.
  if (!кнопкиСледят) {
    const ctx = контекст(), тип = ctx?.eventTypes?.CHAT_CHANGED ?? ctx?.event_types?.CHAT_CHANGED;
    if (тип && typeof ctx.eventSource?.on === 'function') { кнопкиСледят = true; ctx.eventSource.on(тип, () => void обновитьКнопкиФото()); }
  }
  const api = await генераторPhoneST();
  document.documentElement.classList.toggle('hud-phone-image-gen', !!api);
  return api;
}

/**
 * Все переписки {{user}} в Phone-ST, как их видит он сам, — чтобы модель не
 * приписала их телефону персонажа (phone-foreign.js). Настройка связи тут ни
 * при чём. Список общий на все карточки: помним секунду.
 */
const БЕЗ_НИТЕЙ = [];
let кэшНитей = { когда: 0, мета: null, длина: 0, мод: null, нити: БЕЗ_НИТЕЙ };
export function нитиPhoneST() {
  if (!модуль) return БЕЗ_НИТЕЙ;
  // Чат узнаём по его данным: сам массив сообщений у Таверны один на все чаты.
  const м = мета();
  if (!м) return БЕЗ_НИТЕЙ;
  const длина = контекст()?.chat?.length || 0, сейчас = Date.now();
  if (кэшНитей.мета === м && кэшНитей.длина === длина && кэшНитей.мод === модуль && сейчас - кэшНитей.когда < 1000) return кэшНитей.нити;
  let нити = БЕЗ_НИТЕЙ;
  try { const с = модуль.getThreadList(); if (Array.isArray(с)) нити = [...с]; } catch (_) { нити = БЕЗ_НИТЕЙ; }
  кэшНитей = { когда: сейчас, мета: м, длина, мод: модуль, нити };
  return нити;
}

/** Phone-ST найден и связь включена (настройка «Брать из Phone-ST»). */
export const phoneSTЕсть = () => !!модуль;
export const связьPhoneST = () => !!модуль && settings.phoneSTLink !== false;
/** Телефон {{user}} по настройке «Чей телефон» есть — ему и достаются данные Phone-ST. */
export const телефонИгрокаИзPhoneST = () => связьPhoneST() && чейТелефон() !== 'char';

const время2 = (n) => String(n).padStart(2, '0');
const деньКлюч = (д) => `${д.getFullYear()}-${д.getMonth()}-${д.getDate()}`;
function времяСтроки(д, база) {
  if (!(д instanceof Date) || !Number.isFinite(д.getTime())) return '';
  const часы = `${время2(д.getHours())}:${время2(д.getMinutes())}`;
  if (!(база instanceof Date) || !Number.isFinite(база.getTime()) || деньКлюч(д) === деньКлюч(база)) return часы;
  return `${время2(д.getDate())}.${время2(д.getMonth() + 1)}, ${часы}`;
}
function временаPhoneST() {
  try { const т = модуль && typeof модуль.getRpMessageTimes === 'function' ? модуль.getRpMessageTimes() : null; return Array.isArray(т) ? т : []; } catch (_) { return []; }
}

/**
 * Переписки Phone-ST в виде chatsMap HUD (после разбора): ключ — имя
 * собеседника или группы, owner — {{user}}, messages — строки, как их пишет
 * модель. доХода — номер сообщения чата: только то, что было к этому ходу.
 * null — связи нет.
 */
export function перепискиPhoneST(доХода = Infinity) {
  if (!связьPhoneST() || !мета()) return null;
  let список;
  try { список = модуль.getThreadList(); } catch (_) { return null; }
  if (!Array.isArray(список)) return null;
  const игрок = имяИгрока() || '{{user}}';
  const времена = временаPhoneST();
  const конец = Number.isFinite(доХода) ? доХода : времена.length - 1;
  // «Сейчас» для подписи времени: у Ness Fork нет getRpMessageTimes — берём
  // самое позднее сюжетное время сообщений к этому ходу. Без него сообщение
  // вчерашнего дня подписывалось только часами, как сегодняшнее.
  let база = времена[Math.max(0, Math.min(конец, времена.length - 1))];
  if (!(база instanceof Date)) {
    let поздний = -Infinity;
    for (const т of список) for (const м of (т && Array.isArray(т.messages) ? т.messages : [])) {
      if (!м || (Number.isFinite(доХода) && Number(м.idx) > доХода)) continue;
      const мс = м.time instanceof Date ? м.time.getTime() : (м.time ? new Date(м.time).getTime() : NaN);
      if (Number.isFinite(мс) && мс > поздний) поздний = мс;
    }
    база = Number.isFinite(поздний) ? new Date(поздний) : undefined;
  }
  const чаты = {};
  for (const т of список) {
    if (!т || typeof т !== 'object') continue;
    // События группы («добавил в чат», dir: 'system') — не сообщения: раньше
    // они вставали входящими от имени группы.
    const сообщения = (Array.isArray(т.messages) ? т.messages : []).filter(м => м && м.dir !== 'system' && !м.groupEvent && (!Number.isFinite(доХода) || !(Number(м.idx) > доХода)));
    if (!сообщения.length) continue;
    const имя = String(т.name || т.key || '').trim();
    if (!имя) continue;
    // Непрочитанные — последние входящие, сколько их считает Phone-ST.
    // У прошлых ходов всё уже прочитано; у последнего — как в Phone-ST.
    const последний = (контекст()?.chat?.length || 0) - 1;
    let непрочитано = Number.isFinite(доХода) && доХода < последний ? 0 : Math.max(0, Number(т.unread) || 0);
    const строки = [];
    for (let i = сообщения.length - 1; i >= 0; i--) {
      const м = сообщения[i];
      const входящее = м.dir !== 'out';
      const фото = м.img || м.photoDesc;
      const вид = фото ? 'photo' : м.voice ? 'voice' : 'text';
      const статус = входящее && непрочитано > 0 ? 'unread' : 'read';
      if (входящее && непрочитано > 0) непрочитано--;
      строки.unshift(собратьСообщение({
        от: входящее ? String(м.from || имя) : игрок,
        кому: т.isGroup ? '' : (входящее ? игрок : имя),
        текст: String(м.text || ''), время: времяСтроки(м.time instanceof Date ? м.time : (м.time ? new Date(м.time) : null), база),
        статус, статусКак: '', вид,
        голос: { длит: '' },
        фото: { что: вид === 'photo' ? [String(м.photoDesc || 'фото'), м.img ? `(file: ${м.img})` : ''].filter(Boolean).join(' ') : '' },
        видео: { длит: '', что: '' }, звонок: { куда: '', исход: '', длит: '' }, опрос: { вопрос: '', варианты: [] },
        ответ: null, переслано: null, кем: null, прочее: [],
      }));
    }
    const участники = т.isGroup ? [игрок, ...(Array.isArray(т.members) ? т.members : [])].filter((x, i, все) => x && все.indexOf(x) === i) : [];
    чаты[имя] = { owner: игрок, participants: участники.length >= 3 ? участники.join('; ') : '', messages: строки };
  }
  return чаты;
}

const ВАЛЮТЫ = { RUB: '₽', USD: '$', EUR: '€', GBP: '£', JPY: '¥', CNY: '¥', KZT: '₸', UAH: '₴', BYN: 'Br', TRY: '₺', INR: '₹', KRW: '₩' };
/** Номер сообщения чата, к которому относится момент реального времени (как realToRpDate в Phone-ST). */
function ходПоВремени(чат, мс) {
  for (let i = чат.length - 1; i >= 0; i--) {
    const sd = чат[i] && чат[i].send_date;
    const д = typeof sd === 'number' || typeof sd === 'string' ? new Date(sd) : null;
    if (д && Number.isFinite(д.getTime()) && д.getTime() <= мс) return i;
  }
  return 0;
}

/**
 * Кошелёк Phone-ST в виде phone.wallet HUD: баланс, валюта, операции (новые
 * сверху, как у модели). доХода — только операции к этому ходу; баланс тогда
 * откатывается на операции после него. Каждая операция несёт ход и момент
 * сюжета (неперечисляемые поля: в JSON не уходят) — для «Быта».
 * null — связи нет или банка в Phone-ST нет.
 */
export function кошелёкPhoneST(доХода = Infinity) {
  if (!связьPhoneST()) return null;
  try { if (typeof модуль.isPhoneAppInstalled === 'function' && !модуль.isPhoneAppInstalled('bank')) return null; } catch (_) { /* без проверки */ }
  const б = мета()?.bank;
  if (!б || typeof б !== 'object' || typeof б.balance !== 'number') return null;
  const чат = Array.isArray(контекст()?.chat) ? контекст().chat : [];
  const времена = временаPhoneST();
  const конец = Number.isFinite(доХода) ? доХода : чат.length - 1;
  const база = времена[Math.max(0, Math.min(конец, времена.length - 1))];
  let баланс = б.balance;
  const операции = [];
  for (const тх of Array.isArray(б.transactions) ? б.transactions : []) {
    if (!тх || !Number.isFinite(Number(тх.amount))) continue;
    const сумма = Number(тх.amount);
    const ход = Number.isFinite(Number(тх.time)) ? ходПоВремени(чат, Number(тх.time)) : конец;
    if (ход > конец) {
      // Позже этого хода: в баланс того хода она ещё не входила.
      if (!тх.external && !тх.synced) баланс -= сумма;
      continue;
    }
    const момент = времена[ход] instanceof Date ? времена[ход] : null;
    const о = { title: String(тх.label || (сумма > 0 ? 'Поступление' : 'Списание')), amount: (сумма > 0 ? '+' : '') + String(сумма), time: времяСтроки(момент, база), note: String(тх.category || '') };
    Object.defineProperty(о, '__ход', { value: ход, enumerable: false });
    Object.defineProperty(о, '__момент', { value: момент, enumerable: false });
    Object.defineProperty(о, '__id', { value: String(тх.id || ''), enumerable: false });
    операции.push(о);
  }
  const итог = { balance: String(Math.round(баланс * 100) / 100), currency: ВАЛЮТЫ[String(б.currency || '').toUpperCase()] || String(б.currency || ''), transactions: операции };
  const счета = счетаPhoneST(б);
  if (счета.length) итог.bills = счета;
  return итог;
}

/**
 * Обязательные платежи и кредиты Phone-ST — счета плана банка HUD (render/bank.js):
 * { title, amount: '-N', days: 'D', kind }. Модель при связи кошелёк не пишет,
 * так что без этого экран «Платежи» был пуст. Разовые платежи (repeat: 'once')
 * не берём: план HUD повторяется каждый месяц. Оплату банк узнаёт сам — по
 * операции Phone-ST с тем же названием и суммой («Платёж · Кредит»).
 */
function счетаPhoneST(б) {
  const итог = [];
  const день = (v) => Math.max(1, Math.min(31, parseInt(v, 10) || 1));
  for (const р of Array.isArray(б.recurring) ? б.recurring : []) {
    if (!р || р.repeat === 'once' || !(Number(р.amount) > 0)) continue;
    итог.push({ title: String(р.name || 'Платёж'), amount: '-' + Math.abs(Number(р.amount)), days: String(день(р.day)), kind: /налог|tax/i.test(String(р.category || '')) ? 'tax' : '' });
  }
  for (const к of Array.isArray(б.loans) ? б.loans : []) {
    if (!к || к.paidOff || !(Number(к.remaining) > 0) || !(Number(к.monthly) > 0)) continue;
    // Как loanPaymentAmount в Phone-ST: последний платёж — не больше остатка.
    const платёж = Math.round(Math.min(Number(к.monthly), Number(к.remaining) * (1 + (Number(к.rate) || 0) / 12)) * 100) / 100;
    итог.push({ title: String(к.name || 'Кредит'), amount: '-' + платёж, days: String(день(к.day)), kind: 'loan' });
  }
  // Метка источника (не в JSON): банк считает такие счета с начала месяца сцены.
  for (const с of итог) Object.defineProperty(с, '__phoneST', { value: true, enumerable: false });
  return итог;
}

/**
 * Короткий отпечаток того, что HUD берёт из Phone-ST помимо сообщений чата:
 * деньги и прочитанное. Phone-ST сохраняет свои данные часто (gp:metadata);
 * перерисовывать карточки стоит, только когда отпечаток сменился.
 */
export function отпечатокPhoneST() {
  const м = мета();
  if (!м) return '';
  const б = м.bank && typeof м.bank === 'object' ? м.bank : {};
  const тх = Array.isArray(б.transactions) ? б.transactions : [];
  // Платежи и кредиты — тоже: они идут в план банка HUD.
  const платежи = (Array.isArray(б.recurring) ? б.recurring : []).map(р => р && [р.id, р.amount, р.day, р.repeat]);
  const кредиты = (Array.isArray(б.loans) ? б.loans : []).map(к => к && [к.id, к.remaining, к.monthly, к.day, к.paidOff]);
  try { return JSON.stringify([б.balance, б.currency, тх.length, тх[0] && тх[0].id, м.lastRead || {}, (м.names && Object.keys(м.names).length) || 0, платежи, кредиты]); } catch (_) { return ''; }
}

/**
 * Ход (после разбора) с телефоном {{user}} из Phone-ST: при «юзера» — в
 * основном телефоне, при «юзера и персонажа» — во втором. Свои переписки и
 * кошелёк HUD для {{user}} заменяются данными Phone-ST; остальное (контакты,
 * галерея, заметки) остаётся из HUD. Ход не меняется: копия.
 */
export function сPhoneST(data, доХода = Infinity) {
  if (!data || typeof data !== 'object' || !телефонИгрокаИзPhoneST()) return data;
  const чаты = перепискиPhoneST(доХода);
  const кошелёк = кошелёкPhoneST(доХода);
  if (!чаты && !кошелёк) return data;
  const игрок = имяИгрока() || '{{user}}';
  const вставить = (тел) => {
    const phone = { ...((тел && тел.phone) || {}), owner: игрок };
    if (кошелёк) phone.wallet = кошелёк;
    return { chatsMap: чаты || (тел && тел.chatsMap) || {}, phone };
  };
  if (чейТелефон() === 'user') {
    const т = вставить({ chatsMap: data.chatsMap, phone: data.phone });
    return { ...data, chatsMap: т.chatsMap, phone: т.phone };
  }
  return { ...data, phone2: вставить(data.phone2) };
}
