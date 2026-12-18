// hud-manager/chat-stats.js
//
// Дашборд архива: «здоровье» самого чата, а не только его HUD-блоков.
//
// Считается в том же проходе, что и архив (history-analyzer.js): модуль
// отдаёт накопитель, в который архив кладёт каждое сообщение вместе с уже
// разобранным HUD. Второго разбора чата нет.
//
// Текст сообщения здесь только считается, на экран не выводится, поэтому
// разметку режем регуляркой — DOM на тысячу сообщений не нужен.

import { нужноПолноеИмя } from './korean-names.js?v=23.90.100-species.1';
import { hudFilled, имяБезПриставки } from './utils.js?v=23.90.100-species.1';

import { заменитьHudБлоки, hudБлоки } from './hud-block.js?v=23.90.100-species.1';

// Служебные вставки других расширений и размышления модели — не проза.
const СЛУЖЕБНОЕ = /<(think|thinking|plan|comics|img|script|style|details|summary)\b[^>]*>[\s\S]*?<\/\1>/gi;

export function чистыйТекст(raw) {
  return заменитьHudБлоки(String(raw || ''), ' ')
    // Метка выгруженного HUD (offload.js) — тоже не текст ответа.
    .replace(/\[HUD_OFF:[0-9a-z]+\][^[\]]*\[\/HUD_OFF\]/g, ' ')
    .replace(СЛУЖЕБНОЕ, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&[a-z]+;/gi, ' ')
    // Невидимые «пробелы» модели (U+2800 и др., см. hud-parser.js) — обычными.
    .replace(/[\u2800\u3000\u2000-\u200a\u202f\u205f]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

// Служебные слова, которые заняли бы весь топ и ничего не сказали бы.
const СТОП = new Set((
  'этот эта это эти этого этой этим этом того тому тот чтобы когда потом теперь только очень может можно будет было были была быть есть ' +
  'него неё нее ними своей свой свою своё свое свои себя себе тебя тебе меня мной нами вами даже если чем как так там тут где кто что его её ее ' +
  'они она оно для при без над под через после перед между ещё еще уже всё все всех всем весь вся лишь хотя ведь вот или либо также тоже снова ' +
  'опять сейчас здесь которые который которая которое которых просто чуть немного наконец свою своих твой твоя твои мой моя мои наш ваш будто ' +
  'словно почти совсем вдруг ничего никто нибудь чего чему кого кому зачем почему пока тоже этих этими этому самый самая самое сама сам сами ' +
  'that this with have from they them their there what when your will would could should been were into then than just like about more some ' +
  'only over also very which while where because after before still even back down each other such here does doing said ' +
  // Короткие служебные слова. В пары идут слова от трёх букв, и «and the»,
  // «she was», «она его» занимали весь топ частых фраз. Обрывки сокращений
  // (didn, wasn) остаются от разбиения «didn't» на слова.
  'the and you for but not her his she him was are had has can all out one our who get got did yes how its may say see too now off own why let way any new two ' +
  'know going something really want think right look make says tell much many those these being having again around through against without ' +
  'between under upon every never always maybe yeah okay well might must shall cannot didn doesn isn wasn aren weren won wouldn couldn shouldn haven hasn hadn ' +
  'был мне нас вас ему ней них том тем раз нет для как это при про над под без ним нём нем его всё она они мой моя наш ваш тот той там тут вот уже ещё'
).split(/\s+/));

const МЕСЯЦЫ_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Время отправки. SillyTavern пишет «September 12, 2026 8:57pm», старые
// версии — число или «2026-09-12@20h57m28s». Не разобрали — null.
export function времяОтправки(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v > 1e12 ? v : v * 1000;
  const s = String(v || '').trim();
  if (!s) return null;
  let m = s.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})\s+(\d{1,2}):(\d{2})\s*(am|pm)?/i);
  if (m) {
    const месяц = МЕСЯЦЫ_EN.indexOf(m[1].slice(0, 3).toLowerCase());
    let час = Number(m[4]);
    if (m[6]) час = (час % 12) + (m[6].toLowerCase() === 'pm' ? 12 : 0);
    if (месяц >= 0) return new Date(Number(m[3]), месяц, Number(m[2]), час, Number(m[5])).getTime();
  }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})@(\d{2})h(\d{2})m/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime();
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
}

const заполнено = (v) => hudFilled(v) && !/^(empty|none|нет|n\/a|-|—)$/i.test(String(v).trim());
const минутыИз = (s) => {
  const m = String(s || '').match(/(\d{1,2})\s*[:.]\s*(\d{2})/);
  return m && Number(m[1]) < 24 ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const ключМеста = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').split(/[,;(]/)[0]
  .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const тотЖеМесто = (a, b) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));
const экранRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const медиана = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const i = Math.floor(s.length / 2); return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
// Первые n без сортировки всей карты: слов в длинном чате десятки тысяч, и
// полная сортировка с localeCompare стоила ~140 мс. Держим n лучших.
const лучше = (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]);
const топ = (карта, n, минимум = 1) => {
  const лучшие = [];
  for (const пара of карта) {
    if (пара[1] < минимум) continue;
    if (лучшие.length === n && лучше(пара, лучшие[n - 1]) >= 0) continue;
    let i = лучшие.length;
    while (i > 0 && лучше(пара, лучшие[i - 1]) < 0) i--;
    лучшие.splice(i, 0, пара);
    if (лучшие.length > n) лучшие.pop();
  }
  return лучшие;
};

// --- Сколько вы ролите -------------------------------------------------------
// Все генерации по дням отправки: реплики игрока, ответы персонажей, лишние
// свайпы и HUD отдельными запросами. У каждого свайпа своя дата в swipe_info.
//
// HUD отдельным запросом с 23.89.82 оставляет метку extra.hud_gens (время
// каждой генерации, regen.js). У старых сообщений её нет — считаем примерно:
// перегенерация кладёт прежний HUD в версии «до перегенерации», а при
// включённом «HUD отдельным запросом» первый HUD ответа — тоже запрос.
export const ГЕНЕРАЦИЙ_HUD_НА_СВАЙП = 50;
const ключДня = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const естьHUDвТексте = (s) => { const t = String(s || ''); return /\[HUD_OFF:/.test(t) || hudБлоки(t).length > 0; };

export function createActivity({ hudSeparate = false } = {}) {
  const ВИДЫ = ['user', 'ai', 'swipes', 'hud'];
  const всего = { user: 0, ai: 0, swipes: 0, hud: 0 };
  const безДаты = { user: 0, ai: 0, swipes: 0, hud: 0 };
  const дни = new Map();
  let примерно = 0, точно = 0;

  // подробно — для деталей дня: модель, кто ответил, токены ответа, ожидание.
  const учесть = (вид, когда, подробно = null) => {
    всего[вид]++;
    if (когда === null || !Number.isFinite(когда)) { безДаты[вид]++; return; }
    const к = ключДня(когда);
    let д = дни.get(к);
    if (!д) { д = { day: к, user: 0, ai: 0, swipes: 0, hud: 0, модели: new Map(), герои: new Map(), токены: 0, ждали: 0, замеров: 0, с: когда, по: когда }; дни.set(к, д); }
    д[вид]++;
    if (когда < д.с) д.с = когда;
    if (когда > д.по) д.по = когда;
    if (!подробно) return;
    const { модель, герой, токены, ждал } = подробно;
    if (модель) д.модели.set(модель, (д.модели.get(модель) || 0) + 1);
    if (герой) д.герои.set(герой, (д.герои.get(герой) || 0) + 1);
    if (токены > 0) д.токены += токены;
    if (ждал > 0) { д.ждали += ждал; д.замеров++; }
  };

  function hudСвайпа(extra, текст, естьHUD, когдаСвайпа) {
    const метки = extra && Array.isArray(extra.hud_gens) ? extra.hud_gens.map(Number).filter(Number.isFinite) : [];
    метки.forEach(t => учесть('hud', t));
    if (метки.length) точно += метки.length;
    // Перегенерации до появления меток — по версиям HUD.
    const граница = метки.length ? Math.min(...метки) : Infinity;
    const версии = extra && Array.isArray(extra.hud_versions) ? extra.hud_versions : [];
    for (const v of версии) {
      if (!v || v.note !== 'до перегенерации') continue;
      const t = Number(v.when);
      if (Number.isFinite(t) && t >= граница) continue;
      учесть('hud', Number.isFinite(t) ? t : когдаСвайпа);
      примерно++;
    }
    if (!метки.length && hudSeparate && (естьHUD || естьHUDвТексте(текст))) { учесть('hud', когдаСвайпа); примерно++; }
  }

  function add(mes, data, at) {
    if (!mes) return;
    const когдаСообщения = времяОтправки(mes.send_date);
    if (mes.is_user) { учесть('user', когдаСообщения); return; }
    // Первое сообщение персонажа — приветствие карточки, а его свайпы —
    // альтернативные приветствия: их никто не генерировал.
    if (at === 0) return;
    const свайпы = Array.isArray(mes.swipes) && mes.swipes.length ? mes.swipes : [mes.mes];
    const инфо = Array.isArray(mes.swipe_info) ? mes.swipe_info : [];
    const текущий = Number.isInteger(mes.swipe_id) && mes.swipe_id >= 0 && mes.swipe_id < свайпы.length ? mes.swipe_id : 0;
    свайпы.forEach((текст, k) => {
      const и = инфо[k] && typeof инфо[k] === 'object' ? инфо[k] : null;
      const свой = и ? времяОтправки(и.send_date) : null;
      const когда = свой !== null ? свой : когдаСообщения;
      // У текущего свайпа extra живёт в самом сообщении (Таверна переносит его
      // в swipe_info при смене свайпа).
      const extra = k === текущий ? (mes.extra || (и && и.extra)) : (и && и.extra);
      // Таверна сама пишет у свайпа модель, токены ответа и время генерации.
      const источник = k === текущий && mes.gen_started ? mes : и;
      const ждал = источник ? Date.parse(источник.gen_finished) - Date.parse(источник.gen_started) : NaN;
      учесть(k === 0 ? 'ai' : 'swipes', когда, {
        модель: extra && typeof extra.model === 'string' ? extra.model.trim().slice(0, 80) : '',
        герой: имяБезПриставки(String(mes.name || '').trim()).slice(0, 80),
        токены: Number(extra && extra.token_count) || 0,
        ждал: Number.isFinite(ждал) && ждал > 0 && ждал < 3600000 ? ждал : 0,
      });
      hudСвайпа(extra, k === текущий ? mes.mes : текст, k === текущий && !!data, когда);
    });
  }

  function finish() {
    const список = [...дни.values()].sort((a, b) => a.day.localeCompare(b.day));
    список.forEach(д => { д.all = ВИДЫ.reduce((s, в) => s + д[в], 0); });
    const n = список.length;
    const вДень = {};
    for (const в of [...ВИДЫ, 'all']) {
      const сумма = список.reduce((s, д) => s + д[в], 0);
      вДень[в] = n ? Math.round(сумма / n * 10) / 10 : null;
    }
    const итого = { ...всего, all: ВИДЫ.reduce((s, в) => s + всего[в], 0) };
    const размах = n ? Math.round((new Date(список[n - 1].day) - new Date(список[0].day)) / 86400000) + 1 : null;
    const пик = список.reduce((л, д) => (!л || д.all > л.all ? д : л), null);

    // Серии: дни игры подряд по календарю. Текущая — та, что кончается
    // сегодня или вчера (сегодня можно ещё не успеть сыграть).
    const номерДня = (ключ) => { const [г, м, д] = ключ.split('-').map(Number); return Math.round(Date.UTC(г, м - 1, д) / 86400000); };
    let лучшая = null, серия = null;
    for (const д of список) {
      const н = номерДня(д.day);
      if (серия && н === серия.н + 1) { серия.len++; серия.to = д.day; серия.н = н; } else серия = { len: 1, from: д.day, to: д.day, н };
      if (!лучшая || серия.len > лучшая.len) лучшая = { ...серия };
    }
    const сегодня = номерДня(ключДня(Date.now()));
    const текущая = серия && сегодня - серия.н <= 1 ? серия.len : 0;
    const наружу = (s) => (s ? { len: s.len, from: s.from, to: s.to } : null);

    const топДня = (карта, n = 4) => [...карта.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([name, count]) => ({ name, count }));
    const день = (д) => ({
      day: д.day, user: д.user, ai: д.ai, swipes: д.swipes, hud: д.hud, all: д.all,
      first: д.с, last: д.по,
      models: топДня(д.модели), speakers: топДня(д.герои),
      tokens: д.токены, avgWaitSec: д.замеров ? Math.round(д.ждали / д.замеров / 100) / 10 : null,
    });
    return {
      hudSeparate: !!hudSeparate,
      totals: итого,
      undated: ВИДЫ.reduce((s, в) => s + безДаты[в], 0),
      days: n, span: размах,
      perDay: вДень,
      busiest: пик ? { day: пик.day, all: пик.all } : null,
      hudExact: точно, hudApprox: примерно,
      streaks: { current: текущая, best: наружу(лучшая), last: наружу(серия) },
      recent: список.slice(-14).map(день),
    };
  }

  return { add, finish };
}

export function createDashboard({ userName = '', hudSeparate = false } = {}) {
  const активность = createActivity({ hudSeparate });
  let всего = 0, отИгрока = 0, знаков = 0, слов = 0;
  const говорящие = new Map();
  const слова = new Map(), пары = new Map();
  const часы = new Array(24).fill(0);
  let сВременем = 0;
  const длины = [];
  const времена = [];
  const свайпы = [];
  const повторы = [];
  let прошлыйИИ = null, сходствоСумма = 0, сходствоПар = 0;
  let диалог = 0, описание = 0;
  const сцены = [];
  let сцена = null;
  let hudХодов = 0, nsfwХодов = 0, nsfwСерий = 0, nsfwБыл = false;
  const имена = new Map();
  const тексты = [];

  const ключУчастника = имя => нужноПолноеИмя(имя) ? имя.toLowerCase() : имя.toLowerCase().split(/\s+/)[0];
  const запомнитьИмя = (имя) => {
    const полное = String(имя || '').trim();
    const ключ = ключУчастника(полное);
    if (ключ && ключ.length >= 2 && !имена.has(ключ)) имена.set(ключ, полное);
  };

  function add(mes, data, at) {
    if (!mes) return;
    // Скрытое /hide сообщение — тоже история чата: у него is_system, но это
    // реплика героя или игрока. Без него дашборд со скрытой историей видел
    // только последние ходы: «Частота NSFW-сцен» была пустой. Служебные
    // сообщения Таверны (рассказчик, справка) — только их HUD, если он есть.
    const служебное = mes.is_system && ((mes.extra && mes.extra.type) || /^(SillyTavern System|System)$/i.test(String(mes.name || '')));
    if (служебное) { учестьHUD(data, at); return; }
    активность.add(mes, data, at);
    const текст = чистыйТекст(mes.mes);
    if (!текст && !data) return;
    const игрок = !!mes.is_user;
    // Без приставки карточки («THE LANTERNS  Damian») — как везде в архиве.
    const имя = имяБезПриставки(String(mes.name || (игрок ? userName : '') || '?').trim()) || '?';
    const токены = текст.match(/[\p{L}\p{N}]+/gu) || [];
    всего++; if (игрок) отИгрока++;
    знаков += текст.length; слов += токены.length;
    const g = говорящие.get(имя) || { name: имя, count: 0, chars: 0, isUser: игрок };
    g.count++; g.chars += текст.length; говорящие.set(имя, g);
    запомнитьИмя(имя);

    const t = времяОтправки(mes.send_date);
    if (t !== null) времена.push(t);

    const низ = токены.map(x => x.toLowerCase());
    for (let i = 0; i < низ.length; i++) {
      const w = низ[i];
      if (w.length >= 4 && !СТОП.has(w) && !/^\d+$/.test(w)) слова.set(w, (слова.get(w) || 0) + 1);
      const v = низ[i + 1];
      if (v && w.length >= 3 && v.length >= 3 && !СТОП.has(w) && !СТОП.has(v) && !/\d/.test(w + v)) {
        const пара = w + ' ' + v;
        пары.set(пара, (пары.get(пара) || 0) + 1);
      }
    }
    if (текст) тексты.push({ говорит: ключУчастника(имя), текст: текст.slice(0, 6000) });

    if (!игрок && текст) {
      длины.push({ at, len: текст.length });
      свайпы.push({ at, n: Array.isArray(mes.swipes) && mes.swipes.length ? mes.swipes.length : 1 });
      // Повторы: доля общих троек слов с прошлым ответом модели. Мерим от
      // меньшего из двух — короткий ответ, целиком списанный с длинного, это
      // тоже повтор.
      const тройки = new Set();
      for (let i = 0; i + 2 < низ.length; i++) тройки.add(низ[i] + ' ' + низ[i + 1] + ' ' + низ[i + 2]);
      if (прошлыйИИ && тройки.size >= 5 && прошлыйИИ.тройки.size >= 5) {
        let общих = 0, пример = '';
        for (const x of тройки) {
          if (!прошлыйИИ.тройки.has(x)) continue;
          общих++;
          if (!пример && x.split(' ').filter(w => !СТОП.has(w) && w.length >= 3).length >= 2) пример = x;
        }
        const доля = общих / Math.min(тройки.size, прошлыйИИ.тройки.size);
        сходствоСумма += доля; сходствоПар++;
        if (доля >= 0.12) повторы.push({ at, prev: прошлыйИИ.at, similarity: Math.round(доля * 100), phrase: пример });
      }
      прошлыйИИ = { at, тройки };
      // Диалог — всё в кавычках и строки, начатые тире.
      const вКавычках = (текст.match(/«[^»]*»|“[^”]*”|„[^“”]*[“”]|"[^"\n]*"/g) || []).join('').length;
      const реплики = (текст.match(/(?:^|\n)\s*[—–]\s[^\n]*/g) || []).join('').length;
      const д = Math.min(текст.length, вКавычках + реплики);
      диалог += д; описание += текст.length - д;
    }
    учестьHUD(data, at);
  }

  function учестьHUD(data, at) {
    if (data) {
      hudХодов++;
      const мин = минутыИз(data.scene && data.scene['Время']);
      if (мин !== null) { часы[Math.floor(мин / 60)]++; сВременем++; }
      (Array.isArray(data.characters) ? data.characters : []).forEach(c => c && заполнено(c['Имя']) && запомнитьИмя(c['Имя']));
      const персонажи = Array.isArray(data.characters) ? data.characters : [];
      const nsfw = персонажи.some(c => c && (заполнено(c['Фаза близости']) || заполнено(c['NSFW'])))
        || !!(data.user && (заполнено(data.user['NSFW (Юзер)']) || заполнено(data.user['NSFW'])));
      if (nsfw) { nsfwХодов++; if (!nsfwБыл) nsfwСерий++; }
      nsfwБыл = nsfw;
      const место = (персонажи[0] && персонажи[0]['Место']) || (data.user && data.user['Место']) || '';
      if (заполнено(место)) {
        const ключ = ключМеста(место);
        if (!сцена || !тотЖеМесто(сцена.ключ, ключ)) {
          сцена = { place: String(место).split(/[,;(]/)[0].trim(), ключ, from: at, to: at, turns: 1, start: мин, end: мин };
          сцены.push(сцена);
        } else {
          сцена.to = at; сцена.turns++;
          if (мин !== null) { if (сцена.start === null) сцена.start = мин; сцена.end = мин; }
        }
      }
    }
  }

  function finish() {
    // Темп: паузы больше двух часов делят чат на сессии и в медиану не идут.
    const t = [...времена].sort((a, b) => a - b);
    const паузы = [];
    let сессий = t.length ? 1 : 0;
    for (let i = 1; i < t.length; i++) {
      const мин = (t[i] - t[i - 1]) / 60000;
      if (мин > 120) сессий++; else паузы.push(мин);
    }
    const дней = t.length >= 2 ? Math.max(1, Math.round((t[t.length - 1] - t[0]) / 86400000) + 1) : null;

    const списокГоворящих = [...говорящие.values()].sort((a, b) => b.count - a.count);
    const главные = списокГоворящих.slice(0, 7).map(g => ({ ...g, share: всего ? Math.round(g.count / всего * 1000) / 10 : 0 }));
    const прочие = списокГоворящих.slice(7);
    if (прочие.length) {
      const count = прочие.reduce((s, g) => s + g.count, 0);
      главные.push({ name: 'Остальные', count, chars: прочие.reduce((s, g) => s + g.chars, 0), isUser: false, share: всего ? Math.round(count / всего * 1000) / 10 : 0, other: true });
    }

    // Длина: не больше 48 точек, иначе линия на телефоне превращается в шум.
    const шаг = Math.max(1, Math.ceil(длины.length / 48));
    const точки = [];
    for (let i = 0; i < длины.length; i += шаг) {
      const кусок = длины.slice(i, i + шаг);
      точки.push({ at: кусок[Math.floor(кусок.length / 2)].at, len: Math.round(кусок.reduce((s, x) => s + x.len, 0) / кусок.length) });
    }
    const треть = Math.floor(длины.length / 3);
    const среднее = (xs) => xs.length ? xs.reduce((s, x) => s + x.len, 0) / xs.length : null;
    const первая = треть >= 2 ? среднее(длины.slice(0, треть)) : null;
    const последняя = треть >= 2 ? среднее(длины.slice(-треть)) : null;

    const сСвайпами = свайпы.filter(s => s.n > 1);

    // Упоминания: имя узнаём по основе — «Мари», «Софией», «Софию».
    const образцы = [...имена.entries()].map(([ключ, полное]) => {
      if (нужноПолноеИмя(полное)) return { ключ, полное, rx: new RegExp('(?<![\\p{L}-])' + экранRx(ключ) + '(?![\\p{L}-])', 'iu') };
      const основа = ключ.length >= 5 ? ключ.slice(0, -1) : ключ;
      return { ключ, полное, rx: new RegExp('(?<![\\p{L}])' + экранRx(основа) + '\\p{L}{0,3}(?![\\p{L}])', 'iu') };
    });
    const упоминания = new Map();
    for (const { говорит, текст } of тексты) {
      const кто = образцы.find(o => o.ключ === говорит);
      if (!кто) continue;
      for (const o of образцы) {
        if (o.ключ === говорит || !o.rx.test(текст)) continue;
        const k = кто.полное + '\0' + o.полное;
        упоминания.set(k, (упоминания.get(k) || 0) + 1);
      }
    }

    const длиннаяСцена = сцены.reduce((лучшая, s) => (!лучшая || s.turns > лучшая.turns ? s : лучшая), null);
    const минутыСцены = (s) => (s.start !== null && s.end !== null ? (s.end - s.start + 1440) % 1440 : null);
    const сценаНаружу = (s) => ({ place: s.place, from: s.from, to: s.to, turns: s.turns, minutes: минутыСцены(s) });

    return {
      health: {
        messages: всего, user: отИгрока, ai: всего - отИгрока,
        avgChars: всего ? Math.round(знаков / всего) : 0,
        avgWords: всего ? Math.round(слов / всего) : 0,
        days: дней, perDay: дней ? Math.round(t.length / дней * 10) / 10 : null,
        medianGapMin: паузы.length ? Math.round(медиана(паузы) * 10) / 10 : null,
        sessions: сессий, timed: t.length,
      },
      speakers: главные,
      heatmap: { hours: часы, total: сВременем },
      words: топ(слова, 10).map(([word, count]) => ({ word, count })),
      phrases: топ(пары, 10, 2).map(([phrase, count]) => ({ phrase, count })),
      length: {
        points: точки,
        firstAvg: первая === null ? null : Math.round(первая),
        lastAvg: последняя === null ? null : Math.round(последняя),
        changePct: первая && последняя ? Math.round((последняя - первая) / первая * 100) : null,
      },
      engagement: {
        aiMessages: свайпы.length, swiped: сСвайпами.length,
        extraSwipes: свайпы.reduce((s, x) => s + x.n - 1, 0),
        top: [...сСвайпами].sort((a, b) => b.n - a.n || a.at - b.at).slice(0, 5).map(s => ({ at: s.at, swipes: s.n })),
      },
      boring: {
        avgSimilarity: сходствоПар ? Math.round(сходствоСумма / сходствоПар * 100) : null,
        zones: [...повторы].sort((a, b) => b.similarity - a.similarity || a.at - b.at).slice(0, 5),
      },
      scenes: {
        count: сцены.length,
        avgTurns: сцены.length ? Math.round(сцены.reduce((s, x) => s + x.turns, 0) / сцены.length * 10) / 10 : null,
        longest: длиннаяСцена ? сценаНаружу(длиннаяСцена) : null,
        list: сцены.slice(-12).map(сценаНаружу),
      },
      dialogue: {
        dialogueChars: диалог, descriptionChars: описание,
        share: диалог + описание ? Math.round(диалог / (диалог + описание) * 100) : null,
      },
      nsfw: { hudTurns: hudХодов, nsfwTurns: nsfwХодов, scenes: nsfwСерий, share: hudХодов ? Math.round(nsfwХодов / hudХодов * 100) : 0 },
      activity: активность.finish(),
      mentions: топ(упоминания, 15).map(([k, count]) => { const [from, to] = k.split('\0'); return { from, to, count }; }),
    };
  }

  return { add, finish };
}
