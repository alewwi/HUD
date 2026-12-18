// hud-manager/compact-fields.js
//
// «Сжатые значения» (Настройки → Генерация). Обычно промт просит модель
// писать HUD как можно полнее, и поля раздуваются: отношения по абзацу,
// дневник на страницу. Со сжатием у выбранных полей появляется жёсткий
// размер — «не больше 15 слов», «до 3 пунктов по 6 слов» — прямо в описании
// поля в схеме и общим правилом: размер важнее всех «как можно больше» и
// «не меньше трёх» выше.
//
// Какие поля сжимать — галочки (settings.compactOff — снятые, чтобы новые
// поля каталога были включены сами). Размеры — «Глубокая настройка» там же
// (settings.compactLimits — только то, что отличается от встроенного).
//
// Размер поля: { w } — слов во всём значении; { i, w } — список: не больше
// i пунктов (0 — сколько угодно) по w слов в каждом.

import { строкаПоляСхемы } from './deep-fields.js?v=23.90.100-species.1';

const п = (путь, имя, лимит) => [путь, имя, лимит];

// Поля персонажей сжимаются и у игрока ("us"): там те же коды, только
// «Подробности близости» у игрока свои — UW.
//
// Сжатие — короче, а не беднее. Списки того, что HUD ведёт из хода в ход
// (вещи, планы, нити, следы, люди, страхи, воспоминания, зоны тела), числом
// пунктов не ограничены: потолок выбросил бы синяк вместе с его сроком или
// договорённость, о которой потом спросят. Число пунктов — только у того,
// что пишется заново каждый ход ради живости: ключевые мысли, реплики,
// звуки, журнал дня, новости и слухи. Размеры подобраны по настоящим HUD:
// чуть ниже того, что модель пишет обычно, но так, чтобы все метки поля
// (xp/gt, nw/sn/lt, срок следа, защита) помещались.
export const КАТАЛОГ_СЖАТИЯ = [
  { имя: 'Сцена', поля: [п('sc.Wt', 'Погода', { w: 10 }), п('sc.At', 'Атмосфера', { w: 10 }), п('sc.Md', 'Настроение сцены', { w: 6 })] },
  { имя: 'Облик и роль', поля: [п('cs.C', 'Одежда', { w: 15 }), п('cs.Ap', 'Внешность', { w: 30 }), п('cs.R', 'Роль', { w: 10 }), п('cs.St', 'Статус', { w: 8 })] },
  { имя: 'Здоровье и тело', поля: [п('cs.B', 'Тело и душа', { w: 10 }), п('cs.H', 'Здоровье', { w: 10 }), п('cs.Ph', 'Физиология', { w: 10 }), п('cs.Mrk', 'Следы на теле', { i: 0, w: 10 })] },
  { имя: 'Мысли', поля: [п('cs.Th', 'Мысли', { w: 15 }), п('cs.K', 'Ключевые мысли', { i: 3, w: 6 }), п('cs.Ex', 'Ожидание и реальность', { w: 18 }), п('cs.D', 'Скрытый подтекст', { w: 15 }), п('cs.Eo', 'Разоблачение', { w: 12 })] },
  { имя: 'Жизнь и планы', поля: [п('cs.L', 'Место', { w: 12 }), п('cs.I', 'Инвентарь', { i: 0, w: 4 }), п('cs.G', 'Цели', { w: 18 }), п('cs.S', 'Расписание', { i: 0, w: 6 }), п('cs.Fl', 'Флаги', { i: 0, w: 8 })] },
  { имя: 'Споры и конфликты', поля: [п('cs.X', 'Конфликт', { w: 15 }), п('cs.Jl', 'Ревность', { w: 12 })] },
  { имя: 'Отношения', поля: [п('cs.Rl', 'Отношения', { i: 0, w: 8 }), п('cs.Fr', 'Страхи', { i: 0, w: 6 }), п('cs.Mm', 'Общие воспоминания', { i: 0, w: 8 }), п('cs.Ln', 'Реплики', { i: 3, w: 12 })] },
  { имя: 'Близость: опыт и вкусы', поля: [п('cs.SxL', 'Последний секс', { w: 40 }), п('cs.SxR', 'Регулярность', { w: 15 }), п('cs.Kn', 'Кинки', { i: 0, w: 6 }), п('cs.Ft', 'Фетиши', { i: 0, w: 6 }), п('cs.NG', 'Никогда', { i: 0, w: 6 }), п('cs.NT', 'Не возбуждает', { i: 0, w: 6 })] },
  { имя: 'Близость: сцена', поля: [п('cs.Pos', 'Поза', { w: 20 }), п('cs.Prt', 'Защита', { w: 10 }), п('cs.Org', 'Готовность к оргазму', { w: 12 }), п('cs.Snd', 'Звуки', { i: 3, w: 10 }), п('cs.BM', 'Карта тела', { i: 0, w: 10 }), п('cs.W', 'Подробности близости', { i: 0, w: 10 })] },
  { имя: 'Близость: после', поля: [п('cs.ND', 'После близости', { i: 0, w: 12 }), п('cs.AC', 'Забота после', { w: 25 }), п('cs.SxV', 'Отзыв', { w: 40 })] },
  { имя: 'Память', поля: [п('me.lg', 'События дня', { i: 5, w: 10 }), п('me.fct', 'Факты', { i: 0, w: 12 }), п('me.gun', 'Ружья Чехова', { i: 0, w: 15 }), п('me.prm', 'Обещания', { i: 0, w: 15 })] },
  { имя: 'Дневник и сны', поля: [п('dy.tx', 'Запись дневника', { w: 80 }), п('dy.ab', 'Запись об игроке', { w: 35 }), п('bd.tx', 'Дневник тела', { w: 50 }), п('dr.tx', 'Сны', { w: 50 }), п('dr.mn', 'Толкование', { w: 20 })] },
  { имя: 'Мир', поля: [п('wd.nws', 'Новости', { i: 3, w: 25 }), п('wd.rm', 'Слухи', { i: 3, w: 15 }), п('wd.ad', 'Объявления', { i: 3, w: 12 }), п('wd.com', 'Комментарии', { i: 4, w: 15 }), п('wd.fate', 'Судьба дня', { w: 20 })] },
];

const ВСЕ = КАТАЛОГ_СЖАТИЯ.flatMap(г => г.поля);
export const ПУТИ_СЖАТИЯ = ВСЕ.map(([путь]) => путь);
const ПО_ПУТИ = new Map(ВСЕ.map(([путь, имя, лимит]) => [путь, { имя, лимит }]));
// Поле персонажа — то же поле игрока.
const У_ИГРОКА = (путь) => (/^cs\./.test(путь) ? [путь, 'us.' + (путь === 'cs.W' ? 'UW' : путь.slice(3))] : [путь]);

export const МАКС_СЛОВ = 400;
export const МАКС_ПУНКТОВ = 50;
// Пустое поле ввода — не 0, а «не трогали».
const целое = (v, от, до) => { if (v === '' || v === null || v === undefined) return null; const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(до, Math.max(от, n)) : null; };

/** Встроенный размер поля (копия). */
export function лимитПоУмолчанию(путь) {
  const з = ПО_ПУТИ.get(путь);
  return з ? { ...з.лимит } : null;
}

/** Размер поля с правкой из «Глубокой настройки»; кривая правка не в счёт. */
export function лимитПоля(s, путь) {
  const база = лимитПоУмолчанию(путь);
  if (!база) return null;
  const своё = s && s.compactLimits && typeof s.compactLimits === 'object' ? s.compactLimits[путь] : null;
  if (!своё || typeof своё !== 'object') return база;
  const w = целое(своё.w, 1, МАКС_СЛОВ);
  const i = 'i' in база ? целое(своё.i, 0, МАКС_ПУНКТОВ) : null;
  return { ...база, ...(w !== null ? { w } : {}), ...(i !== null ? { i } : {}) };
}

/**
 * Правки размеров для настроек: только то, что отличается от встроенного,
 * и только известные поля. Принимает { путь: { w, i } }.
 */
export function очиститьЛимиты(сырые) {
  const out = {};
  if (!сырые || typeof сырые !== 'object') return out;
  for (const [путь, v] of Object.entries(сырые)) {
    const база = лимитПоУмолчанию(путь);
    if (!база || !v || typeof v !== 'object') continue;
    const w = целое(v.w, 1, МАКС_СЛОВ);
    const i = 'i' in база ? целое(v.i, 0, МАКС_ПУНКТОВ) : null;
    const запись = {};
    if (w !== null && w !== база.w) запись.w = w;
    if (i !== null && i !== база.i) запись.i = i;
    if (Object.keys(запись).length) out[путь] = запись;
  }
  return out;
}

/** Какие поля сжимаются: пусто, если сжатие выключено. */
export function сжатыеПоля(s) {
  if (!s || s.hudCompact !== true) return [];
  const снято = new Set(Array.isArray(s.compactOff) ? s.compactOff : []);
  return ПУТИ_СЖАТИЯ.filter(путь => !снято.has(путь));
}

/** Размер словами для модели. */
export function текстЛимита(л) {
  if (!л) return '';
  if (!('i' in л)) return `at most ${л.w} words`;
  return л.i > 0 ? `at most ${л.i} items, ${л.w} words each` : `at most ${л.w} words per item, as many items as without a limit`;
}

/** Размер словами для настроек. */
export function подписьЛимита(л) {
  if (!л) return '';
  if (!('i' in л)) return `до ${л.w} слов`;
  return л.i > 0 ? `до ${л.i} пунктов по ${л.w} слов` : `все пункты, по ${л.w} слов`;
}

// Последняя строка-значение в строке схемы — описание поля. У списков
// ("lg": ["[образец]", "описание"]) это второй элемент. Метка размера —
// в конец описания, внутрь его скобок [ … ], если они есть.
const ПОСЛЕДНЯЯ_СТРОКА = /"((?:[^"\\]|\\.)*)"(\s*\]?\s*,?\s*)$/;
function пометитьСтроку(строка, метка) {
  const м = строка.match(ПОСЛЕДНЯЯ_СТРОКА);
  if (!м) return строка;
  const текст = м[1];
  const новый = /\]$/.test(текст) ? текст.slice(0, -1) + ' ' + метка + ']' : текст + ' ' + метка;
  return строка.slice(0, м.index) + '"' + новый + '"' + м[2];
}

export const ПРАВИЛО_СЖАТИЯ = `
- 🗜️ COMPACT VALUES: a field marked «LIMIT» has a hard size set by the user. It overrides any "at least", "as many as", sentence count, "in full" or "every turn in detail" asked anywhere in these instructions or in that field. Shorter, never poorer: keep every fact the HUD tracks — every person, item, mark, plan, thread, promise and fear; every label and code of the field's format (xp:, gt:, nw:, sn:, lt:, dt:, pr:, en:); every number, time, date, fade time, level, status, protection and name — and cut only the describing words around them. Labels, codes, numbers, times, dates, names and emoji do not count as words. A limit with an item count caps entries that are written anew each turn; "as many items as without a limit" means the same number of entries you would write anyway — never fewer facts, threads, promises, plans, appointments, marks or people to make room; each entry is just shorter. A limit never changes WHAT is written: fields written as updates only (MEMORY AS UPDATES), "nc" and the world once a day stay as those rules say — a limit only shortens what you do write. In fields that record the story (Mm, Ln, Fl, S, I, Mrk, lg, fct, gun, prm) the size is for NEW entries: an entry from the last HUD that stays keeps its wording even when it is longer. Quoted lines («…») are chosen shorter, never cut mid-phrase. A diary stays a real entry in full sentences, just a shorter one.`;

/**
 * Схема промта с размерами сжатых полей и правило о них (после правила
 * FORMATTING). Поля, которых в схеме нет (блок выключен), пропускаются.
 */
export function сжатьСхему(текст, s) {
  const пути = сжатыеПоля(s);
  if (!пути.length) return текст;
  const строки = String(текст).split('\n');
  let помечено = 0;
  for (const путь of пути) {
    const метка = `LIMIT: ${текстЛимита(лимитПоля(s, путь))}`;
    for (const где of У_ИГРОКА(путь)) {
      const i = строкаПоляСхемы(строки, где);
      // Поле-блок ("sec": [ … на несколько строк) — не сжимается.
      if (i < 0 || /[[{]\s*,?\s*$/.test(строки[i])) continue;
      const было = строки[i];
      строки[i] = пометитьСтроку(было, метка);
      if (строки[i] !== было) помечено++;
    }
  }
  if (!помечено) return текст;
  return строки.join('\n').replace(/(- ⚠️ FORMATTING:[^\n]*)/, (всё) => всё + ПРАВИЛО_СЖАТИЯ);
}
