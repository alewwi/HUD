// hud-manager/render/consequences.js
//
// Последствия накопленного. Неделя недосыпа или голода, стресс под потолок,
// долг на счету, ружьё с истёкшим сроком — HUD сам видит, к чему это идёт, и
// показывает в карточке человека: что назревает и почему. Кнопкой это можно
// один раз отдать модели в следующий ответ (разовая подсказка, turn-notes.js);
// отказ тоже запоминается — второй раз то же самое не предлагается.
//
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

import { escapeHtml, flattenFieldValue, снятьЗаглушки, имяБезПриставки } from '../utils.js?v=23.91.19-species.1';
import { settings } from '../settings.js?v=23.91.19-species.1';
import { namesLikelySame } from '../names.js?v=23.91.19-species.1';
import { parseSceneDate } from '../history-analyzer.js?v=23.91.19-species.1';
import { запущенноеУ, срокиНитей, добавитьПодсказку, отметкаПоследствия, отметитьПоследствие } from '../turn-notes.js?v=23.91.19-species.1';
import { раскрывашка } from './fold.js?v=23.91.19-species.1';
import { разборХода } from './carryover.js?v=23.91.19-species.1';
import { срокНити, частиНити, моментСцены, текущийХодСроков, ключиНити } from './thread-due.js?v=23.91.19-species.1';

const ДЕНЬ = 864e5;
// Пороги: «накопленное», а не плохой час.
const ПОРОГ = { стресс: 85, энергия: 10, дней: 3 };

// Кошелёк телефона: чей и сколько, и ружья этого HUD. Ставит index.js перед сборкой карточки.
// Ружья — из самой карточки: сроки хода (turn-notes.js) обновляются только при
// генерации, и ружьё, которое модель уже отметила выстрелившим или убрала,
// до следующего запроса оставалось «Назревает».
let контекст = { владелец: '', баланс: null, валюта: '', ружья: null };
export function задатьКонтекстПоследствий({ владелец = '', баланс = null, валюта = '', ружья = null } = {}) {
  const ч = parseFloat(String(баланс ?? '').replace(/[\s ]/g, '').replace(',', '.').replace(/[^\d.\-−]/g, '').replace('−', '-'));
  контекст = { владелец: String(владелец || ''), баланс: Number.isFinite(ч) ? ч : null, валюта: String(валюта || ''), ружья: Array.isArray(ружья) ? ружья : null };
}

const шкала = (текст, код) => { const м = String(текст || '').match(new RegExp(`(?:^|;)\\s*${код}\\s*[:：]\\s*(\\d{1,3})`, 'i')); return м ? +м[1] : null; };
const нормаКлюча = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 80);

/** Что назревает у человека: [{ ключ, что, почему }]. */
export function последствияЧеловека(о, имя) {
  if (settings.consequences === false || !имя) return [];
  const сцена = parseSceneDate(о && о.__датаСцены);
  const неделя = сцена !== null ? Math.floor(сцена / (7 * ДЕНЬ)) : 'x';
  const out = [];
  // В тексте — имя без приставки карточки («THE CROWNS  Dorian» → «Dorian»).
  const кто = имяБезПриставки(String(имя)) || имя;
  const тело = снятьЗаглушки(flattenFieldValue(о && (о['Состояние тела'] ?? о.Bs)));
  const стресс = шкала(тело, 'str'), энергия = шкала(тело, 'eng');
  if (стресс !== null && стресс >= ПОРОГ.стресс) out.push({ ключ: `стресс|${имя}|${неделя}`, что: `${кто} срывается из-за высокого стресса`, почему: `стресс ${стресс} из 100` });
  if (энергия !== null && энергия <= ПОРОГ.энергия) out.push({ ключ: `силы|${имя}|${неделя}`, что: `${кто} валится с ног и больше не может`, почему: `энергия ${энергия} из 100` });
  // Дни подряд без сна, еды и воды (turn-notes.js, запущенное состояние).
  const з = сцена !== null ? запущенноеУ(имя, сцена) : null;
  if (з) {
    const дней = (к) => (Number.isFinite(з[к]) ? Math.round((сцена - з[к]) / ДЕНЬ) : 0);
    const с = дней('сон'), е = дней('еда'), в = дней('вода');
    if (с >= ПОРОГ.дней) out.push({ ключ: `сон|${имя}|${з.сон}`, что: `${кто} отключается на ходу — недосып берёт своё`, почему: `${с} дн. почти без сна` });
    if (е >= ПОРОГ.дней) out.push({ ключ: `еда|${имя}|${з.еда}`, что: `${кто} становится плохо от голода — слабость, головокружение`, почему: `${е} дн. почти без еды` });
    if (в >= 2) out.push({ ключ: `вода|${имя}|${з.вода}`, что: `${кто} мучает обезвоживание`, почему: `${в} дн. почти без воды` });
  }
  // Долг: минус на счету владельца телефона.
  if (контекст.баланс !== null && контекст.баланс < 0 && контекст.владелец && namesLikelySame(контекст.владелец, имя)) {
    const месяц = сцена !== null ? new Date(сцена).toISOString().slice(0, 7) : 'x';
    out.push({ ключ: `долг|${имя}|${месяц}`, что: 'Приходит коллектор', почему: `на счету ${контекст.баланс}${контекст.валюта ? ' ' + контекст.валюта : ''}` });
  }
  // Ружьё, чей срок прошёл, а модель его так и не отметила выстрелившим, —
  // предложение: пусть выстрелит. Срок — как его назвал сюжет: время дня
  // держится за день первого появления нити, событие («на балу») — за Афишу
  // или за место сцены (render/thread-due.js).
  for (const н of ружьяЧеловека(о, имя)) out.push(н);
  return out.filter(п => !(п.ключи || [п.ключ]).some(к => отметкаПоследствия(к)) && !(п.старыйКлюч && отметкаПоследствия(п.старыйКлюч)));
}

// Одно ружьё — одна вкладка. «Кто» у нити — все, кого она касается, и раньше
// плашка стояла у каждого: поручение Глеба Павлу висело и у Веры, которую в нём
// только упомянули, а колокольчик считал одно ружьё четыре раза. Хозяин —
// первый по списку, у кого в этом HUD есть вкладка: первым модель называет
// того, чей это ход. Его здесь нет — следующий, чтобы ружьё не потерялось.
const списокЛюдей = (кто) => String(кто || '').split(/\s*[,;&/]\s*|\s+(?:и|and)\s+/i).map(x => x.trim()).filter(Boolean);
function хозяинЛи(кто, о, имя) {
  const имена = списокЛюдей(кто);
  if (!имена.some(н => namesLikelySame(н, имя))) return false;
  const тут = (Array.isArray(о && о.__соседи) ? о.__соседи : []).filter(п => п && п.имя && !(п.данные && п.данные.__игрок && settings.enableUserBlock === false));
  for (const н of имена) {
    const п = тут.find(х => namesLikelySame(н, х.имя));
    if (п) return п.данные === о || (!тут.some(х => х.данные === о) && namesLikelySame(п.имя, имя));
  }
  return true;
}

// Ключ отказа — люди нити и её срок, а не текст (ключСрока, thread-due.js):
// модель переписывает завязку каждый ход, и «Не надо» по тексту возвращало
// плашку с новой формулировкой.
function ружьяЧеловека(о, имя) {
  const ружья = Array.isArray(о && о.__ружья) ? о.__ружья : контекст.ружья;
  const сцена = моментСцены({ scene: { 'Дата': о && о.__датаСцены, 'Время': о && о.__времяСцены } });
  if (сцена === null) return [];
  const индекс = Number.isInteger(о && о.__ходСроков) ? о.__ходСроков : текущийХодСроков();
  // Без ружей этого хода — сроки из последней генерации (turn-notes.js), как раньше.
  const строки = Array.isArray(ружья) ? ружья.filter(с => typeof с === 'string')
    : срокиНитей().map(н => [н.завязка, н.кто, '', Number.isFinite(н.дата) ? new Date(н.дата).toISOString().slice(0, 10) : '', н.вид || ''].join(' | '));
  const out = [];
  for (const строка of строки) {
    const н = частиНити(строка);
    if (!н.завязка || !н.кто || !н.срок || /fired|выстрел|сработ|исполн|done/i.test(н.статус)) continue;
    if (!хозяинЛи(н.кто, о, имя)) continue;
    let с;
    try { с = срокНити(строка, { индекс, сцена }); } catch (_) { continue; }
    if (!с.прошло) continue;
    const почему = с.вид === 'событие' ? `событие прошло: ${с.событие}` : `срок прошёл: ${с.подпись}${с.текст && !/^\d/.test(с.текст) ? ` (${с.текст})` : ''}`;
    const ключи = ключиНити(строка, с, индекс);
    out.push({
      ключ: ключи[0], ключи,
      старыйКлюч: `ружьё|${нормаКлюча(н.завязка)}`,
      что: `Пусть выстрелит: ${н.завязка}`, почему, ружьё: н.завязка,
    });
  }
  return out;
}

/** Сколько «Назревает» ждёт решения игрока — для значка на вкладке человека. */
export function вниманиеПоследствий(о, имя) {
  if (settings.enableAttnBadges === false) return 0;
  try { return последствияЧеловека(о, имя).length; } catch (_) { return 0; }
}

// Номер сообщения, в HUD которого нажали кнопку. Панель сбоку показывает
// последний HUD — тогда последнее сообщение модели.
function сообщениеКнопки(кнопка) {
  const м = кнопка.closest('.mes[mesid]');
  if (м) return parseInt(м.getAttribute('mesid'), 10);
  try {
    const чат = globalThis.SillyTavern?.getContext?.()?.chat;
    if (Array.isArray(чат)) for (let i = чат.length - 1; i >= 0; i--) if (чат[i] && !чат[i].is_user) return i;
  } catch (_) {}
  return null;
}
// Решили — минус один на значке вкладки и на общем колокольчике.
function снятьЗначок(пункт) {
  const панель = пункт.closest('.hud-tab-content'), карта = пункт.closest('.hud-os-card');
  if (!панель || !карта || !панель.id) return;
  const вкладка = [...карта.querySelectorAll('.hud-tab')].find(т => т.getAttribute('aria-controls') === панель.id);
  for (const з of [вкладка && вкладка.querySelector('.hud-tab-attn'), карта.querySelector('.hud-os-attn')]) {
    if (!з) continue;
    const текст = [...з.childNodes].reverse().find(у => у.nodeType === 3 && /\d/.test(у.textContent));
    const n = (parseInt(текст ? текст.textContent : з.textContent, 10) || 0) - 1;
    if (n <= 0) з.remove(); else if (текст) текст.textContent = String(n); else з.textContent = String(n);
  }
}

// Ключи пункта: у ружья — всех его видов в прошлых ходах, чтобы решённое не
// спрашивали снова ни в старых карточках, ни когда модель поменяет список людей.
const ключиПункта = (пункт) => [пункт.dataset.conseqKey, ...String(пункт.dataset.conseqKeys || '').split('\n')].filter(Boolean);
/** Есть ли в HUD этого сообщения ружьё с одним из ключей. */
export function ружьёВХоде(id, ключи) {
  try {
    const чат = globalThis.SillyTavern?.getContext?.()?.chat;
    const data = Array.isArray(чат) && чат[id] && !чат[id].is_user ? разборХода(чат[id]) : null;
    return (data && data.memory && Array.isArray(data.memory.guns) ? data.memory.guns : []).some(строка => typeof строка === 'string' && частиНити(строка).срок
      && ключиНити(строка, срокНити(строка, { индекс: id, data }), id).some(к => ключи.includes(к)));
  } catch (_) { return false; }
}
// Одно ружьё стоит и в карточках прошлых ходов, и в панели сбоку: решили в
// одном месте — index.js пересобирает остальные, второй раз не спрашиваем.
function решено(кнопка) {
  const пункт = кнопка.closest('.hud-conseq-item');
  const ружьё = !!пункт?.querySelector('[data-conseq-kind="gun"]');
  document.dispatchEvent(new CustomEvent('hud-conseq-decided', { detail: { mes: кнопка.closest('.mes[mesid]'), ключи: ружьё ? ключиПункта(пункт) : [] } }));
}

const МОЛНИЯ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>';
/** Плашка «Назревает» для карточки; '' — нечего предложить. Видно, что назревает;
 *  почему и кнопки выезжают по нажатию (render/fold.js). */
export function плашкаПоследствий(о, имя) {
  const список = последствияЧеловека(о, имя);
  if (!список.length) return '';
  const пункты = список.map(п => раскрывашка('hud-conseq-item', `<b class="what">${escapeHtml(п.что)}</b>`,
    `<p class="why">Почему: ${escapeHtml(п.почему)}</p>`
      + `<span class="acts"><button type="button" data-hud-conseq="send" data-conseq-text="${escapeHtml(п.ружьё ? п.ружьё + ' (' + п.почему + ')' : п.что + ' (' + п.почему + ')')}"${п.ружьё ? ' data-conseq-kind="gun"' : ''}>Предложить модели</button>`
      + (п.ружьё ? `<button type="button" data-hud-conseq="done" data-conseq-text="${escapeHtml(п.ружьё)}" title="Это уже было в сюжете: модель отметит нить выстрелившей и уберёт её">Уже случилось</button>` : '')
      + `<button type="button" data-hud-conseq="skip">Не надо</button></span>`,
    ` data-conseq-key="${escapeHtml(п.ключ)}"${п.ключи && п.ключи.length > 1 ? ` data-conseq-keys="${escapeHtml(п.ключи.slice(1).join('\n'))}"` : ''}`)).join('');
  return `<div class="hud-conseq" role="status"><div class="hud-conseq-top"><i class="hud-conseq-ico">${МОЛНИЯ}</i><span class="hud-section-title hud-note-eye">Назревает</span>`
    + (список.length > 1 ? `<b class="hud-conseq-n">${список.length}</b>` : '') + `</div><div class="hud-conseq-list">${пункты}</div></div>`;
}

// Нажатия: «предложить» — в разовые подсказки следующего ответа, «не надо» —
// просто запомнить. В обоих случаях больше не показываем.
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !globalThis.__hudConseqBound) {
  globalThis.__hudConseqBound = true;
  document.addEventListener('click', (e) => {
    const кнопка = e.target && e.target.closest ? e.target.closest('[data-hud-conseq]') : null;
    if (!кнопка || !кнопка.closest('.hud-os-card')) return;
    e.preventDefault(); e.stopPropagation();
    const пункт = кнопка.closest('.hud-conseq-item');
    const ключ = пункт && пункт.dataset.conseqKey;
    if (!ключ) return;
    // Окно кастомизации показывает пример или прошлый ход: оттуда в настоящий чат ничего не уходит.
    if (кнопка.closest('.hud-custom-preview-body')) { пункт.querySelector('.why').textContent = 'Это предпросмотр: отсюда модели ничего не отправляется.'; return; }
    if (кнопка.dataset.hudConseq === 'done') {
      // Уже было в сюжете: модель отметит нить выстрелившей и в следующем ходе
      // уберёт; плашка больше не предлагается. Очередь полна — всё равно
      // запоминаем, а модели скажет срок нити (turn-notes.js).
      const после = сообщениеКнопки(кнопка);
      const ушла = добавитьПодсказку('gunDone', кнопка.dataset.conseqText || '', '', Number.isInteger(после) ? после : null);
      for (const к of ключиПункта(пункт)) отметитьПоследствие(к, 'done');
      снятьЗначок(пункт);
      решено(кнопка);
      пункт.className = 'hud-conseq-item is-done';
      пункт.innerHTML = `<small class="done">${ушла ? '✓ Модель отметит нить выстрелившей в следующем ответе и уберёт её.' : '✓ Запомнено: больше не предложу.'}</small>`;
      return;
    }
    if (кнопка.dataset.hudConseq === 'send') {
      const после = сообщениеКнопки(кнопка);
      if (!добавитьПодсказку(кнопка.dataset.conseqKind === 'gun' ? 'gunFire' : 'consequence', кнопка.dataset.conseqText || '', '', Number.isInteger(после) ? после : null)) {
        пункт.querySelector('.why').textContent = 'Очередь подсказок полна (до трёх на ответ) — предложите после следующего ответа.';
        return;
      }
      for (const к of ключиПункта(пункт)) отметитьПоследствие(к, 'sent');
      снятьЗначок(пункт);
      решено(кнопка);
      пункт.className = 'hud-conseq-item is-done';
      пункт.innerHTML = '<small class="done">✓ Уйдёт модели со следующим ответом — один раз. Свайп этого ответа её не получит.</small>';
    } else {
      for (const к of ключиПункта(пункт)) отметитьПоследствие(к, 'skip');
      снятьЗначок(пункт);
      решено(кнопка);
      const плашка = пункт.closest('.hud-conseq');
      пункт.remove();
      if (плашка && !плашка.querySelector('.hud-conseq-item')) плашка.remove();
    }
  }, true);
}
