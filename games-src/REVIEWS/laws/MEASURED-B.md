# Laws measured, set B (23 Dec)

Red is marked **X**. Law 1 = far jumps / median px. Law 2 = stranger right of 10 and silent waits / waits. Law 3 = random Normal / random Easy / always the hint / one-choice share, in %.

| Game | 1 laptop (0 far, median <= 350) | 1 phone (0 far, median <= 181) | 2 (10 of 10, 0 silent) | 3 (<10 / <20 / <60 / <25) | 4 (no open rows) |
|---|---|---|---|---|---|
| ochre-horizon | 0 / 255 | 0 / 177 | 10, 0/80 | 0 / 0 / 50 / 1.8 | ok |
| hollowbough | **X** 28 / 724 | **X** 36 / 312 | **X** 9, 31/70 | 2.5 / 12.5 / 45 / 8.1 | ok |
| sands-of-qamar | **X** 18 / 586 | **X** 18 / 222 | **X** 8, 24/71 | **X** 0 / 0 / 52.5 / 33.5 | ok |
| gloamwar | **X** 32 / 731 | **X** 7 / 130 | **X** 9, 26/79 | 0 / 0 / 47.5 / 4 | ok |
| nebula-aces | **X** 10 / 255 | **X** 8 / 139 | **X** 10, 5/68 | 0 / 0 / 40 / 15.3 | ok |
| shipwreck-isle | **X** 18 / 527 | **X** not measured (26 touches: 11 / 271) | **X** 7, 36/99 | 0 / 0 / 0 / 17.7 | **X** |
| final-approach | **X** 52 / 549 | **X** 49 / 102 | 10, 0/705 | 0 / 0 / 21 / 6 | ok |
| doorkick-dungeon | **X** 30 / 773 | **X** 5 / 194 | **X** 10, 14/80 | 0 / 2.5 / 45 / 16.5 | ok |
| emberclimb | **X** 2 / 514 | **X** 0 / 200 | 10, 0/70 | 0 / 0 / 0 / 23.8 | ok |

## One cause seen per red law
- hollowbough 1: the line is in the top left corner, the lit cards are at the bottom; on the phone the screen also scrolls (15 of 36). 2: the lit thing is covered (28 of 31 silent).
- sands-of-qamar 1: line under the board, lit tiles all over it. 2: "touch a tile" with no tile lit. 3: cause not looked into.
- gloamwar 1: line in the bottom bar, lit towns high on the map. 2: lines with no verb ("Decree: cards", 9 of 21 on the phone).
- nebula-aces 1: a yes/no question above, its answer button far below ("Close the wings?"). 2: the line is only a fact or a move name ("Bank left 3").
- shipwreck-isle 1: the line is below, the lit places are on the island and camp. 2: an open card's title ("Explore") stands where the instruction was. 4: box "The Survey Ship" is half built and does not say if it is offered.
- final-approach 1: not seen; the numbers come from the game's own tool and name no touches.
- doorkick-dungeon 1: line at bottom left, buttons at bottom right and cards across the wide screen. 2: lines that only report ("Gnome: a monster card adds its level"), or no line.
- emberclimb 1: after "Tap again to play it" the next touch is End turn, far off; the median is the hand being far from the line.

## How this was measured
- Measured in this round: nebula-aces, shipwreck-isle, doorkick-dungeon (all of laws 1 to 3), hollowbough (law 1 again, its phone run had only 16 touches), stranger answers for hollowbough, sands-of-qamar, gloamwar. The other numbers were already there.
- Laptop height: 1085 for hollowbough, nebula-aces, shipwreck-isle, doorkick-dungeon (`LAPTOP_H=1085`). The numbers that were already there used the tool's 1146.
- nebula-aces, shipwreck-isle, doorkick-dungeon were played on a copy of the live build (`--stage`), not a fresh build (three.js is not installed here, so nebula-aces does not build).
- The live pages used were made at 05:27 (shipwreck-isle), 05:45 (nebula-aces) and 05:47 UTC (doorkick-dungeon). Their source has newer commits that are not live, so the `commit` in their laws.json is newer than the page measured.
- The causes above are what the tool and pictures showed; they are not proven by a fix.
- shipwreck-isle phone, try 1: stopped at 26 touches, a store sheet was open and the map entry never presses Close. Try 2 with Close allowed: 11 touches, "too many covered things". Its law 2 count includes try 1's short phone run.
- Strangers: a small model that saw only the ten pictures; right or wrong judged by the measurer.
