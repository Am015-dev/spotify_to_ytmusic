# Doorkick Dungeon: rules check (10 Dec 2026)

Every basic rule of the base card game (2001 printing, current rules sheet), checked against public sources: the publisher's rules PDFs and 2010 change log, plus the earlier audit `games-src/rules-check/doorkick-dungeon.md`. "R n" means rule n in `RULES-CHECKLIST.md`. Each one is a single assertion in `logic-test.js` that runs the real engine.

Run the tests: `python3 build.py`, then with jsdom on NODE_PATH: `node logic-test.js` (202/202 pass), `node rules-test.js` (46/46), `node random-test.js 100` (the random-tapping seat must lose).

| Basic rule | Implemented | Tested |
|---|---|---|
| Setup: level 1, Human, no class, 4 door + 4 treasure cards, high roll starts | yes | R 1-7 |
| Kick open the door: a monster means a fight, a curse hits you, anything else goes to your hand | yes | R 8-10, 127 |
| No fight: loot the room OR look for trouble, never both, and neither after a fight | yes | R 11-15 |
| Charity: hand over 5 (Dwarf 6) goes to the lowest level; the lowest discards instead; dead heroes get nothing | yes | R 16-21, 111 |
| Charity tie: extras split as evenly as possible between tied players (**fixed today**) | yes | R 202 |
| Fight: level + worn items against monster level; must be strictly higher; Warrior wins ties | yes | R 22-28 |
| Fight bonuses: monster boosts, one-shots for either side, several monsters, "vs" bonuses | yes | R 33-41, 48-50 |
| No gear swaps, race or class plays during a fight; every player can interfere | yes | R 43-46 |
| Helping: one helper, adds level + items, bargains for treasure, may refuse; Elf helper levels up | yes | R 53-63, 126 |
| Level up: 1 per monster killed (2 for big ones); go-up-a-level cards; Level Heist | yes | R 29-32, 42, 113-117, 124-125 |
| Running away: 5+ on a die; Elf +1; item and monster modifiers; one roll per monster; won't-pursue levels | yes | R 64-78, 188 |
| Bad Stuff and death: keep level, race, class; others loot the body highest level first; new hero next turn | yes | R 66-69, 79-85 |
| Curses: when kicked or played from hand by anyone; every base curse effect; ward and blocking cards | yes | R 9, 128-152 |
| Selling: 1,000 gold per level, no change, never to level 10, not in a fight, own turn; Halfling double price once per turn | yes | R 99-110 |
| Items: slots (1 head, 1 armor, 1 foot, 2 hands), one Big (Dwarf any, Porter +1), race/class/sex limits, Loophole | yes | R 86-98, 112 |
| Races and classes: one each, Mixed Heritage / Double Major for two, drop at any time; every class power | yes | R 121-123, 172-189 |
| Monster specials and special cards (Wandering, Gone Fishing, Plus-One and the rest) | yes | R 153-171, 190-201 |
| Winning: level 10 only by killing a monster; selling, cards and Elf help stop at 9 | yes | R 51-52, 104-105, 114, 118, 124, 126 |
| Computer opponents play sensibly; random tapping loses | yes | `random-test.js`: random seat 0/100 (normal), 0/60 (hard), 3/80 (easy); the same seat played by the computer wins 23-28% |

## Kept as deliberate adaptations (documented in rules-notes.md)
- **Trading items between players:** not included. Cards still change hands through charity, looting and Mind If I Borrow That?. Adding it needs a trade screen, which is UI work outside this rules task.
- **Optional table rules** (listen at the door, shared victory): left out.
- **Out-of-turn plays** happen in fixed windows (each fight, start of each turn) instead of "any time". Same reason: no table talk.
- **Choosing automatically:** the order of run-away rolls and the items lost to "lose 1,000 gold" are picked for the player.
- **Halfling -1 to run away:** kept as printed in 2001. The publisher's 2010 change log confirms the original card had the penalty.
