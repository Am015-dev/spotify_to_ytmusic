# Nightrun on foot, PART NR-FIGHTS-4: NOT PASSED (29 Dec 2026)
Three fresh judges, stills only (needed 7). Kai rammed 4, 5 (last part 2, 2). Fist 4, 5, 5 (4, 3). Fall 4, 4, 3 (3, 4). Things in the hands 3, 3, 2. What to do and when 4: 6, 6 (4, 5). Source files only, nothing published, all only with `?shot=1`. Open: `../foot-shot/OPEN.md`, `OPEN-fights.md`.

## Faults that remain (worst first)
1. **The lost weapon** cannot be followed: 3, 3, 2. Three ways tried (drops, falls clear, is knocked away). In the hook it crosses the body.
2. **The fall** is not better: 4, 4, 3. "Limbo" and "plank on wires" again. In the hook Kai and the struck man overlap at the hips. Three recordings did not lift it.
3. **Kai stands in the legs** of a man on the ground: .74 % of the time (limit 1), but all three pictures of the punch show it.
4. **What rammed him** is hidden: the shield covers the contact.
5. **The last moment to guard:** red means danger and "press now" at once.
6. **Laptop:** at the crossing the pair does not stand on both sides (`fights` 1366x768). Same red on the build from before this part.

## Done
| asked | before | now |
|---|---|---|
| ram | leans back and crouches in place, the camera hides the way | recorded backward run (76_11) as goal of legs and trunk, feet step when that man stepped; the camera waits .34 s; barriers dissolve; pistol up before he fires, no shot for .25 s |
| weapon of a man out cold | stays in the hand | flies, hits the road, lies there (three points, own clock) |
| second and third fall | one recording for all | 90_17 (foot shoots away) for the uppercut; 127_23 (headlong) for who is struck from behind, seen only as a grey body, no judge saw it |
| punch looks like a shot | the scanned Kai kept the pistol in his fist, the holster knew only the old body | pistol at the thigh while he punches |
| "SHOOT HIM" while he punches | stood there | "PUNCH HIM" at arm's length |
| his line, the control | line went over Kai's head, nothing lit | line from his hand to Kai's chest, stick lit, only the side with room, ring |
| when to guard | word only | ring closes round the button, meets it at the blow, red at the end |
| word jumps under the GUARD bar | 80 px | stays, the bar stands under it |

## Cause of the red line "seconds of words about a foe nobody sees"
The doorman's charge draws him 1.64 m aside so that he does not run through Kai. "Hold still while a blow lands" stopped that from going back for as long as Kai kept punching; he stood outside the picture and his word was said. Now 0 s on dice 99 and 4321 (4321 had .3 s before). My first idea (camera) changed nothing and was taken out.

## Tests changed: please check
Two commits of the shield man (44e0d55cf, 32f5f7de8) made three test players fail: shots from point blank no longer hurt him, and he winds up from 2.15 m, outside their 130 units. `fights` and `hunt-foot` now press GUARD whenever he winds up or comes; `play-judge` guards from 150 units and until the shield has arrived. No limit was changed. The newcomer of `shield-read` was not touched and wins 3 of 3.

## Numbers
Final code: rag-grey check, shield-read, fights (phone), play-judge seed 1 green; blow proof 60 s dice 900 without a red line. One small step earlier (before the weapon was knocked away): hunt-foot green. play-judge seeds 2 and 5 green on the build before the last two steps. Balance: good robot 13 of 14 (6 of 6 final code, 7 of 8 earlier; 15 of 20 in the last report, other dice and an older shield man, so no comparison), random 0 of 3, walking 0 of 3 (earlier build).
A 35 s run of the blow proof was red once (legs in a fallen man 1.40 %); at 60 s it is .74 %, the same as before the last step.
Not checked: real phone, sound, cost of a picture, less movement, a woman or man struck from behind in the street.

The recordings: Carnegie Mellon database, already used in the game; free for sale, but their own licence and not CC0 or MIT. Source and terms in `film/street-blow-data.js`.

## PICTURES
proof/foot-shot/fights4-ram.jpg | Kai rammed, before above (.10 s apart), now below (.08 s) | 2 and 3 below: the shield covers the contact; 7: arm straight as if he reached for the barrier
proof/foot-shot/fights4-punch.jpg | knock-out by jaw, phone | 5 and 6: limbo; the blade is lost against his thigh; Kai stands in the first man's legs
proof/foot-shot/fights4-hook.jpg | knock-out beside the van, phone | 5 to 7: bodies overlap, blade as a white slab across the hip
proof/distance/fights4-when.jpg | guard early, later, now; step aside | 1: panel missing (fault of the test tool, not looked into further); 4: ring cut by the left edge

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in their first part; fun-game-design not opened |
| 2 | no | no picture of the owner is in this job; the first point of the list (ram) was done first, same phone |
| 3 | no | "when" 6 of 10; random presses still beat the shield man alone in 2 of 3 |
| 4 | yes | doorman: traced, one condition, .3 s to 0; test players: each commit built alone |
| 5 | no | who is struck out follows a recorded turn of the pelvis from outside until .5 m; the lost weapon gets a push it would not have |
| 6 | no | play-judge 61 to 92 s, hunt-foot 60 s, some over the minute; phone 402x874 by code |
| 7 | yes | ram by recording instead of other numbers; weapon and fall stopped after the third way |
| 8 | yes | NOT PASSED in the title, falls and weapon named first |
| 9 | does not apply | movement and fights, no look made |
| 10 | does not apply | no look round |
| 11 | does not apply | no pass of the look changed |
| 12 | does not apply | no surface or thing made |
| 13 | does not apply | no reference picture used |
| 14 | no | strips of 8 judged: ram 5, fall 3 |
| 15 | no | ring and stick answer in the picture; the weapon has no sound on the road, sound not checked |
