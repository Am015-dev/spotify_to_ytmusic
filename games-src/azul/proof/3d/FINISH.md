# Sunglaze: 3D is the normal look on the laptop, the phone keeps the flat table (27 Dec)
- "+1" lies inside its own wall space, measured on the page: 3 of 3 inside (before 0 of 3). The pattern beside it still shows.
- Draws at rest: 0 in 5 s with a colour picked, 0 in the last 12 s of a 22 s watch. The "late picture" of the verdict was the rival's move still being played.
- Switch: DEFAULT_3D = 'laptop' in game/src/look3d.js, through shell/gx-look3d.js. `node scripts/look3d-ways.js sunglaze`: all 12 ways pass, also a phone with a graphics chip (flat, 3D file not asked for) and the journey opened early.
- Scenarios, phone and laptop, flat: all pass but `menu`, which fails on the page of before too (it does not know this game's two fonts). guard ok.
- Not repaired: the phone's points (3D is off there); the lower right of the laptop table stays empty but calm. No proof/newcomer/REPORT-2.md.
- Not tested: a real graphics chip; a whole game in 3D since this change (one move after every way out was).
- Pictures: finish-laptop.jpg (3D before, 3D now), finish-phone.jpg (before, now: the same flat table).
