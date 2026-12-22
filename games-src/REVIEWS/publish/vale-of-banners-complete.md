# Vale of Banners, complete box and add-ons (22 Dec 2026)

**The four laws** (plain game, measured by `tools/laws-test.js`):
- 1 The eye stays: **NO.** Laptop: 109 jumps over 700 px, median 690 (allowed 350). Phone: 97 over 362 px, median 213 (allowed 181). It is the old table (die bottom left, stalls top left, estate in the middle), not the add-ons. It needs a new layout.
- 2 Always clear what next: 0 of 349 waits without a line that says what to do (67 before this work). A reader that never saw the game named a right next touch in 10 of 10 pictures, twice as a guess. That reader was a computer, not a person.
- 3 Random taps lose: random wins 0 % on Normal and on Gentle, always the hint 53 % against Gentle, 16 % of touches without a choice. 40 games each.
- 4 Nothing missing: yes for the base box and for every add-on that is offered; "ours" and "not public" rows are listed below.

1. **In:** the base box, and 13 add-ons, each behind its own switch, all off by default: more estates, four odd tiles, contest estates one and two, boundary stones, pale halls, waystations, the pedlar's road, crests, orchard terraces, the team game, the lone steward, the paper steward. Rules pages, first-time coach, computer players and old saves work with them. With all switches off the game is the old one, move for move (12 recorded games).
2. **Missing or ours:** the third-collection extras (x12) were not ordered and are not built. Not public, so our own design: 3 of the 12 road tiles, stone estates 24 to 30 (visible edges of 26, 27, 30 kept), the harder solo estate, steward cards 2 to 17, the free-turn spaces on side 2 of the steward board, the rule "one pale hall per field". The animals on each pasture tile are our split.
3. **Played:** by a script, not by hand and not by a person: 40 computer games for each switch, and games with all of them on; each add-on, alone or together with others, in whole games by real taps at both 402x724 and 2048x1146.
4. **Win rates:** random 0 % everywhere. The hint against Gentle: 49 to 56 % with each two-player add-on, 45 % without (80 games each), 56 % for the team game (16 games). Best plan to worst plan: 15 points or less. The solo ones are hard: lone steward 33 % won at target 30 and 0 % at 50; paper steward 12 % on its gentle level.
5. **The owner could photograph:** the 12 road tiles, stone estates 24 to 30, the harder solo estate, estate 22, steward cards 2 to 17 and side 2 of its board, all pasture tiles.

**Gate: RED**, so this work is on the side branch `saved/vale-of-banners-1222-233814`, not on the shared branch. `build-all.py --quick`: 6 of 7 pass. `menu` fails with the same list as before this work: 5 points tags the check cannot see (they let touches through on purpose) and one crate cut by 12 px in a closed stall on the phone. Law 1 also stops a deploy. Nothing was deployed. Only the first part of the engine is on the shared branch, with every switch off.
