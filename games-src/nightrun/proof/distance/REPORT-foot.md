# Distance, PART FOOT: NOT PASSED (29 Dec 2026)
The numbers are green, two fresh judges are not: 5 / 4 / 5 / 4, then 5 / 4 / 4 / 4 (needed four times 7). Stopped by the loop rule, not finished.

## Faults that remain (worst first)
1. **Close enemies.** The attacker still ends at 1 to 2 m. Judge: "heavies come from far to touching me within two pictures". They have 3 s of walking, .8 s of threat and their own wind-up, but it does not READ as time.
2. **Every fight looks alike.** Same place, same standing pose, one to three men from the front, the text gives the answer. No numbers of distance repair that; it needs other fights.
3. **Kai and the buttons.** At 38 % height (the brief: 34 to 40) his back and his gun's flash cover part of a blow; the free road in front lies under the buttons. Judge: a quarter of the height, camera higher. That contradicts the brief: a decision for the coordinator.
4. **"GO RIGHT"** while the road now runs into the picture. Not changed.
5. "BOMB THE GROUP" stands above one white mark: text and mark can name different men.
6. After a blow the next man can leave the phone picture for up to a second (edge arrow shows him).
7. Both judges saw versions BEFORE the last changes. After the second one: mark on the nearest man, laptop camera, merge with the newest blows. No judge has seen the final state.
8. Not measured: a real iPhone, real thumbs, the boss with the new camera (robots only), places after 60 s in pictures.

## The two first faults: one cause, proven
A number (`top`) in the memory of the movement was never set when a slow page first showed Kai moving (at 0 s he had no depth yet and "ran" 1.7 m sideways). The next stop made his bones NaN for good: **Kai gone**. His gun's flash took the NaN into every surface: **white picture**. Same moments, old and new build: `foot-start-before-after.jpg`. `qa/avenue-pose-nan.js`: 885 of 3597 runs bad before, 0 after. Two slow browsers without film=0: `foot-start-two-slow-browsers.jpg`. The clock now waits for the first picture (up to 2 s were lost in the dark).

## Cause of "way too close"
The rules still lived in the old flat view: on a phone 6 m of road. Foes were made at its edge and clamped into it, while the camera looked down the whole street. Now 21 m (`parts/street/room.js`, on with the 3D street, `?room=0` = before): seen at 14 m, 3 s walk, stop at 5 m, threat .8 s, then one at a time; the others wait at 5 to 8 m on rays of their own; two at once on a phone, three on a laptop.

## Numbers (play-judge, 60 s)
| | phone before | phone now | laptop before | laptop now |
|---|---|---|---|---|
| green runs | 0 of 1 (5 red) | 5 of 5 | 0 of 1 (7 red) | 5 of 5 |
| first foe seen at | 4.4 m | 14 m | 10 m | 14 m |
| foe seen before danger | .85 s | about 3 s | .32 s | about 3 s |
| Kai's height | 47 % | 38 % | 64 % | 38 % |

The "before" runs used the judge's first player, who never jumped a barrier. I changed the judge in five places: he jumps, guards at the threat, a shot is booked on the man who fired it, places are read from where a man is DRAWN, and it stores lanes. No limit was changed.

Balance, 20 runs each, phone, old rules / new: good robot 20 / 20 arrive; without the punch 18 / 20 (10 points, outside the 5 wanted; two runs of twenty, may be chance); random 1 / 0 ; walking only 0 / 0 (before: 10 runs). Hits on the good robot 105 / 78: it is easier than before although seven runners were added.

Other rule changes: pistol carries 8 m; bomb flies 1.35 times as far; gunmen shoot from their place in a straight line across the lanes and reload 30 % slower; shield man strikes from 2.1 m (was 1.6).

Own mistake: commit "step 3" stopped the street's clock when the room was off (a name clash). Found by the comparison run, repaired in "step 5".

## PICTURES
proof/distance/foot-strip-phone.jpg | final state, phone, 8 moments of one run | 0:42 the fallen man is cut at the right edge; 0:40 flash hides the attacker; 0:31 and 0:40 body under the stick
proof/distance/foot-strip-laptop.jpg | final state, laptop, 8 moments | 0:18 red circle lies behind Kai, not at his feet; marks are very small
proof/distance/foot-start-before-after.jpg | the same three moments, old build left, new right | old: Kai missing, then white; new: he stands too wide-legged in the first two (that slide is repaired since)
proof/distance/foot-start-two-slow-browsers.jpg | start without film=0, two browsers at once | the first man is hard to find before the barrier's lights
proof/distance/foot-strip-1.jpg | first strip, step 1 | foes behind Kai's back, heavy on the wrong side: repaired in step 2

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | skills karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read (the last one in its main part) |
| 2 | yes | start faults first, `foot-start-before-after.jpg`, 402x874 |
| 3 | no | doing nothing and random lose (0 of 20), but "what next" is not always clear: judge 4 of 10 |
| 4 | yes | NaN fuzz 885 to 0 by one number; table above, before and after |
| 5 | yes | the rules' road was widened, no help that drives; shots fly straight |
| 6 | yes | play-judge phone 402x874 with touch and iPhone name; about 70 s a run, a little over the minute |
| 7 | yes | two judges without a better mark: stopped; on the phone two men at a time instead of more tuning |
| 8 | yes | this report: NOT PASSED on top |
| 9 | does not apply | play job, no new surface |
| 10 | does not apply | only camera and size were touched, no light, no surface |
| 11 | does not apply | no look pass in this job (brief: no new surface) |
| 12 | does not apply | no new thing in the world; the marks are signs |
| 13 | yes | camera close behind, hero a third from the left after 19-references.md; no pixel taken |
| 14 | no | strips of 8 judged, recorded movement kept; foes waiting on their ring only sway, thin |
| 15 | no | bomb's reach and guard measured by the robots; sound and answer of each button not measured here |
