# Second job: the playable flight close to round-5.jpg, `?sky=avenue` (28 Dec, rounds 4 to 6)
**Result: a big step, the flight now looks like the still scene, but the goal of 7 in every row is NOT reached.** 7 on the laptop only for hero and depth; on the phone no row in the last round. This job published nothing. But the Nightrun release of 19:41 (freeze repair, another worker) was built from the branch and carries the code of round 5, off without `?sky=avenue`; round 6 is not in it.
See it: `round-6-pc.jpg` and `round-6-phone.jpg` (on top the taxi film and round-5.jpg, under them six moments of one flight). Build with `NR_OUT=<file> python3 parts/build.py`, open with `?sky=avenue`; `&film=0..3` pins the step.

## Marks (a new helper each time, shown beside round-5.jpg; laptop / phone; stills only, nobody has judged it moving)
| | round 4 | round 5 | round 6, first try | **round 6, repaired** |
|---|---|---|---|---|
| hero | 6 / 6 | 6 / 7 | 7 / 6 | **7 / 6** |
| light | 6 / 5 | 6 / 5 | 6 / 5 | **6 / 5** |
| depth | 7 / 6 | 7 / 6 | 7 / 6 | **7 / 6** |
| material | 5 / 4 | 5 / 5 | 6 / 5 | **6 / 5** |
| readable | 6 / 5 | 5 / 4 | 6 / 5 | **6 / 5** |

Round 6 was judged twice: a comment in the middle of a line had switched off three of its changes (warm rim, fainter rotor discs, no glare). The code now stops with a message when a text it wants to change is not found. The last judge would play it on the laptop, "on the phone not yet, because I lose the enemies in the traffic".

## What changed
1. **Ships and enemies are drawn inside the street**, by the hull shader of the still scene, before glow, rain and film curve: six strongest signs beside each ship, walls mirrored in wet paint, own shadow side, engine light, no outline. Before, they were laid over the finished picture. Wrecks, sparks and shots stay with the game.
2. Camera looks into the avenue like the still scene (laptop yaw 28, pitch -19; phone pitch -34). Blur a third of before and only along the flight. Signs and headlights glow again; only the lane of the fight and the place right behind each ship is calmer.
3. Rain in front in every step, spray on the hulls in steps 0 to 2, more haze in depth.
4. Enemy shots lie on top of the finished picture, pink is kept free (red signs and lamps lean to orange). My blue drops are light trails now (they were taken for pick-ups), crystals and capsules have a glow. Both only with the switch.
5. Ships and enemies 20 % larger in the PICTURE, bosses, gates and road units not. Hit boxes unchanged. So a shot may touch the edge of a wing without a hit, in the player's favour; an enemy looks up to a tenth of its length closer on each side than it is.

## Largest faults left
1. **Phone, dense fight:** helicopters over car roofs, crystals and capsules on top of them. Next: darker, softer traffic under the play area on the phone (`calm` in `AV.draw`), brighter rim.
2. **Laptop, signs in the band of the fight** are still louder than the ships: half the brightness there (`LANE`).
3. **Light on hulls too even**; the boss has no light or shadow on the road.
4. Not the background: spiked balls and round dots are two styles of enemy shot; the points multiplier and CHAIN BROKEN stand on signs; the GOLD bar cuts the picture.

## Checks
- Same run with and without the switch: 252 checks over 7,560 steps, start to boss. Phone identical. Laptop identical up to the last check, where the score differs by 4 between sessions; the old look alone gives both results too.
- A press is in the same picture: ship moved, one picture drawn, body stands at the new place (4 places, both sizes).
- Green, each run alone: `avenue-test`, `film-street-test`, `exit-test`, `film-test`. Three suites at once gave false reds here (no graphics card).
- `avenue-test` now waits for each picture, because the new brake against freezing draws only one at a time. What it asks for is unchanged.

## Cost, counted, not timed (no graphics card here): NO speed is claimed
| | laptop: draw calls / passes / thousand triangles | phone |
|---|---|---|
| start, step 0 | 27 / 18 / 273 | 25 / 16 / 298 |
| dense fight, step 0 | 44 / 18 / 290 | 41 / 16 / 374 |
| start, steps 1, 2, 3 (small test window) | 25 / 16 / 267, 23 / 14 / 262, 17 / 11 / 130 | phones start on step 2 |

Dearer than round 3 (18 draw calls, 14 passes, 114 thousand triangles). New: ships at full size with 4 samples at the edges (steps 0 to 2), a shadow map of 2048 x 2048, the long hull shader. Calculated picture memory at 1920x1080, step 0: about 180 MB. **Try it on the real laptop and phone before it becomes the normal look.** First to give up: samples at the edges (`aa`), then ship shadows (`sh`).

## Files
`film/avenue-game.js` (all of it), hooks in `film/actor.js`, `film/actor-fleet.js`, `film/actor-weapons.js`, `parts/render/film.js`; `film/still.js` builds no ships when only the avenue is wanted. Sheets: `qa/avenue-shots.js`, then `qa/avenue-beside.py`.

---
# First job: the avenue behind the real flight, `?sky=avenue` (28 Dec, 3 rounds)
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
