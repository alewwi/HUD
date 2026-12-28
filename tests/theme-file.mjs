// hud-manager/tests/theme-file.mjs
//
// Файл темы (theme-file.js): едет весь вид, кроме картинок; числа из ползунков
// не теряются; чужой файл не кладёт в настройки лишнего; «Виды блоков»
// возвращает одни виды.
// node tests/theme-file.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, append() {}, appendChild() {} });
globalThis.document = { createElement: узел, createElementNS: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null, addEventListener() {}, head: узел(), body: узел() };
globalThis.SillyTavern = { getContext: () => ({ chat: [] }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const м = (ф) => import(pathToFileURL(path.join(КОРЕНЬ, ф)).href + '?v=' + ВЕРСИЯ);
const текст = (ф) => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8');

const { settings, defaultSettings, темаВида, настройка, сценаВМесте } = await м('settings.js');
const Ф = await м('theme-file.js');
const { ВИДЫ_БЛОКОВ } = await м('render/views.js');
const { КЛЮЧИ_ПАНЕЛИ } = await м('events.js');
const { КЛЮЧИ_ПРЕСЕТА } = await м('render/phone-settings.js');
const { КЛЮЧИ_ВИДА_ЧАТА } = await м('chat-looks.js');

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно); } else console.log('✓', что); };
const равны = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const файл = (vars, ещё = {}) => Ф.parseThemeFile(JSON.stringify({ format: 'tavernos-theme', label: 'Т', ...ещё, vars }));

// --- Полнота: каждая настройка вида — в файле ---------------------------------
{
  const панель = текст('customize.js');
  const ключи = [...new Set([...панель.matchAll(/(?:основа\.выбор\('|data-key=")([A-Za-z]+)/g)].map(x => x[1]))];
  // Поведение окна (бюджет, контейнеры, анимация появления и смены темы) — не вид.
  const неВид = new Set(['bgImage', 'customDetailMode', 'bgOpacity', 'bgScale', 'bgOffsetY', 'avatarScale', 'avatarOffsetX', 'avatarOffsetY', 'tokenBudget', 'containerQueries', 'wideLayout', 'startingStyle', 'themeSwitchFade']);
  const мимо = [...ключи, ...КЛЮЧИ_ПАНЕЛИ, ...КЛЮЧИ_ПРЕСЕТА, ...ВИДЫ_БЛОКОВ.map(б => б.ключ)].filter(к => !Ф.КЛЮЧИ_ФАЙЛА.includes(к) && !неВид.has(к));
  проверить('каждая настройка окна «Кастомизация» едет в файле темы', ключи.length > 80 && !мимо.length, мимо.join(', '));
  // Вид чата — тот же вид: сверяем и с его списком. Не едут эпоха и выбор темы.
  const неТема = new Set([...неВид, 'era', 'fantasyMagic', 'magicPresence', 'techLevel', 'modernComms', 'themePreset', 'themePalette', 'tavernThemeVars', 'tavernAuto', 'tavernBefore', 'themeBefore', 'themeBase', 'minimalBackup', 'customThemeFile']);
  const мимоЧата = КЛЮЧИ_ВИДА_ЧАТА().filter(к => !Ф.КЛЮЧИ_ФАЙЛА.includes(к) && !неТема.has(к));
  проверить('всё, что чат помнит как вид, едет в файле темы', !мимоЧата.length, мимоЧата.join(', '));
  const лишнее = Ф.КЛЮЧИ_ФАЙЛА.filter(к => /^enable|Prompt|ProfileId|Tokens|Lorebook|^era$|Img$|^bgImage$|^avatarOverrides|^userLook|^customStats|^chatLooks/i.test(к));
  проверить('картинок, эпохи, запроса к модели и личного в файле нет', !лишнее.length, лишнее.join(', '));
}

// --- Туда и обратно -------------------------------------------------------------
{
  const было = structuredClone(settings);
  Object.assign(settings, { themePreset: 'witch', accentColor: '#d9a6b8', glowAlpha: '138', sceneHidden: ['cottage:h'], weightView: 'silhouette', headerStyle: 'banner', sectionSkin: 'auto', verticalName: 'auto',
    tabOrder: ['phone', 'character'], tabHidden: ['dreams'], phoneBubbleStyle: 'tail', phoneDock: ['messages'], phoneWidgets: [{ k: 'next', s: 's' }], moonPhase: false, showHints: false, iconSet: 'svg',
    eraModern: { body: true }, bgImage: 'data:image/png;base64,AAAA', avatarScale: 170, era: 'medieval', userLook: { кожа: 'светлая' } });
  const снимок = Ф.themeSnapshot('Проверка');
  const разбор = Ф.parseThemeFile(JSON.stringify(снимок));
  const потеряно = Object.keys(снимок.vars).filter(к => !равны(снимок.vars[к], разбор.vars[к]));
  проверить('всё, что записано в файл, из файла и ставится', Object.keys(снимок.vars).length > 200 && !потеряно.length, потеряно.join(', '));
  const в = разбор.vars;
  проверить('число из ползунка доезжает числом', в.glowAlpha === 138);
  проверить('виды блоков, вкладки, телефон и подписи доезжают', в.weightView === 'silhouette' && равны(в.tabOrder, ['phone', 'character']) && равны(в.tabHidden, ['dreams']) && в.phoneBubbleStyle === 'tail'
    && равны(в.phoneDock, ['messages']) && равны(в.phoneWidgets, [{ k: 'next', s: 's' }]) && в.moonPhase === false && в.showHints === false && в.iconSet === 'svg' && равны(в.eraModern, { body: true }));
  проверить('вид, который не выбирали, едет заводским', ВИДЫ_БЛОКОВ.every(б => в[б.ключ] in б.виды) && в.ageView === 'classic');
  проверить('«Авто» раскрыто по теме, у «Ведьмы» — лунное стекло', в.sectionSkin === 'moonglass' && в.verticalName === 'off');
  проверить('облик готовой темы едет её именем', снимок.base === 'witch' && разбор.base === 'witch');
  проверить('картинка, её кадр, эпоха и свой облик не едут', !['bgImage', 'avatarScale', 'era', 'userLook', 'customTheme', 'themePreset'].some(к => к in снимок.vars));

  // Тема встала у получателя: облик основы работает и под «Своей».
  settings.customTheme = { label: 'Т', icon: '★', base: 'witch', file: true, vars: в }; settings.themeBase = { id: 'witch', pal: '' }; settings.themePreset = 'custom'; settings.sectionSkin = 'auto';
  проверить('«Своя» с основой берёт облик и «Авто» основы', темаВида() === 'witch' && настройка('sectionSkin') === 'moonglass' && Ф.themeSnapshot('Т').base === 'witch');
  settings.customTheme = { label: 'Т', icon: '★', base: 'witch', vars: {} }; settings.themeBase = null;
  проверить('«Своя» без основы — без облика готовых тем', темаВида() === 'custom' && настройка('sectionSkin') === '' && !('base' in Ф.themeSnapshot('Т')));
  for (const к of Object.keys(settings)) delete settings[к];
  Object.assign(settings, было);
}

// --- Старый файл и чужой файл -----------------------------------------------------
{
  const старый = файл({ accentColor: '#d9a6b8', glowAlpha: '138', bgOpacity: '40', avatarOffsetX: '12', sceneHidden: ['japan:t'] });
  проверить('старый файл: числа строкой приняты, кадр чужих картинок — нет', старый.vars.glowAlpha === 138 && равны(старый.vars.sceneHidden, ['japan:t']) && !('bgOpacity' in старый.vars) && !('avatarOffsetX' in старый.vars) && старый.base === '');
  const зло = '"><img src=x onerror=alert(1)>';
  const в = файл({ accentColor: '#112233', weightView: зло, ageView: 'constructor', sectionSkin: зло, iconSet: зло, tabOrder: [зло, 'phone', 7], tabHidden: 'phone', phoneHomeOrder: [зло, 'w:next'], phoneWidgets: [{ k: зло, s: зло }],
    sceneHidden: [зло], eraModern: { [зло]: true, body: 'да' }, glowAlpha: '1e9999', moonPhase: 'x', phoneLockColor: зло, showHints: 'нет', memoryMaxHeight: 9e9, nsfwPrompt: 'always', enablePhone: false, themePreset: 'witch',
    customTheme: {}, chatLooks: {}, bgImage: 'http://x/y.png' }, { base: зло }).vars;
  проверить('чужой файл: разметка, чужие id и лишние поля не проходят', ['weightView', 'ageView', 'sectionSkin', 'iconSet', 'tabHidden', 'glowAlpha', 'moonPhase', 'phoneLockColor', 'showHints', 'nsfwPrompt', 'enablePhone', 'themePreset', 'customTheme', 'chatLooks', 'bgImage'].every(к => !(к in в))
      && в.memoryMaxHeight === 1500 && !JSON.stringify(в).includes('<') && равны(в.tabOrder, ['phone']) && равны(в.phoneHomeOrder, ['w:next']), JSON.stringify(в));
  {
    // Числа — в пределах ползунков и полей настроек.
    const ч = файл({ accentColor: '#112233', cardBgAlpha: 900, phoneBlur: -5, phoneHeight: 5000, tabMaxHeight: 50, memoryMaxHeight: 0, fontSizeMain: 99, phoneLockScale: 10 }).vars;
    проверить('чужой файл: числа зажаты в пределы ползунков', ч.cardBgAlpha === 100 && ч.phoneBlur === 0 && ч.phoneHeight === 1200 && ч.tabMaxHeight === 200 && ч.memoryMaxHeight === 0 && ч.fontSizeMain === 22 && ч.phoneLockScale === 60, JSON.stringify(ч));
    // Таблица пределов совпадает с самими ползунками.
    const исходники = ['customize.js', 'render/phone-settings.js'].map(текст).join('\n');
    const разные = [];
    for (const м2 of исходники.matchAll(/<input[^>]*data-key="([A-Za-z0-9]+)"[^>]*min="(-?[0-9.]+)"[^>]*max="(-?[0-9.]+)"/g)) {
      const п = Ф.ПРЕДЕЛЫ_ЧИСЕЛ[м2[1]];
      if (п && (п[0] !== Number(м2[2]) || п[1] !== Number(м2[3]))) разные.push(м2[1]);
    }
    for (const м2 of исходники.matchAll(/ползунок\('([A-Za-z0-9]+)', (-?[0-9.]+), (-?[0-9.]+)/g)) {
      const п = Ф.ПРЕДЕЛЫ_ЧИСЕЛ[м2[1]];
      if (п && (п[0] !== Number(м2[2]) || п[1] !== Number(м2[3]))) разные.push(м2[1]);
    }
    const безПредела = Ф.КЛЮЧИ_ФАЙЛА.filter(к => typeof defaultSettings[к] === 'number' && !Ф.ПРЕДЕЛЫ_ЧИСЕЛ[к]);
    проверить('пределы чисел файла — как у ползунков, и есть у каждого числа', !разные.length && !безПредела.length, [...разные, ...безПредела].join(', '));
    const п = файл({ accentColor: '#112233', tokenBudget: 1, containerQueries: false, startingStyle: false, themeSwitchFade: false }).vars;
    проверить('поведение окна из файла не ставится и в файл не едет', ['tokenBudget', 'containerQueries', 'startingStyle', 'themeSwitchFade'].every(к => !(к in п) && !Ф.КЛЮЧИ_ФАЙЛА.includes(к)));
    const былаКарта = settings.enableHeatMap;
    settings.enableHeatMap = false;
    const выкл = Ф.видыПоУмолчанию().bodyMapView;
    settings.enableHeatMap = true;
    const вкл = Ф.видыПоУмолчанию().bodyMapView;
    settings.enableHeatMap = былаКарта;
    проверить('«Виды блоков»: карта тела без тепловой — список', выкл === 'list' && вкл !== 'list');
  }
  проверить('основа — только готовая тема HUD', файл({ accentColor: '#112233' }, { base: зло }).base === '' && файл({ accentColor: '#112233' }, { base: 'vamp' }).base === 'vamp');
  проверить('не тема — null', Ф.parseThemeFile('') === null && Ф.parseThemeFile('[]') === null && Ф.parseThemeFile('{"vars":{"x":1}}') === null && Ф.parseThemeFile('null') === null);
  проверить('прототип не читается и не портится', Ф.parseThemeFile('{"vars":{"__proto__":{"accentColor":"#000000"}}}') === null && ({}).accentColor === undefined);
}

// Слова, которые есть у любого объекта: таблицы видов и рисунков отдали бы по ним функцию.
{
  const злые = {};
  for (const к of Ф.КЛЮЧИ_ФАЙЛА) злые[к] = к === 'sceneBar' ? 'img:constructor' : ['avatarDeco', 'headerOrnament'].includes(к) ? 'scene:constructor' : 'constructor';
  const р = Ф.parseThemeFile(JSON.stringify({ vars: { ...злые, accentColor: '#112233', tabOrder: ['constructor'], phoneDock: ['toString'], sceneHidden: ['valueOf:h'] } }));
  проверить('«constructor» и подобные слова из файла не проходят ни в одно поле', !JSON.stringify(р.vars).match(/constructor|toString|valueOf/), JSON.stringify(р.vars));
  проверить('рисунок темы с таким именем не роняет HUD', ['constructor', 'img:constructor', 'toString'].every(v => сценаВМесте('t', v) === null));
  проверить('палитра основы: только настоящая', файл({ accentColor: '#112233' }, { base: 'darkroom', palette: 'sepia' }).pal === 'sepia' && файл({ accentColor: '#112233' }, { base: 'darkroom', palette: 'constructor' }).pal === '' && файл({ accentColor: '#112233' }, { palette: 'sepia' }).pal === '');
}

// --- Свой вид под темой из файла: ушли с неё — вернулся ---------------------------------
{
  const было = structuredClone(settings);
  const ставим = (vars) => { const п = Ф.видДоТемы(Object.keys(vars)); Object.assign(settings, structuredClone(vars)); settings.themePreset = 'custom'; settings.minimalBackup = null; Ф.записатьВидДоТемы(Object.keys(vars), п); };
  Object.assign(settings, { themePreset: 'vamp', accentColor: '#111111', ageView: 'x-свой', tabOrder: ['phone'], showHints: true, minimalBackup: { pillIcons: 'on' }, cardRadius: 7 });
  delete settings.weightView;
  ставим({ accentColor: '#222222', weightView: 'silhouette', ageView: 'x-свой', tabOrder: ['character'], showHints: false, cardRadius: 7, moonPhase: !settings.moonPhase });
  проверить('в записи только то, что тема поменяла (общее — всегда), цветов нет', равны(Object.keys(settings.themeBefore).sort(), ['minimalBackup', 'moonPhase', 'showHints', 'tabOrder', 'weightView']));
  settings.moonPhase = 'руками';
  Ф.вернутьВидДоТемы();
  проверить('ушли — вид вернулся, чего не было — убрано, правка руками осталась', settings.weightView === undefined && равны(settings.tabOrder, ['phone']) && settings.showHints === true && settings.cardRadius === 7 && равны(settings.minimalBackup, { pillIcons: 'on' }) && settings.moonPhase === 'руками' && settings.themeBefore === null);

  // «★ Сохранить свою» поверх старого файла с одними цветами: виды и телефон игрока целы.
  Object.assign(settings, { themePreset: 'vamp', weightView: 'silhouette', tabOrder: ['phone'], phoneDock: ['messages'] });
  ставим({ accentColor: '#222222', cardRadius: 9 });
  settings.customTheme = { file: true, vars: Ф.снимокТемы().vars };
  Ф.записатьВидДоТемы(Object.keys(settings.customTheme.vars), { ...Ф.видДоТемы(Ф.КЛЮЧИ_ФАЙЛА) });
  Ф.вернутьВидДоТемы();
  проверить('«★» поверх темы из файла не стирает свои виды, вкладки и телефон', settings.weightView === 'silhouette' && равны(settings.tabOrder, ['phone']) && равны(settings.phoneDock, ['messages']) && settings.cardRadius === 7);
  // Правку запомнили в теме — с темой она и уходит.
  ставим({ weightView: 'scales', accentColor: '#222222' });
  settings.weightView = 'classic'; Ф.записатьВидДоТемы(['weightView'], { weightView: 'scales' }); Ф.вернутьВидДоТемы();
  проверить('запомненная правка темы из файла уходит вместе с ней', settings.weightView === 'silhouette');
  settings.themePreset = 'custom'; settings.themeBefore = { weightView: 'старый формат', nsfwPrompt: ['always', 'never'] }; const п = settings.nsfwPrompt = 'always';
  Ф.вернутьВидДоТемы();
  проверить('чужое и непонятное в записи ничего не трогает', settings.weightView === 'silhouette' && settings.nsfwPrompt === п && settings.themeBefore === null);
  for (const к of Object.keys(settings)) delete settings[к];
  Object.assign(settings, было);
}
{
  const чата = new Set(КЛЮЧИ_ВИДА_ЧАТА(true));
  проверить('всё, что ставит тема из файла, бывает видом одного чата', !Ф.КЛЮЧИ_ФАЙЛА.filter(к => !чата.has(к)).length && !Ф.ОБЩИЕ_КЛЮЧИ.filter(к => КЛЮЧИ_ВИДА_ЧАТА().includes(к) || !Ф.КЛЮЧИ_ФАЙЛА.includes(к)).length, Ф.КЛЮЧИ_ФАЙЛА.filter(к => !чата.has(к)).join());
}

// --- «⟲ Виды блоков» -----------------------------------------------------------------
{
  const в = Ф.видыПоУмолчанию();
  проверить('виды по умолчанию — у каждого блока', ВИДЫ_БЛОКОВ.every(б => в[б.ключ] in б.виды) && в.weightView === 'classic' && в.tempoView === defaultSettings.tempoView && равны(в.eraModern, {}));
  проверить('цвета, украшения, рисунки и вкладки «Виды блоков» не трогает', !['accentColor', 'fontMain', 'sectionSkin', 'headerStyle', 'themeScene', 'headerOrnament', 'avatarDeco', 'pillStyle', 'tabOrder', 'phoneBubbleStyle', 'themePreset'].some(к => к in в));
  const к = текст('customize.js'), е = текст('events.js');
  проверить('кнопка стоит у тем и у видов, есть «Шаг назад»', (к.match(/data-theme-act="views"/g) || []).length === 2 && /act === 'views'\) \{\s+запомнитьШаг\('', Object\.keys\(видыПоУмолчанию\(\)\)\);/.test(е));
  проверить('«Дефолт» возвращает и виды без заводского значения', к.includes('map(к => [к, видыБлоков[к] ?? defaultSettings[к]])'));
}

console.log(`
проверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
