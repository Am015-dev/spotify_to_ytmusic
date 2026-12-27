# Onyx Atelier: 3D is the normal look, phone and laptop (27 Dec)
- Why on: stones that may not join, diamonds and pearls too, now sink into the suede as far as today; those that may join keep full colour, a gold ring and a gold rail. By my own pictures at least as clear as today; no stranger has judged it yet.
- The plate and ring come up with the lifted stone, so the ring is always whole. Gold is yellow, faded gold is pale brass, no longer orange.
- Crowded case: one number for each colour on the front edge (ten in one colour win), so no jewel is covered; a bay is as wide as its jewels need.
- Draws at rest: 0 in 4 s with a stone picked, phone and laptop (before: it swayed and drew without end); the sway now stops after 4 s.
- Switch: DEFAULT_3D = true in src/look3d.js, through shell/gx-look3d.js. `node scripts/look3d-ways.js onyx-atelier`: all 11 ways pass.
- Tests: test/look3d.js ok, whole game by taps, 57 moves, same end flat and 3D, phone and laptop; 67 draw calls, 109k triangles. guard ok. Scenarios flat and phone 3D pass but `oa-zoom` (phone) and `oa-stop-9` (laptop, clipped name), which fail on the page of before too.
- Not repaired: tray places are 41 px on the phone, as in the flat look. No proof/newcomer/REPORT-2.md.
- Not tested: a real phone or graphics chip; The Glassworks in 3D; the laptop scenarios in 3D.
- Pictures: finish-phone.jpg and finish-laptop.jpg (flat, 3D before, 3D now).
