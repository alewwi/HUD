// Записи HUD в данных чата посреди ответа ждут его конца (chat-save.js): каждая
// такая запись переписывает файл чата целиком, на десятки мегабайт.
import строго from 'node:assert/strict';
let всего = 0;
const assert = { equal: (...а) => { всего++; строго.equal(...а); } };

const слушатели = {}, наДокументе = {};
globalThis.document = { addEventListener: (т, ф) => { (наДокументе[т] ||= []).push(ф); }, querySelector: () => null };
let записей = 0, чат = 'а';
const ctx = () => ({ groupId: null, characterId: 1, chatId: чат, chat: [{}], saveMetadataDebounced: () => { записей++; } });
globalThis.SillyTavern = { getContext: ctx };
const таймеры = [];
globalThis.setTimeout = (ф, мс) => { таймеры.push({ ф, мс }); return таймеры.length; };
globalThis.clearTimeout = (н) => { if (н && таймеры[н - 1]) таймеры[н - 1].ф = () => {}; };
const прогнать = (мс) => { for (const т of таймеры.splice(0)) if (т.мс <= мс) т.ф(); else таймеры.push(т); };
let часы = 1e12; Date.now = () => часы;

const ВЕРСИЯ = JSON.parse((await import('node:fs')).readFileSync(new URL('../manifest.json', import.meta.url), 'utf8')).version;
const { сохранитьМету, следитьЗаОтветом } = await import('../chat-save.js?v=' + ВЕРСИЯ);

сохранитьМету(ctx());
assert.equal(записей, 1, 'до подключения к странице — сразу');

let идёт = false;
следитьЗаОтветом(() => идёт, { on: (и, ф) => { (слушатели[и] ||= []).push(ф); } }, { MESSAGE_RECEIVED: 'rcv', GENERATION_STOPPED: 'stop', GENERATION_ENDED: 'end' });
const событие = (и) => (слушатели[и] || []).forEach(ф => ф());

сохранитьМету(ctx());
assert.equal(записей, 2, 'ответа нет — сразу');

идёт = true;
for (let i = 0; i < 7; i++) сохранитьМету(ctx());
assert.equal(записей, 2, 'посреди ответа не пишем');
идёт = false; событие('rcv'); событие('end'); прогнать(1200);
assert.equal(записей, 3, 'после ответа — одна запись на всё');
прогнать(1e9);
assert.equal(записей, 3, 'и больше ни одной');

событие('rcv'); прогнать(1200);
assert.equal(записей, 3, 'нечего писать — не пишем');

идёт = true; наДокументе.click.forEach(ф => ф({ target: { closest: () => null } }));
сохранитьМету(ctx());
assert.equal(записей, 4, 'нажал игрок — сразу, даже посреди ответа');
часы += 5000; наДокументе.click.forEach(ф => ф({ target: { closest: () => ({}) } }));
сохранитьМету(ctx());
assert.equal(записей, 4, '«Отправить» — не нажатие в HUD');
прогнать(1e9);
assert.equal(записей, 5, 'конец ответа не пришёл — запись всё равно уходит');

сохранитьМету(ctx()); чат = 'б'; идёт = false; событие('stop'); прогнать(1200);
assert.equal(записей, 5, 'чат сменили — чужую запись в новый не пишем');

чат = 'а'; идёт = true; часы += 5000; сохранитьМету(ctx());
наДокументе.click.forEach(ф => ф({ isTrusted: false, target: { closest: () => null } })); сохранитьМету(ctx());
assert.equal(записей, 5, 'нажатие программой — не игрок');
document.visibilityState = 'hidden'; наДокументе.visibilitychange.forEach(ф => ф());
assert.equal(записей, 6, 'страницу спрятали — ждать нельзя');
событие('rcv'); прогнать(1200);
assert.equal(записей, 6, 'и второй раз не пишем');
console.log(`проверок: ${всего}, провалов: 0`);
