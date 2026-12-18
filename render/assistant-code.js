// hud-manager/render/assistant-code.js
//
// Код в ответах ассистента. Модель пишет его в обратных кавычках, и видов у него четыре:
//   бирка      — адрес поля HUD (`sc/T`): на лице название поля, на обороте сам код;
//   маркер     — название по-человечески (`HUD на языке перевода`): нажать — покажет настройку;
//   плашка     — кусочек кода (`{"eng":"60"}`): нажать — скопирует;
//   распечатка — код на несколько строк (```…```): раскраска, копирование, сворачивание.
//
// Разметка — строкой: её ставит и готовый ответ, и печатающийся на глазах. Нажатия слушает
// одно место на всё окно (слушать).
//
// Ссылка на источник (`(сообщение #214; HUD: Флаги)`) — сноска: тише текста, сообщение в ней открывается.

import { escapeHtml } from '../utils.js?v=23.90.100-species.1';
import { подписьКлюча, заголовокБлока } from '../block-edit.js?v=23.90.100-species.1';
import { т } from '../i18n.js?v=23.90.100-species.1';
import { меньшеДвижения } from '../settings.js?v=23.90.100-species.1';
import { ЗНАЧКИ } from './assistant-parts.js?v=23.90.100-species.1';

const СТРОК_СРАЗУ = 10;     // длиннее — распечатка свёрнута
const ЛЮДИ = new Set(['cs', 'bb']);

/* --- Что это --- */

// Раздел, которого в HUD нет, подписи не имеет: возвращается сам код.
const естьПодпись = (путь) => { const п = подписьКлюча(путь); return typeof п === 'string' && !!п && п !== String(путь.at(-1)); };

const ПОЯСНЕНИЕ = /\s+«[^»]*»$/;
const безПояснения = (код) => код.replace(ПОЯСНЕНИЕ, '');
/** Адрес поля HUD → его название («Здоровье · Вера»); '' — это не адрес. */
export function названиеАдреса(код) {
  // «SxL «Последний секс»» — с пояснением, «#316/wd/rm/0» — с номером сообщения.
  const s = String(код || '').trim().replace(/^#\d+\//, '').replace(ПОЯСНЕНИЕ, '');
  // Несколько ссылок подряд — это сноска.
  if (/;|,\s*(?:#|[a-z]{2,3}\/|HUD|сообщени|ход|messages?)/i.test(s)) return '';
  try {
    // Одно имя поля: «Prg».
    if (/^[A-Z][A-Za-z]{1,2}$/.test(s) || (/^[A-Z]$/.test(s) && /«/.test(код))) return естьПодпись(['cs', 0, s]) ? т(подписьКлюча(['cs', 0, s])) : '';
    if (!/^[a-z]{2,3}(?:\/[^/]+)+$/.test(s) || /[{}<>"=]/.test(s)) return '';
    const части = s.split('/').map(ч => ч.trim());
    const корень = части[0];
    if (!естьПодпись([корень])) return '';
    const hud = {};
    const путь = части.map((ч, i) => {
      if (i === 1 && ЛЮДИ.has(корень) && !/^\d+$/.test(ч)) { hud[корень] = [{ N: ч }]; return 0; }
      return /^\d+$/.test(ч) ? Number(ч) : ч;
    });
    // Незнакомое поле честнее показать кодом.
    const n = ЛЮДИ.has(корень) ? 3 : 2;
    const поле = путь.slice(0, n);
    if (поле.length === n && typeof поле.at(-1) === 'string' && !['cm', 'tp', 'cst'].includes(корень) && !естьПодпись(поле)) return '';
    // Имена людей и переписок — как есть: это не слова интерфейса.
    return заголовокБлока(hud, путь).split(' · ').map(ч => (части.some(x => x.endsWith(ч)) ? ч : т(ч))).join(' · ');
  } catch (_) { return ''; }
}

// Слова, а не код: «HUD на языке перевода», «Save and ask».
const словами = (s) => !/[{}<>[\]=;\\/"_`$|]/.test(s) && (/[а-яё]/i.test(s) || /^\P{L}*\p{Lu}\p{L}*(?:\s+\p{L}+)+[.…!?]*$/u.test(s));

/* --- Раскраска --- */

// Строка и её «:» (тогда это ключ), тег, число, слово-значение.
const КУСКИ = /("(?:\\.|[^"\\])*")(\s*:)?|(<\/?[A-Za-z_][^<>\n]{0,200}>)|(\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g;
export function раскрасить(код) {
  let html = '', где = 0;
  const s = String(код);
  for (const м of s.matchAll(КУСКИ)) {
    html += escapeHtml(s.slice(где, м.index));
    где = м.index + м[0].length;
    const [класс, текст, хвост] = м[1] ? [м[2] ? 'k' : 's', м[1], м[2] || ''] : [м[3] ? 't' : 'n', м[0], ''];
    html += `<span class="hud-as-c-${класс}">${escapeHtml(текст)}</span>${escapeHtml(хвост)}`;
  }
  return html + escapeHtml(s.slice(где));
}

/* --- В строке --- */

const нажать = (класс, подсказка, html, код) => `<span class="hud-as-code ${класс}" role="button" tabindex="0" data-code="${escapeHtml(код)}" title="${escapeHtml(подсказка)}">${html}</span>`;

const бирка = (код, имя) => нажать('is-tag', т('Поле HUD: нажмите — покажет код'), `<span class="hud-as-tag-a">${escapeHtml(имя)}</span><span class="hud-as-tag-b" aria-hidden="true">${escapeHtml(код)}</span>`, код);

const СООБЩЕНИЕ = /^(?:(?:сообщени[а-яё]*|ход[а-яё]*|ответ[а-яё]*|запрос[а-яё]*|messages?|turn|reply|request)\s*#\s*(\d+)(?![\d/])|#(0|[1-9]\d{0,4})$)/i;
const ИСТОЧНИК = /^(?:HUD|лорбук[а-яё]*|lorebooks?)\s*:/i;
const ИСТОЧНИК_В_СКОБКАХ = /^(?:HUD|лорбук|lorebook|карт|card|персон|persona|запрос|request|предположени|догадк|guess|профил|заметк|note)/i;
/** Ссылка на источник; '' — это не она. */
function сноска(код) {
  const м = код.match(/^(\(?)([^()]*(?:\([^()]*\)[^()]*)*)(\)?)$/);
  if (!м || !м[2].trim()) return '';
  let было = false, html = '';
  // Имя переписки бывает с запятой: сначала всё целиком.
  for (const [i, кусок] of (названиеАдреса(м[2]) ? [м[2]] : м[2].split(/([;,]\s*)/)).entries()) {
    if (i % 2) { html += escapeHtml(кусок); continue; }
    const с = кусок.trim(), имя = названиеАдреса(с), сооб = с.match(СООБЩЕНИЕ);
    if (имя) html += бирка(безПояснения(с), имя);
    else if (сооб) html += `<span class="hud-as-code is-go" role="button" tabindex="0" data-mes="${сооб[1] || сооб[2]}" title="${escapeHtml(т('Перейти к сообщению'))}">${escapeHtml(сооб[0])}</span>${escapeHtml(с.slice(сооб[0].length))}`;
    else if (!было && !ИСТОЧНИК.test(с) && !((м[1] || м[3]) && ИСТОЧНИК_В_СКОБКАХ.test(с))) return '';
    else html += escapeHtml(с);
    было = true;
  }
  return `<span class="hud-as-src">${м[1]}${html}${м[3] || ''}</span>`;
}

/** Один код из обратных кавычек. */
export function кодВСтроке(сырой) {
  const код = String(сырой).trim();
  const имя = названиеАдреса(код);
  if (имя) return бирка(безПояснения(код), имя);
  const ссылка = сноска(код);
  if (ссылка) return ссылка;
  if (словами(код)) return нажать('is-mark', т('Найти в настройках HUD или скопировать'), escapeHtml(код), код);
  return нажать('is-chip', т('Нажмите — скопирует'), раскрасить(код), код);
}

// Метки, которых в тексте не бывает: пока ставится жирный и курсив, код лежит в стороне.
const ОТ = '\uE0F0', ДО = '\uE0F1';
/** Вынуть код из строки: { текст — с метками, вернуть(html) — поставить обратно }. */
export function вынестиКод(строка) {
  const коды = [];
  const текст = String(строка).replace(/[\uE0F0\uE0F1]/g, '').replace(/(`{1,3})([^`\n]+)\1/g, (всё, _, код) => (код.trim() ? ОТ + (коды.push(код) - 1) + ДО : всё));
  return { текст, вернуть: (html) => (коды.length ? html.replace(/\uE0F0(\d+)\uE0F1/g, (_, i) => кодВСтроке(коды[i])) : html) };
}

/* --- Распечатка --- */

const ЯЗЫКИ = { json: 'JSON', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', css: 'CSS', html: 'HTML', xml: 'XML', md: 'Markdown', markdown: 'Markdown', yaml: 'YAML', yml: 'YAML', py: 'Python', python: 'Python', regex: 'RegExp', sh: 'Shell', bash: 'Shell' };
const ТЕКСТ = /^(?:te?xt|plain|plaintext|md|markdown)?$/i;
// Черновик реплики, запись в лорбук — это текст, и шрифт у него обычный.
// Только [ \t]: \s по строкам сразу на длинных пробелах проверял бы каждую позицию заново (поток печатается кусками).
const похожеНаКод = (s) => /[{};][ \t]*$|^[ \t]*[[{<]|=>|<\/|^[ \t]*(?:const|let|function|import|def|class|#include)\b|^[ \t]*[\w-]+[ \t]*:[ \t]*[^\s;]+;/m.test(s);

/** Код на несколько строк. */
export function распечатка(сырые, язык = '', подпись = '') {
  // Код внутри списка сдвинут весь целиком.
  const сдвиг = Math.min(...сырые.filter(с => с.trim()).map(с => с.match(/^ */)[0].length));
  const код = сырые.map(с => с.slice(Number.isFinite(сдвиг) ? Math.min(сдвиг, с.match(/^ */)[0].length) : 0)).join('\n').replace(/^\n+/, '').trimEnd();
  if (!код) return '';
  const л = код.split('\n');
  const текст = ТЕКСТ.test(язык) && !похожеНаКод(код);
  const имя = текст ? т('Текст') : (Object.hasOwn(ЯЗЫКИ, язык.toLowerCase()) && ЯЗЫКИ[язык.toLowerCase()]) || (язык && !ТЕКСТ.test(язык) ? язык : т('Код'));
  const длинный = л.length > СТРОК_СРАЗУ || код.length > 900;
  return `<div class="hud-as-print${текст ? ' is-text' : ''}${длинный ? ' is-long' : ''}"><div class="hud-as-print-head"><b>${escapeHtml([имя, подпись].filter(Boolean).join(' · '))}</b><button type="button" class="hud-as-tool is-copy hud-as-print-copy" aria-label="${escapeHtml(т('Копировать'))}" title="${escapeHtml(т('Копировать'))}">${ЗНАЧКИ.копия}</button></div>`
    + `<div class="hud-as-print-in" data-code="${escapeHtml(код)}">${л.map(с => `<div class="hud-as-print-l">${с.trim() ? (текст ? escapeHtml(с) : раскрасить(с)) : ' '}</div>`).join('')}</div>`
    + (длинный ? `<button type="button" class="hud-as-print-more" aria-expanded="false">${escapeHtml(т('Показать целиком'))}</button>` : '') + '</div>';
}

/** Рамка кода: { знак, язык, подпись } у начала, null — не она. */
// Язык и подпись разбираем по шагам: одно выражение на «язык + подпись» перебирало все границы между ними.
export const рамка = (строка) => {
  const м = /^\s*(`{3,}|~{3,})([^`]*)$/.exec(String(строка));
  if (!м) return null;
  const хвост = м[2].trimStart(), язык = /^[\p{L}\w+#.-]+/u.exec(хвост)?.[0] || '';
  if (хвост && !язык) return null;
  return { знак: м[1][0], длина: м[1].length, язык, подпись: хвост.slice(язык.length).trim() };
};
/** Где рамка, открытая строкой i, закрывается. В завёрнутом ответе могут быть свои рамки. */
export function конецРамки(строки, i) {
  const от = рамка(строки[i]), внутриЕсть = /^(?:md|markdown)$/i.test(от.язык);
  let до = i + 1;
  for (let глубина = 0; до < строки.length; до++) {
    const р = рамка(строки[до]);
    if (!р || р.знак !== от.знак || р.длина < от.длина) continue;
    if (р.язык) { if (внутриЕсть) глубина++; } else if (глубина) глубина--; else break;
  }
  return до;
}
/** Рамка вокруг обычного текста: размеченный ответ, который модель завернула целиком. */
export const обёртка = (строки, язык, одна) => /^(?:md|markdown)$/i.test(язык) || (одна && ТЕКСТ.test(язык) && !похожеНаКод(строки.join('\n')));
/** Незакрытую рамку считать кодом? Бывает и просто лишняя черта посреди ответа. */
export const незакрытая = (строки, { язык, подпись }) => (!ТЕКСТ.test(язык) && !подпись && /^[\w+#.-]+$/.test(язык)) || похожеНаКод(строки.join('\n'));

/* --- Нажатия --- */

const спокойно = меньшеДвижения;
function развернуть(лист, кнопка) {
  const тело = лист.querySelector('.hud-as-print-in'), открыть = !лист.classList.contains('is-open');
  кнопка.setAttribute('aria-expanded', String(открыть));
  кнопка.textContent = т(открыть ? 'Свернуть' : 'Показать целиком');
  const было = тело.offsetHeight;
  лист.classList.toggle('is-open', открыть);
  if (спокойно() || !тело.animate) return;
  const стало = тело.offsetHeight;
  тело.animate([{ height: было + 'px' }, { height: стало + 'px' }], { duration: 260, easing: 'cubic-bezier(.2, 0, 0, 1)' });
}

/** Один слушатель на весь разговор. связь: занято(), скопировать(текст), настройка(имя) и перейти(номер) → нашлось ли. */
export function слушать(корень, связь) {
  const отметить = (у, вышло) => {
    у.classList.remove('is-ok', 'is-no');
    у.classList.add(вышло ? 'is-ok' : 'is-no');
    clearTimeout(у.__погасить);
    у.__погасить = setTimeout(() => у.classList.remove('is-ok', 'is-no'), 1500);
  };
  async function сделать(у) {
    if (у.matches('.hud-as-print-more')) { развернуть(у.closest('.hud-as-print'), у); return; }
    if (у.matches('.hud-as-print-copy')) {
      const вышло = await связь.скопировать(у.closest('.hud-as-print').querySelector('.hud-as-print-in').dataset.code);
      у.innerHTML = ЗНАЧКИ[вышло ? 'галочка' : 'закрыть'];
      у.classList.toggle('is-done', вышло);
      setTimeout(() => { у.innerHTML = ЗНАЧКИ.копия; у.classList.remove('is-done'); }, 1600);
      return;
    }
    if (у.matches('.is-go')) { if (!(await связь.перейти(Number(у.dataset.mes)))) отметить(у, false); return; }
    if (у.matches('.is-tag')) {
      const оборот = у.classList.toggle('is-turned');
      у.querySelector('.hud-as-tag-a').setAttribute('aria-hidden', String(оборот));
      у.querySelector('.hud-as-tag-b').setAttribute('aria-hidden', String(!оборот));
      return;
    }
    if (у.matches('.is-mark')) {
      if (у.classList.contains('is-busy')) return;
      у.classList.add('is-busy');
      // Копируем сразу, ещё внутри нажатия: после ожидания Safari на iPhone в буфер уже не пускает.
      const копия = связь.скопировать(у.dataset.code);
      let нашлась = false;
      try { нашлась = await связь.настройка(у.dataset.code); } catch (e) { console.warn('[TavernOS HUD] настройка из ответа ассистента', e); }
      у.classList.remove('is-busy');
      const вышло = await копия;
      if (!нашлась) отметить(у, вышло);
      return;
    }
    отметить(у, await связь.скопировать(у.dataset.code));
  }
  const ЧТО = '.hud-as-code, .hud-as-print-copy, .hud-as-print-more';
  const ловить = (e) => {
    const у = e.target.closest?.(ЧТО);
    // Отмечают сообщения на удаление — нажатие про сообщение, а не про код.
    if (!у || связь.занято()) return;
    if (e.type === 'keydown' && (у.tagName === 'BUTTON' || (e.key !== 'Enter' && e.key !== ' '))) return;
    e.stopPropagation();
    // Выделяли текст мышью, а не нажимали.
    if (e.type === 'click' && у.matches('.hud-as-code') && String(window.getSelection?.() || '').trim()) return;
    e.preventDefault();
    void сделать(у);
  };
  // На погружении: под сообщением нажатие ещё и показывает кнопки.
  корень.addEventListener('click', ловить, true);
  корень.addEventListener('keydown', ловить, true);
  // Пальцем лента распечатки едет от касания до касания.
  корень.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && !e.target.closest('button, .hud-as-code')) e.target.closest('.hud-as-print')?.classList.toggle('is-live'); });
}
