// Заметки, галерея и поиск в телефоне — сначала новые, ниже старые.
import assert from 'node:assert/strict';
import { сначалаНовые } from '../render/msg-feed.js';
import { buildGalleryApp, buildNotesApp } from '../render/phone-extra.js';
import { buildSearchApp } from '../render/phone-apps.js';

let n = 0;
const ok = (name, fn) => { fn(); n++; };
const t = x => x.t;
const ids = arr => arr.map(x => x.id).join(',');

ok('без времени — порядок склейки перевёрнут', () => {
  assert.equal(ids(сначалаНовые([{ id: 'a' }, { id: 'b' }, { id: 'c' }], t, '')), 'c,b,a');
});
ok('часы одного дня', () => {
  assert.equal(ids(сначалаНовые([{ id: 'a', t: '21:00' }, { id: 'b', t: '09:15' }, { id: 'c', t: '14:30' }], t, '16.01.2025')), 'a,c,b');
});
ok('вчера и дата ниже сегодняшних часов', () => {
  const список = [{ id: 'old', t: '12.01, 23:00' }, { id: 'today', t: '08:00' }, { id: 'yest', t: 'Вчера, 22:30' }, { id: 'yest2', t: 'Позавчера, 10:00' }];
  assert.equal(ids(сначалаНовые(список, t, '16.01.2025')), 'today,yest,yest2,old');
});
ok('без даты сцены — опора на самую позднюю дату', () => {
  const список = [{ id: 'd1', t: '10.03 12:00' }, { id: 'y', t: 'Вчера, 09:00' }, { id: 'd2', t: '12.03 08:00' }, { id: 'now', t: '07:00' }];
  // «Вчера» = 11.03, голые часы = 12.03.
  assert.equal(ids(сначалаНовые(список, t, '')), 'd2,now,y,d1');
});
ok('записи без времени держат своё гнездо', () => {
  const список = [{ id: 'a', t: '10:00' }, { id: 'x' }, { id: 'b', t: '12:00' }];
  // Перевёрнуто: b, x, a — время у b и a уже по убыванию; x на месте.
  assert.equal(ids(сначалаНовые(список, t, '16.01.2025')), 'b,x,a');
  const список2 = [{ id: 'b', t: '12:00' }, { id: 'x' }, { id: 'a', t: '10:00' }];
  assert.equal(ids(сначалаНовые(список2, t, '16.01.2025')), 'b,x,a');
});
ok('мусор на входе', () => {
  assert.deepEqual(сначалаНовые(null, t, ''), []);
  assert.equal(ids(сначалаНовые([{ id: 'a', t: 'утром' }, { id: 'b', t: '' }], t, '')), 'b,a');
});
ok('исходный массив не меняется', () => {
  const список = [{ id: 'a', t: '09:00' }, { id: 'b', t: '10:00' }];
  сначалаНовые(список, t, '');
  assert.equal(ids(список), 'a,b');
});

const порядок = (html, re) => [...html.matchAll(re)].map(m => m[1].replace(/[​-‍⁠]/g, ''));
ok('галерея: свежий снимок первым', () => {
  const html = buildGalleryApp([{ title: 'Старое', time: 'Вчера, 20:00' }, { title: 'Новое', time: '11:00' }, { title: 'Среднее', time: '09:00' }], '16.01.2025');
  assert.deepEqual(порядок(html, /<summary title="([^"]+)"/g), ['Новое', 'Среднее', 'Старое']);
});
// Склейка ходов отдаёт списки уже от свежих к старым (carryover.js → новыеСверху).
ok('заметки: свежая первой', () => {
  const html = buildNotesApp([{ title: 'Третья', text: 'z' }, { title: 'Вторая', text: 'y' }, { title: 'Первая', text: 'x' }], '');
  assert.deepEqual(порядок(html, /<b>([^<]+)<\/b><small>/g), ['Третья', 'Вторая', 'Первая']);
});
ok('заметки: время главнее места в списке', () => {
  const html = buildNotesApp([{ title: 'Вчерашняя', text: 'x', time: 'Вчера, 20:00' }, { title: 'Сегодняшняя', text: 'y', time: '11:00' }], '16.01.2025');
  assert.deepEqual(порядок(html, /<b>([^<]+)<\/b><small>/g), ['Сегодняшняя', 'Вчерашняя']);
});
ok('поиск: последний запрос сверху и подсвечен', () => {
  const html = buildSearchApp(['третий', 'второй', 'первый']);
  assert.deepEqual(порядок(html, /hud-ps-q" data-i18n-skip>([^<]+)</g), ['третий', 'второй', 'первый']);
  assert.match(html, /hud-ps-row is-last"><span class="hud-ps-clock">[^]*?>третий</);
});

console.log(`
проверок: ${n}, провалов: 0`);
