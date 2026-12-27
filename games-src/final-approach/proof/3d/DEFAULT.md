# Final Approach: 3D is the normal look

- The switch: `DEFAULT_3D` in `final-approach/game/src/look3d.js (new; the line in ui5.js is gone)`. It is ON. `false` makes 3D a trial behind `?look=3d` again.
- The decision and all ways out stand once in `shell/gx-look3d.js`. Flat here means: the painted window.
- After the title the page fetches `models/cockpit3d.js`. The live page gets this only with the next deploy.

## Ways out, each one proved: `node scripts/look3d-ways.js final-approach`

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
- Scenarios in the gate's browser (flat): phone all pass; the laptop fails are the ones of the live page, see below.
- First flight by touches in 3D to its landing, and a flight that goes wrong, at 402x724 (`tutor-test.js`).
- Journey by touches in 3D: 554 of 554 at 402x724 and 2048x1146 (`journey-test.js`, without its flown stops).
- Scenarios with `?look=3d`: phone 13 of 13, laptop 12 of 13. `menu` on the laptop fails on the live page too.
- An existing test runs on the 3D look with `node -r ./scripts/with-3d.js <test>`.

## Not tested
- A real phone and a real graphics chip. All 3D here was drawn by the processor; the chip was only pretended, and slowness was made by blocking the page. Whether 80 ms is the right limit can only be seen on real phones.
- The first flight in 3D was not run at laptop size, and no journey stop was flown to its end in 3D.
