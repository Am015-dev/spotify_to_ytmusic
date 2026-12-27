# Speed fixes, 27 Dec (from REPORT.md)

Same script and conditions as REPORT.md (`measure.js load`, phone 402x724, processor 4x slower, 4G), two runs each, "a / b". "Before" is the same day's source built without the fix, so it differs from REPORT.md, which measured older live builds. Seconds. Nothing is published: `games/` is unchanged.

| # | Game | Title answers, before > after | Tap to first move, before > after | Longest block, before > after | Done |
|--|--|--|--|--|--|
| 1 | perch-and-plume | 20.5 / 12.3 > **1.1 / 1.7** | 4.8 / 5.2 > **1.7 / 2.0** | 9.5 / 5.9 > **0.5 / 0.6** | fixed |
| 2 | hollowbough | 4.3 / 4.2 | 5.8 / 5.9 | 2.0 / 1.9 | left |
| 3 | crown-city-smash | 7.4 / 7.1 | 4.6 / 2.1 | 2.1 / 2.1 | left |
| 4 | gloamwar | 4.9 / 5.0 | 6.7 / 7.0 | 3.8 / 3.6 | left |
| 5 | doorkick-dungeon | 3.5 / 3.3 | 6.4 / 2.9 | 0.9 / 0.8 | left |
| 6 | nebula-aces | 5.4 / 5.3 | 3.8 / 3.6 | 1.9 / 1.8 | left |
| 7 | stitchwise | 7.2 / 6.8 > 6.9 / 6.3 | 4.5 / 4.3 > **2.8 / 2.7** | 3.8 / 3.4 > 3.4 / 3.0 | fixed |
| 8 | thornbound | 3.0 / 3.3 | 4.2 / 5.2 | 1.0 / 1.1 | left |
| 9 | sunglaze | 1.7 / 1.8 | 1.2 / 1.0 | 0.3 / 0.3 | left |
| 10 | rampart-and-vine | 1.8 / 2.8 > 1.7 / 1.7 | 1.4 / 1.6 > 1.4 / 1.5 | freeze in play (`play`, 1 minute): 4.8 / 4.9 > **0.27 / 0.39** | fixed |

## What was done
- **Perch & Plume:** the closed "All cards" list was built before the title with about 700 card pictures (5 of the 6 s block, from a trace). It now starts empty; it was already rebuilt on every opening. The landscapes of `rowArtInit` are flattened after the title, one at a time (on their own they gained little).
- **Stitchwise:** the two result pictures are painted 6 and 9 s after a game starts, not while it starts.
- **Rampart & Vine:** follower sprites are drawn one per task with `toBlob`.

## Checked
- Old and new build with the same seeded `Math.random`, title and table, phone and laptop: 0 differing pixels, except 17 edge pixels of one toolbar button on Rampart at laptop size. Card list: 222 entries in both. All 24 follower sprites: identical pixels.
- `build-all.py --quick` for the three: every scenario passes except title / menu / board snapshots (9), whose baselines are not on this machine. Perch and Stitchwise rule tests pass, guard ok.
- The result pictures of Stitchwise were not compared; every cloth texture reseeds itself, so painting order cannot change them (read in the code).

## Left alone, and why (a fix had to gain 1 s)
- **Hollowbough:** switching the 700 ms lesson re-check off (test only) gained about 0.2 s. Moving the 206 pictures to files needs new files under `games/`, which a worker may not commit.
- **Crown City Smash:** the portraits REPORT.md names are not drawn under these conditions (`kot/three3d.js` skips them without a graphics chip), so there is nothing to measure. **Worth doing anyway:** on a real phone they are drawn and never shown, all 9 monsters have picture files (`monPic`); skipping them is a one-line change.
- **Basileia (gloamwar):** painting is already sliced. Switching the map's token spreading off altogether (test only, looks different) is the only thing that moved the numbers; caching it would save only repeat runs, which mostly come after the start.
- **Doorkick Dungeon:** longest block under 1 s. Fewer intro screens would change the game; pictures to files as for Hollowbough.
- **Nebula Aces:** its ship portraits are also skipped without a graphics chip; much of the measured cost is a shader warm-up that only runs without one.
- **Thornbound:** reading all map text positions before writing them (test) gained about 0.7 s. Dropped.
- **Sunglaze:** the 5.3 s of REPORT.md does not show on the current source.
- Runs differ by up to several seconds; single values are not firm.
