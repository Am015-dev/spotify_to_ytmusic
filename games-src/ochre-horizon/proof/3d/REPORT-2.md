# Ochre Horizon in 3D: repairs after the critic (CRITIC.md)

Same seed and same moments before and after, phone 402x724 (touch) and laptop 2048x1085 (mouse), software renderer; no real phone. Pictures: `after-*.jpg` (today, 3D before, 3D now), film `after-film-phone.mp4` (played ahead by the computer between the choices).

| Critic's point | Now |
|---|---|
| 1 Spaces I may choose | Fixed: filled pale cyan with a bright edge as today, a little stronger, because the ground is stronger too |
| 2 Fire mountains | Fixed: today's orange cone stands on each one again, half as large again, and the slopes are brown instead of black |
| 3 Towns | Fixed: fewer, larger, brighter towers under a glass dome with white arches, the sign today's drawing uses |
| 4 Woods run into one | Fixed: every tile has its hexagon edge again (dark round woods, towns and works, light round seas), the trees keep inside it and are lighter, so greenery beside a city can be counted |
| 5 Half-grown sea under the signs | Fixed: on the space I touch the signs step down to the lower edge and get smaller, for every kind of tile |
| 3D missing: result window | The finished planet stands in it, with all cubes and signs; on the phone small enough that the totals stay in view |
| 3D missing: journey map | Not done: a drawn page of its own, not a small change |
| Special tiles are flat pictures on a plate | Not changed: they are the game's own pictures and are recognised by them |

Judged like a stranger (maker's own eyes, not an independent review): readable 8, beautiful 8, feels like a game 8, clear next step 8, fits the style 8.
Drawing: 11 draw calls, 87,000 triangles at most in the games measured.
Changed: `src/planet3d.js`, `src/tiles3d.js`; one hook in `src/play.js` `theEnd` (`OH3.picture()`); `e2e.js` can now be run with `LOOK='&look=3d'` and `CHROME=<path>`.
Tests, all passed: whole games by taps in 3D, phone 241 and laptop 290 taps, no page error, no covered or too small tap; new `look3d-test.js`: same seeded game with and without 3D (111 to 116), no 3D file without `?look=3d`, lost context. The tap games ran before one last change (the size of the picture in the result window). Today's look: 14 pictures (7 moments, both sizes) pixel-identical. `guard.py` ok.
Not good yet: the point sign still covers part of a neighbouring town while I choose; never run on a real phone; other maps and 3 to 5 players were not looked at.
