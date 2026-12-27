# Tidewake: a newcomer's test, 27 Dec

Played by real taps on the built page, phone 402x724 and laptop 2048x1085. No code changed. A tap script made most taps; it asks the game's own computer captain for the move, so wins and losses say nothing about balance.
To the end: the first game on the phone (all 4 stages) and stages 1 to 3 on the laptop; the full game with all four Deepwater Perils pieces twice on the phone, once on the laptop, once on the laptop with `?look=3d` (a second 3D game with four rivals was stopped at turn 51). Not played: Journey, Friends, teams, solo.
Checked against `content/`: the ten leviathans (arrows, turning face, order, gold first), the board numbers and the wake tiles all agree; only the two unread tiles differ, as `differences.md` says. Of the Perils pieces I compared the wave strengths 2, 3, 3, 4, the whirlpool arrows and the cannon in the code: they agree. Console: no error.

## Faults, worst first
| # | Where | How to get there | What happens, and what I expected | Cause | Picture |
|--:|---|---|---|---|---|
| 1 | Every tile sinks you | Full game, late. All 12 ways to lay a tile sank me | "Can't: another junk is in the way. Turn the tile." So I turn, for ever: each way says the same. Hint does nothing. But Place is lit and works, and must be used. Expected: "Every tile sinks you. Pick one." | `phCantMsg` and `phTileNote` (`ui7.js:40`, `:118`) never look whether a safe way is left | 1 left |
| 2 | Squares have two different names | Whenever a leviathan rises, and in the whole log | "Saltshade rises at column 4, row 5", but the lit square has the numbers 3·4 and 2 on the board edge. The text counts from the top left with the outer ring, the board counts dice faces from the bottom. Expected: the numbers of the board | `engine.js`, all texts with `x+1` and `y+1` | 2 |
| 3 | Why a junk sank | A new leviathan rises on a junk's tile (4 times in my games) | "Because the leviathan Krakenreach swam onto it". It did not swim, it came up right there; the log says "rises". You look for its path and find none | `ui6.js:47` turns every "crushed by" into "swam onto" | 5 |
| 4 | "Your junk is in danger!" | A new leviathan is about to rise under you and you hold a Deck Cannon | "Your junk is about to be lost (Brinemaw)". Brinemaw is not on the chart, no square is marked, no reason given. Expected: "Brinemaw rises under you", with the square lit | `doomWhy` (`engine.js:218`) gives only the name | 3 |
| 5 | Rules book, last pages | Rules, "About this version" | "Not in the game yet: the Deepwater Perils box." It is in, and I was playing it | text in `rules.js`, page `about` | |
| 6 | Rules book, Deck Cannon | Same book | "It goes to the bottom of its pile": reads as the cannon. The cannon leaves the game, the leviathan goes to the bottom | `rules.js`, page `interrupt` | |
| 7 | Choosing a start, phone | First game stage 4, and every full game | "Tap an edge square. Stay away from leviathans" lies over the leviathans in the middle; the hint is bigger and hides more | bubble at the middle of the chart | 1 right |
| 8 | Blocked by a leviathan | First game, stage 4, phone | "You sank: Krakenreach blocked its path". The first game never said that a leviathan in front of your bow at your turn sinks you, and no red mark showed where | stage texts; the mark is missing on that end card | |
| 9 | Rogue Wave | The wave shares a square with a leviathan | The wave piece lies under the leviathan, flat and 3D, only its small arrow stays. The sign "3+" is not explained on the board, covers the words "Outer ring" on the phone, covers a blue row number when the wave goes west, and is cut at the edge in 3D | order of the pieces in `chart.js` and `sea3d.js` | 4, 5 |
| 10 | Laptop, `?look=3d` | A leviathan at a junk's bow | The junk is almost hidden behind it (violet one, bottom right) | order of the pieces in `sea3d.js` | 4 |
| 11 | Rift Gate landing | A tile already lies where you land | "Choose. Pick a numbered wake": seven buttons, "open sea" five times. Your junk still stands at the gate, so it is not clear whose wake it is. The help card says "option", the question says "wake" | question `gateWake` | 6 |
| 12 | Tutorial, stages | Lose a stage | "Stage 3 of 4 done. You sank": done and lost in one card. When fewer than three leviathans are left a new one rises instead of the roll, and the first game does not say why | stage end card | |
| 13 | Tutorial, stages 1 and 3 | Turn has the gold frame | Place works without turning, so the lesson "turn a tile" can be missed | | |
| 14 | English | Log | "You is the last junk afloat", "You sails first", "You rolls", "You lays", "You's junk was crushed"; on the table "You fire a Deck Cannon and destroys" | `engine.js`, texts with the captain's name | |
| 15 | Many words for one thing | Everywhere | tile, current, wake tile; line, wake; leviathan, monster ("no monster roll this turn") | | |

`?look=3d`: about 8 pictures a second here with software drawing only; speed on a real machine not measured. Nothing hung.
Order I would fix: 1, 2, 3 and 4 (short texts), 5, 6, then 7 and 9.
