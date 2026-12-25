// hud-manager/render/assistant-menu.js
//
// Панель окна ассистента: «Настройки» — картотека с цветными закладками (что он видит,
// лорбуки, память, модель, права, быстрые вопросы, вид). Те же настройки есть на экране
// настроек HUD — поля там обновляются следом. «Сессии» — в assistant-sessions.js.

import { settings } from '../settings.js?v=23.91.19-species.1';
import { т } from '../i18n.js?v=23.91.19-species.1';
import { лимитИгрока } from '../utils.js?v=23.91.19-species.1';
import { словаТокенов } from './token-note.js?v=23.91.19-species.1';
import { коротко } from '../token-budget.js?v=23.91.19-species.1';
import { хранитьСессий, хранитьВопросов, новыйId } from '../assistant-log.js?v=23.91.19-species.1';
import * as Память from '../assistant-memory.js?v=23.91.19-species.1';
import { режимТонкостей } from '../assistant-lore-fine.js?v=23.91.19-species.1';
import { эл, чужой, кнопка, значком, наверняка, легкоЧитать, размерТекста, цветаТемы, сколькоЖдать, ЖДАТЬ_НЕ_БОЛЬШЕ, право, ПРАВА, ЗНАЧКИ } from './assistant-parts.js?v=23.91.19-species.1';
import { редакторПромпта } from './assistant-prompt-edit.js?v=23.91.19-species.1';

// Хоть весь чат: сколько давать ассистенту, решает игрок.
const СКОЛЬКО_УГОДНО = 99999;

/** Сколько HUD видит ассистент: { режим: 'нет' | 'основные' | 'своё', n }. вОсновных — число из настроек HUD. */
export function сколькоHUD(вОсновных = 1) {
  if (settings.assistantIncludeHud === false) return { режим: 'нет', n: 0 };
  const своё = Number.isInteger(settings.assistantHuds) ? settings.assistantHuds : 0;
  if (своё > 0) return { режим: 'своё', n: своё };
  // Основной модели можно не показывать ни одного; ассистенту без текущего HUD отвечать не о чем.
  return { режим: 'основные', n: Math.max(1, вОсновных) };
}

// Number, а не parseInt: поле number пропускает «1e6», parseInt дал бы 1.
const целое = (v, мин, макс, запас) => { const n = v === null || v === '' ? NaN : Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(мин, Math.min(макс, n)) : запас; };
// Поле с тем же смыслом на экране настроек HUD.
const вПанель = (id, v) => { const п = document.getElementById(id); if (!п) return; if (п.type === 'checkbox') п.checked = !!v; else п.value = String(v); };

/* --- Настройки ------------------------------------------------------------------------- */

// Закладка: ключ (он же значок и цвет), подпись на ней, заголовок листа.
const ЗАКЛАДКИ = [['видит', 'Видит', 'Что видит'], ['лорбуки', 'Лорбуки', 'Лорбуки'], ['память', 'Память', 'Что помнит'], ['модель', 'Модель', 'Модель и промпт'], ['права', 'Права', 'Что можно'], ['кнопки', 'Кнопки', 'Быстрые вопросы'], ['окно', 'Вид', 'Вид и чтение']];
const ЦЕННЫЕ = new Set(['видит', 'лорбуки', 'память', 'модель']);
let прежняя = 'видит'; // какая закладка была открыта

/**
 * о: { вкладка, сохранить, профили, книги → Promise<имена>, вОсновных, сводки, посчитать → Promise<{токены, предел}>, забыть, показать(id), кнопка(), фишки(), кто → { ключ, имя }, окно }.
 */
export function меню(о) {
  const корень = эл('div', 'hud-as-menu hud-as-cards-menu');
  const закладки = эл('div', 'hud-as-tabs'), лист = эл('div', 'hud-as-leafs');
  закладки.setAttribute('role', 'tablist'); закладки.setAttribute('aria-label', т('Настройки ассистента'));
  лист.setAttribute('role', 'tabpanel'); лист.id = 'hud-as-tabpanel';
  const запомнить = () => { о.сохранить(); считатьПозже(); };

  /* Кирпичики */
  const строка = (имя, поле, пояснение = '') => {
    const л = эл('label', 'hud-as-row');
    л.append(эл('span', '', т(имя)), поле);
    if (!пояснение) return л;
    const б = эл('div', 'hud-as-rowbox');
    б.append(л, эл('small', 'hud-as-note', т(пояснение)));
    return б;
  };
  const заметка = (текст) => эл('small', 'hud-as-note', т(текст));
  const часть = (имя, ...что) => { const с = эл('section', 'hud-as-set'); с.append(эл('h4', '', т(имя)), ...что.filter(Boolean)); return с; };
  const выбор = (варианты, сейчас, сменить) => {
    const с = эл('select');
    for (const [v, п, чужое] of варианты) { const o = чужое ? чужой('option', '', п) : эл('option', '', т(п)); o.value = v; с.append(o); }
    с.value = сейчас;
    с.addEventListener('change', () => сменить(с.value));
    return с;
  };
  const число = (сейчас, мин, макс, сменить, шаг = 1) => {
    const п = эл('input');
    Object.assign(п, { type: 'number', min: String(мин), max: String(макс), step: String(шаг), value: String(сейчас), inputMode: 'numeric' });
    п.addEventListener('change', () => { const v = целое(п.value, мин, макс, мин); п.value = String(v); сменить(v); });
    return п;
  };
  const галка = (имя, вкл, сменить) => {
    const л = эл('label', 'hud-as-check');
    const п = эл('input');
    п.type = 'checkbox'; п.checked = вкл;
    п.addEventListener('change', () => сменить(п.checked));
    л.append(п, имя instanceof Node ? имя : эл('span', '', т(имя)));
    return л;
  };
  const текст = (подпись, строк = 0) => {
    const п = эл(строк ? 'textarea' : 'input');
    if (строк) п.rows = строк; else п.type = 'text';
    п.setAttribute('aria-label', т(подпись)); п.placeholder = т(подпись);
    п.setAttribute('data-i18n-skip', ''); п.dir = 'auto';
    return п;
  };
  // Спрашивать · разрешать · нельзя — три положения, у каждого свой цвет.
  const тройка = (ключ, имя, id, пояснение = '') => {
    const б = эл('div', 'hud-as-right'), ряд = эл('div', 'hud-as-seg');
    ряд.setAttribute('role', 'radiogroup'); ряд.setAttribute('aria-label', т(имя));
    for (const [v, п] of ПРАВА) {
      const л = эл('label', 'is-' + v), р = эл('input');
      Object.assign(р, { type: 'radio', name: 'hud-as-' + ключ, value: v, checked: право(ключ) === v });
      р.addEventListener('change', () => { if (!р.checked) return; settings[ключ] = v; вПанель(id, v); запомнить(); });
      л.append(р, эл('span', '', т(п)));
      ряд.append(л);
    }
    б.append(эл('b', '', т(имя)), ...(пояснение ? [заметка(пояснение)] : []), ряд);
    return б;
  };

  /* Что видит */
  function видит() {
    const сейчас = сколькоHUD(о.вОсновных());
    const поле = число(Number.isInteger(settings.assistantHuds) && settings.assistantHuds > 0 ? settings.assistantHuds : 5, 1, СКОЛЬКО_УГОДНО, (v) => { settings.assistantHuds = v; вПанель('hud-ask-huds', v); пояснить(); запомнить(); });
    поле.setAttribute('aria-label', т('Сколько последних HUD'));
    const режим = выбор([['основные', 'как в основных настройках'], ['своё', 'своё число'], ['нет', 'не видит']], сейчас.режим, (v) => {
      settings.assistantIncludeHud = v !== 'нет';
      if (v === 'своё') settings.assistantHuds = целое(поле.value, 1, СКОЛЬКО_УГОДНО, 5);
      if (v === 'основные') settings.assistantHuds = 'main';
      вПанель('hud-ask-hud', v !== 'нет');
      вПанель('hud-ask-huds', v === 'своё' ? settings.assistantHuds : 0);
      пояснить(); запомнить();
    });
    const л = эл('div', 'hud-as-row');
    const имя = эл('span', '', т('HUD'));
    режим.setAttribute('aria-label', т('Сколько HUD видит ассистент'));
    const поля = эл('span', 'hud-as-pair');
    поля.append(режим, поле);
    л.append(имя, поля);
    const ниже = эл('small', 'hud-as-note');
    function пояснить() {
      const с = сколькоHUD(о.вОсновных());
      поле.hidden = с.режим !== 'своё';
      ниже.textContent = с.режим === 'нет' ? т('Ассистент отвечает только по сообщениям. Править HUD он не сможет.')
        : с.режим === 'основные' ? `${т('Последних HUD целиком')}: ${с.n}. ${т(о.сводки() ? 'Более старые — сводкой, как у основной модели.' : 'Более старые не видны, как и основной модели.')}`
        : `${т('Последних HUD целиком')}: ${с.n}. ${т('И скрытые, и из сводок. Основные настройки ни при чём.')}`;
    }
    пояснить();
    const б = эл('div', 'hud-as-rowbox');
    б.append(л, ниже);
    const галки = (список, поУмолчанию) => список.map(([ключ, подпись, id]) => галка(подпись, поУмолчанию ? settings[ключ] !== false : settings[ключ] === true, (v) => { settings[ключ] = v; вПанель(id, v); запомнить(); }));
    return [
      часть('История', б,
        строка('Последних сообщений', число(целое(settings.assistantContextMessages, 0, СКОЛЬКО_УГОДНО, 12), 0, СКОЛЬКО_УГОДНО, (v) => { settings.assistantContextMessages = v; вПанель('hud-ask-messages', v); запомнить(); }), 'Каждое — целиком. Число больше, чем сообщений в чате, — весь чат.'),
        ...галки([['assistantSeeHidden', 'Видеть скрытые (/hide) сообщения', 'hud-ask-hidden'], ['assistantSeeSwipes', 'Видеть свайпы последнего сообщения', 'hud-ask-swipes']], false),
        строка('Помнит прошлых вопросов', число(целое(settings.assistantHistory, 0, СКОЛЬКО_УГОДНО, 10), 0, СКОЛЬКО_УГОДНО, (v) => { settings.assistantHistory = v; запомнить(); }))),
      часть('Кроме истории',
        ...галки([['assistantIncludeCard', 'Карточка персонажа', 'hud-ask-card'], ['assistantIncludePersona', 'Ваша персона', 'hud-ask-persona'], ['assistantIncludeNote', 'Заметки автора', 'hud-ask-note'], ['assistantRequest', 'Запрос к модели', 'hud-ask-request']], true)),
    ];
  }

  /* Лорбуки */
  function лорбуки() {
    const выбраны = () => new Set(Array.isArray(settings.assistantLorebooks) ? settings.assistantLorebooks : []);
    const счёт = эл('small', 'hud-as-note'), тело = эл('div', 'hud-as-books-in');
    const подписать = () => { const n = выбраны().size; счёт.textContent = n ? `${т('Выбрано')}: ${n}. ${т('Их ассистент читает с каждым вопросом.')}` : т('Отметьте лорбуки, которые ассистент прочитает с каждым вопросом.'); };
    подписать();
    тело.append(заметка('Загружаю список…'));
    (async () => {
      let имена = [];
      try { имена = await о.книги(); } catch (e) { console.warn('[TavernOS HUD] лорбуки', e); }
      if (!имена.length) { тело.replaceChildren(заметка('В Таверне нет ни одного лорбука.')); return; }
      // Выбранные — сверху, остальные по алфавиту.
      const были = выбраны();
      имена = [...имена].sort((а, б) => (были.has(б) - были.has(а)) || а.localeCompare(б));
      const список = эл('div', 'hud-as-books-list');
      список.append(...имена.map(имя => {
        const л = галка(чужой('span', '', имя), были.has(имя), (v) => {
          const н = выбраны();
          if (v) н.add(имя); else н.delete(имя);
          settings.assistantLorebooks = [...н];
          for (const o of document.getElementById('hud-ask-lorebooks')?.options || []) if (o.value === имя) o.selected = v;
          подписать(); запомнить();
        });
        л.dataset.name = имя.toLowerCase();
        return л;
      }));
      const части = [];
      if (имена.length > 8) {
        const поиск = эл('input', 'hud-as-find');
        поиск.type = 'search'; поиск.placeholder = т('Найти лорбук'); поиск.setAttribute('aria-label', т('Найти лорбук'));
        поиск.addEventListener('input', () => { const q = поиск.value.trim().toLowerCase(); for (const л of список.children) л.hidden = !!q && !л.dataset.name.includes(q); });
        части.push(поиск);
      }
      тело.replaceChildren(...части, список);
    })();
    const ключи = эл('div', 'hud-as-rowbox');
    ключи.append(галка('Только записи, подходящие к вопросу', settings.assistantLoreKeys === true, (v) => { settings.assistantLoreKeys = v; вПанель('hud-ask-lore-keys', v); запомнить(); }), заметка('Выключено — выбранные лорбуки уходят целиком.'));
    const сами = эл('div', 'hud-as-rowbox'), какие = заметка('');
    const проСами = () => {
      какие.textContent = т('Смотрю, какие включены…');
      о.включены().then(имена => { какие.replaceChildren(...(имена.length ? [т('Сейчас это') + ': ', чужой('span', '', имена.join(', ')), '. ' + т('Из них ассистент читает только записи, подходящие к вопросу и сцене, — как модель истории.')] : [т('Сейчас в Таверне для этого чата ничего не включено.')])); })
        .catch(e => { console.warn('[TavernOS HUD] включённые лорбуки', e); какие.textContent = т('Лорбук не прочитался — попробуйте ещё раз.'); });
    };
    сами.append(галка('Брать и те, что включены в этом чате', settings.assistantLoreActive === true, (v) => { settings.assistantLoreActive = v; вПанель('hud-ask-lore-active', v); запомнить(); }), какие);
    проСами();
    const тонко = строка('Тонкие настройки записи', выбор([['ask', 'когда попрошу'], ['auto', 'модель подбирает сама'], ['off', 'не нужны']], режимТонкостей(), (v) => { settings.assistantLoreFine = v; вПанель('hud-ask-lore-fine', v); запомнить(); о.карточки(); }),
      'Место в запросе, глубина, порядок, дополнительные ключи, шанс и макрос outlet. Поменять их можно и самим: кнопка на карточке записи.');
    const можно = право('assistantLore');
    const пишет = эл('section', 'hud-as-set');
    пишет.append(эл('h4', '', т('Записать в лорбук')), заметка(можно === 'deny' ? 'Сейчас ассистенту это запрещено.' : 'Попросите словами: «придумай НПС и запиши», «запиши этот секрет», «поправь запись о таверне», «заведи новый лорбук», «удали запись». Перед записью он покажет карточку, а откатить можно в «Изменениях».'),
      ...(можно === 'deny' ? [] : [тонко]),
      кнопка('hud-as-link', можно === 'deny' ? 'Разрешить в «Правах»' : 'Спрашивать или сразу — в «Правах»', () => открыть('права')));
    return [счёт, тело, ключи, сами, пишет];
  }

  /* Память */
  function память() {
    const список = эл('ul', 'hud-as-notes'), кто = о.кто();
    let правится = '';
    const где = (сейчас, имя = '') => {
      const с = выбор([['', 'во всех чатах'], ...(кто.ключ ? [[кто.ключ, `${т('только с персонажем')}: ${кто.имя}`, true]] : []), ...(сейчас && сейчас !== кто.ключ ? [[сейчас, `${т('только с персонажем')}: ${имя}`, true]] : [])], сейчас, () => {});
      с.setAttribute('aria-label', т('Где это помнить'));
      return с;
    };
    const имяДля = (ключ, з) => (!ключ ? '' : ключ === кто.ключ ? кто.имя : (з && з.имя) || '');
    function ряд(з) {
      const li = эл('li', 'hud-as-note-row' + (з.где ? ' is-here' : ''));
      if (правится === з.id) {
        const п = текст('Что запомнить', 3), м = где(з.где, з.имя), низ = эл('div', 'hud-as-acts');
        п.value = з.текст;
        низ.append(кнопка('hud-as-btn is-main', 'Сохранить', () => { if (!п.value.trim()) return; Память.изменить(з.id, { текст: п.value.trim(), где: м.value, имя: имяДля(м.value, з) }); правится = ''; нарисовать(); запомнить(); }), кнопка('hud-as-btn', 'Отмена', () => { правится = ''; нарисовать(); }));
        li.append(п, м, низ);
        li.classList.add('is-edit');
        return li;
      }
      const слова = эл('div');
      слова.append(чужой('p', '', з.текст), з.где ? чужой('small', '', `${т('только с персонажем')}: ${з.имя || '—'}`) : эл('small', '', т('во всех чатах')));
      li.append(слова, значком('hud-as-icon', 'карандаш', 'Поправить', () => { правится = з.id; нарисовать(); список.querySelector('textarea')?.focus(); }), значком('hud-as-icon is-trash', 'корзина', 'Забыть', () => {
        const место = Память.всё().findIndex(x => x.id === з.id);
        Память.убрать(з.id); запомнить();
        const назад = эл('li', 'hud-as-note-row is-gone');
        назад.append(эл('span', '', т('Забыто.')), кнопка('hud-as-link', 'Вернуть', () => { Память.вернуть(з, место); нарисовать(); запомнить(); }));
        li.replaceWith(назад);
        назад.querySelector('button').focus({ preventScroll: true });
        сколько();
      }));
      return li;
    }
    const пусто = заметка('Пока ничего. Скажите ему «запомни, что…» или впишите сами.'), забыть = наверняка('hud-as-link is-bad', 'Забыть всё, что он помнит', 'Точно забыть всё?', () => { Память.убратьВсё(); нарисовать(); запомнить(); });
    const сколько = () => { const n = Память.всё().length; пусто.hidden = n > 0 || !!список.children.length; забыть.hidden = n < 2; };
    function нарисовать() { список.replaceChildren(...Память.всё().map(ряд)); сколько(); }
    нарисовать();
    const новая = текст('Например: отвечай коротко, без вступлений', 2), куда = где('');
    const форма = эл('div', 'hud-as-add');
    const добавить = кнопка('hud-as-btn is-main', 'Запомнить', () => { if (!новая.value.trim()) { новая.focus(); return; } Память.добавить({ текст: новая.value, где: куда.value, имя: имяДля(куда.value) }); новая.value = ''; нарисовать(); запомнить(); });
    const низ = эл('div', 'hud-as-add-row');
    низ.append(куда, добавить);
    форма.append(новая, низ);
    const вкл = эл('div', 'hud-as-rowbox');
    вкл.append(галка('Помнить между чатами', settings.assistantMemoryOn !== false, (v) => { settings.assistantMemoryOn = v; вПанель('hud-ask-memory', v); запомнить(); }), заметка('Память самого ассистента: ни модель истории, ни лорбуки её не видят.'));
    const хранить = (имя, сейчас, ключ, id) => строка(имя, число(сейчас(), 0, Number.MAX_SAFE_INTEGER, (v) => { settings[ключ] = v; вПанель(id, v); сотрётся(); запомнить(); }));
    // Поставили меньше, чем уже есть: сказать, сколько сотрётся, до того как это случится.
    const беда = эл('small', 'hud-as-note');
    беда.setAttribute('role', 'status');
    function сотрётся() {
      const есть = о.разговоров?.() || { сессий: 0, вопросов: 0 }, с = хранитьСессий(), в = хранитьВопросов(), слова = [];
      if (с && есть.сессий > с) слова.push(`${т('Сейчас сессий в чате')}: ${есть.сессий}. ${т('С новой сессией сотрутся самые старые')}: ${есть.сессий + 1 - с}.`);
      if (в && есть.вопросов > в) слова.push(`${т('Сейчас вопросов в этой сессии')}: ${есть.вопросов}. ${т('С новым вопросом сотрутся самые старые')}: ${есть.вопросов + 1 - в}.`);
      беда.textContent = слова.join(' ');
      беда.hidden = !слова.length;
    }
    сотрётся();
    return [вкл, форма, пусто, список, забыть,
      часть('Сколько разговоров хранить',
        хранить('Сессий в одном чате', хранитьСессий, 'assistantKeepSessions', 'hud-ask-keep-sessions'),
        хранить('Вопросов в одной сессии', хранитьВопросов, 'assistantKeepQuestions', 'hud-ask-keep-questions'),
        беда, заметка('Когда их больше, самые старые стираются. 0 — хранить все. Разговоры лежат в файле чата: чем их больше, тем он тяжелее.')),
      часть('Этот разговор', наверняка('hud-as-link is-bad', 'Забыть этот разговор', 'Точно забыть? Изменения останутся', () => о.забыть()))];
  }

  // Модель бывает медленной: сколько ждать, пока она ответит.
  function ждать() {
    const поле = число(целое(settings.assistantWait, 0, ЖДАТЬ_НЕ_БОЛЬШЕ, 0), 0, ЖДАТЬ_НЕ_БОЛЬШЕ, (v) => { settings.assistantWait = v; вПанель('hud-ask-wait', v); сказать(); запомнить(); });
    const б = строка('Ждать ответа, минут', поле, ' '), слова = б.querySelector('.hud-as-note');
    const сказать = () => { const n = Math.round(сколькоЖдать() * 10) / 10; слова.textContent = т(`${целое(settings.assistantWait, 0, ЖДАТЬ_НЕ_БОЛЬШЕ, 0) ? '0 — как у HUD.' : `0 — как у HUD: сейчас ${n} мин.`} Самое большее — ${ЖДАТЬ_НЕ_БОЛЬШЕ}. Со «Стримингом» отсчёт идёт, только пока модель молчит.`); };
    сказать();
    return б;
  }

  /* Модель и промпт */
  function модель() {
    const профили = о.профили();
    const сейчас = String(settings.assistantProfileId || '');
    const пояснение = эл('small', 'hud-as-note');
    const пояснить = () => { пояснение.textContent = т(settings.assistantProfileId ? 'Отвечает отдельно: не мешает основной модели, даже пока та пишет.' : 'Отвечает модель чата. Чтобы болтать с быстрой, пока основная пишет, выберите ей своё подключение.'); };
    const с = выбор([['', 'модель чата'], ...профили.map(p => [String(p.id), p.name || String(p.id), true]), ...(сейчас && !профили.some(p => String(p.id) === сейчас) ? [[сейчас, 'профиль не найден']] : [])], сейчас, (v) => { settings.assistantProfileId = v; вПанель('hud-ask-profile', v); пояснить(); запомнить(); });
    пояснить();
    const б = эл('div', 'hud-as-rowbox'), поток = эл('div', 'hud-as-rowbox');
    б.append(строка('Подключение', с), пояснение);
    поток.append(галка('Стриминг', settings.assistantStream === true, (v) => { settings.assistantStream = v; вПанель('hud-ask-stream', v); запомнить(); }), заметка('Ответ печатается на глазах. Остановить можно на полуслове: написанное останется.'));
    return [б, поток,
      строка('Токенов на ответ', число(лимитИгрока(settings.assistantMaxTokens, 1500), 0, Number.MAX_SAFE_INTEGER, (v) => { settings.assistantMaxTokens = v; вПанель('hud-ask-tokens', v); запомнить(); }, 'any'), словаТокенов()),
      ждать(),
      часть('Промпт ассистента', редакторПромпта({ сохранить: о.сохранить, сменился: считатьПозже }), заметка('Один на все чаты и сессии. Меняет только ассистента, на историю не влияет.'))];
  }

  /* Что можно */
  const права = () => [
    тройка('assistantEditHud', 'Править HUD', 'hud-ask-edit-hud'),
    тройка('assistantEditMessages', 'Править сообщения чата', 'hud-ask-edit-messages', 'Исправлять, переписывать, дописывать, вставлять и скрывать. Удалить сообщение без вашего нажатия не сможет никогда.'),
    тройка('assistantLore', 'Менять лорбуки', 'hud-ask-lore', 'Создавать, править и удалять записи. Целый лорбук без вашего нажатия не удалит никогда.'),
    тройка('assistantMemoryWrite', 'Писать в свою память', 'hud-ask-memory-write'),
    тройка('assistantReadOld', 'Читать старые ответы и запрос', 'hud-ask-read-old'),
    тройка('assistantSettings', 'Менять настройки HUD', 'hud-ask-settings'),
    заметка('Всё, что он поменял, можно откатить в «Изменениях».'),
  ];

  /* Быстрые вопросы */
  function кнопки() {
    const все = () => (Array.isArray(settings.assistantQuick) ? settings.assistantQuick : []).filter(к => к && к.id);
    const поставить = (список) => { settings.assistantQuick = список; о.сохранить(); о.фишки(); нарисовать(); };
    const список = эл('ul', 'hud-as-notes');
    let правится = '';
    function форма(б) {
      const ф = эл('div', 'hud-as-add'), имя = текст('Надпись на кнопке'), вопрос = текст('Вопрос ассистенту', 3), низ = эл('div', 'hud-as-add-row');

      имя.value = б ? б.имя || '' : ''; вопрос.value = б ? б.текст || '' : '';
      let сразу = б ? б.сразу === true : true;
      const готово = () => {
        if (!вопрос.value.trim()) { вопрос.focus(); return; }
        const новая = { id: б ? б.id : новыйId(), имя: имя.value.trim(), текст: вопрос.value.trim(), сразу };
        правится = '';
        поставить(б ? все().map(x => (x.id === б.id ? новая : x)) : [...все(), новая]);
      };
      низ.append(галка('Спрашивать сразу', сразу, (v) => { сразу = v; }), кнопка('hud-as-btn is-main', б ? 'Сохранить' : 'Добавить кнопку', готово), ...(б ? [кнопка('hud-as-btn', 'Отмена', () => { правится = ''; нарисовать(); })] : []));
      ф.append(имя, вопрос, низ);
      return ф;
    }
    function ряд(б, i, n) {
      const li = эл('li', 'hud-as-note-row is-quick');
      if (правится === б.id) { li.classList.add('is-edit'); li.append(форма(б)); return li; }
      const слова = эл('div');
      слова.append(чужой('p', '', б.имя || б.текст), ...(б.имя ? [чужой('small', '', б.текст)] : []), эл('small', 'hud-as-how', т(б.сразу ? 'спрашивает сразу' : 'вписывает в поле')));
      const сдвиг = (куда) => { const с = все(), j = i + куда; [с[i], с[j]] = [с[j], с[i]]; поставить(с); список.children[j]?.querySelector(куда < 0 ? '.is-up' : '.is-down')?.focus(); };
      const выше = значком('hud-as-icon is-up', 'вверх', 'Выше', () => сдвиг(-1)), ниже = значком('hud-as-icon is-down', 'вниз', 'Ниже', () => сдвиг(1));
      выше.disabled = i === 0; ниже.disabled = i === n - 1;
      const ряд1 = эл('span', 'hud-as-row-acts');
      ряд1.append(...(n > 1 ? [выше, ниже] : []), значком('hud-as-icon', 'карандаш', 'Поправить', () => { правится = б.id; нарисовать(); список.querySelector('textarea')?.focus(); }), значком('hud-as-icon is-trash', 'корзина', 'Удалить', () => {
        const прежде = все();
        settings.assistantQuick = прежде.filter(x => x.id !== б.id); о.сохранить(); о.фишки();
        const назад = эл('li', 'hud-as-note-row is-gone');
        назад.append(эл('span', '', т('Удалено.')), кнопка('hud-as-link', 'Вернуть', () => поставить(прежде)));
        нарисовать();
        список.insertBefore(назад, список.children[i] || null);
        назад.querySelector('button').focus({ preventScroll: true });
      }));
      li.append(слова, ряд1);
      return li;
    }
    const новая = эл('div');
    function нарисовать() { const с = все(); список.replaceChildren(...с.map((б, i) => ряд(б, i, с.length))); новая.replaceChildren(...(правится ? [] : [форма(null)])); }
    нарисовать();
    return [заметка('Свои кнопки над полем ввода. В вопросе работают макросы, например {{char}} и {{user}}.'), список, новая];
  }

  /* Вид и чтение */
  function окно() {
    const переключатель = (имя, вид, ключ, сейчас, варианты) => {
      const у = эл('div', 'hud-as-seg ' + вид);
      у.setAttribute('role', 'radiogroup'); у.setAttribute('aria-label', т(имя));
      for (const [v, п] of варианты) {
        const л = эл('label'), р = эл('input');
        Object.assign(р, { type: 'radio', name: 'hud-as-' + ключ, value: v, checked: сейчас === v });
        р.addEventListener('change', () => { if (!р.checked) return; settings[ключ] = v; о.сохранить(); о.окно.вид(); });
        л.append(р, эл('span', '', т(п)));
        у.append(л);
      }
      return [эл('b', 'hud-as-sub', т(имя)), у];
    };
    const прозрачность = эл('input'), сколько = чужой('output', 'hud-as-out', '');
    Object.assign(прозрачность, { type: 'range', min: '0', max: '100', step: '5', value: String(о.окно.прозрачность()) });
    const показать = () => { сколько.textContent = прозрачность.value + '%'; };
    прозрачность.addEventListener('input', () => { показать(); о.окно.сделатьПрозрачнее(Number(прозрачность.value), false); });
    прозрачность.addEventListener('change', () => о.окно.сделатьПрозрачнее(Number(прозрачность.value), true));
    показать();
    const поле = эл('span', 'hud-as-slide');
    поле.append(прозрачность, сколько);
    return [
      ...переключатель('Цвета окна', 'is-two', 'assistantColors', цветаТемы() ? 'theme' : 'mode', [['mode', 'По режимам'], ['theme', 'Как тема HUD']]),
      заметка('«По режимам» — у «Сюжета», «Сыщика» и остальных свой цвет. «Как тема HUD» — всё окно одного цвета, акцента вашей темы.'),
      ...переключатель('Размер текста', 'is-size', 'assistantTextSize', размерТекста(), [['m', 'Обычный'], ['l', 'Крупный'], ['xl', 'Огромный']]),
      галка('Лёгкое чтение', легкоЧитать(), (v) => { settings.assistantEasyRead = v ? 'on' : 'off'; о.сохранить(); о.окно.вид(); }),
      заметка('Для тех, кому трудно читать сплошной текст: простой шрифт, больше воздуха между буквами и строками, без курсива. Абзац, который вы читаете, подсвечен.'),
      строка('Прозрачность окна и кнопки', поле),
      ...(о.окно.узко() ? [строка('На телефоне', выбор([['окно', 'плавающее окно'], ['лист', 'лист снизу']], о.окно.листом() ? 'лист' : 'окно', (v) => о.окно.листомИлиОкном(v)))] : []),
      заметка('Окно двигается за шапку, а размер меняется за края и углы.'),
      кнопка('hud-as-link', 'Вернуть обычный размер и место', () => о.окно.местоЗаново()),
      строка('Кнопка ассистента', выбор([['both', 'на карточке и у края экрана'], ['only', 'только у края экрана'], ['off', 'только на карточке']], ['off', 'only'].includes(settings.assistantFloat) ? settings.assistantFloat : 'both', (v) => {
        settings.assistantFloat = v; вПанель('hud-assistant-float', v); о.сохранить(); о.кнопка();
      }), 'Кнопку у края можно перетащить.'),
    ];
  }

  /* Закладки и лист под ними */
  const ЛИСТЫ = { видит, лорбуки, память, модель, права, кнопки, окно };
  const узлы = new Map(ЗАКЛАДКИ.map(([ключ, подпись]) => {
    const к = кнопка('hud-as-tab', '', () => открыть(ключ));
    const ико = эл('span', 'hud-as-tab-ico');
    ико.innerHTML = ЗНАЧКИ[ключ === 'лорбуки' ? 'лорбук' : ключ];
    к.append(ико, эл('span', 'hud-as-tab-name', т(подпись)));
    к.dataset.tab = ключ; к.title = т(ЗАКЛАДКИ.find(х => х[0] === ключ)[2]);
    к.setAttribute('role', 'tab'); к.setAttribute('aria-controls', лист.id);
    return [ключ, к];
  }));
  закладки.append(...узлы.values());
  закладки.__стрелка = (e) => {
    const ключи = [...узлы.keys()], куда = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!куда) return;
    e.preventDefault();
    const к = ключи[(ключи.indexOf(прежняя) + куда + ключи.length) % ключи.length];
    открыть(к);
    узлы.get(к).focus({ preventScroll: true });
  };
  function открыть(ключ) {
    прежняя = ключ;
    корень.dataset.tab = ключ;
    for (const [к, у] of узлы) { у.setAttribute('aria-selected', String(к === ключ)); у.tabIndex = к === ключ ? 0 : -1; }
    лист.replaceChildren(эл('h3', '', т(ЗАКЛАДКИ.find(х => х[0] === ключ)[2])), ...ЛИСТЫ[ключ]());
    лист.setAttribute('aria-label', узлы.get(ключ).title);
    цена.hidden = !ЦЕННЫЕ.has(ключ);
    if (корень.parentElement) корень.parentElement.scrollTop = 0;
  }

  /* Цена */
  const цена = эл('p', 'hud-as-price');
  цена.setAttribute('role', 'status');
  let таймер = 0, счёт = 0;
  function считатьПозже() {
    clearTimeout(таймер);
    таймер = setTimeout(async () => {
      const мой = ++счёт;
      let р = null;
      try { р = await о.посчитать(); } catch (e) { console.warn('[TavernOS HUD] цена вопроса', e); }
      if (мой !== счёт || !корень.isConnected) return;
      const много = !!р && р.предел > 0 && р.токены > р.предел;
      цена.classList.toggle('is-bad', много);
      цена.textContent = р ? `${т('Один вопрос')}: ≈${коротко(р.токены)} ${т('ток.')}${много ? ` — ${т('больше, чем помещается в модель чата')} (${коротко(р.предел)})` : ''}` : '';
    }, 250);
  }
  корень.append(закладки, лист, цена);
  открыть(узлы.has(о.вкладка) ? о.вкладка : прежняя);
  считатьПозже();
  return корень;
}
