// hud-manager/tests/family-figurative.mjs
//
// Генеалогическое дерево: образное родство не встаёт в него кровным.
// «Gang brother», «brothers-in-arms», «blood brother», «Brother Anselm»,
// «father figure» — не родня. Приёмные (foster, adopted, опекун, воспитанник) —
// семья, но не кровь: связь в дереве пунктирная, подпись «foster father →
// foster son», приёмный родитель не расходится на родных братьев ребёнка, а
// фамилия приёмного ребёнка не попадает в шапку чужой ветки.
// node tests/family-figurative.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, set textContent(x) { t = String(x); }, get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, querySelector: () => null, querySelectorAll: () => [] }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null };
globalThis.SillyTavern = { getContext: () => ({ chat: [] }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const { buildFamilyTree, родствоИз } = await import('file:///' + path.join(КОРЕНЬ, 'render/family-tree.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно) => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно === undefined ? '' : '— ' + подробно); } else console.log('✓', что); };
const js = (x) => JSON.stringify(x);
const ветки = (д) => [...д.svg.matchAll(/class="hud-fam-branch"[^>]*>([^<]*)</g)].map(m => m[1]);
const пилюли = (д) => [...д.svg.matchAll(/class="hud-fam-kin"><rect[^>]*\/><text[^>]*>([^<]*)</g)].map(m => m[1].replace(/&gt;/g, '>'));
const вДереве = (д, id) => !!(д && д.positions[id]);
const родителиРебёнка = (д, id) => д.данные.семьи.filter(с => с.дети.some(x => x.id === id)).flatMap(с => с.родители);

// --- 1. Образное родство — не родство ----------------------------------------------
{
  const не = [
    'gang brother', 'gang sister', 'my gang brother, loyal to a fault', 'Gang brother', 'gang-brother', 'club brother', 'crew sister', 'band brother',
    'posse brother', 'outlaw brother', 'mob sister', 'guild brother', 'order sister', 'team sister', 'squad brother', 'war brother', 'battle sister',
    'arms brother', 'brothers-in-arms', 'brother-in-arms', 'brother in arms', 'sworn brother', 'oath sister', 'blood brother', 'blood-brother',
    'older blood brother and best friend', 'blood sister', 'soul sister', 'spiritual father', 'honorary aunt', 'surrogate father', 'chosen brother',
    'found family sister', 'chosen family brother', 'street brother', 'church sister', 'fellow brother',
    // Сан и обращение с именем.
    'Brother Anselm', 'Sister Agnes', 'Father Ambrose', 'Mother Superior', 'Father Figure',
    // «Как отец» — не отец.
    'father figure', 'father-figure', 'like a father', 'like a brother to him', 'like a sister', 'like a son', 'as a son', 'treats her as a daughter',
    'mother figure', 'parental figure', 'big brother figure', 'mentor, father figure', 'leader and father figure', 'the son he never had',
    // Русские обороты.
    'брат по клану', 'брат по братве', 'сестра по группировке', 'брат по общине', 'брат по монастырю', 'сестра по лагерю', 'брат по улице',
    'брат по оружию', 'брат (по клану)', 'названый брат', 'названая сестра', 'мой названый брат', 'побратим', 'посестрима',
  ];
  for (const s of не) проверить(`«${s}» — не родство`, родствоИз(s) === null, js(родствоИз(s)));
}

// --- 2. Обычное родство не сломано --------------------------------------------------
{
  const да = [
    ['brother', 'sibling'], ['older sister', 'sibling'], ['half-brother', 'sibling'], ['half brother', 'sibling'], ['half sister', 'sibling'],
    ['stepbrother', 'sibling'], ['step-brother', 'sibling'], ['step brother', 'sibling'], ['father', 'parent'], ['step-father', 'parent'],
    ['step father', 'parent'], ['stepmother', 'parent'], ['mother-in-law', 'parentInLaw'], ['uncle', 'uncle'], ['aunt', 'uncle'],
    // Квалификатор отдельно от родства — родство остаётся.
    ['brother, gang member', 'sibling'], ['brother and gang member', 'sibling'], ['sister, rides with the gang', 'sibling'],
    ['brother by blood', 'sibling'], ['father and mentor', 'parent'], ['son, outlaw', 'child'],
    ['брат', 'sibling'], ['сестра', 'sibling'], ['отец', 'parent'], ['сводный брат', 'sibling'], ['двоюродная сестра', 'cousin'],
    ['старшая сестра, строгая', 'sibling'], ['брат, член банды', 'sibling'],
  ];
  for (const [s, тип] of да) проверить(`«${s}» — родство (${тип})`, (родствоИз(s) || {}).тип === тип && !(родствоИз(s) || {}).приёмный, js(родствоИз(s)));
  // «Сводный» сохраняет слово: отчиму — пасынок.
  проверить('«step father» — слово целиком', (родствоИз('step father') || {}).слово === 'step father');
  проверить('«step-brother» — слово целиком', (родствоИз('step-brother') || {}).слово === 'step-brother');
}

// --- 3. Приёмные: семья, но не кровь ------------------------------------------------
{
  const приёмные = [
    ['foster son and trusted partner', 'child'], ['foster son', 'child'], ['his foster daughter', 'child'], ['adopted son', 'child'],
    ['adopted daughter', 'child'], ['foster kid', 'child'], ['foster father', 'parent'], ['foster mother', 'parent'], ['adoptive father and mentor', 'parent'],
    ['adoptive mother', 'parent'], ['foster brother', 'sibling'], ['adopted sister', 'sibling'],
    ['приёмный сын', 'child'], ['приемная дочь', 'child'], ['приёмный отец', 'parent'], ['приёмная мать', 'parent'], ['опекун', 'parent'],
    ['опекунша', 'parent'], ['воспитанник', 'child'], ['воспитанница', 'child'], ['приёмный брат', 'sibling'],
  ];
  for (const [s, тип] of приёмные) проверить(`«${s}» — приёмное (${тип})`, (родствоИз(s) || {}).тип === тип && (родствоИз(s) || {}).приёмный === true, js(родствоИз(s)));
}

// --- 4. Банда: образные братья не в дереве, приёмный отец — пунктиром -----------------
{
  const люди = [
    { id: 'jory', name: 'Jory Fennick', isUser: true },
    { id: 'anselm', name: 'Anselm Ashby', isPrimary: true },
    { id: 'corin', name: 'Corin Kettle' },
    { id: 'edric', name: 'Edric Brindle' },
    { id: 'aldo', name: 'Aldo Ashby' },
  ];
  const связи = [
    { from: 'jory', to: 'anselm', label: 'gang brother, would die for him' },
    { from: 'anselm', to: 'jory', label: 'brother-in-arms' },
    { from: 'corin', to: 'anselm', label: 'foster son and trusted partner' },
    { from: 'edric', to: 'jory', label: 'surrogate son, the best of them' },
    { from: 'jory', to: 'edric', label: 'father figure and leader' },
    { from: 'anselm', to: 'edric', label: 'like a father' },
    { from: 'anselm', to: 'aldo', label: 'younger brother' },
  ];
  const д = buildFamilyTree(люди, связи, 'gang');
  проверить('банда: дерево есть (приёмный отец и родной брат)', !!д && вДереве(д, 'corin') && вДереве(д, 'anselm') && вДереве(д, 'aldo'));
  проверить('банда: «gang brother» не в дереве', !вДереве(д, 'jory'), js(д && д.positions));
  проверить('банда: «father figure» не в дереве', !вДереве(д, 'edric'));
  проверить('банда: приёмный отец — родитель приёмного сына', js(родителиРебёнка(д, 'anselm')) === js(['corin']), js(д.данные.семьи));
  проверить('банда: приёмный отец не расходится на родного брата', !родителиРебёнка(д, 'aldo').includes('corin'), js(д.данные.семьи));
  проверить('банда: связь приёмного — пунктиром (is-foster)', /class="hud-fam-link is-foster"/.test(д.svg));
  проверить('банда: родной брат приёмного сына — на общей шине братьев', д.данные.семьи.some(с => !с.родители.length && с.дети.some(x => x.id === 'anselm') && с.дети.some(x => x.id === 'aldo')), js(д.данные.семьи));
  проверить('банда: подписи не накладываются (у приёмного сына одна)', пилюли(д).filter(п => /foster son$/.test(п)).length === 1 && пилюли(д).length === 2, js(пилюли(д)));
  // Пол приёмного отца ниоткуда не известен — нейтрально, но по-английски, как запись.
  проверить('банда: подпись «foster parent → foster son»', пилюли(д).includes('foster parent → foster son'), js(пилюли(д)));
  const сОтветом = buildFamilyTree(люди, [...связи, { from: 'anselm', to: 'corin', label: 'foster father, the old man' }], 'gang2');
  проверить('банда: записан «foster father» — «foster father → foster son»', пилюли(сОтветом).includes('foster father → foster son'), js(пилюли(сОтветом)));
  проверить('банда: в данных ребёнок помечен приёмным', д.данные.семьи.some(с => с.дети.some(x => x.id === 'anselm' && x.приёмный)));
  // Шапка: Сэм и Маркус — родные (Хейлы), Уорд — приёмный отец; оба дома в одной ветке.
  проверить('банда: шапка ветки — без лишней фамилии игрока', ветки(д).length === 1 && !/Fennick|Brindle/.test(ветки(д)[0]), js(ветки(д)));
}

// --- 5. Только приёмная связь: фамилия приёмного ребёнка не в шапке ----------------------
{
  const д = buildFamilyTree([
    { id: 'jory', name: 'Jory Fennick', isUser: true }, { id: 'corin', name: 'Corin Kettle', isPrimary: true },
  ], [
    { from: 'corin', to: 'jory', label: 'adopted son' },
    { from: 'jory', to: 'corin', label: 'dad' },
  ], 'one');
  проверить('приёмный: шапка — фамилия приёмного дома, одна', js(ветки(д)) === js(['Kettle']), js(ветки(д)));
  проверить('приёмный: вся шина пунктиром', /class="hud-fam-link is-foster"/.test(д.svg) && !/class="hud-fam-link"/.test(д.svg));
  проверить('приёмный: «dad» → «foster dad», «adopted son» как записано', пилюли(д).includes('foster dad → adopted son'), js(пилюли(д)));
}

// --- 5б. Двое приёмных у одного опекуна: одна шина, без лишней шины братьев ------------
{
  const д = buildFamilyTree([
    { id: 'corin', name: 'Corin Kettle', isPrimary: true }, { id: 'jory', name: 'Jory Fennick', isUser: true }, { id: 'eva', name: 'Eva Ashby' },
  ], [
    { from: 'corin', to: 'jory', label: 'foster son' }, { from: 'corin', to: 'eva', label: 'foster daughter' }, { from: 'jory', to: 'eva', label: 'foster sister' },
  ], 'two');
  проверить('двое приёмных: одна пунктирная шина', д.данные.семьи.length === 1 && д.данные.семьи[0].дети.length === 2 && !/is-siblings/.test(д.svg), js(д.данные.семьи));
  // Приёмные брат и сестра без родителей — всё равно рядом, под общей шиной.
  const б = buildFamilyTree([{ id: 'jory', name: 'Jory Fennick', isUser: true }, { id: 'eva', name: 'Eva Ashby' }], [{ from: 'jory', to: 'eva', label: 'foster sister' }], 'two2');
  проверить('приёмные брат и сестра без родителей — под общей шиной', !!б && /is-siblings/.test(б.svg) && пилюли(б).includes('foster sister'), js(б && пилюли(б)));
}

// --- 6. Общая шина: родной сын сплошной, приёмная дочь — пунктиром ---------------------
{
  const д = buildFamilyTree([
    { id: 'ada', name: 'Ada Grey', isPrimary: true }, { id: 'gleb', name: 'Gleb Grey' },
    { id: 'lev', name: 'Lev Grey' }, { id: 'eva', name: 'Eva Ashby', isUser: true },
  ], [
    { from: 'ada', to: 'gleb', label: 'husband' },
    { from: 'ada', to: 'lev', label: 'son' },
    { from: 'lev', to: 'gleb', label: 'father' },
    { from: 'ada', to: 'eva', label: 'foster daughter' },
    { from: 'gleb', to: 'eva', label: 'foster daughter' },
    { from: 'eva', to: 'ada', label: 'mom' },
    { from: 'lev', to: 'eva', label: 'foster sister' },
  ], 'mix');
  const пути = [...д.svg.matchAll(/<path class="hud-fam-link([^"]*)"/g)].map(m => m[1]);
  проверить('шина: родной сплошной и отдельный пунктир приёмной', пути.includes('') && пути.includes(' is-foster'), js(пути));
  проверить('шина: родители приёмной — оба', js(родителиРебёнка(д, 'eva').sort()) === js(['ada', 'gleb']), js(д.данные.семьи));
  проверить('шина: подпись приёмной — «foster mom → foster daughter»', пилюли(д).includes('foster mom → foster daughter'), js(пилюли(д)));
  проверить('шина: подпись родного сына — без foster', пилюли(д).some(п => /→ son$/.test(п) && !/foster/.test(п)), js(пилюли(д)));
  проверить('шина: шапка — только Грей', js(ветки(д)) === js(['Grey']), js(ветки(д)));
}

// --- 7. По-русски: приёмный сын, подпись по полу ------------------------------------------
{
  const д = buildFamilyTree([
    { id: 'вера', name: 'Вера Грей', isPrimary: true }, { id: 'глеб', name: 'Глеб Волк', isUser: true },
  ], [
    { from: 'вера', to: 'глеб', label: 'приёмный сын, надёжный' },
    { from: 'глеб', to: 'вера', label: 'мама' },
  ], 'ru');
  проверить('по-русски: «приёмная мать → приёмный сын»', пилюли(д).includes('приёмная мать → приёмный сын'), js(пилюли(д)));
  проверить('по-русски: пунктир', /is-foster/.test(д.svg));
  // Родная семья без приёмных — как раньше: сплошная линия, без «приёмный».
  const р = buildFamilyTree([
    { id: 'вера', name: 'Вера Грей', isPrimary: true }, { id: 'глеб', name: 'Глеб Грей', isUser: true }, { id: 'ада', name: 'Ада Грей' },
  ], [
    { from: 'вера', to: 'глеб', label: 'сын' }, { from: 'глеб', to: 'ада', label: 'сводная сестра' }, { from: 'глеб', to: 'вера', label: 'мама' },
  ], 'ru2');
  проверить('по-русски родные: без пунктира приёмных', !/is-foster/.test(р.svg) && пилюли(р).includes('мама → сын'), js(пилюли(р)));
  проверить('по-русски родные: сводная сестра делит родителя', родителиРебёнка(р, 'ада').includes('вера'));
  // Отчим остаётся отчимом: «step father» — пасынок (stepson: запись
  // по-английски — и недостающая сторона по-английски), без пунктира приёмных.
  const о = buildFamilyTree([
    { id: 'jory', name: 'Jory Fennick', isUser: true }, { id: 'corin', name: 'Corin Kettle' }, { id: 'aldo', name: 'Aldo Fennick' },
  ], [{ from: 'jory', to: 'corin', label: 'step father' }, { from: 'aldo', to: 'jory', label: 'brother' }], 'step');
  проверить('отчим: «step father → stepson», сплошная', пилюли(о).includes('step father → stepson') && !/is-foster/.test(о.svg), js(пилюли(о)));
  проверить('отчим: родной брат пасынка тоже под отчимом (как раньше)', родителиРебёнка(о, 'aldo').includes('corin'), js(о.данные.семьи));
}

// --- Приёмная дочь и «сестра по банде» в одной записи; язык недостающей стороны ---
{
  const люди = [{ id: 'lil', name: 'Lilian Grey' }, { id: 'ele', name: 'Eleanor Grey' }, { id: 'kir', name: 'Kira Fox' }];
  const д = buildFamilyTree(люди, [
    { from: 'lil', to: 'ele', label: 'mother' }, { from: 'ele', to: 'lil', label: 'daughter' }, { from: 'ele', to: 'kir', label: 'foster daughter, gang sister' },
  ], 'fg1');
  проверить('«foster daughter, gang sister» — приёмная дочь в древе', !!д && родителиРебёнка(д, 'kir').includes('ele'), д && js(д.данные.семьи));
  проверить('пол приёмной матери из «mother» — «foster mother → foster daughter»', пилюли(д).includes('foster mother → foster daughter'), js(пилюли(д)));
  проверить('«gang sister, foster daughter» — образное в начале, не родство', родствоИз('gang sister, foster daughter') === null);
  проверить('«сестра по банде, приёмная дочь» — тоже не родство', родствоИз('сестра по банде, приёмная дочь') === null);
  // Обычные слова рядом с образными оборотами — родство остаётся.
  for (const s of ['дочь, названная мамой в честь бабушки', 'сын, назван папой Ильёй', 'брат, живёт по улице Ленина', 'сестра, учились по делу вместе'])
    проверить(`«${s}» — родство`, !!родствоИз(s), js(родствоИз(s)));
  for (const s of ['названая сестра', 'названый брат', 'брат по оружию', 'сестра по несчастью', 'братья по духу'])
    проверить(`«${s}» — не родство`, родствоИз(s) === null, js(родствоИз(s)));
  const ё = buildFamilyTree(люди, [{ from: 'ele', to: 'kir', label: 'приемная дочь' }], 'fg5');
  проверить('«приемная дочь» в подписи — с ё, как и вторая сторона', пилюли(ё).some(п => п === 'приёмный родитель → приёмная дочь'), js(пилюли(ё)));
  const н = buildFamilyTree(люди, [{ from: 'ele', to: 'lil', label: 'daughter' }], 'fg2');
  проверить('пол родителя неизвестен, запись по-английски — «parent → daughter»', пилюли(н).includes('parent → daughter') && !пилюли(н).some(п => /родитель/.test(п)), js(пилюли(н)));
  const ру = buildFamilyTree(люди, [{ from: 'ele', to: 'lil', label: 'дочь' }], 'fg3');
  проверить('по-русски — «родитель → дочь», как раньше', пилюли(ру).includes('родитель → дочь'), js(пилюли(ру)));
  // Модель ошиблась: обе назвали друг друга приёмной дочерью.
  const спор = buildFamilyTree(люди, [
    { from: 'lil', to: 'ele', label: 'mother' }, { from: 'ele', to: 'kir', label: 'foster daughter' }, { from: 'kir', to: 'ele', label: 'foster daughter and trusted partner' },
  ], 'fg4');
  проверить('встречная ошибка — не «foster daughter → foster daughter»', !!спор && !пилюли(спор).some(п => /^foster daughter → /.test(п)) && пилюли(спор).some(п => / → foster daughter$/.test(п)), спор && js(пилюли(спор)));
}

// --- 8. Прежнее дерево: шапка из двух родных фамилий не пострадала ------------------
{
  const д = buildFamilyTree([
    { id: 'm', name: 'Nora Vale', isUser: true }, { id: 'f', name: 'Abel Brindle', isPrimary: true }, { id: 'k', name: 'Ida Vale' },
  ], [
    { from: 'm', to: 'k', label: 'daughter' }, { from: 'k', to: 'f', label: 'dad' },
  ], 'old');
  проверить('две родные фамилии — обе в шапке', js(ветки(д)) === js(['Brindle · Vale']), js(ветки(д)));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
