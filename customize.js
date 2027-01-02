// hud-manager/customize.js
//
// Окно «Кастомизация»: слева панель темы (темы, цвета, шрифты, вид блоков),
// справа живой HUD — последний из чата или пример. Вынесено из index.js и
// грузится через import() при первом открытии окна (загрузитьКастомизацию):
// при старте ни окно, ни пример HUD не нужны.

import { presetRowHTML, paletteRowHTML, THEME_CATEGORIES, getTheme } from './themes.js?v=23.91.43-species.1';
import { кнопкаТаверныHTML, ID_ТАВЕРНЫ } from './tavern-theme.js?v=23.91.43-species.1';
import { ступениДанных, ПРИМЕР_СТУПЕНЕЙ } from './render/trust-stages.js?v=23.91.43-species.1';
import { задатьПримерКубика, ПРИМЕР_КУБИКА } from './render/notice-dice.js?v=23.91.43-species.1';
import { нажатиеВПримере, заполнитьКартинки, переключитьКартинку } from './customize-links.js?v=23.91.43-species.1';
import { запомнитьШаг } from './events.js?v=23.91.43-species.1';
import { settings, defaultSettings, МИНИМАЛИЗМ, КЛЮЧИ_АВТО, СЦЕНЫ_ЗНАЧКИ, СЦЕНЫ_КАРТИНКИ, СЦЕНЫ_МЕСТА, КЛЮЧИ_МЕСТ, унаследованноеТелефоном } from './settings.js?v=23.91.43-species.1';
import { escapeHtml, getSafeUserName, guardTouchSwipe } from './utils.js?v=23.91.43-species.1';
import { makeFontOptions } from './fonts.js?v=23.91.43-species.1';
import { ВИДЫ_БЛОКОВ, видБлока, доступныеВиды, блокДоступен } from './render/views.js?v=23.91.43-species.1';
import { пометкаВыключено } from './customize-off.js?v=23.91.43-species.1';
import { задатьХранилищеЗППП } from './render/sti.js?v=23.91.43-species.1';
import { эпоха, магия, ОБЛИЧЬЯ, современныйВид, магияВМире, заклинанияВМире, магияСкрыта, база, видМагииВМире, подМагию, видПодМагию, отметитьЭпоху, старина } from './era.js?v=23.91.43-species.1';
import { порядокГрупп } from './tabs-order.js?v=23.91.43-species.1';
import { разметкаВкладок, подключитьВкладки, задатьЦены, списокВкладок } from './customize-tabs.js?v=23.91.43-species.1';
import { разметкаПрищепок, подключитьРазделПрищепок } from './block-pins-ui.js?v=23.91.43-species.1';
import { ВИДЫ_ЦИКЛА } from './render/intimacy.js?v=23.91.43-species.1';
import { hudБлоки } from './hud-block.js?v=23.91.43-species.1';
import { развернутьHUD } from './offload.js?v=23.91.43-species.1';
import { parseHUDComplex } from './hud-parser.js?v=23.91.43-species.1';
import { новыеСверху } from './render/carryover.js?v=23.91.43-species.1';
import { перевестиМодуль, отобразитьСтроку } from './render/sample-translate.js?v=23.91.43-species.1';
import { английский, т, строкаТаблицы, ключЯзыкаТаблицы } from './i18n.js?v=23.91.43-species.1';
// Пример HUD на языке интерфейса: английский — в режиме ENG (i18n.js).
// Язык из таблицы переводчика: английский пример с переведёнными кусками
// (render/sample-translate.js), пересобирается при смене языка или файла.
// Грузится только нужный: русский — при русском интерфейсе, английский — при любом
// другом (загрузитьПример зовётся перед каждым открытием окна).
let ПРИМЕР_RU = null, ПРИМЕР_EN = null;
export async function загрузитьПример() {
  if (английский()) ПРИМЕР_EN ||= await import('./render/sample-hud-en.js?v=23.91.43-species.1');
  else ПРИМЕР_RU ||= await import('./render/sample-hud.js?v=23.91.43-species.1');
}
let примерТаблицы = null, ключПримера = '';
const пример = () => {
  // Язык сменили при открытом окне: до его следующего открытия — тот пример, что есть.
  if (!английский() || !ПРИМЕР_EN) return ПРИМЕР_RU || ПРИМЕР_EN;
  const ключ = ключЯзыкаТаблицы();
  if (!ключ) return ПРИМЕР_EN;
  if (ключ !== ключПримера) { примерТаблицы = перевестиМодуль(ПРИМЕР_EN, строкаТаблицы); ключПримера = ключ; }
  return примерТаблицы;
};
const текстПримера = (s) => (ключЯзыкаТаблицы() ? отобразитьСтроку(s, (к) => строкаТаблицы(к) || к) : s);
import { задатьПримерСемьи } from './render/conception.js?v=23.91.43-species.1';
import { задатьПримерЗаметок } from './turn-notes.js?v=23.91.43-species.1';
import { задатьПримерМета } from './sample-meta.js?v=23.91.43-species.1';
import { вьючные, вестиВНовостяхВкл, раныВкл } from './render/medieval-life.js?v=23.91.43-species.1';
import { привязатьИсторию } from './render/intimacy.js?v=23.91.43-species.1';
import { пометитьЭффекты } from './render/fx.js?v=23.91.43-species.1';
import { собратьРисунок } from './render/lazy-svg.js?v=23.91.43-species.1';
import { attachHelpMarks } from './help.js?v=23.91.43-species.1';
import { задатьОткрыто, разложитьПодробно, переключитьПодробно, обновитьЗначкиКонтраста } from './customize-detail.js?v=23.91.43-species.1';
import { строкаВидаЧата } from './chat-looks.js?v=23.91.43-species.1';
import { подключитьЛёгкостьОкна } from './customize-easy.js?v=23.91.43-species.1';

// Всё нужное из index.js приходит в «основа» (геттеры — значения живые):
// applyCardUiState, applyThemeColors, getStContextSafe, lastLazyThunks, readCardUiState, renderHUD, saveSettings, РАЗДЕЛИТЕЛИ, РАМКИ_ПОРТРЕТА, УГЛЫ_ШАПКИ, видыМенялись, выбор, перерисоватьКарточкиЧата, путьУзла.
let основа = null;
// Рисунки сцен для места (settings.js, СЦЕНЫ_МЕСТА): значками — у всех, где
// он есть; картинками — где картинки свои. приставка — 'scene:' у портрета
// и шапки (там рисунок — один из вариантов рядом с рамками и углами).
const рисункиМеста = (место, приставка = '') => Object.entries(СЦЕНЫ_МЕСТА).flatMap(([id, [значками, , свои]]) => {
  const имя = (getTheme(id) || {}).label || id;
  return [
    ...(значками.includes(место) ? [[приставка + id, английский() ? 'Drawing: ' + т(имя) : 'Рисунок: ' + имя]] : []),
    ...(свои.includes(место) && СЦЕНЫ_КАРТИНКИ.includes(id) ? [[приставка + 'img:' + id, английский() ? 'Picture: ' + т(имя) : 'Картинка: ' + имя]] : []),
  ];
});
export function подключить(связь) { основа = связь; }

// Список шрифтов — в fonts.js: его берёт и телефон, не грузя это окно.
export { makeFontOptions };

// Строковые настройки для подстановки в разметку: кавычка, угловые скобки
// и амперсанд — сущностями. Апостроф не трогаем: он внутри value="…" безвреден,
// а шрифты вида 'Lora', serif сравниваются с вариантами списка как есть.
const вАтрибуты = (о) => new Proxy(о, { get: (т, к) => (typeof т[к] === 'string' ? т[к].replace(/[&<>"]/g, (з) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[з])) : т[к]) });
export function разметкаПанелиТемы() {
  // Значения настроек встают в атрибуты value="…" — экранируем: тема из
  // чужого файла не должна закрыть атрибут и дописать в панель свою разметку.
  // Телефон наследует тему HUD — его поля показывают унаследованное, а не старое сохранённое.
  const s = вАтрибуты(settings.phoneThemeAuto !== false ? { ...settings, ...унаследованноеТелефоном() } : settings);
  return `
        <div class="hud-custom-find" data-guide-skip><input type="search" class="hud-custom-search" placeholder="🔍 Найти настройку вида" aria-label="Найти настройку вида" autocomplete="off"><span class="hud-custom-found" aria-live="polite"></span></div>
        <div class="hud-theme-presets">
          <div class="hud-theme-presets-title">Готовые темы</div>
          <div class="hud-theme-presets-row">${presetRowHTML(s.themePreset)}</div>
          <div class="hud-theme-palettes-row">${paletteRowHTML(s.themePreset, s.themePalette)}</div>
          <div class="hud-theme-tavern-row">${кнопкаТаверныHTML(settings.themePreset === ID_ТАВЕРНЫ, undefined, settings.tavernAuto === true)}</div>
          <div class="hud-theme-presets-note">Тема просто выставляет ползунки ниже — после неё всё можно править руками.</div>
          <div class="hud-chatlook-line">${строкаВидаЧата()}</div>
          <div class="hud-theme-packs">
            ${THEME_CATEGORIES.map(c => `<label title="Показывать темы набора «${c.label}»"><input type="checkbox" data-theme-pack="${c.id}" ${(s.themePacks && s.themePacks[c.id] === false) ? '' : 'checked'}> ${c.label}</label>`).join('')}
          </div>
          <div class="hud-theme-acts">
            <button type="button" class="hud-theme-act" data-theme-act="save" title="Запомнить текущие ползунки для выбранной темы">💾 Запомнить правки</button>
            <button type="button" class="hud-theme-act" data-theme-act="undo" title="Отменить последнюю правку: ползунок, цвет, смену темы или откат">↶ Шаг назад</button>
            <button type="button" class="hud-theme-act" data-theme-act="redo" title="Вернуть то, что отменил «Шаг назад»">↷ Шаг вперёд</button>
            <button type="button" class="hud-theme-act" data-theme-act="revert" title="Убрать ваши правки выбранной темы: цвета, шрифты и украшения станут такими, как в ней задумано. Сама тема остаётся">↺ Тема без моих правок</button>
            <button type="button" class="hud-theme-act" data-theme-act="views" title="Вернуть к исходному только виды блоков. Тема, цвета, украшения и рисунки не меняются">⟲ Стандартные: только виды блоков</button>
            <button type="button" class="hud-theme-act own" data-theme-act="mine" title="Сохранить текущие настройки отдельной темой «Своя»">★ Сохранить свою тему</button>
            ${s.customTheme || s.customThemeFile ? '<button type="button" class="hud-theme-act danger" data-theme-act="forget" title="Удалить сохранённую свою тему">✕ Удалить свою</button>' : ''}
            <button type="button" class="hud-theme-act" data-theme-act="export" title="Весь вид одним файлом: цвета, украшения, виды блоков, вкладки и телефон — всё, кроме ваших картинок. Файл можно переслать">⭳ Файл темы</button>
            <button type="button" class="hud-theme-act" data-theme-act="import" title="Загрузить тему из файла">⭱ Из файла</button>
          </div>
        </div>
        <div class="hud-theme-system">
          <div class="hud-theme-presets-title">Система цветов</div>
          <div class="hud-theme-roles">
            <label class="hud-role" title="Главный цвет темы: заголовки, рамки, активная вкладка"><input type="color" class="hud-theme-color-input" data-key="accentColor" value="${s.accentColor}"><span>Основной</span></label>
            <label class="hud-role" title="Фон самой карточки"><input type="color" class="hud-theme-color-input" data-key="cardBgStart" value="${s.cardBgStart}"><span>Поверхность</span></label>
            <label class="hud-role" title="Фон плашек с текстом внутри карточки"><input type="color" class="hud-theme-color-input" data-key="infoBlockBgStart" value="${s.infoBlockBgStart}"><span>Стекло</span></label>
            <label class="hud-role" title="Цвет основного текста"><input type="color" class="hud-theme-color-input" data-key="textColor" value="${s.textColor || '#e6e6ee'}"><span>Текст</span></label>
            <label class="hud-role" title="Цвет второстепенного текста: подписи, пояснения"><input type="color" class="hud-theme-color-input" data-key="textMutedColor" value="${s.textMutedColor || '#9aa0ae'}"><span>Приглушённый</span></label>
            <button type="button" class="hud-role hud-role-clear" data-theme-act="cleartext" title="Вернуть цвет текста из темы SillyTavern"><span class="hud-role-x">⌫</span><span>Цвет текста<br>по умолчанию</span></button>
            <label class="hud-role" title="Цвет тревожных мест: опасность, срочное"><input type="color" class="hud-theme-color-input" data-key="dramaColor" value="${s.dramaColor}"><span>Тревога</span></label>
            <label class="hud-role" title="Цвет вкладки «Память»"><input type="color" class="hud-theme-color-input" data-key="memoryAccent" value="${s.memoryAccent}"><span>Память</span></label>
          </div>
          <div class="hud-theme-row hud-glass-row" title="Как выглядят полупрозрачные плашки: матовое стекло, прозрачное, тонированное, жидкое или перламутр. Там, где секции из бумаги или в рамках окон (Газета, Окна 95, Ретро-Мак, Бортовой журнал, Этикетка, Стикеры), стекло видно только на самой карточке.">
            <label>Стекло:</label>
            <select class="hud-theme-select-input" data-key="glassType">
              <option value="frosted"${s.glassType === 'frosted' ? ' selected' : ''}>Матовое</option>
              <option value="clear"${s.glassType === 'clear' ? ' selected' : ''}>Прозрачное</option>
              <option value="tinted"${s.glassType === 'tinted' ? ' selected' : ''}>Тонированное</option>
              <option value="liquid"${s.glassType === 'liquid' ? ' selected' : ''}>Жидкое</option>
              <option value="iridescent"${s.glassType === 'iridescent' ? ' selected' : ''}>Перламутр</option>
            </select>
          </div>
        </div>
        ${разметкаВкладок()}
        ${разметкаПрищепок(основа)}
        <details data-sec="budget" class="hud-custom-views hud-custom-budget hud-smooth"><summary>💰 Бюджет токенов</summary>
          <div class="hud-theme-grid">${основа.выбор('tokenBudget', 'Чип в карточке', 'Число «≈4,1k» в полосе последней карточки; по нажатию — разбивка по блокам', [['chip', 'Показывать'], ['off', 'Не показывать']])}</div>
          <div class="hud-budget-panel hud-custom-budget-body"><p class="hud-budget-note">Откройте раздел — посчитаю.</p></div>
        </details>
        <details data-sec="views" class="hud-custom-views hud-smooth"><summary>🧩 Вид блоков</summary>
          ${обликЭпохи()}
          <details class="hud-custom-sub hud-smooth"><summary>Шапка и имя</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('headerStyle', 'Шапка персонажа', 'Баннер — аватарка растянута полосой над именем. Визитка — полоса из обоев чата, круглый портрет по центру, под именем занятие и возраст. Виджет погоды не трогает.', [['classic', 'Обычная'], ['banner', 'Баннер'], ['visit', 'Визитка']])}
            ${[['Char', 'персонажей', 'Одна картинка на всех персонажей — для баннера и визитки. Пусто — как было: аватарка у баннера, обои чата у визитки.'], ['User', 'игрока', 'Своя картинка для шапки игрока — для баннера и визитки.']].map(([к, кого, пояснение]) => {
            const ключ = 'banner' + к, v = String(s[ключ + 'Img'] || '');
            const ползунок = (ось, подпись) => `<div class="hud-theme-row" title="Баннер ${кого}: ${подпись}"><label>Сдвиг ${подпись === 'влево-вправо' ? '↔' : '↕'}:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="${ключ}Offset${ось}" min="0" max="100" value="${s[ключ + 'Offset' + ось] ?? (ось === 'X' ? 50 : 30)}"> <span style="font-size:0.8em;opacity:0.7">${s[ключ + 'Offset' + ось] ?? (ось === 'X' ? 50 : 30)}%</span></div></div>`;
            return `<div class="hud-theme-row" title="${пояснение}"><label>Баннер ${кого}:</label> <div class="hud-theme-flex">`
              + `<input type="text" class="hud-theme-text-input" data-key="${ключ}Img" value="${escapeHtml(v.startsWith('data:') ? '(Локальный файл)' : v)}" placeholder="URL..." style="width: 80px; background: rgba(0,0,0,0.5); color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 2px 4px; font-size: 0.9em;">`
              + `<button type="button" class="hud-img-upload-btn" data-img-key="${ключ}Img" title="Выбрать картинку из папки">📁</button><input type="file" class="hud-img-upload-file" accept="image/*" style="display:none;">`
              + `<button type="button" class="hud-img-clear-btn" data-img-key="${ключ}Img" title="Убрать свою картинку">✕</button></div></div>`
              + ползунок('X', 'влево-вправо') + ползунок('Y', 'вверх-вниз');
          }).join('')}
            ${основа.выбор('headerProfile', 'Профиль под именем', 'Как в соцсети: уровень по доверию к игроку, кем персонаж ему приходится, и три счётчика — доверие, общие воспоминания, флаги.', [['off', 'Нет'], ['on', 'Показывать']])}
            ${основа.выбор('nameStyle', 'Имя персонажа', 'Контур — буквы прозрачные, виден только контур цвета темы, свечение разгорается под курсором или по нажатию на шапку. Так же — подпись «Ключевого». Перелив — имя от цвета темы к цвету свечения, блик бежит под курсором или по нажатию.', [['plain', 'Обычное'], ['outline', 'Контур с пульсом'], ['sheen', 'Перелив'], ['foil', 'Фольга (тиснение)']])}
            ${основа.выбор('nameHanko', 'Печать-ханко у имени', 'Квадратная печать цвета темы с первой буквой имени — рядом с именем, как подпись на свитке.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('verticalName', 'Имя столбиком', 'Имя сверху вниз между портретом и строкой имени, как подпись на свитке.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('dayCount', 'Счёт дней сюжета', 'Под именем — какой сейчас день сюжета, считая от первой даты сцены в чате. У каждой темы своё слово: «Ночь 14-я» у Вампира, «Страница 14» у Академии, «Дубль 14» у Нуара.', [['off', 'Нет'], ['on', 'Показывать']])}
            ${основа.выбор('headerOrnament', 'Картинка в углу шапки', 'Одно украшение справа в шапке персонажа вместо значка темы: картинка угла или рисунок темы (любой темы). «Авто» — рисунок темы, если он в шапке есть, иначе картинка угла темы; «Только рисунок темы» — без картинок угла.', [['off', 'Нет'], ['theme', 'Авто (по теме)'], ['scene', 'Только рисунок темы'], ...основа.УГЛЫ_ШАПКИ, ...рисункиМеста('h', 'scene:')])}
            ${основа.выбор('epigraph', 'Эпиграф под именем', 'Имя в скобках 「」, под ним — первая фраза из мыслей (или реплик) персонажа, курсивом.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('dossierTag', 'Ярлык-досье', 'Над именем — чёрная бирка «Досье № … · имя · допуск огр.» с кромкой цвета темы.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('eclipseRing', 'Кольцо-затмение', 'Портрет в золотом кольце с тенью луны, под именем — строка хода с датой и временем, в конце вкладки — разделитель ✧.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Портрет</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('avatarShape', 'Форма портрета', 'Аватарка в шапке персонажа. «Авто» — арка на теме «Вампир», круг на остальных.', [['auto', 'Авто'], ['circle', 'Круг'], ['arch', 'Арка']])}
            <div class="hud-theme-row" title="Пусто — цвет темы. Свой цвет — нажмите на квадрат."><label>Рамка портрета:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="avatarFrameColor" data-auto="accent" value="${s.avatarFrameColor || s.accentColor || '#8c5ad2'}"><button type="button" class="hud-theme-auto-btn" data-auto-key="avatarFrameColor" title="Вернуть цвет темы">как в теме</button></div></div>
            <div class="hud-theme-row" title="Насколько крупно картинка лежит в круге портрета: больше 100% — ближе."><label>Масштаб портрета:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="avatarScale" min="100" max="300" value="${s.avatarScale ?? 100}"> <span style="font-size:0.8em;opacity:0.7">${s.avatarScale ?? 100}%</span></div></div>
            <div class="hud-theme-row" title="Какая часть картинки видна в портрете по горизонтали."><label>Портрет: влево-вправо</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="avatarOffsetX" min="0" max="100" value="${s.avatarOffsetX ?? 50}"> <span style="font-size:0.8em;opacity:0.7">${s.avatarOffsetX ?? 50}%</span></div></div>
            <div class="hud-theme-row" title="Какая часть картинки видна в портрете по вертикали: поднимите, если в кадре только лоб."><label>Портрет: вверх-вниз</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="avatarOffsetY" min="0" max="100" value="${s.avatarOffsetY ?? 50}"> <span style="font-size:0.8em;opacity:0.7">${s.avatarOffsetY ?? 50}%</span></div></div>
            ${основа.выбор('avatarDeco', 'Украшение портрета', 'Одно украшение у портрета: рамка или рисунок темы (любой темы — можно взять чужой). «Авто» — рисунок темы, если он у портрета есть, иначе рамка темы; «Только рисунок темы» — без рамок. Картинки перекрашены в цвет темы (или в «Рамку портрета»). С шапкой-баннером не показывается.', [['none', 'Нет'], ['theme', 'Авто (по теме)'], ['scene', 'Только рисунок темы'], ...основа.РАМКИ_ПОРТРЕТА, ...рисункиМеста('a', 'scene:')])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Рисунки темы</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('themeScene', 'Рисунки темы', 'Чья сцена во всех местах сразу: полоса TavernOS с вкладками, шапка, имя, портрет, угол вкладки и вся карточка. «Авто» — у каждой темы своя; можно взять сцену другой темы. Картинки встают на место значков, если «Без картинок» выключено или они выбраны здесь руками. Места ниже, портрет и шапку можно поменять по отдельности.', [['off', 'Нет'],
              ...СЦЕНЫ_ЗНАЧКИ.map(id => [id, (getTheme(id) || {}).label || id]),
              ...СЦЕНЫ_КАРТИНКИ.map(id => ['img:' + id, английский() ? т((getTheme(id) || {}).label || id) + ' — pictures' : ((getTheme(id) || {}).label || id) + ' — картинки'])])}
            ${основа.выбор('noImages', 'Без картинок', 'Всё, что встало «по теме» картинкой, уходит: рисунки темы — своими значками, рамка портрета, картинка угла шапки, печать, ярлыки, дракон, бант, пластырь, ноты и подвеска — прячутся, разделители-картинки — простой линией. Выбранное руками остаётся. Значки плашек и остальное оформление не меняются.', [['off', 'Нет'], ['on', 'Да']])}
            ${[['t', 'Полоса и вкладки', 'Рисунок на полосе TavernOS и форма вкладок'], ['n', 'У имени', 'Картинка рядом с именем и вид самой надписи'],
              ['b', 'Угол вкладки', 'Рисунки во вкладке под плашками, чаще всего в правом нижнем углу'], ['c', 'Вся карточка', 'Слой поверх всей карточки: частицы, блики, дымка — сквозь него всё нажимается']]
              .map(([место, подпись, пояснение]) => основа.выбор(КЛЮЧИ_МЕСТ[место], подпись, пояснение + '. «Авто» — как в «Рисунках темы».', [['auto', 'Авто (как в «Рисунках темы»)'], ['off', 'Нет'], ...рисункиМеста(место)])).join('')}
            <div class="hud-theme-row hud-scene-pieces-row" title="Нажмите на картинку, чтобы убрать только её"><label>Картинки темы по одной:</label><div class="hud-scene-pieces"></div></div>
            ${основа.выбор('inkWash', 'Тушь', 'Двойная линия цвета темы, растворяющаяся к краям вкладки; мысли и «Ключевое» — полосой туши.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('peekCat', 'Кот на краю', 'Из-за полосы TavernOS выглядывает чёрный кот с жёлтыми глазами, обведённый цветом темы.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Украшения вкладки</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('hangPendant', 'Подвеска на шнуре', 'Нефритовая подвеска свисает сверху справа в шапке и качается под курсором или по нажатию на шапку.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('tabBow', 'Бант на вкладке', 'Бант цвета темы на вкладке того, чью карточку смотришь.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('groupDividers', 'Разделители групп', 'Между группами строк — подпись: Облик, Тело, Разум, Связи… Линия или картинка из тем в цвет темы.', [['off', 'Нет'], ...основа.РАЗДЕЛИТЕЛИ])}
            ${основа.выбор('bgDragon', 'Дракон за плашками', 'Тонкий рисунок дракона цвета темы по центру вкладки, еле виден за плашками.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('cardSignature', 'Подпись внизу вкладки', 'Имя персонажа с виньетками в конце его вкладки, чуть наклонно, как роспись.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('healthPlaster', 'Пластырь у здоровья', 'Сердечко-пластырь в углу «Здоровья» и полоска пластыря на подписи, цвета темы.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('trustHearts', 'Сердечки у доверия', 'Когда доверие к игроку выросло за ход — «♥ +N за ход» у строки доверия; под курсором или по нажатию вылетают сердечки цвета темы.', [['on', 'Да'], ['off', 'Нет']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Оформление секций</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="«По смыслу» — у каждой секции карточки свой цвет из тонов темы. «Один цвет» — все секции цветом акцента; NSFW и детализация остаются своими."><label>Цвета секций:</label>
              <select class="hud-theme-select-input" data-key="pillColors"><option value="smart"${s.pillColors !== 'mono' ? ' selected' : ''}>По смыслу</option><option value="mono"${s.pillColors === 'mono' ? ' selected' : ''}>Один цвет</option></select>
            </div>
            <div class="hud-theme-row" title="Рисунки в правом углу секций (песочные часы у возраста, молния у конфликта) и значки в подписях пилюль."><label>Значки секций:</label>
              <select class="hud-theme-select-input" data-key="pillIcons"><option value="on"${s.pillIcons !== 'off' ? ' selected' : ''}>Показывать</option><option value="off"${s.pillIcons === 'off' ? ' selected' : ''}>Убрать</option></select>
            </div>
            <div class="hud-theme-row" title="«Своё у каждой» — у целей стрелки, у флагов вымпелы, у ключа загнутые углы, возраст крупной цифрой. «Одинаковое» — все секции и пилюли одним видом."><label>Оформление секций:</label>
              <select class="hud-theme-select-input hud-custom-rerender" data-key="pillStyle"><option value="fields"${s.pillStyle !== 'plain' ? ' selected' : ''}>Своё у каждой</option><option value="plain"${s.pillStyle === 'plain' ? ' selected' : ''}>Одинаковое</option></select>
            </div>
            ${основа.выбор('sectionSkin', 'Стиль секций', 'Как выглядят рамки секций. Работают на любой теме.', [['', 'Обычный'], ['stickers', 'Стикеры'], ['moonglass', 'Лунное стекло'], ['ghost', 'Призрачная буква'], ['news', 'Газета'], ['win95', 'Окна 95'], ['mac', 'Ретро-Мак'], ['bujo', 'Бортовой журнал'], ['glass', 'Стекло'], ['evidence', 'Улики'], ['double', 'Двойная тонкая рамка'], ['notebook', 'Тетрадь в клетку'], ['label', 'Этикетка']])}
            ${основа.выбор('cornerShape', 'Углы', 'Вогнутые углы у готических и уютных тем, скошенные у остальных. Нужен свежий Chrome или Edge (139+): в других браузерах углы остаются скруглёнными', [['off', 'Скруглённые'], ['on', 'По теме']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Мысли и реплики</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('thoughtBrackets', 'Скобки 「」', 'Мысли и реплики в угловых скобках цвета темы вместо курсива и «ёлочки».', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('dropCap', 'Буквица у мыслей', 'Первая буква «Мыслей» крупная, цвета темы; текст обтекает её.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('crtLines', 'Полосы старого экрана', 'Бегущие строки развёртки и подсветка изнутри на мыслях, репликах и подтексте.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('lineWave', 'Волна под репликами', 'Реплики подчёркнуты волнистой линией цвета темы, как маркером.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('lineNotes', 'Ноты у реплик', 'Нота цвета темы в углу «Реплик» и маленькие нотки у каждой фразы.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Бумага и печать</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('paperAged', 'Состаренный лист', 'Тёплый свет и подпалённые края по всей вкладке.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('paperTorn', 'Рваный край плашек', 'Низ каждой плашки — как у оторванного листка. Внешнее свечение плашек при этом не видно.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('paperFolds', 'Сгибы письма', 'Линии сгиба, как у сложенного письма.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('waxSeal', 'Сургучная печать', 'Печать с розой в углу каждого листа дневника, цвета темы.', [['off', 'Нет'], ['on', 'Да']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Сцена и скрытое</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('sceneCredits', 'Титры сцены', 'Под карточкой: «конец сцены», кто в ролях, место и время.', [['off', 'Нет'], ['on', 'Показывать']])}
            ${основа.выбор('moonPhase', 'Фаза луны', 'По игровой дате: плашка в погоде и тень на луне в небе.', [['true', 'Показывать'], ['false', 'Нет']])}
            ${основа.выбор('subtextVeil', 'Скрытый подтекст', 'Под «водой»: открывается нажатием.', [['true', 'Под водой'], ['false', 'Открыто']])}
            ${основа.выбор('diaryVeil', 'Запись об игроке', 'Под акварелью: открывается нажатием.', [['true', 'Под акварелью'], ['false', 'Открыто']])}
            ${основа.выбор('lightFollowsTime', 'Свет по времени', 'Тень карточки падает от солнца или луны сцены: утром вправо, вечером влево, ночью холоднее', [['off', 'Нет'], ['subtle', 'Слегка'], ['full', 'Полностью']])}
          </div></details>
          <details class="hud-custom-sub hud-smooth"><summary>Интерфейс</summary>
          <div class="hud-theme-grid">
            ${основа.выбор('lightHeadings', 'Светлее тёмные заголовки', 'На тёмных темах слишком тёмные названия секций светлеют, на светлых слишком бледные темнеют. «Авто» светлые темы трогает только на тонированном стекле.', [['off', 'Нет'], ['on', 'Да']])}
            ${основа.выбор('themedControls', 'Галочки и ползунки по теме', 'В настройках и «Кастомизации» у каждой темы своя галочка (звёзды у Вампира, сердечки у Каваи, соты у Биопанка…) и свой ползунок.', [['on', 'Да'], ['off', 'Обычные']])}
            ${основа.выбор('themedScroll', 'Прокрутка и выделение', 'Ползунок прокрутки в карточке и выделенный текст — цветом темы.', [['on', 'Цвет темы'], ['off', 'Как в Таверне']])}
            ${основа.выбор('genIndicator', 'Плашка «модель пишет HUD»', 'Пока HUD перегенерируется, над карточкой — круги на воде, пластинка и секундомер. Двигаются под курсором или по нажатию.', [['off', 'Нет'], ['on', 'Да']])}
            ${пунктыИнтерфейса()}
          </div></details>
          ${группыПоВкладкам().map(группа => `<details class="hud-custom-sub hud-smooth hud-custom-views-group"><summary>Блоки: ${группа}</summary><div class="hud-theme-grid">`
          // Цикл в карточке идёт сразу после тела — в «Теле и здоровье».
          + ВИДЫ_БЛОКОВ.filter(б => б.группа === группа && блокДоступен(б)).map((б, i, все) => `<div class="hud-theme-row"><label>${б.поле}:</label>`
            + `<select class="hud-theme-select-input hud-custom-rerender" data-key="${б.ключ}">${Object.entries(доступныеВиды(б)).map(([k, имя], i) => `<option value="${k}"${видБлока(б.ключ) === k ? ' selected' : ''}>${имя}${i || б.новый || /^как было/i.test(имя) ? '' : ' (как было)'}</option>`).join('')}</select></div>`
            + пометкаВыключено(б.ключ, б.группа) + обличьеВида(б)
            + (б.ключ === 'clothesView' ? основа.выбор('underwearView', 'Бельё', 'Комплект с силуэтами или слоем между кожей и одеждой (если бельё включено в настройках)', [['set', 'Комплект'], ['layer', 'Слоем']]) + пометкаВыключено('underwearView') : '')
            // Цикл в карточке идёт после беременности и «После родов» — последним в «Теле и здоровье».
            + (б.ключ === 'postpartumView' ? `<div class="hud-theme-row" title="Как выглядит цикл на карточке: кольцо, календарь или другой вид. Справа видно сразу."><label>Менструальный цикл:</label><select class="hud-theme-select-input hud-custom-rerender" data-key="cycleView">${Object.entries(ВИДЫ_ЦИКЛА).map(([k, имя]) => `<option value="${k}"${(s.cycleView || 'ring') === k ? ' selected' : ''}>${имя}</option>`).join('')}</select></div>` : '')
            // Почерк по настроению — у вида дневника: в «Сцене» его не находили.
            + (б.ключ === 'diaryView' ? основа.выбор('diaryMoodHand', 'Почерк по настроению', 'У листа дневника свой почерк по настроению записи: моноширинный у расчёта, сжатый у напряжения, каракули у паники. «Мой шрифт» — везде «Шрифт дневника» из раздела «Шрифты и размеры».', [['on', 'По настроению'], ['off', 'Мой шрифт']]) : '')
            // Силуэт карты тела — сразу за видом карты; почерк тела — у дневника тела.
            + (б.ключ === 'bodyMapView' ? пунктыСилуэта() : '')
            + (б.ключ === 'bodyDiaryView' ? основа.выбор('bodyDiaryHand', 'Почерк тела', 'Запись дневника тела меняет вид по накалу сцены: на пике — крупнее и рваный ритм, после — ровно и мельче', [['off', 'Нет'], ['on', 'Да']]) : '')).join('')
          + `</div>${группа === 'Близость' ? обликИгрока() : ''}</details>`).join('')}
          <div class="hud-theme-row hud-custom-minimal"><button type="button" class="hud-theme-act hud-custom-minimal-btn" title="Один цвет, без значков, одинаковое оформление — и без украшений из тем: рамок, картинок, разделителей, бумаги, печати, эффектов имени, мелочей, особых галочек. Рисунки темы остаются — значками, без картинок">◻ Минимализм</button><button type="button" class="hud-theme-act hud-custom-rich-btn" title="Вернуть всё, как было до «Минимализма»: цвета по смыслу, значки, оформление полей и украшения — и виды блоков по умолчанию">✦ Отменить «Минимализм»</button><button type="button" class="hud-theme-act hud-custom-auto-btn" title="Все украшения из тем — рамка, углы, разделители, бумага, имя, мелочи — на «Авто»: у каждой темы свои">✦ Всё по теме</button><button type="button" class="hud-theme-act hud-custom-default-btn" title="Всё оформление — как задумано с самого начала, по умолчанию: виды блоков, украшения и рисунки темы. Тема, цвета и основные настройки не меняются">⟲ Стандартные: виды блоков и украшения</button><button type="button" class="hud-theme-act" data-theme-act="views" title="Вернуть к исходному только виды блоков. Тема, цвета, украшения и рисунки не меняются">⟲ Стандартные: только виды блоков</button></div>
          <div class="hud-theme-presets-note">Вид блока цикла и секций у персонажей и у игрока. Справа видно сразу; карточки в чате перерисуются, когда закроешь окно.</div>
        </details>
        <details data-sec="bars" class="hud-smooth"><summary>🗂️ Полоса сверху и вкладки</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет и прозрачность полосы TavernOS над вкладками: там часы, погода и кнопки."><label>Полоса сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="topBarBg" value="${s.topBarBg}"><input type="range" class="hud-theme-range-input" data-key="topBarAlpha" min="0" max="100" value="${s.topBarAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет и прозрачность полосы с названиями вкладок."><label>Фон вкладок:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="tabsBg" value="${s.tabsBg}"><input type="range" class="hud-theme-range-input" data-key="tabsAlpha" min="0" max="100" value="${s.tabsAlpha}"></div></div>
          </div>
        </details>
        <details data-sec="weather" class="hud-smooth"><summary>🌤️ Виджет погоды</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цветная дымка поверх картинки погоды и её сила: подкрасить сцену под тему."><label>Оттенок сцены:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="sceneOverlayColor" value="${s.sceneOverlayColor}"><input type="range" class="hud-theme-range-input" data-key="sceneOverlayAlpha" min="0" max="100" value="${s.sceneOverlayAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет надписей на виджете погоды: время, дата, погода."><label>Цвет текста:</label> <input type="color" class="hud-theme-color-input" data-key="sceneTextColor" value="${s.sceneTextColor}"></div>
            <div class="hud-theme-row" title="Цвет и прозрачность плашек с текстом поверх картинки погоды."><label>Фон плашек:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="weatherBgColor" value="${s.weatherBgColor}"><input type="range" class="hud-theme-range-input" data-key="weatherBgAlpha" min="0" max="100" value="${s.weatherBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько плашки погоды размывают картинку под собой."><label>Размытие плашек:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="weatherBlur" min="0" max="30" value="${s.weatherBlur}"> <span style="font-size:0.8em;opacity:0.7">${s.weatherBlur}px</span></div></div>
            <div class="hud-theme-row" title="Насколько сильно вечер и ночь притемняют виджет погоды — и в покое, и после касания. 0 — не притемнять вовсе, 100 — исходная сила."><label>Затемнение сцены:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="sceneDarkness" min="0" max="150" value="${s.sceneDarkness}"> <span style="font-size:0.8em;opacity:0.7">${s.sceneDarkness}%</span></div></div>
          </div>
        </details>
        <details data-sec="colors" class="hud-smooth"><summary>🎨 Цвета и фон карточки</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Главный цвет темы: заголовки, рамки, активная вкладка, ползунки."><label>Акцент:</label> <input type="color" class="hud-theme-color-input" data-key="accentColor" value="${s.accentColor}"></div>
            <div class="hud-theme-row" title="Цвет и сила ореола вокруг карточки, часов, имени и вкладок."><label>Свечение:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="glowColor" value="${s.glowColor}"><input type="range" class="hud-theme-range-input" data-key="glowAlpha" min="0" max="150" value="${s.glowAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько далеко расходится свет: ореол карточки, часы, имя, вкладки, аватарка, полоски, плашки, телефон"><label>Размах свечения:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="glowSize" min="0" max="250" step="5" value="${s.glowSize ?? 100}"><span>${s.glowSize ?? 100}%</span></div></div>
            <div class="hud-theme-row" title="Свет медленно разгорается и гаснет — на часах, имени, аватарке и активной вкладке"><label>Дыхание свечения:</label> <select class="hud-theme-select-input" data-key="glowBreath"><option value="off"${!['soft', 'strong'].includes(s.glowBreath) ? ' selected' : ''}>Нет</option><option value="soft"${s.glowBreath === 'soft' ? ' selected' : ''}>Мягко</option><option value="strong"${s.glowBreath === 'strong' ? ' selected' : ''}>Ярко</option></select></div>
            <div class="hud-theme-row" title="На узком экране (до 600px): «Только рамка» — светятся края, надписи и значки, без широкого ореола вокруг; так легче для слабых телефонов. «Полностью» — как на компьютере. «Выключено» — без свечения совсем."><label>Свечение на телефоне:</label> <select class="hud-theme-select-input" data-key="glowMobile"><option value="frame"${s.glowMobile !== 'full' ? ' selected' : ''}>Только рамка</option><option value="full"${s.glowMobile === 'full' ? ' selected' : ''}>Полностью</option><option value="off"${s.glowMobile === 'off' ? ' selected' : ''}>Выключено</option></select></div>
            <div class="hud-theme-row" title="Фон карточки идёт переходом: это цвет сверху и его плотность (0 — прозрачный)."><label>Фон карточки сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="cardBgStart" value="${s.cardBgStart}"><input type="range" class="hud-theme-range-input" data-key="cardBgAlpha" min="0" max="100" value="${s.cardBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет, в который фон карточки переходит к низу."><label>Фон карточки снизу:</label> <input type="color" class="hud-theme-color-input" data-key="cardBgEnd" value="${s.cardBgEnd}"></div>

            <!-- БЛОК БЛЮРА И ВСТРОЕННОГО "РЕДАКТОРА" ФОНА -->
            <div class="hud-theme-row" title="Насколько размыто то, что видно сквозь полупрозрачный фон карточки. На телефоне размытие выключено ради скорости: подвиньте ползунок, и оно включится."><label>Размытие за карточкой:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="backdropBlur" min="0" max="30" value="${s.backdropBlur}"> <span style="font-size:0.8em;opacity:0.7">${s.backdropBlur}px</span></div></div>
            <div class="hud-theme-row" title="Пусто — цвет темы. Свой цвет — нажмите на квадрат."><label>Рамка карточки:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="cardBorderColor" data-auto="accent" value="${s.cardBorderColor || s.accentColor || '#8c5ad2'}"><button type="button" class="hud-theme-auto-btn" data-auto-key="cardBorderColor" title="Вернуть цвет темы">как в теме</button></div></div>
            <div class="hud-theme-row" title="Насколько круглые углы у самой карточки. «Как в теме» — у каждой темы свои углы."><label>Скругление карточки:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="cardRadius" data-empty="12" min="0" max="24" value="${s.cardRadius === '' || s.cardRadius == null ? 12 : s.cardRadius}"> <span style="font-size:0.8em;opacity:0.7">${s.cardRadius === '' || s.cardRadius == null ? 'как в теме' : s.cardRadius + 'px'}</span><button type="button" class="hud-theme-auto-btn" data-auto-key="cardRadius" title="Вернуть скругление темы">как в теме</button></div></div>
            <div class="hud-theme-row" title="Насколько видна своя картинка фона: 0 — не видна, 100 — во всю силу."><label>Видимость картинки фона:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="bgOpacity" min="0" max="100" value="${s.bgOpacity}"> <span style="font-size:0.8em;opacity:0.7">${s.bgOpacity}%</span></div></div>
            <div class="hud-theme-row" title="Размер своей картинки фона: больше 100% — крупнее, края обрезаются."><label>Масштаб картинки фона:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="bgScale" min="50" max="200" value="${s.bgScale}"> <span style="font-size:0.8em;opacity:0.7">${s.bgScale}%</span></div></div>
            <div class="hud-theme-row" title="Какая часть своей картинки фона видна по вертикали."><label>Картинка фона: вверх-вниз:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="bgOffsetY" min="0" max="100" value="${s.bgOffsetY}"> <span style="font-size:0.8em;opacity:0.7">${s.bgOffsetY}%</span></div></div>
            
            <div class="hud-theme-row" title="Ссылка на картинку или файл с компьютера (📁) — ляжет под карточку. ✕ убирает."><label>Своя картинка фона:</label> 
              <div class="hud-theme-flex">
                <input type="text" class="hud-theme-text-input" data-key="bgImage" value="${s.bgImage}" placeholder="URL..." style="width: 80px; background: rgba(0,0,0,0.5); color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 2px 4px; font-size: 0.9em;">
                <button type="button" class="hud-bg-upload-btn" title="Выбрать картинку из папки">📁</button>
                <input type="file" class="hud-bg-upload-file" accept="image/*" style="display:none;">
                <button type="button" class="hud-bg-clear-btn" title="Убрать фоновую картинку">✕</button>
              </div>
            </div>
            <!-- КОНЕЦ НОВОГО БЛОКА -->
            
            <div class="hud-theme-row" title="Плашки — блоки с текстом внутри карточки (одежда, мысли, здоровье). Цвет сверху и плотность."><label>Плашки: цвет сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="infoBlockBgStart" value="${s.infoBlockBgStart}"><input type="range" class="hud-theme-range-input" data-key="infoBlockBgAlpha" min="0" max="100" value="${s.infoBlockBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет, в который фон плашек переходит к низу."><label>Плашки: цвет снизу:</label> <input type="color" class="hud-theme-color-input" data-key="infoBlockBgEnd" value="${s.infoBlockBgEnd}"></div>
          </div>
        </details>
        <details data-sec="drama" class="hud-smooth"><summary>⚠️ Тревога и 18+</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет и плотность тревожных мест: опасность, срочные новости, драма в сцене."><label>Цвет тревоги:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="dramaColor" value="${s.dramaColor}"><input type="range" class="hud-theme-range-input" data-key="dramaBgAlpha" min="0" max="100" value="${s.dramaBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет и плотность блоков близости и 18+."><label>Цвет 18+:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="nsfwColor" value="${s.nsfwColor}"><input type="range" class="hud-theme-range-input" data-key="nsfwBgAlpha" min="0" max="100" value="${s.nsfwBgAlpha}"></div></div>

          </div>
        </details>
        <details data-sec="phone" class="hud-smooth"><summary>📱 Телефон</summary>
          <div class="hud-theme-grid">
            <label class="hud-theme-row hud-phone-auto-row" style="grid-column:1/-1; display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" class="hud-phone-theme-auto" ${s.phoneThemeAuto !== false ? "checked" : ""}>
              <span>Наследовать тему HUD</span>
            </label>
            <div style="font-size:10.5px;opacity:.55;grid-column:1/-1;margin:-4px 0 4px;">Пока включено, телефон берёт акцент, фон, блюр и шрифт у HUD. Любая правка ниже выключит наследование, чтобы её не затирало.</div>
            <div class="hud-theme-row" title="Два цвета перехода на экране телефона и его плотность."><label>Фон экрана:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="phoneBgStart" value="${s.phoneBgStart}"><input type="color" class="hud-theme-color-input" data-key="phoneBgEnd" value="${s.phoneBgEnd}"><input type="range" class="hud-theme-range-input" data-key="phoneBgAlpha" min="0" max="100" value="${s.phoneBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет кнопок, значков и выделения в телефоне."><label>Акцент телефона:</label> <input type="color" class="hud-theme-color-input" data-key="phoneAccent" value="${s.phoneAccent}"></div>
            <div class="hud-theme-row" title="Насколько размыто то, что под полупрозрачными панелями телефона."><label>Размытие стекла:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneBlur" min="0" max="30" value="${s.phoneBlur}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneBlur}px</span></div></div>
            <div class="hud-theme-row" title="Цвет и плотность пузырей чужих сообщений."><label>Входящие сообщения:</label><div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="msgInBg" value="${s.msgInBg}"><input type="range" class="hud-theme-range-input" data-key="msgInAlpha" min="0" max="100" value="${s.msgInAlpha}"></div></div>
            <div class="hud-theme-row" title="Два цвета перехода и плотность пузырей своих сообщений."><label>Исходящие сообщения:</label><div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="msgOutStart" value="${s.msgOutStart}"><input type="color" class="hud-theme-color-input" data-key="msgOutEnd" value="${s.msgOutEnd}"><input type="range" class="hud-theme-range-input" data-key="msgOutAlpha" min="0" max="100" value="${s.msgOutAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько круглые углы у пузырей сообщений."><label>Скругление пузырей:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneBubbleRadius" min="2" max="24" value="${s.phoneBubbleRadius}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneBubbleRadius}px</span></div></div>
            <div class="hud-theme-row" title="Шрифт всего, что на экране телефона."><label>Шрифт телефона:</label> <select class="hud-theme-select-input" data-key="phoneFont">${makeFontOptions(s.phoneFont)}</select></div>
            <div class="hud-theme-row" title="Размер текста в телефоне."><label>Размер шрифта:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneFontSize" min="10" max="20" value="${s.phoneFontSize}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneFontSize}px</span></div></div>
            <div class="hud-theme-row" title="Насколько непрозрачны карточки уведомлений на экране блокировки."><label>Плотность уведомлений:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneNotifAlpha" min="40" max="100" value="${s.phoneNotifAlpha}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneNotifAlpha}%</span></div></div>
            <div class="hud-theme-row" title="Форма значков приложений: от квадрата к кругу."><label>Скругление значков:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneIconRadius" min="6" max="26" value="${s.phoneIconRadius}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneIconRadius}px</span></div></div>
            <div class="hud-theme-row" title="Цвет рамки телефона вокруг экрана."><label>Цвет корпуса:</label> <input type="color" class="hud-theme-color-input" data-key="phoneFrameColor" value="${s.phoneFrameColor}"></div>
            <div class="hud-theme-row" title="Насколько экран телефона светится в темноте."><label>Свечение экрана:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneScreenGlow" min="0" max="100" value="${s.phoneScreenGlow}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneScreenGlow}%</span></div></div>
            <div class="hud-theme-row" title="Свет корпуса, значков, уведомлений, пузырей и приложений — тем же цветом, что «Свечение» HUD"><label>Свечение телефона:</label> <select class="hud-theme-select-input" data-key="phoneGlow"><option value="on"${s.phoneGlow !== 'off' ? ' selected' : ''}>Включено</option><option value="off"${s.phoneGlow === 'off' ? ' selected' : ''}>Выключено</option></select></div>
            <div class="hud-theme-row" title="Форма телефона: айфон, андроид или кнопочный."><label>Вид телефона:</label> <select class="hud-theme-select-input" data-key="phoneDevice"><option value="iphone"${(settings.phoneDevice || 'iphone') === 'iphone' ? ' selected' : ''}>Айфон</option><option value="android"${(settings.phoneDevice || 'iphone') === 'android' ? ' selected' : ''}>Андроид</option><option value="keypad"${(settings.phoneDevice || 'iphone') === 'keypad' ? ' selected' : ''}>Кнопочный</option></select></div><div class="hud-theme-row" title="Целый экран, трещина или разбит — для сюжета."><label>Состояние экрана:</label> <select class="hud-theme-select-input" data-key="phoneCracks"><option value="off"${(settings.phoneCracks || 'off') === 'off' ? ' selected' : ''}>Целый</option><option value="light"${(settings.phoneCracks || 'off') === 'light' ? ' selected' : ''}>Трещина</option><option value="heavy"${(settings.phoneCracks || 'off') === 'heavy' ? ' selected' : ''}>Разбит</option></select></div><div class="hud-theme-row" title="Как выглядят часы на экране блокировки."><label>Часы блокировки:</label> <select class="hud-theme-select-input" data-key="phoneLockClock"><option value="classic"${(settings.phoneLockClock || 'classic') === 'classic' ? ' selected' : ''}>Обычные</option><option value="stacked"${(settings.phoneLockClock || 'classic') === 'stacked' ? ' selected' : ''}>В два ряда</option><option value="thin"${(settings.phoneLockClock || 'classic') === 'thin' ? ' selected' : ''}>Тонкие</option><option value="mono"${(settings.phoneLockClock || 'classic') === 'mono' ? ' selected' : ''}>Табло</option><option value="analog"${(settings.phoneLockClock || 'classic') === 'analog' ? ' selected' : ''}>Со стрелками</option></select></div><div class="hud-theme-row" title="Как выглядят уведомления на экране блокировки."><label>Стиль уведомлений:</label> <select class="hud-theme-select-input" data-key="phoneNotifStyle"><option value="stack"${(settings.phoneNotifStyle || 'stack') === 'stack' ? ' selected' : ''}>Стопка</option><option value="pill"${(settings.phoneNotifStyle || 'stack') === 'pill' ? ' selected' : ''}>Пилюля</option><option value="ring"${(settings.phoneNotifStyle || 'stack') === 'ring' ? ' selected' : ''}>Таймер-кольцо</option><option value="bubble"${(settings.phoneNotifStyle || 'stack') === 'bubble' ? ' selected' : ''}>Пузырь</option></select></div><div class="hud-theme-row" title="Сколько уведомлений видно на экране блокировки сразу."><label>Карточек уведомлений:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="phoneNotifMax" min="1" max="5" value="${s.phoneNotifMax}"> <span style="font-size:0.8em;opacity:0.7">${s.phoneNotifMax}</span></div></div>
          </div>
        </details>
        <details data-sec="memory" class="hud-smooth"><summary>🧠 Память</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Фон вкладки «Память» идёт переходом: цвет сверху и его плотность."><label>Фон сверху:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="memoryBgStart" value="${s.memoryBgStart}"><input type="range" class="hud-theme-range-input" data-key="memoryBgAlpha" min="0" max="100" value="${s.memoryBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет, в который фон «Памяти» переходит к низу."><label>Фон снизу:</label> <input type="color" class="hud-theme-color-input" data-key="memoryBgEnd" value="${s.memoryBgEnd}"></div>
            <div class="hud-theme-row" title="Цвет заголовков и свечения вкладки «Память»."><label>Акцент:</label> <input type="color" class="hud-theme-color-input" data-key="memoryAccent" value="${s.memoryAccent}"></div>
            <div class="hud-theme-row" title="Сила ореола у блоков «Памяти»."><label>Свечение:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="memoryGlowAlpha" min="0" max="100" value="${s.memoryGlowAlpha}"></div></div>
            <div class="hud-theme-row" title="Насколько размыт фон под блоками «Памяти»."><label>Размытие:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="memoryBlur" min="0" max="30" value="${s.memoryBlur}"><span style="font-size:0.8em;opacity:0.7">${s.memoryBlur}px</span></div></div>
          </div>
        </details>
        <details data-sec="intercepts" class="hud-smooth"><summary>📡 Перехваты</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет и плотность чужих переписок и звонков, которые подслушал персонаж."><label>Цвет перехватов:</label> <div class="hud-theme-flex"><input type="color" class="hud-theme-color-input" data-key="interceptColor" value="${s.interceptColor}"><input type="range" class="hud-theme-range-input" data-key="interceptBgAlpha" min="0" max="100" value="${s.interceptBgAlpha}"></div></div>
            <div class="hud-theme-row" title="Цвет кружка с числом новых перехватов."><label>Значок уведомлений:</label> <input type="color" class="hud-theme-color-input" data-key="badgeColor" value="${s.badgeColor}"></div>
          </div>
        </details>
        <details data-sec="fonts" class="hud-smooth"><summary>✍️ Шрифты и размеры</summary>
          <div class="hud-theme-grid">
            <div class="hud-theme-row" title="Цвет больших часов в полосе сверху."><label>Цвет часов:</label> <input type="color" class="hud-theme-color-input" data-key="clockColor" value="${s.clockColor}"></div>
            <div class="hud-theme-row" title="Шрифт больших часов в полосе сверху."><label>Шрифт часов:</label>
              <select class="hud-theme-select-input" data-key="fontClock">${makeFontOptions(s.fontClock)}</select>
            </div>
            <div class="hud-theme-row" title="Размер больших часов в полосе сверху. В свёрнутой полосе часы чуть меньше, но тоже меняются."><label>Размер часов:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeClock" min="20" max="60" value="${s.fontSizeClock}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeClock}px</span></div></div>
            
            <div class="hud-theme-row" title="Шрифт всего текста карточки."><label>Основной шрифт:</label>
              <select class="hud-theme-select-input" data-key="fontMain">${makeFontOptions(s.fontMain)}</select>
            </div>
            <div class="hud-theme-row" title="Размер основного текста карточки."><label>Размер текста:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeMain" min="10" max="22" value="${s.fontSizeMain}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeMain}px</span></div></div>
            
            <div class="hud-theme-row" title="Шрифт названий секций и вкладок."><label>Шрифт заголовков:</label>
              <select class="hud-theme-select-input" data-key="fontHeaders">${makeFontOptions(s.fontHeaders)}</select>
            </div>
            <div class="hud-theme-row" title="Размер названий секций."><label>Размер заголовков:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeHeaders" min="10" max="20" value="${s.fontSizeHeaders}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeHeaders}px</span></div></div>
            
            <div class="hud-theme-row" title="Шрифт записей дневника."><label>Шрифт дневника:</label>
              <select class="hud-theme-select-input" data-key="fontDiary">${makeFontOptions(s.fontDiary)}</select>
            </div>
          </div>
		  <div class="hud-theme-row" title="Размер текста записей дневника."><label>Размер дневника:</label> <div class="hud-theme-flex"><input type="range" class="hud-theme-range-input" data-key="fontSizeDiary" min="12" max="30" value="${s.fontSizeDiary}"> <span style="font-size:0.8em;opacity:0.7">${s.fontSizeDiary}px</span></div></div>
        </details>
`;
}

// Пункты, что пришли волной 3 отдельным разделом «Новое оформление», живут
// там, к чему относятся: окно и анимации — в «Интерфейсе», силуэт и почерк
// тела — у карты тела («Блоки: Близость»), углы — у секций, свет — у сцены.
// Группы «Блоки: …» — строки персонажа, затем вкладки в порядке игрока (tabs-order.js).
const группыПоВкладкам = () => порядокГрупп([...new Set(ВИДЫ_БЛОКОВ.filter(блокДоступен).map(б => б.группа))], settings);
// Ползунки и цвета применяются стилями на лету, но эти значения читает сама разметка
// телефона (число уведомлений, контраст значков): без пересборки правка была не видна.
const НУЖНА_СБОРКА = new Set(['phoneNotifMax', 'accentColor', 'cardBgStart', 'cardBgEnd', 'phoneBgStart', 'phoneBgEnd', 'phoneAccent']);
const пунктыИнтерфейса = () => [
  основа.выбор('autoAccentText', 'Акцент как текст', 'Если акцент темы или приглушённый текст плохо читается на карточке и её плашках (контраст ниже 4,5:1), такие надписи чуть темнеют или светлеют. Выбранный цвет не меняется — значок у цвета показывает контраст', [['on', 'Подправлять'], ['off', 'Как выбрано']]),
  основа.выбор('iconSet', 'Значки', 'Эмодзи или рисунки: только в свёрнутой шапке или по всей карточке', [['header', 'Рисунки в свёрнутой шапке'], ['emoji', 'Эмодзи везде'], ['svg', 'Рисунки везде']]),
  основа.выбор('iconStyle', 'Рисунок значков', 'Как нарисованы значки. Выбрали рисунок — он включается по всей карточке вместо эмодзи; «по теме» — пиксель в киберпанке, тушь в нуаре и Японии, округлые в каваи', [['auto', 'По теме'], ['line', 'Линия'], ['duotone', 'Два тона'], ['pixel', 'Пиксель'], ['ink', 'Тушь'], ['rounded', 'Округлые']]),
  основа.выбор('containerQueries', 'Узкая карточка', 'Карточка подстраивается под свою ширину, а не только под ширину окна: в узкой колонке чата на большом мониторе выглядит как на телефоне', [['off', 'Как раньше'], ['on', 'По ширине карточки']]),
  основа.выбор('wideLayout', 'Широкий экран', 'Как стоят блоки, когда чат на компьютере растянут во всю ширину. Окно вкладки тогда тоже выше, по размеру экрана; своё число — «Максимальная высота вкладок» в настройках. На телефоне и в узком чате ничего не меняется', [['rows', 'Широкие блоки, до трёх'], ['columns', 'Узкие колонки, до четырёх'], ['off', 'Как раньше']]),
  основа.выбор('startingStyle', 'Проявление вкладок', 'Плавное проявление средствами браузера вместо анимации (новые Chrome и Edge)', [['off', 'Как раньше'], ['on', 'Новое']]),
  основа.выбор('themeSwitchFade', 'Смена темы', 'Плавное растворение страницы при смене темы', [['off', 'Сразу'], ['on', 'Растворением']]),
  основа.выбор('customDetailMode', 'Окно кастомизации', 'Подробные разделы — за кнопкой «Подробно» или всё сразу, как раньше', [['split', 'Основное + «Подробно»'], ['flat', 'Всё сразу']]),
].join('');
const пунктыСилуэта = () => [
  основа.выбор('silhouetteLook', 'Силуэт карты тела', 'Тон кожи, волосы, сложение и шрамы — из описания внешности; у игрока — ещё «Мой облик» ниже', [['neutral', 'Нейтральный'], ['auto', 'По внешности']]),
  основа.выбор('silhouetteStyle', 'Вид тела на карте', 'Контур — тёмное тело и светящаяся линия цвета темы; тепловизор — тепло растекается по тёмно-синему телу; мягкий объём — тон кожи из описания, тень и свет', [['line', 'Контур'], ['thermal', 'Тепловизор'], ['soft', 'Мягкий объём']]),
  основа.выбор('silhouetteOutlines', 'Очертания на силуэте', 'Только линии — изгиб груди, паховые линии — там, где одежды нет или она это место открывает', [['on', 'Показывать'], ['off', 'Не показывать']]),
  `<p class="hud-custom-off"><span>Силуэт рисуется в видах карты «Спереди и сзади» и «Спереди» и у игрока, если выбран «Мой облик». Очертания видны там, где нет одежды.</span></p>`,
].join('');
// «Мой облик» — поля одного объекта settings.userLook, под «Блоками: Близость».
// Обличье эпохи: что эпоха переодела, поштучно — как в эпохе или как в
// современности (settings.eraModern, era.js ОБЛИЧЬЯ). Вид блока меняется в
// группах ниже, как всегда. Телефона здесь нет: с ним меняется и промт.
// Какой вид блока какая эпоха переодевает: ключ вида → { вид: ключ обличья }.
const ВИДЫ_ЭПОХИ = {
  bodyStateView: { batteries: 'body', flasks: 'flasks' }, ageView: { id: 'age' }, placeView: { crumbs: 'place' }, physView: { readout: 'phys' },
  scheduleView: { tickets: 'sched' }, trustView: { traffic: 'trust' }, linesView: { script: 'lines' }, statusView: { toggles: 'status' }, memoriesView: { polaroid: 'memories' },
};
// Варианты блока: «как в эпохе» (обличье эпохи без магии или при общедоступной
// магии), «как в современности» и — при скрытой магии — «под магию»:
// мир с виду обычный, а выбранный блок переодет (settings.eraMagic).
function вариантыОбличья(о) {
  return { эпохи: о.вид(эпоха(), магия()), подМагию: видПодМагию(о) };
}
const значениеОбличья = (ключ) => (современныйВид(ключ) ? 'modern' : подМагию(ключ) ? 'magic' : 'era');
const выборОбличья = (о, в, современно) => `<select class="hud-theme-select-input hud-era-look-input" data-era-look="${о.ключ}">`
  + (в.эпохи ? `<option value="era"${значениеОбличья(о.ключ) === 'era' ? ' selected' : ''}>Как в эпохе — ${escapeHtml(в.эпохи)}</option>` : `<option value="era"${значениеОбличья(о.ключ) === 'era' ? ' selected' : ''}>Обычный</option>`)
  + `<option value="modern"${значениеОбличья(о.ключ) === 'modern' ? ' selected' : ''}>${escapeHtml(современно)}</option>`
  + (в.подМагию ? `<option value="magic"${значениеОбличья(о.ключ) === 'magic' ? ' selected' : ''}>Под магию — ${escapeHtml(в.подМагию)}</option>` : '')
  + '</select>';
// Под выбором вида блока: этот вид в эпохе — её обличье, современный или под магию.
function обличьеВида(б) {
  return Object.entries(ВИДЫ_ЭПОХИ[б.ключ] || {}).map(([вид, ключ]) => {
    const о = ОБЛИЧЬЯ.find(x => x.ключ === ключ);
    if (!о || !б.виды[вид]) return '';
    const в = вариантыОбличья(о);
    if (!в.эпохи && !в.подМагию) return '';
    return `<div class="hud-theme-row hud-era-look-row"><label>${escapeHtml(`↳ «${б.виды[вид]}» в эпохе:`)}</label>${выборОбличья(о, в, `${б.виды[вид]} — как в современности`)}</div>`;
  }).join('');
}
const ИМЕНА_ЭПОХ = { modern: 'Современность', medieval: 'Средневековье', 'fantasy-medieval': 'Средневековое фэнтези', 'fantasy-modern': 'Современное фэнтези' };
function обликЭпохи() {
  const скрыта = магияСкрыта(), м = скрыта ? видМагииВМире() : магия();
  const ряды = ОБЛИЧЬЯ.map(о => [о, вариантыОбличья(о)]).filter(([, в]) => в.эпохи || в.подМагию);
  const имя = [ИМЕНА_ЭПОХ[скрыта ? база() : эпоха()] || '', скрыта ? 'магия скрыта' : '', видМагииВМире() === 'mixed' ? 'заклинания и врождённые силы' : м === 'grounded' ? 'врождённые силы' : м === 'high' ? 'заклинания' : ''].filter(Boolean).map(x => т(x)).join(', ');
  if (!ряды.length) return `<details class="hud-custom-sub hud-smooth hud-era-looks"><summary>Обличье эпохи</summary><div class="hud-theme-presets-note">В современности без магии блоки не переодеваются. Эпоха и магия выбираются в настройках HUD: «Быстрый старт» → «Мир».</div></details>`;
  return `<details class="hud-custom-sub hud-smooth hud-era-looks"><summary>Обличье эпохи: ${escapeHtml(имя)}</summary><div class="hud-theme-grid">`
    + ряды.map(([о, в]) => `<div class="hud-theme-row"><label>${escapeHtml(т(о.имя))}:</label>${выборОбличья(о, в, 'Как в современности')}</div>`).join('')
    + `</div><div class="hud-theme-presets-note">${скрыта ? 'Магия скрыта, поэтому мир с виду обычный. Любой блок можно всё же переодеть «под магию» — остальные останутся как есть. ' : 'Эпоха переодевает только эти виды. '}Блок можно вернуть к современному виду или сменить сам вид в группах ниже — тогда эпоха его не трогает. Телефон здесь не настраивается: с ним меняется и промт.</div></details>`;
}

function обликИгрока() {
  const облик = settings.userLook || {};
  const пункт = (ключ, подпись, варианты, сейчас) => `<div class="hud-theme-row"><label>${подпись}:</label><select class="hud-theme-select-input hud-userlook-input" data-look="${ключ}">`
    + варианты.map(([v, имя]) => `<option value="${v}"${String(сейчас ?? '') === v ? ' selected' : ''}>${имя}</option>`).join('') + '</select></div>';
  return `<details class="hud-custom-sub hud-smooth"><summary>Мой облик (силуэт игрока)</summary><div class="hud-theme-grid">`
    + пункт('кожа', 'Тон кожи', [['', 'Из описания'], ['0', 'Очень светлый'], ['1', 'Светлый'], ['2', 'Оливковый'], ['3', 'Смуглый'], ['4', 'Тёмный'], ['5', 'Очень тёмный']], облик.кожа)
    + пункт('волосы', 'Волосы', [['', 'Из описания'], ['чёрные', 'Чёрные'], ['тёмные', 'Тёмные'], ['каштановые', 'Каштановые'], ['русые', 'Русые'], ['светлые', 'Светлые'], ['платиновые', 'Платиновые'], ['пепельные', 'Пепельные'], ['рыжие', 'Рыжие'], ['с проседью', 'С проседью'], ['седые', 'Седые'], ['розовые', 'Розовые'], ['синие', 'Синие'], ['зелёные', 'Зелёные'], ['фиолетовые', 'Фиолетовые']], облик.волосы)
    + пункт('длина', 'Длина', [['', 'Из описания'], ['короткие', 'Короткие'], ['подбородок', 'До подбородка'], ['средние', 'До плеч'], ['длинные', 'Длинные'], ['спина', 'До лопаток'], ['пояс', 'До пояса'], ['бёдра', 'До бёдер'], ['колени', 'До колен'], ['нет', 'Без волос']], облик.длина)
    + пункт('вид', 'Причёска', [['', 'Из описания'], ['гладкие', 'Распущенные'], ['волны', 'Волны'], ['кудри', 'Кудри'], ['пучок', 'Пучок'], ['хвост', 'Хвост'], ['коса', 'Коса'], ['назад', 'Зачёсаны назад']], облик.вид)
    + пункт('сложение', 'Сложение', [['', 'Из описания'], ['хрупкое', 'Хрупкое'], ['среднее', 'Среднее'], ['крепкое', 'Крепкое'], ['пышное', 'Пышное']], облик.сложение)
    + `</div><div class="hud-theme-presets-note">Силуэт игрока виден в его вкладке во время близости: если здесь что-то выбрано или «Силуэт карты тела» — «По внешности». Модель ничего нового не пишет.</div></details>`;
}

// Что показать справа — по очереди: последний HUD из чата, большой
// пример, базовый пример. Если источник не разобрался или не собрался,
// берём следующий, чтобы окно открывалось и в чате без единого HUD.
// «Пример» в шапке окна: показать большой пример со всеми блоками, даже если
// в чате уже есть HUD. Только на время открытого окна, в настройки не идёт.
let толькоПример = false;

function источникиПросмотра() {
  const источники = [];
  let ctx = null;
  try { ctx = основа.getStContextSafe(); } catch (_) { /* Таверна ещё не готова */ }
  const чат = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
  let найдено = 0;
  for (let i = толькоПример ? -1 : чат.length - 1; i >= 0 && найдено < 3; i--) {
    const m = чат[i];
    if (!m || m.is_user || m.is_system || typeof m.mes !== 'string') continue;
    let блоки = [];
    try { блоки = hudБлоки(развернутьHUD(m.mes)); } catch (_) { continue; }
    for (let j = блоки.length - 1; j >= 0 && найдено < 3; j--, найдено++) {
      const текст = блоки[j].inner;
      источники.push({ откуда: 'последний HUD из чата', данные: () => parseHUDComplex(текст), индекс: i });
    }
  }
  let игрок = 'Вы';
  try { игрок = getSafeUserName() || 'Вы'; } catch (_) { /* имя не критично */ }
  const подставить = (т) => т.split('{{user}}').join(игрок);
  // К примеру — пример боя с раной и оружием: иначе вид вкладки «Бой» не настроить.
  const сБоем = (данные) => {
    if (!данные || settings.enableCombat === false) return данные;
    данные.combat = { ...пример().ПРИМЕР_БОЯ };
    const марк = (данные.characters || []).find(c => /Марк|Mark/.test(c['Имя'] || ''));
    if (марк) { марк['Болезни и травмы'] = (старина() && пример().ПРИМЕР_БОЯ_РАНЫ_СТАРИНЫ) || пример().ПРИМЕР_БОЯ_РАНЫ; марк['Инвентарь'] = английский() ? текстПримера('bat: cracked at the handle; folding knife: in the jacket pocket, hidden') : 'бита: треснула у рукояти; складной нож: в кармане куртки, спрятан'; }
    return данные;
  };
  // Силы фэнтези (render/powers.js): дары или школы магии, мана, чары или
  // эффекты, отдача — в эпохах фэнтези, свой набор на каждый уровень магии.
  const сСилами = (данные) => {
    const набор = заклинанияВМире() ? пример().ПРИМЕР_СИЛ_ЯВНО : пример().ПРИМЕР_СИЛ;
    if (!данные || !магияВМире() || !набор) return данные;
    for (const [начало, с] of Object.entries(набор)) {
      const ч = (данные.characters || []).find(c => String(c['Имя'] || '').startsWith(начало));
      if (!ч) continue;
      if (с.Ab && settings.powersAbilities !== false) ч['Способности'] = с.Ab;
      if (с.Ef && settings.powersEffects !== false) ч['Чары'] = с.Ef;
      if (с.mn && settings.powersMana !== false && ч['Состояние тела']) ч['Состояние тела'] = String(ч['Состояние тела']) + '; ' + с.mn;
      if (с.Ill && settings.powersBacklash !== false) ч['Болезни и травмы'] = [ч['Болезни и травмы'], с.Ill].filter(Boolean).join(' | ');
    }
    return данные;
  };
  // Плашка подготовки над вкладками в чате есть только у последнего ответа модели;
  // у примера её показываем всегда (index.js, __пример).
  const сПлашкой = (данные) => {
    if (!данные) return данные;
    Object.defineProperty(данные, '__пример', { value: true, configurable: true });
    // Доверие к игроку выросло за ход — чтобы «Сердечки у доверия» было на чём показать.
    const первый = (данные.characters || [])[0];
    if (первый && !первый.__сдвигиДоверия) Object.defineProperty(первый, '__сдвигиДоверия', { value: { [игрок]: { d: 3 } }, configurable: true });
    // Фракции примера — со своими выдуманными именами и прошлым ходом, а не с игроком
    // и персонажем из чата; строки — к кому велит настройка «Фракции».
    const ф = пример().ПРИМЕР_ФРАКЦИЙ;
    if (ф && данные.world && Array.isArray(данные.world.reputation)) {
      // Своя эпоха — свои фракции (средневековье, фэнтези), современность — строки примера.
      const эп = ф.эпохи && ф.эпохи[settings.era];
      if (эп) данные.world.reputation = [...эп.строки];
      const режим = settings.factions || 'user';
      const кому = (с) => String(с).split('|')[1]?.trim();
      const нужна = (с) => режим === 'both' || кому(с) === (режим === 'char' ? ф.персонаж : ф.игрок);
      данные.world.reputation = данные.world.reputation.filter(нужна);
      const дата = String((данные.scene && данные.scene['Дата']) || '');
      const закрыта = данные.world.reputation[1];
      Object.defineProperty(данные, '__фракцииПримера', { value: { игрок: ф.игрок, персонаж: ф.персонаж,
        // Одна группа примера — под замком игрока (render/faction-locks.js).
        замки: закрыта ? [{ кто: String(закрыта).split('|')[0].trim(), к: String(закрыта).split('|')[1]?.trim() || '', строка: закрыта, с: 0 }] : [],
        история: [...(эп ? эп.прошлое : ф.прошлое).map(х => ({ дата: х.дата, строки: х.строки.filter(нужна) })), { дата, строки: данные.world.reputation }] }, configurable: true });
    }
    // Конь примера (render/medieval-life.js): груз и силы — в лёгком режиме, корм, сбруя и постой — в расширенном.
    const р = вьючные(), лишнее = [...(р === 'off' ? ['Груз', 'Выносливость', 'Корм', 'Сбруя', 'Постой'] : р === 'light' ? ['Корм', 'Сбруя', 'Постой'] : []), ...(раныВкл() ? [] : ['Рана'])];
    if (лишнее.length) (данные.companions || []).forEach(п => { if (п && Array.isArray(п.extra)) п.extra = п.extra.filter(д => !лишнее.includes(д.key)); });
    // Вести примера с «откуда · когда · кто» — только при включённых вестях с задержкой.
    if (!вестиВНовостяхВкл() && данные.world && Array.isArray(данные.world.headlines)) данные.world.headlines = данные.world.headlines.map(с => (String(с).split('|').length >= 5 ? String(с).split('|').slice(0, 2).map(x => x.trim()).join(' | ') : с));
    return данные;
  };
  // И два прошлых хода для «Быта»: без них журнал примера из одного хода.
  const сБытом = (данные) => {
    if (данные) Object.defineProperty(данные, '__hudБытПрошлое', { value: пример().ПРИМЕР_БЫТА_ПРОШЛОЕ.map(т => parseHUDComplex(подставить(т))), configurable: true });
    return данные;
  };
  источники.push({ откуда: толькоПример ? 'пример со всеми блоками' : 'пример — в чате ещё нет HUD', данные: () => сПлашкой(сБытом(сСилами(сБоем(parseHUDComplex(подставить(пример().ПРИМЕР_HUD_ТЕКСТ)))))), семья: пример().ПРИМЕР_СЕМЬИ, мета: пример().ПРИМЕР_МЕТА });
  источники.push({ откуда: 'базовый пример — в чате ещё нет HUD', данные: () => parseHUDComplex(подставить(пример().БАЗОВЫЙ_HUD_ТЕКСТ)) });
  return источники;
}

// Якорь прокрутки — самый глубокий узел (до восьми уровней), который
// пересекает верхний край окна прокрутки, и насколько он ушёл за край.
// По нему прокрутка возвращается к тому же месту, даже если блок выше
// сменил вид и стал другой высоты: была на дереве — осталась на дереве.
function якорьПрокрутки(эл, корень) {
  const верх = эл.getBoundingClientRect().top + 1;
  let узел = эл, итог = null;
  for (let глубина = 0; глубина < 8; глубина++) {
    const под = Array.from(узел.children).find(р => { const r = р.getBoundingClientRect(); return r.height > 0 && r.top <= верх && r.bottom > верх; });
    if (!под) break;
    узел = под;
    итог = [основа.путьУзла(под, корень), верх - под.getBoundingClientRect().top];
  }
  return итог;
}

export function снятьПрокрутки(корень) {
  return [корень, ...корень.querySelectorAll('*')]
    .filter(эл => эл.scrollTop > 0 || эл.scrollLeft > 0)
    .map(эл => [основа.путьУзла(эл, корень), эл.scrollTop, эл.scrollLeft, эл.scrollHeight - эл.clientHeight, эл.scrollTop > 0 ? якорьПрокрутки(эл, корень) : null]);
}

// Узлы ищем спуском по пути (index.js, узелПути): раньше путь считался у
// каждого из ~1600 узлов карточки и у каждого читались размеры — четыре раза
// на пересборку, сотни миллисекунд на телефоне.
export function вернутьПрокрутки(корень, снимок) {
  if (!снимок || !снимок.length) return;
  for (const [путь, сверху, слева, было, якорьЗ] of снимок) {
    const эл = основа.узелПути(путь, корень);
    if (!эл || (эл.scrollHeight <= эл.clientHeight && эл.scrollWidth <= эл.clientWidth)) continue;
    эл.scrollLeft = слева;
    // Тот же узел под верхним краем — на то же место.
    const якорь = якорьЗ && основа.узелПути(якорьЗ[0], корень);
    if (якорь && эл.contains(якорь)) {
      эл.scrollTop += якорь.getBoundingClientRect().top - (эл.getBoundingClientRect().top + 1) + якорьЗ[1];
      continue;
    }
    // Якоря нет (разметка блока сменилась целиком) — держим ту же долю:
    // была середина — остаётся середина.
    const стало = эл.scrollHeight - эл.clientHeight;
    эл.scrollTop = было > 0 && Math.abs(стало - было) > 2 ? Math.round(сверху / было * стало) : сверху;
  }
}

// Граф отношений в «Памяти»: вид «Семья», масштаб и размер дерева живут на
// самом графе. Новая карточка их не знает — переносим со старой, иначе после
// смены любого вида дерево возвращалось к «Связям» другой высоты.
function перенестиГраф(старая, новая) {
  const старые = старая.querySelectorAll('.hud-rel-graph'), новые = новая.querySelectorAll('.hud-rel-graph');
  старые.forEach((с, i) => {
    const н = новые[i];
    if (!н) return;
    for (const к of ['famZoom', 'famFit', 'famManual']) if (с.dataset[к] !== undefined) н.dataset[к] = с.dataset[к];
    const сс = с.querySelector('.hud-fam-svg'), нс = н.querySelector('.hud-fam-svg');
    if (сс && нс && сс.style.width) { нс.style.width = сс.style.width; нс.style.height = сс.style.height; }
    const со = с.querySelector('.hud-fam-own'), но = н.querySelector('.hud-fam-own');
    if (со && но && со.style.getPropertyValue('--ft-zoom')) но.style.setProperty('--ft-zoom', со.style.getPropertyValue('--ft-zoom'));
    if (с.dataset.relMode !== 'family' || н.dataset.relMode === 'family') return;
    // Нажатие на «Семью» — тот же путь, что у игрока (events.js), но без
    // перехода к настройке: это не клик игрока.
    const кнопка = н.querySelector('.hud-rel-mode[data-rel-mode="family"]');
    if (!кнопка) return;
    const было = settings.customClickNav;
    settings.customClickNav = false;
    try { кнопка.click(); } finally { settings.customClickNav = было; }
  });
}

// Бесконечные украшения (ёжик, листья, звёзды) в новой карточке начинаются с
// первого кадра — вся карточка «дёргалась». Продолжаем с того же места.
function снятьАнимации(корень) {
  const итог = new Map();
  if (typeof корень.getAnimations !== 'function') return итог;
  for (const а of корень.getAnimations({ subtree: true })) {
    const цель = а.effect && а.effect.target;
    if (!а.animationName || !цель || а.currentTime == null) continue;
    итог.set(основа.путьУзла(цель, корень) + '|' + а.animationName, а.currentTime);
  }
  return итог;
}
// Возврат — по узлам из снимка (спуском по пути), а не путём каждой анимации
// новой карточки.
function вернутьАнимации(корень, снимок) {
  if (!снимок || !снимок.size || typeof корень.getAnimations !== 'function') return;
  const поУзлу = new Map();
  for (const [ключ, t] of снимок) {
    const черта = ключ.lastIndexOf('|');
    const путь = ключ.slice(0, черта);
    if (!поУзлу.has(путь)) поУзлу.set(путь, new Map());
    поУзлу.get(путь).set(ключ.slice(черта + 1), t);
  }
  const узлы = new Map();
  for (const [путь, имена] of поУзлу) { const цель = основа.узелПути(путь, корень); if (цель) узлы.set(цель, имена); }
  if (!узлы.size) return;
  // Второй вызов (кадром позже) не трогает уже возвращённые: идущая под мышью
  // анимация не должна отскочить назад.
  const готовы = снимок.готовы || (снимок.готовы = new WeakSet());
  // Один проход по анимациям; у ::before/::after target — сам узел.
  for (const а of корень.getAnimations({ subtree: true })) {
    if (готовы.has(а)) continue;
    const имена = а.animationName && а.effect && узлы.get(а.effect.target);
    if (!имена || !имена.has(а.animationName)) continue;
    готовы.add(а);
    try { а.currentTime = имена.get(а.animationName); } catch (_) { /* не все анимации дают себя двигать */ }
  }
}

// Данные источника и всё, что у примера своё вместо чата (до снятьПример).
function данныеИсточника(источник) {
  // У примера свои роды и беременность — до закрытия окна (conception.js).
  задатьПримерСемьи(источник.семья ? источник.семья() : null);
  // Анализ на ЗППП — тоже свой: иначе близость из примера записалась бы в данные чата.
  задатьХранилищеЗППП(источник.семья && пример().ПРИМЕР_ЗППП ? пример().ПРИМЕР_ЗППП() : null);
  // И свои данные чата: праздники, ярмарки, подготовка, правила места (sample-meta.js).
  задатьПримерМета(источник.мета ? источник.мета() : null);
  задатьПримерЗаметок(источник.семья && пример().ПРИМЕР_ЗАМЕТОК ? пример().ПРИМЕР_ЗАМЕТОК((() => { try { return getSafeUserName(); } catch (_) { return ''; } })()) : null);
  // Списки — от свежих к старым, как в карточке чата после склейки ходов.
  const данные = новыеСверху(источник.данные());
  if (!данные) throw new Error('пустой разбор');
  // Ступени доверия: у примера свои пары (потолок, замок), у хода из чата — пары чата.
  ступениДанных(данные, источник.индекс, данные.__пример ? ПРИМЕР_СТУПЕНЕЙ : null);
  // Тайный бросок «Заметили ли»: у примера — уже брошенный и открытый.
  задатьПримерКубика(данные.__пример ? ПРИМЕР_КУБИКА : null);
  // Момент хода и прошлые ходы — для часов сцены, следов и графиков, как в чате.
  привязатьИсторию(данные, источник.индекс);
  return данные;
}
function снятьПример() {
  задатьПримерСемьи(null);
  задатьХранилищеЗППП(null);
  задатьПримерКубика(null);
  задатьПримерЗаметок(null);
  задатьПримерМета(null);
}

/**
 * Карточка примера для превью размеров (size-preview.js): по одной вкладке каждого
 * названного вида, остальные — ярлыками. Содержимое вкладки собирается, когда её
 * открыли, как в чате: собрать(вид) → разметка вкладки или ''. Данные примера стоят
 * только на время сборки и карточкам чата не достаются. → { html, собрать } или null.
 */
export function карточкаПримера(вкладки) {
  if (document.getElementById('hud-custom-modal')?.classList.contains('is-open')) return null;
  const былПример = толькоПример, былиЗаготовки = основа.lastLazyThunks;
  толькоПример = true;
  try {
    for (const источник of источникиПросмотра()) {
      try {
        основа.lastLazyThunks = null;
        const html = основа.renderHUD(данныеИсточника(источник), { сТелефоном: true });
        const лист = document.createElement('template');
        лист.innerHTML = html || '';
        const карта = лист.content.querySelector('.hud-os-card');
        if (!карта) continue;
        const заготовки = основа.lastLazyThunks || {}, нужны = new Set(вкладки), ждут = {};
        for (const ярлык of карта.querySelectorAll('.hud-tabs-header .hud-tab')) {
          const место = карта.querySelector('#' + CSS.escape(ярлык.dataset.target || '')), вид = ярлык.dataset.tabId;
          ярлык.classList.remove('active');
          if (!место) continue;
          if (!нужны.delete(вид)) { место.remove(); continue; }
          if (место.classList.contains('hud-tab-lazy') && заготовки[место.id]) ждут[вид] = заготовки[место.id];
          место.classList.remove('active');
          место.dataset.szTab = ярлык.dataset.szTab = вид;
        }
        return { html: карта.outerHTML, собрать: (вид) => собратьВкладкуПримера(источник, ждут[вид]) };
      } catch (e) { console.warn('[HUD] превью размеров:', источник.откуда, e); }
    }
    return null;
  } finally { толькоПример = былПример; основа.lastLazyThunks = былиЗаготовки; снятьПример(); }
}

// Одна вкладка того же примера: его данные ставим снова и тут же снимаем.
function собратьВкладкуПримера(источник, заготовка) {
  if (!заготовка || document.getElementById('hud-custom-modal')?.classList.contains('is-open')) return '';
  const былПример = толькоПример, былиЗаготовки = основа.lastLazyThunks;
  толькоПример = true;
  try { данныеИсточника(источник); return заготовка() || ''; }
  catch (e) { console.warn('[HUD] превью размеров: вкладка', e); return ''; }
  finally { толькоПример = былПример; основа.lastLazyThunks = былиЗаготовки; снятьПример(); }
}

export function собратьПросмотр(окно) {
  const место = окно.querySelector('.hud-custom-preview-body');
  const ошибки = [];
  let html = '', откуда = '';
  for (const источник of источникиПросмотра()) {
    try {
      const данные = данныеИсточника(источник);
      основа.lastLazyThunks = null;
      // сТелефоном: при «Открывать телефон — только кнопкой» вкладки телефона в
      // карточках нет, а здесь её вид и настраивают.
      const готово = основа.renderHUD(данные, { сТелефоном: true });
      if (!готово || !/hud-os-card/.test(готово)) throw new Error('карточка не собралась');
      html = готово; откуда = источник.откуда;
      break;
    } catch (e) {
      ошибки.push(источник.откуда + ': ' + (e && e.message || String(e)));
      console.warn('[HUD] просмотр в «Кастомизации»:', источник.откуда, e);
    }
  }
  if (!html) {
    html = `<div class="hud-custom-error">Не удалось собрать HUD для просмотра. Настройки слева всё равно работают.<br><small>${escapeHtml(ошибки.join(' · '))}</small></div>`;
    откуда = 'просмотр недоступен';
  }
  // Вид до пересборки: открытая вкладка, экран телефона, раскрытое и
  // прокрутка — и окна, и каждого листающегося блока внутри карточки
  // (у тела карточки своя прокрутка). Смена вида цикла или секций не
  // должна отбрасывать к первой вкладке и к началу.
  const прежняя = место.querySelector('.hud-os-card');
  const состояние = прежняя ? основа.readCardUiState(место) : null;
  const внутри = прежняя ? снятьПрокрутки(прежняя) : [];
  const кадры = прежняя ? снятьАнимации(прежняя) : null;
  const снаружи = ['.hud-custom-preview', '.hud-custom-body', '.hud-custom-dialog', '.hud-custom-preview-body']
    .map(с => окно.querySelector(с)).filter(Boolean).map(узел => [узел, узел.scrollTop]);
  // Старая разметка остаётся поверх новой и растворяется: перекрёстный
  // переход без «провала» яркости и без скачка высоты. Узлы не переносим —
  // перенос сбросил бы их прокрутку, и старая карточка мигнула бы началом.
  // В лёгком виде (телефоны и сенсорные экраны, css/lite.css) — без
  // растворения: две полные карточки разом и лишние пересчёты старой там
  // ощутимо тормозят. Новая встаёт на место старой сразу, с той же вкладкой
  // и прокруткой (переходы в ней выключены — hud-swap-new ниже).
  const плавно = !document.documentElement.classList.contains('hud-lite');
  const старые = прежняя && плавно ? Array.from(место.children) : [];
  старые.forEach(узел => {
    узел.classList.add('hud-swap-old');
    узел.setAttribute('aria-hidden', 'true');
    узел.inert = true;
  });
  // Отложенные вкладки собираются по клику — способы их собрать живут на
  // самой карточке, как и в чате.
  const лень = основа.lastLazyThunks;
  основа.lastLazyThunks = null;
  if (старые.length) место.insertAdjacentHTML('afterbegin', html);
  else место.innerHTML = html;
  const карточка = место.querySelector('.hud-os-card:not(.hud-swap-old)');
  // Подмена без вспышки: пока новая карточка встаёт под старую, переходы
  // в ней выключены — открытая вкладка не проявляется заново из прозрачности,
  // кнопки вкладок не перекрашиваются. Иначе старая гасла, а новая ещё
  // только разгоралась, и карточка «моргала».
  if (карточка && прежняя) карточка.classList.add('hud-swap-new');
  if (карточка) {
    if (лень) карточка.__hudLazy = лень;
    пометитьЭффекты(карточка);
    // Вопросики пояснений — как в чате: их навешивают по готовому дереву.
    if (settings.showHints !== false) attachHelpMarks(карточка);
    const свёртка = карточка.querySelector(':scope > .hud-toggle-input');
    if (свёртка) свёртка.checked = true;
    if (состояние) {
      место.__hudUiState = { ...состояние, свёрнута: true };
      // Без своей раскладки: ниже карточку всё равно раскладываем (offsetHeight),
      // а две полные раскладки на пересборку — лишние сотни мс на телефоне.
      основа.applyCardUiState(место, { раскладкаПозже: true });
    }
    if (прежняя) {
      // Граф и дерево открытой вкладки — сразу, а не когда «покажутся»:
      // заготовка в 180px вместо дерева сбивала прокрутку и мелькала пустотой.
      карточка.querySelectorAll('.hud-tab-content.active [data-lazy-svg]').forEach(з => собратьРисунок(з));
      перенестиГраф(прежняя, карточка);
      // Возврат открытой вкладки запускает обычную плавную смену вкладки
      // (events.js, плавнаяСменаВкладки): панель проявляется из прозрачности,
      // тело едет по высоте. При подмене это и есть «моргание» — доводим сразу.
      if (typeof карточка.getAnimations === 'function') {
        for (const а of карточка.getAnimations({ subtree: true })) if (!а.animationName && !а.transitionProperty) try { а.finish(); } catch (_) { /* бесконечную не довести */ }
      }
      вернутьАнимации(карточка, кадры);
      void карточка.offsetHeight;
      setTimeout(() => карточка.classList.remove('hud-swap-new'), 60);
    }
    // Разложена с выключенными переходами — переходы обратно (applyCardUiState, раскладкаПозже).
    if (карточка.classList.contains('hud-restoring-view')) {
      void карточка.offsetHeight;
      карточка.classList.remove('hud-restoring-view');
    }
  }
  const вернуть = () => {
    if (карточка && карточка.isConnected) вернутьПрокрутки(карточка, внутри);
    снаружи.forEach(([узел, сверху]) => { узел.scrollTop = сверху; });
  };
  вернуть();
  if (прежняя) {
    // Отложенные рисунки и шрифты меняют высоту в первые кадры —
    // прокрутку ставим ещё раз, пока старая карточка растворяется.
    requestAnimationFrame(() => {
      вернуть();
      // Часть украшений (значки прогноза в «Мире», проявление вкладки) браузер
      // заводит только к этому кадру — им кадр возвращаем здесь.
      if (карточка && карточка.isConnected) вернутьАнимации(карточка, кадры);
      старые.forEach(узел => узел.classList.add('is-leaving'));
    });
    setTimeout(вернуть, 180);
    if (старые.length) setTimeout(() => { старые.forEach(узел => узел.remove()); вернуть(); }, 420);
  }
  окно.querySelector('.hud-custom-source').textContent = откуда;
  заполнитьКартинки(окно);
  // Далёкие от края части нового примера — не обсчитывать (подключитьПримерЗаКраем).
  спрятатьПримерПозже(окно, 500);
}

/* Чат на ПК под окном. Он виден сквозь затемнение, но каждая правка цвета или
   ползунка пересчитывает стили всей страницы, и больше половины этой работы —
   сообщения за краем чата, которых не видно. Пока окно открыто, браузер их не
   обсчитывает (content-visibility: auto). Высоту каждого держим ровно прежней,
   чтобы прокрутка не сдвинулась ни на пиксель. Видимые сообщения не трогаем
   совсем, поэтому чат под затемнением выглядит как раньше. На телефоне окно
   на весь экран, и чат прячется целиком (css/misc.css). */
/* Пример в окне виден лишь частично: окно показывает кусок карточки, а
   остальное ниже края. Каждая правка цвета или ползунка пересчитывает стили
   всей карточки, и на телефоне это девять десятых всей работы шага. Части
   примера, которые сейчас далеко за краем, браузер не обсчитывает
   (content-visibility: hidden). Размер каждой держим ровно прежним, поэтому
   ничего не сдвигается. При прокрутке части возвращаются заранее, ещё на
   подъезде к краю. Нажатие в примере (вкладка, «клик ведёт к настройке»)
   сначала возвращает всё, и пример работает как обычно. Заново прячем, когда
   берутся за настройки слева: именно тогда шаги идут один за другим. */
const ID_ПРИМЕРА_ЗА_КРАЕМ = 'hud-custom-preview-offscreen';
const МЕТКА_ЗА_КРАЕМ = 'data-hud-pv';
const заКраем = { правила: new Map(), счёт: 0, кадр: 0, таймер: 0, ширина: 0 };

function картаПримера(окно) {
  return окно && окно.classList.contains('is-open') ? окно.querySelector('.hud-custom-preview-body .hud-os-card:not(.hud-swap-old)') : null;
}
// Видимая часть примера и запас вокруг: в запасе ничего не прячем, оттуда
// часть возвращается раньше, чем покажется.
function областьПримера(окно) {
  const прокрутка = окно.querySelector('.hud-custom-preview');
  if (!прокрутка) return null;
  const r = прокрутка.getBoundingClientRect();
  const верх = Math.max(r.top, 0), низ = Math.min(r.bottom, window.innerHeight || r.bottom);
  if (!(низ > верх)) return null;
  const запас = Math.max(200, (низ - верх) / 2);
  return { верх, низ, отВерх: верх - запас, доНиз: низ + запас };
}
function записатьПравилаЗаКраем() {
  let ст = document.getElementById(ID_ПРИМЕРА_ЗА_КРАЕМ);
  if (!заКраем.правила.size) { if (ст) ст.remove(); return; }
  if (!ст) { ст = document.createElement('style'); ст.id = ID_ПРИМЕРА_ЗА_КРАЕМ; document.head.appendChild(ст); }
  ст.textContent = [...заКраем.правила.values()].join('\n');
}
/** Вернуть все спрятанные части примера (или только из старой карточки — без разницы: метки снимаются везде). */
function вернутьПримерЦеликом() {
  for (const эл of document.querySelectorAll(`#hud-custom-modal [${МЕТКА_ЗА_КРАЕМ}]`)) эл.removeAttribute(МЕТКА_ЗА_КРАЕМ);
  заКраем.правила.clear();
  записатьПравилаЗаКраем();
}
// Части, подъехавшие к краю при прокрутке или растяжке, — обратно.
function вернутьБлизкие(окно) {
  const область = областьПримера(окно);
  if (!область) return;
  let было = false;
  for (const эл of окно.querySelectorAll(`[${МЕТКА_ЗА_КРАЕМ}]`)) {
    const r = эл.getBoundingClientRect();
    if (r.bottom >= область.отВерх && r.top <= область.доНиз) {
      заКраем.правила.delete(эл.getAttribute(МЕТКА_ЗА_КРАЕМ));
      эл.removeAttribute(МЕТКА_ЗА_КРАЕМ);
      было = true;
    }
  }
  if (было) записатьПравилаЗаКраем();
}
// content-visibility не действует на строчные куски, ячейки таблиц и SVG.
const годитсяДляПропуска = (с) => !/^(none|contents|inline|ruby|table-)/.test(с.display) || /^inline-(block|flex|grid)$/.test(с.display);
function спрятатьПримерЗаКраем(окно) {
  const карта = картаПримера(окно);
  if (!карта) return;
  const область = областьПримера(окно);
  if (!область) return;
  // Метки старой карточки (после пересборки) больше не нужны.
  for (const [ид] of заКраем.правила) if (!окно.querySelector(`[${МЕТКА_ЗА_КРАЕМ}="${ид}"]`)) заКраем.правила.delete(ид);
  // Сначала только чтения — раскладка считается один раз, — потом записи.
  const найдено = [];
  const обойти = (эл, глуб) => {
    for (const ч of эл.children) {
      if (ч.hasAttribute(МЕТКА_ЗА_КРАЕМ) || ч instanceof SVGElement) continue;
      const r = ч.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (r.bottom < область.отВерх || r.top > область.доНиз) {
        // Мелочь прятать незачем: выигрыша нет, а метка — запись в DOM.
        if (ч.getElementsByTagName('*').length < 3) continue;
        const с = getComputedStyle(ч);
        if (!годитсяДляПропуска(с) || с.position === 'fixed' || с.contentVisibility !== 'visible') continue;
        найдено.push([ч, r, с]);
        continue;
      }
      // Целиком на виду — внутри прятать нечего; на границе — смотрим глубже.
      if (глуб < 14 && !(r.top >= область.верх && r.bottom <= область.низ)) обойти(ч, глуб + 1);
    }
  };
  обойти(карта, 0);
  if (!найдено.length) return;
  const размеры = найдено.map(([ч, r, с]) => {
    const w = r.width - (parseFloat(с.paddingLeft) || 0) - (parseFloat(с.paddingRight) || 0) - (parseFloat(с.borderLeftWidth) || 0) - (parseFloat(с.borderRightWidth) || 0);
    const h = r.height - (parseFloat(с.paddingTop) || 0) - (parseFloat(с.paddingBottom) || 0) - (parseFloat(с.borderTopWidth) || 0) - (parseFloat(с.borderBottomWidth) || 0);
    // В колонке flex с ограниченной высотой часть без содержимого сжалась бы.
    const родитель = ч.parentElement ? getComputedStyle(ч.parentElement) : null;
    const колонка = родитель && /flex/.test(родитель.display) && /column/.test(родитель.flexDirection);
    return [ч, Math.max(0, w), Math.max(0, h), колонка];
  });
  for (const [ч, w, h, колонка] of размеры) {
    const ид = String(++заКраем.счёт);
    ч.setAttribute(МЕТКА_ЗА_КРАЕМ, ид);
    заКраем.правила.set(ид, `#hud-custom-modal [${МЕТКА_ЗА_КРАЕМ}="${ид}"]{content-visibility:hidden;contain-intrinsic-size:${w.toFixed(2)}px ${h.toFixed(2)}px${колонка ? ';flex-shrink:0' : ''}}`);
  }
  записатьПравилаЗаКраем();
}
function спрятатьПримерПозже(окно, мс) {
  clearTimeout(заКраем.таймер);
  // Пересборка дорисовывает рисунки и шрифты ещё в первые кадры (собратьПросмотр
  // ставит прокрутку повторно на 180 и 420 мс) — меряем после.
  заКраем.таймер = setTimeout(() => { заКраем.таймер = 0; requestAnimationFrame(() => { try { спрятатьПримерЗаКраем(окно); } catch (e) { вернутьПримерЦеликом(); console.warn('[HUD] пример за краем:', e); } }); }, мс);
}
function подключитьПримерЗаКраем(окно) {
  const прокрутка = окно.querySelector('.hud-custom-preview');
  const настройки = окно.querySelector('.hud-custom-settings');
  if (!прокрутка || !настройки) return;
  const ближеПозже = () => {
    if (заКраем.кадр || !заКраем.правила.size) return;
    заКраем.кадр = requestAnimationFrame(() => { заКраем.кадр = 0; вернутьБлизкие(окно); });
  };
  // scroll не всплывает: ловим на погружении — и окно примера, и прокрутки внутри карточки.
  прокрутка.addEventListener('scroll', ближеПозже, { capture: true, passive: true });
  // Граница примера и настроек на телефоне и размер окна. Ширина поменялась —
  // поменялась раскладка всей карточки, прежние размеры частей неверны.
  // Высота самой карточки (шрифт, отступы, тема) — спрятанное снизу могло
  // подъехать к краю без всякой прокрутки.
  const тело = окно.querySelector('.hud-custom-preview-body');
  if (typeof ResizeObserver === 'function') {
    const набл = new ResizeObserver(() => {
      const ш = Math.round(прокрутка.clientWidth);
      if (ш !== заКраем.ширина) { заКраем.ширина = ш; if (заКраем.правила.size) вернутьПримерЦеликом(); return; }
      ближеПозже();
    });
    набл.observe(прокрутка);
    if (тело) набл.observe(тело);
  }
  // Нажатие в примере — до его обработчиков: вкладки и переходы видят всю карточку.
  // Фокус в примере (Tab с клавиатуры) — тоже: спрятанное браузер пропускает
  // при переходе по Tab, и часть кнопок проскочила бы.
  const вернутьВсё = () => { if (заКраем.правила.size) вернутьПримерЦеликом(); };
  прокрутка.addEventListener('click', вернутьВсё, { capture: true });
  прокрутка.addEventListener('focusin', вернутьВсё, { capture: true });
  // Взялись за настройку — прячем заново (у части, вернувшейся при прокрутке, могли появиться свои далёкие куски).
  let прошлый = 0;
  const заново = () => {
    const сейчас = performance.now();
    if (сейчас - прошлый < 300 || заКраем.таймер) return;
    прошлый = сейчас;
    try { спрятатьПримерЗаКраем(окно); } catch (e) { вернутьПримерЦеликом(); console.warn('[HUD] пример за краем:', e); }
  };
  ['pointerdown', 'keydown', 'focusin'].forEach(тип => настройки.addEventListener(тип, заново, { capture: true, passive: true }));
}

const ID_ЧАТА_ЗА_КРАЕМ = 'hud-custom-offscreen-chat';
function убратьЧатЗаКраем() {
  const ст = document.getElementById(ID_ЧАТА_ЗА_КРАЕМ);
  if (ст) ст.remove();
}
function спрятатьЧатЗаКраем() {
  убратьЧатЗаКраем();
  const чат = document.getElementById('chat');
  if (!чат || typeof CSS === 'undefined' || !CSS.supports || !CSS.supports('content-visibility', 'auto')) return;
  if (typeof matchMedia === 'function' && matchMedia('(max-width: 800px)').matches) return;
  const вид = чат.getBoundingClientRect();
  if (!вид.height) return;
  // С запасом в высоту чата: сообщения у самого края браузер всё равно рисует.
  const запас = вид.height;
  const правила = [];
  // Только чтения, без записей между ними: раскладка считается один раз.
  // flex-shrink: 0 — #chat у Таверны колонка flex, и сообщение без
  // содержимого для раскладки иначе сжалось бы почти в ноль.
  for (const mes of чат.querySelectorAll(':scope > .mes[mesid]')) {
    const r = mes.getBoundingClientRect();
    if (!r.height || (r.bottom > вид.top - запас && r.top < вид.bottom + запас)) continue;
    const с = getComputedStyle(mes);
    // Свёрнутое сообщение занимает высоту содержимого — без полей и рамки.
    const h = r.height - (parseFloat(с.paddingTop) || 0) - (parseFloat(с.paddingBottom) || 0) - (parseFloat(с.borderTopWidth) || 0) - (parseFloat(с.borderBottomWidth) || 0);
    if (!(h >= 0)) continue;
    правила.push(`#chat > .mes[mesid="${CSS.escape(mes.getAttribute('mesid'))}"]{content-visibility:auto;contain-intrinsic-height:auto ${h.toFixed(2)}px;flex-shrink:0}`);
  }
  if (!правила.length) return;
  const ст = document.createElement('style');
  ст.id = ID_ЧАТА_ЗА_КРАЕМ;
  ст.textContent = правила.join('\n');
  document.head.appendChild(ст);
}

export function закрытьКастомизацию() {
  const окно = document.getElementById('hud-custom-modal');
  if (!окно || !окно.classList.contains('is-open')) return;
  окно.classList.remove('is-open');
  document.documentElement.classList.remove('hud-custom-open');
  // Сообщения за краем — снова как обычно, до перерисовки карточек чата ниже.
  убратьЧатЗаКраем();
  снятьПример();
  основа.сверитьЗначокЗаглушки();
  // Раскрытый граф из примера живёт в body — убираем его вместе с окном.
  document.querySelectorAll('.hud-rel-graph.is-expanded').forEach(г => {
    const дом = г._hudRelHome && г._hudRelHome.parent;
    if (дом && окно.contains(дом)) {
      г.remove();
      document.querySelectorAll('.hud-rel-graph-backdrop').forEach(ф => ф.classList.remove('visible'));
    }
  });
  // Правую карточку убираем: в ней тысяча узлов, а окно закрыто.
  окно.querySelector('.hud-custom-preview-body').innerHTML = '';
  clearTimeout(заКраем.таймер); заКраем.таймер = 0;
  вернутьПримерЦеликом();
  if (основа.видыМенялись) { основа.видыМенялись = false; основа.перерисоватьКарточкиЧата(); }
}

/* Граница просмотра и настроек на телефоне — её саму тянут пальцем вверх и
   вниз: просмотр от 10 до 90 % окна, остальное — настройки. Без отдельных
   кнопок: под линией — невидимая полоса под палец, при касании линия
   подсвечивается. Доля помнится на устройстве; со стрелками — по 5 %. */
const КЛЮЧ_ГРАНИЦЫ = 'hud-custom-split';
function подключитьГраницу(окно) {
  const тело = окно.querySelector('.hud-custom-body');
  const просмотр = окно.querySelector('.hud-custom-preview');
  const черта = окно.querySelector('.hud-custom-split');
  if (!тело || !просмотр || !черта) return;
  let доля = NaN;
  try { доля = parseFloat(localStorage.getItem(КЛЮЧ_ГРАНИЦЫ)); } catch (_) { доля = NaN; }
  // Высоту ставим в пикселях от тела окна: проценты от строки flex-колонки
  // мобильный браузер считает не всегда (см. css/misc.css, max-width: 800px).
  const поставить = () => {
    if (!Number.isFinite(доля) || getComputedStyle(черта).display === 'none') { просмотр.style.height = ''; return; }
    доля = Math.max(0.1, Math.min(0.9, доля));
    const h = тело.clientHeight - черта.offsetHeight;
    if (h > 0) просмотр.style.height = Math.round(доля * h) + 'px';
    черта.setAttribute('aria-valuenow', String(Math.round(доля * 100)));
  };
  const запомнить = () => { try { localStorage.setItem(КЛЮЧ_ГРАНИЦЫ, String(доля)); } catch (_) { /* хранилище недоступно */ } };
  окно.__hudГраница = поставить;
  let тяга = null;
  черта.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    const r = тело.getBoundingClientRect();
    тяга = { id: e.pointerId, верх: r.top, высота: r.height - черта.offsetHeight };
    try { черта.setPointerCapture(e.pointerId); } catch (_) { /* старый браузер */ }
    черта.classList.add('is-drag');
  });
  черта.addEventListener('pointermove', (e) => {
    if (!тяга || e.pointerId !== тяга.id || тяга.высота <= 0) return;
    доля = (e.clientY - тяга.верх) / тяга.высота;
    поставить();
  });
  const конец = () => { if (!тяга) return; тяга = null; черта.classList.remove('is-drag'); запомнить(); };
  черта.addEventListener('pointerup', конец);
  черта.addEventListener('pointercancel', конец);
  черта.addEventListener('lostpointercapture', конец);
  черта.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (!Number.isFinite(доля)) доля = просмотр.offsetHeight / Math.max(1, тело.clientHeight - черта.offsetHeight);
    доля += e.key === 'ArrowDown' ? 0.05 : -0.05;
    поставить();
    запомнить();
  });
  if (typeof window.addEventListener === 'function') window.addEventListener('resize', поставить);
}

export function открытьКастомизацию() {
  let окно = document.getElementById('hud-custom-modal');
  if (!окно) {
    окно = document.createElement('div');
    окно.id = 'hud-custom-modal';
    окно.className = 'hud-custom-overlay';
    окно.innerHTML = `<div class="hud-custom-dialog" role="dialog" aria-modal="true" aria-labelledby="hud-custom-title">
        <header class="hud-custom-head">
          <b id="hud-custom-title">🎨 Кастомизация HUD</b>
          <span class="hud-custom-source"></span>
          <button type="button" class="hud-custom-linknav" aria-pressed="${settings.customClickNav !== false}" aria-label="Клик ведёт к настройке" title="Нажмите на любую часть примера — откроется настройка, которая за неё отвечает">🎯<span> Клик ведёт к настройке</span></button>
          <button type="button" class="hud-custom-sample" aria-pressed="false" title="Показать большой пример со всеми блоками вместо HUD из чата">Пример</button>
          <button type="button" class="hud-custom-refresh" title="Взять свежий HUD из чата">↻</button>
          <button type="button" class="hud-custom-close" aria-label="Закрыть">✕</button>
        </header>
        <div class="hud-custom-body">
          <aside class="hud-custom-settings" aria-label="Настройки вида"><div class="hud-theme-panel active"></div></aside>
          <div class="hud-custom-split" role="separator" aria-orientation="horizontal" aria-label="Граница просмотра и настроек: тяните вверх или вниз" aria-valuemin="10" aria-valuemax="90" tabindex="0"></div>
          <section class="hud-custom-preview" aria-label="Просмотр HUD"><div class="hud-custom-preview-body mes_text"></div></section>
        </div>
      </div>`;
    document.body.appendChild(окно);
    // Свайп по ползунку или просмотру не должен листать варианты ответа
    // Таверны: она ловит касания на всём документе.
    guardTouchSwipe(окно);
    подключитьГраницу(окно);
    // Вкладки: порядок, закрепление, скрытие (customize-tabs.js).
    подключитьВкладки(окно, основа, () => собратьПросмотр(окно));
    // Прищепки: какие плашки первые (block-pins-ui.js).
    подключитьРазделПрищепок(окно, основа, () => собратьПросмотр(окно));
    // Бюджет считаем, когда раздел открыли: двадцать с лишним сборок
    // инструкции незачем делать при каждом открытии окна.
    // Поиск по окну сам раскрывает найденные разделы (customize-easy.js) — тогда
    // не считаем: подсчёт бюджета — секунда на ПК и до пяти на телефоне на
    // каждую букву. Считаем, когда раздел открыли нажатием (мышь, палец, Enter).
    окно.addEventListener('click', (e) => {
      const заголовок = e.target.closest && e.target.closest('summary');
      const d = заголовок && заголовок.parentElement;
      if (d && d.matches('.hud-custom-budget, .hud-custom-tabs')) d.__hudРукой = true;
    }, true);
    // Список «Картинки темы по одной» — когда его раздел раскрыли (заполнитьКартинки).
    // Поиск и «Подробно» показывают разделы и без toggle — после них тоже.
    окно.addEventListener('toggle', (e) => {
      const d = e.target;
      if (d && d.open && d.querySelector && d.querySelector('.hud-scene-pieces[data-stale]')) заполнитьКартинки(окно);
    }, true);
    let картинкиПослеПоиска = 0;
    окно.addEventListener('input', (e) => {
      if (!e.target.matches || !e.target.matches('.hud-custom-search')) return;
      clearTimeout(картинкиПослеПоиска);
      картинкиПослеПоиска = setTimeout(() => { if (окно.querySelector('.hud-scene-pieces[data-stale]')) заполнитьКартинки(окно); }, 250);
    });
    окно.addEventListener('toggle', (e) => {
      const d = e.target;
      if (!d || !d.matches || !d.matches('.hud-custom-budget, .hud-custom-tabs')) return;
      const рукой = d.__hudРукой === true;
      d.__hudРукой = false;
      if (!d.open) return;
      if (!рукой && d.closest('.hud-custom-searching')) return;
      const тело = окно.querySelector('.hud-custom-budget-body');
      Promise.resolve(основа.посчитатьБюджет && основа.посчитатьБюджет()).then(итог => {
        if (!итог) return;
        if (тело) тело.innerHTML = основа.разметкаБюджета(итог);
        задатьЦены(итог);
        const сп = окно.querySelector('.hud-ct-list'); if (сп) сп.innerHTML = списокВкладок();
      }).catch(err => { if (тело) тело.textContent = 'Не посчиталось: ' + (err && err.message || err); });
    }, true);
    // Тема из файла меняет и вкладки: старый список записал бы прежний порядок.
    document.addEventListener('hud-theme-changed', (e) => { const сп = e.detail && e.detail.настройки && окно.querySelector('.hud-ct-list'); if (сп) сп.innerHTML = списокВкладок(); });
    // Значки контраста: пересчёт после того, как общий обработчик полей
    // (events.js, на body — он срабатывает позже окна) записал значение.
    let значкиЖдут = 0;
    const значкиПозже = () => { if (значкиЖдут) return; значкиЖдут = requestAnimationFrame(() => { значкиЖдут = 0; обновитьЗначкиКонтраста(окно.querySelector('.hud-custom-settings')); }); };
    ['input', 'change', 'click'].forEach(тип => окно.addEventListener(тип, значкиПозже));
    const кНастройке = (e) => нажатиеВПримере(окно, e, () => { const панель = окно.querySelector('.hud-custom-settings .hud-theme-panel'); if (панель) задатьОткрыто(панель, true); });
    // Скрытая запись («О ней», подтекст) открывается сама и дальше нажатие не
    // пускает (events.js, переключитьПелену): подсказку настроек показываем раньше.
    window.addEventListener('click', (e) => { if (e.target?.closest?.('.hud-deep, .hud-wash, .hud-sv') && !e.target.closest('a, button, .hud-lore-btn') && окно.contains(e.target)) кНастройке(e); }, true);
    окно.addEventListener('click', (e) => {
      if (e.target === окно || e.target.closest('.hud-custom-close')) { закрытьКастомизацию(); return; }
      const режимСсылок = e.target.closest('.hud-custom-linknav');
      if (режимСсылок) { settings.customClickNav = settings.customClickNav === false; режимСсылок.setAttribute('aria-pressed', String(settings.customClickNav)); основа.saveSettings(); return; }
      const кусок = e.target.closest('[data-piece]');
      if (кусок) { переключитьКартинку(кусок, () => { основа.applyThemeColors(); основа.saveSettings(); }); return; }
      if (e.target.closest('.hud-theme-preset')) setTimeout(() => заполнитьКартинки(окно), 500);
      кНастройке(e);
      const подробно = e.target.closest('.hud-detail-toggle');
      if (подробно) { переключитьПодробно(подробно, основа.saveSettings); заполнитьКартинки(окно); return; }
      if (e.target.closest('.hud-custom-refresh')) собратьПросмотр(окно);
      const пример = e.target.closest('.hud-custom-sample');
      if (пример) {
        толькоПример = !толькоПример;
        пример.setAttribute('aria-pressed', String(толькоПример));
        пример.classList.toggle('is-on', толькоПример);
        собратьПросмотр(окно);
        return;
      }
      // «Минимализм»: один цвет, без значков, одинаковый крой и ни одного
      // украшения из тем. Что стояло до него, запоминаем (minimalBackup) —
      // «Отменить «Минимализм»» возвращает именно это, а не заводские значения; виды
      // блоков оно ставит по умолчанию.
      // Запоминаем заново, если с прошлого «Минимализма» что-то меняли руками:
      // иначе отмена вернула бы давнее состояние, а не то, что было сейчас.
      if (e.target.closest('.hud-custom-minimal-btn, .hud-custom-rich-btn, .hud-custom-default-btn, .hud-custom-auto-btn')) запомнитьШаг('', [...Object.keys(МИНИМАЛИЗМ),
        ...[...окно.querySelectorAll('details[data-sec="views"] [data-key]')].map(п => п.dataset.key)]);
      const минимализм = !!e.target.closest('.hud-custom-minimal-btn');
      const ужеМинимально = Object.entries(МИНИМАЛИЗМ).every(([к, v]) => settings[к] === v);
      if (минимализм && (!settings.minimalBackup || !ужеМинимально)) settings.minimalBackup = Object.fromEntries(Object.keys(МИНИМАЛИЗМ).map(к => [к, settings[к]]));
      // Без запомненного — все украшения к заводским значениям, а не только
      // цвета и значки: иначе рамки, бумага и печати оставались выключенными.
      const заводские = Object.fromEntries(Object.keys(МИНИМАЛИЗМ).map(к => [к, defaultSettings[к]]).filter(([, v]) => v !== undefined));
      // И виды блоков — по умолчанию: заводской вид, а где его нет, первый
      // в списке (тот, что подписан «как было»). Плюс бельё и цикл — они в тех же
      // разделах «Блоки». Сетка секретов и влечение под циклом — не вид, они в основных настройках.
      const видыБлоков = Object.fromEntries([
        ...ВИДЫ_БЛОКОВ.map(б => [б.ключ, defaultSettings[б.ключ] ?? Object.keys(б.виды)[0]]),
        ...['underwearView', 'cycleView'].filter(к => defaultSettings[к] !== undefined).map(к => [к, defaultSettings[к]]),
      ]);
      const как_было = e.target.closest('.hud-custom-rich-btn')
        ? { ...заводские, pillColors: 'smart', pillIcons: 'on', pillStyle: 'fields', ...(settings.minimalBackup || {}), ...видыБлоков } : null;
      if (как_было) delete settings.minimalBackup;
      // «Стандартные: виды блоков и украшения»: заводские значения всего, что настраивается в «Виде блоков»
      // и «Новом оформлении», плюс «Отображение» — не то, что выбрал игрок.
      const поУмолчанию = e.target.closest('.hud-custom-default-btn') ? (() => {
        const ключи = new Set([...Object.keys(МИНИМАЛИЗМ), ...Object.keys(видыБлоков),
          ...[...окно.querySelectorAll('details[data-sec="views"] [data-key]')].map(п => п.dataset.key)]);
        delete settings.minimalBackup;
        // У большинства видов блоков заводского значения нет: раньше кнопка их пропускала.
        return Object.fromEntries([...ключи].map(к => [к, видыБлоков[к] ?? defaultSettings[к]]).filter(([, v]) => v !== undefined));
      })() : null;
      const набор = минимализм ? { ...МИНИМАЛИЗМ }
        : поУмолчанию ? поУмолчанию
        : как_было ? как_было
        : e.target.closest('.hud-custom-auto-btn') ? { ...Object.fromEntries([...КЛЮЧИ_АВТО, ...Object.values(КЛЮЧИ_МЕСТ)].map(к => [к, 'auto'])), avatarDeco: 'theme', headerOrnament: 'theme' } : null;
      if (набор) {
        Object.assign(settings, набор);
        for (const [ключ, значение] of Object.entries(набор)) document.querySelectorAll(`[data-key="${ключ}"]`).forEach(поле => { if (поле.type === 'checkbox') поле.checked = значение === true || значение === 'on'; else поле.value = значение; });
        основа.saveSettings(); основа.applyThemeColors();
        основа.видыМенялись = true;
        собратьПросмотр(окно);
      }
    });
    // Вид блоков меняет саму разметку — правую карточку собираем заново.
    // Значение в настройки к этому моменту уже записал общий обработчик
    // полей темы (events.js: событие input приходит раньше change).
    // «Мой облик»: поля одного объекта settings.userLook, не отдельные ключи.
    окно.addEventListener('change', (e) => {
      const поле = e.target.closest && e.target.closest('.hud-userlook-input');
      if (!поле) return;
      запомнитьШаг('userLook', ['userLook']);
      settings.userLook = { ...(settings.userLook || {}), [поле.dataset.look]: поле.value };
      основа.saveSettings();
      основа.видыМенялись = true;
      собратьПросмотр(окно);
    });
    // Обличье эпохи: блок как в эпохе, как в современности или под магию.
    окно.addEventListener('change', (e) => {
      const поле = e.target.closest && e.target.closest('.hud-era-look-input');
      if (!поле) return;
      запомнитьШаг('', ['eraModern', 'eraMagic']);
      const ключ = поле.dataset.eraLook;
      const было = { ...(settings.eraModern || {}) }, магией = { ...(settings.eraMagic || {}) };
      if (поле.value === 'modern') было[ключ] = true; else delete было[ключ];
      if (поле.value === 'magic') магией[ключ] = true; else delete магией[ключ];
      settings.eraModern = было;
      settings.eraMagic = магией;
      // Колдовские переменные цвета — на корне (era.js отметитьЭпоху), стили — по требованию.
      отметитьЭпоху();
      // Тот же выбор стоит и в «Обличье эпохи», и под видом блока — держим их вместе.
      окно.querySelectorAll(`.hud-era-look-input[data-era-look="${поле.dataset.eraLook}"]`).forEach(с => { с.value = поле.value; });
      основа.saveSettings();
      основа.видыМенялись = true;
      собратьПросмотр(окно);
    });
    окно.addEventListener('change', (e) => {
      if (!e.target.closest('.hud-custom-rerender') && !НУЖНА_СБОРКА.has(e.target.dataset && e.target.dataset.key)) return;
      основа.видыМенялись = true;
      // Рисунок значков виден только у рисунков, а не у эмодзи: выбрали рисунок —
      // включаем и сами рисунки. Вернуть эмодзи — строкой «Значки» рядом.
      if (e.target.dataset.key === 'iconStyle' && e.target.value !== 'auto' && settings.iconSet !== 'svg') {
        settings.iconSet = 'svg';
        document.querySelectorAll('select[data-key="iconSet"]').forEach(п => { п.value = 'svg'; });
        основа.applyThemeColors(); основа.saveSettings();
      }
      собратьПросмотр(окно);
      // Плоское окно или «Подробно» — пересобираем саму панель.
      if (e.target.dataset.key === 'customDetailMode') {
        const панель = окно.querySelector('.hud-custom-settings .hud-theme-panel');
        const прокрутка = панель.closest('.hud-custom-settings').scrollTop;
        панель.innerHTML = разметкаПанелиТемы();
        разложитьПодробно(панель);
        обновитьЗначкиКонтраста(панель);
        подключитьЛёгкостьОкна(панель);
        // Раскрыть, где стоял переключатель: «Вид блоков» → «Интерфейс».
        for (let d = панель.querySelector('[data-key="customDetailMode"]')?.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
        панель.closest('.hud-custom-settings').scrollTop = прокрутка;
      }
    });
    // Escape сперва закрывает то, что открыто поверх окна: граф, снимок, вопрос.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.querySelector('.hud-rel-graph.is-expanded, .hud-modal-overlay, dialog[open]')) закрытьКастомизацию();
    });
    подключитьПримерЗаКраем(окно);
  }
  // До записей на страницу: замер сообщений не заставляет раскладывать её лишний раз.
  try { спрятатьЧатЗаКраем(); } catch (e) { убратьЧатЗаКраем(); console.warn('[HUD] чат под окном:', e); }
  окно.classList.add('is-open');
  document.documentElement.classList.add('hud-custom-open');
  // Граница просмотра и настроек — по запомненной доле, когда окно видно.
  if (окно.__hudГраница) requestAnimationFrame(окно.__hudГраница);
  // Панель пересобираем при каждом открытии: значения — из текущих настроек.
  // Окно уже открыто: сбой панели или просмотра не делает кнопку «мёртвой».
  const панель = окно.querySelector('.hud-custom-settings .hud-theme-panel');
  try {
    панель.innerHTML = разметкаПанелиТемы();
    // Основное сверху, тонкие разделы — за «Подробно»; сбой оставляет окно плоским.
    разложитьПодробно(панель);
    try { обновитьЗначкиКонтраста(панель); } catch (e) { console.warn('[HUD] значки контраста:', e); }
    // «?» у рядов и поиск по окну (customize-easy.js).
    подключитьЛёгкостьОкна(панель);
  } catch (e) {
    console.error('[HUD] панель кастомизации:', e);
    панель.innerHTML = `<div class="hud-custom-error">Панель не собралась: ${escapeHtml(e && e.message || String(e))}</div>`;
  }
  try { собратьПросмотр(окно); } catch (e) {
    console.error('[HUD] просмотр кастомизации:', e);
    окно.querySelector('.hud-custom-preview-body').innerHTML = `<div class="hud-custom-error">Просмотр не собрался: ${escapeHtml(e && e.message || String(e))}</div>`;
  }
  окно.querySelector('.hud-custom-close').focus();
}
