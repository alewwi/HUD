// hud-manager/records-merge.js
//
// Записи одного человека в одном HUD — в одну, и разбор строки «Отношения».
// Вынесено из render/relations-graph.js: это нужно разбору блока (schema.js), а
// граф тянет за собой почти весь HUD. Фоновый поток разбора (parse-worker.js)
// из-за одной этой функции грузил вторую копию двух с лишним сотен модулей.
// Модули отрисовки сюда не импортировать: за размером следит tests/worker-size.mjs.

import { нужноПолноеИмя } from './korean-names.js?v=23.91.26-species.1';
import { hudFilled, имяБезПриставки, именаГруппы } from './utils.js?v=23.91.26-species.1';
import { normalizeNameText, nameLettersOnly, namePhoneticLatin, namesLikelySame, запомнитьРазныхЛюдей } from './names.js?v=23.91.26-species.1';
import { родствоИз } from './render/family-tree.js?v=23.91.26-species.1';
import { нормаИмени } from './archive-names.js?v=23.91.26-species.1';

export function parseRelationList(raw) {
  if (!hudFilled(raw)) return [];
  const source = String(raw)
    .replace(/[•●▪◦]/g, ';')
    .replace(/\r\n?/g, '\n')
    .replace(/\n+/g, ';')
    .replace(/\s+\|\s+/g, ';');
  return source.split(';').map(p => p.trim()).filter(Boolean).map(p => {
    let m = p.match(/^\s*["'«]?([^:"'«»]+?)["'»]?\s*:\s*(.+)$/);
    if (!m) m = p.match(/^\s*([^→>-]+?)\s*(?:→|->|—|–|-|=>)\s*(.+)$/);
    if (!m) return null;
    return { target: m[1].trim(), rel: m[2].trim() };
  }).filter(item => item && hudFilled(item.target) && hudFilled(item.rel))
    // «Остин Ларош, Дарен Ларош: предатели» — связь с каждым, а не узел с
    // именем из трёх людей.
    // Родство из такой записи в дерево не идёт (family-tree.js, родствоСвязи):
    // пункт помнит свою группу.
    .flatMap(item => { const группа = именаГруппы(item.target); return группа ? группа.map(target => ({ target, rel: item.rel, группа: item.target })) : [{ target: item.target, rel: item.rel }]; });
}

// Метка пола в начале «Внешности»: «М, …» / «Ж, …» (M/F по-английски).
const меткаПола = (c) => { const m = String((c && (c.Ap ?? c['Внешность'])) ?? '').match(/^\s*([МЖMF])(?=$|[\s,.;:·—–-])/u); return m ? (/[МM]/u.test(m[1]) ? 'm' : 'f') : ''; };
// Родство в «Отношениях» одного к другому («Leonard Ashby: сын») — точно
// два человека, как бы ни совпадали имена: отец и сын с одним именем.
// Себя в отношения не пишут, поэтому родной с созвучным именем — другой.
const РОДНЯ_ТИПЫ = new Set(['parent', 'child', 'grandparent', 'grandchild', 'sibling', 'uncle', 'nephew', 'cousin', 'parentInLaw', 'childInLaw']);
const имяЗаписи = (c) => String((c && (c.N || c['Имя'] || c.name || c.Name)) || '');
// Родные тёзки, известные по всему чату (архив, history-analyzer.js, на время
// своего разбора): в ходу, где родство ещё не записано, их тоже не сливаем.
let родныеТёзки = null;
export function задатьРодныхТёзок(набор) { родныеТёзки = набор && набор.size ? набор : null; }
const тёзкиРодные = (а, б) => {
  if (!родныеТёзки) return false;
  const x = нормаИмени(имяЗаписи(а)), y = нормаИмени(имяЗаписи(б));
  return x !== y && родныеТёзки.has(x) && родныеТёзки.has(y);
};
function роднаЗапись(а, б) {
  const имяБ = имяЗаписи(б);
  if (!имяБ) return false;
  return parseRelationList((а && (а.Rl ?? а['Отношения'] ?? а.Rel)) || '').some(п => {
    if (!п.target || п.группа || !namesLikelySame(п.target, имяБ)) return false;
    const р = родствоИз(п.rel);
    return !!(р && !р.чей && РОДНЯ_ТИПЫ.has(р.тип));
  });
}

// Две записи ОДНОГО HUD — это один человек? Модель сама перечислила их
// отдельно, так что похожести имён мало: «Охранник 1» и «Охранник 2»,
// «Доктор Вейн» и «Доктор Рош», «Инна» и «Инга», «Том Ларк» и «Тим Ларк»
// сливались в одну карточку, и данные второго пропадали. Сливаем, когда имя
// то же самое, когда одно — часть другого («Ада» и «Ада Вейс»), или когда это
// одно имя разными алфавитами («Mira» и «Мира»).
const словаЗаписи = (имя) => normalizeNameText(имяБезПриставки(String(имя || ''))).split(/[\s\-‐-―]+/).filter(Boolean);
const алфавит = (имя) => (/[а-яё]/i.test(имя) ? 'к' : '') + (/[a-z]/i.test(имя) ? 'л' : '');
function однаЗаписьHUD(а, б) {
  const x = словаЗаписи(а), y = словаЗаписи(б);
  if (!x.length || !y.length) return true;
  if (x.join(' ') === y.join(' ')) return true;
  if (x.length === 1 && y.length === 1) return алфавит(а) !== алфавит(б);
  if (x.length === 1 || y.length === 1) {
    const [одно, полное] = x.length === 1 ? [x[0], y] : [y[0], x];
    return [полное[0], полное[полное.length - 1]].some(с => с === одно || (алфавит(с) !== алфавит(одно) && namesLikelySame(с, одно)));
  }
  // Слово за словом с начала: «Мира Холт» — начало «Миры
  // Холт-Эшби», это один человек; «Охранник 1» и «Охранник 2» — нет.
  const [кор, длин] = x.length <= y.length ? [x, y] : [y, x];
  return кор.every((с, i) => с === длин[i] || (алфавит(с) !== алфавит(длин[i]) && namesLikelySame(с, длин[i])));
}

export function mergeCharacterRecords(characters) {
  const merged = [];
  // Два человека одного HUD — «Ян» и «Яна», «Евгений» и «Евгения» — разные
  // люди, хотя по буквам второе имя — падеж первого. Без этого «Ян» получал
  // её поля, и цикл в том числе (names.js, запомнитьРазныхЛюдей).
  const список = Array.isArray(characters) ? characters : [];
  try { запомнитьРазныхЛюдей(список.map(c => c && typeof c === 'object' ? String(c.N || c['Имя'] || c.name || c.Name || '') : '')); } catch (_) { /* как было */ }
  for (const original of список) {
    if (!original || typeof original !== 'object') continue;
    const current = { ...original };
    const rawName = current.N || current['Имя'] || current.name || current.Name || '';
    if (!hudFilled(rawName)) {
      merged.push(current);
      continue;
    }
    // Разные метки «М» и «Ж» — точно два человека, как бы ни были похожи имена.
    const пол = меткаПола(current);
    const existing = merged.find(x => namesLikelySame(rawName, x.N || x['Имя'] || x.name || x.Name || '') && однаЗаписьHUD(rawName, x.N || x['Имя'] || x.name || x.Name || '') && !(пол && меткаПола(x) && пол !== меткаПола(x)) && !роднаЗапись(current, x) && !роднаЗапись(x, current) && !тёзкиРодные(current, x));
    if (!existing) {
      current.N = rawName;
      merged.push(current);
      continue;
    }
    // Сохраняем каноническое имя первого профиля, но объединяем все данные.
    for (const [key, value] of Object.entries(current)) {
      if (key === 'N' || key === 'Имя' || key === 'name' || key === 'Name') continue;
      const old = existing[key];
      const newFilled = hudFilled(value) && !/^empty$/i.test(String(value).trim());
      const oldFilled = hudFilled(old) && !/^empty$/i.test(String(old).trim());
      if (!oldFilled && newFilled) existing[key] = value;
      else if (key === 'Rel' || key === 'rel' || key === 'Отношения' || key === 'отношения') {
        const parts = [old, value].filter(v => hudFilled(v)).map(v => String(v).trim()).filter(Boolean);
        const unique = [];
        for (const part of parts) for (const rel of parseRelationList(part)) {
          const кто = rel.группа || rel.target;
          const signature = `${rel.группа ? rel.группа.toLowerCase() : nameIdentityKey(rel.target)}::${rel.rel.toLowerCase()}`;
          if (!unique.some(x => x.sig === signature)) unique.push({ sig: signature, text: `${кто}: ${rel.rel}` });
        }
        if (unique.length) existing.Rel = unique.map(x => x.text).join('; ');
      }
    }
  }
  return merged;
}

export function nameIdentityKey(name) {
  if (нужноПолноеИмя(name)) return normalizeNameText(name);
  const s = namePhoneticLatin(name);
  return s || nameLettersOnly(name) || normalizeNameText(name);
}
