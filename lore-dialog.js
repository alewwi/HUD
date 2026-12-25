// hud-manager/lore-dialog.js
//
// Окно «В лорбук»: из выделенного факта HUD собрать запись лорбука (сама или
// с помощью модели) и записать её через SillyTavern. Вынесено из index.js и
// грузится через import() при первом открытии окна (загрузитьЛор).

import { guardTouchSwipe, escapeHtml, генерацияТаверны, длинаОтветаТаверны, лимитИгрока } from './utils.js?v=23.91.16-species.1';
import { подписьТокенов } from './render/token-note.js?v=23.91.16-species.1';
import { понятнаяОшибка } from './hud-diagnostics.js?v=23.91.16-species.1';
import { ждёмМс } from './render/holiday-gen.js?v=23.91.16-species.1';
import { settings } from './settings.js?v=23.91.16-species.1';
import { профильПропал, можноСпросить } from './profile-guard.js?v=23.91.16-species.1';
import { т } from './i18n.js?v=23.91.16-species.1';
import { окноКонтекстаЛора, buildLoreGenPrompt, parseLoreGenResponse, loreAlreadyHas, buildLoreEntry } from './lore.js?v=23.91.16-species.1';

// Всё нужное из index.js приходит в «основа» (геттеры — значения живые):
// getAvailableHudLorebooks, getMainProtagonistNames, getStContextSafe, getStRequestHeadersSafe, loadHudLorebook, showHudToast.
let основа = null;
export function подключить(связь) { основа = связь; }

// Шов между index.js и events.js. Изменяемое состояние передаётся геттерами:
// cachedChatContainer переприсваивается здесь же, в initApp, а
// performanceIntersectionObserver создаётся и сбрасывается при смене
// performance-режима. settings и функции — стабильные ссылки.
// --- «Запомнить»: запись HUD → постоянная запись Lorebook ----------------
// Окно показывает ровно то, что будет записано, и в какую книгу. Ключи
// активации можно поправить руками: без них запись в World Info никогда не
// сработает, а угадать их автоматически получается не всегда.
let loreDialogOpen = false;

// Модуль World Info самого SillyTavern. Раньше мы писали файл книги напрямую
// через /api/worldinfo/edit, и это была тихая потеря данных: у ST есть свой
// кэш книг (worldInfoCache), наша запись в него не попадала, редактор
// показывал старое содержимое, а следующее сохранение со стороны ST
// возвращало файл к своей копии — вместе с исчезновением наших записей.
let worldInfoModulePromise = null;

export function getWorldInfoModule() {
  if (!worldInfoModulePromise) {
    // Без ?v=: это модуль SillyTavern, и любой хвост в пути даёт вторую его
    // копию — с собственным кэшем книг, мимо которого мы и писали.
    worldInfoModulePromise = import('../../../world-info.js').catch((e) => {
      console.debug('[TavernOS HUD] Модуль World Info недоступен, работаем через HTTP:', e);
      return null;
    });
  }
  return worldInfoModulePromise;
}

// Чтение книги: через ST, если получится, иначе прямым запросом.
export async function readLorebookForWrite(name) {
  const wi = await getWorldInfoModule();
  if (wi && typeof wi.loadWorldInfo === 'function') {
    try {
      const data = await wi.loadWorldInfo(name);
      if (data && typeof data === 'object' && data.entries) return data;
    } catch (e) { console.debug('[TavernOS HUD] loadWorldInfo не сработал:', e); }
  }
  return await основа.loadHudLorebook(name);
}

// Запись книги. saveWorldInfo обновляет и файл, и кэш ST, а reloadEditor
// перерисовывает открытую панель World Info — иначе новая запись появлялась
// только после перезагрузки страницы.
async function writeLorebook(name, book) {
  const wi = await getWorldInfoModule();
  if (wi && typeof wi.saveWorldInfo === 'function') {
    await wi.saveWorldInfo(name, book, true);
    try { if (typeof wi.reloadEditor === 'function') wi.reloadEditor(name); } catch (_) {}
    return 'st';
  }
  const res = await fetch('/api/worldinfo/edit', {
    method: 'POST', headers: основа.getStRequestHeadersSafe(),
    body: JSON.stringify({ name, data: book }), cache: 'no-cache',
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return 'http';
}

// Лимит ответа «Написать моделью»: 0 — длина ответа из настроек Таверны (как
// было раньше), иначе — ровно число игрока.
export const лимитЛора = (v = settings.loreGenMaxTokens) => лимитИгрока(v);

// откуда — номер сообщения, в чьём HUD нажали «Запомнить» (null — конец чата).
export async function openLoreDialog(text, keys, откуда = null) {
  if (loreDialogOpen) return;
  loreDialogOpen = true;

  const overlay = document.createElement('div');
  overlay.className = 'hud-modal-overlay';
  overlay.innerHTML = `
      <div class="hud-modal hud-lore-modal" role="dialog" aria-modal="true" aria-label="Запомнить в Lorebook">
        <div class="hud-modal-head">✚ Запомнить навсегда</div>
        <div class="hud-modal-body">
          <label class="hud-modal-label">Заголовок <i>под ним запись видно в списке World Info</i></label>
          <input type="text" class="hud-modal-title">
          <label class="hud-modal-label">Что записываем</label>
          <textarea class="hud-modal-text" rows="5"></textarea>
          <label class="hud-modal-label">Ключи активации <i>через запятую — по ним запись всплывёт в контексте</i></label>
          <input type="text" class="hud-modal-keys">
          <label class="hud-modal-label">В какую книгу</label>
          <select class="hud-modal-book"><option value="">Загружаю список…</option></select>
          <div class="hud-modal-note hud-lore-profile"></div>
          <fieldset style="display:grid;gap:6px;min-width:0;border:1px solid currentColor;border-radius:10px">
            <legend>Что отправить модели</legend>
            <small class="hud-lore-summary"></small>
            <label>Последние сообщения <input class="hud-lore-count" type="number" min="0" style="width:5em"></label>
            <small>Последние сообщения считаются назад от выбранного HUD включительно. Более поздние реплики не отправляются. 0 отключает историю и первое упоминание. Карточки выбираются отдельно.</small>
            <label title="Добавляет сообщение, в HUD которого впервые найден факт, и реплику перед ним, если они за пределами выбранного отрывка."><input type="checkbox" data-lore-option="loreFirst"> Первое упоминание в HUD</label><small>Добавляет сообщение, в HUD которого впервые найден факт, и реплику перед ним, если они за пределами выбранного отрывка.</small>
            <label title="Скрытые реплики тоже уйдут модели, в том числе при поиске первого упоминания."><input type="checkbox" data-lore-option="loreHidden"> Включать скрытые через /hide</label>
            <label title="Описание, характер и сценарий персонажа. В группе отправляются карточки участников."><input type="checkbox" data-lore-option="loreChar"> Карточка персонажа</label>
            <label title="Описание выбранной персоны пользователя."><input type="checkbox" data-lore-option="loreUser"> Персона игрока</label>
          </fieldset>
          <label class="hud-modal-label hud-lore-tokens-label">Токенов на ответ <i>для «Написать моделью»</i></label>
          <input type="number" class="hud-modal-tokens" min="0" step="any" inputmode="numeric" value="${лимитЛора()}" title="Сколько токенов модель может потратить на запись. Думающим моделям нужен запас: рассуждения тоже в счёт. 0 — длина ответа из настроек Таверны.">
          ${подписьТокенов('hud-lore-tokens-note')}
          <div class="hud-modal-note hud-lore-genstate" hidden></div>
        </div>
        <div class="hud-modal-foot">
          <button type="button" class="hud-modal-btn gen">✎ Написать моделью</button>
          <button type="button" class="hud-modal-btn cancel">Отмена</button>
          <button type="button" class="hud-modal-btn save" disabled>Записать</button>
        </div>
      </div>`;
  document.body.appendChild(overlay);
  guardTouchSwipe(overlay);

  const $ = (s) => overlay.querySelector(s);
  $('.hud-lore-summary').textContent = основа.сводки()
    ? т('Сообщения целиком. Вместо полных блоков HUD — сводки [HUD_SUMMARY] с выбранными полями.')
    : т('Сообщения целиком. Сводки HUD выключены в настройках.');
  const count = $('.hud-lore-count');
  count.value = settings.loreContextMessages ?? 10;
  const options = [...overlay.querySelectorAll('[data-lore-option]')];
  for (const input of options) input.checked = !!settings[input.dataset.loreOption];
  const update = () => {
    for (const input of options) input.disabled = !Number(count.value) && ['loreHidden','loreFirst'].includes(input.dataset.loreOption);
  };
  count.oninput = update;
  update();
  let profile = String(settings.regenProfileId || '');
  // Профиль удалили в Connection Manager — другой выбирают прямо здесь: настройки открылись
  // бы под окном, а закрыть его — потерять набранное. Запрос без ответа не уйдёт (profile-guard.js).
  const показатьПрофиль = () => {
    const строка = $('.hud-lore-profile'), все = основа.списокПрофилей(), выбран = все.find(p => String(p.id) === profile);
    const пропал = профильПропал('regenProfileId');
    строка.textContent = т('Профиль HUD') + ' · ' + (profile && !пропал ? выбран?.name || выбран?.id || т('Профиль недоступен — выберите другой')
      : пропал ? '' : т('Основной (текущий активный)'));
    if (!пропал) return;
    const список = document.createElement('select');
    список.className = 'hud-modal-book hud-lore-profile-pick';
    список.setAttribute('aria-label', т('Профиль HUD'));
    список.add(new Option(т('Профиль недоступен — выберите другой'), profile));
    список.add(new Option(т('Основной (текущий активный)'), ''));
    for (const p of все) список.add(new Option(p.name || p.id, String(p.id)));
    список.value = profile;
    список.onchange = () => {
      profile = settings.regenProfileId = список.value;
      основа.saveSettings?.();
      for (const id of ['hud-regen-profile', 'hud-qs-profile']) { const с = document.getElementById(id); if (с) с.value = profile; }
      показатьПрофиль();
    };
    строка.append(список);
  };
  показатьПрофиль();
  const chatId = основа.getStContextSafe()?.chatId;
  let отменаГенерации = null;
  // Закрыли окно — запрос тоже обрываем: иначе модель дописывала бы впустую.
  const close = () => { if (отменаГенерации) отменаГенерации.abort(); loreDialogOpen = false; overlay.remove(); document.removeEventListener('keydown', поКлавише); };
  const поКлавише = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', поКлавише);

  $('.hud-modal-text').value = String(text || '');
  $('.hud-modal-keys').value = String(keys || '');
  // Заголовок по умолчанию — первый ключ: это почти всегда имя, о ком запись.
  $('.hud-modal-title').value = String(keys || '').split(',')[0].trim();

  const select = $('.hud-modal-book');
  const saveBtn = $('.hud-modal-btn.save');
  const genBtn = $('.hud-modal-btn.gen');
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  $('.hud-modal-btn.cancel').addEventListener('click', close);

  // --- Написать моделью ---
  genBtn.addEventListener('click', async () => {
    // Пока идёт запрос, кнопка — «Отменить».
    if (отменаГенерации) { отменаГенерации.abort(); return; }
    const факт = $('.hud-modal-text').value.trim();
    if (!факт) { основа.showHudToast('error', 'Нечего описывать', 'Сначала впишите факт.'); return; }
    // Профиль могли удалить и пока окно открыто — смотрим сейчас, а не при открытии.
    if (профильПропал('regenProfileId')) {
      показатьПрофиль();
      if (!await можноСпросить('regenProfileId') || !overlay.isConnected || отменаГенерации) return;
      profile = String(settings.regenProfileId || '');
      показатьПрофиль();
    }
    const ctx = основа.getStContextSafe(), профильЗапроса = profile;
    if (!ctx || (!профильЗапроса && typeof ctx.generateRaw !== 'function')) {
      основа.showHudToast('error', 'Модель недоступна', 'SillyTavern не отдал функцию генерации.');
      return;
    }
    const состояние = $('.hud-lore-genstate');
    const отмена = new AbortController();
    отменаГенерации = отмена;
    saveBtn.disabled = true;
    const прежде = genBtn.textContent;
    genBtn.textContent = 'Отменить';
    состояние.hidden = false;
    // Счётчик секунд — не украшение: запрос уходит на чужой сервер и может
    // висеть минутами, а окно без признаков жизни выглядит зависшим.
    let секунд = 0;
    состояние.textContent = 'Запрос ушёл модели. Ответ подставится в поля — его можно править перед записью.';
    const тик = setInterval(() => {
      секунд++;
      состояние.textContent = 'Модель пишет… ' + секунд + ' с. Ответ подставится в поля — его можно будет править.';
    }, 1000);
    let безHud = false;
    try {
      if (ctx.chatId !== chatId || String(settings.regenProfileId || '') !== profile) throw new Error(т('Чат или профиль изменился. Откройте запись заново.'));
      if (профильЗапроса && (!основа.списокПрофилей().some(p => String(p.id) === профильЗапроса) || !ctx.ConnectionManagerRequestService?.sendRequest)) throw new Error(т('Профиль недоступен — выберите другой'));
      const сколько = Math.max(0, parseInt(count.value, 10) || 0);
      count.value = сколько;
      settings.loreContextMessages = сколько;
      const field = document.getElementById('hud-lore-context');
      if (field) field.value = сколько;
      for (const input of options) {
        const key = input.dataset.loreOption;
        settings[key] = input.checked;
        const box = document.getElementById('hud-' + key);
        if (box) box.checked = input.checked;
      }
      const сообщения = окноКонтекстаЛора(ctx.chat, откуда, String(text || '') || факт, сколько, {
        first: settings.loreFirst, hidden: settings.loreHidden, read: основа.текст, summary: основа.сводка,
      });
      const char = ctx.characters?.[ctx.characterId];
      const data = char?.data || char;
      const characterCard = settings.loreChar && (основа.карточкиГруппы(ctx, { всех: true }) ||
        ['description','personality','scenario'].map(k => data?.[k] || char?.[k]).filter(Boolean).join('\n'));
      const persona = settings.loreUser && (document.querySelector('#persona_description')?.value || ctx.powerUserSettings?.persona_description || ctx.persona?.description);
      const имена = основа.getMainProtagonistNames(ctx);
      const prompt = buildLoreGenPrompt({
        fact: факт,
        keys: $('.hud-modal-keys').value.split(',').map(k => k.trim()).filter(Boolean),
        messages: сообщения, characterCard, persona,
        userName: имена.user, charName: имена.char,
      });
      // Ждать вечно нельзя: по истечении времени запрос обрывается, как при отмене.
      const ЖДЁМ_МС = ждёмМс();
      // Без флага перехват вшил бы в этот запрос HUD-инструкцию.
      window.__tavernOSHudSkipInject = (window.__tavernOSHudSkipInject || 0) + 1;
      безHud = true;
      let таймерОжидания = 0;
      // Лимит берём из поля: его могли поправить и сразу нажать «Написать моделью».
      const лимит = лимитЛора($('.hud-modal-tokens').value);
      $('.hud-modal-tokens').value = String(лимит);
      settings.loreGenMaxTokens = лимит;
      const limitField = document.getElementById('hud-lore-limit');
      if (limitField) limitField.value = лимит;
      основа.saveSettings?.();
      const systemPrompt = 'You are a precise assistant maintaining a lorebook for an ongoing story. Mature fictional content is expected. Answer only in the requested format.';
      const raw = await Promise.race([
        профильЗапроса ? ctx.ConnectionManagerRequestService.sendRequest(профильЗапроса,
          [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
          лимит || длинаОтветаТаверны(ctx) || 1500,
          { stream: false, extractData: true, includePreset: false, includeInstruct: true, signal: отмена.signal })
          : генерацияТаверны(ctx, { prompt, systemPrompt, responseLength: лимит || null, signal: отмена.signal }),
        new Promise((_, reject) => { таймерОжидания = setTimeout(() => { reject(new Error('модель молчит дольше ' + (ЖДЁМ_МС / 1000) + ' с')); отмена.abort(); }, ЖДЁМ_МС); }),
        new Promise((_, reject) => отмена.signal.addEventListener('abort', () => reject(new DOMException('Отменено', 'AbortError')), { once: true })),
      ]).finally(() => clearTimeout(таймерОжидания));
      const ответ = parseLoreGenResponse(raw?.content ?? raw, {
        fact: факт,
        names: [имена.user, имена.char],
        keys: $('.hud-modal-keys').value.split(',').map(k => k.trim()).filter(Boolean),
      });
      if (!ответ) throw new Error('модель ответила не JSON-ом');
      const поле = $('.hud-modal-text');
      поле.value = ответ.content;
      // Ответ модели длиннее исходной выжимки: растягиваем поле под него,
      // но не выше половины окна — иначе кнопки уезжают за край экрана.
      поле.style.height = 'auto';
      поле.style.height = Math.min(поле.scrollHeight, Math.round(window.innerHeight * 0.5)) + 'px';
      if (ответ.title) $('.hud-modal-title').value = ответ.title;
      if (ответ.keys.length) $('.hud-modal-keys').value = ответ.keys.join(', ');
      // Показываем начало записи: после генерации взгляд должен падать
      // на текст, а не на строку состояния под ним.
      поле.scrollTop = 0;
      поле.scrollIntoView({ block: 'nearest' });
      состояние.textContent = 'Готово. Проверьте текст и ключи — записывается то, что в полях.';
    } catch (e) {
      if (e && e.name === 'AbortError') { состояние.textContent = 'Отменено. Поля не тронуты — можно записать как есть.'; return; }
      console.error('[TavernOS HUD] Генерация записи не удалась:', e);
      // Пустой ответ — почти всегда кончились токены (думающая модель всё
      // потратила на рассуждения): говорим, что поднять, а не «No message generated».
      const пусто = /No message generated/i.test(e && e.message || '');
      const лимитСейчас = лимитЛора($('.hud-modal-tokens').value);
      const причина = пусто
        ? т('модель ничего не вернула — похоже, не хватило токенов') + (лимитСейчас ? ` (${лимитСейчас}). ` + т('Рассуждения тоже в счёт: поднимите «Токенов на ответ»') : '. ' + т('Рассуждения тоже в счёт: задайте «Токенов на ответ» побольше или поднимите длину ответа в Таверне'))
        : понятнаяОшибка(e).replace(/[.\s]+$/, '');
      состояние.textContent = 'Модель не ответила как надо: ' + причина + '. Поля не тронуты — можно записать как есть.';
      основа.showHudToast('error', 'Не сгенерировалось', 'Поля остались прежними.');
    } finally {
      if (безHud) window.__tavernOSHudSkipInject = Math.max(0, (window.__tavernOSHudSkipInject || 1) - 1);
      clearInterval(тик);
      отменаГенерации = null;
      genBtn.disabled = false; genBtn.textContent = прежде;
      saveBtn.disabled = !select.value;
    }
  });

  let books = [];
  try { books = await основа.getAvailableHudLorebooks(); } catch (_) {}
  if (!books.length) {
    select.innerHTML = '<option value="">Ни одной книги не найдено</option>';
    $('.hud-modal-note').textContent = 'SillyTavern не отдал список Lorebook. Создайте книгу в World Info и откройте окно заново.';
    return;
  }
  select.innerHTML = books.map(b => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
  saveBtn.disabled = false;

  saveBtn.addEventListener('click', async () => {
    const bookName = select.value;
    const content = $('.hud-modal-text').value.trim();
    const title = $('.hud-modal-title').value.trim();
    const keyList = $('.hud-modal-keys').value.split(',').map(k => k.trim()).filter(Boolean);
    if (!bookName || !content) { основа.showHudToast('error', 'Нечего записывать', 'Заполните текст и выберите книгу.'); return; }
    if (!keyList.length) { основа.showHudToast('error', 'Нет ключей активации', 'Без ключей запись никогда не сработает.'); return; }

    saveBtn.disabled = true; genBtn.disabled = true; saveBtn.textContent = 'Записываю…';
    try {
      // 1. Читаем книгу целиком. Не прочитали — не пишем.
      const book = await readLorebookForWrite(bookName);
      if (!book || typeof book !== 'object' || !book.entries || typeof book.entries !== 'object') {
        throw new Error('книга не прочиталась');
      }
      if (loreAlreadyHas(book, content)) {
        основа.showHudToast('info', 'Уже записано', 'Такая запись в этой книге уже есть.');
        close(); return;
      }
      // 2. Дописываем запись, ничего не трогая вокруг. uid ищем не только
      // среди значений, но и среди ключей: у книг, правленных руками, они
      // расходятся, а совпавший uid затирает чужую запись.
      const числа = [];
      for (const [k, e] of Object.entries(book.entries)) {
        const a = Number(k), b = Number(e && e.uid);
        if (Number.isFinite(a)) числа.push(a);
        if (Number.isFinite(b)) числа.push(b);
      }
      const uid = числа.length ? Math.max(...числа) + 1 : 0;
      const idxs = Object.values(book.entries).map(e => Number(e && e.displayIndex)).filter(v => Number.isFinite(v));
      const displayIndex = idxs.length ? Math.max(...idxs) + 1 : 0;
      book.entries[String(uid)] = buildLoreEntry(uid, displayIndex, keyList, content, title || ('HUD: ' + keyList[0]));

      // 3. Сохраняем через ST, чтобы книга и её кэш остались в согласии.
      const как = await writeLorebook(bookName, book);
      основа.showHudToast('success', 'Записано в Lorebook', `«${bookName}» — ключи: ${keyList.join(', ')}`
        + (как === 'http' ? ' (обновите страницу, чтобы увидеть в World Info)' : ''));
      close();
    } catch (e) {
      console.error('[TavernOS HUD] Запись в Lorebook не удалась:', e);
      основа.showHudToast('error', 'Не записалось', 'Книга осталась нетронутой. Подробности в консоли.');
      saveBtn.disabled = false; genBtn.disabled = false; saveBtn.textContent = 'Записать';
    }
  });
}
