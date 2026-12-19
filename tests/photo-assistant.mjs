// hud-manager/tests/photo-assistant.mjs
//
// Ассистент и картинки (assistant-photo.js): что модель видит о снимках, как её
// предложение становится карточкой, как значения попадают в окно «Детали кадра»
// и возвращаются назад. Окно — настоящее, страница под ним — подставная.
// Без модели: node tests/photo-assistant.mjs
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
globalThis.window = globalThis;
globalThis.innerWidth = 1280; globalThis.innerHeight = 800;
const клавиши = [];
globalThis.addEventListener = (что, f) => { if (что === 'keydown') клавиши.push(f); };
globalThis.removeEventListener = (что, f) => { const i = клавиши.indexOf(f); if (i >= 0) клавиши.splice(i, 1); };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.Option = class { constructor(t, v) { this.textContent = t; this.value = v; } };
globalThis.getComputedStyle = () => ({ backgroundImage: 'none' });

// --- Подставная страница -------------------------------------------------------
class Узел {
  constructor(tag) {
    Object.assign(this, { tagName: tag.toUpperCase(), children: [], dataset: {}, style: { setProperty() {}, removeProperty() {} }, isConnected: false, attrs: {}, слух: {}, value: '', className: '', hidden: false, textContent: '' });
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
  }
  append(...у) { for (const х of у) if (х instanceof Узел) { х.remove(); this.children.push(х); х.parentElement = this; } }
  appendChild(х) { this.append(х); return х; }
  insertBefore(х, до) { х.remove(); const i = this.children.indexOf(до); this.children.splice(i < 0 ? this.children.length : i, 0, х); х.parentElement = this; return х; }
  before(...у) { у.forEach(х => this.parentElement?.insertBefore(х, this)); }
  after() {}
  replaceChildren(...у) { this.children = []; this.append(...у); }
  remove() { const п = this.parentElement; if (п) { п.children = п.children.filter(х => х !== this); this.parentElement = null; } }
  get firstChild() { return this.children[0] || null; }
  get lastChild() { return this.children.at(-1) || null; }
  setAttribute(к, v) { this.attrs[к] = String(v); }
  getAttribute(к) { return this.attrs[к] ?? null; }
  removeAttribute(к) { delete this.attrs[к]; }
  hasAttribute(к) { return к in this.attrs; }
  toggleAttribute() {}
  addEventListener(что, f) { (this.слух[что] ||= []).push(f); }
  removeEventListener() {}
  dispatchEvent(e) { for (const f of this.слух[e.type] || []) f(e); return true; }
  matches() { return false; } closest() { return null; } scrollIntoView() {}
  contains(х) { for (let у = х; у; у = у.parentElement) if (у === this) return true; return false; }
  querySelector() { return null; } querySelectorAll() { return []; }
  focus() {} click() { this.onclick?.({}); } getContext() { return null; }
}
let формы = [];
globalThis.document = { createElement: (t) => new Узел(t), querySelector: (s) => document.querySelectorAll(s)[0] || null, getElementById: () => null, documentElement: new Узел('html'), body: new Узел('body'), head: new Узел('head'), addEventListener() {},
  querySelectorAll: (s) => формы.filter(ф => ф.подходит(s)) };
console.info = () => {}; console.warn = () => {}; console.debug = () => {};
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера Лесина', name2: 'Глеб Грей', mainApi: 'openai', characterId: 0, characters: [{ name: 'Глеб Грей', avatar: 'g.png' }], saveMetadataDebounced() {} };
globalThis.SillyTavern = { getContext: () => контекст };

const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = f => import('file:///' + ROOT + f + '?v=' + v);
const A = await м('assistant-actions.js'), Ф = await м('assistant-photo.js'), К = await м('phone-image-gen.js');
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (ок) console.log('✓', что); else { провалов++; console.log('✗', что, typeof подр === 'string' ? подр : JSON.stringify(подр)); } };
const ошибка = async (f) => { try { await f(); return ''; } catch (e) { return String(e.message || e); } };

/** Форма снимка: плитка «Галереи», снимок из переписки или черновик. */
function форма(вид, описание, ключ = '') {
  const ф = new Узел('div');
  const класс = { плитка: '.hud-pgl-item', сообщение: '.hud-message-photo-action', черновик: '.hud-uc-sheet' }[вид];
  const пуск = new Узел('button'); пуск.dataset.phoneGenerate = описание;
  const что = new Узел('textarea'); что.value = описание;
  const телефон = new Узел('div'); Object.assign(телефон.dataset, { phoneOwner: 'Глеб Грей', wallK: 'w1' });
  const рядом = new Узел('div'); рядом.dataset.mediaDesc = описание;
  const над = new Узел('div'); над.querySelector = (s) => (s.startsWith('.hud-msg-photo[data-media') ? рядом : null);
  ф.parentElement = над; ф.isConnected = true;
  if (вид === 'плитка') ф.dataset.pglK = ключ; if (вид === 'сообщение') ф.dataset.shotKey = ключ;
  const адрес = вид === 'плитка' ? `.hud-phone-emulator[data-wall-k="w1"] .hud-pgl-item[data-pgl-k="${ключ}"]` : вид === 'сообщение' ? `.hud-message-photo-action[data-shot-key="${ключ}"]` : 'draft';
  ф.matches = (s) => s.split(',').some(x => x.trim().startsWith(класс));
  ф.подходит = (s) => s === адрес || s.split(', ').some(x => x === класс || x === класс + ':not(.is-saved)');
  ф.closest = (s) => (s.startsWith('.hud-phone-emulator') ? телефон : null);
  ф.querySelector = (s) => (s === '[data-phone-generate]' ? пуск : s === '[data-f="что"]' && вид === 'черновик' ? что : null);
  return Object.assign(ф, { метка: адрес, что, пуск });
}
const плитка = форма('плитка', 'Ада на пирсе', 'p1'), письмо = форма('сообщение', 'Кот на окне', 's1'), лист = форма('черновик', 'Закат');

// --- Ответ модели ----------------------------------------------------------------
const блок = (j) => 'Вот.\n```assistant-actions\n' + j + '\n```';
{
  let р = A.разобратьПредложения(блок('{"photo":[{"id":"p1","people":["Ада Волк"," "],"looks":[{"name":"Ада Волк","clothes":"red dress"}],"place":"","wish":"warm light","why":"уютнее"}]}'));
  проверить('разбор: поля на месте, неназванных нет', р.фото.length === 1 && р.фото[0].people.join() === 'Ада Волк' && р.фото[0].looks[0].look === undefined && р.фото[0].place === '' && р.фото[0].prompt === undefined && р.текст === 'Вот.', р);
  р = A.разобратьПредложения(блок('{"photo":{"id":"p2","people":"auto","looks":{"Ада":"рыжая"}}}'));
  проверить('разбор: один снимок без списка, люди — auto, вид — словарём', р.фото[0].people === 'auto' && р.фото[0].looks[0].look === 'рыжая', р.фото);
  р = A.разобратьПредложения(блок('{"photo":[{"id":"p1","people":[]},{"id":"p2"},{"id":"p3","people":[{"x":1}]},"p4",null]}'));
  проверить('разбор: [] — никого; пустые и чужие отброшены', р.фото.length === 1 && р.фото[0].people.length === 0, р.фото);
  р = A.разобратьПредложения('Т\n```assistant-actions\n{"photo":[{"id":"p1","wish":"one"},{"id":"p2","wish":"two bro');
  проверить('разбор: оборванный снимок не предлагаем', р.фото.length === 1 && р.фото[0].wish === 'one' && р.сломано, р);
  р = A.разобратьПредложения(блок('{"photo":[1,2,3,4].length}'));
  проверить('разбор: сломанный блок — без снимков', р.фото.length === 0 && р.сломано);
  р = A.разобратьПредложения('Пример:\n```json\n{"photo":"cat.png","size":3}\n```');
  проверить('разбор: чужой JSON с «photo» остаётся в тексте', !р.фото.length && /cat\.png/.test(р.текст), р);
  р = A.разобратьПредложения(блок('{"photo":[{"id":"p1","wish":"a"},{"id":"p2","wish":"b"},{"id":"p3","wish":"c"},{"id":"p4","wish":"d"}]}'));
  проверить('разбор: не больше трёх', р.фото.length === 3);
}
{
  const с = A.правилаДействий({ править: false, читать: false, фото: Ф.ПРАВИЛА_ФОТО }), без = A.правилаДействий({ фото: '' });
  проверить('правила: снимки — только когда о них речь', /"photo":\[/.test(с) && /Детали кадра/.test(с) && !/"photo"|phone_photos/.test(без));
}

// --- О картинке ли вопрос ----------------------------------------------------------
{
  const да = ['помоги сгенерить картинку в телефоне', 'напиши промт', 'промпт для фотки', 'другой ракурс', 'нарисуй их вместе', 'сделай селфи', 'fix this picture', 'draw her'];
  const нет = ['почему Вера злится?', 'что было вчера?', 'перегенерируй ответ', 'генеральный директор кто?', 'кадровый отдел где?', 'withdrawn mood'];
  проверить('вопрос о картинке узнан', да.every(Ф.проКартинку), да.filter(q => !Ф.проКартинку(q)).join());
  проверить('другие вопросы снимки не тянут', !нет.some(Ф.проКартинку), нет.filter(Ф.проКартинку).join());
}

// --- Что видит модель ----------------------------------------------------------------
{
  формы = [];
  const пусто = await Ф.блокСнимков();
  проверить('снимков нет — так и сказано', !пусто.метки.length && /no photos to draw/.test(пусто.текст), пусто);
  формы = [плитка, письмо, лист];
  const все = await Ф.блокСнимков();
  проверить('все снимки: у каждого номер и вид', все.метки.length === 3 && /p3:/.test(все.текст) && /\(draft\)/.test(все.текст) && /gallery/.test(все.текст) && /on the phone of Глеб Грей/.test(все.текст), все.текст);
  проверить('рисовать нечем — сказано', /no picture generator/.test(все.текст));
  const о = await Ф.блокСнимков({ метка: плитка.метка });
  проверить('спросили о снимке — он первый и один подробно', о.метки[0] === плитка.метка && /about p1/.test(о.текст) && (о.текст.match(/In the window now/g) || []).length === 1, о.текст);
  контекст.chatMetadata.tavernosPhotoPrompts = { [плитка.метка]: { промпт: 'red-haired woman on a pier' } };
  проверить('прошлый промпт виден', /last prompt sent to the generator: red-haired woman/.test((await Ф.блокСнимков({ метка: плитка.метка })).текст));
}

// --- Предложение → окно → назад ---------------------------------------------------------
{
  const метки = [плитка.метка, письмо.метка, 'draft'];
  проверить('чужой номер и снимок не с экрана — нельзя', (await Ф.карта({ id: 'p9', wish: 'x' }, метки)).нельзя === 'экран' && (await Ф.карта({ id: '', wish: 'x' }, метки)).нельзя === 'экран');
  проверить('один снимок — номер не обязателен', (await Ф.карта({ id: '', wish: 'x' }, [плитка.метка])).метка === плитка.метка);
  проверить('промпт с кириллицей — нельзя', (await Ф.карта({ id: 'p1', prompt: 'рыжая на пирсе' }, метки)).нельзя === 'английский');
  проверить('менять нечего — нельзя', (await Ф.карта({ id: 'p1', wish: '', people: 'auto' }, метки)).нельзя === 'пусто');

  const к = await Ф.карта({ id: 'p1', people: ['Ада Волк', 'Павел Лис'], looks: [{ name: 'Ада Волк', clothes: 'red dress' }], place: 'a pier', wish: 'warm light', why: 'уютнее' }, метки);
  проверить('карточка: было и стало', к.заголовок === 'Ада на пирсе' && к.было.люди === null && к.было.место === null && к.стало.место === 'a pier' && к.стало.облики[0].внешность === undefined, к);
  const окно = () => К.деталиЕсли(плитка.метка).состояние();
  проверить('до кнопки в окне ничего не меняется', окно().пожелания === '' && окно().люди === null && !Ф.вписано(к));
  await Ф.применить(к);
  const с = окно();
  проверить('вписано: люди, одежда, место, пожелания', с.люди.join() === 'Ада Волк,Павел Лис' && с.облики.find(ч => ч.имя === 'Ада Волк').одежда === 'red dress' && с.место === 'a pier' && с.пожелания === 'warm light', с);
  проверить('вписанное уйдёт генератору', (в => в.пожелания === 'warm light' && в.окружение === 'a pier' && в.вКадре.length === 2)(К.деталиЕсли(плитка.метка).выбор()), К.деталиЕсли(плитка.метка).выбор());
  проверить('карточка знает, что стоит её значение', Ф.вписано(к) && Ф.вписано(JSON.parse(JSON.stringify(к))));
  проверить('следующему вопросу модель видит новое', /wish: warm light/.test((await Ф.блокСнимков({ метка: плитка.метка })).текст));

  К.деталиЕсли(плитка.метка).вписать({ пожелания: 'моё' });
  проверить('игрок поправил — карточка это видит', !Ф.вписано(к));
  const итог = await Ф.откатить(к);
  проверить('откат: своё осталось, остальное как было', итог.пропущено === 1 && окно().пожелания === 'моё' && окно().люди === null && окно().место === null, окно());
  проверить('второй раз откатывать нечего', /Возвращать нечего/.test(await ошибка(() => Ф.откатить(к))));
  await Ф.применить(к);
  проверить('вписать снова', окно().пожелания === 'warm light' && !к.откачено);
  К.деталиЕсли(плитка.метка).вписать({ люди: 'auto', место: null, пожелания: '', облики: [{ имя: 'Ада Волк', внешность: '', одежда: '' }] });
  проверить('всё поменяли — откат ничего не затирает', /уже другое/.test(await ошибка(() => Ф.откатить(к))) && окно().пожелания === '');

  const никого = await Ф.карта({ id: 'p2', people: [] }, метки);
  await Ф.применить(никого);
  проверить('[] — никого в кадре', (в => в.только === true && !в.вКадре.length)(К.деталиЕсли(письмо.метка).выбор()), К.деталиЕсли(письмо.метка).выбор());

  const п = await Ф.карта({ id: 'p1', prompt: 'a red-haired woman, low angle' }, метки);
  await Ф.применить(п);
  проверить('готовый промпт — в окне и в выборе', окно().промпт === 'a red-haired woman, low angle' && К.деталиЕсли(плитка.метка).выбор().готовый.промпт === 'a red-haired woman, low angle');
  const очистить = await Ф.карта({ id: 'p1', prompt: '', wish: 'softer' }, метки);
  await Ф.применить(очистить);
  проверить('пустой промпт — снова пишет HUD', К.деталиЕсли(плитка.метка).выбор().готовый === null && окно().пожелания === 'softer');
  п.стало.промпт = 'рыжая';
  проверить('поправили карточку кириллицей — отказ, окно цело', /английском/.test(await ошибка(() => Ф.применить(п))) && окно().промпт === '');

  const ч = await Ф.карта({ id: 'draft', scene: 'Закат над маяком', wish: 'wide' }, метки);
  await Ф.применить(ч);
  проверить('черновик: описание вписано', лист.что.value === 'Закат над маяком' && Ф.вписано(ч));
  await Ф.откатить(ч);
  проверить('черновик: описание вернулось', лист.что.value === 'Закат');
  проверить('описание чужого снимка не трогаем', (await Ф.карта({ id: 'p1', scene: 'x' }, метки)).нельзя === 'пусто');

  формы = [письмо];
  проверить('снимок пропал с экрана — понятная ошибка', /нет на экране/.test(await ошибка(() => Ф.применить(к))) && !Ф.вписано(к) && Ф.тема(плитка.метка) === null);
  проверить('чужой селектор из чата не исполняется', К.найтиФорму('body *') === null && К.найтиФорму('') === null);
  проверить('модели помним, что предложено', /wish «warm light»/.test(Ф.словами(к)) && /people Ада Волк, Павел Лис/.test(Ф.словами(к)), Ф.словами(к));
}

// --- Промпт на проверке --------------------------------------------------------------------
{
  формы = [плитка];
  К.деталиЕсли(плитка.метка).вписать({ промпт: '', пожелания: '' });
  const { связьФото } = await м('photo-engine.js');
  let позвали = '', ушло = '';
  связьФото.ассистент = ({ метка }) => { позвали = метка; };
  const фото = К.создатьФото({ описание: 'Ада на пирсе', автор: 'Глеб Грей', игрок: false, сообщение: false, люди: [], просмотр: true, метка: плитка.метка }, () => {}, new AbortController().signal,
    async () => ({ supportsPromptReview: true, supportsHudEnglishPrompt: true, async generatePostImage(p, a, b, о) { ушло = await о.reviewImagePrompt('a woman on a pier'); return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='; } }));
  await new Promise(r => setTimeout(r, 30));
  const проверка = К.проверкаСнимка(плитка.метка);
  проверить('промпт на проверке виден ассистенту', проверка?.текст === 'a woman on a pier' && /CHECKING THE PROMPT/.test((await Ф.блокСнимков({ метка: плитка.метка })).текст));
  const слой = document.body.children.find(х => х.className === 'hud-shot-over'), диалог = слой.children[0];
  диалог.children.find(х => х.className === 'hud-shot-help').click();
  проверить('позвали ассистента: окно на месте, рисование ждёт', позвали === плитка.метка && диалог.open && слой.parentElement === document.body && !!К.проверкаСнимка(плитка.метка));
  const О = await м('photo-window.js');
  проверить('сверху окно этого снимка', О.снимокВОкне() === плитка.метка);
  const к = await Ф.карта({ id: 'p1', prompt: 'a red-haired woman on a pier', wish: 'x' }, [плитка.метка]);
  проверить('на проверке предлагаем только промпт', к.проверка === true && Object.keys(к.стало).join() === 'промпт', к);
  await Ф.применить(к);
  проверить('подставлено: в открытом окне новый текст', диалог.open && К.проверкаСнимка(плитка.метка).текст === 'a red-haired woman on a pier');
  диалог.close('ok');
  await фото;
  проверить('рисуем по исправленному', ушло === 'a red-haired woman on a pier' && !К.проверкаСнимка(плитка.метка), ушло);
  проверить('окно закрыто: слоя и слежения за клавишами нет', !слой.parentElement && !клавиши.length && О.снимокВОкне() === '');
  проверить('проверка кончилась — карточка об этом скажет', /уже не проверяют/.test(await ошибка(() => Ф.применить(к))));
}

// --- Окно картинки под ассистентом ---------------------------------------------------------
{
  const О = await м('photo-window.js');
  const нажать = (key, target) => { const e = { key, target, preventDefault() {}, стоп: false, stopPropagation() { this.стоп = true; } }; [...клавиши].forEach(f => f(e)); return e; };
  let закрыто = 0;
  const одно = О.окноПоверх('a', 'A', { метка: () => 'первый', мимо: true }), другое = О.окноПоверх('b', 'B', { метка: () => 'второй' });
  одно.onclose = () => закрыто++;
  одно.show(); другое.show();
  проверить('два окна: сверху последнее', О.снимокВОкне() === 'второй' && клавиши.length === 1);
  const уАссистента = new Узел('input');
  нажать('Escape', уАссистента);
  проверить('Escape у ассистента окно не закрывает', другое.open && одно.open);
  нажать('Escape', document.body);
  проверить('Escape закрывает верхнее', !другое.open && одно.open && О.снимокВОкне() === 'первый');
  проверить('стрелка с пустого места до Таверны не доходит', нажать('ArrowRight', document.body).стоп);
  const нажатьПо = (у) => { одно.слой.dispatchEvent({ type: 'pointerdown', target: у }); одно.слой.dispatchEvent({ type: 'click', target: у }); };
  нажатьПо(одно);
  проверить('нажатие по окну его не закрывает', одно.open);
  О.потесниться({ left: 830, right: 1260, top: 60, bottom: 720 });
  проверить('компьютер: окно слева от ассистента', одно.слой.style.padding === '0px 450px 0px 0px', одно.слой.style.padding);
  globalThis.innerWidth = 375; globalThis.innerHeight = 812;
  О.потесниться({ left: 11, right: 364, top: 233, bottom: 736 });
  проверить('телефон: окно над ассистентом', одно.слой.style.padding === '0px 0px 579px 0px', одно.слой.style.padding);
  О.потесниться({ left: 0, right: 375, top: 40, bottom: 812 });
  проверить('места не осталось — окно на весь экран', одно.слой.style.padding === '0px 0px 0px 0px', одно.слой.style.padding);
  // Остальные окна HUD: сбоку есть место — рядом, на телефоне их не трогаем.
  const правка = new Узел('div'), прежниеФормы = формы;
  правка.подходит = (s) => /hud-be-overlay/.test(s); формы = [правка];
  проверить('телефон: чужое окно не сдвинуть — сверху тот, кого открыли последним', О.потесниться({ left: 11, right: 364, top: 233, bottom: 736 }) === false && !правка.style.paddingRight && !правка.style.paddingLeft);
  globalThis.innerWidth = 1280; globalThis.innerHeight = 800;
  проверить('компьютер: чужое окно встаёт слева от ассистента', О.потесниться({ left: 830, right: 1260, top: 70, bottom: 730 }) === true && правка.style.paddingRight === '462px' && !правка.style.paddingLeft, правка.style.paddingRight);
  проверить('ассистент слева — окно справа', О.потесниться({ left: 20, right: 450, top: 70, bottom: 730 }) === true && правка.style.paddingLeft === '462px' && !правка.style.paddingRight, правка.style.paddingLeft);
  проверить('ассистент закрыт — окно на своём месте', О.потесниться(null) === false && !правка.style.paddingLeft && !правка.style.paddingRight);
  формы = прежниеФормы;
  О.потесниться(null);
  нажатьПо(одно.слой);
  проверить('нажатие мимо закрывает, один раз', !одно.open && закрыто === 1 && !клавиши.length);
  одно.close();
  проверить('закрытое второй раз не закрыть', закрыто === 1);
  globalThis.innerWidth = 1280; globalThis.innerHeight = 800;
}

// --- Вкладку телефона ещё не открывали ------------------------------------------------------
{
  const { связьФото } = await м('photo-engine.js');
  формы = []; let раз = 0;
  связьФото.телефоны = () => { раз++; формы = [плитка]; };
  проверить('снимки закрытой вкладки собраны', (await Ф.блокСнимков()).метки.join() === плитка.метка && раз > 0);
  формы = [];
  проверить('карточку перерисовали — снимок нашёлся', К.найтиФорму(плитка.метка) === плитка);
  delete связьФото.телефоны;
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
