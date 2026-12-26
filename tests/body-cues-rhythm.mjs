// hud-manager/tests/body-cues-rhythm.mjs
//
// Живые детали: как часто они уходят модели (turn-notes.js, body-cues.js).
// Пауза одной приметы — в ответах модели, не в сообщениях; общий ритм — раз в
// 2–3 ответа и по одной примете; нарастание и идущая близость ритм проходят;
// свайп получает то же; боль раны — без примера, с названием и уровнем боли.
// Без модели: node tests/body-cues-rhythm.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'ритм', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const N = await м('turn-notes.js');
Object.assign(settings, { enableBodyCues: true, enableIntimacyCues: true, enableIntimacyExtras: true, enableBodyState: true, enableIllness: true, bodyCuesPlayer: true, nsfwPrompt: 'always' });
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 600)); } else console.log('✓', что); };

const деталиИз = (заметка) => (String(заметка).match(/Living details for this reply[^\n]*/) || [''])[0];
// Новый чат: приветствие модели, дальше ходы игрок → модель.
function новыйЧат() { контекст.chatMetadata = {}; контекст.chat = [{ is_user: false, mes: 'привет' }]; return контекст.chat; }
// Ход: игрок пишет, HUD собирает заметку, модель отвечает.
function ход(чат, снимок, о = {}) {
  чат.push({ is_user: true, mes: 'ход' });
  const з = деталиИз(N.заметкиХода({ чат, снимок, тип: 'normal', ...о }));
  чат.push({ is_user: false, mes: 'ответ' });
  return з;
}

// Сцена как в длинном чате: трое, у каждого что-то длительное.
const сцена = {
  sc: { Dt: '01.03.2027', T: '12:00' },
  us: { Bs: 'sat: 60; eng: 60; str: 80' },
  cs: [
    { N: 'Глеб', sx: 'м', Ap: 'М, 30', Bs: 'sat: 60; eng: 60; str: 40', Ill: 'nm: Глубокий порез правой ладони осколком стекла; sg: healing; rc: 35%; zn: правая ладонь' },
    { N: 'Ольга', sx: 'ж', Ap: 'Ж, 28', Bs: 'sat: 10; eng: 20; str: 90' },
  ],
};

{
  const чат = новыйЧат();
  const ответы = [];
  for (let i = 0; i < 30; i++) ответы.push(ход(чат, сцена));
  const с = ответы.map(з => (з ? 1 : 0));
  const всего = с.reduce((a, b) => a + b, 0);
  проверить('за 30 ответов — примерно раз в 2–3 (от 9 до 15)', всего >= 9 && всего <= 15, с.join(''));
  проверить('два ответа подряд с приметой — никогда', !/11/.test(с.join('')), с.join(''));
  const где = с.map((x, i) => (x ? i : -1)).filter(i => i >= 0);
  const шаги = где.slice(1).map((i, k) => i - где[k]);
  проверить('шаги ритма по очереди 3 и 2, не залипают на одном', шаги.every((ш, k) => ш === (k % 2 ? 2 : 3)), шаги.join(','));
  проверить('в заметке одна примета, не две', ответы.filter(Boolean).every(з => !/; (?:Вера|Глеб|Ольга) — /.test(з)), ответы.filter(Boolean).join('\n'));
  // Одна и та же примета одного человека — не чаще, чем раз в 6 ответов.
  const когда = {};
  let часто = '';
  ответы.forEach((з, i) => {
    const m = з.match(/: (Вера|Глеб|Ольга) — (show|[a-z ]+?)[,(]/);
    if (!m) return;
    const к = m[1] + '|' + m[2];
    if (к in когда && i - когда[к] < 6) часто += `${к}: ${когда[к]}→${i}; `;
    когда[к] = i;
  });
  проверить('та же примета у того же человека — не раньше чем через 6 ответов', !часто, часто);
  // Боль раны: без примера, с названием и уровнем боли (rc 35% → 65%).
  const боль = ответы.find(з => /Глеб — show/.test(з)) || '';
  проверить('боль раны: реакция в характере, название раны', /show Глеб's reaction to «Глубокий порез правой ладони осколком стекла» in Глеб's own character/.test(боль), боль);
  проверить('боль раны: уровень боли 65%', /pain level 65%/.test(боль), боль);
  проверить('боль раны: без примера и без лишних запретов', !/Глеб — show[^;]*like:/.test(боль) && !/knock|grab|clumsy/.test(боль), боль);
  проверить('зона внутри названия не повторяется в скобках', !/\(правая ладонь\)/.test(боль), боль);
}

{
  // Свайп того же ответа получает ту же заметку.
  const чат = новыйЧат();
  const первая = ход(чат, сцена);
  const свайп = деталиИз(N.заметкиХода({ чат, снимок: сцена, тип: 'swipe' }));
  проверить('свайп — та же примета', первая && первая === свайп, первая + ' | ' + свайп);
  // Причины детали (ассистент отвечает ими на «почему такая реакция»): про ту же
  // примету, что ушла модели, и на свайпе не теряются.
  const п = N.причиныДеталей();
  проверить('причины есть и относятся к ушедшей примете', !!п && п.причины.length > 0 && п.причины.every(x => x && typeof x === 'object') && первая.includes(String(п.текст).split(String.fromCharCode(10))[0].slice(0, 60)), JSON.stringify(п));
  if (п) п.причины.length = 0;
  проверить('причины отдаются копией', (N.причиныДеталей()?.причины.length || 0) > 0);
  // Следующий ход ждёт ритм.
  проверить('следующий ответ после приметы — без неё', ход(чат, сцена) === '');
  // Удалили два последних хода — ритм считается от того, что осталось.
  чат.splice(чат.length - 4);
  const снова = ход(чат, сцена);
  проверить('удалили ответ с приметой — ритм с нуля, примета снова есть', !!снова, JSON.stringify(контекст.chatMetadata.tavernosHudNotes?.детали?.['@ритм']));
}

{
  // Нарастание у оргазма проходит и паузу, и ритм: 65 → 85 → 97 подряд.
  const чат = новыйЧат();
  const близость = (org) => ({ sc: { Dt: '01.03.2027' }, cs: [{ N: 'Ольга', sx: 'ж', Ap: 'Ж, 28', SS: '2', Org: String(org), W: 'ar: сильное' }] });
  const р = [65, 85, 97].map(o => ход(чат, близость(o), { nsfw: true }));
  проверить('оргазм 65 → 85 → 97: каждая ступень уходит сразу', р.every(з => /Ольга — close to climax \((65|85|97)\)/.test(з)), р.join('\n'));
  // Та же ступень на следующем ходу ждёт паузу.
  const тот = ход(чат, близость(97), { nsfw: true });
  проверить('та же ступень ещё раз — ждёт паузу', !/close to climax/.test(тот), тот);
}

{
  // Фетиш в кадре — тоже без примера: кто и на что реагирует.
  const чат = новыйЧат();
  const з = ход(чат, { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Глеб', sx: 'м', A: '30', Ap: 'М, 30', Ft: 'Чулки: сильно' }, { N: 'Ольга', sx: 'ж', A: '28', Ap: 'Ж, 28', C: 'платье, чёрные чулки' }] }, { nsfw: true });
  // На ком вещь и кто он Глебу (body-cues.js → строкаФетиша): записи в «Отношениях» нет — незнакомка.
  проверить('фетиш: реакция Глеба на «Чулки» на Ольге в его характере, без примера', /Глеб — show Глеб's reaction to «Чулки» on Ольга \(a stranger to Глеб\) in Глеб's own character(?:[.;]|$)/.test(з) && !/Глеб — [^;]*like:/.test(з), з);
}

{
  // Модель долго держит фазу «после»: первое «после» сразу, мимо ритма, дальше
  // — в общей очереди, без двух ответов подряд.
  const чат = новыйЧат();
  const раньше = { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Ольга', sx: 'ж', Ap: 'Ж, 28', Bs: 'str: 90', SS: '1' }] };
  const после = { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Ольга', sx: 'ж', Ap: 'Ж, 28', Bs: 'str: 90', SS: '3', ND: 'bo: тепло' }] };
  const п0 = ход(чат, раньше, { nsfw: true });
  const р = [];
  for (let i = 0; i < 12; i++) р.push(ход(чат, после, { nsfw: true }));
  проверить('долгое «после»: первое — сразу, хотя ритм ещё ждёт', !!п0 && /Ольга — after intimacy/.test(р[0]), п0 + ' | ' + р[0]);
  const полоса = р.map(з => (з ? 1 : 0)).join('');
  проверить('долгое «после»: дальше без двух ответов подряд', !/11/.test(полоса), полоса);
}

{
  // Болезнь (не рана) — по-прежнему с примером.
  const чат = новыйЧат();
  const з = ход(чат, { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Глеб', sx: 'м', Ap: 'М, 30', Ill: 'nm: Грипп; sg: active; rc: 40%' }] });
  проверить('болезнь — с примером', /Глеб — illness \(Грипп\), strong \(like: /.test(з), з);
}

{
  // Боль словами в физиологии, без записи в болезнях: уровень по силе.
  const чат = новыйЧат();
  const з = ход(чат, { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Глеб', sx: 'м', Ap: 'М, 30', Ph: 'ноет плечо после падения' }] });
  проверить('боль без названия — «their pain», уровень 25%', /Глеб — show Глеб's reaction to their pain in Глеб's own character; pain level 25%/.test(з), з);
}

{
  // Странные числа от модели: уровень боли в пределах 1–100%.
  const чат = новыйЧат();
  const з1 = ход(чат, { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Глеб', sx: 'м', Ap: 'М, 30', Ill: 'nm: Ожог руки; sg: healing; rc: -5' }] });
  проверить('rc: -5 — боль 100%, не 105%', /pain level 100%/.test(з1), з1);
  const чат2 = новыйЧат();
  const з2 = ход(чат2, { sc: { Dt: '01.03.2027' }, cs: [{ N: 'Глеб', sx: 'м', Ap: 'М, 30', Ill: 'nm: Ушиб; sg: healing; rc: 0' }] });
  проверить('rc: 0 — боль 100%', /pain level 100%/.test(з2), з2);
}

{
  // Скрытые и системные сообщения не считаются ответами: ритм ждёт настоящих.
  const чат = новыйЧат();
  const п1 = ход(чат, сцена);
  for (let i = 0; i < 4; i++) чат.push({ is_user: false, is_system: true, mes: 'скрыто' });
  const п2 = ход(чат, сцена);
  проверить('скрытые сообщения ритм не сокращают', !!п1 && п2 === '', п2);
}

{
  // Вразнобой: удаления, свайпы, пустые и кривые снимки — без падений, по одной
  // примете, вне близости никогда два ответа подряд.
  let упало = '', две = '', подряд = '';
  const люди = [
    { N: 'Глеб', sx: 'м', Ap: 'М, 30', Bs: 'sat: 5; eng: 4; str: 99', Ill: 'nm: «Порез» "кавычки"; rc: 10; zn: ' },
    { N: 'Ольга', sx: 'ж', Ap: 'Ж', Bs: 'sat: abc; eng: ; str: 200', Ft: ';;: ;Чулки', C: 'чулки', Mns: 'phs: luteal; cyd: 27; cyl: 28' },
    { N: '', Bs: 'sat: 1' },
    { N: 'Ия', Ill: 'nm:; rc: 50' },
  ];
  let зерно = 7;
  const сл = (n) => { зерно = (зерно * 1103515245 + 12345) % 2147483648; return зерно % n; };
  for (let раунд = 0; раунд < 20; раунд++) {
    const чат = новыйЧат();
    let прошлый = false;
    for (let i = 0; i < 40; i++) {
      const выбор = сл(10);
      try {
        if (выбор === 0 && чат.length > 3) { чат.splice(чат.length - 2); прошлый = false; continue; }
        if (выбор === 1 && чат.length > 2) { N.заметкиХода({ чат, снимок: { cs: [люди[сл(4)]] }, тип: 'swipe' }); continue; }
        const снимок = выбор === 2 ? null : выбор === 3 ? {} : { sc: { Dt: сл(2) ? '01.03.2027' : 'когда-то' }, us: сл(2) ? { Bs: 'eng: 3' } : undefined, cs: люди.filter(() => сл(2)) };
        const з = ход(чат, снимок);
        if (з && (з.match(/(?:: |; )(?:Вера|Глеб|Ольга|Ия)? ?— /g) || []).length > 1) две ||= з;
        if (з && прошлый) подряд ||= `раунд ${раунд}, ход ${i}: ${з}`;
        прошлый = !!з;
      } catch (e) { упало ||= e.stack; }
    }
  }
  проверить('вразнобой: без падений', !упало, упало);
  проверить('вразнобой: всегда одна примета', !две, две);
  проверить('вразнобой: вне близости два ответа подряд — никогда', !подряд, подряд);
}

{
  // Частота: Реже / Обычно / Чаще / Своё — шаги ожидания между приметами.
  const шагиРежима = (настройка) => {
    Object.assign(settings, настройка);
    const чат = новыйЧат();
    const с = [];
    for (let i = 0; i < 30; i++) с.push(ход(чат, сцена) ? 1 : 0);
    const где = с.map((x, i) => (x ? i : -1)).filter(i => i >= 0);
    return где.slice(1).map((i, k) => i - где[k]);
  };
  const ровно = (шаги, a, b) => шаги.length > 2 && шаги.every((ш, k) => ш === (k % 2 ? b : a));
  const редко = шагиРежима({ cueRhythm: 'rare' });
  проверить('Реже: шаги 5 и 4 по очереди', ровно(редко, 5, 4), редко.join(','));
  const часто = шагиРежима({ cueRhythm: 'often' });
  проверить('Чаще: примета через ответ', ровно(часто, 2, 2), часто.join(','));
  const обычно = шагиРежима({ cueRhythm: 'normal' });
  проверить('Обычно: 3 и 2, как было', ровно(обычно, 3, 2), обычно.join(','));
  const каждый = шагиРежима({ cueRhythm: 'custom', cueRhythmCustom: { a: 1, b: 1, pause: 2 } });
  проверить('Своё 1/1: примета в каждом ответе (у трёх людей хватает примет)', каждый.length > 10 && каждый.every(ш => ш === 1), каждый.join(','));
  const своё = шагиРежима({ cueRhythm: 'custom', cueRhythmCustom: { a: 4, b: 1, pause: 6 } });
  проверить('Своё 4/1: шаги 4 и 1 по очереди', ровно(своё, 4, 1), своё.join(','));
  const криво = шагиРежима({ cueRhythm: 'custom', cueRhythmCustom: { a: 'abc', b: -5, pause: 999 } });
  проверить('Своё с кривыми числами: не падает, числа в пределах (3 и 1)', ровно(криво, 3, 1), криво.join(','));
  const N2 = await м('turn-notes.js');
  проверить('кривые числа зажаты: пауза не больше 30', N2.частотаДеталей({ cueRhythm: 'custom', cueRhythmCustom: { a: 0, b: 50, pause: 999 } }).pause === 30 && N2.частотаДеталей({ cueRhythm: 'custom', cueRhythmCustom: { a: 0, b: 50, pause: 999 } }).a === 1);
  проверить('нет такого режима — «Обычно»', JSON.stringify(N2.частотаДеталей({ cueRhythm: 'что-то' })) === JSON.stringify(N2.ЧАСТОТЫ_ДЕТАЛЕЙ.normal));
  // Сменили с «Реже» на «Чаще» посреди чата — ждём не дольше нового шага.
  Object.assign(settings, { cueRhythm: 'rare' });
  const чат = новыйЧат();
  ход(чат, сцена);
  Object.assign(settings, { cueRhythm: 'often' });
  const п2 = [ход(чат, сцена), ход(чат, сцена)];
  проверить('сменили на «Чаще» — следующая примета через ответ, а не через 5', !п2[0] && !!п2[1], JSON.stringify(п2.map(Boolean)));
  Object.assign(settings, { cueRhythm: 'normal' });
}

{
  // Галки про игрока — свои: у персонажа голод выключен, у игрока — нет, и наоборот.
  const сГолодом = { sc: { Dt: '01.03.2027' }, us: { Bs: 'sat: 5' }, cs: [{ N: 'Глеб', sx: 'м', Ap: 'М, 30', Bs: 'sat: 5' }] };
  settings.fieldsOff = ['nt.cue.hunger'];
  const з1 = ход(новыйЧат(), сГолодом);
  проверить('голод у персонажей выключен — про игрока остаётся', /Вера — hunger/.test(з1) && !/Глеб — hunger/.test(з1), з1);
  settings.fieldsOff = ['nt.cueu.hunger'];
  const з2 = ход(новыйЧат(), сГолодом);
  проверить('голод у игрока выключен — про персонажа остаётся', /Глеб — hunger/.test(з2) && !/Вера — hunger/.test(з2), з2);
  settings.fieldsOff = ['nt.cue', 'nt.cx'];
  const з3 = ход(новыйЧат(), сГолодом);
  проверить('все приметы персонажей выключены — про игрока всё равно уходит', /Вера — hunger/.test(з3), з3);
  settings.fieldsOff = [];
}

{
  // 🐺 Омегаверс: чужой запах доходит до модели строкой без примеров; выключен
  // омегаверс или галка — нет.
  const до = { sc: { Dt: '01.03.2027', T: '22:00' }, cs: [{ N: 'Лео', A: '25', Ov: 'ss: omega', SS: '2' }, { N: 'Ролан', A: '30', Ov: 'ss: alpha', SS: '2' }] };
  const после = { sc: { Dt: '01.03.2027', T: '23:00' }, cs: [{ N: 'Лео', A: '25', Ov: 'ss: omega', SS: '1' }, { N: 'Дан', A: '28', Ov: 'ss: alpha' }] };
  const прогон = () => { const чат = новыйЧат(); ход(чат, до); const итог = []; for (let i = 0; i < 6; i++) итог.push(ход(чат, после)); return итог.join('\n'); };
  settings.omegaverse = true;
  const вкл = прогон();
  проверить('омегаверс: альфа чует на Лео запах Ролана — строка модели', вкл.includes("show Дан's reaction to Ролан's scent still on Лео"), вкл);
  settings.fieldsOff = ['nt.cue.ovscent'];
  проверить('омегаверс: галка «чужой запах» выключена — строки нет', !прогон().includes('scent still on'));
  settings.fieldsOff = [];
  settings.omegaverse = false;
  проверить('омегаверс выключен — строки нет', !прогон().includes('scent still on'));
  // Истинная пара: первая встреча уходит сразу.
  settings.omegaverse = true;
  const пара = { sc: { Dt: '01.03.2027', T: '12:00' }, cs: [{ N: 'Лео', A: '25', Ov: 'ss: omega; tm: Ролан' }, { N: 'Ролан', A: '30', Ov: 'ss: alpha' }] };
  const чат = новыйЧат();
  const п = [ход(чат, пара), ход(чат, пара), ход(чат, пара), ход(чат, пара)].join('\n');
  проверить('омегаверс: первая встреча истинной пары — «recognising … as their true mate»', /recognising (?:Ролан|Лео) as their true mate by scent/.test(п), п);
  settings.omegaverse = false;
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
