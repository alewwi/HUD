// Колокольчик «Ждёт вашего ответа»: разворачивает ту запись, о которой говорит, и только её.
import fs from 'node:fs';
const читать = (ф) => fs.readFileSync(new URL('../' + ф, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, плохо = 0;
const проверить = (имя, ок) => { всего++; if (!ок) { плохо++; console.log('✗ ' + имя); } };
const события = читать('events.js'), сжатие = читать('css/compact.css'), вид = читать('css/misc.css');
const кусок = (от) => { const i = события.indexOf('\nfunction ' + от + '('); return i < 0 ? '' : события.slice(i, события.indexOf('\n}\n', i) + 2); };
const развернуть = кусок('развернутьДо'), показать = кусок('показатьБлокВопроса'), задать = кусок('задатьСписок');
проверить('переход сперва разворачивает, потом листает', события.indexOf('развернутьДо(блок, вкладка, parent)') > 0 && события.indexOf('развернутьДо(блок, вкладка, parent)') < события.indexOf('показатьБлокВопроса(блок, вкладка, цель)'));

// Сам разворот — на простых узлах: список прячет запись, рядом кнопка «Ещё».
const узел = (классы, поля = {}) => {
  const к = new Set(классы.split(' ').filter(Boolean));
  const у = { dataset: {}, style: { maxHeight: '', getPropertyValue: () => '10px' }, scrollTop: 0, parentElement: null, атр: {}, дети: [],
    classList: { contains: x => к.has(x), add: x => к.add(x), remove: (...x) => x.forEach(y => к.delete(y)), toggle: (x, да) => (да ?? !к.has(x)) ? (к.add(x), true) : (к.delete(x), false) },
    setAttribute(а, б) { у.атр[а] = б; }, contains: (x) => { for (; x; x = x.parentElement) if (x === у) return true; return false; }, querySelectorAll: () => [], closest: () => null, querySelector: () => null,
    matches: (с) => с === '.hud-cap-more' ? к.has('hud-cap-more') : с === '.is-capped.is-cap-more:not(.is-cap-open)' ? к.has('is-capped') && к.has('is-cap-more') && !к.has('is-cap-open') : false, ...поля };
  return у;
};
const списокС = (низЗаписи, доп = '') => {
  const список = узел('is-capped is-cap-more' + доп, { getBoundingClientRect: () => ({ bottom: 200 }) }), кнопка = узел('hud-cap-more'), запись = узел('', { getBoundingClientRect: () => ({ bottom: низЗаписи }) });
  список.dataset.capH = '180px'; список.nextElementSibling = кнопка; запись.parentElement = список; return { список, кнопка, запись };
};
const { развернутьДо } = new Function('ужатьСпискиСразу', 'ВНУТРИ', 'спрятатьЛишние', задать + развернуть + '; return { развернутьДо };')(() => {}, [], () => {});
const вкладка = узел(''), корень = { querySelectorAll: () => [] };
const дальний = списокС(640), видный = списокС(150), игрока = списокС(640, ' is-cap-open');
for (const с of [дальний, видный, игрока]) с.список.parentElement = вкладка;
развернутьДо(дальний.запись, вкладка, корень);
проверить('спрятанная запись: список развёрнут, кнопка об этом знает', дальний.список.classList.contains('is-cap-open') && дальний.список.style.maxHeight === 'none' && дальний.кнопка.атр['aria-expanded'] === 'true' && дальний.список.dataset.bell === '1');
развернутьДо(видный.запись, вкладка, { querySelectorAll: () => [дальний.список] });
проверить('запись среди первых трёх: список не тронут', !видный.список.classList.contains('is-cap-open') && !видный.список.dataset.bell);
проверить('прошлый список свернулся обратно', !дальний.список.classList.contains('is-cap-open') && дальний.список.style.maxHeight === '180px' && !('bell' in дальний.список.dataset) && дальний.кнопка.атр['aria-expanded'] === 'false');
развернутьДо(игрока.запись, вкладка, корень);
проверить('развёрнутое игроком своим не считаем', игрока.список.classList.contains('is-cap-open') && !игрока.список.dataset.bell);

проверить('нажатие «Ещё» забирает список себе', (события.match(/delete (?:с|список)\.dataset\.bell;/g) || []).length >= 3);
проверить('лента вбок доезжает до записи', /is-capped-x/.test(показать) && /scrollLeft/.test(показать));
проверить('игрок листает сам — не мешаем', /'touchstart'/.test(показать) && /aborted/.test(показать));
проверить('рамка вокруг всей записи доверия и приглашения', /цель\.closest\('\.hud-zone, \.hud-v-trust > \.hud-v-card, \.hud-tst-row, \.hud-invite, \.hud-vp-engr, \.hud-vp-seal, \.hud-vp-plane/.test(события));
проверить('лента не шире своей строки', /\.is-capped-x \{[^}]*max-width: 100%;/.test(сжатие));
проверить('в списке рамка внутрь', /:is\(\.is-capped, \.is-capped-x, \.hud-tst-list\) (?:\.hud-attn-focus)+ \{[^}]*outline-offset: -2px/.test(вид));
// Ответ на «всплыло в споре» не двигает экран.
const главный = читать('index.js'), сетка = читать('render/secrets-grid.js'), плашка = читать('css/secrets-grid.css');
const ответ = главный.slice(главный.indexOf("closest('[data-sec-edit]')"), главный.indexOf('// Флешбэк вручную'));
проверить('место запоминаем до записи ответа', ответ.indexOf('запомнитьМестоСекрета(кн)') > 0 && ответ.indexOf('запомнитьМестоСекрета(кн)') < ответ.indexOf('правитьСнимок('));
проверить('после ответа — обратно на место, и при полной перерисовке тоже', (ответ.match(/наМесто\(\)/g) || []).length >= 3 && /aborted/.test(ответ));
проверить('списки пересобранной сетки свёрнуты', /обновитьСеткиСекретов\(document, свернутьКакБыло\)/.test(ответ) && /вернутьРаскрытыеСписки\(card, раскрыты, новая\)/.test(главный));
проверить('сетку на странице не забываем', /!живые\.has\(к\)/.test(сетка));
проверить('видимый вопрос не двигаем', /if \(виденЦеликом\(блок\)/.test(показать));
проверить('прошлая рамка гаснет до замера цвета', события.indexOf('__hudFocusAnim?.cancel()') < события.indexOf('getComputedStyle(блок), горит'));
проверить('колокольчик и плашка в покое стоят', (вид.match(/hud-(?:bell-swing|bell-tongue|attn-glow) 2\.\ds ease-in-out infinite; animation-play-state: paused/g) || []).length === 3 && /hud-clash-one 1\.9s ease-in-out infinite; animation-play-state: paused/.test(плашка));
console.log(`проверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
