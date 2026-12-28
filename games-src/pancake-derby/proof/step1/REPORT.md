# Pancake Derby, step 1
1. Holds: 16 spaces, 5 pancakes, 2 waffles, 6 dice, 20 leg tickets, 5 shake coins, 40 finish cards, 8 napkins, 8 partner cards, 80 coins. 100 % found, nothing guessed. Play starts: you and 3 rivals.
2. Sources: the rule book (6 pages, all read as pictures), photos of board, tickets and waffle die; photos of a second copy agree on ticket worth, card sets and the waffle die. The third copy was fetched but not read.
3. The rule book names no number of players; shop and database entries for this edition say 3 to 8 (one shop says 2 to 8). We take 3 to 8.
4. Tests: rules-test.js 68, 0 failed, among them the book's own leg example (9 coins). A fresh second reader (book, notes, tests only) found no wrong rule or number; one wording and five test gaps are repaired.
5. Exact leg chances: odds() counts all orders and faces: first, second, last, stops per space, race ends in this leg. A separate slow count agrees on three tables to 1e-9. About 35 ms with all dice inside.
6. Soundness: 200 random games at each of 3 to 8 seats: 0 errors, no endless game. About 5.4 legs a game, 75 to 100 turns among rivals.
7. Random player, 4 seats: 0 of 200 among Normal, 0 of 200 among Easy (gate: under 10 % and 20 %).
8. Careful player (our Hard), 4 seats among Normal: 36.9 % of 304 games (+-5.4), chance is 25 %. Easy among Normal: 7.5 % of 40.
9. Not proven: Hard's lead at other tables, 40 games each: 3 seats 34 % (chance 33), 6 seats 25 % (17), 8 seats 21 % (12.5), all +-13 to 15. No person has played yet.
10. Rivals get their seat's view only: no seed, no hidden colour (tested by swapping them). Slowest choice: Normal 156 ms, Hard about 600 ms with 4 games side by side: on a phone Hard should think in small steps.
11. Events: start, ticket, lay, bet (colour kept secret), partner, shake, waffle with why, move with riders and why, napkin, land alone / over / under, cross, pay with parts and why, legend, newleg, open, end.
12. Our choice where the book is silent: stacks and starter by lot; your own napkin is lifted before it is moved; the partner's best ticket is copied by itself. Coins are open to the rivals, as every payment is seen.
