// Стекло («Кастомизация» → «Стекло»): пять видов отличаются друг от друга,
// плашки их берут, а обои видны сквозь карточку. Раньше настройка меняла
// переменные, которые почти никто не читал, и выглядела нерабочей.
import { readFileSync, readdirSync } from 'node:fs';

const корень = new URL('../css/', import.meta.url);
const читать = (имя) => readFileSync(new URL(имя, корень), 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
let всего = 0, провалов = 0;
const проверить = (что, условие) => { всего++; if (!условие) { провалов++; console.log('✗ ' + что); } };

const темы = читать('themes.css');
const ВИДЫ = ['frosted', 'clear', 'tinted', 'liquid', 'iridescent'];
const тело = (селектор) => { const н = темы.indexOf('\n' + селектор + ' {'); return н < 0 ? '' : темы.slice(н, темы.indexOf('\n}', н)); };
const значение = (блок, имя) => (блок.match(new RegExp(`${имя}:\\s*([^;]+);`)) || [])[1] || '';

for (const имя of ['--glass-sheen', '--glass-plate', '--glass-chip', '--glass-card']) {
  проверить(`${имя}: запасное значение на :root`, new RegExp(`\\n:root \\{[^}]*${имя}:`).test(темы));
  const значения = ВИДЫ.map(в => значение(тело('.hud-glass-' + в), имя));
  проверить(`${имя}: задано у всех пяти стёкол`, значения.every(Boolean));
  проверить(`${имя}: у пяти стёкол пять разных значений`, new Set(значения).size === 5);
}
for (const в of ВИДЫ) проверить(`${в}: есть вариант для светлой карточки`, !!значение(тело(':root.hud-scheme-light.hud-glass-' + в), '--glass-sheen'));

// Обои сквозь карточку: у чата снят нулевой фильтр, и только нулевой.
проверить('нулевое размытие чата снимается', /@container style\(--blurStrength: 0\) \{\s*#chat \{[^}]*backdrop-filter: none/.test(темы));
проверить('без условия фильтр чата не трогаем', !/#chat \{[^}]*backdrop-filter/.test(темы.replace(/@container style\(--blurStrength: 0\) \{[\s\S]*?\n\}/, '')));

// Тень карточки — свечение и дымка темы: стекло её не подменяет.
const все = [...readdirSync(корень), ...readdirSync(new URL('themes/', корень)).map(и => 'themes/' + и)].filter(и => и.endsWith('.css')).map(и => [и, читать(и)]);
for (const [имя, текст] of все) {
  проверить(`${имя}: стекло не подменяет тень карточки`, !/\.hud-glass-[a-z]+ \.hud-os-card \{[^}]*box-shadow/.test(текст));
  // Класс стекла стоит на самом <html>: «html .hud-glass-…» не сработает никогда.
  проверить(`${имя}: класс стекла не ищут внутри html`, !/html\s+\.hud-glass-/.test(текст));
}

// Плашки берут стекло слоем фона.
const ПЛАШКИ = [
  ['base.css', /\.hud-row \{[^}]*background: var\(--glass-sheen/], ['base.css', /\.hud-key-block \{ background: var\(--glass-sheen/],
  ['views.css', /--v-surf: var\(--glass-sheen/], ['themes/light.css', /--v-surf: var\(--glass-sheen/],
  ['themes/light.css', /\.hud-world-section, [^{]*\.hud-route-map \{ background: var\(--glass-sheen\), var\(--lt-paper\)/],
  ['extras.css', /hud-skin-moonglass[^{]*\{[^}]*var\(--glass-sheen\)/], ['extras.css', /hud-skin-glass[^{]*\{[^}]*var\(--glass-sheen\)/],
  ['extras.css', /hud-skin-evidence[^{]*\{[^}]*var\(--glass-sheen\)/], ['deco.css', /hud-skin-notebook[^{]*\{[^}]*var\(--glass-sheen\)/],
  ['misc.css', /\.hud-row\.nsfw \{[^}]*var\(--glass-sheen\)/], ['misc.css', /\.hud-row\.nsfw\.is-scene-after \{[^}]*var\(--glass-sheen\)/],
  ['family.css', /\.hud-kid-card \{[^}]*var\(--glass-sheen/], ['extras.css', /\.hud-pet2 \{[^}]*var\(--glass-sheen/],
  ['misc.css', /\.hud-state-plaque \{[^}]*var\(--glass-sheen\)/], ['misc.css', /\.hud-state-plaque\.is-preg \{[^}]*var\(--glass-sheen\)/],
  ['misc.css', /\.hud-state-plaque\.is-neglect \{[^}]*var\(--glass-sheen\)/], ['misc.css', /\.hud-state-plaque\.is-loss \{[^}]*var\(--glass-sheen\)/],
  ['misc.css', /\.hud-world-section-ads \{ background: var\(--glass-sheen\)/], ['views-plus.css', /\.hud-vp-path \{[^}]*var\(--glass-sheen/],
  ['views-plus.css', /\.hud-vp-moon \{[^}]*var\(--glass-sheen/], ['base.css', /\.hud-rel-shell \{[^}]*var\(--glass-sheen\)/],
  ['base.css', /\.hud-route-map \{\s*background: var\(--glass-sheen\)/],
  // Плашки, тёмные и на светлой теме: блик там приглушён, иначе светлые подписи тонули.
  ['themes.css', /hud-scheme-light\.hud-glass-frosted :is\(\.hud-rel-shell, \.hud-v-expo\.is-mask, \.hud-f-exp\.is-split \.real, \.ed-cipher, \.ed-tavern, \.ed-booth \.lower, \.ed-spy \.cover\) \{\s*--glass-sheen/], ['themes.css', /hud-scheme-light\.hud-glass-liquid :is\(\.hud-rel-shell, \.hud-v-expo\.is-mask, \.hud-f-exp\.is-split \.real, \.ed-cipher, \.ed-tavern, \.ed-booth \.lower, \.ed-spy \.cover\) \{\s*--glass-sheen/],
  ['medieval-views.css', /\.hud-mv \.m-sheet \{[^}]*var\(--glass-sheen/], ['medieval-views.css', /\.hud-mv \.arc-sheet \{[^}]*var\(--glass-sheen/],
  ['world-life-views.css', /\.hud-mv \.wl-sheet \{[^}]*var\(--glass-sheen/], ['era-medieval.css', /\.hud-cask-views \{[^}]*var\(--glass-sheen/],
  ...['c-menologion', 'c-parish-calendar', 'c-lunar-wheel', 'c-stitched-notebook', 'c-candle-note', 'c-folded-letters', 'c-mail-chest', 'c-sealed-charter', 'c-town-register', 'c-rolled-doc', 'c-herbarium', 'c-tied-tags', 'c-memory-locket', 'm-city', 'm-comments', 'm-meanwhile', 'tavern-board', 'arc-roots']
    .map(к => ['medieval-views.css', new RegExp('\\.hud-mv \\.' + к + ' \\{[^}]*var\\(--glass-sheen')]),
];
// Старинные листы на светлой теме — светлое стекло с тёмными буквами: в списке «остаются тёмными» их нет.
const остаютсяТёмными = [...темы.replace(/:where\([^()]*\)(?=:is\()/g, '').matchAll(/hud-scheme-light\.hud-glass-(?:frosted|liquid) :is\(([^{]*)\) \{/g)].map(м => м[1]);
проверить('светлая тема: список тёмных плашек найден', остаютсяТёмными.length >= 2);
проверить('светлая тема: старинные листы не остаются тёмными', !остаютсяТёмными.some(с => /\.hud-mv/.test(с)));
проверить('светлая тема: у листов своё светлое стекло и тёмные чернила', /:root:is\(\.hud-scheme-light, \.hud-kinds-light\) \.hud-mv[^{]*\{[^}]*--hud-text-on-dark: var\(--mv-lite-ink\)/.test(читать('medieval-views.css')));
// Тон «Тонированного» виден и при почти чёрном, и при почти белом акценте.
проверить('тонированное: светлота тона держится в середине', /--glass-sheen: linear-gradient\([^;]*clamp\(\.\d+, l, \.5\)/.test(темы));
for (const [имя, правило] of ПЛАШКИ) проверить(`${имя}: плашка берёт стекло (${String(правило).slice(1, 40)}…)`, правило.test(читать(имя).replace(/:where\([^()]*\)(?=:is\()/g, '')));

console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
