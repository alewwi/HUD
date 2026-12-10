// Completed and failed Worker jobs must clear their 20 s fallback timer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/') + '/';
const version = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, get length() { return 0; }, key() { return null; } };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const node = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {} });
globalThis.document = { createElement: node, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: node(), body: node(), addEventListener() {}, dispatchEvent() {}, head: node() };
const context = { chat: [], chatMetadata: {}, name1: 'Игрок', name2: 'Персонаж' };
globalThis.SillyTavern = { getContext: () => context };
console.debug = console.warn = () => {};

const nativeSetTimeout = globalThis.setTimeout;
const nativeClearTimeout = globalThis.clearTimeout;
const workerTimers = new Set();
let clearedWorkerTimers = 0;
globalThis.setTimeout = (fn, delay, ...args) => {
  const id = nativeSetTimeout(fn, delay, ...args);
  if (delay === 20000) workerTimers.add(id);
  return id;
};
globalThis.clearTimeout = (id) => {
  if (workerTimers.delete(id)) clearedWorkerTimers++;
  return nativeClearTimeout(id);
};

let instance;
let mode = 'reply';
globalThis.Worker = class {
  constructor() { instance = this; }
  postMessage(message) {
    if (mode === 'throw') throw new Error('synthetic postMessage failure');
    if (mode === 'reply') queueMicrotask(() => this.onmessage({ data: { id: message.id, ответ: message.тексты.map(([key]) => [key, null]) } }));
  }
  terminate() {}
};

const { settings } = await import('file:///' + ROOT + 'settings.js?v=' + version);
settings.carryOver = true;
const carry = await import('file:///' + ROOT + 'render/carryover.js?v=' + version);
const chat = [{ is_user: false, mes: '[HUD]{"cs":[{"N":"X","Tr":"1"}]}[/HUD]', send_date: 'synthetic', swipe_id: 0 }];
await carry.прогретьИсторию(chat);
if (workerTimers.size !== 0 || clearedWorkerTimers !== 1) throw new Error(`worker reply left its timeout alive (${workerTimers.size} pending)`);

mode = 'throw';
const failed = await carry.прогретьИсторию([{ ...chat[0], mes: '[HUD]{"cs":[{"N":"X","Tr":"2"}]}[/HUD]', send_date: 'synthetic-2' }]);
if (workerTimers.size !== 0 || clearedWorkerTimers !== 2 || failed !== 0) throw new Error(`postMessage failure state: ${workerTimers.size} pending, ${clearedWorkerTimers} cleared, ${failed} warmed`);

// Simulate a Worker error with an in-flight request and verify rejection cleanup.
mode = 'hold';
const pending = carry.прогретьИсторию([{ ...chat[0], mes: '[HUD]{"cs":[{"N":"X","Tr":"3"}]}[/HUD]', send_date: 'synthetic-3' }]);
await new Promise(resolve => nativeSetTimeout(resolve, 0));
instance.onerror({ message: 'synthetic worker failure' });
await pending;
if (workerTimers.size !== 0 || clearedWorkerTimers !== 3) throw new Error(`Worker error left its timeout alive (${workerTimers.size} pending)`);
globalThis.setTimeout = nativeSetTimeout;
globalThis.clearTimeout = nativeClearTimeout;
console.log('проверок: 3, провалов: 0');

