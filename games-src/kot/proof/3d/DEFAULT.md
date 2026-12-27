# Crown City Smash: 3D is the normal look

- The switch: `DEFAULT_3D` in `kot/look3d.js`. It is ON. `false` makes 3D a trial behind `?look=3d` again.
- The decision and all ways out stand once in `shell/gx-look3d.js`. Flat here means: the city with its older look (already 3D); without WebGL or after a lost context the flat board.
- After the title the page fetches `models/arena3d.js`. The live page gets this only with the next deploy.
- Repaired: a floating "+4★" could rise over the top edge of the city and was cut.

## Ways out, each one proved: `node scripts/look3d-ways.js crown-city-smash`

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
- Whole staged first game by real touches in 3D at 402 and 2048 wide (`first-test.js`).
- The game's own checks: plain, missing file, lost card, error in the drawing (`look3d-test.js`).
- Scenarios with `?look=3d&gl=1`: phone 15 of 15, laptop 13 of 14 (one is for the phone only). `cc-boxes` on the laptop fails on the live page too.
- An existing test runs on the 3D look with `node -r ./scripts/with-3d.js <test>`.

## Not tested
- A real phone and a real graphics chip. All 3D here was drawn by the processor; the chip was only pretended, and slowness was made by blocking the page. Whether 80 ms is the right limit can only be seen on real phones.
- The journey test switches WebGL off itself, so its 209 checks ran on the flat board. In 3D only this was seen: opening the map while the 3D file loads.
- `lessons-test.js` was not run in 3D.
- The address of the 3D file has no version mark, so a browser may keep an older copy for a while.
