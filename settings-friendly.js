// hud-manager/settings-friendly.js
//
// Настройки HUD — понятнее для обычных игроков и людей с дислексией.
// Ложится поверх панели (settings-ui.js) и лёгкости (settings-easy.js), как и
// она: сами галки и их обработчики не трогает, а меняет поля панели и шлёт
// им change — сохраняют они сами.
//
// — Строка настройки: под названием одна строка «что вы увидите», цена
//   точками, подробности — «Подробнее», у главных пунктов по трём вопросам.
// — Счётчик: сколько HUD добавляет к каждому запросу и что дороже всего.
// — Блоки HUD плитками с картинкой настоящего блока (img/settings).
// — «Что-то не так?»: выбираете, что мешает, и HUD предлагает настройки.
// — Поиск понимает жалобы: «дорого», «тормозит», «забывает», «пропал HUD».
// — Словарик: термины пунктиром, объяснение по нажатию.
// — «Удобное чтение»: шрифт Verdana, шире строки и буквы, без курсива.
// — Удаление HUD из чата: спокойно, с копией чата перед удалением.
// — Омегаверс и виды: картинки блоков и выбор кнопками вместо списков.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings } from './settings.js?v=23.91.44-omega.1';
import { омегаверсВкл } from './omega-chat.js?v=23.91.44-omega.1';
import { escapeHtml } from './utils.js?v=23.91.44-omega.1';
import { т, английский } from './i18n.js?v=23.91.44-omega.1';
import { коротко } from './token-budget.js?v=23.91.44-omega.1';
import { разобратьЦвет, яркость } from './contrast.js?v=23.91.44-omega.1';
import { открытьОтчёт, строкаСвязи } from './report-window.js?v=23.91.44-omega.1';
import { чатСПолнымиHUD } from './offload.js?v=23.91.44-omega.1';

const э = (s) => escapeHtml(String(s ?? ''));
const тэ = (s) => э(т(s));

// --- Цена точками -----------------------------------------------------------------
// Мало — до 150 токенов за ход, средне — до 400, много — больше.
export const уровеньЦены = (токены) => (!(токены > 0) ? 0 : токены >= 400 ? 3 : токены >= 150 ? 2 : 1);
const СЛОВА_ЦЕНЫ = ['ничего не стоит', 'мало', 'средне', 'много'];
/** Цена точками ●●○: html и подпись для читалки. */
export function точки(токены) {
  const n = уровеньЦены(токены);
  const подпись = т('Цена за ход') + ': ' + т(СЛОВА_ЦЕНЫ[n]) + (токены > 0 ? ', ≈' + коротко(токены) + ' ' + т('токенов') : '');
  // data-tok — чтобы при смене языка на месте собрать подпись заново.
  if (!n) return `<span class="hud-dots is-free" data-tok="${+токены || 0}" role="img" aria-label="${э(подпись)}" title="${э(подпись)}">${тэ('бесплатно')}</span>`;
  return `<span class="hud-dots" data-lvl="${n}" data-tok="${+токены || 0}" role="img" aria-label="${э(подпись)}" title="${э(подпись)}">${'●'.repeat(n)}<i>${'●'.repeat(3 - n)}</i></span>`;
}

// --- Строка и «Подробнее» -------------------------------------------------------------
// Короткая строка и подробности по трём вопросам — у главных пунктов. У
// остальных строка — первое предложение пояснения, подробности — остальное.
export const ФАКТЫ = {
  'hud-anti-omni': { строка: 'Персонажи знают только то, что сами видели, слышали или им рассказали.', факты: [
    ['👁', 'Что изменится', 'Герои не читают ваши мысли и не угадывают тайны без повода.'],
    ['🤖', 'Что делает ИИ', 'Получает это правило с каждым ответом. Мысли и секреты из HUD он знает как автор, а герои их не знают.'],
    ['💰', 'Цена', 'Около 200 за ход. Если HUD пишется вместе с ответом — около 300.']] },
  'hud-powers-mana': { строка: 'Запас сил для магии: пятая шкала в «Состоянии тела».', факты: [
    ['👁', 'Что изменится', 'Шкала тратится на чары и сама наполняется: около 10 за час отдыха, за ночь сна — полностью.'],
    ['🤖', 'Что делает ИИ', 'HUD сам считает, когда мана наполнится, и напоминает ИИ, сколько её было.']] },
  'hud-place-lore': { строка: 'Порядки места и кто здесь главный — во вкладке «Мир».', факты: [
    ['👁', 'Что изменится', 'Ворота на закате, рыночные дни, запреты. Кто распоряжается землёй, мостом и судом.'],
    ['🤖', 'Что делает ИИ', 'Описывает место один раз, когда вы нажмёте кнопку. Потом HUD показывает только то, что действует сейчас.'],
    ['💰', 'Цена', 'Один отдельный запрос по кнопке, в обычные ходы — ничего.']] },
  'hud-cache-stable': { строка: 'Для KoboldCpp и других локальных моделей: ответ начинает приходить быстрее.', факты: [
    ['👁', 'Что изменится', 'Начало запроса не меняется от хода к ходу, и программе не нужно перечитывать его заново.'],
    ['🤖', 'Что делает ИИ', 'Видит старые HUD целиком, без коротких пересказов.'],
    ['⚠️', 'Минус', 'Занимает больше памяти ИИ. «Summarize» Таверны на том же подключении сбивает ускорение.']] },
  'hud-men-carry': { строка: 'Омегаверс включён — эта галка не нужна. Омегаверса нет, а мужчины беременеют — включайте.', факты: [
    ['🐺', 'Омегаверс включён', 'Включать не надо: мужчины-омеги беременеют и без этой галки, а с ней ничего не изменится.'],
    ['🤰', 'Омегаверса нет', 'Включите, если мужчины в истории просто беременеют: русалы, магия, чужие расы. Ни течки, ни альф и омег не появится.'],
    ['🎲', 'Кубик', 'После близости с мужчиной в карточке того, кто принимал, — риск зачатия и тест. Не понять, кто из двоих, — кубик у обоих. Без защиты 20% за раз. Защита, таблетка, раунды, здоровье и «Шанс зачатия» меняют процент так же, как у омег.'],
    ['🤖', 'Что делает ИИ', 'Ведёт мужчине беременность и время после родов, без месячных. Как это устроено, берёт из карточки и лорбука.']] },
  'hud-med-supplies': { строка: 'Хлеб, овёс, свечи, стрелы: на сколько дней хватит.' },
  'hud-med-honour': { строка: 'Что для знати доблесть, для соседей может быть позором.' },
  'hud-enable-phone': { строка: 'Переписки, звонки, кошелёк и заметки персонажа.' },
  'hud-species-row': { строка: 'Свои виды со своим циклом и беременностью.' },
  'hud-keep-count': { строка: 'Старые HUD ИИ видит коротким пересказом: дата, кто где, что случилось.', факты: [
    ['1️⃣', 'Советуем', 'ИИ видит целиком только последний HUD.'],
    ['2️⃣', 'Подробнее', 'Ещё один целиком. Это плюс тысячи за ход.'],
    ['0️⃣', 'Дешевле всего', 'Все старые HUD — только пересказом.'],
    ['💬', 'Ваш чат', 'Не меняется: в сообщениях HUD остаётся полным.']] },
  'hud-first-time': { строка: "Кто девственник или девственница — видно по «Количеству партнёров»: 0.", факты: [
    ["👁", "Что изменится", "В первый раз живые детали подскажут модели, что чувствует человек, — по роли, а не по полу, и только тому, кто сам девственник. Тому, в кого входят, — боль в начале или её нет, после — ноющая боль или только переживания. Тому, кто входит, — что оказалось новым, по его характеру; парню ещё и трудно сдержаться."],
    ["💋", "Ласки", "Девственность уходит только с членом. Первые ласки ртом и руками — тоже первый раз, но без боли и крови, а следующий раз с проникновением — снова первый. Парень уже кончил от ласк — сдержаться чуть легче, но всё равно быстро."],
    ["🎲", "Кубик", "Боль и кровь решает кубик, шансы — в строках ниже. Что прямо сказано в тексте сцены, важнее кубика."]] },
  'hud-first-blood': { строка: "Шанс немного крови из лона у девственницы, когда в неё входят впервые.", факты: [
    ["🎲", "Число", "Шанс, если в первый раз сразу член, без подготовки. 0 — крови не будет, пока её нет в тексте; 100 — будет всегда."],
    ["💋", "После ласк", "Были ласки лона языком или пальцами снаружи — шанс вдвое меньше."],
    ["✋", "После пальцев", "Пальцы или игрушка уже были внутри — вчетверо меньше. От самих пальцев кровь бывает реже: от нежных — вчетверо, от грубых и быстрых — вдвое. Кровь уже была от пальцев — второй раз её не будет."],
    ["📖", "Текст важнее", "Кровь в тексте игрока или модели будет, даже если кубик сказал «нет». Написано «крови не было» — не будет, даже если кубик сказал «да»."]] },
};

// Первое предложение и остальное. Точка внутри «т. е.», «9 дн.» и чисел
// предложение не обрывает: нужна заглавная буква после пробела.
export function разделитьПояснение(текст) {
  const с = String(текст || '').replace(/\s+/g, ' ').trim();
  const м = с.match(/^(.+?[.!?…])\s+(?=[«"“‘(]?[A-ZА-ЯЁ0-9])(.+)$/u);
  if (!м || м[1].length < 12) return [с, ''];
  return [м[1], м[2]];
}

/** Строка под названием и что раскроет «Подробнее». */
export function строкаПункта(id, title) {
  const ф = id && ФАКТЫ[id];
  const [первое, остальное] = разделитьПояснение(т(title || ''));
  if (ф) return { строка: т(ф.строка), подробно: ф.факты ? '' : т(title || ''), факты: ф.факты || null };
  // Одно короткое предложение — строка и есть всё пояснение.
  return { строка: первое, подробно: остальное, факты: null };
}

export function фактыHTML(факты, ценаТокенов) {
  const есть = факты.some(ф => ф[0] === '💰');
  const ряды = факты.map(([зн, что, текст]) => `<li${зн === '⚠️' ? ' class="is-warn"' : ''}><i aria-hidden="true">${зн}</i><div><b>${тэ(что)}</b>${тэ(текст)}</div></li>`);
  if (!есть && ценаТокенов > 0) ряды.push(`<li><i aria-hidden="true">💰</i><div><b>${тэ('Цена')}</b>${э(т('Около') + ' ' + коротко(ценаТокенов) + ' ' + т('за ход'))}.</div></li>`);
  return `<ul class="hud-set-facts">${ряды.join('')}</ul>`;
}

// --- Словарик ---------------------------------------------------------------------
export const ТЕРМИНЫ = {
  token: ['Токен', 'кусочек текста, примерно полслова. ИИ читает и пишет токенами: чем их больше, тем дольше и дороже ответ.'],
  ai: ['ИИ (модель)', 'программа, которая пишет ответы персонажа и HUD: GPT, Claude, DeepSeek, локальная модель.'],
  prompt: ['Инструкция (промт)', 'текст, который HUD отправляет ИИ вместе с историей: что писать в HUD и по каким правилам.'],
  lore: ['Лорбук', 'книга мира в Таверне: записи о местах, людях и правилах, которые ИИ видит, когда о них заходит речь.'],
  ctx: ['Память ИИ (контекст)', 'сколько текста ИИ видит за раз. Не влезло — ИИ этого не помнит.'],
  conn: ['Подключение (профиль)', 'сохранённые в Таверне настройки, через какой сервис и какую модель идёт запрос.'],
  regen: ['Пересоздать (реген)', 'попросить ИИ написать HUD заново для того же сообщения.'],
};
// Где термин встречается в названиях пунктов (только в русском интерфейсе:
// английский переводчик узнаёт строку целиком и не должен видеть её кусками).
const СЛОВА_ТЕРМИНОВ = [
  ['token', /токен(?:ов|ы|а|ами)?/i], ['lore', /лорбук(?:и|ов|а|ам|ами)?/i], ['prompt', /инструкци(?:я|и|ю|ей)(?= для ИИ)/i],
  ['ctx', /контекст[а-я]*/i], ['conn', /подключени[ея]/i], ['regen', /пересоздани[ея]|пересоздавая|перегенераци[ия]/i],
];
const словоТермина = (т_) => `<span class="hud-gloss-word">${тэ(ТЕРМИНЫ[т_][0])}</span>`;

/** Ряд под поиском: словарик и «Удобное чтение». */
export function разметкаПомощи() {
  const легко = settings.settingsEasyRead === true;
  return `<div class="hud-set-help" data-guide-skip>
    <button type="button" class="hud-set-chipbtn" id="hud-gloss-open" aria-expanded="false" aria-controls="hud-gloss" title="${тэ('Что значат слова в настройках: токен, лорбук, инструкция и другие')}">📖 ${тэ('Словарик')}</button>
    <label class="hud-set-easyread" title="${тэ('Для тех, кому трудно читать сплошной текст: шрифт Verdana, шире между строк и букв, без курсива')}"><span>${тэ('Удобное чтение')}</span><button type="button" class="hud-sw" role="switch" id="hud-easy-read" aria-checked="${легко}" aria-label="${тэ('Удобное чтение')}" title="${тэ('Для тех, кому трудно читать сплошной текст: шрифт Verdana, шире между строк и букв, без курсива')}"></button></label>
    <div class="hud-gloss" id="hud-gloss" hidden>
      <div class="hud-gloss-terms">${Object.keys(ТЕРМИНЫ).map(к => `<button type="button" class="hud-term" data-term="${к}" aria-expanded="false" title="${тэ(ТЕРМИНЫ[к][1])}">${тэ(ТЕРМИНЫ[к][0])}</button>`).join('')}</div>
      <div class="hud-gloss-defn" role="status" hidden></div>
    </div>
  </div>`;
}

// --- Блоки плитками ---------------------------------------------------------------------
// Картинки — один настоящий блок с примера HUD; [ширина, высота] в пикселях
// картинки, pos — какая часть высокого блока видна в маленькой плитке.
const КАРТИНКИ = {
  phone: [896, 1757, '50% 72%'], health: [1032, 378], timeline: [1032, 522, '50% 0'], cycle: [1032, 2327, '50% 0'], pregnancy: [1032, 3030, '50% 0'],
  news: [1032, 923, '50% 0'], economy: [1032, 406], factions: [1032, 792, '50% 0'], family: [976, 656], dreams: [1044, 750, '50% 0'],
  bets: [683, 190], consequences: [1032, 319], 'omega-alpha': [1032, 270], 'omega-omega': [1032, 420], 'omega-heat': [1032, 1383, '50% 0'], species: [1032, 1059, '50% 0'],
};
// У английского интерфейса свои снимки: тот же кадр из английского примера (имя-en.webp).
const адресКартинки = (имя) => new URL(`img/settings/${имя}${английский() ? '-en' : ''}.webp`, import.meta.url).href;
// [ключ цены, поле панели, картинка, название, строка]
export const ПЛИТКИ = [
  ['enablePhone', 'hud-enable-phone', 'phone', 'Телефон', 'Переписки, звонки, кошелёк и заметки'],
  ['enableIllness', 'hud-enable-illness', 'health', 'Болезни и травмы', 'Что болит, насколько и чем лечат'],
  ['enableMemory', 'hud-enable-memory', 'timeline', 'Память', 'События дня по часам, секреты, маршрут'],
  ['enableMenstruation', 'hud-enable-menstruation', 'cycle', 'Цикл', 'День цикла, фаза и влечение'],
  ['enablePregnancy', 'hud-enable-pregnancy', 'pregnancy', 'Беременность', 'Шанс зачатия, тест, срок'],
  ['enableWorld', 'hud-enable-world', 'news', 'Мир', 'Новости, слухи и погода'],
  ['enableEconomy', 'hud-enable-economy', 'economy', 'Экономика', 'Курсы и цены в мире'],
  ['factions', 'hud-factions', 'factions', 'Фракции', 'Как к вам относятся группы'],
  ['enableFamilyTree', 'hud-enable-familytree', 'family', 'Родня', 'Кто кому родственник'],
  ['enableDreams', 'hud-enable-dreams', 'dreams', 'Сны', 'Что снится персонажу'],
  ['betsList', 'hud-bets', 'bets', 'Пари', 'Кто с кем поспорил и на что'],
  ['consequences', 'hud-consequences', 'consequences', 'Последствия', 'Что аукнется после поступка'],
];
function картинка(имя, подпись) {
  const [W, H, pos] = КАРТИНКИ[имя];
  return `<button type="button" class="hud-shot${W / H > 2 ? ' is-fit' : ''}" aria-label="${э(т('Увеличить картинку') + ': ' + т(подпись))}" aria-expanded="false" style="--pos:${pos || '50% 50%'}">`
    + `<img src="${адресКартинки(имя)}" data-shot="${имя}" alt="" loading="lazy" decoding="async" width="${W}" height="${H}"><span class="hud-shot-zoom" aria-hidden="true">⤢</span></button>`;
}
/** Место для счётчика и плиток — в начале «Что будет в HUD». */
export function разметкаПлиток() {
  return `<div class="hud-set-blocks" id="hud-set-blocks" data-guide-skip>
    <div class="hud-meter" aria-live="polite">
      <svg class="hud-meter-stack" viewBox="-20 -6 40 64" aria-hidden="true"><defs>
        <linearGradient id="hud-mc-rim" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b98634"/><stop offset="1" stop-color="#6e4a14"/></linearGradient>
        <linearGradient id="hud-mc-top" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fbe6a6"/><stop offset=".6" stop-color="#d7a54a"/><stop offset="1" stop-color="#b07d2c"/></linearGradient></defs><g class="hud-meter-coins"></g></svg>
      <div class="hud-meter-num"><span class="hud-meter-val">${тэ('считаю…')}</span><small>${тэ('за ход')}</small></div>
      <div class="hud-meter-sub">${тэ('Столько весит инструкция HUD в каждом запросе. Прошлые HUD из истории чата — сверх этого: полная сумма на значке «≈» в шапке карточки. Ответ ИИ с HUD тоже длиннее.')}</div>
      <div class="hud-meter-top"></div>
    </div>
    <div class="hud-tiles-head"><b>${тэ('Блоки HUD')}</b><small>${тэ('нажмите на картинку, чтобы увеличить')}</small></div>
    <div class="hud-tiles">${ПЛИТКИ.map(([ключ, id, img, имя, строка]) => `<div class="hud-tile" data-id="${id}" data-key="${ключ}">
      ${картинка(img, имя)}
      <div class="hud-tile-name">${тэ(имя)}</div>
      <div class="hud-tile-line">${тэ(строка)}</div>
      <div class="hud-tile-foot"><span class="hud-tile-cost"></span><button type="button" class="hud-sw" role="switch" aria-checked="false" aria-label="${тэ(имя)}"></button></div>
    </div>`).join('')}</div>
  </div>`;
}

// --- «Что-то не так?» ----------------------------------------------------------------------
// Совет — поле и значение, уровень HUD или «показать» (перейти к настройке).
export const ЖАЛОБЫ = [
  ['cost', '💸 Дорого или долго', [
    { b: '📝 Короткая инструкция', p: 'Те же правила HUD, сказанные короче. Около 750 токенов меньше за ход.', id: 'hud-prompt-short', знач: true },
    { b: '🗞️ Мир раз в сюжетный день', p: 'Новости и слухи пишутся только в первом HUD нового дня.', id: 'hud-world-daily', знач: true },
    { b: '📱 Выключить телефон', p: 'Самый дорогой блок. Если вы им не пользуетесь.', id: 'hud-enable-phone', знач: false, act: 'Выключить' },
    { b: '🔁 HUD не в каждом ответе', p: 'Например, в каждом 3-м: ответы между ними приходят без HUD, токенов и запросов меньше.', куда: 'hud-every' }]],
  ['long', '📏 HUD слишком длинный', [
    { b: '📦 Уровень «Лёгкий»', p: 'Только главное: персонажи, тело, память, бой.', уровень: 'light', act: 'Поставить' },
    { b: '🚶 Кто вне сцены — коротко', p: 'Тех, кого нет рядом, HUD пишет короче.', id: 'hud-away-short', знач: true },
    { b: '🧩 Выбрать блоки по картинкам', p: 'Уберите то, на что не смотрите.', куда: 'hud-set-blocks' }]],
  ['forget', '🧠 ИИ забывает, что было', [
    { b: '📋 Пересказ старых HUD', p: 'Вместо удаления — короткая строка: дата, кто где, что случилось.', id: 'hud-summary-cut', знач: false },
    { b: '📸 Напоминать ИИ прошлый HUD', p: 'ИИ обновляет прошлый HUD, а не придумывает заново.', id: 'hud-snapshot', знач: true },
    { b: '🧠 Включить «Память»', p: 'События дня, секреты и обещания.', id: 'hud-enable-memory', знач: true }]],
  ['missing', '🙈 HUD не появляется', [
    { b: '↺ Возвращать HUD из потока', p: 'Если Таверна обрезала HUD, он вернётся сам, бесплатно.', id: 'hud-stream-rescue', знач: true },
    { b: '🔁 Повторить с удвоенным лимитом', p: 'Если ответ оборвался раньше HUD. Это ещё один запрос.', id: 'hud-retry-double', знач: true },
    { b: '🔌 Когда пишется HUD', p: 'Проверьте: вместе с ответом, после него или по кнопке.', куда: 'hud-appear' },
    { b: '🔁 Как часто', p: 'Если выбран каждый 2-й ответ или реже, ответы между ними приходят без HUD — так и задумано.', куда: 'hud-every' }]],
  ['nophone', '📵 Не нужен телефон', [
    { b: '📱 Выключить телефон', p: 'Вкладка пропадёт, ИИ перестанет его писать.', id: 'hud-enable-phone', знач: false, act: 'Выключить' }]],
  ['slow', '🐢 Таверна тормозит', [
    { b: '🗂️ Собирать вкладку, только когда её открыли', p: 'Остальные вкладки строятся, когда вы на них переключитесь.', id: 'hud-lazy-tabs', знач: true },
    { b: '🍃 Облегчать старые карточки', p: 'У старой свёрнутой карточки остаётся только заголовок.', id: 'hud-lighten-old', знач: true },
    { b: '🧹 Лимит карточек', p: 'HUD рисуется только в последних сообщениях.', куда: 'hud-card-limit' },
    { b: '🗜 Разгрузить чат', p: 'Старые HUD уходят из файла чата, чат открывается быстрее.', куда: 'hud-offload-run' },
    { b: '↶ Прошлые версии HUD', p: 'Если вы часто правите HUD: копии для «↶» можно унести в файл или удалить.', куда: 'hud-offload-ver-run' }]],
];
/** Место для «Что-то не так?» — в конце быстрого старта. */
export function разметкаЖалоб() {
  return `<div class="hud-fix" id="hud-fix" data-guide-skip>
    <div class="hud-qs-note">${тэ('Нажмите, что мешает, и HUD предложит настройки, которые это лечат. Каждую можно отменить.')}</div>
    <div class="hud-fix-chips" role="group" aria-label="${тэ('Что мешает')}">${ЖАЛОБЫ.map(([к, имя]) => `<button type="button" class="hud-set-chipbtn" data-fix="${к}" aria-pressed="false">${тэ(имя)}</button>`).join('')}</div>
    <div class="hud-fix-list" aria-live="polite" hidden></div>
    <div class="hud-report-set" id="hud-report-set"></div>
  </div>`;
}

// --- Поиск по жалобам --------------------------------------------------------------------
// Слова-жалобы (начала слов, русские и английские) → о чём это и какие настройки помогут.
export const ПОВОДЫ = [
  // Первым: «слишком много беременностей» иначе уйдёт в «слишком много» про размер HUD.
  { слова: ['береме', 'забереме', 'зачат', 'pregnan', 'concept'], про: 'про шанс зачатия',
    ids: ['hud-conception-pace', 'hud-conception-mult', 'hud-enable-pregnancy'] },
  // «Другая модель для HUD», «где подключение», «думалка»: профиль подключения HUD.
  { слова: ['подключ', 'профил', 'думалк', 'другая модел', 'другую модел', 'модель для hud', 'модель hud', 'connection', 'profile', 'other model', 'different model'], про: 'про модель, которая пишет HUD',
    ids: ['hud-qs-profile', 'hud-appear', 'hud-regen-profile', 'hud-regen-reasoning'] },
  { слова: ['дорог', 'деньг', 'цена', 'цену', 'токен', 'эконом', 'дешев', 'expens', 'cost', 'token', 'cheap'], про: 'про цену',
    ids: ['hud-prompt-short', 'hud-auto-sections', 'hud-world-daily', 'hud-one-line', 'hud-no-change', 'hud-memory-delta', 'hud-keep-count', 'hud-away-short', 'hud-prompt-cache', 'hud-every'] },
  { слова: ['долго отвеча', 'медленно отвеча', 'долго дума', 'slow repl', 'slow answer'], про: 'про скорость ответа',
    ids: ['hud-prompt-short', 'hud-auto-sections', 'hud-one-line', 'hud-regen-reasoning', 'hud-regen-timeout'] },
  { слова: ['забыва', 'помнит', 'не помн', 'путает', 'путаетс', 'forget', 'forgot', 'remember'], про: 'про память ИИ',
    ids: ['hud-snapshot', 'hud-summary-cut', 'hud-keep-count', 'hud-enable-memory', 'hud-memory-delta', 'hud-carry-over'] },
  { слова: ['пропал', 'не появ', 'исчез', 'обрез', 'пуст', 'нет hud', 'не приш', 'оборвал', 'неполн', 'missing', 'empty', 'cut off', 'no hud'], про: 'про проверку ответа',
    ids: ['hud-stream-rescue', 'hud-retry-double', 'hud-complete-check', 'hud-appear', 'hud-every', 'hud-max-tokens'] },
  { слова: ['тормоз', 'лаг', 'виснет', 'зависа', 'медлен', 'долго откры', 'подвиса', 'lag', 'freez', 'slow'], про: 'про скорость Таверны',
    ids: ['hud-lazy-tabs', 'hud-lighten-old', 'hud-performance-mode', 'hud-card-limit', 'hud-cards-full', 'hud-lite-mode', 'hud-no-fx', 'hud-fix-st-css', 'hud-offload-run', 'hud-offload-ver-run'] },
  { слова: ['18+', '18 +', 'взросл', 'эротик', 'постельн', 'nsfw', 'adult'], про: 'про сцены 18+',
    ids: ['hud-nsfw-prompt', 'hud-enable-intimacy-extras'] },
  { слова: ['язык', 'англ', 'русск', 'перевод', 'перевест', 'language', 'english', 'translat'], про: 'про язык',
    ids: ['hud-language'] },
  { слова: ['резервн', 'бэкап', 'бекап', 'сохранить чат', 'сохранить настрой', 'backup'], про: 'про копии чата и настроек',
    ids: ['hud-settings-export', 'hud-settings-history', 'hud-chat-backup'] },
  // «Играю с телефона и с компьютера», «синхронизирую чаты»: выгруженные HUD лежат отдельно от чата.
  { слова: ['синхрон', 'другое устройство', 'другом устройстве', 'два устройства', 'двух устройств', 'перенести чат', 'перенос чата', 'sync', 'another device', 'other device', 'two devices', 'move chat', 'move the chat'], про: 'про чаты на двух устройствах',
    ids: ['hud-offload-back', 'hud-offload-run', 'hud-chat-backup'] },
  { слова: ['сброс', 'вернуть как было', 'всё сломал', 'все сломал', 'reset', 'restore'], про: 'про возврат прежних настроек',
    ids: ['hud-settings-history', 'hud-settings-import'] },
  // «Как сделать HUD шире», «узкий HUD на телефоне».
  { слова: ['узкий', 'узкая', 'узкое', 'узеньк', 'пошире', 'шире hud', 'шире худ', 'hud шире', 'худ шире', 'делать шире', 'маленький hud', 'маленький худ', 'hud больше', 'худ больше', 'увеличить hud', 'увеличить худ', 'narrow', 'wider', 'bigger hud'], про: 'про ширину HUD',
    ids: ['hud-phone-card-width', 'hud-sidebar'] },
  { слова: ['длинн', 'слишком много', 'огромн', 'too long', 'too big'], про: 'про размер HUD',
    ids: ['hud-away-short', 'hud-cast-mode', 'hud-enable-world', 'hud-enable-phone'] },
];
const нормПоиска = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
/** Жалоба в запросе: { про, ids } или null. */
export function повод(запрос) {
  const q = нормПоиска(запрос);
  if (q.length < 3) return null;
  return ПОВОДЫ.find(п => п.слова.some(с => q.includes(с) || (q.length >= 4 && с.startsWith(q)))) || null;
}

// --- Подключение ----------------------------------------------------------------------------
let связь = null, корень = null, основа = null;
let цены = null, монетБыло = 0;

const поле = (id) => корень?.querySelector('#' + id) || null;
const включено = (п) => !!п && (п.tagName === 'SELECT' ? п.value !== 'off' : п.checked);
const местоПоля = (п) => п && (п.closest('.hud-set-apps') || п.closest('label') || п.closest('.hud-set-check') || п);

function поставитьПоле(п, значение) {
  if (!п) return;
  if (п.type === 'checkbox') { if (п.checked === !!значение) return; п.checked = !!значение; }
  else { if (п.value === String(значение)) return; п.value = String(значение); }
  п.dispatchEvent(new Event('change', { bubbles: true }));
}
const значениеПоля = (п) => (п.type === 'checkbox' ? п.checked : п.value);

// Тост с «Вернуть» — внизу окна, поверх Таверны.
let отмена = null, таймерТоста = 0;
function тост(текст, под = '', вернуть = null) {
  let т_ = document.getElementById('hud-set-toast');
  if (!т_) {
    т_ = document.createElement('div');
    т_.id = 'hud-set-toast';
    т_.className = 'hud-set-toast';
    т_.setAttribute('role', 'status');
    т_.innerHTML = `<div class="hud-set-toast-msg"></div><button type="button" class="hud-set-toast-undo">${тэ('Вернуть')}</button><button type="button" class="hud-set-toast-x" aria-label="${тэ('Закрыть')}">×</button>`;
    document.body.appendChild(т_);
    т_.querySelector('.hud-set-toast-undo').addEventListener('click', () => { const f = отмена; отмена = null; т_.hidden = true; f?.(); });
    т_.querySelector('.hud-set-toast-x').addEventListener('click', () => { т_.hidden = true; });
  }
  т_.querySelector('.hud-set-toast-msg').innerHTML = э(текст) + (под ? `<small>${э(под)}</small>` : '');
  отмена = вернуть;
  т_.querySelector('.hud-set-toast-undo').hidden = !вернуть;
  т_.hidden = false;
  clearTimeout(таймерТоста);
  // Тост с «Вернуть» висит дольше: успеть передумать.
  таймерТоста = setTimeout(() => { т_.hidden = true; отмена = null; }, вернуть ? 9000 : 5000);
}
const ценаКлюча = (ключ) => (цены && цены.блоки && Number.isFinite(цены.блоки[ключ]) ? цены.блоки[ключ] : null);
const подЦеной = (ключ, вкл) => { const ц = ценаКлюча(ключ); return ц > 0 ? `${т('за ход')} ${вкл ? '+' : '−'}${коротко(ц)}` : ''; };

// Строки и «Подробнее» у каждого пункта с пояснением.
const ИСХОДНИКИ = new WeakMap();
function разметитьСтроки() {
  for (const пункт of корень.querySelectorAll('label.hud-set-check[title], div.hud-set-check[title]')) {
    // Выбор языка — двуязычный нарочно (data-i18n-skip): строкой его не делим.
    if (пункт.querySelector(':scope > .hud-set-line') || пункт.classList.contains('hud-qs-name') || пункт.closest('.hud-set-top, [data-guide-skip], [data-i18n-skip]')) continue;
    const id = пункт.querySelector('input, select')?.id || пункт.id || '';
    // Панель собирается из русской разметки, переводчик доходит до неё позже:
    // здесь пояснение ещё русское. Его и запоминаем — для смены языка на месте.
    const исходник = пункт.getAttribute('title');
    const { строка, подробно, факты } = строкаПункта(id, исходник);
    if (!строка) continue;
    ИСХОДНИКИ.set(пункт, исходник);
    пункт.classList.add('hud-set-hasline');
    // С галочкой впереди строка и «Подробнее» встают под текст, а не под галочку.
    if (пункт.firstElementChild?.matches('input[type="checkbox"]')) пункт.classList.add('hud-set-cbrow');
    const линия = document.createElement('span');
    линия.className = 'hud-set-line';
    линия.textContent = строка;
    пункт.append(линия);
    let кнопка = пункт.querySelector(':scope > .hud-set-q');
    if (!подробно && !факты) { кнопка?.remove(); пункт.classList.remove('hud-set-hasq'); continue; }
    // Ряд, вставленный в панель позже (строка «Биологии видов»), остался без
    // кнопки пояснения — даём её здесь, нажатие ловит общий обработчик панели.
    if (!кнопка) {
      кнопка = document.createElement('button');
      кнопка.type = 'button'; кнопка.className = 'hud-set-q'; кнопка.setAttribute('aria-expanded', 'false');
      пункт.classList.add('hud-set-hasq');
    }
    кнопка.classList.add('hud-set-more');
    кнопка.textContent = т('Подробнее');
    кнопка.setAttribute('aria-label', т('Подробнее'));
    кнопка.removeAttribute('title');
    кнопка.dataset.more = подробно;
    if (факты) кнопка.dataset.facts = id;
    линия.after(кнопка);
  }
}
/** Текст под пунктом для «Подробнее» (settings-easy.js зовёт, когда раскрывает). */
export function заполнитьПодробно(кнопка, текстУзел) {
  if (!кнопка.classList.contains('hud-set-more')) return false;
  const id = кнопка.dataset.facts;
  const ключ = Object.entries(ЦЕНА_ПО_ПОЛЮ).find(([, п]) => п === (id || кнопка.closest('.hud-set-check')?.querySelector('input, select')?.id))?.[0];
  if (id && ФАКТЫ[id]?.факты) текстУзел.innerHTML = фактыHTML(ФАКТЫ[id].факты, ключ ? ценаКлюча(ключ) : 0);
  else текстУзел.textContent = кнопка.dataset.more || '';
  return !!текстУзел.textContent.trim();
}
/** Подпись кнопки «Подробнее» ↔ «Свернуть». */
export function подписатьПодробно(кнопка, открыто) {
  if (!кнопка.classList.contains('hud-set-more')) return;
  кнопка.textContent = т(открыто ? 'Свернуть' : 'Подробнее');
  кнопка.setAttribute('aria-label', кнопка.textContent);
}
// Ключ цены → поле (settings-easy.js отдаёт свою таблицу при подключении).
let ЦЕНА_ПО_ПОЛЮ = {};

// Термины пунктиром в названиях (только русский интерфейс).
function разметитьТермины() {
  if (английский()) return;
  const пункты = корень.querySelectorAll('label.hud-set-check, div.hud-set-check, .hud-set-group > summary');
  for (const пункт of пункты) {
    if (пункт.closest('[data-guide-skip]') || пункт.querySelector('.hud-term')) continue;
    const узлы = [];
    for (const р of пункт.childNodes) {
      if (р.nodeType === 3) узлы.push(р);
      else if (р.nodeType === 1 && р.tagName === 'SPAN' && !р.className) р.childNodes.forEach(в => { if (в.nodeType === 3) узлы.push(в); });
    }
    найдено: for (const узел of узлы) {
      for (const [ключ, рв] of СЛОВА_ТЕРМИНОВ) {
        const м = узел.data.match(рв);
        if (!м) continue;
        // Текст прямо в подписи или заголовке (они flex): без обёртки куски
        // слова и термин стали бы отдельными колонками с зазорами между ними.
        if (узел.parentNode === пункт) { const обёртка = document.createElement('span'); обёртка.className = 'hud-term-host'; узел.replaceWith(обёртка); обёртка.append(узел); }
        const после = узел.splitText(м.index);
        после.splitText(м[0].length);
        const к = document.createElement('button');
        к.type = 'button'; к.className = 'hud-term'; к.dataset.term = ключ; к.setAttribute('aria-expanded', 'false');
        к.textContent = после.data;
        после.replaceWith(к);
        break найдено;
      }
    }
  }
}
function показатьТермин(кнопка) {
  const ключ = кнопка.dataset.term;
  const [имя, текст] = ТЕРМИНЫ[ключ] || [];
  if (!имя) return;
  const вСловарике = кнопка.closest('.hud-gloss');
  let место, окно;
  if (вСловарике) { окно = вСловарике.querySelector('.hud-gloss-defn'); }
  else {
    место = кнопка.closest('.hud-set-check, summary') || кнопка;
    // Термин в заголовке свёрнутой группы: раскрыть, иначе объяснения не видно.
    if (место.tagName === 'SUMMARY' && место.parentElement) место.parentElement.open = true;
    окно = место.nextElementSibling?.classList.contains('hud-set-defn') ? место.nextElementSibling : null;
    if (!окно) { окно = document.createElement('div'); окно.className = 'hud-set-hint hud-set-defn'; окно.setAttribute('role', 'note'); окно.hidden = true; место.after(окно); }
  }
  const открыт = кнопка.getAttribute('aria-expanded') === 'true';
  (вСловарике || место.parentElement).querySelectorAll('.hud-term[aria-expanded="true"]').forEach(x => x.setAttribute('aria-expanded', 'false'));
  if (открыт) { окно.hidden = true; return; }
  окно.innerHTML = `<b>${тэ(имя)}</b> — ${тэ(текст)}`;
  окно.hidden = false;
  кнопка.setAttribute('aria-expanded', 'true');
}

// Плитки: состояние из полей панели.
function обновитьПлитки() {
  for (const плитка of корень.querySelectorAll('.hud-tile')) {
    const п = поле(плитка.dataset.id);
    // Блок не из этой эпохи (телефон в средневековье) — плитки нет.
    const нет = !п || !!п.closest('[hidden]');
    // Только если поменялось: запись hidden будит наблюдателя ниже.
    if (плитка.hidden !== нет) плитка.hidden = нет;
    if (нет) continue;
    const вкл = включено(п);
    плитка.classList.toggle('is-off', !вкл);
    плитка.querySelector('.hud-sw').setAttribute('aria-checked', String(вкл));
    const ц = ценаКлюча(плитка.dataset.key);
    плитка.querySelector('.hud-tile-cost').innerHTML = ц === null ? '' : точки(ц);
  }
}
function переключитьПлитку(плитка) {
  const п = поле(плитка.dataset.id);
  if (!п) return;
  const было = значениеПоля(п), вкл = !включено(п);
  if (п.tagName === 'SELECT') {
    if (!вкл) п.dataset.wasOn = п.value;
    поставитьПоле(п, вкл ? (п.dataset.wasOn && п.dataset.wasOn !== 'off' ? п.dataset.wasOn : 'user') : 'off');
  } else поставитьПоле(п, вкл);
  обновитьПлитки();
  const имя = т(плитка.querySelector('.hud-tile-name').textContent.trim());
  тост(`${т(вкл ? 'Включено' : 'Выключено')}: ${имя}`, подЦеной(плитка.dataset.key, вкл), () => { поставитьПоле(п, было); обновитьПлитки(); });
}
function увеличить(кнопка) {
  const блок = кнопка.closest('.hud-tile, .hud-thumb');
  const big = !блок.classList.contains('is-big');
  корень.querySelectorAll('.hud-tile.is-big, .hud-thumb.is-big').forEach(x => { x.classList.remove('is-big'); x.querySelector('.hud-shot')?.setAttribute('aria-expanded', 'false'); });
  блок.classList.toggle('is-big', big);
  кнопка.setAttribute('aria-expanded', String(big));
  if (big) блок.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// Счётчик: сколько HUD добавляет к запросу и что дороже всего.
let таймерСчётчика = 0;
function обновитьСчётчик(сразу = false) {
  clearTimeout(таймерСчётчика);
  таймерСчётчика = setTimeout(() => {
    const счёт = корень?.querySelector('.hud-meter');
    if (!счёт) return;
    const всего = связь?.итог?.();
    if (!(всего > 0)) return;
    счёт.querySelector('.hud-meter-val').textContent = '≈ ' + коротко(всего);
    const вкл = Object.entries(ЦЕНА_ПО_ПОЛЮ).filter(([ключ, id]) => { const п = поле(id); return п && !п.closest('[hidden]') && включено(п) && ценаКлюча(ключ) > 0; })
      .map(([ключ, id]) => [ценаКлюча(ключ), (поле(id).closest('label')?.querySelector(':scope > span:not([class])')?.textContent || '').trim()])
      .filter(([, имя]) => имя).sort((а, б) => б[0] - а[0]).slice(0, 3);
    счёт.querySelector('.hud-meter-top').innerHTML = вкл.length ? `${тэ('Дороже всего')}: ` + вкл.map(([ц, имя]) => `<span class="hud-meter-tag">${э(имя)} <small>≈${коротко(ц)}</small></span>`).join('') : '';
    // Стопка монет: одна на каждые ~900 токенов, от одной до шести.
    const n = Math.max(1, Math.min(6, Math.round(всего / 900)));
    let svg = '';
    for (let i = 0; i < n; i++) {
      const y = 50 - i * 7;
      svg += `<g class="hud-meter-coin${монетБыло && i >= монетБыло ? ' is-new' : ''}"><ellipse cx="0" cy="${y + 5}" rx="15" ry="4.2" fill="#6e4a14"/><rect x="-15" y="${y}" width="30" height="5" fill="url(#hud-mc-rim)"/><ellipse cx="0" cy="${y}" rx="15" ry="4.2" fill="url(#hud-mc-top)"/><ellipse cx="0" cy="${y}" rx="9.5" ry="2.5" fill="none" stroke="#fff3c9" stroke-opacity=".5" stroke-width=".8"/></g>`;
    }
    счёт.querySelector('.hud-meter-coins').innerHTML = svg;
    монетБыло = n;
  }, сразу ? 0 : 520);
}

// «Что-то не так?»
const применён = (с) => (с.уровень ? связь?.уровень?.() === с.уровень : с.id ? (() => { const п = поле(с.id); return п && String(значениеПоля(п)) === String(с.знач); })() : false);
// «Показать» — только то, что сейчас видно: строку «Как часто» в режиме «по
// кнопке» прячет инлайн-стиль display:none.
const скрытоСтилем = (у) => !!у?.closest?.('[style*="display:none"], [style*="display: none"]');
const доступен = (с) => (с.id ? !!поле(с.id) && !поле(с.id).closest('[hidden]') : с.куда ? (() => { const у = поле(с.куда) || document.getElementById(с.куда); return !!у && !скрытоСтилем(у); })() : true);
function нарисоватьСоветы(ключ) {
  const список = корень.querySelector('.hud-fix-list');
  const ж = ЖАЛОБЫ.find(([к]) => к === ключ);
  if (!ж) { список.hidden = true; return; }
  const советы = ж[2].filter(доступен);
  список.hidden = false;
  список.innerHTML = советы.map((с, i) => {
    const готово = !с.куда && применён(с);
    return `<div class="hud-fix-item"><b>${тэ(с.b)}</b><p>${тэ(с.p)}</p><button type="button" class="hud-fix-btn${готово ? ' is-done' : ''}" data-fix-i="${ж[2].indexOf(с)}"${готово ? ' aria-disabled="true"' : ''}>${готово ? '✓ ' + тэ('Уже включено') : тэ(с.куда ? 'Показать' : (с.act || 'Включить'))}</button></div>`;
  }).join('') || `<p class="hud-qs-note">${тэ('Здесь уже всё сделано.')}</p>`;
}
function применитьСовет(ключ, i) {
  const с = ЖАЛОБЫ.find(([к]) => к === ключ)?.[2][i];
  if (!с) return;
  if (с.куда) {
    const цель = поле(с.куда) || document.getElementById(с.куда);
    if (цель?.id && поле(цель.id) && цель.tagName !== 'DIV') связь?.показать?.(цель.id);
    else if (цель) { for (let д = цель.closest('details'); д; д = д.parentElement?.closest('details')) { д.open = true; д.classList.add('hud-set-reveal'); } цель.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    return;
  }
  if (применён(с)) return;
  const имя = т(с.b).replace(/^\S+\s/, '');
  if (с.уровень) {
    const снимок = связь?.снимок?.();
    связь?.применитьУровень?.(с.уровень);
    тост(`${имя}: ${т('готово')}`, '', снимок ? () => { связь.вернуть(снимок); нарисоватьСоветы(ключ); обновитьПлитки(); обновитьСчётчик(); } : null);
  } else {
    const п = поле(с.id), было = значениеПоля(п);
    поставитьПоле(п, с.знач);
    тост(`${имя}: ${т('готово')}`, '', () => { поставитьПоле(п, было); нарисоватьСоветы(ключ); обновитьПлитки(); });
  }
  нарисоватьСоветы(ключ); обновитьПлитки();
}

// Омегаверс и виды: картинки блоков и выбор кнопками.
const ВЫБОРЫ_ОМЕГИ = {
  'hud-omega-world': [['card', 'Как в карточке', 'HUD ничего не добавляет: правила берутся из карточки и лорбука.'], ['equal', 'На равных', 'Омеги живут как все: учатся, работают, решают сами.'],
    ['protected', 'Под опекой', 'Омег берегут и сопровождают. Забота, но и контроль.'], ['unequal', 'Меньше прав', 'Омегам многое нельзя без разрешения альфы или семьи.']],
  'hud-omega-carry': [['women', 'Женщины и омеги', 'Женщины беременеют как обычно, плюс омеги любого пола.'], ['classic', 'Классика', 'Омеги любого пола, иногда беты-женщины. У альф-женщин нет цикла.']],
  // Свой выбор чата (omega-chat.js): поверх общей галки.
  'hud-chat-omega': [['auto', 'Как везде', 'Этот чат слушается общей галки.'], ['on', 'Включён', 'Только в этом чате. В остальных — как стоит галка.'], ['off', 'Выключен', 'Только в этом чате. В остальных — как стоит галка.']],
  'hud-chat-men': [['auto', 'Как везде', 'Этот чат слушается общей галки.'], ['on', 'Могут', 'Только в этом чате. В остальных — как стоит галка.'], ['off', 'Не могут', 'Только в этом чате. В остальных — как стоит галка.']],
  // Не омегаверс, но тот же выбор из трёх кнопок («💊 Тело и здоровье»).
  'hud-conception-pace': [['rare', 'Реже', 'Вдвое реже, чем в жизни.'], ['real', 'Как в жизни', 'По настоящим данным о днях цикла и защите.'], ['often', 'Чаще', 'Вдвое чаще, чем в жизни.']],
};
function разметитьВетки() {
  const омега = поле('hud-omegaverse')?.closest('label');
  if (омега && !корень.querySelector('#hud-omega-thumbs')) {
    омега.insertAdjacentHTML('afterend', `<div class="hud-thumbs" id="hud-omega-thumbs" data-guide-skip${поле('hud-omegaverse').checked || омегаверсВкл() ? '' : ' hidden'}>`
      + [['omega-alpha', 'Альфа: знак и запах'], ['omega-omega', 'Омега: блокатор, гнездо'], ['omega-heat', 'Течка и гон по дням']].map(([img, под]) => `<div class="hud-thumb">${картинка(img, под)}<small>${тэ(под)}</small></div>`).join('') + '</div>');
  }
  for (const [id, варианты] of Object.entries(ВЫБОРЫ_ОМЕГИ)) {
    const выбор = поле(id);
    if (!выбор || выбор.dataset.chips) continue;
    выбор.dataset.chips = '1';
    выбор.classList.add('hud-chips-select');
    выбор.insertAdjacentHTML('afterend', `<span class="hud-chips" role="group" data-for="${id}" data-guide-skip>${варианты.map(([v, имя]) => `<button type="button" class="hud-set-chipbtn" data-v="${v}" aria-pressed="${выбор.value === v}">${тэ(имя)}</button>`).join('')}</span>`
      + `<span class="hud-set-line hud-chips-note" data-for="${id}" data-guide-skip></span>`);
    // Строка под кнопками — что значит выбранное; общая строка пункта была бы второй.
    выбор.closest('label')?.querySelector(':scope > .hud-set-line:not(.hud-chips-note)')?.remove();
  }
  обновитьВыборыВеток();
  const вид = корень.querySelector('#hud-species-row');
  if (вид && !корень.querySelector('#hud-species-thumbs')) {
    вид.insertAdjacentHTML('afterend', `<div class="hud-thumbs" id="hud-species-thumbs" data-guide-skip><div class="hud-thumb">${картинка('species', 'Биология вида')}<small>${тэ('Цикл вида и шанс зачатия')}</small></div></div>`);
  }
}
function обновитьВыборыВеток() {
  for (const [id, варианты] of Object.entries(ВЫБОРЫ_ОМЕГИ)) {
    const выбор = поле(id);
    if (!выбор) continue;
    корень.querySelectorAll(`.hud-chips[data-for="${id}"] [data-v]`).forEach(к => к.setAttribute('aria-pressed', String(к.dataset.v === выбор.value)));
    const заметка = корень.querySelector(`.hud-chips-note[data-for="${id}"]`);
    if (заметка) заметка.textContent = т((варианты.find(в => в[0] === выбор.value) || [])[2] || '');
  }
  const омега = поле('hud-omegaverse');
  const кадры = корень.querySelector('#hud-omega-thumbs');
  if (омега && кадры) { const нет = !омега.checked && !омегаверсВкл(); if (кадры.hidden !== нет) кадры.hidden = нет; }
}

// Копия открытого чата перед удалением HUD: файл .jsonl, как его хранит Таверна.
async function сохранитьКопию() {
  const ctx = window.SillyTavern?.getContext?.();
  // Без открытого чата в ctx.chat лежит экран приветствия — его не сохраняем.
  const чат = ctx && Array.isArray(ctx.chat) && ctx.getCurrentChatId?.() ? ctx.chat : null;
  if (!чат || !чат.length) return основа?.showHudToast?.('info', т('Чат не открыт'), т('Откройте чат, копию которого нужно сохранить.'));
  const шапка = { user_name: ctx.name1, character_name: ctx.name2, create_date: чат[0]?.send_date || '', chat_metadata: ctx.chatMetadata || {} };
  // У разгруженного чата HUD лежат в файлах рядом: в копию они идут целиком, иначе без файлов она пуста.
  const { чат: сообщения, нет } = await чатСПолнымиHUD(чат);
  const текст = [шапка, ...сообщения].map(x => JSON.stringify(x)).join('\n');
  const имя = String(ctx.getCurrentChatId?.() || ctx.chatId || 'chat').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 120) + ' (' + т('копия') + ').jsonl';
  const ссылка = document.createElement('a');
  ссылка.href = URL.createObjectURL(new Blob([текст], { type: 'application/jsonl' }));
  ссылка.download = имя;
  document.body.appendChild(ссылка); ссылка.click(); ссылка.remove();
  setTimeout(() => URL.revokeObjectURL(ссылка.href), 4000);
  if (нет) основа?.showHudToast?.('warning', т('Копия чата неполная'), т('Выгруженные HUD не нашлись в файлах. Их в копии нет:') + ' ' + нет);
  else основа?.showHudToast?.('success', т('Копия чата сохранена'), имя);
}

/** Цены блоков посчитаны: точки у плиток, счётчик. */
export function показатьЦеныДружелюбия(новые) {
  цены = новые;
  if (!корень) return;
  обновитьПлитки();
  обновитьСчётчик(true);
}
/**
 * Язык сменили на месте, без перезагрузки (settings-ui.js). Звать ДО
 * включитьПереводчик(): строки под пунктами — кусок пояснения, словарь их
 * целиком не знает, поэтому собираем их заново из русского исходника; термины
 * снимаем, чтобы переводчик видел название целиком. Возвращает то, что звать
 * ПОСЛЕ переводчика: в русском — термины обратно.
 */
export function перевестиДружелюбие() {
  if (!корень) return () => {};
  for (const кнопка of корень.querySelectorAll('.hud-term')) {
    if (кнопка.closest('#hud-gloss')) continue;
    const пункт = кнопка.closest('.hud-set-check, summary');
    кнопка.replaceWith(document.createTextNode(кнопка.textContent));
    const хост = пункт?.querySelector('.hud-term-host');
    if (хост) хост.replaceWith(...хост.childNodes);
    пункт?.normalize();
  }
  // Открытые объяснения терминов и «Подробнее» — на старом языке: соберутся по нажатию.
  корень.querySelectorAll('.hud-set-defn').forEach(д => д.remove());
  const окноСловарика = корень.querySelector('.hud-gloss-defn');
  if (окноСловарика) окноСловарика.textContent = '';
  корень.querySelectorAll('#hud-gloss .hud-term[aria-expanded="true"]').forEach(к => к.setAttribute('aria-expanded', 'false'));
  for (const линия of корень.querySelectorAll('.hud-set-line')) {
    const пункт = линия.parentElement;
    const исходник = пункт && ИСХОДНИКИ.get(пункт);
    if (!исходник) continue;
    const id = пункт.querySelector('input, select')?.id || пункт.id || '';
    const { строка, подробно } = строкаПункта(id, исходник);
    if (строка) линия.textContent = строка;
    const кнопка = пункт.querySelector(':scope > .hud-set-more');
    if (!кнопка) continue;
    кнопка.dataset.more = подробно;
    кнопка.setAttribute('aria-label', т('Подробнее'));
    кнопка.setAttribute('aria-expanded', 'false');
    кнопка.classList.remove('is-open');
    подписатьПодробно(кнопка, false);
    const idТекста = кнопка.getAttribute('aria-controls');
    if (idТекста) document.getElementById(idТекста)?.remove();
    кнопка.removeAttribute('aria-controls');
  }
  корень.querySelectorAll('.hud-dots[data-tok]').forEach(д => { д.outerHTML = точки(+д.dataset.tok); });
  корень.querySelectorAll('.hud-shot img[data-shot]').forEach(к => { const адрес = адресКартинки(к.dataset.shot); if (к.src !== адрес) к.src = адрес; });
  обновитьПлитки(); обновитьВыборыВеток(); обновитьСчётчик(true);
  return () => { if (корень && !английский()) разметитьТермины(); };
}

/** Настройки поменялись (из любого места) — плитки, счётчик, выборы. */
export function обновитьДружелюбие() {
  if (!корень) return;
  обновитьПлитки(); обновитьВыборыВеток(); обновитьСчётчик();
}

/* Панель настроек лежит на фоне Таверны, а не на карточке HUD. У светлой темы
   Таверны тёмный текст: тогда панели нужны светлые подложки и тёмные подписи
   (класс hud-st-light, css/settings-friendly.css). Читаем встроенный стиль
   <html>, куда Таверна пишет цвета темы: он не заставляет пересчитывать
   страницу. Вычисленный стиль — только при первом запуске. */
function светлаяТаверна(первый) {
  let цвет = document.documentElement.style.getPropertyValue('--SmartThemeBodyColor');
  if (!цвет && первый) цвет = getComputedStyle(document.documentElement).getPropertyValue('--SmartThemeBodyColor');
  const c = разобратьЦвет(String(цвет || '').trim());
  return !!c && яркость(c) < 0.25;
}
let следимЗаТемой = false;
function следитьЗаТемой(к) {
  к.classList.toggle('hud-st-light', светлаяТаверна(true));
  if (следимЗаТемой) return;   // панель пересобрали — наблюдатель уже есть и смотрит на новый корень
  следимЗаТемой = true;
  let ждёт = 0;
  new MutationObserver(() => {
    clearTimeout(ждёт);
    ждёт = setTimeout(() => корень?.classList.toggle('hud-st-light', светлаяТаверна(false)), 150);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
}

// То же окно, что у карточки: оно есть всегда, даже когда HUD в чате не появился ни разу.
function связьВНастройках(место) {
  if (!место) return;
  место.append(строкаСвязи({
    текст: 'Ничего не помогло? Напишите разработчику HUD:',
    открыть: () => открытьОтчёт(),
  }));
}

/**
 * Всё поверх панели. связь: { показать(id), уровень(), применитьУровень(v),
 * снимок(), вернуть(снимок), итог() → токены за ход, ценаПолей: {ключ: id} }.
 */
export function подключитьДружелюбие(к, осн, св) {
  if (!к || к.dataset.friendly) return;
  к.dataset.friendly = '1';
  корень = к; основа = осн; связь = св || {};
  ЦЕНА_ПО_ПОЛЮ = { ...(связь.ценаПолей || {}) };
  к.classList.toggle('hud-set-easyread', settings.settingsEasyRead === true);
  следитьЗаТемой(к);
  разметитьСтроки();
  разметитьТермины();
  разметитьВетки();
  обновитьПлитки();
  связьВНастройках(к.querySelector('#hud-report-set'));

  к.addEventListener('click', (e) => {
    const термин = e.target.closest('.hud-term');
    if (термин) { e.preventDefault(); e.stopPropagation(); показатьТермин(термин); return; }
    const снимок = e.target.closest('.hud-shot');
    if (снимок) { e.preventDefault(); увеличить(снимок); return; }
    const sw = e.target.closest('.hud-tile .hud-sw');
    if (sw) { e.preventDefault(); переключитьПлитку(sw.closest('.hud-tile')); return; }
    const лёгко = e.target.closest('#hud-easy-read');
    if (лёгко) {
      e.preventDefault();
      settings.settingsEasyRead = лёгко.getAttribute('aria-checked') !== 'true';
      лёгко.setAttribute('aria-checked', String(settings.settingsEasyRead));
      к.classList.toggle('hud-set-easyread', settings.settingsEasyRead);
      основа?.saveSettings?.();
      return;
    }
    const словарик = e.target.closest('#hud-gloss-open');
    if (словарик) {
      e.preventDefault();
      const окно = к.querySelector('#hud-gloss');
      окно.hidden = !окно.hidden;
      словарик.setAttribute('aria-expanded', String(!окно.hidden));
      return;
    }
    const жалоба = e.target.closest('[data-fix]');
    if (жалоба) {
      e.preventDefault();
      const уже = жалоба.getAttribute('aria-pressed') === 'true';
      к.querySelectorAll('[data-fix]').forEach(x => x.setAttribute('aria-pressed', String(x === жалоба && !уже)));
      if (уже) к.querySelector('.hud-fix-list').hidden = true; else нарисоватьСоветы(жалоба.dataset.fix);
      return;
    }
    const совет = e.target.closest('[data-fix-i]');
    if (совет) { e.preventDefault(); применитьСовет(к.querySelector('[data-fix][aria-pressed="true"]')?.dataset.fix, Number(совет.dataset.fixI)); return; }
    const чип = e.target.closest('.hud-chips [data-v]');
    if (чип) {
      e.preventDefault(); e.stopPropagation();
      поставитьПоле(поле(чип.closest('.hud-chips').dataset.for), чип.dataset.v);
      обновитьВыборыВеток();
      return;
    }
    if (e.target.closest('#hud-chat-backup')) { e.preventDefault(); сохранитьКопию(); }
  }, true);
  к.addEventListener('change', () => обновитьДружелюбие());
  // Эпоха прячет и показывает подгруппы (телефон ↔ шкатулка) без change у блоков.
  // Свои плитки и картинки не считаем; пачку изменений — одним обновлением.
  let ждёт = false;
  new MutationObserver((записи) => {
    if (ждёт || записи.every(з => з.target.closest?.('.hud-set-blocks, .hud-thumbs'))) return;
    ждёт = true;
    setTimeout(() => { ждёт = false; обновитьПлитки(); }, 0);
  }).observe(к, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
}
