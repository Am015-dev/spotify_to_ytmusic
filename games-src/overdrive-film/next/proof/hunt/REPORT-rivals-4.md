# OD-RIVALS-4: the last kilometre, the field, turns back, walls (29 Dec, 06:17 to 07:20). NOT PASSED
Faults first.
1. **The duel is still not always seen.** Real camera, last 10 s, good robot, 8 circuits, 2 races each: a rival within 30 m in the picture 47 % of the time (before 40), while I lead 29 % (before 23; 23 to 53 in the runs between). Fresh judge: 4 where I lead ("the duel is text, not sight"), 5 in the fight on akro. Wanted 7.
2. **Drivers from above: judge 5, wanted 7.** Strips are held, lines are smooth; but too many mistakes and spins, brake lamps on straights, two or three drivers blend.
3. Turns back on straights 1.9 per 10 s, wanted 1 (same four circuits: before 2.5). Worst rival 3.5, wanted 1.5 (before 5.1). sachs has almost no straights and is the worst of both; without it 1.4 (0.9 to 2).
4. Braking inside the bend 14 %, before 14.8: not better. It was 8 to 10 before the rule "lift when the car runs wide", which costs it again. Braking not for a bend 41 %, before 34: worse, because each keeps a distance.
5. Wall hits on sachs 9.5 a race, before 20.5; still too many.
6. Good robot wins 9 of 16 (56 %, wanted about 60; before 4 of 16). Middling 4.6 on average (2 races on 8 circuits), measured before the last three small changes; nord, sachs and synt still give 7th or 8th. A result of 16 races moves by 12 points either way.
7. What the red and cyan streaks mean, the judge had to guess.
8. In the last kilometre my chosen rival brakes later than usual, a dive of his own. It is a decision, not a push, but no sign shows it. In front of the gold line the old rule still stands: who is ahead of me lifts until he is in sight.
9. fra_ufer, ath_akti and the city not run; sound not listened to; nobody has driven it by hand. hud-check not run.

## The rule now, the same for all eight
A gold line lies across the road a kilometre before the end. Whoever drives over it gets a full tank. From there every car draws a wake: who sits in it is faster than the car ahead (10 m/s, more from further back) and holds the road better, until he is beside it. Taken out: the extra speed, the given turbo and the tank refills of the one chosen rival, the tow that worked from 160 m without being behind anybody, and the waiting of the others after the line.

## What changed
| point | cause | now | before | after |
|---|---|---|---|---|
| finish | one rival was pushed; the brake for "car ahead" held him 20 m behind me; bends held him back | gold line, wake, closer distance in the wake | seen 40 %, beside me 23 % | seen 47 %, beside me 33 % |
| chosen rival | cars already home were chosen again and again | only cars still racing, changed only for one 12 m nearer | 15 choices a race | not counted again |
| A field | one line, one distance | five to seven strips of the road, own distance 15 to 34 m, past only when quicker | - | middle gap 35 m, before 30; within 9 m of another 24 % of the time, before 29 |
| 4 turns back | the planned line itself swung 2 to 3 times per 600 m; the place on a straight followed that line | straighter line, a place on the road is held | 2.5 | 1.9 |
| walls | full gas while the car already ran wide; funnel seen too late | lifts; looks 1.6 s ahead | sachs 20.5, nord 4 | sachs 9.5, nord 2.5 |

"Before" of the walls is this work's state before that rule, not the state of the morning. Two seeds each: a direction, not a proof.

## Checks on the final state
Nothing, two boosts, gas, random: 8th in 12 of 12 (grand, nord, sky). feel-touch no BAD line. feel-frame: green on hafen, nord, sky; hafen red once because the race did not start (0 s), green on the second run
New tool: finish-check.cjs (last 10 s with the real camera, 16 races in about 50 to 70 s; FROM=lead or mid plays only the end). feel-strip.cjs has a new moment `gold`.
Tried and taken back: passes on the side one is on, no lining up behind others (no change in the numbers).

## PICTURES
- proof/hunt/rivals4/1-finish-leading.jpg | I lead, synt | pictures 2 to 8: nobody beside me, only the arrow at the lower edge and a name with seconds
- proof/hunt/rivals4/2-finish-duel.jpg | fight for 2nd, akro | 1 to 4 good to see; 7 and 8 the fight has fallen apart; in 6 a car without a name fills the lower edge
- proof/hunt/rivals4/3-gold-line.jpg | gold line, akro | the text comes after the line; streaks 6 to 8 not explained
- proof/hunt/rivals4/4-laps.jpg | two laps from above | grand row 3 and 5: several mistakes at once; brake lamps on straights

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not loaded |
| 2 | no | the owner's sentences worked on; no picture of the owner's own shown again |
| 3 | no | lazy robots 8th in 12 of 12; but the judge guesses what the streaks mean |
| 4 | yes | finish-check, drivers-check, wall count before and after; strips and distance switched on and off one by one |
| 5 | yes | push, turbo and tank of the one rival taken out of 47-feel.js; fault 8 says what is left |
| 6 | no | machine speed, 402x874; several runs took 60 to 100 s |
| 7 | yes | tweaks to passing gave nothing: strips of the road instead |
| 8 | yes | first lines of this report |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | gold line and streaks are the only new things, not judged as surfaces |
| 13 | does not apply | no reference pictures used |
| 14 | no | strips of 8 judged, best mark 5 |
| 15 | no | gold line, tank and wake are seen and measured; sound not listened to |
