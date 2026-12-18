// hud-manager/assistant-lore-fine.js
//
// Тонкие настройки записи лорбука: где она встаёт в запросе, порядок, дополнительные
// ключи, шанс. Имена и числа — как у World Info Таверны; поля, которых здесь нет, и то,
// чего не меняли, остаются в записи нетронутыми.

import { settings } from './settings.js?v=23.90.100-species.1';
import { т } from './i18n.js?v=23.90.100-species.1';

// Число Таверны, слово для модели, подпись.
export const МЕСТА = [
  [0, 'before_char', 'до карточки персонажа'], [1, 'after_char', 'после карточки персонажа'],
  [5, 'before_examples', 'до примеров диалога'], [6, 'after_examples', 'после примеров диалога'],
  [2, 'before_note', 'до заметок автора'], [3, 'after_note', 'после заметок автора'],
  [4, 'depth', 'среди сообщений, на глубине'], [7, 'outlet', 'там, где стоит макрос outlet'],
];
export const НА_ГЛУБИНЕ = 4, МАКРОСОМ = 7;
export const РОЛИ = [[0, 'system', 'системное сообщение'], [1, 'user', 'от игрока'], [2, 'assistant', 'от персонажа']];
export const ЛОГИКА = [[0, 'any', 'хотя бы один из них'], [3, 'all', 'все сразу'], [2, 'none', 'ни одного из них'], [1, 'not_all', 'не все сразу']];
export const ПРЕДЕЛЫ = { глубина: [0, 1000], порядок: [0, 100000], шанс: [0, 100] };

/** 'ask' — модель меняет их по просьбе, 'auto' — подбирает сама, 'off' — их нет. */
export const режимТонкостей = () => (['auto', 'off'].includes(settings.assistantLoreFine) ? settings.assistantLoreFine : 'ask');

const изСписка = (список, v, запас) => (список.some(x => x[0] === v) ? v : запас);
export function вПределах(что, v) {
  const n = Math.round(Number(v)), [мин, макс] = ПРЕДЕЛЫ[что];
  return v === '' || v === null || v === undefined || !Number.isFinite(n) ? null : Math.max(мин, Math.min(макс, n));
}
/** Имя для {{outlet::имя}}: без скобок и двоеточий, иначе макрос не разберётся. */
export const имяМакроса = (s) => String(s ?? '').replace(/^\s*\{*\s*outlet\s*::/i, '').replace(/[{}:\n]/g, ' ').replace(/\s+/g, ' ').trim();
export const макрос = (имя) => `{{outlet::${имя}}}`;

/** Тонкие настройки записи World Info. */
export function тонкости(e) {
  const ещё = e.selective && Array.isArray(e.keysecondary) ? e.keysecondary.map(String).filter(Boolean) : [];
  // Таверна бросает кубик, только если useProbability включён; нет поля — тоже 100%.
  return {
    место: изСписка(МЕСТА, e.position, 0), глубина: вПределах('глубина', e.depth) ?? 4, роль: изСписка(РОЛИ, e.role, 0),
    порядок: вПределах('порядок', e.order) ?? 100, шанс: !e.useProbability ? 100 : вПределах('шанс', e.probability) ?? 100,
    ещё, логика: изСписка(ЛОГИКА, e.selectiveLogic, 0), макрос: String(e.outletName || '').trim(),
  };
}
/** Какими запись создаёт HUD. */
export const ОБЫЧНЫЕ = Object.freeze({ место: 1, глубина: 4, роль: 0, порядок: 100, шанс: 100, ещё: [], логика: 0, макрос: '' });
const то = (а, б) => JSON.stringify(а) === JSON.stringify(б);
export const одинаковы = (а, б) => Object.keys(ОБЫЧНЫЕ).every(к => то(а[к], б[к]));

const ПОЛЯ = { место: ['position'], глубина: ['depth'], роль: ['role'], порядок: ['order'], шанс: ['probability', 'useProbability'], ещё: ['keysecondary', 'selective'], логика: ['selectiveLogic'], макрос: ['outletName'] };
/** Вписать в запись только то, что меняется. */
export function вписатьТонкости(e, в) {
  const было = тонкости(e);
  for (const [к, [поле, флаг]] of Object.entries(ПОЛЯ)) {
    if (то(было[к], в[к])) continue;
    e[поле] = Array.isArray(в[к]) ? [...в[к]] : в[к];
    if (флаг) e[флаг] = true;
  }
  // У записи HUD роли нет вовсе, а на глубине её ждёт редактор Таверны.
  if (в.место === НА_ГЛУБИНЕ && !Number.isInteger(e.role)) e.role = в.роль;
}
/** Поля записи как есть — чтобы откат вернул их до знака. */
export function снимок(e) {
  const out = {};
  for (const п of Object.values(ПОЛЯ).flat()) if (п in e) out[п] = JSON.parse(JSON.stringify(e[п]));
  return out;
}
export function вернутьСнимок(e, с) {
  for (const п of Object.values(ПОЛЯ).flat()) if (п in с) e[п] = с[п]; else delete e[п];
}
/** То же — в исходнике лорбука, встроенного в карточку: [путь, значение]. */
export const дляИсходника = (e) => [
  ['insertion_order', e.order], ['position', e.position === 0 ? 'before_char' : 'after_char'], ['secondary_keys', e.keysecondary], ['selective', e.selective], ['selectiveLogic', e.selectiveLogic],
  ['extensions.position', e.position], ['extensions.depth', e.depth], ['extensions.role', e.role], ['extensions.probability', e.probability], ['extensions.useProbability', e.useProbability], ['extensions.outlet_name', e.outletName],
].filter(([, v]) => v !== undefined);

/* --- Слова модели ------------------------------------------------------------------------- */

const слово = (список, v) => { const с = String(v ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_'); return список.find(x => x[1] === с)?.[0]; };
/** Атрибуты тега → что меняется. Чего модель не назвала или назвала не так, того нет. */
export function изАтрибутов(a, ключи) {
  const out = {};
  const взять = (к, v) => { if (v !== undefined && v !== null) out[к] = v; };
  взять('место', слово(МЕСТА, a.place ?? a.position));
  взять('роль', слово(РОЛИ, a.role));
  взять('логика', слово(ЛОГИКА, a.logic));
  взять('глубина', вПределах('глубина', a.depth));
  взять('порядок', вПределах('порядок', a.order));
  взять('шанс', вПределах('шанс', String(a.chance ?? '').replace('%', '').trim()));
  if (a.second_keys !== undefined) out.ещё = ключи(a.second_keys);
  if (a.outlet !== undefined) out.макрос = имяМакроса(a.outlet);
  // Глубина и имя макроса сами говорят, куда.
  if (out.место === undefined) { if (out.макрос) out.место = МАКРОСОМ; else if (out.глубина !== undefined) out.место = НА_ГЛУБИНЕ; }
  return out;
}
const атр = (s) => String(s || '').replace(/[<>"&\n]/g, ' ').trim();
/** Обратно: чем запись отличается от самой простой — атрибутами. */
export function атрибуты(в) {
  const а = [['place', в.место ? МЕСТА.find(x => x[0] === в.место)[1] : ''],
    ['depth', в.место === НА_ГЛУБИНЕ ? в.глубина : ''], ['role', в.место === НА_ГЛУБИНЕ && в.роль ? РОЛИ.find(x => x[0] === в.роль)[1] : ''], ['outlet', в.место === МАКРОСОМ ? в.макрос : ''],
    ['order', в.порядок !== 100 ? в.порядок : ''], ['second_keys', в.ещё.join(', ')], ['logic', в.ещё.length && в.логика ? ЛОГИКА.find(x => x[0] === в.логика)[1] : ''], ['chance', в.шанс !== 100 ? в.шанс : '']];
  return а.filter(([, v]) => v !== '').map(([к, v]) => ` ${к}="${атр(String(v))}"`).join('');
}
// Без самих фигурных скобок: в запросе Таверна раскрыла бы макрос в пустоту.
export const правилоТонкостей = () => (режимТонкостей() === 'off' ? '' : `- Fine settings: extra attributes of the same tag in "add" and "edit". ${режимТонкостей() === 'auto' ? 'Choose them yourself when the entry clearly needs it; otherwise leave them out.' : 'Use them only when the player asks about them in words; otherwise leave them all out.'} place — where the entry stands in the request: ${МЕСТА.map(x => x[1]).join(', ')}. With place="depth": depth="4" (messages from the end, 0 — the very end, the strongest) and role="system|user|assistant". With place="outlet": outlet="name" — the text appears where the player puts the macro outlet::name in double curly braces. order="100" — higher stands closer to the end. chance="100" — percent. second_keys="word, word" with logic="any|all|none|not_all" — besides a key, these words must also be there (or be absent). In <entry> a missing one means place="before_char", order="100", chance="100"; a new entry gets place="after_char".\n`);

/* --- Словами для игрока ------------------------------------------------------------------- */

const подпись = (список, v) => т(список.find(x => x[0] === v)?.[2] || '');
/** [[имя, значение]] — для карточки. */
export function словами(в) {
  return [
    ['Место в запросе', в.место === НА_ГЛУБИНЕ ? `${подпись(МЕСТА, 4)} ${в.глубина}, ${подпись(РОЛИ, в.роль)}` : в.место === МАКРОСОМ && в.макрос ? макрос(в.макрос) : подпись(МЕСТА, в.место)],
    ['Порядок в запросе', String(в.порядок)],
    ['Дополнительные ключи', в.ещё.length ? `${подпись(ЛОГИКА, в.логика)}: ${в.ещё.join(', ')}` : ''],
    ['Шанс сработать', `${в.шанс}%`],
  ];
}
/** Что изменилось: [[имя, было, стало]]. */
export function разницаСловами(было, стало) {
  const а = словами(было);
  const out = словами(стало).map(([имя, v], i) => [имя, а[i][1], v]).filter(([, x, y]) => x !== y);
  // Глубину, роль, макрос и логику запись получит, даже если место или ключи их сейчас не включают:
  // карточка показывает всё, что будет записано.
  const пока = (s) => `${s} ${т('(пока не действует)')}`;
  if (стало.место !== НА_ГЛУБИНЕ) {
    if (было.глубина !== стало.глубина) out.push(['На какой глубине', String(было.глубина), пока(String(стало.глубина))]);
    if (было.роль !== стало.роль) out.push(['От чьего имени', подпись(РОЛИ, было.роль), пока(подпись(РОЛИ, стало.роль))]);
  }
  if (было.макрос !== стало.макрос && !(стало.место === МАКРОСОМ && стало.макрос)) out.push(['Имя макроса', было.макрос ? макрос(было.макрос) : '', стало.макрос ? пока(макрос(стало.макрос)) : '—']);
  if (было.логика !== стало.логика && !стало.ещё.length) out.push(['Кроме обычного ключа, должно встретиться', подпись(ЛОГИКА, было.логика), пока(подпись(ЛОГИКА, стало.логика))]);
  return out;
}
