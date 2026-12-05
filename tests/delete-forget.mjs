// hud-manager/tests/delete-forget.mjs
//
// Удалённое игроком HUD забывает: и в архиве, и в днях сюжета. Удаление из
// середины чата (не только с конца) — ход больше не встаёт в архив из
// летописи. Вычищенные Очисткой чата HUD (сообщение осталось) и ходы ветки с
// общей летописью — на месте: удаление помнит только чат, где удаляли.
// Без модели: node tests/delete-forget.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => { let t = ''; return { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, set textContent(x) { t = String(x); }, get innerHTML() { return t; }, set innerHTML(x) { t = String(x); }, get value() { return t; }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, getAttribute: () => null, appendChild() {}, append() {}, addEventListener() {}, remove() {} }; };
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null };
let контекст = { chat: [], chatMetadata: {}, name1: 'Вера', name2: 'Глеб' };
globalThis.SillyTavern = { getContext: () => контекст };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, String(подробно).slice(0, 400)); } else console.log('✓', что); };

const H = await модуль('history-analyzer.js');
const CH = await модуль('chronicle.js');
const CS = await модуль('chronicle-store.js');

const Т = (м) => `2026-11-05T10:${String(м).padStart(2, '0')}:00.000Z`;
const выжимка = (t, место, тайна) => CH.выжимкаHUD({ scene: { 'Дата': '05.11.2024', 'Время': t }, user: { 'Место': место }, characters: [], memory: { secrets: [{ fact: тайна, status: 'hidden' }] } });
const hud = (t, место, тайна) => 'Ответ.\n[HUD]' + JSON.stringify({ sc: { T: t, Dt: '05.11.2024' }, us: { L: место }, me: { sec: [{ f: тайна }] } }) + '[/HUD]';
const игрок = (м) => ({ is_user: true, send_date: Т(м), mes: '…' });
const ответ = (м, t, место, тайна, вычищен = false) => ({ is_user: false, send_date: Т(м), mes: вычищен ? 'HUD вычищен' : hud(t, место, тайна) });

// Летопись в «файле» — одна на integrity, как у Таверны.
const файлы = new Map();
globalThis.fetch = async (url, init) => {
  if (init && init.method === 'POST') {
    const т = JSON.parse(init.body);
    if (т.name && т.data) файлы.set(т.name, JSON.parse(Buffer.from(т.data, 'base64').toString('utf8')));
    return { ok: true, json: async () => ({}) };
  }
  const имя = String(url).replace('/user/files/', '');
  return файлы.has(имя) ? { ok: true, json: async () => файлы.get(имя) } : { ok: false, status: 404, json: async () => null };
};

// Чат: пять ходов, первые два вычищены Очисткой (HUD только в летописи).
const чатОсновной = () => [
  ответ(0, '09:00', 'Холл', 'первая', true), игрок(1),
  ответ(2, '09:30', 'Двор', 'вторая', true), игрок(3),
  ответ(4, '10:00', 'Сад', 'третья'), игрок(5),
  ответ(6, '10:30', 'Беседка', 'удалённая из середины'), игрок(7),
  ответ(8, '11:00', 'Терраса', 'пятая'),
];
{
  const мета = {};
  CH.дописатьЛетопись(мета, new Map([[Т(0), выжимка('09:00', 'Холл', 'первая')], [Т(2), выжимка('09:30', 'Двор', 'вторая')]]), []);
  файлы.set('hud-chronicle-del-mid.json', мета[CH.КЛЮЧ_ЛЕТОПИСИ]);
  const чат = чатОсновной();
  контекст = { chat: чат, chatMetadata: { integrity: 'del-mid' }, chatId: 'основной', name1: 'Вера', name2: 'Глеб' };
  await CS.пополнитьЛетопись();
  CS.запомнитьЧат();
  проверить('летопись: все пять ходов записаны', (await CS.летописьЧата()).size === 5);
  // Игрок удалил из середины один ответ (кнопка удаления у сообщения), реплики
  // остались. Без пометки он вставал в архив из летописи: между двумя
  // репликами игрока его не принять за прежний свайп.
  чат.splice(6, 1);
  CS.отметитьУдалённые(); await CS.срезатьХвостЛетописи();
  const о = await H.analyzeChat(0, чат.length - 1);
  const тайны = о.secrets.map(s => s.fact);
  проверить('архив: удалённый из середины ход не вернулся из летописи', !тайны.includes('удалённая из середины'), тайны.join(' | '));
  проверить('архив: вычищенные Очисткой ходы на месте', тайны.includes('первая') && тайны.includes('вторая') && тайны.includes('пятая'), тайны.join(' | '));
  проверить('удалённое записано в метаданные этого чата', (контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ] || []).includes(Т(6)), JSON.stringify(контекст.chatMetadata));
  // Летопись этот ход хранит: в ветке, где он остался, он нужен.
  проверить('летопись не потеряла ход для веток', (await CS.летописьЧата()).has(Т(6)));
  // Повторное удаление без перемен ничего не добавляет.
  CS.отметитьУдалённые(); await CS.срезатьХвостЛетописи();
  проверить('повтор: список удалённых без дублей', контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ].length === 1);
}

// Ветка того же чата (общий integrity): ход, удалённый в основном, у неё есть.
{
  const чат = чатОсновной();
  чат[6] = ответ(6, '10:30', 'Беседка', 'удалённая из середины', true); // в ветке его HUD вычищен
  контекст = { chat: чат, chatMetadata: { integrity: 'del-mid' }, chatId: 'ветка', name1: 'Вера', name2: 'Глеб' };
  const о = await H.analyzeChat(0, чат.length - 1);
  проверить('ветка: ход, удалённый в другом чате, у неё в архиве', о.secrets.some(s => s.fact === 'удалённая из середины'), о.secrets.map(s => s.fact).join(' | '));
}

// Свайп: варианты ответа записаны, в архив идёт только выбранный.
{
  файлы.clear();
  const чат = [ответ(0, '09:00', 'Холл', 'первая'), игрок(1), { ...ответ(5, '09:30', 'Двор', 'выбранный свайп'), swipe_id: 1, swipes: ['a', 'b'], swipe_info: [{ send_date: Т(3) }, { send_date: Т(5) }] }];
  контекст = { chat: чат, chatMetadata: { integrity: 'del-sw' }, chatId: 'свайпы', name1: 'Вера', name2: 'Глеб' };
  // Прежний свайп был записан, пока его показывали.
  await CS.дописатьВЛетопись(new Map([[Т(3), выжимка('09:30', 'Пруд', 'прежний свайп')]]));
  await CS.пополнитьЛетопись();
  CS.запомнитьЧат();
  let о = await H.analyzeChat(0, чат.length - 1);
  проверить('свайп: в архиве только выбранный вариант', о.secrets.some(s => s.fact === 'выбранный свайп') && !о.secrets.some(s => s.fact === 'прежний свайп'), о.secrets.map(s => s.fact).join(' | '));
  // Игрок удалил выбранный свайп — показан прежний.
  Object.assign(чат[2], { swipe_id: 0, swipes: ['a'], swipe_info: [{ send_date: Т(3) }], send_date: Т(3), mes: hud('09:30', 'Пруд', 'прежний свайп') });
  CS.отметитьУдалённые(); await CS.срезатьХвостЛетописи();
  о = await H.analyzeChat(0, чат.length - 1);
  проверить('удалённый свайп: в архиве его нет, есть оставшийся', !о.secrets.some(s => s.fact === 'выбранный свайп') && о.secrets.some(s => s.fact === 'прежний свайп'), о.secrets.map(s => s.fact).join(' | '));
}

// Порядок Таверны: MESSAGE_SWIPE_DELETED приходит, когда swipes/swipe_info уже
// без варианта и swipe_id новый, а send_date, mes и extra — ещё удалённого
// показанного. Варианты A, B, C; показан B, его удалили, потом листнули на A.
{
  файлы.clear();
  const B = { ...ответ(5, '09:40', 'Сад', 'вариант B'), swipe_id: 1, swipes: ['A', 'B', 'C'], swipe_info: [{ send_date: Т(3) }, { send_date: Т(5) }, { send_date: Т(7) }] };
  const чат = [ответ(0, '09:00', 'Холл', 'первая'), игрок(1), B];
  контекст = { chat: чат, chatMetadata: { integrity: 'del-sw-order' }, chatId: 'порядок', name1: 'Вера', name2: 'Глеб' };
  await CS.дописатьВЛетопись(new Map([[Т(3), выжимка('09:40', 'Пруд', 'вариант A')], [Т(7), выжимка('09:40', 'Мост', 'вариант C')]]));
  await CS.пополнитьЛетопись();
  CS.запомнитьЧат();
  B.swipes.splice(1, 1); B.swipe_info.splice(1, 1); B.swipe_id = 1; // как deleteSwipe до события
  CS.отметитьУдалённые();
  проверить('свайп по порядку Таверны: удалённый показанный записан сразу', (контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ] || []).includes(Т(5)), JSON.stringify(контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ]));
  Object.assign(B, { swipe_id: 0, send_date: Т(3), mes: hud('09:40', 'Пруд', 'вариант A') }); // листнули на A
  CS.запомнитьЧат(); await CS.срезатьХвостЛетописи();
  const о = await H.analyzeChat(0, чат.length - 1);
  проверить('свайп по порядку Таверны: удалённый B не вернулся в архив', !о.secrets.some(s => s.fact === 'вариант B') && о.secrets.some(s => s.fact === 'вариант A'), о.secrets.map(s => s.fact).join(' | '));
}

// /delname: ответы вырезаны без события удаления, чат перечитан — пропавшие
// замечаем на следующем событии. Пустой чат посреди перечитывания и чат, где
// не уцелело ни одного прежнего ответа, удалением не считаем.
{
  const чат = чатОсновной();
  контекст = { chat: чат, chatMetadata: { integrity: 'del-name' }, chatId: 'имя', name1: 'Вера', name2: 'Глеб' };
  CS.отметитьУдалённые(контекст, true);
  контекст.chat = [];
  CS.отметитьУдалённые(контекст, true);
  проверить('/delname: пустой чат при перечитывании — ничего не помечено', !(контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ] || []).length);
  контекст.chat = чат.filter((m, i) => i !== 6).map(m => ({ ...m }));
  CS.отметитьУдалённые(контекст, true);
  проверить('/delname: пропавший ответ помечен', (контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ] || []).includes(Т(6)), JSON.stringify(контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ]));
  контекст.chat = [игрок(1), ответ(99, '11:00', 'Дом', 'другой чат')];
  CS.отметитьУдалённые(контекст, true);
  проверить('/delname: совсем другой чат под тем же именем — не удаление', контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ].length === 1);
}

// Ход без даты отправки («#5») по номеру не узнать: удаление его не трогает.
{
  файлы.clear();
  const чат = [{ is_user: false, mes: hud('09:00', 'Холл', 'без даты') }, игрок(1), ответ(2, '09:30', 'Двор', 'вторая')];
  контекст = { chat: чат, chatMetadata: { integrity: 'del-nodate' }, chatId: 'без дат', name1: 'Вера', name2: 'Глеб' };
  await CS.пополнитьЛетопись();
  CS.запомнитьЧат();
  чат.splice(1, 1);
  CS.отметитьУдалённые(); await CS.срезатьХвостЛетописи();
  проверить('ход без даты: номерной ключ не записан удалённым', !(контекст.chatMetadata[CS.КЛЮЧ_УДАЛЁННЫХ] || []).some(к => к.startsWith('#')));
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
