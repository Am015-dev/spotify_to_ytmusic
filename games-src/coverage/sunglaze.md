# sunglaze: what is in, what is missing (made by scripts/coverage.py)

### The base game (2017, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Tiles: Blue (cobalt) (test logic-test.js R1) | 20 | 20 | in | BOOK |
| Tiles: Yellow (saffron) (test logic-test.js R1) | 20 | 20 | in | BOOK |
| Tiles: Red (garnet) (test logic-test.js R1) | 20 | 20 | in | BOOK |
| Tiles: Black (obsidian) (test logic-test.js R1) | 20 | 20 | in | BOOK |
| Tiles: White-teal (snowflake) (test logic-test.js R1) | 20 | 20 | in | BOOK |
| Kilns: most used, at 4 players (test logic-test.js R2-R4: 5 / 7 / 9) | 9 | 9 | in | BOOK |
| Player boards, two-sided (test logic-test.js R4 R8: one board per player, up to 4) | 4 | 4 | in | LIST |
| Painted wall side: 25 printed spaces (test logic-test.js R9) | 25 | 25 | in | BOOK |
| Blank wall side: 25 free spaces (test sim/rules.test.js "200 random mixes end" (invariants)) | 25 | 25 | in | BOOK |
| Pattern lines per board, capacity 1 to 5 (test logic-test.js R8) | 5 | 5 | in | BOOK |
| Floor spaces per board (test logic-test.js R27 R40) | 7 | 7 | in | BOOK |
| First-player marker (test logic-test.js R7 R15) | 1 | 1 | in | BOOK |
| Bag (test logic-test.js R6 R48) | 1 | 1 | in | BOOK |
| Box lid used as discard (test logic-test.js R33 R48) | 1 | 1 | in | BOOK |
| Score markers | 4 | 0 | ours: scores are shown as numbers; no marker is moved | BOOK |
| Score track on each board | 4 | 0 | ours: no track drawn; the number replaces it | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: all players use the same side of the board |  | in | sim/rules.test.js "200 random mixes end" (invariants) |
| Set-up: kilns in a ring, 5 / 7 / 9 for 2 / 3 / 4 players |  | in | logic-test.js R2 R3 R4 |
| Set-up: 100 tiles in the bag, every kiln gets 4 drawn at random |  | in | logic-test.js R1 R5 R6 |
| Set-up: scores start at 0, boards empty |  | in | logic-test.js R8 |
| Player counts 2, 3, 4; no solo mode in the book |  | in | logic-test.js R2 R3 R4 |
| First player of the game: who last visited a given country |  | ours: picked at random |  |
| The marker starts the offer in the middle |  | in | logic-test.js R7 |
| Turns go clockwise, one take each |  | in | logic-test.js R19 |
| Take all tiles of one colour from one kiln; the rest go to the middle |  | in | logic-test.js R10 R11 R12 R13 R18 |
| Or take all tiles of one colour from the middle |  | in | logic-test.js R14 R31 |
| First take from the middle each round also takes the marker, onto the leftmost free floor space |  | in | logic-test.js R15 R16 R28 |
| Taken tiles go to one pattern line, filled right to left |  | in | logic-test.js R20 R25 |
| A part-filled line accepts only its colour; a full line accepts nothing |  | in | logic-test.js R22 R24 R25 |
| Tiles that do not fit go to the floor line |  | in | logic-test.js R21 |
| A line cannot take a colour its wall row already has |  | in | logic-test.js R23 |
| A player may put tiles on the floor on purpose; no passing |  | in | logic-test.js R26 R29 |
| Floor fills left to right; beyond 7 the tiles go to the lid |  | in | logic-test.js R27 |
| Offer ends when middle and all kilns are empty |  | in | logic-test.js R30 |
| Wall-tiling: full lines, top to bottom, move the rightmost tile to its colour space |  | in | logic-test.js R9 R32 R45 |
| The rest of a full line goes to the lid; unfinished lines stay |  | in | logic-test.js R33 R34 |
| A tile with no neighbour scores 1 |  | in | logic-test.js R35 |
| Scoring: length of the joined row, plus length of the joined column |  | in | logic-test.js R36 R37 R38 R39 |
| Floor penalties -1 -1 -2 -2 -2 -3 -3, after wall scoring |  | in | logic-test.js R40 R41 |
| Score never drops below 0 |  | in | logic-test.js R41 |
| Floor tiles go to the lid; the marker does not |  | in | logic-test.js R42 R43 |
| Marker holder starts the next round |  | in | logic-test.js R44 |
| New round only if nobody has a full row; kilns refilled with 4 |  | in | logic-test.js R46 R47 R52 |
| Empty bag is refilled from the lid, then filling continues |  | in | logic-test.js R48 R49 |
| Bag and lid both empty: start the round with kilns short |  | in | logic-test.js R50 |
| Game ends after the tiling of a round with a full row |  | in | logic-test.js R51 R53 R61 |
| End bonuses: +2 row, +7 column, +10 colour |  | in | logic-test.js R54 R55 R56 R57 |
| Most points wins; tie: more full rows; then shared |  | in | logic-test.js R58 R59 R60 |
| Blank side: a moved tile may go on any free space of its row |  | in | sim/boxes.test.js B1 |
| Blank side: a colour appears once per column (and per row) |  | in | sim/rules.test.js "200 random mixes end" (invariants) |
| Blank side: a full line with no legal space sends all its tiles to the floor |  | in | sim/boxes.test.js B2 |
| Blank side: all other rules as normal |  | in | sim/base.test.js (24 seeded games, gray included) |
| Marker taken when the floor is already full (not covered by the book) |  | ours: last floor tile goes to the lid, the marker takes its space | sim/boxes.test.js B3 |
| Blank side: two rounds with no tile set end the game (not in the book) |  | ours: our guard against an endless game | sim/rules.test.js "two rounds without a tile set end the game" |

### Prism tiles (wild tiles promo) (2017, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Wild tiles, 3 or 4 players | 10 | 10 | in | BOOK |
| Wild tiles, 2 players | 5 | 5 | in | BOOK |
| Coloured tiles removed per colour (2 players / 3-4 players: 1 / 2) | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 20 tiles of each colour | replaces: remove 2 per colour and add 10 wild (3-4 players), or remove 1 and add 5 (2 players) | in | sim/boxes.test.js P1 |
| Take one colour from one place | adds: you may take all wild tiles of one place, and with them all of one other colour of that place | in | sim/boxes.test.js P2 |
| A pattern line holds one colour | exception: a line holds one colour plus any wild tiles; all go to one line, overflow to floor | in | sim/boxes.test.js P3 |
| Move the rightmost tile to the wall | replaces: a full line with a wild tile is re-ordered so that a wild tile is the one that moves | in | sim/boxes.test.js P4 |
| Tile goes on its colour space | adds: wild from a line with a colour goes on that colour space; from an all-wild line on any free space of the row | in | sim/boxes.test.js P4 P5 |
| No colour already in the row | adds: a wild tile standing on a colour space closes that colour for that line | in | sim/boxes.test.js P4 |
| Scoring of a placed tile | adds: unchanged; a row or column may hold several wild tiles and they count for rows and columns | in | sim/boxes.test.js P6 |
| +10 per colour with all 5 tiles | exception: a wild tile never counts as a colour, so a covered colour space loses that bonus | in | sim/boxes.test.js P6 |
| Blank wall side with wild tiles (book only speaks of the painted side for the colour space) | combination: we count a wild from a colour line as that colour for the once-per-line rule, a wild from an all-wild line as no colour | ours: the sheet only speaks of the painted side: a prism from a colour rack counts as that colour, one from an all-prism rack as none | sim/boxes.test.js P7 |

### The two odd kilns and doubling chips (2018, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Special kiln with a wall round it | 1 | 1 | in | BOOK |
| Special kiln that shares with its neighbours | 1 | 1 | in | BOOK |
| Doubling chips, one per colour | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 5 / 7 / 9 normal kilns | replaces: two of them are swapped for the two special kilns; the total stays | in | sim/boxes.test.js O1 |
| Set-up | adds: the 5 doubling chips lie beside the kilns as a shared supply | in | sim/boxes.test.js O1 |
| Left-over tiles of a kiln go to the middle | exception: walled kiln: they stay on it, and it stays a kiln to take from | in | sim/boxes.test.js O2 |
| Left-over tiles of a kiln go to the middle | exception: sharing kiln: the taker splits them between the kiln left and the kiln right; tiles of one colour stay together | in | sim/boxes.test.js O3 |
| Walled kiln next to the sharing kiln | combination: it may receive shared tiles | in | sim/boxes.test.js O4 |
| Wall-tiling may be simultaneous | replaces: it is done in turn order, clockwise from the first player | in | sim/boxes.test.js O7 |
| A placed tile scores its lines | adds: once per game per player, the points of one placement may be doubled if the chip of that colour is still in the supply; the player then keeps the chip | in | sim/boxes.test.js O5 O6 |

### Glass-frame boards (2020, off: a board side, chosen under Wall; part of Surprise me): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Two-sided replacement boards | 4 | 4 | in | BOOK |
| Doubling side: printed coloured x2 spaces per board | 5 | 5 | in | BOOK |
| Bonus side: printed coloured spaces per board | 5 | 5 | in | BOOK |
| Floor spaces with new values, both sides | 7 | 7 | in | FORUM |
| Clear frames that hold tiles and marker in place | 4 | 0 | ours: tiles and numbers cannot slip on a screen; the board gets a glass rim instead | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Use the base boards | replaces: all players swap to the new boards and agree on one side; other set-up unchanged | in | sim/boxes.test.js G1 G7; box-play.js |
| Painted wall: every space has its colour | replaces: only 5 spaces are printed; a tile goes on any free space of its row, each colour once per row and column (blank-side rule) | in | sim/boxes.test.js G1 |
| Printed space | adds: only its own colour may go there (positions in EXPANSION-RULES.md) | in | sim/boxes.test.js G1 |
| Floor penalties -1 -1 -2 -2 -2 -3 -3 | replaces: -1 0 -1 -2 -1 -2 -3 on both sides (full floor -10) | in | sim/boxes.test.js G2 |
| Doubling side: a placed tile scores its lines | adds: on an x2 space the score of that placement is doubled | in | sim/boxes.test.js G3 |
| Doubling side: end bonuses 2 / 7 / 10 | adds: unchanged | in | sim/boxes.test.js G3 |
| Bonus side: end bonuses 2 / 7 / 10 | replaces: 3 per row, 10 per column, 12 per colour; no x2 spaces | in | sim/boxes.test.js G4 |
| End, winner and tie-break | adds: unchanged | in | logic-test.js R58 R59 R60; sim/boxes.test.js G7 |

### Five gold kilns (from a later special edition of the base game) (2022, off: one special kiln set at a time, odd kilns are on): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Kilns that are two-sided (normal / gold) | 9 | 9 | in | BOOK |
| Gold kiln: one extra tile | 1 | 1 | in | PHOTO |
| Gold kiln: pulls one colour from both neighbours (one per colour) | 5 | 5 | in | PHOTO |
| Gold kiln: keeps left-overs | 1 | 1 | in | PHOTO |
| Gold kiln: shares left-overs left and right | 1 | 1 | in | PHOTO |
| Gold kiln: becomes a spare floor space | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Kilns are all the same | replaces: before the first round and again in every refill: shuffle all 9 normal side up, lay the usual number, turn as many gold side up as there are players | in | sim/boxes.test.js K1 |
| Fill every kiln with 4 | exception: extra-tile kiln gets one more tile from the bag after set-up | in | sim/boxes.test.js K2 |
| Fill every kiln with 4 | adds: pulling kiln: after set-up, take one tile of its colour from each direct neighbour, if there is one | in | sim/boxes.test.js K2 |
| Left-overs go to the middle | exception: keeping kiln: they stay on it | in | sim/boxes.test.js K3 |
| Left-overs go to the middle | exception: sharing kiln: the taker splits them between both neighbours, one colour never split | in | sim/boxes.test.js K3 K6 |
| Floor line has 7 spaces | adds: spare kiln: left-overs go to the middle, then the taker puts this kiln by their floor line until the round ends; their next floor tile lies on it with no penalty | in | sim/boxes.test.js K4 |
| Two gold kilns act on each other at set-up | combination: order is not stated | not public: searched the edition rule book and a reference site; ours: first the extra tile, then the pulls in ring order | sim/boxes.test.js K2 |
| Keeping and sharing kilns | combination: same function as the two kilns of x2; using both boxes together is not stated | not public: searched both rule sheets; ours: one kiln box at a time, so they never meet |  |

### Two festival kilns (promo set) (2026, off: one special kiln set at a time, odd kilns are on): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Kiln: one of each colour | 1 | 1 | in | BOOK |
| Kiln: six tiles, opens last | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: normal kilns | replaces: one normal kiln is replaced by the special kiln you choose | in | sim/boxes.test.js M3 |
| Take all tiles of one colour | replaces: mixed kiln: take one tile of each different colour instead; the rest go to the middle | in | sim/boxes.test.js M1 M2 |
| All taken tiles go to one line | replaces: mixed kiln: each taken tile goes to a pattern line or the floor by the normal rules, so different colours go to different places | in | sim/boxes.test.js M1 |
| Fill every kiln with 4 | exception: big kiln is filled with 6 at the start of each round | in | sim/boxes.test.js M3 |
| Any kiln may be taken from | exception: big kiln may not be taken from while any other kiln still has tiles (the middle does not block it) | in | sim/boxes.test.js M3 |
| Both special kilns in one game | combination: the sheet speaks of replacing one kiln with one of your choice; two at once is not stated | not public: searched the promo rule sheet; ours: one of the two at a time, as the sheet words it |  |

### Cosmetic extras (not public, off: a look, chosen on the Boxes page (it changes no rule)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Alternate tile sets, 20 tiles each, that replace one colour | 6 | 2 | part: two looks (blue, red), our own patterns, checked by azul/game/sim/look.test.js; a workshop mod shows these two, the count of 6 is from shop listings only; the other 4 looks were not found in 5 mods | LIST |
| Resin first-player marker (replaces the card one of the first print) | 1 | 1 | ours: our sun token is already a solid piece | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Tile look | replaces: a set only replaces the look of one colour; no rule changes | part: switch on the Boxes page; 2 of 6 looks |  |
