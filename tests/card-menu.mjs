// Меню «⋯» в шапке карточки (card-menu.js): что остаётся на виду, что в меню, кого оно нажимает.
import fs from 'node:fs';
const читать = (ф) => fs.readFileSync(new URL('../' + ф, import.meta.url), 'utf8');
let всего = 0, плохо = 0;
const проверить = (имя, да) => { всего++; if (!да) { плохо++; console.log('✗ ' + имя); } };

const меню = читать('card-menu.js'), стили = читать('css/card-menu.css'), и = читать('index.js');
const шапка = и.slice(и.indexOf('<div class="hud-os-topbar-right">'), и.indexOf('<div class="hud-os-wrapper"><i'));
проверить('шапка нашлась', шапка.length > 500);

// Каждая кнопка шапки либо на виду, либо в меню: новая не потеряется молча.
const НА_ВИДУ = ['hud-budget-chip', 'hud-cm-btn', 'hud-toggle-indicator'];
const вШапке = [...шапка.matchAll(/<span class="(hud-[\w-]+)"/g)].map(m => m[1]);
const вМеню = [...меню.matchAll(/где: '\.(hud-[\w-]+)'/g)].map(m => m[1]);
for (const к of вШапке) проверить('кнопка на виду или в меню: ' + к, НА_ВИДУ.includes(к) !== вМеню.includes(к));
for (const к of ['hud-regen-btn', 'hud-edit-btn', 'hud-ask-btn', 'hud-versions-btn', 'hud-bp-open', 'hud-help-btn']) {
  проверить('есть в меню: ' + к, вМеню.includes(к));
  проверить('в шапке спрятана: ' + к, new RegExp('\\.' + к + '\\b').test(стили.slice(0, стили.indexOf('{ display: none; }'))));
}
for (const к of ['hud-os-attn', 'hud-dispute-btn', 'hud-budget-chip']) проверить('остаётся на виду: ' + к, !вМеню.includes(к) && !стили.includes('.' + к));
проверить('пока HUD создаётся, 🔄 видна — ею отменяют', /\.hud-regen-btn:not\(\.hud-spinning\)/.test(стили));
проверить('в режиме правки ✎ виден — им заканчивают', /\.hud-os-card:not\(\.hud-edit-mode\) > \.hud-os-topbar \.hud-os-topbar-right > \.hud-edit-btn/.test(стили));

// Меню открыто, а создание HUD за это время кончилось или началось: нажатие устарело.
проверить('устаревший пункт ничего не запускает', /!!о\.вкл\(цель\) !== п\.classList\.contains\('is-on'\)/.test(меню) && меню.includes('if (!устарел) цель?.click();'));
проверить('кнопка пропала без прокрутки — меню закрывается', меню.includes('setInterval(поставить') && меню.includes('clearInterval(часы)'));
{
  // Карточку перерисовали во время создания: у новой кнопки те же звёзды, потом — прежний вид.
  const тело = и.split('function bindHudRegenButton(кнопка) {')[1].split('\n  }\n')[0];
  const кнопка = (кл) => { const к = new Set(кл); return { classList: { contains: x => к.has(x), add: x => к.add(x), remove: x => к.delete(x) }, dataset: {}, innerHTML: '↻', title: 'обычная', closest: () => ({ getAttribute: () => '3' }) }; };
  const вид = { телефон: false, создание: false, html: '★', title: 'создаётся', начато: '5' }, идут = new Map([['ч|3', { вид }]]);
  const ожить = new Function('генерацииHUD', 'ключГенерацииHUD', 'кнопка', тело);
  const а = кнопка(['hud-regen-btn']), б = кнопка(['hud-regen-btn', 'hud-phone-regen']), в = кнопка(['hud-regen-btn']);
  ожить(идут, id => 'ч|' + id, а); ожить(идут, id => 'ч|' + id, б); ожить(new Map(), id => 'ч|' + id, в); ожить(идут, id => 'ч|' + id, null);
  проверить('перерисовка во время создания: звёзды на новой кнопке', а.classList.contains('hud-spinning') && а.innerHTML === '★' && а.dataset.hudStartedAt === '5' && а.__доСоздания.html === '↻');
  проверить('кнопка телефона и чужие карточки не крутятся', !б.classList.contains('hud-spinning') && !в.classList.contains('hud-spinning'));
  const р = читать('regen.js');
  проверить('после создания кнопка прежняя', р.includes('было.ключ !== ключГенерации') && р.includes('к.innerHTML = было.html'));
}

// Полосы под вкладками больше нет: она закрывала карточку на телефоне.
проверить('полосы внизу карточки нет', !/hud-help-line/.test(и + читать('css/misc.css') + читать('css/block-pins.css')));
проверить('стили меню подключены в обоих списках', /\['card-menu'\]/.test(читать('css-loader.js')) && /card-menu\.css/.test(читать('css/all.css')));
проверить('«⋯» закрыта для образцов и не сворачивает карточку', /e\.preventDefault\(\);\s+if \(к\.closest\('\.hud-theme-preview, \.hud-custom-preview-body'\)\) return;/.test(меню));
проверить('чат сменили — меню чужое сообщение не трогает', /чатСейчас\(\)\[id\] !== сообщение/.test(меню));
проверить('список версий встаёт у «⋯»', /кнопка\.offsetWidth \? кнопка : место\.querySelector\('\.hud-cm-btn'\)/.test(и));

// Давний ход лежит полосой: раскрытие подменяет карточку, поэтому правка и «Порядок плашек» раскрывают первыми.
const пр = и.slice(и.indexOf("const вкл = !карта.classList.contains('hud-edit-mode')")), пл = читать('block-pins-ui.js').split('function панельКарточки')[1];
проверить('правка: сперва раскрыть, потом режим', пр.indexOf('раскрыть.click()') > 0 && пр.indexOf('раскрыть.click()') < пр.indexOf("classList.toggle('hud-edit-mode'"));
проверить('порядок плашек: сперва раскрыть, потом окно', пл.indexOf('раскрыть.click()') < пл.indexOf("querySelectorAll('.hud-bp-open')"));

const { СЛОВАРЬ_EN } = await import('../i18n-en.js');
for (const [, имя] of меню.matchAll(/(?:имя|идёт): '([^']+)'/g)) проверить('по-английски: ' + имя, !!СЛОВАРЬ_EN[имя]);

console.log(`\nпроверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
