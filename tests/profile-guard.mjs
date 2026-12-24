// hud-manager/tests/profile-guard.mjs
//
// Выбранный профиль подключения удалён (profile-guard.js): HUD спрашивает до запроса
// и без согласия ничего не отправляет. Летопись удалённого чата (chronicle-cleanup.js)
// уходит, только если она больше никому не нужна.
// node tests/profile-guard.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, append() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
globalThis.document = { createElement: узел, createElementNS: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {} };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const слушатели = {};
const контекст = {
  extensionSettings: {}, POPUP_TYPE: { CONFIRM: 2 }, getRequestHeaders: () => ({}), groups: [], characterId: 0, chatMetadata: {},
  characters: [{ name: 'Глеб', avatar: 'gleb.png' }], getCurrentChatId: () => 'открыт',
  eventTypes: { CHAT_DELETED: 'd', GROUP_CHAT_DELETED: 'g', CHAT_RENAMED: 'r' }, eventSource: { on: (e, f) => { слушатели[e] = f; } },
};
globalThis.SillyTavern = { getContext: () => контекст };
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = f => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js'), П = await м('profile-guard.js'), Л = await м('chronicle-store.js'), У = await м('chronicle-cleanup.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (ок) console.log('✓', что); else { провалов++; console.log('✗', что, JSON.stringify(подр)); } };

// --- Профиль -------------------------------------------------------------------
const тосты = [], открыто = []; let спросили = 0, ответ = 0, сохранений = 0;
П.подключитьПроверкуПрофиля({ showHudToast: (...а) => тосты.push(а), saveSettings: () => сохранений++, показатьНастройку: н => открыто.push(н.id) });
контекст.callGenericPopup = async () => { спросили++; return ответ; };
settings.regenProfileId = 'p1';
проверить('списка профилей ещё нет — не спрашиваем', await П.профильГотов('regenProfileId') === true && !спросили);
контекст.extensionSettings.connectionManager = { profiles: [{ id: 'p1' }] };
проверить('профиль на месте — не спрашиваем', await П.профильГотов('regenProfileId') === true && !спросили);
settings.regenProfileId = '';
проверить('основное выбрано самим игроком — не спрашиваем', await П.профильГотов('regenProfileId') === true && !спросили);
settings.regenProfileId = 'удалён';
проверить('«Отмена» — запрос не уходит, выбор цел', await П.профильГотов('regenProfileId') === false && settings.regenProfileId === 'удалён' && спросили === 1);
проверить('сам собой HUD второй раз не спрашивает, а напоминает', await П.профильГотов('regenProfileId', { авто: true }) === false && спросили === 1 && тосты.length === 1);
ответ = 2;
проверить('«Настройки подключения» — открыты, запрос не уходит', await П.профильГотов('regenProfileId') === 'настройки' && открыто.join() === 'hud-regen-profile' && !await П.можноСпросить('regenProfileId'));
спросили = 0; ответ = 1;
const двое = await Promise.all([П.профильГотов('regenProfileId'), П.профильГотов('regenProfileId')]);
проверить('два запроса сразу — один вопрос, основное сохранено', двое.every(x => x === true) && спросили === 1 && settings.regenProfileId === '' && сохранений > 0, [двое, спросили]);

// --- Летопись удалённого чата ----------------------------------------------------
const файл = Л.файлПоКлючу('id-1');
let указатель, удалены, чаты, сломано;
globalThis.fetch = async (адрес, о = {}) => {
  const тело = о.body ? JSON.parse(о.body) : {}, да = (x) => ({ ok: true, status: 200, json: async () => x, text: async () => JSON.stringify(x) });
  if (/files\/delete/.test(адрес)) { удалены.push(тело.path); return да({}); }
  if (/files\/upload/.test(адрес)) { if (/index/.test(тело.name)) указатель = JSON.parse(Buffer.from(тело.data, 'base64').toString('utf8')); return да({ path: 'x' }); }
  if (/characters\/chats/.test(адрес)) return сломано ? { ok: false, status: 500 } : да(чаты);
  if (/hud-chronicle-index/.test(адрес)) return да(указатель);
  return { ok: false, status: 404, json: async () => ({}) };
};
const заново = () => { удалены = []; сломано = false; контекст.chatMetadata = { integrity: 'другой' }; указатель = { летописи: { [файл]: { чат: 'Глеб - первый', персонаж: 'Глеб' } } }; чаты = { 0: { file_name: 'Глеб - второй.jsonl', chat_metadata: { integrity: 'id-2' } } }; };
заново();
проверить('чат удалён — летопись ушла', await У.убратьЛетописьЧата('Глеб - первый', false, контекст) === 1 && удалены.length === 1 && удалены[0].endsWith(файл), удалены);
заново(); чаты[1] = { file_name: 'копия.jsonl', chat_metadata: { integrity: 'id-1' } };
проверить('у копии чата та же летопись — остаётся', await У.убратьЛетописьЧата('Глеб - первый', false, контекст) === 0 && !удалены.length);
проверить('… и записана за копией: удалят копию — летопись найдётся', указатель.летописи[файл].чат === 'копия', указатель);
заново(); чаты[0].chat_metadata[Л.КЛЮЧ_ВЫБОРА] = файл;
проверить('летопись выбрана для другого чата — остаётся', await У.убратьЛетописьЧата('Глеб - первый', false, контекст) === 0 && !удалены.length);
заново(); контекст.chatMetadata = { integrity: 'id-1' };
проверить('открытый чат пользуется ею — остаётся', await У.убратьЛетописьЧата('Глеб - первый', false, контекст) === 0 && !удалены.length);
заново(); сломано = true;
проверить('чаты прочитать не вышло — остаётся', await У.убратьЛетописьЧата('Глеб - первый', false, контекст).catch(() => 'сбой') === 'сбой' && !удалены.length);
заново(); delete чаты[0].chat_metadata;
проверить('старая Таверна без записей чата — остаётся', await У.убратьЛетописьЧата('Глеб - первый', false, контекст).catch(() => 'сбой') === 'сбой' && !удалены.length);
заново();
проверить('чужой чат — ничего не трогаем', await У.убратьЛетописьЧата('Ада - первый', false, контекст) === 0 && !удалены.length);
заново(); У.следитьЗаЧатами(() => контекст);
слушатели.r({ oldFileName: 'Глеб - первый.jsonl', newFileName: 'Глеб - новое имя.jsonl' }); слушатели.d('Глеб - новое имя');
await new Promise(r => setTimeout(r, 60));
проверить('чат переименовали, потом удалили — летопись найдена', удалены.length === 1, удалены);

// Групповые чаты: { имя чата: записи } — что лежит на сервере.
let группы; const прежнийFetch = globalThis.fetch;
globalThis.fetch = async (адрес, о = {}) => (/group\/get/.test(адрес)
  ? { ok: true, status: 200, json: async () => (группы[JSON.parse(о.body).id] ? [{ chat_metadata: группы[JSON.parse(о.body).id] }] : []) } : прежнийFetch(адрес, о));
const группа = (chats, members = ['gleb.png']) => [{ id: '7', name: 'Компания', chats, members }];
const списки = (chats) => ({ ...контекст, groups: группа(chats) });
const зановоГ = (файлы) => { заново(); группы = файлы; контекст.groupId = '7'; указатель.летописи[файл] = { чат: 'г1', персонаж: 'Компания' }; };
зановоГ({ г2: { integrity: 'id-3' } });
проверить('группа: чат удалён — летопись ушла', await У.убратьЛетописьЧата('г1', true, контекст, списки(['г2'])) === 1, удалены);
зановоГ({ г2: { integrity: 'id-3' } }); чаты[0].chat_metadata = { integrity: 'id-1' };
проверить('группа выросла из обычного чата — его летопись остаётся', await У.убратьЛетописьЧата('г1', true, контекст, списки(['г2'])) === 0 && !удалены.length);
зановоГ({}); контекст.chatMetadata = { integrity: 'id-1' }; контекст.getCurrentChatId = () => 'г1';
проверить('группу удалили целиком с открытым чатом — летопись ушла', await У.убратьЛетописьЧата('г1', true, контекст, списки(['г1', 'г2'])) === 1, удалены);
зановоГ({ г1: { integrity: 'id-1' }, г2: { integrity: 'id-3' } });
проверить('группу удалить не вышло — летопись остаётся', await У.убратьЛетописьЧата('г1', true, контекст, списки(['г1', 'г2'])) === 0 && !удалены.length);
зановоГ({});
проверить('чат живой группы не прочитался — летопись остаётся', await У.убратьЛетописьЧата('г1', true, контекст, списки(['г2'])).then(() => false, () => !удалены.length));
зановоГ({}); контекст.groups = группа(['г1']); слушатели.g('г1'); контекст.groups = [];
await new Promise(r => setTimeout(r, 60));
проверить('группа исчезла из списка сразу после удаления — летопись всё равно найдена', удалены.length === 1, удалены);
зановоГ({}); чаты[0].chat_metadata = { integrity: 'id-1' }; контекст.groups = группа(['г1']); const персонажи = контекст.characters;
слушатели.g('г1'); контекст.groups = []; контекст.characters = [];
await new Promise(r => setTimeout(r, 60));
проверить('Таверна перечитывает персонажей, пока удаляется группа, — летопись исходного чата цела', !удалены.length, удалены);
контекст.characters = персонажи; заново(); чаты[1] = { file_name: 'копия.jsonl', chat_metadata: { integrity: 'id-1' } };
слушатели.d('Глеб - первый'); контекст.characters = [];
await new Promise(r => setTimeout(r, 60));
проверить('то же с обычным чатом — летопись копии цела', !удалены.length, удалены);

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
