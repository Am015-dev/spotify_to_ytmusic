# Gloamwar: 3D is the normal look on the laptop, the phone keeps today's map (`DEFAULT_3D = 'laptop'` in `src/look3d.js`, through `shell/gx-look3d.js`)
- **Border at the hills:** one line in one colour, running on over peaks and castles; the pale second line is gone (`finish-laptop.jpg`, above before, below now).
- **Unlit armies on the dark lands** (Thanatra, Nyktos and the others) keep about twice the light when an army is lifted.
- **Draws at rest: 0** in 4 s, 23 s after the last touch: map on laptop and phone, battle on the laptop. Before, up to 26 pictures a second all the time. Sea, flags and smoke move for 20 s after a touch.
- **Both looks:** a name keeps off the strength of every army (Sideros, `finish-phone.jpg`; at 1366 flat Ammoudia still covers one leader count); "Show again" stands beside the hint, under "A plan?" (below 1340 px on the sea beside the compass); the bag says "1 tile".
- **Ways out:** `node scripts/look3d-ways.js gloamwar`: 12 of 12. Today's board lies underneath all the time, so going back needs nothing.
- **Tests:** `end-screens.spec.js` flat: all pass. In 3D: phone and slips all pass; on the laptop 3 of the 9 endings came after the test's 32 s limit on this machine (0.7 s a picture, drawn by the processor); with a longer limit all three came. Scenarios menu, boxes, did, army pass at 3 sizes; guard ok.
- **Not done:** no real graphics chip or phone tried; no `proof/newcomer/REPORT-2.md` for this game. On a window only 1024 px wide a long hint still runs out of the table edge (it did before).
