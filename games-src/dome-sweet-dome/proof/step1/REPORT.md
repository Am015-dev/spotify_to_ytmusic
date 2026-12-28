# Dome Sweet Dome, step 1
1. Holds: all 200 cards of the box: 90 buildings (45 kinds), 25 favours, 25 house rules, 20 ideas, 20 helpers, 13 mishaps, 7 start cards. 100 % read, nothing missing, nothing guessed. Play starts: you and 3 rivals.
2. Sources: card pictures in English, a second reading of all cards in French, the 12-page rule book, 41 answers of a public question page (rulings of the designer are marked). No differences in cost, people, effect or copies.
3. Tests: rules-test.js 181, 0 failed; every card has one. A fresh reader compared 121 designs with the pictures: 0 wrong; the gaps found in notes and tests are closed.
4. Soundness: 200 random games at each of 1 to 5 seats: 0 errors, no endless game, all 90 plans in one place after every answer.
5. Random player, 4 seats: among Normal 0.6 % of 400 (gate: under 10 %), among Easy 1.0 %. With 2 seats: 4.8 % against Normal, 6.0 % against Easy.
6. Careful player (our Hard), 4 seats among Normal: 45 % of 200 (+-7), chance is 25 %. 3 seats: 56 % of 400. Easy among Normal 11 %, Normal among Easy 40 %. No person has played yet.
7. Length: about 93 cards of the Agenda, 65 to 75 answers per seat, 9 of 13 mishaps. The last mishap was reached in under 1 % of the games.
8. Alone: Hard reached the last mishap in 0 of 40 games, Normal in 1 of 400; usual score 9 to 10. Very hard as printed; not changed. The page should show the score, not only win or lose.
9. Rivals know only their seat's view (tested by swapping every closed card). Normal answers in under 25 ms, Hard up to 410 ms with four games running side by side: on a phone let Hard think in small steps.
10. Events for the slow show (G.ev, empty it with drain): start, flip, act, gain, drop, draw, discard, crate, spend, move, build, raze with people and crates, short, add (secret = show it closed), saved, echo, passed, out, shuffle, end. Gains and losses carry w = the card that caused them.
11. Our choice where the book is silent: order of abilities inside an action (never worse than another), last copy of an idea goes to the first to answer, an Echo Chamber cannot repeat another one.
12. Open for step 2: the Drawer of Ideas works at any time, so it adds an answer to many questions; a small button on the building is enough.
