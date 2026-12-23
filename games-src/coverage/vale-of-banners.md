# vale-of-banners: what is in, what is missing (made by scripts/coverage.py)

### The base game (first edition) (2011, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Hex tiles in all | 164 | 164 | in | BOOK |
| Building tiles (8 kinds x 7; 16 black-backed) | 56 | 56 | in | BOOK |
| Pasture tiles (4 animal kinds x 7; 8 black-backed) | 28 | 28 | in | BOOK |
| Animals shown on each pasture tile (split of 2/3/4 within a kind) | None | None | not public: books say 2 to 4 per tile, the split is not given; ours 2,2,3,3,3,4,4. not public: searched the rule books of three printings and their component pictures | BOOK |
| Mine tiles (2 black-backed) | 12 | 12 | in | BOOK |
| Barge tiles (6 black-backed) | 26 | 26 | in | BOOK |
| Lore tiles, all different (6 black-backed: 7,12,14,15,24,25) | 26 | 26 | in | BOOK |
| Keep tiles, start keeps included (2 black-backed) | 16 | 16 | in | BOOK |
| Building kinds | 8 | 8 | in | BOOK |
| Goods crates (6 kinds x 7) | 42 | 42 | in | BOOK |
| Colour bonus tiles (large and small, 6 colours) | 12 | 12 | in | BOOK |
| Estate layouts, first edition | 9 | 9 | in | LIST |
| Estate layouts, later printings (ten numbered, 1 to 10) | 10 | 10 | in: the nine of the first printing and the one extra plan of the later ones; later printings number them differently | PHOTO |
| Estate spaces per layout | 37 | 37 | in | BOOK |
| Numbered market stalls | 6 | 6 | in | BOOK |
| Back lane spaces (4 players; 4/6 with 2/3) | 8 | 8 | in | BOOK |
| Seasons on the board | 5 | 5 | in | BOOK |
| Rounds per season | 5 | 5 | in | BOOK |
| Storage spaces for tiles per player | 3 | 3 | in | BOOK |
| Goods stores per player (kinds held) | 3 | 3 | in | BOOK |
| Seat dice (2 x 4) and 1 white die | 9 | 9 | in | BOOK |
| Silver coins (supply not limited by rule) | 24 | 24 | in: ours is an unlimited counter, as the rule allows | BOOK |
| Worker tokens (supply not limited by rule) | 26 | 26 | in: ours is an unlimited counter, as the rule allows | BOOK |
| Banner (turn order) track | 1 | 1 | in: space count not written in the books; ours has no upper end, which cannot differ with six barge spaces | BOOK |
| Points track with 100/200 markers | 1 | 1 | in: ours is a counter without an end | BOOK |
| Player counts of the box (2, 3, 4) | 3 | 3 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: tiles sorted by back and colour; stalls filled from light backs, back lane from black backs |  | in | logic-test.js 198-199 |
| Set-up: 25 goods crates in 5 stacks of 5, one stack per season |  | in | logic-test.js 25, 27 |
| Set-up: each player 1 silver, 3 random goods, a start keep |  | in | logic-test.js 14-17 |
| Set-up: workers 1, 2, 3, 4 by starting order; start order random |  | in | logic-test.js 18-19 |
| First game: all on estate 1 (or 2), keep on the middle 6 |  | in | logic-test.js 6-7 |
| Experienced set-up: each player gets a random estate, chooses a side and the keep space |  | in: everybody on this device chooses estate and start keep; computer players draw a board and take its better side | test/box-test.js base R0; logic-test.js 8 |
| Stall colours per space; spaces marked 3 and 4 used only with that many players |  | in | logic-test.js 9-12 |
| 3 players: stall 6 keep space holds a mine in seasons 2 and 4 |  | in | logic-test.js 11 |
| Season start: unbought tiles removed, stalls and back lane refilled, goods left on stalls stay |  | in | logic-test.js 140-143 |
| Round: all roll two dice; start player rolls the white die and places the next crate on that stall |  | in | logic-test.js 20, 36-37 |
| The white die cannot be used or changed for an action |  | in | logic-test.js 36, 38-42 |
| Turn order follows the banner track; same space: top goes first |  | in | logic-test.js 31-34 |
| Two dice, two actions, any order, same action twice allowed |  | in | logic-test.js 38-42 |
| Workers change a die by 1 each, 6 and 1 are neighbours, several allowed |  | in | logic-test.js 45-50 |
| Action: take a tile from the stall of the die into storage |  | in | logic-test.js 43-44 |
| Full storage: discard one older tile first |  | in | logic-test.js 51-54 |
| Action: place a stored tile on matching colour and number, touching a filled space |  | in | logic-test.js 55-64 |
| Placed tiles never move |  | in | logic-test.js 61 |
| Action: sell one whole stack: 1 silver, 2/3/4 points per crate |  | in | logic-test.js 65-72 |
| Action: take 2 workers with any die |  | in | logic-test.js 73 |
| Once a turn, buy one back-lane tile for 2 silver, no die, at any moment of the turn |  | in | logic-test.js 74-78 |
| Keep: immediate extra action with a die of any value |  | in | logic-test.js 79-83 |
| Mine: 1 silver at each season end |  | in | logic-test.js 84-87 |
| Barge: all goods of any one stall, then 1 step up the banner track |  | in | logic-test.js 88-96 |
| At most 3 goods kinds; what does not fit stays on the stall |  | in | logic-test.js 92-94 |
| Pasture: score the new tile plus same animals already in that meadow |  | in | logic-test.js 97-101 |
| One building of each kind per quarter |  | in | logic-test.js 114-116 |
| Moot Hall: place a second stored tile at once, its effect applies |  | in | logic-test.js 102-103 |
| Joiner: take a building from a numbered stall |  | in | logic-test.js 104, 107 |
| Chapel: take a keep, mine or lore tile from a stall |  | in | logic-test.js 105, 107 |
| Fair: take a barge or pasture tile from a stall |  | in | logic-test.js 106-107 |
| Granary: sell one kind at once without a die |  | in | logic-test.js 111-113 |
| Inn 4 workers, Mint 2 silver, Beacon 4 points |  | in | logic-test.js 108-110 |
| A building may be placed even if its effect cannot be used |  | in | logic-test.js 113 |
| Region complete: 1-36 points by size plus 10/8/6/4/2 by season |  | in | logic-test.js 117-133 |
| Colour complete: first 5/6/7, second 2/3/4, others nothing |  | in | logic-test.js 134-138 |
| Game end: silver, unsold crates, 2 workers = 1 point, end-scoring lore on the estate only |  | in | logic-test.js 147-152 |
| Tie: more empty spaces (first printings say fewest; latest printing and two rules pages say most), then further back on the banner track |  | in | logic-test.js 154-156 |
| Lore tile 1: Same building twice in a quarter |  | in | logic-test.js 160 |
| Lore tile 2: Mines also give a worker at season end |  | in | logic-test.js 161 |
| Lore tile 3: 2 silver per sale |  | in | logic-test.js 162 |
| Lore tile 4: 1 extra worker per sale |  | in | logic-test.js 163 |
| Lore tile 5: Barge loads a neighbouring stall too |  | in | logic-test.js 164 |
| Lore tile 6: Silver buys from any stall too (first edition; later printings differ, see notes) |  | in | logic-test.js 165 |
| Lore tile 7: +1 point per scoring animal tile |  | in | logic-test.js 167 |
| Lore tile 8: A worker changes a die by 2 |  | in | logic-test.js 168 |
| Lore tile 9: Free 1 step when placing a building |  | in | logic-test.js 169 |
| Lore tile 10: Free 1 step when placing a barge or pasture |  | in | logic-test.js 170 |
| Lore tile 11: Free 1 step when placing keep, mine or lore |  | in | logic-test.js 171 |
| Lore tile 12: Free 1 step when taking a tile |  | in | logic-test.js 172 |
| Lore tile 13: +1 silver when taking workers |  | in | logic-test.js 174 |
| Lore tile 14: 4 workers instead of 2 |  | in | logic-test.js 175 |
| Lore tile 15: End: points per goods kind sold (first edition 3, later 2) |  | in | logic-test.js 176 |
| Lore tile 16: End: 4 points per building of one kind (tile 16) |  | in | logic-test.js 177 |
| Lore tile 17: End: 4 points per building of one kind (tile 17) |  | in | logic-test.js 178 |
| Lore tile 18: End: 4 points per building of one kind (tile 18) |  | in | logic-test.js 179 |
| Lore tile 19: End: 4 points per building of one kind (tile 19) |  | in | logic-test.js 180 |
| Lore tile 20: End: 4 points per building of one kind (tile 20) |  | in | logic-test.js 181 |
| Lore tile 21: End: 4 points per building of one kind (tile 21) |  | in | logic-test.js 182 |
| Lore tile 22: End: 4 points per building of one kind (tile 22) |  | in | logic-test.js 183 |
| Lore tile 23: End: 4 points per building of one kind (tile 23) |  | in | logic-test.js 184 |
| Lore tile 24: End: 4 points per animal kind |  | in | logic-test.js 185 |
| Lore tile 25: End: 1 point per crate sold |  | in | logic-test.js 186 |
| Lore tile 26: End: points per colour bonus tile owned (first edition 2, later 3) |  | in | logic-test.js 187 |

### More estates (2011, on by default (in the choice of the estate)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Estate layouts 11 to 18 | 8 | 8 | in | BOOK |
| Space-by-space plan of each new estate | 8 | 8 | in: read by colour from the pictures of an online version, each checked against the counts 4/3/6/12/6/6; two compared with the book | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: estates 1 to 9 | replaces: each player gets one random estate from 11 to 18 | in: with the stone estates also on, both sets are dealt together | test/box-test.js x1 R0 |
| A tile touches any filled space | exception: optional: it must touch a keep, or reach one through an unbroken chain of its own colour; new keeps are exempt | in | test/box-test.js x1 R1 |
| Turn actions | adds: optional: give both die actions and 5 points to fetch a set-aside keep tile into storage | in | test/box-test.js x1 R2 |
| Combination | combination: the two optional rules work only with estates 11 to 18 | in | test/box-test.js x1 R3 |

### Four odd tiles (2012, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Lore tiles 27 and 28 | 2 | 2 | in | BOOK |
| Hoist (black-backed building) | 1 | 1 | in | BOOK |
| Roaming flock (black-backed pasture, value 2) | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: tile bags | adds: the four tiles are mixed into the lore bag and the back-lane bag | in | test/box-test.js x2 R0 |
| Tile 27: banner stack order | exception: your marker is always on top of its space, also when another marker arrives | in | test/box-test.js x2 R1 |
| Tile 28: workers come from a die or a building | adds: at any time buy 2 workers for 1 silver | in | test/box-test.js x2 R2 |
| Hoist | adds: when placed use the effect of any building kind, owned or not; at game end counts as one building of your choice for lore 16-23 and 29 (may differ from the first choice) | in | test/box-test.js x2 R3 |
| Roaming flock | adds: when placed score 2 plus one other animal kind in the meadow; scores 2 again whenever a pasture tile joins the meadow; counts as an extra kind for lore 24 (and 7 in the newest collected book) | in | test/box-test.js x2 R4 |

### Contest estate one (2013, on by default (in the choice of the estate)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Estate layout 19 | 1 | 1 | in | BOOK |
| Space-by-space plan | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: estates 1 to 9 | adds: one extra layout, four copies; no rule change | in | test/box-test.js x3 R0 |

### Boundary stones (2013, on by default (in the choice of the estate)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Stone estates (23 to 30; the 2019 collection has only 6) | 8 | 8 | ours: estate 23 as published; 24 to 30 are our own drawings with the published mix: only edges of three of them are visible in pictures | BOOK |
| Boundary bonus tiles (large, small) | 2 | 2 | in | BOOK |
| Plan of estate 23 with the 3 stone places | 1 | 1 | in: read; the stone places sit on the player board | PHOTO |
| Plans of estates 24 to 30 | 7 | 7 | ours: only the right edges of 26, 27 and 30 are visible in pictures and are kept; the rest is our own drawing | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: estates 1 to 9 | replaces: everyone gets a random stone estate; boundary bonus tiles laid on the board | in | test/box-test.js x4 R0 |
| Scoring during play | adds: joining two boundary stones with placed tiles scores the season value 10/8/6/4/2 | in | test/box-test.js x4 R1 |
| Scoring during play | adds: first to join all three takes the large bonus 5/6/7, second the small 2/3/4; newest printing also scores the season value again for the third stone | in: printings differ on the third stone; we follow the newest: the season value again, then the bonus | test/box-test.js x4 R2 |
| Combination | combination: the stones belong to the player board, so other estates may be used with them | in | test/box-test.js x4 R3 |

### Pale halls (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Pale hall tiles (6 in the building bag, 2 black-backed) | 8 | 8 | in | BOOK |
| Lore tile 29 | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: tile bags | adds: 9 tiles mixed in: 6 building, 1 lore, 2 back lane | in | test/box-test.js x5 R0 |
| Pale hall | adds: when placed take an action with the white die value at once; workers may change it, the white die itself stays | in | test/box-test.js x5 R1 |
| Lore 29 | adds: 4 points per pale hall on your estate at game end | in | test/box-test.js x5 R2 |
| Placement of pale halls | adds: they are building-bag tiles; whether the one-per-quarter limit applies is not written | ours: no book says it: we treat a pale hall like every building, one in a field unless the lore tile allows more | test/box-test.js x5 R3 |

### Waystations (2015, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Waystation tiles | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Season start | adds: one waystation is put beside the back lane each season; unsold ones stay and stack | in | test/box-test.js x6 R0 |
| Back lane: 2 silver a tile | adds: a waystation is bought the same way, into storage | in | test/box-test.js x6 R1 |
| Tile goes on its own colour | exception: a waystation goes on any empty space (normal touching rule), at most one per colour region | in | test/box-test.js x6 R2 |
| Region size 1 to 8, 36 points at 8 | replaces: the region counts one larger; 9 scores 45 (newest printing caps at 8) | in: printings differ on size 9; ours scores 45 | test/box-test.js x6 R3 |
| Combination | combination: not usable with the paper steward | in | test/box-test.js x6 R4 |

### Contest estate two (2016, on by default (in the choice of the estate)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Estate layout 20 | 1 | 1 | in | BOOK |
| Space-by-space plan | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: one extra layout; no rule change | in | test/box-test.js x7 R0 |

### Pedlar's road (2017, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Road tiles of 3 spaces | 12 | 12 | in | BOOK |
| Die number and reward of 27 road spaces (9 tiles) | 27 | 27 | in: read from the pictures of three printings | PHOTO |
| Die number and reward of the last 9 road spaces (3 tiles) | 9 | 9 | ours: no picture shows them; ours fill up 6 of each number and 4 of each reward | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: each player draws road tiles: 5 with 2, 4 with 3, 3 with 4 players, laid in random order (optional: chosen order) | in | test/box-test.js x8 R0 |
| Sold crates go to the sold pile | replaces: they go one by one, left to right, onto the road; a crate whose number matches the space pays that reward at once | in: the crate sign is read as loading all crates of one stall, without a step on the banner track | test/box-test.js x8 R1 |
| Road full | adds: further sold crates go to the sold pile | in | test/box-test.js x8 R2 |
| Combination | combination: the paper steward uses no road; it gets 1 extra point per sale | in | test/box-test.js x8 R3 |

### Two against two on one estate (2017, a way to play: 4 players, "2 v 2, one estate"): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Shared team estate sheets (two halves per team, two sides) | 4 | 4 | in: both sides read space by space: 73 spaces, 7/6/12/24/12/12 | PHOTO |
| Shared storage spaces per team | 2 | 2 | in | BOOK |
| Private storage spaces per player | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Each player has an estate, a start keep | replaces: each team builds one shared two-half estate with one keep on the centre space (advanced side: the 1 or the 6 space) | in: side 1: the middle 1; side 2: the 1 or the 6, one choice for each team | test/box-test.js x9 R0 |
| Start: 1 silver, 1-4 workers each | replaces: team starts with 2 silver, 3 goods; first team 3 workers, second 5 | in | test/box-test.js x9 R1 |
| Start order random | replaces: first round A1, B1, A2, B2; later rounds by the banner track | in | test/box-test.js x9 R2 |
| Resources are your own | replaces: silver, workers, goods and 2 storage spaces shared; dice and private storage are not | in | test/box-test.js x9 R3 |
| Banner track | exception: on the last space with more than 6 barges, move to the top of the stack | in | test/box-test.js x9 R4 |
| Most points wins | replaces: team totals are added | in | test/box-test.js x9 R5 |
| Tie on points | replaces: team with more empty spaces wins | in | test/box-test.js x9 R6 |

### Lone steward (2018, a way to play: alone, "River land"): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Solo estates (beginner side, advanced side) | 2 | 2 | in | BOOK |
| Plan of the beginner solo estate | 1 | 1 | in: read space by space | PHOTO |
| Plan of the harder solo estate | 1 | 1 | ours: no picture shows it | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Start | replaces: 1 silver, 2 workers, 3 goods, no limit on goods kinds | in | test/box-test.js x10 R0 |
| 5 seasons x 5 rounds | exception: 25 rounds with the white die yours to place the crate | in | test/box-test.js x10 R1 |
| Highest score wins | replaces: win only by filling all 37 spaces | in | test/box-test.js x10 R2 |
| Start keep on a keep space | exception: any keep space of the solo estate | in | test/box-test.js x10 R3 |
| Stalls only empty when tiles are taken | adds: each round remove one tile from the white-die stall (next stall clockwise if empty); 2-player board | in | test/box-test.js x10 R4 |
| Grow from any filled space | replaces: you can only spread to other regions through the river (barge) spaces | in | test/box-test.js x10 R5 |
| Barge takes one stall's goods | adds: then all goods on the other stalls leave the game; you may trade 5 crates for one back-lane tile, stored face down, usable on any colour, with no effect | in | test/box-test.js x10 R6 |
| End-scoring lore scores at game end | replaces: scores at once when placed | in | test/box-test.js x10 R7 |
| Colour bonus points | replaces: no points: take a back-lane tile and place it directly with its effect; repeats if that completes a colour | in | test/box-test.js x10 R8 |
| Points only count up | adds: target marker at 50; after scoring you may buy points at 1 silver each; reaching the target resets the counter to 0 (excess lost), lowers the target by 5 (minimum 5 in the newest collected book) and gives a free die action | in: silver is offered when it is enough to reach the target | test/box-test.js x10 R9 |
| Difficulty | adds: start the target below 50 (easier) or above (harder) | in | test/box-test.js x10 R10 |
| Combination | combination: paper steward does not use these estates | in | test/box-test.js x10 R11 |

### Crests (2019, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Crest tokens, all different | 18 | 18 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: crests face up on the goods spaces of the stalls: 1 each with 2 players; 1,2,1,2,1,2 with 3; 2 each with 4; never refilled | in | test/box-test.js x11 R0 |
| Two die actions | adds: on doubles (workers may make them) you may instead take one crest from that stall onto one of your keep tiles; replacing one removes it | in | test/box-test.js x11 R1 |
| Season end | adds: before mine income pay 1 silver per crest, else discard the unpaid ones | in | test/box-test.js x11 R2 |
| Crest 1 | adds: all pastures count as one meadow; worth 12 points at game end | in | test/box-test.js x11 R3 |
| Crest 2 | adds: you gain a worker whenever another player gains workers; worth 12 points at game end | in | test/box-test.js x11 R4 |
| Crest 3 | adds: upkeep may be paid in workers, silver or both; worth 12 points at game end | in | test/box-test.js x11 R5 |
| Crest 4 | adds: unlimited tile storage; worth 12 points at game end | in | test/box-test.js x11 R6 |
| Crest 5 | adds: on placing a barge also take all crates of one chosen kind from all stalls; worth 12 points at game end | in | test/box-test.js x11 R7 |
| Crest 6 | adds: copy every lore tile of one chosen player (not tile 27), including its end scoring with your own buildings; worth 12 points at game end | in: the player is chosen when the crest is taken | test/box-test.js x11 R8 |
| Crest 7 | adds: your new colour bonuses score double; worth 8 points at game end | in | test/box-test.js x11 R9 |
| Crest 8 | adds: mines pay double; worth 8 points at game end | in | test/box-test.js x11 R10 |
| Crest 9 | adds: 1 silver per crate sold; worth 8 points at game end | in | test/box-test.js x11 R11 |
| Crest 10 | adds: your end-scoring lore scores double; worth 8 points at game end | in | test/box-test.js x11 R12 |
| Crest 11 | adds: when placing a keep you may take a crest as the extra action; worth 8 points at game end | in | test/box-test.js x11 R13 |
| Crest 12 | adds: double points per crate sold; worth 8 points at game end | in | test/box-test.js x11 R14 |
| Crest 13 | adds: double the end points of all your crests; worth 4 points at game end | in | test/box-test.js x11 R15 |
| Crest 14 | adds: season end: place a tile from a numbered stall directly, with effect; worth 4 points at game end | in | test/box-test.js x11 R16 |
| Crest 15 | adds: season end: place a back-lane tile directly, with effect; worth 4 points at game end | in | test/box-test.js x11 R17 |
| Crest 16 | adds: set one die of your turn to any value; worth 4 points at game end | in | test/box-test.js x11 R18 |
| Crest 17 | adds: a completed region scores as the next larger size; worth 4 points at game end | in | test/box-test.js x11 R19 |
| Crest 18 | adds: place anywhere, no touching needed; worth 4 points at game end | in | test/box-test.js x11 R20 |
| Combination | combination: paper steward: crest 2 removed; crest 6 copies abilities only; it collects crests without using them and scores 8/15/25/40 for 1/2/3/4+ | in | test/box-test.js x11 R21 |

### Third-collection extras (2023, on by default (estates in the choice of the estate; the figures are on the table)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Estate layouts 21 and 22 | 2 | 2 | in | BOOK |
| Castle miniatures (look only) | 16 | 4 | ours: look only: a drawn castle figure (4 shapes) stands on every built keep, as many as are built; a keep with a crest shows the crest instead | BOOK |
| Score-marker figures (look only) | 4 | 4 | ours: look only: 4 drawn busts, one for each seat, beside the points (the narrow phone bar has no room for a colour mark, with or without the box) | BOOK |
| Plan of estate 22, all but its right edge | None | 1 | ours: 21 is read space by space from the picture in the public rule book (colour counts and numbers fit). Of 22 only the right edge can be seen there (13 of 37 spaces, on two copies): kept; the other 24 are dealt by tools/make-estates.js | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: two extra layouts and figures; no rule change | in | test/box-test.js x12 R0, R1 |

### Orchard terraces (2023, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double tiles (two fruit halves) | 51 | 51 | in | BOOK |
| Fruit bonus tiles (6 kinds) | 24 | 24 | in | BOOK |
| Orchard boards | 4 | 4 | in | BOOK |
| Orchard stall row | 1 | 1 | in | BOOK |
| Orchard store | 1 | 1 | in | BOOK |
| Draw bag | 1 | 1 | in | BOOK |
| Board plan, bonus icons, die numbers, fruit mix of each double tile | 12 | 12 | in: the 12 double spaces with numbers and both gains are read; the fruit mix follows from the numbers of the book (each mixed pair 3 times, each same pair once: 51, and 16 or 29 leave with one or two fruits) | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: each player one orchard board and one random bonus tile of a set of six; optional with 3 players remove one fruit (16 doubles), with 2 remove two (29 doubles) | in | test/box-test.js x13 R0 |
| Season start | adds: clear and refill: 4 players 6 doubles in the row and 3 in the store; 2-3 players 3 in the row and 1 or 3 in the store | in | test/box-test.js x13 R1 |
| Action list | adds: new die action: take the double with that number (2-3 players: each double answers two numbers); it fills 2 storage spaces | in | test/box-test.js x13 R2 |
| Action list | adds: new die action: place a stored double on your orchard board at the matching number, any rotation; first on the bottom layer (number 1 or 4), later ones touching an earlier one | in | test/box-test.js x13 R3 |
| Orchard placement | adds: resolve both covered bonuses in any order: building and keep effects, or take one back-lane/store tile free, or take one double from the row | in | test/box-test.js x13 R4 |
| Layer filled | adds: covering every space of a layer lets you take one bonus tile of your choice | in | test/box-test.js x13 R5 |
| Back lane buy, once a turn | replaces: may buy one double from the store instead; back-lane effects apply to the store | in | test/box-test.js x13 R6 |
| Game end | adds: each bonus tile scores one separate connected area of its fruit: 1,3,6,10,15,21,28,36,45,55,66,78,91 for sizes 1-13; an area scores only once | in | test/box-test.js x13 R7 |
| Combination | combination: with the paper steward: see its rules (cards 1 and 10-17, doubles pile scored by count) | in | test/box-test.js x13 R8 |

### Paper steward (printed opponent) (2023, a way to play: alone, or one more rival with 2 or 3 players): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Steward board, first side | 1 | 1 | in: read | BOOK |
| Free-turn spaces on the second side | 1 | 1 | ours: not visible in any picture | BOOK |
| Steward cards | 9 | 9 | ours: card 1 is published; 2 to 9 are ours: pictures show only parts of two more and their points 14/18/22 | BOOK |
| Extra cards for orchard play | 8 | 8 | ours: same spaces as our cards 2 to 9 with a tree sign; no picture shows them | BOOK |
| Aid sheet | 1 | 1 | in: it is the page in the rules book | BOOK |
| Spaces, bonus icons and points of steward card 1 | 1 | 1 | in: read; the other 16 cards are ours, see the rows above | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Player counts | adds: plays alone against you, or joins a 2 or 3 player game; counts as a player for set-up; moves last at the start | in | test/box-test.js x14 R0 |
| Set-up | adds: own board with one crate of each kind and 1 silver, two open cards (slot 1-4 and 5-6), first card must show a keep; keep tile placed; difficulty of three tiers and optional modifiers A-D | in | test/box-test.js x14 R1 |
| Turns: two dice | replaces: white die picks the open card; the steward rolls one die, takes the first tile on that stall (then clockwise) that fits the card's first open space, else uses its reserve, a wild tile, or a face-down back-lane tile, else 2 silver | in | test/box-test.js x14 R2 |
| Workers and lore effects | removes: it uses neither; several equal buildings allowed | in | test/box-test.js x14 R3 |
| Tile effects | replaces: per building its own effect (2 silver, 2 points, take tiles to reserve, move a reserve tile, sell, 4 points); barge takes the fullest stall and moves up; pasture scores all same animals it has; keep gives a second take | in | test/box-test.js x14 R4 |
| Card done | replaces: scores the card value, tiles move to its board; a colour filled there takes the bonus tile | in | test/box-test.js x14 R5 |
| Sales | adds: card symbols make it sell its largest stack: 1 silver, 2/3/4 points per crate | in | test/box-test.js x14 R6 |
| End of its turn | adds: with 2 silver it buys one back-lane tile into the reserve | in | test/box-test.js x14 R7 |
| Game end | replaces: it scores 4 per lore tile, 1 per crate, silver and reserve tile, 2 per tile on unfinished cards; you win only with more points | in | test/box-test.js x14 R8 |
| Combination | combination: no waystations, no team or solo estates; crest, road, orchard, stone and odd-tile adaptations in the rules file | in | test/box-test.js x14 R9 |
