// tests/tools/perf-bench/bench.mjs
//
// Стенд производительности HUD: отдельная Таверна на своём порту и своём
// каталоге данных, синтетический длинный чат (make-chat.mjs), headless Edge
// по CDP, профили «ПК» и «телефон» (375 px, касания, CPU ×4).
//
//   node tests/tools/perf-bench/bench.mjs [--label base] [--hud <папка HUD>]
//        [--profiles pc,phone] [--runs 3] [--turns 150] [--port 8031]
//        [--root <каталог данных>] [--compare <прошлый.json>] [--keep]
//
// Что меряется (каждый прогон — новая загрузка страницы):
//   open    — открытие чата: до карточки последнего хода и до тишины в ленте;
//   tabs    — клики по вкладкам последней карточки;
//   expand  — раскрыть и свернуть старую карточку;
//   scroll  — прокрутка ленты колесом вверх;
//   stream  — настоящий стрим ответа через мок-провайдера (без генерации):
//             сборка запроса, кадры во время стрима, сборка карточки после;
//   more    — «показать ещё» до 260 сообщений (режим производительности) и
//             прокрутка по ним;
//   custom  — окно «Кастомизация»: первое и повторное открытие, смена вида
//             блока, «Пример», буква в поиске (только по --scenarios custom);
//   drag    — там же: тянем цвет и ползунок, жмём темы (только по --scenarios drag).
// Числа: длинные кадры (long-animation-frame: сумма блокировки, худший кадр,
// виновники по скриптам), разрывы между кадрами rAF, Performance.getMetrics
// (пересчёт стилей, раскладка, скрипт), узлы DOM и куча JS.
//
// Ничего чужого стенд не трогает: каталог данных — во временной папке, HUD
// копируется туда целиком (без .git и tests), порт свой. Runtime.enable и
// Network.enable на странице Таверны не зовём: после них evaluate замолкает
// (см. заметки о замерах открытия чата).

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { собратьЧат, ответХода } from './make-chat.mjs';

const ЗДЕСЬ = path.dirname(fileURLToPath(import.meta.url));
const HUD_ПО_УМОЛЧАНИЮ = path.resolve(ЗДЕСЬ, '../../..');
const ST_ПО_УМОЛЧАНИЮ = path.resolve(HUD_ПО_УМОЛЧАНИЮ, '../../../..');

// --- Аргументы -----------------------------------------------------------------
const арг = (() => {
  const a = process.argv.slice(2), o = {};
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) continue;
    const k = a[i].slice(2);
    o[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true;
  }
  return o;
})();
const МЕТКА = String(арг.label || 'run');
const HUD = path.resolve(String(арг.hud || HUD_ПО_УМОЛЧАНИЮ));
const ST = path.resolve(String(арг.st || ST_ПО_УМОЛЧАНИЮ));
const ПОРТ = Number(арг.port || 8031);
const ПОРТ_МОКА = ПОРТ + 1;
const ПОРТ_CDP = ПОРТ + 2;
const ПРОГОНОВ = Number(арг.runs || 3);
const ХОДОВ = Number(арг.turns || 150);
const ПРОФИЛИ = String(арг.profiles || 'pc,phone').split(',').filter(Boolean);
const СЦЕНАРИИ = String(арг.scenarios || 'open,tabs,expand,scroll,stream,more').split(',').filter(Boolean);
const КОРЕНЬ = path.resolve(String(арг.root || path.join(os.tmpdir(), 'hud-perf-bench')));
const ДАННЫЕ = path.join(КОРЕНЬ, 'data');
const ИТОГИ = path.resolve(String(арг.out || path.join(КОРЕНЬ, 'results')));
const EDGE = String(арг.edge || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');

const ПРОФИЛЬ = {
  pc: { w: 1400, h: 900, dpr: 1, mobile: false, cpu: 1 },
  phone: { w: 375, h: 812, dpr: 2, mobile: true, cpu: 4,
    ua: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' },
};

const ПРОФИЛЬ_CPU = !!арг.cpu;
// --trace tabs,expand — трасса сценария со статистикой селекторов: какие
// правила CSS съедают пересчёт стилей и что его запускает.
const СЛЕД = String(арг.trace || '').split(',').filter(Boolean);
async function начатьСлед(cdp) {
  await cdp.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { recordMode: 'recordAsMuchAsPossible', includedCategories: ['devtools.timeline', 'blink', 'disabled-by-default-blink.debug', 'disabled-by-default-devtools.timeline.invalidationTracking'] } });
}
async function закончитьСлед(cdp) {
  const готово = new Promise(r => { const f = (m) => { if (m.method === 'Tracing.tracingComplete') { cdp.слушатели = cdp.слушатели.filter(x => x !== f); r(m.params.stream); } }; cdp.слушатели.push(f); });
  await cdp.send('Tracing.end');
  const поток = await готово;
  let текст = '';
  for (;;) { const ч = await cdp.send('IO.read', { handle: поток, size: 1 << 20 }); текст += ч.base64Encoded ? Buffer.from(ч.data, 'base64').toString('utf8') : ч.data; if (ч.eof) break; }
  await cdp.send('IO.close', { handle: поток });
  const j = JSON.parse(текст);
  return Array.isArray(j) ? j : (j.traceEvents || []);
}
function разобратьСлед(события) {
  const сел = {}; let recalc = 0, элементов = 0, большой = 0;
  const инв = {};
  // Время по видам работы (вложенные события считаются дважды — для ориентира).
  const виды = {};
  for (const e of события) {
    if (e.ph === 'X' && e.dur && /devtools\.timeline/.test(e.cat || '')) { const v = виды[e.name] || (виды[e.name] = { ms: 0, n: 0 }); v.ms += e.dur / 1000; v.n++; }
    if (e.name === 'UpdateLayoutTree' && e.ph === 'X') { recalc += (e.dur || 0); const n = (e.args && (e.args.elementCount ?? (e.args.endData && e.args.endData.elementCount))) || 0; элементов += n; if (n > большой) большой = n; }
    const st = e.args && e.args.selector_stats && e.args.selector_stats.selector_timings;
    if (st) for (const t of st) { const v = сел[t.selector] || (сел[t.selector] = { us: 0, attempts: 0, matches: 0 }); v.us += t['elapsed (us)'] || 0; v.attempts += t.match_attempts || 0; v.matches += t.match_count || 0; }
    if (/InvalidationTracking/.test(e.name) && e.args && e.args.data) {
      const d = e.args.data;
      const k = e.name.replace('InvalidationTracking', '') + ' · ' + (d.reason || '') + ' ' + (d.changedClass ? '.' + d.changedClass : '') + (d.changedAttribute ? '[' + d.changedAttribute + ']' : '') + (d.changedPseudo ? ':' + d.changedPseudo : '') + (d.selectors ? ' ← ' + d.selectors.map(x => x.selector || x).slice(0, 2).join(' | ') : '');
      инв[k] = (инв[k] || 0) + 1;
    }
  }
  return {
    recalcMs: Math.round(recalc / 1000), элементов, большойПересчёт: большой,
    виды: Object.entries(виды).sort((a, b) => b[1].ms - a[1].ms).slice(0, 20).map(([k, v]) => [Math.round(v.ms), v.n, k]),
    селекторы: Object.entries(сел).sort((a, b) => b[1].us - a[1].us).slice(0, 80).map(([s, v]) => ({ ms: +(v.us / 1000).toFixed(1), attempts: v.attempts, matches: v.matches, s: s.length > 240 ? s.slice(0, 240) + '…' : s })),
    инвалидации: Object.entries(инв).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, n]) => ({ n, k: k.length > 300 ? k.slice(0, 300) + '…' : k })),
  };
}
// Самые тяжёлые функции профиля: собственное время и полное (с вызванными),
// полное — только для своих файлов (HUD), иначе наверху одни обёртки.
function вершиныПрофиля(p) {
  const узлы = new Map(p.nodes.map(n => [n.id, n]));
  const родитель = new Map(); for (const n of p.nodes) for (const c of n.children || []) родитель.set(c, n.id);
  const сам = new Map(); const dt = p.timeDeltas || [];
  (p.samples || []).forEach((id, i) => сам.set(id, (сам.get(id) || 0) + (dt[i] || 0)));
  const имя = (n) => { const cf = n.callFrame; return (cf.functionName || '(anon)') + ' ' + (cf.url || '').split('/').pop().split('?')[0] + ':' + (cf.lineNumber + 1); };
  const собств = {}, полное = {};
  for (const [id, t] of сам) {
    const n = узлы.get(id); if (!n) continue;
    const k = имя(n); собств[k] = (собств[k] || 0) + t;
    const видели = new Set(); let cur = id;
    while (cur != null) { const u = узлы.get(cur); const kk = имя(u); if (!видели.has(kk) && /\.js:/.test(kk) && (u.callFrame.url || '').includes('/extensions/HUD/')) { видели.add(kk); полное[kk] = (полное[kk] || 0) + t; } cur = родитель.get(cur); }
  }
  const топ = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [Math.round(v / 1000), k]);
  return { self: топ(собств, 15), hudTotal: топ(полное, 20) };
}
const пауза = (мс) => new Promise(r => setTimeout(r, мс));
const лог = (...x) => console.log('[bench]', ...x);

// --- Каталог данных и Таверна ----------------------------------------------------
function скопироватьHUD() {
  const куда = path.join(ДАННЫЕ, 'default-user', 'extensions', 'HUD');
  if (path.resolve(куда) === HUD) throw new Error('HUD-источник совпадает с копией');
  fs.rmSync(куда, { recursive: true, force: true });
  fs.cpSync(HUD, куда, {
    recursive: true,
    filter: (src) => { const r = path.relative(HUD, src).split(path.sep)[0]; return !['.git', 'tests', 'docs', 'node_modules'].includes(r); },
  });
}

function путьЧата() { return path.join(ДАННЫЕ, 'default-user', 'chats', 'default_Seraphina', 'perf-bench.jsonl'); }
let текстЧата = '';
// Перед каждым прогоном — одинаковое состояние: чат заново, файлы HUD
// (летопись, разгрузка) удалены, иначе второй прогон шёл бы по готовому.
function записатьЧат() {
  fs.mkdirSync(path.dirname(путьЧата()), { recursive: true });
  // BENCH_LOOK — файл с видом чата (tavernOS_hud_look): цвета и оформление чужого чата без его текста.
  let текст = текстЧата;
  if (process.env.BENCH_LOOK) {
    const [шапка, ...прочее] = текст.split(String.fromCharCode(10));
    const ш = JSON.parse(шапка);
    ш.chat_metadata.tavernOS_hud_look = JSON.parse(fs.readFileSync(process.env.BENCH_LOOK, "utf8"));
    текст = [JSON.stringify(ш), ...прочее].join(String.fromCharCode(10));
  }
  fs.writeFileSync(путьЧата(), текст);
  const файлы = path.join(ДАННЫЕ, 'default-user', 'user', 'files');
  if (fs.existsSync(файлы)) for (const f of fs.readdirSync(файлы)) if (/^hud-/.test(f)) fs.rmSync(path.join(файлы, f), { force: true });
}
// Родной чат Серафины: с него начинается каждый прогон.
function роднойЧат() {
  const п = path.dirname(путьЧата());
  const f = fs.readdirSync(п).find(x => x.endsWith('.jsonl') && x !== 'perf-bench.jsonl');
  return f ? f.replace(/\.jsonl$/, '') : '';
}

async function ждатьHTTP(url, мс = 60000) {
  const до = Date.now() + мс;
  while (Date.now() < до) {
    const ok = await new Promise(r => { const q = http.get(url, (res) => { res.resume(); r(res.statusCode < 500); }); q.on('error', () => r(false)); q.setTimeout(2000, () => { q.destroy(); r(false); }); });
    if (ok) return true;
    await пауза(500);
  }
  throw new Error('не дождались ' + url);
}

function запуститьТаверну() {
  fs.mkdirSync(КОРЕНЬ, { recursive: true });
  const выход = fs.openSync(path.join(КОРЕНЬ, 'server.log'), 'w');
  const p = spawn(process.execPath, ['server.js', '--port', String(ПОРТ), '--dataRoot', ДАННЫЕ, '--browserLaunchEnabled', 'false', '--listen', 'false'], { cwd: ST, stdio: ['ignore', выход, выход] });
  return p;
}

// Первый запуск на пустом каталоге: Таверна раскладывает default-user. Потом
// правим её настройки: без окна приветствия и с потоковым ответом.
function поправитьНастройки() {
  const ф = path.join(ДАННЫЕ, 'default-user', 'settings.json');
  if (!fs.existsSync(ф)) return false;
  const s = JSON.parse(fs.readFileSync(ф, 'utf8'));
  s.firstRun = false;
  s.power_user = s.power_user || {};
  s.power_user.chat_truncation = 100;
  s.oai_settings = s.oai_settings || {};
  Object.assign(s.oai_settings, { chat_completion_source: 'custom', custom_url: `http://127.0.0.1:${ПОРТ_МОКА}/v1`, custom_model: 'bench', stream_openai: true });
  s.main_api = 'openai';
  fs.writeFileSync(ф, JSON.stringify(s, null, 4));
  return true;
}

// --- Мок модели ----------------------------------------------------------------
// Отвечает потоком SSE: проза + полный HUD, ~6 с. Время прихода запроса и его
// размер — для замера сборки запроса.
const мок = { запросы: [], ход: ХОДОВ, длительность: 6000 };
function запуститьМок() {
  const srv = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url.endsWith('/models')) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ object: 'list', data: [{ id: 'bench', object: 'model' }] })); return; }
    if (!req.url.endsWith('/chat/completions')) { res.statusCode = 404; res.end(); return; }
    const пришёл = Date.now();
    let тело = '';
    req.on('data', (c) => { тело += c; });
    req.on('end', async () => {
      let j = {}; try { j = JSON.parse(тело); } catch (_) {}
      const запись = { пришёл, байт: тело.length, поток: !!j.stream, начало: 0, конец: 0 };
      мок.запросы.push(запись);
      const текст = ответХода(мок.ход++);
      if (!j.stream) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ id: 'x', object: 'chat.completion', choices: [{ index: 0, message: { role: 'assistant', content: текст }, finish_reason: 'stop' }] }));
        запись.начало = запись.конец = Date.now();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      const кусков = 150, размер = Math.ceil(текст.length / кусков), шаг = мок.длительность / кусков;
      запись.начало = Date.now();
      for (let i = 0; i < текст.length; i += размер) {
        if (res.destroyed) break;
        res.write('data: ' + JSON.stringify({ id: 'x', object: 'chat.completion.chunk', choices: [{ index: 0, delta: { content: текст.slice(i, i + размер) } }] }) + '\n\n');
        await пауза(шаг);
      }
      res.write('data: ' + JSON.stringify({ id: 'x', object: 'chat.completion.chunk', choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] }) + '\n\n');
      res.end('data: [DONE]\n\n');
      запись.конец = Date.now();
    });
  });
  srv.listen(ПОРТ_МОКА, '127.0.0.1');
  return srv;
}

// --- CDP ------------------------------------------------------------------------
class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.ждут = new Map(); this.слушатели = []; ws.onmessage = (e) => this.приём(JSON.parse(e.data)); }
  static async подключить(url) { const ws = new WebSocket(url); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); return new CDP(ws); }
  приём(m) {
    if (m.id && this.ждут.has(m.id)) { const { r, j } = this.ждут.get(m.id); this.ждут.delete(m.id); m.error ? j(new Error(m.error.message)) : r(m.result); return; }
    for (const f of this.слушатели) f(m);
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((r, j) => { this.ждут.set(id, { r, j }); setTimeout(() => { if (this.ждут.has(id)) { this.ждут.delete(id); j(new Error('CDP timeout ' + method)); } }, Number(process.env.BENCH_CDP_TIMEOUT) || 180000); });
  }
}

class Страница {
  constructor(cdp, sessionId) { this.cdp = cdp; this.s = sessionId; }
  send(m, p) { return this.cdp.send(m, p, this.s); }
  async eval(expr, ждать = true) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: ждать, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async метрики(сборка = false) {
    if (сборка) await this.send('HeapProfiler.collectGarbage').catch(() => {});
    const { metrics } = await this.send('Performance.getMetrics');
    return Object.fromEntries(metrics.map(m => [m.name, m.value]));
  }
}

function запуститьEdge(профиль) {
  const папка = path.join(КОРЕНЬ, 'edge-' + профиль + '-' + Date.now());
  fs.mkdirSync(папка, { recursive: true });
  const п = ПРОФИЛЬ[профиль];
  return { процесс: spawn(EDGE, ['--headless=new', `--remote-debugging-port=${ПОРТ_CDP}`, `--user-data-dir=${папка}`, `--window-size=${п.w},${п.h}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' }), папка };
}

async function версияCDP() {
  for (let i = 0; i < 60; i++) {
    const v = await new Promise(r => { const q = http.get(`http://127.0.0.1:${ПОРТ_CDP}/json/version`, (res) => { let t = ''; res.on('data', c => t += c); res.on('end', () => { try { r(JSON.parse(t)); } catch (_) { r(null); } }); }); q.on('error', () => r(null)); });
    if (v) return v;
    await пауза(500);
  }
  throw new Error('Edge не открыл CDP');
}

// --- Запись в странице ---------------------------------------------------------------
// Ставится до любых скриптов страницы: длинные кадры с виновниками, разрывы
// кадров rAF по запросу, отметка последней правки в ленте.
const ЗАПИСЬ = `(() => {
  const B = window.__bench = { loaf: [], gaps: null, lastChatMut: 0, cardIns: [] };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) B.loaf.push({
      t: e.startTime, d: e.duration, b: e.blockingDuration, sl: e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0,
      s: (e.scripts || []).map(s => ({ k: ((s.sourceURL || '').split('/').pop().split('?')[0] || '?') + ':' + (s.sourceFunctionName || s.invoker || '?'), d: s.duration, f: s.forcedStyleAndLayoutDuration || 0 })) }); })
      .observe({ type: 'long-animation-frame', buffered: true });
  } catch (_) {}
  B.startFrames = () => { B.gaps = []; let prev = performance.now(); B.run = true; const tick = (t) => { if (!B.run) return; B.gaps.push(t - prev); prev = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  B.stopFrames = () => { B.run = false; return B.gaps || []; };
  B.frames2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  const watch = () => { const c = document.getElementById('chat'); if (!c) return setTimeout(watch, 50); new MutationObserver((recs) => { B.lastChatMut = performance.now(); for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && (n.matches('.hud-os-card') || n.querySelector('.hud-os-card'))) { B.cardIns.push(Math.round(performance.now())); break; } }).observe(c, { childList: true, subtree: true, characterData: true, attributes: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();`;

// Сводка длинных кадров за окно [t0, t1] (время страницы).
const СВОДКА_КАДРОВ = `(t0, t1) => {
  const L = window.__bench.loaf.filter(e => e.t + e.d >= t0 && e.t <= t1);
  const виновники = {};
  for (const e of L) for (const s of e.s) { const v = виновники[s.k] || (виновники[s.k] = { d: 0, f: 0, n: 0 }); v.d += s.d; v.f += s.f; v.n++; }
  const топ = Object.entries(виновники).sort((a, b) => b[1].d - a[1].d).slice(0, 8).map(([k, v]) => ({ k, d: Math.round(v.d), f: Math.round(v.f), n: v.n }));
  return { n: L.length, block: Math.round(L.reduce((s, e) => s + e.b, 0)), max: Math.round(L.reduce((m, e) => Math.max(m, e.d), 0)), styleLayout: Math.round(L.reduce((s, e) => s + e.sl, 0)), топ };
}`;

function статКадров(g) {
  if (!g || !g.length) return { frames: 0 };
  const s = [...g].sort((a, b) => a - b), q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return { frames: g.length, p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: Math.round(s[s.length - 1]), jank50: g.filter(x => x > 50).length, jank100: g.filter(x => x > 100).length };
}

function разницаМетрик(a, b) {
  const д = (k, мн = 1000) => Math.round(((b[k] || 0) - (a[k] || 0)) * мн);
  return { recalcMs: д('RecalcStyleDuration'), layoutMs: д('LayoutDuration'), scriptMs: д('ScriptDuration'), taskMs: д('TaskDuration'), recalcN: д('RecalcStyleCount', 1), layoutN: д('LayoutCount', 1) };
}

// --- Сценарии -------------------------------------------------------------------------
async function открытьТаверну(стр) {
  await стр.send('Page.navigate', { url: `http://127.0.0.1:${ПОРТ}/` });
  // Готовность: контекст, персонажи, стили HUD.
  for (let i = 0; i < 240; i++) {
    await пауза(500);
    let ok = false;
    try { ok = await стр.eval(`(() => { const c = window.SillyTavern?.getContext?.(); return !!(c && c.characters && c.characters.length && document.querySelector('link[data-hud-css]') && document.getElementById('chat')); })()`); } catch (_) {}
    if (ok) break;
    if (i === 239) throw new Error('Таверна не загрузилась');
  }
  // Окна приветствия и «что нового» — закрыть, если всплыли.
  await стр.eval(`(() => { document.querySelectorAll('dialog[open] .popup-button-cancel, dialog[open] .popup-button-ok, .hud-whats-new-close').forEach(b => b.click()); })()`);
  await пауза(1500);
  // Сначала открываем Серафину (её короткий чат), чтобы замер открытия
  // большого чата не включал выбор персонажа.
  await стр.eval(`(async () => { const c = SillyTavern.getContext(); const i = c.characters.findIndex(x => x.name === 'Seraphina'); await c.selectCharacterById(i); })()`);
  await пауза(2000);
  // Таверна помнит последний чат персонажа: если это уже наш большой чат,
  // переходим на родной, чтобы замер открытия начинался с маленького.
  const родной = роднойЧат();
  if (родной) await стр.eval(`(async () => { const c = SillyTavern.getContext(); if (c.getCurrentChatId() !== ${JSON.stringify(родной)}) await c.openCharacterChat(${JSON.stringify(родной)}); })()`);
  await пауза(2000);
}

async function ждатьТишины(стр, t0, { тишина = 1500, потолок = 120000 } = {}) {
  const до = Date.now() + потолок;
  let карточка = 0;
  while (Date.now() < до) {
    await пауза(250);
    const r = await стр.eval(`(() => { const B = window.__bench; const m = [...document.querySelectorAll('#chat .mes[is_user="false"]')].pop(); return { now: performance.now(), last: B.lastChatMut, card: !!(m && m.querySelector('.hud-os-card')) }; })()`);
    if (r.card && !карточка) карточка = r.now - t0;
    if (r.card && r.now - r.last > тишина) return { lastCardMs: Math.round(карточка), idleMs: Math.round(r.last - t0) };
  }
  return { lastCardMs: Math.round(карточка), idleMs: -1, timeout: true };
}

async function сценарийOpen(стр) {
  const m0 = await стр.метрики();
  const t0 = await стр.eval(`performance.now()`);
  await стр.eval(`(async () => { await SillyTavern.getContext().openCharacterChat('perf-bench'); })()`);
  const т = await ждатьТишины(стр, t0);
  await пауза(2500); // облегчение старых карточек и прочие отложенные пачки
  // Облегчение — таймер 1,5 с плюс свободная минута (до 2 с): на телефоне
  // его легко не дождаться, и тогда вкладки дальше меряются по полному чату.
  for (let i = 0; i < 24; i++) {
    const ждут = await стр.eval(`[...document.querySelectorAll('#chat .hud-os-card.hud-historical')].filter(c => !c.__hudLight).length`);
    if (!ждут) break;
    await пауза(250);
  }
  const t1 = await стр.eval(`performance.now()`);
  const m1 = await стр.метрики();
  const mGC = await стр.метрики(true);
  const dom = await стр.eval(`(() => ({ mes: document.querySelectorAll('#chat .mes').length, cards: document.querySelectorAll('#chat .hud-os-card').length, light: [...document.querySelectorAll('#chat .hud-os-card')].filter(c => c.__hudLight).length, evicted: document.querySelectorAll('#chat .hud-evicted').length, chatNodes: document.getElementById('chat').getElementsByTagName('*').length }))()`);
  const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${t0}, ${t1})`);
  return { ...т, ...разницаМетрик(m0, m1), nodes: mGC.Nodes, heapMB: +(mGC.JSHeapUsedSize / 1048576).toFixed(1), dom, loaf };
}

async function сценарийTabs(стр) {
  const m0 = await стр.метрики();
  const r = await стр.eval(`(async () => {
    const B = window.__bench;
    const card = [...document.querySelectorAll('#chat .hud-os-card:not(.hud-historical)')].pop();
    if (!card) return { err: 'нет карточки' };
    const t = card.querySelector(':scope > .hud-toggle-input'); if (t && !t.checked) { t.click(); await B.frames2(); }
    const tabs = [...card.querySelectorAll('.hud-tab')].filter(x => x.offsetParent).slice(0, 10);
    const t0 = performance.now(); const клики = [];
    for (const tab of tabs) { const a = performance.now(); tab.click(); await B.frames2(); клики.push(Math.round(performance.now() - a)); await new Promise(r => setTimeout(r, 250)); }
    if (tabs[0]) { tabs[0].click(); await B.frames2(); }
    return { t0, t1: performance.now(), клики };
  })()`);
  if (r.err) return r;
  await пауза(600);
  const m1 = await стр.метрики();
  const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${r.t0}, ${r.t1 + 600})`);
  const к = [...r.клики].sort((a, b) => a - b);
  return { tabs: к.length, clickMedian: к[Math.floor(к.length / 2)] || 0, clickMax: к[к.length - 1] || 0, ...разницаМетрик(m0, m1), loaf };
}

async function сценарийExpand(стр) {
  const m0 = await стр.метрики();
  const r = await стр.eval(`(async () => {
    const B = window.__bench;
    const cards = [...document.querySelectorAll('#chat .hud-os-card.hud-historical')];
    const card = cards[cards.length - 5] || cards[0];
    if (!card) return { err: 'нет старой карточки' };
    card.scrollIntoView({ block: 'start' }); await B.frames2(); await new Promise(r => setTimeout(r, 400));
    const t = card.querySelector(':scope > .hud-toggle-input');
    if (!t) return { err: 'нет свёртки' };
    const mes = card.closest('.mes');
    const t0 = performance.now();
    // Как человек: касание полосы заголовка (label свёртки), а не сам флажок.
    const ярлык = card.querySelector('label[for="' + t.id + '"]') || t;
    const a = performance.now(); ярлык.click(); await B.frames2(); const открыть = performance.now() - a;
    await new Promise(r => setTimeout(r, 900));
    // Старая карточка собрана только шапкой: раскрытие пересобирает её целиком,
    // и прежний узел уходит из документа — берём новый из того же сообщения.
    const card2 = (mes && mes.querySelector('.hud-os-card')) || card;
    const tabs = [...card2.querySelectorAll('.hud-tab')].filter(x => x.offsetParent).slice(1, 4); const клики = [];
    for (const tab of tabs) { const b = performance.now(); tab.click(); await B.frames2(); клики.push(Math.round(performance.now() - b)); await new Promise(r => setTimeout(r, 200)); }
    const t2 = card2.querySelector(':scope > .hud-toggle-input') || t;
    const ярлык2 = card2.querySelector('label[for="' + t2.id + '"]') || t2;
    const c = performance.now(); ярлык2.click(); await B.frames2(); const закрыть = performance.now() - c;
    return { t0, t1: performance.now(), открыть: Math.round(открыть), закрыть: Math.round(закрыть), клики, диаг: { новая: card2 !== card, вкладок: card2.querySelectorAll('.hud-tab').length, видимых: tabs.length, раскрыта: !!(card2.querySelector(':scope > .hud-toggle-input') || {}).checked, отложена: card2.hasAttribute('data-hud-deferred'), блок: (mes && mes.__hudBlock || '').length, полная: !!(mes && mes.__hudFull), подключена: card.isConnected, mesid: mes && mes.getAttribute('mesid'), всегоКарточек: document.querySelectorAll('#chat .hud-os-card').length, отложенных: document.querySelectorAll('#chat .hud-os-card[data-hud-deferred]').length } };
  })()`);
  if (r.err) return r;
  await пауза(600);
  const m1 = await стр.метрики();
  const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${r.t0}, ${r.t1 + 600})`);
  return { openMs: r.открыть, closeMs: r.закрыть, tabClicks: r.клики, diag: r.диаг, ...разницаМетрик(m0, m1), loaf };
}

async function прокрутить(стр, профиль, шагов = 40) {
  const п = ПРОФИЛЬ[профиль];
  await стр.eval(`(() => { const c = document.getElementById('chat'); c.scrollTop = c.scrollHeight; })()`);
  await пауза(800);
  const m0 = await стр.метрики();
  const t0 = await стр.eval(`(window.__bench.startFrames(), performance.now())`);
  const x = Math.round(п.w / 2), y = Math.round(п.h / 2);
  for (let i = 0; i < шагов; i++) {
    await стр.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: п.mobile ? -320 : -420 });
    await пауза(50);
  }
  await пауза(1000);
  const gaps = await стр.eval(`window.__bench.stopFrames()`);
  const t1 = await стр.eval(`performance.now()`);
  const m1 = await стр.метрики();
  const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${t0}, ${t1})`);
  const сдвиг = await стр.eval(`document.getElementById('chat').scrollHeight - document.getElementById('chat').scrollTop`);
  return { ...статКадров(gaps), scrolledPx: Math.round(сдвиг), ...разницаМетрик(m0, m1), loaf };
}

async function сценарийStream(стр) {
  // Подключение к моку: настройки уже в settings.json, остаётся «Подключить».
  const подкл = await стр.eval(`(async () => {
    const $ = window.jQuery;
    if ($('#main_api').val() !== 'openai') $('#main_api').val('openai').trigger('change');
    if ($('#chat_completion_source').val() !== 'custom') $('#chat_completion_source').val('custom').trigger('change');
    $('#custom_api_url_text').val('http://127.0.0.1:${ПОРТ_МОКА}/v1').trigger('input');
    $('#custom_model_id').val('bench').trigger('input');
    if (!$('#stream_toggle').prop('checked')) $('#stream_toggle').prop('checked', true).trigger('input').trigger('change');
    $('#api_button_openai').trigger('click');
    for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 250)); if (SillyTavern.getContext().onlineStatus && SillyTavern.getContext().onlineStatus !== 'no_connection') return SillyTavern.getContext().onlineStatus; }
    return 'no_connection';
  })()`);
  if (подкл === 'no_connection') return { err: 'нет подключения к моку' };
  await стр.eval(`(() => { const c = document.getElementById('chat'); c.scrollTop = c.scrollHeight; })()`);
  await пауза(800);
  const перед = мок.запросы.length;
  const m0 = await стр.метрики();
  const старт = await стр.eval(`(() => { const B = window.__bench; const n = document.querySelectorAll('#chat .mes').length; document.getElementById('send_textarea').value = 'Продолжай.'; B.startFrames(); const t = performance.now(); const d = Date.now(); document.getElementById('send_but').click(); return { t, d, n }; })()`);
  // Ждём запроса и конца потока.
  const до = Date.now() + 90000;
  while (Date.now() < до && !(мок.запросы.length > перед && мок.запросы[мок.запросы.length - 1].конец)) await пауза(100);
  const з = мок.запросы[мок.запросы.length - 1];
  if (!з || мок.запросы.length === перед) { await стр.eval(`window.__bench.stopFrames()`); return { err: 'запрос не пришёл' }; }
  const tКонца = старт.t + (з.конец - старт.d);
  // Карточка нового ответа.
  let карточка = -1;
  for (let i = 0; i < 200; i++) {
    await пауза(100);
    const ок = await стр.eval(`(() => { const m = [...document.querySelectorAll('#chat .mes')]; const last = m[m.length - 1]; return m.length > ${старт.n} && last.getAttribute('is_user') === 'false' && !!last.querySelector('.hud-os-card') && !document.querySelector('#send_but.displayNone, .mes_stop:not([style*="none"])'); })()`);
    if (ок) { карточка = Math.round((await стр.eval(`performance.now()`)) - tКонца); break; }
  }
  const тиш = await ждатьТишины(стр, tКонца, { тишина: 1200, потолок: 30000 });
  const gaps = await стр.eval(`window.__bench.stopFrames()`);
  const t1 = await стр.eval(`performance.now()`);
  const m1 = await стр.метрики();
  const tНачалаПотока = старт.t + (з.начало - старт.d);
  // Кадры только на время потока: от первого куска до последнего.
  const потокКадры = await стр.eval(`(() => { const g = window.__bench.gaps; let acc = ${старт.t}; const out = []; for (const x of g) { acc += x; if (acc >= ${tНачалаПотока} && acc <= ${tКонца}) out.push(x); } return out; })()`);
  const loafЗапрос = await стр.eval(`(${СВОДКА_КАДРОВ})(${старт.t}, ${старт.t + (з.пришёл - старт.d)})`);
  const loafПоток = await стр.eval(`(${СВОДКА_КАДРОВ})(${tНачалаПотока}, ${tКонца})`);
  const loafПосле = await стр.eval(`(${СВОДКА_КАДРОВ})(${tКонца}, ${t1})`);
  return { promptBuildMs: з.пришёл - старт.d, promptKB: Math.round(з.байт / 1024), stream: статКадров(потокКадры), cardAfterEndMs: карточка, idleAfterEndMs: тиш.idleMs, ...разницаМетрик(m0, m1), loafPrompt: loafЗапрос, loafStream: loafПоток, loafAfter: loafПосле, allFrames: статКадров(gaps) };
}

async function сценарийMore(стр, профиль) {
  const m0 = await стр.метрики();
  const t0 = await стр.eval(`performance.now()`);
  const n = await стр.eval(`(async () => {
    for (let i = 0; i < 10; i++) {
      if (document.querySelectorAll('#chat .mes').length >= 260) break;
      const b = document.getElementById('show_more_messages'); if (!b) break;
      b.click(); await new Promise(r => setTimeout(r, 1500));
    }
    return document.querySelectorAll('#chat .mes').length;
  })()`);
  const т = await ждатьТишины(стр, t0, { тишина: 1500, потолок: 60000 });
  const m1 = await стр.метрики();
  const mGC = await стр.метрики(true);
  const t1 = await стр.eval(`performance.now()`);
  const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${t0}, ${t1})`);
  const dom = await стр.eval(`(() => ({ perfMode: document.getElementById('chat').classList.contains('hud-performance-mode'), cards: document.querySelectorAll('#chat .hud-os-card').length, evicted: document.querySelectorAll('#chat .hud-evicted').length, chatNodes: document.getElementById('chat').getElementsByTagName('*').length }))()`);
  const скролл = await прокрутить(стр, профиль, 60);
  return { mes: n, loadMs: т.idleMs, ...разницаМетрик(m0, m1), nodes: mGC.Nodes, heapMB: +(mGC.JSHeapUsedSize / 1048576).toFixed(1), dom, loaf, scroll: скролл };
}

// Окно «Кастомизация» (customize.js): первое открытие (с загрузкой модулей),
// закрытие, повторное, смена вида блока, «Пример», буква в поиске.
// Готово = в окне есть панель и карточка просмотра и прошли два кадра.
async function сценарийCustom(стр) {
  const чат = await стр.eval(`SillyTavern.getContext().getCurrentChatId()`);
  // Чат с HUD и его фоновая доработка (облегчение старых карточек) — до замера,
  // иначе на телефоне окно меряется вперемешку с разбором ленты.
  if (чат !== 'perf-bench') await сценарийOpen(стр);
  await пауза(4000);
  const m0 = await стр.метрики();
  const r = await стр.eval(`(async () => {
    const B = window.__bench;
    const пауза = (мс) => new Promise(r => setTimeout(r, мс));
    const готово = async (проверка, потолок = 60000) => { const до = performance.now() + потолок; while (performance.now() < до) { if (проверка()) { await B.frames2(); return true; } await new Promise(r => setTimeout(r, 10)); } return false; };
    const окноОткрыто = () => { const о = document.getElementById('hud-custom-modal'); return !!(о && о.classList.contains('is-open') && о.querySelector('.hud-custom-preview-body .hud-os-card') && о.querySelector('.hud-theme-panel').children.length); };
    const ресурсыДо = performance.getEntriesByType('resource').length;
    const итог = {};
    // 1. Первое открытие.
    let a = performance.now();
    document.dispatchEvent(new Event('hud:customize'));
    итог.ok1 = await готово(окноОткрыто);
    итог.open1 = Math.round(performance.now() - a);
    итог.t0 = a;
    const рес = performance.getEntriesByType('resource').slice(ресурсыДо);
    итог.files = рес.length; итог.filesKB = Math.round(рес.reduce((s, e) => s + (e.decodedBodySize || 0), 0) / 1024);
    итог.filesMs = Math.round(рес.reduce((m, e) => Math.max(m, e.responseEnd), 0) - a);
    await пауза(1500);
    const о = document.getElementById('hud-custom-modal');
    итог.panelNodes = о.querySelector('.hud-custom-settings').getElementsByTagName('*').length;
    итог.previewNodes = о.querySelector('.hud-custom-preview-body').getElementsByTagName('*').length;
    итог.t1 = performance.now();
    // 2. Закрытие и повторное открытие (модули уже в памяти).
    a = performance.now(); о.querySelector('.hud-custom-close').click(); await B.frames2(); итог.close = Math.round(performance.now() - a);
    await пауза(800);
    итог.t2 = performance.now();
    a = performance.now(); document.dispatchEvent(new Event('hud:customize'));
    итог.ok2 = await готово(окноОткрыто); итог.open2 = Math.round(performance.now() - a);
    await пауза(1200);
    итог.t3 = performance.now();
    // 3. Смена вида блока: первый список видов, который пересобирает карточку.
    const список = [...о.querySelectorAll('select.hud-custom-rerender, .hud-custom-rerender select')].find(s => s.options.length > 1);
    if (список) {
      const было = список.value, иное = [...список.options].find(x => x.value !== было).value;
      const снять = () => о.querySelector('.hud-custom-preview-body .hud-os-card:not(.hud-swap-old)');
      const старая = снять();
      a = performance.now(); список.value = иное; список.dispatchEvent(new Event('input', { bubbles: true })); список.dispatchEvent(new Event('change', { bubbles: true }));
      await готово(() => снять() !== старая); итог.view = Math.round(performance.now() - a); итог.viewKey = список.dataset.key || '';
      await пауза(700);
      список.value = было; список.dispatchEvent(new Event('input', { bubbles: true })); список.dispatchEvent(new Event('change', { bubbles: true }));
      await пауза(700);
    }
    итог.t4 = performance.now();
    // 4. «Пример» туда и обратно.
    const кн = о.querySelector('.hud-custom-sample');
    if (кн) { a = performance.now(); кн.click(); await B.frames2(); итог.sample = Math.round(performance.now() - a); await пауза(700); кн.click(); await пауза(700); }
    итог.t5 = performance.now();
    // 5. Буква в поиске по окну.
    const поиск = о.querySelector('.hud-custom-search');
    if (поиск) { a = performance.now(); поиск.value = 'ц'; поиск.dispatchEvent(new Event('input', { bubbles: true })); const найд = о.querySelector('.hud-custom-found'); await готово(() => найд && найд.textContent, 3000); итог.search = Math.round(performance.now() - a); await пауза(500); поиск.value = ''; поиск.dispatchEvent(new Event('input', { bubbles: true })); await пауза(300); }
    итог.t6 = performance.now();
    // 6. Закрытие после смены вида: карточки чата перерисовываются, чипы
    // бюджета пересчитываются (saveSettings) — блокировка за 5 с после клика.
    a = performance.now(); о.querySelector('.hud-custom-close').click(); await B.frames2(); итог.closeAfterView = Math.round(performance.now() - a);
    await пауза(5000);
    итог.t7 = performance.now();
    return итог;
  })()`);
  const m1 = await стр.метрики();
  const loaf = {};
  for (const [имя, a, b] of [['open1', r.t0, r.t1], ['open2', r.t2, r.t3], ['view', r.t3, r.t4], ['sample', r.t4, r.t5], ['search', r.t5, r.t6], ['closeView', r.t6, r.t7]]) loaf[имя] = await стр.eval(`(${СВОДКА_КАДРОВ})(${a}, ${b})`);
  return { ...r, ...разницаМетрик(m0, m1), loaf };
}

// Окно «Кастомизация» открыто: тянем цвет акцента и ползунок свечения (по
// событию input на кадр, как при перетаскивании), жмём две темы. Время шага —
// от первого события до двух кадров после последнего; плюс сохранение после
// отпускания (change). Только по --scenarios drag.
async function сценарийDrag(стр) {
  const чат = await стр.eval(`SillyTavern.getContext().getCurrentChatId()`);
  if (чат !== 'perf-bench') await сценарийOpen(стр);
  await пауза(4000);
  const открыто = await стр.eval(`(async () => {
    const B = window.__bench;
    const до = performance.now() + 60000;
    document.dispatchEvent(new Event('hud:customize'));
    while (performance.now() < до) {
      const о = document.getElementById('hud-custom-modal');
      if (о && о.classList.contains('is-open') && о.querySelector('.hud-custom-preview-body .hud-os-card') && о.querySelector('.hud-theme-panel').children.length) { await B.frames2(); return true; }
      await new Promise(r => setTimeout(r, 20));
    }
    return false;
  })()`);
  if (!открыто) throw new Error('окно не открылось');
  await пауза(2500);
  const итог = {};
  // Перетаскивание: шаги — значения поля по очереди.
  const тянуть = async (имя, селектор, значения) => {
    const m0 = await стр.метрики();
    const r = await стр.eval(`(async () => {
      const B = window.__bench;
      const поле = document.querySelector('#hud-custom-modal ${селектор}');
      if (!поле) return { err: 'нет поля' };
      const было = поле.value;
      const кадр = () => new Promise(r => requestAnimationFrame(() => r()));
      const t0 = performance.now();
      for (const v of ${JSON.stringify(значения)}) { поле.value = v; поле.dispatchEvent(new Event('input', { bubbles: true })); await кадр(); }
      поле.dispatchEvent(new Event('change', { bubbles: true }));
      await B.frames2();
      const t1 = performance.now();
      await new Promise(r => setTimeout(r, 1200));
      const t2 = performance.now();
      // Назад, чтобы следующий шаг начинался с того же вида.
      поле.value = было; поле.dispatchEvent(new Event('input', { bubbles: true })); поле.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 1200));
      return { ms: Math.round(t1 - t0), шагов: ${значения.length}, t0, t1, t2 };
    })()`);
    const m1 = await стр.метрики();
    if (r.err) { итог[имя] = r; return; }
    const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${r.t0}, ${r.t2})`);
    итог[имя] = { ms: r.ms, perStep: Math.round(r.ms / r.шагов), ...разницаМетрик(m0, m1), loaf };
  };
  const цвета = Array.from({ length: 30 }, (_, i) => { const h = (i * 12) % 360, f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (0.55 - 0.45 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join(''); });
  await тянуть('color', 'input.hud-theme-color-input[data-key="accentColor"]', цвета);
  await тянуть('range', 'input.hud-theme-range-input[data-key="glowAlpha"]', Array.from({ length: 30 }, (_, i) => String(20 + i * 2)));
  // Темы: две разные (не текущая и не «Таверна»), потом обратно на исходную.
  const темы = await стр.eval(`(() => { const все = [...document.querySelectorAll('#hud-custom-modal .hud-theme-preset')]; const тек = все.find(b => b.classList.contains('active')); return { было: тек ? (тек.dataset.themePreset || '') : '', иные: все.map(b => b.dataset.themePreset || '').filter(id => id && id !== 'tavern' && !(тек && id === тек.dataset.themePreset)).slice(2, 4) }; })()`);
  const темаЗа = [];
  for (const id of [...темы.иные, темы.было]) {
    const m0 = await стр.метрики();
    const r = await стр.eval(`(async () => {
      const B = window.__bench;
      const кн = document.querySelector('#hud-custom-modal .hud-theme-preset[data-theme-preset="${id}"]');
      if (!кн) return { err: 'нет кнопки ${id}' };
      const t0 = performance.now();
      кн.click();
      const до = performance.now() + 8000;
      // Готово: старые файлы темы сняты, новые загрузились.
      while (performance.now() < до) {
        const ссылки = [...document.head.querySelectorAll('link[data-hud-theme-css]')];
        if (!ссылки.some(l => l.dataset.hudThemeOld) && ссылки.every(l => l.sheet)) break;
        await new Promise(r => setTimeout(r, 10));
      }
      await B.frames2();
      const t1 = performance.now();
      await new Promise(r => setTimeout(r, 1500));
      document.querySelectorAll('.hud-toast').forEach(т => т.remove());
      return { ms: Math.round(t1 - t0), t0, t2: performance.now() };
    })()`);
    const m1 = await стр.метрики();
    if (r.err) { темаЗа.push(r); continue; }
    const loaf = await стр.eval(`(${СВОДКА_КАДРОВ})(${r.t0}, ${r.t2})`);
    темаЗа.push({ id, ms: r.ms, ...разницаМетрик(m0, m1), loaf });
  }
  итог.theme = темаЗа;
  await стр.eval(`document.querySelector('#hud-custom-modal .hud-custom-close')?.click()`);
  await пауза(3000);
  return итог;
}

// Снимки последней карточки: с лёгким видом и без (только для глаз, не замер).
async function сценарийShot(стр, профиль, прогон) {
  const файлы = [];
  for (const лёгкий of [true, false]) {
    await стр.eval(`(() => { document.querySelectorAll('.hud-modal-overlay').forEach(o => o.remove()); document.documentElement.classList.toggle('hud-lite', ${лёгкий}); const m = [...document.querySelectorAll('#chat .mes[is_user="false"]')].pop(); const c = m && m.querySelector('.hud-os-card'); if (c) c.scrollIntoView({ block: 'start' }); })()`);
    await пауза(1200);
    const { data } = await стр.send('Page.captureScreenshot', { format: 'png' });
    fs.mkdirSync(ИТОГИ, { recursive: true });
    const файл = path.join(ИТОГИ, `${МЕТКА}-${профиль}-${прогон}-${лёгкий ? 'lite' : 'glass'}.png`);
    fs.writeFileSync(файл, Buffer.from(data, 'base64'));
    файлы.push(файл);
  }
  return { файлы };
}

// Разметка карточек ленты (для сверки двух версий HUD): случайные id и
// время сборки вычищаются, остальное — как есть.
async function сценарийDump(стр, профиль, прогон) {
  const html = await стр.eval(`(() => [...document.querySelectorAll('#chat .mes')].map(m => { const c = m.querySelector('.hud-os-card'); return c ? m.getAttribute('mesid') + ' ' + c.outerHTML : ''; }).filter(Boolean).join(String.fromCharCode(10, 10)))()`);
  const чисто = String(html).replace(/(os-toggle-|id="|for="|data-target="|aria-controls="|aria-labelledby="|href="#)[\w-]*?\d{4,}[\w-]*/g, '$1#').replace(/\b\d{13}\b/g, '#');
  fs.mkdirSync(ИТОГИ, { recursive: true });
  const файл = path.join(ИТОГИ, `${МЕТКА}-${профиль}-${прогон}-cards.html`);
  fs.writeFileSync(файл, чисто);
  return { файл, байт: чисто.length };
}

// Почему старые карточки не облегчены: по каждой — какое условие держит.
async function сценарийLight(стр) {
  const ждали = [];
  for (let i = 0; i < 30; i++) {
    const n = await стр.eval(`[...document.querySelectorAll('#chat .hud-os-card')].filter(c => c.__hudLight).length`);
    ждали.push(n);
    if (n > 0) break;
    await пауза(1000);
  }
  const р = await стр.eval(`(() => { const cs = [...document.querySelectorAll('#chat .hud-os-card')]; const r = { всего: cs.length, лёгких: 0, причины: {} }; const add = k => r.причины[k] = (r.причины[k] || 0) + 1; cs.slice(0, -1).forEach(c => { if (c.__hudLight) { r.лёгких++; return; } if (!c.classList.contains('hud-historical')) return add('не historical'); if (c.dataset.userExpanded === 'true') return add('userExpanded'); const t = c.querySelector(':scope > .hud-toggle-input'); if (!t) return add('нет свёртки'); if (t.checked) return add('раскрыта'); if (document.activeElement && c.contains(document.activeElement)) return add('фокус'); add('прочее'); }); r.фокус = document.activeElement ? document.activeElement.tagName + '#' + document.activeElement.id : ''; return r; })()`);
  const вст = await стр.eval(`(() => { const B = window.__bench; const now = performance.now(); return { сейчас: Math.round(now), последниеВставки: B.cardIns.slice(-6).map(t => Math.round((t - now) / 100) / 10), всегоВставок: B.cardIns.length }; })()`);
  return { ...р, ждали: ждали.length + " с", стало: ждали[ждали.length - 1], ...вст };
}

// Произвольный замер: выражение из BENCH_JS, результат — в итоги.
async function сценарийJs(стр) {
  if (process.env.BENCH_PRE) {
    await стр.eval(process.env.BENCH_PRE);
    await пауза(2500);
    await стр.send("Page.reload", {});
    await пауза(15000);
    await стр.eval("(async () => { await SillyTavern.getContext().openCharacterChat('perf-bench'); })()").catch(() => {});
    await пауза(10000);
  }
  const итог = await стр.eval(process.env.BENCH_JS || "null");
  // BENCH_FILM — покадровая запись экрана, пока выполняется BENCH_JS2 (после
  // BENCH_JS): каждый новый кадр — файл <BENCH_FILM>-NNN-<мс>.jpg. Ловит
  // вспышки и недорисованные кадры, которых не видно в итоговом снимке.
  if (process.env.BENCH_FILM && process.env.BENCH_JS2) {
    const кадры = [];
    const приём = (m) => {
      if (m.method !== 'Page.screencastFrame' || m.sessionId !== стр.s) return;
      кадры.push({ t: m.params.metadata.timestamp, data: m.params.data });
      стр.send('Page.screencastFrameAck', { sessionId: m.params.sessionId }).catch(() => {});
    };
    стр.cdp.слушатели.push(приём);
    await стр.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: Number(process.env.BENCH_FILM_W) || 300, maxHeight: 2000, everyNthFrame: 1 });
    await пауза(600);
    const начало = кадры.length;
    const t0 = Date.now() / 1000;
    let итог2 = null;
    try { итог2 = await стр.eval(process.env.BENCH_JS2); } catch (e) { итог2 = { err: String(e.message || e) }; }
    await пауза(Number(process.env.BENCH_FILM_MS) || 1500);
    await стр.send('Page.stopScreencast');
    стр.cdp.слушатели = стр.cdp.слушатели.filter(f => f !== приём);
    const снятые = кадры.slice(Math.max(0, начало - 1));
    снятые.forEach((к, i) => fs.writeFileSync(`${process.env.BENCH_FILM}-${String(i).padStart(3, '0')}-${Math.round((к.t - t0) * 1000)}.jpg`, Buffer.from(к.data, 'base64')));
    return { итог, итог2, кадров: снятые.length };
  }
  // BENCH_SHOT — снимок экрана после выражения; BENCH_JS2 — второе выражение и второй снимок.
  if (process.env.BENCH_SHOT) {
    for (const [i, выр] of [[1, null], [2, process.env.BENCH_JS2]]) {
      if (i === 2 && !выр) break;
      if (выр) await стр.eval(выр);
      await пауза(800);
      const { data } = await стр.send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(process.env.BENCH_SHOT.replace(/\.png$/i, "-" + i + ".png"), Buffer.from(data, "base64"));
    }
  }
  return итог;
}

// --- Прогон профиля -------------------------------------------------------------------
async function прогнатьПрофиль(профиль) {
  const п = ПРОФИЛЬ[профиль];
  const edge = запуститьEdge(профиль);
  const итоги = [];
  try {
    const v = await версияCDP();
    const cdp = await CDP.подключить(v.webSocketDebuggerUrl);
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const стр = new Страница(cdp, sessionId);
    await стр.send('Page.enable');
    await стр.send('Performance.enable', { timeDomain: 'timeTicks' });
    await стр.send('Page.addScriptToEvaluateOnNewDocument', { source: ЗАПИСЬ });
    await стр.send('Emulation.setDeviceMetricsOverride', { width: п.w, height: п.h, deviceScaleFactor: п.dpr, mobile: п.mobile });
    if (п.mobile) {
      await стр.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await стр.send('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
      await стр.send('Emulation.setUserAgentOverride', { userAgent: п.ua, platform: 'Android' });
    }
    for (let прогон = 1; прогон <= ПРОГОНОВ; прогон++) {
      записатьЧат();
      if (п.cpu > 1) await стр.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await открытьТаверну(стр);
      if (п.cpu > 1) await стр.send('Emulation.setCPUThrottlingRate', { rate: п.cpu });
      const r = { прогон };
      const шаг = async (имя, f) => {
        if (!СЦЕНАРИИ.includes(имя)) return;
        if (ПРОФИЛЬ_CPU) { await стр.send('Profiler.enable'); await стр.send('Profiler.setSamplingInterval', { interval: 200 }); await стр.send('Profiler.start'); }
        const трасса = СЛЕД.includes(имя);
        if (трасса) await начатьСлед(cdp);
        try { r[имя] = await f(); } catch (e) { r[имя] = { err: String(e.message || e) }; }
        if (трасса) {
          const события = await закончитьСлед(cdp);
          const итог = разобратьСлед(события);
          fs.mkdirSync(ИТОГИ, { recursive: true });
          fs.writeFileSync(path.join(ИТОГИ, `${МЕТКА}-${профиль}-${прогон}-${имя}.selectors.json`), JSON.stringify(итог, null, 1));
          if (r[имя] && !r[имя].err) r[имя].trace = { recalcMs: итог.recalcMs, виды: итог.виды, элементов: итог.элементов, большой: итог.большойПересчёт, top: итог.селекторы.slice(0, 12), invalidations: итог.инвалидации.slice(0, 12) };
        }
        if (ПРОФИЛЬ_CPU) {
          const { profile } = await стр.send('Profiler.stop');
          const файл = path.join(ИТОГИ, `${МЕТКА}-${профиль}-${прогон}-${имя}.cpuprofile`);
          fs.mkdirSync(ИТОГИ, { recursive: true }); fs.writeFileSync(файл, JSON.stringify(profile));
          if (r[имя] && !r[имя].err) r[имя].cpu = вершиныПрофиля(profile);
        }
        лог(профиль, '#' + прогон, имя, JSON.stringify(кратко(имя, r[имя])));
      };
      await шаг('open', () => сценарийOpen(стр));
      await шаг('tabs', () => сценарийTabs(стр));
      await шаг('expand', () => сценарийExpand(стр));
      await шаг('scroll', () => прокрутить(стр, профиль));
      await шаг('stream', () => сценарийStream(стр));
      await шаг('more', () => сценарийMore(стр, профиль));
      await шаг('custom', () => сценарийCustom(стр));
      await шаг('drag', () => сценарийDrag(стр));
      await шаг('shot', () => сценарийShot(стр, профиль, прогон));
      await шаг('js', () => сценарийJs(стр));
      await шаг('light', () => сценарийLight(стр));
      await шаг('dump', () => сценарийDump(стр, профиль, прогон));
      итоги.push(r);
    }
    await стр.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {});
    cdp.ws.close();
  } finally {
    try { edge.процесс.kill(); } catch (_) {}
    await пауза(800);
    try { fs.rmSync(edge.папка, { recursive: true, force: true }); } catch (_) {}
  }
  return итоги;
}

// Главные числа сценария — для строки лога и таблицы.
function кратко(имя, r) {
  if (!r || r.err) return r;
  switch (имя) {
    case 'open': return { lastCard: r.lastCardMs, idle: r.idleMs, block: r.loaf.block, maxFrame: r.loaf.max, recalc: r.recalcMs, layout: r.layoutMs, script: r.scriptMs, nodes: r.nodes, chatNodes: r.dom.chatNodes, heapMB: r.heapMB };
    case 'tabs': return { click: r.clickMedian, clickMax: r.clickMax, block: r.loaf.block, recalc: r.recalcMs, layout: r.layoutMs };
    case 'expand': return { open: r.openMs, close: r.closeMs, tabs: (r.tabClicks || []).join('/'), block: r.loaf.block, recalc: r.recalcMs };
    case 'scroll': return { p50: r.p50, p95: r.p95, max: r.max, jank50: r.jank50, block: r.loaf.block, recalc: r.recalcMs, px: r.scrolledPx };
    case 'stream': return { prompt: r.promptBuildMs, blockPrompt: r.loafPrompt.block, p95: r.stream.p95, max: r.stream.max, jank50: r.stream.jank50, blockStream: r.loafStream.block, card: r.cardAfterEndMs, idle: r.idleAfterEndMs, blockAfter: r.loafAfter.block };
    case 'custom': return { open1: r.open1, open2: r.open2, close: r.close, view: r.view, sample: r.sample, search: r.search, closeAfterView: r.closeAfterView, blockClose: r.loaf.closeView.block, maxClose: r.loaf.closeView.max, files: r.files, filesKB: r.filesKB, block1: r.loaf.open1.block, max1: r.loaf.open1.max, block2: r.loaf.open2.block, blockView: r.loaf.view.block, panelNodes: r.panelNodes, previewNodes: r.previewNodes };
    case 'drag': return { color: r.color && r.color.ms, colorBlock: r.color && r.color.loaf && r.color.loaf.block, colorRecalc: r.color && r.color.recalcMs, colorScript: r.color && r.color.scriptMs, range: r.range && r.range.ms, rangeBlock: r.range && r.range.loaf && r.range.loaf.block, rangeRecalc: r.range && r.range.recalcMs, theme: (r.theme || []).map(t => t.ms).join('/'), themeBlock: (r.theme || []).map(t => t.loaf && t.loaf.block).join('/'), themeRecalc: (r.theme || []).map(t => t.recalcMs).join('/') };
    case 'more': return { mes: r.mes, load: r.loadMs, block: r.loaf.block, perf: r.dom.perfMode, cards: r.dom.cards, evicted: r.dom.evicted, chatNodes: r.dom.chatNodes, heapMB: r.heapMB, scrollP95: r.scroll.p95, scrollMax: r.scroll.max, scrollJank: r.scroll.jank50 };
  }
  return r;
}

const медиана = (a) => { const s = a.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
function сводка(итоги) {
  const out = {};
  for (const имя of СЦЕНАРИИ) {
    const строки = итоги.map(r => кратко(имя, r[имя])).filter(x => x && !x.err);
    if (!строки.length) continue;
    out[имя] = {};
    for (const k of Object.keys(строки[0])) out[имя][k] = typeof строки[0][k] === 'number' ? медиана(строки.map(x => x[k])) : строки[строки.length - 1][k];
  }
  return out;
}

function напечатать(профиль, св, прошлое) {
  console.log(`\n=== ${МЕТКА} · ${профиль} · медиана ${ПРОГОНОВ} прогонов · ${ХОДОВ} ходов ===`);
  for (const [имя, ч] of Object.entries(св)) {
    const пр = прошлое && прошлое[имя];
    const поля = Object.entries(ч).map(([k, v]) => {
      if (пр && typeof v === 'number' && typeof пр[k] === 'number' && пр[k] !== 0) {
        const д = Math.round((v - пр[k]) / Math.abs(пр[k]) * 100);
        return `${k}=${v} (${пр[k]}→${д > 0 ? '+' : ''}${д}%)`;
      }
      return `${k}=${v}`;
    });
    console.log(`${имя.padEnd(7)} ${поля.join('  ')}`);
  }
}

// --- Главная -------------------------------------------------------------------------
async function main() {
  лог('HUD:', HUD, '→ данные:', ДАННЫЕ, 'порт', ПОРТ);
  текстЧата = собратьЧат(ХОДОВ);
  fs.mkdirSync(ДАННЫЕ, { recursive: true });
  const первый = !fs.existsSync(path.join(ДАННЫЕ, 'default-user', 'settings.json'));
  let сервер = запуститьТаверну();
  const мокСервер = запуститьМок();
  try {
    await ждатьHTTP(`http://127.0.0.1:${ПОРТ}/`);
    if (первый) { await пауза(3000); сервер.kill(); await пауза(1500); }
    поправитьНастройки();
    скопироватьHUD();
    записатьЧат();
    if (первый) { сервер = запуститьТаверну(); await ждатьHTTP(`http://127.0.0.1:${ПОРТ}/`); }
    const прошлое = арг.compare ? JSON.parse(fs.readFileSync(String(арг.compare), 'utf8')) : null;
    const всё = { label: МЕТКА, hud: HUD, turns: ХОДОВ, runs: ПРОГОНОВ, date: new Date().toISOString(), profiles: {} };
    for (const профиль of ПРОФИЛИ) {
      const итоги = await прогнатьПрофиль(профиль);
      всё.profiles[профиль] = { summary: сводка(итоги), runs: итоги };
      напечатать(профиль, всё.profiles[профиль].summary, прошлое?.profiles?.[профиль]?.summary);
    }
    fs.mkdirSync(ИТОГИ, { recursive: true });
    const файл = path.join(ИТОГИ, `${МЕТКА}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(файл, JSON.stringify(всё, null, 1));
    лог('итоги:', файл);
  } finally {
    try { сервер.kill(); } catch (_) {}
    мокСервер.close();
    if (!арг.keep) { /* каталог данных оставляем: следующий запуск быстрее */ }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
