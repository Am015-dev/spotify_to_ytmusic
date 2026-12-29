# Nightrun on foot, PART NR-FIGHTS-3: NOT PASSED (29 Dec 2026)
Two fresh judges, stills only (needed 7). Contact 4 then 3, fall 3 then 4, Kai rammed 2 and 2, what to do and when 4 then 5, foes seen 4 then 5. Source files only, nothing published, all only with `?shot=1`. Open: `../foot-shot/OPEN.md`, `OPEN-fights.md`.

## Faults that remain (worst first)
1. **The ram:** no picture shows the shield on Kai; he looks as if he ducks, and fires at once.
2. **Contact on the phone:** fist beside the face; the pistol in his hand makes a punch look like a shot.
3. **The fall** is still called "a limbo plank" by the second judge. One recording only, the same fall for everybody; blows from behind and one of four from the side fall the old way.
4. **When to guard** is told by the word only, not by the button or the man's pose.
5. **The gunman's line** on the landing is not seen in the judge's picture.

## My own mistake
From 07:14 to 07:40 the pushed source could stop the 3D street in the middle of a run (error in the new fall when a reeling man was knocked out a split second before his own clock). The street then went on in the old view with the old rules. play-judge found it (seeds 1 to 4 red), my three dice had not. Repaired; `qa/rag-grey.js check` now has that case and fails on the old code.

## Done
| asked | before | now |
|---|---|---|
| fall | tips over, legs give way at .2 to .3 s | muscles follow a recorded fall until the hips are at .5 m, knees buckle, then they let go; he slides (grip .62 -> .40) |
| punched man hidden behind Kai | 64 of about 600 pictures | 20 before the last changes, not counted again |
| struck men "dance" | wind-up shows through | weapon down, knees bent while they reel |
| gunman on the landing | pale before a bright door, no word | dark doorway, word each time he aims |
| "GUARD HIS BLOW" | stands 1.8 s | bar runs out at the blow |
| kiosk man, garage | orange on orange, both alike | green man; green light in the garage |
| dog's leap unseen | 1 of 8 (dice 4321) | 0 of 8, 0 of 10 (dice 900) |

The recording: Carnegie Mellon database, take 90_18, already used in the game; free for sale, but it is their own licence and not CC0 or MIT. Source and terms stand in `film/street-blow-data.js`.

## Numbers (final code)
Blow proof on the phone green, dice 77, 900, 4321 (the first minute is nearly the same fight in all three). fights, hunt-foot, shield-read green. play-judge phone seeds 1 to 4 green; seed 5 green on an earlier step. Balance: good robot 7 of 10, and 7 of 10 on the build from before this job with the same dice (so not harder); 15 of 20 on all dice, the last report had 18 of 20 on its own; random 0 of 5.
Not checked: laptop play-judge, real phone, sound, cost of a picture, less movement.

## PICTURES
proof/foot-shot/fights3-grey.jpg | knock-out by jaw and by turn, grey body, before and now under each other | 2 and 4: the weapon stays in the hand
proof/foot-shot/fights3-fall-phone.jpg | knock-out, phone, .10 s apart | 3: gap between fist and face; 4 to 6: back arched, arm up
proof/foot-shot/fights3-fall-laptop.jpg | knock-out, laptop | 1: "SHOOT HIM" while he punches; 5 to 8: he falls into the dark
proof/foot-shot/fights3-ram.jpg | Kai rammed, phone | 2 to 5: barrier before shield and Kai; 4: he fires while he reels
proof/distance/fights3-places.jpg | kiosk, shield man twice, landing | 3: shield man cut by the left edge; 4: no line on the road

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in their first part; fun-game-design not opened |
| 2 | no | the owner's words "move like spaghetti" were worked on first (the fall), but no picture of the owner is in the job to compare |
| 3 | no | "when" is unclear to both judges; random presses still beat the shield man alone (6 of 6) |
| 4 | yes | tables above; the crash was shown by taking exactly the repair out and in again |
| 5 | no | the recorded pelvis turn is a push from outside until .5 m; the struck man is still drawn beside his place |
| 6 | no | play-judge 82 s, hunt-foot 63 s are over the minute; phone 402x874 by code |
| 7 | yes | fall by recording and not by other numbers; the ram stopped after the second equal mark and is listed for another way |
| 8 | yes | NOT PASSED in the title, own mistake named |
| 9 | does not apply | movement and fights, no look made |
| 10 | does not apply | no look round |
| 11 | does not apply | no pass of the look changed |
| 12 | does not apply | no surface or thing made |
| 13 | does not apply | no reference picture used |
| 14 | no | strips of 8 judged: fall recorded but 4 of 10, ram posed by hand 2 of 10 |
| 15 | no | guard button lights with the word; sound not checked |
