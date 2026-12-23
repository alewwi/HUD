// hud-manager/customize-off.js
//
// «Кастомизация» → виды блоков: почему выбранного вида не видно. Вид можно
// выбрать и у блока, который выключен в настройках HUD (сны, перехваты, вес) или
// которого нет в мире без магии: на карточке такого блока нет, и выбор
// выглядел сломанным. Под строкой пишем, что именно включить.

import { settings, настройка } from './settings.js?v=23.91.13-species.1';
import { магияВМире } from './era.js?v=23.91.13-species.1';
import { ВКЛАДКИ, ВКЛАДКА_ГРУППЫ } from './tabs-order.js?v=23.91.13-species.1';

const нет = (к) => настройка(к) === false;
// Ключ вида → [выключен ли блок, как подписан его выключатель в настройках HUD].
const ВЫКЛЮЧАТЕЛИ = {
  weightView: [() => нет('enableWeight'), 'Вес и калории'],
  lossView: [() => нет('enablePregnancyLoss'), 'Выкидыш и аборт'],
  trustScarsView: [() => нет('enableScars'), 'Шрамы отношений'],
  underwearView: [() => settings.enableUnderwear !== true, 'Бельё'],
  stiView: [() => !['basic', 'full'].includes(settings.stiMode), 'ЗППП'],
  factionsView: [() => settings.factions === 'off', 'Фракции'],
  meanwhileView: [() => нет('meanwhile'), 'Тем временем'],
  duelView: [() => нет('enableVerbalDuel'), 'Словесная дуэль'],
  tempoView: [() => нет('enableTempo'), 'Темп и X-ray'],
  sceneClockView: [() => нет('enableSceneClock'), 'Часы сцены'],
  familyTreeView: [() => нет('enableFamilyTree'), 'Родня'],
  abilitiesView: [() => нет('powersAbilities'), 'Способности с пределами'],
  effectsView: [() => нет('powersEffects'), 'Чары и эффекты с таймером'],
};
const МАГИЧЕСКИЕ = ['abilitiesView', 'effectsView'];

/** Почему блока сейчас нет на карточке: '' — он включён. */
export function почемуНеВидно(ключ, группа = '') {
  if (МАГИЧЕСКИЕ.includes(ключ) && !магияВМире()) return { магия: true };
  const в = ВЫКЛЮЧАТЕЛИ[ключ];
  if (в && в[0]()) return { имя: в[1] };
  const вкладка = ВКЛАДКИ.find(x => x.id === ВКЛАДКА_ГРУППЫ[группа]);
  if (вкладка && вкладка.enable && settings[вкладка.enable] === false) return { имя: вкладка.имя };
  return '';
}

/** Строка под выбором вида. */
export function пометкаВыключено(ключ, группа = '') {
  const п = почемуНеВидно(ключ, группа);
  if (!п) return '';
  return `<p class="hud-custom-off" data-off-for="${ключ}">` + (п.магия
    ? '<span>Блок появляется в мире с магией. Сейчас эпоха без неё, поэтому на карточке его нет.</span>'
    : `<span>Блок выключен, на карточке его нет. Включается в настройках HUD:</span> <b>${п.имя}</b>`) + '</p>';
}
