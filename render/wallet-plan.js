// render/wallet-plan.js
//
// Вид «работы и платежей» в кошельке: лента месяца с булавками выплат,
// сводка «в месяц» с раскрытием, вес трат и строчка работы в карточке.
// Сначала коротко, подробности — по нажатию (views-compact-expand).
// Анимации — только при наведении мышью или после касания (.fx-run),
// остановленные замирают на месте: animation-play-state.

import { доЗарплаты, уровень, датаСцены, категория, датыПункта, разВМесяц } from './wallet-plan-logic.js?v=23.91.13-species.1';
import { ико } from './bank-icons.js?v=23.91.13-species.1';
import { escapeHtml } from '../utils.js?v=23.91.13-species.1';
import { гдеПункт } from '../edit-mark.js?v=23.91.13-species.1';

const МЕСЯЦЫ = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const МЕСЯЦ_ИМ = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const ДНИ_НЕД = ['по воскресеньям', 'по понедельникам', 'по вторникам', 'по средам', 'по четвергам', 'по пятницам', 'по субботам'];
// Значок пункта: доход — портфель (пассивный — монета), налог — чек, счёт — по категории.
const ПАССИВНЫЙ = /дивиденд|аренд|рент|пенси|стипенд|процент|алимент|пособ|dividend|rent|pension/i;
const видПункта = (п) => п.вид === 'inc' ? (ПАССИВНЫЙ.test(п.ti) ? 'coin' : 'work') : п.вид === 'tax' ? 'tax' : категория(п.ti, -1).к;
export const значокПункта = (п) => ико(видПункта(п));

export function деньги(n, валюта = '') {
  const v = Math.round(Math.abs(n));
  const s = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (n < 0 ? '−' : '') + s + (валюта ? ' ' + валюта : '');
}
const дата = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${МЕСЯЦЫ[d.getUTCMonth()]}`; };
const склон = (n, [один, два, пять]) => { const m = Math.abs(n) % 100, k = m % 10; return m > 10 && m < 20 ? пять : k === 1 ? один : k >= 2 && k <= 4 ? два : пять; };

/** «5, 20» → «5-го и 20-го»; «fri» → «по пятницам». */
export function когдаСловами(дни) {
  if (!дни) return '';
  if (дни.неделя) return дни.неделя.map(д => ДНИ_НЕД[д]).join(' и ');
  const ч = дни.дни.map(д => (д === 32 ? 'в последний день' : `${д}-го`));
  return ч.length > 1 ? ч.slice(0, -1).join(', ') + ' и ' + ч[ч.length - 1] : ч[0];
}

const СТАТУС = {
  inc: { ok: 'пришла', late: 'не пришла', today: 'сегодня', wait: 'ждёт' },
  bil: { ok: 'оплачено', late: 'просрочено', today: 'сегодня', wait: 'ждёт' },
  tax: { ok: 'оплачено', late: 'просрочено', today: 'сегодня', wait: 'ждёт' },
};

// Булавки одного ряда, что ближе 4 дней друг к другу, расходятся по дорожкам.
function дорожки(выплаты) {
  const последняя = [];
  return выплаты.map(в => {
    const день = new Date(в.t).getUTCDate();
    let л = 0;
    while (последняя[л] !== undefined && день - последняя[л] < 4) л++;
    последняя[л] = день;
    return Math.min(л, 2);
  });
}

/** Лента месяца: рельс с днями, «сегодня» и булавки выплат этого месяца. */
export function лентаМесяца(св, валюта = '') {
  const сейчас = new Date(св.сейчас);
  const г = сейчас.getUTCFullYear(), м = сейчас.getUTCMonth();
  const всего = new Date(Date.UTC(г, м + 1, 0)).getUTCDate();
  const сегодня = сейчас.getUTCDate();
  const этого = св.выплаты.filter(в => { const d = new Date(в.t); return d.getUTCFullYear() === г && d.getUTCMonth() === м; });
  const x = (день) => ((день - 0.5) / всего * 100).toFixed(2) + '%';
  const засечки = Array.from({ length: всего }, (_, i) => `<i class="${i + 1 < сегодня ? 'is-past' : ''}${(i + 1) % 7 === 0 ? ' is-week' : ''}" style="--x:${x(i + 1)}"></i>`).join('');
  const ряд = (вид) => {
    const список = этого.filter(в => (вид === 'inc' ? в.пункт.вид === 'inc' : в.пункт.вид !== 'inc'));
    const л = дорожки(список);
    return список.map((в, i) => {
      const п = в.пункт;
      const день = new Date(в.t).getUTCDate();
      const знак = п.вид === 'inc' ? '+' : '−';
      const скажи = `${дата(в.t)} · ${п.ti} ${знак}${деньги(п.сумма, валюта)} · ${СТАТУС[п.вид][в.статус]}`;
      return `<button type="button" class="hud-wplan-pin is-${п.вид} is-${в.статус} lane-${л[i]}" style="--x:${x(день)}" data-item="${номерПункта(св, п)}" data-say="${escapeHtml(скажи)}" aria-label="${escapeHtml(скажи)}"><span class="hud-wplan-pin-ico" aria-hidden="true">${значокПункта(п)}</span></button>`;
    }).join('');
  };
  const след = доЗарплаты(св);
  // Зарплата — «до зарплаты N дней»; дивиденды, аренда, пенсия — по названию.
  const пассивный = след && /дивиденд|аренд|рент|пенси|стипенд|процент|алимент|пособ|dividend|rent|pension/i.test(след.пункт.ti);
  const дн = след ? `${след.дней} ${склон(след.дней, ['день', 'дня', 'дней'])}` : '';
  const подпись = !след ? `Сегодня ${дата(св.сейчас)}`
    : пассивный ? (след.дней === 0 ? `${след.пункт.ti} — сегодня` : `${след.пункт.ti} — через ${дн}`)
    : (след.дней === 0 ? 'Зарплата сегодня' : `До зарплаты ${дн}`);
  const опозданий = этого.filter(в => в.статус === 'late').length + св.выплаты.filter(в => в.статус === 'late' && !этого.includes(в)).length;
  return `<div class="hud-wplan-month">
    <div class="hud-wplan-cap"><span>${МЕСЯЦ_ИМ[м]}</span>${опозданий ? `<b class="is-late">${опозданий} ${склон(опозданий, ['просрочка', 'просрочки', 'просрочек'])}</b>` : ''}</div>
    <div class="hud-wplan-track" role="group" aria-label="Выплаты за ${МЕСЯЦ_ИМ[м].toLowerCase()}">
      <div class="hud-wplan-row is-up">${ряд('inc')}</div>
      <div class="hud-wplan-rail" aria-hidden="true">${засечки}<span class="hud-wplan-today" style="--x:${x(сегодня)}"></span></div>
      <div class="hud-wplan-row is-down">${ряд('bil')}</div>
    </div>
    <p class="hud-wplan-say" aria-live="polite" data-idle="${escapeHtml(подпись)}">${escapeHtml(подпись)}</p>
  </div>`;
}

// Номер пункта плана — общий для строки сводки и её булавок на ленте.
const номерПункта = (св, п) => (св.план ? [...св.план.доходы, ...св.план.счета].indexOf(п) : -1);
const ЗНАЧОК_СТАТУСА = { ok: 'check', late: 'alert', today: 'clock', wait: 'cal' };

/**
 * Подробности пункта по нажатию: выплаты этого месяца листками со
 * статусом, сколько в месяц, доля дохода и следующая дата.
 */
function подробностиПункта(п, св, начало, конец, валюта) {
  const ДЕНЬ = 864e5;
  const этого = св.выплаты.filter(в => в.пункт === п && в.t >= начало && в.t <= конец);
  // «В месяц» — как в сводке: у недельных выплат в среднем 52/12 раза, а не
  // сколько пятниц выпало в этом месяце (иначе доля дохода выходила за 100%).
  const раз = датыПункта(п.дни, начало, конец).length;
  const вМесяц = Math.round(п.сумма * разВМесяц(п.дни));
  const доход = св.план ? св.план.доходВМесяц : 0;
  const доля = доход > 0 ? Math.round(вМесяц / доход * 100) : 0;
  const след = датыПункта(п.дни, св.сейчас + ДЕНЬ, св.сейчас + 62 * ДЕНЬ)[0];
  const знак = п.вид === 'inc' ? '+' : '−';
  const листки = этого.map(в => {
    const т = `${дата(в.t)} · ${СТАТУС[п.вид][в.статус]}`;
    return `<li class="hud-wplan-date is-${в.статус}" title="${escapeHtml(т)}" aria-label="${escapeHtml(т)}">${ико(ЗНАЧОК_СТАТУСА[в.статус] || 'cal')}<span>${escapeHtml(дата(в.t))}</span></li>`;
  }).join('');
  const факты = [
    раз ? `<span><small>В месяц</small><b>${знак}${деньги(вМесяц, валюта)}</b></span>` : '',
    доля ? `<span><small>${п.вид === 'inc' ? 'Доля дохода' : 'От дохода'}</small><b>${доля}%</b></span>` : '',
    след ? `<span><small>Следующий раз</small><b>${escapeHtml(дата(след))}</b></span>` : '',
  ].join('');
  return `<div class="hud-wplan-more" hidden>
    ${листки ? `<ul class="hud-wplan-dates">${листки}</ul>` : ''}
    ${факты ? `<p class="hud-wplan-facts">${факты}</p>` : ''}
  </div>`;
}

/** Сводка «в месяц» с раскрытием: доходы и обязательные со штампами. */
export function планМесяца(св, валюта = '') {
  const п = св.план;
  if (!п || (!п.доходы.length && !п.счета.length)) return '';
  const статусПункта = (пункт) => {
    const свои = св.выплаты.filter(в => в.пункт === пункт && в.t <= св.сейчас);
    const late = свои.find(в => в.статус === 'late');
    if (late) return { к: 'late', т: СТАТУС[пункт.вид].late + ' ' + дата(late.t) };
    const след = св.выплаты.find(в => в.пункт === пункт && (в.статус === 'wait' || в.статус === 'today'));
    if (свои.length && свои[свои.length - 1].статус === 'ok' && (!след || след.t - св.сейчас > 3 * 864e5)) return { к: 'ok', т: СТАТУС[пункт.вид].ok };
    if (след) return { к: след.статус === 'today' ? 'today' : 'wait', т: след.статус === 'today' ? 'сегодня' : 'до ' + дата(след.t) };
    return { к: 'wait', т: '' };
  };
  const сейчас = new Date(св.сейчас);
  const начало = Date.UTC(сейчас.getUTCFullYear(), сейчас.getUTCMonth(), 1);
  const конец = Date.UTC(сейчас.getUTCFullYear(), сейчас.getUTCMonth() + 1, 0);
  const строка = (пункт) => {
    const с = статусПункта(пункт);
    const знак = пункт.вид === 'inc' ? '+' : '−';
    const н = номерПункта(св, пункт);
    return `<li class="hud-wplan-item is-${пункт.вид}" data-item="${н}"${гдеПункт(пункт.вид === 'inc' ? 'phn/wl/inc' : 'phn/wl/bil', пункт.ti)}>
      <button type="button" class="hud-wplan-line" aria-expanded="false">
        <span class="hud-wplan-ico is-${пункт.вид === 'inc' ? 'in' : видПункта(пункт)}" aria-hidden="true">${значокПункта(пункт)}</span>
        <span class="hud-wplan-what">${escapeHtml(пункт.ti)}<small>${escapeHtml(когдаСловами(пункт.дни))}</small>${с.т ? `<em class="hud-wplan-stamp is-${с.к}">${escapeHtml(с.т)}</em>` : ''}</span>
        <b class="hud-wplan-side">${знак}${деньги(пункт.сумма)}${ико('chev', 'hud-wplan-chev')}</b>
      </button>
      ${подробностиПункта(пункт, св, начало, конец, валюта)}
    </li>`;
  };
  const остаток = п.доходВМесяц - п.счетаВМесяц;
  return `<details class="hud-wplan-plan">
    <summary>
      <span class="hud-wplan-sum is-in"><small>Приходит</small><b>+${деньги(п.доходВМесяц)}</b></span>
      <span class="hud-wplan-sum is-out"><small>Уходит</small><b>−${деньги(п.счетаВМесяц)}</b></span>
      <span class="hud-wplan-sum is-free"><small>Остаётся</small><b>${остаток < 0 ? '−' : ''}${деньги(Math.abs(остаток))}</b></span>
    </summary>
    ${п.доходы.length ? `<p class="hud-wplan-sub">Доходы</p><ul class="hud-wplan-list">${п.доходы.map(строка).join('')}</ul>` : ''}
    ${п.счета.length ? `<p class="hud-wplan-sub">Обязательные</p><ul class="hud-wplan-list">${п.счета.map(строка).join('')}</ul>` : ''}
  </details>`;
}

/** Строчка работы в карточке персонажа: «💼 Бариста, кофейня · впритык». */
export function строкаРаботы(работа, lv) {
  const р = String(работа ?? '').trim(), у = уровень(lv);
  if (!р && !у) return '';
  // Без работы — только уровень: модель могла просто не написать её.
  return `<div class="hud-v-job">${р ? `<span class="hud-v-job-ico" aria-hidden="true">💼</span><span class="hud-v-job-what">${escapeHtml(р)}</span>` : ''}${у ? `<b class="hud-v-job-lv is-${escapeHtml(String(lv).trim().toLowerCase())}">${escapeHtml(у)}</b>` : ''}</div>`;
}

/**
 * Нажатие на булавку — подпись под лентой; повторное нажатие на ту же —
 * снова «до зарплаты». Нажатие на ленту включает и выключает анимацию на
 * телефоне (.fx-run), как у остальных блоков HUD. В HUD — в events.js.
 */
export function нажатиеВКошельке(e) {
  if (!e.target || !e.target.closest || !e.target.closest('.hud-wplan, .hud-v-job')) return;
  const касание = e.pointerType === 'touch' || e.pointerType === 'pen' || !matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Строчка работы в карточке: касание включает и выключает точку уровня.
  const работа = e.target.closest('.hud-v-job');
  if (работа) { if (касание) работа.classList.toggle('fx-run'); return; }
  // Штампы «просрочено» в раскрытой сводке: касание включает и выключает.
  const сводка = e.target.closest('.hud-wplan-plan');
  if (сводка && касание && !e.target.closest('summary')) сводка.classList.toggle('fx-run');
  // Строка дохода или счёта: раскрыть подробности (одна за раз) и отметить
  // её булавки на ленте месяца; повторное нажатие сворачивает.
  const ряд = e.target.closest('.hud-wplan-line');
  if (ряд) {
    const пункт = ряд.closest('.hud-wplan-item');
    const план = пункт.closest('.hud-wplan') || пункт.parentElement;
    const открыть = !пункт.classList.contains('is-open');
    план.querySelectorAll('.hud-wplan-item').forEach(x => {
      const этот = открыть && x === пункт;
      x.classList.toggle('is-open', этот);
      const ещё = x.querySelector('.hud-wplan-more');
      if (ещё) ещё.hidden = !этот;
      x.querySelector('.hud-wplan-line')?.setAttribute('aria-expanded', String(этот));
    });
    const лентаПлана = план.querySelector('.hud-wplan-track');
    if (лентаПлана) {
      const свои = [...лентаПлана.querySelectorAll('.hud-wplan-pin')].filter(b => открыть && b.dataset.item === пункт.dataset.item);
      лентаПлана.querySelectorAll('.hud-wplan-pin').forEach(b => b.classList.toggle('is-picked', свои.includes(b)));
      лентаПлана.classList.toggle('has-pick', свои.length > 0);
      const подпись = план.querySelector('.hud-wplan-say');
      if (подпись) подпись.textContent = свои.length ? свои[свои.length - 1].dataset.say : подпись.dataset.idle;
    }
    // Анимации строки по касанию включает обработчик банка (.hud-wplan-item).
    return;
  }
  const булавка = e.target.closest('.hud-wplan-pin');
  const лента = e.target.closest('.hud-wplan-track');
  if (!лента) return;
  const подпись = лента.parentElement.querySelector('.hud-wplan-say');
  if (булавка && подпись) {
    const была = булавка.classList.contains('is-picked');
    лента.querySelectorAll('.is-picked').forEach(b => b.classList.remove('is-picked'));
    лента.classList.remove('has-pick');
    if (!была) булавка.classList.add('is-picked');
    подпись.textContent = была ? подпись.dataset.idle : булавка.dataset.say;
  }
  if (касание) лента.classList.toggle('fx-run');
}

export { датаСцены };
