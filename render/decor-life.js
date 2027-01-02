// hud-manager/render/decor-life.js
//
// Рисунки украшений: «Детская», «Быт», «Бой», «Дневник», «Сны». Только детали —
// сами виды и их данные живут в своих файлах, цвета и движение — в css/decor-life.css.
// Детей не рисуем: на снимках и дорожке только игрушки и вещи.

import { hudHashSeed } from '../utils.js?v=23.91.43-species.1';
import { вещьРисунком } from './clothes-art.js?v=23.91.43-species.1';
import { рисунокВещи, знакомаяВещь } from './view-props.js?v=23.91.43-species.1';
import { оружиеРисунком } from './decor-weapons.js?v=23.91.43-species.1';

const ф = (n) => String(Math.round(n * 10) / 10);

/* =====================================================================
   ДЕТСКАЯ · ПОЛАРОИДЫ
   ===================================================================== */

/** Прищепка: две деревянные половинки, пружинка поперёк. */
export const ПРИЩЕПКА = '<svg class="dkl-pin" viewBox="0 0 20 38" aria-hidden="true">'
  + '<path class="wd" d="M4.500 1.500h5V36.500c-2.600 0-3.800-1-4-3L3 13c-.2-1.800.6-2.700 1.500-3.500Z"/><path class="wd is-r" d="M15.500 1.500h-5V36.500c2.600 0 3.800-1 4-3L17 13c.2-1.800-.6-2.700-1.500-3.500Z"/>'
  + '<path class="wl" d="M6 3v6M5.300 16l1.300 16"/><path class="gap" d="M10 1.500v35"/>'
  + '<path class="sp" d="M2.200 12.600h15.600M2.200 14.800h15.600M2.200 17h15.600"/><path class="sh" d="M3.500 12h6"/></svg>';

/** Отрезок верёвки: провисает к середине, где висит снимок. */
export const ВЕРЁВКА = '<svg class="dkl-rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">'
  + '<path d="M0 3C22 5 36 15 50 15S78 5 100 3"/></svg>';

// Игрушки в клетке 120×120, стоят на полу (y ≈ 100). Классы: a — цвет, b — тень,
// c — светлое, w — белое, k — тёмное, h — блик, n — шов.
const ИГРУШКИ_СЦЕНЫ = {
  bow: '<path class="b" d="M55 66C49 82 40 92 29 99L43 101 49 108C56 96 60 84 61 70ZM65 66C71 82 80 92 91 99L77 101 71 108C64 96 60 84 59 70Z"/><path class="n" d="M55 72C50 85 44 93 37 99M65 72C70 85 76 93 83 99"/>'
    + '<path class="a" d="M58 60C46 40 19 33 16 52 13 74 40 82 58 66ZM62 60C74 40 101 33 104 52 107 74 80 82 62 66Z"/><path class="b" d="M54 61C44 50 28 47 26 56 25 67 42 70 54 65ZM66 61C76 50 92 47 94 56 95 67 78 70 66 65Z"/>'
    + '<path class="n" d="M21 47C29 40 43 45 52 54M99 47C91 40 77 45 68 54M22 64C30 73 44 73 53 68M98 64C90 73 76 73 67 68"/><rect class="a" x="50" y="53" width="20" height="21" rx="7"/><path class="b" d="M55 57c-1 5-1 9 0 13M65 57c1 5 1 9 0 13" style="fill:none"/><path class="h" d="M53 56h9q-6 3-7 8-3-3-2-8ZM22 46C29 40 38 43 44 47 35 45 27 46 21 53Z"/>',
  doll: '<path class="b" d="M38 104C30 88 36 66 46 58H74C84 66 90 88 82 104Z"/><path class="a" d="M41 104C35 88 40 68 48 60H72C80 68 85 88 79 104Z"/><path class="c" d="M50 104C46 92 48 78 53 70H67C72 78 74 92 70 104Z"/>'
    + '<path class="a" d="M60 24C43 24 37 38 41 50 45 62 75 62 79 50 83 38 77 24 60 24Z"/><path class="w" d="M60 33C49 33 46 41 48 48 51 57 69 57 72 48 74 41 71 33 60 33Z"/><path class="a" d="M46 44Q49 32 60 32T74 44Q66 43 60 36 54 43 46 44Z"/>'
    + '<path class="b" d="M60 60l-9-3 2 9ZM60 60l9-3-2 9Z"/><path class="n" d="M54 78l12 0M52 88h16M51 97h18"/><path class="h" d="M45 36C47 29 54 27 60 27 53 30 48 34 47 42Z"/>',
  heart: '<path class="b" d="M60 104C38 91 20 76 20 55 20 32 48 26 60 45 72 26 100 32 100 55 100 76 82 91 60 104Z"/><path class="a" d="M60 99C40 87 23 74 23 55 23 35 49 31 60 49 71 31 97 35 97 55 97 74 80 87 60 99Z"/>'
    + '<path class="n" d="M60 92C44 82 30 71 30 55 30 42 48 39 60 57 72 39 90 42 90 55 90 71 76 82 60 92Z"/><path class="c" d="M66 72l14-4 4 13-14 4Z"/><path class="n" d="M69 74l9-2.600 2.300 8L71 82Z"/><path class="h" d="M30 52C30 42 40 38 48 43 40 43 34 48 33 57Z"/>',
  crown: '<ellipse class="c" cx="60" cy="95" rx="40" ry="11"/><path class="n" d="M26 96q34 12 68 0"/><path class="b" d="M30 88 24 44 43 60 60 32 77 60 96 44 90 88Z"/><path class="a" d="M33 84 28 51 45 66 60 40 75 66 92 51 87 84Z"/><path class="b" d="M31 78h58l-1.500 11q-27.500 6-55 0Z"/>'
    + '<circle class="c" cx="24" cy="43" r="4.500"/><circle class="c" cx="60" cy="31" r="5.500"/><circle class="c" cx="96" cy="43" r="4.500"/><ellipse class="w" cx="60" cy="83" rx="5" ry="4"/><circle class="w" cx="43" cy="83" r="2.600"/><circle class="w" cx="77" cy="83" r="2.600"/><path class="h" d="M33 57 43 67 40 74 36 74ZM58 45 60 41 61 60 55 66Z"/>',
  car: '<path class="kn" d="M97 88c9 0 8-9 14-9"/><circle class="w" cx="112" cy="79" r="3"/><path class="b" d="M17 88V70q0-6 7-7l13-2 10-16q2-3 6-3h22q4 0 6 3l9 16 8 2q6 1 6 7v18Z"/><path class="a" d="M19 83V70q0-5 6-5.500L39 63 49 47q2-2.500 5-2.500h20q3 0 5 2.500l9 16 8 2q5 1 5 5.500v12Z"/>'
    + '<path class="w" d="M46 62 53 50.500q1-1.500 3-1.500h5v13ZM66 49h7q2 0 3 1.500L82 62H66Z"/><circle class="c" cx="23" cy="73" r="3.500"/><path class="n" d="M64 66v17M42 74h40"/><path class="h" d="M50 60 56 51h3l-6 9ZM24 67h16l-2 3H22Z"/>'
    + '<g class="wh"><circle class="k" cx="38" cy="88" r="11"/><circle class="c" cx="38" cy="88" r="6"/><path class="kn" d="M38 83v10M33 88h10"/></g><g class="wh"><circle class="k" cx="82" cy="88" r="11"/><circle class="c" cx="82" cy="88" r="6"/><path class="kn" d="M82 83v10M77 88h10"/></g>',
  dino: '<path class="c" d="M34 61l-2-14 12 6 3-15 11 9 7-14 9 12 11-8 2 14Z"/><path class="b" d="M10 92C18 88 22 76 29 68 38 57 56 53 68 60 72 50 74 34 88 31 102 29 108 38 107 46 106 53 98 54 92 55 91 68 90 78 86 85V101H73V92H51v9H38V88C30 86 22 94 10 92Z"/>'
    + '<path class="a" d="M14 89C22 85 26 76 32 70 41 60 57 57 70 64 75 52 76 37 88 34 99 32 105 39 104 45 103 50 96 51 89 52 88 66 87 76 83 83V97H76V88H48v9H41V84C32 82 24 90 14 89Z"/>'
    + '<path class="c" d="M50 88C52 78 66 76 75 80L76 88Z"/><circle class="b" cx="46" cy="72" r="4"/><circle class="b" cx="58" cy="68" r="3"/><circle class="b" cx="63" cy="76" r="2.500"/><circle class="k" cx="92" cy="40.500" r="2.300"/><circle class="w" cx="92.700" cy="39.700" r=".8"/><path class="kn" d="M95 47q4 1 8-1.500"/><path class="n" d="M34 76C42 65 55 62 67 68"/><path class="h" d="M79 44C81 38 86 36 91 36 86 39 83 43 82 50Z"/>',
  rocket: '<path class="c fl" d="M52 86q8 26 8 26t8-26Z"/><path class="w fl" d="M56 86q4 15 4 15t4-15Z"/><path class="b" d="M44 62 28 82l4 14 16-12ZM76 62 92 82l-4 14-16-12Z"/><path class="b" d="M60 12C78 27 80 52 75 86H45C40 52 42 27 60 12Z"/><path class="a" d="M60 16C73 29 76 53 71 83H47C44 53 47 29 60 16Z"/>'
    + '<path class="c" d="M60 14C67 20 71 27 73 34H47C49 27 53 20 60 14Z"/><circle class="b" cx="60" cy="50" r="10"/><circle class="w" cx="60" cy="50" r="7"/><path class="h" d="M55 50a5 5 0 0 1 5-5v2a3 3 0 0 0-3 3Z" style="fill:#fff"/><path class="n" d="M48 68h24M48 74h24"/><path class="h" d="M51 38C52 30 55 26 57 23 54 38 53 60 54 80H50C48 64 49 50 51 38Z"/>',
  ball: '<circle class="b" cx="60" cy="66" r="38"/><circle class="a" cx="59" cy="65" r="35.500"/><path class="c" d="M59 29.500C44 40 44 90 59 100.500 74 90 74 40 59 29.500Z"/><path class="w" d="M24 61C40 54 78 54 94.500 61V70C78 63 40 63 24 70Z"/><path class="n" d="M59 30C44 41 44 90 59 100M59 30C74 41 74 90 59 100"/><path class="h" d="M33 54C37 42 47 36 55 35 46 41 41 48 39 58Z"/>',
  rattle: '<path class="b" d="M71 71 78 64 101 87a5 5 0 0 1-7 7Z"/><circle class="b" cx="98" cy="92" r="9"/><circle class="a" cx="97" cy="91" r="6.500"/><circle class="b" cx="50" cy="50" r="33"/><circle class="a" cx="49" cy="49" r="30.500"/><circle class="c" cx="49" cy="49" r="19"/><circle class="b" cx="42" cy="44" r="4.500"/><circle class="a" cx="56" cy="43" r="4.500"/><circle class="w" cx="49" cy="56" r="4.500"/>'
    + '<path class="n" d="M25 49a24 24 0 0 0 48 0"/><path class="h" d="M24 43C27 31 37 24 46 22 38 28 32 34 30 45Z"/><path class="c" d="M70 72l9-9 5 5-9 9Z"/>',
  duck: '<path class="c" d="M16 96q11-6 22 0t22 0 22 0 22 0v8H16Z"/><path class="b" d="M44 52C36 36 48 22 62 24 78 26 82 42 74 54 92 52 106 50 108 62 111 84 94 98 68 98 40 98 26 88 28 72 29 62 36 56 44 52Z"/><path class="a" d="M47 53C40 38 50 27 62 28 74 29 78 42 70 57 88 57 103 53 104 64 106 82 91 94 68 94 43 94 31 86 32 73 33 64 39 58 47 53Z"/>'
    + '<path class="c" d="M44 38C36 36 28 39 26 43 32 47 40 48 45 46Z"/><path class="kn" d="M29 43l14 0"/><circle class="k" cx="55" cy="39" r="2.800"/><circle class="w" cx="56" cy="38" r="1"/><path class="b" d="M60 72C70 64 88 66 92 72 86 84 68 86 60 72Z"/><path class="n" d="M66 74q10 5 20-1"/><path class="h" d="M50 40C51 33 57 31 62 31 56 34 54 38 53 46ZM36 74C37 68 41 63 48 61 42 66 40 72 40 80Z"/>',
  star: '<path class="b" d="M60 20C64 20 70 43 73 46S98 48 100 53 82 72 81 77 88 100 84 104 64 92 60 92 40 107 36 104 40 82 39 77 18 58 20 53 44 49 47 46 56 20 60 20Z"/><path class="a" d="M60 27C63 27 67 46 71 50S92 52 93 55 78 71 77 76 83 95 80 97 64 87 60 87 42 99 40 97 44 81 43 76 26 58 27 55 45 53 49 50 57 27 60 27Z"/>'
    + '<path class="n" d="M60 37C62 41 64 51 68 55S80 58 84 59 73 70 72 75 75 86 74 89 63 82 60 82 48 91 46 89 49 80 48 75 34 61 36 59 48 59 52 55 58 41 60 37Z"/><path class="h" d="M57 34 53 50 44 54 34 55 47 49Z"/>',
};
// Обстановка: обои, окно с месяцем или полка, коврик. Своя у каждого по очереди.
const ОБСТАНОВКА = [
  '<g class="win"><rect class="fr" x="9" y="10" width="33" height="38" rx="2"/><path class="sky" d="M12 13h27v32H12Z"/><path class="moon" d="M29 19a8 8 0 1 0 6 12 7 7 0 0 1-6-12Z"/><circle class="st" cx="18" cy="20" r="1"/><circle class="st" cx="34" cy="38" r=".9"/><circle class="st" cx="17" cy="37" r=".8"/><path class="bar" d="M25.500 13v32M12 29h27"/><path class="cur" d="M7 9h13q0 14-7 24-3 5-6 5ZM44 9H33q-1 12 6 21 2 3 5 4Z"/></g>',
  '<g class="shelf"><path class="fr" d="M8 38h36v4H8Z"/><path class="cur" d="M12 22h5v16h-5Z"/><path class="sky" d="M17.500 18h6v20h-6Z"/><path class="moon" d="M24 24l5-1.500 4 15-5 .5Z"/><circle class="cur" cx="39" cy="33.500" r="4.500"/><path class="bar" d="M12 26h5M17.500 23h6M17.500 34h6"/></g>',
  '<g class="mob"><path class="bar" d="M26 0v10M10 14q16-9 32 0"/><path class="bar" d="M10 14v9M26 10v15M42 14v7"/><path class="moon" d="M12 22a6 6 0 1 0 4 9 5 5 0 0 1-4-9Z"/><path class="sky" d="M26 24l2 4 4 .5-3 3 .8 4.300-3.800-2-3.800 2L23 31.500l-3-3 4-.5Z"/><path class="cur" d="M38 27a4 4 0 0 1 7-1 3.500 3.500 0 0 1 1 6.500H37a3 3 0 0 1 1-5.500Z"/></g>',
];
/** Снимок: игрушка на коврике, за ней — уголок детской; вторая игрушка — в рамке на стене. */
export function сценаСнимка(знак, малый, i = 0, взять = раздача(ЗАПАС_ИГРУШЕК.length)) {
  const узор = [[56, 18], [70, 40], [110, 62], [12, 62], [54, 34], [104, 74]].map(([x, y]) => `<path class="wp" d="M${x} ${y - 2.500}l2.500 2.500-2.500 2.500-2.500-2.500Z"/>`).join('');
  return `<svg class="dkl-scene" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="wall" d="M0 0h120v90H0Z"/>${узор}${ОБСТАНОВКА[i % ОБСТАНОВКА.length]}`
    + `<g class="pic" transform="translate(80 8)"><path class="cord" d="M15-3 6 6M15-3l9 9"/><rect class="fr" x="0" y="5" width="30" height="29" rx="2"/><rect class="sky" x="3" y="8" width="24" height="23"/><path class="mini" transform="translate(5.500 10) scale(.8)" d="${малый}"/></g>`
    + `<path class="floor" d="M0 88h120v32H0Z"/><path class="plinth" d="M0 86h120v3.500H0Z"/><ellipse class="rug" cx="60" cy="104" rx="52" ry="11"/><ellipse class="rug2" cx="60" cy="104" rx="43" ry="8"/><ellipse class="cast" cx="60" cy="103" rx="36" ry="5"/>`
    + `<g class="toy3d">${ИГРУШКИ_СЦЕНЫ[знак] || ЗАПАС_ИГРУШЕК[взять(знак)]}</g></svg>`;
}

/* =====================================================================
   ДЕТСКАЯ · ДОРОЖКА ВЕХ
   ===================================================================== */

/** Высота тропинки (px от верха дорожки) в точке x, %. */
export const тропаY = (x) => 50 + 9 * Math.sin(+x / 100 * Math.PI * 2.6 + .4);
const СЛЕД = '<svg viewBox="0 0 12 16"><path d="M3.200 9C2.600 6 4 4.800 6 4.800S9.600 6.400 9 9.500 8.500 15 6 15 3.900 12 3.200 9Z"/><circle cx="3" cy="3.600" r="1.300"/><circle cx="5.300" cy="2.200" r="1.200"/><circle cx="7.600" cy="2.300" r="1"/><circle cx="9.500" cy="3.500" r=".9"/></svg>';
/** Тропинка: земля с кромкой, пройденная часть светлее, следы ножек и травка по краям. */
export function тропинка(сейчас) {
  const путь = (до) => Array.from({ length: 41 }, (_, k) => k / 40 * до).map((x, k) => `${k ? 'L' : 'M'}${ф(x)} ${ф(тропаY(x))}`).join('');
  const n = Math.max(0, Math.min(8, Math.round((сейчас - 5) / 11)));
  const следы = Array.from({ length: n }, (_, k) => {
    const x = 3 + (сейчас - 9) * (n > 1 ? k / (n - 1) : 0), угол = Math.atan((тропаY(x + 1) - тропаY(x)) / 3.4) * 57.3 + 90;
    return `<i class="ft" style="left:${ф(x)}%;top:${ф(тропаY(x) + (k % 2 ? 3.5 : -3.5))}px;rotate:${ф(угол + (k % 2 ? 9 : -9))}deg;--k:${k}">${СЛЕД}</i>`;
  }).join('');
  const трава = [[7, 1], [24, -1], [41, 1], [60, -1], [73, 1], [92, -1]].map(([x, где], k) => `<i class="gr${k % 2 ? ' is-fl' : ''}" style="left:${x}%;top:${ф(тропаY(x) + (где > 0 ? 13 : -21))}px;--k:${k}"><svg viewBox="0 0 18 14"><path class="g" d="M3 13C3 9 2 6 .8 4.500 4 6 5 9 5.500 13ZM6 13C6 7 7 3 9 .8 9.500 5 9 9 9 13ZM10 13c.5-4 2-7 6-8.500C14 7 13 10 13 13Z"/>${k % 2 ? '<circle class="p" cx="14" cy="3" r="1.700"/><circle class="p" cx="16.500" cy="4.500" r="1.700"/><circle class="p" cx="14" cy="6" r="1.700"/><circle class="c" cx="14.800" cy="4.500" r="1.300"/>' : ''}</svg></i>`).join('');
  return `<svg class="dkl-trail" viewBox="0 0 100 84" preserveAspectRatio="none"><path class="e0" d="${путь(100)}"/><path class="e1" d="${путь(100)}"/><path class="e2" d="${путь(сейчас)}"/><path class="e3" d="${путь(100)}"/></svg>${трава}${следы}`;
}

// Рисунки ухода: бутылочка, месяц над облаком, подгузник с булавкой, грелка-животик, зубик, мисочка.
const УХОД = {
  '🍼': '<path class="c" d="M20 6q4-5 8 0l1 6H19Z"/><path class="b" d="M15 12h18v5H15Z"/><path class="g" d="M16 17h16q3 4 3 8v15q0 4-4 4H17q-4 0-4-4V25q0-4 3-8Z"/><path class="w mv" d="M14.500 28q5-2.500 9.500 0t9.500 0v12q0 2.500-2.500 2.500H17q-2.500 0-2.500-2.500Z"/><path class="n" d="M30 23h4M31 28h3M30 33h4M31 38h3"/><path class="h" d="M17 22h2v18h-2Z"/>',
  '🌙': '<path class="a" d="M29 6A17 17 0 1 0 42 32 14 14 0 0 1 29 6Z"/><path class="h" d="M22 11A15 15 0 0 0 16 29 19 19 0 0 1 22 11Z"/><path class="g" d="M14 43a6 6 0 0 1 1-12 9 9 0 0 1 16-1 6.500 6.500 0 0 1 3 13Z"/><g class="z"><path class="ln" d="M35 9h5l-5 6h5"/><path class="ln" d="M42 19h3.500L42 23h3.500"/></g>',
  '🧷': '<path class="g" d="M6 15h36q1 8-4 12-9 3-9 13h-10q0-10-9-13-5-4-4-12Z"/><path class="n" d="M8 19h32M12 27q7 3 9 11M36 27q-7 3-9 11"/><path class="b" d="M6 15h8v6H6.500ZM34 15h8l-.5 6H34Z"/><path class="ln mv2" d="M17 25h13q4 0 4-3.500T30 18.500q-3 0-3 3l0 3.500"/><path class="h" d="M15 16h18v2H15Z"/>',
  '🌀': '<path class="b" d="M20 5h8v6h-8Z"/><path class="a" d="M18 10h12q10 4 11 17 0 17-17 17T7 27Q8 14 18 10Z"/><path class="ln mv3" d="M24 28a2 2 0 0 1 4 0 5 5 0 0 1-10 0 8 8 0 0 1 16 0 11 11 0 0 1-22 0"/><path class="h" d="M13 22q2-6 7-8-4 5-4 12Z"/>',
  '🦷': '<path class="w" d="M24 11C17 5 7 8 8 20 9 28 12 30 13 38 14 45 19 45 20 38 21 32 27 32 28 38 29 45 34 45 35 38 36 30 39 28 40 20 41 8 31 5 24 11Z"/><path class="n" d="M17 14q7 5 14 0"/><path class="h" d="M12 20q0-7 6-8-3 4-2 11Z"/><path class="ln mv2" d="M39 5v6M36 8h6"/>',
  '🥕': '<path class="g" d="M5 24h38q-1 18-14 19H19Q6 42 5 24Z"/><path class="a" d="M9 24q4-7 10-4 5-5 10 0 6-3 10 4Z"/><path class="n" d="M9 30h30"/><path class="ln mv2" d="M44 6 30 21"/><ellipse class="b" cx="28.500" cy="22" rx="4" ry="2.600" transform="rotate(-45 28.500 22)"/><path class="h" d="M9 27q1 9 7 13-3-6-3-13Z"/>',
};
/** Рисунок нормы ухода по её значку; незнакомый — запасной, по тексту. */
export const рисунокУхода = (з, взять = раздача(ЗАПАС_УХОДА.length)) => `<svg class="dkl-care" viewBox="0 0 48 48" aria-hidden="true">${УХОД[з] || ЗАПАС_УХОДА[взять(з)]}</svg>`;

/* =====================================================================
   БЫТ · КОЛЬЦА СВОДКИ
   ===================================================================== */

// Знак внутри кольца, клетка 40×40: тарелка с паром, искра, месяц в подушке облака, капли.
const ЗНАКИ_СВОДКИ = {
  food: '<path class="s2 st" d="M14 9q-2.500-2.500 0-5M20 8q-2.500-3 0-6M26 9q-2.500-2.500 0-5"/><path class="s1" d="M5 17h30q-1 12-10 15H15Q6 29 5 17Z"/><path class="s2" d="M5 17q1-4 8-4 4-3 8 0 5-2 7 .5 6 0 7 3.500Z"/><path class="s3" d="M9 20q1 6 6 9"/><path class="s1" d="M13 33h14v2.500H13Z"/>',
  energy: '<path class="s1" d="M22.500 3 8 23h9l-2.500 14L31 16h-9.500Z"/><path class="s3" d="M20 9.500 13 20h6"/><path class="s2 st" d="M5 9l3 2.500M34 29l-3-2M33 7l-3 3M6 32l3-2.500"/>',
  sleep: '<path class="s1" d="M24 4a14.500 14.500 0 1 0 11 21A12 12 0 0 1 24 4Z"/><path class="s3" d="M17.500 8.500a11 11 0 0 0-5 13"/><path class="s2 st" d="M28 7h5l-5 6h5M34 16h3l-3 3.500h3"/>',
  wash: '<path class="s1" d="M20 3c6 8 10.500 13 10.500 20a10.500 10.500 0 0 1-21 0C9.500 16 14 11 20 3Z"/><path class="s3" d="M14 21q-.5 7 5 8.500"/><path class="s2 st" d="M33 8q3 4 0 6-3-2 0-6ZM6 10q2.500 3.500 0 5-2.500-1.500 0-5ZM35 29q2 3 0 4.300-2-1.300 0-4.300Z"/>',
};
/** Кольцо сводки: деления, жёлоб, дуга до доли, знак по смыслу посередине. */
export function кольцоСводки(знак, доля, взять = раздача(ЗАПАС_СВОДКИ.length)) {
  const p = Math.max(0, Math.min(100, +доля || 0)), дел = Array.from({ length: 24 }, (_, k) => {
    const а = k * 15 * Math.PI / 180, дл = k % 6 ? 2.6 : 5;
    return `M${ф(44 + 42 * Math.sin(а))} ${ф(44 - 42 * Math.cos(а))}L${ф(44 + (42 - дл) * Math.sin(а))} ${ф(44 - (42 - дл) * Math.cos(а))}`;
  }).join('');
  const а = p / 100 * Math.PI * 2;
  return `<svg class="dkl-ring" viewBox="0 0 88 88" aria-hidden="true"><path class="tk" d="${дел}"/><circle class="gr" cx="44" cy="44" r="31"/><circle class="gl" cx="44" cy="44" r="31"/>`
    + `<circle class="ar" cx="44" cy="44" r="31" pathLength="100" style="--len:${ф(p)}" transform="rotate(-90 44 44)"/><circle class="hi" cx="44" cy="44" r="33.500" pathLength="100" style="--len:${ф(p)}" transform="rotate(-90 44 44)"/>`
    + (p > 1 ? `<circle class="end" cx="${ф(44 + 31 * Math.sin(а))}" cy="${ф(44 - 31 * Math.cos(а))}" r="2.600"/>` : '')
    + `<circle class="dish" cx="44" cy="44" r="24"/><g class="sg" transform="translate(26.400 26.400) scale(.88)">${ЗНАКИ_СВОДКИ[знак] || ЗАПАС_СВОДКИ[взять(знак)]}</g></svg>`;
}

/* =====================================================================
   БЫТ · НЕБО СУТОК
   ===================================================================== */

// Цвет неба по часу: ночь, рассвет, день, закат. Время суток — цвет со смыслом, не тема.
const НЕБО = [[0, 20, 26, 62], [4.5, 30, 36, 84], [6, 92, 72, 122], [7.2, 214, 142, 118], [9, 128, 172, 216], [13, 146, 192, 232], [17, 136, 176, 214], [19, 222, 146, 100], [20.6, 104, 72, 122], [22, 32, 38, 86], [24, 20, 26, 62]];
export function цветНеба(час) {
  const ч = ((час % 24) + 24) % 24, k = НЕБО.findIndex(([h]) => h >= ч), б = НЕБО[k], а = НЕБО[Math.max(0, k - 1)];
  const д = б[0] === а[0] ? 0 : (ч - а[0]) / (б[0] - а[0]);
  return `rgb(${[1, 2, 3].map(i => Math.round(а[i] + (б[i] - а[i]) * д)).join(' ')})`;
}
const СОЛНЦЕ = '<svg viewBox="0 0 40 40"><path class="ray" d="M20 2v5M20 33v5M2 20h5M33 20h5M7.300 7.300l3.500 3.500M29.200 29.200l3.500 3.500M7.300 32.700l3.500-3.500M29.200 10.800l3.500-3.500"/><circle class="b" cx="20" cy="20" r="9.500"/><path class="h" d="M14 19a6.500 6.500 0 0 1 6-5"/></svg>';
const ЛУНА = '<svg viewBox="0 0 40 40"><path class="b" d="M25 5a15.500 15.500 0 1 0 10 22A13 13 0 0 1 25 5Z"/><circle class="k" cx="13" cy="22" r="2.200"/><circle class="k" cx="19" cy="29" r="1.500"/><circle class="k" cx="14.500" cy="15" r="1.200"/></svg>';
const ОБЛАКО = '<svg viewBox="0 0 44 20"><path d="M8 18a6 6 0 0 1 .5-12A9 9 0 0 1 25 5a7 7 0 0 1 10 5 4.200 4.200 0 0 1 0 8Z"/></svg>';
/** Небо последних суток: цвет каждого часа, солнце в полдень, луна в полночь, звёзды и облака на своих местах. */
export function небоСуток(от, сейчас) {
  const Ч = 36e5, час = (t) => (t / Ч) % 24, x = (t) => ф((t - от) / (сейчас - от) * 100);
  const стопы = Array.from({ length: 33 }, (_, k) => от + (сейчас - от) * k / 32).map(t => `${цветНеба(час(t))} ${x(t)}%`).join(',');
  const ставить = (h, класс, что, верх) => {
    for (let t = Math.floor(от / Ч / 24) * 24 * Ч + h * Ч; t <= сейчас; t += 24 * Ч) if (t >= от && +x(t) > 3 && +x(t) < 97) return `<i class="${класс}" style="left:${x(t)}%;top:${верх}px">${что}</i>`;
    return '';
  };
  const звёзды = [[22.2, 9], [23, 24], [23.8, 7], [1.9, 11], [2.8, 27], [3.6, 8], [4.4, 21]].map(([h, y], k) => ставить(h, `star${k % 3 ? '' : ' is-big'}`, '', y)).join('');
  return `<i class="hud-life-day-sky" style="background-image:linear-gradient(90deg,${стопы})"></i><span class="dkl-heaven" aria-hidden="true">${звёзды}`
    + `${ставить(13, 'sun', СОЛНЦЕ, 3)}${ставить(.5, 'luna', ЛУНА, 5)}${ставить(10, 'cloud', ОБЛАКО, 9)}${ставить(16.2, 'cloud is-far', ОБЛАКО, 18)}`
    + `<svg class="hill" viewBox="0 0 100 20" preserveAspectRatio="none"><path class="h1" d="M0 20V11Q9 4 20 9T42 8 63 10 82 6 100 10V20Z"/><path class="h2" d="M0 20V15Q14 9 27 14T55 13 78 15 100 12V20Z"/></svg></span>`;
}

/* =====================================================================
   БЫТ · БИРКИ ГАРДЕРОБА
   ===================================================================== */

/** Люверс бирки: металлическое колечко в дырке картонки. */
export const ЛЮВЕРС = '<i class="dkl-eye" aria-hidden="true"></i>';

/* =====================================================================
   БОЙ · КОЛЬЦА
   ===================================================================== */

const точкаНа = (r, град) => [112 + r * Math.cos(град * Math.PI / 180), 112 + r * Math.sin(град * Math.PI / 180)];
/** Арена под бойцами: стеклянный круг, своя и чужая сторона, металлический обод с зарубками. */
export const АРЕНА = (() => {
  const зарубки = Array.from({ length: 72 }, (_, i) => { const [a, b] = точкаНа(i % 6 ? 119 : 116.5, i * 5), [c, d] = точкаНа(123, i * 5); return `M${ф(a)} ${ф(b)}L${ф(c)} ${ф(d)}`; }).join('');
  const клёпки = [45, 135, 225, 315].map(г => { const [x, y] = точкаНа(120, г); return `<circle class="rv" cx="${ф(x)}" cy="${ф(y)}" r="3.400"/><circle class="rv-h" cx="${ф(x - 1)}" cy="${ф(y - 1)}" r="1.100"/>`; }).join('');
  const сектор = (от, до) => { const [a, b] = точкаНа(114, от), [c, d] = точкаНа(114, до); return `M112 112L${ф(a)} ${ф(b)}A114 114 0 0 1 ${ф(c)} ${ф(d)}Z`; };
  return `<circle class="ar-face" cx="112" cy="112" r="114"/><path class="ar-ally" d="${сектор(125, 235)}"/><path class="ar-foe" d="${сектор(-55, 55)}"/>`
    + `<circle class="ar-rim" cx="112" cy="112" r="120"/><circle class="ar-rim2" cx="112" cy="112" r="115"/><circle class="ar-rim3" cx="112" cy="112" r="124.500"/><path class="ar-notch" d="${зарубки}"/>${клёпки}<circle class="ar-wave" cx="112" cy="112" r="34"/>`;
})();
// Щиток под бойцом: у своих круглый, у врага — с острыми гранями, у прочих — квадратный.
const ЩИТОК = { ally: 'M0-17A17 17 0 1 1 0 17 17 17 0 1 1 0-17Z', enemy: 'M0-20 6-14.500 14.500-14.500 14.500-6 20 0 14.500 6 14.500 14.500 6 14.500 0 20-6 14.500-14.500 14.500-14.500 6-20 0-14.500-6-14.500-14.500-6-14.500Z', neutral: 'M-12-16H12Q16-16 16-12V12Q16 16 12 16H-12Q-16 16-16 12V-12Q-16-16-12-16Z' };
export const щитокБойца = (сторона, x, y) => `<path class="plate" transform="translate(${ф(x)} ${ф(y)})" d="${ЩИТОК[сторона] || ЩИТОК.neutral}"/>`;

/** Пульс вместо полоски адреналина: чем выше уровень, тем выше и чаще зубцы; пройдено — до уровня. */
export function пульсАдреналина(уровень) {
  const зубцов = уровень >= 70 ? 7 : уровень >= 40 ? 5 : 3, h = 4 + уровень * .11, шаг = 200 / зубцов;
  const путь = 'M0 17' + Array.from({ length: зубцов }, (_, i) => { const x = i * шаг + шаг * .36; return `L${ф(x)} 17L${ф(x + 4)} ${ф(17 - h * .3)}L${ф(x + 7)} 17L${ф(x + 10)} ${ф(17 + h * .4)}L${ф(x + 14)} ${ф(17 - h)}L${ф(x + 18)} ${ф(17 + h * .55)}L${ф(x + 21)} 17`; }).join('') + 'L200 17';
  return `<svg class="dkl-ecg" viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true" style="--lv:${уровень}%"><path class="e-dim" d="${путь}"/><path class="e-on" d="${путь}"/><path class="e-run" pathLength="100" d="${путь}"/></svg>`;
}
/** Щит у строки укрытия. */
export const ЩИТ = '<svg class="dkl-shield" viewBox="0 0 24 28" aria-hidden="true"><path class="p" d="M12 1.500 22 5v8.500C22 20 17.500 24.500 12 26.500 6.500 24.500 2 20 2 13.500V5Z"/><path class="s" d="M12 1.500 22 5v8.500C22 20 17.500 24.500 12 26.500Z"/><path class="l" d="M12 5v18M5 11h14"/></svg>';
const БИТА = '<svg class="hud-ob-thing" viewBox="0 0 64 64" aria-hidden="true"><path d="M9 57.500l-3-3L30 25C36 16 46 6 53 5c4 0 6.500 2.500 6 6-1 7-11 17-20 23Z" fill="#c99a68" stroke="#6b4726" stroke-width="1.200" stroke-linejoin="round"/><path d="M13 55 43 25C51 18 57 12 58 8c1.500 7-10 19-19 26Z" fill="#9a6c40"/><path d="M34 23C41 15 47 9 52 8" fill="none" stroke="#f0d3a8" stroke-width="2" stroke-linecap="round"/><path d="M15 43l6 6M18.500 39l6 6M12 47l6 6" stroke="#3c2a1e" stroke-width="2.600" stroke-linecap="round"/><circle cx="7.500" cy="56.500" r="4" fill="#8a5c34" stroke="#5a3a1e"/></svg>';
const НОЖ = '<svg class="hud-ob-thing" viewBox="0 0 64 64" aria-hidden="true"><path d="M27 32 50 9c5-3 8-4 9-3 0 7-3 14-9 20L35 40Z" fill="#c9ced8" stroke="#3d4350" stroke-width="1.200" stroke-linejoin="round"/><path d="M35 40 50 26c6-6 9-13 9-20-2 9-8 17-27 31Z" fill="#8d95a5"/><path d="M31 30 50 11" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/><path d="M7 48 26 29l12 12-19 17c-4 3-8 2-11-1s-4-6-1-9Z" fill="#4a3f4c" stroke="#231c26" stroke-width="1.200" stroke-linejoin="round"/><path d="M9 48 26 31" stroke="#8a7a8c" stroke-width="1.600" stroke-linecap="round"/><g fill="#d9c08a" stroke="#4a3a1c" stroke-width=".7"><circle cx="29" cy="37" r="2.800"/><circle cx="21" cy="45" r="1.700"/><circle cx="14" cy="51" r="1.700"/></g></svg>';
/** Бита, дубинка и нож — рисунок для оружия; прочее рисует view-props.js. */
export const битаЛи = (что) => (/(?<![\p{L}])(?:нож(?:а|и|ом|ик|ичек)?|(?:pocket ?)?knife|knives)(?![\p{L}])/iu.test(что) ? НОЖ : /(?<![\p{L}])(?:бит[аеуы]|дубинк|baton|club|(?:baseball )?bat)(?![\p{L}]*[ао]к)/iu.test(что) ? БИТА : '');

/* =====================================================================
   ДНЕВНИК · ЗАКРЫТЫЙ БЛОГ
   ===================================================================== */

/** Навесной замок с объёмом: дужка отдельно — открывается вместе со скрытой записью. */
export const ЗАМОК = '<svg class="dkl-lock" viewBox="0 0 28 32" aria-hidden="true"><path class="arc" d="M8 15V10a6 6 0 0 1 12 0v5"/><path class="arc-h" d="M9 13V10a5 5 0 0 1 3.500-4.700"/><rect class="body" x="4" y="14" width="20" height="16" rx="4"/><path class="low" d="M4 24h20v2a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z"/><path class="hi" d="M7 16.500h14"/><path class="key" d="M14 19.500a2.200 2.200 0 0 1 1.100 4.100l.6 3.200h-3.400l.6-3.200a2.200 2.200 0 0 1 1.100-4.100Z"/></svg>';
/** Лист черновика с пером: рядом с «черновик сохранён». */
export const ЧЕРНОВИК = '<svg class="dkl-draft" viewBox="0 0 24 24" aria-hidden="true"><path class="pg" d="M4 3h11l4 4v14H4Z"/><path class="fd" d="M15 3v4h4"/><path class="ln" d="M7 11h8M7 14.500h6M7 18h4"/><path class="ok" d="M13 18l2.500 2.500L21 15"/></svg>';
/** Черта под шапкой записи: линейка с пером. */
export const ЧЕРТА_ПЕРА = '<span class="dkl-penline" aria-hidden="true"><svg viewBox="0 0 30 14"><path class="nib" d="M2 11.500C8 9 13 4 21 2.500c3-.5 6 0 7 1-2 1-3 3-6 5-5 3-12 3-20 3Z"/><path class="rib" d="M3 11.200C11 9.500 18 7 26 3.700"/></svg></span>';

/* =====================================================================
   СНЫ · ЛОВЕЦ
   ===================================================================== */

/** Бусины и роса на узлах плетения; те же точки, что у паутины (dreams.js). */
export function бусиныСети(seed) {
  const N = 8, сдвиг = (seed % 45) * Math.PI / 180, т = (r, j, k) => { const a = сдвиг + (k + j / 2) * 2 * Math.PI / N; return [ф(40 + r * Math.cos(a)), ф(40 + r * Math.sin(a))]; };
  const узлы = Array.from({ length: N }, (_, k) => { const [x, y] = т(33, 0, k); return `<circle class="lash" cx="${x}" cy="${y}" r="2.300"/>`; }).join('');
  const бус = [0, 3, 5].map((k, i) => { const [x, y] = т(24, 1, k); return `<circle class="gem g${i}" cx="${x}" cy="${y}" r="${i === 1 ? 2.6 : 2}"/><circle class="gem-h" cx="${ф(+x - .6)}" cy="${ф(+y - .7)}" r=".6"/>`; }).join('');
  const роса = [1, 2, 4, 6, 7].map((k, i) => { const [x, y] = т(15.5, 2, k); return `<circle class="dew" style="--k:${i}" cx="${x}" cy="${y}" r="1.100"/>`; }).join('');
  return узлы + бус + роса;
}
/** Обод: ивовый прут, обмотанный шнуром, и петля наверху. */
export const ОБОД = '<path class="loop" d="M40 5C35 0 36-9 40-9S45 0 40 5"/><circle class="ring" cx="40" cy="40" r="35"/><circle class="ring-l" cx="40" cy="40" r="36.300"/><circle class="wrap" cx="40" cy="40" r="35"/>';
/** Перо с прожилками: стержень, бородки, пух у основания, тёмный кончик. */
export const ПЕРО = '<svg class="hud-dv-quill" viewBox="0 0 20 52" aria-hidden="true"><path class="vane" d="M10 5C17 12 19 24 16.500 34L13.500 35 15 38C13.500 44 12 48 10 51 8 48 6.500 44 5 39L7.500 36 4 34.500C1 24 3 12 10 5Z"/><path class="tip" d="M15 38C13.500 44 12 48 10 51 8 48 6.500 44 5 39L10 41Z"/>'
  + '<path class="barb" d="M10 14 14.500 10.500M10 20l6.500-5M10 26l7.200-5.500M10 32l6.500-5M10 38l4-3M10 14 5.500 10.500M10 20 3.500 15M10 26 2.800 20.500M10 32 3.500 27M10 38l-4-3"/><path class="down" d="M10 7 6 3.500M10 7l4-3.500M10 9 5.500 7M10 9l4.500-2"/><path class="shaft" d="M10 2v47"/></svg>';
/** Месяц в углу карточки: лунный свет падает на обруч. */
export const ЛУННЫЙ_СВЕТ = '<svg class="dkl-moonlight" viewBox="0 0 60 60" aria-hidden="true"><path class="m" d="M35 9a20 20 0 1 0 15 28A17 17 0 0 1 35 9Z"/><circle class="s" cx="46" cy="14" r="1.500"/><circle class="s" cx="54" cy="25" r="1"/><circle class="s" cx="43" cy="24" r=".9"/></svg>';

/* =====================================================================
   ЗАПАСНЫЕ РИСУНКИ: слова нет в словаре — рисуется один из этих. Они не про
   что-то определённое: подходят любой записи и любой эпохе. Выбор — по хешу
   текста: при перерисовке тот же; соседи одного списка берут разные.
   ===================================================================== */

/** Раздача запасных в одном списке: взять(текст) → номер 0…n−1, без повторов, пока есть свободные. */
export function раздача(n) {
  let занято = new Set(), последний = -1;
  return (текст) => {
    if (занято.size >= n) занято = new Set(n > 1 ? [последний] : []);
    let i = hudHashSeed(String(текст ?? '').trim().toLowerCase()) % n;
    while (занято.has(i)) i = (i + 1) % n;
    занято.add(i); последний = i;
    return i;
  };
}
const вещь64 = (тело) => `<svg class="hud-ob-thing dkl-spare" viewBox="0 0 64 64" aria-hidden="true">${тело}</svg>`;
/** Незнакомое оружие: свёрток, футляр, ларец, скрутка, предмет под накидкой. */
export const ЗАПАС_ОРУЖИЯ = [
  '<path d="M6 47 44 9q6-4 11 1t1 11L18 59q-6 3-11-2t-1-10Z" fill="#a58c74" stroke="#4b3a2c" stroke-width="1.200" stroke-linejoin="round"/><path d="M11 55 53 13q3 3 2 7L18 58q-4 1-7-3Z" fill="#7b634d"/><path d="M10 47 46 11" stroke="#d8c3aa" stroke-width="2" stroke-linecap="round"/><path d="M15 38q5 1 9 5t6 9M33 20q5 1 9 5t5 8" fill="none" stroke="#ece0cf" stroke-width="2.600" stroke-linecap="round"/><path d="M27 48q7-1 8 5-6 3-8-5q1 8-5 10-2-6 5-10Z" fill="none" stroke="#ece0cf" stroke-width="2" stroke-linejoin="round"/><path d="M52 8q4 1 5 6M4 50q1 6 7 9" fill="none" stroke="#4b3a2c" stroke-width="1.300" stroke-linecap="round"/>',
  '<path d="M18 16C14 5 27 1 33 5s14 1 15 10" fill="none" stroke="#4a3b46" stroke-width="3.400" stroke-linecap="round"/><path d="M12 15h40l4 6v31q0 6-6 6H14q-6 0-6-6V21Z" fill="#6f5a68" stroke="#33272f" stroke-width="1.200" stroke-linejoin="round"/><path d="M8 40h48v12q0 6-6 6H14q-6 0-6-6Z" fill="#54434f"/><path d="M8 22h48v9q-11 9-24 9T8 31Z" fill="#8a7183" stroke="#33272f" stroke-width="1"/><path d="M12 32q9 6 20 6t20-6" fill="none" stroke="#d9c4d2" stroke-width="1.100" stroke-dasharray="2.600 2.200"/><rect x="27" y="33" width="10" height="12" rx="2.500" fill="#d3d0d8" stroke="#55505c" stroke-width="1"/><path d="M32 37v4" stroke="#55505c" stroke-width="2" stroke-linecap="round"/><path d="M14 18.500h36" stroke="#d9c4d2" stroke-width="1.400" stroke-linecap="round"/>',
  '<path d="M7 27Q8 11 32 11t25 16v5H7Z" fill="#a2764c" stroke="#4d3219" stroke-width="1.200" stroke-linejoin="round"/><path d="M7 31h50v22q0 3-3 3H10q-3 0-3-3Z" fill="#85603c" stroke="#4d3219" stroke-width="1.200"/><path d="M7 45h50v8q0 3-3 3H10q-3 0-3-3Z" fill="#694a2d"/><path d="M12 25q2-9 14-10" fill="none" stroke="#e2bd90" stroke-width="2" stroke-linecap="round"/><path d="M15 13q-3 6-3 18v25M49 13q3 6 3 18v25" fill="none" stroke="#c9ccd6" stroke-width="3.600"/><path d="M7 31h50" stroke="#c9ccd6" stroke-width="3"/><rect x="26" y="27" width="12" height="14" rx="3" fill="#dcdfe7" stroke="#565b69" stroke-width="1.100"/><circle cx="32" cy="33" r="1.900" fill="#3b3f4b"/><path d="M32 34v3.500" stroke="#3b3f4b" stroke-width="1.700" stroke-linecap="round"/>',
  '<path d="M6 20q0-6 6-6h40q6 0 6 6v26q0 6-6 6H12q-6 0-6-6Z" fill="#7e6c5a" stroke="#3c3027" stroke-width="1.200"/><path d="M6 38h52v8q0 6-6 6H12q-6 0-6-6Z" fill="#5f5143"/><path d="M10 14v38M54 14v38" stroke="#4a3d31" stroke-width="1.200"/><path d="M10.500 18.500h43" stroke="#d6c3ac" stroke-width="1.200" stroke-dasharray="3 2.400"/><path d="M22 14v38M42 14v38" stroke="#c79a6b" stroke-width="5"/><path d="M20.500 14v38M40.500 14v38" stroke="#ecc79c" stroke-width="1.100"/><rect x="17.500" y="28" width="9" height="9" rx="2" fill="none" stroke="#e3e2e8" stroke-width="2"/><rect x="37.500" y="28" width="9" height="9" rx="2" fill="none" stroke="#e3e2e8" stroke-width="2"/><path d="M22 33v5M42 33v5" stroke="#e3e2e8" stroke-width="1.600"/>',
  '<ellipse cx="32" cy="56" rx="25" ry="4.500" fill="#2a2430"/><path d="M32 8C20 9 20 20 16 32 13 42 8 48 7 54q6-3 10 1 5-4 9 1 6-4 11 0 5-5 10-1 5-4 10-1C55 46 51 42 48 32 44 20 44 9 32 8Z" fill="#77839c" stroke="#353c4d" stroke-width="1.200" stroke-linejoin="round"/><path d="M34 8q10 3 12 24 3 10 10 22-5-3-9 1-2-15-7-25T34 8Z" fill="#566078"/><path d="M29 11C21 16 22 28 17 40M31 14q-1 20-4 38M36 16q4 18 5 35" fill="none" stroke="#b7c1d6" stroke-width="1.500" stroke-linecap="round"/><path d="M21 26q11 5 22 0" fill="none" stroke="#e8d8b0" stroke-width="2.400" stroke-linecap="round"/><path d="M39 27l2 8M41 26.500l4 7" stroke="#e8d8b0" stroke-width="1.800" stroke-linecap="round"/>',
];
/** Незнакомая вещь гардероба: стопка ткани, чехол на вешалке, коробка, катушка с иглой, узел. Цвет — цвет вещи. */
const Т = 'color-mix(in srgb, var(--wc, #a39ba3) 88%, #fff)', Тт = 'color-mix(in srgb, var(--wc, #a39ba3) 72%, #17121a)', Тс = 'color-mix(in srgb, var(--wc, #a39ba3) 45%, #fff)', К = 'color-mix(in srgb, var(--wc, #a39ba3) 40%, #1d171f)';
export const ЗАПАС_ОДЕЖДЫ = [
  `<path d="M8 45q0-5 6-5h36q6 0 6 6t-6 6H14q-6 0-6-7Z" fill="${Тт}" stroke="${К}" stroke-width="1.200"/><path d="M10 32q0-6 6-6h33q6 0 6 6.500T49 40H15q-5 0-5-8Z" fill="${Т}" stroke="${К}" stroke-width="1.200"/><path d="M12 19q0-7 7-7h26q7 0 7 7t-6 7H18q-6 0-6-7Z" fill="${Тс}" stroke="${К}" stroke-width="1.200"/><path d="M18 16h27M16 30h30M15 44h31" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".8"/><path d="M52 19H30M55 33H27M56 46H24" stroke="${К}" stroke-width="1"/><path d="M29 8v48M35 8v48" stroke="#f2e9ee" stroke-width="2.200"/><path d="M32 12q-9-9-11-3t11 3q9-9 11-3t-11 3Z" fill="#f2e9ee" stroke="${К}" stroke-width=".9"/>`,
  `<path d="M32 13V9.500a3.500 3.500 0 1 1 3.500-3.500" fill="none" stroke="#c9ccd6" stroke-width="2.200" stroke-linecap="round"/><path d="M32 12 12 24q-2 2-2 5v28q0 3 3 3h38q3 0 3-3V29q0-3-2-5Z" fill="${Т}" stroke="${К}" stroke-width="1.200" stroke-linejoin="round"/><path d="M32 12 52 24q2 2 2 5v28q0 3-3 3H34Z" fill="${Тт}"/><path d="M32 14v46" stroke="#eef0f5" stroke-width="2.200" stroke-dasharray="2 1.600"/><rect x="29.500" y="24" width="5" height="8" rx="1.500" fill="#dfe2ea" stroke="#565b69" stroke-width=".8"/><path d="M15 27q-1 14 0 29M22 22q-2 18-1 35" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".6"/><rect x="38" y="42" width="11" height="8" rx="1" fill="${Тс}" stroke="${К}" stroke-width=".8"/>`,
  `<path d="M9 27v21q0 9 23 9t23-9V27Z" fill="${Т}" stroke="${К}" stroke-width="1.200"/><path d="M36 57q19-1 19-9V27H36Z" fill="${Тт}"/><path d="M6 19v8q0 9 26 9t26-9v-8Z" fill="${Тс}" stroke="${К}" stroke-width="1.200"/><ellipse cx="32" cy="19" rx="26" ry="9" fill="${Т}" stroke="${К}" stroke-width="1.200"/><path d="M27 10.500v17M37 10.500v17M27 35v21.500M37 35v21.500" stroke="#f2e9ee" stroke-width="2.400"/><path d="M32 18q-13-12-15-5t15 5q13-12 15-5t-15 5l-7 8M32 18l7 8" fill="none" stroke="#f2e9ee" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/><path d="M11 24q3 4 9 6" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".8"/>`,
  `<path d="M13 9h32v8H13ZM13 47h32v8H13Z" fill="#c79a6b" stroke="#5b3d22" stroke-width="1.200" stroke-linejoin="round"/><path d="M17 17h24v30H17Z" fill="${Т}" stroke="${К}" stroke-width="1.200"/><path d="M32 17h9v30h-9Z" fill="${Тт}"/><path d="M17 21l24 3M17 26l24 3M17 31l24 3M17 36l24 3M17 41l24 3" stroke="${Тс}" stroke-width="1.300"/><path d="M16 11.500h26" stroke="#f0cfa6" stroke-width="1.600" stroke-linecap="round"/><path d="M41 40q9 4 7 11t8 4" fill="none" stroke="${Т}" stroke-width="1.800" stroke-linecap="round"/><path d="M57 12 47 52" stroke="#dfe2ea" stroke-width="2.400" stroke-linecap="round"/><path d="M56.600 14.500 55.600 18.500" stroke="#50545f" stroke-width="1.100" stroke-linecap="round"/>`,
  `<path d="M32 22C14 24 5 38 8 49q2 9 24 9t24-9C59 38 50 24 32 22Z" fill="${Т}" stroke="${К}" stroke-width="1.200"/><path d="M36 22c15 3 23 16 20 27q-2 9-22 9 12-15 2-36Z" fill="${Тт}"/><path d="M32 22C26 19 18 8 11 12q-3 7 9 10-9 2-7 8 9 2 19-8Zm0 0c6-3 14-14 21-10q3 7-9 10 9 2 7 8-9 2-19-8Z" fill="${Тс}" stroke="${К}" stroke-width="1.100" stroke-linejoin="round"/><ellipse cx="32" cy="22" rx="5" ry="4.200" fill="${Т}" stroke="${К}" stroke-width="1.100"/><path d="M27 29Q17 36 14 47M31 30q-3 11-3 25" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".65"/>`,
];
export const запаснаяВещь = (список, i) => вещь64(список[i]);
/** Незнакомая норма ухода: кубики, подвеска, тёплая подушечка, коробочка со звёздами. */
export const ЗАПАС_УХОДА = [
  '<path class="g" d="M5 25h18v18H5Z"/><path class="a" d="M25 25h18v18H25Z"/><path class="b" d="M15 6h18v18H15Z"/><path class="w" d="M18 9h12v12H18ZM8 28h12v12H8Z"/><path class="n" d="M28 28h12v12H28Z"/><path class="a mv2" d="M24 11l1.300 2.700 3 .4-2.200 2.100.5 3-2.600-1.400-2.600 1.400.5-3-2.200-2.100 3-.4Z"/><circle class="b" cx="14" cy="34" r="3.600"/><path class="h" d="M27 27h14v2H27Z"/>',
  '<path class="n" d="M24 2v7M7 12q17-6 34 0M7 12v9M18 9.500V22M30 9.500V19M41 12v11"/><circle class="a" cx="7" cy="26" r="5"/><path class="g mv2" d="M13 32a4.500 4.500 0 0 1 1-8.800 5 5 0 0 1 9 .5 4 4 0 0 1 0 8.300Z"/><path class="b" d="M30 19 32 24l5 .5-3.800 3.300 1.200 5L30 30.200l-4.400 2.600 1.200-5L23 24.500l5-.5Z"/><circle class="c" cx="41" cy="28" r="5"/><path class="h" d="M4 25q0-3 3-3-1 1-1 4Z"/><path class="n" d="M10 41q14 4 28 0"/>',
  '<path class="g" d="M9 13q15-5 30 0 5 11 0 23-15 5-30 0-5-12 0-23Z"/><path class="a" d="M12 16q12-3.500 24 0 3.500 8.500 0 17-12 3.500-24 0-3.500-8.500 0-17Z"/><path class="n" d="M14 18.500q10-2.500 20 0 2.500 6 0 12-10 2.500-20 0-2.500-6 0-12Z"/><circle class="c" cx="24" cy="24.500" r="3.200"/><path class="b" d="M7 12l-3-5 6 2ZM41 12l3-5-6 2ZM7 37l-3 5 6-2ZM41 37l3 5-6-2Z"/><path class="h" d="M13 18q5-2 9-1.500-5 1.500-7 6Z"/>',
  '<path class="b" d="M7 22h34v20q0 3-3 3H10q-3 0-3-3Z"/><path class="a" d="M7 22h34v11H7Z"/><path class="g" d="M4 16q0-3 3-3h34q3 0 3 3v7H4Z"/><path class="w" d="M20 13h8v32h-8Z"/><path class="c mv2" d="M24 13Q14 1 11 7t13 6Q34 1 37 7t-13 6Z"/><path class="h" d="M7 15h11v2H7Z"/><path class="w" d="M13 34l1 2 2.200.3-1.600 1.500.4 2.200-2-1-2 1 .4-2.200-1.600-1.500 2.200-.3ZM35 34l1 2 2.200.3-1.600 1.500.4 2.200-2-1-2 1 .4-2.200-1.600-1.500 2.200-.3Z"/>',
];
/** Незнакомая игрушка снимка: бумажный кораблик, юла, пирамидка, кубики. */
const ЗАПАС_ИГРУШЕК = [
  '<path class="b" d="M14 68h92l-17 32q-2 4-7 4H38q-5 0-7-4Z"/><path class="a" d="M18 70h84L87 98q-1 3-5 3H38q-4 0-5-3Z"/><path class="c" d="M60 14 92 68H28Z"/><path class="w" d="M60 21v44H34Z"/><path class="a" d="M60 21l26 44H60Z"/><path class="b" d="M18 70l24-2 18 18 18-18 24 2-24 13H42Z"/><path class="n" d="M60 24v40M36 63h48M42 90h36"/><path class="h" d="M24 73h16l6 6H27Z"/>',
  '<path class="b" d="M57 10h6v26h-6Z"/><circle class="a" cx="60" cy="13" r="7"/><path class="b" d="M20 58Q22 36 60 34t40 24q-4 22-34 40l-6 8-6-8Q24 80 20 58Z"/><path class="a" d="M23 57Q26 39 60 37t37 20q-37 11-74 0Z"/><path class="c" d="M24 62q36 11 72 0-3 9-10 16-26 8-52 0-7-7-10-16Z"/><path class="n" d="M27 58q33 9 66 0"/><circle class="w" cx="42" cy="50" r="4"/><circle class="w" cx="60" cy="52.500" r="4"/><circle class="w" cx="78" cy="50" r="4"/><path class="h" d="M30 50q8-9 24-10-12 5-15 12Z"/>',
  '<rect class="b" x="20" y="82" width="80" height="21" rx="10"/><rect class="a" x="22" y="83" width="76" height="17" rx="8.500"/><rect class="b" x="28" y="62" width="64" height="20" rx="10"/><rect class="c" x="30" y="63" width="60" height="16" rx="8"/><rect class="b" x="36" y="43" width="48" height="19" rx="9.500"/><rect class="a" x="38" y="44" width="44" height="15" rx="7.500"/><circle class="b" cx="60" cy="31" r="14"/><circle class="w" cx="60" cy="31" r="11.500"/><path class="n" d="M32 92h56M38 71h44M45 51.500h30"/><path class="h" d="M27 88h30v3H27ZM35 67h22v3H35ZM43 47h16v2.500H43ZM52 27q3-5 8-5-4 3-5 8Z"/>',
  '<path class="b" d="M18 62h40v42H18ZM62 62h40v42H62ZM40 18h40v42H40Z"/><path class="a" d="M21 65h34v36H21Z"/><path class="c" d="M65 65h34v36H65Z"/><path class="a" d="M43 21h34v36H43Z"/><path class="n" d="M25 69h26v28H25ZM69 69h26v28H69ZM47 25h26v28H47Z"/><circle class="w" cx="38" cy="83" r="8"/><path class="w" d="M82 73l9 9-9 9-9-9Z"/><path class="w" d="M60 29l3 6.500 7 .8-5.200 4.700 1.500 7L60 44.500 53.700 48l1.500-7L50 36.300l7-.8Z"/><path class="h" d="M43 21h34v3H43ZM21 65h34v3H21ZM65 65h34v3H65Z"/>',
];
const ЗАПАС_СВОДКИ = [
  '<circle class="s1" cx="20" cy="20" r="10"/><path class="s3" d="M14 17q2-4 6-4"/><path class="s2 st" d="M20 4v3M20 33v3M4 20h3M33 20h3"/>',
  '<path class="s1" d="M20 4 34 20 20 36 6 20Z"/><path class="s2" d="M20 4 34 20H20Z"/><path class="s3" d="M12 19l7-8"/><path class="s2 st" d="M5 8l3 3M35 32l-3-3"/>',
  '<path class="s1" d="M6 24q7-11 14-4t14-4v8q-7 11-14 4t-14 4Z"/><path class="s3" d="M9 24q5-6 10-1"/><path class="s2 st" d="M6 14q7-8 14-3t14-3"/>',
  '<path class="s1" d="M8 32V20h6v12ZM17 32V13h6v19ZM26 32V7h6v25Z"/><path class="s3" d="M10 23v6M19 16v12"/><path class="s2 st" d="M6 36h28"/>',
];
/** Незнакомый образ сна — отвлечённый знак на бусине: спираль, круги, лепестки, облачко нитей, грани, дорожка точек. */
const ЗАПАС_СНОВ = [
  'M12 12a2 2 0 0 1 4 0 5 5 0 0 1-10 0 8 8 0 0 1 16 0', 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M12 12C6 9 7 3 12 3s6 6 0 9Zm0 0c6 3 5 9 0 9s-6-6 0-9ZM4 12h4M16 12h4',
  'M3 9q4.500-5 9 0t9 0M3 15q4.500-5 9 0t9 0', 'M12 3 20 9 17 20H7L4 9ZM12 3v17M4 9l8 4 8-4', 'M4 19 9 13 15 16 19 5M9 13 7 6M15 16l5 3',
];
export const знакСна = (i, класс = '') => `<svg class="hud-v-ico ${класс}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ЗАПАС_СНОВ[i]}"/></svg>`;
export const СКОЛЬКО_ЗАПАСНЫХ = { оружие: ЗАПАС_ОРУЖИЯ.length, одежда: ЗАПАС_ОДЕЖДЫ.length, уход: ЗАПАС_УХОДА.length, игрушки: ЗАПАС_ИГРУШЕК.length, сводка: ЗАПАС_СВОДКИ.length, сны: ЗАПАС_СНОВ.length };

/** Рисунок оружия по названию: популярное — decor-weapons.js, бита и нож — свои, прочее знакомое — из view-props.js, незнакомое — запасное. */
export function рисунокОружия(что, взять = раздача(ЗАПАС_ОРУЖИЯ.length)) {
  // «Ножка стула» — не нож: слово убираем, чтобы словарь вещей не нашёл в нём клинок.
  const слова = String(что ?? '').replace(/(?<![\p{L}])ножк\p{L}*/giu, ' ');
  // Марки и редкие названия — к своему виду.
  const имя = слова.replace(/(?<![\p{L}])(?:глок|беретт|макаров|парабеллум|маузер|glock|beretta|(?:hand)?gun(?![\p{L}]))\p{L}*/giu, ' пистолет ').replace(/(?<![\p{L}])(?:стилет|финк|заточк|stiletto|switchblade)\p{L}*/giu, ' кинжал ');
  return оружиеРисунком(слова) || битаЛи(имя) || (знакомаяВещь(имя) ? рисунокВещи(имя, 'dagger') : запаснаяВещь(ЗАПАС_ОРУЖИЯ, взять(что)));
}
/** Рисунок вещи гардероба: одежда или предмет по слову, незнакомое — запасное. */
// Рисунки одежды разной длины и стоят в своём поле по-разному (шорты вверху, кеды внизу). Здесь — на сколько
// процентов сдвинуть рисунок вбок и вверх, чтобы на лежащей бирке он встал ровно посередине (измерено по контурам).
const СЕРЕДИНА_ВЕЩИ = new Map(('dress 0 -9,dressOpen 0 -9,skirt 0 0,pants 0 -8,shorts 0 9,tee 0 -4,sweater 0 -2,hoodie 0 -2,shirt 0 -2,jacket 0 -1,coat 0 -8,stockings 0 -7,socks 0 6,'
  + 'scarf 0 0,tie 0 -5,belt 0 -4,armor 0 -3,jumpsuit 0 -8,apron 0 -4,gloves 0 2,heels 0 -8,boots 0 1,sneakers 0 -18,shoes 0 -20,bag 0 -7,hat 0 -13,cap 0 -5,'
  + 'box 0 -8,helmet 0 -4,crown 0 -1,folded 0 -8,mask 0 -18,watch 0 -1,glasses 0 -26,pouch 0 -10,vest 0 -2,tank 0 -1,earrings 0 -3,necklace 0 -3,choker 0 -3,'
  + 'ring 0 -3,bracelet 0 -3,bow 0 -3,flower 0 -3,umbrella 0 -3,gown 0 -9,weddingdress 0 -5,sheath 0 -8,minidress 0 2,shirtdress 0 -8,sundress 0 -9,'
  + 'knitdress 0 -4,kirtle 0 -9,kimono 0 -8,qipao 0 -4,maid 0 -3,tutu 0 1,toga 4 -9,kiddress 0 3,miniskirt 0 14,pencilskirt 0 -3,pleatedskirt 0 8,'
  + 'maxiskirt 0 -10,slitskirt 0 -10,tieredskirt 0 -6,tulleskirt 0 -2,kilt 0 8,widepants 0 -9,leggings 0 -9,joggers 0 -5,cargopants 0 -8,breeches 0 3,'
  + 'harempants 0 -6,dungarees 0 -8,romper 0 1,snowsuit 0 -5,catsuit 0 -8,kigurumi 0 -5,suit 0 -7,tuxedo 0 -7,skirtsuit 0 -8,tracksuit 0 -5,sailor 0 -4,'
  + 'uniform 0 0,pyjamas 0 -8,labcoat 0 -8,puffer 0 3,furcoat 0 -7,cloak 0 -5,capelet 0 6,poncho 0 2,raincoat 0 -5,parka 0 -5,biker 0 3,zipjacket 0 2,denimjacket 0 3,bomber 0 2,'
  + 'cardigan 0 -3,croptop 0 12,blouse 0 -1,poloshirt 0 -1,turtleneck 0 3,offshoulder 0 -2,kidtee 0 -4,tunic 0 -4,chainmail 0 -6,tabard 0 -5,gambeson 0 -1,'
  + 'doublet 0 4,knighthelm 0 -3,hood 0 -3,hennin 0 -3,veil 0 -3,gauntlets 0 0,greaves 0 -6,poulaines 0 -4,shield 0 -3,sword 0 -18,quiver 0 -13,'
  + 'coinpouch 0 -3,laurel 0 -3,brooch 0 -3,sleepsuit 0 -6,babybody 0 0,bib 0 2,booties 0 -3,bonnet 0 -3,pacifier 0 -3,teddy 0 -2,baseballcap 0 -3,'
  + 'beret 0 -3,tophat 0 -3,bucket 0 -3,cowboyhat 0 -3,witchhat 0 -2,santahat 0 -3,turban 0 -3,ears 0 -3,horns 0 -3,headphones 0 -3,headband 0 -3,'
  + 'hairclip 0 -3,sandals 0 -3,flipflops 0 -3,slippers 0 -3,ankleboots 0 -3,kneeboots 0 -2,flats 0 -9,skates 0 -3,pearls 0 -3,cross 0 -3,pocketwatch 0 -3,'
  + 'medal 0 -2,sunglasses 0 -13,facemask 0 -3,backpack 0 -2,clutch 0 -7,tote 0 -3,beltbag 0 -15,bowtie 0 -8,suspenders 0 -9,shawl 0 -6,mittens 0 1,fan 0 -3,'
  + 'cane 0 -30,staff -1 -20,wings 0 -3,tail 0 -3,legwarmers 0 -3,harness 0 -3,handkerchief 0 0,robe 0 -8,hanky -1 -4,bandage 0 -4,eyepatch 0 -3,'
  + 'blindfold 0 -9,armband 0 -3').split(',').map(x => { const [вид, вбок, вверх] = x.split(' '); return [вид, `--wx:${вбок}%;--wy:${вверх}%;`]; }));
export function рисунокОдежды(что, взять = раздача(ЗАПАС_ОДЕЖДЫ.length)) {
  // Фата и вуаль рисуются своей вуалью (clothes-art-sp.js), а не шарфом с бахромой.
  const вид = вещьРисунком(String(что ?? ''), 'dkl-w').вид, одежда = !/^(?:cover|empty)$/.test(вид);
  if (!одежда && !знакомаяВещь(что)) return запаснаяВещь(ЗАПАС_ОДЕЖДЫ, взять(что));
  const рис = рисунокВещи(что, 'box');
  return рис.includes('hud-ob-wear') ? рис.replace('style="', `style="${СЕРЕДИНА_ВЕЩИ.get(вид) || ''}`) : рис;
}

/** Значки без темы: этап боя, выдержка, дело дня, запись дневника, вид сна — когда слова нет в словаре. */
export const ЗАПАСНЫЕ_ЗНАКИ = ['diamond', 'target', 'hourglass', 'sparkle', 'pin'];
/** Раздача запасных значков в одном списке: взять(текст) → имя значка из view-icons.js. */
export const запаснойЗначок = () => { const взять = раздача(ЗАПАСНЫЕ_ЗНАКИ.length); return (т) => ЗАПАСНЫЕ_ЗНАКИ[взять(т)]; };
/** Настроение записи блога, которого словарь не знает: значок и оттенок — ни добрые, ни злые. */
export const ЗАПАС_НАСТРОЕНИЙ = [['book', 200], ['scroll', 42], ['pin', 275], ['frame', 160], ['diamond', 318]];
