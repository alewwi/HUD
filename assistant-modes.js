// hud-manager/assistant-modes.js
//
// Режимы ассистента. Режим — это набор умений сессии: обычный разговор (ни одного),
// одно («Сюжет», «НПС»…) или несколько сразу — «Конструктор». Умение говорит модели,
// на что смотреть в первую очередь; спрашивать в любой сессии можно о чём угодно.
// Чистый модуль: ни страницы, ни настроек. Переводят те, кто показывает.

/*
  ключ     — он же цвет и рисунок (data-mode, РИСУНКИ в render/assistant-parts.js);
  имя      — как называется, кратко — одной строкой на плитке;
  что      — что умеет, словами для игрока;
  вопросы  — с чего начать (заставка пустого разговора);
  модели   — задача для модели; только — добавка, если умение в сессии одно.
*/
export const УМЕНИЯ = [
  {
    ключ: 'hud', имя: 'Правки HUD', кратко: 'Чинит записи в HUD',
    что: ['Найдёт ошибки и повторы в HUD', 'Сверит HUD с историей', 'Допишет пропущенное'],
    вопросы: ['Проверь HUD: всё ли сходится с историей?', 'Есть ли в HUD повторы?', 'Что в HUD устарело?'],
    модели: 'HUD accuracy: look for mistakes, repeats, outdated records and mismatches between the HUD and the story, and offer edits.',
    только: 'Do not discuss the plot unless asked.',
  },
  {
    ключ: 'style', имя: 'Стиль текста', кратко: 'Улучшает слог',
    что: ['Найдёт повторы и штампы', 'Проверит, живо ли говорят герои', 'Перепишет отрывок лучше'],
    вопросы: ['Разбери стиль последнего ответа', 'Какие слова повторяются слишком часто?', 'Перепиши последнюю сцену живее'],
    модели: 'Text editor: go over the style, repeats, the logic of scenes and how the characters speak, and show how to say it better. You may rewrite passages.',
  },
  {
    ключ: 'plot', имя: 'Сюжет', кратко: 'Придумывает, что дальше',
    что: ['Предложит несколько поворотов', 'Подскажет последствия', 'Объяснит, чего хотят герои'],
    вопросы: ['Что может случиться дальше? Дай три варианта', 'Придумай неожиданный поворот', 'Чего сейчас хочет каждый персонаж?'],
    модели: 'Plot: help come up with what happens next: twists, consequences, the motives of the characters. Offer several different options, not just one.',
  },
  {
    ключ: 'npc', имя: 'НПС', кратко: 'Создаёт персонажей',
    что: ['Придумает внешность и характер', 'Даст прошлое, связи и тайны', 'Запишет готового в лорбук'],
    вопросы: ['Придумай НПС для этой сцены', 'Придумай НПС с тайной', 'Кто ещё мог бы жить рядом?'],
    модели: 'NPCs: help invent NPCs: looks, character, speech, past, ties, secrets. If something important is missing, ask. Offer to write a finished NPC to a lorebook as an entry of its own.',
  },
  {
    ключ: 'lore', имя: 'Лорбуки', кратко: 'Ведёт записи о мире',
    что: ['Заметит, что стоит записать', 'Найдёт ошибки в записях'],
    вопросы: ['Что из истории стоит записать в лорбук?', 'Какие записи лорбуков спорят с историей?'],
    модели: 'Lorebooks: notice places, people, rules and secrets of the world worth keeping and offer to write them to a lorebook; point out lorebook entries that contradict the story.',
  },
  {
    ключ: 'find', имя: 'Сыщик', кратко: 'Ищет забытое и нестыковки',
    что: ['Напомнит о забытых линиях', 'Найдёт противоречия'],
    вопросы: ['Какие линии сюжета забыты?', 'Найди нестыковки в истории'],
    модели: 'Detective: look for forgotten threads, contradictions and unanswered questions in the story, and say where each one comes from.',
  },
  {
    ключ: 'lines', имя: 'Мои реплики', кратко: 'Помогает ответить за героя',
    что: ['Предложит несколько вариантов ответа', 'Пишет в вашей манере'],
    вопросы: ['Предложи три варианта моего ответа', 'Помоги ответить смелее'],
    модели: 'The player\'s lines: help write what the player\'s character says and does, in the manner the player already writes. Give two or three ready versions with different moods; do not decide for the other characters.',
  },
  {
    ключ: 'pics', имя: 'Картинки', кратко: 'Помогает с кадром и промптом',
    что: ['Предложит ракурс, свет и одежду', 'Напишет промпт для картинки', 'Поправит то, что вышло не так'],
    вопросы: ['Помоги сделать красивый кадр из последнего фото', 'Напиши промпт для фото в телефоне', 'На картинке вышло не то, помоги исправить'],
    модели: 'Pictures: help with the photos in <phone_photos>: offer angle, light, looks, clothes and surroundings that fit the scene, write prompts, and correct what came out wrong.',
  },
  {
    ключ: 'set', имя: 'Настройки HUD', кратко: 'Настраивает HUD под вас',
    что: ['Объяснит, что включено', 'Найдёт и поменяет нужное'],
    вопросы: ['Как сделать HUD короче?', 'Что полезного сейчас выключено?'],
    модели: 'HUD settings: help tune the HUD to the player\'s taste: explain settings in simple words and offer changes.',
  },
];
const ПО_КЛЮЧУ = new Map(УМЕНИЯ.map(у => [у.ключ, у]));
export const умение = (ключ) => ПО_КЛЮЧУ.get(ключ) || null;

/** Плитки «начать новый»: обычный разговор, пять готовых режимов и конструктор. */
export const РАЗГОВОР = { ключ: 'talk', имя: 'Разговор', кратко: 'Обо всём сразу', что: ['Ответит по истории и HUD', 'Подскажет, как что работает'], вопросы: ['Что сейчас происходит и кто где?', 'Что важного забыто в сюжете?', 'Как работает HUD?'] };
export const КОНСТРУКТОР = { ключ: 'build', имя: 'Конструктор', кратко: 'Соберите свой режим', что: [], вопросы: [] };
export const РЕЖИМЫ = [РАЗГОВОР, ...['hud', 'style', 'plot', 'npc', 'pics'].map(умение), КОНСТРУКТОР];
export const режим = (ключ) => умение(ключ) || (ключ === 'build' ? КОНСТРУКТОР : РАЗГОВОР);

// До режимов задача сессии была текстом заготовки — на языке интерфейса.
const ПРЕЖНИЕ = [['hud', /^(?:Следи за точностью HUD: ищи в нём ошибки|Watch the accuracy of the HUD: look for mistakes)/], ['style', /^(?:Ты редактор текста: разбирай стиль|You are a text editor: go over style)/], ['plot', /^(?:Помогай придумывать, что будет дальше|Help come up with what happens next)/], ['npc', /^(?:Помогай придумывать НПС: внешность|Help invent NPCs: looks)/]];
const ЦЕЛИКОМ = 260; // длиннее заготовки не бывают: дальше — уже слова игрока
const прежняя = (с) => { const з = String((с && с.задача) || '').trim(); return з.length <= ЦЕЛИКОМ ? ПРЕЖНИЕ.find(([, рисунок]) => рисунок.test(з))?.[0] || '' : ''; };

/** Умения сессии, без неизвестных и повторов. */
export function умения(с) {
  if (с && Array.isArray(с.умения)) return УМЕНИЯ.map(у => у.ключ).filter(к => с.умения.includes(к));
  const к = прежняя(с);
  return к ? [к] : [];
}
/** Что игрок добавил своими словами. */
export const своя = (с) => ((с && Array.isArray(с.умения)) || !прежняя(с) ? String((с && с.задача) || '').trim() : '');
/** Ключ режима: 'talk' | умение | 'build'. */
export function режимСессии(с) {
  const у = умения(с);
  return у.length > 1 ? 'build' : у[0] || (своя(с) ? 'build' : 'talk');
}

/** Задача сессии для модели; '' — обычный разговор. */
export function задачаСессии(с) {
  const список = умения(с).map(умение), слова = своя(с);
  const роли = список.length > 1 ? 'Several roles at once. In every answer use those the question calls for and do not mention the rest:\n' + список.map(у => '- ' + у.модели).join('\n')
    : список.length ? список[0].модели + (список[0].только && !слова ? ' ' + список[0].только : '') : '';
  return [роли, слова].filter(Boolean).join('\n\n');
}

/** Как назвать сессию, если игрок не назвал. занято — имена, которые уже есть; перевод — т(). */
export function имяПоУмолчанию(набор, занято = [], перевод = (s) => s) {
  const имя = набор.length > 1 ? КОНСТРУКТОР.имя : умение(набор[0])?.имя || '';
  if (!имя) return '';
  const корень = перевод(имя), есть = new Set(занято);
  let n = 1;
  while (есть.has(n > 1 ? `${корень} ${n}` : корень)) n++;
  return n > 1 ? `${корень} ${n}` : корень;
}

/** С чего начать: вопросы заставки [[ключ умения, вопрос], …]. */
export function начать(с, сколько = 3) {
  const набор = умения(с);
  if (!набор.length) return РАЗГОВОР.вопросы.slice(0, сколько).map(q => ['talk', q]);
  const out = [];
  // По кругу: у каждого умения по вопросу, потом по второму.
  for (let i = 0; i < 3 && out.length < сколько; i++) for (const к of набор) { const q = умение(к).вопросы[i]; if (q && out.length < сколько) out.push([к, q]); }
  return out;
}

const голым = (s) => String(s || '').replace(/```[\s\S]*?(?:```|$)/g, ' ').replace(/^\s*(?:#{1,6}\s+|>\s?|[-*•]\s+)/gm, '').replace(/[*_`~]{1,3}(?=\S)|(?<=\S)[*_`~]{1,3}/g, '').replace(/\s+/g, ' ').trim();
/** Последнее сообщение разговора: { кто: 'q' | 'a', текст } или null. У ответа без слов текст пустой. */
export function последнее(с, длина = 180) {
  const з = [...((с && с.разговор) || [])].reverse().find(x => x && (x.q || x.a || (x.карты || []).length));
  if (!з) return null;
  const кто = з.a || (з.карты || []).length ? 'a' : 'q';
  const текст = голым(з[кто]);
  return { кто, текст: текст.length > длина ? текст.slice(0, длина).trimEnd() + '…' : текст };
}
