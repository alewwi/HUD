// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// «Кто пишет промпт» в окне «Детали кадра» (phone-image-gen.js): профиль
// подключения, лимит ответа и что модель видит, кроме снимка. Настройки общие
// для всех фото, читает их photo-context.js. Списки профилей и лорбуков и
// сохранение отдаёт index.js (связьФото).
import { т, английский } from './i18n.js?v=23.91.36-species.1';
import { settings } from './settings.js?v=23.91.36-species.1';
import { связьФото, весКонтекста } from './photo-engine.js?v=23.91.36-species.1';
import { лимитИгрока, длинаОтветаТаверны } from './utils.js?v=23.91.36-species.1';
import { словаТокенов } from './render/token-note.js?v=23.91.36-species.1';

const сохранить = () => { try { связьФото.saveSettings?.(); } catch (e) { console.warn('[TavernOS HUD] настройки фото:', e); } };
const выбранныеКниги = () => (Array.isArray(settings.photoLorebooks) ? settings.photoLorebooks.filter(Boolean) : []);
const число = n => n.toLocaleString(английский() ? 'en-US' : 'ru-RU');

/**
 * Раздел для окна. сделать(tag, куда, текст, класс) и поле(tag, подпись, куда) — из окна.
 * Возвращает { показать(видно), ход(номер) }: списки и вес справки читаются при каждом
 * открытии окна, а вес сообщений — когда известно, в каком ходе сделан снимок.
 */
export function разделПромпта(куда, сделать, поле) {
  const раздел = сделать('details', куда, '', 'hud-shot-opts');
  const шапка = сделать('summary', раздел);
  сделать('span', шапка, 'Кто пишет промпт');
  const кратко = сделать('small', шапка);
  const тело = сделать('div', раздел, '', 'hud-shot-opts-body');
  сделать('small', тело, 'Текстовая модель превращает описание снимка в английский промпт. Эти настройки общие для всех фото.');

  const профиль = поле('select', 'Профиль подключения', тело);
  const лимит = поле('input', 'Токенов на ответ', тело);
  Object.assign(лимит, { type: 'number', min: '0', step: 'any', inputMode: 'numeric' });
  сделать('small', тело, словаТокенов()).dataset.hudTok = '';
  сделать('small', тело, 'Запас нужен думающим моделям: рассуждения тоже считаются.');
  const слов = поле('input', 'Слов в промпте', тело);
  Object.assign(слов, { type: 'number', min: '0', step: '10', inputMode: 'numeric' });
  сделать('small', тело, 'О такой длине HUD просит модель, сам промпт не обрезается. 0 — сколько модель сочтёт нужным. Тегам длина не задаётся.');

  const видит = сделать('div', тело, '', 'hud-shot-opts-sees');
  видит.setAttribute('role', 'group');
  видит.setAttribute('aria-label', т('Что модель видит, кроме снимка'));
  сделать('strong', видит, 'Что модель видит, кроме снимка');
  const сообщений = поле('input', 'Сообщений истории', видит);
  Object.assign(сообщений, { type: 'number', min: '0', step: '1', inputMode: 'numeric' });
  сделать('small', видит, 'Считаются назад от хода, где сделан снимок, вместе с ним: что было позже, модель не увидит. Уходят целиком, без блока HUD. 0 — не давать.');
  const карточка = поле('checkbox', 'Карточка персонажа', видит);
  const персона = поле('checkbox', 'Персона игрока', видит);

  const книги = сделать('details', видит, '', 'hud-shot-books');
  const заголовокКниг = сделать('summary', книги);
  сделать('span', заголовокКниг, 'Лорбуки');
  const сколькоКниг = сделать('small', заголовокКниг);
  const список = сделать('div', книги, '', 'hud-shot-books-list');
  const всеЗаписи = поле('checkbox', 'Все записи выбранных лорбуков', книги);
  сделать('small', книги, 'Выключено — только записи, чьи ключи есть в описании снимка, в именах или в двух сообщениях до снимка, и постоянные записи.');
  const обновить = сделать('button', книги, 'Обновить списки');
  const вес = сделать('small', видит);
  вес.setAttribute('role', 'status');

  const подписать = () => {
    const токены = лимитИгрока(settings.photoMaxTokens, 4096) || длинаОтветаТаверны();
    кратко.textContent = [профиль.selectedOptions?.[0]?.textContent, токены ? `${число(токены)} ${т('ток.')}` : ''].filter(Boolean).join(' · ');
    const n = выбранныеКниги().length;
    сколькоКниг.textContent = n ? `${т('Выбрано')}: ${n}` : т('Не выбрано');
  };
  // Предела у справки нет, поэтому её размер видно сразу.
  let замер = 0, ход = -1;
  const взвесить = async () => {
    const мой = ++замер, n = await весКонтекста(ход).catch(() => 0);
    if (мой === замер) вес.textContent = n ? `${т('К каждому запросу добавится примерно токенов')}: ${число(n)}` : '';
  };

  const заполнитьПрофиль = () => {
    let профили = [];
    try { профили = связьФото.списокПрофилей?.() || []; } catch (_) { профили = []; }
    const было = String(settings.photoProfileId || '');
    профиль.replaceChildren(new Option(т('Та же модель, что у HUD'), ''), ...профили.map(p => new Option(p.name || p.id, p.id)));
    // Удалённый профиль виден, а не подменён молча: перед запросом HUD спросит (profile-guard.js).
    if (было && !профили.some(p => String(p.id) === было)) профиль.add(new Option(т('Профиль недоступен — выберите другой'), было));
    профиль.value = было;
  };
  let чтение = 0;
  const заполнитьКниги = async () => {
    const мой = ++чтение;
    let имена = [];
    try { имена = await связьФото.книги?.() || []; } catch (_) { имена = []; }
    if (мой !== чтение) return;
    const было = выбранныеКниги();
    // Удалённую книгу убираем из выбора; список не загрузился — выбор не трогаем.
    if (имена.length && было.some(n => !имена.includes(n))) { settings.photoLorebooks = было.filter(n => имена.includes(n)); сохранить(); }
    const показать = имена.length ? имена : было;
    список.replaceChildren();
    // Выбранные сверху: в списке из сотни книг их иначе не найти.
    for (const имя of [...показать].sort((а, б) => было.includes(б) - было.includes(а))) {
      const строка = сделать('label', список, '', 'is-check'), галка = сделать('input', строка), подпись = сделать('span', строка);
      галка.type = 'checkbox';
      галка.checked = было.includes(имя);
      подпись.textContent = имя;
      галка.onchange = () => {
        const без = выбранныеКниги().filter(n => n !== имя);
        settings.photoLorebooks = галка.checked ? [...без, имя] : без;
        сохранить(); подписать(); void взвесить();
      };
    }
    if (!показать.length) сделать('small', список, 'Лорбуков пока нет.');
    подписать();
  };

  профиль.onchange = () => { settings.photoProfileId = профиль.value || ''; сохранить(); подписать(); };
  лимит.onchange = () => {
    settings.photoMaxTokens = лимитИгрока(лимит.value);
    лимит.value = String(settings.photoMaxTokens);
    сохранить(); подписать();
  };
  слов.onchange = () => {
    settings.photoPromptWords = лимитИгрока(слов.value, 120);
    слов.value = String(settings.photoPromptWords);
    сохранить();
  };
  сообщений.onchange = () => {
    settings.photoMessages = лимитИгрока(сообщений.value, 2);
    сообщений.value = String(settings.photoMessages);
    сохранить(); void взвесить();
  };
  for (const [галка, ключ] of [[карточка, 'photoIncludeCard'], [персона, 'photoIncludePersona'], [всеЗаписи, 'photoLoreAll']]) {
    галка.onchange = () => { settings[ключ] = галка.checked; сохранить(); void взвесить(); };
  }
  обновить.onclick = () => { заполнитьПрофиль(); подписать(); void заполнитьКниги().then(взвесить); };

  return {
    ход(номер) { ход = номер; if (!раздел.hidden) void взвесить(); },
    показать(видно) {
      раздел.hidden = !видно;
      if (!видно) return;
      заполнитьПрофиль();
      лимит.value = String(settings.photoMaxTokens ?? 4096);
      слов.value = String(settings.photoPromptWords ?? 120);
      сообщений.value = String(settings.photoMessages ?? 2);
      карточка.checked = settings.photoIncludeCard === true;
      персона.checked = settings.photoIncludePersona === true;
      всеЗаписи.checked = settings.photoLoreAll === true;
      подписать();
      void заполнитьКниги().then(взвесить);
    },
  };
}
