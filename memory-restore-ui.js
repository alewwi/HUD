// hud-manager/memory-restore-ui.js
//
// Окно «Вернуть память»: записи, пропавшие из последнего HUD, по видам, с
// галочками (расчёт — memory-restore.js). Записи висят на нити: отмеченная
// садится на узел, неотмеченная — оторванный листок сбоку. Окно — общее
// (block-edit-ui.js), запись в HUD — в index.js.

import { т } from './i18n.js?v=23.91.19-species.1';
import { открытьОкноПравки } from './block-edit-ui.js?v=23.91.19-species.1';
import { ВИДЫ, неПоместится, списокПамяти, ПОМЕЩАЕТСЯ } from './memory-restore.js?v=23.91.19-species.1';

const эл = (тег, класс = '', текст) => { const у = document.createElement(тег); if (класс) у.className = класс; if (текст !== undefined) у.textContent = текст; return у; };
const ЗАГОЛОВКИ = { sec: ['🤫', 'Секреты'], fct: ['📌', 'Важное'], prm: ['🤝', 'Обещания'] };
const ПРИЧИНЫ = {
  обрыв: 'пропало вместе со списком',
  предел: 'не поместилось в список',
  модель: 'убрала сама модель',
};
const УРОВНИ = [[/crit/i, 'особой важности'], [/high/i, 'строго секретно'], [/low/i, 'мелкий секрет']];

// «Анна → Марк | починить забор | 22.12 | open» — человеку без палочек и статуса.
function строкаОбещания(текст) {
  const [кто = '', что = '', срок = ''] = текст.split('|').map(x => x.trim());
  const безСрока = !срок || /^(?:open|none|empty|нет|без срока|—|-)$/i.test(срок);
  return { главное: что || кто, под: [что ? кто.replace(/\s*(?:->|=>)\s*/g, ' → ') : '', безСрока ? '' : срок].filter(Boolean).join(' · ') };
}
const имяИз = (x) => String((x && typeof x === 'object' ? x.n ?? x.name : x) ?? '').trim();
function кругСекрета(с) {
  const знают = (Array.isArray(с.knw) ? с.knw : с.knw ? [с.knw] : []).map(x => { const n = имяИз(x), src = String((x && x.src) || '').trim(); return n && src ? `${n} — ${src}` : n; }).filter(Boolean);
  const нет = (Array.isArray(с.hd) ? с.hd : с.hd ? [с.hd] : []).map(имяИз).filter(Boolean);
  return [знают.length ? ['Знают', знают] : null, нет.length ? ['Не знают', нет] : null].filter(Boolean);
}

function строкаЗаписи(п, номер, изменилось) {
  const ряд = эл('div', 'hud-mr-row');
  const метка = эл('label', 'hud-mr-pick');
  const галка = эл('input', 'hud-mr-box');
  галка.type = 'checkbox';
  галка.checked = п.отмечено;
  галка.addEventListener('change', изменилось);
  const тело = эл('span', 'hud-mr-text');
  const об = п.вид === 'prm' ? строкаОбещания(п.текст) : null;
  const главное = Object.assign(эл('span', 'hud-mr-main', об ? об.главное : п.текст), { dir: 'auto' });
  тело.append(главное);
  // Нераскрытый секрет закрыт и в карточке: без нажатия текст не показываем.
  const тайна = п.вид === 'sec' && !п.раскрыт;
  const скрыть = (да) => { главное.classList.toggle('is-veiled', да); if (да) главное.setAttribute('aria-hidden', 'true'); else главное.removeAttribute('aria-hidden'); };
  if (тайна) { скрыть(true); тело.append(эл('span', 'hud-mr-sr', т('Текст секрета скрыт'))); }
  if (об && об.под) тело.append(Object.assign(эл('span', 'hud-mr-who', об.под), { dir: 'auto' }));
  const уровень = п.вид === 'sec' ? (УРОВНИ.find(([р]) => р.test(String(п.запись.lv ?? ''))) || [])[1] : '';
  тело.append(эл('span', 'hud-mr-meta', [`${т('Ход')} №${п.ход}`, т(п.раскрыт ? 'уже раскрыт' : ПРИЧИНЫ[п.причина]), уровень ? т(уровень) : ''].filter(Boolean).join(' · ')));
  метка.append(галка, тело);
  ряд.append(метка);
  const круг = п.вид === 'sec' ? кругСекрета(п.запись) : [];
  if (круг.length || тайна) {
    const ещё = эл('details', 'hud-mr-more'), имя = эл('summary', '', т(тайна ? 'Показать секрет' : 'Кто знает'));
    ещё.append(имя);
    if (тайна) ещё.addEventListener('toggle', () => {
      скрыть(!ещё.open);
      имя.textContent = т(ещё.open ? 'Скрыть секрет' : 'Показать секрет');
      тело.querySelector('.hud-mr-sr').hidden = ещё.open;
    });
    for (const [имя, список] of круг) {
      const строка = эл('p', 'hud-mr-know');
      строка.append(эл('b', '', т(имя) + ': '), Object.assign(эл('span', '', список.join('; ')), { dir: 'auto' }));
      ещё.append(строка);
    }
    ряд.append(ещё);
  }
  return { ряд, галка, п };
}

function собратьФорму(найдено, hud) {
  const узел = эл('div', 'hud-mr');
  const разделы = [];
  for (const вид of ВИДЫ) {
    if (!найдено[вид].length) continue;
    const блок = эл('section', 'hud-mr-kind');
    const шапка = эл('div', 'hud-mr-head');
    const [значок, имя] = ЗАГОЛОВКИ[вид];
    const титул = эл('h4', 'hud-mr-title');
    титул.append(Object.assign(эл('span', '', значок), { ariaHidden: 'true' }), ' ', т(имя));
    const счёт = эл('span', 'hud-mr-count');
    счёт.setAttribute('role', 'status');
    const все = эл('button', 'hud-mr-all');
    все.type = 'button';
    шапка.append(титул, счёт, все);
    const нить = эл('div', 'hud-mr-thread');
    const обновить = () => {
      const выбрано = записи.filter(з => з.галка.checked).length, лишних = неПоместится(hud, вид, выбрано);
      // Про место говорим, только когда его не хватает.
      счёт.textContent = лишних ? `${т('Не поместится')}: ${лишних} (${т('в списке до')} ${ПОМЕЩАЕТСЯ[вид]}, ${т('уже есть')} ${списокПамяти(hud, вид).length})` : `${выбрано} ${т('из')} ${записи.length}`;
      блок.classList.toggle('is-over', лишних > 0);
      все.textContent = т(выбрано === записи.length ? 'Снять все' : 'Отметить все');
    };
    const записи = найдено[вид].map((п, i) => строкаЗаписи(п, i, обновить));
    все.addEventListener('click', () => { const да = записи.some(з => !з.галка.checked); for (const з of записи) з.галка.checked = да; обновить(); });
    нить.append(...записи.map(з => з.ряд));
    блок.append(шапка, нить);
    узел.append(блок);
    обновить();
    разделы.push({ вид, записи });
  }
  return { узел, взять: () => разделы.flatMap(р => р.записи.filter(з => з.галка.checked).map(з => з.п)) };
}

/** найдено — найтиПропавшее(); hud — нынешний HUD в кодах; вернуть(выбранное) — запись, бросает ошибку. */
export function открытьВозвратПамяти({ найдено, hud, ход, вернуть, закрыто }) {
  return открытьОкноПравки({
    заголовок: т('🧵 Вернуть память'),
    пояснение: 'Это было в прошлых HUD, а в последнем пропало. Отмеченное вернётся в последний HUD, и модель снова будет это помнить. Запроса к модели нет.',
    путь: [], значение: null, номерХода: ход,
    создатьФорму: () => собратьФорму(найдено, hud),
    текстСохранения: 'Вернуть отмеченное', текстСброса: 'Как было отмечено',
    сохранить: async (выбранное) => {
      if (!выбранное || !выбранное.length) throw new Error(т('Ничего не отмечено.'));
      for (const вид of ВИДЫ) {
        const лишних = неПоместится(hud, вид, выбранное.filter(п => п.вид === вид).length);
        if (лишних) throw new Error(`${т(ЗАГОЛОВКИ[вид][1])}: ${т('не поместится')} ${лишних}. ${т('Снимите лишние галочки.')}`);
      }
      await вернуть(выбранное);
    },
    закрыто,
  });
}
