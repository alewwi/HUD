// hud-manager/render/assistant-code.js
//
// Код в ответах ассистента. Модель пишет его в обратных кавычках, и видов у него пять:
//   бирка      — поле HUD (`sc/T`, `slp: 7 ч`): на лице название и значение, на обороте сам код;
//   тумблер    — настройка (`field:cs.SxL: on`): название и значение, нажать — покажет, где она;
//   маркер     — слова и числа (`HUD на языке перевода`): нажать — покажет настройку с таким именем;
//   плашка     — кусочек кода (`{"eng":"60"}`): нажать — скопирует;
//   распечатка — код на несколько строк (```…```): раскраска, копирование, сворачивание;
//                HTML под ней ещё и рисуется (assistant-show.js).
//
// Разметка — строкой: её ставит и готовый ответ, и печатающийся на глазах. Нажатия слушает
// одно место на всё окно (слушать).
//
// Ссылка на источник (`(сообщение #214; HUD: Флаги)`) — сноска: тише текста, сообщение в ней открывается.

import { escapeHtml } from '../utils.js?v=23.91.40-species.1';
import { подписьКлюча, заголовокБлока, разобратьМетки } from '../block-edit.js?v=23.91.40-species.1';
import { МЕТКИ } from '../codes.js?v=23.91.40-species.1';
import { КАТАЛОГ } from '../deep-fields.js?v=23.91.40-species.1';
import { т } from '../i18n.js?v=23.91.40-species.1';
import { меньшеДвижения } from '../settings.js?v=23.91.40-species.1';
import { ЗНАЧКИ } from './assistant-parts.js?v=23.91.40-species.1';
import { рисуется, показать } from './assistant-show.js?v=23.91.40-species.1';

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

/* --- Настройка --- */

// «field:cs.Bs.slp» → «Состояние тела · сон»: так же, как в «Глубокой настройке».
let ПОЛЯ = null;
function имяПоля(путь) {
  if (!ПОЛЯ) {
    ПОЛЯ = new Map();
    for (const р of КАТАЛОГ) for (const г of р.группы) for (const [к, имя, под] of г.поля) {
      const адрес = (г.код || р.код) + '.' + к;
      ПОЛЯ.set(адрес, [имя]);
      for (const [пк, пимя] of под || []) ПОЛЯ.set(адрес + '.' + пк, [имя, пимя]);
    }
  }
  return (ПОЛЯ.get(путь) || []).map(ч => т(ч)).join(' · ');
}
// Остальные настройки зовутся как в панели: названия приходят вместе с каталогом (assistant-settings.js).
let ЗНАЕМ = new Map();
/** Запомнить названия настроек; возвращает тот же список. */
export function знать(каталог) {
  if (Array.isArray(каталог) && каталог.length) ЗНАЕМ = new Map(каталог.map(н => [н.id, н]));
  return каталог;
}
const НОМЕР = '(?:(?:field|app|chat|cue|num|short|summary|story|look|look-action):[\\p{L}\\p{N}_-]+(?:\\.[\\p{L}\\p{N}_-]+)*|hud-[a-zA-Z][\\w-]*)';
const НАСТРОЙКА = new RegExp('^(' + НОМЕР + ')(?:\\s*«([^»]*)»)?(?:\\s*(?::|=|→|->)\\s*(\\S.*))?$', 'u');
const В_ТЕКСТЕ = new RegExp('(?<![\\p{L}\\p{N}_/.#:-])' + НОМЕР + '(?:\\s*[:=]\\s*(?:on|off)(?![\\p{L}\\p{N}_-]))?(?![\\p{L}\\p{N}_/-]|\\.[\\p{L}\\p{N}])', 'gu');
/** Код настройки → { id, имя, знач, вид: on | off | any }; имя пустое — название ещё не знаем; null — это не настройка. */
export function настройкаВКоде(код) {
  const м = НАСТРОЙКА.exec(String(код || '').trim());
  if (!м) return null;
  const [, id, своё] = м, н = ЗНАЕМ.get(id);
  const имя = (id.startsWith('field:') && имяПоля(id.slice(6))) || н?.подпись || своё || '';
  const сырое = (м[3] || '').replace(/^now\s+/i, '').trim(), слово = сырое.toLowerCase();
  const вид = /^(?:on|true)$/.test(слово) ? 'on' : /^(?:off|false)$/.test(слово) ? 'off' : 'any';
  const знач = н?.варианты?.find(([v]) => v === сырое)?.[1] || (вид === 'any' ? сырое : т(вид === 'on' ? 'включено' : 'выключено'));
  return { id, имя, знач, вид };
}

/* --- Поле со значением --- */

// «slp: 7 ч; eng: 60», «H: здорова», «cs/Вера/H: здорова» → [{ имя, знач, код }]; null — не они.
function поляСоЗначением(код) {
  const адрес = /^((?:#\d+\/)?[a-z]{2,3}(?:\/[^/:]+)+?)\s*:\s*(\S.*)$/.exec(код);
  if (адрес) { const имя = названиеАдреса(адрес[1]); return имя ? [{ имя, знач: адрес[2], код }] : null; }
  if (!/^[A-Za-z][A-Za-z0-9]{0,4}\s*:\s*\S/.test(код) || /[{}<>"]/.test(код)) return null;
  const пары = разобратьМетки(код).map(п => ({ знач: п.значение, код: п.код + ': ' + п.значение,
    имя: !п.код ? '' : Object.hasOwn(МЕТКИ, п.код) ? т(МЕТКИ[п.код]) : /^[A-Z]/.test(п.код) && естьПодпись(['cs', 0, п.код]) ? т(подписьКлюча(['cs', 0, п.код])) : '' }));
  return пары.length && пары.every(п => п.имя && п.знач) ? пары : null;
}

// Слова, а не код: «HUD на языке перевода», «Save and ask». Голое число — значение, а не код.
const словами = (s) => /^\d[\d\s.,:%]*$/.test(s) || !/[{}<>[\]=;\\/"_`$|]/.test(s) && (/[а-яё]/i.test(s) || /^\P{L}*\p{Lu}\p{L}*(?:\s+\p{L}+)+[.…!?]*$/u.test(s));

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

const значением = (знач) => (знач ? `<span class="hud-as-val">${escapeHtml(знач)}</span>` : '');
const бирка = (код, имя, знач = '') => нажать('is-tag', т('Поле HUD: нажмите — покажет код'), `<span class="hud-as-tag-a">${escapeHtml(имя)}${значением(знач)}</span><span class="hud-as-tag-b" aria-hidden="true">${escapeHtml(код)}</span>`, код);
const тумблер = ({ id, имя, знач, вид }) => нажать('is-set is-' + вид, т('Настройка HUD: нажмите — покажет, где она'), `<span class="hud-as-sw" aria-hidden="true"></span>${escapeHtml(имя)}${значением(знач)}`, id);

const СООБЩЕНИЕ = /^(?:(?:сообщени[а-яё]*|ход[а-яё]*|ответ[а-яё]*|запрос[а-яё]*|messages?|turn|reply|request)\s*#\s*(\d+)(?![\d/])|#(0|[1-9]\d{0,4})$)/i;
const ИСТОЧНИК = /^(?:HUD|лорбук[а-яё]*|lorebooks?)\s*:/i;
const ИЗ_HUD = /^(HUD\s*:\s*)(\S.*)$/i;
const ИСТОЧНИК_В_СКОБКАХ = /^(?:HUD|лорбук|lorebook|карт|card|персон|persona|запрос|request|предположени|догадк|guess|профил|заметк|note)/i;
/** Ссылка на источник; '' — это не она. */
function сноска(код) {
  const м = код.match(/^(\(?)([^()]*(?:\([^()]*\)[^()]*)*)(\)?)$/);
  if (!м || !м[2].trim()) return '';
  let было = false, html = '';
  // Имя переписки бывает с запятой: сначала всё целиком.
  for (const [i, кусок] of (названиеАдреса(м[2]) ? [м[2]] : м[2].split(/([;,]\s*)/)).entries()) {
    if (i % 2) { html += escapeHtml(кусок); continue; }
    const с = кусок.trim(), имя = названиеАдреса(с), изHUD = ИЗ_HUD.exec(с), внутри = изHUD && названиеАдреса(изHUD[2]), сооб = с.match(СООБЩЕНИЕ);
    if (имя) html += бирка(безПояснения(с), имя);
    else if (внутри) html += escapeHtml(изHUD[1]) + бирка(безПояснения(изHUD[2]), внутри);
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
  const н = настройкаВКоде(код);
  if (н?.имя) return тумблер(н);
  // Названия придут с каталогом: до тех пор — просто код с пометкой (уточнить).
  if (н) return нажать('is-chip', т('Нажмите — скопирует'), раскрасить(код), код).replace('<span ', '<span data-set="1" ');
  const поля = поляСоЗначением(код);
  if (поля) return поля.map(п => бирка(п.код, п.имя, п.знач)).join(' ');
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
  const текст = String(строка).replace(/[\uE0F0\uE0F1]/g, '').replace(/(`{1,3})([^`\n]+)\1/g, (всё, _, код) => (код.trim() ? ОТ + (коды.push(код) - 1) + ДО : всё))
  // Без кавычек: «field:cs.SxL» посреди фразы и «(HUD: Mrk)».
  .replace(В_ТЕКСТЕ, (всё) => (настройкаВКоде(всё)?.имя ? ОТ + (коды.push(всё) - 1) + ДО : всё))
    .replace(/\(HUD\s*:[^()\n]{1,200}\)/gi, (всё) => (всё.slice(1, -1).replace(/^HUD\s*:/i, '').split(/[;,]/).some(ч => названиеАдреса(ч)) && !/[\uE0F0\uE0F1]/.test(всё) ? ОТ + (коды.push(всё) - 1) + ДО : всё));
  return { текст, вернуть: (html) => (коды.length ? html.replace(/\uE0F0(\d+)\uE0F1/g, (_, i) => кодВСтроке(коды[i])) : html) };
}

/** Названия настроек пришли: коды, что ждали их, — тумблерами. */
export function уточнить(корень) {
  for (const у of корень.querySelectorAll('.hud-as-code[data-set]')) {
    if (настройкаВКоде(у.dataset.code)?.имя) у.outerHTML = кодВСтроке(у.dataset.code); else if (ЗНАЕМ.size) delete у.dataset.set;
  }
}

/* --- Распечатка --- */

const ЯЗЫКИ = { json: 'JSON', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', css: 'CSS', html: 'HTML', xml: 'XML', md: 'Markdown', markdown: 'Markdown', yaml: 'YAML', yml: 'YAML', py: 'Python', python: 'Python', regex: 'RegExp', sh: 'Shell', bash: 'Shell' };
const К3 = '```', ПУСТОЙ_ЯЗЫК = /^(?:te?xt|plain|plaintext)\s+/i;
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
  const длинный = л.length > СТРОК_СРАЗУ || код.length > 900, рисунок = !текст && рисуется(код, язык);
  // Рядом с «Показать» «Показать целиком» путало бы: целиком — код или картинку?
  const ещё = длинный ? `<button type="button" class="hud-as-print-more" data-more="${рисунок ? 'Весь код' : 'Показать целиком'}" aria-expanded="false">${escapeHtml(т(рисунок ? 'Весь код' : 'Показать целиком'))}</button>` : '';
  return `<div class="hud-as-print${текст ? ' is-text' : ''}${длинный ? ' is-long' : ''}"><div class="hud-as-print-head"><b>${escapeHtml([имя, подпись].filter(Boolean).join(' · '))}</b><button type="button" class="hud-as-tool is-copy hud-as-print-copy" aria-label="${escapeHtml(т('Копировать'))}" title="${escapeHtml(т('Копировать'))}">${ЗНАЧКИ.копия}</button></div>`
    + `<div class="hud-as-print-in" data-code="${escapeHtml(код)}"${/^css$/i.test(язык) ? ' data-css="1"' : ''}>${л.map(с => `<div class="hud-as-print-l">${с.trim() ? (текст ? escapeHtml(с) : раскрасить(с)) : ' '}</div>`).join('')}</div>`
    + (рисунок ? `<div class="hud-as-print-foot">${ещё}<button type="button" class="hud-as-print-show" aria-expanded="false">${ЗНАЧКИ.видит}<b>${escapeHtml(т('Показать'))}</b></button></div>` : ещё) + '</div>';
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
/** Ответ строками. Рамку из кавычек модель иногда лепит к фразе («скобках.```text»), а текст — к рамке: разносим их по строкам. */
export function расклеить(текст) {
  const строки = String(текст || '').split('\n');
  const есть = строки.map(с => с.includes(К3)), последняя = есть.lastIndexOf(true);
  if (последняя < 0) return строки;
  const out = [];
  let внутри = null, тильды = 0;
  строки.forEach((с, i) => {
    const волна = !внутри && /^\s*(~{3,})/.exec(с);
    if (волна) { if (!тильды) тильды = волна[1].length; else if (волна[1].length >= тильды) тильды = 0; }
    const черты = тильды || !есть[i] ? [] : [...с.matchAll(/`{3,}/g)];
    if (!черты.length || черты.length > 2) { out.push(с); return; }
    const знак = черты[0][0], до = с.slice(0, черты[0].index), дальше = с.slice(черты[0].index + знак.length);
    if (черты.length === 2) {
      // Весь текст в одной строке: длинный — тоже блоком, его копируют.
      const конец = черты[1].index, тело = с.slice(черты[0].index + знак.length, конец).trim().replace(ПУСТОЙ_ЯЗЫК, ''), хвост = с.slice(конец + черты[1][0].length).trim();
      if (внутри || тело.length < 60) { out.push(с); return; }
      if (до.trim()) out.push(до.trimEnd());
      out.push(К3, тело, К3);
      if (/[\p{L}\p{N}]/u.test(хвост)) out.push(хвост);
      return;
    }
    const рам = рамка(знак + дальше), язык = рам && /^[\w+#.-]*$/.test(рам.язык) ? рам.язык : null;
    if (внутри) {
      if (знак.length < внутри.длина) { out.push(с); return; }
      // Своя рамка внутри завёрнутого ответа.
      if (внутри.слои) {
        out.push(с);
        if (!до.trim()) { if (язык) внутри.глубина++; else if (внутри.глубина) внутри.глубина--; else внутри = null; }
        return;
      }
      if (язык) { out.push(с); return; }
      if (до.trim()) out.push(до.trimEnd());
      out.push(знак);
      if (дальше.trim()) out.push(дальше.trim());
      внутри = null;
      return;
    }
    const закроют = последняя > i, текстом = язык && ПУСТОЙ_ЯЗЫК.test(язык + ' ') && рам.подпись;
    if ((до.trim() || язык === null || текстом) && !закроют && !(язык && !рам.подпись)) { out.push(с); return; }
    if (до.trim()) out.push(до.trimEnd());
    if (язык === null) out.push(знак, дальше.trim());
    else if (текстом) out.push(знак + язык, рам.подпись);
    else out.push(до.trim() ? знак + дальше.trim() : с);
    внутри = { длина: знак.length, слои: /^(?:md|markdown)$/i.test(язык || ''), глубина: 0 };
  });
  return out;
}
/** Рамка вокруг обычного текста: размеченный ответ, который модель завернула целиком. */
export const обёртка = (строки, язык, одна) => /^(?:md|markdown)$/i.test(язык) || (одна && !язык && !похожеНаКод(строки.join('\n')));
/** Незакрытую рамку считать кодом? Бывает и просто лишняя черта посреди ответа. */
export const незакрытая = (строки, { язык, подпись }) => (!ТЕКСТ.test(язык) && !подпись && /^[\w+#.-]+$/.test(язык)) || похожеНаКод(строки.join('\n'));

/* --- Нажатия --- */

const спокойно = меньшеДвижения;
function развернуть(лист, кнопка) {
  const тело = лист.querySelector('.hud-as-print-in'), открыть = !лист.classList.contains('is-open');
  кнопка.setAttribute('aria-expanded', String(открыть));
  кнопка.textContent = т(открыть ? 'Свернуть' : кнопка.dataset.more || 'Показать целиком');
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
    if (у.matches('.hud-as-print-show')) { показать(у.closest('.hud-as-print'), у, корень); return; }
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
    if (у.matches('.is-set')) {
      if (у.classList.contains('is-busy')) return;
      у.classList.add('is-busy');
      let нашлась = false;
      try { нашлась = await связь.настройка(у.dataset.code); } catch (e) { console.warn('[TavernOS HUD] настройка из ответа ассистента', e); }
      у.classList.remove('is-busy');
      if (!нашлась) отметить(у, false);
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
  const ЧТО = '.hud-as-code, .hud-as-print-copy, .hud-as-print-more, .hud-as-print-show';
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
