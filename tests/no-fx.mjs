// hud-manager/tests/no-fx.mjs
//
// Режим без эффектов (no-fx.js): кто его включает и что он делает со стилями.
// node tests/no-fx.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const склад = () => { const м = new Map(); return { getItem: k => м.get(k) ?? null, setItem: (k, v) => м.set(k, String(v)), removeItem: k => м.delete(k) }; };
globalThis.window = globalThis;
globalThis.localStorage = склад();
globalThis.sessionStorage = склад();
let грубый = false, тихо = false;
globalThis.matchMedia = (q) => ({ matches: /coarse/.test(q) ? грубый : /reduce/.test(q) ? тихо : false });
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0;
const провалы = [];
const проверить = (имя, ок, подробно = '') => { всего++; if (!ок) провалы.push(имя + (подробно ? ' — ' + подробно : '')); };
const читать = (ф) => fs.readFileSync(path.join(КОРЕНЬ, ф), 'utf8');

const S = await модуль('settings.js');
const Н = await модуль('no-fx.js');
const { settings, ЖЕЛЕЗО } = S;

// --- Когда включён -----------------------------------------------------------
проверить('по умолчанию авто', S.defaultSettings.noFx === 'auto');
проверить('обычная машина: выключен', !S.безЭффектов() && !S.лёгкийВид() && !S.меньшеДвижения());
settings.noFx = 'on';
проверить('включить: режим, лёгкий вид и без движения', S.безЭффектов() && S.лёгкийВид() && S.меньшеДвижения());
settings.liteMode = 'off';
проверить('лёгкий вид «никогда» режиму не мешает', S.лёгкийВид());
settings.liteMode = 'auto';
settings.noFx = 'off'; ЖЕЛЕЗО.почему = 'gpu';
проверить('выключить: даже без видеокарты выключен', !S.безЭффектов() && !S.лёгкийВид());
грубый = true; проверить('выключить: лёгкий вид на телефоне остался', S.лёгкийВид()); грубый = false;
тихо = true; проверить('просьба системы меньше двигать остаётся в силе', S.меньшеДвижения()); тихо = false;
settings.noFx = 'auto';
проверить('авто без видеокарты: включён', S.безЭффектов());
settings.noFx = undefined;
проверить('настройки старого файла (ключа нет) — как авто', S.безЭффектов());
settings.noFx = 'auto'; ЖЕЛЕЗО.почему = '';

// --- Видеокарта ----------------------------------------------------------------
for (const имя of ['ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', 'llvmpipe, or similar', 'Software Rasterizer'])
  проверить('рисует процессор: ' + имя.slice(0, 30), Н.рисуетПроцессор(имя));
for (const имя of ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Intel, Intel(R) HD Graphics 530 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'Apple GPU', 'Adreno (TM) 740', 'Mali-G78', '', null])
  проверить('видеокарта: ' + String(имя).slice(0, 30), !Н.рисуетПроцессор(имя));
const док = (gl) => ({ createElement: () => ({ getContext: () => gl }) });
const gl = (имя) => ({ RENDERER: 1, getExtension: (э) => (э === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 2 } : null), getParameter: (п) => (п === 2 ? имя : 'WebKit WebGL') });
проверить('холст: видеокарта', Н.проверитьВидеокарту(док(gl('NVIDIA')), 'Chrome/140') === false);
проверить('холст: процессор', Н.проверитьВидеокарту(док(gl('SwiftShader')), 'Chrome/140') === true);
проверить('WebGL нет: Chrome — видеокарты нет, Firefox — неизвестно', Н.проверитьВидеокарту(док(null), 'Chrome/140 Safari') === true && Н.проверитьВидеокарту(док(null), 'Firefox/140') === null);
проверить('холст упал — неизвестно', Н.проверитьВидеокарту({ createElement() { throw new Error('нет'); } }, 'Chrome/140') === null);

let звали = [];
const сказать = (впервые, почему) => звали.push([впервые, почему]);
Н.сверитьВидеокарту(сказать, () => null);
проверить('неизвестно — ничего не меняем', !звали.length && !sessionStorage.getItem('hud_gpu_checked'));
Н.сверитьВидеокарту(сказать, () => true);
проверить('видеокарты нет: включился и объяснил', JSON.stringify(звали) === '[[true,"gpu"]]' && ЖЕЛЕЗО.почему === 'gpu' && localStorage.getItem(S.КЛЮЧ_ЖЕЛЕЗА) === 'gpu');
Н.сверитьВидеокарту(сказать, () => true);
проверить('то же самое — молчим', звали.length === 1);
Н.сверитьВидеокарту(сказать, () => false);
проверить('видеокарта вернулась: выключился без объяснений', JSON.stringify(звали[1]) === '[false,""]' && ЖЕЛЕЗО.почему === '' && !S.безЭффектов());
let проверок = 0;
Н.сверитьВидеокарту(сказать, () => { проверок++; return true; });
проверить('видеокарта есть — за сеанс второй раз не проверяем', проверок === 0 && звали.length === 2);
ЖЕЛЕЗО.почему = 'slow'; sessionStorage.removeItem('hud_gpu_checked');
Н.сверитьВидеокарту(сказать, () => false);
проверить('«не успевает» наличие видеокарты не отменяет', ЖЕЛЕЗО.почему === 'slow' && звали.length === 2);
Н.присмотретьсяЗаново();
проверить('снова выбрали «авто»: присматриваемся заново', ЖЕЛЕЗО.почему === '' && !localStorage.getItem(S.КЛЮЧ_ЖЕЛЕЗА) && !sessionStorage.getItem('hud_gpu_checked'));
for (const р of ['on', 'off']) { settings.noFx = р; Н.сверитьВидеокарту(сказать, () => { проверок++; return true; }); }
проверить('выбрано руками — видеокарту не трогаем', проверок === 0);
settings.noFx = 'auto';

// --- Срок вывода «не успевает» --------------------------------------------------
{
  const склад = (з) => ({ getItem: (к) => (к in з ? з[к] : null) });
  const день = 24 * 60 * 60 * 1000, сейчас = 10 * день;
  проверить('«не успевает» помним три дня', S.прочестьЖелезо(склад({ hud_slow_machine: 'slow', hud_slow_machine_at: String(сейчас - день) }), сейчас) === 'slow');
  проверить('через три дня — забыли', S.прочестьЖелезо(склад({ hud_slow_machine: 'slow', hud_slow_machine_at: String(сейчас - 3 * день - 1) }), сейчас) === '');
  проверить('старое «не успевает» без даты не держит вечно', S.прочестьЖелезо(склад({ hud_slow_machine: 'slow' }), сейчас) === '');
  проверить('дата из будущего (часы сбились) — забыли', S.прочестьЖелезо(склад({ hud_slow_machine: 'slow', hud_slow_machine_at: String(сейчас + день) }), сейчас) === '');
  проверить('без видеокарты — без срока', S.прочестьЖелезо(склад({ hud_slow_machine: 'gpu' }), сейчас) === 'gpu');
  localStorage.removeItem('hud_slow_machine_at');
}

// --- Устройства --------------------------------------------------------------
{
  const C = await модуль('settings-sync.js'), Ф = await модуль('settings-file.js');
  const телефон = { noFx: 'auto', liteMode: 'auto', savedAt: 1, keyTimes: {} };
  const { пришло } = C.слить(телефон, { noFx: 'on', liteMode: 'on', savedAt: 9, keyTimes: { noFx: 9, liteMode: 9 } });
  проверить('ноутбук «включить» не останавливает телефон', телефон.noFx === 'auto' && телефон.liteMode === 'on' && !пришло.includes('noFx'));
  проверить('перезагрузка: у устройства остаётся своё', C.приЗагрузке({ noFx: 'on', savedAt: 1 }, { noFx: 'off', savedAt: 9 }).выбранные.noFx === 'on');
  проверить('новое устройство чужой выбор не берёт', !('noFx' in C.приЗагрузке(null, { noFx: 'on', era: 'modern', savedAt: 9 }).выбранные));
  const файл = Ф.собратьФайл({ noFx: 'on', era: 'modern' }, '1');
  проверить('в файл настроек выбор не попадает', !('noFx' in файл.settings) && файл.settings.era === 'modern');
  const свои = { noFx: 'on', era: 'modern' };
  Ф.применитьНастройки(свои, Ф.разобратьФайл(JSON.stringify({ ...файл, settings: { noFx: 'off', era: 'medieval' } }), S.defaultSettings), S.defaultSettings);
  проверить('и из чужого файла не приходит', свои.noFx === 'on' && свои.era === 'medieval');
}

проверить('копия для других устройств выбора не несёт', /delete копия\.noFx/.test(читать('index.js')));

// --- Кадры -----------------------------------------------------------------------
проверить('кадры: 60 в секунду — хорошо', Н.окноПлохое(Array(60).fill(16.7)) === false);
проверить('кадры: 30 в секунду — терпимо', Н.окноПлохое(Array(30).fill(33)) === false);
проверить('кадры: 7 в секунду — плохо', Н.окноПлохое(Array(7).fill(140)) === true);
проверить('один рывок не в счёт', Н.окноПлохое([...Array(40).fill(16), 600]) === false);
проверить('вкладку прятали или кадров мало — не знаем', Н.окноПлохое([5000, 9000]) === null && Н.окноПлохое([]) === null && Н.окноПлохое([100, 100]) === null);

// Живое наблюдение: поддельные часы и кадры.
{
  const слушатели = {}, кадрыЖдут = [];
  let часы = 0, шагКадра = 100, таймеры = [];
  const былиЧасы = performance.now.bind(performance), былТаймер = globalThis.setTimeout;
  performance.now = () => часы;
  globalThis.setTimeout = (f) => { таймеры.push(f); return 0; };
  globalThis.requestAnimationFrame = (f) => { кадрыЖдут.push(f); return 0; };
  globalThis.document = { hidden: false, body: { dataset: {} }, addEventListener: (с, f) => { (слушатели[с] ||= []).push(f); }, removeEventListener: (с, f) => { слушатели[с] = (слушатели[с] || []).filter(x => x !== f); }, createElement: () => ({ getContext: () => gl('NVIDIA') }) };
  const карточка = { target: { closest: (q) => (q === '.hud-os-card' ? {} : null) } }, мимо = { target: { closest: () => null } };
  const прокрутить = () => { while (кадрыЖдут.length) { часы += шагКадра; кадрыЖдут.shift()(часы); } };
  const касание = (e = карточка, вид = 'pointerdown') => { часы += 2000; const было = кадрыЖдут.length; for (const f of слушатели[вид] || []) f(e); const мерили = кадрыЖдут.length > было; прокрутить(); return мерили; };
  звали = []; ЖЕЛЕЗО.почему = ''; settings.noFx = 'auto';
  Н.следитьЗаЖелезом(сказать);
  проверить('наблюдение: первые 15 секунд не смотрим', !касание());
  часы = 20000;
  проверить('наблюдение: касание мимо карточки не в счёт', !касание(мимо));
  document.body.dataset.generating = 'true';
  проверить('наблюдение: пока модель пишет, не смотрим', !касание());
  delete document.body.dataset.generating;
  касание(); касание(карточка, 'pointermove');
  проверить('наблюдение: двух плохих секунд мало', !ЖЕЛЕЗО.почему && !звали.length);
  касание();
  проверить('наблюдение: три подряд — включился', ЖЕЛЕЗО.почему === 'slow' && звали.length === 1);
  проверить('наблюдение: вывод записан с датой — он временный', localStorage.getItem('hud_slow_machine') === 'slow' && Number(localStorage.getItem('hud_slow_machine_at')) > 0);
  таймеры = [];
  Н.присмотретьсяЗаново();
  проверить('снова «авто»: видеокарту сверяем сразу, а не после перезагрузки', ЖЕЛЕЗО.почему === '' && таймеры.length === 1);
  касание(); касание(); касание();
  проверить('снова «авто»: за кадрами опять следим', ЖЕЛЕЗО.почему === 'slow' && звали.length === 2);
  Н.присмотретьсяЗаново();
  касание(); касание(); шагКадра = 16; касание(); шагКадра = 100; касание(); касание();
  проверить('наблюдение: хорошая секунда сбрасывает счёт', !ЖЕЛЕЗО.почему);
  шагКадра = 16;
  for (let i = 0; i < 5; i++) касание();
  проверить('наблюдение: устройство тянет — смотрим редко', !касание());
  часы += 400000;
  проверить('наблюдение: через пять минут — снова', касание());
  performance.now = былиЧасы; globalThis.setTimeout = былТаймер;
  delete globalThis.document; delete globalThis.requestAnimationFrame;
  ЖЕЛЕЗО.почему = '';
}

// --- Стили -----------------------------------------------------------------------
const м = Н.медиаБезДвижения;
проверить('@media reduce — всегда', м('(prefers-reduced-motion: reduce)') === 'all');
проверить('@media no-preference — никогда', м('(prefers-reduced-motion: no-preference)') === 'not all' && м('(prefers-reduced-motion:no-preference)') === 'not all');
проверить('@media no-preference с мышью — никогда', м('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)') === 'not all');
проверить('@media reduce с шириной — остаётся ширина', м('(max-width: 600px) and (prefers-reduced-motion: reduce)') === '(max-width: 600px)');
проверить('@media списком', м('(prefers-reduced-motion: no-preference), print') === 'print');
проверить('@media не про движение и с not — не трогаем', м('(hover: hover)') === null && м('not (prefers-reduced-motion: reduce)') === null && м('') === null);
{
  const файлы = [...fs.readdirSync(path.join(КОРЕНЬ, 'css')).filter(f => f.endsWith('.css')).map(f => 'css/' + f), ...fs.readdirSync(path.join(КОРЕНЬ, 'css/themes')).filter(f => f.endsWith('.css')).map(f => 'css/themes/' + f)];
  const непонятные = файлы.flatMap(ф => [...читать(ф).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/@media([^{]*prefers-reduced-motion[^{]*)\{/g)].map(x => x[1].trim())).filter(у => м(у) === null);
  проверить('каждое @media HUD про движение режиму понятно', !непонятные.length, непонятные.join(' | '));
  const n = читать('css/no-fx.css').replace(/\/\*[\s\S]*?\*\//g, '');
  проверить('no-fx.css: каждое правило только под режимом', n.split('}').map(x => x.split('{')[0].trim()).filter(Boolean).every(с => с.split(/,\s*(?=:root)/).every(ч => ч.startsWith(':root.hud-no-fx'))));
  проверить('no-fx.css: размытие, которое прячет сны и секреты, цело', !/(^|[^-])filter\s*:/.test(n) && !/opacity|visibility|display/.test(n));
  проверить('no-fx.css: без id — иначе полосу трека не вернуть', !/#[a-z]/i.test(n));
  const музыка = читать('css/music.css').replace(/\/\*[\s\S]*?\*\//g, '');
  проверить('полоса трека в карточке идёт и без движения', /\.hud-music :not\(\.hud-music-prog > b\) \{ animation: none !important; \}/.test(музыка) && !/\.hud-music \*[^{]*\{[^}]*animation:/.test(музыка));
  проверить('стили подключены: загрузчик и стенды', /\['no-fx', \(s\) => безЭффектов\(s\)\]/.test(читать('css-loader.js')) && читать('css/all.css').includes('no-fx.css'));
}

// --- Настройка -------------------------------------------------------------------
{
  const ui = читать('settings-ui.js');
  проверить('настройка: авто / включить / выключить', /id="hud-no-fx"/.test(ui) && ui.includes("[['auto', 'авто'], ['on', 'включить'], ['off', 'выключить']]"));
  проверить('настройка находится поиском «тормозит»', /'hud-no-fx'/.test(читать('settings-friendly.js')));
  const остались = ['events.js', 'render/assistant-code.js', 'render/assistant-parts.js', 'render/intimacy.js'].filter(ф => /prefers-reduced-motion/.test(читать(ф)));
  проверить('код спрашивает про движение в одном месте', !остались.length, остались.join(', '));
}

for (const п of провалы) console.log('✗ ' + п);
console.log(`проверок: ${всего}, провалов: ${провалы.length}`);
process.exit(провалы.length ? 1 : 0);
