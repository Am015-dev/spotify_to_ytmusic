# ON FOOT 4: NOT PASSED. Judge: punch 5, man struck by a fist 5, shield man 4, turn 5. The new way is OFF; it runs with `?clip=1`

## His sentences
| He said | Now | Checked by |
|---|---|---|
| "The on foot is horrible they move like macaroni" | STILL THERE online (nothing changed there); with `?clip=1` better in the punch, not enough | judge, foot-bones |
| "walks like an idiot" | the run was not touched | - |
| "I can win without clicking anything" | gone: idle 0 of 20, random 0 of 20, who follows the light 20 of 20 | shield-read.cjs |

## Faults
1. **No movement reached 7.** Earlier marks (other judges, other strips): punch 5, man hit 5, shield man 5, turn 6.
2. **foot-bones is red, and with `?clip=1` redder than before** (table). Over-fast turns: Kai's legs and right arm in the blow. Slides: mostly Kai after a blow (box, stand).
3. **The turn was not worked on.** No usable recording of a turn out of a run was found in the database: 104_01 jumps in the recording, 61_* is a dance.
4. **No true pair exists there.** 22_12 / 23_12 (one man stumbles into the other) is a bump while walking. So blow and recoil are two recordings that start at the moment of touch.
5. The knock-out fall is the old one: he sits down backwards, and the judge saw it.
6. Round 2 (every struck man gets the recoil that leans back) was worse and is taken out: hunt-foot SEED 99 red (0.9 s of words about an unseen foe), over-fast turns 258 to 409. It was not shown to a judge.
7. `shield-read.cjs` says RED in the old build too: its robot "holder" wins 20 of 20. Not from this job, not touched.

## Judge's words (round 1, one fresh judge, no report)
- Punch 5: "both legs trail behind the hips ... yet glides on"; "Good: forward lean and long rear leg".
- Fist 5: "no head snap or recoil, only his stance shuffling"; knock-out "tips back like a reclining chair".
- Shield man 4: "guard and forward lean stay"; knock-out "a polite vertical squat".
- Turn 5: "spins like a post, without braking"; "The drive out is convincing".

## What is new (only with `?clip=1`)
- `qa/clip-data.py` makes `film/street-clip-data.js`: three whole blows, both feet carrying at the contact (13_18, 14_01), and three men going back in steps (17_10, 14_03). Same database and terms as street-blow-data.js: free for commercial use, credit line in the file. It is not CC0 or MIT.
- `clip`, `play`, `keep` in `film/street-rag.js`: one recording owns the whole body, in within .10 s, out within .12 s; carrying feet are locked to the street by the leg bones.
- The third blow is drawn when the rules strike (.167 s after the press; the drawing expected .25 s). An old cause of its bent elbow.
- `qa/foot-pair.py`: strips of 12 from the side, both men, out of the bones, one second. `foot-bones.js` takes `Q='&clip=1'`.
- Heavy men and the boss keep the old way.

## Numbers (same three robots and dice, 24 s, 16 ms a picture; pictures over the limit)
| | before = online | `?clip=1` |
|---|---|---|
| standing foot in the air or the ground | 4 | 4 |
| standing foot slides over 3 cm | 7 | 64 |
| hips turned about themselves | 4 | 9 |
| ankles turned about themselves | 0 | 1 |
| turns too far between two pictures | 92 | 205 |
With the clip the struck men's feet are measured too; before they were left out as "struck". Most of the 64 are Kai's all the same.
- Without the switch: all five recordings of foot-bones are byte for byte the old ones.
- hunt-foot SEED 99 and 7: GREEN, GREEN on the final code (clip off), and GREEN, GREEN with the clip on for everybody (the code just before the switch was added).
- shield-read 20 / 0 / 0 of 20: with the clip on, two small steps before the last; the last run ran out of time and gave no result.

## Not checked
Real phone, laptop size, time of a picture, sword man, dog, Kai struck by a fist. Nobody saw it move. With `?clip=1` in the address hunt-foot was not run again (only just before the switch was added).

## PICTURES
punch-before.jpg | punch, online now, side | 6.86 and 8.29: the baseline for comparison
punch-after.jpg | the same seconds with the clip | row 2, 8.54: both legs behind the hips; row 1: he hardly recoils
gunman.jpg | gunman struck by two blows, side | leans forward, no head snap
shield.jpg | shield man open, shot; last row knocked out | row 2: guard stays up; row 3: squats straight down
turn.jpg | three turns, side (not changed) | 2.20 to 2.30 upright, no braking
cam-punch.jpg | punch, game camera, phone | picture 5: the man stands almost as in picture 4
cam-turn.jpg | turn, game camera, phone | feet together on one spot

## Rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, game-look loaded, i-have-adhd read; the job names no fun-game-design |
| 2 | yes | punch and struck man first, shown from the side and the game camera |
| 3 | yes | shield-read, hunt-foot |
| 4 | yes | raw bones before and after, a build of the old version for comparison |
| 5 | yes | no check changed, no limit moved |
| 6 | no | by code at machine speed; hunt-foot takes 60 to 107 s, shield-read 93 s |
| 7 | yes | another way: whole recordings; two rounds, then stopped |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | does not apply | movement, no surface |
| 10 | does not apply | no look changed |
| 11 | does not apply | no look changed |
| 12 | does not apply | no look changed |
| 13 | does not apply | no reference used |
| 14 | yes | recorded movement, strips of 12, one fresh judge |
| 15 | does not apply | no new button |

## Another way, not tried
Recoil: the first .2 s of the recorded backward fall (90_18), then the recorded catching steps. Turn: brake with the recorded stop (127_20) and turn on the braking foot. Legs in the blow: let Kai arrive before the fist goes, the rules carry him up to .2 m a picture into it.
