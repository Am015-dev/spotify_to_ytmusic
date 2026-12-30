# rumpus-cup: what is in, what is missing (made by scripts/coverage.py)

### The base game (2022, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| What Play starts: 8 decks (you and 7 rivals), 7 rounds and a final | 1 | 1 | in | BOOK |
| Start decks of 6 cards | 8 | 8 | in | BOOK, PHOTO |
| Shore set, cards | 20 | 20 | in | BOOK, PHOTO |
| The Kitchen, cards | 40 | 40 | in | BOOK, PHOTO |
| The Orchestra, cards | 40 | 40 | in | BOOK, PHOTO |
| The Toy Box, cards | 40 | 40 | in | BOOK, PHOTO |
| The Attic, cards | 40 | 40 | in | BOOK, PHOTO |
| The Weather, cards | 40 | 40 | in | BOOK, PHOTO |
| The Garden, cards | 40 | 40 | in | BOOK, PHOTO |
| Stand-in cards: start 8, spare 8, extra 3 | 19 | 19 | in | BOOK, PHOTO |
| Trophies | 28 | 28 | in | BOOK, PHOTO |
| Plans, two-sided cards | 9 | 9 | in | BOOK, PHOTO |
| Rafts | 4 | 4 | in | BOOK, PHOTO |
| Bench places per seat | 6 | 6 | in | BOOK |
| Fans | 40 | 40 | in: pieces in the box; in play there is no limit, the book names none | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Five of six sets join the Shore |  | in | rules-test.js: five of six sets, Shore always |
| Plans: everybody meets everybody, one side each |  | in | rules-test.js: plan 2, 4, 6, 8 |
| Which pile and how many cards in each round |  | in | rules-test.js: what may be chosen |
| Draw 5, keep up to 2 or 1, or none |  | in | rules-test.js: draw 5, keep 2 / you may keep none |
| One swap per round from the same pile |  | in | rules-test.js: one swap |
| Extra card for a price when chosen |  | in | rules-test.js: card cloud, card chaser |
| Throw out any number; start cards leave the game |  | in | rules-test.js: throw out any number |
| Empty pile is made new |  | ours: The book reshuffles when its card tray is full; a tray has no number, so we do it when the pile is empty | rules-test.js: an empty pile is made new |
| Who starts a match |  | in | rules-test.js: who starts |
| Attack: effect, then compare, equal is enough, stop at once |  | in | rules-test.js: first card takes the raft |
| Order: knocked off, bench, takes the raft |  | in | rules-test.js: card fortune, card trombone |
| Six bench places, same name shares |  | in | rules-test.js: same name shares a place / six names fit |
| Lost: full bench or empty deck |  | in | rules-test.js: seven names do not fit / no more cards |
| Every card effect, one test each |  | in | rules-test.js: card ... |
| Winner takes the trophy, all cards come back |  | in | rules-test.js: winners take the trophy |
| The final of the best two, only throwing out before it |  | in | rules-test.js: the final |
| Ties: trophies, then highest trophy |  | in | rules-test.js: ties |
| Two decks: no final, 11 fans ahead wins |  | in | rules-test.js: two decks |
| Stand-in for an odd number, levels 1 to 3 |  | in | rules-test.js: stand-in levels, odd table |
| Alone: levels 4 and 5, extra cards, it keeps trophies |  | in | rules-test.js: stand-in levels, alone |
| Stand-in skips choices |  | in | rules-test.js: the stand-in skips |
