// hud-manager/tests/kid-milestones.mjs
//
// Вехи малыша по сюжету (render/milestones.js, kid-notes.js): отметка модели
// Ms, настоящая дата, окно срока, «за кадром», удаление и правка ответа,
// подсказки модели и живые детали малыша. Без модели: node tests/kid-milestones.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(x) { t = String(x); }, get innerHTML() { return t; }, set textContent(x) { t = String(x); }, get textContent() { return t; }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), addEventListener() {}, dispatchEvent() {}, head: узел() };
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб', chatId: 'вехи', saveMetadata() {}, saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };
globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
console.info = () => {}; console.debug = () => {};
const предупреждения = [];
console.warn = (...а) => предупреждения.push(а.map(String).join(' '));
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
await import('file:///' + ROOT + 'index.js?v=' + v + '&t=' + Date.now());
const м = (f) => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const В = await м('render/milestones.js');
const Д = await м('render/babies.js');
const З = await м('render/conception.js');
const К = await м('kid-notes.js');
const N = await м('turn-notes.js');
const P = await м('prompt.js');
P.подключить({ сверитьРоды() {}, последнийСнимокОбъект: () => ({}), последнийHUDКакЕсть: () => null, текстыДляДетской: () => ({ карточка: '', сообщения: '' }), домЗаписан: () => true });
const H = await м('hud-snapshot.js');
const X = await м('hud-expand.js');
const Г = await м('deep-fields.js');
const { normalizeJSONData } = await м('schema.js');
const ИСХОДНЫЕ = { enableBodyCues: true, bodyCuesPlayer: true, enableIntimacyCues: true, kidCues: true, pregnancyCues: true, enableBabies: true, babyGraduateYears: 3, babiesOpen: 'auto', fieldsOff: [], cueRhythm: 'normal', nsfwPrompt: 'auto', kidCareView: 'classic', kidTrackerView: 'classic', language: 'ru' };
Object.assign(settings, ИСХОДНЫЕ);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) { провалов++; console.log('✗', что, String(подр).slice(0, 700)); } else console.log('✓', что); };

const ДЕНЬ = 864e5, РОЖД = Date.UTC(2026, 0, 10);
const дата = (д) => { const т = new Date(РОЖД + д * ДЕНЬ), дв = (n) => String(n).padStart(2, '0'); return `${дв(т.getUTCDate())}.${дв(т.getUTCMonth() + 1)}.${т.getUTCFullYear()}`; };
let счёт = 0;
function новыйЧат() { контекст.chat = []; контекст.chatMetadata = { tavernosHudFamily: undefined }; delete контекст.chatMetadata.tavernosHudFamily; return контекст.chat; }
// Снимок хода: малыш Ада, возраст в днях, отметка Ms.
const снимок = (д, { Ms, T = '12:00', L = 'гостиная', имя = 'Ада', Nds = 'fed: 11:30; slp: 11:00 проснулась; dpr: 11:30', us = { N: 'Вера', L: 'гостиная', SS: '1' }, cs = [{ N: 'Глеб', L: 'гостиная', SS: '1', Ap: 'М, 30' }], ещё = {}, ...з } = {}) => ({
  sc: { Dt: дата(д), T }, us, cs, bb: [{ N: имя, sx: 'girl', A: `${д} дней`, R: 'дочь Веры и Глеба', L, Nds, ...(Ms ? { Ms } : {}), ...з }], ...ещё });
const поля = (с) => normalizeJSONData(JSON.parse(JSON.stringify(с)));
// Ответ с HUD: сообщение в чат и учёт вех, как при сборке карточки.
function ответ(с, текст = 'Ада возится на ковре.') {
  const чат = контекст.chat;
  чат.push({ is_user: true, mes: 'ход', send_date: 'и' + (++счёт) });
  чат.push({ is_user: false, mes: текст, send_date: 'о' + (++счёт), swipe_id: 0 });
  const д = поля(с);
  Д.записатьВехиХода(д.babies, д.scene, чат.length - 1);
  return чат.length - 1;
}
const мс = (д) => РОЖД + д * ДЕНЬ;
const сост = (д, имя = 'Ада') => Object.fromEntries(В.состояниеВех(имя, д, мс(д)).map(в => [в.ключ, в]));
const заметка = (с, ещё = {}) => { контекст.chat.push({ is_user: true, mes: 'ход', send_date: 'и' + (++счёт) }); const т = String(N.заметкиХода({ чат: контекст.chat, снимок: с, тип: 'normal', nsfw: true, ...ещё }) || ''); контекст.chat.push({ is_user: false, mes: 'Ада рядом.', send_date: 'о' + (++счёт), swipe_id: 0 }); return т; };
const деталь = (т) => (т.match(/Living details for this reply[^\n]*/) || [''])[0];
const малышам = (т) => т.split('\n').filter(с => с.includes('👶')).join('\n');

// --- Разбор отметки ---
{
  const р = В.разобратьВехи('steps: дома, при папе; tooth: нашла бабушка');
  проверить('две отметки через «;»', р.length === 2 && р[0].ключ === 'steps' && р[0].слова === 'дома, при папе' && р[1].ключ === 'tooth', JSON.stringify(р));
  проверить('за кадром — отдельным признаком, без него в словах', (() => { const [а] = В.разобратьВехи('steps: off-screen, видела няня'); return а.закадром && а.слова === 'видела няня'; })());
  проверить('веха словами, а не кодом', В.разобратьВехи('первые шаги: на кухне')[0]?.ключ === 'steps');
  проверить('«nc», «empty», «нет», пустое — не отметки', ['nc', 'empty', 'нет', '', null, undefined, '—'].every(с => !В.разобратьВехи(с).length));
  проверить('посторонний текст — не отметка', !В.разобратьВехи('просто хорошо провели день').length, JSON.stringify(В.разобратьВехи('просто хорошо провели день')));
  проверить('хвост без кода остаётся в словах вехи', В.разобратьВехи('steps: на кухне; все плакали')[0].слова.includes('все плакали'));
}

// --- Старый чат: ничего не случается «вдруг» ---
{
  новыйЧат();
  заметка(снимок(500));
  const с = сост(500);
  проверить('в старом чате прошлые вехи молча пройдены', ['smile', 'tooth', 'steps', 'words'].every(к => с[к].сделано && с[к].сост === 'passed'), JSON.stringify(с.steps));
  проверить('…и в сводку «за кадром» они не попадают', !/off-screen while/.test(заметка(снимок(500))));
}

// --- Веха в сюжете ---
{
  новыйЧат();
  заметка(снимок(300));
  const срок = В.срокВехи('Ада', В.ВЕХИ.find(в => в[0] === 'steps'), РОЖД);
  проверить('до окна — «ещё не может»', /cannot[^.]*walk/.test(малышам(заметка(снимок(300)))), малышам(заметка(снимок(300))));
  const т = заметка(снимок(срок));
  проверить('в окне — «вот-вот научится» и просьба отметить', /about to learn to[^.]*walk/.test(малышам(т)) && /mark it in this child's "Ms"/.test(т), малышам(т));
  const i = ответ(снимок(срок, { Ms: 'steps: дома, при папе' }));
  let с = сост(срок);
  проверить('отметка модели — веха с датой и словами', с.steps.сост === 'was' && с.steps.факт.дата === мс(срок) && с.steps.факт.слова === 'дома, при папе', JSON.stringify(с.steps));
  проверить('через полгода дата та же', сост(срок + 180).steps.факт.дата === мс(срок));
  проверить('в прошлом (карточка раньше) вехи ещё нет', !сост(срок - 20).steps.сделано);
  проверить('пошёл — значит, сидит и стоит', с.sit.сделано && с.stand.сделано);
  const т2 = малышам(заметка(снимок(срок + 1)));
  проверить('модели теперь: умеет ходить', /can [^;]*walk/.test(т2) && !/about to learn to[^;]*walk/.test(т2), т2);
  // Повтор отметки каждый ход не двигает дату и не раздувает запись.
  for (let k = 1; k < 15; k++) ответ(снимок(срок + k, { Ms: 'steps: снова пошла ' + k }));
  с = сост(срок + 20);
  проверить('повторы отметки дату не двигают', с.steps.факт.дата === мс(срок), JSON.stringify(с.steps.факт));
  const х = З.базаСемьи().х;
  проверить('…и не раздувают метаданные', х.вехи['ада'].факты.steps.length <= 6, х.вехи['ада'].факты.steps.length);
  // Удаление ответа.
  контекст.chat.splice(i - 1);
  З.сверитьЗачатиеСЧатом?.(); З.сверитьСЧатом?.();
  с = сост(срок);
  проверить('ответ с вехой удалён — веха снова впереди', !с.steps.факт && !с.steps.сделано && с.steps.сост === 'open', JSON.stringify(с.steps));
}

// --- Правка ✎: отметку убрали ---
{
  новыйЧат();
  заметка(снимок(300));
  const i = ответ(снимок(350, { Ms: 'steps: на даче' }));
  проверить('до правки веха есть', !!сост(350).steps.факт);
  const д = поля(снимок(350));
  Д.записатьВехиХода(д.babies, д.scene, i);
  проверить('отметку стёрли карандашом — вехи нет', !сост(350).steps.факт, JSON.stringify(сост(350).steps));
  const д2 = поля(снимок(350, { Ms: 'steps: в парке' }));
  Д.записатьВехиХода(д2.babies, д2.scene, i);
  проверить('вписали другую — слова новые', сост(350).steps.факт?.слова === 'в парке');
}

// --- Свайпы ---
{
  новыйЧат();
  заметка(снимок(300));
  const i = ответ(снимок(355, { Ms: 'steps: свайп А' })), с = контекст.chat[i];
  с.swipes = ['а', 'б']; с.swipe_info = [{ send_date: с.send_date }, { send_date: 'о-б' }];
  с.swipe_id = 1; с.send_date = 'о-б';
  const д = поля(снимок(355));
  Д.записатьВехиХода(д.babies, д.scene, i);
  З.сверитьСЧатом?.();
  const б = !!сост(355).steps.факт;
  с.swipe_id = 0; с.send_date = с.swipe_info[0].send_date;
  З.сверитьСЧатом?.();
  проверить('свайп без вехи — её нет; вернулись к первому — есть', !!сост(355).steps.факт, `на Б: ${б}`);
}

// --- Окно прошло: за кадром, одной сводкой ---
{
  новыйЧат();
  заметка(снимок(100));
  const т = заметка(снимок(400));
  const за = т.split('\n').filter(с => /off-screen while time passed/.test(с));
  проверить('скачок на 300 дней — одна строка «научилась за кадром»', за.length === 1 && /walk|crawl/.test(за[0]), за.join('\n') || т);
  проверить('сводка — один раз', !/off-screen while time passed/.test(заметка(снимок(401))));
  const с = сост(400);
  проверить('в альбоме — «за кадром»', с.crawl.сост === 'off' && с.crawl.сделано, JSON.stringify(с.crawl));
  ответ(снимок(402, { Ms: 'crawl: off-screen, видела няня' }));
  проверить('рассказали позже — слова и «за кадром»', сост(402).crawl.сост === 'heard' && сост(402).crawl.факт.слова === 'видела няня');
}

// --- Явная нелепость модели ---
{
  новыйЧат();
  ответ(снимок(60, { Ms: 'steps: пошла в два месяца; smile: улыбнулась маме' }));
  const с = сост(60);
  проверить('в два месяца «пошла» не верим, улыбке — верим', !с.steps.факт && с.smile.сост === 'was');
}

// --- Имя дали позже, двойня ---
{
  новыйЧат();
  const без = (д) => снимок(д, { имя: 'младенец' });
  заметка(без(5));
  const срокДо = В.срокВехи('младенец', В.ВЕХИ[0], РОЖД);
  заметка(снимок(9, { имя: 'Ада' }));
  проверить('малыша назвали — сроки те же', В.срокВехи('Ада', В.ВЕХИ[0], РОЖД) === срокДо, `${В.срокВехи('Ада', В.ВЕХИ[0], РОЖД)} / ${срокДо}`);
  новыйЧат();
  const двойня = (д, Ms) => { const с = снимок(д, { Ms }); с.bb.push({ ...с.bb[0], N: 'Тихон', sx: 'boy', Ms: undefined }); return с; };
  заметка(двойня(300));
  ответ(двойня(360, 'steps: первой из двоих'));
  проверить('двойня: пошла только одна', !!сост(360).steps.факт && !сост(360, 'Тихон').steps.факт);
}

// --- Живые детали ---
{
  новыйЧат();
  заметка(снимок(300));
  const срок = В.срокВехи('Ада', В.ВЕХИ.find(в => в[0] === 'steps'), РОЖД);
  const прогон = (с, n = 30) => { const з = []; for (let i = 0; i < n; i++) з.push(деталь(заметка(с))); return з.filter(Boolean); };
  const все = прогон(снимок(срок));
  проверить('веха приходит живой деталью', все.some(т => /Ада — the first (?:steps|real word)|Ада — [^;]*may come any day now/.test(т)), все.join('\n'));
  проверить('живая деталь — одна за ход', все.every(т => (т.match(/Ада — /g) || []).length <= 1));
  const где = []; новыйЧат(); заметка(снимок(срок));
  for (let i = 0; i < 40; i++) if (/may come any day now/.test(деталь(заметка(снимок(срок))))) где.push(i);
  проверить('между напоминаниями о вехе — пауза', где.slice(1).every((x, k) => x - где[k] >= 6), где.join(','));
  новыйЧат(); заметка(снимок(срок));
  const бой = []; for (let i = 0; i < 20; i++) бой.push(деталь(заметка(снимок(срок), { опасно: true })));
  проверить('в опасной сцене малыш молчит', !бой.some(т => /Ада — /.test(т)), бой.filter(Boolean).join('\n'));
  новыйЧат();
  const интим = []; const близко = { us: { N: 'Вера', L: 'спальня', SS: '2', W: 'ar: high' }, cs: [{ N: 'Глеб', L: 'спальня', SS: '2', Ap: 'М, 30' }] };
  for (let i = 0; i < 20; i++) интим.push(деталь(заметка(снимок(срок, близко))));
  проверить('в сцене близости малыш молчит', !интим.some(т => /Ада — /.test(т)), интим.filter(Boolean).join('\n'));
  новыйЧат();
  const голоден = прогон(снимок(100, { T: '16:00', Nds: 'fed: 08:00; slp: 15:00 проснулась; dpr: 15:30' }), 12);
  проверить('голоден — живая деталь', голоден.some(т => /Ада — is hungry/.test(т)), голоден.join('\n'));
  новыйЧат();
  const ночи = прогон(снимок(60), 30);
  проверить('недосып родителя — у Глеба', ночи.some(т => /Глеб — has had broken nights with Ада/.test(т)), ночи.join('\n'));
  проверить('…и про игрока — у Веры, пока «про игрока» включено', ночи.some(т => /Вера — has had broken nights/.test(т)), ночи.join('\n'));
  settings.bodyCuesPlayer = false; новыйЧат();
  проверить('«про игрока» выключено — Вера молчит', !прогон(снимок(60), 30).some(т => /Вера — /.test(т)));
  settings.bodyCuesPlayer = true;
  settings.kidCues = false; новыйЧат();
  const без = прогон(снимок(срок), 30);
  проверить('галка выключена — ни вехи, ни нужд, ни недосыпа', !без.some(т => /Ада — |broken nights/.test(т)), без.join('\n'));
  проверить('…а что малыш умеет — модель всё равно знает', /walk/.test(малышам(заметка(снимок(срок)))));
  settings.kidCues = true;
  settings.fieldsOff = ['nt.cuk.ms', 'nt.cuk.skill']; новыйЧат();
  проверить('веху можно выключить отдельно', !прогон(снимок(срок), 30).some(т => /may come any day now/.test(т)));
  settings.fieldsOff = [];
  // Причина — для ассистента.
  новыйЧат();
  let причина = null; for (let i = 0; i < 15 && !причина; i++) { заметка(снимок(100, { T: '16:00', Nds: 'fed: 08:00' })); причина = (N.причиныДеталей()?.причины || []).find(п => п.гр === 'cuk' && п.к === 'hungry'); }
  проверить('ассистент знает, откуда деталь: поле «Нужды»', причина && причина.из.some(и => и.поле === 'Nds'), JSON.stringify(причина));
}

// --- Малыша нет в сцене ---
{
  новыйЧат();
  const далеко = снимок(360, { L: 'дом бабушки, детская', us: { N: 'Вера', L: 'офис' }, cs: [{ N: 'Глеб', L: 'офис' }] });
  контекст.chat.push({ is_user: true, mes: 'Рабочий день', send_date: 'р1' }, { is_user: false, mes: 'Совещание затянулось.', send_date: 'р2' });
  контекст.chat.push({ is_user: true, mes: 'ход', send_date: 'р3' });
  const т = String(N.заметкиХода({ чат: контекст.chat, снимок: далеко, тип: 'normal', nsfw: true }) || '');
  проверить('малыша в сцене нет — ни строки, ни приметы', !/Ада/.test(т), т);
}

// --- Рассказчик отдельно от HUD ---
{
  новыйЧат();
  контекст.chat.push({ is_user: false, mes: 'Ада смеётся.', send_date: 'н1' }, { is_user: true, mes: 'ход', send_date: 'н2' });
  const т = N.заметкаМалышей({ чат: контекст.chat, снимок: снимок(90), имяИгрока: 'Вера' });
  проверить('рассказчику — что умеет, без просьбы писать Ms', /Ада, \d+ (?:weeks|months)/.test(т) && !/"Ms"/.test(т), т);
}

// --- Промпт, снимок, nc, глубокая настройка ---
{
  settings.babiesOpen = 'always';
  const есть = P.buildDynamicPrompt({ nsfw: false });
  проверить('поле Ms — в схеме малыша', /"Ms": "\[milestone/.test(есть));
  settings.fieldsOff = ['bb.Ms'];
  проверить('выключено в глубокой настройке — в схеме его нет', !/"Ms": "\[milestone/.test(P.buildDynamicPrompt({ nsfw: false })));
  новыйЧат();
  проверить('…и вехи идут по датам, как раньше', В.состояниеВех('Ада', 500, мс(500)).every(в => в.сделано === (в.день <= 500)));
  проверить('…и строки о вехах модели не уходят', !/👶/.test(заметка(снимок(360))));
  settings.fieldsOff = []; settings.babiesOpen = 'auto';
  проверить('Ms есть в каталоге глубокой настройки', Г.ВСЕ_ПУТИ.includes('bb.Ms') && Г.ВСЕ_ПУТИ.includes('nt.cuk.ms') && Г.ВСЕ_ПУТИ.includes('nt.cuku'));
  const коды = H.HUDвКодах(JSON.stringify(снимок(360, { Ms: 'steps: дома' })));
  проверить('Ms читается кодом и словом', коды.bb[0].Ms === 'steps: дома' && H.HUDвКодах(JSON.stringify({ bb: [{ 'Имя': 'Ада', 'Вехи': 'steps: дома' }] })).bb[0].Ms === 'steps: дома');
  проверить('на карточке — поле «Вехи», а не «Реплики»', поля(снимок(360, { Ms: 'steps: дома' })).babies[0]['Вехи'] === 'steps: дома');
}

// --- Карточка ---
{
  новыйЧат();
  заметка(снимок(300));
  const срок = В.срокВехи('Ада', В.ВЕХИ.find(в => в[0] === 'steps'), РОЖД);
  ответ(снимок(срок, { Ms: 'steps: <img src=x onerror=1> на кухне' }));
  const д = поля(снимок(срок + 30));
  for (const вид of ['classic', 'stickers', 'board', 'clock']) {
    settings.kidCareView = вид;
    const html = Д.buildBabiesHTML(д.babies, 'х', true, д.scene);
    проверить(`вид «${вид}» — настоящая дата и слова`, html.includes('ms-book') && html.includes('на кухне') && html.includes(дата(срок)) && !html.includes('<img src=x'), html.slice(0, 300));
    проверить(`вид «${вид}» — без undefined и NaN`, !/undefined|NaN/.test(html));
  }
  settings.kidCareView = 'classic';
  for (const вид of ['classic', 'polaroid', 'blocks', 'growth']) { settings.kidTrackerView = вид; проверить(`трекер «${вид}» собирается`, !/undefined|NaN/.test(Д.buildBabiesHTML(д.babies, 'х', true, д.scene))); }
  settings.kidTrackerView = 'classic';
  // Заговорил раньше срока HUD — реплики видны; у новорождённого — нет.
  const рано = поля(снимок(310, { Ln: '«мама»' })), совсем = поля(снимок(20, { Ln: '«мама»' }));
  проверить('первые слова раньше срока HUD не прячутся', Д.buildBabiesHTML(рано.babies, 'х', true, рано.scene).includes('мама'));
  проверить('«реплики» новорождённого по-прежнему скрыты', !Д.buildBabiesHTML(совсем.babies, 'х', true, совсем.scene).includes('мама'));
}

// --- Возраст неизвестен, даты нет ---
{
  новыйЧат();
  const с = { sc: {}, cs: [{ N: 'Глеб' }], us: { N: 'Вера' }, bb: [{ N: 'Ада', Ms: 'steps: дома' }, null, { A: '3 месяца' }] };
  let ошибка = '';
  try { const д = поля(с); контекст.chat.push({ is_user: false, mes: 'Ада тут', send_date: 'п1' }); Д.записатьВехиХода(д.babies, д.scene, 0); Д.buildBabiesHTML(д.babies, 'х', true, д.scene); заметка(с); К.малышиСцены({ bb: 'x' }); К.малышиСцены(null); Д.записатьВехиХода(undefined, undefined, 0); } catch (e) { ошибка = e.stack; }
  проверить('без возраста и даты — не падает', !ошибка, ошибка);
}
const свои = предупреждения.filter(т => /малыш|вехи/i.test(т));
проверить('без предупреждений о малышах в консоли', !свои.length, свои.join('\n'));

// --- Ревизия: то, что вехой не является ---
{
  const ключи = (т) => В.разобратьВехи(т).map(в => в.ключ).join(',');
  проверить('хвост отметки — не новая веха', ключи('steps: дома, при папе; Вера улыбалась') === 'steps' && ключи('steps: дома; все сели за стол') === 'steps');
  проверить('хвост остаётся в словах вехи', В.разобратьВехи('steps: дома; все сели за стол')[0].слова === 'дома; все сели за стол');
  for (const т of ['ещё не ходит', 'steps: not yet', 'tooth: ещё нет', 'sit: no; crawl: no', 'steps: пока не ходит', 'steps: nc', 'скоро пойдёт', "hasn't walked yet", 'избегает чужих']) проверить(`«${т}» — не отметка`, ключи(т) === '', ключи(т));
  for (const [т, к] of [['steps, tooth', 'steps,tooth'], ['steps (off-screen)', 'steps'], ['Первые шаги — на кухне', 'steps'], ['smile - в ванной', 'smile'], ['рассмеялась впервые', 'laugh'], ['steps: упал, но не заплакал', 'steps'], ['steps: no one saw but Глеб', 'steps'], ['words: «нет»', 'words']]) проверить(`«${т}» — ${к}`, ключи(т) === к, ключи(т));
  проверить('«steps (off-screen)» — за кадром', В.разобратьВехи('steps (off-screen)')[0].закадром === true);
  const изПоля = (Ms) => { новыйЧат(); ответ(снимок(340, { Ms })); const с = сост(340); return ['steps', 'tooth'].filter(к => с[к].факт).join(','); };
  проверить('отметка списком и объектом', изПоля(['steps: дома', 'tooth: в саду']) === 'steps,tooth' && изПоля({ steps: 'дома' }) === 'steps', изПоля(['steps: дома', 'tooth: в саду']) + '|' + изПоля({ steps: 'дома' }));
}
{
  новыйЧат(); ответ(снимок(860, { Ms: 'smile: улыбнулась папе; steps: топает к двери' }));
  проверить('двухлетке не пишем «первую улыбку» сегодняшним днём', Object.values(сост(860)).every(в => !в.факт));
  новыйЧат(); заметка(снимок(300)); ответ(снимок(460, { Ms: 'steps: off-screen, видела няня' }));
  const в = сост(460).steps;
  проверить('рассказ позже — не дата вехи', в.сост === 'heard' && в.факт.дата === null && в.факт.д === Math.min(460, в.день) && в.факт.слова === 'видела няня', JSON.stringify(в));
  новыйЧат(); заметка(снимок(340)); const i = ответ(снимок(370, { Ms: 'steps: дома' }));
  const была = сост(370).steps.сост; Д.записатьВехиХода(undefined, { 'Дата': дата(370) }, i);
  проверить('малыша убрали из ответа правкой — отметка ушла', была === 'was' && сост(370).steps.сост !== 'was');
}
{
  const слова = (Ln) => { новыйЧат(); const д0 = В.состояниеВех('Ада', 1).find(в => в.ключ === 'words').день; заметка(снимок(д0 - 60)); ответ(снимок(д0, { Ln })); return сост(д0).words.факт; };
  проверить('«агу» в репликах — не первое слово', [ '«агу»', '«а-а-а»', '«Агу-гу!»', '…'].every(Ln => !слова(Ln)));
  { const т0 = performance.now(), ф = слова('«' + 'А'.repeat(400) + '! Мама!»'); проверить('долгий крик перед словом не вешает страницу', !!ф && performance.now() - т0 < 1500, String(performance.now() - т0)); }
  проверить('первое слово «нет» засчитано', слова('«нет!»')?.слова === '«нет!»' , JSON.stringify(слова('«нет!»')));
}
{
  const тут = (текст) => { новыйЧат(); контекст.chat.push({ is_user: false, mes: текст, send_date: 'о' + (++счёт) }); return К.малышиСцены(снимок(100, { L: 'детская у бабушки' }), { чат: контекст.chat, цель: 1, игрок: 'Вера', главный: 'Глеб' })[0].тут; };
  for (const т of ['Сквозь пелену слёз', 'За пеленой дождя', 'He cradled his cheek', 'The infantry marched', 'Старая инвалидная коляска']) проверить(`«${т}» — малыш не в сцене`, !тут(т));
  for (const т of ['Он менял пелёнки', 'Няня запеленала её', 'Глеб катил коляску', 'a diaper bag']) проверить(`«${т}» — малыш в сцене`, тут(т));
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
