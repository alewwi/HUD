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
import { нужноПолноеИмя } from './korean-names.js?v=23.90.73-species.1';
import { settings } from './settings.js?v=23.90.73-species.1';
import { getSafeUserName } from './utils.js?v=23.90.73-species.1';
import { namesLikelySame } from './names.js?v=23.90.73-species.1';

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
  const list = namesOf(settings.avatarCharNames);
  return list.length > 0 && nameMatches(name, list);
}

function hasPinnedCharNames() {
  return namesOf(settings.avatarCharNames).length > 0;
}

// URL вручную назначенной аватарки или null.
function isPinnedUserName(name) {
  const list = namesOf(settings.avatarUserNames);
  return list.length > 0 && nameMatches(name, list);
}

// При подтверждении имени переносим только совпавшие псевдонимы.
// Старое фото и прочие имена остаются в списке для повторного использования.
export function закрепитьИмена(entry) {
  const chosen = new Set(namesOf(entry.names));
  if (!chosen.size) return false;
  let changed = false;
  for (const other of settings.avatarOverrides || []) {
    if (other === entry || !other?.names) continue;
    const parts = other.names.split(/[,;\n]/);
    const keep = parts.filter(n => !chosen.has(normName(n)));
    if (keep.length === parts.length) continue;
    other.names = keep.map(n => n.trim()).filter(Boolean).join(', ');
    changed = true;
  }
  return changed;
}

function строкаПортрета(name) {
  const rows = Array.isArray(settings.avatarOverrides) ? settings.avatarOverrides : [];
  const exact = rows.find(r => r?.img && namesOf(r.names).includes(normName(name)));
  if (exact) return exact;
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
  const row = role ? null : строкаПортрета(name);
  const names = role ? settings['avatar' + role + 'Names'] : row?.names;
  const img = role ? settings['avatar' + role + 'Img'] : row?.img;
  return { names: сИменемКарточки(name, names), img };
}

export function назначитьПортрет(name, user, img, names) {
  const role = user ? 'User' : isPinnedCharName(name) ? 'Char' : '';
  if (role) {
    settings['avatar' + role + 'Img'] = img;
    if (names !== undefined) settings['avatar' + role + 'Names'] = сИменемКарточки(name, names);
  } else {
    if (!Array.isArray(settings.avatarOverrides)) settings.avatarOverrides = [];
    let row = строкаПортрета(name);
    if (!row) {
      row = { id: 'ava' + Date.now().toString(36) };
      settings.avatarOverrides.unshift(row);
    }
    row.img = img;
    row.names = сИменемКарточки(name, names ?? row.names);
    закрепитьИмена(row);
  }
  invalidateAvatarCache();
}

export function overrideAvatarUrl(name) {
  if (settings.avatarUserImg && isPinnedUserName(name)) return settings.avatarUserImg;
  if (settings.avatarCharImg && isPinnedCharName(name)) return settings.avatarCharImg;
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
  if (searchName) {
      const allMes = Array.from(document.querySelectorAll('.mes'));
      for (let i = allMes.length - 1; i >= 0; i--) {
          const mes = allMes[i];
          if (всеСловаЕсть(имяАвтора(mes))) {
              const img = mes.querySelector('.avatar img, .avatar_img');
              if (img) {
                  const src = img.src || (img.style && img.style.backgroundImage ? img.style.backgroundImage.replace(/url\(['"]?|['"]?\)/g, '') : null);
                  if (src && !src.includes('undefined') && !src.includes('none')) return { url: src, thumbUrl: src };
              }
          }
      }
  }
  // Если имена {{char}} закреплены вручную, а спрашивают не о нём —
  // фолбэк «взять аватарку из последнего сообщения бота» пропускаем: именно
  // он и приклеивал фото персонажа первому попавшемуся NPC.
  if (isPrimary && hasPinnedCharNames() && !isPinnedCharName(characterName)) return null;
  if (isPrimary && !нужноПолноеИмя(characterName)) {
      const botMsgs = Array.from(document.querySelectorAll('.mes:not([is_user="true"]):not([is_system="true"]) .avatar img'));
      if (botMsgs.length > 0) {
          const lastBotMsg = botMsgs[botMsgs.length - 1];
          if (lastBotMsg && lastBotMsg.src && !lastBotMsg.src.includes('undefined') && !lastBotMsg.src.includes('none')) return { url: lastBotMsg.src, thumbUrl: lastBotMsg.src };
      }
  }
  const карточки = карточкиST();
  if (!карточки) return null;
  const целое = словаИмени(characterName).join(' ');
  let char = карточки.find(c => c.name && словаИмени(c.name).join(' ') === целое);
  if (!char && целое && !нужноПолноеИмя(characterName)) char = карточки.find(c => c.name && словаИмени(c.name).join(' ').includes(целое));
  if (!char) char = карточки.find(c => c.name && всеСловаЕсть(c.name));
  const номер = номерКарточкиST();
  if (!char && isPrimary && !нужноПолноеИмя(characterName) && номер !== undefined && номер !== null) char = карточки[номер];
  if (!char || !char.avatar || char.avatar === 'none') return null;

  let file = char.avatar;
  if (file.startsWith('http') || file.startsWith('data:')) return { url: file, thumbUrl: file };
  return адресМиниатюры(file);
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
    let url = el.getAttribute('data-ava-role') === 'user'
      ? (settings.avatarUserImg || getUserAvatarUrl())
      : overrideAvatarUrl(name);
    // Аватарка, которую HUD нашёл в Таверне сам (карточка персонажа,
    // собеседник в журнале звонков), тоже обновляется: картинку персонажа
    // могли поменять, пока карточка висит в чате.
    if (!url && el.hasAttribute('data-ava-auto')) {
      // Как при отрисовке (фотоПоИмени): иначе у игрока здесь фото пропадало.
      if (el.getAttribute('data-ava-primary') === '1') { const найдено = getAvatarUrl(name, true); url = найдено && найдено.url; }
      else url = фотоПоИмени(name);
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

export function getAvatarUrl(characterName, isPrimary = false) {
  // Ручная аватарка идёт раньше кэша: её меняют в настройках, и результат
  // должен быть виден сразу, без перерисовки всего чата.
  const manual = overrideAvatarUrl(characterName);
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
  if (settings.avatarUserImg) return settings.avatarUserImg;
  const годный = (src) => src && !src.includes('undefined') && !/(^|\/)none$/.test(src) ? src : null;
  const изУзла = (el) => el && годный(el.src || (el.style && el.style.backgroundImage ? el.style.backgroundImage.replace(/url\(['"]?|['"]?\)/g, '') : ''));
  try {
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
