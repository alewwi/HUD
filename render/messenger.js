// hud-manager/render/messenger.js
//
// Список переписок и сами переписки в телефоне персонажа: строки списка,
// шапка открытого чата, пузыри, счётчики непрочитанного, участники группы.
//
// Вынесено из phone.js: тот разросся до девятисот строк и держал в себе
// разом мессенджер, кошелёк, календарь и сборку самого аппарата.

import { escapeHtml, defeatWI, hudHashSeed, sanitizeText, адресДляCss } from '../utils.js?v=23.91.31-species.1';
import { HUD_AVATAR_COLORS } from '../avatars.js?v=23.91.31-species.1';
import { G_ICONS } from './icons.js?v=23.91.31-species.1';
import { собратьЛенту, непрочитанные, времяВСписке, разобратьСообщение, исходящееСообщение } from './msg-feed.js?v=23.91.31-species.1';
import { avaFace, чатОбщий, msgTimeOf, collectCounterparts, контактСНастоящимИменем, меткаЛожногоИмени, ложноеИмяHTML, имяКонтактаHTML, имяДляФото } from './phone-common.js?v=23.91.31-species.1';
import { безШапокСообщения, заКадромHTML, файлСнимка } from './msg-parts.js?v=23.91.31-species.1';
import { ключФонаЧата, обновитьФоныЧатов } from './phone-settings.js?v=23.91.31-species.1';
import { namesLikelySame } from '../names.js?v=23.91.31-species.1';
import { settings } from '../settings.js?v=23.91.31-species.1';
import { getSafeUserName, имяБезПриставки, инициалыИмени } from '../utils.js?v=23.91.31-species.1';
import { фотоПоИмени } from '../avatars.js?v=23.91.31-species.1';
import { чатСИгроком, ключЧерновика, адресФотоЗеркала, черновикИгрока, этоИгрок, именаИгрока, собеседникиЧата, ответОтложенНомера, ждётСПрошлых, строкаОтложено } from '../user-chat.js?v=23.91.31-species.1';
import { телефонИгрокаЗдесь } from '../phone-owner.js?v=23.91.31-species.1';
import { игрокДержит, рукаВкл } from '../phone-hand.js?v=23.91.31-species.1';
import { пишемЧерезPhoneST, печатаетPhoneST } from '../phone-st-link.js?v=23.91.31-species.1';

/**
 * Строка ввода чата с игроком (user-chat-ui.js): лицо игрока, «+», поле
 * «Написать как …» и отправка. Пузыри игрока — слева: экран читает владелец.
 * Черновик владельца (модель: он недописал игроку) — строкой над полем.
 */
export function строкаВводаИгрока({ где, чат, черновикВладельца = '', владелец = '', рука = '', номер = null, строки = null, имена = null, phoneST = false, печатает = null }) {
  // Чужая рука: пишет игрок, но от имени владельца телефона — его лицо и подпись.
  const игрок = рука || getSafeUserName();
  const фото = адресДляCss(фотоПоИмени(игрок));
  const лицо = фото ? `<i class="hud-uc-me has-img" style="background-image:url('${фото}')"></i>` : '<i class="hud-uc-me">' + escapeHtml(инициалыИмени(игрок, 1)) + '</i>';
  const черн = черновикИгрока(ключЧерновика(где, чат));
  const кто = escapeHtml(имяБезПриставки(игрок));
  // «Ответ потом» видно и сразу после перезагрузки, пока user-chat-ui.js не загружен.
  // Переписка Phone-ST при движке форка: отвечает форк, «ответа потом» у неё нет.
  const потом = !phoneST && ответОтложенНомера(номер, где, чат);
  const раньше = !phoneST && !рука && ждётСПрошлых(номер, где, чат, строки, имена || [игрок]);
  // Форк пишет ответ в эту переписку: «печатает…» сразу в разметке — карточку
  // пересобирают и посреди ответа (прокрутка, перерисовка), строка не должна мигать.
  // печатает — имя собеседника, '' — группа («Печатают…»), null — никто.
  const статус = phoneST && печатает !== null
    ? '<div class="hud-uc-status"><span class="hud-ask-typing"><i></i><i></i><i></i></span><span class="hud-uc-status-text">' + escapeHtml(печатает ? имяБезПриставки(печатает) + ' печатает…' : 'Печатают…') + '</span></div>'
    : '<div class="hud-uc-status' + (потом || раньше ? ' is-later' : '') + '"' + (раньше ? ' data-uc-unread="1"' : '') + (потом || раньше ? '>' + строкаОтложено(!потом) : ' hidden>') + '</div>';
  return статус
    + (рука ? '<div class="hud-uc-hand-note">✋ Пишете с телефона ' + кто + ' — от имени владельца</div>' : '')
    + (черновикВладельца ? '<div class="hud-uc-owner-draft">✎ ' + escapeHtml(имяБезПриставки(владелец)) + ' · не отправлено: «' + defeatWI(escapeHtml(черновикВладельца)) + '»</div>' : '')
    + '<div class="hud-phone-input-bar is-user-chat' + (черн ? ' has-text' : '') + '" data-uc-bar="1">'
    + '<span class="hud-phone-attach hud-uc-attach" data-uc="attach" role="button" tabindex="0" aria-label="Вложение" title="Голосовое, фото, видео, звонок">+</span>'
    // Поле — настоящее с самого начала: первые буквы не теряются, пока грузится user-chat-ui.js.
    + '<div class="hud-phone-inputfield hud-uc-field' + (черн ? ' has-draft' : '') + '" data-uc="field">' + лицо + '<textarea class="hud-uc-input" rows="1" enterkeyhint="send" aria-label="Написать как ' + кто + '" title="Написать как ' + кто + '" placeholder="Сообщение…">' + escapeHtml(черн) + '</textarea></div>'
    + '<span class="hud-phone-send hud-uc-send" data-uc="send" role="button" tabindex="0" aria-label="Отправить" title="Отправить">↑</span></div>';
}

/**
 * Плашка чужой руки над списком чатов (phone-hand.js): взять телефон, он у
 * игрока (открыт или заблокирован: разблокировать, вернуть) или у кого-то
 * ещё. Только на телефоне не самого игрока. Видна в последнем HUD (css).
 */
export function плашкаРуки(владелец, рука, uid = '') {
  if (!рукаВкл()) return '';
  if (телефонИгрокаЗдесь(String(uid).startsWith('phone2-') ? 'phx' : 'cm')) return '';
  const игрок = getSafeUserName();
  if (этоИгрок(владелец, именаИгрока(игрок))) return '';
  const кто = escapeHtml(имяБезПриставки(владелец || ''));
  if (рука && игрокДержит(рука, игрок)) {
    const открыт = рука.открыт === true;
    return '<div class="hud-hand-bar is-mine ' + (открыт ? 'is-open' : 'is-locked') + '" data-edit="phn/hd">'
      + '<span class="hud-hand-state">✋ <b>Телефон ' + кто + ' у вас</b><small>' + (открыт ? 'открыт — можно писать контактам от имени владельца' : 'заблокирован — читать можно, писать нельзя') + '</small></span>'
      + '<span class="hud-hand-acts">'
      + (открыт ? '' : '<button type="button" data-uc="hand-unlock">Разблокировать</button>')
      + '<button type="button" data-uc="hand-return">Вернуть телефон</button></span>'
      + (открыт ? '' : '<span class="hud-hand-ways" hidden>'
        + '<button type="button" data-uc="hand-how" data-how="code">Знаю код</button>'
        + '<button type="button" data-uc="hand-how" data-how="peek">Код подсмотрен</button>'
        + '<button type="button" data-uc="hand-how" data-how="sleep">Палец или лицо спящего владельца</button>'
        + '<button type="button" data-uc="hand-how" data-how="given">Владелец дал открытым</button></span>')
      + '</div>';
  }
  if (рука) return '<div class="hud-hand-bar is-other" data-edit="phn/hd"><span class="hud-hand-state">✋ <small>Телефон сейчас у ' + escapeHtml(имяБезПриставки(рука.кто)) + (рука.открыт === false ? ', заблокирован' : '') + '</small></span></div>';
  return '<div class="hud-hand-bar is-offer"><button type="button" data-uc="hand-take" title="Телефон ' + кто + ' оказался у вас в руках: писать контактам от имени владельца, пока тот не видит">✋ Взять телефон</button></div>';
}

/**
 * Кнопки под палитрой реакций (events.js, долгое нажатие на пузырь) в чатах
 * игрока: ответить, переслать, а своё непрочитанное — удалить. '' — не чат игрока.
 */
export function кнопкиПузыря(пузырь) {
  if (!пузырь || !пузырь.closest) return '';
  const телоЧата = пузырь.closest('.hud-phone-subbody[data-user-chat]');
  // Свой телефон игрока работает и без «Переписки от лица игрока» — она про телефон персонажа.
  if (!телоЧата || (settings.userChat === false && !телоЧата.hasAttribute('data-uc-own'))) return '';
  // Переписка Phone-ST при движке форка: её строки живут в форке, правят их там.
  if (телоЧата.hasAttribute('data-gp-key') && пишемЧерезPhoneST()) return '';
  const кто = (пузырь.closest('.hud-msg-content')?.querySelector('.hud-msg-sender')?.textContent || '').trim();
  let имена = [getSafeUserName()];
  try { const из = JSON.parse(пузырь.closest('.hud-phone-subbody[data-user-chat]').dataset.ucNames || '[]'); if (Array.isArray(из) && из.length) имена = из; } catch (_) { /* только имя персоны */ }
  // Чужая рука: стереть можно только набранное игроком — не настоящие сообщения владельца.
  const рукой = !!пузырь.closest('.hud-phone-subbody[data-uc-hand]');
  const свой = этоИгрок(кто, имена) && (!рукой || !!пузырь.querySelector('.hud-msg-by'));
  // Статус строки, а не значок: открытый чат рисует входящие прочитанными (events.js).
  const прочитан = /^(?:read|прочитан\S*)$/.test(String(пузырь.dataset.st || ''));
  return '<div class="hud-uc-actions">'
    + '<button type="button" data-uc="reply">' + G_ICONS.chat + '<span>Ответить</span></button>'
    + '<button type="button" data-uc="forward">' + G_ICONS.forward + '<span>Переслать</span></button>'
    + (свой && !прочитан ? '<button type="button" data-uc="delete">' + G_ICONS.block + '<span>Удалить</span></button>' : '')
    + '</div>';
}

// Участники группы — как они записаны в этом телефоне: «Котёнок» чёрточками
// (кто это — в подсказке), ложное имя — записью, как в контактах.
function участникиHTML(pp, контакты) {
  return String(pp).split(/[;,]/).map(s => s.trim()).filter(Boolean).map(имя => {
    const л = контактСНастоящимИменем(контакты, имя);
    if (!л) return defeatWI(escapeHtml(имя));
    return л.ярлык ? имяКонтактаHTML(л.сохранён, л, { пузырь: false }) : defeatWI(escapeHtml(л.сохранён));
  }).join(', ');
}

// Значок «Другой ответ»: две стрелки по кругу.
const ЗНАЧОК_ЗАНОВО = '<svg class="hud-uc-regen-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/></svg>';
// Суть строки — сам текст: разбор HUD переписывает подпись, время и статус.
const сутьСтроки = (s) => { const t = String(s || ''); const i = t.indexOf(':'); return (i >= 0 ? t.slice(i + 1) : t).split('|')[0].replace(/\s+/g, ' ').trim(); };

export function buildMessengerHTML(chatsMap, uid, mainCharName, sceneDate, контакты = null, рука = null, { перегенерация = {}, номер = null } = {}) {
  обновитьФоныЧатов();
  const chatKeys = Object.keys(chatsMap || {});
  if (chatKeys.length === 0) return '';
  // Список чатов — первый экран приложения, как в настоящем мессенджере.
  // Вкладок-плашек больше нет: чат открывается по строке из списка.
  let chatList = `<div class="hud-phone-chat-list">` + плашкаРуки(mainCharName, рука, uid);
  // Чужая рука (phone-hand.js): телефон у игрока и открыт — писать можно и в чатах владельца с другими.
  const рукойИгрока = !!рука && рука.открыт === true && игрокДержит(рука, getSafeUserName());
  let chatBodies = ``;

  chatKeys.forEach((rawChatName, idx) => {
    let chatObj = chatsMap[rawChatName];
    // Ни один чат не открыт по умолчанию: приложение стартует со списка.

    // Парсинг владельца телефона с фолбэком
    let rawOwner = String(chatObj.owner || '').trim();
    let activeOwner = (rawOwner && rawOwner.toLowerCase() !== 'empty' && rawOwner.toLowerCase() !== 'none') ? rawOwner : mainCharName;

    // Обрезаем дичь от ИИ в названиях.
    // Если название имеет вид «Владелец → Контакт», показываем только контакт.
    // Это влияет ТОЛЬКО на подпись чата/контакта, не на разбор и направление сообщений.
    let displayChatName = sanitizeText(rawChatName).trim();
    let dashIndex = displayChatName.indexOf(' — ');
    if (dashIndex === -1) dashIndex = displayChatName.indexOf(' - ');
    if (dashIndex > 0) displayChatName = displayChatName.substring(0, dashIndex).trim();

    const arrowParts = displayChatName.split(/\s*(?:→|->|←|↔|↔︎)\s*/).map(s => s.trim()).filter(Boolean);
    if (arrowParts.length > 1) {
      const ownerNorm = activeOwner.toLowerCase().replace(/\s+/g, ' ').trim();
      const ownerFirst = ownerNorm.split(' ')[0];
      const ownerIndex = arrowParts.findIndex(part => {
        const partNorm = part.toLowerCase().replace(/\s+/g, ' ').trim();
        return partNorm === ownerNorm || partNorm === ownerFirst || partNorm.startsWith(ownerNorm + ' ') || ownerNorm.startsWith(partNorm + ' ');
      });

      if (ownerIndex !== -1) {
        const contactParts = arrowParts.filter((_, i) => i !== ownerIndex);
        displayChatName = contactParts.join(' → ').trim();
      } else {
        // Если владельца нет в строке, не угадываем направление: берём правую часть.
        displayChatName = arrowParts[arrowParts.length - 1];
      }
    }

    // === УМНОЕ ИМЯ ЧАТА ===
    // Модель часто называет чат именем владельца телефона («Дамиан»), хотя
    // в шапке должен стоять собеседник. Разбираем участников из самих
    // сообщений и подставляем того, кто пишет владельцу.
    // Чат с игроком: в нём можно писать от его лица (user-chat-ui.js).
    // Игрок может быть записан в телефоне иначе («Озерова» — по фамилии): чат его и под этим именем.
    const именаИгрокаЗдесь = именаИгрока(getSafeUserName(), контакты);
    // На телефоне самого игрока (настройка «Чей телефон») каждый чат — его: писать можно в любом.
    const телефонЧата = String(uid).startsWith('phone2-') ? 'phx' : 'cm';
    const свойТелефон = телефонИгрокаЗдесь(телефонЧата) || этоИгрок(activeOwner, именаИгрокаЗдесь);
    // «Юзера и персонажа»: писать можно и отсюда — переписка видна на обоих телефонах (user-chat.js, зеркалоДвухТелефонов).
    // Свой телефон по «Чей телефон» — всегда: «Переписка от лица игрока» включает только телефон
    // персонажа и перехваты. Так же решают заметка следующему ответу и загрузка стилей.
    const пишетСам = телефонИгрокаЗдесь(телефонЧата);
    const участникИгрок = (свойТелефон || чатСИгроком(rawChatName, { pp: chatObj.participants, ms: chatObj.messages }, именаИгрокаЗдесь));
    const сИгроком = пишетСам || (settings.userChat !== false && участникИгрок);
    // Чужая рука: игрок пишет здесь от имени владельца — «свои» строки этого чата — владельца.
    const рукой = рукойИгрока && !сИгроком && !свойТелефон;
    // Игрок, записанный по фамилии («Грей»), подписывает свои строки именем
    // («Вера»): это один собеседник, а не группа. Иначе после первой же его
    // строки чат считался групповым и в «+» пропадал «Звонок». Остаётся то
    // имя, под которым он сохранён в телефоне.
    const counterparts = (() => {
      const все = collectCounterparts(chatObj.messages, activeOwner);
      const игрок = все.filter(c => этоИгрок(c, именаИгрокаЗдесь));
      if (игрок.length < 2) return все;
      const сохранён = игрок.find(c => именаИгрокаЗдесь.slice(1).some(з => этоИгрок(c, з))) || игрок[0];
      return все.filter(c => !игрок.includes(c) || c === сохранён);
    })();
    const isGroupChat = свойТелефон ? собеседникиЧата(rawChatName, chatObj, именаИгрокаЗдесь, имя => контактСНастоящимИменем(контакты, имя)?.настоящее || имя).length > 1 : Boolean(chatObj.participants) || counterparts.length > 1;
    const keyIsOwner = !displayChatName || namesLikelySame(displayChatName, activeOwner);

    if (keyIsOwner) {
      if (!isGroupChat && counterparts.length === 1) {
        displayChatName = counterparts[0];
      } else if (chatObj.participants) {
        // Групповой чат, названный именем владельца: собираем список участников.
        const others = String(chatObj.participants).split(/[;,]/).map(s => s.trim())
          .filter(Boolean).filter(n => !namesLikelySame(n, activeOwner));
        if (others.length) displayChatName = others.slice(0, 3).join(', ') + (others.length > 3 ? '…' : '');
      } else if (counterparts.length > 1) {
        displayChatName = counterparts.slice(0, 3).join(', ') + (counterparts.length > 3 ? '…' : '');
      }
    }
    if (!displayChatName) displayChatName = 'Без названия';
    // Контакт под чужим именем: в телефоне — как сохранено. Кто это на деле,
    // открывается по нажатию; лицо тоже по записи, иначе буква выдаст имя.
    const личность = isGroupChat ? null : контактСНастоящимИменем(контакты, displayChatName);
    if (личность) displayChatName = личность.сохранён;

    // Пустая строка честнее выдуманного «12:00»: если во всех сообщениях
    // времени нет, лучше не показывать никакого, чем неверное. Вчерашнее —
    // «Вчера», старое — датой: голые «20:14» вчерашнего читались сегодняшними.
    const сообщения = Array.isArray(chatObj.messages) ? chatObj.messages : [];
    let последнееСВременем = -1;
    сообщения.forEach((m, i) => { if (msgTimeOf(m)) последнееСВременем = i; });
    const latestTime = последнееСВременем >= 0 ? времяВСписке(сообщения, последнееСВременем, sceneDate) : '';
    const unreadCount = непрочитанные(сообщения, activeOwner).length;

    // Превью последнего сообщения для строки списка: снимаем служебные метки,
    // отправителя и время — остаётся только сам текст.
    let preview = '';
    if (Array.isArray(chatObj.messages) && chatObj.messages.length) {
      const lastRaw = String(chatObj.messages[chatObj.messages.length - 1] || '');
      const послед = разобратьСообщение(lastRaw);
      let p = послед.текст;
      p = безШапокСообщения(p).replace(/\[(?:VOICE|ГОЛОС)_?\d{0,2}:?\d{0,2}\]/gi, '🎤 Голосовое сообщение')
           .replace(/\[(?:VIDEO|ВИДЕО|VID|РОЛИК)[ _]?\d{0,2}:?\d{0,2}\s*:?\s*([^\]]*)\]/gi, (mm, d) => '🎬 Видео' + (d.trim() ? ': ' + d.trim() : ''))
           .replace(/\[(?:PHOTO|ФОТО|IMG|СНИМОК)\s*:?\s*([^\]]*)\]/gi, (mm, d) => { const о = файлСнимка(d).описание; return '📷 Фото' + (о ? ': ' + о : ''); })
           .replace(/\[(?:CALL|ЗВОНОК)\s*:?\s*([^\]]*)\]/gi, (mm, b) => /пропущ|missed/i.test(b) ? '📞 Пропущенный звонок' : '📞 Звонок')
           .replace(/\[\s*(?:удалено|deleted?|черновик|draft)\s*\]|✓+/gi, '').trim();
      // Недописанное своё — «Черновик:», удалённое — «Сообщение удалено»,
      // как в мессенджере, а не текстом, будто его отправили.
      if (послед.удалено) p = '🚫 Сообщение удалено';
      else if (послед.черновик && исходящееСообщение(послед.кто, activeOwner) && p) p = 'Черновик: ' + p;
      // Эмодзи на границе не режем пополам: от него остался бы «�».
      preview = p.length > 46 ? p.slice(0, 45).replace(/[\uD800-\uDBFF]$/, '') + '…' : p;
    }
    const avaColor = HUD_AVATAR_COLORS[hudHashSeed(displayChatName) % HUD_AVATAR_COLORS.length];
    const isGroup = свойТелефон ? isGroupChat : Boolean(chatObj.participants);
    const общий = чатОбщий(chatObj, displayChatName, activeOwner);

    chatList += `<button class="hud-phone-chat-row${unreadCount > 0 ? ' is-unread' : ''}" data-chat-target="subchat-${uid}-${idx}">
      ${avaFace(имяДляФото(displayChatName, личность), 'hud-phone-chat-ava', `linear-gradient(150deg, ${avaColor}, rgba(0,0,0,.55))`, isGroup ? '<i class="hud-phone-chat-group">👥</i>' : '', displayChatName, общий)}
      <span class="hud-phone-chat-meta">
        <b>${личность && личность.ложное ? меткаЛожногоИмени() : ''}${имяКонтактаHTML(displayChatName, личность, { пузырь: false })}</b>
        <small>${preview ? escapeHtml(preview) : 'Нет сообщений'}</small>
      </span>
      <span class="hud-phone-chat-side">
        <em>${escapeHtml(latestTime)}</em>
        ${unreadCount > 0 ? `<i class="hud-unread-badge">${unreadCount}</i>` : ''}
      </span>
    </button>`;

    // Лента нужна раньше шапки: «в сети» считается из неё.
    const лента = собратьЛенту(chatObj.messages, { переписка: [activeOwner, rawChatName],
      зеркало: адресФотоЗеркала(chatObj.messages), owner: activeOwner, сцена: sceneDate, черновикВПоле: true, блокВПоле: true, цветаИмён: isGroupChat, имяНаЭкране: (кто) => (контактСНастоящимИменем(контакты, кто) || { сохранён: кто }).сохранён, личность: (кто) => контактСНастоящимИменем(контакты, кто) });
    const строкаВСети = !isGroupChat && лента.вСети && !лента.блокировка ? `<span class="hud-phone-online">в сети: ${escapeHtml(лента.вСети)}</span>` : '';
    const ключФона = ключФонаЧата(displayChatName);

    // Для Phone-ST MMS означает именно «персонаж отправил игроку».
    const диалогИгрока = !isGroupChat && участникИгрок;
    chatBodies += `<div class="hud-phone-subbody"${диалогИгрока ? ' data-shot-player-chat="1"' : ''} id="subchat-${uid}-${idx}" data-chat-key="${escapeHtml(rawChatName)}"${chatObj.gpKey ? ` data-gp-key="${escapeHtml(chatObj.gpKey)}"` : ''} data-read-owner="${escapeHtml(activeOwner)}"${isGroup ? ' data-chat-group="1"' : ''}${сИгроком ? ` data-user-chat="1"${пишетСам ? ' data-uc-own="1"' : ''} data-uc-names="${escapeHtml(JSON.stringify(именаИгрокаЗдесь))}"` : рукой ? ` data-user-chat="1" data-uc-hand="${escapeHtml(activeOwner)}" data-uc-names="${escapeHtml(JSON.stringify([activeOwner]))}"` : ''}>
      <div class="hud-phone-header"><span class="hud-phone-back">⟨</span>${avaFace(имяДляФото(displayChatName, личность), 'hud-phone-head-ava', `linear-gradient(150deg, ${avaColor}, rgba(0,0,0,.55))`, '', displayChatName, общий)}<div class="hud-phone-title-group" ${chatObj.participants ? 'style="cursor:pointer;" title="Нажми, чтобы увидеть участников"' : ''}><span class="hud-phone-name">${имяКонтактаHTML(displayChatName, личность)}${chatObj.participants ? ' <span style="font-size:0.8em; color: color-mix(in srgb, currentColor 70%, #8a8690);">▾</span>' : ''}</span>${строкаВСети}${личность && личность.ложное ? ложноеИмяHTML(личность) : ''}${chatObj.participants ? `<div class="hud-phone-participants-list">${G_ICONS.people} Участники: ${участникиHTML(chatObj.participants, контакты)}</div>` : ''}</div><span class="hud-phone-options" data-chat-bg="${ключФона}" role="button" tabindex="0" aria-label="Фон этого чата" title="Фон этого чата">⋮</span></div>
      <div class="hud-phone-chat-area${isGroupChat ? ' is-group' : ''}" data-bgk="${ключФона}">`;
		
    // Сообщения, разделители дней и черновик — общая лента (msg-feed.js):
    // ровно то же самое рисуют перехваты.
    const activeDraft = лента.draft;
    chatBodies += лента.html;
    // «Другой ответ»: чат кончается ответом, пришедшим запросом переписки (user-chat-ui.js).
    const ответ = сИгроком && перегенерация ? перегенерация[rawChatName] : null;
    const ms = Array.isArray(chatObj.messages) ? chatObj.messages : [];
    if (Array.isArray(ответ) && ответ.length && ms.length >= ответ.length && ms.slice(-ответ.length).every((s, i) => сутьСтроки(s) === сутьСтроки(ответ[i]))) {
      chatBodies += `<div class="hud-uc-regen-row"><button type="button" class="hud-uc-regen" data-uc="regen" title="Попросить другой ответ. Пока он печатается, его можно отменить — вернётся прежний">${ЗНАЧОК_ЗАНОВО}<span>Другой ответ</span></button></div>`;
    }
    if (лента.блокировка) chatBodies += `</div><div class="hud-phone-input-bar is-blocked">${заКадромHTML(лента.блокировка, лента.блокировка.время)}</div></div>`;
    else if (сИгроком) chatBodies += `</div>${строкаВводаИгрока({ где: телефонЧата, чат: rawChatName, черновикВладельца: activeDraft, владелец: activeOwner, номер, строки: ms, имена: именаИгрокаЗдесь, phoneST: !!chatObj.gpKey && пишемЧерезPhoneST(), печатает: chatObj.gpKey && печатаетPhoneST() === chatObj.gpKey ? (isGroup ? '' : rawChatName) : null })}</div>`;
    else if (рукой) chatBodies += `</div>${строкаВводаИгрока({ где: телефонЧата, чат: rawChatName, черновикВладельца: activeDraft, владелец: activeOwner, рука: activeOwner, номер })}</div>`;
    else chatBodies += `</div><div class="hud-phone-input-bar"><span class="hud-phone-attach">+</span><div class="hud-phone-inputfield ${activeDraft ? 'draft-active' : 'placeholder'}">${activeDraft ? escapeHtml(activeDraft) : 'Сообщение...'}</div><span class="hud-phone-send disabled">↑</span></div></div>`;
  });
  return chatList + `</div>` + `<div class="hud-phone-chat-stage">` + chatBodies + `</div>`;
}
