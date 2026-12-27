# Kaiten Kitchen: 3D is the normal look, phone and laptop (27 Dec)
- Switch: `DEFAULT_3D = true` in `game/src/look3d.js`, through `shell/gx-look3d.js`. The live page gets it with the next deploy.
- Repaired: belt joints are fine and straight, no cables behind the dishes. On the phone every message lies on the line between counters and belt, on nobody's counter.
- Repaired: the page slept badly (Pixi's own clock 60 times a second, our loop 9 times). Now 0 frames; about 9 small timer ticks a second stay (help, music, online, speed meter), none draws.
- At rest, 10 seconds: 0 draws, phone and laptop. With High graphics and a steaming bun: steam for 20 seconds after a touch, then 0. Waiting for "Tap to go on": 0. The flat look now rests after 20 seconds too, its belt stands still then.
- Ways out: `look3d-ways.js kaiten-kitchen` 11 of 11.
- Whole game by taps: phone and laptop, 3D and flat, same log in all four (895072cb); laptop 3D with the time limit raised in a copy. `px-test.js` 0 problems, `first-ui-test.js` pass, scenarios 26 of 26 flat and 26 of 26 in 3D.
- Not done: three or more roll plates in one group were not looked at. Not tested: a real phone or graphics chip.

Pictures: `finish-phone.jpg` (before left), `finish-laptop.jpg` (before above).
