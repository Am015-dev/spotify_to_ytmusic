# Via Tessera: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the public rule texts of all ten expansion books, beside the whole engine.

1. **Rows checked:** salt, forum tiles, the small tile box, both sides of the fish market, partner cards, teams, the lone rival (alone, as a team, as third player, campaign), early scoring, coins instead of goods, tile auction, and the own rules of all 17 maps. Own test: `via-tessera/extras-check-test.js` (9 rule checks and a second count of every final score).
2. **Wrong and repaired (3 rule faults, red before):**
   - Volcano: a region at step 2 gives no bonus good, but the Harbour Clerk still sold it for coins.
   - The small tile box alone opened a full forum. Now everyone gets one blue tile or both green ones, and no Herald brings another.
   - With both tile boxes, 4 random blue tiles leave the game, as the book advises (31 tiles, not 35).
   **Page (5):** the rule pages of boxes that are off stood in the book (10 pages follow the mix now, 7 map pages the map on the table). The page of the lone rival named salt, forum and fish without them. Three tiles had "Salt" in the name in games without salt. The result named the Grand Governor in games where the Fish Master settles a tie. The small box alone still showed an empty forum and a points row for a tile it does not have.
   Two old checks expected 35 tiles; they expect 31 now.
3. **Wrong and open:** at 1638x917 the market covers a third of the eighth hand card (the Scholar). It was so before; the gate shows 2 with and without these changes.
4. **Open questions (not changed):** the book gives no lot for the lone rival with the small box alone; ours gives him one blue tile. The tile auction with the small box alone: the greens leave the game. The other open numbers stand in `rules-notes.md`.
5. **Mixes played:** 840 tables (none, each alone, every pair the books allow, all with either side of the fish market, 100 random mixes, for 1 to 6 players, all ways to play and all maps), 2 games each = 1,680 games, 1,231,574 moves. No fault, nothing left of a box that is off.
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`, 696 checks; 177 fail in the old page): "Boxes and maps", then the switch: two touches. All nine on and off, kept after a reload, a running game keeps its boxes. Rules book, table, windows and score sheet follow eleven mixes. Two whole games by taps from the computer's advice (`tools/tap-game.js`): everything on at 402x724, small tile box with partner cards at 2048x1085. A script tapped, not a person.
7. **Finished but off:** hillside market (the other side of one board), tile auction, early scoring and coins instead of goods (free choices of the books); fish and salt against the lone rival, because he becomes far too strong. Good reasons, each has its switch.

Pictures: `pics/via-tessera-extras-check.jpg` (looked at).
