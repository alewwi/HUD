// Повторный показ свежего хода с обвалом не должен менять метаданные.
// Без модели: node tests/trust-collapse-idempotent.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const node = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, getAttribute: () => null, appendChild() {}, append() {}, addEventListener() {}, remove() {} });
globalThis.document = { createElement: node, querySelector: () => null, querySelectorAll: () => [], documentElement: node(), getElementById: () => null };
let saves = 0;
const context = { chat: [], chatMetadata: {}, name1: 'Лиза', name2: 'Игнат', saveMetadata() { saves++; }, saveMetadataDebounced() { saves++; } };
globalThis.SillyTavern = { getContext: () => context };
for (const key of ['info', 'debug', 'warn']) console[key] = () => {};
const load = (file) => import('file:///' + path.join(ROOT, file).replace(/\\/g, '/') + '?v=' + version);
const { settings } = await load('settings.js');
Object.assign(settings, { trustLocks: true, trustPermit: 'ask', trustPace: false, trustFlow: false, trustColdStart: false, trustMode: 'card' });
const trust = await load('render/trust-stages.js');
context.chat = Array.from({ length: 7 }, (_, i) => ({ is_user: false, mes: 'synthetic turn ' + i, send_date: 'synthetic-' + i, swipe_id: 0 }));
for (const [i, value] of [[0, 65], [2, 65], [4, 65], [6, 5]]) trust.применитьСтупени('Игнат', `Лиза: ${value}`, i, { последний: true });
const pair = context.chatMetadata.tavernosHudTrust.пары[0];
const assert = (condition, message) => { if (!condition) throw new Error(message); };
assert(pair?.обвал?.i === 6, 'synthetic drop should create a collapse record');
const savedAtCollapse = saves;
const ceilingAtCollapse = pair.потолок;
for (let i = 0; i < 5; i++) trust.применитьСтупени('Игнат', 'Лиза: 5', 6, { последний: true });
assert(saves === savedAtCollapse, `same unchanged turn requested ${saves - savedAtCollapse} extra metadata saves`);
assert(pair.обвал?.i === 6 && pair.потолок === ceilingAtCollapse, 'same turn should preserve the collapsed ceiling');

// Editing Tr on the same swipe must restore/recalculate the old ceiling.
trust.применитьСтупени('Игнат', 'Лиза: 65', 6, { последний: true });
assert(!pair.обвал && pair.потолок >= 60, 'edited collapse turn should remove the obsolete collapse');

// A new swipe at the same message index recalculates the collapse once, then
// becomes stable under subsequent renders.
trust.применитьСтупени('Игнат', 'Лиза: 5', 6, { последний: true });
context.chat[6].swipe_id = 1;
trust.применитьСтупени('Игнат', 'Лиза: 5', 6, { последний: true });
assert(pair.обвал?.от?.свайп === 1, 'new swipe should own the refreshed collapse record');
const savedAtSwipe = saves;
trust.применитьСтупени('Игнат', 'Лиза: 5', 6, { последний: true });
assert(saves === savedAtSwipe, 'new swipe should be idempotent after recalculation');
console.log('проверок: 6, провалов: 0');

