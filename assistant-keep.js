// hud-manager/assistant-keep.js
//
// Чтобы не пропадало: недописанный вопрос ассистенту и ответ, который пришёл, пока
// открыт другой чат. Чужой файл чата ради ответа не трогаем: письмо ждёт в браузере,
// пока его чат не откроют, — и переживает перезагрузку страницы.

const ЧЕРНОВИКИ = 'hud_assistant_drafts', ПИСЬМА = 'hud_assistant_mail', МЕСТА = 'hud_assistant_places';
const ЧАТОВ = 30, ПИСЕМ = 30, ХРАНИТЬ_МС = 30 * 24 * 3600 * 1000;
const объект = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function взять(место) { try { return JSON.parse(localStorage.getItem(место) || 'null'); } catch (_) { return null; } }
function положить(место, v) {
  try { if (v) localStorage.setItem(место, JSON.stringify(v)); else localStorage.removeItem(место); return true; } catch (_) { return false; }
}

/* --- Черновик: по чату и сессии. Сессия, которой ещё нет в чате, — ''. --- */

const черновики = () => { const v = взять(ЧЕРНОВИКИ); return объект(v) ? v : {}; };
export function черновик(чат, сессия = '') {
  const ч = черновики()[чат];
  return объект(ч) && объект(ч.т) && typeof ч.т[сессия] === 'string' ? ч.т[сессия] : '';
}
export function положитьЧерновик(чат, сессия, текст) {
  const s = String(текст || '');
  if (!чат || черновик(чат, сессия) === s) return;
  const все = черновики(), т = { ...(объект(все[чат]?.т) ? все[чат].т : {}) };
  if (s.trim()) т[сессия] = s; else delete т[сессия];
  delete все[чат];
  if (Object.keys(т).length) все[чат] = { когда: Date.now(), т, где: сессия };
  const свежие = Object.entries(все).sort((а, б) => (б[1]?.когда || 0) - (а[1]?.когда || 0)).slice(0, ЧАТОВ);
  положить(ЧЕРНОВИКИ, свежие.length ? Object.fromEntries(свежие) : null);
}

/** Сессии стёрты — их черновики тоже не нужны. */
export function забытьЧерновики(чат, номера) {
  const т = черновики()[чат]?.т;
  if (объект(т)) for (const id of номера) if (id && т[id]) положитьЧерновик(чат, id, '');
  for (const id of номера) положитьМесто(чат, id, null);
}
/** В какой сессии чата остановились. Помнится, только пока там есть черновик. */
export const где = (чат) => черновики()[чат]?.где;
export function открыта(чат, сессия) {
  const все = черновики();
  if (!объект(все[чат]) || все[чат].где === сессия) return;
  все[чат].где = сессия;
  положить(ЧЕРНОВИКИ, все);
}

/* --- Где остановились читать: по чату и сессии (render/assistant-place.js) --- */

const места = () => { const v = взять(МЕСТА); return объект(v) ? v : {}; };
export const место = (чат, сессия) => { const м = места()[чат]?.м?.[сессия]; return объект(м) ? м : null; };
export function положитьМесто(чат, сессия, где_) {
  if (!чат || !сессия) return;
  const было = место(чат, сессия);
  if (JSON.stringify(было) === JSON.stringify(где_ || null)) return;
  const все = места(), м = { ...(объект(все[чат]?.м) ? все[чат].м : {}) };
  delete м[сессия];
  if (где_) м[сессия] = где_;
  delete все[чат];
  if (Object.keys(м).length) все[чат] = { когда: Date.now(), м };
  const свежие = Object.entries(все).sort((а, б) => (б[1]?.когда || 0) - (а[1]?.когда || 0)).slice(0, ЧАТОВ);
  положить(МЕСТА, свежие.length ? Object.fromEntries(свежие) : null);
}

/* --- Письма: ответы в чаты, которые сейчас закрыты --- */

const всеПисьма = () => { const v = взять(ПИСЬМА); return (Array.isArray(v) ? v : []).filter(п => объект(п) && п.id && п.чат && объект(п.сессия) && Date.now() - (п.когда || 0) < ХРАНИТЬ_МС); };
const сохранитьПисьма = (все) => положить(ПИСЬМА, все.length ? все : null);
export const письма = (чат) => всеПисьма().filter(п => п.чат === чат);
/** → id письма. */
export function отправить(письмо) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  let все = [...всеПисьма(), { ...письмо, id, когда: Date.now() }].slice(-ПИСЕМ);
  // Нет места — уступают самые давние.
  while (!сохранитьПисьма(все) && все.length > 1) все = все.slice(1);
  return id;
}
export const убрать = (id) => { сохранитьПисьма(всеПисьма().filter(п => п.id !== id)); };
/** Чат переименовали. из, в — «|имя файла». */
export function переехать(из, в) {
  const к2 = (к) => (к.endsWith(из) ? к.slice(0, -из.length) + в : к);
  const п = всеПисьма(), ч = Object.entries(черновики());
  if (п.some(x => к2(x.чат) !== x.чат)) сохранитьПисьма(п.map(x => ({ ...x, чат: к2(x.чат) })));
  if (ч.some(([к]) => к2(к) !== к)) положить(ЧЕРНОВИКИ, Object.fromEntries(ч.map(([к, v]) => [к2(к), v])));
  const м = Object.entries(места());
  if (м.some(([к]) => к2(к) !== к)) положить(МЕСТА, Object.fromEntries(м.map(([к, v]) => [к2(к), v])));
}
/** Чат удалён: отвечать и дописывать некуда. имя — имя файла чата. */
export function забытьЧат(имя) {
  const его = (к) => String(к).endsWith('|' + имя);
  сохранитьПисьма(всеПисьма().filter(п => !его(п.чат)));
  const ч = Object.fromEntries(Object.entries(черновики()).filter(([к]) => !его(к)));
  положить(ЧЕРНОВИКИ, Object.keys(ч).length ? ч : null);
  const м = Object.fromEntries(Object.entries(места()).filter(([к]) => !его(к)));
  положить(МЕСТА, Object.keys(м).length ? м : null);
}
