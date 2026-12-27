# Shipwreck Isle: 3D is the normal look on the laptop (`DEFAULT_3D = 'laptop'` in `look3d.js`); the phone keeps the drawn island
- **At rest: 0 draws** (counted for 3 s at 402, 1366 and 2048 px; before 176 to 682). Sea, mist and fire live for 20 s after a touch.
- **Fix first, pawn over the sign: repaired on the laptop.** A sign with a pawn lies flat under the land's name, picture beside the odds, the pawn below it (`finish-laptop.jpg`: before above). On small laptops the pawns are a little smaller.
- **Pawn on the border: repaired.** With slow pictures the last step of a walk was never drawn; now one more picture follows every movement and all pawns arrive (distance to their place 0).
- **Phone (only with `?look=3d`):** odds readable; with two signs the pawn still covers half the picture of the good (`finish-phone.jpg`). Camp still hides the island there.
- **Ways out:** `node scripts/look3d-ways.js shipwreck-isle`: all 12 cases pass, among them the phone (3D file never asked for).
- **Tests:** `look3d-test.js` all good, `guard.py` ok. Scenarios in 3D (pc): menu and boxes pass; `si-board` and `si-hold` fail on "new land" at 13.5 px, which fails flat too. `scn.js` now looks for the island's buttons, which both looks have.
- **Not done:** no `proof/newcomer/REPORT-2.md` here. No real graphics chip or weak laptop tried, no whole game played.
