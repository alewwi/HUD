// hud-manager/render/world.js
//
// Домен «Мир»: заголовки новостей, слухи, объявления и комментарии
// с голосованием. Вынесено из index.js без изменения поведения.
//
// Единственное отличие от оригинала: buildWorldHTML раньше читал
// settings.showComments напрямую из замыкания index.js. Теперь флаг
// приходит четвёртым аргументом — модуль не знает про глобальные настройки.

import { кнопкаПодсказки } from './erase-button.js?v=23.91.44-species.1';
import { escapeHtml, hudHashSeed, commentInitials, hudHasMeaningfulValue, безБуквицы } from '../utils.js?v=23.91.44-species.1';
import { сПравкой, гдеПравка } from '../edit-mark.js?v=23.91.44-species.1';
import { HUD_AVATAR_COLORS, кружокФото } from '../avatars.js?v=23.91.44-species.1';
import { buildEconomyHTML, buildEventsHTML, buildCityHTML, разборЭкономики, разборАфиши, разборГорода } from './world-city.js?v=23.91.44-species.1';
import { видБлока } from './views.js?v=23.91.44-species.1';
import { settings } from '../settings.js?v=23.91.44-species.1';
import { старина, основаЭпохи, фэнтези } from '../era.js?v=23.91.44-species.1';
import { разобратьВесть } from './medieval-life.js?v=23.91.44-species.1';

// Заголовки разделов «Мира» по эпохе: в средневековье нет «новостей»,
// «афиши» и «комментариев Сети» — есть глашатай, ярмарки и пересуды.
const СРЕДНЕВЕКОВЬЕ = {
  '📰 Главные новости': '📜 Вести глашатая',
  '🗣️ Слухи': '🗣️ Молва',
  '💹 Экономика': '⚖️ Торг и цены',
  '🏛 Городские службы': '🏰 Стража и ратуша',
  '🌦️ Прогноз погоды': '🌦️ Приметы погоды',
  '🔮 Гороскоп на день': '🔮 Слово звездочёта',
  '🎭 Афиша': '🎪 Празднества и ярмарки',
  '📌 Доска объявлений': '📌 Грамоты на столбе',
  '💬 Комментарии Сети': '💬 Пересуды',
};
const З = (заголовок) => (старина() && СРЕДНЕВЕКОВЬЕ[заголовок]) || заголовок;
import { знакЗодиака } from '../i18n.js?v=23.91.44-species.1';
import { украшен, запасные, созвездие, ЗНАКОВ, знакЛюбой, РОВНЫХ, стихияЗнака, рисунокДня, шар } from './decor-world.js?v=23.91.44-species.1';
import { ЗНАКИ_ЯВЛЕНИЙ, ЯВЛЕНИЯ, ЯВЛЕНИЯ_ПОСЛЕ, ВЕТЕР_СИЛЬНЫЙ } from './decor-sky.js?v=23.91.44-species.1';
import { видНовостей, видСлухов, видЭкономики, видГорода, видПрогноза, видГороскопа, видАфиши, видОбъявлений, видКомментариев } from './world-views.js?v=23.91.44-species.1';

// Вид блока «Мира» из «Кастомизации»: новый — если выбран и собрался,
// иначе прежний (render/world-views.js).
const РАЗДЕЛ_ВИДА = { newsView: 'nws', rumorsView: 'rm', economyView: 'eco', cityView: 'cty', forecastView: 'fc', horoscopeView: 'zd', eventsView: 'afs', adsView: 'ad', commentsView: 'com' };
function вМире(ключ, новый, прежний) {
  // Блок говорит карандашу, какой это раздел «Мира» (edit-target.js).
  const готово = (html) => сПравкой(html, 'wd', РАЗДЕЛ_ВИДА[ключ]);
  // Неоновая доска объявлений в средневековье — доска трактира с листками.
  const вид = ключ === 'adsView' && старина() && (видБлока(ключ) || 'classic') === 'classic' ? 'tavern' : видБлока(ключ);
  if (вид && вид !== 'classic') {
    const html = новый(вид);
    if (html) return готово(html);
  }
  return готово(прежний());
}

// --- Прогноз погоды -------------------------------------------------------
// Иконки нарисованы штрихами по currentColor: они должны читаться как в
// обычном погодном приложении, без свечения и анимации — сцену оформляет
// виджет погоды, а здесь нужна сводка, а не эффект.
export const W_ICONS = {
  ...ЗНАКИ_ЯВЛЕНИЙ,
  clear:  '<svg viewBox="0 0 24 24" class="hud-fc-ico"><circle class="ic-sun" cx="12" cy="12" r="4.6"/><path class="ic-rays" d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/></svg>',
  cloudy: '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.2 18h9.4a3.9 3.9 0 0 0 .3-7.8 5.6 5.6 0 0 0-10.8 1.2A3.4 3.4 0 0 0 7.2 18Z"/></svg>',
  rain:   '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.4 14.4h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/><path class="ic-drop d1" d="M9 17.4 8 20.4"/><path class="ic-drop d2" d="M12.4 17.4l-1 3"/><path class="ic-drop d3" d="M15.8 17.4l-1 3"/></svg>',
  storm:  '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.4 13.6h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/><path class="ic-bolt" d="m12.8 15.4-3 3.4h2.6l-1.2 3 3.4-3.8h-2.5Z"/></svg>',
  fog:    '<svg viewBox="0 -1.5 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.4 12.6h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/><path class="ic-fogline l1" d="M4.6 16h14.8"/><path class="ic-fogline l2" d="M6.6 19h10.8"/></svg>',
  wind:   '<svg viewBox="-1 -.4 24 24" class="hud-fc-ico"><path class="ic-gust g1" d="M3.4 9.2h9.2a2.6 2.6 0 1 0-2.6-2.6"/><path class="ic-gust g2" d="M3.4 14h13a2.6 2.6 0 1 1-2.6 2.6"/><path class="ic-gust g3" d="M3.4 11.6h6.8"/></svg>',
  snow:   '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.4 13.8h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/><g class="ic-flake f1"><path d="M9 17.6v2.8M7.8 18.4l2.4 1.2M10.2 18.4l-2.4 1.2"/></g><g class="ic-flake f2"><path d="M15 17.6v2.8M13.8 18.4l2.4 1.2M16.2 18.4l-2.4 1.2"/></g></svg>',
  // Морось — редкие короткие капли; ливень — косые длинные струи.
  drizzle: '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.4 14.4h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/><path class="ic-drop d1" d="M9 17.8v.9"/><path class="ic-drop d2" d="M12.4 19.2v.9"/><path class="ic-drop d3" d="M15.8 17.8v.9"/></svg>',
  shower: '<svg viewBox="0 0 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M7.4 13.4h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/><path class="ic-drop d1" d="M8.6 15.8 6.8 21"/><path class="ic-drop d2" d="M11.8 15.8 10 21"/><path class="ic-drop d3" d="M15 15.8 13.2 21"/><path class="ic-drop d1" d="M18.2 15.8 16.4 21"/></svg>',
  // Переменная облачность — солнце выглядывает из-за облака.
  partly: '<svg viewBox="0 -1 24 24" class="hud-fc-ico"><circle class="ic-sun" cx="8.6" cy="8.4" r="3.2"/><path class="ic-rays" d="M8.6 2.6v1.4M2.8 8.4h1.4M4.5 4.3l1 1M12.7 4.3l-1 1"/><path class="ic-cloud" d="M9.4 19.4h8.2a3.4 3.4 0 0 0 .3-6.8 4.9 4.9 0 0 0-9.4 1 3 3 0 0 0 .9 5.8Z"/></svg>',
  // Пасмурно — сплошные тучи в два слоя.
  overcast: '<svg viewBox=".2 1.7 24 24" class="hud-fc-ico"><path class="ic-cloud" d="M9.6 12.2a4.6 4.6 0 0 1 8.7-1.6 3.2 3.2 0 0 1 1.3 6.1"/><path class="ic-cloud" d="M5.8 19.4h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/></svg>',
};

// Порядок важен: гроза содержит и дождь, туман бывает «облачным», ливень и
// морось — тоже дождь, но разный, а переменная облачность — не пасмурно.
const W_RULES = [
  [/(?<!у)гроз(?!ит|ят)|молни|шторм|thunder|(?<!brain)storm/i,                                                  'storm',    'Гроза'],
  [/снег|снеж|метел|вьюг|пург|буран|snow|blizzard/i,                                   'snow',     'Снег'],
  [/ливен|ливн|проливн|сильн\S* дожд|downpour|heavy rain|shower/i,                      'shower',   'Ливень'],
  [/морос|мелк\S* дожд|небольш\S* дожд|слаб\S* дожд|drizzle|light rain/i,             'drizzle',  'Морось'],
  [/(?<!по)дожд|ненаст|\brain/i,                                                                 'rain',     'Дождь'],
  [/туман|дымк|мгл|\bfog|\bmist(?!a)|haze/i,                                                     'fog',      'Туман'],
  [/ветр|ветер|шквал|порыв|wind(?!ow)|\bgust|breeze/i,                                          'wind',     'Ветрено'],
  [/переменн|прояснен|малооблачн|небольш\S* облачн|partly|mostly sunny|sun and cloud/i, 'partly',   'Переменная облачность'],
  [/пасмур|хмур|тучи|сплошн\S* облачн|overcast|gloomy/i,                                'overcast', 'Пасмурно'],
  [/безоблач|cloudless/i,                                                               'clear',    'Ясно'],
  [/(?<!раз)облач(?!ени[ея])|cloud/i,                                                                      'cloudy',   'Облачно'],
  [/(?<!не)ясн|солнеч|вёдр|ведр|\bclear|sunny|\bfair/i,                                            'clear',    'Ясно'],
];

// Температура из строки вида «+7°C», «-3°», «9». Нужна не для показа, а
// чтобы покрасить шкалу под числом: холод синий, тепло янтарное.
export function parseTempC(raw) {
  // «−2°C» модель пишет и типографским минусом — это тоже мороз, а не +2.
  const m = String(raw || '').replace(',', '.').replace(/[−–]\s?(?=\d)/g, '-').match(/-?\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

// Доля тепла от 0 до 1 в диапазоне -25…+35 °C.
function tempWarmth(t) {
  if (t === null || !isFinite(t)) return null;
  return Math.max(0, Math.min(1, (t + 25) / 60));
}

// «Без дождя, солнечно», «снег прекратится», «no rain» — этого в небе нет: иначе
// сцена рисовала ровно то, чего не обещали. «Безоблачно» остаётся — это ясно.
const ЯВЛ = '(?:дожд|ливн|снег|снеж|ветр|ветер|гроз|туман|град|метел|осадк|мороз|облак|облач|жар)[а-яё]*';
const НЕ_БУДЕТ = new RegExp([
  `(?<![а-яё])без (?:[а-яё]+ )?${ЯВЛ}(?: (?:и|или) ${ЯВЛ})?`,
  `${ЯВЛ} (?:не (?:будет|ожида|обеща|предвид|предполаг)|прекрат|законч|кончи|стих|утих|перестан)[а-яё]*`,
  `(?<![а-яё])(?:не (?:будет|ожидается|обещают)|нет|ни) ${ЯВЛ}`,
  '(?<![а-яё])(?:безветр|бездожд|бесснеж)[а-яё]*',
  '\\b(?:no|without|not) (?:more |any |much )?(?:rain|snow|wind|fog|storm|cloud|hail|thunder)[a-z]*',
].join('|'), 'gi');

export function forecastLook(text) {
  const s = String(text || '').replace(НЕ_БУДЕТ, ' ');
  const сказано = (правила) => правила.find(([re]) => re.test(s));
  // Град, метель, радуга, жара… уточняют погоду: icon — основной вид (на нём
  // держатся цвета и прочие виды), явление — свой значок и своя сцена.
  const я = сказано(ЯВЛЕНИЯ);
  if (я) return { icon: я[1], label: я[3], явление: я[2], знакомо: true };
  const п = сказано(W_RULES);
  // «Жара, к вечеру гроза» — гроза, а «ясно, мороз» и «пасмурно, мороз» — мороз при своём небе.
  const после = !п || НЕБО_БЕЗ_ОСАДКОВ.has(п[1]) ? сказано(ЯВЛЕНИЯ_ПОСЛЕ) : null;
  if (после) return { icon: п ? п[1] : после[1], label: после[3], явление: после[2], знакомо: true };
  if ((!п || п[1] === 'wind' || НЕБО_БЕЗ_ОСАДКОВ.has(п[1])) && ВЕТЕР_СИЛЬНЫЙ[0].test(s)) return { icon: 'wind', label: ВЕТЕР_СИЛЬНЫЙ[3], явление: 'gale', знакомо: true };
  if (п) return { icon: п[1], label: п[2], явление: '', знакомо: true };
  // Незнакомая погода: значок прежний, а виды «Мира» по знакомо=false берут запасной рисунок.
  return { icon: 'cloudy', label: '', явление: '', знакомо: false };
}
const НЕБО_БЕЗ_ОСАДКОВ = new Set(['partly', 'overcast', 'cloudy', 'clear']);

// Строка прогноза: «Период | Погода | Температура | Заметка».
// Разбор снисходительный: чего нет — того нет, блок всё равно соберётся.
export function parseForecastRow(raw) {
  const parts = String(raw || '').split('|').map(s => s.trim());
  const period = parts[0] || '';
  const weather = parts[1] || '';
  const temp = parts[2] || '';
  const note = parts.slice(3).join(' | ').trim();
  // Если разделителей не было вовсе, всю строку считаем описанием погоды.
  if (parts.length === 1) return { period: '', weather: period, temp: '', note: '' };
  return { period, weather, temp, note };
}

// --- Гороскоп -------------------------------------------------------------
// Знак — всегда первое поле строки, поэтому образцы привязаны к её началу.
// Так «Рак» не спутается с «ракетой», а «Лев» с «Левшой», и не нужен \b:
// в JS-регулярке без флага u кириллица не считается словом, границы после
// «рак» просто нет — эти два знака оставались без глифа.
const ZODIAC = [
  [/^\s*овен|aries/i, '♈︎'], [/^\s*тел[ье]ц|taurus/i, '♉︎'], [/^\s*близнец|gemini/i, '♊︎'],
  [/^\s*рак(?![а-яё])|^\s*cancer/i, '♋︎'], [/^\s*(лев|льв)(?!ш)|^\s*leo(?![a-z])/i, '♌︎'], [/^\s*дев[аы](?![а-яё])|virgo/i, '♍︎'],
  [/весы|libra/i, '♎︎'], [/скорпион|scorpio/i, '♏︎'], [/стрел[ео]ц|sagittarius/i, '♐︎'],
  [/козерог|capricorn/i, '♑︎'], [/водоле|aquarius/i, '♒︎'], [/рыб[ыа]|pisces/i, '♓︎'],
];

function zodiacGlyph(sign) {
  const s = String(sign || '');
  for (const [re, glyph] of ZODIAC) if (re.test(s)) return glyph;
  return '✦';
}
// Номер знака по кругу (Овен — 0) для видов «Мира»; незнакомый — -1.
const zodiacIndex = (sign) => ZODIAC.findIndex(([re]) => re.test(String(sign || '')));

// Тон дня: третьим полем строки либо по ключевым словам самого текста.
function horoscopeTone(toneField, text) {
  const s = (String(toneField || '') + ' ' + String(text || '')).toLowerCase();
  if (/неудач|беда|провал|ссор|опасн|лучше остат|не выход|потер|риск|плохо|bad|unlucky/.test(s)) return 'bad';
  if (/удач|повез|везёт|везет|успех|выигр|подар|встреч|шанс|good|lucky/.test(s)) return 'luck';
  return 'flat';
}

// Подпись тона дня. Появляется на карточке только после касания —
// до него карточка остаётся спокойной.
const TONE_LABEL = { luck: 'Повезёт', bad: 'Поберегитесь', flat: 'Ровный день' };

function parseHoroscopeRow(raw) {
  const parts = String(raw || '').split('|').map(s => s.trim());
  const sign = parts[0] || '';
  const text = parts[1] || '';
  const tone = parts[2] || '';
  return { sign, text, tone: horoscopeTone(tone, text) };
}

const worldVoteState = Object.create(null);

export function getWorldVotes(key) {
  if (!worldVoteState[key]) {
    const seed = hudHashSeed(key);
    worldVoteState[key] = {
      up: 40 + (seed % 380),
      comments: 8 + ((seed >> 3) % 90),
      votedUp: false,
      votedC: false
    };
  }
  return worldVoteState[key];
}

function parseWorldComment(raw) {
  const text = String(raw || '').trim();
  const m = text.match(/^([^:]{1,48}):\s*([\s\S]*)$/);
  if (m && m[2].trim()) return { name: m[1].trim(), text: m[2].trim() };
  return { name: 'Анон', text };
}

export function buildWorldHTML(worldData, uid, isChecked, showComments, подГазетами = '', доп = {}) {
  let html = `<div class="hud-tab-content ${isChecked ? 'active' : ''}" id="content-${uid}"><div class="hud-world-container"><div class="hud-world-scroll">`;
  if (!worldData || !Object.values(worldData).some(arr => Array.isArray(arr) && arr.length > 0)) {
    // Правила места (render/place-lore.js) живут в чате, а не в снимке хода: видны и без записей мира.
    let место = '';
    if (доп.место) { try { место = доп.место() || ''; } catch (e) { console.warn('[TavernOS HUD] Правила места:', e); } }
    return html + место + (подГазетами || (место ? '' : `<div class="hud-world-empty">🌍 В этом снимке мира пока нет записей.</div>`)) + `</div></div>`;
  }
  // Фракции и репутация (render/factions.js) — первыми, над газетами: кто и как к вам относится.
  if (доп.фракции) { try { html += доп.фракции() || ''; } catch (e) { console.warn('[TavernOS HUD] Фракции:', e); } }
  // Правила и власть места (средневековье, render/place-lore.js) — сразу под фракциями.
  if (доп.место) { try { html += доп.место() || ''; } catch (e) { console.warn('[TavernOS HUD] Правила места:', e); } }
  const headlineTitles = [];
  if (worldData.headlines && worldData.headlines.length > 0) {
    // Вести с задержкой (средневековье, render/medieval-life.js): у строки ещё
    // откуда, когда и кто принёс; выключено — заголовок и текст, как всегда.
    const статьи = worldData.headlines.map((hl, idx) => {
      const { title, body, bare, весть, давность } = разобратьВесть(hl, доп.датаСцены || '');
      headlineTitles.push(title);
      const voteKey = `hl-${idx}-${hudHashSeed(title + '\n' + bare)}`;
      return { title, body, bare, весть, давность, voteKey, votes: getWorldVotes(voteKey) };
    });
    html += `<div class="hud-hint-box">${кнопкаПодсказки('news', статьи.map(с => с.title))}</div>`;
    html += вМире('newsView', вид => видНовостей(статьи, вид, З('📰 Главные новости')), () => {
      let h = `<div class="hud-world-section hud-world-section-news"><div class="hud-world-title">${З('📰 Главные новости')}</div>`;
      статьи.forEach(({ title, bare: body, весть, voteKey, votes }) => {
        const colClass = body.length > 220 ? ' article-text-columns' : '';
        h += `<details class="hud-news-article">
        <summary><span class="hud-news-headline">${escapeHtml(title)}</span>${весть || ''}
          ${старина() ? '' : `<span class="hud-news-stats">
            <button type="button" class="hud-news-vote hud-news-upvote${votes.votedUp ? ' is-on' : ''}" data-vote-key="${voteKey}" data-vote-kind="up" aria-pressed="${votes.votedUp ? 'true' : 'false'}">▲ <span class="hud-news-vote-n">${votes.up}</span></button>
            <span class="hud-news-stats-sep">|</span>
            <button type="button" class="hud-news-vote hud-news-cmt${votes.votedC ? ' is-on' : ''}" data-vote-key="${voteKey}" data-vote-kind="comments" aria-pressed="${votes.votedC ? 'true' : 'false'}">💬 <span class="hud-news-vote-n">${votes.comments}</span></button>
          </span>`}
        </summary>
        <div class="article-text${colClass}${безБуквицы(body)}">${escapeHtml(body)}</div>
      </details>`;
      });
      return h + `</div>`;
    });
  }
  // «Тем временем» (за кадром) — сразу под газетами.
  if (подГазетами) html += подГазетами;
  if (worldData.rumors && worldData.rumors.length > 0) {
    html += `<div class="hud-hint-box">${кнопкаПодсказки('rumor', worldData.rumors)}</div>`;
    html += вМире('rumorsView', вид => видСлухов(worldData.rumors, вид, З('🗣️ Слухи')),
      () => `<div class="hud-world-section hud-world-section-rumors"><div class="hud-world-title">${З('🗣️ Слухи')}</div><ul class="hud-world-list">${worldData.rumors.map(r => `<li>${escapeHtml(r)}</li>`).join('')}</ul></div>`);
  }
  // Прогноз погоды — после новостей и слухов, перед объявлениями.
  // Экономика и городские службы — сразу за слухами: это та же лента города.
  if (Array.isArray(worldData.economy) && worldData.economy.length) {
    html += `<div class="hud-hint-box">${кнопкаПодсказки('economy', разборЭкономики(worldData.economy).map(п => п.заметка !== undefined ? п.заметка : { k: п.имя, t: `${п.имя}: ${п.значение}${п.изменение ? ` (${п.изменение})` : ''}` }))}</div>`;
    html += вМире('economyView', вид => видЭкономики(разборЭкономики(worldData.economy), вид, З('💹 Экономика')), () => buildEconomyHTML(worldData.economy));
  }
  if (Array.isArray(worldData.city) && worldData.city.length) {
    html += `<div class="hud-hint-box">${кнопкаПодсказки('city', разборГорода(worldData.city).map(п => ({ k: п.текст, t: `${п.подпись}: ${п.текст}` })))}</div>`;
    html += вМире('cityView', вид => видГорода(разборГорода(worldData.city), вид, З('🏛 Городские службы')), () => buildCityHTML(worldData.city));
  }

  if (worldData.forecast && worldData.forecast.length > 0) {
    const ячейки = worldData.forecast.map((row, место) => {
      const f = parseForecastRow(row);
      const look = forecastLook(f.weather + ' ' + f.note);
      const t = parseTempC(f.temp);
      return { ...f, место, icon: look.icon, явление: look.явление || (look.icon === 'clear' && t !== null ? (t >= 30 ? 'heat' : t <= -15 ? 'frost' : '') : ''), label: look.label, знакомо: look.знакомо, t, warmth: tempWarmth(t) };
    });
    html += вМире('forecastView', вид => видПрогноза(ячейки, вид, З('🌦️ Прогноз погоды'), W_ICONS), () => {
      let h = `<div class="hud-world-section hud-world-section-forecast" title="Нажмите для анимации"><div class="hud-world-title">${З('🌦️ Прогноз погоды')}</div><div class="hud-forecast-row">`;
      // Заметка — в карточке своего времени: «скользко» должно быть видно, когда.
      ячейки.forEach(f => {
        // data-w говорит CSS, какую погоду разыгрывать в ячейке, а --t
        // задаёт цвет шкалы под числом. Оба эффекта спят до касания.
        const styleAttr = f.warmth === null ? '' : ` style="--t:${f.warmth.toFixed(2)}"`;
        h += `<div class="hud-forecast-cell" data-w="${f.icon}"${styleAttr}${гдеПравка('wd', 'fc', f.место)}>
        ${f.period ? `<span class="hud-forecast-period">${escapeHtml(f.period)}</span>` : ''}
        <span class="hud-forecast-icon w-${f.icon}">${W_ICONS[f.явление] || W_ICONS[f.icon]}</span>
        ${f.temp ? `<span class="hud-forecast-temp">${escapeHtml(f.temp)}</span><span class="hud-fc-bar" aria-hidden="true"></span>` : ''}
        <span class="hud-forecast-desc">${escapeHtml(f.weather || f.label)}</span>
        ${f.note && f.note.trim().toLowerCase() !== String(f.weather || f.label).trim().toLowerCase() ? `<span class="hud-forecast-note">${escapeHtml(f.note)}</span>` : ''}
      </div>`;
      });
      return h + `</div></div>`;
    });
  }

  // Гороскоп — следом за прогнозом, тоже перед объявлениями.
  if ((worldData.horoscope && worldData.horoscope.length > 0) ||
      (worldData.prediction && worldData.prediction.length > 0)) {
    const знаки = (worldData.horoscope || []).map((row, место) => {
      const h = parseHoroscopeRow(row);
      // Имя знака — на языке интерфейса (код «ge» раскрывается в «Близнецы»).
      return { ...h, место, sign: знакЗодиака(h.sign), glyph: zodiacGlyph(h.sign), toneLabel: TONE_LABEL[h.tone], index: zodiacIndex(h.sign) };
    });
    // Незнакомый знак — своё созвездие и звезда, ровный день — один из спокойных рисунков.
    const знакЗап = запасные(знаки, (з) => з.index < 0, (з) => `${з.sign}|${з.text}`, ЗНАКОВ), деньЗап = запасные(знаки, (з) => з.tone === 'flat', (з) => `${з.text}|${з.sign}`, РОВНЫХ);
    знаки.forEach((з, i) => { з.знакЗап = знакЗап[i]; з.деньЗап = деньЗап[i]; if (знакЗап[i] >= 0) з.glyph = знакЛюбой(знакЗап[i]); });
    html += вМире('horoscopeView', вид => видГороскопа(знаки, worldData.prediction, вид, З('🔮 Гороскоп на день')), () => {
      const наряд = украшен(); // созвездие, стихия и день рисунком; в старине — как было
      let h = `<div class="hud-world-section hud-world-section-horo${наряд}" title="Нажмите для анимации">
      <span class="hud-horo-stars" aria-hidden="true"></span>
      <div class="hud-world-title">${З('🔮 Гороскоп на день')}</div>`;
      if (знаки.length) {
        h += `<div class="hud-horo-grid">`;
        знаки.forEach(з => {
          if (наряд) {
            const ст = стихияЗнака(з.index);
            h += `<div class="hud-horo-card tone-${з.tone}${ст ? ' e-' + ст.ключ : ''}"${гдеПравка('wd', 'zd', з.место)}>
          <span class="dw-sky" aria-hidden="true">${созвездие(з.index, з.знакЗап)}</span>
          <span class="hud-horo-sign"><i>${з.glyph}</i><span>${escapeHtml(з.sign)}</span></span>
          ${ст ? `<span class="dw-elem">${ст.рис}${ст.имя}</span>` : ''}
          <span class="hud-horo-text">${escapeHtml(з.text)}</span>
          <span class="hud-horo-tone">${рисунокДня(з.tone, з.деньЗап)}${з.toneLabel}</span>
        </div>`;
            return;
          }
          h += `<div class="hud-horo-card tone-${з.tone}"${гдеПравка('wd', 'zd', з.место)}>
          <span class="hud-horo-sign"><i>${з.glyph}</i>${escapeHtml(з.sign)}</span>
          <span class="hud-horo-text">${escapeHtml(з.text)}</span>
          <span class="hud-horo-tone">${з.toneLabel}</span>
        </div>`;
        });
        h += `</div>`;
      }
      if (worldData.prediction && worldData.prediction.length > 0) {
        h += `<div class="hud-horo-prediction" data-edit="wd/fate">${наряд ? шар() : '<span class="hud-horo-orb" aria-hidden="true"></span>'}<span class="hud-horo-prediction-label">Предсказание дня</span>` +
          worldData.prediction.map(p => `<p>${escapeHtml(p)}</p>`).join('') + `</div>`;
      }
      return h + `<div class="hud-horo-disclaimer">Развлечения ради. Звёзды ни за что не отвечают.</div></div>`;
    });
  }

  if (Array.isArray(worldData.events) && worldData.events.length) {
    html += `<div class="hud-hint-box">${кнопкаПодсказки('events', разборАфиши(worldData.events).map(п => ({ k: п.название, t: `${п.подпись}: ${п.название}${п.где ? ' — ' + п.где : ''}` })))}</div>`;
    html += вМире('eventsView', вид => видАфиши(разборАфиши(worldData.events), вид, З('🎭 Афиша')), () => buildEventsHTML(worldData.events));
  }

  if (worldData.ads && worldData.ads.length > 0) {
    html += `<div class="hud-hint-box">${кнопкаПодсказки('ads', worldData.ads)}</div>`;
    html += вМире('adsView', вид => видОбъявлений(worldData.ads, вид, З('📌 Доска объявлений')),
      () => `<div class="hud-world-section hud-world-section-ads"><div class="hud-world-title">${З('📌 Доска объявлений')}</div><div class="hud-ads-grid">${worldData.ads.map((ad, i) => `<div class="hud-ad-card hud-ad-neon n${(i % 4) + 1}">${escapeHtml(ad)}</div>`).join('')}</div></div>`);
  }
  if (worldData.comments && worldData.comments.length > 0 && showComments) {
    const комментарии = worldData.comments.map(c => {
      const parsed = parseWorldComment(c);
      return { ...parsed, color: HUD_AVATAR_COLORS[hudHashSeed(parsed.name) % HUD_AVATAR_COLORS.length], initials: commentInitials(parsed.name) };
    });
    html += `<div class="hud-hint-box">${кнопкаПодсказки('comment', комментарии.map(к => ({ k: к.text, t: `${к.name}: ${к.text}` })))}</div>`;
    html += вМире('commentsView', вид => видКомментариев(комментарии, вид, З('💬 Комментарии Сети')),
      () => `<div class="hud-world-section hud-world-section-cmt"><div class="hud-world-title">${З('💬 Комментарии Сети')}</div><div class="hud-comments-list">${комментарии.map(к => `<div class="hud-comment">${кружокФото('span', 'hud-comment-avatar', к.name, к.initials, `background:${к.color}`)}<div class="hud-comment-body"><span class="hud-comment-name">${escapeHtml(к.name)}</span><span class="hud-comment-text">${escapeHtml(к.text)}</span></div></div>`).join('')}</div></div>`);
  }
  html += `</div>`;
  if (headlineTitles.length > 0) {
    const seq = headlineTitles.map(t => `<span class="hud-breaking-item">${escapeHtml(t)}</span>`).join('<span class="hud-breaking-dot">◆</span>');
    const loop = `<span class="hud-breaking-seq">${seq}<span class="hud-breaking-dot">◆</span></span>`;
    html += `<div class="hud-breaking-news" data-edit="wd/nws" aria-hidden="true"><span class="hud-breaking-label">${старина() ? '📯 ВНЕМЛИТЕ' : '📺 СРОЧНО'}</span><div class="hud-breaking-track"><div class="hud-breaking-marquee">${loop}${loop}</div></div></div>`;
  }
  return html + `</div></div>`;
}

export function hudHasMeaningfulWorld(world) {
  return !!(world && typeof world === 'object' && Object.values(world).some(arr =>
    Array.isArray(arr) && arr.some(hudHasMeaningfulValue)
  ));
}
