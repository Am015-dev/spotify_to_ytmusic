# Sands of Qamar: staged first game (27 Dec)
One real game against the easy rival, one stage per round, 5 camels each, ends at a last camel or after round 5. Rules and full game unchanged.
1 Claim a tile (one pointed walk that scores, sum shown) · 2 Five colours (bids, Advisors) · 3 Djinns and goods (tiles, market) · 4 Finish the game (result explained row by row).
Skip, undo, leave and come back work; Hint shows a whole way in the first game. Code: `src/first.js` (deal, taught walks), `src/stages.js`, `src/stages.css`.
Old Learn is on the title as "Practise: a full game with tips" (this game has no list of single lessons).
Test: `node first-game-test.js`, real taps, 402x724 and 1366x768: clean. With `?look=3d` it was clean before the last text round, not repeated after it.
Helper (no source, screenshots, phone): finished all stages, won 135 to 119, then played 3 full-game turns, the first one without a plan.
In their words: win by "most points: tiles, palms, palaces, coins, goods, djinns, Advisors, Sages"; a turn is "lift all people from a tile, drop one per neighbouring tile, end where that colour already is, take that colour, use the tile's action".
They were not sure of: how Masons pay, what Traders do, how a tile becomes mine. Repaired once (texts, sums, Hint); no second helper has checked the repair.
Still weak: a djinn power button does not say its price; the djinn price is only two icons; a rival taking my Advisor is easy to miss.
Scenario checks: 25 pass, 3 fail (menu on phone and laptop, sq-jend-last on laptop), the same 3 as without this change. Pictures: 402x724.jpg, 1366x768.jpg.
