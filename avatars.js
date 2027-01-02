// hud-manager/avatars.js
//
// Разрешение URL аватарок персонажа и юзера + кэш. Самодостаточный модуль:
// зависит только от DOM и глобалей SillyTavern. Вынесено из index.js без
// изменения поведения.

// Кэш аватарок по имени персонажа: поиск идёт назад по ВСЕМ .mes в чате (нужно найти
// самое свежее упоминание имени), в длинном чате это дорогая операция, а вызывается она
// на каждый рендер карточки HUD. Кэшируем результат и сбрасываем его только когда в чат
// реально добавляются новые сообщения (см. invalidateAvatarCache()).
// Ручные аватарки читаются прямо из настроек: модуль и так знает про DOM
// и глобали SillyTavern, ещё одна зависимость ничего не усложняет.
import { нужноПолноеИмя } from './korean-names.js?v=23.91.44-species.1';
import { наборАватарок, выбратьНаборАватарок } from './settings.js?v=23.91.44-species.1';
import { getSafeUserName, escapeHtml, адресДляCss, flattenFieldValue } from './utils.js?v=23.91.44-species.1';
import { namesLikelySame } from './names.js?v=23.91.44-species.1';
import { картинкаГруппы } from './group-look.js?v=23.91.44-species.1';

/**
 * Палитра для плейсхолдеров аватарок: цвет выбирается по хэшу имени.
 * Цвета — из семьи акцента темы (--hud-tone-base пишет palette.js): на розовой
 * теме — оттенки розового, на винной — вина и багрянца. Радуга с жёлтым,
 * оранжевым и зелёным выбивалась из темы. Светлота умеренная: на кружке
 * белые инициалы. Тон уводим от акцента не дальше, чем секции карточки.
 */
const тонАватарки = (сдвиг, s, l) => `hsl(calc(var(--hud-tone-base, 330) + ${сдвиг}) ${s}% calc(${l}% * var(--hud-tone-k, 1)))`;
export const HUD_AVATAR_COLORS = [
  тонАватарки(0, 62, 42), тонАватарки(-12, 52, 34), тонАватарки(8, 46, 48), тонАватарки(-18, 48, 42),
  тонАватарки(4, 70, 30), тонАватарки(-6, 38, 50), тонАватарки(-14, 64, 46), тонАватарки(10, 56, 36),
];

let avatarUrlCache = {};
export function invalidateAvatarCache() { avatarUrlCache = {}; кэшМиниатюр.clear(); }

// --- Ручные аватарки -------------------------------------------------------
// Нормализация имени для сравнения: регистр, ё/е и лишние пробелы не должны
// мешать совпадению «Дарен Ларош» и «эдгар  харгрейв». Дефис и апостроф модель
// пишет разными знаками, на вид одинаковыми, — приводим к одному (как names.js).
function normName(s) {
  return String(s || '').normalize('NFKC').toLowerCase().replace(/ё/g, 'е').replace(/[‐‑‒–—―−]/g, '-').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
}

function namesOf(raw) {
  return String(raw || '').split(/[,;\n]/).map(normName).filter(Boolean);
}

// Краткое имя может заменить полное. Две разные фамилии при одном имени не склеиваем:
// в чатах персонаж встречается и полным именем, и одним лишь именем.
function nameMatches(target, list) {
  const t = normName(target);
  if (!t) return false;
  const tFirst = t.split(' ')[0];
  return list.some(nm => (нужноПолноеИмя(t) || нужноПолноеИмя(nm)) ? namesLikelySame(nm, t) : nm === t || ((!nm.includes(' ') || !t.includes(' ')) && nm.split(' ')[0] === tFirst));
}

// Имя закреплено за {{char}}? Тогда никакой другой персонаж не должен
// получить его фото — и наоборот.
function isPinnedCharName(name) {
  const list = namesOf(наборАватарок().avatarCharNames);
  return list.length > 0 && nameMatches(name, list);
}

function hasPinnedCharNames() {
  return namesOf(наборАватарок().avatarCharNames).length > 0;
}

// URL вручную назначенной аватарки или null.
function isPinnedUserName(name) {
  const list = namesOf(наборАватарок().avatarUserNames);
  return list.length > 0 && nameMatches(name, list);
}

// При подтверждении имени переносим только совпавшие псевдонимы.
// Старое фото и прочие имена остаются в списке для повторного использования.
export function закрепитьИмена(entry) {
  const chosen = new Set(namesOf(entry.names));
  if (!chosen.size) return false;
  let changed = false;
  const набор = наборАватарок();
  for (const other of набор.avatarOverrides || []) {
    if (other === entry || !other?.names) continue;
    const parts = other.names.split(/[,;\n]/);
    const keep = parts.filter(n => !chosen.has(normName(n)));
    if (keep.length === parts.length) continue;
    // Общая строка старых версий правится в копии этого набора.
    (набор.своя ? набор.своя(other) : other).names = keep.map(n => n.trim()).filter(Boolean).join(', ');
    changed = true;
  }
  if (changed) набор.отметитьNPC?.();
  return changed;
}

// Карандаш (точно=true) берёт только строку с этим же именем: «Вера» не должна
// открывать и перезаписывать строку «Вера Грей». Нечёткое совпадение — для показа.
function строкаПортрета(name, точно = false) {
  const rows = Array.isArray(наборАватарок().avatarOverrides) ? наборАватарок().avatarOverrides : [];
  const exact = rows.find(r => r?.img && namesOf(r.names).includes(normName(name)));
  if (exact || точно) return exact || null;
  // Короткое имя связываем с карточкой только при однозначном совпадении.
  const matches = rows.filter(r => r?.img && nameMatches(name, namesOf(r.names)));
  return matches.length === 1 ? matches[0] : null;
}

function сИменемКарточки(name, names) {
  const parts = new Map();
  for (const part of String(names || '').split(/[,;\n]/).concat(name)) {
    const key = normName(part);
    if (key && !parts.has(key)) parts.set(key, part.trim());
  }
  return [...parts.values()].join(', ');
}

export function данныеПортрета(name, user) {
  const role = user ? 'User' : isPinnedCharName(name) ? 'Char' : '';
  const row = role ? null : строкаПортрета(name, true);
  const names = role ? наборАватарок()['avatar' + role + 'Names'] : row?.names;
  const img = role ? наборАватарок()['avatar' + role + 'Img'] : row?.img;
  return { names: сИменемКарточки(name, names), img };
}

export function назначитьПортрет(name, user, img, names) {
  виденныеФото.delete(img); битыеФото.delete(img); // файл могли положить заново
  const role = user ? 'User' : isPinnedCharName(name) ? 'Char' : '';
  if (role) {
    наборАватарок()['avatar' + role + 'Img'] = img;
    if (names !== undefined) наборАватарок()['avatar' + role + 'Names'] = сИменемКарточки(name, names);
  } else {
    if (!Array.isArray(наборАватарок().avatarOverrides)) наборАватарок().avatarOverrides = [];
    let row = строкаПортрета(name, true);
    if (!row) {
      row = { id: 'ava' + Date.now().toString(36) };
      наборАватарок().avatarOverrides = [row, ...наборАватарок().avatarOverrides];
    }
    наборАватарок().отметитьNPC?.();
    row = наборАватарок().своя?.(row) || row;
    row.img = img;
    row.names = сИменемКарточки(name, names ?? row.names);
    закрепитьИмена(row);
  }
  invalidateAvatarCache();
}

export function overrideAvatarUrl(name, персонаж = false) {
  if (!персонаж && живоеФото(наборАватарок().avatarUserImg) && isPinnedUserName(name)) return наборАватарок().avatarUserImg;
  if (живоеФото(наборАватарок().avatarCharImg) && isPinnedCharName(name)) return наборАватарок().avatarCharImg;
  return живоеФото(строкаПортрета(name)?.img) || null;
}

// Картинку, вписанную вручную, могли удалить с диска: кружок с фоном тогда
// оставался пустым — ни фото, ни инициалов. Каждый адрес проверяем один раз
// (картинка всё равно нужна на экране); не открылась дважды — фото нет, и
// кружки возвращаются к карточке или к инициалам.
const виденныеФото = new Set(), битыеФото = new Set();
function живоеФото(url) {
  if (!url || typeof Image !== 'function' || /^(data|blob):/i.test(url)) return url;
  if (битыеФото.has(url)) return '';
  if (!виденныеФото.has(url)) {
    виденныеФото.add(url);
    const проба = (ещё) => {
      const img = new Image();
      img.onerror = () => {
        if (ещё) { setTimeout(() => проба(false), 3000); return; }
        битыеФото.add(url);
        invalidateAvatarCache();
        try { refreshAvatarFaces(); } catch (_) { /* карточек на странице нет */ }
        // Гербы, граф, бой и другие рисунки меняются только с самой карточкой (settings-ui.js).
        document.dispatchEvent(new Event('hud-avatar-broken'));
      };
      img.src = url;
    };
    проба(true);
  }
  return url;
}

// Слова имени без регистра, ё/е, знаков препинания и лишних пробелов.
// Однобуквенные слова («K.») не считаем: по ним ничего не опознать.
function словаИмени(s) {
  return normName(s).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 1);
}

// Данные SillyTavern. В текущих версиях карточки и номер выбранной лежат в
// getContext(), а глобальных window.characters и window.this_chid нет —
// на них поиск аватарки по имени и не находил ничего. Глобальные оставлены
// запасным вариантом для старых сборок.
function контекстST() {
  try {
    const ctx = window.SillyTavern && window.SillyTavern.getContext && window.SillyTavern.getContext();
    if (ctx) return ctx;
  } catch (_) {}
  return null;
}
let персоныST;
function файлПерсоны(ctx) {
  return персоныST?.user_avatar || ctx?.userAvatar || ctx?.user_avatar || window.user_avatar;
}
let составГруппы;
export function сменаПортретов() {
  const ctx = контекстST();
  const смена = выбратьНаборАватарок(ctx, файлПерсоны(ctx));
  const состав = ctx?.groupId == null ? '' : JSON.stringify(ctx.groups?.find(g => String(g.id) === String(ctx.groupId))?.members);
  const изменился = состав !== составГруппы;
  составГруппы = состав;
  invalidateAvatarCache();
  if (смена) document.getElementById('hud-ava-list')?.dispatchEvent(new Event('hud-avatars-changed'));
  return смена || изменился;
}
export async function подключитьПортреты() {
  сменаПортретов();
  try { персоныST = await import('/scripts/personas.js'); } catch { /* старые сборки */ }
  return сменаПортретов();
}
function карточкиST() {
  const ctx = контекстST();
  if (ctx && Array.isArray(ctx.characters)) return ctx.characters;
  return Array.isArray(window.characters) ? window.characters : null;
}
function номерКарточкиST() {
  const ctx = контекстST();
  if (ctx && ctx.characterId !== undefined && ctx.characterId !== null) return ctx.characterId;
  return window.this_chid;
}
// Имя автора сообщения. В разметке оно в .name_text и в атрибуте ch_name;
// .mes_name — прежнее название, его оставляем на всякий случай.
function имяАвтора(mes) {
  const узел = mes.querySelector('.name_text, .mes_name');
  return (узел && узел.textContent) || mes.getAttribute('ch_name') || '';
}

function resolveAvatarUrl(characterName, isPrimary) {
  const searchName = (characterName || '').toLowerCase().trim();
  // Все слова имени должны найтись среди слов другого имени. Прежняя
  // проверка по одному первому слову для «THE LANTERNS Damian Hartley»
  // сводилась к «the» и приклеивала чужую аватарку.
  const слова = словаИмени(characterName);
  const всеСловаЕсть = (другое) => {
    if (нужноПолноеИмя(characterName)) return namesLikelySame(characterName, другое);
    if (!слова.length) return false;
    const там = new Set(словаИмени(другое));
    return слова.every(w => там.has(w));
  };
  const ctx = контекстST();
  const группа = ctx?.groupId != null && ctx.groupId !== '';
  const текущая = !группа && карточкиST()?.[номерКарточкиST()];
  // Для одинаковых имён важен файл открытой карточки, а не порядок в библиотеке.
  if (текущая?.avatar && текущая.avatar !== 'none' &&
      (всеСловаЕсть(текущая.name) || (isPrimary && !нужноПолноеИмя(characterName) &&
      (!hasPinnedCharNames() || isPinnedCharName(characterName))))) {
    const file = текущая.avatar;
    return /^(https?:|data:|\/)/.test(file) ? { url: file, thumbUrl: file } : адресМиниатюры(file);
  }
  // В группе совпадение с последним автором ненадёжно, если есть тёзки.
  const участники = группа && ctx.groups?.find(g => String(g.id) === String(ctx.groupId))?.members;
  if (Array.isArray(участники)) {
    const подходят = (карточкиST() || []).filter(c => c?.avatar && участники.includes(c.avatar) && всеСловаЕсть(c.name));
    if (подходят.length > 1) return null;
    if (подходят.length === 1) return адресМиниатюры(подходят[0].avatar);
  }
  if (searchName) {
      // Авторов в чате единицы, а сообщений сотни: разбор имени — раз на автора.
      const ответы = new Map();
      const этотАвтор = (автор) => { if (!ответы.has(автор)) ответы.set(автор, всеСловаЕсть(автор)); return ответы.get(автор); };
      const allMes = Array.from(document.querySelectorAll('#chat .mes'));
      for (let i = allMes.length - 1; i >= 0; i--) {
          const mes = allMes[i];
          if (mes.getAttribute('is_user') === 'true' || mes.getAttribute('is_system') === 'true') continue;
          if (этотАвтор(имяАвтора(mes))) {
              const img = mes.querySelector('.avatar img, .avatar_img');
              if (img) {
                  const src = img.src || (img.style && img.style.backgroundImage ? img.style.backgroundImage.replace(/url\(['"]?|['"]?\)/g, '') : null);
                  if (src && !src.includes('undefined') && !src.includes('none')) return { url: src, thumbUrl: src };
              }
          }
      }
  }
  return null;
}

// Адрес миниатюры зависит только от имени файла, а спрашивают его на
// каждый пузырь в мессенджере и на каждую строку в списке контактов.
// Считаем один раз на файл.
const кэшМиниатюр = new Map();
function адресМиниатюры(file) {
  const готовое = кэшМиниатюр.get(file);
  if (готовое) return готовое;
  const пара = {
    url: (typeof window.getThumbnailUrl === 'function')
      ? window.getThumbnailUrl('avatar', file)
      : `/thumbnail?type=avatar&file=${encodeURIComponent(file)}`,
    thumbUrl: `/characters/${encodeURIComponent(file)}`,
  };
  кэшМиниатюр.set(file, пара);
  return пара;
}

// Миниатюра Таверны (/thumbnail?type=avatar&file=…) — копия 96×144. Баннер и
// визитка растягивают её на всю шапку, и картинка мылится, поэтому там нужен
// оригинал. Папки — те, из которых сервер Таверны отдаёт оригиналы.
const ПАПКИ_ОРИГИНАЛОВ = { avatar: 'characters', persona: 'User Avatars', bg: 'backgrounds' };
const базаАдреса = () => {
  try { if (typeof location !== 'undefined' && location.origin && location.origin !== 'null') return location.origin; } catch (_) { /* нет location */ }
  return 'http://hud.local';
};
export function полнаяКартинка(url) {
  const s = String(url || '');
  if (!s.includes('/thumbnail')) return url;
  try {
    const u = new URL(s, базаАдреса());
    if (!u.pathname.endsWith('/thumbnail')) return url;
    const папка = ПАПКИ_ОРИГИНАЛОВ[u.searchParams.get('type')];
    const файл = u.searchParams.get('file');
    if (!папка || !файл) return url;
    const путь = u.pathname.slice(0, -'/thumbnail'.length) + '/' + encodeURIComponent(папка) + '/' + encodeURIComponent(файл);
    return /^[a-z][a-z0-9+.-]*:/i.test(s) ? u.origin + путь : путь;
  } catch (_) { return url; }
}

// Одна ли это картинка: миниатюра и её оригинал, относительный и полный
// адрес, %20 и пробел — одно и то же. Нужно для дружбы с расширениями вроде
// AvatarDeblur: они меняют миниатюры на оригиналы прямо в разметке, и без
// этой сверки HUD при каждом обновлении возвращал бы миниатюру обратно.
function ключКартинки(url) {
  const s = String(полнаяКартинка(url) || '');
  // Лёгкая копия (blob:) — та же картинка, что её оригинал.
  if (s.startsWith('blob:') && исходникЛёгкой.has(s)) return ключКартинки(исходникЛёгкой.get(s));
  if (s.startsWith('data:') || s.startsWith('blob:')) return s;
  try {
    const u = new URL(s, базаАдреса());
    u.searchParams.delete('t');
    let путь = u.pathname;
    try { путь = decodeURIComponent(путь); } catch (_) { /* битая кодировка — как есть */ }
    return u.origin + путь + u.search;
  } catch (_) { return s; }
}
export function однаКартинка(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  return ключКартинки(a) === ключКартинки(b);
}
// Адрес из background-image: url("…") → …
const адресИзФона = (фон) => { const m = String(фон || '').match(/url\((['"]?)(.*?)\1\)/); return m ? m[2] : ''; };

// Лёгкие копии крупных картинок. Оригинал карточки обычно 1200×1600 и около
// 2 МБ, а баннер на экране шириной в карточку (~370px, на телефоне ~215px),
// портрет визитки — 78px. Браузер держал бы в памяти всю картинку
// (1200×1600 — около 7,7 МБ) ради узкой полосы. Поэтому оригинал загружаем
// один раз, уменьшаем до нужной ширины (с запасом на плотность экрана) и
// показываем копию. Копии живут до перезагрузки страницы; ширины идут
// ступенями, чтобы карточки одного размера делили одну копию.
const ШАГИ_ЛЁГКИХ = [256, 480, 720, 960, 1280];
const лёгкие = new Map();        // `${шаг}|${адрес}` → blob: копии или сам адрес, если уменьшать незачем
const исходникЛёгкой = new Map(); // blob: → адрес оригинала (для однаКартинка)
const заказыЛёгких = new Map();   // тот же ключ → Promise, пока копия готовится
let слушаемПравки = false;
export function шагЛёгкой(пикселей) {
  const нужно = Math.ceil(Number(пикселей) || 0);
  return ШАГИ_ЛЁГКИХ.find(ш => ш >= нужно) || ШАГИ_ЛЁГКИХ[ШАГИ_ЛЁГКИХ.length - 1];
}
const плотность = () => { try { return Math.max(1, Number(window.devicePixelRatio) || 1); } catch (_) { return 1; } };
// Ступень для полосы шириной в карточку. Карточку ещё не вставили — берём
// ширину уже стоящей карточки или ленты чата; ничего нет — 420px.
// Замер заставляет браузер пересчитать вёрстку, а карточки в длинном чате
// рисуются пачкой — меряем не чаще раза в 3 секунды. И не посреди отрисовки:
// отдаём прежнее, а новое узнаём сразу после кадра, когда вёрстка уже посчитана.
let замерБаннера = { шаг: 0, когда: 0 }, ждётЗамера = false;
export function шагБаннера() {
  if (!замерБаннера.шаг) return измеритьБаннер();
  if (Date.now() - замерБаннера.когда >= 3000 && !ждётЗамера) {
    ждётЗамера = true;
    requestAnimationFrame(() => setTimeout(() => { ждётЗамера = false; измеритьБаннер(); }));
  }
  return замерБаннера.шаг;
}
function измеритьБаннер() {
  let ширина = 0;
  try {
    const есть = document.querySelector('#chat .hud-os-card');
    ширина = (есть && есть.getBoundingClientRect().width) || (document.querySelector('#chat .mes_text')?.getBoundingClientRect().width) || 0;
  } catch (_) { ширина = 0; }
  const шаг = шагЛёгкой((ширина || 420) * плотность() * 1.1);
  // Без замера (карточек ещё нет) не запоминаем: следующая отрисовка померит.
  if (ширина) замерБаннера = { шаг, когда: Date.now() };
  return шаг;
}
// Портрет визитки: 78px, в арке 78×100 — берём 100px.
export const шагПортрета = () => шагЛёгкой(100 * плотность());
// data: и blob: уже в памяти — уменьшать их незачем, а пометка с data:
// продублировала бы в разметке всю картинку.
export const облегчаемыйАдрес = (url) => { const s = String(url || ''); return !!s && !/^(data|blob):/i.test(s); };
const можноОблегчить = (url) => облегчаемыйАдрес(url) && typeof Image === 'function' && typeof document !== 'undefined' && typeof document.createElement === 'function';
export function готоваяЛёгкая(url, шаг) { return лёгкие.get(шаг + '|' + url) || ''; }
export function сброситьЛёгкие() { лёгкие.clear(); }
// Картинку персонажа или персоны могли заменить под тем же именем файла.
function слушатьПравки() {
  if (слушаемПравки) return;
  const ctx = контекстST();
  if (!ctx || !ctx.eventSource || !ctx.eventTypes) return;
  слушаемПравки = true;
  for (const имя of ['CHARACTER_EDITED', 'PERSONA_CHANGED']) if (ctx.eventTypes[имя]) ctx.eventSource.on(ctx.eventTypes[имя], сброситьЛёгкие);
}
async function уменьшить(img, ширина, высота) {
  // createImageBitmap с resizeQuality: 'high' уменьшает чище, чем один drawImage.
  let источник = img;
  try { if (typeof createImageBitmap === 'function') источник = await createImageBitmap(img, { resizeWidth: ширина, resizeHeight: высота, resizeQuality: 'high' }); } catch (_) { источник = img; }
  const холст = document.createElement('canvas');
  холст.width = ширина; холст.height = высота;
  const к = холст.getContext('2d');
  к.imageSmoothingEnabled = true; к.imageSmoothingQuality = 'high';
  к.drawImage(источник, 0, 0, ширина, высота);
  if (источник !== img && источник.close) источник.close();
  // WebP хранит прозрачность; браузер без WebP отдаст PNG — тоже годится.
  const blob = await new Promise(r => холст.toBlob(r, 'image/webp', 0.9));
  холст.width = холст.height = 0;
  return blob;
}
export function заказатьЛёгкую(url, шаг) {
  if (!можноОблегчить(url)) return Promise.resolve(url);
  слушатьПравки();
  const ключ = шаг + '|' + url;
  if (лёгкие.has(ключ)) return Promise.resolve(лёгкие.get(ключ));
  if (заказыЛёгких.has(ключ)) return заказыЛёгких.get(ключ);
  const заказ = new Promise((готово) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = async () => {
      let итог = url;
      try {
        const w = img.naturalWidth, h = img.naturalHeight;
        // Уменьшать есть смысл, только если оригинал заметно шире нужного.
        if (w > шаг * 1.15 && h > 0) {
          const blob = await уменьшить(img, шаг, Math.max(1, Math.round(h * шаг / w)));
          if (blob && blob.size) { итог = URL.createObjectURL(blob); исходникЛёгкой.set(итог, url); }
        }
      } catch (_) { итог = url; } // чужой адрес без CORS и т. п. — остаётся оригинал
      лёгкие.set(ключ, итог);
      заказыЛёгких.delete(ключ);
      готово(итог);
    };
    // Ошибку не запоминаем: картинку могут вернуть, а onerror разметки сам возьмёт запасную.
    img.onerror = () => { заказыЛёгких.delete(ключ); готово(url); };
    img.src = url;
  });
  заказыЛёгких.set(ключ, заказ);
  return заказ;
}
// Разметка помечает крупные картинки data-hud-light="шаг|адрес оригинала".
// Копия готова — меняем у всех таких мест сразу.
function поставитьЛёгкую(el) {
  const ключ = el.getAttribute && el.getAttribute('data-hud-light');
  const лёгкая = ключ && лёгкие.get(ключ);
  if (!лёгкая) return;
  const url = ключ.slice(ключ.indexOf('|') + 1);
  if (лёгкая === url) return;
  if (el.tagName === 'IMG') { if (el.getAttribute('src') !== лёгкая && однаКартинка(el.getAttribute('src'), url)) el.setAttribute('src', лёгкая); return; }
  if (el.style && адресИзФона(el.style.backgroundImage) !== лёгкая && однаКартинка(адресИзФона(el.style.backgroundImage), url)) el.style.backgroundImage = `url("${лёгкая}")`;
}
// Копию заказываем, только когда картинка показалась на экране: свёрнутые
// карточки и скрытые вкладки браузер и раньше не грузил (фон у скрытого
// узла не скачивается), а в групповом чате иначе сразу скачались бы
// оригиналы всех персонажей.
const заказатьПоКлючу = (ключ) => {
  const i = String(ключ || '').indexOf('|');
  if (i > 0) облегчить(ключ.slice(i + 1), Number(ключ.slice(0, i)));
};
let показ = null;
const подПоказом = new Set();
function заметитьУзел(el) {
  const ключ = el.getAttribute && el.getAttribute('data-hud-light');
  if (!ключ) return;
  if (лёгкие.has(ключ)) { поставитьЛёгкую(el); return; }
  if (typeof IntersectionObserver !== 'function') { заказатьПоКлючу(ключ); return; }
  if (!показ) {
    показ = new IntersectionObserver((записи) => {
      for (const з of записи) {
        if (!з.isIntersecting) continue;
        показ.unobserve(з.target); подПоказом.delete(з.target);
        заказатьПоКлючу(з.target.getAttribute('data-hud-light'));
      }
    }, { rootMargin: '300px' });
  }
  // Узлы, которые убрали со страницы невидимыми, не дают события — чистим сами.
  if (подПоказом.size > 200) for (const у of подПоказом) if (!у.isConnected) { показ.unobserve(у); подПоказом.delete(у); }
  подПоказом.add(el);
  показ.observe(el);
}
// Разметку HUD собирает строкой и вставляет потом, а вкладки — и вовсе по
// нажатию. Следим за вставками в чат и в боковую панель HUD (sidebar.js,
// #hud-side): готовая копия встаёт сразу, нет — ждём показа. Панель
// появляется позже чата — её подхватит следующий вызов.
const подСлежкой = new Set();
let слежка = null;
function следитьЗаВставками() {
  if (typeof MutationObserver !== 'function' || typeof document === 'undefined' || !document.getElementById) return;
  for (const id of ['chat', 'hud-side']) {
    const корень = document.getElementById(id);
    if (!корень || подСлежкой.has(корень)) continue;
    if (!слежка) {
      слежка = new MutationObserver((изменения) => {
        for (const и of изменения) for (const узел of и.addedNodes) {
          if (узел.nodeType !== 1) continue;
          if (узел.hasAttribute('data-hud-light')) заметитьУзел(узел);
          if (узел.firstElementChild) узел.querySelectorAll('[data-hud-light]').forEach(заметитьУзел);
        }
      });
    }
    подСлежкой.add(корень);
    слежка.observe(корень, { childList: true, subtree: true });
    // То, что успели вставить до начала слежки.
    корень.querySelectorAll('[data-hud-light]').forEach(заметитьУзел);
  }
}
export function облегчить(url, шаг) {
  следитьЗаВставками();
  return заказатьЛёгкую(url, шаг).then((лёгкая) => {
    if (!лёгкая || лёгкая === url || typeof document === 'undefined' || !document.querySelectorAll) return;
    const ключ = шаг + '|' + url;
    document.querySelectorAll('[data-hud-light]').forEach((el) => { if (el.getAttribute('data-hud-light') === ключ) поставитьЛёгкую(el); });
  });
}
// Для разметки: готовая копия, если есть, иначе оригинал. Копию закажет
// слежка, когда узел с пометкой покажется на экране.
export function крупнаяЛёгкая(url, шаг) {
  if (!url) return '';
  следитьЗаВставками();
  return готоваяЛёгкая(url, шаг) || url;
}


// Обновление аватарок без перерисовки HUD.
//
// Перерисовать блок нельзя: при первом проходе исходный текст [HUD]...[/HUD]
// заменяется готовой разметкой, и во второй раз разбирать уже нечего —
// именно поэтому картинки менялись только после перезагрузки страницы.
// Поэтому правим сами кружки: у каждого есть data-ava-name с именем и
// data-ava-bg с исходной заливкой, так что вернуть всё назад тоже можно.
function swapBigAvatar(el, url) {
  const isImg = el.tagName === 'IMG';
  function replace(next) {
    for (const key of ['avaName', 'avaRole', 'avaAuto', 'avaPrimary']) {
      if (key in el.dataset) next.dataset[key] = el.dataset[key];
    }
    el.replaceWith(next);
  }
  if (url) {
    if (isImg) { el.src = url; el.dataset.avaManual = '1'; return; }
    const img = document.createElement('img');
    img.className = el.className.replace('hud-avatar-placeholder', 'hud-avatar');
    img.src = url; img.alt = 'avatar';
    img.dataset.avaManual = '1';
    replace(img);
    return;
  }
  // Ручную картинку убрали — возвращаем заглушку с инициалом.
  if (isImg && (el.dataset.avaManual === '1' || el.hasAttribute('data-ava-auto') || el.dataset.avaRole === 'user')) {
    const ph = document.createElement('div');
    ph.className = el.className.replace('hud-avatar', 'hud-avatar-placeholder');
    ph.textContent = '👤';
    replace(ph);
  }
}

export function refreshAvatarFaces(root) {
  const scope = root || document;
  scope.querySelectorAll('[data-ava-name]').forEach(el => {
    const name = el.getAttribute('data-ava-name') || '';
    if (el.classList.contains('hud-perc-face')) {
      const src = getAvatarUrl(name, el.getAttribute('data-ava-primary') === '1', true)?.url;
      const old = el.querySelector('img');
      if (src && однаКартинка(old?.getAttribute('src'), src)) return;
      old?.remove();
      el.classList.toggle('has-img', !!src);
      if (src) {
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => { if (img.parentNode === el) { el.classList.remove('has-img'); img.remove(); } };
        img.src = src;
        el.append(img);
      }
      return;
    }
    let url = el.getAttribute('data-ava-role') === 'user'
      ? getUserAvatarUrl()
      : el.hasAttribute('data-ava-primary') ? getAvatarUrl(name, el.getAttribute('data-ava-primary') === '1', true)?.url
      // Аватарка, которую HUD нашёл в Таверне сам (карточка персонажа,
      // собеседник в журнале звонков), тоже обновляется: картинку персонажа
      // могли поменять, пока карточка висит в чате. Ищем как при отрисовке
      // (фотоПоИмени): иначе у игрока здесь фото пропадало. data-ava-exact —
      // общий чат, служба, курьер: лицо по похожему имени им не положено.
      : el.hasAttribute('data-ava-auto') ? фотоПоИмени(name, el.hasAttribute('data-ava-exact')) : overrideAvatarUrl(name);
    if (el.tagName === 'IMG' || el.classList.contains('hud-avatar-placeholder')) {
      if (el.tagName === 'IMG' && url && однаКартинка(el.getAttribute('src'), url)) return;
      // Портрет визитки крупный — ему оригинал, как при отрисовке (render/character.js).
      swapBigAvatar(el, url && el.closest?.('.hud-header.is-visit') && облегчаемыйАдрес(полнаяКартинка(url)) ? крупнаяЛёгкая(полнаяКартинка(url), шагПортрета()) : url);
      return;
    }
    if (url) {
      el.classList.add('has-img');
      if (!однаКартинка(адресИзФона(el.style.backgroundImage), url)) el.style.backgroundImage = "url('" + String(url).replace(/'/g, '%27') + "')";
    } else {
      el.classList.remove('has-img');
      // Пустой data-ava-bg — заливку без картинки даёт CSS (кружки видов).
      const фон = el.getAttribute('data-ava-bg');
      el.style.backgroundImage = фон === '' ? '' : (фон || 'none');
    }
  });
}

export function getAvatarUrl(characterName, isPrimary = false, персонаж = isPrimary) {
  // Модель изредка присылает имя списком или объектом: карточка из-за этого не собиралась.
  if (characterName && typeof characterName !== 'string') characterName = flattenFieldValue(characterName);
  // Ручная аватарка идёт раньше кэша: её меняют в настройках, и результат
  // должен быть виден сразу, без перерисовки всего чата.
  const manual = overrideAvatarUrl(characterName, персонаж);
  if (manual) return { url: manual, thumbUrl: manual };
  const searchName = (characterName || '').toLowerCase().trim();
  const cacheKey = searchName + '::' + (isPrimary ? '1' : '0');
  if (avatarUrlCache.hasOwnProperty(cacheKey)) return avatarUrlCache[cacheKey];
  const result = resolveAvatarUrl(characterName, isPrimary);
  avatarUrlCache[cacheKey] = result;
  return result;
}

export function getUserAvatarUrl() {
  // Закреплённая вручную аватарка игрока перекрывает автоопределение.
  if (живоеФото(наборАватарок().avatarUserImg)) return наборАватарок().avatarUserImg;
  return фотоПерсоны();
}

/**
 * Картинка из самой Таверны, мимо ручных портретов: персона игрока или карточка
 * персонажа. Для кнопки «Взять из карточки» (avatar-crop.js). Адрес — без имени
 * сервера: на телефоне и на компьютере он разный. Нет картинки — пустая строка.
 */
export function фотоИзТаверны(name, игрок, главный = false) {
  const url = String((игрок ? фотоПерсоны() : resolveAvatarUrl(name, главный)?.url) || '');
  if (!url || !облегчаемыйАдрес(url)) return '';
  try {
    const u = new URL(url, location.href);
    if (u.searchParams.has('t')) u.searchParams.delete('t');
    return u.origin === new URL(location.href).origin ? u.pathname + u.search : u.href;
  } catch (_) { return url; }
}

function фотоПерсоны() {
  const годный = (src) => src && !src.includes('undefined') && !/(^|\/)none$/.test(src) ? src : null;
  const изУзла = (el) => el && годный(el.src || (el.style && el.style.backgroundImage ? el.style.backgroundImage.replace(/url\(['"]?|['"]?\)/g, '') : ''));
  try {
      const активная = файлПерсоны(контекстST());
      if (активная && активная !== 'none') {
        if (/^(https?:|data:|\/)/.test(активная)) return активная;
        return '/thumbnail?type=persona&file=' + encodeURIComponent(активная);
      }
      // 1. Выбранная персона в панели Таверны — самое точное, но разметка
      //    панели меняется от версии к версии.
      for (const sel of ['#user_avatar_block .avatar.selected img', '#user_avatar_block .avatar_img.selected', '.selected_avatar img', '#avatar_img_me']) {
          const src = изУзла(document.querySelector(sel));
          if (src) return src;
      }
      // 2. Контекст Таверны: от разметки не зависит.
      const ctx = контекстST();
      const миниатюра = (файл) => {
          if (!файл || файл === 'none') return null;
          if (/^(https?:|data:|\/)/.test(файл)) return файл;
          const f = (ctx && typeof ctx.getThumbnailUrl === 'function') ? ctx.getThumbnailUrl : window.getThumbnailUrl;
          return typeof f === 'function' ? f('persona', файл) : `/User Avatars/${encodeURIComponent(файл)}`;
      };
      if (ctx) {
          // Будущие версии могут отдавать файл персоны прямо в контексте.
          const прямо = миниатюра(ctx.user_avatar || ctx.userAvatar);
          if (прямо) return прямо;
          // Персоны: { 'файл.png': 'Имя' } — ищем ту, чьё имя сейчас у игрока.
          const персоны = ctx.powerUserSettings && ctx.powerUserSettings.personas;
          if (персоны && ctx.name1) {
              const свои = Object.keys(персоны).filter(файл => String(персоны[файл]).trim() === String(ctx.name1).trim());
              if (свои.length === 1) return миниатюра(свои[0]);
          }
          // Последнее сообщение игрока помнит аватарку, с которой было отправлено.
          const чат = Array.isArray(ctx.chat) ? ctx.chat : [];
          for (let i = чат.length - 1; i >= 0; i--) {
              const m = чат[i];
              if (m && m.is_user && годный(String(m.force_avatar || ''))) return m.force_avatar;
          }
      }
      // 3. Старые сборки: глобальные переменные.
      let file = window.user_avatar;
      if (!file && typeof window.getUserAvatar === 'function') file = window.getUserAvatar();
      const старое = миниатюра(file);
      if (старое) return старое;
      // 4. Последнее, что видно в чате.
      const src = изУзла(document.querySelector('.mes[is_user="true"] .avatar img'));
      if (src) return src;
  } catch (e) {} return null;
}

// Фото по имени — одно для всех кружков: ручная аватарка, персона игрока,
// карточка или сообщение в Таверне — что найдётся. Нет — пустая строка, и
// кружок рисует инициалы. Прежде телефон и перехваты брали только ручную
// аватарку: у игрока и у персонажа с карточкой там оставались инициалы.
// Магазин, служба, канал и общий чат — не человек: «Марк Авто» и «Вера, Глеб»
// не должны получить лицо Марка или Веры только потому, что имя похоже.
const НЕ_ЧЕЛОВЕК = /[,;&@#]|\s(?:и|and|\+)\s|(?:^|[^\p{L}])(?:чат|chat|групп[аы]|group|семья|семейн\p{L}*|family|команда|team|канал|channel|новости|news|рассылка|бот|bot|служба|сервис|автосервис|service|поддержка|support|банк|bank|такси|taxi|доставка|delivery|курьерская|аптека|pharmacy|магазин|shop|store|маркет\p{L}*|market|кафе|cafe|бар|ресторан|restaurant|пиццерия|пекарня|bakery|салон|salon|студия|studio|ателье|клиника|clinic|больница|hospital|поликлиника|стоматология|школа|school|отель|hotel|клуб|club|агентство|agency|компания|company|авто|auto|охрана|security|полиция|police|скорая|диспетчер\p{L}*|dispatch)(?![\p{L}])/iu;
export const неЧеловек = (имя) => НЕ_ЧЕЛОВЕК.test(String(имя || '').trim());

/**
 * Фото только при полном совпадении имени: общий чат, служба, курьер.
 * Картинка, которую игрок поставил группе в телефоне (phone-group.js), главнее.
 * Похожее имя не годится — ни вписанное вручную, ни с карточки Таверны.
 */
export function фотоТочно(имя) {
  const н = normName(имя);
  if (!н) return '';
  const группы = картинкаГруппы(имя);
  if (группы) return группы;
  const набор = наборАватарок();
  if (namesOf(набор.avatarCharNames).includes(н) && живоеФото(набор.avatarCharImg)) return набор.avatarCharImg;
  const ручное = живоеФото(строкаПортрета(имя, true)?.img);
  if (ручное) return ручное;
  if (н === normName(getSafeUserName()) || namesOf(набор.avatarUserNames).includes(н)) return getUserAvatarUrl() || '';
  const ctx = контекстST();
  const группа = ctx?.groupId != null && ctx.groupId !== '';
  const участники = группа ? ctx.groups?.find(g => String(g.id) === String(ctx.groupId))?.members || [] : null;
  const карточки = участники ? (карточкиST() || []).filter(c => участники.includes(c?.avatar)) : [карточкиST()?.[номерКарточкиST()]];
  const свои = карточки.filter(c => c?.avatar && c.avatar !== 'none' && normName(c.name) === н);
  if (свои.length !== 1) return '';
  return /^(https?:|data:|\/)/.test(свои[0].avatar) ? свои[0].avatar : адресМиниатюры(свои[0].avatar).url;
}

// точно — подходит только полное совпадение имени (фотоТочно).
export function фотоПоИмени(имя, точно = false) {
  try {
    if (точно || неЧеловек(имя)) return фотоТочно(имя);
    let url = overrideAvatarUrl(имя);
    const игрок = getSafeUserName();
    if (!url && игрок && namesLikelySame(имя, игрок)) url = getUserAvatarUrl();
    if (!url) { const a = getAvatarUrl(имя, false); url = a && a.url; }
    return url || '';
  } catch (_) { return ''; }
}

/**
 * Кружок человека: фото, а без него — буквы. Один на все блоки, где рисуют
 * инициалы. Вид (размер, фон букв) — у своего класса; .hud-ava-fill (base.css)
 * кладёт фото и прячет буквы. data-ava-* — чтобы refreshAvatarFaces менял
 * картинку без перерисовки. тег — узел разметки, стиль — свои переменные.
 */
export function кружокФото(тег, класс, имя, буквы, стиль = '', { точно = false, внутри = '' } = {}) {
  const url = фотоПоИмени(имя, точно);
  const вид = [стиль, url ? `background-image:url('${адресДляCss(url)}')` : ''].filter(Boolean).join(';');
  return `<${тег} class="${класс ? класс + ' ' : ''}hud-ava-fill${url ? ' has-img' : ''}" data-ava-name="${escapeHtml(имя)}" data-ava-auto="1"${точно ? ' data-ava-exact="1"' : ''} data-ava-bg=""${вид ? ` style="${вид}"` : ''}${внутри ? '' : ' aria-hidden="true"'} data-i18n-skip>${escapeHtml(буквы)}${внутри}</${тег}>`;
}

/** То же внутри SVG: фото по кругу поверх букв; нет фото — пустая строка. */
let номерФото = 0;
export function фотоSvg(имя, x, y, r, контур = '') {
  const url = фотоПоИмени(имя);
  if (!url) return '';
  const id = 'hud-pic-' + (++номерФото), ф = (n) => +n.toFixed(1);
  return `<clipPath id="${id}">${контур || `<circle cx="${ф(x)}" cy="${ф(y)}" r="${ф(r)}"/>`}</clipPath><image class="pic" href="${escapeHtml(url)}" x="${ф(x - r)}" y="${ф(y - r)}" width="${ф(r * 2)}" height="${ф(r * 2)}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id})"/>`;
}
