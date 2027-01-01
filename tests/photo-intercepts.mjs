// hud-manager/tests/photo-intercepts.mjs
//
// Картинки в «Перехватах» (render/intercepts.js): кнопки у снимка во всех четырёх видах,
// один ключ у одного сообщения, картинка остаётся после правки и переноса в новый ход.
// Заодно — кадр из ролика, «[PHOTO] подпись» без описания и снимок в удалённом сообщении.
// Без модели: node tests/photo-intercepts.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').split(path.sep).join('/') + '/';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ set innerHTML(v) { this.value = v; }, style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, appendChild() {}, append() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
globalThis.document = { createElement: узел, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: узел(), body: узел(), head: узел(), addEventListener() {} };
for (const k of ['info', 'warn', 'debug']) console[k] = () => {};
const контекст = { chat: [], chatMetadata: {}, name1: 'Вера Лесина', name2: 'Глеб Грей' };
globalThis.SillyTavern = { getContext: () => контекст };
const v = JSON.parse(fs.readFileSync(ROOT + 'manifest.json', 'utf8')).version;
const м = f => import('file:///' + ROOT + f + '?v=' + v);
const { settings } = await м('settings.js');
const { buildInterceptsHTML } = await м('render/intercepts.js');
const { собратьЛенту } = await м('render/msg-feed.js');
const { mergeCarryOver } = await м('render/carryover.js');
const { снимкиХода, парыПравки, снимкиПослеПравки } = await м('photo-edits.js');
const { ходСнимка } = await м('photo-origin.js');
const { параметрыКадра } = await м('phone-image-gen.js');
const { вопросПромпта, ктоВКадре } = await м('photo-prompt.js');
settings.language = 'ru';

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (ок) console.log('✓', что); else { провалов++; console.log('✗', что, typeof подробно === 'string' ? подробно.slice(0, 500) : JSON.stringify(подробно)); } };
const ключи = html => [...html.matchAll(/data-shot-key="([^"]+)"/g)].map(x => x[1]);
const рисуй = (tp, вид = 'classic', дата = '12.12.2026') => { settings.interceptsView = вид; return buildInterceptsHTML(tp, 'tp-t', true, дата); };

const парк = 'Марк -> Олег: [PHOTO: Парк в тумане] Смотри | 19:13 | Read';
const ролик = 'Олег -> Марк: [VIDEO_0:12: жмёт штангу] Рекорд | 19:15 | Read';
const безОписания = 'Олег -> Марк: [PHOTO] Мой новый мотоцикл | 19:16 | Read';
const стёрто = 'Марк -> Олег: [PHOTO: ключи от квартиры] Забудь | 19:20 | Deleted';
const черновик = 'Марк -> Олег: [PHOTO: билет] | 19:25 | Draft';
const сШапкой = 'Марк -> Олег: [FWD: Глеб] [REPLY: Олег :: где ты] [PHOTO: пирс] Тут | 19:30 | Read';
const стёртоСШапкой = 'Марк -> Олег: [REPLY: Олег :: где ты] [PHOTO] Старый пирс | 19:31 | Deleted';
const длинаПробелом = 'Олег -> Марк: [VID 0:07: волны] Шум | 19:32 | Read';
const звонок = 'Олег -> Марк: [CALL: outgoing, missed] [PHOTO: x] | 19:33 | Read';
const присланный = 'Олег -> Марк: [PHOTO: Кот (file: hud-photo-a1.jpg)] | 19:30 | Read';
const пусто = 'Олег -> Марк: [PHOTO] | 19:31 | Read';
const tp = строки => [{ target: 'Марк', chatName: 'Олег', messages: строки }];
const все = [парк, ролик, безОписания, стёрто, черновик, присланный, пусто];

let образец = null;
for (const вид of ['classic', 'term', 'sten', 'reel']) {
  const html = рисуй(tp(все), вид), к = ключи(html);
  образец ||= к;
  проверить(вид + ': кнопки у снимка, ролика, подписи, удалённого и черновика; у готового файла и пустого — нет', к.length === 5 && new Set(к).size === 5 && html.split('data-phone-generate').length === 6, к);
  проверить(вид + ': те же снимки, что в «Телефоне»', JSON.stringify(к) === JSON.stringify(образец), к);
  проверить(вид + ': присланная картинка видна', html.includes('/user/files/hud-photo-a1.jpg'));
  контекст.chatMetadata.tavernosMessagePhotos = { [к[0]]: 'hud-photo-p1.jpg', [к[1]]: 'hud-photo-v1.png' };
  const стало = рисуй(tp(все), вид);
  проверить(вид + ': нарисованное видно, у ролика — кадром', /data-media="photo"[^>]*data-media-src="\/user\/files\/hud-photo-p1\.jpg"/.test(стало) && /data-media="video"[^>]*data-media-src="\/user\/files\/hud-photo-v1\.png"/.test(стало) && стало.split('Сгенерировать заново').length === 3);
  контекст.chatMetadata = {};
}
{
  // Блочный <div> внутри <p> браузер выносит наружу, и вёрстка едет.
  for (const вид of ['term', 'sten', 'reel']) проверить(вид + ': плитка не внутри абзаца', !/<p[\s>](?:(?!<\/p>)[^])*<div/.test(рисуй(tp(все), вид)));
  const терм = рисуй(tp([парк]), 'term');
  проверить('плитка в виде знает, от кого и когда', терм.includes('data-media-from="Марк" data-media-time="19:13"'));
}
{
  // Владельца телефона, полное имя и название чата модель от хода к ходу пишет по-разному.
  const А = ключи(рисуй([{ target: 'Марк', chatName: 'Олег', messages: [парк] }]))[0];
  проверить('ключ держится за сообщение, а не за владельца и название', [{ target: 'Марк Грей', chatName: 'Марк & Олег' }, { target: 'Олег', chatName: 'Марк' }].every(ч => ключи(рисуй([{ ...ч, messages: [парк] }]))[0] === А));
  проверить('два одинаковых подряд — разные снимки', new Set(ключи(рисуй(tp([парк, парк])))).size === 2);
  const телефон = собратьЛенту([парк], { owner: 'Марк', переписка: ['Марк', 'Олег'] }).html;
  проверить('ключи перехвата и телефона не путаются', ключи(телефон)[0] !== А);
}
{
  // Своя переписка игрока — тот, кто пишет игроку, адресует снимок ему; чужая — нет.
  settings.userChat = true;
  const своя = рисуй([{ target: 'Анна', chatName: 'Вера Лесина', messages: ['Анна -> Вера Лесина: [PHOTO: Море] | 10:00 | Read'] }]);
  проверить('своя переписка: снимок адресован игроку и рисуется', своя.includes('data-shot-player-chat="1"') && ключи(своя).length === 1);
  проверить('чужая: снимок игроку не адресован', !рисуй(tp([парк])).includes('data-shot-player-chat'));
}
{
  const блок = tp => [{ inner: JSON.stringify({ sc: { Dt: '12.12.2026' }, tp }) }];
  const сырой = строки => [{ tg: 'Марк', cn: 'Олег', ms: строки }];
  const { фото } = снимкиХода(блок(сырой(все)));
  проверить('снимки хода: перехваты и ролики видны', фото.length === 7 && фото.every(ф => ф.чат === 'tp|Марк|Олег'), фото);
  const текст = tp => 'Проза.\n[HUD]\n```json\n' + блок(tp)[0].inner + '\n```\n[/HUD]';
  const другой = парк.replace('в тумане', 'в снегу'), ролик2 = ролик.replace('штангу', 'гирю');
  const пары = парыПравки(текст(сырой([парк, ролик])), текст(сырой([другой, ролик2]))).фото;
  проверить('правка: снимок и ролик узнаны', пары.length === 2 && пары[0][1].текст.includes('в снегу') && пары[1][1].текст.includes('гирю'), пары);
  const было = ключи(рисуй(tp([парк, ролик])));
  контекст.chatMetadata = { tavernosMessagePhotos: { [было[0]]: 'hud-photo-p1.jpg', [было[1]]: 'hud-photo-v1.jpg' } };
  снимкиПослеПравки(контекст.chatMetadata, текст(сырой([парк, ролик])), текст(сырой([другой, ролик2])));
  for (const вид of ['classic', 'term', 'sten', 'reel']) {
    const html = рисуй(tp([другой, ролик2]), вид);
    проверить(вид + ': после правки картинки те же', html.includes('hud-photo-p1.jpg') && html.includes('hud-photo-v1.jpg') && JSON.stringify(ключи(html)) === JSON.stringify(было));
    // Перенос из прошлого хода приносит и старый вид: снимок один, а не два.
    проверить(вид + ': старый вид рядом с новым не показан', ключи(рисуй(tp([парк, другой]), вид)).length === 1 && !рисуй(tp([парк, другой]), вид).replace(/data-shot-was="[^"]*"/g, '').includes('в тумане'));
  }
  контекст.chatMetadata = {};
  const ходы = [блок(сырой([]))[0].inner, блок(сырой([парк]))[0].inner, блок(сырой([парк, ролик]))[0].inner];
  проверить('ход, где снимок появился', ходСнимка({ вид: 'сообщение', описание: 'Парк в тумане', время: '12.12.2026, 19:13' }, 2, j => ходы[j]) === 1);
}
{
  const п = { описание: 'жмёт штангу', автор: 'Олег', игрок: false, сообщение: true };
  const с = параметрыКадра({ ...п, видео: true });
  const вопрос = с => JSON.stringify(вопросПромпта(с, ктоВКадре(с, { игрок: 'Вера' }), 'text', []));
  проверить('ролик: в промпт уходит кадр из видео, у снимка — как было', /still frame from a phone video/.test(вопрос(с)) && /candid phone photo/.test(вопрос(параметрыКадра(п))));
}
{
  const лента = строки => собратьЛенту(строки, { owner: 'Марк', переписка: ['Марк', 'Олег'], сцена: '12.12.2026' }).html;
  проверить('телефон: ролик, подпись и удалённое тоже рисуются', ключи(лента([ролик, безОписания, стёрто])).length === 3);
  проверить('подпись без описания: в плитке не повторяется', !лента([безОписания]).includes('hud-msg-photo-cap') && /data-media-desc="Мой новый мотоцикл"/.test(лента([безОписания])) && /data-shot-cap=""/.test(лента([безОписания])));
  проверить('удалённое: время есть на плитке для просмотра', лента([стёрто]).includes('data-media-time="19:20"'));
  // Шапки «переслано» и «в ответ» — не про кадр: в подпись и описание для промпта не идут.
  const подписи = h => [...h.matchAll(/data-(?:shot-cap|media-desc)="([^"]*)"/g)].map(x => x[1]);
  const ждём = JSON.stringify(подписи(лента([сШапкой, стёртоСШапкой])).sort());
  проверить('шапки не попадают в подпись снимка', !/FWD|REPLY/.test(ждём) && ждём.includes('Старый пирс') && ждём.includes('Тут'), ждём);
  for (const вид of ['classic', 'term', 'sten', 'reel']) {
    const h = рисуй(tp([сШапкой, стёртоСШапкой]), вид);
    проверить(вид + ': шапки не попадают в подпись снимка', JSON.stringify(подписи(h).sort()) === ждём, подписи(h));
    проверить(вид + ': [VID 0:07] — ролик, у звонка снимка нет', ключи(рисуй(tp([длинаПробелом]), вид)).length === 1 && !ключи(рисуй(tp([звонок]), вид)).length && !рисуй(tp([длинаПробелом]), вид).includes('[VID'));
  }
  const злой = 'Олег -> Марк: [VIDEO: <img src=x onerror=1> "кавычки"] <b>жир</b> | 10:00 | Read';
  проверить('чужая разметка не проходит', [лента([злой]), рисуй(tp([злой]), 'term'), рисуй(tp([злой.replace('Read', 'Deleted')]), 'reel')].every(h => !/<img src=x|<b>жир/.test(h)));
}
// Перехваты — чужие чаты, а не чей-то телефон: стрелка в шапке нарисована, но никуда не ведёт.
{
  const html = рисуй(tp(['Олег -> Марк: Привет | 10:00 | Read']));
  проверить('стрелка перехвата — только рисунок', html.includes('hud-intercept-back') && html.includes('⟨') && !html.includes('hud-phone-back'));
  // В режиме правки нажатие по рисунку тоже ничего не открывает (index.js, список «работает как обычно»).
  const код = (await import('node:fs')).readFileSync(new URL('../index.js', import.meta.url), 'utf8');
  проверить('стрелка перехвата не открывает окно правки', /if \(t\.closest\('input, select[^']*\.hud-intercept-back/.test(код));
}
console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
