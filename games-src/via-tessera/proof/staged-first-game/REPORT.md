# Staged first game: Via Tessera (27 Dec)
One continuous real game, 14 turns each: 1 Houses, 2 Cards, 3 Cards back (Herald, new carts), 4 The end. Code: `src/first.js` (deal, ends of stages, rival), `src/stages.js`, `src/stages.css`.
Arranged: one checked deal; stage 4 starts with 3 market cards (the page says so); the rival leaves the last cards until then. Rules and full game unchanged.
Proof: all stages by real taps at 402x724 and 1366x768 in 3D (forced on a software renderer) and flat, no error, no text over its target (`tools/tap-game.js` with `first:1`);
undo, reasons, coming back, skipping, full game, old lessons: `first-test.js`. `newcomer-test.js` ok. Scenarios 9 of 9; 3 picture comparisons could not run (no baselines here).
Newcomer (no source, phone, flat map), own words: "Each card you own scores for its patron symbol: cards x what that patron counts, so new houses and new cards both multiply."
Turn: "play one card, do what it says, then the rival". End: "last market card or a 15th house, 7 points, the other gets one last turn". Lost 31 to 41; then 3 planned turns of the full game (7 to 18 points).
Repaired after that, not played again by a newcomer: points shown now count what you spend (Hearth), a reached goal is ticked, stage 4 says how to buy without Patron or goods, the small points row is explained.
Still weak: Hearth stays the hardest idea; the phone map can show an empty strip below after a rival's move, and a price sign can sit nearer to a neighbour city (both also in the full game).
The "+points" under market cards is only in the first game. Pictures: `phone-402.jpg`, `laptop-1366.jpg`. Not published.
