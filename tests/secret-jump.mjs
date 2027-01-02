// «Всплыло в споре»: название секрета ведёт к полной записи, «К спору» — обратно к тому же вопросу.
import fs from 'node:fs';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const читать = (ф) => fs.readFileSync(new URL('../' + ф, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const в = JSON.parse(читать('manifest.json')).version;
const { кликСекрета, записьСекрета, кнопкаПерехода, состояниеПерехода, вернутьПереход } = await import('../secret-jump.js?v=' + в);
const { escapeHtml } = await import('../utils.js?v=' + в);
let всего = 0, плохо = 0;
const проверить = (имя, ок) => { всего++; if (!ок) { плохо++; console.log('✗ ' + имя); } };

// Простые узлы: ровно те вызовы DOM, которыми пользуется переход.
const внутри = (у) => у.дети.flatMap(д => [д, ...внутри(д)]);
const узел = (кл, данные = {}, дети = []) => {
  const у = { кл: new Set(кл.split(' ')), dataset: { ...данные }, дети: [], родитель: null, виден: true, открыт: false, тег: '' };
  у.classList = { add: (к) => у.кл.add(к), remove: (к) => у.кл.delete(к), contains: (к) => у.кл.has(к) };
  const один = (с) => {
    if (с === '[data-bp="me/sec:шифр"] [data-edit-find]') return у.dataset.editFind !== undefined && !!у.родитель?.dataset.bp;
    if (с === '.hud-tab-content.active') return у.кл.has('hud-tab-content');
    if (с === 'details' || с === 'details:not([open])') return у.тег === 'details' && (с === 'details' || !у.open);
    const нет = с.match(/^(\.[\w-]+):not\(\.([\w-]+)\)$/);
    if (нет) return один(нет[1]) && !у.кл.has(нет[2]);
    if (с.startsWith('b:has') || с.includes('>')) return false;
    if (с.startsWith('.')) return у.кл.has(с.slice(1));
    const а = с.match(/^\[data-([\w-]+)\]$/);
    return !!а && у.dataset[а[1].replace(/-(\w)/g, (_, x) => x.toUpperCase())] !== undefined;
  };
  у.matches = (с) => с.split(',').some(x => один(x.trim()));
  у.closest = (с) => { const м = с.match(/:is\((.+)\)/); for (let п = у; п; п = п.родитель) if (п.matches(м ? м[1] : с)) return п; return null; };
  у.querySelectorAll = (с) => внутри(у).filter(д => д.matches(с));
  у.querySelector = (с) => у.querySelectorAll(с)[0] || null;
  у.getClientRects = () => (у.виден ? [1] : []);
  у.hasAttribute = (а) => у.dataset[а.slice(5).replace(/-(\w)/g, (_, x) => x.toUpperCase())] !== undefined;
  у.compareDocumentPosition = () => ниже;
  у.append = (д) => { д.родитель = у; у.дети.push(д); };
  у.before = (д) => { д.родитель = у.родитель; у.родитель.дети.splice(у.родитель.дети.indexOf(у), 0, д); };
  у.remove = () => { if (у.родитель) у.родитель.дети = у.родитель.дети.filter(x => x !== у); у.родитель = null; };
  у.focus = () => { фокус = у; };
  for (const д of дети) у.append(д);
  return у;
};
let фокус = null, ниже = 0;
globalThis.document = { createElement: () => узел('') };
const плашка = (кл, факт, путь) => узел(кл, { editFind: факт }, [узел('hud-sgrid-go', { secGo: факт }), ...(путь ? [узел('', { secEdit: путь })] : [])]);
const запись = (факт) => { const з = узел('hud-secret-details', { editFind: факт }, [узел('hud-secret-head-row')]); з.тег = 'details'; з.open = false; return з; };
const карточка = () => {
  const а1 = плашка('hud-sgrid-raise', 'А', 'А|Марк'), а2 = плашка('hud-sgrid-raise', 'А', 'А|Вера'), нельзя = плашка('hud-sgrid-warn', 'Б');
  const таблица = узел('hud-sgrid', {}, [узел('hud-sgrid-row', { editFind: 'А' })]);
  const ряд = узел('hud-row', { bp: 'me/sec:шифр' }, [запись('Б'), запись(' А ')]);
  const вкладка = узел('hud-tab-content', {}, [узел('hud-sgrid-wrap', {}, [узел('hud-sgrid-title'), нельзя, а1, а2, таблица]), ряд]);
  return { карта: узел('hud-os-card', {}, [вкладка]), вкладка, а1, а2, нельзя, таблица, ряд };
};
const нажать = (у, detail = 1) => { const куда = []; let отменено = false; const взято = кликСекрета({ target: у, detail, preventDefault: () => { отменено = true; } }, (б) => куда.push(б)); return { взято, отменено, куда: куда[0] }; };
const go = (п) => п.querySelector('[data-sec-go]');

{
  const { карта, вкладка, а1, а2, нельзя, таблица, ряд } = карточка(), [зБ, зА] = ряд.дети;
  const х = нажать(go(а2));
  проверить('ведёт к записи в полном списке, пробелы в словах не мешают', х.взято && х.отменено && х.куда === зА);
  проверить('свёрнутый секрет раскрыт', зА.open === true && зБ.open === false);
  const назад = карта.querySelector('[data-sec-back]');
  проверить('кнопка «К спору» — перед текстом секрета: после длинного её не видно', назад && зА.дети.indexOf(назад) === 0 && /К спору/.test(назад.innerHTML));
  const о = нажать(назад);
  проверить('обратно — к тому же вопросу, а не к первому о том же секрете', о.куда === а2);
  проверить('секрет снова закрыт, кнопка убрана', зА.open === false && !карта.querySelector('[data-sec-back]'));
  нажать(go(а1)); нажать(go(нельзя));
  проверить('новый переход: прошлый секрет закрыт, кнопка одна', зА.open === false && зБ.open === true && карта.querySelectorAll('[data-sec-back]').length === 1);
  проверить('из «в сцене — нельзя» подпись своя', /К предупреждению/.test(карта.querySelector('[data-sec-back]').innerHTML));
  проверить('обратно — к предупреждению', нажать(карта.querySelector('[data-sec-back]')).куда === нельзя);
  нажать(go(а2)); а2.remove();
  проверить('на вопрос ответили — к другому вопросу о том же', нажать(карта.querySelector('[data-sec-back]')).куда === а1);
  нажать(go(а1)); а1.remove();
  проверить('вопросов не осталось — к началу таблицы', нажать(карта.querySelector('[data-sec-back]')).куда === вкладка.querySelector('.hud-sgrid-title'));
  ряд.виден = false;
  проверить('списка не видно — строка таблицы', записьСекрета(вкладка, 'А') === таблица.дети[0]);
  таблица.виден = false;
  проверить('показывать негде — записи нет', записьСекрета(вкладка, 'А') === null);
}
{
  const { карта, а1, ряд } = карточка();
  ряд.дети[1].open = true;
  нажать(go(а1), 0);
  проверить('с клавиатуры фокус — на кнопке «наверх»', фокус === карта.querySelector('[data-sec-back]'));
  нажать(фокус, 0);
  проверить('и обратно — на названии', фокус === go(а1));
  проверить('секрет, раскрытый игроком, не закрываем', ряд.дети[1].open === true);
  проверить('чужое нажатие не берём', нажать(ряд).взято === false);
}
{
  // Карточку собрали заново (правка карандашом): кнопка «К спору» остаётся.
  const старая = карточка(); нажать(go(старая.а2));
  const было = состояниеПерехода(старая.карта);
  const новая = карточка(); вернутьПереход(новая.карта, было);
  const назад = новая.карта.querySelector('[data-sec-back]');
  проверить('после перерисовки кнопка на месте, секрет раскрыт', назад && назад.closest('[data-edit-find]') === новая.ряд.дети[1] && новая.ряд.дети[1].open === true);
  проверить('и возвращает к тому же вопросу, закрывая секрет', нажать(назад).куда === новая.а2 && новая.ряд.дети[1].open === false);
  const правленая = карточка(); правленая.ряд.дети[1].dataset.editFind = 'А исправлено';
  правленая.таблица.дети[0].dataset.editFind = 'А исправлено';
  вернутьПереход(правленая.карта, было);
  проверить('поправили слова самого секрета — он узнан по месту', правленая.карта.querySelector('[data-sec-back]')?.dataset.fact === 'А исправлено');
  const другая = карточка(); другая.ряд.дети[0].dataset.editFind = 'В'; другая.ряд.дети[1].dataset.editFind = 'Г'; другая.таблица.дети[0].dataset.editFind = 'Г';
  вернутьПереход(другая.карта, было);
  проверить('секреты другие (свайп) — чужой не раскрываем', !другая.карта.querySelector('[data-sec-back]') && !другая.ряд.дети[1].open);
  проверить('перехода не было — и запоминать нечего', состояниеПерехода(карточка().карта) === null);
  ниже = 4; const сверху = карточка(); нажать(go(сверху.а1)); ниже = 0;
  проверить('секреты прищеплены выше плашек — стрелка «обратно» смотрит вниз', сверху.карта.querySelector('[data-sec-back]').classList.contains('is-down'));
  проверить('и стрелка у названия — вверх', читать('css/secrets-grid.css').includes('[data-bp="me/sec:шифр"] ~ .hud-row .hud-sgrid-go-ico svg { rotate: 180deg; }'));
}
{
  const к = кнопкаПерехода('Книга с "суммами" & <пометками>', 'Книга…', escapeHtml);
  проверить('кавычки и скобки в секрете не ломают кнопку', /data-sec-go="Книга с &quot;суммами&quot; &amp; &lt;пометками&gt;"/.test(к) && к.startsWith('<button type="button"'));
  // Каждый вид секретов метит свою запись: по метке переход её и находит.
  const V = await import('../render/views.js?v=' + в);
  const секрет = [{ fact: 'Ключ "от" подвала', level: 'high', status: 'unknown', knows: [{ name: 'Вера' }], hidden: ['Глеб'] }];
  for (const вид of Object.keys(V.ВИДЫ_БЛОКОВ.find(б => б.ключ === 'secretsView').виды).filter(x => x !== 'list')) {
    проверить('вид «' + вид + '»: у секрета есть метка', V.видСекретов(секрет, вид).includes('data-edit-find="Ключ &quot;от&quot; подвала"'));
  }
  const индекс = читать('index.js');
  проверить('после ответа с клавиатуры фокус — на ответе, а не на названии', индекс.includes("следующий?.querySelector('[data-sec-edit]')"));
  проверить('в режиме карандаша название правится', индекс.includes('button:not([data-sec-go])'));
  проверить('новые слова переведены', ['Показать секрет целиком', 'К спору', 'К предупреждению', 'Вернуться туда, откуда пришли'].every(с => читать('i18n-en.js').includes('"' + с + '":')));
}
console.log(`проверок: ${всего}, провалов: ${плохо}`);
if (плохо) process.exit(1);
