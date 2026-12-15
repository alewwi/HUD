import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, set textContent(x) { t = String(x); }, get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, querySelector: () => null, querySelectorAll: () => [] }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null };
globalThis.SillyTavern = { getContext: () => ({ chat: [] }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const { buildFamilyTree } = await import('file:///' + path.join(КОРЕНЬ, 'render/family-tree.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0, провалов = 0;
const проверить = (что, ок) => { всего++; if (!ок) { провалов++; console.log('✗', что); } else console.log('✓', что); };
const { изменитьРодство } = await import('../family-edit-ui.js');
const { правкиДерева, записьДерева } = await import('../render/family-asks.js');
const роли = fs.readFileSync(path.join(КОРЕНЬ,'family-edit-ui.js'),'utf8').match(/const роли = '([^']+)'/)[1].split('|');
for (const роль of роли) {
  const связь = { кто: 'Рита', кому: 'Женя', роль };
  const дерево = buildFamilyTree([], [], 'r', { правки: { люди: [], связи: [связь] } });
  проверить(роль, дерево?.данные.люди.length >= 2 && !дерево.вопросы.length && !!(дерево.данные.семьи.length || дерево.данные.браки.length || дерево.svg.includes('cousin')));
}
const ч = ['Аня', 'Маша', 'Лена'].map(name => ({ id: name, name }));
const р = [{ from:'Аня', to:'Маша', label:'мать' }, { from:'Маша', to:'Аня', label:'дочь' },
  { from:'Аня', to:'Лена', label:'сестра' }, { from:'Лена', to:'Маша', label:'мать' }];
const связь = { кто:'Маша', кому:'Аня', роль:'мать' };
const хранить = д => ({ люди: д.люди, связи: д.правки });
const где = (дерево, имя) => дерево.данные.люди.find(x => x.имя === имя)?.id;
const мать = (д, кто, кому) => д.данные.семьи.some(f => f.родители.includes(где(д, кто)) && f.дети.some(c => c.id === где(д, кому)));
const редактор = {};
buildFamilyTree(ч, р, 'a', { редактор });
const без = изменитьРодство(редактор, связь, null);
const дерево = buildFamilyTree(ч, р, 'b', { правки: хранить(без) });
проверить('запрет действует и через сестру, и на обратную запись', !мать(дерево, 'Маша', 'Аня') && мать(дерево, 'Маша', 'Лена'));
const другая = { ...связь, кто:'Оля' };
const замена = изменитьРодство(редактор, связь, другая);
const после = buildFamilyTree(ч, р, 'c', { правки: хранить(замена) });
проверить('при замене осталась прежняя семья', мать(после, 'Оля', 'Аня') && !мать(после, 'Маша', 'Аня') && мать(после,'Маша','Лена'));
const пусто = buildFamilyTree([], [], 'd', { правки: хранить(без) });
проверить('сохранились и отдельные люди', пусто.данные.люди.length === 3 && !пусто.данные.семьи.length);
const вернуть = изменитьРодство(без, null, связь);
проверить('ручное восстановление', мать(buildFamilyTree([], [], 'e', { правки: хранить(вернуть) }), 'Маша','Аня'));
const д = изменитьРодство(замена, null, {кто:'Лена', кому:'Оля', роль:'мать'});
let ошибка = false;
try { изменитьРодство(д, null, {кто:'Аня', кому:'Лена', роль:'отец'}); } catch { ошибка = true; }
проверить('запрет цикла предков', ошибка);
const полные = ['Аня','Маша Орлова','Маша Иванова'].map(name=>({name,id:name}));
const тёзки = buildFamilyTree(полные, полные.slice(1).map(x=>({from:'Аня',to:x.id,label:'мать'})), 'f',
 { правки:{люди:[], связи:[{кто:'Маша Орлова',кому:'Аня',роль:''}]} });
проверить('не затронута тёзка', !мать(тёзки,'Маша Орлова','Аня') && мать(тёзки,'Маша Иванова','Аня'));
let мета = { tavernosHudFamily:{дяди:{тест:{имя:'Тест'}}} };
globalThis.SillyTavern.getContext = () => ({chatMetadata:мета,saveMetadata(){}});
await записьДерева()(хранить(без));
проверить('ответы о дядях сохранены', мета.tavernosHudFamily.дяди.тест && правкиДерева().связи.length===1);
const отложено = записьДерева();
мета = {};
ошибка = false;
try { await отложено(хранить(д)); } catch { ошибка = true; }
проверить('защита при смене чата', ошибка && !правкиДерева().связи.length);
console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
