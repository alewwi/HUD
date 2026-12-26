// hud-manager/render/home.js — вид приложения «Дом» в телефоне: шапка жилья,
// счётчики-барабаны, конверты счетов и годовой перерасчёт. Логика —
// home-logic.js, данные из чата — home-feed.js, стиль — css/home.css.
// Подписи по-русски, английский — словарь i18n-en.js.
import { ВИДЫ } from './home-logic.js?v=23.91.24-species.1';
import { щиток, отключено, безЧегоДома, кнопкаОплаты, нажалиРубильник, уведомленияДома } from './home-panel.js?v=23.91.24-species.1';
import { escapeHtml } from '../utils.js?v=23.91.24-species.1';
import { гдеПункт } from '../edit-mark.js?v=23.91.24-species.1';
import { язык } from '../i18n.js?v=23.91.24-species.1';

const esc = (s) => escapeHtml(String(s ?? ''));
const МЕС = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const МЕС_Р = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const МЕС_К = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
// Буквы месяцев на графике: одной буквой словарь их не переведёт («И» — июнь и июль).
const МЕС_БУКВА = ['Я', 'Ф', 'М', 'А', 'М', 'И', 'И', 'А', 'С', 'О', 'Н', 'Д'], МЕС_БУКВА_EN = 'JFMAMJJASOND';
const буква = (m) => (язык() === 'ru' ? МЕС_БУКВА[m] : МЕС_БУКВА_EN[m]);
const локаль = () => (язык() === 'ru' ? 'ru-RU' : 'en-US');
const ммм = (t) => new Date(t);
const деньМес = (t) => `${ммм(t).getUTCDate()} ${МЕС_К[ммм(t).getUTCMonth()]}`;
const заМесяц = (t) => 'за ' + МЕС[ммм(t).getUTCMonth()];

// Валюта кошелька — символом или кодом, как её пишет модель.
const ВАЛЮТЫ = {
  USD: { до: '$', после: '' }, AUD: { до: 'A$', после: '' }, CAD: { до: 'C$', после: '' }, EUR: { до: '', после: ' €' },
  RUB: { до: '', после: ' ₽', целые: true }, GBP: { до: '£', после: '' }, JPY: { до: '¥', после: '', целые: true },
};
const СИМВОЛЫ = { '$': 'USD', 'us$': 'USD', 'usd': 'USD', 'a$': 'AUD', 'aud': 'AUD', 'c$': 'CAD', 'cad': 'CAD', '€': 'EUR', 'eur': 'EUR',
  '₽': 'RUB', 'руб': 'RUB', 'руб.': 'RUB', 'р.': 'RUB', 'rub': 'RUB', '£': 'GBP', 'gbp': 'GBP', '¥': 'JPY', 'jpy': 'JPY', 'иен': 'JPY' };
/** Деньги в валюте кошелька: «$84.69», «5 445 ₽», «84,69 €», «120.50 кредитов». */
export function деньги(n, валюта, тариф = false) {
  const код = ВАЛЮТЫ[валюта] ? валюта : СИМВОЛЫ[String(валюта || '').trim().toLowerCase()];
  const в = ВАЛЮТЫ[код] || { до: '', после: валюта ? ' ' + String(валюта).trim() : '' };
  const англ = в.до && !в.после;
  // Тариф вроде $0.014 за галлон до сотых не округляем: иначе «3 923 × $0.01» не сходится с итогом.
  if (тариф && n > 0 && n < 1) return в.до + n.toLocaleString(англ ? 'en-US' : 'ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + в.после;
  const s = Math.abs(n).toLocaleString(англ ? 'en-US' : 'ru-RU', (в.целые || Math.abs(n) >= 10000) && Math.abs(n) >= 100
    ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? '−' : '') + в.до + s + в.после;
}
// «720 sq ft» → «720 фт²»: подпись площади как в стране, но по-русски.
const площадьСловами = (s) => String(s || '').trim().replace(/\s*(?:sq\.?\s?ft|sqft|ft²)$/i, ' фт²').replace(/\s*(?:sq\.?\s?m|sqm|m2|m²|м2|кв\.?\s?м)$/i, ' м²');
const числоРу = (n, знаков) => n.toLocaleString(локаль(), { minimumFractionDigits: знаков, maximumFractionDigits: знаков });
// Перечень видов — каждый своим узлом: так их переводит словарь по одному.
const перечень = (имена, союз) => имена.map(и => `<span>${esc(и)}</span>`).join(союз);

// Значки 24×24, линией currentColor — в духе bank-icons.js.
const P = {
  bolt: '<path d="M13 2.8 5.6 13.2h5.6l-1 8 7.6-10.6h-5.6z"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.5-6-5.8 0-3.4 2.6-5 3.3-8.4 2 1.2 3 3 3 4.6 1-.6 1.6-1.8 1.7-3 2.5 1.8 4 4.2 4 6.8 0 3.3-2.4 5.8-6 5.8Z"/><path d="M12 21c-1.4 0-2.4-1-2.4-2.4 0-1.6 1.4-2.4 2.4-4 1 1.6 2.4 2.4 2.4 4 0 1.4-1 2.4-2.4 2.4Z"/>',
  heat: '<path d="M6 5v14M10 5v14M14 5v14M18 5v14"/><path d="M4 8h16M4 16h16"/>',
  drop: '<path d="M12 3.2s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Z"/>',
  hw: '<path d="M12 3.2s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Z"/><path d="M9.6 14.6c.8-.8 1.6-.8 2.4 0s1.6.8 2.4 0"/>',
  sewer: '<path d="M4 8h9a4 4 0 0 1 4 4v8"/><path d="M4 12h7a2 2 0 0 1 2 2v6"/><path d="M15 20h4"/>',
  trash: '<path d="M5 7h14M9.5 7V4.6h5V7M7 7l1 13h8l1-13"/>',
  net: '<path d="M3.5 9.5a12 12 0 0 1 17 0M6.5 12.6a7.6 7.6 0 0 1 11 0M9.4 15.6a3.4 3.4 0 0 1 5.2 0"/><circle cx="12" cy="18.6" r=".9"/>',
  tv: '<rect x="3.5" y="6.5" width="17" height="11.5" rx="2"/><path d="m9 3 3 3.5L15 3"/>',
  tax: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12.5h5M10 16h5"/>',
  fee: '<path d="M4 20.5V9l8-5.5L20 9v11.5"/><path d="M9.5 20.5v-6h5v6"/>',
  house: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.4v10.1h12V9.4"/><path d="M10 19.5v-5h4v5"/>',
  bag: '<rect x="4" y="7.5" width="16" height="12" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M4 12.5h16"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="m9.6 4.6 2.4 1.6 2.4-1.6M9.6 19.4l2.4-1.6 2.4 1.6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  leaf: '<path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
  shower: '<path d="M5 20V8a4 4 0 0 1 8 0"/><path d="M10 9.5h6"/><path d="M11 13v.01M13 15v.01M15 13v.01M13 18v.01M17 16v.01"/>',
  pan: '<path d="M3.5 11.5h13a0 0 0 0 1 0 0 6.5 6.5 0 0 1-13 0Z"/><path d="M16.5 11.5h4"/><path d="M8 5.5c0 1.5 1.2 1.5 1.2 3M11.4 5.5c0 1.5 1.2 1.5 1.2 3"/>',
  wash: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 6.5h2"/>',
  ac: '<rect x="3.5" y="5" width="17" height="7" rx="2"/><path d="M7 15.5c0 1.6-1 2-1 3.5M12 15.5v4M17 15.5c0 1.6 1 2 1 3.5"/>',
  plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0Z"/><path d="M12 16.5V21"/>',
  key: '<circle cx="8" cy="12" r="3.6"/><path d="M11.6 12H20.5M17 12v3M20 12v2.2"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.3h3"/>',
};
const ико = (имя, класс = '') => `<svg class="hud-home-ico ${класс}" viewBox="0 0 24 24" aria-hidden="true">${P[имя] || P.house}</svg>`;

// Барабан счётчика: целые — тёмные окна, дробь — красные, как на приборе.
// Последний барабан крутится при наведении / касании и замирает там, где остановили.
function барабан(значение, знаков) {
  const целых = 5;
  const [ц, д = ''] = значение.toFixed(знаков).split('.');
  const цифры = ц.padStart(целых, '0').slice(-целых).split('').map(ч => ({ ч, дробь: false }));
  for (const ч of д) цифры.push({ ч, дробь: true });
  const лента = '0123456789'.repeat(2).split('').map(c => `<i>${c}</i>`).join('');
  return `<span class="hud-home-odo" aria-hidden="true">${цифры.map((x, i) => i === цифры.length - 1
    ? `<span class="d${x.дробь ? ' is-frac' : ''}"><span class="roll" style="--n:${x.ч}">${лента}</span></span>`
    : `<span class="d${x.дробь ? ' is-frac' : ''}">${x.ч}</span>`).join('')}</span>`;
}

const СТАТУС = {
  late: { слово: 'Просрочен', ико: '!' }, part: { слово: 'Не всё' }, today: { слово: 'Сегодня' },
  wait: { слово: 'Ждёт' }, ok: { слово: 'Оплачен' }, other: { слово: 'Не вы' },
};
// Срок прошёл раньше, чем дом появился в истории: денег за него никто не ждёт,
// но и оплаты в кошельке нет — «Оплачен, в банке есть операция» было бы неправдой.
const НЕ_ДОЛГ = { слово: 'Не долг' };

function шапка(св, дом, валюта, место) {
  const м = св.месяц;
  const сег = св.сегодня;
  const чипы = безЧегоДома(св).map(с => `<span class="hud-home-chip is-cut">${ико('plug')}<span>${с}</span></span>`);
  const tС = сег && сег.tC !== null && сег.tC !== undefined && Number.isFinite(+сег.tC) ? +сег.tC : null;
  const погода = tС === null ? '' : tС >= 26 ? ' is-hot' : tС < 10 ? ' is-cold' : '';
  if (св.вне) чипы.push(`<span class="hud-home-chip is-away">${ико('bag')}<span>Вне дома ${св.вне} дн. — счётчики почти стоят</span></span>`);
  if (tС !== null) {
    const t = tС;
    const тепло = дом.услуги.find(у => у.вид === 'heat');
    const что = t >= 26 ? 'кондиционер' : t < 10 ? (тепло ? (тепло.кто.род === 'rent' ? 'отопление в аренде' : 'отопление идёт') : 'холодно') : 'без отопления';
    чипы.push(`<span class="hud-home-chip is-weather">${ико(t >= 26 ? 'ac' : t <= 0 ? 'snow' : t < 10 ? 'heat' : 'leaf')}<span>${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)}°</span><span>· ${что}</span></span>`);
  }
  const жильцы = дом.люди === 1 ? '1 жилец' : `${дом.люди} ${дом.люди < 5 ? 'жильца' : 'жильцов'}`;
  return `<header class="hud-home-head${погода}">
    <div class="hud-home-addr">${ико('house', 'is-house')}<div><b>${esc(место.ad || 'Дом')}</b><small>${[место.город, площадьСловами(место.площадь)].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join(' · ')}${место.город || место.площадь ? ' · ' : ''}<span>${жильцы}</span></small></div></div>
    <div class="hud-home-sum"><small>${МЕС[ммм(м.от).getUTCMonth()][0].toUpperCase() + МЕС[ммм(м.от).getUTCMonth()].slice(1)} · ваша часть</small>
      <b class="hud-home-big">≈ ${esc(деньги(св.прогноз, валюта))}</b>
      <span class="hud-home-days" style="--p:${(м.прошло / м.всего * 100).toFixed(1)}%">${м.прошло} из ${м.всего} дн.</span></div>
    ${чипы.length ? `<div class="hud-home-chips">${чипы.join('')}</div>` : ''}
  </header>`;
}

function счётчики(св, валюта) {
  if (!св.счётчики.length) return '';
  const безНих = отключено(св);
  const карточки = св.счётчики.map((м, i) => {
    const в = ВИДЫ[м.у.вид], нет = безНих.find(о => о.вид === м.у.вид);
    return `<button type="button" class="hud-home-meter k-${м.у.вид}${нет ? ' is-cut' : ''}" data-home-meter="${i}" aria-expanded="false" aria-controls="hud-home-why-${i}">
      <span class="hud-home-meter-top">${ико(в.ико, 'k-ico')}<span>${esc(в.коротко)}</span><small>${esc(м.ед)}</small></span>
      ${барабан(м.показание, м.знаков)}
      <span class="hud-home-meter-sub">${нет ? `<span>нет с <b>${деньМес(нет.с)}</b></span>` : `<span>месяц <b>${числоРу(м.месяц, м.знаков)}</b></span><span>сегодня <b>${числоРу(м.сегодня, м.знаков)}</b></span>`}</span>
    </button>`;
  }).join('');
  const почему = св.счётчики.map((м, i) => {
    const п = м.почему, в = ВИДЫ[м.у.вид];
    const ряд = [];
    const водное = в.меряем === 'm3' || м.у.вид === 'gas';
    if (п.душ && (водное || м.у.вид === 'power')) ряд.push(['shower', 'Душ', '×' + п.душ]);
    if (п.еда && м.у.вид !== 'heat') ряд.push(['pan', 'Готовка', '×' + п.еда]);
    if (п.стирка && м.у.вид !== 'heat' && м.у.вид !== 'gas') ряд.push(['wash', 'Стирка', '×' + п.стирка]);
    if (п.мороз && (м.у.вид === 'heat' || м.у.вид === 'gas')) ряд.push(['snow', 'Мороз', п.мороз + ' дн.']);
    if (п.жара && м.у.вид === 'power') ряд.push(['ac', 'Кондиционер', п.жара + ' дн.']);
    if (п.вне) ряд.push(['bag', 'Вне дома', п.вне + ' дн.']);
    const цена = м.у.цена ? м.прогноз * м.у.цена + м.у.фикс : 0;
    return `<div class="hud-home-why k-${м.у.вид}" ${гдеПункт('phn/hm/sv', [м.у.вид, м.у.ti].filter(Boolean).join('|')).trim()} id="hud-home-why-${i}" data-home-why="${i}" hidden>
      <div class="hud-home-why-cap">${ико(в.ико, 'k-ico')}<b>${esc(в.имя)}</b><span>с 1 ${МЕС_Р[ммм(св.месяц.от).getUTCMonth()]}, ${п.дней} дн.</span></div>
      ${ряд.length ? `<ul class="hud-home-tally">${ряд.map(([и, что, сколько]) => `<li>${ико(и)}<span>${что}</span><b>${сколько}</b></li>`).join('')}</ul>` : '<p class="hud-home-quiet">Пока ничего особенного: обычные дни.</p>'}
      <p class="hud-home-fore"><span>К концу месяца ≈</span> <b>${числоРу(м.прогноз, м.знаков)} <span>${esc(м.ед)}</span></b>${цена ? ` <span>· примерно</span> <b>${esc(деньги(цена * (м.у.кто.доля || 1), валюта))}</b>${м.у.кто.род === 'split' ? ' <span>ваша часть</span>' : ''}` : ''}</p>
    </div>`;
  }).join('');
  return `<section class="hud-home-sec"><h4 class="hud-home-cap"><span>Счётчики</span><small>почему столько?</small></h4>
    <div class="hud-home-meters">${карточки}</div>${почему}</section>`;
}

// Счёт прошлого месяца из книги: строк квитанции в ней нет, только сумма и срок.
const изКниги = (к) => ({ ...к, прошлый: true, строки: [], аванс: false, период: { от: к.период, до: к.срок } });
// Чем грозит просрочка: отключили, отключат такого-то, пока только долг.
function оДолге(к, св) {
  const о = (св.отключения || []).filter(о => о.ключ === к.ключ && к.виды.includes(о.вид));
  if (о.some(x => x.с !== null)) return 'Из-за долга услугу отключили.';
  const скоро = о.find(x => x.предупреждение);
  if (скоро) return `Не оплатите — отключат ${деньМес(скоро.предупреждение.когда)}.`;
  return о.length ? 'Если не платить, услугу отключат. Сначала придёт предупреждение с датой.' : 'Модель узнает о долге и решит, будут ли пени и напоминания.';
}

const неОплачен = (к) => к.статус !== 'ok' && к.статус !== 'other';
const должен = (к) => (к.прежние || []).some(неОплачен) || к.статус === 'late' || (к.статус === 'part' && к.просрочен);

function конверт(к, валюта, i, св, оплата) {
  const прежние = к.прежние || [], старый = прежние.find(неОплачен);
  // Счёт этого месяца, срок которого ещё не прошёл, — не долг.
  const неоплаченные = [...прежние, ...(старый && !к.просрочен ? [] : [к])].filter(неОплачен);
  // Есть долг за прошлые месяцы — на конверте он: штемпель и срок самого старого.
  const статус = старый ? 'late' : к.статус, ст = к.доЗаписи && !старый ? НЕ_ДОЛГ : СТАТУС[статус];
  // Общая квитанция (ЖКХ, Nebenkosten) — значок дома, а не первой услуги.
  const общая = к.услуги.length > 2;
  const главная = общая ? { вид: 'fee' } : к.услуги[0];
  const вид = ВИДЫ[главная.вид];
  const n = к.услуги.length;
  const что = общая ? `<span>${n} ${n % 10 === 1 && n % 100 !== 11 ? 'услуга' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'услуги' : 'услуг'}</span>` : перечень(к.услуги.map(у => ВИДЫ[у.вид].коротко), ' + ');
  const период = к.прошлый ? 'долг ' + заМесяц(к.период.от) : к.аванс ? 'аванс ' + заМесяц(к.период.от) : к.услуги.some(у => у.способ === 'meter' || у.способ === 'area') ? заМесяц(к.период.от) : 'в месяц';
  const кто = старый ? (неоплаченные.length > 1 ? `Долг: ${неоплаченные.length} ${неоплаченные.length < 5 ? 'счёта' : 'счетов'}` : 'Задолженность') : к.кто.род === 'split' ? `Пополам на ${к.кто.на}: ваша часть` : к.кто.род === 'other' ? `Платит ${esc(к.кто.имя)}` : к.доЗаписи ? 'Сумма' : 'К оплате';
  const сумма = старый ? неоплаченные.reduce((а, x) => а + x.остаток, 0) : к.статус === 'other' ? к.итого : к.статус === 'part' ? к.остаток : к.сумма;
  const штамп = старый ? деньМес(старый.срок) : к.статус === 'ok' && к.оплаты.length ? деньМес(к.оплаты[к.оплаты.length - 1].t)
    : к.статус === 'other' ? '' : деньМес(к.срок);
  const строки = к.строки.map(s => `<li><span>${esc(s.что)}${s.кол !== undefined && s.у && s.у.способ !== 'area'
    ? `<small>${числоРу(s.кол, s.кол < 20 ? 1 : 0)} ${esc(s.ед)} × ${esc(деньги(s.цена, валюта, true))}${s.фикс ? ` + ${esc(деньги(s.фикс, валюта))} абон.` : ''}</small>`
    : s.виды ? `<small>${перечень(s.виды, ', ')}</small>`
    : s.подпись ? `<small>${esc(s.подпись)}</small>` : ''}</span><b>${s.сумма ? esc(деньги(s.сумма, валюта)) : '—'}</b></li>`).join('');
  const оплаты = к.оплаты.map(о => `<li class="is-paid"><span>Оплата ${деньМес(о.t)}<small>${esc(о.ti)}</small></span><b>${esc(деньги(о.n, валюта))}</b></li>`).join('');
  const былые = прежние.map(п => `<li class="${неОплачен(п) ? 'is-debt' : 'is-paid'}"><span><span>Счёт ${заМесяц(п.период.от)}</span>${неОплачен(п) ? `<small>срок был ${деньМес(п.срок)}</small>` : п.оплаты.length ? `<small>Оплата ${деньМес(п.оплаты[п.оплаты.length - 1].t)}</small>` : ''}</span><b>${esc(деньги(неОплачен(п) ? п.остаток : п.сумма, валюта))}</b></li>`).join('');
  return `<article class="hud-home-env is-${статус} k-${главная.вид}" ${гдеПункт('phn/hm/sv', [к.услуги[0].вид, к.услуги[0].ti].filter(Boolean).join('|')).trim()}>
    <button type="button" class="hud-home-env-face" data-home-env="${i}" aria-expanded="false" aria-controls="hud-home-letter-${i}">
      <span class="hud-home-flap" aria-hidden="true"></span>
      <span class="hud-home-env-from">${ико(вид.ико, 'k-ico')}<span><b>${esc(к.ti)}</b><small>${что} · <span>${esc(период)}</span></small></span></span>
      <span class="hud-home-env-sum"><small>${!старый && к.статус === 'part' ? 'Осталось' : кто}</small><b>${esc(деньги(сумма, валюта))}</b></span>
      <span class="hud-home-stamp" aria-label="${ст.слово}${штамп ? ', ' + штамп : ''}"><span>${ст.слово}</span>${штамп ? `<small>${штамп}</small>` : ''}</span>
    </button>
    <div class="hud-home-letter" id="hud-home-letter-${i}"><div><div class="hud-home-paper">
      ${былые ? `<ul class="hud-home-lines is-old">${былые}</ul>` : ''}
      ${строки ? `<ul class="hud-home-lines">${строки}</ul>` : ''}
      <ul class="hud-home-lines is-total">
        <li><span>${былые ? 'Этот счёт' : 'Итого'}</span><b>${esc(деньги(к.итого, валюта))}</b></li>
        ${к.доля > 0 && к.доля < 1 ? `<li><span>Ваша часть</span><b>${esc(деньги(к.сумма, валюта))}</b></li>` : ''}
        ${оплаты}
      </ul>
      <p class="hud-home-note">${старый || к.статус === 'late' ? `<span>Срок был ${деньМес((старый || к).срок)}.</span> <span>${оДолге(к, св)}</span>`
        : к.статус === 'part' ? `Оплачено ${esc(деньги(к.оплачено, валюта))} из ${esc(деньги(к.сумма, валюта))}.`
        : к.статус === 'other' ? `Счёт приходит не вам — ${esc(к.кто.имя)} платит сам.`
        : к.доЗаписи ? `<span>Срок был ${деньМес(к.срок)}.</span> <span>Тогда HUD ещё не вёл счета этого дома, поэтому долга нет.</span>`
        : к.статус === 'ok' ? 'Оплачено, в банке есть операция.'
        : `Оплатить до ${деньМес(к.срок)}.`}</p>
      ${к.статус === 'other' ? '' : кнопкаОплаты(неоплаченные, оплата, (n) => деньги(n, валюта))}
    </div></div></div>
  </article>`;
}

function перерасчёт(п, валюта, i) {
  const возврат = п.разница >= 0;
  const мес = п.поМесяцам;
  const база = п.платёжАванс;
  // Шкала от самого дешёвого до самого дорогого (аванс тоже в ней): так видно
  // и разницу между месяцами, и где проходит аванс.
  const низ = Math.min(база, ...мес.map(м => м.сумма)), верх = Math.max(база, ...мес.map(м => м.сумма));
  const размах = Math.max(1, верх - низ);
  const В = 56, Ш = 240, шаг = Ш / 12;
  const y = (v) => (5 + (верх - v) / размах * (В - 10)).toFixed(1);
  const точки = мес.map((м, j) => {
    const x = (j + 0.5) * шаг;
    const выше = м.сумма > база;
    return `<g class="hud-home-lolly${выше ? ' is-over' : ''}" data-home-month="${j}" tabindex="0" role="button" aria-label="${МЕС[ммм(м.t).getUTCMonth()]}: ${esc(деньги(м.сумма, валюта))}">
      <rect x="${(x - шаг / 2).toFixed(1)}" y="0" width="${шаг.toFixed(1)}" height="${В + 14}" class="hit"/>
      <line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y(база)}" y2="${y(м.сумма)}"/>
      <circle cx="${x.toFixed(1)}" cy="${y(м.сумма)}" r="3.4" style="--i:${j}"/>
      <text x="${x.toFixed(1)}" y="${В + 11}">${буква(ммм(м.t).getUTCMonth())}</text></g>`;
  }).join('');
  const подписи = мес.map((м, j) => `<span data-home-mcap="${j}" hidden><span>${МЕС[ммм(м.t).getUTCMonth()][0].toUpperCase() + МЕС[ммм(м.t).getUTCMonth()].slice(1)} ${ммм(м.t).getUTCFullYear()}: насчитано</span> <b>${esc(деньги(м.сумма, валюта))}</b> <span>при авансе ${esc(деньги(база, валюта))}</span></span>`).join('');
  return `<section class="hud-home-settle ${возврат ? 'is-back' : 'is-owe'} is-${п.статус}" data-home-settle="${i}">
    <div class="hud-home-settle-top"><small>Годовой перерасчёт · ${esc(п.конверт.ti)}</small>
      <span>${МЕС_К[ммм(п.от).getUTCMonth()]} ${ммм(п.от).getUTCFullYear()} — ${МЕС_К[ммм(п.до).getUTCMonth()]} ${ммм(п.до).getUTCFullYear()}</span></div>
    <div class="hud-home-settle-res"><b><span>${возврат ? 'Вернут' : 'Доплатить'}</span> ${esc(деньги(Math.abs(п.моя), валюта))}</b>
      <small>${п.статус === 'ok' ? 'Уже в банке' : (возврат ? 'придут до ' : 'до ') + деньМес(п.срок)}</small></div>
    <svg class="hud-home-lollies" viewBox="0 0 ${Ш} ${В + 14}" role="group" aria-label="Насчитано по месяцам против аванса">
      <line class="base" x1="0" x2="${Ш}" y1="${y(база)}" y2="${y(база)}"/>${точки}</svg>
    <p class="hud-home-settle-cap" aria-live="polite"><span data-home-mcap="-1">Пунктир — аванс. Выше — месяц дороже аванса, ниже — дешевле. Нажмите на месяц.</span>${подписи}</p>
    <dl class="hud-home-settle-sum"><div><dt>Внесено</dt><dd>${esc(деньги(п.внесено, валюта))}</dd></div><div><dt>Насчитано</dt><dd>${esc(деньги(п.насчитано, валюта))}</dd></div><div><dt>Новый аванс</dt><dd>${esc(деньги(п.новыйАванс, валюта))}<small>/мес</small></dd></div></dl>
  </section>`;
}

/**
 * Весь экран «Дом». место: { ad, город, площадь }. банк — связь с банком
 * Phone-ST на телефоне игрока (home-feed.js банкДомаPhoneST) или null.
 * оплата — { mes, t, баланс }: счета можно оплатить кнопкой (только телефон
 * игрока в последнем ответе и без банка Phone-ST), иначе null.
 */
export function приложениеДома(св, валюта, место = {}, банк = null, оплата = null) {
  if (!св) return `<div class="hud-home is-empty" data-edit="phn/hm">${ико('house', 'is-house')}<p>Жильё пока не записано.</p><small>Когда в истории появится дом или квартира, модель запишет, кто там живёт и какие счета приходят, а HUD будет считать расход и сроки.</small></div>`;
  // Долги поставщика лежат в одном конверте с его счётом этого месяца, иначе
  // три просрочки — это три конверта подряд. Поставщика больше нет — сами по себе.
  const долги = (св.долги || []).map(изКниги);
  const своих = (к) => долги.filter(д => д.ключ === к.ключ);
  const счета = [...долги.filter(д => !св.конверты.some(к => к.ключ === д.ключ)), ...св.конверты.map(к => ({ ...к, прежние: своих(к) }))]
    .sort((а, б) => (должен(б) ? 1 : 0) - (должен(а) ? 1 : 0));
  const аренда = св.вАренде.length ? `<p class="hud-home-rent">${ико('key')}<span><span>В аренде:</span> ${перечень(св.вАренде.map(в => ВИДЫ[в].коротко), ', ')}</span></p>` : '';
  // Где платить, если кошелёк ведёт Phone-ST: в щитке, когда отключают, иначе внизу.
  const банкСтрокой = строкаБанка(банк, валюта);
  const панель = щиток(св, валюта, { деньги, дата: деньМес, ико, оплата, банк: банкСтрокой });
  return `<div class="hud-home" data-edit="phn/hm">
    ${шапка(св, св.дом, валюта, место)}
    ${панель}
    ${св.перерасчёты.map((п, i) => перерасчёт(п, валюта, i)).join('')}
    ${счётчики(св, валюта)}
    <section class="hud-home-sec"><h4 class="hud-home-cap"><span>Счета</span><small>${счета.some(должен) ? 'есть долг' : 'откройте конверт'}</small></h4>
      <div class="hud-home-envs">${счета.map((к, i) => конверт(к, валюта, i, св, оплата)).join('')}</div>${аренда}${банкСтрокой && панель.includes(банкСтрокой) ? '' : банкСтрокой}</section>
  </div>`;
}

// Кошелёк игрока ведёт Phone-ST: счета месяца уходят туда разовыми платежами.
function строкаБанка(банк, валюта) {
  if (!банк) return '';
  const т = банк.валюта
    ? 'Счета приходят в банк телефона Phone-ST — платите там'
    : `Банк Phone-ST в ${банк.банк || '?'}, а счета в ${валюта || '?'}: смените валюту банка, и счета будут приходить туда`;
  return `<p class="hud-home-rent hud-home-bank${банк.валюта ? '' : ' is-off'}">${ико('phone')}<span>${esc(т)}</span></p>`;
}

/** Уведомления «Дома» для шторки телефона: значок, название, дата, текст. */
export const шторкаДома = (св, валюта) => уведомленияДома(св, валюта, { деньги, дата: деньМес }).map(у => ({ ...у, значок: ико(у.ико) }));

// Что делать по «Оплатить»: ставит home-feed.js — он знает чат и книгу счетов.
let платить = null;
export const приОплатеДома = (f) => { платить = f; };

// Касание на телефоне включает анимацию хозяина, следующее — выключает.
const ТАЧ = () => matchMedia('(hover: none)').matches;
/** Нажатия внутри «Дома». true — обработано. */
export function нажатиеВДоме(e) {
  const дом = e.target.closest('.hud-home');
  if (!дом) return false;
  const оплатить = e.target.closest('[data-home-pay]');
  if (оплатить) {
    if (оплатить.disabled) return true;
    // Второе нажатие до перерисовки не должно заплатить дважды.
    оплатить.disabled = true;
    let счета = [];
    try { счета = JSON.parse(оплатить.dataset.homePay); } catch (_) { счета = []; }
    if (!платить || !платить({ mes: +оплатить.dataset.homeMes, t: +оплатить.dataset.homeT, счета })) оплатить.disabled = false;
    return true;
  }
  const р = e.target.closest('[data-home-brk]');
  if (р) {
    нажалиРубильник(р, дом);
    if (ТАЧ()) { const было = р.classList.contains('fx-run'); дом.querySelectorAll('.hud-home-brk.fx-run').forEach(x => x.classList.remove('fx-run')); р.classList.toggle('fx-run', !было); }
    return true;
  }
  const м = e.target.closest('[data-home-meter]');
  if (м) {
    const был = м.getAttribute('aria-expanded') === 'true';
    дом.querySelectorAll('[data-home-meter]').forEach(x => { x.setAttribute('aria-expanded', 'false'); if (x !== м) x.classList.remove('fx-run'); });
    дом.querySelectorAll('[data-home-why]').forEach(x => { x.hidden = true; });
    if (!был) { м.setAttribute('aria-expanded', 'true'); дом.querySelector(`[data-home-why="${м.dataset.homeMeter}"]`).hidden = false; }
    if (ТАЧ()) м.classList.toggle('fx-run', !был);
    return true;
  }
  const к = e.target.closest('[data-home-env]');
  if (к) {
    const открыт = к.getAttribute('aria-expanded') !== 'true';
    к.setAttribute('aria-expanded', String(открыт));
    к.closest('.hud-home-env').classList.toggle('is-open', открыт);
    if (ТАЧ()) к.closest('.hud-home-env').classList.toggle('fx-run', открыт);
    return true;
  }
  const мес = e.target.closest('[data-home-month]');
  if (мес) {
    const п = мес.closest('.hud-home-settle');
    const j = мес.dataset.homeMonth;
    const снова = мес.classList.contains('is-picked');
    п.querySelectorAll('[data-home-month]').forEach(x => x.classList.toggle('is-picked', !снова && x === мес));
    п.querySelectorAll('[data-home-mcap]').forEach(x => { x.hidden = снова ? x.dataset.homeMcap !== '-1' : x.dataset.homeMcap !== j; });
    п.classList.toggle('has-pick', !снова);
    return true;
  }
  const с = e.target.closest('.hud-home-settle');
  if (с && ТАЧ()) { с.classList.toggle('fx-run'); return true; }
  return false;
}
/** Enter / пробел на месяце перерасчёта (это <g>, не кнопка). */
export function клавишаВДоме(e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-home-month]')) { e.preventDefault(); нажатиеВДоме(e); }
}
