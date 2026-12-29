// tests/size-preview.mjs
//
// Живая миниатюра размеров (size-preview.js) и одна высота у всех вкладок,
// кроме телефона (css/base.css, --hud-tab-full / --hud-tab-min).

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const читать = (f) => fs.readFileSync(path.join(КОРЕНЬ, f), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, провалов = 0;
const проверить = (имя, да, что = '') => { всего++; if (!да) провалов++; console.log((да ? '✓ ' : '✗ ') + имя + (да ? '' : ' — ' + что)); };
const { ЧТО, вГраницах, вывод, разметкаПревью } = await import(pathToFileURL(path.join(КОРЕНЬ, 'size-preview.js')).href);
const J = JSON.stringify;

// Числа миниатюры — те же, что принимают поля панели.
const панель = читать('settings-ui.js');
for (const [имя, ч] of Object.entries(ЧТО)) {
  if (!ч.поле || !ч.от) continue;
  const место = панель.search(new RegExp(`getElementById\\('${ч.поле}'\\)|\\['${ч.поле}', '${ч.ключ}'\\]`));
  const [, от, до] = панель.slice(место).match(/Math\.max\((\d+), ?Math\.min\((\d+), ?v\)\)/) || [];
  проверить(`${имя}: поле «${ч.поле}» есть в панели`, место > 0 && панель.includes(ч.поле));
  проверить(`${имя}: пределы те же, что у поля (${от}–${до})`, +от === ч.от && +до === ч.до, J([ч.от, ч.до]));
  проверить(`${имя}: 0 — стандартная, лишнее приводится к пределам`, вГраницах(0, ч) === 0 && вГраницах('', ч) === 0 && вГраницах(1, ч) === ч.от && вГраницах(99999, ч) === ч.до, J([вГраницах(0, ч), вГраницах(1, ч), вГраницах(99999, ч)]));
}
{
  const о = (высота, окно = 700) => вывод({ высота, экран: 800, окно });
  проверить('выше окна — «много», строк чата рядом нет', о(760).итог === 'много' && о(760).строк === 0, J(о(760)));
  проверить('две трети экрана — «крупно»', о(520).итог === 'крупно', J(о(520)));
  проверить('пол-экрана — «удобно», доля 50%', о(400).итог === 'удобно' && о(400).доля === 50, J(о(400)));
  проверить('четверть — «мало»', о(200).итог === 'мало', J(о(200)));
}
проверить('миниатюра стоит в разделе размеров', /Ширина и высота HUD[\s\S]{0,200}\$\{разметкаПревью\(\)\}/.test(панель) && разметкаПревью().includes('hud-sz'));
проверить('кнопки миниатюры — не настройки: ассистент их не собирает', /closest\('[^']*\.hud-sz'\)/.test(читать('assistant-settings.js')));
проверить('и метка раздела их не считает', /closest\('\.hud-sz'\)/.test(читать('settings-sections.js')));

// Всё, что панель перекрашивает под себя, миниатюра возвращает к цветам чата.
{
  const своё = [...читать('css/settings-friendly.css').matchAll(/#hud-settings-wrapper[^{}]*\{([^}]*)\}/g)].flatMap(м => [...м[1].matchAll(/(?:^|[;\s])(--hud-[a-z-]+)\s*:/g)].map(п => п[1]));
  const возврат = (читать('size-preview.js').match(/СВОИ_У_ПАНЕЛИ = \[([^\]]*)\]/) || [])[1] || '';
  const мимо = [...new Set(своё)].filter(п => !возврат.includes(`'${п}'`));
  проверить(`цвета панели не протекают в миниатюру (${new Set(своё).size})`, своё.length > 0 && !мимо.length, мимо.join(' '));
}

// Ползунок не тормозит: пока тянут, меняются только числа в двух пробных правилах и сам
// текст подписей. Переменная на карточке или innerHTML — полный пересчёт стилей на каждом шаге.
{
  const код = читать('size-preview.js'), кусок = (имя) => (код.match(new RegExp(`\\n  function ${имя}\\([\\s\\S]*?\\n  \\}`)) || [''])[0];
  const шаг = кусок('нарисовать') + кусок('примерка') + кусок('слова') + кусок('линейка');
  проверить('шаг ползунка: ни innerHTML, ни textContent, ни переменных на карточке', ['нарисовать', 'примерка', 'слова', 'линейка'].every(и => кусок(и)) && !/innerHTML|textContent|setProperty|\.style\.transform/.test(шаг));
  проверить('оформление карточки во время примерки не трогаем', /if \(!проба \|\| !одета\) \{ замереть\(карта\); одеть\(дев\); \}/.test(шаг));
  проверить('палец на ползунке: фокус не уходит в поле сообщения', /addEventListener\('focusin', поймать, true\)/.test(код) && /focus\(\{ preventScroll: true \}\)/.test(код) && /removeEventListener\('focusin', поймать, true\)/.test(код));
}
проверить('«Не знает», пазл: картинка сверху, список во всю ширину', /\.hud-vp-puzzle \{ display: grid; grid-template-columns: minmax\(0, 1fr\)/.test(читать('css/views-plus.css')) && /\.hud-vp-puzzle-side \{ justify-self: stretch/.test(читать('css/views-plus.css')));

// Одна высота у вкладок.
const база = читать('css/base.css');
const добор = (база.match(/\.hud-tab-content > :is\(([^)]*)\) \{[^}]*min-height: var\(--hud-tab-min\)/) || [])[1] || '';
const предел = (база.match(/\.hud-tab-content > :is\(([^)]*)\) \{ max-height: var\(--hud-tab-full\)/) || [])[1] || '';
for (const к of ['.hud-world-container', '.hud-dream-container', '.hud-diary-container', '.hud-intercepts-alt', '.hud-kids', '.hud-cask', '.hud-overheard'])
  проверить(`${к}: и не выше общей высоты, и не ниже`, предел.includes(к) && добор.includes(к));
проверить('персонаж и игрок: высоту держит вкладка, список — остаток после шапки', /\.hud-tab-content\[data-who\]\.active \{ display: flex;[^}]*min-height: var\(--hud-tab-min\); max-height: var\(--hud-tab-full\)/.test(база) && /\[data-who\]\.active > \.hud-body \{ flex: 1 1 auto;[^}]*max-height: none/.test(база));
проверить('перехваты своим видом: листается вся вкладка, а не блок в блоке', /hud-tab-content hud-tab-col /.test(читать('render/intercepts.js')) && /\.hud-tab-col\.active \{[^}]*max-height: var\(--hud-tab-full\)[^}]*overflow-y: auto/.test(база));
проверить('темы с пузырями: карточка не распирает сообщение', /:where\(#chat \.mes\.hud-mes\) \{ max-width: 100%/.test(читать('css/wide.css')) && /classList\.add\('hud-mes'\)/.test(читать('phone-width.js')));
проверить('перехваты телефоном — той же высоты', /\.hud-tab-content > \.hud-phone-mockup\.intercept-mode \{[^}]*--hud-tab-min[^}]*--hud-tab-full/.test(база));
проверить('у телефона своя высота: в общий ряд он не попал', !/phone-shell|phone-emulator/.test(добор + предел));

// Подпись фазы луны — посередине плашки: слева диск, справа столько же места.
проверить('луна: колонки по бокам подписи равны', /\.hud-moonchip \{[^}]*grid-template-columns: 30px minmax\(0, auto\) 30px/.test(читать('css/extras.css')) && /\.hud-moonchip-txt \{ text-align: center/.test(читать('css/extras.css')));

// Светлые цвета без светлой темы HUD: страницы настроений остаются тёмными — буквы на них светлые.
проверить('дневник на светлой теме: светлые буквы на ночных страницах', /:root:is\([^)]*hud-scheme-light[^)]*hud-kinds-light\):not\(\.hud-tavern-light,[^)]*\) \.hud-diary-entry\[class\*="hud-diary-mood-"\] \{\s*--hud-text: #ece6ef/.test(база));

// Все подписи миниатюры переведены.
const код = читать('size-preview.js'), анг = читать('i18n-en.js');
const строки = [...код.matchAll(/тэ?\('([^']*[а-яё][^']*)'\)/g)].map(м => м[1])
  .concat([...код.matchAll(/^ {2}(?:много|крупно|мало|удобно): '([^']+)'/gm)].map(м => м[1]), Object.values(ЧТО).map(ч => ч.имя));
const нет = [...new Set(строки)].filter(с => !анг.includes(`\n  ${JSON.stringify(с)}:`));
проверить(`подписи миниатюры переведены (${new Set(строки).size})`, строки.length > 12 && !нет.length, нет.join(' | '));

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
if (провалов) process.exit(1);
