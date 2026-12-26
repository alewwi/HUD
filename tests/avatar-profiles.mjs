// hud-manager/tests/avatar-profiles.mjs
//
// Портреты по ботам и персонам (с 23.90.74) и общие портреты прежних версий:
// общие видны, пока у набора нет своих, первая правка копирует их в набор,
// карандаш берёт только точное имя, переименование бота переносит набор,
// файл настроек уносит аватарки картинками.
// node tests/avatar-profiles.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, getAttribute: () => null });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null, body: узел(), addEventListener() {}, dispatchEvent() {} };
globalThis.location = { href: 'http://localhost/' };
globalThis.addEventListener = () => {};
const слушатели = {};
let ctx = { chatId: 'c1', name1: 'Марк Грей', name2: 'Глеб', characterId: 0, userAvatar: 'p1.png',
  characters: [{ name: 'Глеб', avatar: 'gleb.png' }, { name: 'Вера', avatar: 'vera.png' }], chat: [], chatMetadata: {},
  getRequestHeaders: () => ({}), eventTypes: { CHARACTER_RENAMED: 'character_renamed' },
  eventSource: { on: (имя, f) => { слушатели[имя] = f; } } };
globalThis.SillyTavern = { getContext: () => ctx };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const м = (f) => import('file:///' + path.join(КОРЕНЬ, f).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
const { settings, наборАватарок, общееФотоЧужое } = await м('settings.js');
const A = await м('avatars.js');
const S = await м('avatar-storage.js');
const С = await м('settings-sync.js');

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно); } else console.log('✓', что); };
const снимок = (v) => JSON.stringify(v);

// --- Общие портреты прежних версий ---
const общие = () => ({
  avatarOverrides: [{ id: 'v', names: 'Вера Грей', img: '/v.png' }, { id: 'g', names: 'Глеб, Глебушка', img: '/g.png' }],
  avatarCharImg: '/char.png', avatarCharNames: 'Марк Грей', avatarUserImg: '/me.png', avatarUserNames: '',
});
Object.assign(settings, общие(), { avatarProfiles: {} });
const былиОбщие = снимок(общие());
const общиеСейчас = () => снимок(Object.fromEntries(Object.keys(общие()).map(k => [k, settings[k]])));
A.сменаПортретов();
проверить('после обновления общие портреты видны в боте без своего набора',
  A.overrideAvatarUrl('Вера Грей') === '/v.png' && A.overrideAvatarUrl('Глебушка') === '/g.png' && A.overrideAvatarUrl('Марк Грей', true) === '/char.png');
проверить('общее фото игрока видно в персоне без своего', A.getUserAvatarUrl() === '/me.png' && наборАватарок().avatarUserImg === '/me.png');
проверить('чтение ничего не записывает в наборы', снимок(settings.avatarProfiles) === '{}');

// Первая правка одного портрета: остальные общие остаются видны в этом боте.
A.назначитьПортрет('Глеб', false, '/g2.png');
const бот = settings.avatarProfiles[наборАватарок().ключ];
проверить('правка одного фото копирует общие в набор', Array.isArray(бот?.avatarOverrides) && бот.avatarOverrides.length === 2 && бот.avatarCharImg === '/char.png' && бот.avatarCharNames === 'Марк Грей');
проверить('остальные общие портреты не пропали', A.overrideAvatarUrl('Вера Грей') === '/v.png' && A.overrideAvatarUrl('Глебушка') === '/g2.png' && A.overrideAvatarUrl('Марк Грей', true) === '/char.png');
проверить('общие поля не изменились', общиеСейчас() === былиОбщие, общиеСейчас());

// Правка имени в строке, найденной до копирования, попадает в копию набора.
ctx.characterId = 1;
A.сменаПортретов();
const стараяСтрока = наборАватарок().avatarOverrides.find(r => r.id === 'v');
проверить('другой бот видит общие, а не правку первого', стараяСтрока === settings.avatarOverrides[0] && A.overrideAvatarUrl('Глеб') === '/g.png');
наборАватарок().отметитьNPC();
наборАватарок().своя(стараяСтрока).names = 'Вера Грей, Верочка';
проверить('правка по старой ссылке идёт в копию набора', A.overrideAvatarUrl('Верочка') === '/v.png' && общиеСейчас() === былиОбщие);
// Удаление строки через список: остальные строки — копии, а не общие объекты.
наборАватарок().avatarOverrides = наборАватарок().avatarOverrides.filter(r => r.id !== 'g');
проверить('удаление строки оставляет общие целыми', !A.overrideAvatarUrl('Глебушка') && settings.avatarOverrides.length === 2 && !наборАватарок().avatarOverrides.includes(settings.avatarOverrides[0]));
наборАватарок().avatarCharImg = '';
проверить('убранное фото {{char}} не возвращается из общих', !A.overrideAvatarUrl('Марк Грей', true) && наборАватарок().avatarCharNames === 'Марк Грей');

// Персона: своё фото игрока у этой персоны, у другой — общее.
A.назначитьПортрет(ctx.name1, true, '/me2.png');
проверить('своё фото игрока у персоны', A.getUserAvatarUrl() === '/me2.png' && settings.avatarUserImg === '/me.png');
ctx.userAvatar = 'p2.png';
A.сменаПортретов();
проверить('другая персона видит общее фото игрока', A.getUserAvatarUrl() === '/me.png');
ctx.userAvatar = 'p1.png';
ctx.characterId = 0;
A.сменаПортретов();

// --- Общее фото прежних версий и несколько персон: своя картинка Таверны, а не одно лицо на всех ---
{
  const общее = { avatarProfiles: {}, avatarUserImg: '/me.png', avatarUserNames: '' };
  const персона = (файл) => { ctx.userAvatar = файл; ctx.name1 = ctx.powerUserSettings.personas[файл]; A.сменаПортретов(); return A.getUserAvatarUrl(); };
  const прежний = ctx;
  ctx = { ...ctx, powerUserSettings: { personas: { 'user-default.png': 'User', 'p1.png': 'Марк Грей', 'p2.png': 'Ада' } } };
  Object.assign(settings, общее);
  проверить('несколько персон, общее фото ничьё: у каждой своя картинка Таверны',
    персона('p1.png').endsWith('type=persona&file=p1.png') && персона('p2.png').endsWith('type=persona&file=p2.png'));
  проверить('общее фото цело, настройки не изменились', settings.avatarUserImg === '/me.png' && снимок(settings.avatarProfiles) === '{}');
  проверить('редактор не подставляет чужое общее фото', !A.данныеПортрета('Ада', true).img && A.данныеПортрета('Ада', true).names === 'Ада');
  settings.avatarUserNames = 'Марк, Маркуша';
  проверить('общее фото с именем: только у своей персоны', персона('p1.png') === '/me.png' && персона('p2.png').endsWith('file=p2.png'));
  A.назначитьПортрет('Ада', true, '/ada.png', 'Ада, Адочка');
  проверить('первая правка не уносит чужое общее фото в набор персоны', A.getUserAvatarUrl() === '/ada.png' && наборАватарок().avatarUserNames === 'Ада, Адочка' && персона('p1.png') === '/me.png');
  settings.avatarUserNames = '';
  delete ctx.powerUserSettings.personas['p2.png'];
  проверить('персона одна (не считая стандартной): общее фото остаётся', персона('p1.png') === '/me.png');
  ctx.powerUserSettings.personas['user-default.png'] = 'Вера Грей';
  проверить('стандартная персона со своим именем — тоже персона', персона('p1.png').endsWith('file=p1.png'));
  проверить('ничьё общее фото можно вернуть кнопкой прежнего списка', !общееФотоЧужое());
  settings.avatarUserNames = 'Вера Грей';
  проверить('фото с чужим именем кнопка прежнего списка не копирует', общееФотоЧужое());
  delete ctx.powerUserSettings.personas['p1.png'];
  проверить('удалённая персона перестаёт считаться сразу', !общееФотоЧужое());
  ctx.powerUserSettings.personas = { 'user-default.png': 'User', 'p1.png': 'Марк Грей' };
  settings.avatarUserNames = '';

  // Кнопка «Взять из персоны / из карточки»
  проверить('картинка из Таверны мимо ручного портрета', A.фотоИзТаверны('', true) === '/thumbnail?type=persona&file=p1.png', A.фотоИзТаверны('', true));
  ctx.characterId = 0;
  Object.assign(settings, { avatarOverrides: [{ id: 'g', names: 'Глеб', img: '/g.png' }] });
  A.сменаПортретов();
  проверить('карточка бота мимо ручного портрета', A.overrideAvatarUrl('Глеб') === '/g.png' && A.фотоИзТаверны('Глеб', false) === '/thumbnail?type=avatar&file=gleb.png');
  проверить('у человека без карточки кнопки нет', A.фотоИзТаверны('Павел', false) === '');
  A.назначитьПортрет('Глеб', false, A.фотоИзТаверны('Глеб', false), 'Глеб, Глебушка');
  проверить('взятое из карточки работает и по прозвищу', A.overrideAvatarUrl('Глебушка') === '/thumbnail?type=avatar&file=gleb.png');
  ctx = прежний;
  Object.assign(settings, общие(), { avatarProfiles: {} });
  A.сменаПортретов();
}

// --- Карандаш: только точное имя ---
Object.assign(settings, { avatarProfiles: {}, avatarOverrides: [{ id: 'vg', names: 'Вера Грей', img: '/vg.png' }], avatarCharNames: '', avatarCharImg: '' });
A.сменаПортретов();
проверить('показ по короткому имени остаётся', A.overrideAvatarUrl('Вера') === '/vg.png');
проверить('карандаш на «Вера» не открывает строку «Вера Грей»', !A.данныеПортрета('Вера', false).img && A.данныеПортрета('Вера', false).names === 'Вера');
A.назначитьПортрет('Вера', false, '/v-short.png');
const строки = наборАватарок().avatarOverrides;
const полная = строки.find(r => r.id === 'vg');
проверить('карандаш на «Вера» создаёт свою строку', строки.length === 2 && полная.img === '/vg.png' && полная.names === 'Вера Грей' && A.overrideAvatarUrl('Вера') === '/v-short.png' && A.overrideAvatarUrl('Вера Грей') === '/vg.png');
A.назначитьПортрет('Вера', false, '/v-short2.png');
проверить('повторный карандаш обновляет ту же строку', наборАватарок().avatarOverrides.length === 2 && A.overrideAvatarUrl('Вера') === '/v-short2.png' && settings.avatarOverrides[0].img === '/vg.png');

// --- Синхронизация наборов ---
{
  const свои = { avatarProfiles: { a: { at: 5, avatarCharImg: '/a.png' } }, keyTimes: { avatarProfiles: 5 }, savedAt: 5 };
  const чужие = { avatarProfiles: { a: { at: 3, avatarCharImg: '/old.png' }, b: { at: 4, avatarOverrides: [] } }, keyTimes: { avatarProfiles: 4 }, savedAt: 4 };
  С.слить(свои, чужие);
  проверить('слияние наборов: новая правка побеждает, чужой набор добавляется', свои.avatarProfiles.a.avatarCharImg === '/a.png' && Array.isArray(свои.avatarProfiles.b?.avatarOverrides));
}

// --- Переименование бота ---
{
  const s = { avatarProfiles: {
    [JSON.stringify(['bot', 'gleb.png'])]: { at: 1, avatarCharImg: '/a.png' },
    [JSON.stringify(['bot', 'gleb.png', 'p1.png'])]: { at: 1, avatarUserImg: '/b.png' },
    [JSON.stringify(['bot', 'vera.png'])]: { at: 1, avatarCharImg: '/c.png' },
  } };
  проверить('переименование переносит набор бота и его персон', S.перенестиНаборыБота(s, 'gleb.png', 'gleb2.png') === 2 &&
    s.avatarProfiles[JSON.stringify(['bot', 'gleb2.png'])]?.avatarCharImg === '/a.png' &&
    s.avatarProfiles[JSON.stringify(['bot', 'gleb2.png', 'p1.png'])]?.avatarUserImg === '/b.png' &&
    s.avatarProfiles[JSON.stringify(['bot', 'gleb.png'])].moved && !s.avatarProfiles[JSON.stringify(['bot', 'gleb.png'])].avatarCharImg && s.avatarProfiles[JSON.stringify(['bot', 'vera.png'])].avatarCharImg === '/c.png');
  // Обмен настройками не возвращает переехавший набор, а прежнее имя отдаётся обратно.
  const { слить } = await м('settings-sync.js');
  const б = f => JSON.stringify(['bot', f]);
  слить(s, { avatarProfiles: { [б('gleb.png')]: { at: 1, avatarCharImg: '/a.png' } }, savedAt: 5 });
  проверить('обмен настройками не воскрешает набор под прежним именем', s.avatarProfiles[б('gleb.png')].moved === true && !s.avatarProfiles[б('gleb.png')].avatarCharImg);
  s.avatarProfiles[б('gleb2.png')].avatarCharImg = '/new.png';
  проверить('вернули боту прежнее имя — вернулись свежие портреты', S.перенестиНаборыБота(s, 'gleb2.png', 'gleb.png') === 2 && s.avatarProfiles[б('gleb.png')].avatarCharImg === '/new.png' && s.avatarProfiles[б('gleb2.png')].moved);
  s.avatarProfiles[JSON.stringify(['bot', 'x.png'])] = { at: 1, avatarCharImg: '/x.png' };
  проверить('существующий набор под новым именем не затирается', S.перенестиНаборыБота(s, 'x.png', 'vera.png') === 0 && s.avatarProfiles[JSON.stringify(['bot', 'vera.png'])].avatarCharImg === '/c.png');
  проверить('пустые и одинаковые имена ничего не трогают', S.перенестиНаборыБота(s, '', 'a') === 0 && S.перенестиНаборыБота(s, 'a', 'a') === 0 && S.перенестиНаборыБота({}, 'a', 'b') === 0);
  // «Взять из карточки» хранит адрес карточки: переименовали бота — адрес идёт за ней.
  const адрес = { avatarProfiles: {}, avatarCharImg: '/thumbnail?type=avatar&file=gleb.png', avatarOverrides: [{ img: "/thumbnail?type=avatar&file=Жак%20д%27Арк.png".replace('Жак', encodeURIComponent('Жак')).replace('д%27Арк', encodeURIComponent('д') + '%27' + encodeURIComponent('Арк')) }] };
  проверить('переименование бота правит адрес карточки, чужие не трогает', S.перенестиНаборыБота(адрес, 'gleb.png', 'gleb 2.png') === 1 && адрес.avatarCharImg === '/thumbnail?type=avatar&file=gleb%202.png' && адрес.avatarOverrides[0].img.includes('%27'));
  проверить('и у карточки с апострофом в имени', S.перенестиНаборыБота(адрес, "Жак д'Арк.png", 'zhak.png') === 1 && адрес.avatarOverrides[0].img === '/thumbnail?type=avatar&file=zhak.png');
  // Событие Таверны: подключение слушает CHARACTER_RENAMED и сохраняет.
  let сохранено = 0;
  globalThis.fetch = async () => { throw new TypeError('offline'); };
  const живые = { avatarProfiles: { [JSON.stringify(['bot', 'a.png'])]: { at: 1, avatarCharImg: '/a.png' } } };
  S.подключитьХранилищеФото(живые, () => сохранено++);
  await слушатели.character_renamed?.('a.png', 'b.png');
  проверить('событие переименования переносит набор и сохраняет', сохранено === 1 && живые.avatarProfiles[JSON.stringify(['bot', 'b.png'])]?.avatarCharImg === '/a.png');
}

// --- Файл настроек уносит аватарки картинками ---
{
  const prefix = '/user/images/TavernOS-HUD-avatars/';
  const байты = Buffer.alloc(300, 7);
  const имя = 'hud-' + 'a'.repeat(64) + '.webp';
  let запросов = 0;
  globalThis.fetch = async (url) => {
    запросов++;
    if (url === prefix + имя) return new Response(байты, { headers: { 'content-length': байты.length } });
    return new Response('', { status: 404 });
  };
  const копия = {
    avatarCharImg: prefix + имя, avatarOverrides: [{ names: 'Вера', img: 'https://example.org/x.png' }],
    avatarProfiles: { k: { avatarUserImg: prefix + имя, avatarOverrides: [{ names: 'Глеб', img: prefix + 'hud-' + 'b'.repeat(64) + '.png' }] } },
  };
  const неудач = await S.встроитьФото(копия);
  const ожидание = 'data:image/webp;base64,' + байты.toString('base64');
  проверить('свои файлы аватарок встраиваются картинками', копия.avatarCharImg === ожидание && копия.avatarProfiles.k.avatarUserImg === ожидание);
  проверить('один файл читается один раз, чужие ссылки не трогаются', запросов === 2 && копия.avatarOverrides[0].img === 'https://example.org/x.png');
  проверить('недоступный файл считается и остаётся ссылкой', неудач === 1 && копия.avatarProfiles.k.avatarOverrides[0].img.startsWith(prefix));
}

// --- Двойная фамилия и дефисы: модель пишет неразрывный дефис или тире, человек — обычный ---
{
  наборАватарок().avatarOverrides = [{ id: 'd', names: 'Вера Озер-Линдт, Вера Озёр-Линдт', img: '/d.png' }, { id: 'e', names: "Ада О'Нил", img: '/e.png' }];
  for (const [вид, имя] of [['обычный', 'Вера Озер-Линдт'], ['неразрывный', 'Вера Озер\u2011Линдт'], ['типографский', 'Вера Озер\u2010Линдт'], ['тире', 'Вера Озер\u2013Линдт'], ['неразрывный пробел', 'Вера\u00a0Озер-Линдт']]) {
    проверить('двойная фамилия находит фото, знак: ' + вид, A.overrideAvatarUrl(имя) === '/d.png', имя);
  }
  проверить('апостроф любого вида', A.overrideAvatarUrl('Ада О\u2019Нил') === '/e.png');
  проверить('другая двойная фамилия — чужое фото не берёт', A.overrideAvatarUrl('Вера Озер-Грант') === null);
}

// --- Настройки: после правки списка карточки перерисовываются (кружки без data-ava-name) ---
{
  const код = fs.readFileSync(path.join(КОРЕНЬ, 'settings-ui.js'), 'utf8').replace(/\r\n/g, '\n');
  const тело = (код.match(/function refreshHudAvatars[\s\S]*?\n  \}\n/) || [''])[0];
  проверить('правка аватарок в настройках перерисовывает карточки', /перерисоватьКарточкиЧата/.test(тело) && /setTimeout/.test(тело));
  const голые = [...код.matchAll(/<button\b[^>]*>/g)].map(x => x[0]).filter(x => !/class=/.test(x));
  проверить('у каждой кнопки настроек есть оформление HUD', голые.length === 0, голые.join(' ').slice(0, 200));
}

// --- Где рисуются инициалы, там и фото: блоки, их виды, приложения телефона ---
{
  наборАватарок().avatarOverrides = [{ id: 'v', names: 'Вера Озер', img: "/ve'ra.png" }];
  const есть = A.кружокФото('i', 'кл', 'Вера Озер', 'ВО', '--а:1'), нет = A.кружокФото('i', 'кл', 'Ада Сомова', 'АС');
  проверить('кружок с фото: картинка, пометка и имя для живой замены', /class="кл hud-ava-fill has-img"/.test(есть) && /data-ava-name="Вера Озер"/.test(есть) && /--а:1;background-image:url\('/.test(есть), есть);
  проверить('апостроф в имени файла не рвёт стиль', есть.includes('ve%27ra.png'), есть);
  проверить('без фото — только буквы', !нет.includes('has-img') && !нет.includes('url(') && нет.includes('>АС</i>'), нет);
  проверить('фото в SVG есть только у того, у кого оно есть', /<image /.test(A.фотоSvg('Вера Озер', 5, 5, 4)) && A.фотоSvg('Ада Сомова', 5, 5, 4) === '');
  const ид = [A.фотоSvg('Вера Озер', 5, 5, 4), A.фотоSvg('Вера Озер', 5, 5, 4)].map(s => s.match(/id="([^"]+)"/)[1]);
  проверить('обрезка у каждого фото своя', ид[0] !== ид[1]);

  const { buildDiaryHTML } = await м('render/diary.js'), { buildDreamHTML } = await м('render/dreams.js'), { buildWorldHTML } = await м('render/world.js');
  const фото = (h) => (h.match(/ve(?:'|%27|&#39;)ra\.png/g) || []).length;
  const запись = [{ author: 'Вера Озер', time: '10:00', mood: 'joy', text: 'Тихий день.' }];
  for (const вид of ['classic', 'book', 'blog']) { settings.diaryView = вид; проверить('дневник, вид «' + вид + '»: фото автора', фото(buildDiaryHTML(запись, 'u', true)) > 0); }
  for (const вид of ['clouds', 'night', 'catcher']) { settings.dreamsView = вид; проверить('сны, вид «' + вид + '»: фото спящего', фото(buildDreamHTML([{ text: 'Вере Озер снится море.' }], 'u', true, ['Вера Озер'])) > 0); }
  for (const вид of ['classic', 'forum', 'threads']) { settings.commentsView = вид; проверить('комментарии, вид «' + вид + '»: фото знакомого', фото(buildWorldHTML({ comments: ['Вера Озер: привет', 'Прохожий: и вам'] }, 'u', true, true)) === 1); }

  // Остальные места: буквы рисует только общий кружок (или фото рядом с буквой).
  const исходник = (f) => fs.readFileSync(path.join(КОРЕНЬ, f), 'utf8');
  for (const [что, файл, правило] of [
    ['банк', 'render/bank.js', /кружокФото\('span', 'hud-bank-ava'/], ['доставка: себе', 'render/delivery.js', /кружокФото\('span', 'ava', W\.own/], ['доставка: людям сцены', 'render/delivery.js', /кружокФото\('span', 'ava', x\.n/],
    ['архив доверия', 'render/archive-trust.js', /кружокФото\('i', 'hud-v-face', п\.a[\s\S]*кружокФото\('i', 'hud-v-face is-b', п\.b/], ['бой, кольца', 'render/combat.js', /фотоSvg\(центр[\s\S]*фотоSvg\(п\.имя/],
    ['гербы', 'render/views-story.js', /фотоSvg\(nd\.name/], ['гобелен', 'render/views-story.js', /кружокФото\('span', 'ini', nd\.name/], ['матрица', 'render/views-story.js', /кружокФото\('span', 'ini', n\.name/],
    ['голосовые', 'render/views-fields.js', /кружокФото\('span', 'ava', имя/], ['кто знает', 'render/pregnancy-plus.js', /кружокФото\('i', '', имя/], ['кубики', 'render/family-views.js', /фотоПоИмени\(р\.имя\)/],
    ['переслать', 'user-chat-ui.js', /кружокФото\('span', 'hud-uc-who-ava'/], ['быт', 'render/life.js', /getUserAvatarUrl\(\) : фотоПоИмени\(имя\)/], ['тем временем', 'render/memory.js', /фотоПоИмени\(имя\)/],
  ]) проверить('фото вместо букв: ' + что, правило.test(исходник(файл)));
}

// --- Картинку удалили с диска: возвращаются инициалы, а не пустой кружок ---
{
  const таймер = globalThis.setTimeout, пробы = [], события = [], отправка = document.dispatchEvent;
  document.dispatchEvent = (e) => { события.push(e.type); return true; };
  globalThis.setTimeout = (f) => { f(); return 0; };
  globalThis.Image = class { set src(u) { пробы.push(u); if (u.includes('нет')) this.onerror(); } };
  наборАватарок().avatarOverrides = [{ id: 'x', names: 'Вера Озер', img: '/нет.png' }, { id: 'y', names: 'Глеб Сом', img: '/да.png' }];
  A.overrideAvatarUrl('Вера Озер');
  проверить('битая картинка: фото считается отсутствующим после двух попыток', A.overrideAvatarUrl('Вера Озер') === null && пробы.filter(u => u === '/нет.png').length === 2, пробы.join());
  проверить('битая картинка: в кружке буквы', A.кружокФото('i', 'к', 'Вера Озер', 'ВО').endsWith('>ВО</i>') && !A.кружокФото('i', 'к', 'Вера Озер', 'ВО').includes('has-img'));
  проверить('битая картинка: карточки зовут перерисовать один раз', события.filter(т => т === 'hud-avatar-broken').length === 1, события.join());
  A.overrideAvatarUrl('Глеб Сом'); A.overrideAvatarUrl('Глеб Сом');
  проверить('живая картинка проверяется один раз и остаётся', A.overrideAvatarUrl('Глеб Сом') === '/да.png' && пробы.filter(u => u === '/да.png').length === 1);
  globalThis.setTimeout = таймер; delete globalThis.Image; document.dispatchEvent = отправка;
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
