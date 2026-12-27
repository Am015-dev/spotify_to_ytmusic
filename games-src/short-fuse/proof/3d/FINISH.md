# Short Fuse: 3D is the normal look on phone and laptop
- **Switch:** `DEFAULT_3D` in game/look3d.js through shell/gx-look3d.js. All 11 ways in and out pass: `node scripts/look3d-ways.js short-fuse`.
- **Draws at rest: 0** in 3 s, phone and laptop, on my turn and on the rival's. One picture is drawn after each change.
- **Repaired, REPORT-2:** 1 the title, Play and Continue close the lesson; the lesson list over a real game no longer quits it. 2 the rule comes first. 3 "All 1s are done". 4 "misses left" beside the 3; "+2" stands under the count. 5 no "Wrong guess" on a clean job; "Brix, your boss". 6 title once, no turn chip there, the line under Play is readable.
- **Verdict:** the "+2" no longer covers the count.
- **Not repaired:** the win painting still shows a brass machine, the table a ball; the pliers can lie over a name for a moment; wide empty band on the laptop.
- **Tests:** lesson-leave-test.js (new, 6 of 6, fails on the old code), lessons flat on both sizes and in 3D on the phone, journey in 3D on the phone 957 of 957. Scenarios: no new failure, one old one gone. target-size-test.js fails as before my change (wires in jobs with 4-5 players).
- **Not tested:** a real phone and a real graphics chip.
Pictures: finish-phone.jpg (left before), finish-laptop.jpg (above before).
