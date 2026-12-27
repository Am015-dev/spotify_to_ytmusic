# Whisperwood, step 1
1. Holds: 6 tiles (108 hexes), 5 lands, 2 beast grounds, 8 landmarks, 23 clues (plain) / 48 (deep), 2 to 5 keepers, two-keeper rules, hint. Play starts: plain wood, 3 keepers, new puzzle.
2. Differs from the brief, on purpose: the six tiles are OUR layouts (same size and number). The printed tiles and set-up cards are somebody's authored content, so they were not copied from the mods; no mod was downloaded. coverage.json says "ours" for both, so gate A must decide on those two rows.
3. Puzzles: 2,000 tested: one lair, no useless clue, no clue twice. Mix: family first, then a clue, at most two of a family. NOT compared with the printed cards.
4. Rules: public summary of the book and the publisher's sheet for two. The full rule book PDF could not be fetched from the one address tried.
5. Tests: rules-test.js 105 checks, 0 failed (18 s). A second reader found no wrong rule, 10 gaps in notes and tests, all closed.
6. sim.js, 18 kinds of table, 200 games each: 0 errors, no endless game. Median turns: 2/3/4/5 keepers 10/11/13/15 (Normal, plain).
7. Random play wins: 3 keepers 1 % (Normal), 2 % (Easy); 2 keepers 4 % and 8 %.
8. Rivals get only a view (open table + own clue). Test: other clues, lair and seed swapped, same move every time. Easy forgets 45 % of the markers.
9. Levels lie far apart: Hard wins 97 % against two Normal, Easy 1 %. A first build of Hard won in 3 turns; it now weighs whole clue mixes only when 60 or fewer are left.
10. For the learner: ai.js why(view, hex), possible(view), clueSets(view); tested never to rule out the lair.
Open: tune the levels with people in step 2; pawn comes with the table.
