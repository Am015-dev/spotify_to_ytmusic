# Ochre Horizon: 3D is the normal look

- The switch: `DEFAULT_3D` in `ochre-horizon/game/src/look3d.js`. It is ON. `false` makes 3D a trial behind `?look=3d` again.
- The decision and all ways out stand once in `shell/gx-look3d.js`. Flat here means: the drawn planet.
- After the title the page fetches `models/planet3d.js`. The live page gets this only with the next deploy.
- Repaired: when the 3D file came (or 3D gave up) while the journey was open, the title page came back over it. Now the title is only drawn again if it is what I am looking at.

## Ways out, each one proved: `node scripts/look3d-ways.js ochre-horizon`

| Case | Result |
|---|---|
| no parameter, a machine with a graphics chip | 3D comes |
| `?look=flat` | flat, the 3D file is not asked for |
| no graphics chip (the gate's browser), no WebGL | flat, the 3D file is not asked for |
| file missing, file later than 6 seconds | flat, and it stays flat when the late file arrives |
| context lost in the middle of a game | flat, the same game, the next move works |
| pictures slower than about 80 ms for some seconds in a game | flat once nothing moves, the same game, remembered for a week |
| `?look=3d` | 3D even on a slow machine, nothing is remembered |
| a game or the journey opened before the file is there | goes on, in 3D |

## Also tested
- Scenarios in the gate's browser (flat): phone all pass.
- Journey by touches in 3D: 258 of 258 at 402x724 and 2048x1085 (`journey-test.js`).
- `look3d-test.js`: the same seeded game with and without 3D on phone and laptop, the planet in the result window, lost context.
- Scenarios with `?look=3d`: phone 9 of 9, laptop 9 of 9.
- An existing test runs on the 3D look with `node -r ./scripts/with-3d.js <test>`.

## Not tested
- A real phone and a real graphics chip. All 3D here was drawn by the processor; the chip was only pretended, and slowness was made by blocking the page. Whether 80 ms is the right limit can only be seen on real phones.
- The first game was opened, not played to its end in 3D.
