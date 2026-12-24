// hud-manager/tests/chat-looks.mjs
//
// Своё оформление у каждого чата (chat-looks.js): вид запоминается за чатом,
// в котором его поменяли, и возвращается при переходе; чат без своего вида
// получает общий; промпты и блоки не переносятся; вид можно взять из другого
// чата и вернуть общий. Свой вид лежит и в самом чате (chat_metadata): его
// не затрёт копия настроек с другого устройства; сохранение, пришедшее до
// смены вида, не пишет прежний вид в новый чат.
// node tests/chat-looks.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, append() {}, appendChild() {} });
globalThis.document = { createElement: узел, createElementNS: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null, addEventListener() {}, head: узел(), body: узел() };
let чат = 'Нора - 2026-11-01@10h00m', имя = 'Нора';
// Метаданные у каждого чата свои, как в Таверне.
const метаданные = {};
let записейЧата = 0, грузится = false;
// Пока Таверна грузит чат: id уже новый, сообщений нет, метаданные — пустая заготовка.
globalThis.SillyTavern = { getContext: () => ({ chat: грузится ? [] : [{ mes: '' }], getCurrentChatId: () => чат, name2: имя, chatMetadata: грузится ? {} : чат ? (метаданные[чат] ||= {}) : {}, saveMetadataDebounced: () => { записейЧата++; } }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const м = (ф) => import('file:///' + path.join(КОРЕНЬ, ф).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
const { settings } = await м('settings.js');
const В = await м('chat-looks.js');

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно); } else console.log('✓', что); };

const тосты = [];
let перерисовок = 0, сохранений = 0;
const сохранить = () => { сохранений++; В.запомнитьВидЧата(); };
В.подключитьВидЧатов({ saveSettings: сохранить, applyThemeColors() {}, перерисовать: () => перерисовок++, showHudToast: (т, з) => тосты.push(з) });

const ключи = В.КЛЮЧИ_ВИДА_ЧАТА();
проверить('в вид входят эпоха, тема, палитра, шрифты, виды блоков', ['era', 'themePreset', 'themePalette', 'fontMain', 'iconSet', 'sectionSkin'].filter(k => k in settings || k === 'era').every(k => ключи.includes(k)) && ключи.some(k => /View$/.test(k)), ключи.filter(k => /^(era|theme|font|icon)/.test(k)).join());
проверить('картинка фона, промпты, блоки и лимиты в вид не входят', !['bgImage', 'nsfwPrompt', 'enableDiary', 'enablePhone', 'hudMaxTokens', 'tokenBudget', 'chatLooks', 'lookCommon', 'lookPerChat'].some(k => ключи.includes(k)));

// Чат А: вид не меняли — своего вида нет.
settings.era = 'modern'; settings.themePreset = 'cyberpunk'; settings.enableDiary = true;
В.видЧатаПриСмене();
сохранить();
проверить('без правок вида свой вид у чата не появляется', !settings.chatLooks[чат] && settings.lookCommon && settings.lookCommon.themePreset === 'cyberpunk');
settings.enableDiary = false; сохранить();
проверить('правка не вида (дневник) тоже не создаёт вид чата', !settings.chatLooks[чат]);

// Поменяли вид в А — он запомнился за А.
settings.era = 'medieval'; settings.themePreset = 'medieval'; сохранить();
const А = чат;
проверить('правка вида запоминается за открытым чатом', settings.chatLooks[А]?.vars.era === 'medieval' && settings.chatLooks[А].vars.themePreset === 'medieval' && settings.chatLooks[А].name === 'Нора');
проверить('при первом своём виде — подсказка', тосты.includes('Оформление этого чата'));
проверить('свой вид записан и в сам чат', метаданные[А]?.[В.КЛЮЧ_В_ЧАТЕ]?.vars?.themePreset === 'medieval' && записейЧата > 0);

// Чат Б без своего вида — общий.
чат = 'Ида - 2026-11-02@12h00m'; имя = 'Ида';
В.видЧатаПриСмене();
проверить('чат без своего вида получает общий', settings.era === 'modern' && settings.themePreset === 'cyberpunk');
проверить('общие настройки при смене чата не трогаются', settings.enableDiary === false);
проверить('смена вида перерисовывает карточки', перерисовок > 0);

// Свой вид в Б, назад в А.
settings.themePreset = 'kawaii'; сохранить();
const Б = чат;
чат = А; имя = 'Нора';
В.видЧатаПриСмене();
проверить('назад в первый чат — его вид вернулся', settings.era === 'medieval' && settings.themePreset === 'medieval');
чат = Б; имя = 'Ида';
В.видЧатаПриСмене();
проверить('во второй — его вид', settings.era === 'modern' && settings.themePreset === 'kawaii');

// Взять вид из А в Б.
В.взятьВид(А);
проверить('вид другого чата берётся в открытый', settings.era === 'medieval' && settings.themePreset === 'medieval' && settings.chatLooks[Б].vars.era === 'medieval');
проверить('исходный чат не меняется', settings.chatLooks[А].vars.themePreset === 'medieval');

// Вернуть общий в Б.
В.вернутьОбщий();
проверить('«Вернуть общее» — свой вид забыт, общий на месте', !settings.chatLooks[Б] && settings.era === 'modern' && settings.themePreset === 'cyberpunk');

// Сделать общим.
settings.themePreset = 'noir'; сохранить();
В.сделатьОбщим();
проверить('«Сделать общим» — вид становится общим', settings.lookCommon.themePreset === 'noir');

// Забыть вид из списка.
В.забытьВид(А);
проверить('вид чата можно убрать из списка', !settings.chatLooks[А]);

// Стартовый экран: правки — в общий вид.
чат = ''; В.видЧатаПриСмене(); settings.themePreset = 'ocean'; сохранить();
проверить('без открытого чата правки идут в общий вид', settings.lookCommon.themePreset === 'ocean' && !settings.chatLooks['']);

// Сохранение до смены вида: чат уже другой, вид в настройках — прежнего.
чат = 'Нора - 2026-11-01@10h00m'; имя = 'Нора'; В.видЧатаПриСмене();
settings.noImages = 'on'; settings.bgDragon = 'on'; сохранить();
const Н = чат;
проверить('у чата свой вид: без картинок и с драконом', settings.chatLooks[Н].vars.noImages === 'on' && settings.chatLooks[Н].vars.bgDragon === 'on');
чат = Б; имя = 'Ида'; грузится = true;
const записейДо = записейЧата;
settings.headerOrnament = 'off'; сохранить();   // чат грузится, CHAT_CHANGED ещё не дошёл
проверить('пока чат грузится, вид не пишется ни в чат, ни в список', записейЧата === записейДо && settings.noImages === 'on' && settings.chatLooks[Б]?.vars?.noImages !== 'on');
грузится = false;
settings.headerOrnament = 'theme'; сохранить();   // загрузился, CHAT_CHANGED ещё не дошёл
проверить('сохранение до смены вида не пишет прежний вид в новый чат', settings.chatLooks[Б]?.vars?.noImages !== 'on' && settings.noImages !== 'on' && settings.bgDragon !== 'on');
В.видЧатаПриСмене();
settings.noImages = 'off'; settings.bgDragon = 'off'; сохранить();
проверить('правка в другом чате не трогает вид первого', settings.chatLooks[Н].vars.noImages === 'on' && settings.chatLooks[Н].vars.bgDragon === 'on');

// Другое устройство затёрло настройки: списка видов нет, вид — в самом чате.
const затёрто = structuredClone(settings.chatLooks);
settings.chatLooks = {};
чат = Н; имя = 'Нора'; В.видЧатаПриСмене();
проверить('вид чата возвращается из самого чата, если список затёрт', settings.noImages === 'on' && settings.bgDragon === 'on' && settings.chatLooks[Н]?.vars?.bgDragon === 'on');
// В списке запись свежее, чем в чате (чат не успел сохраниться) — берётся она и пишется в чат.
settings.chatLooks[Н] = { name: 'Нора', at: Date.now() + 5000, vars: { ...затёрто[Н].vars, bgDragon: 'off' } };
чат = Б; имя = 'Ида'; В.видЧатаПриСмене();
чат = Н; имя = 'Нора'; В.видЧатаПриСмене();
проверить('из двух записей — более свежая, и чат догоняет', settings.bgDragon === 'off' && метаданные[Н][В.КЛЮЧ_В_ЧАТЕ].vars.bgDragon === 'off');
// Вид из прежних версий (только в списке) переезжает в чат при открытии.
const Т = 'Тая - 2026-11-04@08h00m';
settings.chatLooks[Т] = { name: 'Тая', at: 1, vars: { themePreset: 'rose' } };
чат = Т; имя = 'Тая'; В.видЧатаПриСмене();
проверить('вид из списка переезжает в чат', settings.themePreset === 'rose' && метаданные[Т]?.[В.КЛЮЧ_В_ЧАТЕ]?.vars?.themePreset === 'rose');
// Убрали из списка, находясь в другом чате: запись в том чате больше не действует.
чат = Б; имя = 'Ида'; В.видЧатаПриСмене();
В.забытьВид(Т);
чат = Т; имя = 'Тая'; В.видЧатаПриСмене();
проверить('убранный из списка вид не возвращается из чата', settings.themePreset !== 'rose' && !settings.chatLooks[Т] && !метаданные[Т][В.КЛЮЧ_В_ЧАТЕ]);

// Вкладки и «Минимализм» — тоже вид чата.
проверить('порядок, закреплённые и скрытые вкладки — в виде чата', ['tabOrder', 'tabPinned', 'tabHidden', 'minimalBackup'].every(k => ключи.includes(k)));
settings.tabHidden = ['phone']; settings.minimalBackup = { pillIcons: 'on' }; сохранить();
чат = Б; имя = 'Ида'; В.видЧатаПриСмене();
проверить('скрытые вкладки и запас «Минимализма» не переходят в другой чат', !(settings.tabHidden || []).includes('phone') && settings.minimalBackup === undefined);
чат = Т; имя = 'Тая'; В.видЧатаПриСмене();
проверить('и возвращаются в своём', (settings.tabHidden || []).includes('phone') && settings.minimalBackup?.pillIcons === 'on');

// --- Тема из файла — только в том чате, где её поставили --------------------------------
{
  const Ф = await м('theme-file.js');
  const поставить = (vars) => { const п = Ф.видДоТемы(Object.keys(vars)); settings.customTheme = { label: 'Т', base: 'witch', file: true, vars }; Object.assign(settings, structuredClone(vars)); settings.themePreset = 'custom'; settings.themeBase = { id: 'witch', pal: '' }; settings.minimalBackup = null; Ф.записатьВидДоТемы(Object.keys(vars), п); сохранить(); };
  const снять = (id) => { Ф.вернутьВидДоТемы(В.общееДляЧата); settings.themePreset = id; settings.themeBase = null; сохранить(); };
  const в = (id) => { чат = id; имя = id.split(' ')[0]; В.видЧатаПриСмене(); };
  const снимок = () => JSON.stringify(Object.fromEntries(В.КЛЮЧИ_ВИДА_ЧАТА(true).map(k => [k, settings[k] ?? null])));
  const ПЕР = 'Перл - 1', ВТО = 'Вторая - 1', СВО = 'Своя - 1';
  settings.themePreset = 'noir'; delete settings.weightView; delete settings.ageView; settings.showHints = true; settings.phoneDock = ['calls']; чат = ''; В.видЧатаПриСмене(); settings.themePreset = 'noir'; delete settings.weightView; settings.showHints = true; settings.phoneDock = ['calls']; сохранить(); В.сделатьОбщим();
  в(СВО); settings.themePreset = 'vamp'; сохранить(); const своя = снимок();
  в(ВТО); const вторая = снимок();
  в(ПЕР);
  const ТЕМА = { weightView: 'silhouette', showHints: false, phoneDock: ['messages'], phoneWidgets: null, phoneHeight: 700, accentColor: '#d9a6b8', tabHidden: ['dreams'], iconSet: 'svg' };
  поставить(ТЕМА);
  const сТемой = снимок();
  в(ВТО); проверить('тема из файла: чат без своего вида не изменился ни в чём', снимок() === вторая, снимок());
  в(СВО); проверить('тема из файла: чат со своим видом не изменился ни в чём', снимок() === своя);
  чат = ''; В.видЧатаПриСмене(); проверить('тема из файла: стартовый экран прежний', settings.showHints === true && settings.themePreset === 'noir' && settings.weightView !== 'silhouette');
  в(ПЕР); проверить('тема из файла: в своём чате она на месте целиком', снимок() === сТемой);
  // Общая настройка, поменянная в другом чате, — для всех, кроме чата с темой.
  в(ВТО); settings.phoneDock = ['camera']; сохранить();
  проверить('подсказки и телефон, как раньше, общие: своего вида чату не заводят', !settings.chatLooks[ВТО]);
  в(СВО); проверить('правка телефона в одном чате видна и в другом', settings.phoneDock[0] === 'camera');
  в(ПЕР); проверить('но не в чате с темой из файла', settings.phoneDock[0] === 'messages');
  settings.phoneHeight = 640; сохранить(); в(ВТО); проверить('правка в чате с темой наружу не выходит', settings.phoneHeight !== 640);
  // Перезагрузка страницы в чате с темой: модуль с нуля, настройки с диска.
  в(ПЕР);
  const сДиска = JSON.parse(JSON.stringify(settings));
  for (const k of Object.keys(settings)) delete settings[k];
  Object.assign(settings, сДиска);
  const В2 = await import('file:///' + path.join(КОРЕНЬ, 'chat-looks.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ + '&2');
  В2.подключитьВидЧатов({ saveSettings: () => В2.запомнитьВидЧата() });
  В2.видЧатаПриСмене();
  проверить('перезагрузка: тема в своём чате', settings.weightView === 'silhouette' && settings.phoneDock[0] === 'messages' && settings.phoneHeight === 640);
  чат = ВТО; имя = 'Вторая'; В2.видЧатаПриСмене();
  проверить('перезагрузка: в другой чат ничего не перешло', settings.weightView !== 'silhouette' && settings.phoneDock[0] === 'camera' && settings.phoneHeight !== 640 && settings.showHints === true && settings.themePreset === 'noir');
  // Ушли с темы — чат снова как все.
  в(ПЕР); снять('vamp');
  проверить('ушли с темы: общее — как у всех, вид свой', settings.phoneDock[0] === 'camera' && settings.showHints === true && settings.weightView !== 'silhouette' && settings.phoneHeight !== 640);
  // Тему сделали общей: чат со своим видом её не получает.
  в(ПЕР); поставить(ТЕМА); В.сделатьОбщим();
  в(ВТО); проверить('«Сделать общим»: чат без своего вида получает тему целиком', settings.weightView === 'silhouette' && settings.phoneDock[0] === 'messages');
  в(СВО); проверить('«Сделать общим»: чат со своим видом — нет', settings.weightView !== 'silhouette' && settings.phoneDock[0] === 'camera' && settings.showHints === true);
  // Старый вид чата, записанный до этой версии: видов блоков в нём нет.
  settings.chatLooks['Старый - 1'] = { name: 'Старый', at: Date.now(), vars: { themePreset: 'ocean' } };
  settings.lookCommon = { themePreset: 'noir' };
  в(ПЕР); в('Старый - 1'); проверить('старый вид чата: виды блоков прошлого чата не переезжают', settings.themePreset === 'ocean' && settings.weightView === undefined && settings.phoneDock[0] !== 'messages');
}

// Выключено — оформление одно.
settings.lookPerChat = false;
чат = 'Тео - 2026-11-03@09h00m';
const былоВидов = Object.keys(settings.chatLooks).length;
settings.themePreset = 'western'; сохранить(); В.видЧатаПриСмене();
проверить('выключено: вид не запоминается и не подменяется', Object.keys(settings.chatLooks).length === былоВидов && settings.themePreset === 'western');
settings.lookPerChat = true;

// Панель.
чат = Б;
const html = В.разметкаВидаЧатов();
проверить('панель: статус, выбор чата, кнопки', html.includes('hud-chatlook-status') && html.includes('value="common"') && html.includes('data-chatlook="take"') && html.includes('data-chatlook="common"') && html.includes('data-chatlook="reset"'));
settings.chatLooks['x'] = { name: '<img src=x onerror=1>', at: 1, vars: {} };
проверить('панель: имя чата экранировано', !В.разметкаВидаЧатов().includes('<img'));

// --- «★»: тема из файла — вид чата, своя тема игрока — общая ---------------------------
{
  const Т = await м('themes.js');
  const А2 = 'Звезда - 1', Б2 = 'Свет - 1';
  const в = (id) => { чат = id; имя = id.split(' ')[0]; В.видЧатаПриСмене(); };
  const МОЯ = { label: 'Своя', icon: '★', vars: { accentColor: '#101010' } };
  settings.customTheme = structuredClone(МОЯ); settings.customThemeFile = null;
  в(Б2); settings.themePreset = 'custom'; сохранить();
  в(А2);
  // Так кладёт файл «⭱ Из файла» (events.js): в вид этого чата, своя тема не трогается.
  settings.customThemeFile = { label: 'Файл', icon: '✿', file: true, vars: { accentColor: '#202020', showHints: false, phoneHeight: 700 } };
  settings.themePreset = 'custom'; сохранить();
  проверить('★: загрузка в чате А не меняет свою тему игрока', JSON.stringify(settings.customTheme) === JSON.stringify(МОЯ) && Т.темаЗвезды().label === 'Файл' && Т.getTheme('custom').vars.accentColor === '#202020');
  проверить('★: тема из файла записана в вид чата А', settings.chatLooks[А2]?.vars?.customThemeFile?.label === 'Файл');
  в(Б2);
  проверить('★: в чате Б «★» — своя тема игрока, файла там нет', !settings.customThemeFile && Т.темаЗвезды().label === 'Своя' && Т.getTheme('custom').vars.accentColor === '#101010' && !('showHints' in Т.getTheme('custom').vars));
  проверить('★: правки «Своей» и темы из файла — отдельно', Т.ключПравок('custom', '') === 'custom');
  в(А2);
  проверить('★: вернулись в А — тема из файла на месте', Т.темаЗвезды().label === 'Файл' && Т.ключПравок('custom', '') === 'custom-file');
  const соб = fs.readFileSync(path.join(КОРЕНЬ, 'events.js'), 'utf8');
  const загрузка = соб.slice(соб.indexOf("if (act === 'import')"), соб.indexOf("if (act === 'undo'"));
  проверить('код: «Из файла» пишет в customThemeFile, а не в customTheme', загрузка.includes('settings.customThemeFile = {') && !/settings\.customTheme\s*=/.test(загрузка) && /файл\.size > 5 \* 1024 \* 1024/.test(загрузка));
  settings.customThemeFile = null; settings.customTheme = null; settings.themePreset = 'noir'; сохранить();
}

// Связка в коде.
const инд = fs.readFileSync(path.join(КОРЕНЬ, 'index.js'), 'utf8');
const сохр = инд.slice(инд.indexOf('  function saveSettings() {'), инд.indexOf('отправитьНаСервер();', инд.indexOf('  function saveSettings() {')));
проверить('код: saveSettings запоминает вид чата до записи', сохр.includes('запомнитьВидЧата()') && сохр.indexOf('запомнитьВидЧата()') < сохр.indexOf("localStorage.setItem('hud_settings'"));
проверить('код: смена чата подменяет вид', /CHAT_CHANGED, \(\) => \{ try \{ видЧатаПриСмене\(\)/.test(инд));
const ui = fs.readFileSync(path.join(КОРЕНЬ, 'settings-ui.js'), 'utf8');
проверить('код: блок в «Виде и языке», с выключателем', ui.indexOf("группа('🎨 Вид и язык'") > 0 && ui.indexOf("подгруппа('🖌 Оформление по чатам'") > ui.indexOf("группа('🎨 Вид и язык'") && ui.includes("getElementById('hud-look-per-chat')"));
const en = fs.readFileSync(path.join(КОРЕНЬ, 'i18n-en.js'), 'utf8');
проверить('английский: подписи блока переведены', ['Своё оформление у каждого чата', 'Взять в этот чат', 'Сделать общим', 'Вернуть общее', 'Оформление этого чата'].every(с => en.includes(JSON.stringify(с) + ':')));

// --- Эпоха переходит в новый чат персонажа -------------------------------------
{
  const персонаж = { avatar: 'gleb.png', name: 'Глеб' };
  let сообщения = [{ mes: 'Привет', is_user: false }];
  const прежний = globalThis.SillyTavern.getContext;
  globalThis.SillyTavern.getContext = () => ({ ...прежний(), chat: сообщения, characterId: 0, characters: [персонаж], name2: персонаж.name });
  const войти = (id, с = [{ mes: 'Привет', is_user: false }]) => { чат = id; сообщения = с; В.видЧатаПриСмене(); };
  const история = [{ mes: 'Привет' }, { mes: 'Да', is_user: true }];
  settings.lookPerChat = true; settings.eraByCharacter = {};
  войти('Глеб - первый', история); const общаяЭпоха = settings.era, общаяТема = settings.themePreset;
  settings.era = 'medieval'; settings.modernComms = 'none'; сохранить();
  проверить('эпоха: запомнена за персонажем', settings.eraByCharacter['gleb.png']?.era === 'medieval');
  тосты.length = 0; войти('Глеб - второй');
  проверить('эпоха: новый чат её получил, об этом сказано', settings.era === 'medieval' && settings.modernComms === 'none' && тосты.includes('Эпоха перенесена'), settings.era);
  проверить('эпоха: остальной вид нового чата — общий', settings.themePreset === общаяТема && Object.keys(settings.chatLooks['Глеб - второй'].vars).every(k => k in settings.eraByCharacter['gleb.png']));
  войти('Глеб - старый', история);
  проверить('эпоха: начатый чат без своего вида не меняется', settings.era === общаяЭпоха && !settings.chatLooks['Глеб - старый'], settings.era);
  персонаж.avatar = 'ada.png'; персонаж.name = 'Ада'; войти('Ада - первый');
  проверить('эпоха: другому персонажу не досталась', settings.era === общаяЭпоха && !settings.chatLooks['Ада - первый']);
  персонаж.avatar = 'gleb.png'; персонаж.name = 'Глеб'; тосты.length = 0; войти('Глеб - второй');
  проверить('эпоха: вернулись — на месте, второй раз не сообщаем', settings.era === 'medieval' && !тосты.includes('Эпоха перенесена'));
  В.вернутьОбщий();
  проверить('эпоха: чату вернули общий вид — дальше переходит общая эпоха', settings.eraByCharacter['gleb.png'].era === общаяЭпоха, settings.eraByCharacter);
  В.взятьВид('Глеб - первый');
  проверить('эпоха: взяли вид другого чата — запомнена его эпоха', settings.eraByCharacter['gleb.png'].era === 'medieval');
  В.эпохаПерсонажа('gleb.png', 'gleb1.png');
  проверить('эпоха: персонажа переименовали — эпоха с ним', settings.eraByCharacter['gleb1.png']?.era === 'medieval' && !settings.eraByCharacter['gleb.png']);
  В.эпохаПерсонажа('gleb1.png');
  проверить('эпоха: персонажа удалили — тёзке не достанется', !('gleb1.png' in settings.eraByCharacter));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
