# FOOT-BODY 2: NOT PASSED. Third judge: YES for run 7, turn 6 and 6.5, shield man 7; NO for punch 4.5, struck by fist 4.5, struck by shot 5
1. **Punch NO.** The elbow of the third blow stays bent and the forearm kinks up. My last change (he stands higher in the third blow) did not help: judge 1 gave 6, judge 2 gave 5, judge 3 gave 4.5. Target is the top half of the head (`aim` in avenue-street.js, not one of my lines).
2. **Struck by a fist NO** (6, 5, 4.5). The two steps back are there now, but the trunk only goes from 10 to 12 degrees at the blow and the pistol arm stays level. The shot just before has already thrown him back, the fist adds too little.
3. **Struck by a shot NO in the last round** (7, 6, 5): first quarter second good, then he stands still in one pose while more shots hit him; the front knee does not give.
4. **`foot-bones` is still RED:** 7 lines, as in REPORT-4. Arms and shoulders: shoulders green, wrist over its limit in 3 pictures (87.7 degrees, limit 80; new), a hand turns 53 degrees in the picture of one contact. Feet: 28 slides over 3 cm. Hip turned too far in 4 pictures after a landing (61 degrees, limit 55; new).
5. **Seen by me, not repaired:** when Kai strikes out of a run (8.23 s) both feet stand ahead of his hips and he sits back. In one contact (8.30 s) the man stands too far off: Kai moves at most 28 cm now, so the fist can end short of him.

The three judges saw different versions and were three different judges; a mark that falls by one is partly the judge. The same movement 1 (run) got 7, 7, 7.

## The list of the job
| point | state |
|---|---|
| 1 struck: head, chest, hips together, running leg broken off, one wide step | built, seen by the judges ("chest stops first"); marked NO for what comes after it |
| 2 shield man: rear foot, hips back, dip, one line, stands in it | done, YES 7 three times. Left: the lower edge of the shield touches the front thigh |
| 3 turn: braking foot, low leg | YES in the last round. Left: braking knee nearly straight, arms sweep round like a turret |
| 4 push before the pose | done for `gap` and `px` (they act one picture later, before the pose). Not for `lx`: at the contact the body still comes at most 28 cm, the feet that carry stay |
| 5 third blow: shoulder, lateness | shoulder done (17 pictures to 0), lateness smaller (arm turn at the contact 60 to 53 degrees or less); the look is NO |
| 6 aiming run | done: mean lean 8 degrees, 95 % under 15 (before 19 and 25, same measure) |

## Numbers, same robots and dice, 24 s
| | REPORT-4 | now |
|---|---|---|
| bone turns over 25 degrees in one picture (16 ms), worst | 61, 60.1 | 64, 53.1 |
| the same at 50 ms, over 45 degrees, worst | 68, 70.4 | 61, 70.4 |
| standing foot slides over 3 cm, worst | 67, 37.6 cm | 28, 3.6 cm |
| standing foot in the air or the ground | 8, 5.3 cm | 0 |
| shoulders turned about themselves | 21 | 0 |
| other hand off the pistol | 1 | 0 |
| wrist bent too far | 0 | 3 |
| hips turned about themselves | 0 | 4 |
| time of one picture, code only, desktop, drawing off (mean, two runs) | 2.41, 2.45 ms | 2.42, 2.48 ms |
| `hunt-foot.cjs` SEED 99 and 7 | GREEN, GREEN | GREEN, GREEN |
| good robot arrives | 12 of 12 | 12 of 12 |
| random / walking only | 0 of 10 / 0 of 10 | 0 of 10 / 0 of 10 |

## Causes and what was changed
| fault | cause | now |
|---|---|---|
| struck man runs on | his muscles still wanted the running legs, his weight was pulled to where the rules carry him, only the neck was slack | the recorded shove is the goal for shots and fists; the whole man is stopped at one speed; the leg in the air goes behind him (`street-rag.js`) |
| hangs ahead of both feet after the step | nothing brought the weight back over them | weight comes back between the feet; shot again he jolts in his stance; a fist drives him a second recorded step |
| shield man frozen | four keys nearly the same, hips held down by a front leg set too far ahead | new keys, front foot nearer, dip in the last .2 s, front foot lands where he will stand (`ram.js`) |
| leg flung out in the turn | a leg in the air had no limit sideways, the hips turned slower than he went | limit sideways and in height, hips turn faster, weight waits for a foot, he sits deeper (`avenue-street-cast.js`) |
| feet jump at a contact | whole bodies moved after the pose | one picture later, before the pose; at the contact only knees and hips give |
| shoulder wrung in the blow | the fist stayed on a man who had already passed behind the shoulder | the fist lets go there |

## The judges' own words
- Judge 1 (run 7, turn NO 5, punch 6, fist 6, shot 7, ram 7): "the turn. In S3 the left leg swings out from the hip, and in S5-6 the body has no foot under it, so he spins without weight."
- Judge 2 (run 7, turn out of depth NO 5, turn right to left 6, punch NO 5, fist NO 5, shot 6, ram 7): "the struck man (4). After the first snap of the head he stands in a held pose on two planted feet, one hand floating up, instead of staggering."
- Judge 3 (run 7, turn out of depth 6, turn right to left 6.5, punch NO 4.5, fist NO 4.5, shot NO 5, ram 7): "The elbow stays bent and the forearm kinks up, so the third blow has no bone line from shoulder to fist."

What the judges were told: which movement it is, the seconds, and in the fist strip that he was shot a moment before. In round 3 the side view of the punch was turned 35 degrees, square to the blow, because the man stood in the depth; the judge was told. Rounds 2 and 3 had a second turn as a seventh strip.

## Not checked
Real phone, laptop size, time of a picture on a phone (only the code's time on this machine), heavy men, boss, sword man, dog. Nobody saw it move, only strips. Not put online: that is the coordinator's.

## PICTURES
side-5.jpg | six movements from the side: run, turn, punch (turned 35 degrees), fist, shot, shield man | row 3: elbow bent at the end; row 4: trunk hardly answers the fist; row 5: last four pictures the same
turnback-5.jpg | running right, turning round to the left, side | 3 and 4: braking knee nearly straight
run-5.jpg | running away, phone | right arm holds one pose, trunk and head one block
turn-5.jpg | turning round, phone | 3 and 4: upright, legs close together
punch-5.jpg | third blow, phone | 5 to 7: both men overlap; 8: arm stuck out, elbow square
fist-5.jpg | gunman struck by a fist, phone | 2 to 6: hardly moves from the spot, his arm stays out
shot-5.jpg | knife man shot while he runs, phone | 5 to 8: left arm held out stiffly
shield-5.jpg | shield man's wind-up and ram, phone | 1 to 6: a barrier covers his legs, the dip can hardly be seen

## Rules

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design, i-have-adhd read |
| 2 | yes | "macaroni": side-5.jpg beside side-4.jpg, same seconds for run, turn, punch |
| 3 | yes | random 0 of 10, walking only 0 of 10 |
| 4 | yes | table of numbers, same robots and dice; the fast hips were tried alone in three builds before one was taken |
| 5 | yes | goals and causes changed, nothing hidden; the 28 cm limit at a contact is named above |
| 6 | yes | by code, 402x874, iPhone name; bones 59 s, hunts 61 s each |
| 7 | yes | three rounds as the job says, then stopped; open points in OPEN.md with another way |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | does not apply | movement, no new surface |
| 10 | does not apply | no look changed |
| 11 | does not apply | no look changed |
| 12 | does not apply | no look changed |
| 13 | does not apply | no reference used |
| 14 | yes | strips of eight from the side and from the game's camera, one fresh judge a round |
| 15 | does not apply | no new button |
