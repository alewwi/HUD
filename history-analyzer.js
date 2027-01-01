// hud-manager/history-analyzer.js
//
// Архив HUD: сводка по всем HUD-блокам за выбранный отрезок чата.
//
// Модуль только считает. Он не знает ни про модальное окно, ни про вёрстку:
// на вход — диапазон сообщений, на выход — готовый объект отчёта. Рисует его
// render/archive.js, и разделение здесь не косметическое: тот же отчёт уходит
// в экспорт JSON и в кэш, а значит не должен тащить за собой разметку.
//
// Разбор HUD берём готовый — parseHUDComplex и normalizeJSONData. Свой
// упрощённый парсер здесь был бы третьим по счёту и разошёлся бы с ними на
// первой же правке схемы.

import { нужноПолноеИмя } from './korean-names.js?v=23.91.42-species.1';
import { отмеченМужчиной, полДляМодели } from './manual-gender.js?v=23.91.42-species.1';
import { parseHUDComplex } from './hud-parser.js?v=23.91.42-species.1';
import { normalizeJSONData } from './schema.js?v=23.91.42-species.1';
import { parseRelationList, задатьРодныхТёзок } from './render/relations-graph.js?v=23.91.42-species.1';
import { сборщикКривых, ключКривых } from './trust-curves.js?v=23.91.42-species.1';
import { времяХода, картаВремени, подписьПрошлого, датаХода, ПОРОГ_ПРОШЛОГО } from './story-time.js?v=23.91.42-species.1';
import { nameLettersOnly, namePhoneticLatin, namesLikelySame } from './names.js?v=23.91.42-species.1';
import { hudFilled, getSafeUserName, имяБезПриставки, flattenFieldValue } from './utils.js?v=23.91.42-species.1';
import { createDashboard, времяОтправки } from './chat-stats.js?v=23.91.42-species.1';
import { settings } from './settings.js?v=23.91.42-species.1';
import { статусРужья } from './codes.js?v=23.91.42-species.1';
import { readEntry, writeEntry, clearAll, usage } from './store.js?v=23.91.42-species.1';
import { историяБеременностей } from './render/conception.js?v=23.91.42-species.1';
import { выжимкаHUD, ключСообщения, датаИзТегов } from './chronicle.js?v=23.91.42-species.1';
import { летописьЧата, летописьЕсли, дописатьВЛетопись, удалённыеЧата, меткаУдалённых } from './chronicle-store.js?v=23.91.42-species.1';
import { музыкаХода, музыкаДляЛетописи } from './render/music-data.js?v=23.91.42-species.1';
import { создатьКарты } from './history-maps.js?v=23.91.42-species.1';
import { разобратьФракцию } from './render/factions.js?v=23.91.42-species.1';
import { подЗамками } from './render/faction-locks.js?v=23.91.42-species.1';
import { людиHUD, безЛюдей, этоЧеловек } from './faction-groups.js?v=23.91.42-species.1';
import { учестьРост, ростаИтог, полРебёнка, этоПитомец, обликСРостом, сГодом } from './heights.js?v=23.91.42-species.1';

// --- Мелкие помощники --------------------------------------------------------

const текст = (v) => (v === null || v === undefined ? '' : String(v)).trim();

// Значение считается пустым, если модель прислала заглушку.
const значимо = (v) => hudFilled(v) && !/^(empty|none|n\/a|-|—|нет)$/i.test(текст(v));

// Ключ личности: «Гордон» и «гордон,» — один человек. Транслитерация ловит
// случай, когда модель в одном сообщении пишет имя кириллицей, в другом —
// латиницей.
// Родные тёзки (archive-names.js): у имён из этого набора — свой ключ, без
// созвучия, иначе отец «Леонард Эшби» и сын «Leonard Ashby» сливались
// в одну запись ещё при сборе. Набор задаёт analyzeChat на каждый проход.
let раздельно = new Set();
// За проход: пары родных [кто, кому] и тёзки-родные, найденные впервые.
let родняПрохода = [];
let новыеРаздельные = new Set();
const РОДНЯ_ТИПЫ = new Set(['parent', 'child', 'grandparent', 'grandchild', 'sibling', 'uncle', 'nephew', 'cousin', 'parentInLaw', 'childInLaw']);
function ключИмени(name) {
  if (раздельно.size && раздельно.has(нормаИмени(name))) return 'точно:' + нормаИмени(name);
  return общийКлюч(name);
}
function общийКлюч(name) {
  if (нужноПолноеИмя(name)) return String(name).trim().toLowerCase().replace(/\s+/g, ' ');
  const letters = nameLettersOnly(name);
  if (!letters) return '';
  return namePhoneticLatin(letters) || letters;
}

// Ключ факта секрета: секрет узнаётся по тексту, а модель каждый ход
// переписывает его чуть иначе — падежи, кавычки, пунктуация.
function ключФакта(fact) {
  return текст(fact).toLowerCase()
    .replace(/[ё]/g, 'е')
    .replace(/[«»"'`.,;:!?()\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Похожесть формулировок. Модель каждый ход переписывает секрет и ружьё
// своими словами: «кот с раненой лапой» через ход становится «котом с
// перевязанной лапой, съевшим говядину». По точному тексту это десяток
// разных секретов, и архив показывал их все. Сравниваем основы слов.
function основыСлов(t) {
  const слова = текст(t).toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\d]+/gu) || [];
  return слова.filter(w => w.length >= 4).map(w => w.slice(0, 5));
}
// Вес слова: имена героев («Мари», «Дамиан», «Гильдия») есть почти в каждой
// формулировке и ничего не говорят о том, тот ли это секрет. Редкие слова
// («карцер», «рысь», «рояль») говорят. Вес — по тому, в скольких разных
// формулировках слово уже встречалось.
function весСлова(слова, w) {
  return Math.log(1 + (слова.N + 1) / ((слова.df.get(w) || 0) + 1));
}
function похожесть(а, б, слова) {
  if (!а.length || !б.length) return 0;
  // То же начало: модель обычно дописывает подробности в хвост.
  if (а.length >= 4 && б.length >= 4 && а.slice(0, 4).every((x, i) => x === б[i])) return 1;
  const A = new Set(а), B = new Set(б);
  if (Math.min(A.size, B.size) < 3) return 0;
  let общих = 0, всегоА = 0, всегоБ = 0;
  for (const x of A) { const в = весСлова(слова, x); всегоА += в; if (B.has(x)) общих += в; }
  for (const x of B) всегоБ += весСлова(слова, x);
  return общих / Math.min(всегоА, всегоБ);
}
// Порог: похожая на любую прежнюю — 0.5; на ту, что была в прошлом ходе и
// в этом не нашлась, — 0.45: модель только что переписала её своими словами.
const ПОРОГ_ПОХОЖЕСТИ = 0.5, ПОРОГ_СОСЕДНЕЙ = 0.45, СОСЕДНИЙ_ХОД = 4;
const словарь = (накоп) => (накоп._слова ||= { N: 0, df: new Map() });
// Запись, на которую похожа формулировка. занятые — уже совпавшие в этом
// ходе: два секрета одного HUD — разные секреты, склеивать их нельзя.
function найтиПохожую(накоп, ключ, основы, занятые, at) {
  const слова = словарь(накоп);
  let лучшая = null, лучший = 0;
  for (const item of накоп.values()) {
    if (занятые.has(item)) continue;
    if (item._ключи.has(ключ)) return item;
    const соседняя = at - item.lastSeen > 0 && at - item.lastSeen <= СОСЕДНИЙ_ХОД;
    for (const в of item._основы) {
      const п = похожесть(основы, в, слова);
      const запас = п - (соседняя ? ПОРОГ_СОСЕДНЕЙ : ПОРОГ_ПОХОЖЕСТИ);
      if (запас >= 0 && (лучшая === null || запас > лучший)) { лучший = запас; лучшая = item; }
    }
  }
  return лучшая;
}
// Запомнить формулировку записи: первая и пять свежих — модель уводит текст
// понемногу, и сравнивать надо с последними словами, а не с первыми.
function запомнитьФормулировку(накоп, item, ключ, основы) {
  if (item._ключи.has(ключ)) return;
  item._ключи.add(ключ);
  if (item._основы.length >= 6) item._основы.splice(1, 1);
  item._основы.push(основы);
  const слова = словарь(накоп);
  слова.N++;
  for (const w of new Set(основы)) слова.df.set(w, (слова.df.get(w) || 0) + 1);
}
// Имя без приставки карточки: «THE LANTERNS  Damian Hartley» и «Damian
// Hartley» — один человек, и в отчёте он должен быть один раз.
const чистоеИмя = (имя) => имяБезПриставки(текст(имя));

// Извлечение блока [HUD] из текста сообщения. Тот же набор написаний, что и в
// index.js: модель иногда шлёт < > вместо скобок, а ST успевает заэкранировать.
// Поиск блока — общий, в hud-block.js. Экспорт оставлен: его берут отсюда.
import { extractHudBlock } from './hud-block.js?v=23.91.42-species.1';
import { единыеИмена, нормаИмени } from './archive-names.js?v=23.91.42-species.1';
import { родствоИз } from './render/family-tree.js?v=23.91.42-species.1';
import { видПогоды } from './render/summary-card.js?v=23.91.42-species.1';
const ВИДЫ_ПОГОДЫ = { 'weather-storm': 'гроза', 'weather-hail': 'град', 'weather-snow': 'снег', 'weather-rain': 'дождь', 'weather-fog': 'туман', 'weather-wind': 'ветер', 'weather-cloudy': 'облачно', 'weather-clear': 'ясно' };
const ЯСНО = /ясн|солн|безоблач|чист\S* неб|clear|sunny|cloudless/i;
import { развернутьHUD, подгрузитьЧат } from './offload.js?v=23.91.42-species.1';
export { extractHudBlock };

// Массив сообщений текущего чата.
export function getChatMessages() {
  try {
    if (window.SillyTavern && typeof window.SillyTavern.getContext === 'function') {
      const ctx = window.SillyTavern.getContext();
      if (ctx && Array.isArray(ctx.chat)) return ctx.chat;
    }
  } catch (_) {}
  if (Array.isArray(window.chat)) return window.chat;
  return [];
}

// Разбор одного сообщения. Битый HUD — не ошибка выполнения, а обычное дело:
// возвращаем null и считаем такие сообщения отдельно.
// Блок уже найден — передаём его вторым аргументом: поиск блока по ответу в
// 100 тысяч знаков — заметная доля разбора, второй раз его не делаем.
function разобрать(mes, найденный = null) {
  // Выгруженный ход (offload.js) — с полным HUD из файла.
  const raw = найденный ? '' : развернутьHUD(текст(mes && (mes.mes ?? mes.message ?? '')));
  if (!найденный && !raw) return null;
  const block = найденный || extractHudBlock(raw);
  if (!block) return null;
  try {
    return normalizeJSONData(parseHUDComplex(block));
  } catch (_) {
    return null;
  }
}

// --- Накопители --------------------------------------------------------------

// Шкала важности секрета. Нужна, чтобы выбрать самый высокий уровень за всю
// историю, а не тот, что оказался в последнем сообщении.
const ВЕС_УРОВНЯ = { low: 0, medium: 1, high: 2, critical: 3 };

// Секреты. Один секрет живёт через десятки сообщений и меняет статус —
// храним историю статусов и момент, когда каждый персонаж узнал.
function собратьСекреты(накоп, data, at) {
  const secrets = (data.memory && Array.isArray(data.memory.secrets)) ? data.memory.secrets : [];
  const занятые = new Set();
  for (const s of secrets) {
    // «nc» вместо текста — неразвёрнутый старый ход (летопись хранит разобранное как было).
    if (!s || /^\s*(?:nc|n\/c|no change|unchanged)\s*\.?\s*$/i.test(String(s.fact ?? ''))) continue;
    const key = ключФакта(s.fact);
    if (!key) continue;
    const основы = основыСлов(s.fact);
    let item = найтиПохожую(накоп, key, основы, занятые, at);
    if (!item) {
      item = { fact: текст(s.fact), firstFact: текст(s.fact), level: текст(s.level), firstSeen: at, lastSeen: at,
        statusHistory: [], knows: [], unaware: [], _знали: new Map(), _ключи: new Set(), _основы: [] };
      накоп.set(key, item);
    }
    занятые.add(item);
    запомнитьФормулировку(накоп, item, key, основы);
    item.lastSeen = at;
    // Уровень берём самый высокий за всё время, а не последний. Модель часто
    // опускает поле, и схема подставляет «medium» — последним значением такой
    // дефолт затирал настоящий «high», записанный в момент появления секрета.
    if (значимо(s.level)) {
      const новый = текст(s.level).toLowerCase();
      if (ВЕС_УРОВНЯ[новый] === undefined) { if (!item.level) item.level = новый; }
      else if ((ВЕС_УРОВНЯ[item.level] ?? -1) < ВЕС_УРОВНЯ[новый]) item.level = новый;
    }
    // Формулировка — свежая: архив показывает секрет на последний момент.
    // Первая остаётся в firstFact для истории.
    item.fact = текст(s.fact);

    const status = текст(s.status).toLowerCase() || 'unknown';
    const прошлый = item.statusHistory[item.statusHistory.length - 1];
    if (!прошлый || прошлый.status !== status) item.statusHistory.push({ status, at });

    for (const k of (Array.isArray(s.knows) ? s.knows : [])) {
      const имя = чистоеИмя(k && k.name);
      const kk = ключИмени(имя);
      if (!kk || /^(?:nc|n\/c|no change|unchanged)\.?$/i.test(String(имя).trim())) continue;
      const откуда = текст(k && k.source);
      const был = item._знали.get(kk);
      if (!был) {
        const запись = { name: имя, source: значимо(откуда) ? откуда : '', since: at };
        item._знали.set(kk, запись);
        item.knows.push(запись);
      } else if (!был.source && значимо(откуда)) был.source = откуда;
    }
    // «Не знают» — состояние на последний ход, а не история: список тает по
    // мере того, как секрет расходится.
    item.unaware = (Array.isArray(s.hidden) ? s.hidden : []).map(чистоеИмя).filter(n => n && !/^(?:nc|n\/c|no change|unchanged)\.?$/i.test(n));
  }
}

// Отношения. Пишем только смены тега: иначе на 300 сообщений выйдет 300
// одинаковых строк «влюблён».
// У игрока в HUD поля «Имя» обычно нет — тогда его имя из Таверны. Без этого
// отношения игрока к остальным в архив не попадали вовсе.
function собратьОтношения(накоп, data, at, игрок = '') {
  const персонажи = [];
  if (data.user && typeof data.user === 'object') персонажи.push(текст(data.user['Имя']) ? data.user : { ...data.user, 'Имя': игрок });
  if (Array.isArray(data.characters)) персонажи.push(...data.characters);

  for (const c of персонажи) {
    const субъект = чистоеИмя(c['Имя'] || c.N || c.name);
    if (!субъект) continue;
    const пары = parseRelationList(c['Отношения'] || c.Rel || '');
    if (!пары.length) continue;
    const sk = ключИмени(субъект);
    if (!sk) continue;
    let ветка = накоп.get(sk);
    if (!ветка) { ветка = { name: субъект, targets: new Map() }; накоп.set(sk, ветка); }
    for (const пара of пары) {
      const цель = чистоеИмя(пара.target);
      // Родство в начале отношения («отец, строгий») — то же, из чего строится
      // генеалогическое дерево. Родные — разные люди: запоминаем пару, а если
      // их имена сошлись в один ключ — проход повторится с раздельными ключами.
      const р = родствоИз(текст(пара.rel));
      if (р && !р.чей && РОДНЯ_ТИПЫ.has(р.тип) && цель) {
        родняПрохода.push([субъект, цель]);
        if (общийКлюч(субъект) === общийКлюч(цель) || namesLikelySame(субъект, цель)) {
          for (const и of [субъект, цель]) if (!раздельно.has(нормаИмени(и))) новыеРаздельные.add(нормаИмени(и));
        }
      }
      const tk = ключИмени(цель);
      if (!tk || tk === sk) continue;
      let линия = ветка.targets.get(tk);
      if (!линия) { линия = { name: цель, changes: [] }; ветка.targets.set(tk, линия); }
      const прошлый = линия.changes[линия.changes.length - 1];
      const rel = текст(пара.rel);
      if (!прошлый || прошлый.rel.toLowerCase() !== rel.toLowerCase()) линия.changes.push({ rel, at });
    }
  }
}

// Репутация (wd.rep): вся история числа каждой группы к каждому адресату —
// первое появление и каждый сдвиг, с причиной. В самом HUD «Как менялось»
// видно только за «Ходов назад», а здесь — за весь отрезок.
function собратьРепутацию(накоп, data, at, люди = []) {
  // Замки игрока (render/faction-locks.js) — как на экране.
  const строки = безЛюдей(подЗамками(data.world && Array.isArray(data.world.reputation) ? data.world.reputation : [], at), люди);
  for (const строка of строки) {
    const ф = разобратьФракцию(строка);
    if (!ф || ф.число === null) continue;
    const кто = чистоеИмя(ф.кто), к = чистоеИмя(ф.к);
    const k = текст(кто).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ') + '|' + (ключИмени(к) || текст(к).toLowerCase());
    let линия = накоп.get(k);
    if (!линия) { линия = { name: кто, target: к, firstSeen: at, start: ф.число, startWhy: ф.почему, changes: [] }; накоп.set(k, линия); }
    const было = линия.changes.length ? линия.changes[линия.changes.length - 1].to : линия.start;
    // Когда менялось последний раз — число, отношение или причина: порядок в архиве.
    const запись = [ф.число, ф.как, ф.почему].join('|').toLowerCase();
    if (линия.entry !== запись) { линия.entry = запись; линия.touched = at; }
    линия.now = ф.число; линия.attitude = ф.как; линия.lastSeen = at;
    if (было !== ф.число) линия.changes.push({ from: было, to: ф.число, why: ф.почему, attitude: ф.как, at });
  }
}

// Ружья Чехова — как секреты: одна нить живёт десятки ходов, и важно, когда
// она появилась, когда стала назревать и когда выстрелила.
function собратьРужья(накоп, data, at) {
  const ружья = (data.memory && Array.isArray(data.memory.guns)) ? data.memory.guns : [];
  const занятые = new Set();
  for (const строка of ружья) {
    const [завязка = '', кто = '', статус = ''] = String(строка).split('|').map(текст);
    const key = ключФакта(завязка);
    if (!key) continue;
    const основы = основыСлов(завязка);
    let item = найтиПохожую(накоп, key, основы, занятые, at);
    if (!item) {
      item = { setup: завязка, firstSetup: завязка, tiedTo: кто, firstSeen: at, lastSeen: at, statusHistory: [], _ключи: new Set(), _основы: [] };
      накоп.set(key, item);
    }
    занятые.add(item);
    запомнитьФормулировку(накоп, item, key, основы);
    item.lastSeen = at;
    // Формулировка и связь — свежие: нить на последний момент.
    item.setup = завязка;
    if (кто) item.tiedTo = кто.split(/\s*(?:,|\sи\s|\sand\s)\s*/).map(чистоеИмя).filter(Boolean).join(', ');
    const s = статусРужья(статус).ключ;
    const прошлый = item.statusHistory[item.statusHistory.length - 1];
    if (!прошлый || прошлый.status !== s) item.statusHistory.push({ status: s, at });
  }
}

// Хронология сцены: дата, время, место. Записываем только моменты смены —
// это и есть скелет сюжета.
// Место сцены. У сцены его нет — оно у каждого персонажа и подробное до
// метра («…особняк Фонарщиков, южный парк у пруда, на сиденье гольф-кара»).
// Берём, где игрок (иначе первый персонаж), и только начало адреса — два
// первых куска до запятой: иначе каждый ход был бы «новой локацией». Раньше
// архив читал scene['Место'] и всегда показывал «0 локаций».
function местоСцены(data) {
  const scene = data.scene && typeof data.scene === 'object' ? data.scene : {};
  const первый = Array.isArray(data.characters) && data.characters[0] ? data.characters[0]['Место'] : '';
  const полное = текст(scene['Место']) || текст(data.user ? data.user['Место'] : '') || текст(первый);
  if (!значимо(полное)) return '';
  return полное.split(/[,;(]/).map(ч => ч.trim()).filter(Boolean).slice(0, 2).join(', ');
}

// Флешбэк (story-time.js): ход прошлого — со своей датой и потоком. У
// настоящего и у каждого флешбэка своя «последняя дата» и «последнее место»:
// вернулись из 2019-го в тот же вечер — это не новая дата и не переезд.
// когда — { past, t, someday, label, stream } (у настоящего past: 0) или null.
function собратьСцену(состояние, data, at, когда = null) {
  const прошлое = когда && когда.past ? когда : null;
  const scene = data.scene && typeof data.scene === 'object' ? data.scene : {};
  const дата = текст(scene['Дата']);
  const время = текст(scene['Время']);
  const место = местоСцены(data);
  const поток = прошлое ? 'f' + прошлое.stream : 'n';
  const был = состояние.потоки[поток] || (состояние.потоки[поток] = { дата: '', место: '' });
  // У настоящего — t из story-time.js (год подставлен), по нему считаются дни.
  const метка = прошлое ? { past: 1, t: прошлое.t, someday: прошлое.someday, label: прошлое.label, stream: прошлое.stream } : (когда && Number.isFinite(когда.t) ? { t: когда.t } : {});

  if (значимо(дата) && дата !== был.дата) {
    состояние.dates.push({ date: дата, time: значимо(время) ? время : '', at, ...метка });
    был.дата = дата;
  }
  if (значимо(место) && !тоЖеМесто(место, был.место)) {
    состояние.locations.push({ place: место, at, ...метка });
  }
  if (значимо(место)) был.место = место;
}
// «Край причала в трёх с половиной метрах позади Мари» и «край причала в трёх
// метрах позади Мари» — одно место: то же начало адреса и почти те же слова.
function тоЖеМесто(а, б) {
  if (!а || !б) return false;
  if (а.toLowerCase() === б.toLowerCase()) return true;
  const [а1, ...а2] = а.split(',').map(x => x.trim().toLowerCase());
  const [б1, ...б2] = б.split(',').map(x => x.trim().toLowerCase());
  if (а1 !== б1) return false;
  // Подробное начало адреса (от двух слов) совпало — то же место: после
  // запятой модель часто пишет позу («на корточках перед рысью», «стоит
  // спиной к чаще»), а не другое место. «Брукфилд-Холл, комната 308» и
  // «…, комната 310» — одно слово в начале, их сравниваем дальше.
  if (а1.split(/\s+/).length >= 2 && а1.length >= 12) return true;
  const х = основыСлов(а2.join(' ')), у = основыСлов(б2.join(' '));
  if (!х.length || !у.length) return false;
  const A = new Set(х), B = new Set(у);
  let общих = 0;
  for (const w of A) if (B.has(w)) общих++;
  return общих / Math.min(A.size, B.size) >= ПОРОГ_ПОХОЖЕСТИ;
}

// Саундтрек: главы — подряд идущие ходы с одной и той же подборкой (пока
// сцена та же, ход получает копию прежней). Новая подборка — новая глава.
function собратьСаундтрек(главы, музыка, data, at) {
  if (!музыка) return;
  const подпись = JSON.stringify([музыка.label, (музыка.soundtrack || []).map(т => т.a + '|' + т.t), ((музыка.scene && музыка.scene.tracks) || []).map(т => т.a + '|' + т.t)]);
  const последняя = главы[главы.length - 1];
  if (последняя && последняя._подпись === подпись) { последняя.to = at; return; }
  const scene = data.scene && typeof data.scene === 'object' ? data.scene : {};
  главы.push({
    _подпись: подпись, from: at, to: at,
    date: значимо(scene['Дата']) ? текст(scene['Дата']) : '', place: местоСцены(data),
    label: музыка.label || '', why: музыка.why || '',
    soundtrack: музыка.soundtrack || [], scene: музыка.scene || null, phone: музыка.phone || null,
  });
}

// Настроения по персонажам — тоже только смены.
// Настроение живёт в трекере (me.md → memory.mood): игрок и главный
// персонаж. Раньше архив искал его у персонажей и не находил ни одного.
function имяГлавного(data) {
  try { const c = window.SillyTavern?.getContext?.(); if (c && c.name2) return имяБезПриставки(String(c.name2)); } catch (_) { /* нет Таверны */ }
  return текст(Array.isArray(data.characters) && data.characters[0] && data.characters[0]['Имя']);
}
function собратьНастроения(накоп, data, at) {
  const персонажи = [];
  if (data.user && typeof data.user === 'object') персонажи.push(data.user);
  if (Array.isArray(data.characters)) персонажи.push(...data.characters);
  const трекер = data.memory && data.memory.mood && typeof data.memory.mood === 'object' ? data.memory.mood : {};
  const сейчас = (x) => текст(x && (x.current ?? x.nw));
  if (значимо(сейчас(трекер.user))) персонажи.push({ 'Имя': текст(data.user && data.user['Имя']) || getSafeUserName(), 'Настроение': сейчас(трекер.user) });
  if (значимо(сейчас(трекер.char))) персонажи.push({ 'Имя': имяГлавного(data), 'Настроение': сейчас(трекер.char) });
  for (const c of персонажи) {
    const имя = чистоеИмя(c['Имя'] || c.N || c.name);
    const настроение = текст(c['Настроение'] || c.Md);
    if (!имя || !значимо(настроение)) continue;
    const k = ключИмени(имя);
    if (!k) continue;
    let линия = накоп.get(k);
    if (!линия) { линия = { name: имя, changes: [] }; накоп.set(k, линия); }
    const прошлый = линия.changes[линия.changes.length - 1];
    if (!прошлый || прошлый.mood.toLowerCase() !== настроение.toLowerCase()) линия.changes.push({ mood: настроение, at });
  }
}

// Беременности по ходам: у каждого человека — свои, одна за другой. Поле
// Беременность — строка кодов «wk: 6; due: 07.08.2027; fa: …; knw: …; lost: …».
const ПОЛЯ_БЕРЕМЕННОСТИ = {
  wk: 'неделя', 'неделя': 'неделя', due: 'роды', 'роды': 'роды', fa: 'отец', 'отец': 'отец',
  knw: 'знают', 'кто знает': 'знают', cnd: 'как', 'как проходит': 'как',
  lost: 'потеря', 'потеря': 'потеря', brn: 'родила', 'родила': 'родила',
  sy: 'симптомы', 'симптомы': 'симптомы', vis: 'визит', 'визит к врачу': 'визит',
};
export function меткиБеременности(v) {
  const о = {};
  for (const кусок of текст(v).split(';')) {
    const м = кусок.match(/^\s*([^:：]{1,20})[:：]\s*([\s\S]*)$/);
    if (!м) continue;
    const к = ПОЛЯ_БЕРЕМЕННОСТИ[м[1].trim().toLowerCase()];
    if (к && значимо(м[2])) о[к] = текст(м[2]);
  }
  const н = parseInt(String(о.неделя || '').replace(/[^\d]/g, ''), 10);
  о.неделя = Number.isFinite(н) && н > 0 && н <= 45 ? н : null;
  return о;
}
const ДЕНЬ_МС = 86400000;
// Роды и потери, отмеченные в чате (кнопкой или меткой, render/conception.js):
// модель часто и после выкидыша пишет прежний срок без «lost», и следующая
// беременность склеивалась с прошлой, а её исход ложился на обе.
function исходыЧата() {
  try { return историяБеременностей().filter(з => Number.isInteger(з.сообщение)); } catch (_) { return []; }
}
const исходЧей = (з, имя, игрок) => (з.кто === 'user' ? игрок : namesLikelySame(String(з.кто).replace(/^char:/, ''), имя));
function собратьБеременности(накоп, data, at, игрок, исходы = []) {
  const люди = [];
  if (data.user && typeof data.user === 'object') люди.push({ ...data.user, 'Имя': текст(data.user['Имя']) || игрок, __игрок: true });
  if (Array.isArray(data.characters)) люди.push(...data.characters);
  const дата = текст(data.scene && data.scene['Дата']);
  const датаMs = значимо(дата) ? parseSceneDate(дата) : null;
  for (const c of люди) {
    if (отмеченМужчиной(c?.__игрок ? 'user' : 'char:' + текст(c?.Имя || c?.N), c)) continue;
    const поле = c && c['Беременность'];
    if (!значимо(поле)) continue;
    const имя = чистоеИмя(c['Имя'] || c.N || c.name);
    const k = ключИмени(имя);
    if (!k) continue;
    const п = меткиБеременности(поле);
    if (!накоп.has(k)) накоп.set(k, []);
    const все = накоп.get(k);
    let эп = все[все.length - 1];
    const разрыв = эп && датаMs !== null && эп._датаMs !== null ? (датаMs - эп._датаMs) / ДЕНЬ_МС : 0;
    // Исход из записей чата между прошлым ходом этой беременности и этим.
    if (эп && !эп.outcome) {
      const з = исходы.find(з => !з._занят && исходЧей(з, имя, !!c.__игрок) && з.сообщение >= эп.from - 2 && з.сообщение < at);
      if (з) { з._занят = true; эп.outcome = { kind: з.вид === 'birth' ? 'birth' : 'loss', text: '', at: з.сообщение, date: '', record: true }; }
    }
    const упал = (на) => п.неделя !== null && эп.weekTo !== null && п.неделя < эп.weekTo - на;
    // Новая беременность: срок упал (после исхода — на неделю и больше, без
    // исхода — сильно: модель иногда путается на пару недель — или хоть
    // немного, но спустя три недели сюжета), или после исхода прошло больше
    // полутора месяцев сюжета.
    const новая = !эп
      || (эп.outcome && (упал(1) || разрыв > 45))
      || (!эп.outcome && (упал(4) || (упал(1) && разрыв > 21)));
    if (новая) {
      эп = { name: имя, player: !!c.__игрок, from: at, to: at, dateFrom: значимо(дата) ? дата : '', dateTo: '', weekFrom: п.неделя, weekTo: п.неделя,
        due: '', father: '', knows: '', state: '', symptoms: '', visit: '', course: [], outcome: null, _датаMs: датаMs };
      все.push(эп);
    }
    эп.to = at;
    if (значимо(дата)) { эп.dateTo = дата; эп._датаMs = датаMs; if (!эп.dateFrom) эп.dateFrom = дата; }
    if (п.неделя !== null) { эп.weekTo = п.неделя; if (эп.weekFrom === null) эп.weekFrom = п.неделя; }
    if (п.роды) эп.due = п.роды;
    if (п.отец) эп.father = чистоеИмя(п.отец);
    if (п.знают) эп.knows = п.знают;
    // Как проходит — история: «угроза прерывания», «тонус», «стабильно». Пишем смены.
    if (п.как && п.как !== эп.state) { эп.course.push({ text: п.как, at }); if (эп.course.length > 15) эп.course.shift(); }
    if (п.как) эп.state = п.как;
    if (п.симптомы) эп.symptoms = п.симптомы;
    if (п.визит) эп.visit = п.визит;
    if (!эп.outcome && (п.потеря || п.родила)) эп.outcome = { kind: п.родила ? 'birth' : 'loss', text: п.родила || п.потеря, at, date: значимо(дата) ? дата : '' };
  }
}

// Сколько дней прошло в сюжете. Даты в HUD пишет модель, формат гуляет:
// «16.01.2025», «2025-03-15», «16 января». Разбираем что можем, остальное
// честно считаем неизвестным — выдумывать длину сюжета нельзя.
const МЕСЯЦЫ = ['январ', 'феврал', 'март', 'апрел', 'мая|май', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'];
export function parseSceneDate(raw) {
  const s = текст(raw).toLowerCase().replace(/[ё]/g, 'е');
  if (!s) return null;
  // Месяц 1–12, день 1–31: «17-18.10.2024» читалось как 17.18.2010 (месяц
  // 18 перетекал в 2011 год), «10/17/2024» — как месяц 17. Берём первое
  // совпадение, похожее на дату; американский порядок узнаём по дню > 12.
  const годный = (y, mo, d) => (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 ? Date.UTC(y, mo - 1, d) : null);
  for (const m of s.matchAll(/(?<![\d.])(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?!\d)/g)) {
    const r = годный(+m[1], +m[2], +m[3]);
    if (r !== null) return r;
  }
  for (const m of s.matchAll(/(?<!\d)(?=(\d{1,2})[-./](\d{1,2})[-./](\d{4}|\d{2}(?!\d)))/g)) {
    const y = +m[3] < 100 ? 2000 + +m[3] : +m[3];
    let d = +m[1], mo = +m[2];
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    const r = годный(y, mo, d);
    if (r !== null) return r;
  }
  // «17 окт. 2024», «3 день, 15 марта 2025»: первая пара «число + месяц».
  for (const m of s.matchAll(/(\d{1,2})\s+([а-я]{3,})\.?(?:\s+(\d{4}))?/g)) {
    const i = МЕСЯЦЫ.findIndex(x => x.split('|').some(к => m[2].startsWith(к) || (m[2].length <= 4 && к.startsWith(m[2]))));
    if (i >= 0 && +m[1] >= 1 && +m[1] <= 31) return Date.UTC(m[3] ? +m[3] : 2000, i, +m[1]);
  }
  // По-английски: «17 October 2024», «October 17th, 2024».
  const m = s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([a-z]{3,})\.?,?(?:\s+(\d{4}))?/) || s.match(/([a-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?!\d)(?:,?\s+(\d{4}))?/);
  if (m) {
    const [д, слово] = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
    const i = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].findIndex(x => слово.startsWith(x));
    if (i >= 0 && +д >= 1 && +д <= 31) return Date.UTC(m[3] ? +m[3] : 2000, i, +д);
  }
  return null;
}

// --- Главная функция ---------------------------------------------------------

/**
 * Считает сводку по диапазону сообщений [startIndex, endIndex] включительно.
 * Обработка идёт кусками, чтобы длинный чат не вешал вкладку: между кусками
 * отдаём управление браузеру и сообщаем прогресс.
 */
// Уступить время браузеру между кусками разбора.
function передышка() {
  return new Promise(готово => {
    // Ждать до 60 мс после каждого куска — две трети времени анализа. Очередь сообщений
    // отдаёт ход прокрутке и вводу и возвращается сразу.
    if (typeof MessageChannel !== 'function') { setTimeout(готово, 0); return; }
    const к = new MessageChannel();
    к.port1.onmessage = () => { к.port1.close(); готово(); };
    к.port2.postMessage(0);
  });
}

// Родных тёзок разбор HUD (relations-graph.js) знает только на время анализа:
// снимаем и при отмене, и при ошибке.
export async function analyzeChat(startIndex, endIndex, options = {}) {
  задатьРодныхТёзок(options._раздельно instanceof Set ? options._раздельно : null);
  try { return await разборЧата(startIndex, endIndex, options); }
  finally { задатьРодныхТёзок(null); }
}
async function разборЧата(startIndex, endIndex, options = {}) {
  const chat = getChatMessages();
  const total = chat.length;
  let from = Math.max(0, Math.min(total - 1, Math.floor(Number(startIndex) || 0)));
  let to = Math.max(0, Math.min(total - 1, Math.floor(Number(endIndex))));
  if (Number.isNaN(to)) to = total - 1;
  if (to < from) [from, to] = [to, from];
  // Родные тёзки: набор с прошлого прохода (повтор ниже) или пустой.
  раздельно = options._раздельно instanceof Set ? options._раздельно : new Set();
  родняПрохода = [];
  новыеРаздельные = new Set();

  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const shouldStop = typeof options.shouldStop === 'function' ? options.shouldStop : () => false;
  // Не дольше 40 мс без передышки; кусок в 100 сообщений — потолок для
  // прогресса на коротких сообщениях.
  const КУСОК = 100, КУСОК_МС = 40;

  const секреты = new Map();
  const отношения = new Map();
  const настроения = new Map();
  const сцена = { dates: [], locations: [], потоки: {} };
  // Время хода по story-time.js: флешбэк — прошлое до настоящего. Ход
  // летописи (дробный номер) — по ближайшему ходу до места вставки.
  // Ход летописи (дробный номер, в чате его нет) — по своей дате: прошлое,
  // если отстаёт от «сейчас» на этом месте больше порога story-time.js.
  // «Сейчас» — дальше всего, куда дошло настоящее до этого места.
  let сейчасАрхива = null, сГодомАрхива = false;
  // Свои потоки у прошлого, что архив узнал сам (летопись, дата из <time>):
  // новый — каждый раз, когда перед ним было настоящее.
  let своихПотоков = 0, своёПрошлое = false;
  const настоящее = (t, дата) => {
    своёПрошлое = false;
    if (t !== null) { сейчасАрхива = Math.max(сейчасАрхива ?? t, t); if (/\d{4}/.test(дата)) сГодомАрхива = true; }
    return { past: 0, t };
  };
  const времяАрхива = (at, data = null) => {
    try {
      const в = времяХода(at, chat);
      // Своя запись в карте времени есть только у сообщения с HUD. Ход летописи
      // (дробный номер), сообщение с вычищенным HUD и дата из тега <time> —
      // по своей дате, а не по соседу: иначе 21.01 после флешбэка в 2019-й
      // унаследовал бы его «прошлое».
      const точно = Number.isInteger(at) ? (картаВремени(chat)[at] || null) : null;
      const sc = data && data.scene && typeof data.scene === 'object' ? data.scene : null;
      if (!точно && sc) {
        const дата = текст(sc['Дата']);
        const опора = Math.max(Number.isFinite(в && в.сейчас) ? в.сейчас : -Infinity, Number.isFinite(сейчасАрхива) ? сейчасАрхива : -Infinity);
        const сейчас = Number.isFinite(опора) ? опора : null;
        const д = датаХода(дата, текст(sc['Время']), сейчас);
        // «Пять лет назад» при настоящем без года — не год 1995, а «когда-то»
        // (то же правило, что в story-time.js).
        const t = Number.isFinite(д.t) && !(д.назад && !сГодомАрхива) ? д.t : null;
        const когдаТо = д.когдаТо || (!!д.назад && t === null);
        if (когдаТо || (t !== null && сейчас !== null && t < сейчас - ПОРОГ_ПРОШЛОГО)) {
          if (!своёПрошлое) { своихПотоков++; своёПрошлое = true; }
          return { past: 1, t, someday: t === null ? 1 : 0, label: подписьПрошлого({ прошлое: true, t, когдаТо, назад: д.назад }), stream: 1000 + своихПотоков };
        }
        return настоящее(t, дата);
      }
      const ход = точно || в;
      if (!ход) return null;
      const t = Number.isFinite(ход.t) ? ход.t : null;
      if (!ход.прошлое) return настоящее(t, текст(sc && sc['Дата']) || String(ход.дата || ''));
      своёПрошлое = false;
      return { past: 1, t, someday: ход.когдаТо ? 1 : 0, label: подписьПрошлого(ход), stream: ход.поток || 1 };
    } catch (_) { return null; }
  };
  const персонажи = new Map();
  const погода = new Map();
  const ружья = new Map();
  const репутация = new Map();
  const роста = new Map();
  const саундтрек = [];
  const беременности = new Map();
  const исходыБеременностей = исходыЧата();
  // Дата и время каждого хода: архив пишет их рядом с номером. Ход без даты
  // берёт день прошлого хода — сцена идёт дальше, пока модель не сменит дату.
  const моменты = {};
  let деньСцены = '';
  const отметить = (at, scene) => {
    const д = текст(scene && scene['Дата']), t = текст(scene && scene['Время']);
    if (значимо(д)) деньСцены = д;
    if (деньСцены || значимо(t)) моменты[at] = { date: деньСцены, time: значимо(t) ? t : '' };
  };
  const игрок = getSafeUserName();
  // Календарь настроения, атлас мест, карта отношений (history-maps.js).
  const карты = создатьКарты({ раздельно });
  const кривые = сборщикКривых();

  // Дашборд считает все сообщения, а не только с HUD, — в этом же проходе.
  // «HUD отдельным запросом» включён — первый HUD ответа тоже запрос (подсчёт генераций).
  const дашборд = createDashboard({ userName: getSafeUserName(), hudSeparate: !!(settings && settings.hudSeparate && !settings.autoInject) });
  // Блоки выгруженных ходов (offload.js) — из файла, до прохода. Не
  // загрузились — эти ходы возьмём из летописи, как у вычищенного чата.
  try { await подгрузитьЧат(chat); } catch (_) { /* летопись подстрахует */ }

  // Летопись (chronicle.js): выжимки HUD, которые остались после чистки
  // сообщений. HUD в сообщении есть — он и главный, и пополняет летопись; нет —
  // берём выжимку из летописи; нет и её — хотя бы дату из тега <time>.
  let летопись = new Map();
  try { летопись = await летописьЧата(); } catch (_) { /* без летописи — как раньше */ }
  const вЛетопись = new Map();

  let сОбработанным = 0;
  let битых = 0;
  let изЛетописи = 0;
  let датИзТегов = 0;
  let внеЧата = 0;

  // Имена людей за весь отрезок: персонаж среди фракций в архив не идёт.
  const людиАрхива = new Map(людиHUD([], [игрок]).map(л => [л.join(' '), л]));
  const учестьХод = (data, i, музыка = null) => {
    сОбработанным++;
    for (const л of людиHUD([data])) людиАрхива.set(л.join(' '), л);
    отметить(i, data.scene);
    собратьСаундтрек(саундтрек, музыка, data, i);
    собратьСекреты(секреты, data, i);
    собратьОтношения(отношения, data, i, игрок);
    const прошлое = времяАрхива(i, data);
    собратьСцену(сцена, data, i, прошлое);
    собратьНастроения(настроения, data, i);
    собратьРужья(ружья, data, i);
    собратьРепутацию(репутация, data, i, [...людиАрхива.values()]);
    собратьБеременности(беременности, data, i, игрок, исходыБеременностей);
    карты.учесть(data, i, деньСцены);
    кривые.учесть(data, i, прошлое);
    const детская = Array.isArray(data.babies) ? data.babies : [], датаСцены = (data.scene || {})['Дата'], деньХода = сГодом(датаСцены) ? parseSceneDate(датаСцены) : null;
    for (const c of [data.user, ...(Array.isArray(data.characters) ? data.characters : []), ...детская]) {
      if (!c || typeof c !== 'object') continue;
      const имя = значимо(c['Имя']) ? чистоеИмя(c['Имя']) : c === data.user ? игрок : '';
      if (имя) учестьРост(роста, ключИмени(имя), { имя, внешность: обликСРостом(c), тело: flattenFieldValue(c['Тело']), at: i, игрок: c === data.user, прошлое: !!(прошлое && прошлое.past),
        возраст: flattenFieldValue(c['Возраст']), день: деньХода, пол: полРебёнка(c, flattenFieldValue), малыш: детская.includes(c), питомец: этоПитомец(c) });
    }

    const имена = [];
    if (data.user && значимо(data.user['Имя'])) имена.push(чистоеИмя(data.user['Имя']));
    if (Array.isArray(data.characters)) for (const c of data.characters) {
      if (значимо(c['Имя'])) имена.push(чистоеИмя(c['Имя']));
    }
    for (const имя of имена) {
      const k = ключИмени(имя);
      if (k && !персонажи.has(k)) персонажи.set(k, { name: имя, firstSeen: i });
    }
    // Погода — по видам, как значок в шапке карточки: модель каждый ход пишет
    // её своими словами с местом и градусами, и «самая частая погода» была
    // списком неповторимых фраз по разу-два.
    const w = текст(data.scene && data.scene['Погода']);
    if (значимо(w)) {
      // Значок шапки без примет показывает «ясно»; здесь «ясно» — только когда
      // так и написано, иначе «4°C, сырой холод над городом» считался бы ясным днём.
      const найдено = видПогоды(w);
      const вид = найдено === 'weather-clear' && !ЯСНО.test(w) ? 'другое' : (ВИДЫ_ПОГОДЫ[найдено] || 'другое');
      const было = погода.get(вид) || { n: 0, пример: w };
      было.n++;
      погода.set(вид, было);
    }
  };

  // Ходы летописи, которых среди сообщений чата нет: старый чат был длиннее,
  // часть сообщений при чистке удалили, или к своей добавлена летопись
  // другого чата. Они тоже сюжет — встают на своё место по порядку летописи,
  // перед первым сообщением чата, что идёт в ней после них. Номер у такого
  // хода дробный (до #i), к сообщению он не ведёт. Дубли не считаем: тот же
  // ключ — это то же сообщение; та же дата, время и место — тот же ход копии,
  // у которой сменились ключи.
  const ключиЧата = new Set(chat.map((m, k) => ключСообщения(m, k)));
  const подписьХода = (в) => {
    const sc = в && в.scene || {};
    const д = текст(sc['Дата']), t = текст(sc['Время']);
    return значимо(д) && значимо(t) ? (д + '|' + t + '|' + местоСцены(в)).toLowerCase() : '';
  };
  const подписиЧата = new Set();
  const порядокЛетописи = new Map();
  const лишние = [];
  [...летопись.keys()].forEach((к, поз) => {
    порядокЛетописи.set(к, поз);
    if (ключиЧата.has(к)) { const п = подписьХода(летопись.get(к)); if (п) подписиЧата.add(п); }
    else лишние.push({ поз, к });
  });
  // Прежние версии ответов, которые в чате уже заменены. Ключ летописи — время
  // отправки, а свайп и перегенерация дают ответу новое: старая версия
  // остаётся в летописи без сообщения и вставала бы лишним ходом с событиями,
  // которых в сюжете нет. Такой ход узнаём по свайпам сообщения или по
  // времени: записан после #k-1, но раньше ответа #k — это прежний #k.
  // Ходы до начала чата (вычищенное начало, летопись старого чата) и после
  // его конца это правило не трогает.
  const удалены = удалённыеЧата();
  const свайпыЧата = new Set();
  for (const m of chat) for (const и of (m && Array.isArray(m.swipe_info) ? m.swipe_info : [])) if (и && и.send_date) свайпыЧата.add(String(и.send_date).trim());
  const времена = chat.map(m => времяОтправки(m && m.send_date));
  const заменён = (к) => {
    if (свайпыЧата.has(к)) return true;
    const T = времяОтправки(к);
    if (T === null) return false;
    const k = времена.findIndex(t => t !== null && t > T);
    return k > 0 && !chat[k].is_user && времена[k - 1] !== null && времена[k - 1] < T;
  };
  // Момент хода в минутах сюжета: дата и время из HUD.
  const моментХода = (в) => {
    const sc = в && в.scene || {};
    const д = значимо(sc['Дата']) ? parseSceneDate(sc['Дата']) : null;
    const м = текст(sc['Время']).match(/(\d{1,2})[:.](\d{2})/);
    return д === null || !м ? null : д / 60000 + (+м[1]) * 60 + (+м[2]);
  };
  let следующийЛишний = 0;
  // следующий — HUD сообщения, перед которым встают ходы: ход летописи, что по
  // сюжету не раньше него, стоять перед ним не может — это его же прежняя
  // версия (перегенерировали и ответ, и реплику игрока перед ним).
  const вставитьЛишние = (доПозиции, at, учесть, следующий = null) => {
    const потом = моментХода(следующий);
    while (следующийЛишний < лишние.length && лишние[следующийЛишний].поз < доПозиции) {
      const { к } = лишние[следующийЛишний++];
      // Удалённый игроком ход (chronicle-store.js) — не «вычищенный»: его нет в сюжете.
      if (!учесть || заменён(к) || удалены.has(к)) continue;
      const в = летопись.get(к);
      const сейчас = моментХода(в);
      if (потом !== null && сейчас !== null && сейчас >= потом) continue;
      const п = подписьХода(в);
      if (п && подписиЧата.has(п)) continue;
      if (п) подписиЧата.add(п);
      внеЧата++;
      учестьХод(в, at, в.music || null);
    }
  };

  // Передышка — по времени, а не через каждые N сообщений: ответы бывают по
  // сто тысяч знаков, и 25 таких держали вкладку ~200 мс, а 25 коротких
  // отдавали управление зря.
  let отдыхали = performance.now();
  for (let i = from; i <= to; i++) {
    if (i > from && (performance.now() - отдыхали > КУСОК_МС || (i - from) % КУСОК === 0)) {
      if (onProgress) onProgress(i - from, to - from + 1);
      await передышка();
      отдыхали = performance.now();
      if (shouldStop()) return null;
    }
    const raw = развернутьHUD(текст(chat[i] && (chat[i].mes ?? '')));
    const блок = raw ? extractHudBlock(raw) : '';
    const естьHud = !!блок;
    let data = естьHud ? разобрать(chat[i], блок) : null;
    const ключ = ключСообщения(chat[i], i);
    // Ходы летописи вне чата — перед этим сообщением, если оно в ней есть. До
    // начала отрезка («последние 50») их не берём: они раньше него.
    if (порядокЛетописи.has(ключ)) вставитьЛишние(порядокЛетописи.get(ключ), i - 0.5, i > from || from === 0, data || летопись.get(ключ));
    // Музыка хода: из самого сообщения, а у вычищенного — из летописи.
    let музыка = музыкаДляЛетописи(музыкаХода(chat[i]));
    if (data) { const в = выжимкаHUD(data, музыка); if (в) вЛетопись.set(ключ, в); }
    else if (chat[i] && !chat[i].is_user && летопись.has(ключ)) { data = летопись.get(ключ); изЛетописи++; }
    if (!музыка && data && data.music) музыка = data.music;
    дашборд.add(chat[i], data, i);
    if (!data) {
      if (естьHud) битых++;
      else if (chat[i] && !chat[i].is_user) {
        const д = датаИзТегов(raw);
        if (д) { const сТега = { scene: { 'Дата': д.дата, 'Время': д.время } }; собратьСцену(сцена, сТега, i, времяАрхива(i, сТега)); отметить(i, { 'Дата': д.дата, 'Время': д.время }); датИзТегов++; }
      }
      continue;
    }
    учестьХод(data, i, музыка);
  }
  // Хвост летописи после последнего сообщения — если отрезок до конца чата.
  вставитьЛишние(Infinity, to + 0.5, to === total - 1);
  if (onProgress) onProgress(to - from + 1, to - from + 1);
  if (вЛетопись.size) дописатьВЛетопись(вЛетопись).catch(() => {});

  // Длительность сюжета: считаем по разобранным датам. Если разобрать не
  // удалось ни одной — так и пишем, вместо выдуманного числа.
  // Флешбэк длительность не раздувает: дни — по датам настоящего, годы
  // прошлого — отдельной строкой («плюс флешбэки: 2019»).
  // По t из story-time.js: «16 марта» без года — тот же год, что и у соседей, а не 2000-й.
  // Календарные дни: у t есть время суток, «18.10 22:18 → 31.10 08:45» — 14 дней, а не 13.
  const метки = сцена.dates.filter(d => !d.past).map(d => (Number.isFinite(d.t) ? Math.floor(d.t / 864e5) * 864e5 : parseSceneDate(d.date))).filter(v => v !== null);
  // Годы — только у флешбэков раньше начала настоящего: вчерашний вечер в
  // том же году отдельной строкой не нужен.
  const началоНастоящего = метки.length ? Math.min(...метки) : null;
  const годыПрошлого = [...new Set(сцена.dates.filter(d => d.past && Number.isFinite(d.t) && (началоНастоящего === null || d.t < началоНастоящего)).map(d => new Date(d.t).getUTCFullYear()))].sort((а, б) => а - б);
  const флешбэков = new Set(сцена.dates.filter(d => d.past).map(d => d.stream)).size;
  const дней = метки.length >= 2
    ? Math.round((Math.max(...метки) - Math.min(...метки)) / 86400000) + 1
    : (метки.length === 1 ? 1 : null);

  const секретыМассив = [...секреты.values()].map(s => {
    delete s._знали; delete s._ключи; delete s._основы;
    return s;
  }).sort((a, b) => a.firstSeen - b.firstSeen);

  const ружьяМассив = [...ружья.values()].map(g => { delete g._ключи; delete g._основы; return g; }).sort((a, b) => a.firstSeen - b.firstSeen);
  const беременностиМассив = [...беременности.values()].flat().map(э => { delete э._датаMs; return э; }).sort((a, b) => a.from - b.from);
  for (const г of саундтрек) delete г._подпись;
  const всехТреков = new Set(саундтрек.flatMap(г => [...г.soundtrack, ...((г.scene && г.scene.tracks) || [])].map(т => (т.a + '|' + т.t).toLowerCase())));

  const отношенияОбъект = {};
  let пар = 0;
  for (const ветка of отношения.values()) {
    const цели = {};
    for (const линия of ветка.targets.values()) { цели[линия.name] = линия.changes; пар++; }
    отношенияОбъект[ветка.name] = цели;
  }

  const настроенияМассив = [...настроения.values()].sort((a, b) => b.changes.length - a.changes.length);
  const сменНастроения = настроенияМассив.reduce((n, x) => n + Math.max(0, x.changes.length - 1), 0);

  const отчёт = {
    version: ВЕРСИЯ_ОТЧЁТА,
    range: { from, to, chatLength: total },
    generatedAt: new Date().toISOString(),
    moments: моменты,
    pregnancies: беременностиМассив,
    secrets: секретыМассив,
    relations: отношенияОбъект,
    dates: сцена.dates,
    locations: сцена.locations,
    moods: настроенияМассив,
    // Кто есть в чате и какого роста (heights.js).
    heights: ростаИтог(роста),
    dashboard: дашборд.finish(),
    guns: ружьяМассив,
    reputation: [...репутация.values()].filter(л => !этоЧеловек(л.name, [...людиАрхива.values()])).sort((a, b) => a.firstSeen - b.firstSeen),
    soundtrack: саундтрек,
    maps: карты.итог(),
    // Кривые доверия основных пар (trust-curves.js).
    trustCurves: кривые.итог(),
    trustKey: ключКривых(),
    stats: {
      totalMessages: to - from + 1,
      withHud: сОбработанным,
      // Из них — по летописи (HUD из сообщения вычищен), и ходов, где дата
      // взята только из тега <time>.
      fromChronicle: изЛетописи,
      // Ходы летописи, которых в этом чате нет совсем (без дублей).
      chronicleOnly: внеЧата,
      datesFromTags: датИзТегов,
      brokenHud: битых,
      uniqueCharacters: персонажи.size,
      characters: [...персонажи.values()].map(x => x.name),
      locationChanges: Math.max(0, сцена.locations.length - 1),
      uniqueLocations: new Set(сцена.locations.map(l => l.place.toLowerCase())).size,
      moodChanges: сменНастроения,
      dateChanges: Math.max(0, сцена.dates.length - 1),
      storyDays: дней,
      flashbackYears: годыПрошлого,
      flashbacks: флешбэков,
      secretsTotal: секретыМассив.length,
      secretsRevealedToSomeone: секретыМассив.filter(s => s.knows.length).length,
      relationPairs: пар,
      gunsTotal: ружьяМассив.length,
      soundtrackChapters: саундтрек.length,
      soundtrackTracks: всехТреков.size,
      gunsFired: ружьяМассив.filter(g => g.statusHistory.some(h => h.status === 'fired')).length,
      weather: [...погода.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, v]) => ({ kind: k, times: v.n, example: v.пример })),
    },
  };
  // Один человек — одним именем во всех вкладках (archive-names.js).
  let главный = '';
  try { главный = String(window.SillyTavern?.getContext?.()?.name2 || ''); } catch (_) { /* нет Таверны */ }
  // Родные тёзки нашлись, когда их записи уже слились под одним ключом, —
  // один повтор с раздельными ключами с самого начала. Бывает редко: отец и
  // сын с одним именем, записанным по-разному.
  if (новыеРаздельные.size && !options._повтор) {
    return analyzeChat(startIndex, endIndex, { ...options, _раздельно: new Set([...раздельно, ...новыеРаздельные]), _повтор: true });
  }
  return единыеИмена(отчёт, { главный, родня: родняПрохода });
}

// --- Кэш ---------------------------------------------------------------------
//
// Разбор трёхсот сообщений — это триста запусков JSON-парсера, и на слабой
// машине это ощутимо. Результат кладём в localStorage под ключ чата и
// диапазона. Подпись хранит длину чата и хвост последнего сообщения: если
// в чат дописали или откатили ход, кэш признаётся устаревшим.

const ПРЕФИКС = 'hud_archive_';

export function chatSignature() {
  const chat = getChatMessages();
  const last = текст(chat.length ? (chat[chat.length - 1].mes || '') : '');
  // Пополнилась летопись (HUD вычищенных сообщений) — прошлый отчёт устарел.
  const летопись = летописьЕсли();
  return chat.length + ':' + last.length + ':' + last.slice(-40).replace(/\s+/g, ' ') + ':' + (летопись ? летопись.size : 0) + ':' + меткаУдалённых() + ':' + полДляМодели();
}

function ключКэша(from, to) {
  let id = '';
  try {
    const ctx = window.SillyTavern && window.SillyTavern.getContext && window.SillyTavern.getContext();
    id = текст(ctx && (ctx.chatId || ctx.getCurrentChatId && ctx.getCurrentChatId()));
  } catch (_) {}
  if (!id) {
    // Запасной ключ: номер и имя карточки. Берём из getContext() — глобальных
    // window.this_chid и window.characters в текущем SillyTavern нет.
    let номер, имя;
    try {
      const ctx = window.SillyTavern && window.SillyTavern.getContext && window.SillyTavern.getContext();
      номер = ctx && ctx.characterId !== undefined ? ctx.characterId : window.this_chid;
      const список = ctx && Array.isArray(ctx.characters) ? ctx.characters : window.characters;
      имя = список && номер !== undefined && список[номер] && список[номер].name;
    } catch (_) {}
    id = текст(номер) + '/' + текст(имя);
  }
  return ПРЕФИКС + id + '_' + from + '_' + to;
}

// Отчёт старого устройства (без дат у ходов, с дублями секретов) считаем
// устаревшим: пересчёт быстрее, чем объяснять, почему в нём другое.
// 3: беременности делятся по исходам из записей чата.
// 5: генерации по дням (dashboard.activity); 6: серии и детали дня.
// 7: прежние версии ответов из летописи (свайпы, перегенерации) — не ходы.
// 8: где кто живёт — дома по жилищу и ночам сюжета, переезды, ночёвки в гостях.
// 9: история репутации фракций (reputation).
// 10: кривые доверия основных пар (trustCurves).
// 11: флешбэки (story-time.js): даты и места прошлого с пометкой, дни по настоящему.
// 12: единые имена (archive-names.js), отношения игрока, погода по видам.
// 13: рост людей (heights). 14: и детей. 15: возраст — у всех, не только у детей. 16: флешбэки отмечены.
export const ВЕРСИЯ_ОТЧЁТА = 16;
export async function readCache(from, to) {
  const payload = await readEntry(ключКэша(from, to));
  if (!payload || !payload.report) return null;
  payload.stale = payload.signature !== chatSignature() || payload.report.version !== ВЕРСИЯ_ОТЧЁТА
    // Ступени, темп, замки и журнал доверия сменились — кривые уже не те.
    || (payload.report.trustKey !== undefined && payload.report.trustKey !== ключКривых());
  return payload;
}

export async function writeCache(from, to, report) {
  // Не поместилось — не повод ронять анализ: отчёт уже готов и показан,
  // кэш здесь только ускоряет повтор.
  return writeEntry(ключКэша(from, to), {
    signature: chatSignature(), savedAt: new Date().toISOString(), report,
  });
}

// Чистка архива целиком — и в IndexedDB, и в том, что осталось от
// localStorage у прошлых версий.
export function clearCache() { return clearAll(); }

// Сколько места занято архивом. Нужно кнопке очистки в настройках.
export function cacheUsage() { return usage(); }
