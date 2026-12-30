# Twin Thrones: old faults

"one step actions make the user annoyed" (22 Dec): **repaired**, was still there live, by scenes `tt-play-start` and `tt-stage-end` (red on the old code, green on the new at 390x763). Not deployed.

## Faults first
- Live: every Play game opened with "Got it" (nothing to choose). Removed; the wonders are touched at once. The aim stays on the title, the menu goal and the first game.
- Live: each stage change of the first game took two taps in a row ("Go on", then a card with only "Start"). Now one: the done card carries the next stage and reads "Start stage N".
- Kept: the one "Start" card when the first game begins (the rules of stage 1).
- Kept: 3D look, content, rules. In-game one-choice decisions, engine, 60 random games: 53 of 2084 (2.5 %; limit 25 %).
- Not passed at 375x553, old and new alike (not his sentence): names cut on pyramid cards (also tt-board, tt-select, tt-hud, menu, tt-boxes, tt-result red live), cost row cut on the wonder draft. So the two new scenes are red on phone-s for these clips only.
- Own tests red before and after with the same counts: face (25), overlap (6), hud and token-board (crash). first and choice exceed their time limits (54.9 s, 92.7 s; engine untouched).
- Not run: scripts/measure-laws.js (table and turn unchanged). Shared files: nothing needed.
- The edit worker could not start a session, so the edits were made directly.

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills | no | fun-game-design, karpathy-guidelines, ponytail, i-have-adhd were listed by the brief but not loaded |
| 2 owner's words first | yes | his sentence; live-play-phone.jpg, new-play-phone.jpg |
| 3 four laws | yes | 2.5 % forced decisions; next step named in the line (new-stageend-phone.jpg) |
| 4 measure, change, measure | yes | two scenes red on old, green on new |
| 5 no tricks | yes | the two stops are removed, nothing auto-played |
| 6 machine speed tests | yes | scenarios.spec, turbo-free scenes about 26 s for all |
| 7 loop rule | does not apply | one round |
| 8 faults first | yes | this report |
| 9 3D method | does not apply | no 3D change |
| 10 3D order | does not apply | no 3D change |
| 11 twelve passes | does not apply | no look job |
| 12 no flat things | does not apply | no look job |
| 13 references | does not apply | no look job |
| 14 weight of movement | does not apply | no movement change |
| 15 buttons answer | yes | tap checks in both scenes change the state |

## PICTURES
- live-play-phone.jpg | live, after Play | "Got it" blocks the wonders
- live-stageend-phone.jpg | live, stage 1 done | "Go on" leads to a second card
- live-next-phone.jpg | live, after "Go on" | a card with only "Start"
- new-play-phone.jpg | new, after Play, rival picks first | no window; the lifted card overlaps the one above (rival's pick animation)
- new-stageend-phone.jpg | new, stage 1 done | one button on; card is tall and covers the war track while open
- new-next-phone.jpg | new, after "Start stage 2" | table and my turn at once; nothing wrong for this sentence
- new-play-pc.jpg | new, 2048x1146 | no window; same lifted-card overlap
