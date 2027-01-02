// hud-manager/render/phone-common.js
//
// Мелочь, которую делят телефон и мессенджер: кружок собеседника, время
// сообщения и сбор собеседников по строкам переписки. Лежит отдельно,
// чтобы ни один из двух модулей не пришлось объявлять главным.

import { нужноПолноеИмя } from '../korean-names.js?v=23.91.44-species.1';
import { разобратьАдресСообщения, escapeHtml, defeatWI, инициалыИмени, адресДляCss } from '../utils.js?v=23.91.44-species.1';
import { фотоПоИмени } from '../avatars.js?v=23.91.44-species.1';
import { namesLikelySame, ктоЗаЗаписью, настоящееИмяКонтакта, ласковаяЗапись } from '../names.js?v=23.91.44-species.1';
import { G_ICONS } from './icons.js?v=23.91.44-species.1';

// Обращения без адресата: такие имена в собеседники не годятся.
const GENERIC_PARTY = /^(все|всем|all|everyone|группа|group|чат|chat|вы|you|user|я|me)$/i;

// Кружок собеседника. Фото ищем как «Контакты» и остальные блоки: ручная
// аватарка, персона игрока, карточка Таверны (avatars.js → фотоПоИмени). Оно
// ложится фоном прямо в существующий элемент: разметка и классы не меняются, а
// буква прячется классом has-img. Фото нет — кружок с инициалом.
// точно — общий чат или служба: лицо по похожему имени им не положено.
// Буква остаётся в разметке всегда — при фотографии её прячет класс
// has-img (color: transparent). Благодаря этому аватарку можно поменять
// прямо на месте, не пересобирая блок: см. refreshAvatarFaces.
// Время сообщения живёт в отдельном поле после «|», а если полей нет — в
// самом хвосте строки, перед отметкой о доставке. Искать первое попавшееся
// «ч:мм» по всему сообщению нельзя: во фразе «Приезжай к 8:00 … | 22:02»
// первым найдётся 8:00 из текста письма, а не время отправки.
export function msgTimeOf(raw) {
  const s = String(raw || '');
  // Поле может нести и день: «Вчера, 22:30», «14.06.1347, 08:30» — дату
  // проставляет перенос с прошлых ходов. На экране остаются одни часы.
  const ONLY_TIME = /^(?:Вчера|Сегодня|Завтра|Позавчера|Yesterday|Today|Tomorrow)?[,\s]*(?:\d{1,2}[.\/-]\d{1,2}(?:[.\/-]\d{2,4})?)?[,\s]*\d{1,2}:\d{2}$/i;
  const parts = s.split('|').map(x => x.trim());
  if (parts.length > 1) {
    const field = parts.slice(1).find(x => ONLY_TIME.test(x));
    if (field) return (field.match(/\d{1,2}:\d{2}/) || [''])[0];
  }
  // Полей нет — смотрим хвост: «…текст 22:02 ✓».
  const tail = s.match(/\b(\d{1,2}:\d{2})\s*(?:✓+|read|unread|доставлен[а-я]*|прочитан[а-я]*|отправлен[а-я]*|draft|черновик)?\s*$/i);
  return tail ? tail[1] : '';
}
// label — имя на экране, если фото ищем по другому (ласковая запись «Любимая»:
// фото её настоящего имени, буква «Л»).
export function avaFace(name, cls, fallbackBg, inner, label = '', точно = false) {
  const url = адресДляCss(фотоПоИмени(name, точно));
  const наЭкране = String(label || '').trim() || String(name || '').trim();
  const letter = наЭкране ? инициалыИмени(наЭкране, 1) : '?';
  const bg = fallbackBg && fallbackBg !== 'transparent' ? fallbackBg : 'none';
  return `<span class="${cls}${url ? ' has-img' : ''}" data-ava-auto="1"${точно ? ' data-ava-exact="1"' : ''} data-ava-name="${escapeHtml(String(name || ''))}` +
    `" data-ava-bg="${escapeHtml(bg)}" style="background-image:${url ? `url('${url}')` : bg}"` +
    `>${escapeHtml(letter)}${inner || ''}</span>`;
}
// Контакт, записанный не своим именем: { сохранён, настоящее } или null.
// Ищем и по записи в телефоне, и по настоящему имени: чат или звонок модель
// может назвать любым из них, а на экране телефона всегда то, как сохранено.
// Настоящее имя — из whoIs («Любимая» → жена) или realName («Автосервис» →
// любовница): names.js → ктоЗаЗаписью решает, ложное это имя или ласковое.
const настоящееИмяЗаписи = (c) => настоящееИмяКонтакта(c);
// Строже обычного сравнения имён: namesLikelySame считает «Эрик Вайс» и «Эрик
// Смит» одним человеком, и чужой чат подписался бы ложным именем. Полное имя —
// только целиком, одно слово — только если оно есть в настоящем имени.
const словаИмени = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
const этоОнПоИмени = (настоящее, имя) => {
  if (нужноПолноеИмя(настоящее) || нужноПолноеИмя(имя)) return namesLikelySame(настоящее, имя);
  const н = словаИмени(настоящее), и = словаИмени(имя);
  if (!н.length || !и.length) return false;
  return н.join(' ') === и.join(' ') || (и.length === 1 && н.includes(и[0])) || (н.length === 1 && и.includes(н[0]));
};
function переименованный(запись) {
  const сохранён = String(запись.name).trim(), кто = ктоЗаЗаписью(запись), прежнее = String(запись.раньше).trim();
  const настоящее = (кто && кто.имя) || (ласковаяЗапись(прежнее) ? '' : прежнее) || сохранён;
  const самЖе = настоящее.toLowerCase() === сохранён.toLowerCase(), ложное = !самЖе && !!(кто && кто.ложное) && !namesLikelySame(настоящее, сохранён);
  return { сохранён, настоящее, ложное, ярлык: !самЖе && !ложное };
}
export function контактСНастоящимИменем(контакты, имя) {
  const список = (Array.isArray(контакты) ? контакты : []).filter(c => c && c.name);
  const ищем = String(имя || '').trim().toLowerCase();
  if (!ищем) return null;
  const точно = список.find(c => String(c.name).trim().toLowerCase() === ищем);
  // Игрок записал контакт иначе (contact-names.js): переписки и звонки в HUD остались под прежним именем.
  const запись = точно || список.find(c => c.раньше && String(c.раньше).trim().toLowerCase() === ищем) || список.find(c => этоОнПоИмени(настоящееИмяЗаписи(c), имя));
  if (запись && запись.раньше) return переименованный(запись);
  const настоящее = настоящееИмяЗаписи(запись);
  if (!настоящее || namesLikelySame(настоящее, запись.name)) return null;
  // Записан по фамилии или по имени («Озерова» у «Веры Озеровой») — это не
  // ложное имя: тот же человек, просто так он сохранён. Маску «ложное имя»
  // рисуем, только когда записанного нет в настоящем имени.
  // ярлык — записан ласково или по родству («Любимая», «Папа»): имя
  // подчёркнуто чёрточками, кто это — в пузыре по нажатию.
  const сохр = словаИмени(запись.name), наст = словаИмени(настоящее);
  const поЧастиИмени = сохр.length > 0 && сохр.every(w => наст.includes(w));
  const кто = ктоЗаЗаписью(запись);
  const ложное = кто.ложное && !поЧастиИмени;
  return { сохранён: String(запись.name).trim(), настоящее, ложное, ярлык: !ложное && !поЧастиИмени };
}

// Записан ласково («Любимая», «Папа»): имя подчёркнуто чёрточками, нажатие
// открывает пузырь с настоящим именем. пузырь = false — там, где нажатие
// занято (строка чата открывает чат): остаются одни чёрточки, имя — в title.
export function имяСЯрлыкомHTML(личность, { пузырь = true } = {}) {
  const сохр = defeatWI(escapeHtml(личность.сохранён));
  const наДеле = defeatWI(escapeHtml(личность.настоящее));
  if (!пузырь) return `<span class="hud-nick-name" title="${escapeHtml(личность.настоящее)}" data-i18n-skip>${сохр}</span>`;
  return `<details class="hud-nick" data-reveal="1"><summary class="hud-nick-name" data-i18n-skip>${сохр}</summary>`
    + `<span class="hud-nick-pop" role="note"><span class="hud-nick-ico" aria-hidden="true">${G_ICONS.person}</span><span class="hud-nick-real" data-i18n-skip>${наДеле}</span></span></details>`;
}
// Имя контакта на экране: ласковое — с чёрточками, остальное — как есть.
export const имяКонтактаHTML = (имя, личность, опц) => личность && личность.ярлык ? имяСЯрлыкомHTML(личность, опц) : defeatWI(escapeHtml(имя));
// По какому имени искать фото: у ласковой записи — по настоящему («Любимая» → её
// карточка), у ложной — по записи, иначе лицо выдаст, кто это.
export const имяДляФото = (имя, личность) => (личность && личность.ярлык ? личность.настоящее : имя);

// Отметка рядом с именем там, где нажатие занято (строка чата открывает чат).
export const меткаЛожногоИмени = () => `<span class="hud-fake-mark" title="Записан под ложным именем">${G_ICONS.mask}</span>`;
// Закрытая плашка: что имя ложное, видно сразу, кто это — только по нажатию.
export const ложноеИмяHTML = (личность) => `<details class="hud-fake-name" data-reveal="1"><summary>${G_ICONS.mask}<span>ложное имя</span></summary>`
  + `<span class="hud-phone-real">на деле: ${defeatWI(escapeHtml(личность.настоящее))}</span></details>`;

// Все реальные участники переписки, кроме владельца телефона.
// Имена схлопываются нечётко: «Дамиан», «Damian» и «Damian Hartley» — один человек.
export function collectCounterparts(messages, owner) {
  const seen = [];
  (Array.isArray(messages) ? messages : []).forEach(msgStr => {
    const { sender, recipient } = parseMsgParties(msgStr);
    [sender, recipient].forEach(n => {
      if (!n || GENERIC_PARTY.test(n)) return;
      if (owner && namesLikelySame(n, owner)) return;
      if (seen.some(s => namesLikelySame(s, n))) return;
      seen.push(n);
    });
  });
  return seen;
}

/**
 * Общий чат: собеседников больше одного, и название — не имя одного из них.
 * Тогда лицо ставим только при полном совпадении имени (avaFace, точно).
 * Одна чужая строка в личной переписке общим чатом её не делает.
 */
export function чатОбщий(чат, имя, владелец) {
  const люди = collectCounterparts(чат?.messages, владелец);
  const состав = (Array.isArray(чат?.participants) ? чат.participants : String(чат?.participants || '').split(/[;,]/)).map(s => String(s || '').trim()).filter(Boolean);
  for (const n of состав) if (!GENERIC_PARTY.test(n) && !(владелец && namesLikelySame(n, владелец)) && !люди.some(л => namesLikelySame(л, n))) люди.push(n);
  if (люди.length < 2) return false;
  return состав.length > 0 || !люди.some(л => namesLikelySame(л, имя));
}

// Разбор «Кто -> Кому: текст» из одной строки сообщения.
// Нужен и рендеру, и определению собеседника, поэтому вынесен наверх.
export function parseMsgParties(msgStr) {
  const main = String(msgStr).split('|')[0].replace(/^(?:M|Msg|Сообщение|Chat|Чат):\s*/i, '').trim();
  const { sender, recipient } = разобратьАдресСообщения(main);
  return { sender, recipient };
}
