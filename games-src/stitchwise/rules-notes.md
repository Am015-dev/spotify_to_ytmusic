# Stitchwise rules notes (own words)

Two players, a 9x9 quilt each, 33 polyomino patches in a ring with a neutral marker, a 53-space time track, buttons as money and score.

## Confirmed (from the design brief)
- Turn: (a) buy one of the 3 patches just past the marker: pay its button cost, place it (rotate/flip, no overlap, inside the 9x9), move your token forward by its time; the marker takes the bought patch's place. (b) Advance your token to the space just ahead of the opponent's and take 1 button per space moved.
- The player further back on the track moves next; on a tie the one on top (arrived last).
- Passing a button space pays buttons equal to the button icons on your patches. Passing a leather space takes the 1x1 patch and you place it at once.
- First to fill a 7x7 square gets the 7-point bonus. End: both tokens at the end; score = buttons + bonus - 2 per empty square.

## Data check against public sources (7 Nov 2026, second pass)
Two independent public implementations were read through a page fetch (facts only, numbers re-typed into our own `src/data.js`; no code, names, art or text copied; neither repository states a licence, so no `THIRD-PARTY.md`):
- Source A: a public implementation A (patch data file: id, cost, time, income, cells) and its README (income spots 5, 11, 17, 23, 29, 35, 41, 47, 53; leather spots 20, 26, 32, 44, 50).
- Source B: a public implementation B (piece constants file: shape grid where 2 marks a button, buttons, time).
- Rule facts: arXiv 2001.04233 (a constraint-programming study): 53 steps, 5 leather steps, 9 income steps, patches cost 0-10 buttons, 0-3 income, 5 buttons and a 9x9 board each, marker after the smallest patch, further-back token moves, tie: last to arrive plays, advance = one step past the opponent for that many buttons, start score 5 - 2*81.
- `cross-check.py` compares A and B (shape up to rotate/flip, cost, time, income): **31 of 33 patches agree exactly**. The 2 that differ were resolved toward B and are still UNCONFIRMED against a rulebook: the long C patch (cost 1, time 5, income 1: A says 7 squares, B says 6) and the cost 2 time 2 patch (A: plus of 5 squares, which would duplicate the plus at cost 5; B: T of 4 squares). Total squares 166.
- Not checked against the printed rulebook (no copy reachable here). Our constants: 33 patches, 5 start buttons, tie on final score -> the player who reached the end first (confirmed 22 Dec by a third public source).

## Still guessed
- Tie on final score, and the leather-patch-on-a-full-quilt skip.
- The 2 unconfirmed patch entries above.

## Third check of the patches (22 Dec 2026)
Source kind: a table of all 33 patches in a public encyclopedia article (machine-made, so only a third voice).
Compared by squares, cost, time and income: 32 of 33 equal, also both patches that were called unconfirmed above. The one difference: the strip of five
(cost 7, time 1) has income 0 there and 1 in both earlier sources. We keep 1.

## Fourth check: the row is closed (22 Dec 2026)
A second full public list (shape, cost, time, income of all 33) equals ours, 33 of 33: `logic-test.js` R74 holds that list. Another public data file
and the first source also give the strip of five an income of 1; only the machine-made table says 0. The two entries once called unconfirmed are confirmed by it.

## The paper rival: which card values are real
The publisher's solo rule book and one review picture show five cards. Read whole: budget 1, time-buttons-distance, income 4 | 8, buttons-time-distance, 0 |
8, size-buttons-distance, 0. Read in part: 4, time-size-distance | budget hidden, buttons-size-distance. They stand first in `src/solo.js`, marked "photo" and "part".
Which deck the review cards belong to cannot be seen; they lie beside a plain back, so they are in the plain deck. The other 19 cards are ours: distance last, high budget = low income.
Incomes and budgets were set with `node sim/extras.sim.js 200`; the first try (average income 2.2) beat a strong player 95 times in 100 at level 3.
