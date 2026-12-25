// hud-manager/render/companions.js
//
// Вкладка «Спутники»: животные, фамильяры, дроны и прочие компаньоны. У
// каждого своё настроение, состояние, рацион и привязанность к хозяину.
// Вкладка появляется, только когда в HUD есть хоть один спутник.

import { escapeHtml, applyTooltips, hudHasMeaningfulValue } from '../utils.js?v=23.91.20-species.1';
import { гдеПравка, сПравкой } from '../edit-mark.js?v=23.91.20-species.1';
import { видБлока, видПривязанности } from './views.js?v=23.91.20-species.1';
import { карточкаСпутника, тамагочи, лучшиеУмения, видПоляСпутника, родПортрета } from './extras.js?v=23.91.20-species.1';
import { внешностьСпутника } from './pet-looks.js?v=23.91.20-species.1';
import { блокРанСпутника } from './pet-wounds.js?v=23.91.20-species.1';

// Значок по виду. Частное раньше общего: «ворон-фамильяр» — птица, а не дух.
const ВИДЫ = [
  [/дракон|виверн|dragon|wyvern/i, '🐉'],
  [/дрон|робот|андроид|drone|robot|android|mech/i, '🤖'],
  [/ворон(?!о(?:й|го|му|е)|ая|ую|ые|ых|ыми?|ой)|сова|филин|птиц|попуга|сокол|ястреб|raven|crow|owl|bird|parrot|falcon|hawk/i, '🐦'],
  [/рыс|тигр|лев(?![а-яё])|львиц|пантер|барс|леопард|ягуар|гепард|lynx|tiger|lion|panther|leopard|jaguar|cheetah/i, '🐆'],
  [/кот|кош|cat|kitten/i, '🐈'],
  [/пёс|пес|собак|щен|волк|dog|puppy|hound|wolf/i, '🐕'],
  [/конь|лошад|пони|кобыл|жереб|мерин(?!ос)|скакун|рысак|иноходц|иноходец|кляч|тяжеловоз|лошак|(?:^|[^\p{L}])мул(?:[аыуе]|ом)?(?!\p{L})|horse|pony|mare|stallion|gelding|steed|charger|destrier|palfrey|courser|colt|filly|\bmule/iu, '🐎'],
  [/зме|гадюк|удав|snake|serpent|viper/i, '🐍'],
  [/крыс|мыш|хомяк|rat|mouse|hamster/i, '🐀'],
  [/паук|spider/i, '🕷'],
  [/лис|fox/i, '🦊'],
  [/рыб|fish/i, '🐟'],
  [/фамильяр|дух|призрак|элементал|familiar|spirit|ghost|elemental|wisp/i, '✨'],
];

function значокВида(вид, имя) {
  const s = String(вид || '') + ' ' + String(имя || '');
  const пара = ВИДЫ.find(([rx]) => rx.test(s));
  return пара ? пара[1] : '🐾';
}

const есть = (v) => hudHasMeaningfulValue(v);

// Подписи для полей, которых нет в инструкции, но модель их пишет.
const ПОДПИСИ_ПОЛЕЙ = { age: 'Возраст', ag: 'Возраст', возраст: 'Возраст', color: 'Окрас', clr: 'Окрас', окрас: 'Окрас', sex: 'Пол', gender: 'Пол', пол: 'Пол', size: 'Размер', height: 'Рост', loc: 'Где', where: 'Где', где: 'Где', trait: 'Характер', chr: 'Характер', character: 'Характер', характер: 'Характер', fear: 'Боится', likes: 'Любит', dislikes: 'Не любит' };

export function hudHasMeaningfulCompanions(list) {
  return Array.isArray(list) && list.some(p => p && есть(p.name));
}

export function buildCompanionsHTML(list, uid, isChecked, extra = {}) {
  const спутники = (Array.isArray(list) ? list : []).filter(p => p && есть(p.name));
  // Вид спутника: карточка (по умолчанию), тамагочи или прежний список строк.
  const вид = видБлока('petView');
  const карточки = спутники.map(p => {
    const число = parseFloat(String(p.bond || '').replace(',', '.'));
    const связь = Number.isFinite(число) ? Math.max(0, Math.min(100, число)) : null;
    // Привязанность — в выбранном виде («Вид блоков → Привязанность»), как и прежде.
    const видСвязи = связь !== null ? видПривязанности(связь, видБлока('bondView')) : '';
    const связьHTML = связь === null ? '' : видСвязи
      || `<div class="hud-pet-bond"${гдеПравка('pet', p.name, 'bnd')} title="Привязанность ${Math.round(связь)} из 100"><span>привязанность</span><i><i style="width:${связь}%"></i></i><em>${Math.round(связь)}</em></div>`;
    if (вид === 'tama') return сПравкой(тамагочи(p, связь, видСвязи), 'pet', p.name);
    // Окрас и глаза: названное в этом ходе или запомненное раньше (render/pet-looks.js);
    // помним при любом виде, чтобы карточка знала их и после смены вида.
    const внешность = внешностьСпутника(p, extra && extra.номер);
    if (вид === 'card') return сПравкой(карточкаСпутника(p, значокВида(p.species, p.name), связь, связьHTML, внешность), 'pet', p.name);
    const строка = (значок, подпись, текст) => есть(текст)
      ? `<div class="hud-pet-row"><span>${значок} ${escapeHtml(подпись)}</span><p>${applyTooltips(String(текст))}</p></div>`
      : '';
    const умения = есть(p.skills)
      ? лучшиеУмения(p.skills)
        .map(s => `<span class="hud-pet-skill">${escapeHtml(s)}</span>`).join('')
      : '';
    return `<div class="hud-pet"${гдеПравка('pet', p.name)}>`
      + `<div class="hud-pet-head"><span class="hud-pet-ava" aria-hidden="true">${значокВида(p.species, p.name)}</span>`
      + `<div class="hud-pet-title"><b>${escapeHtml(p.name)}</b>${есть(p.species) ? `<small>${escapeHtml(p.species)}</small>` : ''}</div>`
      + (есть(p.mood) ? `<em class="hud-pet-mood">${escapeHtml(p.mood)}</em>` : '')
      + `</div>`
      + (есть(p.owner) ? `<div class="hud-pet-owner"${гдеПравка('pet', p.name, 'ow')}>хозяин: <b>${escapeHtml(p.owner)}</b></div>` : '')
      + строка('🎂', 'Возраст', p.age)
      + строка('💭', 'Хочет', p.wants)
      + строка('🍬', 'Любимое лакомство', p.treat)
      + (связь !== null && видПривязанности(связь, видБлока('bondView'))
        ? видПривязанности(связь, видБлока('bondView'))
        : связь !== null
        ? `<div class="hud-pet-bond"${гдеПравка('pet', p.name, 'bnd')} title="Привязанность ${Math.round(связь)} из 100"><span>привязанность</span><i><i style="width:${связь}%"></i></i><em>${Math.round(связь)}</em></div>`
        : '')
      + строка('🩺', 'Состояние', p.condition)
      // Раны и шрамы — списком, как в карточке персонажа (render/pet-wounds.js).
      + блокРанСпутника(p, родПортрета(p.species, p.name) === 'robot')
      + строка('🍖', 'Рацион', p.diet)
      + строка('📝', 'Сейчас', p.note)
      + (Array.isArray(p.extra) ? p.extra.map(д => строка(видПоляСпутника(д.key).значок, ПОДПИСИ_ПОЛЕЙ[String(д.key).toLowerCase()] || д.key, д.value)).join('') : '')
      + (умения ? `<div class="hud-pet-skills">${умения}</div>` : '')
      + `</div>`;
  }).join('');
  return `<div class="hud-tab-content ${isChecked ? 'active' : ''}" id="content-${uid}">`
    + `<div class="hud-body hud-pets hud-pets-${вид || 'card'}">${карточки || '<div class="hud-pet-empty">Спутников пока нет.</div>'}</div></div>`;
}
