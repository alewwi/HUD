// TavernOS HUD © 2026 alewwi — GNU AGPL-3.0, see LICENSE and NOTICE.md.
//
// Фото в телефоне без Phone-ST: HUD сам просит у текстовой модели английский
// промпт (photo-prompt.js) и отдаёт его тому, кто умеет рисовать
// (photo-drawers.js). Наружу — тот же набор функций, что у social.js форка,
// поэтому phone-image-gen.js не знает, кто рисует. Phone-ST остаётся одним из
// вариантов настройки «Чем рисовать фото» (settings.photoDrawer).
import { т } from './i18n.js?v=23.91.0-species.1';
import { settings } from './settings.js?v=23.91.0-species.1';
import { имяИгрока } from './phone-owner.js?v=23.91.0-species.1';
import { генераторPhoneST } from './phone-st-link.js?v=23.91.0-species.1';
import { ктоВКадре, решитьЛюдей, нарядыКадра, вопросПромпта, разобратьПромпт, проверитьПромпт, текстИмён, безИмён } from './photo-prompt.js?v=23.91.0-species.1';
import { лимитПромпта, ЗАПАС_ПРОМПТА, профильФото, контекстФото, весСправки } from './photo-context.js?v=23.91.0-species.1';
import { длинаОтветаТаверны } from './utils.js?v=23.91.0-species.1';
import { расширенияКартинок, генераторТаверны, карточкиЧата, отменено } from './photo-drawers.js?v=23.91.0-species.1';

// index.js отдаёт загрузку regen.js: запрос к модели идёт той же дорогой, что
// перегенерация HUD, — свой профиль, профиль HUD или подключение Таверны.
let загрузитьПерегенерацию = null, разборНомера = null, лорбуки = null;
export function подключитьФотоДвижок(связь) { загрузитьПерегенерацию = связь?.загрузитьПерегенерацию || null; разборНомера = связь?.разборНомера || null; лорбуки = связь?.лорбуки || null; }
/** HUD той карточки, где лежит узел: одежда берётся из того хода, а не из последнего. */
export function данныеКарточки(узел) {
  const id = узел?.closest?.('.mes, .hud-side-mes')?.getAttribute('mesid');
  if (!/^\d+$/.test(id || '')) return null;
  try { return разборНомера?.(Number(id)) || null; } catch (_) { return null; }
}

const контекст = () => { try { return globalThis.SillyTavern?.getContext?.() || null; } catch (_) { return null; } };
const мета = () => { const c = контекст(); return c?.chatMetadata ?? c?.chat_metadata; };

export const РИСОВАЛЬЩИКИ = ['auto', 'ext', 'tavern', 'fork'];
// 'ext:<папка>' — одно выбранное расширение, когда их несколько.
const ОДНО = /^ext:third-party\/[^/\\]+$/;
export const режимФото = (s = settings) => (РИСОВАЛЬЩИКИ.includes(s.photoDrawer) || ОДНО.test(s.photoDrawer) ? s.photoDrawer : 'auto');

// Промпт — около ста слов, остальное запас рассуждающим моделям.
async function спроситьМодель(содержимое, signal) {
  const ctx = контекст();
  if (!ctx || !загрузитьПерегенерацию) throw new Error(т('HUD ещё загружается, попробуйте через пару секунд'));
  const рег = await загрузитьПерегенерацию();
  const отмена = new AbortController(), стоп = () => отмена.abort();
  if (signal?.aborted) throw отменено();
  signal?.addEventListener('abort', стоп, { once: true });
  const минут = Math.max(0, Number(settings.hudRegenTimeout ?? 6) || 0);
  let молчание = 0, вышлоВремя = false;
  const живой = () => { clearTimeout(молчание); молчание = минут ? setTimeout(() => { вышлоВремя = true; отмена.abort(); }, минут * 60000) : 0; };
  живой();
  try {
    const итог = await рег.запросКМодели({ stContext: ctx, сообщения: [{ role: 'user', content: содержимое }], лимит: лимитПромпта() || длинаОтветаТаверны(ctx) || ЗАПАС_ПРОМПТА, профиль: профильФото(ctx), отмена, живой, повторЕсли: data => !!рег.обрывПоЛимиту?.(data) });
    if (signal?.aborted) throw отменено();
    // Недописанный промпт рисовать нельзя: потеряется половина кадра, а картинка платная.
    if (итог.оборвался) throw new Error(т('Текстовая модель не дописала промпт. Запрос картинки не отправлен.'));
    return String(итог.текст || '');
  } catch (e) {
    if (signal?.aborted) throw отменено();
    if (вышлоВремя) throw new Error(т('Текстовая модель не ответила вовремя. Запрос картинки не отправлен.'));
    throw e;
  } finally { clearTimeout(молчание); signal?.removeEventListener('abort', стоп); }
}

async function нарисовать(рисовальщик, снимок, статус, signal, { reviewImagePrompt: проверкаПромпта, hudPeople: люди } = {}) {
  const чат = мета();
  const неУшли = () => { if (signal.aborted || мета() !== чат) throw отменено(); };
  let лица = ктоВКадре(снимок, { игрок: имяИгрока(), персонажи: карточкиЧата().map(к => к.имя) });
  статус?.(т('Готовлю промпт…'));
  const наряды = settings.photoOutfit !== false ? нарядыКадра(снимок, лица, люди) : [];
  const справка = await контекстФото(контекст(), { лорбуки, ключи: [снимок.imgDesc, снимок.author, снимок.who, ...наряды.map(н => н.имя)].filter(Boolean).join('\n') });
  неУшли();
  const ответ = разобратьПромпт(await спроситьМодель(вопросПромпта(снимок, лица, рисовальщик.формат, наряды, рисовальщик.генератор, справка), signal), рисовальщик.формат);
  неУшли();
  лица = решитьЛюдей(лица, ответ, снимок);
  if (лица.безЛюдей) ответ.промпт = безИмён(ответ.промпт, лица.известные, ответ.теги);
  let проверен = false;
  // Показываем один раз, до первой попытки рисования; повторы идут с тем же текстом.
  const проверить = async (текст) => {
    if (!проверен && проверкаПромпта) {
      const своё = await проверкаПромпта(текст, signal);
      неУшли();
      // Библиотека расширения бывает на русском — её кириллицу окно проверки уже сверило.
      текст = своё === текст ? текст : /\p{Script=Cyrillic}/u.test(текст) ? своё : проверитьПромпт(своё);
    }
    проверен = true;
    неУшли();
    статус?.(т('Рисую фото…') + ' ' + рисовальщик.имя);
    return текст;
  };
  const src = await рисовальщик.нарисовать({ промпт: ответ.промпт, снимок, лица, имена: текстИмён(снимок, лица), signal, статус: текст => { if (!signal.aborted) статус?.(текст); }, проверить });
  неУшли();
  return src;
}

// Одна картинка за раз: параллельные запросы сервисы отклоняют, а тратят как два.
const ЖДАТЬ_ОТМЕНЁННОГО = 10000;
let очередь = Promise.resolve();
let впереди = 0;
const отмены = new Map();
function вОчередь(рисовальщик, снимок, статус, ключ, options = {}) {
  const с = new AbortController(), чат = мета();
  if (ключ) { отмены.get(ключ)?.abort(); отмены.set(ключ, с); }
  if (впереди) статус?.(т('Жду, пока дорисуется предыдущее фото…'));
  впереди++;
  const дело = async () => {
    if (с.signal.aborted || мета() !== чат) throw отменено();
    return нарисовать(рисовальщик, снимок, статус, с.signal, options);
  };
  const итог = очередь.then(дело, дело).finally(() => { впереди--; if (ключ && отмены.get(ключ) === с) отмены.delete(ключ); });
  // Отменённый рисовальщик может не ответить никогда — следующее фото ждёт его недолго.
  const конец = итог.then(() => {}, () => {});
  const отпустить = new Promise(ok => с.signal.addEventListener('abort', () => setTimeout(ok, ЖДАТЬ_ОТМЕНЁННОГО), { once: true }));
  очередь = Promise.race([конец, отпустить]);
  // Отмена в очереди отвечает сразу, а не когда дойдёт ход.
  return Promise.race([итог, new Promise((_, no) => { if (с.signal.aborted) no(отменено()); else с.signal.addEventListener('abort', () => no(отменено()), { once: true }); })]);
}

const ОПИСАТЬ = 'Describe the person in this picture for an image generator: hair colour, length and style, eyes, face shape, skin, apparent age group, build, marks that stand out. One line of short English phrases separated by commas, up to 50 words. Do not mention the background, clothes, art style or any name. If there is no person, describe the main subject. Return only that line.';
const видитКартинки = () => !!профильФото(контекст()) || String(контекст()?.mainApi || 'openai') === 'openai';
/** Черты лица с аватарки словами — модель HUD, если она смотрит картинки. */
export async function описатьКартинку(адрес, signal) {
  if (!видитКартинки()) throw new Error(т('Нужна модель, которая видит картинки'));
  const ответ = await спроситьМодель([{ type: 'text', text: ОПИСАТЬ }, { type: 'image_url', image_url: { url: адрес, detail: 'auto' } }], signal);
  return разобратьПромпт(ответ).промпт;
}

const движок = рисовальщик => ({
  hudEngine: true,
  supportsHudEnglishPrompt: true,
  supportsPromptReview: true,
  рисует: рисовальщик.имя,
  генератор: рисовальщик.генератор,
  формат: рисовальщик.формат,
  самПишет: !!рисовальщик.самПишет,
  isImageGenAvailable: () => рисовальщик.готов,
  почемуНельзя: () => `${рисовальщик.имя}: ${рисовальщик.почему}`,
  generatePostImage: (снимок, статус, ключ, options) => вОчередь(рисовальщик, снимок, статус, ключ, options),
  cancelImageGen: ключ => отмены.get(ключ)?.abort(),
  describeImage: описатьКартинку,
});

/**
 * Кто рисует по настройке. «Авто»: готовое расширение → Таверна → Phone-ST;
 * ничего не настроено — первое найденное, чтобы сказать, чего ему не хватает.
 * null — рисовать нечем, кнопок «Сгенерировать» нет.
 */
export async function генераторФото() {
  const режим = режимФото();
  if (режим === 'fork') return генераторPhoneST();
  // Выбрали одно расширение — другим вместо него не рисуем: у того свой платный ключ.
  if (ОДНО.test(режим)) {
    const одно = (await расширенияКартинок()).find(р => 'ext:' + р.папка === режим);
    return одно ? движок(одно) : null;
  }
  const расширения = режим === 'tavern' ? [] : await расширенияКартинок();
  if (расширения[0]?.готов) return движок(расширения[0]);
  const таверна = режим === 'ext' ? null : await генераторТаверны();
  if (таверна?.готов) return движок(таверна);
  if (режим === 'auto') {
    const форк = await генераторPhoneST();
    if (форк && (!расширения.length || await Promise.resolve(форк.isImageGenAvailable?.()).catch(() => false))) return форк;
  }
  if (расширения[0]) return движок(расширения[0]);
  // Встроенный генератор есть у всех: о ненастроенном говорим, только если его выбрали.
  return режим === 'tavern' && таверна ? движок(таверна) : null;
}

/** Для строки под настройкой: кто рисует сейчас или чего не хватает. */
export async function ктоРисует() {
  const api = await генераторФото().catch(() => null);
  if (!api) return { готов: false, текст: режимФото() === 'fork' ? т('Phone-ST Ness Fork не найден или выключен') : ОДНО.test(режимФото()) ? т('Выбранное расширение не найдено или выключено') : т('Рисовать нечем: нужно расширение для картинок или Image Generation Таверны') };
  const готов = !!await Promise.resolve(api.isImageGenAvailable ? api.isImageGenAvailable() : true).catch(() => false);
  if (!api.hudEngine) return { готов, текст: готов ? т('Сейчас рисует') + ' Phone-ST' : т('Настройте генерацию изображений в Phone-ST') };
  return { готов, текст: готов ? [т('Сейчас рисует') + ' ' + api.рисует, api.генератор].filter(Boolean).join(' · ') : api.почемуНельзя() };
}

/** Сколько токенов добавят карточка, персона и лорбуки — без снимка, по последним сообщениям. */
export const весКонтекста = async () => весСправки(await контекстФото(контекст(), { лорбуки }));

/** Расширения для картинок, которые HUD видит: [{ режим, имя, готов, почему }]. */
export async function найденныеРасширения() {
  const все = await расширенияКартинок().catch(() => []);
  // Две сборки с одним названием различаем по папке.
  const имя = р => (все.some(д => д !== р && д.имя === р.имя) ? `${р.имя} (${р.папка.slice(12)})` : р.имя);
  return все.map(р => ({ режим: 'ext:' + р.папка, имя: имя(р), готов: р.готов, почему: р.почему }));
}

// Класс открывает кнопки «Сгенерировать» и в уже нарисованных карточках
// (css/misc.css). Запросов к моделям тут нет.
let кнопкиСледят = false;
export async function обновитьКнопкиФото() {
  if (!кнопкиСледят) {
    const ctx = контекст(), тип = ctx?.eventTypes?.CHAT_CHANGED ?? ctx?.event_types?.CHAT_CHANGED;
    if (тип && typeof ctx.eventSource?.on === 'function') { кнопкиСледят = true; ctx.eventSource.on(тип, () => void обновитьКнопкиФото()); }
  }
  const api = await генераторФото().catch(() => null);
  document.documentElement.classList.toggle('hud-phone-image-gen', !!api);
  return api;
}
