# Wildhaven: 3D is the normal look

- The switch: `DEFAULT_3D` in `wildhaven/src/look3d.js`. It is ON. `false` makes 3D a trial behind `?look=3d` again.
- The decision and all ways out stand once in `shell/gx-look3d.js`. Flat here means: the drawn map.
- After the title the page fetches `models/zoo3d.js`. The live page gets this only with the next deploy.

## Ways out, each one proved: `node scripts/look3d-ways.js wildhaven`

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
- Journey by touches in 3D: 256 of 256 at 402x724 and 2048x1146 (`tests/journey-test.js`).
- Lessons 1 and 3 and the step between them in 3D on phone and laptop (`tests/newcomer-lessons.js`).
- `tests/look3d-check.js`: every map draws, laying and turning a building, lost picture, no file.
- The laptop table after a lost context looks the same as one started flat (compared by eye).
- Scenarios with `?look=3d`: phone 33 of 33. Laptop: `menu`, `wh-board`, `wh-seats` fail on the live page too; `wh-mat` failed once under load and passed alone; `wh-animal` fails because its script waits 250 ms between touches, too short for a picture drawn by the processor. With longer waits the animal stands in its fenced cell.
- An existing test runs on the 3D look with `node -r ./scripts/with-3d.js <test>`.

## Not tested
- A real phone and a real graphics chip. All 3D here was drawn by the processor; the chip was only pretended, and slowness was made by blocking the page. Whether 80 ms is the right limit can only be seen on real phones.
- The other lessons were not played in 3D.
- No whole game was played by touches in 3D.
