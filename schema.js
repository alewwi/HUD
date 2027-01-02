// hud-manager/schema.js
//
// Нормализация схемы HUD: канонизация ключей и добивка пропущенных полей
// значениями по умолчанию. Модель регулярно опускает часть ключей — здесь
// они восстанавливаются, чтобы рендер не спотыкался о undefined.
//
// Правила видимости UI намеренно не трогаются: пустые NSFW-значения
// остаются скрываемыми.

import { settings } from './settings.js?v=23.91.44-omega.1';
import { mapKey } from './utils.js?v=23.91.44-omega.1';
import { mergeCharacterRecords } from './records-merge.js?v=23.91.44-omega.1';
import { выключеноВОтвете, убратьВыключенное } from './deep-fields.js?v=23.91.44-omega.1';
import { сценаПоРусски } from './scene-ru.js?v=23.91.44-omega.1';
import { развернутьКоды, безNCвПамяти, строкаМаршрута, строкаПрогноза, строкаГороскопа, строкаСообщения, настроениеТела, настроениеДневника, уровеньСекрета, огласкаСекрета, видСобытия, фазаБлизости } from './codes.js?v=23.91.44-omega.1';

// Fixed schema defaults. This repairs omitted non-NSFW keys after generation.
// UI visibility rules are intentionally left intact: empty NSFW values remain hideable.
// Набор обязан совпадать с тем, что просит промт в index.js: схема
// подставляет 'empty' всему, чего модель не прислала, и именно это обещано
// строкой «SCHEMA FIXED ... never drop a key». Отрисовка значение 'empty'
// пропускает, поэтому лишних строк в карточке от этого не появляется.
const HUD_CHARACTER_DEFAULTS = { N:'empty', A:'empty', C:'empty', Ap:'empty', R:'empty', B:'empty', H:'empty', Ph:'empty', L:'empty', Th:'empty', K:'empty', Exp:'empty', D:'empty', I:'empty', G:'empty', S:'empty', Rel:'empty', Mem:'empty', Flag:'empty', Jls:'empty', St:'empty', Exo:'empty', X:'empty', SexLast:'empty', SexCount:'empty', SexReg:'empty', Lines:'empty', Trust:'empty', Fears:'empty', SceneState:'empty', BodyMap:'empty', W:'empty', Kink:'empty', Fet:'empty', NoGo:'empty', NoTurn:'empty', NSFW_Det:'empty', Aftercare:'empty', SexRev:'empty' };
const HUD_USER_DEFAULTS = { A:'empty', C:'empty', Ap:'empty', H:'empty', Rel:'empty', L:'empty', UW:'empty' };
const HUD_SCENE_DEFAULTS = { T:'empty', Wth:'empty', Dt:'empty', Atm:'empty', Md:'empty' };
const HUD_MEMORY_DEFAULTS = { timeline:[], mood:{ user:{current:'empty',history:[]}, char:{current:'empty',history:[]} }, route:{user:[],char:[]}, important:[], secrets:[], guns:[] };
const HUD_WORLD_DEFAULTS = { headlines:[], rumors:[], forecast:[], horoscope:[], prediction:[], ads:[], comments:[], economy:[], events:[], city:[], reputation:[] };
const cloneSchemaDefault = v => Array.isArray(v) ? [] : (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k,x]) => [k,cloneSchemaDefault(x)])) : v);
function fillMissingObjectFields(obj, defaults) {
  // Canonicalize aliases BEFORE applying defaults. Otherwise a model that emits
  // display-language keys (e.g. "Время") gets a second alias key (e.g. "T")
  // added by the defaults, and the later key-mapping pass can overwrite the
  // real value with "empty". Preserve actual values; use defaults only for
  // fields that are genuinely absent.
  const out = {};
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [key, value] of Object.entries(obj)) {
      const canonicalKey = mapKey(key);
      // Prefer an explicitly canonical/display-language key over an alias if
      // both are present in the same object. This prevents "Имя" being
      // replaced by a stale "N" value (or vice versa).
      if (!(canonicalKey in out) || key === canonicalKey) out[canonicalKey] = value;
    }
  }
  for (const [key, def] of Object.entries(defaults)) {
    const canonicalKey = mapKey(key);
    if (out[canonicalKey] === undefined || out[canonicalKey] === null) {
      out[canonicalKey] = cloneSchemaDefault(def);
    }
  }
  return out;
}
function fillMemoryFields(obj, defaults) {
  const out = {};
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [key, value] of Object.entries(obj)) {
      const n = String(key ?? '').trim().toLowerCase().replace(/[ё]/g, 'е').replace(/[\s_-]+/g, ' ');
      let canonicalKey = key;
      if (n === 'timeline' || n === 'таймлайн') canonicalKey = 'timeline';
      else if (n === 'mood' || n === 'настроение' || n === 'эмоции' || n === 'эмоция') canonicalKey = 'mood';
      else if (n === 'route' || n === 'маршрут' || n === 'маршруты') canonicalKey = 'route';
      else if (n === 'important' || n === 'важное') canonicalKey = 'important';
      else if (n === 'secrets' || n === 'секреты') canonicalKey = 'secrets';
      else if (n === 'guns' || n === 'ружья' || n === 'ружья чехова') canonicalKey = 'guns';
      else if (n === 'promises' || n === 'обещания') canonicalKey = 'promises';
      else if (n === 'household' || n === 'быт') canonicalKey = 'household';
      else if (n === 'misunderstandings' || n === 'недопонимания') canonicalKey = 'misunderstandings';
      if (!(canonicalKey in out) || key === canonicalKey) out[canonicalKey] = value;
    }
  }
  for (const [key, def] of Object.entries(defaults)) {
    if (out[key] === undefined || out[key] === null) out[key] = cloneSchemaDefault(def);
  }
  return out;
}

function fillMoodActorFields(obj, defaults) {
  const out = {};
  if (typeof obj === 'string') {
    out.current = obj;
    out.history = [];
  } else if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [key, value] of Object.entries(obj)) {
      const n = String(key ?? '').trim().toLowerCase().replace(/[ё]/g, 'е').replace(/[\s_-]+/g, ' ');
      const canonicalKey = (n === 'current' || n === 'текущее' || n === 'текущее настроение' || n === 'сейчас') ? 'current'
        : (n === 'history' || n === 'история') ? 'history'
        : key;
      if (!(canonicalKey in out) || key === canonicalKey) out[canonicalKey] = value;
    }
  }
  for (const [key, def] of Object.entries(defaults)) {
    if (out[key] === undefined || out[key] === null) out[key] = cloneSchemaDefault(def);
  }
  return out;
}

function normalizeHUDSchema(parsed) {
  const root = (parsed && typeof parsed === 'object') ? parsed : {};
  // Модель пишет разделы короткими кодами (chats, taps, log, tx…). Разворачиваем
  // их первыми, чтобы дальше работать с привычными названиями.
  // Глубокая настройка (deep-fields.js): выключенное убираем, пока ключи —
  // коды промта. Так оно уходит и из старых сообщений, где модель его писала.
  убратьВыключенное(root, выключеноВОтвете(settings));
  развернутьКоды(root);
  // Неразвёрнутое «nc» в памяти (старый ход) на экран не идёт: «Не знает: nc».
  безNCвПамяти(root.memory);
  root.scene =fillMissingObjectFields(root.scene, HUD_SCENE_DEFAULTS);
  root.characters = Array.isArray(root.characters) ? root.characters.map(c => fillMissingObjectFields(c, HUD_CHARACTER_DEFAULTS)) : [];
  if (settings.enableUserBlock) root.user = fillMissingObjectFields(root.user, HUD_USER_DEFAULTS);
  if (settings.enableMemory) {
    root.memory = fillMemoryFields(root.memory, HUD_MEMORY_DEFAULTS);
    root.memory.mood = fillMoodActorFields(root.memory.mood, HUD_MEMORY_DEFAULTS.mood);
    root.memory.mood.user = fillMoodActorFields(root.memory.mood.user, HUD_MEMORY_DEFAULTS.mood.user);
    root.memory.mood.char = fillMoodActorFields(root.memory.mood.char, HUD_MEMORY_DEFAULTS.mood.char);
    root.memory.route = fillMemoryFields(root.memory.route, HUD_MEMORY_DEFAULTS.route);
  }
  if (settings.enablePhone && (!root.chatsMap || typeof root.chatsMap !== 'object' || Array.isArray(root.chatsMap))) root.chatsMap = {};
  if (settings.enableIntercepts && !Array.isArray(root.intercepts)) root.intercepts = [];
  if (settings.enableDiary && !Array.isArray(root.diary)) root.diary = [];
  if (settings.enableDreams && !Array.isArray(root.dreams)) root.dreams = [];
  if (settings.enableWorld) root.world = fillMissingObjectFields(root.world, HUD_WORLD_DEFAULTS);
  return root;
}

// Свои статы (custom-stats.js): "Cst" у персонажа и игрока, "cst" в корне.
// Имена статов — содержание, а не коды: mapKey их не трогает, значения — строкой.
function своиЗначения(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out = {};
  for (const [к, з] of Object.entries(v)) {
    const имя = String(к).trim();
    if (!имя) continue;
    out[имя] = Array.isArray(з) ? з.map(x => String(x ?? '')).join('; ') : (з && typeof з === 'object' ? Object.values(з).map(x => String(x ?? '')).join('; ') : String(з ?? ''));
  }
  return out;
}
function сосвоими(сырой, готовый) {
  if (!готовый || typeof готовый !== 'object') return готовый;
  delete готовый.Cst;
  const свои = сырой && typeof сырой === 'object' ? своиЗначения(сырой.Cst) : {};
  if (Object.keys(свои).length) готовый.Cst = свои;
  return готовый;
}

// «(!…)» — метка раны доверия: модель пишет её в «Доверии» («40 (!ударила при
// всех)»), и там она становится шрамом. В «Отношения» модель иногда
// переносит её тем же видом — «лидер (!пять месяцев скрывал…)», — и на экране
// оставалось «(!…» как есть. Рана живёт в «Доверии», в отношениях её нет.
const МЕТКА_РАНЫ = /\s*\(\s*!\s*[^()]{1,300}\)/g;
export const безМеткиРаныВТексте = (v) => typeof v === 'string' ? v.replace(МЕТКА_РАНЫ, '').replace(/\s+([;,.])/g, '$1') : v;
function безМеткиРаны(c) {
  if (c && typeof c === 'object' && typeof c['Отношения'] === 'string') c['Отношения'] = безМеткиРаныВТексте(c['Отношения']);
  return c;
}

const ЗАГЛУШКА_ИГРОКА = /^(?:user|\{\{\s*user\s*\}\}|<\s*user\s*>)$/i;
export function имяВТелефоне(имя, игрок) {
  return игрок && !ЗАГЛУШКА_ИГРОКА.test(игрок) && ЗАГЛУШКА_ИГРОКА.test(имя.trim()) ? игрок : имя;
}

export function normalizeJSONData(parsed) {
  parsed = normalizeHUDSchema(parsed);
  // Строка для экрана. Модель присылает заглушки («empty», «none») там, где
  // сказать нечего, а схема сама подставляет «empty» недостающим полям — на
  // экран такое слово попадать не должно: «Эмоции: Мари: empty», пустые
  // новости с голосованием. Объект или массив вместо строки разворачиваем
  // в текст — иначе на экране оказывалось «[object Object]».
  const ЗАГЛУШКА = /^(?:empty|none|null|undefined|n\/a)$/i;
  const toStr = (v) => {
    if (v === null || v === undefined) return '';
    if (Array.isArray(v)) return v.map(toStr).filter(Boolean).join('; ');
    if (typeof v === 'object') return Object.values(v).map(toStr).filter(Boolean).join('; ');
    const s = String(v);
    return ЗАГЛУШКА.test(s.trim()) ? '' : s;
  };
  // Local safety predicate used by Memory normalization. Keep it here because
  // the parser must not depend on a renderer-scoped helper.
  const valid = (v) => v !== null && v !== undefined && String(v).trim() !== '' && !/^(empty|none)$/i.test(String(v).trim());
  const normalizeValue = (v) => {
    if (v === null || v === undefined) return '';
    if (Array.isArray(v)) return v.map(normalizeValue);
    if (typeof v === 'object') {
      const out = {};
      for (const key of Object.keys(v)) out[mapKey(key)] = normalizeValue(v[key]);
      return out;
    }
    return String(v);
  };
  const mapKeys = (obj) => {
    if (typeof obj !== 'object' || obj === null) return {};
    const res = {};
    for (const k of Object.keys(obj)) {
      const ключ = mapKey(k), v = obj[k];
      // «Вторичный пол» объектом ({ss, sc, ht…}): его подкоды совпадают с кодами
      // других полей (ss — «Фаза близости»), поэтому не переводим их, а собираем
      // строку «ss: …; sc: …», как просит промт.
      res[ключ] = ключ === 'Вторичный пол' && v && typeof v === 'object' && !Array.isArray(v)
        ? Object.entries(v).map(([к, з]) => `${к}: ${Array.isArray(з) ? з.join(', ') : toStr(з)}`).join('; ')
        : normalizeValue(v);
    }
    return res;
  };
  const toArr = (v) => Array.isArray(v) ? v.map(toStr) : (v ? [toStr(v)] : []);
  const cleanArray = (arr) => { return toArr(arr).filter(item => { if (!item || !item.trim()) return false; let lower = item.toLowerCase(); return !lower.includes('generate unlimited') && !lower.includes('n amount') && !lower.includes('generate at least'); }); };

  let chars = Array.isArray(parsed.characters) ? parsed.characters : (typeof parsed.characters === 'object' && parsed.characters !== null ? [parsed.characters] : []);
  chars = mergeCharacterRecords(chars);
  let world = parsed.world || {};
  // Список участников осмыслен только для настоящей группы — троих и
  // больше. Промт этого требует и прямо обещает, что короткие списки
  // отбрасываются, но отбрасывать было некому: модель регулярно присылает
  // одно-два имени, и в шапке переписки появлялась бессмысленная плашка
  // «Участники: Аня». Отсекаем здесь, в нормализации, чтобы правило
  // действовало сразу для всех потребителей — и для телефона, и для
  // перехватов, — а не в каждом рендерере по отдельности.
  const groupParticipants = (value) => {
    const names = toStr(value)
      .split(/[;,]/)
      .map(s => s.trim())
      .filter(s => s && !/^(нет|none|empty|n\/a|-|—)$/i.test(s));
    return names.length >= 3 ? names.join('; ') : '';
  };

  // Модель вместо имени игрока пишет «User», «{{user}}» или «<user>» — в
  // телефоне и перехватах показываем настоящее имя персоны Таверны: и в
  // названии чата, и в отправителе, и в получателе. Иначе «User» ещё и
  // считался владельцем телефона (msg-feed.js), и пузырь вставал не туда.
  const игрокСейчас = (() => { try { const ctx = typeof SillyTavern !== 'undefined' && SillyTavern.getContext ? SillyTavern.getContext() : null; return String((ctx && ctx.name1) || '').trim(); } catch (_) { return ''; } })();
  const имяЗаглушки = (v) => имяВТелефоне(toStr(v), игрокСейчас);
  const составЗаглушки = (v) => (typeof v === 'string' ? v.split(/([;,])/).map(ч => (/^[;,]$/.test(ч) ? ч : ч.replace(/^(\s*)(.*?)(\s*)$/, (всё, а, имя, б) => а + имяЗаглушки(имя) + б))).join('') : v);
  const строкаЗаглушки = (стр) => {
    const t = toStr(стр);
    if (!игрокСейчас || ЗАГЛУШКА_ИГРОКА.test(игрокСейчас)) return t;
    const м = t.match(/^(\s*)([^:[\]|]+?)(\s*:)/);
    if (!м) return t;
    const голова = м[2].split(/(\s*(?:->|→)\s*)/).map(ч => (/^\s*(?:->|→)\s*$/.test(ч) ? ч : имяЗаглушки(ч))).join('');
    return голова === м[2] ? t : м[1] + голова + м[3] + t.slice(м[0].length);
  };
  let chatsMap = {};
  if (typeof parsed.chatsMap === 'object' && parsed.chatsMap !== null) {
    for (const k of Object.keys(parsed.chatsMap)) {
      const c = parsed.chatsMap[k];
      if (!c || typeof c !== 'object') continue;
      // Статус (ur, dl…) и исход звонка приходят кодами — разворачиваем в слова,
      // которые ищут переписка и уведомления.
      chatsMap[имяЗаглушки(k)] = { owner: имяЗаглушки(c.owner), participants: groupParticipants(составЗаглушки(c.participants)), messages: cleanArray(c.messages).map(строкаСообщения).map(строкаЗаглушки) };
    }
  }
  let interceptsParsed = [];
  if (Array.isArray(parsed.intercepts)) {
    interceptsParsed = parsed.intercepts.map(i => {
      if (typeof i === 'object' && i !== null) return { target: имяЗаглушки(i.target), chatName: имяЗаглушки(i.chatName), participants: groupParticipants(составЗаглушки(i.participants)), messages: cleanArray(i.messages).map(строкаСообщения).map(строкаЗаглушки) }; return null;
    }).filter(i => i && (i.messages.length || valid(i.target) || valid(i.chatName)));
  }
  let diaryParsed = [];
  if (Array.isArray(parsed.diary)) {
    diaryParsed = parsed.diary.map(d => {
      if (typeof d === 'string') return { author:'', time:'', text:toStr(d), aboutUser:'', mood:'', emotion:'' };
      if (typeof d === 'object' && d !== null) return {
        author: toStr(d.author),
        time: toStr(d.time),
        text: toStr(d.text),
        aboutUser: toStr(d.aboutUser),
        mood: настроениеДневника(toStr(d.mood || d.emotion || '')),
        emotion: настроениеДневника(toStr(d.emotion || d.mood || ''))
      };
      return null;
    }).filter(d => d && (valid(d.text) || valid(d.aboutUser)));
  }
  // Дневник тела — те же записи, что и в обычном дневнике, но про близость.
  // Разбираем отдельным списком: у него своя вкладка и своё оформление.
  let bodyDiaryParsed = [];
  if (Array.isArray(parsed.bodyDiary)) {
    bodyDiaryParsed = parsed.bodyDiary.map(d => {
      if (typeof d === 'string') return { author: '', time: '', text: d, mood: '' };
      if (d && typeof d === 'object') return {
        author: toStr(d.author), time: toStr(d.time),
        text: toStr(d.text), mood: настроениеТела(toStr(d.mood || d.emotion || '')),
      };
      return null;
    }).filter(d => d && valid(d.text));
  }

  let dreamsParsed = [];
  if (Array.isArray(parsed.dreams)) {
    dreamsParsed = parsed.dreams.map(d => {
      if (typeof d === 'string') return { text: toStr(d), meaning: '' }; 
      if (typeof d === 'object' && d !== null) return { text: toStr(d.text), meaning: toStr(d.meaning) }; return null;
    }).filter(d => d !== null && valid(d.text));
  }

  // Спутники: животные, фамильяры, дроны. Строка вместо объекта — одно имя.
  // Верховые и тягловые (render/medieval-life.js): груз, силы, корм, сбруя, постой.
  const ПОДПИСИ_ВЬЮЧНЫХ = { ld: 'Груз', rst: 'Выносливость', fod: 'Корм', tck: 'Сбруя', stb: 'Постой', inj: 'Рана' };
  const companionsParsed = (Array.isArray(parsed.companions) ? parsed.companions : [])
    .map(p => {
      if (typeof p === 'string') return { name: toStr(p), species: '', age: '', eyes: '', wants: '', treat: '', owner: '', mood: '', condition: '', diet: '', bond: '', skills: '', note: '', levels: '', injuries: '', scars: '', extra: [] };
      if (!p || typeof p !== 'object') return null;
      const один = (k) => toStr(Array.isArray(p[k]) ? p[k].join('; ') : p[k]);
      // Модель не всегда пишет коды из инструкции: «k» вместо «sp», «s» вместо
      // «nte», «w» — вес. Берём первое непустое из синонимов, иначе спутник
      // остаётся с одним именем.
      const взято = new Set();
      const поле = (...ключи) => { ключи.forEach(k => взято.add(k)); for (const k of ключи) { const v = один(k); if (v && valid(v)) return v; } return ''; };
      const вес = поле('weight', 'wt', 'wgt', 'w', 'вес');
      const вид = поле('species', 'sp', 'kind', 'k', 'type', 'breed', 'вид', 'порода');
      const спутник = { name: поле('name', 'n', 'nm', 'имя'), species: [вид, вес].filter(Boolean).join(' · '), owner: поле('owner', 'ow', 'o', 'master', 'хозяин'),
        age: поле('age', 'ag', 'возраст', 'years'),
        eyes: поле('eyes', 'eye', 'ey', 'глаза'), wants: поле('wants', 'wnt', 'want', 'wish', 'хочет', 'желание', 'желания'), treat: поле('treat', 'trt', 'snack', 'favorite', 'fav', 'лакомство'),
        mood: поле('mood', 'md', 'm', 'настроение'), condition: поле('condition', 'cnd', 'health', 'hlt', 'h', 'hp', 'состояние', 'здоровье'), diet: поле('diet', 'fd', 'food', 'f', 'рацион', 'еда'),
        bond: поле('bond', 'bnd', 'b', 'loyalty', 'привязанность'), skills: поле('skills', 'skl', 'sk', 'tricks', 'умения'),
        note: поле('note', 'nte', 'st', 'sts', 's', 'state', 'status', 'doing', 'now', 'act', 'сейчас') };
      // Раны списком (render/pet-wounds.js): группы через «|». Список или объект от модели — тоже.
      const группа = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v).map(([k, x]) => k + ': ' + toStr(x)).join('; ') : toStr(v));
      const раны = (...ключи) => { ключи.forEach(k => взято.add(k)); for (const k of ключи) { const v = p[k]; const s = Array.isArray(v) ? v.map(группа).filter(Boolean).join(' | ') : группа(v); if (s && valid(s)) return s; } return ''; };
      спутник.injuries = раны('injuries', 'inj', 'ill', 'wounds', 'wound', 'раны', 'рана');
      спутник.scars = раны('scars', 'scr', 'scar', 'шрамы');
      // Потребности 1-5 для тамагочи: строка «Сытость: 4; Энергия: 3» или объект.
      const сырыеУровни = ['levels', 'lv', 'needs', 'потребности'].map(k => p[k]).find(v => v !== undefined && v !== null && v !== '');
      ['levels', 'lv', 'needs', 'потребности'].forEach(k => взято.add(k));
      спутник.levels = сырыеУровни && typeof сырыеУровни === 'object' && !Array.isArray(сырыеУровни)
        ? Object.entries(сырыеУровни).map(([k, v]) => k + ': ' + toStr(v)).join('; ')
        : toStr(Array.isArray(сырыеУровни) ? сырыеУровни.join('; ') : (сырыеУровни ?? ''));
      // Что осталось неузнанным — не выбрасываем: модель могла придумать своё
      // поле («возраст», «окрас»). Показываем строкой с тем ключом, что есть.
      // Нормализация бывает повторной — уже собранный список сохраняем.
      спутник.extra = [...(Array.isArray(p.extra) ? p.extra.filter(д => д && д.key) : [])].concat(Object.keys(p).filter(k => k !== 'extra' && !взято.has(k) && ['string', 'number'].includes(typeof p[k]) && valid(один(k))).map(k => ({ key: ПОДПИСИ_ВЬЮЧНЫХ[k.toLowerCase()] || k, value: один(k) })));
      return спутник;
    })
    .filter(p => p && valid(p.name));

  // === ПАРСЕР ПАМЯТИ ===
  let memoryParsed = { timeline: [], mood: { user: { current: '', history: [] }, char: { current: '', history: [] } }, route: { user: [], char: [] }, important: [], secrets: [], guns: [] };
  if (parsed.memory && typeof parsed.memory === 'object') {
      // Без среза: первой модель ставит еду, дописанную задним числом по просьбе HUD, — раньше она молча пропадала.
      memoryParsed.timeline = cleanArray(parsed.memory.timeline);
      memoryParsed.important = typeof parsed.memory.important === 'string' ? parsed.memory.important.split(';').map(s=>s.trim()).filter(Boolean) : cleanArray(parsed.memory.important);
      // Ружья Чехова: строка «завязка | к кому относится | статус».
      memoryParsed.guns = cleanArray(parsed.memory.guns).filter(valid);
      // Обещания: «кто → кому | что | срок | open / kept / broken».
      memoryParsed.promises = cleanArray(parsed.memory.promises).filter(valid);
      // Быт хода (hk): «eat: …; wash: …» — строкой; render/life.js копит.
      const быт = parsed.memory.household;
      if (быт !== undefined && быт !== null) memoryParsed.household = Array.isArray(быт) ? cleanArray(быт).join('; ') : toStr(быт);
      const rawMood = parsed.memory.mood;
      if (rawMood && typeof rawMood === 'object' && !Array.isArray(rawMood)) {
          const extractActorMood = (value) => {
              if (value && typeof value === 'object' && !Array.isArray(value)) {
                  return {
                      current: toStr(value.current || value.текущее || value['текущее настроение'] || ''),
                      history: cleanArray(value.history || value.история || []).slice(-12)
                  };
              }
              if (value !== null && value !== undefined && String(value).trim()) return { current: toStr(value), history: [] };
              return { current: '', history: [] };
          };
          // Support both the canonical {user, char} shape and Russian aliases.
          const u = rawMood.user ?? rawMood.юзер ?? rawMood['пользователь'] ?? rawMood['{{user}}'];
          const c = rawMood.char ?? rawMood.персонаж ?? rawMood['персонаж'] ?? rawMood['{{char}}'];
          memoryParsed.mood.user = extractActorMood(u);
          memoryParsed.mood.char = extractActorMood(c);

          // If the model supplied a shared mood string instead of separate actors,
          // use it for both so the UI never falls back to a misleading empty value.
          if (!memoryParsed.mood.user.current && !memoryParsed.mood.char.current) {
              const shared = toStr(rawMood.current || rawMood.value || rawMood.текущее || '');
              if (shared) {
                  memoryParsed.mood.user.current = shared;
                  memoryParsed.mood.char.current = shared;
              }
          }
      } else if (rawMood) {
          const shared = toStr(rawMood);
          memoryParsed.mood.user.current = shared;
          memoryParsed.mood.char.current = shared;
      }
      if (parsed.memory.route && typeof parsed.memory.route === 'object') {
          // Действие в конце строки модель пишет кодом (arr, left…). Переводим
          // здесь, а не в отрисовке: перенос прошлых ходов сравнивает строки, и
          // «прибытие» и «arr» у одной точки не должны стать двумя остановками.
          memoryParsed.route.user = cleanArray(parsed.memory.route.user).slice(-20).map(строкаМаршрута);
          memoryParsed.route.char = cleanArray(parsed.memory.route.char).slice(-20).map(строкаМаршрута);
      }
      if (Array.isArray(parsed.memory.secrets)) {
          memoryParsed.secrets = parsed.memory.secrets.map(s => {
              if (!s || typeof s !== 'object') return null;
              const status = огласкаСекрета(toStr(s.status || s.state || 'unknown')).toLowerCase();
              if (s.revealed === true || /^(revealed|раскрыт|раскрыто|known_to_all)$/.test(status)) return null;
              const splitNames = (value) => {
                  if (Array.isArray(value)) return value.flatMap(x => {
                      if (x && typeof x === 'object') return [toStr(x.name || x.who)];
                      return String(x || '').split(/[;,]/).map(v => v.trim());
                  }).filter(valid);
                  if (!valid(value)) return [];
                  return String(value).split(/[;,]/).map(v => v.trim()).filter(valid);
              };
              const rawKnows = Array.isArray(s.knows) ? s.knows : splitNames(s.knows).map(name => ({name, source: ''}));
              const knows = rawKnows.flatMap(k => {
                  if (k && typeof k === 'object') {
                      const names = splitNames(k.name || k.who);
                      return names.map(name => ({name, source: toStr(k.source || '')}));
                  }
                  return splitNames(k).map(name => ({name, source: ''}));
              }).filter(k => valid(k.name));
              const hiddenRaw = s.hidden ?? s.doesNotKnow ?? s.unknown ?? s.notKnow ?? s.notKnown;
              let hidden = splitNames(hiddenRaw);
              if (!hidden.length) {
                  const activeNames = [];
                  const addName = v => {
                      const n = toStr(v).trim();
                      if (valid(n) && !activeNames.some(x => x.toLowerCase() === n.toLowerCase())) activeNames.push(n);
                  };
                  const userObj = parsed.user && typeof parsed.user === 'object' ? parsed.user : {};
                  addName(userObj.N || userObj.name || userObj['Имя'] || userObj['Name']);
                  (Array.isArray(parsed.characters) ? parsed.characters : []).forEach(c => {
                      if (c && typeof c === 'object') addName(c.N || c.name || c['Имя'] || c['Name']);
                  });
                  const knownSet = new Set(knows.map(k => k.name.toLowerCase()));
                  hidden = activeNames.filter(n => !knownSet.has(n.toLowerCase()));
              }
              // Один человек — один раз, и знающий не бывает в неведении: модель
              // повторяет имя и вписывает посвящённого в оба списка.
              const видели = new Set();
              const knowsUniq = knows.filter(k => { const n = k.name.toLowerCase(); if (видели.has(n)) return false; видели.add(n); return true; });
              const hiddenUniq = hidden.filter(n => { const x = n.toLowerCase(); if (видели.has(x)) return false; видели.add(x); return true; });
              return { fact: toStr(s.fact), level: уровеньСекрета(toStr(s.level || 'medium')).toLowerCase(), status, knows: knowsUniq, hidden: hiddenUniq };
          }).filter(s => s && valid(s.fact));
      }
      // Недопонимания (me.mis): пункты как написала модель, короткими ключами;
      // разбор и проверка — misunderstandings.js (разобратьСписок), при показе.
      if (Array.isArray(parsed.memory.misunderstandings)) {
          memoryParsed.misunderstandings = parsed.memory.misunderstandings.filter(x => x && typeof x === 'object' && !Array.isArray(x));
      }
  }

  // Телефонная ОС: контакты, галерея, заметки, карты, поисковые запросы.
  // Каждая секция необязательна — приложение без данных покажет пустой экран.
  // Судьба записи календаря: модель пишет слово как придётся.
  const статусСобытия = (v) => {
    const s = String(v || '').toLowerCase();
    if (/cancel|called off|abandon|отмен|сорвал/.test(s)) return 'cancelled';
    if (/moved|resched|postpon|перен[её]с/.test(s)) return 'moved';
    if (/\bnot\b|\bincomplete|undone|(?<![\p{L}])не\s/u.test(s)) return 'open';
    if (/done|complete|finish|сделан|выполн|состоял/.test(s)) return 'done';
    return /open|открыт|запланир/.test(s) ? 'open' : '';
  };
  const phoneSection = (arr, fields) => (Array.isArray(arr) ? arr : [])
    .map(item => {
      if (typeof item === 'string') return { [fields[0]]: toStr(item) };
      if (!item || typeof item !== 'object') return null;
      const out = {};
      fields.forEach(f => { out[f] = toStr(item[f]); });
      return out;
    })
    .filter(o => o && Object.values(o).some(v => v));
  const rawPhone = (parsed.phone && typeof parsed.phone === 'object' && !Array.isArray(parsed.phone)) ? parsed.phone : {};
  const phoneParsed = {
    owner: toStr(rawPhone.owner),
    // Чужая рука (phone-hand.js): «Вера; o» — телефон у неё и открыт; пусто — у владельца.
    holder: toStr(rawPhone.holder),
    // realName — под ложным именем («Автосервис»), whoIs — кто под ласковым или
    // родственным («Любимая», «Папа»): разные вещи, рисуются по-разному.
    contacts: phoneSection(rawPhone.contacts, ['name', 'note', 'realName', 'whoIs']),
    gallery:  phoneSection(rawPhone.gallery,  ['title', 'time', 'desc', 'meta']),
    notes:    phoneSection(rawPhone.notes,    ['title', 'time', 'text', 'footer']),
    maps:     phoneSection(rawPhone.maps,     ['place', 'note']),
    search:   cleanArray(rawPhone.search),
    // Кошелёк: баланс и валюта строками, движения по счёту — списком.
    // Карты телефон рисует сам, модель их не выдумывает.
    // Уровень достатка, доходы и счета (render/bank.js) — модель заводит их
    // один раз и повторяет; банк считает по ним зарплаты и платежи месяца.
    wallet: (() => {
      const w = (rawPhone.wallet && typeof rawPhone.wallet === 'object' && !Array.isArray(rawPhone.wallet)) ? rawPhone.wallet : {};
      const tx = phoneSection(w.transactions, ['title', 'amount', 'time', 'note']);
      const balance = toStr(w.balance), currency = toStr(w.currency);
      const level = toStr(w.level).toLowerCase();
      const income = phoneSection(w.income, ['title', 'amount', 'days']);
      const bills = phoneSection(w.bills, ['title', 'amount', 'days', 'kind']);
      // Пустой список, который модель написала сама («inc: []» — уволили,
      // счёт закрыт), сохраняем: банк поймёт, что доходов больше нет.
      // Пропущенный список и список из пустых заготовок ({ti:''}) — как
      // пропущенный: план не трогаем.
      return (balance || currency || tx.length) ? { balance, currency, transactions: tx, ...(level ? { level } : {}), ...(income.length || (Array.isArray(w.income) && !w.income.length) ? { income } : {}), ...(bills.length || (Array.isArray(w.bills) && !w.bills.length) ? { bills } : {}) } : null;
    })(),
    calendar: phoneSection(rawPhone.calendar, ['date', 'title', 'kind', 'time', 'status', 'movedFrom']).map(с => ({ ...с, kind: видСобытия(с.kind), status: статусСобытия(с.status) })),
    // Жильё владельца и его услуги («Дом», render/home-logic.js): модель пишет
    // один раз и повторяет; расход, счета и сроки считает HUD. Коды — как у
    // модели. Без услуг — нет и жилья.
    home: (() => {
      const h = (rawPhone.home && typeof rawPhone.home === 'object' && !Array.isArray(rawPhone.home)) ? rawPhone.home : null;
      if (!h) return null;
      const sv = phoneSection(h.sv, ['kd', 'ti', 'py', 'bm', 'tr', 'am', 'fx', 'dd', 'st', 'co']).filter(у => у.kd);
      return sv.length ? { tp: toStr(h.tp), pp: toStr(h.pp), ar: toStr(h.ar), ad: toStr(h.ad), sv } : null;
    })(),
    // Заказы этого хода: такси, курьер, посылка, вызов службы (render/delivery.js).
    orders: phoneSection(rawPhone.orders, ['kind', 'service', 'from', 'to', 'what', 'forWhom', 'surprise', 'price', 'time', 'status', 'fine', 'note']),
    // Здоровье: сон прошлой ночи, шаги за день, пульс сейчас — строками.
    health: (() => {
      const h = (rawPhone.health && typeof rawPhone.health === 'object' && !Array.isArray(rawPhone.health)) ? rawPhone.health : {};
      const sleep = toStr(h.sleep), steps = toStr(h.steps), pulse = toStr(h.pulse);
      return (sleep || steps || pulse) ? { sleep, steps, pulse } : null;
    })(),
  };

  // Средневековая шкатулка: те же календарь, кошель, записи и карта, что у
  // телефона, плюс грамоты и памятные вещи. Письма и подслушанное — отдельно.
  const rawSatchel = (parsed.satchel && typeof parsed.satchel === 'object' && !Array.isArray(parsed.satchel)) ? parsed.satchel : {};
  const satchelParsed = {
    owner: toStr(rawSatchel.owner),
    notes:     phoneSection(rawSatchel.notes,     ['title', 'time', 'text', 'footer']),
    maps:      phoneSection(rawSatchel.maps,      ['place', 'note']),
    documents: phoneSection(rawSatchel.documents, ['title', 'kind', 'seal', 'text', 'status', 'grants', 'where', 'recognized', 'here']),
    keepsakes: phoneSection(rawSatchel.keepsakes, ['title', 'desc', 'from']),
    wallet: (() => {
      const w = (rawSatchel.wallet && typeof rawSatchel.wallet === 'object' && !Array.isArray(rawSatchel.wallet)) ? rawSatchel.wallet : {};
      const tx = phoneSection(w.transactions, ['title', 'amount', 'time', 'note']);
      const balance = toStr(w.balance), currency = toStr(w.currency);
      return (balance || currency || tx.length) ? { balance, currency, transactions: tx } : null;
    })(),
    calendar: phoneSection(rawSatchel.calendar, ['date', 'title', 'kind', 'time', 'status', 'movedFrom']).map(с => ({ ...с, kind: видСобытия(с.kind), status: статусСобытия(с.status) })),
  };
  const lettersParsed = phoneSection(parsed.letters, ['text', 'from', 'to', 'time', 'status', 'seal', 'via', 'eta'])
    .filter(l => valid(l.text) || valid(l.from));
  const overheardParsed = (Array.isArray(parsed.overheard) ? parsed.overheard : []).map(o => {
    if (!o || typeof o !== 'object') return null;
    return { kind: toStr(o.kind), where: toStr(o.where), how: toStr(o.how), time: toStr(o.time),
      from: toStr(o.from), to: toStr(o.to), seal: toStr(o.seal), lines: cleanArray(o.lines) };
  }).filter(o => o && (o.lines.length || valid(o.where)));

  // Жизнь эпохи (render/medieval-life.js): части «ep» — строки «a | b | …»,
  // разрезанные по «|». Повторная нормализация получает уже разрезанные.
  const epochParsed = (() => {
    const e = (parsed.epoch && typeof parsed.epoch === 'object' && !Array.isArray(parsed.epoch)) ? parsed.epoch : {};
    const out = {};
    for (const k of ['hon', 'sup', 'fth', 'ch', 'wt', 'hh', 'law']) {
      const v = e[k];
      const rows = (Array.isArray(v) ? v : typeof v === 'string' ? [v] : [])
        .map(x => (x && typeof x === 'object' ? Object.values(x).map(toStr).join(' | ') : toStr(x)).trim())
        .filter(x => x && valid(x) && !/^nc$/i.test(x) && !/^\[.*\]$/.test(x) && x.includes('|'))
        .map(x => x.split('|').map(y => y.trim()));
      if (rows.length) out[k] = rows;
    }
    return out;
  })();

  // Бой (cb) — срез хода, строками; render/combat.js разбирает сам.
  const боевой = (b) => {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
    const ДЛИННЫЕ = { stage: 'st', participants: 'pt', initiative: 'in', cover: 'cv', adrenaline: 'ad', nerve: 'nv', chase: 'ch' };
    const out = {};
    for (const [k, v] of Object.entries(b)) { const к = ДЛИННЫЕ[k] || k; if (['st', 'pt', 'in', 'cv', 'ad', 'nv', 'ch'].includes(к)) out[к] = Array.isArray(v) ? cleanArray(v).join(' | ') : toStr(v); }
    return valid(out.st) || valid(out.pt) ? out : null;
  };
  // Второй телефон (phx, настройка телефона «оба»): телефон того, за кем идёт
  // сюжет, пока {{char}} нет в сцене. Тот же формат — тот же разбор.
  const сыройВторой = parsed.phx || parsed.phone2;
  let phone2 = null;
  if (сыройВторой && typeof сыройВторой === 'object' && !Array.isArray(сыройВторой)) {
    const чаты = сыройВторой.cm ?? сыройВторой.chatsMap;
    const аппарат = сыройВторой.phn ?? сыройВторой.phone;
    const в = normalizeJSONData({ cm: чаты && typeof чаты === 'object' ? чаты : {}, phn: аппарат && typeof аппарат === 'object' && !Array.isArray(аппарат) ? аппарат : {} });
    const ow = toStr(сыройВторой.ow ?? сыройВторой.owner);
    const тел = { ...(в.phone || {}) };
    if (ow && !toStr(тел.owner)) тел.owner = ow;
    if (Object.keys(в.chatsMap || {}).length || toStr(тел.owner)) phone2 = { chatsMap: в.chatsMap || {}, phone: тел };
  }
  const playerPhone = parsed.phu && typeof parsed.phu === 'object' ? normalizeJSONData({ phx: parsed.phu }).phone2 : null;
  return {
    ...(playerPhone ? { playerPhone } : {}),
    phone2,
    // Фаза близости приходит кодом (fp, cx…); шкала фаз узнаёт полные слова.
    // Сцена, выписанная моделью по-английски, при русском интерфейсе — по-русски (scene-ru.js).
    scene: (!settings.language || settings.language === 'ru') ? сценаПоРусски(mapKeys(parsed.scene)) : mapKeys(parsed.scene), characters: chars.map(c => сосвоими(c, mapKeys(c))).map(c => { if (c['Фаза близости']) c['Фаза близости'] = фазаБлизости(c['Фаза близости']); return безМеткиРаны(c); }), user: безМеткиРаны(сосвоими(parsed.user, mapKeys(parsed.user))),
    // Свои статы всей истории (custom-stats.js): корневой "cst".
    // «Тем временем» (render/memory.js): кто вне кадра, где он и что знает.
    meanwhile: (Array.isArray(parsed.meanwhile) ? parsed.meanwhile : parsed.meanwhile && typeof parsed.meanwhile === 'object' ? [parsed.meanwhile] : [])
      .filter(o => o && typeof o === 'object').map(o => ({ имя: toStr(o.N ?? o.name), где: toStr(o.at), текст: toStr(o.tx), знает: toStr(o.kn), неЗнает: toStr(o.nk), догадки: toStr(o.gs) })).filter(o => o.имя && o.текст).slice(0, 3),
    custom: своиЗначения(parsed.cst || parsed.custom), memory: memoryParsed, chatsMap: chatsMap, phone: phoneParsed, intercepts: interceptsParsed, satchel: satchelParsed, letters: lettersParsed, overheard: overheardParsed, epoch: epochParsed, diary: diaryParsed, bodyDiary: bodyDiaryParsed, dreams: dreamsParsed, companions: companionsParsed, combat: боевой(parsed.combat),
    // Малыши (bb): та же карточка, что у персонажа, только своё поле «Нужды».
    babies: (Array.isArray(parsed.babies) ? parsed.babies : (parsed.babies && typeof parsed.babies === 'object' ? [parsed.babies] : [])).filter(b => b && typeof b === 'object').map(mapKeys).filter(b => b['Имя']),
    world: { headlines: cleanArray(world.headlines), rumors: cleanArray(world.rumors),
             // Период, погода, знак и тон приходят кодами — на экран по-русски.
             forecast: cleanArray(world.forecast).map(строкаПрогноза), horoscope: cleanArray(world.horoscope).map(строкаГороскопа),
             prediction: cleanArray(world.prediction),
             ads: cleanArray(world.ads), comments: cleanArray(world.comments),
             economy: cleanArray(world.economy), events: cleanArray(world.events), city: cleanArray(world.city), reputation: cleanArray(world.reputation) }
  };
}
