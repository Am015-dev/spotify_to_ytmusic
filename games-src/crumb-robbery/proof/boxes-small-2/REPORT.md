# Crumb Robbery: the small boxes x4 and x5, 30 Dec

"Crumb robbery has no journey and tutorial also include any expansion" (owner, 30 Dec 12:20).

**x4 (Whiff, the archer) and x5 (Fuse, the firecracker) can be played.** They are switched on under The box or in New game. Not published.

## Faults and what is open
- `build.py` was started once without a folder, so it wrote into `games/test/crumb-robbery` against the rule. Undone at once (4 files put back, 46 new entries removed), nothing of it was committed. Its default folder is still that one: always give a folder.
- x4 and x5 were pushed together, not one after the other: the rules of both first (switched off), then the pieces, words and scenes of both.
- `cr-box-turn` (an x3 scene) is red on the phones in most runs: the word "Draw" on the flying card crosses the number 250. The version before this round is red in the same way. Not repaired.
- `cr-tickets` runs on the two phones only: at 2048x1146 this machine needs 15 s for it, and the test gives up after 9 s. Looked at by hand there: right.
- The smoke of the bang is a little coarse on the phone.
- Whoever is beside the train still sees on the Pop card whom it would hit, though the next plan is lost. The line says so, the card does not.
- Not run: the axe contrast check and `build-all.py` (its scene build writes into `games/`). Not proven: a real phone, fun.
- Offered with 2 to 4 seats, like x3. The journey and the lesson belong to others and do not have them.

Our own reading where the sheet says nothing:
- x4: four special moves of two kinds, the split is not printed: two and two.
- x5: two raccoons each: one pass for each raccoon.
- x5: a shove by Fuse in the last car throws off the train.
- Both: cars are counted for the seats, not for the extra raccoon.

## Also repaired
- When too few tickets were left, the page stopped with an error, in every game with or without a box. Red scene first (`cr-tickets`), then green.
- The rivals did not count the loot of the raccoon the game runs. They do now: x4 won 21 of 45 games before, 4 of 50 after. x3 won 4 of 40 (43 of 104 in the last report).
- The rivals never washed off an arrow (0 of 13 questions). Now they do.
- x3: a stolen cherry was shown as a stolen bag. "Ahead by 0 crumbs" on a shared win.
- New game: seven names for the extra box ran into each other after the merge; they take two rows now (`x1-boxes`).

## Checks
| Check | x4 | x5 |
|---|---|---|
| Rules tests | 26/26 | 22/22 |
| Games with random moves, no fault | 200 + 600 | 200 + 600 |
| Random seat on Normal, 4 seats, 104 games | wins 1.0 % | wins 0 % |
| It wins against four Normal players, 50 games | 4 | 2 |
| Picture = engine after every touch, 60 games | 0 differences | 0 differences |
| `coverage.py`: rows missing or part | 0 | 0 |

- After the merge with x7, x8 and the newest x1: 85/85 base rules, the tests of x1, x2, x3, x4, x5, x7 and x8 without a failure; picture = engine for x3, x4, x5, x7, x8 (40 games each).
- New scenes green at 402x874, 375x553, 2048x1146 (`cr-tickets`: phones). The 112 scenes of the others: green at 402x874 after the merge, not run at the other two sizes.
- With another box: does not apply, both may only be used with the base box (printed).

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | boardgame-builder, fun-game-design, karpathy-guidelines, ponytail, game-look, i-have-adhd |
| 2 owner's words first | yes | two more expansions that can be played |
| 3 four laws | yes | first turn names what is new; random seat 1.0 % and 0 %; coverage 0 missing |
| 4 measure, change, measure | yes | tests red (24 and 21), then green; win rates before and after |
| 5 no trick repair | yes | the strong x4 was repaired in what the rivals look at, its printed rules are untouched |
| 6 tests at machine speed | yes | no game played on the page |
| 7 loops | does not apply | one round |
| 8 faults first | yes | this file |
| 9 3D method | yes | figures and pieces built in `src/live.js`, lit by the lamps of their car like the others |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | the picture of the train is unchanged |
| 12 no flat colour | yes | knitted, brass, glass, leather surfaces of the existing look |
| 13 references | does not apply | none used |
| 14 weight of movement | yes | thrown off = the tumble of the shove, back in = the hop; no strip judged by a judge |
| 15 every button answers | yes | scenes cr-x4-wash, cr-x4-grab, cr-x4-switch, cr-x5-switch |

## PICTURES
1-bow.webp | Whiff hits me | the card in the middle is named Pop, the line says Bow
2-wash.webp | my question at the end of a round | the two pictures on the yellow cards are small
3-arrow-at-the-end.webp | an arrow left, the richest cannot win | "Most cork hits ... 0 hits" reads badly
4-bang.webp | two crackers go off | the smoke over cars 2 and 3 has hard edges
5-beside-the-train.webp | three thrown off | Upshot's horn covers Ledger's side at car 3
6-boxes-page.webp | the switches, small phone | all three off here; one at a time, the page does not say so
