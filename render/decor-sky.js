// hud-manager/render/decor-sky.js
//
// Явления погоды для прогноза: град, метель, песчаная буря, радуга, жара,
// смерч и другие. Сцена 120×100 рисуется внутри неба (render/decor-world.js,
// кусокНеба), значок 24×24 — в строках прогноза, карточках и телефоне.
// Основной вид погоды (дождь, снег, ветер…) остаётся прежним: явление его
// только уточняет, поэтому прочие виды и телефон работают как раньше.

const знак = (тело) => `<svg viewBox="0 0 24 24" class="hud-fc-ico">${тело}</svg>`;
const ТУЧКА = '<path class="ic-cloud" d="M7.4 13.4h9a3.6 3.6 0 0 0 .3-7.2 5.3 5.3 0 0 0-10.2 1.1 3.2 3.2 0 0 0 .9 6.1Z"/>';
export const ЗНАКИ_ЯВЛЕНИЙ = {
  hail: знак(`${ТУЧКА}<circle class="ic-drop d1" cx="8" cy="18" r="1.300"/><circle class="ic-drop d2" cx="12.500" cy="20.500" r="1.300"/><circle class="ic-drop d3" cx="16.500" cy="17.500" r="1.300"/>`),
  sleet: знак(`${ТУЧКА}<path class="ic-drop d1" d="M8 16.500l-1.200 3.500"/><path class="ic-drop d3" d="M16.500 16.500l-1.200 3.500"/><path class="ic-flake f1" d="M12 16.500v4M10.300 17.500l3.400 2M13.700 17.500l-3.400 2"/>`),
  blizzard: знак('<path class="ic-gust g1" d="M3 7h9.500a2.300 2.300 0 1 0-2.300-2.300"/><path class="ic-gust g2" d="M3 11.500h14a2.300 2.300 0 1 1-2.300 2.300"/><path class="ic-flake f1" d="M6 15.500v4M4.300 16.500l3.400 2M7.700 16.500l-3.400 2"/><path class="ic-flake f2" d="M12 17.500v4M10.300 18.500l3.400 2M13.700 18.500l-3.400 2"/>'),
  snowfall: знак(`${ТУЧКА}<path class="ic-flake f1" d="M7.500 15.500v4M5.800 16.500l3.400 2M9.200 16.500l-3.400 2"/><path class="ic-flake f2" d="M12.500 18v4M10.800 19l3.400 2M14.200 19l-3.400 2"/><path class="ic-flake f1" d="M17.500 15.500v4M15.800 16.500l3.400 2M19.200 16.500l-3.400 2"/>`),
  gale: знак('<path class="ic-gust g1" d="M2.500 7.500h11a2.600 2.600 0 1 0-2.600-2.600"/><path class="ic-gust g2" d="M2.500 11.500H19a2.500 2.500 0 1 0-2.500-2.500"/><path class="ic-gust g3" d="M2.500 15.500h12.500a2.600 2.600 0 1 1-2.600 2.600"/><path class="ic-gust g1" d="M2.500 19.500h5"/>'),
  tornado: знак('<path class="ic-gust g1" d="M4 4.500h16"/><path class="ic-gust g2" d="M5.500 8h13"/><path class="ic-gust g3" d="M8.500 11.500h9"/><path class="ic-gust g1" d="M10 15h6"/><path class="ic-gust g2" d="M11 18h3.500"/><path class="ic-gust g3" d="M12 21h1"/>'),
  dust: знак('<path class="ic-gust g1" d="M3 8c3-3 6-3 9 0s6 3 9 0"/><path class="ic-gust g2" d="M3 13c3-3 6-3 9 0s6 3 9 0"/><path class="ic-drop d1" d="M5 18h.1M9.500 19.500h.1"/><path class="ic-drop d2" d="M14 18h.1M18.500 19.500h.1M7 4h.1M16 4h.1"/>'),
  rainbow: знак('<path d="M3 18a9 9 0 0 1 18 0"/><path d="M6.200 18a5.800 5.800 0 0 1 11.600 0"/><path d="M9.200 18a2.800 2.800 0 0 1 5.600 0"/><path class="ic-cloud" d="M2 20.500h5M17 20.500h5"/>'),
  heat: знак('<circle class="ic-sun" cx="12" cy="8.500" r="3.800"/><path class="ic-rays" d="M12 1.500v1.400M5 8.500H3.600M20.400 8.500H19M7.100 3.600l-1-1M16.900 3.600l1-1"/><path class="ic-fogline l1" d="M4 16.500c2.700-2 5.300 2 8 0s5.300-2 8 0"/><path class="ic-fogline l2" d="M4 20.500c2.700-2 5.300 2 8 0s5.300-2 8 0"/>'),
  frost: знак('<path class="ic-flake f1" d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>'),
  aurora: знак('<path class="ic-gust g1" d="M4 20C3 12 8 13 7 4"/><path class="ic-gust g2" d="M10.500 20c-1-8 4-7 3-16"/><path class="ic-gust g3" d="M17 20c-1-8 4-7 3-16"/>'),
  smog: знак('<path class="ic-cloud" d="M8 11.500h8a3 3 0 0 0 .3-6 4.600 4.600 0 0 0-8.800 1A2.600 2.600 0 0 0 8 11.500Z"/><path class="ic-fogline l1" d="M3 15h7M13 15h8"/><path class="ic-fogline l2" d="M5 18.200h12M20 18.200h1"/><path class="ic-fogline l1" d="M3 21.400h4M10 21.400h9"/>'),
  starfall: знак('<path class="ic-gust g1" d="M13.500 10.500 21 3"/><path class="ic-gust g2" d="M7 11l3-3M15 17l3-3"/><path d="M9 12.500l1.300 2.700 3 .4-2.200 2.100.5 3L9 19.200l-2.600 1.500.5-3-2.200-2.100 3-.4Z"/>'),
  eclipse: знак('<path d="M12 5.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 1 0 0-13"/><path d="M14.500 6a7.500 7.500 0 0 0 0 12"/><path class="ic-rays" d="M12 1.500v1.700M12 20.800v1.700M1.500 12h1.700M20.800 12h1.700"/>'),
  leaves: знак('<path class="ic-gust g1" d="M4 9c0-4 3-6 8-6 0 4-3 6-8 6ZM4 9l5-3.500"/><path class="ic-gust g2" d="M12 16c0-4 3-6 8-6 0 4-3 6-8 6ZM12 16l5-3.500"/><path class="ic-gust g3" d="M3.500 20c3-2 5 1.500 8 0"/>'),
};

// [слова, основной вид, явление, подпись]. Проверяются раньше общих правил.
export const ЯВЛЕНИЯ = [
  [/звездопад|метеорн\S* (?:поток|дожд)|starfall|shooting stars|meteor shower/i, 'clear', 'starfall', 'Звездопад'],
  [/затмени|eclipse/i, 'clear', 'eclipse', 'Затмение'],
  [/радуг|rainbow/i, 'partly', 'rainbow', 'Радуга'],
  [/(?:северн|полярн)\S* сияни|aurora|northern lights/i, 'clear', 'aurora', 'Северное сияние'],
  [/смерч|торнадо|tornado|twister|waterspout/i, 'wind', 'tornado', 'Смерч'],
  [/(?:песчан|пыльн)\S* (?:бур|вихр|мгл)|самум|хамсин|сирокко|суховей|(?:sand|dust) ?storm/i, 'wind', 'dust', 'Пыльная буря'],
  [/метел|вьюг|пург|буран|снежн\S* бур|позёмк|поземк|blizzard|snow ?storm|whiteout/i, 'snow', 'blizzard', 'Метель'],
  [/(?<![а-яё])град(?:а|ом|е|ины?|инами)?(?![а-яё])|(?<![a-z])hail/i, 'shower', 'hail', 'Град'],
  [/мокр\S* снег|снег\S* с дожд|дожд\S* со снег|ледян\S* дожд|sleet|freezing rain|wintry mix/i, 'snow', 'sleet', 'Мокрый снег'],
  [/(?<!(?:л[её]гк|слаб|небольш)[а-яё]{0,3} )снегопад|(?:сильн|обильн|густ)\S* снег|heavy snow/i, 'snow', 'snowfall', 'Снегопад'],
  [/штормов\S* вет|ураган|тайфун|hurricane|typhoon/i, 'wind', 'gale', 'Сильный ветер'],
  [/листопад|falling leaves/i, 'wind', 'leaves', 'Листопад'],
];
// Порывистый ветер уточняет только ветер: «сильный дождь, порывистый ветер» — всё-таки дождь.
export const ВЕТЕР_СИЛЬНЫЙ = [/шквал|(?:сильн|порывист|бешен)\S* вет|(?<!магнитн[а-яё]{0,3} )(?<![а-яё])бур(?:я|и|ю|е|ей)(?![а-яё])|(?<![a-z])gale|squall|strong wind/i, 'wind', 'gale', 'Сильный ветер'];
// Проверяются после дождя, снега, тумана и ветра: «жара, к вечеру гроза» — гроза.
export const ЯВЛЕНИЯ_ПОСЛЕ = [
  [/(?:^|[,;—]\s*|густ\S* |городск\S* )смог(?![а-яё])|(?<![а-яё])гарь|задымл|(?<![а-яё])дым(?:а|ом|но)?(?![а-яё])|пеплопад|вулканическ\S* пеп|smog|smok[ey]|ash ?fall/i, 'fog', 'smog', 'Смог'],
  [/(?<![а-яё])жар(?:а|ы|у|е|ой|ко|кий|кая|кое)(?![а-яё])|зной|духот|душно|пекло|(?<![a-z])heat|scorching|sweltering|(?<![a-z])hot(?![a-z])/i, 'clear', 'heat', 'Жара'],
  [/мороз|стуж|гололёд|гололед|изморозь|(?<![а-яё])ине[йя](?![а-яё])|лед[её]нящ|(?<![a-z])frost|freezing|(?<![a-z])icy/i, 'clear', 'frost', 'Мороз'],
];

const точки = (d, w, цвет = '#fff') => `<path d="${d}" style="fill:none;stroke:${цвет};stroke-width:${w};stroke-linecap:round"/>`;
const штрих = (d, w, цвет, ещё = '') => `<path d="${d}" style="fill:none;stroke:${цвет};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"${ещё}/>`;
const СНЕЖИНКА = 'M0-9V9M-7.800-4.500 7.800 4.500M7.800-4.500-7.800 4.500M-2.500-7 0-4.500 2.500-7M-2.500 7 0 4.500 2.500 7M-7.300-1.300-3.900-2.200-4.800-5.700M7.300 1.300 3.900 2.200 4.800 5.700M7.300-1.300 3.900-2.200 4.800-5.700M-7.300 1.300-3.900 2.200-4.800 5.700';
const ЛИСТ = (x, y, a, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C1-6 6-8 12-7 11-1 7 2 0 0ZM0 0 8-4.500" fill="${c}" stroke="#7a3e1c" stroke-width=".7"/>`;

/**
 * Слои явления: { облака, осадки, хмуро }. Чего нет (null) — рисуется как
 * обычно: «пасмурно, мороз» — тучи и иней. о — рисовальщик облака, [сx, сy] — где светило, ночь — тёмное ли небо.
 */
export function сценаЯвления(имя, { о, сx, сy, ночь, погода }) {
  const тучи = `<g class="dr s2">${о(62, 8, 1.05, ' dk')}</g><g class="dr">${о(10, 12, 1.25)}</g>`;
  switch (имя) {
    case 'hail': return { хмуро: true, облака: тучи, осадки: `<g class="dp">${штрих('M28 36l-1.500 6M46 42l-1.500 6M62 35l-1.500 6M80 42l-1.500 6M97 36l-1.500 6M37 55l-1.500 6M71 56l-1.500 6M90 57l-1.500 6', 1.2, '#d9ecff')}<g fill="#f3f9ff" stroke="#8fb0d4" stroke-width=".9"><circle cx="26" cy="45" r="3"/><circle cx="44" cy="51" r="2.600"/><circle cx="60" cy="44" r="3.200"/><circle cx="78" cy="51" r="2.800"/><circle cx="95" cy="45" r="3"/><circle cx="35" cy="64" r="2.500"/><circle cx="69" cy="65" r="2.700"/><circle cx="88" cy="66" r="2.500"/></g></g>` };
    case 'sleet': return { хмуро: true, облака: тучи, осадки: `<g class="dp"><path d="M28 38l-5 13M56 40l-5 13M84 38l-5 13M42 58l-5 13M98 56l-5 13"/></g><g class="sn"><path d="M40 42h.1M70 44h.1M96 42h.1M30 62h.1M60 62h.1M84 60h.1"/></g>` };
    case 'snowfall': return { хмуро: true, облака: `${тучи}<g class="dr s3">${о(44, 20, 1.05)}</g>`, осадки: `<g class="sn">${точки('M20 46h.1M44 44h.1M68 48h.1M92 45h.1M32 60h.1M56 62h.1M80 60h.1M104 62h.1', 4.6)}<path d="M12 54h.1M32 50h.1M56 52h.1M80 52h.1M106 50h.1M20 66h.1M44 68h.1M68 66h.1M92 68h.1"/></g><g class="st" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round"><path style="stroke-width:1.100" transform="translate(30 40) scale(.62)" d="${СНЕЖИНКА}"/><path style="stroke-width:1.100" transform="translate(84 38) scale(.7)" d="${СНЕЖИНКА}"/></g>` };
    case 'blizzard': return { хмуро: true, облака: тучи, осадки: `<g class="wd">${штрих('M-8 26q26-9 50 0t48-2q18-7 36 0M-8 38q22 8 46-1t44 2 46-3M-8 50q26-8 52 0t84-3', 2.2, '#f2f8ff')}${штрих('M-6 43q30-7 58 1t76-3M4 55q24 6 50-1t64 2', 1.1, '#cfe2f7')}</g><g class="sn"><path d="M14 30h.1M34 32h.1M52 28h.1M74 33h.1M88 24h.1M24 55h.1M46 57h.1M66 54h.1M88 57h.1M108 53h.1M36 67h.1M78 67h.1"/></g>` };
    case 'gale': return { хмуро: true, облака: `<g class="dr">${о(4, 6, 1.1, ' dk')}</g><g class="dr s2">${о(66, 12, .95, ' dk')}</g>`, осадки: `<g class="wd">${штрих('M-6 40h62c10 0 10-13 0-13-5 0-7 4-6 7M10 50h84c11 0 11 14 0 14-6 0-7-5-5-7M-6 60h60M70 40h40', 2.2, '#eaf2ff')}</g><g class="dr">${ЛИСТ(30, 52, -20, '#d99a45')}${ЛИСТ(78, 46, 30, '#c9713a')}${ЛИСТ(98, 56, -60, '#e0b455')}</g>` };
    case 'tornado': return { хмуро: true, облака: `<g class="dr s2">${о(66, 0, .95, ' dk')}</g><g class="dr">${о(6, 0, 1.05, ' dk')}</g>`, осадки: `<g class="wd"><path d="M28 14q32 10 64 0-5 10-14 13 5 8-5 13 4 8-5 12 2 6-4 9l1 12-6 2-2-12q-6-4-2-9-9-5-5-12-11-4-7-12-10-5-15-16Z" style="fill:#8d97b3;stroke:#4f5974;stroke-width:1.200"/>${штрих('M32 18q28 9 56 0M41 27q18 7 36 0M47 36q12 5 26 0M52 45q8 4 17 0M55 54q5 3 10 0', 1.700, '#e3e9f5')}</g><g class="dr s2">${точки('M36 44h.1M42 54h.1M82 46h.1M78 56h.1M88 34h.1M32 34h.1', 3, '#d8bd97')}</g>` };
    case 'dust': return { хмуро: true, облака: '', осадки: `<g class="fg"><path style="stroke:#e3b877;stroke-width:9;stroke-opacity:.75" d="M-10 18q32-12 66 0t76-2"/><path style="stroke:#cf9a58;stroke-width:11;stroke-opacity:.75" d="M-12 32q36 11 70 0t74 3"/><path style="stroke:#b9803f;stroke-width:12;stroke-opacity:.8" d="M-10 47q34-11 68 1t74-4"/></g><g class="wd">${штрих('M4 23q22-7 40 0M58 36q22 6 44-1M14 53q18 5 36-1', 1.3, '#fbe3b8')}</g><g class="dr">${точки('M16 38h.1M36 32h.1M52 41h.1M74 28h.1M96 40h.1M28 56h.1M66 54h.1M88 60h.1M108 52h.1', 2.2, '#ffe9c4')}</g>` };
    case 'rainbow': return { хмуро: false, облака: `<g fill="none" stroke-width="4">${['#ef6a5e', '#f7a64b', '#f9e06a', '#74cf87', '#5ea9ec', '#9a7be0'].map((c, i) => `<path d="M${12 + i * 4} 62a${48 - i * 4} ${48 - i * 4} 0 0 1 ${96 - i * 8} 0" stroke="${c}" stroke-opacity=".88"/>`).join('')}</g><g class="dr">${о(4, 32, .62)}</g><g class="dr s2">${о(80, 34, .62)}</g>`, осадки: '' };
    case 'heat': return { хмуро: null, облака: погода !== 'clear' || ночь ? null : `<circle cx="${сx}" cy="${сy}" r="17" fill="#ff9d3c" fill-opacity=".42"/><circle cx="${сx}" cy="${сy}" r="12.500" fill="#ffc24d"/><circle cx="${сx}" cy="${сy}" r="8.500" fill="#fff0b3"/>`, осадки: `<g class="fg"><path style="stroke:#ffb45e;stroke-width:2.600;stroke-opacity:.95" d="M-6 40q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0"/><path style="stroke:#ff8f4a;stroke-width:2.600;stroke-opacity:.9" d="M-14 48q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0"/><path style="stroke:#ffd08a;stroke-width:2.200;stroke-opacity:.9" d="M-6 56q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0"/></g>` };
    case 'frost': return { хмуро: null, облака: null, осадки: `<g class="st" fill="none" stroke-linecap="round">${[[40, 20, 1.1], [82, 38, .95], [58, 42, .6], [88, 13, .6], [32, 44, .55]].map(([x, y, k]) => `<path style="stroke:#f6fbff;stroke-width:1.700" transform="translate(${x} ${y}) scale(${k})" d="${СНЕЖИНКА}"/>`).join('')}</g>` };
    case 'aurora': return { хмуро: false, облака: `<g class="dr"><path d="M-6 50C10 20 22 54 42 28S76 12 88 30s22 4 38-10v26c-14 14-24 20-38 6s-28-6-46 12-34 0-48 14Z" fill="#54e0a4" fill-opacity=".5"/><path d="M-6 38C12 10 24 42 44 18s32-14 46 4 20 2 36-12v16c-14 14-22 16-36 0S64 24 46 40 14 40-6 60Z" fill="#8f7bf0" fill-opacity=".48"/></g><g class="dr s2">${штрих('M8 34v18M18 38v14M30 38v14M42 28v18M54 22v18M66 20v16M80 24v16M92 32v14M106 28v14', 1.6, '#c9ffe6', ' stroke-opacity=".6"')}</g>`, осадки: '' };
    case 'smog': return { хмуро: true, облака: `<g class="dr">${о(6, 10, 1.1, ' dk')}</g>`, осадки: `<g class="fg"><path style="stroke:#9b8f86;stroke-width:9;stroke-opacity:.72" d="M-10 24h96M44 36h90"/><path style="stroke:#7d736c;stroke-width:9;stroke-opacity:.72" d="M-14 47h140"/><path style="stroke:#c4b6a8;stroke-width:2;stroke-opacity:.7" d="M4 18h44M66 30h48M10 41h52"/></g>` };
    case 'starfall': return { хмуро: false, облака: '', осадки: `<g class="dr">${штрих('M58 6 36 24M98 12 78 28M48 26 32 39M76 34 60 47M100 36 88 46', 1.700, '#cfe0ff', ' stroke-opacity=".9"')}${[[35, 25, 1.200], [77, 29, 1.300], [31, 40, .9], [59, 48, 1], [87, 47, .8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-5 1.500-1.500 5 0 1.500 1.500 0 5-1.500 1.500-5 0-1.500-1.500Z" fill="#fff6d2"/>`).join('')}</g>` };
    case 'eclipse': return { хмуро: false, облака: `<circle cx="${сx}" cy="${сy}" r="19" fill="#ffe9b0" fill-opacity=".35"/><circle cx="${сx}" cy="${сy}" r="14.500" fill="#fff3cf"/><circle cx="${сx}" cy="${сy}" r="13" fill="#1d1b33"/><g class="st">${точки(`M${сx + 10.5} ${сy - 9}h.1`, 5)}</g>`, осадки: '' };
    case 'leaves': return { хмуро: false, облака: `<g class="dr s2">${о(70, 10, .75)}</g>`, осадки: `<g class="dr">${ЛИСТ(18, 34, 10, '#e0913c')}${ЛИСТ(46, 48, -40, '#c9572f')}${ЛИСТ(70, 38, 50, '#e6bb4e')}${ЛИСТ(94, 54, -10, '#d97a35')}</g><g class="dr s2">${ЛИСТ(28, 60, 70, '#e6bb4e')}${ЛИСТ(62, 62, 0, '#b9482c')}${ЛИСТ(100, 36, -70, '#e0913c')}</g>` };
    default: return null;
  }
}
