// hud-manager/tests/hud-backup.mjs
//
// Запасная копия записей чата (hud-backup.js) и снимки настроек (settings-history.js):
// шапку стёрли — всё возвращается, убранное игроком — нет. Без браузера: node tests/hud-backup.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
console.debug = () => {};
const дела = new Map(); let счёт = 0;
const настоящий = globalThis.setTimeout;
globalThis.setTimeout = (f) => { дела.set(++счёт, f); return счёт; };
globalThis.clearTimeout = (id) => { дела.delete(id); };
globalThis.setInterval = () => 0;
const покой = () => new Promise(r => настоящий(r, 15));
const подождать = async () => { await покой(); const все = [...дела.values()]; дела.clear(); все.forEach(f => f()); await покой(); };

const файлы = new Map(); let нетСети = false, записей = 0;
const ответ = (тело, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => тело, text: async () => (typeof тело === 'string' ? тело : JSON.stringify(тело)) });
globalThis.fetch = async (адрес, о) => {
  if (нетСети) throw new Error('offline');
  const т = о?.body ? JSON.parse(о.body) : null;
  if (адрес === '/api/files/verify') return ответ(Object.fromEntries(т.urls.map(u => [u, файлы.has(u)])));
  if (адрес === '/api/files/upload') { записей++; файлы.set('/user/files/' + т.name, Buffer.from(т.data, 'base64').toString('utf8')); return ответ({}); }
  if (адрес === '/api/files/delete') { файлы.delete('/' + т.path); return ответ({}); }
  if (адрес === '/api/characters/chats') return ответ([]);
  return файлы.has(адрес) ? ответ(файлы.get(адрес)) : ответ('', false);
};
const события = new Map();
const сообщение = (n, кто = n % 2) => ({ is_user: !кто, name: кто ? 'Артём Волк' : 'Игрок', mes: 'текст ' + n, send_date: 'd' + n });
const чат = (n) => Array.from({ length: n }, (_, i) => сообщение(i));
const ctx = {
  chat: чат(6), chatMetadata: {}, chatId: 'ч1', characterId: 0, characters: [{ avatar: 'a.png' }], groups: [], сохранений: 0,
  eventTypes: { CHAT_CHANGED: 'cc', CHAT_DELETED: 'cd', CHAT_RENAMED: 'cr', MESSAGE_RECEIVED: 'mr' },
  eventSource: { on: (и, f) => события.set(и, [...(события.get(и) || []), f]) }, getRequestHeaders: () => ({}), saveMetadataDebounced() { this.сохранений++; },
};
globalThis.SillyTavern = { getContext: () => ctx };
const событие = async (и, ...а) => { (события.get(и) || []).forEach(f => f(...а)); await покой(); };

const Ш = await модуль('chat-shift.js');
const К = await модуль('hud-backup.js');
const О = await модуль('chat-copy.js');
const И = await модуль('settings-history.js');
const Ф = await модуль('settings-file.js');

let всего = 0; const провалы = [];
function проверить(что, ок, подробности = '') {
  всего++; if (!ок) провалы.push(что);
  console.log((ок ? '  ✓ ' : '  ✗ ') + что + (ок || подробности === '' ? '' : '\n      ' + JSON.stringify(подробности)));
}
const клон = (v) => JSON.parse(JSON.stringify(v));
const где = (к) => '/user/files/' + О.имяКопии('hud-chat-save', к);
const копия = (к = 'a.png|ч1') => { const s = файлы.get(где(к)); return s ? JSON.parse(s).п : null; };
const виды = { one: { phoneDevice: 'iphone' }, two: { phoneDevice: 'android' } };
const полная = () => ({ integrity: 'i', чужое: 1, hud_phone_look: клон(виды), hud_phone_wall: { one: { lock: { p: 'dusk' } } }, tavernosHudTrust: { пары: [{ ход: 3 }] }, tavernosHudNotes: { '3': 'a' }, tavernosHudAssistant: { сессии: [{ id: 's' }] }, tavernosHudShiftSig: 'x' });
// Записи с номером хода — как у настоящих хранилищ.
Ш.наСдвиг((с) => { const т = ctx.chatMetadata.tavernosHudTrust; if (!т) return false; т.пары = т.пары.map(п => ({ ход: с.новый(п.ход) })).filter(п => п.ход !== null); return true; });

console.log('\nЧто в копии');
{
  const о = К.собрать(полная());
  проверить('свои записи есть, чужого, ассистента и служебного нет', Object.keys(о).sort().join() === 'hud_phone_look,hud_phone_wall,tavernosHudNotes,tavernosHudTrust', Object.keys(о));
  проверить('пустые не копируются', !Object.keys(К.собрать({ hud_phone_read: [], tavernosHudPins: {}, hud_flashback: null })).length && !Object.keys(К.собрать(null)).length);
}

console.log('\nСтёртая шапка');
const вернулись = [];
{
  ctx.chatMetadata = полная();
  К.подключить({ контекст: () => ctx, идётОтвет: () => false, вернулись: (к) => вернулись.push(к) });
  await покой(); await подождать();
  проверить('открыли чат — копия и метка, сам чат не переписан', копия()?.n === 1 && ctx.chatMetadata[К.МЕТКА].n === 1 && ctx.сохранений === 0 && !вернулись.length, { n: копия()?.n, с: ctx.сохранений });
  const было = записей; await событие('cc'); await событие('mr'); await подождать();
  проверить('ничего не менялось — не пишет', записей === было && ctx.сохранений === 0);
  // Закрыли, ничего не поменяв: в файле метки нет, копия есть — это не потеря.
  ctx.chatMetadata = полная(); await событие('cc');
  проверить('без правок и метки — не «вернулись»', !вернулись.length && записей === было && ctx.сохранений === 0 && ctx.chatMetadata[К.МЕТКА].n === 1);

  ctx.chatMetadata = { integrity: 'новая', tavernosHudTrust: { пары: [] }, tavernosHudNotes: { '5': 'новое' } };
  await событие('cc');
  const м = ctx.chatMetadata;
  проверить('оба телефона снова разные', JSON.stringify(м.hud_phone_look) === JSON.stringify(виды) && м.hud_phone_wall.one.lock.p === 'dusk');
  проверить('память ходов на месте, новая не потеряна', м.tavernosHudTrust.пары[0]?.ход === 3 && м.tavernosHudNotes['3'] === 'a' && м.tavernosHudNotes['5'] === 'новое', м);
  проверить('чужое и целостность не тронуты, чат сохраняется', м.integrity === 'новая' && !('чужое' in м) && !м.tavernosHudAssistant && ctx.сохранений === 1 && вернулись.length === 1);
  проверить('копия — с новым ходом', копия().ключи.tavernosHudNotes['5'] === 'новое' && м[К.МЕТКА].n === копия().n);
}

console.log('\nЧат стёрли до приветствия');
{
  const целый = ctx.chat, шапка = клон(ctx.chatMetadata), ключей = Object.keys(копия().ключи).length;
  ctx.chat = [{ is_user: false, name: 'Артём Волк', mes: 'Привет', send_date: 'новое' }]; ctx.chatMetadata = { integrity: 'z' };
  await событие('cc'); await событие('mr'); await подождать();
  проверить('копия прежнего чата лежит рядом с новой', копия().прежняя?.чат.length === 6 && Object.keys(копия().прежняя.ключи).length === ключей, копия());
  ctx.chat = [...ctx.chat, сообщение(41), сообщение(42), сообщение(43)]; await событие('mr'); await подождать();
  проверить('новая история её не вытесняет', копия().прежняя?.чат.length === 6);
  ctx.chat = целый; ctx.chatMetadata = { integrity: 'z' }; await событие('cc');
  проверить('чат вернули из копии Таверны — записи HUD вернулись', ctx.chatMetadata.tavernosHudNotes?.['3'] === 'a' && ctx.chatMetadata.hud_phone_look?.two?.phoneDevice === 'android' && !копия().прежняя, ctx.chatMetadata);
  ctx.chatMetadata = { ...шапка, [К.МЕТКА]: ctx.chatMetadata[К.МЕТКА] }; await событие('mr'); await подождать();
}

console.log('\nПравки игрока');
{
  delete ctx.chatMetadata.hud_phone_look.two; await событие('mr'); await подождать();
  проверить('«Для всех» — в копии тоже', !('two' in копия().ключи.hud_phone_look));
  ctx.chatMetadata = клон(ctx.chatMetadata); const в = вернулись.length; await событие('cc');
  проверить('и после перезагрузки не возвращается', !('two' in ctx.chatMetadata.hud_phone_look) && вернулись.length === в);
  // Страницу закрыли раньше, чем записалась копия: новее чат.
  ctx.chatMetadata = { ...клон(ctx.chatMetadata), hud_phone_look: клон(виды) }; await событие('cc');
  проверить('чат новее копии — побеждает чат', 'two' in ctx.chatMetadata.hud_phone_look && 'two' in копия().ключи.hud_phone_look);
}

console.log('\nДве вкладки');
{
  const общая = клон(ctx.chatMetadata);
  const а = клон(общая), б = клон(общая);
  ctx.chatMetadata = а; await событие('cc');
  ctx.chatMetadata = б; await событие('cc');
  б.hud_phone_look.one = { phoneDevice: 'vamp' }; ctx.chat = чат(8); б.tavernosHudNotes['7'] = 'дальше'; await событие('mr'); await подождать();
  // Отставшая вкладка: старый чат, поменяли в ней только обои.
  ctx.chatMetadata = а; ctx.chat = чат(6); а.hud_phone_wall.one.lock.p = 'mono'; await событие('mr'); await подождать();
  const к = копия().ключи;
  проверить('правки обеих сложились', к.hud_phone_look.one.phoneDevice === 'vamp' && к.hud_phone_wall.one.lock.p === 'mono', к);
  проверить('ходы ушедшей вперёд не пропали', к.tavernosHudNotes['7'] === 'дальше' && копия().чат.length === 8);
  проверить('метка отставшей — прежняя', а[К.МЕТКА].n < копия().n);
  // Она записала свой старый чат — открыли его заново.
  ctx.chatMetadata = клон(а); await событие('cc');
  проверить('открыли — вид из копии, ходы по этому чату', ctx.chatMetadata.hud_phone_look.one.phoneDevice === 'vamp' && !('7' in ctx.chatMetadata.tavernosHudNotes) && ctx.chatMetadata[К.МЕТКА].n === копия().n);
}

console.log('\nНомера ходов');
{
  const к = { n: 1, ключи: { hud_phone_look: клон(виды), tavernosHudTrust: { пары: [{ ход: 1 }, { ход: 3 }, { ход: 5 }] } }, чат: Ш.отпечатки(чат(6)) };
  const без = чат(6); без.splice(1, 1);
  ctx.chat = без; ctx.chatMetadata = {};
  К.вернутьВсё(ctx.chatMetadata, к, без);
  проверить('выше удалили сообщение — номера съехали', JSON.stringify(ctx.chatMetadata.tavernosHudTrust.пары) === '[{"ход":2},{"ход":4}]', ctx.chatMetadata.tavernosHudTrust);
  const другой = Array.from({ length: 6 }, (_, i) => ({ ...сообщение(i), send_date: 'z' + i }));
  ctx.chat = другой; ctx.chatMetadata = {};
  К.вернутьВсё(ctx.chatMetadata, к, другой);
  проверить('совсем другой чат — только вид, без чужих ходов', !!ctx.chatMetadata.hud_phone_look && !ctx.chatMetadata.tavernosHudTrust);
  // Два сообщения с одной датой — и чат стал короче.
  const близнецы = чат(6); близнецы[3] = { ...близнецы[1] };
  const кБ = { ...к, чат: Ш.отпечатки(близнецы) };
  const проба = (сообщения, мета = {}) => { ctx.chat = сообщения; ctx.chatMetadata = мета; К.вернутьВсё(мета, клон(кБ), сообщения); return JSON.stringify(мета.tavernosHudTrust?.пары?.map(п => п.ход)); };
  проверить('близнецы по дате: отрезан конец', проба(близнецы.slice(0, 4)) === '[1,3]');
  проверить('близнецы по дате: вырезана середина', проба([...близнецы.slice(0, 2), ...близнецы.slice(4)]) === '[1,3]', проба([...близнецы.slice(0, 2), ...близнецы.slice(4)]));
  проверить('близнецы по дате: вставка', проба([...близнецы.slice(0, 2), { is_user: true, name: 'Игрок', send_date: 'n' }, ...близнецы.slice(2)]) === '[1,4,6]');
  // Доверия в копии нет, а в чате уже есть новое: его номер верный.
  const безТретьего = чат(6); безТретьего.splice(1, 1); ctx.chat = безТретьего; ctx.chatMetadata = { tavernosHudTrust: { пары: [{ ход: 4 }] } };
  К.вернутьВсё(ctx.chatMetadata, { n: 1, ключи: { hud_phone_look: клон(виды) }, чат: Ш.отпечатки(чат(6)) }, безТретьего);
  проверить('записанное после потери не сдвигается', ctx.chatMetadata.tavernosHudTrust.пары[0]?.ход === 4, ctx.chatMetadata.tavernosHudTrust);
  проверить('сообщения без даты — сверка по местам', Ш.сдвигПоОтпечаткам(Ш.отпечатки([{}, {}]), [{}, {}, {}]).годны && !Ш.сдвигПоОтпечаткам([], [{}]).годны);
}

console.log('\nСеть, удаление, перезагрузка');
{
  ctx.chatId = 'ч2'; ctx.chat = чат(4); ctx.chatMetadata = полная(); нетСети = true;
  await событие('cc'); проверить('нет связи — копии нет, чат цел', !копия('a.png|ч2') && !!ctx.chatMetadata.hud_phone_look);
  нетСети = false; await подождать(); проверить('связь вернулась — записалась', !!копия('a.png|ч2'));
  файлы.set(где('a.png|ч2'), '{битый'); ctx.chatMetadata = полная(); await событие('cc');
  проверить('копия испорчена — новая из чата', копия('a.png|ч2')?.ключи.hud_phone_look.one.phoneDevice === 'iphone');
  await событие('cr', { avatarId: 'a.png', oldFileName: 'ч2.jsonl', newFileName: 'ч3.jsonl' });
  проверить('переименовали чат — переехала', !копия('a.png|ч2') && !!копия('a.png|ч3'));
  ctx.chatId = 'ч1'; await событие('cd', 'ч3');
  проверить('удалили чат — копии нет', !копия('a.png|ч3'));
  ctx.chatId = 'ч4'; ctx.chat = []; ctx.chatMetadata = {}; await событие('cc');
  проверить('чат ещё грузится — ничего', !копия('a.png|ч4') && !Object.keys(ctx.chatMetadata).length);
  ctx.chatId = 'ч1'; ctx.chat = чат(6); ctx.chatMetadata = полная(); await К.убрать(); await событие('cc'); await подождать();
  проверить('«Убрать служебные файлы» — и не заводится снова', !копия());
}

console.log('\nСнимки настроек');
{
  const настройки = { тема: 'a', цвет: 'чата', chatLooks: { x: 1 }, lookCommon: { цвет: 'общий' }, число: 1, savedAt: 5, bgImage: 'data:' + 'x'.repeat(70000), openaiApiKey: 'секрет' };
  const час = Date.now; let сейчас = час(); Date.now = () => сейчас;
  let пропали = 0, вид = ['цвет'];
  await И.подключить({ контекст: () => ctx, settings: настройки, версия: '1', хранилище: null, видЧата: () => new Set(вид), пропали: () => пропали++ });
  await подождать();
  let все = await И.снимки();
  проверить('первый снимок — без картинки, ключа и вида открытого чата', все.length === 1 && все[0].без.join() === 'цвет,chatLooks,bgImage' && !JSON.stringify(все).includes('чата') && JSON.stringify(все).includes('общий') && !JSON.stringify(все).includes('секрет') && !пропали, все);
  настройки.тема = 'b'; проверить('в тот же день — не пишет', !(await И.снять()));
  сейчас += 86400e3; проверить('назавтра — пишет', await И.снять());
  сейчас += 86400e3; проверить('без правок — не пишет', !(await И.снять()) && (await И.снимки()).length === 2);
  все = await И.снимки();
  const разбор = Ф.разобратьФайл(JSON.stringify(все[1].файл), {});
  проверить('отличия — только настоящие', И.отличия(разбор, все[1].без, настройки, Ф.служебныйКлюч).filter(к => к !== 'openaiApiKey').join() === 'тема');
  const ползунки = Ф.разобратьФайл(JSON.stringify({ ...все[1].файл, settings: { размытие: '-7.5', масштаб: '100', плохое: '10px', подпись: '5' } }), { размытие: 1, масштаб: 1, плохое: 1, подпись: '' });
  проверить('ползунок строкой — читается числом, мусор отброшен', JSON.stringify(ползунки.настройки) === '{"размытие":-7.5,"масштаб":100,"подпись":"5"}', ползунки.настройки);
  проверить('«100» и 100 — не отличие', !И.отличия(ползунки, [], { размытие: '-7.5', масштаб: '100', подпись: '5' }).length);
  const картинка = настройки.bgImage;
  настройки.цвет = 'другого'; настройки.chatLooks = { y: 2 };
  Ф.применитьНастройки(настройки, И.оставитьНынешнее(разбор, все[1].без, настройки), { тема: 'завод', число: 0, bgImage: '' });
  проверить('вернули — вид прежний, картинка нынешняя', настройки.тема === 'a' && настройки.bgImage === картинка);
  проверить('вид открытого чата и виды чатов не тронуты', настройки.цвет === 'другого' && настройки.chatLooks.y === 2);
  вид = ['цвет', 'новыйВид']; настройки.новыйВид = 'доска';
  проверить('вид, появившийся после снимка, остаётся нынешним', (await И.снимки()).every(х => х.без.includes('новыйВид')));
  for (let i = 0; i < 12; i++) { сейчас += 86400e3; настройки.число = 100 + i; await И.снять(); }
  проверить('хранится неделя', (await И.снимки()).length === 7);
  Date.now = час;
}

console.log(`\nпроверок: ${всего}, провалов: ${провалы.length}`);
if (провалы.length) { провалы.forEach(п => console.log('  ✗ ' + п)); process.exit(1); }
