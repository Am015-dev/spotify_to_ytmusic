# FOOT-BODY: the people on foot move like bodies. NOT PASSED (second fresh judge: run 6, turn 5, punch 5, struck 3, shield man 3)
1. **Struck men and shield man stay at 3 with both judges.** Struck: the head snaps back while the chest stays straight, no wide catching step. Shield man: the wind-up is nearly one frozen pose, in the ram he folds at the waist. His poses and feet come from `film/scan/ram.js`, which was not in my list of files.
2. **`foot-bones` is still RED:** 7 lines instead of 12. Three wishes of the job are missed: arms (61 bone turns over 25 degrees), feet (67 slides over 3 cm, worst 38 cm), and one picture of 60.1 degrees where 60 was the end.
3. **Lean while running and aiming is 17 degrees** (wanted 8 to 14); hips in a run 8.1 cm on average, worst 15.9 when he changes speed (wanted 8).
4. **Some pictures of round 2 are worse than round 1:** Kai's shoulder turns too far about itself in 17 pictures of the third blow (round 1: 0).
5. **Not done:** the strip with each layer alone. The layers were found by reading, by measuring and by taking them out one after the other.

## Numbers, same robots and dice, 24 s
| | live 29 Dec | now |
|---|---|---|
| bone turns over 25 degrees in one picture (16 ms) | 872 | 61 |
| worst turn in one picture | 176.6 degrees | 60.1 |
| the same at 50 ms a picture, over 45 degrees | 308 | 68 |
| standing foot in the air or in the ground | 187, worst 24 cm | 8, worst 5 cm |
| standing foot slides over 3 cm | 200 | 67 |
| ankles turned about themselves | 234 | 0 |
| shoulders turned about themselves | 143 | 21 |
| even run, lean: Kai / knife man / gunman | 27 / 30 / 34 degrees | 12 / 13 / 14 |
| even run, hips up and down | 13.3 / 13.0 / 13.3 cm | 8.1 / 7.2 / 7.4 |
| Kai runs and aims: lean, hips | 19 degrees, 10.0 cm | 17 degrees, 7.9 cm |
| `hunt-foot.cjs` SEED 99 and 7 | not run | GREEN, GREEN |
| good robot arrives | 12 of 12 | 12 of 12 |
| random / walking only | not run | 0 of 10 / 0 of 10 |

The robots of the last two lines play the street with the classic drawing, so they show that the rules are untouched, not that these bodies are fair. The hunts do work out these bodies and win the street. Hunts and robots ran before the last merge with the branch; `foot-bones` was repeated after it with the same numbers.

## Causes and what was changed (`film/avenue-street-cast.js`, `film/street-rag.js`)
| fault | cause | now |
|---|---|---|
| arm jumps 176 degrees | a blow was free of every limit, its draw-back stood complete in the first picture | every bone has a top speed, measured from the last DRAWN picture, also in a blow; the added draw-back, turn and crouch are gone, the recorded blow owns the body |
| run leans 27, bounces 13 cm | lean, push, landing spring and start added on the recorded run | the recorded run alone, its mean lean limited |
| legs left behind in a punch | hips were pulled to the target, the feet stayed | feet first, hips within reach of them, a foot too far away steps |
| feet skate | three other files push the whole drawn body aside after the pose (up to a metre) | the feet know that shift and stay where they stand; a foot turns on its ball |
| leg flung out in a turn | nothing held a leg in the air | it has a reach and a top speed; it stands only where it has arrived |
| struck men fold to 80 degrees | a spring added 49 degrees of fold on top of the worked-out blow | spring cut and turned round; the lower foot comes down at once instead of hanging in the air |

## Not checked
Real phone, laptop size, heavy men, boss, sword man and dog; nobody saw it move, only strips. Time a picture was not measured; the elbow now tries 13 places for every arm and picture.
The recordings' own site answered 503 again: no new clip for turn, struck or shot.

## PICTURES
side-4-before.jpg | live version from the side: run, turn, punch, struck, shield man | lean 29, legs left behind in the punch, struck man doubles up
side-4.jpg | the same seconds now | row 4: head thrown back alone; row 5: five equal pictures
run-4.jpg | running away, phone | 1 to 4: arms hold one pose, landing knee hardly gives
turn-4.jpg | turning round, phone | 3: upright, legs together, his speed is gone at once
punch-4.jpg | third blow, phone | 5 to 8: both men overlap, contact not seen
struck-4.jpg | knife man struck by shots, phone | 5 to 8: knees inward, feet close together under a tilting trunk
shield-4.jpg | shield man's wind-up and ram, phone | 1 to 5 the same pose; shield far ahead of the shoulder

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design, i-have-adhd read |
| 2 | yes | "macaroni": side-4-before.jpg beside side-4.jpg, same seconds |
| 3 | yes | random 0 of 10, walking only 0 of 10 |
| 4 | yes | table of numbers, same robots and dice before and after |
| 5 | yes | causes taken out, no part hidden; the limit of speed works on the last drawn picture |
| 6 | no | by code, 402x874, iPhone name; bones 58 to 89 s and hunts 71 to 91 s are at or over the minute |
| 7 | yes | struck and shield man named twice: stopped, OPEN.md 1 and 2 with another way |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | does not apply | movement, no new surface |
| 10 | does not apply | no look changed |
| 11 | does not apply | no look changed |
| 12 | does not apply | no look changed |
| 13 | does not apply | no reference used |
| 14 | yes | five strips of eight from the side and from the game's camera, one fresh judge a round |
| 15 | does not apply | no new button |
