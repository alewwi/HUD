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
import { нужноПолноеИмя } from './korean-names.js?v=23.90.82-species.1';
import { наборАватарок, выбратьНаборАватарок } from './settings.js?v=23.90.82-species.1';
import { getSafeUserName } from './utils.js?v=23.90.82-species.1';
import { namesLikelySame } from './names.js?v=23.90.82-species.1';

/**
 * Палитра для плейсхолдеров аватарок: цвет выбирается по хэшу имени.
 * Цвета — из семьи акцента темы (--hud-tone-base пишет palette.js): на розовой
 * теме — оттенки розового, на винной — вина и багрянца. Радуга с жёлтым,
 * оранжевым и зелёным выбивалась из темы. Светлота умеренная: на кружке
 * белые инициалы. Тон уводим от акцента не дальше, чем секции карточки.
 */
const тонАватарки = (сдвиг, s, l) => `hsl(calc(var(--hud-tone-base, 330) + ${сдвиг}) ${s}% ${l}%)`;
export const HUD_AVATAR_COLORS = [
  тонАватарки(0, 62, 42), тонАватарки(-12, 52, 34), тонАватарки(8, 46, 48), тонАватарки(-18, 48, 42),
  тонАватарки(4, 70, 30), тонАватарки(-6, 38, 50), тонАватарки(-14, 64, 46), тонАватарки(10, 56, 36),
];

let avatarUrlCache = {};
export function invalidateAvatarCache() { avatarUrlCache = {}; кэшМиниатюр.clear(); }

// --- Ручные аватарки -------------------------------------------------------
// Нормализация имени для сравнения: регистр, ё/е и лишние пробелы не должны
// мешать совпадению «Дарен Ларош» и «эдгар  харгрейв».
function normName(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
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
  if (!персонаж && наборАватарок().avatarUserImg && isPinnedUserName(name)) return наборАватарок().avatarUserImg;
  if (наборАватарок().avatarCharImg && isPinnedCharName(name)) return наборАватарок().avatarCharImg;
  return строкаПортрета(name)?.img || null;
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
      const allMes = Array.from(document.querySelectorAll('#chat .mes'));
      for (let i = allMes.length - 1; i >= 0; i--) {
          const mes = allMes[i];
          if (mes.getAttribute('is_user') === 'true' || mes.getAttribute('is_system') === 'true') continue;
          if (всеСловаЕсть(имяАвтора(mes))) {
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
      if (src && old?.getAttribute('src') === src) return;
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
      ? (наборАватарок().avatarUserImg || getUserAvatarUrl())
      : el.hasAttribute('data-ava-primary') ? getAvatarUrl(name, el.getAttribute('data-ava-primary') === '1', true)?.url : overrideAvatarUrl(name);
    // Аватарка, которую HUD нашёл в Таверне сам (карточка персонажа,
    // собеседник в журнале звонков), тоже обновляется: картинку персонажа
    // могли поменять, пока карточка висит в чате.
    if (!url && el.hasAttribute('data-ava-auto') && !el.hasAttribute('data-ava-primary')) {
      // Как при отрисовке (фотоПоИмени): иначе у игрока здесь фото пропадало.
      url = фотоПоИмени(name);
    }
    if (el.tagName === 'IMG' || el.classList.contains('hud-avatar-placeholder')) {
      if (el.tagName === 'IMG' && url && el.getAttribute('src') === url) return;
      swapBigAvatar(el, url);
      return;
    }
    if (url) {
      el.classList.add('has-img');
      el.style.backgroundImage = "url('" + url + "')";
    } else {
      el.classList.remove('has-img');
      // Пустой data-ava-bg — заливку без картинки даёт CSS (кружки видов).
      const фон = el.getAttribute('data-ava-bg');
      el.style.backgroundImage = фон === '' ? '' : (фон || 'none');
    }
  });
}

export function getAvatarUrl(characterName, isPrimary = false, персонаж = isPrimary) {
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
  if (наборАватарок().avatarUserImg) return наборАватарок().avatarUserImg;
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
export function фотоПоИмени(имя) {
  try {
    let url = overrideAvatarUrl(имя);
    const игрок = getSafeUserName();
    if (!url && игрок && namesLikelySame(имя, игрок)) url = getUserAvatarUrl();
    if (!url) { const a = getAvatarUrl(имя, false); url = a && a.url; }
    return url || '';
  } catch (_) { return ''; }
}
