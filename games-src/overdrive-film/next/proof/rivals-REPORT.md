# RIVALS: how they drive, tracks and city (28 Dec). File `next/32-rivals.js`, `?rivals=0` = the game's own rivals. Nothing published
Pictures from above, before and after: `rivals-lines-nord.jpg`, `rivals-lines-city.jpg`. Tool: `node next/rivals-check.cjs <track|city> good,mid,random,idle <races> <seed> new,old` (build first).

**What they did before, measured:** all on one inner line; bodies stood in each other for 27 to 58 car-seconds a race (the game parts cars at 2.5 x 5.4 m, they are drawn 3.5 x 6.2 m); they braked for bends and swerved round cars, but never chose a side, never defended. In the city their distance to the player followed a script, at up to 277 km/h, and they jumped about 46 times a race at street corners.

Average per race. Tracks: 20 seeded races for each driver, version and track. City: 5 races on ONE course (not 20).

| | nord old / new | grand old / new | akro old / new | city old / new |
|---|---|---|---|---|
| rival passes rival (good driver at the wheel) | 12.6 / 21.7 | 27.7 / 30.3 | 25.5 / 33.3 | 23.2 / 9.0 |
| rival passes a good player | 0.7 / 0.3 | 0.9 / 1.8 | 2.0 / 1.5 | 10.2 / 5.2 |
| rival passes a middling player | 1.9 / 4.7 | 2.2 / 3.5 | 4.7 / 2.7 | 7.4 / 5.6 |
| contacts among rivals | 18.9 / 2.7 | 45.3 / 6.4 | 33.9 / 6.6 | 22.8 / 13.2 |
| contacts with the player | 5.7 / 0.8 | 7.9 / 1.2 | 7.2 / 2.0 | 8.8 / 8.4 |
| rivals in each other, car-seconds | 33 / 0 | 42 / 0 | 38 / 0 | 46 / 0 |
| rival in the player, car-seconds | 7.2 / 0 | 9.7 / 0 | 10.5 / 0 | 2.0 / 0.01 |
| finish, first to last rival | 8.8 / 14.8 s | 10.0 / 13.1 s | 9.4 / 16.3 s | 36 / 126 m |
| wins, good driver | 20 / 18 of 20 | 20 / 19 of 20 | 19 / 19 of 20 | 4 / 3 of 5 |
| wins, middling driver | 4 / 0 of 20 | 14 / 8 of 20 | 11 / 15 of 20 | 4 / 4 of 5 |
| wins, random steering | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Standing still: always last on the tracks (4 races each), not run in the city. Off the road: 0 with good, middling and idle drivers, with the random driver 16 steps of 1/120 s in 60 races. Same driver, 3 of those steps with two bodies touching.
Cost: 0.03 to 0.09 ms a picture for 7 rivals on a track; a whole city race step 0.11 to 0.18 ms (before 0.06 to 0.12). Once, while the start lamps are red, about 0.14 s to work out the lines. Processor only, on this machine; no real phone or laptop tried.

## The five lines
1. **Done:** a line worked out from the course, a braking point, slipstream, passing on the free side, room side by side, solid bodies, one defending move, dives, leaning back after a ram, sensible use of boost and pick-ups, late braking, running wide, spins. Three characters: *outside* drives about 9 m on the outer side of bends (nord, akro), *blocks* keeps the inside and shuts the door, *late* brakes latest, dives and makes most mistakes.
2. **Difficulty:** a good driver still wins (56 of 60, before 59), random steering never. A middling driver wins 23 of 60 (before 29); **on nord it got harder** (0 of 20, before 4). Knob: `RV.top` and `RV.grip` for tracks, `RV.city` for the city.
3. **Still stupid:** a good player who gets away sees few fights (0.3 to 1.8 passes a race). *Late* and *blocks* have nearly the same line and differ only in what they do near others; on grand the lines of all three mix. The field is still held together: up to +10 % and -15 % pace on tracks, changing 1.5 % a second; in the city much stronger once a rival is over 55 m ahead, down to a crawl of 20 km/h. About 2 to 5 small jumps a race remain in the city when two bodies are parted, and rivals pass each other less there than before.
4. **Not proven:** whether it FEELS alive: nobody has watched it, only numbers and lines. The test driver in the city gets stuck and is set back 13 to 24 times a race, so city win shares are rough. Boats, two players, bosses, season and other city courses were not run; elimination and one open course ran without an error.
5. **For the others:** `race-check.js` must now be run with `rivals=0`, rivals drive differently on purpose. It already reports a difference after the finish (row 118 on nord) WITHOUT this file, so another file causes that. 35-race-feel's own crumbs start at 2.62 m, bodies now touch at 3.55 m, so contact crumbs and rocking come from 32-rivals.
