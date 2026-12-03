// hud-manager/render/relations-graph.js
//
// Домен «Граф отношений»: разбор списка связей, сборка узлов и рёбер,
// SVG-рендер, инспектор, фокус и разворот на весь экран.
// Вынесено из index.js без изменения поведения.
//
// index.js импортирует отсюда hudHasRelations, applyRelGraphFocus и
// setRelGraphExpandedState; render/memory.js — buildRelGraphHTML.

import { нужноПолноеИмя } from '../korean-names.js?v=23.90.39-species.1';
import { имяДляВкладки, escapeHtml, hudFilled, hudHashSeed, commentInitials, getSafeUserName, guardTouchSwipe, имяБезПриставки, именаГруппы } from '../utils.js?v=23.90.39-species.1';
import { getAvatarUrl, getUserAvatarUrl, HUD_AVATAR_COLORS } from '../avatars.js?v=23.90.39-species.1';
import { normalizeNameText, nameLettersOnly, namePhoneticLatin, namesLikelySame, запомнитьРазныхЛюдей } from '../names.js?v=23.90.39-species.1';
import { buildFamilyTree, родствоИз, родствоСвязи, ложныеБлизнецы, статусБрака } from './family-tree.js?v=23.90.39-species.1';
import { settings } from '../settings.js?v=23.90.39-species.1';
import { ответыПроДядей } from './family-asks.js?v=23.90.39-species.1';
import { законностьДляДрева } from './medieval-life.js?v=23.90.39-species.1';
import { нормаИмени } from '../archive-names.js?v=23.90.39-species.1';

function hudRelField(obj) {
  if (!obj || typeof obj !== 'object') return '';
  for (const key of ['Отношения','отношения','Rel','rel','Relationship','relationship','Relationships','relationships','Relation','relation','Связи','связи','Связь','связь','Feelings','feelings','Чувства','чувства']) {
    if (Object.prototype.hasOwnProperty.call(obj, key) && hudFilled(obj[key])) return obj[key];
  }
  return '';
}

export function parseRelationList(raw) {
  if (!hudFilled(raw)) return [];
  const source = String(raw)
    .replace(/[•●▪◦]/g, ';')
    .replace(/\r\n?/g, '\n')
    .replace(/\n+/g, ';')
    .replace(/\s+\|\s+/g, ';');
  return source.split(';').map(p => p.trim()).filter(Boolean).map(p => {
    let m = p.match(/^\s*["'«]?([^:"'«»]+?)["'»]?\s*:\s*(.+)$/);
    if (!m) m = p.match(/^\s*([^→>-]+?)\s*(?:→|->|—|–|-|=>)\s*(.+)$/);
    if (!m) return null;
    return { target: m[1].trim(), rel: m[2].trim() };
  }).filter(item => item && hudFilled(item.target) && hudFilled(item.rel))
    // «Остин Ларош, Дарен Ларош: предатели» — связь с каждым, а не узел с
    // именем из трёх людей.
    // Родство из такой записи в дерево не идёт (family-tree.js, родствоСвязи):
    // пункт помнит свою группу.
    .flatMap(item => { const группа = именаГруппы(item.target); return группа ? группа.map(target => ({ target, rel: item.rel, группа: item.target })) : [{ target: item.target, rel: item.rel }]; });
}

// Метка пола в начале «Внешности»: «М, …» / «Ж, …» (M/F по-английски).
const меткаПола = (c) => { const m = String((c && (c.Ap ?? c['Внешность'])) ?? '').match(/^\s*([МЖMF])(?=$|[\s,.;:·—–-])/u); return m ? (/[МM]/u.test(m[1]) ? 'm' : 'f') : ''; };
// Родство в «Отношениях» одного к другому («Leonard Ashby: сын») — точно
// два человека, как бы ни совпадали имена: отец и сын с одним именем.
// Себя в отношения не пишут, поэтому родной с созвучным именем — другой.
const РОДНЯ_ТИПЫ = new Set(['parent', 'child', 'grandparent', 'grandchild', 'sibling', 'uncle', 'nephew', 'cousin', 'parentInLaw', 'childInLaw']);
const имяЗаписи = (c) => String((c && (c.N || c['Имя'] || c.name || c.Name)) || '');
// Родные тёзки, известные по всему чату (архив, history-analyzer.js, на время
// своего разбора): в ходу, где родство ещё не записано, их тоже не сливаем.
let родныеТёзки = null;
export function задатьРодныхТёзок(набор) { родныеТёзки = набор && набор.size ? набор : null; }
const тёзкиРодные = (а, б) => {
  if (!родныеТёзки) return false;
  const x = нормаИмени(имяЗаписи(а)), y = нормаИмени(имяЗаписи(б));
  return x !== y && родныеТёзки.has(x) && родныеТёзки.has(y);
};
function роднаЗапись(а, б) {
  const имяБ = имяЗаписи(б);
  if (!имяБ) return false;
  return parseRelationList((а && (а.Rl ?? а['Отношения'] ?? а.Rel)) || '').some(п => {
    if (!п.target || п.группа || !namesLikelySame(п.target, имяБ)) return false;
    const р = родствоИз(п.rel);
    return !!(р && !р.чей && РОДНЯ_ТИПЫ.has(р.тип));
  });
}

// Две записи ОДНОГО HUD — это один человек? Модель сама перечислила их
// отдельно, так что похожести имён мало: «Охранник 1» и «Охранник 2»,
// «Доктор Вейн» и «Доктор Рош», «Мария» и «Марина», «Том Ларк» и «Тим Ларк»
// сливались в одну карточку, и данные второго пропадали. Сливаем, когда имя
// то же самое, когда одно — часть другого («Ада» и «Ада Вейс»), или когда это
// одно имя разными алфавитами («Mira» и «Мира»).
const словаЗаписи = (имя) => normalizeNameText(имяБезПриставки(String(имя || ''))).split(/[\s\-‐-―]+/).filter(Boolean);
const алфавит = (имя) => (/[а-яё]/i.test(имя) ? 'к' : '') + (/[a-z]/i.test(имя) ? 'л' : '');
function однаЗаписьHUD(а, б) {
  const x = словаЗаписи(а), y = словаЗаписи(б);
  if (!x.length || !y.length) return true;
  if (x.join(' ') === y.join(' ')) return true;
  if (x.length === 1 && y.length === 1) return алфавит(а) !== алфавит(б);
  if (x.length === 1 || y.length === 1) {
    const [одно, полное] = x.length === 1 ? [x[0], y] : [y[0], x];
    return [полное[0], полное[полное.length - 1]].some(с => с === одно || (алфавит(с) !== алфавит(одно) && namesLikelySame(с, одно)));
  }
  // Слово за словом с начала: «Мира Холт» — начало «Миры
  // Холт-Эшби», это один человек; «Охранник 1» и «Охранник 2» — нет.
  const [кор, длин] = x.length <= y.length ? [x, y] : [y, x];
  return кор.every((с, i) => с === длин[i] || (алфавит(с) !== алфавит(длин[i]) && namesLikelySame(с, длин[i])));
}

export function mergeCharacterRecords(characters) {
  const merged = [];
  // Два человека одного HUD — «Ян» и «Яна», «Евгений» и «Евгения» — разные
  // люди, хотя по буквам второе имя — падеж первого. Без этого «Ян» получал
  // её поля, и цикл в том числе (names.js, запомнитьРазныхЛюдей).
  const список = Array.isArray(characters) ? characters : [];
  try { запомнитьРазныхЛюдей(список.map(c => c && typeof c === 'object' ? String(c.N || c['Имя'] || c.name || c.Name || '') : '')); } catch (_) { /* как было */ }
  for (const original of список) {
    if (!original || typeof original !== 'object') continue;
    const current = { ...original };
    const rawName = current.N || current['Имя'] || current.name || current.Name || '';
    if (!hudFilled(rawName)) {
      merged.push(current);
      continue;
    }
    // Разные метки «М» и «Ж» — точно два человека, как бы ни были похожи имена.
    const пол = меткаПола(current);
    const existing = merged.find(x => namesLikelySame(rawName, x.N || x['Имя'] || x.name || x.Name || '') && однаЗаписьHUD(rawName, x.N || x['Имя'] || x.name || x.Name || '') && !(пол && меткаПола(x) && пол !== меткаПола(x)) && !роднаЗапись(current, x) && !роднаЗапись(x, current) && !тёзкиРодные(current, x));
    if (!existing) {
      current.N = rawName;
      merged.push(current);
      continue;
    }
    // Сохраняем каноническое имя первого профиля, но объединяем все данные.
    for (const [key, value] of Object.entries(current)) {
      if (key === 'N' || key === 'Имя' || key === 'name' || key === 'Name') continue;
      const old = existing[key];
      const newFilled = hudFilled(value) && !/^empty$/i.test(String(value).trim());
      const oldFilled = hudFilled(old) && !/^empty$/i.test(String(old).trim());
      if (!oldFilled && newFilled) existing[key] = value;
      else if (key === 'Rel' || key === 'rel' || key === 'Отношения' || key === 'отношения') {
        const parts = [old, value].filter(v => hudFilled(v)).map(v => String(v).trim()).filter(Boolean);
        const unique = [];
        for (const part of parts) for (const rel of parseRelationList(part)) {
          const кто = rel.группа || rel.target;
          const signature = `${rel.группа ? rel.группа.toLowerCase() : nameIdentityKey(rel.target)}::${rel.rel.toLowerCase()}`;
          if (!unique.some(x => x.sig === signature)) unique.push({ sig: signature, text: `${кто}: ${rel.rel}` });
        }
        if (unique.length) existing.Rel = unique.map(x => x.text).join('; ');
      }
    }
  }
  return merged;
}

function nameIdentityKey(name) {
  if (нужноПолноеИмя(name)) return normalizeNameText(name);
  const s = namePhoneticLatin(name);
  return s || nameLettersOnly(name) || normalizeNameText(name);
}

/** Люди и связи хода для видов графа (render/views-story.js): узлы и пары с типом. */
export function данныеОтношений(hudData) {
  const { nodes, edges } = collectRelationGraph(hudData || {});
  return { nodes, edges: edges.map(e => ({ ...e, тип: classifyRelationVisual(e.label) })) };
}

function collectRelationGraph(hudData) {
  const nodes = [];
  const byKey = new Map();
  const resolveExisting = (label) => {
    const clean = String(label || '').trim();
    if (!clean) return null;
    for (const node of nodes) if (namesLikelySame(clean, node.name)) return node;
    return null;
  };
  const addNode = (name, flags) => {
    const label = String(name || '').trim();
    if (!hudFilled(label)) return '';
    const existing = resolveExisting(label);
    if (existing) {
      if (flags?.isUser) existing.isUser = true;
      if (flags?.isPrimary) existing.isPrimary = true;
      return existing.id;
    }
    const keyBase = nameIdentityKey(label);
    let key = keyBase || label.toLowerCase();
    let suffix = 2;
    while (byKey.has(key)) key = `${keyBase}-${suffix++}`;
    const node = { id: key, name: label, isUser: !!flags?.isUser, isPrimary: !!flags?.isPrimary };
    byKey.set(key, node);
    nodes.push(node);
    return key;
  };
  const edges = [];
  const userName = getSafeUserName();

  addNode(userName, { isUser: true });
  (hudData.characters || []).forEach((c, i) => addNode(c && (c['Имя'] || c.N || c.name || c.Name), { isPrimary: i === 0 }));

  const addEdgesFrom = (fromName, relRaw, flags) => {
    const from = addNode(fromName, flags);
    if (!from) return;
    parseRelationList(relRaw).forEach(({ target, rel, группа }) => {
      // Сначала ищем уже известного NPC. Таким образом "Майкл" не станет
      // вторым узлом рядом с уже существующим "Michael".
      // «Леонард Хартли (заочно)» — тот же Леонард Хартли.
      const имяЦели = String(target).replace(/\s*\([^()]*\)\s*$/, '').trim() || target;
      const existing = resolveExisting(имяЦели);
      const to = existing ? existing.id : addNode(имяЦели, {});
      if (from && to && from !== to) {
        const duplicate = edges.some(e => e.from === from && e.to === to && e.label === rel);
        if (!duplicate) edges.push(группа ? { from, to, label: rel, группа: true } : { from, to, label: rel });
      }
    });
  };

  addEdgesFrom(userName, hudRelField(hudData.user), { isUser: true });
  (hudData.characters || []).forEach((c, i) => addEdgesFrom(c && (c['Имя'] || c.N || c.name || c.Name), hudRelField(c), { isPrimary: i === 0 }));
  // Дети из «Детской»: их «Лина: мама» — тоже родство для дерева.
  (Array.isArray(hudData.babies) ? hudData.babies : []).forEach(b => addEdgesFrom(b && (b['Имя'] || b.N), hudRelField(b), {}));
  // Статус тоже про отношения: «женат на Лидии», «замужем за Дорианом» —
  // связь с тем, кто уже есть в графе (имя в статусе в косвенном падеже, новых
  // людей по нему не заводим), если такой связи ещё нет.
  [[userName, hudData.user, { isUser: true }], ...(hudData.characters || []).map(c => [c && (c['Имя'] || c.N || c.name || c.Name), c, {}])].forEach(([имя, запись]) => {
    const с = статусБрака(статусЗаписи(запись));
    if (!с || с.свободен) return;
    const от = resolveExisting(String(имя || '')), к = resolveExisting(с.супруг);
    if (!от || !к || от === к) return;
    if (edges.some(e => (e.from === от.id && e.to === к.id) || (e.from === к.id && e.to === от.id))) return;
    edges.push({ from: от.id, to: к.id, label: с.слово });
  });
  return { nodes, edges };
}

export function hudHasRelations(hudData) {
  if (!hudData) return false;
  if (parseRelationList(hudRelField(hudData.user)).length) return true;
  return (hudData.characters || []).some(c => parseRelationList(hudRelField(c)).length);
}

function shortenToward(from, to, pad) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: to.x - dx / len * pad, y: to.y - dy / len * pad };
}

function wrapRelationLabel(label, maxCharsPerLine) {
  const raw = String(label || '').trim();
  if (!raw) return [''];
  const limit = Math.max(10, Number(maxCharsPerLine) || 18);
  const words = raw.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= limit) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (word.length <= limit) {
      current = word;
    } else {
      let chunk = word;
      while (chunk.length > limit) {
        lines.push(chunk.slice(0, limit));
        chunk = chunk.slice(limit);
      }
      current = chunk;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines.slice(0, 3) : [''];
}

// Группы связей для графа: подпись → тип. Порядок значим: берётся первое
// совпадение, частное — раньше общего.
  // Русские основы ищем с начала слова ((?<!\p{L})): иначе «жен» находилось в
  // «женщине» и «раздражении» (→ семья), «сестр» — в «медсестре», «люб» — в
  // «любопытстве». Английские слова — целиком (\b…\b): «son» сидит в «person»,
  // «ally» — в «really», «ward» — в «toward».
const ГРУППЫ_СВЯЗЕЙ = (() => {
  const н = '(?<![\\p{L}])';
  const ру = (тело) => new RegExp(н + '(?:' + тело + ')', 'u');
  const ан = (тело) => new RegExp('\\b(?:' + тело + ')\\b');
  return [
    // Недоверие — раньше дружбы: в «недоверии» и «не доверяет» есть «довер».
    ['suspicious', /недовер|(?<![\p{L}])(?:не|без)\s+довер|distrust|mistrust|suspicio|doesn'?t trust|wary/iu, null],
    // Запретное — раньше романтики: «любовница» не должна попасть в «любовь».
    ['forbidden', ру('любовниц|любовник|интрижк|тайн\\p{L}* (?:связ|роман|любов)|скрыт\\p{L}* любов|запретн|измен|адюльт'), ан('affairs?|mistress|lover on the side|forbidden|secret love|adultery')],
    // Подельник — соучастие в чём-то незаконном, не дружба.
    ['accomplice', ру('подельни|сообщни|соучастн|подручн'), ан('accomplices?|partner in crime|henchm[ae]n')],
    // Долг — денежный, кровный или «обязан жизнью». «Долгая дружба» — не долг.
    ['debt', ру('должен|должна|долг(?:и|а|у|ом|ов|ам)?(?![\\p{L}])|обязан|расплат|кредит'), ан('debts?|owes?|indebted|blood debt|life debt')],
    // Родство по ролям. Родитель и ребёнок разведены: стрелка в графе
    // направленная, и «отец → сын» должен читаться иначе, чем «сын → отец».
    ['parent', ру('отец|отц|мать|матер(?!иал)|матушк|мам|пап(?!арац|к)|родител|опекун|отчим|мачех|усыновител|приемн\\p{L}* (?:отец|мать)'), ан('father|mother|parents?|guardian|step(?:father|mother)|foster parent|dad|mom|mum')],
    ['child', ру('сын|доч|падчериц|пасын|подопечн|воспитанни'), ан('child(?:ren)?|sons?|daughters?|step(?:daughter|son)|ward')],
    ['sibling', ру('брат(?!в|ств)|сестр|близнец'), ан('siblings?|brothers?|sisters?|twins?')],
    // Иерархия: служебная и учебная.
    ['boss', ру('начальни|руководител|командир|босс|шеф|хозяин|наниматель|работодател'), ан('boss|chief|commander|employer|superior')],
    ['subordinate', ру('подчиненн|подчин|сотрудни|работни|помощни|секретар'), ан('subordinate|employee|assistant|underling')],
    // «Мастер своего дела» — не наставник: «мастер» убран.
    ['mentor', ру('учител|наставни|ментор|тренер|профессор'), ан('mentor|teacher|coach|professor')],
    ['student', ру('ученик|ученица|студент|стажер|падаван'), ан('apprentice|student|trainee|pupil')],
    // Общая принадлежность: группа, класс, курс, отряд, братство.
    ['group', ру('член |одногруппни|одноклассни|однокурсни|сокурсни|сослужив|соратни|коллега по|состоит в|входит в|братств'), ан('member of|classmates?|teammates?|squadmates?|fellow')],
    // «Невестка» — родня (ниже), «невеста» — романтика.
    ['love', ру('люб(?!опыт)|влюб|обожа|страст|симпати|привязан|романт|возлюбл|невест(?!к)|жених|девушк|парень|парня|парнем|бойфренд'), ан('loves?|loved|loving|adores?|adored|romance|romantic|crush|attract\\w*|fond|cherish\\w*|desires?|girlfriend|boyfriend|fianc[ée]e?')],
    // «Друг» — с начала слова и не «другой/другая»; «товарищ» прежде был с опечаткой.
    ['friend', ру('друж|друг(?!ой|ая|ое|ие|их|ую|им|ом|ими|ого|ому)|друз|подруг|довер|уважа|товарищ|союз|приятел|опора|защитни'), ан('friends?|friendly|trust\\w*|respect\\w*|ally|allies|support\\w*')],
    ['hostile', ру('ненав|вражд|враг|презир|ярост|злост|противни|ликвидац|мститель|палач|мучител|похитител'), ан('hate[sd]?|hatred|enem(?:y|ies)|hostile|loathe[sd]?|disgust\\w*|rage|enmity|nemesis')],
    // «Собственный» — не ревность: только «собственник» и «её собственность».
    ['jealous', ру('ревн|завист|собственни|собственност|соперни'), ан('jealous\\w*|envy|envious|possessive|rivals?')],
    // Страх — и с приставкой («перепуганный», «испуг»), но не «безопасность».
    ['fear', /страх|боит|боя(?:тся|лась|лся)|(?<!без)опас|пуга|испуг|тревог|угроз/u, ан('fear\\w*|afraid|scared|threat\\w*|anxious|uneasy')],
    ['suspicious', ру('подоз|насторож|невер|сомне'), ан('suspicious|suspect\\w*|doubt\\w*|distrust\\w*|wary|skeptic\\w*')],
    // Семья вообще — запасной вариант, если роль не названа: «родня», «муж».
    // «Мужчина», «женщина», «мужество» — не семья.
    ['family', ру('семь|семей|родн(?!ик)|родствен|муж(?!чин|ик|еств|ск)|жена|жены|жене|женой|жену|жен(?![\\p{L}])|супруг|племянни|тет(?!рад)|дяд|дед(?!лайн)|бабуш|кузен|кузин|шурин|девер|золовк|свояк|зят|невестк|свекр|тест(?:ь|я|ю|ем)(?![\\p{L}])|тещ'), ан('family|husband|wife|spouse|cousins?|uncle|aunt|nephew|niece|grand(?:mother|father|ma|pa)|in-laws?')],
    ['neutral', ру('нейтр|коллег|знаком|незнаком|делов|рабоч|формаль'), ан('neutral|colleagues?|acquaint\\w*|professional|formal|stranger')],
  ];
})();

export function classifyRelationVisual(label) {
  const s = String(label || '').toLowerCase().replace(/ё/g, 'е');
  for (const [type, rx, en] of ГРУППЫ_СВЯЗЕЙ) if (rx.test(s) || (en && en.test(s))) return type;
  return 'other';
}

export function relationVisualMeta(type) {
  const meta = {
    love:       { icon: '♥', label: 'Романтика' },
    friend:     { icon: '✦', label: 'Дружба / доверие' },
    hostile:    { icon: '⚔', label: 'Конфликт' },
    jealous:    { icon: '◈', label: 'Ревность' },
    fear:       { icon: '!', label: 'Страх' },
    suspicious: { icon: '?', label: 'Подозрение' },
    family:     { icon: '⌂', label: 'Семья' },
    parent:     { icon: '↑', label: 'Родитель' },
    child:      { icon: '↓', label: 'Ребёнок' },
    sibling:    { icon: '⇄', label: 'Брат / сестра' },
    boss:       { icon: '▲', label: 'Начальство' },
    subordinate:{ icon: '▼', label: 'Подчинение' },
    mentor:     { icon: '✎', label: 'Наставник' },
    student:    { icon: '✐', label: 'Ученик' },
    debt:       { icon: '⚖', label: 'Долг' },
    forbidden:  { icon: '⌘', label: 'Запретное' },
    accomplice: { icon: '⚑', label: 'Подельник' },
    group:      { icon: '⬡', label: 'Общая группа' },
    neutral:    { icon: '•', label: 'Нейтральное' },
    other:      { icon: '·', label: 'Другое' }
  };
  return meta[type] || meta.other;
}

function relNodeRoleClass(node) {
  if (node.isUser) return 'is-user';
  if (node.isPrimary) return 'is-primary';
  return 'is-secondary';
}

// Дерево видит и родню из прошлых HUD: кто-то давно вышел из сцены, а родство
// осталось. Пара людей — одна запись родства, самая свежая: без копий и без
// старого «жена» рядом с новым «бывшая жена». Граф остаётся про текущий ход.
// Статус героя («холост, глава компании», «женат на Лидии») — в записи
// поле «Статус» (St).
const статусЗаписи = (c) => (c && (c['Статус'] || c.St || c.status || c.Status)) || '';
// Бывший брак тем же словом: «жена» → «бывшая жена», «wife» → «ex-wife».
function бывшееСлово(слово) {
  const w = String(слово || '').toLowerCase();
  if (/^(husband|wife|spouse)$/.test(w)) return 'ex-' + w;
  if (/^(жена|супруга)$/.test(w)) return 'бывшая ' + w;
  return 'бывший ' + (w || 'супруг');
}

function деревоСИсторией(nodes, edges, дайХоды, hudData = null) {
  const глубина = Math.max(0, Math.min(500, Math.round(Number(settings.familyTreeDepth ?? 100)) || 0));
  const сИсторией = глубина && typeof дайХоды === 'function';
  const люди = nodes.map(n => ({ ...n }));
  const рёбра = [...edges];
  const узел = (имя) => {
    const чисто = String(имя || '').replace(/\s*\([^()]*\)\s*$/, '').trim();
    if (!hudFilled(чисто)) return null;
    let n = люди.find(x => namesLikelySame(чисто, x.name));
    if (n) return n;
    const основа = nameIdentityKey(чисто) || чисто.toLowerCase();
    let id = основа, ещё = 2;
    while (люди.some(x => x.id === id)) id = `${основа}-${ещё++}`;
    n = { id, name: чисто, isUser: false, isPrimary: false };
    люди.push(n);
    return n;
  };
  const ключ = (a, b) => a + '|' + b;
  const занято = new Set(edges.filter(e => родствоСвязи(e)).map(e => ключ(e.from, e.to)));
  const игрок = getSafeUserName();
  // Все имена, что встречались в ходах, — в именительном: «сын Бенедикта
  // Вэйла» говорит о Бенедикте, которого нет в графе; его имя берём отсюда.
  const имена = new Set(nodes.map(n => n.name));
  // Статусы: свежий — первый встреченный (сначала этот ход, потом прошлые от
  // новых к старым); все — чтобы найти брак, о котором писали только в статусе.
  const записиХода = (d) => [...(d && d.user && игрок ? [[игрок, d.user]] : []), ...[...(Array.isArray(d && d.characters) ? d.characters : []), ...(Array.isArray(d && d.babies) ? d.babies : [])].map(c => [c && (c['Имя'] || c.N), c])];
  const свежийСтатус = new Map(), статусы = [];
  const учестьСтатус = (имя, запись) => {
    const с = статусБрака(статусЗаписи(запись));
    if (!имя || !с) return;
    const есть = [...свежийСтатус.keys()].find(n => namesLikelySame(n, String(имя)));
    if (!есть) свежийСтатус.set(String(имя), с);
    if (!с.свободен) статусы.push([String(имя), с]);
  };
  for (const [имя, запись] of записиХода(hudData)) учестьСтатус(имя, запись);
  for (const d of (сИсторией ? дайХоды(глубина) : null) || []) {
    const записи = записиХода(d);
    for (const [имя, запись] of записи) {
      if (!запись) continue;
      if (имя) имена.add(String(имя));
      учестьСтатус(имя, запись);
      for (const { target, rel, группа } of parseRelationList(hudRelField(запись))) {
        const цель = String(target || '').replace(/\s*\([^()]*\)\s*$/, '').trim();
        for (const и of именаГруппы(цель) || [цель]) if (и) имена.add(и);
        if (группа || !родствоИз(rel)) continue;
        const от = узел(имя), к = узел(target);
        if (!от || !к || от === к || занято.has(ключ(от.id, к.id))) continue;
        занято.add(ключ(от.id, к.id));
        рёбра.push({ from: от.id, to: к.id, label: rel });
      }
    }
  }
  // Брак из статуса («женат на Лидии»): имя там в косвенном падеже —
  // супруга ищем среди людей и имён ходов в именительном.
  for (const [имя, с] of статусы) {
    const от = узел(имя);
    const найден = люди.find(x => namesLikelySame(с.супруг, x.name));
    const имяСупруга = найден ? найден.name : [...имена].find(n => n.split(/\s+/).length >= с.супруг.split(/\s+/).length && namesLikelySame(с.супруг, n));
    const к = имяСупруга ? узел(имяСупруга) : null;
    if (!от || !к || от === к) continue;
    if (рёбра.some(e => ((e.from === от.id && e.to === к.id) || (e.from === к.id && e.to === от.id)) && /spouse/i.test((родствоСвязи(e) || {}).тип || ''))) continue;
    рёбра.push({ from: от.id, to: к.id, label: с.слово });
  }
  // Свежий статус «холост», «разведена», «вдовец»: брак из прошлых ходов —
  // бывший. Иначе давно ушедшая жена стояла в дереве рядом, как нынешняя.
  for (const [имя, с] of свежийСтатус) {
    if (!с.свободен) continue;
    const он = люди.find(x => namesLikelySame(имя, x.name));
    if (!он) continue;
    for (let i = 0; i < рёбра.length; i++) {
      const e = рёбра[i];
      const р = родствоСвязи(e);
      if (!р || р.тип !== 'spouse') continue;
      // Кто в этом браке. «Лидия: жена Дориана» в чужой записи — брак
      // Лидии и Дориана; «Мирабель: жена Феликса» в его — не его брак.
      const стороны = р.чей ? [e.to, (люди.find(x => namesLikelySame(р.чей, x.name)) || {}).id] : [e.from, e.to];
      if (стороны.includes(он.id)) рёбра[i] = { ...e, label: бывшееСлово(р.слово) + (р.чей ? ' ' + р.чей : '') };
    }
  }
  // Родство через третьего («младший сын Бенедикта Вэйла»), а третьего в
  // графе нет: добавляем его по имени в именительном, если оно встречалось в
  // ходах. Иначе дерево молча теряло отца.
  for (const e of рёбра) {
    const р = родствоСвязи(e);
    if (!р || !р.чей || люди.some(x => namesLikelySame(р.чей, x.name))) continue;
    const слов = р.чей.split(/\s+/).length;
    const имя = [...имена].find(n => n.split(/\s+/).length >= слов && namesLikelySame(р.чей, n));
    if (имя) узел(имя);
  }
  // Спутники (кот, рысь, конь) — не родня, даже если ребёнок зовёт рысь
  // «старшим братом»: иначе зверь вставал в дерево дядей детей. В графе
  // отношений такая подпись остаётся — это их отношения, а не кровь.
  const спутники = new Set();
  const учестьСпутников = (d) => { for (const p of (Array.isArray(d && d.companions) ? d.companions : [])) { const и = String((p && (p.name || p['Имя'] || p.N)) || '').trim(); if (hudFilled(и)) спутники.add(и); } };
  учестьСпутников(hudData);
  for (const d of (сИсторией ? дайХоды(глубина) : null) || []) учестьСпутников(d);
  const зверь = (n) => n && !n.isUser && [...спутники].some(и => namesLikelySame(и, n.name));
  const звериId = new Set(люди.filter(зверь).map(n => n.id));
  if (!звериId.size) return { nodes: люди, edges: рёбра };
  return { nodes: люди.filter(n => !звериId.has(n.id)), edges: рёбра.filter(e => !звериId.has(e.from) && !звериId.has(e.to)) };
}

// «Дядя» без родства в HUD: чьи он брат или сестра — или вовсе не родня.
// Ответ запоминается в чате (render/family-asks.js), как спор о возрасте в «Детской».
function вопросПроДядю(в) {
  const имя = имяДляВкладки;
  const кто = в.пол === 'ж' ? 'Чья она сестра?' : в.пол === 'м' ? 'Чей он брат?' : 'Чьи это брат или сестра?';
  const кнопка = (родня, текст, подсказка) => `<button type="button" class="${(родня || '-') === (в.совет || '-') ? 'is-tip' : ''}" data-fam-kin="${escapeHtml(родня)}" title="${escapeHtml(подсказка)}">${escapeHtml(текст)}</button>`;
  return `<div class="hud-fam-ask" data-fam-uncle="${escapeHtml(в.дядя)}">`
    + `<b class="t">${escapeHtml(имя(в.дядя))}: родства в HUD нет</b>`
    + `<span class="row"><small>Модель пишет</small><i>${escapeHtml(имя(в.говорит))} → ${escapeHtml(имя(в.оКом))}: «${escapeHtml(в.подпись)}»</i></span>`
    + `<span class="q">${кто}</span><span class="btns">`
    + в.родители.map(р => кнопка(р, имя(р), `${имя(в.дядя)} и ${имя(р)} — родня. HUD впишет в дерево и запомнит`)).join('')
    + кнопка('', 'Не родня', `${имя(в.дядя)} — не родня. HUD не впишет в дерево, даже если модель снова так напишет`)
    + `</span></div>`;
}

// Сцена генеалогического дерева: масштаб (мельче / вписать / крупнее), вопросы
// про дядей и прокручиваемый рисунок. Масштаб ставит events.js (семьяМасштаб).
// Свой вид древа (Кастомизация → Вид блоков, render/views-story.js → видДрева)
// рисует опции.рисоватьДрево — без «вписать», масштаб у него — размер шрифта.
function сценаСемьи(семья, рисовать) {
  const своё = typeof рисовать === 'function' ? рисовать(семья.данные) : '';
  return `<div class="hud-family-stage${своё ? ' is-own' : ''}"><div class="hud-fam-zoom" role="group" aria-label="Масштаб дерева">`
    + `<button type="button" class="hud-fam-zoom-btn" data-fam-zoom="out" aria-label="Мельче">−</button>`
    + (своё ? '' : `<button type="button" class="hud-fam-zoom-btn is-fit" data-fam-zoom="fit" aria-label="Показать всё дерево"><span class="to-all">Всё дерево</span><span class="to-normal">Обычный размер</span></button>`)
    + `<button type="button" class="hud-fam-zoom-btn" data-fam-zoom="in" aria-label="Крупнее">+</button></div>`
    + (семья.вопросы || []).map(вопросПроДядю).join('')
    + (своё ? `<div class="hud-fam-scroll hud-fam-own">${своё}</div></div>` : `<div class="hud-fam-scroll">${семья.svg}</div></div>`);
}
const кнопкиВида = (семья) => семья ? `<div class="hud-rel-modes" role="tablist" aria-label="Вид графа"><button type="button" class="hud-rel-mode is-active" data-rel-mode="graph" role="tab" aria-selected="true">🕸 Связи</button><button type="button" class="hud-rel-mode" data-rel-mode="family" role="tab" aria-selected="false">🌳 Семья</button></div>` : '';

export function buildRelGraphHTML(hudData, uid, дайХоды = null, опции = {}) {
  const { nodes, edges } = collectRelationGraph(hudData || {});
  if (nodes.length < 2 && !edges.length) return '';
  // Чужое «младший близнец» — не родство: связь судим по остальному тексту.
  const родня = деревоСИсторией(nodes, edges, дайХоды, hudData);   // настоящий близнец мог выйти из сцены, а пара всё равно известна
  const чужиеБлизнецы = ложныеБлизнецы(родня.edges);
  const видСвязи = (e) => classifyRelationVisual(чужиеБлизнецы.has(e) ? String(e.label || '').replace(/(?:(?:младш|старш)\p{L}*\s+)?(?:(?:брат|сестра)-)?близн\p{L}*|(?:(?:older|younger)\s+)?twin(?:\s+(?:brother|sister))?/giu, ' ') : (e.label || e.rel || ''));

  // Responsive virtual canvas: every person gets an equal, deterministic place.
  // User and {{char}} are no longer glued to a single hub position, so the whole
  // cast stays visually separated even when only 3-4 people are present.
  // The outer margin is large enough for the labels and relation badges and the
  // SVG scales down naturally to the available phone/desktop width.
  const W = 1000, H = 760, cx = W / 2, cy = H / 2;
  const n = Math.max(nodes.length, 1);
  const pos = {};
  const orderedNodes = [
    ...nodes.filter(nd => nd.isUser),
    ...nodes.filter(nd => nd.isPrimary && !nd.isUser),
    ...nodes.filter(nd => !nd.isUser && !nd.isPrimary)
  ];

  const nodeRadius = (node) => {
    if (n >= 22) return node.isUser || node.isPrimary ? 26 : 22;
    if (n >= 14) return node.isUser || node.isPrimary ? 30 : 25;
    return node.isUser || node.isPrimary ? 34 : 29;
  };

  const placeRing = (ringNodes, rx, ry, phase) => {
    const count = ringNodes.length;
    if (!count) return;
    ringNodes.forEach((node, i) => {
      const angle = phase + (i * Math.PI * 2 / count);
      pos[node.id] = {
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry
      };
    });
  };

  // Small graphs: one perfectly even ellipse. This gives 2 nodes a line of
  // opposition, 3 a triangle, 4 a square, etc. — no privileged center node.
  // Двое — в ряд и ближе: столбиком через весь холст 760 по высоте граф
  // почти не подрезался, и подписи оставались мелкими.
  if (n === 2) {
    placeRing(orderedNodes, 230, 0, Math.PI);
  } else if (n <= 20) {
    // Одно кольцо держим до 20 человек: с 13-го граф переходил на два кольца,
    // и в узкой карточке внутреннее кольцо с крупными именами сбивалось в кашу.
    // Узлы с 14 человек и так мельче, на кольце им хватает места.
    const rx = n <= 3 ? 315 : n <= 6 ? 330 : 345;
    const ry = n <= 3 ? 285 : n <= 6 ? 300 : 320;
    placeRing(orderedNodes, rx, ry, -Math.PI / 2);
  } else {
    // Larger graphs use two balanced concentric ellipses. Both rings are
    // rotated against each other to avoid vertical stacks and label collisions.
    const innerCount = Math.ceil(n / 2);
    placeRing(orderedNodes.slice(0, innerCount), 200, 175, -Math.PI / 2);
    placeRing(orderedNodes.slice(innerCount), 350, 315, -Math.PI / 2 + Math.PI / Math.max(2, n - innerCount));
  }

  // Холст подрезаем по узлам с запасом под подписи, сохраняя пропорции
  // 1000×760: у двух-трёх персонажей пустые поля съедали половину ширины,
  // и в карточке 525px имена выходили по 5–8px. Не мельче 560×426 — один
  // узел не раздувается во весь блок.
  let vb = [0, 0, W, H];
  if (orderedNodes.length) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const nd of orderedNodes) {
      const p = pos[nd.id]; if (!p) continue; const r = nodeRadius(nd);
      x0 = Math.min(x0, p.x - r - 95); x1 = Math.max(x1, p.x + r + 95);
      y0 = Math.min(y0, p.y - r - 34); y1 = Math.max(y1, p.y + r + 46);
    }
    if (isFinite(x0)) {
      let w = Math.max(x1 - x0, 560), h = Math.max(y1 - y0, 426);
      if (w / h > W / H) h = w * H / W; else w = h * W / H;
      if (w < W - 1) {
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        const vx = Math.max(0, Math.min(W - w, mx - w / 2)), vy = Math.max(0, Math.min(H - h, my - h / 2));
        vb = [vx, vy, Math.min(w, W), Math.min(h, H)].map(v => +v.toFixed(1));
      }
    }
  }

  const markerBase = `hud-rel-${uid}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const graphId = `hud-rel-graph-${uid}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const escId = value => String(value || '').replace(/[^a-zA-Z0-9_-]/g, '');

  // Генеалогическое дерево — второй вид того же графа. Появляется, только
  // когда в «Отношениях» нашлось родство.
  let семья = null;
  if (settings.enableFamilyTree !== false) {
    try { семья = buildFamilyTree(родня.nodes, родня.edges, markerBase, { дяди: ответыПроДядей(), законность: законностьДляДрева(hudData, getSafeUserName()) }); }
    catch (err) { console.warn('[TavernOS HUD] Family tree render failed:', err); семья = null; }
  }

  // Свой вид графа (Гербы, Рассадка, Гобелен, Матрица): та же рамка, что у
  // прежнего, — «Связи / Семья», в карточке — невысокое окошко, по нажатию —
  // большое окно с масштабом и перетаскиванием. Легенда и строки связей — у вида.
  if (опции.свой) {
    return `<div class="hud-row full-width"><div class="hud-rel-shell"><div class="hud-rel-graph is-own" data-rel-graph-id="${graphId}">`
      + `<div class="hud-rel-toolbar"><div class="hud-rel-heading"><span class="hud-rel-heading-icon">🕸</span><div><strong>Граф отношений</strong><small>${nodes.length} персонажей · ${edges.length} связей</small></div></div>`
      + кнопкиВида(семья)
      + `<button class="hud-rel-graph-close" type="button" aria-label="Закрыть граф отношений">✕</button></div>`
      + `<div class="hud-rel-stage hud-rel-own"><div class="hud-rel-svg">${опции.свой}</div><span class="hud-rel-own-more" aria-hidden="true">Нажмите, чтобы открыть целиком</span></div>`
      + (семья ? сценаСемьи(семья, опции.рисоватьДрево) : '')
      + `</div></div></div>`;
  }

  const markerTypes = ['love','friend','hostile','jealous','fear','suspicious','family','parent','child','sibling',
    'boss','subordinate','mentor','student','debt','forbidden','accomplice','group','neutral','other'];
  let svg = `<div class="hud-rel-graph" data-rel-graph-id="${graphId}" title="Нажмите на персонажа или связь для подробностей">
    <div class="hud-rel-toolbar">
      <div class="hud-rel-heading"><span class="hud-rel-heading-icon">🕸</span><div><strong>Граф отношений</strong><small>${nodes.length} персонажей · ${edges.length} связей</small></div></div>
      ${кнопкиВида(семья)}
      <button class="hud-rel-graph-close" type="button" aria-label="Закрыть граф отношений">✕</button>
    </div>
    <div class="hud-rel-stage">
    <svg viewBox="${vb.join(' ')}" class="hud-rel-svg" role="img" aria-label="Граф отношений персонажей">
    <defs>
      <filter id="${markerBase}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="${markerBase}-core" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff" stop-opacity=".32"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
      ${markerTypes.map(type => {
        // Наконечник в единицах графа, а не толщины линии: у линий
        // non-scaling-stroke, и в размере толщины стрелка всегда ~14 экранных
        // пикселей — на узкой карточке, где граф сжат вчетверо, она была
        // размером с аватар.
        const markerId = `${markerBase}-arr-${type}`;
        return `<marker id="${markerId}" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" orient="auto"><path d="M 0 1.2 L 10 5 L 0 8.8 Z" class="hud-rel-marker hud-rel-${type}"/></marker>`;
      }).join('')}
    </defs>`;

  // Soft grid / constellation background.
  svg += `<circle class="hud-rel-orbit orbit-1" cx="${cx}" cy="${cy}" r="270" fill="none"/>
          <circle class="hud-rel-orbit orbit-2" cx="${cx}" cy="${cy}" r="180" fill="none"/>
          <circle class="hud-rel-core-glow" cx="${cx}" cy="${cy}" r="74" fill="url(#${markerBase}-core)"/>`;

  const pairCount = {};
  edges.forEach(e => {
    const key = [e.from, e.to].sort().join('|');
    pairCount[key] = (pairCount[key] || 0) + 1;
  });

  edges.forEach(e => {
    const a = pos[e.from], b = pos[e.to];
    if (!a || !b) return;
    const pairKey = [e.from, e.to].sort().join('|');
    const bidirectional = pairCount[pairKey] > 1;
    const dx0 = b.x - a.x, dy0 = b.y - a.y;
    const len0 = Math.hypot(dx0, dy0) || 1;
    const perp = { x: -dy0 / len0, y: dx0 / len0 };
  
  // 1. Смещаем координаты старта и конца по перпендикуляру для двусторонних связей
  // Вектор perp сам разносит встречные линии в разные стороны.
  const offset = bidirectional ? 14 : 0; 
  const aShifted = { x: a.x + perp.x * offset, y: a.y + perp.y * offset };
  const bShifted = { x: b.x + perp.x * offset, y: b.y + perp.y * offset };

  const startPad = nodeRadius(nodes.find(nd => nd.id === e.from) || {}) + 7;
  const endPad = nodeRadius(nodes.find(nd => nd.id === e.to) || {}) + 7;
  
  // 2. Вычисляем точки старта и конца на краях аватарок, используя смещенные координаты
  const start = shortenToward(bShifted, aShifted, startPad);
  const end = shortenToward(aShifted, bShifted, endPad);
  
  // 3. Строим прямую линию (L) и находим ее математическую середину для бейджа
  const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  // Встречные связи (А→Б и Б→А) идут параллельно: значки у каждой ближе к
  // своему началу, иначе оба значка и подписи ложатся в одну середину.
  const t = bidirectional ? .36 : .5;
  const lp = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
    const type = видСвязи(e);
    const meta = relationVisualMeta(type);
    // Directional key: A=>B and B=>A are distinct clickable relations.
    const edgeKey = `${e.from}=>${e.to}`;
    const label = String(e.label || '').trim();
    // Подпись связи переносится на строки (до трёх), а не обрезается многоточием:
    // wrapRelationLabel режет по словам, длинные слова — по символам.
    // В плотном графе (n >= 18) строка короче, чтобы подписи не наезжали друг на друга.
    const labelLines = wrapRelationLabel(label, n >= 18 ? 16 : 22);
    const labelLineH = 11;
    // Блок поднимаем так, чтобы его низ остался там же, где была одиночная строка.
    // У встречной связи подпись уходит на внешнюю сторону своей линии.
    const lx = bidirectional ? lp.x + perp.x * (18 + labelLines.length * labelLineH / 2) : lp.x;
    const labelBaseY = bidirectional
      ? lp.y + perp.y * (18 + labelLines.length * labelLineH / 2) - (labelLines.length * labelLineH) / 2 + 8
      : lp.y - 15 - (labelLines.length - 1) * labelLineH;
    const labelTspans = labelLines
      .map((ln, li) => `<tspan x="${lx.toFixed(1)}" dy="${li === 0 ? 0 : labelLineH}">${escapeHtml(ln)}</tspan>`)
      .join('');
    const markerId = `${markerBase}-arr-${type}`;
    // Wide invisible hit target sits directly under the visible line. This makes
    // relations easy to tap/click on both desktop and touch screens without
    // making the visual line thicker.
    // Полный текст связи (data-edge-label) и направление — только у самой
    // линии: их читает инспектор. Линия, её полоса под палец, значок и подпись
    // несут лишь ключи для подсветки — в графе на 70 связей это треть разметки.
    const ключи = `data-rel-type="${type}" data-edge-from="${escapeHtml(e.from)}" data-edge-to="${escapeHtml(e.to)}" data-edge-key="${escapeHtml(edgeKey)}"`;
    const встречная = `data-rel-bidir="${bidirectional ? 'true' : 'false'}"`;
    svg += `<path class="hud-rel-edge-hit" ${ключи} ${встречная} d="${d}"/>`;
    svg += `<path class="hud-rel-edge hud-rel-${type}" ${ключи} data-edge-direction="${escapeHtml(edgeKey)}" data-edge-label="${escapeHtml(label)}" ${встречная} d="${d}" marker-end="url(#${markerId})"/>`;
    svg += `<g class="hud-rel-edge-badge" ${ключи} ${встречная}><circle cx="${lp.x.toFixed(1)}" cy="${lp.y.toFixed(1)}" r="10" class="hud-rel-edge-dot hud-rel-${type}"/><text x="${lp.x.toFixed(1)}" y="${(lp.y + 3.3).toFixed(1)}" text-anchor="middle">${meta.icon}</text></g>`;
    svg += `<text class="hud-rel-edge-label" ${ключи} ${встречная} x="${lx.toFixed(1)}" y="${labelBaseY.toFixed(1)}" text-anchor="middle">${labelTspans}</text>`;
  });

  nodes.forEach(node => {
    const p = pos[node.id];
    const r = nodeRadius(node);
    const color = HUD_AVATAR_COLORS[hudHashSeed(node.name) % HUD_AVATAR_COLORS.length];
    const clipId = `${markerBase}-c-${escId(node.id)}`;
    let url = '';
    if (node.isUser) url = getUserAvatarUrl() || '';
    else {
      const av = getAvatarUrl(node.name, node.isPrimary);
      url = (av && av.url) || '';
    }
    const видимое = имяБезПриставки(node.name);
    const short = видимое.length > 18 ? видимое.slice(0, 17) + '…' : видимое;
    const roleClass = relNodeRoleClass(node);
    // Подпись роли над узлом. Была английской, а у главного персонажа —
    // сырой макрос «{{char}}» прямо на экране.
    const roleText = node.isUser ? 'ТЫ' : node.isPrimary ? 'ГЕРОЙ' : 'НПС';
    svg += `<g class="hud-rel-node ${roleClass}" data-node-id="${escapeHtml(node.id)}" data-node-name="${escapeHtml(node.name)}">`;
    svg += `<circle class="hud-rel-node-halo" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r + 7}"/>`;
    svg += `<circle class="hud-rel-node-bg" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" style="fill:${color}"/>`;
    svg += `<clipPath id="${clipId}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r - 2}"/></clipPath>`;
    svg += `<text class="hud-rel-initials" x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${escapeHtml(commentInitials(имяБезПриставки(node.name)))}</text>`;
    if (url) svg += `<image href="${escapeHtml(url)}" x="${(p.x - r + 2).toFixed(1)}" y="${(p.y - r + 2).toFixed(1)}" width="${(r * 2 - 4).toFixed(1)}" height="${(r * 2 - 4).toFixed(1)}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid slice"/>`;
    svg += `<circle class="hud-rel-ring" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="none"/>`;
    svg += `<rect class="hud-rel-node-pill" x="${(p.x - 42).toFixed(1)}" y="${(p.y + r + 8).toFixed(1)}" width="84" height="22" rx="11"/>`;
    svg += `<text class="hud-rel-name" x="${p.x.toFixed(1)}" y="${(p.y + r + 22.5).toFixed(1)}" text-anchor="middle">${escapeHtml(short)}</text>`;
    svg += `<text class="hud-rel-role" x="${p.x.toFixed(1)}" y="${(p.y - r - 8).toFixed(1)}" text-anchor="middle">${escapeHtml(roleText)}</text>`;
    svg += `</g>`;
  });
  // Close only the SVG stage here. Keep .hud-rel-graph open so the legend
  // and inspector below belong to the same interactive graph element.
  // This is important when the graph is portaled to <body> in expanded mode:
  // the controls must travel with the graph instead of staying behind in Memory.
  svg += `</svg></div>`;
  // Дерево шире телефона: сверху — масштаб (мельче / вписать / крупнее), под
  // ним — прокручиваемая сцена. Масштаб ставит events.js (семьяМасштаб).
  if (семья) svg += сценаСемьи(семья, опции.рисоватьДрево);

  // Типов теперь два десятка, и списком «все подряд» легенда занимала бы
  // пол-экрана. Показываем только те, что действительно есть в этом графе,
  // в привычном порядке.
  const порядокТипов = ['love','forbidden','friend','group','family','parent','child','sibling',
    'boss','subordinate','mentor','student','debt','accomplice','jealous','fear','suspicious','hostile','neutral','other'];
  const встречаются = new Set(edges.map(видСвязи));
  const legendTypes = порядокТипов.filter(t => встречаются.has(t));
  const legend = legendTypes.map(type => {
    const meta = relationVisualMeta(type);
    return `<button type="button" class="hud-rel-legend-item" data-rel-filter="${type}" title="Показать только связи: ${escapeHtml(meta.label)}"><i class="hud-rel-legend-dot hud-rel-${type}"></i><span>${escapeHtml(meta.label)}</span></button>`;
  }).join('');

  return `<div class="hud-row full-width"><div class="hud-rel-shell">${svg}<div class="hud-rel-bottom"><div class="hud-rel-legend">${legend}</div><div class="hud-rel-inspector"><div class="hud-rel-inspector-main">Выбери персонажа или связь</div><div class="hud-rel-inspector-sub">Клик по узлу подсветит его окружение</div></div></div></div></div></div>`;
}

function updateRelGraphInspector(graphEl) {
  if (!graphEl) return;
  const main = graphEl.querySelector('.hud-rel-inspector-main');
  const sub = graphEl.querySelector('.hud-rel-inspector-sub');
  if (!main || !sub) return;

  const focusNode = graphEl.dataset.focusNode || '';
  const focusEdge = graphEl.dataset.focusEdge || '';
  const focusType = graphEl.dataset.focusType || '';

  if (focusEdge) {
    const edge = graphEl.querySelector(`.hud-rel-edge[data-edge-key=\"${CSS.escape(focusEdge)}\"]`);
    const label = graphEl.querySelector(`.hud-rel-edge-label[data-edge-key=\"${CSS.escape(focusEdge)}\"]`);
    // В data-edge-from лежит служебный ключ узла («tristankingsley»), а не имя.
    const имяУзла = (id) => graphEl.querySelector(`.hud-rel-node[data-node-id="${CSS.escape(id)}"]`)?.dataset.nodeName || id;
    const from = edge?.dataset.edgeFrom ? имяУзла(edge.dataset.edgeFrom) : 'Персонаж';
    const to = edge?.dataset.edgeTo ? имяУзла(edge.dataset.edgeTo) : 'Персонаж';
    const relationText = edge?.dataset.edgeLabel || label?.textContent.trim() || 'Выбранная связь';
    main.textContent = `${from} → ${to}`;
    sub.textContent = relationText || 'Выбранная связь';
    return;
  }

  if (focusNode) {
    const node = graphEl.querySelector(`.hud-rel-node[data-node-id=\"${CSS.escape(focusNode)}\"]`);
    const name = node?.dataset.nodeName || focusNode;
    const count = Array.from(graphEl.querySelectorAll('.hud-rel-edge')).filter(edge =>
      edge.dataset.edgeFrom === focusNode || edge.dataset.edgeTo === focusNode
    ).length;
    main.textContent = name;
    sub.textContent = count ? `${count} связ${count === 1 ? 'ь' : 'и'} с персонажем` : 'Связей пока нет';
    return;
  }

  if (focusType) {
    const meta = relationVisualMeta(focusType);
    const count = graphEl.querySelectorAll(`.hud-rel-edge[data-rel-type=\"${CSS.escape(focusType)}\"]`).length;
    main.textContent = meta.label;
    sub.textContent = `${count} связ${count === 1 ? 'ь' : 'и'} этого типа`;
    return;
  }

  main.textContent = 'Выбери персонажа или связь';
  sub.textContent = 'Клик по узлу подсветит его окружение';
}

export function applyRelGraphFocus(graphEl, focusNodeId, focusEdgeKey, focusType) {
  if (!graphEl) return;
  const nodes = graphEl.querySelectorAll('.hud-rel-node');
  const edges = graphEl.querySelectorAll('.hud-rel-edge, .hud-rel-edge-hit, .hud-rel-edge-badge');
  const labels = graphEl.querySelectorAll('.hud-rel-edge-label');
  const legendItems = graphEl.querySelectorAll('.hud-rel-legend-item');
  const activeNodeId = focusNodeId || '';
  const activeEdge = focusEdgeKey || '';
  const activeType = focusType || '';
  const activeEdgeEl = activeEdge
    ? graphEl.querySelector(`.hud-rel-edge[data-edge-key=\"${CSS.escape(activeEdge)}\"]`)
    : null;
  const edgeNodes = activeEdgeEl
    ? [activeEdgeEl.dataset.edgeFrom || '', activeEdgeEl.dataset.edgeTo || '']
    : [];
  const hasFocus = Boolean(activeNodeId || activeEdge || activeType);
  graphEl.classList.toggle('is-focused', hasFocus);
  graphEl.dataset.focusNode = activeNodeId;
  graphEl.dataset.focusEdge = activeEdge;
  graphEl.dataset.focusType = activeType;

  nodes.forEach(node => {
    const id = node.dataset.nodeId || '';
    const isFocusedNode = Boolean(activeNodeId) && id === activeNodeId;
    // When a line is selected BOTH endpoints are highlighted as first-class targets.
    const isEdgeEndpoint = Boolean(activeEdge) && edgeNodes.includes(id);
    const isTypeRelated = Boolean(activeType) && Array.from(edges).some(e => e.dataset.relType === activeType && (e.dataset.edgeFrom === id || e.dataset.edgeTo === id));
    const isActive = isFocusedNode || isEdgeEndpoint || isTypeRelated;
    const shouldDim = hasFocus && !isActive;
    node.classList.toggle('is-focused', isFocusedNode || isEdgeEndpoint);
    node.classList.toggle('is-edge-endpoint', isEdgeEndpoint);
    node.classList.toggle('is-active-line', isEdgeEndpoint || isTypeRelated);
    node.classList.toggle('is-dimmed', shouldDim);

    if (isEdgeEndpoint) {
      const [from] = edgeNodes;
      const dx = id === from ? 14 : -14;
      const dy = id === from ? -10 : 10;
      node.setAttribute('transform', `translate(${dx} ${dy})`);
    } else {
      node.setAttribute('transform', 'translate(0 0)');
    }
  });

  edges.forEach(edge => {
    const from = edge.dataset.edgeFrom || '';
    const to = edge.dataset.edgeTo || '';
    const key = `${from}=>${to}`;
    const type = edge.dataset.relType || '';
    const isActiveByNode = Boolean(activeNodeId) && (from === activeNodeId || to === activeNodeId);
    const isActiveByEdge = Boolean(activeEdge) && key === activeEdge;
    const isActiveByType = Boolean(activeType) && type === activeType;
    const isActive = isActiveByNode || isActiveByEdge || isActiveByType;
    // is-flowing — только у стрелки, по которой ткнули напрямую. Клик по узлу
    // или фильтр легенды подсвечивают связи, но бегущий пунктир не запускают.
    // focusEdgeKey всегда один, поэтому одновременно течёт ровно одна стрелка.
    edge.classList.toggle('is-flowing', isActiveByEdge);
    edge.classList.toggle('is-active', isActive);
    edge.classList.toggle('is-dimmed', hasFocus && !isActive);
    edge.classList.toggle('is-pulsing', isActive);
  });

  labels.forEach(label => {
    const from = label.dataset.edgeFrom || '';
    const to = label.dataset.edgeTo || '';
    const key = `${from}=>${to}`;
    const type = label.dataset.relType || '';
    const isActiveByNode = Boolean(activeNodeId) && (from === activeNodeId || to === activeNodeId);
    const isActiveByEdge = Boolean(activeEdge) && key === activeEdge;
    const isActiveByType = Boolean(activeType) && type === activeType;
    const isActive = isActiveByNode || isActiveByEdge || isActiveByType;
    label.classList.toggle('is-active', isActive);
    label.classList.toggle('is-dimmed', hasFocus && !isActive);
  });

  legendItems.forEach(item => item.classList.toggle('is-selected', item.dataset.relFilter === activeType));
  updateRelGraphInspector(graphEl);
}

// Раскрытый граф центрируется ИЗМЕРЕНИЕМ, а не процентами и не vw/vh.
//
// На мобильном SillyTavern вешает на <html> position:fixed и трансформ.
// Любой трансформ делает элемент содержащим блоком для position:fixed
// потомков, и left/top отсчитываются уже не от вьюпорта, а от границы
// этого блока — граф уезжал в верхний левый угол. vw/vh спасали только
// от нулевой ширины контейнера, но не от его смещения.
//
// Порядок: ставим элемент в начало координат контейнера, смотрим, где он
// оказался на экране, и сдвигаем на разницу до центра вьюпорта. Заодно
// вычисляем масштаб предка (нарисованная ширина / вёрстанная), иначе под
// scale() пиксельный сдвиг был бы неверным.
function centerExpandedRelGraph(graphEl) {
  if (!graphEl || !graphEl.classList.contains('is-expanded')) return;
  const zoom = graphEl.dataset.zoom || '1';
  const set = (prop, value) => graphEl.style.setProperty(prop, value, 'important');

  set('transform', 'none');
  set('left', '0px');
  set('top', '0px');

  const probe = graphEl.getBoundingClientRect();
  const laidOutWidth = graphEl.offsetWidth || probe.width || 1;
  const scale = probe.width ? (probe.width / laidOutWidth) : 1;
  const s = (Number.isFinite(scale) && scale > 0.01) ? scale : 1;

  const viewW = window.innerWidth || document.documentElement.clientWidth || 0;
  const viewH = window.innerHeight || document.documentElement.clientHeight || 0;

  set('left', ((viewW / 2 - probe.left) / s) + 'px');
  set('top', ((viewH / 2 - probe.top) / s) + 'px');
  // Панель не масштабируем: зум и панорама живут на svg внутри неё.
  void zoom;
  set('transform', 'translate(-50%, -50%)');

  const backdrop = document.querySelector('.hud-rel-graph-backdrop');
  if (backdrop) {
    const bset = (prop, value) => backdrop.style.setProperty(prop, value, 'important');
    bset('left', '0px'); bset('top', '0px');
    const bProbe = backdrop.getBoundingClientRect();
    const bLaidOut = backdrop.offsetWidth || bProbe.width || 1;
    const bScale = bProbe.width ? (bProbe.width / bLaidOut) : 1;
    const bs = (Number.isFinite(bScale) && bScale > 0.01) ? bScale : 1;
    bset('left', (-bProbe.left / bs) + 'px');
    bset('top', (-bProbe.top / bs) + 'px');
    bset('width', (viewW / bs) + 'px');
    bset('height', (viewH / bs) + 'px');
    bset('right', 'auto'); bset('bottom', 'auto');
  }
}

// Пересчёт при повороте экрана и появлении экранной клавиатуры.
let relGraphViewportHookBound = false;
function bindRelGraphViewportHook() {
  if (relGraphViewportHookBound || typeof window === 'undefined') return;
  relGraphViewportHookBound = true;
  const recenter = () => {
    const open = document.querySelector('.hud-rel-graph.is-expanded');
    if (open) { centerExpandedRelGraph(open); растянутьСвойВид(open); }
  };
  window.addEventListener('resize', recenter);
  window.addEventListener('orientationchange', recenter);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', recenter);
}

// Свой вид графа (Гербы, Рассадка, Гобелен, Матрица) в раскрытом окне:
// рисуется в свою высоту и прилипал к верху, а ниже — пустота. Увеличиваем
// его (zoom — с переносом строк), пока он помещается в окно по высоте. Не
// больше чем вдвое с небольшим: крупнее подписи уже грубые. Свёрнутый — как был.
export function растянутьСвойВид(graphEl) {
  const вид = graphEl && graphEl.querySelector('.hud-rel-own > .hud-rel-svg > .hud-gr');
  if (!вид) return;
  вид.style.removeProperty('zoom');
  if (!graphEl.classList.contains('is-expanded') || graphEl.dataset.relMode === 'family') return;
  const сцена = вид.closest('.hud-rel-own');
  const сс = getComputedStyle(сцена);
  const место = сцена.clientHeight - (parseFloat(сс.paddingTop) || 0) - (parseFloat(сс.paddingBottom) || 0) - 4;
  if (место < 80) return;
  // Масштаб колёсиком/щипком (transform на .hud-rel-svg) в высоту не входит.
  const щипок = parseFloat(graphEl.dataset.zoom) || 1;
  const высота = (z) => { вид.style.zoom = String(z); return вид.getBoundingClientRect().height / щипок; };
  if (высота(1) >= место) { вид.style.removeProperty('zoom'); return; }
  let мало = 1, много = 2.4;
  if (высота(много) <= место) мало = много;
  else for (let i = 0; i < 8; i++) { const z = (мало + много) / 2; if (высота(z) <= место) мало = z; else много = z; }
  if (мало < 1.04) вид.style.removeProperty('zoom'); else вид.style.zoom = мало.toFixed(3);
}

// На узком экране холст 1000×760 ужимается втрое, а узлы занимают его не
// целиком. В раскрытом виде подрезаем viewBox по узлам и подписям — граф
// крупнее; при закрытии возвращаем исходный.
function подогнатьХолст(graphEl, раскрыт) {
  const svg = graphEl.querySelector('.hud-rel-svg');
  if (!svg) return;
  if (!раскрыт || window.innerWidth > 680) {
    if (svg.dataset.fullViewBox) { svg.setAttribute('viewBox', svg.dataset.fullViewBox); delete svg.dataset.fullViewBox; }
    return;
  }
  const полный = svg.dataset.fullViewBox || svg.getAttribute('viewBox');
  svg.setAttribute('viewBox', полный);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  svg.querySelectorAll('.hud-rel-node-halo, .hud-rel-node text, text.hud-rel-edge-label').forEach(e => {
    try { const b = e.getBBox(); if (!b.width && !b.height) return;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); } catch (_) {}
  });
  if (!isFinite(x0)) return;
  const [vx, vy, vw, vh] = String(полный).split(/[\s,]+/).map(Number);
  const з = 18;
  x0 = Math.max(vx, x0 - з); y0 = Math.max(vy, y0 - з); x1 = Math.min(vx + vw, x1 + з); y1 = Math.min(vy + vh, y1 + з);
  if (x1 - x0 < 100 || y1 - y0 < 100) return;
  svg.dataset.fullViewBox = полный;
  svg.setAttribute('viewBox', `${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}`);
}

export function setRelGraphExpandedState(graphEl, expanded) {
  if (!graphEl) return;

  let backdrop = document.querySelector('.hud-rel-graph-backdrop');

  if (expanded) {
    graphEl.classList.add('is-expanded');

    graphEl.dataset.zoom = graphEl.dataset.zoom || '1';
    graphEl.style.setProperty('--hud-rel-zoom', graphEl.dataset.zoom);

    // Запоминаем исходное место графа, чтобы после закрытия вернуть его туда же.
    if (!graphEl._hudRelHome) {
      const placeholder = document.createElement('span');
      placeholder.className = 'hud-rel-graph-placeholder';
      placeholder.style.cssText = 'display:block;width:0;height:0;';

      graphEl.parentNode.insertBefore(placeholder, graphEl);

      graphEl._hudRelHome = {
        parent: placeholder.parentNode,
        placeholder
      };
    }

    // Backdrop живёт непосредственно в body.
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'hud-rel-graph-backdrop';
      document.body.appendChild(backdrop);
    }

    // Главный фикс: вынимаем раскрытый граф из .hud-body/.hud-memory-panel
    // и помещаем его непосредственно в body, чтобы overflow/contain родителей
    // больше не могли ограничивать fixed-позиционирование.
    if (graphEl.parentNode !== document.body) {
      document.body.appendChild(graphEl);
    }
    // В body граф выходит из-под защиты карточки: перетаскивание и щипок
    // иначе читались бы как свайп сообщения.
    guardTouchSwipe(graphEl);
    if (backdrop) guardTouchSwipe(backdrop);

    backdrop.classList.add('visible');
    подогнатьХолст(graphEl, true);

    // Считаем позицию после того, как элемент уже в body и получил размеры.
    bindRelGraphViewportHook();
    centerExpandedRelGraph(graphEl);
    растянутьСвойВид(graphEl);
    requestAnimationFrame(() => { centerExpandedRelGraph(graphEl); растянутьСвойВид(graphEl); });
  } else {
    // Возвращаем граф в исходную позицию.
    const home = graphEl._hudRelHome;
    if (home?.placeholder?.parentNode) {
      home.placeholder.parentNode.insertBefore(graphEl, home.placeholder.nextSibling);
      home.placeholder.remove();
    }
    delete graphEl._hudRelHome;

    graphEl.classList.remove('is-expanded');
    подогнатьХолст(graphEl, false);
    растянутьСвойВид(graphEl);
    // Снимаем измеренные координаты, иначе они останутся на свёрнутом графе.
    ['left', 'top', 'transform'].forEach(p => graphEl.style.removeProperty(p));
    graphEl.style.setProperty('--hud-rel-zoom', '1');
    graphEl.dataset.zoom = '1';
    graphEl.dataset.tx = '0';
    graphEl.dataset.ty = '0';
    const svgEl = graphEl.querySelector('.hud-rel-svg');
    if (svgEl) {
        svgEl.style.transform = '';
        svgEl.style.transformOrigin = '';
    }

    if (backdrop) {
      backdrop.classList.remove('visible');
      setTimeout(() => {
        if (backdrop && !backdrop.classList.contains('visible')) backdrop.remove();
      }, 220);
    }
  }
}
