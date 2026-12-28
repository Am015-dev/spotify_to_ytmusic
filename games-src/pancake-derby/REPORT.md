# Pancake Derby: the playable game (test page `games/test/pancake-derby/`), 28 Dec
## Missing or not proven, first
1. No real phone and no real graphics chip has been tried: speed was only seen with software drawing. The new table (28 Dec evening, `proof/film/REPORT.md`) draws pictures in 2D, no WebGL.
2. Fun is not proven. One fresh player gave 3 of 5 on an earlier build ("outcomes happen off-screen"); "Again", the napkin coins in the count, clearer race bets and "yours!" came after that and nobody fresh has judged them.
3. No journey, no practise-one-rule list, no sound files (all sounds are made by code), no online play.
4. A stack of four or more on slices 1, 2, 15 or 16 goes up behind the rivals' chips. The place labels on the slips still tell the order.
5. A napkin covers the number of its slice. Racers in front hide parts of slices behind them.
6. With 6 to 8 seats on the phone the chips are tight; partners were only played by the random tapper, not by a person.
7. Hard's lead is only proven at 4 seats (step 1). Coordinator: no entry in build-all.py yet, not on the shelf; `python3 build.py <folder>` builds anywhere.
## What works
- Title, First game (one whole real game in 4 stages, one per leg, everything allowed from the first turn), Play (3 to 8 seats, Easy, Normal, Hard), count of each leg, race bets opened card by card, result with where the coins came from, rules book, settings, go on after a reload.
- The table is `film/table.js` with path traced pictures, driven by the engine's events: dice, hops over heads, riders, syrup, crumbs underneath, waffles, race cards.
- "Again" plays the rivals' moves since my turn once more. The rivals think in their own thread and get their seat's view only.
## Numbers
| Check | Result |
|---|---|
| Rules (`rules-test.js`) | 68 passed, 0 failed |
| Whole games by random taps (`tools/play.js`), 402x670, 375x553, 1366x768, 2048x1085; 3, 4, 6, 8 seats | 11 games to the end, 0 page errors, shown table = engine at every stop, none won |
| Law 1, laptop / phone | median 271 / 163 px, longest 523 / 302, 0 too far |
| Law 2 | 0 of 70 waits silent; stranger 10 of 10 (one build earlier, some lines are shorter now) |
| Lines (`tools/lines-test.js`) | every line fits at 402, 375 and 1366 px |
| Law 3 | random 0 % on Normal, 0 % on Easy; always the Normal rival's choice 15 %; touches without a choice 8.6 % |
| Law 4 | `coverage.json`: nothing missing |
| Safety (`tools/safe-test.js`) | one context, 7 pictures a second at rest, none after 20 s, none when hidden, given back on leaving, drawn table after a lost context |
| A picture | 47 draw calls, 43,000 triangles |
## For whoever rebuilds the look (queue row 18)
Only `film/table.js` draws (before: `src/table3d.js` and `look/`). A new table keeps the same calls and the rest of the game stays as it is: `TB.start size sync shake keep move lay bet newleg light ghost mood wait drop calm`, places for the page `TB.at head pileAt pick onCup track`, sounds `TB.on(name)`. Every call that moves something gives back a promise. Proof: `tools/play.js` compares `TB.track()` with the engine before each touch.
## Our choices
- The first game has a fixed seed for the dice, so riders and waffles are sure to come. Bets change no dice; napkins can change the race.
- The fresh player's marks (earlier build): know what to do 7, tell things apart 5, world 6, play on 6.
Pictures: `proof/table/phone.jpg`, `laptop.jpg`, `first-game.jpg`.
