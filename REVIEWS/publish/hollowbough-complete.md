# Hollowbough: base box closed, first extra box in (22 Dec)

1. **In:** the base box has no "part" row left (216 rules in, 7 rulings of ours where the book is silent); solo run of three years. Extra box High Water, off by default: skiff, 5 of 8 landings, lanterns, 3 of 5 floats, secret promises, 14 cards, 19 pictures, rules pages, computer and solo rival use it.
2. **Missing, and why:** High Water is our own design, NOT the published river box; its rows say `ours`, not `in`. The card lists of the published boxes were not rebuilt one for one under other names: each box gets our own cards on its kind of play. Mountain, jubilee, railway, misty wood and the three small card packs are not started. No source was looked up online, so the LIST rows are still unchecked. The journey report with the 3 play-test faults is not in the repo; those faults were not looked at.
3. **Really played:** whole games of High Water by real taps from title to result at 402x724 and 2048x1146; 40 computer games in the test (2 to 4 players and solo). No solo, hot-seat or online game of it by hand. Base faults found and fixed: turn banner crashed with hints on, first visit was never remembered, a tie-break win highlighted the loser.
4. **Win rates (200 games each, normal rival):** with High Water random 0.5 %, hint 60.5 % (goal: under 60; plain game measured the same way: 64), equal computers 50 %. A game takes 92 turns instead of 69. Plain game: 20 of 20 recorded games unchanged move for move.
5. **The owner could photograph:** nothing is needed for our own boxes.

Next worker: a box = `game/src/data-<box>.js` + `game/src/<box>.js` (hooks: `HB.BOX.<box>` = setup, moves, act, prepare, score, grimPrep, strip, check, value), a panel like `streamPanel` in `ui2.js`, a test like `water-test.js`. Run `node game/golden.js` after every engine change. Only one box exists, so two boxes together were never tested.

Known, not fixed: on a phone the board turns to the panel where the rival just moved. In the tap test (all delays at zero) one tap on the Stream missed because of the Meadow turning up; most likely this feature, not proven. The tap worked on the second try.
