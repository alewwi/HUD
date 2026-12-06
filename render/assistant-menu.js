// hud-manager/render/assistant-menu.js
//
// Панели окна ассистента: «Настройки» (что он видит, через какую модель
// спрашивает, что ему можно) и «Сессии» (разговоры этого чата).
// Те же настройки есть на экране настроек HUD — поля там обновляются следом.

import { settings } from '../settings.js?v=23.90.61-species.1';
import { т, английский } from '../i18n.js?v=23.90.61-species.1';
import { коротко } from '../token-budget.js?v=23.90.61-species.1';
import { сессииЧата, вписатьСессию, удалитьСессию, новаяСессия } from '../assistant-log.js?v=23.90.61-species.1';
import { эл, чужой, кнопка, значком, право, ПРАВА } from './assistant-parts.js?v=23.90.61-species.1';
import { редакторПромпта } from './assistant-prompt-edit.js?v=23.90.61-species.1';

export const HUD_НЕ_БОЛЬШЕ = 100;
const СООБЩЕНИЙ = 200;

/** Сколько HUD видит ассистент: { режим: 'нет' | 'основные' | 'своё', n }. вОсновных — число из настроек HUD. */
export function сколькоHUD(вОсновных = 1) {
  if (settings.assistantIncludeHud === false) return { режим: 'нет', n: 0 };
  const своё = Number.isInteger(settings.assistantHuds) ? settings.assistantHuds : 0;
  if (своё > 0) return { режим: 'своё', n: Math.min(HUD_НЕ_БОЛЬШЕ, своё) };
  // Основной модели можно не показывать ни одного; ассистенту без текущего HUD отвечать не о чем.
  return { режим: 'основные', n: Math.max(1, вОсновных) };
}

const целое = (v, мин, макс, запас) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(мин, Math.min(макс, n)) : запас; };
// Поле с тем же смыслом на экране настроек HUD.
const вПанель = (id, v) => { const п = document.getElementById(id); if (!п) return; if (п.type === 'checkbox') п.checked = !!v; else п.value = String(v); };

/* --- Настройки ------------------------------------------------------------------------- */

/**
 * о: { сохранить, профили, книги → Promise<имена>, вОсновных, сводки, посчитать → Promise<{токены, предел}>, забыть, показать(id), кнопка(), окно }.
 */
export function меню(о) {
  const корень = эл('div', 'hud-as-menu');
  const запомнить = () => { о.сохранить(); считатьПозже(); };
  const раздел = (имя, ...что) => { const с = эл('section', 'hud-as-set'); с.append(эл('h4', '', т(имя)), ...что.filter(Boolean)); корень.append(с); return с; };
  const строка = (имя, поле, пояснение = '') => {
    const л = эл('label', 'hud-as-row');
    л.append(эл('span', '', т(имя)), поле);
    if (!пояснение) return л;
    const б = эл('div', 'hud-as-rowbox');
    б.append(л, эл('small', 'hud-as-note', т(пояснение)));
    return б;
  };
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

  /* Сколько HUD */
  {
    const сейчас = сколькоHUD(о.вОсновных());
    const поле = число(Number.isInteger(settings.assistantHuds) && settings.assistantHuds > 0 ? settings.assistantHuds : 5, 1, HUD_НЕ_БОЛЬШЕ, (v) => { settings.assistantHuds = v; вПанель('hud-ask-huds', v); пояснить(); запомнить(); });
    поле.setAttribute('aria-label', т('Сколько последних HUD'));
    const режим = выбор([['основные', 'как в основных настройках'], ['своё', 'своё число'], ['нет', 'не видит']], сейчас.режим, (v) => {
      settings.assistantIncludeHud = v !== 'нет';
      if (v === 'своё') settings.assistantHuds = целое(поле.value, 1, HUD_НЕ_БОЛЬШЕ, 5);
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
    раздел('Что видит',
      б,
      строка('Последних сообщений', число(целое(settings.assistantContextMessages, 0, СООБЩЕНИЙ, 12), 0, СООБЩЕНИЙ, (v) => { settings.assistantContextMessages = v; вПанель('hud-ask-messages', v); запомнить(); })),
      ...[['assistantSeeHidden', 'Видеть скрытые (/hide) сообщения', 'hud-ask-hidden'], ['assistantSeeSwipes', 'Видеть свайпы последнего сообщения', 'hud-ask-swipes']]
        .map(([ключ, имя, id]) => галка(имя, settings[ключ] === true, (v) => { settings[ключ] = v; вПанель(id, v); запомнить(); })),
      строка('Длинные сообщения', выбор([['нет', 'первые 1500 знаков'], ['да', 'целиком']], settings.assistantMsgFull ? 'да' : 'нет', (v) => { settings.assistantMsgFull = v === 'да'; запомнить(); })),
      строка('Помнит прошлых вопросов', число(целое(settings.assistantHistory, 0, 40, 10), 0, 40, (v) => { settings.assistantHistory = v; запомнить(); })),
      ...[['assistantIncludeCard', 'Карточка персонажа', 'hud-ask-card'], ['assistantIncludePersona', 'Ваша персона', 'hud-ask-persona'], ['assistantIncludeNote', 'Заметки автора', 'hud-ask-note'], ['assistantRequest', 'Запрос к модели', 'hud-ask-request']]
        .map(([ключ, имя, id]) => галка(имя, settings[ключ] !== false, (v) => { settings[ключ] = v; вПанель(id, v); запомнить(); })),
      лорбуки());
  }

  /* Лорбуки */
  function лорбуки() {
    const выбраны = () => new Set(Array.isArray(settings.assistantLorebooks) ? settings.assistantLorebooks : []);
    const д = эл('details', 'hud-as-books');
    const шапка = эл('summary');
    const счёт = чужой('b', '', '');
    шапка.append(эл('span', '', т('Лорбуки')), счёт);
    const подписать = () => { const n = выбраны().size; счёт.textContent = n ? String(n) : т('не выбраны'); };
    подписать();
    const тело = эл('div', 'hud-as-books-in');
    д.append(шапка, тело);
    let готово = false;
    д.addEventListener('toggle', async () => {
      if (!д.open || готово) return;
      готово = true;
      тело.replaceChildren(эл('small', 'hud-as-note', т('Загружаю список…')));
      let имена = [];
      try { имена = await о.книги(); } catch (e) { console.warn('[TavernOS HUD] лорбуки', e); }
      // Выбранные — сверху, остальные по алфавиту.
      const были = выбраны();
      имена = [...имена].sort((а, б) => (были.has(б) - были.has(а)) || а.localeCompare(б));
      if (!имена.length) { готово = false; тело.replaceChildren(эл('small', 'hud-as-note', т('В Таверне нет ни одного лорбука.'))); return; }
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
      части.push(список,
        галка('Все записи, а не только подходящие к вопросу', settings.assistantLoreAll === true, (v) => { settings.assistantLoreAll = v; вПанель('hud-ask-lore-all', v); запомнить(); }));
      тело.replaceChildren(...части);
    });
    return д;
  }

  /* Модель */
  {
    const профили = о.профили();
    const сейчас = String(settings.assistantProfileId || '');
    const пояснение = эл('small', 'hud-as-note');
    const пояснить = () => { пояснение.textContent = т(settings.assistantProfileId ? 'Отвечает отдельно: не мешает основной модели, даже пока та пишет.' : 'Отвечает модель чата. Чтобы болтать с быстрой, пока основная пишет, выберите ей своё подключение.'); };
    const с = выбор([['', 'модель чата'], ...профили.map(p => [String(p.id), p.name || String(p.id), true]), ...(сейчас && !профили.some(p => String(p.id) === сейчас) ? [[сейчас, 'профиль не найден']] : [])], сейчас, (v) => { settings.assistantProfileId = v; вПанель('hud-ask-profile', v); пояснить(); запомнить(); });
    пояснить();
    const б = эл('div', 'hud-as-rowbox');
    б.append(строка('Подключение', с), пояснение);
    раздел('Модель', б,
      строка('Токенов на ответ', число(целое(settings.assistantMaxTokens, 0, 16000, 1500), 0, 16000, (v) => { settings.assistantMaxTokens = v > 0 ? Math.max(256, v) : 0; вПанель('hud-ask-tokens', settings.assistantMaxTokens); запомнить(); }, 256), '0 — как в Таверне. Думающим моделям нужен запас.'));
  }

  /* Промпт */
  раздел('Промпт ассистента', редакторПромпта({ сохранить: о.сохранить, сменился: считатьПозже }), эл('small', 'hud-as-note', т('Один на все чаты и сессии. Меняет только ассистента, на историю не влияет.')));

  /* Что можно */
  раздел('Что можно', ...[['assistantReadOld', 'Читать старые ответы и запрос', 'hud-ask-read-old'], ['assistantEditHud', 'Править HUD', 'hud-ask-edit-hud'], ['assistantSettings', 'Менять настройки HUD', 'hud-ask-settings']]
    .map(([ключ, имя, id]) => строка(имя, выбор(ПРАВА, право(ключ), (v) => { settings[ключ] = v; вПанель(id, v); запомнить(); }))));

  /* Окно: прозрачность, место */
  {
    const прозрачность = эл('input'), сколько = чужой('output', 'hud-as-out', '');
    Object.assign(прозрачность, { type: 'range', min: '0', max: '100', step: '5', value: String(о.окно.прозрачность()) });
    const показать = () => { сколько.textContent = прозрачность.value + '%'; };
    прозрачность.addEventListener('input', () => { показать(); о.окно.сделатьПрозрачнее(Number(прозрачность.value), false); });
    прозрачность.addEventListener('change', () => о.окно.сделатьПрозрачнее(Number(прозрачность.value), true));
    показать();
    const поле = эл('span', 'hud-as-slide');
    поле.append(прозрачность, сколько);
    раздел('Окно',
      строка('Прозрачность окна и кнопки', поле),
      о.окно.узко() ? строка('На телефоне', выбор([['окно', 'плавающее окно'], ['лист', 'лист снизу']], о.окно.листом() ? 'лист' : 'окно', (v) => о.окно.листомИлиОкном(v))) : null,
      эл('small', 'hud-as-note', т('Окно двигается за шапку, а размер меняется за края и углы.')),
      кнопка('hud-as-link', 'Вернуть обычный размер и место', () => о.окно.местоЗаново()));
  }

  /* Кнопка */
  раздел('Где открывать', строка('Кнопка ассистента', выбор([['both', 'на карточке и у края экрана'], ['only', 'только у края экрана'], ['off', 'только на карточке']], ['off', 'only'].includes(settings.assistantFloat) ? settings.assistantFloat : 'both', (v) => {
    settings.assistantFloat = v; вПанель('hud-assistant-float', v); о.сохранить(); о.кнопка();
  }), 'Кнопку у края можно перетащить.'));

  /* Цена и «забыть» */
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
  корень.append(цена);
  const забыть = кнопка('hud-as-link is-bad', 'Забыть этот разговор', (к) => {
    if (!к.dataset.sure) { к.dataset.sure = '1'; к.textContent = т('Точно забыть? Изменения останутся'); setTimeout(() => { delete к.dataset.sure; к.textContent = т('Забыть этот разговор'); }, 4000); return; }
    о.забыть();
  });
  корень.append(забыть);
  считатьПозже();
  return корень;
}

/* --- Сессии ------------------------------------------------------------------------------ */

const ЗАГОТОВКИ = [
  ['Правки HUD', 'Следи за точностью HUD: ищи в нём ошибки, повторы и несовпадения с историей и предлагай правки. Сюжет без просьбы не обсуждай.'],
  ['Редактор', 'Ты редактор текста: разбирай стиль, повторы, логику сцен и речь персонажей, показывай, как сказать лучше. Отрывки можно переписывать.'],
  ['Сюжет', 'Помогай придумывать, что будет дальше: повороты, последствия, мотивы персонажей. Предлагай разные варианты, а не один.'],
];

export function имяСессии(с) {
  const имя = String((с && с.имя) || '').trim() || String(((с && с.разговор) || []).find(з => з && з.q)?.q || '').replace(/\s+/g, ' ').trim();
  return имя ? (имя.length > 44 ? имя.slice(0, 44).trim() + '…' : имя) : '';
}
const когда = (мс) => new Date(мс).toLocaleString(английский() ? 'en-GB' : 'ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/** о: { мета, хранить, открытая → id, открыть(сессия), удалили(id), занята(id) }. */
export function листСессий(о) {
  const корень = эл('div', 'hud-as-menu hud-as-sessions');
  const новые = эл('div', 'hud-as-new');
  новые.append(кнопка('hud-as-btn is-main', 'Новый разговор', () => о.открыть(новаяСессия())),
    ...ЗАГОТОВКИ.map(([имя, задача]) => кнопка('hud-as-btn', имя, () => {
      const с = вписатьСессию(о.мета(), новаяСессия({ имя: т(имя), задача: т(задача) }), true);
      о.хранить();
      о.открыть(с);
    })));
  const список = эл('ul', 'hud-as-ses');
  корень.append(новые, список, эл('small', 'hud-as-note', т('У каждого чата свои сессии: в другой чат они не переходят.')));
  let правится = '';

  function ряд(с) {
    const li = эл('li', 'hud-as-ses-row');
    if (с.id === о.открытая()) li.classList.add('is-on');
    const кн = кнопка('hud-as-ses-open', '', () => о.открыть(с));
    if (с.id === о.открытая()) кн.setAttribute('aria-current', 'true');
    const имя = имяСессии(с);
    const n = с.разговор.length;
    кн.append(имя ? чужой('b', '', имя) : эл('b', '', т('Новый разговор')),
      эл('small', '', `${о.занята(с.id) ? т('думает…') : n ? `${т('вопросов')}: ${n}` : т('пусто')} · ${когда(с.когда || Date.now())}`));
    if (с.задача) кн.append(чужой('small', 'hud-as-ses-task', с.задача));
    li.append(кн, значком('hud-as-icon', 'карандаш', 'Имя и задача', () => { правится = правится === с.id ? '' : с.id; нарисовать(); }));
    if (правится === с.id) li.append(форма(с));
    return li;
  }
  function форма(с) {
    const ф = эл('div', 'hud-as-ses-edit');
    const имя = эл('input');
    Object.assign(имя, { type: 'text', value: с.имя || '', maxLength: 60, placeholder: имяСессии(с) || т('Как назвать') });
    имя.setAttribute('aria-label', т('Имя сессии'));
    const задача = эл('textarea');
    Object.assign(задача, { rows: 3, value: с.задача || '', maxLength: 2000, placeholder: т('Чем заниматься в этой сессии: например, только правки HUD или разбор стиля') });
    задача.setAttribute('aria-label', т('Задача сессии'));
    for (const п of [имя, задача]) п.setAttribute('data-i18n-skip', '');
    const готово = () => {
      с.имя = имя.value.trim().slice(0, 60); с.задача = задача.value.trim().slice(0, 2000);
      вписатьСессию(о.мета(), с, с.id === о.открытая());
      о.хранить();
      правится = '';
      нарисовать(); о.переименовали();
    };
    имя.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); готово(); } });
    const низ = эл('div', 'hud-as-acts');
    низ.append(кнопка('hud-as-btn is-main', 'Сохранить', готово), кнопка('hud-as-btn is-bad', 'Удалить', (к) => {
      if (!к.dataset.sure) { к.dataset.sure = '1'; к.textContent = т('Точно удалить?'); setTimeout(() => { delete к.dataset.sure; к.textContent = т('Удалить'); }, 4000); return; }
      удалитьСессию(о.мета(), с.id);
      о.хранить();
      правится = '';
      о.удалили(с.id);
      нарисовать();
    }));
    ф.append(имя, задача, низ);
    return ф;
  }
  function нарисовать() {
    const все = сессииЧата(о.мета());
    список.replaceChildren(...все.map(ряд));
    список.hidden = !все.length;
    if (правится) список.querySelector('.hud-as-ses-edit input')?.focus();
  }
  нарисовать();
  корень.обновить = нарисовать;
  return корень;
}
