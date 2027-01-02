// hud-manager/settings-easy.js
//
// Настройки HUD для того, кто открыл их впервые.
//
// Панель выросла до полутора сотен пунктов, и новичок тонул в ней:
// всё включено сразу, пояснения только в подсказках мыши (на телефоне их
// не видно), главные решения спрятаны глубоко, слова — из кода. Здесь то,
// что ложится поверх панели (settings-ui.js) и не трогает ни одного
// обработчика: все галки по-прежнему сохраняются своими обработчиками.
//
// — Быстрый старт: сколько HUD (лёгкий, обычный, полный), 18+, какая модель
//   и как HUD появляется. Каждый выбор — набор настроек, которые ставятся
//   через те же поля панели (событие change), поэтому всё, что делает сама
//   галка, делается и тут.
// — Пояснения по нажатию: у каждого пункта с пояснением — кнопка «?»,
//   она раскрывает текст прямо под пунктом. На телефоне подсказок мыши нет.
// — Поиск по настройкам и режим «Основные / Все»: в «Основных» тонкая
//   настройка спрятана, поиск находит и её.
// — Зависимые настройки: сдвинуты под свою главную и бледнеют, пока она
//   выключена (кубик угрозы без беременности не значит ничего).
// — Цена блока: сколько токенов он добавляет к инструкции HUD.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { settings, defaultSettings } from './settings.js?v=23.91.43-species.1';
import { escapeHtml } from './utils.js?v=23.91.43-species.1';
import { оценкаТокенов, коротко } from './token-budget.js?v=23.91.43-species.1';
import { т } from './i18n.js?v=23.91.43-species.1';
import { выборСводки } from './summary-fields.js?v=23.91.43-species.1';
import { подключитьДружелюбие, показатьЦеныДружелюбия, обновитьДружелюбие, повод, заполнитьПодробно, подписатьПодробно, точки, разметкаПомощи } from './settings-friendly.js?v=23.91.43-species.1';

// --- Какой HUD -----------------------------------------------------------------
// [ключ, поле в панели, лёгкий, обычный, полный]. Всё, что HUD пишет или ведёт,
// а не только блоки: в «Полном» включено всё. Вне уровней — то, что выбирают
// по вкусу, а не по размеру (чей телефон, характер истории, эпоха, правила 18+),
// и чистый вид на экране (буквицы, гербы, часы сцены).
export const РАЗМЕР_HUD = [
  // Телефон и шкатулка
  ['enablePhone', 'hud-enable-phone', false, true, true], ['userChat', 'hud-user-chat', false, true, true], ['phoneHand', 'hud-phone-hand', false, true, true],
  ['enableIntercepts', 'hud-enable-intercepts', false, false, true], ['enableCasket', 'hud-enable-casket', false, true, true], ['enableOverheard', 'hud-enable-overheard', false, false, true],
  // Память и сюжет
  ['enableMemory', 'hud-enable-memory', true, true, true], ['knowledgeLine', 'hud-knowledge-line', false, true, true],
  ['enableGuns', 'hud-enable-guns', true, true, true], ['enableDeadlines', 'hud-enable-deadlines', false, true, true], ['promisesList', 'hud-promises', true, true, true],
  ['enableTwists', 'hud-enable-twists', false, true, true], ['enableFamilyTree', 'hud-enable-familytree', false, true, true], ['enableInvitations', 'hud-enable-invites', false, true, true],
  ['betsList', 'hud-bets', false, false, true], ['consequences', 'hud-consequences', false, true, true], ['misList', 'hud-mis-list', false, true, true],
  // Персонажи и доверие
  ['castMode', 'hud-cast-mode', 'main', 'all', 'all'], ['enableUserBlock', 'hud-enable-user', true, true, true], ['userAllFields', 'hud-user-all-fields', false, false, true],
  ['enablePerception', 'hud-enable-perception', false, true, true], ['enableCompanions', 'hud-enable-companions', false, true, true],
  // «Холодный старт» — вне уровней, по вкусу (как характер истории): в «Полном»
  // он резал до −10 и родню, которую модель забыла отметить ★.
  ['trustLocks', 'hud-trust-locks', false, true, true], ['trustPace', 'hud-trust-pace', false, true, true],
  ['trustFlow', 'hud-trust-flow', false, true, true], ['enableScars', 'hud-enable-scars', false, true, true], ['scarHeal', 'hud-scar-heal', false, false, true],
  ['noticeDice', 'hud-notice-dice', false, true, true], ['noticeDiceUser', 'hud-notice-dice-user', false, false, true],
  // Тело и здоровье
  ['enableBodyCues', 'hud-enable-cues', false, true, true], ['bodyCuesPlayer', 'hud-cues-player', false, true, true], ['pregnancyCues', 'hud-preg-cues', false, true, true], ['kidCues', 'hud-kid-cues', false, true, true],
  ['enableNeglect', 'hud-enable-neglect', false, true, true], ['enableWeight', 'hud-enable-weight', false, false, true],
  ['enableIllness', 'hud-enable-illness', true, true, true], ['enableBodyState', 'hud-enable-bodystate', true, true, true],
  ['enableMenstruation', 'hud-enable-menstruation', false, true, true], ['enablePregnancy', 'hud-enable-pregnancy', false, true, true],
  ['pregnancySerious', 'hud-preg-serious', false, false, true], ['enablePregnancyExams', 'hud-enable-exams', false, true, true],
  ['enableThreatDice', 'hud-enable-threat', false, true, true], ['enablePregnancyLoss', 'hud-enable-loss', false, true, true], ['enableBabies', 'hud-enable-babies', false, true, true],
  // Магия и силы (только когда магия в мире открыта)
  ['powersAbilities', 'hud-powers-abilities', true, true, true], ['powersMana', 'hud-powers-mana', false, true, true],
  ['powersBacklash', 'hud-powers-backlash', false, true, true], ['powersEffects', 'hud-powers-effects', false, true, true],
  // Быт, бой, близость (близость — только при «18+: да»)
  ['enableLife', 'hud-enable-life', false, true, true], ['enableCombat', 'hud-enable-combat', true, true, true], ['enableVerbalDuel', 'hud-enable-duel', false, true, true],
  ['enableIntimacyExtras', 'hud-enable-intimacy-extras', true, true, true], ['enableTempo', 'hud-enable-tempo', false, true, true],
  ['enableIntimacyCues', 'hud-enable-intimacy-cues', false, true, true], ['firstTimeCues', 'hud-first-time', false, true, true], ['enableUnderwear', 'hud-enable-underwear', false, false, true],
  // Дневник, сны и мир
  ['enableDiary', 'hud-enable-diary', false, true, true], ['enableDreams', 'hud-enable-dreams', false, false, true],
  ['enableWorld', 'hud-enable-world', false, true, true], ['enableEconomy', 'hud-enable-economy', false, false, true], ['enableEvents', 'hud-enable-events', false, false, true],
  ['enableCity', 'hud-enable-city', false, false, true], ['enableHoroscope', 'hud-enable-horoscope', false, false, true], ['meanwhile', 'hud-meanwhile', false, false, true],
  ['factions', 'hud-factions', 'off', 'off', 'both'], ['enableEraHolidays', 'hud-enable-era-holidays', false, true, true], ['holidayGen', 'hud-holiday-gen', false, true, true],
  ['datePrep', 'hud-date-prep', false, true, true],
  // Жизнь эпохи (средневековье)
  ['medievalCare', 'hud-med-care', false, true, true], ['placeLore', 'hud-place-lore', false, true, true], ['placeLoreReminder', 'hud-place-lore-note', false, true, true],
  ['medievalAlmanac', 'hud-med-almanac', false, true, true], ['enableFairs', 'hud-enable-fairs', false, true, true], ['medievalFastNote', 'hud-med-fast-note', false, false, true],
  ['medMounts', 'hud-med-mounts', 'off', 'light', 'full'], ['medSupplies', 'hud-med-supplies', false, false, true], ['medHousehold', 'hud-med-household', false, false, true],
  ['medHonour', 'hud-med-honour', false, false, true], ['medNews', 'hud-med-news', false, false, true], ['medCharters', 'hud-med-charters', false, false, true],
  ['medFaith', 'hud-med-faith', false, false, true], ['medFaithPersonal', 'hud-med-faith-personal', false, true, true], ['medChurch', 'hud-med-church', false, true, true], ['medWitch', 'hud-med-witch', false, true, true],
  ['medMarriage', 'hud-med-marriage', false, false, true], ['medHumours', 'hud-med-humours', false, false, true], ['medWounds', 'hud-med-wounds', false, false, true], ['medLaw', 'hud-med-law', false, false, true],
];
// Близость уровень трогает, только когда сцены 18+ не выключены.
const ВЗРОСЛЫЕ = new Set(['enableIntimacyExtras', 'enableTempo', 'enableIntimacyCues', 'firstTimeCues', 'enableUnderwear']);
// У этих полей обработчик делает больше, чем сохраняет: им — событие change.
const СОБЫТИЯ_УРОВНЯ = ['hud-trust-pace', 'hud-trust-locks', 'hud-user-chat', 'hud-user-all-fields', 'hud-phone-hand', 'hud-cast-mode'];
const УРОВНИ = ['light', 'normal', 'full'];
const значениеУровня = (с, уровень) => (уровень === 'light' ? с[2] : уровень === 'normal' ? с[3] : (с[4] ?? defaultSettings[с[0]]));
const безВзрослых = (s) => (s.nsfwPrompt ?? defaultSettings.nsfwPrompt) === 'never';
const строкиУровня = (s = settings) => (безВзрослых(s) ? РАЗМЕР_HUD.filter(с => !ВЗРОСЛЫЕ.has(с[0])) : РАЗМЕР_HUD);
/** Пары [ключ, поле, значение] уровня. */
export function наборУровня(уровень, s = settings) { return строкиУровня(s).map(с => [с[0], с[1], значениеУровня(с, уровень)]); }
const совпадает = (а, б) => String(а) === String(б);
const сейчас = (ключ) => (settings[ключ] === undefined ? defaultSettings[ключ] : settings[ключ]);
// Уровень в таблице 23.90.25 (до того, как он запоминался): [ключ, лёгкий, обычный],
// полный — заводские значения. По ней узнаётся уровень тех, кто выбрал его раньше:
// новые строки таблицы не превращают их «Лёгкий» в «Своё».
const УРОВНИ_23_90_25 = [['enablePhone', false, true], ['enableCasket', false, true], ['enableIntercepts', false, false], ['enableOverheard', false, false],
  ['enableMemory', true, true], ['enableGuns', true, true], ['promisesList', true, true], ['enableDeadlines', false, true], ['enableTwists', false, true],
  ['enableInvitations', false, true], ['betsList', false, false], ['consequences', false, true], ['enableUserBlock', true, true], ['enableCompanions', false, true],
  ['enableScars', false, true], ['enableNeglect', false, true], ['enableWeight', false, false], ['enableIllness', true, true], ['enableBodyState', true, true],
  ['enableLife', false, true], ['enableCombat', true, true], ['enableVerbalDuel', false, true], ['enableDiary', false, true], ['enableDreams', false, false],
  ['enableWorld', false, true], ['enableEconomy', false, false], ['enableEvents', false, false], ['enableCity', false, false], ['enableHoroscope', false, false],
  ['meanwhile', false, false], ['factions', 'off', 'off'], ['enableEraHolidays', false, true], ['holidayGen', false, true]];
/** Что ставит уровень — для запоминания: без близости (её ведёт выбор 18+). */
const снимокУровня = (уровень, s = settings) => Object.fromEntries(наборУровня(уровень, s).filter(([к]) => !ВЗРОСЛЫЕ.has(к)).map(([к, , зн]) => [к, зн]));
/**
 * Какой уровень стоит сейчас: light, normal, full или custom — блоки выбраны руками.
 * Сначала — точное совпадение с нынешней таблицей. Потом — выбранный уровень
 * (hudLevel) со снимком того, что он поставил: строки, добавленные в таблицу
 * позже выбора, его не сбивают. Выбор до 23.90.26 — по старой таблице.
 */
export function уровеньСейчас(s = settings) {
  const з = (к) => (s[к] === undefined ? defaultSettings[к] : s[к]);
  const точно = УРОВНИ.find(у => строкиУровня(s).every(с => совпадает(з(с[0]), значениеУровня(с, у))));
  if (точно) return точно;
  const снимок = s.hudLevelSnap && typeof s.hudLevelSnap === 'object' && !Array.isArray(s.hudLevelSnap) ? s.hudLevelSnap : null;
  if (УРОВНИ.includes(s.hudLevel) && снимок) return Object.entries(снимок).every(([к, зн]) => ВЗРОСЛЫЕ.has(к) || совпадает(з(к), зн)) ? s.hudLevel : 'custom';
  if (!s.hudLevel) {
    const старый = УРОВНИ.find(у => УРОВНИ_23_90_25.every(([к, л, о]) => совпадает(з(к), у === 'light' ? л : у === 'normal' ? о : defaultSettings[к])));
    if (старый) return старый;
  }
  return 'custom';
}

// --- 18+, модель, как HUD появляется -------------------------------------------------
export const НАБОРЫ = {
  adult: {
    yes: [['nsfwPrompt', 'hud-nsfw-prompt', 'auto'], ['enableIntimacyExtras', 'hud-enable-intimacy-extras', true], ['enableTempo', 'hud-enable-tempo', true]],
    no: [['nsfwPrompt', 'hud-nsfw-prompt', 'never'], ['enableIntimacyExtras', 'hud-enable-intimacy-extras', false], ['enableTempo', 'hud-enable-tempo', false], ['enableUnderwear', 'hud-enable-underwear', false]],
  },
  model: {
    big: [['hudCompact', 'hud-compact', false], ['hudCompleteCheck', 'hud-complete-check', 'regen']],
    small: [['hudCompact', 'hud-compact', true], ['hudCompleteCheck', 'hud-complete-check', 'warn']],
  },
};
export function выборСейчас(что, s = settings) {
  const з = (к) => (s[к] === undefined ? defaultSettings[к] : s[к]);
  if (что === 'level') return уровеньСейчас(s);
  if (что === 'adult') return з('nsfwPrompt') === 'never' ? 'no' : 'yes';
  if (что === 'model') return з('hudCompact') === true ? 'small' : 'big';
  if (что === 'appear') return з('autoInject') ? 'with' : з('hudSeparate') ? 'after' : 'button';
  return '';
}

// --- Разметка ----------------------------------------------------------------------
const ВАРИАНТЫ = {
  level: [
    ['light', 'Лёгкий', 'Главное для истории: персонажи, их тело и здоровье, память и нити сюжета, бой. Без телефона, мира, быта, дневника, ступеней доверия, цикла и беременности. Для слабых и локальных моделей и для тех, кто бережёт токены.'],
    ['normal', 'Обычный', 'То, чем пользуются чаще всего: к лёгкому добавляются телефон (в средневековье — шкатулка), мир с новостями, быт, дневник, спутники, доверие со ступенями и темпом, цикл и беременность, повороты и споры. Без гороскопа, экономики, афиши, снов, перехватов и редких частей эпохи.'],
    ['full', 'Полный', 'Включено всё: каждый блок и каждая подробность. Самый подробный HUD и самый дорогой — нужна сильная модель с большим контекстом.'],
  ],
  adult: [
    ['yes', 'Да', 'Сцены близости с подробностями: поза, темп, следы на теле. Правила близости уходят модели, только когда сцена идёт.'],
    ['no', 'Нет', 'Ничего о близости: модель не получает этих правил, блоки близости выключены.'],
  ],
  model: [
    ['big', 'Сильная облачная', 'GPT, Claude, Gemini, DeepSeek и похожие: пишут длинный HUD без ошибок. Поля пишутся подробно, а неполный HUD досоздаётся сам.'],
    ['small', 'Слабая или локальная', 'Локальные и небольшие облачные модели: поля пишутся коротко, в пределах размера («Сжатые значения»), а неполный HUD только отмечается предупреждением, без лишних запросов. Лучше вместе с «Лёгким».'],
  ],
  appear: [
    ['with', 'Вместе с ответом', 'Модель пишет HUD в том же ответе, что и историю. Проще всего и без лишних запросов.'],
    ['after', 'Отдельно после ответа', 'После каждого ответа HUD пишется отдельным запросом. Историю может вести одна модель, а HUD — другая, подешевле: её выбирают прямо ниже, в «Какая модель пишет HUD».'],
    ['button', 'Только по кнопке', 'Ответы приходят без HUD, а под каждым — кнопка «➕ Создать HUD». HUD пишется, только когда вы её нажмёте.'],
  ],
};
const ЗАГОЛОВКИ = { level: '📦 Какой HUD', adult: '🔞 Сцены 18+', model: '🤖 Какой у вас ИИ', appear: '🔌 Как появляется HUD' };

function ряд(что) {
  const выбран = выборСейчас(что);
  const кнопки = ВАРИАНТЫ[что].map(([v, имя, пояснение]) =>
    `<button type="button" class="hud-qs-opt" data-qs="${что}" data-v="${v}" title="${escapeHtml(пояснение)}" aria-pressed="${выбран === v}">${escapeHtml(имя)}${что === 'level' ? '<small class="hud-qs-cost" data-qs-cost="' + v + '"></small>' : ''}</button>`).join('')
    + (что === 'level' ? `<span class="hud-qs-opt hud-qs-own" data-qs-own aria-pressed="true"${выбран === 'custom' ? '' : ' hidden'}>${escapeHtml(т('Своё'))}<small class="hud-qs-cost" data-qs-cost="custom"></small></span>` : '');
  return `<div class="hud-qs-row" data-qs-row="${что}"><div class="hud-qs-name">${ЗАГОЛОВКИ[что]}</div>`
    + `<div class="hud-qs-seg" role="group" aria-label="${escapeHtml(ЗАГОЛОВКИ[что].replace(/^\S+\s/, ''))}">${кнопки}</div>`
    + `<div class="hud-qs-note" data-qs-note="${что}">${escapeHtml(пояснениеВыбора(что))}</div></div>`;
}
function пояснениеВыбора(что) {
  const выбран = выборСейчас(что);
  if (что === 'level' && выбран === 'custom') return 'Сейчас — своё: блоки выбраны вручную, в «Что будет в HUD». Нажмите любой вариант, чтобы поставить его набор.';
  return (ВАРИАНТЫ[что].find(в => в[0] === выбран) || [])[2] || '';
}

// --- Какая модель пишет HUD ---------------------------------------------------------
// Профиль подключения для HUD отдельным запросом жил только в «Для опытных →
// Пересоздание HUD», и его не находили. Здесь тот же выбор (settings.regenProfileId,
// список и сохранение — populateRegenProfileSelect в settings-ui.js), сразу под
// «Как появляется HUD», а строка под ним говорит, кто пишет HUD сейчас.
function рядМодели() {
  return `<div class="hud-qs-row hud-qs-model" data-qs-model>
    <label class="hud-qs-name" for="hud-qs-profile">🤖 Какая модель пишет HUD</label>
    <div class="hud-qs-pick">
      <select id="hud-qs-profile" class="hud-qs-select" aria-describedby="hud-qs-profile-note"><option value="">Та же, что пишет историю</option></select>
      <button type="button" class="hud-qs-refresh" data-qs-profile-refresh title="Обновить список профилей" aria-label="Обновить список профилей">🔄</button>
    </div>
    <div class="hud-qs-note" id="hud-qs-profile-note" data-qs-model-note></div>
    <div class="hud-qs-model-act" data-qs-model-act hidden><button type="button" class="hud-qs-go" data-qs="appear" data-v="after" title="HUD пойдёт отдельным запросом после каждого ответа, и писать его будет выбранный профиль">Писать HUD отдельно</button></div>
  </div>`;
}
/** Кто пишет HUD при этом способе появления и выбранном профиле. */
export function пояснениеМодели(как, профиль, естьПрофили) {
  if (!естьПрофили) return 'В Таверне нет сохранённых профилей подключения, поэтому HUD пишет та же модель, что и историю. Чтобы HUD писала другая модель, сохраните её профиль: «Подключение к API» (значок вилки) → Connection Profile → кнопка с плюсом. Потом нажмите 🔄 здесь.';
  if (как === 'with') return профиль
    ? 'Сейчас каждый HUD пишет модель истории, в том же ответе. Выбранный профиль работает только для кнопок 🔄 и ➕. Чтобы он писал каждый HUD, HUD должен идти отдельным запросом.'
    : 'Сейчас HUD пишет та же модель, что и историю, в том же ответе и с теми же рассуждениями. Другая модель для HUD, подешевле или без долгих раздумий, работает, когда HUD идёт отдельным запросом.';
  if (как === 'after') return профиль
    ? 'Каждый HUD пишет выбранный профиль, отдельным запросом после ответа. Историю по-прежнему пишет основная модель.'
    : 'HUD пишет та же модель, что и историю, только вторым запросом. Выберите профиль, чтобы HUD писала другая модель.';
  return профиль
    ? 'По кнопке ➕ HUD пишет выбранный профиль. Историю — основная модель.'
    : 'По кнопке ➕ HUD пишет та же модель, что и историю. Выберите профиль, чтобы HUD писала другая.';
}
/** Строка и кнопка под «Какая модель пишет HUD» — к нынешним настройкам и списку. */
export function обновитьМодель(корень = typeof document !== 'undefined' ? document.getElementById('hud-settings-wrapper') : null) {
  const ряд = корень?.querySelector?.('[data-qs-model]');
  if (!ряд) return;
  const список = ряд.querySelector('#hud-qs-profile');
  const естьПрофили = !!список && [...список.options].some(о => о.value && !о.disabled);
  const как = выборСейчас('appear');
  const заметка = ряд.querySelector('[data-qs-model-note]');
  if (заметка) заметка.textContent = т(пояснениеМодели(как, settings.regenProfileId || '', естьПрофили));
  const кнопка = ряд.querySelector('[data-qs-model-act]');
  if (кнопка) кнопка.hidden = !(естьПрофили && как === 'with');
}

/** Четыре вопроса быстрого старта (мир — в settings-ui.js). */
export function разметкаБыстрогоСтарта() {
  return ряд('level') + ряд('adult') + ряд('model') + ряд('appear');
}
/** Раздел «Кто пишет HUD»: профиль и совет про KoboldCpp. */
export function разметкаМодели() {
  return рядМодели()
    + `<div class="hud-set-note">KoboldCpp или другой Text Completion с кэшем контекста: включите ещё «Быстрее на KoboldCpp». <button type="button" class="hud-qs-go" data-qs-go="hud-cache-stable" title="Показать эту настройку">Показать</button></div>`;
}

/** Поиск и режим «Основные / Все» — над всеми разделами. */
export function разметкаВерха() {
  const вид = settings.settingsView === 'simple' ? 'simple' : 'all';
  return `<div class="hud-set-top" data-guide-skip>
    <input type="search" id="hud-set-search" class="hud-set-search" placeholder="🔍 Найти настройку" aria-label="Найти настройку" autocomplete="off">
    <div class="hud-qs-seg hud-set-view" role="group" aria-label="Какие настройки показывать">
      <button type="button" class="hud-qs-opt" data-view="simple" aria-pressed="${вид === 'simple'}" title="Только то, что нужно для начала: тонкая настройка спрятана. Поиск находит и её.">Основные</button>
      <button type="button" class="hud-qs-opt" data-view="all" aria-pressed="${вид === 'all'}" title="Все настройки HUD, включая тонкую настройку для опытных">Все</button>
    </div>
    <div class="hud-set-found" aria-live="polite"></div>
  </div>
  ${разметкаПомощи()}`;
}

// --- Применение ---------------------------------------------------------------------
// Значение — в настройки и в поле панели, и одно сохранение на весь набор:
// событие на каждое поле значило бы три десятка сохранений подряд, а каждое
// пишет все настройки (с картинками — мегабайты). Поля из «событий» —
// те, чей обработчик делает больше, чем сохраняет (счётчики сжатия, «одно
// из двух»): им — событие change, и сохраняют они сами.
function поставить(пары, основа, { события = [], сохранить = false } = {}) {
  for (const [ключ, id, значение] of пары) {
    const поле = typeof document !== 'undefined' ? document.getElementById(id) : null;
    if (поле && события.includes(id)) {
      const вПоле = поле.type === 'checkbox' ? поле.checked === !!значение : поле.value === String(значение);
      if (вПоле && String(сейчас(ключ)) === String(значение)) continue;
      if (поле.type === 'checkbox') поле.checked = !!значение; else поле.value = String(значение);
      поле.dispatchEvent(new Event('change', { bubbles: true }));
      continue;
    }
    if (поле) { if (поле.type === 'checkbox') поле.checked = !!значение; else поле.value = String(значение); }
    if (String(сейчас(ключ)) !== String(значение)) сохранить = true;
    settings[ключ] = значение;
  }
  if (сохранить) основа?.saveSettings?.();
}

export function применитьВыбор(что, v, основа) {
  if (что === 'level') {
    if (!УРОВНИ.includes(v)) return;
    // Выбор запоминается вместе с тем, что он поставил: одно сохранение на всё.
    const снимок = снимокУровня(v);
    const новый = settings.hudLevel !== v || JSON.stringify(settings.hudLevelSnap || null) !== JSON.stringify(снимок);
    if (новый) { settings.hudLevel = v; settings.hudLevelSnap = снимок; }
    поставить(наборУровня(v), основа, { события: СОБЫТИЯ_УРОВНЯ, сохранить: новый });
  }
  else if (что === 'adult') {
    // «Да» не сбивает «Всегда», если оно уже стоит.
    const пары = НАБОРЫ.adult[v];
    if (!пары) return;
    const уровень = уровеньСейчас();
    поставить(v === 'yes' && сейчас('nsfwPrompt') === 'always' ? пары.filter(п => п[0] !== 'nsfwPrompt') : пары, основа);
    // «Да» при выбранном уровне — близость как в этом уровне («Полный» включает и бельё).
    if (v === 'yes' && УРОВНИ.includes(уровень)) поставить(РАЗМЕР_HUD.filter(с => ВЗРОСЛЫЕ.has(с[0])).map(с => [с[0], с[1], значениеУровня(с, уровень)]), основа);
  } else if (что === 'model') { if (НАБОРЫ.model[v]) поставить(НАБОРЫ.model[v], основа, { события: ['hud-compact'] }); }
  else if (что === 'appear') {
    // Обработчики самих галок держат «одно из двух» и говорят, что выключилось.
    const события = { события: ['hud-auto-inject', 'hud-separate'] };
    if (v === 'with') поставить([['autoInject', 'hud-auto-inject', true]], основа, события);
    else if (v === 'after') поставить([['hudSeparate', 'hud-separate', true], ['autoInject', 'hud-auto-inject', false]], основа, события);
    else if (v === 'button') поставить([['autoInject', 'hud-auto-inject', false], ['hudSeparate', 'hud-separate', false]], основа, события);
  }
}

/**
 * Первый запуск (настроек нет ни в браузере, ни в settings.json): обычный HUD
 * и «Основные». Отметка hudFirstRun: до первой синхронизации эти значения не
 * свои, а заводские — копия с другого устройства, если она есть, их перебьёт
 * (settings-sync.js), а не они её.
 */
export function первыйЗапуск(s = settings) {
  for (const [ключ, , значение] of наборУровня('normal', s)) s[ключ] = значение;
  s.hudLevel = 'normal'; s.hudLevelSnap = снимокУровня('normal', s);
  s.settingsView = 'simple';
  s.hudFirstRun = true;
}

// --- Зависимые настройки ----------------------------------------------------------------
// [зависимое поле, главная галка, сдвигать ли под неё]. Сдвигаются стоящие
// сразу под главной; остальные только бледнеют, пока главная выключена.
export const ЗАВИСИМЫЕ = [
  ['hud-secrets-grid', 'hud-enable-memory', 1], ['hud-secrets-raise', 'hud-enable-memory', 1], ['hud-enable-guns', 'hud-enable-memory', 1],
  ['hud-enable-deadlines', 'hud-enable-guns', 1], ['hud-promises', 'hud-enable-memory', 1],
  ['hud-mis-list', 'hud-enable-memory', 1], ['hud-mis-resolve', 'hud-mis-list', 1],
  ['hud-family-depth', 'hud-enable-familytree', 1],
  ['hud-user-all-fields', 'hud-enable-user', 1],
  ['hud-cycle-libido', 'hud-enable-menstruation', 1],
  ['hud-preg-serious', 'hud-enable-pregnancy', 1], ['hud-preg-reveal', 'hud-enable-pregnancy', 1], ['hud-enable-exams', 'hud-enable-pregnancy', 1],
  ['hud-enable-threat', 'hud-enable-pregnancy', 1], ['hud-enable-loss', 'hud-enable-pregnancy', 1],
  ['hud-baby-years', 'hud-enable-babies', 1], ['hud-babies-open', 'hud-enable-babies', 1], ['hud-baby-facts', 'hud-enable-babies', 1],
  ['hud-life-to-model', 'hud-enable-life', 1], ['hud-sleep-norm', 'hud-enable-life', 1], ['hud-consistency-check', 'hud-enable-life', 0],
  ['hud-combat-prompt', 'hud-enable-combat', 1],
  // Телефон выключен — его настройки приглушены (экраны — рядом, ЗАВИСИМЫЕ_РЯДЫ).
  ...['hud-phone-owner', 'hud-phone-away', 'hud-phone-turns', 'hud-phone-st-link', 'hud-phone-float', 'hud-phone-chat-avatars', 'hud-user-chat', 'hud-home-cutoffs', 'hud-photo-drawer', 'hud-photo-outfit'].map(id => [id, 'hud-enable-phone', 0]),
  ['hud-enable-economy', 'hud-enable-world', 1], ['hud-enable-events', 'hud-enable-world', 1], ['hud-factions', 'hud-enable-world', 1],
  ['hud-enable-city', 'hud-enable-world', 1], ['hud-enable-horoscope', 'hud-enable-world', 1],
  ['hud-holiday-reminder', 'hud-holiday-gen', 1],
  ['hud-casket-turns', 'hud-enable-casket', 0], ['hud-carry-turns', 'hud-carry-over', 1],
  // Зависимые, которые раньше не бледнели без своей главной (проверка настроек 2026-11-30).
  ['hud-away-fill', 'hud-away-short', 0], ['hud-knowledge-line', 'hud-enable-memory', 1],
  ['hud-enable-fairs', 'hud-med-almanac', 0], ['hud-med-fast-note', 'hud-med-almanac', 1], ['hud-place-lore-note', 'hud-place-lore', 1],
  ['hud-med-faith-personal', 'hud-med-faith', 1], ['hud-med-oaths', 'hud-promises', 0],
  ['hud-cues-player', 'hud-enable-cues', 1], ['hud-notice-dice-user', 'hud-notice-dice', 1], ['hud-scar-heal', 'hud-enable-scars', 1], ['hud-first-pain', 'hud-first-time', 1],
  ['hud-med-humours', 'hud-enable-illness', 0], ['hud-med-wounds', 'hud-enable-illness', 0], ['hud-powers-backlash', 'hud-enable-illness', 0],
  ['hud-powers-mana', 'hud-enable-bodystate', 0], ['hud-med-mounts', 'hud-enable-companions', 0],
  ['hud-date-prep', 'hud-enable-invites', 0],
  ['hud-trust-permit', 'hud-trust-locks', 0], ['hud-trust-mode', 'hud-trust-pace', 0], ['hud-trust-cold', 'hud-trust-pace', 0],
  ...['hud-enable-intimacy-extras', 'hud-enable-intimacy-cues', 'hud-first-time', 'hud-enable-tempo', 'hud-enable-underwear', 'hud-cues-offscene'].map(id => [id, 'hud-nsfw-prompt', 0]),
  ['hud-virtualize', 'hud-performance-mode', 1],
  ['hud-music-source', 'hud-music-player', 1], ['hud-music-search-ne', 'hud-music-verify', 1], ['hud-music-search-qq', 'hud-music-verify', 1],
  ...['hud-music-auto', 'hud-music-profile', 'hud-music-timeout', 'hud-music-tokens', 'hud-music-medieval', 'hud-music-style', 'hud-music-player', 'hud-music-verify', 'hud-music-line'].map(id => [id, 'hud-music-enable', 0]),
  ...['hud-ask-messages', 'hud-ask-hidden', 'hud-ask-swipes', 'hud-ask-hud', 'hud-ask-note', 'hud-ask-card', 'hud-ask-persona', 'hud-ask-lore-keys', 'hud-ask-lore-active', 'hud-ask-lore-fine', 'hud-ask-profile', 'hud-ask-tokens', 'hud-ask-keep-sessions', 'hud-ask-keep-questions', 'hud-ask-wait', 'hud-ask-read-old', 'hud-ask-edit-hud', 'hud-ask-edit-messages', 'hud-ask-settings', 'hud-ask-huds', 'hud-ask-lore', 'hud-ask-memory-write', 'hud-ask-memory', 'hud-ask-stream', 'hud-assistant-float'].map(id => [id, 'hud-enable-assistant', 0]),
];
// --- Несовместимые настройки ---------------------------------------------------------
// Вместе они ломают друг друга. Включить вторую, пока стоит первая, нельзя:
// поле возвращается как было, а под ним — почему и что сделать.
const стоит = (поле, знач) => !!поле && (typeof знач === 'function' ? знач(поле) : поле.type === 'checkbox' ? поле.checked === знач : поле.value === String(знач));
export const КОНФЛИКТЫ = [
  { а: 'hud-phone-owner', аЗнач: 'both', б: 'hud-phone-away', бЗнач: 'both',
    текстА: '«Чей телефон: вашего и персонажа» нельзя выбрать, пока для сцены без персонажа выбрано «оба»: телефонов в HUD стало бы три. Выберите что-то одно.',
    текстБ: '«Оба» нельзя выбрать, пока в «Чей телефон» стоит «вашего и персонажа»: телефонов в HUD стало бы три. Выберите что-то одно.',
    текстВместе: 'Сейчас стоят вместе «Чей телефон: вашего и персонажа» и «оба» для сцены без персонажа — так не работает: телефонов в HUD стало бы три. Выберите что-то одно.' },
];
function показатьЗапрет(поле, текст, надолго = false) {
  const место = местоПоля(поле);
  if (!место) return;
  место.parentElement?.querySelectorAll(':scope > .hud-set-warn').forEach(у => у.remove());
  const у = document.createElement('div');
  у.className = 'hud-set-hint hud-set-warn';
  у.setAttribute('role', 'alert');
  у.textContent = т(текст);
  место.after(у);
  // Конфликт с прошлых версий висит, пока его не исправят; запрет на нажатие — недолго.
  if (надолго) у.dataset.conflict = '1'; else setTimeout(() => у.remove(), 9000);
}
const значение = (поле) => (поле.type === 'checkbox' ? поле.checked : поле.value);
function вернуть(поле, было) { if (поле.type === 'checkbox') поле.checked = !!было; else поле.value = было; }
export function следитьЗаКонфликтами(корень) {
  const прежнее = new WeakMap();
  const запомнить = (поле) => прежнее.set(поле, значение(поле));
  for (const к of КОНФЛИКТЫ) for (const id of [к.а, к.б]) { const п = корень.querySelector('#' + id); if (п) запомнить(п); }
  // Раньше, чем обработчик самого поля: он не должен успеть сохранить.
  корень.addEventListener('change', (ev) => {
    const поле = ev.target;
    for (const к of КОНФЛИКТЫ) {
      const этоА = поле.id === к.а, этоБ = поле.id === к.б;
      if (!этоА && !этоБ) continue;
      const другое = корень.querySelector('#' + (этоА ? к.б : к.а));
      if (стоит(поле, этоА ? к.аЗнач : к.бЗнач) && стоит(другое, этоА ? к.бЗнач : к.аЗнач)) {
        ev.stopImmediatePropagation();
        if (прежнее.has(поле)) вернуть(поле, прежнее.get(поле));
        показатьЗапрет(поле, этоА ? к.текстА : к.текстБ);
        return;
      }
    }
  }, true);
  корень.addEventListener('change', (ev) => {
    const к = ev.target.id && КОНФЛИКТЫ.find(к => к.а === ev.target.id || к.б === ev.target.id);
    if (!к) return;
    запомнить(ev.target);
    // Пару развели — висящее с загрузки пояснение больше не нужно.
    const а = корень.querySelector('#' + к.а), б = корень.querySelector('#' + к.б);
    if (!(стоит(а, к.аЗнач) && стоит(б, к.бЗнач))) for (const п of [а, б]) местоПоля(п)?.parentElement?.querySelectorAll(':scope > .hud-set-warn[data-conflict]').forEach(у => у.remove());
  });
  // Сохранённые раньше настройки уже могут стоять вместе — сказать сразу.
  for (const к of КОНФЛИКТЫ) {
    const а = корень.querySelector('#' + к.а), б = корень.querySelector('#' + к.б);
    if (стоит(а, к.аЗнач) && стоит(б, к.бЗнач)) показатьЗапрет(б, к.текстВместе, true);
  }
}
// --- Предупреждения: можно, но стоит знать ------------------------------------------------
// Без сводок (галкой «убирать совсем» или пустым выбором полей) и с нулём HUD
// целиком модель не видит ни одного прошлого HUD. Так бывает нарочно (память —
// в MemoryBooks, токены дороже), поэтому не запрет: пояснение под числом.
const ПРЕДУПРЕЖДЕНИЯ = [
  { у: 'hud-keep-count', когда: (s) => (Number(s.hudsToKeep ?? defaultSettings.hudsToKeep) || 0) === 0 && (s.hudSummaryCut === true || выборСводки(s).size === 0),
    текст: 'Модель не увидит ни одного прошлого HUD: сводок нет, а целиком — 0. Одежду, доверие и списки она будет брать только из текста истории. Если так и задумано — всё в порядке.' },
];
function сверитьПредупреждения(корень) {
  for (const п of ПРЕДУПРЕЖДЕНИЯ) {
    const место = местоПоля(корень.querySelector('#' + п.у));
    if (!место) continue;
    const было = место.parentElement?.querySelector(':scope > .hud-set-soft');
    const надо = п.когда(settings);
    if (!надо) { было?.remove(); continue; }
    if (было) continue;
    const у = document.createElement('div');
    у.className = 'hud-set-hint hud-set-soft';
    у.setAttribute('role', 'status');
    у.textContent = т(п.текст);
    место.after(у);
  }
}
function следитьЗаПредупреждениями(корень) {
  сверитьПредупреждения(корень);
  // Выбор полей сводки меняется и кнопками — сверяем после любого действия.
  let таймер = 0;
  const позже = () => { clearTimeout(таймер); таймер = setTimeout(() => сверитьПредупреждения(корень), 50); };
  корень.addEventListener('change', позже);
  корень.addEventListener('click', позже);
}

// Бледный пункт не нажимается: по нажатию — что включить, чтобы заработал.
function подсказыватьЗависимые(корень) {
  корень.addEventListener('click', (ev) => {
    if (ev.target.closest('.hud-set-q, .hud-set-hint')) return;
    for (const место of корень.querySelectorAll('.hud-set-dep-off')) {
      const р = место.getBoundingClientRect();
      if (!р.width || ev.clientX < р.left || ev.clientX > р.right || ev.clientY < р.top || ev.clientY > р.bottom) continue;
      const главная = корень.querySelector('#' + место.dataset.depOn);
      const имя = (главная?.closest('label')?.textContent || '').replace(/\?\s*$/, '').replace(/:\s*$/, '').trim().replace(/\s+/g, ' ').slice(0, 80);
      if (!имя) return;
      const у = место.parentElement?.querySelector(':scope > .hud-set-warn');
      if (у) у.remove();
      const н = document.createElement('div');
      н.className = 'hud-set-hint hud-set-warn';
      н.setAttribute('role', 'status');
      н.textContent = т('Сейчас не действует — сначала включите:') + ' ' + имя;
      место.after(н); setTimeout(() => н.remove(), 6000);
      return;
    }
  });
}

// Что занимает зависимое поле в панели: его строка или ряд чипов.
const местоПоля = (поле) => поле && (поле.closest('.hud-set-apps') || поле.closest('label') || поле);
const ВЫКЛ_В_СПИСКЕ = ['never', 'off', 'no', 'none', ''];
const включена = (поле) => !!поле && (поле.tagName === 'SELECT' ? !ВЫКЛ_В_СПИСКЕ.includes(поле.value) : поле.checked) && !поле.closest('.hud-set-dep-off');

export function обновитьЗависимые(корень) {
  if (!корень) return;
  // Порядок важен: главная, сама зависимая (дети детей) — проходим, пока меняется.
  for (let круг = 0; круг < 3; круг++) {
    let изменилось = false;
    for (const [id, главнаяId] of ЗАВИСИМЫЕ) {
      const место = местоПоля(корень.querySelector('#' + id)), главная = корень.querySelector('#' + главнаяId);
      if (!место || !главная) continue;
      const выкл = !включена(главная);
      if (место.classList.contains('hud-set-dep-off') !== выкл) { место.classList.toggle('hud-set-dep-off', выкл); изменилось = true; }
    }
    if (!изменилось) break;
  }
}
function разметитьЗависимые(корень) {
  for (const [id, главнаяId, сдвиг] of ЗАВИСИМЫЕ) {
    const место = местоПоля(корень.querySelector('#' + id));
    if (!место) continue;
    if (сдвиг) место.classList.add('hud-set-dep');
    // Ряд чипов за главной галкой (экраны телефона, ходы назад) — вместе с ней.
    место.dataset.depOn = главнаяId;
  }
  // Экраны телефона и шкатулки — за своей галкой.
  for (const [главнаяId, ключ] of [['hud-enable-phone', 'phoneAppMessages'], ['hud-enable-casket', 'castAppLetters']]) {
    const ряд = корень.querySelector(`[data-phone-app-key="${ключ}"]`)?.closest('.hud-set-apps');
    if (ряд) { ряд.classList.add('hud-set-dep'); ЗАВИСИМЫЕ_РЯДЫ.set(ряд, главнаяId); }
  }
}
const ЗАВИСИМЫЕ_РЯДЫ = new Map();
function обновитьРяды(корень) {
  for (const [ряд, главнаяId] of ЗАВИСИМЫЕ_РЯДЫ) {
    if (!ряд.isConnected) { ЗАВИСИМЫЕ_РЯДЫ.delete(ряд); continue; }
    ряд.classList.toggle('hud-set-dep-off', !включена(корень.querySelector('#' + главнаяId)));
  }
}

// --- Тонкая настройка: спрятана в «Основных» ---------------------------------------------------
export const ТОНКИЕ = ['hud-secrets-grid', 'hud-secrets-raise', 'hud-family-depth', 'hud-enable-invites', 'hud-enable-deadlines', 'hud-cycle-libido',
  'hud-preg-serious', 'hud-preg-reveal', 'hud-enable-exams', 'hud-enable-threat', 'hud-enable-loss', 'hud-baby-years', 'hud-babies-open', 'hud-baby-facts',
  'hud-life-to-model', 'hud-sleep-norm', 'hud-enable-rest', 'hud-enable-sceneclock', 'hud-combat-prompt',
  'hud-holiday-reminder', 'hud-holiday-prep', 'hud-powers-body', 'hud-knowledge-line', 'hud-user-all-fields',
  'hud-table-lang-values', 'hud-wind-unit', 'hud-chat-translation', 'hud-summary-cards', 'hud-memory-max-height', 'hud-tab-max-height', 'hud-phone-height', 'hud-phone-height-narrow',
  'hud-enable-attn', 'hud-enable-hints', 'hud-music-profile', 'hud-music-timeout', 'hud-music-medieval', 'hud-music-style',
  'hud-music-verify', 'hud-music-search-ne', 'hud-music-search-qq', 'hud-music-line',
  // «Если HUD не появляется»: в «Основных» от неё видны поля «Токенов на ответ» — к ним отправляют сообщения об обрыве.
  'hud-appear', 'hud-regen-timeout', 'hud-regen-reasoning', 'hud-regen-context', 'hud-regen-profile'];
function разметитьТонкие(корень) {
  for (const id of ТОНКИЕ) местоПоля(корень.querySelector('#' + id))?.classList.add('hud-set-adv');
  корень.querySelector('.hud-set-lang-file')?.classList.add('hud-set-adv');
  корень.querySelector('#hud-fine')?.classList.add('hud-set-adv');
}

// --- Пояснения по нажатию -------------------------------------------------------------------
function разметитьПояснения(корень) {
  for (const пункт of корень.querySelectorAll('label.hud-set-check[title], div.hud-set-check[title]')) {
    if (пункт.querySelector(':scope > .hud-set-q')) continue;
    пункт.classList.add('hud-set-hasq');
    // Строка выбора языка не переводится (data-i18n-skip): подпись кнопки сразу на двух языках.
    const подпись = пункт.closest('[data-i18n-skip]') ? 'Что это / What is this' : 'Что это';
    пункт.insertAdjacentHTML('beforeend', `<button type="button" class="hud-set-q" aria-expanded="false" aria-label="${подпись}" title="${подпись}">?</button>`);
  }
}
let номерПояснения = 0;
function переключитьПояснение(кнопка) {
  const пункт = кнопка.closest('.hud-set-check');
  if (!пункт) return;
  const id = кнопка.getAttribute('aria-controls');
  let текст = id && document.getElementById(id);
  if (!текст || !текст.classList.contains('hud-set-explanation')) {
    текст = document.createElement('div');
    текст.className = 'hud-set-hint hud-set-explanation';
    текст.id = 'hud-set-explanation-' + ++номерПояснения;
    кнопка.setAttribute('aria-controls', текст.id);
    текст.hidden = true;
    // «Подробнее» (settings-friendly.js): остаток пояснения или ответы на три
    // вопроса. Иначе — пояснение из title: так оно уже на языке интерфейса.
    if (!заполнитьПодробно(кнопка, текст)) текст.textContent = пункт.getAttribute('title') || '';
    if (пункт.classList.contains('hud-set-dep')) текст.classList.add('hud-set-dep');
  }
  if (пункт.nextElementSibling !== текст) пункт.after(текст);
  текст.hidden = !текст.hidden;
  кнопка.setAttribute('aria-expanded', String(!текст.hidden));
  кнопка.classList.toggle('is-open', !текст.hidden);
  подписатьПодробно(кнопка, !текст.hidden);
}

// --- Поиск ------------------------------------------------------------------------------------
const ПУНКТЫ = 'label.hud-set-check, div.hud-set-check, .hud-set-apps > label, .hud-set-apps > button, .hud-qs-row, .hud-set-tools > button, #hud-ava-add';
const норм = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');
// Окончание длинного слова не важно: «копия чата» находит «копию чата».
const безОкончания = (с) => (с.length >= 5 ? с.replace(/[аяоеёиыуюйь]+$/u, '') : с);
// Тот же каталог, что и у ассистента. Дополнительные совпадения — ссылки,
// а не копии полей: при переходе раскрывается настоящая настройка.
const переходы = new WeakMap();
async function ещёСовпадения(корень, слова, список, итог, найдено) {
  const связь = переходы.get(корень);
  if (!связь) return;
  const [кат, деревья] = await Promise.all([import('./assistant-settings.js?v=23.91.43-species.1'), import('./settings-deep.js?v=23.91.43-species.1')]);
  if (!список.isConnected) return;
  деревья.собратьДеревья();
  const элементы = new Map();
  const поля = кат.изПанели(корень, элементы);
  // Сохраняем разметку лишь на время одного поиска, чтобы изменения
  // настроек и языка сразу учитывались при следующем запросе.
  if (связь.разметкаВида) поля.push(...кат.изКастомизации(await связь.разметкаВида()));
  if (!список.isConnected) return;
  const fragment = document.createDocumentFragment();
  for (const н of поля) {
    const поле = элементы.get(н.id);
    if (поле?.closest('.hud-set-hit') && !поле.closest('[hidden]')) continue;
    const местное = поле?.matches('.hud-ava-names,.hud-tst-set-name') ? поле.value : '';
    const имя = норм([н.подпись, местное].join(' '));
    const текст = норм([имя, ...н.раздел, н.пояснение, н.id, ...н.варианты.map(v => v[1]), поле?.getAttribute('placeholder'), поле?.getAttribute('title')].join(' '));
    if (!слова.every(с => текст.includes(с))) continue;
    const к = document.createElement('button');
    к.type = 'button';
    к.className = 'hud-search-link';
    к.textContent = [...н.раздел, н.подпись, местное].filter(Boolean).join(' › ');
    if (н.скрыто) к.textContent += ' · ' + т('Зависит от выбранного режима');
    к.onclick = () => связь.показатьНастройку(н);
    if (слова.every(с => имя.includes(с))) fragment.prepend(к);
    else fragment.append(к);
  }
  const count = fragment.childElementCount;
  if (count) {
    список.append(fragment);
    итог.textContent = т('Найдено') + ': ' + (найдено + count);
  }
}
function искать(корень, запрос) {
  корень.querySelector('[data-search-results]')?.remove();
  const слова = норм(запрос).trim().split(' ').filter(Boolean).map(безОкончания);
  const группы = [...корень.querySelectorAll('details.hud-set-group')];
  // Мелкие складки внутри пунктов («Своя частота»): найденное в них тоже должно быть видно.
  const складки = [...корень.querySelectorAll('details:not(.hud-set-group)')];
  const итог = корень.querySelector('.hud-set-found');
  if (!слова.length) {
    корень.classList.remove('hud-set-searching');
    корень.querySelectorAll('.hud-set-miss, .hud-set-hit').forEach(э => э.classList.remove('hud-set-miss', 'hud-set-hit'));
    [...группы, ...складки].forEach(д => { if (д.dataset.wasOpen !== undefined) { д.open = д.dataset.wasOpen === '1'; delete д.dataset.wasOpen; } });
    if (итог) итог.textContent = '';
    return;
  }
  if (!корень.classList.contains('hud-set-searching')) [...группы, ...складки].forEach(д => { д.dataset.wasOpen = д.open ? '1' : '0'; });
  корень.classList.add('hud-set-searching');
  let найдено = 0;
  // Жалоба («дорого», «тормозит», «забывает») находит и настройки, которые её лечат.
  const жалоба = повод(запрос);
  const пунктПоля = (п) => п && (п.matches(ПУНКТЫ) ? п : п.closest(ПУНКТЫ));
  const лечат = new Set((жалоба?.ids || []).map(id => пунктПоля(корень.querySelector('#' + id))).filter(Boolean));
  // Раздел нашёлся по названию («праздники») — внутри него видно всё, а не пустота.
  const разделы = new Set([...корень.querySelectorAll('.hud-set-sec')].filter(р => { const имя = норм(р.querySelector(':scope > summary > .hud-set-sec-name')?.textContent); return слова.every(с => имя.includes(с)); }));
  for (const пункт of корень.querySelectorAll(ПУНКТЫ)) {
    // Скрытое (старые галки под списком, ряды чужого режима) не находится и не считается.
    if (пункт.closest('.hud-set-top') || пункт.closest('[hidden]')) { пункт.classList.remove('hud-set-hit'); пункт.classList.add('hud-set-miss'); continue; }
    const текст = норм(пункт.textContent + ' ' + (пункт.getAttribute('title') || '') + ' ' + [...пункт.querySelectorAll('option')].map(о => о.textContent).join(' '));
    const есть = слова.every(с => текст.includes(с)) || лечат.has(пункт) || (разделы.size > 0 && разделы.has(пункт.closest('.hud-set-sec')));
    пункт.classList.toggle('hud-set-hit', есть);
    пункт.classList.toggle('hud-set-miss', !есть);
    if (есть) найдено++;
  }
  // Группа видна и раскрыта, если в ней что-то нашлось; изнутри наружу.
  for (const д of группы.reverse()) {
    const есть = !!д.querySelector('.hud-set-hit') || норм(д.querySelector(':scope > summary')?.textContent).includes(слова.join(' '));
    д.classList.toggle('hud-set-miss', !есть);
    if (есть) д.open = true;
  }
  for (const д of складки) if (д.querySelector('.hud-set-hit')) д.open = true;
  if (итог) итог.textContent = жалоба && лечат.size
    ? `«${запрос.trim()}» — ${т('это ' + жалоба.про)}. ${т('Вот что поможет')}: ${найдено}`
    : найдено ? т('Найдено') + ': ' + найдено : т('Ничего не нашлось');
  if (итог && переходы.has(корень)) {
    const список = document.createElement('div');
    список.dataset.searchResults = '';
    корень.querySelector('.hud-set-top').after(список);
    ещёСовпадения(корень, слова, список, итог, найдено).catch(e => console.warn('[HUD] Поиск настроек', e));
  }
}

// --- Цена блоков в токенах ---------------------------------------------------------------------
// Ключ раздела → галка. Цена — сколько токенов блок добавляет к инструкции
// HUD; близость и бой считаются так, будто сцена идёт.
const ЦЕНА_ПОЛЕЙ = { enablePhone: 'hud-enable-phone', enableMemory: 'hud-enable-memory', enableWorld: 'hud-enable-world', enableLife: 'hud-enable-life',
  enableDiary: 'hud-enable-diary', enableDreams: 'hud-enable-dreams', enableIntercepts: 'hud-enable-intercepts', enableOverheard: 'hud-enable-overheard',
  enableCasket: 'hud-enable-casket', enableUserBlock: 'hud-enable-user', enablePregnancy: 'hud-enable-pregnancy', enableBabies: 'hud-enable-babies',
  enableIllness: 'hud-enable-illness', enableCompanions: 'hud-enable-companions', enableMenstruation: 'hud-enable-menstruation', enableUnderwear: 'hud-enable-underwear',
  enableIntimacyExtras: 'hud-enable-intimacy-extras', enableVerbalDuel: 'hud-enable-duel', enableHoroscope: 'hud-enable-horoscope', enableEconomy: 'hud-enable-economy',
  enableEvents: 'hud-enable-events', enableCity: 'hud-enable-city', enableGuns: 'hud-enable-guns', enableBodyState: 'hud-enable-bodystate', enableTwists: 'hud-enable-twists',
  enableCombat: 'hud-enable-combat', enableFamilyTree: 'hud-enable-familytree', betsList: 'hud-bets', consequences: 'hud-consequences' };
/**
 * Цены: { блоки: {ключ: токены}, уровни: {light, normal, full} }. собрать(опции)
 * — buildDynamicPrompt. Настройки меняются на время подсчёта и возвращаются.
 */
// Каждый шаг — целиком в одном такте: настройки подменяются, инструкция
// собирается, и настройки возвращаются, прежде чем отдать управление. Между
// шагами никто не увидит (и не сохранит) подменённых значений.
function шагиЦен(собрать, токены) {
  const ключи = [...new Set(['hudAutoSections', ...Object.keys(ЦЕНА_ПОЛЕЙ), ...РАЗМЕР_HUD.map(с => с[0])])];
  const вернуть = (было) => { for (const к of ключи) { if (было[к] === undefined) delete settings[к]; else settings[к] = было[к]; } };
  const подменить = (шаг) => () => { const было = Object.fromEntries(ключи.map(к => [к, settings[к]])); try { шаг(); } finally { вернуть(было); } };
  const блоки = {}, уровни = {};
  const шаги = Object.keys(ЦЕНА_ПОЛЕЙ).map(ключ => подменить(() => {
    // Цена блока — за ход, где он нужен целиком (auto-sections.js).
    settings.hudAutoSections = false;
    settings[ключ] = true; const с = токены(собрать({ nsfw: true, бой: true }));
    settings[ключ] = false; const без = токены(собрать({ nsfw: true, бой: true }));
    блоки[ключ] = Math.max(0, с - без);
  })).concat(УРОВНИ.map(у => подменить(() => {
    for (const [ключ, , значение] of наборУровня(у)) settings[ключ] = значение;
    уровни[у] = токены(собрать({ nsfw: false, бой: false }));
  })));
  return { шаги, итог: { блоки, уровни } };
}
export function посчитатьЦены(собрать, токены = оценкаТокенов) {
  const { шаги, итог } = шагиЦен(собрать, токены);
  for (const шаг of шаги) шаг();
  return итог;
}
/** То же по шагу за раз, с передышкой между шагами: панель не замирает. */
export async function посчитатьЦеныПостепенно(собрать, токены = оценкаТокенов, передышка = () => new Promise(r => setTimeout(r, 0))) {
  const { шаги, итог } = шагиЦен(собрать, токены);
  for (const шаг of шаги) { шаг(); await передышка(); }
  return итог;
}
// Своё: одна сборка инструкции с нынешними настройками, не чаще раза в полсекунды.
let собратьСвоё = null, таймерСвоего = 0;
function ценаСвоего(корень) {
  if (!собратьСвоё) return;
  clearTimeout(таймерСвоего);
  таймерСвоего = setTimeout(() => {
    const метка = корень.querySelector('[data-qs-cost="custom"]');
    if (!метка || метка.closest('[hidden]')) return;
    try { метка.textContent = '≈' + коротко(оценкаТокенов(собратьСвоё({ nsfw: false, бой: false }))); } catch (e) { console.warn('[TavernOS HUD] цена своего', e); }
  }, 500);
}
function показатьЦены(корень, цены) {
  for (const [ключ, id] of Object.entries(ЦЕНА_ПОЛЕЙ)) {
    if (!id || !(ключ in цены.блоки)) continue;
    const пункт = корень.querySelector('#' + id)?.closest('label');
    if (!пункт) continue;
    let метка = пункт.querySelector(':scope > .hud-set-cost');
    // Ноль — блок в этом мире не работает (шкатулка в современности): без метки.
    if (!(цены.блоки[ключ] > 0)) { метка?.remove(); continue; }
    if (!метка) {
      метка = document.createElement('span');
      метка.className = 'hud-set-cost';
      // Точки — сразу за названием, на одной строке с ним.
      const имя = пункт.querySelector(':scope > span:not([class])');
      const после = пункт.querySelector(':scope > .hud-set-line, :scope > .hud-set-q');
      if (имя) имя.after(метка); else if (после) после.before(метка); else пункт.append(метка);
    }
    // Цена точками ●●○ (settings-friendly.js), число — в подписи.
    метка.innerHTML = точки(цены.блоки[ключ]);
  }
  показатьЦеныДружелюбия(цены);
  for (const у of УРОВНИ) {
    const метка = корень.querySelector(`[data-qs-cost="${у}"]`);
    if (метка && Number.isFinite(цены.уровни[у])) метка.textContent = '≈' + коротко(цены.уровни[у]);
  }
}

// --- Показать настройку ------------------------------------------------------------------------
export function показатьНастройку(корень, id) {
  const поле = typeof id === 'string' ? корень.querySelector('#' + CSS.escape(id)) : id;
  const поиск = корень.querySelector('#hud-set-search');
  if (поиск?.value) { поиск.value = ''; искать(корень, ''); }
  if (!поле) return;
  корень.open = true;
  for (let д = поле.closest('details'); д; д = д.parentElement?.closest('details')) { д.open = true; д.classList.add('hud-set-reveal'); }
  let место = местоПоля(поле);
  // Не переключаем эпоху, режим и прочие зависимости за игрока.
  if (поле.closest('[hidden]')) {
    const скрыто = поле.closest('[hidden]');
    const зависимость = скрыто.matches('.hud-era-block') ? '#hud-era' :
      скрыто.matches('.hud-era-magic,.hud-era-powers') ? '#hud-era-magic' :
      скрыто.id.includes('phone-float') ? '#hud-phone-float' :
      скрыто.id.includes('sidebar') ? '#hud-sidebar' :
      скрыто.id.includes('music-lang') ? '#hud-music-lang' :
      скрыто.id.includes('cast-extra') ? '#hud-cast-mode' : '';
    const цель = зависимость && корень.querySelector(зависимость);
    if (цель && !цель.closest('[hidden]')) return показатьНастройку(корень, цель);
    while (место.closest('[hidden]')) место = место.closest('[hidden]').parentElement;
    место = место.closest('details')?.querySelector('summary') || место;
  }
  // Тонким может быть не сам пункт, а его строка: в «Основных» показать и её.
  for (let т = место.closest('.hud-set-adv'); т; т = т.parentElement?.closest('.hud-set-adv')) т.classList.add('hud-set-reveal');
  место.classList.add('hud-set-reveal', 'hud-set-flash');
  setTimeout(() => место.classList.remove('hud-set-flash'), 1600);
  место.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

// --- Подключение -------------------------------------------------------------------------------
function обновитьВыборы(корень) {
  for (const ряд of корень.querySelectorAll('[data-qs-row]')) {
    const что = ряд.dataset.qsRow, выбран = выборСейчас(что);
    const своё = ряд.querySelector('[data-qs-own]');
    if (своё) { своё.hidden = выбран !== 'custom'; if (выбран === 'custom') ценаСвоего(корень); }
    ряд.querySelectorAll('[data-qs]').forEach(к => к.setAttribute('aria-pressed', String(к.dataset.v === выбран)));
    const заметка = ряд.querySelector('[data-qs-note]');
    if (заметка) заметка.textContent = т(пояснениеВыбора(что));
  }
  обновитьМодель(корень);
}
function поставитьВид(корень, вид) {
  корень.classList.toggle('hud-set-simple', вид === 'simple');
  корень.querySelectorAll('[data-view]').forEach(к => к.setAttribute('aria-pressed', String(к.dataset.view === вид)));
}

/** Всё поверх собранной панели: пояснения, поиск, режим, зависимые, цены. */
export function подключитьЛёгкость(корень, основа) {
  if (!корень || корень.dataset.easy) return;
  корень.dataset.easy = '1';
  if (основа?.показатьНастройку) переходы.set(корень, основа);
  разметитьПояснения(корень);
  // Строки «что вы увидите», точки, плитки, «Что-то не так?», словарик (settings-friendly.js).
  // Уровень из «Что-то не так?» ставится как из быстрого старта и отменяется снимком.
  const обновитьВсё = () => { обновитьВыборы(корень); обновитьЗависимые(корень); обновитьРяды(корень); основа?.перерисоватьКарточкиЧата?.({ сохранитьВид: true }); };
  подключитьДружелюбие(корень, основа, {
    показать: (id) => показатьНастройку(корень, id),
    уровень: () => уровеньСейчас(),
    применитьУровень: (v) => { применитьВыбор('level', v, основа); обновитьВсё(); },
    снимок: () => ({ значения: Object.fromEntries(РАЗМЕР_HUD.map(с => [с[0], сейчас(с[0])])), hudLevel: settings.hudLevel, hudLevelSnap: settings.hudLevelSnap }),
    вернуть: (сн) => {
      if (сн.hudLevel === undefined) delete settings.hudLevel; else settings.hudLevel = сн.hudLevel;
      if (сн.hudLevelSnap === undefined) delete settings.hudLevelSnap; else settings.hudLevelSnap = сн.hudLevelSnap;
      поставить(РАЗМЕР_HUD.map(с => [с[0], с[1], сн.значения[с[0]]]), основа, { события: СОБЫТИЯ_УРОВНЯ, сохранить: true });
      обновитьВсё();
    },
    итог: () => (собратьСвоё ? оценкаТокенов(собратьСвоё({ nsfw: false, бой: false })) : 0),
    ценаПолей: ЦЕНА_ПОЛЕЙ,
  });
  разметитьТонкие(корень);
  разметитьЗависимые(корень);
  обновитьЗависимые(корень); обновитьРяды(корень);
  следитьЗаКонфликтами(корень); следитьЗаПредупреждениями(корень); подсказыватьЗависимые(корень);
  поставитьВид(корень, settings.settingsView === 'simple' ? 'simple' : 'all');

  корень.addEventListener('click', (e) => {
    const вопрос = e.target.closest('.hud-set-q');
    if (вопрос) { e.preventDefault(); e.stopPropagation(); переключитьПояснение(вопрос); return; }
    const выбор = e.target.closest('[data-qs]');
    if (выбор) {
      e.preventDefault();
      применитьВыбор(выбор.dataset.qs, выбор.dataset.v, основа);
      обновитьВыборы(корень); обновитьЗависимые(корень); обновитьРяды(корень); обновитьДружелюбие();
      if (выбор.dataset.qs === 'level') основа?.перерисоватьКарточкиЧата?.({ сохранитьВид: true });
      return;
    }
    const вид = e.target.closest('[data-view]');
    if (вид) { e.preventDefault(); settings.settingsView = вид.dataset.view; основа?.saveSettings?.(); поставитьВид(корень, settings.settingsView); return; }
    const куда = e.target.closest('[data-qs-go]');
    if (куда) { e.preventDefault(); показатьНастройку(корень, куда.dataset.qsGo); }
  }, true);
  // Любая галка: зависимые и выборы быстрого старта — к новым значениям.
  корень.addEventListener('change', () => { обновитьЗависимые(корень); обновитьРяды(корень); обновитьВыборы(корень); });
  const поиск = корень.querySelector('#hud-set-search');
  let таймер = 0;
  поиск?.addEventListener('input', () => { clearTimeout(таймер); таймер = setTimeout(() => искать(корень, поиск.value), 120); });
  поиск?.addEventListener('keydown', (e) => { if (e.key === 'Escape') { поиск.value = ''; искать(корень, ''); } });

  // Цены — когда панель впервые раскрыли: инструкцию собираем только тогда.
  let посчитано = false;
  const посчитать = () => {
    if (посчитано || !корень.open || typeof основа?.загрузитьПромпт !== 'function') return;
    посчитано = true;
    основа.загрузитьПромпт().then(async м => {
      const собрать = (о) => м.buildDynamicPrompt(о);
      показатьЦены(корень, await посчитатьЦеныПостепенно(собрать));
      собратьСвоё = собрать; ценаСвоего(корень);
    }).catch(e => { посчитано = false; console.warn('[TavernOS HUD] цена блоков', e); });
  };
  корень.addEventListener('toggle', посчитать);
  посчитать();
}
