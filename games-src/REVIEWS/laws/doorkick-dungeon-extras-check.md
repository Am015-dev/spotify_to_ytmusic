# Doorkick Dungeon: extras, independent check (23 Dec 2026)

By somebody who did not build them. Five sets (Orcs, Songs, Saddle Up, Wild Things, Cellars) and the longer game. Most of their cards are our own designs, so the measure is the printed text of each card and our rules pages, read by a test that never looks at the numbers beside the text.

1. **Rows checked (10,379):**
   - The number of cards in each box: doors, treasures, 16 portals, 20 dungeons.
   - Every monster against 19 kinds of hero: plus and minus, undead, running, which levels it lets go.
   - Every mishap and curse on a bare hero and on an equipped one: levels, things, cards, class, hireling, death.
   - Every item: who may use it, its bonus for each race and class, against undead and level 10, running. Every steed, hireling, boost and potion. Every "do something" card with three results of the die.
   - All 20 dungeons alone and all 380 ordered pairs: monsters, treasure, running, Big items, cards in hand, last level, price of a level, helpers, Elves, "wear anything".
2. **Wrong and repaired (7):**
   - "-2 the next time you run away" (3 cards) went away after any fight. It stays until you run now.
   - Two curses for "your next fight" both counted, but only one left afterwards. Both leave now.
   - "Lose everything you wear below the waist" also took things you only carry, and spared the level you owe when you wear nothing there.
   - A hero who won because the Luggage Room closed could read "reaches level 10 by being a Dwarf". It says the true reason now.
   - The rules book had every page of every set, also with the base box only, and never changed. It follows the running game, or the switches on the title: pages, rows, letters and links.
   - On the phone the word "Hireling" stuck out of its empty box.
   - With the longer game on, the page "How you win" still said level 10. It says 20, and which levels need a kill.
3. **Wrong and open:** nothing known.
4. **Open questions (not changed):**
   - Songs, Saddle Up and Wild Things hold a few race and class cards of the sets before them, as the published boxes do. So an Orc can turn up with the Orc set off. Right by the card lists; the owner may want it otherwise.
   - "A weapon you hold" also means a shield, because both need a hand. No card of ours says which is right.
   - The numbers of most set cards are our own. I checked that they do what they say, not that they match a printed card.
5. **Mixes played:** all 64 mixes of the six switches and 100 random ones, 2 games each for 3, 4, 5 and 6 heroes: 928 games, 440,795 moves, the rules checked after each move; in half of the games 8 % random moves. Every game ended, no fault, no card of a set that is off.
6. **In the page, by taps, 402x724 and 2048x1085** (`munch/extras-check-ui.js`, 3,092 checks): each switch in two touches, kept after a reload; summary line and rules book in all 64 mixes; eight games dealt, saved, switches changed, loaded: each goes on with its own sets and the hint plays it to its end. A script tapped, not a person.
7. **Finished but off:** the longer game (Beyond Level Ten) is off at first, by its own rule: it is offered, not forced.

Own tests: `munch/extras-check-test.js` (`cards`, or `games 0` to `games 3` side by side), `extras-check-ui.js`. Older tests stay green: x-test 197 (one line changed: it wanted the curse gone without running), rules-test 58, logic-test 202, turn-test 14. Pictures: `pics/doorkick-dungeon-extras-check.jpg` (looked at).
