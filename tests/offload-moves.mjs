// Разгруженные HUD не теряются (offload.js): переименование персонажа, копия чата,
// выгруженные свайпы соседнего чата. И «чьё жильё» в архиве, участник секрета,
// другая пара в закрытой сцене. Без браузера: node tests/offload-moves.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
globalThis.window = globalThis;
globalThis.localStorage = globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {}, remove() {}, setAttribute() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
globalThis.document = { ...узел(), createElement: узел, getElementById: () => null, documentElement: узел(), body: узел(), head: узел() };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.warn = console.info = console.debug = () => {};
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) провалов++; console.log(ок ? '✓' : '✗', что, ок ? '' : String(подр).slice(0, 400)); };

const файлы = new Map(), чаты = {};
const ответ = (т, status = 200) => ({ ok: status < 400, status, json: async () => (typeof т === 'string' ? JSON.parse(т) : т), text: async () => (typeof т === 'string' ? т : JSON.stringify(т)) });
let чатыНеЧитаются = false;
globalThis.fetch = async (адрес, о) => {
  const т = о?.body ? JSON.parse(о.body) : null;
  if (адрес === '/api/files/upload') { файлы.set('/user/files/' + т.name, Buffer.from(т.data, 'base64').toString('utf8')); return ответ({}); }
  if (адрес === '/api/files/delete') return ответ({}, файлы.delete('/' + т.path) ? 200 : 404);
  if (адрес === '/api/characters/chats') return ответ(Object.keys(чаты).map(file_name => ({ file_name: file_name + '.jsonl' })));
  if (адрес === '/api/chats/get') return чатыНеЧитаются ? ответ('', 500) : ответ(чаты[т.file_name]);
  return файлы.has(адрес) ? ответ(файлы.get(адрес)) : ответ('', 404);
};
const события = {};
const ctx = {
  chat: [], chatMetadata: {}, chatId: 'первый', name1: 'Вера', name2: 'Глеб', characterId: 0, characters: [{ avatar: 'Gleb.png', name: 'Глеб' }], getRequestHeaders: () => ({}), saveChat: async () => {},
  event_types: { CHAT_CHANGED: 'cc', CHARACTER_RENAMED: 'ren' }, eventSource: { on: (и, f) => { события[и] = f; } },
};
globalThis.SillyTavern = { getContext: () => ctx };

const O = await м('offload.js'), Б = await м('hud-block.js');
const блок = '[HUD]\n{"sc":{"T":"10:00"},"cs":[{"N":"Глеб"}]}\n[/HUD]', ключ = O.ключБлока(блок);
const метка = 'Проза.\n' + Б.заглушкаHUD(ключ, 'сводка');
const положить = (основа, б = блок) => файлы.set(`/user/files/${основа}-${O.ключБлока(б)[0]}.json`, JSON.stringify({ v: 1, блоки: { [O.ключБлока(б)]: б } }));
O.подключитьРазгрузку({});

ctx.chat = [{ mes: метка, extra: {} }];
положить(O.основаХранилища());
const к = await O.чатСПолнымиHUD(ctx.chat);
проверить('копия чата — с полным HUD, сам чат не тронут', к.нет === 0 && к.чат[0].mes.includes(блок) && ctx.chat[0].mes === метка, JSON.stringify(к));
const чужой = '[HUD]\n{"sc":{"T":"11:11"}}\n[/HUD]';
проверить('чего нет в файлах — сосчитано', (await O.чатСПолнымиHUD([{ mes: Б.заглушкаHUD(O.ключБлока(чужой), '') }])).нет === 1);

ctx.characters[0].avatar = 'Gleb Volk.png';
await события.ren('Gleb.png', 'Gleb Volk.png'); await new Promise(r => setTimeout(r, 60));
const имена = [...файлы.keys()];
проверить('переименовали: блок под новым именем, старого файла нет', имена.length === 1 && имена[0].includes(O.основаХранилища()), имена.join());
проверить('и возвращается', (await O.вернутьHUDВЧат()).нет === 0 && ctx.chat[0].mes.includes(блок));

// Имя сменилось, пока HUD был выключен: события не было, но имя записано в шапке чата.
const б2 = '[HUD]\n{"sc":{"T":"12:12"}}\n[/HUD]';
ctx.chat = [{ mes: Б.заглушкаHUD(O.ключБлока(б2), '') }]; положить('hud-offload-Old', б2);
проверить('без записи в шапке — не находит', await O.подгрузитьЧат() === 1);
ctx.chatMetadata.tavernosHudOffload = ['hud-offload-Old'];
проверить('прежнее имя из шапки чата — находит', await O.подгрузитьЧат() === 0);

чаты['первый'] = '[]'; чаты['второй'] = JSON.stringify([{}, { mes: 'видно', swipes: ['видно', метка] }]);
проверить('выгруженный свайп соседнего чата найден', (await O.чатыСМеткамиВСвайпах()).join() === 'второй');
чаты['второй'] = '[]';
проверить('меток нет — файлы можно убрать', (await O.чатыСМеткамиВСвайпах()).length === 0);
чатыНеЧитаются = true;
проверить('чат не прочитался — ошибка, файлы останутся', await O.чатыСМеткамиВСвайпах().then(() => false, () => true));

// --- Архив: чьё жильё ---
const карты = (люди) => { const К = К0.создатьКарты(); К.учесть({ characters: люди.map(([и, L]) => ({ 'Имя': и, 'Место': L })), scene: { 'Время': '20:00' } }, 1, '01.02.2026'); return JSON.stringify(К.итог ? К.итог() : К.собрать ? К.собрать() : К.готово()); };
const К0 = await м('history-maps.js');
const вместе = (люди) => { try { return +(карты(люди).match(/"together":(\d+)/) || [0, 0])[1]; } catch (e) { return e.message; } };
проверить('у каждого своя квартира — не вместе', вместе([['Анна Грей', 'своя квартира, кухня'], ['Марк Грей', 'своя квартира, спальня']]) === 0);
проверить('её квартира и квартира Лилиан — вместе', вместе([['Лилиан Грей', 'её квартира на Садовой, диван'], ['Артём Волк', 'квартира Лилиан на Садовой, диван']]) === 1, вместе([['Лилиан Грей', 'её квартира на Садовой, диван'], ['Артём Волк', 'квартира Лилиан на Садовой, диван']]));
проверить('то же по-английски', вместе([['Lilian Grey', 'her apartment on Garden Street'], ['Artyom Wolf', "Lilian's apartment on Garden Street"]]) === 1);
проверить('обычное место — как прежде', вместе([['Анна Грей', 'кофейня «Переплёт», стойка'], ['Марк Грей', 'кофейня «Переплёт», у окна']]) === 1);

// --- Секреты ---
const С = await м('render/secrets-grid.js');
const сек = { fact: 'Лилиан и Артём вместе', status: 'partial', knows: [{ name: 'Вера' }], unaware: ['Марк'] };
проверить('участник секрета знает', С.клеткаСекрета(сек, 'Артём Волк').вид === 'knows');
проверить('от кого скрыт — не знает, хоть и назван', С.клеткаСекрета({ ...сек, fact: 'Марк приёмный' }, 'Марк').вид === 'not');
проверить('посторонний — мог догадаться', С.клеткаСекрета(сек, 'Анна').вид === 'suspects');

// --- Закрытая сцена ---
const F = await м('scene-focus.js');
const ч = (N, L) => ({ N, L, SS: 'climax', Pos: 'лёжа' });
const круг = (cs) => F.кругБлизости({ us: { L: 'её квартира на Садовой, спальня' }, cs }, 'Вера', 'Глеб').join();
проверить('пара в другом доме — не в этой сцене', круг([ч('Глеб', 'квартира на Садовой, спальня'), ч('Марк', 'своя спальня, дом на Кленовой')]) === 'Глеб,Вера', круг([ч('Глеб', 'квартира на Садовой, спальня'), ч('Марк', 'своя спальня, дом на Кленовой')]));
проверить('третий здесь же — в круге', круг([ч('Глеб', 'квартира на Садовой'), ч('Анна', 'кровать в спальне')]) === 'Глеб,Анна,Вера');

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
