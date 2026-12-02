// hud-manager/tests/nc-secrets.mjs
//
// «Не знает: nc» в карточке персонажа. Ход, сохранённый старой версией, нёс
// секрет с текстом «nc», а «память обновлениями» копировала прошлый список
// как есть — «nc» переезжал из хода в ход. Теперь: склейка не тянет такие
// пункты, починка старого хода не двоит секрет, а на экран «nc» не идёт.
// Имена выдуманные. Без модели: node tests/nc-secrets.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const X = await import(pathToFileURL(path.join(ROOT, 'hud-expand.js')).href);
const C = await import(pathToFileURL(path.join(ROOT, 'codes.js')).href);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 400)); } else console.log('✓', что); };
const тексты = (h) => (h.me && Array.isArray(h.me.sec) ? h.me.sec.map(с => с.f) : []);

{
  // Прошлый ход хранит «nc»-секрет рядом с настоящим.
  const прошлый = { sc: { Dt: '01.10.2024' }, cs: [{ N: 'Вера' }], me: { sec: [{ f: 'nc', hd: ['Вера'] }, { f: 'Глеб тайно продал дом', lv: 'nc', hd: ['Вера', 'nc'], knw: [{ n: 'Глеб' }, { n: 'nc' }] }] } };
  const hud = { sc: { Dt: '01.10.2024' }, cs: [{ N: 'Вера' }], me: { sec: [{ f: 'Павел видел письмо', hd: ['Глеб'] }] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['sec'] });
  проверить('склейка памяти: «nc»-секрет из прошлого хода не переезжает', JSON.stringify(тексты(hud)) === JSON.stringify(['Глеб тайно продал дом', 'Павел видел письмо']), JSON.stringify(hud.me.sec));
  const г = hud.me.sec[0];
  проверить('склейка памяти: «nc» в уровне, «не знает» и «знает» прошлого секрета — пусто', !('lv' in г) && JSON.stringify(г.hd) === '["Вера"]' && JSON.stringify(г.knw) === '[{"n":"Глеб"}]', JSON.stringify(г));
}
{
  // Починка уже сохранённого хода: его «nc»-копия находит секрет по людям — один секрет, люди вместе.
  const прошлый = { sc: {}, cs: [{ N: 'Вера' }], me: { sec: [{ f: 'Глеб тайно продал дом', hd: ['Вера'] }] } };
  const сохранённый = { sc: {}, cs: [{ N: 'Вера' }], me: { sec: [{ f: 'Глеб тайно продал дом', hd: ['Вера'] }, { f: 'nc', hd: ['Вера', 'Павел'] }] } };
  X.развернутьКраткое(сохранённый, [прошлый], { глубже: () => [прошлый] });
  проверить('починка хода: «nc»-копия не двоит секрет', JSON.stringify(тексты(сохранённый)) === '["Глеб тайно продал дом"]', JSON.stringify(сохранённый.me.sec));
  проверить('починка хода: «кто не знает» объединены', JSON.stringify(сохранённый.me.sec[0].hd) === '["Вера","Павел"]', JSON.stringify(сохранённый.me.sec[0]));
}
{
  // Разные секреты не сливаются, «nc» с номером по-прежнему берёт свой секрет.
  const прошлый = { sc: {}, cs: [{ N: 'Вера' }], me: { sec: [{ f: 'Первая', hd: ['Глеб'] }, { f: 'Вторая', hd: ['Вера'] }] } };
  const hud = { sc: {}, cs: [{ N: 'Вера' }], me: { sec: [{ id: 's2', f: 'nc', hd: ['Вера', 'Павел'] }] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['sec'] });
  проверить('номер s2: свой секрет, остальные на месте', JSON.stringify(тексты(hud)) === '["Первая","Вторая"]' && JSON.stringify(hud.me.sec[1].hd) === '["Вера","Павел"]', JSON.stringify(hud.me.sec));
}
{
  // Номера: снимок (memory-age.js) нумерует тот же чистый список — «[s2]» модели
  // попадает во второй настоящий секрет, а не в соседний из-за «nc»-пункта.
  const прошлыеСек = [{ f: 'nc', hd: ['Вера'] }, { f: 'Первая' }, { f: 'Вторая' }];
  проверить('чистый список памяти: «nc»-пункта нет, порядок тот же', JSON.stringify(X.чистыйСписокПамяти('sec', прошлыеСек).map(с => с.f)) === '["Первая","Вторая"]');
  const прошлый = { sc: {}, cs: [{ N: 'Вера' }], me: { sec: прошлыеСек, fct: ['nc', 'Ф1', 'Ф2'] } };
  const hud = { sc: {}, cs: [{ N: 'Вера' }], me: { sec: [{ id: 's2', f: 'Вторая, уже раскрыта' }], fct: ['- [f1]'] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['sec', 'fct'] });
  проверить('номер s2 после «nc»-пункта: правка во «Вторую»', JSON.stringify(тексты(hud)) === '["Первая","Вторая, уже раскрыта"]', JSON.stringify(hud.me.sec));
  проверить('«- [f1]» после «nc»-пункта убирает первый настоящий факт', JSON.stringify(hud.me.fct) === '["Ф2"]', JSON.stringify(hud.me.fct));
}
{
  // Ружья и факты прошлого хода: «nc» целиком уходит, «nc»-часть — пусто.
  const прошлый = { sc: {}, cs: [{ N: 'Вера' }], me: { gun: ['nc', 'Ключ от архива | nc | open'], fct: ['nc', 'Вера боится воды'] } };
  const hud = { sc: {}, cs: [{ N: 'Вера' }], me: { fct: ['Глеб уехал'] } };
  X.развернутьКраткое(hud, [прошлый], { память: ['gun', 'fct'] });
  проверить('ружья и факты прошлого хода без «nc»', JSON.stringify(hud.me.fct) === '["Вера боится воды","Глеб уехал"]' && hud.me.gun.length === 1 && !/\bnc\b/.test(hud.me.gun[0]), JSON.stringify(hud.me));
}
{
  // Сокращения модели доживают до hud-expand.js: свернутьКоды (его зовёт
  // HUDвКодах, которым разворачивают новый ответ) «nc» не трогает.
  const к = C.свернутьКоды({ me: { sec: [{ id: 's3', f: 'nc', hd: ['Олег', 'nc'], lv: 'nc' }], fct: ['nc'] } });
  const с0 = к.me.sec[0];
  проверить('свернутьКоды: «nc»-сокращения модели на месте до разворота', с0.id === 's3' && с0.f === 'nc' && с0.lv === 'nc' && JSON.stringify(с0.hd) === '["Олег","nc"]' && JSON.stringify(к.me.fct) === '["nc"]', JSON.stringify(к.me));
}
{
  // Уже сохранённые данные на экране (разбор schema.js): «nc»-секрета и «nc» среди людей нет.
  const { normalizeJSONData } = await import(pathToFileURL(path.join(ROOT, 'schema.js')).href);
  const д = normalizeJSONData({ me: { sec: [{ f: 'nc', hd: ['Вера'] }, { f: 'Тайна', hd: ['Вера', 'nc'], knw: [{ n: 'nc' }, { n: 'Глеб' }], stt: 'nc' }], fct: ['nc', 'Факт'] } });
  const с = д.memory.secrets;
  проверить('показ: секрет «nc» не виден', с.length === 1 && с[0].fact === 'Тайна', JSON.stringify(с));
  проверить('показ: «nc» среди «не знает» и «знает» и в статусе не виден', JSON.stringify(с[0].hidden) === '["Вера"]' && с[0].knows.length === 1 && с[0].knows[0].name === 'Глеб' && !/\bnc\b/i.test(String(с[0].status)), JSON.stringify(с[0]));
  проверить('показ: факт «nc» не виден', JSON.stringify(д.memory.important) === '["Факт"]', JSON.stringify(д.memory.important));
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
if (провалов) process.exitCode = 1;
