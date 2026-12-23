// hud-manager/render/msg-parts.js
//
// Разбор тегов внутри строки сообщения и сборка внутренностей пузыря:
// звонок, снимок, ролик, голосовое, цитата, пересылка, опрос.
//
// Один сборщик на оба мессенджера — личный телефон и перехваты. Раньше он
// жил в phone.js, и в перехватах теги оставались сырым текстом посреди
// сообщения просто потому, что до них не доходили руки.

import { escapeHtml, defeatWI, hudHashSeed } from '../utils.js?v=23.91.10-species.1';
import { ДЛИТ } from '../units.js?v=23.91.10-species.1';
import { HUD_AVATAR_COLORS } from '../avatars.js?v=23.91.10-species.1';
import { G_ICONS } from './icons.js?v=23.91.10-species.1';
import { namesLikelySame } from '../names.js?v=23.91.10-species.1';

// Звонок: [CALL: исходящий, принят, 4:12]. Порядок слов внутри не важен —
// разбираем по смыслу, а не по позиции: модели путают порядок постоянно.
export function parseCall(text) {
  const m = String(text || '').match(/\[(?:CALL|ЗВОНОК)\s*:?\s*([^\]]*)\]/i);
  if (!m) return null;
  const body = m[1].toLowerCase();
  const dur = (body.match(/\b(\d{1,2}:\d{2})\b/) || [])[1] || '';
  let outcome = 'answered';
  if (/пропущ|missed|no answer|без ответа/.test(body)) outcome = 'missed';
  else if (/отклон|сброш|declined|rejected|отказ/.test(body)) outcome = 'declined';
  // Направление берём из текста, если оно там есть; иначе решит отправитель.
  let dir = null;
  if (/входящ|incoming|\bin\b/.test(body)) dir = 'in';
  else if (/исходящ|outgoing|\bout\b/.test(body)) dir = 'out';
  return { tag: m[0], dir, outcome, dur };
}

// Настоящая картинка, которую игрок отправил из своей галереи (user-chat-ui.js):
// файл в user/files, ссылка — в конце описания снимка: «(file: hud-photo-….jpg)».
// Модели так понятно, и она переносит строку из хода в ход вместе с файлом.
// Чужие имена (модель придумала свой «file») не считаются: только hud-photo-*.
const ФАЙЛ_СНИМКА = /\s*\(file:\s*(hud-photo-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp|gif))\s*\)\s*$/i;
export const путьСнимка = (файл) => '/user/files/' + файл;
/** Описание снимка → { описание без ссылки, файл или '' }. */
export function файлСнимка(desc) {
  const s = String(desc || '');
  const m = s.match(ФАЙЛ_СНИМКА);
  return m ? { описание: s.slice(0, m.index).trim(), файл: m[1] } : { описание: s.trim(), файл: '' };
}

// Фото: [PHOTO: что на снимке] или [ФОТО: ...]. Подпись остаётся подписью.
function parsePhoto(text) {
  const m = String(text || '').match(/\[(?:PHOTO|ФОТО|IMG|СНИМОК)\s*:?\s*([^\]]*)\]/i);
  if (!m) return null;
  const { описание, файл } = файлСнимка(m[1]);
  return { tag: m[0], desc: описание, file: файл };
}

// Видео: [VIDEO: что в кадре] или [ВИДЕО: ...]. Длительность необязательна и
// пишется как [VIDEO_1:24: ...] — тем же способом, что у голосовых, чтобы
// модели не пришлось запоминать второй формат.
function parseVideo(text) {
  const m = String(text || '').match(/\[(?:VIDEO|ВИДЕО|VID|РОЛИК)[ _]?(\d{1,2}:\d{2})?\s*:?\s*([^\]]*)\]/i);
  if (!m) return null;
  return { tag: m[0], dur: (m[1] || '').trim(), desc: (m[2] || '').trim() };
}

// Ответ на конкретное сообщение: [REPLY: кого цитируем :: что было сказано].
// Разделитель «::», а не «|»: вертикальная черта уже режет саму строку
// сообщения на текст, время и отметку о прочтении, и тег доезжал сюда
// обрубленным на первой же черте.
// Имя необязательно — тогда цитата идёт без подписи.
function parseReply(text) {
  const m = String(text || '').match(/\[(?:REPLY|ОТВЕТ|RE)\s*:\s*([^\]]*)\]/i);
  if (!m) return null;
  const тело = (m[1] || '').trim();
  const черта = тело.indexOf('::');
  return черта > -1
    ? { tag: m[0], who: тело.slice(0, черта).trim(), quote: тело.slice(черта + 2).trim() }
    : { tag: m[0], who: '', quote: тело };
}

// Переслано: [FWD: от кого] или [ПЕРЕСЛАНО: от кого].
function parseForward(text) {
  const m = String(text || '').match(/\[(?:FWD|FORWARD|ПЕРЕСЛАНО|ПЕРЕСЛАЛ[АО]?)\s*:?\s*([^\]]*)\]/i);
  if (!m) return null;
  return { tag: m[0], from: (m[1] || '').trim() };
}

// Телефон оказался у другого человека. [BY: кто] — он набрал это
// сообщение; [BY: кто :: что сделал] — сделал что-то без текста (заблокировал,
// прочёл переписку).
function parseBy(text) {
  const m = String(text || '').match(/\[(?:BY|ЧУЖАЯ РУКА)\s*:\s*([^\]]*)\]/i);
  if (!m) return null;
  const тело = (m[1] || '').trim();
  const черта = тело.indexOf('::');
  const who = (черта > -1 ? тело.slice(0, черта) : тело).trim();
  return who ? { tag: m[0], who, what: черта > -1 ? тело.slice(черта + 2).trim() : '' } : null;
}
// Блокировка контакта. «Заблокировала телефон» — это экран, а не контакт;
// «хотела заблокировать» — не случилось; из нескольких действий важно последнее.
const БЛОК_УСТРОЙСТВА = /(?:за|раз)блок\S*\s+(?:\S+\s+)?(?:телефон|экран|устройств|смартфон|мобильн)\S*|(?:un)?(?:b?lock)\S*\s+(?:the\s+|her\s+|his\s+|their\s+)?(?:phone|screen|device)/giu;
const НЕ_СЛУЧИЛОСЬ = /(?<![\p{L}])(?:хотел\S*|собирал\S*|пыта\S*|попыта\S*|чуть не|почти|не стал\S*|не смог\S*|не заблок\S*|не блок\S*|tried|wanted|almost|nearly|didn'?t|did not|failed)(?![\p{L}])/iu;
function видБлокировки(что) {
  const s = String(что || '').toLowerCase().replace(БЛОК_УСТРОЙСТВА, ' ');
  if (НЕ_СЛУЧИЛОСЬ.test(s)) return '';
  const все = [...s.matchAll(/разблок|unblock|заблок|ч[её]рн\S* спис|black.?list|(?<![a-z])block/gu)];
  if (!все.length) return '';
  return /^(?:разблок|unblock)/.test(все[все.length - 1][0]) ? 'unblock' : 'block';
}

// Строка начинается с тега, отправитель не написан. Иначе двоеточие тега
// принималось за конец имени отправителя.
export const начинаетсяСТега = (s) => /^\[(?:BY|FWD|FORWARD|ПЕРЕСЛАНО|REPLY|ОТВЕТ|RE)\s*:/i.test(String(s || ''));
const ЗАГОЛОВОК_БЛОКА = 'Контакт заблокирован', ЗАГОЛОВОК_ЗА_КАДРОМ = 'Кто-то брал этот телефон';

/** Строка без текста, только с тем, что сделали за кадром: { фраза, блок } или null. */
export function действиеЗаКадром(строка) {
  const by = parseBy(строка);
  if (!by || !by.what || String(строка).replace(by.tag, '').trim()) return null;
  return { кто: by.who, фраза: by.who + ' ' + by.what, блок: видБлокировки(by.what) };
}

/** То, что за кадром: закрыто, раскрывается по нажатию. */
export function заКадромHTML(д, время = '') {
  const заголовок = д.блок === 'block' ? ЗАГОЛОВОК_БЛОКА : ЗАГОЛОВОК_ЗА_КАДРОМ;
  return `<details class="hud-offscreen${д.блок === 'block' ? ' is-block' : ''}" data-reveal="1"><summary>${д.блок === 'block' ? G_ICONS.block : ''}<span>${заголовок}</span></summary>`
    + `<div class="hud-offscreen-text">${defeatWI(escapeHtml(д.фраза))}${время ? ` <small>${escapeHtml(время)}</small>` : ''}</div></details>`;
}

/** Текст для превью и уведомлений: без служебных шапок над сообщением. */
// Живой звонок игрока (user-chat-ui.js): в заметке звонка — ссылка
// «(call: hud-call-…)» на расшифровку. На экране её не видно.
const ССЫЛКА_ЗВОНКА = /\s*\(call:\s*(hud-call-[A-Za-z0-9-]+)\)/i;
export function безШапокСообщения(строка) {
  let p = String(строка || '').replace(ССЫЛКА_ЗВОНКА, '').trim();
  const by = parseBy(p);
  if (by) p = p.replace(by.tag, '').trim();
  const forward = parseForward(p);
  if (forward) p = p.replace(forward.tag, '').trim();
  const reply = parseReply(p);
  if (reply) p = p.replace(reply.tag, '').trim();
  const перевод = разобратьПеревод(p);
  if (перевод) p = `Денежный перевод ${суммаСловами(перевод)}${перевод.заметка ? ' — ' + перевод.заметка : ''}`;
  if (p || !by) return p;
  return видБлокировки(by.what) === 'block' ? ЗАГОЛОВОК_БЛОКА : ЗАГОЛОВОК_ЗА_КАДРОМ;
}

// Перевод денег: [TRANSFER: 500 ₽ ;; на такси]. Сумма всегда без знака —
// платит отправитель строки; «;;» по той же причине, что у опроса.
const ТЕГ_ПЕРЕВОДА = /\[(?:TRANSFER|ПЕРЕВОД|MONEY)\s*:\s*([^\]]*)\]/i;
/** «500 ₽ ;; на такси» → { tag, сумма: 500, валюта: '₽', заметка } или null. */
export function разобратьПеревод(text) {
  const m = String(text || '').match(ТЕГ_ПЕРЕВОДА);
  if (!m) return null;
  const [голова, ...хвост] = m[1].split(';;');
  // «12 000 ₽» — пробел внутри числа убираем, и валюту берём из той же строки.
  const слитно = String(голова || '').replace(/(\d)[\s\u00a0\u202f]+(?=\d{3}\b)/g, '$1');
  const ч = слитно.match(/([+\-−]?)\s*(\d+(?:[.,]\d+)?)/);
  if (!ч) return null;
  const сумма = Number(ч[2].replace(',', '.'));
  if (!Number.isFinite(сумма) || сумма <= 0) return null;
  const валюта = слитно.replace(ч[0], '').replace(/^[\s,;:.]+|[\s,;:.]+$/g, '').slice(0, 12);
  return { tag: m[0], сумма, валюта, заметка: хвост.join(';;').trim() };
}
/**
 * Отпечаток перевода — без имён и вида записи суммы: «2 500 $» и «2500 $» один
 * перевод. сВременем — добавить ЧЧ:ММ из поля времени строки (кошелёк и «Быт»
 * различают два одинаковых перевода в разное время). '' — в строке не перевод.
 */
export function подписьПеревода(строка, { сВременем = false } = {}) {
  const п = разобратьПеревод(строка);
  if (!п) return '';
  const норм = (s) => String(s || '').toLowerCase().replace(/[\s.,;:!?«»"'—–-]+/g, ' ').trim();
  const время = сВременем ? ((String(строка).split('|')[1] || '').match(/\d{1,2}:\d{2}/) || [''])[0] : '';
  return ['xfer', п.сумма, норм(п.валюта), норм(п.заметка), время].join('|');
}
/** Строка перевода для сообщения игрока. */
export function строкаПеревода(сумма, валюта = '', заметка = '') {
  const чисто = (s) => String(s || '').replace(/[\[\]|]/g, ' ').replace(/;;/g, ';').replace(/\s+/g, ' ').trim();
  const n = Math.round(Number(сумма) * 100) / 100;
  return `[TRANSFER: ${n}${чисто(валюта) ? ' ' + чисто(валюта) : ''}${чисто(заметка) ? ' ;; ' + чисто(заметка) : ''}]`;
}
const суммаСловами = (п) => `${п.сумма.toLocaleString('ru-RU')}${п.валюта ? ' ' + п.валюта : ''}`;
function buildTransferHTML(п) {
  // Комментарий к переводу — внутри карточки, как в банковском приложении.
  return `<div class="hud-msg-xfer"><div class="hud-msg-xfer-top"><span class="hud-msg-xfer-ico" aria-hidden="true">${G_ICONS.card}</span><span class="hud-msg-xfer-body"><b class="hud-msg-xfer-sum">${escapeHtml(суммаСловами(п))}</b><small>Денежный перевод</small></span></div>`
    + (п.заметка ? `<div class="hud-msg-xfer-note"><small>Комментарий</small><span>${defeatWI(escapeHtml(п.заметка))}</span></div>` : '') + `</div>`;
}

// Опрос: [POLL: Вопрос ;; Вариант = Кто, Кто ;; Вариант без голосов].
// Разделитель «;;» по той же причине, что и у цитаты: «|» занят разбором
// самой строки сообщения.
// Проценты считаем сами: заставлять модель делить в уме — верный способ
// получить «40% и 40%» при трёх голосах из пяти.
function parsePoll(text) {
  const m = String(text || '').match(/\[(?:POLL|ОПРОС|ГОЛОСОВАНИЕ)\s*:\s*([\s\S]*?)\]/i);
  if (!m) return null;
  const части = (m[1] || '').split(/;;/).map(s => s.trim()).filter(Boolean);
  if (!части.length) return null;
  const вопрос = части.shift();
  const варианты = части.map(кусок => {
    const знак = кусок.indexOf('=');
    const подпись = знак > -1 ? кусок.slice(0, знак).trim() : кусок.trim();
    const голоса = знак > -1
      ? кусок.slice(знак + 1).split(/[,;]/).map(s => s.trim()).filter(Boolean)
      : [];
    return { label: подпись, voters: голоса };
  }).filter(в => в.label);
  if (!варианты.length) return null;
  const всего = варианты.reduce((n, в) => n + в.voters.length, 0);
  for (const в of варианты) {
    в.count = в.voters.length;
    в.percent = всего ? Math.round((в.count / всего) * 100) : 0;
  }
  const лучший = Math.max(...варианты.map(в => в.count));
  for (const в of варианты) в.leading = всего > 0 && в.count === лучший;
  return { tag: m[0], question: вопрос, options: варианты, total: всего };
}

// Осциллограмма голосового. Полоски выводим из самого текста: одно и то же
// сообщение всегда рисуется одинаково, а разные — по-разному. Случайные
// числа не годятся: при каждой пересборке карточки узор бы менялся.
function voiceWaveHTML(seed, dur) {
  const полос = 34;
  let h = hudHashSeed(String(seed || '') + '|' + String(dur || ''));
  let out = '';
  for (let i = 0; i < полос; i++) {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    // Края тише середины — так это выглядит как речь, а не как забор.
    const огибающая = 0.45 + 0.55 * Math.sin((Math.PI * (i + 0.5)) / полос);
    const высота = Math.round((18 + (h % 62)) * огибающая);
    out += `<i style="height:${Math.max(12, высота)}%"></i>`;
  }
  return `<span class="hud-voice-wave" aria-hidden="true">${out}</span>`;
}

// Разметка опроса. Проценты и ширина полос считаются здесь, модель
// присылает только голоса.
function buildPollHTML(poll) {
  const строки = poll.options.map(в => {
    const кто = в.voters.length
      ? `<span class="hud-poll-voters">${defeatWI(escapeHtml(в.voters.join(', ')))}</span>`
      : '';
    return `<div class="hud-poll-option${в.leading && poll.total ? ' is-leading' : ''}">
        <div class="hud-poll-head">
          <span class="hud-poll-label">${defeatWI(escapeHtml(в.label))}</span>
          <span class="hud-poll-percent">${в.percent}%</span>
        </div>
        <div class="hud-poll-bar"><span style="width:${в.percent}%"></span></div>
        ${кто}
      </div>`;
  }).join('');
  const итог = poll.total
    ? `${poll.total} ${склонениеГолосов(poll.total)}`
    : 'Пока никто не выбрал';
  return `<div class="hud-poll">
      <div class="hud-poll-question">${defeatWI(escapeHtml(poll.question))}</div>
      ${строки}
      <div class="hud-poll-total">${итог}</div>
    </div>`;
}

function склонениеГолосов(n) {
  const сотня = n % 100, десяток = n % 10;
  if (сотня >= 11 && сотня <= 14) return 'голосов';
  if (десяток === 1) return 'голос';
  if (десяток >= 2 && десяток <= 4) return 'голоса';
  return 'голосов';
}

// Устойчивый ключ сообщения: считается из исходной строки, поэтому не
// меняется ни от пересборки карточки, ни от того, что на пузырь навесили
// пометку-реакцию.
export function msgKey(rawMessage) {
  const s = String(rawMessage || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

// Внутренности пузыря: снимок, ролик, голосовое или просто текст.
// Один сборщик на оба мессенджера — личный телефон и перехваты. Раньше разбор
// жил прямо в цикле телефона, и в перехватах снимки с роликами оставались
// сырым тегом [PHOTO: ...] посреди текста.
/**
 * Плитка снимка или ролика: { html, остаток } — остаток текста без тега. null — вложения нет.
 * Картинку рисуем сами: пока её нет, плитка с подписью. Цвет выводим из подписи, чтобы
 * разные снимки отличались друг от друга, а не выглядели одной заглушкой.
 * снимок(описание, подпись) — { файл, кнопки }: своя картинка сообщения и кнопки к ней.
 * сведения — { от, время } для просмотра там, где плитка лежит не в пузыре.
 */
export function плиткаВложения(message, снимок = null, сведения = null) {
  const photo = parsePhoto(message);
  // Ролик — то же самое плюс кнопка воспроизведения и длительность; картинка у него — кадр из ролика.
  const медиа = photo || parseVideo(message);
  if (!медиа) return null;
  const ролик = !photo, остаток = String(message).replace(медиа.tag, '').trim();
  const цвет = HUD_AVATAR_COLORS[hudHashSeed(медиа.desc || (ролик ? 'video' : 'photo')) % HUD_AVATAR_COLORS.length];
  // Модель бывает пишет «[PHOTO] Мой кот»: что на снимке, сказано в подписи.
  const описание = медиа.desc || остаток;
  // Кнопки лежат на плитке, но не внутри неё — плитка сама кнопка.
  const свой = снимок && описание && !медиа.file ? снимок(описание, медиа.desc ? остаток : '') : null;
  const файл = свой ? свой.файл : медиа.file || '';
  // Настоящая картинка — поверх плитки; не загрузилась — остаётся плитка.
  const картинка = файл ? `<img class="hud-msg-photo-img" src="${escapeHtml(путьСнимка(файл))}" alt="${escapeHtml(описание || 'Фото')}" loading="lazy" decoding="async">` : '';
  const кадр = ролик
    ? `<span class="hud-msg-photo-frame"><span class="hud-msg-video-play" aria-hidden="true"></span>${медиа.dur ? `<span class="hud-msg-video-dur">${escapeHtml(медиа.dur)}</span>` : ''}</span>`
    : `<span class="hud-msg-photo-frame">${G_ICONS.image}</span>`;
  const html = `${свой ? '<div class="hud-msg-shot">' : ''}<div class="hud-msg-photo${ролик ? ' hud-msg-video' : ''} hud-msg-media${файл ? ' has-img' : ''}" role="button" tabindex="0" data-media="${ролик ? 'video' : 'photo'}"
              data-media-desc="${escapeHtml(описание)}"${ролик ? ` data-media-dur="${escapeHtml(медиа.dur)}"` : ''}${файл ? ` data-media-src="${escapeHtml(путьСнимка(файл))}"` : ''}${сведения ? ` data-media-from="${escapeHtml(сведения.от || '')}" data-media-time="${escapeHtml(сведения.время || '')}"` : ''}
              title="${ролик ? 'Открыть описание ролика' : файл ? 'Открыть снимок' : 'Открыть описание снимка'}"
              style="--shot: ${цвет}">
           ${кадр}${картинка}
           ${медиа.desc ? `<span class="hud-msg-photo-cap">${defeatWI(escapeHtml(медиа.desc))}</span>` : ''}
         </div>${свой ? свой.кнопки + '</div>' : ''}`;
  return { html, остаток };
}

export function buildBubbleInner(rawMessage, { владелец = '', снимок = null } = {}) {
  let message = String(rawMessage || '');

  // Подпись «вместо владельца» — самой первой: она про всё сообщение. Сам
  // владелец вместо себя писать не может, такой тег просто снимаем.
  const найденаРука = parseBy(message);
  if (найденаРука) message = message.replace(найденаРука.tag, '').trim();
  const рука = найденаРука && !(владелец && namesLikelySame(найденаРука.who, владелец)) ? найденаРука : null;

  // Шапки снимаем первыми: «переслано» и цитата стоят над содержимым
  // пузыря, каким бы оно ни было — текстом, снимком или голосовым.
  const forward = parseForward(message);
  if (forward) message = message.replace(forward.tag, '').trim();
  const reply = parseReply(message);
  if (reply) message = message.replace(reply.tag, '').trim();

  const шапка = (рука
    ? `<div class="hud-msg-by" title="Это написал не владелец телефона">${G_ICONS.pen}<span>Вместо владельца: ${defeatWI(escapeHtml(рука.who))}</span></div>`
    : '')
  + (forward
    ? `<div class="hud-msg-fwd">${G_ICONS.forward} Переслано${forward.from ? ' от ' + defeatWI(escapeHtml(forward.from)) : ''}</div>`
    : '')
  + (reply
    ? `<div class="hud-msg-reply">${reply.who ? `<span class="hud-msg-reply-who">${defeatWI(escapeHtml(reply.who))}</span>` : ''}`
      + `<span class="hud-msg-reply-text">${defeatWI(escapeHtml(reply.quote))}</span></div>`
    : '');

  // Перевод — карточкой: сумма крупно, сообщение к переводу под ней.
  const перевод = разобратьПеревод(message);
  if (перевод) {
    const остаток = message.replace(перевод.tag, '').trim();
    return шапка + buildTransferHTML(перевод.заметка || !остаток ? перевод : { ...перевод, заметка: остаток });
  }

  // Опрос занимает пузырь целиком: подпись к нему не нужна.
  const poll = parsePoll(message);
  if (poll) {
    const остаток = message.replace(poll.tag, '').trim();
    return шапка + buildPollHTML(poll)
      + (остаток ? `<div class="hud-msg-text" style="word-break: break-word;">${escapeHtml(остаток)}</div>` : '');
  }

  // Голосовое: [VOICE_M:SS]. Длительность необязательна.
  let isVoice = false, voiceDur = '';
  const voiceMatch = message.match(/\[(?:VOICE|ГОЛОС)_?(\d{1,2}:\d{2})?\]/i);
  if (voiceMatch) {
    isVoice = true;
    voiceDur = voiceMatch[1] || '0:15';
    message = message.replace(voiceMatch[0], '').trim();
  }

  const вложение = плиткаВложения(message, снимок);
  if (вложение) message = вложение.остаток;

  const подпись = message ? `<div class="hud-msg-text" style="word-break: break-word;">${escapeHtml(message)}</div>` : '';
  if (вложение) return шапка + вложение.html + подпись;
  if (isVoice) {
    // Вместо ровной черты — полоски, выведенные из самого текста: голосовые
    // перестают быть одинаковыми заглушками.
    return шапка + `<div class="hud-voice-player"><div class="hud-voice-btn">▶</div>`
      + voiceWaveHTML(message || rawMessage, voiceDur)
      + `<span class="hud-voice-time">${escapeHtml(voiceDur)}</span></div>` +
      // Расшифровка есть у каждого голосового. Если модель не написала слов,
      // так и говорим, а не прячем раскрывашку: иначе кажется, что сломалось.
      (message
        ? `<details class="hud-voice-details"><summary>Расшифровка</summary><div class="hud-voice-text">${escapeHtml(message)}</div></details>`
        : `<details class="hud-voice-details is-empty"><summary>Расшифровка</summary><div class="hud-voice-text">Слов в этом голосовом модель не записала.</div></details>`);
  }
  return шапка + `<div class="hud-msg-text" style="word-break: break-word;">${escapeHtml(message)}</div>`;
}

// Звонок как событие во всю ширину: одна строка и в телефоне, и в перехватах.
export function buildCallRow(rawMessage, { sender = '', time = '', outgoing = false } = {}) {
  const call = parseCall(rawMessage);
  if (!call) return '';
  const dir = call.dir || (outgoing ? 'out' : 'in');
  const номер = (String(rawMessage || '').match(ССЫЛКА_ЗВОНКА) || [])[1] || '';
  const note = безШапокСообщения(String(rawMessage || '').replace(call.tag, '').trim());
  // Есть расшифровка — полоса открывает её (user-chat-ui.js, data-uc="call-tr").
  const открыть = номер ? ` data-uc="call-tr" data-call-id="${escapeHtml(номер)}" role="button" tabindex="0" title="Расшифровка звонка"` : '';
  return `<div class="hud-call-row is-${call.outcome} dir-${dir}${номер ? ' has-transcript' : ''}"${открыть}>
      <span class="hud-call-ico">${call.outcome === 'missed' ? G_ICONS.callMiss : dir === 'out' ? G_ICONS.callOut : G_ICONS.callIn}</span>
      <span class="hud-call-body">
        <b>${dir === 'out' ? 'Исходящий' : 'Входящий'} — ${escapeHtml(CALL_WORD[call.outcome])}</b>
        <small>${defeatWI(escapeHtml(sender))}${call.dur ? ' · ' + ДЛИТ + escapeHtml(call.dur) : ''}${note ? ' · ' + defeatWI(escapeHtml(note)) : ''}</small>
      </span>
      ${time ? `<span class="hud-call-time">${escapeHtml(time)}</span>` : ''}${номер ? `<span class="hud-call-tr" aria-hidden="true">${G_ICONS.chat}</span>` : ''}
    </div>`;
}

const CALL_WORD = {
  answered: 'Разговор состоялся',
  declined: 'Звонок отклонён',
  missed:   'Пропущенный звонок',
};
