# kaiten-kitchen: what is in, what is missing (made by scripts/coverage.py)

### The base game (2013, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Playing cards in all | 108 | 108 | in: test: logic-test.js R1 | BOOK |
| Crispy Prawn | 14 | 14 | in: test: logic-test.js R1 | BOOK |
| Fish Slice | 14 | 14 | in: test: logic-test.js R1 | BOOK |
| Steam Bun | 14 | 14 | in: test: logic-test.js R1 | BOOK |
| Seaweed Roll, 2 icons | 12 | 12 | in: test: logic-test.js R1, 26 | BOOK |
| Seaweed Roll, 3 icons | 8 | 8 | in: test: logic-test.js R1, 26 | BOOK |
| Seaweed Roll, 1 icon | 6 | 6 | in: test: logic-test.js R1, 26 | BOOK |
| Sunset Nigiri | 10 | 10 | in: test: logic-test.js R1 | BOOK |
| Moon Nigiri | 5 | 5 | in: test: logic-test.js R1 | BOOK |
| Sun Nigiri | 5 | 5 | in: test: logic-test.js R1 | BOOK |
| Fire Paste | 6 | 6 | in: test: logic-test.js R1 | BOOK |
| Twin Sticks | 4 | 4 | in: test: logic-test.js R1 | BOOK |
| Custard Cup | 10 | 10 | in: test: logic-test.js R1 | BOOK |
| Rule sheet | 1 | 1 | ours: our own rules page and lessons, own words | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 5 diners; deal 10 / 9 / 8 / 7 cards |  | in | logic-test.js R2-5 |
| Three rounds |  | in | logic-test.js R6 |
| All pick one card in secret, then reveal together |  | in | logic-test.js R7-8 |
| Pass the rest to the left |  | in | logic-test.js R9-10 |
| A round ends when the last card is on the table |  | in | logic-test.js R11 |
| Crispy Prawn: 5 per pair |  | in | logic-test.js R15-18 |
| Fish Slice: 10 per set of three |  | in | logic-test.js R19-22 |
| Steam Bun: 1 / 3 / 6 / 10 / 15 |  | in | logic-test.js R23-24 |
| Most roll icons 6, second 3 |  | in | logic-test.js R25-26, 32-34 |
| Tie for most splits 6, rounded down, no second place |  | in | logic-test.js R27-29 |
| Tie for second splits 3, rounded down |  | in | logic-test.js R30-31 |
| Nigiri 1 / 2 / 3 points |  | in | logic-test.js R35-37 |
| A nigiri on Fire Paste is tripled; one nigiri per paste; an empty paste scores 0 |  | in | logic-test.js R38-44, 46 |
| Twin Sticks: on a later turn take two cards, then the sticks go back into the hand and pass on |  | in | logic-test.js R48-53, 55-57 |
| Only one Twin Sticks may be used in a turn |  | in | logic-test.js R51-55 |
| Round end: score, discard all but Custard Cups, deal the same number again from the rest |  | in | logic-test.js R13-14, 75 |
| Game end: Custard Cups most +6 (ties split, rounded down) |  | in | logic-test.js R60-64, 70 |
| Fewest Custard Cups, none included, lose 6 (ties split) |  | in | logic-test.js R65-68 |
| With 2 diners nobody loses custard points |  | in | logic-test.js R69 |
| All equal in Custard Cups: nobody scores |  | in | logic-test.js R71-72 |
| Cards left in the deck are ignored |  | in | logic-test.js R13 |
| Highest total wins; a tie goes to most Custard Cups |  | in | logic-test.js R76-78, 80 |
| Twin Sticks user calls out a phrase |  | ours: no spoken call on a screen; the pick is shown at the reveal |  |
| Nigiri is laid onto a waiting Fire Paste |  | in: placed automatically, oldest paste first | logic-test.js R38, R43 |
| Full tie after the custard tie-break |  | ours: sheet does not say; the win is shared | logic-test.js R79 |
| Variant: pass left in rounds 1 and 3, right in round 2 |  | in | game/variant-test.js (direction in round) |
| Variant for two: three hands of 9, the third kept face down as a draw pile |  | in | game/variant-test.js (3 hands of 9) |
| Variant for two: the controller draws the top card, then picks one card for their own table and one for the third |  | in | game/variant-test.js (the controller must serve the third table) |
| Variant for two: after the reveal the two players swap hands; control alternates; three rounds, normal scoring |  | in | game/variant-test.js (control changes) |
| Variant for two: no custard points are lost in a two-player game |  | part: MISMATCH TO CHECK: engine.js treats the third table as a third diner, so fewest cups lose 6; the sheet says no custard loss with two players and names no exception for this variant | game/variant-test.js |
| Variant for two: Twin Sticks on the third table, and whether it can win |  | not public: sheet does not say; ours never uses them and never wins |  |

### Dipping Bowl promo (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dipping Bowl cards | 4 | 0 | missing | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The deck has 108 cards | adds: four Dipping Bowl cards join it | missing |  |
| Deal, passing, three rounds, player counts 2-5 | exception: no change found | missing |  |
| Cards score by their own set | adds: at round end a Dipping Bowl scores 4 if its owner has the most different card background colours on the table among all diners (diners without a bowl are compared too) | missing |  |
| Card colour has no meaning | adds: the background colour of each card now counts; the bowl's own colour counts too | missing |  |
| Custard Cups are kept to the end | exception: a Custard Cup counts as a colour only in the round it was played | missing |  |
| Ties are split (rolls, custard) | exception: tie for most colours: sources disagree (each tied owner scores 4 / the 4 are split rounded down) | not public: searched publisher-style rules of the later standalone box, retailer pages and forum reports; the promo sheet itself was not found |  |
| Each card scores | exception: several Dipping Bowls with one diner: sources disagree (each scores / only one) | not public: same search |  |
| Deck composition by card | exception: how many bowls are shuffled in for each player count, and any set-up change | not public: only the number of cards in the promo (4) is public |  |
| Card colours | adds: which base cards share a background colour (needed to score) | not public: no written source found; needs a photo of the cards |  |
| Printed variants | combination: how the bowl counts for the third table in the two-player variant | not public: no source found |  |
