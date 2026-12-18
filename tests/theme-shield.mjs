// hud-manager/tests/theme-shield.mjs
//
// Заслонка от своей темы Таверны (theme-shield.js): правила темы по голым
// тегам внутри сообщения обходят HUD, правила с классом, id или названием HUD
// остаются как были. Без модели и браузера: node tests/theme-shield.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').split(path.sep).join('/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const З = await import('file:///' + ROOT + 'theme-shield.js?v=' + v);

let проб = 0, провалов = 0;
function проверить(имя, ок, подробно) {
  проб++;
  if (ок) console.log('  ✓ ' + имя);
  else { провалов++; console.log('  ✗ ' + имя + (подробно !== undefined ? ' → ' + JSON.stringify(подробно) : '')); }
}
const НЕ = ':not(:is(' + З.ОБЛАСТЬ_HUD + '), :is(' + З.ОБЛАСТЬ_HUD + ') *)';

// Голые теги в сообщении — мимо HUD.
проверить('.mes_text b', З.заслонитьСелектор('.mes_text b') === '.mes_text b' + НЕ, З.заслонитьСелектор('.mes_text b'));
проверить('потомок через >', З.заслонитьСелектор('#chat .mes > .mes_text > em') === '#chat .mes > .mes_text > em' + НЕ);
проверить('с атрибутом', З.заслонитьСелектор('input[type="range"]') === 'input[type="range"]' + НЕ);
проверить('пробел внутри атрибута не режет звено', З.заслонитьСелектор('.mes_text a[title="a b"]') === '.mes_text a[title="a b"]' + НЕ);
проверить('псевдоэлемент — :not перед ним', З.заслонитьСелектор('input[type="range"]::-webkit-slider-thumb') === 'input[type="range"]' + НЕ + '::-webkit-slider-thumb');
проверить('старый :before', З.заслонитьСелектор('.mes_text blockquote:before') === '.mes_text blockquote' + НЕ + ':before');
проверить(':first-child остаётся частью звена', З.заслонитьСелектор('.mes_text p:first-child') === '.mes_text p:first-child' + НЕ);
проверить('класс внутри :not не считается', З.заслонитьСелектор('.mes_text :not(pre) > code') === '.mes_text :not(pre) > code' + НЕ);
проверить('звено без тега (:is)', З.заслонитьСелектор('.mes_text :is(b, strong)') === '.mes_text :is(b, strong)' + НЕ);
проверить('звёздочка', З.заслонитьСелектор('.mes_text *') === '.mes_text *' + НЕ);

// Не трогаем.
проверить('класс в последнем звене', З.заслонитьСелектор('#chat .mes .mes_text') === null);
проверить('id в последнем звене', З.заслонитьСелектор('body #send_textarea') === null);
проверить('кнопки Таверны', З.заслонитьСелектор('.menu_button:hover') === null);
проверить('правило игрока для HUD', З.заслонитьСелектор('.hud-os-card b') === null);
проверить('HUD в любом месте селектора', З.заслонитьСелектор('.mes_text:has(.hud-os-card) b') === null);
проверить(':root', З.заслонитьСелектор(':root') === null);
проверить('body и html', З.заслонитьСелектор('body') === null && З.заслонитьСелектор('html body') === null);
проверить('только псевдоэлемент', З.заслонитьСелектор('::selection') === null);
проверить('вложенное с &', З.заслонитьСелектор('& strong') === null);
проверить('уже заслонённое не дублируется', З.заслонитьСелектор('.mes_text b' + НЕ) === null);

// Список через запятую.
проверить('разбить: запятая в :is не режет', JSON.stringify(З.разбитьСелекторы('.mes_text :is(b, i), .menu_button')) === JSON.stringify(['.mes_text :is(b, i)', '.menu_button']));
const п = З.заслонитьПравило('.mes_text strong, .mes_text b, .menu_button');
проверить('правило: меняются только теги', п === '.mes_text strong' + НЕ + ', .mes_text b' + НЕ + ', .menu_button', п);
проверить('правило без тегов — null', З.заслонитьПравило('.menu_button, #chat .mes') === null);

// Плашка модели в сообщении: Таверна ставит перед её правилами .mes_text.
// Вес правил плашки не меняется (:where), а у темы — прежний, с :is: иначе
// значки уведомлений Таверны ложатся плиткой.
const ТИХО = ':not(:where(' + З.ОБЛАСТЬ_HUD + ', :is(' + З.ОБЛАСТЬ_HUD + ') *))';
const сброс = З.заслонитьПравило('.mes_text *, .mes_text ::before, .mes_text *::after', true);
проверить('сброс отступов из сообщения — мимо HUD', сброс === '.mes_text *' + ТИХО + ', .mes_text ' + ТИХО + '::before, .mes_text *' + ТИХО + '::after', сброс);
проверить('свои классы плашки не трогаем', З.заслонитьПравило('.mes_text .custom-box', true) === null);
проверить('уведомления темы — с прежним весом', З.заслонитьПравило('#toast-container > div') === '#toast-container > div' + НЕ);
проверить('голый ::before в теме — как раньше', З.заслонитьСелектор('.mes_text ::before') === null);

// Живой путь на подставном документе: лист сообщения, новый лист после перерисовки, выключение.
{
  const { settings } = await import('file:///' + ROOT + 'settings.js?v=' + v);
  const лист = (...с) => ({ cssRules: с.map(selectorText => ({ selectorText, style: {} })) });
  const стили = [{ sheet: лист('.mes_text *', '.mes_text .custom-box') }];
  const тема = { sheet: лист('#toast-container > div') };
  let вЧате = null, отключено = 0;
  const чат = { getElementsByTagName: () => стили };
  globalThis.MutationObserver = class { constructor(f) { this.f = f; } observe(эл) { if (эл === чат) вЧате = this.f; } disconnect() { отключено++; } };
  globalThis.document = { head: {}, getElementById: (id) => (id === 'chat' ? чат : id === 'custom-style' ? тема : null) };
  const где = (i) => стили[i].sheet.cssRules.map(п => п.selectorText);
  settings.shieldThemeCss = true;
  З.применитьЗаслонкуТемы();
  проверить('лист темы — прежним способом', тема.sheet.cssRules[0].selectorText === '#toast-container > div' + НЕ);
  проверить('стиль сообщения заслонён', где(0)[0] === '.mes_text *' + ТИХО && где(0)[1] === '.mes_text .custom-box', где(0));
  стили.push({ sheet: лист('.mes_text div') });
  вЧате();
  проверить('новое сообщение — тоже', где(1)[0] === '.mes_text div' + ТИХО, где(1));
  вЧате();
  проверить('второй проход ничего не дублирует', где(0)[0] === '.mes_text *' + ТИХО);
  settings.shieldThemeCss = false;
  З.применитьЗаслонкуТемы();
  проверить('выключили — всё как было', где(0)[0] === '.mes_text *' && где(1)[0] === '.mes_text div' && отключено > 0, [где(0), где(1)]);
  settings.shieldThemeCss = true;
  З.применитьЗаслонкуТемы();
  проверить('включили снова', где(0)[0] === '.mes_text *' + ТИХО);
}

console.log(`\nпроверок: ${проб}, провалов: ${провалов}`);
process.exitCode = провалов ? 1 : 0;
