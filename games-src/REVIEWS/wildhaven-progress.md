# Wildhaven progress (owner goal: organised + symmetric, animals in their cells, every indicator does something, rules consistent and fair, random taps lose, clear on iPhone/WebKit)

## Fixed (8-10 Dec)
- Animals: one per cell, centred, clipped to the cell; idle = breathing only. Containment test 100% on phone, phone+insets, 375x667, PC and WebKit iPhone 15 (`tests/comp-check.js [--webkit]`).
- Zoo look: paths between plots, boulders/ponds, one fence per pen, pen grounds, one icon style, hedge frame + entrance gate; every picture on the plan is one round medallion (buildings too, 10 Dec).
- Layout: 8 px grid, rows on the same margins and axis, 5 equal action slots, aligned tracks, the board never moves between steps; alignment audit PASS on all sizes and in WebKit.
- Orientation: decided from the screen size alone (same in WebKit and Chromium for the same viewport; Safari's 393x659 view lies wide, a bare 393x852 view tall).
- Rival turns: <= 6 shots / <= 10 s, changed cells spotlit, animals walk in from the gate, one tap skips (`tests/shot-check.js`).
- Printed spaces answer a tap with what they are; title in the table style.
- Full runs: `tests/run-play.js` plays whole quick games through the page (WebKit iPhone 15, Chromium PC) with alignment + containment every turn; `--policy random` checks random moves lose.
- WebKit blind tester (`tests/table-blind.js --webkit`): starter tables 1-3 + scenario 1 PASS, 73 taps.

## Remaining
- Clarity for new players (review 8): money / X-token / slot strength not explained on the table; choice rows read like rule text.
- 375x667 and Safari-in-browser 393x659: cells ~35 px (whole plan visible), below the 44 px target.
- Pens of 3-5 cells with one animal look sparse (one medallion in the middle cell).
- Babies / visitors / income as physical objects not done.
