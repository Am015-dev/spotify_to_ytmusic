# Crumb Robbery: a stranger knows what it is and what to do, 31 Dec

Owner, 31 Dec: "let's improve the current ones for now which are unfinished". 30 Dec: "Crumb robbery has no journey and tutorial also include any expansion". His law: "no gamer being lost on what to do next". Branch `job/crumb-clear`. Not online, nothing in `games/`.

## Faults first
- **Not passed: the judge.** One fresh judge: clear 6, pull 6, look 8 of 10; 7 was wanted.
- **Law 1 is not met.** Phone (402x724): 35 touches, median 172 px (at most 181), 1 too far (363 px, at most 362). Laptop: only 8 touches, median 373 px (at most 350), 0 too far: the law tool stops after 60 s without a button, and a long pile takes longer on software graphics. A threshold change did not move the 363 and was taken back.
- The law tool ran more than once (seeds 1, 2, 3 and a look at its steps), not once.
- Judge, worst first: first turn says too much at once; figures and cars are tiny; the rivals' plans do not say what they will do to me; a lost stop reads as hopeless (250 against 7300 in a built scene); "You hit most often (1): 1000 extra" is cryptic; the extras list counts parts and does not say what changes.
- Shove drops alike: 36.6 % before, 32.9 % after (400 games, Normal). Under a third, but only just. `node proof/clear/same-drop.js 400`.
- Stops 7 and 8 are harder for a sensible player: Medium 73 to 59 % and 75 to 58 %.
- Velvet now takes Kickback's figure whenever Kickback is not at the table (a small change in who rides, no new picture). With Kickback seated, her page still shows Kickback's figure.
- Stop 10 is now "The Counting House".
- No real phone. No stored comparison pictures for this game.

## Before and after
| What | Before | After |
|---|---|---|
| Title | "Plan a train robbery. Watch it go wrong." | "Play cards to rob the train. Most loot wins." |
| First round of a first game | one card lit, "Tap Grab" | two lit, each with a fact; both pieces ringed |
| Pop, Shove with no target | "miss" | "miss" and why in three words |
| Shove question | unexplained tile; no scores | tile hidden; crumbs beside each rival |
| Computer players | | take the loot kind they lack; strength 23.3 % against 24.3 % (1200 games) |
| Result | lead before the prize; Play again | prize first; one next goal; a moment with its picture |
| Extras | 5 to 9 lines a box | at most 3, the rest after a touch |
| Random taps, stops 5 to 20 (600 each) | up to 12 % (stop 8), 11 % (stop 7) | at most 8 % |

## Checks
- All 156 scenes: 2048x1146 and 1366x768 0 red. 390x763, 402x724, 375x553: 1 red in 468 (extras at 375x553), repaired, that scene and its neighbour ran again green.
- New scenes `clear-*`: 6 of 6 red on the old code.
- rules-test 85 passed, 0 failed. laws-test 40: random 0 of 40 on Normal and Easy, empty 1 %.
- Law tool: 0 silent; fresh stranger 10 of 10; random 0 of 40 and 0 of 40, hint 12.5 %.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | boardgame-builder, impeccable, karpathy-guidelines, ponytail loaded; i-have-adhd read |
| 2 owner's words first | yes | first lines |
| 3 four laws | no | law 1 above |
| 4 measure, change, measure | yes | same-drop 36.6 to 32.9 %; 6 new scenes red on old code, then green |
| 5 no trick repair | yes | rivals get no help; goals of stops 7 and 8 changed |
| 6 tests at machine speed | yes | scenes and rules; no game played through on the page except by the law tool |
| 7 loops | yes | one judge, then stopped |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no 3D change |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | train pictures unchanged |
| 12 no flat colour | does not apply | no new surface |
| 13 references | does not apply | none used |
| 14 weight of movement | does not apply | no movement changed |
| 15 every button answers | yes | scenes clear-result, clear-shove |

## PICTURES
pics/clear-title.jpg | title | nothing seen wrong
pics/clear-first.jpg | first turn | too many notes at once
pics/clear-shove.jpg | a shove question | figures tiny, the labels carry it
pics/clear-result.jpg | I won | the lone score makes it no contest
pics/clear-extras.jpg | the extras | counts of parts, not what changes
pics/cr-wait-plans.jpg | rivals lay plans | does not say what will happen to me
pics/j-lost.jpg | a lost stop | reads as hopeless
