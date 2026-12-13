import assert from 'node:assert/strict';
import { перенестиФото, сохранитьФото, проверитьФайлыФото, очиститьФото } from '../avatar-storage.js';

const prefix = '/user/images/TavernOS-HUD-avatars/';
const files = new Map();
const image = seed => 'data:image/webp;base64,' + Buffer.alloc(6500, seed).toString('base64');
globalThis.window = { SillyTavern: { getContext: () => ({ getRequestHeaders: () => ({}) }) } };
globalThis.location = { href: 'http://localhost/' };
globalThis.localStorage = { getItem: () => null };
let offline = false, corrupt = false, remote = { savedAt: 1 }, duringRead, uploads = 0;
globalThis.fetch = async (url, opts) => {
  if (offline) throw new TypeError('offline');
  const body = opts.body && JSON.parse(opts.body);
  if (url.startsWith('/user/files/')) return Response.json(remote);
  if (url === '/api/images/list') return Response.json([...files.keys()]);
  if (url === '/api/images/upload') {
    uploads++;
    assert.equal(body.ch_name, 'TavernOS-HUD-avatars');
    files.set(body.filename, Buffer.from(body.image, 'base64'));
    return Response.json({ path: prefix + body.filename });
  }
  if (url === '/api/images/delete') {
    assert.ok(body.path.startsWith(prefix));
    assert.ok(files.delete(body.path.slice(prefix.length)));
    return new Response();
  }
  assert.ok(url.startsWith(prefix));
  duringRead?.();
  const file = files.get(url.slice(prefix.length));
  return new Response(corrupt ? Buffer.alloc(file.length) : file, { headers: { 'content-length': file.length } });
};

let checks = 0, saves = 0;
const check = (ok, name) => { assert.ok(ok, name); checks++; };
const settings = { avatarCharImg: image(1), avatarUserImg: image(2),
  avatarOverrides: [{ names: 'А', img: image(3) }, { names: 'Б', img: 'https://example.org/a.png' }],
  avatarProfiles: Object.fromEntries(Array.from({ length: 1000 }, (_, i) =>
    [String(i), { avatarOverrides: [{ img: image(i % 100), names: 'NPC' }] }])) };
const size = JSON.stringify(settings).length;
await перенестиФото(settings, () => saves++);
check(uploads === 100 && saves === 1 && files.size === 100, 'один файл на уникальный портрет');
check(settings.avatarProfiles[1].avatarOverrides[0].img === settings.avatarCharImg, 'общая ссылка');
check(settings.avatarOverrides[1].img.startsWith('https:') && settings.avatarOverrides[0].names === 'А', 'ссылки и имена не изменены');
const after = JSON.stringify(settings).length;
check(after < size / 40 && !JSON.stringify(settings).includes('base64'), 'размер настроек');
console.log('Размер тестовых настроек', size, after);
await перенестиФото(settings, () => saves++);
check(saves === 1 && uploads === 100, 'повторный запуск');
offline = true;
const data = { avatarUserImg: await сохранитьФото(image(201)) };
check(data.avatarUserImg === image(201), 'локальный запасной вариант');
offline = false;
corrupt = true;
await перенестиФото(data, () => saves++);
check(data.avatarUserImg === image(201) && saves === 1, 'испорченный ответ той же длины');
corrupt = false;
await перенестиФото(data, () => saves++);
check(data.avatarUserImg.startsWith(prefix) && saves === 2 && uploads === 101, 'повтор без дублирования');
data.avatarUserImg = image(203);
duringRead = () => { data.avatarUserImg = 'new'; };
await перенестиФото(data, () => saves++);
duringRead = null;
check(data.avatarUserImg === 'new', 'смена во время загрузки');
const [one,two] = await Promise.all([сохранитьФото(image(204)), сохранитьФото(image(204))]);
check(one === two && uploads === 103, 'одновременный выбор');
files.set('other.webp', Buffer.alloc(10));
const { total, unused } = await проверитьФайлыФото(settings);
check(unused.size === 3 && total === 103 * 6500, 'расчёт места и защита неактивных наборов');
remote = { avatarUserImg: one };
unused.set('other.webp', 10);
check(await очиститьФото(settings, unused) === 2, 'проверка после подтверждения');
check(files.has('other.webp') && files.has(one.slice(prefix.length)), 'посторонний файл и новое назначение защищены');
const name = one.slice(prefix.length);
files.set(name, Buffer.from('partial'));
check(await сохранитьФото(image(204)) === one && files.get(name).length === 6500, 'восстановление неполного файла');
remote = { avatarProfiles: [] };
await assert.rejects(очиститьФото(settings, unused));
check(files.has(name), 'повреждённая копия не разрешает удаление');
offline = true;
await assert.rejects(очиститьФото(settings, unused));
check(files.size === 102, 'без доступа к настройкам удаления нет');
console.log(`проверок: ${checks}, провалов: 0`);
