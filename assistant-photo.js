// hud-manager/assistant-photo.js
//
// Ассистент и картинки: что он видит о снимках на экране и что может предложить
// вписать в окно «Детали кадра» — людей, их вид и одежду, место, пожелания или
// готовый промпт. Сам он ничего не рисует и не вписывает: предложение — карточка
// (render/assistant-cards.js), решает игрок.
//
// Значения окна живут в памяти страницы, поэтому и отмена — у самой карточки, а
// не в «Изменениях»: к.прежде — что стояло до неё, к.вышло — что вписала она.

import { т } from './i18n.js?v=23.91.44-species.1';
import { тотЖе, годныйПромпт } from './photo-prompt.js?v=23.91.44-species.1';
import { генераторФото } from './photo-engine.js?v=23.91.44-species.1';
import { снимкиНаЭкране, сведенияСнимка, деталиСнимка, деталиЕсли, найтиФорму, прошлыйПромпт, проверкаСнимка } from './phone-image-gen.js?v=23.91.44-species.1';

const строка = v => String(v ?? '').trim();
const ПОДРОБНО = 6, СНИМКОВ = 20, СНИМКОВ_К_ТЕМЕ = 8;

/** Вопрос о картинке: модели понадобятся снимки и окно «Детали кадра». */
export const проКартинку = (q) => /картин|фотк|фото|снимок|снимк|сним[аи]|селфи|кадр(?!ов[ыаои])|ракурс|пром[п]?т|(?<!пере)генер(?:ир|ац|ит|и(?![а-яё])|ь)|нарис|рисун|picture|photo|image|selfie|prompt|\bshot\b|\bdraw/iu.test(String(q || ''));

/** Тема вопроса — снимок: { фото: метка, заголовок, картинка }. null — снимка на экране нет. */
export function тема(метка) {
  const форма = найтиФорму(метка);
  if (!форма) return null;
  const с = сведенияСнимка(форма);
  return { фото: метка, заголовок: с.описание || с.подпись || т('Снимок без описания'), картинка: с.картинка };
}
/** Снимок уже нарисован на экране (картинки у него может ещё не быть). */
export const естьСнимок = (метка) => !!найтиФорму(метка);
export const картинкаСнимка = (метка) => { const ф = найтиФорму(метка); return ф ? сведенияСнимка(ф).картинка : ''; };

/* --- Запрос -------------------------------------------------------------------------------- */

const ВИД = { черновик: 'a new photo the player is about to send (draft)', сообщение: 'photo in a chat message', плитка: 'photo in the phone gallery' };
const одной = (s) => строка(s).replace(/\s*\n\s*/g, ' ');

function рисовальщикСловами(api, готов) {
  if (!api) return 'Nothing here can draw pictures yet: the player has no picture generator set up (HUD settings → Phone → photos).';
  const чем = [api.рисует || 'Phone-ST', api.генератор].filter(Boolean).join(', model ');
  const как = { tags: 'It understands comma-separated English tags (Danbooru style): write "prompt" as tags.', text: 'It understands plain English: write "prompt" as description in sentences.' }[api.формат]
    || 'Choose the form of "prompt" by the model’s name: tags for Stable Diffusion anime models and NovelAI, English sentences for the others.';
  return [`Drawn by: ${чем}.`, готов ? '' : 'It is not ready to draw now: its own settings must be filled in first.', как,
    api.hudEngine || api.supportsHudEnglishPrompt ? '' : 'This generator takes the window’s fields as they are: write EVERY value in English.'].filter(Boolean).join(' ');
}

/** Окно словами: кто, в чём, где и что вписано. */
function окноСловами(с) {
  const out = [];
  const видит = с.видит.filter(ч => ч.точно).map(ч => ч.имя);
  out.push('people: ' + (с.люди ? (с.люди.length ? с.люди.join(', ') : 'nobody') + ' (chosen in the window)' : `auto — ${видит.length ? видит.join(', ') : 'the text model decides from the description'}`));
  for (const ч of с.облики) out.push(`  ${ч.имя} — look: ${одной(ч.внешность) || 'empty'}; clothes: ${одной(ч.одежда) || 'empty'}`);
  out.push('place: ' + (с.место === null ? 'not added' : одной(с.место) || 'empty'));
  out.push('wish: ' + (одной(с.пожелания) || 'empty'));
  out.push('prompt: ' + (одной(с.промпт) || 'empty — HUD will have it written by the text model'));
  return out;
}

/**
 * Снимки для запроса → { текст, метки }: «p1» модели — метки[0]. метка — снимок, о
 * котором спрашивают; ещё — снимки из прежних предложений разговора.
 */
export async function блокСнимков({ метка = '', ещё = [] } = {}) {
  const все = снимкиНаЭкране(СНИМКОВ).map(сведенияСнимка);
  for (const м of [...ещё, метка].filter(Boolean).reverse()) {
    const i = все.findIndex(с => с.метка === м), форма = i < 0 ? найтиФорму(м) : null;
    if (i >= 0 || форма) все.unshift(i >= 0 ? все.splice(i, 1)[0] : сведенияСнимка(форма));
  }
  const i = метка ? все.findIndex(с => с.метка === метка) : -1;
  if (i > 0) все.unshift(все.splice(i, 1)[0]);
  if (метка) все.splice(Math.max(СНИМКОВ_К_ТЕМЕ, 1));
  const подробно = метка ? 1 : ПОДРОБНО;
  const api = await генераторФото().catch(() => null);
  const готов = !!api && !!await Promise.resolve(api.isImageGenAvailable ? api.isImageGenAvailable() : true).catch(() => false);
  const части = [];
  for (const [n, с] of все.entries()) {
    const шапка = [ВИД[с.вид] || 'photo', с.видео ? 'a still frame of a video' : '', с.перехват ? 'in an intercepted chat of other people' : '', с.владелец ? `on the phone of ${с.владелец}` : '', с.автор && с.автор !== с.владелец ? `from ${с.автор}` : '', с.время ? `time ${с.время}` : '', с.идёт ? 'being drawn right now' : с.картинка ? 'already drawn' : 'not drawn yet'].filter(Boolean).join(', ');
    const строки = [`p${n + 1}: ${шапка}`, `what is on it: ${одной(с.описание) || 'no description yet'}`];
    if (с.подпись) строки.push(`caption: ${одной(с.подпись)}`);
    if (n < подробно) {
      const окно = await деталиСнимка(с.метка).catch(e => { console.warn('[TavernOS HUD] детали кадра для ассистента', e); return null; });
      if (окно) строки.push(`In the window now${окно.open ? ' (it is open in front of the player)' : ''}:`, ...окноСловами(окно.состояние()));
      const был = прошлыйПромпт(с.метка), проверка = проверкаСнимка(с.метка);
      if (проверка) строки.push(`THE PLAYER IS CHECKING THE PROMPT of this photo right now, drawing waits for it. Offer only "prompt". The text being checked: ${одной(проверка.текст)}`);
      else if (был) строки.push(`last prompt sent to the generator: ${одной(был.промпт)}`);
    }
    части.push(строки.join('\n'));
  }
  return {
    метки: Object.assign(все.map(с => с.метка), { тема: !!метка && i >= 0 }),
    текст: `<phone_photos>\nPhotos the HUD can draw that are on the player’s screen now${метка && i >= 0 ? '. The question is about p1' : ''}. ${рисовальщикСловами(api, готов)}\n\n${части.join('\n\n') || 'There are no photos to draw on the screen: they are in the phone gallery, in chat messages, in intercepted chats, or the player starts one with «+» → «Фото» (Photo) in a chat.'}\n</phone_photos>`,
  };
}

/* --- Предложение → карточка ------------------------------------------------------------------ */

export const НЕЛЬЗЯ_ФОТО = {
  экран: 'такого снимка на экране нет',
  пусто: 'в окошке это уже стоит',
  английский: 'готовый промпт должен быть на английском, без кириллицы',
};
const теЖе = (а, б) => а === б || (Array.isArray(а) && Array.isArray(б) && а.length === б.length && а.every((и, i) => тотЖе(и, б[i])));
const обликИз = (с, имя) => с.облики.find(ч => тотЖе(ч.имя, имя)) || { имя, внешность: '', одежда: '' };
const описаниеЧерновика = (метка) => (метка === 'draft' ? найтиФорму(метка)?.querySelector('[data-f="что"]') : null);

/** Что стоит в окне в тех полях, которые есть в образце. */
function срез(окно, метка, образец) {
  const с = окно.состояние(), out = {};
  if (образец.люди !== undefined || образец.облики) out.люди = с.люди;
  if (образец.облики) out.облики = образец.облики.map(ч => { const был = обликИз(с, ч.имя); return { имя: ч.имя, ...(ч.внешность !== undefined ? { внешность: был.внешность } : {}), ...(ч.одежда !== undefined ? { одежда: был.одежда } : {}) }; });
  for (const к of ['место', 'пожелания', 'промпт']) if (образец[к] !== undefined) out[к] = с[к];
  if (образец.сцена !== undefined) out.сцена = строка(описаниеЧерновика(метка)?.value);
  return out;
}

/** Предложение модели → карточка или { нельзя }. метки — из блокСнимков. */
export async function карта(п, метки) {
  const n = /^p?(\d+)$/i.exec(строка(п.id));
  const метка = /^draft$/i.test(строка(п.id)) ? 'draft' : n ? метки[Number(n[1]) - 1] : метки.length === 1 || (метки.тема && !строка(п.id)) ? метки[0] : '';
  const форма = метка ? найтиФорму(метка) : null;
  if (!форма) return { нельзя: 'экран' };
  const с = сведенияСнимка(форма);
  const общее = { тип: 'фото', метка, вид: с.вид, заголовок: с.описание || с.подпись || т('Снимок без описания'), почему: п.why || '', статус: 'ждёт' };
  const плохой = п.prompt !== undefined && !годныйПромпт(п.prompt);
  const проверка = проверкаСнимка(метка);
  if (проверка && строка(п.prompt)) {
    if (плохой) return { нельзя: 'английский' };
    return строка(п.prompt) === строка(проверка.текст) ? { нельзя: 'пусто' } : { ...общее, проверка: true, было: { промпт: проверка.текст }, стало: { промпт: строка(п.prompt) } };
  }
  const окно = await деталиСнимка(метка);
  if (!окно) return { нельзя: 'экран' };
  const сейчас = окно.состояние(), стало = {};
  if (п.people !== undefined) {
    const люди = п.people === 'auto' ? null : п.people;
    if (!теЖе(люди, сейчас.люди)) стало.люди = люди === null ? 'auto' : люди;
  }
  const облики = (п.looks || []).map(ч => {
    const был = обликИз(сейчас, ч.name), out = { имя: был.имя };
    if (ч.look !== undefined && строка(ч.look) !== был.внешность) out.внешность = строка(ч.look);
    if (ч.clothes !== undefined && строка(ч.clothes) !== был.одежда) out.одежда = строка(ч.clothes);
    return out;
  }).filter(ч => ч.внешность !== undefined || ч.одежда !== undefined);
  if (облики.length) стало.облики = облики;
  if (п.place !== undefined) { const место = строка(п.place) || null; if (место !== сейчас.место) стало.место = место; }
  if (п.wish !== undefined && строка(п.wish) !== сейчас.пожелания) стало.пожелания = строка(п.wish);
  if (п.prompt !== undefined && !плохой && строка(п.prompt) !== сейчас.промпт) стало.промпт = строка(п.prompt);
  if (п.scene && метка === 'draft' && строка(п.scene) !== строка(описаниеЧерновика(метка)?.value)) стало.сцена = строка(п.scene);
  if (!Object.keys(стало).length) return { нельзя: плохой ? 'английский' : 'пусто' };
  return { ...общее, было: срез(окно, метка, стало), стало };
}

/* --- Вписать и вернуть ------------------------------------------------------------------------ */

function вписатьВОкно(окно, метка, з) {
  окно.вписать({ ...з, ...(з.люди === null ? { люди: 'auto' } : {}) });
  const сцена = з.сцена !== undefined ? описаниеЧерновика(метка) : null;
  if (сцена) { сцена.value = з.сцена; сцена.dispatchEvent(new Event('input', { bubbles: true })); }
}

/** Игрок нажал «Вписать». */
export async function применить(к) {
  if (к.стало.промпт && !годныйПромпт(к.стало.промпт)) throw new Error(т('Готовый промпт должен быть на английском, без кириллицы.'));
  if (к.проверка) {
    const проверка = проверкаСнимка(к.метка);
    if (!проверка) throw new Error(т('Этот промпт уже не проверяют: картинку отправили рисовать или отменили.'));
    проверка.вписать(к.стало.промпт);
    return null;
  }
  const окно = await деталиСнимка(к.метка);
  if (!окно) throw new Error(т('Этого снимка сейчас нет на экране. Откройте чат на ходу, где он есть, и нажмите ещё раз.'));
  к.прежде = срез(окно, к.метка, к.стало);
  вписатьВОкно(окно, к.метка, к.стало);
  к.вышло = срез(окно, к.метка, к.стало);
  delete к.откачено;
  return null;
}

const поля = (з) => Object.entries(з || {}).flatMap(([к, v]) => (к === 'облики' ? v.flatMap(ч => ['внешность', 'одежда'].filter(что => ч[что] !== undefined).map(что => [`облик:${ч.имя}:${что}`, ч[что]])) : [[к, v]]));
const одно = (а, б) => теЖе(а, б) || (Array.isArray(а) && Array.isArray(б) && а.length === б.length && а.every(и => б.some(х => тотЖе(и, х))));

/** Стоит ли в окне то, что вписала карточка. Страницу обновили — окна ещё нет, и стоять там нечему. */
export function вписано(к) {
  const окно = к.вышло && найтиФорму(к.метка) ? деталиЕсли(к.метка) : null;
  if (!окно) return false;
  const сейчас = new Map(поля(срез(окно, к.метка, к.вышло)));
  return поля(к.вышло).every(([имя, v]) => одно(сейчас.get(имя), v));
}

/** Вернуть, что было. Поправленное с тех пор руками не трогаем. → { пропущено } */
export async function откатить(к) {
  const окно = к.прежде && !к.откачено ? await деталиСнимка(к.метка) : null;
  if (!окно) throw new Error(т('Возвращать нечего: снимка на экране нет или окошко уже пустое.'));
  const сейчас = срез(окно, к.метка, к.вышло), назад = {};
  let пропущено = 0, вернули = 0;
  // Чего карточка не изменила, то и возвращать незачем.
  const можно = (есть, вписали, было) => { if (одно(вписали, было)) return false; const да = одно(есть, вписали); if (да) вернули++; else пропущено++; return да; };
  for (const имя of Object.keys(к.вышло)) {
    if (имя !== 'облики') { if (можно(сейчас[имя], к.вышло[имя], к.прежде[имя])) назад[имя] = к.прежде[имя]; continue; }
    назад.облики = к.вышло.облики.map((ч, i) => ({
      имя: ч.имя,
      ...Object.fromEntries(['внешность', 'одежда'].filter(что => ч[что] !== undefined && можно(сейчас.облики[i][что], ч[что], к.прежде.облики[i][что])).map(что => [что, к.прежде.облики[i][что]])),
    }));
  }
  if (!вернули) throw new Error(т('В окошке с тех пор уже другое — откат затёр бы новое.'));
  вписатьВОкно(окно, к.метка, назад);
  к.откачено = Date.now();
  return { пропущено };
}

/** Предложенное — словами, для следующих вопросов разговора. */
export function словами(к) {
  const з = к.стало || {};
  return `photo «${к.заголовок}»: ` + [
    з.сцена !== undefined ? `scene «${з.сцена}»` : '',
    з.люди !== undefined ? `people ${Array.isArray(з.люди) ? з.люди.join(', ') || 'nobody' : 'auto'}` : '',
    ...(з.облики || []).map(ч => `${ч.имя}: ${[ч.внешность !== undefined ? `look «${ч.внешность}»` : '', ч.одежда !== undefined ? `clothes «${ч.одежда}»` : ''].filter(Boolean).join(', ')}`),
    з.место !== undefined ? `place «${з.место || 'not added'}»` : '',
    з.пожелания !== undefined ? `wish «${з.пожелания}»` : '',
    з.промпт !== undefined ? `prompt «${з.промпт}»` : '',
  ].filter(Boolean).join('; ');
}

export const ПРАВИЛА_ФОТО = `photo — the player wants help with a picture: to write or improve its prompt, choose how it should look, or fix what came out wrong. <phone_photos> lists the photos and what stands in the window «Детали кадра» (Photo details) of each. Offer values for that window: {"id":"p1","people":["Full name"],"looks":[{"name":"Full name","look":"…","clothes":"…"}],"place":"…","wish":"…","prompt":"…","why":"short reason"}. Give only the keys you change; a value replaces the whole field, so keep what is still right in it; "" clears it. One entry per photo, up to 3.
- "wish": angle, pose, light, mood, style, what to fix or leave out. The text model that writes the prompt obeys it. This is the first choice for most requests. In the player's language.
- "people": who must be in the picture, up to 6; "auto" — as HUD understands the description; [] — nobody. "looks": how a person looks and what they wear in this photo, taken from the HUD and the cards, short and visible things only. "place": what is around them; "auto" — from the turn of the photo. In the player's language.
- "prompt": the finished text for the picture generator, always in English and in the form named in <phone_photos>. With it HUD does not ask the text model, and people, place and wish are not added: put everything needed into it yourself, people by how they look, not only by name. Use it when the player asks for the prompt itself, when the window already has one, or to correct a drawn picture precisely: take the last prompt and change only what is wrong. Never put "prompt" together with the other keys.
- "scene": what is on the photo, only for a draft.
- You see a drawn picture only if the player attached it. Not attached and unclear what is wrong — ask, or ask to attach it.
- A photo that is not in the list yet: for someone's gallery offer an ordinary HUD edit that adds it, if edits are allowed; a photo in a message is sent by the player with «+» → «Фото».
- You do not draw. The player accepts your values and presses «Сгенерировать» on the card: never say the picture is ready or already changed.
`;
