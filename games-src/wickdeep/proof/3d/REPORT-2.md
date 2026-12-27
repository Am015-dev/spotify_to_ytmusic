# Wickdeep in 3D: repairs after the critic

Pictures: new 3D, old 3D, flat look, at the same moment (r2-phone-crowd, r2-phone-start-coin, r2-laptop-move), film r2-phone.mp4.

| Critic's point | Now |
|---|---|
| 1. Phone: figures small, dark, in front of each other | Fixed. The phone board is a quarter closer, the figures a tenth larger on top, brighter, with a thicker rim, seen a little more from above. Who stands in front of another steps aside (0.2 of a hex), number included: four in a column show four faces (r2-phone-crowd) |
| 2. Undo covers the red stripes sentence | Fixed. It stands in two lines between Undo and +; it waits while a hero speaks |
| 3. One coin looks like three | Fixed. One coin is one coin, two are two, five and more are a heap; the number stays |
| 4. The Causeway without snow and mountains | Fixed. Snow ground, white peaks, barrels and trestles as solid things, never in front of the floor. Seven other places also got their own things around them (hay, crates, anvils, pews, spools, shelves, stalls) |
| Page error: circle with a negative radius | Cause: after a slow picture the clock of the hit sparks runs back. The 3D file now never lets that radius go below 0. I did not see the error myself, so the cause is read from the code |
| Same in both: foes at the lower edge under Hint and Undo | Not repaired: it needs the shared board layout. Rarer in 3D, more room is kept free below |
| 3D missing: road map, town | Not done: both are reading and choosing pages, and new places, not repairs |

My own scores as a stranger, not independent (3D before by the critic, after by me): readable 6 > 8, beautiful 7 > 8, feels like a game 8 > 8, next step 8 > 8, fits the style 6 > 8. I would now pick 3D on both sizes.
Most seen: 33 draw calls, 31k triangles. Lazy file 0.76 MB. No hook line changed: the normal page differs only in the version tag of the lazy file.
Tests: Laptop 2048x1085: The Causeway to its end (lost in round 8), 160 real taps, no page error, nothing untappable. Phone 402x724: The Causeway won in round 6 with 134 real taps, no page error, nothing untappable. Same seeded game with and without 3D, no 3D file asked for without it. dungeon3d.test.js and guard.py ok.
Not good yet: the closer phone board shows about one row less of a long map. Software drawing, no real phone: nothing said about speed.
