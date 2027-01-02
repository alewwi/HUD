// hud-manager/archive-names.js
//
// Единые имена в отчёте архива (history-analyzer.js). Модель пишет одного
// человека по-разному: «Damian Hartley» в карточке, «Дамиан Хартли» в
// секретах, «Нолан» в доверии и «Nolan Reyes» в отношениях, «Ivy
// Rose Moss» и «Ivy Moss». Вкладки архива показывали их как разных
// людей. Здесь после разбора каждое имя заменяется одним написанием, а записи
// одного человека сливаются.
//
// Склеиваем осторожно: имена с разными фамилиями («Вера Ларсен» и
// «Вера Морроу») — разные люди, даже если names.js по первому
// имени счёл бы их одним. Одно имя без фамилии («Вера») идёт к человеку,
// только если подходит ровно один; иначе остаётся как есть.

import { namesLikelySame, namePhoneticLatin } from './names.js?v=23.91.43-species.1';
import { имяБезПриставки } from './utils.js?v=23.91.43-species.1';

// Имя для сверки родни: без регистра, кавычек и скобок, ё как е.
export const нормаИмени = (s) => имяБезПриставки(String(s || '')).toLowerCase().replace(/ё/g, 'е').replace(/[«»"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
// Родные по «Отношениям» (и генеалогическому дереву, что из них строится) —
// разные люди, даже с одним именем: отец и сын «Леонард Эшби».
const ключРодни = (a, b) => нормаИмени(a) + '\u0001' + нормаИмени(b);
const роднаяПара = (родня) => {
  const пары = new Set();
  for (const [a, b] of родня || []) { пары.add(ключРодни(a, b)); пары.add(ключРодни(b, a)); }
  return (a, b) => пары.size > 0 && пары.has(ключРодни(a, b));
};

// Пометка модели в скобках («Нолан Рейес (считает Ника своим)») — не
// часть имени; оборванная скобка — тоже.
const безПометки = (s) => String(s || '').replace(/\s*\([^)]*\)?/g, '').trim();
const слова = (s) => безПометки(s).replace(/[«»"“”]/g, ' ').trim().split(/\s+/).filter(Boolean);
const кириллица = (s) => /[а-яё]/i.test(s);

// Похожи ли фамилии на слух: «Уитфилд» и Whitfield, «Хартли» и Hartley.
// names.js сравнивает одно слово строго, поэтому сверяем звучание: доля
// совпавшего по расстоянию правки.
function правок(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let пред = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, пред + (a[i - 1] === b[j - 1] ? 0 : 1)); пред = t; }
  }
  return d[b.length];
}
function фамилииСходны(a, b) {
  if (namesLikelySame(a, b)) return true;
  // «Хартли» → khartli, Hartley → hartley: kh и h, -ey/-y и -i, w и v,
  // немое -e на конце — одно и то же на слух.
  // «Уи» — это W («Уитфилд» — Whitfield). Первая буква должна совпасть, а
  // звучание — на три четверти: «Белов» и «Седов» сходятся на 60%, но это
  // разные фамилии.
  const звук = (s) => (namePhoneticLatin(s) || '').replace(/kh/g, 'h').replace(/w/g, 'v').replace(/ui/g, 'vi').replace(/(?:ey|y|ie)$/, 'i').replace(/e$/, '');
  const х = звук(a), у = звук(b);
  if (!х || !у || х[0] !== у[0]) return false;
  return 1 - правок(х, у) / Math.max(х.length, у.length) >= 0.75;
}

// Тот же человек: names.js согласен и фамилии (последние слова) не спорят.
export function одинЧеловек(a, b) {
  if (a === b) return true;
  const ч1 = безПометки(a), ч2 = безПометки(b);
  if (!ч1 || !ч2) return false;
  if (ч1 === ч2) return true;
  const А = слова(a), Б = слова(b);
  if (!namesLikelySame(ч1, ч2) && !поПрозвищу(a, b, А, Б)) return false;
  if (А.length >= 2 && Б.length >= 2) {
    if (!фамилииСходны(А[А.length - 1], Б[Б.length - 1])) return false;
    // При общей фамилии names.js сравнивает имена мягко: «Нина Морозова» и
    // «Анна Морозова», «Кира» и «Мира» сходили за одну — а это сёстры.
    // Имя сверяем отдельно, строго; прозвище в середине («Маргарита «Рита»
    // Ланская») тоже считается именем.
    if (!имяСовпало(А, Б)) return false;
  }
  return true;
}
// «Маргарита «Рита» Ланская» и «Рита Ланская»: прозвище в кавычках и та же
// фамилия. Только в кавычках — второе имя без них («Mira Anne
// Holt» и «Anne Holt») может быть другим человеком, её матерью.
const прозвища = (s) => (String(s || '').match(/[«"“]([^»"”]+)[»"”]/g) || []).map(x => x.slice(1, -1).trim()).filter(Boolean);
function поПрозвищу(a, b, А, Б) {
  if (А.length < 2 || Б.length < 2 || !фамилииСходны(А[А.length - 1], Б[Б.length - 1])) return false;
  return прозвища(a).some(п => namesLikelySame(п, Б[0])) || прозвища(b).some(п => namesLikelySame(п, А[0]));
}
const имяСовпало = (А, Б) => Б.slice(0, -1).some(w => namesLikelySame(А[0], w)) || А.slice(0, -1).some(w => namesLikelySame(Б[0], w));

// Брак и помолвка в отношениях: так видно, что женщина сменила фамилию.
const БРАК = /(?<![\p{L}])(?:муж|мужа|жена|жены|жену|супруг\p{L}*|жених\p{L}*|невест\p{L}*|помолвл\p{L}*|обручен\p{L}*|husband|wife|spouse|fianc\p{L}*|engaged|married)(?![\p{L}])/iu;
/**
 * Сменила фамилию в браке: одно имя, разные фамилии, и оба написания связаны
 * браком или помолвкой с одним человеком, чью фамилию носит одно из них.
 * «Mira Holt → Damian Hartley: жених» и «Мира Хартли
 * → Damian Hartley: муж» — одна Мира. Мать «Мира Хартли», замужем
 * за Леонардом, с невестой Дамиана так не склеится: у них разные мужья.
 * связи — [[кто, с кем]] из отношений с брачным словом.
 */
const партнёрыСвязей = new WeakMap();
export function сменилаФамилию(a, b, связи = []) {
  const А = слова(a), Б = слова(b);
  if (А.length < 2 || Б.length < 2 || !namesLikelySame(А[0], Б[0])) return false;
  const фА = А[А.length - 1], фБ = Б[Б.length - 1];
  if (фамилииСходны(фА, фБ)) return false;
  // С кем связан человек — один раз на имя (имён сотни, пар — тысячи).
  let память = партнёрыСвязей.get(связи);
  if (!память) { память = new Map(); партнёрыСвязей.set(связи, память); }
  const с = (кто) => {
    if (!память.has(кто)) память.set(кто, связи.filter(([x]) => одинЧеловек(x, кто)).map(([, y]) => y));
    return память.get(кто);
  };
  const уА = с(a);
  if (!уА.length) return false;
  const уБ = с(b);
  if (!уБ.length) return false;
  return уА.some(т => {
    const Т = слова(т);
    if (Т.length < 2) return false;
    const фТ = Т[Т.length - 1];
    return (фамилииСходны(фТ, фА) || фамилииСходны(фТ, фБ)) && уБ.some(т2 => одинЧеловек(т, т2));
  });
}

/**
 * Карта «написание → одно имя» по всем именам отчёта.
 * имена — Map имя → сколько раз встретилось; главный — персонаж карточки;
 * связи — брачные пары из отношений (сменилаФамилию).
 */
export function картаИмён(имена, { главный = '', связи = [], родня = [] } = {}) {
  const родные = роднаяПара(родня);
  const все = [...имена.keys()].filter(Boolean);
  const полные = все.filter(и => слова(и).length >= 2);
  const короткие = все.filter(и => слова(и).length < 2);
  const группы = [];
  // Сравниваем только имена с общим началом какого-нибудь слова на слух:
  // names.js на каждую пару — заметно, а имён в отчёте сотни.
  const звуки = new Map();
  const звукиИмени = (и) => {
    if (!звуки.has(и)) звуки.set(и, new Set(слова(и).map(w => (namePhoneticLatin(w) || w.toLowerCase()).slice(0, 2)).filter(Boolean)));
    return звуки.get(и);
  };
  const созвучны = (a, b) => { const А = звукиИмени(a); for (const x of звукиИмени(b)) if (А.has(x)) return true; return false; };
  // В группе с родным человеком быть нельзя: «Леонард Эшби» и его сын
  // «Leonard Ashby» — разные, как бы ни совпадали имена.
  const вГруппу = (и) => {
    const г = группы.filter(гр => !гр.some(x => родные(и, x)) && гр.some(x => созвучны(и, x) && одинЧеловек(и, x)));
    if (г.length === 1) { г[0].push(и); return; }
    if (!г.length) { группы.push([и]); return; }
    // Подходит к нескольким — сам по себе: «Вера» при двух Верах.
    группы.push([и]);
  };
  // Сначала полные имена (длинные вперёд), потом короткие.
  полные.sort((a, b) => слова(b).length - слова(a).length || (имена.get(b) || 0) - (имена.get(a) || 0)).forEach(вГруппу);
  // Сменившая фамилию в браке — одна группа (до коротких имён: «Вера»
  // тогда подходит к одной Вере, а не к двум).
  // Сравниваем только тех, кто сам есть в брачных связях: пар групп тысячи,
  // а людей со связями — единицы.
  if (связи.length) {
    const вСвязях = (и) => связи.some(([x]) => созвучны(и, x) && одинЧеловек(x, и));
    const сСвязями = группы.filter(г => г.some(вСвязях));
    for (let i = 0; i < сСвязями.length; i++) {
      for (let j = сСвязями.length - 1; j > i; j--) {
        if (сСвязями[i].some(a => сСвязями[j].some(b => родные(a, b)))) continue;
        if (!сСвязями[i].some(a => сСвязями[j].some(b => сменилаФамилию(a, b, связи)))) continue;
        сСвязями[i].push(...сСвязями[j]);
        группы.splice(группы.indexOf(сСвязями[j]), 1);
        сСвязями.splice(j, 1);
      }
    }
  }
  короткие.sort((a, b) => (имена.get(b) || 0) - (имена.get(a) || 0)).forEach(вГруппу);
  const главныйЧисто = имяБезПриставки(String(главный || '')).trim();
  const карта = new Map();
  for (const г of группы) {
    if (г.length < 2) continue;
    // Персонаж карточки — как в карточке. Остальные — полное имя, что
    // встречалось чаще; при равенстве — по-русски, затем длиннее.
    const свой = главныйЧисто && г.find(и => и === главныйЧисто);
    const выбор = свой || [...г].sort((a, b) =>
      (безПометки(b) === b) - (безПометки(a) === a)
      || (слова(b).length >= 2) - (слова(a).length >= 2)
      || (имена.get(b) || 0) - (имена.get(a) || 0)
      || кириллица(b) - кириллица(a)
      || b.length - a.length)[0];
    for (const и of г) if (и !== выбор) карта.set(и, выбор);
  }
  return карта;
}

// --- Обход отчёта -------------------------------------------------------------
// f(имя) → новое имя. Один обход и считает имена, и заменяет их.
function безПовторов(список, ключ = (x) => x) {
  const было = new Set();
  return список.filter(x => { const к = ключ(x); if (было.has(к)) return false; было.add(к); return true; });
}
// Смены по ходам двух записей одного человека — в одну ленту без повторов подряд.
function слитьСмены(а, б, поле) {
  const все = [...а, ...б].sort((x, y) => (Number(x.at) || 0) - (Number(y.at) || 0));
  const как = (x) => String(x && x[поле]).toLowerCase();
  return все.filter((x, i) => !i || как(x) !== как(все[i - 1]));
}

// Две записи роста одного человека (heights.js) — в одну: нынешнее главнее флешбэка, среди равных — позднее.
// Живёт здесь, а не в heights.js: этот файл грузит поток разбора, и тянуть туда весь HUD нельзя.
function слитьРоста(был, з) {
  был.turns += з.turns || 0;
  if (з.user) был.user = 1;
  const взять = (ключи) => { for (const к of ключи) if (з[к] === undefined) delete был[к]; else был[к] = з[к]; };
  const пол = з.sex || был.sex;
  if (был.past && !з.past) взять(['days', 'seen', 'kid', 'past']);
  else if (!!был.past === !!з.past) {
    if (з.kid) был.kid = 1;
    if (з.days !== undefined && (был.days === undefined || (Number(з.seen) || 0) >= (Number(был.seen) || 0))) взять(['days', 'seen']);
  }
  if (пол) был.sex = пол;
  const свежее = !!был.cmPast === !!з.cmPast ? (Number(з.at) || 0) >= (Number(был.at) || 0) : !з.cmPast;
  if (з.cm !== null && (был.cm === null || свежее)) взять(['cm', 'at', 'cmDays', 'cmPast']);
}

function обойти(отчёт, f, слить) {
  const имя = (x) => (typeof x === 'string' && x ? f(x) : x);
  const список = (xs) => (Array.isArray(xs) ? xs.map(имя) : xs);

  for (const s of отчёт.secrets || []) {
    if (Array.isArray(s.knows)) { s.knows.forEach(k => { if (k) k.name = имя(k.name); }); if (слить) s.knows = безПовторов(s.knows, k => k && k.name); }
    if (Array.isArray(s.unaware)) { s.unaware = список(s.unaware); if (слить) s.unaware = безПовторов(s.unaware); }
  }
  for (const g of отчёт.guns || []) {
    if (g.tiedTo) { const кто = String(g.tiedTo).split(/\s*,\s*/).filter(Boolean).map(имя); g.tiedTo = (слить ? безПовторов(кто) : кто).join(', '); }
  }
  if (отчёт.relations && typeof отчёт.relations === 'object') {
    const новое = {};
    for (const [кто, цели] of Object.entries(отчёт.relations)) {
      const к = имя(кто);
      новое[к] ||= {};
      for (const [цель, смены] of Object.entries(цели || {})) {
        const ц = имя(цель);
        if (слить && ц === к) continue;
        новое[к][ц] = новое[к][ц] && слить ? слитьСмены(новое[к][ц], смены || [], 'rel') : (смены || []);
      }
    }
    if (слить) отчёт.relations = новое;
  }
  if (Array.isArray(отчёт.moods)) {
    отчёт.moods.forEach(m => { m.name = имя(m.name); });
    if (слить) {
      const по = new Map();
      for (const m of отчёт.moods) { const был = по.get(m.name); if (был) был.changes = слитьСмены(был.changes, m.changes || [], 'mood'); else по.set(m.name, m); }
      отчёт.moods = [...по.values()].sort((a, b) => b.changes.length - a.changes.length);
    }
  }
  if (Array.isArray(отчёт.heights)) {
    отчёт.heights.forEach(з => { з.name = имя(з.name); });
    if (слить) {
      // Одного человека собираем в одну запись: ходы складываются, рост — последний названный.
      const по = new Map();
      for (const з of отчёт.heights) {
        const был = по.get(з.name);
        if (!был) { по.set(з.name, з); continue; }
        слитьРоста(был, з);
      }
      отчёт.heights = [...по.values()];
    }
  }
  for (const л of отчёт.reputation || []) л.target = имя(л.target);
  for (const э of отчёт.pregnancies || []) { э.name = имя(э.name); э.father = имя(э.father); }

  const карты = отчёт.maps || {};
  if (Array.isArray(карты.moodDays)) {
    карты.moodDays.forEach(m => { m.name = имя(m.name); });
    if (слить) {
      const по = new Map();
      for (const m of карты.moodDays) {
        const был = по.get(m.name);
        if (!был) { по.set(m.name, m); continue; }
        for (const д of m.days || []) {
          const тот = был.days.find(x => x.date === д.date);
          if (тот) тот.moods = [...(тот.moods || []), ...(д.moods || [])]; else был.days.push(д);
        }
      }
      карты.moodDays = [...по.values()];
    }
  }
  for (const м of карты.atlas || []) {
    if (Array.isArray(м.people)) {
      м.people.forEach(p => { p.name = имя(p.name); });
      if (слить) {
        const по = new Map();
        for (const p of м.people) { const был = по.get(p.name); if (был) был.turns += p.turns || 0; else по.set(p.name, p); }
        м.people = [...по.values()].sort((a, b) => (b.turns || 0) - (a.turns || 0));
      }
    }
    for (const поле of ['lives', 'works']) if (Array.isArray(м[поле])) { м[поле] = список(м[поле]); if (слить) м[поле] = безПовторов(м[поле]); }
    for (const поле of ['livesAt', 'lived', 'stayed']) if (Array.isArray(м[поле])) { м[поле].forEach(x => { if (x) x.name = имя(x.name); }); if (слить) м[поле] = безПовторов(м[поле], x => x && x.name + '|' + (x.home || '')); }
  }
  if (Array.isArray(карты.homes)) {
    карты.homes.forEach(h => { h.name = имя(h.name); });
    if (слить) {
      const по = new Map();
      for (const h of карты.homes) { const был = по.get(h.name); if (был) { был.homes = [...(был.homes || []), ...(h.homes || [])]; был.stays = [...(был.stays || []), ...(h.stays || [])]; } else по.set(h.name, h); }
      карты.homes = [...по.values()];
    }
  }
  if (карты.heat && typeof карты.heat === 'object') {
    if (Array.isArray(карты.heat.people)) { карты.heat.people = список(карты.heat.people); if (слить) карты.heat.people = безПовторов(карты.heat.people); }
    if (Array.isArray(карты.heat.pairs)) {
      карты.heat.pairs.forEach(п => { п.a = имя(п.a); п.b = имя(п.b); });
      if (слить) {
        const по = new Map();
        for (const п of карты.heat.pairs) {
          if (п.a === п.b) continue;
          const к = [п.a, п.b].sort().join('\u0001');
          const был = по.get(к);
          if (!был || (п.together || 0) > (был.together || 0)) по.set(к, п);
        }
        карты.heat.pairs = [...по.values()];
      }
    }
  }
  // Кривые доверия (trust-curves.js) — только имена, точки не трогаем.
  for (const к of отчёт.trustCurves || []) {
    к.a = имя(к.a); к.b = имя(к.b);
    for (const л of к.lines || []) { л.from = имя(л.from); л.to = имя(л.to); }
  }
  const д = отчёт.dashboard || {};
  for (const g of д.speakers || []) if (!g.other) g.name = имя(g.name);
  for (const m of д.mentions || []) { m.from = имя(m.from); m.to = имя(m.to); }
  if (слить && Array.isArray(д.mentions)) {
    const по = new Map();
    for (const m of д.mentions) {
      if (m.from === m.to) continue;
      const к = m.from + '\u0001' + m.to;
      const был = по.get(к);
      if (был) был.count += m.count || 0; else по.set(к, m);
    }
    д.mentions = [...по.values()].sort((a, b) => (b.count || 0) - (a.count || 0));
  }
  if (отчёт.stats && Array.isArray(отчёт.stats.characters)) {
    отчёт.stats.characters = список(отчёт.stats.characters);
    if (слить) { отчёт.stats.characters = безПовторов(отчёт.stats.characters); отчёт.stats.uniqueCharacters = отчёт.stats.characters.length; }
  }
}

/** Привести имена отчёта к одному написанию. Меняет и возвращает отчёт. */
export function единыеИмена(отчёт, { главный = '', родня = [] } = {}) {
  if (!отчёт) return отчёт;
  try {
    const имена = new Map();
    // Приставку карточки снимаем сразу: «THE LANTERNS  Damian» — это «Damian».
    обойти(отчёт, (и) => { const ч = имяБезПриставки(String(и)).trim() || String(и); имена.set(ч, (имена.get(ч) || 0) + 1); return и; }, false);
    // Брачные пары — по всей истории отношений: «жених» сегодня, «муж» потом.
    const связи = [];
    const чисто = (и) => имяБезПриставки(String(и)).trim() || String(и);
    for (const [кто, цели] of Object.entries(отчёт.relations || {})) {
      for (const [цель, смены] of Object.entries(цели || {})) {
        if ((смены || []).some(с => БРАК.test(String(с && с.rel || '')))) связи.push([чисто(кто), чисто(цель)], [чисто(цель), чисто(кто)]);
      }
    }
    const карта = картаИмён(имена, { главный, связи, родня });
    обойти(отчёт, (и) => { const ч = имяБезПриставки(String(и)).trim() || String(и); return карта.get(ч) || ч; }, true);
  } catch (e) { console.warn('[TavernOS HUD] архив: единые имена', e); }
  return отчёт;
}
