<p align="center"><img src="docs/screens/banner-en.webp" alt="TavernOS — HUD for SillyTavern: scene card, daily life, companions, world and phone" width="900"></p>

# TavernOS HUD — a living dashboard for roleplay chats in SillyTavern

<p align="center"><a href="README.md">RU</a> · <b>ENG</b></p>

<p align="center">
  <a href="https://t.me/alewwiHUD"><img src="https://img.shields.io/badge/Telegram_channel-alewwiHUD-26A5E4?style=flat-square&logo=telegram&logoColor=white" alt="Telegram channel: alewwiHUD"></a>
  <img src="https://img.shields.io/badge/Discord-alewwi-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord: alewwi">
  <br><sub>Questions, bugs, ideas — write on Telegram or Discord</sub>
</p>

> Every model reply gets a card with the state of the world: the time and weather of the scene, who is wearing what, who thinks and hides what, whose phone is blowing up with messages, how many hours a character hasn't slept or eaten, who is related to whom — and none of it gets lost from turn to turn.

<p align="center"><img src="docs/screens/en/overview.webp" alt="TavernOS card: scene header, plot twist and a character tab" width="560"></p>

TavernOS is an extension for [SillyTavern](https://github.com/SillyTavern/SillyTavern) that asks the model to send a compact `[HUD]` block with every reply and turns it into an interactive card with tabs right under the message. The interface is in English or Russian: switch **🌐 Язык / Language → ENG** at the very top of the extension settings. The model writes short English codes either way, which saves tokens.

---

## Why you need it

Long roleplay stories break on small things, and anyone who has played past a hundred messages knows it:

- **The model forgets.** A character is "again" wearing the jacket they took off three scenes ago. Yesterday's wound is gone. It was evening, and now it's morning without a single time skip.
- **The state is smeared across the text.** To remember who owes money to whom, where the gun is and what a character lied about, you have to scroll the chat.
- **You can't see behind the scenes.** What a character really thinks, what they hide, whom they text while you're not looking — it all stays in the model's head or disappears.
- **The world stands still.** No news, weather, prices or rumors — nothing for the story to hook on.
- **Memory costs tokens.** Keeping trackers by hand in every message is expensive and tiring.

TavernOS takes care of it:

- **The state is always in front of you.** One card shows where, when, who, in what, with whom and in what mood.
- **Continuity without extra tokens.** Chats, secrets, notes and events carry over from past turns *on screen only* — not a single extra character goes to the model. Old HUDs in the history shrink into short summaries; the latest one goes to the model as a snapshot so it updates the world instead of inventing it anew.
- **A second layer of the story.** Thoughts, subtext, "expectation vs reality", fears, intercepted chats of others, diaries, dreams — what isn't in the reply text itself.
- **The HUD counts what the model doesn't need to.** How many hours since eating and sleeping, the sleep debt for the week, that it's time for a shower, whether the money will last, what a character missed on their schedule while busy. The model writes nothing extra for this.
- **Beautiful.** 27 themes, more than 80 blocks with alternative views, weather and time of day in the background, avatars — a card you want to open, not a spreadsheet.

---

## What it looks like

Under every model reply there's a **TavernOS** card:

- **Scene header** — clock, date, weather, moon phase, the mood of the place. The background follows the time of day and the weather: rain, snow, fog, sunset, night.
- **Tab bar** — the characters of the scene, you, the phone, memory, daily life, intercepts, diary, dreams, nursery, world and more. A tab appears only when it has something to show.
- **Twist card** — if a real plot twist happened this turn, a banner pops up above the tabs: what happened and where it may lead.
- **Question marks** next to tab and field names — tap for an explanation: what it is, why it appeared and how to read it.

Old cards collapse into a title strip and expand on tap — a long chat stays light.

---

## Features

### 🎬 Scene

Time, date, weather, place and atmosphere. The time of day is computed from the clock adjusted for the month (in winter the sun sets earlier), with festive decorations around New Year. The moon phase sits on a disc in the header.

The scene background is a seasonal landscape that follows the time of day and the weather: sun and clouds by day, a sunset in the evening, the moon, stars and lights at night. In the medieval era, log houses, a castle, fishing nets and a wooden sled replace the signs of modern life.

**Closed scene.** For a one-on-one talk you can close the scene: the model hears only about those who are in it, nobody new walks in, and holidays, deadlines and invitations wait until it ends. Close and open it by hand from the magic wand menu next to the input box; the setting is **🧩 What the HUD will show → 🚪 Closed scene**. There you also decide whether the model may cut away to other characters ("meanwhile, across town…").

**How to show it.** The date and clock format, Celsius or Fahrenheit — **🎨 Look and language → 📅 Date, time, degrees**.

**Modern**

<table>
<tr>
<td align="center"><img src="docs/screens/seasons/summer.webp" alt="Summer: beach, palm, lighthouse" width="400"><br>Summer</td>
<td align="center"><img src="docs/screens/seasons/autumn.webp" alt="Autumn: apple trees, scarecrow, hedgehogs at the burrow" width="400"><br>Autumn</td>
</tr>
<tr>
<td align="center"><img src="docs/screens/seasons/winter.webp" alt="Winter: houses, spruces, a street lamp with a bullfinch" width="400"><br>Winter</td>
<td align="center"><img src="docs/screens/seasons/spring.webp" alt="Spring: blossoming trees, a duck with ducklings" width="400"><br>Spring</td>
</tr>
</table>

**Medieval**

<table>
<tr>
<td align="center"><img src="docs/screens/seasons/medieval-summer.webp" alt="Medieval summer" width="400"><br>Summer</td>
<td align="center"><img src="docs/screens/seasons/medieval-autumn.webp" alt="Medieval autumn" width="400"><br>Autumn</td>
</tr>
<tr>
<td align="center"><img src="docs/screens/seasons/medieval-winter.webp" alt="Medieval winter: log houses and a castle" width="400"><br>Winter</td>
<td align="center"><img src="docs/screens/seasons/medieval-spring.webp" alt="Medieval spring" width="400"><br>Spring</td>
</tr>
</table>

**Holidays**

<table>
<tr>
<td align="center"><img src="docs/screens/seasons/new-year.webp" alt="A New Year tree in the yard" width="400"><br>New Year</td>
<td align="center"><img src="docs/screens/seasons/new-year-night.webp" alt="New Year night with fireworks" width="400"><br>New Year night</td>
</tr>
<tr>
<td align="center"><img src="docs/screens/seasons/halloween.webp" alt="Jack-o'-lanterns for Halloween" width="400"><br>Halloween</td>
<td align="center"><img src="docs/screens/seasons/easter.webp" alt="Painted eggs and a basket for Easter" width="400"><br>Easter</td>
</tr>
</table>

### 👤 Characters

A separate tab for everyone the model described in the turn:

- **Look and state** — clothing, appearance, role, body, physiology, health, inventory, place.
- **Inner life** — mood, thoughts, goals, schedule, fears, lines, hidden subtext, "expectation vs reality", the key point of the turn, flag monitor, jealousy, conflict depth, exposure risk.
- **Relationships and trust** — toward each person on a −100 to 100 scale; trust shifts are visible from turn to turn.
- **Trust stages** — the scale is split into stages from "Sworn enemies" to "Kindred": the stage name and a little ladder next to each person, in every trust view, with hostility below zero. Trust does not rise above the open stage until you press "Allow"; the lock fixes trust and the stage, and the model no longer changes them. Your own names and thresholds are in the settings.
- **Trust pace** — everyone has their own: one opens up in an evening, another keeps their distance for weeks. On top of that you can set the temper of the whole story: "Slow burn", "Harsh" or "Stormy". "Cold start" keeps strangers from trusting at once, and "Streaks and cooling" speeds growth up while things go well and slows it down when the relationship is neglected. All of it is in **🧩 What the HUD will show → 👤 Characters → 📶 Trust**.
- **Relationship scars** — the model briefly writes why trust moved. A deep wound or a drop of 15 or more leaves a scar: the character remembers the hurt until trust returns. Inside it says what it takes to heal. The 🕊 "Forgive" button closes the wound, and the cross removes the scar for good, after an "Are you sure?" question: the model stops being reminded, and only a new fall in trust can bring it back. After a big shift a character stays under the impression for a few turns, and if someone is named a rival, their gain costs the player.
- **"Did anyone notice" dice** — under "Social exposure", a button: did anyone nearby notice the mask slipping. Until you press it, the dice is not rolled and nobody knows anything; the result stays under a haze, can be flipped for each person or cancelled, and the model learns it in the next reply.
- **Body state** — energy, alertness, satiety, stress, sleep and plans for tomorrow.
- **Weight and height** — a line on the card: weight, height, BMI and change. The model writes them once, then HUD asks to update them weekly in story time. If someone should not be counted, remove them in Daily life.
- **Neglected state** — a plate when a person goes several days with almost no food, water or sleep. The model shows it in the story and in time records it as an illness, and undernourishment lowers the chance of conception and disturbs the cycle.
- **Building up** — HUD sees where what has piled up is heading: a week of no sleep or food, stress through the roof, a negative balance, a Chekhov's gun past its deadline. A plate appears on the card: what is building up ("Anna snaps under too much stress", "a debt collector comes"), and on a tap, why and a "Suggest to the model" button. The idea goes to the model once, in the next reply; "No thanks" removes it for good.
- **Bets** — who bet whom, on what and what is staked ("I'll put up my McLaren that…"). The model writes the bet on the card of whoever made it, and HUD shows it on both sides. You see who the bet is with and how it ended; what it is on and the stake slide out on a tap.
- **Living details** — the model shows hunger, thirst, tiredness, stress, pain, cold and heat indoors, cycle phases, pregnancy and breastfeeding through small signs in the character's own manner instead of naming them: the strongest first, only what fits the scene, with pauses. How often is up to you: rarer, normal, more often or your own number (**🧩 What the HUD will show → 💊 Body and health → 🌿 Living details**). A separate checkbox adds **living details in intimacy**: desire, the body close to orgasm, a long scene, "after". A separate list adds **kinks and fetishes outside the scene**: the character’s reaction to a fetish in sight or a kink things are heading towards, adults only and never towards family.
- **Illnesses and injuries** — stage, symptoms, treatment and a recovery bar; body marks with a healing timer.
- **Shared memories** — accumulate across turns: the same memory reworded isn't duplicated.
- **Editing with the pencil** — “⋯” → ✎ in the card header: tap any field, plate or phone message and fix it right there. Almost everything can be edited, and where there is nothing to edit, HUD explains why. 📌 pins a field: the model can no longer rewrite it. "Fix it in earlier replies too" removes the same text from there as well, so "Regenerate" doesn't bring it back.

<details><summary>📷 The whole character tab</summary>

<p align="center"><img src="docs/screens/en/character.webp" alt="Character tab" width="520"></p>

<p align="center"><img src="docs/screens/en/consequences.webp" alt="The Building up plate: what is coming, why, and Suggest to the model" width="520"></p>

<p align="center"><img src="docs/screens/en/bets.webp" alt="A bet on the card: with whom, on what and the stake" width="420"></p>

</details>

### 🙋 You

The same set about your character — as the model sees them from outside: clothing, appearance, health, relationships, work and means, location. If you want more, one checkbox ("🧾 All player fields, like characters") gives you the full set. Plus a **"What they think of you"** summary: how each character feels about you and how much they trust you (computed from the cards, the model writes nothing extra).

### 📱 The phone

A full smartphone: a lock screen, a notification shade, a home screen with pages, widgets and a dock. Whose phone it is, you decide: the character's, your own hero's, or both.

There are eighteen apps inside, and each is turned on separately (**🧩 What the HUD will show → 📱 Phone → 📲 Screens**). An app that's off isn't requested from the model and takes no room in the request.

- **People** — messages (photos, videos, voice messages with transcripts, polls, replies, deleted messages), contacts, calls, gallery, rumors.
- **Life** — calendar, notes, maps, search, weather, health, music.
- **Money and delivery** — wallet, "On the way", "Food", "Shop", "Home".

<table><tr>
<td align="center"><img src="docs/screens/en/phone-home.webp" alt="Phone home screen with widgets" width="260"><br>Home screen</td>
<td align="center"><img src="docs/screens/en/phone.webp" alt="A chat in the character's phone" width="260"><br>Messages</td>
<td align="center"><img src="docs/screens/en/phone-wallet.webp" alt="Wallet: card, spending and transactions" width="260"><br>Wallet</td>
</tr><tr>
<td align="center"><img src="docs/screens/en/phone-order-map.webp" alt="An order on the map: the courier is on the way" width="260"><br>"On the way": the order on the map</td>
<td align="center"><img src="docs/screens/en/phone-order.webp" alt="The order sheet over the map: items and a note" width="260"><br>Order items and a note</td>
<td align="center"><img src="docs/screens/en/phone-house.webp" alt="The Home app: meters and bills" width="260"><br>"Home"</td>
</tr></table>

- **You write yourself.** Answer in the chat as your hero: a text, a voice message, a photo, a poll, a reply to a message or a forward. The other side is played by the model in a separate short request, right in the phone, with no new message in the story chat. Don't like it? "Another reply".
- **Calls.** "Call" — the model writes a short conversation at once. "Live call" — you speak yourself, line by line.
- **Someone else's hand.** The owner fell asleep or left the phone on the table? Pick it up and write to their contacts in their name. They answer the owner and don't know it was you.
- **Photos are really drawn.** The "Generate" button on a photo in a chat, in Intercepts or in the Gallery builds a prompt from its description, and your image extension or SillyTavern's built-in generator draws it. The photo shows the people named in its description (up to six), with their looks and clothes from the turn when it was taken. For a video, one frame is drawn. You can edit the prompt before sending — yourself or with the assistant — and stop the generation with the "Stop" button.
- **Wallet** — a bank with a card, payments, spending, income and a chart. A transfer also shows up in the chat itself.
- **"On the way", "Food" and "Shop"** — taxis, couriers, parcels and emergency services on a live map. The model builds a menu and a catalog for the world of your story, and you order from your own phone. If an order has a note ("the buzzer is broken, call from the street"), it gets its own plate. The order sheet pulls up over the map and goes back down.
- **"Home"** — the place, the meters and the utility bills. HUD counts the usage itself from the weather and from who stays the night. You can leave bills unpaid, but first come the warnings, then the power or the internet is cut off, and that gets into the story. Cut-offs are turned off in "🔌 Home debts".
- **The look of the phone** — in its Settings app: wallpapers, 27 icon sets, themes, message bubbles, your own presets. A look can go to all phones at once or to this one only.
- **The phone over the chat** — a floating button opens it in its own window, no need to expand the card.

<details><summary>📷 More screens: second page, trips, food, shop, calendar, health, maps</summary>

<table><tr>
<td align="center"><img src="docs/screens/en/phone-home-2.webp" alt="The second page of the home screen" width="200"><br>Second page</td>
<td align="center"><img src="docs/screens/en/phone-trips.webp" alt="A list of trips, deliveries and calls" width="200"><br>"On the way"</td>
<td align="center"><img src="docs/screens/en/phone-food.webp" alt="Food: places nearby" width="200"><br>"Food"</td>
<td align="center"><img src="docs/screens/en/phone-goods.webp" alt="Shop: the catalog" width="200"><br>"Shop"</td>
</tr><tr>
<td align="center"><img src="docs/screens/en/phone-calendar.webp" alt="Calendar" width="200"><br>Calendar</td>
<td align="center"><img src="docs/screens/en/phone-health.webp" alt="Health" width="200"><br>Health</td>
<td align="center"><img src="docs/screens/en/phone-maps.webp" alt="Maps" width="200"><br>Maps</td>
<td></td>
</tr></table>

</details>

### 📡 Intercepts

Other people's chats and conversations your character shouldn't know about — a look over the author's shoulder. They appear only when the model itself decides to show what's behind the scenes. From an intercepted chat you can open "💬 Chat" and write to that character yourself.

<p align="center"><img src="docs/screens/en/intercepts.webp" alt="An intercepted chat" width="420"></p>

### 🗝️ Medieval: the casket and overheard talk

For settings before phones, the smartphone is replaced by a **casket**: sealed letters (the seal breaks when opened), a church calendar with the moon phase, a purse with a ledger, quill notes, a map, charters and keepsakes. Intercepts are replaced by **overheard** talk: conversations through a wall and other people's letters opened in secret. The era is chosen in **🚀 Quick start → 🌍 What world**, magic in **🧩 What the HUD will show → ✨ Magic and powers**. Hidden magic keeps the blocks as they are, open magic restyles them for fantasy (mana crystals or incense, a sorcerer's coffer, lanterns), and people who wield magic get mana, abilities with limits, backlash and timed spells.

- **Period language** — labels and units fit the time: a saints' calendar instead of a calendar app, a purse with gold, silver and copper coins instead of a bank card, letters with wax seals instead of chats.
- **Parchment with any theme** — the casket and overheard talk look like aged paper with wax seals in dark, light and custom themes alike.
- **Inaudible** — what the character couldn't make out through the wall is blurred; tap it to see what was actually said.
- **Life of the era** — oaths, faith and honour, a family crest, the household, supplies, fairs and fasts, the law, tidings and riders. Each is turned on separately: **🧩 What the HUD will show → 🗝️ Casket and life of the era**.
- **Period music** — scene music can pick old music or a film-style soundtrack.

<table><tr>
<td align="center"><img src="docs/screens/en/medieval-casket.webp" alt="Casket: sealed letters" width="400"><br>Letters: a draft and an unopened one</td>
<td align="center"><img src="docs/screens/en/medieval-overheard.webp" alt="Overheard: a talk in the stable and a letter opened in secret" width="400"><br>Overheard</td>
</tr><tr>
<td align="center"><img src="docs/screens/en/medieval-purse.webp" alt="Purse: coins and a ledger" width="400"><br>Purse</td>
<td align="center"><img src="docs/screens/en/medieval-docs.webp" alt="Charters with a guild seal" width="400"><br>Charters</td>
</tr></table>

### 🧠 Memory

The tab where history accumulates instead of a snapshot:

- **Timeline** and **important** — what happened and in what order.
- **Secrets** — who hides what from whom, the danger and exposure level. A secret can be added to a lorebook with one button — then the model remembers it even without the HUD.
- **Chekhov's guns** — open plot threads: promises, threats, hints, mysteries.
- **Misunderstandings** — one event that two people read differently and keep silent about. There is a wall between them: it grows while the hurt builds up and falls when they talk it out. A tap shows both versions, and the truth hides behind "Peek". "Let them talk" asks the model to bring them together in the next reply. Who decides how it ends is up to you: the model alone or together with you.
- **Promises** — who promised what to whom, kept it or broke it.
- **Who does not know what** — a character's card shows which secrets they are unaware of, and the model is reminded not to let them slip.
- **Long lists.** Up to three items stay as they are. With more, they scroll right on PC and down on phones: this covers character pills and block views. Paper sheets and axes that can't lie sideways (scroll, notebook) scroll down on PC too. On phones a finger carries through the whole turn: at the end of a list the swipe continues in the tab, then in the chat.
- **Phone icons.** Each of the 27 themes has its own icon set for all eighteen apps. Pick one in the phone's own settings or in Customization → 🧩 Block views → Blocks: Phone → App icons: Auto by theme, Regular, or any other set; a set from another theme adapts to the theme colors, both the drawing and the tile.
- **Deleting items.** Important, Chekhov's guns and secrets have a trash icon in the header: it turns on delete mode, items get highlighted, and tapping one opens a window with every similar wording from the chat: only the checked ones are removed from the HUD of the whole chat. Message text and `[HUD_SUMMARY]` stay. Bring deleted items back in the card's “⋯” menu → “↶ Previous HUD versions”: the last 30 deletions are kept, in any order. The item also returns to blocks edited or regenerated after the deletion and to the latest HUD of the chat, so the model sees it again.
- **One-time nudge.** A star button in a block header: tap one or several pills (or "All") and they go to the model in the next reply. HUD sends nothing by itself, the nudge simply joins the request. It works from an old card too, holds for one reply and all its swipes, and a new message clears it. The queue (up to three) shows above the input.
- **Deadlines on threads.** A gun can have a date and a task kind: main, side, small. The deadline shows in the phone calendar, and an overdue thread asks for a resolution. The card itself has "Let it go off" and "Already happened". Overdue calendar plans are marked too, and the model settles whether they happened or were missed.
- **Earlier items.** Old Important items fold away, and the thirty newest stay in view.
- **Answer badge.** When HUD is waiting for your decision, a red badge with a number appears on the tab: invitations and "came up in an argument" in Memory, a closed threat outcome and check-up for a pregnant character. The same number shows in the header of a collapsed card and on the stub when the side panel is closed. The badge goes away once you answer.
- **Invitations.** When the model writes an invitation, HUD looks for your answer in your message. If it can't tell, it shows an Accept and Decline card. Promised and didn't come: the character is hurt. Once you accept, HUD offers to get ready a few days ahead: what to wear, a gift, the way there, what to talk about.
- **Emotions** — how the main characters' mood changed; **route** — where they've been during this stretch.
- **Relationship graph** — a web of everyone's ties: romance, friendship, conflict, jealousy, fear, suspicion, family, parents and children, superiors, mentors, duty, the forbidden, accomplices, shared groups. Nodes with avatars; tapping a node or a link highlights its surroundings; the graph opens full screen.
- **Family tree** — a second view of the same graph when the relationships include kinship. If the model calls someone an uncle or aunt and the HUD has no kinship with the parents, the tree asks whose sibling they are, or "not family", and remembers the answer.

<p align="center"><img src="docs/screens/en/misunderstandings.webp" alt="A misunderstanding: a wall between two characters and two versions of the event" width="480"></p>
<details><summary>📷 The Memory tab with the relationship graph</summary>

<p align="center"><img src="docs/screens/en/memory.webp" alt="Memory tab: relationship graph, timeline, secrets" width="520"></p>

</details>

<details><summary>📷 Family tree</summary>

<p align="center"><img src="docs/screens/en/family-tree.webp" alt="Family tree: mother, children, spouses" width="480"></p>

</details>

### 🧺 Daily life

Food, sleep, showers, laundry, cleaning, clothing, money and home **across all past turns**: how long since the last time, the sleep debt for the week, what's in the laundry, familiar prices, what broke, who owes whom. "Could use a shower" is computed from hours, heat and exertion; "not dressed for the weather" — when a character is out in the frost without outerwear or in the heat in a coat. The HUD derives all this from what the model writes anyway. The daily-life summary can be shown to the model as one line, only when it's on topic, or via a macro — or kept just for you.

**Weight and calories.** In Daily life everyone has a card: weight, a curve, a calorie norm that accounts for activity and pregnancy, and how much the person eats on average. Swipes create no fake gain: the last number of a story day counts. If you delete a reply with a weight, the record rolls back.

**Remove a person from Daily life.** If someone should no longer be counted, say a character who died or left, press the trash button next to their name in weight, sleep or wardrobe. After the "Are you sure?" question, their weight, sleep, wardrobe and wounds leave the tab, and the weight line leaves their card. The model stops counting their weight and sleep and no longer asks for their weight, and the summary moves to the next person in the scene. The records stay: bring the person back at the bottom of the tab, under Not counted. Each chat has its own list, and you can remove yourself too.

<details><summary>📷 The Daily life tab</summary>

<p align="center"><img src="docs/screens/en/life.webp" alt="Daily life tab: satiety, sleep, the day, food, wardrobe" width="520"></p>

</details>

### ⚔️ Combat

Appears only while there's danger: stage and turn order, distances, wounds on a silhouette, weapons with ammo, adrenaline with a crash timed by story time, composure, cover, a chase bar. In peaceful turns the model doesn't write this block and it costs nothing.

<details><summary>📷 The Combat tab</summary>

<p align="center"><img src="docs/screens/en/combat.webp" alt="Combat tab: who is where, wounds, weapons, adrenaline, composure" width="520"></p>

</details>

### 💬 Verbal duel

While an argument is going on: who leads and by how much, who conceded what, the heat, and a memory brought up in the argument.

### 📖 Diary and 🕯 body diary

The character's personal notes in their own words (subjective — they can be wrong and lie to themselves) and the body diary — an entry about the body during intimacy and after it: what it wants, what it gets, what aches and which marks are left.

<p align="center"><img src="docs/screens/en/diary.webp" alt="Character diaries" width="420"></p>

### 🌙 Dreams

What the characters dreamed tonight — in images and hints, with an interpretation under each dream: what fear or desire is behind it. A dream is veiled in mist and clears up in a few taps, as if you're remembering it in the morning. A good way to show what a character won't admit even in their diary.

<p align="center"><img src="docs/screens/en/dreams.webp" alt="Dreams tab: dreams under the mist" width="420"></p>

<details><summary>📷 Dreams after a few taps — the mist has cleared</summary>

<p align="center"><img src="docs/screens/en/dreams-open.webp" alt="Open dreams with interpretations" width="480"></p>

</details>

### 🌸 Health and family

For stories where the body and family matter — three linked blocks. Each is turned on separately in **🧩 What the HUD will show → 💊 Body and health** and appears only for those it concerns.

**Menstrual cycle.** A ring with the cycle day and current phase, the expected period, the PMS window, delays and cycle disruption from stress. Under the ring — tips for the phase and the conception chance with protection taken into account; you can "take a test" right from this block. A small "? why N%" button smoothly unfolds how the number was reached: the cycle day and where ovulation is, the chance for that day, what protection leaves, what else lowers it (breastfeeding, illness) and the result as a multiplication. The same breakdown sits in the scene modifiers — for your own chance and your partner's. The cycle is tracked for everyone who has one, including your character. If your story needs another pace, one setting changes the chance: rarer, as in real life or more often.

<details><summary>📷 The cycle card</summary>

<p align="center"><img src="docs/screens/en/cycle.webp" alt="Menstrual cycle: day 14 of 28, phases, PMS, conception chance" width="520"></p>

</details>

**Pregnancy.** The term in weeks and the trimester, a bar to the birth, the baby's size compared to a fruit, what it can already do and the next milestone. The father, symptoms, cravings, who already knows, how the pregnancy is going, the next doctor's visit and tips for the term, including warning signs. The number and sex of the babies are decided by a die roll, and you can "change fate" if you want. This goes to the model as a hidden fact or not at all, as you choose.

**Remove pregnancy.** The button next to Change fate erases the pregnancy from the HUD of the whole chat as if it never happened: the term, the babies, the dice result. Children already born and message text stay. Bring it back in the card's “⋯” menu → “↶ Previous HUD versions”.

<details><summary>📷 The pregnancy card</summary>

<p align="center"><img src="docs/screens/en/pregnancy.webp" alt="Pregnancy: week 23, bar to the birth, the baby, symptoms" width="520"></p>

</details>

**Miscarriage and abortion.** The model marks a miscarriage, abortion, missed miscarriage or stillbirth with `lost`, while a threat or bleeding stays in the "how it's going" line. If the model missed it, the **Miscarriage or abortion** button next to "The birth happened" lets you pick the kind and date. For a character without a pregnancy field, the button sits on the positive test plate. HUD closes the pregnancy for this character only: a plate replaces the countdown, and the model learns on the next turn that the pregnancy is over. Unlike Remove pregnancy, the history stays: older cards show the term as it was. **Cancel** on the plate brings everything back as it was before the mark. If you regenerate or delete the turn where the model wrote about the loss, HUD removes the mark itself. A mark made with the button stays until you cancel it.

- **Recovery depends on the term.** Before week 13 the cycle returns in about 5 weeks, from week 13 in 6, from week 22 in 8. Milk appears only late: from week 16 a little may come in, from week 22 it comes in on day 2–5 and is gone in 1–2 weeks.
- **Chance of conception.** Ovulation comes before the first period, so getting pregnant again can happen soon. Before the first ovulation there is almost no chance, until the first period it's a bit lower, then normal. After surgery, trauma or infection it stays slightly lower for about three more months.
- **Twins and triplets.** Not all babies have to be lost: the pregnancy goes on with those who remain.
- **Threat dice.** If the pregnancy field mentions a threatened miscarriage, HUD rolls for the outcome. The chance depends on the term and severity. You reveal the result with a button and can change fate; the model gets it only after that.
- **Intimacy reminder.** A translucent line just for you: the date to wait until after a loss or abortion (two to six weeks depending on the term, longer with a complication) and after childbirth (six weeks). A fresh wound on the torso says intimacy would hurt. The model does not see these reminders.
- **What stays in the history.** The Pregnancies tab in the archive shows all births and losses of the chat and who knows about them. Losses also appear in the archive Timeline. They don't go to the phone calendar.

**Check-ups.** At weeks 12, 20 and 30 the dice decide what was found: complications and the baby's traits. You reveal the result and can change fate, and the model learns only what you revealed. Serious findings have their own checkbox. Disclosure depends on the era: in the Middle Ages there are no check-ups, and nobody knows anything before the birth. The event log is in the archive and downloads as a file.

**Birth and the "Nursery".** After the "The birth happened" button, pregnancy is replaced by the postpartum period: recovery and feeding. A **"Nursery"** tab appears with a card for each baby:
- **developmental milestones** on an age scale: what the baby can already do, what's about to appear, what comes later. Milestones happen in the story itself: the first smile or the first step is remembered with its date and the words from the scene;
- **care norms by age:** feeding, sleep, diapers, teeth;
- **timers:** when to feed, how long they've slept, when the diaper was changed;
- **like the grown-ups:** state, health, thoughts, favorite things, schedule, relationships and trust toward adults, fears and first words.

When a child grows up (by default at three), they move from the "Nursery" to regular character cards.

<details><summary>📷 The Nursery tab</summary>

<p align="center"><img src="docs/screens/en/nursery.webp" alt="Nursery: three babies, milestones, care, state" width="520"></p>

</details>

### 🌍 World

A summary for today: news, rumors, ads, the weather forecast, a horoscope, online comments, exchange rates and prices, events (cinema, theater, concerts), city services (traffic, transport, incidents). The world deliberately doesn't carry over from past turns so news from different days doesn't mix. To save tokens, it can be updated once per story day.

**Meanwhile.** One or two important people off-screen: where they are, what they're doing and thinking, what they don't know and what they suspect. The model continues their previous entry, so life behind the scenes moves on too.

**Online comments** come from ordinary people of this world under their nicknames: a city forum, a chat, the darknet. They know only what is public or leaked, can be wrong, and never address the reader.

**Factions and reputation.** A separate layer of the world: how a gang, the police, a guild, classmates or the café round the corner see you. Each group has a scale from −100 to 100, an attitude in a word ("respect", "despise") and why, and shifts from past turns show like trust scars. In the settings you choose toward whom: the player, the character or both (then two tabs). Card details slide out on a tap.

**Holidays of the era.** Holidays follow the era, place and faith: Russia, Europe with each country's own day, the USA, the Middle Ages. They show in the phone calendar, a light background appears in the scene a few days ahead, and a short recap follows the next day. In a fantasy world you can turn them off in the settings.

**World holidays.** A "✦ Holidays" button in the phone calendar: the model finds the fandom's holidays or invents its own from the lorebook, persona and card — you choose the sources, the connection profile and how many holidays (or "as many as it finds"). For a known universe it takes canon first, and where canon is thin, invents holidays that fit it, with nods to the lore; for an original one it works from its materials. The list shows dates and names: leave out what you don't want with a cross, and the rest goes into the calendar in its own colour. HUD reminds the model of a holiday on the day itself or also two days before, and a week ahead (the number is a setting) offers you "Start getting ready?": get a to-do list and tick the steps off as the story goes, simply tell the model, or decline.

<p align="center"><img src="docs/screens/en/holidays-gen.webp" alt="The World holidays window: context sources, profile, found holidays with crosses" width="460"></p>

<p align="center"><img src="docs/screens/en/holidays-prep.webp" alt="A plate above the tabs: a holiday in 5 days, start getting ready?" width="520"></p>

<details><summary>📷 The World tab</summary>

<p align="center"><img src="docs/screens/en/world.webp" alt="World tab: news, rumors, forecast" width="520"></p>

<p align="center"><img src="docs/screens/en/factions.webp" alt="Factions and reputation: the scale, the attitude and why" width="520"></p>

</details>

### 🎵 Scene music

A "now playing" strip above the tabs: a **soundtrack** for the moment, like in a movie, and music **in the scene** — what the characters themselves hear (a car radio, an orchestra at a ball). The playlist is picked by a separate small request from the HUD scene, again only when the scene changes or on a button; each part can be picked separately. Tracks are checked by search, and made-up ones are marked. The ▶ button plays right in the Tavern: a clip or a full track. Volume, the number of tracks and a wish ("music for running") live right in the playlist. Each track has ♡ "like" and ⊘ "don't suggest": the next playlists lean toward your taste. You can pick the song language and a meme soundtrack (by a button, or by itself in a funny scene). If a radio plays in the scene, "In the scene" turns on a live broadcast: Radio Record or world stations. "Scene background" plays full free tracks matching the scene's mood with no breaks — from the Russian Fonau library, Audius, Incompetech, and in the Middle Ages also Wikimedia Commons; it can take over right after a song's 30-second clip. While music plays and its card is out of view, a tiny translucent icon sits at the edge. The character's phone gets a "Music" app: what they listen to now, their named playlists (the model builds them from the card, lorebooks and latest messages; "More" adds without repeats) and their "Liked". The archive gets a "Music" tab with the soundtrack by chapters. Off by default.

<p align="center"><img src="docs/screens/en/music.webp" alt="Scene music: soundtrack and in-scene music" width="520"></p>

<details><summary>📷 "Music" in the phone and the soundtrack in the archive</summary>

<p align="center"><img src="docs/screens/en/music-phone.webp" alt="The Music app in the character's phone" width="300"> <img src="docs/screens/en/music-archive.webp" alt="Archive: soundtrack by chapters" width="420"></p>

</details>

### 🐾 Companions

Animals, familiars, drones: mood, condition, diet, attachment. Their own tab — only when there are companions. Portraits are drawn, cute or realistic, as you like.

<p align="center"><img src="docs/screens/en/companions.webp" alt="Companions tab" width="420"></p>

### 📊 Custom stats

Missing something? Add it yourself: hunger, mana, standing at court, a bounty, rumours. Add as many stats as you like. For each one you set:
- **name and meaning** — describe in a small box what the stat means and what changes it; the model reads that as a rule and writes the stat every turn;
- **view** — a number, a percent ring, a 0–10 scale, stars, a description or a tag list;
- **icon and colour** — the theme accent (default), the colour of one of the field groups, or your own;
- **whose it is** — every character, the player, or one value for the whole story (then also the tab: characters, player, memory, daily life, world).

On the card a stat is a block in the theme's style. Choose its place in the settings ("after the Role field") or right on the card: press and hold the block and drag it. The shared custom-stats prompt can be rewritten completely, and one checkbox switches them all off while keeping the list. Each stat's name sits right in its owner's schema — a character's or the player's — so the model doesn't skip it.

**Every chat has its own set.** The tick on a stat turns it on only in the open story, and the double tick "All" does it for all of them. In a new chat a small window above the input field shows the stats from your earlier stories: tick the ones to bring or start without them. The "📚 Bring from earlier chats" button opens the same window. The model doesn't write a switched-off stat, and its past values return to the cards as soon as you turn it on again. A stat's name, meaning and view are shared by all chats.

**Fine tuning.** In the **🧩 What the HUD will show** group every section is split into groups, and any field — or even a single sub-label inside a field — can be switched off. Switched-off parts are cut cleanly out of the instruction: the model doesn't write them and no tokens are spent.

Two sections are not about reply fields:
- **Model notes** — what HUD adds for the model on a turn: scars, the impression after a trust shift, the rival, living details, the neglected state, the request to write the weight, holidays, deadlines and invitations. Single parts can be switched off inside, for example only the calories in the weight request.
- **On-screen hints** — what only you see: intimacy reminders, question badges, one-time nudges, check-ups and the threat die.

### 🗄 HUD archive

A summary of the whole chat history, via the **🗄 HUD archive** button in the settings. Choose a range (the whole chat, the last 50 or 200 messages) and press "Analyze". Tabs:

- **Secrets** — every secret as of the latest moment: the latest wording, the status, who knows and who doesn't. Below, "Who learned it and when" expands: date and time, the name, how they learned, status changes and the first wording. If the model rewrote a secret in its own words, it is still one card. It also shows when it appeared and when it was last mentioned.
- **Guns** — Chekhov's guns: which threads are still hanging, which fired and when; the thread history is under the card.
- **Relationships** — how pairs changed: shifts in attitude and trust by turn.
- **Trust** — on the same tab: a pair's chart, the reasons for shifts, and scars.
- **Reputation** — how the attitude of groups and factions changed.
- **Timeline** — scenes by story day: where, how many turns, how much time passed.
- **Mood** — a calendar: everyone gets a grid of story days, each cell coloured by the mood that ruled that day (the mood tracker and diary entries). A "black week" after a fight shows at once.
- **Places** — every place of the chat: how many times people went there, who comes most, who lives there (spends the night) and who works there (a shift, a post, staff), the last visit.
- **Who with whom** — a table of pairs: how many turns two people were in one place, whose trust is falling, who hasn't met in a while.
- **Pregnancies** — every pregnancy of the chat by turns: from which week to which, dates, the father, who knows, the expected birth and the outcome (birth, miscarriage, abortion). It also shows how it went (with a history by turns), symptoms, check-ups, the threat of loss and complications. Check-ups and threat outcomes you have not opened stay hidden.

Every turn number shows the scene date and time of that turn. Tabs show the number of records. The newest is on top; long lists are collapsed to 10 records with "More" and "Show all", and filters split records by status: revealed secrets, fired guns, ongoing pregnancies and so on.
- **Music** — soundtrack chapters by day (if scene music is on).
- **Statistics** and **Chat** — how many messages and days, who talks more, the model's reply length, repetition, dull zones, scene rhythm, dialogue vs description, who mentions whom. Dashboard widgets are picked with checkboxes.

The archive also works for chats the HUD has been cleaned out of: the HUD keeps a **chronicle** — short summaries of every turn in a separate file on your SillyTavern. You can attach another chat's chronicle of the same character (say, an old copy) to your own — its turns fill the gaps without duplicates. One chat can be attached: the next one replaces the previous one. A branch of the open chat is already part of its chronicle, and HUD says so. The chosen chat is remembered and stays chosen the next time the archive opens, and if it got new messages, the archive reads it again before the analysis. There's search within the report and JSON export.

### 🗂 HUD on the side

The card can live in a panel at the window edge instead of the messages. Turn it on in the settings: **🎨 Look and language → Where the HUD is**.

- **In messages** — as before.
- **On the side and in messages** — a panel with the HUD of the latest reply; cards in chat stay.
- **Only on the side** — messages get a small button with the scene time and date from that turn's HUD instead of the card; it opens the turn in the panel, and the button of the turn currently in the panel is highlighted. Full cards are not built in the feed, so long chats get noticeably lighter.

The panel opens from an icon in the Tavern top bar and sits on the right or the left (a button in the panel header or the "Edge" setting). It follows the latest reply: a new reply, a swipe, a regeneration or an edit update it on their own. Arrows and dots page through past turns, "to the latest" jumps back; the open tab stays as you page. Drag the edge to resize it — from narrow to almost the whole window, over the chat; near the chat column it snaps to it ("up to the chat"), and from then on the panel takes all the room up to the column. On phones the panel slides out over the chat and closes with a tap outside it. All views, themes and card buttons work in the panel too.

### 🔞 Adult scenes (18+, optional)

For stories with adult content, the extension has a separate set of blocks. They appear only during an intimate scene and shortly after it. Each can be turned off separately in the settings, or you can turn off this whole part at once: then the model doesn't get a word about it. Outside such scenes these blocks simply don't exist — neither on screen nor in the request.

What they give:

- **The course of the scene** — stage, setting, duration, how the characters feel and react, aftercare.
- **Schematic visualizations** — the scene's tempo and simple diagrams built from the reply text itself, with no extra fields from the model.
- **Scene clock** — how much story time has passed and what the characters missed on their schedules meanwhile: dinner, a call, a meeting.

The cycle, pregnancy and the "Nursery" are not part of this: they're described above under "Health and family" and are turned on separately.

This part of the instruction is the largest, so by default it goes to the model **only while a scene is actually happening** (you can choose "always" or "never"). HUD tells that a scene is happening both from the text and from the last HUD: arousal in physiology, body, thoughts or subtext, desire in the diary or the body diary. There are deliberately no screenshots of these blocks in the README.

---

## Tools

| Tool | What it does |
|---|---|
| 🔄 **HUD regeneration** | Rebuilds only the message's HUD without touching the reply text. Can use another, cheaper connection profile, with chosen lorebooks and the card description. |
| ➕ **Create HUD** | A button on replies without a block — add a HUD to an existing message. |
| ✂️ **Fix HUD (Cut & Regen)** | In the wand menu by the input field — cut a broken or unfinished HUD out of the last reply and create a new one. The story does not change. |
| ↶ **HUD versions** | The previous HUD isn't lost on regeneration — restore it with one button. |
| 🩺 **Completeness check** | After a reply, the HUD is checked for required fields. An incomplete one can be completed by regeneration, or you can just get a warning. There's also a check for contradictions with daily life. |
| ✎ **Editing in place** | “⋯” → ✎ in the card header: tap what the model got wrong and fix it. Works for almost everything, including the phone, "Home", the "Nursery" and milestones. 📌 pins a field so the model doesn't rewrite it. |
| 🧩 **Fill in what was missed** | If the previous HUD missed something required, a short request to include it now rides along with the regular request. It's not a separate generation. |
| 🎯 **Field reminders** | If the model in this chat regularly leaves thoughts, the diary or the horoscope empty, a short reminder is added to the instruction. Counted separately for each model. The setting is "Remind about fields the model skips". |
| ↺ **HUD from the stream** | Sometimes the model does write the HUD, but a proxy or SillyTavern cuts it off on the way. "↺ Recover the HUD from the stream" takes the block from what managed to arrive. |
| ❓ **Assistant** | A window for questions to an assistant: why a character behaves like this, what they hide, where a HUD record came from. It suggests HUD fixes (before → after), and any of them can be undone. On request it fills in what the model missed. Asked why a reply turned out like this, it shows the real line of the request to the model. To look at older replies or the whole request it asks for permission. It answers from the HUD, recent messages, author's notes, the card, the persona and lorebooks — whatever you choose. It explains how the HUD works, using the guide and the list of all settings, finds the one you need and offers to change it. Every chat has its own sessions; any message can be copied, asked again, deleted or branched off, and your own can be edited. An answer has variants (‹ 1/2 ›), a broken-off one can be continued, and it can appear as it is typed. It writes to lorebooks: new entries, edits, whole lorebooks — with a card and an undo. It looks at pictures and files and remembers important things between chats. On request it also edits the chat messages themselves: corrects a word, rewrites, extends, inserts, hides or deletes — with a card and an undo. Nothing in the chat changes without you. |
| 🎵 **Scene music** | A "now playing" strip above the tabs: a soundtrack for the moment and the music the characters hear. Picked by a separate small request from the HUD scene, again only when the scene changes or on a button; "Soundtrack" and "In the scene" can also be picked separately. Tracks are checked by search in turn — iTunes, NetEase, QQ Music, until the first hit; made-up ones are marked. The ▶ button plays a track right in the Tavern: a 30-second iTunes clip or, optionally, the full track — from YouTube via Invidious mirrors, via an unofficial NetEase service, or via MoodTube; the next one starts by itself. Volume, track count and a wish for the playlist ("music for running") are right in the open playlist. There are also links to Yandex Music, Spotify, YouTube and SoundCloud, and the MoodTube queue. A track's ♡ "like" and ⊘ "don't suggest" are your taste: the model leans toward what you liked and never suggests what you banned. Song language; a meme soundtrack (one-off button, in a funny scene, or always). Radio in the scene: the model names the station genre and a live broadcast plays — Radio Record (117 genre stations, for Russia and Russian genres) or world stations from the radio-browser catalog. A floating "now playing" icon while the music's card is out of view. Scene background in full: a queue of full free tracks matching the scene's mood with no model request — Fonau (a Russian library, search in Russian), Audius, Incompetech (catalog built in), in the Middle Ages Wikimedia Commons; it follows a song's clip right away. The playlist is stored in the turn and in the chronicle; the archive has a "Music" tab with chapters by day. The character's phone has a "Music" app: what they listen to now, named playlists (a separate request from the card, lorebooks and latest messages; "More" adds without repeats) and their own "Liked" — it goes only into their requests. Off by default. |
| 📚 **Save to Lorebook** | A secret or fact from the HUD becomes a lorebook entry with one button — you can let the model write it from the scene context. |
| 🗄 **HUD archive** | A summary of the whole chat history: secrets, Chekhov's guns, relationships, timeline, past pregnancies, statistics and a dashboard — how everything changed and how many days passed. With JSON export. |
| 🗑 **Question before deleting** | Before deleting a scar, a custom stat, a theme, a picture, a person from Daily life and other important things, HUD asks "Are you sure?" and says whether it can be undone. |
| ≈ **Token budget** | A "≈4.1k" chip in the card: how much the HUD instruction costs and what weighs how much in it. |
| 📘 **Guide and "What's new"** | A guide to every block and setting right in the extension, and after an update, a window with what changed. |

---

## Appearance

The **🎨 Customization** window with a live preview:

- **27 ready-made themes in 7 sets** — Kawaii, Dark Academia, Vamp, Cyberpunk, Noir, Middle Ages, Fantasy, Crime, Web 1.0, Cottagecore, Ice, Deep sea, Steampunk, Dieselpunk, Solarpunk, Biopunk, Space opera, Feudal Japan, Ancient Egypt, Western, Pirates, Witchcraft, Voodoo, Space horror, Darkroom, Tea Party, Bullet Journal. Light and dark; many themes have spare palettes — the same drawings in other colors.
- **Your own theme** — palette, glow, glass (frosted, tinted, clear, pearl, liquid), fonts, blur, separate colors for memory, the phone, alerts and intercepts. The theme file takes the whole look: colors, fonts, block views, decorations. You can share it — when loading someone else's file, only known fields are taken and their values are checked.
- **More than 80 blocks with alternative views** — for example, trust as bars, hearts, a shield, a traffic light or orbits; fears as a list, thermometers, skulls, clouds or a radar; secrets as safes, folders, a web or envelopes; the route as a diagram, a strip, a map or tickets.
- **Wide screen** — how blocks stand when the chat is stretched on a computer: “Wide blocks, up to three”, “Narrow columns, up to four” or “As before”. Dividers run the full width, with their whole section below. Nothing changes on a phone.
- **Clothespins** — choose which blocks come first on a tab. Press the pale clothespin in the corner of a block: it turns bright and the block moves to the top, the others follow. Clip as many as you like. Change the order in “Block order” — an item of the card's “⋯” menu; everything clipped at once is in Customization → 📎 Clothespins. Works on every tab except the phone and intercepts.
- **Tab order** — arrange the card's tabs (characters, phone, memory, daily life, diary…) in any order right in the chat: press and hold a tab for half a second and drag it along the strip — with a finger or the mouse, it works on phones too (a short tap still opens the tab, and a swipe scrolls the strip). The same in Customization → 🗂 Tabs: by the ⠿ handle or with ↑ ↓ buttons. Any tab can be pinned first or hidden — a hidden block is still written and accumulates, and you can see what it costs in tokens.
- **Avatars** — one image for any number of name spellings; names listed together count as one person in the graph, chats and intercepts. Photos show wherever there used to be initials: in relationships, combat, the diary, dreams, intercepts, the phone, pets and other avatar circles, in any block view. The pencil on a portrait changes the picture right in the card: a file, the clipboard or a link, with cropping. Avatars live on your SillyTavern server, so the phone sees them too.
- **Its own look for every chat** — the era, theme, fonts and block views are remembered for each story separately and come back when you open it. Prompts and turned-on blocks are shared.
- **The Tavern theme stays out of the way** — "🛡️ The Tavern theme doesn't repaint the HUD" leaves its rules to the message text, and the card draws itself.
- **Banners, portrait frames, decorative details** — plasters, bows on tabs, wax seals, aged paper, hanko, drop caps and more, each separately.

<table><tr>
<td align="center"><img src="docs/screens/en/theme-academia.webp" alt="Dark Academia theme" width="260"><br>Dark Academia</td>
<td align="center"><img src="docs/screens/en/theme-cottage.webp" alt="Cottagecore theme" width="260"><br>Cottagecore</td>
<td align="center"><img src="docs/screens/en/theme-cyberpunk.webp" alt="Cyberpunk theme" width="260"><br>Cyberpunk</td>
</tr></table>

A few alternative block views (switched in "Customization" → "Block views"):

<table><tr>
<td align="center"><img src="docs/screens/en/view-trust-orbit.webp" alt="Trust as orbits" width="260"><br>Trust — orbits</td>
<td align="center"><img src="docs/screens/en/view-fears-radar.webp" alt="Fears as a radar" width="260"><br>Fears — radar</td>
<td align="center"><img src="docs/screens/en/view-goals-road.webp" alt="Goals as a road" width="260"><br>Goals — road</td>
</tr><tr>
<td align="center"><img src="docs/screens/en/view-memories-polaroid.webp" alt="Shared memories as polaroids" width="260"><br>Memories — polaroids</td>
<td align="center"><img src="docs/screens/en/view-secrets-vault.webp" alt="Secrets as safes" width="260"><br>Secrets — safes</td>
<td align="center"><img src="docs/screens/en/view-route-tickets.webp" alt="Route as tickets" width="260"><br>Route — tickets</td>
</tr></table>

---

## How it works

1. **Instruction.** Before each generation the extension adds the HUD schema to the request — the task, rules and field codes. Modules turned on and off rebuild the schema: a module that's off costs zero tokens.
2. **Reply.** The model writes a normal reply and, at the end, a block:

   ````text
   [HUD]
   ```json
   { "sc": { "T": "21:40 | late evening", "Wt": "light rain, +9°C" }, "cs": [ { "N": "Mark", "Md": "…", "Th": "…" } ] }
   ```
   [/HUD]
   ````

   Keys are short English codes (`sc`, `cs`, `Th`), values are full words in the interface language. On screen everything is shown in the interface language.
3. **Card.** The block is parsed (repairing truncated and malformed JSON, with a YAML fallback) and becomes a card in place of the raw text.
4. **Saving context.** In later requests, old HUDs in the history are replaced with short `[HUD_SUMMARY]` summaries, and the latest HUD goes to the model as a snapshot at the end of the instruction — the model updates it for the new reply.
5. **Continuity.** Chats, secrets, notes, the calendar and calls are gathered from past turns right before drawing. This works on screen only: message text and the request to the model don't change.
6. **Group chats.** In "swap" mode SillyTavern sends only the card of the character who is speaking. The HUD describes everyone, so the instruction also carries the cards of the other group members — looks and personality stay true to their cards. A HUD regeneration carries the cards of all members. With "Join character cards" SillyTavern sends them itself, and the HUD adds nothing.
7. **Characters don't know too much.** The HUD sees everything, the characters don't: the model is reminded that other people's thoughts, secrets and intercepts are known only to the author. The rule is turned on in **💬 How the character writes**.

**What it costs and how to make it cheaper.** Detailed rules for pregnancy, pets, arguments or the cycle go to the model only when they are needed ("🎛 Sections when needed"). The HUD can be written not in every reply but once every few ("🔁 How often"): the replies in between keep a "➕ Create HUD" button. Which HUD details reach the story model at all is set with checkboxes.

### Which requests get the HUD

The HUD instruction goes **only to chat reply requests** — a normal message, a swipe, a regeneration, a continue. Everything else goes without it:

- SillyTavern's **quiet generations** — summaries, auto-translation, image prompts;
- **Impersonate** — a message written for the player;
- **raw requests from other extensions** (`generateRaw`): summaries, TunnelVision, lorebook tools;
- **direct requests from extensions**, such as **Ext Blocks**;
- **MemoryBooks** — writing a memory to a lorebook;
- **the HUD's own service requests** — the assistant, saving to a lorebook, picking music.

**A swipe** reads the HUD of the previous message, not of the reply being replaced. Scars, impressions and invitations from the reply being replaced do not reach the model as things that already happened.

What's more, in those other requests the `[HUD]` blocks are cut out of the history and replaced with a short `[HUD_SUMMARY]` — date, time, who is where and wearing what. Summaries and memories know when and where things happened without dragging in the whole HUD.

---

## Works great with

- **[MoodTube](https://github.com/moonnsy/MoodTube)** — scene music plays full tracks right in the Tavern through MoodTube: the ▶ button with the "MoodTube" source, queue buttons in the playlist and in the archive's "Music" tab ("all to the MoodTube queue"). If MoodTube already tells the model its track, the HUD doesn't duplicate its own music line.
- **[SillyTavern-MemoryBooks](https://github.com/aikohanasaki/SillyTavern-MemoryBooks)** — with **"📚 MemoryBooks: count the scene without the full HUD"** (**🧳 Save and move**), MemoryBooks doesn't get full HUD blocks: the HUD sets up a rule for it and puts a short summary in place of each block. The scene for a memory gets several times shorter, MemoryBooks doesn't reject it for size, and the memory still knows the date, the place and who was wearing what.
- **SillyTavern chat translation** (the built-in Chat Translation extension) — with **"🛡 Protect HUD during chat translation"** (**🎨 Look and language → 🛡️ Look and translation guard**, on by default) the HUD block is not sent for translation and does not get mangled, and the card of a translated reply is shown in the translation language by the same service. The model still gets the original. If **ExtBlocks** is installed, its blocks are added after the translation instead of wiping it.
- **Phone-ST (Ness Fork)** — if this fork is installed, its chats, notifications and bank show up in the HUD phone, and its apps sit in a "Phone-ST" folder on the home screen. Without the fork the HUD phone works on its own.
- **Image extensions** — photos in the phone are drawn by what you already have set up: a separate image generation extension or SillyTavern's built-in Image Generation.

---

## Security and privacy

- **The HUD has no servers.** No accounts, analytics, telemetry or "cloud" — nothing comes to us.
- **Everything is stored only in your SillyTavern.** HUD blocks live inside your chat messages; the archive chronicle, avatars and phone photos are files on your own SillyTavern server; settings are in the browser (`localStorage`) with a copy in your SillyTavern extension settings (`settings.json`), the parse cache in the browser's IndexedDB.
- **The model sees only what goes through your API** in SillyTavern — the same channel as normal replies.
- **What else goes online, and only if you turned it on or pressed it yourself:**
  - *photo generation* — the photo's prompt (and with some extensions, faces from avatars) goes to the image service you chose;
  - *describing an avatar for photos* — the picture is seen by the HUD model, if it can see pictures;
  - *chat translation* — the card's text is translated by the same service as your messages;
  - *a picture or avatar by link* — loaded from the site where it lives;
  - *scene music* — see below;
  - *fonts of the look* — the browser takes them from Google Fonts when the Tavern opens: only an ordinary font request goes there, nothing about the chat. With no connection the HUD uses the device's own fonts.
- **Scene music.** To find a track, the HUD sends the catalog (iTunes, optionally NetEase and QQ Music) **only the artist and track title** — no chat text, no character names. Full tracks, if you pick such a source, play from YouTube mirrors (Invidious) or through MoodTube. Radio in the scene asks the radio-browser.info catalog **only for the station genre and a country code**; the scene background asks Fonau, Audius and Wikimedia Commons **only for mood words** ("тревожная", "dark ambient"); streams play straight from the stations (Radio Record from its own server). With music off, not a single external request is made.
- **Error report.** If a HUD fails, the last such model reply stays in this browser, just one, until you press “Delete reply”. The report for the developer contains versions, changed settings, HUD errors and a skeleton of the broken HUD: brackets, quotes and field codes. It has no story text, names or keys. The HUD sends nothing by itself — you copy the report and send it. If you ask the assistant, only this message and its HUD go to your model.
- A theme can be loaded from someone else's file — only known fields are taken and their values are checked, so a file can't inject its own markup.

---

## Performance

The extension is built for chats with hundreds of messages and for phones:

- **Fast chat opening** — SillyTavern no longer colours HUD blocks as code, the latest turn's card is built first, and old turns are parsed after it in small portions.
- **Lazy tabs** — only the open tab is built, the rest on switching.
- **Lighter old cards** — a collapsed card keeps only its title on the page; when a chat opens, only the last few are built in full.
- **Virtualization** — in chats over 200 messages, cards far from the screen turn back into text and are rebuilt on scrolling.
- **Card limit** — you can keep only the last N in memory.
- **Lite look** — on phones the card draws itself without frosted glass and blur, so scrolling doesn't stutter. "🧊 No-effects mode" removes the rest on weak computers.
- **Only on the side** — a single full card is built, in the side panel; messages get a small button instead of the card.
- **Parse cache** in IndexedDB and a background worker for heavy history parsing.
- **KoboldCpp context cache** — in Text Completion the HUD instruction is a regular SillyTavern extension prompt placed before the reply prefix: it counts toward the context budget and stays the same between turns, so KoboldCpp doesn't reprocess the whole chat on every reply. Requests with a negative prompt also get the instruction and no longer need a second repair request.
- **🗜 Unload the chat** (🐢 If the Tavern lags) — full HUDs of old turns, inactive swipes and message copies move into SillyTavern files, and a turn summary stays in their place. You choose how many latest messages to leave alone: 40 by default, and 0 unloads them all. Earlier HUD versions left by regenerations go there too. SillyTavern rewrites the whole chat on every save, so a lighter file saves noticeably faster: a 111-reply chat went from 67 to 29 MB. The model sees the same summaries as before; daily life, the archive and lists from past turns read the full blocks from the file; «Restore all» brings the chat back byte for byte, and every summary has a «bring back the full HUD» button. **Two devices and syncing:** full HUDs live apart from the chat, in `user/files/hud-offload-….json`. One Tavern opened from a phone over the network works as usual, and so does syncing the whole user folder. If only the chats are copied, the other device keeps just the summaries: add `user/files` to your sync, or press “↩ Restore all” first.
- **↶ Previous HUD versions** (same place) — before every edit and regeneration the HUD keeps the previous version, and in a chat where it is edited often these copies take up to half of the file. You can move them to a file ("↶" keeps working) or delete them for good. You decide how many copies to keep for each reply (10 at first, 0 — none, no upper limit), how many of the latest replies to leave alone and how many copies to leave when deleting (0 — all are deleted), and before deleting the HUD names the number of copies and the megabytes.

---

## Installation

1. In SillyTavern open **Extensions → Install extension** and paste the repository address: `https://github.com/alewwi/HUD`
   *Or manually:* put the extension folder into `data/<your-user>/extensions/HUD` (or `public/scripts/extensions/third-party/`) and reload the page.
2. A **📊 TavernOS** block appears in **Extensions**.
3. For the English interface, set **🌐 Язык / Language → ENG** at the very top of the block; the page reloads.
4. Open **🚀 Quick start**: it has the world of the story, the HUD size (light, normal, full) and **🔌 How the HUD appears**:
   - **With the reply** — the main model adds the HUD to every reply, with no extra requests;
   - **Separately after the reply** — one model, a local one for example, runs the story, and another, cheaper one writes the HUD in a second request. Choose it in **✒️ Who writes the HUD → 🤖 Which model writes the HUD**;
   - **Only by the button** — replies get a **➕ Create HUD** button, and the HUD appears when you press it.
5. Send a message — a card appears under the reply.

### Test branch: species biology

🧬 Species biology lives in a separate `species` branch for now: the main version does not have it until it has been tried out.

- **New install.** In **Extensions → Install extension** paste the same address `https://github.com/alewwi/HUD`, and type `species` in the **"Branch or tag name (optional)"** field.
- **HUD is already installed.** **Extensions → Manage extensions** → the branch button **"Switch branch"** next to TavernOS → choose `origin/species`. The button is shown to the SillyTavern admin — on your own computer that is you.
- Reload the page and open **🧬 Species biology** in the HUD settings (💊 Body and health) — add your species there.
- **Going back** — the same button, choose `main`. Your settings and chats stay; messages written with species show species biology as a plain line with the `Sp` code.
- Omegaverse is not in this branch: it lives in the `omegaverse` branch.

Requires SillyTavern **1.12** or newer (tested on 1.18 and 1.19). The extension works with any API that supports Chat Completion or Text Completion. Regeneration, the assistant and music can go through a separate connection profile too.

### Tips to start

- Start with the "Light" or "Normal" HUD and turn on the rest as needed: each block adds fields to the schema. How much each section weighs is shown in the token budget chip.
- The whole phone is about 800 tokens per turn; turn off the apps you don't use.
- **"💾 How many past HUDs the AI sees in full" = 1** (💰 Cheaper and faster → 📸 Past HUDs in the request) — the model sees only the snapshot of the latest HUD, the rest are compressed into summaries. This is the sweet spot of cost and quality.
- Models with a large context and careful format following do well. If the model drops fields, turn on "Fill in what was missed" and "Remind about fields the model skips".

---

## Settings

All settings are in the **📊 TavernOS** block in "Extensions" and in the "Customization" window.

**How not to get lost in them.** Groups are collapsed, and so are the sections inside each: the right side says what is set now. Search understands both names and plain complaints ("slow", "expensive", "forgets"). The "Essentials / All" switch hides the fine settings, the ●●○ dots show what a block costs in the request, the "Glossary" explains the words, and "Easy reading" makes the text larger and airier.

**🌐 Язык / Language** — the very first item, outside any group: RU or ENG. It changes the interface language (cards, windows, settings, notifications) and the language in which the model writes HUD values. The page reloads after you choose. Translation is a layer over the markup driven by a dictionary (`i18n.js`, `i18n-en.js`); character names and chat message text aren't translated. Need a third language? Export the table, translate it and press "📄 Load a translation (.csv)".

**The same settings on every device.** HUD settings are kept both in the browser and in SillyTavern's extension settings, so a PC and a phone opening the same SillyTavern see the same thing: on load, the copy saved later wins. Backgrounds and banners uploaded as files stay on their own device — heavy images aren't sent to the server.

| Section | What you configure |
|---|---|
| 🚀 Quick start | World, how much HUD (light, normal, full), 18+, what AI you use, how the HUD appears. Below them, "Something wrong?": tap what bothers you (too expensive, slow, forgets, misses the point, lags, HUD too big) and the HUD shows and turns on the right settings, with an "Undo" button. |
| 💬 How the character writes | "Characters don’t know too much", which HUD details reach the story model and the other rules for the character's reply. |
| 🧩 What the HUD will show | Switch tiles for the main blocks, and below them every block by topic: closed scene, magic, phone or casket, memory and plot, characters, body and health, daily life, intimacy, combat, diary, dreams and world. Each block shows dots ●●○ for what it costs in the request. "🔬 Fine tuning" turns off single fields. |
| 📊 Your own stats | Master switch; which stats work in this chat, the double tick "All" and "Bring from earlier chats"; the list of stats: name, meaning, view, icon, colour, whose, tab and place; the shared prompt with a "Restore the default text" button. |
| 🎨 Look and language | Language; where the HUD is (in messages, on the side and in messages, only on the side); date, time and degrees; protection from the Tavern theme; the height of tabs and the phone; icon set; question-mark hints; HUD summaries as a card; 🖌 look per chat; lists from past turns; 🖼️ character avatars. |
| 💰 Cheaper and faster | Short instruction, sections when needed, HUD on one line, "don't rewrite what hasn't changed", world once per story day, memory: only new, remind the model of the last HUD, how many past HUDs the AI sees in full, who's off-scene — briefly. |
| 🔧 If the HUD doesn’t appear | How the HUD appears (with the reply or as a separate request); 🩺 reply check: incomplete HUD, "Recover the HUD from the stream", contradictions with daily life, "Fill in what was missed"; 🔄 re-creating the HUD: connection, how many messages to send, HUD and phone reply length, how long to wait. |
| 🤝 Helpers | ❓ the assistant and 🎵 scene music: connection, reply length, what they see, your own prompt; music also has the player, sources and scene background. |
| 🐢 If the Tavern lags | Lighter old cards, lazy tabs, faster SillyTavern styles; for long chats — long-chat mode and virtualization; 🗜 unload the chat and bring it all back; card limit. |
| 🧳 Save and move | MemoryBooks link, archive cache, 💾 settings file, 🚚 before removing the extension, and at the very end 🗑️ "Remove the HUD from this chat" — with a "💾 Save a copy of the chat" button next to it. |
| 🛠 For advanced users | The HUD instruction as a separate message, prompt cache at providers, "Faster on KoboldCpp", lorebooks for the separate HUD request. |

### Mini-guide: what does what

Settings are grouped — expand the one you need. Below is the essential part of each.

**🌐 Язык / Language** — the language of the interface and of the HUD values. The very first item.

**🧩 What the HUD will show** — what goes into the card at all. Every block you turn off disappears both from the screen and from the model's instruction, so it saves tokens.
- *World and magic* — the era "modern" (phone and intercepts) or "medieval" (casket and overheard talk) is chosen in "Quick start"; here are the level of technology and magic — none, hidden or open (fantasy), spells or innate powers; mana, abilities, backlash, spells, body and power. Phone apps and casket sections are turned on one by one.
- *Phone* — whose it is, which apps it has, writing as the player, someone else's hand, photo generation, home debts, the floating button.
- *Memory and plot* — timeline, secrets, routes; Chekhov's guns; misunderstandings, promises; plot twist cards; the family tree and how many HUD messages to scan for it.
- *Characters* — the player block, "What they think of you", companions, trust stages (with your permission or by themselves, own stages) and their pace, the "Did anyone notice" dice.
- *Body and health* — illnesses and injuries, body state (energy, sleep, stress), the cycle, pregnancy, birth and the "Nursery". The number and sex of babies can go to the model as a hidden fact or not at all.
  Each new feature has its own checkbox here:
  - for the screen: question badges, one-time nudges, intimacy reminders;
  - for the story: invitations, thread deadlines, relationship scars, era holidays;
  - for the body: living details, living details in intimacy, the neglected state, weight and calories;
  - for pregnancy: check-ups, serious findings, the threat die, miscarriage and abortion.

  A switched-off feature leaves the screen and the request to the model. Single parts are switched off in Fine tuning, in the Model notes and On-screen hints sections.
- *Daily life* — the daily-life tab; "Daily life → model" decides whether the model sees the summary (one line, on topic only, or via the `{{hudByt}}` macro); the sleep norm.
- *Intimacy* — the adult-scene parts and the "decide itself / always / never" mode.
- *Combat and arguments* — combat (decide itself, always, never) and the verbal duel.
- *Diary, dreams and world* — diary, dreams, world, economy, events, city services, horoscope.

**🔧 If the HUD doesn’t appear, 💰 Cheaper and faster, 🛠 For advanced users** — how the HUD goes to the model and how it's checked.
- *How the HUD appears* (🔧) — with the character's reply, in a separate request after it, or only via the “➕ Create HUD” button. Next to it, how often: in every reply or once every few.
- *HUD instruction as a separate message* (🛠) — the schema goes as the last message after the preset and history. Turn it off if your backend doesn't accept a system message at the end.
- *Remind the model of the last HUD* (💰) — the model updates the previous HUD instead of rebuilding the world. Helps continuity a lot.
- *How many past HUDs the AI sees in full* (💰) — for the rest, the history sent to the model has a short [HUD_SUMMARY] recap instead of the full HUD; the chat itself doesn't change. 1 is the sweet spot. *What goes into the summary* — date, time, weather, who is where, the event and what is new, plus any HUD data you choose.
- *Reply check* — what to do with an incomplete HUD (warn or complete it), contradictions with daily life, "Fill in what was missed", "Recover the HUD from the stream", reminders about skipped fields.
- *🔄 Re-creating the HUD* (🔧) — connection (can be cheaper than the main one), how many messages to send, reply length, a retry with a doubled limit if the HUD was cut off.

**📚 Lorebooks** (🛠 For advanced users) — which lorebooks to add to HUD regeneration; how many messages to send when saving to a lorebook. The MemoryBooks link is in "🧳 Save and move".

**🎨 Look and language** — where the HUD is (in messages or in the side panel, see “🗂 HUD on the side”), question-mark hints, the icon set, `[HUD_SUMMARY]` lines shown as a card. *Lists from past turns* — how many turns to look back and how many items to keep on screen (on screen only, nothing goes to the request).

**🖼️ Character avatars** (🎨 Look and language) — your own image for a name (or several spellings of one name), pinned player and character avatars.

**❓ Assistant** (🤝 Helpers) — a window over the chat: move it by the header, stretch it by any edge or corner, make the background of the window and the floating button see-through (⚙ inside the window → "View"); it opens from the ❓ button on the card, a floating button, or "Ask about this" in the ✎ window. Settings: whether it may read older replies, edit the HUD, change lorebooks and write to its own memory, what it sees (how many messages, hidden (/hide) messages, swipes of the last one, the HUD, the request to the model, author's notes, the card, the persona, lorebooks), profile, reply limit. "Assistant prompt" is an editor with undo: your own text instead of the built-in one, one for all chats and sessions.

**❓ Settings inside the Assistant's window** (⚙ in the window) — seven coloured tabs: "Sees", "Lorebooks", "Memory", "Model", "Rights", "Buttons", "View".

**❓ Assistant: window colours** (⚙ in the window → "View") — "By mode": "Story", "Detective" and the others each have their own colour; "Like the HUD theme": the whole window in one colour, your theme's accent.

**❓ Assistant: large text and "Easy reading"** (⚙ in the window → "View") — three text sizes and a mode for those who find solid text hard to read (dyslexia): a plain font, more air between letters and lines, no italics, the paragraph under the mouse or finger is highlighted.

**❓ Assistant modes** — tap the name in the window's header: "Chat", "HUD edits", "Writing style" (formerly "Editor"), "Story", "NPC" and "Builder". A mode is what the assistant looks at first; you can ask anything and edit the HUD in any of them. In the "Builder" tick several skills at once: besides the ready modes there are "Lorebooks", "Detective" (loose ends and mismatches), "My lines" and "HUD settings". Give a name right away or later with the pencil by the session; skills are changed there too. Without a name the session is called after its mode.

**❓ The Assistant and lorebooks** — just ask: "invent an NPC and write it to a lorebook", "write this secret down", "fix the entry about the tavern", "start a new lorebook", "delete the entry". It shows a card with what was and what will be; the lorebook, text and keys can be changed before writing. "Fine settings" on the card: the entry's place in the request, depth, order, secondary keys, chance and the outlet macro; the model changes them when you ask, on its own or never: ⚙ → "Lorebooks". The same tab has which lorebooks it reads and "Also take the ones that are on in this chat". A whole lorebook is deleted only after a second tap. Undo is in "Changes" (the clock in the window's header). Ask every time, write right away or never: ⚙ → "Rights".

**❓ The Assistant edits messages** — just ask: "replace 'jacket' with 'coat' in my message", "rewrite the last reply shorter", "cut the paragraph about the weather", "change the name in the whole chat", "insert a line after #12", "hide the first forty messages". It shows a "was → now" card; the text can be changed before writing ("Edit"). It never touches the HUD inside a message, the summaries, the model's reasoning or pictures, and the dialogue colours and italics around the edit stay. A replacement across the chat changes only the text; the HUD records stay as they are. Undo is on the card and in "Changes". Ask every time, change right away or never: ⚙ → "Rights"; deleting a message always waits for your tap.

**❓ The Assistant's memory** — say "remember that…", or it offers by itself. The memory lives in the assistant's settings, one for all chats: neither the story model nor the lorebooks see it. Look, edit, forget: ⚙ → "Memory".

**❓ Assistant: pictures and files** — the paperclip by the input, Ctrl+V or drag and drop into the window. Only a model that can see pictures will see them. Files: text, PDF and other documents.

**❓ Assistant: phone photos** — it sees photos from chats, the Gallery and messages and helps with the prompt: who is in the shot, looks, clothes, surroundings, wishes. It makes its suggestion as a card with the buttons "Fill in", "Edit", "Generate" and "Roll back". Open it with the "Ask the assistant" button in "Photo details" or in the prompt review window, or with the "Images" mode.

**❓ Assistant: answer variants** — the round arrow under an answer asks for another variant, ‹ › flip through them. "Continue" finishes a broken-off answer. "Streaming" (⚙ → "Model") shows the answer as it is typed; you can stop it midway. "Wait for a reply, minutes" (same place) is for slow models: 0 — as long as the HUD waits, or your own number up to 30 minutes.

**❓ Assistant: nothing gets lost** — your question is saved at once, and an unfinished one waits in the box. You can go to another chat while it thinks: you get a notice, and the answer waits in its own chat. If the page was reloaded before it answered, there is “Ask again” under the question.

**❓ Assistant: quick questions** — your own buttons above the input: the plus at the end of the row or ⚙ → "Buttons".

**❓ Assistant sessions** — tap the name in the window's header: every session shows its last message; search this chat's conversations, delete one session or all of them. A deleted one is erased from the chat file for good, with its pictures and files.

**🎵 Scene music** (🤝 Helpers) — on/off and auto-refresh when the scene changes, profile, strip style, medieval music, the built-in player and sound source, checking tracks by search, how long to wait for a playlist, reply limit, your own prompt and context for picking.

**🐢 If the Tavern lags** — 🧊 no-effects mode for weak computers, lighter old cards, lazy tabs, speeding up two SillyTavern rules; for chats over 200 messages — "Long chat mode" and virtualization; a card limit. *🗜 Unload the chat* — full HUDs of old turns into separate SillyTavern files with turn summaries in their place; «↩ Restore all» puts them back.

**🗄 Archive cache** (🧳 Save and move) — "Clear cache": removes saved archive reports and reaction marks; settings, themes and avatars stay.

**💾 Settings file** — all HUD settings in one file: main settings, customization, your themes and stats, images. "Save to file" exports them, "Load from file" replaces the current ones and reloads the page. Chats and HUD records are not included. API keys and passwords stay out too: HUD does not store them, and if a key was pasted into a text field, that field is not saved.

**↺ Restore earlier settings** — in the same place, under the settings file. Once a day HUD takes a snapshot of its general settings and keeps the last seven, plus one before every load of other settings. The window shows the date, the version and the number of differences. The look of separate chats does not change.

**🧳 Before removing the extension** — a button next to the section below. Puts offloaded HUDs back into the open chat and removes service files from disk: offload files and this chat's chronicle. The chat and its HUD stay intact. If other chats of the character are offloaded, HUD names them and keeps the offload files.

**🗑️ Remove the HUD from this chat** — at the very end of the "🧳 Save and move" group, in a red frame. Permanently removes the HUD from the open chat: `[HUD]` blocks in every message and swipe, saved HUD versions, music picks. Reply text, `[HUD_SUMMARY]` summaries and HUD mentions inside `<plan>` stay. Everything HUD remembered from those cards goes with them: the phone, the diary, relationships. A window with the number of messages and blocks comes first; it can't be undone, so save a copy of the chat first with the **💾 Save a copy of the chat** button next to it.

The look (themes, colors, fonts, the view of each block) is in the **🎨 Customization** window, the button at the top of the settings.

### Macros

| Macro | Value |
|---|---|
| `{{hudLast}}` | The chat's latest HUD as compact JSON with short codes, without empty and disabled fields. Supports `{{if hudLast}}…{{/if}}` in the new macro engine. |
| `{{hudByt}}` | The daily-life and scene-clock summary in one line ("no food for 7 h; sleep debt 6 h; dinner at 19:00 missed") — if "Daily life → model" is set to the macro. |

---

## FAQ

**Does the extension change my messages?**
No. The `[HUD]` block stays in the reply text as is — the card is drawn over it. Carrying lists over from past turns works on screen only. The HUD never rewrites the text of your story. Only the `[HUD]` block itself changes, and usually because you pressed something: regeneration, "Create HUD", editing with the pencil, writing in the phone, deleting a pill, unloading the chat. By itself the HUD adds a block only if you chose "Separately after the reply", or brings one back if it got lost on the way ("Recover the HUD from the stream").

**How much does it cost in tokens?**
It depends on the modules you turn on: the instruction is built for them, and the budget chip shows its weight by section. Old HUDs in the history shrink into short summaries, so the history doesn't bloat with every turn.

**Where does the data go?**
To your API in SillyTavern. The HUD has no servers of its own. Music, photo generation and translation use their own services only if you turned them on; see "Security and privacy" for details.

**The model writes the HUD with errors.**
The parser fixes typical breakage: a truncated reply, missing commas, quotes inside strings, YAML instead of JSON. If a block is incomplete, turn on the completeness check — the HUD will be completed by regeneration. If the whole block disappears, turn on "↺ Recover the HUD from the stream" (🔧 If the HUD doesn’t appear → 🩺 Reply check). And a small mistake is quicker to fix with the ✎ pencil.

**Can I use it without adult content?**
Yes. All such blocks can be turned off separately, and the corresponding part of the instruction can be turned off entirely — the model won't know about it.

**How do I remove the HUD from a chat or uninstall the extension?**
To remove only the extension, first press **🧳 Remove service files** at the end of the "🧳 Save and move" group with the chat open: HUD returns to the messages, offload files and the chronicle leave the disk, and the chat stays whole. SillyTavern itself deletes only the extension folder. To remove HUD from a chat entirely:
Open the chat, press **💾 Save a copy of the chat**, then **🗑️ Remove the HUD from this chat** there too: blocks are cut out of every message and swipe, reply text stays. Do this in every chat where you no longer want the HUD, then remove the extension. To only hide the blocks without touching files, add a Regex extension rule with "Alter Chat Display" and "Alter Outgoing Prompt": `/\[HUD\](?:(?!\[HUD\])[\s\S])*?\[\/HUD\]/gi` with an empty replacement.

**The chat is open on two devices.**
SillyTavern silently accepts a save of an old copy: the last save wins. So after a deletion or restore on another device, HUD offers to update the chat, and asks again before saving over it. HUD doesn't track text edits and new messages: for those it's still best to reload the page when switching devices.

**What carries over to another device?**
Everything lives on the SillyTavern server, so every device sees the same thing: chats, HUD, the deletion journal, settings, the chronicle. Only reactions, the parse cache and a loaded translation file stay in the browser. Moving to another server, a plain chat export doesn't take HUD files: first put offloaded HUDs back into the chat with **↩ Restore all** or **🧳 Remove service files**.

**Settings differ between my PC and phone.**
Since version 23.88.7 HUD settings are stored in SillyTavern too, and the fresher copy wins on load. Change any setting on the device whose look you like — the other one picks it up after a page reload. Backgrounds and banners uploaded as files move only by hand.

**A character died or left, but Daily life still counts them.**
Press the trash button next to their name in weight, sleep or wardrobe. The model stops counting their weight and sleep. Bring the person back at the bottom of Daily life, under Not counted.

**The HUD broke. Where do I write?**
Open the “Something wrong?” window: the card's “⋯” menu, “What happened?” next to “Create HUD”, or the settings: 🚀 Quick start → 🩺 Something wrong? The window suggests the cause and offers to ask the assistant. If that did not help, copy the report there and send it on Telegram, [t.me/alewwiHUD](https://t.me/alewwiHUD) — the channel's direct messages, comments or anonymously — or on Discord: `alewwi`. If the HUD did not appear at all, send a screenshot of Extensions → Manage extensions.

**The page reloads by itself on a phone.**
The phone is probably running out of memory. Turn on "No-effects mode" (🐢 If the Tavern lags → 🧊 No-effects mode). After such a reload the HUD may offer it by itself.

**It's slow in a long chat.**
Turn on lazy tabs, lighter old cards and "Long chat mode" (🐢 If the Tavern lags → 📜 Long chats); lower "Build the last N cards at once" and set a card limit. If the chat itself is slow to save and open, press **🗜 Unload** (🐢 If the Tavern lags → 🗜 Unload the chat): the chat file gets several times lighter, and everything comes back with one button.

---

## Changelog

Test branch `species` — **23.91.44-species.1**

- 🛟 A long chat is no longer wiped if it was saved while loading. Health and clothes entries are not torn into pieces, “Superior” and “Family” appear in relationships only where they are true, wardrobe items are drawn in their own color, and schedule tickets are labelled correctly.
- 📱 Group chats on the phone have a window with a picture, members and media, contacts can have your own names, and phone history is one number. You can jump from an argument straight to the secret and back. The inventory has about a hundred new drawings, and items take the color from their name. “In the scene” music is picked together with the other sections.
- 🎨 More than twenty views are redrawn, “Place” has over a hundred pictures in three settings, and the Archive has a “Height” tab. Clothes hang straight, inventory items got twenty new drawings, and wounds that have not healed do not vanish. The background of “Weight and height” follows the slider again.
- 🎨 Letters on buttons of the theme colour are readable on any colour: dark on light, white on dark. Light themes are no longer muddy at night, and letters and icons sit exactly in the middle of their circles. Secrets no longer lose their words, and the arrow in intercepts is fixed.
- ⋯ The card buttons are gathered in a labelled “⋯” menu, and the card is shorter on phones. The assistant's paperclip asks first: a file or a sample from the chat. Pumpkins and New Year fireworks come and go on time.
- 📎 Clothespins: you decide which blocks come first. Memory starts with the newest, and the HUD understands dates in words. “Map”, “Ship's log”, “Traces”, “Stained glass” and “Palette” are redrawn. The HUD loads as one file, and editing a message no longer clashes with a new HUD.
- 🎨 The assistant draws designs for the chat: letters, posters, diary pages. A “Show” button under the code, blocks inserted in full, a sample from the chat under the paperclip. The bell takes you to the question at once, and news about jubilees and balls has its own pictures.
- 🗜 Unloading the chat: you decide how many of the latest HUDs to leave alone and how many previous versions to keep, and the model gets everything as usual. Playing on two devices is explained. In “Daily life” the weather hint knows clothes better.
- 🎂 The assistant corrects a character's age and yours, and a fix in an older reply reaches the current HUD. It no longer freezes before a request on a long chat, and the bell frame does not blink.
- 📔 Contempt in diaries is redrawn: a plum page turns yellow like bile, with its own drawing in every diary view. Long mood names are no longer cut off.
- 📏 Changing the height of the HUD and the phone no longer freezes the page, and the live example in the settings is three times lighter.
- 📏 The HUD height slider moves smoothly and the page no longer jumps. Nothing is cut off on the wide card: the rings of Daily life stand two per row on a phone, and zodiac names, names in secrets and words on event tickets stay whole.
- 📏 On a phone the HUD takes almost the whole screen, and a live example shows its width and height. On a light Tavern theme the HUD turns light by itself, and every diary mood has its own page there.
- 🌙 Dreams: an erotic dream is recognised without explicit words, and a dream is credited to the one who dreams it, not to the first person named.
- 🩺 The “Something wrong?” window: the cause of a problem, a question to the assistant and a report for the developer without your story. “Fix HUD” cuts out every scrap of a broken HUD, and Key thoughts show the model's own emoji.
- 🖥 A layout for wide screens: blocks stand three in a row, dividers run the full width, and the metro in Location becomes a train. A calmer bell, a correct score in the verbal duel, and sex written as a word in Appearance.
- 🖼 Pictures in the phone open full screen, and two arrows redraw only the picture without touching the prompt. The model that writes the prompt knows where the characters are and the messages before the photo.
- 🧬 Species biology: a tick for species whose males carry too, an “End of pregnancy” plate after a loss, and a profile with no hidden limits. The calendar no longer slips because of hidden turns or when the model forgets the species for a turn.
- 📊 Custom stats have their own set in every chat: a tick for each, a double tick “All”, and in a new chat a small window offers to bring the ones you want from earlier stories.
- 👗 The wardrobe draws 134 more garments and its own robe. The pencil editor offers plain words instead of codes, the family tree is edited right on the chart, pregnancy is split into sections, and pills are coloured by meaning.
- ⚡ Faster: the card after a reply is built about twice as fast, the chat file is not rewritten in the middle of a reply, and the English dictionary loads only when needed. Pressing a block in the “Customize” sample finds all of its settings.
- 🔥 Kinks and fetishes outside the scene: living details show the character’s reaction to a fetish or a kink outside intimacy too, adults only and never towards family. With “Auto” they come from past turns.
- “Daily life” lists only wounds among wounds: fainting and insomnia stay in “Illnesses”. “Ate nothing” records no longer count as meals.
- “Daily life” does not mix up talk about food with eating, numbers with prices, or a towel with a shower. “Hidden subtext” is simpler: a small iceberg instead of the bookmark and the folded corner.
- The avatar window can take a picture straight from a SillyTavern persona or card, and each persona has its own face again.
- About fifty block views are decorated and take theme colours and glass from “Customization”. A pressed pill rises alone, and the bell opens the right list and outlines the record.

- Trust and scars are more truthful: old friends do not start as strangers, false scars go away by themselves, and a Chekhov’s gun appears only for the person whose move it is.

- Long lists fold in every block view: you see three records, and the rest is under the “More” button. Every sensation in “Physiology” has its own pill.

- Your persona’s age and appearance are no longer shown twice on the card.

- More than 80 block views have been redrawn: a view looks like the thing it is named after, and many respond to a tap. Medieval stories get their own "World" scenes, the X-ray opens across the full screen width, and text is readable on light themes.

- On iPhone, animations that stand still should no longer take up graphics memory, and if the phone still closes the page, the HUD offers “No-effects mode”.

- A big check of the whole HUD: long chats are not erased and do not stutter, photos have “Previous picture” and “Download”, the HUD asks about a missing connection profile before sending, and a new chat gets the era of the previous one.

- If the HUD breaks, the card and the message have “Something wrong?” with a report that leaves your story out. No hidden limits: you set the tokens per reply, the length of wishes and how many assistant conversations to keep, while the chat, cards and lorebooks go to the model in full.

- A stray backslash no longer loses the model’s replies in the phone, delivery, holidays, lorebook and assistant; a rare HUD reading error from 23.91.11 is fixed.

- The HUD no longer disappears because of a stray backslash in the model’s reply (the “Bad escaped character” error).

- A big check of Customization: fonts, text size, decorations and colors work in any theme and any block view, and switched-off blocks say where to switch them on.

- You can stop a picture with the “Stop” button, photos replace initials in every block view, and “Glass” in Customization works again.

- Panels on the World tab are see-through like on the other tabs, and the news on dark themes is no longer brown.

- Photos can be generated in Intercepts too, in all four views. For a video, one frame is drawn.

- Dreams go to the one who dreams them: a baby’s dream is no longer given to the only adult who slept that night.

- What you erase in HUD no longer comes back after “Regenerate”: an edit with ✎ or the assistant also goes into the earlier replies that have the same text.

- The assistant edits chat messages: corrects a word, rewrites, extends, inserts, hides or deletes, with a card and an undo. “Accept all” and long chats are faster, and HUD edits in a big chat are no longer lost while saving.

- The assistant helps with photo prompts and opens on top of HUD windows. Photos show the people in the description, in the clothes of that turn. HUD records in the chat and the settings are also kept in a backup copy, and the player’s requests reach the model in every mode.

- Conversations with the assistant are also kept in a backup copy: if they disappear from the chat file, HUD brings them back by itself.

- Lost secrets, important facts and promises can be brought back from past turns with the “🧵 Bring back memory” button, without a model request. If all past turns are hidden, the model still remembers the latest HUD.

- Phone photos are drawn without the Phone-ST fork: by an image extension or SillyTavern’s own generator. Baby milestones happen in the story, and the pencil edits almost everything, including the new phone apps.

- On the way: the order note and its items as separate cards, and the order sheet can be pulled up over the map. Water bills and order addresses are fixed.

- Tavern notification icons are no longer tiled over the text.

- HTML panels in model replies no longer squeeze the HUD card.

- Shorter requests: detailed rules go to the model only when needed, and it does not rewrite what has not changed. All memories on the card can be edited in one window.

- Settings in sections: a group shows the main things, the rest is folded, with the current state on the right.

- Cut-offs for debts in Home: unpaid internet, power, gas or hot water gets a warning, is cut off and comes back once paid.

- Home in older chats: HUD asks the model once to write the home down.

- Lorebooks in holidays, places, storefronts and music go to the model whole: every selected book, with no limit.

- On the way, Food, Shop and Home are always in the character's phone, and lorebooks reach the model again in holidays, places, storefronts and music.

- HUD as the Phone-ST (Ness Fork) screen: the fork's chats, notifications and bank live in the HUD phone, and its apps sit in a "Phone-ST" folder on the home screen.

- Home phone app: the home, its meters and utility bills, which HUD works out itself. The prompt for the model is now fully English with the Russian interface too.

- Each phone keeps its own icon set: "This one only" in the phone settings, so the character's phone can wear Vamp while yours wears another.

- The floating phone fits the window height right away, with no scrolling; the Nursery name strip is see-through like the HUD tabs; a picked icon set shows in the phone settings previews right away.

- Three new phone apps — "On the way" (taxi, courier, parcels, services), "Food" and "Shop" — HUD works out time and price itself, and the model can order too. A notification shade like on a real phone, and icons for the new apps in all 27 theme sets. The "Wallet" is now a bank: card, payments, spending, income and pay days on their dates; the Phone-ST link is faster.

- Banner and business card without blur: the picture comes from the original, scaled to the card and light for phones; works with AvatarDeblur, and the avatar fills the strip with transparent wallpaper.

- The "Did anyone notice?" roll understands "(100% noticed by …)", and 100% and 0% are no longer cut to 95% and 5%.

- Turn summary: everything below the "Event" as plates with icons, model codes as words, and "No omniscience" items no longer fall apart into "Who is where".

- 🧬 Turn off species profiles for the current chat under Body and health. Other chats keep their settings, and the profiles remain available.
- 🖼️ Click the pencil in the HUD header and select a portrait, including an empty one. Choose a file, paste an image or use a direct link, then move and zoom the image before saving. Portraits apply across chats. The Assistant can now find this setting.
- 🔔 Click the bell to open and highlight a pending question. Click again to move to the next one.
- 💬 More details now opens the right explanation, including in search results.

- 🧬 "Wellbeing" in the species form: own signs for each cycle phase and each carrying stage (start, middle, end); the HUD hints them to the model only while that phase or stage is on. ✨ "Come up with the wellbeing": the model writes the signs from the form and your wishes, and you can correct and accept the draft. Phases with clear names and no signs of their own get human cycle hints, and there are none at rest.

- 🔌 "Same as the HUD" in "Who parses" no longer fails when the HUD model's profile was deleted from SillyTavern: the lore is parsed by the chat model.

- 📖 "From lore" takes text from any SillyTavern lorebook (the "Take from" list), and a lorebook in "📥 From file" is no longer rejected. 🔌 "Who parses" and "Reply tokens" right in the window: by default the lore is parsed by the HUD model, not the main connection. Entries about the cycle and offspring from a long lorebook come first.

- 🧬 Species from "Species biology" get "Who's the father?", "Who knows", names and kicks too, right in the species block; kicks and body cues follow the share of the species' term and stop once eggs are laid.

- 🧬 "Species biology" in the settings works like the other options: a short line, "More" and a picture of the species card.

- 🧬 Species biology: a species questionnaire with its own cycle, conception and ways of carrying (live birth, egg laying, incubation); the HUD keeps the calendar itself and draws it in the card instead of the human cycle and pregnancy. Every field of the questionnaire has a "?" with an explanation. How to install — see "Test branch: species biology".

The main version is **23.90.66**:

- 🧊 "No-effects mode" for weak computers: no animations or glass, so the Tavern doesn't lag. It turns itself on when the browser draws without a graphics card or the device can't keep up.

- ❓ Code in the Assistant's answers is readable now: field tags, chips, a setting opens with a tap. Opening the window for the first time no longer freezes the page.

- 🎨 A theme file takes the HUD's whole look: colors, decorations, block views, tabs, the phone — everything except your own images. If each chat has its own look, it goes only to the chat where you installed it. ⟲ "Reset block views" resets just the views, the theme stays.

- 🎨 The Assistant's window colours: by mode or like the HUD theme. 📚 "Fine settings" of a lorebook entry right on the card (place, depth, order, chance, secondary keys, the outlet macro), and the lorebook is chosen there too. 📖 The Assistant can read the lorebooks that are on in the chat by itself.

- ❓ The assistant no longer cuts or loses anything, writes to lorebooks (with undo), understands pictures and files and remembers important things between chats. Modes and the "Builder", answer variants, "Continue", streaming, "Easy reading". 📱 A reply on the phone can be stopped ("Stop", "Reply later"), and the player's private Phone-ST texts no longer reach the character's phone. 🛡 Reputation: recent first. 🩻 More accurate X-ray.

- ✏️ You can edit your own message to the assistant: the pencil under it, then a new answer or just save.

- ❓ "Ask about the story" became the "Assistant": it edits the HUD when asked (with undo), finds where a record came from, shows why a reply turned out like this and helps with settings. Its own window over the chat, sessions, a prompt editor, "See hidden (/hide) messages" and "See the swipes of the last message".

- 💊 The conception chance no longer drops when the emergency pill was only planned: only a pill actually taken counts.

- 💇 Hair on the figure is as long as described (shoulders, waist, hips, knees), with new length options in "My look". 👗 Clothes on the body map are drawn more accurately: each item has its own colour and state, hems, pajamas, uniforms. 💋 Marks sit where they belong, left and right.

- 💊 The emergency pill takes ovulation into account: it is weaker just before ovulation and hardly helps on the day itself. The HUD better understands that it was taken after sex and does not forget it when its message is hidden or another one above is deleted.

- 🩸 The x-ray no longer mistakes someone else's blood (split knuckles, a bite, a cut) for blood inside, and its blood dictionary is bigger.

- 🪜 "Allow" in trust stages updates the plate again and opens exactly one stage. ✎ A trust number you set yourself outranks an opened stage: the edit lowers the ceiling, and a drop from your edit is no longer a scar. 📱 A sent message no longer stays in the phone's input field, a long field on phones is no longer a circle, and the model no longer writes an extra phone reply for you.

- ✍ You can always write from your own phone, even with "Writing as the player" off. 💬 "Write" on every contact opens an empty chat. 🔄 "Another reply" in phone chats, with cancel, and the previous reply is never lost. 📏 One phone height, longer content scrolls inside; set the height in the settings or in the phone itself. ⚡ Phone replies show up at once and the chat stays open. 🧩 "Fill in what was missed" works on swipes too.

- 📇 "Who it is" for contacts: "My love" or "Dad" get a dashed underline, a tap shows the real name, and the mask stays only on labels that hide a person. 📱 The private chat and shared group chats are the same on the character's phone and yours. 🖼 Your own home-screen wallpaper is no longer buried under the glass. 🔁 Replies without a HUD get the turn notes again. 🔞 The closed scene no longer switches on from a "trachea", viewers' jokes or gossip.

- 🔁 "How often": the HUD can be written not in every character reply but in every 2nd, 3rd… up to the 10th, and replies in between come with a "➕ Create HUD" button. 🤖 "Which model writes the HUD" is now in the quick start. 📝 "In detail" for the HUD fields gives the model a length for each field and stops it repeating short scraps. 🌐 The "When the HUD is written" options are translated into English, and "Front page" no longer has gaps between words.

- ✎ An edit holds while your text stays in the field: "↶", deleting a turn, a swipe or a regeneration bring back everything it changed (sex, age, babies, twins, a loss, the secrets grid). Edits from a past pregnancy don't carry into a new one, and phone chats, marks, relationships and faction locks follow ✎. 🐾 A healthy pet is no longer "injured" because of the word "bed".

- 🔅 The intimacy blocks no longer leave words and numbers translucent when you move the mouse away quickly. Small HUD captions no longer fade twice under SillyTavern, and group labels are lighter on dark themes. "Front page" and the conception percent follow the theme. The phone clock over your own wallpaper reads well on light themes. Mark ribbons and active buttons pick black or white text by themselves.

- 📝 "In detail" in the settings ("💬 How the character writes"): if the model starts writing in a clipped, dry way, ask it to unfold the HUD fields, the reply itself or both — nothing invented, only from what the story already holds.

- 🤰 Pregnancy: a "Who's the father?" envelope, kicks, a "Who knows" ribbon and baby names right in the card, plus week-by-week hints for the model. 👶 Pregnancy cues are their own living-details group and keep the secret while nobody knows. 🩹 Trust scars remind of themselves as living details. 🗑 Deleted means forgotten, and a rejected swipe no longer reaches the request. 🔃 Every list goes newest first.

- 🤝 A trust number set in ✎ no longer turns into −6: the edit is your choice, the pace and "Cold start" no longer cut it. 👪 Relatives from "Relationships" no longer start at "Cold". 📦 "Full" no longer turns on "Cold start".

- 🕊 A trust scar can be forgiven: the wound closes, the model stops carrying it, the history stays. 🕸 The relations graph in seven colours, one line per pair; every family in the tree has its own colour, foster and adopted ties are dashed. 📱 Each phone in a group chat can have its own look, and the Gallery takes your own photo. Trust stages no longer cut old acquaintances.

- 🎲 You can tune the conception chance: "Rarer / As in life / More often" and a percent adjustment in the HUD settings, and in ✎ your own chance for one intimacy (same dice, the result comes from the test). On a narrow phone the round time wraps to a second line; after a break the first round starts at the intimacy time, not the reply time.

- 🔁 A round shows its time: "round 4 · 5 min", and a tap opens every round of the scene with its start, end and length. One scene across midnight — one dice roll; old intimacy ("six years ago") rolls no dice; "Vera's mother" in the partner no longer makes the act Vera's.

- 🧭 Clearer settings: a short line and "More" under each option, cost as dots ●●○, block tiles with pictures, "🩺 Something wrong?", search by complaint ("expensive", "lags"), a glossary and "Easy reading"; sections named by purpose, removing the HUD from a chat comes with a chat copy. 🌫 HUD windows are no longer see-through with "No Blur Effect", and the settings panel reads well on a light SillyTavern theme.

- 💊 A stimulant or aphrodisiac no longer puts the character to sleep: while it works, living details no longer suggest tiredness and sleep and energy stays up, and once it clears the crash comes. A mix with a paralytic is a poisoning; a pacemaker or an implant is not a substance.

- 📖 The diary is no longer written for your persona: the HUD hides such entries from the model. 📐 A custom SillyTavern theme no longer stretches HUD text to full width — no more gaps between words on phones.

- 📇 Phone contacts now include people from the card and the lorebooks, not only from the latest messages: the HUD tells the model who is missing from the phone.

- 📌 A field can be pinned: ✎ → the field → "Pin this field", and the model no longer rewrites it. HUD regeneration (🔄, ➕, separate request) no longer wipes "World" and "Meanwhile"; the model is stricter about not inventing "Last sex", kinks and fetishes; English time, weather and date are shown in Russian with the Russian interface; a "brother-in-arms" no longer joins the family tree as a real brother.

- The conception chance takes into account how intimacy ended: "came on her back" is withdrawal, touching without penetration is zero, her orgasm is recognised better. "Fears" without "high", "Memories" without "3d ago"; the side panel on phones no longer shifts the page sideways; the intimate part of the instruction no longer gets stuck after intimacy.

- 🧺 "Day" in "Daily life" is no longer a jumble on phones: icons have one size and do not overlap, below the strip is a "time · what happened" feed, and an entry expands on tap and lights up its icon.

- A deleted, swiped away or edited message no longer leaves data behind: conception and births, hints to the model, memory age, the "Chronicle", trust stages, weight and scars roll back with it.
- With the Russian interface the model's instruction is entirely in English, about 300 tokens shorter every turn; the HUD is still written in Russian. 📡 Two private chats in "Intercepts" no longer merge into one "group" because of the same channel name.

- 🛡️ A custom SillyTavern theme no longer repaints the HUD (marker on bold, italics colour); labels, avatar letters and trust numbers are back in their own colours instead of grey.

- "🎨 Customization" is several times faster on phones and weaker PCs: a colour step on a phone takes about 70 ms instead of 300; view and theme changes no longer flicker.

- "🌱 What it takes to heal" can be edited in ✎ mode — tap the line's text; the scar window opens in every scar view.

- "Meanwhile" in the summary picker sits in the World section; new item "Who knows what off-screen": knows, does not know, suspects.

- 🦠 New "STIs" block with hidden rolls, tests and views for every era; an emergency pill taken "the next morning" lowers the conception chance; size and tightness in intimate scenes; "🌱 What it takes to heal" under trust scars.
- Living details frequency Rarer / Normal / More often / Custom; a third fantasy magic kind — spells and innate powers together.
- "🎨 Customization" no longer freezes SillyTavern after a view change (it took up to a minute on phones), style recalculation across SillyTavern is 15–20% faster; fixes for trust stages, pregnancy, "nc" from old turns and arrow keys on tabs.

- The HUD and phone token limits have no upper limit; retrying with a doubled limit after a cut-off happens only with the new checkbox in Quick start, off by default.

- 🎭 "No omniscience": characters in the reply know only what they saw, heard or were told (Settings → 💬 Character's reply).
- Paper in block views matches any theme; era and power animations run only on hover or tap; every tab has the same height.
- "↶ Restore HUD" after a failed "Fix HUD"; a field deleted with the pencil no longer comes back.
- Living details are rarer and do not repeat, summaries of past turns are shorter and more precise, the diary mood uses all 41 themes.
- About forty fixes: a cut-off HUD, clothes on the body map, Daily life, flashbacks, gun deadlines, the calendar, the phone.

- The "Light / Normal / Full" levels in Quick start are called "📦 HUD level".

- Examples in code, tests and stands use only made-up people and text; the World stand builds again.

- ✋ "Someone else's hand": the character's phone can end up with the player — to read it, and when unlocked, to text the owner's contacts as the owner.
- Archive: "Trust curves" of the main pairs and flashbacks in the timeline. Plainer tab names, a "?" explainer on every tab, the character's other chats found in a fraction of a second. One person and one place keep one name in every tab, and relatives with the same name stay apart.
- The "Light / Normal / Full" presets cover every HUD item, "When the HUD is written" is a single list, and settings sit where they belong.
- Items deleted with ✎ no longer come back from earlier turns; editing opens a single item, and delete buttons are labelled.
- "nc" is filled in from the previous turn everywhere and no longer shows on the card.

- 🚪 Closed scene: while it is closed, the model brings in no new people and does not cut away to others; it closes by itself during intimacy or by hand. New setting "Parallel scenes in the message".
- Phone: widgets in three sizes, rearranging apps and the dock, a second page, money transfers in chats, updated apps and clear settings. Animations run only under the mouse or after a tap.
- Trust pace per character, "Story mode", streaks and cooling. A question when the age does not match the date of birth. A HUD cut by a regex comes back from the stream.
- Factions and reputation: three entries in every view, the rest behind the "More" button.
- "User and character": the user's chat with the character shows on both phones, you can write from either, and replies show on both. Edit ✎ no longer pulls the chat back, and group members in Intercepts open again.
- Schedule: the end of a period ("— Friday, 15.11.2024") is its own pill again.
- On your own phone you can start a chat with a character or contact, reply to an incoming message, and call the person you are texting.
- Faster in long chats, especially on a phone: opening a chat, HUD parsing, request building, streaming and scrolling. A new "📱 Lite look" setting — no glass or blur.
- The family tree no longer glues unrelated families together from entries about several people and outsiders' "younger twin".
- 📱 "Whose phone": the character's, the user's or both — two tabs. On the user's phone the model writes only what others do.
- 🔗 Phone-ST link: the user's chats and wallet come from it, spending goes into Daily life; the model doesn't write them, the request is shorter.
- Phone settings have their own "📱 Phone" subgroup with clear sections.
- Edit one item at a time: tapping a secret, gun, news item or contact opens just that item. The secret window: "Remove from secret" removes the person together with how they learned it, ✕ erases only "How they learned". "Meanwhile" can be edited and deleted too.
- Phone look: ready themes and bubble palettes, bubble style, "My presets", the lock screen clock (size, weight, colour, date), wallpaper dimming and blur, tile order and a dock on the home screen.
- Maps: the Traffic and Where am I buttons no longer drift past the map edge.
- 📲 Phone on a button: a floating button raises the phone over the chat, as if the character held it up in front of them; "Open the phone" — in the tab, by a button and in the tab, or by a button only. Your own lock screen and home screen wallpapers for each owner.
- 📞 Player calls: "Call" — the model writes a short conversation at once, "Live call" — line by line; a tap on the call row opens the transcript.
- Contacts, Search, Maps and Rumors look like real apps: an alphabet and Favorites, a drawn city with pins and a route, a rumor feed with "Believe it", likes and reposts.
- X-ray: narrowness and tightness from the text — a narrow canal squeezes the shaft along its length, a tight ring pinches it at the entrance; no more gap or hard cut at the entrance.
- 👤 "Gender" is its own field for characters and the player: the model writes "m" or "f" every turn, like clothing; the card shows "Gender: man".
- 👬 Male pairs: no female anatomy for the player in the prompt, a penis and an anus in intimacy; a character has an anus when taken from behind, and x-ray reads it as the canal from behind. Off — the intimacy block as before.
- Diary: "About him" or "About her" by the player's gender. Phone: "[Name] text" no longer shows "Unknown", and a message can be deleted completely (🗑 in the edit window). A male character's card stays male in intimacy too.

- ✍️ Writing as the player: an input field in the chat with you in the character's phone, a "Who to write to" pencil — to the owner or any character (in Intercepts), "+" with voice, photo, video, call and poll, reply and forward by long press. The model writes the reply in a separate request straight into the latest HUD, one message at a time and while you are not typing; the chat stays in its swipe and goes into the next reply.
- Your own picture in Photo: the model sees the photo or meme, and without a description writes what is in the shot itself.
- Trust: "All the way to …" opens several stages at once; a contact saved by surname is not a "fake name"; "User" from the model in the phone becomes your persona's name.
- "📱 Character not in the scene — phone": still theirs, off-screen; of whoever the story follows (location, body and chats — separate for each owner); or both — the character's phone plus a second tab with the phone of whoever the story follows.
- Names are compared as before again: “Yan” is “Yan Kowalski”, Russian case forms are recognized; Korean namesakes and Japanese characters with the same given name stay separate people. A small chance of conception is no longer rounded to zero (“<1%”).
- Korean, Chinese and Japanese names: Park Minsu and Park Minsuk, Zhang Wei and Zhang Ming, Aoi Tanaka and Aoi Yamada get their own cards, trust, avatars and contacts.
- Off-screen pregnancy: after a positive test in the HUD the model tracks the Pregnancy block at once, while nobody in the story knows until they really find out.
- Manual sex correction: ✎ in the cycle, pregnancy and postpartum blocks — “Delete” remembers the character as male and removes all three blocks, “Keep” remembers female; undo with ↶.
- Trust: a red number on the character tab shows how many relationships wait for approval; “Allow” and the lock update the block in place; the player comes first in reasons and scars too.
- Long scar and trust lists fold from the fourth entry; “protected sex” in how an encounter ended counts toward the chance of conception.

- "👥 Character cards: main characters only" — a card only for the character of the card and those you list; a cycle and a pregnancy only for someone with a uterus: a husband no longer gets his wife's pregnancy, "Yan" and "Yana" no longer merge into one.
- Factions and reputation are groups only: a university, a workplace, a country, a clan; a character among the factions is removed, "Family (name)" and "Family (another name)" are one row.
- X-ray distinguishes who leads the movement. The face profile, tongue and hands have been redrawn. The fist shows four curled fingers with the thumb resting across them.
- HUD block selections survive sync and update open cards immediately. Memory keeps separate events that start with the same words.
- The HUD in a separate request arrives as a stream: a long reply is no longer cut off after 6 minutes, and you see whether the model is thinking or writing; "🤔 Reasoning: less" is for models that think for a long time.
- Past events are not replaced by a retelling, characters who return to the scene keep their items and memories; exact data is not pushed to "three or more", and compact values do not shorten what is recorded.
- A reputation lock for factions; "🔢 How many per turn" for diary authors, intercepts, chats and news; the Nursery also for children who were there before the story.
- On Android a settings change is saved at once when the tab is closed.
- "Did anyone notice" dice: a pose after the room no longer counts as another room.
- Social exposure: the chance is read with any dash and in brackets with a remark.
- A "Like the Tavern" button in Customization: the HUD takes colours, borders, blur, font and rounded corners from the SillyTavern theme and follows it; "Step forward"; card corner rounding and border; a label for erotic dreams.
- Phone: read messages no longer hang as notifications, the notification shows the message time, "Yesterday" and dates in the chat list, a sent draft leaves the input field.
- First time: the HUD knows a character or the player is a virgin (0 partners, a word in the card, the persona description, "rdy" in the scene) — a "🌸" plaque in the card; living details go by role: pain at first and afterwards is for the one being entered, a little blood only the first time in the vagina, the one who enters gets their own detail in character, and a man also finds it hard to hold back. Virginity ends only with a penis. Chances are in "Intimacy", and what the text says beats the dice.
- "Did anyone notice" dice — only for those in the same room; a "Dice for the player too" box. Social exposure is drawn as its view again when the chance sits at the end: "… (35%)".
- The player always first in trust and relations; "lt: nc" in goals fills in the earlier goal; "Who knows what" updates without the tab jumping; the token field in the lorebook window matches the theme.
- You choose what goes into the [HUD_SUMMARY]: a line in "Token savings" opens all HUD data as tick plaques, with an example summary and its token cost on top; whatever is off in the settings is not sent.
- Archive: long lists are folded everywhere, newest first — relation paths ("earlier N"), atlas places in portions, moods and trust reasons under "More"; an open list collapses from its header or a button at the bottom.
- Companion wounds as a list, like in the character card: where, stage, how far healed, when it heals, how to treat it, whether it scars, plus scars from old wounds — in every companion view. Scene: melting March snow and snowdrops, a glowing garland, pumpkins and fireworks at night, clouds in cloudy weather, a lamp in the wind, a kite on the sand and campfire embers in the rain.
- Living details: a rise (orgasm 65 → 85 → 97) is not held back by the pause; "after" even without phase 3; "in the city" is not the room temperature; illness is not "pain"; "desire to sleep" is not desire.
- Living details by strength and by scene, in the character's own manner; thirst, heat and cold by the indoor temperature, all cycle phases, breastfeeding, marks, adrenaline; a separate "Living details in intimacy" checkbox — desire with wetness, orgasm from 60, a long scene, "after"; nothing turned off is sent to the model.
- A "Reputation" tab in the archive with the whole faction history; the model writes reputation as changes only, and "How it changed" in the HUD covers "Turns back". A "Living details for the player too" checkbox. "Who lives where" in the "Atlas of places". An unchanged price is grey, intercepts no longer double, energy and alertness don't rise without sleep, coffee or adrenaline, and a crash follows them.
- A token limit for every HUD generation: a field in the holiday, fair, "How it's celebrated", preparation, place-rules, lorebook and Assistant windows, a separate limit for the phone; 0 means the response length from Tavern, the maximum is shown under the field. A clear hint when a reply runs out of tokens. "How it changed" for factions in every view, sleep in plain words ("4 h, bed at 01:00"), no horoscope gap with "World once a day", swipes no longer show as extra turns in the chronicle.
- The chat avatar checkboxes in the panel and in the phone Settings no longer drift apart.
- The phone setting "Avatars in chats on narrow screens": on or off everywhere, and while on — checkboxes for group chats, private chats and intercepts.
- "How much you roleplay" gets streaks and day details on tap: models, tokens, wait time; "Does not know" no longer shows a card prefix instead of the name; phone group chats show avatars again and keep their own name.
- "How much you roleplay" in the archive statistics: generations per day — your messages and character replies, swipes, separate HUD and everything together, with bars by day.
- The new medieval World views use the same lettering as the rest of the medieval look: Georgia, Cormorant and small caps; in the "Manor cross-section" necks go evenly under the collar and the maid's cap sits straight.
- The new medieval parts in every block view: the owner's name on the Casket lid is readable, mounts and pack animals get tiles, delayed news has its own line in any news view, the trust stage in the lanterns and legitimacy in the "Crown" tree are no longer cut off.
- In the chapel windows and on the key rack the last card stretches to the end of the row, with no empty grey cell.
- Charter texts in the Casket read as separate sentences; in the medieval sample Mark's wound shows its danger and the illness with its humour.
- Tabs scroll with the mouse wheel on PC: left and right over the tab strip, as before below it.
- The HUD token limit goes up to 131072 instead of 32768; the cross in the "Place rules and power" window no longer sticks out of the pill.
- Trust stages: a −100 to 100 scale, stages from "Sworn enemies" to "Kindred" in every trust view, hostility below zero, a ceiling at the open stage with an "Allow" button, a lock that fixes trust for the model, your own stages in the settings.
- "Did anyone notice" secret roll under "Social exposure": the dice is rolled only by the button, the result stays under a haze, it can be flipped or cancelled, and the model learns it in the next reply.
- Taps in a card no longer shift the scroll; HUD regeneration leaves other extensions' widgets alone; place rules are no longer cut short.
- "Manor cross-section" knows more posts in Russian and English, in any case and number; an unknown post gets the "Common room".
- The Customization sample: factions and reputation are invented — its own player and character instead of names from the chat, more factions and shifts since the last turn; medieval and fantasy eras get factions of their own.
- Views for the medieval World blocks: "Town plan" and "Crier's bell" for place rules, "Roll of guild arms" and "Chorus of witnesses" for honour, "Chapel windows" and "Vigil flame" for faith, "Housekeeper's keys" and "Manor cross-section" for the household, "Scales of the court" and "Tally of the suit" for courts, transparent and blurred like the rest. Every medieval World view shows a short entry first, and the details open and close smoothly on tap. Holiday and preparation cards are as wide as the twist card.
- Medieval humours live inside Illnesses and injuries, like a wound's danger; the "Physician" card in the World tab is gone.
- Medieval views are as transparent and blurred as the other blocks, with entries on a sheet a little denser; holidays, fairs and preparation use the theme colour; "Not allowed" in Daily life is no longer cut off; the "World holidays" window, the "Settings for this spot" menu, the relationship graph on light themes and pale captions in Memory and Daily life are readable.
- Medieval life, each part behind its own toggle: honour, delayed news right in the World news, charters with their rights, mounts and pack animals, supplies, faith and the Church (or the old gods), marriage and children's legitimacy (with a mark in the family tree), humours, wounds without antiseptics in Illnesses and injuries, household and courts. Any medieval part can be switched off and goes back to the modern behaviour; the Customization sample is filled in and ✎ editing knows the new blocks. A horse gets a horse portrait.
- "nc" expands again for babies: a turn with full keys ("Имя", "Одежда"…) is read and saved in codes, and older turns are fixed when shown.
- A letter's seal depends only on the letter itself: a letter from the previous turn's snapshot keeps its seal. The Almanac calendar: the "today" ring around the number, readable event times, an edgeless month plate, and a readable "Today" line and enchanted calendar on any theme. Original letters, the Casket buttons and lid are readable; checked live on desktop and phone.
- The old-era views get a new finish: gilded corners, enamel section miniatures, a stone fireplace, wax seals on letters with a device of their own for each letter that break when the letter is opened. A new "Tavern board" view for notices. Old-era view animations run only under the mouse or on tap; words no longer break letter by letter on a narrow phone card.
- Medieval era: fasts, saints and the farming season in the almanac, a family sign by the name (coat of arms, craft sign or house mark), illuminated initials in letters, news and notes. A "model only" preparation can be removed with a cross; fixed two preparations at once, a holiday and a fair on the same day and Orthodox dates after 1583.
- The medieval and enchanted Casket and World views are readable on dark and light themes: on dark themes the sheet is dark parchment in the theme colour with light, solid ink, and captions and status pills no longer disappear. Changing a view in Customization no longer resets the Casket section or the scroll position.
- Medieval era: fairs in the almanac (placed by the HUD or generated by the model), local rules and power in the World tab, preparing for a holiday or a fair — a list of steps the model marks itself and you strike out with a tap. Pregnancy, feeding, underwear and the prompt without modern things; "Promises" became "Oaths". Separate requests know the era, technology and magic.
- You can see how many tokens the model actually writes: the budget panel shows the HUD reply before and after the "nc" expansion. The last HUD snapshot is lighter: key thoughts of characters and babies go into it as a "new this turn" mark. A new "Short instruction" setting: the same HUD rules in fewer words, about 740 tokens less in every request; off by default.
- A HUD with an unclosed character list is read again; the arrow of a trust reason follows the "+N" or "−N" in the reason itself.
- Casket and World views of their own for medieval and fantasy worlds: three medieval views per casket section and two enchanted ones in the sorcerer's casket, a medieval and an enchanted view for news, factions, Meanwhile, the watch, gossip and festivities. See-through sheets in the theme colour, status pills, a glass calendar; Meanwhile follows the scene time.
- Casket sections switch again in edit mode, and a tap inside a section (or a phone app) opens that very section for editing.
- Editing blocks in medieval and fantasy worlds: letters, overheard and the casket are recognised on the first tap, the casket and combat use word labels, and mana can be added in a world with magic.
- After a ✎ edit the edited block stays in place on screen, with the same tab and open chat. Custom stats in the edit window show the stat's name, and tag lists go item by item.
- Edit any block without code: ✎ and a tap on the block open a window with labelled fields, a phone message editor with type and status, Undo, and the base of Daily life (when they ate, washed and slept). Optional questions about mismatches with the model. "Work it into the story" for news, rumors, events, economy, city and comments, with Cancel in the turn's card. A HUD fragment without characters no longer counts as complete.
- The relations graph is a circle again with a large cast: one ring up to 20 people, no mess on phones; lighter graph markup.
- Settings and customization are clearer for newcomers: a quick start (world, how much HUD, 18+, model, how the HUD appears), a "?" explanation on every item, search, Essentials / All, sections by task, token prices on blocks and plain names.
- Daily life, Nursery, weight, sleep, clothes, marks and factions checked against a live chat: a time skip no longer means "7 days without a shower", a suit with a "bare hand" is no longer naked, babies' age follows the calendar, starvation moves weight as it should, alertness is checked against sleep.
- Settings are no longer lost between phone, PC and tabs: the later change wins for each setting, and the shared copy is one light file.
- The winter scene that fits the world: the future city, standing stones, factory and mage tower stand on the snow and no longer overlap the spruces; the witch on the broom is drawn anew.
- Companion portraits to choose from: cute or realistic — fur in strands, volume, eyes with an iris; coat and eyes from the description. Cute portraits show eye colour again, and eye colour in a description no longer tints the fur.
- "Trying" in the cycle counts only after the last birth, conception or loss and without long breaks.
- The weather scene fits the world: primitive, industrial and future technology, spells, gifts and spirits, hidden magic — in every season, by day and by night, with light in the dark and motion on tap.
- Companions are drawn anew: one whole head, volume, lively eyes. A chat's own look is kept in the chat itself and no longer leaks into other chats. A tab's "?" help closes when you switch tabs.
- The cycle no longer disappears when the model leaves it out: the HUD keeps the previous one, counts the day on and sends it back in the snapshot.
- A new diary emotion, longing, with its own page in the notebook, spread, blog and typewriter views.
- A companion from "Companions" no longer shows up in the family tree as a relative; "parity" in a verbal duel is not taken for a rival; yearning in the diary no longer goes to the passion page.
- Building up reaches everyone a gun involves and badges update in every tab; English without Russian leftovers; the guide explains every setting and field and has new sections.
- Building up: a gun does not fire on its own deadline day, and a fired one leaves the plate at once.
- "nc" for companions expands to the previous values.
- Invented names in the Factions and reputation examples.
- "Factions and reputation": a choice of view: shields, a council hall (a half circle of seats from enemies to allies) and a greenhouse (each faction is a plant, from a bloom to a dry branch). "Verbal duel": two new views, clash (two auras with lightning between them) and debate (a stage, spotlights and a "The room is with…" gauge). HUD on one line makes replies about 10% shorter in tokens; "Compact values" give chosen fields a hard size; pending "Building up" decisions are counted on the tab.
- A past storm is no longer drawn; rain falls straight from the clouds and sways with them, storms get their own clouds.
- A shorter HUD: "nc" for babies and in characters' lines and flags.
- Invented names in code examples and tests.
- A wish for holiday generation; "nc" for slow fields; a better duel opponent and washing in life.
- HUD summaries reach the model again and the request holds more history; old HUDs can be cut out with no summary; holidays in the extension's language.
- How a holiday is celebrated; Spells views and the new Grimoire and Atlas of Gifts; a removed or disabled holiday is not sent to the model; past intimacy keeps its chance the next morning.
- Abilities views: "Grimoire" and "Atlas of Gifts"; the conception chance keeps intimacy the model left out and intimacy past midnight.
- With hidden magic, single blocks can take the magic look; holiday controls in the calendar.
- The world from three settings: era, technology and magic (none, hidden, open; spells or innate powers). Fantasy in both eras with restyled blocks. People who wield magic get mana, abilities with limits, four-stage backlash, timed spells and body-driven power.
- Each chat keeps its own look: era, theme, fonts and block views are remembered per story, and a look can be copied between chats; a new physician's chart in the Middle Ages.
- Every setting in the guide has an explanation in Russian and English; avatars no longer turn into a list of buttons.
- The settings get a detailed guide with search; block settings sit in their own sections; new "?" explanations for the scene header, life, news, combat and story layers.
- World holidays: the model finds the fandom's canon or invents holidays from the lorebook, persona and card; you choose what goes into the calendar, and HUD reminds the model and offers to start getting ready a week ahead.
- Factions and reputation come first in the World tab, above the news.
- Building up: HUD suggests to the model where what has piled up leads (no sleep, hunger, stress, debts, guns); bets on both sides; factions and reputation in World; the archive gets a mood calendar, a places atlas and a relationship map. Details of the new plates slide out on a tap.
- Date format, 12/24-hour time, °C/°F and wind units in the settings; scene time, date and weather can be fixed in ✎ mode.
- Season and holiday screenshots in the README (modern, medieval, New Year, Halloween, Easter); the card shot is re-taken.
- The treat icon is a sweet, companion tile labels stay with their icons; the English sample shows the new companion fields, and the Companions screenshots are retaken.
- Companions: age, health, "Wants" and a favourite treat; new animals (a fox, a bear, a horse, a rabbit, rodents, an owl, a bat, a snake); the coat follows the colour in the name, and eye colour is remembered along with it. A "single" status ends a marriage, namesakes no longer merge, "without a glove" means no gloves; "how it changed" also steps through clothes and marks.
- The family tree no longer makes uncles out of grown-ups the children merely call "uncle"; "Not family" removes the word from a twin too.
- The autumn leaf gust shows only in windy weather.
- The moving weather scene is lighter: daytime stars and unseen fireflies no longer animate, tree lights blink in groups.
- No rainbow at night, and the snowman no longer sinks in the drifts on a tall card.
- Weather scenes polished: bare trees branch, spruces come in tiers, a birdhouse with a chick, a woodpecker on a twig; spring gets fields, a farmstead and a windmill in the distance; medieval winter gets log huts, a castle, a snowman in a pot and a wooden sledge.
- Weather scenes are richer: new details in all four seasons (a palm, a lighthouse, a scarecrow, spruces, a sled, a duck with ducklings and more), the old ones redrawn; the hedgehogs walk in short runs and meet at a new burrow.
- Translations are complete: with a language from the table the model writes the HUD in that language, and the Customization sample is translated with the interface. A third new view for eight blocks, richer Thoughts and Subtext, dark paper on dark themes; pregnancy exams open per swipe.
- The family tree question about an "uncle" goes away right after you answer.
- New views for pregnancy, relations, combat, the graph, the family tree, the timeline and emotions. Customization follows the card and the player's tab order, every click on the sample leads to its own setting, changing a view keeps the scroll and no longer blinks; desire under the cycle and the secrets grid moved to the main settings.
- The family tree asks whose brother an "uncle" is when the HUD has no kinship, and no longer makes a family friend the mother's brother.
- New views for the diary, body diary, intercepts, thoughts and subtext, plus one more view for eight blocks. The Nursery asks who got a child's age wrong, decides on its own who is a child rather than a character, and no longer shows time-skip children as newborns; children show up in the family tree.
- The phone can be regenerated on its own; phone rumors get a date and time; every theme picture can be hidden one by one; fixed swipe scars, the Key block with section styles and Label on dark themes.
- Eight blocks get a choice of view, "Meanwhile" moves to the World tab, phone rumors become a live feed with tabs, long Memory lists fold.
- The HUD can be written by a separate request after the reply through another profile: one model (a local one, for example) writes the story, another the HUD. The archive collapses long lists, filters them by status and no longer loses pregnancies.
- SillyTavern chat translation no longer mangles the HUD, and the card of a translated reply is shown in the translation language; ExtBlocks no longer wipes the translation.
- The interface can be translated into any language with a spreadsheet through English; your own translation can be checked right in the HUD settings.
- The tab height setting is translated in the English interface.
- Theme "Reset" brings back the whole default look; the Customization sample is one coherent made-up story, and the player in it has no ties to anyone.
- One setting sets the height of every tab; in Customization a click on the sample leads to the right setting; theme pictures can be hidden one by one.
- Phone: iPhone, Android or keypad, cracks, Settings and Rumors apps, notification and clock styles, a chat background, the next plan, "last seen", false contact names, someone else at the phone, calendar statuses. Settings, language and settings files apply without a reload, and a loading plate replaces raw code.
- The combat block and intimacy turn on more accurately in the prompt: only the story counts, without HUD memory, the model's reasoning or stray words. Music reads the scene's mood better, dreams in Daily life go to the one who had them, and "broken" lists only what gets repaired.
- Music and assistant settings work again: since 23.88.100 they did nothing. X-ray moves in one rhythm under the cursor, the body map uses rows on wide screens, and the samples show the new blocks.
- Ages on memory entries ("not everything was yesterday"), memory edits by number, "Does not know" in the card, trust locks, promises, "Meanwhile" and the zodiac sign by date of birth. On phones long lists open smoothly, and the button says how many of how many are hidden. Jealousy in chat shows the names (who they fear losing, and to whom), as in the sample.
- Underwear sits right under clothing and is drawn as what is worn: men get boxers or briefs, not a bra. Rounds of one act and acts in one fertile window add up as in real life.
- Music no longer picks covers and remixes instead of the song and tries several versions of a full track; x-ray in a second round shows thrusts, not ejaculation.
- Characters of one card no longer merge by name; oral sex carries no conception risk; a moral "debt" no longer counts as money owed.
- HUD finds a character's sex more accurately, no longer mistakes sleep for unconsciousness, and recognises snowstorms and blizzards.
- A "What's new" window after updates. Cancel really stops the model for music, the assistant, lorebook entries and regeneration; profile lists update on their own.
- Family tree settings now live under "HUD blocks → Memory and plot".
- On phones, long pill lists open with a "More N" button and scroll together with the whole HUD.
- Family tree: families as separate branches, couples under their parents, no former spouses without a shared child; a "Whole tree" and "Normal size" button.
- When a message is deleted, weight and scars return to the previous HUD at once; deleting higher in the chat loses nothing. The family tree has no extra spouses and no card prefix in its labels.
- The family tree takes relatives from past HUDs (0 to 500, no copies), and someone else's "twin" no longer becomes kinship.
- `nc` is also allowed in health, status, inventory, marks and illnesses, only if nothing changed, and no longer shows on screen. Weight is updated with "up, down or as before". Reminders go only about people in the last HUD.
- Weight: every 3 story days, in tenths, with a rate limit, and the change shows its period. Fears with no subject are hidden.
- Music: going back to a track that already played needs no waiting, and YouTube mirrors are asked all at once.
- Fixed Health on the phone (pulse 0, "no data", another person's body) and Life (decimal temperatures, one main person, transaction dates and repeats, items being worn, laundry).
- The "First-aid kit" view of Health is a closed case in the theme color that opens on a tap. Cycle badges are small chips, the libido chart and Relationships cards stretch, Place and Role have a lighter background.
- A morning "after the fog" is no longer foggy; the schedule splits day and time for a long date too and takes a part of the day ("in the evening") as the time.
- Conception risk is counted by the day of intimacy, not by today, and shown in two lines: today and on the day of intimacy. "(!…)" no longer shows in Relationships.
- Trust scars are reminded to the model less often — once every eight replies.
- Archive: a pregnancy shows how it went, symptoms, check-ups, the threat of loss and complications; the dashboard sees hidden turns, so NSFW scene frequency is no longer empty.
- Dreams split more accurately into nightmares and ordinary ones; companions and archive checkboxes follow the theme colours.
- The model writes a shorter HUD: "nc" for what did not change, the world once a day, memory as updates; the HUD expands it into a full one itself. An experimental provider cache for Chat Completion.
- Archive: no duplicate secrets and guns, a "who learned it and when" history for secrets, date and time at turns, all pregnancies, a new look.
- In English mode the model rewrites in English the Russian values left over from the start of a chat.
- In the archive the chosen chat no longer drops when it closes, and a chat that grew is read again before the analysis.
- Pregnancy losses no longer appear in the phone calendar.
- You can remove a person from Daily life by hand: the model stops counting their weight and sleep, and you can bring them back at the bottom of the tab.
- Adding other chats in the archive is clear again, and the model no longer reads stale hidden facts.
- Every new feature has a switch in the main settings, and fine tuning gained "Model notes" and "On-screen hints".
- Weight: swipes no longer create a fake gain, and deleting messages rolls the record back.
- A swipe no longer tells the model what happened in the reply being replaced, and a refusal no longer counts as acceptance.
- A big check of all themes, eras and block views: the Customize window on light themes, the header in a narrow card, Bullet Journal, translation.
- Plate lists follow the finger and fit inside the tab window.
- Chats open much faster: on a long chat the text appears about 13 seconds sooner.
- A swipe scrolls through the whole turn: the list, the tab and the chat.
- The Unconscious plate no longer shows for someone else's state from thoughts and subtext.
- The code is now released under GNU AGPL-3.0.
- An "Are you sure?" question before deleting: the dialog says whether it can be undone.
- The Body field asks for a state, not a retelling of actions.
- After answering a badge, the card stays on the same tab.
- Notes about a pregnancy loss and losing one of twins go out only until HUD has recorded them.
- Swipe looks at the HUD of the previous message.
- Notes about scars and the neglected state go to the model once every three replies.
- Translucent intimacy reminders after a loss, childbirth and a fresh wound, just for you.
- Settings and customization save to a file and load back.
- A badge on the tab where HUD is waiting for your answer.
- One-time nudge for the model: a pill goes into the next reply and holds across its swipes.
- Relationship scars, lingering impressions, trust reasons and a chart in the archive.
- Living details, neglected state, weight and calories.
- Pregnancy check-ups, disclosure modes and a log.
- Holidays of the era, invitations, deadlines on plot threads.
- Network comments now come from people inside the world.

The full history is in [CHANGELOG.en.md](CHANGELOG.en.md).

## Development

```bash
node tests/run.mjs                          # all test suites
node tests/tools/audit-chat.mjs "<chat.jsonl>"  # run a real chat: parse and draw every turn
node tests/tools/build-cq.mjs               # rebuild style copies for the narrow card
node bump-version.cjs 23.61.1               # change the asset version (otherwise phones keep old modules)
node build.mjs                             # build the HUD into one file (build/); changing the version does it too
node tests/tools/docs-shots.mjs [--lang en] [--era medieval] # README screenshots (SillyTavern must be running)
```

English interface: a new Russian label in the markup is translated by the `i18n-en.js` dictionary — a whole string in `СЛОВАРЬ_EN`, a string with numbers or substitutions in `ШАБЛОНЫ_EN`. Labels in CSS (`content`) are duplicated in `css/lang-en.css`, Russian examples in the model instruction in `prompt-en.js`. `node tests/i18n.mjs` checks the translator, the instruction without Cyrillic, the CSS and the parsing of English values.

Other languages go through English: translators fill in a spreadsheet of English strings. The guide is in [translations/README.md](translations/README.md). `node translations/build.mjs` builds the language files, and a new language appears in 🌐 Language by itself.

---

## License

The TavernOS HUD code is released under [GNU AGPL-3.0](LICENSE): you can copy and change it, but changed versions must stay open under the same license. Images in `img/` and screenshots in `docs/screens/` are not covered, and some of them belong to other authors. See [NOTICE.md](NOTICE.md).
