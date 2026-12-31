// hud-manager/player-edits.js
//
// Правка игрока главнее расчёта HUD. Окно ✎ (index.js → открытьПравкуПути)
// пишет новое значение прямо в текст хода и помечает его в
// message.extra.tavernosHudEdits[свайп][путь] = { было, стало, когда, кто, код }.
// Отсюда любой блок узнаёт, что это поле на этом ходу поправил игрок, а не
// написала модель: тогда якоря, кубики, потолки роста и «модель ошиблась /
// откатила» уступают его тексту, а модели не говорят прежнее значение HUD.
//
// Метка живёт на самом сообщении и его свайпе: удалили ход — правки нет,
// листнули на другой вариант ответа — у него своих правок нет, вернули «↶» —
// метка снимается (index.js). Хранить номера ходов отдельно не нужно.
//
// кто: 'user' / '@user' — игрок, 'char:Имя' или просто имя — человек из cs;
// код: поле человека ('Prg', 'Bs'…) или путь раздела корня ('sc.Dt').

import { namesLikelySame } from './names.js?v=23.91.39-species.1';

const КЛЮЧ = 'tavernosHudEdits';
export const ИГРОК = '@user';
const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function чатST() {
  try { const c = window.SillyTavern?.getContext?.(); return c && Array.isArray(c.chat) ? c.chat : null; } catch (_) { return null; }
}
const свайпСообщения = (м) => (Number.isInteger(м && м.swipe_id) ? м.swipe_id : 0);

// Разбор HUD хода в коды — его даёт index.js (задатьРазборХода): тот же, что
// у окна ✎. Без него (тесты, пример) запись считается живой, как раньше.
let разборХода = null;
const кэшРазбора = new WeakMap();
export function задатьРазборХода(f) { разборХода = typeof f === 'function' ? f : null; }
const текстХода = (м) => { const с = Array.isArray(м && м.swipes) ? м.swipes[свайпСообщения(м)] : undefined; return typeof с === 'string' ? с : String((м && м.mes) || ''); };
function hudХода(м) {
  if (!разборХода || !м || typeof м !== 'object') return undefined;
  const текст = текстХода(м);
  const был = кэшРазбора.get(м);
  if (был && был.текст === текст) return был.hud;
  let hud = null;
  try { hud = разборХода(м); } catch (_) { hud = null; }
  // HUD хода выгружен, а файл ещё не прочитан: судить не по чему, запись жива.
  if (hud === undefined) return undefined;
  hud = hud || null;
  кэшРазбора.set(м, { текст, hud });
  return hud;
}
const поПути = (o, путь) => { let у = o; for (const к of путь) { if (у === null || typeof у !== 'object') return undefined; у = у[к]; } return у; };
const ПУСТО_JSON = /^(?:null|""|"\s*"|"(?:empty|none|null|нет|пусто|—|-)")$/i;
/**
 * Запись ещё про этот текст: в поле стоит то, что вписал игрок. Перегенерировали
 * HUD, поправили сообщение руками, после удаления свайпа номера съехали — в
 * поле уже другое, и правка игрока больше не указ (как и «↶» в index.js).
 */
function записьВСиле(м, путь, з) {
  const hud = hudХода(м);
  if (hud === undefined) return true;
  if (!hud) return false;
  let п;
  try { п = JSON.parse(путь); } catch (_) { return true; }
  if (!Array.isArray(п)) return true;
  // В cs на этом месте уже другой человек (перегенерация сменила порядок).
  if (п[0] === 'cs' && Number.isInteger(п[1]) && з && з.кто) {
    const люди = Array.isArray(hud.cs) ? hud.cs : объект(hud.cs) ? [hud.cs] : [];
    const имя = String((люди[п[1]] || {}).N || '').trim();
    if (!имя) return false;
    if (!точно(имя, з.кто) && (люди.some(ч => ч && точно(String(ч.N || '').trim(), з.кто)) || !namesLikelySame(имя, з.кто))) return false;
  }
  const сейчас = JSON.stringify(поПути(hud, п) ?? null);
  const стало = String(з && з.стало);
  return сейчас === стало || (ПУСТО_JSON.test(сейчас) && ПУСТО_JSON.test(стало));
}

/** Правки нынешнего свайпа сообщения (только чтение): { путь: запись } или null. */
export function правкиСвайпа(м) {
  const все = м && объект(м.extra) && объект(м.extra[КЛЮЧ]) ? м.extra[КЛЮЧ] : null;
  const п = все && все[String(свайпСообщения(м))];
  if (!объект(п) || !Object.keys(п).length) return null;
  // Только записи, которые ещё про этот текст хода.
  let живые = null;
  for (const [путь, з] of Object.entries(п)) {
    if (записьВСиле(м, путь, з)) continue;
    живые ||= { ...п };
    delete живые[путь];
  }
  if (!живые) return п;
  return Object.keys(живые).length ? живые : null;
}

const ктоКак = (кто) => {
  const s = String(кто ?? '').trim();
  return s === 'user' || s === ИГРОК ? ИГРОК : s.replace(/^char:/, '');
};
const тотЖе = (а, б) => а === б || (а !== ИГРОК && б !== ИГРОК && !!а && !!б && namesLikelySame(а, б));
const точно = (а, б) => а === б || (!!а && !!б && а.toLowerCase() === б.toLowerCase());
// Похожее имя («Стас» / «Стася») годится, только если в этом ходу нет человека
// ровно с искомым именем: иначе правка Стаси досталась бы Стасю.
function совпалЧеловек(м, записанный, искомый) {
  if (точно(записанный, искомый)) return true;
  if (!тотЖе(записанный, искомый)) return false;
  const hud = hudХода(м);
  const люди = hud && (Array.isArray(hud.cs) ? hud.cs : объект(hud.cs) ? [hud.cs] : []);
  return !(люди || []).some(ч => ч && точно(String(ч.N || '').trim(), искомый));
}

/**
 * Адрес правки для записи (index.js при сохранении ✎): поле человека — его имя
 * и код ('Prg', 'Bs', глубже — 'Tr.0'); у игрока кто = '@user'; остальное —
 * кто = '' и путь через точку ('sc.Dt', 'me.gun.3', 'bb.0.A'). Имя вместо
 * номера в cs: номер человека от хода к ходу меняется.
 */
export function адресПравки(hud, путь) {
  if (!Array.isArray(путь) || !путь.length) return null;
  if (путь[0] === 'us' && путь.length >= 2) return { кто: ИГРОК, код: путь.slice(1).join('.') };
  if (путь[0] === 'cs' && путь.length >= 3) {
    const люди = Array.isArray(hud && hud.cs) ? hud.cs : объект(hud && hud.cs) ? [hud.cs] : [];
    const имя = String((люди[путь[1]] || {}).N || '').trim();
    return имя ? { кто: имя, код: путь.slice(2).join('.') } : null;
  }
  return { кто: '', код: путь.join('.') };
}

/**
 * Все правки хода i, чей код — префикс или начинается с «префикс.»: для
 * списков ('me.gun' → 'me.gun.3'), [{ код, кто, было, стало, путь }].
 */
export function правкиПрефикса(i, кто, префикс, чат = чатST()) {
  if (!Array.isArray(чат) || !Number.isInteger(i) || i < 0 || i >= чат.length) return [];
  const п = правкиСвайпа(чат[i]);
  if (!п) return [];
  const к = ктоКак(кто), out = [];
  for (const [путь, з] of Object.entries(п)) {
    const а = адресЗаписи(путь, з);
    if (!а || !(а.код === префикс || а.код.startsWith(префикс + '.'))) continue;
    if (к === '' ? а.кто === '' : а.кто !== '' && совпалЧеловек(чат[i], ктоКак(а.кто), к)) out.push({ ...з, ...а, путь });
  }
  return out;
}

/**
 * Адрес записи. Код — из ключа-пути: при удалении пункта списка index.js
 * перенумеровывает ключи, а записанный код остался бы со старым номером.
 * Человек из cs — по записанному имени (номер в cs от хода к ходу меняется);
 * у старых записей cs без имени его не узнать.
 */
function адресЗаписи(путь, з) {
  let п = null;
  try { п = JSON.parse(путь); } catch (_) { п = null; }
  if (Array.isArray(п) && п.length) {
    if (п[0] === 'us') return п.length >= 2 ? { кто: ИГРОК, код: п.slice(1).join('.') } : null;
    if (п[0] === 'cs') return п.length >= 3 && з && typeof з.кто === 'string' && з.кто ? { кто: з.кто, код: п.slice(2).join('.') } : null;
    return { кто: '', код: п.join('.') };
  }
  if (з && typeof з.код === 'string' && з.код) return { кто: String(з.кто ?? ''), код: з.код };
  return null;
}

/**
 * Правка поля игроком на ходу i: { было, стало, путь } (значения — JSON-строки,
 * как в записи) или null. кто — '' для раздела корня (sc.Dt, wd.rep).
 */
export function правкаПоля(i, кто, код, чат = чатST()) {
  if (!Array.isArray(чат) || !Number.isInteger(i) || i < 0 || i >= чат.length) return null;
  const п = правкиСвайпа(чат[i]);
  if (!п) return null;
  const к = ктоКак(кто);
  const подходящие = [];
  for (const [путь, з] of Object.entries(п)) {
    const а = адресЗаписи(путь, з);
    if (!а || а.код !== код) continue;
    if (к === '' ? а.кто === '' : а.кто !== '' && совпалЧеловек(чат[i], ктоКак(а.кто), к)) подходящие.push([ктоКак(а.кто), { ...з, путь }]);
  }
  // Точное имя раньше похожего.
  return (подходящие.find(([имя]) => точно(имя, к)) || подходящие[0] || [])[1] || null;
}

/**
 * Последняя правка поля игроком на ходу доХода или раньше: { i, ...запись }
 * или null. подходит(запись, i) — своя проверка (например, «изменилась
 * неделя, а не только симптомы»).
 */
export function последняяПравка(доХода, кто, код, { чат = чатST(), подходит = null, после = 0 } = {}) {
  if (!Array.isArray(чат) || !чат.length) return null;
  const с = Number.isInteger(доХода) ? Math.min(доХода, чат.length - 1) : чат.length - 1;
  for (let i = с; i >= 0; i--) {
    const з = правкаПоля(i, кто, код, чат);
    if (з && позжеГраницы(з, после) && (!подходит || подходит(з, i))) return { i, ...з };
  }
  return null;
}

// после — время начала эпизода (новая беременность, новое заражение): правки,
// сделанные раньше, относятся к прошлому эпизоду и ему не указ.
const позжеГраницы = (з, после) => !(после > 0) || Number(з && з.когда) > после;

/**
 * Игрок убрал из полей коды то, что ловит признак (RegExp или функция текста):
 * последняя правка этих полей до хода доХода, где признак был до правки и
 * пропал после, — { i, код } или null. Если правкой позже игрок его вернул —
 * null. Так кубик HUD (осложнение осмотра, угроза) не возвращает убранное.
 */
export function убралИгрок(доХода, кто, коды, признак, чат = чатST(), { после = 0 } = {}) {
  if (!Array.isArray(чат) || !чат.length) return null;
  const есть = typeof признак === 'function' ? признак : (т) => { признак.lastIndex = 0; return признак.test(т); };
  const с = Number.isInteger(доХода) ? Math.min(доХода, чат.length - 1) : чат.length - 1;
  for (let i = с; i >= 0; i--) {
    for (const код of коды) {
      const з = правкаПоля(i, кто, код, чат);
      if (!з || !позжеГраницы(з, после)) continue;
      const былоТам = есть(текстЗаписи(з.было)), сталоТам = есть(текстЗаписи(з.стало));
      if (былоТам && !сталоТам) return { i, код };
      if (сталоТам && !былоТам) return null;
    }
  }
  return null;
}

/**
 * Правка с этим временем (когда) ещё жива: ход не удалён, свайп тот же, «↶»
 * её не вернул. Для якорей, которые HUD запомнил по правке игрока.
 */
export function правкаЖива(кто, код, когда, чат = чатST()) {
  if (!Array.isArray(чат) || !когда) return false;
  for (let i = чат.length - 1; i >= 0; i--) {
    const з = правкаПоля(i, кто, код, чат);
    if (з && Number(з.когда) === Number(когда)) return true;
  }
  return false;
}

/** Строка значения из записи (JSON) — как текст поля; пусто для не-строк. */
export function текстЗаписи(json) {
  try { const v = JSON.parse(json); return typeof v === 'string' ? v : v === null || v === undefined ? '' : JSON.stringify(v); } catch (_) { return ''; }
}

/** Метка 'ключ: значение' из строки поля ('wk: 20; due: …') или ''. */
export function меткаИз(текст, ключ) {
  const экр = String(ключ).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = String(текст ?? '').match(new RegExp('(?:^|;)\\s*' + экр + '\\s*[:：]\\s*([^;]*)', 'i'));
  return m ? m[1].trim() : '';
}

/** Игрок поменял метку ключ в поле (было ≠ стало) — значение после правки или null. */
export function правленаМетка(запись, ключ) {
  if (!запись) return null;
  const до = меткаИз(текстЗаписи(запись.было), ключ), после = меткаИз(текстЗаписи(запись.стало), ключ);
  return до === после ? null : после;
}
