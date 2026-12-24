// hud-manager/tests/hud-stream.mjs
//
// HUD отдельным запросом — потоком (regen.js): куски разных источников, ответ
// не потоком, ошибка посреди потока, обрыв связи, обрыв по лимиту, молчание.
// Без сети и без модели: ответы — обычные Response из текста.
// node tests/hud-stream.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const КОРЕНЬ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ВЕРСИЯ = JSON.parse(fs.readFileSync(path.join(КОРЕНЬ, 'manifest.json'), 'utf8')).version;
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const узел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, appendChild() {} });
globalThis.document = { createElement: узел, createElementNS: узел, querySelector: () => null, querySelectorAll: () => [], documentElement: узел(), getElementById: () => null, addEventListener() {} };
globalThis.SillyTavern = { getContext: () => ({ chat: [] }) };
for (const k of ['info', 'debug', 'warn']) console[k] = () => {};
const R = await import('file:///' + path.join(КОРЕНЬ, 'regen.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);

let всего = 0, провалов = 0;
const проверить = (что, ок, подробно = '') => { всего++; if (!ок) { провалов++; console.log('✗', что, подробно); } else console.log('✓', что); };

const HUD = '[HUD]\n```json\n{"sc":{"T":"10:00"},"cs":[{"N":"Мира"}]}\n```\n[/HUD]';
// Текст ответа — кусками по n байт: кириллица и события режутся где попало.
const ответ = (текст, { кусок = 7, тип = 'text/event-stream' } = {}) => {
  const байты = new TextEncoder().encode(текст);
  let i = 0;
  return new Response(new ReadableStream({ pull(c) { if (i >= байты.length) { c.close(); return; } c.enqueue(байты.slice(i, i + кусок)); i += кусок; } }), { headers: { 'content-type': тип } });
};
const sse = (...события) => события.map(с => 'data: ' + (typeof с === 'string' ? с : JSON.stringify(с)) + '\n\n').join('');
const части = (т, n = 9) => { const out = []; for (let i = 0; i < т.length; i += n) out.push(т.slice(i, i + n)); return out; };
const текст = (д) => R.текстОтвета(д);

{
  let живых = 0, последний = null;
  const д = await R.прочитатьПоток(ответ(': OPENROUTER PROCESSING\n\n' + sse({ choices: [{ delta: { role: 'assistant' } }] }, { choices: [{ delta: { reasoning_content: 'думаю' } }] }, ...части(HUD).map(т => ({ choices: [{ delta: { content: т } }] })), { choices: [{ delta: {}, finish_reason: 'stop' }] }, '[DONE]')), { живой: () => живых++, ход: (х) => { последний = х; } });
  проверить('поток OpenAI: текст целиком, причина, мысли отдельно', текст(д) === HUD && д.choices[0].finish_reason === 'stop' && последний.мысли === 5 && последний.текст === HUD.length, JSON.stringify(д).slice(0, 200));
  проверить('каждый кусок — модель жива', живых > 20);
}
{
  const д = await R.прочитатьПоток(ответ(sse(...части(HUD).map(т => ({ type: 'content_block_delta', delta: { type: 'text_delta', text: т } })), { type: 'message_delta', delta: { stop_reason: 'max_tokens' } }, { type: 'message_stop' }).replace(/\n/g, '\r\n'), { кусок: 5 }));
  проверить('поток Claude (и переводы строк CRLF): текст, max_tokens — обрыв по лимиту', текст(д) === HUD && R.обрывПоЛимиту(д));
  const г = await R.прочитатьПоток(ответ(sse(...части(HUD).map(т => ({ candidates: [{ content: { parts: [{ text: 'мысль', thought: true }, { text: т }] } }] })), { candidates: [{ finishReason: 'STOP', content: { parts: [] } }] })));
  проверить('поток Gemini: мысли не попадают в текст', текст(г) === HUD && г.choices[0].finish_reason === 'stop');
  const к = await R.прочитатьПоток(ответ(sse(...части(HUD).map(т => ({ type: 'content-delta', delta: { message: { content: { text: т } } } })), { type: 'message-end', delta: { finish_reason: 'COMPLETE' } })));
  проверить('поток Cohere', текст(к) === HUD);
  const м = await R.прочитатьПоток(ответ(sse({ choices: [{ delta: { content: [{ type: 'thinking', thinking: [{ type: 'text', text: 'хм' }] }] } }] }, ...части(HUD).map(т => ({ choices: [{ delta: { content: [{ type: 'text', text: т }] } }] })), '[DONE]')));
  проверить('поток Mistral: содержимое списком', текст(м) === HUD);
  const второй = await R.прочитатьПоток(ответ(sse({ choices: [{ index: 0, delta: { content: HUD } }] }, { choices: [{ index: 1, delta: { content: 'другой' } }] }, '[DONE]')));
  проверить('второй вариант ответа не подмешивается', текст(второй) === HUD);
}
{
  const д = await R.прочитатьПоток(ответ(JSON.stringify({ choices: [{ message: { content: HUD }, finish_reason: 'stop' }] }), { тип: 'application/json' }));
  проверить('провайдер ответил одним куском — как раньше', текст(д) === HUD);
  const о = await R.прочитатьПоток(ответ(JSON.stringify({ error: { message: 'Monthly limit' } }), { тип: 'application/json' }));
  let сообщение = ''; try { текст(о); } catch (e) { сообщение = e.message; }
  проверить('ошибка с кодом 200 — её текст', /Monthly limit/.test(сообщение));
  const п = await R.прочитатьПоток(ответ(sse({ choices: [{ delta: { content: '[HUD]' } }] }, { error: { message: 'upstream timeout' } })));
  сообщение = ''; try { текст(п); } catch (e) { сообщение = e.message; }
  проверить('ошибка посреди потока — её текст, а не обрывок HUD', /upstream timeout/.test(сообщение));
}
{
  let сообщение = '';
  try { await R.прочитатьПоток(ответ(sse({ choices: [{ delta: { content: '[HUD]\n```json\n{"sc":{"T":' } }] }))); } catch (e) { сообщение = e.message; }
  проверить('поток кончился без конца и HUD не дописан — обрыв связи', сообщение === R.ОБРЫВ_СВЯЗИ);
  const д = await R.прочитатьПоток(ответ(sse({ choices: [{ delta: { content: HUD } }] })));
  проверить('без слова о конце, но HUD целый — принимаем', текст(д) === HUD);
  const л = await R.прочитатьПоток(ответ(sse({ choices: [{ delta: { reasoning_content: 'долго думаю' } }] }, { choices: [{ delta: {}, finish_reason: 'length' }] }, '[DONE]')));
  проверить('весь лимит ушёл на рассуждения — повтор с большим лимитом', R.нуженЛимитБольше(л) && !R.пустойПоток(л));
  const п = await R.прочитатьПоток(ответ(sse({ choices: [{ delta: {} }] }, '[DONE]')));
  const ф = await R.прочитатьПоток(ответ(sse({ choices: [{ delta: {}, finish_reason: 'content_filter' }] }, '[DONE]')));
  проверить('отличает пустой ответ от фильтра', R.пустойПоток(п) && !R.пустойПоток(ф));
}
{
  // Профиль Connection Manager: генератор { text, state }.
  async function* ген(...xs) { for (const x of xs) yield x; }
  let живых = 0;
  const д = await R.собратьПоток(ген({ text: '[HUD]', state: { reasoning: 'а' } }, { text: HUD, state: { reasoning: 'аб' } }), { живой: () => живых++ });
  проверить('профиль: текст последнего куска, жив на каждом', текст(д) === HUD && живых === 2 && !R.обрывПоЛимиту(д));
  for (const text of ['[HUD]{"sc":{"T":"10', 'Не могу выполнить этот запрос.', 'Ответ без разметки.', '']) {
    const data = await R.собратьПоток(ген({ text, state: { reasoning: 'мысли' } }));
    проверить('профиль без причины остановки не запускает повтор ' + text, !R.обрывПоЛимиту(data) && !R.нуженЛимитБольше(data));
  }
  проверить('профиль с явной причиной сохраняет лимит', R.обрывПоЛимиту(await R.собратьПоток(ген({ text: '[HUD]', state: { finish_reason: 'length' } }))));
  проверить('профиль: пустой ответ не подменяет причину', R.пустойПоток(await R.собратьПоток(ген())) && R.пустойПоток(await R.собратьПоток(ген({ text: '', state: {} }))));
}
{
  const код = fs.readFileSync(path.join(КОРЕНЬ, 'regen.js'), 'utf8');
  проверить('код: запрос потоком, без потока — когда провайдер его не умеет', код.includes('hudRequestBody.stream = true;') && код.includes('ПРО_ПОТОК.test(') && код.includes('hudRequestBody.stream = false; continue;'));
  проверить('код: предел ожидания заводится заново на каждом куске и каждом запросе', /const живой = \(\) => \{\s*\n\s*if \(таймерОжидания\) clearTimeout\(таймерОжидания\);/.test(код) && код.includes('прочитатьПоток(res, { живой, ход })') && код.includes('собратьПоток(поток(), { живой, ход })'));
  проверить('код: таймер хода снимается', код.includes('clearInterval(таймерХода);'));
  проверить('рассуждения поменьше: слова — по источнику', R.меньшеРассуждений('openai') === 'low' && R.меньшеРассуждений('claude') === 'min' && R.меньшеРассуждений('makersuite') === 'min' && R.меньшеРассуждений('deepseek') === undefined);
  const S = await import('file:///' + path.join(КОРЕНЬ, 'settings.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
  const ui = fs.readFileSync(path.join(КОРЕНЬ, 'settings-ui.js'), 'utf8');
  проверить('рассуждения: по умолчанию как в Таверне, выбор в панели сохраняется', S.defaultSettings.hudRegenReasoning === 'same' && ui.includes('id="hud-regen-reasoning"') && /getElementById\('hud-regen-reasoning'\)\?\.addEventListener\('change'.*saveSettings\(\)/.test(ui));
}

{
  const D = await import('file:///' + path.join(КОРЕНЬ, 'hud-diagnostics.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
  const stream = await R.прочитатьПоток(ответ(sse(
    { model:'private', choices:[{delta:{content:'Нет'}}] },
    { choices:[{finish_reason:'stop',delta:{}}] },
    { choices:[],usage:{prompt_tokens:20,completion_tokens:5,total_tokens:25} }, '[DONE]')));
  const meta = D.diagnosis(stream);
  проверить('счётчики отдельным событием после stop', meta.total === 25 && meta.output === 5 && meta.input === 20 && meta.model === 'private' && meta.finish === 'stop');
  проверить('отказ словами без разметки не означает блокировку', D.reasonFor({...meta,text:3}) === 'missing');
  проверить('отказ провайдера важнее length', !R.нуженЛимитБольше({choices:[{message:{refusal:'no'},finish_reason:'length'}]}));
  проверить('нет повтора для обычного текста даже при length', !R.нуженЛимитБольше({choices:[{message:{content:'Не могу выполнить запрос'},finish_reason:'length'}]}));
  проверить('Gemini блокировка', D.finishOf({promptFeedback:{blockReason:'SAFETY'}}) === 'blocked');
  проверить('контекст, обрыв и повреждённый блок различаются', D.failureCode({code:'context_length_exceeded'}) === 'context' && D.reasonFor({},Error('Failed to fetch')) === 'connection' && D.reasonFor({text:10,started:true}) === 'partial');
  проверить('ключ, частые запросы и сервер различаются', [401, 403, 429, 502, 400].map(http => D.reasonFor({ http, finish: 'api' })).join() === 'auth,auth,rate,server,api'
    && D.failureCode(Error('Unauthorized')) === 'auth' && D.failureCode(Error('Too Many Requests')) === 'rate' && D.failureCode(Error('Bad Gateway')) === 'server' && D.failureCode(Error('тест')) === '');
  проверить('ошибка словами: без разметки, пустой ответ объяснён, незнакомая — как есть', !/[<>]/.test(D.понятнаяОшибка(Error('<b>oops</b>'))) && /пустой ответ/.test(D.понятнаяОшибка(Error('No message generated'))) && D.понятнаяОшибка(Error('своё')) === 'своё');
  проверить('модель в отчёте: ни диска, ни адреса', D.имяМодели('koboldcpp/D:/Name/x.gguf') === 'x.gguf' && D.имяМодели('http://192.168.0.5:5001') === '' && D.имяМодели('local/http://192.168.0.5:5001/') === '' && D.имяМодели('deepseek/deepseek-r1:free') === 'deepseek/deepseek-r1:free');
  проверить('мысли сами по себе не означают исчерпанный лимит', D.reasonFor({thoughts:true}) === 'thoughts' && D.reasonFor({finish:'limit',reasoning:5,output:5}) === 'thinking');
  const report = {...meta,code:'missing',input:'private',error:'private',request:'private',model:'private'};
  // Модель теперь в отчёте: без неё причину не найти, и окно об этом говорит. Остальное — только числа.
  проверить('отчёт: модель есть, чужих полей нет', D.safeReport({ ...report, model: 'gemini-x' }).includes('gemini-x') && !D.safeReport({ ...report, model: 'gemini-x' }).includes('private'));
  const chat = [];
  D.showProblem({chat,report,valid:()=>true});
  проверить('ассистент видит отчёт только в нужном чате', D.forAssistant({chat},'ошибка HUD') && !D.forAssistant({chat:[]},'HUD') && !D.forAssistant({chat},'привет'));
  D.clearProblem(chat);
  проверить('после успеха отчёт удаляется', !D.forAssistant({chat},'HUD'));
}

/* --- Последний неудачный ответ и отчёт без истории (failed-reply.js) --- */
{
  const F = await import('file:///' + path.join(КОРЕНЬ, 'failed-reply.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
  const D = await import('file:///' + path.join(КОРЕНЬ, 'hud-diagnostics.js').replace(/\\/g, '/') + '?v=' + ВЕРСИЯ);
  const С = '\\';
  const о = { sc: { Dt: '10.10.2028', T: '19:10' }, us: { N: 'Ида', L: 'кухня', Md: 'ZZ' }, cs: [{ N: 'Тео', Th: 'Она врёт', Fr: ['тишина'] }], wg: { 'Тео': 'помог', sc: 'имя-код' }, nc: { 'Фома': 1 } };
  const json = (z, n = 2) => JSON.stringify(о, null, n).replace('ZZ', z);
  const обёртка = (x) => 'Проза про Иду.\n[HUD]\n```json\n' + x + '\n```\n[/HUD]\nхвост';
  const случаи = {
    escape: json('а ' + С + '_ б'), newline: json('а\nб'), quote: json('он "нет" сказал'), end: json('а').slice(0, 120),
    syntax: json('а').replace('"кухня",', '"кухня",,'),
  };
  for (const [что, x] of Object.entries(случаи)) for (const n of [2, 0]) {
    const р = F.скелетОтвета(обёртка(n ? x : x.replace(/\n\s*/g, '')).slice(0, что === 'end' ? -20 : undefined));
    if (что === 'newline' && !n) continue;
    проверить('скелет: ' + что + (n ? '' : ' одной строкой'), р.места.includes(что) && !/[а-яё1-9]/i.test(р.текст) && р.текст.length <= 1700, JSON.stringify(р));
  }
  const р = F.скелетОтвета(обёртка(случаи.escape)).текст;
  проверить('скелет: сломанный раздел раскрыт, целые свёрнуты', р.includes('"Md": "...👉' + С + '_...') && р.includes('"cs": [...] ✓') && !р.includes('"Th"'), р);
  const имена = F.скелетОтвета(json('а').replace('"имя-код"', '"и' + С + '_"')).текст;
  проверить('имена-ключи скрыты, даже похожие на код', имена.includes('"wg": {') && (имена.match(/"sc"/g) || []).length === 1 && !имена.includes('Тео'), имена);
  проверить('буквы кодами \\u тоже скрыты', !/0412|0435/.test(F.скелетОтвета(json(С + 'u0412' + С + 'u0435' + С + '_')).текст));
  проверить('ответ без блока, пустой и странный', F.скелетОтвета('Не могу, Вера').текст === '...' && F.скелетОтвета('').текст === '∅' && !F.скелетОтвета(null).естьБлок && typeof F.скелетОтвета('{'.repeat(5000)).текст === 'string');
  проверить('целый ответ — без мест поломки', !F.скелетОтвета(обёртка(json('а'))).места.length);
  проверить('длинный ответ хранится началом и концом', (() => { const у = F.укоротить('н'.repeat(50000) + 'к'.repeat(50000)); return у.текст.length === 60000 && у.вырезано === 40000 && у.текст.endsWith('к'); })());

  const chat = [], ctx = { chat, getCurrentChatId: () => 'чат-1' };
  D.showProblem({ chat, report: { code: 'partial', attempts: 1, text: 9 }, valid: () => true, ответ: обёртка(случаи.escape), чат: 'чат-1' });
  проверить('ответ сохранён', F.прочитатьОтвет()?.текст.includes('кухня') && D.естьПоследний());
  const отчёт = D.safeReport({ code: 'partial', attempts: 1 }, обёртка(случаи.escape));
  проверить('отчёт влезает в сообщение Телеграма, причина названа', отчёт.length < 4000 && отчёт.includes('лишний обратный слэш') && !/кухня|Тео|Ида|врёт/.test(отчёт), отчёт);
  проверить('ассистент видит место поломки и не пишет контакты сам', /👉/.test(D.forAssistant(ctx, 'почему HUD сломался')) && /never write any links/.test(D.forAssistant(ctx, 'HUD')));
  проверить('после перезагрузки — только в своём чате', !!D.forAssistant({ chat: [], getCurrentChatId: () => 'чат-1' }, 'HUD') && !D.forAssistant({ chat: [], getCurrentChatId: () => 'чат-2' }, 'HUD'));
  D.showProblem({ chat, report: { code: 'connection' }, valid: () => true, ответ: '', чат: 'чат-1' });
  проверить('пустой ответ не затирает сохранённый', F.прочитатьОтвет()?.текст.includes('кухня'));
  проверить('после ошибки без ответа ассистенту не идёт кусок от прошлой', !/👉|кухня/.test(D.forAssistant(ctx, 'HUD')) && /connection|Связь/.test(D.forAssistant(ctx, 'HUD')));
  F.удалитьОтвет();
  проверить('удалили — ответа нет нигде', !F.прочитатьОтвет() && !D.естьПоследний());
  {
    const было = globalThis.localStorage, склад = new Map();
    globalThis.localStorage = { getItem: (к) => склад.get(к) ?? null, setItem: (к, v) => склад.set(к, v), removeItem: (к) => склад.delete(к) };
    const изЧата = { текст: 'сломанный ответ', изЧата: true };
    F.сохранитьОтвет(изЧата); F.удалитьОтвет(); F.сохранитьОтвет(изЧата);
    проверить('удалённый ответ из чата не возвращается', !F.прочитатьОтвет());
    F.сохранитьОтвет({ текст: 'другой', изЧата: true });
    проверить('новый ответ сохраняется и после удаления', F.прочитатьОтвет()?.текст === 'другой' && !('изЧата' in F.прочитатьОтвет()));
    // Другая вкладка удалила — здесь копии не осталось.
    склад.clear();
    проверить('удалённое в другой вкладке не остаётся в памяти', !F.прочитатьОтвет());
    // Длинный целый ответ: стык начала и конца — не поломка.
    const длинный = обёртка(JSON.stringify({ ...о, me: Array.from({ length: 3000 }, (_, i) => 'память номер ' + i + ' про дом') }));
    F.сохранитьОтвет({ текст: длинный, отчёт: { code: 'partial' }, чат: 'чат-1' });
    const з = F.прочитатьОтвет();
    проверить('обрезанный ответ: ложной поломки на стыке нет', з.вырезано > 0 && !з.скелет.места.length && D.safeReport(з.отчёт, з.текст, з.скелет).includes('разметка целая'), JSON.stringify(з.скелет));
    // Старое сообщение из открытого чата не затирает сохранённую ошибку, новое — затирает.
    const чат2 = [], показать = (ответ, давний) => D.showProblem({ chat: чат2, report: { code: 'reply', reply: true, text: 5 }, valid: () => true, ответ, чат: 'чат-1', давний });
    F.сохранитьОтвет({ текст: 'свежая ошибка', чат: 'чат-1' });
    показать('{"us":::1}', true);
    проверить('давний ответ чата не затирает сохранённую ошибку, но ассистент видит его', F.прочитатьОтвет().текст === 'свежая ошибка' && /us":👉/.test(D.forAssistant({ chat: чат2, getCurrentChatId: () => 'чат-1' }, 'HUD')));
    показать('{"us":::1}', false);
    проверить('новый сломанный ответ сохраняется', F.прочитатьОтвет().текст === '{"us":::1}');
    F.удалитьОтвет(); globalThis.localStorage = было;
  }
  проверить('имя модели: путь на диске не уходит', D.имяМодели('C:' + С + 'Users' + С + 'kto' + С + 'm.gguf') === 'm.gguf' && D.имяМодели('/home/kto/models/m.gguf') === 'm.gguf' && D.имяМодели('home/kto/m') === 'm'
    && D.имяМодели('anthropic/claude-x') === 'anthropic/claude-x' && D.имяМодели('models/gemini-x') === 'models/gemini-x' && D.имяМодели('accounts/fireworks/models/glm') === 'accounts/fireworks/models/glm' && D.имяМодели(null) === '');
  проверить('контакты — только когда беда наша', D.кРазработчику('partial') && D.кРазработчику('phone') && !['connection', 'blocked', 'context', 'limit', 'api', 'timeout'].some(D.кРазработчику));
  // Поток оборвался: успевшее прийти достаётся через ход().
  let сам = '';
  await R.прочитатьПоток(ответ(sse({ choices: [{ delta: { content: '[HUD]{"sc":' } }] })), { ход: (х) => { сам = х.сам; } }).catch(() => {});
  проверить('оборванный поток: текст не потерян', сам === '[HUD]{"sc":', сам);
}

console.log(`\nпроверок: ${всего}, провалов: ${провалов}`);
process.exit(провалов ? 1 : 0);
