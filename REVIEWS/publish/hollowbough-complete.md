# Hollowbough: base box closed, eight extra boxes in (23 Dec)

**The four laws** (plain game, `scripts/measure-laws.js`, numbers in `laws.json`):
- **1. The eye stays: BROKEN.** Laptop: 28 of 52 jumps over 700 px, median 762. Phone: 6 of 22 over 362 px, median 299; the measurement stopped there after 20 touches of the 30 it needs.
- **2. Always clear what next: BROKEN.** 31 of 56 waits without a clear line or a lit thing. No stranger was shown the 10 pictures.
- **3. Random taps lose: kept.** Random 2.5 % on Normal, 12.5 % on Easy, hint 45 %, 8.1 % of touches without a choice (40 games each).
- **4. Nothing missing: kept for what is offered,** as our own design, not as the published boxes.

Laws 1 and 2 are faults of the base table, which this task did not rebuild. They were not measured with a box on. By the rules this game may not be deployed yet.

1. **In:** the base box as before (every rule row closed). Eight extra boxes, each with its own switch, all off by default, any mix: High Water, The Bell Ridge (x7), The Harvest Fair (x6), The Acorn Line (x9), The Quiet Fog (x10), and three small packs: Three Odd Lodgers (x1), The Travelling Players (x2), Master Plans (x3). 82 city cards in all (68 new in this round), 77 new pictures drawn by code, 77 prompt cards for Flow, rules pages, reference drawer, computer and solo rival use them. The hint is a little looser now; no rule was changed for it.
2. **Missing, and why:** the published boxes were NOT rebuilt. All their rows say `ours`: each box is our own design on the same broad kind of play. A list of published cards under changed names would be a copy, so none of the listed values is used and the LIST rows were not checked against a second source. The river and mountain extras (x5, x8), the finer pieces (x11) and the give-away cards (x12) were not ordered and are not built. The painted pictures are not made; when one is, it takes the drawing's place under the name in `art/manifest.json`.
3. **Really played:** by a script that taps the real screen, title to result, at 402x724 and 2048x1146: each of the four big boxes, the three packs together, and one game with everything on. A computer chose the moves; no person has played these boxes. 40 computer games per box and mixed games in the tests. Not played by hand: hot seat, online, solo with a box on.
4. **Win rates of the hint** (two players, Normal rival, final build): plain 53.5 % (480 games), Fair 45.4 (480; an earlier 160 gave 60.6), Ridge 50.6, Line 51.9, Fog 40.6, Plans 55.0 (160 each), everything on 44.2 (120). High Water, Lodgers and Players were measured only before the last loosening: 53.3, 47.5, 46.7. Random play with a box on: 0 to 3.3 %. Talents of the Fair ranged from 41 to 63 %; the best one was then weakened and not measured again. Everything on takes 144 turns instead of 69.
5. **The owner could photograph:** nothing is needed for our own boxes.

**Faults found and fixed on the way:** on the phone the board turned back by itself 0.7 seconds after the player had picked another tab (the missed tap of the last report). Things that can be tapped in a box now always come into view.

**Known, not fixed:** `game/lessons-test.js` fails ("nothing to tap", "no picker event"); the version before this work fails in the same way. With many boxes on, the phone's tab row scrolls sideways.

**Where a box could come into the journey** (JOURNEY.md was not touched): Lodgers at stop 3, Players 6, Fair 7, Plans 9, High Water 10, Line 13, Ridge 14, Fog 15.

**Next worker:** a box = `game/src/data-<box>.js` + `game/src/<box>.js`, its name in the lists in `engine.js` and `build.py`, a `view(seat)` that says what lies on its panel, `art-<box>.js`, `<box>-test.js` on `box-tlib.js`, a block in `boxes-own.json`, then `python3 cov-box.py <x> <box>`. Win rates: `node game/winrate.js 240 ridge,fog hint`.
