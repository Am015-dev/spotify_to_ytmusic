# Dome Sweet Dome, "real" look, 29 Dec 2026, 00:29 to 01:22 UTC. NOT PASSED
1. **Not passed: "same maker" 5 of 10 (needed 7).** Four fresh judges, unnamed pictures, a new one each round: 4, 4, 5, 5. "I see at once what to do" 7, 7, 7, 8 (passed). Houses told apart 6, 6, 7, 6. The last small repairs (no number twice in the glass, softer window light, light pools) came after the last mark.
2. **Worst, named by all four:** a still, clean toy scene with flat buttons laid on it; the air does too little to the light. The houses are signs (guitar, flag, arrows), not houses with doors: that comes from the models in `src/toys45.js`, which I did not change. Blue house numbers are not understood. Rivals' globes are too small to read.
3. **Not seen when switched off: 5 dark corners, 6 soft shadow, 7 light through thin things**; weak: 8 and 10. The window light on the glass still touches the house at the back left from five houses on. From seven houses on they overlap, as before. The material test in grey was not given to a stranger.
4. **What is there:** no Blender any more. `film/trace/` is our own path tracer (C++, no library), all pictures of the table are new: thick glass with bent edge, scratches and a water line, turned wooden foot with brass, a lantern as the seen warm lamp, brick, plaster, cloth, enamel, moss, porcelain, settled snow, lit windows; people smaller, worn, in front; a rival's house falls, lands, throws snow, the globe rocks. Test page: the new look is on, `?look=shelf` shows the one before.
5. **Counted:** 87 pictures laid on each other per frame (85 before, +2 %), no triangles, 0 drawn at rest after a few seconds; things beside the board as before (turn 7, plans 9, a plan 5). The new look loads 2.3 MB on the phone (before 1.1); the canvas has up to 1.7 times the points on a phone (2.6 instead of 2 a point). Speed on a real phone NOT measured. Rules 181 of 181; five whole games by real taps at 402x874, 1366x768, 402x670 without a fault, two of them on the last layout code. One overlap of two job buttons by 3 px was there before.

Pictures: `00-before.jpg`, `01-round-1.jpg` (before left, after right), `02-before-after.jpg` (before left, round 4 right), `03-moves.jpg` (I build, a rival builds, people leave, the globe is shaken), `checks.jpg` (each pass left out alone; grey; 320x180 piece). Again: `film/trace/all.sh`, `film/trace/pack.py`, `film/trace/passes.sh`, `proof/real/shot.js`, `strip.js`, `sheet.py`.

| Round | One difference worked on | Same maker | What to do | Houses apart |
|---|---|---|---|---|
| 1 | own tracer: materials, foot, glass | 4 | 7 | 6 |
| 2 | light from one side, beam, ground against the glass | 4 | 7 | 6 |
| 3 | another way: size and place (houses larger, people smaller and in front), bent glass edge, lit cards | 5 | 7 | 7 |
| 4 | people worn and dusty, cloth flag, smoke round the lantern, dusk | 5 | 8 | 6 |

| (a) to (e) | Result |
|---|---|
| a every pass seen | no: 5, 6, 7 |
| b materials named in grey | not tested with a stranger; in colour they named glass, wood, brass, tin, cloth, ceramic, paper |
| c two sizes of detail in 320x180 | yes, `checks.jpg` last picture |
| d judge 7 and 7 | no: 5 and 8 |
| e nothing covered, text, touch areas | text and touch areas yes, count as before; the window light touches one house, see 3 |

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design NOT read (no rule or play changed) |
| 2 | yes | the named faults (houses, glass, foot) first; same turn, same phone: 02-before-after.jpg |
| 3 | yes | rules and laws.json untouched, things beside the board as before; the four laws not measured again |
| 4 | yes | 00-before.jpg pushed first; same game with shot.js each time; each pass switched alone in checks.jpg |
| 5 | yes | black ground, double numbers, orange box repaired at the cause (trace.cpp, stage.js), not hidden |
| 6 | yes | play-test 10 to 15 s, moments 20 s, 402x874 @3 touch with the iPhone's name; the stage code was played again after its last change |
| 7 | yes | rounds 1 and 2 both 4: round 3 changed size and place instead of numbers |
| 8 | yes | this page: NOT PASSED stands in the title, faults are points 1 to 3 |
| 9 | yes | tools, builders, material at every point, light, picture maker: film/trace/core.h, trace.cpp; the examples only read, outside the repo |
| 10 | no | surfaces came in round 1, size and place only in round 3: the wrong order, it cost a round |
| 11 | no | all twelve switched one by one (checks.jpg), three of them not seen |
| 12 | no | no flat colour, lantern has a housing, wear and seams; but judges still call the buttons flat and the paint too even |
| 13 | yes | only the two examples used, for measuring and judging; no names or pictures of them added |
| 14 | yes | 03-moves.jpg, 4 strips of 8; people have no recorded movement, they are standing wooden figures |
| 15 | does not apply | no button, sound or pick-up changed; not measured again |

## The twelve passes
| pass | seen / not seen | where (mean difference to the full picture; two runs of the same scene differ by about 7.6 already) |
|---|---|---|
| 1 | seen | warm lamp side against cold shade, 23.3 |
| 2 | seen | snow on roofs, wear, trodden ground, 22.3 |
| 3 | seen | grain of the ground, plaster, 8.6, small |
| 4 | seen | brass ring turns into painted plaster, 13.9 |
| 5 | not seen | 7.7, no more than chance |
| 6 | not seen | 7.6, no more than chance |
| 7 | not seen | 7.7, the flag hardly changes |
| 8 | seen | bent edge and reflections in the glass, 10.3, weak |
| 9 | seen | water line and the lamp's light through the ball, 10.4 |
| 10 | seen | cold edge on robot and roofs, 9.2, weak |
| 11 | seen | beam, dusk, back row further away, 23.2 |
| 12 | seen | windows go dark, 8.8, only at the windows |
