// hud-manager/codes.js
//
// Короткие коды в ответе модели и их полные названия.
//
// Модель пишет HUD каждый ход, и всё, что повторяется из хода в ход и само не
// является содержанием, — ключи, метки внутри значений, слова-перечисления —
// она пишет кодами в одну-две буквы. На экран они выходят по-русски. Само
// содержание (мысли, одежда, реплики, имена) по-прежнему русское.
//
// Коды — дополнительные написания, а не замена: ходы, записанные раньше
// длинными ключами, русскими метками или кодами версии 22.99.5, разбираются
// как прежде.
//
// Модуль ничего не импортирует: его читают и utils.js, и schema.js.

const объект = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// --- Ключи разделов ---------------------------------------------------------
// Код → ключ, с которым работает остальной код. Промт не даёт одному коду
// двух смыслов даже без учёта регистра (sc — только сцена, секреты — sec,
// Ph — физиология, телефон — phn): модель путает похожие коды. Словари всё
// равно разложены по уровням, потому что прежние написания версии 22.99.6
// такие совпадения содержали. Имена переписок в cm — содержание, их не трогаем.
const КОРЕНЬ = {
  sc: 'scene', cs: 'characters', us: 'user', me: 'memory', cm: 'chatsMap', phn: 'phone',
  tp: 'intercepts', dy: 'diary', bd: 'bodyDiary', dr: 'dreams', wd: 'world',
  pet: 'companions', bb: 'babies', cb: 'combat', mw: 'meanwhile',
  // Средневековье: шкатулка вместо телефона, письма вместо переписок,
  // подслушанное вместо перехватов.
  sm: 'satchel', lt: 'letters', ov: 'overheard',
  // Жизнь эпохи (render/medieval-life.js): честь, вести, запасы, вера, суд…
  ep: 'epoch',
  ph: 'phone', chats: 'chatsMap', taps: 'intercepts', bdiary: 'bodyDiary',
};
const ПАМЯТЬ = { lg: 'timeline', md: 'mood', rt: 'route', fct: 'important', sec: 'secrets', gun: 'guns', prm: 'promises', hk: 'household', mis: 'misunderstandings', fc: 'important', sc: 'secrets', log: 'timeline', facts: 'important' };
// us — тот же юзер, что и в корне; chr, а не c: иначе совпадало с полем C (одежда).
const ДВОЕ = { us: 'user', chr: 'char', u: 'user', c: 'char' };
const НАСТРОЕНИЕ = { nw: 'current', hs: 'history', now: 'current', hist: 'history' };
const СЕКРЕТ = { f: 'fact', lv: 'level', stt: 'status', knw: 'knows', hd: 'hidden', wrg: 'wrong', ss: 'status', kn: 'knows' };
const ЗНАЮЩИЙ = { n: 'name', src: 'source', sr: 'source' };
const ПЕРЕПИСКА = { ow: 'owner', pp: 'participants', ms: 'messages', ppl: 'participants' };
const ПЕРЕХВАТ = { tg: 'target', cn: 'chatName', pp: 'participants', ms: 'messages', ppl: 'participants', chat: 'chatName' };
const ТЕЛЕФОН = {
  ow: 'owner', ct: 'contacts', gl: 'gallery', nb: 'notes', mp: 'maps', sq: 'search', wl: 'wallet', cl: 'calendar', hl: 'health',
  pics: 'gallery', cal: 'calendar',
  // Чужая рука (phone-hand.js): у кого телефон, если не у владельца — «Вера; o».
  hd: 'holder',
  // Заказы («В пути», render/delivery.js): такси, курьер, посылка, службы.
  or: 'orders',
  // Жильё и коммунальные услуги («Дом», render/home.js): внутри — короткие
  // коды модели (tp, pp, ar, ad, sv), их читает home-logic.js как есть.
  hm: 'home',
};
const ПОЛЯ_ТЕЛЕФОНА = {
  contacts: { n: 'name', nte: 'note', nt: 'note', rn: 'realName', wh: 'whoIs' },
  gallery: { ti: 'title', tm: 'time', dsc: 'desc', mt: 'meta', ds: 'desc' },
  notes: { ti: 'title', tm: 'time', tx: 'text', ftr: 'footer', ft: 'footer' },
  maps: { pl: 'place', nte: 'note', nt: 'note' },
  calendar: { dt: 'date', ti: 'title', kd: 'kind', tm: 'time', st: 'status', wa: 'movedFrom' },
  orders: { kd: 'kind', sv: 'service', fr: 'from', to: 'to', ti: 'what', fo: 'forWhom', sp: 'surprise', am: 'price', tm: 'time', st: 'status', fn: 'fine', nt: 'note', nte: 'note' },
};
const ШКАТУЛКА = { ow: 'owner', cl: 'calendar', wl: 'wallet', nb: 'notes', mp: 'maps', doc: 'documents', kp: 'keepsakes' };
const ПОЛЯ_ШКАТУЛКИ = {
  notes: ПОЛЯ_ТЕЛЕФОНА.notes, maps: ПОЛЯ_ТЕЛЕФОНА.maps, calendar: ПОЛЯ_ТЕЛЕФОНА.calendar,
  documents: { ti: 'title', kd: 'kind', sl: 'seal', tx: 'text', st: 'status', ok: 'grants', wr: 'where', by: 'recognized', hr: 'here' },
  keepsakes: { ti: 'title', dsc: 'desc', frm: 'from' },
};
const ПИСЬМО = { fr: 'from', to: 'to', tm: 'time', st: 'status', sl: 'seal', via: 'via', tx: 'text', eta: 'eta' };
const ПОДСЛУШАННОЕ = { kd: 'kind', wh: 'where', how: 'how', tm: 'time', fr: 'from', to: 'to', sl: 'seal', ms: 'lines' };
const ЗДОРОВЬЕ_ТЕЛ = { sl: 'sleep', st: 'steps', hr: 'pulse' };
const КОШЕЛЁК = { bl: 'balance', cu: 'currency', trx: 'transactions', lv: 'level', inc: 'income', bil: 'bills', tx: 'transactions', bal: 'balance', cur: 'currency' };
// Доходы и счета кошелька (render/bank.js): источник, сумма, дни выплат, вид.
const ВЫПЛАТА = { ti: 'title', am: 'amount', dd: 'days', kd: 'kind' };
const ПЛАТЁЖ = { ti: 'title', am: 'amount', tm: 'time', nte: 'note', nt: 'note' };
const ЗАПИСЬ = { au: 'author', tm: 'time', tx: 'text', ab: 'aboutUser', md: 'mood', about: 'aboutUser' };
const СОН = { tx: 'text', mn: 'meaning' };
const МИР = {
  nws: 'headlines', rm: 'rumors', fc: 'forecast', zd: 'horoscope', fate: 'prediction', ad: 'ads', com: 'comments',
  eco: 'economy', afs: 'events', cty: 'city', rep: 'reputation',
  nw: 'headlines', ft: 'prediction', cm: 'comments', news: 'headlines', stars: 'horoscope',
};
const СПУТНИК = {
  n: 'name', sp: 'species', ow: 'owner', md: 'mood', cnd: 'condition',
  fd: 'diet', bnd: 'bond', skl: 'skills', nte: 'note', lv: 'levels',
};
// «Тем временем» (mw): схема читает сами коды N, at, tx, kn, nk, gs. Другие
// написания — к ним. Внутренние имена разбора (имя, где, текст, знает,
// неЗнает, догадки) до 23.90.39 попадали в сообщение из перегенерации HUD
// (hud-parser.js, repairGeneratedHudBlock), и такую запись HUD не показывал.
const ТЕМ_ВРЕМЕНЕМ = {
  имя: 'N', name: 'N', n: 'N', кто: 'N', who: 'N',
  где: 'at', where: 'at', место: 'at',
  текст: 'tx', text: 'tx', что: 'tx',
  знает: 'kn', knows: 'kn',
  неЗнает: 'nk', 'не знает': 'nk', не_знает: 'nk', doesNotKnow: 'nk', unaware: 'nk',
  догадки: 'gs', догадывается: 'gs', guesses: 'gs', suspects: 'gs',
};

// Названия кодов разделов по уровням — для легенды снимка в инструкции.
export const НАЗВАНИЯ_КОДОВ = { корень: КОРЕНЬ, память: ПАМЯТЬ, мир: МИР, секрет: СЕКРЕТ, знающий: ЗНАЮЩИЙ, двое: ДВОЕ, настроение: НАСТРОЕНИЕ, телефон: ТЕЛЕФОН, спутник: СПУТНИК, шкатулка: ШКАТУЛКА, письмо: ПИСЬМО, подслушанное: ПОДСЛУШАННОЕ };

// Полный ключ, если он уже есть, главнее кода: смешанный ответ не теряет
// значение, записанное полным названием.
function переименовать(узел, словарь) {
  for (const [код, ключ] of Object.entries(словарь)) {
    if (код === ключ || !Object.prototype.hasOwnProperty.call(узел, код)) continue;
    if (узел[ключ] === undefined || узел[ключ] === null) узел[ключ] = узел[код];
    delete узел[код];
  }
}
const каждому = (список, словарь) => {
  if (Array.isArray(список)) список.forEach(x => { if (объект(x)) переименовать(x, словарь); });
};

// Разворачивает коды ключей на месте. Вызывается до нормализации схемы,
// поэтому дальше код видит привычные названия.
// Разделы верхнего уровня, которые модель порой по ошибке кладёт внутрь
// памяти (не закрыла скобку «me» вовремя): дневники, мир, шкатулка, письма…
// Внутри памяти они никому не видны — поднимаем на место. «sc» не трогаем:
// в памяти это старое написание секретов.
const ВЫШЕ_ПАМЯТИ = new Set(['cm', 'phn', 'tp', 'dy', 'bd', 'dr', 'wd', 'pet', 'bb', 'babies', 'sm', 'lt', 'ov', 'ep', 'epoch', 'us', 'cs',
  'chats', 'taps', 'bdiary', 'ph', 'chatsMap', 'phone', 'intercepts', 'diary', 'bodyDiary', 'dreams', 'world',
  'companions', 'satchel', 'letters', 'overheard', 'characters', 'user']);
const пустое = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)
  || (объект(v) && !Object.keys(v).length);
function поднятьИзПамяти(к) {
  const имя = объект(к.me) ? 'me' : объект(к.memory) ? 'memory' : '';
  if (!имя) return;
  const п = к[имя];
  for (const ключ of Object.keys(п)) {
    if (!ВЫШЕ_ПАМЯТИ.has(ключ)) continue;
    // В корне уже есть настоящее значение — оно главнее.
    if (пустое(к[ключ])) к[ключ] = п[ключ];
    delete п[ключ];
  }
}

// «nc», которое не развернулось (ход сохранён старой версией, а «память
// обновлениями» тянет его из хода в ход), на экран не идёт: секрет с текстом
// «nc» — не секрет, «nc» в «кто не знает» — не человек. Как hud-expand.js NC.
// Только для показа (schema.js, после развернутьКоды): здесь, в самом
// развернутьКоды, оно стёрло бы сокращения модели до hud-expand.js — через
// свернутьКоды его зовёт и HUDвКодах, которым разворачивают новый ответ.
const ЭТО_NC = /^\s*(?:nc|n\/c|no change|unchanged)\s*\.?\s*$/i;
const ncЛи = (v) => typeof v === 'string' && ЭТО_NC.test(v);
/** Память разобранного HUD (развёрнутые ключи) без неразвёрнутых «nc». */
export function безNCвПамяти(п) {
  if (!объект(п)) return;
  if (Array.isArray(п.secrets)) {
    п.secrets = п.secrets.filter(с => !(объект(с) ? ncЛи(String(с.fact ?? '')) : ncЛи(с)));
    for (const с of п.secrets) {
      if (!объект(с)) continue;
      for (const [ключ, v] of Object.entries(с)) {
        if (ncЛи(v)) delete с[ключ];
        else if (Array.isArray(v)) с[ключ] = v.filter(x => !ncЛи(x) && !(объект(x) && ncЛи(String(x.name ?? x.n ?? ''))));
      }
    }
  }
  for (const к of ['important', 'guns', 'promises', 'timeline']) if (Array.isArray(п[к])) п[к] = п[к].filter(x => !ncЛи(x) && !(typeof x === 'string' && ncЛи(x.split('|')[0])));
  // Недопонимания: «nc» вместо события — не пункт; в полях и версиях людей — пусто.
  if (Array.isArray(п.misunderstandings)) {
    п.misunderstandings = п.misunderstandings.filter(x => объект(x) && !ncЛи(String(x.ev ?? x.event ?? '')));
    for (const x of п.misunderstandings) {
      for (const [ключ, v] of Object.entries(x)) if (ncЛи(v)) delete x[ключ];
      if (Array.isArray(x.v)) x.v = x.v.filter(в => объект(в) && !ncЛи(String(в.n ?? в.name ?? ''))).map(в => Object.fromEntries(Object.entries(в).filter(([, y]) => !ncЛи(y))));
    }
  }
}

export function развернутьКоды(к) {
  if (!объект(к)) return к;
  поднятьИзПамяти(к);
  переименовать(к, КОРЕНЬ);
  const п = к.memory;
  if (объект(п)) {
    переименовать(п, ПАМЯТЬ);
    // «fired» / «-» отдельным пунктом — обломок старого сокращения «[g1] fired».
    for (const к of ['guns', 'promises', 'important']) if (Array.isArray(п[к])) п[к] = п[к].filter(x => typeof x !== 'string' || !/^\s*(?:[-−–—]|fired|open|building|kept|broken|done|сработал[оа]?|выстрелил[оа]?|исполнен[оа]?|сдержан[оа]?|нарушен[оа]?)?\s*$/i.test(x));
    if (объект(п.mood)) {
      переименовать(п.mood, ДВОЕ);
      for (const кто of Object.keys(п.mood)) if (объект(п.mood[кто])) переименовать(п.mood[кто], НАСТРОЕНИЕ);
    }
    if (объект(п.route)) переименовать(п.route, ДВОЕ);
    каждому(п.secrets, СЕКРЕТ);
    if (Array.isArray(п.secrets)) п.secrets.forEach(с => { if (объект(с)) каждому(с.knows, ЗНАЮЩИЙ); });
  }
  if (объект(к.chatsMap)) {
    for (const переписка of Object.values(к.chatsMap)) if (объект(переписка)) переименовать(переписка, ПЕРЕПИСКА);
  }
  каждому(к.intercepts, ПЕРЕХВАТ);
  if (объект(к.phone)) {
    переименовать(к.phone, ТЕЛЕФОН);
    for (const [раздел, словарь] of Object.entries(ПОЛЯ_ТЕЛЕФОНА)) каждому(к.phone[раздел], словарь);
    if (объект(к.phone.wallet)) {
      переименовать(к.phone.wallet, КОШЕЛЁК);
      каждому(к.phone.wallet.transactions, ПЛАТЁЖ);
      каждому(к.phone.wallet.income, ВЫПЛАТА);
      каждому(к.phone.wallet.bills, ВЫПЛАТА);
    }
    if (объект(к.phone.health)) переименовать(к.phone.health, ЗДОРОВЬЕ_ТЕЛ);
  }
  if (объект(к.satchel)) {
    переименовать(к.satchel, ШКАТУЛКА);
    for (const [раздел, словарь] of Object.entries(ПОЛЯ_ШКАТУЛКИ)) каждому(к.satchel[раздел], словарь);
    if (объект(к.satchel.wallet)) {
      переименовать(к.satchel.wallet, КОШЕЛЁК);
      каждому(к.satchel.wallet.transactions, ПЛАТЁЖ);
    }
  }
  каждому(к.letters, ПИСЬМО);
  каждому(к.overheard, ПОДСЛУШАННОЕ);
  каждому(к.diary, ЗАПИСЬ);
  каждому(к.bodyDiary, ЗАПИСЬ);
  каждому(к.dreams, СОН);
  // Один спутник объектом, а не списком — тоже спутник.
  if (объект(к.companions)) к.companions = [к.companions];
  каждому(к.companions, СПУТНИК);
  // Модель порой пишет у спутника свои ключи: «k»/«kind» вместо «sp»,
  // «s»/«st» вместо «nte», «w»/«wt» — вес. Приводим к полям схемы, чтобы и
  // карточка их показала, и в снимке прошлого HUD модель увидела коды
  // инструкции, а не закрепляла свои.
  (Array.isArray(к.companions) ? к.companions : []).forEach(п => {
    if (!объект(п)) return;
    for (const [из, в] of [['k', 'species'], ['kind', 'species'], ['type', 'species'], ['s', 'note'], ['st', 'note'], ['state', 'note'], ['status', 'note'], ['w', 'weight'], ['wt', 'weight']]) {
      if (п[из] !== undefined && п[в] === undefined) { п[в] = п[из]; delete п[из]; }
    }
  });
  if (объект(к.world)) переименовать(к.world, МИР);
  if (объект(к.meanwhile)) переименовать(к.meanwhile, ТЕМ_ВРЕМЕНЕМ);
  каждому(к.meanwhile, ТЕМ_ВРЕМЕНЕМ);
  return к;
}

// Обратно к кодам: полное имя → первый код словаря, тот, что просит промт.
// Нужно снимку последнего HUD — модели показывают её же короткий формат,
// в каком бы виде ход ни сохранился (кодами, длинными ключами, вперемешку).
const обратный = (словарь) => {
  const out = {};
  for (const [код, имя] of Object.entries(словарь)) if (!(имя in out)) out[имя] = код;
  return out;
};
const В_КОД = {
  корень: обратный(КОРЕНЬ), память: обратный(ПАМЯТЬ), двое: обратный(ДВОЕ), настроение: обратный(НАСТРОЕНИЕ),
  секрет: обратный(СЕКРЕТ), знающий: обратный(ЗНАЮЩИЙ), переписка: обратный(ПЕРЕПИСКА), перехват: обратный(ПЕРЕХВАТ),
  телефон: обратный(ТЕЛЕФОН), кошелёк: обратный(КОШЕЛЁК), здоровье: обратный(ЗДОРОВЬЕ_ТЕЛ), платёж: обратный(ПЛАТЁЖ), выплата: обратный(ВЫПЛАТА), запись: обратный(ЗАПИСЬ),
  сон: обратный(СОН), мир: обратный(МИР), спутник: обратный(СПУТНИК),
  шкатулка: обратный(ШКАТУЛКА), письмо: обратный(ПИСЬМО), подслушанное: обратный(ПОДСЛУШАННОЕ),
  поляШкатулки: Object.fromEntries(Object.entries(ПОЛЯ_ШКАТУЛКИ).map(([раздел, с]) => [раздел, обратный(с)])),
  поляТелефона: Object.fromEntries(Object.entries(ПОЛЯ_ТЕЛЕФОНА).map(([раздел, с]) => [раздел, обратный(с)])),
};

// Сворачивает ключи разделов в коды на месте. Ключи полей персонажа, игрока и
// сцены (Имя → N) сворачивает вызывающий: их словарь живёт в utils.js.
export function свернутьКоды(к) {
  if (!объект(к)) return к;
  развернутьКоды(к);
  const п = к.memory;
  if (объект(п)) {
    if (объект(п.mood)) {
      for (const кто of Object.keys(п.mood)) if (объект(п.mood[кто])) переименовать(п.mood[кто], В_КОД.настроение);
      переименовать(п.mood, В_КОД.двое);
    }
    if (объект(п.route)) переименовать(п.route, В_КОД.двое);
    if (Array.isArray(п.secrets)) п.secrets.forEach(с => { if (объект(с)) каждому(с.knows, В_КОД.знающий); });
    каждому(п.secrets, В_КОД.секрет);
    переименовать(п, В_КОД.память);
  }
  if (объект(к.chatsMap)) {
    for (const переписка of Object.values(к.chatsMap)) if (объект(переписка)) переименовать(переписка, В_КОД.переписка);
  }
  каждому(к.intercepts, В_КОД.перехват);
  if (объект(к.phone)) {
    for (const [раздел, словарь] of Object.entries(В_КОД.поляТелефона)) каждому(к.phone[раздел], словарь);
    if (объект(к.phone.wallet)) {
      каждому(к.phone.wallet.transactions, В_КОД.платёж);
      каждому(к.phone.wallet.income, В_КОД.выплата);
      каждому(к.phone.wallet.bills, В_КОД.выплата);
      переименовать(к.phone.wallet, В_КОД.кошелёк);
    }
    if (объект(к.phone.health)) переименовать(к.phone.health, В_КОД.здоровье);
    переименовать(к.phone, В_КОД.телефон);
  }
  if (объект(к.satchel)) {
    for (const [раздел, словарь] of Object.entries(В_КОД.поляШкатулки)) каждому(к.satchel[раздел], словарь);
    if (объект(к.satchel.wallet)) {
      каждому(к.satchel.wallet.transactions, В_КОД.платёж);
      переименовать(к.satchel.wallet, В_КОД.кошелёк);
    }
    переименовать(к.satchel, В_КОД.шкатулка);
  }
  каждому(к.letters, В_КОД.письмо);
  каждому(к.overheard, В_КОД.подслушанное);
  каждому(к.diary, В_КОД.запись);
  каждому(к.bodyDiary, В_КОД.запись);
  каждому(к.dreams, В_КОД.сон);
  каждому(к.companions, В_КОД.спутник);
  if (объект(к.world)) переименовать(к.world, В_КОД.мир);
  переименовать(к, В_КОД.корень);
  return к;
}

// --- Метки внутри значений --------------------------------------------------
// «код: значение» в полях с постоянным набором меток. Коды не совпадают с
// кодами полей карточки: вложенный объект проходит через mapKey, и метка ex
// превратилась бы в название поля. Свободные метки — имена, зоны тела,
// занятия, предметы — модель пишет по-русски, их здесь нет.
export const МЕТКИ = {
  // Цели (G)
  nw: 'Сейчас', sn: 'Скоро', lt: 'Будущее',
  // Ожидание и итог (Ex)
  xp: 'Ожидал', gt: 'Вышло',
  // Глубина конфликта (X)
  wy: 'Причина', dys: 'Дней', sg: 'Стадия',
  // Последний секс (SxL)
  dt: 'Дата', pr: 'Партнёр', ak: 'Что было', en: 'Финал',
  // Близость (W и UW)
  pn: 'Состояние члена', vl: 'Громкость', sm: 'Запах', mk: 'Следы', ar: 'Возбуждение', pt: 'Защита',
  ds: 'Желание', rdy: 'Готовность', pb: 'Лобок/Волосы', an: 'Анатомия', lb: 'Смазка', ch: 'Грудь/Соски', as: 'Анус',
  r2: 'Готовность к следующему раунду',
  tch: 'Прикосновения', rct: 'Реакции тела', fac: 'Лицо и взгляд', flu: 'Влага и жидкости',
  // Жизненные показатели (Vit)
  hr: 'Пульс', br: 'Дыхание', tmp: 'Температура',
  // Менструальный цикл (Mns)
  cyd: 'День цикла', cyl: 'Длина цикла', phs: 'Фаза', nxt: 'Следующие месячные', pms: 'ПМС', dly: 'Задержка', rsn: 'Причина задержки',
  // После близости (ND)
  se: 'Чувствительность', bo: 'Тело после', fe: 'Чувства после',
  // Болезни и травмы (Ill); стадия — та же sg, что у конфликта
  nm: 'Что это', rc: 'Выздоровление', sy: 'Симптомы', trt: 'Лечение', zn: 'Зона', dng: 'Опасность', trn: 'Когда скажется', hum: 'Гумор',
  // Раны спутника (pet.inj): когда заживёт и какой останется шрам
  hl: 'Заживёт', scr: 'Шрам',
  // Беременность (Prg)
  wk: 'Неделя', due: 'Роды', fa: 'Отец', knw: 'Кто знает', cnd: 'Как проходит',
  gnd: 'Пол ребёнка', bnm: 'Имя ребёнка', nmi: 'Имена на выбор', vis: 'Визит к врачу', crv: 'Тяга',
  brn: 'Родила', lost: 'Потеря',
  // После родов (Pp) и нужды малыша (Nds)
  bf: 'Кормление', lfd: 'Последнее кормление', brs: 'Грудь', fed: 'Ел', dpr: 'Подгузник',
  // Силы приземлённого фэнтези: мана (Bs), способности (Ab), чары (Ef)
  mn: 'Мана', mst: 'Мастерство', cn: 'Может', lim: 'Предел', cst: 'Цена', src: 'Источник', til: 'До',
  // Состояние тела (Bs)
  eng: 'Энергия', awk: 'Бодрость', sat: 'Сытость', str: 'Стресс', slp: 'Сон', dut: 'Дела',
  // Поворот сюжета (sc.Tw)
  ttl: 'Название', hap: 'Что случилось', hnt: 'Куда ведёт', ton: 'Тон',
  // Коды версии 22.99.6
  dy: 'Дней', rd: 'Готовность',
  // Коды версии 22.99.5
  now: 'Сейчас', soon: 'Скоро', later: 'Будущее', exp: 'Ожидал', got: 'Вышло',
  why: 'Причина', days: 'Дней', stage: 'Стадия', partner: 'Партнёр', acts: 'Что было', end: 'Финал',
  penis: 'Состояние члена', vol: 'Громкость', smell: 'Запах', marks: 'Следы', arousal: 'Возбуждение',
  prot: 'Защита', desire: 'Желание', ready: 'Готовность', pubes: 'Лобок/Волосы', anat: 'Анатомия',
  lube: 'Смазка', chest: 'Грудь/Соски', round2: 'Готовность к следующему раунду',
  sens: 'Чувствительность', body: 'Тело после', feel: 'Чувства после',
};

// --- Слова-перечисления -----------------------------------------------------
// Значения после двоеточия промт просит полными английскими словами (medium,
// lucky, arrived): модель видит свои прошлые ходы в истории и должна понимать,
// что там написано. Короткие коды в словарях остались от версий 22.99.6–22.99.7
// — чтобы те ходы разбирались. Словари раздельные, поэтому прежнее ar в
// гороскопе остаётся Овном, а в маршруте — прибытием.
const ПЕРИОДЫ = {
  mo: 'Утро', da: 'День', ev: 'Вечер', ni: 'Ночь',
  dy: 'День', morning: 'Утро', day: 'День', afternoon: 'День', evening: 'Вечер', night: 'Ночь',
};
const ПОГОДА = {
  clr: 'ясно', su: 'солнечно', cd: 'облачно', oc: 'пасмурно', rn: 'дождь', dp: 'ливень',
  dz: 'морось', stm: 'гроза', snw: 'снег', bz: 'метель', fg: 'туман', wn: 'ветрено',
  cl: 'ясно', sm: 'гроза', sn: 'снег',
  clear: 'ясно', sunny: 'солнечно', cloudy: 'облачно', overcast: 'пасмурно', rain: 'дождь', downpour: 'ливень',
  drizzle: 'морось', storm: 'гроза', thunderstorm: 'гроза', snow: 'снег', blizzard: 'метель', fog: 'туман', windy: 'ветрено',
};
const ЗНАКИ = {
  ari: 'Овен', ta: 'Телец', ge: 'Близнецы', can: 'Рак', le: 'Лев', vi: 'Дева',
  li: 'Весы', sco: 'Скорпион', sgt: 'Стрелец', cp: 'Козерог', aq: 'Водолей', pi: 'Рыбы',
  ar: 'Овен', cn: 'Рак', sc: 'Скорпион', sg: 'Стрелец',
  aries: 'Овен', taurus: 'Телец', gemini: 'Близнецы', cancer: 'Рак', leo: 'Лев', virgo: 'Дева',
  libra: 'Весы', scorpio: 'Скорпион', sagittarius: 'Стрелец', capricorn: 'Козерог', aquarius: 'Водолей', pisces: 'Рыбы',
};
const ТОН_ДНЯ = {
  lk: 'удача', ul: 'неудача', eq: 'ровно',
  gd: 'удача', bd: 'неудача', ev: 'ровно', good: 'удача', bad: 'неудача', even: 'ровно',
  lucky: 'удача', unlucky: 'неудача',
};
// Действие в маршруте. Существительными: у кода нет рода, а «прибыл» у
// героини читалось бы ошибкой.
const ДВИЖЕНИЕ = {
  arr: 'прибытие', lf: 'уход', sty: 'на месте', mv: 'в пути',
  ar: 'прибытие', st: 'на месте', left: 'уход', stay: 'на месте', move: 'в пути',
  arrived: 'прибытие', stayed: 'на месте', moving: 'в пути',
  // Свои слова модели вне схемы: «moved» стояло в маршруте по-английски.
  moved: 'переход', came: 'прибытие', arrive: 'прибытие', leave: 'уход', leaving: 'уход', departed: 'уход',
  returned: 'возвращение', return: 'возвращение', waiting: 'ожидание', staying: 'на месте',
};
const НАСТРОЕНИЕ_ТЕЛА = {
  de: 'желание', sh: 'стыд', tn: 'нежность', em: 'опустошение', tri: 'триумф', ax: 'тревога',
  tr: 'триумф',
  desire: 'желание', shame: 'стыд', tenderness: 'нежность', emptiness: 'опустошение', triumph: 'триумф', anxiety: 'тревога',
};
// Настроение дневника выбирает вид листа по слову; коды разворачиваем в
// английские слова, которые этот выбор уже знает.
const НАСТРОЕНИЕ_ДНЕВНИКА = {
  sd: 'sadness', str: 'stress', ang: 'anger', pan: 'panic', clm: 'calm',
  rlf: 'relief', glt: 'guilt', lng: 'longing', jy: 'joy',
  sr: 'stress', ag: 'anger', pn: 'panic', cm: 'calm', rl: 'relief', gl: 'guilt', lg: 'longing',
};
const СИЛА_СТРАХА = {
  lo: 'слабо', mid: 'заметно', hi: 'сильно', pan: 'до паники',
  md: 'заметно', pn: 'до паники', low: 'слабо', high: 'сильно', panic: 'до паники', moderate: 'заметно',
};
const УРОВЕНЬ_СЕКРЕТА = { lo: 'low', mid: 'medium', hi: 'high', cr: 'critical', md: 'medium' };
const ОГЛАСКА = {
  unk: 'unknown', sus: 'suspected', prt: 'partial', kno: 'known',
  un: 'unknown', su: 'suspected', pa: 'partial', kn: 'known',
};
const ВИД_СОБЫТИЯ = { bir: 'birthday', hol: 'holiday', evt: 'event', bd: 'birthday', hd: 'holiday', ev: 'event' };
const СТАТУС_СООБЩЕНИЯ = { rd: 'Read', ur: 'Unread', dl: 'Deleted', df: 'Draft' };
const ИСХОД_ЗВОНКА = { ans: 'answered', dc: 'declined', mi: 'missed', an: 'answered' };
const ФАЗА = { fp: 'foreplay', act: 'act', cx: 'climax', ca: 'aftercare', ag: 'afterglow', ac: 'act' };

// Стадия болезни и статус ружья: ключ нужен оформлению (цвет полосы), текст —
// экрану. Русское слово тоже узнаём: модель иногда пишет его сама.
const СТАДИЯ_БОЛЕЗНИ = {
  fresh: 'свежая', worsening: 'ухудшается', stable: 'стабильно',
  healing: 'заживает', chronic: 'хроническое', healed: 'прошло',
};
const СТАДИЯ_ПО_СЛОВУ = [
  [/ухудш|тяжел|критич|worsen/i, 'worsening'], [/хрон|chronic/i, 'chronic'],
  [/прошл|зажил|выздоровел|healed/i, 'healed'], [/зажива|выздоравл|поправк|heal|recover/i, 'healing'],
  [/стабил|stable/i, 'stable'], [/свеж|остр|fresh|acute/i, 'fresh'],
];
const РУЖЬЁ = { open: 'висит', building: 'назревает', fired: 'выстрелило' };
const РУЖЬЁ_ПО_СЛОВУ = [[/выстрел|сработ|fired|paid/i, 'fired'], [/назрева|близко|building|soon/i, 'building'], [/вис|открыт|open/i, 'open']];

function поСловарю(словарь, образцы, слово, запасной) {
  const сырое = String(слово ?? '').trim();
  const низ = сырое.toLowerCase();
  let ключ = словарь[низ] ? низ : ((образцы.find(([rx]) => rx.test(сырое)) || [])[1] || запасной);
  return { ключ, текст: словарь[низ] || сырое || (ключ ? словарь[ключ] : '') };
}
export const стадияБолезни = (слово) => поСловарю(СТАДИЯ_БОЛЕЗНИ, СТАДИЯ_ПО_СЛОВУ, слово, '');
export const статусРужья = (слово) => поСловарю(РУЖЬЁ, РУЖЬЁ_ПО_СЛОВУ, слово, 'open');

const найти = (словарь, слово) => словарь[String(слово ?? '').trim().toLowerCase()];
const или = (словарь) => (слово) => найти(словарь, слово) || String(слово ?? '');

// «mo | cl | +7°C | заметка» → «Утро | ясно | +7°C | заметка».
export function строкаПрогноза(строка) {
  const части = String(строка ?? '').split('|');
  if (части.length === 1) return найти(ПОГОДА, части[0]) || String(строка ?? '');
  части[0] = найти(ПЕРИОДЫ, части[0]) || части[0].trim();
  части[1] = найти(ПОГОДА, части[1]) || части[1].trim();
  return части.map(ч => ч.trim()).join(' | ');
}

// «ar | текст | gd» → «Овен | текст | удача».
export function строкаГороскопа(строка) {
  const части = String(строка ?? '').split('|');
  if (части.length === 1) return String(строка ?? '');
  части[0] = найти(ЗНАКИ, части[0]) || части[0].trim();
  if (части.length > 2) части[2] = найти(ТОН_ДНЯ, части[2]) || части[2].trim();
  return части.map(ч => ч.trim()).join(' | ');
}

// «14:30 - Кафе - ar» → «14:30 - Кафе - прибытие». Трогаем только последний
// кусок и только если это код: в названии места тоже бывает дефис.
export function строкаМаршрута(строка) {
  return String(строка ?? '').replace(/([-—–]\s*)([a-z]+)\s*$/i, (всё, тире, код) => {
    const слово = найти(ДВИЖЕНИЕ, код);
    return слово ? тире + слово : всё;
  });
}

// Статус в конце строки сообщения (| ur) и исход звонка внутри [CALL: …].
// Разворачиваем в прежние слова: переписка и уведомления ищут именно их.
export function строкаСообщения(строка) {
  return String(строка ?? '')
    .replace(/(\|\s*)(rd|ur|dl|df)\s*$/i, (всё, черта, код) => черта + СТАТУС_СООБЩЕНИЯ[код.toLowerCase()])
    .replace(/\[(CALL|ЗВОНОК)([^\]]*)\]/gi, (всё, тег, тело) =>
      '[' + тег + тело.replace(/\b(ans|an|dc|mi)\b/gi, код => ИСХОД_ЗВОНКА[код.toLowerCase()]) + ']');
}

export const настроениеТела = или(НАСТРОЕНИЕ_ТЕЛА);
export const настроениеДневника = или(НАСТРОЕНИЕ_ДНЕВНИКА);
// Модель иногда пишет вместо силы null/none («…: null (нейтрализовано Ella)»):
// это не сила, на экран слово не выводим — остаётся пометка после него.
export const силаСтраха = (слово) => {
  const s = String(слово ?? '').replace(/^\s*(?:null|none|undefined|nan|n\/a)(?![\p{L}\d])\s*/iu, '').trim();
  return s ? или(СИЛА_СТРАХА)(s) : '';
};
// Сила страха целиком: слово для экрана, пояснение модели и ступень 1…5.
// Модель пишет не только коды из инструкции (lo/mid/hi/pan): по чатам —
// «critical», «medium», «extreme», «max», «zero», «0», русские «критически»,
// «высоко», «низко» и уровень с пояснением: «high — ему нужно, чтобы…»,
// «low (уверен, что вчера закрыл вопрос)». Раньше такое выводилось сырым
// английским текстом, а ступень у незнакомого слова была средней.
const СТРАХ_СЛОВОМ = {
  critical: 'критически', crit: 'критически', extreme: 'до предела', max: 'до предела', maximum: 'до предела', peak: 'на пике',
  terror: 'до ужаса', severe: 'сильно', intense: 'сильно', strong: 'сильно', medium: 'заметно', med: 'заметно',
  mild: 'слабо', weak: 'слабо', minimal: 'едва', min: 'едва', zero: 'нет', none: 'нет', '0': 'нет',
  frozen: 'застыл', passed: 'позади', gone: 'позади', thrilling: 'будоражит', rising: 'растёт', growing: 'растёт',
};
const СТУПЕНИ_СТРАХА = [
  [5, /^(?:pan|pn|panic|critical|crit|extreme|max|maximum|peak|terror)$|пани[кч]|ужас|жутк|смертельн|невыносим|парализ|до\s*дрож|критическ|до\s*предела|на\s*пике/iu],
  [4, /^(?:hi|high|strong|severe|intense|rising|growing)$|постоянн|очень\s+сильн|глубок|сильн|остро|высок|не\s*отпускает|раст[её]т/iu],
  [3, /^(?:mid|md|med|medium|moderate|thrilling)$|средн|заметн|умерен|иногда|порой|периодич|временам|реальн|будоражит/iu],
  [2, /^(?:lo|low|mild|weak)$|изредк|слаб|редк|немног|чуть|фонов|низк|снижа|отступа|утиха/iu],
  [1, /^(?:min|minimal|zero|none|0|frozen|passed|gone)$|минимальн|едва|снят|купирован|позади|прош[её]л|нет\s*угрозы|не\s*имеет\s*значения|застыл/iu],
];
// Уровень в начале: один код или русское наречие, дальше — пояснение через
// тире, скобку, запятую или двоеточие.
const УРОВЕНЬ_В_НАЧАЛЕ = /^\s*([a-z]+|0|[\p{L}]+?(?:о|е|и|ый|ий|ая|ое))(?=\s*(?:$|[—–(,:;]|\s-\s))\s*(?:[—–,:;]|\s-\s|\()?\s*([\s\S]*?)\)?\s*$/iu;
export function разобратьСилуСтраха(сырое) {
  const s = String(сырое ?? '').replace(/^\s*(?:null|undefined|nan|n\/a)(?![\p{L}\d])\s*/iu, '').trim();
  if (!s) return { слово: '', пояснение: '', сила: 0 };
  const ступень = (т) => (СТУПЕНИ_СТРАХА.find(([, rx]) => rx.test(т)) || [3])[0];
  const m = s.match(УРОВЕНЬ_В_НАЧАЛЕ) || s.match(/^\s*([a-z]+|0)\s+([\s\S]+?)\s*$/i);
  const код = m && m[1].toLowerCase();
  const известно = код && (СИЛА_СТРАХА[код] || СТРАХ_СЛОВОМ[код] || СТУПЕНИ_СТРАХА.some(([, rx]) => rx.test(код)));
  if (известно) {
    const слово = СИЛА_СТРАХА[код] || СТРАХ_СЛОВОМ[код] || m[1];
    return { слово, пояснение: (m[2] || '').trim(), сила: ступень(код) };
  }
  // Целиком русской фразой («уже не имеет значения», «высокий риск») —
  // показываем как есть, ступень — по смыслу фразы.
  const слово = найти(СИЛА_СТРАХА, s) || найти(СТРАХ_СЛОВОМ, s) || s;
  return { слово, пояснение: '', сила: ступень(s) };
}
// Модель иногда пишет в поле страхов одну силу: "Fr": "low". Страха без
// предмета нет: такой кусок убираем, и если больше ничего не осталось,
// строки на экране не будет.
const ГОЛАЯ_СИЛА = new Set([...Object.keys(СИЛА_СТРАХА), ...Object.values(СИЛА_СТРАХА), ...Object.keys(СТРАХ_СЛОВОМ), ...Object.values(СТРАХ_СЛОВОМ)].map(с => String(с).toLowerCase()));
export const страхиБезГолойСилы = (значение) => String(значение ?? '').split(';').filter(к => !ГОЛАЯ_СИЛА.has(к.trim().replace(/[.!]+$/, '').toLowerCase())).join(';').trim();

export const уровеньСекрета = или(УРОВЕНЬ_СЕКРЕТА);
export const огласкаСекрета = или(ОГЛАСКА);
export const видСобытия = или(ВИД_СОБЫТИЯ);
export const фазаБлизости = или(ФАЗА);
