# perch-and-plume: what is in, what is missing (made by scripts/coverage.py)

### The base game (2019, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bird cards | 170 | 170 | in: tests/deck-mix.js | BOOK |
| Extra learner birds in newer printings (on top of the 170) | 10 | 10 | in | LIST |
| Learner guide cards for the first 4 turns | 4 | 0 | ours: our coached first game (coach.js) does this job; no test tag | LIST |
| Bonus cards | 26 | 26 | in: tests/deck-mix.js | BOOK |
| Round goal tiles, two-sided | 8 | 8 | in: logic-test.js R165 | BOOK |
| Round goals (tile sides) | 16 | 16 | in: tests/deck-mix.js | BOOK |
| Goal board sides (place points / 1 point each) | 2 | 2 | in: logic-test.js R114 R124 | BOOK |
| Player mats | 5 | 5 | in: rules-test.js (1 to 5 players) | BOOK |
| Action cubes (8 per player, 5 colours) | 40 | 40 | in: logic-test.js R12 | BOOK |
| Food dice | 5 | 5 | in: logic-test.js R2 R3 | BOOK |
| Food tokens | 103 | unlimited | ours: screen counters; the book says supply is unlimited | BOOK |
| Egg pieces | 75 | unlimited | ours: drawn eggs; the book says supply is unlimited | BOOK |
| Food types | 5 | 5 | in: logic-test.js R3 | BOOK |
| Nest types plus wild nest | 5 | 5 | in: tests/deck-mix.js | BOOK |
| Habitats | 3 | 3 | in: tests/deck-mix.js | BOOK |
| Card tray with face-up birds | 3 | 3 | in: logic-test.js R1 | BOOK |
| Dice feeder | 1 | 1 | in: logic-test.js R2 | BOOK |
| First player token | 1 | 1 | in | BOOK |
| Score pad | 1 | 1 | ours: live points table on the table and result screen | BOOK |
| Rule book and card appendix | 2 | 1 | ours: our own rules pages; what a power does stands on its card | BOOK |
| Solo rival action cards (plus 1 expert card) | 11 | 11 | in: every round section of the 11 cards as the printed cards show it (logic-test.js PHOTO) | photo |
| Solo rival summary and goal-count cards | 4 | 0 | ours: 2 summary and 2 goal cards; goal counts are in the engine | BOOK |
| Birds with power: no power | 6 | 6 | in: tests/deck-mix.js | LIST |
| Birds with power: all draw 1 from the deck | 4 | 4 | in: tests/deck-mix.js | LIST |
| Birds with power: all gain 1 food | 5 | 5 | in: tests/deck-mix.js | LIST |
| Birds with power: all lay 1 on a nest type, you 1 more on another bird | 3 | 3 | in: tests/deck-mix.js | LIST |
| Birds with power: store 1 seed | 5 | 5 | in: tests/deck-mix.js | LIST |
| Birds with power: seed from the feeder, keep it or store it | 6 | 6 | in: tests/deck-mix.js | LIST |
| Birds with power: egg from another bird for food | 5 | 5 | in: tests/deck-mix.js | LIST |
| Birds with power: any egg for 2 cards | 2 | 2 | in: tests/deck-mix.js | LIST |
| Birds with power: pay a food, tuck 2 from the deck | 5 | 5 | in: tests/deck-mix.js | LIST |
| Birds with power: draw 1 (tray or deck) | 1 | 1 | in: tests/deck-mix.js | LIST |
| Birds with power: draw, discard 1 at the end of the turn | 7 | 7 | in: tests/deck-mix.js | LIST |
| Birds with power: all take 1 die, you say who starts | 2 | 2 | in: tests/deck-mix.js | LIST |
| Birds with power: food from the supply | 4 | 4 | in: tests/deck-mix.js | LIST |
| Birds with power: food from the feeder (one or a choice of two) | 4 | 4 | in: tests/deck-mix.js | LIST |
| Birds with power: move the last bird of a row | 8 | 8 | in: tests/deck-mix.js | LIST |
| Birds with power: lay 1 on any bird | 4 | 4 | in: tests/deck-mix.js | LIST |
| Birds with power: lay 1 on this bird | 3 | 3 | in: tests/deck-mix.js | LIST |
| Birds with power: peek at the deck, tuck if small enough | 10 | 10 | in: tests/deck-mix.js | LIST |
| Birds with power: roll the dice outside the feeder, store | 12 | 12 | in: tests/deck-mix.js | LIST |
| Birds with power: fewest birds in a habitat gain | 3 | 3 | in: tests/deck-mix.js | LIST |
| Birds with power: repeat a power in the row (or a hunt only) | 3 | 3 | in: tests/deck-mix.js | LIST |
| Birds with power: trade 1 food | 1 | 1 | in: tests/deck-mix.js | LIST |
| Birds with power: tuck from hand, draw 1 | 9 | 9 | in: tests/deck-mix.js | LIST |
| Birds with power: tuck from hand, lay 1 here | 6 | 6 | in: tests/deck-mix.js | LIST |
| Birds with power: tuck from hand, gain food (one or a choice of two) | 4 | 4 | in: tests/deck-mix.js | LIST |
| Birds with power: pink: a rival plays in a habitat, gain food | 2 | 2 | in: tests/deck-mix.js | LIST |
| Birds with power: pink: a rival plays in a habitat, tuck from hand | 1 | 1 | in: tests/deck-mix.js | LIST |
| Birds with power: pink: a rival gathers a rodent, store 1 | 1 | 1 | in: tests/deck-mix.js | LIST |
| Birds with power: pink: a rival lays eggs, lay 1 on another nest of a type | 5 | 5 | in: tests/deck-mix.js | LIST |
| Birds with power: pink: a rival hunt succeeds, take 1 die | 3 | 3 | in: tests/deck-mix.js | LIST |
| Birds with power: draw 2 | 2 | 2 | in: tests/deck-mix.js | LIST |
| Birds with power: 2 bonus cards, keep 1 | 15 | 15 | in: tests/deck-mix.js | LIST |
| Birds with power: cards for all, you get 2 | 1 | 1 | in: tests/deck-mix.js | LIST |
| Birds with power: gain 3 of a food | 2 | 2 | in: tests/deck-mix.js | LIST |
| Birds with power: gain all of a food in the feeder | 2 | 2 | in: tests/deck-mix.js | LIST |
| Birds with power: lay 1 on each nest of a type | 4 | 4 | in: tests/deck-mix.js | LIST |
| Birds with power: play a second bird (a named row, or this row) | 10 | 10 | in: tests/deck-mix.js | LIST |
| Bonus cards by nest type | 4 | 4 | in: logic-test.js R166 | BOOK |
| Bonus cards by food eaten | 6 | 6 | in: tests/deck-mix.js | BOOK |
| Bonus cards by habitat (one-habitat birds, fewest row) | 4 | 4 | in: tests/deck-mix.js | BOOK |
| Bonus cards by eggs on birds | 2 | 2 | in: logic-test.js R134 R161 | BOOK |
| Bonus cards by size, value, power and hand | 6 | 6 | in: tests/deck-mix.js | BOOK |
| Bonus cards by words in bird names | 4 | 4 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 3 face-up birds, feeder rolled, 4 goals from 4 different tiles on random sides |  | in | logic-test.js R1 R2 R4 R165 |
| Set-up: 5 birds, 1 of each food, 2 bonus cards; keep birds+food = 5 and 1 bonus card |  | in | logic-test.js R5 R6 R7 R8 R9 R10 R11 |
| First player is chosen at random |  | in | tests/table-play.js pc full (default is random) |
| 4 rounds with 8, 7, 6, 5 actions per player |  | in | logic-test.js R12 R13 |
| One of four actions per turn, clockwise; players without cubes are skipped |  | in | logic-test.js R14 R15 R16 R17 |
| Play a bird: matching habitat, leftmost space, at most 5 per row |  | in | logic-test.js R19 R20 R21 R22 |
| Egg cost by column 0,1,1,2,2, eggs from any of your birds |  | in | logic-test.js R23 R24 R25 R26 R27 |
| Food cost from your supply: exact, either-or, any, none; cached food cannot pay |  | in | logic-test.js R28 R29 R30 R31 R33 R34 |
| Any 2 food count as 1, only when playing a bird |  | in | logic-test.js R32 |
| Playing a bird uses only its when-played power and no row powers |  | in | logic-test.js R35 R36 R37 |
| Forest: food by birds in row 1,1,2,2,3,3; 1 die per food; a two-food die gives one of them |  | in | logic-test.js R40 R41 R42 R43 |
| Grassland: eggs 2,2,3,3,4,4, within egg limits, extra eggs are lost |  | in | logic-test.js R55 R56 R57 R58 R59 |
| Wetland: cards 1,1,2,2,3,3 from tray or deck; no hand limit; tray refills at turn end |  | in | logic-test.js R63 R64 R65 R68 R70 |
| Row trades: 1 card for +1 food, 1 food for +1 egg, 1 egg for +1 card, optional, at most one |  | in | logic-test.js R170 |
| Row trade is taken after the row gain |  | in | logic-test.js R170 |
| Empty feeder is rerolled; one face showing may be rerolled before gaining; two-food face is its own face |  | in | logic-test.js R48 R49 R50 R51 R52 R53 R76 |
| Food and eggs are unlimited and public |  | in | logic-test.js R54 |
| Hands may be private or public; other supplies are public |  | ours: a rival hand stays hidden, which the book allows |  |
| Empty deck: shuffle the discards |  | in | logic-test.js R69 |
| Brown powers right to left in the used row |  | in | logic-test.js R71 R72 R73 |
| Every bird power is optional |  | in | logic-test.js R172 R173 |
| When-played powers fire once and never again |  | in | logic-test.js R36 R101 |
| Between-turns powers: once between your turns, never on your own turn |  | in | logic-test.js R102 R105 R106 R107 R108 |
| A bird that moves into a habitat does not count as played for between-turns powers |  | in | logic-test.js R175 |
| Several between-turns powers on one hunt resolve in turn order left of the hunter |  | in | logic-test.js R176 |
| A power that reads a nest type also matches the wild nest |  | in | logic-test.js R177 |
| Food stored on a bird is worth 1 point and cannot be spent |  | in | logic-test.js R34 R78 |
| Round end: remove cubes, score goal, replace tray, pass first player |  | in | logic-test.js R109 R110 R111 R112 |
| Place goals 4/1/0, 5/2/1, 6/3/2, 7/4/3; ties add places and split rounded down; need at least 1 |  | in | logic-test.js R114 R115 R116 R117 R118 R119 R120 R121 R122 R123 |
| Friendly goal side: 1 point per item, at most 5 |  | in | logic-test.js R124 R168 |
| Goal counting: birds in row, eggs in row, nests with an egg, eggs in nest, egg sets, all birds; wild nest counts |  | in | logic-test.js R125 R126 R127 R128 R129 R167 |
| Bonus cards are scored at game end only; ties for fewest row still score |  | in | logic-test.js R135 |
| Size bonus cards: 30 cm counts as small, exactly 65 cm does not count as large |  | in | tests/deck-mix.js |
| Final score: birds, bonus, goals, 1 per egg, stored food and tucked card |  | in | logic-test.js R136 R137 R138 |
| Tie: most unused food, else shared win |  | in | logic-test.js R139 R140 |
| 2 to 5 players |  | in | rules-test.js |
| Solo: you always start; rival takes one turn per action and loses one card after rounds 1-3 |  | in | logic-test.js R141 R142 |
| Solo rival actions: play by its bonus card (highest value, else hidden), draw clears the tray, take all dice of one face by key, lay eggs, add or remove goal cube, wake your pink powers |  | in | logic-test.js R179 R180 R181 R182 |
| Solo rival bonus card is drawn from cards about bird cards themselves |  | in | logic-test.js R143 R183 |
| Solo scoring: hidden birds 3/4/5 by level, eggs 1 each, goal base value plus cubes, birds-in-row capped at 5 |  | in | logic-test.js R144 R145 |
| Solo: what the rival gets or gives when your power involves other players | : the rival takes no part in brown powers, gains nothing and loses every comparison | in | logic-test.js R184 |
| Solo tie: rival wins if it holds more tokens than your unused food |  | in | logic-test.js R178 |

### Old World birds (2019, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bird cards | 81 | 81 | in | BOOK |
| Bonus cards | 5 | 5 | in | BOOK |
| Goal tiles, two-sided (10 goals) | 5 | 5 | in | BOOK |
| Egg pieces, new colour | 15 | unlimited | ours: drawn eggs in the colours of the base game; no limit in the rules | BOOK |
| Food tokens | 38 | unlimited | ours: screen counters | BOOK |
| Solo rival cards (2 of them solo-only bonus cards) | 4 | 4 | in: the box holds 2 solo-only bonus cards (B38) and 2 goal-count cards (logic-test.js PHOTO); its rule book names no other solo cards | BOOK |
| Solo goal-count cards | 2 | 2 | in: all four rounds as printed (logic-test.js PHOTO) | photo |
| Reference tile | 1 | 1 | ours: our rules pages say the same | BOOK |
| Score pad (multiplayer and solo sides) | 1 | 1 | ours: the live points table has the extra lines | BOOK |
| Storage tray with lid | 1 | 0 | ours: box part, no play function | BOOK |
| Goals: food in supply; bird cards in hand; birds worth over 4; birds without eggs; birds in fullest row | 5 | 5 | in | BOOK |
| Goals: full columns; brown birds; white or powerless birds; birds with tucked cards; food in bird costs | 5 | 5 | in | BOOK |
| Bonus: birds costing 3 food (2-3 birds 3 pts, 4+ 6 pts) | 1 | 1 | in | BOOK |
| Bonus: birds with tucked cards (4-6 birds 3 pts, 7+ 6 pts) | 1 | 1 | in | BOOK |
| Bonus: per power colour in one row, powerless counts as white | 1 | 1 | in | BOOK |
| Bonus: columns holding 3 different power colours | 1 | 1 | in | BOOK |
| Bonus: birds of two or more habitats (4-5 birds 4 pts, 6+ 7 pts) | 1 | 1 | in | LIST |
| How many birds carry each new power | card table | card table | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Round end | adds: New round-end power colour (teal), used after the last turn of a round and before the goal is scored | in | tests/box-rules.js B1 |
| Round end order | adds: Round-end powers resolve in player order from the round starter; one owner picks the order of their own | in | tests/box-rules.js B1 B2 |
| Between-turns powers react to other players | exception: Round-end powers never trigger between-turns powers | in | tests/box-rules.js B3 |
| Cubes move to the left end and are removed at round end | replaces: Action cubes stay in their rows until round end because some powers count them | in | tests/box-rules.js B4 |
| Either goal side may be chosen | exception: Friendly goal side is not recommended: some new goals do not work with it | in | tests/box-rules.js B231 |
| Set-up | adds: New birds, bonus cards, goals, eggs and food are shuffled in; no other set-up change; 4 goals still drawn | in | tests/box-rules.js B5 |
| One deck | adds: New birds alone are enough for a game of 1 to 3 | in | tests/box-rules.js B6 |
| Food cost is paid from the supply | exception: Some costs carry a mark: when played you may tuck hand cards instead of paying each food; counts as a tuck and as a successful hunt | in | tests/box-rules.js B7 |
| Birds go on the leftmost empty space | adds: Hunter may be placed on top of your own bird instead of paying (no food, no eggs); covered bird becomes a tucked card, its eggs are lost, its tucks stay | in | tests/box-rules.js B8 |
| One bird per space | exception: Wide bird lies sideways over 2 spaces and pays the lower egg cost; next bird goes to the right; in column 5 it is played normally without this | in | tests/box-rules.js B9 B10 |
| Goal counting | adds: Sideways bird is one bird for bird-count goals but fills two spaces for full-column goals | in | tests/box-rules.js B11 |
| Each bird counts once | exception: Some birds count twice toward the round goal (bird counts only, not eggs, not bonus or final points) | in | tests/box-rules.js B12 |
| One bird per action | adds: Play a second bird after discarding 1 named food; or at round end after using all 4 actions; a when-played or round-end power of that bird fires | in | tests/box-rules.js B13 B14 |
| Bonus card powers draw 2 keep 1 | adds: Draw a new bonus card then gain food, lay an egg or draw a card; or draw 3 keep 1 | in | tests/box-rules.js B15 B16 |
| Supplies are your own | adds: Steal 1 food from another player (keep or store it); the victim takes 1 die from the feeder | in | tests/box-rules.js B17 |
| Food powers | adds: Take any die and get a supply food; reset the feeder then gain; take all of one food; gain a food type already gained this turn | in | tests/box-rules.js B18 B19 B20 B21 |
| Pink powers | adds: Between turns: take a named die at the end of a rival's gain-food turn | in | tests/box-rules.js B22 |
| Stored food cannot be spent | exception: Store supply food on several chosen birds; some stored food may be spent later and does not count as supply for goals | in | tests/box-rules.js B23 B24 |
| Food powers | adds: Round end: reset feeder and take all of a food; store food per unit a chosen player holds | in | tests/box-rules.js B25 |
| Egg powers | adds: Eggs: per cubes of another player on a row; per other bird of yours; on each bird of an egg-free row; on each bird in this column; pay food for 2 eggs; dice roll for an egg | in | tests/box-rules.js B26 B27 |
| One nest type per bird | adds: Some birds' nests count as two named types | in | tests/box-rules.js B28 |
| Draw powers | adds: Cards: discard the whole tray, refill and draw 1; draw a tray card that lives in a named habitat; you draw 2 and others 1 from deck | in | tests/box-rules.js B29 B30 B31 |
| Draw powers | adds: Draw 1 per empty space in this row, keep 1 at end of turn; kept apart and unusable that turn | in | tests/box-rules.js B32 |
| Flock powers | adds: Tucks: behind several chosen birds; behind 1-3 birds of a row then draw 1; up to 3 at round end drawing as many; draw 2 tuck 1 keep 1; discard up to 5 food to tuck as many | in | tests/box-rules.js B33 B34 |
| Flock powers | adds: Round end: tuck per cubes a chosen player has on a row and draw as many | in | tests/box-rules.js B35 |
| Pink triggers | adds: Between turns: react to any rival tuck by tucking from deck, or from hand and drawing at end of turn | in | tests/box-rules.js B36 |
| A dice hunt stores at most 1 | adds: Hunt: roll the dice outside the feeder and store as many fish as show | in | tests/box-rules.js B37 |
| Solo rival set-up | adds: Solo: two solo-only bonus cards and two new goal-count cards | in | tests/box-rules.js B38 B39 |
| Solo rival has no food | exception: Solo: stealing works only if the rival has a cube on the current goal; round-end "another player" counts equal its goal cubes | in | tests/box-rules.js B40 |
| Base word lists | adds: Name-word bonus cards gain words (place, body and colour words of the new birds) | in | tests/box-rules.js B41 |
| Round end order | combination: With x2: round-end powers come first, then unused nectar is thrown away, then the goal | in | tests/box-rules.js B85 |

### Southern Isles (2020, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bird cards | 95 | 95 | in | BOOK |
| Bonus cards | 5 | 5 | in | BOOK |
| Goal tiles, two-sided | 4 | 4 | in | BOOK |
| New player mats (replace the old ones) | 5 | 5 | in | BOOK |
| New food dice (replace all 5) | 5 | 5 | in | BOOK |
| Nectar tokens | 69 | unlimited | ours: screen counters | BOOK |
| Egg pieces, new colour | 15 | unlimited | ours: drawn eggs in the colours of the base game; no limit in the rules | BOOK |
| Solo rival cards | 7 | 7 | in: the extra action card is in (B84) and the goal counts of all rounds (logic-test.js PHOTO); the two nectar cards are in as printed (tests/box-rules.js B84, B84a, B84b); the 2 helper cards are in (token values and giving things away, B84c) | LIST |
| Reference tile | 1 | 1 | ours: our rules pages say the same | BOOK |
| Score pad | 1 | 1 | ours: the live points table has the extra lines | BOOK |
| Bonus: sets of all 4 nest types (1 set 3 pts, 2 sets 8) | 1 | 1 | in | BOOK |
| Bonus: columns with matching nests (pair 1, trio 3) | 1 | 1 | in | BOOK |
| Bonus: run of rising or falling wing widths in one row, one card per row (3 birds 3, 4 birds 5, 5 birds 8) | 3 | 3 | in | BOOK |
| Goals: beak left, beak right, cubes on play-a-bird, no goal | 4 | 4 | in | BOOK |
| Goals: grubs, berries and seeds, rodents and fish in bird costs, birds worth 3 or less | 4 | 4 | in | LIST |
| Die faces of the new dice | 6 | 6 | in | LIST |
| Row yields and trades on the new mats | 15 | 15 | in | LIST |
| How many birds carry each new power | card table | card table | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 5 food types | adds: Nectar is a sixth food; new dice include it | in | tests/box-rules.js B51 |
| Set-up | adds: Set-up: new dice and mats, nectar to supply; after keeping the usual 5 items every player also gets 1 nectar | in | tests/box-rules.js B52 |
| Food must match | adds: Nectar is wild for playing birds, "any food" abilities and row trades | in | tests/box-rules.js B53 |
| Nectar is wild | exception: Nectar is not wild where a power names a food | in | tests/box-rules.js B54 |
| Any food | exception: The any-food symbol always includes nectar; two ravens may be removed if too strong | in | tests/box-rules.js B53 |
| 2 for 1 when playing | adds: Some birds cost nectar; 2 other food may pay for it | in | tests/box-rules.js B55 |
| 2 for 1 trade | exception: Nectar cannot be traded 2 for 1 away | in | tests/box-rules.js B55 |
| Spent food returns to the supply | adds: Spent nectar goes to the spent space of the row where it was used (not nectar that never entered your supply) | in | tests/box-rules.js B56 |
| No limit and no decay | exception: Unused nectar in your supply is thrown away at every round end; cached and spent nectar stay | in | tests/box-rules.js B57 |
| Final score | adds: Game end: per row most spent nectar 5 points, second 2; at least 1 needed; ties split rounded down | in | tests/box-rules.js B58 |
| Base player mats | replaces: New mats: forest and wetland columns 2 and 4 let you pay 1 food to reset the feeder or the tray, before taking | in | tests/box-rules.js B59 B60 |
| Base player mats | adds: New mats may be used without the rest of this box | in | tests/box-rules.js B61 |
| Game ends after round 4 goal | adds: Game-end powers (yellow) fire once after round 4 is fully done, in any order, no between-turns triggers | in | tests/box-rules.js B62 |
| Wing width numbers | exception: Flightless birds: wing width is wild for hunts and wing width bonus cards | in | tests/box-rules.js B63 |
| Bird positions | adds: "Adjacent" means directly left, right, above or below | in | tests/box-rules.js B64 |
| 8,7,6,5 actions | exception: No-goal tile: nothing is scored and the cube is kept, so later rounds have one more turn | in | tests/box-rules.js B65 |
| Food powers | adds: Shared powers: all gain food (you extra); all may give an egg for nectar; you and one rival gain the same | in | tests/box-rules.js B66 B67 |
| Food powers | adds: Spend food for nectar or supply food; copy the neighbour's food by taking it from supply; take all seed and deal half out | in | tests/box-rules.js B68 B69 B80 |
| Feeder reset only when empty or one face | adds: Reset the feeder first, then take or store food (several hunters and one-of-three choices) | in | tests/box-rules.js B70 |
| Food powers | adds: When played: reset the feeder and gain 1 of each type shown | in | tests/box-rules.js B71 |
| Draw powers | adds: Cards: give a rival an egg to draw 2; both draw; draw 2 give 1; discard eggs to draw as many; draw a tray bird of a nest type after resetting or refilling | in | tests/box-rules.js B72 B73 |
| Egg powers | adds: Eggs: both lay; discard food for up to 2 or for as many eggs; lay on an adjacent bird; lay on each bird of a row, nest type or wing width class | in | tests/box-rules.js B66 B73 |
| Pink powers | adds: Between turns: lay on a small bird or on itself when a rival lays eggs; take food when a rival gains food | in | tests/box-rules.js B74 |
| Flock powers | adds: Tucks: rival resets the feeder so you tuck 2; pay food to tuck; tuck then others gain or lay; tuck smallest tray bird; turn eggs into double tucks; tuck behind each bird of a row | in | tests/box-rules.js B75 |
| Discards stay unused until the deck is empty | adds: Peek at 3 cards or draw 2 from the shuffled discard pile and keep or tuck | in | tests/box-rules.js B76 |
| Hunt powers | adds: New hunts: by food in cost, by habitat, by wing width over or under a limit, 5 discarded cards counted for fish | in | tests/box-rules.js B77 |
| Draw 2 keep 1 | adds: Bonus powers: swap a bonus card, draw many keep 1 or 2, take from discarded bonus cards | in | tests/box-rules.js B78 |
| Repeat powers use your own row | adds: Copy a brown power from the neighbour's row | in | tests/box-rules.js B79 B91 |
| Supplies are your own | adds: Give a rival food to lay 2 eggs or take 2 food | in | tests/box-rules.js B80 |
| Birds go on empty spaces | adds: When played: replace one of your birds (no egg cost) and gain eggs and food | in | tests/box-rules.js B81 |
| One bird per action | adds: Play another bird with a food discount or ignoring eggs; at game end play one more bird | in | tests/box-rules.js B82 |
| Final score | adds: Game end: store food from supply, discard eggs across a row and column to store food | in | tests/box-rules.js B83 |
| Base word lists | adds: Name-word bonus cards gain new words | in | tests/box-rules.js B41 |
| Solo rival | adds: Solo gets 7 extra cards and its own rules | part: nectar in the rows and one more card are in; the rest of the solo booklet could not be read | tests/box-rules.js B84 |
| Round end order | combination: With x1: round-end powers, discard nectar, score goal, remove cubes, new tray, then game-end powers or pass first player | in | tests/box-rules.js B85 |
| One deck | combination: Old decks mix with this one or any two decks may be chosen; all are balanced for base bonus cards | in | tests/box-rules.js B5 B6 |

### Eastern birds, pairs and big table (2022, on by default (6 and 7 players in the choice of players); the pair map is a choice for 1 or 2, off): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bird cards | 90 | 90 | in | LIST |
| Bonus cards (11 new; 3 are reprints of the base name-word cards, which already carry all words) | 11 new, 3 reprints | 11 new, 3 reprints | in | LIST |
| Pair map with big-table goal board on the back | 1 | 1 | in | LIST |
| Pair-mode goal tiles | 6 | 6 | in | LIST |
| Pair-mode map tokens (15 each) | 30 | 30 | in | LIST |
| Big-table turn dial | 1 | 1 | ours: the page moves the turn on; no dial is drawn (B122 B123) | LIST |
| Food dice | 5 | 5 | in | LIST |
| Dice feeder | 1 | 1 | in | LIST |
| Card tray | 1 | 1 | in | LIST |
| Player mats | 2 | 2 | in | LIST |
| Action cubes | 16 | one set each | ours: cubes for 7 players | LIST |
| Egg pieces | 30 | unlimited | ours: drawn eggs | LIST |
| Food tokens | 81 | unlimited | ours: screen counters | LIST |
| First player token | 1 | 1 | in | LIST |
| Reference tile | 1 | 1 | ours: our rules pages | LIST |
| Score pad | 1 | 1 | ours: the live table has a line for the map | LIST |
| Pair-mode learner guides | 2 | 0 | ours: one hint when the map first lies there and a rules page; no guided game on the map | LIST |
| Solo rival cards | 10 | 4 | part: 4 of the 10 were seen: equal to our base cards. The other 6 are only inferred to be equal. The rival plays with the base cards | BOOK |
| Solo-only pair-mode card | 1 | 1 | in: in the deck on the pair map, all four rounds as printed (tests/solo-printed.js) | PHOTO |
| Solo-only bonus cards | 2 | 2 | in | BOOK |
| Solo summary cards | 3 | 0 | ours: the rules page of the Flock | BOOK |
| Solo tracker cards (round and map) | 2 | 0 | ours: kept by the page; the map card chooses corner, kind and habitat as printed in all four rounds (tests/solo-printed.js) | PHOTO |
| The pair-mode goals and map spaces | 12 goals, 36 spaces | 12 goals, 36 spaces | in | LIST |
| New bonus card conditions and how many birds carry each power | card table | card table | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base box needed | adds: This box plays alone for 1-2, or mixes with base and other boxes | in | tests/box-rules.js B101 |
| Set-up goal tiles | replaces: Pair mode (exactly 2): 4 of 6 pair goals replace the 4 goal tiles | in | tests/box-rules.js B103 |
| Play a bird | adds: Pair mode: each player covers the 15 bird spaces with map tokens; playing a bird places one on a free map space | in | tests/box-rules.js B104 |
| Play a bird | adds: Map space must match the row's region and one of: nest type (wild nest fits), a food actually spent (2-for-1 counts as the food needed), wing width 50 cm or more / under 50 | in | tests/box-rules.js B104 B105 |
| Feeder and tray resets | adds: One token per space; if you cannot or will not place, use the reset space; later you may take it back to reset tray or feeder | in | tests/box-rules.js B106 B107 |
| Gains come from actions | adds: Some spaces give an egg, a card or a die when used | in | tests/box-rules.js B108 |
| Place goals | replaces: Pair goals: only the leader scores; second scores 0 and takes the first-player token next round; on a tie both score and the token goes to the one without it | in | tests/box-rules.js B109 B110 |
| Final score | adds: Game end: 1 point per token in your largest connected group on the map | in | tests/box-rules.js B111 |
| One token per bird | combination: With x1: double-counting birds place 2 tokens on different spaces | in | tests/box-rules.js B113 |
| Sets mix freely | exception: Pair goals are only for pair mode; any birds and bonus cards may be used with it; pair mode is optional at 2 | in | tests/box-rules.js B103 B115 |
| 1-5 players | adds: Big table (6-7): two groups (3+3 or 3+4), fixed for the game, seats set by the dial | in | tests/box-rules.js B121 |
| One deck, tray, feeder | replaces: Each group has its own half deck, tray and feeder with 5 dice (with x2: 2 new dice and 3 old per feeder) | in | tests/box-rules.js B121 B126 B128 |
| Turns clockwise | replaces: Two players take turns at once; the dial moves when both finish | in | tests/box-rules.js B122 |
| Two active players | exception: 7 players: in rounds 2 and 4 one player takes a last turn alone, and paired turns resolve one after the other | in | tests/box-rules.js B123 |
| Pink powers | exception: Pink powers never fire for an active player but any active player can trigger them | in | tests/box-rules.js B124 |
| All players | exception: All-player powers affect the whole table, the other active player after their turn; dice and tray powers only your group | in | tests/box-rules.js B125 B126 |
| Goal ties skip places | replaces: One bonus deck without the person-name card; shared goal board on the back of the map; goal ties are friendly (next place still paid) | in | tests/box-rules.js B127 |
| Big-table goal board points |  | in | tests/box-rules.js B127 |
| Base word cards | replaces: Name-word bonus cards are reprinted with fuller text; leave out the base person-name card when mixing | in | tests/box-rules.js B129 |
| Power kinds | adds: New power shapes: players may pay, discard, tuck or store to join your power; give a card to draw; others keep a drawn card only if it matches; borrow another player's bonus cards or a power from a tray bird | in | tests/box-rules.js B131 B133 B134 B135 B137 |
| Solo rival | adds: Solo: rival plays both board types, places pair tokens by map order, gets tokens when your power gives it something; at end 1 egg per 5/4/3 tokens by level | in | tests/box-rules.js B143 B144 |
| Solo rival | adds: Solo variant: rival hoard tokens per resource (other weights) instead of the token store | in: the per-kind token values are used when the nectar box is on, the flat ones without it | tests/box-rules.js B143 B84c |
| Unused nectar is discarded | combination: With x2: nectar may be stored where a bird stores any food and is not thrown away | in | tests/box-rules.js B145 |

### Guest painters pack (2023, art only, nothing to switch): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Alternate-art bird cards (same rules as existing birds) | 255 | 0 | ours: only other pictures; every picture of ours is our own | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Card art | replaces: Only the pictures change; each card plays exactly like the bird it shows | ours: our pictures are our own, so this box may stay out |  |

### Six region promo packs (2025, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Region promo packs | 6 | 6 | in: one switch for all six | LIST |
| New birds (25 per pack) | 150 | 150 | in | LIST |
| Clarification cards (2-3 per pack) | not public | 0 | not public: exact number per pack not listed; our rules page and the card texts say it | FORUM |
| Powers and numbers on the 150 birds | card table | card table | in: counted line by line against a public card table (tests/box-mix.js); 2 stored any-food tokens are kept as seed | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One deck | adds: Each pack is shuffled into the bird deck; bonus cards and set-up unchanged | in | tests/box-rules.js B177 |
| Hunt powers | adds: Discard the top card and store food if its cost holds that food | in | tests/box-rules.js B196 B197 |
| Bonus cards score at game end | adds: When played: draw and discard 3 bonus cards; one may be scored at once as stored seed equal to its points | in | tests/box-rules.js B218 |
| Birds are played from hand | adds: When played: play another bird in the row from the tray | in | tests/box-rules.js B223 |
| One action per turn | adds: A power runs the whole row action of its habitat again, brown powers included | in | tests/box-rules.js B222 |
| Bonus cards are yours | adds: When played: draw 2 bonus cards, then everyone passes one to the left | in | tests/box-rules.js B217 |
| Discards are dead | adds: Some birds use the bird and bonus discard piles; one tucks a brown bird and uses it at once | in | tests/box-rules.js B193 B200 B187 |
| Whether a "fruit or nectar" cost must be paid with nectar when nectar is in play |  | not public: open question in a review; here either food pays |  |
| Supply food pays costs | adds: Food stored on some birds may be spent: to play a bird (as any food), for powers, while an egg lies there, or any time | in | tests/box-rules.js B179 B180 |
| Round goal | exception: When played: the goal of this round is taken away; nobody scores it and everyone has 1 turn more in the rounds that follow | in | tests/box-rules.js B220 |
| Bonus cards score at game end | adds: One bonus card may lie open and score for every player; one bird counts twice for each bonus card that it fits | in | tests/box-rules.js B216 B229 |
| Between-turns powers | adds: New triggers: a rival trades for one more, draws bonus cards, stores food, gains a named food, tucks behind a flocking bird | in | tests/box-rules.js B204 B205 B206 B207 B210 |

### Southern Garden hummingbirds (2026, on by default; playing without the hummingbirds or a shorter game are choices, off; 6 and 7 players play without the hummingbirds): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bird cards (89 of them work without the small birds) | 111 | 111 | in | BOOK |
| Hummingbird mini cards | 40 | 40 | in | LIST |
| Shared garden board | 1 | 1 | in | LIST |
| Player mat overlays | 5 | 5 | in | LIST |
| Hummingbird track boards | 5 | 5 | in | LIST |
| Track tokens | 25 | 25 | in | LIST |
| Bonus cards | 8 | 8 | in | LIST |
| Goal tiles, two-sided | 5 | 5 | in: the fifth tile (odd and even printed points) read in a workshop mod on 27 Dec; against the solo rival the goals of this box come only in rounds 1 and 3, its counts for rounds 2 and 4 are not known | PHOTO |
| Egg pieces | 15 | unlimited | ours: drawn eggs | LIST |
| Solo hummingbird cards | 12 | 12 | in: all 12 as printed, by level and round (tests/solo-printed.js) | PHOTO |
| Solo summary cards | 2 | 0 | ours: our rules page of the Flock | LIST |
| Solo bonus card | 1 | 1 | in | LIST |
| Solo tracker card | 1 | 0 | ours: kept by the page | LIST |
| Solo scoring cards | 2 | 0 | part: counts of rounds 1 and 3 as printed (tests/solo-printed.js); rounds 2 and 4 are not known, so these goals are not drawn there in solo | PHOTO |
| Reference tile | 1 | 1 | ours: our rules pages | LIST |
| Score pad | 1 | 1 | ours: the live table has a line for the hummingbirds | LIST |
| Extra nectar tokens | not public | 0 | not public: listed without a number | LIST |
| Card lists: benefits on the small cards, bonus and goal conditions, bird powers | card table | card table | in: the printed marks were known for 2 sides of the track board; both are used | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base box | adds: Needs the base box, or x3 alone | in | tests/box-rules.js B151 B164 |
| Set-up | adds: Set-up: 5 small birds face up in the garden; small birds gained in set-up give no benefit | in | tests/box-rules.js B151 |
| Player mat | adds: Each player takes a track board (5 family tracks) and a mat overlay with 1 extra space per habitat | in | tests/box-rules.js B151 B158 |
| Turn ends when the cube reaches the left end | adds: After the row and its powers you must attract (space empty) or release (space full) a small bird | in | tests/box-rules.js B152 |
| Row rewards | adds: Attract: put a garden bird on the space and take its benefit (card, nectar, egg) or a track step | in | tests/box-rules.js B152 B153 B154 |
| Row rewards | adds: Release: return the bird to an empty garden space or on top of another; advance the track of the returned bird or of the covered one | in | tests/box-rules.js B155 |
| Row rewards | adds: Passing a mark on a track grants one more attract or release, every time it is passed going up; never going down | in | tests/box-rules.js B156 |
| Tracks | adds: A full track passes further steps to another track | in | tests/box-rules.js B157 |
| Powers act on the used row | adds: Card powers that attract or release may target any row | in | tests/box-rules.js B166 |
| Tray refill | adds: Garden refills at the end of each turn and is fully replaced at round end | in | tests/box-rules.js B154 |
| Final score | adds: Game end: each track scores where its token stands (from -3 to 10) | in | tests/box-rules.js B158 |
| Track lengths, start spot and point steps, round-end bonus on the track board |  | not public: point steps and marks of 2 track sides are in; other sides and a bonus printed for the end of a round are not public |  |
| Only mat birds count | adds: Small birds are birds for goals and bonus cards such as beak direction | in | tests/box-rules.js B159 |
| Empty spaces | exception: Empty small-bird spaces count for powers about empty spaces but not for "leftmost empty space" | in | tests/box-rules.js B160 |
| 5 columns | exception: Full-column goals count the small-bird column | in | tests/box-rules.js B160 |
| Food types | adds: Nectar is wild food here; no majority points for spent nectar and no nectar dice | in | tests/box-rules.js B161 |
| 8,7,6,5 actions | removes: Optional: everyone gives up 1 action cube to keep the game short | in | tests/box-rules.js B163 |
| One deck | adds: The box can be played without the small-bird part; birds that need it are discarded and redrawn | in | tests/box-rules.js B164 |
| Pair map and big table | combination: With x3: attracting gives no pair-map token; the 6-7 player mode is not supported | in | tests/box-rules.js B164 B165 |
| Final score | combination: With x2: both nectar rules meet; no score pad covers both | in | tests/box-rules.js B162 |
| Solo rival | adds: Solo adds 12 small cards that act only on the small birds | in | tests/box-rules.js B176 |

### Learner pack (not public, always (in the base deck, as in newer printings)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Learner bird cards | 10 | 10 | in | LIST |
| Learner guides | 4 | 0 | ours: our coached first game does this job | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| First game | adds: Guides walk new players through the first 4 turns of round 1; the 10 birds join the deck afterwards | ours: our coached first game covers the lesson; the 10 birds are in the deck | tests/table-play.js ph first |
