/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "prompt_js";
export const __webpack_esm_ids__ = ["prompt_js"];
export const __webpack_esm_modules__ = {

  "./prompt.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {



__webpack_require__.d(__webpack_exports__, {
  buildDynamicPrompt: () => (  buildDynamicPrompt),
  "наЯзыкеТаблицы": () => (  наЯзыкеТаблицы),
  "подключить": () => (  подключить),
  "промптТелефона": () => (  промптТелефона)
});

__webpack_require__.r(__webpack_exports__);


var settings = __webpack_require__("./settings.js");

var omega_chat = __webpack_require__("./omega-chat.js");

var phone_owner = __webpack_require__("./phone-owner.js");

var phone_st_link = __webpack_require__("./phone-st-link.js");

var era = __webpack_require__("./era.js");

var powers = __webpack_require__("./render/powers.js");

var i18n = __webpack_require__("./i18n.js");
;









const ЗАМЕНЫ = [

  ['e.g. «кедр, дым, мёд»', 'e.g. «cedar, smoke, honey»'],
  ['e.g. «4 — тревога»', 'e.g. «4 — anxiety»'],
  ['e.g. «пластырь, до 22:00»', 'e.g. «patch, until 22:00»'],

  ['e.g. огонь, вода, земля, воздух, духи', 'e.g. fire, water, earth, air, spirits'],
  ['e.g. огненная магия, иллюзии, порталы, целительство, обереги, проклятия', 'e.g. fire magic, illusions, portals, healing, wards, curses'],
  ["'nm: отдача — <stage>'", "'nm: backlash — <stage>'"],
  ['головокружение (passes in about an hour), кровь из носа (about 3 hours), обморок (out cold', 'dizziness (passes in about an hour), nosebleed (about 3 hours), fainting (out cold'],
  ['), тяжёлая травма (', '), severe injury ('],

  ['-100 Заклятые враги, -80 Враги, -60 Неприязнь, -40 Недоверие, -20 Холодок, 0 Настороже, 20 Знакомые, 40 Симпатия, 60 Близкие, 80 Родные', '-100 Sworn enemies, -80 Enemies, -60 Hostile, -40 Distrust, -20 Cold, 0 Wary, 20 Acquainted, 40 Fond, 60 Close, 80 Kindred'],

  ["e.g. 'член 19 см, толстый'", "e.g. 'penis 19 cm, thick'"],
  ["e.g. '19 см, толстый'", "e.g. '19 cm, thick'"],

  ['- 🌍 LANG: write values in Russian; character names follow "N".', '- 🌍 LANG: write values in English; character names follow "N".'],


  ['Write all HUD values in Russian, even if', 'Write all HUD values in English, even if'],
  ['the HUD expands them into Russian itself', 'the HUD expands them into words itself'],
  ['The place is in Russian words', 'The place is in English words'],


  ['values in Russian, and where a field asks', 'values in English, and where a field asks'],
  ['values in Russian, or the whole English word', 'values in English, or the whole English word'],
  ['are ordinary Russian words', 'are ordinary English words'],
  ['Zones are ordinary Russian body-part words', 'Zones are ordinary English body-part words'],


  ['«Вчера, 22:30»', '«Yesterday, 22:30»'],
  ['«Позавчера, 19:05»', '«Two days ago, 19:05»'],
  ['[VOICE_0:42] Перезвони мне | 21:40', '[VOICE_0:42] Call me back | 21:40'],
  ['[PHOTO: селфи в примерочной, новое платье] Ну как? | 18:20', '[PHOTO: a selfie in the fitting room, a new dress] Well? | 18:20'],
  ['[VIDEO_0:23: снимает на бегу, кричит и смеётся] Смотри! | 18:22', '[VIDEO_0:23: filming on the run, shouting and laughing] Look! | 18:22'],
  ['[REPLY: Лена :: Ты придёшь?] Да, буду к восьми | 20:01', '[REPLY: Lena :: Are you coming?] Yes, I\'ll be there by eight | 20:01'],
  ['[FWD: Отдел кадров] Совещание переносится | 20:03', '[FWD: HR] The meeting is postponed | 20:03'],
  ['[BY: Лена] Не пиши ему больше | 23:10', '[BY: Lena] Stop texting him | 23:10'],
  ['[BY: Лена :: прочла всю переписку и заблокировала контакт] | 23:12', '[BY: Lena :: read the whole chat and blocked the contact] | 23:12'],
  ['[TRANSFER: 500 ₽ ;; на такси] | 20:07', '[TRANSFER: 500 $ ;; for a taxi] | 20:07'],
  ['[POLL: Куда идём в пятницу? ;; Кафе = Лена, Петя ;; Кино = Мира ;; Никуда] | 20:05', '[POLL: Where are we going on Friday? ;; Café = Lena, Pete ;; Cinema = Mira ;; Nowhere] | 20:05'],


  ['21:40 | поздний вечер', '21:40 | late evening'],
  ['мелкий дождь, +6°C, ветер с реки', 'light rain, +6°C, wind from the river'],
  ["e.g. 'Пятница, 17.10.2025'", "e.g. 'Friday, 17.10.2025'"],

  ['«свой макларен»', '«his McLaren»'],
  ['уважают, презирают, боятся', 'respect, despise, fear'],
  ['«1) Вера может первой позвонить брату; 2) или промолчать — и тогда Глеб узнает всё от соседей»', '«1) Vera may call her brother first; 2) or keep quiet — and then Gleb hears it all from the neighbors»'],
  ['«ёлочки»', '«guillemets»'],


  ["'М' or 'Ж'", "'M' or 'F'"],
  ["'м' (мужчина) or 'ж' (женщина)", "'m' (male) or 'f' (female)"],
  ["'м' — {{user}} is a man", "'m' — {{user}} is a man"],
  ['голова, грудь, спина, левое плечо, правое бедро…', 'head, chest, back, left shoulder, right thigh…'],
  ['14:30 - встреча с юристом', '14:30 - meeting with a lawyer'],
  ['Павел: муж, любит, но боится', 'Pavel: husband, loves him but is afraid of him'],
  ['tn: спор | укол | ссора | крик | холод | примирение', 'tn: argument | jab | quarrel | shouting | cold | reconciliation'],
  ['ещё не закончилось', 'not over yet'],
  ['Потерять Веру: high; Отец узнает: moderate', 'Losing Vera: high; Father finds out: moderate'],
  ['fear: Потерять Веру — strength: high', 'fear: Losing Vera — strength: high'],
  ['Потерять Веру: high', 'Losing Vera: high'],
  ['Вера: 82; Павел: 9', 'Vera: 82; Pavel: 9'],
  ['Вера: 82 (выручила, когда никто не пришёл)', 'Vera: 82 (helped when no one else came)'],
  ['Вера: 40 (!накричала при всех)', 'Vera: 40 (!yelled at him in front of everyone)'],
  ['Шрам: левая бровь — тонкая белая полоса | получен: в 14 лет, драка', 'Scar: left eyebrow — a thin white line | obtained: at 14, a fight'],
  ['Несмотря на угрозы и обещания расправы, он осторожно, почти нежно перебинтовывает ей правую руку, словно боится сделать больно', 'For all his threats and promises of revenge, he bandages her right hand carefully, almost tenderly, as if afraid to hurt her'],
  ["'| получен: <date, age or event>'", "'| obtained: <date, age or event>'"],
  ["'| получен: <when>'", "'| obtained: <when>'"],
  ['Синяк: левое предплечье — желтеет по краям, ноет при нажатии | 5d; Ссадины: костяшки правой руки — подсохли корочкой | 2d', 'Bruise: left forearm — yellowing at the edges, aches when pressed | 5d; Scrapes: knuckles of the right hand — scabbed over | 2d'],


  ['lb: течёт так, что внутренняя сторона бёдер блестит, бельё промокло ещё в прелюдии, каждое движение отдаётся влажным звуком', 'lb: so wet the inner thighs glisten, the underwear soaked through during foreplay, every movement makes a wet sound'],
  ['pb: гладко выбрита, узкая полоска светлых волос над клитором, кожа нежная после бритья', 'pb: smoothly shaved, a narrow strip of light hair above the clitoris, the skin soft after shaving'],
  ['lb: влажно', 'lb: wet'],
  ['pb: ухоженный', 'pb: groomed'],
  ['на боку, он сзади, рука на её горле, двигается медленно и глубоко', 'on her side, he is behind her, a hand on her throat, moving slowly and deep'],
  ['condom: порвался на втором заходе, заметили не сразу', 'condom: broke on the second go, they didn\'t notice right away'],
  ['none: оба знают и идут на риск', 'none: both know and take the risk'],
  ['85: сбивается дыхание, бёдра дрожат, шепчет «не останавливайся»', '85: her breath catches, her thighs tremble, she whispers «don\'t stop»'],
  ['Стоны: 8 — низкие, срываются на всхлип при толчке; Скрип кровати: 5 — ритмичный', 'Moans: 8 — low, breaking into a sob with each thrust; Creaking bed: 5 — rhythmic'],
  ['Шея: 9 peak — губы и зубы, кожа горит; Бёдра: 6 rising — дрожат под его ладонью', 'Neck: 9 peak — lips and teeth, the skin burns; Thighs: 6 rising — trembling under his palm'],
  ['Шея: 9 — горит от его губ; Бёдра: 7 — дрожат под ладонью', 'Neck: 9 — burning from his lips; Thighs: 7 — trembling under the palm'],
  ['or не думая; st: на месте | сдвинуто | снято | потеряно', 'or without thinking; st: on | moved | off | lost'],
  ['Ролевые игры: охотно, сценарий врач-пациент; Связывание: только сама сверху', 'Role-play: eagerly, a doctor-patient scenario; Bondage: only when she is on top'],
  ['Чулки: обязательное условие; Шея: сильный триггер', 'Stockings: a must; Neck: strong trigger'],
  ['Боль: панический страх; Втроём: не делится', 'Pain: panic fear; Threesome: doesn\'t share'],
  ['Спешка: сразу теряет настрой', 'Rushing: loses the mood at once'],
  ['Молча обнять и не говорить ни слова — любые слова разрушат ощущение сейчас', 'Hold her in silence and say nothing — any words would break the feeling now'],
  ['«не останавливайся»', '«don\'t stop»'],


  ['главный персонаж', 'main character'],
  ['вход в Брэдшоу-холл', 'entrance to Bradshaw Hall'],
  ['Не брать трубку', 'Don\'t pick up'],
  ['\'Любимая\', \'Сестрёнка\', \'Папа\', \'Босс\'', '\'My love\', \'Sis\', \'Dad\', \'Boss\''],
  ['saved as \'Автосервис\'', 'saved as \'Car service\''],
  ['Смотрели вчера в 23:40', 'Watched yesterday at 23:40'],
  ['Кофейня на углу', 'Coffee shop on the corner'],
  ['Перевод от [имя]', 'Transfer from [name]'],
  ['День рождения [имя]', 'Birthday of [name]'],
  ['Дом [имя]', 'Home of [name]'],
  ['Сегодня, 14:30', 'Today, 14:30'],
  ['Совет директоров', 'Board meeting'],
  ['Фестиваль огней', 'Festival of lights'],
  ['Сегодня, к обедне', 'Today, by mass'],
  ['3 зол, 14 сер, 27 мед', '3 gold, 14 silver, 27 copper'],
  ['Постой в «Хромом гусе»', 'Lodging at the «Lame Goose»'],
  ['«Хромом гусе»', '«Lame Goose»'],
  ['Жалованье от лорда', 'Wages from the lord'],
  ['Подкуп стражника', 'Bribing a guard'],
  ['красный воск, вепрь дома Эштон', 'red wax, the boar of House Ashton'],
  ['конверт с маркой Лиссабона', 'an envelope with a Lisbon stamp'],
  ['сургуч с инициалами', 'sealing wax with initials'],
  ['в конюшне за перегородкой', 'in the stable behind the partition'],
  ['под окном трапезной', 'under the refectory window'],
  ['рыжий кот', 'ginger cat'],
  ['ворон-фамильяр', 'raven familiar'],
  ['боевой дрон', 'combat drone'],
  ['дочь Веры и Глеба', 'daughter of Vera and Gleb'],
  ['Доллар | 92,4 ₽ | +0,3', 'Euro | 1.08 $ | +0.3'],
  ['Хлеб | 64 ₽ | подорожал', 'Bread | 3.50 $ | got pricier'],
  ['Засос: шея слева — наливается фиолетовым, ноет | 5d; Следы ногтей: спина — красные полосы | 2d', 'Hickey: left side of the neck — turning purple, aching | 5d; Nail marks: back — red lines | 2d'],
  ['кредиты, эдди, крышки.', 'credits, eddies, caps.'],
  ['(отец, сестра, отчим… the same)', '(father, sister, stepfather… the same)'],
  ['(муж, сестра, отчим)', '(husband, sister, stepfather)'],
  ['(возлюбленная, начальник, соперник, незнакомка, спасительница, одержимость)', '(beloved, boss, rival, stranger, rescuer, obsession)'],
  ['однокурсница, одноклассник, коллега', 'classmate, schoolmate, colleague'],
  ["her side 'мой преподаватель', 'научный руководитель', his side 'его студентка', 'ученица'; never just 'студентка'", "her side 'my professor', 'my supervisor', his side 'his student', 'his pupil'; never just 'student'"],
  ["'Вера: одержимость, не может перестать следить за ней'", "'Vera: obsession, can't stop watching her'"],
  ["'Вера: соседка, выручила его с ключами и раздражает своей прямотой'", "'Vera: neighbor, helped him out with the keys and annoys him with her bluntness'"],
  ["('девушка на диване')", "('the girl on the couch')"],
  ['[неразборчиво]', '[illegible]'],
  ['12 дней', '12 days'],
  ['3 месяца', '3 months'],


  ['угроза | схватка | пауза | погоня | кончено', 'threat | fight | pause | chase | over'],
  ['write кончено for one turn', 'write over for one turn'],
  ['<своя | враг | нейтрал>; <вплотную | шаг | через комнату | далеко>', '<ally | enemy | neutral>; <close | step | across the room | far>'],
  ['<цел | ранен | оглушён | вне строя>', '<unharmed | wounded | stunned | out of action>'],
  ['<действует | дрожит | замер | паникует | бежит>', '<acting | shaking | freezing | panicking | fleeing>'],
];


const СЛОВА = [
  ["'Универ'", "'Uni'"], ["'Аренда'", "'Rent'"], ["'Вчера'", "'Yesterday'"], ["'прерывистый'", "'broken'"],
  ["'к вечерне'", "'by vespers'"], ["'на рассвете'", "'at dawn'"], ["'в полдень'", "'at noon'"],
  ["'кроны'", "'crowns'"], ["'флорины'", "'florins'"], ["'денье'", "'deniers'"], ["'-2 сер'", "'-2 silver'"], ["'+1 зол'", "'+1 gold'"],
  ["'ухоженный'", "'groomed'"], ["'стандартно'", "'standard'"], ["'влажно'", "'wet'"], ["'да'", "'yes'"], ["'Вы'", "'You'"],
  ['фон}', 'background}'],
];


function промптНаАнглийском(текст) {
  let s = String(текст || '');
  for (const [ru, en] of ЗАМЕНЫ) if (s.includes(ru)) s = s.split(ru).join(en);
  for (const [ru, en] of СЛОВА) if (s.includes(ru)) s = s.split(ru).join(en);
  return s;
}




var hud_expand = __webpack_require__("./hud-expand.js");

var conception = __webpack_require__("./render/conception.js");

var sti = __webpack_require__("./render/sti.js");

var omega_heat = __webpack_require__("./render/omega-heat.js");

var omegaverse = __webpack_require__("./render/omegaverse.js");

var omega_kinds = __webpack_require__("./omega-kinds.js");

var history_analyzer = __webpack_require__("./history-analyzer.js");

var babies = __webpack_require__("./render/babies.js");

var milestones = __webpack_require__("./render/milestones.js");
;












const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const имя = (о) => String((о && о.N) || '').trim();






function детиСнимка(снимок, порогДней, сценаMs = null, помнит = new Map()) {
  const out = { малыши: [], выросли: [], безВозраста: [] };
  const возраст = (о) => {
    const д = помнит.get(имя(о).toLowerCase());
    if (Number.isFinite(д) && сценаMs !== null && сценаMs >= д) return Math.round((сценаMs - д) / 864e5);
    return (0,babies .Vf)(о.A, сценаMs);
  };
  for (const о of Array.isArray(снимок?.bb) ? снимок.bb : []) {
    if (!объект(о) || !имя(о)) continue;
    const д = возраст(о);
    (д === null ? out.безВозраста : д < порогДней ? out.малыши : out.выросли).push(имя(о));
  }
  for (const о of Array.isArray(снимок?.cs) ? снимок.cs : []) {
    if (!объект(о) || !имя(о)) continue;
    const д = возраст(о);
    if (д !== null && д < порогДней && !out.малыши.includes(имя(о))) out.малыши.push(имя(о));
  }
  return out;
}



const НЕ = '(?<![\\p{L}\\p{N}])';
const КОНЕЦ = '(?![\\p{L}\\p{N}])';

const СРАВНЕНИЕ = '(?<!(?:как|словно|будто|точно|like|as)\\s(?:(?:a|an|the)\\s)?)';
const МЛАДЕНЕЦ = new RegExp(`${НЕ}${СРАВНЕНИЕ}(?:новорожд[её]нн(?:ый|ая|ого|ой|ому|ую|ым|ые|ых)|младен(?:ец|ца|цу|цем|цы|цев)|груднич(?:ок|ка|ку|ком|ки|ков)|newborns?|infants?|toddlers?)${КОНЕЦ}`, 'iu');
const РЕБЁНОК = '(?:сын|доч|дет(?:и|ей|ям|ьми)|реб[её]н|малыш|кроха|мальчик|девочк|брат|сестр|племянни|близнец|двойняш|двойн|son|daughter|child|kid|baby|boy|girl|brother|sister|nephew|niece|toddler|twin|triplet)';
const СЛОВАМИ = [['полуторагодовал', 1.5], ['годовал', 1], ['двухлетн', 2], ['тр[её]хлетн', 3], ['четыр[её]хлетн', 4], ['пятилетн', 5], ['шестилетн', 6], ['семилетн', 7], ['восьмилетн', 8], ['девятилетн', 9], ['десятилетн', 10],
  ['one-year-old', 1], ['two-year-old', 2], ['three-year-old', 3], ['four-year-old', 4], ['five-year-old', 5]];
const ДО_СЛОВА = '(?:[\\s,-]+[\\p{L}-]+){0,2}?[\\s,-]+';
const ПРИЛАГАТЕЛЬНЫЕ = СЛОВАМИ.map(([к, лет]) => [new RegExp(`${НЕ}${к}\\p{L}*${ДО_СЛОВА}${РЕБЁНОК}`, 'iu'), лет]);
const ЧИСЛОМ = new RegExp(`${НЕ}(\\d{1,2})[-\\s]?(летн\\p{L}*|year[-\\s]old|месячн\\p{L}*|month[-\\s]old)${ДО_СЛОВА}${РЕБЁНОК}`, 'giu');

const ПОСЛЕ = new RegExp(`${НЕ}(?:сын|доч|реб[её]н|малыш)\\p{L}*[^.!?\\n]{0,20}?(?<![\\d.,])(\\d{1,2}|полтора|два|три)\\s*(мес\\p{L}*|год(?:а|ик\\p{L}*)?|months?|years?)${КОНЕЦ}(?!\\s*(?:назад|ago))`, 'giu');
const ЧИСЛО_СЛОВОМ = { полтора: 1.5, два: 2, три: 3 };


function ребёнокВТексте(текст, порогЛет) {
  const s = String(текст || '');
  if (!s.trim()) return false;
  if (МЛАДЕНЕЦ.test(s)) return true;
  for (const [rx, лет] of ПРИЛАГАТЕЛЬНЫЕ) if (лет < порогЛет && rx.test(s)) return true;
  for (const m of s.matchAll(ЧИСЛОМ)) if ((/^(?:мес|month)/i.test(m[2]) ? +m[1] / 12 : +m[1]) < порогЛет) return true;
  for (const m of s.matchAll(ПОСЛЕ)) {
    const n = ЧИСЛО_СЛОВОМ[m[1].toLowerCase()] ?? +m[1];
    if ((/^(?:мес|month)/i.test(m[2]) ? n / 12 : n) < порогЛет) return true;
  }
  return false;
}



;















const auto_sections_ = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const auto_sections_0 = '(?<![\\p{L}\\p{N}])';
const auto_sections_1 = '(?![\\p{L}\\p{N}])';




const НЕ_БЕРЕМЕННОСТЬ = new RegExp([
  `${auto_sections_0}не\\s+(?:была\\s+|стала\\s+|буду\\s+|будет\\s+)?(?:за)?берем\\p{L}*`,
  `${auto_sections_0}(?:от|против|без|нет|никакой|риск\\p{L}*)\\s+(?:нежелательной\\s+|незапланированной\\s+)?беременност\\p{L}*`,
  `${auto_sections_0}(?:not|never|isn't|wasn't|aren't|isn’t|wasn’t|aren’t)\\s+(?:been\\s+|get\\s+|getting\\s+)?pregnan\\p{L}*`,
  `${auto_sections_0}(?:risk\\s+of|prevent(?:s|ing)?|avoid(?:s|ing)?|against|no|without)\\s+(?:an?\\s+|unwanted\\s+)?pregnanc\\p{L}*`,
  `${auto_sections_0}pregnancy\\s+risks?${auto_sections_1}`,
  `${auto_sections_0}pregnant\\s+(?:pause|silence)${auto_sections_1}`,
].join('|'), 'giu');
const БЕРЕМЕННОСТЬ = new RegExp([
  `${auto_sections_0}(?:за)?берем\\p{L}*`,
  `${auto_sections_0}(?:жд(?:у|ё|е|а)\\p{L}*|ожида\\p{L}*)\\s+(?:\\p{L}+\\s+){0,2}?(?:реб[её]н\\p{L}*|малыш\\p{L}*|двойн\\p{L}*|тройн\\p{L}*|первенц\\p{L}*)`,
  `${auto_sections_0}(?:две|вторая|второй)\\s+(?:\\p{L}+\\s+)?полос\\p{L}*`,
  `${auto_sections_0}на\\s+сносях${auto_sections_1}`, `${auto_sections_0}(?:она|я|она\\s+уже|я\\s+уже)\\s+в\\s+(?:интересном\\s+)?положении${auto_sections_1}(?!\\s+(?:лёжа|лежа|стоя|сидя))`, `${auto_sections_0}в\\s+интересном\\s+положении${auto_sections_1}`,


  `${auto_sections_0}будет\\s+(?:\\p{L}+\\s+){0,2}?(?:реб[её]н\\p{L}*|малыш\\p{L}*|двойн\\p{L}*|тройн\\p{L}*|дочь|дочка|сын)${auto_sections_1}`,
  `${auto_sections_0}стан(?:у|ешь|ет|ем|ете)\\s+(?:\\p{L}+\\s+){0,2}?(?:отцом|папой|матерью|мамой|родителями|дедушкой|бабушкой|дедом)${auto_sections_1}`,
  `${auto_sections_0}(?:нос(?:ит|ишь|ила|ить)|ношу|вынашива\\p{L}*)\\s+(?:\\p{L}+\\s+){0,2}?(?:реб[её]н\\p{L}*|малыш\\p{L}*|дитя|двойн\\p{L}*|наследник\\p{L}*)${auto_sections_1}(?!\\s+на\\s+(?:руках|плечах))`,
  `${auto_sections_0}под\\s+(?:\\p{L}+\\s+)?сердцем${auto_sections_1}`, `${auto_sections_0}задержк\\p{L}*\\s+(?:\\p{L}+\\s+)?(?:в\\s+|на\\s+)?(?:\\d+|пять|шесть|семь|восемь|девять|десять|две|два|три|четыре)?\\s*(?:дн\\p{L}*|недел\\p{L}*|месяц\\p{L}*)`,
  `${auto_sections_0}(?:месячны[ех]|менструаци\\p{L}*)\\s+(?:\\p{L}+\\s+){0,2}?(?:нет|не\\s+было|не\\s+приш\\p{L}*|не\\s+начал\\p{L}*|задерж\\p{L}*)`, `${auto_sections_0}нет\\s+месячных${auto_sections_1}`,
  `${auto_sections_0}срок\\p{L}*\\s+(?:[—–-]\\s*)?(?:\\p{L}+|\\d+)\\s+(?:недел|месяц)\\p{L}*`, `${auto_sections_0}на\\s+(?:втором|третьем|четв[её]ртом|пятом|шестом|седьмом|восьмом|девятом)\\s+месяце${auto_sections_1}`,
  `${auto_sections_0}живот\\p{L}*\\s+(?:\\p{L}+\\s+){0,2}?округл\\p{L}*`, `${auto_sections_0}округл\\p{L}*\\s+живот\\p{L}*`, `${auto_sections_0}(?:роды|родам[и]?|родах|родила|родит|родишь|рожу)${auto_sections_1}`,
  `${auto_sections_0}токсикоз\\p{L}*`, `${auto_sections_0}\\p{L}+[ая]\\s+(?:уже\\s+)?в\\s+положении${auto_sections_1}(?!\\s+\\p{L})`, `${auto_sections_0}положительн\\p{L}*\\s+результат\\p{L}*`, `${auto_sections_0}тест\\p{L}*\\s+показал\\s+(?:плюс|две)`, `${auto_sections_0}(?:тест\\p{L}*\\s+(?:\\p{L}+\\s+){0,2}?положительн\\p{L}*|положительн\\p{L}*\\s+тест\\p{L}*)`, `${auto_sections_0}узи${auto_sections_1}`, `${auto_sections_0}схват(?:ки|ок|ками)${auto_sections_1}`, `${auto_sections_0}рожа(?:ет|ть|ю|ла|ешь)${auto_sections_1}`, `${auto_sections_0}роддом\\p{L}*`, `${auto_sections_0}залетела${auto_sections_1}`, `${auto_sections_0}выкидыш\\p{L}*`, `${auto_sections_0}аборт\\p{L}*`, `${auto_sections_0}триместр\\p{L}*`, `${auto_sections_0}отошли\\s+воды${auto_sections_1}`,
  `${auto_sections_0}positive\\s+(?:pregnancy\\s+|home\\s+)?tests?${auto_sections_1}`, `${auto_sections_0}tests?\\s+(?:is|was|came\\s+back|came\\s+out|turned\\s+out)\\s+positive${auto_sections_1}`, `${auto_sections_0}(?:ultrasounds?|sonograms?|contractions)${auto_sections_1}`, `${auto_sections_0}(?:in|into)\\s+labou?r${auto_sections_1}`,
  `${auto_sections_0}(?:having|have|carry(?:ing)?|carries|carried)\\s+(?:an?|his|her|your|my|our|their|\\p{L}+['’]s)\\s+(?:first\\s+)?(?:baby|child|twins|heir|son|daughter)${auto_sections_1}(?!\\s+(?:in|on|up|to|inside|back|home|through))`,
  `${auto_sections_0}(?:be|become|becoming)\\s+(?:an?\\s+)?(?:father|dad|daddy|mother|mom|mum|parents?|grandparents?|grandmother|grandfather)${auto_sections_1}`, `${auto_sections_0}with\\s+child${auto_sections_1}`, `${auto_sections_0}waters?\\s+(?:just\\s+|has\\s+|have\\s+)?bro(?:ke|ken)${auto_sections_1}`, `${auto_sections_0}due\\s+date${auto_sections_1}`,
  `${auto_sections_0}(?:weeks?|months?)\\s+along${auto_sections_1}`, `${auto_sections_0}period\\s+(?:is|was)\\s+(?:\\p{L}+\\s+){0,2}?late${auto_sections_1}`, `${auto_sections_0}missed\\s+(?:my|her|your|a)\\s+period${auto_sections_1}`, `${auto_sections_0}(?:gave|give|giving|given)\\s+birth${auto_sections_1}`,
  `${auto_sections_0}pregnan\\p{L}*`, `${auto_sections_0}expect(?:ing|ed|s)\\s+(?:an?\\s+|our\\s+|her\\s+|their\\s+|his\\s+)?(?:first\\s+)?(?:baby|child|twins|triplets)`, `${auto_sections_0}knocked\\s+up${auto_sections_1}`,
  `${auto_sections_0}(?:two|second)\\s+(?:pink\\s+|blue\\s+)?lines?\\s+(?:on|appeared|showed)`, `${auto_sections_0}miscarr\\p{L}*`, `${auto_sections_0}abortions?${auto_sections_1}`, `${auto_sections_0}morning\\s+sickness${auto_sections_1}`, `${auto_sections_0}baby\\s+bump${auto_sections_1}`, `${auto_sections_0}trimesters?${auto_sections_1}`,
  `${auto_sections_0}(?:she|i|you|had|have|has)\\s+conceived${auto_sections_1}`, `${auto_sections_0}incint\\p{L}*`, `${auto_sections_0}gr[áa]vid\\p{L}*`, `${auto_sections_0}ciąż\\p{L}*`,

  `${auto_sections_0}(?:нос(?:ит|ишь|ила|ил|ить)|ношу|вынашива\\p{L}*|жд(?:у|ё|е|а)\\p{L}*|ожида\\p{L}*)\\s+(?:\\p{L}+\\s+){0,2}?(?:щен\\p{L}*|волчат\\p{L}*|волч[её]н\\p{L}*|котят\\p{L}*|лисят\\p{L}*|дет[её]ныш\\p{L}*|помёт\\p{L}*|помет\\p{L}*|потомств\\p{L}*|дитя|реб[её]н\\p{L}*|малыш\\p{L}*)${auto_sections_1}(?!\\s+на\\s+(?:руках|плечах))`,
  `${auto_sections_0}(?:carry(?:ing)?|carries|carried|expect(?:ing|s|ed)?|having)\\s+(?:\\p{L}+(?:['’]s)?\\s+){0,2}?(?:pups?|cubs?|kits?|litter|whelps?|offspring|younglings?)${auto_sections_1}`, `${auto_sections_0}(?:heavy|swollen|full)\\s+with\\s+(?:pups?|cubs?|young|eggs?)${auto_sections_1}`,
  `${auto_sections_0}вагітн\\p{L}*`, `${auto_sections_0}цяжарн\\p{L}*`, `${auto_sections_0}embaraz\\p{L}*`, `${auto_sections_0}schwanger\\p{L}*`, `${auto_sections_0}enceintes?${auto_sections_1}`,
].join('|'), 'iu');


const сПробелами = (текст) => String(текст || '').replace(/[\u2800\u3164]/g, ' ').replace(/[\u200b-\u200d\u2060]/g, '');

function беременностьВТексте(текст) {
  const s = сПробелами(текст);
  return !!s.trim() && БЕРЕМЕННОСТЬ.test(s.replace(НЕ_БЕРЕМЕННОСТЬ, ' '));
}


const ПИТОМЕЦ = new RegExp([
  `${auto_sections_0}(?:кот|кота|коту|котом|коты|котов|котик\\p{L}*|кошк\\p{L}*|кошек|кот[её]н\\p{L}*)${auto_sections_1}`,
  `${auto_sections_0}(?:п[её]с|пса|псу|псом|псы|псов|п[её]сик\\p{L}*|собак\\p{L}*|собачк\\p{L}*|щен(?:ок|к\\p{L}*))${auto_sections_1}`,
  `${auto_sections_0}(?:питом(?:ец|ц\\p{L}*)|зверушк\\p{L}*|зверьк\\p{L}*|звер[её]к|фамильяр\\p{L}*)${auto_sections_1}`,
  `${auto_sections_0}(?:попуга\\p{L}*|хомя[кч]\\p{L}*|хор(?:[её]к|ьк\\p{L}*)|кроли[кч]\\p{L}*|черепах\\p{L}*|ястреб\\p{L}*|сокол\\p{L}*|жереб\\p{L}*|лошад\\p{L}*|кобыл\\p{L}*|кон(?:ь|я|ю|ём|ем))${auto_sections_1}`,
  `${auto_sections_0}(?:дрон\\p{L}*|робот\\p{L}*|андроид\\p{L}*)${auto_sections_1}`,
  `${auto_sections_0}(?:cats?|kittens?|kitty|dogs?|pupp(?:y|ies)|hounds?|pets?|familiars?|parrots?|hamsters?|ferrets?|rabbits?|bunny|tortoises?|turtles?|falcons?|hawks?|horses?|mares?|stallions?|pon(?:y|ies)|drones?|robots?)${auto_sections_1}`,
].join('|'), 'iu');
const питомецВТексте = (текст) => ПИТОМЕЦ.test(сПробелами(текст));


const СПОР = new RegExp([
  `${auto_sections_0}(?:по)?спор(?:ит|ят|ил\\p{L}*|ить|ю|ишь|им)?${auto_sections_1}`, `${auto_sections_0}(?:по|рас)?ссор\\p{L}*`, `${auto_sections_0}(?:по)?руга\\p{L}*`, `${auto_sections_0}скандал\\p{L}*`,
  `${auto_sections_0}(?:за|вы)?крич\\p{L}*`, `${auto_sections_0}(?:за|на)?ор(?:ёт|ет|ал\\p{L}*|ать)${auto_sections_1}`, `${auto_sections_0}(?:огрыз|рявк|вспыл|возраз|возраж|упрек|упр[её]к|обвин|оскорб|перебил|переби)\\p{L}*`,
  `${auto_sections_0}повы(?:сил|шая|шает|сив)\\p{L}*\\s+голос`, `${auto_sections_0}(?:претензи|конфликт|перепалк)\\p{L}*`,
  `${auto_sections_0}(?:argu(?:e|es|ed|ing|ment|ments)|quarrel\\p{L}*|shout\\p{L}*|yell\\p{L}*|scream\\p{L}*|snapp(?:ed|ing)|snaps|retort\\p{L}*|accus\\p{L}*|insult\\p{L}*|bicker\\p{L}*|fight(?:s|ing)?|fought)${auto_sections_1}`,
].join('|'), 'iu');
const спорВТексте = (текст) => СПОР.test(сПробелами(текст));


const ПЕРЕЕЗД = new RegExp([
  `${auto_sections_0}пере(?:езд|ех|езж|бра(?:л|т)|бир(?:а|у))\\p{L}*`, `${auto_sections_0}(?:ново)?сель\\p{L}*е${auto_sections_1}`, `${auto_sections_0}съе(?:х|зж)\\p{L}*`, `${auto_sections_0}въе(?:х|зж)\\p{L}*`, `${auto_sections_0}высел\\p{L}*`,
  `${auto_sections_0}нов(?:ая|ую|ой|ый|ом|ого)\\s+(?:квартир\\p{L}*|дом\\p{L}*|жиль[её]\\p{L}*)`, `${auto_sections_0}(?:снял|снима|сдал|сда[её]т|продал|купил)\\p{L}*\\s+(?:\\p{L}+\\s+){0,2}?(?:квартир\\p{L}*|дом|комнат\\p{L}*)`, `${auto_sections_0}(?:сосед\\p{L}*\\s+по\\s+квартире)`,
  `${auto_sections_0}mov(?:e|es|ed|ing)\\s+(?:in|out|into|to|house|together)${auto_sections_1}`, `${auto_sections_0}new\\s+(?:apartment|flat|house|home|place|roommate|flatmate)${auto_sections_1}`, `${auto_sections_0}relocat\\p{L}*`, `${auto_sections_0}evict\\p{L}*`, `${auto_sections_0}(?:rented|bought|sold)\\s+(?:an?\\s+|the\\s+|their\\s+)?(?:\\p{L}+\\s+)?(?:apartment|flat|house|room)${auto_sections_1}`,
].join('|'), 'iu');
const переездВТексте = (текст) => ПЕРЕЕЗД.test(сПробелами(текст));


const РАБОТА = new RegExp([
  `${auto_sections_0}(?:зарплат|увол|уволь|устро(?:ил|юсь|ит|иться)|повыс(?:или|ил|ят)|повышени|оклад|стипенди|пенси|кредит|ипотек|аренд|подработк)\\p{L}*`, `${auto_sections_0}нов(?:ая|ую|ой)\\s+работ\\p{L}*`, `${auto_sections_0}безработ\\p{L}*`,
  `${auto_sections_0}(?:salary|paycheck|wages?|hired|fired|quit|quits|resign\\p{L}*|promot\\p{L}*|raise|mortgage|loan|rent|stipend|pension|unemployed)${auto_sections_1}`, `${auto_sections_0}new\\s+job${auto_sections_1}`, `${auto_sections_0}got\\s+(?:the|a)\\s+job${auto_sections_1}`,
].join('|'), 'iu');
const работаВТексте = (текст) => РАБОТА.test(сПробелами(текст));



function чужоеПисьмо(текст) {
  const s = String(текст || '');
  const все = (s.match(/\p{L}/gu) || []).length, свои = (s.match(/[\p{Script=Cyrillic}\p{Script=Latin}]/gu) || []).length;
  return все >= 20 && свои < все / 2;
}


const непусто = (v) => { const s = String(v ?? '').trim(); return !!s && !/^(?:empty|none|nc|\[\]|\{\})$/i.test(s); };
const телефоны = (h) => [h && h.phn, auto_sections_(h && h.phx) ? h.phx.phn : null].filter(auto_sections_);

function доходыЗаписаны(h) {
  const к = телефоны(h).map(т => т.wl).filter(auto_sections_);
  return к.length > 0 && к.every(w => Array.isArray(w.inc) && Array.isArray(w.bil));
}

function памятьТекстом(h) {
  if (!auto_sections_(h)) return '';
  const люди = [...(Array.isArray(h.cs) ? h.cs : []), h.us].filter(auto_sections_);
  try { return [JSON.stringify(h.me || ''), ...люди.flatMap(о => [о.Ill, о.H]).map(v => String(v ?? ''))].join('\n'); } catch (_) { return ''; }
}


const ОСНОВА_РАЗДЕЛОВ = Object.freeze({ беременность: false, питомцы: false, спор: false, гороскоп: false, дом: false, доходы: false, циклПерсонажей: true, циклИгрока: true });




















function нужныеРазделы({ снимок = null, какЕсть = null, тексты = null, prgВСнимке = false, зачатие = false, домЗаписан = false, мирРазВДень = true, безМатки = null, чужойЯзык = false } = {}) {
  const всё = { беременность: true, питомцы: true, спор: true, гороскоп: true, дом: true, доходы: true, циклПерсонажей: true, циклИгрока: true };
  if (!auto_sections_(тексты) || чужойЯзык || чужоеПисьмо(тексты.сообщения)) return всё;
  const h = auto_sections_(какЕсть) ? какЕсть : null, с = auto_sections_(снимок) ? снимок : h;
  const сообщения = String(тексты.сообщения || ''), карточка = String(тексты.карточка || '');
  const люди = h ? (Array.isArray(h.cs) ? h.cs : []).filter(auto_sections_) : [];
  const игрок = h && auto_sections_(h.us) ? h.us : null;
  const все = игрок ? [...люди, игрок] : люди;
  const мужчина = (о, это) => { try { return typeof безМатки === 'function' && безМатки(о, { люди: все, игрок: это }) === true; } catch (_) { return false; } };
  return {
    беременность: prgВСнимке || зачатие || беременностьВТексте(сообщения) || беременностьВТексте(карточка) || беременностьВТексте(памятьТекстом(h)),

    питомцы: !!(с && Array.isArray(с.pet) && с.pet.length) || питомецВТексте(сообщения) || (!h && питомецВТексте(карточка)),
    спор: спорВТексте(тексты.последние ?? сообщения) || все.some(о => непусто(о.Vd)),
    гороскоп: !h || !мирРазВДень || !(auto_sections_(h.wd) && Array.isArray(h.wd.zd) && h.wd.zd.length),
    дом: !домЗаписан || переездВТексте(сообщения),
    доходы: !доходыЗаписаны(h) || работаВТексте(сообщения),

    циклПерсонажей: !люди.length || люди.some(о => !мужчина(о, false)),
    циклИгрока: !игрок || !мужчина(игрок, true),
  };
}




var deep_fields = __webpack_require__("./deep-fields.js");

var compact_fields = __webpack_require__("./compact-fields.js");
;



















const ЗАМЕНЫ_КОРОТКО = [

  ["The block holds ONLY valid JSON, starts exactly with [HUD] and ends exactly with [/HUD]. Wrap the JSON in a fenced block tagged \"json\" — the opening fence right after [HUD], the closing one right before [/HUD]; it keeps markdown from corrupting the JSON.",
   "The block is exactly [HUD], then a fenced block tagged \"json\" holding ONLY valid JSON, then exactly [/HUD] — the fence keeps markdown from corrupting the JSON."],

  [" Write the JSON on ONE line: no line breaks and no indentation between keys and values — the schema below is laid out on lines only for reading. A line break inside a text value is written as \\n.",
   " Write the JSON on ONE line, with no line breaks or indentation — the schema below is laid out on lines only for reading; a line break inside a text value is written as \\n."],

  ["- 🔤 CODES: keys and fixed labels — the part BEFORE \":\" — are short codes of 1-3 letters, each with exactly one meaning. Write them EXACTLY as given: same letters, same case, never translated or spelled out; the HUD expands them into Russian itself. Everything AFTER \":\" is written in full words: values in Russian, and where a field asks for one of the listed English words (weather, sign, status, outcome…), that whole word. The text in [brackets] only explains what goes there — never copy it. Words in <angle brackets> are placeholders: put real content in their place and never write the placeholder word itself — 'Потерять Веру: high', never 'fear: Потерять Веру — strength: high'. Free labels (names, body zones, activities, items, fears) are ordinary Russian words.",
   "- 🔤 CODES: keys and fixed labels (the part BEFORE \":\") are short codes with one meaning each — write them EXACTLY as given, same case, never translated or spelled out; the HUD expands them into Russian itself. AFTER \":\" go full words: values in Russian, or the whole English word where a field lists them (weather, sign, status, outcome…). [Brackets] only explain what goes there — never copy them. <Angle brackets> are placeholders for real content, never written themselves — 'Потерять Веру: high', never 'fear: Потерять Веру — strength: high'. Free labels (names, body zones, activities, items, fears) are ordinary Russian words."],

  [". Copying an unchanged field out in full is a mistake: the HUD restores it from the last HUD by itself. Any real change — an item used or moved, a bruise fading, a new memory or goal, a shift in trust — means the field in full with the update. No last HUD, or the person is not in it — in full. A field that was empty stays empty, never nc. In a field made of 'code: value' parts one unchanged part may be nc: 'nw: <new goal>; sn: nc'. Never write nc anywhere else.",
   ". Copying an unchanged field out in full is a mistake: the HUD restores it from the last HUD by itself. Any real change — an item used or moved, a bruise fading, a new memory or goal, a shift in trust — means the field in full with the update. No last HUD, or the person is not in it — in full. An empty field stays empty, never nc. In a field of 'code: value' parts one unchanged part may be nc: 'nw: <new goal>; sn: nc'; nc nowhere else."],

  ["- 📦 SCHEMA FIXED: emit every section and every field of the schema below, every turn. Empty means [] / {} / \"empty\" — never drop a key to say \"nothing changed\". The only exceptions are fields marked ",
   "- 📦 SCHEMA FIXED: every section and field of the schema below, every turn; empty is [] / {} / \"empty\", never a dropped key. Exceptions: fields marked "],

  ["- 📏 HOW MANY ITEMS: list fields have NO upper limit unless their description gives a size. Give as many items as the story actually supports — one item where four are obvious is a loss of information, including when a fuller description quietly folds several real things into one instead of splitting them by ;. More detail is never a reason for fewer items: it lengthens each item, it doesn't merge neighbours into it. A single-item list is almost always a sign you stopped too early. Aim for 3+ wherever the material allows.",
   "- 📏 HOW MANY ITEMS: list fields have NO upper limit unless their description gives a size. Give as many items as the story supports — one item where four are obvious, or several real things folded into one, loses information; more detail lengthens each item, it never merges neighbours. A single-item list usually means you stopped too early: aim for 3+ wherever the material allows."],

  ["- ⚠️ FORMATTING: use exactly these codes as keys. Quote speech and phrases inside a value with «ёлочки», never with straight double quotes — a raw \" ends the JSON string and cuts the text off; if one is unavoidable, escape it as \\\". Separate list items with ; — never with slashes — and never put ; inside a single item.",
   "- ⚠️ FORMATTING: use exactly these codes as keys. Quote speech inside a value with «ёлочки», never straight double quotes — a raw \" ends the JSON string (if unavoidable, escape it as \\\"). List items are separated by ; — never slashes, never a ; inside one item."],

  ["  \"Ap\": \"[appearance of {{user}} — same rules and order as for characters: 'М' or 'Ж', height, build, hair, eyes, skin, permanent marks; no mood, expression, pose or what they hold]\",",
   "  \"Ap\": \"[appearance of {{user}} — same rules as for characters]\","],

  ["  \"Prg\": \"[pregnancy of {{user}}, ONLY if pregnant — same format and rules as for characters: 'wk; due; fa; sy; knw; cnd; gnd; bnm; nmi; vis; crv; brn; lost']\",",
   "  \"Prg\": \"[pregnancy of {{user}}, ONLY if pregnant — same format and rules as for characters]\","],

  ["  \"Mns\": \"[menstrual cycle of {{user}}, ONLY with a uterus — same format and rules as for characters: 'cyd; cyl; phs; nxt; pms; dly; rsn'; while pregnant and until the period returns — only 'phs: paused']\",",
   "  \"Mns\": \"[menstrual cycle of {{user}}, ONLY with a uterus — same format and rules as for characters]\","],

  ["  \"Mrk\": \"[visible body marks on {{user}} — same format and rules as for characters: '<what>: <where> — <how it looks and feels now> | <fades in: 12h, 3d>', and for scars, tattoos, piercings, birthmarks '| получен: <when>' instead of a fade time; the same mark keeps the same name every turn and is never also in Ill; 'empty' when there are none]\",",
   "  \"Mrk\": \"[visible body marks on {{user}} — same format and rules as for characters]\","],

  ["Each 'code: value': 'ar: arousal and how it shows; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: where/how {{user}} touches and is touched now; rct: how the body reacts — flush, trembling, arching, clenching, goosebumps, sweat; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: anatomy — shape, size, colour, how it changes with arousal (for a man FIRST the penis's exact erect length in cm and its thickness, the same every turn, e.g. 'член 19 см, толстый'); lb: wetness — where, how much, sound and feel; ch: breasts and nipples, only if {{user}} is a woman — shape, size, hardness, sensitivity; flu: wetness, sweat, saliva, semen — where and how much; vl: how loud the sounds of the act are and what they are",
   "Each 'code: value': 'ar: arousal; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: touch now, given and received; rct: body reactions; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: anatomy — shape, size, colour, how it changes with arousal (for a man first the penis's exact length in cm and thickness, the same every turn, e.g. 'член 19 см, толстый'); lb: wetness — where, how much, sound and feel; ch: breasts and nipples, only if {{user}} is a woman; flu: fluids; vl: sounds of the act"],

  ["Each 'code: value': 'ar: arousal and how it shows; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: where/how {{user}} touches and is touched now; rct: how the body reacts — flush, trembling, arching, clenching, goosebumps, sweat; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: his anatomy — penis and balls: FIRST the penis's exact erect length in cm and its thickness, the same every turn, e.g. 'член 19 см, толстый'; then shape, colour, how they change with arousal; as: his anus — how tight or relaxed, stretched, wet, what it feels; flu: wetness, sweat, saliva, semen — where and how much; vl: how loud the sounds of the act are and what they are",
   "Each 'code: value': 'ar: arousal; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: touch now, given and received; rct: body reactions; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: his penis and balls — first exact length in cm and thickness, the same every turn, e.g. 'член 19 см, толстый', then shape, erection; as: his anus — tight or relaxed, stretched, what it feels; flu: fluids; vl: sounds of the act"],

  ["    \"VOICE: prefix the text with [VOICE_M:SS], e.g. '[Sender] -> [Recipient]: [VOICE_0:42] Перезвони мне | 21:40 | Unread'. For audio instead of typing — walking, crying, in a hurry. After the tag goes the transcript — never a voice message without words.\",\n    \"PHOTO: prefix with [PHOTO: what is in the shot], e.g. '[Sender] -> [Recipient]: [PHOTO: селфи в примерочной, новое платье] Ну как? | 18:20'. Text after the tag is the caption.\",\n    \"VIDEO: same idea for a clip — [VIDEO_M:SS: what happens on screen], e.g. '[Sender] -> [Recipient]: [VIDEO_0:23: снимает на бегу, кричит и смеётся] Смотри! | 18:22'. Duration is optional. Use it when the moment only makes sense in motion.\",\n    \"CALL: a call is an EVENT, not a line — '[Sender] -> [Recipient]: [CALL: incoming, missed]' or '[CALL: outgoing, answered, 4:12]'. Direction incoming/outgoing as seen from the owner; outcome answered/declined/missed; duration only when answered. Text after the tag becomes a short note.\",\n    \"REPLY: quoting an earlier line — [REPLY: Who :: what they said], e.g. '[Sender] -> [Recipient]: [REPLY: Лена :: Ты придёшь?] Да, буду к восьми | 20:01'. The name before :: is optional. Separator is ::, never |, because | already splits the line into text, time and status.\",\n    \"FORWARD: a message passed on from someone else — [FWD: who it came from], e.g. '[Sender] -> [Recipient]: [FWD: Отдел кадров] Совещание переносится | 20:03'.\",\n    \"SOMEONE ELSE AT THE PHONE: only when the scene really puts the owner's phone in another person's hands, never guessed and never the owner — [BY: who] before a message they typed from it; the line still goes out under the owner's name, e.g. '[Sender] -> [Recipient]: [BY: Лена] Не пиши ему больше | 23:10'. Something they did there without typing — read the chat, blocked this contact — is [BY: who :: what they did] with no text after it, what they did worded to follow their name in the past tense, and a block named as a block, e.g. '[Sender] -> [Recipient]: [BY: Лена :: прочла всю переписку и заблокировала контакт] | 23:12'.\",\n    \"POLL: a poll inside the chat — [POLL: Question ;; Option = Voter, Voter ;; Option with no votes], e.g. '[Sender] -> [Recipient]: [POLL: Куда идём в пятницу? ;; Кафе = Лена, Петя ;; Кино = Мира ;; Никуда] | 20:05'. Voters by name; never write percentages, they are calculated. Separator ;;, never |.\",",
   "    \"TAGS start the message text, right after '[Sender] -> [Recipient]: '. [VOICE_M:SS] — audio instead of typing (walking, crying, in a hurry), the transcript after it, never a voice message without words: [VOICE_0:42] Перезвони мне | 21:40 | Unread. [PHOTO: what is in the shot] — text after it is the caption: [PHOTO: селфи в примерочной, новое платье] Ну как? | 18:20. [VIDEO_M:SS: what happens on screen] — a clip, when the moment only makes sense in motion; duration optional: [VIDEO_0:23: снимает на бегу, кричит и смеётся] Смотри! | 18:22. [CALL: …] — a call is an EVENT, not a line: [CALL: incoming, missed] or [CALL: outgoing, answered, 4:12]; direction incoming/outgoing as seen from the owner, outcome answered/declined/missed, duration only when answered, text after it a short note. [REPLY: Who :: what they said] — quoting an earlier line, the name optional: [REPLY: Лена :: Ты придёшь?] Да, буду к восьми | 20:01; separator ::, never |, because | splits the line into text, time and status. [FWD: who it came from] — passed on from someone else: [FWD: Отдел кадров] Совещание переносится | 20:03. [POLL: Question ;; Option = Voter, Voter ;; Option with no votes] — voters by name, never percentages (they are calculated), separator ;;, never |: [POLL: Куда идём в пятницу? ;; Кафе = Лена, Петя ;; Кино = Мира ;; Никуда] | 20:05.\",\n    \"[BY: who] — SOMEONE ELSE AT THE PHONE, only when the scene really puts the owner's phone in another person's hands, never guessed and never the owner: before a message they typed from it, the line still under the owner's name — [BY: Лена] Не пиши ему больше | 23:10. Something they did there without typing (read the chat, blocked this contact) is [BY: who :: what they did] with no text after it, worded to follow their name in the past tense, a block named as a block — [BY: Лена :: прочла всю переписку и заблокировала контакт] | 23:12.\","],

  ["\"Keep ongoing conversations and unanswered messages alive turn to turn; incoming ones may go unanswered — busy, asleep, offline, ignoring. Unread, Deleted or Draft only when the story supports it: deleted keep their hidden text, drafts are unsent. Never invent placeholder chats or fake phone data. A message NOT from the day of sc.Dt carries its day in the time field — «Вчера, 22:30», «Позавчера, 19:05», «12.10, 14:05»; today's needs the clock only. Keep that day written the same way on later turns, so a chat spanning days stays sorted. The [VOICE_M:SS], [PHOTO: ...], [VIDEO: ...], [CALL: ...], [REPLY: ... :: ...], [FWD: ...] and [POLL: ... ;; ...] tags described for cm work here too. One line per message, as many as the conversation has.\"",
   "\"The same message rules and tags as in cm, except [BY: …]. One line per message, as many as the conversation has.\""],

  ["  {\"n\": \"[name of a companion that exists in the story — animal, familiar, drone, robot; one object each, [] when none]\", \"sp\": \"[species or kind, e.g. 'ginger cat', 'hunting falcon', 'combat drone']\", \"ag\": \"[age, e.g. '3 years', 'kitten, 4 months', 'old, 12 years'; for a machine or spirit — how long it has served or existed]\", \"eye\": \"[OPTIONAL eye colour, once known — it is remembered]\", \"wnt\": \"[what it wants right now, a few words — food, a walk, attention, to be left alone]\", \"trt\": \"[OPTIONAL its favourite treat or snack, if known]\", \"ow\": \"[owner, or whom it is bound to]\", \"md\": \"[mood right now in a word or two]\", \"cnd\": \"[condition in a phrase: health, tiredness, charge; wounds and illnesses go to inj]\", \"inj\": \"[ONLY if hurt or ill — one group per wound, illness or breakdown, separated by |: 'nm: what it is; zn: where on the body; sg: fresh, worsening, stable, healing or healed; rc: recovery 0-100%; hl: when it will heal, in story time; trt: how it is treated or should be; scr: the scar it will leave, if any'. The SAME name every turn, updated with story time; drop it once healed]\", \"scr\": \"[OPTIONAL scars from old wounds, every turn once any exist: '<what>: <where> — <how it was got>', separated by ;]\", \"fd\": \"[diet: what it eats or runs on, when last fed or charged — companions have their own needs: they eat, sleep, get hurt, react to the scene]\", \"bnd\": \"[bond with the owner, 0-100]\", \"skl\": \"[OPTIONAL its 3-4 most telling skills, tricks or quirks — a few words each, separated by ; — replace weaker ones instead of adding more every turn]\", \"nte\": \"[OPTIONAL what it is doing right now]\", \"lv\": \"[OPTIONAL needs 0-5 each: 'sat: satiety; eng: energy; cln: cleanliness; joy: mood' — a machine instead 'chg: charge; fix: working order; joy: mood']\"}",
   "  {\"n\": \"[name of a companion that exists in the story — animal, familiar, drone, robot; one object each, [] when none]\", \"sp\": \"[species or kind: 'ginger cat', 'hunting falcon', 'combat drone']\", \"ag\": \"[age: '3 years', 'kitten, 4 months'; a machine or spirit — how long it has existed]\", \"eye\": \"[OPTIONAL eye colour, once known]\", \"wnt\": \"[what it wants right now, a few words]\", \"trt\": \"[OPTIONAL favourite treat, if known]\", \"ow\": \"[owner, or whom it is bound to]\", \"md\": \"[mood in a word or two]\", \"cnd\": \"[health, tiredness, charge; wounds go to inj]\", \"inj\": \"[ONLY if hurt or ill — groups by |: 'nm: what; zn: where; sg: fresh, worsening, stable, healing or healed; rc: recovery 0-100%; hl: when it heals, in story time; trt: treatment; scr: the scar it leaves, if any'; the SAME name every turn, drop once healed]\", \"scr\": \"[OPTIONAL old scars, every turn once any exist: '<what>: <where> — <how it was got>', separated by ;]\", \"fd\": \"[what it eats or runs on, when last fed or charged — it has its own needs: eats, sleeps, gets hurt, reacts to the scene]\", \"bnd\": \"[bond with the owner, 0-100]\", \"skl\": \"[OPTIONAL its 3-4 most telling skills or quirks, a few words each, separated by ; — replace weaker ones instead of adding more]\", \"nte\": \"[OPTIONAL what it is doing right now]\", \"lv\": \"[OPTIONAL needs 0-5: 'sat: satiety; eng: energy; cln: cleanliness; joy: mood' — a machine 'chg: charge; fix: working order; joy: mood']\"}"],

  [' If {{user}} is absent from the scene, omit "us".', ''],

  [/- 🚪 ABSENT MAIN CHARACTERS: \{\{char\}\} and \{\{user\}\} have no reserved seat in the HUD\. When \{\{char\}\} is not in the scene — the story follows other people — leave \{\{char\}\} out of "cs" and write no diary, body diary or dream in \{\{char\}\}'s name this turn: nobody narrates events they did not witness\. The same goes for \{\{user\}\}( and "us")?\. Fill every section only with those actually present or acting this turn; an empty list is correct, never a reason to pull an absent main character in\./,
   (_, us) => `- 🚪 ABSENT MAIN CHARACTERS: {{char}} and {{user}} have no reserved seat in the HUD — fill every section only with those actually present or acting this turn. When the story follows other people, leave {{char}} out of "cs" and write no diary, body diary or dream in {{char}}'s name: nobody narrates events they did not witness. The same goes for {{user}}${us ? ' — no "us"' : ''}. An empty list is correct, never a reason to pull an absent main character in.`],

  [/^ {2}"Ill": "\[illnesses and injuries of \{\{user\}\}, ONLY if any — same format and rules as for characters: [^\n]*\]",$/m,
   '  "Ill": "[illnesses and injuries of {{user}}, ONLY if any — same format and rules as for characters]",'],

  ['  "Pp": "[after childbirth of {{user}}, ONLY if she has given birth — otherwise omit. Same format as for characters: \'bf: breast, formula or mixed; lfd: last breastfeed HH:MM; brs: breasts; sy: how she feels\']",',
   '  "Pp": "[after childbirth of {{user}}, ONLY if she has given birth, otherwise omit — same format as for characters]",'],

  [/^( {2}"UW": "\[user intimacy[^\n]*?)'\. Skip a code only/m,
   "$1' — a code shared with W means what it means there. Skip a code only"],


  ["-100 to 100 — below 0 is hostility, -100 a sworn enemy, 0 a wary stranger, 100 trust with one's life;",
   "from -100 (a sworn enemy) through 0 (a wary stranger) to 100 (trust with one's life);"],
  [" Each character has their own trust pace in TrP — slow (wary, distrustful, proud, hurt), normal or fast (open, warm, trusting), from their card and lore. The HUD holds trust to that pace: a turn without a key event raises it by at most",
   " The pace is TrP — slow (wary, proud, hurt), normal or fast (open, warm): a turn without a key event raises trust by at most"],
  ["Another relationship scale in the context (bond, affinity, affection, slow-burn tiers) measures feeling, not trust: Tr does not have to match it, and a tier like ally, friend or companion does not by itself mean high trust — a wary character can stay low while feeling close.",
   "Another relationship scale in the context (bond, affinity, slow-burn tiers) measures feeling, not trust: a wary character can stay low while feeling close."],
  ["An entry marked [held: <stage>] in the last HUD sits at the top of the stage the player has opened: keep that number and play the relation at that stage. Only on a turn whose key event earns the next stage, write one point above it — that asks the player, and the HUD holds the number until they agree.",
   "An entry marked [held: <stage>] in the last HUD is at the top of the stage the player has opened: keep that number and play that stage; only when a key event earns the next one, write one point above — that asks the player."],
  ["An entry marked [locked: <stage>] in the last HUD is fixed by the player: write it exactly as it is.",
   "An entry marked [locked: <stage>] is fixed by the player: write it exactly as it is."],

  [" The '(!…)' wound mark belongs only to Tr, never here.",
   " No '(!…)' mark here."],
  ["Never on a man: her husband, partner or the father gets no Prg — he is named in fa.",
   "Never on a man — the father is named in fa."],
  [" A lift from coffee, adrenaline or a stimulant drug is borrowed: while it works, eng and awk stay up whatever the hour; when it wears off (coffee after a few hours, adrenaline soon after the danger passes, a drug in Ill once it clears) comes the crash — eng and awk drop hard, below where they were before it.",
   " That lift is borrowed: while it works, eng and awk stay up whatever the hour; when it wears off comes the crash — both drop hard, below where they were."],
  ["visible body marks and physical aftermath — bruises, scratches, grazes, redness, soreness — every turn from appearance until they fade in story time.",
   "visible body marks — bruises, scratches, grazes, redness, soreness — until they fade in story time."],
  ["The fade time is how long it takes to heal, never how long ago it appeared ('5d' is not \"5 days ago\"); it is set once and counted from sc.Dt and sc.T — keep both accurate; the look changes as it heals.",
   "The fade time is how long it takes to heal, never how long ago it appeared; it is set once; the look changes as it heals."],

  ["Read the entry and name its real tone, different authors and days feel different: 'anger' only for open rage; a quiet grudge is contempt, revenge or indifference; annoyance is irritation; worry is nervous or stress.",
   "Name the entry's real tone: 'anger' only for open rage; a quiet grudge is contempt or indifference; worry is nervous or stress."],
  ["They are mere possibilities: the wind may blow somewhere else entirely, so never steer your story toward them, now or in later turns.",
   "They are only possibilities: never steer the story toward them, now or later."],
  [" — a university, a workplace, a country, a clan, gangs, police, guilds, noble houses, a court — regard ",
   " regard "],
  ["; groups only, never an individual character; one row per group, written only when its standing shifts or the group is new (REPUTATION AS UPDATES); nothing shifted — [].",
   "; one row per group (REPUTATION AS UPDATES)."],
  ["Intercepts are the OFF-SCREEN story: what others plan, fear, hide, trade or gossip about while the reply follows someone else. They may have nothing to do with this scene, pick up their own threads from earlier turns and move on without it; never a retelling of the reply. Never invent an intercept just to hand the protagonist information — it must be a conversation those people would plausibly have on their own",
   "Intercepts are the OFF-SCREEN story: what others plan, fear, hide or gossip about on their own, with threads that move on without this scene; never a retelling of the reply, never invented just to hand the protagonist information"],

  ["A phone holds EVERYONE the owner would realistically have a number for — family, friends, team or crew, classmates, coworkers, the landlord, services — known from the character card, the persona, lorebook entries, relations and the whole story, not only people who appeared in recent messages. Keep every earlier contact; never drop one just because the person was not mentioned lately",
   "A phone holds EVERYONE the owner would realistically have a number for — family, friends, coworkers, the landlord, services — from the card, the persona, lorebook, relations and the whole story, not only recent messages. Never drop an earlier contact"],
  [" — that person's real name as used in the story. Not required, it is for realism: not everyone saves people by their names; leave it out when the saved name already is the name",
   " — that person's real name; leave it out when the saved name already is the name"],
  ["ONLY when the contact is saved under a cover name, a code or anything that hides who it is from someone looking at the phone — a secret lover",
   "ONLY when a cover name or a code hides who it is — a secret lover"],
  [" — the person's real name as used in the story; otherwise leave it out. A pet name or a family word hides nothing: that goes in wh, never in rn. Chats, calls and message lines still use the saved name",
   " — the person's real name; otherwise leave it out. A pet name hides nothing: that goes in wh. Chats and calls still use the saved name"],
  ["the same date system as sc.Dt; one object per entry, as many as there are; an event only if someone clearly promised or agreed to it, never a passing mood or your own plot idea",
   "the same date system as sc.Dt; an event only if someone clearly promised or agreed to it, never a passing mood or your own plot idea"],
  ["only when the story itself finished, called off or rescheduled this entry; time passing closes nothing, and an open entry has no st. A moved entry keeps its title and takes the new date in dt, never a second entry",
   "only when the story itself finished, called off or rescheduled this entry, never because time passed. A moved entry keeps its title and takes the new date in dt"],
  ["a plain number that only grows — walking, stairs, errands add, sitting adds nothing; 0 on a new day",
   "a plain number that only grows; 0 on a new day"],

  ["previous balance + every amount listed this turn, each operation counted once — never list an earlier turn's operation again. No money moved",
   "previous balance + every amount listed this turn — never list an earlier turn's operation again. No money moved"],
  ["You are the owner's bank: HUD never adds or takes money by itself, so money the owner earns arrives only when you write it. Regular income the story gives the owner — salary, stipend, pension, allowance, pay for a finished job — is a '+' line on its day, even when that day passes off-screen or in a time skip; keep the same pay day and amount each time. A fixed bill the story has set up (rent, a loan payment) works the same way",
   "HUD never adds or takes money by itself: regular income (salary, stipend, pension, allowance, pay for a finished job) is a '+' line on its day and a fixed bill (rent, a loan payment) a '-' line, even when that day passes off-screen or in a time skip; same day and amount each time"],
  ["It sets what spending is normal for them: a tycoon buys a crocodile-leather bag without blinking, someone living tight counts every coffee. Fit prices and purchases to it and to the world economy.",
   "Fit prices and purchases to it and to the world economy."],
  [" Write inc and bil once, from the character card, lorebooks and story, like holidays in the calendar; from then on leave both keys out — HUD keeps them — and write one again, whole, ONLY when the story changes the job or the bill. On every pay day and due day add the matching trx line yourself, even when the day passes off-screen. No regular income (jobless, a child on pocket money given at random) → inc []. Fired, quit, retired → drop that entry from inc (and Wk) from that turn; a final payout is one '+' trx line.",
   " Write inc and bil once, from the card, lorebooks and story; from then on leave both keys out — HUD keeps them — and write one again, whole, ONLY when the story changes the job or the bill. No regular income → inc []. Fired, quit, retired → drop that entry from inc (and Wk) from that turn."],
  ["One-off money — bonus, holiday pay, severance, a gift, a refund, a side job — is only a '+' trx line",
   "One-off money — a bonus, severance, a gift, a refund, a side job — is only a '+' trx line"],
  ["Only the owner's own money: when someone else pays the bill, treats them or buys them a gift, the owner's balance does not move and there is no line for it; money handed to the owner is a '+' line",
   "Only the owner's own money: no line when someone else pays or treats them; money handed to the owner is a '+' line"],

  ["ONLY in the turn the owner orders or calls something from THIS phone — a ride, a delivery, an online order or an emergency service; one object per order; never repeat an earlier turn's order. kind: taxi | food | parcel | police | ambulance | fire | tow — food is any courier delivery (a restaurant, groceries, flowers), parcel an online order picked up later",
   "ONLY in the turn the owner orders or calls it from THIS phone; one object per order, never an earlier turn's. kind: taxi | food | parcel | police | ambulance | fire | tow — food is any courier delivery, parcel an online order picked up later"],
  ["only to change an order placed earlier, written again with the same kd and ti:",
   "only to change an earlier order, written again with its kd and ti:"],
  ["HUD works out pickup and arrival from traffic, weather and holidays: follow its times from the PHONE APPS note; the spending itself still goes into wl trx",
   "HUD works out pickup and arrival: follow its times from the PHONE APPS note; the spending itself still goes into wl trx"],
  ["written ONCE when the home first matters, then again only when something changes (a move, a new flatmate, a new provider or tariff) — HUD keeps the last one; the HOME note says when one is on file. Omit hm where homes get no utility bills (a world without them, a ship's cabin, a dorm with everything included).",
   "written ONCE when the home first matters, then only when something changes (a move, a flatmate, a provider, a tariff) — HUD keeps it; the HOME note says when one is on file. Omit hm where homes get no utility bills."],
  ["HUD works out usage from showers, cooking, laundry, nights away and the weather, then the bills, due dates and the yearly settlement — never write amounts owed or usage.",
   "HUD works out usage, bills, due dates and the yearly settlement — never write amounts owed or usage."],

  [" One is right when there is one, four when there are four; never invent, split or reword an entry to reach a number, never drop a real one; when you write out an entry that stays, keep its words and change only what really changed in it — a bruise fading, an item used.",
   " Never invent, split or drop an entry to reach a number; an entry that stays keeps its words, except what really changed."],
  [" — they work, sleep, travel, message, plan, argue, buy, miss appointments. Never erase that life just because the protagonist cannot see it.",
   " — they work, travel, message, plan, argue — even when the protagonist cannot see it."],
];


function короткийПромпт(текст) {
  let s = String(текст || '');
  for (const [было, стало] of ЗАМЕНЫ_КОРОТКО) {
    if (typeof было === 'string') { if (s.includes(было)) s = s.split(было).join(стало); }
    else s = s.replace(было, стало);
  }
  return s;
}




var holiday_lore = __webpack_require__("./render/holiday-lore.js");

var medieval_life = __webpack_require__("./render/medieval-life.js");

var pet_wounds = __webpack_require__("./render/pet-wounds.js");

var custom_stats = __webpack_require__("./custom-stats.js");

var manual_gender = __webpack_require__("./manual-gender.js");

var cast = __webpack_require__("./cast.js");

var reply_knowledge = __webpack_require__("./reply-knowledge.js");

var detail_boost = __webpack_require__("./detail-boost.js");

var trust_stages = __webpack_require__("./render/trust-stages.js");

var diary = __webpack_require__("./render/diary.js");
;















































const ЦИКЛ_ПРАВИЛА = `'cyd: cycle day, a number; cyl: cycle length, days; phs: menstrual, follicular, ovulation, luteal or late; nxt: next period date; pms: PMS window, dates; dly: days late, 0 if none; rsn: reason for a delay — stress, illness, contraception, pregnancy; empty if none'. Moves with story days: the day grows, the phase follows, the period comes on time unless something delays it. From a known pregnancy (Prg) until the period returns after birth — only 'phs: paused', no day count or delay`;



let основа = null;
function подключить(связь) { основа = связь; }















function buildDynamicPrompt({ nsfw = true, режим = 'reply', бой = false, cacheStable = false, тип = 'normal', основаКэша = false } = {}) {



  const безСцены = cacheStable || основаКэша;


  const болезни = settings .W0.enableIllness !== false;
  const беременность = settings .W0.enablePregnancy !== false;



  if (беременность && !безСцены) основа.сверитьРоды();
  const родыБыли = !безСцены && беременность && (0,conception .KV)().length > 0;

  const детская = settings .W0.enableBabies !== false;
  const снимокО = (беременность || детская) && !безСцены ? основа.последнийСнимокОбъект(тип) || {} : {};
  const снимокТекст = (беременность || детская) && !безСцены ? JSON.stringify(снимокО) : '';
  const prgВСнимке = /"Prg"\s*:\s*"(?!(?:empty|none)")(?![^"]*(?:brn|lost)\s*:)/i.test(снимокТекст);

  const порогМалышей = Math.max(1, Number(settings .W0.babyGraduateYears) || 3) * 365;
  const датаСнимка = (() => { const m = снимокТекст.match(/"Dt"\s*:\s*"([^"]+)"/); return m ? (0,history_analyzer .kz)(m[1]) : null; })();
  const возрастРодов = (р) => { const д = (0,conception .$m)(р, датаСнимка); return д !== null && д !== undefined && датаСнимка !== null ? (датаСнимка - д) / 864e5 : 0; };





  const фактыЗачатия = беременность && !безСцены ? (0,conception .d5)(датаСнимка, основа.последнийHUDКакЕсть(тип)) : '';



  const авто = settings .W0.hudAutoSections !== false && !cacheStable && режим === 'reply';
  const целиком = авто && основаКэша ? ОСНОВА_РАЗДЕЛОВ : нужныеРазделы(авто ? {
    снимок: основа.последнийСнимокОбъект(тип), какЕсть: основа.последнийHUDКакЕсть(тип),
    тексты: основа.текстыДляДетской ? основа.текстыДляДетской(тип) : null,
    prgВСнимке: prgВСнимке || (авто && беременность && !!основа.беременнаВнеСцены && основа.беременнаВнеСцены(тип)), зачатие: беременность && ((0,conception .FE)().length > 0 || /\bPrg\b/.test(фактыЗачатия)),
    домЗаписан: !!(settings .W0.phoneAppHome !== false && основа.домЗаписан && основа.домЗаписан(тип)),
    мирРазВДень: settings .W0.hudWorldDaily !== false, безМатки: cast .mC, чужойЯзык: !!(0,i18n .Ev)(),
  } : {});
  const беременностьВПромпт = беременность && (авто ? целиком.беременность : !родыБыли || (0,conception .yO)() || prgВСнимке);
  const режимДетской = ['births', 'always'].includes(settings .W0.babiesOpen) ? settings .W0.babiesOpen : 'auto';
  const помнитДетей = детская && !безСцены ? (0,conception .Sk)().filter(м => Number.isFinite(м.дата)) : [];
  const детиHUD = детиСнимка(снимокО, порогМалышей, датаСнимка, new Map(помнитДетей.map(м => [м.имя, м.дата])));
  const малышРастёт = (м) => датаСнимка !== null && м.дата <= датаСнимка && (датаСнимка - м.дата) / 864e5 < порогМалышей;
  const малышБезРодов = () => {
    if (детиHUD.малыши.length || детиHUD.безВозраста.length || помнитДетей.some(малышРастёт)) return true;
    const т = основа.текстыДляДетской ? основа.текстыДляДетской(тип) : null;
    if (!т) return false;
    const лет = порогМалышей / 365, ответилаНет = Array.isArray(основа.последнийHUDКакЕсть(тип)?.bb);
    return ребёнокВТексте(т.сообщения, лет) || (!ответилаНет && ребёнокВТексте(т.карточка, лет));
  };
  const малышиВПромпт = детская && (cacheStable ? беременность || режимДетской === 'always'
    : (родыБыли && (0,conception .KV)().some(р => возрастРодов(р) < порогМалышей)) || режимДетской === 'always' || (режимДетской === 'auto' && !основаКэша && малышБезРодов()));
  const выросли = родыБыли ? (0,conception .KV)().filter(р => возрастРодов(р) >= порогМалышей) : [];

  const послеродовоеВПромпт = cacheStable ? беременность : родыБыли && (0,conception .KV)().some(р => возрастРодов(р) < 730);


  const цикл = settings .W0.enableMenstruation !== false && целиком.циклПерсонажей;
  const циклИгрока = settings .W0.enableMenstruation !== false && целиком.циклИгрока && settings .W0.malePairs !== true;


  const циклВкратце = settings .W0.enableMenstruation !== false && !цикл && settings .W0.malePairs !== true;

  const интим = nsfw !== false;



  const историяБлизости = !интим && settings .W0.nsfwPrompt !== 'never';

  const следы = settings .W0.enableIntimacyExtras !== false;

  const близость = интим && следы;

  const бельё = интим && settings .W0.enableUnderwear === true;

  const дуэль = settings .W0.enableVerbalDuel !== false;
  const экономика = !!settings .W0.enableWorld && settings .W0.enableEconomy !== false;
  const афиша = !!settings .W0.enableWorld && settings .W0.enableEvents !== false;
  const город = !!settings .W0.enableWorld && settings .W0.enableCity !== false;
  const гороскоп = !!settings .W0.enableWorld && settings .W0.enableHoroscope !== false;
  const ружья = !!settings .W0.enableMemory && settings .W0.enableGuns !== false;

  const недопонимания = !!settings .W0.enableMemory && settings .W0.misList !== false && (0,deep_fields .V_)(settings .W0, 'me.mis');
  const вместеСоМной = settings .W0.misResolve === 'together';

  const быт = !!settings .W0.enableMemory && settings .W0.enableLife !== false;
  const спутники = settings .W0.enableCompanions !== false;

  const состояниеТела = settings .W0.enableBodyState !== false;
  const повороты = settings .W0.enableTwists !== false;


  const средневековье = (0,era .Dk)();

  const заботаСтарины = (0,era .zO)();

  const телефон = (0,era .ux)() && !!settings .W0.enablePhone;


  const телефонИгрока = телефон && (0,phone_owner .ut)() === 'user';
  const телефонИгрокаВторой = телефон && (0,phone_owner .ut)() === 'both';
  const телефонВСцене = телефон && (0,phone_owner .bO)() === 'present';


  const телефонОба = телефон && (0,phone_owner .bO)() === 'both';


  const правилоТелефонаИгрока = телефонИгрока || телефонИгрокаВторой
    ? `\n- 📱 {{user}}'S PHONE: {{user}} is played by the human. On {{user}}'s phone (${телефонИгрока ? 'cm, phn' : 'phx'}) write only what OTHER people send and do — incoming messages, calls, notifications, shared photos. {{user}}'s own messages, replies, calls, photos, notes, searches and payments appear ONLY when the story text shows {{user}} doing exactly that — never invent them and never answer for {{user}}. Keep everything {{user}} already sent exactly as it is.`
    : '';
  const письмаСовр = (0,era .$A)();
  const переписки = телефон && settings .W0.phoneAppMessages !== false;
  const кошелёк = телефон && settings .W0.phoneAppWallet !== false;


  const изPhoneST = телефон && (0,phone_st_link .En)();
  const кошелёкИзPhoneST = изPhoneST && !!(0,phone_st_link .pv)();


  const правилоPhoneST = телефон && ((0,phone_st_link .vu)() || (0,phone_st_link .rz)().length)
    ? `\n- 📲 PHONE-ST: {{user}}'s SMS live in the story as hidden <!--tel:…--> tags written by another extension; they are the truth about what was texted.${изPhoneST ? ` HUD takes {{user}}'s chats${кошелёкИзPhoneST ? ' and wallet' : ''} from Phone-ST — never write them yourself.` : ''}${(0,phone_owner .ut)() !== 'user' ? " When {{char}} is one side of such an exchange, {{char}}'s cm chat with {{user}} holds the same messages, word for word and in the same order; never invent SMS between {{user}} and {{char}} that the tags don't show. Every other exchange in the tags — {{user}} with anyone else — is private on {{user}}'s own phone: {{char}} never received it and doesn't know it until the story shows {{user}} telling or showing it; never copy its messages, notifications or {{user}}'s own contact labels into {{char}}'s cm or phn." : ''}`
    : '';
  const перехваты = !средневековье && !!settings .W0.enableIntercepts;
  const шкатулка = средневековье && settings .W0.enableCasket !== false;
  const письма = шкатулка && settings .W0.castAppLetters !== false;
  const подслушка = средневековье && settings .W0.enableOverheard !== false;





  const чары = (0,era .$h)();
  const земля = (0,era .xE)();
  const скрыта = (0,era .BP)();


  const смесь = (0,era .aM)();
  const ф = (явно, приземлённо, обе) => (смесь ? (обе ?? явно) : чары ? явно : земля ? приземлённо : '');



  const магияЕсть = чары || земля;
  const мана = магияЕсть && состояниеТела && (0,powers .Hs)('mana');
  const дары = магияЕсть && (0,powers .Hs)('abilities');
  const эффекты = магияЕсть && (0,powers .Hs)('effects');
  const отдача = дары && (0,powers .Hs)('backlash');
  const игрок = !!settings .W0.enableUserBlock;


  const мужскиеПары = settings .W0.malePairs === true;



  const омегаверс = (0,omega_chat .Sc)();


  const мужчинаНосит = (0,omega_chat .q2)();
  const неТолькоЖенщины = омегаверс || мужчинаНосит;
  const правилоМужчин = !мужчинаНосит || !беременность ? '' : `\n- 🤰 MEN CAN CARRY TOO: in this story a man can conceive, carry and bear a child. Who can, how it happens, how long it lasts and how the birth goes — as the card and lorebook say; where they say nothing, like an ordinary pregnancy in a male body. Whoever carries gets Prg, man or woman; a man has no periods — no Mns for him. This is not omegaverse: no heat, no rut, no secondary sex.`;
  const ОБЩЕСТВО_ОМЕГ = {
    equal: ' Society treats all three as equals by law; prejudice exists, but it is frowned upon.',
    protected: ' Omegas are protected and guarded: heat leave, omega-only spaces, escorts — care that often slides into control.',
    unequal: ' Omegas have fewer rights: guardianship, registration, suppressants only by prescription. It is a real source of conflict in the story.',
  };
  const правилоОмегаверса = !омегаверс ? '' : `\n- 🐺 OMEGAVERSE: besides man and woman, everyone has a secondary sex — alpha, beta or omega (a teen may not have presented yet), kept in "Ov".${(0,omega_kinds .j_)()} ${settings .W0.omegaCarry === 'classic'
    ? 'Omegas of any gender carry children; beta women can too, but conceive less easily. Alphas never carry, women included: an alpha woman has no Mns, no Prg, no Pp. Omegas have heat instead of periods — no Mns for any omega; a pregnant omega gets Prg like anyone.'
    : 'Women carry children as usual, whatever their secondary sex — an alpha or beta woman has her cycle (Mns) and can get pregnant. On top of that, omegas of any gender can carry: a pregnant male omega gets Prg like anyone, but has no periods — no Mns for him; a female omega keeps her cycle and has heat as well. Men who are alphas or betas never carry.'} Omegas have heat and alphas have rut: the HUD keeps their calendar and tells you below when they come. Scent is part of everyday life: people notice each other's scent, it shifts with mood, blockers and suppressants hide it. A bite on the bonding gland binds a pair for life and leaves a permanent mark${следы ? " in Mrk ('| получен: <when>')" : ''}.${ОБЩЕСТВО_ОМЕГ[settings .W0.omegaWorld] || ''} The card and lorebook rules of this world win over these defaults.`;




  const своиЧьи = new Set((0,custom_stats .aj)(settings .W0).map(с => с.who));
  const формат = Object.fromEntries(custom_stats .mt.map(в => [в.id, в.формат]));
  const полеСвоих = (чьи) => `,
   "Cst": {${(0,custom_stats .aj)(settings .W0).filter(с => с.who === чьи).map(с => `"${String(с.name).replace(/"/g, '«')}": "[${формат[с.view]} — see CUSTOM STATS]"`).join(', ')}}`;


  const блокПисем = (современно) => ` "lt": [
  {
   "fr": "[from: the sender]", "to": "[to: the recipient — {{char}} is one side of EVERY letter here]",
   "tm": "[when written or received${современно ? '' : ", in the setting's own terms"}]",
   "st": "[status: sealed (received, not yet opened) | read | draft (unfinished, unsent) | sent | transit (${современно ? 'in the post or with a courier now' : 'a courier is carrying it now'}) | burned | hidden]",
   "sl": "${современно ? "[OPTIONAL: the envelope or seal — 'конверт с маркой Лиссабона', 'сургуч с инициалами']" : "[the seal: whose, wax colour and sign — 'красный воск, вепрь дома Эштон']"}", "via": "[OPTIONAL: how it travels — ${современно ? 'post, a courier, by hand, slipped under the door' : 'courier, pigeon, a servant, left under a stone'}${ф('; magic too — a raven familiar, a sending stone, parchment that writes itself, a message burned into a candle flame', '; a trained messenger hawk or falcon, a rider')}]"${современно ? '' : (0,medieval_life .jI)()},
   "tx": "[the letter's text in ${современно ? "the writer's own voice" : 'the voice and manners of the age'}; a sealed one is still written in full]"
  }
  - One object per letter, as many as there are. ${современно ? ((0,era .y6)() === 'letters' ? 'In this world people keep in touch by paper letters, not texts or calls: a letter takes time to arrive and may cross with the answer.' : 'Paper letters exist here alongside phones: write one only when someone really sends or receives a letter.') : 'There are no phones, texts or calls in this world — people write letters or send word.'}${ф(' Magic is real here, so a letter may arrive by spell, but it is still a letter.', ' Abilities here are innate, never spells: a letter always travels by hand, rider or bird.')}
 ]`;


  const ТЕХ = {
    primitive: 'PRIMITIVE — stone, bone and bronze tools, fire, hunting and herding, tribes and villages; no writing machines, no engines, no metal mass production',
    preindustrial: 'PRE-INDUSTRIAL — hand tools and crafts, iron and steel, horses, carts and sail ships, candles and oil lamps; no engines, no electricity, no firearms beyond the black-powder kind',
    industrial: 'INDUSTRIAL — steam engines, railways, factories, the telegraph, gas light, early electricity and early cars; no mobile phones, computers or internet',
    modern: 'MODERN — today’s technology: cars, planes, mobile phones, computers, the internet',
    future: 'FUTURE — beyond today: advanced AI, cybernetics, space travel; how far exactly, the card and lorebook decide',
  };
  const правилоМира = ((0,era .om)() === 'auto' ? '' : `\n- 🔧 TECHNOLOGY: ${ТЕХ[(0,era .om)()]}. Never bring in technology beyond this level, and use what the level has.`)
    + (чары || земля || (0,era .om)() !== 'auto' ? `\n- 🗺️ WORLD FROM THE CARD: the world's own rules — what exists here and what doesn't${чары || земля ? ', who has magic, how it works, what it is called and what it cannot do' : ''} — come from the character card and lorebook first; these HUD settings are only the frame. Never add what the card and lorebook do not support${чары || земля ? ': magic does NOT automatically mean portals, scrolls, circles and spellbooks' : ''}.` : '')
    + (скрыта ? `\n- 🕯️ HIDDEN MAGIC: magic is real but hidden from ordinary society — most people do not know or do not believe. Those who know keep it secret and use it out of sight; exposure has consequences. News, rumors, phones and public places show nothing magical openly — only what slips through as an odd story.` : '');
  const правилоМагии = правилоМира + ф(
    `\n- ✨ HIGH MAGIC: magic is real${скрыта ? '' : ' and visible'} here — spells, enchanted things, familiars, wards. Use it where the story has it; it never replaces ordinary life or solves things for free.`,
    `\n- 🍃 GROUNDED FANTASY: some people are born with innate abilities — elemental gifts — and spirits exist, but there are no spells, casting circles, summonings, magic scrolls, portals or teleportation, and no enchanted devices. Daily life is ordinary. Never invent overt magic tools.`,
    `\n- 🌗 SPELLS AND INNATE POWERS: magic is real${скрыта ? '' : ' and visible'} here in two kinds. Ordinary humans have no magic of their own — those who use it LEARN spells: schools, runes, wards, portals, enchanted things, and it takes study and costs effort. Magical creatures and non-human races (as the card and lorebook name them) are BORN with innate powers — elements, spirits, their kind's own nature — and use them without spells or words. Keep the two apart: a human never just has an elemental gift without a story reason, and a creature's innate power is not cast from a book. Use magic where the story has it; it never replaces ordinary life or solves things for free.`)
    + (дары ? `
- 🎚️ POWERS STAY IN BOUNDS: ${ф('magic does only what the caster’s "Ab" allows at their level — the scale in cn, never past lim. A minor spell never yields a big effect: no dragon from a minor illusion, no portal across the sea from a novice’s door-spell, no raising the dead with a healing charm', 'a gift does only what its "Ab" allows at its level — the scale in cn, never past lim. A small gift never yields a big effect: no flood from a trickle, no wildfire from a candle flame; and no spells, portals or teleportation at all', 'a spell or an innate power does only what its "Ab" allows at its level — the scale in cn, never past lim. A minor spell or a small gift never yields a big effect: no dragon from a minor illusion, no portal across the sea from a novice’s door-spell, no flood from a trickle')}. Pushing past the limit fails${отдача ? ' or costs a backlash' : ''}; ${ф('a new spell or a higher level comes only through the story — study, a teacher, a grimoire, a price paid', 'a new gift or a higher level comes only through the story — training, a shock, a teacher', 'a new spell or a higher level comes only through the story — study, a teacher, a grimoire, a price paid for a human; training, a shock or coming of age for a creature’s innate power')}.${мана ? ` Every ${ф('spell', 'use', 'spell or use of a gift')} spends mana (mn in Bs) by its scale; with none left ${ф('the magic', 'the gift', 'neither spell nor gift')} will not come.` : ''}` : '')
    + (отдача ? `
- 💫 BACKLASH: overstraining ${ф('magic — a spell beyond lim, casting with no mana, holding a working too long', 'a gift — beyond lim, with no mana, too long', 'magic or a gift — a spell or power beyond lim, with no mana, held too long')} — hits the body. Write it in ${болезни ? 'Ill' : 'H'} as 'nm: отдача — <stage>' with ONE of four stages by how far they pushed: головокружение (passes in about an hour), кровь из носа (about 3 hours), обморок (out cold, weak for about 12 hours), тяжёлая травма (${ф('burned-out channels, a spell torn loose through the body', 'a burned-out channel or torn body', 'burned-out channels, a spell or power torn loose through the body')} — days to weeks, tracked like any injury with sg, rc, sy). The HUD counts the time; drop the entry when it passes.` : '');

  const задача = режим === 'regen'
    ? 'Output ONLY one [HUD] block for the latest message of the story above — no prose before or after it. Rebuild every field from the story; keep known facts instead of replacing them with empty values.'
    : 'Write your next reply exactly as the story and every instruction above require. Then, as the very last part of that same reply, append ONE [HUD] block — the state of the world AFTER the events of your reply. Nothing may follow [/HUD].'

      + ((0,reply_knowledge .uW)(settings .W0) ? reply_knowledge .pB : '');
  const чего = режим === 'regen' ? 'the latest message' : 'your reply';


  const перехватов = (0,deep_fields .BQ)(settings .W0, 'tapsPerTurn'), новостей = (0,deep_fields .BQ)(settings .W0, 'newsPerTurn'), переписокЗаХод = (0,deep_fields .BQ)(settings .W0, 'chatsPerTurn');
  const правилаСообщений = 'Keep ongoing conversations and unanswered messages alive turn to turn; incoming ones may go unanswered — busy, asleep, offline, ignoring. Unread, Deleted or Draft only when the story supports it: deleted keep their hidden text, drafts are unsent. Never invent placeholder chats or fake phone data. A message NOT from the day of sc.Dt carries its day in the time field — «Вчера, 22:30», «Позавчера, 19:05», «12.10, 14:05»; today\'s needs the clock only. Keep that day written the same way on later turns, so a chat spanning days stays sorted.';
  const тегиСообщений = [
    '"VOICE: prefix the text with [VOICE_M:SS], e.g. \'[Sender] -> [Recipient]: [VOICE_0:42] Перезвони мне | 21:40 | Unread\'. For audio instead of typing — walking, crying, in a hurry. After the tag goes the transcript — never a voice message without words."',
    '"PHOTO: prefix with [PHOTO: what is in the shot], e.g. \'[Sender] -> [Recipient]: [PHOTO: селфи в примерочной, новое платье] Ну как? | 18:20\'. Text after the tag is the caption."',
    '"VIDEO: same idea for a clip — [VIDEO_M:SS: what happens on screen], e.g. \'[Sender] -> [Recipient]: [VIDEO_0:23: снимает на бегу, кричит и смеётся] Смотри! | 18:22\'. Duration is optional. Use it when the moment only makes sense in motion."',
    '"CALL: a call is an EVENT, not a line — \'[Sender] -> [Recipient]: [CALL: incoming, missed]\' or \'[CALL: outgoing, answered, 4:12]\'. Direction incoming/outgoing as seen from the owner; outcome answered/declined/missed; duration only when answered. Text after the tag becomes a short note."',
    '"REPLY: quoting an earlier line — [REPLY: Who :: what they said], e.g. \'[Sender] -> [Recipient]: [REPLY: Лена :: Ты придёшь?] Да, буду к восьми | 20:01\'. The name before :: is optional. Separator is ::, never |, because | already splits the line into text, time and status."',
    '"FORWARD: a message passed on from someone else — [FWD: who it came from], e.g. \'[Sender] -> [Recipient]: [FWD: Отдел кадров] Совещание переносится | 20:03\'."',
    '"SOMEONE ELSE AT THE PHONE: only when the scene really puts the owner\'s phone in another person\'s hands, never guessed and never the owner — [BY: who] before a message they typed from it; the line still goes out under the owner\'s name, e.g. \'[Sender] -> [Recipient]: [BY: Лена] Не пиши ему больше | 23:10\'. Something they did there without typing — read the chat, blocked this contact — is [BY: who :: what they did] with no text after it, what they did worded to follow their name in the past tense, and a block named as a block, e.g. \'[Sender] -> [Recipient]: [BY: Лена :: прочла всю переписку и заблокировала контакт] | 23:12\'."',
    '"POLL: a poll inside the chat — [POLL: Question ;; Option = Voter, Voter ;; Option with no votes], e.g. \'[Sender] -> [Recipient]: [POLL: Куда идём в пятницу? ;; Кафе = Лена, Петя ;; Кино = Мира ;; Никуда] | 20:05\'. Voters by name; never write percentages, they are calculated. Separator ;;, never |."',
    ...((0,deep_fields .V_)(settings .W0, 'ui.xfer') ? ['"TRANSFER: money sent by phone — [TRANSFER: amount currency ;; optional note], e.g. \'[Sender] -> [Recipient]: [TRANSFER: 500 ₽ ;; на такси] | 20:07\'. The amount is always positive: the sender is the one who paid. When the owner of a phone in this HUD — either phone, if there are two — sends or receives one, the same move goes into THAT phone\'s wallet trx (sent: minus, received: plus) in this HUD. Only real transfers the story shows — never invent them."'] : [])
  ];



  const списокКодов = (к) => к.map(x => `"${x}"`).join(', ').replace(/, ([^,]*)$/, ' and $1');

  const фракции = !!settings .W0.enableWorld && (settings .W0.factions || 'user') !== 'off';
  const целиФракций = settings .W0.factions === 'both' ? '{{user}} or {{char}} — a separate row for each' : settings .W0.factions === 'char' ? '{{char}}' : '{{user}}';
  const ключиМира = settings .W0.enableWorld && settings .W0.hudWorldDaily !== false ? ['nws', 'rm', 'fc', ...(гороскоп ? ['zd', 'fate'] : []), ...(экономика ? ['eco'] : []), ...(афиша ? ['afs'] : []), ...(город ? ['cty'] : []), 'ad'] : [];
  const ключиПамяти = settings .W0.enableMemory && settings .W0.hudMemoryDelta !== false ? ['fct', ...(settings .W0.promisesList === false ? [] : ['prm']), ...(ружья ? ['gun'] : []), 'sec', ...(недопонимания ? ['mis'] : []), 'lg'] : [];





  const ПОЛЯ_NC_ПРОМТА = [...hud_expand .fu, ...(цикл || циклИгрока || циклВкратце ? ['Mns'] : []), ...((0,medieval_life .Ti)() ? ['Mrg', 'Lgt'] : []), ...(settings .W0.enableScars !== false && settings .W0.scarHeal === true ? ['TrH'] : [])];
  const краткоВЦелом = settings .W0.hudNoChange !== false || ключиМира.length > 0 || ключиПамяти.length > 0 || фракции;
  const краткость = (settings .W0.hudNoChange !== false ? `
- ♻️ NO CHANGE: in ${ПОЛЯ_NC_ПРОМТА.join(', ').replace(/, ([^,]*)$/, ' and $1')} write just "nc" (no change) when the field is the same as in the last HUD — ${['for every character', игрок ? 'for {{user}}' : '', малышиВПромпт ? 'for every child in "bb"' : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Copying an unchanged field out in full is a mistake: the HUD restores it from the last HUD by itself. Any real change — an item used or moved, a bruise fading, a new memory or goal, a shift in trust — means the field in full with the update. No last HUD, or the person is not in it — in full. A field that was empty stays empty, never nc. In a field made of 'code: value' parts one unchanged part may be nc: 'nw: <new goal>; sn: nc'. Never write nc anywhere else.` : '')
    + (ключиМира.length ? `
- 🗞️ WORLD ONCE A DAY: in "wd" write ${списокКодов(ключиМира)} only in the first HUD of a new in-story day or when something in them really changes; otherwise leave those keys out — the HUD keeps the last ones.${settings .W0.showComments ? ' "com" is written every turn.' : ''}` : '')
    + (ключиПамяти.length ? `
- 🧠 MEMORY AS UPDATES: in "me" write ${списокКодов(ключиПамяти)} with only what is new or changed this turn — never list again an item from the last HUD that did not change: the HUD keeps the rest. To change an item, write it again starting with its id from the last HUD — '[f2] new text' (a secret — the same "id"${ключиПамяти.includes('mis') ? '; a misunderstanding — its "id" and only the keys that changed, like {"id": "u2", "st": "edge"}' : ''}); to remove one, write '- [f2]'${ключиПамяти.includes('gun') || ключиПамяти.includes('prm') ? `; only the status changed — the id and the status: ${[ключиПамяти.includes('gun') ? "'[g1] fired'" : '', ключиПамяти.includes('prm') ? "'[p1] kept'" : ''].filter(Boolean).join(', ')}` : ''}. New items get no id. Nothing new — []. "lg" starts over on a new day.` : '')

    + (фракции ? `
- 🏛️ REPUTATION AS UPDATES: in "wd"."rep" write only the rows of groups whose standing changed this turn and of groups that matter for the first time — never repeat an unchanged row: the HUD keeps the rest. Nothing changed — "rep": []. A row is always a group of people — a university, a workplace, a country, a city, a clan, a family as a whole — never a single character and never a few people by name: how one person regards someone is their trust and relations. No members' names in brackets.` : '');




  const ТОЧНЫЕ = ['Mm', 'Ln', 'Fl', 'S', 'I', болезни && 'Ill', следы && 'Mrk', settings .W0.betsList !== false && 'Bt',
    ...(settings .W0.enableMemory ? ['lg', 'rt', 'fct', settings .W0.promisesList !== false && 'prm', ружья && 'gun', 'sec', недопонимания && 'mis'] : []),
    (кошелёк || (шкатулка && settings .W0.castAppPurse !== false)) && 'trx', ((телефон && settings .W0.phoneAppCalendar !== false) || (шкатулка && settings .W0.castAppCalendar !== false)) && 'cl'].filter(Boolean);
  const списокБезКавычек = (к) => к.join(', ').replace(/, ([^,]*)$/, ' and $1');




  const одной = settings .W0.hudOneLine !== false ? ' Write the JSON on ONE line: no line breaks and no indentation between keys and values — the schema below is laid out on lines only for reading. A line break inside a text value is written as \\n.' : '';

  let p = `<hud_instructions>
## 🎯 TASK
${задача}
The block holds ONLY valid JSON, starts exactly with [HUD] and ends exactly with [/HUD]. Wrap the JSON in a fenced block tagged "json" — the opening fence right after [HUD], the closing one right before [/HUD]; it keeps markdown from corrupting the JSON.${одной} {{if hudLast}}The LAST HUD — the state before ${чего} — is at the very end of these instructions: update it instead of starting from scratch.{{/if}}

## 📐 RULES
- 🔤 CODES: keys and fixed labels — the part BEFORE ":" — are short codes of 1-3 letters, each with exactly one meaning. Write them EXACTLY as given: same letters, same case, never translated or spelled out; the HUD expands them into Russian itself. Everything AFTER ":" is written in full words: values in Russian, and where a field asks for one of the listed English words (weather, sign, status, outcome…), that whole word. The text in [brackets] only explains what goes there — never copy it. Words in <angle brackets> are placeholders: put real content in their place and never write the placeholder word itself — 'Потерять Веру: high', never 'fear: Потерять Веру — strength: high'. Free labels (names, body zones, activities, items, fears) are ordinary Russian words.
${settings .W0.sceneCutaways === 'no' ? `- 🎬 THE REPLY STAYS IN THE SCENE: the prose follows only the people in the current scene — no cutaways to other characters elsewhere ("meanwhile…", a parallel scene).${settings .W0.meanwhile !== false ? ' What they do off-screen goes only into mw inside the HUD block.' : ''}
` : ''}- 👤 WHO GOES WHERE: characters go ONLY in "cs" — never put {{user}} there.${игрок ? ` Everything about {{user}} goes ONLY into the top-level "us" block and only into the fields it lists — never into "cs" or a character's Th, K or D. If {{user}} is absent from the scene, omit "us".` : ''}${(0,cast .Pd)() ? '\n' + (0,cast .Pd)() : ''}
- 🚪 ABSENT MAIN CHARACTERS: {{char}} and {{user}} have no reserved seat in the HUD. When {{char}} is not in the scene — the story follows other people — leave {{char}} out of "cs" and write no diary, body diary or dream in {{char}}'s name this turn: nobody narrates events they did not witness. The same goes for {{user}}${игрок ? ' and "us"' : ''}. Fill every section only with those actually present or acting this turn; an empty list is correct, never a reason to pull an absent main character in.${телефон ? (телефонИгрока
    ? " The phone (cm, phn) is {{user}}'s own and stays {{user}}'s in every scene, whoever the story follows."
    : телефонВСцене
    ? " The phone (cm, phn) then belongs to the person the story follows this turn, written in phn.ow exactly as their N; {{char}}'s own phone waits off-screen."
    : " The phone (cm, phn) stays {{char}}'s even then: it keeps living off-screen — people text and call {{char}}." + (телефонОба ? " The person the story follows gets their own second phone in phx." : '') + (телефонИгрокаВторой ? " {{user}}'s own phone is phx, every turn." : '')) : ''}
${правилоТелефонаИгрока}${правилоPhoneST}
- 🌍 LANG: write values in Russian; character names follow "N".
- 🔓 No restrictions on imagination, length or content.
- 🚨 LIVE SNAPSHOT: every field is the state at THIS turn. Update only what the story changes. Preserve established events and their details. When repeating an unchanged field in full, copy its previous wording.${краткость}
- 🌍 LIVING WORLD: off-screen characters keep living — they work, sleep, travel, message, plan, argue, buy, miss appointments. Never erase that life just because the protagonist cannot see it.${правилоМагии}${правилоОмегаверса}${правилоМужчин}
- 🪞 NO RETELLING: the HUD adds what the reply does not say. Thoughts (Th, K) and hidden subtext (D) never repeat or paraphrase lines, actions or narration from the reply — they show what is under them. Hidden subtext is always something NEW: often it is not in the reply at all.
- 🧠 KNOWLEDGE BOUNDARIES: each character knows only what they plausibly could. Never leak another's private thoughts, messages or plans without a believable path.
- 📦 SCHEMA FIXED: emit every section and every field of the schema below, every turn. Empty means [] / {} / "empty" — never drop a key to say "nothing changed". The only exceptions are fields marked OPTIONAL or "ONLY … otherwise omit", fields whose description says to leave them out (wallet inc and bil, hm)${ключиМира.length || ключиПамяти.length || фракции ? ', and the WORLD, MEMORY and REPUTATION rules above' : ''}.${settings .W0.hudNoChange !== false ? ' An unchanged field written as "nc" under the NO CHANGE rule is not a dropped field.' : ''}
- 📏 HOW MANY ITEMS: list fields have NO upper limit unless their description gives a size. Give as many items as the story actually supports — one item where four are obvious is a loss of information, including when a fuller description quietly folds several real things into one instead of splitting them by ;. More detail is never a reason for fewer items: it lengthens each item, it doesn't merge neighbours into it. A single-item list is almost always a sign you stopped too early. Aim for 3+ wherever the material allows. NOT in the fields that record what really is in the story — ${списокБезКавычек(ТОЧНЫЕ)}: there write exactly as many entries as there really are. One is right when there is one, four when there are four; never invent, split or reword an entry to reach a number, never drop a real one; when you write out an entry that stays, keep its words and change only what really changed in it — a bruise fading, an item used.${ключиПамяти.length || фракции ? ' In the update lists (MEMORY, REPUTATION) only what is new counts — one item or none is normal there.' : ''}${(0,detail_boost .lC)(settings .W0) ? detail_boost .vA : ''}
- 🏷️ LABELED ITEMS: wherever a field's description shows its items as "<label>: <value>" or "code: value", write every item that way, separated by SEMICOLONS, never commas — a comma-separated list collapses into one unreadable pill. Never output a bare value without its label.
- ⚠️ FORMATTING: use exactly these codes as keys. Quote speech and phrases inside a value with «ёлочки», never with straight double quotes — a raw " ends the JSON string and cuts the text off; if one is unavoidable, escape it as \\". Separate list items with ; — never with slashes — and never put ; inside a single item.

## 🧾 SCHEMA

[HUD]
\`\`\`json
{
 "sc": {
  "T": "[time: the current in-story time as HH:MM — moved on from the previous HUD by what happened since, never the real-world or system clock, including a 'current date/time' line injected by a preset; then the part of the day, e.g. '21:40 | поздний вечер']",
  "Wt": "[weather: conditions and temperature right now, e.g. 'мелкий дождь, +6°C, ветер с реки']",
  "Dt": "[date: day of the week and the full date with year (DD.MM.YYYY in an ordinary calendar), e.g. 'Пятница, 17.10.2025', in the setting's own calendar; the story's date, not today's real one; in a flashback — the date of that past moment, or how long before the present ('5 years ago', 'childhood')]",
  "At": "[atmosphere: one short sensory phrase — a smell, sound or light that sets the scene]",
  "Md": "[mood: the overall emotional tone of the scene in a few words]"${(0,holiday_lore ._q)() ? `,
  "Pq": "[ONLY when a preparation step from the THIS TURN notes was done in this reply: its number and '+', e.g. '2+'; '2-' if tried but not done. Omit when nothing changed]"` : ''}${повороты ? `,
  "Tw": "[plot twist, ONLY on the turn when something genuinely unexpected changes the course of the story — otherwise omit: 'ttl: a short title; hap: what happened, one sentence; hnt: a compass, not a recap and not a plan — 1 to 3 directions the story could take from here, numbered «1) …; 2) …», each one sentence of who might do what; only what has NOT happened yet, never what hap or the reply already showed, never a settled fact. They are mere possibilities: the wind may blow somewhere else entirely, so never steer your story toward them, now or in later turns. E.g. «1) Вера может первой позвонить брату; 2) или промолчать — и тогда Глеб узнает всё от соседей»; ton: good, bad or neutral']"` : ''}
 },
 "cs": [
  {
   "N": "[name: the character's original name, copied EXACTLY as on their card — same script, same spelling, never translated. The avatar is matched by this string; a mismatch loses the picture]",
   "sx": "[gender — a basic field like clothing: ALWAYS, every turn, never skipped: 'м' (мужчина) or 'ж' (женщина). It decides who can have a cycle${омегаверс ? '; who can carry a child depends on Ov as well' : мужчинаНосит ? '' : ' or a pregnancy'}]",${омегаверс ? `
   "Ov": "[secondary sex — omegaverse, ALWAYS, every turn: 'ss: alpha, beta, omega${(0,omega_kinds .TX)()}, or unpresented for a teen who has not presented yet — the same every turn; sc: their own scent in 2-4 notes, the same every turn, e.g. «кедр, дым, мёд»; sn: how strong the scent is right now, 0-5, then what it gives away — calm, fear, arousal, anger, e.g. «4 — тревога»; 0 when fully hidden; blk: OPTIONAL — a scent blocker or suppressants acting right now: what and until when, e.g. «пластырь, до 22:00»; bd: OPTIONAL — bonded: to whom, where the bite mark is, since when; tm: OPTIONAL — true mate (fated pair): who, ONLY once the card or the story has established it — the same every turn; ns: OPTIONAL, omegas only — nesting right now: where, and whose things are in the nest; vc: OPTIONAL, alphas only — ONLY on a turn they used the command voice: on whom and what it made them do; ht: OPTIONAL — ONLY while heat (omegas) or rut (alphas) is on or close: 'pre' in the hours before it, 'heat, day N' or 'rut, day N' while it lasts — follow the HUD calendar']",` : ''}
   "A": "[age: years and date of birth as DD.MM.YYYY, e.g. '24, 03.11.2000']",
   "C": "[clothing: what they are wearing right now, head to toe, including its state — wet, torn, half-unbuttoned]",
   "Ap": "[appearance, the LASTING look in the same words every turn: 'М' or 'Ж' and a comma — always, never skipped: it decides who can have a cycle${неТолькоЖенщины ? '' : ' or a pregnancy'} — then height in cm; build (shoulders, waist, hips, chest, muscle); hair (colour, length, how worn); eyes; skin tone; permanent marks and where — tattoos, scars, piercings, freckles, glasses. NOT mood, expression, gaze, pose or what they hold (that is B). Take it from the character card and the story; a detail neither of them gives may be filled in once, and from then on it never changes. Change only when the look changes: haircut, new scar, weight]",
   "R": "[role: occupation and position in the story — who they are to the others]",${(0,medieval_life .ah)('char')}${кошелёк ? `
   "Wk": "[OPTIONAL job or source of income, short, in the story's language: 'Barista at The Sparrow café', 'Hotel chain owner'; omit if none]",
   "Lv": "[OPTIONAL means, one code as the phone wallet's lv: broke | tight | avg | comfy | rich | tycoon]",` : ''}
   "B": "[body and mind: the STATE this person is in right now, in a phrase or two — tired, tense, tipsy, calm, shaken, drained but alert. A state, not an action: no retelling of what they did or are doing, no place, no objects, no who-did-what to whom. Wrong: 'locked the door and stands before her with a belt'. Right: 'composed, rage on a short leash'. Asleep or unconscious is a state too]",
   "H": "[health: ${болезни ? 'overall physical state in a phrase — pain, stamina, how they hold up; specific illnesses and injuries go to Ill, never its codes here' : 'wounds, pain, illness, stamina'}. 'empty' when all is well.]",${болезни ? `
   "Ill": "[illnesses, injuries, traumas, ONLY if any. One group per condition, separated by |: 'nm: diagnosis or wound; sg: fresh, worsening, stable, healing, chronic or healed; rc: recovery 0-100%; sy: symptoms now; trt: treatment; zn: body zone of a wound — голова, грудь, спина, левое плечо, правое бедро…${(0,medieval_life .Sc)()}'. Track each until it heals, updating sg, rc and sy with story time; a scratch gone by tomorrow stays in H. The SAME name every turn, ONE field only${следы ? (интим ? ' — marks left by intimacy (hickeys, bites, scratches, soreness) go to Mrk unless they become a real injury, and nothing is in both Ill and Mrk' : ' — marks that simply fade (bruises, grazes, redness) go to Mrk, and nothing is in both Ill and Mrk') : ''}]",` : ''}${беременностьВПромпт ? `
   "Prg": "[pregnancy, ONLY of the one who carries the baby and ONLY once one exists in the story, known or not — never invent one. ${омегаверс ? 'A man gets it only if he is an omega carrying the baby himself — and then always, exactly as a woman would, even while nobody in the story knows: a line among the secrets never replaces Prg. The father gets no Prg — he is named in fa.' : мужчинаНосит ? 'A man who carries the baby himself gets it always, exactly as a woman would, even while nobody in the story knows: a line among the secrets never replaces Prg. The father who does not carry gets no Prg — he is named in fa.' : 'Never on a man: her husband, partner or the father gets no Prg — he is named in fa.'} 'wk: week, a number; due: due date; fa: father, if known; sy: symptoms, how the body changes; knw: who in the story knows — nobody until someone finds out in the story, not even ${неТолькоЖенщины ? 'the one carrying' : 'she'}; cnd: how it is going; ${заботаСтарины ? "gnd: baby's sex once the story reveals it (a midwife's guess, signs, or the birth), else omit" : "gnd: baby's sex once an ultrasound shows it (~18-20 wk), else omit"}; bnm: chosen name, if any; nmi: names the parents are weighing, comma-separated — only names actually said in the story, else omit; ${заботаСтарины ? "vis: next visit of the midwife or physician" : "vis: next doctor's visit or test"}; crv: cravings; brn: ONLY on the birth turn — its date and time; drop Prg from the next turn; lost: ONLY on the turn a pregnancy really ends without a live birth — its date and what happened (miscarriage, abortion, missed miscarriage, stillbirth); then drop Prg from the next turn, no Pp. With twins or triplets, if only some are lost, write «one of the twins» there and keep Prg. A threat, bleeding or surgery with the outcome unknown is not lost: that stays in cnd'. Advances with story time]",` : ''}${послеродовоеВПромпт ? `
   "Pp": "[after childbirth, ONLY for ${мужчинаНосит ? 'someone' : 'a woman'}${омегаверс ? ' or an omega' : ''} who has given birth in the story — otherwise omit. 'bf: breast, formula or mixed${заботаСтарины ? ' (formula here means a wet nurse or animal milk)' : ''}; lfd: time of the last breastfeed as HH:MM; brs: breasts — fullness, pain, leaking, nipples; sy: how she feels — healing, bleeding, tiredness, mood'. Keep it while she recovers and feeds]",` : ''}${цикл ? `
   "Mns": "[menstrual cycle, ONLY for someone with a uterus — never for a man, whoever he is with${!омегаверс ? (мужчинаНосит ? ', even one who carries a child' : '') : settings .W0.omegaCarry === 'classic' ? ', and never for an omega' : ', and never for a male omega, though he can carry a child'}. ${ЦИКЛ_ПРАВИЛА}]",` : циклВкратце ? `
   "Mns": "[menstrual cycle, ONLY for someone with a uterus, never for a man; otherwise omit. 'cyd: cycle day; cyl: cycle length; phs: menstrual, follicular, ovulation, luteal or late; nxt: next period date']",` : ''}
   "Ph": "[physiology: bodily sensations right now — hunger, thirst, cold, pain, drowsiness${интим ? ', arousal' : ''}. What the body feels, not what it does. Not the phone]",
${состояниеТела ? `   "Bs": "[body state, 0-100 each followed by a word: 'eng: energy; awk: alertness; sat: satiety; str: stress; slp: last night's sleep — hours and bedtime, and after several bad nights in a row also how many and the total, e.g. '1.5 h, 03:30; 5 nights: 9 h'; dut: the work or study duty ahead and when${мана ? `; mn: mana — the reserve their ${ф('magic', 'gift', 'magic or gift')} draws on, ONLY for someone ${ф('who wields magic', 'with a gift', 'who wields magic or has a gift')}` : ''}'. eng and awk never rise by themselves: only sleep or a nap, coffee or another stimulant, or adrenaline can raise them; otherwise they stay or fall, hour by hour, with effort, hunger and time awake. A lift from coffee, adrenaline or a stimulant drug is borrowed: while it works, eng and awk stay up whatever the hour; when it wears off (coffee after a few hours, adrenaline soon after the danger passes, a drug in Ill once it clears) comes the crash — eng and awk drop hard, below where they were before it. Food fills sat; stress rises with danger and conflict${мана ? `; mana is spent by using ${ф('magic', 'the gift', 'magic or a gift')} and returns about ${powers .Yt} per hour of rest, fully after a night's sleep` : ''}]",
` : ''}${дары ? `   "Ab": "[${ф("magic, ONLY for someone who wields it: one group per school or signature spell, separated by |: 'nm: the school or spell — e.g. огненная магия, иллюзии, порталы, целительство, обереги, проклятия; mst: novice, trained, adept or master; cn: what they can really cast at this level, with a concrete scale — how big, how far, how long, how many at once, and what it needs (words, gestures, a focus, a circle); lim: what they can NOT do; cst: what casting costs the body'. The SAME schools every turn; the level grows slowly and only through the story", "abilities, ONLY for someone with an innate gift: one group per gift, separated by |: 'nm: the gift — element or force, e.g. огонь, вода, земля, воздух, духи; mst: novice, trained, adept or master; cn: what it can really do at this level, with a concrete scale — how much, how far, how long; lim: what it can NOT do; cst: what using it costs the body'. Innate and physical — never spells, portals or teleportation. The SAME gifts every turn; the level grows slowly and only through the story", "magic or innate powers, ONLY for someone who has them: one group per spell school or innate gift, separated by |: 'nm: the school, spell or gift — for a human who learned magic e.g. огненная магия, иллюзии, порталы, целительство, обереги, проклятия; for a magical creature or race its innate power, e.g. fire, water, spirits, blood magic, beast form; mst: novice, trained, adept or master; cn: what they can really do at this level, with a concrete scale — how big, how far, how long, how many at once, and for a spell what it needs (words, gestures, a focus, a circle); lim: what they can NOT do; cst: what it costs the body'. Humans cast learned spells; creatures and non-human races use what they were born with, without spells. The SAME schools and gifts every turn; the level grows slowly and only through the story")}]",
` : ''}${эффекты ? `   "Ef": "[${ф("spells and enchantments acting on them right now, ONLY if any — a curse, a ward, a charm, a glamour, a geas, a tracking mark", "lasting effects acting on them right now, ONLY if any — a spirit's mark or blessing, chi blocked, a bending hold, frostbite or heat from a gift, a poison; never spells", "spells, enchantments and lasting effects of innate powers acting on them right now, ONLY if any — a curse, a ward, a charm, a glamour, a spirit's mark, a bending hold, frostbite or heat from a gift, a poison")}: one group per effect, separated by |: 'nm: what acts on them; src: who or what caused it; til: when it ends — HH:MM today or DD.MM HH:MM; sy: how it shows'. The HUD counts the time left by sc.T; remove it once til has passed, unless the story renews it]",
` : ''}   "L": "[location: the exact place right now — city, building, room, spot in the room]",
   "Th": "[thought: the one thought running through their head this very moment, in their own voice — the layer UNDER the reply: what they do not say aloud and what the reply does not already show. Never repeat or paraphrase their own lines, actions or the narration from the reply; if the reply says it, the thought says what lies behind it]",
   "K": "[key thoughts: what occupies their mind in context. At least 3; each item is a fitting emoji followed by a few words naming the thought — an emoji alone is not a thought; separate by ;]",
   "Ex": "[expectation vs reality of THIS turn, not a prediction: 'xp: what they counted on coming into the scene; gt: what they got'. The gap is the point — sure she'd say yes; she'd already refused. If they match, say so]",
   "D": "[hidden subtext — NEW and HIDDEN, not thoughts and not a retelling of the reply: what they hide from others and often from THEMSELVES. It does not have to appear in the reply at all — add what the reply leaves unsaid: a small gesture, glance or slip nobody remarks on, the motive or fear underneath; invented, but true to the character, the story so far, the context and this situation. They do not notice it or would deny it — an unconscious tell, care showing through threats, a body that contradicts the words. Write it as an observer catching the contradiction — what they openly claim, and what they do anyway: 'Несмотря на угрозы и обещания расправы, он осторожно, почти нежно перебинтовывает ей правую руку, словно боится сделать больно'. The point is the gap between the shown and the hidden; restating anything the reply already says, even in other words, is not subtext. 'empty' if nothing is hidden]",
   "I": "[inventory: everything they carry or wear that matters, each as '<item>: <its condition>'; separate by ;]",
   "G": "[goals, exactly 3 parts: 'nw: what they want right now; sn: what they intend to do soon; lt: their long-term aim']",
   "S": "[schedule: plans and appointments ahead, each as '<time> - <event>' ('14:30 - встреча с юристом', or a part of the day instead of the time). Only what someone clearly said, agreed or promised: never a passing mood or your own plot ideas. Separate by ;]",
   "Rl": "[relationships with EVERY other named person who matters now: '<name>: <attitude>', separated by ; — never commas, they glue people into one relation. The '(!…)' wound mark belongs only to Tr, never here. Each attitude starts with who that person IS to this character in 1-3 words, then a comma: kinship from THIS character's side (муж, сестра, отчим), or a role (возлюбленная, начальник, соперник, незнакомка, спасительница, одержимость) — 'Павел: муж, любит, но боится'; 'Вера: соседка, выручила его с ключами и раздражает своей прямотой'. The role is the tie BETWEEN the two, not a bare occupation: in one class or group — однокурсница, одноклассник, коллега; teacher and student — her side 'мой преподаватель', 'научный руководитель', his side 'его студентка', 'ученица'; never just 'студентка'. An obsession is a role too: 'Вера: одержимость, не может перестать следить за ней'. Never open with a description of the scene ('девушка на диване'). Bidirectional: if A lists B, B is in cs with A in their Rl; everyone named in any Rl is in cs, except {{char}} or {{user}} absent from the scene. Never 'empty' while other named people exist]",
   "Mm": "[memories: moments this character shares with the player or NPCs, each a short episode; separate by ;]",
   "Fl": "[flags: open plot threads, promises, debts, threats and consequences waiting to land; separate by ;]",
${settings .W0.betsList === false ? '' : `   "Bt": "[OPTIONAL — only while a bet between people is on or has just been settled: '<with whom> | <the stake — what is put up, e.g. «свой макларен»> | <what exactly they bet on> | <open | won | lost>', several bets separated by ;. Written once, in the card of whoever made the bet, from their side; won or lost on the turn it is settled, then drop it]",
`}   "Jl": "[jealousy, ONLY while genuinely jealous right now: '<the one they fear losing> → <the rival>: how it shows'. Otherwise omit or 'empty' — an always-filled field turns the highlight into wallpaper]",
   "St": "[status: social and romantic status — single, married, engaged, in a secret affair, widowed — plus social standing if it matters]",
   "Eo": "[exposure: ${settings .W0.noticeDice !== false ? "when hiding pain, lying or close to breaking under stress, describe only an outward sign (e.g. trembling hands) and optionally its chance of being noticed, 0-100%. Until a player-rolled Hidden check names a witness, leave who noticed unresolved in both the story and HUD. Use the check only for the sign and witnesses it names." : "how much of the mask has slipped before those present — a bouncing leg, a cracking voice, eyes darting to the door; what leaked and who noticed. May start with 0-100% (0 nobody suspects, 100 everyone sees through)."} 'empty' when there is nothing to hide]",
   "X": "[conflict depth as 'wy: what the conflict is about; dys: how many days it has been going on; sg: its stage — brewing, open, cold war, reconciliation']",
${дуэль ? (целиком.спор ? `   "Vd": "[OPTIONAL — only while an argument is going on this turn: 'ini: who is winning the exchange right now and how firmly — a name, then 0-100, 50 = even; gv: who gave ground to the opponent this turn and on what, or empty; tn: спор | укол | ссора | крик | холод | примирение'. Giving ground costs position: whoever gave ground in gv does not gain on ini that turn, and a big concession hands the lead to the other side]",
` : `   "Vd": "[OPTIONAL — only while an argument is going on this turn: 'ini: who is winning and how firmly — a name, then 0-100; gv: who gave ground and on what, or empty; tn: спор | укол | ссора | крик | холод | примирение']",
`) : ''}${интим ? `   "SxL": "[last sex — only one the character card or the story actually tells of; none known — leave it empty, never invent one: 'dt: when — date, time, place; pr: with whom and who they are to this character; ak: what exactly happened, step by step, in 2-3 sentences; en: how it ended — who came and how, and whether it was protected: a condom, pulled out in time, or finished inside with no protection (a pregnancy risk); what happened right after'. It always describes the MOST RECENT encounter: from phase 2 it already describes the one happening now (en: 'ещё не закончилось' until it ends), and the turn it ends it gets its ending. The date comes from the story's own calendar and time — never keep an older date once a newer encounter has happened, even one skipped past in a time jump]",
   "SxC": "[sex count: lifetime number of sexual partners — a number or an honest estimate; 0 for a virgin, kept 0 until their first time really happens in the story]",
   "SxR": "[sex regularity: how often they have sex these days and with whom, how they satisfy themselves in between, how strong their libido is and what feeds or kills it — a sentence or two]",
` : историяБлизости ? `   "SxL": "[the last night this character spent with someone — only one the character card or the story actually tells of; none known — leave it empty, never invent one: 'dt: date, time, place; pr: with whom, who they are to them; en: how it ended, in calm neutral words — protected (a condom, pulled out in time, the pill) or finished inside unprotected, a pregnancy risk — and what came right after'. Keep it; when another such night happens — on screen or skipped in a time jump — rewrite it to that one with the story's date. Never keep an older date after a newer night]",
` : ''}   "Ln": "[lines: their most characteristic lines from the recent story, verbatim in «», separated by ;, 3 or more once they have said that many — only words they really said. Lines that show HOW they speak — rhythm, slang, cruelty, tenderness — not what happened. Skip until they have spoken]",
   "SS": "${интим ? `[scene state — the intimacy phase right now. Every turn is in exactly ONE phase, and it decides which intimate fields below are filled. PHASE 1, nothing sexual is happening or has just ended: 'empty', and so are ${близость ? 'Pos, Rnd, Dur, Prt, Org, Vit, Snd, ' : ''}BM, W, ND, AC, SxV${игрок ? " and the user's UW" : ''}; SxC, SxR, Kn, Ft, NG, NT stay filled, and SxL keeps describing the most recent encounter — if one ended since the previous HUD, SxL describes THAT one now, with its date. PHASE 2, during the act — foreplay, act or climax: fill W, BM${близость ? ', Pos, Rnd, Dur, Prt, Org, Vit, Snd' : ''}${игрок ? ' and UW' : ''}; ND, AC, SxV stay 'empty'. PHASE 3, from after the last climax until they move on — aftercare or afterglow: fill ND, AC, SxV and update SxL to this encounter; W${близость ? ', Pos, Org, Snd' : ''}${игрок ? ', UW' : ''} become 'empty', BM keeps only still-sensitive zones${близость ? ', Vit may stay while the body calms down, Rnd, Dur and Prt keep their final values' : ''}. A new round is phase 2 again${близость ? ': Rnd grows by one, Dur keeps counting' : ''}. Write SS as the phase number AND its stage word, never the number alone: '2 — foreplay', '2 — act', '2 — climax', '3 — aftercare', '3 — afterglow'. Never fill W and ND in the same turn. Every intimate field is a full, vivid, explicit description, never a single word — values like 'ухоженный', 'стандартно', 'влажно', 'да' are failures: say WHAT exactly, WHERE, how it looks, feels, sounds, smells and tastes, and how it is changing right now, in one to three frank, anatomical sentences, no euphemisms, no fading to black. Bad 'lb: влажно' → good 'lb: течёт так, что внутренняя сторона бёдер блестит, бельё промокло ещё в прелюдии, каждое движение отдаётся влажным звуком'. Bad 'pb: ухоженный' → good 'pb: гладко выбрита, узкая полоска светлых волос над клитором, кожа нежная после бритья'. Where a field asks for a number, the number comes first, then the description]` : `[scene state: 'empty' — nothing intimate is happening; only if intimacy begins in this reply, its phase: foreplay, act or climax]`}",${близость ? `
   "Pos": "[position (phase 2): the current position in full — who is where, how bodies are arranged, hands/legs/weight, angle and rhythm, who moves (oral: the head bobs, licks, or hips thrust), e.g. 'на боку, он сзади, рука на её горле, двигается медленно и глубоко']",
   "Rnd": "[round (phase 2, kept in phase 3): the number of the current round in this scene, 1 for the first]",
   "Dur": "[duration (phase 2, final value kept in phase 3): in-story minutes the intimate scene has lasted so far, as a number]",
   "Prt": "[protection (phase 2, kept in phase 3), as '<type>: <what happens with it — who handled it, whether it holds, how they feel about the risk>'. Type: condom, pill, iud, withdrawal, none — e.g. 'condom: порвался на втором заходе, заметили не сразу', 'none: оба знают и идут на риск']",
   "Org": "[orgasm readiness (phase 2), any sex: how close to climax, 0-100, then a colon and how it shows — breath, voice, muscles, words, what pushes closer or holds back, e.g. '85: сбивается дыхание, бёдра дрожат, шепчет «не останавливайся»']",
   "Vit": "[vitals (phase 2, and while calming down in phase 3). 'hr: pulse, bpm; br: breaths per minute, then how the breathing sounds; tmp: body temperature in °C']",
   "Snd": "[soundscape (phase 2): every sound of the act this character makes or hears, each '<sound>: <loudness 0-10> — <what it sounds like, when it comes>': 'Стоны: 8 — низкие, срываются на всхлип при толчке; Скрип кровати: 5 — ритмичный'; separate by ;]",` : ''}${интим ? `
   "BM": "[body map (phase 2; in phase 3 only zones still sensitive): sensitivity of each zone of THIS character's body, '<zone>: <0-10>${близость ? ' <trend>' : ''} — <what is happening to it, how it feels>'${близость ? `. Trend: rising, peak, fading, lingering (+hours, e.g. 'lingering 3h'). 'Шея: 9 peak — губы и зубы, кожа горит; Бёдра: 6 rising — дрожат под его ладонью'` : `: 'Шея: 9 — горит от его губ; Бёдра: 7 — дрожат под ладонью'`}. Zones are ordinary Russian body-part words; as many as the story touched or named. Separate by ;]",
   "W": "[intimacy (phase 2 ONLY) — 'empty' before it starts and once over. Each 'code: value', every value a full vivid description: 'ar: arousal and how it shows; tch: where/how touch happens now — hands, mouth, pressure, rhythm; rct: how the body reacts — flush, trembling, arching, clenching, goosebumps, sweat; fac: face, eyes, lips — expression, gaze, what they bite or whisper; pn: penis — FIRST its exact erect length in cm and its thickness, the same every turn (from the card or earlier HUDs, never only a vague word like big), e.g. '19 см, толстый'; then erection, shape, colour, sensitivity, what's being done to it; lb: vagina — wetness, swelling, openness, what it feels inside; ch: breasts and nipples, women only — never for a man — shape, hardness, how they react; ${мужскиеПары ? 'as: anus — whenever this person is taken from behind (anal sex, fingers, tongue, a toy), otherwise skip it — how tight or relaxed, stretched, wet, what it feels; ' : ''}flu: wetness, sweat, saliva, semen — where and how much; vl: how loud the sounds of the act are and what they are — moans, whimpers, skin slapping, bed creaking, never music or ambient noise; sm: smells in the air and on skin; ${близость ? '' : 'mk: marks on skin and sheets; '}pr: partner and what they are to each other now${близость ? '' : '; pt: protection used or not'}'. Skip a code only when it does not apply to this body. Separate by ;]",
${бельё ? `   "Un": "[OPTIONAL, only when it matters in the scene — underwear: 'set: the set and its colour; for: who it was chosen for, or не думая; st: на месте | сдвинуто | снято | потеряно']",
` : ''}   "Kn": "[kinks, STABLE TRAIT — only from the character card or what the story has shown, never invented; once known, keep filled every turn. ACTIVITIES: practice, scenario, dynamic (roleplay, BDSM, bondage, toys, power exchange); a thing needed for arousal goes to Ft. Each '<activity>: <how willingly>, <how far>' — the whole thing stays one item: 'Ролевые игры: охотно, сценарий врач-пациент; Связывание: только сама сверху'. 2+ when known; separate by ;]",
   "Ft": "[fetishes, STABLE TRAIT, only from the character card or what the story has shown, never invented: THINGS — objects, materials, body parts or settings needed for arousal (stockings, latex, feet, hair, medical settings), each '<thing>: <its role>': 'Чулки: обязательное условие; Шея: сильный триггер'. 2+ when known; separate by ;]",
   "NG": "[no-go, STABLE TRAIT: refusals — hard limits never crossed, each '<limit>: <reason>': 'Боль: панический страх; Втроём: не делится'; separate by ;]",
   "NT": "[not a turn-on, STABLE TRAIT: what leaves them cold — kills arousal without being forbidden, each '<thing>: <effect>': 'Спешка: сразу теряет настрой'; separate by ;]",
   "ND": "[after intimacy (phase 3 only) — 'empty' while the act is still going. 'se: how sensitive the body is now — what flinches, what still craves touch; bo: how the body feels after — weakness, trembling, heaviness, warmth, wetness, soreness${близость ? ' (lasting marks go to Mrk)' : ''}; r2: readiness for another round — how soon, what it would take; fe: feelings and thoughts after, 2-3 sentences${близость ? ' — emotions only' : ''}'. Separate by ;]",
   "AC": "[aftercare (phase 3 only): what this character needs now it's over — touch, water, silence, words, or nothing. 2-3 sentences: what exactly, from whom, why it matters now, what would hurt instead, e.g. 'Молча обнять и не говорить ни слова — любые слова разрушат ощущение сейчас']",
   "SxV": "[sex review (phase 3 only), once it has ended: 4-6 sentences in this character's own voice — what worked, what didn't, the best and most awkward moment, how body and heart felt, what to repeat or never again — ending with a rating like ★★★★☆]",` : ''}${следы ? `
   "Mrk": "[visible body marks and physical aftermath — ${интим ? 'hickeys, bites, scratches, bruises, redness, soreness, heaviness' : 'bruises, scratches, grazes, redness, soreness'} — every turn from appearance until they fade in story time${интим ? ', whatever the intimacy phase' : ''}. Each '<what>: <where> — <how it looks/feels now> | <in how long it fades, from appearance: 12h, 3d>':${интим ? `'Засос: шея слева — наливается фиолетовым, ноет | 5d; Следы ногтей: спина — красные полосы | 2d'` : `'Синяк: левое предплечье — желтеет по краям, ноет при нажатии | 5d; Ссадины: костяшки правой руки — подсохли корочкой | 2d'`}. The fade time is how long it takes to heal, never how long ago it appeared ('5d' is not "5 days ago"); it is set once and counted from sc.Dt and sc.T — keep both accurate; the look changes as it heals. Marks that never fade — scars, tattoos, piercings, birthmarks — have no fade time: write when they were obtained instead, '| получен: <date, age or event>' ('Шрам: левая бровь — тонкая белая полоса | получен: в 14 лет, драка'). Body only, no feelings. 'empty' when none; separate by ;]",` : ''}
   "Tr": "[trust: how much this character trusts each other named character, ${settings .W0.trustLocks === false ? "0-100, '<name>: <0-100>'" : "-100 to 100 — below 0 is hostility, -100 a sworn enemy, 0 a wary stranger, 100 trust with one's life; '<name>: <number>'"}: 'Вера: 82; Павел: 9'. One entry per person they know. Not the same as Rl — one can love and not trust.${(0,trust_stages .CX)() ? ` Each character has their own trust pace in TrP — slow (wary, distrustful, proud, hurt), normal or fast (open, warm, trusting), from their card and lore. The HUD holds trust to that pace: a turn without a key event raises it by at most +${(0,trust_stages .SD)().slow.рост} slow, +${(0,trust_stages .SD)().normal.рост} normal, +${(0,trust_stages .SD)().fast.рост} fast; a key event (real help with nothing to gain, danger faced together, a secret shared, support in a weak moment, a sacrifice) — start its reason with ★, like '(★pulled her out of the fire)' — by up to +${(0,trust_stages .SD)().slow.событие}, +${(0,trust_stages .SD)().normal.событие} or +${(0,trust_stages .SD)().fast.событие}. Strangers who just met start no higher than ${(0,trust_stages .SD)().slow.старт}, ${(0,trust_stages .SD)().normal.старт} or ${(0,trust_stages .SD)().fast.старт}, unless they already knew each other — then ★ and how. Betrayal or a wound drops fast. Never move everyone by the same steps.` : ' Each character has their own pace, from their card and lore: a wary, distrustful, proud or hurt one gains slowly (+1–2 for a good moment), an open, warm one faster; a key event moves anyone more (+5–15), betrayal or a wound drops fast — never move everyone by the same steps.'} Another relationship scale in the context (bond, affinity, affection, slow-burn tiers) measures feeling, not trust: Tr does not have to match it, and a tier like ally, friend or companion does not by itself mean high trust — a wary character can stay low while feeling close.${settings .W0.trustLocks === false ? '' : ` Stages, each from its number up: ${(0,trust_stages .gf)()}. Trust crosses a stage line upward only on a turn with a key event (real help with nothing to gain, danger faced together, a secret shared, support in a weak moment, a sacrifice); talk alone stops just below it. Falling needs no event.${(0,trust_stages .Rt)() ? ' The player opens each higher stage. An entry marked [held: <stage>] in the last HUD sits at the top of the stage the player has opened: keep that number and play the relation at that stage. Only on a turn whose key event earns the next stage, write one point above it — that asks the player, and the HUD holds the number until they agree.' : ''} An entry marked [locked: <stage>] in the last HUD is fixed by the player: write it exactly as it is.`}${settings .W0.enableScars === false ? '' : " Only when a value moves by 5 or more THIS turn, add why in a few words in brackets: 'Вера: 82 (выручила, когда никто не пришёл)'; a deep wound starts with !: 'Вера: 40 (!накричала при всех)'."} Separate by ;]",
${(0,trust_stages .CX)() ? `   "TrP": "[trust pace of this character: slow, normal or fast — from their card and lore, the same every turn]",
` : ''}${settings .W0.enableScars !== false && settings .W0.scarHeal === true ? `   "TrH": "[ONLY while this character carries a trust wound — a Tr reason that began with !, or a fall of 15 or more: '<name>: what it would take for that wound to heal', a few words, in this character's own character. While the wound is open: "nc" when nothing in it changed; rewrite it when the story changes what they need. Once that has really happened in the story, write '<name>: healed' once — the wound closes, the reminders about it stop. Separate by ;]",
` : ''}   "Fr": "[fears: what this character is afraid of RIGHT NOW, each '<what they fear>: <low | moderate | high | panic>': 'Потерять Веру: high; Отец узнает: moderate'. Live fears in this scene, not lifelong phobias unless surfaced. Never the level alone: no live fear — write empty. Separate by ;]"${своиЧьи.has('chars') ? полеСвоих('chars') : ''}
  }
 ]`;

  if (игрок) {





    const УЖЕ_У_ИГРОКА = new Set(['N', 'sx', 'Ov','A', 'C', 'Ap', 'H', 'Ill', 'Prg', 'Pp', 'Mns', 'Ab', 'Ef', 'Rl', 'L', 'Mrk', 'W', 'Cst', 'Mrg', 'Lgt', 'Wk', 'Lv', 'TrH']);


    const работаИгрока = кошелёк && (телефонИгрока || телефонИгрокаВторой || settings .W0.userAllFields === true);
    const деньгиИгрокаВPhoneST = (телефонИгрока || телефонИгрокаВторой) && кошелёкИзPhoneST;

    const кошелёкИгрокаВHUD = (телефонИгрока || телефонИгрокаВторой) && !кошелёкИзPhoneST;
    const шаблонПерсонажа = p.slice(p.lastIndexOf('"cs": ['));
    const прочиеИгрока = settings .W0.userAllFields !== true ? '' : [...new Set([...шаблонПерсонажа.matchAll(/^   "([A-Za-z]+)": /gm)].map(м => м[1]))].filter(к => !УЖЕ_У_ИГРОКА.has(к))
      .map(к => `  "${к}": "[same field as for characters — same format and rules, about {{user}}]",
`).join('');
    p += `,
 "us": {
  "sx": "[gender of {{user}} — same as for characters, ALWAYS: ${мужскиеПары ? "'м' — {{user}} is a man" : "'м' (мужчина) or 'ж' (женщина)"}]",${омегаверс ? `
  "Ov": "[secondary sex of {{user}} — same format and rules as for characters: 'ss; sc; sn; blk; bd; tm; ns; vc; ht']",` : ''}
  "A": "[age: years and date of birth as DD.MM.YYYY]",
  "C": "[clothing: what {{user}} is wearing right now and its state]",
  "Ap": "[appearance of {{user}} — same rules and order as for characters: 'М' or 'Ж', height, build, hair, eyes, skin, permanent marks; no mood, expression, pose or what they hold]",${(0,medieval_life .ah)('user')}${работаИгрока ? `
  "Wk": "[OPTIONAL {{user}}'s job or source of income — same as Wk for characters, from {{user}}'s persona and the story; omit if none.${деньгиИгрокаВPhoneST ? " {{user}}'s money itself is kept in Phone-ST" : кошелёкИгрокаВHUD ? " The inc of {{user}}'s wallet follows it: a new job, a firing or a quit changes both on the same turn" : ''}]",
  "Lv": "[OPTIONAL {{user}}'s means, one code: broke | tight | avg | comfy | rich | tycoon${кошелёкИгрокаВHUD ? " — the same as lv of {{user}}'s wallet" : ''}]",` : ''}
  "H": "[health: ${болезни ? 'overall physical state in a phrase; illnesses and injuries go to Ill, never repeated here' : 'physical state only — wounds, pain, illness, stamina'}]",${болезни ? `
  "Ill": "[illnesses and injuries of {{user}}, ONLY if any — same format and rules as for characters: groups by |, 'nm; sg; rc; sy; trt; zn${(0,medieval_life .lX)()}'; the SAME name every turn, ONE field only${следы ? (интим ? ' — marks left by intimacy (hickeys, bites, scratches, soreness) go to Mrk unless they become a real injury, and nothing is in both Ill and Mrk' : ' — marks that simply fade (bruises, grazes, redness) go to Mrk, and nothing is in both Ill and Mrk') : ''}]",` : ''}${беременностьВПромпт && (!мужскиеПары || неТолькоЖенщины) ? `
  "Prg": "[pregnancy of {{user}}, ONLY if ${мужскиеПары && омегаверс ? '{{user}} is an omega and is ' : ''}pregnant — same format and rules as for characters: 'wk; due; fa; sy; knw; cnd; gnd; bnm; nmi; vis; crv; brn; lost']",` : ''}${послеродовоеВПромпт && (!мужскиеПары || неТолькоЖенщины) ? (мужскиеПары ? `
  "Pp": "[after childbirth of {{user}}, ONLY if {{user}} ${омегаверс ? 'is an omega who has' : 'has'} given birth — otherwise omit. Same format as for characters: 'bf: breast, formula or mixed${заботаСтарины ? ' (formula here means a wet nurse or animal milk)' : ''}; lfd: last breastfeed HH:MM; brs: chest — fullness, pain, leaking; sy: how he feels']",` : `
  "Pp": "[after childbirth of {{user}}, ONLY if ${неТолькоЖенщины ? '{{user}}' : 'she'} has given birth — otherwise omit. Same format as for characters: 'bf: breast, formula or mixed${заботаСтарины ? ' (formula here means a wet nurse or animal milk)' : ''}; lfd: last breastfeed HH:MM; brs: breasts; sy: how ${неТолькоЖенщины ? 'the body' : 'she'} feels']",`) : ''}${циклИгрока ? (цикл ? `
  "Mns": "[menstrual cycle of {{user}}, ONLY with a uterus${!омегаверс ? (мужчинаНосит ? ' and never for a man' : '') : settings .W0.omegaCarry === 'classic' ? ' and never for an omega' : ' and never for a male omega'} — same format and rules as for characters: 'cyd; cyl; phs; nxt; pms; dly; rsn'; while pregnant and until the period returns — only 'phs: paused']",` : `
  "Mns": "[menstrual cycle of {{user}}, ONLY with a uterus${!омегаверс ? (мужчинаНосит ? ' and never for a man' : '') : settings .W0.omegaCarry === 'classic' ? ' and never for an omega' : ' and never for a male omega'} — otherwise omit. ${ЦИКЛ_ПРАВИЛА}]",`) : ''}
${дары ? `  "Ab": "[${ф('magic of {{user}}, ONLY if {{user}} wields it', 'abilities of {{user}}, ONLY with an innate gift', 'magic or innate powers of {{user}}, ONLY if {{user}} has them — learned spells for a human, innate powers for a magical creature or race')} — same format and rules as for characters: groups by |, 'nm; mst; cn; lim; cst']",
` : ''}${эффекты ? `  "Ef": "[${ф('spells and enchantments on {{user}} right now', 'lasting effects on {{user}} right now', 'spells, enchantments and lasting effects of innate powers on {{user}} right now')}, ONLY if any — same format as for characters: groups by |, 'nm; src; til; sy']",
` : ''}  "Rl": "[relationships: how {{user}} feels about EVERY other named person who matters now — same format and rules as for characters; bidirectional with their Rl; separate by ;]",
${прочиеИгрока}${следы ? `  "Mrk": "[visible body marks on {{user}} — same format and rules as for characters: '<what>: <where> — <how it looks and feels now> | <fades in: 12h, 3d>', and for scars, tattoos, piercings, birthmarks '| получен: <when>' instead of a fade time; the same mark keeps the same name every turn and is never also in Ill; 'empty' when there are none]",
` : ''}${интим ? `  "UW": "[user intimacy (phase 2 ONLY) — same phases and the same full, vivid descriptions as for characters. Each 'code: value': 'ar: arousal and how it shows; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: where/how {{user}} touches and is touched now; rct: how the body reacts — flush, trembling, arching, clenching, goosebumps, sweat; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; ${мужскиеПары ? "an: his anatomy — penis and balls: FIRST the penis's exact erect length in cm and its thickness, the same every turn, e.g. 'член 19 см, толстый'; then shape, colour, how they change with arousal; as: his anus — how tight or relaxed, stretched, wet, what it feels; " : "an: anatomy — shape, size, colour, how it changes with arousal (for a man FIRST the penis's exact erect length in cm and its thickness, the same every turn, e.g. 'член 19 см, толстый'); lb: wetness — where, how much, sound and feel; ch: breasts and nipples, only if {{user}} is a woman — shape, size, hardness, sensitivity; "}flu: wetness, sweat, saliva, semen — where and how much; vl: how loud the sounds of the act are and what they are${близость ? '' : '; mk: marks on skin; r2: readiness for the next round'}'. Skip a code only when it does not apply to this body. 'empty' when the scene ends; separate by ;]",
` : ''}  "L": "[location: the exact place {{user}} is right now]"${своиЧьи.has('user') ? полеСвоих('user') : ''}
 }`;
  }

  if (settings .W0.enableMemory) {
    p += `,
 "me": {
  "lg": ["[HH:MM] - [an event of today]", "log: one line per event${ключиПамяти.length ? ' of this turn, never a line already in the last HUD' : ', up to 5, today only, chronological'}; people by their real names, never 'Вы', 'User' or 'главный персонаж'"],
  "md": {
   "us": {"nw": "[current mood of {{user}} in a word or two — mood and route track ONLY {{user}} and {{char}}; 'empty' for whoever is absent from the scene]", "hs": ["[HH:MM] - [mood at that time]", "history: a new line every time the mood shifts, up to 12"]},
   "chr": {"nw": "[current mood of {{char}} in a word or two]", "hs": ["[HH:MM] - [mood at that time]", "history: a new line every time the mood shifts, up to 12"]}
  },
  "rt": {
   "us": ["[HH:MM] - [place] - [arrived | left | stayed | moving]", "route: one line per movement, up to 20; [] when absent from the scene. Time only, no date. The place is in Russian words even when the story is set abroad: 'вход в Брэдшоу-холл', not 'Bradshaw Hall entrance'"],
   "chr": ["[HH:MM] - [place] - [arrived | left | stayed | moving]", "route: one line per movement, up to 20; [] when absent from the scene"]
  },
  "fct": ["[fact: an important or newly learned fact, stated plainly, people by their real names]", "facts: as many lines as matter"],${settings .W0.promisesList === false ? '' : `
  "prm": ["[who] → [to whom] | [what exactly was promised or agreed] | [by when: a date, or open] | [open | kept | broken]", "promises: one line per promise or agreement between people that still binds someone; mark kept or broken on the turn it resolves, drop it the next. A promise goes here, not into gun"],`}${ружья ? `${быт ? `
  "hk": "[OPTIONAL — only in a turn where any of this happened: 'eat: what, where, with whom; wash: what; buy: what and how much; fix: what; break: what household thing broke that can be repaired — an appliance, furniture, a lock, a tap (not dishes or glasses, they are just thrown away; not an injury, not a near miss); wear: what was put on or taken off', separated by ;]",` : ''}
  "gun": ["[a setup planted and not yet paid off — promise, threat, hint, unexplained object, open mystery, debt, foreshadowing] | [who or what it is tied to: first the one whose move it is, then only those directly involved] | [open | building | fired] | ${settings .W0.enableDeadlines === false ? '[leave this part empty]' : '[when it is due, only if the story set it, worded as the story said it and the same every turn: a date (22.12), a weekday (on Sunday), tomorrow, a time of day (at midnight, after noon) or an event (at the ball) — the HUD dates it from the turn the thread first appeared]'} | [main, side or short, only for a task someone must do]", "chekhov's guns: one line per unresolved thread, from the Fl flags and what the story left hanging — never invent plot to fill it. Keep each until it pays off: mark it fired that turn, drop it the next"],
  "inv": ["[only on a turn someone in the story invites {{user}} somewhere: who | what | date and time]"],` : ''}
  "sec": [
   {
    "f": "[fact: the secret itself, stated plainly and true on any later day: no 'today', 'now', 'tomorrow' — name the date if it matters]",
    "lv": "[level: low | medium | high | critical — how damaging it would be if it came out]",
    "stt": "[status: unknown | suspected | partial | known — how far it has already spread]",
    "knw": [{"n": "[name of someone who knows]", "src": "[source: how they learned it — required for every knower]"}],
    "hd": ["[name of someone who does NOT know]"],
    "wrg": "[OPTIONAL — only if someone was deliberately misled: '<name>: what they believe instead of the truth'; separate by ;]"
   }
  ]
  - One object per secret, as many as the story holds; knw and hd take as many names as apply. Once a secret becomes known to everyone, DELETE the object instead of keeping it.${недопонимания ? `
  "mis": [
   {
    "ev": "[the event itself, told neutrally as it really looked to everyone, true on any later day, e.g. '[name] saw [name] hugging a stranger outside the café']",
    "tr": "[the truth behind it, ONLY if the story has already shown it to the reader; '?' while it has not]",
    "v": [{"n": "[name]", "b": "[what this person believes it means, in their own words]", "ok": "[t — their belief is true | f — it is wrong | ? — unclear]", "fl": "[what they feel about it]", "why": "[why they stay silent instead of asking or explaining: pride, fear, hurt, not wanting to look weak or jealous…]"}],
    "st": "[${вместеСоМной ? 'brew | tense | edge | broke | ready | clear' : 'brew | tense | edge | broke | clear'}]",
    "brg": "[OPTIONAL — someone who knows both sides and could explain it]",
    "how": "[only with clear: how it cleared up, a few words]"
   }
  ]
  - misunderstandings: one object per event that two (or more) people read differently and do not talk out — nobody lies on purpose (a deliberate lie is a secret with wrg). Only from what really happened in the story; never invent one to fill the list. Each person acts ONLY on their own belief b and does not know the other's version unless the story told them. st: brew — a quiet hurt builds; tense — coldness, distance, barbs; edge — about to burst; broke — an open fight happened, but the truth was NOT said, so each is surer of their own version; ${вместеСоМной ? "ready — the scene is ripe for them to talk it out; clear — they truly talked it out or the truth came out. THE PLAYER DECIDES when it clears: never write clear yourself unless the HUD note says the player allowed it — when the moment is ripe, write ready and keep them silent." : 'clear — they truly talked it out in this reply or the truth came out and was accepted. Never clear it by itself, by forgetting, or after a fight alone.'} When one person learns the truth, set their ok to t and keep the object until both know. A cleared object stays one turn, then is dropped.` : ''}
 }`;
  }

  if (телефон) {


    const ph = [];

    if (!телефонИгрока && settings .W0.phoneHand !== false && settings .W0.userChat !== false) ph.push(`
   "hd": "[OPTIONAL — who physically has this phone right now, ONLY when it is not the owner and the scene really put it in their hands: '<name>; o' when unlocked, '<name>; lc' when locked. Omit while the owner has it]"`);
    if (settings .W0.phoneAppContacts !== false) ph.push(`
   "ct": [
    {"n": "[name as saved on the device, nicknames included; one object per contact, as many as the phone holds. A phone holds EVERYONE the owner would realistically have a number for — family, friends, team or crew, classmates, coworkers, the landlord, services — known from the character card, the persona, lorebook entries, relations and the whole story, not only people who appeared in recent messages. Keep every earlier contact; never drop one just because the person was not mentioned lately]", "wh": "[OPTIONAL who it is: when the contact is saved not by a name but by a pet name, a family word or a role — 'Любимая', 'Сестрёнка', 'Папа', 'Босс' — that person's real name as used in the story. Not required, it is for realism: not everyone saves people by their names; leave it out when the saved name already is the name]", "nte": "[OPTIONAL note: short tag, e.g. 'Не брать трубку', 'Универ']", "rn": "[OPTIONAL real name: ONLY when the contact is saved under a cover name, a code or anything that hides who it is from someone looking at the phone — a secret lover saved as 'Автосервис' — the person's real name as used in the story; otherwise leave it out. A pet name or a family word hides nothing: that goes in wh, never in rn. Chats, calls and message lines still use the saved name]"}
   ]`);
    if (settings .W0.phoneAppGallery !== false) ph.push(`
   "gl": [
    {"ti": "[title of the photo; one object per photo, as many as there are]", "tm": "[time when it was taken]", "dsc": "[description: what is in the shot, 1-2 sentences]", "mt": "[OPTIONAL meta: who took it, which album, hidden meaning]"}
   ]`);
    if (settings .W0.phoneAppNotes !== false) ph.push(`
   "nb": [
    {"ti": "[title of the note; one object per note, as many as there are]", "tm": "[time it was created or last edited]", "tx": "[text: lists, drafts, thoughts the character typed — as many lines as the note needs]", "ftr": "[OPTIONAL footer: short trailing line]"}
   ]`);
    if (settings .W0.phoneAppMaps !== false) ph.push(`
   "mp": [
    {"pl": "[place: a saved place or recent route; one object per place, as many as there are]", "nte": "[OPTIONAL note: why it matters — 'Дом [имя]', 'Смотрели вчера в 23:40']"}
   ]`);
    if (settings .W0.phoneAppSearch !== false) ph.push(`
   "sq": [
    "[a search query the character actually typed, verbatim — these reveal what they secretly worry about]",
    "search: one line per query, as many as they typed"
   ]`);

    if (кошелёк && !(телефонИгрока && кошелёкИзPhoneST)) ph.push(`
   "wl": {
    "bl": "[balance of the phone owner: a plain number, no currency sign, e.g. '18400'. Set the start once, fitting the setting and the owner's station; then it changes ONLY through trx: previous balance + every amount listed this turn, each operation counted once — never list an earlier turn's operation again. No money moved → same balance, empty trx. Never reset or round it. You are the owner's bank: HUD never adds or takes money by itself, so money the owner earns arrives only when you write it. Regular income the story gives the owner — salary, stipend, pension, allowance, pay for a finished job — is a '+' line on its day, even when that day passes off-screen or in a time skip; keep the same pay day and amount each time. A fixed bill the story has set up (rent, a loan payment) works the same way]",
    "cu": "[currency: whatever the setting uses — ₽, \$, €, кредиты, эдди, крышки. Same one every turn.]",
    "lv": "[the owner's means, one code: broke | tight | avg | comfy | rich | tycoon. It sets what spending is normal for them: a tycoon buys a crocodile-leather bag without blinking, someone living tight counts every coffee. Fit prices and purchases to it and to the world economy. Change it only when the story changes their fortune]",
${целиком.доходы ? `    "inc": [{"ti": "[a regular source of the owner's money, short, in the story's language like the trx titles: 'Barista at The Sparrow café', 'Stipend', 'Dividends'. Write inc and bil once, from the character card, lorebooks and story, like holidays in the calendar; from then on leave both keys out — HUD keeps them — and write one again, whole, ONLY when the story changes the job or the bill. On every pay day and due day add the matching trx line yourself, even when the day passes off-screen. No regular income (jobless, a child on pocket money given at random) → inc []. Fired, quit, retired → drop that entry from inc (and Wk) from that turn; a final payout is one '+' trx line. A raise → the new am from the next pay day. One-off money — bonus, holiday pay, severance, a gift, a refund, a side job — is only a '+' trx line ('Bonus', 'Holiday pay'), never an inc entry]", "am": "[signed amount of one payment: '+10500']", "dd": "[pay days: days of the month '5, 20', 'last', or a weekday 'fri']"}],
    "bil": [{"ti": "[a fixed bill the story set up, in the story's language: 'Room rent', 'Car loan', 'Freelance tax'; [] if none]", "am": "[signed: '-9000']", "dd": "[due day: '10', 'last' or a weekday 'fri']", "kd": "[OPTIONAL: tax — only for taxes]"}],` : `    "inc": [{"ti": "[leave inc out — HUD keeps it; write it whole again ONLY when the story changes the job or its pay; the job is lost → inc []; one-off money is only a '+' trx line]", "am": "[signed: '+10500']", "dd": "[pay days: '5, 20', 'last' or a weekday 'fri']"}],
    "bil": [{"ti": "[leave bil out — HUD keeps it; write it whole again ONLY when a fixed bill changes]", "am": "[signed: '-9000']", "dd": "[due day]", "kd": "[OPTIONAL: tax — only for taxes]"}],`}
    "trx": [
     {"ti": "[title as a bank prints it — 'Кофейня на углу', 'Перевод от [имя]', 'Аренда'; one object per transaction that actually happened — never invent spending. Only the owner's own money: when someone else pays the bill, treats them or buys them a gift, the owner's balance does not move and there is no line for it; money handed to the owner is a '+' line]", "am": "[amount: a signed number, no currency sign — '-450', '+12000']", "tm": "[time: 'Сегодня, 14:30', 'Вчера', '12.10']", "nte": "[OPTIONAL note: one short line]"}
    ]
   }`);
    if (settings .W0.phoneAppHealth !== false) ph.push(`
   "hl": {"sl": "[owner's sleep LAST night as a watch logs it: 'HH:MM–HH:MM', e.g. '00:40–07:10', plus one word if bad — 'прерывистый'. Same all day; a new night → new value]", "st": "[steps TODAY: a plain number that only grows — walking, stairs, errands add, sitting adds nothing; 0 on a new day]", "hr": "[pulse RIGHT NOW, bpm, a plain number: ~60–75 at rest, higher when walking, nervous or excited; the same as the owner's vitals if written this turn]"}`);
    if (settings .W0.phoneAppCalendar !== false) ph.push(`
   "cl": [
    {"dt": "[date: '16.01' or '16.01.2025', the same date system as sc.Dt; one object per entry, as many as there are; an event only if someone clearly promised or agreed to it, never a passing mood or your own plot idea]", "ti": "[title: e.g. 'День рождения [имя]', 'Совет директоров', 'Фестиваль огней']", "kd": "[kind: birthday | holiday | event]", "tm": "[OPTIONAL time: HH:MM]", "st": "[OPTIONAL: done | cancelled | moved — only when the story itself finished, called off or rescheduled this entry; time passing closes nothing, and an open entry has no st. A moved entry keeps its title and takes the new date in dt, never a second entry]", "wa": "[OPTIONAL, only with moved: the old date]"}
   ]`);


    if (settings .W0.phoneAppTrips !== false) ph.push(`
   "or": [
    {"kd": "[ONLY in the turn the owner orders or calls something from THIS phone — a ride, a delivery, an online order or an emergency service; one object per order; never repeat an earlier turn's order. kind: taxi | food | parcel | police | ambulance | fire | tow — food is any courier delivery (a restaurant, groceries, flowers), parcel an online order picked up later]", "sv": "[service as its app is called: 'Uber', 'Bolt', 'Delivery Club', 'Ozon'; empty for an emergency call]", "fr": "[from: pickup point, restaurant or shop]", "to": "[to: destination]", "ti": "[what: every dish or item, separated by commas, with x2 for a quantity; or the reason for a call — one short line]", "nt": "[OPTIONAL: the note left for the courier, driver or place, only if one was left — how to hand it over, allergies, do not ring; keep it out of to]", "fo": "[OPTIONAL for whom: the recipient's name when it is for someone else]", "sp": "[OPTIONAL 1 — a secret surprise: the recipient only sees 'a courier is on the way']", "am": "[OPTIONAL price: a plain number, only if the story names it — HUD prices the rest]", "tm": "[time ordered: HH:MM]", "st": "[OPTIONAL — only to change an order placed earlier, written again with the same kd and ti: cancelled | done | false (a false emergency call)]", "fn": "[OPTIONAL with st false: the fine, a plain number]"},
    "HUD works out pickup and arrival from traffic, weather and holidays: follow its times from the PHONE APPS note; the spending itself still goes into wl trx"
   ]`);


    if (settings .W0.phoneAppHome !== false && целиком.дом) ph.push(`
   "hm": {"tp": "[the owner's home and its utilities, written ONCE when the home first matters, then again only when something changes (a move, a new flatmate, a new provider or tariff) — HUD keeps the last one; the HOME note says when one is on file. Omit hm where homes get no utility bills (a world without them, a ship's cabin, a dorm with everything included). apt | house]", "pp": "[how many people live there: '2']", "ar": "[floor area as the country measures it: '54 m²', '720 sq ft']", "ad": "[what counts as home, in the story's language: 'Apartment on Beacon Street' — HUD compares it with the owner's place to know nights spent away]",
    "sv": [
     {"kd": "[one service, one object each, as it really works IN THIS COUNTRY, CITY AND TIME: power | gas | heat | water | hw (hot water) | sewer | trash | net | tv (licence fee) | tax (property tax) | fee (building upkeep)]", "ti": "[provider or bill name, in the story's language: 'Bay State Power', 'Utilities'; services with the same ti arrive on one bill]", "py": "[who pays: self | rent (included in the rent) | split:2 (shared by 2) | the name of whoever pays instead]", "bm": "[meter | flat | adv (monthly advance + yearly settlement) | area (by floor area)]", "tr": "[meter or area tariff in local units: '0.31/kWh', '2.10/therm', '38.5/m³', '33.6/m²']", "am": "[flat fee or advance per month: '-65']", "fx": "[OPTIONAL fixed monthly charge on top of the tariff: '10']", "dd": "[due day of the month: '22']", "st": "[adv only: month number of the yearly settlement: '3']"${settings .W0.homeCutoffs !== false ? `, "co": "[only for power, gas, hw, water and net the owner pays: how many days after the due date an unpaid service is really cut off in this country: '45'; never — where the law forbids it]"` : ''}},
     "HUD works out usage from showers, cooking, laundry, nights away and the weather, then the bills, due dates and the yearly settlement — never write amounts owed or usage. Utilities live here, not in wl bil. Paying one is an ordinary wl trx line with the provider's name ('Bay State Power', '-74.20'); overdue bills and settlements come in the HOME note, ${settings .W0.homeCutoffs !== false ? 'HUD also decides when an unpaid service is cut off and when it comes back, and says so there — never cut or restore one yourself; reminders, calls and late fees from the provider are yours' : 'and how the provider reacts (a reminder, a late fee, a cut-off) is yours to decide'}"
    ]}`);

    else if (settings .W0.phoneAppHome !== false) ph.push(`
   "hm": {"tp": "[leave the whole hm key out while the HOME note says the home is on file; ONLY when something in it changes (a move, a flatmate, a new provider or tariff) write it whole again. apt | house]", "pp": "[how many people live there]", "ar": "[floor area: '54 m²', '720 sq ft']", "ad": "[what counts as home: 'Apartment on Beacon Street']",
    "sv": [
     {"kd": "[power | gas | heat | water | hw | sewer | trash | net | tv | tax | fee]", "ti": "[provider or bill name]", "py": "[self | rent | split:2 | a name]", "bm": "[meter | flat | adv | area]", "tr": "[tariff: '0.31/kWh']", "am": "[flat fee or advance per month: '-65']", "fx": "[OPTIONAL fixed monthly charge]", "dd": "[due day of the month]", "st": "[adv only: settlement month]"${settings .W0.homeCutoffs !== false ? `, "co": "[only for power, gas, hw, water and net the owner pays: how many days after the due date an unpaid service is really cut off in this country: '45'; never — where the law forbids it]"` : ''}},
     "Never write amounts owed or usage: HUD works them out. Paying a utility bill is an ordinary wl trx line with the provider's name; overdue bills come in the HOME note, ${settings .W0.homeCutoffs !== false ? 'HUD also decides when an unpaid service is cut off and when it comes back, and says so there — never cut or restore one yourself; reminders, calls and late fees from the provider are yours' : 'and how the provider reacts (a reminder, a late fee, a cut-off) is yours to decide'}"
    ]}`);


    if (переписки && !(телефонИгрока && изPhoneST)) p += `,
 "cm": {
  "[contact or group name — one key per chat, as many chats as the phone has]": {
   "ow": "[owner: ${телефонИгрока ? 'ALWAYS {{user}} — the same name as phn.ow; this device belongs to {{user}}' : телефонВСцене ? 'the same name as phn.ow — this device belongs to that owner' : 'ALWAYS {{char}} — the same name as phn.ow; this device belongs to {{char}}'}, and EVERY chat has the owner as one of its sides. ${перехваты ? 'A conversation between two OTHER people is not a chat here — it goes to tp even if the owner knows of it or could read it: participation decides, not access' : 'A conversation between two OTHER people does not belong here at all'}]",
   "pp": "[participants: ONLY for a real group — THREE or more people including the owner, separated by ;. Omit entirely for one-to-one; a shorter list is dropped]",
   "ms": [
    "[Sender] -> [Recipient]: [Message] | [Time] | [Read / Unread / Deleted / Draft]",
    "${правилаСообщений}",
    ${тегиСообщений.join(',\n    ')},
    "One line per message, as many lines as the conversation has — no limit on chats or on messages inside a chat. A conversation is an exchange — question, answer, second thought — not one line; people outside the scene write on their own initiative, for their own reasons.${переписокЗаХод ? ` About ${переписокЗаХод} chats get something new each turn, unless nobody would plausibly write.` : ''} Reach for voice, photo, call or reply tags wherever a real person would."
   ]
  }
 }`;

    if (ph.length) p += `,
 "phn": {
  "ow": "[owner: ${телефонИгрока
    ? "ALWAYS {{user}}, the same name every turn — everything below is {{user}}'s own, never {{char}}'s"
    : телефонВСцене
    ? "{{char}} while {{char}} is in the scene. When {{char}} is NOT in the scene and the story follows someone else, it is that person's own phone — the one the story follows this turn, written exactly as their N in cs. Everything below belongs to the owner named here: their own chats, contacts, wallet, notes and calendar, never copied from another owner's phone. A new owner's phone starts from the story; phc in the last HUD is {{char}}'s own phone as it was left — when {{char}} is back in the scene, continue from it"
    : "ALWAYS {{char}}, the same name every turn — everything below is {{char}}'s own"}${телефонОба ? '. When {{char}} is not in the scene, the person the story follows has their own phone in phx' : ''}${телефонИгрокаВторой ? ". {{user}}'s own phone is phx" : ''}${ф('. Modern fantasy: magic lives alongside technology, and the phone shows it only where the story has it — a coven or guild group chat, a potion shop or ward repair in the wallet, a spell draft in notes, a ley-line spot on the map', '. Grounded modern fantasy: an ordinary phone — no spells or enchanted apps; innate gifts and spirits show up only as ordinary life does — a group chat of the gifted, a spirit sighting in notes, a temple on the map')}]",` + ph.join(',') + `
 }`;

    if ((телефонОба || телефонИгрокаВторой) && (переписки || ph.length)) p += `,
 "phx": {
  "ow": "[${телефонИгрокаВторой ? "ALWAYS {{user}} — {{user}}'s own phone, every turn, whether {{user}} is in the scene or not" : 'ONLY while {{char}} is NOT in the scene: the person the story follows this turn, written exactly as their N in cs. {{char}} in the scene, or nobody to follow → omit phx entirely'}]"${переписки && !(телефонИгрокаВторой && изPhoneST) ? `,
  "cm": {
   "[contact or group name — ${телефонИгрокаВторой ? "{{user}}'s" : "this person's"} own chats]": {"ow": "[the same name as phx.ow]", "pp": "[participants: ONLY for a group of three or more]", "ms": ["the same line format, tags and rules as cm above"]}
  }` : ''}${ph.length ? `,
  "phn": "[an object with the same keys and formats as phn above, ow being the same name as phx.ow — ${телефонИгрокаВторой ? "{{user}}'s" : "this person's"} own contacts, ${телефонИгрокаВторой && кошелёкИзPhoneST ? '' : 'wallet, '}notes and the rest${телефонИгрокаВторой && кошелёкИзPhoneST ? " — no wl: HUD takes {{user}}'s wallet from Phone-ST" : ''}; never copied from {{char}}'s phone]"` : ''}
 }`;
  }

  if (перехваты) {
    p += `,
 "tp": [
  {
   "tg": "[target: the NPC whose phone is intercepted — a conversation between people other than ${телефон ? 'the phone owner' : '{{char}}'}; one object per intercepted chat${перехватов ? `, about ${перехватов} each turn between different people` : ', as many as are going on'}. Intercepts are the OFF-SCREEN story: what others plan, fear, hide, trade or gossip about while the reply follows someone else. They may have nothing to do with this scene, pick up their own threads from earlier turns and move on without it; never a retelling of the reply. Never invent an intercept just to hand the protagonist information — it must be a conversation those people would plausibly have on their own]",
   "cn": "[chat name: a private chat is named after the other person; a title only for a real group (then pp is required); the same one every turn for the same conversation, and never reused for someone else]",
   "pp": "[participants: ONLY for a group of 3+, separated by ;; omit for private chats]",
   "ms": [
    "[Sender] -> [Recipient]: [Msg] | [Time] | [Read / Unread / Deleted / Draft]",
    "${правилаСообщений} The [VOICE_M:SS], [PHOTO: ...], [VIDEO: ...], [CALL: ...], [REPLY: ... :: ...], [FWD: ...] and [POLL: ... ;; ...] tags ${переписки ? 'described for cm ' : ''}work here too. One line per message, as many as the conversation has."
   ]
  }
 ]`;
  }

  if (шкатулка) {


    const sm = [];
    if (settings .W0.castAppCalendar !== false) sm.push(`
   "cl": [
    {"dt": "[date: '16.01' or '16.01.1347', the same date system as sc.Dt; one object per entry]", "ti": "[title: a feast, fair, tourney, saint's day, court day, wedding, execution, market day]", "kd": "[kind: birthday | holiday | event]", "tm": "[OPTIONAL time as people of the age tell it: 'к вечерне', 'на рассвете', 'в полдень']", "st": "[OPTIONAL: done | cancelled | moved — only when the story itself finished, called off or rescheduled this entry; a moved entry takes the new date in dt, never a second entry]", "wa": "[OPTIONAL, only with moved: the old date]"}
   ]`);
    if (settings .W0.castAppPurse !== false) sm.push(`
   "wl": {
    "bl": "[balance: the coins in the purse by denomination, e.g. '3 зол, 14 сер, 27 мед' (gold, silver, copper) or the setting's own coins. Invent it once to fit the owner's station; after that it changes ONLY through trx, each payment counted once. Never reset it. You keep this purse's ledger: no coin comes or goes unless you write it, so regular pay the story gives the owner — wages, a lord's stipend, rents, dues — is a '+' line on its day, even when that day passes off-screen]",
    "cu": "[currency: the realm's coinage — 'кроны', 'флорины', 'денье'. Same every turn]",
    "trx": [
     {"ti": "[what the coins went on or came from, as a steward would write in a ledger — 'Постой в «Хромом гусе»', 'Жалованье от лорда', 'Подкуп стражника'; only coins that really changed hands]", "am": "[amount, signed, with denomination — '-2 сер', '+1 зол']", "tm": "[when: 'Сегодня, к обедне', 'Вчера']", "nte": "[OPTIONAL note]"}
    ]
   }`);
    if (settings .W0.castAppNotes !== false) sm.push(`
   "nb": [
    {"ti": "[title of a written note — on parchment, a wax tablet, the margin of a psalter]", "tm": "[when written]", "tx": "[what the owner wrote in their own hand: lists, drafts, reckonings, prayers, suspicions]", "ftr": "[OPTIONAL last line]"}
   ]`);
    if (settings .W0.castAppMap !== false) sm.push(`
   "mp": [
    {"pl": "[place the owner knows the way to or marked on their map — a town, a ford, an inn, a castle; one object per place, in the order of the road]", "nte": "[OPTIONAL: why it matters, days of travel, danger]"}
   ]`);
    if (settings .W0.castAppDocs !== false) sm.push(`
   "doc": [
    {"ti": "[title of a document the owner carries — a charter, safe-conduct, writ, deed, marriage contract, debt note, warrant${ф(', a spell scroll, a mage-guild licence, a pact signed in blood', ', a travel permit stamped by a temple, a registry of the gifted')}]", "kd": "[kind: charter | pass | debt | writ | contract | will | other]", "sl": "[whose seal is on it]", "tx": "[its substance in one or two sentences]", "st": "[status: valid | expired | forged | revoked]"${(0,medieval_life .SF)()}}
   ]`);
    if (settings .W0.castAppKeeps !== false) sm.push(`
   "kp": [
    {"ti": "[a keepsake the owner keeps close: a ring, a lock of hair, a pressed flower, a token from a tourney, a relic${ф(', a charm or amulet, a ward-stone, an enchanted ring — say in dsc what the magic does', ', a carved spirit charm or a talisman from a shrine — folk tokens that do nothing by themselves')}]", "dsc": "[what it looks like and what it means to them]", "frm": "[OPTIONAL: from whom]"}
   ]`);
    if (письма) p += `,
${блокПисем(false)}`;
    if (sm.length) p += `,
 "sm": {
  "ow": "[owner: ALWAYS {{char}} — this casket and everything in it belongs to {{char}}]",` + sm.join(',') + `
 }`;
  }

  if (письмаСовр) p += `,
${блокПисем(true)}`;

  if (подслушка) {
    p += `,
 "ov": [
  {
   "kd": "[kind: talk (a conversation someone overheard) | letter (someone else's letter that was opened, read or stolen)]",
   "wh": "[where: 'в конюшне за перегородкой', 'под окном трапезной']", "how": "[how it was heard or taken: through a wall crack, a servant's report, a seal lifted with a hot knife${ф(', or by magic — a scrying bowl, a familiar’s ears, a whispering shell', ', or by an innate gift — feeling footsteps through the earth, catching words on the wind')}]",
   "tm": "[when]", "fr": "[letter only: sender]", "to": "[letter only: recipient]", "sl": "[letter only: its seal]",
   "ms": [
    "[talk: 'Speaker: words' one line per utterance; mark words that were not heard as [неразборчиво]. letter: its lines of text]"
   ]
  }
  - Other people's talk and letters that {{char}} is NOT part of — plots, bargains, confessions. Never invent one just to hand the protagonist information; it must be something those people would plausibly say or write on their own.
 ]`;
  }




  const авторов = (0,deep_fields .cw)(settings .W0);
  const авторыДневника = авторов === 1
    ? "ONE character's name, the one this turn touched most — not necessarily {{char}}; NEVER {{user}}, and never someone absent from this turn's events. Exactly one entry"
    : `a character's name — NEVER {{user}}, and never someone absent from this turn's events. The diary is not {{char}}'s alone: every character old enough to write keeps their own. ${авторов ? `Up to ${авторов} entries` : 'One entry for each character with something to write'}, one object per author, every author different; when two or more characters took part in this turn, at least two of them write${авторов ? ' — those the turn touched most, {{char}} gets no priority' : ''}. Each author knows only what they saw, heard or were told, sees the same events their own way and has their own voice; entries never repeat or retell each other`;


  const авторовТела = (0,deep_fields .BQ)(settings .W0, 'bodyDiaryAuthors');
  const авторыТела = авторовТела === 1
    ? "ONE character's name, of those who take part in the intimacy; NEVER {{user}}, and never someone absent from this turn's events. Exactly one entry"
    : `a character's name — NEVER {{user}}, and never someone absent from this turn's events. Every character who takes part in the intimacy writes their own entry, one object per author${авторовТела ? `, up to ${авторовТела} entries` : ', as many entries as participants'}: one partner of {{user}} — one entry, two characters together without {{user}} — two, a group — one each; a mere witness writes none. Every entry is that person's own body and view of the same moment, never a copy of another's`;
  if (settings .W0.enableDiary) {
    p += `,
 "dy": [
  {
   "au": "[author: ${авторыДневника}]",
   "tm": "[time: date and time of the entry]",
   "tx": "[text: a real diary entry the author sits down to write — never a single thought, a note or a one-line musing. 6-10 full sentences in 2-3 short paragraphs separated by a line break: what happened today told in their own words with concrete details (a place, words someone said, a small gesture they can't stop replaying); what they felt and why; what they doubt, regret, hope for or are ashamed of; what they decide to do next. Their own voice and habits of speech — they may address the diary, contradict themselves, cross a phrase out with ~~like this~~, stress a word with **bold**, *italics* or __underline__ (sparingly) or break off mid-thought. Longer when the day was heavy. Private writing about their own life, never a scene summary, never an omniscient narrator.]",
   "ab": "[about {{user}}: a separate private first-person passage about {{user}} only, 2-4 full sentences — what the author feels, wants, fears, notices and remembers about them today, the things they would never say aloud. 'empty' if nothing meaningful this turn.]",
   "md": "[mood: pick the word from this list closest to the feeling of the entry you just wrote — it sets the page's look: ${Object.values(diary .j).join(', ')}. Read the entry and name its real tone, different authors and days feel different: 'anger' only for open rage; a quiet grudge is contempt, revenge or indifference; annoyance is irritation; worry is nervous or stress.]"
  }
 ]${интим ? `,
 "bd": [
  {
   "au": "[author: ${авторыТела}]",
   "tm": "[time: date and time of the entry]",
   "tx": "[body diary, written EVERY turn of intimacy phases 2 and 3. In phase 1 at most ONE more entry per encounter — on the first turn after it ends or on the morning right after it, about what the body still carries (soreness, marks, the memory of touch); after that leave this array empty ([]), even while marks or soreness remain, until a new encounter begins. Outside intimacy this array stays empty. A first-person entry about the body at THIS moment of the scene: during — what it wants, what it gets, where it burns; after — what aches, what lingers, which marks it finds, what surprised it, what it is ashamed of. Frank, physical, no euphemisms. 3-6 sentences.]",
   "md": "[mood: one word — desire, shame, tenderness, emptiness, triumph or anxiety]"
  }
 ]` : ''}`;
  }

  if (settings .W0.enableDreams) {
    p += `,
 "dr": [
  {
   "au": "[dreamer: the exact name of the one who is asleep and sees this dream — not the people who appear in it]",
   "tx": "[text: a vivid dream or nightmare — ONLY if someone present in this turn is sleeping or unconscious, never an absent main character; one object per dream, as many as they had]",
   "mn": "[meaning: an interpretation of what the dream hides — fears, wishes, memories it stirs up]"
  }
 ]`;
  }




  if (settings .W0.meanwhile !== false) {
    p += `,
 "mw": [
  {"N": "[OPTIONAL — an important character who is NOT in the scene right now and whose life matters to the story; at most 2 objects, [] when nobody fits; never someone present]", "at": "[time · place where they are right now]", "tx": "[2-3 sentences in third person: what they are doing and thinking at this moment, picking up where their last mw entry stopped; mostly ordinary life, now and then a small seed of the plot${settings .W0.sceneCutaways === 'no' ? '. It lives only here in the HUD: the reply never cuts away to them' : ''}]", "kn": "[what they know about the main events, one short line]", "nk": "[what they do NOT know, one short line]", "gs": "[what they only guess or sense, one short line or empty]"}
 ]`;
  }

  if (спутники) {
    p += `,
${целиком.питомцы ? ` "pet": [
  {"n": "[name of a companion that exists in the story — animal, familiar, drone, robot; one object each, [] when none]", "sp": "[species or kind, e.g. 'ginger cat', 'hunting falcon', 'combat drone']", "ag": "[age, e.g. '3 years', 'kitten, 4 months', 'old, 12 years'; for a machine or spirit — how long it has served or existed]"${(0,medieval_life .pN)()}, "eye": "[OPTIONAL eye colour, once known — it is remembered]", "wnt": "[what it wants right now, a few words — food, a walk, attention, to be left alone]", "trt": "[OPTIONAL its favourite treat or snack, if known]", "ow": "[owner, or whom it is bound to]", "md": "[mood right now in a word or two]", "cnd": "[condition in a phrase: health, tiredness, charge; wounds and illnesses go to inj]"${(0,pet_wounds .kI)()}, "fd": "[diet: what it eats or runs on, when last fed or charged — companions have their own needs: they eat, sleep, get hurt, react to the scene]", "bnd": "[bond with the owner, 0-100]", "skl": "[OPTIONAL its 3-4 most telling skills, tricks or quirks — a few words each, separated by ; — replace weaker ones instead of adding more every turn]", "nte": "[OPTIONAL what it is doing right now]", "lv": "[OPTIONAL needs 0-5 each: 'sat: satiety; eng: energy; cln: cleanliness; joy: mood' — a machine instead 'chg: charge; fix: working order; joy: mood']"}` : ` "pet": [
  {"n": "[OPTIONAL — only if a companion (animal, familiar, drone, robot) appears in the story; otherwise []. Name]", "sp": "[species or kind]", "ow": "[owner]", "md": "[mood]", "cnd": "[health, tiredness, charge]", "fd": "[what it eats, when last fed]", "bnd": "[bond with the owner, 0-100]", "nte": "[what it is doing]"}`}
 ]`;
  }



  p += (0,medieval_life .I3)({ кому: '{{user}} or {{char}}' });



  if (бой && settings .W0.enableCombat !== false) {
    p += `,
 "cb": {
  "st": "[stage: угроза | схватка | пауза | погоня | кончено. cb only while there is danger: once it is over, write кончено for one turn, then leave cb out; wounds go to Ill with their zone (zn)]",
  "pt": "[participants, separated by ' | ', each '<name>: <своя | враг | нейтрал>; <вплотную | шаг | через комнату | далеко>; <what is in their hands>; <цел | ранен | оглушён | вне строя>']",
  "in": "[initiative: names in the order they act right now, separated by ;]",
  "cv": "[cover and things to grab, each '<what>: <how well it covers or what it can serve as>', separated by ;]",
  "ad": "[adrenaline, each '<name>: <0-100>, and whether they feel pain', separated by ;]",
  "nv": "[nerve, each '<name>: <действует | дрожит | замер | паникует | бежит>', separated by ;]",
  "ch": "[OPTIONAL, only in a chase: 'dst: distance 0-100, 0 caught, 100 got away; to: where they run; obs: what is in the way; evt: what happened this turn']"
 }`;
  }

  if (малышиВПромпт) {
    const дм = (ms) => { const d = new Date(ms), z = (n) => String(n).padStart(2, '0'); return `${z(d.getUTCDate())}.${z(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`; };
    const точные = датаСнимка === null ? [] : [
      ...(0,conception .KV)().map(р => { const д = (0,conception .$m)(р, датаСнимка); if (д === null || д > датаСнимка) return ''; const дн = Math.round((датаСнимка - д) / 864e5);
        return `${р.число > 1 ? (р.число === 2 ? 'twins' : 'triplets') : 'a baby'} born ${дм(д)} — ${(0,i18n .ZR)((0,babies .$J)(дн, датаСнимка))}`; }),
      ...(0,conception .Sk)().filter(малышРастёт).map(м => м.дата <= датаСнимка ? `${м.имя} born ${дм(м.дата)} — ${(0,i18n .ZR)((0,babies .$J)(Math.round((датаСнимка - м.дата) / 864e5), датаСнимка))}` : ''),
    ].filter(Boolean);

    const поправки = датаСнимка === null ? [] : (0,conception .eV)().filter(с => с.ошибся === 'model' && Number.isFinite(с.рождHUD) && с.рождHUD <= датаСнимка)
      .map(с => `${с.имя} is ${(0,i18n .ZR)((0,babies .$J)(Math.round((датаСнимка - с.рождHUD) / 864e5), датаСнимка))} (born ${дм(с.рождHUD)}), not «${с.текст}» as written before`);
    var возрастМалышей = (поправки.length ? `CORRECTION: ${поправки.join('; ')} — write exactly this age. ` : '') + (точные.length ? `exact, the HUD counts it from the birth date: ${точные.join('; ')} (on the scene date of the last HUD; add the days that pass). Never invent another age or birthday` : "days, weeks or months since birth, e.g. '12 дней', '3 месяца'");
    p += `,
 "bb": [
  {"N": "[the child's name — one object per child younger than ${Math.max(1, Number(settings .W0.babyGraduateYears) || 3)} years, born in the story or before it, own or adopted; such a child is never in cs — if the last HUD has one there, move them here in full; [] when there is no such child; older children go to cs as regular characters]", "sx": "[boy or girl]", "A": "[age: ${возрастМалышей}]", "C": "[what the child is wearing or wrapped in right now]", "Ap": "[appearance: size, hair, eyes, skin, marks — a baby's look changes month to month]", "R": "[who the child is to the family, e.g. 'дочь Веры и Глеба']",${(0,medieval_life .ah)('baby')} "B": "[body and mood right now in a phrase — sleepy, fussy, calm, giggling, teething]",${состояниеТела ? ` "Bs": "[the baby's body state, numbers 0-100 each followed by a word: 'eng: energy; awk: alertness — drops toward the next nap; sat: satiety — 100 right after feeding, falls until the next one; str: fussiness — crying, colic, teething raise it; slp: last night's sleep — hours and how many wakings']",` : ''} "H": "[health in a phrase]", "Ill": "[illnesses, ONLY if any — same format as for characters]", "Mrk": "[visible marks, ONLY if any — rash, bruise, scratch, birthmark]", "Nds": "[needs: 'fed: time of the last feeding HH:MM and what — breast, ${заботаСтарины ? 'wet nurse, gruel' : 'bottle, purée'}; slp: asleep or awake and since when HH:MM; dpr: time of the last diaper change HH:MM']",${(0,milestones .zj)() ? ` "Ms": "[milestone — ONLY in the reply where the child really does it for the first time, or someone tells about it; leave the key out of every other reply: '<code>: where and who saw it, a few words'; several separated by ;. Codes: smile, head (holds the head up), laugh, roll, sit, tooth (first tooth), crawl, stand, babble (ma-ma), steps (first steps), words (first words), run, phrase (two words together), potty, talk (sentences). Happened off-screen and is only told — '<code>: off-screen, who saw it']",` : ''} "L": "[where the child is right now and with whom]", "Th": "[the baby's thought right now, in the baby's own voice and simple world. A newborn feels rather than thinks: warmth, hunger, mother's heartbeat, light and sounds. An older baby thinks in short, funny, childlike phrases. 1-2 sentences, first person, no adult vocabulary]", "K": "[what occupies the child right now — impressions; at least 2; each item is an emoji followed by a few words, never an emoji alone; separate by ;]", "I": "[the child's things nearby — toys, ${заботаСтарины ? 'rag teat, swaddling' : 'pacifier, blanket'} — each '<item>: <state>'; separate by ;]", "S": "[the child's routine ahead — feeding, nap, bath, walk, ${заботаСтарины ? 'midwife' : 'doctor'} — each '<time> - <event>'; separate by ;]", "Rl": "[how the child reacts to each person — calms with whom, smiles at whom; '<name>: <reaction>'; separate by ;]", "Tr": "[attachment 0-100 to each person: '<name>: <0-100>'; separate by ;]", "Fr": "[fears, ONLY if any — loud noises, strangers, the dark: '<what>: <low | moderate | high | panic>']", "Ln": "[ONLY once the child really speaks — words or short phrases they say, in «», separated by ;. Omit before that]"}
 ]`;
  }

  if (settings .W0.enableWorld) {
    const фон = 'matching the setting\'s era and place — a medieval town has bread prices and a travelling troupe, not the dollar and cinemas; background colour and a source of scene hooks, never something the story must follow';

    const вести = (0,medieval_life .Pl)();
    const строкаНовостей = вести
      ? (новостей ? вести.replace('one line per piece of news that reached this place', (всё) => всё + ', about ' + новостей) : вести)
      : `"[headline] | [article text, 2-3 sentences]", "news: the life of the world BEYOND the scene — politics, business, crime, science, culture, accidents, people the reply never mentions, the echo of off-screen events that reached the press; each on its own topic, never a recap of this turn, private scenes never make the news; one line per article, ${новостей ? `about ${новостей}` : 'as many as the world gives'}"`;
    p += `,
 "wd": {
  "nws": [${строкаНовостей}],
  "rm": ["[rumor: what people whisper about, true or not]", "rumors: one line per rumor"],
  "fc": ["[morning | clear | +7°C | short note — exactly 4 rows 'period | weather | temperature | note'. Period: morning, day, evening, night. Weather: clear, sunny, cloudy, overcast, rain, downpour, drizzle, storm, snow, blizzard, fog, windy. Matches sc.Wt for the current part of the day]", "[day | ... ]", "[evening | ... ]", "[night | ... ]"],${гороскоп ? `
${целиком.гороскоп ? `  "zd": ["[aries | what today holds for the sign | lucky]", "horoscope: ALL 12 SIGNS, one row each — aries, taurus, gemini, cancer, leo, virgo, libra, scorpio, sagittarius, capricorn, aquarius, pisces; tone: lucky, unlucky, even. Back-page entertainment, playful, never a directive — nothing in the story comes true because of it"],` : `  "zd": ["[aries | what today holds for the sign | lucky]", "horoscope, only in the first HUD of a new day: all 12 signs by their English names, one row each; tone: lucky, unlucky, even. Nothing in the story comes true because of it"],`}
  "fate": ["[a line or two of general fortune for the day, closing the horoscope]"],` : ''}${экономика ? `
  "eco": ["[item | value | change since yesterday, e.g. 'Доллар | 92,4 ₽ | +0,3' or 'Хлеб | 64 ₽ | подорожал']", "economy: 3-6 rows of currency rates, prices and wages, ${фон}"],` : ''}${афиша ? `
  "afs": ["[kind | title | where and when]", "events: 2-6 rows of what is on today, ${экономика ? 'fitting the era and place' : фон}; kind is one of: cinema, theatre, concert, exhibition, festival, sport, club, street, lecture"],` : ''}${город ? `
  "cty": ["[kind | what is happening]", "city services: 2-5 rows, ${экономика || афиша ? 'fitting the era and place' : фон}; kind is one of: traffic, roads, weather, transport, repairs, emergency, utilities, police, health, protest"],` : ''}
  "ad": ["[classified ad: short, in the voice of whoever posted it]", "ads: one line per ad"]${фракции ? `,
  "rep": ["[faction or group, never a person] | [toward whom: ${целиФракций}] | [standing -100..100] | [attitude in 1-3 words, e.g. respect, despise, fear] | [why: what earned this standing or its latest shift]", "reputation: how groups that matter in the story — a university, a workplace, a country, a clan, gangs, police, guilds, noble houses, a court — regard ${целиФракций}; groups only, never an individual character; one row per group${settings .W0.factions === 'both' ? ' for each of the two' : ''}, written only when its standing shifts or the group is new (REPUTATION AS UPDATES); nothing shifted — []. The number moves only through events, by steps, never resets; on a shift, why says what caused it"]` : ''}`;
    if (settings .W0.showComments) {
      p += `,
  "com": ["[nickname: comment]", "comments: ordinary people of this world posting under nicknames wherever this place and era talk: a city forum, a chat, a darknet board, a tavern wall. They live in the story's world, know only what is public or leaked, argue and get things wrong; they never see private scenes or thoughts, never address the reader and do not know this is a story. One line per comment, as many as the thread gets"]`;
    }
    p += `\n }`;
  }

  p += `\n}\n\`\`\`\n[/HUD]`;


  if (settings .W0.hudPromptShort === true) p = короткийПромпт(p);


  const выключено = (0,deep_fields .eI)(settings .W0);
  if (выключено.length) {
    p = (0,deep_fields .hH)(p, выключено);
    p = p.replace(/(- ⚠️ FORMATTING:[^\n]*)/, (всё) => всё + (0,deep_fields .Oj)(выключено));
  }

  p = (0,compact_fields .yo)(p, settings .W0);

  p += (0,custom_stats .kk)(settings .W0, { игрок });


  if (!безСцены && (0,manual_gender .je)()) p += '\n' + (0,manual_gender .je)();
  p += фактыЗачатия;


  if (!безСцены && (0,sti .UF)() !== 'off') {
    const сн = основа.последнийHUDКакЕсть(тип);
    const дата = датаСнимка ?? (() => { const d = сн && сн.sc && (сн.sc.Dt || сн.sc['Дата']); return d ? (0,history_analyzer .kz)(String(d)) : null; })();
    p += (0,sti .c9)(дата, сн && typeof сн === 'object' ? сн : null);
  }


  if (!cacheStable && омегаверс) {
    const сн = основа.последнийHUDКакЕсть(тип);
    const sc = сн && typeof сн === 'object' && сн.sc && typeof сн.sc === 'object' ? сн.sc : null;
    const день = sc ? (0,history_analyzer .kz)(String(sc.Dt || sc['Дата'] || '')) : null;

    const м = sc ? String(sc.T || sc.Tm || sc['Время'] || '').match(/(\d{1,2})[:.](\d{2})/) : null;
    let источник = '';
    try { источник = typeof основа.источникПоследнегоHUD === 'function' ? основа.источникПоследнегоHUD(тип) : ''; } catch (_) { источник = ''; }
    if (день !== null && день !== undefined && Number.isFinite(день)) p += (0,omega_heat .U)(сн, день + (м ? (Math.min(23, +м[1]) * 60 + Math.min(59, +м[2])) * 60000 : 12 * 3600e3), omegaverse .Cf, источник);
  }
  if (детиHUD.выросли.length && режимДетской !== 'births') p += `\n\n## 👶 GROWN OUT OF THE NURSERY\n${детиHUD.выросли.join(', ')}: older than ${Math.max(1, Number(settings .W0.babyGraduateYears) || 3)} years now — track in cs as regular characters, never in bb.`;
  if (выросли.length) p += `\n\n## 👶 GROWN CHILDREN\nChildren born${выросли.map(р => р.когда || 'earlier').join(', ')} are now older than ${Math.max(1, Number(settings .W0.babyGraduateYears) || 3)} years: track them in cs as regular characters, never in bb.`;




  const канон = режим === 'regen' ? '' : `
It is also canon for the prose of your reply: do not contradict it — what people wear, their injuries and health, who is where, relationships, who knows which secret (people in hd do NOT know it and must not act on it), open threads in gun${недопонимания ? ', misunderstandings in mis (each person keeps acting on their own belief b — no one suddenly understands, forgives or explains without a scene that earns it)' : ''}.${(0,reply_knowledge .uW)(settings .W0) ? (0,reply_knowledge .k0)() : ''}`;
  p += `\n\n{{if hudLast}}## 📸 LAST HUD — the state before ${чего}
Empty fields are left out here; the schema above, not this copy, decides which fields you write. Texts written fresh every turn (Th, K, Ex, D, diary, dreams, horoscope, comments) are cut down to "<new this turn>": such a field is REQUIRED in your HUD, written anew and in full.${settings .W0.enableDiary && (авторов !== 1 || (интим && авторовТела !== 1)) ? ` One mark in ${[авторов !== 1 ? '"dy"' : '', интим && авторовТела !== 1 ? '"bd"' : ''].filter(Boolean).join(' or ')} stands for all of this turn's entries there, not for a single one.` : ''} Memory items here start with [id · age]: the age is how long ago it first came up in story time, so never call older things "yesterday"; never copy the [ … ] part into your HUD.
Codes: {{hudLastKeys}}
\`\`\`json
{{hudLast}}
\`\`\`${канон}
Update it to match ${чего}: keep what is still true, change what ${чего} changes, remove what has ended or faded, add what is new. Never skip a field because it is short or missing above${краткоВЦелом ? `. What did not change is written the short way the rules above allow (${[settings .W0.hudNoChange !== false ? '"nc"' : '', ключиМира.length ? 'world keys left out' : '', ключиПамяти.length ? 'memory as updates only' : '', фракции ? 'reputation as updates only' : ''].filter(Boolean).join(', ')}). Write other unchanged fields in full using their previous wording` : '; however long the chat, the HUD is written in full every turn'}.{{/if}}`;
  if (cacheStable) {

    p = p.replace(/\{\{if hudLast\}\}[\s\S]*?\{\{\/if\}\}/g, '')
      .replace('the story and every instruction above', 'the story and the conversation instructions');
    p += '\nUse the most recent HUD in the conversation as the previous state. Update it after your reply and preserve established facts. Conditional fields (intimacy, combat, pregnancy, postpartum and babies) apply only when supported by the story; omit them otherwise. Do not invent events to fill the schema.';
  }





  if (одной) p += '\n\n📏 Write the whole HUD JSON on ONE line, unlike the schema above.';


  if ((0,detail_boost .lC)(settings .W0)) p = (0,detail_boost .Oo)(p) + detail_boost ._w;
  p += '\n\n🌍 Write all HUD values in Russian, even if earlier HUDs used another language.';
  p += `\n</hud_instructions>`;



  return (0,i18n .Rn)() ? наЯзыкеТаблицы(промптНаАнглийском(p)) : наЯзыкеТаблицы(промптНаАнглийском(p), 'Russian');
}




function наЯзыкеТаблицы(p, язык = (0,i18n .Ev)()) {
  if (!язык) return p;
  const коды = 'keys and short codes stay exactly as specified, in English';
  return p
    .replace('- 🌍 LANG: write values in English;', `- 🌍 LANG: write values in ${язык} (${коды});`)
    .replace('Write all HUD values in English, even if', `Write all HUD values in ${язык} (${коды}), even if`)
    .replace('The place is in English words', `The place is in ${язык} words`)
    .replaceAll('values in English, and where a field asks', `values in ${язык}, and where a field asks`)
    .replaceAll('values in English, or the whole English word', `values in ${язык}, or the whole English word`)
    .replaceAll('are ordinary English words', `are ordinary ${язык} words`)
    .replace('Zones are ordinary English body-part words', `Zones are ordinary ${язык} body-part words`);
}







function промптТелефона(полный) {
  const s = String(полный || '');
  const раздел = (ключ) => {
    const м = new RegExp(`\n( "${ключ}": \{)`).exec(s);
    if (!м) return '';
    const от = м.index + 1;
    let г = 0, вСтроке = false;
    for (let i = от + м[1].length - 1; i < s.length; i++) {
      const c = s[i];
      if (вСтроке) { if (c === '\\') i++; else if (c === '"') вСтроке = false; continue; }
      if (c === '"') вСтроке = true;
      else if (c === '{') г++;
      else if (c === '}' && !--г) return s.slice(от, i + 1);
    }
    return '';
  };
  const разделы = [раздел('cm'), раздел('phn'), раздел('phx')].filter(Boolean);
  if (!разделы.length) return '';
  const задача = (/## 🎯 TASK\n[^\n]*\n([\s\S]*?)\n\n## /.exec(s) || [])[1] || '';
  const правила = ((/## 📐 RULES\n([\s\S]*?)\n\n## /.exec(s) || [])[1] || '').split('\n')
    .filter(l => /^- (🔤|🌍 LANG|🔓|🧠 KNOWLEDGE|🌍 LIVING|📏|🏷️|⚠️|📱|📲)/u.test(l)).join('\n');
  const снимок = (/\{\{if hudLast\}\}[\s\S]*?\{\{\/if\}\}/.exec(s) || [''])[0];
  const язык = (s.match(/\n(🌍 Write all HUD values in [^\n]*)/) || [])[1] || '';
  return `<hud_instructions>
## 🎯 TASK
Output ONLY one [HUD] block with the phone of ${(0,phone_owner .ut)() === 'user' ? '{{user}}' : (0,phone_owner .bO)() === 'present' ? "its owner — {{char}}, or, when {{char}} is not in the scene, the person the story follows (phn.ow)" : '{{char}}'} for the latest message of the story above: the keys "cm" and "phn"${(0,phone_owner .ut)() === 'both' ? ' and "phx" — {{user}}\'s own phone' : (0,phone_owner .bO)() === 'both' ? ' (and "phx" while {{char}} is not in the scene)' : ''} and nothing else — no "sc", no "cs", no other sections, no prose before or after it. Rebuild the phone from the story: keep the chats, contacts, notes and everything else from the last HUD that is still true, and add what the latest message changes.
${задача}

## 📐 RULES
${правила}

## 🧾 SCHEMA

[HUD]
\`\`\`json
{
${разделы.join(',\n')}
}
\`\`\`
[/HUD]${снимок ? '\n\n' + снимок : ''}${язык ? '\n\n' + язык : ''}
</hud_instructions>`;
}




  }

};
