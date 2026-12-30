# Crumb Robbery, "Learn to play", the five open points (30 Dec)
Owner, 30 Dec 12:20: "Crumb robbery has no journey and tutorial also include any expansion".

## Faults first
- Journey stops and the boxes page's Play (added by others while this job ran) still replace a saved game without asking. Their files are not mine; `keeps()` in `src/windows.js` is the question to call.
- "No journey", "include any expansion", "not the cab style": not this job, still open.
- Not published, not tried on a real phone. `laws.json` is not measured again.
- Judge (one, fresh, 8 pictures): "lesson visible" 8 of 8, "what do I do now" 8 of 8. Faults named are under PICTURES, not repaired (one round).
- Changed outside the listed files: `src/scene.js` (a read-out of where tags and car numbers are drawn, for the scene), `proof/tutorial/scenes.js` (`ONLY=` filter).
- Another worker repaired the covered car number while this job ran; their repair is kept, mine removed. The judge saw the pictures before that merge.

## The five points
| point | now | scene (red before, green after, 402x874, 375x553, 2048x1146) |
|---|---|---|
| 1 saved game | "Learn to play" and "New game" ask once: "Continue my game" or "Start new" | learn-save, learn-over, learn-ask (added after, checks Continue) |
| 2 mark and help | "Learning 2 of 4" beside the line; help after 8 s gives the reason and lights one card | learn-mark, learn-help |
| 3 first price, "or more", car number | one sentence beside the thing, once, at most one a turn | learn-price, learn-more, learn-car |
| 4 names and reason | "Ledger gets a useless card", "the Inspector is one car away"; gold ring on the lit card never fades out | learn-pop, learn-shove, learn-cat, learn-grab |
| 5 short phone | car number stands clear of the price tag (the other worker's repair); rivals' line is one row | learn-plate (red on both phones), learn-rivals |

Run: `node proof/tutorial/scenes.js`: 28 scenes x 3 sizes, 0 red. `node rules-test.js`: 85 of 85 (after the merge).

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd file read |
| 2 | yes | the five points of OPEN.md, before pictures looked at first |
| 3 | no | not measured again: laws.json is from 28 Dec |
| 4 | yes | car number: red with the old place; faint card: ring pulsed to nothing |
| 5 | yes | the rule of the lit card changed, nothing hidden from the player except the doubled rivals' sentence on screens up to 640 high |
| 6 | yes | scenes by code, phone with iPhone name and touch |
| 7 | yes | one judge round |
| 8 | yes | faults first |
| 9 | does not apply | no 3D change |
| 10 | does not apply | no 3D change |
| 11 | does not apply | no 3D change |
| 12 | does not apply | no new surface |
| 13 | does not apply | no look change |
| 14 | does not apply | no movement change |
| 15 | yes | both new buttons answer in scenes learn-ask, learn-save |

## PICTURES
- 1.jpg | saved game, "Learn to play" tapped | box does not say whether "Start new" is the lesson
- 2.jpg | help after 8 seconds | Grab's action is not said; "nobody" on Pop and Shove unexplained
- 3.jpg | a card tapped | "Lay it" not explained here
- 4.jpg | Pop lesson, short phone | price sentence covers the floor under car 3
- 5.jpg | Whistle lesson, laptop | price sentence over the wheels, competes with the Whistle line
- 6.jpg | first visit | "New game" wraps to two lines
- 7.jpg | my turn after the rivals | row of rival tiles unexplained, no card lit
- 8.jpg | stage 1 ends | does not say the stage is finished; corks prize sentence hard
