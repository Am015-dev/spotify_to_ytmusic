# Gloamwar: the two old faults (30 Dec)
- "super confusing, everything is placed like a mess" (22 Dec): **repaired** (small rest of it). Table itself is in order: 0 name labels on a strength number (DOM boxes, phone and laptop, turn 1), turn 1 = one line, one button. Found and repaired: points discs on the start card's small map cut by the picture edge or lying on each other. Check: `tools/aim-test.js` (red live, green now).
- "stiff and boring, not like a strategy game" (22 Dec): **gone by the numbers, the feeling only he can judge.** Seen: odds before the blow ("4 against 3, wins 94 in 100"), dice thrown on the table with losses said, the rival's dice open, a goal of his named on turn 1. From laws.json, not measured again (engine untouched): random play wins 0 of 40, always the hint 47.5 %, touches without a choice 4 %. NOT measured: two plans within 15 points.
- 30 Dec ("not readable", all games): **repaired**. Past phase steps were 2.7 to 3.0:1, nation track numbers 3.8:1, the headline 4.4:1; all now at least 4.5:1. Check: `tools/aim-test.js`.

## Still open (not his two sentences)
- Night Court's turn says only "Night Court is acting"; no plan of his is put into words on that screen.
- `gw-did` fails on phone-s (375x553), the same on the live page: the note where the rival acted is not visible.
- `challenge-test.js` not finished (stopped at 100 s); the engine was not touched. Every other `*-test.js` passed. Scenes phone + phone-s: 53 pass, 1 fail (`gw-did`).
- On this machine (software drawing) land and card pictures appear 13 to 23 s after a fresh load; until then plain blue. His device not measured.
- Laptop 3D not seen (no graphics card here). Eye law not measured again (table and turn unchanged).
- Shared files (`shell/`): nothing needed.

## The 15 rules
| rule | yes/no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd for the report |
| 2 | yes | his two sentences first, top of this file |
| 3 | no | four laws not measured again: no table or turn change; laws.json numbers quoted above |
| 4 | yes | aim-test.js red on live, green after |
| 5 | yes | discs moved apart by a spacing rule, map given a margin; nothing hidden |
| 6 | yes | code checks and built scenes; phone 402x874 with touch and iPhone name for the pictures; no game played through |
| 7 | does not apply | one round |
| 8 | yes | faults first |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | no movement work |
| 15 | does not apply | no new button or pick-up |

## PICTURES
- `1-start-card-after.jpg` | start card, phone, after | nothing: all discs whole and apart
- `2-start-card-live.jpg` | start card, phone, live | discs cut at top and bottom edge
- `3-who-sets-out.jpg` | first choice, phone | last hero row under the button until scrolled
- `4-turn-1.jpg` | turn 1, phone | past step "Cards" hardly readable
- `5-attack-odds.jpg` | army lifted, phone | odds pill lies over the top of a castle
- `6-battle.jpg` | battle, laptop | "Go on" far below the dice
- `7-rival-turn.jpg` | rival's turn, phone, pictures not yet drawn | land plain blue, bottom of the screen empty
- `8-a-plan.jpg` | hint asked, laptop | a die is lifted for me
