# Meadowfold: 3D is the normal look on phone and laptop
- **Switch:** `DEFAULT_3D` in src/look3d.js through shell/gx-look3d.js. The 10 ways in and out pass: `node scripts/look3d-ways.js meadowfold`; the journey case is skipped by the script (it knows the shared journey only).
- **Draws at rest: 0** in 3 s, phone and laptop.
- **Repaired, REPORT-2:** 1 a red shows 0 on every empty hex, the line says "0 until stacked", the end table says why. 2 "Hollow Owl needs a tree exactly 2 tall". 3 "2 to go", the numbers are named points. 4 tokens and Undo keep their places. 5 the counter gives the reason: "Ends in 3 hexes" (turns cannot be promised, stacking fills no hex). 6 the rival's turn goes on by itself after 4.5 s. 7 "Tap a group on the right". 8 "Now try a full game with the extras".
- **Verdict:** a single red is a small house with a roof.
- **Not repaired:** three tall trees in one column still run together on the phone; five numbers on a phone card leave no room for "pts".
- **Tests:** red-test.js (new, 8 of 8), whole game by taps on both sizes, journey flat on both sizes, in 3D at 402x724 and 1366x768 (2048 px was cut off by my time limit: the processor draws too slowly). Scenarios: no new failure. lessons-test.js at 1366x768 fails as before my change (hint ring).
- **Not tested:** a real phone and a real graphics chip.
Pictures: finish-phone.jpg (left before), finish-laptop.jpg (above before).
