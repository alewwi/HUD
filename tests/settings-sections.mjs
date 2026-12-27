// tests/settings-sections.mjs
//
// Разделы внутри групп настроек (settings-sections.js): подгруппа показывает
// главное, остальное — свёрнутые строки с состоянием справа.

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (f) => fs.readFileSync(path.join(КОРЕНЬ, f), 'utf8').replace(/\r\n/g, '\n');
globalThis.document ??= { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: { classList: { contains: () => false } } };
globalThis.window ??= globalThis;

let всего = 0, провалов = 0;
const проверить = (имя, да, что = '') => { всего++; if (!да) провалов++; console.log((да ? '✓ ' : '✗ ') + имя + (да ? '' : ' — ' + что)); };

const Р = await import(pathToFileURL(path.join(КОРЕНЬ, 'settings-sections.js')).href);
const { СЛОВАРЬ_EN } = await import(pathToFileURL(path.join(КОРЕНЬ, 'i18n-en.js')).href);

// --- Разметка ---------------------------------------------------------------
{
  const html = Р.разметкаРаздела('✋ Рука', 'Зачем', '<b>тело</b>', 'hud-x');
  проверить('раздел — обычная группа, закрыт сам по себе', /^<details class="hud-set-group hud-set-sub hud-set-sec" data-sec-main="hud-x">/.test(html) && !/<details[^>]* open/.test(html));
  проверить('название, «зачем» и метка — в заголовке', html.includes('hud-set-sec-name">✋ Рука<') && html.includes('hud-set-why">Зачем<') && html.includes('hud-set-sec-badge" hidden'));
  проверить('тонкий раздел помечен', Р.разметкаРаздела('а', 'б', 'в', '', true).includes(' hud-set-adv" data-sec-adv>'));
}

// --- Состояние на строке ------------------------------------------------------
{
  const г = (...xs) => xs.map(checked => ({ checked }));
  проверить('главная галка: вкл и выкл', Р.состояниеРаздела(г(true, true), { checked: true }).вид === 'on' && Р.состояниеРаздела(г(true, true), { checked: false }).вид === 'off');
  проверить('без главной — сколько включено', Р.состояниеРаздела(г(true, false, true)).текст === '2 из 3' && Р.состояниеРаздела(г(false, false)).вид === 'off');
  const выбор = (с) => ({ tagName: 'SELECT', selectedOptions: [{ textContent: с }] });
  проверить('главный список: на строке выбранное, без значка и пояснения', Р.состояниеРаздела([], выбор('📱 Современность — телефон и перехваты')).текст === 'Современность' && Р.состояниеРаздела([], выбор('')) === null);
  проверить('считать нечего — метки нет', Р.состояниеРаздела(г(true)) === null && Р.состояниеРаздела([]) === null);
}

// --- Панель --------------------------------------------------------------------
{
  const ui = читать('settings-ui.js');
  // Тело раздела: от его строки до строки с закрытием на том же отступе.
  const строки = ui.split('\n'), разделы = [];
  строки.forEach((с, i) => {
    const м = с.match(/^( *)\$\{раздел\('([^']+)', '([^']+)', `$/);
    if (!м) return;
    const конец = строки.findIndex((х, j) => j > i && new RegExp('^' + м[1] + '`(?:, \'([\\w-]+)\')?\\)\\}$').test(х));
    разделы.push({ имя: м[2], зачем: м[3], тело: строки.slice(i + 1, конец).join('\n'), главная: (строки[конец] || '').match(/`, '([\w-]+)'/)?.[1] || '' });
  });
  проверить('разделы есть во всех длинных группах', разделы.length >= 40, String(разделы.length));
  проверить('каждый раздел закрыт и не пуст', разделы.every(р => р.тело.trim().length > 10), разделы.filter(р => р.тело.trim().length <= 10).map(р => р.имя).join());
  const отключения = читать('home-cutoffs-settings.js');
  проверить('главная галка лежит внутри своего раздела', разделы.every(р => !р.главная || р.тело.includes(`'${р.главная}'`) || р.тело.includes(`"${р.главная}"`) || (р.тело.includes('разметкаОтключений') && отключения.includes(`"${р.главная}"`))),
    разделы.filter(р => р.главная && !р.тело.includes(р.главная)).map(р => р.имя).join());
  проверить('имена разделов не повторяются', new Set(разделы.map(р => р.имя)).size === разделы.length);
  // Настоящим переводчиком страницы: он сам срезает эмодзи в начале и «?» в конце.
  const { перевести, загрузитьАнглийский } = await import(pathToFileURL(path.join(КОРЕНЬ, 'i18n.js')).href);
  await загрузитьАнглийский();
  const нет = разделы.flatMap(р => [р.имя, р.зачем]).filter(s => { const p = перевести(s); return p === null || /[а-яё]/i.test(p); });
  проверить('названия и пояснения переведены', нет.length === 0, нет.join(' | '));
  const телефон = ui.slice(ui.indexOf("подгруппа('📱 Телефон'"), ui.indexOf("подгруппа('🧠 Память и сюжет'"));
  const сверху = телефон.slice(0, телефон.indexOf('${раздел('));
  проверить('телефон: сверху только главное', ['hud-enable-phone', 'hud-phone-owner', 'hud-phone-float'].every(id => сверху.includes(id)) && !сверху.includes('hud-phone-hand') && !сверху.includes('phoneAppMessages'));
  проверить('телефон: «Чужая рука» — свой раздел', разделы.some(р => р.имя === '✋ Чужая рука' && р.тело.includes('hud-phone-hand') && !р.тело.includes('hud-user-chat"')));
  // Группа верхнего уровня не показывает больше шести полей россыпью (кроме плиток блоков).
  const россыпь = ['🚀 Быстрый старт', '🎨 Вид и язык', '💰 Дешевле и быстрее', '🐢 Если Таверна тормозит'].map(имя => {
    const с = строки.findIndex(х => х.startsWith("      ${группа('" + имя)), до = строки.findIndex((х, j) => j > с && /^      `, '/.test(х));
    let внутри = '', n = 0;
    for (const х of строки.slice(с + 1, до)) {
      const начало = х.match(/^( *)\$\{(?:раздел|подгруппа)\('/);
      if (!внутри && начало) { внутри = начало[1]; continue; }
      if (внутри) { if (х.startsWith(внутри + '`')) внутри = ''; continue; }
      if (/\$\{галка\(|<label class="hud-set-check/.test(х)) n++;
    }
    return [имя, n];
  });
  проверить('длинные группы: сверху только главное', россыпь.every(([, n]) => n <= 3), JSON.stringify(россыпь));
  // Один и тот же id в двух местах — обработчик найдёт только первое поле.
  const ids = [...ui.slice(0, ui.indexOf('container.appendChild(wrapper)')).matchAll(/(?:\$\{галка\('|\$\{число\('|\bid=")([\w-]+)/g)].map(м => м[1]);
  const дважды = ids.filter((x, i) => ids.indexOf(x) !== i);
  проверить('ни одно поле не задвоено', дважды.length === 0, дважды.join());
  проверить('прежних заголовков-надписей не осталось', !/hud-set-subhead/.test(ui + читать('guide.js') + читать('css/misc.css')));
  проверить('разделы подключены после размеченной панели', /подключитьЛёгкость\(wrapper, основа\);\n\s*подключитьРазделыПанели\(wrapper\);/.test(ui));
}

// --- Видимость, изменённая не нажатием в панели ---
{
  const код = читать('settings-sections.js');
  проверить('поле показали извне — раздел пересчитан, а сам себя не будит', /new MutationObserver/.test(код) && код.includes("attributeFilter: ['hidden']") && код.includes("!з.target.matches('.hud-set-sec, .hud-set-sec-badge')") && код.includes('if (раздел.hidden !== !поля.length)'));
}

// --- Поиск и вид ------------------------------------------------------------------
{
  проверить('поиск по названию раздела показывает его пункты', /разделы\.has\(пункт\.closest\('\.hud-set-sec'\)\)/.test(читать('settings-easy.js')));
  const лёгкость = читать('settings-easy.js');
  проверить('поиск раскрывает и мелкие складки, а потом возвращает как было', лёгкость.includes("for (const д of складки) if (д.querySelector('.hud-set-hit')) д.open = true;") && (лёгкость.match(/\[\.\.\.группы, \.\.\.складки\]\.forEach/g) || []).length === 2);
  проверить('переход показывает и тонкую строку вокруг пункта', лёгкость.includes("т.parentElement?.closest('.hud-set-adv')) т.classList.add('hud-set-reveal')"));
  const каталог = читать('assistant-settings.js');
  проверить('слово словарика остаётся в названии настройки, а само настройкой не считается', каталог.indexOf("'.hud-term').forEach(у => у.replaceWith(у.textContent))") > 0 && каталог.indexOf("у.replaceWith(у.textContent)") < каталог.indexOf('querySelectorAll(ЛИШНЕЕ)') && каталог.includes('.hud-set-q, .hud-term, .hud-shot, [type=hidden]'));
  const css = читать('css/settings-friendly.css');
  проверить('состояние рисует CSS: в поиск и гайд оно не попадает', css.includes('.hud-set-sec-badge::before { content: attr(data-state); }'));
  проверить('строка не ниже 44px — удобно пальцем', /\.hud-set-sec > summary \{[^}]*min-height: 44px/.test(css));
  проверить('фокус с клавиатуры виден на заголовках групп', /\.hud-set-group > summary:focus-visible \{ outline: 2px solid/.test(css));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
