// Колокольчик «Ждёт вашего ответа»: разворачивает ту запись, о которой говорит, и только её.
import fs from 'node:fs';
const читать = (ф) => fs.readFileSync(new URL('../' + ф, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let всего = 0, плохо = 0;
const проверить = (имя, ок) => { всего++; if (!ок) { плохо++; console.log('✗ ' + имя); } };
const события = читать('events.js'), сжатие = читать('css/compact.css'), вид = читать('css/misc.css');
const кусок = (от) => { const i = события.indexOf('\nfunction ' + от + '('); return i < 0 ? '' : события.slice(i, события.indexOf('\n}\n', i) + 2); };
const развернуть = кусок('развернутьДо'), показать = кусок('показатьБлокВопроса'), задать = кусок('задатьСписок');
проверить('переход сперва разворачивает, потом листает', события.indexOf('развернутьДо(блок, вкладка, корень)') > 0 && события.indexOf('развернутьДо(блок, вкладка, корень)') < события.indexOf('показатьБлокВопроса(блок, вкладка, цель)'));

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
const { развернутьДо } = new Function('ужатьСпискиСразу', 'ВНУТРИ', 'спрятатьЛишние', задать + кусок('доиграть') + развернуть + '; return { развернутьДо };')(() => {}, [], () => {});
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
проверить('прошлая рамка гаснет до замера цвета', события.indexOf("('.hud-attn-focus')) погаситьСвет(x);") > 0 && события.indexOf("('.hud-attn-focus')) погаситьСвет(x);") < события.indexOf('const своя = getComputedStyle(блок)'));
// Рамка не моргает: свет загорается один раз, вкладка и раскрытая запись не проявляются с нуля.
const свет = события.slice(события.indexOf('const своя = getComputedStyle(блок)'), события.indexOf('показатьБлокВопроса(блок, вкладка, цель);')), гасим = кусок('погаситьСвет');
проверить('свет рамки не гаснет посередине', /animate\(\[\{ \.\.\.погас, [^}]*\}, \{ \.\.\.горит, offset: \.1 \}, \{ \.\.\.горит, offset: \.7[^}]*\}, погас\]/.test(свет));
проверить('рамку снимаем раньше анимации — без вспышки в конце', /fill: 'forwards'/.test(свет) && /setTimeout\(\(\) => погаситьСвет\(блок\)/.test(свет));
const погасить = (видна) => {
  const порядок = [];
  new Function('доиграть', 'clearTimeout', гасим + '; return погаситьСвет;')(() => порядок.push('переходы'), () => порядок.push('таймер'))({ closest: (с) => (с === '.hud-tab-content.active' && видна ? {} : null), classList: { remove: () => порядок.push('рамка') }, __hudFocusAnim: { cancel: () => порядок.push('свет') } });
  return порядок.join();
};
проверить('гасим по порядку: таймер, рамка, переходы записи, свет', погасить(true) === 'таймер,рамка,переходы,свет');
проверить('запись в скрытой вкладке гасим без доигрывания', погасить(false) === 'таймер,рамка,свет');
// Переход — в самом нажатии: вкладка не показывает сперва свой верх, а потом прыгает.
const клик = события.slice(события.indexOf('// Значок привёл сюда'), события.indexOf("const secretToggle = e.target.closest('[data-secret-toggle]')"));
// Сам ход: подставные вкладка, часы и кВопросу.
const ход1 = (ответ, послеНажатия) => {
  const часы = [], зовы = [], вкладка = { isConnected: true, classList: { contains: () => true } }, parent = { querySelector: () => вкладка };
  new Function('parent', 'target', 'tab', 'CSS', 'clearTimeout', 'setTimeout', 'кВопросу', клик.slice(клик.indexOf('clearTimeout(parent'), клик.indexOf('\n      return;')))(
    parent, { id: 'т' }, { dataset: { hudQuestion: '1' } }, { escape: x => x }, () => {}, (ф) => часы.push(ф), (...а) => { зовы.push(а[1]); return ответ; });
  const сразу = зовы.length;
  послеНажатия?.();
  часы.forEach(ф => ф());
  return [сразу, зовы.length].join();
};
const есть = () => ({ запись: { isConnected: true }, игрок: { aborted: false } });
проверить('к вопросу — в самом нажатии, один раз', ход1(есть()) === '1,1');
проверить('вопрос дорисовали позже — второй заход', ход1(null) === '1,2');
let о = есть();
проверить('вкладку пересобрали — второй заход', ход1(о, () => { о.запись.isConnected = false; }) === '1,2');
о = есть();
проверить('игрок сразу ответил — к следующему не уносит', ход1(о, () => { о.запись.isConnected = false; о.игрок.aborted = true; }) === '1,1');
проверить('после перехода карточку в памяти не держим', /if \(прошлыйПереход === игрок\) прошлыйПереход = null;/.test(показать));
// Свёрнутая карточка: раскрытие доигрываем до замеров, рост ленты без сдвига самой записи тоже ставит её в кадр.
const вопрос = кусок('показатьЗапись');
проверить('раскрытие карточки доводим до конца раньше, чем меряем', вопрос.indexOf('корень.getAnimations') > 0 && вопрос.indexOf('корень.getAnimations') < вопрос.indexOf('развернутьДо('));
{
  let внизу = 100, высота = 500, центр = 0; const кадры = [];
  const чат = { id: 'chat', matches: () => false, get scrollHeight() { return высота; }, clientHeight: 400, scrollTop: 0, getBoundingClientRect: () => ({ top: 0, bottom: 400 }) };
  const блок = { parentElement: чат, isConnected: true, closest: () => null, getBoundingClientRect: () => ({ top: внизу, bottom: внизу + 50 }) };
  const вк = { classList: { contains: () => true }, closest: () => null, children: [], contains: () => false };
  new Function('виденЦеликом', 'вКадр', 'document', 'getComputedStyle', 'requestAnimationFrame', 'performance', 'ResizeObserver', 'let прошлыйПереход = null;' + показать + '; return показатьБлокВопроса;')(
    () => false, () => { центр++; }, { addEventListener() {}, body: {} }, () => ({ overflowY: 'auto' }), (ф) => кадры.push(ф), { now: () => 0 }, undefined)(блок, вк);
  const сразу = центр; кадры.shift()(); const спокойно = центр; высота = 900; кадры.shift()();
  проверить('лента подросла — запись ставим в кадр сразу', спокойно === сразу && центр > спокойно);
}
проверить('колокольчик не запускает замер всей карточки', /if \(т && !e\.target\.closest\('\.hud-os-attn'\)\) ужатьПозже\(80, гдеРаскрыли\(т\)\);/.test(события));
проверить('открытую вкладку не закрываем и не открываем заново', /if \(c\.id !== tab\.dataset\.target\) c\.classList\.toggle\('active', false\)/.test(события));
проверить('новый переход гасит удержание прежнего', /прошлыйПереход\?\.abort\(\);/.test(показать) && /const игрок = прошлыйПереход = new AbortController\(\)/.test(показать));
const где = new Function('return ' + события.match(/const гдеРаскрыли = ([^\n]+);\n/)[1])();
const вк = { имя: 'вкладка' }, кар = { имя: 'карточка' }, у = (ярлык, внутри) => ({ matches: () => ярлык, closest: (с) => (с === '.hud-tab-content' ? (внутри ? вк : null) : кар) });
проверить('раскрыли внутри вкладки — меряем только её', где(у(false, true)) === вк && где(у(false, false)) === кар && где(у(true, false)).matches());
проверить('своя тень записи остаётся под светом', свет.indexOf('const своя') < свет.indexOf("classList.add('hud-attn-focus')") && /своя \+ ', ' \+ вид\.boxShadow/.test(свет) && /погас = \{[^}]*boxShadow: своя/.test(свет));
проверить('по колокольчику вкладка не проявляется с нуля', /dataset\.hudQuestion !== undefined\) \{ телоВкладок\?\.__hudAnim\?\.cancel\(\); доиграть\(target\); \}\n\s*else if [^\n]*плавнаяСменаВкладки/.test(события));
const доиграны = [], ход = (о) => ({ ...о, finish() { доиграны.push(о.имя); } });
new Function(кусок('доиграть') + '; return доиграть;')()({ getAnimations: () => [ход({ имя: 'раскрытие', transitionProperty: 'opacity' }), ход({ имя: 'проявление', animationName: 'hud-smooth-in' }), ход({ имя: 'украшение', animationName: 'hud-bell-swing' }), ход({ имя: 'свет' })] });
проверить('доигрываем только раскрытие, украшения и свет не трогаем', доиграны.join() === 'раскрытие,проявление');
проверить('колокольчик и плашка в покое стоят', (вид.match(/hud-(?:bell-swing|bell-tongue|attn-glow) 2\.\ds ease-in-out infinite; animation-play-state: paused/g) || []).length === 3 && /hud-clash-one 1\.9s ease-in-out infinite; animation-play-state: paused/.test(плашка));
console.log(`проверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
