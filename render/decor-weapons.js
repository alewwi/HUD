// hud-manager/render/decor-weapons.js
//
// Рисунки оружия для блока «Бой» (render/decor-life.js, рисунокОружия).
// Квадрат 64×64, цвета — настоящих материалов, поэтому одинаковы на любой
// теме. Рисуется только сама вещь: ни рук, ни лиц.

const О = 'stroke="#23262e" stroke-width="1.200" stroke-linejoin="round"';
const РУЧКА = '#6b4329', РУЧКА_Т = '#45291a', СТАЛЬ = '#aeb7c4', СТАЛЬ_Т = '#737d8d', ТЁМН = '#3c434f', ЧЁРН = '#262b34', ЛАТУНЬ = '#d9ad52', ЛАТУНЬ_Т = '#9a7029';
const блик = (d, w = 1.6) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${w}" stroke-linecap="round"/>`;

const РИСУНКИ = {
  // Четыре кольца в ряд и упор снизу.
  knuckles: `<path fill-rule="evenodd" d="M5 27a8.500 8.500 0 0 1 14.500-6 8.500 8.500 0 0 1 12.500-1.500A8.500 8.500 0 0 1 44.500 21 8.500 8.500 0 0 1 59 27c0 5-2.500 7-4 10-2 5-3 13-10 14H19c-7-1-8-9-10-14-1.500-3-4-5-4-10Zm8.500-4.500a4.800 4.800 0 1 0 0 9.600 4.800 4.800 0 0 0 0-9.600Zm12.300-1.300a4.800 4.800 0 1 0 0 9.600 4.800 4.800 0 0 0 0-9.600Zm12.400 0a4.800 4.800 0 1 0 0 9.600 4.800 4.800 0 0 0 0-9.600Zm12.300 1.300a4.800 4.800 0 1 0 0 9.600 4.800 4.800 0 0 0 0-9.600ZM19 38.500c1 3 1.500 5.500 4 5.500h18c2.500 0 3-2.500 4-5.500-8 2-18 2-26 0Z" fill="${ЛАТУНЬ}" ${О}/><path d="M12 42c1.500 5 3 8 7 9h26c4-1 5.500-4 7-9-2 3-4 5-8 5H20c-4 0-6-2-8-5Z" fill="${ЛАТУНЬ_Т}"/>${блик('M8 24q1.500-4 5-4.500M21.500 21q2-2.500 5-2.500M34.500 19.500q2-1.500 5-.5M48.500 21q3-1 5.500 1')}`,
  // Ребристое тело, чека с кольцом, рычаг.
  grenade: `<path d="M26 15h12v8H26Z" fill="${СТАЛЬ_Т}" ${О}/><path d="M32 21c12 0 18 8 18 19S42 60 32 60 14 51 14 40s6-19 18-19Z" fill="#6d8050" ${О}/><path d="M36 21.500c9 1.500 14 9 14 18.500 0 11-8 20-18 20 9-6 12-26 4-38.500Z" fill="#4a5a36"/><path d="M16 32h32M14 41h36M16 50h32M23 23.500q-5 17 0 34M32 21v39M41 23.500q5 17 0 34" fill="none" stroke="#2f3a22" stroke-width="1.800"/><path d="M24 15q0-6 8-6h9q8 1 10 9l3 13-4 1-4-12q-1-4-5-4H24Z" fill="${СТАЛЬ}" ${О}/><circle cx="15" cy="14" r="6.500" fill="none" stroke="${ЛАТУНЬ}" stroke-width="2.600"/><path d="M21 14h6" stroke="${ЛАТУНЬ_Т}" stroke-width="2.400" stroke-linecap="round"/>${блик('M19 33q2-6 7-8', 2)}`,
  // Коробочка с двумя контактами и дугой разряда.
  taser: `<path d="M20 20h24q3 0 3 3l-2 34q0 4-4 4H23q-4 0-4-4l-2-34q0-3 3-3Z" fill="${ТЁМН}" ${О}/><path d="M36 20h8q3 0 3 3l-2 34q0 4-4 4h-7Z" fill="${ЧЁРН}"/><path d="M19 12h7v9h-7ZM38 12h7v9h-7Z" fill="${СТАЛЬ}" ${О}/><path d="M26 12l4-5 1 6 3-7 1 7 3-3" fill="none" stroke="#8fd8ff" stroke-width="4.500" stroke-opacity=".4" stroke-linejoin="round"/><path d="M26 12l4-5 1 6 3-7 1 7 3-3" fill="none" stroke="#e8f8ff" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"/><rect x="27" y="27" width="10" height="7" rx="2" fill="#e2574c" ${О}/><path d="M23 41h18M23 46h18M23 51h17" stroke="#6b7484" stroke-width="1.800" stroke-linecap="round"/><path d="M33.500 28l-3 3h2.500l-1 2.500 3-3h-2.500Z" fill="#fff"/>${блик('M21 25l1.500 28')}`,
  revolver: `<path d="M4 19h32v9H4Z" fill="${СТАЛЬ}" ${О}/><path d="M4 24h32v4H4Z" fill="${СТАЛЬ_Т}"/><path d="M5 16h4v3H5Z" fill="${ЧЁРН}"/><path d="M34 15h14l6 5v10l-8 3H32V19Z" fill="${СТАЛЬ_Т}" ${О}/><rect x="31" y="16.500" width="15" height="15" rx="3" fill="${СТАЛЬ}" ${О}/><path d="M33 20.500h11M33 24h11M33 27.500h11" stroke="${ТЁМН}" stroke-width="1.500"/><path d="M49 16l4-6 4 2-3 8Z" fill="${ЧЁРН}"/><path d="M46 31l9-3c1 10 7 16 6 25q-1 6-7 5-6 0-7-7-1-10-5-16Z" fill="${РУЧКА}" ${О}/><path d="M55 28c1 10 7 16 6 25q-1 5-5 5c1-10-4-18-4-29Z" fill="${РУЧКА_Т}"/><path d="M31 32c0 8 4 10 11 9" fill="none" stroke="${ТЁМН}" stroke-width="2.600" stroke-linecap="round"/><path d="M37 32q-1 4 1 6" fill="none" stroke="${СТАЛЬ_Т}" stroke-width="2" stroke-linecap="round"/>${блик('M7 21h22M34 18.500h8')}`,
  rifle: `<g transform="rotate(-24 32 34)"><path d="M-2 28h34v4H-2Z" fill="${СТАЛЬ_Т}" ${О}/><path d="M14 31h22v5H16Z" fill="${РУЧКА}" ${О}/><path d="M32 26h14v10H32Z" fill="${ТЁМН}" ${О}/><path d="M46 27l18 7v11l-13-6q-3 7-7 6l1-9Z" fill="${РУЧКА}" ${О}/><path d="M50 32l14 7v6l-13-6Z" fill="${РУЧКА_Т}"/><path d="M26 19h20v5H26Z" fill="${ЧЁРН}" ${О}/><path d="M31 24v3M41 24v3" stroke="${ЧЁРН}" stroke-width="2.400"/><path d="M36 36q0 6 6 5" fill="none" stroke="${ТЁМН}" stroke-width="2"/>${блик('M1 29.500h28M28.500 20.500h12', 1.2)}</g>`,
  autogun: `<g transform="rotate(-14 32 32)"><path d="M0 26h20v4H0Z" fill="${СТАЛЬ_Т}" ${О}/><path d="M12 23h16v10H12Z" fill="${РУЧКА}" ${О}/><path d="M26 21h24v12H26Z" fill="${ТЁМН}" ${О}/><path d="M50 23l13 2v11l-13-5Z" fill="${РУЧКА}" ${О}/><path d="M29 33h9q-1 12-9 19l-7-4q7-7 7-15Z" fill="${ЧЁРН}" ${О}/><path d="M42 33h7l3 14h-7Z" fill="${РУЧКА_Т}" ${О}/><path d="M3 21h3v5H3ZM30 18h8v3h-8Z" fill="${ЧЁРН}"/><path d="M38 33q0 5 5 5" fill="none" stroke="${СТАЛЬ_Т}" stroke-width="1.800"/>${блик('M29 24h17M2 27.500h9', 1.2)}</g>`,
  shotgun: `<g transform="rotate(-24 32 34)"><path d="M-2 24h40v4.500H-2Z" fill="${СТАЛЬ}" ${О}/><path d="M-2 28.500h36V33H-2Z" fill="${СТАЛЬ_Т}" ${О}/><path d="M10 31h16v6H10Z" fill="${РУЧКА}" ${О}/><path d="M13 32v4M17 32v4M21 32v4" stroke="${РУЧКА_Т}" stroke-width="1.500"/><path d="M34 23h14v12H34Z" fill="${ТЁМН}" ${О}/><path d="M48 25l16 8v12l-14-8q-2 6-6 5v-7Z" fill="${РУЧКА}" ${О}/><path d="M50 31l14 8v6l-14-8Z" fill="${РУЧКА_Т}"/><path d="M37 35q0 6 6 5" fill="none" stroke="${ТЁМН}" stroke-width="2"/>${блик('M1 25.500h30', 1.2)}</g>`,
  // Прямой клинок с долом, гарда, оплётка, навершие.
  sword: `<g transform="rotate(42 32 32)"><path d="M28 -4 32 -11 36 -4V40h-8Z" fill="${СТАЛЬ}" ${О}/><path d="M32 -11 36 -4V40h-4Z" fill="${СТАЛЬ_Т}"/><path d="M32 0v36" stroke="#e9eef5" stroke-width="1.500"/><path d="M17 39q15 4 30 0l1 5q-16 4-32 0Z" fill="${ЛАТУНЬ}" ${О}/><path d="M29 44h6v18h-6Z" fill="${РУЧКА}" ${О}/><path d="M29 49l6-2M29 54l6-2M29 59l6-2" stroke="#d8b48a" stroke-width="1.300"/><circle cx="32" cy="66" r="4.500" fill="${ЛАТУНЬ}" ${О}/>${блик('M30 0v34', 1.1)}</g>`,
  katana: `<path d="M23 43C38 32 49 19 57 3c3 15-12 34-30 45Z" fill="#d5dce6" ${О}/><path d="M25 45.500C41 35 53 21 57 3c3 15-12 34-30 45Z" fill="${СТАЛЬ_Т}"/><path d="M27 43q8-3 11-9t8-9 7-11" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.300"/><ellipse cx="24" cy="46" rx="8" ry="4" transform="rotate(48 24 46)" fill="${ЛАТУНЬ}" ${О}/><path d="M20 45l6 6-14 12q-4 1-6-2-1-3 1-5Z" fill="#7a2f3a" ${О}/><path d="M17 48l5 6M13 51.500l5 6M9 55l5 5.500" stroke="#f0d9b5" stroke-width="2"/>`,
  machete: `<path d="M22 38 49 9q7-6 11-3 3 6-5 17L31 46Z" fill="${СТАЛЬ}" ${О}/><path d="M31 46 55 23q8-11 5-17-2 9-10 17L26 42Z" fill="${СТАЛЬ_Т}"/><path d="M20 38l12 11-4 3-11-10Z" fill="${ЧЁРН}"/><path d="M17 41l11 11-12 10q-5 1-9-3t-2-8Z" fill="${РУЧКА}" ${О}/><circle cx="20" cy="49" r="1.800" fill="${ЛАТУНЬ}"/><circle cx="13" cy="55" r="1.800" fill="${ЛАТУНЬ}"/>${блик('M27 37 50 12')}`,
  axe: `<path d="M12 60 7 56 40 12l6 4Z" fill="${РУЧКА}" ${О}/><path d="M12 60l-2.500-2L43 14l3 2Z" fill="${РУЧКА_Т}"/><path d="M34 9q8 1 14-6 13 6 13 22 0 6-3 11-6-10-16-9-6 1-12-5Z" fill="${СТАЛЬ}" ${О}/><path d="M48 3q13 6 13 22 0 6-3 11-1-20-10-33Z" fill="#e6ebf2"/><path d="M34 9l8 6-3 12q-5 0-9-5Z" fill="${СТАЛЬ_Т}"/>`,
  hammer: `<path d="M9 61 4 56 35 22l6 6Z" fill="${РУЧКА}" ${О}/><path d="M9 61l-2.500-2.500L38 25l3 3Z" fill="${РУЧКА_Т}"/><path d="M22 14 32 4q3-2 5 0l22 22q2 3 0 5L49 41q-2 2-5 0L22 19q-2-2 0-5Z" fill="${СТАЛЬ_Т}" ${О}/><path d="M22 14 32 4q3-2 5 0l5 5-15 15-5-5q-2-2 0-5Z" fill="${СТАЛЬ}"/><path d="M54 21l5 5q2 3 0 5L49 41q-2 2-5 0l-5-5Z" fill="${ТЁМН}"/>${блик('M26 14l8-8')}`,
  crowbar: `<path d="M13 58 45 16q4-6 9-3t2 9" fill="none" stroke="#23262e" stroke-width="8" stroke-linecap="round"/><path d="M13 58 45 16q4-6 9-3t2 9" fill="none" stroke="#b8473d" stroke-width="5.500" stroke-linecap="round"/><path d="M53 20l7 1-4 7Z" fill="${СТАЛЬ}" ${О}/><path d="M8 57l8 6-9 1Z" fill="${СТАЛЬ}" ${О}/>${блик('M17 50 43 16')}`,
  // Баллончик с облачком.
  spray: `<path d="M21 26h22v31q0 5-5 5H26q-5 0-5-5Z" fill="#c8433c" ${О}/><path d="M35 26h8v31q0 5-5 5h-5Z" fill="#8d2a28"/><path d="M21 35h22v14H21Z" fill="#f4e7d2"/><path d="M32 37l5 9H27Z" fill="${ЧЁРН}"/><path d="M32 40v3" stroke="#f4e7d2" stroke-width="1.400" stroke-linecap="round"/><path d="M24 20h16l3 6H21Z" fill="${СТАЛЬ}" ${О}/><path d="M27 10h11v10H27Z" fill="${ЧЁРН}" ${О}/><path d="M23 13h4v3h-4Z" fill="${СТАЛЬ_Т}"/><g fill="#ffd9a6" fill-opacity=".85"><circle cx="17" cy="14" r="3"/><circle cx="11" cy="10" r="3.500"/><circle cx="10" cy="18" r="3.200"/><circle cx="4" cy="13" r="2.500"/></g>${блик('M24 29v28')}`,
  whip: `<path d="M22 44C40 46 58 40 57 25S38 8 32 17s4 18 13 13 4-15-4-12" fill="none" stroke="#23262e" stroke-width="5.500" stroke-linecap="round"/><path d="M22 44C40 46 58 40 57 25S38 8 32 17s4 18 13 13 4-15-4-12" fill="none" stroke="#8a5733" stroke-width="3.200" stroke-linecap="round"/><path d="M22 44C40 46 58 40 57 25S38 8 32 17" fill="none" stroke="#d2a071" stroke-width="1.200" stroke-dasharray="2 3"/><path d="M26 41 11 60q-3 2-6-.5t-1-6L21 38Z" fill="${РУЧКА_Т}" ${О}/><path d="M18 42l5 4M14 47l5 4M10 52l5 4" stroke="${ЛАТУНЬ}" stroke-width="1.800"/>`,
  // Бутылка с тряпичным фитилём.
  molotov: `<path d="M27 21h10v8c0 4 7 6 7 13v15q0 5-5 5H25q-5 0-5-5V42c0-7 7-9 7-13Z" fill="#5f8a63" fill-opacity=".9" ${О}/><path d="M20 44h24v13q0 5-5 5H25q-5 0-5-5Z" fill="#c98a35"/><path d="M27 14h10v9H27Z" fill="#efe3cf" ${О}/><path d="M32 1c1 5 7 6 6 12-1 4-4 5-6 5s-6-2-6-6c0-3 3-4 3-7 2 1 3 2 3 4 1-2 1-5 0-8Z" fill="#f08a2c"/><path d="M32 9c1 2 3 3 2.500 5.500-.5 2-1.500 2.500-2.500 2.500s-2.500-1-2.500-3 2-2.500 2.500-5Z" fill="#ffe08a"/>${блик('M24 42v14', 2)}`,
  shuriken: `<path fill-rule="evenodd" d="M32 2l6 21 24 9-22 6-8 24-7-22L2 32l22-8ZM32 26.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11Z" fill="${СТАЛЬ_Т}" ${О}/><path d="M32 2l6 21-6 2ZM62 32l-22 6-2-6ZM32 62l-7-22 7-1ZM2 32l22-8 1 7Z" fill="#dfe5ed"/>`,
  spear: `<path d="M5 62 2 59 44 17l3 3Z" fill="${РУЧКА}" ${О}/><path d="M41 15 49 8q6-5 13-6-1 7-6 13l-7 8Z" fill="${СТАЛЬ}" ${О}/><path d="M45 19 62 2q-1 7-6 13l-7 8Z" fill="${СТАЛЬ_Т}"/><path d="M38 18l8 8M35.500 20.500l8 8" stroke="#b8473d" stroke-width="2.600" stroke-linecap="round"/><path d="M37 26q-2 6-7 7M41 28q0 6-4 9" fill="none" stroke="#d9705f" stroke-width="1.800" stroke-linecap="round"/>`,
  halberd: `<path d="M8 63l-4-3L44 12l4 3Z" fill="${РУЧКА}" ${О}/><path d="M44 12 57 1l-5 16Z" fill="${СТАЛЬ}" ${О}/><path d="M42 14q-7-6-16-5 0 12 9 20 1-6 7-9Z" fill="${СТАЛЬ}" ${О}/><path d="M26 9q0 12 9 20l1.500-5Q29 18 26 9Z" fill="#e9eef5"/><path d="M46 20l12 7-8 1-7-4Z" fill="${СТАЛЬ_Т}" ${О}/>`,
  mace: `<path d="M9 62l-6-6 30-29 5 5Z" fill="${РУЧКА}" ${О}/><path d="M12 51l5 5M18 45l5 5" stroke="${ЛАТУНЬ}" stroke-width="2"/><path d="M42 2l4 7 8-3-1 8 9 2-6 6 5 7-8 1 1 8-8-3-4 7-5-6-7 3V31l-7-3 5-6-4-7 8-1V6l7 3Z" fill="${СТАЛЬ_Т}" ${О}/><circle cx="42" cy="21.500" r="10" fill="${СТАЛЬ}" ${О}/>${блик('M35.500 19q2-5 7-5.500', 2)}`,
  crossbow: `<path d="M29 14h6v46q-3 4-6 0Z" fill="${РУЧКА}" ${О}/><path d="M32 14h3v46q-1.500 2-3 2Z" fill="${РУЧКА_Т}"/><path d="M4 30C10 14 20 12 32 12s22 2 28 18" fill="none" stroke="#23262e" stroke-width="6" stroke-linecap="round"/><path d="M4 30C10 14 20 12 32 12s22 2 28 18" fill="none" stroke="#9a6236" stroke-width="3.600" stroke-linecap="round"/><path d="M4 30l28 8 28-8" fill="none" stroke="#efe3cf" stroke-width="1.500"/><path d="M32 2v38" stroke="${СТАЛЬ}" stroke-width="2.400"/><path d="M32-1l4 7h-8Z" fill="${СТАЛЬ}" ${О}/><path d="M35 46q7 1 6 8" fill="none" stroke="${ТЁМН}" stroke-width="2.600" stroke-linecap="round"/>`,
  club: `<path d="M9 62l-6-6 35-46q6-7 14-6 8 2 8 10 0 7-6 12Z" fill="${ТЁМН}" ${О}/><path d="M9 62l-3-3L54 12q5-4 6 2 0 7-6 12Z" fill="${ЧЁРН}"/><path d="M10 47l8 7M14 42l8 7M18 37l8 6" stroke="#7d8899" stroke-width="2" stroke-linecap="round"/>${блик('M33 22 45 10', 2)}`,
};

// Порядок важен: частное раньше общего («травматический пистолет» — пистолет).
const сл = (р) => new RegExp(`(?<![\\p{L}])(?:${р})`, 'iu');
const КОНЕЦ = '(?![\\p{L}])';
const СЛОВА = [
  [сл('кастет|свинчатк|brass knuckle|knuckle ?duster'), 'knuckles'],
  [сл(`гранат(?:а|ы|у|е|ой)${КОНЕЦ}|гранатомет|лимонк|grenade`), 'grenade'],
  [сл('электрошок|шокер|taser|stun ?gun|tazer'), 'taser'],
  [сл('коктейл\\p{L}* молотов|молотов|molotov'), 'molotov'],
  [сл('(?:перцов|газов)\\p{L}* (?:балл?он|спре)|балл?ончик|pepper ?spray|mace spray'), 'spray'],
  [сл('револьвер|наган|кольт|магнум|revolver|colt|magnum'), 'revolver'],
  [сл('автомат\\p{L}*|пулем[её]т|калаш|узи' + КОНЕЦ + '|ak-?47|machine ?gun|submachine|assault rifle|uzi'), 'autogun'],
  [сл('дробовик|обрез|двустволк|помпов|shotgun|sawn-?off'), 'shotgun'],
  [сл('винтовк|руж(?:ь|е)|карабин(?!\\p{L}*чик)|мушкет|снайперск|rifle|carbine|musket|sniper'), 'rifle'],
  [сл('катан|вакидза|katana|wakizashi'), 'katana'],
  [сл('мачете|тесак|machete|cleaver'), 'machete'],
  [сл(`меч(?:а|ом|и|у|е|ей)?${КОНЕЦ}|шпаг|рапир|сабл|палаш|клинок|sword|rapier|sab(?:er|re)${КОНЕЦ}`), 'sword'],
  [сл('алебард|глеф|бердыш|halberd|glaive|poleaxe'), 'halberd'],
  [сл('топор|секир|томагавк|(?:battle|hand|fire)?axe' + КОНЕЦ + '|hatchet|tomahawk'), 'axe'],
  [сл('булав(?![а-яё]*[кч])|кистен|палиц|моргенштерн|mace' + КОНЕЦ + '|flail|morning ?star'), 'mace'],
  [сл('молот(?:а|ом|ок|ка|ком|ки)?' + КОНЕЦ + '|кувалд|hammer'), 'hammer'],
  [сл('монтировк|фомк|лом(?:а|ом|ик|иком)?' + КОНЕЦ + '|арматур|crowbar'), 'crowbar'],
  [сл('кнут|плет(?:ь|и|ью)' + КОНЕЦ + '|хлыст|whip' + КОНЕЦ), 'whip'],
  [сл('сюрикен|метательн\\p{L}* зв[её]зд|shuriken|throwing star'), 'shuriken'],
  [сл('копь[её]|копья|пик[аиу]' + КОНЕЦ + '|дротик|гарпун|spear|lance' + КОНЕЦ + '|harpoon'), 'spear'],
  [сл('арбалет|crossbow'), 'crossbow'],
  [сл('дубинк|baton|nightstick|truncheon'), 'club'],
];
/** Рисунок оружия по слову; незнакомое — ''. */
export function оружиеРисунком(что) {
  const н = String(что ?? ''), н1 = СЛОВА.find(([rx]) => rx.test(н));
  return н1 ? `<svg class="hud-ob-thing" viewBox="0 0 64 64" aria-hidden="true">${РИСУНКИ[н1[1]]}</svg>` : '';
}
export const ВИДЫ_ОРУЖИЯ = Object.keys(РИСУНКИ);
