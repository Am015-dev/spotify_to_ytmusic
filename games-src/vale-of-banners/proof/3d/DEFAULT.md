# Vale of Banners: 3D is the normal look

- The switch: `DEFAULT_3D` in `vale-of-banners/src/look3d.js`. It is ON. `false` makes 3D a trial behind `?look=3d` again.
- The decision and all ways out stand once in `shell/gx-look3d.js`. Flat here means: the drawn estate.
- After the title the page fetches `models/estate3d.js`. The live page gets this only with the next deploy.

## Ways out, each one proved: `node scripts/look3d-ways.js vale-of-banners`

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
- Journey by touches in 3D: 188 of 188 at 402x724 and 2048x1146 (`journey-test.js road`).
- `test/estate3d-test.js rest`: no file, no WebGL, lost context, reduced motion, leaving and coming back.
- Scenarios with `?look=3d`: phone 7 of 7, laptop 6 of 7. `menu` on the laptop fails on the live page too ("Full fields" cut by 3 px).
- An existing test runs on the 3D look with `node -r ./scripts/with-3d.js <test>`.

## Not tested
- A real phone and a real graphics chip. All 3D here was drawn by the processor; the chip was only pretended, and slowness was made by blocking the page. Whether 80 ms is the right limit can only be seen on real phones.
- A whole game by touches in 3D was not played again after this change (the last one is in REPORT-2.md).
