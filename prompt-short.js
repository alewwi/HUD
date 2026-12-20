// hud-manager/prompt-short.js
//
// «Короткая инструкция» (settings.hudPromptShort, по умолчанию выключена).
// Те же правила HUD, сказанные короче: без повторов и пересказов. Перехваты
// ссылаются на правила и теги переписок, теги телефона — одним списком, у
// игрока формат «как у персонажей», «кто где» и «отсутствующие главные» не
// повторяют друг друга, общие правила (коды, «nc», схема целиком, сколько
// пунктов, кавычки, формат блока) — теми же требованиями, но меньше слов.
// Около 700–800 токенов на каждый ответ.
//
// Как prompt-en.js — заменами готового текста: prompt.js остаётся прежним,
// и выключенная настройка не меняет в инструкции ни символа. Замена, которая
// в каком-то сочетании настроек не нашлась, просто оставляет прежний текст.
// Применяется до глубокой настройки и сжатых значений (prompt.js): они правят
// уже короткие строки. Русские примеры здесь те же самые, байт в байт, —
// prompt-en.js заменяет их дословно.
// TavernOS HUD © 2026 alewwi — https://github.com/alewwi/HUD — GNU AGPL-3.0, see LICENSE and NOTICE.md.

// [было, стало] — строкой (все вхождения) или регуляркой.
export const ЗАМЕНЫ_КОРОТКО = [
  // формат блока
  ["The block holds ONLY valid JSON, starts exactly with [HUD] and ends exactly with [/HUD]. Wrap the JSON in a fenced block tagged \"json\" — the opening fence right after [HUD], the closing one right before [/HUD]; it keeps markdown from corrupting the JSON.",
   "The block is exactly [HUD], then a fenced block tagged \"json\" holding ONLY valid JSON, then exactly [/HUD] — the fence keeps markdown from corrupting the JSON."],
  // одна строка
  [" Write the JSON on ONE line: no line breaks and no indentation between keys and values — the schema below is laid out on lines only for reading. A line break inside a text value is written as \\n.",
   " Write the JSON on ONE line, with no line breaks or indentation — the schema below is laid out on lines only for reading; a line break inside a text value is written as \\n."],
  // CODES
  ["- 🔤 CODES: keys and fixed labels — the part BEFORE \":\" — are short codes of 1-3 letters, each with exactly one meaning. Write them EXACTLY as given: same letters, same case, never translated or spelled out; the HUD expands them into Russian itself. Everything AFTER \":\" is written in full words: values in Russian, and where a field asks for one of the listed English words (weather, sign, status, outcome…), that whole word. The text in [brackets] only explains what goes there — never copy it. Words in <angle brackets> are placeholders: put real content in their place and never write the placeholder word itself — 'Потерять Веру: high', never 'fear: Потерять Веру — strength: high'. Free labels (names, body zones, activities, items, fears) are ordinary Russian words.",
   "- 🔤 CODES: keys and fixed labels (the part BEFORE \":\") are short codes with one meaning each — write them EXACTLY as given, same case, never translated or spelled out; the HUD expands them into Russian itself. AFTER \":\" go full words: values in Russian, or the whole English word where a field lists them (weather, sign, status, outcome…). [Brackets] only explain what goes there — never copy them. <Angle brackets> are placeholders for real content, never written themselves — 'Потерять Веру: high', never 'fear: Потерять Веру — strength: high'. Free labels (names, body zones, activities, items, fears) are ordinary Russian words."],
  // NO CHANGE
  [". Copying an unchanged field out in full is a mistake: the HUD restores it from the last HUD by itself. Any real change — an item used or moved, a bruise fading, a new memory or goal, a shift in trust — means the field in full with the update. No last HUD, or the person is not in it — in full. A field that was empty stays empty, never nc. In a field made of 'code: value' parts one unchanged part may be nc: 'nw: <new goal>; sn: nc'. Never write nc anywhere else.",
   ". Copying an unchanged field out in full is a mistake: the HUD restores it from the last HUD by itself. Any real change — an item used or moved, a bruise fading, a new memory or goal, a shift in trust — means the field in full with the update. No last HUD, or the person is not in it — in full. An empty field stays empty, never nc. In a field of 'code: value' parts one unchanged part may be nc: 'nw: <new goal>; sn: nc'; nc nowhere else."],
  // SCHEMA FIXED
  ["- 📦 SCHEMA FIXED: emit every section and every field of the schema below, every turn. Empty means [] / {} / \"empty\" — never drop a key to say \"nothing changed\". The only exceptions are fields marked ",
   "- 📦 SCHEMA FIXED: every section and field of the schema below, every turn; empty is [] / {} / \"empty\", never a dropped key. Exceptions: fields marked "],
  // HOW MANY ITEMS
  ["- 📏 HOW MANY ITEMS: list fields have NO upper limit unless their description gives a size. Give as many items as the story actually supports — one item where four are obvious is a loss of information, including when a fuller description quietly folds several real things into one instead of splitting them by ;. More detail is never a reason for fewer items: it lengthens each item, it doesn't merge neighbours into it. A single-item list is almost always a sign you stopped too early. Aim for 3+ wherever the material allows.",
   "- 📏 HOW MANY ITEMS: list fields have NO upper limit unless their description gives a size. Give as many items as the story supports — one item where four are obvious, or several real things folded into one, loses information; more detail lengthens each item, it never merges neighbours. A single-item list usually means you stopped too early: aim for 3+ wherever the material allows."],
  // FORMATTING
  ["- ⚠️ FORMATTING: use exactly these codes as keys. Quote speech and phrases inside a value with «ёлочки», never with straight double quotes — a raw \" ends the JSON string and cuts the text off; if one is unavoidable, escape it as \\\". Separate list items with ; — never with slashes — and never put ; inside a single item.",
   "- ⚠️ FORMATTING: use exactly these codes as keys. Quote speech inside a value with «ёлочки», never straight double quotes — a raw \" ends the JSON string (if unavoidable, escape it as \\\"). List items are separated by ; — never slashes, never a ; inside one item."],
  // us.Ap
  ["  \"Ap\": \"[appearance of {{user}} — same rules and order as for characters: 'М' or 'Ж', height, build, hair, eyes, skin, permanent marks; no mood, expression, pose or what they hold]\",",
   "  \"Ap\": \"[appearance of {{user}} — same rules as for characters]\","],
  // us.Prg
  ["  \"Prg\": \"[pregnancy of {{user}}, ONLY if pregnant — same format and rules as for characters: 'wk; due; fa; sy; knw; cnd; gnd; bnm; nmi; vis; crv; brn; lost']\",",
   "  \"Prg\": \"[pregnancy of {{user}}, ONLY if pregnant — same format and rules as for characters]\","],
  // us.Mns
  ["  \"Mns\": \"[menstrual cycle of {{user}}, ONLY with a uterus — same format and rules as for characters: 'cyd; cyl; phs; nxt; pms; dly; rsn'; while pregnant and until the period returns — only 'phs: paused']\",",
   "  \"Mns\": \"[menstrual cycle of {{user}}, ONLY with a uterus — same format and rules as for characters]\","],
  // us.Mrk
  ["  \"Mrk\": \"[visible body marks on {{user}} — same format and rules as for characters: '<what>: <where> — <how it looks and feels now> | <fades in: 12h, 3d>', and for scars, tattoos, piercings, birthmarks '| получен: <when>' instead of a fade time; the same mark keeps the same name every turn and is never also in Ill; 'empty' when there are none]\",",
   "  \"Mrk\": \"[visible body marks on {{user}} — same format and rules as for characters]\","],
  // UW коды
  ["Each 'code: value': 'ar: arousal and how it shows; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: where/how {{user}} touches and is touched now; rct: how the body reacts — flush, trembling, arching, clenching, goosebumps, sweat; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: anatomy — shape, size, colour, how it changes with arousal (for a man FIRST the penis's exact erect length in cm and its thickness, the same every turn, e.g. 'член 19 см, толстый'); lb: wetness — where, how much, sound and feel; ch: breasts and nipples, only if {{user}} is a woman — shape, size, hardness, sensitivity; flu: wetness, sweat, saliva, semen — where and how much; vl: how loud the sounds of the act are and what they are",
   "Each 'code: value': 'ar: arousal; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: touch now, given and received; rct: body reactions; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: anatomy — shape, size, colour, how it changes with arousal (for a man first the penis's exact length in cm and thickness, the same every turn, e.g. 'член 19 см, толстый'); lb: wetness — where, how much, sound and feel; ch: breasts and nipples, only if {{user}} is a woman; flu: fluids; vl: sounds of the act"],
  // UW коды, мужские пары (settings.malePairs)
  ["Each 'code: value': 'ar: arousal and how it shows; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: where/how {{user}} touches and is touched now; rct: how the body reacts — flush, trembling, arching, clenching, goosebumps, sweat; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: his anatomy — penis and balls: FIRST the penis's exact erect length in cm and its thickness, the same every turn, e.g. 'член 19 см, толстый'; then shape, colour, how they change with arousal; as: his anus — how tight or relaxed, stretched, wet, what it feels; flu: wetness, sweat, saliva, semen — where and how much; vl: how loud the sounds of the act are and what they are",
   "Each 'code: value': 'ar: arousal; ds: strength of desire and for what; rdy: how ready the body is, what's still missing; tch: touch now, given and received; rct: body reactions; fac: face, eyes, lips; pb: pubic hair — grooming, shape, feel; an: his penis and balls — first exact length in cm and thickness, the same every turn, e.g. 'член 19 см, толстый', then shape, erection; as: his anus — tight or relaxed, stretched, what it feels; flu: fluids; vl: sounds of the act"],
  // теги телефона
  ["    \"VOICE: prefix the text with [VOICE_M:SS], e.g. '[Sender] -> [Recipient]: [VOICE_0:42] Перезвони мне | 21:40 | Unread'. For audio instead of typing — walking, crying, in a hurry. After the tag goes the transcript — never a voice message without words.\",\n    \"PHOTO: prefix with [PHOTO: what is in the shot], e.g. '[Sender] -> [Recipient]: [PHOTO: селфи в примерочной, новое платье] Ну как? | 18:20'. Text after the tag is the caption.\",\n    \"VIDEO: same idea for a clip — [VIDEO_M:SS: what happens on screen], e.g. '[Sender] -> [Recipient]: [VIDEO_0:23: снимает на бегу, кричит и смеётся] Смотри! | 18:22'. Duration is optional. Use it when the moment only makes sense in motion.\",\n    \"CALL: a call is an EVENT, not a line — '[Sender] -> [Recipient]: [CALL: incoming, missed]' or '[CALL: outgoing, answered, 4:12]'. Direction incoming/outgoing as seen from the owner; outcome answered/declined/missed; duration only when answered. Text after the tag becomes a short note.\",\n    \"REPLY: quoting an earlier line — [REPLY: Who :: what they said], e.g. '[Sender] -> [Recipient]: [REPLY: Лена :: Ты придёшь?] Да, буду к восьми | 20:01'. The name before :: is optional. Separator is ::, never |, because | already splits the line into text, time and status.\",\n    \"FORWARD: a message passed on from someone else — [FWD: who it came from], e.g. '[Sender] -> [Recipient]: [FWD: Отдел кадров] Совещание переносится | 20:03'.\",\n    \"SOMEONE ELSE AT THE PHONE: only when the scene really puts the owner's phone in another person's hands, never guessed and never the owner — [BY: who] before a message they typed from it; the line still goes out under the owner's name, e.g. '[Sender] -> [Recipient]: [BY: Лена] Не пиши ему больше | 23:10'. Something they did there without typing — read the chat, blocked this contact — is [BY: who :: what they did] with no text after it, what they did worded to follow their name in the past tense, and a block named as a block, e.g. '[Sender] -> [Recipient]: [BY: Лена :: прочла всю переписку и заблокировала контакт] | 23:12'.\",\n    \"POLL: a poll inside the chat — [POLL: Question ;; Option = Voter, Voter ;; Option with no votes], e.g. '[Sender] -> [Recipient]: [POLL: Куда идём в пятницу? ;; Кафе = Лена, Петя ;; Кино = Мира ;; Никуда] | 20:05'. Voters by name; never write percentages, they are calculated. Separator ;;, never |.\",",
   "    \"TAGS start the message text, right after '[Sender] -> [Recipient]: '. [VOICE_M:SS] — audio instead of typing (walking, crying, in a hurry), the transcript after it, never a voice message without words: [VOICE_0:42] Перезвони мне | 21:40 | Unread. [PHOTO: what is in the shot] — text after it is the caption: [PHOTO: селфи в примерочной, новое платье] Ну как? | 18:20. [VIDEO_M:SS: what happens on screen] — a clip, when the moment only makes sense in motion; duration optional: [VIDEO_0:23: снимает на бегу, кричит и смеётся] Смотри! | 18:22. [CALL: …] — a call is an EVENT, not a line: [CALL: incoming, missed] or [CALL: outgoing, answered, 4:12]; direction incoming/outgoing as seen from the owner, outcome answered/declined/missed, duration only when answered, text after it a short note. [REPLY: Who :: what they said] — quoting an earlier line, the name optional: [REPLY: Лена :: Ты придёшь?] Да, буду к восьми | 20:01; separator ::, never |, because | splits the line into text, time and status. [FWD: who it came from] — passed on from someone else: [FWD: Отдел кадров] Совещание переносится | 20:03. [POLL: Question ;; Option = Voter, Voter ;; Option with no votes] — voters by name, never percentages (they are calculated), separator ;;, never |: [POLL: Куда идём в пятницу? ;; Кафе = Лена, Петя ;; Кино = Мира ;; Никуда] | 20:05.\",\n    \"[BY: who] — SOMEONE ELSE AT THE PHONE, only when the scene really puts the owner's phone in another person's hands, never guessed and never the owner: before a message they typed from it, the line still under the owner's name — [BY: Лена] Не пиши ему больше | 23:10. Something they did there without typing (read the chat, blocked this contact) is [BY: who :: what they did] with no text after it, worded to follow their name in the past tense, a block named as a block — [BY: Лена :: прочла всю переписку и заблокировала контакт] | 23:12.\","],
  // tp
  ["\"Keep ongoing conversations and unanswered messages alive turn to turn; incoming ones may go unanswered — busy, asleep, offline, ignoring. Unread, Deleted or Draft only when the story supports it: deleted keep their hidden text, drafts are unsent. Never invent placeholder chats or fake phone data. A message NOT from the day of sc.Dt carries its day in the time field — «Вчера, 22:30», «Позавчера, 19:05», «12.10, 14:05»; today's needs the clock only. Keep that day written the same way on later turns, so a chat spanning days stays sorted. The [VOICE_M:SS], [PHOTO: ...], [VIDEO: ...], [CALL: ...], [REPLY: ... :: ...], [FWD: ...] and [POLL: ... ;; ...] tags described for cm work here too. One line per message, as many as the conversation has.\"",
   "\"The same message rules and tags as in cm, except [BY: …]. One line per message, as many as the conversation has.\""],
  // pet
  ["  {\"n\": \"[name of a companion that exists in the story — animal, familiar, drone, robot; one object each, [] when none]\", \"sp\": \"[species or kind, e.g. 'ginger cat', 'hunting falcon', 'combat drone']\", \"ag\": \"[age, e.g. '3 years', 'kitten, 4 months', 'old, 12 years'; for a machine or spirit — how long it has served or existed]\", \"eye\": \"[OPTIONAL eye colour, once known — it is remembered]\", \"wnt\": \"[what it wants right now, a few words — food, a walk, attention, to be left alone]\", \"trt\": \"[OPTIONAL its favourite treat or snack, if known]\", \"ow\": \"[owner, or whom it is bound to]\", \"md\": \"[mood right now in a word or two]\", \"cnd\": \"[condition in a phrase: health, tiredness, charge; wounds and illnesses go to inj]\", \"inj\": \"[ONLY if hurt or ill — one group per wound, illness or breakdown, separated by |: 'nm: what it is; zn: where on the body; sg: fresh, worsening, stable, healing or healed; rc: recovery 0-100%; hl: when it will heal, in story time; trt: how it is treated or should be; scr: the scar it will leave, if any'. The SAME name every turn, updated with story time; drop it once healed]\", \"scr\": \"[OPTIONAL scars from old wounds, every turn once any exist: '<what>: <where> — <how it was got>', separated by ;]\", \"fd\": \"[diet: what it eats or runs on, when last fed or charged — companions have their own needs: they eat, sleep, get hurt, react to the scene]\", \"bnd\": \"[bond with the owner, 0-100]\", \"skl\": \"[OPTIONAL its 3-4 most telling skills, tricks or quirks — a few words each, separated by ; — replace weaker ones instead of adding more every turn]\", \"nte\": \"[OPTIONAL what it is doing right now]\", \"lv\": \"[OPTIONAL needs 0-5 each: 'sat: satiety; eng: energy; cln: cleanliness; joy: mood' — a machine instead 'chg: charge; fix: working order; joy: mood']\"}",
   "  {\"n\": \"[name of a companion that exists in the story — animal, familiar, drone, robot; one object each, [] when none]\", \"sp\": \"[species or kind: 'ginger cat', 'hunting falcon', 'combat drone']\", \"ag\": \"[age: '3 years', 'kitten, 4 months'; a machine or spirit — how long it has existed]\", \"eye\": \"[OPTIONAL eye colour, once known]\", \"wnt\": \"[what it wants right now, a few words]\", \"trt\": \"[OPTIONAL favourite treat, if known]\", \"ow\": \"[owner, or whom it is bound to]\", \"md\": \"[mood in a word or two]\", \"cnd\": \"[health, tiredness, charge; wounds go to inj]\", \"inj\": \"[ONLY if hurt or ill — groups by |: 'nm: what; zn: where; sg: fresh, worsening, stable, healing or healed; rc: recovery 0-100%; hl: when it heals, in story time; trt: treatment; scr: the scar it leaves, if any'; the SAME name every turn, drop once healed]\", \"scr\": \"[OPTIONAL old scars, every turn once any exist: '<what>: <where> — <how it was got>', separated by ;]\", \"fd\": \"[what it eats or runs on, when last fed or charged — it has its own needs: eats, sleeps, gets hurt, reacts to the scene]\", \"bnd\": \"[bond with the owner, 0-100]\", \"skl\": \"[OPTIONAL its 3-4 most telling skills or quirks, a few words each, separated by ; — replace weaker ones instead of adding more]\", \"nte\": \"[OPTIONAL what it is doing right now]\", \"lv\": \"[OPTIONAL needs 0-5: 'sat: satiety; eng: energy; cln: cleanliness; joy: mood' — a machine 'chg: charge; fix: working order; joy: mood']\"}"],
  // Кто где: «нет игрока — нет us» переезжает в «отсутствующих главных».
  [' If {{user}} is absent from the scene, omit "us".', ''],
  // Отсутствующие главные (с блоком игрока и без).
  [/- 🚪 ABSENT MAIN CHARACTERS: \{\{char\}\} and \{\{user\}\} have no reserved seat in the HUD\. When \{\{char\}\} is not in the scene — the story follows other people — leave \{\{char\}\} out of "cs" and write no diary, body diary or dream in \{\{char\}\}'s name this turn: nobody narrates events they did not witness\. The same goes for \{\{user\}\}( and "us")?\. Fill every section only with those actually present or acting this turn; an empty list is correct, never a reason to pull an absent main character in\./,
   (_, us) => `- 🚪 ABSENT MAIN CHARACTERS: {{char}} and {{user}} have no reserved seat in the HUD — fill every section only with those actually present or acting this turn. When the story follows other people, leave {{char}} out of "cs" and write no diary, body diary or dream in {{char}}'s name: nobody narrates events they did not witness. The same goes for {{user}}${us ? ' — no "us"' : ''}. An empty list is correct, never a reason to pull an absent main character in.`],
  // Болезни игрока: хвост про следы зависит от настроек — вся строка.
  [/^ {2}"Ill": "\[illnesses and injuries of \{\{user\}\}, ONLY if any — same format and rules as for characters: [^\n]*\]",$/m,
   '  "Ill": "[illnesses and injuries of {{user}}, ONLY if any — same format and rules as for characters]",'],
  // После родов у игрока — только когда роды были.
  ['  "Pp": "[after childbirth of {{user}}, ONLY if she has given birth — otherwise omit. Same format as for characters: \'bf: breast, formula or mixed; lfd: last breastfeed HH:MM; brs: breasts; sy: how she feels\']",',
   '  "Pp": "[after childbirth of {{user}}, ONLY if she has given birth, otherwise omit — same format as for characters]",'],
  // Близость игрока: после кодов — пометка, что общие с W коды значат то же.
  [/^( {2}"UW": "\[user intimacy[^\n]*?)'\. Skip a code only/m,
   "$1' — a code shared with W means what it means there. Skip a code only"],
  // --- Длинные описания полей: тот же смысл, без пересказов и лишних перечислений ---
  // Tr: доверие (замки, темп, ступени)
  ["-100 to 100 — below 0 is hostility, -100 a sworn enemy, 0 a wary stranger, 100 trust with one's life;",
   "from -100 (a sworn enemy) through 0 (a wary stranger) to 100 (trust with one's life);"],
  [" Each character has their own trust pace in TrP — slow (wary, distrustful, proud, hurt), normal or fast (open, warm, trusting), from their card and lore. The HUD holds trust to that pace: a turn without a key event raises it by at most",
   " The pace is TrP — slow (wary, proud, hurt), normal or fast (open, warm): a turn without a key event raises trust by at most"],
  ["Another relationship scale in the context (bond, affinity, affection, slow-burn tiers) measures feeling, not trust: Tr does not have to match it, and a tier like ally, friend or companion does not by itself mean high trust — a wary character can stay low while feeling close.",
   "Another relationship scale in the context (bond, affinity, slow-burn tiers) measures feeling, not trust: a wary character can stay low while feeling close."],
  ["An entry marked [held: <stage>] in the last HUD sits at the top of the stage the player has opened: keep that number and play the relation at that stage. Only on a turn whose key event earns the next stage, write one point above it — that asks the player, and the HUD holds the number until they agree.",
   "An entry marked [held: <stage>] in the last HUD is at the top of the stage the player has opened: keep that number and play that stage; only when a key event earns the next one, write one point above — that asks the player."],
  ["An entry marked [locked: <stage>] in the last HUD is fixed by the player: write it exactly as it is.",
   "An entry marked [locked: <stage>] is fixed by the player: write it exactly as it is."],
  // Rl, Prg, Bs, Mrk
  [" The '(!…)' wound mark belongs only to Tr, never here.",
   " No '(!…)' mark here."],
  ["Never on a man: her husband, partner or the father gets no Prg — he is named in fa.",
   "Never on a man — the father is named in fa."],
  [" A lift from coffee, adrenaline or a stimulant drug is borrowed: while it works, eng and awk stay up whatever the hour; when it wears off (coffee after a few hours, adrenaline soon after the danger passes, a drug in Ill once it clears) comes the crash — eng and awk drop hard, below where they were before it.",
   " That lift is borrowed: while it works, eng and awk stay up whatever the hour; when it wears off comes the crash — both drop hard, below where they were."],
  ["visible body marks and physical aftermath — bruises, scratches, grazes, redness, soreness — every turn from appearance until they fade in story time.",
   "visible body marks — bruises, scratches, grazes, redness, soreness — until they fade in story time."],
  ["The fade time is how long it takes to heal, never how long ago it appeared ('5d' is not \"5 days ago\"); it is set once and counted from sc.Dt and sc.T — keep both accurate; the look changes as it heals.",
   "The fade time is how long it takes to heal, never how long ago it appeared; it is set once; the look changes as it heals."],
  // дневник, поворот, репутация, перехваты
  ["Read the entry and name its real tone, different authors and days feel different: 'anger' only for open rage; a quiet grudge is contempt, revenge or indifference; annoyance is irritation; worry is nervous or stress.",
   "Name the entry's real tone: 'anger' only for open rage; a quiet grudge is contempt or indifference; worry is nervous or stress."],
  ["They are mere possibilities: the wind may blow somewhere else entirely, so never steer your story toward them, now or in later turns.",
   "They are only possibilities: never steer the story toward them, now or later."],
  [" — a university, a workplace, a country, a clan, gangs, police, guilds, noble houses, a court — regard ",
   " regard "],
  ["; groups only, never an individual character; one row per group, written only when its standing shifts or the group is new (REPUTATION AS UPDATES); nothing shifted — [].",
   "; one row per group (REPUTATION AS UPDATES)."],
  ["Intercepts are the OFF-SCREEN story: what others plan, fear, hide, trade or gossip about while the reply follows someone else. They may have nothing to do with this scene, pick up their own threads from earlier turns and move on without it; never a retelling of the reply. Never invent an intercept just to hand the protagonist information — it must be a conversation those people would plausibly have on their own",
   "Intercepts are the OFF-SCREEN story: what others plan, fear, hide or gossip about on their own, with threads that move on without this scene; never a retelling of the reply, never invented just to hand the protagonist information"],
  // телефон: контакты, календарь, здоровье
  ["A phone holds EVERYONE the owner would realistically have a number for — family, friends, team or crew, classmates, coworkers, the landlord, services — known from the character card, the persona, lorebook entries, relations and the whole story, not only people who appeared in recent messages. Keep every earlier contact; never drop one just because the person was not mentioned lately",
   "A phone holds EVERYONE the owner would realistically have a number for — family, friends, coworkers, the landlord, services — from the card, the persona, lorebook, relations and the whole story, not only recent messages. Never drop an earlier contact"],
  [" — that person's real name as used in the story. Not required, it is for realism: not everyone saves people by their names; leave it out when the saved name already is the name",
   " — that person's real name; leave it out when the saved name already is the name"],
  ["ONLY when the contact is saved under a cover name, a code or anything that hides who it is from someone looking at the phone — a secret lover",
   "ONLY when a cover name or a code hides who it is — a secret lover"],
  [" — the person's real name as used in the story; otherwise leave it out. A pet name or a family word hides nothing: that goes in wh, never in rn. Chats, calls and message lines still use the saved name",
   " — the person's real name; otherwise leave it out. A pet name hides nothing: that goes in wh. Chats and calls still use the saved name"],
  ["the same date system as sc.Dt; one object per entry, as many as there are; an event only if someone clearly promised or agreed to it, never a passing mood or your own plot idea",
   "the same date system as sc.Dt; an event only if someone clearly promised or agreed to it, never a passing mood or your own plot idea"],
  ["only when the story itself finished, called off or rescheduled this entry; time passing closes nothing, and an open entry has no st. A moved entry keeps its title and takes the new date in dt, never a second entry",
   "only when the story itself finished, called off or rescheduled this entry, never because time passed. A moved entry keeps its title and takes the new date in dt"],
  ["a plain number that only grows — walking, stairs, errands add, sitting adds nothing; 0 on a new day",
   "a plain number that only grows; 0 on a new day"],
  // кошелёк
  ["previous balance + every amount listed this turn, each operation counted once — never list an earlier turn's operation again. No money moved",
   "previous balance + every amount listed this turn — never list an earlier turn's operation again. No money moved"],
  ["You are the owner's bank: HUD never adds or takes money by itself, so money the owner earns arrives only when you write it. Regular income the story gives the owner — salary, stipend, pension, allowance, pay for a finished job — is a '+' line on its day, even when that day passes off-screen or in a time skip; keep the same pay day and amount each time. A fixed bill the story has set up (rent, a loan payment) works the same way",
   "HUD never adds or takes money by itself: regular income (salary, stipend, pension, allowance, pay for a finished job) is a '+' line on its day and a fixed bill (rent, a loan payment) a '-' line, even when that day passes off-screen or in a time skip; same day and amount each time"],
  ["It sets what spending is normal for them: a tycoon buys a crocodile-leather bag without blinking, someone living tight counts every coffee. Fit prices and purchases to it and to the world economy.",
   "Fit prices and purchases to it and to the world economy."],
  [" Write inc and bil once, from the character card, lorebooks and story, like holidays in the calendar; from then on leave both keys out — HUD keeps them — and write one again, whole, ONLY when the story changes the job or the bill. On every pay day and due day add the matching trx line yourself, even when the day passes off-screen. No regular income (jobless, a child on pocket money given at random) → inc []. Fired, quit, retired → drop that entry from inc (and Wk) from that turn; a final payout is one '+' trx line.",
   " Write inc and bil once, from the card, lorebooks and story; from then on leave both keys out — HUD keeps them — and write one again, whole, ONLY when the story changes the job or the bill. No regular income → inc []. Fired, quit, retired → drop that entry from inc (and Wk) from that turn."],
  ["One-off money — bonus, holiday pay, severance, a gift, a refund, a side job — is only a '+' trx line",
   "One-off money — a bonus, severance, a gift, a refund, a side job — is only a '+' trx line"],
  ["Only the owner's own money: when someone else pays the bill, treats them or buys them a gift, the owner's balance does not move and there is no line for it; money handed to the owner is a '+' line",
   "Only the owner's own money: no line when someone else pays or treats them; money handed to the owner is a '+' line"],
  // заказы и дом
  ["ONLY in the turn the owner orders or calls something from THIS phone — a ride, a delivery, an online order or an emergency service; one object per order; never repeat an earlier turn's order. kind: taxi | food | parcel | police | ambulance | fire | tow — food is any courier delivery (a restaurant, groceries, flowers), parcel an online order picked up later",
   "ONLY in the turn the owner orders or calls it from THIS phone; one object per order, never an earlier turn's. kind: taxi | food | parcel | police | ambulance | fire | tow — food is any courier delivery, parcel an online order picked up later"],
  ["only to change an order placed earlier, written again with the same kd and ti:",
   "only to change an earlier order, written again with its kd and ti:"],
  ["HUD works out pickup and arrival from traffic, weather and holidays: follow its times from the PHONE APPS note; the spending itself still goes into wl trx",
   "HUD works out pickup and arrival: follow its times from the PHONE APPS note; the spending itself still goes into wl trx"],
  ["written ONCE when the home first matters, then again only when something changes (a move, a new flatmate, a new provider or tariff) — HUD keeps the last one; the HOME note says when one is on file. Omit hm where homes get no utility bills (a world without them, a ship's cabin, a dorm with everything included).",
   "written ONCE when the home first matters, then only when something changes (a move, a flatmate, a provider, a tariff) — HUD keeps it; the HOME note says when one is on file. Omit hm where homes get no utility bills."],
  ["HUD works out usage from showers, cooking, laundry, nights away and the weather, then the bills, due dates and the yearly settlement — never write amounts owed or usage.",
   "HUD works out usage, bills, due dates and the yearly settlement — never write amounts owed or usage."],
  // общие правила
  [" One is right when there is one, four when there are four; never invent, split or reword an entry to reach a number, never drop a real one; when you write out an entry that stays, keep its words and change only what really changed in it — a bruise fading, an item used.",
   " Never invent, split or drop an entry to reach a number; an entry that stays keeps its words, except what really changed."],
  [" — they work, sleep, travel, message, plan, argue, buy, miss appointments. Never erase that life just because the protagonist cannot see it.",
   " — they work, travel, message, plan, argue — even when the protagonist cannot see it."],
];

/** Инструкция короче теми же правилами. */
export function короткийПромпт(текст) {
  let s = String(текст || '');
  for (const [было, стало] of ЗАМЕНЫ_КОРОТКО) {
    if (typeof было === 'string') { if (s.includes(было)) s = s.split(было).join(стало); }
    else s = s.replace(было, стало);
  }
  return s;
}
