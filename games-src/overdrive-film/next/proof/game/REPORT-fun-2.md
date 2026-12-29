# Does the better driver place better? (OD-FUN-2, 29 Dec, 08:28 to 09:42 UTC). NOT PASSED: 10 of 12 circuits
1. **The two wide courses (fra_ufer, ath_akti) do not pass.** fra_ufer 3.2 against 3.6 places, the good robot was once 7th; ath_akti 1.6 against 2.4. There is hardly a bend: good and middling drive the same speed, gap 1 to 3 s and once below 0.
2. **Three to six races a circuit and robot in one pass: the mean place of one circuit is uncertain by about half a place to one.** Several circuits passed in one pass and failed in the one before (synt 1.3 / 1.5, then 1.0 / 5.0). Only the mean of all twelve is firm.
3. **The good robot is a new one.** It also aims at ramps, boxes, push plates, slipstream and side roads (`fun-skill.cjs`), the middling one sees every second of them. With the old robots (they only steer, slide and boost) the final rules were not measured.
4. Box .7, plate .9, slipstream 1.2, jump 1.3 s a lap: still below 1.5; line 1.8. Two circuits, 3 races each, error .6 to 2.2: no single value is proven.
5. The short cuts of the closed circuits cost time (hafen 3.6 +- 2.3 s, nord .5; sky brings .7). Measured before the last rules, not repaired.
6. No fresh judge has seen it. Nobody has driven it by hand, sound not listened to.

## Good against middling, places (1 = won), last pass, seeds not used while tuning
| circuit | good | middling | middling loses, s |
|---|---|---|---|
| grand (seeds 61 to 65) | 1.8 | 3.2 | 8.9 |
| fraport (seeds 61 to 65) | 1.0 | 2.2 | 8.5 |
| hafen | 1.0 | 3.0 | 4.3 |
| sky | 1.4 | 4.6 | 8.9 |
| nord | 1.0 | 5.0 | 4.9 |
| sachs | 1.4 | 5.2 | 11.3 |
| akro | 1.4 | 4.2 | 4.3 |
| synt | 1.0 | 5.0 | 9.0 |
| kifi | 1.0 | 2.4 | 7.4 |
| pana | 1.6 | 3.0 | 9.0 |
| fra_ufer | 3.2 | 3.6 | 1.2 |
| ath_akti | 1.6 | 2.4 | 3.2 |
| all | 1.5 | 3.7 | 6.7 |
| all, state of 08:28, the same kind of robots, 3 races each (middling aimed at everything) | 1.6 | 2.8 | 3.6 |

Passed = at least 1 place better. Nothing, gas only, random: 8th in 36 of 36 (one race each, all circuits).

## Causes, each found by switching exactly it
| cause | now |
|---|---|
| whoever drove fast was thrown into a wall: humps before a hairpin and my own ramps before a bend. Good robot on fraport: wall after 12 of 12 flights over the last hump and the pit, sky 6 of 6 after its pit (`fun-where.cjs` shows the place) | ramps need 200 m without a sharp bend behind them, humps before a sharp bend are gone (43). Good robot on fraport 95 to 88 s |
| in the air the car could not be turned (.22 rad/s), seven fixed jumps land in a bend | .55, the line says "Hold ◀ to land straight" (39, 47-pays) |
| the last kilometre brought everybody together: wake of 170 m | 90 m: a lead earned by driving stays (47-feel) |
| rivals ahead of me drove up to 2 percent slower: a slow player got a slow field | gone. kifi 1.8 / 2.3 to 1.0 / 2.2 and synt 1.3 / 1.5 to 1.3 / 2.8, same seeds (32) |
| the inside line could not pay beside a short cut (edge 20 to 50 m away) nor in bends that had kerb plates but were wider than 220 m | the edge of the road and the plates count (47-pays). It pays 2.8 times a lap |
| push plates gave nothing during a push and said nothing | a push like the others, "Push plate +N km/h" |
| boxes of the wide courses stood 26 m beside the way of all eight | within 9 m (41) |
| field too slow for the good driver | pace of each circuit set again (32, `RV.track`) |

## Tried and taken out again
Good robot that brakes before a pit (sky +1.1, grand -4.2 +- 3.4). Special jumps moved away from bends (on sky it then stood right before the next jump). Side road hint from 170 m (one turns off at once, through the sand: 191 to 103 km/h; now from 75 m).

## Checks
feel-touch: no BAD line. hud-check phone race, elim, lap, hints: green. Both ran before the last changes of pace and of the side road hint. fun-chain: 2 events and a plain race ok, on the final state. Not run again: finish-check, although the wake is shorter: how often a rival is beside me at the line is unknown.
New tools: `fun-where.cjs` (where one robot loses time against another), `line-why.cjs` (why the inside line did not pay), `feel-strip.cjs` moments side, plate, air.

## PICTURES
proof/game/fun2/side.jpg | side road of ath_akti, 8 pictures | 2 to 8: he turned off too early, speed falls 191 to 103 while "Slipstream +70 km/h" stands there; taken before the hint was moved, not repeated
proof/game/fun2/air.jpg | jump over the city on sky | 5: "Clean landing" already stands while the car seems to be over the hole; 2: the car tilts far although it flies straight

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd (its first part), fun-game-design read |
| 2 | no | worked on the owner's sentences; no picture of the owner's own shown again |
| 3 | no | places table; "clear what next" not judged again |
| 4 | yes | same tool before and after, causes table |
| 5 | yes | rules repaired, no help that drives |
| 6 | no | machine speed, 402x874; full passes took 3 to 5 minutes |
| 7 | yes | wide courses: left after three tries, see OPEN-fun.md 1 |
| 8 | yes | first lines of this report |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no new surface |
| 13 | does not apply | no reference pictures used |
| 14 | no | two strips of 8 looked at by me only, no judge |
| 15 | no | plates and landing seen and measured; sound not listened to |
