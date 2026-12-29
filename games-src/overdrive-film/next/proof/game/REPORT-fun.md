# What does the thumb do, and what does it bring? (OD-FUN, 29 Dec, 07:40 to 08:25 UTC). NOT PASSED
1. **Goal "each skill worth 1.5 s a lap": 2 of 6 reach it.** Slide and BOOST yes; inside line, slipstream, jump and box no (table). Good robot, field on the road, nord, hafen, sky together, 12 pairs of races each, seeds not used while tuning.
2. **Three fresh judges: 4 / 5 / 6, then 5 / 6 / 7, then 5 / 5 / 6** (I know what to do / I see what it brought / I want to play on). Wanted 7. The last one saw a robot miss the box and be hit: ramp 8, box 3.
3. Better values seen on nord while tuning (box 2.4, line 2.4, slipstream 1.6, jump 1.5) did not hold with fresh seeds. They are not claimed.
4. The error is .3 to 1.1 s, as large as the weak skills themselves. The good robot meets a wall 1 to 4 times a race and gives the push away there.
5. Skills measured on 3 of 12 circuits only. The rules apply on all twelve; there only the places were run.
6. Nobody has driven it by hand. Sound not listened to. Night, rain, laptop, landscape not looked at.
7. Rivals do not get the new pushes (line, slipstream, box), they have their own tow and tank. Ramps throw them like me.

## Nothing done must lose: passed
| robot | place, 12 circuits, one race each, final rules | behind the first |
|---|---|---|
| nothing | 8th in 12 of 12 | not home (counted + 40 s) |
| gas only | 8th in 12 of 12 | not home |
| random taps | 8th in 12 of 12 | not home |
| steers and brakes, none of the six skills (nord only, 5 races, before the tank rule) | 8th in 5 of 5 | 15.7 s behind the good robot |
| middling | 1 to 5, mean 2.9 | -.2 to +5.0 s |
| good | 1 to 4, mean 2.1 | -.7 to +.5 s |

Middling and good are close: on six circuits the good one is not better placed.

## What a skill is worth, seconds a lap (skill taken away from the good robot)
| skill | nord | hafen | sky | together | 1.5 reached | seen the moment it pays |
|---|---|---|---|---|---|---|
| slide | 8.9 | 10.2 | 3.1 | 7.4 +- 1.1 | yes | "Huge slide +56 km/h" |
| BOOST | 3.1 | 2.3 | .7 | 2.0 +- .5 | yes | flames, speed, tank |
| inside line | 1.1 | 1.3 | .9 | 1.1 +- .4 | no | "Inside line +N km/h" |
| slipstream | 3.0 | .0 | -.1 | 1.0 +- .6 | no | "Slipstream +51 km/h" |
| jump | .3 | .5 | .7 | .5 +- .3 | no | "Clean landing +2 boosts" |
| box | .7 | .2 | .1 | .3 +- .4 | no | "Box +1 boost", then its picture |

At the start of the work, nord only: with the field slide 1.5 and BOOST 1.7 at most, the others -.7 to .2, error .6 to 1.1; alone on the road jump -.5, box -.6: both cost time.

## What was wrong and is changed
| cause | now |
|---|---|
| a small push cut off a longer one that still ran, so a clean landing cost time | pushes add up in time, at most 4 s (39) |
| in the air nothing pulls and a running push burnt away | a ramp throws every car forward, a push waits while I fly (43, 39) |
| four of the ten closed circuits had no ramp (hafen, fraport, nord, sachs) | every closed circuit has one to three; the two open ones have only their jumps (43) |
| slides alone kept the tank full: box, ramp, slipstream bought nothing | slides fill 5 instead of 13 a second and push a third less; a box is a boost, a clean landing two (39, 47-pays) |
| only slides said what they brought | one green line for all, the speed box turns green too; on the brake or at top speed it says "+1 boost", not km/h that do not come (47-pays, 46) |
| the first seconds spoke of a train nobody could see | "The gas is on · steer with", then ramp, box, kerb, slide: one line, twice a race at most, never again once done (47-pays) |
| "ADLER: USE SHIELD!" read as an order to him; "HIT" was good and bad news | "Rocket from Adler: USE SHIELD!", "Shield holds" green, "Good hit" against "Crash: goods train" (47, 41, 43) |
| "Go left" for a thing behind the finish; the advice went away before the thing came | gone; stays until I am there (43, 46) |

First race on nord, middling robot: 36 lines in 60 s, longest time without a new line 5.9 s (`fun-lines.cjs`).

## Tried and taken out again
Narrow wake in the last kilometre (a rival beside me 27 % instead of 47 % of the last 10 s; the old width does not carry a driver without skill). Car snaps straight after a slide (walls the same). Pushes adding up in height (jump .0, box .3, slipstream .2).

## Checks on the final state
feel-touch: no BAD line. hud-check phone, 4 jobs: green. fun-chain, 5 events and a plain race: ok. Finish: see OPEN-fun.md 8. Tools new: `fun-skill.cjs` (worth of a skill), `fun-lines.cjs` (what a new player reads), `feel-strip.cjs` moments box, line, tow.

## PICTURES
proof/game/fun/start.jpg | first 8 s of the first race | pictures 1 and 2: "Perfect start" while the speed falls 48 to 45; the steering line comes only in 3; red arrow unexplained
proof/game/fun/box.jpg | row of boxes, shock from a rival | the robot misses the box; "get away" does not say how; "hit you" stands for three pictures
proof/game/fun/ramp.jpg | ramp and landing | 4: car tilts most, the landing hint comes in 5; ramp shows through the steering buttons in 3

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read (first 7000 letters of each) |
| 2 | no | worked on the owner's two sentences; no picture of the owner's own shown again |
| 3 | no | lazy robots 8th in 36 of 36; "always clear what next" only 5 |
| 4 | yes | same tool, same seeds, one rule switched at a time; three changes without effect taken out |
| 5 | yes | rules repaired, no help that drives |
| 6 | no | machine speed, 402x874; several runs took 60 to 89 s |
| 7 | yes | jump: after two rounds of numbers the tank instead of the push; after that the ceiling, then stopped |
| 8 | yes | first lines of this report |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no new surface; ramps are the known ones |
| 13 | does not apply | no reference pictures used |
| 14 | no | strips of 8 judged, best mark 7, last 5 / 5 / 6 |
| 15 | no | seen and measured; sound not listened to |
