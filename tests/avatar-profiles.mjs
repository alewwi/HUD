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
const { settings, наборАватарок } = await м('settings.js');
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
    !(JSON.stringify(['bot', 'gleb.png']) in s.avatarProfiles) && s.avatarProfiles[JSON.stringify(['bot', 'vera.png'])].avatarCharImg === '/c.png');
  s.avatarProfiles[JSON.stringify(['bot', 'x.png'])] = { at: 1, avatarCharImg: '/x.png' };
  проверить('существующий набор под новым именем не затирается', S.перенестиНаборыБота(s, 'x.png', 'vera.png') === 0 && s.avatarProfiles[JSON.stringify(['bot', 'vera.png'])].avatarCharImg === '/c.png');
  проверить('пустые и одинаковые имена ничего не трогают', S.перенестиНаборыБота(s, '', 'a') === 0 && S.перенестиНаборыБота(s, 'a', 'a') === 0 && S.перенестиНаборыБота({}, 'a', 'b') === 0);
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

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
