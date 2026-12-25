// hud-manager/profile-guard.js
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Выбранный профиль подключения удалили в Connection Manager. Раньше часть HUD молча
// брала основное подключение, часть отказывала. Теперь одинаково: до запроса HUD говорит,
// что случилось, и ждёт решения. «Использовать основное» — запрос уходит, и основное
// остаётся выбранным; «Настройки подключения» — туда, где профиль меняют; «Отмена» —
// ничего не отправлено. Основное, выбранное самим игроком, вопросов не вызывает.

import { settings } from './settings.js?v=23.91.17-species.1';
import { т } from './i18n.js?v=23.91.17-species.1';

// чей — кому нужен профиль; поля — списки этого профиля в панели настроек;
// ждёт — где профиль меняют, если в панели его нет: список в открытом окне.
const МЕСТА = {
  regenProfileId: { чей: 'HUD, телефон и переписка', поля: ['hud-regen-profile', 'hud-qs-profile'], окно: '.hud-lore-profile-pick' },
  assistantProfileId: { чей: 'Ассистент', поля: ['hud-ask-profile'] },
  musicProfileId: { чей: 'Музыка', поля: ['hud-music-profile'] },
  holidayProfileId: { чей: 'Праздники, доставка и места', поля: [], окно: '.hud-holgen-profile' },
  photoProfileId: { чей: 'Промпт для фото', поля: [], основное: 'модель, которая пишет HUD' },
};

let связь = {};
export function подключитьПроверкуПрофиля(с) { связь = { ...связь, ...с }; }

const контекст = () => { try { return window.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };

/** Профиль выбран, список профилей загружен, а его там нет. Списка ещё нет — судить не по чему. */
export function профильПропал(ключ, ctx = контекст()) {
  const id = String(settings[ключ] || ''), все = ctx?.extensionSettings?.connectionManager?.profiles;
  return !!id && Array.isArray(все) && !все.some(п => п && String(п.id) === id);
}

function разметка(место) {
  const окно = document.createElement('div');
  окно.className = 'hud-erase-box';
  const абзац = (тег, текст, класс = '') => { const у = document.createElement(тег); у.textContent = текст; if (класс) у.className = класс; окно.append(у); };
  абзац('b', т('Профиль подключения не найден'));
  абзац('p', т(место.чей), 'is-item');
  абзац('p', т('Здесь был выбран профиль, которого больше нет в Connection Manager. Запрос ещё не отправлен.'));
  абзац('p', т('Вместо него можно взять') + ': ' + т(место.основное || 'основное подключение Таверны') + '. ' + т('Этот выбор сохранится.'), 'is-note');
  return окно;
}

const спрашиваем = new Map(); // ключ → вопрос на экране: второй такой же не открываем
const отложены = new Set();   // на что игрок уже ответил «нет»: сами собой больше не спрашиваем

async function спросить(ключ, место) {
  const ctx = контекст(), окно = разметка(место);
  let ответ;
  if (typeof ctx?.callGenericPopup === 'function' && ctx.POPUP_TYPE) {
    ответ = await ctx.callGenericPopup(окно, ctx.POPUP_TYPE.CONFIRM, '', {
      okButton: т('Использовать основное'), cancelButton: т('Отмена'),
      customButtons: [{ text: т('Настройки подключения'), result: 2 }],
    });
  } else ответ = window.confirm([...окно.children].map(у => у.textContent).join('\n\n')) ? 1 : 0;
  if (ответ === 2) return 'настройки';
  return ответ ? 'да' : 'нет';
}

function кНастройкам(место) {
  const список = место.окно && [...document.querySelectorAll(место.окно)].find(у => у.isConnected);
  if (список) { список.scrollIntoView?.({ block: 'center' }); список.focus?.(); return; }
  if (место.поля.length) void связь.показатьНастройку?.({ где: 'панель', id: место.поля[0] });
}

/**
 * Можно ли отправлять запрос. Профиль на месте или не выбран — сразу true.
 * авто — запрос начал не игрок: после отказа HUD не переспрашивает на каждом ходу, а
 * коротко напоминает. → true; false — запрос не отправлять; 'настройки' — тоже нет,
 * игрок пошёл менять профиль (у фото окно открывает тот, кто позвал).
 * список — где профиль меняют прямо в открытом окне: тогда панель не нужна.
 */
export async function профильГотов(ключ, { авто = false, список = null } = {}) {
  if (!профильПропал(ключ)) return true;
  const место = МЕСТА[ключ], id = String(settings[ключ]), метка = ключ + ':' + id;
  if (авто && отложены.has(метка)) {
    связь.showHudToast?.('warning', т(место.чей), т('Запрос не отправлен: профиль подключения не найден. Выберите другой в настройках.'));
    return false;
  }
  if (!спрашиваем.has(метка)) спрашиваем.set(метка, спросить(ключ, место).finally(() => спрашиваем.delete(метка)));
  const ответ = await спрашиваем.get(метка);
  if (ответ !== 'да') {
    отложены.add(метка);
    if (ответ === 'настройки') { if (список?.isConnected) { список.scrollIntoView?.({ block: 'center' }); список.focus?.(); } else кНастройкам(место); return 'настройки'; }
    return false;
  }
  // Пока окно было открыто, профиль могли сменить или вернуть — тогда берём его.
  if (String(settings[ключ] || '') !== id || !профильПропал(ключ)) return true;
  settings[ключ] = '';
  связь.saveSettings?.();
  for (const поле of место.поля) { const с = document.getElementById(поле); if (с) с.value = ''; }
  // Списка-замены в окне лорбука больше нет: он сам перерисует строку.
  if (место.окно) for (const с of document.querySelectorAll(место.окно)) с.value = '';
  связь.showHudToast?.('info', т(место.чей), т('Прежнего профиля больше нет, запрос идёт через') + ': ' + т(место.основное || 'основное подключение Таверны') + '.');
  return true;
}
/** То же для «да или нет». */
export const можноСпросить = async (ключ, о) => (await профильГотов(ключ, о)) === true;
