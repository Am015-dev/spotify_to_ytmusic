# NR-STEP: brake, push-off, recoil, rucksack. NOT PASSED (third fresh judge: turn 5, stop 5, start 6, shoot 4; needed 7)
1. **Faults left:** the braking foot stands only .1 s; the stop has one step and no roll over the front foot; the shot hardly reaches the legs. All of it: `OPEN.md`.
2. **Why it stops here:** three judges, no better mark for the turn. The rules of the game turn his speed round within one picture, and the drawing cannot hide more than it does now. Next way: the rules brake over .12 s. That changes play, so it is not done here.
3. **Marks:** judge 1: 5, 5.5, 5, 3.5. Judge 2: 5, 4, 6, 3. Judge 3: 5, 5, 6, 4 (turn, stop, start, shoot). After judge 3 the kick was limited so that the waist does not break; no judge saw that last version.

## Changed (only with `?shot=1`)
| open line | what | how |
|---|---|---|
| 1 brake, push-off | drawn body has mass, a foot is thrown ahead and held, the same foot pushes off | trunk and hip height from a recorded run to stop (CMU 127_20), start 104_54; no free recording of a running turn of 180 was found, so the turn is made of brake plus start |
| 6 left hand | pistol stays where both hands reach it | off the pistol: 162 of 1659 pictures, now 0 |
| 4 recoil | hand first, then shoulder and chest | two springs; strength between the old one and the softer kick of NR-MEN for the lean, more for the shoulder |
| 5 rucksack | hangs on its own bone, swings with start, stop, turn, landing | weights set while loading (scan.js), nothing baked again |
| 9 slow check | `qa/foot-bones.js` 24 s of play by default instead of 40 | 44 s alone, 59 s beside another check; it sees less play than before |
| 7, 8 | not repaired | see OPEN.md 8 to 10 |

## Bones, same robots, 24 s, 16 ms a picture (pictures over the limit)
| fault | before | now |
|---|---|---|
| left hand off the pistol | 162 | **0** |
| trunk lies | 20 | 3 |
| hip bends too far | 26 | 15 |
| ankle turns about itself | 249 | 228 |
| standing foot slides | 290 | 287, not repaired |
| turns too far in one picture | 805 | 819, not repaired |
| shoulders against hips | 4 | **11, worse** |
| upper arm turns about itself | 679 | **1531, worse** (mostly dead men lying down) |
| elbow bends too far | 0 | **2, worse** |
| turns too far in one picture, at 50 ms | 268 | **321, worse** |
Red lines in all: 18 before, 17 now. The check stays RED. "Now" also holds what the neighbours pushed meanwhile.

## Checks
- Same dice, same street: `film/scan/people-check.js` 0 failed. `qa/avenue-pose-nan.js` passes.
- He is drawn up to 70 cm from where the rules have him in a turn at full speed, and 30 cm on after a stop until he moves again. Shots and hits still count at the place of the rules. Nobody has judged whether that feels unfair.
- New: `qa/foot-side.js` (sticks from the side, 15 s); `qa/foot-strip.js` also knows stop, start, fire.
- Licence: the recordings are CMU, free for sold products, terms in `film/street-motion-data.js`; they are neither CC0 nor MIT, the same source as before.
- Not checked: real phone, laptop size, big men, sword man, dog; nobody saw it move, only strips. Nothing built into games/.

## PICTURES
side-before.png | old build from the side: turn, stop, start, shot | no foot ahead in turn or stop, the hips never sink
side-2.png | the same now | turn: red foot ahead at 1.35, in the air at 1.38, too short; run lean stays near 37 degrees
turn-2.jpg | turning round, phone | pictures 3 and 4: feet close together, body upright
stop-2.jpg | run to stop | pictures 4 to 8: hardly anything moves after the plant
start-2.jpg | stand to run | pictures 1 to 3 nearly equal, no shift of weight before the step
fire-2.jpg | one shot | hand and pack move, legs stand like a statue

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in part (first 2500 letters each); fun-game-design not opened, no rule of play touched |
| 2 | yes | "spaghetti": turn and stop first, side-before.png beside side-2.png |
| 3 | does not apply | drawing only; same dice, same street |
| 4 | yes | table above, same robots before and after; a wrong cause was taken out again (OPEN.md 8) |
| 5 | no | the cause of the short brake is in the rules of play; it is named, not repaired (OPEN.md 1) |
| 6 | yes | by code, 402x874, iPhone name; bone check 44 s alone; people-check 64 s, just over a minute |
| 7 | yes | three rounds without a better turn: stopped, other way in OPEN.md 1 |
| 8 | yes | faults are line 1, NOT PASSED in the title |
| 9 | does not apply | movement, no new surface |
| 10 | does not apply | no look changed |
| 11 | does not apply | no look changed |
| 12 | does not apply | no look changed |
| 13 | does not apply | no reference used |
| 14 | yes | strips of eight for four movements, three fresh judges |
| 15 | does not apply | no button, no pick-up |
