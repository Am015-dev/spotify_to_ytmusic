# Wildhaven: extras, independent check (23 Dec 2026)

By somebody who did not build them. The three extras (Sea Wing, Guests, New maps) are our own designs. The published boxes share only the idea, so the yardstick is our own card and rule text, held against the engine.

1. **Rows checked:** 31 rows marked in coverage.json. `tests/extras-check.js`, 45 checks: every sea animal and the hen played and its printed numbers read back; the seven extra sponsors; all ten twists, each with and without; six schools; both tanks; final cards and project; the powers of both maps on every space.
2. **Wrong and repaired (2), each with a test:**
   - The twist Quiet gate says "the first animal of each Animals action costs 2 less". The second one was 2 cheaper too. The older test only looked at the price shown, not at the money paid.
   - The rules book always showed Sea Wing, Guests and New maps, and gave the counts of the base box whatever was on. It now follows the game on the table (on the title: the switches).
3. **Wrong and open:** the script could not find the thing to tap in 7 of 128 choices (phone) and 4 of 150 (computer): partner-zoo task, bonus token, university, hand limit. There the move was made in code. Not settled whether the page or the script is at fault.
4. **Not in the game:** most cards of the published sea box, its real numbers, and maps 11 to 15. They stay "missing" or "not public" in coverage.json. Five rows of ours are not marked, because this check did not reach them: map outlines, release, rock and water beside a tank, moving in, red sizes.
5. **Mixes played:** all 8 that exist (none, each alone, every pair, all), so no random mixes were needed. 25 games each with 1, 2, 3 and 4 players = 800 games, 626,812 random legal moves. After every move: money, X-tokens, overlap, tanks, schools, twists, every card once, score, winner, nothing of a box that is off. No fault.
6. **In the page, by taps, 402x724 and 2048x1085** (`tests/extras-check-ui.js`): Play, then the switch: two touches for all three. On, off, kept after a reload; a running game keeps its extras. Rules book and table follow six mixes. Whole games by taps to the result with all extras, one at each size (`tests/sea-play.js`), with the exceptions of point 3; these two ran before the Quiet gate repair. A script tapped, not a person.

Pictures: `pics/wildhaven-extras-check.jpg` (looked at).
