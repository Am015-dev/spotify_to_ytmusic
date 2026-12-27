# Cauldron Fair: 3D is the normal look

- The switch: `DEFAULT_3D` in `cauldron-fair/src/look3d.js`. It is ON. `false` makes 3D a trial behind `?look=3d` again.
- The decision and all ways out stand once in `shell/gx-look3d.js`. Flat here means: the painted cauldron.
- After the title the page fetches `models/pot3d.js`. The live page gets this only with the next deploy.

## Ways out, each one proved: `node scripts/look3d-ways.js cauldron-fair`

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
- Journey by touches in 3D, map, cards, won, lost twice, wagon: 128 of 128 at 402x724 and at 1366x768 (`journey-test.js road`).
- `look3d-test.js edge`: every space under the finger, release on leaving, second game, reduced motion.
- Scenarios with `?look=3d`: phone 10 of 10, laptop 10 of 10.
- An existing test runs on the 3D look with `node -r ./scripts/with-3d.js <test>`.

## Not tested
- A real phone and a real graphics chip. All 3D here was drawn by the processor; the chip was only pretended, and slowness was made by blocking the page. Whether 80 ms is the right limit can only be seen on real phones.
- The journey at 2048x1146 did not finish in 2 minutes on a machine without a graphics chip; no fault was seen up to there.
- `lessons-test.js` stops at "the card did not follow the drag" in both looks and on the live page: older than this change. So the lessons were not proved in 3D to their end.
