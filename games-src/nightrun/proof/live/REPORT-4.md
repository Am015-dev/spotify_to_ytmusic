# Nightrun live, PART NR-LIVE-4: START solved in the test, LOOK NOT PASSED (3 of 10, three fresh judges)
Source files only, nothing built into games/.

1. **Faults that stay.** All three judges saw the home made one at once. Worst: my ship is a noisy purple crust that looks pasted on; near cars smeared toy blocks; pavements without kerb or people; bridges flat bars; signs light nothing. The 5 and 6 of REPORT-3 were too high: those judges had no real game beside it, these had.
2. **No real phone measured.** All seconds come from a computer that draws in software, with 20 Mbit/s, 40 ms and the processor slowed 4 times. Only the difference between two skies counts. How long a phone builds the live street behind the flight is unknown (here 70 s, because each picture takes about half a second).
3. **The first part of the first flight shows the old street.** Then a bank of rain covers the street for about a second and a half (half a second to close, about one to open), in a pause of the fight or 12 s later at the latest. Foes, shots and my ship stay visible in it.
4. The branch for "no pause within 12 s" was not run by a test. The change on a laptop was not looked at.
5. Foes were harder to see after my lighter walls (old street better 2, 2 of 4); repaired by calmer walls from 28 m on. One judge only saw the repair.

## Start and cost (`qa/live-start.js`, empty cache, tap at once)
| | title | 3D street stands | my first shot | loaded by then |
|---|---|---|---|---|
| `?sky=live` before | 4.8 s, 7.8 MB, 28 files | 19.0 s | 29.8 s | 23.5 MB, 250 files; street data 12.6 MB |
| `?sky=live` now (on the merged code) | 5.7 s, 9.4 MB, 40 files | 13.3 s | 16.6 s | 19.4 MB, 174 files; street data 4.7 MB |
| `?sky=avenue` (same run as the line above) | 4.8 s, 8.5 MB, 30 files | 13.2 s | 16.2 s | 19.6 MB, 176 files; street data 4.7 MB |
One run each. The first line is from the code before the merge; there the old street took 15.3 s.

How: the flight begins in the light street. `live/worker.js` works out shapes and air beside the game; the card is filled in slices of about 4 ms; phones get surfaces of half size (`live/s/`, 5.1 -> 1.3 MB). At the title the live street is built too, then it stands from the first second.
Back to the light street by itself: graphics lost, a file missing, a drawing error, or under 25 pictures a second for 5 s. Remembered for three days; Settings > Look > New tries again at once.

## Checks
| check | code | result |
|---|---|---|
| live-test phone, laptop: draws, four steps, 113 calls and 284,000 triangles at most, same flight and score as in the old street | final | 0 failed |
| live-switch change, lost, broken | final | 0 failed |
| live-switch weak (given up after 5.1 s) | before the last look changes | 0 failed |
live-test compared flights that depended on how long the title had run; `QUIET` in lib.js stops the title's own loop, then old and new are equal to the last dice roll.

| judge | live street better | foes easier: live / equal / old | mark |
|---|---|---|---|
| 1 (before the calmer walls) | 4 of 4 | 0 / 1 / 3 | 3 |
| 2 (same pictures) | 4 of 4 | 0 / 2 / 2 | 3 |
| 3 (final code) | 4 of 4 | 2 / 1 / 1 | 3 |

**For the coordinator:** the build copies `live/s/` and `live/worker.js` beside the page; both must go online with it, else the light street stays. Open the page once on a phone with `&fps=1`.

## PICTURES
- round-4-pairs.jpg | 10, 14, 18, 28 s, live street top, bottom, top, bottom | ship noisy everywhere; near cars smeared at 14 s below; bridge a bar at 10 s; words over the cargo run into each other at 18 s (not this job)
- round-4-change-wreck.jpg | rain bank with ship and foes, the live street coming out of it, a wreck at .6 s | the rain is one flat blue; wreck still blotchy, a pick-up lies over it

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy, ponytail, i-have-adhd read; fun-game-design not loaded, no rule of play changed |
| 2 | yes | start first, then the list; same seconds in both skies, 402x874 |
| 3 | yes | live-switch.js: no failure stops the flight; same flight in live-test.js |
| 4 | no | start measured before and after; the look changes were not switched one by one |
| 5 | yes | no foe, shot or rule touched; a wreck stays longer in the picture only |
| 6 | no | by code, 402x874, iPhone name; several runs took 60 to 100 s, over the minute |
| 7 | yes | edge light on the ship made it worse and was taken out; next way named in OPEN 22 |
| 8 | yes | not passed, faults first |
| 9 | no | 18-code-only.md and the example not opened |
| 10 | no | games on sale stood beside ours for the judges only, not every round |
| 11 | no | passes not switched one by one |
| 12 | no | bridges, pavements and cars still plain |
| 13 | yes | references only looked at, kept outside the repo |
| 14 | no | stills only, no strip of movement judged |
| 15 | does not apply | no button or pick-up changed |

Twelve passes: not looked at one by one, so none is claimed as seen. No new scan; `live/s/` are smaller copies, sources in `live/data/SOURCES.md` and `film/scan-ground/SOURCES.md`.
