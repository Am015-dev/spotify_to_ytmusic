# Perch and Plume: 3D is the normal look on the laptop, the phone keeps the flat table (27 Dec)
- Rest: the quiet life fades out 20 s after the last touch, the blinking of the birds stops with it. Draws at rest: 0 in 8 s (before: without end). A touch wakes it.
- Free nest places are pale dashed eggs and can be counted. Every bird has a light rim, so crow, raven, heron and cormorant stand clear of wood and water.
- Switch: DEFAULT_3D = 'laptop' in src/look3d.js, through shell/gx-look3d.js. `node scripts/look3d-ways.js perch-and-plume`: all 12 ways pass, also a phone with a graphics chip (flat, 3D file not asked for).
- Tests: tests/look3d.js laptop (whole game by 167 taps, 35:72 in both looks; 45 draw calls, 95,020 triangles), falls and rest pass; guard ok.
- Scenarios, laptop, 3D: pp-board and pp-play pass. menu, pp-chain and pp-eggs fail in the flat look too (fonts, clipped small signs), not repaired.
- Not repaired: one place for the signs on the phone (3D is off there). There is no proof/newcomer/REPORT-2.md; the faults of REPORT.md were not part of this task.
- Not tested: a real graphics chip; the whole 3D game on the phone.
- Pictures: finish-laptop.jpg (3D before, 3D now), finish-phone.jpg (before, now: the same flat table; the computer's moves differ).
