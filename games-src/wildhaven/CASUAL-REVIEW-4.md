# Wildhaven casual review 4: can a newcomer follow the turns?

Persona: 30-year-old phone gamer, plays casual mobile games, knows no board games, never saw this game before.
Device: phone view 402x874 with iPhone insets, motion on, real speed, sound muted. About 21 minutes of play (14:16 to 14:37 UTC).
Played: Lessons 1-3 (Your First Zoo, Bonus Hunter, Opening Week), Scenario 1 "First Fence" (twice, both runs froze, see section 5),
then a Quick game against 1 rival (Normal, Short) for about 6 rounds.
Moment notes, the truth records and all screenshots are in my scratchpad (moments.json and shots/), not in the repo.

## 1. Timeline

| Min | What happened | Feeling | Quit-urge (0-10) |
|---|---|---|---|
| 0 | Title, tap Play, journey map with lessons L1-L3 then numbered scenarios. Clean, inviting. | Curious | 0 |
| 0.5 | Lesson 1. The new turn strip under the board: "Your turn / Pick a card / Do it / Juniper's turn / Closing time" with a ball marker on "Pick a card". A pointing hand shows the Build card. | "Oh, it is a checklist. Nice." | 0 |
| 1 | Built a pen (picked a pen size, tapped the lit hex). Screen switched to the rival's zoo, then back. | Slightly jumpy, still fine | 1 |
| 1.5 | Played Animals, put a wombat in. Lesson cleared, 3 stars. | Good | 0 |
| 2 | Lesson 2, bonus hexes. Built on a coin badge, got a reward. Cleared. | Fun little "ding" | 0 |
| 3 | Lesson 3: two animals in two pens in 6 turns. Smooth; the caption always told me the next tap. Cleared with 2 stars. | Confident | 0 |
| 5 | Scenario 1 "First Fence". Goal card is clear (2 full homes, 9 appeal, 10 rounds). Start screen asks "Keep" or "Choose my own" over a fan of overlapping cards with cut names. | Mild "what am I keeping?" | 2 |
| 6 | Five action cards with badges 1-5 now (Cards, Build, Animals, plus two face-down slots). Played a porcupine in the starting pen, appeal 3. | OK | 1 |
| 6.5 | Surprise: a row of 6 cards slides in, "Take a lit card", buttons "Swap Wall Lizard / Swap Giants Study / ... / Stop". | Confused, guessed | 4 |
| 7.5 | Rival's turns: "Juniper played the Build card", "Juniper built a pavilion" with a gold ring on her new hex. Easy to read. | Good | 1 |
| 9 | Built a second pen, put the Wall Lizard in. 2 full homes. Strip went to "Juniper is taking a turn now" ... and stayed there. | Waiting | 3 |
| 10-11 | Over a minute frozen on "Juniper is taking a turn now". Tapping the board or the strip did nothing. Opened the menu, read the game log (useful), checked speed settings. | Annoyed | 8 |
| 11 | Left via Menu > Journey map, replayed Scenario 1. After "Keep" it froze again on "Juniper is taking a turn now" in round 1. | "It's broken." | 9 |
| 13 | Gave up on Scenario 1, started a Quick game (1 rival). New things: Conservation track, Rep shield, Assoc. and Sponsors cards. | Fresh start helps | 4 |
| 14 | Built a 2-pen on a coin, played a hornbill. After the animal, a choice "Move Build to slot 1: the cards above it gain 1 strength / Move Build to slot 5: strength 5 next time / Skip". | First time the numbers make sense | 2 |
| 15 | Sponsors: screen said "Play a lit sponsor or take the money" but showed no sponsor cards at all, only "Take money instead". Then "Closing time: every zoo collected income" while the rival's board was shown. | Confused | 4 |
| 16 | Cards action: a row of 6 animals and only the face-down deck lit. Tapping an animal opened its detail instead. Drew from the deck. | "Why can't I take the snake?" | 4 |
| 17 | Hand over the limit: "Too many cards: discard three of them". Tapping one card twice did nothing; selecting three gave a "Discard these 3" button. Later the same rule said "tap one twice to discard". | Fiddly | 3 |
| 18 | Assoc.: gained reputation (Rep 2 to 4). Drew two cards with Cards at strength 3, got a wombat. | Getting it | 2 |
| 20 | Put the wombat in my 3-hex pen, appeal 10. Rival added a Desert Cat, appeal 11. Close race. | Engaged | 1 |
| 21 | Stopped. | Would come back if the freeze is fixed | 3 |

## 2. The 5 moments

Each answer was written from the screenshot only, before reading the truth record.

### Moment 1: right after the rival acted (Lesson 1, round 2). Screenshot shots/07.png
My answer: "The top says "Juniper's zoo" and the caption says "Juniper played the Build card", so the rival just built a pen (the sandy hexes at left with the wombat-like piece?). The strip says "Your turn" and lights "Pick a card", so it is my turn again and I should pick a card - the hand points at Animals, so play Animals to move my wombat in. Unsure: am I looking at my board or hers, and did my own pen even get placed?"

Truth: step pick, caption "Pick Animals: an empty pen is waiting", decision turn, seatToAct 0 (me), rivalActing false, round 2.

Right? Yes, but with doubt. The strip ("Your turn", marker on "Pick a card") and the pointing hand got me there. What misled me: for a moment the header still said "Juniper's zoo" with her board and the old caption "Juniper played the Build card", while the strip already said "Your turn". Two things on screen disagreed about whose turn it was.

### Moment 2: mid-action on my turn (Lesson 3, choosing an animal). Screenshot shots/21.png
My answer: "It is my turn ("Your turn" lit, marker on "Do it"). I already chose the Animals card and now I must pick which animal card to play: Burrow Wombat, Sand Ear Fox or Highland Llama (the hex dots under each look like the pen size they need). Next: tap an animal (the hand suggests the wombat), then tap a pen on the board to put it in."

Truth: step do, caption "Pick a lit animal card to play", decision animals, seatToAct 0, rivalActing false, round 2.

Right? Yes. The marker moving from "Pick a card" to "Do it" plus the caption made this easy. The hex dots under each animal were a guess that turned out right.

### Moment 3: start of the rival's turn, just after my action (Lesson 3, round 3). Screenshot shots/27.png
My answer: "I just built a new size-1 pen (caption "You built a new pen", a coin is flying across my board). The strip has switched to red "Juniper's turn" with the marker on "Juniper's turn", so it is now the rival's go and I should just watch / wait. Next for me: when it comes back, play Animals to put the fox in the new pen."

Truth: step rival, caption "You built a new pen", decision turn, seatToAct 1 (rival), rivalActing false, round 3.

Right? Yes. The red pill and the marker jumping to "Juniper's turn" are very clear. Small mixed signal: the caption still describes my move ("You built...") under a red "Juniper's turn" pill. Readable here, but see moment 1 and section 5 for when it is not.

### Moment 4: surprise mid-action (Scenario 1, round 1, after my porcupine moved in). Screenshot shots/39-6.png
My answer: "Still my turn ("Your turn", marker on "Do it"). My porcupine went into the big pen (1 of 2 full homes, appeal 3). Then a row of six cards slid in with "Take a lit card" and buttons "Swap Wall Lizard / Swap Giants Study / Swap Lab Breeding Plan / Stop". I think filling the pen gave me a reward: I can trade one of my hand cards for one of these cards, or press Stop to skip. I do not know why this happened or what is best. Next: either tap a lit card, or Stop."

Truth: step do, caption "Take a lit card", decision dig, seatToAct 0, rivalActing false, round 1.

Right? Partly. I knew it was my turn and what I could tap. I did not know why it happened: I thought it was a reward for filling a pen. The game log later said "You draw 1 (Quill Porcupine)", so it was the porcupine's own power. The "Swap ..." buttons made me think I had to give a card away. Nothing on screen said "Quill Porcupine's power:".

### Moment 5: during the rival's turn (Scenario 1, round 4). Screenshot shots/52.png
My answer: "It is Juniper's (the rival's) turn: the strip is red "Juniper's turn", the board header says "Juniper's zoo" and the caption says "Juniper built a pavilion" (the glowing gold-ringed hex at top-left with a little building is the new pavilion; her appeal is now 3 and her coin pile glows). My cards at the bottom are not mine to play right now. Next for me: nothing, wait for my turn to come back."

Truth: step rival, caption "Juniper built a pavilion", decision build, seatToAct 1, rivalActing true, round 4.

Right? Yes. This is the new build at its best: rival board, red pill, gold ring on the new piece, gold glow on her appeal and coins, one plain caption.

Score: 4 yes, 1 partly (4.5 of 5).

## 3. Confusions (saw -> thought -> actually)

- "Your turn" pill over "Juniper's zoo" and the caption "Juniper played the Build card" -> did my turn start or not? -> it was my turn; the board and caption had not switched back yet.
- "Juniper's turn" pill with the caption "You gained reputation to continue" (Quick game) and "You built a new pen" (Lesson 3) -> did Juniper gain reputation? -> the caption was still about my last move.
- "Swap Wall Lizard / Swap Giants Study / Stop" after placing the porcupine -> I must give up a card as a pen reward -> it was the porcupine's draw power; Swap means "put this hand card back to take a display card", I think.
- "Tap the lit spot again to build" when only one spot was lit -> I must tap twice -> one tap placed it.
- Badges 1-5 on the action cards -> slot order, maybe cost -> strength. Only learned this from the "Move Build to slot 5: strength 5 next time" choice in the Quick game. Scenario 1 never explained it.
- Pen picker: "Kiosk 2, Pavilion 2, Pen 2, Pen 4, Pe..." -> the number is the size -> it is the price in coins (the size is the hex shape).
- Sponsors: "Play a lit sponsor or take the money" with no cards shown -> my sponsor cards are hidden somewhere -> I had none playable, but the screen did not say so.
- Cards action with 6 animals in a row and only the deck lit -> the row is for show -> I probably need more reputation to take those, but nothing said so; tapping one opens its detail card.
- "Too many cards: discard three of them": tapping a card twice did not discard -> broken? -> you select three and then a "Discard these 3" button appears. A later turn said "tap one twice to discard" for one card. Two different rules for the same thing.
- "Closing time: every zoo collected income" while Juniper's board and her coin pile were shown -> only she got paid? -> my coins also went up (13 to 28), but I never saw it happen.
- "You took a new card" after drawing -> which card? -> not shown that turn; another turn showed my hand with the new cards ("You took two new cards"), which was much better.
- "Juniper played the Cards card" / "Juniper played the Association card" -> what did she get? -> no idea; nothing changed on her board and no card was shown.

## 4. Whose turn, what the rival did, what cards do, the numbers 1-5

- Whose turn: almost always yes. The blue "Your turn" / red "Juniper's turn" pill plus the marker on the strip is the best thing in this build. The exceptions are the half-second to two-second hand-overs, where the pill, the board header and the caption disagree (moment 1, Quick game closing time).
- What the rival just did: yes for building and animals (gold ring on the new hex, caption "Juniper added a Tuft-eared Desert Cat", appeal number glows). No for Cards and Association turns, which show only "Juniper played the Cards card" with nothing visible. Also no recap once my turn starts: if I blinked, it was gone. The game log (Menu > Game log) has it all, but a newcomer will not find it.
- What each action card does: the short subtitles help a lot ("Build: build a pen", "Animals: fill your pens", "Cards: draw cards", "Sponsors: sponsor or cash", "Assoc.: helper task"). What they do at a given strength is never shown: I could not tell that Cards at 1 only lets me draw from the deck, or why Animals was dimmed.
- Numbers 1-5: not explained in the lessons or Scenario 1. In the Quick game the slide choice after an action finally said it: "Move Build to slot 5: strength 5 next time", "the cards above it gain 1 strength". After that it clicked, but it should come first, not 15 minutes in.

## 5. Broken, stuck, cut off, overlapping or unreadable

- STUCK (worst): Scenario 1, round 4. Right after I put the Wall Lizard into my second pen (2 of 2 full homes, appeal 5), the strip showed "Juniper is taking a turn now" and stayed there for over 60 seconds. Tapping the board and the strip did nothing. No error on the page. Truth record at the time: step rival, decision turn, seatToAct 1, rivalActing false, round 4. Screenshots 56-61 all look the same.
- STUCK again: replayed Scenario 1 from Menu > Journey map > First Fence > Play. After "Keep", it froze in round 1 on "Juniper is taking a turn now" (truth: decision keep, seatToAct 1, rivalActing false) for over 20 seconds. My cards showed but nothing was lit. I could only leave. A player would think the game is broken and quit.
- Hand-over mismatch: "Your turn" pill shown over "Juniper's zoo" and an old Juniper caption (Lesson 1, round 2; Quick game closing time). "Juniper's turn" pill shown with a "You ..." caption (several times).
- My last move is hidden: after my last tap (placing a pen in the Quick game) the screen jumped straight to Juniper's zoo. I never saw my own pen land or what it gave me.
- Closing time shows only the rival's board and coins; my income is invisible.
- Pen picker on phone: the 3-hex pen card is cut off at the right edge ("Pe..."), so its price cannot be read.
- Start-of-game "Keep / Choose my own" fan: cards overlap so names are cut ("Po", "Wa Liza", "La Breed Pla", "Ice P", "Ape C").
- Sponsors step shows no cards, only "Take money instead", under a caption that says "Play a lit sponsor".
- Card art: the "Wall Lizard" detail shows a purple many-eyed octopus monster; the "Ribbon Snake" art is a blurry clay spiral with jagged pixel edges. Both look like placeholders.
- Card detail sheet: the card image is cropped at the right edge (the cost coin is half cut).
- No crashes and no page errors in the console during the whole session.

## 6. Ranked fix list

1. Fix the "Juniper is taking a turn now" freeze in Scenario 1 (round 4 after a pen-filling animal, and round 1 after Keep on a replay from the journey map). Add a watchdog: if the rival has not moved in 5 seconds, move it on.
2. Keep the pill, the board header and the caption in step. Never show "Your turn" over the rival's board or a "You ..." caption under "Juniper's turn". When my turn ends, hold my board and my result for about 1.5 seconds before switching to the rival's board.
3. Explain the 1-5 strength numbers in Lesson 1 or 2, one line: "The number is the card's strength. A card you use goes to slot 1 and gets weak; the others move up." Add a strength line on the card itself, e.g. "Build 2: pens up to 2 hexes", "Cards 1: draw 1 from the deck".
4. Rival recap on my turn: a small line or chip that stays until I act, e.g. "Juniper: built a pavilion (+1 appeal), took 1 card". For Cards/Association turns, show what she took.
5. Say when an animal or card power fires: "Quill Porcupine's power: take a lit card" instead of just "Take a lit card".
6. Say why things are not lit: Sponsors with no playable sponsor ("You have no sponsor you can play: take the money"); Cards display ("You can take a card from here at reputation X"); dimmed Animals ("No animal in your hand fits a pen you can afford" was good, show it every time).
7. One discard rule everywhere (select N, then a "Discard" button), with the caption saying how many are selected.
8. Closing time: show my income too (both coin piles, or my board for a moment).
9. Phone layout: make the pen picker scroll or shrink so the 3-hex pen and its price fit; spread the start-of-game card fan so names are readable; stop cropping the card in the detail sheet.
10. Replace the placeholder-looking art on Wall Lizard and Ribbon Snake.

## 7. Verdict

I could follow every turn: no
The turn strip made most turns easy, but the game froze twice on the rival's turn in Scenario 1, and at hand-overs the pill, board and caption sometimes disagreed, and I could not tell what the rival's Cards and Association turns did.

Feels like the real board game: yes
The hex zoo map, the row of action cards that slide and gain strength, the tracks and the rival's own board look and feel like a tabletop game laid out on a phone.
