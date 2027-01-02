// hud-manager/render/relations-graph.js
//
// Домен «Граф отношений»: разбор списка связей, сборка узлов и рёбер,
// SVG-рендер, инспектор, фокус и разворот на весь экран.
// Вынесено из index.js без изменения поведения.
//
// index.js импортирует отсюда hudHasRelations, applyRelGraphFocus и
// setRelGraphExpandedState; render/memory.js — buildRelGraphHTML.

import { имяДляВкладки, escapeHtml, hudFilled, hudHashSeed, commentInitials, getSafeUserName, guardTouchSwipe, имяБезПриставки, именаГруппы } from '../utils.js?v=23.91.44-species.1';
import { getAvatarUrl, getUserAvatarUrl, HUD_AVATAR_COLORS } from '../avatars.js?v=23.91.44-species.1';
import { namesLikelySame, упомянутВТексте } from '../names.js?v=23.91.44-species.1';
import { buildFamilyTree, рольСИменем, родствоИз, родствоСвязи, ложныеБлизнецы, статусБрака } from './family-tree.js?v=23.91.44-species.1';
import { settings } from '../settings.js?v=23.91.44-species.1';
import { ответыПроДядей, правкиДерева, естьРучныеСвязи, деревоПравили } from './family-asks.js?v=23.91.44-species.1';
import { законностьДляДрева } from './medieval-life.js?v=23.91.44-species.1';
import { правкаПоля, текстЗаписи } from '../player-edits.js?v=23.91.44-species.1';
import { parseRelationList, nameIdentityKey } from '../records-merge.js?v=23.91.44-species.1';
export { parseRelationList, задатьРодныхТёзок, mergeCharacterRecords } from '../records-merge.js?v=23.91.44-species.1';

function hudRelField(obj) {
  if (!obj || typeof obj !== 'object') return '';
  for (const key of ['Отношения','отношения','Rel','rel','Relationship','relationship','Relationships','relationships','Relation','relation','Связи','связи','Связь','связь','Feelings','feelings','Чувства','чувства']) {
    if (Object.prototype.hasOwnProperty.call(obj, key) && hudFilled(obj[key])) return obj[key];
  }
  return '';
}

/** Люди и связи хода для видов графа (render/views-story.js): узлы и пары с типом. */
export function данныеОтношений(hudData) {
  const { nodes, edges } = collectRelationGraph(hudData || {});
  // Тот же тип, что у прежнего графа: чужое «младший близнец» — не родство.
  const { вид } = видыСвязей(nodes, edges, null, hudData || {});
  return { nodes, edges: edges.map(e => ({ ...e, тип: вид(e) })) };
}

// Тип связи для графа: чужое «младший близнец» — не родство, связь судим по
// остальному тексту. Родня — для дерева (настоящий близнец мог выйти из сцены,
// а пара всё равно известна).
function видыСвязей(nodes, edges, дайХоды, hudData) {
  const родня = деревоСИсторией(nodes, edges, дайХоды, hudData);
  const чужиеБлизнецы = ложныеБлизнецы(родня.edges);
  const имена = new Map(nodes.map(n => [n.id, n.name]));
  const вид = (e) => classifyRelationVisual(чужиеБлизнецы.has(e) ? безБлизнеца(e.label) : (e.label || e.rel || ''), имена.get(e.to) || '', имена.get(e.from) || '');
  return { родня, вид };
}

/** «Младший близнец» без «брат» и без «его» — кто человек вообще: близнец другого, а не владельца карточки. */
export const безБлизнеца = (запись) => String(запись || '').replace(БЛИЗНЕЦ_В_ЗАПИСИ, ' ');
const БЛИЗНЕЦ_В_ЗАПИСИ = /(?:(?:младш|старш)\p{L}*\s+)?(?:(?:брат|сестра)-)?близн\p{L}*|(?:(?:older|younger)\s+)?twin(?:\s+(?:brother|sister))?/giu;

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

export function создатьДерево(hudData) {
  if (settings.enableFamilyTree === false) return '';
  const имена = [getSafeUserName(), ...(hudData?.characters || []).map(c => c?.Имя || c?.N || c?.name)].filter(Boolean);
  // Правки и люди редактор берёт из метаданных чата при открытии: прежние
  // запреты и ручные связи не теряются. Здесь — только расстановка узлов.
  const сохранено = правкиДерева();
  const данные = { узлы: имена.map((имя, i) => [i, имя]), связи: [], люди: сохранено.люди, правки: сохранено.связи };
  return `<button type="button" class="hud-be-btn hud-fe-create" data-edit-tree data-family-edit="${encodeURIComponent(JSON.stringify(данные))}">${надписьВхода()}</button>`;
}
const надписьВхода = () => деревоПравили() ? '✎ Семейное дерево' : '✎ Создать семейное дерево';

export function hudHasRelations(hudData) {
  if (!hudData) return false;
  if (settings.enableFamilyTree !== false && естьРучныеСвязи()) return true;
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
  const ан = (тело, после = '') => new RegExp('\\b(?:' + тело + ')\\b' + после);
  // «sister-in-law» — невестка или золовка, а не сестра: такое родство — «семья».
  const НЕ_ПО_БРАКУ = '(?![\\s-]+in[\\s-]+law)';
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
    // Родство — только сама роль («отец», «сестра», «брат-близнец»), не любой
    // падеж: «отцовский фарфор», «помимо сестры», «подарил подопечную» — это
    // история, а не родство этих двоих.
    ['parent', ру('(?:отец|мать|мама|мамочка|мамуля|матушка|маменька|папа|папочка|папуля|батя|отчим|мачеха|родител(?:ь|и|ьница)|опекун(?:ша)?|усыновител(?:ь|ьница)|приемн\\p{L}* (?:отец|мать))(?![\\p{L}])'), ан('father|mother|parents?|guardian|step(?:father|mother)|foster parent|dad|mom|mum', НЕ_ПО_БРАКУ)],
    ['child', ру('(?:сын|сынок|сыночек|дочь|дочка|доченька|дочурка|падчерица|пасынок|подопечн(?:ый|ая)|воспитанни(?:к|ца))(?![\\p{L}])'), ан('child(?:ren)?|sons?|daughters?|step(?:daughter|son)|ward', НЕ_ПО_БРАКУ)],
    ['sibling', ру('(?:брат|братик|братишка|братец|сестра|сестричка|сестренка|близнец|близняшка|близнецы)(?![\\p{L}])'), ан('siblings?|brothers?|sisters?|twins?', НЕ_ПО_БРАКУ)],
    // Иерархия: служебная и учебная.
    ['boss', ру('начальни|руководител|командир|босс|шеф|хозяин(?![\\p{L}])|наниматель|работодател'), ан('boss|chief|commander|employer|superior')],
    ['subordinate', ру('подчиненн|подчин|сотрудни|работни|помощни|секретар'), ан('subordinate|employee|assistant|underling')],
    // «Мастер своего дела» — не наставник: «мастер» убран.
    ['mentor', ру('учител|наставни|ментор|тренер|профессор'), ан('mentor|teacher|coach|professor')],
    ['student', ру('ученик|ученица|студент|стажер|падаван'), ан('apprentice|student|trainee|pupil')],
    // Общая принадлежность: группа, класс, курс, отряд, братство.
    ['group', ру('член |одногруппни|одноклассни|однокурсни|сокурсни|сослужив|соратни|коллега по|состоит в|входит в|братств'), ан('member of|classmates?|teammates?|squadmates?|fellow')],
    // «Невестка» — родня (ниже), «невеста» — романтика.
    ['love', ру('люб(?!опыт)|влюб|обожа|страст|симпати|привязан|романт|возлюбл|избранни|одержимост|обсесси|наваждени|невест(?!к)|жених|девушк|парень|парня|парнем|бойфренд'), ан('loves?|loved|loving|adores?|adored|romance|romantic|crush|attract\\w*|fond|cherish\\w*|desires?|obsession|girlfriend|boyfriend|fianc[ée]e?')],
    // «Друг» — с начала слова и не «другой/другая»; «товарищ» прежде был с опечаткой.
    ['friend', ру('друж|друг(?!ой|ая|ое|ие|их|ую|им|ом|ими|ого|ому)|друз|подруг|довер|уважа|товарищ|союз|приятел|опора|защитни|преданност|забот(?:а|ой)(?![\\p{L}])'), ан('friends?|friendly|trust\\w*|respect\\w*|ally|allies|support\\w*')],
    ['hostile', ру('ненав|вражд|враг|презир|ярост|злост|противни|ликвидац|мститель|палач|мучител|похитител|насильни|(?<!-)тиран|отвращени|омерзени'), ан('hate[sd]?|hatred|enem(?:y|ies)|hostile|loathe[sd]?|disgust\\w*|rage|enmity|nemesis')],
    // «Собственный» — не ревность: только «собственник» и «её собственность».
    ['jealous', ру('ревн|завист|собственни|собственност(?!ью)|соперни'), ан('jealous\\w*|envy|envious|possessive|rivals?')],
    // Страх — и с приставкой («перепуганный», «испуг»), но не «безопасность».
    ['fear', /страх|боит|боя(?:тся|лась|лся)|(?<!без)опас|пуга|испуг|тревог|угроз|(?<![\p{L}])(?:ужас(?:а|ом|е)?(?![\p{L}])|жутк|кошмар(?![\p{L}])|паник)/u, ан('fear\\w*|afraid|scared|threat\\w*|anxious|uneasy')],
    ['suspicious', ру('подоз|насторож|невер|сомне'), ан('suspicious|suspect\\w*|doubt\\w*|distrust\\w*|wary|skeptic\\w*')],
    // Семья вообще — запасной вариант, если роль не названа: «родня», «муж».
    // «Мужчина», «женщина», «мужество» — не семья.
    ['family', ру('семья(?![\\p{L}])|семейн\\p{L}* (?:уз|связ|родств)|родн(?!ик)|родствен|муж(?!чин|ик|еств|ск)|жена|жены|жене|женой|жену|жен(?![\\p{L}])|супруг|племянни|тет(?!рад)|дяд|дед(?!лайн)|бабуш|кузен|кузин|шурин|девер|золовк|свояк|зят|невестк|свекр|тест(?:ь|я|ю|ем)(?![\\p{L}])|тещ'), ан('family|husband|wife|spouse|cousins?|uncle|aunt|nephew|niece|grand(?:mother|father|ma|pa)|in[\\s-]+laws?')],
    ['neutral', ру('нейтр(?!ализ)|коллег|знаком|незнаком|неизвестн(?!ост)|делов|рабоч|формаль'), ан('neutral|colleagues?|acquaint\\w*|professional|formal|stranger')],
  ];
})();

function типПоСловам(текст) {
  const s = String(текст || '').toLowerCase().replace(/ё/g, 'е');
  for (const [type, rx, en] of ГРУППЫ_СВЯЗЕЙ) if (rx.test(s) || (en && en.test(s))) return type;
  return 'other';
}

// Чужое родство и чужая пара — не про этих двоих: «отец Веры», «сестра
// Марка», «брат-близнец Глеба», «девушка брата», «друг её брата Павла»,
// «невеста Артёма». Роль, за которой идёт чужое имя или чужая роль в
// родительном падеже, — вместе с «родной», «младший» перед ней. Имя самого
// человека («его младшая сестра Вера Волк» у Веры) — не чужое.
// «Будущий тесть» — ещё не родня, «будущий муж» — жених.
const ЧУЖАЯ_РОЛЬ = new RegExp('(?<![\\p{L}])(?:(?:родн|сводн|младш|старш|двоюродн|единокровн|единоутробн)\\p{L}*\\s+){0,3}(?:брат\\p{L}*(?:-близнец\\p{L}*)?|сестр\\p{L}*(?:-близнец\\p{L}*)?|близнец\\p{L}*|близняшк\\p{L}*|отец|отц\\p{L}*|мать|матер\\p{L}*|мам\\p{L}*|пап[аеуы]|папой|сын\\p{L}*|доч\\p{L}*|муж|мужа|мужем|жена|жены|женой|невест(?!к)\\p{L}*|жених\\p{L}*|девушк\\p{L}*|парень|парн\\p{L}*|бойфренд\\p{L}*|друг|друга|другом|дружок|дружка|подруг\\p{L}*|возлюбленн\\p{L}*|любовни\\p{L}*|подопечн\\p{L}*|воспитанни\\p{L}*|падчериц\\p{L}*|пасын\\p{L}*|опекун\\p{L}*|отчим\\p{L}*|мачех\\p{L}*|крестни\\p{L}*|кр[её]стн(?:ый|ая|ого|ой)|племянни\\p{L}*|дяд\\p{L}*|т[её]т\\p{L}*|кузен\\p{L}*|кузин\\p{L}*|дед(?:ушк\\p{L}*|а|ом)?|бабушк\\p{L}*|внук\\p{L}*|внучк\\p{L}*|супруг\\p{L}*|секретар\\p{L}*|помощни\\p{L}*|ассистент\\p{L}*|начальни\\p{L}*|босс\\p{L}*|подчин[её]нн\\p{L}*|сотрудни\\p{L}*|учител\\p{L}*|наставни\\p{L}*|учени(?:к|ц)\\p{L}*|студент\\p{L}*)'
  + '\\s+(?:(?:его|её|ее|их|своего|своей|своих|моего|моей)\\s+)?(\\p{Lu}[\\p{L}\'’-]*|брата|сестры|отца|матери|мамы|папы|друга|подруги|жены|мужа|сына|дочери|босса|лидера|хозяина|хозяйки|опекуна|опекунши'
  // «Сын садовника», «дочь известного судьи»: родня человека по его делу — чужая. «Отец наследника» — своё.
  // Родителей не трогаем: «мать маленького разбойника» — шутка про общего ребёнка.
  + '|(?<!(?<![\\p{L}])(?:отец|отц\\p{L}*|мать|матер\\p{L}*|мам\\p{L}*|пап\\p{L}*)\\s+(?:\\p{L}+\\s+){0,1})(?:\\p{L}{3,}(?:ого|его|ой|ей)\\s+)?(?!наследни)(?:\\p{L}{2,}(?:ника|ницы|теля|тельницы|щика|чика|щицы|иста|истки|[аоеёи]ра|аря|олога)|мэра|врача|судьи|сосед(?:а|ки|ей)|короля|королевы|царя|царицы|барона|князя|графа|герцога|императора|вождя|главы|слуги|кузнеца|купца|торговца|пилота|солдата|адвоката|депутата|магната|дипломата|рыбака|моряка|шефа|однокурсницы))(?![\\p{L}])'
  + '|(?<![\\p{L}])будущ\\p{L}*\\s+(\\p{L}+)', 'gu');
const ЧУЖАЯ_РОЛЬ_АНГЛ = /\b([A-Z][\w-]*)['’]s\s+(?:\w+\s+)?(?:father|mother|dad|mom|mum|son|daughter|brother|sister|twin|wife|husband|fianc[ée]e?|girlfriend|boyfriend|friend|lover|ward|stepson|stepdaughter|stepfather|stepmother|godson|goddaughter|godfather|godmother|nephew|niece|uncle|aunt|cousin|grandson|granddaughter|grandfather|grandmother|guardian|secretary|assistant|boss|employee|student|teacher|mentor|apprentice)\b|\b(?:his|her|their|my)\s+(?:brother|sister|father|mother|friend|wife|husband)['’]s\s+\w+|\b(?:father|mother|son|daughter|brother|sister|twin|wife|husband|fianc[ée]e?|girlfriend|boyfriend|friend|lover|ward|stepson|stepdaughter|stepfather|stepmother|godson|goddaughter|godfather|godmother|nephew|niece|uncle|aunt|cousin|grandson|granddaughter|grandfather|grandmother|guardian|secretary|assistant|boss|employee|student|teacher|mentor|apprentice)\s+of\s+(?:(?:his|her|their)\s+\w+|([A-Z][\w-]*))|\bfuture\s+(\w+)(?:-in-law)?/g;
const СУПРУГ_РУ = /^(?:муж|мужем|мужа|жена|жену|женой|жены|супруг\p{L}*)$/u, СУПРУГ_АН = /^(?:husband|wife|spouse)$/i;
// Слово — из имени того, о ком запись: «Вера» у «Вера Волк».
const изИмени = (слово, цель) => { const с = String(слово || '').toLowerCase().replace(/ё/g, 'е'); return с.length >= 3 && String(цель || '').toLowerCase().replace(/ё/g, 'е').split(/[\s-]+/).some(ч => ч.length >= 3 && ч.slice(0, 4) === с.slice(0, 4)); };
// Заглавная в начале записи («Отец Веры») — не имя: роль ищем строчной.
// Чья карточка: «подопечная Павла» в карточке самого Павла — его, а не чужая.
const вИменах = (слово, цель, чья) => изИмени(слово, цель) || (!!чья && (изИмени(слово, чья) || упомянутВТексте(String(слово), String(чья))));
// Слова, которые похожи на связь, но значат другое. «Мать его детей» владельцу не
// родитель — у них общие дети; «ни о чём не подозревает» — не подозрение; «родная
// душа» — не родня; «хозяин виллы» и «студентка колледжа» — кто человек вообще, а
// не начальник и не ученик владельцу; «девушка с зонтом» — не его девушка;
// «должен прийти» — не долг; «страх за неё» — забота.
const ОБЩИЕ_ДЕТИ = /(?<![\p{L}])(?:отец|отц\p{L}+|мать|матер\p{L}+|мам[аыеу]|мамой|мамочк\p{L}+|пап[аыеу]|папой|папочк\p{L}+)\s+(?:(?:его|е[её]|их|мо\p{L}{1,3}|сво\p{L}{2,3})\s+)?(?:(?:будущ|общ|родн|маленьк|нерожд[её]нн|двухлетн|тр[её]хлетн|новорожд[её]нн)\p{L}*\s+)*(?:детей|реб[её]нка|близнецов|близняшек|двойняшек|двойни|тройни|тройняшек|малыш\p{L}*|наследни\p{L}*|сына|сыновей|дочери|дочерей|племянни\p{L}*|внук\p{L}*|внучек)(?![\p{L}])(?:\s+(\p{Lu}[\p{L}'’-]*))?/gu;
const ОБЩИЕ_ДЕТИ_АНГЛ = /\b(?:father|mother|dad|mom|mum|parent)\s+(?:of|to)\s+(?:his|her|their|my)\s+(?:\w+\s+){0,2}?(?:child(?:ren)?|kids?|bab(?:y|ies)|twins|sons?|daughters?|heirs?)\b/gi;
const ЕГО = /(?<![\p{L}])(?:его|е[её]|мо[йяею]|мо(?:его|ей|ему|им)|сво[йяею]|сво(?:его|ей|ему|им))(?![\p{L}])/iu;
const ПАРА = /(?<![\p{L}])(?:бывш|любим|желанн|нынешн|настоящ|официальн|неофициальн|фиктивн|постоянн|тайн|новоиспеч)\p{L}*/iu;
const ИНФИНИТИВ = /(?<![\p{L}])(?:не\s+)?(?:долж(?:ен|на|ны)|обязан\p{L}*)\s+(?:был\p{L}?\s+|быть(?![\p{L}])|(?:\p{L}+\s+){0,2}?\p{L}+(?:ть|ти|чь|ться|тись|чься)(?![\p{L}]))/giu;
function безЛожных(s, цель, чья) {
  // Что стоит в этой же части фразы перед словом.
  const перед = (весь, i) => весь.slice(0, i).split(/[,;(—–]/).pop();
  return s
    .replace(ОБЩИЕ_ДЕТИ, (м, чей) => (чей && !вИменах(чей, цель, чья) ? ' ' : ' семья '))
    .replace(ОБЩИЕ_ДЕТИ_АНГЛ, ' family ')
    .replace(/(?<![\p{L}])отец\s+семейства(?![\p{L}])/giu, ' ')
    .replace(/(?<![\p{L}])не\s+подозрева\p{L}*|\b(?:doesn['’]?t|does not|not|never)\s+suspect\w*/giu, ' ')
    .replace(/(?<![\p{L}])родн\p{L}*\s+(?:по\s+духу|душ\p{L}*|человек\p{L}*)|(?<![\p{L}])родственн\p{L}*\s+душ\p{L}*/giu, ' друг ')
    .replace(/(?<![\p{L}])(?:страх\p{L}*|тревог\p{L}*|беспоко\p{L}+|бо(?:ится|юсь|ял(?:ся|ась))|волну\p{L}+|пережива\p{L}+)\s+за(?![\p{L}])/giu, ' забота ')
    .replace(ИНФИНИТИВ, ' ')
    .replace(/(?<![\p{L}])(?:член|част(?:ь|ью))\p{L}{0,2}\s+(?:(?:его|е[её]|их|мо\p{L}{1,3}|сво\p{L}{2,3}|наш\p{L}{1,2})\s+)?семьи(?![\p{L}])(?!\s+\p{Lu})/giu, ' родня ')
    // «Командир экипажа», «начальник охраны», «шеф-повар» — должность. Свой начальник — «её командир», «прямой начальник», «командир отряда».
    .replace(/(?<![\p{L}])(?:командир|начальни(?:к|ца)|руководител(?:ь|ьница)|босс|шеф)(?![\p{L}])(?:-повар|\s+(?!(?:и|или|его|е[её]|их|в|во|на|с|со|у|под|за|над|из|от|без|по|перед|рядом|впереди|напротив|отряда|взвода|роты|группы|полка|части|эскадрильи|звена|дивизии|батальона|who|whose|котор\p{L}*|чей|чь\p{L}+)(?![\p{L}]))(?=\p{Ll}|[A-Z\d]))/gu, (м, i, весь) => { const д = перед(весь, i); return ЕГО.test(д) || /(?<![\p{L}])(?:прям|непосредственн)\p{L}*/iu.test(д) ? м : ' '; })
    .replace(/\bchief\s+(?:of|executive|engineer|medical|technical|financial|operating)\b|\b(?:flight|ship|crew)\s+(?:commander|chief)\b/gi, ' ')
    .replace(/(?<![\p{L}])хозяин\p{L}{0,2}\s+(?!(?:и|или|его|е[её]|их|в|во|на|с|со|у|под|за|над|из|от|без|рядом|впереди|сверху|по)(?![\p{L}]))(?=\p{Ll})/giu, ' ')
    .replace(/(?<![\p{L}])(?:девушк(?:а|е|и|у|ой)|парень|парня|парнем)(?![\p{L}])(?=\s*(\S*))/giu, (м, дальше, i, весь) => {
      const д = перед(весь, i);
      return ЕГО.test(д) || ПАРА.test(д) || (!д.trim() && (!дальше || /^[,;(.—–/]/.test(дальше) || /^(?:и|или)$/i.test(дальше) || /^\p{Lu}/u.test(дальше))) ? м : ' ';
    })
    .replace(/(?<![\p{L}])(?:женщина|мужчина)(?![\p{L}])/giu, (м, i, весь) => { const д = перед(весь, i); return ЕГО.test(д) || /(?<![\p{L}])(?:любим|желанн)\p{L}*/iu.test(д) ? ' возлюбленная ' : м; })
    .replace(/(?<![\p{L}])студент\p{L}*(?=\s*(\S*))/giu, (м, дальше, i, весь) => (ЕГО.test(перед(весь, i)) || ЕГО.test(дальше) || весь.trim() === м ? м : ' '))
    .replace(/\bstudents?\b(?!\s+of\b)/gi, (м, i, весь) => (/\b(?:his|her|my|their)\s+(?:\w+\s+){0,2}$/i.test(весь.slice(0, i)) || весь.trim() === м ? м : ' '));
}
// «Компромат на её родного брата», «берёт пример со своего отца» — кто-то третий.
const КТО_ТО_ТРЕТИЙ = /(?<![\p{L}])(?:его|е[её]|их|своего|своей|своему|моего|моей)\s+(?:(?:родн|сводн|младш|старш|двоюродн|покойн)\p{L}*\s+)*(?:брата|брату|братом|сестр[ыеу]|сестрой|отца|отцу|отцом|матери|матерью|сына|сыну|сыном|дочери|дочерью|мужа|мужу|жен[ыеу])(?![\p{L}])/giu;
const безЧужих = (s, цель = '', чья = '') => безЛожных(String(s || ''), цель, чья)
  .replace(ЧУЖАЯ_РОЛЬ_АНГЛ, (м, чей1, чей2, будущее) => будущее !== undefined ? (СУПРУГ_АН.test(будущее) ? ' fiance ' : ' ') : (чей1 || чей2) && вИменах(чей1 || чей2, цель, чья) ? м : ' ')
  .replace(/^(\s*)(\p{Lu})(?=\p{Ll})/u, (_, п, б) => п + б.toLowerCase())
  .replace(ЧУЖАЯ_РОЛЬ, (м, чей, будущее) => будущее !== undefined ? (СУПРУГ_РУ.test(будущее.toLowerCase()) ? ' жених ' : ' ') : /^\p{Lu}/u.test(чей) && вИменах(чей, цель, чья) ? м : ' ')
  .replace(КТО_ТО_ТРЕТИЙ, ' ');
// Придаточное и оборот — история, а не роль: «который…», «чей…»,
// «поручивший…», «стоящий…».
const ИСТОРИЯ = /^\s*(?:(?:в|во|о|об|обо|с|со|к|ко|на|за|под|из|от|у|для|ради|при|перед|через|после|без|по|до|над|из-за|из-под|мимо|около)\s+)?(?:хотя|котор\p{L}*|чей|чья|чье|чьё|чьи|чью|чьим\p{L}*|кто|что|где|когда|who|whose|which|that)(?![\p{L}])|^\s*(?!будущ|бывш|настоящ|следующ|предыдущ)\p{L}+(?:ш|щ)(?:ий|ая|ее|ие|его|ей|ему|им|ую|их|ими)(?![\p{L}])/iu;

// Тип связи — по роли, которую видно под линией (короткаяПодпись): модель пишет
// «роль, а дальше история», и слово из истории («отцовский фарфор», «в семь
// утра», «её брата») красило линию не в тот цвет. Роль ничего не говорит
// («глава клуба») — смотрим следующие части записи, кроме придаточных и
// оборотов, текста в скобках и в кавычках. цель — имя того, о ком запись.
export function classifyRelationVisual(label, цель = '', чья = '') {
  // «Любимая, но болтливая подруга» — дружба: «любимая» здесь не о романе.
  const полная = String(label || '').replace(/(?<![\p{L}])(?:нежно\s+|горячо\s+)?любим\p{L}*,?\s+((?:(?:но|и)\s+)?(?:\p{L}+\s+){0,3}?(?:подруг|друг(?!о)|приятел|коллег|сосед|учител|клиент|пациент|ученик|ученица))/giu, (_, кто) => (/сосед$/iu.test(кто) ? 'подруга ' : '') + кто);
  const голова = короткаяПодпись(полная);
  const тип = типПоСловам(безЧужих(голова, цель, чья));
  // «Соратник и старый друг» — дружба важнее общей группы.
  if (тип === 'group' && /(?<![\p{L}])(?:друг|подруга|приятель(?:ница)?|friend)(?![\p{L}])/iu.test(безЧужих(голова, цель, чья))) return 'friend';
  if (тип !== 'other') return тип;
  const хвост = полная.slice(голова.length).replace(/\([^()]*\)/g, ' ').replace(/«[^«»]*»|"[^"]*"|“[^”]*”/g, ' ');
  for (const часть of хвост.split(/[,;(]/)) {
    if (!часть.trim() || ИСТОРИЯ.test(часть)) continue;
    const т = типПоСловам(безЧужих(часть, цель, чья));
    if (т !== 'other') return т;
  }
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

// Номер хода этого HUD в чате: привязатьИсторию (render/intimacy.js) вешает его на людей.
function номерХода(hudData) {
  const кто = [hudData && hudData.user, ...(Array.isArray(hudData && hudData.characters) ? hudData.characters : [])];
  for (const о of кто) {
    try { const i = о && typeof о.__hudИндекс === 'function' ? о.__hudИндекс() : null; if (Number.isInteger(i)) return i; } catch (_) { /* следующий */ }
  }
  return null;
}

// «Отношения» (Rl) и «Статус» (St), которые игрок поправил ✎ на этом ходу
// (player-edits.js): [{ имя, кто, rl: { было, стало } | null, st: bool }].
// было и стало — разобранные списки связей до и после правки.
function правкиРодстваХода(hudData, записи) {
  const i = номерХода(hudData);
  if (!Number.isInteger(i)) return [];
  const out = [];
  for (const [имя, запись] of записи) {
    if (!имя || !запись) continue;
    const кто = запись === (hudData && hudData.user) ? '@user' : String(имя);
    let rl = null, st = null;
    try { rl = правкаПоля(i, кто, 'Rl'); st = правкаПоля(i, кто, 'St'); } catch (_) { rl = st = null; }
    if (!rl && !st) continue;
    out.push({ имя: String(имя), rl: rl ? { было: parseRelationList(текстЗаписи(rl.было)), стало: parseRelationList(текстЗаписи(rl.стало)) } : null, st: !!st });
  }
  return out;
}

function деревоСИсторией(nodes, edges, дайХоды, hudData = null) {
  const глубина = Math.max(0, Math.min(500, Math.round(Number(settings.familyTreeDepth ?? 100)) || 0));
  const сИсторией = глубина && typeof дайХоды === 'function';
  const люди = nodes.map(n => ({ ...n }));
  const имяУзла = new Map(nodes.map(n => [n.id, n.name]));
  // Игрок поправил «Отношения» или «Статус» на этом ходу — это его слово, а не
  // забывчивость модели: родство и брак из прошлых ходов ему не перечат.
  //  · запрет — пары, о которых игрок сказал иначе: человек был в его Rl до
  //    правки или стоит после неё, но не родня (убрал «жена: Лидия», вписал
  //    «Лидия: подруга»). Прошлые связи этой пары в обе стороны не берём;
  //  · статус — брак из прошлых ходов (Rl и «женат на…») у него не берём, если
  //    нынешний ход сам его не пишет;
  //  · его новые записи — отИгрока: близнеца, вписанного игроком, не срезает
  //    ложныеБлизнецы (family-tree.js).
  const чисто = (t) => String(t || '').replace(/\s*\([^()]*\)\s*$/, '').trim();
  const правки = правкиРодстваХода(hudData, [...(hudData && hudData.user ? [[getSafeUserName(), hudData.user]] : []), ...(Array.isArray(hudData && hudData.characters) ? hudData.characters : []).map(c => [c && (c['Имя'] || c.N), c])]);
  const запреты = [], статусИгрока = [];
  const рёбра = edges.map(e => {
    for (const п of правки) {
      if (!п.rl || !namesLikelySame(п.имя, имяУзла.get(e.from) || '')) continue;
      const новая = п.rl.стало.some(с => с.rel === e.label && namesLikelySame(чисто(с.target), имяУзла.get(e.to) || ''))
        && !п.rl.было.some(с => с.rel === e.label && namesLikelySame(чисто(с.target), имяУзла.get(e.to) || ''));
      if (новая) return { ...e, отИгрока: true };
    }
    return e;
  });
  for (const п of правки) {
    if (п.st) статусИгрока.push(п.имя);
    if (!п.rl) continue;
    for (const с of [...п.rl.было, ...п.rl.стало]) {
      const цель = чисто(с.target);
      if (!цель) continue;
      const сейчас = п.rl.стало.filter(x => namesLikelySame(чисто(x.target), цель));
      if (!сейчас.some(x => !x.группа && родствоИз(x.rel))) запреты.push([п.имя, цель]);
    }
  }
  const запрещено = (а, б) => запреты.some(([x, y]) => (namesLikelySame(x, а) && namesLikelySame(y, б)) || (namesLikelySame(x, б) && namesLikelySame(y, а)));
  const бракСейчас = (а, б) => edges.some(e => {
    const x = имяУзла.get(e.from) || '', y = имяУзла.get(e.to) || '';
    return ((namesLikelySame(x, а) && namesLikelySame(y, б)) || (namesLikelySame(x, б) && namesLikelySame(y, а))) && (родствоСвязи(e) || {}).тип === 'spouse';
  });
  const бракСпорит = (а, б, rel) => {
    if (!статусИгрока.some(и => namesLikelySame(и, а) || namesLikelySame(и, б))) return false;
    return (родствоИз(rel) || {}).тип === 'spouse' && !бракСейчас(а, б);
  };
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
      // Статус поправлен игроком на этом ходу — прошлые «женат на…» у него не в счёт.
      if (!(имя && статусИгрока.some(и => namesLikelySame(и, String(имя))))) учестьСтатус(имя, запись);
      for (const { target, rel, группа } of parseRelationList(hudRelField(запись))) {
        const цель = String(target || '').replace(/\s*\([^()]*\)\s*$/, '').trim();
        for (const и of именаГруппы(цель) || [цель]) if (и) имена.add(и);
        if (группа || !родствоИз(rel)) continue;
        if (имя && (запрещено(String(имя), цель) || бракСпорит(String(имя), цель, rel))) continue;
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

// Люди древа списком: на телефоне рисунок виден целиком, но подписи в нём уже
// не прочесть — имена и роли идут под ним (показывает css, @container hud-fam).
// Порядок — от старших к младшим. Крона кладёт такой же список под каждое дерево.
export function списокСемьи(данные, класс = '') {
  const поИд = new Map((данные && данные.люди || []).map(ч => [ч.id, ч]));
  const ветки = (данные && данные.ветки || []).map(в => {
    const люди = в.люди.map(id => поИд.get(id)).filter(Boolean).sort((a, b) => a.y - b.y || a.x - b.x);
    if (!люди.length) return '';
    // Семья — своим островком того же цвета, что в рисунке (data-fb, family-tree.js); человек — пилюля в обводке.
    return `<section data-fb="${Number(в.цвет) || 0}">` + (в.подпись ? `<b class="fam" data-i18n-skip>${escapeHtml(в.подпись)}</b>` : '')
      + `<ul>${люди.map(ч => `<li class="${ч.вы ? 'is-user' : ч.герой ? 'is-primary' : ч.неизвестно ? 'is-unknown' : ''}" data-gn="${escapeHtml(ч.id).replace(/"/g, '&quot;')}">`
        + `<span class="ava" style="--pc:${escapeHtml(ч.цвет || '#6b5a8a')}" aria-hidden="true">${ч.адрес ? `<img src="${escapeHtml(ч.адрес).replace(/"/g, '&quot;')}" alt="" loading="lazy" decoding="async">` : `<i data-i18n-skip>${escapeHtml(ч.инициалы || '?')}</i>`}</span>`
        + `<span class="who">${ч.неизвестно ? '<b>неизвестно</b>' : `<b data-i18n-skip>${escapeHtml(имяБезПриставки(ч.имя))}</b>`}`
        + `${ч.роль ? `<small>${рольСИменем(ч.роль)}</small>` : ''}</span>${ч.законность ? `<small class="legit" data-i18n-skip>${escapeHtml(ч.законность)}</small>` : ''}</li>`).join('')}</ul></section>`;
  }).join('');
  return ветки ? `<div class="hud-fam-list${класс}">${ветки}</div>` : '';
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
    + `<button type="button" class="hud-fam-zoom-btn" data-fam-zoom="in" aria-label="Крупнее">+</button><button type="button" class="hud-fam-zoom-btn" data-edit-tree aria-label="Редактировать дерево">✎</button></div>`
    + (семья.вопросы || []).map(вопросПроДядю).join('')
    + (своё ? `<div class="hud-fam-scroll hud-fam-own">${своё}</div></div>` : `<div class="hud-fam-scroll">${семья.svg}</div>${списокСемьи(семья.данные)}</div>`);
}
const кнопкиВида = (семья) => семья ? `<div class="hud-rel-modes" role="tablist" aria-label="Вид графа"><button type="button" class="hud-rel-mode is-active" data-rel-mode="graph" role="tab" aria-selected="true">🕸 Связи</button><button type="button" class="hud-rel-mode" data-rel-mode="family" role="tab" aria-selected="false">🌳 Семья</button></div>` : '';

// Двадцать типов связи — для подписи («Родитель», «Ревность»), а цвет у
// графа — один из семи: двадцать оттенков на круге не различить.
const ГРУППА_ГРАФА = { love: 'love', forbidden: 'love', family: 'kin', parent: 'kin', child: 'kin', sibling: 'kin',
  friend: 'friend', group: 'friend', boss: 'deal', subordinate: 'deal', mentor: 'deal', student: 'deal', debt: 'deal', accomplice: 'deal',
  jealous: 'tension', fear: 'tension', suspicious: 'tension', hostile: 'enemy', neutral: 'calm', other: 'calm' };
const ГРУППЫ_ГРАФА = [['love', 'Любовь'], ['kin', 'Семья'], ['friend', 'Дружба'], ['deal', 'Дела и учёба'], ['tension', 'Напряжение'], ['enemy', 'Вражда'], ['calm', 'Прочее']];
// Чей цвет у пары, если стороны чувствуют разное: важнее — раньше.
const ВАЖНОСТЬ_ГРУПП = ['enemy', 'love', 'kin', 'tension', 'friend', 'deal', 'calm'];
export const группаГрафа = (тип) => ГРУППА_ГРАФА[тип] || 'calm';

/** Пара людей — одна линия: «туда» и, если есть, «обратно». Главная сторона —
 *  та, чьё чувство важнее (её цвет у линии). */
function парыГрафа(edges, видСвязи) {
  const пары = new Map();
  for (const e of edges) {
    if (e.from === e.to) continue;
    const k = [e.from, e.to].sort().join('|');
    const п = пары.get(k);
    if (!п) пары.set(k, { k, туда: e, обратно: null });
    else if (!п.обратно && п.туда.from !== e.from) п.обратно = e;
  }
  for (const п of пары.values()) {
    п.типТуда = видСвязи(п.туда);
    п.типОбратно = п.обратно ? видСвязи(п.обратно) : '';
    if (п.обратно && ВАЖНОСТЬ_ГРУПП.indexOf(группаГрафа(п.типОбратно)) < ВАЖНОСТЬ_ГРУПП.indexOf(группаГрафа(п.типТуда))) {
      [п.туда, п.обратно] = [п.обратно, п.туда];
      [п.типТуда, п.типОбратно] = [п.типОбратно, п.типТуда];
    }
    п.группа = группаГрафа(п.типТуда);
    п.группа2 = п.обратно ? группаГрафа(п.типОбратно) : '';
  }
  return [...пары.values()];
}

// Фамилия для «одной семьи»: Орлов и Орлова — одна.
const фамилияСемьи = (слово) => String(слово || '').toLowerCase().replace(/ё/g, 'е').replace(/(ов|ев|ин|ын)а$/, '$1').replace(/ская$/, 'ский');

/** Порядок людей на круге. Сверху — игрок. Семья (общая фамилия или родство)
 *  стоит подряд; кто связан только с одной семьёй — с ней же (близнецы,
 *  дети без фамилии). Дальше по кругу — тот, у кого больше связей с только что
 *  поставленными: линии выходят короткими и меньше перечёркивают граф. */
function порядокКольца(nodes, пары) {
  const соседи = new Map(nodes.map(n => [n.id, new Set()]));
  for (const п of пары) { соседи.get(п.туда.from)?.add(п.туда.to); соседи.get(п.туда.to)?.add(п.туда.from); }
  const род = new Map(nodes.map(n => [n.id, n.id]));
  const корень = (x) => { while (род.get(x) !== x) x = род.get(x); return x; };
  const слить = (a, b) => { const ra = корень(a), rb = корень(b); if (ra !== rb) род.set(ra, rb); };
  const поФамилии = new Map();
  for (const n of nodes) {
    const слова = имяБезПриставки(n.name).split(/\s+/).filter(Boolean);
    if (слова.length < 2) continue;
    const ф = фамилияСемьи(слова[слова.length - 1]);
    if (поФамилии.has(ф)) слить(n.id, поФамилии.get(ф)); else поФамилии.set(ф, n.id);
  }
  for (const п of пары) if (п.группа === 'kin' || п.группа2 === 'kin') слить(п.туда.from, п.туда.to);
  const размер = (id) => nodes.filter(n => корень(n.id) === корень(id)).length;
  // «Почти свой»: две и больше связей с одной семьёй и ни одной с другой; входит,
  // если остальные его связи — с такими же «почти своими» (близнецы друг с другом).
  const кандидат = new Map();
  for (const n of nodes) {
    if (размер(n.id) > 1) continue;
    const вСемьях = [...соседи.get(n.id)].filter(id => размер(id) > 1);
    const корни = new Set(вСемьях.map(корень));
    if (вСемьях.length >= 2 && корни.size === 1) кандидат.set(n.id, корень(вСемьях[0]));
  }
  for (const [id, r] of кандидат) {
    if ([...соседи.get(id)].every(с => (размер(с) > 1 && корень(с) === r) || кандидат.get(с) === r)) слить(id, r);
  }
  const степень = (n) => соседи.get(n.id).size;
  const блоки = new Map();
  for (const n of nodes) { const r = корень(n.id); if (!блоки.has(r)) блоки.set(r, []); блоки.get(r).push(n); }
  const важный = (n) => n.isUser ? 2 : n.isPrimary ? 1 : 0;
  const список = [...блоки.values()].map(б => б.sort((x, y) => важный(y) - важный(x) || степень(y) - степень(x)));
  const первый = список.find(б => б.some(n => n.isUser)) || список.find(б => б.some(n => n.isPrimary)) || список[0];
  const порядок = [...(первый || [])];
  const остальные = список.filter(б => б !== первый);
  while (остальные.length) {
    let лучший = 0, оценка = -Infinity;
    остальные.forEach((б, i) => {
      let s = (б.some(n => n.isPrimary) ? .5 : 0) + б.length * .01;
      порядок.forEach((n, k) => {
        const вес = k === порядок.length - 1 ? 3 : k >= порядок.length - 3 ? 1.5 : .4;
        for (const m of б) if (соседи.get(n.id).has(m.id)) s += вес;
      });
      if (s > оценка) { оценка = s; лучший = i; }
    });
    const блок = остальные.splice(лучший, 1)[0];
    // Внутри семьи первым встаёт тот, кто связан с предыдущим соседом по кругу.
    const пред = порядок[порядок.length - 1];
    const стык = пред ? блок.findIndex(m => соседи.get(пред.id).has(m.id)) : -1;
    if (стык > 0 && !блок.some(n => n.isPrimary)) блок.unshift(...блок.splice(стык, 1));
    порядок.push(...блок);
  }
  return порядок;
}

/** Короткие имена на круге: только имя («Лилиан»), полное — если два одинаковых. */
function короткиеИмена(nodes) {
  const имя = (n) => имяДляВкладки(имяБезПриставки(n.name)) || имяБезПриставки(n.name);
  const сколько = new Map();
  for (const n of nodes) сколько.set(имя(n), (сколько.get(имя(n)) || 0) + 1);
  return new Map(nodes.map(n => { const к = сколько.get(имя(n)) > 1 ? имяБезПриставки(n.name) : имя(n); return [n.id, к.length > 16 ? к.slice(0, 15) + '…' : к]; }));
}

// Короткая часть подписи: до запятой, скобки или «который…» (не до тире:
// «брат — по оружию» стал бы просто «братом») — модель
// пишет «брат по оружию, который прикрывал…», под именем — «брат по оружию».
// Остальное — в списке под графом.
export function короткаяПодпись(подпись) {
  const s = String(подпись || '').trim();
  // \b в JS не видит кириллицу: границу слова проверяем через (?!\p{L}).
  const м = s.match(/[,;(]|\s(?=(?:котор\p{L}*|чей|чья|чь[её]|чьи|чью|кто|что|где|когда|who|which)(?!\p{L}))/iu);
  return (м ? s.slice(0, м.index) : s).trim();
}

const ДЛИНА_СТРОКИ_СЛОВА = 20;
// Короткая часть — в одну-две строки по ~20 знаков, длиннее — с «…».
function словоСвязи(подпись, приставка = '') {
  const слова = (приставка + короткаяПодпись(подпись)).split(/\s+/).filter(Boolean);
  const строки = [''];
  for (const с of слова) {
    const тут = строки[строки.length - 1];
    if (!тут || (тут + ' ' + с).length <= ДЛИНА_СТРОКИ_СЛОВА) { строки[строки.length - 1] = тут ? тут + ' ' + с : с; continue; }
    if (строки.length === 2) { строки[1] += ' …'; break; }
    строки.push(с);
  }
  return строки.filter(Boolean).map(с => с.length > ДЛИНА_СТРОКИ_СЛОВА + 2 ? с.slice(0, ДЛИНА_СТРОКИ_СЛОВА) + '…' : с.replace(/ …$/, '…'));
}

export function buildRelGraphHTML(hudData, uid, дайХоды = null, опции = {}) {
  const { nodes, edges } = collectRelationGraph(hudData || {});
  const правки = settings.enableFamilyTree !== false ? правкиДерева() : null;
  if (nodes.length < 2 && !edges.length && !(правки && естьРучныеСвязи())) return '';
  const { родня, вид: видСвязи } = видыСвязей(nodes, edges, дайХоды, hudData);

  // Круг: каждый на своём месте, сверху — игрок. Порядок подбирает
  // порядокКольца: семьи и связанные люди стоят рядом, их линии короткие.
  const W = 1000, H = 760, cx = W / 2, cy = H / 2;
  const n = Math.max(nodes.length, 1);
  const pos = {};
  const пары = парыГрафа(edges, видСвязи);
  const orderedNodes = порядокКольца(nodes, пары);
  const поИд = new Map(nodes.map(nd => [nd.id, nd]));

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
      pos[node.id] = { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry };
    });
  };

  // Двое — в ряд; до 20 человек — одно кольцо; больше — два, повёрнутые
  // друг против друга, чтобы имена не вставали столбиком.
  let кольцо = null;
  if (n === 2) {
    placeRing(orderedNodes, 230, 0, Math.PI);
  } else if (n <= 20) {
    кольцо = { rx: n <= 3 ? 290 : n <= 6 ? 305 : 330, ry: n <= 3 ? 260 : n <= 6 ? 275 : 300 };
    placeRing(orderedNodes, кольцо.rx, кольцо.ry, -Math.PI / 2);
  } else {
    const innerCount = Math.ceil(n / 2);
    placeRing(orderedNodes.slice(0, innerCount), 200, 175, -Math.PI / 2);
    placeRing(orderedNodes.slice(innerCount), 350, 315, -Math.PI / 2 + Math.PI / Math.max(2, n - innerCount));
  }

  // Имя — снаружи круга: у боковых сбоку, у верхних и нижних — над и под
  // кружком. Под именем — место для слова связи (появляется по нажатию).
  // На телефоне свёрнутый граф пишет имена крупнее (34): место под них — по большему.
  const РАЗМ = { имя: 24, слово: 19, роль: 14, имяТелефон: 34 };
  const короткие = короткиеИмена(nodes);
  const ширинаТекста = (текст, размер) => String(текст).length * размер * .56;
  // Слово связи — до двух строк по ДЛИНА_СТРОКИ_СЛОВА знаков: место под них заранее.
  const ЗАПАС_СЛОВА = ширинаТекста('x'.repeat(ДЛИНА_СТРОКИ_СЛОВА), РАЗМ.слово) * .9;
  const СТРОКА_СЛОВА = РАЗМ.слово + 2;
  const подписи = {};
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const nd of orderedNodes) {
    const p = pos[nd.id]; if (!p) continue;
    const r = nodeRadius(nd);
    const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy);
    const ux = l ? dx / l : 0, uy = l ? dy / l : 1;
    const ш = Math.max(ширинаТекста(короткие.get(nd.id), РАЗМ.имяТелефон), ЗАПАС_СЛОВА);
    let м;
    if (Math.abs(ux) < .45) {
      const вниз = uy >= 0;
      const имяY = вниз ? p.y + r + 10 + РАЗМ.имя * .8 : p.y - r - 12;
      // Над верхним именем две строки слова растут вверх (вверх — data-up).
      м = { x: p.x, имяY, словоY: вниз ? имяY + РАЗМ.слово + 3 : имяY - РАЗМ.имя - 2, якорь: 'middle', вверх: !вниз };
      x0 = Math.min(x0, p.x - ш / 2); x1 = Math.max(x1, p.x + ш / 2);
      if (вниз) y1 = Math.max(y1, м.словоY + СТРОКА_СЛОВА + 6); else y0 = Math.min(y0, м.словоY - СТРОКА_СЛОВА - РАЗМ.слово);
    } else {
      const вправо = ux > 0, x = p.x + (вправо ? 1 : -1) * (r + 9);
      const имяY = p.y + РАЗМ.имя * .35 - (РАЗМ.слово * .45);
      м = { x, имяY, словоY: имяY + РАЗМ.слово + 2, якорь: вправо ? 'start' : 'end' };
      if (вправо) x1 = Math.max(x1, x + ш); else x0 = Math.min(x0, x - ш);
      y1 = Math.max(y1, м.словоY + СТРОКА_СЛОВА + 6);
    }
    подписи[nd.id] = м;
    x0 = Math.min(x0, p.x - r - 12); x1 = Math.max(x1, p.x + r + 12);
    y0 = Math.min(y0, p.y - r - 12); y1 = Math.max(y1, p.y + r + 12);
  }
  // Холст — по узлам и подписям, в пропорции 1000×760 (под неё сцена), не
  // мельче 560×426: двое-трое не раздуваются во весь блок.
  let vb = [0, 0, W, H];
  if (isFinite(x0)) {
    x0 -= 14; x1 += 14; y0 -= 14; y1 += 14;
    let w = Math.max(x1 - x0, 560), h = Math.max(y1 - y0, 426);
    if (w / h > W / H) h = w * H / W; else w = h * W / H;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    vb = [mx - w / 2, my - h / 2, w, h].map(v => +v.toFixed(1));
  }

  const markerBase = `hud-rel-${uid}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const graphId = `hud-rel-graph-${uid}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const escId = value => String(value || '').replace(/[^a-zA-Z0-9_-]/g, '');

  // Генеалогическое дерево — второй вид того же графа. Появляется, только
  // когда в «Отношениях» нашлось родство.
  let семья = null;
  const редактор = {};
  if (settings.enableFamilyTree !== false) {
    try { семья = buildFamilyTree(родня.nodes, родня.edges, markerBase, { дяди: ответыПроДядей(), правки, редактор, законность: законностьДляДрева(hudData, getSafeUserName()) }); }
    catch (err) { console.warn('[TavernOS HUD] Family tree render failed:', err); семья = null; }
  }

  // Свой вид графа (Гербы, Рассадка, Гобелен, Матрица): та же рамка, что у
  // прежнего, — «Связи / Семья», в карточке — невысокое окошко, по нажатию —
  // большое окно с масштабом и перетаскиванием. Легенда и строки связей — у вида.
  const атрибут = редактор.узлы ? ' data-family-edit="' + encodeURIComponent(JSON.stringify(редактор)) + '"' : '';
  const создать = атрибут && !семья ? '<button type="button" class="hud-be-btn hud-fe-create" data-edit-tree>' + надписьВхода() + '</button>' : '';
  if (опции.свой) {
    return `<div class="hud-row full-width"><div class="hud-rel-shell"><div class="hud-rel-graph is-own" data-rel-graph-id="${graphId}"${атрибут}>${создать}`
      + `<div class="hud-rel-toolbar"><div class="hud-rel-heading"><span class="hud-rel-heading-icon">🕸</span><div><strong>Граф отношений</strong><small>${nodes.length} персонажей · ${edges.length} связей</small></div></div>`
      + кнопкиВида(семья)
      + `<button class="hud-rel-graph-close" type="button" aria-label="Закрыть граф отношений">✕</button></div>`
      + `<div class="hud-rel-stage hud-rel-own"><div class="hud-rel-svg">${опции.свой}</div></div><span class="hud-rel-own-more" aria-hidden="true">Нажмите, чтобы открыть целиком</span>`
      + (семья ? сценаСемьи(семья, опции.рисоватьДрево) : '')
      + `</div></div></div>`;
  }

  // Наконечник — только у связи с одной стороны: у взаимной направление не
  // важно, а две стрелки на линии только шумели. В единицах графа, не толщины.
  let svg = `<div class="hud-rel-graph is-v2" data-rel-graph-id="${graphId}"${атрибут} title="Нажмите на персонажа или связь для подробностей">
    <div class="hud-rel-toolbar">
      <div class="hud-rel-heading"><span class="hud-rel-heading-icon">🕸</span><div><strong>Граф отношений</strong><small>${nodes.length} персонажей · ${edges.length} связей</small></div></div>
      ${создать}${кнопкиВида(семья)}
      <button class="hud-rel-graph-close" type="button" aria-label="Закрыть граф отношений">✕</button>
    </div>
    <div class="hud-rel-stage">
    <svg viewBox="${vb.join(' ')}" class="hud-rel-svg" role="img" aria-label="Граф отношений персонажей">
    <defs>${ГРУППЫ_ГРАФА.map(([г]) => `<marker id="${markerBase}-arr-${г}" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="17" markerHeight="17" orient="auto"><path d="M 0 1.4 L 10 5 L 0 8.6 Z" class="hud-rel-marker" data-rel-group="${г}"/></marker>`).join('')}</defs>`;

  // Тонкая орбита под узлами: видно, что люди стоят по кругу.
  if (кольцо) svg += `<ellipse class="hud-rel-orbit" cx="${cx}" cy="${cy}" rx="${кольцо.rx}" ry="${кольцо.ry}"/>`;

  // Связь — дуга, слегка прогнутая к центру: у соседей по кругу она идёт
  // вдоль круга, у дальних — через середину, но мягко, без острых углов.
  const отступ = (P, C, pad) => { const dx = C.x - P.x, dy = C.y - P.y, l = Math.hypot(dx, dy) || 1; return { x: P.x + dx / l * pad, y: P.y + dy / l * pad }; };
  const ф = (v) => v.toFixed(1);
  for (const п of пары) {
    const e = п.туда, a = pos[e.from], b = pos[e.to];
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const C = { x: mx + (cx - mx) * .3, y: my + (cy - my) * .3 };
    const взаимно = Boolean(п.обратно);
    const s = отступ(a, C, nodeRadius(поИд.get(e.from) || {}) + 5);
    const t = отступ(b, C, nodeRadius(поИд.get(e.to) || {}) + (взаимно ? 5 : 8));
    const d = `M ${ф(s.x)} ${ф(s.y)} Q ${ф(C.x)} ${ф(C.y)} ${ф(t.x)} ${ф(t.y)}`;
    const edgeKey = `${e.from}=>${e.to}`;
    const label = String(e.label || '').trim();
    const ключи = `data-rel-type="${п.типТуда}" data-rel-group="${п.группа}"${п.группа2 ? ` data-rel-group2="${п.группа2}"` : ''} data-edge-from="${escapeHtml(e.from)}" data-edge-to="${escapeHtml(e.to)}" data-edge-key="${escapeHtml(edgeKey)}" data-rel-bidir="${взаимно}"`;
    // Полный текст (обе стороны) — только у видимой линии: его читает строка под графом.
    svg += `<path class="hud-rel-edge hud-rel-${п.типТуда}" data-rel-type="${п.типТуда}" data-rel-group="${п.группа}"${п.группа2 ? ` data-rel-group2="${п.группа2}"` : ''} data-edge-from="${escapeHtml(e.from)}" data-edge-to="${escapeHtml(e.to)}" data-edge-key="${escapeHtml(edgeKey)}" data-rel-bidir="${взаимно}" data-edge-direction="${escapeHtml(edgeKey)}" data-edge-label="${escapeHtml(label)}"`
      + (взаимно ? ` data-back-type="${п.типОбратно}" data-back-label="${escapeHtml(String(п.обратно.label || '').trim())}"` : ` marker-end="url(#${markerBase}-arr-${п.группа})"`)
      + ` d="${d}"/>`;
    svg += `<path class="hud-rel-edge-hit" ${ключи} d="${d}"/>`;
    svg += `<path class="hud-rel-flow" ${ключи} d="${d}"/>`;
  }

  // С кем у человека связь с игроком — тем цветом его ободок.
  const я = nodes.find(nd => nd.isUser);
  const кИгроку = new Map();
  if (я) for (const п of пары) {
    const e = п.туда;
    if (e.from !== я.id && e.to !== я.id) continue;
    const другой = e.from === я.id ? e.to : e.from;
    // Как он относится к игроку; если молчит — как игрок к нему.
    кИгроку.set(другой, e.from === другой ? п.группа : п.обратно ? п.группа2 : п.группа);
  }

  for (const node of orderedNodes) {
    const p = pos[node.id], м = подписи[node.id];
    if (!p || !м) continue;
    const r = nodeRadius(node);
    const color = HUD_AVATAR_COLORS[hudHashSeed(node.name) % HUD_AVATAR_COLORS.length];
    const clipId = `${markerBase}-c-${escId(node.id)}`;
    let url = '';
    if (node.isUser) url = getUserAvatarUrl() || '';
    else {
      const av = getAvatarUrl(node.name, node.isPrimary);
      url = (av && av.url) || '';
    }
    const roleClass = relNodeRoleClass(node);
    const roleText = node.isUser ? 'ТЫ' : node.isPrimary ? 'ГЕРОЙ' : '';
    const связь = кИгроку.get(node.id);
    svg += `<g class="hud-rel-node ${roleClass}" data-node-id="${escapeHtml(node.id)}" data-node-name="${escapeHtml(node.name)}">`;
    svg += `<circle class="hud-rel-aura" cx="${ф(p.x)}" cy="${ф(p.y)}" r="${r + 7}"/>`;
    svg += `<circle class="hud-rel-node-bg" cx="${ф(p.x)}" cy="${ф(p.y)}" r="${r}" style="fill:${color}"/>`;
    svg += `<clipPath id="${clipId}"><circle cx="${ф(p.x)}" cy="${ф(p.y)}" r="${r - 2}"/></clipPath>`;
    svg += `<text class="hud-rel-initials" x="${ф(p.x)}" y="${ф(p.y)}" text-anchor="middle" dominant-baseline="central">${escapeHtml(commentInitials(имяБезПриставки(node.name)))}</text>`;
    if (url) svg += `<image href="${escapeHtml(url)}" x="${ф(p.x - r + 2)}" y="${ф(p.y - r + 2)}" width="${ф(r * 2 - 4)}" height="${ф(r * 2 - 4)}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid slice"/>`;
    svg += `<circle class="hud-rel-ring" cx="${ф(p.x)}" cy="${ф(p.y)}" r="${r}" fill="none"${связь && !node.isUser ? ` data-rel-group="${связь}"` : ''}/>`;
    svg += `<text class="hud-rel-name" x="${ф(м.x)}" y="${ф(м.имяY)}" text-anchor="${м.якорь}" data-i18n-skip>${escapeHtml(короткие.get(node.id))}</text>`;
    svg += `<text class="hud-rel-word" data-w="${escapeHtml(node.id)}" x="${ф(м.x)}" y="${ф(м.словоY)}" text-anchor="${м.якорь}"${м.вверх ? ' data-up="1"' : ''} data-i18n-skip></text>`;
    // Роль — плашкой на нижнем краю кружка: подпись сбоку к центру ложилась
    // на линии связей и терялась в них.
    if (roleText) {
      const ш = roleText.length * РАЗМ.роль * .78 + 14;
      svg += `<g class="hud-rel-badge" aria-hidden="true"><rect x="${ф(p.x - ш / 2)}" y="${ф(p.y + r - 10)}" width="${ф(ш)}" height="19" rx="9.5"/>`
        + `<text class="hud-rel-role" x="${ф(p.x)}" y="${ф(p.y + r + 4.4)}" text-anchor="middle">${roleText}</text></g>`;
    }
    svg += `</g>`;
  }
  // Закрываем только сцену: легенда и строка под графом — внутри того же
  // .hud-rel-graph и при раскрытии переезжают в body вместе с ним.
  svg += `</svg></div>`;
  // Дерево шире телефона: сверху — масштаб (мельче / вписать / крупнее), под
  // ним — прокручиваемая сцена. Масштаб ставит events.js (семьяМасштаб).
  if (семья) svg += сценаСемьи(семья, опции.рисоватьДрево);

  // Легенда — только цвета, что есть в графе; нажатие оставляет связи этого цвета.
  const есть = new Set(пары.flatMap(п => [п.группа, п.группа2]).filter(Boolean));
  const legend = ГРУППЫ_ГРАФА.filter(([г]) => есть.has(г)).map(([г, подпись]) =>
    `<button type="button" class="hud-rel-legend-item" data-rel-filter="${г}" title="Показать только связи: ${подпись}"><i class="hud-rel-legend-dot" data-rel-group="${г}"></i><span>${подпись}</span></button>`).join('')
    + `<span class="hud-rel-key" aria-hidden="true"><i class="is-both"></i><span>взаимно</span><i class="is-one"></i><span>с одной стороны</span></span>`;

  return `<div class="hud-row full-width"><div class="hud-rel-shell">${svg}<div class="hud-rel-bottom"><div class="hud-rel-legend">${legend}</div><div class="hud-rel-inspector" aria-live="polite"><div class="hud-rel-inspector-main">Выберите персонажа или связь</div><div class="hud-rel-inspector-sub">Нажмите на человека — увидите его связи</div></div></div></div></div></div>`;
}

// Слова одной стороны о другой по видимой линии пары: { текст, группа } или null.
function словаПары(линия, кто) {
  if (!линия) return null;
  const d = линия.dataset;
  if (d.edgeFrom === кто) return { текст: d.edgeLabel || '', группа: d.relGroup || 'calm' };
  if (d.relBidir === 'true' && d.edgeTo === кто) return { текст: d.backLabel || '', группа: d.relGroup2 || d.relGroup || 'calm' };
  return null;
}

const связейСлово = (n) => { const к = n % 10, с = n % 100; return к === 1 && с !== 11 ? 'связь' : к >= 2 && к <= 4 && (с < 12 || с > 14) ? 'связи' : 'связей'; };
const подписьГруппы = (г) => (ГРУППЫ_ГРАФА.find(([к]) => к === г) || [, 'Прочее'])[1];

function updateRelGraphInspector(graphEl) {
  if (!graphEl) return;
  const main = graphEl.querySelector('.hud-rel-inspector-main');
  const sub = graphEl.querySelector('.hud-rel-inspector-sub');
  if (!main || !sub) return;
  const нов = graphEl.classList.contains('is-v2');

  const focusNode = graphEl.dataset.focusNode || '';
  const focusEdge = graphEl.dataset.focusEdge || '';
  const focusType = graphEl.dataset.focusType || '';
  // В data-edge-from лежит служебный ключ узла, а не имя.
  const имяУзла = (id) => graphEl.querySelector(`.hud-rel-node[data-node-id="${CSS.escape(id)}"]`)?.dataset.nodeName || id;
  const имя = (id) => `<b data-i18n-skip>${escapeHtml(имяБезПриставки(имяУзла(id)))}</b>`;
  const строка = (группа, кто, текст, ответ) => `<li data-rel-group="${escapeHtml(группа)}"><i aria-hidden="true"></i>${кто}<span>${текст}</span>${ответ ? `<small>${ответ}</small>` : ''}</li>`;
  // Короткая часть (её видно на графе) — жирным, остальное — обычным.
  const текстСвязи = (т) => { const к = короткаяПодпись(т); return к && к.length < т.length && т.startsWith(к) ? `<b class="hud-rel-short">${escapeHtml(к)}</b>${escapeHtml(т.slice(к.length))}` : escapeHtml(т); };
  const слова = (т) => т ? `<span data-i18n-skip>${текстСвязи(т)}</span>` : '<em>ничего не сказано</em>';

  if (focusEdge) {
    const edge = graphEl.querySelector(`.hud-rel-edge[data-edge-key="${CSS.escape(focusEdge)}"]`);
    const label = graphEl.querySelector(`.hud-rel-edge-label[data-edge-key="${CSS.escape(focusEdge)}"]`);
    const a = edge?.dataset.edgeFrom || '', b = edge?.dataset.edgeTo || '';
    if (нов && edge) {
      const взаимно = edge.dataset.relBidir === 'true';
      main.innerHTML = `${имя(a)} <span class="hud-rel-arrow" aria-hidden="true">${взаимно ? '⇄' : '→'}</span> ${имя(b)}`;
      const ab = словаПары(edge, a), ba = словаПары(edge, b);
      sub.innerHTML = `<ul class="hud-rel-ties">`
        + строка(ab?.группа || 'calm', имя(a), слова(ab?.текст))
        + строка(ba?.группа || 'calm', имя(b), слова(ba?.текст))
        + `</ul>`;
      return;
    }
    const from = a ? имяУзла(a) : 'Персонаж';
    const to = b ? имяУзла(b) : 'Персонаж';
    const relationText = edge?.dataset.edgeLabel || label?.textContent.trim() || 'Выбранная связь';
    main.textContent = `${from} → ${to}`;
    sub.textContent = relationText || 'Выбранная связь';
    return;
  }

  if (focusNode) {
    const node = graphEl.querySelector(`.hud-rel-node[data-node-id="${CSS.escape(focusNode)}"]`);
    const name = node?.dataset.nodeName || focusNode;
    const линии = Array.from(graphEl.querySelectorAll('.hud-rel-edge')).filter(edge =>
      edge.dataset.edgeFrom === focusNode || edge.dataset.edgeTo === focusNode);
    const count = линии.length;
    if (нов) {
      main.innerHTML = `${имя(focusNode)} <small class="hud-rel-count">${count ? `<span>${count}</span> <span>${связейСлово(count)} с персонажем</span>` : '<span>Связей пока нет</span>'}</small>`;
      const важность = (г) => { const i = ВАЖНОСТЬ_ГРУПП.indexOf(г); return i < 0 ? 99 : i; };
      let ответы = false;
      const ряды = линии.map(линия => {
        const другой = линия.dataset.edgeFrom === focusNode ? линия.dataset.edgeTo : линия.dataset.edgeFrom;
        const мои = словаПары(линия, focusNode), его = словаПары(линия, другой);
        const главное = мои || его;
        const ответ = мои && его && его.текст ? `↩ <span data-i18n-skip>${escapeHtml(его.текст)}</span>` : '';
        const текст = мои ? слова(мои.текст) : `↩ ${слова(его?.текст)}`;
        if (!мои || ответ) ответы = true;
        return { г: главное?.группа || 'calm', html: строка(главное?.группа || 'calm', имя(другой), текст, ответ) };
      }).sort((x, y) => важность(x.г) - важность(y.г));
      sub.innerHTML = ряды.length
        ? `<ul class="hud-rel-ties">${ряды.map(р => р.html).join('')}</ul>` + (ответы ? `<p class="hud-rel-note">↩ — <span>слова другой стороны</span></p>` : '')
        : '';
      return;
    }
    main.textContent = name;
    sub.textContent = count ? `${count} связ${count === 1 ? 'ь' : 'и'} с персонажем` : 'Связей пока нет';
    return;
  }

  if (focusType) {
    if (нов) {
      const count = graphEl.querySelectorAll(`.hud-rel-edge[data-rel-group="${CSS.escape(focusType)}"], .hud-rel-edge[data-rel-group2="${CSS.escape(focusType)}"]`).length;
      main.innerHTML = `<i class="hud-rel-legend-dot" data-rel-group="${escapeHtml(focusType)}" aria-hidden="true"></i> <span>${подписьГруппы(focusType)}</span>`;
      sub.innerHTML = `<span>${count}</span> <span>${связейСлово(count)} этого типа</span>`;
      return;
    }
    const meta = relationVisualMeta(focusType);
    const count = graphEl.querySelectorAll(`.hud-rel-edge[data-rel-type="${CSS.escape(focusType)}"]`).length;
    main.textContent = meta.label;
    sub.textContent = `${count} связ${count === 1 ? 'ь' : 'и'} этого типа`;
    return;
  }

  main.textContent = 'Выберите персонажа или связь';
  sub.textContent = 'Нажмите на человека — увидите его связи';
}

export function applyRelGraphFocus(graphEl, focusNodeId, focusEdgeKey, focusType) {
  if (!graphEl) return;
  const нов = graphEl.classList.contains('is-v2');
  const nodes = graphEl.querySelectorAll('.hud-rel-node');
  const edges = graphEl.querySelectorAll('.hud-rel-edge, .hud-rel-edge-hit, .hud-rel-edge-badge, .hud-rel-flow');
  const labels = graphEl.querySelectorAll('.hud-rel-edge-label');
  const legendItems = graphEl.querySelectorAll('.hud-rel-legend-item');
  const activeNodeId = focusNodeId || '';
  const activeEdge = focusEdgeKey || '';
  const activeType = focusType || '';
  const activeEdgeEl = activeEdge
    ? graphEl.querySelector(`.hud-rel-edge[data-edge-key="${CSS.escape(activeEdge)}"]`)
    : null;
  const edgeNodes = activeEdgeEl
    ? [activeEdgeEl.dataset.edgeFrom || '', activeEdgeEl.dataset.edgeTo || '']
    : [];
  const hasFocus = Boolean(activeNodeId || activeEdge || activeType);
  graphEl.classList.toggle('is-focused', hasFocus);
  graphEl.dataset.focusNode = activeNodeId;
  graphEl.dataset.focusEdge = activeEdge;
  graphEl.dataset.focusType = activeType;

  // В новом графе фильтр легенды — по цвету (группе), у пары их может быть два.
  const поТипу = (el) => нов
    ? el.dataset.relGroup === activeType || el.dataset.relGroup2 === activeType
    : el.dataset.relType === activeType;

  nodes.forEach(node => {
    const id = node.dataset.nodeId || '';
    const isFocusedNode = Boolean(activeNodeId) && id === activeNodeId;
    // When a line is selected BOTH endpoints are highlighted as first-class targets.
    const isEdgeEndpoint = Boolean(activeEdge) && edgeNodes.includes(id);
    const isTypeRelated = Boolean(activeType) && Array.from(edges).some(e => поТипу(e) && (e.dataset.edgeFrom === id || e.dataset.edgeTo === id));
    const isNeighbour = нов && Boolean(activeNodeId) && !isFocusedNode && Array.from(edges).some(e => (e.dataset.edgeFrom === activeNodeId && e.dataset.edgeTo === id) || (e.dataset.edgeTo === activeNodeId && e.dataset.edgeFrom === id));
    const isActive = isFocusedNode || isEdgeEndpoint || isTypeRelated || isNeighbour;
    const shouldDim = hasFocus && !isActive;
    node.classList.toggle('is-focused', isFocusedNode || isEdgeEndpoint);
    node.classList.toggle('is-edge-endpoint', isEdgeEndpoint);
    node.classList.toggle('is-active-line', isEdgeEndpoint || isTypeRelated);
    node.classList.toggle('is-neighbour', isNeighbour);
    node.classList.toggle('is-dimmed', shouldDim);

    // Прежний граф раздвигал концы выбранной связи; в новом линия одна на пару,
    // и сдвиг только отрывал её от кружков.
    if (!нов && isEdgeEndpoint) {
      const [from] = edgeNodes;
      const dx = id === from ? 14 : -14;
      const dy = id === from ? -10 : 10;
      node.setAttribute('transform', `translate(${dx} ${dy})`);
    } else if (node.hasAttribute('transform')) {
      node.setAttribute('transform', 'translate(0 0)');
    }
  });

  edges.forEach(edge => {
    const from = edge.dataset.edgeFrom || '';
    const to = edge.dataset.edgeTo || '';
    const key = `${from}=>${to}`;
    const isActiveByNode = Boolean(activeNodeId) && (from === activeNodeId || to === activeNodeId);
    const isActiveByEdge = Boolean(activeEdge) && key === activeEdge;
    const isActiveByType = Boolean(activeType) && поТипу(edge);
    const isActive = isActiveByNode || isActiveByEdge || isActiveByType;
    // is-flowing — только у стрелки, по которой ткнули напрямую. Клик по узлу
    // или фильтр легенды подсвечивают связи, но бегущий пунктир не запускают.
    // focusEdgeKey всегда один, поэтому одновременно течёт ровно одна стрелка.
    // В новом графе бегут точки (.hud-rel-flow), а сама линия не мигает.
    if (!нов) {
      edge.classList.toggle('is-flowing', isActiveByEdge);
      edge.classList.toggle('is-pulsing', isActive);
    }
    edge.classList.toggle('is-active', isActive);
    edge.classList.toggle('is-dimmed', hasFocus && !isActive);
    // Выбран человек — его линии в цвет ЕГО отношения: у Марка к Вере
    // любовь, у Веры к Марку — прочее, и линия перекрашивается вслед за
    // выбором. Если он о другом молчит — цвет слов другого.
    if (нов) {
      let своё = '';
      if (isActiveByNode) {
        const d = edge.dataset;
        своё = d.edgeFrom === activeNodeId ? d.relGroup : d.relBidir === 'true' ? (d.relGroup2 || d.relGroup) : d.relGroup;
      }
      if (своё) edge.dataset.focusGroup = своё; else delete edge.dataset.focusGroup;
    }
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

  // Слова связи под именами: у соседей выбранного — что он о них говорит (или
  // «↩» и их слова о нём), у концов выбранной линии — каждый о другом.
  if (нов) {
    const слова = new Map();
    const линии = graphEl.querySelectorAll('.hud-rel-edge');
    if (activeNodeId) {
      линии.forEach(л => {
        const d = л.dataset;
        if (d.edgeFrom !== activeNodeId && d.edgeTo !== activeNodeId) return;
        const другой = d.edgeFrom === activeNodeId ? d.edgeTo : d.edgeFrom;
        const мои = словаПары(л, activeNodeId), его = словаПары(л, другой);
        if (мои && мои.текст) слова.set(другой, { т: словоСвязи(мои.текст), г: мои.группа });
        else if (его && его.текст) слова.set(другой, { т: словоСвязи(его.текст, '↩ '), г: его.группа });
      });
    } else if (activeEdgeEl) {
      const [a, b] = edgeNodes;
      const ab = словаПары(activeEdgeEl, a), ba = словаПары(activeEdgeEl, b);
      // Под каждым — слова о нём другой стороны.
      if (ab && ab.текст) слова.set(b, { т: словоСвязи(ab.текст), г: ab.группа });
      if (ba && ba.текст) слова.set(a, { т: словоСвязи(ba.текст), г: ba.группа });
    }
    const SVG_NS = 'http://www.w3.org/2000/svg';
    graphEl.querySelectorAll('.hud-rel-word').forEach(w => {
      const с = слова.get(w.dataset.w);
      // Строки — отдельными tspan; над верхним именем вторая строка ближе к
      // имени, первая выше: блок растёт вверх.
      w.textContent = '';
      if (с) {
        const x = w.getAttribute('x'), шаг = 21;
        с.т.forEach((строка, i) => {
          const t = document.createElementNS(SVG_NS, 'tspan');
          t.setAttribute('x', x);
          t.setAttribute('dy', String(i === 0 ? (w.dataset.up ? -(с.т.length - 1) * шаг : 0) : шаг));
          t.textContent = строка;
          w.appendChild(t);
        });
      }
      if (с) w.dataset.relGroup = с.г; else delete w.dataset.relGroup;
      w.classList.toggle('is-on', Boolean(с));
    });
  }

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

  // Высота — по настоящему окну: 100vh на телефоне с разделённым экраном или
  // открытой клавиатурой бывает больше видимого, и низ графа не пролистывался.
  const высота = Math.max(200, (viewH - 16) / s);
  graphEl.style.setProperty('max-height', высота + 'px', 'important');
  // Сколько остаётся дереву под шапкой: на телефоне оно берёт почти всё (css/misc.css).
  const шапка = graphEl.querySelector(':scope > .hud-rel-toolbar');
  graphEl.style.setProperty('--hud-rel-room', Math.round(высота - (шапка ? шапка.offsetHeight : 0) - 4) + 'px');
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
  // Новый граф уже подрезан при сборке — с местом под слова связи, которые
  // появляются по нажатию; подрезка по видимым подписям их обрезала бы.
  if (раскрыт && graphEl.classList.contains('is-v2')) return;
  if (!раскрыт || window.innerWidth > 680) {
    if (svg.dataset.fullViewBox) { svg.setAttribute('viewBox', svg.dataset.fullViewBox); delete svg.dataset.fullViewBox; }
    return;
  }
  const полный = svg.dataset.fullViewBox || svg.getAttribute('viewBox');
  svg.setAttribute('viewBox', полный);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  svg.querySelectorAll('.hud-rel-node-halo, .hud-rel-aura, .hud-rel-node text, text.hud-rel-edge-label').forEach(e => {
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
    ['left', 'top', 'transform', 'max-height', '--hud-rel-room'].forEach(p => graphEl.style.removeProperty(p));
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
