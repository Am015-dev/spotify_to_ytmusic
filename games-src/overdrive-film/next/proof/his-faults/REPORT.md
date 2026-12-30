# HIS SEVEN SENTENCES (30 Dec). NOT PASSED: a fresh judge gives 4 and 5, wanted 7. Source only, nothing published
"Live" = the page online on 30 Dec, byte for byte `games/mainhattan-overdrive/index.html`. The same tools ran on live and on the new source.

## Faults first
| his sentence | live | now | state |
|---|---|---|---|
| "races are not fun at all compared to similar games" | fra_ufer, 12 races: good robot place 2.5, middling 2.2, so driving well was worth nothing | first 8 of the final state: 2.3 and 3.3; 20 races just before the last grid change: 1.8 and 4.1 | **still there**: judge 4 for "another race?"; better on fra_ufer by robot only |
| "drivers drive like drunk" | 1.72 turns back per 10 s on straights, worst driver 2.86; 1.10 m/s sideways | 1.45, worst 2.70; 1.08 m/s | **still there** (wanted 1 and 1.5); judge 4, new better than old. One race a circuit: a small step |
| "The boost and driving on races is horrible" | one tap: +35 % after .4 s, +37 % at most, lasts .6 s, view +20 degrees; BRAKE lit up during the boost; "Slipstream +70 km/h" stood there at 51 km/h | the same boost; both false signs gone | **partly**: judge 4; a touch during the boost costs 50 km/h (269 to 219) |
| "boxes do not show what they include" | 5 rows, never two alike, held until fired, all seven work | not changed | **gone by code**; judge 5: name clear after taking, picture on the box small before |
| "build races is something different" | same car, rivals, boxes, card; good robot 1st in 4 of 6, nothing 8th | good 1st in 4 of 6, nothing 8th in 6 of 6 | **rules gone, look still there**: judge 4, bare road and empty sky |
| "Slopes impossible to drive out" | 50 of 50 places, 13 and 60 pictures a second; straight uphill 26 of 26, none under 25 km/h | not changed | **gone** by driving (sample of the 400 places) |
| "Very bad rendering (iPhone)" | imitated iPhone: 764 x 1660 points, no error | not changed | **not proven on a real phone**; judge 4: too much on the screen, a rival dissolves into dots near the lens |

Good robot, all 12 circuits, 8 races each: **65 of 96 won**, live 59 of 96 when I measured it (60 in the brief). Put together: the ten closed circuits from two runs, the wide ones from the last. Nothing, gas only, random: 8th in 36 of 36 (before the last pace change).

## Three things every similar game has and ours had not
1. **Something on the road that makes me faster for the rest of the race, and that I can lose.** Done: GOLD. Every stud +.8 % top speed, up to ten; a wall costs two, a blow one; the number stands beside the speed.
2. Short cuts that pay whoever drives them well. Ours cost time (older report: hafen 3.6 s). Not done.
3. A trick in the air for a push on landing. Not done.

## Causes found
| cause | now |
|---|---|
| the two wide courses count 96 m of land as road, the tar is 14 m: grid in the grass, studs 45 m beside the road, walls half in the grass | all on the tar (39, 43) |
| both are one round ring: 2 of 7 and 0 of 4 bends asked for a slide | two S of 70 to 130 m radius after the start (21) |
| studs stood against the wall on every circuit (a robot took 5 of 90), and whoever drove ahead took them away for all | 7.5 m from the middle, there for every car |
| rivals crossed the road for a side way or for a metre of line | four of twelve kinds no longer take side ways, a move needs 2 m (32) |
| the test robot thought the wide road was 90 m wide and cut through the grass | knows the tar; live was measured again with it, 12 races on each wide course |

Tried and taken out: three lanes on the grid (23 instead of 34 km/h after one second); rivals who collect studs (they weaved again, 1.64).

## OPEN, worst first
1. A perfect start on the wide courses still runs into a car: 75 to 32 km/h (live 68 to 28). Without the perfect start the loss at a blow is 3 km/h on average, live 16.
2. Touching a rival during a boost eats the boost.
3. The gold was not understood (judge 2). Since then: "Gold studs = more top speed" and "5 gold: top speed +4 %". Nobody has judged that.
4. Rival near the lens as a cloud of dots; arches and signs that pass through the lens.
5. Built tracks: bare road, empty sky. Boxes: larger pictures from far away.
6. The bends change the wide courses: old best times there no longer compare.
7. Rivals do not carry gold; not judged whether that feels unfair. One judge, one round. Not tried: real phone, sound, a person.

## PICTURES
1-bends-gold.jpg | new bend and gold, fra_ufer | 3: a stud beside the lens is as large as a wheel
2-rivals-before-after.jpg | rivals from above, fraport | second row: one still goes from edge to edge
3-boost.jpg | boost, sachs | 5: 269 becomes 219 at a touch
4-built.jpg | four places on built tracks | bare road; the tool sets the speed, so 216 stands still
5-slope.jpg | his hill, live | 2 to 4: the car stands skewed to its way
6-box.jpg | row of boxes, live | 1: pictures on the boxes too small; 3: yellow arch in the lens
7-phone-city.jpg | city, imitated iPhone, live | the yellow beam cuts the sky in two
8-start-before-after.jpg | start of fra_ufer, live above, now below | below, 4: still a blow

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd, game-look read; fun-game-design not loaded |
| 2 | yes | his seven sentences, table above |
| 3 | no | random 8th in 36 of 36, hud-check green; "what next" not asked of a newcomer |
| 4 | yes | live measured first, same tools after |
| 5 | yes | places, bends and rules changed, no help that drives |
| 6 | no | machine speed, 402x874; the runs over all circuits took 2 minutes |
| 7 | yes | three lanes taken out after one try |
| 8 | yes | first line |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no new surface |
| 13 | does not apply | no reference pictures used |
| 14 | yes | strips of 8 |
| 15 | no | gold is seen, heard and counted; sound not listened to |

Again: `python3 build.py`, then `robots.cjs all good,middling 8`, `drivers-check.cjs all 1`, `gold-check.cjs`, `grid-check.cjs`; `PAGE_DIR=<live folder>` for live.
