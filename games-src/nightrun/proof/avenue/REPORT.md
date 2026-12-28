# The avenue behind the real flight, `?sky=avenue` (28 Dec, 3 rounds)
**Result: works and reads better than the old look, but the goal of 7 in every row is NOT reached.** Pick-ups (6 / 6) and "one picture" (4 laptop / 5 phone) are below. Not published, nothing built into `games/`.
See it: build with `NR_OUT=<file> python3 parts/build.py`, open with `?sky=avenue`; `&film=0..3` pins the step. Sheets, old left and new right: `round-1..3-pc.jpg`, `-phone.jpg`; `-squint.jpg` = the dense fight small, grey, blurred.

## Marks (a new helper each round; laptop / phone)
| | round 1 | round 2 | round 3 | old look, judged in round 3 |
|---|---|---|---|---|
| my ship | 7 / 8 | 8 / 9 | **8 / 9** | 7 / 8 |
| enemies | 6 / 6 | 7 / 6 | **7 / 8** | 6 / 6 |
| enemy shots | 7 / 6 | 7 / 6 | **8 / 8** | 7 / 7 |
| pick-ups | 5 / 5 | 5 / 5 | **6 / 6** | 5 / 5 |
| background stays behind | 5 / 6 | 4 / 6 | **7 / 7** | 4 / 5 |
| one picture, sense of flying | 5 / 5 | 4 / 5 | **4 / 5** | 6 / 7 |
| want to play on | not asked | 5 / 6 | **5 / 6** | 6 / 6 |

The round 3 helper would play the new one on the phone and, narrowly, the old one on the laptop. Rounds 2 and 3 showed old and new as sets A and B, order swapped, without saying which is which. They judged stills: nobody has seen it move.

## What each round changed
1. Background dark, reds leaned to orange (pink stays with enemy shots), sign light on the hulls.
2. The street goes dark behind everything in play; shots and engines light the haze; no flying cars (taken for enemies); teal signs blue (teal is the crystals).
3. Laptop looks ACROSS the avenue (before, the street ran away to the upper right while the ship flies to the right). Near side open, far houses low, towers behind. Fewer cars, cooler, less blur.

## Largest faults left
1. The blur reads as "out of focus": keep house edges crisp, let darkness alone do the work. This is the first thing to try (`soft` and `amt` in `AV.draw`).
2. Laptop: camera still a little high and turned (yaw 64, pitch -13) for ships seen from the side; try yaw 80, pitch -6.
3. Not from the background, both looks have them: my blue drops are taken for pick-ups or enemy fire, pick-ups are small, the GOLD banner lies over the play. I did not touch these (shots and rules stay).

## Checks
- Same run: ship, hull, enemies, shots, pick-ups, score compared every 30 steps for 7,560 steps (start to boss), phone and laptop: identical with and without the switch. The score in the boss picture can differ by 4 points between sessions; the old look does that too.
- `qa/avenue-test.js` green: switch off = nothing of it runs; on = one WebGL2 context; phone starts on step 2 of 0..3; steps down only when no enemy or shot is there; own memory (`mnr_film_ave`), so the normal look is not affected. `qa/film-test.js` (without the switch) green, both halves.
- Counted, not timed (no graphics card here). The picture loop stays the game's own.

| step | laptop: draw calls / passes / thousand triangles |
|---|---|
| 0 | 18 / 14 / 114 |
| 1 | 16 / 12 / 110 |
| 2 (phones start here) | 13 / 9 / 107; phone 15 / 9 / 223 |
| 3 | 11 / 9 / 53 |

The old city in the same flight: 102 to 112 draw calls on the laptop and 65 to 77 thousand triangles, 157 to 168 and 136 to 171 on the phone (at step 0).

## Good to know
- Files: `film/avenue-game.js`, two hooks in `parts/render/film.js`, one line in `parts/build.py`; the page grows by about 73 KB. The scene's own files are unchanged; two wishes to its worker stand in `proof/still/progress.md`.
- The scene still builds its three ships and shadow map at the start for nothing (wish 1).
- On foot with the switch on, the 3D street should fall back to its classic look, because it borrows textures from the old city (read in the code, not tried).
- All districts show the same avenue. Too slow even on step 3 = classic look, not the old city.
- Skill `i-have-adhd` was not loaded: only the owner can start it.
