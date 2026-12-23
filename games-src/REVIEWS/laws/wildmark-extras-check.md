# Wildmark: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the published rule book of the big box, text and card pictures; public pictures for the small packs.

1. **Rows checked:** 44 rows marked in coverage.json. Tiles for 1 to 6 players with and without waymarks, set-up in reverse order, waymark rules and cards A to L, quick rules, 20 scenarios (cards, lands, points, goals). The 15 new animal cards and the 3 rare ones were scored by a second program written from the book: same result on 3,000 crowded valleys and on every finished game.
2. **Wrong and repaired (3), each with a test:**
   - The rules book showed the pages of all extras always, with numbers of the full mix or the base box. It now follows the game on the table (on the title: the switches).
   - A switch was forgotten when the page was loaded again before a game had started. It is now kept at once.
   - On the phone Far Waymarks lay under the Start bar and Quick rules below the screen. The switches now stand first on the set-up page, all six in reach.
3. **Wrong and open:** nothing known.
4. **Open questions (not changed):**
   - Fox card F: the card picture says 4 points, the text of the book 3. Ours: 4.
   - Land bonus with 5 and 6 players: not stated in the book. Ours: as with 3 and 4.
   - Not public: Rare Visitors for bear and elk, both cards of Two Strangers, one meadow card of Far Waymarks. Not in the game.
   - Not marked: the Far Waymarks rows (only the forest text was seen in public), the trail, and the wording of the season goals (only their number was tested).
5. **Mixes played:** 124 (none, each alone, every pair, all, all without quick rules, 100 random), 2 games each with 1 to 4 players, or 1 to 6 where a box allows it = 1,412 games, 323,330 random legal moves, 9,348 waymarks. After every move: animals, tiles, acorns and waymark pieces counted; lands, waymark cards and totals added up a second time; nothing of a box that is off. No fault.
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`): Game options, then the switch: two touches for all six. On, off, kept after a reload; a running game keeps its extras. Rules book and table follow nine mixes. Whole games by taps to the result at both sizes with base, cards, waymarks, far, quick, all, a rule limit and a far scenario (`x-play.js`), where the total on the score sheet is compared with the engine. A script tapped, not a person.

Also repaired: the old `rules-diff-test.js` did not load the cards file and crashed; now 18 of 18.

Pictures: `pics/wildmark-extras-check.jpg` (looked at).
