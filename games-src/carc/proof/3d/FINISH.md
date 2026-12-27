# Rampart and Vine: 3D is the normal look on phone and laptop (`DEFAULT_3D` in game/src/look3d.js)
- **Verdict:** nothing stood under "repair first". The tile in the lit squares is stronger (0.8 instead of 0.62), so it can be read.
- **Rest:** 0 draw calls once 20 seconds have passed since the last touch, counted on phone and laptop. Between 2 and 20 seconds flags and carts still move.
- **Ways out:** `look3d-ways.js rampart-and-vine` 11 of 11 (new entry; its "slow" case first failed because the test drew past the game's own loop, repaired in the test).
- **Tests:** `look3d-test.js` ok: four whole games of 84 tiles by taps, flat and 3D, all 56:130. Lessons pass in 3D at 402x874 and 1366x768. `guard.py` ok.
- **Scenarios:** flat fails the same ones with the same words as the old build; 3D adds none.
- **Not done:** a full map stays busier than flat (red followers before orange roofs), roofs in the close-up are plain blocks, high walls hide a bit of road.
- **Not checked:** a real phone and a real graphics chip.
- No proof/newcomer/REPORT-2.md exists. Pictures: finish-phone-before-after.jpg, finish-laptop-before-after.jpg.
