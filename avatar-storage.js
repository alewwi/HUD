// Файлы принадлежат текущему пользователю Таверны. Имя не раскрывает бота или персону.
import { ФАЙЛ, синхронизировать } from './settings-sync.js?v=23.91.23-species.1';

const folder = 'TavernOS-HUD-avatars';
const prefix = '/user/images/' + folder + '/';
const owned = /^hud-[a-f0-9]{64}\.(?:png|webp|jpg|gif)$/;
const embedded = /^data:image\/(png|webp|jpe?g|gif);base64,/i;
const pending = new Map();
const context = () => window.SillyTavern.getContext();

async function request(url, body, method = body ? 'POST' : 'GET') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { method, cache: 'no-store', signal: controller.signal,
      ...(body && { headers: context().getRequestHeaders(), body: JSON.stringify(body) }) });
    if (!res.ok) throw Error('HTTP ' + res.status);
    if (method === 'HEAD') {
      const size = Number(res.headers.get('content-length'));
      if (!Number.isSafeInteger(size) || size < 1) throw Error('Missing size');
      return size;
    }
    if (url === '/api/images/delete') return;
    return url.startsWith(prefix) ? new Uint8Array(await res.arrayBuffer()) : await res.json();
  } finally { clearTimeout(timer); }
}

function* slots(settings) {
  if (!settings) return;
  for (const data of [settings, ...Object.values(settings.avatarProfiles || {})]) {
    if (!data) continue;
    for (const key of ['avatarUserImg', 'avatarCharImg']) if (data[key]) yield [data, key];
    if (Array.isArray(data.avatarOverrides)) for (const row of data.avatarOverrides) if (row?.img) yield [row, 'img'];
  }
}

async function describe(src) {
  const match = embedded.exec(src);
  const image = src.slice(match[0].length);
  const bytes = Uint8Array.from(atob(image), c => c.charCodeAt(0));
  if (!bytes.length) throw Error('Empty image');
  // На телефоне при подключении по HTTP crypto.subtle может быть недоступен.
  const hash = globalThis.crypto?.subtle
    ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('')
    : (await import('/lib.js')).sha256(bytes);
  const format = match[1].toLowerCase().replace('jpeg', 'jpg');
  return { image, bytes, format, filename: 'hud-' + hash + '.' + format };
}

async function files() {
  const list = await request('/api/images/list', { folder, sortField: 'name' });
  if (!Array.isArray(list)) throw Error('Invalid image list');
  return new Set(list.filter(name => typeof name === 'string' && owned.test(name)));
}

async function upload(src, existing) {
  const { image, bytes, format, filename } = await describe(src);
  const url = prefix + filename;
  const matches = saved => saved.length === bytes.length && saved.every((b, i) => b === bytes[i]);
  // После прерванной записи имя может остаться в списке с неполным файлом.
  // Восстанавливаем только собственный файл по хешу исходника.
  if (existing.has(filename) && matches(await request(url))) return url;
  const result = await request('/api/images/upload', { image, format, filename, ch_name: folder });
  if (result.path !== url && '/' + result.path !== url) throw Error('Unexpected avatar path');
  const saved = await request(url);
  if (!matches(saved)) throw Error('Avatar verification failed');
  existing.add(filename);
  return url;
}

function store(src, existing) {
  if (!pending.has(src)) pending.set(src, (async () => upload(src, existing || await files()))().finally(() => pending.delete(src)));
  return pending.get(src);
}

// При недоступном сервере исходник останется в настройках до следующей попытки.
export async function сохранитьФото(src) {
  if (!embedded.test(src)) return src;
  try { return await store(src); } catch { return src; }
}

export async function перенестиФото(settings, save) {
  const sources = new Set();
  for (const [obj, key] of slots(settings)) if (embedded.test(obj[key])) sources.add(obj[key]);
  if (!sources.size) return 0;
  const existing = await files();
  const verified = new Map();
  let failed = 0;
  for (const src of sources) {
    try { verified.set(src, await store(src, existing)); }
    catch (error) {
      failed++;
      if (error.name === 'AbortError' || error instanceof TypeError || globalThis.navigator?.onLine === false) break;
    }
  }
  // За время запросов наборы могли сменить, удалить или синхронизировать.
  let changed = false;
  for (const [obj, key] of slots(settings)) {
    const url = verified.get(obj[key]);
    if (url) { obj[key] = url; changed = true; }
  }
  if (changed) save();
  return failed;
}

// Файл настроек переносят на другую Таверну, где папки с портретами нет.
// Ссылки на свои файлы заменяем картинками внутри копии (data URL); при загрузке
// файла перенестиФото снова сохранит их файлами. Возвращает число неудач.
const типы = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', gif: 'image/gif' };
export async function встроитьФото(copy, limit = 8 * 1024 * 1024) {
  const ready = new Map();
  let failed = 0;
  for (const [obj, key] of Array.from(slots(copy))) {
    const src = obj[key];
    if (typeof src !== 'string' || embedded.test(src)) continue;
    let path;
    try { path = new URL(src, location.href).pathname; } catch { continue; }
    const name = path.startsWith(prefix) ? path.slice(prefix.length) : '';
    if (!owned.test(name)) continue;
    if (!ready.has(name)) {
      ready.set(name, (async () => {
        const bytes = await request(prefix + name);
        if (!bytes.length || bytes.length > limit) throw Error('Avatar size');
        let text = '';
        for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return 'data:' + типы[name.split('.').pop()] + ';base64,' + btoa(text);
      })().catch(() => null));
    }
    const data = await ready.get(name);
    if (data) obj[key] = data; else failed++;
  }
  return failed;
}

// Набор бота привязан к файлу карточки. Таверна при переименовании меняет файл,
// и портреты переезжают к новому ключу вместе с наборами персон этого бота.
// Уже существующий набор под новым ключом не затираем.
export function перенестиНаборыБота(settings, старый, новый) {
  const наборы = settings?.avatarProfiles;
  if (!наборы || typeof наборы !== 'object' || !старый || !новый || старый === новый) return 0;
  let перенесено = 0;
  for (const ключ of Object.keys(наборы)) {
    let части;
    try { части = JSON.parse(ключ); } catch { continue; }
    if (!Array.isArray(части) || части[0] !== 'bot' || части[1] !== старый) continue;
    const новыйКлюч = JSON.stringify(['bot', новый, ...части.slice(2)]);
    const запись = наборы[ключ], занят = наборы[новыйКлюч];
    if (!запись || запись.moved || (новыйКлюч in наборы && !занят?.moved)) continue;
    запись.at = Math.max(Date.now(), (Number(запись.at) || 0) + 1, (Number(занят?.at) || 0) + 1);
    наборы[новыйКлюч] = запись;
    // Пустая пометка вместо удаления: иначе слияние настроек (settings-sync.js)
    // вернёт старый набор из файла или с другого устройства.
    наборы[ключ] = { at: запись.at, moved: true };
    перенесено++;
  }
  // «Взять из карточки» хранит адрес карточки в Таверне — он тоже сменился.
  // Апостроф браузер в адресе кодирует сам, encodeURIComponent — нет.
  const адрес = файл => '/thumbnail?type=avatar&file=' + encodeURIComponent(файл).replace(/'/g, '%27');
  const было = адрес(старый), стало = адрес(новый);
  for (const [obj, key] of slots(settings)) if (obj[key] === было) { obj[key] = стало; перенесено++; }
  return перенесено;
}

let retry, running;
export function подключитьХранилищеФото(settings, save) {
  try {
    const ctx = context(), события = ctx?.eventTypes || ctx?.event_types;
    if (события?.CHARACTER_RENAMED) ctx.eventSource?.on?.(события.CHARACTER_RENAMED, (старый, новый) => {
      if (перенестиНаборыБота(settings, старый, новый)) save();
    });
  } catch { /* старые сборки без событий */ }
  const run = () => {
    if (running) return schedule(1500);
    running = перенестиФото(settings, save).catch(() => true).then(failed => {
      running = null;
      document.dispatchEvent(new CustomEvent('hud-avatar-storage', { detail: { failed } }));
      if (failed) schedule(60000);
    });
  };
  function schedule(delay = 500) {
    clearTimeout(retry);
    retry = setTimeout(run, delay);
  }
  window.addEventListener('online', () => schedule());
  document.addEventListener('hud-avatar-retry', () => schedule());
  schedule();
}

// Общий список, все боты, группы и персоны, включая ещё не перенесённые данные.
// При ошибке чтения любой копии прерываем очистку.
async function protectedFiles(settings) {
  await синхронизировать();
  const remote = await request('/user/files/' + ФАЙЛ);
  if (!remote || typeof remote !== 'object' || Array.isArray(remote) || !Object.keys(remote).length) throw Error('Invalid settings');
  const keep = new Set();
  for (const copy of [remote, context().extensionSettings?.tavernOS_hud, JSON.parse(localStorage.getItem('hud_settings')), settings]) {
    if (!copy) continue;
    if (typeof copy !== 'object' || Array.isArray(copy) ||
        (copy.avatarProfiles != null && (typeof copy.avatarProfiles !== 'object' || Array.isArray(copy.avatarProfiles)))) {
      throw Error('Invalid avatar profiles');
    }
    for (const profile of [copy, ...Object.values(copy.avatarProfiles || {})]) {
      if (!profile || typeof profile !== 'object' || Array.isArray(profile) ||
          (profile.avatarOverrides != null && !Array.isArray(profile.avatarOverrides))) throw Error('Invalid avatar list');
    }
    for (const [obj, key] of slots(copy)) {
      const src = obj[key];
      if (embedded.test(src)) keep.add((await describe(src)).filename);
      else if (typeof src === 'string') {
        const path = new URL(src, location.href).pathname;
        if (path.startsWith(prefix)) keep.add(path.slice(prefix.length));
      }
    }
  }
  if (pending.size || running) throw Error('Avatar upload in progress');
  return keep;
}

export async function проверитьФайлыФото(settings) {
  const list = await files();
  const keep = await protectedFiles(settings);
  const unused = new Map();
  let total = 0;
  // Не открываем сотни одновременных соединений на телефоне.
  const queue = list.values();
  await Promise.all(Array.from({ length: Math.min(4, list.size) }, async () => {
    for (const name of queue) {
      const size = await request(prefix + name, null, 'HEAD');
      total += size;
      if (!keep.has(name)) unused.set(name, size);
    }
  }));
  return { total, unused };
}

export async function очиститьФото(settings, unused) {
  const keep = await protectedFiles(settings);
  let removed = 0;
  for (const name of unused.keys()) {
    if (!owned.test(name) || keep.has(name) || pending.size || running) continue;
    if (Array.from(slots(settings)).some(([obj, key]) => obj[key] === prefix + name || embedded.test(obj[key]))) continue;
    await request('/api/images/delete', { path: prefix + name });
    removed++;
  }
  return removed;
}
