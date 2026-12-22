# Second review, reviewer 9 (22 Dec)
Pictures: suite2/<slug>/r9-<402|2048>-<name>.jpg (contact sheets have seconds under each frame).
Scores: TUTORIAL / GAMEPLAY / PACING / PIECES / FEEL / LAYOUT. Page zoom (zoom-stable.js, 12:54 UTC): none of the three games changes size by itself.
Not looked at in any game: online, sound, 375x667, 1366x768. Laptop shots are dpr 1, not 1.25.

## tidewake (pictures 12:54-13:06 UTC, build of 12:52)
Real table: one square board with start marks round the edge, three path tiles in my hand, one small ship each. I lay a tile in front of my ship,
everybody touching it is carried along its line, I draw. Run off the board or into another ship and you are out; last one wins. Sea monsters stand
on the board and move by dice. Would an owner recognise it? YES, at once.

| size | TUT | GAME | PACE | PIECES | FEEL | LAYOUT |
|---|---|---|---|---|---|---|
| phone | 6 | 7 | 8 | 8 | 8 | 8 |
| laptop | 6 | 7 | 8 | 8 | 8 | 8 |

Owner's complaints of 22 Dec: menu GONE (title, 402-title, 2048-title: one orange button, five plain ones, no form). Text on pictures GONE on every
screen I opened (plain cream ground). Story: ONE story, yes; I read all 20 openings and endings in order: the same five people, each stop follows from the last,
and what is told is in that stop's rules. Easy/Medium/Hard, expansion switch, rewards on the ship, bosses: all there. Looks like a sea chart, not a chapter list.
Old faults
1. Wrong start answered 13 s later: GONE, about 2 s (402-L1wrong).
2. Lesson 2's "Best" badge on a wrong tile: badge GONE; the preselected tile is still the wrong one, but "Not quite" now comes in 3 s with the reason (402-L2wrong).
3. Lesson card covers the board: GONE. 4. Start mark as a text list: GONE, my ship stands on the mark (402-L1mark).
5. Ship hides the tile and dice roll alone: dice GONE (I roll). Ship over the tile STILL THERE: the line I am about to sail starts under my own ship (402-L2, 2048-L2).
New faults, worst first
1. BLOCKER: after winning voyage 19 the game is dead. The title shows only the picture, no button at all, for good; the last voyage and the end of the story cannot be
   reached (402-BUG-title-after-v19). Set with saved data for 5, 10, 18, 19, 20 wins: only 19 fails, "Cannot read properties of undefined (reading 'id')".
   game/journey.js line 11: next() asks open(k+1) before it checks k<19, and open(20) reads a voyage that does not exist. By the same code two losses on
   voyage 19 break it too (not tried).
2. The "Safest" button plays the game. Tapping only Safest + Place won all 5 voyages I finished: 1 and 2 at both sizes, and voyage 18 on HARD (one try). It is lit
   beside Place on every turn and on Hard. Small sample, but the choice of tile is gone for anyone who uses it.
3. Lessons are still nine small goals with "Not quite / Retry", and the first asks for "3 squares from every leviathan" before saying how you win or what a tile does.
   After the verdict the game plays on behind the card, and on the phone Turn and Place slide off the bottom (402-L1wrong_1). "only 1 squares".
4. Map details: islands are cut by the frame with mountains poking out over the shore; wave, gate and whirlpool lie on the route and under the labels (402-SHEET-maps).
   "E", "M", "H" beside the flame is never explained. The red cross that shows where a ship sank is cut in half on the phone (402-v18mid).
Laptop, 10 seconds: what to do yes, why yes. Nothing cut off or tiny except the lesson card's text beside big tiles.

## doorkick-dungeon (pictures 13:06-13:21 UTC, build of 12:52)
Real table: two decks in the middle (doors, treasure), a hand of cards, and in front of each player the cards he wears: race, class, helmet, boots, two hands.
I flip a door card, compare one number with the monster, beg for help or get stabbed by a potion from across the table, roll a die to run, and move up to level 10.
Would an owner recognise it? YES, at once: decks, worn cards, loud reveal, meddling, bargaining and body looting all happened.

| size | TUT | GAME | PACE | PIECES | FEEL | LAYOUT |
|---|---|---|---|---|---|---|
| phone | 6 | 7 | 7 | 8 | 8 | 7 |
| laptop | 6 | 7 | 7 | 8 | 7 | 6 |

Old faults
1. "Strength 7" never tied to the shield: GONE ("until your blue shield says 7", 402-L1). The lesson card on the phone still hides both rivals and the level track.
2. The line that explains a rival's attack is cut: cut line GONE in what I saw. Still weak: Grub threw a potion into my fight and the table said only
   "Bottled Blizzard (heroes)", without who or how much (402-sum).
3. "+1 level" with no reason: STILL THERE in the opening. In under a second Morwen gets "+1 level" and Grub's shield goes 1 to 5, no words (402-xa1, 0.0-0.9 s).
   In normal turns GONE ("Grub hits a curse: level 5 to 4", 402-riv).
4. No lesson on the title: GONE. 5. Opens on two rivals' turns with an idle hand: GONE ("You go first", and I gear up first). Art still cropped in hand and fight on the phone.

The five expansions, each alone and then all on (new cards put into hand and deck by hand; all-on also played freely for 75 s per size; no errors in the console)
| Switch | New cards seen | Text matches what happens? |
|---|---|---|
| Orcs at the Door | Orc, Throwing Boulder +4, Twiggy Helmet, Family Oak (402-SHEET-A) | yes |
| Songs and Small Folk | Gnome, Bard, Frog Judges, Hood Full of Eyes (402-SHEET-B, -BD) | yes as far as seen: Gnome offers the illusion; Bard's charm not played out |
| Saddle Up | wyrm +5, Shield-Maid +2, Mounting Steps "You need a steed first", pond +3 against riders: 12 became 15 (402-SHEET-C) | yes |
| Wild Things | Ranger tamed Dancing Bones for 2 cards and rides it at +2 (402-SHEET-G, 2048-G*) | yes |
| Shifting Cellars | dungeon rule always readable on the table, portals work (402-SHEET-E) | NO: see new 1 |
Each new card carries its expansion's letter and colour. Good.
New faults, worst first
1. A portal card announces "Into your hand", but it never goes to the hand: it acts at once, gives a treasure and changes the dungeon (402-E4, 2048-E4). Every portal kick of mine did this.
2. Long powers are cut with "..." exactly where the rule matters: Orc, Gnome, Bard, Elf, Wizard on the phone; Cleric, Wizard, Ranger on the laptop too, with room to spare (402-A1, 402-B1,
   2048-xa1, r9-all-sheet). You must open each card to know what your race does.
3. Phone: the green tag "Illusion: add its level" runs off the left edge ("lusion:") and covers my strength (402-SHEET-BD). "Everyone is also an Elf" does not say what an Elf gets (402-E1).
4. Laptop: rivals are two name tags of 150 px in the top bar while the table is mostly empty wood; what they wear is not on the table. The main button is small and far from the
   sentence that explains it. The table swaps from light to dark wood on its own (2048-L1 against r9-sheet-L1).
Also: ten small lessons with stars instead of a first game; Easy Grub helped me with +4 when I was already winning by 7. Reused pictures (Elf and Ranger side by side) are agreed.
Laptop, 10 seconds: what to do yes ("Gear up, then kick the door!"), why yes after the "Be first to level 10" card.

## lantern-dive (pictures 13:21-13:36 UTC, build of 12:52)
Real table: friends round a table on one side against the game. Job cards are laid out and chosen, everybody holds a hidden hand and plays one card per trick,
highest of the led colour takes it, a trump beats all, and each may show ONE card with a token as high, low or only. Quiet, tense, no talking.
Would an owner recognise it? YES, at once: seats round a wooden table, open jobs under each name, one signal each, tricks in the middle, a flare to pass cards.

| size | TUT | GAME | PACE | PIECES | FEEL | LAYOUT |
|---|---|---|---|---|---|---|
| phone | 8 | 7 | 7 | 7 | 8 | 6 |
| laptop | 8 | 7 | 7 | 8 | 8 | 7 |

The new lesson is the best of my three games: one short real dive of three tricks, two real choices, a wrong choice shows what it causes and is taken back ("Your 9 won Dag's card: dive lost").
Old faults
1. One greyed card fails the lesson for good: GONE (402-L1wrong: "Not that one. Tap Coral 9"; wrong 9 and wrong Lantern both taken back, r9-les4-sheet).
2. "Job done" pop-up cut on the left: GONE (r9-job-sheet). 3. "You win!" under Bram's name: GONE, tag sits under the winning card (402-tr1).
4. Trick cleared by itself: GONE, waits for "Tap to go on". 5. "Quick game" only a heading: GONE as a fault, all four are buttons; but it is lit gold beside the gold main button.
   The Bug button (dev only) no longer covers Hints.
Quick game and Story chapter 1 were run to their result by a script that also chose cards for the crew, so those losses say nothing about how the crew plays; with sensible play the crew won all three Descent dives I finished.
New faults, worst first
1. Story still opens on the shared chapter map the owner called "completely ugly" today: small dots on a strip, black bars, black empty sides on the laptop (r9-st2-sheet). Then a small card
   alone on a black screen, text on a paper texture, an emoji island, "Opponent: Calm Shallows" in a game without opponents (r9-st5-sheet, 402-st4).
   Descent is a second journey beside it, drawn as a list of boxes (r9-de1-sheet); rule 3.11 says one.
2. Straight after the lesson the first real game asks things never taught: jobs in shorthand ("Sunstar over Tide", "Lantern 2 only", "Trick all below 7") and "Flare: all pass a card, costs an
   attempt". The job card has no full sentence and a tap TAKES it; the meaning is only behind Jobs, where the names are pale yellow on cream and cannot be read (402-g2, 402-g4, 402-jobs).
   "Trick all below 7" also forbids Lanterns and does not say so.
3. The result can explain wrongly: job "Win the Coral 3", red cross, "Nerea won it with Lantern 1" (2048-st7). In truth the Coral 3 was never played. The story card says
   "finish your one job", then the job went to Nerea; its loss screen advises "Try new jobs" but has no such button.
4. Phone: the "wins the trick" banner lies on the crew's job cards just when they are ticked, "Result" covers my card, the goal note covers my hand (r9-job-sheet, 402-st6). Guide text lies on a
   metal picture. My hand looks blurred (402-g2; my run was on low graphics, check on the real phone). Text error: "You have 3)." (402-de2).
Also: the menu is a sheet of 19 small buttons with graphics settings and no Leave (2048-menu); I am never asked to give a signal in the lesson.
Laptop, 10 seconds: in the lesson what and why yes; in the first real game what yes, why no, because the job cannot be understood. Nothing cut off.

## Would I show the owner now?
tidewake: YES after the one-line fix of new fault 1; it answers every complaint he made. doorkick-dungeon: YES for the expansions, after the portal text. lantern-dive: lesson and quick game yes, Story NO.
