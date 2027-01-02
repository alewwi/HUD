# Changelog

[Русская версия](CHANGELOG.md)

All notable changes to TavernOS HUD, newest first, starting from version 23.88.7.

## 23.91.44-species.1 — 2027-01-02

- Fixed: a long chat could be wiped if it was saved while still loading. At that moment SillyTavern shows its start screen, and that screen was written over the conversation. The HUD now stops such a save, and the chat file stays intact.
- Fixed: “Health”, “Role”, “Status”, “Body”, “Physiology”, “Clothes”: a phrase with commas is no longer torn into pieces. “Right shoulder, bruised in April, fully healed” is one entry, while separate complaints still stand apart.
- Fixed: “Medical chart” and “First-aid kit”: the fourth complaint and everything after it vanished past the edge, with no “More” button. Now everything is visible.
- Fixed: “Relationships” and the graph. “Superior” is only for a real boss, not for everyone called a commander or an owner. “Family” is only for relatives: “the gardener’s son” is no longer your child. “Beloved friend” is friendship, and so is “comrade and old friend”.
- Fixed: “Clothes”, the “Layers” view. Coats and jackets are on the outside, trousers and skirts at the bottom, and hair, bandages and stains are not layers. The material is taken from the item itself, not from the one under it.
- Fixed: wardrobe. “Dark trousers” are drawn dark and a “light shirt” light; the color used to be random. Wounds and cuts written next to clothes no longer hang in the closet. Headphones around the neck and an item in the hand are labelled as carried.
- Fixed: “Schedule”, the “Tickets” view. “Until”, “after” and “now” are visible, approximate time reads “≈16:55”, a trip home is “On the way” instead of an entrance ticket, and a video call is a “Call”. Words do not break on a narrow card.
- Fixed: “Conflict”. Stages the model wrote in other English words (edge, standoff, crisis, peak) are now recognized. When it is not a quarrel, the counter speaks of days of conflict.
- Fixed: “Fears” tell jealousy, a wound, danger and being late apart. A stock market crash in the news is “Money”, a reminder in announcements is “Attention”.
- Fixed: faint labels on tickets and wardrobe tags are easier to read, especially on light themes.

## 23.91.43-species.1 — 2027-01-02

- New: phone, group chats. Tap the group name or picture and a window opens, as in messengers: picture, name, members and a “Media” tab with every photo and video. You can set your own group picture and rename the group right there; the name changes in all replies and on both phones.
- New: “📱 Phone” → “🕰 Phone history” (“🕰 Casket history” in medieval settings). One number: how many past chat messages the phone is built from, for all apps at once. Empty means as before. Nothing extra is sent to the model.
- New: “Contacts” on the player’s phone. The pencil next to a person lets you save them under another name: it shows in chats, calls and notifications, the conversation is kept, and you can restore the old name. The model knows both the new name and who it is.
- New: “Memory” → “Who knows what”. A secret in “Surfaced in an argument” and in the red “not in this scene” plates can now be tapped: the HUD unfolds the list, opens that secret and highlights it, and “Back to the argument” takes you back. Works in all six views of secrets.
- New: inventory: about a hundred item drawings. Car keys, an access card, a flash drive, a tablet, a monitor, a drum, dice, plush animals, a helmet, a kettle, a cake, a syringe, a jewellery box, a signet ring; every fruit has its own drawing. You can see what is in a glass. There is a new “Music & games” pocket.
- New: an item takes its color from its name or description: “red lighter”, “khaki bag”, “silver ring with a ruby”. Someone else’s color does not interfere: “a cup of black coffee” stays an ordinary cup.
- New: a design drawn by the Assistant opens full screen. Tap the drawing or the “Full screen” strip under it. A narrow block stretches, a wide table is visible whole, and you can zoom with two fingers or the − and + buttons.
- Redrawn: X-ray has a new cut-away drawing. A finish outside is shown separately, and licking is no longer confused with oral sex.
- Changed: “🌸 First time” now goes by role, not by sex. Pain goes to the one being entered, a little blood happens only the first time in the vagina, and the one who enters gets their own living detail in character. First caresses with hands and mouth are a first time too, but virginity ends only with a penis. Next to the pain chances there is a new number, “🩸 Blood the first time”, 40% by default. What the text says beats the dice.
- Changed: family tree. The card now shows only the drawing, and names are in the window that opens on tap: families as separate islands, people as pills in the color of their family.
- Fixed: music, “Pick everything at once”. The “In the scene” section often stayed empty and had to be picked separately. Now all three sections are picked. If nothing was found for the scene, the HUD says why: the model decided it is quiet, sent what you asked not to suggest, or the reply was cut off by the limit.
- Fixed: “Trust”, the bars view. “-100” no longer breaks into “-10” and “0”, and a long stage name wraps instead of being cut.
- Fixed: “Daily life” took conversations about food and showers, a robot vacuum and a bitten wire for meals and washing. And when a reply had more than five events, the first ones silently vanished. Entries are recounted from the chat, so the false lines will go away by themselves.
- Fixed: “Bank”. When you remove, add or edit a transaction, the balance is recounted in this reply and in all later ones. A transfer from a conversation is no longer added to the balance twice. The pencil opens exactly the transaction you tapped, and a removed transfer does not come back.
- Fixed: phone: the pencil on an entry from an old reply (a note, photo, search, place, rumor) used to open a similar entry from another reply.
- Fixed: after renaming a group with the pencil, the pictures of its messages and the chat background are no longer lost.
- Fixed: “Pockets” on the narrowest card: the plate does not cut the drawing, the number on the tag stays inside, and words do not break in the middle.
- Fixed: after zooming or editing, the family tree stayed stretched over the whole card, and the pencil made it smaller with every tap.
- Fixed: after a card was redrawn, every secret with the same heading unfolded; now only the one that was open does.
- Faster: an edit with the HUD pencil saves the chat once instead of three times, which is noticeable in long chats.

## 23.91.42-species.1 — 2027-01-01

- New: “Place”, the “Postcard” and “Key with a tag” views: 72 places with their own picture and 30 spare ones for unfamiliar names. Each is drawn three times: modern, historical and fantasy. In urban fantasy, technical places get the modern drawing with magic around it.
- New: the HUD recognises 24 more places by name: a spaceship and its medbay, a plane cabin, a lair, a police station, a court, a greenhouse, an observatory, a living room, a dormitory, a hall, a penthouse, a casino, a shopping centre, a lighthouse, a cabin, stables, a gallery, a dressing room, a campus, a guild, a bunker, a villa and a manor.
- New: Archive, the “Height” tab. Everyone in the chat stands against one wall with a ruler, children too. Tap a figure and the HUD compares the rest with it. Heights come from the HUD, cards, lorebooks and your persona; where there is none, enter it yourself, it is not sent to the model.
- New: twenty drawings for inventory items that often used to be a plain box: a backpack, a suitcase, a lighter, a radio, a notebook, a mirror, a wine glass, tableware, a toothbrush, cookies and more. An item goes to the pocket that matches its picture: a clutch with keys inside is a bag, a golden lighter is not money.
- Redrawn: thoughts “Lamp”, subtext “Invisible ink”, weight “Tape measure”, age “Tree rings”, clothing “Tags”, appearance “Distinguishing marks”, physiology “Monitor”, body marks “Lines” and “Watercolor”, goals “Road” and “Ladder”, schedule “Tickets”, relationships “Ivy”, flag monitor “Detective board” and “Bookmarks”, status “Neon” and “Seal”, conflict “Stages”, “Important” “Notepad” and “Scroll”, guns “Fuse” and “Board”.
- Redrawn: fears “Clouds”. Each strength of fear has its own color, the cloud says what the person is afraid of and how much, and there is a forecast on top. Tap a cloud and it clears.
- Redrawn: jealousy “Thoughts” and “Triangle”. You can see who is jealous, of whom and over whom, how strong it is and why. The stronger the jealousy, the denser and larger the thorns on the line to the rival.
- New: “Health”: when there are no wounds or illnesses, all four views show it nicely. A wound the model stopped mentioning stays as “Not healed yet”: an ordinary one for up to three replies and 14 story days, a chronic illness for up to 20 replies.
- New: “Tags” have a ribbon with care symbols that suit the fabric: wool is washed by hand, leather is not washed. Hover over a symbol to read it.
- Changed: in “Clothing” everything hangs straight. The hanger fits the shoulders of each garment, clothespins hold trousers, skirts and socks, and hats, glasses and shoes stand on the shelf. Only the hem sways on hover. New drawings: a zip jacket and a denim jacket.
- Fixed: “Weight and height” had its own solid background under the plate that ignored the “Plates” slider. Now it is the same as in the neighbouring rows.
- Fixed: “Customization” reaches all the redrawn views: glass, transparency, text color and letter size. In the “Label” and “Diary” skins, headings and plates are readable at any transparency.
- Fixed: clothes are recognised more precisely. A blazer with shoulder pads or a lining is no longer a puffer jacket, a coat with a fur collar is not a fur coat, a soaked coat is not a raincoat, and the trim color does not paint the whole garment.
- Fixed: a stitched wound, bandages or a sore throat no longer count as full health.
- Fixed: when several goals share one deadline, all of them are shown, not just one. Fear strength written by the model as “very low” or “very high” is read correctly.
- Fixed: inventory: golden bracelets and watches go to jewellery, not money, the counter stands beside the pocket name, and “×12” does not break in two and is readable on light themes. Long words in “Health” and “Status” no longer split in half on phones.

## 23.91.41-species.1 — 2027-01-01

- Changed: letters on buttons of the theme colour are now dark when the colour is light (pink, amber, lilac, mint, light blue) and white when it is dark. They used to be white always and got lost on light colours. The button colours themselves are the same. The number on the bell follows the same rule, and so does the phone: map marks, “Layers”, note ticks, the bottom bar.
- Fixed: light themes at night. The clock and date lay on a muddy grey block; now it is light and the letters are dark. “Plate background” and “Text color” of the scene reach the weather, mood and moon too, not only the clock.
- Fixed: white initials in circles are readable on yellow, green and turquoise themes, and in “Ice” the letters of fighters are no longer white on white. Small labels are clearer too: the Intercepts tab, “will heal by about…”, “broken” on promises, “draft, not sent”, the role label and the seal.
- Fixed: “Web 1.0” in the “Blue screen” and “Top secret” colours: the title and buttons in the top bar are no longer white on light. On a narrow card “★WELCOME★” does not slide under the player.
- Fixed: letters, numbers and icons in circles sit exactly in the middle with any font, clothes are centred on their tags, faces do not hang off their rings, and the counter of the day's tasks stays inside its circle. Wound marks look the same on every device.
- Fixed: “Web comments”, the “Forum” view: the picture on the rank shield is centred, the shield is larger and crisper, and the rank is not cut off on a narrow card.
- Fixed: until you choose your own font, some labels lost their size and weight: the side panel, the engraved invitation, the “Counter” conflict, the event feed, large values in “Daily life”.
- Fixed: with the Tavern's “Fast UI” the chat text showed through the top of the side panel. In the engraved invitation a long answer no longer touches the edge of its button.
- Fixed: the back arrow in the header of an intercept closed the chat and left an empty window. Now it is just a drawing.
- Fixed: when the model wrote a secret or a misunderstanding as nested data, the HUD replaced the text with “[object Object]” right in the message and the words were lost. They are kept now. Names, scene fields and shared memories in that form are readable too.
- Fixed: the page no longer freezes when the model writes a huge round number.
- Fixed: “Yesterday, 10:00” at the end of a phone message is read as time, and the word does not stay in the text. `<время>` and `<дата>` tags in a reply are read like `<time>` and `<date>`.
- Fixed: the HUD recognises short Russian words: bar and roubles in the wallet, cabbage soup, fries and sets in delivery, nose, moustache and braid in appearance. One hint no longer stays in Russian in the English interface.

## 23.91.40-species.1 — 2026-12-31

- New: a “⋯” menu in the card's top bar. It holds updating the HUD, editing ✎, the assistant, previous versions, block order and “Something wrong?”, each with a label. The bell, ⚖ and tokens stay in view.
- Changed: the “Something wrong?” and “Block order” bars at the bottom of the card are gone, so the card is shorter on phones. A folded card on a phone is shorter too: the buttons share one line with the title.
- Changed: the assistant's paperclip opens a menu of two items: “Picture or file” and “Sample from the chat”. The window with blocks used to open at once and was called “Designs from the chat”, as if it changed the look of the assistant itself. Now only the second item opens it. If the chat has no styled blocks, the item says so.
- Fixed: when the card is redrawn while a HUD is being made, the stars in the top bar no longer disappear, and pressing them stops the HUD. Before, it could be cancelled only from the notice.
- Fixed: “Block order” and editing ✎ on old folded replies opened the card but did not turn on.
- Fixed: the theme pattern in the card's top bar no longer lies under the buttons.
- Fixed: carved Halloween pumpkins leave the weather block at noon on November 1 instead of midnight. The plain autumn ones stay. New Year fireworks run from the evening of December 31 until the morning of January 1: they used to start in the night before the 31st and come back on the evening of the 1st.
- Fixed: when the assistant window is transparent, the heading of the sample window has its own backing and no longer blends with the chat.

## 23.91.39-species.1 — 2026-12-31

- New: clothespins. Every block now has a clothespin in its corner: pale means free; bright, with a frame around the block, means clipped. Press a pale one and the block moves to the top of the tab, the others follow. Clip as many as you like. Press a bright one and the block goes back to its place.
- New: “Block order” — the clothespin button in the card's top bar, on a phone at the bottom of the card. Reorder the clipped blocks with arrows or by dragging. Everything clipped at once is in Customization → “Clothespins”, where pale clothespins can also be shown only under the mouse and on tap. One order for all chats; the phone and intercepts have no clothespins.
- New: Memory goes from new to old. Routes, emotions, promises, invitations and shared memories work this way now, in every view and together with entries from earlier turns. “Music staff”, “Storyboard” and “Day ruler” start with the newest event too.
- New: the HUD understands dates and relative days in words, in Russian and English: “October 16”, “16.10.2024”, “yesterday”, “the day before yesterday”, “3 days ago”, “Monday”. “Yesterday” is counted from the scene date of the reply where it was written. When a list has several days, they are labelled.
- Redrawn: the “Map” route is a folded city sheet with houses, a river, bridges and parks. Every place has its own drawing, the road has arrows, and neighbouring numbers no longer cover each other.
- Redrawn: the “Ship's log” timeline. The cover shows the sea with a sailing ship and a lighthouse, and the sky follows the hour of the last entry: dawn, day, sunset or night. A new day is marked with a date flag.
- Redrawn: the “Stained glass” and “Palette” emotions. The glass has a stone arch, a flower window made of moods, candles and coloured light on the floor. On the palette the paint lies in dollops and the entries are brush strokes; this view never moved before, now it comes alive on hover or tap.
- Redrawn: the “Traces” route has even cards and prints that look like real feet; on a wide screen the cards stand on both sides of the path.
- Faster: the HUD loads as one file instead of more than three hundred. Most noticeable on a phone connected to the computer over the network.
- Faster: long chats open and scroll more easily, the browser spends less effort on HUD styles. Daily life and the count after every reply are about a third quicker.
- Changed: the “The HUD was not built” notice can be swiped away sideways or upwards, or closed with a cross. The panel under the message can be swiped sideways too, without flipping to another reply.
- Changed: the “Diagram”, “Feed”, “Map” and “Traces” routes and the “Gradient” emotions fold: three recent entries are visible, the rest is under “More”.
- Fixed: if a message is open for editing when a new HUD arrives, saving no longer brings the old one back. The new HUD goes straight into the edit box and your text stays as it is. If you edited the HUD itself, yours stays and the new one is under “↶”.
- Fixed: the HUD no longer closes an open edit box together with unsaved text, and HUD code no longer shows up under it. If you start editing a fresh reply right away, the separate HUD request waits until you finish.
- Fixed: deleting an earlier message while the HUD is being made no longer throws the finished HUD away.
- Fixed: the “The HUD was not built” notice came back on every chat redraw, piled up and stayed far longer than ten seconds.
- Fixed: yesterday's dinner no longer counts as today's in Daily life. The same thing on different days makes two entries, while one event with its date written differently no longer doubles. An entry deleted with ✎ does not come back from earlier turns.
- Fixed: a stop the model inserted between earlier ones stays where the model put it instead of going to the end of the route.
- Fixed: in the “Contents” and “Lockets” relationship views a folded list shows three people for the whole list, not for every group.
- Fixed: on a wide card blocks no longer overlap when the tab reaches its maximum height. It was most visible with the group dividers on.
- Fixed: headlines, rumours, thoughts and lines no longer lose their last quotation mark when the phrase ends with a quoted name.
- Fixed: with the English interface the route no longer translates names of people and places with the dictionary.
- Fixed on phones: the icon in the “Line” timeline covered the date, the time in “Gradient” broke into two lines, the “Ship's log” ran off the right edge, and the letters on the “More” button were too small.

## 23.91.38-species.1 — 2026-12-31

- New: the assistant draws styled blocks and puts them into the chat in full. Ask for a letter, a poster or a diary page in HTML and CSS: the card shows how it will look in the chat, with the “Add” button below. Styles and drawings used to vanish silently on insertion.
- New: HTML and SVG in the assistant's reply have a “Show” button: the design is drawn right under the code. Code that the model sends without a frame no longer spills out as tags, it has “Copy” and “Show” too.
- New: a sample from the chat. Paperclip → “Designs from the chat” → choose a block, and the assistant makes a similar one. You can also just write “like in the previous message” or “like in #12”: the sample attaches itself, you see it above the field and can remove it.
- New: the assistant can replace a styled block in a message without touching the story around it. The card has a “New / Previous” switch, and undo brings everything back as it was. If an edit makes a block disappear, the card shows it beforehand.
- New: two new engravings for the news. A jubilee or a birthday gets a cake with bunting, balloons and gifts; a ball, a reception or a party gets a hall with a chandelier and a pyramid of glasses.
- Note: scripts in such designs do not work, the Tavern does not run them. The HUD cuts them out and says so on the card. The styles of an inserted block work only inside it and do not recolour other messages.
- Changed: the bell takes you to the question at once. A tab that has not been opened yet appears already at the right entry instead of showing its top first. Moving within one tab is several times faster. A collapsed card opens right at the question.
- Changed: you see the press on the bell right away: it rings before a heavy tab is built.
- Changed: unfolding entries is lighter on a phone: the HUD measures only the open tab again, not the whole card.
- Fixed: the screen no longer drifts away from the question while cards above are still loading (iPhone) or new blocks appear, and quick presses do not pull it back to the previous question.
- Fixed: news about a jubilee no longer shows wedding rings. They are kept for weddings and engagements only.
- Fixed: news pictures are more accurate. A “stock crash” is money, not a flood, a sports car is the road, not sport, a jewellery house is a shop, not housing.
- Fixed: in key moments and memories, a ring road or “engaged in talks” no longer gets a ring.

## 23.91.37-species.1 — 2026-12-30

- New: “↶ Previous HUD versions” in the “🐢 If the Tavern lags” section. The copies behind the “↶” button bloat the chat file: in a test 92 copies took 18 of 44 MB. You can move them to a file, and “↶” keeps working, or delete them for good. Before deleting, the HUD names the number of copies and the megabytes.
- New: you decide how many previous versions to keep for each reply. It used to be exactly 10, and 10 is still the starting number. 0 — keep none, no upper limit. When deleting, you can leave a few of the newest copies for each reply.
- New: in “🗜 Unload the chat” you decide how many of the latest messages to leave alone. It used to be exactly 40, and 40 is still the starting number. 0 — unload everything, no upper limit. The model still gets the latest HUD in full: the HUD takes it from the file.
- New: “Unload the chat” shows how many replies have no full HUD in the Tavern files. The bottom of the section explains what happens when you play on two devices or sync your chats, and what to do if only summaries are left. The settings search finds it by “sync”.
- Changed: reputation, the token budget, holidays, deadlines, music in the chronicle and ✎ edits read unloaded replies too. Looks, height and the cycle that are missing from the latest HUD are taken from them as well.
- Changed: in “Daily life” the “what to wear for the weather” hint knows clothes better. A hood counts only on a warm garment, gloves, socks and underwear no longer count as warm clothes, and coats and boots come first. Frost goes by the degrees, not by the word “frosty”.
- Changed: “No washing” appears only for an open wound, a burn, stitches, a cast or a bandage, not for a bruise or a scratch.
- Fixed: scars, trust, weight, forgiveness and invitations from unloaded replies are not lost and do not linger when you delete a message or swipe.
- Fixed: a deleted record can be brought back in unloaded replies too, even if the chat was unloaded after the deletion. A ✎ edit on an unloaded reply is no longer treated as undone.
- Fixed: when a chat opens, the service mark “[HUD_OFF:…]” no longer shows in place of the summaries of unloaded turns. In long chats it stayed for several seconds.
- Fixed: words from the summary of an unloaded turn are no longer taken for the words of the reply, and the summary itself is compared with the nearest turn, not with a distant one.
- Fixed: if the network drops while unloaded HUDs are being read, the HUD tries again on the next request. As soon as they are read, story dates, housing and pills are recalculated.
- Fixed: when the model writes the cycle as a nested object, “[object Object]” no longer appears on the card or in the request.
- Fixed: felt boots, uggs, ballet flats and slip-ons count as closed shoes. A sheepskin coat, a quilted jacket, an ushanka and a peaked cap no longer vanish from the wardrobe, the peaked cap and boxers have a drawing, and a damp garment is not put in the wardrobe twice.
- Fixed: “unable to fall asleep” no longer counts as sleep, and a broken vase does not wait for repair.

## 23.91.36-species.1 — 2026-12-29

- New: the assistant can correct a character's age and yours. The year of birth moves along with the number, and if it is only one year off, the date stays: that is just a birthday nearby. Names are still yours alone, and the assistant cannot erase an age.
- New: a fix in an older reply reaches the current HUD. The assistant's card has a tick “Fix it in newer replies too, the current HUD included”, and the summary of that reply changes with it. “Undo” brings everything back at once.
- New: “Fix it in earlier replies too” works for ages as well, in the ✎ window too. An age is fixed through the whole chat and counted for the day of each scene, and replies where it is already right are left alone.
- New: in “Fine tuning” Work, Means, Bets, Marriage and Birth (old times) have their own ticks, separately for the player and the characters. Before, these fields could not be turned off. The help on fields explains them too.
- Changed: your question to the assistant appears in the window right after you press the button, with “Sending…” and “Thinking…” below. A second quick press no longer cancels it, and “stop” works while the request is still being put together.
- Changed: settings, fields and values in the assistant's answers are neat chips with a name, a switch and a value. Press a setting to open it.
- Changed: a bandage, an eye patch, a blindfold, a sleep mask, an armband and a handkerchief have their own drawings. Before, a bandage was drawn as a scarf.
- Fixed: on a long chat the assistant window no longer freezes before a request. In a test with 360 messages it took 25 seconds, now 3.5.
- Fixed: a long chat opens faster on an iPhone. The HUD finds its block in a message in one pass instead of many.
- Fixed: the frame that the bell puts around a question no longer blinks. It lights up once, stays steady and fades, and the tab and the right entry appear at once.
- Fixed: “Unconscious” is not written when a person is holding on (“about to faint”) and is written when they really pass out.
- Fixed: with “All player fields” your fears are now requested too: the model was never asked about them before. “What it takes to heal” is no longer requested for the player, only characters have it.
- Fixed: if a field is off for the characters but on for the player, the model gets its description.
- Fixed: text to paste in the assistant's answer has a “Copy” button even when the model glued its frame to a sentence.

## 23.91.35-species.1 — 2026-12-29

- Changed: the “contempt” mood in diaries is redrawn. The old pale silver sheet with a lorgnette looked calm. Now you can see that the writer is disgusted: the page is a plum bruise at the top and turns yellow like bile towards the bottom. On light themes it is light, in the same colours.
- Changed: contempt has its own drawing in every diary view. On the classic sheet tweezers hold a dirty scrap and a drop falls off it. In “Spread” an acid drop has burnt through the page. In “Private blog” specks crawl over the header and get flicked away. In “Typewriter” the ink runs from under the stamp.
- Fixed: a long mood in the diary (“injured pride”) is no longer cut with an ellipsis, it goes on to a second line and no longer slides under the stamp in “Typewriter”. This works for every mood.
- Fixed: in “Private blog” on dark themes the author's name and the time are readable on a light header too, for example with triumph and joy. The sparkles behind them and behind the “only me” mark are paler.
- Fixed: in “Spread” the date, the page number and the mood are easier to see.

## 23.91.34-species.1 — 2026-12-29

- Fixed: in “📏 HUD width and height” the page no longer freezes when you let go of the height slider or type a number. On a slow phone it took up to two and a half seconds, now it is less than half a second.
- Fixed: the same goes for “Screen height” in the settings of the phone itself, and its slider moves more smoothly.
- Changed: the live example in “📏 HUD width and height” is lighter. It builds only the tab you are looking at and goes away as soon as you close the settings.

## 23.91.33-species.1 — 2026-12-29

- Fixed: “📏 HUD width and height” no longer lags. The slider and the edge of the example move smoothly, 8–10 times faster than before.
- Fixed: on a phone the page no longer jumps to the message box or opens the keyboard while you move the height slider.
- Changed: the puzzle view of “Doesn't know” has the picture on top, and the list takes the whole width of the card.
- Fixed: on a phone the four rings in Daily life did not fit in a row and Freshness was cut off on the right. They now stand two per row.
- Fixed: in the daily horoscope the name of the sign is no longer torn in half. The word stays whole and the constellation next to it gets a little smaller.
- Fixed: in Memory on a wide screen the names in the “In the know” and “In the dark” columns are not cut off. When two columns are too tight, they go one under the other.
- Fixed: on event tickets long kinds such as Exhibition and Festival fit on the stub with a large font too, and “ADMIT ONE” no longer runs over the date.
- Fixed: with a large font the companions' Stamina label is not cut off.

## 23.91.32-species.1 — 2026-12-28

- New: on a phone the HUD card takes almost the whole screen. It goes under the avatar and up to the right edge: on a 360-pixel screen that is 335 instead of 237. The message text and the avatar stay where they were. The old width is in 🎨 Look and language → 📏 HUD width and height → “↔️ HUD width on a phone”.
- New: “📏 HUD width and height” has a live example, a small screen with a real card. Drag the edge right on it, move the slider or press one of the ready sizes. It says how much of the screen the HUD takes and how many chat lines stay visible. On a computer you can look at both the computer and the phone.
- New: on a light Tavern theme the HUD turns light and readable by itself, and with a dark theme it goes back to its usual look. If you chose a HUD theme or colours yourself, nothing changes. It can be turned off in 🎨 Look and language with “☀️ On a light Tavern theme the HUD is light too”.
- New: on light themes each of the 41 diary moods has its own page: paper, drawing and drop cap. All pages of the notebook view used to be the same white.
- Changed: all tabs except the phone have the same height, so the card does not jump when you switch. A single diary entry takes the whole page.
- Changed: “As in the Tavern” takes the accent from the muted colour of a theme whose quotes are grey. The HUD used to be black and grey there.
- Fixed: light themes lost colours that carry meaning. You can again see whether a secret is out, how strong trust and fear are, what kind of dream it is, which line is loud and which is quiet, and which news you voted for. Ads have different neon colours again.
- Fixed: on light themes you could not see ring tracks, the marks on the cycle circle, the “today” line on the desire chart, the numbers on the route map and the label of the open Intercepts tab.
- Fixed: Health, Notes and Wallet on the phone screen were plain white in light mode. Each has its own card now.
- Fixed: in the diary on light themes the letters, the mood stamp and the author's name blended into the page.
- Fixed: the moon phase caption is centred on its plate.
- Fixed: on Tavern themes with bubbles the card no longer stretches the message sideways.
- Fixed: long Intercepts in their own view scroll all the way.

## 23.91.31-species.1 — 2026-12-28

- Fixed: an erotic dream without explicit words ("sex", "his member") was not recognised, so it had no "erotic dream" label, hearts or pink look. The HUD now also recognises descriptions such as tearing off a dress, taking someone from behind or "his thick … member". A burst pipe or a board member is still not taken for erotica.
- Fixed: a dream was credited to the first person named in it instead of the one who dreams it. The model now writes whose dream it is (a new field in the prompt). In older messages the HUD looks at who woke up or is asleep this turn, from the diary and the body state. If the text says a dream comes to someone without a card, the dream stays unsigned instead of going to someone else.
- Fixed: Daily life and Dreams credit a dream the same way, and in Daily life it sits on the night of the one who saw it.
- Fixed: a Russian diary line "I had a dream" (Мне приснилось) did not count as a sign of sleep, because "Мне" was taken for the negation "не".

## 23.91.30-species.1 — 2026-12-28

- New: the “Something wrong?” window. It names the cause when it knows it, offers to ask the assistant and helps you write to the developer. Open it with the stethoscope in the header of a wide card, the “Something wrong?” line at the bottom of an opened card on a phone, the “What happened?” button next to “Create HUD”, or from the settings: 🚀 Quick start → 🩺 Something wrong?
- New: if a HUD did not come together, a notification says so and has a button that opens this window.
- New: you can ask the assistant about a problem even if it is switched off: it answers once and does not switch itself on. It sees only this message and its HUD, without cards or lorebooks. The token count is shown before you press. It suggests edits, and you decide whether to save them.
- New: the HUD puts the error report together by itself, without the assistant or tokens. It has versions, changed settings and HUD errors, but no story text, names or keys. The report is never sent on its own.
- Changed: “Fix HUD (Cut & Regen)” in the wand menu has a Russian name in the Russian interface. The English name is the same.
- Fixed: “Fix HUD” cuts out anything left of a broken HUD: an unfinished beginning, a lone tag, a HUD without tags or written as plain text, the first of two attempts. The scrap used to stay in the message next to the new HUD. “Create HUD” and automatic re-creation remove scraps too. The story does not change, and a cut HUD that had data can be restored with “↶”.
- Fixed: a double press on “Fix HUD” no longer gets in the way of re-creation.
- Fixed: a badly broken HUD was shown as an empty card, and a separate request could save a scrap and say the HUD was ready. The cause is shown now.
- Fixed: the first press on “Create HUD” after a page reload could end in an error.
- Fixed: the “Create HUD” button could not be seen with a light HUD theme in a dark Tavern.
- Changed: Key thoughts (beads, stickers and telegram views) show the very emoji the model chose instead of a similar drawing. The drawing stays for thoughts without an emoji.
- Fixed: the hearts in a companion's bond are visible again, and on light themes empty hearts and the paw no longer look filled.
- Fixed: the word in the telegram header no longer breaks at medium width.

## 23.91.29-species.1 — 2026-12-28

- New: a layout for wide screens. When the chat is stretched on a computer, blocks stand three in a row, and the dividers (Look, Mind, Ties…) run the full width with everything from their section below. Some blocks used to stretch across the whole screen while others were squeezed. It works in character and persona cards, Memory, Daily life, World, the diary, dreams and Companions.
- New: Customization → Wide screen: “Wide blocks, up to three” (on by default), “Narrow columns, up to four” or “As before”. Nothing changes on a phone or in a narrow chat.
- New: the metro view in Location becomes a train on a wide screen. Every station is a car, and “you are here” is the front car with a cab and a headlight. Hover over it: the wheels turn, the doors open and light runs along the windows.
- New: sex is written as a word in Appearance, with a drawing, for characters and for your persona. It used to be a single letter there, plus a separate plate at the very end of the card. That plate is gone.
- Changed: on a wide card the tab window is taller and follows the screen size. If you set the maximum tab height yourself, your number is used.
- Changed: blocks on a computer no longer scroll inside themselves; the rest is folded under “More”. An opened block moves only the blocks below it.
- Changed: the bell with questions and the badge on the tab use the theme colours, the bell swings, and the outline around a question lights up and fades softly. “Surfaced in an argument” has a drawing of its own.
- Fixed: after you answered a question from the bell, the screen slid down, long lists in “Who knows what” unfolded, and the bell skipped a question. The next question now takes the same place.
- Fixed: in the verbal duel the rope was pulled the wrong way: the coloured part was longer on the losing side. At 50 to 50 it now says “Evenly matched”.
- Fixed: the duel understands a score with a comment, and “72 out of 100” or “72/100”. The rope used to disappear, and a number without a name gave the win to the opponent. Names are readable on a light theme again.
- Fixed: an address in Location is no longer split into three stations: the city, street and house stay together.
- Fixed: layered Clothing splits a list into separate items and labels them as on the feet, carried, jewellery or not worn. A coat left in a cloakroom is no longer counted as worn.
- Fixed: a coffee-coloured coat was drawn as a cup, and wristwatches and ankle boots landed in the wrong wardrobe sections.
- Fixed: “Chekhov's guns” stand in three columns side by side on a computer, and a lone narrow block takes the full width instead of leaving the right half empty.
- Fixed: terms like “10d” are written in words, a healing wound is labelled as healing instead of fresh, and the name in Weight is shown in full.
- Fixed: “Clock size” also works on the folded bar.

## 23.91.28-species.1 — 2026-12-28

- New: a picture in the phone opens full screen: press it in a chat, in Intercepts or in the Gallery. Zoom with two fingers, a double tap, a click or the mouse wheel, and download it with the button at the top. It used to open a small window with a caption. In a chat, press the caption to read it in full.
- New: the two arrows on a picture redraw only the picture with the same prompt. The HUD does not call the text model again. In the Gallery it is the “Picture only” button. If the photo description has been edited since, a new prompt is written.
- New: the model that writes the prompt knows where each character was in the same turn: who is near and who is far away. You can turn it off in Photo details → Location, where the list of places is also shown.
- New: Photo details → Who writes the prompt has a “Story messages” field. The model gets that many messages back from the turn the photo comes from. It does not see anything later. The default is 2, and 0 sends none.
- Changed: the prompt is more detailed. It covers the camera angle, light, pose, hands, gaze and expression, describes several people one by one, and makes the shot look like an ordinary phone photo.
- Changed: new Gallery pictures are saved larger, up to 1280 pixels instead of 720.
- Changed: “Bring back the previous one” restores the picture together with its prompt, and the arrows then use that prompt.
- Fixed: when the prompt profile failed while Photo details was open, “Who writes the prompt” did not unfold by itself.

## 23.91.27-species.2 — 2026-12-28

- New: the species profile has a tick “Males can have the cycle and pregnancy too”. It also works when you marked the character as male in the card yourself. Off by default.
- New: after a pregnancy loss a species card shows “End of pregnancy” with an undo button, and the cycle starts again from rest. The HUD and the model used to treat the pregnancy as still going.
- Changed: the profile has no hidden limits any more. There can be any number of phases, paths, stages and embryos, and names are not cut.
- Changed: long lists of phases, stages and paths fold after three, “More” opens the rest. Small labels are at least 11 px.
- Faster: cards with species build at once in a long chat. With 600 turns it used to take about five seconds.
- Fixed: turns hidden with /hide and offloaded turns count as history again, so they no longer shift the species calendar.
- Fixed: if the model leaves the species out of one reply, the block stays and a clutch is not lost. A species recognised by name from the profile now shows in the card, for characters and for the player.
- Fixed: the due date and the number of embryos no longer change from turn to turn, and a term over 999 weeks is read in full.
- Fixed: species with similar names, such as “Elves” and “Dark elves”, are no longer mixed up.
- Fixed: estrus no longer starts right after birth when the species has a short cycle.
- Fixed: the “noticed or not” dice understands the chance wherever the model puts it: at the start, mid-sentence, or as “noticeable, 80%”. “100% unnoticed” is no longer read as “surely noticed”, and “94% of the notes” is no longer read as a chance.

## 23.91.27-species.1 — 2026-12-27

- New: every chat has its own set of custom stats. They used to be switched on all at once and for every story. Now each one has a tick that works only in the open chat.
- New: a new chat shows a small window above the input field, “Bring your stats along?”, with the stats from your earlier stories. Tick the ones you want or start without them: the chat under the window stays usable. If you don’t need it, untick “Offer in new chats”.
- New: Settings → 📊 Your own stats shows how many work in this chat, and “📚 Bring from earlier chats” opens the same window at any time.
- New: the double tick “All” turns every stat of the chat on or off at once. Two bright ticks mean all of them work, one means some, dotted means none.
- Changed: a switched-off stat folds into one line. Turn it on again and its past values return to the cards. Old chats work as before until you untick something yourself. A stat’s name, meaning and view are shared by all chats, and the bin deletes it everywhere.
- Fixed: a switched-off or deleted stat still went to the model inside the previous HUD, so the model could keep writing it. It is no longer there. If you turned off the previous-HUD snapshot yourself, the previous HUD is still sent whole.
- Fixed: a light HUD set in a dark Tavern made buttons and notes in the settings almost unreadable, and in a light Tavern the tick borders were hard to see.

## 23.91.26-species.1 — 2026-12-27

- New: the wardrobe recognises and draws 134 more garments, drawings from SP Imagen: chain mail, doublet, kimono, raincoat, parka, kigurumi, cowboy hat and many more. Such things used to be drawn as a similar garment or a little box. The drawings show on the Hanger, in Daily life and in the Inventory.
- New: the robe has its own drawing: wrap front, shawl collar, knotted belt and pockets. A “white robe” with no fabric named is drawn as a doctor’s coat, while silk, terry and bath robes are drawn as house robes. A hooded cloak, a raincoat and a parka hang on a hook without a hanger.
- New: the pencil editor offers lists of plain words instead of codes, in blocks and in the phone. You can still type your own word.
- New: the family tree is edited right on the chart. ✎ turns editing on, pressing a person or a line opens the window, pressing an empty spot adds a person. The window folds and the draft shows in the tree.
- New: Pregnancy is split into Threats and check-ups, Mother and Baby. They start folded, and what you open is remembered.
- New: in Meanwhile, Knows, Doesn’t know and Suspects are coloured pills, in Novel chapter everyone has their own sheet, and Night city is split into parts.
- New: Key has new stickers and pendant chains, picked by the meaning of the line.
- New: pills are coloured by meaning and long text is split into labelled parts: health, STIs, letters, charters, cycle, contractions, after birth, surveillance, secrets, companions. Several records in one block no longer share a colour. Companions have coloured labelled pills in all three views.
- Changed: small text across the HUD is at least 11 px (10 px in circles), and Daily life records use a normal size.
- Changed: solid backgrounds became theme-coloured glass and follow the Plates slider. On light themes old-style sheets and scenes are light instead of dark slabs. Picture screens (thermal camera, heat diary, corridor of fears, duel scene, night sky of dreams) stay dark on purpose.
- Changed: avatars instead of initials in delivery, the pregnancy envelope, Matrix, Loom, Who knows and the relations notebook. The cycle moon is redrawn, and dates in End of pregnancy step down in size.
- Changed: the assistant remembers where you stopped reading. Editing the tree updates the graph without redrawing the chat.
- Fixed: Plates and Text colour did not reach some views: World, dreams, secrets, old-style sheets, letters, the wiretap transcript. In the transcript text no longer crosses the red margin.
- Fixed: things in “champagne colour” were drawn black. The wardrobe no longer finds a garment in a pack of napkins, a dropped bag, “slipped off”, a ponytail of hair, a butterfly knife or a wrist band, and a knitted dress no longer becomes leggings.
- Fixed: Russian weather wording is natural again. A closed promise is understood and leaves on the next turn, and a charter marked as not in force is no longer counted as valid.
- Fixed: the graph and the tree scroll in split screen, pinch follows your fingers, and a press after dragging is no longer lost.
- Fixed: the newspaper no longer flashes white on mixed themes, and the edit window is readable on light themes and with any accent.
- Fixed: on narrow cards Dial, Stork letter, Ultrasound, the herbarium and the city are no longer cut off, names in Combat log show in full, and the companion Passport has no gap.
- Fixed: someone else’s ward is no longer labelled as a child. The English interface now translates 42 pencil labels, the zodiac age and the Body diary mood.
- Species only: Species biology is edited field by field in the pencil editor.

## 23.91.25-species.1 — 2026-12-27

- Faster: chats open more lightly, the card after a reply is built about twice as fast, and “Show more” freezes less. Recently opened card tabs switch faster (except on iPhones and iPads).
- Faster: the HUD no longer rewrites the chat file every second and a half while a reply is being written. Its records wait for the end of the reply and are saved together. Whatever you press yourself is saved right away. If the page leaves the screen or the phone is locked, the waiting records are sent at once.
- Faster: the English dictionary (over a megabyte) loads only when English or your own table translation is chosen. The “Customize” sample loads only in the interface language. If the dictionary fails to load, the HUD stays in Russian and says so, and tries again the next time you choose a language.
- Faster: parsing the HUD in the background loads 15 files instead of 238. “🧹 Speed up Tavern styles” now defuses more of the Tavern’s own heavy rules.
- Changed: “Handwriting by mood” moved to “Customize” → “Block views” → “Blocks: Diary”, right under the diary view. It used to be in “Scene and hidden”.
- Changed: pressing a block in the “Customize” sample finds all of its settings. A pill, a seal or an icon no longer hides the view of the block itself, every section of the standard “World” leads to its own view, and decorations that are off are offered where they would appear.
- New: every block in that menu has a “Background and text” line: background colour and transparency, font and size, only those that affect this block.
- Fixed: jumping to a setting on a phone pushed the “Customize” window up and showed the Tavern below it. The same happened when the assistant showed a setting.
- Fixed: pressing a hidden diary entry in the sample opened it but did not show its settings. Labels in the settings menu are now at least 11 px.

## 23.91.24-species.1 — 2026-12-26

- New: a “🔥 Kinks and fetishes outside the scene” list in “Living details”: off, kinks and fetishes, kinks only or fetishes only. Like living details, the model gets one line “show the character’s reaction in their own character”, with no ready-made examples, at the same frequency and with the same pause between repeats, but also outside an NSFW scene. The list is shown while living details are on. When the intimacy part is set to “Never”, it is greyed out and marked “not working”. It works with “Auto” and does not pull in the NSFW part of the prompt.
- New: a fetish says who wears the thing and who that person is to the character: “wife”, “neighbour”, “a stranger”. The model decides the rest. An off-scene kink fires only when the text heads towards it and someone the character is drawn to is nearby: a husband, a wife, a beloved, an ex.
- New: with “Auto”, kinks and fetishes are taken from the last turn that had them. Outside intimacy the model does not write them into the HUD, so the cue almost never fired before. Fields the player cleared with the pencil and turns from another time branch are skipped.
- New: safety. Only adults react, and only to adults; with no age written there is no off-scene detail. Never towards family (parents, children, brothers and sisters, cousins). Step, adoptive and sworn relatives, guardians and wards, brothers in arms and other “by …” relations follow the usual rules, while a half-brother by mother or by blood is family. Children’s clothes are never looked at. With children around, a fetish in the setting does not fire and a kink is marked “children are around”. A baby still in the womb (“kicking”, “30 weeks”) does not count as a child in the scene.
- New: family tree decisions win over the text. Answering “not family” to the tree’s question about an aunt or uncle, or removing a link in the tree, makes them not family. A manual “brother” or “mother” link is family, “husband” or “wife” is a couple, and the label comes from the tree: “wife”, not “neighbour” from the text. With the tree switched off, its decisions do not apply.
- Changed: family and couples are read by the main word of a role. “Father’s friend”, “brother’s wife”, “wife’s sister”, “godfather”, “like a sister” and “mother of the twins” are not family, while “dearly loved son”, “brother’s daughter” and “mum’s sister” are. “Partner and friend”, “business partner” and “a girl from the bar” are not a couple, while “my man” is. “Relations” are read the way the graph reads them: “|”, new lines, lists and “Vera — wife”. “Pretty neighbour” and “attractive” no longer count as attraction.
- Changed: while the list is not chosen, “Always” sends kinks and fetishes outside a scene (before, only fetishes), and “Auto” sends nothing.
- Fixed: the fetish cue no longer looks at the clothes of everyone in the scene, children and people elsewhere included.

## 23.91.23-species.1 — 2026-12-26

- Fixed: “Wounds and fights” in “Daily life” shows only wounds. Fainting, insomnia, a sore throat and old scars no longer go there and no longer get notes such as “hinders: light, reading”. They stay in “Illnesses”.
- Fixed: a split lip or a bruised cheek no longer hinders sleep and reading, while a concussion still does. In the Russian interface, a wound zone the model wrote in English is shown in Russian.
- Fixed: records such as “ate nothing” and “eat: none” no longer count as eating in “Daily life”. If one person did not eat and another had dinner in the same line, only the dinner stays. The service word “ate” is not shown at the start of a meal.
- Fixed: “a menu for the holiday dinner” is not a meal, and a lunch recorded in the same line after the plans is no longer lost.
- Fixed: on a narrow phone, a long name in “Sleep” no longer pushes the “Remove” button off the edge. Sleep debt is now under the name.

## 23.91.22-species.1 — 2026-12-26

- Changed: “Hidden subtext” is simpler. The scribbles between the lines, the folded corner and the bookmark are gone; there is a small iceberg in the water at the side: what is said is above the water, what is kept silent is below. It takes the theme colour and sways on hover or touch. You see the iceberg when “Hidden subtext” is set to “Open” in “Customization”.
- Fixed: in the newspaper picture about the weather, the white squares at the bottom of the coat of the person under the umbrella looked like legs. Now it is a simple figure.
- Fixed: “Daily life” no longer counts a talk about breakfast, a dinner invitation, someone else’s plans or an animal’s meal as eating. If a person is not in the scene, their dinner is not given to someone else.
- Fixed: in spending, a room number, a time or a cinema row is no longer taken for a price. Free things are not spending, money paid in goes to income, and a purchase recorded in both daily life and the wallet is counted once.
- Fixed: handing over a towel is no longer a shower, “get out of here” is not cleaning, a bandaged finger is not a repair, and a stained sleeve is not a breakage. A repaired door leaves the broken list.
- Fixed: shoes, jewellery and a coat wet from the rain no longer go to the laundry. Home is the place where a person stayed for the night, not a bar or a warehouse visited in the evening.

## 23.91.21-species.1 — 2026-12-26

- New: the “HUD avatar” window has a “Use persona picture” or “Use card picture” button. If you leave the frame as it is, HUD follows the picture in SillyTavern: change it there and it changes here. If you move or zoom it, your own copy is saved.
- Fixed: with several personas, the old shared player photo no longer goes to all of them. Each persona has its own SillyTavern picture again. The old photo is still in “Avatars”: the button that copies the previous shared avatars brings it back.
- Fixed: after a bot is renamed, its portraits follow it and do not come back under the old name.
- Fixed: “Who knows” in pregnancy folds after three people, and on phones people stand evenly in pairs. Names are shown in full.
- Fixed: labels, numbers and phases of the “Menstrual cycle” are not cut off on a narrow card.
- Fixed: on a very light accent, letters on buttons are dark. They used to be white on almost white.
- Fixed: the “until period” badge and the city event badges are readable. The border colour used to flood them.
- Fixed: “Species biology” fits a narrow card: tags, kicks and pregnancy rows wrap, and coloured words are readable on light themes.

## 23.91.20-species.1 — 2026-12-25

- New: about fifty block views are decorated in the card, “World”, “Memory”, diaries, the “Casket” and medieval eras. The ideas and names are the same, while the material, drawings, rows, text and animations on hover or touch are richer.
- New: a pressed pill, telegram, bead or ticket rises and comes alive alone, and its neighbours step back. A second press, or a press elsewhere, puts it back. A press used to animate the whole view.
- New: the “Waiting for your answer” bell opens exactly the list that holds the record, puts the record in the middle and outlines it. The next press leads to the next question, and the previous list folds back.
- New: more drawings — 22 weapons in combat, 15 kinds of weather in the forecast and on the phone, 22 news topics, 18 drawings and new sections on the notice board, and fifty items in medieval “Keepsakes”.
- New: when a word has no drawing of its own, HUD takes one of several universal ones, and neighbouring records do not repeat.
- Changed: the tug-of-war view of “Verbal duel” now has a rope wound on two reels. The winding is thicker on the leading side, and the leader’s number is larger and in that side’s colour. Children in “Polaroids” have different toys, and the “Bunch of keys” has different key heads.
- Changed: the backgrounds of many views take the theme colour and follow the colour and transparency of plates and the glass type. On dark themes they used to be black or grey-blue: “Does not know”, the test form, the newspaper, wardrobe tags and the timeline. The cycle moon is light on light themes.
- Fixed: labels are readable on tinted glass. “Accent as text” now considers plates and not only the card, and it adjusts muted text too; block headings stand out more.
- Fixed: lists that stayed open now fold: “Important” bookmarks, trust, inventory and fears as cards, “Dreams”, food and weight in “Daily life”, pet skills, “Mini-map” tickets, wounds and weapons in combat, doors and bubbles of secrets.
- Fixed: on a narrow card, text no longer stretches into a column of single letters in the “Puzzle” view and in the “Period”, “PMS” and “Cycle disruption” rows, a long sensation in “Body state” takes the full width, and long words are hyphenated.
- Fixed: the large first letter no longer tears a digit off a time or a date. “11:15” used to read as “1 1:15”.
- Fixed: “no rain” and “windless” no longer draw rain and wind, and “washing machine”, “medical confidentiality” or “road works” no longer get an unrelated drawing.
- Fixed: shawls, veils, suspenders, backpacks, umbrellas and other rare items no longer vanish from the wardrobe, and medieval lists no longer lose the ninth record and those after it.
- Fixed: the eye and hair colour circles of a baby, the colour samples of goods in delivery and the “how much they know” bar in the secrets grid are visible again.
- Fixed: addresses in the tickets of the “Route mini-map” are not cut off on computers, and the “Pregnancy” buttons fit the card on phones.
- Fixed: names that the model sent as a list or an object no longer break avatars and the diary.

## 23.91.19-species.1 — 2026-12-25

- Fixed: old friends, allies, couples “since childhood” and people of the same circle no longer start with a stranger’s trust. A close friend with trust 75 used to get 20 on the first appearance. In chats already started, HUD corrects this by itself.
- Fixed: in the very first turn of a story, starting trust numbers are taken as the model wrote them.
- Fixed: cleaning up extra reply variants, including with ChatCleaner, is no longer taken for deleting the reply. Trust, scars and records stay in place.
- Fixed: trust from a reply variant you swiped away from no longer affects the next turn.
- Fixed: no scar appears when a person was out of the scene and the model later gave a lower number without a reason. Old scars like that and duplicates go away by themselves, and real ones stay.
- Fixed: after a reply is deleted, its scar no longer moves to another person with the same trust number.
- Fixed: a Chekhov’s gun in “Building up” appears in one tab, for the person whose move it is, and not for everyone mentioned. The bell counts it once.
- Fixed: once you suggest a gun to the model, mark it as already happened or dismiss it, it leaves every card of the chat and does not come back, even if the model changes the list of people. The confirmation stays on screen after the click.
- Fixed: when you move a scene date with the pencil, the dates of facts follow it. The model used to read “5 weeks ago” about yesterday.
- Fixed: in “Home”, a bill that was due before the home appeared in the story is marked “Not owed”. It used to say “Paid” although there was no payment.
- Fixed: lorebook entries such as “Vera’s insecurities” or “Gleb’s past” are no longer offered as phone contacts.

## 23.91.18-species.1 — 2026-12-25

- Fixed: long lists fold again, now in every block view. You see three records and the edge of the fourth, and the rest is under the “More” button. After version 23.91.16 the button was missing in some of the redrawn views.
- New: “Does not know”, clothes, status, the “Target” view of goals, misunderstandings, bets, dreams, debts, prices, wardrobe and sleep by person, the ledger, the map and the rules of a place fold the same way, on phones and on computers.
- Fixed: every sensation in “Physiology” has its own pill. Sensations separated by commas used to stick together in one line in the thermal camera, sensors, bubbles and the medieval physician’s sheet.
- Fixed: in clothes, looks, place and status, a feminine adjective in Russian text no longer sticks to the previous record, and a number such as “36,6” is not split at the comma.
- Changed: “Physiology”, “Blind spot” and large plates (calendar, planner, pass, notepad, sign and others) are now glass and follow the transparency slider for plates. Text, digits and drawings stay solid.
- Fixed: a schedule entry with a day but no hours shows the day or the date instead of a dash. A time inside an event, such as “dinner at 19:00”, no longer breaks the phrase.
- Changed: relationship graphs show three pairs at first instead of six, with the rest under “More”.
- Fixed: the “Daily life” block shows all familiar prices, wounds and fights, and dreams appear in full. The extra ones used to be cut off silently.
- Fixed: an opened list no longer closes by itself when you switch to another tab of the card and come back.
- Fixed: the “More” button no longer disappears from documents and keepsakes in the “Casket”, and the circles in medieval “Lines” and the forecast are not cut off at the edges.
- Fixed: the thermal camera screen is readable on light themes, and the fantasy healer’s sheet no longer squeezes text into a column of letters on a narrow card in a wide window.

## 23.91.17-species.1 — 2026-12-25

- Fixed: your persona’s “Age” with the date of birth and “Appearance” are no longer shown twice on the card. It happened when the model gave the persona one more field, such as “Means” or “Role”. Old turns fix themselves.

## 23.91.16-species.1 — 2026-12-25

- A big update of block views: more than 80 have been redrawn and decorated. Names and data are the same, and you choose views in the same place: "Customization" → "Block views".
- New: a view looks like the thing it is named after. "Target" is a shield with goals as arrows, "Beads" is a string of glass, amber and pearls, "Drum" is a revolver drum, "In the dark" is a dark corridor with a flashlight, and "Metronome", "Hourglass", "Notepad" and "Scroll" are real objects. Many respond to a tap: a bead lights up, an arrow highlights its goal, the marker in "Redacted" wipes off.
- New: "Hanger" shows drawn clothes in the right colour and cut, and inventory items have their own drawings and labels. Anything the HUD does not recognise stays in a closed garment bag or a box.
- New: in medieval and medieval fantasy stories the modern views of "World" and "Intercepts" are dressed for the era: a puppet booth instead of a TV, pigeon post instead of a pager, a gathering at the post instead of a forum.
- New: the X-ray has a "Larger" button that opens the block across the full width of the screen. Pinch or use the wheel to zoom the picture up to 400% and drag to move it. "Collapse", a tap outside or Escape closes the window. Pinching has not been tested on a real phone yet.
- New: the plus button that saves to the lorebook is on Chekhov's guns in every view, not only in the list.
- Changed: only backgrounds can be see-through and glassy. Text, digits and icons are solid in every view.
- Changed: plates, ribbons and labels take the colours of the theme instead of gold and brown.
- Changed: the family tree opens in full right away instead of being cut off on the right. If its labels get small, the names are listed below it.
- Fixed: pale spots are readable on light themes in all blocks: chats in "Intercepts", names in the relationship window, tags, captions and initials.
- Fixed: if you paint the card white without choosing a text colour, the text turns dark by itself. The text colour you chose now reaches the drawn views too.
- Fixed: on a narrow phone card, views are no longer cut off on the right and labels do not overlap.
- Fixed: names and words on a narrow card no longer break after the first letter, and Fahrenheit temperatures are calculated from the whole number.
- Fixed: views do not break on empty, very long or odd data.

## 23.91.15-species.1 — 2026-12-24

- New: if the phone closed the page while a HUD card was open (usually for lack of memory), the HUD says so after the start and offers “No-effects mode”. Answer “Not now” and it will not ask for a week.
- Changed: on iPhone and iPad, animations that stand still should no longer take up graphics memory. Before, they could make the page reload by itself while you were looking at a card. The look is the same, and a tap continues the motion from the same frame. This has not been tested on a real iPhone yet: if the page still reloads, please write.

## 23.91.14-species.1 — 2026-12-24

- A big check of the whole HUD: long chats, connection failures, phones, pictures, looks, security. Below is what was found and fixed.
- New: if the connection profile chosen for the HUD was deleted, the HUD says so before sending and waits for your decision: use the main connection or open the settings. Before, it silently used the main one. In the lorebook window another profile is chosen right there.
- New: photos in the phone chat and the gallery have “Previous picture” and “Download”. A new picture no longer erases the old one.
- New: a new chat with the same character gets the era and magic of the previous chat, and the HUD says so. The rest of the look is shared: Customization shows whose look it is and lets you make it shared.
- Changed: deleting a chat also deletes its chronicle, unless a copy of the chat, a group or another chat uses it. Before, such records stayed forever.
- Changed: the similar reset buttons in Customization have different names, so it is clear what exactly will be reset.
- Fixed: a long chat can no longer be erased when another extension saves it while it is still loading.
- Fixed: after “Unload the chat”, HUDs are not lost when a character is renamed, in a saved copy of the chat, or when service files are cleaned up.
- Fixed: an interrupted HUD refresh does not overwrite the previous HUD, and a second press on 🔄 cancels the request.
- Fixed: connection errors (key, balance, too many requests, server failure) are explained in plain words in every window.
- Fixed: the page no longer freezes if you leave the chat while a photo is being drawn, and the HUD tells you about the interrupted drawing.
- Fixed: “Remove photo” asks first, “Cancel” in a draft does not lose a finished picture, and an edited photo stays in its own day. Your own photos are stored as files, with no limit on their number.
- Fixed: if a character has no avatar, the generator no longer receives a gray silhouette instead of a face.
- Fixed: long chats do not stutter when colors change, the archive is built several times faster, and “Who with whom” in it counts correctly.
- Fixed: in Customization the background link is saved, “Step back” also undoes “Minimalism” and whole look changes, and labels are readable with a light Tavern theme.
- Fixed: a long name in the header does not overlap the date, the pendant or decorations and is not cut off on phones, and the numbers below it do not run together.
- Fixed: small misses on phones: taps going through a window, a panel closing by itself, swipes from the tabs, the assistant button over a field. The assistant hides when it leads you to a setting.
- Fixed: in “Species biology” descriptions, notes and signs are stored in full, with no limit. If the HUD connection profile was deleted, the window asks before sending instead of silently using the chat model.
- Security: a picture from someone else’s settings file can no longer run code in the Tavern.

## 23.91.13-species.1 — 2026-12-23

- New: “Error report”. If the HUD or the phone fails to build, a notice appears under the message: it shows what broke and lets you copy a report for Telegram or Discord. Your story is not in it: text and names are replaced with “...”, only brackets, quotes and field codes remain. The HUD sends nothing by itself. To open the report later: “🚀 Quick start → 🩺 Something wrong?”.
- New: the last failed model reply (just one) stays in this browser until you press “Delete reply” and survives a reload. The assistant sees where it broke and helps you sort it out.
- New: every request to the model has a “Reply tokens” field — HUD, phone, phone chat, assistant, music, lorebook, photos, holidays, delivery storefront and places. Exactly the number you set is sent. 0 means the same as in the Tavern, and the current value is shown under the field. Before, the HUD silently raised small numbers and cut large ones.
- New: if a reply from the assistant or a phone contact, or a phone refresh, is cut off by the limit, the HUD says so and shows where to raise it.
- New: wishes for holidays, the storefront, place rules and music show how many characters you have written and how many will be sent. The number is changed right there, 0 means no limit. Before, everything after the 300th character was silently dropped. Holiday descriptions have an adjustable length too.
- New: the storefront, place rules and holiday preparation let you set how many recent messages to send (it was always 6), and photo descriptions how many words to ask for (it was always 120).
- New: you decide how many assistant conversations to keep: assistant window → settings → “Memory” → “How many conversations to keep”. Sessions per chat and questions per session are set separately, 0 keeps all. If you set less than you already have, you see how many will be erased. Before, old ones were silently erased after 40 sessions and 400 questions.
- Fixed: chat messages, cards, the persona and lorebooks go to the model in full. Before, long ones were cut in music, holidays, the storefront, places, lorebook entries, phone chat, calls and groups.
- Fixed: titles, names, reasons, notes, addresses and the assistant’s memory are stored in full. Liked and banned tracks, playlists and phone presets no longer disappear when there are many of them.
- Fixed: “thrill” in the diary is now lime and can’t be confused with irritation. Entries with the same mood label always lie on the same sheet, and playfulness, mischief, surprise, vulnerability, loss and betrayal got their own colors.
- Fixed: long words wrap in the new diary views, and an entry’s handwriting no longer blends with the card font when the Tavern theme sets its own font for messages.
- Fixed: on a narrow screen Delivery shows every recipient of an order, and long names no longer stick out over the edge.
- Fixed: newer OpenAI models received the Tavern’s limit along with yours; with Text Completion, a question to the assistant asked while the Tavern was replying went out with the Tavern’s limit.
- Fixed: asking the assistant to “set 12 000 tokens” set 12, and “1e3” in the assistant’s number fields turned into 1.
- Fixed: in the “Remember forever” window the number of messages was hard to read and labels were misaligned; the cap of 50 messages is gone. Several HUD messages stayed Russian in the English interface.
- Fixed: “From lore” sends the whole lorebook to the model (before, only the first 14,000 characters), and “Reply tokens” is exactly your number, 0 means the same as in the Tavern.

## 23.91.12-species.1 — 2026-12-23

- Fixed: in 23.91.11 the HUD could fail to load if the model put a line break right after a quote inside a value. Such a block is read again.
- Fixed: a stray backslash no longer loses the model’s reply in other places too: replies in the phone chat, the delivery storefront, holidays and holiday preparation, lorebook entries, assistant edits, relationship weight and invitations.
- Fixed: a block in single quotes with a backslash in a name (as in O’Neil) is now read as well.

## 23.91.11-species.1 — 2026-12-23

- Fixed: the HUD no longer disappears because of a stray backslash in the model’s reply. Before, a single one broke the whole block with an error such as “Bad escaped character”. Now the block is read on the card, when you refresh the HUD and when you refresh the phone.
- Fixed: if the model puts a backslash before a closing quote, neighboring fields no longer merge into one.

## 23.91.10-species.1 — 2026-12-23

- A big check of Customization: settings no longer stay silent because of the theme, the chosen block view or another setting. Below is what did not work before.
- New: if a block is switched off, a note under its view tells you where to switch it on. Before, you changed the view, nothing happened on the card, and the setting looked broken. For abilities and charms it says that an era with magic is needed.
- Fixed: “Main font” and “Heading font” now reach every block view, era and theme. Before, views with their own font ignored them. Theme fonts without Cyrillic letters are replaced with similar ones that have them. Drawn stamps and seals keep their own font.
- Fixed: text size changes the text in the whole card and the whole phone. Before, the slider moved only a small part of it.
- Fixed: decorations of “Thoughts” and “Lines” — 「」 brackets, the drop cap, the wave, notes, old-screen stripes — show in every view of these blocks and together with each other. The wave no longer runs into the words on the next line.
- Fixed: avatar frames and the pendant also work with the “Banner” header.
- Fixed: blur sliders work on phones and with “No blur” in SillyTavern. Until you move a slider, blur on phones stays off for speed, as before.
- Fixed: choosing an icon drawing switches drawings on instead of emoji by itself, and the icon set choice is now next to it.
- Fixed: “Stickers” show on dark themes, lighter dark headings also work on light themes, themed checkboxes and sliders also work on the default theme, and time-of-day light is visible on a dark chat background.
- Fixed: the 18+ density and the memory accent were saved but colored nothing. The alarm color, once you change it, applies to every view of “Conflict depth”.
- Fixed: the opacity of the top bar works when the bar is pinned, and the scene tint no longer disappears in the evening and at night.
- Fixed: “My look” works with any silhouette, an open entry about the player works in every diary view, and handwriting works in every body diary view.
- Fixed: the number of notification cards and the phone colors change at once. The Customization sample now shows the token chip and the STI test.

## 23.91.9-species.1 — 2026-12-23

- New: you can stop a picture while it is being generated. The “Stop” button takes the place of “Generate” in phone chats, Intercepts, the Gallery, the “+” → “Photo” sheet, “Photo details” and on the assistant’s card. The previous picture stays. If you stop while the prompt is being written, no picture is ordered; if it is already being drawn, the service may have charged you.
- Photos now replace initials everywhere HUD draws a person’s circle: the “Coats of arms”, “Tapestry” and “Matrix” relationship graphs, distances in combat, “Who knows” in pregnancy, the book and the sticker in the diary, dreams, voice messages in “Lines”, the cubes in the nursery, “Daily life” and “Meanwhile”, comments by people you know, the bank header, the recipient in delivery, the “Forward” list, and trust curves in the archive.
- Fixed: an avatar set in the settings did not show on the card until the card was redrawn. Now the photo appears as soon as the name is typed in.
- Fixed: “Glass” in Customization changed almost nothing. Now frosted, clear, tinted, liquid and pearl clearly differ, and they apply to sections, cards, pets, the nursery, intimate sections, “Building up”, the plates above the card, the relationship graph, the route map and the medieval and fantasy sheets. Light themes have their own versions of each glass.
- Fixed: the wallpaper behind the card is blurred again when SillyTavern’s own blur is set to zero.
- Fixed: “Liquid” glass removed the glow of the card and the haze of the theme.
- Fixed: on light themes the “Coats of arms” and “Tapestry” graphs had a gray sheet with nearly invisible names.
- Fixed: if an avatar file is gone, you see the initials or the card photo again instead of an empty circle. An apostrophe in the file name no longer breaks the avatar.
- Fixed: if the same photo is repeated in the next turn, the progress is shown on all of its tiles. Before, “Generate” on the second one silently did nothing.
- Fixed: a tile no longer stays “busy” if the card was unloaded while the photo was being drawn: the finished picture appears right away.
- Fixed: “Cancel” in the prompt check window is no longer shown as a red error.

## 23.91.8-species.1 — 2026-12-23

- Panels on the World tab are now see-through, like on the other tabs. Before, with the Moon glass, Glass and Evidence section styles the World sections could stay solid.
- The sheets inside the views let the background through as well: the front page, TV, radio, pager, tear-off notes, classifieds, poster column, forecast sky, the council and the greenhouse for factions, the cameras and the novel in Meanwhile, and the notice board in the medieval era. How solid they are follows the panel opacity slider.
- The main news on dark themes is no longer brown: the front page and the radio are now night blue with a hint of the theme accent.
- Small and coloured labels on see-through World panels are lighter.
- Fixed: in the medieval era Meanwhile opened empty — its text stayed invisible in every view.

## 23.91.7-species.1 — 2026-12-22

- New: photos can now be generated in Intercepts too — in all four views (Phone, Terminal, Transcript, Reels) and in your own chat if it is stored there. Before, the button was only in phone chats and in the Gallery. “Photo details”, “⋯” and the assistant work the same way, and the picture stays when you switch the view or edit the message.
- New: videos in chats have the button as well. One frame is drawn, and the play sign and the length stay on top of it.
- The “Generate” button now also appears where it was missing: on photos with a caption but no description, in deleted messages and in drafts.
- The assistant sees photos from intercepts and video frames and knows that the chat belongs to other people.
- Fixed: on a narrow card the word on the “Generate” button could be cut off.
- Fixed: a photo in a deleted message had no time when opened.
- Fixed: after you deleted the last reply, the previous HUD card stayed dimmed until you clicked it. Now it becomes the current one right away.

## 23.91.6-species.1 — 2026-12-21

- Fixed: the dream of a baby, a pet or your own character is no longer recorded in Daily life for the only adult who slept that night. Such a dream now has its own line below the nights.
- Fixed: Daily life and the Dreams tab now decide whose dream it is in the same way. First they look at who is dreaming, and only then at who is named first in the dream. Russian names in other cases are recognised too.
- Fixed: when a card has a series title in capitals before the name, the Dreams tab could sign the dream with another person’s name.
- Fixed: when one turn had two dreams, Daily life showed only the last one. Now it shows both.

## 23.91.5-species.1 — 2026-12-20

- Fixed: what you erased in HUD no longer comes back after “Regenerate” or a swipe. The edit used to stand only in the last reply, while the earlier ones kept the old text, and the model brought it back. Now the same edit also goes into the earlier replies that have this text: health, clothing, appearance, illnesses, body marks, relationships, belongings and other fields of a person.
- New: the “Fix it in earlier replies too” switch in the ✎ window and on the assistant’s card. It shows how many replies have the same text. When you erase, it is on by itself; when you change the text, it is off, but you can turn it on. “Undo” and “Roll back” bring the earlier replies back too. One edit fixes up to 30 earlier replies.
- The assistant cleans up fully: ask it to remove something, and it offers an edit for every place where it is written, not just one.
- Fixed: the model and the assistant could read the time on a body mark (“5d”) as “5 days ago”. Now they are told plainly that it is how long the mark takes to heal.
- Fixed: the ✎ window was hard to read with a dark SillyTavern theme and a light HUD theme, or the other way round. Its background now follows the colour of the text.

## 23.91.4-species.1 — 2026-12-20

- New: the assistant edits chat messages. Just ask: replace a word, rewrite a reply, add to it, cut a paragraph, change a name in the whole chat, insert a line, hide messages from the model or delete them. First it shows a “was → now” card with the buttons “Edit”, “Show in the chat” and “No thanks”; nothing in the chat changes without you. The HUD inside a message, the summaries, the model’s reasoning and pictures stay in place, and so do the dialogue colours and italics around the edit.
- Any such edit can be rolled back, on the card or in “Changes”. Deleted messages come back together with what HUD remembered from them: trust, rumours, dates. The “Edit chat messages” right is in the assistant window, ⚙ → “Rights”: ask, allow or never. Deleting always waits for your tap.
- Faster: “Accept all” and “Roll back” in the assistant. The chat used to be saved and redrawn after every edit, now once for all of them. In a chat with 526 messages four HUD edits took 9 seconds, now 1–2.
- Faster: the page with HUD in long chats. Two style rules, for “Maps” in the phone and for “Day” in “Daily life”, made the browser check the whole page again on every change. Everything looks the same.
- Fixed: in a big chat a HUD edit could stay unsaved if SillyTavern was already writing the chat at that second. The edit was on the screen but disappeared after a reload. Now HUD waits for that write to finish and saves right after it.

## 23.91.3-species.1 — 2026-12-19

- New: the assistant helps with pictures. It sees the photos in the phone, in the Gallery and in messages, and what is filled in in “Photo details”, and suggests the people in the shot, looks, clothes, surroundings, wishes or a ready prompt. The suggestion comes as a card with the buttons “Fill in”, “Edit”, “Generate” and “Roll back”. You can show it a finished picture and ask for a fix. Open it with “Ask the assistant” in “Photo details” and in the prompt review window, or with the “Images” mode.
- New: the assistant opens on top of HUD windows — photo details, prompt review, the pencil editor, holidays, places, the guide. You no longer have to close the window. On a computer the window moves aside and stays next to it; on a phone the one you opened last is on top. “❓ Ask about this” no longer closes the editor either.
- New: a photo shows the people named in its description, not the owner of the phone. You can pick up to six. Looks, clothes and surroundings come from the turn when the photo was taken, even if the story has long moved on.
- The connection profile, token limit and context for the prompt are now in “Photo details” instead of the HUD settings.
- New: a backup copy of everything HUD keeps in the chat: the look and wallpapers of the phones, pencil edits, trust, family, pets, holidays, notes. If the chat file gets overwritten, HUD brings the records back when you open the chat and shows a notification. What you removed yourself does not come back. The copy is made the first time you open a chat with the new version; it cannot bring back anything lost earlier.
- New: earlier HUD settings can be restored by date. A snapshot is taken once a day and before every load of other settings, and the last seven are kept. Where: “Save and move” → “Settings to a file” → “↺ Restore earlier…”.
- Fixed: when HUD is written by a separate request or by a button, stars ✨, corrections ⚖, replies to invitations, forgiving a scar and the misunderstanding buttons never reached the model, and the “will go to the model” note stayed forever. Now they get there. The same in the KoboldCpp cache mode, where messages and orders were lost too.
- Fixed: a request to the model was lost if the reply failed or you stopped it and then wrote one more message, if the last reply was hidden (/hide), and after “Regenerate” in a group chat. After “Regenerate” in a regular chat it could be sent twice.
- Fixed: a reply written anew in place of an old one sometimes kept an incomplete HUD or had none at all.
- Fixed: if HUD is written once every few replies, “already talked” and “let them talk” wait for a reply with HUD instead of disappearing.
- Fixed: paying a bill in “Home” did not reach the model when “On the way”, “Food” and “Shop” were turned off.
- Fixed: “Load from file” lost some sliders — blur, avatar size, glow.
- Fixed: a long chat sometimes opened at the very beginning after a page load; the Escape key stopped working after switching chats with the editor open; the assistant’s fields were dark grey in light themes.

## 23.91.2-species.1 — 2026-12-19

- New: a backup copy of your conversations with the assistant. They are stored in the chat file and could be lost completely: after OVERWRITE in the “Chat integrity check failed” window, or when a tab left open for a long time saved the chat. Now every chat has a separate copy in SillyTavern’s files. If sessions are missing from the chat, HUD brings them back when you open the chat or the assistant window, and shows a notification.
- The copy is made when you open a chat with the new version. It cannot bring back conversations lost before the update. There is nothing to set up.
- Sessions and questions you deleted do not come back from the copy. If you rename a chat or a character, the copy moves along with the chat, and if you delete the chat, the copy is deleted too.

## 23.91.1-species.1 — 2026-12-19

- New: the “🧵 Bring back memory from past turns” button. HUD looks through the whole chat, hidden and offloaded turns included, and finds secrets, important facts and open promises that are missing from the latest HUD. You tick what to bring back. No model request is needed, and you can undo it. The button is in the Memory tab of the latest reply and in the settings, next to offloading the chat.
- New: in that window unrevealed secrets stay blurred until you choose to show them.
- New: if memory disappeared completely from the latest reply but recent turns had it, the Memory tab stays in place and offers to bring it back.
- Fixed: when all past turns were hidden (/hide), the model did not get the previous HUD and started memory from scratch. Now it gets the latest HUD both for a reply and when the block is regenerated.
- Fixed: when the list of secrets was full, the oldest one was dropped even if it was still unrevealed. Now revealed ones go first, and up to 40 unrevealed ones are kept.
- Fixed: in the pregnancy block of the English interface, the parents’ traits found by HUD were shown in Russian inside the input fields. They are now in English, and HUD understands “fair hair” and “dark hair” when you type them.

## 23.91.0-species.1 — 2026-12-19

- New: photos in phone chats and in the Gallery are drawn without the Phone-ST fork. An installed image extension, SillyTavern’s own generator or the fork will do. Choose in the settings: “🎨 Photo generation” → “Draw photos with”; the extensions HUD has found are listed there too.
- New: an empty photo has the “Generate” and “Photo details” buttons, and the details open in a separate window. On a finished picture the buttons are hidden under “⋯” and do not cover it.
- New: “Who writes the prompt” in the same settings. You can choose the connection profile, the number of tokens and what the model sees: the character card, your persona, lorebooks. If the name of the image model is known, the prompt adapts to it: tags for NovelAI.
- New: “Dress as in the card” — in a new photo the character wears the same clothes as in the HUD. If there are no people in the shot, names and looks are not sent.
- New: finished photos stay in the Gallery of the phone’s owner, with a note on who sent them. Remove a picture or bring it back with “⋯”.
- New: baby milestones happen in the story. HUD tells the model that the time has come (first tooth, first word, first steps), and the model picks the moment. The Nursery has a new “From the story” block: the real date and how it happened. Before, milestones were only counted from the age, and the model did not know about them.
- New: the narrator knows what the baby can already do and what it cannot do yet. After a big time skip it gets one line on what the baby learned off-screen.
- New: “Baby” in living details: hunger, sleep, teething, colic, diaper, a new skill, the parents’ lack of sleep. Not in fights or intimate scenes. Turn it off in “Living details” → “🍼 Baby in living details”.
- New: the pencil edits almost everything, including Home, On the way, the Wallet, the Nursery and milestones. Where there is nothing to edit (music, album pictures, norms for the age, catalogues), HUD explains why.
- New: if the model repeated the same transaction or milestone in nearby replies, an edit fixes all the repeats. Deleting warns you that the entry will go from there too.
- Fixed: a photo no longer disappears when you edit its description with the pencil, in SillyTavern itself or with another extension. The new description is used when you tap “Generate again”.
- Fixed: the pencil could open the wrong entry when several were identical, or fail to find an order after messages above it were deleted.
- Fixed: in the English interface milestone ages are given in years, not with the letter “g”.

## 23.90.100-species.1 — 2026-12-18

- New: “Order note” as a separate card in the On the way app. If the model wrote what to pass on to the courier, the driver or the service (“staff entrance, leave with security”), you see it in the order, and the order has a “note” label in the list. For a surprise order only the person who ordered it sees the note.
- New: “Order items” as a separate card. Every item has its own line with a picture and quantity, and a long list folds.
- New: the sheet of an order, a ride or a call can be pulled up. It covers the map and shows everything at once. To go back, pull it down or tap “To the map”. Handy on a narrow phone screen.
- New: a “Note for the courier” field in the courier form. What you write there goes both into the order and into the note for the model.
- Fixed: a rate like 0.014 per gallon was read as 14, so the water bill in Home grew to tens of thousands. Small rates are no longer rounded to cents on screen.
- Fixed: a purchase made today with a time (“19:45”) was listed under “Yesterday” in the Wallet.
- Fixed: after a reply was edited or swiped, On the way could keep showing the old order if the new text had the same length.
- Fixed: a second order to the same address and two similar orders in one reply merged into one. And an order that the model copies from reply to reply no longer turns into a new one.
- Fixed: a long list of order items was cut off, and commas inside brackets split the names.
- Fixed: if an address goes from the country down to the house (“USA, state, city, street, house”), the order was on its way “to the country”. Now the street and the house are shown.

## 23.90.99-species.1 — 2026-12-18

- Fixed: in 23.90.98, with some Tavern themes, notification icons were tiled across the whole background and made the text hard to read.

## 23.90.98-species.1 — 2026-12-18

- Fixed: HUD cards got squeezed across the whole chat — no paddings, tabs stuck together — when the model put an HTML panel into a reply and the panel's styles zeroed every padding. Such styles now affect only the message text and the panel itself. This works together with the “🛡️ The Tavern theme doesn't repaint the HUD” setting, which is on by default.

## 23.90.97-species.1 — 2026-12-18

- New: “🎛 Sections when needed”. The detailed rules for pregnancy, pets, arguments, the horoscope, the home, income and the cycle go to the model in full only when they are needed: when they are in the last HUD, on the card or in the latest messages. In other turns a short line or nothing replaces them, so the request gets shorter. The blocks on the card stay. It is on from the start and can be turned off in “Cheaper and faster”.
- The model rewrites less: if only one part of a field has changed, it marks the rest briefly and HUD puts the earlier text back by itself. Promises and guns are closed with a short mark, and wallet income and bills are written once.
- The short instruction is now even shorter.
- “Who's off-scene — briefly” now also works with only two or three characters and in a separate HUD build. If a person is called by a pet name (“Катя” for “Екатерина”), HUD understands it and counts them as in the scene.
- Shared memories: the model sees the last three, while the card keeps and shows more, up to eight. The edit window opens everything on the card, and what you delete is removed from earlier replies too.
- “💾 Cheaper with caching providers” is reworked: the constant part of the instruction stands at the very start of the request and stays the same from turn to turn, while everything that changes goes to the end. The setting is experimental and off. It helps when replies follow one another.
- Fixed: “Who's off-scene — briefly” hardly ever worked: HUD also looked for names in the previous HUD block, where everyone is named.
- Fixed: HUD sometimes took a short record of a person outside the scene for an incomplete one and sent an extra request to rebuild the block.
- Fixed: the rules for the model contradicted each other: “never skip a field” and “do not write the income again”.
- In this branch the pregnancy section also turns on when the scene speaks of a clutch, eggs, pups or cubs, not only of a child.

## 23.90.96-species.1 — 2026-12-18

- Settings no longer open all at once. Open a group and you see the main things, while the rest sits in folded sections: unfold the one you need. For example, Phone has separate sections for someone else’s phone, avatars in chats, home debts and Phone-ST. All long groups work this way.
- A folded section shows its current state on the right: “on”, “off” or the chosen option, such as “What world · Modern”. No need to unfold it just to check.
- Quick start is half as long: the world, the choice of model and “Something wrong?” are folded into their own sections, and the four questions stay in view.
- Settings search unfolds the section where it found a match and puts everything back afterwards. Searching for a section name (“holidays”) shows everything inside it.
- Fixed: search found the custom frequency fields in the living details but left them inside a closed fold.
- Fixed: jumping from search to “Load a translation” in the basic view showed nothing.
- Fixed: the “Connection” lists and icon-only buttons had no name for the assistant, so it could not refer to them.

## 23.90.95-species.1 — 2026-12-18

- New: cut-offs for debts in Home. If nobody in the story pays for internet, power, gas or hot water, a warning with a date comes first, then the service is cut off, and it comes back the same day the whole debt is paid. Before, an overdue bill led to nothing.
- Home now has a breaker panel: you can see what works, what is about to be cut off and what is already gone, how much is owed and to whom. The debt is paid right there with the Pay button, and the money leaves the wallet. A line in the notification shade reminds you about a cut-off too. With the Phone-ST bank, bills are paid there.
- The model knows what is missing at home and does not switch the lights back on by itself. A living detail shows how the character reacts, in their own character: once right after the cut-off, then only now and then. You can turn it off in the living details, item “Home: cut off for debts”.
- Setting: Phone → “Cut-offs for debts in Home”. There are two tempos: “As in real life” (internet 30 days after the due date, the rest after 60, the default) and “Faster” (7 and 14 days) for stories where time moves slowly. In chats already under way, debts are counted from this update on.
- Fixed: unpaid bills vanished from Home on the first day of a new month. Now they add up as debt.
- Fixed: purchases with a similar word (a shop, a transfer, petrol) closed the gas, water and power bills. HUD now recognises a payment by the company, the service and the amount.
- Fixed: the wallet read amounts such as “1,250.00” and “12.500” as 1.25 and 12.5.
- Fixed: a service the model wrote down twice doubled the bill, and an office with a similar address counted as home.
- Fixed: the chat jumped when HUD redrew its cards, and an empty gap could stay under a card.
- Home is worked out faster in long chats.

## 23.90.94-species.1 — 2026-12-18

- Home in chats started before it: the model wrote the home down only "when the home matters", so in a long older chat it could never do it and the app stayed empty. Now, when a phone has no home on file yet, HUD asks the model once to write it from what the story already shows. A swipe of that reply sends the request again; in worlds without utility bills the model just skips it.

## 23.90.93-species.1 — 2026-12-18

- Fixed: the World holidays window, holiday Preparation, the holiday window from the calendar, Local rules and power, and Build storefront and Build catalog in Food and Shop cut lorebooks at 40 thousand characters. A big first book took the whole limit, and the second selected book never reached the model. Now every enabled entry of the selected books goes whole, with no limit. Big books make the request longer: if the model complains about the length, untick the extra books in the window.
- Fixed: Music took no more than 5000 characters from lorebooks, and if the first entry was longer, no lorebook went at all. Now every enabled entry goes whole.
- Fixed: disabled entries of a book built into a character card got into the character descriptions HUD takes from cards and lorebooks (looks, phone contacts). Now disabled entries stay out.
- Fixed: the taxi map in On the way showed Russian street names (Nevsky Ave) even when the scene was in another country. Now it shows ordinary street names of an English-speaking city, in the interface language.

## 23.90.92-species.1 — 2026-12-18

- The character's phone now always has On the way, Food, Shop and Home, like Health. Until the model writes anything there, they are empty: "Nothing on the way right now", "No food orders yet", "No purchases yet", "No home on file yet". Before, the character had none of these apps until the model wrote an order or a home for them.
- Food and Shop in the character's phone show only the character's own orders: no storefront, cart or order buttons. An order can be opened and viewed, and the back arrow returns to the same app.
- Fixed: since 23.90.62 the World holidays window, holiday Preparation, the holiday window from the calendar, Local rules and power, Build storefront and Build catalog in Food and Shop, and Music sent the model "[object Object]" instead of lorebook entries, so the model never saw the lorebook. Now the entry text is sent. The Assistant, HUD regeneration, phone replies and Canon were not affected.
- Fixed: in Shop, the pickup point and parcel locker labels were in English in the Russian interface when the scene is outside Russia. The same went for nearby shop items ("Medicine", "Bouquet", "Groceries").

## 23.90.91-species.1 — 2026-12-17

- HUD can now fully replace the Phone-ST (Ness Fork) phone, while the fork stays on and works as the engine: it writes messages, runs the bank and prompts the model. Its chats, notifications, "typing…" and bank show in your character's phone in HUD, and the fork's own phone and its button are hidden. Messages from the HUD input go through the fork, and the fork replies. A chat opened in HUD is read in the fork too. Tapping a notification opens that chat. The setting is "📲 Phone-ST phone — in HUD only" in the phone settings. It shows only when Phone-ST with the engine is installed, and HUD turns it on by itself the first time it finds the fork. If you turn it off, it stays off. Needs a fresh Phone-ST Ness Fork (from 17.12).
- The HUD phone home screen has a "Phone-ST" folder with the fork's apps that HUD does not have: Twitter, Instagram, Channels, Discord, Twitch, Tinder, OnlyFans, Atelier, Casino, Browser, Events, App Store. An app opens in a window right inside the HUD phone, and Phone-ST runs everything inside it. The window uses the colours of your phone theme, light or dark, and repaints when the theme changes. There is one back arrow, and it leads to the folder. The App Store in the window does not offer apps that already have a HUD counterpart. Installing or removing an app there updates the folder at once. The window survives new messages and card redraws: the app stays on the same screen and a casino bet is not lost. On a narrow phone the fork's screen is scaled down whole, nothing is cut off. Tiles open from the keyboard too.
- When the phone shows your character ("Whose phone" setting), its tab reads "📱 Phone · <name>", like the second phone in "both" mode.
- Your character gets a job line: when HUD has their phone with a wallet, the model keeps their job and means just like a character's. Wallet income follows the job: a new job, a firing or a quit changes both on the same turn. When Phone-ST keeps the wallet, the card level in its bank comes from those means (before, the card was always "average").
- Home puts each month's bills into the Phone-ST bank when it keeps the wallet: one-time payments with a utilities icon appear under Payments ("Provider · MM.YYYY"), with the exact amount and due date. Pay one there with "Pay" and the Home envelope turns "Paid". If a tariff changes, an unpaid bill updates its amount. A bill you deleted does not come back, and Home never touches your own payments. If the bank currency differs from the bills, no bills are sent and Home suggests changing the bank currency.
- Fixed: with "All player fields, like characters" on, your character's means did not reach the model, only the job.
- Fixed: in Home, paying last month's debt also closed this month's bill. A provider with a short name (e.g. "МТС") is now matched in a payment by the exact bill title.

## 23.90.90-species.1 — 2026-12-17

- New phone app, Home: the place someone lives in, its meters and utility bills. The model writes the home down once: who lives there, the floor area, which services and at what rates. HUD works out the rest: usage from the weather, nights at home and away, showers, cooking and laundry, then the amounts, due dates, overdue bills and the yearly settlement. Payments come from the Wallet. It handles different countries: kWh, therms, Gcal, gallons and cubic metres, dollars, euros, roubles; a bill split with a flatmate, heating included in the rent, a monthly advance with a settlement. Medieval and fantasy stories are not asked for utilities. Home has its own icon in all 27 icon sets. Turn it on in the phone settings, in the app list: "🏠 Home".
- Home reminds the model with a note on the turn: the home is already on file (no need to repeat it), which bills are overdue and whether a settlement has come. When Phone-ST keeps the wallet, the model does not write payments itself: the character pays in the phone's bank app.
- With the Russian interface, everything HUD sends to the model is now in English. Russian bits used to slip into the prompt: the labels of the HUD summary ("место", "состояние"), trust stage names, the new wallpaper note, wallet job and bill examples, the music label example and others. The model still writes HUD values in the story's language. [HUD_SUMMARY] summaries are untouched.
- The notification shade has a close button: an up arrow on the right of its header, next to the gear. The shade covers the button that opened it, so before you could only close it with the grip at the bottom, a swipe or the Esc key.
- Fixed: after time skips (say 2024 → 2028 → 2030) the Wallet looked as if everything happened in one year, because history days had no year. Days outside the scene's current year now show it ("4 February 2028"). On the balance chart a dashed line with the year marks where the year changes. After a time skip the spending donut said "more than in September" while it compared with February 2028; it now names the real month and year.
- Fixed: On the way, Food and Shop stayed dark on the light theme. Screens, cards, the map, the receipt and the badges over the map are light now, and light brand colours in text are darker so they stay readable. The courier call, the departure board and the parcel locker screen stay dark, as in real life.
- Fixed: on a narrow phone screen the "+65,200 since 1 October" badge on the Wallet balance was cut off; it now wraps to the next line.

## 23.90.89-species.1 — 2026-12-17

- Each phone now keeps its own icon set. "App icons" used to be shared: if you picked, say, Vamp on the character's phone, the same set also went onto your phone, and the two could not look different. Now press "This one only" in the phone settings and pick a set: it stays on that phone in this chat, and the other phone keeps its own. "For everyone" brings back the shared set. The previews in the settings show that phone's own set.

## 23.90.88-species.1 — 2026-12-17

- The floating phone (the "Phone" button over the chat) fits the window height right away. The unlocked phone used to be two frame widths taller than the locked one: after unlocking it grew past the window edge, and the window had to be scrolled a little.
- The baby name strip in the Nursery is no longer a solid bar: at rest it is see-through, like the HUD tabs on top. When a long baby card scrolls under the names, the strip turns to frosted glass so text does not show through. If blur is off in SillyTavern, it goes solid at that moment.
- Fixed: an icon set picked in the phone settings ("Icons") did not show up in the previews if it had not been opened before, so you had to leave the settings and come back. Now it appears in the previews by itself as soon as it loads.
- Fixed: tapping a preview in the phone settings closed the settings and went to the home screen.

## 23.90.87-species.1 — 2026-12-17

- Three new phone apps: "On the way", "Food" and "Shop". "On the way" covers taxis, couriers, parcels and emergency services (police, ambulance, fire brigade, tow truck). "Food" lists places nearby with menus, a cart and your own dishes. "Shop" has a catalogue, picks for the scene, favourites, sizes and colours, delivery to a pickup point, a parcel locker or by courier, and gift wrapping. Each one is switched on separately in the phone and HUD settings.
- HUD works out time and price itself: pickup and travel depend on the hour (rush hour, night), the weather (rain, snow, ice) and holidays; the price is in the wallet's currency. "From" is the current place, "To" offers the places of the people in the scene and places visited often; you can always type your own.
- The payment shows up in the "Wallet" at once (a transaction and the new balance). The model learns about the order from a note and writes it down itself next turn. A parcel waits 7 days, with a reminder in the "Calendar" and on the lock screen.
- The model can order too: a taxi, a courier, a parcel or an emergency call, with the new `or` code in the phone. "On the way" then shows up in the character's phone as well. A surprise from a character: they see the full card, you only see "A courier is on the way", and the gift opens with a tap. A false call to a service ends with a fine notice. Every turn the model sees what is on the way and when it arrives, and no longer rewrites old orders.
- "Build storefront" / "Build catalog": the model invents places with menus or shops with goods to fit the place, time, weather, holiday and world. You choose what it sees (lorebook, persona, card, messages), the profile and the reply length; the wait can be stopped.
- A notification shade like on a real phone. The notification stack above the apps is gone: pull the status bar down or tap it. The shade has the clock and date, Wi-Fi / Silent / Airplane tiles, a brightness slider and notifications by group, "Messages" and "On the way"; long groups fold into "N more". Tapping a message opens the chat, tapping an order opens that order. Close it with a swipe up, the handle at the bottom or Escape. Unread icons show in the status bar. The shade follows its own phone's theme: light on a light phone, dark on a dark one. The keypad phone stays as before.
- Icons for "On the way", "Food" and "Shop" are drawn for all 27 theme sets: pirates get a ship, a ham and a barrel, the witch a broom, a cauldron and a herb basket, Web 1.0 a pixel car, fries and a cart. They take the theme's colours like the rest.
- The "Wallet" is now a bank app. A card by the owner's means (you can set your own picture), the balance with a chart and "N days to payday". Screens: "Payments" (the month's feed with pay days; rows open with dates and statuses), "Spending" (a ring by category, swipe through months) and "Income" (rings by source, bonuses and holiday pay apart, payslips). Overdue notices.
- The model knows it is the owner's bank: salaries and bills arrive as transactions on their day, and HUD reminds it of missed ones. Fired or no income any more — the plan is cleared; a bonus, holiday pay or a gift is one-off money, not a salary. The character card gets a "Work · Means" row.
- Phone-ST Ness Fork link: the bank takes mandatory payments and loans from the phone (shown in "Payments", overdue as in the phone), and phone transactions land on their days. A payment, purchase or read message in the phone reaches HUD within a couple of seconds instead of with the next message. In chats a message from an earlier day is labelled with its date, and group events no longer look like messages. HUD recognises an old phone patch and suggests updating it.
- Fixed: amounts like "21,000", "$1,200" and "-$50" are read correctly; in "Daily life" "-$50" used to count as income. The balance-vs-transactions check in "Daily life" is stricter.
- Fixed: the Phone-ST patch no longer breaks with "corrupt patch" when HUD was downloaded with git on Windows.

## 23.90.86-species.1 — 2026-12-17

- The "Banner" and "Business card" headers are no longer blurry. HUD used to stretch the small 96×144 avatar copy that SillyTavern makes for its lists across the whole strip, and the picture went soft. Now the character and player banners, the business card strip and its portrait come from the original image. Small round avatars stay as they were.
- Sharp but light. A card original is usually about 2 MB and 1200×1600, while the strip is only as wide as the card. HUD loads the original once, scales it down to the card width with the screen density in mind and shows that copy: it looks just as sharp, weighs tens of kilobytes and takes several times less memory, which shows on phones. The copy is made only once the picture appears on screen, so collapsed cards and closed tabs load nothing extra.
- Works with the AvatarDeblur extension and similar ones that swap avatar thumbnails for originals. HUD used to put the thumbnail back after every such swap, so pictures loaded twice and round avatars could flicker. Now HUD knows the thumbnail and the original are the same picture.
- Fixed: with SillyTavern's transparent wallpaper (the "no wallpaper" option) the business card strip stayed empty. Now the avatar fills the strip, as intended when there is no wallpaper.

## 23.90.85-species.1 — 2026-12-17

- Fixed: the "Did anyone notice?" roll missed the chance when the model wrote it in brackets together with words, like "(100% noticed by Gleb)". The roll then fell back to 35% and often said "didn't notice". Now the chance is found.
- Fixed: 100% and 0% written outright in "Social exposure" now mean exactly "noticed" and "didn't notice". They used to be cut to 95% and 5%, so even "100%" now and then missed.

## 23.90.84-species.1 — 2026-12-16

- Turn summary [HUD_SUMMARY]: everything below the "Event" now looks like the top of the card. Each section (clothing, new, thoughts, secrets, age and everything picked in the summary contents) sits on its own plate with a round icon that fits it: a head for thoughts, a hanger for clothing, a lock for secrets. The section title is in the accent colour like the "Event", and people get a line on the left like in "Who is where". Short values (age, mood, contacts) stand as chips in a row, and times in the day log as small chips. The icon sways on hover or tap.
- Long lines in a section stay on one line and fade at the edge. Tapping the section smoothly opens the whole text and closes it again. The "expand" arrow shows up only when a line really doesn't fit, narrow phone screens included.
- Model codes in the summary show as words: "eng: 35 · phs: ovulation" → "Energy 35 · Phase [ovulation]". Statuses get a small chip, and household, weather forecast, events, city services and horoscope use plain words. This is only the look: the summary line itself and what goes to the model don't change.
- Fixed: with "No omniscience" on, items marked "(backstage: only they know)" or "(the scene doesn't know)" were not recognised and fell apart into "Who is where". These are thoughts, key thoughts, subtext, expectation and reality, diaries, dreams, "Meanwhile" and "Who knows what off-screen". Each now has its own section.
- Fixed: a rate like "97,2 ₽" in the summary was split into "97" and "2 ₽".

## 23.90.83-species.1 — 2026-12-16

- "Offload chat" now also moves the previous HUD versions behind the "↶" button of old turns into files. Each version used to stay in the chat as a whole HUD, in two copies at that, and in a long chat that was a quarter of the file. On a 494-message test chat the file after offloading weighs 46 MB instead of 60 (75 before offloading). Versions are not lost: "bring back the full HUD" on a turn summary brings them back too, "Return HUD to chat" brings everything back at once, and "↶" fetches a version from the file by itself.
- "Offload chat" is faster: block files are written at once instead of one by one, and the chronicle is gathered without idle pauses before offloading. After offloading and after "Return HUD to chat" the chat is no longer reloaded as a whole: only the changed messages are redrawn and the feed stays in place. On the same chat this takes about 4.5 seconds instead of 7.

## 23.90.82-species.1 — 2026-12-16

- New block in Memory: "🧱 Misunderstandings". One event that two people understood differently, and a wall of silence between them. The plate shows both people, the event and the stage: Building up → Strained → On the edge → Blew up → Ready to talk → Cleared up. Tap the plate to open both versions: who is right, who is wrong, what each feels and why they keep quiet. The truth hides under "Peek", and the bottom line says who knows both sides. The wall animates only on hover or tap.
- Buttons on the latest card: "Let them talk" (the model brings them together in the next reply) and "Already talked" (the wall falls, the stage becomes Cleared up, and "Bring back" undoes it). The buttons work in the "HUD on the side" panel too.
- Who decides when they make up: Settings → "🧩 What the HUD will show" → "🧠 Memory and plot" → "🧱 Misunderstandings" and "🗝 Who decides when it clears up: the model on its own / only together with me". In the second mode the model takes the quarrel up to "Ready to talk" and waits for the "Allow it to clear up" button. In the Regular and Full HUD the block is on by default.
- Editing a misunderstanding with ✎ opens its own window without codes: the stage and "is right" are picked from pills, and people can be added and removed.
- A "?" next to the Misunderstandings row and a Guide section.
- The numbered bead tiles for "1) …; 2) …" options are gone from card fields (role, goals, flags, status and others): these fields look as they did before 23.90.81 again, following their own rules and chosen views. Numbered options stay in "Where it may lead" in the plot twist.
- Goals: when three goal tiles sit in one row of a wide strip, the third one is no longer clipped at the edge.

## 23.90.81-species.1 — 2026-12-16

- Numbered options “1) …; 2) …” in any card field (goals, role and others) now show as separate tiles with a numbered bead instead of one line with “1)” in the text. Works without “;” between items too (“1) … 2) …”). On hover or tap the bead lights up and a thread runs down from it.
- Nursery: the children’s name tabs now stay pinned at the top while you scroll, like the regular card tabs, in a single row (swipe sideways if they don’t fit). Switching to another child while scrolled down opens that child’s card from the top.
- Plot twist: “Where it may lead” splits into options again when the model wraps the whole list in quotes: «1) …; 2) …; 3) …». Such a list used to show as one paragraph.
- The body map no longer draws a ponytail on shapeshifter characters: “the base of his tail” or “the vertebrae of his tail” in the Body field is an animal tail, not hair. A ponytail is still recognised from hair wording (“hair pulled into a ponytail”, “high ponytail”).

## 23.90.80-species.1 — 2026-12-16

- The Assistant lists opened turns in chat order: “Shown for this question: #0, #1, #2…” instead of the old jumble (#0, #2, #4, #1, #3). The “Whole replies” button lists them in order too, without repeats.

## 23.90.79-species.1 — 2026-12-16

- The Assistant no longer sees old turns in fragments. “Whole answers” opens every turn it found (up to the last 10) together with the player's message before each one, not just the first. When a turn is shown as an excerpt, the Assistant knows it and asks to open it whole instead of guessing. When asked to look through the messages, or told it made something up, it asks to open the turns first.
- Fewer freezes in long chats. The HUD card is no longer rebuilt for no reason when other extensions change something in a message. Hints, disputes and theme colours are not redrawn when nothing changed. Trust no longer saves the chat on every redraw.
- Key thoughts no longer arrive as bare emoji. The prompt now asks for an emoji plus a few words in every key thought and baby impression. If the model still writes emoji only, the HUD treats the field as missing: it regenerates the HUD or warns (per the completeness check setting) and reminds the model on the next turn. Empty rows with a lone emoji are no longer drawn.
- Family tree: a deleted relationship no longer comes back from an old card snapshot, “Create tree” no longer wipes earlier edits, pet forms of a name are recognised as the same person, and a manually added person can be removed. Tapping a person outside edit mode only highlights them.
- Twins: a confirmed birth date repeated on another day no longer creates a second birth. If the age could not be corrected, the HUD says so.
- Avatars: the old shared portraits show for every bot again and are copied into the bot's set on the first edit. The pencil changes a portrait only for an exact name match. Renaming a character moves its set along. The settings file carries the pictures again. Clear messages when a site blocks downloading a picture or the clipboard can't be read.
- A theme file applies only to the chat where it was opened and no longer overwrites your “★ Own” theme. Numbers from the file stay within the sliders' limits; files over 5 MB are not read.
- Phone-ST photos: redrawing the card no longer cancels a generation that is already paid for, and a second run during generation is blocked. Without the HUD patch for Phone-ST, the message appears before the request, not after. Gallery photos are stored as files, not inside the chat. The patch is updated (version +hud.english.2).
- Model requests: a cut-off [HUD_SUMMARY] no longer removes chat history, “HUD every N turns” with “Together with the reply” no longer breaks the cache, and regenerating through a profile compresses old HUDs into summaries again. If the HUD profile was deleted, the request goes through the regular connection with a warning. In English chats the story model gets the HUD context in English.
- Small fixes: jumping to a message from the Assistant's answer checks that the message exists; code in answers no longer runs together or hangs the page; lorebook “Fine settings” show the chance the way SillyTavern does; in no-effects mode the track progress bar moves again, and “device can't keep up” turns the mode on for 3 days; the “What HUD details the story model receives” section is translated into English.

## 23.90.78-species.1 — 2026-12-15

- In Memory → Family, tap ✎ or select a person in the expanded tree to add a relative, correct a relationship or remove it. Edits stay in this chat. Deleted relationships stay removed until you add them back manually.

## 23.90.77-species.1 — 2026-12-15

- Fixed repeated age questions for twins in the nursery. After you accept the model’s date, checking older messages no longer changes the shared birthday or duplicates the birth record. A new discrepancy for one child still gets its own question.

## 23.90.76-species.1 — 2026-12-15

- The nursery header now grows with its text. The question mark stays beside multiline names, age comparisons and buttons line up, and photo captions get more room at larger font sizes.
- Character and player phones now arrange apps into pages when unlocked, on returning home and when resized, without waiting for another tap.

## 23.90.75-species.1 — 2026-12-14

- Separate HUD generation now reports the cause of failures and available usage counts. Copy a redacted report for support or ask the assistant about the last failure in this chat.
- Retry with the current scene and up to one prior message, without extra cards or lorebooks. Automatic limit doubling requires opt-in and a confirmed output limit.
- On narrow screens the assistant resize handle no longer covers the center of the send button.

## 23.90.74-species.1 — 2026-12-13

- HUD uses the active SillyTavern persona’s photo again. Each character and group has a separate avatar list. Custom player portraits follow the selected persona for that character. You can copy the previous shared list in Avatars.
- Custom portraits move to the TavernOS-HUD-avatars folder on your SillyTavern server. Identical files share one copy. New portraits are saved at 256 × 256. Check avatar storage shows how much space you can reclaim and asks before deleting files.
- World shows factions whose reputation appeared or changed in the last 50 messages up to and including the selected turn. The archive keeps the full history.

## 23.90.73-species.1 — 2026-12-13

- The gallery and conversations only show image generation and photo details when a compatible Phone-ST Ness Fork is enabled. You can still upload your own photos and view saved images.

## 23.90.72-species.1 — 2026-12-13

- Use the pencil and tap a portrait to enter names and nicknames separated by commas. The card name stays linked. The editor and Avatars settings share the same photo and names for the player and characters.
- Fixed duplicate entries when editing a short name and stale portraits after removing a photo.

## 23.90.71-species.1 — 2026-12-12

- Open Photo details in the gallery or a conversation. Include the location, time and weather, use appearance and clothing from the HUD, or ask a vision model to describe an avatar. Clothing is specific to each photo.
- The updated Phone-ST prepares English prompts or tags for HUD photos. Enable prompt review to make changes before rendering. Empty prompts and Cyrillic text stop image generation. Text and vision requests may incur separate charges. Install the [Phone-ST update](integrations/phone-st/README.md) separately.
- Photos in NPC conversations and group chats no longer assume the player is the recipient.
- Accept all applies to one assistant response. Edits and additions to a lorebook share a single save. Conflicts with manual edits appear on the affected card. Each accepted change can be undone separately.

## 23.90.70-species.1 — 2026-12-12

- Generate a photo from its description in an existing message on any HUD phone with Phone-ST Ness Fork. Shared conversations show the same image on both phones, including after regeneration.
- The TavernOS header stays in reach while you review pending questions. Tap the bell again to jump to the next one.

## 23.90.69-species.1 — 2026-12-12

- Search and the assistant now cover nested settings and customization. Search by avatar name and reassign names to new pictures.
- Lorebook generation uses the HUD connection profile. Choose the message count, first mention, hidden messages, character card and player persona. Messages are no longer clipped at 900 characters. HUD blocks are replaced with summaries when enabled.
- Trust wounds retain long reasons and healing conditions. Manual edits survive redraws.

## 23.90.68-species.1 — 2026-12-12

- Generate gallery photos and message attachments on player and character phones with Phone-ST Ness Fork. Preview the attachment before sending.
- The bell cycles through pending decisions, including trust stages. Tapping a character name switches tabs.
- Fixed HUD history processing before context budgeting. Select the HUD fields sent to the separate story model.

## 23.90.66-species.2 — 2026-12-10

- 🧬 Turn off species profiles for the current chat under Body and health. Other chats keep their settings, and the profiles remain available.
- 🖼️ Click the pencil in the HUD header and select a portrait, including an empty one. Choose a file, paste an image or use a direct link, then move and zoom the image before saving. Portraits apply across chats. The Assistant can now find this setting.
- 🔔 Click the bell to open and highlight a pending question. Click again to move to the next one.
- 💬 More details now opens the right explanation, including in search results.

## 23.90.66-species.1 — 2026-12-08

### Changed
- The branch is updated to the main version 23.90.66: no-effects mode for weak computers. Details are in the 23.90.66 section below.

## 23.90.65-species.1 — 2026-12-08

### Changed
- The branch is updated to the main version 23.90.65: code in the Assistant's answers is readable now, a theme file takes the HUD's whole look and goes only to its own chat, "Reset block views", block views no longer move from chat to chat. Details are in the 23.90.65 and 23.90.64 sections below.

## 23.90.63-species.1 — 2026-12-07

### Changed
- The branch is updated to the main version 23.90.63: the Assistant's window in the HUD theme's colours, "Fine settings" of a lorebook entry and the choice of lorebook on the card, the Assistant can read the lorebooks that are on in the chat. Details are in the 23.90.63 section below.

## 23.90.62-species.1 — 2026-12-07

### Changed
- The branch is updated to the main version 23.90.62: the assistant writes to lorebooks with undo, cuts and loses nothing, and gets modes, answer variants, streaming, files and memory; a reply on the phone can be stopped; the player's private Phone-ST texts stay off the character's phone; reputation lists recent changes first; the X-ray is more accurate. Details are in the 23.90.62 section below.

## 23.90.61-species.1 — 2026-12-07

### Changed
- The branch is updated to the main version 23.90.61: you can edit your own message to the assistant with a pencil, and a long question is no longer cut. Details are in the 23.90.61 section below.

## 23.90.60-species.1 — 2026-12-06

### Changed
- The branch is updated to the main version 23.90.60: "Ask about the story" became the "Assistant" — it edits the HUD when asked, with undo, finds where a record came from and helps with settings; its own window, sessions, a prompt editor, "See hidden (/hide) messages" and "See the swipes of the last message". Details are in the 23.90.60 section below.

## 23.90.59-species.1 — 2026-12-06

### Changed
- The branch is updated to the main version 23.90.59: the conception chance no longer drops when the emergency pill was only planned.

## 23.90.58-species.1 — 2026-12-06

### Changed
- The branch is updated to the main version 23.90.58: hair on the figure is as long as described (shoulders, waist, hips, knees), new options in "My look"; clothes and marks on the body map are drawn more accurately.

## 23.90.57-species.1 — 2026-12-06

### Changed
- The branch is updated to the main version 23.90.57: the emergency pill takes ovulation into account (it hardly helps on the day itself); the HUD better understands that it was taken after sex and does not forget it when the message is hidden.

## 23.90.56-species.1 — 2026-12-06

### Changed
- The branch is updated to the main version 23.90.56: the x-ray no longer draws blood inside because of split knuckles, bites or phrases like "engorged with blood".

## 23.90.55-species.1 — 2026-12-06

### Changed
- The branch is updated to main version 23.90.55: a trust number set in ✎ outranks an opened stage (the edit lowers the ceiling, and a drop from your edit is no longer a scar); "Allow" updates the plate again and opens exactly one stage; a sent message no longer stays in the phone's input field, a long field on phones is no longer a circle, and the model no longer writes an extra phone reply for you.

## 23.90.54-species.4 — 2026-12-06

### Added
- 🧬 A "Wellbeing" section in the species form: each cycle phase and each carrying stage has its own signs, one per line. A stage has three parts: start, middle and end; fill in only the start and it covers the whole stage. The HUD hints these signs to the model in living details, one at a time, and only while that phase or stage is on.
- ✨ "Come up with the wellbeing": the model writes the signs from the form and your wishes. They arrive as a draft marked "new"; you can correct them, then "Accept" or "Cancel". Until the draft is accepted, the HUD does not hint it. Who writes it and how many tokens is the same choice as in "From lore".
- New lines in Deep settings → Living details: "species cycle phases" and "species carrying stages".

### Changed
- A phase with a clear name (menstruation, follicular, ovulation, luteal, PMS) or with the "bleeding" box and no signs of its own gets the usual human cycle hints.
- The species cycle follows the form's calendar: at rest and on pause the model no longer gets human cycle hints, even if it wrote "luteal" itself. Male members of a species get no cycle or carrying hints.

### Fixed
- Cycle hints from living details did not work for creatures from "Species biology".

## 23.90.54-species.3 — 2026-12-06

### Fixed
- "Parse with the model" with "Same as the HUD" no longer fails with "Connection not found" when the profile from "Which model writes the HUD" was deleted from SillyTavern: the lore is parsed by the chat model, as the "Who parses" list says.

## 23.90.54-species.2 — 2026-12-06

### Added
- 🧬 "From lore" in "Species biology": a "Take from" list with the card and lorebooks of this chat or any SillyTavern lorebook, even one not linked to the chat.
- 🧬 "Who parses" and "Reply tokens" right in "From lore". By default the lore is parsed by the same model that writes the HUD ("Which model writes the HUD"); you can pick the chat model or any connection profile.

### Fixed
- The "Take from the card and lorebook" button failed at once and filled in nothing.
- A lorebook picked in "📥 From file" is no longer rejected with "the file has no species profiles": its text goes into "From lore", and the model builds the profile.
- From a long lorebook the entries about the cycle, pregnancy, laying and offspring are taken first, so they are no longer cut off at the text limit.
- "Parse with the model" went to the chat's main connection instead of the HUD model; a reply with the JSON in the reasoning (GLM, DeepSeek) is parsed too.

## 23.90.54-species.1 — 2026-12-05

### Changed
- The branch is updated to main version 23.90.54: you can always write from your own phone, even with "Writing as the player" off; "Write" on every contact opens an empty chat; "Another reply" in phone chats with cancel, and the previous reply is never lost; one phone height, set in the settings or in the phone itself; phone replies show up at once; "Fill in what was missed" works on swipes too.

## 23.90.53-species.1 — 2026-12-05

### Changed
- The branch is updated to main version 23.90.53: phone contacts get "Who it is" — an affectionate label ("My love", "Dad") has a dashed underline and a tap shows the real name; the private chat and shared group chats are the same on the character's phone and yours; your own home-screen wallpaper is no longer buried under the glass; replies without a HUD get the turn notes again; the closed scene no longer switches on from stray words.

## 23.90.52-species.1 — 2026-12-05

### Changed
- The branch is updated to main version 23.90.52: the HUD can be written not in every character reply but in every 2nd, 3rd… up to the 10th ("🔁 How often"); "Which model writes the HUD" is now in the quick start; "In detail" gives the model a length for each HUD field; the "When the HUD is written" options are translated into English; "Front page" no longer has gaps between words.

## 23.90.51-species.1 — 2026-12-05

### Changed
- The branch is updated to main version 23.90.51: an ✎ edit holds while your text stays in the field, and "↶", deleting a turn, a swipe or a regeneration bring back everything it changed; edits from a past pregnancy don't carry into a new one; phone chats, marks, relationships, faction locks and the cycle follow ✎; a healthy pet is no longer "injured" because of the word "bed".

## 23.90.50-species.1 — 2026-12-05

### Changed
- The branch is updated to main version 23.90.50: words and numbers in the intimacy blocks no longer stay translucent, small captions no longer fade twice, group labels are lighter on dark themes, "Front page" and the conception percent follow the theme, the phone clock over its own wallpaper reads well on light themes.

## 23.90.49-species.1 — 2026-12-05

### Changed
- The branch is updated to the main version 23.90.49: "📝 In detail" in the settings ("💬 How the character writes") asks the model to unfold the HUD fields, the reply itself or both, without inventing anything.

## 23.90.48-species.1 — 2026-12-05

### Changed
- The branch is updated to the main version 23.90.48: "Who's the father?", kicks, "Who knows" and baby names in the pregnancy card; pregnancy cues are their own living-details group; trust scars remind as living details; deleted means forgotten; every list goes newest first.

### New
- 🧬 **Species from "Species biology" get "Who's the father?", "Who knows", names and kicks too** — right in the species block.
  - Kicks come only for live-bearing species and follow the share of the species' term: a species with a short term feels them sooner, one with a long term later. Eggs inside don't kick.
  - Body cues of pregnancy follow that share too and stop once the eggs are laid.
  - Human week milestones ("first movements at week 18" and so on) are not suggested for such beings; the doctor visit reminder stays.

## 23.90.66 — 2026-12-08

### New
- 🧊 **No-effects mode for weak computers.** If an open HUD card makes the whole Tavern lag (typing, menus, scrolling), this mode takes the extra load off: cards stay still, with no animations, glass or smooth transitions. Colors, drawings and block views stay. Settings → "If the Tavern lags" → "No-effects mode".
  - "Auto" is the default. The mode turns itself on when the browser draws without a graphics card or the device can't keep up with the animations. The HUD tells you once, and the line under the setting shows whether the mode is on and why.
  - "Turn on" and "Turn off" are there if you want to decide yourself. Each device has its own choice: your laptop doesn't change your phone.

## 23.90.65 — 2026-12-08

### New
- ❓ **Code in the Assistant's answers is readable now.** It used to sit in the text as bare symbols.
  - A HUD field is a tag with a name, for example "Scene · Weather". Tap it to see the code itself on the back.
  - A setting's name is highlighted. Tap it to open that setting.
  - A bit of code is a coloured chip. Tap it to copy.
  - Code of several lines is a separate sheet with colours and the buttons "Copy" and "Show all".
  - References to a source are quieter than the text. Tap "message #12" and the chat scrolls to it.

### Fixed
- ❓ Opening the Assistant for the first time no longer freezes the page in a big chat.

## 23.90.64 — 2026-12-08

### New
- 🎨 **A theme file takes the whole look.** Customization → "⭳ Theme file" now saves everything: colors, fonts, decorations and pictures, block views, tabs, the phone, hints and sizes. It used to carry only colors and sliders, so the theme looked different for whoever installed it. Only your own images and their framing, the era and the model request settings stay out of the file. Old theme files install as before; to share your theme in full, save the file again.
- ↩ **Leaving someone else's theme is easy.** "↶ Step back" brings everything back at once. And if you pick another theme later, your block views, tabs and phone return by themselves; what you changed by hand stays.
- ⟲ **"Reset block views".** Resets only the block views. The theme, colors, decorations and pictures stay. The button is next to "Restore theme" and at the bottom of the block views section.

### Improved
- 💬 With "Each chat has its own look", a theme from a file goes only to the chat where you installed it, together with its phone and hints.
- ★ "Save my theme" keeps the decorations and pictures of the ready-made theme you made it from. They used to vanish at once. And "Step back" undoes it.

### Fixed
- Block views of one chat no longer move to another chat where that view was never chosen.
- "⟲ Default" resets the views of all blocks: it used to skip some.
- "Step back" no longer brings the previous chat's look into the open one.
- A broken theme file can't break the HUD: if something goes wrong, the look stays as it was.

## 23.90.63 — 2026-12-07

### New
- 🎨 **The Assistant's window colours.** Don't like blue answers in "Story" and other colours in the other modes? ⚙ in the Assistant's window → "View" → "Window colours" → "Like the HUD theme": answers are back on the usual background, and the header, cards and tabs take your theme's main colour. By default nothing changes: "By mode".
- 📚 **"Fine settings" of a lorebook entry.** A button on the card the Assistant shows: the entry's place in the request, depth and on whose behalf, order, chance to trigger, secondary keys and the outlet macro. Undo brings them back too. Whether the model changes them is up to you: ⚙ → "Lorebooks" → "Fine settings of an entry": "when I ask", "the model decides" or "not needed".
- 📖 **"Also take the ones that are on in this chat".** The Assistant reads the lorebooks that are on in the Tavern: the global ones and the chat's, the character's and the persona's. Only the entries that fit the question and the scene. Off by default: ⚙ → "Lorebooks".

### Improved
- 📚 Which lorebook a new entry goes to is shown and changed right on the card. The list used to hide under "Edit".
- 📚 When the Assistant sees only a part of a lorebook, it knows that and can ask to see the rest.

### Fixed
- 📚 With "Only entries that match the question", a lorebook opened to the Assistant for one question was sent to the model twice: whole and once more in part.

## 23.90.62 — 2026-12-07

### New
- 📚 **The assistant writes to lorebooks.** Ask it to add a character, a place or a secret and it shows a card with the new entry: you can fix the text and the keys before saving. It can edit entries ("before → after") and delete them, create a new lorebook (it joins the chat right away) and delete a whole one, but only after a second press. Everything can be undone in "Changes", and undo does not touch what you edited yourself afterwards. If the assistant cannot see a lorebook it needs, it asks you to show it and says how many tokens that takes. Permissions: ⚙ → "Rights".
- 🧩 **Assistant modes.** Coloured tiles when you create a session: "Chat", "HUD edits", "Writing style", "Story", "NPC" and "Builder", which puts several skills into one session and lets you add your own words. You can name a session yourself. An empty conversation shows what the mode can do and where to start.
- 🔀 **Answer variants ‹ 1/2 ›.** Ask again and the previous answer stays, along with its cards. You can delete one variant or all of them.
- ➡️ **"Continue"** finishes an answer that broke off halfway.
- ⌨️ **Streaming:** the assistant's answer is typed out before your eyes, and "Stop" keeps what is already written. Off by default: ⚙ → "The model". "Wait for a reply, minutes" for slow models is there too, up to 30.
- 📎 **Pictures and files for the assistant:** with the paperclip, Ctrl+V or by dragging. It understands text, PDF and documents.
- 🎗 **Assistant memory between chats.** It offers to remember what will be useful later, or remembers when asked: for all chats or for one character only. It is kept by the assistant, and the story model does not see it.
- 🔎 **Small things in the assistant window:** search through conversations, your own quick question buttons, deleting one session or all of them, coloured settings tabs. ⚙ → "View" has three text sizes and "Easy reading" for those who find solid text hard to read.
- ⏹ **You can stop a reply on the phone.** While it says "Waiting for a reply" or "typing…" there is a "Stop" next to it: the request is cancelled, your message stays unread, and nobody answers until you press "Get a reply". To choose this in advance: "+" → "Reply later". The model knows the messages have not been seen yet.

### Improved
- ❓ **The assistant no longer cuts anything.** The HUD, messages, the card (in a group, everyone's cards), the persona, author's notes, the chosen lorebooks and the past conversation are sent whole. You can give it the whole chat, both messages and replies with the HUD. To save tokens, turn on "From lorebooks: only matching entries".
- ❓ **Questions and answers do not get lost.** A question is saved right away: an error or a page reload does not erase it, and "Ask again" appears under it. You can go to another chat while the assistant is thinking: the answer arrives in its own chat. Unfinished text stays too.
- 🛡 **"Factions and reputation": recent first.** The groups whose attitude changed last (a shift, a new reason, your ✎ edit) are on top, older ones below. The list used to go by the size of the number. Same in the archive.
- 🩻 **More accurate X-ray.** The mouth is no longer drawn as the vagina, one penis has one place, and oral sex that is already over is not drawn. The character's X-ray also reads the player's "NSFW (User)": wetness, a hand at the base, tightness. Depth comes from the text: "halfway", "a third", "two thirds".

### Fixed
- 📱 The player's private texts from the Phone-ST extension no longer show up on the character's phone. They share only their chat with each other; the character does not know the rest until told or shown.
- 📱 "��" was shown instead of an emoji at the start of a contact's name.
- 📱 The character's private chat with the player showed up as a second chat on the player's phone when the model signs the character together with the card's title.
- 📱 With two phones, the player's floating phone fell back to the lock screen after a message or a reply.
- 📱 Buttons above the phone's input ("Retry") sometimes missed a press, and on a light phone theme they and "+" were almost invisible.
- 🌐 After a message was edited, the HUD could take another extension's copy of the reply for a translation and send the card's text to the translator (usually Google): the card turned English. Now only what was really translated gets translated, and with Chat Translation off the cards go nowhere.
- 🩻 "Without a pause" and "without stopping" no longer mean "frozen", "holds roughly" is not rough thrusting, "in the tight canal" is not anal.
- 🛡 With more than 24 groups in reputation, the one whose attitude had just changed could drop off the list.
- ❓ "Allow" in the assistant's permissions skipped some cards when an answer had several kinds of them.

## 23.90.61 — 2026-12-07

### New
- ✏️ **You can edit your own message to the assistant.** There is a pencil under it in the assistant window: the text is edited right in place. "Save and ask" makes the assistant answer again, now to the corrected text, and the messages below stay. "Just save" changes only your text. If the new answer does not arrive, the previous one stays.

### Fixed
- ❓ A long question to the assistant is no longer cut after 4,000 characters: up to 12,000 now fit.

## 23.90.60 — 2026-12-06

### New
- ❓ **"Ask about the story" is now the "Assistant".** It used to only answer questions. Now it sees the same HUD as you do, helps you edit it and explains where things came from. You can still discuss the story with it just like before. By default it changes nothing without your consent, and it writes nothing to the chat.
- ✏️ **Edits the HUD when asked.** Say what is wrong and it offers a "before → after" card: accept, decline or accept them all. It can fill in what the model missed. Any edit can be undone, right away or later: they are kept in "Changes". A field the model keeps spoiling can be pinned 📌 right from the card.
- 🔎 **Finds where a record came from.** The HUD searches the chat itself, hidden and unloaded replies included. It costs no tokens.
- 🧾 **"Why did the reply turn out like this?"** The assistant shows the real line of the request to the model and says where it comes from: a HUD hint, a lorebook, the card or the preset. The HUD checks that the line really was in the request. Requests are remembered while the Tavern page is open.
- 🔒 **Asks for permission.** To look at older replies or the whole request, the assistant asks for access and shows how many tokens it takes. Until you press "Allow" it sees nothing and no tokens are spent.
- ⚙️ **Knows the HUD.** Ask "how do I turn this off?" and it checks the guide and the list of all settings, shows where the setting is and offers to change it.
- 🗂 **Sessions.** Every chat has its own assistant, and inside a chat you can keep several conversations for different tasks. Any message can be copied, asked again, deleted or branched off.
- 🖥 **A window over the chat.** Move it by the header, stretch it by the edges and corners, make its background see-through: the text and plates stay solid. On a phone it is a window or a bottom sheet. It opens from the ❓ button on the card, a floating button, or "Ask about this" in the ✎ window.
- 📝 **Assistant prompt editor.** Write your own text instead of the built-in one, and if you don't like it, undo it or bring the built-in one back. Previous versions are kept. The prompt is one for all chats and sessions and changes only the assistant.
- 🙈 **"See hidden (/hide) messages".** The assistant also reads hidden messages if they are among the latest ones. Off by default.
- 🔀 **"See the swipes of the last message".** Hard to pick a variant? The assistant reads them all and helps. Off by default.
- 🤝 Settings: ⚙ in the assistant window or "🤝 Helpers" in the HUD settings.

### Fixed
- ❓ A large HUD is no longer cut in the middle for the assistant, and it sees the latest messages in full.
- ❓ On light themes the caption under the title and bold text in the assistant window were hard to read.

## 23.90.59 — 2026-12-06

### Fixed
- 💊 **The conception chance no longer drops because of a pill someone only meant to take.** A mere mention of emergency contraception in Protection ("didn't let her go to the pharmacy", "thinking of buying it", "not needed") used to count as taken. Now only a pill actually taken lowers the chance.
- 💊 "Decided to take the pill" no longer means it was taken, and "took him in" during sex next to a thought of the pill is no longer read as taking it.

## 23.90.58 — 2026-12-06

### Improved
- 💇 **Hair on the figure is as long as described.** Any long hair used to be drawn down to the shoulder blades, even when the text said "to the waist". Now the HUD understands how far it goes: chin, shoulders, shoulder blades, waist, hips, knees or the floor. It also knows "waist-length", "past her shoulders" and "60 cm". Ponytails and braids can be long too, for men as well. If three descriptions in a row give a different length (a haircut, hair grown out), the drawing changes at once.
- 💇 **"My look" in customization:** "Length" now has "Chin-length", "Mid-back", "Waist-length", "Hip-length" and "Knee-length". Plain "Long" now takes the exact length from the description.
- 👗 **Clothes on the body map are drawn more accurately.** The parser is rewritten: every item has its own colour and state. "A coat over a suit", "a white shirt and black trousers pulled down", "jacket, vest and tie taken off" no longer get mixed up. Skirts, dresses, coats and robes have hems. New: pajamas, jumpsuits, bodysuits, towels, military, school and medical uniforms, armour. A white shirt no longer shows through a dark jacket.
- 💋 **Marks sit where they belong.** "Left shoulder" is on the left, "back of the thigh" is at the back, "knuckles" are on the hand rather than the whole arm. Neighbouring marks no longer overlap, and colourless icons are visible on dark.

### Fixed
- 💇 **A bun the text no longer mentions.** If hair is described anew without a bun ("thick hair down to the waist"), the figure no longer keeps the old hairstyle. Loose hair is noticed in the "Clothing" field too.
- 💇 Short hair with a compound colour ("short platinum-white hair" in Russian) was not recognised as short. Gray eyes, a pink ribbon or a height of "185 cm" no longer affect hair colour and length.
- 👗 An item in a pocket, on a chair or in the hallway is no longer drawn on the body. "Without a tie and slacks" does not take the slacks off. A soldier with only boots named is no longer drawn undressed.
- 🧺 The wardrobe in "Daily life" does not record towels or items mentioned in passing, and counts an item once per turn.

## 23.90.57 — 2026-12-06

### Improved
- 💊 **The emergency pill now takes ovulation into account.** It used to cut the chance of conception to almost nothing on the first day, even on the day of ovulation. In real life the pill only delays ovulation: once it has started, there is nothing left to delay. Now the pill works as before well ahead of ovulation, is weaker a day or two before it, and hardly helps on the day itself or after (33% → 30%). The card explains why. Acts already counted do not change.
- 💊 **The HUD better understands that the pill was taken after sex.** It used to look only at the scene clock; now it also uses the order of messages, so a lagging clock, a missing hour or a date in words no longer hides the pill. A pill taken before sex does not count. The remedy can be named earlier ("ran to the pharmacy for emergency contraception") and followed by a plain "swallowed the pill".
- 💊 The pill is recognised in the present tense ("takes", "swallows") and in any word order ("oral emergency contraceptive").

### Fixed
- 💊 **Hidden and deleted messages no longer cancel the pill.** If the turn with the pill was hidden (`/hide`, MemoryBooks) or a message above it was deleted, the HUD could forget the pill and bring the full chance back.
- 💊 **Fewer false "took it".** "Demanded that she take it", "would have taken", "lied that she took it", memories, "took a shower and hid the Plan B" and "took out the Plan B" no longer count as taking the pill.

## 23.90.56 — 2026-12-06

### Fixed
- 🩸 **The x-ray no longer mistakes someone else's blood for blood inside.** The word "blood" next to a body word used to be enough: knuckles split in a fight, a bite or a cut, and the x-ray drew blood at the entrance. Now the HUD checks what the word "blood" is closer to: the vagina, or a wound, hand, face or clothes. If the scene has a bleeding wound ("Health" and "Illnesses and injuries" count too), "blood on the thighs" or "on the sheets" with no other sign is taken as blood from that wound. Memories and other people's blood are not drawn either.
- 📖 **A bigger blood dictionary.** "Engorged with blood", "a stimulant in the blood", "blood pounding in the temples", "blood-red", "smells of blood", "blood test", "drinks blood" and their Russian versions no longer count as a wound. Body words are no longer found inside other Russian words. First-time blood and direct words ("her vagina is bleeding") show as before.

## 23.90.55 — 2026-12-06

### Improved
- ✎ **A trust number you set yourself now outranks an opened stage.** An edit used to only raise the ceiling: if you lowered trust (say, after "Allow" ran away to "Kindred"), the stages above stayed open and the model could climb again without asking. Now editing the latest card that has this pair (even if that person is no longer in recent scenes) sets the ceiling to your number's stage. "Restore", a swipe or deleting that turn bring the old ceiling back, and the model is no longer told you opened "Kindred". If you had already set a number before updating, it takes effect on its own. Another way: press the 🔒 lock on the pair and release it right away — the ceiling moves to the current number's stage.
- 🩹 **An ✎ edit no longer creates a scar.** If you lowered trust by 15 or more, HUD used to record it as a wound on its own. Now a drop from your edit (and a reply the model wrote before you edited the previous turn) is just a shift. A scar stays if you wrote "!" in the reason or the turn already had one before the edit. Works with trust stages off too.

### Fixed
- 🪜 **"Allow" in trust stages updates the plate again and opens exactly one stage.** The plate used to stay on the old stage with the old number after a click, and on an older card the button never went away: every further click raised the ceiling one more stage, up to the very top. Now the plate shows the new stage and number at once, the button goes away on older cards too, and a repeat click opens nothing.
- 📱 **A sent message no longer stays in the phone's input field.** Since 23.90.54 the card is rebuilt right while the message is saved, and it took the text back from the draft, so it reappeared in the field after sending. Now the field clears at once; if sending fails, both the text and the "Reply" quote come back, and anything you have started typing again is kept.
- 📱 **A long message in the phone's input field no longer turns into a circle on phones.** On narrow screens the multi-line field got fully round edges and cut the text at the corners; now it is a frame with rounded corners, and a single line looks the same as before.
- ✍ **The model no longer writes an extra phone reply for you.** If you texted from the phone and then retold it in your message ("told her I was fine"), the model took the retelling for a new reply and added another message from you — for example, to an unanswered "are you okay?". Now the HUD tells the model plainly: a retelling means the texts already sent, and messages you left unanswered are never answered for you. A new line from you appears only if the story quotes its words. Works in every "Whose phone" mode.

## 23.90.54 — 2026-12-05

### Added
- ✍ **You can always write from your own phone.** Before, turning off "Writing as the player" silenced your own phone too: you could open a chat but not reply. Now that setting covers only the character's phone and intercepts. Your own phone (when it is yours, or when you both have one) always has an input field, and its chats still reach the note for the model's next reply. If only the character has a phone in the story and the setting is off, there is still nowhere to write — that is intended.
- 💬 **"Write" for every contact.** In your phone's "Contacts" every person now has a message button, even if you have never chatted. It opens an empty chat with an input field. If you leave without writing anything, the draft chat disappears and never reaches the HUD.
- 🔄 **"Another reply" in phone chats.** Under a reply that came to your phone message there is a small "Another reply" button: the model writes it again. While the new reply is being typed you can cancel it. The previous reply stays saved in the HUD until the new one arrives, so cancelling, switching chats, reloading the page or a new turn lose nothing. The model sees the chat without the old reply and doesn't repeat it. The button is only on the latest HUD.
- 📏 **One phone height.** The home screen and every app are now exactly the height of the phone screen, and anything longer scrolls inside. Before, a home screen with widgets stretched the phone up to 850 px on a wide card. You can set the height yourself: "📱 Phone height on PC" and "📱 … on a narrow screen" next to the tab heights (0 = default, 610 and 520 px), and right in the phone: Settings → Device → Screen height. The slider resizes the phone live while you drag it, and "Default" puts it back.

### Improved
- ⚡ **Phone replies show up at once.** After you send a phone message the card no longer flashes a waiting placeholder, and the open chat stays open. With both phones open, the one you are writing in stays open.
- 🧩 **"Fill in what was missed" works on swipes too.** The reminder about skipped HUD fields now comes not only in the next reply but also when you swipe or Regenerate the incomplete reply itself, and when the HUD is recreated (🔄, ➕, auto-repair, "HUD as a separate request"). Before, the model wrote those blind and often skipped the same fields again. Fields you erased with ✎ are not asked for.
- 📱 **Short phones.** On a phone lower than 470 px the lock screen tightens its spacing, so the "Swipe up" hint and notifications no longer fall off the bottom. The locked and unlocked phone are the same height and no longer jump on unlock.

### Fixed
- 📨 **"Forward" respects the setting.** When "Writing as the player" is off, forwarding offers only your own phone, not the character's.
- 🧩 **False "HUD incomplete".** For characters away from the scene the HUD no longer counts a missing "expectation vs reality" as a gap: by the rules those are written short.
- 📲 An open app in the floating phone is no longer 7 px shorter than the home screen, and its home screen scrolls inside too.

## 23.90.53 — 2026-12-05

### Added
- 📇 **"Who it is" for phone contacts.** Before, the model often put a pet or family name on the phone ("My love", "Dad", "Bro") into the "real name" field, and the contact showed a mask, as if the person were saved under a false name. Now these are two different fields. "Who it is" says who really stands behind an affectionate label. "Real name" is only for labels that hide a person, like "Car service" for a secret lover. A label with "Who it is" gets a dashed underline: the dashes run on hover, and a tap opens a bubble with the real name — in contacts, in the chat header and in the call log. The photo comes from the real name, so "My love" shows the person's face too. You can fill in or clear the field in ✎, right under "Name". It works in both phones, the character's and yours. In old chats a "real name" made only of pet words ("Bunny", "Kitten") also counts as a label, not a mask.
- 📱 **One conversation across two phones.** If the character and you each have a phone, the private chat between you is now the same on both: what is written in one shows in the other. Pet names from the other phone no longer turn your chat into a "group" of two nicknames. Group chats with both the character and you match too: messages are merged by the real sender and the text, and a group that exists in only one phone appears in the other. If you open ✎ on a message that came from the other phone, the HUD tells you to edit it there.

### Improved
- 🖼 **Your own home-screen wallpaper on the phone.** Your own photo on the home screen is no longer buried under the case's dark glass: it shows the way the lock screen does. Small labels, the time and the date get a shadow and stay readable on light wallpapers.
- 🩺 **"Something wrong?" knows about "How often".** If the HUD doesn't come in every reply, there is a hint that this is intended and a button to the setting. "A HUD not in every reply" joined the ways to save tokens.

### Fixed
- 🔁 **Replies without a HUD get the turn notes again.** In the "every Nth reply" mode the replies between HUDs left the character without living details, dice and locks. Now the turn notes reach those replies too.
- 🔞 **The closed scene and intimacy no longer switch on from stray words.** Before, they were switched on by jokes in viewers' comments, gossip about someone else's body in the hero's thoughts, and a "trachea" or a crayfish on a plate. Not any more. A scene the player writes in the first person is now recognised.

## 23.90.52 — 2026-12-05

### Added
- 🔁 **A HUD every few replies.** "🔧 If the HUD doesn't appear" has a new "🔁 How often" line under "When the HUD is written": the HUD can be written not in every character reply but in every 2nd, 3rd and so on up to the 10th. Only character replies count, your messages don't. Replies in between come without a HUD, as in the "only by the button" mode: they get a "➕ Create HUD" button, and the card stays from the previous HUD. This spends fewer tokens and requests, but the HUD lags a few replies behind the story. It works both with the reply and as a separate request. A swipe counts the same way as the first time, and a HUD created with the button starts the count over. It has no effect in the KoboldCpp cache mode. Requested on GitHub.
- 🤖 **"Which model writes the HUD" in the quick start.** The connection profile for the HUD lived deep in "Re-creating the HUD", and people couldn't find it. Now it sits right under "How the HUD appears", with a 🔄 button that refreshes the list. The line under it says who writes the HUD right now: the story model in the same reply or the chosen profile as a separate request. If a profile is chosen but the HUD is written with the reply, a button there switches the HUD to a separate request. In "Re-creating the HUD" the choice is now called "Model for the HUD (connection profile)", and both lists show the same thing.

### Improved
- 📝 **"In detail" for the HUD fields writes longer.** Before, the model answered "write fuller" with the same single phrase. Now the fields have target lengths, as in detailed HUDs: the thought about 150–250 characters; subtext, expectation vs reality and key thoughts about 250–400; body, physiology and health about 150–250; other free text 2–3 full sentences. Field descriptions that say "in a phrase" become "full sentences" in this mode, the model no longer repeats short scraps from the previous HUD, and a reminder with the lengths sits at the very end of the instruction. Codes, numbers and short labels stay short. About 400 tokens per request.

### Fixed
- 🌐 **English interface.** The "When the HUD is written" options ("Together with the character's reply", "As a separate request after the reply", "Only by the button") stayed in Russian. Now they are translated. Reported on GitHub.
- 📰 **Gaps between words in "Front page".** In the narrow column of the story the text was stretched to full width, leaving gaps between words even on a wide card. Now in a column narrower than 340 pixels the text is aligned to the left.

## 23.90.51 — 2026-12-05

### Fixed
- ✎ **An edit holds while your text stays in the field.** Before, what you typed in ✎ could stick in the HUD forever or, the other way round, lose to an old record from earlier turns. Now an edit is in force while its text is in the field. If you press "↶", delete the turn, swipe, regenerate the HUD or type the old text back, everything the edit changed goes back: sex, the age choice, a baby's age, twins, a cancelled loss, marks in the secrets grid.
- 🤰 **Pregnancy and ✎.** Edits from a past pregnancy no longer carry into a new one. If you edit the week or the due date in ✎, the term, exams and kicks count from the edit. A father typed into "Father" beats the dice until you later pick someone else with "Change fate". An erased pregnancy, threat or exam finding no longer comes back from the dice's memory. Protection or intimacy edited after the fact moves the conception chance both ways, and a cleared "Last sex" is no longer filled in from memory. The first time is not lost when the partner count is edited from 0 to 1.
- 👶 **Babies.** A baby's age comes from an edit only if you really changed the age, not the name or a note. "нет", "none" and "—" in a baby's name no longer count as a chosen name. Similar names (a short one and a longer one) no longer get mixed up: an exact match is tried first.
- 🩹 **Marks and illnesses.** A mark you edited in ✎ counts from the turn of the edit, not from when it first appeared. A removed mark no longer comes back from earlier turns, and an illness with the same name older than the edit is not prolonged.
- 🕸 **Relationships and status from ✎ beat earlier turns.** A removed spouse no longer comes back into the graph and the tree from old turns, and a twin you added yourself is no longer cut from the tree.
- 📱 **Phone.** Chat lines you wrote, rewrote or deleted are no longer lost or brought back when the HUD is regenerated. Who holds the phone is decided by whatever came later: your edit in ✎ or the button on the phone. A line you shortened, a message time you changed, a chat owner or members you cleared no longer lose to the older, longer records from earlier turns.
- 🛡 **Factions.** "↶" on a neighbouring field no longer resets a faction lock, and "↶" on the line itself puts the lock back as it was before the edit. Groups you typed into reputation are not cut by the list limit.
- 🗓 **Cycle.** A day past the cycle length wraps around again. If a delay is written ("cyd: 35; dly: 7"), the day and the delay grow together without wrapping. A cycle typed in ✎ is shown as is, not as a pause chip.
- 🐾 **A healthy pet is no longer "injured".** The HUD looked for pieces of words in a companion's condition: "sleeps on the bed" (кровати) read as blood, "frolicked" (порезвился) as a cut, "Guard" (Охрана) as a wound, and a healthy pet went around "injured" for weeks. Now whole words are matched, and "not injured", "no wounds", "the wound healed" and "the scar closed" do not count as a wound.
- Small things: an invitation time from ✎ makes "late" count from it. A schedule edited during a scene is not marked "missed". The HUD does not argue with weight, numbers and sleep from ✎. The chronicle notices an edit to the first turn's date, and "gun" deadlines count from the edit.

## 23.90.50 — 2026-12-05

### Fixed
- 🔅 **Translucent words and numbers in the intimacy blocks.** Phase steps, the orgasm scale numbers and the cycle items faded in from transparency. If you moved the mouse away within the first second, the animation froze halfway (in the HUD all motion freezes where it was stopped), and the words stayed pale until the next hover. Now they appear with a flash and read well at any moment. "Breathing:" in the wellbeing notes and the upcoming phase steps ("Peak", "Care", "After") are easier to see too.
- 🔎 **Small captions faded twice.** SillyTavern dims all small text by a third, and the HUD views already make captions translucent, so 9–11 px captions came out barely visible. SillyTavern's dimming is lifted inside the HUD; the HUD's own shades stay.
- 🎨 **Group labels are lighter on dark themes.** "Clothing", "Status" and other group headings sometimes got too dark a shade and blended into the row. Now the HUD picks only light enough colours for them. On dark themes the group colours shift a little, but every group keeps its own colour.
- 🎲 **The conception chance percent** sometimes took the colour of a dark cycle phase and was hard to read. Now it is lighter on a dark theme and darker on a light one, keeping the phase's hue.
- 📰 **"Front page" follows the theme.** The newspaper was bright cream on every theme and glowed like a patch on a dark card. Now the sheet comes from the theme's paper: dark on a dark theme, light on a light one. The newspaper rules in "World" are drawn in the theme's text colour too, not pure white.
- 📱 **The phone on light HUD themes.** With the phone's own wallpaper and a light HUD theme, the clock, date and labels on the lock screen and home screen were dark on dark wallpaper. Now they are light, as intended for wallpapers.
- 🏷 **"Body marks" ribbons** in the "Enamel pins" view are light on dark themes, so the white text on them blended in and the "stable" chip almost vanished. The text is now black or white depending on the ribbon colour. The active button in "Ties" and the "?" badge in the conception block pick their colour the same way: on light accents they used to stay white.
- Small things: forum captions and "No new notifications" on the phone are easier to see. HUD italic labels ("expected", tabs, group heads) no longer take the SillyTavern theme's grey italic colour.

## 23.90.49 — 2026-12-05

### New
- 📝 **"In detail": for when the model starts writing in a clipped, dry way.** Some models drift into answering with one short sentence and filling HUD fields with scraps. Now you can ask them to unfold: HUD settings → "💬 How the character writes" → "📝 In detail".
  - **HUD fields** — one or two full sentences in every text field instead of a scrap: what exactly, how it shows, why.
  - **reply** — the character's reply itself gets fuller: several developed paragraphs with actions, sensations, surroundings and dialogue, without rushing past moments.
  - **reply and HUD** — both at once.
  - Nothing invented: detail comes only from what the story already holds. Codes, numbers, dates and names stay as they were. The reply rule goes out with any way of getting the HUD; summaries and other quiet requests don't get it. About 150 tokens per part. Off by default.

## 23.90.48 — 2026-12-05

### New
- 🤰 **Pregnancy: "Who's the father?", kicks, "Who knows" and baby names.** The pregnancy card used to show only the week and the timeline; paternity, who knows and the baby's name lived only in the model's text. Now the card shows them:
  - ✉ **"Who's the father?" envelope.** If there were several partners in the fertile window, an envelope appears after the test. A die secretly decides the father. You open the envelope whenever you like, or change the outcome with "Change fate". The model learns the answer only after you do, and nobody in the story knows until they find out for real.
  - 🖐 **Kicks.** From week 18 you can place a palm on the belly and feel a kick. From week 28 the HUD counts the day's kicks up to ten, as doctors advise.
  - 👥 **"Who knows".** A ribbon of everyone who already knows, with dates. Next to it are the father and the people from the HUD with a "Let them know" button: the model gets a one-time hint to let them find out.
  - 💗 **Baby names.** The model suggests names (new nmi field). You can add your own, heart favourites ♥ and choose a name for each baby. The model writes the chosen name down and uses it.
  - 🗓 **Week-by-week hints for the model:** first movements, full term, due date, overdue, the day of the doctor's or midwife's visit, the chosen name. While nobody in the story knows about the pregnancy, the HUD stays silent.
  - A birth or a loss closes this pregnancy's records, so the next one starts fresh. Each block can be turned off in Deep settings, group "Pregnancy".
- 👶 **Pregnancy cues are their own living-details group.** It has a "👶 Pregnancy cues" toggle and its own items under "Deep settings → Living details → Pregnancy". Pregnancy stage, the baby moving, practice contractions, nesting and cravings share one pause and take turns instead of coming back to back. Examples no longer use the "hand on the belly" cliché.
- 🩹 **Trust-scar reminders are now living details**, like wound pain: no ready-made examples, one sign per reply, at the common living-details frequency. A fresh wound comes at once. The model repeating the same grievance no longer brings the reminder two replies in a row. The reminder also reaches the model in "HUD as a separate request" and "KoboldCpp cache" modes. After 🕊 Forgive, a swipe of the same reply no longer mentions the wound.
- 🗑 **Deleted means forgotten.** Messages can be removed with the button, /cut, /del, delete mode or /delname, or a single reply variant can be deleted. HUD now erases everything that came from the deleted part: trust steps, "Did anyone notice?" rolls, holiday preparations, disputes, the phone in hand, flashbacks, ✎ marks, pets, rumours, known contacts, one-off hints. Records of other turns move with their own messages instead of sliding onto neighbours. Inserting a message in the middle (/sys at=, /sendas at=) no longer mixes up turns either.
- 🔃 **Every list now goes newest first:** timeline, Important, secrets, Chekhov's guns, notes, gallery, search, maps, rumours, intercepts, letters, overheard and the casket sections. Notes and photos are placed by their own time ("Yesterday, 21:00", "12.10 14:05"). Long lists show the newest 25 first; older ones open with "Show earlier" at the bottom. The Staff, Storyboard and Ruler timeline views keep time running left to right.

### Small things
- The Customization window shows lists in the same order as the chat.
- The relations graph takes a link's colour from the main word of the role. Someone else's relative ("a friend's father") is not kin, "future husband" is love, "future father-in-law" is not kin. Custom views follow the same rule.

### Fixed
- A pregnancy no longer gives itself away with cues while nobody knows: "nobody yet", "not yet", "unknown" or "-" in the "who knows" field now count as a secret too.
- A pregnancy threat no longer stays after swiping to a reply that didn't have it, and no longer shifts to another turn when messages are deleted.
- Swipe and regenerate: the rejected variant no longer reaches the request. Not the HUD snapshot, not the NSFW and combat decisions, memories, cards, cycle, household (the {{hudByt}} macro too), not the nursery. A new variant no longer inherits the rejected one's phone messages, calls, ↶ versions or counters.
- The archive no longer brings back a turn deleted from the middle of the chat, or a deleted reply variant. A branch that still has the turn keeps it.
- After a deletion above it, the last card redraws and stops showing shared memories from the deleted turn.
- Regenerate with two character replies in a row at the end no longer cuts off the real previous reply.
- In-laws, a fiancée or fiancé and an "old friend" in Relationships are no longer treated as strangers. Old cards show the trust of their own turn, not today's ceiling.
- The Notes widget showed an old note instead of the latest one, and the Wallet widget and app did not put the newest transaction first.

## 23.90.47 — 2026-12-04

### Fixed
- 🤝 **A trust number set in ✎ no longer turns into −6.** The HUD used to take your edit for the model's words: the trust pace let it grow only +4 per turn, and "Cold start" held new people at −10, so whatever you entered became −6. Now the number you enter in the trust edit window is your choice: the pace, "Cold start" and "Harsh" no longer cut it, and a closed stage opens up to it. The model sees your number on the next turn, and trust grows from there. The ✎ window now shows the numbers as they are on screen, not the model's hidden ones.
- 👪 **Relatives no longer start at "Cold".** If "Relationships" names someone as a daughter, son, husband, ex-wife, childhood friend or best friend (also as a group: "daughters"), the HUD does not take them for a stranger, even when the model forgot to mark the old acquaintance with ★. Someone else's relatives ("Gleb's sister") and real strangers still start cautiously.
- 📦 **The "Full" level no longer turns on "🧊 Cold start".** It is a matter of taste, like the story mood: you turn it on separately in the trust settings. If "Full" turned it on for you, it switches off once by itself after the update; if you turned it on by hand, it stays.

## 23.90.46 — 2026-12-04

### New
- 🕊 **A trust scar can be forgiven.** An old wound used to linger until trust grew back on its own, even when what it took to heal had long happened, and × wiped the scar from the whole HUD. Now a scar has a 🕊 "Forgive" button: the wound closes, the model learns once that it has healed and stops carrying it, and the history stays in the archive. If trust drops sharply again later, a new scar appears. With "What it would take to heal" on, the model also writes "healed" itself when that happens, and the scar closes without you.
- 🕸 **The relations graph is easier to read and nicer to look at.** Ties come in seven colours (love, family, friendship, work, tension, hostility, other) with a legend, two people share one line, and you and the Hero get badges. Lines show a short label up to the first comma; the full text opens on click. Clicking a person recolours their lines by how they feel about each one.
- 🌳 **Family tree:** every family gets its own soft colour on its frame, name, lines and card outlines; cards and pills look neater. Foster and adopted children and guardians are drawn dashed with labels like "foster mother → foster daughter".
- 📱 **Each phone can have its own look.** In a group chat Phone Settings has a "This one only / For all" switch. Device, theme, lock clock and bubbles are kept for that phone in that chat; glow and icons stay shared.
- 🖼 **Gallery: your own photo.** An opened photo has "Own photo" to put your picture in place of the drawing and "Remove photo" to bring it back.

### Small things
- Contact editing can add "Real name" again.
- A phone with its own dark theme no longer turns light in a light HUD scheme (and the other way round); the colour picker preview shows the real device; own-look sliders no longer lag.

### Fixed
- 🤝 **Trust stages no longer take old acquaintances for strangers.** In a branched chat, or when stages were turned on mid-story, the HUD could decide the character had just met someone close: cut trust from, say, 95 to 19 and record a false scar. Now the HUD looks at past turns, and a pair already cut this way on the latest turn fixes itself.
- A forgiven scar no longer comes back when you swipe a reply back and forth or delete messages; "healed" from a past turn no longer closes a new wound through "nc"; editing one scar's "What it would take to heal" no longer reopens the others.
- Swiping a reply where trust was capped by stages no longer loses the shift and the scar.
- In the expanded relations graph lines are clickable again and labels near the edges are no longer cut off.
- Family tree: "gang brother/sister", "brother in arms" and the like no longer make people blood relatives; the missing side of a label uses the language of the written side.
- The reaction palette on the last message of the player's chat no longer hangs as an empty oval above the input; it opens upward.
- A dead "More N of M" button no longer stays under a list that shrank below four rows.
- Gradient letters (fight headers, the intimacy round, the diary, the side panel) no longer turn muddy under the SillyTavern theme's text shadow.

## 23.90.45 — 2026-12-04

### New
- 🎲 **You can tune the conception chance.** The HUD used to count the chance on its own, from the cycle day, protection and rounds, and there was no way to change it. Now the HUD settings have "Conception chance": "Rarer" halves it, "As in life" keeps it as before, "More often" doubles it. Below it, "Conception chance adjustment" in percent, from 10 to 300, fine-tunes it. The setting is global, in every chat. Under the percentage the card shows "setting: rarer — ×0.5", and "why" names its multiplier.
- ✎ **Your own chance for one intimacy.** In ✎ mode, tap the percentage in "Conception risk" next to an intimacy and a window opens. Type your own chance or pick 0, 10, 30, 50 or 100%; an empty field brings back the HUD's count. The dice stay the same, only the chance at which they "hit" changes, and you learn the result from the test as usual. If the test is already done, only the number changes; "Change fate" changes the result. Such an intimacy is marked "✎ set by hand" on the card, and "why" shows what the HUD had counted. The "Today" percentage (if intimacy happens today) opens the global setting.
- Today's intimacy with no test yet is recalculated with the new setting right away. Intimacy from earlier days stays as it was.

### Fixed
- 📱 **A round on a narrow phone.** The "round 2 · just began" pill did not fit on a phone-width card and pushed the row sideways. Now the round time wraps to a second line.
- 🔁 **The start of the first round.** After a long break before the scene (the last turn was the day before), or when the scene began in the chat's very first reply, the first round started at the reply time, even though the model wrote when the intimacy began. Now the start comes from the intimacy entry if it is no more than three hours before the reply.
- In the English interface, multipliers in "why" use a dot (×0.5), and reasons such as infertility or breastfeeding are translated.

## 23.90.44 — 2026-12-04

### New
- 🔁 **The time of each round.** Intimacy used to have one time for the whole scene ("1 h 7 min"), and rounds were only a number. Now the current round shows how long it has lasted: "round 4 · 5 min". Tap the round to open a list of every round in the scene: when each one began and ended and how long it took, with the current one marked "ongoing". The HUD finds where a round began from past turns, and uses the round time when the model wrote it in "Last sex". On a phone the tab scrolls itself to the list. With no past turns the round pill looks as before.

### Fixed
- 🎲 **One scene across midnight — one dice roll.** Around midnight the model sometimes gives an act today's date with last night's time: at 00:05 it writes "15.06, 23:40". The HUD took that for a new act a day later — a second roll on a different cycle day. Now such an entry joins the same act.
- 🕰 **Old intimacy from the past no longer rolls the dice now.** An undated entry like "more than six years ago, before the wedding" counted as fresh, and the conception chance used today's cycle day. Now the HUD reads how long ago it was in words — "3 days ago", "two weeks ago", "last year", "год назад" — and old intimacy rolls no dice.
- 👥 **A note about the partner no longer credits the act to someone else.** "Partner: Ada Grey, the maid and Vera's mother" also counted for Vera, because of "Vera's mother". Now the HUD takes only the partners' own names: "his wife Vera", "её муж Павел", "Gleb von Grey" and a name in brackets are recognised, "Vera's mother" is not.

## 23.90.43 — 2026-12-04

### New
- 🧭 **The HUD settings are easier to understand, including for people who find a wall of text hard to read.** Each option used to carry a long paragraph, and the token cost was guesswork. Now:
  - under each option's name there is one short line: what you will see. "More" opens the rest. For the main options it answers three questions: what changes, what the AI does, what it costs;
  - the cost per turn is shown as dots ●●○: low, medium, high. The exact number is in the tooltip;
  - "🧩 What the HUD will show" starts with a counter: how much your HUD adds to every request and which blocks cost the most. Below it, the main blocks are tiles with a picture of the real block and a switch;
  - "🩺 Something wrong?" at the end of "🚀 Quick start": pick what bothers you ("Too costly or too slow", "The HUD is too long", "The AI forgets what happened", "The HUD doesn’t appear", "The Tavern lags"…), and the HUD points to the settings that help. A change of the block set can be undone;
  - search understands complaints: "expensive", "lags", "forgets", "HUD is gone" find what helps. Russian words are matched without their endings;
  - 📖 the "Glossary" under the search explains settings words: token, lorebook, instruction, context, connection, regeneration;
  - "Easy reading" under the search switches to the Verdana font, adds space between lines and letters and drops italics.

### Changed
- Settings sections are named after why you open them: "💬 How the character writes", "🧩 What the HUD will show", "💰 Cheaper and faster", "🔧 If the HUD doesn’t appear", "🐢 If the Tavern lags", "🧳 Save and move", "🛠 For advanced users". Under each name there is a line about what is inside. Options lost the jargon: "Characters don’t know too much" instead of "No omniscience", "HUD reply length" instead of "HUD token limit", "Connection for re-creating the HUD" instead of "Profile for regen".
- 🗑️ **Removing the HUD from a chat: calmer, and with a copy.** Instead of "⚠️ !!DANGER!!" the option is now "Remove the HUD from this chat" in a red frame at the end of the settings. Next to it, "💾 Save a copy of the chat" downloads the chat as a .jsonl file that can be imported back. The HUD asks once more before removing.
- The settings list in the Guide is taken from the panel without decorations (lines, dots, buttons), and each section shows the line about what is inside.
- In the English interface the block pictures in the settings come from the English sample.

### Fixed
- 🌫 **HUD windows are no longer see-through.** With SillyTavern's "No Blur Effect" on, glass themes such as "Ice" made "What's new", "HUD archive", "Remember forever" and other windows almost transparent: the text lay right on the chat. Now each window has a solid sheet in the theme's colour. With blur on, everything looks as before.
- ☀️ On a light SillyTavern theme the settings panel is no longer grey and muddy: dark text, light fields, readable hints and headers.
- On light HUD themes the fields in the "Remember forever" window are no longer muddy grey.

## 23.90.42 — 2026-12-04

### Fixed
- 💊 **A stimulant or aphrodisiac no longer puts the character to sleep.** When a substance was recorded in illnesses ("Acute effect of a stimulant") or the physiology said "under a stimulant", living details still nudged the model towards tiredness, and the substance itself went out as an illness — "barely upright, glassy-eyed". The model yawned, put the character to bed and dropped their energy, even though a stimulant lifts it for a while. Now:
  - while the substance works, there is no tiredness cue; it has its own instead: pupils too wide, fingers drumming, talking fast, wide awake. An aphrodisiac gets hot, over-sensitive skin and desire that comes back almost at once (only when intimate cues are on);
  - the model gets a rule: the energy is borrowed — no yawning or thoughts of sleep, energy and alertness stay up, while sore muscles and a battered body still show. The rule comes as soon as the substance appears, then follows the shared living-details rhythm (Rarer / Normal / More often). The energy description says the same, so it also holds when the HUD is written in a separate request;
  - once the substance clears (or the model writes "comedown", "crash", "wearing off"), the crash comes: exhaustion, headache, chills, sleep pulling hard. One rule at the start; after that the crash cue fades as the person recovers;
  - while a stimulant works, the "several days with almost no sleep" reminder waits: the days are counted, and the reminder arrives with the crash;
  - a stimulant mixed with a paralytic or a sleeping drug is a poisoning, not a lift: the illness cue stays, and an aphrodisiac in the mix works as usual. A pacemaker or a neural implant is not a substance. The word "stimulant" somewhere in the text without "under the influence" gives only a faint cue, with no rule;
  - turn off in the deep settings, "Living details" section: "stimulant", "crash after a stimulant", "aphrodisiac" — separately for characters and for you.

## 23.90.41 — 2026-12-04

### Fixed
- 📖 **The diary is no longer written for you.** Only characters keep diaries, and the model's instruction says so plainly, yet the model sometimes still wrote an entry as your persona. Now the HUD hides such entries — in "Diary" and in "Body diary"; if the turn has no other entries, the tab does not appear. The HUD recognises you both by the persona name and by the name on your HUD card, and treats a namesake with a surname (with the persona "Mari", "Mari Bennett") as another person. Such an entry no longer adds a mood for you to the "Archive" mood map either.
- 📐 **A custom SillyTavern theme no longer stretches HUD text to full width.** Many themes justify message text, and the HUD inherited it: on a narrow phone card huge gaps opened between words — in the diary, the news and everywhere else. The theme shield protected everything inside the card but not the card itself; now it protects the card too, and the HUD aligns its text to the left. The HUD's own newspaper justification (a news article, the "Noir" theme, the front page) stays on wide screens; on phones and in a narrow column it is left-aligned too, since without Russian hyphenation it made the same gaps.

## 23.90.40 — 2026-12-04

### Changed
- 📇 **Phone contacts are no longer only the people from the latest messages.** The model saved only people from recent replies, so friends, crew, neighbours and coworkers from the card and the lorebook never reached the phone. The instruction now says the phone holds everyone the owner would realistically have a number for — from the card, the persona, lorebooks, relations and the whole story — and old contacts are kept.
- The HUD finds people in the chat's, the card's and the global lorebooks (an entry with a name and signs of a person: age, looks, a profile; places, events, teams and memory chapters do not count) and names the ones not in the contacts yet to the model, which decides whom to save. Each name is offered on at most two turns (swipes of the same reply do not count), up to 12 at a time. Someone who was already in the contacts is not offered again, even after the contact is deleted with ✎. Works whether the HUD comes with the reply or in a separate request; off together with the phone or the Contacts app.

## 23.90.39 — 2026-12-04

### Added
- 📌 **Pin a field.** The model likes to rewrite what is already settled: it gives a character an appearance they never had, invents relationships, kinks or "last sex". Now such a field can be pinned, and the model leaves it alone:
  - how to pin: ✎ "Fix" on the card → tap the field → the "Pin this field" switch → "Save". Appearance, relationships, kinks, fetishes, taboos and last sex can be pinned, for characters and for you;
  - the HUD holds a pinned field itself: whatever the model writes in later turns, the card and the message keep your text. The model sees in the request that the field is pinned and writes "no change" for it;
  - a pinned field has a small pin before its label on the card. Tap it, and the HUD asks and unpins it. The same switch in the edit window unpins it too;
  - to change a pinned field, type the new text in the edit window: the pin then holds the new text. An empty field can't be pinned, and a deleted field is unpinned automatically;
  - a pin covers the whole chat: swipes, deleted and edited messages don't remove it. It doesn't rewrite old turns, only new replies and HUD regeneration.

### Changed
- The model is stricter about not inventing: "Last sex", kinks and fetishes come only from the character card or from what happened in the story. If there was nothing like that, the field stays empty.
- With the Russian interface, the time, weather and date the model wrote in English are shown in Russian: "14:18 | day" → "14:18 | день", "overcast, light drizzle" → "пасмурно, лёгкая морось", "Monday, March 3, 2025" → "Понедельник, 3 марта 2025". Only what the HUD recognises as a whole is translated, and the message itself does not change.
- The edit window without a chosen item now hints: "What should be fixed? You can also tap the item itself on the card".

### Fixed
- 🔄 HUD regeneration no longer spoils the turn. Before, 🔄, ➕, the HUD as a separate request and "Fill in what was missed" wrote into the message an empty template of every section instead of the model's reply. Because of that:
  - "World" (news, rumours, ads) vanished, and stayed gone in the next turns;
  - "Meanwhile" was saved in a form the HUD itself did not recognise, so it was not shown;
  - fields of people that the model skipped became "empty", and "no change" no longer pulled the previous value.
  
  Now the message gets what the model wrote. Turns already spoiled this way are read correctly by the HUD on its own; nothing needs fixing.
- "World" is written once per story day, and an empty section on the same day now keeps the earlier news, rumours and ads instead of wiping them. On the first turn of a new day an empty section stays empty: yesterday's is not carried over.
- "Meanwhile" is shown even when "World" and "Memory" are empty this turn. Before, the entry was in the edit window but the card had nowhere to show it.
- In the family tree, "brother-in-arms", "battle brother", "sworn brother" and the like no longer become real brothers and sisters, while a "feisty nephew" stays a nephew.
- In the English interface some phrases ended with two dots ("…again.."). Now there is one.

## 23.90.38 — 2026-12-03

### Fixed
- The conception chance now takes into account how intimacy ended. Before, the HUD read only the protection from "Last sex" and ignored what happened next:
  - "came on her back" or "pulled out at the last moment" counts as withdrawal: the chance is much lower, not the same as with no protection at all;
  - touching with hands or mouth without penetration gives zero chance. If there was sex afterwards, the sex counts;
  - her orgasm is recognised from more descriptions ("it washed over her", "shuddered in orgasm") and is no longer confused with his. "Fingers inside" no longer hides withdrawal;
  - a bare "orgasm" that does not say who came counts for her only in her own record.
- "Fears" no longer show the English "high" instead of the level. A long fear with a colon inside (and with a time like "20:00") is now parsed correctly.
- "Memories" no longer carry the model's notes like "3d ago": the HUD shows how long ago on its own.
- The side panel on phones no longer shifts the page sideways. The closed panel hid past the right edge of the screen and made the page wider, so a finger could drag the chat to the side. Now the closed panel is removed entirely, opens and closes with the same animation and remembers how far you scrolled.
- The intimate part of the instruction no longer gets stuck after intimacy. Before, a body diary entry like "the body still remembers the orgasm" switched the intimate part on for the next turn, the model wrote a new entry, and so on in a loop. Now the body diary does not prolong intimacy, it is required only while the scene is going, and after it the model adds at most one more entry.

## 23.90.37 — 2026-12-03

### Changed
- 🧺 "Day" in "Daily life" is redrawn for narrow cards. Before, the icons on the strip overlapped on phones: the counter ("19") and up to three icons stretched a badge sideways, and neighbouring badges stood almost on top of each other. Below the strip was one block of text, and a SillyTavern theme with justified text spread the words with huge gaps. Now:
  - every icon on the strip has the same size, the counter sits in the icon's corner, facing out of the strip. Close events alternate above and below the middle, a lone one stays in the middle. The layout is separate for wide and narrow cards; if two events have no room at all on a phone, they share one icon with a total counter;
  - below the strip is a feed: each entry shows the time and what happened ("19:50–21:56 · Food"), with two lines of left-aligned text under it. A tap expands the entry — every event on its own, with its own time;
  - an icon and its entry are linked: tap an icon and its entry lights up and expands, tap an entry and its icon lights up. A ring "breathes" around the selected icon: on a computer while the mouse is over it, on a phone while it is selected;
  - the four latest entries are shown, the rest are behind the "Earlier" button. In the "Dial" view icons and entries can be tapped too;
  - on a very narrow card the "last 24 hours" label is gone: it wrapped onto two lines.

## 23.90.36 — 2026-12-03

### Changed
- With the Russian interface, the HUD instruction for the model is now entirely in English, without a single Russian word: it is shorter by about 300 tokens every turn. Before, it carried Russian example values, and they told the model which language to write in. Now the language is set by two lines, at the start and at the very end of the instruction: values in Russian, codes in English. The HUD is still written in Russian; the parser also understands English enumeration words (gender, combat stages, argument tone, underwear) and shows them in Russian. The instruction already worked this way for languages from the translation table.

### Fixed
- A deleted, swiped away or edited message no longer leaves its data behind. Before, the HUD remembered a lot from a reply for good, and after a delete or a swipe it stayed even though the reply itself was gone. Now each such record remembers which reply it came from and leaves together with it:
  - conception: intimacy rolls, the conception itself, a birth, a loss and exams from a deleted reply are cancelled. The pregnancy before the birth comes back if the birth was only in the deleted reply. A swipe does not reroll the dice: the earlier roll for the same intimacy stays;
  - one-off hints to the model, living details, repeats and invitations from a deleted turn are withdrawn, and the next turn does not hear them;
  - memory age ("first came up…") forgets what appeared only in deleted turns;
  - the archive "Chronicle" does not bring back turns deleted from the end of the chat;
  - trust stages, the cap and the pace are recalculated after a swipe, a delete and an edit;
  - weight and scars now roll back on the card right after a delete: before, the rollback happened but never reached the screen;
  - "Delete this swipe" works the same way as deleting a message.
  Not rolled back yet: a pregnancy threat from a deleted reply while the pregnancy goes on; turns deleted from the middle of the chat in the "Chronicle" (on purpose, so chat cleaning keeps working); a birth, if an edit removes the whole pregnancy from a turn.
- 📡 Two different private chats in "Intercepts" could merge into one "group" of three. The model gave both the same channel name (for example "Work channel"), and the HUD rebuilds a chat from past turns by phone owner and chat name, so messages from two different people ended up in one feed. Now the model names a private chat after the other person, gives a channel name only to a real group with its participants, and never reuses it for someone else. Chats already merged in old turns stay as they were.
- The companion species example said "raven familiar" even in grounded fantasy and worlds without magic. Now the example for every world is a cat, a hunting falcon, a combat drone.

## 23.90.35 — 2026-12-03

### Added
- "🛡️ The Tavern theme doesn't repaint the HUD" (✨ Look and language, on by default). A custom SillyTavern theme often styles message text: it recolours italics, highlights bold text with a marker, changes quotes and sliders — marked "override everything". The HUD sits inside the message, so before it got those rules too: bold labels in the card ran as marker stripes, and status colours on italics were lost. Now such theme rules style only the message text, and the HUD keeps its own colours. The theme itself is not changed; its colours, font and "Like the Tavern" still work. Turn the checkbox off if you want the theme to style the HUD too.

### Fixed
- Letters on avatar circles, trust numbers in the "Hearts", "Shield", "Rings" and "Traffic light" views, the "?" icon of "why", the icons of consequences, bets, reputation and holiday prep, phone badges and about a dozen other labels were grey in almost any theme. SillyTavern paints all italics in a message with its "italics colour", these HUD labels are marked up as italics, and their own colour lost. Now they have their own colour again.
- The number in the big heart of the "Hearts" view was hard to read on a light heart: white on pale pink. The bottom of the heart is darker now and the number has a shadow; the heart stays pink.

## 23.90.34 — 2026-12-03

### Changed
- "🎨 Customization" responds several times faster on phones and weaker computers. Before, every step of a slider or colour, every theme and view change recalculated the styles of the whole page several times over, and the window lagged. Now it is one recalculation per step, and only for what is visible. In a test of 30 colour steps: PC 3.4 seconds instead of 10.6, phone 17 instead of 54; a single step on a phone takes about 70 ms instead of 300.
  - While the window is open on a phone, the chat, the side panel and the floating phone underneath are not recalculated. On PC only messages far off screen are skipped; the visible chat stays as it was.
  - Parts of the preview card outside the window are skipped too and appear as soon as you scroll to them.
  - Colour and sliders apply once per frame and are saved right after you let go.
  - A theme starts loading when you hover over or touch its button.
- Switching a block view or a theme in "Customization" no longer flickers. Before, on a weak phone a view change briefly showed two cards on top of each other, a new theme could appear half-applied, and the clock was drawn in the plain font first and then "jumped" to the theme's font. Now in the light look the block swaps at once, and a theme switches on in one go once both the theme and its font have loaded; it waits no longer than 0.6 seconds. If you tap several themes quickly, the last one wins.

## 23.90.33 — 2026-12-02

### Fixed
- "🌱 What it takes to heal" can now be edited in ✎ mode. Tapping the line's text opens the scar window right at the "What it takes to heal" field; tapping the "to heal" label still just unfolds the line. Before, this line could not be corrected at all. The same window holds the scar's reason, and if a scar has no line yet, you can write one yourself. Only the entry about that person changes, the others stay; the model sees the correction next turn. A line you erase doesn't come back from past turns.
- In the Kintsugi, Seams and Patches scar views, tapping a scar in ✎ mode opened the whole trust field instead of the scar window. Now the scar window opens in every view, as in the classic one.
- After "Allow" or "all the way to…" on a trust stage, the "to heal" lines vanished until the card was redrawn. Now they stay.

## 23.90.32 — 2026-12-02

### Changed
- "Meanwhile" (people off-screen) in the "What goes into the summary" picker now sits in the World section, in an "Off-screen" group next to news and rumours — where the block lives in the HUD. Before, it was tucked away under "Diary and dreams" and hard to find.
- New summary item "Who knows what off-screen": what each person off-screen knows, does not know and suspects. Before, this never reached the summary at all, only where they are and what they are doing. With No omniscience on, the item is marked "backstage: unknown to the scene", like "Meanwhile".

## 23.90.31 — 2026-12-02

### Added
- 🦠 New "STIs" block with basic and full levels: hidden infection rolls after intimacy, carriers, tests and treatment. The HUD decides, not the model; characters learn about it from symptoms or a test. Test results have three era-specific views: modern — Under the microscope, PCR curves, Prescription; old era — Apothecary's mortar, Charm towel, Healer's note; fantasy — Healer's eye, Healer's pendulum, Potion scroll. Period disease names in old-era views get a "?" that reveals the modern name (The clap ? → now: Gonorrhea). Turning the block on in a long chat doesn't roll dice for old intimate scenes: only the last 20 messages count.
- 💊 An emergency pill now counts even when the story has her take it later, say the next morning: the conception chance drops with the hours since the act — the sooner, the stronger. Her orgasm raises the chance a little, and "why" shows ×1.15.
- 📏 Size and tightness in intimate scenes — vaginal, anal and oral, with a chance roll: stretch and pain for the receiver, tightness for the partner, depth and gag reflex for oral. Size comes from the HUD, the card, a lorebook or the message text. The HUD prompt has a size rule.
- 🌱 "What it takes to heal" setting (off; the Full level turns it on). Each trust scar gets a foldable line saying what that person needs for the hurt to heal, written by the model in their own character. While nothing changes, the reply just says "nc".
- 🌿 Living details frequency: Rarer / Normal / More often / Custom with a "✏️ Custom frequency" block (Settings → under Living details). Deep settings have a "Living details" section with separate toggles for characters and the player. New signs: a fetish in sight and a kink happening in the scene.
- 🌗 A third fantasy magic kind — "Spells and innate powers": people learn spells, magical races are born with gifts. Blocks look as with spells, and the book of powers holds both schools and gifts.
- The x-ray stays after sex while he is still inside. A finger on the clit gets its own row with its own tempo beside the penis. "Slowing towards the end" is drawn as slowing, with no speed-up and no freeze; more ways of writing "tight" are recognised.

### Changed
- "🎨 Customization" no longer freezes SillyTavern: closing the window after changing a block view took 12 seconds on PC and about a minute on phones, now about one second on PC and two on phones. Changing a block view in the window is about a third faster, the "Sample" button twice as fast. Decorations in the preview continue from the same frame after a view change, weather forecast icons included.
- After Customization had been opened once, every model reply and every settings change also computed the full token budget, up to a second on PC and five on phones. The budget is now computed only while its section is open, and searching the window no longer triggers it.
- Style recalculation across SillyTavern is 15–20% faster: the pause rule for phone app decorations was checked against every element on the page. The phone's Settings app no longer loads the whole Customization window just for the font list.
- Living details are calmer and less frequent; wound pain no longer uses examples: name, injury and pain level in %.
- Kintsugi and Patches read well on a narrow card: the list drops under the picture instead of squeezing into a column.
- Floating music icon: a seek bar like the card's; music in the side panel and the floating phone updates along with the chat.

### Fixed
- Trust stages: a sharp drop is measured from the value last shown, not from the ceiling; swiping or deleting the turn with the drop undoes it; "Allow all" is no longer rolled back; a [held] tag echoed by the model is stripped; the "stage opened" note survives a swipe; a healed wound no longer merges with a new one.
- A test result the player has already seen no longer flips to pregnant when the scene goes on. A pose "astride his thighs" no longer counts as pulling out, "she brought him to orgasm" as her orgasm, and "they drank tea, the pill was in her bag" as taking the pill.
- Lorebooks are re-read after edits without a reload. Living details reach the model in the "HUD as a separate request" and "KoboldCpp cache" modes and respect a closed scene; card prefixes are stripped from names in signs; "after intimacy" fires once per scene.
- "nc" from turns saved by an older version no longer shows on screen ("Doesn't know: nc", a secret "nc") or travels from turn to turn.
- Arrow keys on the tab strip and the music seek bar no longer swipe SillyTavern messages or start a new generation on the last message.
- The "Entry about the player" label is translated in the English interface.

## 23.90.30 — 2026-12-01

### Added
- A "🔁 Cut off by the limit — retry with a doubled limit" checkbox (Settings → 🚀 Quick start, also shown in "Essentials"). Before, when a reply was cut off by the token limit before the end of the HUD, HUD sent a second request with a doubled limit on its own. Now it does so only when the checkbox is on, and it is off by default: the second request costs tokens and money again. The doubled limit still stops at 131072. The checkbox also covers writing as the player.

### Changed
- "🧠 HUD token limit" and "📱 Phone token limit" have no upper limit (it was 131072 at most): whatever you set goes into the request. If that is more than the provider allows, the provider refuses it. Where: Settings → 🤖 How the HUD is made → 🔄 HUD regeneration.
- The limit field accepts "1e6": it saves 1,000,000 instead of 256.

## 23.90.29 — 2026-12-01

### Added
- 🎭 "No omniscience" (Settings → 💬 Character's reply, on by default): every normal character reply gets a rule — characters know only what they saw, heard or were told, nobody hears the player's thoughts, nobody suspects secrets without a reason, the HUD and summaries are backstage. In "with the reply" mode the model writes the reply first, as if there were no HUD. In the snapshot of the previous HUD, thoughts, diary and dreams are marked "only they know", and secrets say who knows. About 200–300 tokens, does not break the cache.
- "↶ Restore HUD" next to "Create HUD": if "Fix HUD" cut the block and a new one was not created, the previous one comes back in one tap.
- A field deleted with the pencil (clothes, looks, cycle, dreams…) stays deleted: it is not filled in from past turns, not sent to the model, and "nc" does not bring it back. The model is asked once to write it again, only if it is in the story right now. A new value or "↶" removes the mark.

### Changed
- Paper in block views (receipts, notes, folders, envelopes, signs, stickers) takes its colour from the theme: a light sheet on light themes, a dark one on dark themes, readable on your own theme and the Tavern theme.
- Animations of the Medieval and Fantasy eras, magic power effects and the lock screen rings run only on mouse hover or after a tap, and freeze where they were stopped.
- Every tab except the phone and diaries has the same height as the character card; long content scrolls inside. "📏 Max height of Memory" defaults to 0 — same as the tabs (Settings → ✨ Look and language); the old default 300 moves to the shared height, a custom value stays.
- Diary mood: the model gets the full list of 41 themes instead of 9 examples and writes "anger" less often. "Businesslike", "wariness" and "revenge" got their own themes.
- Living details: one sign per reply, then 3 replies without signs, then 2; the same sign no sooner than 6 replies later. Wound pain and fetish reactions come without examples, with a name and a pain level.
- Summaries of past turns: the full temperature, the exact place is kept, every event of the turn instead of the last one; weather, "who is where" and clothes only when they change. Summaries got shorter.
- A quote in a chat shows on both phones (the user's and the character's), each from its own side.
- The phone dock counts only visible apps; hidden apps no longer disappear after rearranging.
- Every example in comments, tests and stands was checked again: names and places that matched live chats were replaced with made-up ones.

### Fixed
- A reply cut off by the limit in the middle of the HUD: the story after the block is no longer treated as part of the HUD, so editing, the summary and "Clear chat of HUD" do not erase it.
- An edited message in intercepts or chats, a deleted chat, the route, the player's phone and marks on the body no longer come back from past turns.
- Clothes on the body map: "left on the lounger", "in hand", "over the shoulder" — taken off; "knee-length shorts" — a length, not pulled down; "bare to the waist" — no top, not naked; bikini and swimsuit; every item has its own colour. The "how it changed" slider is easier to drag.
- Daily life: "Sleep here" counts nights, "Favourites" no longer takes "name + verb", promises are not counted as food or purchases, "cedar soap" is not sneakers, "windless" is not wind, "Broken" shows the breakage itself, weight with a comma.
- "[/HUD]" and "<think>" typed in with the ✎ editor no longer break the block; "Fix HUD" during the model's reply no longer cuts the reply.
- The "This is a flashback" mark no longer moves to the neighbouring turn after a deletion and is not lost on a swipe; music no longer plays from a deleted message.
- Gun deadlines no longer drift ("at 9" vs "9 December", "after breakfast" is not "tomorrow"); the calendar reads "2024/10/17", "10/17/2024", "17–18 October".
- A draft and a quote in chats no longer leak into another chat; holidays use the current chat's city; the colour picker no longer shifts the colour.
- The currency in Daily life shows in full; odd characters in the date, weather, places and currencies no longer break the card; the Windows 10 emoji fallback no longer touches the story text.
- Pregnancy "12 weeks (3 months)" reads the first number; the cycle day no longer climbs into the hundreds; HUD regeneration and the lorebook skip system messages; the settings file keeps chats with "key" or "token" in the name; the remaining strings are translated in English mode.

## 23.90.28 — 2026-12-01

### Changed
- The setting with the "Light / Normal / Full" levels is now called "📦 HUD level" (it was "How much HUD", which sounded as if the HUD could be written several times in one reply). In Russian it is «Какой HUD». Where: Settings → 🚀 Quick start.

## 23.90.27 — 2026-12-01

### Changed
- Every example in code comments, tests and test stands now uses made-up people and made-up text. One line of the Customization sample (Lilian's last sex) is worded anew. Nothing changes in how the HUD works.

### Fixed
- Rearranging the phone home screen can no longer stay stuck on an old copy from the browser cache after an update: the version bump now refreshes that module too.
- The World tab stand builds again: it skips World blocks that have their own stands instead of crashing on them.
- The scene history stand no longer opens a chat from a hard-coded path: you pass the path to a chat copy when you run it.

## 23.90.26 — 2026-12-01

### Added
- ✋ "Someone else's hand": the character's phone can end up with the player. A "✋ Take the phone" button above the chat list, or the model itself writes who holds the phone and whether it is unlocked. A locked phone is read-only until the player picks how they opened it: knows the code, peeked at it, the sleeping owner's finger or face, the owner handed it over. An unlocked one lets you text the owner's contacts as the owner: they reply to the owner and don't know the player is writing, and a call from someone else's phone gives away a different voice. "Give the phone back" returns it. In the next reply the model learns who holds the phone and what the player secretly wrote. Where: "Phone" → "✋ Someone else's hand" (on).
- 📈 Archive → "Relations": "Trust curves" of the main pairs — the card character and the player (in a group, each member with the player) plus romantic pairs. Exes, family, friends, arranged engagements and group entries are left out. Per pair: trust turn by turn both ways, now, peak, low, growth over 10 turns and the stage; "Moments" list key events ★, stage changes and holds ("pace held it · the model wanted N"). The numbers are the ones HUD showed, for the whole chat: trust stages now keep a log of turns where the screen showed a different number than the model wrote.
- 🕰 Flashbacks in the archive: past days sit in the timeline at their own date marked "past", undated past goes into "Some time before". "Story time passed" counts the present only, flashbacks on a separate line. On the trust curve a flashback is dotted.
- ❓ Every archive tab has a "?" "What's here" — what it shows and where it comes from; also a "?" by the message numbers and by "Chronicle". They open on tap, on a phone too.

### Changed
- A faster archive: the character's other chats are found in a fraction of a second instead of 5–10 seconds — the list opens at once and the message counts are filled in the background. While that search ran the server was busy and the analysis waited for it; not any more. The analysis no longer stalls on very long replies.
- Archive tabs "Places", "Who with whom", "Music" and "Chat" (were "Places atlas", "Relationship map", "Soundtrack", "Dashboard"). "How much you roleplay" lives in "Chat", mood changes by turn in "Mood": the same things used to sit in two places. Plainer labels: "HUDs not read", "places", "links between characters", "Swipes", "Repetition", "sittings" instead of "sessions".
- Archive: one person, one name in every tab ("Nolan" and "Nolan Reyes" are one). Different surnames are not merged, except a surname changed by marriage (the fiancée and the wife of the same man); relatives with the same name — a father and son — also stay two people when the relationships record the kinship.
- Archive: one place written in Russian and English ("Ларсен-Тауэр" and "Larsen Tower") is one place; a character's pose after a comma no longer splits a place in two. Weather is counted by kind (rain, wind, fog…), not as a list of one-off phrases.
- The "Light / Normal / Full" presets cover every "What the HUD shows" item (33 before, 95 now); "Full" turns everything on. The chosen level no longer drops to "Custom" after an update, and "Custom" shows its token cost. Where: Settings → 🚀 Quick start → 📦 How much HUD.
- "When the HUD is written" is one list: with the reply, as a separate request or only on the button (Settings → 🤖 How the HUD is made). Settings items moved to where they belong, and the words "user", "prompt", "regen" got explanations.
- Incompatible phone settings can no longer be picked together — a note explains why; a pale item tells on tap what to turn on.
- Items deleted or renamed with ✎ no longer come back from earlier turns — neither to the card nor to the model request. Each turn's previous HUD stays in «↶».
- Edit ✎: tapping an avatar or the edge of a row opens that item, not the whole list; the second phone edits like the main one. Delete buttons are labelled («✕ remove entry #N»), deleting the whole item is its own red row, and the question names the item.
- Chat replies and calls get a firm "you write as X and only X" instead of "don't write for the player".
- "nc" (no change) is filled in from the previous turn everywhere — in secrets, parts split by "|" and ";", labelled fields, multi-line entries. The card no longer shows "nc".

### Fixed
- Two characters with similar names in one turn are no longer merged into one when one's relationships record kinship with the other.
- The player's relationships reach the archive again: without a "Name" field for the player they were dropped entirely.
- "Cloudless" no longer shows as cloudy weather.
- The archive recalculates after a change of stages, pace, a lock or the "This is a flashback" mark; dates without a year no longer inflate the story length.
- Restoring a trash deletion with «↶» no longer adds the item to the latest HUD when it wasn't there; swiping away and back no longer reverts a ✎ edit.
- The "Who is in the scene" window of the closed-scene chip no longer slides past the top of the screen on a phone.
- The music source no longer shows two options selected; settings search doesn't count hidden items; "18+: yes" with "Full" brings back intimacy details; items go pale without their main setting.

## 23.90.25 — 2026-11-30

### Added
- 🚪 Closed scene. While a scene is closed, the model brings no new people into it and does not cut away to others ("meanwhile…") unless someone in the scene calls them or an event already under way needs it. Turn notes are only about the people in the scene; deadlines, holidays and invitations wait for its end and are not lost. "Meanwhile", intercepts and the phone go on, but only inside the HUD block. The scene closes by itself during intimacy, foreplay included, or by hand from the wand menu by the input field; above the field you see that the scene is closed and who is in it. Where: Settings → 🧩 What the HUD shows → 🚪 Closed scene.
- 🎬 "Parallel scenes in the message": "allowed, except in a closed scene" or "never" — then the reply always stays in the scene, and other characters' lives go only into "Meanwhile".

### Fixed
- The red counter on the card header goes down again after you answer a question, even when the card is not rebuilt (secrets in "Memory", "Building up", age).
- An age fixed by hand no longer brings the question and the counter back when it does not match the date of birth.

## 23.90.24 — 2026-11-30

### Added
- Widgets on the phone home screen: weather with a live sky, health, music, last message, note, photo and wallet (small shows the balance, wide and large show the balance and recent charges). Three sizes: 2×2, wide and large; resize with the corner handle in edit mode.
- Apps, widgets and the dock rearrange by dragging, like on a real phone. When everything does not fit, a second page appears with dots at the bottom; swipe to flip, or drag to the edge.
- Money transfers in chats: a "Money" button in a private chat with amount, currency and comment. A transfer looks like a bank card, lands in the wallet at once (on both phones in two-phone mode) and in "Daily life". Once the model writes the operation itself, the temporary line disappears. Separate checkboxes are in "Deep settings" → Phone.
- Age: when the years do not match the date of birth, a question appears under "Age" — "By date", "As the model" or "Fix by hand". The red counter on the card header counts it too.
- 📈 Trust pace per character: slow, normal or fast. The HUD keeps trust from growing past the pace in one turn; a key event (★) allows a leap. The pace shows and changes with a button by the "Trust" label.
- 🎭 "Story mode" for all relationships in a chat ("Slow burn", "Harsh", "Stormy"), 🧊 "Cold start" for strangers and 🔥 "Streaks and cooling": a flame while trust keeps growing turn after turn, a snowflake when the number has stood still for long.
- ↺ Bring the HUD back from the stream: when a regex, sentence trimming or a stop string cuts the HUD block, it is taken from the stream with no new request, with a mark above the card.
- 💐 Getting ready for meetings: an accepted invitation with a date offers "Start getting ready?", like a holiday.
- One-off hints: tick several chips of a section or press "All" — they go to the model as one hint. New hints about wallpapers and guns.
- The overdue thread plate is now "Let it fire" and has an "Already happened" button.

### Changed
- Phone apps updated: messages, wallet, calendar, music, lock screen; notes, calls, health, weather and gallery got new views. The gallery shows one shared, pretty blurred picture instead of empty frames.
- Phone settings are a clear list of sections, each with an icon and a short summary; the open section is remembered.
- Music can be seeked: with the slider, the arrow keys and from the lock screen.
- Animations run only under the mouse on a PC or after a tap on a phone; a second tap stops them. A stopped animation freezes on the same frame. X-ray, World views, old-era views, the attention die, the pet and the consequence ring now behave this way too.
- The phone follows the HUD theme and its own theme: on a dark own theme, light HUD themes (like kawaii) no longer recolour the text; the wallet balance is light on light themes.
- Thread deadlines are labelled the way the story named them ("by 31.10, 24:00", "at the ball"). The HUD counts them from the turn where the thread first appeared.
- Read state on the phone is stored in the chat itself and does not turn new again after a redraw or the next turn. The floating phone badge counts the same as "Messages".
- Intercept bubbles no longer take the phone's bubble shape and colours.
- Notes, gallery and search on the phone: newest first, older below.
- On dark red-pink themes (like "Vampire") labels such as "Jealousy" keep their own red.

### Fixed
- Chat names on your own phone come without the card prefix.
- The app header stretches the full width of the phone with no gaps, and the phone's bottom corners are no longer clipped.
- Lock screen: big clocks no longer hide the notification — the clock shrinks and there is always room for the notification.
- Floating phone on a low screen or with the keyboard open: the input line no longer goes under the keyboard.
- The missed-calls badge on the "Calls" icon shows again.
- One transfer written differently on two phones is no longer doubled.
- The rival's avatar in "Jealousy" shows again when they are named with first and last name.
- On a fast chat switch, background preparation of the old chat stops.
- A temperature with a typographic minus ("−2°C") counts as frost.
- "No thanks" on an overdue thread plate no longer brings it back when the model rewrites the thread text.
- Wallet and "Daily life": the sender's name in "Перевод от …" is declined in Russian (Артёма, Веры).
- Calendar: a holiday the model already wrote is not repeated from the HUD list — one "Halloween", not two.
- "Health": close identical pulse readings are one dot on the chart, and "128–128 today" is not shown.

## 23.90.23 — 2026-11-29

### Changed
- Factions and reputation: in every view (Shields, Council hall, Greenhouse, Armorial, Constellation circle) three entries are shown and the rest open smoothly with the "More N of M" button. On a wide card the Greenhouse shows three rows of pots.

## 23.90.22 — 2026-11-29

### Fixed
- "User and character": you can write in the chat with the user on the character's phone again, as before. What you write shows on both phones.

## 23.90.21 — 2026-11-29

### Changed
- "Whose phone: user and character": the user's chat with the character shows on both phones. A message from your own phone appears on the character's phone at once (from the other side, a call becomes incoming), and a reply the model writes into either phone reaches the user. The HUD itself is not changed. You write into this chat only from your own phone.

### Fixed
- Edit mode ✎: after saving, the chat no longer jumps back while you are already scrolling — by momentum, with the scrollbar or with the next edit.
- Intercepts: the arrow by a group's name opens the member list again — the header was clipping it.
- Phone settings: the scrolled list no longer shows through above the sticky "Settings" header.
- "Who to write to" on your own phone: a character and their contact with the same real name are one row.

## 23.90.20 — 2026-11-29

### Fixed
- Schedule: for a period ("Tuesday, 20:06 — Friday, 15.11.2024 - …") the end is its own pill under the start again, not the first words of the event. The Calendar and Tickets views show "start → end".

## 23.90.19 — 2026-11-29

### Fixed

- The player’s phone is available from the first HUD, even with no messages or contacts. Health, current location and schedule use the player’s own data. Rumors and the forecast come from the story world.
- The pencil in Messages opens a chat on the player’s phone. Pick a contact or enter a name. If the conversation started on an earlier turn, its history opens with it.
- Replies come from the contact or group members. Calls placed by the player are marked as outgoing, and forwarded messages go to the selected chat when both phones are enabled.

## 23.90.18 — 2026-11-29

### Added
- **📱 Lite look** (⚡ Performance): no frosted glass or blurred wallpapers in cards, the phone and dialogs — the browser repaints them on every scroll. Colours, pictures and block views stay. "On phones" (default), "always" or "never".

### Changed
- **Faster in long chats**, especially on a phone:
  - opening a chat: the longest freeze is much shorter, fewer needless style rewrites that woke up Tavern itself;
  - parsing a HUD block is several times faster, with the same result;
  - building the request: summaries of old turns are remembered and computed in the background, and only those that fit in the context are used;
  - while streaming, the unfinished reply is rebuilt at most every 1.5 s (3 s on a phone) and not before [HUD appears;
  - old cards come back after scrolling stops, not during it; fewer freezes after a reply ends and on "Show more".

### Fixed
- **The family tree no longer glues unrelated families together.** An entry about several people at once ("Ethan and Tessa: brother and sister", "Gavin and Ingrid: brother and friend") no longer makes each of them a relative — the card still shows it as one line.
- "Younger twin" from an outsider is a description, not kinship: when one person calls two people that, or the named person already has a twin. "His older/younger twin" works as before.

## 23.90.17 — 2026-11-29

### Added
- **📱 Whose phone.** A new setting: "the character's" (as before), "the user's", or "the user's and the character's" — two tabs, the second one "Phone · user's name".
  - On the user's phone the model writes only what others do: incoming messages, calls, things sent. The user's own messages, photos and notes appear only if the story showed them or you wrote them yourself. The same goes for regenerating the phone.
  - With "the character's", a phone the model wrote to the user is not shown, not carried to later turns and not shown to the model — the character's previous phone stays.
  - With "the user's and the character's", the user's phone carries over between turns even when the model leaves it out; one written into the main phone by mistake moves to the second tab.
- **🔗 Phone-ST link.** If the Phone-ST extension (the user's phone) is installed, HUD takes from it:
  - chats — into the user's phone, as Phone-ST shows them, with photos and unread marks;
  - the wallet — balance, currency and operations; older turns show the balance as it was then;
  - spending and income — into Daily life (with "the user's").
  - The model then doesn't write the user's chats and wallet — a shorter request; the instruction gets one line about Phone-ST tags. With "the character's", the character's phone repeats the user's SMS with them word for word.
  - HUD writes nothing into Phone-ST. The box is "Take chats and wallet from Phone-ST".

### Changed
- **Phone settings have their own "📱 Phone" subgroup** with sections Owner, Screens, How it opens and looks, Writing as the player, Other people's phones. Magic and the medieval casket are separate subgroups, each shown only in its era. Turning the phone off dims its settings.
- Changing "Character not in the scene — phone" redraws the cards at once.

### Fixed
- The icon of "Keep only the cards near the screen built" no longer shows as a box on Windows 10.

## 23.90.16 — 2026-11-28

### Added
- **Edit one item at a time.** In edit mode (✎), tapping a secret, Chekhov's gun, promise, news item, rumor, economy line, contact or casket record opens just that item, not the whole list. A switcher on top lists the other items by their opening words, plus "Whole list".
- **Secret window.** The secret itself, "How damaging" and "How far it has spread" as buttons; "In the know" is a card per person with a "How they learned" field:
  - "🗑 Remove from secret" removes the person together with how they learned it;
  - ✕ next to "How they learned" erases only that; the person stays;
  - "In the dark" is a list of names with ✕, "Who was misled" holds who and what they believe instead of the truth.
- **"Meanwhile" can be edited.** Tapping an entry opens it: who, where and when, what is happening, what they know, what they don't, what they suspect. Each field has its own 🗑, and the bottom one deletes the whole entry.
- **Phone look.** In the Settings app:
  - ready themes (Midnight, Mint, Amber, Lavender, Ocean, Graphite, Forest…) and bubble palettes;
  - bubble style: classic, with a tail, round, square, petal, outline, glass, comic;
  - "My presets": save the phone's look and bring it back with one tap;
  - lock screen clock: size, weight, colour, date on the screen;
  - wallpaper dimming and blur, separately for the lock and home screens;
  - custom bubbles for a single chat;
  - home screen: tile order and a dock at the bottom for up to four apps.

## 23.90.12 — 2026-11-28

### Fixed
- Maps: the Traffic and Where am I buttons no longer drift past the map edge or stretch, in the floating phone too.

## 23.90.11 — 2026-11-28

### Added
- **📲 Phone on a button.** The "📲 Open the phone" setting: in the HUD tab (as before), by a button and in the tab, or by a button only.
  - A floating button at the window edge raises the phone over the chat, as if the character held it up in front of them. Close it with the cross, a tap outside the phone or Esc.
  - The button can be dragged: its place is remembered separately for narrow and wide screens, and "Move the button back to the edge" returns it. It does not sit on top of the Phone-ST button.
  - The phone is the one chosen in "Character not in the scene — phone"; with "both" the window has an owner switch. The badge on the button counts unread chats.
- **Phone wallpapers.** In the Settings app: your own wallpaper for the lock screen and the home screen, separate for each phone owner. The picture is shrunk and kept in the chat.
- **📞 Player calls.** "+" → call:
  - "Call" — with an optional topic; the model writes a short conversation at once.
  - "Live call" — a call screen: you speak yourself, line by line, and the character answers each one.
  - The model decides whether they pick up. The call becomes a row in the call log, and a tap opens the transcript; it stays in its swipe and goes, shortened, into the next reply.
- **X-ray: narrow and tight.** The HUD reads narrowness ("narrow", "barely fits") and tightness ("so tight", "clenching around his cock", "walls squeezing around the shaft") from the scene text — in "lb:", "an:", reactions, the pose and orgasm readiness.
  - Only for the vagina and anal. A narrow canal squeezes what is inside along its whole length; a tight ring at the entrance pinches the shaft, clenches in time, and the entrance rim drags after the shaft on the way out.
  - The row caption gets a "narrow" or "tight" plaque ("very …").
  - "A narrow strip of hair", "tight nipples", "her small hand" and "a narrow throat" do not count.
- **👤 Gender is its own field.** For every character and the player the model writes "Gender" every turn — "m" or "f", as required as clothing. The gender used to be a letter at the start of "Appearance", and the model often skipped it.
  - The card shows "Gender: man" or "Gender: woman". The HUD also uses it to decide who can have a cycle and a pregnancy, and which silhouette to draw.
  - The field can be turned off in "Fine tuning".
- **👬 Male pairs** (Intimacy, off) — for roleplays where a man is with a man and the player is a man.
  - The prompt sends nothing about female anatomy for the player: no cycle, pregnancy, postpartum, breasts or wetness in intimacy — a penis and an anus instead. The card, the diary ("About him") and the live details treat the player as a man.
  - A character gets an "Anus" line in "NSFW" when they are taken from behind (anal, fingers, tongue, a toy or a pose from behind). Written out of place, the line is not shown. X-ray reads it as the canal from behind: the place, "narrow" and "tight", blood.
  - Off — the intimacy block as before, with no anus.

### Changed
- **Contacts, Search and Maps look like real apps.**
  - Contacts — alphabetical with letter headers, your own card on top, Favorites — people with a chat (a tap opens it). A tap lifts the row, like a pill in the card.
  - Search — a search bar, shortcuts and recent queries.
  - Maps — a drawn city with blocks, a river and parks, pins by kind of place, "You are here", a filter by kind and traffic, a sheet with the list of places; tapping a place draws a route to it.
- **Rumors — an anonymous social feed.** "People say" — rumor cards with "Believe it" and "Doubt it", "Online chatter" — posts with like and repost; "Hot" lifts what is discussed most, and the header shows "nearby" and "online".

### Fixed
- X-ray: no more gap at the entrance where the shaft showed through — the wall tissue starts right at the labia, and the wall edge above the shaft is soft instead of a hard cut.
- A chat with the player saved in contacts by surname no longer turns into a group and no longer loses "Call".
- An open chat in Messages no longer shows a second header.
- Diary: the entry about the player is labelled "About him" for a man and "About her" for a woman; if the gender is unclear, "About the player". It used to always say "about her".
- Phone: a message written as "[Name] text" or "[Name] -> [Name]: text" shows the sender's name instead of "Unknown" with the bracketed name in the text. The edit window no longer hides that name.
- Phone: a message can be deleted completely — 🗑 in the edit window. It goes from every turn where the model repeated it. A message erased to nothing is deleted too.
- A male character's card stays male in intimacy too: no breasts or lubrication in "NSFW", a male silhouette, underwear and x-ray. One gender for the whole card — manual, label, kinship, name.

## 23.90.10 — 2026-11-27

### Added
- **✍️ Writing as the player.** The player has no phone of their own: they write in the character's phone, and the screen is the character's, so your bubbles are on the left.
  - **In the chat with you** (Messages) there is a "Message…" field with your avatar, "+" and send; Enter sends. The chat is recognised even when the character saved you under another name in their contacts, such as your surname.
  - **The pencil in Messages** opens "Who to write to": the phone's owner (a chat in Messages), or any HUD character or another name (a chat in Intercepts with an input field, "💬 Chat"). Your own chats also show with the Terminal, Transcript and Reels intercept views, as a phone below them.
  - **"+"**: voice (length from the words), photo, video, a call (the model decides whether they pick up) and a poll in group chats.
  - **Your own picture**: Photo offers "Description" (a tile, as before) or "My own picture" from your gallery, with an optional "who or what is in the photo" ("this is me"). The picture is compressed and stored in Tavern's files, and the model sees it — most models understand photos and memes. Without a description the model writes a short one itself, and later turns know what is in the shot. If the model or source does not accept images, the reply is based on the description.
  - **Long press on a bubble**: under the reactions, Reply (a quote above the field), Forward (to any of your chats) and Delete for your own unread message.
  - **The reply**: your line goes into the latest HUD right away — no new chat message — and the model writes the reply in a separate request after a pause while you are not typing, so two or three messages in a row go as one question. "… is typing" shows above the field, and the reply appears one message at a time. The character may not answer, leave you on read, or call back. No reply within "Wait for a reply" shows "No reply came · Retry".
  - **Swipes**: the chat stays in the swipe where it was written and goes only into the next model reply, as a "between turns the player was texting" note, also when the HUD comes in a separate request. Regenerating this turn's HUD or phone does not erase it.
  - **Settings** (What the HUD shows → next to Intercepts): what the model sees when it replies — card, persona, HUD, lorebooks, how many history messages, token limit, pictures and "into the next reply".
- **Trust: "All the way to …".** When the model wants to raise a relationship by several stages, a button next to Allow opens them all at once.

### Changed
- **Trust stages.** A "[held: stage]" mark tells the model to keep the number at the top of the open stage; a first meeting exactly at the top of a stage is not yet a request to go higher; a big drop closes the stages above at once, not after a redraw. In the model's snapshot the player is always first in the trust line.
- **A contact saved by surname or first name** ("Smith" for "Vera Smith") is no longer marked as a fake name; Contacts shows the full name under it.

### Fixed
- In the phone and intercepts, "User", "{{user}}" and "<user>" from the model become your persona's name — in the chat name, sender, recipient and participants. Before, such messages also sat on the right, like the owner's own.

## 23.90.9 — 2026-11-27

### Added
- **"📱 Character not in the scene — phone"** (What the HUD shows → 📱 Personal phone). Three options:
  - **"Still theirs, off-screen"** — as before: the phone stays with the card's character, and people text and call them while they are away. The model is now told this directly.
  - **"Of whoever the story follows"** — the model writes the person the story follows as the owner, exactly as their card name. The HUD takes that person's location for Weather and Maps and their body for Health from their card. Each owner has their own phone: chats, contacts, wallet, notes and logs build up across turns separately. While the character is away, the model also sees their phone as it was left and continues it when they come back.
  - **"Both"** — the character's phone lives off-screen, and while they are not in the scene a "📱 Phone · Lena" tab shows the phone of whoever the story follows. While the character is away, the phones take about twice as many tokens.

### Fixed
- When the model does not name the phone's owner, the phone is no longer labelled with the first person in the scene: the fallback owner is the card's character. The first person in the scene is used only with "Of whoever the story follows" while the character is away.

## 23.90.8 — 2026-11-27

- **Names are compared as before again.** In 23.90.5–23.90.7 “Yan” and “Yan Kowalski”, “Kim” and “Kim White”, Kim and Kim Possible, “Anna” and “Anna Lee” counted as different people, and Russian case forms of names such as “Anna Li” were not recognized. A character named just “Yan”, “Kim” or “Min” was not found in the text. Now such a word counts as a surname only when the rest of the name looks Korean or Chinese: “Kim Minsu” and “Min Yoongi” are still Korean names, while “Kim White” and “Yan Kowalski” are not.
- **Shared surnames and given names.** Park Minsu and Park Minsuk, Zhang Wei and Zhang Ming, Aoi Tanaka and Aoi Yamada stay separate people, and case forms of the same name are recognized. A single word (“Kim”, “Aoi”) picks nobody only when two people in this chat have it in their full names.
- **Switching chats.** Pairs such as “Yan” and “Yana” and shared surnames from one chat no longer block case forms in another.
- **Japanese surnames with “ё”.** “Yoshida” written in Cyrillic and other surnames with “ё” and “й” are recognized.
- **Small chance of conception.** Protected sex on a “safe” day (below 0.5%) is no longer rounded to zero: the dice use a 1% threshold and the card shows “<1%”. Exactly 0% (“conception is impossible”) still never results in pregnancy.
- **Undoing a sex correction.** If the number of HUD blocks in a message has changed, Undo leaves that message alone and does not put a record into the wrong block.

## 23.90.7 — 2026-11-26

- **Character and player cards in Yami Kawaii Creamy Light.** Each row takes the height its contents need. Labels stay with their values, and the list scrolls to the last field.

## 23.90.6 — 2026-11-26

- **Chinese and Japanese names.** Zhang Wei and Zhang Ming now get separate cards, as do Aoi Tanaka and Aoi Yamada. The HUD uses full names written in Han characters or kana and recognizes common surnames in Latin and Cyrillic spellings. Each character keeps their own trust, avatar, phone contact and inventory across turns.
- **Grouped entries.** The HUD separates names in entries such as “田中葵、山田葵” and “张伟，张明”. It recognizes full names in Han characters with or without a space after the surname.

## 23.90.5 — 2026-11-26

- **Trust toward the player.** The player stays first when opening a card and after approving a trust stage, including when the model groups several people in one entry. Trust changes, reasons and scars also show the player first. Other people keep their order.
- **Korean names.** The HUD distinguishes people who share a surname or a given name, such as Park Minsu, Park Minsuk and Lee Minsu. For recognized Korean surnames, cards, avatars, phone contacts and encounter records use the full name. Appearance and inventory carry over to the right person on the next turn.
- **Off-screen pregnancy tracking.** After a positive test in the HUD, the model is prompted to track the pregnancy in `Prg` from that turn. While nobody in the story knows, `knw` is set to `nobody`. Once the field names someone who has found out, the secrecy reminder stops.

## 23.90.4 — 2026-11-26

- **Scars and trust.** A “More” button appears at the fourth entry in lists of permanent marks, trust scars, trust changes and their reasons. Each list expands independently. On wide screens you can also scroll a collapsed list. The Kintsugi bowl and Patches heart stay visible.
- **Protection detection.** The HUD now recognizes descriptions of protected sex in the encounter’s ending when calculating the in-game conception chance. It distinguishes unprotected sex and condom failure, and honors an explicit “none” in the Protection field. At 0%, even a roll of 1 gives a negative result.
- **Saved rolls.** When the HUD previously missed a protected encounter, it can correct the stored chance and threshold while keeping the original die roll. This applies to a single round with a negative result, no other encounters in the same conception window and no manual override.

## 23.90.3 — 2026-11-26

- **Trust notifications.** A red number badge appears only on the character’s tab at the top of the HUD. It counts relationships awaiting approval to advance to the next trust stage and disappears after the last decision.
- **Trust stages.** Approving a stage or toggling the lock updates the trust section in place. The selected row keeps its position. On narrow screens, an expanded list of four or more characters stays open, even after several approvals in a row.

## 23.90.2 — 2026-11-26

- **Manual sex correction.** In the pregnancy, menstrual cycle and postpartum sections, click the pencil, section icon or title to open the correction dialog. This works across all 16 layouts and when the cycle is paused, on both character and player cards.

## 23.90.1 — 2026-11-26

- **Manual sex correction.** Select ✎ in the cycle, pregnancy or postpartum section. The dialog shows the character’s name and the selected section. “Delete” records the character as male in this chat and removes all three sections from their card. The HUD clears related entries from its archive, memory and model input. “Keep” records the character as female and keeps the sections. Close the dialog with × or undo a saved choice with ↶. The existing pregnancy trash button still removes a single pregnancy without changing the character’s sex.
- **Trust notifications.** A white bell on a red badge beside a character’s name counts trust-stage advances waiting for approval. Each approval lowers the count by one. The badge disappears after the last approval. The card keeps its scroll position and the expanded character list stays open.

## 23.90.0 — 2026-11-26

### Added
- **"👥 Character cards: main characters only"** (What the HUD shows → 👤 Characters). Only the character of the card (in a group chat, each member) and those you list in "➕ Also" get a card. Everyone else lives in the prose, relationships and memory but gets no card: the model doesn't create one, the HUD hides extra ones, and they don't go into the snapshot for the model. Fewer tokens and less confusion when there are many NPCs. If the card is a narrator or a whole world, list the heroes in "Also".

### Fixed
- **A cycle and a pregnancy only for someone with a uterus.** For a man the HUD no longer shows a cycle, a pregnancy or postpartum, doesn't carry them over from earlier turns, doesn't roll the conception dice and doesn't send them to the model in the snapshot. The HUD takes the sex from the "M/F" mark in "Appearance", from the sex the person already had in this chat, from other people's "Relationships" ("Ian: husband"), the role and words about the person, and without those from common names and pronouns in the card and the persona. By a name or the card alone only the cycle is removed; when the signs disagree nothing is touched. Omegaverse, mpreg, trans and intersex characters stay as the model writes them.
- **A wife's pregnancy no longer goes to her husband.** The prompt says it plainly: a pregnancy belongs only to the one who carries the baby; the father is named in "fa" and gets no pregnancy of his own. A hidden "pregnant" fact recorded for a man earlier no longer reaches the model.
- **"Yan" and "Yana" are two people.** Name matching took "Yana", "Ivana", "Alexandra", "Evgenia" for case forms of the male name, and records of one HUD merged: the man got her cycle and pregnancy, she got his items. Now people with such names who stand in the same HUD stay separate (in earlier turns too), and namesakes marked "M" and "F" get their own cards. A case form without such a pair is recognised as before.
- The "M" or "F" mark in "Appearance" is required every turn: it tells the HUD who has a cycle. "M-shaped scar" is not a mark.

## 23.89.99 — 2026-11-25

### Fixed
- **Factions and reputation are groups only.** A university, a workplace, a country, a clan, a family as a whole — not a single character. The prompt says so outright, and a row about a character, the player or a child ("Mark Grey", "Mark and Anna") is removed by the HUD: from new replies, from earlier rows, from the card, from the archive and from what the model sees. How one person feels is in their trust and relations.
- **One person disguised as a group.** "The Grey family (Anna Grey)" and "The Grey family (Mark Grey)" are one "The Grey family": names in brackets are cut, rows of one group are merged and the last one stays. A lock put on the old name holds the new one too. A surname ("Grey"), "Mark's clan", "Mark and his people", "Guard (northern)" stay.

## 23.89.98 — 2026-11-25

### Changed
- X-ray distinguishes who leads the movement. The face profile, tongue and hands have been redrawn. The fist shows four curled fingers with the thumb resting across them.
- **X-ray: touch on the outside** — a tongue and fingers on the clitoris and folds move in their own way, not as thrusts, and the tempo under the scene counts them separately. A woman's hand is slimmer (in scenes of two men it stays as before), semen in anal follows the bend, and the pills are readable under a light Tavern theme.
- HUD block selections survive sync and update open cards immediately. Memory keeps separate events that start with the same words.
- **The HUD in a separate request arrives as a stream.** "Wait for a reply" measures how long the model stays silent, not the whole reply: the HUD used to cut a long reply off after 6 minutes, and the provider's log showed "499, client closed the request". The notification shows whether the model is thinking or already writing and for how long. If the provider cannot stream, the request goes as before.
- **Exact data: as much as there was in the story.** Memories, lines, facts, events of the day, secrets, promises, items, schedule, marks, spending and the calendar are no longer pushed to "three or more", so the prompt does not nudge the model to invent or rewrite. Key thoughts, news, rumors and comments work as before.
- **Compact values do not shorten what is already recorded.** For exact data the size applies to new entries; earlier ones keep their words.
- **The diary is kept by more than one character**: up to two authors per turn by default, each writing only about what they know themselves. Intercepts and news are the off-screen life of the world, not a retelling of the turn.

### Added
- **A reputation lock for factions.** While it is on, the group's number, attitude and reason do not change, whatever the model writes.
- **"🔢 How many per turn"** (What the HUD shows → Fine tuning): diary and body diary authors, intercepts, chats with new messages and news. 0 means no number.
- **The Nursery for children who were there before the story.** "🧸 Open the Nursery": by itself (after a birth or when there is a baby in the story), only after a birth, or always.
- **"🤔 Reasoning" for separate HUD requests** (How the HUD is made → HUD regeneration): "less", when the model thinks for a long time and never gets to the HUD.

### Fixed
- **Past events are not replaced.** If the model retells the log of the day, what was recorded stays as it was and is not pushed out. Characters who return to the scene keep their items, memories, marks and fears. Entries removed from memory do not come back after a reload. In a separate HUD request memory entries in the snapshot are numbered as in an ordinary reply, so the model edits the entry it meant.
- **Settings on Android.** A change is saved at once when the tab is closed or put in the background.

## 23.89.97 — 2026-11-24

### Fixed
- **The "Did anyone notice" dice see the people in the room again.** The model adds a pose to the place — "room 12, kneeling by the chest", "room 12, in an armchair by the fireplace" — and the HUD took poses for different rooms, so nobody was nearby. A pose or an object in the room no longer changes the place.
  - Not nearby: someone in the corridor behind a closed door, outside the house, on the way to it or in another room of the same house. An open door doesn't separate people.
  - "(room 12)" in brackets is the same place.

## 23.89.96 — 2026-11-24

### Fixed
- **Social exposure: the chance with any dash.** "0 - …", "0% — …" and other dashes (en dash, minus, double) are understood at the start and at the end, with "%" and without. A chance in brackets is found with a remark too: "(chance to notice: 85%)", "(0% — the garden is empty)", "(chance 80% for Anna)"; the remark stays in the text, and a range "20–30%" reads as 25%. "3rd glass" written with a hyphen in Russian, "2-3 people" and a time "20:15" are no longer taken for a chance.

## 23.89.95 — 2026-11-24

### Added
- **The HUD like the Tavern theme.** Customization → a "Like the Tavern" button under the themes: the HUD takes colours, accent, borders, glow, blur, font with its size and rounded corners from the SillyTavern theme.
  - It looks at what the theme really draws: the message background and border, the colour of quotes, the corners. Many themes paint all that with their own CSS and leave the variables at the factory values.
  - Switch the theme in Tavern and the HUD follows. Fields edited by hand stay yours. This doesn't count as an edit: no separate look is created for the chat, and the reading doesn't go to other devices.
  - Text stays readable: dim text gets slightly lighter (darker on a light theme), outgoing phone messages adapt to their text. The card background never turns light on a dark theme; on a light one the card and the views are light.
  - Leave for another theme and your own font sizes, corners and border come back.
- **"Step forward"** next to "Step back": bring back what was undone.
- **Card corner rounding and card border** as fields of their own in Customization, with an "as in the theme" button. Theme files carry them too.
- **Erotic dreams.** A label and colour of their own in every dream view, recognised by direct words and by description. Coercion is a nightmare; if anyone in the dream or the scene is under 18, there is no label; none either when the intimacy hints are off.

### Fixed
- **Dreams in the plain view** carry the type label and colour like the other views. The Russian word for "moans" no longer counts as "drowns" and doesn't turn a dream into a nightmare.
- **Own theme:** its rounding and border no longer linger in the next theme.

## 23.89.94 — 2026-11-24

### Fixed
- **Phone: notifications and the chat list work like a real messenger.**
  - Read messages no longer hang as notifications. The model marks a message read on a later turn, but carrying chats over from past turns kept the first "unread" mark, and the counter and notification card stayed for days.
  - A reply in the chat, or a read message further down, means the chat was opened, so everything above it is read. Your own "unread" (the other person hasn't read it) is not a notification.
  - The notification time is the message's own time. It used to take the first "hh:mm" in the line, which can be in the text ("Meeting at 09:15…"), or the time of another message.
  - Notifications go newest first counting the day: yesterday's 23:50 sits below today's 08:00. Yesterday's says "Yesterday, 23:50", older ones show the date.
  - In the chat list a chat from yesterday says "Yesterday" and an older one shows the date, not bare hours as if it were today.
  - A draft that was later finished and sent no longer stays in the input field. The preview shows an unsent draft as "Draft: …" and a deleted message as "Message deleted".
  - A chat you read also leaves the lock screen. Intercepts count time and unread the same way.

## 23.89.93 — 2026-11-24

### Added
- **First time.** The HUD knows a person can be a virgin: "Number of partners: 0" (the model writes 0 and keeps it until their first time in the story). In the card, a "🌸 virgin" plaque sits next to the zero. The player has no "Number of partners" — the HUD learns their virginity from appearance, physiology, status, the Tavern persona description and what the model writes in the scene ("rdy: virgin"); the past tense ("she was a virgin") no longer counts. The player card has its own "Experience: 🌸 virgin" line until the first time; with "all fields, like characters" it sits in the partners line, as for characters.
  - The first time, living details prompt the model: for him, it is hard to hold back and the edge is closer (the body reacts from 40, not 60), at the edge he can't last; for her, pain at first or none, sometimes a little blood. For both, nerves and unsure hands.
  - After the first time, for her an ache when she sits or walks, or only the feelings; for him, the feelings. The person colours it: a first time may not have been wanted.
  - Pain is decided by a dice roll when the scene starts, the ache afterwards when it ends; what the scene text says outright ("it hurts", "doesn't hurt at all") beats the dice. The first time is recognised even when the model already rewrote the zero to one in the first turn of the scene, and it does not repeat if the model forgot to rewrite it.
  - Settings → Intimacy: "🌸 First time" and the chances of pain at first and afterwards (70% and 50%; without pain at first, an ache afterwards is half as likely). Fine-tuning of the notes has "first time" and "after the first time" on their own.
- **"Did anyone notice" dice — only those nearby.** It is rolled for those in the same room: the same kitchen, the same café, even if one is at the window and the other at the counter. Someone from a parallel scene — another city, house or room — does not roll. Place unknown — rolls, as before.
- **The player first in trust and relations.** In a character card you are always at the top of the list — at 90 or at −80; the rest keep the model's order. In every view, the address book included.
- **Dice for the player too.** A "🙋 Dice for the player too" box (off by default): your hero is among those who could notice, if in the same room. If they noticed, the model learns it, but you play the hero's reaction.

### Fixed
- **"Remember forever" window:** the "Tokens for the model reply" field was a white browser box even on dark themes — now it matches the window like the other fields, with a highlight while typing.
- **"Who knows what" without jumps.** "Mark" and "no" in "came up in the argument" and "undo" no longer rebuild the whole Memory tab: only the grid updates, the scroll stays where it was, opened rows stay open, and the number on the tab badge goes down at once.
- **Goals: "nc" in one part.** The model wrote "nw: …; sn: …; lt: nc" — the long-term goal had not changed — and the card showed "Someday: nc". Now the earlier long-term goal is filled in, even after dozens of turns of "lt: nc" in a row; the same for any part of a labelled field of characters, the player and babies (in the phone and the world, "Max: nc" stays text). Replies already in the chat are fixed when shown.
- **Social exposure with the dice.** With the dice on, the model writes the chance at the end: "white knuckles (35%)". The block view did not find it, and instead of the eye, mask or bar there was plain text with "(35%)". Now the chance is found at the start and at the end ("(35%)", "— 35%", "[chance 35%]"), and the same chance goes into the roll.

## 23.89.92 — 2026-11-23

### Added
- **You choose what goes into the summary.** Settings → Token savings → "📋 What goes into the summary". The [HUD_SUMMARY] is the short recap the model sees instead of the full HUD for older turns. It used to hold only what was built in: date, time, weather, who is where, the event of the turn and what is new. Now the "What goes into the summary" line shows what is in it, and a tap opens everything the HUD has as tick plaques by section: scene, characters, player, memory, diary and dreams, phone and letters, old times, companions, nursery, fight, world — over two hundred items. Tick clothing, thoughts, illnesses, relationships, facts or news, and they go into the summary of every older turn.
  - Sections are folded so there is no long scroll: tap a name to open or close it, and the name shows how many items in it are chosen.
  - On top, an example summary of the last turn of the open chat, as a card and as the line the model sees, with its token cost next to the full HUD's. It changes as you tick.
  - Untouched, the summary is exactly as before. the "As it was" button on top brings back the basics; "Untick all" means no summary at all, as with "Remove old HUDs completely".
  - Whatever is turned off in the settings does not go into the summary and is struck through in the list: fine-tuning, blocks (diary, phone, world…), illnesses, body state, pregnancy, cycle, intimacy details, and everything intimate when the intimacy prompt is "never". The same for player fields the model does not write without "all fields, like characters".
  - Clothing of characters and player goes as one part; the last day-log line does not repeat the Event; illnesses and the watch read as words ("cold — stable, 60%", "sleep 00:40–07:10, steps 4200"), not codes.
  - The summary card in the chat shows the chosen items on their own lines.
  - Old HUDs parsed for these items are kept in the browser: in a long chat the first send after a reload does not parse them again.

### Fixed
- **Summary card:** "late evening", "early morning", "deep night" are the time of day in the header, not a stray line at the bottom.

## 23.89.91 — 2026-11-23

### Changed
- **Archive: long lists are folded everywhere, newest first.**
  - In "Relations" every person shows the two latest statuses. Earlier ones hide under an "earlier N" pill and are drawn only when you tap it. A path of 200 changes used to run as a wall and made the tab heavy.
  - The "Atlas of places" shows places in portions like the other tabs: 10 places, then "More", "Show all" and "Collapse".
  - In "Statistics" the mood per character shows the last six changes, earlier ones under "earlier". Characters beyond eight no longer vanish; they are under "More".
  - The trust card shows the last six reasons, the rest under "More". Older reasons used to get lost.
  - An open "More" says "Collapse" in its header. A long open list also has a "Collapse" button at the bottom, and after it the header comes back on screen. The same goes for "Who learned it and when", "Thread history" and the pregnancy log.

## 23.89.90 — 2026-11-23

### Changed
- **Companion wounds as a list, like in the character card.** Instead of a single word "wounded", every wound, illness or breakdown gets its own card:
  - what it is and where on the body;
  - the stage by colour: fresh, worsening, stable, healing, healed;
  - a "how far it has healed" bar;
  - when it heals, how to treat it, symptoms;
  - whether it will leave a scar.

  Under the wounds — **"Scars"** from old wounds: what, where and how it was got. It fits every companion view: tiles in the card, pixels in the tamagotchi, rows in the classic view. A robot or drone shows "Breakdowns" and "Repair marks". The "wounded" badge in the card now comes from the wound list and names what hurts on hover.
- **The model writes companion wounds separately.** "Condition" is just how it feels in a phrase; wounds get their own field, scars too. Both can be turned off in the deep settings. In the medieval era with "Wounds without antiseptics" a wound also has its danger and when it will show; an old horse wound entry shows in the same list. The pencil edits a companion wound by its labels.
- **Scene and weather:**
  - in March the meadow has melting snow patches with thawed spots, the stream runs from under a drift, and snowdrops stand in place of tulips;
  - the Christmas tree garland, pumpkin lanterns and fireworks glow above the night darkening;
  - cloudy weather has clouds drifting across the sky, fading with the sky in the evening and warming at sunset;
  - in the wind a street lamp swings its head on the bracket while the post stands;
  - in rain, snow and hail the kite lies on the sand, and a campfire put out by rain smoulders as embers;
  - crystals glow softly at night, without harsh white streaks.

## 23.89.89 — 2026-11-23

### Fixed
- **Living details: a rise is not held back by the pause.** One detail used to wait six messages, so orgasm readiness 65 → 85 → 97 in a row showed only the first step. Now a stronger step goes at once; the same step still waits. The same for hunger, stress and the rest.
- **"After" intimacy even when the model skipped phase 3.** Models often write "1 — empty" right after a scene. The HUD now remembers that intimacy was on last turn and still sends "after". After a time jump of more than a day it is not sent.
- **Indoor temperature, more precise.** "-10°C in the city" and "+24°C in Boston" no longer count as the room's temperature. A stairwell, a palace or a parquet floor no longer means the person is outside.
- **Illness is not "pain".** "Ill: empty" and nearly healed conditions (recovery 90%+) no longer give a detail. Flu or a cold goes to the model as an illness with its name, not as pain; a wound as pain with its zone. The sub-item in "Model notes" is now "pain and illness".
- **Desire means desire.** "Desire to sleep" and "nervous excitement" no longer trigger the intimacy detail. "Mns: empty" on a man no longer makes him a woman for the details.
- **A hickey with intimacy off** is skipped, and a plain mark next to it (a bruise) stays a detail instead of vanishing with it.
- **"Sticky" does not outlast a shower.** "Sticky" is suggested only right after intimacy and only while "After intimacy", aftercare or physiology mention no shower or bath. Later turns keep the soreness and sensitivity.

## 23.89.88 — 2026-11-23

### Added
- **Living details in intimacy** — its own checkbox under "Intimacy" and sub-items in "Model notes". Desire before the scene, with wetness for a woman and stronger at ovulation; a fetish in sight when something from the fetish list is on someone nearby; the body close to orgasm — only from 60 to 100, in three steps; a long scene (duration, rounds); a period, a pregnant belly and milk during the scene; "after" in the after-intimacy phase and for a few replies later. These go to the model only when the intimacy part does: "Always", or "Auto" while a scene is on; "after" unless set to "Never".
- **New living details:** thirst, tipsiness, fullness after a meal, heat and cold by temperature, all four cycle phases (period, follicular, ovulation, luteal with PMS before the period), pregnancy cravings, full breasts when breastfeeding by the time of the last feed, fresh marks on the body, adrenaline after a fight.

### Changed
- **Living details by strength and by scene.** Each person gets their strongest state, not the first on the list: severe stress beats slight hunger. States have three steps. Nothing out of place is sent: food in a fight, hunger during intimacy. The HUD spots a fight even without the combat block, from the words of the last messages.
- **The model invents the sign in the person's own manner.** The HUD sends the state, its strength and an example for scale only; a cold or reserved character lets only a trace show instead of blushing or biting a lip. Pain comes with the wound's zone when it is recorded. "After" is coloured by how it was for that person: the intimacy may not have been wanted.
- **Temperature indoors.** When the weather has two temperatures ("+19°C, +21°C in the bedroom", "−55°C outside the plane, +22°C in the cabin"), the indoor one counts. The outdoor one counts only when the person is outside.
- **Nothing that is turned off is sent.** A detail whose data is off is not written for the model: the pregnancy, cycle, body state, illness, combat or scene details block, the deep setting of a field or of the detail itself. On a swipe, details come from the HUD above, not from the reply being rewritten.

## 23.89.87 — 2026-11-23

### Added
- **A "Reputation" tab in the archive.** The whole history of every faction over the chosen stretch: a chart on its own scale, the standing and attitude now, the full path (+10 → +25 → +15), the first appearance and every shift with its reason and a link to the turn. "Grew" and "Fell" filters by the stretch's result; search by name and reasons.
- **Reputation as changes only.** The model writes only the groups whose standing moved this turn and new ones; nothing moved — empty. The HUD takes the other rows from the last turn and stores the full list in the message, so the model sees every number next turn. Reputation is no longer part of "World once a day".
- **Faction "How it changed" follows "Turns back".** The path inside the HUD covers as many turns as "Lists from past turns → Turns back"; with carry-over off — only the latest shift. The whole history is in the archive tab.
- **A "Living details for the player too" checkbox** in "Body and health". Off — body cues (a rumbling stomach, favouring a wounded side) and "so many days without food or sleep" reminders go to the model only for the characters: the player plays their own hero. The card shows everything as before.
- **"Who lives where" in the "Atlas of places".** A home is a dwelling in the address named after the person, an "own bed" or a "rented flat"; a family home after two nights, an unnamed one after three different story nights; an arrow means they moved, a dot means two homes at once, the rest are nights as a guest. The atlas key of a place is the named dwelling or building, not the street, floor or district.

### Fixed
- **An unchanged price is grey.** In the "Quotes" view a tile with no change took the theme colour — in a red theme it read as a drop.
- **Intercepts no longer double.** A turn where the model wrote a conversation with no messages sat next to the same conversation with messages as a separate empty tab. Now the same name on the same owner's phone is one conversation.
- **Energy and alertness don't rise on their own.** The model raises them only with sleep or a nap, coffee or another stimulant, and adrenaline; a lift from coffee or adrenaline is borrowed — when it wears off comes a crash below where they were.

## 23.89.86 — 2026-11-22

### Added
- **A token limit for every HUD generation.** The old fixed 3000 was often too little for thinking models; now you set the number yourself:
  - **"World holidays"** (and fairs), **"How it's celebrated"**, **holiday preparation**, **"Rules and power of the place"** — a "Reply tokens" field in the window itself, each window its own. 3000 by default, as before.
  - **"Save to Lorebook" → "Write with the model"** — a "Model reply tokens" field in the window.
  - **Assistant** — a 📏 field right in the question window, the same value as in the settings.
  - **Phone** — its own "📱 Phone token limit" under "HUD regeneration": the phone's ↻ no longer uses the whole HUD's limit. 8192 by default.
  - **0 everywhere means the response length from Tavern's settings** (Max Response Length for Chat Completion), including the HUD, music and requests through a separate connection profile.
  - **Under every field — what 0 means and how much you can enter:** windows and music up to 65536, Assistant up to 16000, HUD and phone up to 131072. Below 256 is raised to 256 (2048 for music).
- **"How it changed" for factions in every view.** The number's path (+90 → +95 → +97) and the last three shifts with date and reason were only in "Shields". Now they are in "Council hall" and "Greenhouse" too (the path shows at once, dates and reasons on tap), and in the medieval and enchanted views, in the plate's details.

### Fixed
- **A reply that ran out of tokens — the window says what to do.** It used to say "Did not work: No message generated" or "nothing found in the right shape". Now it says "the model returned nothing — it probably ran out of tokens (how many there were)" or "the reply was cut off at the token limit", and suggests raising the limit; reasoning counts too. The same in the lorebook window. For the phone, a cut-off reply suggests raising the "Phone token limit", not the HUD one.
- **Last night's sleep in plain words.** The model writes it in short English units ("4 h, 01:00; 3 nights: 13 h"), and that is how it showed. Now the Russian interface shows "4 ч, отбой в 01:00; за 3 ночи — 13 ч" and the English one "4 h, bed at 01:00". The model's own words ("went to bed at 03:20") are left alone. Daily life and the phone take the bedtime from "4 h, 01:00", and the "⚠ after 4 h of sleep?" warning is translated in English mode.
- **A missing horoscope no longer counts as a gap with "World once a day".** The model writes it only in the first HUD of a new day, and the completeness check asked for it every turn for nothing.
- **The chronicle and chat summaries without earlier versions of replies.** Swipes and regenerations left the old version of a reply in the chronicle, and it showed up as an extra turn with events that never happened in the story. Such versions are now recognised by the message's swipes and by time and are not counted as turns.

## 23.89.85 — 2026-11-22

### Fixed
- **The "Avatars in chats on narrow screens" checkboxes now agree in both places.** When the setting was changed in the extension panel, an open phone Settings app kept showing the old state, and the next tap there wrote it back. Now any change, in the panel or in the phone, shows in both places at once. Checked in a live SillyTavern: group chats, private chats and intercepts follow their checkboxes, and the choice survives a reload.

## 23.89.84 — 2026-11-22

### Added
- **The "Avatars in chats on narrow screens" setting.** In the phone settings — in the extension panel next to the phone screens and in the Settings app inside the phone. On — the other people's faces show next to incoming messages on a phone and in a narrow chat column; off — nowhere, the name is written above the bubble. While it is on, three checkboxes choose where: in group chats, in private chats, in intercepts. Everything is on by default. It applies at once, without redrawing the cards. On a wide screen avatars always stay.

## 23.89.83 — 2026-11-22

### Added
- **Streaks and day details in "How much you roleplay".** Under the card's tiles are streaks: how many days in a row you are playing now (today can still be ahead, so a streak holds from yesterday) and the best streak with its dates. Each day in the bars now opens with a tap: how many of your messages, replies, swipes and HUDs there were, from what time to what time you played, which models replied, which characters replied (when there are several), how many tokens the replies had and how long a reply took on average. SillyTavern keeps the model, tokens and generation time on every swipe, so the details show for older days too.

### Fixed
- **Avatars in phone group chats.** On a narrow card the faces next to incoming messages were hidden in every conversation. They stay hidden in private chats, but in a group they are back, so you can see who is writing.
- **The group name in the phone.** When a group name matched the card prefix (the group "The Lanterns", the card "THE LANTERNS  Name") and the prefix was among the character's avatar names, the phone took the group for the character itself and named it with a list of participants. Now the prefix in avatar name lists is ignored, and the group keeps its name.
- **The character's name in "Does not know".** When a card name starts with a capitalised prefix ("THE LANTERNS  Name"), the "Redacted", "Blind spot" and "Puzzle" views showed the prefix's first word instead of the name — "THE can't see". Now they show the name itself. The same is fixed for the vertical name in the header and the signature under quotes.

## 23.89.82 — 2026-11-22

### Added
- **"How much you roleplay" in the archive statistics.** The Statistics tab has a new card: how many generations an average day of play takes — first your messages and the characters' replies, then swipes, then HUD as separate requests (when the HUD is written separately or was regenerated), then everything together. Below it, bars for each day of the last two weeks of play show how many of your messages, replies, swipes and HUDs there were. The day comes from the send date, and each swipe has its own. The card greeting and alternative greetings are not counted. A separate HUD now remembers the time of each of its generations, so new turns are counted exactly and older ones approximately, from saved HUD versions; the note under the card says so.

## 23.89.81 — 2026-11-21

### Changed
- **Lettering in the new World views matches the rest of the medieval look.** In Place rules, Honour, Faith, Household and Courts, descriptions and everything inside the expanded part used to be in a plain sans-serif. Now body text is in Georgia, headings and names in Cormorant Garamond, captions and labels ("Personal faith", "Charge", "If broken", "Loyalty · 72 of 100", room names) in small caps, and states ("strict in faith", "whisper") and the court's ruling in italic serif. On the "Town crier's bell" notices the text glow no longer blurs the letters. On a narrow card the Honour banner names no longer break mid-word.

### Fixed
- **Figures in the "Manor cross-section".** Every household member's neck was drawn over the tunic and spread into a blob on the collar; now it goes under the collar in an even line, and long hair falls behind the back. The maid in the linen room had her cap slipping sideways over half her face, and her braid lay over the collar as a dark patch at the neck. Now the cap frames her face evenly and the hair is tucked under it. The resident's capelet in the common room is the same on both sides.

## 23.89.80 — 2026-11-21

### Fixed
- **The owner's name on the Casket lid is readable** on light themes too: solid and dark, no transparency; on dark themes it is light, like the title.
- **Mounts and pack animals get tiles.** In the "Card" view a companion's load, stamina, fodder, tack, stabling and wound are tiles with icons, like condition and diet (the wound has a red edge); in "Classic" they get their own icons instead of a dot.
- **Delayed news in every news view.** In "Front page", "On air" and "Radio" how old the news is, where it came from and who brought it are no longer glued to the article as plain words: they get their own line with the pill, as in "Feed".
- **The trust stage in the lanterns** (the "Traffic light" view in the medieval era) takes the full width: in the lantern column its name was cut to "KIND…".
- **A child's legitimacy in the "Crown" family tree** is a third line on the name plate instead of pale gold on the trunk.
- **Compact health view:** the recovery percentage is no longer clipped by the bar and no longer looks struck through; it is in the bar's tooltip.

## 23.89.79 — 2026-11-21

### Fixed
- **Chapel windows and the key rack without an empty cell.** In the "Stained glass" view of Faith and the "Keys" view of Household the cards sit three to a row. When the last row had fewer than three, an empty grey patch was left beside them. Now the last card stretches to the end of the row: a single one takes the full width, a second one spans two columns. On a narrow card everything stays in one column.

## 23.89.78 — 2026-11-21

### Fixed
- **Charter texts in the Casket.** Each part is its own sentence: "…in the town. Grants: … Holds in: … Recognised by: the count's men." Before, the description ran into "Grants" without a full stop.
- **Mark's wound in the medieval sample.** The combat sample replaced Mark's Illnesses and injuries, so the wound's danger and the illness with its humour were lost in old eras. Now the combat wound shows "festering" and its timing, next to "overflowing bile" with yellow bile.

## 23.89.77 — 2026-11-21

### Fixed
- **Tabs scroll with the mouse wheel on PC.** Over the tab strip the wheel scrolls the tabs left and right (smoothly, quick notches are not lost); below the strip it scrolls as before. A touchpad's sideways swipe scrolls by itself, Ctrl+wheel is still browser zoom; if all tabs fit, the wheel leaves the strip alone.

## 23.89.76 — 2026-11-21

### Changed
- **HUD token limit goes up to 131072** (was 32768): creation, regeneration, ➕ and the retry after a cut-off. If the provider allows less, it answers with an error itself.

### Fixed
- **The "don't take" cross in the "Place rules and power" window** sits inside the pill instead of sticking out; the same in other lists without a date on the left (preparation, era holidays).

## 23.89.75 — 2026-11-21

### Added
- **Trust stages.** Trust now runs from −100 to 100 and is split into stages: "Sworn enemies", "Enemies", "Hostile", "Distrust", "Cold", "Wary", "Acquainted", "Fond", "Close", "Kindred". This extends the old "Trust", it is not a new block: every person in the card shows the stage name and a little ladder, in every view (Bars, Hearts, Shield, Rings, Traffic light, Spectrum, Orbits, the medieval lanterns and fantasy orbs). Below zero is hostility: a striped crimson bar, broken hearts, a shield with crossed swords, a ring running backwards, a fourth "enemies" orbit.
  - **Ceiling and "Allow".** Trust does not rise above the open stage: the model writes 64 while only "Acquainted" is open — the screen and the model's snapshot show 39, and under the scale there is an "Allow «Fond»" button. Stages open one at a time and only by the player; falling is free. After a big fall (two stages or more) the old closeness opens again only with permission. A pair's starting stage is the first number the model gave it.
  - **Lock.** The lock next to a person fixes trust and the stage: the model gets "Pavel: -70 [locked: Enemies]" in the snapshot and a short "do not change" note, and if it writes something else anyway, the screen keeps the fixed value and that is what goes out next turn. A pair the model forgot to write comes back from the lock. Removing the lock leaves the ceiling at the fixed stage.
  - **Settings.** The "🪜 Trust stages" checkbox (instead of "Trust locks"), "New stage: with my permission / by itself, on an event" and "✏️ Own stages" — your own names and thresholds; the HUD remembers them and the model gets them as a list in the trust description.
  - "What they think of you", the relationship map and the trust chart in the archive know about hostility and the ceiling.
- **"Did anyone notice" secret roll.** Under "Social exposure" there is a "Did anyone notice?" button. Until you press it, the dice is not rolled: neither the model, nor the HUD, nor you know anything. The roll is made for everyone nearby: the chance is the exposure percentage (or 35), higher when stress is at the ceiling and for those who trust the person. Someone who is not in the scene can be left out by tapping their name; if nobody else is in the HUD, it asks "Who was there?". The result stays under a haze until you want to look; you can flip it for each person ("noticed" ⇄ "did not notice") or cancel the roll. The model learns the result in the next reply as a hidden fact — who noticed and who did not. A roll can be made in a past scene too. The "🎲 «Did anyone notice» dice" checkbox.

### Fixed
- **Scroll stays put.** A button in a card (allow a stage, the lock, the dice, a block view) no longer shifts the chat: the message keeps its height while the card is rebuilt, and the scroll comes back unless you started scrolling yourself.
- **HUD regeneration leaves the rest alone.** Only the HUD card is updated: live widgets of other extensions in the same message stay in place; when a message holds several HUD blocks, the last one is replaced.
- **Place rules and power are no longer cut short**: a long rule, who is in charge of it and what happens if it is broken are kept in full.

### Changed
- **"Manor cross-section" knows more posts.** The room is still chosen by the household member's post, with a wider dictionary in Russian and English: storekeepers, cellarers and pantlers in the storeroom; coachmen, carters, ostlers and farriers in the stable; scullions, kitchen maids and bakers in the kitchen; pages, porters, ushers and cupbearers in the great hall; guards, men-at-arms and blacksmiths in the armoury; laundresses, seamstresses, nannies and wet nurses in the linen room; clerks, scribes, treasurers and bailiffs in the counting room. Russian posts are recognised in other cases and numbers too, and English ones in the plural. A post that is not in the dictionary (a falconer, a gardener, a physician) gets the "Common room": a person by the window with a bench.

## 23.89.74 — 2026-11-21

### Fixed
- **Factions and reputation in the Customization sample are invented.** Before, the sample labelled the tabs with the player's and the character's names from your chat and counted reputation shifts from its past turns. Now the sample has its own player (Sasha) and character (Lilian Grey), eight factions towards both and a past turn of its own, so the "▲ +15" arrows show. The rows follow the Factions setting: towards the player, the character or both.
- **Each era has factions of its own in the sample.** Medieval: the abbey, the booksellers' guild, the count's men, the «Lame Goose» inn, the fair and the watch; fantasy medieval: the guild of spell-binders, witch hunters, the order of forest wardens and the marsh coven; modern fantasy: the Garden Street coven, the magic oversight office, the night market and the Forest Street pack.

## 23.89.73 — 2026-11-21

### Added
- **Views for the medieval World blocks.** Place rules, Honour, Faith, Household and Courts each get two views in Customization → World blocks; the new one is the default and "As before" stays:
  - Place rules — "Town plan" (a map with marked spots; tapping a marker or a spot shows its rule) and "Crier's bell" (notices on a board, the rest under "Other rules");
  - Honour — "Roll of guild arms" (a banner for each circle) and "Chorus of witnesses" (what is said about each person);
  - Faith — "Chapel windows" (stained glass and the witchcraft accusation ladder) and "Vigil flame" (candles and a book of intentions);
  - Household — "Housekeeper's keys" (tags with loyalty) and "Manor cross-section" (a room for each post: storeroom, stable, kitchen, armoury…);
  - Courts — "Scales of the court" and "Tally of the suit"; an ordeal or a duel is still an order, a verdict is a ruling of the court.
  The sheets have the same background as the other medieval views: as transparent as the theme's blocks and blurred; entries on dark boards are a little denser.
- **Short first.** In the new views and in the other medieval and enchanted World views (Crier's scroll, Armorial, Chronicle panels, Board of decrees, Hearth gossip, Fair pennants and their enchanted twins) an entry shows the essentials, and the details open smoothly on tap and close just as smoothly. Long gossip shows two lines first. Tavern board notices start folded and open smoothly too.
- Tapping these blocks in the Customization sample leads to their view setting, from the new view and from the old card alike.

### Fixed
- **Holiday, fair and preparation cards** above the tabs are as wide as the "Where it may lead" twist card and no longer touch the theme frame.
- Honour: "ценят" (valued) counts as respect.

## 23.89.72 — 2026-11-20

### Fixed
- **Humours live inside Illnesses and injuries, like a wound's danger.** The separate "Physician" card in the World tab is gone: an illness in the character card shows a drop in its humour's colour (blood, phlegm, yellow or black bile), and the physician's remedy goes to the treatment. Same toggle ("🩺 Humours"), and it no longer needs the World tab. The Customization sample and ✎ editing show the humour on an illness.

## 23.89.71 — 2026-11-20

### Changed
- **Medieval views get the same background as the other blocks.** Casket and World sheets and the Tavern board keep their own colour but are exactly as transparent as the blocks in the theme settings, and blur what lies under them. The World section no longer lays its own backing under a sheet: two layers made it almost solid. Entries on a sheet (news, rumours, letters, charters, notes) are a little denser than the sheet so they stand out. Sheets that are dark by design stay at least 80% opaque on light themes so their light letters stay readable.
- **Holidays, fairs and preparation use the theme colour.** The "World holidays" window, the calendar button, the preparation cards and the "Yes, generate a preparation" button are no longer lilac; the buttons stay light with any accent.

### Fixed
- **"Not allowed" in Daily life** no longer drifts up and gets cut off in the timer strip; the badge is dark red with white letters instead of gold on white.
- **"World holidays" window:** the "every year" date, the holiday description and captions are readable: Tavern made bare small text pale.
- **The "Settings for this spot" menu** in Customization has no dark shadow under its letters.
- **Relationship graph** on light themes: the "Links", "Whole tree" and zoom buttons are light, node captions ("sister · Mark") lose the white shadow and are denser, family names are brighter.
- **Memory and Daily life:** pale captions are denser (the secrecy grade, names in the secrets header, "in force", "ate", "shower", empty timers); on light themes "kept", "overdue" and the secrets grid states are deeper, route tickets drop the extra transparency.
- On light themes, pills on dark sheets (factions, rumours), the parish calendar footer and "Brought by:" are readable.

## 23.89.70 — 2026-11-20

### Added
- **Medieval life.** Each part has its own toggle in the Medieval block, all off by default. Everything shows where something similar already lives, with no new tabs:
  - **Honour** in the World tab: how the guild, the court or the village judge a person, and why. Counted for the player, the character or both, following the factions setting.
  - **Delayed news** inside the World news itself: a piece of news shows how old it is from the scene date, where it came from and who brought it ("9 days ago · The capital. Brought by: a pilgrim."). Local news has no "from". Letters in transit in the Casket show "arrives: …".
  - **Charters** in the Casket: what they grant, where they hold and who recognises them. A charter with no force here gets a red "No force here" stamp.
  - **Mounts and pack animals** in the companion card: load and stamina, and in full mode also fodder, tack and stabling.
  - **Supplies** on the road and under siege: what is left and how long it lasts.
  - **Faith and Church:** personal faith, the church (or the priests of the old gods) and witchcraft accusations as a ladder "whisper → suspicion → accusation → trial". The world's faith is western, Orthodox, the old gods (then the feasts follow the wheel of the year and the saints' calendar stays quiet) or several.
  - **Marriage and children's legitimacy** as lines in people's cards; legitimacy also as a small mark under the child in the family tree.
  - **Humours:** a physician's leaf in the World tab — which humour is in excess, the signs and the remedy.
  - **Wounds without antiseptics** inside the Illnesses and injuries block itself: a wound gets a danger pill (festering, fever, gangrene) and a "Will show" line — when the danger shows. Companions get a "Wound" line.
  - **Household** with loyalty, and **courts**: the charge, the stage (ordeal, trial by combat, verdict) and who judges.
- Toggles of their own for care without modern things (midwife, wet nurse, rag teat) and for "Oaths" instead of "Promises". Any medieval part can now be switched off, and everything goes back to the modern behaviour.
- **The Customization sample** shows everything new already filled in: a feast with details, a fair with a preparation under way, a place's rules and power, a horse with a load and a wound, a letter in transit, two charters, marriage and legitimacy, delayed news, wounds with their danger.
- **✎ editing knows the new blocks:** medieval-life parts with labelled columns, five-part news, charter fields, a letter in transit and the horse, marriage and legitimacy, a wound's danger and timing in Illnesses and injuries.

### Fixed
- **A horse gets a horse portrait.** "Gelding", "steed", "courser", "mule" and the Russian words for them are recognised as a horse; a "black" (вороной) horse no longer turns into a bird.
- **"nc" expands again for babies.** A turn with babies written in full keys ("Имя", "Одежда"…) could not find the child, and "nc" stayed in clothes, appearance, health, items, relationships and trust. Such a turn is now read and saved in codes, and turns already saved get fixed when shown.

## 23.89.69 — 2026-11-20

### Fixed
- **A letter's seal depends only on the letter itself**, the way a comment's reaction count depends on its text. A letter that comes back from the previous turn's snapshot keeps the same seal even when a new letter appears above it or the order changes. Before, the device shifted when it matched the letter above. A broken seal stays broken when the letter's "Today" becomes "Yesterday".
- **The calendar in the Almanac and the Moon book.** The "today" ring circles the number itself, not the middle of the cell (in the original era calendar too). Event times on the day sheet are light and solid. The month plate has no edges: a warm patch melts into the calendar glass. The "Today" line with the fast and the season's work is no longer light on light on light themes. The enchanted calendar sits on dark glass, so past days and "Holidays" are readable.
- **The original letter view in old eras:** the wax seal no longer covers the captions, an opened letter loses the "tap to open" hint, and the captions (seal, time) are solid.
- **Casket:** the leather section buttons are readable (a dimmer leather highlight), the "Sorcerer's casket" title on the lid is lighter on dark themes, and the tied tags sit on a darker ground. Tavern board captions are lighter. Checked live in a chat on desktop and phone, in medieval and sorcerer's-casket modes.

## 23.89.68 — 2026-11-20

### Changed
- **The old-era views get the new finish** (as on the "Updated" stand). Casket sheets and the medieval World views have gilded corners and an enamel miniature of the section under the title: a sealed letter, a quill with an inkwell, an astrolabe, a charter, a herbarium, a herald, a coat of arms, a town hall, a fair tent, tankards by the hearth. The hearth gossip has a new stone fireplace. Dates sit on bronze plaques and drop caps in a red frame; the moon, the bell, the arms and the lanterns move more calmly.
- **Wax seals on letters.** Every sent letter is closed with a seal on a cord; drafts and burned letters have none. Each letter has its own device on the seal (sun, stag, rose, key, raven, moon, tower, oak, ship). It is chosen from the letter itself, so different letters get different seals, one letter keeps the same seal on every redraw, and two neighbouring letters never share a device. The wax colour follows the seal description ("black wax") or the sender. Open a sealed letter and the seal breaks in two and stays broken, and the status changes to "The seal is broken". Letters already read arrive with a broken seal. This works in every letter view, the original one too.
- **"Tavern board"**, a new view of the notice board in medieval worlds, now replaces the neon board by default. Notes on a leather board with wax marks; the first sentence is the title, and a tap opens the rest. A one-line note does not open. In Customization a tap on the board leads to its view.
- **"Delivery"** instead of "With whom" on letters.

### Fixed
- **The old-era view animations run only under the mouse or after a tap on the card**, as everywhere in the HUD. Before, a view rule with a stronger selector restarted the loops (the moon, the bell, the banners, the fire) and they moved on their own. The sheet of an original letter no longer unfolds on every redraw; opening it with a tap slides it out smoothly.
- **Narrow phone card:** in the mail chest, the courier book and the silk ribbon letters, names and pills no longer break letter by letter ("D|raft"), names in the calendar's Soon list wrap instead of spilling past the glass, and gold titles on dark sheets are lighter.
- The last borderline contrast spots: captions on the enchanter's ribbon, the quill's pills on light themes, the Holidays button in the enchanted calendar. Checked pixel by pixel on ten themes and at 255 and 215 px wide.

## 23.89.67 — 2026-11-20

### Added
- **Fasts, saints and the farming season in the almanac** (medieval; setting "📿 Fasts, saints and the farming season in the almanac"). The HUD works it out from the scene date: Lent and Advent, and for the Orthodox Great Lent, the Apostles', Dormition and Nativity fasts; Orthodox dates follow the old style, like Easter. Fast days are hatched in the almanac, saints' days are their own "Saints" calendar (tap for "How it is marked"), and a "Today" line above the month shows the fast, the saint and what the village is doing. Nothing goes to the model; optionally one line during fasts only ("🔔 Remind the model of fasts"). There is no almanac in fantasy with open magic or in grounded fantasy.
- **A family sign by the name** (setting "🛡️ Family sign by the name"). Nobles get a coat of arms (field, division and charge following "no metal on metal"), craftsmen a craft sign, everyone else a house mark. Who is who comes from the character's role, the arms from the family name: one family, one sign. Tap it for another variant or your own field, tincture, division and charge.
- **Illuminated initials** (setting "🖋️ Illuminated initials"). The first letter of letters, herald's news and quill notes looks like a manuscript miniature: a gold frame, a vine, a field in the theme colour.
- **A "model only" preparation can be removed**: a short line with a cross and a confirmation window. "Remove preparation" on a visible list asks in a window too.

### Fixed
- **Two preparations at once:** the second one's step numbers now follow the first, so "1+" no longer counts for both.
- **A holiday and a fair on the same day** — the model hears about both, not just the holiday.
- **"How it is marked" details of a HUD-placed fair** no longer go to the model on the same date next year when there is no fair.
- **A saved preparation shows** even when preparation is offered 0 days ahead.
- **Saints' days no longer push plans** out of the "Soon" list.
- **Orthodox fixed feasts** (Christmas, Epiphany…) after 1583 follow the old style, like the fasts. The almanac and the built-in holidays agree on what counts as an Orthodox world, Rus and Byzantium included.

## 23.89.66 — 2026-11-20

### Fixed
- **The medieval and enchanted Casket and World views are readable again on dark themes.** Their sheets are see-through, and light parchment over a dark card came out a murky grey: the letters looked faded, and status pills ("Valid", "Draft") blended into the sheet. Captions (time, "From", the kind of document) almost disappeared, because SillyTavern paints every `<small>` in its own theme colour at 0.7 opacity. Now on dark themes the sheet is dark parchment in the accent colour, still see-through, with light, solid ink. Rubric and pigment letters are lighter than the frames, pills are brighter, and names and "N more" in the calendar no longer fade away. Text contrast was checked pixel by pixel in every view on ten themes.
- **Light themes too.** Sheets that are dark by design (the mail chest, the candle, the lunar wheel, the armorial, the hearth gossip, the enchanted views) stay dark instead of turning a lilac beige under light letters. The day sheet in the calendar is no longer light paper under light text. Pills, rubric and captions on parchment are deeper.
- **Changing a view in "Customization → Block views" no longer resets the Casket.** The open section (Notes, Documents, Keepsakes…) and the scroll position stay. Before, every view change sent the Casket back to Letters and moved the scroll.

## 23.89.65 — 2026-11-20

### Added
- **Fairs in the medieval era.** The HUD places them in the almanac itself — rarely, 0–2 a month, on random days; a month is laid out once, when the scene reaches it, and never changes. They have their own "Fairs" calendar. A fair can also be generated by the model: the "World holidays" window has a "Holidays / Fairs" switch with the same wish, context, profile and count. On a fair day the model learns that rare craftsmen, buyers, storytellers and carters have arrived and will be gone tomorrow. Setting: "🎪 Fairs in the almanac".
- **Local rules and power** (medieval, World tab). By a button the model describes a place — a village, town, crossing or house — in a separate request: the order in force there (gates at sunset, market days, bans) and who controls what (land, bridge, toll, court, guards, complaints). Only the rules in force right now are shown on top — by the scene's time, weekday and part of the place; power is grouped by holder, and shared authority is dashed. One short line per turn goes to the model (setting: "🔔 Remind the model of local rules").
- **Preparing for a holiday or a fair.** The "Start preparing?" plaque has three buttons: "Yes, generate preparation", "Just tell the model", "No preparation". In a small window the model suggests 2–4 steps as a numbered list, with "↻ Again" and a choice: keep only for me, send to the model and keep, send only to the model, or send nothing (only the window closes). Preparation works for world holidays, built-in era holidays and fairs.
- **The model keeps the preparation list.** While a preparation is on, every turn the model sees the steps not done yet, with their original numbers, and marks the done ones in the HUD briefly: "2+", "3-". Above the tabs the steps get struck out; a tap strikes or restores a step and wins over the model's mark. On the day itself the model learns what got done and what did not. The list stops going out once everything is done, the event has passed or the preparation is removed. Setting: "📋 Preparation for the model" — keep a list or once.

### Changed
- **The medieval era without modern things.** Pregnancy: the baby's size compares to Old World produce (a pear, a parsnip, a keg of honey instead of an avocado, a banana and a pumpkin), milestones and tips through a midwife's eyes, no tests, ultrasound, screening or maternity ward; "Midwife visit" instead of "Doctor visit". The pregnancy plaque says "midwife: “yes”". A wet nurse instead of formula. Delay tips without flights or a gynaecologist. Underwear with no named items is a chemise for a woman and braies for a man. The prompt too: the sex is not "from the ultrasound", the midwife visits, a wet nurse and a rag teat instead of a bottle and a pacifier.
- **"Promises" are called "Oaths" in the medieval era.** Era labels ("Chronicle", "Purse", "Swaddling"…) now change in the English interface too.
- **Separate requests know the world.** Holidays, fairs, "How it is marked", preparation and local rules get one line: era, technology and magic. Context is optional in all of them: without sources the model invents by the era and the wish.

## 23.89.64 — 2026-11-19

### Added
- **You can see how much the model actually writes.** To keep replies short, the model may write "nc" for anything unchanged, the world once a day and memory as updates only, and the HUD expands all that into a full block right away. So the chat could not tell how much the model really wrote. Now the HUD remembers the reply's size before expansion, and the token budget panel shows both numbers: "what the model actually writes" and "after expansion". Only replies received after the update count; an edit or another swipe resets that turn's measurement.
- **A "Short instruction" setting** (Settings → "Saving tokens", off by default). The same HUD rules in fewer words: intercepts refer to the chat rules and tags instead of repeating them word for word; the phone tags (voice, photo, video, call, reply, forward, poll, someone else at the phone) are one list with the same examples; the player's appearance, illnesses, pregnancy, childbirth, cycle and marks are written "as for characters"; the "who goes where" and "absent main characters" rules no longer repeat each other; the companion description drops extra examples; the general rules (codes, "nc", how many items, the full schema, quotes and separators, the block format) keep the same requirements in fewer words. About 740 tokens less in a normal turn (≈11.2k → ≈10.5k) and about 790 in an intimate scene (≈13.7k → ≈12.9k). Off, the instruction is the same as before, to the character.

### Changed
- **The snapshot of the last HUD is lighter.** The model writes a character's key thoughts anew every turn, yet they went into the next turn's snapshot in full. Now a "new this turn" mark stands in their place, as it already did for thoughts, expectations and subtext. Babies get the same for their thought and impressions. On live chats the snapshot got about 3% lighter, and in a scene with eight characters about 1,000 tokens per turn.

## 23.89.63 — 2026-11-19

### Fixed
- **A HUD with an unclosed character list is read again.** The model sometimes forgets the "]" after the characters and goes straight on to the next section. One missing bracket used to make the whole HUD unreadable; now the parser closes such a list itself.
- **The arrow of a trust reason follows the sign in the reason.** The model sometimes carries the trust line over from an earlier turn together with an old reason like "+7 — …" while the number has meanwhile gone down, and a ▼ stood under "+7". Now "+N" in the reason gives ▲ and "−N" gives ▼; without a sign it works as before: a wound "!" or a real drop this turn.

## 23.89.62 — 2026-11-18

### Added
- **Casket and World views of their own for medieval and medieval fantasy worlds.** Pick them in "Customization → Block views", in the new "Blocks: Casket" group and on the World blocks. The group and the views show up only when a bygone era is chosen: in a modern world they are not in the list.
  - **Casket:** Almanac, Notes, Letters, Charters and Keepsakes get three medieval views each: menologion, parish calendar, lunar wheel, psalter margins, stitched notebook, note by candlelight, bundle of letters, courier's book, mail chest, hanging charter, town register, scroll on rods, herbarium, tags on a string, locket.
  - **The sorcerer's casket** (fantasy with open magic) gets two more enchanted views per section: orbits and tide, roots and spectral pages, feather and mirror, basalt and ribbon, amber and chain.
  - **World:** news, factions, Meanwhile, the watch and town hall, gossip and festivities get a medieval view ("Herald's scroll", "Armorial", "Chronicle marks", "Board of decrees", "Gossip by the hearth", "Fair banners") and an enchanted one ("Aether beacon", "Circle of constellations", "Seer's window", "Seals of the watch", "Well of echoes", "Firefly ball").
  - **Meanwhile** draws its valley by the scene's time, with the same bounds as the weather plate: dawn, morning, day, sunset, night. The sky, the sun or moon, stars, lit windows, smoke, birds and mist change with it.
  - **Colours** follow the theme accent. The sheets are see-through: darker on dark themes, lighter on light ones, while the letters stay solid.
  - **Text:** Cormorant headings, small-caps captions. Statuses are pills by meaning: "In force" and "Own" green, "Seal unbroken" and "Displeased" sealing-wax red, "In transit" gold, faded ones grey. "Knows / Doesn't know / Suspects" in Meanwhile are pills too.
  - **The calendar in the Almanac and the Moon book** is dark glass, not one more sheet of paper.
  - **Everything still works:** the "Work it into the story" star, holidays in the calendar ("How it's celebrated", "World holidays", "Tell the model"), letters open, and fire, banners and the courier come alive on mouse hover or a tap on the card.
  - **A view is chosen but the chat is modern** — the block uses its old view.

## 23.89.61 — 2026-11-18

### Fixed
- **The casket in edit mode.**
  - **Sections switch.** Taps on "Purse", "Map", "Charters" and the other sections used to be caught by editing, and "Couldn't tell which block that was" popped up at once.
  - **A tap inside a section** opens that section for editing, including its title or a label on the map: Purse — the purse, Map — maps and roads, Almanac — the calendar.
  - **Phone:** the same for the apps — notes, wallet, maps, contacts, health.
- **A bare number** ("100", "6,420") is no longer taken for the text of another block.

## 23.89.60 — 2026-11-18

### Fixed
- **Editing blocks in medieval and fantasy worlds.**
  - **Letters, overheard and the casket.** HUD writes the first word of these blocks with an invisible mark after the first letter, so lorebooks don't fire on card text. Because of it, some items weren't recognised and the "What to fix?" picker opened instead. Now they open directly.
  - **The casket and combat use word labels:** "Charters and papers", "Keepsakes", "Spending and income", "Seal", "Initiative", "Cover", "Nerve" instead of codes.
  - **Mana.** In a world with magic it can be added to "Body state" even if the model didn't write it. Without magic an empty mana field is not shown.

## 23.89.59 — 2026-11-18

### Fixed
- **After an edit the block stays in place.** After saving, the card was rebuilt and the chat scrolled away: you fixed "Body", and it was already off the screen. Now HUD scrolls the chat back so the edited block stands where it was:
  - the same tab, edit mode and open phone chat;
  - if the edit went to an earlier turn and the whole chat is redrawn, the place is held until the chat settles;
  - if you scroll yourself meanwhile, HUD stays out of the way.
- **Custom stats in the edit window.**
  - The title shows the stat's name ("Hunger · Theo"), not "Cst".
  - A "List of tags" stat is edited item by item instead of as one line with ";".

## 23.89.58 — 2026-11-18

### Added
- **Edit any block without code.** ✎ in the card header turns on edit mode (a notice says so). Then tap the block: diary, trust, body, world, memory, phone, nursery. A window opens with the block's name on top and fields inside — no JSON and no strings like "eng: 52 — …; awk: 100 — …":
  - **Fields have word labels.** For example, "Body state" is "Energy", "Alertness", "Satiety", "Sleep", "To do"; "Last sex" is "Date", "Partner", "What happened", "How it ended".
  - **Trust row by row:** name, number and the note, if there is one.
  - **Lists item by item:** add or delete an item.
  - **A diary mood** is picked from the page themes, each in its own colour.
  - **Three buttons:**

    | Button | What it does |
    |---|---|
    | "Cancel" | closes the window |
    | "Undo" | with unsaved changes in the window, puts the fields back as they were when it opened; if the window was not touched but an edit was saved earlier, restores what the model wrote |
    | "Save" | writes the edit |

  - **Nothing breaks.** HUD replaces the ";", "|" and "]" separators inside what you type itself. Before writing, the HUD is rebuilt and checked: if it doesn't match, nothing is written. The old HUD stays in "↶".
- **Phone.** Tapping a message opens its editor:
  - sender, recipient and time;
  - status as pills: read, unread, deleted, draft;
  - type as pills: text, voice, photo, video, call, poll. Voice gets a length, poll a question and options with voters, call a direction, outcome and duration. Type fields start empty; switch the type and back and what you typed is still there;
  - reply, forward and "typed by someone else" as checkboxes, their fields appear with the checkbox.

  A group chat's name is edited by tapping the title of the open chat; contact names are left alone.
- **You edit what you see.** If the model left a field "no change" (nc) or skipped it, the window shows the text from an earlier turn, and the edit goes into this turn. A memory item, chat or message carried over from earlier turns is edited in the reply where the model wrote it. The window says so.
- **The base of Daily life.** In edit mode, Daily life lets you set when they last ate, when they last washed and how long they slept last night. HUD counts on from that, and the model learns it in the next reply too. A wrong "not eaten for 9 h" is fixed at its base, not as a number on screen that the next turn would overwrite.
- **Trust scars** can be edited: the note on why trust dropped.
- **Questions about mismatches** (the "⚖️ Ask about mismatches" setting, off by default). Where HUD works things out itself and the model wrote something else, HUD doesn't fix it silently:
  - **Where it asks:** pregnancy week from conception, weight with a speed limit, alertness after short sleep, satiety long after a meal, a balance change with no transaction.
  - **The ⚖ badge** in the header of the last reply opens the question: what the model writes, what HUD counts and why HUD asks.
  - **Answers:** "The model is right", "HUD is right" (the model gets a correction) or your own value — week, weight, hours of sleep, meal time. HUD counts on from it.
  - **Until you answer,** the model's value stays.
  - **A settled question doesn't come back** without new data; changed your mind — "Undo decision".
- **"Work it into the story" from World.** The star is now on news, rumors, comments, events, economy, city services and ads:
  - the entry goes to the model in the next reply and its swipes, but not in a swipe of the reply it was picked on;
  - the instruction fits the entry: a rumor stays a rumor — picking it doesn't make it true; an event is a chance to go; traffic counts if it's on the way; quotes go to money and talk; a comment is someone's opinion, with its author;
  - the card of that turn shows what goes or went to the model, with a "Cancel" button.

### Fixed
- **A fragment instead of a HUD.** The model sometimes sends only the scene and memory and drops characters, the player and the phone. The completeness check used to count such a HUD as full, and the next turn lost clothes, wounds and relations. Now it is a gap: the snapshot for the model comes from the last full HUD, with the scene and fresh memory on top. A scene written without its "sc" wrapper is put back in place.
- **The request to fill in skipped fields** goes to the model in English, with field codes: no Cyrillic in the instruction.

## 23.89.57 — 2026-11-17

### Fixed
- **The relations graph is a circle again with a large cast.** From 13 people the graph switched to two rings, and on a narrow phone card the inner ring with its large names turned into a mess. Now everyone stands on one ring up to 20 people.
- The graph is lighter: the full text of a relation is kept only on the line itself instead of being repeated on its badge, its label and its touch strip. In a graph with 70 relations this is a tenth of the markup.

## 23.89.56 — 2026-11-17

### Changed
- **Settings are clearer for people opening them for the first time.** The hundred-plus items no longer come all at once:
  - **🚀 Quick start at the top:**
    - the world (era, technology, magic);
    - how much HUD — light, normal or full, with the token cost of each;
    - 18+ scenes — yes or no;
    - which model — strong cloud or weak/local;
    - how the HUD appears — with the reply, separately after the reply or only by the button.

    Each choice applies a ready set. If blocks were picked by hand, it says so: "your own".
  - **"?" next to every item.** It opens the explanation right under the item, on phones too, where mouse tooltips do not show.
  - **Search in the settings.** It searches names, explanations and list options.
  - **"Essentials / All".** Essentials hides fine-tuning, and search finds it anyway.
  - **Sections by task.** Quick start, What the HUD shows, Look and language, Saving tokens, How the HUD is made, Helpers (assistant and music), Performance, Maintenance.
  - **Dependent items.** They are indented under their main item and fade while it is off. For example, "Threat dice" without "Pregnancy" or "Horoscope" without "World".
  - **A price on each block.** Each block shows how many tokens it adds to the instruction.
  - **Plain names:**

    | Before | Now |
    |---|---|
    | "Network intercept" | "HUD together with the character's reply" |
    | "nc" | "Do not rewrite what has not changed" |
    | "Snapshot" | "Remind the model of the last HUD" |
    | "Boosts" | "Remind about fields the model skips" |
    | "Performance Mode" | "Long chat mode" |
    | "KoboldCpp cache compatibility" | "Keep the KoboldCpp cache" |
  - **First run.** A newcomer gets the normal HUD instead of every block at once, and Essentials mode. Nothing changes for people who already used the HUD: neither their blocks nor how the panel looks.
- **Customization is clearer:**
  - **Names.**

    | Before | Now |
    |---|---|
    | "Background (Start)" | "Card background, top" |
    | "Info block" | "Plates" |
    | "Overlay" | "Scene tint" |
    | "Badge" | "Notification badge" |

    Sections: "Top bar and tabs", "Card colors and background", "Alarm and 18+", "Fonts and sizes".
  - **Explanations.** Every row has an explanation behind "?", and the "Color system" colors have tooltips.
  - **Search in the window.** It finds rows, colors and ready-made themes, including what is hidden behind "Details".
  - **Labels on phones.** They wrap to a second line instead of being cut off with an ellipsis.

## 23.89.55 — 2026-11-17

### Fixed
- **Daily life after a time skip.** "A week later" with no turns no longer turns into "7 days without a shower" and "no food for 170 h". Food, shower, cleaning and laundry from before the skip show "—" (unknown), freshness counts from the start of the new scene, and the model no longer gets a false "could use a shower".
- **Someone else's meal or wash.** "The aunt and uncle took the kids to dinner" is no longer the main character's "ate 9 min ago": if the entry names others and not the main character, it is not their meal.
- **Breakages.** "Broken" only when a household item stands right by the word: "stepped out of the lift… deciding her mind had broken" is not a broken lift. Smashed glasses, cups and plates are thrown away, not waiting for repair.
- **Clothes.** "Three-piece suit, tie, left hand bare" is dressed, not naked: the word "bare" used to strip a man in a suit both in the wardrobe and on the body drawing. An item is recognised by the first name in the text ("three-piece suit (lace panties in the pocket)" is a suit, not panties), and a note in brackets about another item ("waistcoat and trousers (jacket taken off)") no longer takes off the waistcoat and trousers. A "bare torso" no longer sits in the wardrobe as an item called "Top".
- **Daytime dreams.** A dream under sedation or during the day belongs to that day, not to the next night.
- **"Wounds and fights".** When the fight was long ago and a fresh wound is not from a fight, the block is called "Wounds and fights", not "After the fight". In the day strip a group of events shows the time from the first to the last.
- **Nursery.** Age by the calendar: 04.02 → 22.06 is "4 mo 18 d", as the model writes, not "17 d" from average 365 and 30.4 days; the age correction sent to the model is calendar-based too. After dinner a child over one gets "next meal — breakfast in the morning", not "feed in 3 h 51 min" at midnight. A potty-trained child has no diaper during the day; "dry" reads as "checked", not "changed".
- **Weight when starving.** Starvation (eating under half the need) also drains water and glycogen: up to 1.2 kg at once and 0.35 kg a day. Four days without food is minus 3–4 kg, not 1.4. A weight already recorded is recalculated by itself.
- **Sleep over several nights.** "slp: 1.5 h; 5 nights: 9 h" is understood and the sleep debt counts all those nights; the model is asked to write it so after several bad nights in a row. A week of insomnia inside a time skip no longer drops out of the debt.
- **Body gauges against sleep.** Alertness or energy of 75+ after a night of 4 hours or less is marked "⚠ after 1.5 h of sleep?"; with the consistency check on, it is a reason to recheck the reply.
- **Marks and scars.** "Healing teeth marks over a scar | 2d" heals instead of going to "Permanent" because of the word "scar". An old injury that became a scar is one scar under "Permanent", without a second illness card. An injury from "Illnesses" merges with this turn's mark, not with an old "from HUD memory" one under its former name. Injection, catheter and IV marks are their own kind 💉, without duplicates.
- **Factions.** A row about a third person ("Staff | Agnes | −100") no longer shows under the player's name.

## 23.89.54 — 2026-11-16

### Fixed
- **Settings are no longer lost between devices and tabs.** Before, every tab held a full copy of the settings and sent the whole copy when saving. A tab left open on the phone since the evening wiped everything changed on the PC later. Now:
  - **A time for every setting.** The HUD notes when each setting changed, and when two copies meet it takes the later change for each one.
  - **One light shared file.** The copy lives as a separate file in Tavern's files folder, about 130 KB, not in the multi-megabyte settings.json with presets.
  - **When it syncs.** After saving (once, not on every slider step), when you come back to the tab, and once a minute while it is in view. The file is rewritten only when the tab has something newer.
  - **What you see.** Incoming changes show at once in the cards and the settings panel, with a "Settings from another device" notice. A panel you are editing right now is not rebuilt.
  - **Chat looks.** When chats have their own look, the open chat's look does not move to the other device. Chat looks merge per chat, and a look removed with "Back to common" does not come back from another device.
  - **Big pictures** still stay on their own device.

## 23.89.53 — 2026-11-16

### Fixed
- **The winter scene that fits the world: buildings stand on the ground.** The future city, the standing stones, the factory and the mage tower stand on their own snowdrift instead of hanging above the ground, and no longer overlap the spruces: in these worlds the left spruce makes way for them. The added slope is gone in winter.
- On a narrow card, the distant buildings rise above the front snowdrift instead of sinking into it. The mage tower takes the place of the small far hut, since there is no room for it behind the huts.
- **The witch on the broom is drawn anew.** She sits sideways on a straight broomstick, with one head in a hat, a cloak flying behind her and a skirt hanging from the stick. One hand holds the broom, and her two booted legs are apart.

## 23.89.52 — 2026-11-16

### Added
- **Realistic companion portraits.** A new "🐾 Companion portraits" item in Display: "Cute" or "Realistic". Realistic is the animal seen from the front, fur in strands following its growth, a fluffy edge, volume from light and shade, and eyes with an iris and the species' own pupil (a slit for cats, the fox, the snake and the dragon, round for dogs and the lion, horizontal for the horse). The lynx has ear tufts, the lion a mane, the fox dark ear tips and tear marks, the owl facial discs. Coat, pattern and eye colour come from the companion's description, as with the cute ones. The choice is remembered per chat.
- **New cute faces:** the lion, wolf, lynx, mouse and parrot have their own drawings; the others have bigger eyes and rosy cheeks.

### Fixed
- **Eye colour shows on cute portraits again.** The pupil was bigger than the eye itself, so green, blue or odd eyes looked plain black.
- **Eye colour no longer tints the fur.** "Red eyes" or "pink eyes" in a description no longer make the animal red or pink; "a ginger cat with green eyes" stays ginger.
- **Heterochromia no longer takes the fur colour.** "Red, heterochromia: blue and green" now gives blue and green eyes, not red and blue.
- **Pink eyes** are understood, and an albino with no eye colour named gets pink eyes.

## 23.89.51 — 2026-11-16

### Fixed
- **"Trying" in the cycle without extra years.** The line counted months from the very first intimacy without conception in the whole chat, so a mother of two got "67 mo. without result — a reason to see a fertility specialist". Now it counts only after the last conception, birth or loss, a break longer than three months starts the count again, and if the attempts ended long ago there is no line.

## 23.89.50 — 2026-11-16

### Added
- **A weather scene that fits the world.** The scene at the top now follows the world's technology and magic in all four seasons, by day and by night. The plain medieval and modern scenes stay as they were.
  - **Primitive technology:** hide tents, standing stones, a dugout canoe, a fish-drying rack, a hide shelter, round huts. Houses, lamps, the lighthouse, boats, the scarecrow and the windmill are gone.
  - **Industrial:** brick houses, a smoking factory, a gas lamp, a steamship, a bathing machine on wheels, a steam train, an airship.
  - **Future:** domes, towers with lights, a light pylon, a hoverboard, a drone, a solar canopy, wind turbines, a greenhouse dome, a robot instead of the scarecrow.
  - **Spells:** a mage tower with a crystal, a magic circle in the snow, a dragon, glowing crystals on the sand, a witch on a broom, a ring of glowing mushrooms, a floating island with a waterfall, fairies over the flowers.
  - **Gifts and spirits:** a stone lantern, a spirit fox, a water arc over the sea, paper lanterns on the water, a whirl of leaves, a spirit deer, floating boulders, a wayside shrine.
  - **Hidden magic:** a hint you barely notice by day — a fairy ring of mushrooms, a sign on the water, a circle in the snow; at night it shows a little more.
  - Windows, lamps and magic glow above the night shade. Tap the scene and it comes alive: the dragon beats its wings, the train runs on its rails, smoke rolls, and the light moves with the drawing.
  - On a narrow card, tents and domes no longer sink into the snowdrifts, and the mage tower and the floating island are not hidden behind houses and treetops.

### Changed
- The "Technology" setting now also changes the weather scene, so cards are redrawn at once.

## 23.89.49 — 2026-11-16

### Changed
- **Companions: new faces.** Every animal is drawn anew, and the head reads as one picture, not a set of shapes. The head has one fur outline, a soft shadow on the cheeks and jaw, and a highlight on the forehead. Eyes are almonds with a lid and two glints. Pupils are slits for the cat, fox and reptiles and round for the rest. Each kind has its own features:
  - **Cat:** fluffy cheeks in one outline with the head.
  - **Dog:** floppy ears and a light blaze.
  - **Fox:** dark ear tips, white cheeks.
  - **Bear:** round ears, a wide muzzle.
  - **Horse:** a long head, a forelock.
  - **Rabbit:** plump cheeks, front teeth.
  - **Owl:** a facial disc.
  - **Bat:** wing membranes and fangs.
  - **Snake:** body coils.
  - **Robot:** a visor with a sheen.
  - **Dragon:** horns and cheek frills.
  - **Spirit:** a flame with sparks.
- The dog, bear, horse and rabbit have their own default eye colour.

### Fixed
- **A chat's own look no longer leaks into other chats.** HUD settings are one copy for everything. A tab open on another device (phone and PC) saved its own copy and wiped the chat looks made on this one. The chat lost its look and took the common one, and the common look held edits from another chat: pictures, the dragon behind the plates, block views. Now a chat's own look is also kept in the chat itself, in its file. The newer of the two records wins, and someone else's copy of the settings cannot erase it.
- **Switching chats.** While a chat is loading, the HUD writes no look. Before, a save at that moment could store the previous chat's look for the new one.
- **A chat's look remembers more.** It now holds tab order, pinned and hidden tabs, and what was set before Minimalism. Settings added in newer versions no longer reset to defaults when you switch chats.
- **A tab's "?" help closes when you go to another tab.** Before, the Memory explanation stayed over the Diary too, and you had to go back to that tab to close it.
- **Compact values:** for lists with no item cap the model writes as many entries as without compacting: facts, threads, promises, plans, appointments, marks and people. Each entry is just shorter. Compacting does not override "updates only", "nc" and "the world once a day".

## 23.89.48 — 2026-11-16

### Fixed
- **The cycle no longer disappears.** The model sometimes leaves out the menstrual cycle — most often for the player and in big worlds with magic where the instruction is long — and it vanished from the card, and the next turn the model got a snapshot without it and forgot it completely. Now the HUD takes the person's last known cycle from past turns and counts the day on by the scene date, with a quiet "from the previous turn" note under the ring. The model gets this cycle in the snapshot too, so it picks it up again. No cycle is filled in for a pregnant person.

## 23.89.47 — 2026-11-16

### Added
- **A new diary emotion: longing.** Longing is not lust and not "strong desire": it is the pull toward someone who is not there. It now has its own page in every diary view:
  - **Notebook:** a dusk page from lilac to ink, a distant star in the corner and handwriting. Dandelion seeds drift slowly up and away, and the page appears out of a light haze.
  - **Spread:** a dandelion in the margin, its seeds carried off by the wind toward a twinkling star.
  - **Private blog:** seeds drift up and to the right in the post header.
  - **Typewriter:** "not sent" in pencil in the corner of the sheet.
- The previous "strong desire" page (wine-red, a pull toward him right now) stays as its own emotion for "strong desire", "craving to be near", "drawn to him".

### Fixed
- **A companion is not family.** When a child in "Relationships" calls a lynx or a cat from "Companions" their "older brother", the animal no longer shows up in the family tree as the children's uncle. The relationship graph keeps that label: it is their relationship, not blood.
- **"Parity" in a verbal duel is not a rival.** The model writes "ini: parity 50", and the HUD took the word "parity" for the rival's name, with a letter instead of a face. Now "parity", "draw", "equal", "tie" and their Russian forms mean nobody leads, and the rival is found from the concessions.
- **Diary: yearning is not lust.** Entries with the mood "yearning", "longing for…" and its Russian form went to the passion page. Now they go to the "longing" page, about pull and yearning.
- **Greenhouse:** the number plate on the plant stake was invisible (SillyTavern's own tag style hid it), and "+100" did not fit. A long attitude under a plant no longer swells its round plate.

## 23.89.46 — 2026-11-16

### Fixed
- **Building up for everyone a gun involves.** The gun's "who" list was split on the letter «и» inside words, so a name like «Феликс» fell apart and that person got neither the plate nor the tab badge. Now «и» splits names only as a word. The same fault was in reading odd-coloured pet eyes.
- **Decide in one tab, badges update everywhere.** A gun that involves several people shows up for each of them; after "Suggest to the model" or "No thanks" the card rebuilds in a couple of seconds and the item leaves every tab and the bell.
- **English interface.** "2 gifts", "5 gifts" and "N spells" stayed in Russian (two dictionary templates had a broken backslash). "Shields (as it was)", the "Labels («Timeline», «Money»…)" caption in Era look and the new Building up hint are translated.

### Guide
- Every setting and every model field has a plain-language explanation in Russian and English: 60 fields and 7 buttons that had none got one.
- New sections: Building up, Holidays, Era look and a look per chat, `nc` ("no change"), "HUD on one line" and "Compact values".

## 23.89.45 — 2026-11-16

### Fixed
- **Building up and guns.** A gun due on 15.06 fired on the morning of the 15th: a deadline without an hour counted as midnight. Now a gun is not overdue on its own day.
- **A fired gun leaves Building up at once.** The deadline list was refreshed only by the next generation, so a gun the model had already marked fired or removed stayed in the plate and on the tab badge. The plate now takes guns from the same HUD as the card.

## 23.89.44 — 2026-11-15

"nc" for companions is expanded.

### Fixed
- **Companions with "nc".** The model sometimes writes "nc" for a pet or familiar too — in skills, treat, condition, diet. HUD only expanded "nc" for people, so the companion card showed "nc". Now the previous value is taken from the same companion by name — and the same in any list with names. Already saved turns fix themselves when drawn.

## 23.89.43 — 2026-11-15

Invented names in the Factions and reputation examples.

### Changed
- **Faction examples** in code comments, tests and the theme stand use names from the invented sample HUD — Lilian and Artyom. HUD works the same.

## 23.89.42 — 2026-11-15

### Added
- **"Factions and reputation": a choice of view.** Customize → World now offers three views for the block, and the "to the player" and "to the character" tabs work in each:
  - **Shields** — the previous cards with a scale.
  - **Council hall** — a night hall with a gold rim: a half circle of seats like a parliament. Enemies on the left (−100), neutral at the top, allies on the right (+100), with rows of empty chairs behind. Each faction is a glowing numbered seat; factions with close numbers sit in a row nearer the center. The previous seat is a dashed circle, and an arc with an arrow leads to the current one. Below is a legend with the same numbers: attitude, number, last shift and why.
  - **Greenhouse** — each faction grows in a pot on a greenhouse shelf, and the plant is the attitude itself. Allies bloom, and the higher the number, the taller the stem. Warm ones have a bud, neutral ones a sprout, cold ones wilt and drop a leaf, enemies are a dry thorny branch in a cracked pot. The number is on a plant stake, and the shift is a tag under the name. Under the cursor the plants sway.
- **"Verbal duel": two more views.**
  - **Clash.** A night field where two auras press against each other: one side's glow on the left, the other's on the right, the border wherever the leader pushed it. The seam between them is lightning: the hotter the argument, the wider the zigzag and the more sparks. A dashed line marks where the seam was a turn earlier, and an arrow shows where and how far it moved. Concessions are shards broken off the one who gave in. Below is a spectrum bar with the heat by turn.
  - **Debate.** A stage with a velvet curtain and wooden boards. Each side has a lectern with a brass plate and their own spotlight: the bigger the share of the argument, the brighter the light. In the middle a needle gauge, "The room is with…", shows whose side the room is on and where the needle was a turn earlier. Above the stage hangs a sign with the tone of the argument. Points given up are crossed-out cue cards, and below is how the room swayed by turn.
- The field, stage, hall and greenhouse are dark on dark themes. On light themes the hall turns to light marble, the greenhouse to daylight behind glass, and the cue cards light. On phones everything rearranges for the narrow card. Every label has an English translation.
- **📏 HUD on one line** (Settings → Generation, on). The model writes the HUD JSON on one line, with no line breaks or indentation: the reply is about a tenth shorter in tokens (around 700 per turn) and arrives faster. The card looks the same. If the model starts losing track of brackets, turn it off.
- **🗜️ Compact values** (Settings → Generation, off). The prompt stops asking for "as much detail as possible": the checked fields get a hard size. Thoughts up to 15 words, key thoughts up to 3 items of 6 words, the diary up to 80 words. Pick the fields with checkboxes and set each size in "Fine tuning" next to it.
- **"Building up": a count on the tab.** How many consequences await your decision shows on the person's tab and on the bell in the header, like pregnancy questions. Once you decide, the count goes down. A suggestion goes to the model with the next reply; a swipe of the reply it was suggested from does not get it.

### Fixed
- A faction reason of "—" no longer shows as an empty plate.

## 23.89.41 — 2026-11-15

### Fixed
- **A past storm no longer rains.** “A sunny morning after a night storm”, “the storm has passed”, “after the snowfall” drew a storm or snow while the text said clear weather. Past precipitation no longer counts as current.
- **Rain falls from the clouds.** On PC the rain band was wider than the clouds, fell at a slant and stood still while the clouds swayed. Now it sits right under the clouds, almost vertical (only wind tilts it), and sways with them. Storms got their own dark clouds, and on phones rain no longer slants at 24°.

## 23.89.40 — 2026-11-15

A shorter HUD: "nc" now also for babies and for characters' typical lines and open threads.

### Changed
- **"nc" for babies.** If a child's appearance, clothing, relationships, trust or lines did not change, the model writes "nc" and the HUD fills in that same child's previous value — matched by name. Babies' cards are no longer rewritten in full every turn.
- **"nc" in Lines and Flags** of characters and the player: typical phrases and open threads rarely change, yet cost hundreds of characters in every reply.

## 23.89.39 — 2026-11-15

Invented names in code examples and tests.

### Changed
- **Names in comments and tests** are replaced with invented ones. The HUD works the same.

## 23.89.38 — 2026-11-15

A wish for holiday generation; the model writes unchanged fields briefly; a better opponent in verbal duels and washing in life.

### Added
- **A wish for world holidays.** The generation window has a field for what holidays you want: "tied to family", "memorial dates". The model first picks and invents holidays that match the wish, as far as the world allows; the wish never overrides canon.

### Fixed
- **"nc" for slow fields.** Role, goals, relations, memories, trust, fears, conflict and a few more fields can be written as "no change" — the HUD takes their previous value from the last turn. Prompt lines that demanded "everything in full every turn" no longer outweigh this rule.
- **Opponent in a verbal duel.** When the model names none, the HUD looks for the one named in a concession (in the right form of the name), the one with their own duel against this person in the same HUD, the one mentioned in the conflict, or the player — not the first neighbour in the scene. Concessions show names without the card prefix.
- **Life.** "Bathroom" as a room, "ban" as a prohibition, telling someone else to wash and a shower cabin in the list of places no longer count as washing. The appetite note after a fight goes away once the person has eaten.

## 23.89.37 — 2026-11-15

HUD summaries reach the model again and more history fits into the context; old HUDs can be cut out with no summary at all; holidays are written in the extension's language.

### Fixed
- **HUD summaries [HUD_SUMMARY] never reached the model.** SillyTavern measures the history against the context budget before HUD compresses old blocks, and counted them in full — around ten thousand tokens per turn. In a long chat only the last turn fit into the request, and its HUD went into the snapshot, so there were no summaries at all. Now old HUDs are compressed before the count, and the last one, which moves into the snapshot, isn't counted — the request holds several times more history. The chat itself doesn't change. Normal replies, swipes, 🔄 and ➕ were checked.
- **World holidays** are written in the language from the extension settings, not in the language of the card and lorebook. The connection profile list refreshes by itself and with the "↻" button; a missing profile falls back to the chat model. Stopping in the holiday windows really cuts off the model's reply.

### Added
- **"✂️ No summary — cut old HUDs out completely"** (Generation): old HUDs reach the model with no short recap. Saves tokens, but the model remembers worse when and where things happened.

### Changed
- The "How many expanded HUDs to keep" setting is now called **"HUD summary — how many HUDs the model sees in full"**, with a short note on what a summary is and why it's there. "Turn summaries in the text" is now **"HUD summaries in the text — as a card"**.

## 23.89.36 — 2026-11-15

How a holiday is celebrated, new Spells and Abilities views; a removed or disabled holiday no longer sends anything to the model; the chance of past intimacy no longer grows the next morning.

### Added
- **How it is celebrated.** Click a holiday in the calendar and the model comes up with its essence and three details: a custom, a place and an event. Context to choose from: lorebooks, persona, card, recent messages. Details can go to the model as a one-time hint, and on the day itself they go with the turn notes. "Come up with new ones" drops the old ones at once.
- **Spells views** (Body and health): "Dial" — each spell gets its own ring up to the hour it ends; "Tags" — paper talismans whose tails smoulder as time runs out; "List". Expired spells turn grey.
- **Grimoire and Atlas of Gifts redone:** a book entry with an initial, a bookmark and notes in the margins; a map with a cartouche, a route and map symbols. Mastery in the world's words: apprentice…magister with spells, novice…master with innate gifts.

### Fixed
- **Past intimacy the next morning.** The card recalculated yesterday's intimacy without its protection: a 5% act with a condom turned into 33% together with the dice threshold. Now past intimacy keeps its chance; it can only grow during the same night.
- **Holidays and the prompt.** Disabled world holidays no longer remind the model of themselves. A holiday removed with the cross takes its preparation hint and details with it; details of a hidden built-in holiday are not sent either.

## 23.89.35 — 2026-11-15

The Abilities block gets a choice of view, and the conception chance no longer loses intimacy the model left out.

### Added
- **Abilities views** (Customization → Block views → Body and health): "Grimoire" — pages with icons by "Can", "Cannot" and "Cost"; "Atlas of Gifts" — every gift gets an engraving of its element and a mastery scale; "Cards" — the previous look. Clicking the block in the sample leads to this setting.

### Fixed
- **Conception chance.** When the model leaves out "Last sex", the card takes that person's intimacy record from before the chosen HUD instead of losing it. A restored event is not filled in with today's phase, protection and rounds. Intimacy that ran past midnight counts as the same scene, not as yesterday.

## 23.89.34 — 2026-11-15

- **Era look.** With hidden magic, compatible blocks can use a magical look individually in Customization → Era look. Available looks follow the era and kind of magic. The phone, casket and intercepted or overheard messages follow the world's settings.
- **World holidays.** Regenerating clears the previous suggestions immediately. Add holidays by hand with a date, title and description, or remove saved entries individually. Built-in holidays can be hidden and restored individually in each chat.

## 23.89.33 — 2026-11-15

The world is now built from three settings: era, technology and magic. Fantasy arrives in both eras and with two kinds of magic, and people who wield it get mana, abilities with limits, backlash and timed spells.

### Added
- **Era, technology and magic** (HUD blocks → Era, technology and magic) — three independent settings that build almost any world: the Middle Ages without magic, the modern day with hidden demons, elements without spells.
  - **Era**: modern (phone and intercepts) or medieval (casket and overheard talk).
  - **Technology**: from the card and lorebook, primitive, pre-industrial, industrial, modern or future. It tells the model what the world lacks.
  - **Magic**: none, hidden from society or open. Hidden magic doesn't change how blocks look and the world seems ordinary, but the model knows magic is kept secret. Open magic is a fantasy era.
  - **Kind of magic**: spells (schools, runes, portals, enchanted things) or innate powers (elements and spirits, no spells or portals).
  - The world's particulars — who wields magic, what it is called, what it cannot do — the model takes from the card and lorebook, which are already in the request. The settings only set the frame, and magic does not by itself mean portals and scrolls.
- **Fantasy in both eras.** Blocks change their look for magic.
  - With spells: mana crystals instead of batteries, potions, a mage certificate, a ley line, an aura, portal passes, oracle orbs, a rune sign. In the Middle Ages: witch candles, a star charter, a healer sheet, hours of the planets and a sorcerer's coffer with messages, a moon book, a grimoire and wards.
  - With innate powers: incense sticks, apothecary bottles, paper lanterns, the hours of the twelve beasts, ink mountains on the phone. Letters travel by rider and hawk.
  - Any block can go back to its modern look: Customization → Era look.
- **Powers.** People who wield magic get powers. Each part has its own checkbox under the magic choice:
  - **Mana** — a fifth gauge in Body state. Power spends it and story time brings it back: about 10 per hour of rest, a night's sleep refills it. The HUD shows by what hour it will be full and reminds the model how much there was.
  - **Abilities** — the school or gift, its level from novice to master, what it can do, what it cannot do and what it costs. The model keeps power within these bounds: no dragon from a minor illusion, and a new skill comes only through the story.
  - **Backlash** from overstrain — four stages in Illnesses and injuries: dizziness (about an hour), nosebleed (about 3 h), fainting (about 12 h), severe injury (days). The card shows the ladder and how long it will last.
  - **Spells** (with spellcasting) or **Effects** (with innate powers) — what acts on a person and until what hour. The HUD counts the time left by scene time and asks the model to remove what has expired.
  - **Body and power** — the cycle, pregnancy, wounds, fatigue and stress change control over power. You choose whom to tell: the model, yourself, both or no one.
- **Letters in the modern era** (Fine tuning → Communication in the modern era): phone, letters instead of it, or both — for worlds where people write paper letters.

### Changed
- **Purse in the casket** — a pouch of coins and an account book.

## 23.89.32 — 2026-11-15

Each chat has its own look: a medieval story stays medieval and a modern one stays modern. A look can be copied from one chat to another. Plus a new physician's chart in the Middle Ages.

### Added
- **Look per chat** (Settings → Display → Look per chat). Era, theme, palette, colours, fonts, block views, decorations and icons are remembered separately for each chat and come back when you open it. A chat gets its own look as soon as you change something in it. Other chats stay as they were. Chats without their own look use the common one. Prompts, limits, enabled blocks and models are shared by all chats. The background picture is shared too: it can be up to 3 MB.
- **Copying a look.** "Use in this chat" copies the look of another chat (or the common one). "Make common" makes the current look the common one. "Back to common" drops the chat's own look. A switch brings back one look for all chats.

### Changed
- **Physician's chart** (the Physiology view in the Middle Ages). The figure stands in a pointed arch. The body shows veins and bloodletting points, and sore spots are circled with a dotted line. The numbers sit in the margins with a leader line to the spot and never overlap. The four humours with captions fill the corners. Added proportion lines, a leech, a urine flask and herbs at the base. On a phone the chart stands above the list instead of beside it.

## 23.89.31 — 2026-11-15

Every setting in the guide has an explanation, and avatars no longer turn into a long list of buttons.

### Fixed
- **Explanations for every setting.** The guide takes an item description from its hover tooltip, and 51 buttons and checkboxes had none. Now they all do, including every phone screen and casket compartment, the era, diary, dreams, world, the side panel edge, custom stats and "Turn everything on" in Fine tuning. All explanations are translated into English.
- **Avatars in the guide.** The "All settings" list showed "Replace the image" and "Delete the entry" buttons for every uploaded avatar. Now the section has only "Add an image" and the panel explanations: how one picture covers several names and why to pin avatars. The guide also picks up the explanations for lorebooks and the archive cache.

## 23.89.30 — 2026-11-15

The settings get a detailed guide, and block settings sit in their own sections.

### Added
- **📘 Guide** — a button next to "Archive" in the HUD settings. How the HUD works, a quick start, every setting, everything the model writes, and a search. The settings list is built from the panel itself, so it always matches it. Available in Russian and English.
- **New "?" explanations** for the scene header, the life tiles, the news ticker, combat and chase views, bets, promises, consequences, factions, "Meanwhile", twists and the relationship graph.

### Fixed
- **Block settings in their own sections.** Sixteen options had landed in "Body and health" although they do not belong there. Question badges, one-off hints and translation protection moved to "Display"; invitations, thread deadlines, promises, bets and consequences to "Memory and plot"; "Who does not know what", trust locks and scars to "Characters"; "Meanwhile" and holidays to "Diary, dreams and world"; intimacy reminders to "Intimacy". Pregnancy options now sit right under the "Pregnancy" toggle.

## 23.89.29 — 2026-11-14

### Added
- **World holidays.** The phone calendar gets a "✦ Holidays" button: the model finds the fandom's holidays or invents its own from the chosen context. In the window you pick the sources (the lorebook and which books, the persona, the card, in any mix), the connection profile and how many holidays — a number or "as many as it finds". For a known universe it takes canon first, and where canon is thin, invents holidays that fit it; for an original one it works from its materials. The answer comes as a JSON list: dates and names are shown neatly, a cross leaves a holiday out, and the rest go into the calendar as a separate "World holidays" calendar. The holidays already added are listed there too and can be removed.
- **A reminder to the model** of a world holiday: on the day, also two days before, or never (🔔 in the settings). It is one line saying the event exists in the story.
- **"Start getting ready?"** — a week before a world holiday (the number of days is a setting, 0 turns it off) a plate shows above the tabs of the latest reply. "Yes, start" lets the model know in the next reply that the event is near and preparations can begin; the answer is remembered, so it asks once.

## 23.89.28 — 2026-11-14

### Changed
- **Factions and reputation** now come first in the World tab, above the top news.
- The World tab screenshot in the README is retaken.

## 23.89.27 — 2026-11-14

Six new story layers: what is building up, bets, factions and three archive tabs.

### Added
- **Building up.** HUD sees where what has piled up is heading: days without sleep, food or water, stress from 85, energy down to 10, a negative balance, a Chekhov's gun past its deadline. A plate appears on the person's card: what is building up, and on a tap, why and the "Suggest to the model" and "No thanks" buttons. A suggestion goes to the model once, in the next reply; a refusal is remembered too. Turn it off in the settings (⚡ Consequences).
- **Bets.** Who bet whom, on what and what is staked. The model writes the bet on the card of whoever made it, and HUD shows it on both sides, on the second card with a dashed frame and the outcome flipped. Turn it off in the settings (🎲 Bets).
- **Factions and reputation** in the World tab: how gangs, the police, guilds or classmates see the player or the character — a scale from −100 to 100, the attitude in a word, why, and shifts from past turns. In the settings: toward the player, the character, both (two tabs) or off.
- **Archive: three new tabs.** "Mood" is a calendar of story days, each cell coloured by the day's mood. "Places atlas" lists every place of the chat: visits, who comes most, who lives and who works there, the last visit. "Relationship map" is a table of pairs: turns spent together, whose trust is falling, who hasn't met in a while.
- The new plates keep their details folded; they slide out on a tap on the title.
- The sample HUD shows all the new plates, in Russian and English.

### Fixed
- **The milk bar in the Nursery** for a nursing mother was always empty: its variable shared a name with the scene tempo one.

## 23.89.26 — 2026-11-14

Date, time, temperature and wind in the format you are used to; the scene time can be fixed by hand.

### Added
- **📅 Date format** (in the settings under the language): 17.10.2024, 2024/10/17, 10/17/2024, 2024-10-17 or 2024年10月17日.
- **🕘 Time:** 24-hour (21:40) or 12-hour (9:40 PM). Call and voice message durations stay as they are, and so do "9:05 in the evening" and "9:40 PM" from the model.
- **🌡 Temperature:** °C or °F in the weather, forecast, phone, Daily life and body temperature.
- **💨 Wind:** as the model writes it, m/s, km/h or miles per hour.
- The model writes as before (day.month.year, 24-hour, °C): the HUD reads month, holidays, time of day, cold and heat from that. The new formats only change what the card, the archive and the versions window show.
- **Editing the scene header.** In ✎ mode, tap the clock, date, weather, mood or atmosphere: the fix is written into the message's HUD and the model continues from it. Date and time can be typed in the format from the settings.

### Changed
- Model instruction: the scene time moves on from the previous HUD, not from the real clock or from a "current time" line some presets insert.

## 23.89.25 — 2026-11-14

Season screenshots in the README and an updated card shot.

### Added
- **Seasons and holidays in the README** (the "🎬 Scene" section): four modern seasons, four medieval ones, New Year by day and at night with fireworks, Halloween and Easter.
- `tests/tools/season-shots.mjs` re-shoots them from the seasons stand without SillyTavern. With "holidays" ticked, the stand puts spring in Easter week.

### Changed
- The full card screenshot in the README is re-shot in Russian and English.

## 23.89.24 — 2026-11-14

### Fixed
- **The "Favourite treat" icon** is a wrapped sweet; the old one looked like a "no entry" sign.
- **Tile labels on the companion card** wrap by words with the icon kept at the start: "Favourite treat" in a narrow tile no longer breaks away from its icon.
- **The English sample HUD** shows the companions' age, "Wants" and "Favourite treat", like the Russian one.

### Changed
- **The Companions tab screenshots in the README** are retaken with the new cards.

## 23.89.23 — 2026-11-14

### Added
- **A richer companion card.** Under the name: age, health in one word (healthy, tired, wounded, sick, a malfunction for machines) and when it last ate. Five-step need bars, "Wants" and "Favourite treat" tiles (the model writes them when they are known), and a trail at the bottom: paws, hooves, bird tracks, a wave for a snake, sparks for a spirit. Age, wants and treat show in the tamagotchi and the classic view too.
- **New animals with their own portraits:** a fox (an arctic fox, a fennec), a bear, a horse and a pony (a unicorn gets a horn, a pegasus wings), a rabbit, rodents (a hamster, a rat, a mouse, a squirrel, a ferret), an owl, a bat, a snake. Dog breeds such as a Dalmatian, a husky or a shepherd are recognised as dogs.
- **The coat follows any colour in the name.** A black cat is drawn black, an arctic fox white, a bay pony bay; two-tone coats ("black and white") too. Patterns on top of the fur: stripes for tabbies and tigers, spots for spotted animals and Dalmatians, patches for calicos and piebalds.
- **Eye colour**, wherever it comes up: "sapphire eyes", "green-eyed", "with brown eyes", two colours for heterochromia.
- **The HUD remembers each companion's coat and eyes** in the chat data. Once the cat's eyes were called blue, they stay blue even when the model doesn't mention them. A new mention replaces the old one, and re-rendering an old message doesn't overwrite a newer one.
- **The "how it changed" slider on the body map** steps through that turn's clothes and body marks, not only sensitivity: you can see when the coat came off and when the hickey appeared. A turn where the model named no clothes keeps the clothes of the turn next to it.

### Fixed
- **A "single" or "free" status ends a marriage.** A marriage from old turns stayed on the graph and in the family tree even when the character's status said "single"; now it becomes an ex. And "married to …" in the status adds a marriage when the model didn't write it in the relations.
- **Namesakes with different first names no longer merge into one person** ("Ida Larsen" and "Nina Larsen"). "Katerina" and "Ekaterina", the Russian and English spellings of one name still match.
- **"Without a glove" means no gloves.** "Left hand without a glove", "without white gloves", "no gloves" drew gloves on the body; now an item is off when "without" comes right before its name. "A sleeveless dress" stays a dress.

## 23.89.22 — 2026-11-14

### Fixed
- **The family tree no longer makes family friends into uncles.** Children call any grown-up "uncle" ("strict uncle", "kind uncle with cookies"), and that word went straight into the label under the card: "uncle · child" stood under every man, even after the answer "Not family". Now "uncle", "aunt" and "nephew" reach a label only once the kinship is confirmed: the uncle is a parent's sibling, or the player said whose sibling he is. "Not family" removes the word everywhere, including from a twin brother.

## 23.89.21 — 2026-11-13

### Changed
- **The autumn gust of maple leaves** crosses the scene only in windy weather, including wind with rain or a storm. On calm days it is gone, and its seven leaf animations stop.

## 23.89.20 — 2026-11-13

The moving weather scene puts no more load on the browser than before the new drawings.

### Changed
- **Stars no longer twinkle for nothing in daylight.** While they can't be seen, the star layer is switched off entirely.
- **Fireflies** run only on quiet summer evenings and nights, when they are visible; otherwise their layer is off.
- **New Year tree lights** of one colour blink together: four animations instead of twenty-two.
- **The spring puddle reflection** builds only trunks and crowns, without the hidden birdhouse and birds.

## 23.89.19 — 2026-11-13

Two weather scene fixes after a live check of every season, weather and time of day.

### Fixed
- **No rainbow in the dark.** After rain or a storm in the previous turn it hung in the sky in the evening and at night; now it shows only in daylight.
- **The snowman no longer sinks in the snow on a tall card.** Snowdrift height was a share of the scene height, so on a tall card the drifts doubled and buried him up to the hat. Now they are no taller than on a regular card.

## 23.89.18 — 2026-11-13

Weather scenes polished: bare trees, spruces and birds redrawn, the medieval era gets its own winter, spring gets a far view.

### Added
- **Spring far view:** patchwork fields on the hills (plowed land, rapeseed, winter wheat, boundaries, a hedge, a road), a farmstead with a half-timbered house, a barn and blooming apple trees, a windmill with turning sails.
- **Medieval winter:** log huts with log ends, a steep plank roof under snow, a ridge horse and a window in a carved frame; a castle on a far hill that hides behind the trees and spruces on a narrow card; a snowman wearing a clay pot, with a sash and a birch besom; a wooden sledge.
- **A birdhouse** with a chick in the hole: when the starling brings a worm, the chick stretches up and opens its beak (in March the starling carries twigs).

### Changed
- **Bare winter trees** grow by branching: the trunk tapers, forks have bark swellings, snow lies on top of the thick branches, the branches are shorter. Spruces and the New Year tree are drawn in tiers with drooping boughs and snow caps.
- **The woodpecker** sits on a twig by the trunk, **the bullfinch** on the lamp's cap, **the sled rope** lies on the snow.
- **Autumn:** campfire smoke rises in puffs and fades, the lantern stands on the fence post, the hedgehog is drawn as one piece, the dark spot in the tree crown is gone.
- **Halloween pumpkins** have carved cuts with rind thickness and different faces; they glow from inside in the evening.
- **The gull** is redrawn with wings growing from the shoulders. **The sailboat** no longer rises above the horizon in the evening.
- **Medieval summer:** the boat lies over the sand castle and the nets, the bucket and spade are wooden.
- **Narrow cards:** the spring bush and tulips no longer cover the right tree, grass and a dandelion stand between the trunks; the first winter house's wall base is under the snow; the summer umbrella sits in the right corner with the towel under it.

## 23.89.17 — 2026-11-13

Weather scenes got richer: new details in all four seasons, the old ones redrawn, and the hedgehogs walk like hedgehogs.

### Added
- **Summer:** a palm with a curved ringed trunk, feathery fronds and coconuts, a lighthouse on the cape (its beam turns at night), a kite, a crab, shells and a starfish, clouds.
- **Autumn:** a scarecrow with a crow, pumpkins, a lantern on the fence, mist over the meadow, a gust of maple leaves.
- **Winter:** snowy spruces, a sled with a trail of footprints, a street lamp with a bullfinch (at night, a cone of light and a pool on the snow).
- **Spring:** a duck leads her ducklings across the grass in the middle of the meadow (the mother pecks at the grass, the ducklings waddle), tulips, clouds.
- **Night lights on their own layer:** the lighthouse beam and the lantern and campfire glows no longer dim with the darkened scene.

### Changed
- **Hedgehogs.** The first hedgehog goes from the apple tree to the burrow in short runs, sniffs at every stop, and its legs move only while it walks. At the burrow it greets the second one nose to nose, both go inside, then the first one walks back. The second one sits at the entrance facing the first and waits for it.
- **The burrow** is a mound of earth with fallen leaves, a root over the entrance, dry grass and pebbles; the entrance darkens with depth.
- **Snowman, sandcastle, campfire and flowerbed flowers** are redrawn.
- **Spring flowers and tulips** stand between the trunks and never overlap the trees at any width; on a narrow card the extra ones hide.
- **The far winter house** is opaque, same size.

## 23.89.16 — 2026-11-13

Translations into other languages are complete: the HUD is written in the translation language, and the Customization sample is translated along with the interface.

### Added
- **✍️ HUD in the translation language** (under 🌐 Language, on). With a language from the table (Chinese, Spanish and others) the model writes HUD values in that language, like the story, instead of English. Keys and short codes stay English: the HUD reads the block by them. Off: values in English, as before.
- **The Customization sample in the translation table.** The made-up story of the sample is translated too: its rows are at the end of `translations/template.csv`, marked "Customization sample". With a language from the table the window shows the sample in that language. People's names and codes are not translated: the HUD links people across tabs by them.
- **A third new view for eight blocks** (shipped in 23.89.12 without a note): trust scars — "Patches" (a heart with sewn-on patches), invitations — "Paper plane", "Does not know" — "Puzzle", weight and height — "Tape measure", end of pregnancy — "Moon", promises — "Chain", "Meanwhile" — "City at night", "Who knows what" — "Bubbles". Invitations show the face of whoever invites.
- **Richer thoughts and subtext.** "Echo" — a nautilus shell and waves, "Fogged glass" — a framed window with city lights, "Ultraviolet" — evidence with a tag, a ruler and a torch, "Behind the mask" — a baroque Venetian mask with lace, pearls and feathers.

### Changed
- **Dark themes get dark paper.** Clearance badges, the dossier, the invitation card, notes, tags, the herbarium, the novel page, the ink letter and the scale dial are dark on dark themes and stay as they were on light ones.
- Lists in values also split on the Chinese commas "，" and "、": Chinese values no longer merge into one pill.

### Fixed
- **Pregnancy exams and swipes.** An opened exam showed in every swipe of the reply. Now it is open only in the swipe where it was opened: in another swipe the exam is closed again and the model doesn't know the findings; going back opens it.
- Holidays in the phone calendar ("New Year", "Easter", "Christmas") stayed in Russian in the English interface.
- The "remove scar" crosses sit exactly in the centre.
- View animations at rest no longer freeze mid-turn: badges, tags, bubbles and feathers stand straight.

## 23.89.15 — 2026-11-13

The family tree question about an "uncle" goes away right after you answer.

### Fixed
- **The "Whose brother is he?" plate** stayed after a choice: the card was not rebuilt because the tree is drawn lazily and its markup did not change. Now the plate goes away at once and the tree redraws with the answer.

## 23.89.14 — 2026-11-13

New views for seven blocks; Customization follows the card order, every click on the sample leads to its own setting, and changing a view no longer loses the scroll or makes the HUD blink.

### Added
- **Views for seven blocks** (Customization → Block views). Pregnancy — "Mobile", "Knitting", "Sprout", "Week". Relations — "Lockets", "Address book", "Ivy", "Contents". Combat — "Fighting game", "Tactical tablet", "Chess game", "Summary". Relationship graph — "Coats of arms", "Seating", "Tapestry", "Matrix". Family tree — "Crown", "Book of lineage". Timeline — "Ship's log", "Music staff", "Storyboard", "Day ruler". Emotions — "Stained glass", "Palette", "Swatches", "Gradient".

### Changed
- **Customization follows the card.** Character blocks come in the order of the rows in the tab: plaques on top, look, body, location, thoughts, things and plans, ties, drama, intimacy. Tab blocks come in the order the player has the tabs (pinned first); move a tab and its section moves too. Memory goes top to bottom, as on the card. "Header and name" comes before "Portrait", the "Details" sections follow the card, "Body handwriting" sits with the body diary.
- **Desire under the cycle, the "who knows what" grid and "A secret surfaced in an argument" are in the main settings** (HUD blocks → Body and health, Memory and plot): they set what the HUD shows and how it behaves, not the look. "Reset", "Default" and "As it was" in Customization no longer touch them.
- Kinship words on family tree tags and in "mother → daughter" labels are translated in the English interface.

### Fixed
- Clicks on the sample went to the wrong place: Relations and the headers of Emotions, Invitations and Promises led to the general background, Pregnancy to the babies in the womb, Timeline to the route, body diary entries to the regular diary.
- Changing a view in Customization reset the relationship graph to a placeholder: the tree went back to "Ties" and the scroll jumped. Now the graph and tree are built at once, the "Family" view, zoom and scroll stay, and the scroll keeps to the same block.
- Changing a view made the preview blink: the open tab faded in again and decorations restarted from the first frame. Now only the block itself changes.

## 23.89.13 — 2026-11-13

The family tree no longer turns a family friend the children call uncle into the mother's brother, and asks whose brother he is.

### Added
- **The tree asks about an "uncle".** When the model calls someone an uncle, aunt or nephew and the HUD has no kinship with the child's parents, a question appears above the tree: whose sibling is this — one of the child's parents — or "Not family". The answer is kept in the chat: family stays in the tree even after the model stops writing it, and "not family" is never asked again and stays out of the tree. Twins are a pair: an answer about one covers the other. One button is highlighted as the likely answer. Records of children from the Nursery count too.

### Changed
- The main character's branch is labelled with the main character's surname first, even when the children carry the mother's surname.

### Fixed
- A family friend the children call uncle became the brother of the child's first parent in the tree and dragged that parent into someone else's branch. Now a parent who knows the "uncle" as someone else (a business partner, a friend's husband) is not taken as his sibling, and without kinship in the HUD the "uncle" is added only after an answer.
- English kinship labels with adjectives — "strict uncle", "icy little niece", "protective older brother" — now count as kinship, like Russian ones. "Called uncle", "like an uncle", "best friend's uncle", "hates her father" do not.

## 23.89.12 — 2026-11-13

New views for the diary, body diary, intercepts, thoughts and subtext; the Nursery asks who got the age wrong and decides on its own who is a child; children show up in the family tree.

### Added
- **Diary views** (Customize → Block views). Diary — "Spread" (a book page with a ribbon bookmark and a drop cap), "Private blog", "Typewriter". Body diary — "Silk", "Kiss", "Thermogram". Intercepts — "Terminal", "Transcript", "Reels", each with its own chat tabs. All 40 diary moods differ in every view by colour, icon and mark; pages stay dark on dark themes.
- **Thoughts and subtext views.** Thoughts — "Echo", "Lantern", "Misted glass". Hidden subtext — "Invisible ink", "Ultraviolet", "Behind the mask".
- **One more view** for eight blocks: weight — "Tape measure", end of pregnancy — "Moon", "Doesn't know" — "Puzzle", trust scars — "Patches", "Who knows what" — "Bubbles", promises — "Chain", invitations — "Paper plane", "Meanwhile" — "City at night".
- **"The age doesn't match".** When a child's age by HUD and in the model's reply differ more than the model's words allow ("2 years" means two to three), the card asks "Who is wrong?". "The model" — HUD keeps its age and gives the model the right one from the next turn. "HUD" — HUD moves the birth date to match the model. On a new jump HUD asks again.

### Changed
- **The Nursery is the child's card.** A child younger than the age in settings is shown in the Nursery even if the model wrote them as a regular character; an older one gets a regular character card instead of a "grown up" line.
- Memory height goes up to 1500 px; the tab height setting now applies to intercepts too.

### Fixed
- Children born during a time skip showed as newborns: the birth was dated to the first scene after the skip. Now the age comes from the model's reply and the birth date is moved (it also reads "born in February 2028").
- The family tree missed children when the kinship came with a description: "her restless two-year-old son", "beloved mom", "a son he doesn't know". "Sworn sister", "godmother", "a second mom" are not counted as kin. Relations of children from the Nursery go into the tree too.

## 23.89.11 — 2026-11-12

The phone can be regenerated apart from the rest of the HUD, phone rumors get a date and time, and scars, theme pictures and section styles now work where they stayed silent.

### Added
- **Regenerate only the phone.** A faint ↻ icon in the phone's status bar. The model gets only the part of the instructions about chats and apps. If it sends the whole HUD or a full message, only the chats and apps are taken, the rest of the HUD stays as it was. Tap again to cancel; the previous phone goes to «↶» on the card, several versions are kept.
- **Date and time on phone rumors and comments.** The date and hour come from the turn where the entry first appeared, the minutes and seconds are its own and never later than that turn. The time is remembered: old entries keep it, new ones get the new turn's time. Feeds go from newest to oldest.
- **Every theme picture one by one.** When one theme layer holds several drawings (the Vampire theme's fangs, medallion and candelabrum), each gets its own button and can be hidden alone. Clicking such a drawing in Customization opens a menu: the drawing itself or the block above it.

### Fixed
- Trust scars of a swiped-away variant stayed when the new swipe came without a HUD (a refusal, a cut reply), and later cards and the model saw them. Only scars the current variant confirms remain now.
- "Image in the header corner" and "Eclipse ring" didn't work in a banner header.
- Section styles (Moon glass, Label and others) and Ink wash didn't reach the Key block and its views.
- Label on dark themes: cards stayed dark while the text turned black and unreadable.
- Phone: the anonymous icon in Rumors sat below center; in Contacts the circle stood above the name instead of beside it; on the lock screen the notification avatar was faded, off-center and slid under the text with the Pill style.
- Two generations for one message no longer start at once.

## 23.89.10 — 2026-11-11

Eight blocks get a choice of view, "Meanwhile" moves to the World tab, phone rumors look like a live feed, and long Memory lists fold like the character ones.

### Added
- **Views for eight blocks** (Customization → Block views): two new views next to each old one. Weight and height: "Bathroom scale", "Silhouette". End of pregnancy: "Herbarium", "Path". "Doesn't know": "Redacted", "Blind spot". Trust scars: "Kintsugi", "Stitches". "Who knows what": "Doors", "Clearance". Promises: "Knots", "Who to whom". Invitations: "Invitation card", "Wax seal". "Meanwhile": "Cameras", "Novel chapter".
- **"Meanwhile" is in the World tab**, right under the headlines. When a turn has no World tab, it stays in Memory.

### Changed
- **Phone rumors.** "People say" and "Online chatter" tabs with counts. Rumors are whisper bubbles: the fresh one stands out, older ones fade. Comments are a post feed with an anonymous avatar and a post number; tap "Anonymous" to see the nickname.
- **Memory:** Timeline, Promises and the people in "Who knows what" fold after three items, like character lists: three and a "More N of M" button on phones, three and a scroll on PC.

### Fixed
- "[g1] fired" and "[p1] kept" mark the gun or promise itself instead of replacing it with the word; leftover "fired" and "-" items are gone.
- Memory sent as updates no longer brings back removed items or gets cut when carried over.
- An unanswered invitation or promises show the Memory tab even when the turn has no other memory; the invitation badge finds the card in any view.
- Initials in "Who knows what" no longer come from prefixes like "THE".
- A reply translated before 23.89.8 no longer keeps the translated HUD label ("[平视显示器]") above the card.

## 23.89.9 — 2026-11-11

One model can write the story and another the HUD: the HUD is written by a separate request through the chosen profile. The archive collapses and filters long lists, and pregnancies no longer go missing in it.

### Added
- **➕ HUD as a separate request after the reply** (Generation → HUD regeneration). After every character reply the HUD is created by a separate request — through the "HUD regen profile" if one is chosen. One model (a local one, for example) can write the story and another the HUD. It works instead of "HUD in every reply": turning one on turns the other off. Before, the chosen profile only worked for the 🔄 and ➕ buttons, and with "HUD in every reply" the main model always wrote the HUD.
- **Archive: status filters.** Secrets: unrevealed and revealed. Guns: hanging, building, fired. Relationships: changed and trust. Timeline: dates, places and pregnancies. Pregnancies: ongoing, birth, lost. Each filter shows its count.

### Changed
- **Archive: newest on top, long lists collapsed.** Every tab except statistics and the dashboard shows the latest 10 records first, then "More", "Show all" and "Collapse". The timeline puts the latest day on top and the latest event of a day first. A person's card in Relationships shows the six latest rows, the rest under "More".
- A connection profile for a text model (Text Completion, local KoboldCpp, llama.cpp and others) gets the HUD, music and assistant questions in the profile's instruct template. Before, the messages were glued into plain text with no roles.
- The archive timeline marks the start of every pregnancy, not only births and losses.

### Fixed
- The archive no longer loses a pregnancy when, after a miscarriage, the model kept writing the old term in the HUD without marking the loss: the next pregnancy was merged with the previous one, and the miscarriage covered both. Now a birth or loss marked in the chat is a boundary, and so is a term that dropped after three weeks of story time.
- A pregnancy confirmed by a test gets into the archive even if the model hasn't put it in the HUD yet. An unconfirmed conception isn't shown, so the roll isn't given away.

## 23.89.8 — 2026-11-11

The HUD no longer breaks when the chat is translated by SillyTavern's built-in translator, and the card of a translated reply is shown in the translation language.

### Added
- **🛡 Protect HUD during chat translation** (main settings, on by default). For SillyTavern chat translation (the Chat Translation extension: Google, Yandex, Bing, DeepL and others). The HUD block is no longer sent for translation: only the prose goes out, so replies translate faster. The card of a translated reply is shown in the translation language by the same service; translated lines are remembered, so a reload makes no new requests. The message and the model's prompt keep the original. Card lines are sent to the chosen translation service too; if it is down, the card stays in the original.

### Fixed
- Chat translation mangled the HUD block: "[HUD]" got translated, keys and quotes changed, and translated junk hung above the card. Messages that were already mangled repair themselves when shown.
- Translated prose stuck to the HUD block ("wind.[HUD]"): line breaks where the text was split are kept now.
- The ExtBlocks extension keeps its blocks in the same message field as the translation and wiped the translation on edits, on every new reply and when a chat opened. Now the translation stays, and ExtBlocks blocks are added after it.

## 23.89.7 — 2026-11-11

The HUD interface can be translated into any language, through English, with a spreadsheet.

### Added
- **Translations into other languages.** Every interface string is in the `translations/template.csv` table: the English text and an empty column for the translation, with the Russian original only for reference. A translator needs neither Russian nor code. A string without a translation stays in English, so even a partial translation works. A built language appears in the 🌐 Language menu by itself. The guide for translators is `translations/README.md`.
- **Check your own translation right in the HUD.** In the settings under 🌐 Language there is "📄 Load a translation (.csv)": the HUD switches to the file's language at once and says how many strings were taken. Rows with errors (a lost `{1}`, a different tag) go to the console with the reason. The file is kept only in this browser and doesn't touch the extension files, so updates from SillyTavern keep working. "✕ Remove" brings back English.

### Changed
- With a language from a table, the model gets its instruction and hints in English and writes the HUD in English, because parsing understands Russian and English. CSS labels, English strings the code assembles itself and zodiac signs are translated by the table too.

### Fixed
- Switching the language without a reload no longer leaves pieces of the previous language: the zodiac sign on the card, settings hints and parts of cards that were off screen at that moment are translated again.

## 23.89.6 — 2026-11-11

### Fixed
- In the English interface the "Max height of tabs (0 = default)" setting stayed in Russian. The translation existed, but for labels like "(…):" the translator cut the closing bracket together with the colon and could not find the string. Such labels are translated now.

## 23.89.5 — 2026-11-10

Theme "Reset" brings back the whole look, and the Customization sample became one coherent made-up story.

### Changed
- **Theme "Reset" — the whole look back to the defaults.** It used to bring back only the colors and fonts that themes set, while the header corner picture, the portrait decoration, drawings by place, paper and seal, block views and pictures hidden one by one stayed. Now all Customization styling is reset. Window behavior is left alone: Detailed mode, "Click opens its setting", animations, the budget. "↶ Step back" brings everything back.
- **The Customization sample is one coherent story.** Times, people and events agree across blocks: who called whom and when, promises and deadlines, diaries no later than the scene, dreams only for those asleep, height and age as on the cards. A new twist — the brother's spare key.
- **The player in the sample has no ties to anyone in it.** They spend their own evening at home, and no sex is set in their looks. Lilian's partner is a new character, Artyom, with his own card.
- Blocks the sample lacked are in: a chase in combat, someone misled in the secrets grid ("wrong"), "broken" and "changed clothes" in daily life, a hidden pregnancy with its reminder.
- The examples in the model instructions and in the tests use made-up people. Unused lines were removed from the English dictionary.
- The README screenshots were retaken on the new sample.

## 23.89.4 — 2026-11-10

Tab height is set by one setting, and in Customization a click on the sample leads to the right setting.

### Added
- **Maximum tab height.** A new setting "📏 Max height of tabs (0 = default)" sits right under the Memory height. A number from 200 to 1500 px sets one height for every tab: character, "you", diary, world, dreams, companions, daily life. Anything taller scrolls inside the tab. 0 keeps each tab as it was (220–460 px). Less than 200 is raised to 200. Intercepts never go below 340 px, otherwise there is hardly room for the chat. The phone keeps its own height, and Memory has its own setting.
- **A click leads to the setting.** In Customization, clicking any part of the sample opens the setting behind it: the section opens, the panel scrolls, the field lights up. The 🎯 "Click opens its setting" button in the window header turns this on and off.
- When a card's settings sit in different sections, a short menu by section opens at the click. A section with more than three settings is one line with a counter and opens them all at once.
- **Theme pictures one by one.** Theme drawings get a list of the pictures now on the card. A click hides or brings back one picture and leaves the rest. Each theme has its own list.

### Changed
- The Memory height limit is raised from 600 to 1500 px.

## 23.89.3 — 2026-11-10

The phone gets its own looks, settings and new apps, and HUD no longer flashes raw code.

### Added
- **Phone types:** iPhone, Android and Keypad. The keypad phone has a monochrome screen, a numbered menu and a working keypad: a digit opens an item, OK unlocks. Separately, a cracked or shattered screen.
- **A Settings app in the phone.** Everything about the phone in one place: type, clock, notifications, theme, message colors, icons, which apps to show. The values are shared with the main settings and Customization.
- **A Rumors app.** The last 10 rumors and 10 city comments, taken from what the model already writes. A comment's author is hidden until tapped.
- **Appearance.** Notification styles (stack, pill, timer ring, bubble), five lock screen clocks, and a background for a single chat: a ready-made one or your own photo.
- **The next plan** on the home and lock screens, and a birthday today or tomorrow.
- **"Last seen 23:10"** in a private chat's header, and a name color for each group member.
- **The phone in someone else's hands.** The `[BY: who]` tag shows "Not the owner: who". What the person did off-screen stays hidden until tapped; a blocked contact replaces the input field.
- **A contact under a false name.** A mask badge is visible at once, the real name only on tap.
- **What became of calendar entries:** done, cancelled, moved. A move does not create a second entry and leaves a trace on the old day.
- **Who paid.** When someone else pays the bill, the phone owner's money is not spent.
- **Rumors and Settings icons** in every theme set, with each theme's own objects.

### Changed
- **No raw code and no reloads.** Settings and looks apply at once. Changing the language and loading settings from a file no longer reload the page. While a chat opens, a "Building HUD…" plate replaces the raw block.
- **Medieval:** icon tiles are warm parchment instead of blue.

### Fixed
- **Invisible spaces between JSON parts** (U+2800, U+2007, U+3000) no longer break HUD parsing.
- **Phone body corners and the notification backing.** Blur leaked past the rounding, and a rectangle sat under the round pill.
- **Previews and notifications** no longer show raw forward and reply tags.
- **The open tab** is kept when cards are rebuilt.
- **Schedule:** leftovers like a weekday with commas no longer get into a plan's title.

## 23.89.2 — 2026-11-10

A review of what HUD decides on its own, without the model writing it.

### Fixed
- **The combat block no longer stays in the prompt without combat.** HUD read not only the story but also the HUD block of the last reply and the model's reasoning: one "explosion" in memory or "does not attack" in a plan kept the combat block on for dozens of peaceful turns. Now only the story counts, without viewers' nicknames.
- **More accurate combat words.** "Dragon", "epaulettes", "panic attack", "burst of laughter", "not within a cannon shot", "not even at gunpoint" and "the smell hit her nose" no longer count as danger.
- **A fresh wound turns combat on only right after it happens.** The model keeps an injury at the "fresh" stage long after the fight is over. Now the wound must be at 10% recovery or less, and "fresh" and the wound itself must be in the same entry.
- **Intimacy no longer starts from stray words.** "The jokes ran out", swearing, "has cancer", "the bullet penetrated the wall" are not a scene.
- **The body diary no longer extends intimacy by itself.** It is written only during intimacy, and its "desire" mood asked for that part of the prompt again the next morning. Now only the text of the entry counts.
- **Mood for music.** Words are matched from the start of the word ("burnt" is not grief, "restless" is not calm), whichever comes first in the text decides, and "a collapsed romantic illusion" or "without fear" no longer count as what they name.
- **Dreams in Daily life.** A dream was attached to everyone who slept that night, even to someone who did not sleep at all. Now it belongs to the person named in it; if that is unclear, it goes to the common list of dreams.
- **"Broken" means only what gets repaired.** A cup dropped in the street, a smashed vial and torn underwear stay events of the day, but no longer hang as broken things at home or go to the model.

## 23.89.1 — 2026-11-09

### Fixed
- **Music and assistant settings work again.** Since 23.88.100 the settings panel stopped while wiring them up: their checkboxes and fields could be clicked but changed nothing. Choosing another connection profile did not stick, the 🔄 button brought back the original one, and requests went to it. Profile lists now really update on their own.
- **X-ray under the cursor.** On mouse hover the penis stayed in place and only the hips moved. Now everything moves in one rhythm, same as on tap.
- **Body map on wide screens.** The list of zones was squeezed into a sideways strip, with labels stretched into narrow columns. It is now full-width rows: three in view, the rest scrolls down.

### Changed
- **The samples caught up with the new blocks.** The Customization sample now shows promises with every status and Meanwhile in both languages, and jealousy is written with names, as the instruction asks.

## 23.89.0 — 2026-11-09

Ideas from the Chinese SillyTavern community: "knowledge isolation", the "yesterday curse", affection locks, promises and parallel scenes. Only ideas were taken, no code.

### Added
- **Not everything was yesterday.** In the snapshot for the model, facts, promises, guns and secrets carry a number and an age — "[f3 · 5 days ago]", and shared memories carry an age. The HUD finds when an entry first appeared and counts by scene dates. The model no longer calls something from a week ago "yesterday". The marks never reach the message.
- **Memory as updates — by number.** The model can change an entry by its number — "[f3] new text", remove it — "- [f3]", a secret keeps its "id". Before, entries were matched by their first words, and one rewritten in other words got duplicated.
- **Who does not know what.** The character card gets a "Does not know" line from the secrets where they are among those not told. When someone who knows a secret and someone who does not are both in the scene, the model gets a reminder not to let it slip, once every eight replies.
- **Trust locks.** Trust grows in stages with lines at 20, 40, 60 and 80. A line can be crossed only on a turn with a key event: help with nothing to gain, danger faced together, a shared secret, support in a weak moment, a sacrifice. Talk alone keeps trust just below the line. When trust is right at the line, the model gets a reminder once every eight replies.
- **Promises.** A new list in Memory: who promised whom what, by when, kept or broken. A promise past its date is marked "overdue", and the model gets a reminder to settle whether it was kept. A kept or broken one shows for one turn, then goes.
- **Meanwhile.** 1–2 important people off screen: where they are, what they are doing and thinking, what they know about the main events, what they do not, and what they guess. A collapsed block in Memory. The model continues their last entry, with no extra requests.
- **Zodiac sign by date of birth.** In Age, the sign next to the date of birth is counted from the date itself, not taken from the model.
- New switches in the main settings: "Who does not know what", "Trust locks", "Promises", "Meanwhile". All on.
- Icons of promises and Meanwhile follow the Icons setting: emoji, pictures in the collapsed header, or pictures everywhere.

### Checked and fixed before release
- Ages come from a ledger kept in the chat itself, like the music cache: for each memory entry, the date it first appeared. Each new turn adds to the ledger from the latest messages, and old HUDs are no longer parsed. A full pass over history (up to 150 messages) happens once, for an old chat without a ledger. Opening a long chat does not slow down, and the budget estimate leaves the marks out.
- When the card background is light but the theme colors text light (a dark theme with a light background), text in promises, Meanwhile and "Does not know" takes the text color from the settings and stays readable.
- An entry the model rewrote in its own words is recognized by shared word roots instead of counting as new ("today").
- "- [f3]" on a first turn or without memory updates no longer stays as an empty list item.
- Promise status understands "fulfilled", "failed" and the Russian "выполнено", "не сдержано", "сорвано".
- Whoever is in the scene right now is left out of Meanwhile, even if the model wrote them there.
- The zodiac sign also understands dates like 1989-09-22.
- **Jealousy in chat shows the names, as in the sample.** The "who, over whom" names used to appear only when the model wrote exactly "jealous of X over Y" in one fixed form, and the instruction never asked for it. Now the model writes "the one they fear losing → the rival: how it shows", and the HUD also understands other forms: "of Y over X", "over X because of Y", Russian forms, and a rival alone ("jealous of Y"). A long phrase is not taken for names.

### Changed
- **Phone: long lists open smoothly.** The button under a list opens and closes it smoothly instead of with a jump, and its arrow turns along. When the system asks for less motion it happens at once, as before.
- The button says honestly how many are hidden and how many there are: "4 more of 7", and when open, "Collapse 4". The number used to be "all minus three" and was wrong when cards sit two to a row.

## 23.88.103 — 2026-11-09

### Changed
- **Underwear sits right under clothing, not at the very bottom of the card.** The Underwear row was missing from the field order and slid to the end.
- **Underwear is drawn as what is worn.** The picture used to be always the same — a bra and panties, men in boxers included. Now the silhouette comes from the words: bra, bralette, panties, thong, boxers, briefs, bodysuit, corset, chemise. With no garment named, a woman gets a set and a man gets briefs. A man gets a bra only if one is named.
- The silhouettes have more volume: a sheen on top, shade below, a waistband, lace stitching, a bow. Trim is light on dark underwear and dark on light, so black underwear shows on a dark card. "Dark" and "light" with no colour are now dark and light rather than the theme accent; "ivory" is light.
- **Rounds of one act add to the conception chance.** Every ejaculation counts, but each next one adds less: the second round adds 15% of the first's chance, the third 7%, then 3% each. At the cycle peak this is a few percent, not a doubling, as in real life: each next one has fewer sperm, and there is one egg. If more rounds appear, the threshold of the same act rises and the dice stay the same.
- **Acts within one fertile window no longer roll independent dice.** Six acts in a row in the window gave about 80% per cycle, while in real life it is about 37%. Now the window has one roll and the threshold is the combined chance of all its acts (Schwartz model, viable cycle 38%). An act every day of the window gives about 37%, every other day about 35%, a single act its own chance as before. Under the act's risk you can see the combined figure.
- **Music: finding a track.**
  - Covers, remixes, edits, sped-up and slowed versions, karaoke and backing tracks are no longer taken instead of the song. The exception is when the model wrote it itself, for example "(Remix)": then that version comes first. A live recording is taken only if there is no studio one. A remaster, "Stereo Mix" or "Radio Edit" is the song itself.
  - The artist has to match by name, not by one shared word: a made-up "Lunar Echo" no longer finds a song by "Echo". Co-artists, "feat.", "and" and "+" still count.
  - A full track tries several versions: if the first gives no sound, the next one plays, and only then the 30-second preview. A paid song that the service served as a preview instead of the whole thing is skipped for another version.
  - A network or server hiccup gets one more try a second later. If the main proxy does not answer, the search goes through a backup, and the sound comes by a direct NetEase link via Meting.

### Fixed
- Two acts at the same time with the same partner on different days counted as one and shared a roll: the act key had no date.
- **X-ray in the second round.** With semen left inside from before ("filled with the first round's cum"), x-ray stopped the thrusts and showed ejaculation although the second round was already going. Now the penis moves at its own pace, the semen lies still in the canal, and the label says "semen inside". A pause between rounds ("stays inside, hardening again") is still "after".
- X-ray recognises thrusts written as "прошивает", "пробивает", "раз за разом", "снова входит до упора", "движения тазом". "Heartbeat thuds" and "swollen from the thrusts" are not thrusts. A wish to "make him come inside" no longer draws semen.

## 23.88.102 — 2026-11-09

A second check of the conclusions HUD draws itself.

### Fixed
- **Names.** Two characters of one card ("THE CLUB  Mark Grey" and "THE CLUB  Anna Grey") counted as one person by the shared first word of the prefix: the prefix no longer takes part in the comparison. Short names with two consonants no longer merge on two edits: "Nina" and "Нона", "Kim" and "Рин" are different people, "Nina" and "Нина" are one.
- **Protection during intimacy.**
  - Oral sex alone ("oral", "cunnilingus") now carries no conception risk, even when the field says "none: no protection". "Oral contraceptives" are still pills.
  - "No ejaculation inside" and "ejaculation control" are withdrawal, not "no protection".
  - An emergency pill (ulipristal, Ella, Postinor) is emergency contraception, not ordinary pills.
- **Sleep.** "slp: 7" means seven hours: a bare number used to be lost, and the night dropped out of Daily life. "slp: 0" works as before, without an empty night.
- **Debts in Money.** "A debt of honour", "forever in her debt", "the struggle between duty and desire", "must be back for breakfast" counted as money debts. Now a debt needs money nearby: an amount, a currency, a loan, an IOU, interest, a lender, a bookmaker.

## 23.88.101 — 2026-11-09

A check of the places where HUD draws a conclusion itself, without a field from the model.

### Fixed
- **Character sex.** Without an "M/F" mark in Appearance the sex was almost never found, and a "tattooed chest" on a man or "women around" made him a woman. Now HUD reads words about the person themself (only "woman", "man", not "women" around), the role at the start of a part ("Wife of…", "Heir…", "fake husband"; on a tie the first role wins) and short participles of the state (masculine or feminine forms, at least two ahead). The sex feeds the body in the scene, the calorie norm and daily life. On the test chats the sex was found in 1672 records instead of 675, with no errors (there were 5).
- **"Unconscious" is not put on sleep.** "Passed out into a deep drunken sleep" or "dropped off in class" when the body says she fell asleep is sleep. Colloquial "passed out", "switched off" next to sleep no longer give the plate; "unconscious" and "fainted" work as before.
- **Weather for clothes.** "Snowstorm" and "snow squall" now count as snow, and blizzard, storm and squall also as wind.
- **The daily-life line for the model.** Instead of one entry per person ("sleep debt for Anna 7 h; sleep debt for Mark 14 h") it is one: "sleep debt: Anna 7 h, Mark 14 h". The same for "night after the fight: Name 4 h".
- A breakage in daily life does not count when a cheekbone or a nose is broken rather than a thing; "bath" in a mention ("the truth about that bath") is not washing.
- Contrast check: family tree branch labels take their colour the same way as the rest of the text.

## 23.88.100 — 2026-11-08

### Added
- **"What's new" window.** After an update the HUD shows once what changed, right in SillyTavern. All versions since the last time are expanded, with a collapsed history below. The text comes from this changelog in the interface language. At the top of the settings there is a "📰 What's new" button and a checkbox that turns off the automatic window.
- **Cancel for lorebook entries.** While the model writes an entry, the "Write with the model" button becomes "Cancel". Closing the window and the timeout also stop the request, and the fields stay untouched.

### Changed
- **Profile lists update on their own.** When a profile is created, changed, deleted or switched in the Connection Manager, the regeneration, assistant and music lists pick it up at once. Music also has its own 🔄 button. If the profile chosen for music was deleted, music goes through the chat model.

### Fixed
- **Cancel now really stops the model.** Before, with a request through the chat model, the button only removed the waiting state while the model kept writing and spending tokens. Now the request stops for music, playlists, the assistant and HUD regeneration. In the assistant window the "Ask" button becomes "Cancel" during a request, and the question returns to the field after cancelling. A music selection cancelled during track checking is not saved.

## 23.88.99 — 2026-11-08

### Changed
- **Family tree settings moved to "Memory and plot".** The tree checkbox and the "HUD messages for the family tree" field are now under "HUD blocks → Memory and plot" instead of "Characters". Setting values do not change.

## 23.88.98 — 2026-11-08

### Changed
- **On phones, long lists no longer scroll separately from the HUD.** Rows with four or more pills were small windows with their own scrolling, and a finger landed either in the list or beside it. Now three pills and the edge of the fourth are visible, with a "More N" button below. A swipe always scrolls the whole HUD, and an expanded list scrolls with it. "Collapse" folds it back. On desktop nothing changes.

## 23.88.97 — 2026-11-08

### Changed
- **The family tree can be read by its layout.** Before, it ran as one long line and shrank to tiny labels. Now each unconnected family is its own branch with a label of surnames, and branches go in rows from top to bottom. A couple stands under their parents, each with a straight line down. A wife's brother and a husband's twin stand next to the person they are related to.
- **Former spouses with no child together are not shown in the tree.** A former wife or husband with a shared child stays. If such a person has their own relatives in the tree, they stay in their own branch, with no marriage line.

### Fixed
- **The tree's "Fit" button is replaced with "Whole tree" and "Normal size".** Before, it often did nothing: the tree already opened fitted to width, and height was ignored. Now the button shows the whole tree by width and height, and a second press returns the full size where labels can be read.
- **English interface of the tree and Health.** Kinship labels on lines and couples and the "No sleep" label no longer stay in Russian.

## 23.88.96 — 2026-11-08

### Fixed
- **Weight returns to the previous HUD when a message is deleted.** The rollback happens right at deletion, and the card of the last turn is redrawn. Before, the weight stayed from the deleted reply if another message or a swipe with no weight took its place. Calories, activity and height return with the weight. If the second reply of a story day is deleted, the weight of the first one returns. After a rollback the model is asked about the weight again without waiting two days.
- **Trust scars and event marks roll back the same way.** A scar lives as long as the reply it appeared in.
- **Deleting a message higher in the chat loses nothing.** Weight and scars follow their reply as its number shifts. Before, scars could disappear for no reason.
- **Family tree.**
  - "Son-in-law" and "daughter-in-law" used for a sister's husband or a brother's wife no longer give the person a second, unknown spouse. In Russian one word covers both meanings.
  - Labels and cards no longer show the prefix from the card title: instead of "father · TITLE" there is a name.
  - Notes in brackets after a name, such as "(in absentia)", do not create a separate person.

## 23.88.95 — 2026-11-08

### Added
- **Relatives from past HUDs in the family tree.** The settings now have a "HUD messages for the family tree" field next to the tree checkbox: 0 to 500, 100 by default. Relatives who left the scene long ago stay in the tree. One pair of people gives one record, the most recent: no copies and no old "wife" next to a new "ex-wife". At 0 the tree reads only the current HUD.

### Changed
- **`nc` is also allowed in health, status, inventory, body marks and illnesses.** The rule for the model is strict: `nc` only if nothing in the field has changed since the last HUD. The slightest shift, or any doubt, means the field is written in full. An empty field stays empty.
- **Weight is now asked as an update.** If a weight is already recorded, the model answers whether it went up, went down or stayed as before, and "as before" is normal. `same` keeps the weight and updates the date, `up` and `down` come with a new number. With no number, the HUD moves the weight by 0.3 kg. Someone with no weight yet is asked for height and weight as before.
- **Reminders follow the last HUD.** A trust wound, the mark of an event and the rival reminder go to the model only if both people are in the last HUD. The request to fill in what was eaten is not sent about someone who is not there.

### Fixed
- **`nc` no longer shows on screen.** The model sometimes wrote `nc` in fields the HUD did not expand, and it stood on the card as is. Now `nc` is replaced by the previous value in any field: for characters, the player, the scene, the world and the phone. Optional fields come only from the last turn, so a long-past illness does not return. Replies already received are repaired when shown.
- **Someone else's "twin" in the tree and graph.** An entry like "X: younger twin" in a third person's relationships made that person X's twin. Now a twin is a pair: a mutual record is true, and someone else's does not count if the person already has a confirmed twin or several people call them that.
- **"Twin brother" and "twin sister" written with a hyphen in Russian now count as kinship.** Before, such an entry did not reach the tree, and neither did "older brother and main support".

## 23.88.94 — 2026-11-08

### Changed
- **Weight is more realistic.** The model is asked every 3 story days instead of weekly, and in tenths: 48.6 kg. The model's number now shows where the body is heading, and the HUD decides how far it could have moved: 0.25 kg for water and food plus 0.15 kg a day. That is at most 0.4 kg in a day, 1.3 kg in a week and almost 5 kg in a month. Swipes count from the previous day and do not add up. It can move faster only after childbirth, amputation or major surgery: the model marks such a record with the word `sudden`. Old records are not recalculated.
- **The weight change shows its period:** "-0.6 kg over 3 d", "-2 kg over 5 mo". Before, "-2 kg" looked like a one-day loss.
- **Music: going back to a track without waiting.** The last five tracks stay in memory with their downloaded start. First, second, then first again starts at once with no network, from the beginning. The memory lasts 15 minutes, because links to full tracks expire.
- **Music starts faster.** YouTube mirrors are asked all at once instead of one by one, and a silent mirror is replaced by the next one after 7 seconds. The link to the next track is prepared in advance, and NetEase does not search again for a track it already found.

### Fixed
- **Fears with no subject.** The model sometimes wrote only the strength in the field, and the screen showed a bare "low". Such an entry is now hidden, and the model is told not to write it.
- **Health on the phone.**
  - "Pulse 0", which the model writes when the watch is silent, no longer draws a point at zero.
  - "No data" no longer counts as sleep, and "no sleep (night shift)" is shown briefly, with the reason in small print.
  - If the phone's owner is not found, another person's pulse and body are not shown. The player's phone takes the data from the player's block.
  - Steps "8,500" are read as 8500. Today's value is the highest one, as in the bars by day.
- **Life.**
  - The temperature "-4.5°C" was read as +5, which caused a false "not dressed for the weather". Decimals and the sign now count, and Celsius wins over Fahrenheit.
  - The "main person" changed every turn because the model lists people in a different order, and the satiety of different people produced a false "ate". Now there is one main person: the hero of the card.
  - The transactions "Yesterday" and "12.10" are read as dates, and one purchase counts once.
  - The date in a timeline entry "20:42 (15.05) - dinner" sets the day of the event and stays out of the text.
  - An item like "dry dark hoodie" in Russian no longer drops out of "wearing".
  - "Worn N times" counts separate outings, not turns.
  - "In the laundry" clears after washing, and "ran out" clears after buying.
  - The summary shows only the main person's night, never someone else's. A night after midnight is not counted twice.
  - A balance of "1,500" is read as 1500. "After a shower and dinner" now counts as both food and washing. Long entries in "Broken" are shortened.

## 23.88.93 — 2026-11-08

### Changed
- **The "First-aid kit" view of Health is a real kit now.** The line about how the person feels stays on top, as before, and the cards of illnesses, marks and "Forever" lie in a closed case: a handle, latches, a cross and a label with the number of entries. A tap opens the case to full width and shows everything. The open case stays open after the HUD redraws. The case takes its color from the theme accent, including a custom theme you built yourself; in Vamp it is dark wine.
- **Cycle: badges are small chips.** "Fertile window", "PMS window" and "until the period" in the Moon and Flower views stood as a separate full-height column, like big empty tiles. Now they are chips under the dates next to the disc.
- **The libido chart spans the full width.** Before, it took at most 420 pixels and left half of a wide card empty. The height is fixed, and the "today" circles and dots are not squashed.
- **Relationships: cards in the strip are one height.** In the sideways strip, short cards stood over empty space next to a tall one; now all stretch to the tallest, like the Trust cards.
- **Place and Role have a lighter background.** The backing under them is lighter, so the theme picture shows through better. The cards themselves are unchanged.

### Fixed
- **A morning "after the fog" is no longer foggy.** The weather "clear sunny morning after the fog" turned on the fog scene: the HUD found the word "fog" before "clear", and the whole scene went pale and milky. Now "after the fog", "the fog lifted" and the Russian equivalents do not count as fog, the same as "after the rain" already did.
- **Schedule: day and time apart for a long date too.** A line like "Sunday, 16.05.2027, 07:15 — breakfast" was not parsed: the part before the time was longer than 24 characters, so everything went as one text under "during the day" with a dash. Now the date is on top, the time is large, and the event is below. Without clock time, a part of the day counts as the time: "…, afternoon — moving" shows "afternoon" large.
- **Place: the "you are here" circle is not clipped.** The pulsing halo around the last stop went past the edge of the list and was cut off.

## 23.88.92 — 2026-11-08

### Fixed
- **Conception risk is counted by the day of intimacy, not by today.** Before, the risk and the dice used today's cycle day: a month after intimacy the block showed today's risk, and if the model rewrote the "Last sex" record, a new roll was made for it and the test changed. Now the risk of an act uses the cycle day on the day it happened. A roll is made only for a recent act, at most a week old. An old act seen for the first time gets no roll of its own, and a roll made earlier stays valid.
- **The "(!…)" mark no longer shows in Relationships.** It is the trust-wound mark: the model sometimes carried it over from Trust into Relationships, where it showed as is, e.g. "childhood friend (!lied about the main thing)". Now it is removed, and ordinary brackets stay. The model is told the mark lives only in Trust.

### Changed
- **The cycle block shows two conception risks.** "Today" is the risk if intimacy happens today, without protection. "On the day of intimacy", with its date, is the risk of that act, and the test belongs to it. If the act was today, there is one line. If the last act is older than a week and has no roll, only "Today" stays, with a note that its risk is not counted.

## 23.88.91 — 2026-11-08

### Changed
- **Trust scars are rarer, as a reminder.** The note "she still carries a wound from him" goes to the model once every eight replies instead of every three, and is worded as a reminder: the wound is there and may show now and then, not in every scene. A new or changed scar still arrives right away.

## 23.88.90 — 2026-11-08

### Added
- **Archive: complications and the course of a pregnancy.** A pregnancy card now has:
  - how it goes or went, with a history that expands below: "developing steadily", "kept despite the crisis", "ended" — with date and time;
  - symptoms and the doctor visit;
  - check-ups at weeks 12, 20 and 30: "all normal" or what was found;
  - the threat of loss and its outcome;
  - the complication of a loss (surgery, injury or infection) and what happened, in the model's words.
- The archive does not reveal check-ups and threat outcomes you have not opened: they read "not opened", as on the card.

### Fixed
- **Dreams: nightmares and ordinary dreams.** HUD looked for a nightmare by a single word. "Кровать" (bed) matched as "кровь" (blood), "намертво" (tightly) as death, and warm protective dreams became nightmares. A dream with "scarlet water rising to the ribs", a fall "in a cold sweat" or a collar "pressing on the throat" did not count as a nightmare. Now HUD weighs fear against calm: strong fear (blood, death, choking, a chase, a fall into the abyss) weighs more than a hint (behind the back, a cell, icy fingers). Warmth and safety reduce it. "Without nightmares", "instead of choking", "not letting her fall" do not count as fear. A dream where the fear resolves into calm ("but when she turns, he shields her") is ordinary. On 52 dreams from the chats, 6 were corrected: four became nightmares, two stopped being ones.
- "Last night…" at the start of a dream no longer makes it a memory.
- **Trust reasons without a leading comma.** When the model wrote "+15, stood up for her", the reason in the archive and on the card started with a comma. The number and the marks after it are now removed; "for what" stays.
- **Dashboard checkboxes and archive sliders match the theme.** The archive window used plain browser checkboxes instead of the theme ones from the settings.
- **Companions in theme colours.** The card and the tamagotchi were always orange (for a cat) or in the species colour. Now the band, border, tiles, mood and skills use the theme colours; the species colour stays only on the pixel pet.
- **The archive dashboard did not see hidden turns.** Messages hidden with /hide were skipped entirely, so in a chat with a hidden history the dashboard saw only the latest turns: "NSFW scene frequency" was empty although the HUD had intimacy, and "Chat health" and "Who talks more" counted a small part of the messages. Hidden turns now count as history; SillyTavern service messages (help, narrator) do not.
- "Who talks more" and "Who mentions whom" show the name without the card prefix.
- English interface: no Russian hint about dates from the tag is left in the archive statistics.

## 23.88.89 — 2026-11-07

### Fixed
- **Duplicate secrets and guns.** The model rewrites a secret in its own words every turn, and the archive merged only identical text: one secret about the cat turned into a dozen cards. Now similar wordings gather into one record. Rare words are compared, while character names that appear almost everywhere weigh almost nothing. Two secrets of the same turn are never merged. On the test chat secrets went from 94 to 25, guns from 337 to 201.
- The same place in a row no longer repeats in the Timeline when the model rewrote only the tail of the address ("three metres" and "three and a half metres").
- A name with the card prefix and without it is now one person in secrets, relationships and statistics.
- A cached report from the old format is recalculated by itself.

### Added
- **A secret as of the latest moment, and its history.** On top: the latest wording, the status and who knows. Below, "Who learned it and when" expands: date and time, the name, how they learned, status changes and the first wording. Guns work the same way: the state on top, "Thread history" below.
- **Date and time next to turns.** Every turn number in the archive now shows the scene date and time of that turn.
- **All pregnancies.** The tab shows not only outcomes but every pregnancy by turns: from which week to which, story dates, the father, who knows, how it goes, the expected birth. The outcome (birth, miscarriage, abortion) comes from the mark. A pregnancy that left the HUD long ago without an outcome reads "no news". The chronicle now keeps the pregnancy field too, so this works in cleaned chats.
- **Fewer reply tokens: the model writes a shorter HUD.** Three new switches in Generation, all on:
  - **"nc" for what did not change.** Appearance, clothing, kinks, fetishes, no-gos and last sex are written as a short "nc" (no change) when they are word for word the same as in the last HUD.
  - **World once per story day.** News, rumors, forecast, rates, events, city, ads and the horoscope are written in the first HUD of a new day or when something in them changes. Comments are written every turn.
  - **Memory as updates only.** In facts, guns, secrets and the day log the model writes only what is new or changed. An item is removed with a minus in front of it, and a fired gun goes away after one turn, as before.
  - Right after the reply the HUD expands all this into a full HUD and saves it in the message, so the card, the archive and the snapshot for the next turn see everything in full. On a long test chat these fields took about 14,000 characters of each reply, most of it repeated.
- **Provider cache for Chat Completion** (switch in Generation, off). The constant part of the instruction — task, rules and schema — goes to the start of the request, so providers with a cache (DeepSeek, OpenAI, Gemini, OpenRouter, Claude with caching on) read it more cheaply: that is 9–12 thousand tokens every turn. The last HUD snapshot and the turn notes stay at the end. Experimental: if the model starts writing the HUD worse, turn it off.

### Changed
- **The archive looks better.** Tabs are pills with icons and record counts. Cards have icons instead of emoji and a coloured stripe by the secret level or the state. The status is a coloured badge. In the Timeline the date is a day header with places under it and their time. The chat under the archive window is blurred and no longer shows through the report.

## 23.88.88 — 2026-11-07

### Fixed
- **Archive: the chosen chat no longer drops.** If you picked a copy or a branch of the open chat, the list showed "only own" again after the archive was closed. Now the chosen chat is remembered in the chat itself and stays chosen the next time the archive opens and after a page reload. You can pick another chat or "only own" in the same place.
- If the chosen chat got new messages since last time, the archive reads it again before the analysis, and the old cached report is not shown.
- The hint under the list no longer shows a negative number of turns missing from the chat.
- **Calendar: no more miscarriage.** A pregnancy loss stood in the calendar as a memorial date and a year later as an anniversary: an old miscarriage sat in Soon half a year ahead and looked like a new event. Now losses don't go to the calendar at all; they stay in the archive's Pregnancies tab and Timeline.
- **English mode: the HUD no longer carries Russian forward.** If a chat started in Russian, the model updated the last HUD and kept Russian values mixed with English ones. The instruction now ends with a short line: write every HUD value in the language chosen in the settings, even if earlier HUDs used another one. The line is there in both modes, Russian and English.
- In English mode the built-in assistant prompt in the settings field is shown in English too: its example references are no longer Russian.

## 23.88.87 — 2026-11-07

### Added
- **Remove a person from Daily life by hand.** Each person in weight, sleep and wardrobe now has a trash button. After the "Are you sure?" question, their weight, sleep, wardrobe and wounds leave the tab and the card, the model stops counting them and no longer asks for their weight, and the summary follows the next person in the scene. The records stay: bring the person back at the bottom of Daily life, under Not counted. Each chat has its own list, and you can remove yourself too.

### Changed
- On the weight card the number sits on the right, next to the button, not in the middle.

### Documentation
- Both READMEs now cover removing a person from Daily life, the checkboxes for new features, the Model notes and On-screen hints sections, the question before deleting, swipe behaviour, fast chat opening and attaching another chat to the archive.

## 23.88.86 — 2026-11-07

### Fixed
- **Archive: adding another chat.** The list no longer falls back to "looking for chats" and searches again: the chosen chat stays visible while it is read. A branch or copy of the open chat now says that its turns went into its own chronicle, which used to look like a reset to "own only". If a chat cannot be read, the list comes back.
- **Stale lines in the model's hidden facts.** The model no longer reads "no signs, nobody knows" about a pregnancy already in the HUD or twins the HUD already writes. An old encounter no longer keeps "not pregnant" alive for years.
- **Neglect after a time jump.** Someone who was out of the scene or went through a jump no longer shows as "150 days without sleep": the count starts over.
- Plates with long text in a narrow cell on PC no longer squeeze into word-wide columns.
- Names in plates with people wrap by word.
- Weight: calories and activity update when a swipe changes only them.
- A trust shift no longer stays on the place of a player message when the chat has shifted.

## 23.88.85 — 2026-11-07

### Added
- **New switches in the main settings:** question badges, one-time nudges, invitations, thread deadlines, pregnancy check-ups, the threat die, miscarriage and abortion, intimacy reminders.
- **Fine tuning, "Model notes" section:** scars, impressions, rivals, each body detail, neglect, the weight request, holidays, deadlines and invitations separately.
- **Fine tuning, "On-screen hints" section:** intimacy reminders, question badges, one-time nudges, check-ups by week and the threat die.
- Invitations are now in fine tuning among the Memory fields.

### Fixed
- With Neglect turned off, it no longer shows on the card or affects the cycle and the chance of conception.
- With Weight turned off, it also leaves Daily life, not just the card.
- With Scars turned off, the model is no longer asked to write the reason for a trust shift.

## 23.88.84 — 2026-11-07

A logic check of the new features on a real chat.

### Fixed
- **Weight: swipes no longer create a fake gain.** Every swipe went into the history: one day could collect "47, 48, 47, 48 kg", and the card showed +1 kg. Now one turn is one record, and the change is counted from the previous day. Old chat records are read the same way.
- **Weight after deleting messages.** If a reply with a weight is deleted, a new weight from an earlier place in the chat is no longer rejected, and the deleted one leaves the history.
- A baby's weight under 10 kg is now recorded.
- The calorie norm no longer treats a man as a woman when the appearance does not start with the sex, such as "tall man", and it finds a person by a short name.
- **Swipes and model notes.** A wound, an impression or a rival from the reply being replaced no longer reaches the model as something that already happened.
- **Invitations.** "Не приеду" and "не согласна" counted as acceptance, so the model was told the player had promised to come. Unclear answers now ask the player, and "can't be there" and "won't be there" count as refusals.
- An invitation from a reply that was swiped away or deleted no longer stays as an open question.

## 23.88.83 — 2026-11-07

A big check: 28 themes, both eras, both languages, all block views, PC and phone.

### Fixed
- **The Customize window on light themes.** All ten light themes showed a grey veil and pale, blurry labels: the SillyTavern tint and text shadow were made for a dark surface.
- **The banner header in a narrow card.** The date ran over the name, and in Vamp, Kawaii and Ice the name broke into a column of two letters.
- **Bullet Journal.** The tape covered the title and the question counter, the Twist label had no visible text, and on phones the name broke letter by letter.
- The trust bars and the body map in a strip no longer tear labels apart.
- The Moon and Flower cycle views in a narrow card: the text moves under the picture instead of squeezing into a column.
- A long name in a plate with people wraps instead of being cut off.
- Tea Party: the labels on a collapsed card are readable again.
- On light themes the weight change, the pulse on the ECG monitor and the forum labels are now visible.
- The text on the profession plate is visible again in Web 1.0.
- Newspaper: "Price" and "Stop the press" are no longer white on paper. Paper blocks no longer have a dirty halo around the letters.
- The note under the status stamp is readable on dark themes.
- Companions: three tiles in a row no longer cut words.
- Narrow card: the horoscope no longer clips signs, pregnancy no longer squeezes text to 55 pixels, ultrasound labels no longer overlap, and the state batteries no longer cut words.
- The Twist text no longer runs under the corner ribbon.
- The Customize window no longer shows a stray checkbox above the card.
- Turning off appearance or clothes in fine tuning no longer marks every character as off-scene.
- If the model sends an object instead of a string, most fields now show it as text, not "[object Object]".

### English interface
- Translated: the due date countdown with an estimate, sleep debt, API key errors, the "before the edit" version label, calendar tasks, "secret" in kinks, the "loss" label and ages over three.
- The baby's age in the model instruction is now in English.
- On the trust orbits, "свои" is no longer translated as "custom".

## 23.88.82 — 2026-11-06

### Fixed
- **Plate lists now follow the finger.** Wounds, illnesses, marks and other lists no longer skip half a card: a 220-pixel swipe used to carry the list 460 pixels.
- A long list now fits inside the tab window, so you can see it scroll. The window was 300 pixels, while a list could reach 1250.
- If a list is only partly visible, the swipe moves the tab instead of scrolling plates out of sight.

## 23.88.81 — 2026-11-06

### Changed
- **Chats open faster.** Tavern no longer colors the HUD block as code, since a card replaces it right away. On a 300-turn chat the text appeared about 13 seconds sooner: after 7 seconds instead of 20.
- The card of the latest turn is built first, and older turns follow in small portions, so the screen freezes less.

### Fixed
- **A finger scrolls through the whole turn.** At the end of a list the swipe carries on into the tab body and then the chat. On phones the feed no longer stops at the tab body.
- **The Unconscious plate no longer shows for someone else's state.** Thoughts and subtext no longer count: "he passed out" in another character's thoughts doesn't give that character the plate. Another person's name or "our lord" next to the word doesn't count in other fields either.
- The plate now also understands the Russian slang «отрубился» and «в отрубе».

## 23.88.80 — 2026-11-06

### Added
- License: the code is released under GNU AGPL-3.0. Images and screenshots are not covered, see NOTICE.md.
- The manifest author is now alewwi, and the code carries a credit notice.

## 23.88.79 — 2026-11-06

### Added
- An "Are you sure?" question before deleting: a scar, your stat, your theme, images, avatars, music lists, clearing the cache and restoring a built-in prompt. The dialog says plainly whether it can be undone.
- Dialogs for deleting pills, a pregnancy and a loss now ask the same way and explain what gets erased and how to bring it back with ↶.

### Changed
- The Body field asks the model for the person's state, not a retelling of their actions. Physiology asks for sensations, not actions.

## 23.88.78 — 2026-11-06

### Fixed
- After answering a question with a badge, the card jumped back to the first tab: the number on the badge changed the tab label.
- The Unconscious plaque squeezed its text into a thin column on a narrow card.

## 23.88.77 — 2026-11-06

### Changed
- The note about losing one of twins or triplets works the same way: it goes out only until HUD has recorded the loss, and comes back if it forgets before recovery ends. It no longer goes out after the birth or in a new pregnancy.
- Swipe and Continue look at the HUD of the previous message, not at the reply being rewritten.

## 23.88.76 — 2026-11-06

### Changed
- The "pregnancy is over" note goes to the model only until HUD has recorded the loss. If the model forgets it before recovery ends, the reminder comes back. A cancelled loss or a new pregnancy gives no reminders.

## 23.88.75 — 2026-11-06

### Changed
- This Turn notes about scars, lingering impressions, rivals and the neglected state go to the model once every three replies, and at once if they change.
- A scar no longer tells the model that trust will be rebuilt.
- A removed scar does not come back when the same wound is repeated: only a new fall in trust brings it back.

## 23.88.74 — 2026-11-06

### Added
- Translucent intimacy reminders: on the loss plaque, in the postpartum card and on a fresh wound on the torso. The date depends on the term and complications, and the line goes away once it has passed. The model does not see them.

## 23.88.73 — 2026-11-06

### Added
- Settings file: all settings, customization, your themes and stats and images save to one file and load back. API keys and passwords stay out of the file.
- A badge on the tab where HUD is waiting for your answer: invitations, "came up in an argument", a closed threat outcome and check-up. The same number shows in the header of a collapsed card and on the stub when the side panel is closed, and a tab with a badge goes straight to the question.

### Fixed
- Invitations did not show in Memory when it had no Important block.

## 23.88.70 — 2026-11-06

### Fixed
- Nudges and turn notes lost the generation type: a nudge dropped on the first swipe of a new reply, and notes were rebuilt.
- Sleep hours were read as a scale, so almost everyone landed in the neglected state.
- A wound at zero trust did not show, and repeats made duplicates. Now there is one scar per pair.
- Men were counted as women in the calorie norm.
- A reason like "-5 for the reproach" loses the number.
- Overdue plans no longer flood the request: only the last week and two per turn at most.
- The sample no longer mixes the real chat into weights.
- The Miscarriage or abortion button finds the father and who knows in past turns.
- The archive keeps trust rows with a reason, a scar or a big shift.

## 23.88.68 — 2026-11-05

### Added
- The neglected state now counts water too, lowers the chance of conception and disturbs the cycle.
- The calorie norm accounts for activity, which the model writes with the weight.
- Overdue plans are marked in the phone calendar, and the model settles once whether they happened or were missed.
- Holidays follow faith if the card, persona or roles name it: Orthodox or Western Easter.

### Changed
- Only clear agreements go into the phone calendar.
- The help for network comments now describes people inside the world.

## 23.88.67 — 2026-11-05

### Added
- **European holidays:** a shared list plus a national day for France, Germany, Italy, Spain, Ireland and the UK. Independence Day for the USA and Victory Day for Russia.
- **Weight and height on the character card.**

### Changed
- In the sample, the miscarriage now belongs to a separate person, Mira Sol, and everyone has a weight.

### Fixed
- Brackets in a name no longer count as a reason for a trust shift.
- "Going to sleep" no longer counts as accepting an invitation.
- Weight finds a person under another spelling of the name, and the request pauses for two weeks after three unanswered asks.
- A thread deadline understands a date without a year.
- Deleted messages take their scars along, and Remove pregnancy also clears the log.
- No pregnancy signs show while nobody knows about it.

## 23.88.66 — 2026-11-05

### Changed
- New plates look better: threat and check-ups with icons and a dice bar, a stitched scar, an envelope invitation, colored thread deadlines, weight cards with a curve and a food bar.
- The HUD sample shows everything new: scars, trust reasons, weight, an invitation, a threat, check-ups, a loss, thread deadlines.
- All new blocks have help question marks.

## 23.88.63 — 2026-11-05

### Added
- **One-time nudge for the model.** A star button on Important, guns, secrets, rumors, news and shared memories: the pill you tap goes into the request for the next reply. HUD never creates a message itself. The nudge holds for one reply and all its swipes, and a new message clears it. The queue shows above the input.
- **Relationship scars.** The model briefly writes why trust moved, right in the trust field. A deep wound or a drop of 15 or more leaves a scar: the model remembers the hurt until trust returns. After a big shift a character stays under the impression for a few turns, and a rival's gain costs the player.
- **Trust chart in the archive:** a pair's shifts and reasons on the Relationships tab.
- **Living details.** The model shows hunger, tiredness, stress and more through small details, with pauses between them.
- **Neglected state.** Days without food and sleep show on the card and in the story.
- **Weight and calories.** The model writes height and weight once, HUD asks to update them weekly in story time. Daily life shows the weight, its change and a calorie norm that accounts for pregnancy.
- **Pregnancy check-ups** at weeks 12, 20 and 30: complications and the baby's traits; you reveal the result and can change fate. Serious findings have their own checkbox.
- **Pregnancy disclosure modes:** by era, modern, medieval, omniscient.
- **Pregnancy log** in the archive, with a file download.
- **Holidays of the era** in the phone calendar, a light background before them and a short recap after.
- **Invitations.** HUD reads the player's answer itself, and shows an Accept and Decline card if it can't. Promised and didn't come: the character is hurt.
- **Deadlines on plot threads:** a date and task kind on a gun, the deadline in the calendar, and an overdue thread asks for a resolution.

### Changed
- **Network comments** now come from ordinary people inside the world: their own nicknames and places, no knowledge of private scenes, no talking to the reader.
- Older Important items fold away.
- The model records plans only from clear agreements.

## 23.88.59 — 2026-11-05

### Fixed
- **Phone icons are fully built from the theme.** The drawing used to only shift its hue, so stray colors showed up on palettes and other themes: a purple harp in an orange theme, a green cat in a lilac one. Now every color of a set is worked out from the theme: the drawing, outline, inserts and glass take the accent and the hues next to it. Skin on portraits stays natural.
- **The icon background always matches the theme background.** A tile is no longer light on a dark theme or dark on a light one. Parts of the drawing that would merge with that background flip to the other side in lightness. An accent too close to the background also gets easier to see.

## 23.88.58 — 2026-11-05

### Added
- **Phone icons by theme.** Each of the 27 themes has its own set of twelve icons: objects that fit the theme, its own tile shape and its own look. Pirates get a speaking trumpet for Calls and a chest for Wallet, Egypt gets an ankh for Health, Medieval looks like stained glass, Web 1.0 is pixel art. Contacts are told apart by headwear and silhouette, with no drawn faces.
- **Icon choice in Customize.** Blocks: Phone now has an App icons list: Auto by theme, Regular (the old icons), or any set.
- **Icons follow the theme.** A set from another theme shifts its hue toward the theme accent: Biopunk turns red in Vamp. The tile takes the theme background color. If the drawing would get lost on that background, the tile is made from the theme accent instead, dark or light.

### Changed
- An icon set loads only when it is needed. The regular icons may show for the first second.

## 23.88.53 — 2026-11-05

### Added
- **Miscarriage and abortion.** The model marks the end of a pregnancy with `lost`, or you press **Miscarriage or abortion** in the card and pick the kind and date. HUD closes the pregnancy for that character only, tells the model on the next turn and keeps the history. **Cancel** restores everything.
- **Twins and triplets.** Only some of the babies can be lost: the pregnancy goes on with those who remain.
- **Threat dice.** When the pregnancy field mentions a threatened miscarriage, HUD rolls for the outcome. The chance depends on the term and severity. You reveal the result and can change fate, and the model gets it only after that.
- **Recovery by term.** Bleeding, the return of the cycle and milk depend on the week of the loss. Milk appears only late in a pregnancy.
- **Chance of conception after a loss.** Almost none before the first ovulation, a bit lower until the first period, then normal. It stays slightly lower for about three months after surgery, trauma or infection.
- **Pregnancies tab in the archive:** all births and losses of the chat and who knows about them. Losses also show in the archive Timeline, and a miscarriage shows in the calendar as a memorial date.
- **Remove pregnancy:** erases a pregnancy from the HUD of the whole chat, as if it never happened.
- **Delete from HUD per pill** in Important, Chekhov's guns and Secrets, with a list of similar wordings to choose from.
- **Undo deleted items** through ↶ in the card header. An item returns to edited blocks and to the latest HUD too.
- **Stale copy warning.** After a deletion or restore on another device, HUD offers to update the chat and asks before saving over it.
- **Remove service files** in the settings: puts offloaded HUDs back and clears offload files and the chronicle before you uninstall.

### Changed
- Long lists keep three plates, then scroll right on PC and down on phones.
- The body and physiology fields split only on `;`. Commas inside a phrase no longer cut it into pills; a short list like "hunger, thirst, chills" still splits.

### Fixed
- Several English gaps: "no change for N turns", the protection chance line, the fight total, trimester names.

## 23.88.19 — 2026-11-02
- Unload the chat: old HUDs go to SillyTavern files, summaries stay in place.

## 23.88.18 — 2026-11-02
- X-ray: no fork-shaped fingers, slimmer long shaft, still frame mid-stroke.

## 23.88.17 — 2026-11-02
- X-ray of a second round: no false tongue row, thumb on clit as rub, no past climax.

## 23.88.16 — 2026-11-01
- No black plate under field views on picture themes.

## 23.88.15 — 2026-11-01
- X-ray: a long shaft gets thicker with its length.

## 23.88.14 — 2026-11-01
- X-ray size from words and the card, conception chance per act, phrase pills.

## 23.88.13 — 2026-11-01
- Theme-tinted backings for dark views; pill lists show two or three.

## 23.88.12 — 2026-11-01
- English gaps in built strings, casket tabs on phones.

## 23.88.11 — 2026-11-01
- Player custom stats named in the template; group chats get members' cards.

## 23.88.10 — 2026-11-01
- Medieval era: chosen block views restyled for the period.

## 23.88.9 — 2026-11-01
- Player: custom stats, all character fields, in-card field edit; English gaps.

## 23.88.8 — 2026-10-31
- Custom stats, deep field tuning, conception-chance breakdown, theme fixes.

## 23.88.7 — 2026-10-31
- Remove HUD from a chat, settings shared across devices, English lookup fix.
