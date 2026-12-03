// hud-manager/scene-ru.js
//
// Сцена по-русски при русском интерфейсе. Время, погоду и дату модель пишет
// свободным текстом, и инструкция просит русский. Но модель порой выписывает
// сцену по-английски: «14:18 | day», «overcast, light drizzle, +8°C»,
// «Friday, 17.10.2025», и в карточке на русском стояли английские строки.
// Переводим только то, что узнаём целиком: часть строки (между «,», «;» и «|»)
// с незнакомым английским словом остаётся как была, чтобы не вышло «пасмурно
// light что-то». Строку, где уже есть кириллица, не трогаем вовсе.
// Только для показа (schema.js): сообщение и снимок для модели не меняются.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

const КИРИЛЛИЦА = /[Ѐ-ӿ]/;
const ЛАТИНИЦА = /[a-z]/i;

// Сначала длинные сочетания, потом слова: «light drizzle» раньше «drizzle».
const ПОГОДА = [
  ['light drizzle', 'лёгкая морось'], ['fine drizzle', 'мелкая морось'], ['freezing drizzle', 'ледяная морось'],
  ['light rain', 'небольшой дождь'], ['heavy rain', 'сильный дождь'], ['pouring rain', 'проливной дождь'], ['freezing rain', 'ледяной дождь'],
  ['light snow', 'небольшой снег'], ['heavy snow', 'сильный снег'], ['wet snow', 'мокрый снег'], ['light snowfall', 'небольшой снегопад'],
  ['heavy snowfall', 'сильный снегопад'], ['snowfall', 'снегопад'],
  ['rain showers', 'ливни'], ['scattered showers', 'местами ливни'], ['thunderstorms', 'грозы'], ['thunderstorm', 'гроза'],
  ['partly cloudy', 'переменная облачность'], ['mostly cloudy', 'облачно'], ['mostly sunny', 'почти ясно'], ['mostly clear', 'почти ясно'],
  ['clear skies', 'ясное небо'], ['clear sky', 'ясное небо'], ['grey sky', 'серое небо'], ['gray sky', 'серое небо'], ['grey skies', 'серое небо'], ['gray skies', 'серое небо'],
  ['light breeze', 'лёгкий ветерок'], ['gentle breeze', 'лёгкий ветерок'], ['strong wind', 'сильный ветер'], ['strong winds', 'сильный ветер'],
  ['gusty wind', 'порывистый ветер'], ['gusty winds', 'порывистый ветер'], ['cold wind', 'холодный ветер'], ['light wind', 'слабый ветер'],
  ['no wind', 'безветренно'], ['thick fog', 'густой туман'], ['dense fog', 'густой туман'], ['light fog', 'лёгкий туман'], ['morning fog', 'утренний туман'],
  ['clear', 'ясно'], ['sunny', 'солнечно'], ['cloudy', 'облачно'], ['overcast', 'пасмурно'], ['rain', 'дождь'], ['rainy', 'дождливо'], ['raining', 'идёт дождь'],
  ['downpour', 'ливень'], ['showers', 'ливни'], ['shower', 'ливень'], ['drizzle', 'морось'], ['drizzling', 'моросит'], ['storm', 'гроза'], ['stormy', 'ненастье'],
  ['snow', 'снег'], ['snowing', 'идёт снег'], ['snowy', 'снежно'], ['blizzard', 'метель'], ['sleet', 'мокрый снег'], ['hail', 'град'],
  ['fog', 'туман'], ['foggy', 'туманно'], ['mist', 'дымка'], ['misty', 'туманно'], ['haze', 'дымка'], ['hazy', 'дымка'],
  ['windy', 'ветрено'], ['breezy', 'ветрено'], ['wind', 'ветер'], ['breeze', 'ветерок'], ['calm', 'безветренно'],
  ['cold', 'холодно'], ['chilly', 'прохладно'], ['cool', 'прохладно'], ['warm', 'тепло'], ['hot', 'жарко'], ['mild', 'мягко'],
  ['freezing', 'морозно'], ['frost', 'мороз'], ['frosty', 'морозно'], ['icy', 'гололёд'], ['humid', 'влажно'], ['muggy', 'душно'],
  ['stuffy', 'душно'], ['damp', 'сыро'], ['dry', 'сухо'], ['wet', 'мокро'], ['grey', 'серо'], ['gray', 'серо'], ['gloomy', 'хмуро'], ['dull', 'хмуро'],
  ['bright', 'светло'], ['dark', 'темно'],
];
const ЧАСТЬ_ДНЯ = [
  ['early morning', 'раннее утро'], ['late morning', 'позднее утро'], ['late evening', 'поздний вечер'], ['early evening', 'ранний вечер'],
  ['late night', 'глубокая ночь'], ['deep night', 'глубокая ночь'], ['early afternoon', 'день'], ['late afternoon', 'ближе к вечеру'],
  ['morning', 'утро'], ['afternoon', 'день'], ['day', 'день'], ['daytime', 'день'], ['midday', 'полдень'], ['noon', 'полдень'],
  ['evening', 'вечер'], ['night', 'ночь'], ['midnight', 'полночь'], ['dawn', 'рассвет'], ['sunrise', 'рассвет'],
  ['dusk', 'сумерки'], ['twilight', 'сумерки'], ['sunset', 'закат'],
];
const ДНИ = { monday: 'Понедельник', tuesday: 'Вторник', wednesday: 'Среда', thursday: 'Четверг', friday: 'Пятница', saturday: 'Суббота', sunday: 'Воскресенье' };

const экран = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const собрать = (пары) => new RegExp(`(?<![a-z])(?:${пары.map(([en]) => экран(en).replace(/ /g, '\\s+')).join('|')})(?![a-z])`, 'gi');
const словарь = (пары) => new Map(пары.map(([en, ru]) => [en, ru]));
const RX_ПОГОДЫ = собрать(ПОГОДА), СЛ_ПОГОДЫ = словарь(ПОГОДА);
const RX_ЧАСТИ = собрать(ЧАСТЬ_ДНЯ), СЛ_ЧАСТИ = словарь(ЧАСТЬ_ДНЯ);
// Связки между узнанными словами: «cold and windy», «rain with fog».
const СВЯЗКИ = [[/(?<![a-z])and(?![a-z])/gi, 'и'], [/(?<![a-z])with(?![a-z])/gi, 'с'], [/(?<![a-z])but(?![a-z])/gi, 'но'], [/(?<![a-z])very(?![a-z])/gi, 'очень'], [/(?<![a-z])slightly(?![a-z])/gi, 'слегка']];
// Единицы и сокращения, которые остаются латиницей и переводу не мешают.
const ЕДИНИЦЫ = /°\s*[CF]\b|\b(?:km\/h|m\/s|mph|kph)\b/gi;

function перевестиЧасть(часть, rx, сл) {
  if (!ЛАТИНИЦА.test(часть)) return часть;
  let итог = часть.replace(rx, (м) => сл.get(м.toLowerCase().replace(/\s+/g, ' ')) ?? м);
  for (const [r, ru] of СВЯЗКИ) итог = итог.replace(r, ru);
  // Осталось незнакомое английское слово — часть как была.
  return ЛАТИНИЦА.test(итог.replace(ЕДИНИЦЫ, '')) ? часть : итог;
}
// Части строки — между «,», «;», «|» и « - »; разделители остаются на месте.
const поЧастям = (s, rx, сл) => s.split(/(\s*[,;|]\s*|\s+[-—–]\s+)/).map((к, i) => (i % 2 ? к : перевестиЧасть(к, rx, сл))).join('');

/** «overcast, light drizzle, +8°C» → «пасмурно, лёгкая морось, +8°C». */
export function погодаПоРусски(s) {
  if (typeof s !== 'string' || !s.trim() || КИРИЛЛИЦА.test(s) || !ЛАТИНИЦА.test(s)) return s;
  return поЧастям(s, RX_ПОГОДЫ, СЛ_ПОГОДЫ);
}
/** «14:18 | day» → «14:18 | день»: часть дня после времени. */
export function времяПоРусски(s) {
  if (typeof s !== 'string' || !s.trim() || КИРИЛЛИЦА.test(s) || !ЛАТИНИЦА.test(s)) return s;
  return поЧастям(s, RX_ЧАСТИ, СЛ_ЧАСТИ);
}
// Месяц с числом — «3 марта», без числа — «март 2025».
const МЕСЯЦЫ = [['january', 'января', 'январь'], ['february', 'февраля', 'февраль'], ['march', 'марта', 'март'], ['april', 'апреля', 'апрель'],
  ['may', 'мая', 'май'], ['june', 'июня', 'июнь'], ['july', 'июля', 'июль'], ['august', 'августа', 'август'],
  ['september', 'сентября', 'сентябрь'], ['october', 'октября', 'октябрь'], ['november', 'ноября', 'ноябрь'], ['december', 'декабря', 'декабрь']];
const МЕСЯЦ = new Map(МЕСЯЦЫ.flatMap(([en, род, им]) => [[en, [род, им]], [en.slice(0, 3), [род, им]], ...(en === 'september' ? [['sept', [род, им]]] : [])]));
const RX_МЕСЯЦА = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)\\.?';
const ПОРЯДКОВЫЙ = '(?:st|nd|rd|th)?';
/** «Friday, 17.10.2025» → «Пятница, 17.10.2025»; «Monday, March 3, 2025» → «Понедельник, 3 марта 2025». */
export function датаПоРусски(s) {
  if (typeof s !== 'string' || !s.trim() || КИРИЛЛИЦА.test(s)) return s;
  const род = (м) => МЕСЯЦ.get(м.toLowerCase())[0];
  return s
    .replace(/^(\s*)(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?![a-z])/i, (_, отступ, день) => отступ + ДНИ[день.toLowerCase()])
    // «March 3, 2025», «March 3rd» → «3 марта 2025», «3 марта».
    .replace(new RegExp(`(?<![a-z])${RX_МЕСЯЦА}\\s+(\\d{1,2})${ПОРЯДКОВЫЙ}(?![\\d:a-z])(?:,?\\s+(\\d{3,4})(?!\\d))?`, 'gi'), (_, м, д, г) => `${Number(д)} ${род(м)}${г ? ' ' + г : ''}`)
    // «3 March 2025», «3rd of March» → «3 марта 2025».
    .replace(new RegExp(`(?<![\\d:])(\\d{1,2})${ПОРЯДКОВЫЙ}\\s+(?:of\\s+)?${RX_МЕСЯЦА}(?![a-z])`, 'gi'), (_, д, м) => `${Number(д)} ${род(м)}`)
    // «March 2025» без числа — именительный: «март 2025». «May» — только перед годом: «may» ещё и глагол.
    .replace(new RegExp(`(?<![a-z])(january|february|march|april|june|july|august|september|october|november|december|may(?=\\s+\\d{3,4}(?!\\d)))(?![a-z])`, 'gi'), (м, _м, где, строка) => {
      const им = МЕСЯЦ.get(м.toLowerCase())[1];
      return строка.slice(0, где).trim() ? им : им[0].toUpperCase() + им.slice(1);
    });
}
/** Сцена разбора (ключи «Время», «Погода», «Дата») — на месте. */
export function сценаПоРусски(сцена) {
  if (!сцена || typeof сцена !== 'object') return сцена;
  if (typeof сцена['Погода'] === 'string') сцена['Погода'] = погодаПоРусски(сцена['Погода']);
  if (typeof сцена['Время'] === 'string') сцена['Время'] = времяПоРусски(сцена['Время']);
  if (typeof сцена['Дата'] === 'string') сцена['Дата'] = датаПоРусски(сцена['Дата']);
  return сцена;
}
