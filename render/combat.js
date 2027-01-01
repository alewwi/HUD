// hud-manager/render/combat.js
//
// Вкладка «Бой». Модель пишет один объект cb, только пока есть опасность
// (combatPrompt: 'auto' — см. hud-snapshot.js, решитьБой):
//   st — этап: угроза | схватка | пауза | погоня | кончено;
//   pt — участники через « | »: '<имя>: <своя|враг|нейтрал>; <вплотную|шаг|
//        через комнату|далеко>; <что в руках>; <цел|ранен|оглушён|вне строя>';
//   in — очередь: кто действует сейчас и дальше;
//   cv — укрытия и что можно схватить;
//   ad — адреналин: '<имя>: <0-100>' и чувствует ли боль;
//   nv — выдержка: '<имя>: <действует|дрожит|замер|паникует|бежит>';
//   ch — в погоне: 'dst: 0-100; to: куда; obs: что мешает; evt: что случилось'.
// Раны — не отдельный код: болезни и травмы (Ill) уже копятся между ходами,
// к ним добавлен подкод zn (зона), и раны ложатся на силуэт. Оружие — из
// инвентаря (I): словарь, заряд и «спрятано». Бой — срез, его не копим.
//
// Дистанции — концентрическими кольцами, а не план комнаты: четыре значения
// модель даёт надёжно, координат — нет. Кровопотеря — своей шкалой, а не
// цветом силуэта: это другая величина. Отходняк после адреналина считает HUD
// по времени сюжета, а не модель.

import { имяДляВкладки } from '../utils.js?v=23.91.41-species.1';
import { гдеПравка } from '../edit-mark.js?v=23.91.41-species.1';
import { адресДляCss, escapeHtml, flattenFieldValue, снятьЗаглушки, getSafeUserName } from '../utils.js?v=23.91.41-species.1';
import { namesLikelySame } from '../names.js?v=23.91.41-species.1';
import { getAvatarUrl, getUserAvatarUrl, фотоSvg } from '../avatars.js?v=23.91.41-species.1';
import { медаль, ико } from './view-icons.js?v=23.91.41-species.1';
import { видБлока } from './views.js?v=23.91.41-species.1';
import { видБоя } from './views-story.js?v=23.91.41-species.1';
import { АРЕНА, щитокБойца, пульсАдреналина, ЩИТ, раздача, запаснойЗначок, рисунокОружия, СКОЛЬКО_ЗАПАСНЫХ } from './decor-life.js?v=23.91.41-species.1';

const текст = (v) => String(снятьЗаглушки(flattenFieldValue(v)) || '').trim();
const пусто = (s) => !s || /^(empty|none|нет|—|-|null)$/i.test(String(s).trim());
const поле = (о, имя) => {
  if (!о || typeof о !== 'object') return '';
  const ключ = Object.keys(о).find(k => k.toLowerCase() === имя.toLowerCase());
  return ключ ? текст(о[ключ]) : '';
};
const имяКоротко = (имя) => имяДляВкладки(String(имя || '').replace(/^.*\s{2,}/, '')) || '';
const тот = (a, b) => a && b && namesLikelySame(имяКоротко(a), имяКоротко(b));

// Слово — только с начала: «unhurt» — не ранен, «without» — не out, «recover» — не over.
const сНачала = (список) => список.map(([ключ, rx, ...ост]) => [ключ, new RegExp(`(?<![\\p{L}])(?:${rx.source})`, 'iu'), ...ост]);
export const ЭТАПЫ = сНачала([
  ['threat', /угро[зж]|threat/, 'угроза', '⚠'], ['fight', /схватк|бо(?:й|я|ю|ем|и)(?!\p{L})|fight/, 'схватка', '⚔'],
  ['pause', /пауз|затиш|pause/, 'пауза', '⏸'], ['chase', /погон(?!щ)|бегств|chas(?:e|ing)/, 'погоня', '🏃'],
  ['over', /(?:за|о)?конч|(?:over|done)(?!\p{L})/, 'кончено', '✓'],
]);
const СТОРОНЫ = сНачала([['ally', /сво[йяиёе](?!\p{L})|союз|(?:ally|allies|friend)|друг(?!о)|друз/], ['enemy', /враг|враж|противн|enemy|enemies|hostile/], ['neutral', /нейтр|neutral|случайн/]]);
const ДИСТАНЦИИ = сНачала([['close', /вплотн|рядом|в упор|close(?!d)/], ['step', /шаг|step|(?:\p{L}+ ){0,2}шаг|в двух/], ['room', /(?:через )?комнат|(?:\p{L}+ )*room(?!\p{L})|на другом конце/], ['far', /далеко|далек|far(?!\p{L})|вдали|снаружи/]]);
const СОСТОЯНИЯ = сНачала([['out', /вне строя|без сознан|м[её]ртв|убит|(?:\p{L}+ )?out(?!\p{L})|unconscious|dead(?!\p{L})/, 'вне строя'], ['stun', /оглуш|контуж|stun/, 'оглушён'], ['hurt', /(?<!не )ранен|кровоточ|hurt|wound|injur/, 'ранен'], ['ok', /.*/, 'цел']]);
export const ВЫДЕРЖКА = сНачала([['act', /действ|собран|хладнокр|act(?:s|ing|ive)?(?!\p{L})/, 'действует'], ['shake', /(?:за)?дрож|тряс[её]т|shak/, 'дрожит'], ['freeze', /замер(?!я)|оцепен|ступор|freez|froz/, 'замер'], ['panic', /(?:за)?паник|panic|истерик/, 'паникует'], ['run', /(?:у|с)?беж|убега|flee|run(?:s|ning)?(?!\p{L})/, 'бежит']]);

const ЦЕЛ = /(?<![\p{L}])(?:цел|невредим|здоров|в порядке|в норме|без ран|не ранен|ok|okay|fine|unhurt|unharmed|uninjured|intact|healthy|unscathed|well)(?:а|ы|о|ый|ая|ые)?(?![\p{L}])/iu;
/** «Мари: своя; вплотную; нож; ранена | Громила: враг; шаг; бита; цел» → участники. */
export function участникиБоя(pt) {
  if (пусто(pt)) return [];
  return String(pt).split('|').map(ч => ч.trim()).filter(Boolean).map(ч => {
    const м = ч.match(/^([^:：]{1,40})[:：]\s*(.*)$/);
    if (!м) return null;
    const части = м[2].split(';').map(x => x.trim());
    const найти = (список, s) => (список.find(([, rx]) => rx.test(s)) || список[список.length - 1]);
    const сторона = найти(СТОРОНЫ, части[0] || '')[0];
    const дист = (ДИСТАНЦИИ.find(([, rx]) => rx.test(части[1] || '')) || ['step'])[0];
    const сост = найти(СОСТОЯНИЯ, части[3] || '');
    // Незнакомое состояние («запыхался») показываем словом модели: «цел» было бы неправдой.
    // Сторона и расстояние не из списка — тоже словом модели (своё слово есть — в нём).
    const своёСлово = (список, s) => (пусто(s) || список.some(([, rx]) => rx.test(s)) ? '' : s);
    const сторонаСлово = своёСлово(СТОРОНЫ, части[0]), дистСлово = своёСлово(ДИСТАНЦИИ, части[1]);
    const незнакомо = сост[0] === 'ok' && !пусто(части[3]) && !ЦЕЛ.test(части[3]);
    return { имя: м[1].trim(), сторона, дист, сторонаСлово, дистСлово, вРуках: пусто(части[2]) ? '' : части[2], состояние: сост[0], состояниеСлово: незнакомо ? escapeHtml(части[3]) : сост[2], текст: ч };
  }).filter(Boolean);
}
/** «Мари: 85, боли не чувствует; Дамиан: 40» → [{ имя, ad, бездБоли }]. */
export function адреналин(ad) {
  if (пусто(ad)) return [];
  return String(ad).split(/[;|]/).map(ч => ч.trim()).filter(Boolean).map(ч => {
    const м = ч.match(/^([^:：]{1,40})[:：]\s*(\d{1,3})(.*)$/);
    return м ? { имя: м[1].trim(), уровень: Math.min(100, +м[2]), безБоли: /не чувств|без боли|не замеча|не ощущ|no pain|feels? nothing|doesn't feel|numb/i.test(м[3]), текст: м[3].replace(/^[\s,—–-]+/, '') } : null;
  }).filter(Boolean);
}
export function выдержка(nv) {
  if (пусто(nv)) return [];
  return String(nv).split(/[;|]/).map(ч => ч.trim()).filter(Boolean).map(ч => {
    const м = ч.match(/^([^:：]{1,40})[:：]\s*(.+)$/);
    if (!м) return null;
    const i = ВЫДЕРЖКА.findIndex(([, rx]) => rx.test(м[2]));
    return { имя: м[1].trim(), ступень: i < 0 ? null : i, незнакомая: i < 0, текст: м[2].trim() };
  }).filter(Boolean);
}
const погоняИз = (ch) => {
  if (пусто(ch)) return null;
  const п = {};
  String(ch).split(';').forEach(x => { const м = x.match(/^\s*(dst|to|obs|evt)\s*[:：]\s*(.+)$/i); if (м) п[м[1].toLowerCase()] = м[2].trim(); });
  const d = parseFloat(п.dst);
  return { дистанция: Number.isFinite(d) ? Math.max(0, Math.min(100, d)) : null, куда: п.to || '', мешает: п.obs || '', событие: п.evt || '' };
};
export const этапБоя = (st) => ЭТАПЫ.find(([, rx]) => rx.test(String(st || ''))) || null;

/** Есть ли что показать: этап или участники. */
export function hudHasCombat(cb) {
  return !!cb && typeof cb === 'object' && (!пусто(cb.st) || !пусто(cb.pt));
}

// --- Раны на силуэте --------------------------------------------------------
// Координаты на силуэте 60×132 спереди; «левое» — левое у человека, то есть
// справа для смотрящего.
const ЗОНЫ_РАН = [
  [/голов|лоб|висок|затыл|череп|\bhead\b|forehead|temple|skull|scalp/i, [30, 9]], [/лиц|скул|губ|нос|глаз|челюст|\bface\b|cheek|\blips?\b|\bnose\b|\beyes?\b|\bjaw\b|brow/i, [30, 12]], [/ше[яи]|горл|\bneck\b|throat/i, [30, 22]],
  [/лев\p{L}* плеч|left shoulder/iu, [42, 30]], [/прав\p{L}* плеч|right shoulder/iu, [18, 30]], [/(?<!пред)плеч|shoulder/i, [42, 30]],
  [/грудь|груд\p{L}*|ребр|рёбр|\bchest\b|breast|\bribs?\b|sternum/iu, [30, 38]], [/живот|бок|подребер|печен|belly|stomach|abdom|\bside\b|flank|liver|gut/i, [30, 56]], [/спин|лопат|поясниц|\bback\b|shoulder blade|spine/i, [30, 46]],
  [/лев\p{L}* (?:рук|предплеч|локт|локот)|left (?:arm|forearm|elbow|bicep)/iu, [47, 52]], [/прав\p{L}* (?:рук|предплеч|локт|локот)|right (?:arm|forearm|elbow|bicep)/iu, [13, 52]], [/лев\p{L}* (?:кист|ладон|пальц|запяст)|left (?:hand|palm|wrist|fingers?|thumb)/iu, [50, 70]], [/прав\p{L}* (?:кист|ладон|пальц|запяст)|right (?:hand|palm|wrist|fingers?|thumb)/iu, [10, 70]], [/рук|кист|ладон|запяст|предплеч|локт|локот|пал(?:ец|ьц)|\barms?\b|forearm|elbow|\bhands?\b|palm|wrist|finger|knuckle/i, [47, 52]],
  [/пах|таз|groin|pelvi|\bhips?\b/i, [30, 70]], [/лев\p{L}* бедр|left thigh/iu, [36, 82]], [/прав\p{L}* бедр|right thigh/iu, [24, 82]], [/бедр|thigh/i, [36, 82]],
  [/лев\p{L}* (?:колен|голен)|left (?:knee|shin|calf)/iu, [36, 102]], [/прав\p{L}* (?:колен|голен)|right (?:knee|shin|calf)/iu, [24, 102]], [/колен|голен|knee|\bshin|\bcalf|calves/i, [36, 102]],
  [/лев\p{L}* (?:стоп|лодыж|ног)|left (?:foot|ankle|leg)/iu, [36, 124]], [/прав\p{L}* (?:стоп|лодыж|ног)|right (?:foot|ankle|leg)/iu, [24, 124]], [/стоп|лодыж|ног|\bfoot\b|\bfeet\b|ankle|\blegs?\b|\btoes?\b/i, [36, 118]],
  // Слово — только с начала: «глубокая» — не бок, «много» — не нога, «злоба» — не лоб.
].map(([rx, точка]) => [new RegExp(`(?<![\\p{L}])(?:${rx.source})`, 'iu'), точка]);
// Место раны не узнано — метка рядом с силуэтом: на тело наугад не ставим.
const РЯДОМ = [[8, 12], [52, 12], [8, 119], [52, 119]];
const ВИДЫ_РАН = [
  ['bullet', /пул(?!ьс)|огнестр|выстрел|bullet|gunshot/i, '•', 'пуля'], ['cut', /порез|резан|нож(?!н)|колот|рассеч|(?:по|разо|ото|обо|над)?рван|cuts?\b|cutting|slash|stab(?:bed|bing|s)?\b|knife|lacerat|gash|torn\b/i, '/', 'порез'],
  ['burn', /ожог|обожж|burn|scald/i, '≋', 'ожог'], ['fracture', /перелом|(?:микро|над)?трещин|fractur|broken|crack/i, '⨯', 'перелом'], ['dislocation', /(?:под)?вывих|растяж|dislocat|sprain|strain/i, '↷', 'вывих'],
  ['bruise', /ушиб|синяк|(?:микро)?гематом|(?<!(?:солнечн|теплов)(?:ый|ого|ому|ым|ом) )удар|bruis|contusion|hematoma|black eye|blow\b/i, '◍', 'ушиб'],
  // Слово — только с начала: «пульсирует» — не пуля, «unstable» — не stab, «heartburn» — не ожог.
].map(([вид, rx, ...ост]) => [вид, new RegExp(`(?<![\\p{L}])(?:${rx.source})`, 'iu'), ...ост]);
// Вид раны не узнан — один из этих знаков: они ничего не утверждают о ране.
const ЗНАКИ_ЗАПАС = ['◆', '◎', '▲', '◈', '■'];
const РИСУНОК_ЗНАКА = {
  '•': '<circle class="f" cx="12" cy="12" r="5"/>', '/': '<path d="M7 18.500 17 5.500"/>', '≋': '<path d="M4 7q4-3.500 8 0t8 0M4 12q4-3.500 8 0t8 0M4 17q4-3.500 8 0t8 0"/>', '⨯': '<path d="M6 6l12 12M18 6 6 18"/>',
  '↷': '<path d="M3.500 16.500a8.500 8.500 0 0 1 16-3.500M20.500 7.500v6h-6"/>', '◍': '<circle cx="12" cy="12" r="8"/><path d="M9 8v8M15 8v8"/>', '◆': '<path class="f" d="M12 4l8 8-8 8-8-8Z"/>', '◎': '<circle cx="12" cy="12" r="8.500"/><circle class="f" cx="12" cy="12" r="2.500"/>',
  '▲': '<path class="f" d="M12 5l8.500 14h-17Z"/>', '◈': '<path d="M12 3.500l8.500 8.500-8.500 8.500L3.500 12Z"/><circle class="f" cx="12" cy="12" r="2"/>', '■': '<path class="f" d="M6 6h12v12H6Z"/>',
};
const рисунокЗнака = (з) => РИСУНОК_ЗНАКА[з] ? `<svg class="hud-cb-sign" viewBox="0 0 24 24">${РИСУНОК_ЗНАКА[з]}</svg>` : з;
const ТРАВМА = /(?<![\p{L}])(?:ран(?:а|ы|у|ен|ени)|травм|ссадин|рассеч|укус|кровоточ|гематом|синяк|ожог|перелом|порез|колот|огнестр|ушиб|вывих|растяж|сотрясен|контуз|царапин|вмятин|разрыв|wound|injur|trauma|graze|abrasion|bite|bleed|bruis|burn|fractur|broken|cut|stab|gunshot|sprain|concussion|scratch|tear|torn)/iu;
function раныИз(люди) {
  const out = [], взятьЗнак = раздача(ЗНАКИ_ЗАПАС.length);
  for (const c of люди) {
    const ill = поле(c, 'Болезни') || поле(c, 'Болезни и травмы');
    if (пусто(ill)) continue;
    for (const группа of ill.split('|')) {
      const п = {};
      группа.split(';').forEach(x => { const м = x.match(/^\s*([^:：]{1,20})[:：]\s*(.+)$/); if (м) п[м[1].trim().toLowerCase()] = м[2].trim(); });
      const что = п.nm || п['что это'] || '';
      const зона = п.zn || п['зона'] || '';
      if (!что) continue;
      const вид = ВИДЫ_РАН.find(([, rx]) => rx.test(что)) || null;
      const стадия = String(п.sg || п['стадия'] || '').toLowerCase();
      // Рана — вид раны или зона со словом травмы. Зона одна не делает раной
      // болезнь («нейропатия тазового сплетения» с зоной «таз», даже fresh —
      // только что найденная) и старый шрам («послеоперационный рубец»), если
      // он не свежий.
      const свежая = /fresh|свеж/.test(стадия);
      if (!вид && !(зона && ТРАВМА.test(что))) continue;
      if (!свежая && /(?<![\p{L}])(?:рубец|рубц|шрам|scar)/iu.test(что)) continue;
      const точка = (ЗОНЫ_РАН.find(([rx]) => rx.test(зона || что)) || [null, null])[1];
      const rc = parseFloat(п.rc || п['выздоровление']);
      const тяжесть = /fresh|свеж|worsen|ухудш/.test(стадия) || (Number.isFinite(rc) && rc < 30) ? 3 : (Number.isFinite(rc) && rc < 70) ? 2 : 1;
      const симпт = п.sy || п['симптомы'] || '';
      out.push({
        кто: имяКоротко(c['Имя']) || 'Вы', что, зона, точка, вид: вид ? вид[0] : 'wound', знак: вид ? вид[2] : ЗНАКИ_ЗАПАС[взятьЗнак(что)], видСлово: вид ? вид[3] : 'рана',
        тяжесть, обездвижено: /не двига|обездвиж|не может (?:ходить|наступ|поднять)|не слушается|can'?t (?:move|walk|stand|lift|put weight)|cannot (?:move|walk|stand|lift)|immobil|unable to (?:move|walk|stand)|won'?t move/i.test(симпт),
        кровь: /обильн\p{L}* кровотеч|сильн\p{L}* кровотеч|кровопотер|хлещ|фонтан|heavy bleeding|bleeding (?:heavily|badly|profusely)|blood loss|gushing|spurting|hemorrhag/iu.test(симпт) ? 3 : /кровотеч|кровоточ|кровь|bleed|blood/i.test(симпт) ? 2 : 0,
      });
    }
  }
  return out;
}
// Силуэт строго зеркален относительно x = 30: узкая шея по центру, покатые
// плечи, руки до кистей (y ≈ 72), ноги до стоп — точки ЗОНЫ_РАН ложатся на тело.
export const СИЛУЭТ = 'M30 2a8 8 0 1 1 0 16a8 8 0 1 1 0-16Z'
  + 'M27 17V21.5C22 22 17 23 15 26C13.5 28 13.5 31 13 35L9.5 70C9.3 72.5 12.5 73 13 71L17 40L17.5 52C16.5 58 16 63 17 68L18.5 126C18.5 128 20 128.5 21 128.5L28 128.5L29 80'
  + 'H31L32 128.5L39 128.5C40 128.5 41.5 128 41.5 126L43 68C44 63 43.5 58 42.5 52L43 40L47 71C47.5 73 50.7 72.5 50.5 70L47 35C46.5 31 46.5 28 45 26C43 23 38 22 33 21.5V17Z';

// --- Оружие из инвентаря ------------------------------------------------------
const ОРУЖИЕ = /(?<![\p{L}])(?:нож|ножи|кинжал|стилет|пистолет|револьвер|винтовк|ружь[её]|ружьё|автомат|дробовик|обрез|меч(?:а|ом|и|у|е|ей)?(?![\p{L}])|топор|кастет|дубинк|арбалет|шпаг|сабл|глок|беретт|кольт|магнум|гранат(?:а|ы|у|е|ой)(?![\p{L}])|лимонк|электрошок|шокер|бит[аеуы]|молот|катан|лук(?![\p{L}])|наган|карабин(?![\p{L}]*чик)|мушкет|пулем[её]т|калаш|двустволк|свинчатк|(?:перцов|газов)\p{L}* балл?он|балл?ончик|коктейл\p{L}* молотов|кнут|плет(?:ь|и|ью)(?![\p{L}])|хлыст|сюрикен|копь[её]|копья|алебард|глеф|булав(?![\p{L}]*к)|кистен|палиц|рапир|мачете|тесак|секир|томагавк|монтировк|фомк|лом(?:а|ом|ик)?(?![\p{L}])|кувалд|гарпун|дротик|spear|halberd|mace(?![\p{L}])|flail|machete|crowbar|shuriken|molotov|musket|carbine|uzi(?![\p{L}])|ak-?47|machine gun|harpoon|whip(?![\p{L}])|pepper spray|knife|knives|dagger|stiletto|switchblade|pistol|revolver|rifle|shotgun|gun(?![\p{L}])|handgun|glock|beretta|colt|magnum|sword|axe|hatchet|brass knuckles|baton|club(?![\p{L}])|crossbow|rapier|saber|sabre|grenade|taser|stun gun|bat(?![\p{L}])|hammer|katana|bow(?![\p{L}]))/iu;
const СКРЫТО = /спрят|скрыт|под куртк|под пиджак|под рубаш|в сапог|в ботин|за пояс|в рукав|под юбк|незаметн|в кобуре под|hidden|conceal|tucked|under (?:the |his |her )?(?:jacket|coat|shirt|skirt)|in (?:the |his |her )?(?:boot|sleeve)|(?:in|at) (?:the |his |her )?waistband|shoulder holster/i;
function оружиеИз(люди) {
  const out = [];
  for (const c of люди) {
    const инв = поле(c, 'Инвентарь');
    if (пусто(инв)) continue;
    for (const пункт of инв.split(';').map(x => x.trim()).filter(Boolean)) {
      const [что, ...сост] = пункт.split(/[:：]/);
      if (!ОРУЖИЕ.test(что)) continue;
      const сс = сост.join(':').trim();
      const м = (что + ' ' + сс).match(/(\d{1,2})\s*(?:патрон|заряд|выстрел|пул|rounds?|bullets?|shots?|shells?|cartridges?)|(?:магазин|mag(?:azine)?|clip)\D{0,12}(\d{1,2})|(\d{1,2})\s*\/\s*(\d{1,2})/i);
      const словами = /(?<![\p{L}])(один|два|три|четыре|пять|шесть|one|two|three|four|five|six)\s+(?:патрон|заряд|rounds?|bullets?|shots?|shells?)/iu.exec(сс);
      const ЧИСЛА = { один: 1, два: 2, три: 3, четыре: 4, пять: 5, шесть: 6, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
      const заряд = м ? +(м[1] || м[2] || м[3]) : словами ? ЧИСЛА[словами[1].toLowerCase()] : null;
      const из = м && м[4] ? +м[4] : null;
      out.push({ кто: имяКоротко(c['Имя']) || 'Вы', что: что.trim(), состояние: сс, заряд, из, спрятано: СКРЫТО.test(пункт) });
    }
  }
  return out;
}

function лицо(имя) {
  let url = '';
  const игрок = (() => { try { return getSafeUserName(); } catch (_) { return ''; } })();
  try { url = тот(имя, игрок) ? getUserAvatarUrl() : ((getAvatarUrl(имя) || {}).thumbUrl || ''); } catch (_) { url = ''; }
  return `<span class="hud-cb-face"${url ? ` style="background-image:url('${адресДляCss(url)}')"` : ''}>${url ? '' : escapeHtml((имяКоротко(имя).match(/\p{L}/u) || ['?'])[0].toUpperCase())}</span>`;
}

// Кольца: центр — игрок (или первый «свой»), свои слева, враги справа.
// Арена, щитки сторон и пульс — рисунки из decor-life.js; чей сейчас ход — кольцо вокруг бойца.
function кольца(участники, ходит = '') {
  const R = { close: 34, step: 58, room: 82, far: 104 }, C = 112;
  const игрок = (() => { try { return getSafeUserName(); } catch (_) { return ''; } })();
  const центр = участники.find(п => тот(п.имя, игрок)) || участники.find(п => п.сторона === 'ally') || null;
  const прочие = участники.filter(п => п !== центр);
  const поСекторам = { ally: [], enemy: [], neutral: [] };
  прочие.forEach(п => поСекторам[п.сторона].push(п));
  const углы = { ally: 180, enemy: 0, neutral: 90 };
  const точки = [];
  for (const [сторона, список] of Object.entries(поСекторам)) {
    // Шаг между соседями — чтобы щитки не ложились друг на друга, но сторона оставалась своей.
    const тесно = Math.max(...список.map(п => 2 * Math.asin(Math.min(1, 19 / R[п.дист])) * 180 / Math.PI), 28);
    const шаг = Math.min(тесно, 150 / Math.max(1, список.length - 1));
    список.forEach((п, i) => {
      const разброс = список.length > 1 ? (i - (список.length - 1) / 2) * шаг : 0;
      const а = (углы[сторона] + разброс) * Math.PI / 180;
      точки.push({ п, x: C + Math.cos(а) * R[п.дист], y: C + Math.sin(а) * R[п.дист] });
    });
  }
  // Фото поверх букв; в центре без имени («Вы») — игрок.
  const моё = фотоSvg(центр ? центр.имя : игрок, C, C, 14);
  const егоХод = (имя) => !!ходит && тот(имя, ходит);
  const svg = `<svg class="hud-cb-rings" viewBox="-14 -14 252 252" role="img" aria-label="Кто на какой дистанции">${АРЕНА}`
    + Object.entries(R).reverse().map(([k, r]) => `<circle class="ring r-${k}" cx="${C}" cy="${C}" r="${r}"/>`).join('')
    // Подписи — столбиком левее середины: наверху справа стоят враги.
    + [['close', 'вплотную'], ['step', 'шаг'], ['room', 'комната'], ['far', 'далеко']].map(([k, т]) => `<text class="ring-label" x="${C - 34}" y="${(C - Math.max(Math.sqrt(Math.max(0, R[k] * R[k] - 34 * 34)), R[k] * .8) + 5).toFixed(1)}">${т}</text>`).join('')
    + точки.map(({ п, x, y }) => `<path class="spoke s-${п.сторона}" d="M${C} ${C}L${x.toFixed(1)} ${y.toFixed(1)}"/>`).join('')
    + `${центр && егоХод(центр.имя) ? `<circle class="turn" cx="${C}" cy="${C}" r="21"/>` : ''}<circle class="me" cx="${C}" cy="${C}" r="16"/>${моё || `<text class="me-label" x="${C}" y="${C + 5}">${escapeHtml((центр ? имяКоротко(центр.имя) : 'Вы').slice(0, 1))}</text>`}`
    + точки.map(({ п, x, y }) => { const фото = фотоSvg(п.имя, x, y, 11.5); return `<g class="pt s-${п.сторона} st-${п.состояние}">${егоХод(п.имя) ? `<circle class="turn" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="22"/>` : ''}${щитокБойца(п.сторона, x, y)}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12.500"/>${фото || `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}">${escapeHtml(имяКоротко(п.имя).slice(0, 2))}</text>`}<title>${escapeHtml(п.текст)}</title></g>`; }).join('')
    + `</svg>`;
  return svg;
}

/** Разбор боя для видов (render/views-story.js): те же части, что у прежней вкладки. */
export function разборБоя(cb, data) {
  const люди = [...(Array.isArray(data && data.characters) ? data.characters : []), ...(data && data.user ? [data.user] : [])].filter(Boolean);
  return {
    этап: этапБоя(cb.st), участники: участникиБоя(cb.pt), очередь: пусто(cb.in) ? [] : String(cb.in).split(/[;,→>|]/).map(x => x.trim()).filter(Boolean),
    раны: раныИз(люди), оружие: оружиеИз(люди), адреналин: адреналин(cb.ad), выдержка: выдержка(cb.nv), погоня: погоняИз(cb.ch),
    укрытия: пусто(cb.cv) ? [] : String(cb.cv).split(";").map(x => x.trim()).filter(Boolean).map(x => { const [что, ...как] = x.split(/[:：]/); return { что: что.trim(), как: как.join(":").trim() }; }),
  };
}

/**
 * cb — объект боя хода; data — весь ход (персонажи, игрок); сейчас и история —
 * для отходняка: { момент, ходы: [{ момент, combat }] } от нового к старому.
 */
export function buildCombatHTML(cb, data, uid, active, время = {}) {
  // Свой вид боя (Кастомизация → Вид блоков, render/views-story.js); «Кольца» — ниже.
  const вид = видБлока('combatView');
  const свой = вид && вид !== 'classic' ? видБоя(разборБоя(cb, data), вид) : '';
  const этап = этапБоя(cb.st);
  const участники = участникиБоя(cb.pt);
  const очередь = пусто(cb.in) ? [] : String(cb.in).split(/[;,→>|]/).map(x => x.trim()).filter(Boolean);
  const люди = [...(Array.isArray(data && data.characters) ? data.characters : []), ...(data && data.user ? [data.user] : [])].filter(Boolean);
  const раны = раныИз(люди);
  const оружие = оружиеИз(люди);
  const ад = адреналин(cb.ad), нв = выдержка(cb.nv), погоня = погоняИз(cb.ch);
  // Строка боя: этап и очередь, действующий — первым.
  // Значки этапов — линейные (view-icons.js), цвет этапа — акцентом карточки.
  const ИКОНКА_ЭТАПА = { threat: 'alert', fight: 'swords', pause: 'pause', chase: 'run', over: 'check' };
  const строка = `<div class="hud-cb-line">${этап ? `<span class="hud-cb-stage is-${этап[0]}" data-edit="cb/st">${медаль(ИКОНКА_ЭТАПА[этап[0]] || 'swords')}<span><small>сейчас</small>${этап[2]}</span></span>`
    // Этап не из списка — слово модели и запасной значок, а не пустота.
    : пусто(cb.st) ? '' : `<span class="hud-cb-stage is-own" data-edit="cb/st">${медаль(запаснойЗначок()(cb.st))}<span><small>сейчас</small>${escapeHtml(String(cb.st).trim())}</span></span>`}`
    + (очередь.length ? `<span class="hud-cb-queue" aria-label="Очередь">${очередь.map((к, i) => `<span class="${i === 0 ? 'is-now' : ''}">${i === 0 ? '▶ ' : ''}${escapeHtml(к)}</span>`).join('<i aria-hidden="true">›</i>')}</span>` : '') + `</div>`;
  const список = участники.map(п => `<li class="s-${п.сторона} st-${п.состояние}">${лицо(п.имя)}<b>${escapeHtml(имяКоротко(п.имя))}</b><small><i class="side">${п.сторонаСлово ? escapeHtml(п.сторонаСлово) : { ally: 'свой', enemy: 'враг', neutral: 'нейтрал' }[п.сторона]}</i><i class="dist d-${п.дист}">${п.дистСлово ? escapeHtml(п.дистСлово) : { close: 'вплотную', step: 'шаг', room: 'через комнату', far: 'далеко' }[п.дист]}</i>${п.вРуках ? `<i class="hold">${escapeHtml(п.вРуках)}</i>` : ''}</small><em>${п.состояниеСлово}</em></li>`).join('');
  const схема = участники.length ? `<div class="hud-cb-map">${кольца(участники, очередь[0])}<ul class="hud-cb-people">${список}</ul></div>` : '';
  const чьё = (кто, код) => гдеПравка('cs', кто === 'Вы' ? getSafeUserName() : кто, код);
  // Силуэт с ранами — у каждого, у кого раны.
  const поЛюдям = [...new Set(раны.map(р => р.кто))];
  const силуэты = поЛюдям.map(кто => {
    const мои = раны.filter(р => р.кто === кто);
    const кровь = Math.max(0, ...мои.map(р => р.кровь));
    // Место не названо или не узнано — метка рядом с силуэтом, у каждой раны своя.
    const рядом = раздача(РЯДОМ.length);
    const метки = мои.map(р => р.точка ? р : { ...р, точка: РЯДОМ[рядом(р.что)], вне: true }).map(р => `<g class="w w-${р.вид}${р.вне ? ' is-near' : ''} t${р.тяжесть}${р.обездвижено ? ' is-immobile' : ''}"><circle cx="${р.точка[0]}" cy="${р.точка[1]}" r="${2.4 + р.тяжесть * 1.3}"/>${р.обездвижено ? `<path d="M${р.точка[0] - 6} ${р.точка[1] - 6}l12 12m0-12l-12 12"/>` : ''}<title>${escapeHtml(р.видСлово + ': ' + р.что + (р.зона ? ' (' + р.зона + ')' : ''))}</title></g>`).join('');
    // Прогноз заживления (render/life-combat.js) — по прошлым ходам.
    const прогноз = (р) => (Array.isArray(время.заживление) ? время.заживление : []).find(з => з.кто === р.кто && String(з.nm).toLowerCase() === String(р.что).toLowerCase());
    const подписи = мои.map(р => `<li class="t${р.тяжесть}"><i aria-hidden="true">${рисунокЗнака(р.знак)}</i>${escapeHtml(р.что)} ${р.зона ? `<small>${escapeHtml(р.зона)}</small> ` : ''}${прогноз(р) ? `<small class="hud-cb-heal">${escapeHtml(прогноз(р).текст)}</small>` : ''}${р.обездвижено ? '<small>обездвижено</small>' : ''}</li>`).join('');
    return `<div class="hud-cb-body"${чьё(кто, 'Ill')}><b>${escapeHtml(кто)}</b><div class="hud-cb-body-row"><svg class="hud-cb-sil" viewBox="0 0 60 132" aria-hidden="true"><path class="sil" d="${СИЛУЭТ}"/>${метки}</svg><ul>${подписи}</ul></div>`
      + (кровь ? `<div class="hud-cb-blood" aria-label="Кровопотеря"><span>Кровопотеря</span><i class="b${кровь}" style="--b:${кровь / 3}"></i><small>${кровь >= 3 ? 'опасная' : 'есть'}</small></div>` : '') + `</div>`;
  }).join('');
  // Оружие: заряд точками, «спрятано» — перечёркнутым глазом.
  const взятьОружие = раздача(СКОЛЬКО_ЗАПАСНЫХ.оружие), взятьВыдержку = запаснойЗначок();
  const стволы = оружие.map(о => {
    const точек = о.из || (о.заряд !== null ? Math.max(о.заряд, Math.min(12, о.заряд)) : 0);
    const заряд = о.заряд !== null ? `<span class="hud-cb-ammo" aria-label="Заряд ${о.заряд}${о.из ? ' из ' + о.из : ''}">${Array.from({ length: Math.min(12, точек) }, (_, i) => `<i class="${i < о.заряд ? 'on' : ''}"></i>`).join('')}</span>` : '';
    return `<div class="hud-cb-weapon${о.спрятано ? ' is-hidden' : ''}"${чьё(о.кто, 'I')}>${свой ? '' : `<span class="dkl-arm" aria-hidden="true">${рисунокОружия(о.что, взятьОружие)}</span>`}<b>${escapeHtml(о.что)}</b><small>${escapeHtml(о.кто)}${о.состояние ? ' · ' + escapeHtml(о.состояние) : ''}</small>${заряд}${о.спрятано ? '<span class="hud-cb-hidden" title="Спрятано"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20L20 4"/></svg>спрятано</span>' : ''}</div>`;
  }).join('');
  // Адреналин и отходняк.
  const конченоМин = этап && этап[0] === 'over' ? время.конченоМинут : null;
  const адреналинHtml = ад.map(а => {
    const позже = а.уровень >= 70 && а.безБоли ? '<small class="hud-cb-later">боль придёт позже</small>' : '';
    let откат = '';
    if (конченоМин !== null && конченоМин !== undefined && а.уровень >= 50) {
      const осталось = Math.round(20 - конченоМин);
      откат = осталось > 0 ? `<small class="hud-cb-later">отпустит примерно через ${осталось} мин</small>` : '<small class="hud-cb-later is-crash">откат: слабость, дрожь, тошнота</small>';
    }
    return `<div class="hud-cb-ad lv-${а.уровень >= 70 ? 'hi' : а.уровень >= 40 ? 'mid' : 'lo'}"><b>${escapeHtml(имяКоротко(а.имя))}</b><span class="hud-cb-adbar">${свой ? '' : пульсАдреналина(а.уровень)}<i style="width:${а.уровень}%"></i></span><em>${а.уровень}</em>${позже}${откат}</div>`;
  }).join('');
  const выдержкаHtml = нв.map(н => `<div class="hud-cb-nerve"><b>${escapeHtml(имяКоротко(н.имя))}</b><span>${н.незнакомая ? `<em class="dkl-nv-own">${ико(взятьВыдержку(н.текст))}${escapeHtml(н.текст)}</em>` : ВЫДЕРЖКА.map(([к, , слово], i) => `<i class="n-${к}${i === н.ступень ? ' is-now' : ''}" title="${слово}">${i === н.ступень ? слово : ''}</i>`).join('')}</span></div>`).join('');
  const укрытия = пусто(cb.cv) ? '' : `<ul class="hud-cb-cover">${String(cb.cv).split(';').map(x => x.trim()).filter(Boolean).map(x => { const [что, ...как] = x.split(/[:：]/); return `<li>${свой ? '' : ЩИТ}<b>${escapeHtml(что.trim())}</b>${как.length ? `<small>${escapeHtml(как.join(':').trim())}</small>` : ''}</li>`; }).join('')}</ul>`;
  const погоняHtml = погоня ? `<div class="hud-cb-chase">${погоня.дистанция !== null ? `<div class="hud-cb-track" aria-label="Дистанция ${погоня.дистанция} из 100"><span>догнали</span><i class="hud-cb-runner" style="left:${погоня.дистанция}%"></i>${(время.событияПогони || []).map(е => `<i class="hud-cb-evt" style="left:${е.д}%" title="${escapeHtml(е.текст)}"></i>`).join('')}<span>оторвались</span></div>` : ''}`
    + `<p>${[погоня.куда && `Куда: ${escapeHtml(погоня.куда)}`, погоня.мешает && `мешает: ${escapeHtml(погоня.мешает)}`, погоня.событие && escapeHtml(погоня.событие)].filter(Boolean).map(ч => `<span>${ч}</span>`).join('')}</p></div>` : '';
  const В_HUD = { run: 'ch', target: 'pt', bolt: 'ad', head: 'nv', shield: 'cv' };
  const раздел = (з, т, тело) => тело ? `<section class="hud-v-card hud-cb-sec" data-bp="бой:${з}"${В_HUD[з] ? гдеПравка('cb', В_HUD[з]) : ''}><div class="hud-v-head"><b>${медаль(з)}${т}</b></div>${тело}</section>` : '';
  // Новый вид показывает людей, ход и погоню по-своему; остальное прежнего
  // вида — раны с зонами и кровопотерей, заряд оружия, «боль придёт позже» и
  // откат, выдержка, укрытия — идёт под ним сразу, как в «Кольцах», без
  // «Подробнее». Разделы одеты в стиль вида (css/story-views.css, .is-view-*).
  // Укрытия файтинг и планшет уже рисуют сами.
  // Больше трёх записей — под «Ещё N из M» (events.js, ЗАПИСИ).
  const перечень = (строки) => строки ? `<div class="hud-cb-list">${строки}</div>` : '';
  if (свой) {
    const своиУкрытия = вид === 'fight' || вид === 'tac';
    const ниже = раздел('drop', 'Раны', перечень(силуэты)) + раздел('dagger', 'Оружие', перечень(стволы))
      + раздел('bolt', 'Адреналин', перечень(адреналинHtml)) + раздел('head', 'Выдержка', перечень(выдержкаHtml)) + (своиУкрытия ? '' : раздел('shield', 'Укрытия и что под рукой', укрытия));
    return `<div class="hud-tab-content${active ? ' active' : ''}" id="content-${uid}"><div class="hud-body hud-cb hud-v hud-cb-alt is-view-${вид}${этап ? ' is-' + этап[0] : ''}">${свой.replace('<div ', '<div data-bp="бой:вид" ')}${ниже}</div></div>`;
  }
  return `<div class="hud-tab-content${active ? ' active' : ''}" id="content-${uid}"><div class="hud-body hud-cb hud-v${этап ? ' is-' + этап[0] : ''}">${строка}`
    + раздел('run', 'Погоня', погоняHtml) + раздел('target', 'Кто где', схема) + раздел('drop', 'Раны', перечень(силуэты)) + раздел('dagger', 'Оружие', перечень(стволы))
    + раздел('bolt', 'Адреналин', перечень(адреналинHtml)) + раздел('head', 'Выдержка', перечень(выдержкаHtml)) + раздел('shield', 'Укрытия и что под рукой', укрытия)
    + `</div></div>`;
}
