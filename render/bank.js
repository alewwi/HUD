// render/bank.js — приложение «Кошелёк» телефона: банк владельца.
//
// Банк в стиле HUD. Одна идея на всё приложение: материал карты (по уровню
// достатка) задаёт свечение и акцент всего банка — от серого пластика «на мели»
// до чёрного металла магната. Значки — рисованные (bank-icons.js), без эмодзи.
// Сначала коротко, подробности по нажатию. Анимации — только при наведении
// мышью или после касания (.fx-run), остановленные замирают на месте.

import { сверка, доЗарплаты, весТраты, сумма, датаСцены, датыПункта, историяОпераций, тратыМесяца, уведомления, КАРТЫ, УРОВНИ } from './wallet-plan-logic.js?v=23.91.43-species.1';
import { лентаМесяца, планМесяца, когдаСловами, деньги } from './wallet-plan.js?v=23.91.43-species.1';
import { ико } from './bank-icons.js?v=23.91.43-species.1';
import { escapeHtml } from '../utils.js?v=23.91.43-species.1';
import { порциями } from './long-list.js?v=23.91.43-species.1';
import { телефонСвоимЧислом } from './phone-depth.js?v=23.91.43-species.1';
import { кружокФото } from '../avatars.js?v=23.91.43-species.1';
import { гдеПункт, гдеПравка } from '../edit-mark.js?v=23.91.43-species.1';
import { записатьКарту, картинкаКарты } from './phone-settings.js?v=23.91.43-species.1';

const ДЕНЬ = 864e5;
const МЕС_Р = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const МЕС_И = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const МЕС_К = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const склон = (n, [один, два, пять]) => { const m = Math.abs(n) % 100, k = m % 10; return m > 10 && m < 20 ? пять : k === 1 ? один : k >= 2 && k <= 4 ? два : пять; };
// Год — когда он не год сцены: после таймскипа «13 ноября» 2024-го и 2028-го
// иначе выглядят одним годом.
const годИз = (t) => (Number.isFinite(t) ? new Date(t).getUTCFullYear() : null);
const дата = (t, сейчас = null) => { const d = new Date(t); const г = годИз(сейчас); return `${d.getUTCDate()} ${МЕС_Р[d.getUTCMonth()]}${г !== null && г !== d.getUTCFullYear() ? ' ' + d.getUTCFullYear() : ''}`; };
const дней = (n) => `${n} ${склон(n, ['день', 'дня', 'дней'])}`;
const ПАССИВНЫЙ = /дивиденд|аренд|рент|пенси|стипенд|процент|алимент|пособ|dividend|rent|pension/i;

function хеш(s) { let h = 2166136261; for (const ч of String(s)) { h ^= ч.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function картаВладельца(владелец) {
  const h = хеш(владелец || 'owner');
  return { last4: String(1000 + (h % 9000)), срок: String(1 + (h >>> 8) % 12).padStart(2, '0') + '/' + String(29 + (h >>> 12) % 5) };
}
const инициалы = (имя) => String(имя || '?').trim().split(/\s+/).slice(0, 2).map(с => с[0]).join('').toUpperCase();
let номер = 0; // для id градиентов: на странице может быть несколько банков

const ДЕВИЗ = {
  broke: 'Каждая монета на счету. Буквально.',
  tight: 'Хватает, если не шиковать.',
  avg: 'Можно позволить себе маленькие радости.',
  comfy: 'Деньги работают, пока вы отдыхаете.',
  rich: 'Цены в меню — просто цифры.',
  tycoon: 'Ваш персональный менеджер уже звонит.',
};

// --- Карта ------------------------------------------------------------------
// Свой дизайн (дизайн.есть): картинка владельца (render/phone-settings.js,
// дизайнКарты) ложится под логотип, чип, номер и имя; сзади она же, размытая.
function карта(владелец, lv, дизайн = null) {
  const т = КАРТЫ[lv] || КАРТЫ.avg;
  const к = картаВладельца(владелец);
  const голограмма = ['comfy', 'rich', 'tycoon'].includes(lv);
  const своя = !!(дизайн && дизайн.есть);
  return `<button type="button" class="hud-bank-card is-${т.мат}${своя ? ' has-art' : ''}" aria-pressed="false" aria-label="Карта «${т.имя}», перевернуть">
    <span class="hud-bank-card-in">
      <span class="hud-bank-face is-front">
        <span class="hud-bank-art" aria-hidden="true"></span>
        <span class="hud-bank-guilloche" aria-hidden="true"></span>
        <span class="hud-bank-card-top"><b class="hud-bank-logo">Таверна<i>банк</i></b><em>${escapeHtml(т.имя)}</em></span>
        <span class="hud-bank-chip" aria-hidden="true"></span>
        <span class="hud-bank-wave" aria-hidden="true"><i></i><i></i><i></i></span>
        ${голограмма ? '<span class="hud-bank-holo" aria-hidden="true"></span>' : ''}
        <span class="hud-bank-num">•••• ${к.last4}</span>
        <span class="hud-bank-card-bottom"><span class="hud-bank-holder">${escapeHtml(владелец)}<small>до ${к.срок}</small></span><span class="hud-bank-net" aria-hidden="true"><i></i><i></i></span></span>
        <span class="hud-bank-shine" aria-hidden="true"></span>
      </span>
      <span class="hud-bank-face is-back">
        <span class="hud-bank-art" aria-hidden="true"></span>
        <span class="hud-bank-stripe" aria-hidden="true"></span>
        <span class="hud-bank-sign" aria-hidden="true">${escapeHtml(владелец)}</span>
        <span class="hud-bank-cvv"><i>CVV</i>•••</span>
        <span class="hud-bank-motto">${escapeHtml(ДЕВИЗ[lv] || ДЕВИЗ.avg)}</span>
      </span>
    </span>
  </button>`;
}

// --- Дизайн карты: своя картинка, как при выпуске настоящей карты -----------------
const ПОДСКАЗКА_ДИЗАЙНА = 'Логотип, чип, номер и имя останутся на месте, как на настоящей карте';
const ПОДСКАЗКА_КАДРА = 'Потяните картинку на карте, чтобы выбрать кадр';
function панельДизайна(дизайн) {
  if (!дизайн) return '';
  const есть = !!дизайн.есть, d = Number.isFinite(+дизайн.d) ? +дизайн.d : 20;
  return `<div class="hud-bank-design${есть ? ' has-art' : ''}">
    <button type="button" class="hud-bank-design-open" data-card-design aria-expanded="false">${ико('brush')}<b>Дизайн карты</b><small>${есть ? 'своя картинка' : 'как у банка'}</small>${ико('chev', 'hud-bank-i hud-bank-chev')}</button>
    <div class="hud-bank-design-body" hidden>
      <div class="hud-bank-design-acts">
        <button type="button" data-card-art="photo">${ико('image')}<b>${есть ? 'Другая картинка' : 'Своя картинка'}</b></button>
        <button type="button" data-card-art="reset"${есть ? '' : ' disabled'}>${ико('undo')}<b>Как было</b></button>
      </div>
      <label class="hud-bank-design-dim"${есть ? '' : ' hidden'}><span>Затемнение</span><input type="range" min="0" max="70" step="5" value="${d}" data-card-dim><output>${d}%</output></label>
      <p class="hud-bank-say" aria-live="polite">${есть ? ПОДСКАЗКА_КАДРА : ПОДСКАЗКА_ДИЗАЙНА}</p>
    </div>
  </div>`;
}

// --- График баланса по ходам: можно нажать на точку ---------------------------
function рядБаланса(ходы, индекс) {
  const ряд = [];
  ходы.slice(0, индекс + 1).forEach((х) => {
    const b = сумма(х && х.wl && х.wl.bl), t = датаСцены(х && х.dt);
    if (b !== null && Number.isFinite(t)) ряд.push({ b, t });
  });
  return ряд.slice(-12);
}
function графикБаланса(ряд, валюта, сейчас = null) {
  if (ряд.length < 2) return '';
  const id = 'hbk' + (++номер);
  const мин = Math.min(...ряд.map(р => р.b)), макс = Math.max(...ряд.map(р => р.b));
  const размах = макс - мин || 1;
  const X = (i) => 4 + i / (ряд.length - 1) * 92, Y = (b) => 30 - (b - мин) / размах * 24;
  const линия = ряд.map((р, i) => `${X(i).toFixed(2)},${Y(р.b).toFixed(2)}`).join(' ');
  const точки = ряд.map((р, i) => `<button type="button" class="hud-bank-dot${i === ряд.length - 1 ? ' is-last' : ''}" style="--x:${X(i).toFixed(2)}%;--y:${(Y(р.b) / 36 * 100).toFixed(2)}%" data-say="${escapeHtml(`${дата(р.t, сейчас)} · ${деньги(р.b, валюта)}`)}" aria-label="${escapeHtml(`${дата(р.t)}: ${деньги(р.b, валюта)}`)}"></button>`).join('');
  // Смена года между точками (таймскип) — тонкая черта с годом: точки стоят
  // через равные шаги, и без неё 2024 и 2030 сливались в одну линию.
  // На узкой карточке (~160px) полный год у соседней отметки налезал бы на
  // прошлый: ближе 16% — коротко «’28», ближе 9% — только черта.
  let прошлаяX = -100;
  const годы = ряд.map((р, i) => {
    if (!i || годИз(р.t) === годИз(ряд[i - 1].t)) return '';
    const x = (X(i - 1) + X(i)) / 2, шаг = x - прошлаяX, г = годИз(р.t);
    const подпись = шаг >= 16 ? String(г) : шаг >= 9 ? '’' + String(г % 100).padStart(2, '0') : '';
    if (подпись) прошлаяX = x;
    return `<span class="hud-bank-spark-yr" style="--x:${x.toFixed(2)}%" aria-hidden="true">${подпись}</span>`;
  }).join('');
  return `<div class="hud-bank-spark">
    <svg viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="M${X(0).toFixed(2)},36 L${линия.split(' ').join(' L')} L${X(ряд.length - 1).toFixed(2)},36 Z" fill="url(#${id})"/>
      <polyline points="${линия}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <polyline class="hud-bank-spark-run" points="${линия}" pathLength="100" vector-effect="non-scaling-stroke"/>
    </svg>${годы}${точки}
  </div>`;
}

// --- Строки истории ---------------------------------------------------------
const плитка = (к, имя) => `<span class="hud-bank-tileico is-${к}" aria-hidden="true">${ико(имя || к)}</span>`;
function строкаОперации(о, план, баланс) {
  const вес = о.n < 0 ? весТраты(о.n, план, баланс) : '';
  const доля = /состояни/.test(вес);
  // Перевод из переписки правится сообщением, оплата заказа — в самом заказе: в кошельке HUD их строк ещё нет.
  const правка = о.phst ? ' data-edit-no="phonest"' : о.зак ? ' data-edit-no="order"'
    : о.см ? гдеПравка('cm', о.см.чат, 'ms') + ` data-edit-find="${escapeHtml(о.см.сообщение)}"`
      : гдеПункт('phn/wl/trx', [о.ti, о.am, о.nte].filter(Boolean).join('|'), о.ход);
  return `<li class="hud-bank-op"${правка}>
    ${плитка(о.кат.к, о.кат.к === 'in' ? (ПАССИВНЫЙ.test(о.ti) ? 'coin' : 'in') : о.кат.к)}
    <span class="hud-bank-op-what"><b>${escapeHtml(о.ti)}</b><small>${escapeHtml(о.кат.имя)}${о.nte ? ' · ' + escapeHtml(о.nte) : ''}</small>${вес ? `<span class="hud-bank-weight">${ико(доля ? 'pie' : 'clock')}${escapeHtml(вес)}</span>` : ''}</span>
    <span class="hud-bank-op-sum ${о.n > 0 ? 'is-in' : ''}">${о.n > 0 ? '+' : ''}${деньги(о.n)}</span>
  </li>`;
}
function историяПоДням(история, сейчас, план, баланс, предел = 8) {
  const дни = new Map();
  const своим = телефонСвоимЧислом(); // своё число телефона — вся история, порциями по дням
  for (const о of история.slice(0, своим ? Infinity : предел)) {
    const к = Number.isFinite(о.t) ? о.t : -1;
    if (!дни.has(к)) дни.set(к, []);
    дни.get(к).push(о);
  }
  const блоки = [...дни.entries()].map(([t, ops]) => {
    const подпись = t === сейчас ? 'Сегодня' : t === сейчас - ДЕНЬ ? 'Вчера' : Number.isFinite(t) ? дата(t, сейчас) : 'Раньше';
    const итог = ops.reduce((s, о) => s + о.n, 0);
    return `<section class="hud-bank-day"><p class="hud-bank-day-cap"><span>${подпись}</span><span class="${итог > 0 ? 'is-in' : ''}">${итог > 0 ? '+' : ''}${деньги(итог)}</span></p>
      <ul class="hud-bank-ops">${ops.map(о => строкаОперации(о, план, баланс)).join('')}</ul></section>`;
  });
  const п = порциями(блоки);
  return п.класс ? `<div class="hud-bank-all${п.класс}">${п.тело}</div>` : п.тело;
}

// --- Траты: круг по категориям, месяцы листаются -----------------------------------
const ключМесяца = (t) => { const d = new Date(t); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
const началоМесяца = (к) => Date.UTC(Math.floor(к / 12), к % 12, 1);
const процент = (доля) => доля > 0 && доля < 0.01 ? '<1%' : Math.round(доля * 100) + '%';

/** Круг: дуга на категорию, длина — доля месяца. Сверху по часовой, с зазорами. */
function круг(группы) {
  const зазор = группы.length > 1 ? 1.2 : 0;
  let пройдено = 0;
  const дуги = группы.map(г => {
    const длина = Math.max(0.4, г.доля * 100 - зазор);
    const дуга = `<circle class="hud-bank-seg is-${г.к}" data-cat="${г.к}" cx="21" cy="21" r="15.9155" pathLength="100" stroke-dasharray="${длина.toFixed(3)} ${(100 - длина).toFixed(3)}" stroke-dashoffset="${(25 - пройдено - зазор / 2).toFixed(3)}"/>`;
    пройдено += г.доля * 100;
    return дуга;
  }).join('');
  return `<svg class="hud-bank-donut-svg" viewBox="0 0 42 42" aria-hidden="true"><circle class="hud-bank-donut-track" cx="21" cy="21" r="15.9155"/>${дуги}</svg>`;
}

/** Панель одного месяца: круг с итогом в центре, сравнение с прошлым, список категорий. */
function панельМесяца(к, история, план, валюта, прошлый, видна) {
  const мес = тратыМесяца(история, началоМесяца(к));
  const название = `${МЕС_И[к % 12]} ${Math.floor(к / 12)}`;
  const доход = история.filter(о => о.n > 0 && Number.isFinite(о.t) && ключМесяца(о.t) === к).reduce((s, о) => s + о.n, 0);
  // Доля — только от того, что реально пришло в этом месяце; нет поступлений — без доли.
  const подпись = доход ? `${Math.round(мес.всего / доход * 100)}% поступлений` : 'за месяц';
  let сравнение = '';
  if (прошлый && прошлый.всего && мес.всего) {
    const р = (мес.всего - прошлый.всего) / прошлый.всего;
    // Сравниваем с соседней страницей: после таймскипа это не прошлый месяц,
    // а, например, октябрь 2025-го — его и называем, с годом, если год другой.
    const кп = Number.isInteger(прошлый.к) ? прошлый.к : к - 1;
    const с = МЕС_П[кп % 12] + (Math.floor(кп / 12) !== Math.floor(к / 12) ? ' ' + Math.floor(кп / 12) : '');
    сравнение = Math.abs(р) < 0.005 ? `<p class="hud-bank-vs">как в ${с}</p>`
      : `<p class="hud-bank-vs ${р > 0 ? 'is-more' : 'is-less'}">${ико(р > 0 ? 'up' : 'down')}на ${Math.round(Math.abs(р) * 100)}% ${р > 0 ? 'больше' : 'меньше'}, чем в ${с}</p>`;
  }
  const центр = { name: 'Потрачено', sum: деньги(мес.всего, валюта), pct: подпись };
  const строки = мес.группы.map(г => {
    const скажи = { name: г.имя, sum: деньги(г.сумма, валюта), pct: `${процент(г.доля)} · ${г.операции.length} ${склон(г.операции.length, ['операция', 'операции', 'операций'])}` };
    const что = г.операции.map(о => о.ti).slice(0, 3).join(', ');
    return `<li><button type="button" class="hud-bank-cat" data-cat="${г.к}" data-name="${escapeHtml(скажи.name)}" data-sum="${escapeHtml(скажи.sum)}" data-pct="${escapeHtml(скажи.pct)}" aria-pressed="false">
      ${плитка(г.к)}<b>${escapeHtml(г.имя)}</b><small>${escapeHtml(что)}</small><em>${деньги(г.сумма)}</em><span class="hud-bank-pct is-${г.к}">${процент(г.доля)}</span></button></li>`;
  }).join('');
  return `<div class="hud-bank-mpanel" data-month="${к}" data-title="${escapeHtml(название)}"${видна ? '' : ' hidden'}>
    ${мес.группы.length ? `<div class="hud-bank-donut">${круг(мес.группы)}
      <p class="hud-bank-donut-c" aria-live="polite" data-name="${центр.name}" data-sum="${escapeHtml(центр.sum)}" data-pct="${escapeHtml(центр.pct)}"><small>${центр.name}</small><b>${escapeHtml(центр.sum)}</b><span>${escapeHtml(центр.pct)}</span></p></div>
      ${сравнение}
      <ul class="hud-bank-cats">${строки}</ul>`
      : '<p class="hud-bank-empty">В этом месяце трат не было</p>'}
  </div>`;
}
const МЕС_П = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];

/** Экран «Траты»: месяцы с операциями (до 12 последних), открыт месяц сцены. */
function экранТрат(история, сейчас, план, валюта) {
  // Дата сцены не разобралась — месяцев нет: честно, без «undefined NaN».
  if (!Number.isFinite(сейчас)) return '<p class="hud-bank-empty">Без даты сцены траты по месяцам не посчитать</p>';
  const текущий = ключМесяца(сейчас);
  const ключи = [...new Set(история.filter(о => Number.isFinite(о.t)).map(о => ключМесяца(о.t)).concat(текущий))].filter(к => к <= текущий).sort((a, b) => a - b).slice(телефонСвоимЧислом() ? 0 : -12);
  const панели = ключи.map((к, i) => панельМесяца(к, история, план, валюта, i ? { ...тратыМесяца(история, началоМесяца(ключи[i - 1])), к: ключи[i - 1] } : null, к === текущий)).join('');
  const i = ключи.indexOf(текущий);
  return `<div class="hud-bank-months" data-i="${i}">
    <div class="hud-bank-mnav">
      <button type="button" data-month-step="-1" aria-label="Прошлый месяц"${i > 0 ? '' : ' disabled'}>${ико('back')}</button>
      <b aria-live="polite">${МЕС_И[текущий % 12]} ${Math.floor(текущий / 12)}</b>
      <button type="button" data-month-step="1" aria-label="Следующий месяц" disabled>${ико('back')}</button>
    </div>
    ${ключи.length > 1 ? `<span class="hud-bank-mdots" aria-hidden="true">${ключи.map((к, j) => `<i class="${j === i ? 'is-on' : ''}"></i>`).join('')}</span>` : ''}
    ${панели}
  </div>`;
}

// --- Письмо из налоговой ----------------------------------------------------------
function письмоНалоговой(св, валюта) {
  const x = св.выплаты.find(в => в.статус === 'late' && в.пункт.вид === 'tax');
  if (!x) return '';
  const д = Math.max(1, Math.round((св.сейчас - x.t) / ДЕНЬ));
  const пени = Math.max(1, Math.round(x.пункт.сумма * 0.0003 * д));
  return `<article class="hud-bank-letter">
    <span class="hud-bank-letter-seal" aria-hidden="true">${ико('tax')}</span>
    <p class="hud-bank-letter-from">Налоговая служба · уведомление</p>
    <p class="hud-bank-letter-body">${escapeHtml(x.пункт.ti)} — <b>${деньги(x.пункт.сумма, валюта)}</b> — не уплачен до ${дата(x.t, св.сейчас)}. За ${дней(д)} начислены пени: <b>${деньги(пени, валюта)}</b>.</p>
    <p class="hud-bank-letter-sign">Инспектор <i>подпись неразборчива</i></p>
    <em class="hud-bank-letter-stamp">Просрочено</em>
  </article>`;
}

// --- Кольца поступлений месяца -------------------------------------------------------
// Не круг-доли, как у трат: у каждого источника своё кольцо, и оно
// заполняется по мере выплат этого месяца (зарплата 5-го и 20-го — две
// половины с засечкой). Разовые деньги (премия, отпускные, подарок) — своё
// кольцо снаружи плана. При наведении по заполненной части бежит искра.
const РАДИУСЫ = [19, 15, 11, 7];
function кольцаДоходов(св, валюта) {
  if (!Number.isFinite(св.сейчас)) return '';
  const d = new Date(св.сейчас);
  const начало = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  const конец = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0);
  const план = св.план || { доходы: [] };
  const разовые = (св.разовые || []).filter(о => о.t >= начало && о.t <= конец);
  const разовоВсего = разовые.reduce((s, о) => s + о.n, 0);
  // Работа заведена посреди месяца — выплаты до её начала не ждём.
  const все = план.доходы.map(п => {
    const раз = датыПункта(п.дни, Math.max(начало, Number.isFinite(п.с) ? п.с : начало), конец).length;
    const было = св.выплаты.filter(в => в.пункт === п && в.статус === 'ok' && в.t >= начало && в.t <= конец).length;
    return { имя: п.ti, ждём: п.сумма * раз, пришло: п.сумма * было, раз, было };
  }).filter(и => и.ждём > 0).sort((a, b) => b.ждём - a.ждём);
  if (!все.length && !разовые.length) return '';
  // Колец не больше четырёх: лишние источники — одним кольцом «Прочие доходы».
  const мест = разовые.length ? 3 : 4;
  const источники = все.length <= мест ? все : [...все.slice(0, мест - 1), все.slice(мест - 1).reduce((с, и) => ({ ...с,
    ждём: с.ждём + и.ждём, пришло: с.пришло + и.пришло, раз: с.раз + и.раз, было: с.было + и.было }), { имя: 'Прочие доходы', ждём: 0, пришло: 0, раз: 0, было: 0, слито: true })];
  const ждёмВсего = все.reduce((s, и) => s + и.ждём, 0);
  const пришлоВсего = все.reduce((s, и) => s + и.пришло, 0) + разовоВсего;
  const кольца = источники.map((и, i) => ({ ...и, к: 'r' + i, доля: и.пришло / и.ждём,
    скажи: { name: и.имя, sum: деньги(и.пришло, валюта), pct: `из ${деньги(и.ждём, валюта)} по плану` },
    мелко: `${и.было} из ${и.раз} ${склон(и.раз, ['выплаты', 'выплат', 'выплат'])}`, справа: `${деньги(и.пришло)} / ${деньги(и.ждём)}` }));
  if (разовые.length) кольца.push({ к: 'once', имя: 'Разовые', раз: 1, доля: ждёмВсего ? Math.min(1, разовоВсего / ждёмВсего) : 1,
    скажи: { name: 'Разовые', sum: деньги(разовоВсего, валюта), pct: ждёмВсего ? 'сверх плана' : 'без плана' },
    мелко: разовые.map(о => о.ti).slice(0, 3).join(', '), справа: '+' + деньги(разовоВсего) });
  const дуги = кольца.map((к, i) => {
    const r = РАДИУСЫ[i], p = Math.round(к.доля * 1000) / 10;
    const засечки = к.раз > 1 && к.раз <= 8 && !к.слито ? Array.from({ length: к.раз - 1 }, (_, j) => {
      const у = (-90 + 360 * (j + 1) / к.раз) * Math.PI / 180;
      const т = (д) => `x${д}="${(22 + (r + (д === 1 ? -1.9 : 1.9)) * Math.cos(у)).toFixed(2)}" y${д}="${(22 + (r + (д === 1 ? -1.9 : 1.9)) * Math.sin(у)).toFixed(2)}"`;
      return `<line class="hud-bank-ring-tick" ${т(1)} ${т(2)}/>`;
    }).join('') : '';
    const круг = (класс, доп = '') => `<circle class="${класс}" cx="22" cy="22" r="${r}" pathLength="100" transform="rotate(-90 22 22)"${доп}/>`;
    return `<g class="hud-bank-ring is-${к.к}" data-ring="${к.к}">${круг('hud-bank-ring-track')}${p > 0 ? круг('hud-bank-ring-fill', ` stroke-dasharray="${p} ${Math.round((100 - p) * 10) / 10}"`) : ''}${засечки}${p >= 6 ? круг('hud-bank-ring-spark', ` style="--end:${Math.round((2.5 - p) * 10) / 10}px"`) : ''}</g>`;
  }).join('');
  const центр = { name: 'Пришло', sum: деньги(пришлоВсего, валюта), pct: ждёмВсего ? `из ${деньги(ждёмВсего, валюта)} по плану` : 'разовые поступления' };
  const строки = кольца.map(к => `<li><button type="button" class="hud-bank-src is-${к.к}" data-ring="${к.к}" data-name="${escapeHtml(к.скажи.name)}" data-sum="${escapeHtml(к.скажи.sum)}" data-pct="${escapeHtml(к.скажи.pct)}" aria-pressed="false">
      <i class="hud-bank-src-dot" aria-hidden="true"></i><b>${escapeHtml(к.имя)}</b><em>${escapeHtml(к.справа)}</em><small>${escapeHtml(к.мелко)}</small></button></li>`).join('');
  return `<div class="hud-bank-rings">
    <div class="hud-bank-rings-pic"><svg class="hud-bank-rings-svg" viewBox="0 0 44 44" aria-hidden="true">${дуги}</svg>
      <p class="hud-bank-rings-c" aria-live="polite" data-name="${центр.name}" data-sum="${escapeHtml(центр.sum)}" data-pct="${escapeHtml(центр.pct)}"><small>${центр.name}</small><b>${escapeHtml(центр.sum)}</b><span>${escapeHtml(центр.pct)}</span></p></div>
    <ul class="hud-bank-srcs">${строки}</ul>
  </div>`;
}

// --- Расчётный листок ----------------------------------------------------------------
function листок(п, св, валюта) {
  const пришло = св.выплаты.filter(в => в.пункт === п && в.статус === 'ok').length;
  const ждёт = св.выплаты.find(в => в.пункт === п && (в.статус === 'wait' || в.статус === 'today'));
  const нет = св.выплаты.find(в => в.пункт === п && в.статус === 'late');
  const пассив = ПАССИВНЫЙ.test(п.ti);
  const штрих = Array.from({ length: 28 }, (_, i) => (хеш(п.ti + i) % 3) + 1).map(w => `<i style="--w:${w}px"></i>`).join('');
  return `<article class="hud-bank-slip${нет ? ' is-late' : ''}"${гдеПункт('phn/wl/inc', п.ti)}>
    <p class="hud-bank-slip-head"><span>${пассив ? 'Поступление' : 'Расчётный листок'}</span><span class="hud-bank-slip-coin" aria-hidden="true">${ико('coin')}</span></p>
    <p class="hud-bank-slip-title">${escapeHtml(п.ti)}</p>
    <p class="hud-bank-slip-sum">+${деньги(п.сумма, валюта)}</p>
    <p class="hud-bank-slip-foot"><span>${ико('cal')}${escapeHtml(когдаСловами(п.дни))}</span>${нет ? `<em class="is-late">${ико('alert')}не пришла ${дата(нет.t)}</em>` : пришло ? `<em class="is-ok">${ико('check')}пришла</em>` : ''}${ждёт ? `<span>следующая ${дата(ждёт.t)}</span>` : ''}</p>
    <span class="hud-bank-barcode" aria-hidden="true">${штрих}</span>
  </article>`;
}

// Открытый экран банка у каждого владельца: HUD перерисовывает телефон на
// каждом ходу, а банк остаётся там, где его оставили.
const ЭКРАНЫ = new Map();
const ключЭкрана = (владелец) => String(владелец || '').trim().toLowerCase();
export const экранБанка = (владелец) => ЭКРАНЫ.get(ключЭкрана(владелец)) || 'home';

/**
 * Приложение банка целиком к ходу индекс. вкладка — 'home' | 'pay' | 'stats' | 'work'.
 * опции.дизайн — дизайн карты владельца (phone-settings.js, дизайнКарты); без
 * него панели «Дизайн карты» нет.
 * опции.держатель — имя на карте (латиницей заглавными, как печатают банки).
 */
export function приложениеБанка(ходы, индекс, владелец = '', вкладка = 'home', опции = {}) {
  const wl = (ходы[индекс] && ходы[индекс].wl) || {};
  const св = сверка(ходы, индекс);
  const план = св.план || { доходы: [], счета: [], lv: '', доходВМесяц: 0, счетаВМесяц: 0 };
  // Валюта модели идёт в разметку в нескольких местах — без знаков разметки и коротко.
  const валюта = String(wl.cu || ходы.slice(0, индекс + 1).map(х => х.wl && х.wl.cu).filter(Boolean).pop() || '').replace(/[<>"'&`]/g, '').trim().slice(0, 16);
  const баланс = сумма(wl.bl);
  const lv = КАРТЫ[String(план.lv || '').toLowerCase()] ? String(план.lv).toLowerCase() : 'avg';
  const мат = КАРТЫ[lv].мат;
  // Вся история один раз: и траты месяца на главной, и экран «Траты» считают по
  // ней (последних 60 операций на месяц может не хватить), список — первые 60.
  const всяИстория = историяОпераций(ходы, индекс, телефонСвоимЧислом() ? Infinity : 2000).map(о => ({ ...о, ход: ходы[о.j] && ходы[о.j].j })); // ход — номер ответа, для карандаша
  const история = телефонСвоимЧислом() ? всяИстория : всяИстория.slice(0, 60);
  const увед = уведомления(св, валюта);
  const след = доЗарплаты(св);
  const месяц = тратыМесяца(всяИстория, св.сейчас);
  const остаток = план.доходВМесяц - план.счетаВМесяц;
  const просрочек = св.выплаты.filter(в => в.статус === 'late').length;
  const пассив = след && ПАССИВНЫЙ.test(след.пункт.ti);
  const доЗп = !след ? '' : след.дней === 0 ? (пассив ? `${след.пункт.ti} — сегодня` : 'Зарплата сегодня') : пассив ? `${след.пункт.ti} через ${дней(след.дней)}` : `До зарплаты ${дней(след.дней)}`;
  const d = new Date(св.сейчас);

  // Тренд: с первого хода этого месяца, а если он один — с прошлого хода.
  const ряд = рядБаланса(ходы, индекс);
  const вМесяце = ряд.filter(р => new Date(р.t).getUTCMonth() === d.getUTCMonth() && new Date(р.t).getUTCFullYear() === d.getUTCFullYear());
  const от = вМесяце.length > 1 ? вМесяце[0] : ряд[ряд.length - 2];
  const сдвиг = от && баланс !== null ? баланс - от.b : null;

  const скоро = св.выплаты.filter(в => в.статус !== 'ok').slice(0, 3).map(в => {
    const п = в.пункт, дд = new Date(в.t);
    return `<li class="hud-bank-soon is-${п.вид} is-${в.статус}"${гдеПункт(п.вид === 'inc' ? 'phn/wl/inc' : 'phn/wl/bil', п.ti)}><span class="hud-bank-soon-top">${МЕС_К[дд.getUTCMonth()]}</span><b>${дд.getUTCDate()}</b><span class="hud-bank-soon-ti">${escapeHtml(п.ti)}</span><em>${п.вид === 'inc' ? '+' : '−'}${деньги(п.сумма)}</em></li>`;
  }).join('');

  const главная = `<section class="hud-bank-screen is-home" data-screen="home">
    <div class="hud-bank-cardwrap">${карта(опции.держатель || владелец, lv, опции.дизайн)}</div>
    ${панельДизайна(опции.дизайн)}
    <div class="hud-bank-balance">
      <p class="hud-bank-balance-top"><small>Баланс</small>${сдвиг !== null && сдвиг !== 0 ? `<span class="hud-bank-trend ${сдвиг > 0 ? 'is-up' : 'is-down'}">${ико(сдвиг > 0 ? 'up' : 'down')}${сдвиг > 0 ? '+' : ''}${деньги(сдвиг)} с ${дата(от.t)}</span>` : ''}</p>
      <b class="hud-bank-sum">${баланс === null ? escapeHtml(wl.bl || '—') : деньги(баланс)}${валюта ? `<i>${escapeHtml(валюта)}</i>` : ''}</b>
      ${графикБаланса(ряд, валюта, св.сейчас)}
      <p class="hud-bank-say is-spark" aria-live="polite" data-idle="${escapeHtml(доЗп || 'Нажмите на точку графика')}">${escapeHtml(доЗп || 'Нажмите на точку графика')}</p>
    </div>
    <nav class="hud-bank-quick" aria-label="Разделы банка">
      <button type="button" data-go="pay" class="is-pay"><span class="hud-bank-qico">${ико('cal')}</span><b>Платежи</b><small>${просрочек ? `${просрочек} ${склон(просрочек, ['просрочка', 'просрочки', 'просрочек'])}` : 'всё в срок'}</small>${просрочек ? `<i>${просрочек}</i>` : ''}</button>
      <button type="button" data-go="stats" class="is-stats"><span class="hud-bank-qico">${ико('pie')}</span><b>Траты</b><small>${месяц.всего ? '−' + деньги(месяц.всего) : 'пока нет'}</small></button>
      <button type="button" data-go="work" class="is-work"><span class="hud-bank-qico">${ико('work')}</span><b>Доходы</b><small>${план.доходВМесяц ? '+' + деньги(план.доходВМесяц) : 'пока нет'}</small></button>
    </nav>
    ${план.доходВМесяц ? `<p class="hud-bank-free ${остаток < 0 ? 'is-bad' : ''}"><span>${остаток < 0 ? 'Счета больше дохода' : 'Свободно после счетов'}</span><b>${остаток < 0 ? '−' : ''}${деньги(Math.abs(остаток), валюта)}<small> в мес.</small></b></p>` : ''}
    ${скоро ? `<p class="hud-bank-h">Скоро</p><ul class="hud-bank-soons">${скоро}</ul>` : ''}
    <p class="hud-bank-h">История</p>
    ${история.length ? историяПоДням(история, св.сейчас, план, баланс) : '<p class="hud-bank-empty">Операций пока не было</p>'}
  </section>`;

  const назад = (заголовок, подпись = '') => `<header class="hud-bank-sub"><button type="button" data-go="home" aria-label="На главную">${ико('back')}</button><b>${заголовок}</b>${подпись ? `<small>${подпись}</small>` : ''}</header>`;
  const есть = план.доходы.length || план.счета.length;
  const платежи = `<section class="hud-bank-screen is-pay" data-screen="pay">
    ${назад('Платежи', МЕС_И[d.getUTCMonth()])}
    ${письмоНалоговой(св, валюта)}
    ${есть ? `<div class="hud-wplan">${лентаМесяца(св, валюта)}${планМесяца(св, валюта).replace('<details class="hud-wplan-plan">', '<details class="hud-wplan-plan" open>')}</div>` : '<p class="hud-bank-empty">Регулярных платежей нет</p>'}
  </section>`;

  const траты = `<section class="hud-bank-screen is-stats" data-screen="stats">
    ${назад('Траты', 'по категориям')}
    ${экранТрат(всяИстория, св.сейчас, план, валюта)}
  </section>`;

  const ступени = Object.keys(УРОВНИ);
  const доходы = `<section class="hud-bank-screen is-work" data-screen="work">
    ${назад('Доходы', план.доходВМесяц ? `+${деньги(план.доходВМесяц, валюта)} в мес.` : '')}
    ${кольцаДоходов(св, валюта)}
    ${план.доходы.length ? `<p class="hud-bank-h">Расчётные листки</p>${план.доходы.map(п => листок(п, св, валюта)).join('')}` : '<p class="hud-bank-empty">Постоянного дохода нет</p>'}
    <p class="hud-bank-h">Уровень достатка</p>
    <ol class="hud-bank-tiers">${ступени.map((к, i) => `<li><button type="button" class="hud-bank-tier${к === lv ? ' is-now' : ''}" style="--i:${i}" data-say="${escapeHtml(`${УРОВНИ[к]} · карта «${КАРТЫ[к].имя}»: ${ДЕВИЗ[к]}`)}" aria-label="${escapeHtml(`${УРОВНИ[к]}, карта ${КАРТЫ[к].имя}${к === lv ? ', сейчас' : ''}`)}"><span class="hud-bank-tier-card is-${КАРТЫ[к].мат}" aria-hidden="true"><i></i></span><b>${УРОВНИ[к]}</b>${к === lv ? '<small>сейчас</small>' : ''}</button></li>`).join('')}</ol>
    <p class="hud-bank-say" aria-live="polite" data-idle="${escapeHtml(ДЕВИЗ[lv])}">${escapeHtml(ДЕВИЗ[lv])}</p>
  </section>`;

  return `<div class="hud-bank is-${мат}" data-tab="${вкладка}" data-owner="${escapeHtml(владелец)}">
    <header class="hud-bank-head">
      ${кружокФото('span', 'hud-bank-ava', владелец, инициалы(владелец))}
      <span class="hud-bank-hi"><small>Таверна Банк · ${escapeHtml(УРОВНИ[lv])}</small><b>${escapeHtml(владелец)}</b></span>
      <button type="button" class="hud-bank-bell ${увед.length ? 'has-news' : ''}" aria-expanded="false" aria-label="Уведомления${увед.length ? ': ' + увед.length : ''}"><span class="hud-bank-bell-i">${ико('bell')}</span>${увед.length ? `<i>${увед.length}</i>` : ''}</button>
    </header>
    <div class="hud-bank-news" hidden>${увед.length ? увед.map(у => `<p class="is-${у.вид}">${ико(у.вид === 'tax' ? 'tax' : у.вид === 'inc' ? 'work' : 'alert')}<span><b>${escapeHtml(у.заголовок)}</b>${escapeHtml(у.текст)}</span></p>`).join('') : `<p class="is-calm">${ико('check')}<span><b>Всё спокойно</b>Просрочек нет</span></p>`}</div>
    ${главная}${платежи}${траты}${доходы}
  </div>`;
}

/** Показать соседний месяц трат (−1 / +1): стрелки гаснут на краях. */
export function листатьМесяц(блок, шаг) {
  const панели = [...блок.querySelectorAll('.hud-bank-mpanel')];
  const i = Math.max(0, Math.min(панели.length - 1, (+блок.dataset.i || 0) + шаг));
  блок.dataset.i = i;
  панели.forEach((п, j) => { п.hidden = j !== i; });
  блок.querySelector('.hud-bank-mnav b').textContent = панели[i].dataset.title;
  блок.querySelector('[data-month-step="-1"]').disabled = i === 0;
  блок.querySelector('[data-month-step="1"]').disabled = i === панели.length - 1;
  блок.querySelectorAll('.hud-bank-mdots i').forEach((т, j) => т.classList.toggle('is-on', j === i));
}

// Свайп по кругу трат влево / вправо листает месяцы, как в приложении банка.
let начало = null;
export function свайпВБанке(e) {
  if (e.type === 'pointerdown') { const блок = e.target.closest('.hud-bank-months'); начало = блок ? { блок, x: e.clientX, y: e.clientY } : null; return; }
  if (e.type !== 'pointerup' || !начало) return;
  const dx = e.clientX - начало.x, dy = e.clientY - начало.y, блок = начало.блок;
  начало = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) листатьМесяц(блок, dx < 0 ? 1 : -1);
}

// --- Дизайн карты: панель, картинка, кадр -----------------------------------------
const ключКорпуса = (узел) => ((узел && узел.closest('.hud-phone-emulator[data-wall-k]')) || { dataset: {} }).dataset.wallK || '';
// Все карты этого владельца на странице (у каждого хода свой телефон).
const картыВладельца = (ключ) => document.querySelectorAll(`.hud-phone-emulator[data-wall-k="${CSS.escape(ключ)}"] .hud-bank`);
function показатьДизайн(ключ, есть, выпуск = null) {
  for (const банк of картыВладельца(ключ)) {
    const к = банк.querySelector('.hud-bank-card'), п = банк.querySelector('.hud-bank-design');
    if (к) {
      к.classList.toggle('has-art', есть);
      // «Выпуск»: карта один раз оборачивается вокруг себя с новой картинкой.
      if (выпуск === к) { к.classList.remove('is-issued'); void к.offsetWidth; к.classList.add('is-issued'); }
    }
    if (!п) continue;
    п.classList.toggle('has-art', есть);
    п.querySelector('.hud-bank-design-open small').textContent = есть ? 'своя картинка' : 'как у банка';
    п.querySelector('[data-card-art="photo"] b').textContent = есть ? 'Другая картинка' : 'Своя картинка';
    п.querySelector('[data-card-art="reset"]').disabled = !есть;
    п.querySelector('.hud-bank-design-dim').hidden = !есть;
    п.querySelector('.hud-bank-design-body .hud-bank-say').textContent = есть ? ПОДСКАЗКА_КАДРА : ПОДСКАЗКА_ДИЗАЙНА;
  }
}
function нажатиеВДизайне(e, банк) {
  const открыть = e.target.closest('[data-card-design]');
  const карта = банк.querySelector('.hud-bank-card');
  if (открыть) {
    const тело = открыть.parentElement.querySelector('.hud-bank-design-body');
    тело.hidden = !тело.hidden;
    открыть.setAttribute('aria-expanded', String(!тело.hidden));
    // Пока панель открыта, карта — холст: не переворачивается, картинку можно тянуть.
    if (карта) {
      карта.classList.toggle('is-editing', !тело.hidden);
      if (!тело.hidden && карта.classList.contains('is-flipped')) { карта.classList.remove('is-flipped'); карта.setAttribute('aria-pressed', 'false'); }
    }
    return true;
  }
  const действие = e.target.closest('[data-card-art]');
  if (!действие) return false;
  const ключ = ключКорпуса(банк);
  if (!ключ) return true;
  if (действие.dataset.cardArt === 'reset') { if (записатьКарту(ключ, null)) показатьДизайн(ключ, false); return true; }
  картинкаКарты(ключ, (есть) => { if (есть) показатьДизайн(ключ, true, карта); });
  return true;
}
/** Ползунок «Затемнение» (input — на ходу, change — запись в чат). */
export function вводВБанке(e) {
  const поле = e.target && e.target.closest && e.target.closest('.hud-bank [data-card-dim]');
  if (!поле) return false;
  const ч = Math.round(Number(поле.value) || 0);
  const вывод = поле.parentElement.querySelector('output');
  if (вывод) вывод.textContent = ч + '%';
  const банк = поле.closest('.hud-bank'), карта = банк.querySelector('.hud-bank-card');
  if (e.type === 'input') { if (карта) карта.style.setProperty('--art-d', String(ч / 100)); return true; }
  const ключ = ключКорпуса(банк);
  if (ключ && записатьКарту(ключ, { d: ч }) && карта) карта.style.removeProperty('--art-d');
  return true;
}
// Кадр: пока открыт «Дизайн карты», картинку на карте тянут пальцем или мышью.
let кадр = null;
const вПределах = (v) => Math.max(0, Math.min(100, Math.round(v)));
function тянутьКадр(e) {
  if (e.type === 'pointerdown') {
    const карта = e.target.closest('.hud-bank-card.is-editing.has-art');
    if (!карта || (e.button != null && e.button !== 0)) return;
    const стиль = getComputedStyle(карта);
    кадр = { карта, id: e.pointerId, x0: e.clientX, y0: e.clientY, w: карта.clientWidth || 1, h: карта.clientHeight || 1,
      ax: parseFloat(стиль.getPropertyValue('--art-x')) || 50, ay: parseFloat(стиль.getPropertyValue('--art-y')) || 50, x: null, y: null };
    try { карта.setPointerCapture(e.pointerId); } catch (_) { /* старый браузер: тянем без захвата */ }
    return;
  }
  if (!кадр || e.pointerId !== кадр.id) return;
  if (e.type === 'pointermove') {
    const dx = e.clientX - кадр.x0, dy = e.clientY - кадр.y0;
    if (кадр.x === null && Math.hypot(dx, dy) < 4) return;
    // Тянем картинку вправо — видна её левая часть: положение уменьшается.
    кадр.x = вПределах(кадр.ax - dx / кадр.w * 150);
    кадр.y = вПределах(кадр.ay - dy / кадр.h * 150);
    кадр.карта.style.setProperty('--art-x', кадр.x + '%');
    кадр.карта.style.setProperty('--art-y', кадр.y + '%');
    return;
  }
  if (e.type !== 'pointerup' && e.type !== 'pointercancel') return;
  const к = кадр;
  кадр = null;
  if (к.x === null) return;
  const ключ = ключКорпуса(к.карта);
  if (ключ && записатьКарту(ключ, { x: к.x, y: к.y })) { к.карта.style.removeProperty('--art-x'); к.карта.style.removeProperty('--art-y'); }
}
/** pointerdown / pointermove / pointerup / pointercancel по документу (events.js). */
export function указательВБанке(e) {
  if (!e.target || !e.target.closest) return;
  свайпВБанке(e);
  тянутьКадр(e);
}

/**
 * Нажатия внутри банка: экраны, колокольчик, карта, дизайн карты, точки графика,
 * плитки трат, ступени достатка. В HUD — делегат в events.js: true, если
 * нажатие было в банке. Касание переключает .fx-run.
 */
// Кто «хозяин» анимаций: при наведении на него или касании идут анимации внутри.
const ХОЗЯЕВА_АНИМАЦИЙ = '.hud-bank-rings, .hud-bank-ava, .hud-bank-bell, .hud-bank-card, .hud-bank-balance, .hud-bank-quick button, .hud-bank-free, .hud-bank-soon, .hud-bank-op, .hud-bank-news p, .hud-bank-mnav button, .hud-bank-donut, .hud-bank-vs, .hud-bank-cat, .hud-bank-letter, .hud-bank-slip, .hud-bank-tier, .hud-wplan-item, .hud-wplan-month, .hud-wplan-plan > summary, .hud-bank-design-open';

export function нажатиеВБанке(e) {
  const банк = e.target && e.target.closest && e.target.closest('.hud-bank');
  if (!банк) return false;
  const касание = e.pointerType === 'touch' || e.pointerType === 'pen' || !matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Касание включает анимации своей плашки / пилюли, следующее — выключает (на месте).
  if (касание) { const хозяин = e.target.closest(ХОЗЯЕВА_АНИМАЦИЙ); if (хозяин && банк.contains(хозяин)) хозяин.classList.toggle('fx-run'); }
  const куда = e.target.closest('[data-go]');
  if (куда) {
    банк.dataset.tab = куда.dataset.go;
    if (банк.dataset.owner !== undefined) ЭКРАНЫ.set(ключЭкрана(банк.dataset.owner), куда.dataset.go);
    банк.querySelector('.hud-bank-news').hidden = true;
    банк.querySelector('.hud-bank-bell').setAttribute('aria-expanded', 'false');
    return true;
  }
  const колокол = e.target.closest('.hud-bank-bell');
  if (колокол) {
    const новости = банк.querySelector('.hud-bank-news');
    новости.hidden = !новости.hidden;
    колокол.setAttribute('aria-expanded', String(!новости.hidden));
    return true;
  }
  // Уведомления лежат поверх карты: нажатие мимо них только закрывает
  // панель, а не переворачивает карту под ней.
  const открытые = банк.querySelector('.hud-bank-news:not([hidden])');
  if (открытые && !открытые.contains(e.target)) {
    открытые.hidden = true;
    банк.querySelector('.hud-bank-bell').setAttribute('aria-expanded', 'false');
    return true;
  }
  if (нажатиеВДизайне(e, банк)) return true;
  const карта = e.target.closest('.hud-bank-card');
  if (карта) {
    // Карта-холст (открыт «Дизайн карты») не переворачивается.
    if (!карта.classList.contains('is-editing')) { const п = карта.classList.toggle('is-flipped'); карта.setAttribute('aria-pressed', String(п)); }
    return true;
  }
  // Траты: листание месяцев.
  const шаг = e.target.closest('[data-month-step]');
  if (шаг) { листатьМесяц(шаг.closest('.hud-bank-months'), +шаг.dataset.monthStep); return true; }
  // Траты: дуга круга или строка категории — в центре круга её сумма; повтор снимает.
  const кат = e.target.closest('.hud-bank-seg, .hud-bank-cat');
  if (кат) {
    const панель = кат.closest('.hud-bank-mpanel');
    const к = кат.dataset.cat;
    const была = панель.dataset.picked === к;
    панель.dataset.picked = была ? '' : к;
    панель.querySelectorAll('[data-cat]').forEach(x => { x.classList.toggle('is-picked', !была && x.dataset.cat === к); if (x.matches('button')) x.setAttribute('aria-pressed', String(!была && x.dataset.cat === к)); });
    панель.querySelector('.hud-bank-donut').classList.toggle('has-pick', !была);
    const центр = панель.querySelector('.hud-bank-donut-c');
    const откуда = была ? центр : панель.querySelector(`.hud-bank-cat[data-cat="${к}"]`);
    центр.querySelector('small').textContent = откуда.dataset.name;
    центр.querySelector('b').textContent = откуда.dataset.sum;
    центр.querySelector('span').textContent = откуда.dataset.pct;
    return true;
  }
  // Доходы: кольцо или строка источника — в центре его сумма; повтор снимает.
  const источник = e.target.closest('.hud-bank-src, .hud-bank-ring');
  if (источник) {
    const блок = источник.closest('.hud-bank-rings');
    const к = источник.dataset.ring;
    const была = блок.dataset.picked === к;
    блок.dataset.picked = была ? '' : к;
    блок.querySelectorAll('[data-ring]').forEach(x => { x.classList.toggle('is-picked', !была && x.dataset.ring === к); if (x.matches('button')) x.setAttribute('aria-pressed', String(!была && x.dataset.ring === к)); });
    блок.classList.toggle('has-pick', !была);
    const центр = блок.querySelector('.hud-bank-rings-c');
    const откуда = была ? центр : блок.querySelector(`.hud-bank-src[data-ring="${к}"]`);
    центр.querySelector('small').textContent = откуда.dataset.name;
    центр.querySelector('b').textContent = откуда.dataset.sum;
    центр.querySelector('span').textContent = откуда.dataset.pct;
    return true;
  }
  // Точка графика, ступень достатка: выбор + подпись, повторное нажатие снимает.
  const выбор = e.target.closest('.hud-bank-dot, .hud-bank-tier');
  if (выбор) {
    const место = выбор.closest('.hud-bank-balance, .hud-bank-screen');
    const подпись = место.querySelector('.hud-bank-say');
    const была = выбор.classList.contains('is-picked');
    // Только свои отметки: на экране «Доходы» рядом кольца со своим выбором.
    место.querySelectorAll('.hud-bank-dot.is-picked, .hud-bank-tier.is-picked, .hud-bank-cats li.is-picked').forEach(x => x.classList.remove('is-picked'));
    if (!была) {
      выбор.classList.add('is-picked');
      if (выбор.dataset.cat) место.querySelectorAll(`.hud-bank-cats li[data-cat="${выбор.dataset.cat}"]`).forEach(x => x.classList.add('is-picked'));
      подпись.textContent = выбор.dataset.say;
    } else подпись.textContent = подпись.dataset.idle;
    return true;
  }
  return false;
}
