// hud-manager/tests/anim-rest.mjs
//
// Стоящие анимации без слоёв (anim-rest.js) и подсказка после нехватки памяти (crash-hint.js).
// node tests/anim-rest.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
const склад = () => { const м = new Map(); return { getItem: k => м.get(k) ?? null, setItem: (k, v) => м.set(k, String(v)), removeItem: k => м.delete(k) }; };
const слушатели = {}, наОкне = {};
const слушать = (куда) => (тип, ф) => { (куда[тип] ||= []).push(ф); };
const событие = (куда, тип, e = {}) => (куда[тип] || []).forEach(ф => ф(e));
let грубый = true, аним = [];
globalThis.window = globalThis;
globalThis.addEventListener = слушать(наОкне);
globalThis.localStorage = склад();
globalThis.sessionStorage = склад();
globalThis.matchMedia = (q) => ({ matches: /coarse/.test(q) && грубый });
const узелНовый = () => { const у = { textContent: '', className: '', дети: [], append: (...х) => у.дети.push(...х), remove() {} }; return у; };
globalThis.document = { hidden: false, addEventListener: слушать(слушатели), getAnimations: () => аним, createElement: узелНовый, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, head: { append() {} } };
const модуль = (имя) => import('file:///' + path.join(КОРЕНЬ, имя).replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0;
const провалы = [];
const проверить = (имя, ок, подробно = '') => { всего++; if (!ок) провалы.push(имя + (подробно ? ' — ' + подробно : '')); };

const { settings } = await модуль('settings.js');
const А = await модуль('anim-rest.js');
const С = await модуль('crash-hint.js');

// --- Место анимации --------------------------------------------------------------
const т = (о) => ({ duration: 2000, delay: 0, iterations: Infinity, iterationStart: 0, ...о });
проверить('место: середина третьего повтора', А.местоАнимации(5000, т()) === 2.5);
проверить('место: сдвиг назад задержкой', А.местоАнимации(0, т({ delay: -500 })) === 0.25);
проверить('место: ещё не началась', А.местоАнимации(100, т({ delay: 500 })) === null);
проверить('место: уже доиграла', А.местоАнимации(2000, т({ iterations: 1 })) === null);
проверить('место: нет длины или времени', А.местоАнимации(5, т({ duration: 0 })) === null && А.местоАнимации(null, т()) === null);
проверить('список CSS идёт по кругу', А.изСписка('a, b', 3) === 'b' && А.изСписка('infinite', 2) === 'infinite' && А.изСписка('', 0) === '');

// --- Остановить и пустить ----------------------------------------------------------
globalThis.getComputedStyle = () => ({ animationName: 'x, качается', animationIterationCount: '3, infinite', animationFillMode: 'none, forwards' });
function анимация(о = {}) {
  const время = т(о.время);
  const узел = о.узел || { closest: с => (/hud-os-card/.test(с) ? (о.вне ? null : {}) : (о.музыка ? {} : null)) };
  return { animationName: о.имя || 'качается', playState: о.состояние || 'paused', pending: false, currentTime: 5000, фин: null,
    addEventListener(тип, ф) { if (тип === 'finish') this.фин = ф; },
    effect: { target: узел, pseudoElement: о.псевдо || null, getTiming: () => ({ ...время }), getKeyframes: () => [{ [о.свойство || 'transform']: 'none' }], updateTiming: н => Object.assign(время, н) } };
}
const а = анимация();
проверить('стоящая: остановлена', А.остановить(а) === true);
const в = а.effect.getTiming();
проверить('тот же кадр: ноль повторов, начало — текущее место', в.iterations === 0 && в.iterationStart === 2.5 && в.fill === 'both' && в.delay === 0, JSON.stringify(в));
проверить('второй раз не трогаем', А.остановить(а) === false);
а.фин();
const н = а.effect.getTiming();
проверить('пошла снова: повторы и заливка — из CSS', н.iterations === Infinity && н.iterationStart === 0 && н.fill === 'forwards', JSON.stringify(н));
проверить('идущую не трогаем', !А.остановить(анимация({ состояние: 'running' })));
проверить('чужую (вне карточки) не трогаем', !А.остановить(анимация({ вне: true })));
проверить('полосу трека не трогаем', !А.остановить(анимация({ музыка: true })));
проверить('анимации цвета слой не нужен', !А.остановить(анимация({ имя: 'красится', свойство: 'color' })));

// --- Ложный конец ---------------------------------------------------------------------
const б = анимация({ имя: 'тонет', псевдо: '::before' });
А.остановить(б);
const конец = { animationName: 'тонет', pseudoElement: '::before', target: б.effect.target };
проверить('конец от нашей остановки гасим один раз', А.ложныйКонец(конец) && !А.ложныйКонец(конец));
проверить('настоящий конец не трогаем', !А.ложныйКонец({ animationName: 'другая', pseudoElement: '', target: {} }));

const г = анимация({ имя: 'быстрая' });
А.остановить(г); г.фин();
проверить('коснулись сразу: настоящий конец не проглотим', !А.ложныйКонец({ animationName: 'быстрая', pseudoElement: '', target: г.effect.target }));

// --- Когда работает ---------------------------------------------------------------------
аним = [анимация({ имя: 'п1' }), анимация({ имя: 'п2', состояние: 'running' })];
грубый = false; проверить('компьютер: не трогаем', А.успокоить() === 0);
грубый = true; settings.noFx = 'on'; проверить('режим без эффектов: не трогаем', А.успокоить() === 0);
settings.noFx = 'off'; проверить('телефон: только стоящая', А.успокоить() === 1);

// --- Подсказка после сбоя -----------------------------------------------------------------
проверить('сбой: свежая метка', С.былСбой(1000, 60000) && !С.былСбой(0, 60000) && !С.былСбой(1000, 1000 + 3 * 60000) && !С.былСбой(9000, 1000));
const ждать = () => new Promise(r => setTimeout(r, 15));
let окон = 0, ответ = 1, включили = 0;
globalThis.SillyTavern = { getContext: () => ({ POPUP_TYPE: { CONFIRM: 2 }, callGenericPopup: async () => { окон++; return ответ; } }) };
const запуск = async () => { С.следитьЗаСбоями(() => { включили++; }, { ждать: 0 }); await ждать(); };
const коснулись = () => событие(слушатели, 'pointerdown', { target: { closest: () => ({}) } });
await запуск(); проверить('первый запуск: молчим', окон === 0);
коснулись(); проверить('касание карточки ставит метку', Number(localStorage.getItem('hud_card_open_at')) > 0);
событие(наОкне, 'pagehide'); await запуск(); проверить('обычная перезагрузка: молчим', окон === 0);
localStorage.setItem('hud_card_open_at', String(Date.now() - 1000));
await запуск(); проверить('страницу закрыла система: спросили и включили', окон === 1 && включили === 1);
проверить('метка снята: по кругу не спрашиваем', localStorage.getItem('hud_card_open_at') === null);
ответ = 0; localStorage.setItem('hud_card_open_at', String(Date.now() - 1000)); await запуск();
проверить('«Не сейчас»: ничего не включили', окон === 2 && включили === 1);
localStorage.setItem('hud_card_open_at', String(Date.now() - 1000)); await запуск();
проверить('после отказа неделю не спрашиваем', окон === 2);
localStorage.removeItem('hud_crash_hint_no'); settings.noFx = 'on'; localStorage.setItem('hud_card_open_at', String(Date.now() - 1000)); await запуск();
проверить('режим уже включён: молчим', окон === 2);
settings.noFx = 'off'; грубый = false; localStorage.setItem('hud_card_open_at', String(Date.now() - 1000)); await запуск();
проверить('компьютер: молчим', окон === 2);

for (const п of провалы) console.log('✗ ' + п);
console.log(`проверок: ${всего}, провалов: ${провалы.length}`);
process.exit(провалы.length ? 1 : 0);
