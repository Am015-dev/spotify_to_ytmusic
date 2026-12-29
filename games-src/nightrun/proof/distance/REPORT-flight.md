# DISTANCE, PART FLIGHT: NOT PASSED (29 Dec)
1. **Fresh judge, 30 phone pictures and 6 laptop pictures: see what comes 4, whom to hit first 3, room 6, play on 3** (goal four times 7). "Still too close? No, in no picture. Too far the other way? Yes on the phone." Largest fault: foes are thin dark slivers of 35 to 60 points mixed with sparks, smoke, wrecks and the red tower lamps; nobody stands out as the first target; 60 s look the same. The limit of 12 to 28 percent of my ship is kept (middle 20 to 23) and is, with these thin hulls, too small to read.
2. **play-judge is red in all 10 runs** (phone and laptop, 5 seeds each), 1 to 3 of 12 numbers each; before 10 (phone) and 9 (laptop). Broken: two hulls over each other in 6 to 17 % of the moments on the phone, 15 to 33 % on the laptop (limit 5; before 40 and 31, so the laptop is NOT better). Mostly foes that are still coming in. Three ways tried (height by row, order of entry, side lanes), none better: stopped by the loop rule. Also foes beyond 90 m in 7 to 11 % of the moments (6 of 10 runs), now and then a second pick-up.
3. **Only the waves of stages 1 to 6 follow the new entry and rows.** From stage 7 on foes spawn as before in the deeper picture: one run of stage 8 has 5 numbers red (overlap 73 %, first danger .5 s after the first sight). No boss was in a judged minute: the boss's new size is NOT checked in play.
4. **The hit place is unchanged and small against the hull**: a shot of mine can pass through a wing without a hit, as before.
5. **Found by the judge, not my change but worse now:** the line "GOLD: fly in close" asks for what the new distance makes harder; the counter reads 0/5 for the whole minute. The robot was never in danger on the phone (0 or 1 hit in 60 s, before 2).
6. **Not checked:** a real phone, a graphics card, frame rate, a person's hand. Turning the phone during a flight keeps the climb of the field of the start.

## What changed (only with `?shot=1`; `&dist=0` = before, 300 of 300 moments identical)
- Cause: the field of 960 units was 46 m deep. Depth has its own scale now (125 m) and the field climbs a little; still a flat plane, so straight stays straight and `field()` and `game()` stay each other's inverse.
- Foes come out of the haze at 157 m, need 4.5 s to their place, stand in two rows (about 50 and 75 m), the back row in the gaps of the front; sizes in metres by class; pale haze behind them, a red edge and eye, the one that is about to fire burns white.
- Rules changed, to hold the difficulty: small foes 1.6 times the hull, one more drone in small groups of stages 1 to 3, a quarter more fire, a ram is told .7 s ahead (.35 before) and is slower, a shot is slowed so that it needs 1.25 s where possible, pick-ups wait in a queue, the GOLD clock starts 3 s later.

## Numbers (seed 1 before, middle of 5 seeds after)
| | before phone / laptop | after phone / laptop |
|---|---|---|
| metres before my ship | 26 / 26 | 78 / 81 |
| small foe, share of my ship | .59 / .38 | .22 / .20 |
| height used from my nose up (limit .30 is mine, the brief gives none) | .14 / .20 | .34 / .37 |
| first sight to its place | .5 / .6 s | 4.5 / 4.5 s |
| first foe seen to first danger | .2 / .2 s | 3.8 / 3.8 s |
| more than one pick-up | 38 / 40 % | 0 to 5 / 0 to 5 % |

Win share, story-sim.js: stage 1 95 -> 100 % (40 runs each, at the edge of the 5 points), hits 3.3 -> 2.6; stages 2 and 3 100 -> 100 % (12 each); stage 4 100 -> 100 % but hits 5.4 -> 2.9; stage 6 88 -> 100 % (8 runs each, too few to say, OUTSIDE 5 points). It is somewhat easier than before.
Other tests: avenue-test 0 failed; volley-test (`shots=2`) phone and laptop pass with 2 runs; with 4 runs on the laptop 1.1 % of the shots near me look different from what they do (goal under 1), the old build was not run with 4. alive-test did not run (its helper wrote no file). On foot: starts, 10 s green.
play-judge changed on the way, before-numbers measured again with the last version: hulls overlap as ellipses, not boxes; the carrier and the guns bolted to it are one body; foes that fly away do not count; widths against my ship in level flight.

## The next way (not other numbers)
Single foes that sweep in to 30 m, fire and break off, one visible leader, thicker hulls seen from the front, smoke and wrecks dimmed, no red lamps on the tower, my ship a fifth smaller, the GOLD rule by speed instead of nearness.

## PICTURES
proof/distance/flight-before.jpg | phone, before | all foes in one heap before my nose, upper half empty
proof/distance/flight-round-1.jpg | phone, first strip | foes far, but dying on the way in
proof/distance/flight-round-2.jpg | phone, second strip | two rows; foes hard to tell from sparks
proof/distance/flight-last-phone-1.jpg | phone, 2 to 20 s | foes small and dark, high in the street
proof/distance/flight-last-phone-2.jpg | phone, 22 to 40 s | wrecks and smoke over living foes
proof/distance/flight-last-phone-3.jpg | phone, 42 to 60 s | same picture for a whole minute
proof/distance/flight-last-laptop.jpg | laptop, every 8 s | foes readable, still bunched at the top

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read before the code |
| 2 owner's words first | yes | "enemies way too close": 26 m to 78 m, flight-before.jpg beside flight-last-phone-2.jpg |
| 3 four laws | no | always clear what next: judge 3 for "whom to hit first"; the robot is nearly never hit |
| 4 measure, change, measure | yes | flight-before-phone.txt, flight-after-phone.txt; &dist=0 brings the fault back, same build |
| 5 no tricks | yes | the depth scale was the cause; shots stay straight, field() and game() inverse |
| 6 tests by code | no | play-judge 31 to 71 s, 402x874 touch with the iPhone's name; laptop runs go over a minute when four run together |
| 7 rule against loops | yes | overlap: three ways without gain, stopped |
| 8 faults first | yes | points 1 to 6 of this report |
| 9 the example's way | does not apply | no new shape or surface allowed in this job |
| 10 camera, size, outline, light | yes | camera and depth first, then sizes in metres, then haze and edge light |
| 11 twelve passes | does not apply | no look job, no pass touched |
| 12 no flat, no bare lamp | no | the red eye and edge on each foe are light only, without a housing; needed to see them at all |
| 13 references | does not apply | no picture of a game was used |
| 14 weight | no | rams and returns are slower and longer, but only pictures 2 s apart were judged, no strip of a movement |
| 15 pick-ups answer | no | they come singly now; that each one answers was not measured here |
