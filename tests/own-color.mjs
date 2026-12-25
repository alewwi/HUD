// Свой цвет текста у рисованных видов: что считается выбором игрока, а что пришло с темой.
import fs from 'node:fs';

// Модули грузят друг друга с меткой версии: без неё у теста были бы свои, отдельные настройки.
const { version } = JSON.parse(fs.readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
const { settings } = await import('../settings.js?v=' + version);
const { своёЗначение, themeVars, палитрыТемы, HUD_THEME_IDS, светлаяТаверна } = await import('../themes.js?v=' + version);

let всего = 0, плохо = 0;
const проверить = (имя, ок) => { всего++; if (!ок) { плохо++; console.log('✗ ' + имя); } };
const тема = (id, пал = '') => { settings.themePreset = id; settings.themePalette = пал; settings.themeEdits = {}; settings.textColor = settings.textMutedColor = ''; Object.assign(settings, themeVars(id, пал)); };

settings.themePreset = ''; settings.themePalette = ''; settings.textColor = '';
проверить('без темы и без цвета — своего нет', своёЗначение('textColor') === '');
settings.textColor = '#22ff44';
проверить('без темы: выбранный цвет — свой', своёЗначение('textColor') === '#22ff44');

for (const id of HUD_THEME_IDS.filter(x => !['custom', 'default', 'tavern', ''].includes(x))) {
  for (const пал of ['', ...палитрыТемы(id).map(п => п.id)]) {
    if (!themeVars(id, пал)) continue;
    тема(id, пал);
    проверить(`${id} ${пал}: цвет самой темы — не свой`, своёЗначение('textColor') === '' && своёЗначение('textMutedColor') === '');
    settings.textColor = '#123456';
    проверить(`${id} ${пал}: поправленный цвет — свой`, своёЗначение('textColor') === '#123456');
  }
}

settings.themePreset = 'tavern'; settings.themePalette = ''; settings.tavernThemeVars = { textColor: '#dcdcd2' }; settings.textColor = '#DCDCD2';
проверить('«Как в Таверне»: цвет Таверны — не свой', своёЗначение('textColor') === '');
settings.tavernThemeVars = null;
проверить('«Как в Таверне» без замера не падает', своёЗначение('textColor') === '#DCDCD2');

// Игрок сам покрасил карточку в белое: общий слой светлых тем включается, иначе буквы видов белые на белом.
{
  const фон = (a, b, alpha) => Object.assign(settings, { cardBgStart: a, cardBgEnd: b, cardBgAlpha: alpha });
  фон('#ffffff', '#f3f0f5', 96);
  проверить('своё белое без темы — светлый слой', светлаяТаверна(''));
  проверить('своё белое поверх тёмной темы — светлый слой', светлаяТаверна(HUD_THEME_IDS.find(x => x === 'noir') || ''));
  проверить('у светлой темы свой слой, общий класс не нужен', !светлаяТаверна('kawaii'));
  фон('#ffffff', '#f3f0f5', 20);
  проверить('белое почти прозрачное — подложка чата решает, слой не трогаем', !светлаяТаверна(''));
  фон('#17121d', '#0d0a12', 96);
  проверить('тёмная карточка — слоя нет', !светлаяТаверна(''));
  фон('#ffffff', '#101010', 96);
  проверить('белое в чёрное — слоя нет', !светлаяТаверна(''));
}

// Приглушённый текст — плотный: прозрачная подпись просвечивает на стекле и светлых темах.
const папка = new URL('../css/', import.meta.url);
const все = [...fs.readdirSync(папка).filter(f => f.endsWith('.css')), ...fs.readdirSync(new URL('themes/', папка)).filter(f => f.endsWith('.css')).map(f => 'themes/' + f)];
for (const f of все) {
  const т = fs.readFileSync(new URL(f, папка), 'utf8');
  const прозрачные = [...т.matchAll(/--(?:lt-ink-soft|x-ink-soft|ink-soft|f-paper-soft|m-soft|t-soft|mis-soft): ([^;}]*)/g)].map(m => m[1]).filter(v => /transparent|rgba\(/.test(v));
  проверить(`${f}: приглушённые чернила непрозрачны ${прозрачные.join(' ')}`, !прозрачные.length);
}

console.log(`проверок: ${всего}, провалов: ${плохо}`);
process.exit(плохо ? 1 : 0);
