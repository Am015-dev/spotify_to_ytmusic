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
| Variant for two: no custard points are lost in a two-player game |  | in: rule sheet read again: with two players nobody loses points; no exception for the variant. Corrected. | rules-test.js third table: two diners |
| Variant for two: Twin Sticks on the third table, and whether it can win |  | not public: sheet does not say; ours never uses them and never wins |  |

### Dipping Bowl promo (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dipping Bowl cards | 4 | 4 | in: test: rules-test.js x1 X1 | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The deck has 108 cards | adds: four Dipping Bowl cards join it | in | rules-test.js x1 X1 |
| Deal, passing, three rounds, player counts 2-5 | exception: no change found | in | rules-test.js x1 X2 |
| Cards score by their own set | adds: at round end a Dipping Bowl scores 4 if its owner has the most different card background colours on the table among all diners (diners without a bowl are compared too) | in | rules-test.js x1 X3 |
| Card colour has no meaning | adds: the background colour of each card now counts; the bowl's own colour counts too | in | rules-test.js x1 X3 |
| Custard Cups are kept to the end | exception: a Custard Cup counts as a colour only in the round it was played | in | rules-test.js x1 X6 |
| Ties are split (rolls, custard) | exception: tie for most colours: every tied bowl scores 4 | ours: promo card and sheet in none of eight mods read (27 Dec); the later stand-alone box card (picture) and rule book say 4 when tied, and several bowls score | rules-test.js x1 X4 |
| Each card scores | exception: each of several bowls with one diner scores 4 | ours: promo card and sheet in none of eight mods read (27 Dec); the later stand-alone box card (picture) and rule book say 4 when tied, and several bowls score | rules-test.js x1 X5 |
| Deck composition by card | exception: all 4 bowls are shuffled in at every player count; no other set-up change | ours: only the number of cards in the promo is public | rules-test.js x1 X1 |
| Card colours | adds: colours: nigiri and Fire Paste yellow, rolls red, prawn purple, fish green, bun blue, sticks teal, custard pink, the bowl orange | in: base colours read from card pictures; the bowl orange as on the same card of the later stand-alone box (card and tile pictures); the promo card itself is in none of eight mods read | rules-test.js x1 X3 |
| Printed variants | combination: with the third table, its counter is compared like a diner's | ours: no source found | rules-test.js x1 X7 |
