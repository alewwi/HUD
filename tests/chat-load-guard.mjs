// Чат, который ещё загружается или не загрузился, нельзя сохранить пустым (chat-load-guard.js).
import { gzipSync } from 'node:zlib';
import fs from 'node:fs';
console.warn = () => {};
const Г = await import('../chat-load-guard.js?v=' + JSON.parse(fs.readFileSync(new URL('../manifest.json', import.meta.url), 'utf8')).version);
let проб = 0, провалов = 0;
const проверить = (что, ок, подр = '') => { проб++; if (!ок) провалов++; console.log(ок ? '✓' : '✗', что, ок ? '' : подр); };
const чат = (n) => ({ avatar_url: 'a.png', file_name: 'Чат ' + n });
const запись = (n, chat, ещё = {}) => ({ method: 'POST', body: JSON.stringify({ ...чат(n), chat, ...ещё }) });
const стоп = (о) => Г.остановитьСохранение('/api/chats/save', о);
const читать = (n, отправить) => Г.следитьЗаЧтением('/api/chats/get', { body: JSON.stringify({ ch_name: 'x', ...чат(n) }) }, отправить);
const пусто = [{ chat_metadata: {} }], приветствие = [{ chat_metadata: {} }, { mes: 'Привет' }], целый = [{ chat_metadata: { integrity: 'id' } }, { mes: 'Привет' }];

проверить('ничего не читается — не вмешиваемся', await стоп(запись(1, пусто)) === null);
let отдать; const ждём = читать(1, () => new Promise(r => { отдать = r; }));
await Promise.resolve();
проверить('читается: пустое сохранение остановлено', (await стоп(запись(1, пусто)))?.status === 200);
const сж = gzipSync(запись(1, пусто).body);
проверить('сжатое — тоже', (await стоп({ method: 'POST', headers: { 'Content-Encoding': 'gzip' }, body: new Uint8Array(сж) }))?.status === 200);
проверить('другой чат сохраняется', await стоп(запись(2, пусто)) === null);
проверить('с номером чата — решает Таверна', await стоп(запись(1, [целый[0]])) === null);
проверить('с сообщениями — сохраняется', await стоп(запись(1, приветствие)) === null);
отдать(new Response('[]')); await ждём;
проверить('ответ пришёл, чат ещё разбирается: пустое остановлено', (await стоп(запись(1, пусто)))?.status === 200);
проверить('открытый чат сохраняется', await стоп(запись(1, целый)) === null);

await читать(3, async () => new Response('', { status: 500 }));
проверить('не прочитался: приветствие поверх чата не пишем', (await стоп(запись(3, приветствие)))?.status === 503);
проверить('OVERWRITE игрока — его воля', await стоп(запись(3, приветствие, { force: true })) === null);
await читать(3, async () => new Response('[]'));
проверить('прочитался — снова сохраняется', await стоп(запись(3, приветствие)) === null);
let упал = false; await читать(4, async () => { throw new Error('сеть'); }).catch(() => { упал = true; });
проверить('сеть пропала: ошибка дошла до Таверны, запись остановлена', упал && (await стоп(запись(4, приветствие)))?.status === 503);
проверить('чужие запросы не наши', Г.следитьЗаЧтением('/api/settings/get', { body: '{}' }, () => 1) === null && await Г.остановитьСохранение('/api/settings/save', запись(4, пусто)) === null);
console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
