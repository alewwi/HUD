// hud-manager/render/diary.js
//
// Домен «Дневник»: нормализация настроения, рендер записи, стикер автора,
// кляксы и сборка HTML вкладки. Вынесено из index.js без изменения поведения.
//
// index.js импортирует отсюда только buildDiaryHTML и hudHasMeaningfulDiary —
// остальное экспортируется для тестов и внутренних нужд домена.

import { escapeHtml, hudHasMeaningfulValue, hudHashSeed, имяБезПриставки, getSafeUserName, безБуквицы, ключАвтора } from '../utils.js?v=23.91.43-species.1';
import { settings } from '../settings.js?v=23.91.43-species.1';
import { ико } from './view-icons.js?v=23.91.43-species.1';
import { английский } from '../i18n.js?v=23.91.43-species.1';
import { видБлока } from './views.js?v=23.91.43-species.1';
import { кружокФото } from '../avatars.js?v=23.91.43-species.1';
import { видДневника, видДневникаТела } from './views-diary.js?v=23.91.43-species.1';

// Дневник: словарь эмоциональных синонимов. Раньше всё сводилось к
// четырём темам (sad / angry / panic / neutral) — «скука», «презрение»,
// «подавленность» и «раздражение» выглядели одинаково с грустью или
// злостью. Сейчас тем двадцать четыре, у каждой свой вид листа в CSS
// (.hud-diary-mood-<ключ>).
//
// ПОРЯДОК СПИСКА ЗНАЧИМ: проверка идёт сверху вниз и берёт первое
// совпадение подстроки. Узкие темы («ревность», «разочарование») стоят
// выше широких («злость», «грусть»), иначе широкая перехватит их первой.
// Поэтому «стыд» живёт в shame, а не в guilt, «отвращение» — в disgust,
// а не в contempt: слово должно быть ровно в одном списке.
// Темы листа: подпись и слово-пример (для стенда tests/tools/render-diary-stand.mjs
// и тестов). Порядок подбора — в normalizeDiaryMood ниже.
// Значок — для штампа настроения на листе (render/view-icons.js): при тридцати
// с лишним темах цвет бумаги один их не различает, значок различает всегда.
export const ТЕМЫ_ДНЕВНИКА = {
  neutral: { имя: 'ровно', пример: 'calm', значок: 'pause' }, peace: { имя: 'покой', пример: 'покой', значок: 'moonstar' },
  joy: { имя: 'радость', пример: 'joy', значок: 'sun' }, relief: { имя: 'облегчение', пример: 'relief', значок: 'wind' },
  triumph: { имя: 'триумф', пример: 'хищный триумф', значок: 'crown' }, love: { имя: 'любовь', пример: 'влюблённость', значок: 'heart' },
  devotion: { имя: 'преданность', пример: 'преданность', значок: 'lantern' }, cozy: { имя: 'уют', пример: 'уют', значок: 'cup' },
  lust: { имя: 'страсть', пример: 'lust', значок: 'flame' }, obsession: { имя: 'одержимость', пример: 'obsession', значок: 'eye' },
  codependency: { имя: 'зависимость', пример: 'созависимость', значок: 'chain' }, jealousy: { имя: 'ревность', пример: 'possessive', значок: 'rose' },
  realization: { имя: 'прозрение', пример: 'сокрушительное прозрение', значок: 'sparkle' }, collapse: { имя: 'крах', пример: 'крах', значок: 'fall' },
  shame: { имя: 'стыд', пример: 'стыд', значок: 'mask' }, guilt: { имя: 'вина', пример: 'guilt', значок: 'scales' },
  disgust: { имя: 'отвращение', пример: 'отвращение', значок: 'smoke' }, contempt: { имя: 'презрение', пример: 'contempt', значок: 'glasses' },
  irritation: { имя: 'раздражение', пример: 'irritation', значок: 'bolt' }, nervous: { имя: 'нервы', пример: 'restless', значок: 'hourglass' },
  panic: { имя: 'паника', пример: 'panic', значок: 'alert' }, angry: { имя: 'злость', пример: 'anger', значок: 'burst' },
  disappointment: { имя: 'разочарование', пример: 'разочарование', значок: 'heartbreak' }, apathy: { имя: 'апатия', пример: 'усталость', значок: 'cloud' },
  bored: { имя: 'скука', пример: 'скука', значок: 'clock' }, cold: { имя: 'холод', пример: 'хладнокровие', значок: 'snow' },
  sad: { имя: 'грусть', пример: 'sadness', значок: 'umbrella' },
  // Новые (замер по 22 чатам: эти слова уходили в «ровно»).
  // «Сильное желание» — тяга к нему сейчас; «томление» (longing) — тяга к
  // тому, кого нет рядом, вдаль и надолго. Тоска без «по ком» — это грусть.
  craving: { имя: 'сильное желание', пример: 'тяга', значок: 'gem' }, longing: { имя: 'томление', пример: 'longing', значок: 'letter' }, control: { имя: 'контроль', пример: 'абсолютная доминация', значок: 'lock' },
  madness: { имя: 'надлом', пример: 'безумие', значок: 'ghost' }, calc: { имя: 'расчёт', пример: 'холодный расчет', значок: 'chart' },
  resolve: { имя: 'решимость', пример: 'стальная решимость', значок: 'target' }, thrill: { имя: 'азарт', пример: 'хищный азарт', значок: 'dagger' },
  irony: { имя: 'ирония', пример: 'сардоническая ирония', значок: 'lips' }, respect: { имя: 'уважение', пример: 'admiration', значок: 'star' },
  curiosity: { имя: 'любопытство', пример: 'curiosity', значок: 'key' }, stress: { имя: 'напряжение', пример: 'stress', значок: 'thermo' },
  // Отделены от стыда, любви и преданности: смущение — не позор, нежность —
  // не влюблённость, защита — не верность.
  embarrassment: { имя: 'смущение', пример: 'смущение', значок: 'blush' }, tenderness: { имя: 'нежность', пример: 'нежность', значок: 'hearts' },
  protection: { имя: 'защита', пример: 'protective', значок: 'shield' },
};

// Слова настроения для промпта: по одному на каждую тему листа, от светлых к
// тёмным. Раньше модель видела девять примеров и в чатах писала «anger»
// чаще всего остального: брала слово из примера. Каждое слово ведёт ровно
// в свою тему (тест в tests/wave3.mjs сверяет через normalizeDiaryMood).
export const СЛОВА_НАСТРОЕНИЯ = {
  neutral: 'calm', peace: 'peaceful', cozy: 'cozy', joy: 'joy', relief: 'relief', triumph: 'triumph',
  love: 'love', tenderness: 'tenderness', devotion: 'devotion', protection: 'protective', respect: 'respect',
  curiosity: 'curiosity', irony: 'irony', thrill: 'thrill', resolve: 'resolve', calc: 'calculation', control: 'control',
  lust: 'lust', craving: 'strong desire', longing: 'longing', obsession: 'obsession', codependency: 'dependency', jealousy: 'jealousy',
  realization: 'realization', embarrassment: 'embarrassment', shame: 'shame', guilt: 'guilt',
  nervous: 'nervous', stress: 'stress', panic: 'fear', irritation: 'irritation', angry: 'anger', contempt: 'contempt', disgust: 'disgust',
  cold: 'indifference', bored: 'boredom', apathy: 'apathy', disappointment: 'disappointment', sad: 'sadness', collapse: 'collapse', madness: 'madness',
};

// Слова ищем с начала слова: подстрокой «дно» ловилось в «холоДНОе»,
// «ire» — в «tired», «won» — в «wonder», «мани» — во «вниМАНИе», «преклон» —
// в «непреклонность», «обладание» — в «самообладании». Латиница до четырёх
// букв — ещё и с концом слова («rest» не в «restless»). Фразы с пробелом —
// как есть.
const ГРАНИЦЫ = new Map();
function естьСлово(raw, t) {
  if (/[^a-zа-я'-]/.test(t)) return raw.includes(t);
  const лат = /^[a-z'-]+$/.test(t);
  let re = ГРАНИЦЫ.get(t);
  if (!re) { re = new RegExp('(?<![a-zа-я])' + t + (лат && t.length <= 4 ? '(?![a-z])' : ''), 'u'); ГРАНИЦЫ.set(t, re); }
  return re.test(raw);
}
export function normalizeDiaryMood(value) {
  const raw = String(value ?? '')
    .toLowerCase()
    .replace(/[ё]/g, 'е')
    .trim();
  if (!raw || raw === 'empty' || raw === 'none' || raw === 'neutral' || raw === 'нейтрально') return 'neutral';
  // Лист выбираем по тому же слову, что стоит на штампе: у двух записей с одной
  // подписью и лист, и почерк одинаковые.
  const знакомое = /[а-я]/.test(raw) ? '' : знакомоеСлово(raw);
  const подпись = знакомое ? НАСТРОЕНИЕ_ПО_РУССКИ[знакомое] : raw;
  if (Object.hasOwn(ЛИСТ_ПО_СЛОВУ, подпись)) return ЛИСТ_ПО_СЛОВУ[подпись];
  return листПоСловам(знакомое || raw) || 'neutral';
}
/** Слово настроения есть в словаре? «Ровно» от незнакомого слова — не ответ: виды рисуют тогда запасной знак. */
export function настроениеЗнакомо(value) {
  const raw = String(value ?? '').toLowerCase().replace(/[ё]/g, 'е').trim();
  return normalizeDiaryMood(raw) !== 'neutral' || /^(?:neutral|нейтральн)/.test(raw) || !!знакомоеСлово(raw) || листПоСловам(raw) === 'neutral';
}

function листПоСловам(raw) {
  const patterns = [
    { key: 'triumph', tests: [
      'триумф','триумфаль','победа','побед','выиграл','выиграла','ликован','ликует','торжеств','гордость','горд','горделив','превосходств','упоени','эйфор','воодушевлен','окрылен','всесил',
      'triumph','triumphant','victory','victorious','win','won','winner','elated','elation','exult','exultant','jubilant','jubilation','pride','proud','glory','glorious','euphoria','euphoric','vindicated','vindication','smug','удовлетворени','сатисфакц','satisfaction','satisfied'
    ]},
    { key: 'collapse', tests: [
      'сокрушен','сокруша','крах','рухнул','рухнет','обвал','развалил','разрушен','разруха','надлом','сломлен','сломал','катастроф','провал','падени','пала духом','упала на дно','на дне','достиг дна','конец всему','агони','обреч','все кончено','всему конец','руин','пепелищ','обломк','крушени',
      'collapse','collapsed','collapsing','crumbl','ruin','ruined','ruins','wreck','wrecked','shatter','shattered','broken down','downfall','undone','crushed','devastat','catastroph','disaster','fell apart','falling apart','rock bottom','the end of everything','defeat','defeated','agony','doom','doomed','reckoning'
    ]},
    { key: 'realization', tests: [
      'осозна','осознан','понима','поняла','понял','понял','прозрени','прозрел','озарени','озарило','дошло','догадал','догадка','стало ясно','ясност пришла','открылос','увидела правду','сообраз','раскусил','сложилас картина',
      'realiz','realis','realization','realisation','epiphany','insight','dawned','it dawned','clarity','understood','understand','understanding','comprehend','figured out','it clicked','saw the truth','revelation','recognition','recognized','recognised','sudden clarity'
    ]},
    { key: 'jealousy', tests: [
      'ревност','ревну','ревнив','ревнует','завист','завидует','завидн','собственнич',
      'jealous','jealousy','envy','envious','possessive','possessiveness','possession','ownership','обладани','green-eyed','covet','covetous'
    ]},
    { key: 'obsession', tests: [
      'одержим','одержимост','навязчив','зациклил','зациклен','помешал','помешательств','маниакальн','мания','жажд','алчн','ненасытн','не может остановит','только о нем','только о ней','идея фикс','фиксац','преследу мысл',
      'obsess','obsessed','obsession','obsessive','fixated','fixation','compulsi','consumed by','consuming','craving','crave','craves','insatiable','ravenous','hunger for','thirst for','fanatic','mania','manic','preoccupied','can\'t stop thinking'
    ]},
    { key: 'madness', tests: [
      'безуми','сумасшеств','рассудок','рассудка','растерзан','раскол','разлом','бред','галлюцин','сюрреал','паранои','расщеплен','не в себе','крыша едет',
      'madness','insanity','insane','unhinged','deranged','delirium','delirious','fracture','fractured','surreal','paranoia','paranoid','psychosis','losing my mind','lunacy'
    ]},
    { key: 'codependency', tests: [
      'зависимост','созависим','зависима','зависим','привязанност','привязалас','привязалс','не может без','нужен как воздух','цепляетс за нег','цепляетс за не','срослас','раствор в нем','раствор в не','подчинен','подчинил','симбиоз',
      'codepend','co-depend','dependency','dependent','dependence','attachment','clingy','clinging','can\'t live without','need him','need her','enmeshed','enmeshment','symbiotic','subsumed'
    ]},
    { key: 'control', tests: [
      'контрол','самоконтрол','авторитар','директив','осада','осаду','осадой','доминац','доминир','власт','диктат','тирани','повелева','командова','управля','владеет ситуац','держит все в руках',
      'control','controlling','dominance','dominant','dominating','domination','dominate','command','commanding','authority','authoritative','power','tyranny','tyrant','dictate','in charge','mastery'
    ]},
    { key: 'craving', tests: [
      'сильное желание','тяга','страстно хочет','рвется к','тянется к','тяга к','жаждет его','жаждет ее','жажда его','жажда ее','не может без',
      'strong desire','intense desire','pull toward','pulled toward','drawn to him','drawn to her','aching for him','aching for her'
    ]},
    { key: 'lust', tests: [
      'похот','вожделен','возбужд','возбужден','желани','желает','страст','страстн','влечени','влеком','жар в тел','дрожь по кож','хочет его','хочет ее','плотск','эротич','чувственн','искушени','соблазн','экстаз','пожар','медленный огонь',
      'lust','lustful','arousal','aroused','arousing','desire','desirous','carnal','erotic','sensual','sultry','heat','wanting','want him','want her','temptation','tempted','seduce','seduction','turned on','ache for','ecstasy','ecstatic'
    ]},
    { key: 'tenderness', tests: [
      'нежност','нежн','ласк','ласков','трепетн','бережн','умилени','умиля','мягкост','теплот к','гладит','прижимает к себе',
      'tender','tenderness','gentle','gentleness','softness','soft','caring','cuddl','sweetness','doting','fondly'
    ]},
    { key: 'love', tests: [
      'любов','люблю','любит','влюблен','влюблена','влюбилас','влюбилс','обожани','обожает','привязанност сердечн','сердце теплеет','родн','тепло','дорогой человек','дорога мне','люба',
      'love','loved','loving','in love','beloved','adore','adoration','adoring','fond','fondness','affection','affectionate','cherish','cherished','smitten','infatuat','sweetheart','heart flutter'
    ]},
    { key: 'protection', tests: [
      'защит','защища','защищ','оберега','оберег','ограждает','опека','опекает','покровит','стоит горой','заслонит','заслонила','не даст в обиду','не отдаст','на страже','прикрыл','прикрыла собой','охраня','бдительн',
      'protect','protective','protection','protector','guard','guarding','guardian','shield','shielding','defend','defender','defensive','watchful','overprotective'
    ]},
    { key: 'devotion', tests: [
      'преданност','предан','преданно','верност','верна ему','верна ей','верен ей','верен ему','служени','присяг','клятв',
      'loyal','loyalty','devotion','devoted','faithful','fidelity','steadfast','unwavering','vow','sworn','stand by'
    ]},
    { key: 'cozy', tests: [
      'уют','уютн','по-домашнему','домашн тепло','тепло дома','плед','камин','у камина','чашка чая','какао','кутаетс','закуталас','свернулас клубк','гнездо','убежищ','мягк свет','ламп','шерстян','носки','тапочк','пахнет домом',
      'cozy','cosy','coziness','snug','snugly','snuggle','curled up','blanket','fireplace','hearth','warm socks','hot cocoa','cup of tea','homely','homey','hygge','safe place','nest','tucked in'
    ]},
    { key: 'longing', tests: [
      'томлени','томит','тоскует по','тоскую по','тоска по','скучает по','скучаю по','ждет его','ждет ее','ждет встречи','мечтает о нем','мечтает о ней',
      'longing','long for','yearn','yearning','pining','pine for','miss him','miss her','missing him','missing her','missing you','homesick','ache of absence'
    ]},
    { key: 'embarrassment', tests: [
      'смущен','смущ','сконфуж','неловк','неудобн','застенчив','робост','робе','краснеет','покраснел','зарделас','зардел','растерялас','стесня',
      'embarrass','embarrassed','embarrassment','awkward','awkwardness','flustered','sheepish','bashful','shy','shyness','timid','blush','blushing','blushed','self-conscious','coy'
    ]},
    { key: 'shame', tests: [
      'стыд','стыдно','пристыж','позор','опозор','унижени','унижен','мортиф','залилас краск',
      'shame','ashamed','shameful','humiliat','humiliated','humiliation','mortified','mortification'
    ]},
    { key: 'guilt', tests: [
      'вина','вину','виноват','виноватост','виновн','провинил','раская','раскаяни','покая','угрызен','совест','самобичев','корит себя','виню себя','моя вина',
      'guilt','guilty','guiltily','remorseful','remorse','repent','repentance','contrite','contrition','conscience','self-blame','self blame','self-loathing','my fault','to blame'
    ]},
    { key: 'disgust', tests: [
      'отвращени','отврат','брезглив','брезгу','омерзени','омерзит','гадлив','гадост','мерзост','мерзк','тошнот','тошнит','мутит','противн','гнусн','склизк','фу,','воротит',
      'disgust','disgusted','disgusting','revulsion','revolted','revolting','repulsed','repulsive','repugnant','nausea','nauseous','nauseated','sickened','sickening','queasy','squeamish','icky','vile','foul','gross','loathsome'
    ]},
    { key: 'relief', tests: [
      'облегчени','облегчен','отлегло','выдохн','с плеч','полегчал','попуст','отпустило','успокоилас','успокоилс','обошлос','пронесло','слава богу',
      'relief','relieved','reprieve','unburdened','weight lifted','lifted','eased','at last','finally over','reassured','reassurance','solace'
    ]},
    { key: 'irony', tests: [
      'ирони','сарказ','саркаст','сардонич','насмеш','усмеш','забав','потеш','цинизм','цинич','ехидн','язвит','темное веселье','черный юмор',
      'irony','ironic','sarcasm','sarcastic','sardonic','wry','smirk','smirking','mock','mocking','amuse','amused','amusement','cynic','cynical','snark','snarky','dark humor','dark humour'
    ]},
    { key: 'respect', tests: [
      'уважени','уважает','почтени','почтител','восхищ','преклон','благоговен','признательн',
      'respect','respectful','admire','admiration','admiring','revere','reverence','awe','esteem','in awe'
    ]},
    { key: 'curiosity', tests: [
      'любопыт','интерес','заинтриг','увлечен','исследов','загадк','fascinat','curious','curiosity','intrigu','interested','inquisitive'
    ]},
    { key: 'joy', tests: [
      'радост','радуетс','рада','рад ','счасть','счастлив','весел','веселье','восторг','восхищ','восхищени','смех','смеетс','улыб','улыбаетс','приподнят','светло на душе','тепло на душе','благодарност','благодар','предвкушени','надежд','окрыл',
      'joy','joyful','joyous','happy','happiness','glad','gladness','delight','delighted','cheerful','cheer','merry','laugh','laughter','smiling','smile','bliss','blissful','excited','excitement','thrilled','warmth','grateful','gratitude','thankful','hopeful','hope'
    ]},
    { key: 'contempt', tests: [
      'презрени','презрен','презира','ненавист','ненавиж','ненавид','высокомер','надменн','снисходительн','пренебрежени','пренебрег','свысока','спес',
      'contempt','contemptuous','disdain','disdainful','scorn','scornful','hatred','hate','hateful','loathing','loathe','sneer','sneering','condescend','condescending','haughty','arrogant','arrogance','superior','derision','derisive'
    ]},
    { key: 'thrill', tests: [
      'азарт','кураж','раж','дерзост','дерзк','бунт','безрассуд','риск','охотнич','кровожадн',
      'thrill','thrilling','reckless','daring','bold','defiant','defiance','rebel','rebellious','hunt','hunting','predatory','bloodlust','gamble'
    ]},
    { key: 'calc', tests: [
      'деловит','прагмат','businesslike','matter-of-fact','pragmat',
      'расчет','рассудит','аналит','следствен','процессуал','трезв','ясност','сосредоточ','собранност','фокус','стратег','методич','просчит','логик',
      'calculat','calculus','analytic','analytical','clinical','focus','focused','strategic','strategy','methodical','precise','precision','logic','logical','cold logic'
    ]},
    { key: 'resolve', tests: [
      'решимост','решител','непреклон','упорств','упрям','стойкост','выдержк','мобилизац','готовност','выживани','долг','сталь','несгибаем',
      'determin','resolve','resolute','resolution','stubborn','stubbornness','grit','unyielding','unbending','survival','survive','duty','perseveran','tenacity','tenacious'
    ]},
    { key: 'irritation', tests: [
      'раздраж','бесит','бесят','досад','досадн','ворчлив','брюзж','сварлив','злит по мелоч','заеб','достал','достали','надоел','надоед','выбешив','цепляетс','огрызаетс','колюч','ершист','ворчит',
      'irritat','irritated','irritable','irritation','annoy','annoyed','annoyance','vexed','vexation','exasperat','peeved','miffed','testy','snappy','snappish','grumpy','grouchy','cranky','fed up','sick of','impatient','impatience','prickly','petty'
    ]},
    { key: 'stress', tests: [
      'стресс','напряж','давлени','перегруз','на пределе','цейтнот','аврал','сдавлен',
      'stress','stressed','tense','tension','pressure','strain','strained','overload','overloaded','overworked','under pressure','pressured'
    ]},
    { key: 'nervous', tests: [
      'насторож','бдительн','wary','wariness','guarded','vigilant','vigilance',
      'нервоз','нервнич','нервн','нервы','мандраж','волнени','взволнован','ерзает','ерзан','неусидч','беспокойств','беспокоитс','взвинчен','на взводе','дергаетс','дерган','суетлив','теребит','кусает губ','места себе не',
      'nervous','nervousness','nervy','jittery','jitters','fidget','fidgety','restless','restlessness','antsy','edgy','on edge','keyed up','wound up','apprehensive','apprehension','unsettled','uneasy','butterflies','stage fright','concern','concerned','обеспокоен'
    ]},
    { key: 'panic', tests: [
      'паник','паничес','страх','страш','испуг','испуган','ужас','ужасн','кошмар','тревог','тревож','обеспоко','дрож','дрожит','дрожащ','растерян','растерянн','смятен','сует','спешк','спешит','тороп','торопит','срочн','аварийн','хаос','хаотич','безумн','отчаянн','в отчаяни','шок','шокирован','ошелом','ошарашен','опасен','опасност','на грани','неистово','лихорадоч','срыва','срыв','адреналин',
      'panic','panicked','panicking','fear','fearful','afraid','scared','fright','frightened','terror','terrified','horror','horrified','nightmare','anxious','anxiety','worry','worried','shaking','shaky','trembling','tremor','confused','confusion','hurry','hurried','rush','rushed','urgent','urgency','emergency','chaos','chaotic','frantic','frenzy','desperate','desperation','alarm','alarmed','alarming','shock','shocked','stunned','startled','overwhelmed','overwhelm','unsafe','danger','dangerous','breakdown','meltdown','adrenaline','distress','distressed','dread','dreadful'
    ]},
    { key: 'angry', tests: [
      'ярост','ярость','злость','раскален','раскалён','злитс','злой','злая','злоб','гнев','гневн','агресс','агрессив','враждеб','враждебн','озлоб','возмущ','негодован','фрустрац','фрустрир','задет','вскип','кипит','кипение','грубо','жестко','жесток','жестокост','свиреп','озверел','разъяр','вспыльчив','взбеш','бешен','бешенств','оскорблен','оскорблени',
      'angry','anger','rage','raging','furious','fury','mad','madness','irate','ire','wrath','wrathful','cruel','cruelty','brutal','brutality','vicious','viciousness','savage','ferocious','frustrat','frustrated','frustration','agitated','agitation','hostile','hostility','resent','resentful','resentment','outrage','outraged','offended','insulted','aggression','aggressive','enraged','boiling','seething','heated','heatedly','spiteful','аффект','venomous','cross'
    ]},
    { key: 'disappointment', tests: [
      'разочарован','разочарова','разочарование','обманут','обманул','обманулас','не оправдал','не оправдалис','ожидания не','подвел','подвела','обещал и не','зря надеял','напрасно ждал','остыло','потускнел',
      'disappoint','disappointed','disappointing','disappointment','let down','letdown','disillusion','disillusioned','disenchant','failed expectations','fell short','anticlimax','deflated'
    ]},
    { key: 'apathy', tests: [
      'апати','апатич','подавлен','подавленн','опустошен','выгоран','выгорел','обесси','бессили','вял','вялост','безволи','безразличие ко всему','ничего не хочет','нет сил','упадок сил','оцепенени','отупени','заторможен','депресс','уныни','уныл','усталост','устал','истощени','изнеможени','изнурен','смирени',
      'apathy','apathetic','listless','listlessness','lethargy','lethargic','burnout','burned out','burnt out','drained','depleted','numb','numbness','empty','emptiness','hollow','sluggish','languid','torpor','despondent','despondency','depressed','depression','dejected','dejection','no energy','can\'t be bothered','exhausted','exhaustion','tired','fatigue','weary','worn out','resigned','resignation'
    ]},
    { key: 'bored', tests: [
      'скук','скучн','скучает','скучан','занудств','монотонн','однообраз','рутин','томитс','маетс','убивает время','нечем зан','тянетс время',
      'bored','boredom','boring','dull','dullness','tedious','tedium','monotony','monotonous','humdrum','uneventful','idle','idling','restive','killing time','nothing to do','yawn'
    ]},
    { key: 'cold', tests: [
      // Месть в дневнике — «сухая», «холодная»: выдержанная, а не вспышка гнева.
      'месть','мести','мстит','мщени','отомст','revenge','vengeance','vengeful',
      'равнодуш','безразлич','холодност','холодно относ','холоден','холодна','отстранен','отчужден','отчуждени','дистанц','бесстраст','безучаст','черств','ледян','холод','хладнокров','беспощадн','озноб','замкнут','закрылас','закрылс',
      'indifferent','indifference','uncaring','unmoved','detached','detachment','aloof','aloofness','distant','withdrawn','impassive','dispassionate','unfeeling','callous','cold','coldness','icy','frosty','remote','disinterested','disengaged'
    ]},
    { key: 'sad', tests: [
      'грусть','груст','печаль','печальн','тоск','щемящ','разлук','wistful','скорб','горе','горев','слез','слеза','слезы','слезами','рыдан','плакс','плачет','плач','разбит','одиночеств','одинок','меланхол','безнад','отчаяни','безысход','больно','тяжело','тяжесть','жалость','сожален','ностальг','сердце разбито','разбитое сердце','обида','обижен','обиженн','горечь','горьк',
      'sad','sadness','sorrow','sorrowful','sorrowing','grief','grieving','mourning','mourne','melancholy','melancholic','blue','downcast','downhearted','unhappy','misery','miserable','lonely','loneliness','alone','heartbroken','heartbreak','despair','despairing','hopeless','hopelessness','gloom','gloomy','dreary','somber','sombre','regret','regretful','regrets','hurt','hurting','pain','painful','sulk','sullen','doleful','tearful','tears','tear','cry','crying','weeping','weep','sob','sobbing','homesick','nostalgic','nostalgia','bitter','bittersweet'
    ]},
    { key: 'neutral', tests: [
      'спокой','спокойн','ровн','размерен','уравновеш','тихо на душе','собран','сосредоточ','задумчив','раздумь','штил',
      'calm','calmness','composed','composure','steady','even-tempered','settled','centered','centred','collected','contemplative','pensive','thoughtful','quiet','still'
    ]},
    { key: 'peace', tests: [
      'покой','покоем','покоя','умиротвор','безмятеж','благодат','тишина','тишине','тихо и','отдых','отдохн','передышк','убаюк','дремл','полудрем','сон подступ','мир на душе','ничего не тревож','отпустило все','ровное дыхани',
      'peace','peaceful','serene','serenity','tranquil','tranquility','retreat','stillness','repose','rest','restful','at rest','quietude','lull','drowsy','drifting off','nothing troubles','bliss of quiet'
    ]}
  ];
  for (const entry of patterns) {
    if (entry.tests.some(test => естьСлово(raw, test))) return entry.key;
  }
  return (ДОБОР.find(([, rx]) => rx.test(raw)) || [''])[0];
}

// Добор: чувства, которых не было в словаре выше. Смотрим сюда последними, чтобы
// лист и знак слов, известных раньше, остались прежними. Начало слова; «ё» — уже «е».
const ДОБОР = [
  ['tenderness', 'сочувств|сострадан|эмпат|забот|участи[еямю](?![а-я])|милосерд|доброт|добр(?:ый|ая)(?![а-я])|великодуш|щедр|растроган|умилен|сентимент|дружелюб|симпат|разнежен|душевн', 'compassion|sympath|empath|car(?:e|ing)(?![a-z])|kind(?:ness)?(?![a-z])|generous|generosity|touched|moved(?![a-z])|forgiv|friendl|sentimental|warm-hearted'],
  ['love', 'близост|единени|родств|взаимност', 'intima|close(?:ness)?(?![a-z])|connect'],
  ['devotion', 'довери|доверя|вера(?![а-я])|веру(?![а-я])|верой(?![а-я])|искренн|честн|откровенн', 'trust|hones|sincer|candor|candid|faith(?![a-z])'],
  ['resolve', 'уверенн|смел|храбр|отваг|отважн|мужеств|настойчив|серьезн|строг|суров|целеустремл', 'confiden|brave|courag|serious|stern|solemn|motivat|persisten'],
  ['joy', 'довольств|доволен|довольна|довольны|удовольств|наслажд|вдохнов|бодрост|бодр(?:ый|ая)(?![а-я])|энерг|прилив сил|польщен|задор|игрив|эмоциональный подъем', 'content(?:ment)?(?![a-z])|pleas(?:ed|ure|ant)|inspir|energi|energetic|refreshed|enthusias|eager|anticipat|flattered|fulfil|playful'],
  ['relief', 'свобод|легкост|раскованн|раскрепощ', 'free(?:dom)?(?![a-z])|lightness|light(?![a-z])|liberat'],
  ['peace', 'расслаб|ленив|лень(?![а-я])|сонлив|сонн|нег(?:а|е|ой|у)(?![а-я])|истом|принят|терпени|терпелив', 'relax|sleepy|lazy|laziness|accept|patien|mellow'],
  ['cozy', 'комфорт|сытост', 'comfy|comfortable'],
  ['neutral', 'невозмутим|рассеян|отвлечен', 'absent-minded|unbothered|unperturbed'],
  ['longing', 'мечтател|мечта(?![а-я])|мечты(?![а-я])|грезы', 'dream(?:y|ing)(?![a-z])|wish(?:ful|ing)'],
  ['respect', 'очарован|зачарован|заворож', 'enchant|captivat|mesmeri|dazzled|spellbound'],
  ['curiosity', 'недоумен|изумлен|изумл|поражен|ожидани|озадач', 'puzzl|perplex|baffl|bemus|bewilder|astonish|amaz|surpris|expectant|expectation|wonder'],
  ['embarrassment', 'скованн|зажат|конфуз', 'tongue-tied|self-aware'],
  ['nervous', 'опаск|опасени|подозр|недовер|сомнен|сомнева|неуверен|осторожн|замешат|двойствен|противоречив|раздрай|дискомфорт|колеба', 'suspic|distrust|mistrust|doubt|uncertain|unsure|insecur|hesita|cautio|careful|alert|conflicted|ambivalen|torn(?![a-z])|discomfort'],
  ['panic', 'потрясен|ступор|оторопь|оторопел|обескуражен', 'dazed|dismay|startle|rattled'],
  ['madness', 'наважден|помутнен|дурман|гипноз|головокруж', 'dizzy|dizziness|trance|hypnot'],
  ['thrill', 'протест|опьянен|опьянел|хмел|захмел', 'drunk|tipsy|intoxicat|protest'],
  ['craving', 'голод|голоден|голодн', 'hungry|hunger(?![a-z])|starv'],
  ['obsession', 'жадн', 'greed'],
  ['irony', 'кокет|флирт|лукав|шалов', 'flirt|teas(?:e|ing)|cheek|impish|mischiev'],
  ['calc', 'коварств|коварн|хитр|замысел', 'cunning|sly(?![a-z])|scheming|crafty'],
  ['codependency', 'покорн|послушн|послушан', 'submissi|obedien|docile'],
  ['contempt', 'злорад|неприязн|антипати|ехид', 'spite|malic|schadenfreude|dismissive|antipath|dislike'],
  ['disgust', 'отторжен|неприят', 'aversion|averse'],
  ['irritation', 'нетерпен|недовольн|недовольств', 'displeas|discontent'],
  ['cold', 'отрешен|сдержанн|скрытн|немногословн', 'secretive|reserved|closed-off|closed off|taciturn'],
  ['disappointment', 'обманутост', 'betrayed|cheated on'],
  ['sad', 'боль(?!ш|ниц|нич|ной)|мук[аиу](?![а-я])|мучен|страдан|страда|хрупк|раним|беззащитн|беспомощн|непонят', 'pity|helpless|powerless|fragile|reject|ignored|misunderstood|suffer|torment|anguish'],
  ['apathy', 'измотан|изможден|фатализм', 'spent(?![a-z])|worn(?![a-z])'],
].map(([лист, ру, en]) => [лист, new RegExp('(?<![a-zа-я])(?:' + ру + '|' + en + ')', 'u')]);

// Запись — как в настоящем дневнике: абзацы с красной строки (перенос
// строки в тексте, в том числе написанный моделью буквально «\n»),
// зачёркнутое — ~~так~~.
// Разметка записи: ***жирный курсив***, **жирный**, *курсив*, __подчёркнутое__,
// ~~зачёркнутое~~. Текст уже экранирован — звёздочки и подчёркивания в нём свои.
function разметкаДневника(s) {
  return s
    .replace(/\*\*\*(\S(?:.*?\S)?)\*\*\*/g, '<b><i>$1</i></b>')
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<b>$1</b>')
    .replace(/__(\S(?:.*?\S)?)__/g, '<u>$1</u>')
    .replace(/(^|[^*\p{L}\d])\*(\S(?:[^*]*?\S)?)\*(?![\p{L}\d*])/gu, '$1<i>$2</i>')
    .replace(/~~(.*?)~~/g, '<s>$1</s>');
}

function renderDiaryText(value) {
  // U+2800 и широкий пробел вместо пробелов — обычными (см. render/dreams.js).
  return String(value ?? '').replace(/[\u2800\u3000]/g, ' ').replace(/\\n/g, '\n').split(/\n+/).map(s => s.trim()).filter(Boolean)
    .map(абзац => разметкаДневника(escapeHtml(абзац)))
    .join('<br><span class="hud-diary-indent" aria-hidden="true"></span>');
}

function getDiaryStickerText(author) {
  const safe = String(author ?? '').trim();
  if (!safe || safe === 'empty' || safe === 'none') return 'N';
  const parts = safe.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'N';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Бумажные слои записи. Раньше это была одна и та же строка для всех
// записей, поэтому все листы были одинаковыми. Теперь складка, кольцо от
// чашки и наклон завитка считаются от того же seed, что и кляксы: лист
// каждой записи свой, но при перерисовке не прыгает.
function buildDiaryPaper(seed) {
  const n = Array.from(String(seed || '')).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const creaseTop = 30 + (n % 34);
  const hasRing = (n % 3) !== 0;
  const ringLeft = 10 + ((n * 3) % 66);
  const ringTop = 10 + ((n * 7) % 54);
  const ringSize = 26 + (n % 20);
  const ringTilt = (n * 11) % 360;
  const ring = hasRing
    ? `<span class="hud-diary-ring" style="left:${ringLeft}%; top:${ringTop}%; width:${ringSize}px; height:${Math.round(ringSize * 0.62)}px; transform:rotate(${ringTilt}deg);"></span>`
    : '';
  return '<span class="hud-diary-paper"></span><span class="hud-diary-holes"></span>'
    + `<span class="hud-diary-crease" style="top:${creaseTop}%;"></span>`
    + ring
    + '<span class="hud-diary-curl"></span>'
    // Сургучная печать (настройка waxSeal, css/deco.css) — в углу листа.
    + '<i class="hud-diary-wax" aria-hidden="true"></i>';
}

function buildDiaryStains(seed) {
  const stableSeed = Array.from(String(seed || '')).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return Array.from({ length: 3 }, (_, i) => {
    const left = 6 + ((stableSeed + i * 23) % 76);
    const top = 12 + ((stableSeed * 7 + i * 41) % 62);
    const size = 10 + ((stableSeed + i * 17) % 16);
    const opacity = 0.07 + ((stableSeed + i * 13) % 12) / 100;
    const rotation = (stableSeed + i * 29) % 360;
    return `<span class="hud-diary-stain" style="left:${left}%; top:${top}%; width:${size}px; height:${size}px; opacity:${opacity}; transform:rotate(${rotation}deg);"></span>`;
  }).join('');
}

// Английские слова настроения по-русски — для штампа в русском интерфейсе.
// Перевод слова, а не имя листа: «craving» — «жажда», «melancholy» —
// «меланхолия», хотя оба лежат на своих листах.
const НАСТРОЕНИЕ_ПО_РУССКИ = {
  sadness: 'грусть', sad: 'грусть', sorrow: 'печаль', grief: 'горе', melancholy: 'меланхолия', loneliness: 'одиночество', lonely: 'одиночество',
  stress: 'напряжение', tension: 'напряжение', tense: 'напряжение', anxiety: 'тревога', anxious: 'тревога', worry: 'беспокойство', worried: 'беспокойство',
  nervous: 'нервы', restless: 'беспокойство', unease: 'тревога', uneasy: 'тревога', dread: 'ужас', fear: 'страх', afraid: 'страх', terror: 'ужас', scared: 'страх',
  anger: 'злость', angry: 'злость', rage: 'ярость', fury: 'ярость', furious: 'ярость', irritation: 'раздражение', irritated: 'раздражение', annoyed: 'раздражение', frustration: 'досада', frustrated: 'досада', resentment: 'обида', hurt: 'обида',
  panic: 'паника', calm: 'спокойствие', peace: 'покой', peaceful: 'покой', serenity: 'безмятежность', relief: 'облегчение', relieved: 'облегчение',
  guilt: 'вина', guilty: 'вина', shame: 'стыд', ashamed: 'стыд', embarrassment: 'смущение', embarrassed: 'смущение', shy: 'смущение', flustered: 'смущение',
  longing: 'томление', yearning: 'томление', pining: 'томление', wistful: 'светлая грусть', nostalgia: 'ностальгия', nostalgic: 'ностальгия',
  joy: 'радость', happy: 'радость', happiness: 'счастье', delight: 'восторг', excitement: 'восторг', excited: 'восторг', elation: 'ликование', euphoria: 'эйфория', bliss: 'блаженство',
  triumph: 'триумф', pride: 'гордость', proud: 'гордость', smug: 'самодовольство', satisfaction: 'удовлетворение', satisfied: 'удовлетворение', victory: 'победа',
  love: 'любовь', affection: 'нежность', tenderness: 'нежность', tender: 'нежность', adoration: 'обожание', devotion: 'преданность', loyalty: 'верность', warmth: 'тепло',
  cozy: 'уют', cosy: 'уют', comfort: 'уют', lust: 'страсть', desire: 'желание', 'strong desire': 'сильное желание', passion: 'страсть', arousal: 'возбуждение', aroused: 'возбуждение', craving: 'жажда', hunger: 'голод', temptation: 'искушение',
  obsession: 'одержимость', obsessed: 'одержимость', fixation: 'зацикленность', jealousy: 'ревность', jealous: 'ревность', envy: 'зависть', possessive: 'собственничество', possessiveness: 'собственничество',
  codependency: 'созависимость', attachment: 'привязанность', realization: 'прозрение', epiphany: 'озарение', clarity: 'ясность', understanding: 'понимание',
  collapse: 'крах', despair: 'отчаяние', hopeless: 'безнадёжность', hopelessness: 'безнадёжность', devastation: 'сокрушение', devastated: 'сокрушение', emptiness: 'пустота', numb: 'оцепенение', numbness: 'оцепенение',
  disgust: 'отвращение', contempt: 'презрение', disdain: 'пренебрежение', disappointment: 'разочарование', disappointed: 'разочарование', betrayal: 'предательство',
  apathy: 'апатия', tired: 'усталость', exhaustion: 'изнеможение', exhausted: 'изнеможение', fatigue: 'усталость', boredom: 'скука', bored: 'скука',
  cold: 'холод', coldness: 'холодность', detached: 'отстранённость', detachment: 'отстранённость', indifference: 'безразличие', control: 'контроль', dominance: 'доминирование', power: 'власть',
  madness: 'безумие', insanity: 'безумие', paranoia: 'паранойя', confusion: 'смятение', confused: 'смятение', resolve: 'решимость', determination: 'решимость', determined: 'решимость', defiance: 'вызов',
  thrill: 'азарт', adrenaline: 'адреналин', irony: 'ирония', sarcasm: 'сарказм', amusement: 'усмешка', amused: 'усмешка', playful: 'игривость', mischief: 'озорство',
  respect: 'уважение', admiration: 'восхищение', awe: 'трепет', curiosity: 'любопытство', curious: 'любопытство', intrigue: 'интерес', interest: 'интерес', surprise: 'удивление', shock: 'шок', shocked: 'шок',
  protective: 'защита', protection: 'защита', hope: 'надежда', hopeful: 'надежда', gratitude: 'благодарность', grateful: 'благодарность', vulnerability: 'уязвимость', vulnerable: 'уязвимость', loss: 'потеря',
  bittersweet: 'светлая грусть', neutral: 'ровно',
};
// Подписи, которые у разных английских слов общие, а листы по словам выходили
// разные: «тревога» у anxiety ложилась на лист паники, у unease — на обычный.
const ЛИСТ_ПО_СЛОВУ = {
  'тревога': 'panic', 'беспокойство': 'nervous', 'волнение': 'nervous', 'досада': 'irritation', 'обида': 'sad',
  'блаженство': 'joy', 'веселье': 'joy', 'самодовольство': 'triumph', 'нежность': 'tenderness', 'тепло': 'love', 'уют': 'cozy', 'страсть': 'lust',
  'ясность': 'realization', 'опустошение': 'apathy', 'пустота': 'apathy', 'паранойя': 'madness', 'вызов': 'thrill', 'трепет': 'respect', 'интерес': 'curiosity',
  // Слова, у которых своего листа не было вовсе — запись выходила «ровной».
  'усмешка': 'irony', 'озорство': 'irony', 'игривость': 'joy', 'удивление': 'curiosity', 'уязвимость': 'sad', 'потеря': 'sad', 'предательство': 'disappointment',
};
const словоИзСловаря = (w) => Object.hasOwn(НАСТРОЕНИЕ_ПО_РУССКИ, w);
// Слово модели, по которому и подпись, и лист: целиком, иначе последнее
// знакомое («quiet longing» — «longing»). Не знаем — ''.
function знакомоеСлово(сырое) {
  const s = сырое.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return словоИзСловаря(s) ? s : s.split(' ').reverse().find(словоИзСловаря) || '';
}
// Не знаем слова — имя листа.
function настроениеПоРусски(сырое, тема) {
  const слово = знакомоеСлово(сырое);
  return слово ? НАСТРОЕНИЕ_ПО_РУССКИ[слово] : тема.имя;
}

// Штамп настроения рядом с датой: значок темы листа и само слово модели.
// Русское — как написано («хищный азарт», «тоска» на листе грусти).
// Английское — в русском интерфейсе переводом слова, в английском — как есть.
// Без настроения штампа нет.
/** Слово настроения для экрана: русское как есть, английское — переводом. Нет — ''. */
export function словоНастроения(mood, key) {
  const тема = ТЕМЫ_ДНЕВНИКА[key];
  const сырое = String(mood ?? '').trim();
  if (!тема || !сырое || /^(empty|none|neutral|нейтрально)$/i.test(сырое)) return '';
  return /[а-яё]/i.test(сырое) ? сырое.replace(/_/g, ' ').toLowerCase()
    // Незнакомое слово — как написала модель: «ровно» было бы неправдой.
    : английский() || !настроениеЗнакомо(сырое) ? сырое.replace(/_/g, ' ').toLowerCase() : настроениеПоРусски(сырое, тема);
}
export function штампНастроения(mood, key) {
  const тема = ТЕМЫ_ДНЕВНИКА[key];
  const слово = словоНастроения(mood, key);
  if (!слово) return '';
  // Слово целиком, без обрезки: длинное переносится на вторую строку штампа.
  return `<span class="hud-diary-stamp" title="Настроение: ${escapeHtml(слово)} · лист «${тема.имя}»">${ико(тема.значок, 'hud-diary-stamp-ico')}<span>${escapeHtml(слово)}</span></span>`;
}

// Живой слой листа (css/diary-moods.css): у тем с частицами — шесть частиц,
// у остальных пустой слой, на нём рисуют ::before и ::after. Нейтральному не нужен.
const С_ЧАСТИЦАМИ = new Set(['love', 'lust', 'cozy', 'disgust', 'joy', 'cold', 'collapse', 'jealousy', 'sad', 'longing', 'craving', 'disappointment', 'apathy', 'triumph', 'respect', 'irritation', 'relief', 'angry', 'panic', 'madness', 'guilt', 'tenderness']);
const ЧАСТИЦЫ = '<i class="hud-dp"></i>'.repeat(6);
const живойСлой = (key) => key === 'neutral' ? '' : `<span class="hud-diary-fx" aria-hidden="true">${С_ЧАСТИЦАМИ.has(key) ? ЧАСТИЦЫ : ''}</span>`;

// Запись дневника для видов (render/views-diary.js): те же поля, что у листа.
const пустоеПоле = (v) => !v || /^(none|empty)$/i.test(String(v).trim());
export function записьДляВида(entry) {
  if (typeof entry === 'string') {
    const parts = entry.split('|'); let time = parts[0].trim(); let text = parts.length > 1 ? parts.slice(1).join('|').trim() : '';
    if (!text) { text = time; time = 'Скрытая запись'; }
    return { автор: '', время: time, текст: renderDiaryText(text), оНей: '', ключ: 'neutral', слово: '', значок: 'pause' };
  }
  const e = entry || {};
  const ключ = normalizeDiaryMood(e.mood || e.emotion || '');
  return {
    автор: пустоеПоле(e.author) ? '' : String(e.author), время: e.time || 'Скрытая запись', текст: renderDiaryText(e.text || ''),
    оНей: пустоеПоле(e.aboutUser) ? '' : renderDiaryText(e.aboutUser), ключ, слово: словоНастроения(e.mood || e.emotion || '', ключ),
    значок: (ТЕМЫ_ДНЕВНИКА[ключ] || {}).значок || 'heart',
    // Слово настроения есть, но словарь его не знает: виду нужен запасной знак.
    незнакомо: !!словоНастроения(e.mood || e.emotion || '', ключ) && !настроениеЗнакомо(e.mood || e.emotion),
  };
}

// Дневники ведут только персонажи: в промпте «NEVER {{user}}», но модель
// иногда пишет запись и за игрока — от лица его персоны. Такие записи HUD не
// показывает: мысли игрока пишет сам игрок. Тёзка игрока с фамилией
// («Мари Беннет» при игроке «Мари») — другой человек, его запись остаётся.
const словаИмени = (v) => String(v || '').toLowerCase().replace(/ё/g, 'е').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// игрок — имя или список имён: персона и имя игрока из его карточки HUD
// (персона «Павел», в карточке «Павел Орлов» — модель подписывает и так, и так).
export function этоЗаписьИгрока(запись, игрок = getSafeUserName()) {
  if (Array.isArray(игрок)) return игрок.some(и => и && этоЗаписьИгрока(запись, и));
  const автор = запись && typeof запись === 'object' ? String(запись.author ?? запись['Автор'] ?? '').trim() : '';
  if (!автор) return false;
  if (/^\{\{\s*user\s*\}\}$/i.test(автор)) return true;
  const А = словаИмени(имяБезПриставки(автор)), И = словаИмени(имяБезПриставки(игрок));
  if (!А.length || !И.length) return false;
  return А.join(' ') === И.join(' ') || (А.length === 1 && А[0] === И[0]);
}
export const безЗаписейИгрока = (items, игрок) => Array.isArray(items) ? items.filter(з => !этоЗаписьИгрока(з, игрок)) : items;

export function buildDiaryHTML(diaryData, uid, isChecked, пол = '', игрок) {
  diaryData = безЗаписейИгрока(diaryData, игрок);
  let html = `<div class="hud-tab-content ${isChecked ? 'active' : ''}" id="content-${uid}"><div class="hud-diary-container">`;
  if (!diaryData || diaryData.length === 0) {
    return html + `<div class="hud-diary-empty">📖 Записей дневника пока нет.</div></div></div>`;
  }
  // Свой вид дневника (Кастомизация → Вид блоков); «Тетрадь» — лист ниже.
  // Запись о {{user}}: о нём, о ней; пол не понять — нейтрально.
  const подпись = пол === 'm' ? 'О нём' : пол === 'f' ? 'О ней' : 'Об игроке';
  const вид = видБлока('diaryView');
  const свой = вид && вид !== 'classic' ? видДневника(diaryData.map(записьДляВида), вид, подпись) : '';
  if (свой) return html.replace('hud-diary-container', 'hud-diary-container is-alt') + свой + `</div></div>`;
  diaryData.forEach(entry => {
    const seed = typeof entry === 'object' && entry !== null ? `${entry.author || ''}|${entry.time || ''}|${entry.text || ''}` : String(entry || '');
    const moodKey = typeof entry === 'string' ? 'neutral' : normalizeDiaryMood(entry.mood || entry.emotion || '');
    const штамп = typeof entry === 'string' ? '' : штампНастроения(entry.mood || entry.emotion || '', moodKey);
    const sticker = (typeof entry === 'object' && entry !== null && entry.author && !/^(?:none|empty)$/i.test(String(entry.author).trim()))
      ? кружокФото('span', 'hud-diary-sticker', String(entry.author), getDiaryStickerText(entry.author))
      : '';
    const stains = buildDiaryStains(seed);
    // Бумажные слои идут отдельными узлами, а не псевдоэлементами: ::before и
    // ::after у записи уже заняты полем и настроенческими кляксами.
    const paper = buildDiaryPaper(seed);
    // Текст записи и «О ней» — слова модели: data-i18n-skip, чтобы английский
    // словарь их не трогал (выделенное слово отдельным узлом выходило «eyes»).

    if (typeof entry === 'string') {
      let parts = entry.split('|'); let time = parts[0].trim(); let text = parts.length > 1 ? parts.slice(1).join('|').trim() : '';
      if (!text) { text = time; time = 'Скрытая запись'; }
      html += `<div class="hud-diary-entry hud-diary-mood-${moodKey}">${paper}${sticker}${stains}<span class="hud-diary-damage" aria-hidden="true"></span>${живойСлой(moodKey)}<div class="hud-diary-time">${escapeHtml(time)}${штамп}</div><div class="hud-diary-text${безБуквицы(text)}" data-i18n-skip>${renderDiaryText(text)}</div></div>`;
    } else {
      const author = entry && entry.author && entry.author.toLowerCase() !== 'none' && entry.author.toLowerCase() !== 'empty' ? entry.author : '';
      const time = entry && entry.time ? entry.time : 'Скрытая запись';
      const aboutUser = entry && entry.aboutUser && entry.aboutUser.toLowerCase() !== 'none' && entry.aboutUser.toLowerCase() !== 'empty' ? entry.aboutUser : '';
      const text = entry && entry.text ? entry.text : '';
      html += `<div class="hud-diary-entry hud-diary-mood-${moodKey}"${ключАвтора(author)}>${paper}${sticker}${stains}<span class="hud-diary-damage" aria-hidden="true"></span>${живойСлой(moodKey)}${author ? `<div class="hud-diary-author">${escapeHtml(имяБезПриставки(author))}</div>` : ''}<div class="hud-diary-time">${escapeHtml(time)}${штамп}</div><div class="hud-diary-text${безБуквицы(text)}" data-i18n-skip>${renderDiaryText(text)}</div>${aboutUser ? (settings.diaryVeil === false
        ? `<div class="hud-diary-about-user"><span class="hud-diary-about-label">${подпись}:</span> <span data-i18n-skip>${renderDiaryText(aboutUser)}</span></div>`
        : `<div class="hud-diary-about-user hud-wash is-closed" role="button" tabindex="0" aria-expanded="false"><span class="hud-diary-about-label">${подпись}:</span> <span class="hud-wash-text" data-i18n-skip>${renderDiaryText(aboutUser)}</span><span class="hud-veil"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5Z"/></svg>нажми, чтобы прочесть</span></span></div>`) : ''}</div>`;
    }
  });
  return html + `</div></div>`;
}

export function hudHasMeaningfulDiary(items, игрок) {
  return Array.isArray(items) && безЗаписейИгрока(items, игрок).some(i => {
    if (typeof i === 'string') return hudHasMeaningfulValue(i);
    if (!i || typeof i !== 'object') return false;
    return hudHasMeaningfulValue(i.text) || hudHasMeaningfulValue(i.aboutUser);
  });
}

// --- Дневник тела ----------------------------------------------------------
//
// Отдельная вкладка для записей о близости. Тот же почерк, другая бумага:
// тёмная, с каплями воска вместо чернильных пятен. Разделение не
// косметическое — обычный дневник читают ради сюжета, этот ради тела, и
// мешать их в одной ленте значит терять и то, и другое.

// Капли воска. Позиция и размер выведены из текста записи, поэтому у одной
// и той же записи капли всегда на одном месте.
function buildWaxDrops(seed) {
  const base = hudHashSeed(String(seed || ""));
  const count = 2 + (base % 3);
  return Array.from({ length: count }, (_, i) => {
    const s = base + i * 977;
    const left = 6 + (s % 84);
    const top = 8 + ((s >> 3) % 74);
    const size = 9 + ((s >> 6) % 13);
    const tail = 10 + ((s >> 9) % 22);
    return `<span class="hud-wax" style="left:${left}%; top:${top}%; width:${size}px; height:${size}px; --tail:${tail}px;"></span>`;
  }).join("");
}

// «Почерк тела» (настройка bodyDiaryHand): запись меняет вид по накалу той
// же карточки — «Готовность к оргазму» и «Жизненные показатели» автора.
// calm — как раньше; warm — теплее, чуть наклонно; peak — крупнее, рваный
// ритм; after — ровно и мельче. Читаемость прежде всего: сдвиги до 2px и 2°,
// цвет и контраст не меняются. Ритм — из хэша текста, не случайный: при
// перерисовке запись не «пляшет».
const первоеЧисло = (s) => { const м = String(s || '').match(/(\d+(?:[.,]\d+)?)\s*(%|\/\s*10)?/); if (!м) return null; const n = parseFloat(м[1].replace(',', '.')); return м[2] && м[2].includes('%') ? n / 10 : n; };
export function почеркЗаписи({ org = '', vit = '', mood = '', text = '' } = {}) {
  const о = первоеЧисло(org);
  const пульс = (() => { const м = String(vit || '').match(/(?:пульс|чсс|hr|pulse|bpm)\D{0,6}(\d{2,3})|(\d{2,3})\s*(?:уд|bpm)/i); return м ? Number(м[1] || м[2]) : null; })();
  const после = /(?<![\p{L}])(?:после|отход|расслаб|обмяк|утих|успока|истом|afterglow|after|spent|relax)/iu.test(mood + ' ' + text);
  const пик = (о != null && о >= 8) || (пульс != null && пульс >= 120) || /(?<![\p{L}])(?:на грани|пик|оргазм|кончил|кончает|peak|climax|orgasm)/iu.test(mood);
  if (пик && !после) return 'peak';
  if (после && (о == null || о <= 4)) return 'after';
  if ((о != null && о >= 5) || (пульс != null && пульс >= 100)) return 'warm';
  return 'calm';
}
// Наклон и подъём строки из хэша текста: −2…2° и −2…2px.
export function ритмПочерка(текст) {
  let h = 2166136261;
  for (const ch of String(текст || '')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const a = ((h % 401) / 100) - 2, b = (((h >>> 9) % 401) / 100) - 2;
  return { наклон: Math.round(a * 50) / 100, подъём: Math.round(b * 50) / 100 };
}

export function buildBodyDiaryHTML(items, uid, isChecked, накалАвтора = null, игрок) {
  items = безЗаписейИгрока(items, игрок);
  let html = `<div class="hud-tab-content ${isChecked ? "active" : ""}" id="content-${uid}"><div class="hud-diary-container hud-body-diary">`;
  if (!Array.isArray(items) || !items.length) {
    return html + `<div class="hud-diary-empty">Записей пока нет.</div></div></div>`;
  }
  // Свой вид (Кастомизация → Вид блоков): накал записи — как у «Почерка тела».
  const вид = видБлока('bodyDiaryView');
  if (вид && вид !== 'classic') {
    const записи = items.map(entry => {
      const e = (entry && typeof entry === 'object') ? entry : { text: String(entry || '') };
      const author = пустоеПоле(e.author) ? '' : e.author, mood = пустоеПоле(e.mood) ? '' : e.mood;
      const н = typeof накалАвтора === 'function' ? (накалАвтора(author) || {}) : {};
      const накал = почеркЗаписи({ ...н, mood, text: e.text || '' });
      // «Почерк тела» — и в этих видах: строка записи наклоняется и дышит по накалу.
      const р = settings.bodyDiaryHand === 'on' && накал !== 'calm' ? ритмПочерка(e.text || '') : null;
      const слова = renderDiaryText(e.text || '');
      return { автор: author, время: пустоеПоле(e.time) ? '' : e.time, текст: р ? `<span class="hud-body-hand" data-hand="${накал}" style="--h-tilt:${р.наклон}deg;--h-rise:${р.подъём}px">${слова}</span>` : слова, настроение: mood, накал };
    });
    const свой = видДневникаТела(записи, вид);
    if (свой) return html.replace('hud-body-diary', 'hud-body-diary is-alt') + свой + `</div></div>`;
  }
  items.forEach(entry => {
    const e = (entry && typeof entry === "object") ? entry : { text: String(entry || "") };
    const seed = `${e.author || ""}|${e.time || ""}|${e.text || ""}`;
    const author = e.author && !/^(none|empty)$/i.test(e.author) ? e.author : "";
    const time = e.time && !/^(none|empty)$/i.test(e.time) ? e.time : "";
    const mood = e.mood && !/^(none|empty)$/i.test(e.mood) ? e.mood : "";
    let почерк = '';
    if (settings.bodyDiaryHand === 'on') {
      const н = typeof накалАвтора === 'function' ? (накалАвтора(author) || {}) : {};
      const вид = почеркЗаписи({ ...н, mood, text: e.text || '' });
      if (вид !== 'calm') { const р = ритмПочерка(e.text || ''); почерк = ` data-hand="${вид}" style="--h-tilt:${р.наклон}deg;--h-rise:${р.подъём}px"`; }
    }
    html += `<div class="hud-diary-entry hud-body-entry"${ключАвтора(author)}${почерк}>${buildWaxDrops(seed)}` +
      (author ? `<div class="hud-diary-author">${escapeHtml(имяБезПриставки(author))}</div>` : "") +
      (time ? `<div class="hud-diary-time">${escapeHtml(time)}</div>` : "") +
      `<div class="hud-diary-text${безБуквицы(e.text)}" data-i18n-skip>${renderDiaryText(e.text || "")}</div>` +
      (mood ? `<div class="hud-body-mood">${escapeHtml(mood)}</div>` : "") +
      `</div>`;
  });
  return html + `</div></div>`;
}

export function hudHasMeaningfulBodyDiary(items, игрок) {
  return Array.isArray(items) && безЗаписейИгрока(items, игрок).some(i => i && hudHasMeaningfulValue(typeof i === "string" ? i : i.text));
}
