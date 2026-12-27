// hud-manager/render/assistant-place.js
//
// Где игрок остановился в разговоре с ассистентом: какой абзац стоял у верхнего
// края и насколько он ушёл за край. Не число пикселей: окно открывают в другую
// ширину, картинки догружаются — а абзац остаётся тем же.

const БЛОКИ = '.hud-ask-q, .hud-ask-a, p, li, pre, tr, h1, h2, h3, h4, h5, h6, blockquote, summary';
const ходы = (лист) => [...лист.querySelectorAll('.hud-as-turn')];

/** Место чтения или null, если разговор пуст или не показан. */
export function снятьМесто(тело, лист) {
  if (!тело || !лист || !тело.clientHeight) return null;
  const верх = тело.getBoundingClientRect().top + 1, все = ходы(лист);
  const н = все.findIndex(х => х.getBoundingClientRect().bottom > верх);
  if (н < 0) return null;
  const ход = все[н], блоки = [ход, ...ход.querySelectorAll(БЛОКИ)];
  // Самый мелкий абзац под краем; край пришёлся на просвет — первый ниже него.
  let блок = 0;
  for (let i = 1; i < блоки.length; i++) {
    const р = блоки[i].getBoundingClientRect();
    if (!р.height || р.bottom <= верх) continue;
    if (р.top <= верх) { блок = i; continue; }
    if (!блок || !блоки[блок].contains(блоки[i])) { if (!блок) блок = i; }
    break;
  }
  const р = блоки[блок].getBoundingClientRect();
  // Длинный абзац на узком экране станет выше — держимся за долю, а не за пиксели.
  const за = верх - 1 - р.top;
  return { ход: ход.dataset.id || '', н, блок, ...(за > 0 && р.height ? { доля: +(за / р.height).toFixed(4) } : { выше: Math.round(за) }) };
}

/** Поставить разговор туда, где остановились. → получилось ли. */
export function вернутьМесто(тело, лист, место) {
  if (!место || !тело || !лист || !тело.clientHeight) return false;
  const все = ходы(лист);
  const ход = место.ход ? все.find(х => х.dataset.id === место.ход) : все[место.н];
  if (!ход) return false;
  const у = [ход, ...ход.querySelectorAll(БЛОКИ)][место.блок] || ход;
  const р = у.getBoundingClientRect();
  if (!р.height) return false;
  тело.scrollTop += р.top - тело.getBoundingClientRect().top + (место.доля != null ? место.доля * р.height : (Number(место.выше) || 0));
  return true;
}
