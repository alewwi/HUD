// hud-manager/render/phone-widget-list.js
//
// Какие виджеты бывают на главном экране телефона и какие стоят сейчас.
// Отдельно от самих виджетов (render/phone-widgets.js): этот список нужен и
// «Настройкам» телефона, а им незачем тянуть погоду, музыку и переписки.

import { settings } from '../settings.js?v=23.90.100-omega.1';
import { омегаверсВкл } from '../omega-chat.js?v=23.90.100-omega.1';

// --- Виды и раскладка --------------------------------------------------------
// [вид, название, приложение, ключ включения приложения]
export const ВИДЖЕТЫ = [
  ['next', 'Дела', 'calendar', 'phoneAppCalendar'],
  ['weather', 'Погода', 'weather', 'phoneAppWeather'],
  ['health', 'Здоровье', 'health', 'phoneAppHealth'],
  ['music', 'Музыка', 'music', 'phoneAppMusic'],
  ['message', 'Сообщение', 'messages', 'phoneAppMessages'],
  ['note', 'Заметка', 'notes', 'phoneAppNotes'],
  ['photo', 'Фото', 'gallery', 'phoneAppGallery'],
  ['wallet', 'Кошелёк', 'wallet', 'phoneAppWallet'],
  // 🐺 Омегаверс: календарь течки или гона владельца, открывает «Здоровье».
  ['heat', 'Течка и гон', 'health', 'phoneAppHealth'],
];
export const МАКС_ВИДЖЕТОВ = 9;
// Как на настоящем телефоне: малый 2×2, широкий 4×2, большой 4×4 клетки.
export const РАЗМЕРЫ = [['s', 'Малый'], ['w', 'Широкий'], ['l', 'Большой']];
export const размерВиджета = (s) => (s === 's' || s === 'l' ? s : 'w');
/** Следующий размер по кругу: малый → широкий → большой → малый. */
export const следующийРазмер = (s) => ({ s: 'w', w: 'l', l: 's' })[размерВиджета(s)];
export const названиеРазмера = (s) => (РАЗМЕРЫ.find(([к]) => к === размерВиджета(s)) || [])[1];
// Прежде на главном экране был один виджет — «дела» во всю ширину. Кто ничего
// не настраивал, видит его же.
const ПО_УМОЛЧАНИЮ = [{ k: 'next', s: 'w' }];
export const ПРЕФИКС = 'w:';
export const idВиджета = (k) => ПРЕФИКС + k;
export const этоВиджет = (id) => typeof id === 'string' && id.startsWith(ПРЕФИКС) && ВИДЖЕТЫ.some(([k]) => ПРЕФИКС + k === id);
export const видВиджета = (id) => (этоВиджет(id) ? id.slice(ПРЕФИКС.length) : '');
export const названиеВиджета = (k) => (ВИДЖЕТЫ.find(([в]) => в === k) || [])[1] || k;

/** Виджеты из настроек: известные виды, без повторов, не больше МАКС_ВИДЖЕТОВ. */
export function виджетыНастроек(v = settings.phoneWidgets) {
  if (!Array.isArray(v)) return ПО_УМОЛЧАНИЮ.map(x => ({ ...x }));
  const out = [];
  for (const з of v) {
    const k = з && typeof з === 'object' ? String(з.k || '') : '';
    if (!ВИДЖЕТЫ.some(([в]) => в === k) || out.some(x => x.k === k)) continue;
    out.push({ k, s: размерВиджета(з.s) });
    if (out.length >= МАКС_ВИДЖЕТОВ) break;
  }
  return out;
}

/** Виджет имеет смысл: его приложение включено (у «Музыки» — и музыка сцены). */
export function виджетДоступен(k, s = settings) {
  const з = ВИДЖЕТЫ.find(([в]) => в === k);
  if (!з) return false;
  if (k === 'photo') return true;
  // Течка — только с омегаверсом; без «Здоровья» виджет есть, но никуда не ведёт.
  if (k === 'heat') return s === settings ? омегаверсВкл() : s.omegaverse === true;
  if (s[з[3]] === false) return false;
  if (k === 'music') return s.enableMusic === true;
  return true;
}
