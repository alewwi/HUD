// hud-manager/render/assistant-sessions.js
//
// Панель «Сессии» окна ассистента: полоска режимов, из которых начинают новый разговор
// (assistant-modes.js), поиск и список разговоров этого чата — как в мессенджере: значок
// режима, имя, последнее сообщение. Здесь же заставка пустого разговора.

import { т, английский } from '../i18n.js?v=23.91.17-species.1';
import { сессииЧата, хранитьСессий, вписатьСессию, удалитьСессию, удалитьВсеСессии, новаяСессия } from '../assistant-log.js?v=23.91.17-species.1';
import * as Режимы from '../assistant-modes.js?v=23.91.17-species.1';
import { эл, чужой, кнопка, значком, наверняка, листание, лентой, рисунок, ЗНАЧКИ } from './assistant-parts.js?v=23.91.17-species.1';

export function имяСессии(с) {
  const имя = String((с && с.имя) || '').trim() || String(((с && с.разговор) || []).find(з => з && з.q)?.q || '').replace(/\s+/g, ' ').trim();
  return имя ? (имя.length > 44 ? имя.slice(0, 44).trim() + '…' : имя) : '';
}
const когда = (мс) => new Date(мс).toLocaleString(английский() ? 'en-GB' : 'ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const НАЙДЕННОГО = 200;
const простым = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е');
/** Где в разговорах это сказано: [{ сессия, id, часть: 'q' | 'a', до, само, после }], свежее сверху. */
export function найтиВСессиях(сессии, что) {
  const q = простым(что).trim().replace(/\s+/g, ' ');
  if (q.length < 2) return [];
  const out = [];
  for (const с of сессии) {
    for (const з of [...с.разговор].reverse()) {
      for (const часть of ['a', 'q']) {
        const текст = String((з && з[часть]) || '').replace(/[*_`]+/g, '').replace(/\s+/g, ' ');
        const i = простым(текст).indexOf(q);
        if (i < 0) continue;
        const от = Math.max(0, i - 40);
        out.push({ сессия: с, id: з.id, часть, до: (от ? '…' : '') + текст.slice(от, i), само: текст.slice(i, i + q.length), после: текст.slice(i + q.length, i + q.length + 90) + (текст.length > i + q.length + 90 ? '…' : '') });
      }
    }
  }
  return out;
}

/** Значок режима на цветном квадрате. */
export function лицо(ключ, класс = 'hud-as-face') {
  const у = эл('span', класс);
  у.dataset.mode = ключ;
  у.innerHTML = рисунок(ключ);
  у.setAttribute('aria-hidden', 'true');
  return у;
}
// Телефон: касание включает движение рисунка, следующее — останавливает.
const поКасанию = (у) => { у.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') у.classList.toggle('is-live'); }); return у; };

/** Переключатели умений. → { узел, набор() }. */
function выборУмений(начальные, сменилось) {
  const набор = new Set(начальные);
  const узел = эл('div', 'hud-as-skills');
  узел.setAttribute('role', 'group'); узел.setAttribute('aria-label', т('Что умеет эта сессия'));
  for (const у of Режимы.УМЕНИЯ) {
    const л = эл('label', 'hud-as-skill'), п = эл('input'), слова = эл('span', 'hud-as-skill-name');
    л.dataset.mode = у.ключ;
    Object.assign(п, { type: 'checkbox', checked: набор.has(у.ключ) });
    п.addEventListener('change', () => { if (п.checked) набор.add(у.ключ); else набор.delete(у.ключ); сменилось?.(); });
    слова.append(эл('b', '', т(у.имя)), эл('small', '', т(у.кратко)));
    const знак = эл('span', 'hud-as-tick');
    знак.innerHTML = ЗНАЧКИ.галочка;
    л.append(п, лицо(у.ключ), слова, знак);
    узел.append(поКасанию(л));
  }
  return { узел, набор: () => Режимы.УМЕНИЯ.map(у => у.ключ).filter(к => набор.has(к)) };
}
const полеИмени = (значение, подсказка) => {
  const п = эл('input');
  Object.assign(п, { type: 'text', value: значение, placeholder: подсказка, autocomplete: 'off' });
  п.setAttribute('data-i18n-skip', ''); п.dir = 'auto';
  return п;
};
const полеЗадачи = (значение) => {
  const п = эл('textarea');
  Object.assign(п, { rows: 2, value: значение, placeholder: т('Например: отвечай коротко и с юмором') });
  п.setAttribute('data-i18n-skip', ''); п.dir = 'auto';
  return п;
};
const подписано = (имя, поле) => { const л = эл('label', 'hud-as-field'); л.append(эл('span', '', т(имя)), поле); return л; };

/** о: { мета, хранить, открытая → id, открыть(сессия), удалили(id), удалилиВсе(), переименовали(), кНайденному(сессия, id, часть), занята(id) }. */
export function листСессий(о) {
  const корень = эл('div', 'hud-as-menu hud-as-sessions');
  const имена = () => сессииЧата(о.мета()).map(с => с.имя).filter(Boolean);

  /* Новый разговор: полоска режимов, под ней — что это и как назвать. */
  const полоска = лентой('hud-as-modes', 'hud-as-modes-row'), место = эл('div', 'hud-as-make-box');
  полоска.лента.setAttribute('role', 'group'); полоска.лента.setAttribute('aria-label', т('Режимы'));
  let начинаем = '';
  const плитки = new Map(Режимы.РЕЖИМЫ.map(р => {
    const к = поКасанию(кнопка('hud-as-mode', '', () => начать(начинаем === р.ключ ? '' : р.ключ)));
    к.dataset.mode = р.ключ;
    к.setAttribute('aria-expanded', 'false');
    к.append(лицо(р.ключ), эл('b', '', т(р.имя)), эл('small', '', т(р.кратко)));
    return [р.ключ, к];
  }));
  полоска.лента.append(...плитки.values());
  листание(полоска.ряд, полоска.лента);

  function начать(ключ) {
    начинаем = ключ;
    for (const [к, у] of плитки) у.setAttribute('aria-expanded', String(к === ключ));
    if (!ключ) { место.replaceChildren(); return; }
    const р = Режимы.режим(ключ), свой = ключ === 'build';
    const ф = эл('form', 'hud-as-make');
    ф.dataset.mode = ключ;
    const шапка = эл('div', 'hud-as-make-head');
    шапка.append(эл('b', '', т(р.имя)), эл('small', '', т(свой ? 'Отметьте, что ассистент будет уметь в этом разговоре' : р.кратко)));
    const умеет = свой ? выборУмений([], подсказать) : null;
    const имя = полеИмени('', ''), задача = свой ? полеЗадачи('') : null;
    const набор = () => (умеет ? умеет.набор() : Режимы.умение(ключ) ? [ключ] : []);
    const итог = эл('small', 'hud-as-make-sum');
    итог.setAttribute('role', 'status');
    function подсказать() {
      имя.placeholder = Режимы.имяПоУмолчанию(набор(), имена(), т) || т(свой ? 'Конструктор' : 'По первому вопросу');
      if (свой) { const n = набор().length; итог.textContent = n ? `${т('Выбрано')}: ${n}` : ''; итог.classList.remove('is-bad'); }
    }
    ф.append(шапка);
    if (умеет) ф.append(умеет.узел, итог, подписано('Своими словами, если нужно', задача));
    else {
      const ul = эл('ul', 'hud-as-can');
      ul.append(...р.что.map(s => { const li = эл('li'), знак = эл('span'); знак.innerHTML = ЗНАЧКИ.галочка; li.append(знак, эл('span', '', т(s))); return li; }));
      ф.append(ul);
    }
    const низ = эл('div', 'hud-as-make-go'), го = эл('button', 'hud-as-btn is-main', т('Начать'));
    го.type = 'submit';
    низ.append(подписано('Название', имя), го);
    ф.append(низ);
    ф.addEventListener('submit', (e) => {
      e.preventDefault();
      const н = набор(), слова = задача ? задача.value.trim() : '';
      if (свой && !н.length && !слова) { итог.textContent = т('Отметьте хотя бы одно умение'); итог.classList.add('is-bad'); ф.querySelector('.hud-as-skills input')?.focus(); return; }
      const название = имя.value.trim() || Режимы.имяПоУмолчанию(н, имена(), т) || (свой ? Режимы.имяПоУмолчанию(['hud', 'plot'], имена(), т) : '');
      const с = новаяСессия({ имя: название, задача: слова, умения: н });
      // Безымянный обычный разговор попадёт в память чата с первым вопросом.
      if (название) { вписатьСессию(о.мета(), с, true); о.хранить(); }
      о.открыть(с);
    });
    место.replaceChildren(ф);
    подсказать();
    плитки.get(ключ).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    ф.scrollIntoView({ block: 'nearest' });
  }

  /* Поиск и список */
  const лупа = эл('label', 'hud-as-search'), поиск = эл('input'), ико = эл('span');
  ико.innerHTML = ЗНАЧКИ.поиск;
  Object.assign(поиск, { type: 'search', placeholder: т('Найти в разговорах этого чата') });
  поиск.setAttribute('aria-label', т('Найти в разговорах этого чата'));
  лупа.append(ико, поиск);
  const найдено = эл('div', 'hud-as-hits');
  найдено.setAttribute('role', 'status');
  const список = эл('ul', 'hud-as-ses');
  const заголовок = эл('h3', 'hud-as-h', т('Разговоры этого чата'));
  const все = наверняка('hud-as-link is-bad hud-as-wipe', 'Удалить все сессии этого чата', 'Точно все? Вернуть будет нельзя', () => { удалитьВсеСессии(о.мета()); о.хранить(); о.удалилиВсе(); });
  // Сколько сессий останется: игрок видит предел до того, как старая сотрётся.
  const хранится = эл('small', 'hud-as-note');
  корень.append(эл('h3', 'hud-as-h', т('Начать новый')), полоска.ряд, место,
    эл('small', 'hud-as-note', т('Режим — это на что ассистент смотрит в первую очередь. Спросить и поправить HUD можно в любом.')),
    заголовок, лупа, найдено, список, все, хранится, эл('small', 'hud-as-note', т('У каждого чата свои сессии: в другой чат они не переходят. Удалённая сессия стирается из файла чата насовсем, вместе с её картинками и файлами.')));
  let правится = '', удаляется = '';

  // Последнее сообщение: кто и что сказал.
  function сказано(с) {
    const п = Режимы.последнее(с);
    if (!п) return null;
    const у = эл('span', 'hud-as-ses-last is-' + п.кто);
    у.append(эл('b', '', т(п.кто === 'q' ? 'Вы' : 'Ассистент') + ': '), п.текст ? чужой('span', '', п.текст) : эл('span', '', т('предложил правки')));
    return у;
  }
  function ряд(с) {
    const li = эл('li', 'hud-as-ses-row'), р = Режимы.режимСессии(с), набор = Режимы.умения(с);
    li.dataset.mode = р;
    if (с.id === о.открытая()) li.classList.add('is-on');
    const кн = кнопка('hud-as-ses-open', '', () => о.открыть(с));
    if (с.id === о.открытая()) кн.setAttribute('aria-current', 'true');
    const имя = имяСессии(с), n = с.разговор.length, слова = эл('span', 'hud-as-ses-text'), верх = эл('span', 'hud-as-ses-meta');
    const какой = т(Режимы.режим(р).имя);
    верх.append(...(имя === какой ? [] : [эл('span', 'hud-as-ses-mode', какой)]), эл('small', '', `${о.занята(с.id) ? т('думает…') : n ? `${т('вопросов')}: ${n}` : т('пусто')} · ${когда(с.когда || Date.now())}`));
    слова.append(имя ? чужой('b', '', имя) : эл('b', '', т('Новый разговор')), верх);
    if (набор.length > 1) {
      const умеет = эл('span', 'hud-as-ses-skills');
      умеет.append(...набор.map(к => { const у = лицо(к); у.title = т(Режимы.умение(к).имя); return у; }));
      слова.append(умеет);
    }
    const последнее = сказано(с);
    if (последнее) слова.append(последнее);
    кн.append(лицо(р), слова);
    li.append(кн, значком('hud-as-icon', 'карандаш', 'Название и умения', () => { правится = правится === с.id ? '' : с.id; удаляется = ''; нарисовать(); }),
      значком('hud-as-icon is-trash', 'корзина', 'Удалить сессию', () => { удаляется = удаляется === с.id ? '' : с.id; правится = ''; нарисовать(); const вопрос = список.querySelector('.hud-as-ses-sure'); вопрос?.querySelector('.is-go')?.focus({ preventScroll: true }); вопрос?.scrollIntoView?.({ block: 'nearest' }); }));
    if (правится === с.id) li.append(форма(с));
    if (удаляется === с.id) {
      const у = эл('div', 'hud-as-ses-sure');
      у.append(эл('span', '', т('Удалить насовсем?')), кнопка('hud-as-btn is-go', 'Удалить', () => удалить(с)), кнопка('hud-as-btn', 'Оставить', () => { удаляется = ''; нарисовать(); }));
      li.append(у);
    }
    return li;
  }
  function удалить(с) {
    удалитьСессию(о.мета(), с.id);
    о.хранить();
    правится = удаляется = '';
    о.удалили(с.id);
    нарисовать();
  }
  function форма(с) {
    const ф = эл('form', 'hud-as-ses-edit');
    const имя = полеИмени(с.имя || '', имяСессии(с) || т('Как назвать')), умеет = выборУмений(Режимы.умения(с)), задача = полеЗадачи(Режимы.своя(с));
    const низ = эл('div', 'hud-as-acts'), готово = эл('button', 'hud-as-btn is-main', т('Сохранить'));
    готово.type = 'submit';
    низ.append(готово, кнопка('hud-as-btn', 'Отмена', () => { правится = ''; нарисовать(); }));
    ф.append(подписано('Название', имя), эл('b', 'hud-as-sub', т('Что умеет')), умеет.узел, подписано('Своими словами, если нужно', задача), низ);
    ф.addEventListener('submit', (e) => {
      e.preventDefault();
      const был = Режимы.умения(с).join(), набор = умеет.набор(), чужие = имена().filter(x => x !== с.имя);
      // Имя режима стоит, пока не дали своё: сменили умения — сменилось и оно.
      const ставилСам = с.имя && с.имя === Режимы.имяПоУмолчанию(Режимы.умения(с), чужие, т), своё = имя.value.trim();
      с.умения = набор; с.задача = задача.value.trim();
      с.имя = !своё || (ставилСам && своё === с.имя && набор.join() !== был) ? Режимы.имяПоУмолчанию(набор, чужие, т) : своё;
      вписатьСессию(о.мета(), с, с.id === о.открытая());
      о.хранить();
      правится = '';
      нарисовать(); о.переименовали();
    });
    return ф;
  }
  function искать() {
    const что = поиск.value.trim(), ищут = что.length >= 2;
    const места = ищут ? найтиВСессиях(сессииЧата(о.мета()), что) : [];
    найдено.hidden = !ищут;
    список.hidden = ищут || !список.children.length;
    все.hidden = ищут || !список.children.length;
    if (!ищут) { найдено.replaceChildren(); return; }
    const ul = эл('ul');
    ul.append(...места.slice(0, НАЙДЕННОГО).map(м => {
      const li = эл('li'), к = кнопка('hud-as-hit is-' + м.часть, '', () => о.кНайденному(м.сессия, м.id, м.часть)), строка = чужой('span', '', м.до);
      строка.append(эл('mark', '', м.само), м.после);
      const имя = имяСессии(м.сессия);
      к.append(имя ? чужой('small', '', `${т(м.часть === 'q' ? 'Вы' : 'Ассистент')} · ${имя}`) : эл('small', '', т(м.часть === 'q' ? 'Вы' : 'Ассистент')), строка);
      li.append(к);
      return li;
    }));
    найдено.replaceChildren(эл('small', 'hud-as-note', места.length ? `${т('Нашлось')}: ${места.length}${места.length > НАЙДЕННОГО ? ` · ${т('показаны первые')} ${НАЙДЕННОГО}` : ''}` : т('Такого в разговорах нет.')), ...(ul.children.length ? [ul] : []));
  }
  поиск.addEventListener('input', искать);
  function нарисовать() {
    const сессии = сессииЧата(о.мета());
    список.replaceChildren(...сессии.map(ряд));
    заголовок.hidden = !сессии.length;
    лупа.hidden = !сессии.some(с => с.разговор.length);
    const предел = хранитьСессий();
    хранится.hidden = !предел || !сессии.length;
    хранится.textContent = `${т('Хранится сессий')}: ${предел}. ${т('Старые сверх этого стираются. Поменять: настройки ассистента → «Память»')}.`;
    искать();
    if (правится) список.querySelector('.hud-as-ses-edit input')?.focus();
  }
  нарисовать();
  return корень;
}

/** Заставка пустого разговора: режим и с чего начать. вписать(текст) — вопрос в поле. */
export function заставка(с, вписать) {
  const р = Режимы.режимСессии(с), что = Режимы.режим(р), набор = Режимы.умения(с);
  const у = эл('section', 'hud-as-hero');
  у.dataset.mode = р;
  const шапка = эл('div', 'hud-as-hero-head'), слова = эл('div');
  слова.append(эл('b', '', т(р === 'talk' ? 'Чем помочь?' : что.имя)), эл('small', '', т(р === 'talk' ? 'Отвечаю только вам: без вас в чате ничего не меняется' : р === 'build' ? 'Несколько умений сразу' : что.кратко)));
  шапка.append(лицо(р), слова);
  у.append(поКасанию(шапка));
  const умеет = набор.length > 1 ? null : р === 'build' ? null : Режимы.режим(р).что;
  if (набор.length > 1) {
    const ряд = эл('div', 'hud-as-hero-skills');
    ряд.append(...набор.map(к => { const ч = эл('span', 'hud-as-tag', т(Режимы.умение(к).имя)); ч.dataset.mode = к; ч.prepend(лицо(к)); return ч; }));
    у.append(ряд);
  } else if (умеет && р !== 'talk') {
    const ul = эл('ul', 'hud-as-can');
    ul.append(...умеет.map(s => { const li = эл('li'), знак = эл('span'); знак.innerHTML = ЗНАЧКИ.галочка; li.append(знак, эл('span', '', т(s))); return li; }));
    у.append(ul);
  }
  const примеры = эл('div', 'hud-as-tries');
  примеры.append(эл('b', 'hud-as-sub', т('С чего начать')), ...Режимы.начать(с).map(([к, q]) => {
    const кн = кнопка('hud-as-try', '', () => вписать(т(q)));
    кн.dataset.mode = к;
    кн.append(лицо(к), эл('span', '', т(q)));
    return кн;
  }));
  у.append(примеры);
  return у;
}
