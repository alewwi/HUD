// hud-manager/render/intercepts.js
//
// Домен «Перехваты»: чужие переписки, которые видит игрок.
// Вынесено из index.js без изменения поведения.

import { имяДляВкладки } from '../utils.js?v=23.91.44-species.1';
import { escapeHtml, defeatWI, hudHasMeaningfulValue, sanitizeText, имяБезПриставки, инициалыИмени } from '../utils.js?v=23.91.44-species.1';
import { плиткаВложения, безШапокСообщения } from './msg-parts.js?v=23.91.44-species.1';
import { фотоПоИмени } from '../avatars.js?v=23.91.44-species.1';
// Снимки, ролики, голосовые и звонки собирает тот же код, что и в личном
// телефоне. Своя копия разбора здесь означала бы, что новый формат от модели
// в одном мессенджере работает, а в другом остаётся сырым тегом в тексте.
import { собратьЛенту, снимкиЛенты, безПрежних, ПЕРЕХВАТ, моментПоследнего, тотЖеВПереписке, разобратьСообщение, непрочитанные, полеВремени } from './msg-feed.js?v=23.91.44-species.1';
import { видБлока } from './views.js?v=23.91.44-species.1';
import { видПерехватов, строкаПротокола } from './views-diary.js?v=23.91.44-species.1';
import { settings } from '../settings.js?v=23.91.44-species.1';
import { getSafeUserName } from '../utils.js?v=23.91.44-species.1';
import { G_ICONS } from './icons.js?v=23.91.44-species.1';
import { перехватИгрока } from '../user-chat.js?v=23.91.44-species.1';
import { строкаВводаИгрока } from './messenger.js?v=23.91.44-species.1';

// Переписка игрока с другим человеком (user-chat-ui.js): лежит в перехватах
// как телефон того, кому игрок пишет, — с полем ввода вместо «только чтение».
const своя = (i) => settings.userChat !== false && перехватИгрока({ tg: i && i.target, cn: i && i.chatName, pp: i && i.participants, ms: i && i.messages }, getSafeUserName());
const кнопкаНаписать = () => (settings.userChat !== false ? `<button type="button" class="hud-phone-subtab hud-uc-new-tab" data-uc="new" title="Написать от лица игрока" aria-label="Написать">${G_ICONS.pen}</button>` : '');

// Кружок отправителя в перехвате: фото (ручное, персона, карточка) фоном либо инициал.
// Разметка и классы прежние — картинку прячет за собой класс has-img.
function interceptFace(sender) {
  const url = фотоПоИмени(sender);
  const letter = String(sender || '').trim() ? инициалыИмени(sender, 1) : '?';
  return '<div class="hud-msg-avatar hud-intercept-avatar' + (url ? ' has-img' : '') +
    '" data-ava-auto="1" data-ava-name="' + escapeHtml(String(sender || '')) + '" data-ava-bg="none"' +
    (url ? ' style="background-image:url(\'' + url + '\')"' : '') +
    '>' + escapeHtml(letter) + '</div>';
}

// Кто участвует в перехваченной переписке. Модель поле participants почти
// никогда не присылает — а строки сообщений всегда вида «А -> Б: текст»,
// то есть состав известен и без неё. Раньше без этого поля шапка просто
// переставала быть кнопкой: нажимать было не на что.
// Один человек под разными подписями — одно имя, самое полное («Декан» и
// «Декан Торвальд» — Декан Торвальд). Адресат «-> All», «-> название группы» —
// не участник: прежде он и был тем самым «третьим» в переписке двоих.
// Звонок, опрос и перевод занимают сообщение целиком: снимка у них нет, как и в пузырях телефона.
const БЕЗ_СНИМКА = /\[(?:CALL|ЗВОНОК|POLL|ОПРОС|TRANSFER|ПЕРЕВОД|MONEY)(?=[\s:_\]])/i;
const ВСЕМ = /^(?:all|everyone|group|chat|все|всем|чат|группа|группе)$/i;
export function interceptParticipants(intercept) {
  const чат = String((intercept && intercept.chatName) || '').trim().toLowerCase();
  const имена = [];
  // Адресат с названием чата — сама группа («-> LANTERN_HQ_SEC»). Но личный
  // чат часто назван именем собеседника («Gordon Reid»): кто сам пишет в
  // переписке, тот человек, а не группа, и из состава не выпадает.
  const строки = Array.isArray(intercept && intercept.messages) ? intercept.messages : [];
  const пишет = (v) => строки.some(raw => {
    const m = String(raw || '').split('|')[0].match(/^\s*([^:]+?)\s*(?:->|→|:)/);
    return m && m[1].trim().toLowerCase() === v.toLowerCase();
  });
  const добавить = (raw) => {
    const v = String(raw || '').replace(/\[[^\]]*\]/g, '').trim();
    if (!v || v.length > 40 || /^unknown$/i.test(v) || ВСЕМ.test(v) || (чат && v.toLowerCase() === чат && !пишет(v))) return;
    const i = имена.findIndex(x => тотЖеВПереписке(x, v));
    if (i < 0) имена.push(v);
    else if (v.length > имена[i].length) имена[i] = v;
  };
  const явные = String((intercept && intercept.participants) || '')
    .split(/[;,]/).map(v => v.trim()).filter(Boolean);
  явные.forEach(добавить);
  // Модель назвала двоих и больше — им и верим (после склейки написаний).
  if (имена.length >= 2) return имена.join('; ');

  for (const raw of строки) {
    const первая = String(raw || '').split('|')[0];
    const m = первая.match(/^\s*([^:]+?)\s*(?:->|→)\s*([^:]+?)\s*:/);
    if (m) { добавить(m[1]); добавить(m[2]); continue; }
    const один = первая.match(/^\s*([^:]{1,40}?)\s*:/);
    if (один) добавить(один[1]);
  }
  return имена.length >= 2 ? имена.join('; ') : '';
}

// Собеседник перехваченной переписки — не владелец телефона. «Анна → Марк»
// с телефона Анны — Марк; «Austin & Angela» с телефона Остина — Angela.
export function имяСобеседника(targetName, chatName) {
  const interceptArrowParts = chatName.split(/\s*(?:→|->|←|↔|↔︎)\s*/).map(s => s.trim()).filter(Boolean);
  if (interceptArrowParts.length > 1) {
    const targetNorm = targetName.toLowerCase().replace(/\s+/g, ' ').trim();
    const targetFirst = targetNorm.split(' ')[0];
    const targetIndex = interceptArrowParts.findIndex(part => {
      const partNorm = part.toLowerCase().replace(/\s+/g, ' ').trim();
      return partNorm === targetNorm || partNorm === targetFirst ||
        partNorm.startsWith(targetNorm + ' ') || targetNorm.startsWith(partNorm + ' ');
    });
    if (targetIndex !== -1) return interceptArrowParts.filter((_, i) => i !== targetIndex).join(' → ').trim();
    return interceptArrowParts[interceptArrowParts.length - 1];
  }
  if (/\s(?:&|and|и)\s/i.test(chatName)) {
    const части = chatName.split(/\s+(?:&|and|и)\s+/i).map(s => s.trim()).filter(Boolean);
    const свои = части.filter(ч => тотЖеВПереписке(ч, targetName));
    if (части.length === 2 && свои.length === 1) return части.find(ч => ч !== свои[0]);
  }
  return chatName;
}

// Звонок в протоколе — по-русски: «outgoing, missed» → «исходящий, пропущен».
const ЗВОНОК = { outgoing: 'исходящий', incoming: 'входящий', missed: 'пропущен', answered: 'принят', declined: 'сброшен', rejected: 'сброшен', video: 'видео', audio: 'голосом' };
// Переписка для видов (render/views-diary.js): строки — кто, кому, текст без тегов.
// Снимок и ролик — той же плиткой с кнопками, что и в телефоне: вид ставит её под строку.
export function перепискаДляВида(intercept, сцена = '') {
  const цель = sanitizeText((intercept && intercept.target) || 'Unknown').trim();
  const чат = имяСобеседника(цель, sanitizeText((intercept && intercept.chatName) || 'Chat').trim());
  const все = безПрежних(Array.isArray(intercept && intercept.messages) ? intercept.messages : []);
  const снимки = снимкиЛенты({ переписка: ПЕРЕХВАТ, сцена });
  const строки = все.filter(hudHasMeaningfulValue).map(raw => {
    const р = разобратьСообщение(raw);
    const адресат = (String(raw || '').split('|')[0].match(/^\s*[^:]+?\s*(?:->|→)\s*([^:]+?)\s*:/) || [])[1] || '';
    const кому = адресат && !ВСЕМ.test(адресат.trim()) && !тотЖеВПереписке(адресат, чат) ? адресат.trim() : '';
    const { текст, вложение } = строкаПротокола(р.текст);
    const исходящее = тотЖеВПереписке(р.кто, цель);
    const плитка = !БЕЗ_СНИМКА.test(р.текст) ? плиткаВложения(безШапокСообщения(р.текст), снимки(raw, р, { автор: исходящее ? цель : р.кто, от: исходящее ? '' : р.кто }), { от: р.кто, время: р.время }) : null;
    return {
      кто: р.кто === 'Unknown' ? '?' : р.кто, кому, время: р.время, статус: р.статус, удалено: р.удалено, черновик: р.черновик, вложение,
      текст: текст.replace(/⟨звонок([^⟩]*)⟩/g, (всё, хвост) => '⟨звонок' + хвост.replace(/[a-z]+/gi, w => ЗВОНОК[w.toLowerCase()] || w) + '⟩'),
      исходящее, плитка: плитка && /hud-msg-shot|has-img/.test(плитка.html) ? плитка.html : '', // «[PHOTO]» без слов — только строка
    };
  });
  return { цель, чат, состав: interceptParticipants(intercept), строки };
}

export function buildInterceptsHTML(interceptsData, uid, isChecked, sceneDate, номер = null) {
  let html = `<div class="hud-tab-content ${isChecked ? 'active' : ''}" id="content-${uid}"><div class="hud-phone-mockup intercept-mode">`;
  if (!interceptsData || interceptsData.length === 0) {
    return html + `<div class="hud-phone-empty"><div class="hud-phone-empty-icon">📡</div><div>Нет перехватов</div><small>В текущем повествовании нет доступных скрытых разговоров.</small></div></div></div>`;
  }
  // Свой вид (Кастомизация → Вид блоков); «Телефон» — макет ниже. Свежие сверху.
  const вид = видБлока('interceptsView');
  if (вид && вид !== 'classic') {
    // Чужие переписки — в своём виде; переписки игрока — телефоном ниже: в них пишут.
    const чужие = interceptsData.filter(i => !своя(i));
    const свои = interceptsData.filter(своя);
    const свой = чужие.length ? видПерехватов(чужие.slice().sort((a, b) => моментПоследнего(b && b.messages, sceneDate) - моментПоследнего(a && a.messages, sceneDate)).map(i => перепискаДляВида(i, sceneDate)), вид, uid) : '';
    if (свой || !чужие.length) {
      const телефон = свои.length ? `<div class="hud-phone-mockup intercept-mode hud-uc-own">${макетПерехватов(свои, uid, sceneDate, номер)}</div>` : (кнопкаНаписать() ? `<div class="hud-uc-own-empty">${кнопкаНаписать()}</div>` : '');
      return `<div class="hud-tab-content hud-tab-col ${isChecked ? 'active' : ''}" id="content-${uid}">${свой ? `<div class="hud-intercepts-alt">${свой}</div>` : ''}${телефон}</div>`;
    }
  }
  return html + макетПерехватов(interceptsData, uid, sceneDate, номер) + `</div></div>`;
}

// Классический макет: вкладки по перепискам и телефон с лентой.
function макетПерехватов(interceptsData, uid, sceneDate, номер = null) {
  let chatTabsHeader = `<div class="hud-phone-subtabs">`;
  let chatBodies = ``;

  // Перехваты тоже от свежих к старым: вчерашний разговор ниже сегодняшнего.
  const порядок = interceptsData.slice().sort((a, b) => моментПоследнего(b && b.messages, sceneDate) - моментПоследнего(a && a.messages, sceneDate));
  // Несколько перехваченных переписок одного человека (свежая и перенесённая
  // из прошлых ходов) давали одинаковые вкладки «👁️ Angela Rose Reid».
  // Таким вкладкам дописываем собеседника: «Angela ↔ Daren».
  const ключЦели = (i) => sanitizeText((i && i.target) || 'Unknown').trim().toLowerCase();
  const целей = new Map();
  порядок.forEach(i => целей.set(ключЦели(i), (целей.get(ключЦели(i)) || 0) + 1));
  const первое = (имя) => имяДляВкладки(имя) || '';
  порядок.forEach((intercept, idx) => {
    // Состав переписки: из поля модели, а если его нет — из самих сообщений.
    const состав = interceptParticipants(intercept);
    // Для перехвата показываем именно контакт, а не владельца телефона.
    // Направление сообщений ниже не меняем: target по-прежнему определяет владельца.
    const targetName = sanitizeText(intercept.target || 'Unknown').trim();
    const chatName = имяСобеседника(targetName, sanitizeText(intercept.chatName || 'Chat').trim());
    const свой = своя(intercept);

    // Время — из поля времени, а не первое «чч:мм» в строке: оно бывает и в
    // тексте. Непрочитанное считается так же, как в телефоне (msg-feed.js).
    let latestTime = '--:--';
    const unreadCount = непрочитанные(intercept.messages, targetName).length;
    if (Array.isArray(intercept.messages)) {
      intercept.messages.forEach(m => {
        const timeMatch = полеВремени(m).match(/\d{1,2}:\d{2}/); if (timeMatch) latestTime = timeMatch[0];
      });
    }

    chatTabsHeader += `<button class="hud-phone-subtab intercept-tab ${idx === 0 ? 'active' : ''}" data-subtarget="subhack-${uid}-${idx}">${свой ? '💬' : '👁️'} ${defeatWI(escapeHtml(свой ? имяБезПриставки(targetName) : целей.get(ключЦели(intercept)) > 1 && chatName && chatName !== 'Chat' ? первое(targetName) + ' ↔ ' + первое(chatName) : имяБезПриставки(targetName)))} ${unreadCount > 0 ? `<span class="hud-unread-badge">${unreadCount}</span>` : ''}</button>`;

    chatBodies += `<div class="hud-phone-subbody ${idx === 0 ? 'active' : ''}" id="subhack-${uid}-${idx}" data-edit-target="${escapeHtml(String(intercept.target || '').trim())}" data-edit-chat="${escapeHtml(String(intercept.chatName || '').trim())}"${свой ? ` data-user-chat="1"${состав.split(';').length > 2 ? '' : ' data-shot-player-chat="1"'} data-uc-where="tp" data-uc-target="${escapeHtml(targetName)}" data-uc-chat="${escapeHtml(sanitizeText(intercept.chatName || '').trim())}"` : ''}>
      <div class="hud-phone-statusbar"><span class="hud-phone-time">${escapeHtml(latestTime)}</span><span class="hud-phone-owner-label intercept-status">${свой ? `💬 ПЕРЕПИСКА (${escapeHtml(имяБезПриставки(targetName))})` : `📡 ПЕРЕХВАТ (${escapeHtml(имяБезПриставки(targetName))})`}</span><div class="hud-phone-status-icons"><span class="hud-intercept-icon">⚠</span></div></div>
      <div class="hud-phone-header hud-intercept-header">
        <span class="hud-intercept-back hud-intercept-icon" aria-hidden="true">⟨</span>
        <div class="hud-phone-title-group" ${состав ? 'style="cursor:pointer;" title="Нажми, чтобы увидеть участников"' : ''}><span class="hud-phone-name">${defeatWI(escapeHtml(имяБезПриставки(свой ? targetName : chatName)))} ${состав ? '<span style="font-size:0.8em; color: color-mix(in srgb, currentColor 70%, #8a8690);">▾</span>' : ''}</span>${состав ? `<div class="hud-phone-participants-list">👥 Участники: ${escapeHtml(состав)}</div>` : ''}</div>
        <span class="hud-phone-options hud-intercept-icon">⋮</span>
      </div>
      <div class="hud-phone-chat-area is-intercept">`;

    // Та же лента, что и в личном телефоне (msg-feed.js): разделители дней,
    // черновики, удалённые, отметки о прочтении, звонки и вложения. Своя
    // копия разбора означала бы, что половина этого в перехватах не работает
    // — так и было до 22.99.92.
    chatBodies += собратьЛенту(intercept.messages, { переписка: ПЕРЕХВАТ, owner: targetName, сцена: sceneDate, лицо: interceptFace }).html;
    if (свой) { chatBodies += `</div>${строкаВводаИгрока({ где: 'tp', чат: targetName, номер, строки: intercept.messages })}</div>`; return; }
    chatBodies += `</div><div class="hud-phone-input-bar hud-intercept-input"><span class="hud-phone-attach hud-intercept-icon">⚠</span><div class="hud-phone-inputfield placeholder hud-intercept-icon">ДОСТУП ЗАКРЫТ — ТОЛЬКО ЧТЕНИЕ</div></div></div>`;
  });
  return chatTabsHeader + кнопкаНаписать() + `</div>` + chatBodies;
}

export function hudHasMeaningfulIntercepts(items) {
  return Array.isArray(items) && items.some(i => {
    if (!i || typeof i !== 'object') return hudHasMeaningfulValue(i);
    return hudHasMeaningfulValue(i.target) || hudHasMeaningfulValue(i.chatName) ||
      (Array.isArray(i.messages) && i.messages.some(hudHasMeaningfulValue));
  });
}
