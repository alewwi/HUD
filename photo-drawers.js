// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Кто рисует фото телефона, когда Phone-ST не нужен:
//  1) расширение для картинок, которое уже стоит и настроено. Если оно отдаёт
//     свои модули (Nya-Imagen, Inline Image Generation, SP Imagen) — рисует оно
//     само, со своим стилем, лицами и гардеробом. SLAY Images и «Inline Image
//     Generation» одним файлом ничего наружу не отдают: HUD берёт их настройки
//     (адрес, ключ, модель, стиль, лица) и спрашивает тот же сервис сам;
//  2) Image Generation самой Таверны.
// Чужие настройки HUD только читает. Ключи никуда, кроме адреса из тех же
// настроек, не уходят и в журнал не пишутся.
//
// Рисовальщик: { вид: 'ext' | 'tavern', имя, готов, почему, генератор, формат, нарисовать(заказ) → адрес }
// генератор — сервис и модель картинок, как их назвать текстовой модели; формат — чем писать ей промпт (photo-prompt.js).
// Заказ: { промпт, снимок, лица, имена, signal, статус, проверить(текст) → текст }.
import { т } from './i18n.js?v=23.91.24-species.1';
import { namesLikelySame } from './names.js?v=23.91.24-species.1';
import { фотоПоИмени, getUserAvatarUrl, полнаяКартинка } from './avatars.js?v=23.91.24-species.1';
import { имяИгрока } from './phone-owner.js?v=23.91.24-species.1';
import { подГенератор, латиницей, назван, лишнийЧеловек } from './photo-prompt.js?v=23.91.24-species.1';

const строка = v => String(v ?? '').trim();
// Имя сервиса называем, только когда оно что-то говорит о модели: «openai» в расширениях — любой похожий адрес.
const СЕРВИСЫ = { novelai: 'NovelAI', naistera: 'Naistera' };
const СЕРВИСЫ_ТАВЕРНЫ = { novel: 'NovelAI', openai: 'OpenAI', google: 'Google', bfl: 'Black Forest Labs', xai: 'xAI', zai: 'Z.AI', stability: 'Stability AI' };
const контекст = () => { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };
const настройкиРасширений = () => контекст()?.extensionSettings || globalThis.extension_settings || {};
// Абсолютный путь из модуля HUD; в тестах подменяется.
let загрузитьМодуль = путь => import(путь);
export function задатьЗагрузкуМодулей(f) { загрузитьМодуль = f || (путь => import(путь)); безМодулей.clear(); чейКод.clear(); }

export const отменено = () => new DOMException(т('Генерация отменена'), 'AbortError');
const пауза = (мс, signal) => new Promise((ok, no) => {
  if (signal?.aborted) { no(отменено()); return; }
  const стоп = () => { clearTimeout(t); no(отменено()); };
  const t = setTimeout(() => { signal?.removeEventListener('abort', стоп); ok(); }, мс);
  signal?.addEventListener('abort', стоп, { once: true });
});

// ---------------------------------------------------------------------------
// Картинки-референсы
// ---------------------------------------------------------------------------

const МАКС_СТОРОНА = 1024;
const вDataURL = blob => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result || ''));
  r.onerror = () => no(r.error);
  r.readAsDataURL(blob);
});
/** Адрес, путь или голый base64 → data:-адрес не крупнее 1024 px. Не вышло — ''. */
export async function картинкаДанными(источник, signal) {
  let s = строка(источник);
  if (!s) return '';
  if (/^[A-Za-z0-9+/=\s]{200,}$/.test(s)) s = 'data:image/png;base64,' + s.replace(/\s/g, '');
  try {
    // «user/images/…» без слэша — путь от корня Таверны.
    const адрес = /^(?:data:|blob:|https?:|\/)/i.test(s) ? s : '/' + s;
    const ответ = await fetch(адрес, { signal });
    if (!ответ.ok) return '';
    const blob = await ответ.blob();
    if (!/^image\//.test(blob.type) || !blob.size) return '';
    if (typeof createImageBitmap !== 'function' || blob.size < 300000 && /jpeg|png|webp/.test(blob.type)) return await вDataURL(blob);
    const bmp = await createImageBitmap(blob);
    const к = Math.min(1, МАКС_СТОРОНА / Math.max(bmp.width, bmp.height));
    const холст = document.createElement('canvas');
    холст.width = Math.max(1, Math.round(bmp.width * к));
    холст.height = Math.max(1, Math.round(bmp.height * к));
    const г = холст.getContext('2d');
    г.fillStyle = '#fff';
    г.fillRect(0, 0, холст.width, холст.height);
    г.drawImage(bmp, 0, 0, холст.width, холст.height);
    bmp.close?.();
    return холст.toDataURL('image/jpeg', 0.9);
  } catch (e) {
    if (signal?.aborted) throw отменено();
    return '';
  }
}

// Картинки, которые Таверна ставит, когда своей аватарки нет. Генератор принял бы такой
// силуэт за лицо. Файл персонажа — копия силуэта, обрезанная под портрет, поэтому
// сверяем не адрес, а саму картинку: уменьшенную, с той же обрезкой по центру.
const СИЛУЭТЫ = ['/img/ai4.png', '/img/user-default.png'];
let образцы = null;
const СВЕРКА_Ш = 24, СВЕРКА_В = 32;
function точки(bmp, доля = 0) {
  const холст = document.createElement('canvas');
  холст.width = СВЕРКА_Ш; холст.height = СВЕРКА_В;
  const г = холст.getContext('2d', { willReadFrequently: true });
  г.fillStyle = '#fff'; г.fillRect(0, 0, СВЕРКА_Ш, СВЕРКА_В);
  const ш = доля ? Math.min(bmp.width, bmp.height * доля) : bmp.width, в = доля ? Math.min(bmp.height, bmp.width / доля) : bmp.height;
  г.drawImage(bmp, (bmp.width - ш) / 2, (bmp.height - в) / 2, ш, в, 0, 0, СВЕРКА_Ш, СВЕРКА_В);
  return г.getImageData(0, 0, СВЕРКА_Ш, СВЕРКА_В).data;
}
/** Это силуэт-заглушка Таверны, а не чьё-то лицо? Не вышло сравнить — считаем лицом. */
export async function этоСилуэт(данные) {
  const s = строка(typeof данные === 'string' ? данные : данные?.image);
  if (!s || typeof createImageBitmap !== 'function') return false;
  try {
    const взять = async адрес => createImageBitmap(await (await fetch(адрес)).blob());
    образцы ||= Promise.all(СИЛУЭТЫ.map(а => взять(а).catch(() => null)));
    const bmp = await взять(/^(?:data:|blob:|\/)/i.test(s) ? s : 'data:image/png;base64,' + s.replace(/\s/g, ''));
    const своё = точки(bmp), доля = bmp.width / bmp.height;
    bmp.close?.();
    return (await образцы).some(о => {
      if (!о) return false;
      const т = точки(о, доля);
      let разница = 0;
      for (let i = 0; i < т.length; i++) разница += Math.abs(т[i] - своё[i]);
      return разница / т.length < 5;
    });
  } catch (_) { return false; }
}
/** Аватарка как лицо для генератора; силуэт вместо аватарки не отдаём. */
async function лицоДанными(путь, signal) {
  const данные = await картинкаДанными(путь, signal);
  return данные && await этоСилуэт(данные) ? '' : данные;
}

/** Карточки открытого чата: { имя, аватар }. В группе — все участники. */
export function карточкиЧата(ctx = контекст()) {
  if (!ctx) return [];
  const все = Array.isArray(ctx.characters) ? ctx.characters : [];
  const группа = ctx.groupId ? (ctx.groups || []).find(g => String(g?.id) === String(ctx.groupId)) : null;
  const свои = группа ? (группа.members || []).map(a => все.find(c => c?.avatar === a)) : [все[ctx.characterId]];
  return свои.filter(c => строка(c?.name)).map(c => ({ имя: строка(c.name), аватар: строка(c.avatar) }));
}
const лицоКарточки = имя => {
  const к = карточкиЧата().find(c => c.имя === имя);
  return к?.аватар && к.аватар !== 'none' ? '/characters/' + encodeURIComponent(к.аватар) : '';
};
const лицоИгрока = () => строка(полнаяКартинка(getUserAvatarUrl()));
// Аватарка контакта из HUD. Лицо карточки или игрока за чужое не выдаём.
const лицоКонтакта = имя => {
  const url = строка(полнаяКартинка(фотоПоИмени(имя)));
  return url && url !== лицоИгрока() ? url : '';
};

// ---------------------------------------------------------------------------
// Расширения с модулями
// ---------------------------------------------------------------------------

const ПАПКА_КАРТИНОК = /imag|iig|draw|pict|paint|wardrobe|картин|изображ|рисов|(?:^|[^a-z])art(?:[^a-z]|$)/i;
// Папки без модулей: второй раз не спрашиваем, чтобы не сыпать 404 в консоль.
const безМодулей = new Set();
// Расширения одним файлом → где лежат их настройки.
const НАСТРОЙКИ_ФАЙЛА = { slay: 'slay_image_gen', iig: 'inline_image_gen' };
const чейКод = new Map();
/**
 * Чьё это расширение — по его собственному коду: папку могли переименовать, а
 * сборок много. 'slay' | 'iig' | '' (не из них); null — код не прочитался.
 */
async function поКоду({ папка, файл }) {
  if (чейКод.has(папка)) return чейКод.get(папка);
  let итог = null;
  try {
    const ответ = await fetch(`/scripts/extensions/${папка}/${файл}`);
    if (ответ.ok) {
      const к = /\bMODULE_NAME\s*=\s*['"`](slay_image_gen|inline_image_gen)['"`]/.exec(await ответ.text())?.[1];
      итог = к === НАСТРОЙКИ_ФАЙЛА.slay ? 'slay' : к ? 'iig' : '';
    }
  } catch (_) { итог = null; }
  if (итог !== null) чейКод.set(папка, итог);
  return итог;
}

/** Все включённые сторонние расширения; похоже — по папке или названию видно, что про картинки. */
async function папкиРасширений() {
  try {
    const ext = await загрузитьМодуль('/scripts/extensions.js');
    const выкл = ext.extension_settings?.disabledExtensions;
    return (Array.isArray(ext.extensionNames) ? ext.extensionNames : [])
      .filter(имя => String(имя).startsWith('third-party/') && !(Array.isArray(выкл) && выкл.includes(имя)))
      .map(имя => {
        let м = null;
        try { м = ext.getExtensionManifest?.(имя) || null; } catch (_) { м = null; }
        // NFKC: названия любят писать «фигурными» буквами (𝓘𝓶𝓪𝓰𝓮).
        const название = строка(м?.display_name).normalize('NFKC').replace(/[^\p{L}\p{N} .&+'’-]/gu, '').replace(/\s+/g, ' ').trim();
        const файл = /^[\w./-]+\.js$/.test(строка(м?.js)) && !строка(м.js).includes('..') ? строка(м.js) : 'index.js';
        return { папка: String(имя), название, файл, похоже: ПАПКА_КАРТИНОК.test(String(имя).slice(12) + ' ' + название) };
      });
  } catch (_) { return []; }
}

const поИсточнику = { персонаж: /(?:^|-)char(?:-|$)/, игрок: /(?:^|-)user(?:-|$)/ };
const своёЛицо = (реф, кто) => поИсточнику[кто].test(String(реф?.source || ''));

async function рисовальщикМодулей({ папка, название }) {
  if (безМодулей.has(папка)) return null;
  const адрес = файл => `/scripts/extensions/${папка}/src/${файл}.js`;
  const взять = async файл => { try { return await загрузитьМодуль(адрес(файл)); } catch (_) { return null; } };
  const pipeline = await взять('pipeline');
  if (typeof pipeline?.generateImageWithRetry !== 'function') {
    // Запоминаем только «такого файла нет»: сбой связи не должен прятать расширение до перезагрузки.
    const нетФайла = pipeline || await fetch(адрес('pipeline')).then(о => о.status === 404, () => false);
    if (нетФайла) безМодулей.add(папка);
    return null;
  }
  const [настройки, провайдеры, parser, references] = await Promise.all(['settings', 'providers', 'parser', 'references'].map(взять));
  let s = null;
  try { s = настройки?.getSettings?.() || null; } catch (_) { s = null; } // мост SP Imagen ещё не поднялся
  const имя = название || папка.slice(12);
  const нет = почему => ({ вид: 'ext', папка, имя, готов: false, почему, ...подГенератор() });
  if (!s) return нет(т('Расширение ещё не загрузилось'));
  if (s.spiConnect === true) {
    return {
      вид: 'ext', папка, имя, готов: !!строка(s.apiKey), почему: строка(s.apiKey) ? '' : т('В расширении не выбран художник или нет ключа'),
      // Промпт под свой генератор SP Imagen пишет сама («режиссёр»): ей нужно обычное описание.
      ...подГенератор(), самПишет: true,
      // SP Imagen сама дописывает промпт и ведёт очередь. Внешность она берёт из
      // своей библиотеки по имени в тексте — а имя автора селфи в промпт могло не попасть.
      async нарисовать({ промпт, лица, signal, статус, проверить }) {
        const текст = await проверить(промпт + подписьЛюдей(промпт, лица));
        return адресКартинки(await pipeline.generateImageWithRetry(текст, '', понятныйХод(статус), { providerSettings: { ...s }, aspectRatio: '1:1', wardrobeMode: 'description', signal }));
      },
    };
  }
  if (typeof провайдеры?.resolveActiveProvider !== 'function') return нет(т('Эта версия расширения не отдаёт генератор'));
  let почему = '';
  try { провайдеры.validateSettings?.(s); } catch (e) {
    // Расширение объясняется по-английски и списком — говорим первым делом главное и на языке HUD.
    const ч = строка(e?.message);
    почему = /api key/i.test(ч) ? т('В расширении нет ключа')
      : /endpoint|url/i.test(ч) ? т('В расширении нет адреса сервиса')
        : /model/i.test(ч) ? т('В расширении не выбрана модель') : ч || т('Расширение не настроено');
  }
  const провайдер = (() => { try { return провайдеры.resolveActiveProvider(s); } catch (_) { return null; } })();
  if (!провайдер && !почему) почему = т('Расширение не настроено');
  const модель = s.apiType === 'naistera' ? s.naisteraModel : s.apiType === 'novelai' ? s.novelaiModel : s.model;
  return {
    вид: 'ext', папка, имя, готов: !почему, почему, ...подГенератор(СЕРВИСЫ[s.apiType], модель),
    нарисовать: заказ => черезПровайдера({ s, провайдер, провайдеры, parser, references, взять }, заказ),
  };
}

/** Люди без карточки в Таверне: отправитель или вписанный и остальные названные. */
const контакты = лица => [лица.контакт, ...(лица.прочие || [])].filter(Boolean);

/** « People in the picture: Gleb Grey.» — кого HUD видит в кадре, а промпт не назвал. */
export function подписьЛюдей(промпт, лица) {
  const слова = s => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
  const есть = слова(промпт);
  const люди = [лица.карточка, лица.игрок ? имяИгрока() : '', ...контакты(лица)].map(латиницей)
    .filter((и, i, все) => и && !есть.includes(слова(и)) && все.indexOf(и) === i);
  return люди.length ? `${/[.!?]\s*$/.test(промпт) ? '' : '.'} ${люди.length > 1 ? 'People' : 'Person'} in the picture: ${люди.join(', ')}.` : '';
}

const понятныйХод = статус => текст => { if (typeof текст === 'string' && /[а-яё]/i.test(текст)) статус?.(текст); };

/** Картинка по правилам кадра: настройки расширения — копией, живые не меняются. */
async function черезПровайдера({ s, провайдер, провайдеры, parser, references, взять }, { промпт, лица, имена, signal, статус, проверить }) {
  const персонаж = !!лица.карточка, игрок = !!лица.игрок;
  const копия = {
    ...s,
    sendCharAvatar: персонаж, naisteraSendCharAvatar: персонаж, swSendOutfitImageBot: персонаж,
    sendUserAvatar: игрок, naisteraSendUserAvatar: игрок, swSendOutfitImageUser: игрок,
    imageContextEnabled: false, overrideAspectRatio: false, overrideImageSize: false,
  };
  const options = { providerSettings: копия, aspectRatio: '1:1', signal };
  const сРефами = провайдер.supportsReferences?.(копия) !== false;
  const возможности = (() => { try { return провайдер.capabilities || {}; } catch (_) { return {}; } })();
  let предел = Number.isFinite(возможности.referencesMaxCount) ? возможности.referencesMaxCount : 8;
  if (провайдер.id === 'gemini') {
    const caps = провайдеры.getGeminiCapabilities ? провайдеры : await взять('providers/caps');
    try { предел = Number(caps?.getGeminiCapabilities?.(копия.model)?.maxReferences) || предел; } catch (_) { /* предел провайдера */ }
  }
  // Люди из списков расширения — по именам исходного описания, до перевода.
  let люди = [];
  try { люди = [...(parser?.getMatchedAdditionalReferences?.(имена) || [])].filter(р => !лишнийЧеловек(р?.name, лица)); } catch (_) { люди = []; }
  const видели = new Set();
  люди = люди.filter(р => { const к = JSON.stringify([р?.name, р?.imagePath]); if (!р || видели.has(к)) return false; видели.add(к); return true; });
  for (const [i, кто] of (сРефами ? контакты(лица) : []).entries()) {
    if (люди.some(р => р.imagePath && namesLikelySame(строка(р.name), кто))) continue;
    const фото = await лицоДанными(лицоКонтакта(кто), signal);
    const имя = латиницей(кто) || (i ? 'another person' : 'the main person');
    if (фото) люди.unshift({ id: 'tavernos-contact' + (i || ''), name: имя, description: `${имя}: keep this face and hair`, imagePath: фото, priority: 100 - i });
  }
  if (typeof parser?.filterPromptReferences === 'function') { try { люди = parser.filterPromptReferences(люди, сРефами); } catch (_) { /* как есть */ } }
  let рефы = [];
  if (сРефами && предел > 0 && typeof провайдер.collectReferences === 'function') {
    рефы = await провайдер.collectReferences({ prompt: промпт, matchedAdditionalRefs: люди, providerOptions: options }) || [];
    if (signal.aborted) throw отменено();
    // Провайдеры Inline Image Generation смотрят в живые настройки: лишние лица убираем сами.
    рефы = рефы.filter(р => !((своёЛицо(р, 'персонаж') && !персонаж) || (своёЛицо(р, 'игрок') && !игрок)));
    // Аватарки нет — расширение прислало бы силуэт Таверны. Свои референсы расширения не трогаем.
    const силуэты = await Promise.all(рефы.map(этоСилуэт));
    рефы = рефы.filter((_, i) => !силуэты[i]);
    const формат = возможности.referencesFormat;
    // Nya-Imagen отдаёт лица голыми строками (кроме Gemini): чьи они, не видно, зато
    // наши «кого слать» она уже учла. Пусто — добавляем сами, в том же виде.
    const строками = рефы.length ? рефы.some(р => typeof р === 'string') : провайдер.id !== 'gemini';
    if (провайдер.id !== 'novelai' && (формат === 'base64' || формат === 'dataUrl') && !(строками && рефы.length)) {
      for (const [кто, надо, путь, подпись] of [
        ['игрок', игрок, лицоИгрока, 'the player'], ['персонаж', персонаж, () => лицоКарточки(лица.карточка), латиницей(лица.карточка) || 'the main character'],
      ]) {
        if (!надо || рефы.some(р => своёЛицо(р, кто))) continue;
        const фото = await лицоДанными(путь(), signal);
        if (!фото) continue;
        const данные = формат === 'base64' ? фото.slice(фото.indexOf(',') + 1) : фото;
        рефы.unshift(строками ? данные : { image: данные, description: `${подпись}: keep this face and hair`, source: кто === 'игрок' ? 'user' : 'char' });
      }
    }
    const одни = new Set();
    рефы = рефы.filter(р => { const к = typeof р === 'string' ? р : р?.image; if (!к || одни.has(к)) return false; одни.add(к); return true; }).slice(0, предел);
  }
  // Описания внешности из библиотеки расширения — как в его собственных запросах.
  let текст = промпт, блокЛиц = '';
  try {
    if (typeof references?.buildActiveCharacterLibraryPromptBlock === 'function' && провайдер.id !== 'gemini' && сРефами && (персонаж || игрок)) {
      const блок = строка(await references.buildActiveCharacterLibraryPromptBlock(копия, промпт));
      if (блок) текст += '\n\n' + блок;
    } else if (typeof references?.buildCharacterDescriptionPromptBlock === 'function' && /^(?:naistera|novelai)$/.test(s.apiType) && (персонаж || игрок)) {
      блокЛиц = await references.buildCharacterDescriptionPromptBlock({ includeChar: персонаж, includeUser: игрок, references: рефы, mode: s.apiType === 'novelai' ? s.novelaiCharacterDescriptionsMode : s.naisteraCharacterDescriptionsMode }, копия) || '';
    }
  } catch (_) { /* без описаний */ }
  текст = await проверить(текст);
  const wrapStyle = !(s.apiType === 'novelai' || (s.apiType === 'naistera' && /novelai/i.test(String(s.naisteraModel || ''))));
  return сПовторами({ сколько: s.maxRetries, ждать: s.retryDelay, signal, статус }, async () => адресКартинки(await провайдер.generate({
    prompt: текст, style: '', references: рефы,
    options: { ...options, matchedAdditionalRefs: люди, characterDescriptionPromptBlock: блокЛиц, wrapStyle },
  })));
}

/** Повторы — сколько разрешено в самом расширении, и только там, где сервис не нарисовал. */
async function сПовторами({ сколько, ждать, signal, статус }, дело) {
  const всего = Math.max(0, Math.min(5, Math.floor(Number(сколько)) || 0));
  for (let раз = 0; ; раз++) {
    if (signal.aborted) throw отменено();
    if (раз) статус?.(т('Сервис занят, пробую ещё раз…'));
    try {
      const итог = await дело();
      if (signal.aborted) throw отменено();
      return итог;
    } catch (e) {
      if (signal.aborted) throw отменено();
      if (раз >= всего || !можноПовторить(e)) throw e;
      await пауза(Math.min(60000, Math.max(500, Number(ждать) || 1000) * 2 ** раз), signal);
    }
  }
}
// Обрыв связи и тайм-аут не повторяем: картинка могла быть уже оплачена.
const можноПовторить = e => {
  const код = Number(e?.status) || 0;
  if (код) return [429, 500, 502, 503, 504].includes(код);
  return e?.retryable === true && !/^(?:timeout|network)$/i.test(String(e?.code || ''));
};

/** Ответ генератора → адрес картинки; ролик — его обложка. */
function адресКартинки(итог) {
  if (typeof итог === 'string') return /^[A-Za-z0-9+/=\s]{200,}$/.test(итог) ? картинкаИзBase64(итог) : итог.trim();
  if (итог?.kind === 'video') return строка(итог.posterDataUrl);
  return строка(итог?.dataUrl || итог?.url);
}
const ПОДПИСИ_ФАЙЛОВ = [[/^\/9j/, 'jpeg'], [/^UklGR/, 'webp'], [/^R0lG/, 'gif']];
export function картинкаИзBase64(b64) {
  const чистый = String(b64 || '').replace(/\s/g, '');
  if (/^data:/i.test(чистый)) return чистый;
  return `data:image/${(ПОДПИСИ_ФАЙЛОВ.find(([п]) => п.test(чистый)) || [, 'png'])[1]};base64,${чистый}`;
}

// ---------------------------------------------------------------------------
// Расширения одним файлом: их сервис, ключ, модель и лица — запрос делает HUD
// ---------------------------------------------------------------------------

const NAISTERA = 'https://naistera.org';
const безХвоста = (адрес, хвост) => строка(адрес).replace(/\/+$/, '').replace(хвост, '').replace(/\/+$/, '');
const базаOpenAI = адрес => безХвоста(адрес, /\/v1(?:\/(?:images\/(?:generations|edits)|models|chat\/completions))?$/i);
const базаGemini = адрес => безХвоста(адрес, /\/v1(?:beta)?(?:\/models.*)?$/i);
const базаNaistera = адрес => {
  const чистый = безХвоста(адрес, /\/api\/generate$/i);
  // Адрес другого сервиса остался от прошлого выбора — у Naistera он свой.
  return /naistera/i.test(чистый) ? чистый : NAISTERA;
};
const путьМодели = модель => {
  const части = строка(модель).replace(/^models\//, '').split('/');
  if (части.some(ч => !ч || ч === '.' || ч === '..')) throw new Error(т('Неверное имя модели в расширении'));
  return части.map(encodeURIComponent).join('/');
};

/** Настройки расширения одним видом. null — расширением не пользовались. */
export function подключениеОдногоФайла(кто, s) {
  if (!s || typeof s !== 'object') return null;
  const слей = кто === 'slay';
  const тип = строка(s.apiType) || 'openai';
  const модель = тип === 'naistera' ? (строка(s.naisteraModel).toLowerCase().replace(/[-_\s]+/g, ' ') || 'grok')
    : тип === 'novelai' ? (слей && s.novelModel === 'custom' ? строка(s.novelCustomModel) : строка(s.novelModel)) || (слей ? 'nai-diffusion-5-full' : 'nai-diffusion-4-5-full')
      : строка(s.model);
  const ключ = строка(s.apiKey).replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '');
  let почему = '';
  if (!['openai', 'gemini', 'naistera', 'novelai', ...(слей ? ['custom'] : [])].includes(тип)) почему = т('Неизвестный сервис в расширении');
  else if (тип === 'novelai') почему = ''; // ключ NovelAI — из Таверны, проверяем отдельно
  else if (!ключ) почему = т('В расширении нет ключа');
  else if (/[^\x21-\x7e]/.test(ключ)) почему = т('В ключе расширения есть лишние знаки');
  else if (тип !== 'naistera' && !строка(s.endpoint)) почему = т('В расширении нет адреса сервиса');
  else if (!модель && !(тип === 'custom' && s.customBodyFormat !== 'edits')) почему = т('В расширении не выбрана модель');
  return { кто, тип, модель, ключ, почему, s };
}

// Лица, загруженные в само расширение: для этой карточки, чата или общие. Только чтение.
function лицаРасширения({ кто, s }) {
  const ctx = контекст();
  const карточка = карточкиЧата(ctx)[0];
  if (кто === 'slay') {
    const группа = ctx?.groupId;
    const набор = имя => s.perCharacterRefs?.[имя] || null;
    return {
      персонаж: имя => набор(имя)?.charRef || (группа ? null : s.charRef),
      игрок: () => (группа ? s.slayGroupRefs?.[группа]?.userRef : (набор(карточка?.имя) || s).userRef),
      люди: () => (группа ? карточкиЧата(ctx).flatMap(к => набор(к.имя)?.npcReferences || []) : (набор(карточка?.имя) || s).npcReferences) || [],
    };
  }
  const владелец = ctx?.groupId ? 'group:' + ctx.groupId : 'character:' + (карточка?.аватар || '');
  const уровень = строка(s.refScope);
  const набор = (уровень === 'per-chat' && ctx?.chatMetadata?.iig_refs) || (уровень !== 'global' && уровень && s.characterRefs?.[владелец]) || s;
  return { персонаж: () => набор.charRef, игрок: () => набор.userRef, люди: () => набор.npcReferences || [] };
}
const файлРефа = р => строка(р?.imagePath || р?.imageBase64 || р?.imageData);

/** Лица для запроса: [{ данные, подпись }], не больше четырёх. */
async function собратьЛица(подкл, { лица, имена }, signal) {
  const свои = лицаРасширения(подкл), список = [];
  if (лица.карточка) список.push([файлРефа(свои.персонаж(лица.карточка)), лицоКарточки(лица.карточка), латиницей(лица.карточка) || 'the main character']);
  if (лица.игрок) список.push([файлРефа(свои.игрок()), лицоИгрока(), 'the player']);
  const естьРеф = new Set();
  for (const р of свои.люди()) {
    const псевдонимы = строка(р?.name).split(',').map(строка).filter(Boolean);
    if (!файлРефа(р) || лишнийЧеловек(р?.name, лица) || !псевдонимы.some(и => назван(имена, и))) continue;
    псевдонимы.forEach(и => естьРеф.add(и));
    список.push([файлРефа(р), '', латиницей(псевдонимы[0]) || 'this person']);
  }
  for (const [i, кто] of контакты(лица).entries()) {
    if (![...естьРеф].some(и => namesLikelySame(и, кто))) список.push(['', лицоКонтакта(кто), латиницей(кто) || (i ? 'another person' : 'the main person')]);
  }
  const итог = [];
  for (const [первый, запасной, подпись] of список) {
    if (итог.length >= 4) break;
    const данные = await картинкаДанными(первый, signal) || await лицоДанными(запасной, signal);
    if (данные && !итог.some(и => и.данные === данные)) итог.push({ данные, подпись });
  }
  return итог;
}
const подписиЛиц = лица => (лица.length ? лица.map((л, i) => `Reference image ${i + 1} shows ${л.подпись}: keep this face and hair exactly.`).join('\n') + '\nUse every reference only for its own person. Draw the scene below.\n\n' : '');

const стильSlay = s => строка(s.slayStyle).replace(/^\[\s*style\s*:\s*([\s\S]*)\]$/i, '$1');
const соСтилем = (промпт, стиль) => (стиль ? `[STYLE: ${стиль}]\n\n${промпт}` : промпт);

class ОшибкаСервиса extends Error { constructor(текст, status) { super(текст); this.status = status; } }
const причина = текст => {
  try {
    const д = JSON.parse(текст);
    const п = д?.error?.message ?? д?.error ?? д?.message ?? д?.detail;
    return строка(typeof п === 'string' ? п : п ? JSON.stringify(п) : '');
  } catch (_) { return /<html|<!doctype/i.test(текст) ? '' : строка(текст); }
};
const ПРЕДЕЛ_ОЖИДАНИЯ = 5 * 60000;
async function спросить(url, { ключ, тело, заголовки = {}, signal }) {
  const с = new AbortController();
  let вышлоВремя = false;
  const стоп = () => с.abort();
  if (signal.aborted) throw отменено();
  signal.addEventListener('abort', стоп, { once: true });
  const t = setTimeout(() => { вышлоВремя = true; с.abort(); }, ПРЕДЕЛ_ОЖИДАНИЯ);
  try {
    const форма = typeof FormData !== 'undefined' && тело instanceof FormData;
    const ответ = await fetch(url, {
      method: 'POST', signal: с.signal, body: форма ? тело : JSON.stringify(тело),
      headers: { ...(форма ? {} : { 'Content-Type': 'application/json' }), ...(ключ ? { Authorization: 'Bearer ' + ключ } : {}), ...заголовки },
    });
    const текст = await ответ.text();
    if (!ответ.ok) {
      const почему = причина(текст).split(ключ || '\u0000').join('…').slice(0, 300);
      const общее = [401, 403].includes(ответ.status) ? т('Сервис картинок не принял ключ') : ответ.status === 402 ? т('На счёте сервиса картинок нет денег') : т('Сервис картинок ответил ошибкой');
      throw new ОшибкаСервиса(`${общее} (${ответ.status})${почему ? ': ' + почему : ''}`, ответ.status);
    }
    try { return JSON.parse(текст); } catch (_) { throw new Error(т('Сервис картинок ответил непонятно. Проверьте адрес в расширении.')); }
  } catch (e) {
    if (signal.aborted) throw отменено();
    if (вышлоВремя) throw new Error(т('Сервис картинок не ответил за 5 минут'));
    if (e instanceof TypeError) throw new Error(т('Нет связи с сервисом картинок. Проверьте адрес в расширении и интернет.'));
    throw e;
  } finally { clearTimeout(t); signal.removeEventListener('abort', стоп); }
}

/** Картинка из ответа вида chat/completions или images: data-адрес, ссылка или ''. */
export function картинкаИзОтвета(д) {
  const м = д?.choices?.[0]?.message;
  const изЧасти = ч => (typeof ч === 'string' ? ч : ч?.image_url?.url || (typeof ч?.image_url === 'string' ? ч.image_url : '') || ч?.url || (ч?.b64_json && картинкаИзBase64(ч.b64_json))
    || (ч?.source?.data && `data:${ч.source.media_type || 'image/png'};base64,${ч.source.data}`) || '');
  if (м) {
    for (const ч of Array.isArray(м.images) ? м.images : []) { const к = изЧасти(ч); if (к) return к; }
    if (Array.isArray(м.content)) for (const ч of м.content) { if (ч?.type === 'text') continue; const к = изЧасти(ч); if (к) return к; }
    const текст = typeof м.content === 'string' ? м.content : (Array.isArray(м.content) ? м.content.map(ч => ч?.text || '').join('\n') : '');
    const внутри = /data:image\/[\w.+-]+;base64,[A-Za-z0-9+/=]+/.exec(текст)?.[0] || /!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/.exec(текст)?.[1] || /https?:\/\/\S+\.(?:png|jpe?g|webp|gif)(?:\?[^\s)"']*)?/i.exec(текст)?.[0];
    if (внутри) return внутри;
    if (м.image_url) { const к = изЧасти(м); if (к) return к; }
  }
  const п = Array.isArray(д?.data) ? д.data[0] : null;
  if (п) return п.b64_json ? картинкаИзBase64(п.b64_json) : строка(п.url);
  for (const ч of д?.candidates?.[0]?.content?.parts || []) {
    const к = ч?.inlineData || ч?.inline_data;
    if (к?.data) return `data:${к.mimeType || к.mime_type || 'image/png'};base64,${к.data}`;
  }
  return строка(д?.data_url && д.media_kind === 'video' ? д.poster_data_url : д?.data_url);
}
const словаОтказа = д => {
  const м = д?.choices?.[0]?.message;
  const куски = Array.isArray(м?.content) ? м.content.map(ч => ч?.text || '').join(' ') : м?.content;
  return строка(куски || м?.refusal || д?.promptFeedback?.blockReason || (д?.candidates?.[0]?.content?.parts || []).map(ч => ч?.text || '').join(' ') || д?.candidates?.[0]?.finishReason).slice(0, 200);
};
const нужнаКартинка = д => {
  const к = картинкаИзОтвета(д);
  if (к) return к;
  const с = словаОтказа(д);
  throw new Error(т('Сервис не нарисовал картинку') + (с && !/^stop$/i.test(с) ? ': ' + с : ''));
};
const вФайл = async данные => (await fetch(данные)).blob();

async function черезСервис(подкл, заказ) {
  const { s, тип, ключ, модель, кто } = подкл, { signal } = заказ;
  if (тип === 'novelai') return черезNovelAIТаверны(подкл, заказ);
  const слей = кто === 'slay';
  const берётЛица = тип === 'naistera' ? (слей || s.naisteraSendRefs !== false) && /^(?:grok(?: pro)?|nano banana)/.test(модель)
    : тип === 'gemini' ? слей || s.geminiSendRefs !== false
      : !(тип === 'custom' && s.customBodyFormat === 'images');
  const лица = берётЛица ? await собратьЛица(подкл, заказ, signal) : [];
  const стиль = слей ? стильSlay(s) : '';
  const текст = await заказ.проверить(заказ.промпт);
  const весь = подписиЛиц(лица) + соСтилем(текст, стиль);
  const картинки = лица.map(л => л.данные);
  const дело = async () => {
    if (тип === 'naistera') {
      const тело = {
        prompt: весь, model: модель, aspect_ratio: слей && s.naisteraAspectRatio && s.naisteraAspectRatio !== 'auto' ? s.naisteraAspectRatio : '1:1',
        ...(строка(s.naisteraPreset) && /^grok/.test(модель) ? { preset: s.naisteraPreset } : {}), ...(картинки.length ? { reference_images: картинки } : {}),
      };
      const url = базаNaistera(s.endpoint) + '/api/generate';
      try { return нужнаКартинка(await спросить(url, { ключ, тело, signal })); } catch (e) {
        // Сервис временно не берёт лица: отказ до рисования, второй запрос уже без них.
        if (!(e?.status >= 400 && e.status < 500 && картинки.length && /reference[_ ]?(?:image|object)|grok_refs/i.test(e.message))) throw e;
        const { reference_images: _, ...без } = тело;
        return нужнаКартинка(await спросить(url, { ключ, тело: { ...без, prompt: соСтилем(текст, стиль) }, signal }));
      }
    }
    if (тип === 'gemini') {
      const база = базаGemini(s.endpoint);
      const хвост = !слей && строка(s.pathOverride) ? '/' + строка(s.pathOverride).replace(/^\/+/, '').replace('{model}', путьМодели(модель)) : `/v1beta/models/${путьМодели(модель)}:generateContent`;
      const google = /(?:^|\.)googleapis\.com$/i.test((() => { try { return new URL(база).hostname; } catch (_) { return ''; } })());
      return нужнаКартинка(await спросить(база + хвост, {
        ключ: google ? '' : ключ, заголовки: google ? { 'x-goog-api-key': ключ } : {}, signal,
        тело: {
          contents: [{ role: 'user', parts: [...картинки.map(к => ({ inlineData: { mimeType: /^data:([^;,]+)/.exec(к)?.[1] || 'image/jpeg', data: к.slice(к.indexOf(',') + 1) } })), { text: весь }] }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'], ...(/gpt-image/i.test(модель) ? {} : { imageConfig: { aspectRatio: слей && s.aspectRatio && s.aspectRatio !== 'auto' ? s.aspectRatio : '1:1', imageSize: строка(s.imageSize) || '1K' } }) },
        },
      }));
    }
    const чат = слей && (тип === 'openai' || (s.customBodyFormat || 'chat') === 'chat');
    if (чат) {
      const url = тип === 'custom' ? строка(s.endpoint).replace(/\/+$/, '') : базаOpenAI(s.endpoint) + '/v1/chat/completions';
      const кадр = `\n\n[aspect_ratio: ${s.aspectRatio && s.aspectRatio !== 'auto' ? s.aspectRatio : '1:1'}] [image_size: ${строка(s.imageSize) || '1K'}]`;
      return нужнаКартинка(await спросить(url, { ключ, signal, тело: {
        ...(модель ? { model: модель } : {}), messages: [{ role: 'user', content: [{ type: 'text', text: весь + кадр }, ...картинки.map(к => ({ type: 'image_url', image_url: { url: к } }))] }], modalities: ['image', 'text'], stream: false,
      } }));
    }
    const gpt = /gpt-image|chatgpt-image/i.test(модель), база = базаOpenAI(s.endpoint).replace(/\/compatible$/i, '');
    const размер = строка(s.size) || '1024x1024';
    const правка = картинки.length > 0 && (тип === 'custom' ? s.customBodyFormat === 'edits' : gpt);
    if (тип === 'custom' && s.customBodyFormat === 'edits' && !картинки.length) throw new Error(т('Этот формат SLAY Images рисует только по лицу: добавьте фото в расширение или смените формат запроса.'));
    if (правка) {
      const ф = new FormData();
      ф.append('model', модель); ф.append('prompt', весь); ф.append('size', размер);
      const качество = строка(слей ? s.editsQuality : s.quality);
      if (качество && качество !== 'auto' && качество !== 'standard') ф.append('quality', качество);
      if (слей && s.editsHighFidelity) ф.append('input_fidelity', 'high');
      for (const [i, к] of картинки.entries()) ф.append('image[]', await вФайл(к), `face-${i + 1}.${/^data:image\/(\w+)/.exec(к)?.[1] === 'png' ? 'png' : 'jpg'}`);
      return нужнаКартинка(await спросить(тип === 'custom' ? строка(s.endpoint).replace(/\/+$/, '') : база + '/v1/images/edits', { ключ, тело: ф, signal }));
    }
    const путь = тип === 'custom' ? строка(s.endpoint).replace(/\/+$/, '') : база + (строка(s.pathOverride) ? '/' + строка(s.pathOverride).replace(/^\/+/, '') : '/v1/images/generations');
    const качество = строка(s.quality);
    return нужнаКартинка(await спросить(путь, { ключ, signal, тело: {
      ...(модель ? { model: модель } : {}), prompt: весь, n: 1, size: размер,
      ...(качество && качество !== 'auto' && (gpt ? /^(?:low|medium|high)$/ : /^(?:standard|hd)$/).test(качество) ? { quality: качество } : {}),
      ...(gpt ? {} : { response_format: 'b64_json' }), ...(картинки.length ? { image: картинки.length === 1 ? картинки[0] : картинки } : {}),
    } }));
  };
  return сПовторами({ сколько: s.maxRetries, ждать: s.retryDelay, signal, статус: заказ.статус }, дело);
}

/** Есть ли в Таверне ключ сервиса (сам ключ она страницам не отдаёт). */
async function ключТаверны(...имена) {
  try {
    const м = await загрузитьМодуль('/scripts/secrets.js');
    return имена.some(и => { const v = м.secret_state?.[м.SECRET_KEYS?.[и]]; return Array.isArray(v) ? v.length > 0 : !!v; });
  } catch (_) { return false; }
}

// «Avoid: …» в стиле — это негатив: в основном промпте NovelAI их нарисует.
const разбитьСтиль = стиль => {
  const м = /\b(?:avoid|negative(?: prompt)?)\s*:/i.exec(стиль);
  const чисто = ч => ч.replace(/^[\s,.;:]+|[\s,.;:]+$/g, '');
  return м ? { да: чисто(стиль.slice(0, м.index)), нет: чисто(стиль.slice(м.index + м[0].length)) } : { да: чисто(стиль), нет: '' };
};
/** Размер не больше бесплатного на Opus: 1024×1024 по площади, кратно 64. */
export function размерNovelAI(s, слей) {
  const м = /^(\d{2,4})x(\d{2,4})$/i.exec(слей ? строка(s.novelResolution) : '');
  let ш = м ? +м[1] : 1024, в = м ? +м[2] : 1024;
  if (!слей && /^\d+:\d+$/.test(строка(s.novelRatio))) { const [а, б] = s.novelRatio.split(':').map(Number); if (а && б) { const к = Math.sqrt(1024 * 1024 / (а * б)); ш = а * к; в = б * к; } }
  const к = Math.min(1, Math.sqrt(1024 * 1024 / (ш * в)));
  const ровно = n => Math.max(64, Math.floor(n * к / 64 + 1e-6) * 64);
  return { width: ровно(ш), height: ровно(в) };
}
async function черезNovelAIТаверны({ s, кто, модель }, { промпт, signal, статус, проверить }) {
  const слей = кто === 'slay';
  const изБиблиотеки = id => строка((s.novelLibrary || []).find(л => л?.id === id && id)?.text);
  const стиль = разбитьСтиль(слей ? стильSlay(s) : изБиблиотеки(s.novelStyle));
  const число = (v, мин, макс, обычно) => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Math.min(макс, Math.max(мин, Number(v))) : обычно);
  const текст = await проверить([слей ? строка(s.novelPrefix).replace(/,\s*$/, '') : '', промпт, стиль.да].filter(Boolean).join(', '));
  const ctx = контекст();
  const тело = {
    prompt: текст, negative_prompt: [слей ? строка(s.novelNegative) : изБиблиотеки(s.novelNegativeId), стиль.нет].filter(Boolean).join(', '),
    model: модель, sampler: строка(s.novelSampler) || 'k_euler_ancestral', scheduler: строка(s.novelScheduler) || 'karras',
    steps: Math.round(число(s.novelSteps, 1, 28, 28)), scale: число(s.novelScale, 0, 10, 5), seed: число(слей ? s.novelSeed : -1, -1, 4294967295, -1),
    ...размерNovelAI(s, слей), upscale_ratio: 1, decrisper: !!s.novelDecrisper, variety_boost: !!s.novelVarietyBoost, sm: !!s.novelSm, sm_dyn: !!s.novelSmDyn,
  };
  статус?.(т('Рисую через NovelAI…'));
  if (signal.aborted) throw отменено();
  const ответ = await fetch('/api/novelai/generate-image', { method: 'POST', headers: ctx?.getRequestHeaders?.() || { 'Content-Type': 'application/json' }, body: JSON.stringify(тело), signal })
    .catch(e => { throw signal.aborted ? отменено() : e; });
  if (!ответ.ok) throw new Error(ответ.status === 400 ? т('В Таверне нет ключа NovelAI: добавьте его в «API Connections».') : т('NovelAI не нарисовал картинку. Причина — в консоли сервера Таверны.'));
  const b64 = строка(await ответ.text());
  if (!b64) throw new Error(т('Сервис не нарисовал картинку'));
  return картинкаИзBase64(b64);
}

async function рисовальщикОдногоФайла(кто, папка, название) {
  const подкл = подключениеОдногоФайла(кто, настройкиРасширений()[НАСТРОЙКИ_ФАЙЛА[кто]]);
  if (!подкл) return null;
  let { почему } = подкл;
  if (подкл.тип === 'novelai' && !await ключТаверны('NOVEL')) почему = т('HUD рисует в NovelAI ключом Таверны: добавьте его в «API Connections»');
  return { вид: 'ext', папка, имя: название, готов: !почему, почему, ...подГенератор(СЕРВИСЫ[подкл.тип], подкл.модель), нарисовать: заказ => черезСервис(подкл, заказ) };
}

/** Установленные расширения для картинок: сначала готовые. */
export async function расширенияКартинок() {
  const папки = await папкиРасширений();
  const узнать = async (п) => {
    const подпись = п.папка.slice(12) + ' ' + п.название;
    let кто = await поКоду(п);
    // Расширение с модулями рисует само; «slay» одним файлом модулей не имеет.
    const р = кто === 'slay' ? null : await рисовальщикМодулей(п);
    if (р) return р;
    // Код не прочитался — судим по названию. Прочитался, но разложен по файлам, а модулей
    // не отдаёт (другая сборка Inline Image Generation) — её настройки HUD всё равно знает.
    if (кто === null && /slay/i.test(подпись)) кто = 'slay';
    if (!кто && /inline.?image|\biig\b|silly.{0,8}images/i.test(подпись)) кто = 'iig';
    // Настройки удалённого расширения остаются в Таверне: читаем их только за своим хозяином.
    return кто ? рисовальщикОдногоФайла(кто, п.папка, п.название || п.папка.slice(12)) : null;
  };
  let итог = (await Promise.all(папки.filter(п => п.похоже).map(узнать))).filter(Boolean);
  // По названию никого, а настройки генератора в Таверне есть: хозяин мог назваться
  // как угодно. Смотрим код остальных — один раз за загрузку страницы.
  if (!итог.length && Object.values(НАСТРОЙКИ_ФАЙЛА).some(к => настройкиРасширений()[к])) {
    const прочие = папки.filter(п => !п.похоже);
    const свои = await Promise.all(прочие.map(async п => ((await поКоду(п)) ? узнать(п) : null)));
    итог = свои.filter(Boolean);
  }
  return итог.sort((а, б) => Number(б.готов) - Number(а.готов));
}

// ---------------------------------------------------------------------------
// Image Generation Таверны
// ---------------------------------------------------------------------------

// Источник → чего ему не хватает: поле с адресом или ключи Таверны.
const АДРЕСА = { auto: 'auto_url', vlad: 'vlad_url', sdcpp: 'sdcpp_url', drawthings: 'drawthings_url' };
const КЛЮЧИ = {
  novel: ['NOVEL'], openai: ['OPENAI'], aimlapi: ['AIMLAPI'], togetherai: ['TOGETHERAI'], pollinations: ['POLLINATIONS'], stability: ['STABILITY'], huggingface: ['HUGGINGFACE'],
  chutes: ['CHUTES'], electronhub: ['ELECTRONHUB'], nanogpt: ['NANOGPT'], bfl: ['BFL'], falai: ['FALAI'], xai: ['XAI'], zai: ['ZAI'], openrouter: ['OPENROUTER'], workersai: ['WORKERS_AI'],
  google: ['MAKERSUITE', 'VERTEXAI', 'VERTEXAI_SERVICE_ACCOUNT'],
};
const команда = () => {
  const к = контекст()?.SlashCommandParser?.commands || {};
  return [к.imagine, к.sd, к.img].find(x => typeof x?.callback === 'function') || null;
};
async function источникГотов(sd) {
  const и = строка(sd?.source);
  if (!и || и === 'extras') return false;
  if (и === 'horde') return true;
  if (АДРЕСА[и]) return !!строка(sd[АДРЕСА[и]]);
  if (и === 'comfy') return sd.comfy_type === 'runpod_serverless' ? !!строка(sd.comfy_runpod_url) && await ключТаверны('COMFY_RUNPOD') : !!строка(sd.comfy_url);
  if (КЛЮЧИ[и]) return ключТаверны(...КЛЮЧИ[и]);
  // Источник новее этой версии HUD: пробуем, ошибку покажет сама Таверна.
  return true;
}
// Эти слова команда /imagine понимает как «нарисуй чат», а не как описание.
const СЛОВА_КОМАНДЫ = /^\s*(?:you|me|scene|raw_last|last|face|background)\s*$/i;

/** Встроенный генератор Таверны; null — расширение Таверны выключено. */
export async function генераторТаверны() {
  const к = команда(), sd = настройкиРасширений().sd;
  if (!к || !sd) return null;
  const готов = await источникГотов(sd);
  return {
    вид: 'tavern', имя: т('Image Generation Таверны'), готов, почему: готов ? '' : т('В расширении Таверны «Image Generation» не выбран источник или не хватает ключа'),
    ...подГенератор(СЕРВИСЫ_ТАВЕРНЫ[sd.source], sd.model),
    async нарисовать({ промпт, signal, проверить }) {
      let текст = (await проверить(промпт)).replace(/\{\{|\}\}/g, ' ');
      if (СЛОВА_КОМАНДЫ.test(текст)) текст = 'photo of ' + текст;
      if (signal.aborted) throw отменено();
      // Отмену команда слушает через свой _abortController.
      const _abortController = { signal, addEventListener: (тип, f) => signal.addEventListener(тип, f, { once: true }), removeEventListener: (тип, f) => signal.removeEventListener(тип, f) };
      const путь = await к.callback({ quiet: 'true', gallery: 'false', extend: 'false', edit: 'false', multimodal: 'false', _abortController }, текст);
      if (signal.aborted) throw отменено();
      if (!строка(путь)) throw new Error(т('Image Generation Таверны не вернул картинку. Причина — в её уведомлении.'));
      return строка(путь);
    },
  };
}
