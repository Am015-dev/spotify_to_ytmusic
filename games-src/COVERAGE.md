# What is in, what is missing (made by scripts/coverage.py, do not edit by hand)

Things and rules: how many are in with the published number and function. A box is complete only when nothing is left in the other columns.

| Game | Box | Things in | Rules in | Part | Our own | Missing | Not public | State |
|---|---|---|---|---|---|---|---|---|
| via-tessera | The base game | 21 of 21 | 29 of 29 | 0 | 0 | 0 | 0 | complete |

## via-tessera

### The base game (2013, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Starting cards, 7 kinds for 5 players | 35 | 35 | in | LIST |
| Market deck I | 8 | 8 | in | LIST |
| Market deck II | 7 | 7 | in | LIST |
| Market deck III (3+ players) | 6 | 6 | in | LIST |
| Market deck IV (4+ players) | 5 | 5 | in | LIST |
| Market deck V (5 players) | 4 | 4 | in | LIST |
| Laurel, the 7-point end card | 1 | 1 | in | BOOK |
| Grand Governor tile | 1 | 1 | in | BOOK |
| Large map: cities with the capital | 31 | 31 | in | PHOTO |
| Large map: regions | 12 | 12 | in | PHOTO |
| Large map: roads | 44 | 44 | in | PHOTO |
| Large map: sea lanes | 35 | 35 | in | PHOTO |
| Small map: cities with the capital | 26 | 26 | in | PHOTO |
| Small map: regions | 11 | 11 | in | PHOTO |
| Small map: roads | 40 | 40 | in | PHOTO |
| Small map: sea lanes | 23 | 23 | in | PHOTO |
| City tokens (A 7, B 8, C 10, D 5) | 30 | 30 | in | PHOTO |
| Houses per player | 15 | 15 | in | BOOK |
| Carts and ships per player | 6 | 6 | in | BOOK |
| Storehouse spaces | 12 | 12 | in | BOOK |
| Player seats | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: one random token of its letter per city |  | in | rules-test.js: one token per lettered city |
| Set-up: each region gets a marker of its dearest good |  | in | rules-test.js: one token per lettered city; gauntlet base |
| Set-up: decks up to the number of players, I on top, 7 face up |  | in | rules-test.js: market: 15 / 21 / 26 / 30 cards |
| Set-up: 2 grain and 1 of each other good, 1 cart and 1 ship in the capital |  | in | rules-test.js: start goods; storehouse starts with 10 of 12 used |
| Start coins 5 to 9 in turn order; the tile starts with the last player |  | in | rules-test.js: coins 5 to 9 in turn order |
| Herald: all cards back, 1 coin per card over 3 |  | in | rules-test.js: Herald: 5 cards back = 2 coins |
| Herald: then 1 new cart or ship in the capital for 1 grain and 1 tool |  | in | rules-test.js: Herald colonist goes to the capital |
| Builder: steps = carts and ships on the map, freely shared |  | in | rules-test.js: Builder steps |
| Builder: roads for carts, lanes for ships, one piece per line, passing allowed |  | in | rules-test.js: cannot stop on an occupied line |
| Builder: house costs, coins times the houses there |  | in | rules-test.js: wine city with 1 house: 8 coins |
| Builder: one own house per city, none in the capital |  | in | rules-test.js: one house per player per city |
| Governor: a region with its good showing makes goods for all, 1 bonus good |  | in | rules-test.js: each house makes 1 |
| Governor: or 1 coin per coin shown, all markers flip back |  | in | rules-test.js: taxes |
| The coin side: 1 for cloth, 2 for all others |  | in | rules-test.js: tax coins: cloth 1, every other good 2 |
| Settler: new pieces in the capital or own cities, 1 grain and 1 tool each |  | in | rules-test.js: Settler places in the capital or own-house cities |
| Settler: or 5 coins and 1 per piece on the map |  | in | rules-test.js: Settler coins |
| Trader: 3 coins (5 if bought), then 2 kinds of goods at fixed prices |  | in | rules-test.js: trade at most 2 kinds |
| Envoy: the top card of any other pile, never an Envoy or an empty pile |  | in | rules-test.js: Envoy can copy the rival top card |
| Patron: up to 2 cards, printed cost and the extra of the place |  | in | rules-test.js: slot 7 costs two extra cloth |
| Censor: 1 card at its printed cost |  | in | rules-test.js: Censor pays only the printed cost |
| Makers: own houses of one good make 1 each |  | in | rules-test.js: Potter: only your brick houses produce |
| Grand Governor: double bonus good, then to the right; not for coins; must be used |  | in | rules-test.js: Grand Governor doubles the bonus good and passes on |
| Storehouse: nothing thrown away, the owner picks what comes in, no space left empty |  | in | rules-test.js: too many goods: the owner picks |
| End: last market card or 15th house takes the Laurel; one last turn each |  | in | rules-test.js: the other player gets exactly one more turn |
| Scoring of the six patrons |  | in | rules-test.js: Hearth; Eagle; Sickle; Wing; Shield; Owl values |
| Tie: holder of the tile, else the one it reaches next |  | in | rules-test.js: tie rule for more than 2 |
| Small map for 2 to 4 players, large map for 3 to 5 |  | in | rules-test.js: 2 players use the small map |
| Option: early scoring at the first Herald, 2 coins and 1 coin |  | in | rules-test.js: early scoring |
| Option: start without goods, 25 coins and up |  | in | rules-test.js: coins, no goods |
