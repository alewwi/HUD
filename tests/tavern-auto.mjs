// Светлая тема Таверны и HUD без выбранной темы (tavern-theme.js: видНеТронут, посветлеть, вернутьЗаводской).
import { readFileSync } from 'node:fs';
import { темаИзЗамера, видНеТронут, посветлеть, вернутьЗаводской, перенестиЗамер } from '../tavern-theme.js';

let всего = 0, провалов = 0;
const проверить = (имя, ок) => { всего++; if (!ок) { провалов++; console.log('✗ ' + имя); } };
const читать = (п) => readFileSync(new URL('../' + п, import.meta.url), 'utf8');

const ЗАВОД = { themePreset: '', themePalette: '', tavernAutoLight: true, tavernAuto: false, tavernThemeVars: null, tavernBefore: null, themeBase: null, themeBefore: null, bgImage: '',
  textColor: '', textMutedColor: '', accentColor: '#de859f', cardBgStart: '#0f0f14', cardBgEnd: '#0f0f14', cardBgAlpha: 15, infoBlockBgStart: '#000000', infoBlockBgEnd: '#000000', infoBlockBgAlpha: 15, fontSizeMain: 14 };
const чистый = (ещё = {}) => ({ ...structuredClone(ЗАВОД), ...ещё });
const светлая = темаИзЗамера({ body: 'rgb(82, 89, 84)', blurTint: 'rgb(255, 253, 248)', chatTint: 'rgb(255, 253, 248)', quote: 'rgb(200, 120, 90)', fontPx: 15 });
const тёмная = темаИзЗамера({ body: 'rgb(220, 220, 210)', blurTint: 'rgb(20, 20, 26)', chatTint: 'rgb(20, 20, 26)', quote: 'rgb(225, 138, 36)', fontPx: 15 });
проверить('замер различает светлую и тёмную', светлая.светлая === true && тёмная.светлая === false);

{
  const основа = { body: 'rgb(82, 89, 84)', blurTint: 'rgb(253, 253, 253)', chatTint: 'rgb(253, 253, 253)', quote: 'rgb(50, 52, 50)', em: 'rgb(255, 255, 255)', fontPx: 15 };
  проверить('цитаты серые, подчёркивание приглушённо-сиреневое — акцент сиреневый', темаИзЗамера({ ...основа, underline: 'rgb(117, 105, 134)' }).vars.accentColor === '#756986');
  проверить('вся тема серая — акцент остаётся серым', темаИзЗамера({ ...основа, underline: 'rgb(128, 128, 128)' }).vars.accentColor === '#323432');
  проверить('яркий цвет главнее приглушённого', темаИзЗамера({ ...основа, underline: 'rgb(117, 105, 134)', border: 'rgb(200, 90, 60)' }).vars.accentColor === '#c85a3c');
}
{
  const база = читать('css/base.css'), светлые = читать('css/themes/light.css');
  const ночь = база.split('\n').filter(с => /^:root.*hud-diary-entry\[class\*="hud-diary-mood-"\]/.test(с));
  проверить('светлые буквы дневника — только на ночной странице, не на бумаге светлых тем', ночь.length === 2 && ночь.every(с => /:not\(\.hud-tavern-light/.test(с)));
  проверить('буквица на бумаге — чернилами', /\.hud-diary-text::first-letter \{ color: color-mix\(in oklab, var\(--dm/.test(светлые));
}
{
  // У каждого настроения дневника свой лист и на светлых темах: одна белая бумага на всех их стирала.
  const база = читать('css/base.css'), светлые = читать('css/themes/light.css');
  const темы = [...читать('render/diary.js').split('export const ТЕМЫ_ДНЕВНИКА')[1].split('\n};')[0].matchAll(/([a-z]+): \{ имя:/g)].map(м => м[1]);
  const листы = темы.map(т => (светлые.match(new RegExp('\\.hud-diary-mood-' + т + ' \\{ --dl-a: (#[0-9a-f]{6}); --dl-b: (#[0-9a-f]{6})')) || []).slice(1).join());
  проверить('настроений дневника не меньше сорока', темы.length >= 40);
  проверить('у каждого настроения есть светлый лист: нет у ' + темы.filter((т, i) => !листы[i]).join(), листы.every(Boolean));
  проверить('светлые листы не повторяются', new Set(листы).size === листы.length);
  проверить('общая бумага светлых тем не заливает листы дневника', !база.split('\n').some(с => /hud-tavern-light\) \.hud-diary-entry,/.test(с)));
}
{
  // Общая бумага светлых тем не стирает смысл: статус, сила и вид узнаются по цвету.
  const блок = читать('css/themes/light.css').split('=== Различия, которые общая бумага стирала ===')[1]?.split('=== конец различий ===')[0] || '';
  const нужны = ['.stat-known', '.stat-suspected', '.stat-unknown', '.hud-dream-entry {', '.hud-ad-card.n2', '.hud-ad-card.n3', '.hud-ad-card.n4', '.hud-news-vote.is-on', '.hud-zone {', '.hud-fear {', '.is-quiet', '.is-loud', '.is-building'];
  const нет = нужны.filter(x => !блок.includes(x));
  проверить('светлые темы сохраняют различия: нет ' + нет.join(), !нет.length);
  проверить('светлые виджеты телефона не перебиты общим белым', !/light[^{]*[^(]\.hud-pw:not\(\.hud-pw-weather\):not\(\.hud-pw-music\) > \.hud-pw-in/.test(читать('css/phone-widgets.css')));
}
проверить('заводской вид — можно подобрать', видНеТронут(чистый(), ЗАВОД));
проверить('выключено настройкой — нельзя', !видНеТронут(чистый({ tavernAutoLight: false }), ЗАВОД));
проверить('выбрана тема — нельзя', !видНеТронут(чистый({ themePreset: 'kawaii' }), ЗАВОД));
проверить('свой цвет букв — нельзя', !видНеТронут(чистый({ textColor: '#ffffff' }), ЗАВОД));
проверить('свой цвет карточки — нельзя', !видНеТронут(чистый({ cardBgEnd: '#ffffff' }), ЗАВОД));
проверить('своя картинка фона — нельзя', !видНеТронут(чистый({ bgImage: 'data:image/png;base64,AA' }), ЗАВОД));
проверить('регистр цвета не важен', видНеТронут(чистый({ cardBgStart: '#0F0F14' }), ЗАВОД));
проверить('свой размер шрифта и прозрачность не мешают', видНеТронут(чистый({ fontSizeMain: 18, cardBgAlpha: 40 }), ЗАВОД));

{
  const s = чистый({ fontSizeMain: 18 });
  посветлеть(s, ЗАВОД, светлая.vars);
  проверить('посветлел: тема «Как в Таверне», пометка «сама»', s.themePreset === 'tavern' && s.tavernAuto === true);
  проверить('буквы и карточка — из Таверны', s.textColor === светлая.vars.textColor && s.cardBgStart === светлая.vars.cardBgStart);
  проверить('свой размер шрифта остался', s.fontSizeMain === 18);
  const з = чистый(); посветлеть(з, ЗАВОД, { ...светлая.vars, fontSizeMain: 11 });
  проверить('заводской размер букв тоже не меняется', з.fontSizeMain === 14);
  // Другая светлая тема: цвета меняются, своё — нет.
  перенестиЗамер(s, { ...светлая.vars, textColor: '#333333' }, s.tavernThemeVars); s.tavernThemeVars = { ...светлая.vars, textColor: '#333333' };
  проверить('следующая светлая тема меняет цвет, размер шрифта — свой', s.textColor === '#333333' && s.fontSizeMain === 18);
  вернутьЗаводской(s, ЗАВОД);
  проверить('тёмная тема: всё заводское, своё цело', JSON.stringify(s) === JSON.stringify(чистый({ fontSizeMain: 18 })));
  проверить('и снова можно подобрать', видНеТронут(s, ЗАВОД));
}
{
  const s = чистый();
  посветлеть(s, ЗАВОД, светлая.vars); s.textColor = '#112233';
  проверить('цвет поправили руками — назад сам не уходит', вернутьЗаводской(s, ЗАВОД) === null && s.themePreset === 'tavern' && s.textColor === '#112233');
}
{
  const s = чистый({ themePreset: 'tavern', tavernThemeVars: { ...светлая.vars }, textColor: светлая.vars.textColor });
  проверить('«Как в Таверне» выбрал игрок — не снимаем', вернутьЗаводской(s, ЗАВОД) === null && s.themePreset === 'tavern');
}
{
  const s = чистый(), правки = { cardBgStart: '#fff0f5' };
  посветлеть(s, ЗАВОД, светлая.vars, правки);
  проверить('«Запомнить правки» темы Таверны встают и здесь', s.cardBgStart === '#fff0f5');
  вернутьЗаводской(s, ЗАВОД, правки);
  проверить('и уходят вместе с ней', s.cardBgStart === ЗАВОД.cardBgStart && s.themePreset === '');
}
const индекс = читать('index.js'), события = читать('events.js');
проверить('на сервер уходит заводской вид, а не подобранный под этот экран', /function копияДляСервера\(\) \{[\s\S]{0,400}вернутьЗаводской\(копия/.test(индекс));
проверить('слежка идёт и без выбранной темы', /следитьЗаТаверной\(применитьТемуТаверны, \(\) => settings\.themePreset === ID_ТАВЕРНЫ \|\| видНеТронут/.test(индекс));
проверить('кнопка темы снимает пометку «сама»', /settings\.tavernAuto = false;/.test(события));
проверить('«Шаг назад» помнит пометку', /tavernAuto: settings\.tavernAuto === true/.test(события));
проверить('вид чата помнит пометку', /'tavernAuto'/.test(читать('chat-looks.js')));
проверить('выключатель есть в настройках', /hud-tavern-auto-light/.test(читать('settings-ui.js')));

console.log(`проверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
