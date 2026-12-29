# NR-MOVE, "they move like spaghetti": main cause found and repaired. NOT PASSED (second fresh judge: run 6, turn 5, shot 5, struck 5; needed 7)
1. **Faults left:** no braking and no push-off when he turns or stops; force does not go through the body (recoil ends at the forearm, the pack sits rigid, landing knees hardly give); struck men snap from bent to arched. Everything open: `OPEN.md`.
2. **Cause:** every bone was turned with the help of a fixed direction. When a shin or an arm lay along that direction (each running step, each arm drawn back) it spun up to 180 degrees about itself between two pictures.
3. **Not the cause:** the scanned skin (no edge torn or crushed over 2 times in more than 0.8 % of the edges, before and after). Cloth was not switched off by itself: only straps and pack hang on that bone.

## Which layer: the old build, one layer off at a time (14 s of three robots, 16 ms a picture, pictures over the limit)
| fault | all on | struck body off | weight springs off | recorded blows off | **now** |
|---|---|---|---|---|---|
| shin turns about itself | 363 | 602 | 409 | 363 | **0** |
| forearm turns about itself | 52 | 56 | 31 | 35 | **0** |
| knee bends forward | 22 | 756 | 16 | 22 | **0** |
| chest turned over 45 degrees off the hips | 179 | 725 | 155 | 153 | **0** |
| joints apart over 8 mm | 45 | 0 | 57 | 45 | **0** |
| bone turns over 25 degrees in one picture | 1144 | 1317 | 864 | 988 | **481** |
| ankle turns about itself | 740 | 2850 | 613 | 715 | 98 |
| shoulder turns about itself | 203 | 102 | 381 | 168 | **456, worse** |
| standing foot slides over 3 cm | 8 | 98 | 8 | 11 | **42, worse** |
| left hand off the pistol | 32 of 440 | 32 | 32 | 32 | **58 of 586, not repaired** |
Only "joints apart" goes away with a layer (the struck body); that was its own fault. "Now" also holds the neighbours' new stance, scans and falls, so the last column is not my work alone. Red lines in all: 34 before, 15 now.

## Repaired
| fault | cause | repaired | before, after |
|---|---|---|---|
| shins and forearms spin | fixed help direction | both bones of a limb turn about the one axis of knee or elbow | 415, 0 |
| chest and hips against each other | they turned at different speeds | at most 40 degrees apart, the shown side goes round with him | 155 degrees, 40 |
| turn in a tenth of a second | body followed the button at once | a third of a second; blows keep their speed | 43 degrees a picture, 12 |
| struck men come apart | each part drawn where the solver left it | drawn from the hips outwards, joint on joint | 72 mm, 0 |
| he lies down when he turns | lean, start and landing added up | each has an end; short steps while turning | hips .57 m, .77 m |
| elbow flips when the hand is behind him | direction undefined there | the elbow keeps its side; arms have a top speed | walker 180 jumps, 70 |
| wrist, neck, ankle, elbow over their limits | no limits | limits | wrist 7387 pictures in 30 s, 7 in 24 s |
| leg frozen in the air at a stop | the foot ahead went back to a fixed stance | the foot that is ahead stays ahead | hips .65 m, .70 m |

## Checks
- `qa/foot-bones.js` (new): every drawn person, three robots, 16 and 50 ms. It is still RED (15 lines), and takes 61 to 88 s here, over the minute.
- `qa/foot-strip.js` (new): eight pictures of one movement. `avenue-pose-nan.js` and `rag-grey.js check` pass.
- `film/scan/people-check.js` passes: same dice, same street. It was red twice by chance, because points depend on the music's clock; the check now holds that clock still.
- Not checked: real phone, graphics card, laptop size, sword man, big men and dog; nobody saw it move, only strips.
- My first build wrote into `games/mainhattan-nightrun` by mistake (seven files); restored at once, nothing of it committed.

## PICTURES
turn-before.jpg | old build, turning round, phone | falls flat to the road, one leg thrown out behind (pictures 4 and 5)
turn.jpg | the same seconds now | feet close together under a leaning body in picture 3, no braking step
walk.jpg | running away | pack is rigid, landing knee hardly gives
shoot.jpg | shooting while he stops | trunk stays upright, recoil ends at the forearm
hit.jpg | knife man struck by shots | from bent to arched back in two pictures, no catching step

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in part (first 2500 letters each); fun-game-design not opened, no rule of play touched |
| 2 | yes | the owner's words "spaghetti": turn-before.jpg and turn.jpg, same second, same phone |
| 3 | does not apply | drawing only; same dice give the same street (people-check.js) |
| 4 | yes | table above, one layer off at a time; it was run after the first repairs, on the old build |
| 5 | yes | rule of turning repaired, no layer switched off for good |
| 6 | no | by code, phone 402x874 with the iPhone's name; the bone check takes 61 to 88 s |
| 7 | yes | braking named by both judges: stopped changing numbers, another way in OPEN.md |
| 8 | yes | faults are line 1, NOT PASSED in the title |
| 9 | does not apply | movement, no new surface |
| 10 | does not apply | no look changed |
| 11 | does not apply | no look changed |
| 12 | does not apply | no look changed |
| 13 | does not apply | no reference used |
| 14 | yes | strips of eight, two fresh judges: 5 5 4 5, then 6 5 5 5 |
| 15 | does not apply | no button, no pick-up |
