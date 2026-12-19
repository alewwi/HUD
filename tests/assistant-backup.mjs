// hud-manager/tests/assistant-backup.mjs
//
// Запасная копия разговоров с ассистентом (assistant-backup.js): шапку чата стёрли —
// сессии возвращаются, удалённые игроком — нет. Без браузера: node tests/assistant-backup.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
console.debug = () => {};

// Часы: откладывание записи — без настоящего ожидания.
const дела = new Map(); let счёт = 0;
const настоящий = globalThis.setTimeout;
globalThis.setTimeout = (f) => { дела.set(++счёт, f); return счёт; };
globalThis.clearTimeout = (id) => { дела.delete(id); };
const покой = () => new Promise(r => настоящий(r, 15));
const подождать = async () => { await покой(); const все = [...дела.values()]; дела.clear(); все.forEach(f => f()); await покой(); };

// Таверна: файлы и события.
const файлы = new Map(); let нетСети = false, записей = 0;
const ответ = (тело, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => тело, text: async () => (typeof тело === 'string' ? тело : JSON.stringify(тело)) });
globalThis.fetch = async (адрес, о) => {
  if (нетСети) throw new Error('offline');
  const т = о?.body ? JSON.parse(о.body) : null;
  if (адрес === '/api/files/verify') return ответ(Object.fromEntries(т.urls.map(u => [u, файлы.has(u)])));
  if (адрес === '/api/files/upload') { записей++; файлы.set('/user/files/' + т.name, Buffer.from(т.data, 'base64').toString('utf8')); return ответ({ path: т.name }); }
  if (адрес === '/api/characters/chats') return ответ([{ file_name: 'ч3.jsonl' }, { file_name: 'без копии.jsonl' }]);
  if (адрес === '/api/files/delete') { файлы.delete('/' + т.path); return ответ({}); }
  return файлы.has(адрес) ? ответ(файлы.get(адрес)) : ответ('', false);
};
const события = new Map();
const типы = { CHAT_CHANGED: 'cc', CHAT_DELETED: 'cd', GROUP_CHAT_DELETED: 'gd', CHAT_RENAMED: 'cr', CHARACTER_RENAMED: 'pr' };
const ctx = {
  chat: [{ mes: 'a' }], chatMetadata: { integrity: 'i' }, chatId: 'ч1', characterId: 0, characters: [{ avatar: 'a.png' }, { avatar: 'b.png' }], groups: [],
  eventTypes: типы, eventSource: { on: (и, f) => события.set(и, f) }, getRequestHeaders: () => ({}), сохранений: 0, saveMetadataDebounced() { this.сохранений++; },
};
const событие = async (и, ...а) => { события.get(и)(...а); await покой(); };

const L = await модуль('assistant-log.js');
const К = await модуль('assistant-backup.js');
const KEY = L.КЛЮЧ_АССИСТЕНТА;

let всего = 0; const провалы = [];
function проверить(что, ок, подробности = '') {
  всего++; if (!ок) провалы.push(что);
  console.log((ок ? '  ✓ ' : '  ✗ ') + что + (ок || подробности === '' ? '' : '\n      ' + JSON.stringify(подробности)));
}
const сессия = (id, вопросов = 1, t = 1000) => ({ id, имя: 'С ' + id, задача: '', когда: t, разговор: Array.from({ length: вопросов }, (_, i) => ({ id: id + i, когда: t + i, q: 'в' + i, a: 'о' + i })) });
const память = (...с) => ({ v: 2, сессии: с, активная: с[0]?.id || '', журнал: [] });
const клон = (v) => JSON.parse(JSON.stringify(v));
const номера = (п) => (п?.сессии || []).map(с => с.id).sort().join();
const копия = (к) => { const s = файлы.get('/user/files/' + К.файлКопии(к)); return s ? JSON.parse(s).п : null; };

console.log('\nСложить память и копию');
{
  const п = память(сессия('a')), в = К.дополнить(п, память(сессия('a'), сессия('b')));
  проверить('недостающая вернулась, своя цела', номера(п) === 'a,b' && в.join() === 'b');
  const п2 = { ...память(сессия('a')), удалены: ['b'] };
  проверить('удалённая не возвращается', !К.дополнить(п2, память(сессия('a'), сессия('b'))).length && номера(п2) === 'a');
  const п3 = память(сессия('a', 1)), та = п3.сессии[0];
  К.дополнить(п3, память(сессия('a', 4)));
  проверить('в чате старее — берётся полная, объект тот же', п3.сессии[0] === та && та.разговор.length === 4);
  const п4 = память(сессия('a', 4));
  проверить('в чате новее — не трогается', !К.дополнить(п4, память(сессия('a', 1))).length && п4.сессии[0].разговор.length === 4);
  const п5 = { ...память(сессия('b')) };
  К.дополнить(п5, { ...память(), удалены: ['b'] });
  проверить('живая в чате сильнее пометки', номера(п5) === 'b' && !п5.удалены);
  проверить('мусор не роняет', !К.дополнить(null, 1).length && !К.дополнить(память(), { сессии: [null, 5, {}], удалены: 'x', файлы: 1 }).length);
  проверить('имя файла — латиница', /^hud-as-save-[a-z0-9]+-[a-z0-9]+\.json$/.test(К.файлКопии('a.png|Вера Грей — 2026')) && К.файлКопии('a|1') !== К.файлКопии('a|2'));
}

console.log('\nПометки удалённых');
{
  const м = { [KEY]: память(сессия('a'), сессия('b'), сессия('c')) };
  L.удалитьСессию(м, 'a'); L.удалитьСессию(м, 'нет');
  проверить('одна', м[KEY].удалены.join() === 'a');
  L.вписатьСессию(м, сессия('a'));
  проверить('вписали снова — пометки нет', !м[KEY].удалены.length);
  L.удалитьВсеСессии(м);
  проверить('все', [...м[KEY].удалены].sort().join() === 'a,b,c');
  const м2 = {}; for (let i = 0; i < 45; i++) L.вписатьСессию(м2, сессия('n' + i, 1, 1000 + i));
  проверить('вытесненные сороковой — тоже', м2[KEY].сессии.length === 40 && м2[KEY].удалены.length === 5);
}

console.log('\nЧерез файл Таверны');
{
  const вернулось = [];
  ctx.chatMetadata[KEY] = память(сессия('a', 2), сессия('b'));
  let включён = true;
  К.подключить({ контекст: () => ctx, включён: () => включён, идётОтвет: () => false, вернулись: (н) => вернулось.push(...н) });
  await подождать();
  проверить('открыли чат — копия сделана', номера(копия('a.png|ч1')) === 'a,b' && !вернулось.length);
  const было = записей; await событие('cc'); await подождать();
  проверить('ничего не менялось — не пишет', записей === было);

  ctx.chatMetadata = { integrity: 'новая' };
  await событие('cc');
  проверить('шапку стёрли — всё вернулось', номера(ctx.chatMetadata[KEY]) === 'a,b' && ctx.chatMetadata[KEY].активная === 'a' && вернулось.length === 2 && ctx.сохранений === 1);
  await подождать();

  L.удалитьСессию(ctx.chatMetadata, 'b');
  К.запомнить('a.png|ч1', ctx.chatMetadata[KEY]); await подождать();
  проверить('удалили — и в копии её нет', номера(копия('a.png|ч1')) === 'a' && !JSON.stringify(копия('a.png|ч1')).includes('С b'));
  ctx.chatMetadata[KEY].сессии[0].разговор.pop();
  К.запомнить('a.png|ч1', ctx.chatMetadata[KEY]); await подождать();
  проверить('удалили вопрос — копия его не хранит', копия('a.png|ч1').сессии[0].разговор.length === 1);
  ctx.chatMetadata = { integrity: 'x' }; await событие('cc');
  проверить('удалённое не воскресает', номера(ctx.chatMetadata[KEY]) === 'a' && ctx.chatMetadata[KEY].сессии[0].разговор.length === 1);
  await подождать();

  // Удалили последний вопрос и сразу открыли окно (или чат): копия ещё старая.
  ctx.chatMetadata[KEY].сессии[0].разговор.push({ id: 'новый', когда: 9000, q: 'лишний', a: '' }); К.запомнить('a.png|ч1', ctx.chatMetadata[KEY]); await подождать();
  ctx.chatMetadata[KEY].сессии[0].разговор.pop(); К.запомнить('a.png|ч1', ctx.chatMetadata[KEY]);
  await К.сверить(); await подождать();
  проверить('только что удалённый вопрос не воскресает', ctx.chatMetadata[KEY].сессии[0].разговор.length === 1 && копия('a.png|ч1').сессии[0].разговор.length === 1);

  // Другое устройство дописало свою сессию.
  const имя = '/user/files/' + К.файлКопии('a.png|ч1'), д = JSON.parse(файлы.get(имя)); д.п.сессии.push(сессия('z')); файлы.set(имя, JSON.stringify(д));
  ctx.chatMetadata[KEY].сессии[0].имя = 'Новое имя'; К.запомнить('a.png|ч1', ctx.chatMetadata[KEY]); await подождать();
  проверить('чужая дописанная сессия в копии цела', номера(копия('a.png|ч1')) === 'a,z' && копия('a.png|ч1').сессии.find(с => с.id === 'a').имя === 'Новое имя');

  // Шапку стёрли, а Таверна не отвечает: новая сессия не должна затереть копию.
  нетСети = true; ctx.chatMetadata = { integrity: 'y' }; await событие('cc');
  L.вписатьСессию(ctx.chatMetadata, сессия('q')); К.запомнить('a.png|ч1', ctx.chatMetadata[KEY]); await подождать();
  нетСети = false; await подождать();
  проверить('связь вернулась — старое и новое вместе', номера(копия('a.png|ч1')) === 'a,q,z');

  ctx.chatId = 'ч2'; ctx.chatMetadata = { integrity: '2' }; await событие('cc'); await подождать();
  проверить('в другой чат не переходит, пустой файл не заводит', !ctx.chatMetadata[KEY] && !копия('a.png|ч2'));

  await событие('cr', { avatarId: 'a.png', oldFileName: 'ч1.jsonl', newFileName: 'новое.jsonl' });
  проверить('переименовали — копия переехала', !копия('a.png|ч1') && номера(копия('a.png|новое')) === 'a,q,z');
  файлы.set('/user/files/' + К.файлКопии('a.png|ч3'), '{битый');
  ctx.chatId = 'ч3'; ctx.chatMetadata = { [KEY]: память(сессия('k')) }; await событие('cc'); await подождать();
  проверить('битая копия записана заново', номера(копия('a.png|ч3')) === 'k');
  включён = false; ctx.chatMetadata = { integrity: 'в' }; await событие('cc');
  проверить('ассистент выключен — чат не трогает', !ctx.chatMetadata[KEY]);
  включён = true;
  await событие('pr', 'a.png', 'c.png');
  проверить('персонажа переименовали — копия переехала', !копия('a.png|ч3') && номера(копия('c.png|ч3')) === 'k' && !!копия('a.png|новое'));
  ctx.characters[0].avatar = 'c.png'; await событие('cc');
  проверить('и возвращается под новым именем', номера(ctx.chatMetadata[KEY]) === 'k');
  ctx.characters[0].avatar = 'a.png'; await подождать();
  // Таверна отказывает: попытки кончаются, а не идут вечно.
  ctx.chatId = 'ч4'; ctx.chatMetadata = { [KEY]: память(сессия('m')) }; нетСети = true; К.запомнить('a.png|ч4', ctx.chatMetadata[KEY]);
  let кругов = 0; while (дела.size && кругов < 20) { await подождать(); кругов++; }
  проверить('без связи — пять попыток', кругов === 5, кругов);
  нетСети = false; ctx.chatId = 'ч3';
  // Имя чата то же, а персонаж другой, и его чат жив.
  ctx.characters.push({ avatar: 'c.png' }); ctx.chatId = 'ч1';
  await событие('cd', 'ч3');
  проверить('удалили одноимённый чат у другого — живая копия цела', !!копия('c.png|ч3'));
  ctx.chatId = 'ч3';
  await событие('cd', 'новое');
  проверить('чат удалён — копии нет', !копия('a.png|новое') && !!копия('c.png|ч3'));

  ctx.chat = []; const до = клон(ctx.chatMetadata); ctx.chatMetadata = {}; await событие('cc');
  проверить('чат ещё грузится — ничего не вписывает', !ctx.chatMetadata[KEY] && !!до[KEY]);
}

console.log(`\nпроверок: ${всего}, провалов: ${провалы.length}`);
process.exit(провалы.length ? 1 : 0);
