# Perch & Plume: extra boxes, independent check (23 Dec 2026)

By somebody who did not build them. Sources read: the publisher's rule book of the Eastern box (pair map, big table, order of a round), a public card table linked from the publisher's fan page with every card's numbers and power, and its official rulings on single cards.

1. **Rows checked:**
   - All 527 added birds, one by one: homes, food, points, nest, eggs, wings, beak: all agree. Power text and colour: all 495 different texts agree in function.
   - 28 bonus cards: conditions, steps, points, ties: all agree. Pair map and big table against the book: all agree, the goal points of the big table too.
   - 57 general rulings and the notes on about 240 cards read; 16 of them, those no test covered yet, are tests now (`tests/box-rules.js` B232 to B247).
2. **Wrong and repaired, rules (6), each red before:**
   - The base bird that repeats a hunt in its row did not see the hunters of the added boxes.
   - A copied power could not be one that moves the bird to another row.
   - Nor one that gives the bird to a neighbour for 3 cards.
   - Nor one that repeats another bird of the row.
   - A bird that moves on with the cube: the cube still counted in the old row for "all 4 actions" and for powers that count cubes.
   - A freeze: moving eggs, when only one bird had room and that bird was picked to give one. Such a bird is no longer offered.
3. **Wrong and repaired, page:** rules pages of all boxes and "All cards" were there in every mix; both follow the mix now, before and in the game, and the goals of the pair map are listed. A switch was remembered only after a game was started; now at once. The page of the Southern Isles said nectar cannot be stored; that was wrong with other boxes.
4. **Wrong and open:**
   - A copied power that itself copies (copy of a copy) is still not offered: two such birds could go on for ever.
   - Wing widths of the 180 base birds are ours, inside the classes 30, 50, 65, 75 and 100 cm. Added powers ask for 40, 45, 49 and 110 cm, so a few base birds fall on the other side. Their beaks follow our pictures (103 right, 72 left; published 108 and 63).
   - The title is slow: about 3 seconds to show here without a graphics card, 13 and 26 on reloads in the same tab; the page published on 22 Dec needed 0.2. Not from this check: the branch before it is the same. The page published on 23 Dec 05:17 has it too. For the worker of the table.
   - On the phone the switches lie below the players: two touches, but a scroll between them. "Base box only" and "All extras" are at the top.
5. **Open questions, not changed:** friendly goal side for the five hummingbird goals and "room for eggs": our own values, no public ones found. The printed tiles of the hummingbird box were not seen by me, nor its solo cards.
6. **Mixes played** (`tests/extras-mix.js`): none, all, each alone, every pair, the modes, 100 random mixes with 2 games each, for 1 to 7 players: 1,331 games, 542,602 moves, 55 ties. Points, goal places, nectar, turns, eggs and leftovers of boxes that are off counted again by hand: 0 faults. Boxes off = the same game move for move.
7. **Real taps** at 402x724 and 2048x1085: `tests/extras-ui.js` 751 checks a size, 17 mixes, 0 faults: switches off and on, remembered in a new tab, a running game keeps its boxes, rules, card list, hint and score sheet follow the mix. `tests/box-taps.js`: 976 powers played by touch, 0 faults.
8. **Other tests:** box-rules 219, logic 184, rules 240 games pass. `box-play x5` sometimes says a rare card never came up in its short random run; no broken game. Quick gate 9 of 12: the three others ask for reference pictures that are not in the repo.
9. **Pictures:** `pics/perch-and-plume-extras-check.jpg`.
