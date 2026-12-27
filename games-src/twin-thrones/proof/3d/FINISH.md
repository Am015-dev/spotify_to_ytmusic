# Twin Thrones: 3D is the normal look on the laptop, the phone keeps the flat table (27 Dec)
- Pyramid cards in 3D are exactly as large as in the flat look, ages 1 and 2 / age 3: 2048x1085 124x151 / 124x107 (was 134 / 95 high), 1920x950 124x124 / 124x88, 1366x768 94x99 / 124x92, 1366x724 94x90 / 124x92.
- The height comes from the order's place, the gaps and the land above the road; the side panels start 38 px lower than in the flat look at 2048 (was 86). The houses are a little smaller, so the wonders are not cut.
- Calmer green, fewer trees and rocks. "Pawn" stands nowhere on the page while 3D is there, the list of lessons included.
- Draws at rest: 0 in 5 s.
- Switch: DEFAULT_3D = 'laptop' in src/look3d.js, through shell/gx-look3d.js. `node scripts/look3d-ways.js twin-thrones`: all 12 ways pass, also a phone with a graphics chip (flat, 3D file not asked for).
- Tests: look3d-test.js laptop (whole game by 69 taps, same result in both looks) and edge pass; guard ok. Scenarios, laptop: menu, tt-board, tt-select, tt-hud, tt-result fail in both looks (fonts, wonder texts that overlap at 1366), not repaired.
- Not repaired: the wonder draft is flat (right choice); the scores cover the left corner of my city. No proof/newcomer/REPORT-2.md; the faults of REPORT.md were not part of this task. Not tested: a real graphics chip; the 3D game on the phone.
- Pictures: finish-laptop.jpg (3D before, 3D now), finish-phone.jpg (before, now: the same flat table).
