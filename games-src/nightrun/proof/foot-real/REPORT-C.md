# Part C, set and cars, 29 Dec: NOT PASSED (three judged rounds, stopped by the rule against loops; only with ?shot=1)
1. **Faults first.** Mean of nine marks 4.7, 4.4, 4.1; "same maker as the taxi" 4, 4, 3; pass is 7, no row reached it (best: barrier 6, car once 6). Three different judges, so the fall is within their spread, but nothing shows a rise. Said by all three: orange over everything, vertical smears on the fronts, crate like a treasure chest, bags like foil, rain sparse and all alike, house glass blank.
2. **Made:** `film/street-cars-solid.js` (burnt car from plates over a dark body, barrier, warning lamp, street lamp, crate, rubbish, gravel, pipes, air box; each with a coarse twin), `film/street-cars-fire.js` (flames from a fluid worked out once at the start, 0.55 s here), smoke as a volume, sparks, all in `film/street-set.js`. Hooks in `avenue-street.js` and `street-real-glsl.js`. Sheets: set-1.jpg, set-3.jpg (left old, right new), set-fire-strip.jpg, set-passes.jpg. The taxi sheets stayed outside the repo.
3. **After the last judge, so judged by nobody:** square pixels on the car and the weave in the smoke repaired; part A's new light took most of the orange away. Next judge should look at that state first.
4. **Counted:** laptop 73 to 83 draw calls, 212 000 to 285 000 triangles (limits 90, 450 000). Phone 73 to 79 calls, 173 000 to 230 000: at 3.4 s about 5 000 OVER the 225 000. No graphics card: no speed known, the smoke costs up to 26 steps a point.
5. **Not done:** heat shimmer (needs the last pass, not mine), broken shutters, posters on the walls (part A's walls replaced mine), slumped tyres, buckled roof strong enough to be seen, dents in the barrier; rain and house glass not touched. Other way I propose: stop adding things, give the street four or five lamps of different colours and denser rain in their beams (all judges' largest difference), then real rooms behind the glass.

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | read film-look and game-look; karpathy-guidelines, ponytail, i-have-adhd and fun-game-design were not opened, the page came after the start |
| 2 | yes | burning car, flames, white cube, barrier, crate of start-0016.jpg first, same place: set-1.jpg |
| 3 | does not apply | no rule, text or aim changed; barrier and crate keep place and size |
| 4 | yes | same second before and after: set-3.jpg; triangles counted by shape before cutting |
| 5 | yes | square pixels: their cause removed (relief from cells smaller than a pixel block), nothing covered |
| 6 | no | phone pictures 390x763, not 402x874; robot run of the whole street not done |
| 7 | yes | fire named twice: noise given up for a worked out fluid; stopped after round 3 |
| 8 | yes | NOT PASSED, line 1 |
| 9 | yes | dark body, plates, gaps, marked edges, dressing: street-cars-solid.js wreck() |
| 10 | no | surfaces came before the light was finished, because part A worked at the same time |
| 11 | yes | table below, set-passes.jpg |
| 12 | no | flames, lamps, boxes gone; bags, house glass and near railing still too plain |
| 13 | yes | no surface taken from game pictures |
| 14 | no | fire seen in 8 pictures, set-fire-strip.jpg; crate and barrier do not move when hit, only the crate lights up in code, not seen in a picture |
| 15 | does not apply | no button or pick-up in this part |

Passes, each switched off alone (?pass=N) at 4.0 s before the last two repairs; mean change of 0 to 255 at car / fire / barrier / walls.

| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | 19 / 24 / 21 / 32 |
| 2 | seen | 22 / 4 / 29 / 10 |
| 3 | not seen | 2.7 / 0.4 / 3.3 / 1.1, too weak on the set |
| 4 | seen | 16 / 1 / 17 / 3 |
| 5 | seen | 18 / 8 / 4 / 11 |
| 6 | not seen | 0.6 / 0 / 3.8 / 0.2, only at the barrier |
| 7 | not seen | 0 everywhere, the set has no cloth |
| 8 | not seen | 1.3 / 0 / 2.6 / 0, weak |
| 9 | not seen | 0.2 / 0 / 0.4 / 0, left out by the job |
| 10 | not seen | 0.1 / 0 / 0 / 1.2, meant for people |
| 11 | seen | 0.3 / 1.2 / 0.1 / 4.5, at the walls only |
| 12 | seen | 11 / 18 / 9 / 12 |
