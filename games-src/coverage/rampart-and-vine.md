# rampart-and-vine: what is in, what is missing (made by scripts/coverage.py)

### The base box (2000, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles of the base box (start tile included) | 72 | 72 | in: test: logic-test.js R1 | BOOK |
| Tile kind BA_L: Priory in the fields | 4 | 4 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_LR: Priory at the lane end | 2 | 2 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RCr_start: Starting tile: town edge over a road | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RCr: Town edge over a straight road | 3 | 3 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_Ccccp: Walled heart (banner) | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CccRp: Town gate (banner) | 2 | 2 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CccR: Town gate | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CFcp: Town bridge (banner) | 2 | 2 | in: a public picture of the older printing shows 2 with and 1 without; not checked on a current box | PHOTO |
| Tile kind BA_CFc_1: Town bridge | 1 | 1 | in: as above | PHOTO |
| Tile kind BA_Cc_1: Corner town | 2 | 2 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CcG: Corner town with herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_Ccp: Corner town (banner) | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CcpG: Corner town (banner, herb garden) | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CcRr: Corner town with a bending road | 3 | 3 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CcRrp: Corner town with a bending road (banner) | 2 | 2 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_Ccc: Three-sided town | 2 | 2 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CccG: Three-sided town with herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_Cccp: Three-sided town (banner) | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CRr: Town edge, road bending east to south | 3 | 3 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CRRR: Town edge over a three-way junction | 3 | 3 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RrC: Town edge, road bending south to west | 3 | 3 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_C: Town edge | 4 | 4 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CG: Town edge with herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CFC_2: Two town edges facing | 2 | 2 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CFCG: Two town edges facing, herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CC_2: Two town edges at a corner | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_CCG: Two town edges at a corner, herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RRRR: Four-way crossroads | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RRR: Three-way junction | 4 | 4 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_Rr: Bend in the road | 8 | 8 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RrG: Bend in the road, herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RFr: Straight road | 7 | 7 | in: test: logic-test.js R3 | LIST |
| Tile kind BA_RFrG: Straight road, herb garden | 1 | 1 | in: test: logic-test.js R3 | LIST |
| Tiles with a garden (current printing) | 8 | 8 | in: test: game/abbot-test.js | BOOK |
| Followers: 5 colours x 8 (7 in play, 1 marks the score) | 40 | 35 | ours: 7 in play per colour, as in the book; the eighth only marks the score, which is a number here; test R10 | LIST |
| Abbot figures, one per colour | 5 | 5 | in: one per player at the table (game/abbot-test.js) | BOOK |
| Score board | 1 | 1 | ours: ours: the score stands on each seat chip | BOOK |
| 50/100 score tiles | not public | 0 | ours: the running number replaces them; count for the single base box not found (compilation box: 8) | LIST |
| Rule book and supplement sheet | 2 | 1 | ours: ours: in-game rules page, tutorial and coach | LIST |
| Player count: fewest and most | 5 | 5 | in: start screen: More players and boxes; 5 players tested (logic-test.js R11, playthrough of the setup) | BOOK |
| Several people at one screen (the published game is people only) | 1 | 1 | in: start screen: 1 to 6 people at one screen | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: the start tile lies first, the rest are shuffled face down |  | in | logic-test.js R8 |
| Each player takes the figures of one colour |  | in | logic-test.js R10 |
| Start player: the youngest |  | ours: ours: drawn at random (game/abbot-test.js); the current supplement says free choice |  |
| Turns go clockwise |  | in | logic-test.js R12 |
| A turn is: place a tile, may place one figure, score |  | in | logic-test.js R29 |
| Draw exactly one tile and place it next to a tile already down |  | in | logic-test.js R13 |
| Every touching edge must continue (town, road, field) |  | in | logic-test.js R17 |
| A tile that fits nowhere goes back to the box; draw again |  | in | logic-test.js R20 |
| At most one follower, only on the tile just placed; placing is optional |  | in | logic-test.js R24 |
| No follower on a road, town, monastery or field that already holds one, counted over the whole joined feature |  | in | logic-test.js R25 |
| Joined features may end up with several followers |  | in | logic-test.js R44 |
| No follower in supply: none can be placed |  | in | logic-test.js R28 |
| A follower on the finishing tile scores at once and comes home |  | in | logic-test.js R30 |
| All features finished by the tile are scored in the same turn, for every player with followers there |  | in | logic-test.js R31 |
| A road is finished when both ends stop at a crossing, town, monastery or it loops |  | in | logic-test.js R34 |
| Finished road: 1 point per tile |  | in | logic-test.js R31 |
| A town is finished when its wall closes with no gap |  | in | logic-test.js R37 |
| Finished town: 2 per tile and 2 per banner (a 2-tile town = 4) |  | in | logic-test.js R36 |
| A monastery is finished when all 8 squares round it are filled: 9 points |  | in | logic-test.js R38 |
| After scoring, the followers of the feature return |  | in | logic-test.js R41 |
| Most followers takes all points; a tie pays every tied player in full |  | in | logic-test.js R44 |
| Game ends when the last tile has been placed |  | in | logic-test.js R21 |
| End: unfinished road 1 per tile |  | in | logic-test.js R48 |
| End: unfinished town 1 per tile and 1 per banner |  | in | logic-test.js R49 |
| End: unfinished monastery 1 plus 1 per neighbour |  | in | logic-test.js R50 |
| Farmers lie down, stay to the end and score only then |  | in | logic-test.js R42 |
| Fields are cut by roads, towns and the river; a field runs on through shared edges |  | in | logic-test.js R4 |
| End: each field pays its majority 3 per finished town touching it |  | in | logic-test.js R51 |
| A town touching two fields pays both |  | in | logic-test.js R54 |
| Most points wins |  | in | logic-test.js R59 |
| Passing 50 or 100: take a score tile |  | ours: the running number replaces it |  |
| A first game may leave farmers out |  | in: switch No farmers | exp-test.js |
| Gardens count like monasteries, but only the abbot stands there |  | in | game/abbot-test.js |
| Place the abbot instead of a follower, on a monastery or garden of the new tile |  | in | game/abbot-test.js |
| Turn without placing: the abbot may come home and score 1 per tile of its 3x3 |  | in | game/abbot-test.js |
| End: the abbot scores like a monk |  | in | game/abbot-test.js |

### River (first set) (2001, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| River tiles | 12 | 12 | in: test: game/graph_test.js section 10 | BOOK |
| of these: source tile | 1 | 1 | in: game/graph_test.js section 10 | BOOK |
| of these: end pond | 1 | 1 | in: game/graph_test.js section 10 | BOOK |
| of these: the middle tiles | 10 | 10 | in: game/graph_test.js section 10 | BOOK |
| Current compilation box variant: a longer river with a fork and two ponds (its text says 17, its tile list shows 12) | not public | 0 | not public: the compilation rule book contradicts itself; count the tiles on a box | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The start tile lies first | replaces: The source tile starts instead | in | game/graph_test.js |
| The start tile | replaces: Current book: it goes back to the box. First printing: it may be shuffled in | ours: first printing rule: it is shuffled into the main stack, so 73 tiles follow the river; the current book puts it back in the box. Kept, because the live game plays so | game/graph_test.js |
| Draw from the main stack | replaces: River tiles are drawn and placed first, the pond last | in | exp-test.js |
| Tiles must match edges | adds: A river tile must also continue the river | in | logic-test.js R70 |
| Free rotation | exception: The river may not turn back on itself: no two turns the same way | in | logic-test.js R70 |
| Followers on the new tile | exception: Allowed on river tiles (road, town, field, monastery), never on the water | in | exp-test.js |
| Fields | adds: The river separates fields; fields run round the source and the pond (some printings) | in | exp-test.js |

### Taverns and basilicas (2002, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 18 | 18 | in: exp-test.js | BOOK |
| of these: tiles with a tavern by a road | 6 | 6 | in: exp-test.js | BOOK |
| of these: basilica towns | 2 | 2 | in: exp-test.js | BOOK |
| of these: the other 10 (special splits of towns, roads, fields) | 10 | 10 | in: exp-test.js | BOOK |
| Champion, one per colour | 6 | 6 | in: exp-test.js | BOOK |
| Sixth player colour: 8 followers | 8 | 7 | ours: 7 in play; the eighth marks the score, which is a number here | BOOK |
| Sixth player abbot | 1 | 1 | in: exp-test.js | BOOK |
| 50/100 score tiles | 6 | 0 | ours: running number | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Finished road: 1 per tile | exception: With one or more taverns: 2 per tile (not more for two taverns) | in | logic-test.js R62 |
| End: unfinished road 1 per tile | exception: With a tavern: 0 | in | logic-test.js R63 |
| Finished town: 2 per tile and banner | exception: With one or two basilicas: 3 per tile and banner | in | logic-test.js R64 |
| End: unfinished town 1 per tile and banner | exception: With a basilica: 0 | in | logic-test.js R64 |
| Each follower counts 1 | adds: Champion counts 2 for majority; placed by the same rules, returns after scoring | in | logic-test.js R61 |
| Farmers count 1 | combination: A champion farmer counts 2 | in | exp-test.js |
| 2 to 5 players | replaces: Up to 6 | in | logic-test.js R71, exp-test.js |
| Special tiles | exception: Short road stubs only cut fields and take no follower; a monastery may cut a road in two | in | exp-test.js |

### Merchants and masons (2003, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 24 | 24 | in: exp-test.js | BOOK |
| Wine symbols | 9 | 9 | in: exp-test.js | BOOK |
| Grain symbols | 6 | 6 | in: exp-test.js | BOOK |
| Cloth symbols | 5 | 5 | in: exp-test.js | BOOK |
| Goods tokens | 20 | 20 | in: exp-test.js: 20 symbols, one token each | BOOK |
| Mason, one per colour | 6 | 6 | in: exp-test.js | BOOK |
| Hog, one per colour | 6 | 6 | in: exp-test.js | BOOK |
| Cloth draw bag (in the single expansion box, not in compilations) | 1 | 0 | ours: the computer stack is the bag | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Score a finished town | adds: The player who finished it also takes 1 token per goods symbol, with or without followers there | in | logic-test.js R68 |
| Final scoring | adds: For each of the three goods, most tokens = 10; ties all get 10 | in | logic-test.js R69 |
| Place a follower | adds: Or place the mason: on a road or town of the new tile that already holds your follower | in | exp-test.js |
| One tile per turn | adds: If your tile extends your mason's road or town, take a second full turn | in | logic-test.js R65 |
| Extra turn | exception: Never a third tile; figure and scoring on both halves | in | logic-test.js R65 |
| Returned figures | adds: Mason comes home when the feature scores (or your last follower leaves it); may be replaced on the second tile | in | exp-test.js |
| Majority | exception: Mason and hog never count | in | logic-test.js R67 |
| Place a follower | adds: Or place the hog: on a field of the new tile that already holds your farmer | in | exp-test.js |
| Field pays 3 per town | exception: With your hog there and you in the majority (ties included): 4 per town for you | in | logic-test.js R66 |
| Hog stays | adds: Goes home only if your last farmer leaves the field | in: happens with the wyrm and the towers | x7-test.js |
| Field adjacency of 7 new tiles | adds: Whether the field across a road stub touches the town | in: settled with public pictures of the tiles: the field beside a road that ends at the gate touches the town | logic-test.js R5 |
| With x2 | combination: The champion also lets you place a mason or hog | in | exp-test.js |

### Crown and outlaw (2003, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 5 | 5 | in | LIST |
| Crown tile and marker | 1 | 1 | in | LIST |
| Outlaw tile and marker | 1 | 1 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Finished town | adds: First to finish a town takes the crown; whoever later finishes a larger one (most tiles) takes it over | in | x7-test.js |
| Finished road | adds: Same for the outlaw and the longest road | in | x7-test.js |
| Final scoring | adds: Crown holder: 1 per finished town on the board; outlaw holder: 1 per finished road | in | x7-test.js |
| With x2 | combination: No extra for a basilica or tavern; the capital's city counts for the crown | part: no extra for basilica or tavern: in; the capital is not built yet | x7-test.js |
| With x17 | combination: A keep is not a finished town for the crown | in | x17-test.js |

### The walled capital (2004, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Big city tiles, 2x3 each (one city, 12 squares) | 2 | 0 | missing: printed city squares on record, the walled board is not built | BOOK |
| First printing: separate small city tiles | 12 | 0 | missing: printed city squares on record, the walled board is not built | BOOK |
| Overseer figure | 1 | 0 | missing: printed city squares on record, the walled board is not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Start tile | replaces: The two city tiles start the map (flag side = with effects); tiles next to them match edges and grid | in | x5-test.js |
| After scoring | adds: If your tile gave points to others and none to you, you may put 1 figure from supply into one of 4 quarters (keep, market, smithy, minster), then move the overseer to any quarter; once per turn | in | x5-test.js |
| Scoring a finished feature | adds: Before it is scored, from your left round to you, each may move figures from the matching quarter onto it, even past the one-follower limit (keep: town; smithy: road; minster: monastery/shrine; market: none) | in | x5-test.js |
| Quarter with the overseer | exception: Nobody may take figures out of it | in | x5-test.js |
| Game end | adds: If the overseer is not in the market, players in turn move market figures one by one to fields as farmers | in | x5-test.js |
| Fields | adds: The city counts as a finished town for the fields round it | in | x5-test.js |
| Abbot | exception: May enter the minster only | in | x5-test.js |
| With x2 / x11 / x41 | combination: Champion, cart (not market), reeve (keep only), showmaster may enter | in | x5-test.js |
| With x3 | combination: Each half of a double turn may send a figure in | in | x5-test.js |
| With x7 | combination: Wyrm, sprite and portal cannot go in | in | x5-test.js |
| With x8 | exception: Not to be combined: the river may become impossible | in | x5-test.js |
| With x9 | combination: No captures inside the city | in | x5-test.js |
| With x34 | combination: No shepherd inside; a figure from a quarter may go to an unfinished hill feature and gets the hill effect | in | x5-test.js |

### Besieged towns (magazine set) (2004, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 4 | 4 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Finished town 2 per tile and banner | exception: A town with a siege tile: 1 per tile and banner (with basilica 2) | in | small-test.js |
| End: unfinished town | exception: Besieged: 0 | in | small-test.js |
| Farmers 3 per finished town | exception: A besieged finished town pays double (6, with hog 8) | in | small-test.js |
| Followers stay until scoring | adds: At the end of your turn, if a monastery touches a siege tile (diagonal counts), one knight may go home | in | small-test.js |

### The wyrm and the lady (2005, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 30 | 30 | in: x7-test.js | BOOK |
| of these: volcano | 6 | 6 | in: x7-test.js | BOOK |
| of these: wyrm-moves | 12 | 12 | in: x7-test.js | BOOK |
| of these: magic gate | 6 | 6 | in: x7-test.js | BOOK |
| of these: lady | 6 | 6 | in: x7-test.js | BOOK |
| Wyrm | 1 | 1 | in: x7-test.js | BOOK |
| Sprite (guardian) | 1 | 1 | in: x7-test.js | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Placing a follower | exception: Not on a volcano tile; the wyrm moves onto that tile instead | in | x7-test.js |
| Turn | adds: A wyrm tile: after your figure, players in turn from you move the wyrm 1 orthogonal step, 6 steps in all, never back onto a tile visited in this move and never onto the sprite; it stops early if stuck | in | x7-test.js |
| Followers stay until scoring | adds: Every figure on a tile the wyrm enters goes home unscored (followers, champion, abbot, mason, hog, tower guard, reeve, cart, shepherd with flock). Not: tiles, tower floors, granary, bridge, keep figures, the capital's city | in | x7-test.js |
| Draw order | exception: Wyrm tiles drawn before the first volcano are set aside and shuffled back once the wyrm is in | in | x7-test.js |
| Joined town | adds: A lady tile joined to an occupied town may send home 1 knight of your choice; then you place or move no figure this turn | in | x7-test.js |
| Only the new tile takes a figure | exception: A magic gate lets the follower go onto any earlier tile, unoccupied and unfinished | in | x7-test.js |
| Turn without placing | adds: You may stand the sprite beside one of your followers instead | in | x7-test.js |
| Sprite | adds: +1 at the start of your turn if still beside yours; +3 to you when that follower's feature is scored; its tile is closed to the wyrm | in | x7-test.js |
| Tile kinds | adds: Monastery inside a town (monk and knight separate); tunnel road joins while fields stay apart | in | game/geo-exp-test.js |
| With x3 | combination: Losing your last knight/traveller/farmer also sends your mason or hog home; a gate cannot place mason or hog; the start-of-turn sprite point is not paid again on the double turn; after moving the sprite no mason or hog | in | x7-test.js |
| With x9 | combination: The sprite does not protect from capture; the wyrm eats a tower guard | in | x9-test.js |
| With x17 | combination: The wyrm cannot eat keep figures; the sprite may not stand in a keep (official clarification) | in | x17-test.js |
| With x41 | combination: The sprite on an acrobat covers the whole stack; a gate may place on an acrobat spot | in | x41-test.js |

### River (second set) (2005, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| River tiles | 12 | 12 | in | BOOK |
| of these: source | 1 | 1 | in | BOOK |
| of these: fork | 1 | 1 | in | BOOK |
| of these: pond with volcano | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| River set-up | replaces: Source first, fork is the first turn, pond with volcano at the bottom; tiles may go on either branch | in | small15-test.js |
| River | exception: No turning back; the two branches may not be joined | in | small15-test.js |
| Last river tile | adds: No follower on the volcano pond; the same player takes another turn from the main stack | in | small15-test.js |
| Fields | adds: A hog-herd tile adds 1 per town to farmers of its field (on top of the hog, not to granaries) | in | small15-test.js |
| With x1 | combination: May be joined to one long river with one source and one pond | in | small15-test.js |
| With x7 | combination: The wyrm starts on the volcano pond | in | small15-test.js |

### Watch keeps and hostages (2006, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles with a tower base | 18 | 18 | in: faces read from public pictures; x9-test.js | BOOK |
| Tower floors | 30 | 30 | in: shared out by number of players (2 x 10, 3 x 9, 4 x 7, 5 x 6, 6 x 5), at most 30; x9-test.js | BOOK |
| Tile-dispenser tower | 1 | 0 | ours: the tile pile with its number at the top of the screen does this job | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Floors each: 10 (2 players), 9 (3), 7 (4), 6 (5), 5 (6) | in | x9-test.js |
| Place a follower | adds: Or: put a floor on a free base or open tower, or put a follower on top of a tower, which closes it until the end or capture | in | x9-test.js |
| Followers stay until scoring | adds: After adding a floor you may capture 1 follower on that tile or in the 4 straight directions, as many tiles away as the floor is high (gaps and towers do not block); taking your own just returns it | in | x9-test.js |
| Score | adds: Two players holding each other's followers swap at once; on your turn you may buy one back for 3 points (not below 0), paid to the captor | in | x9-test.js |
| With x2/x11/abbot | combination: Champion may sit on a tower; abbot, cart, reeve, granary, shepherd may not. Capturable: champion, cart, reeve, abbot, bridge follower; not hog, mason, granary, shepherd, keep or city figures, neutral pieces | part: all in except the capital (x5) | x9-test.js, x11-test.js |
| With x41 | combination: Capturing an acrobat: pick any one in the stack; the showmaster may sit on a tower | in | x41-test.js |

### Magazine river set (second publisher) (2006, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles, 1 source included | 12 | 0 | missing: 10 land and 2 water tiles on record; set-up of the water pieces not public | LIST |
| Tile functions (mirrored or plain versions of known tiles; a source with a road) | not public | 0 | missing: 10 land and 2 water tiles on record; set-up of the water pieces not public | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| River | replaces: The source has a road leaving it, so it cuts the field; use only one source | in | small19-test.js |

### Abbeys and reeves (2007, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 12 | 12 | in: faces read from public pictures; x11-test.js | BOOK |
| Abbey tiles | 6 | 6 | in: one abbey tile for each of up to six players; x11-test.js | BOOK |
| Reeve figures | 6 | 6 | in: one reeve for each of up to six players; x11-test.js | BOOK |
| Cart figures | 6 | 6 | in: one cart for each of up to six players; x11-test.js | BOOK |
| Granary figures | 6 | 6 | in: one granary for each of up to six players; x11-test.js | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Each player: 1 abbey tile, 1 reeve, 1 cart, 1 granary | in | x11-test.js |
| Draw a tile | replaces: Instead you may place your abbey, only into a hole with all 4 sides taken; it always fits and closes those sides | in | x11-test.js |
| Monastery scoring | adds: The abbey scores like a monastery | in | x11-test.js |
| Majority | adds: Reeve: only in a town with no knights or reeves; counts as many followers as the town has banners (0 possible); town value unchanged | in | x11-test.js |
| Place a follower | adds: Or the granary on a point where 4 tiles meet in one field (even with farmers, not with another granary); it stays to the end | in | x11-test.js |
| Farmers score only at the end | exception: Placing a granary scores that field at once (3 per town) and farmers go home; a field with farmers joined to a granary field scores 1 per town this turn and farmers go home; no farmers on a granary field | in | x11-test.js |
| Final scoring | adds: Each granary: 4 per finished town of its field; several granaries all score | in | x11-test.js |
| Returned follower | adds: Cart: road, town or monastery, never field; after scoring it may move to an adjacent (same tile or 8 round it) directly connected, unfinished, empty feature, else it goes home; several carts decide in turn order | in: the cart follows the annotated rule book: only places directly connected on the same tile, or across an abbey side | x11-test.js |
| With x3 | combination: Hog adds 1 per town in both early granary scorings (4 and 2); it may be placed on the joining tile and then goes home | in | x11-test.js |
| With x7 | combination: Wyrm cannot eat a granary; no gate or sprite for a granary; reeve and cart may use gates | in | x11-test.js |
| With x17 | combination: Every field scoring counts a keep as 1 more than a town; a reeve in a keep scores nothing for it | in | x17-test.js |
| With x3 abbey | combination: An abbey extends no road or town, so it gives no double turn; goods of a town it closes go to its placer | in | x11-test.js |

### Shrines and heretics (2008, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Shrine tiles | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Tile placement | exception: A shrine may not touch 2 monasteries, nor a monastery 2 shrines | in | small-test.js |
| Monastery | adds: A shrine works like a monastery; a follower there is a heretic (abbot may use it) | in | small-test.js |
| Monastery scores 9 | exception: Heretic and monk on touching tiles duel: the first finished scores 9, the other then 0; both at once: both 9; both go home | in | small-test.js |
| Final scoring | adds: Open duels are ignored; both score as usual | in | small-test.js |
| With x2/x11/x34/x41 | combination: Champion, cart, showmaster may use shrines; a monk in an abbey can duel; vineyards count for the duel winner only | in | small-test.js |

### Shrines, sieges and blank tiles (second publisher) (2008, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Shrine tiles (x12 again plus one crossroads) | 6 | 5 | part: the five of x12; the extra crossroads tile is a base tile | LIST |
| Siege tiles (x6 redrawn) | 4 | 4 | in: the same four tiles as in x6 | LIST |
| Blank tiles | 2 | 0 | missing | LIST |
| Land tiles in all (two sources of one compilation say 10 plus 2 blanks) | 10 | 0 | missing | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Besieged town | replaces: As x6, but the escape monastery may touch any tile of the besieged town | part: played by the rule of x6: the priory must touch a siege tile | small-test.js |
| Shrines | adds: As x12 | in | small-test.js |

### The fair and the sling (2008, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles with a fair | 12 | 12 | in | BOOK |
| Throwing tokens, 4 kinds for 6 colours | 24 | 24 | in: drawn as stones in the seat colour; the game chosen applies to the whole round | BOOK |
| Sling | 1 | 1 | in | BOOK |
| Measuring board | 1 | 1 | in: distances are measured by the game | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turn | adds: After a turn with a fair tile, a round: the active player picks a token kind, each throws once in turn order | in | x14-test.js |
| Knock-down | adds: Every follower the token touches (and followers they hit) goes home, the thrower's too | in | x14-test.js |
| Swap | adds: Token lying on the map: the thrower may trade one own follower (supply or map) for the nearest opponent follower | in | x14-test.js |
| Aim | adds: Closest token to the new fair tile: 5 points, ties all 5 | in | x14-test.js |
| Catch | adds: Each in turn throws to the left neighbour: caught 5 to catcher; far enough but missed 5 to thrower; too short 5 to catcher; touched not held 5 to thrower | in | x14-test.js |
| Hand skill | replaces: A screen needs our own aiming gesture | in: our own gesture: tap a target, a ring swings round it, tap again to let go; toss and catch stop a swinging marker | x14-test.js |

### Wheel of luck (stand-alone set) (2009, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 72 | 0 | missing: printed wheel board not on record | BOOK |
| of these: tiles with a wheel mark | 19 | 0 | missing: printed wheel board not on record | BOOK |
| Wheel board (4x4 tiles, also start tile) | 1 | 0 | missing: printed wheel board not on record | BOOK |
| Big pig marker | 1 | 0 | missing: printed wheel board not on record | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Start tile | replaces: The wheel board starts the map; its edges count as land | in | x15-test.js |
| Draw | adds: A wheel tile first moves the pig and triggers the sector it stops on, then the tile is placed | in | x15-test.js |
| Sector: luck | adds: Active player +3 | in | x15-test.js |
| Sector: tax | adds: Each player: per knight 1 plus 1 per banner in that town | in | x15-test.js |
| Sector: famine | adds: Each farmer: 1 per finished town of the field, no majority needed | in | x15-test.js |
| Sector: storm | adds: Each player 1 per follower in supply | in | x15-test.js |
| Sector: inquisition | adds: Each player 2 per monk | in | x15-test.js |
| Sector: plague | adds: Each player returns 1 follower from a tile (not from a crown space), active first | in | x15-test.js |
| Place a follower | adds: Or on a free crown space of the wheel | in | x15-test.js |
| Crown spaces | adds: When the pig stops on a sector: single space 3; in a 2-space sector a lone follower 6, two followers 3 each; then they go home | in | x15-test.js |

### Underpasses (magazine set) (2009, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 4 | 4 | in | BOOK |
| Underpass tokens, 6 colours | 12 | 12 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: 2 players take 3 pairs each, 3 players 2 pairs | in | small8-test.js |
| Turn | adds: You may put a token on a free tunnel mouth anywhere, besides your follower | in | small8-test.js |
| Road | exception: A road at a mouth is not finished; two tokens of one colour join two mouths into one road for everyone | in | small8-test.js |

### Spans, keeps and market auctions (2010, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 12 | 12 | in | BOOK |
| of these: bazaar | 8 | 8 | in | BOOK |
| of these: other | 4 | 4 | in | BOOK |
| Keeps | 12 | 12 | in | BOOK |
| Bridges | 12 | 12 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: 2-4 players 3 bridges and 3 keeps each; 5-6 players 2 and 2 | in | x17-test.js |
| Edges must match | exception: A road may run into a field if you bridge it on that turn | in | x17-test.js |
| Turn | adds: You may lay 1 bridge on the new tile or a tile touching it: both ends in field, straight across, 1 per tile, stays; counts as road, cuts no field or town | in | x17-test.js |
| Place a follower | adds: On the new tile's bridge like a road | in | x17-test.js |
| Finished 2-tile town scores 4 | replaces: Its owner may instead cover it with a keep and move the knight in; no points now | in | x17-test.js |
| Scoring | adds: The first feature finished afterwards on the 6 squares round the keep (the two keep tiles and two beside each long side) pays its full value also to the keep owner, even if nobody stood there; the follower goes home; compulsory; several in one tile: keep owner picks; keeps can trigger each other | in | x17-test.js |
| Final scoring | adds: Unpaid keep 0; a keep is worth 4 to farmers and cuts fields | in | x17-test.js |
| Draw | adds: A bazaar tile: after your turn draw as many tiles as players (skip if too few left); left neighbour picks one and bids, others raise or pass once; picker buys from or sells to the top bidder; winner of a tile is out; last tile free; then place in order from the first buyer. No follower on the bazaar; an auctioned bazaar starts no new auction; scores may go below 0 | in | x17-test.js |
| Bazaar variant | adds: No bidding: from the left each takes and places one of the drawn tiles | in | x17-test.js |
| With x2/x3/x11/x41 | combination: Champion, mason, cart, showmaster may use bridges; champion, cart, reeve, showmaster may hold keeps; keeps count tavern, basilica and vineyard extras; hog field: keep 5 | in | x17-test.js |
| With x3 | combination: The extra turn comes first, then the auction (the annotated rule book, clarified 2013) | in | x17-test.js |
| With x7 | combination: A wyrm tile placed during an auction moves the wyrm at once | in | x17-test.js |
| With x34/x41 | combination: Bridges may sit on vineyards, hills, circus tiles, and on an acrobat tile without acrobats | in | x41-test.js |

### Field signs (first set) (2010, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a follower | adds: After a marked tile the active player picks for all, from the left, self last: add one follower beside one of your own of the marked kind, or take one of that kind home | in | small2-test.js |
| Kinds | adds: Pitchfork: farmers; club: travellers; shield: knights. Who has none is skipped | in | small2-test.js |
| Shapes | adds: The shapes cut roads and fields and take no follower | in | small2-test.js |

### The fever (magazine set) (2010, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Outbreak tiles | 6 | 6 | in | BOOK |
| Outbreak markers | 6 | 6 | in | BOOK |
| Flea markers | 18 | 18 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: 17 base tiles are drawn before any outbreak tile can appear | in | small16-test.js |
| Turn | adds: An outbreak tile gets the next numbered marker, no follower there; from then each turn the active player spreads one flea to a tile orthogonally next to an active area | in | small16-test.js |
| Followers stay | adds: Followers on a tile that gets a flea go home unscored | in | small16-test.js |
| Turn | adds: Each player may move 1 own follower along the same road, town or field, not over or onto infected tiles; travellers not past crossings; monks cannot flee | in: offered to followers on a tile beside the fever; the book leaves open who may flee | small16-test.js |
| Areas | adds: Only the newest of merged outbreaks stays active; used-up outbreaks stay safe; all 18 fleas in one area: move one each turn | in | small16-test.js |

### The arcade (single tile) (2010, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tile | 1 | 0 | missing | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Final scoring | adds: Placer picks one of two uses of the tile; one gives a follower owner of the finished town a bonus at game end | not public: only partly given in the compilation; unofficial set |  |

### Jubilee festival (2011, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 10 | 10 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a follower | adds: On a marked tile: place as usual, OR take any one own figure anywhere back to supply, OR neither | in | small-test.js |
| With x5/x15 | combination: Figures may leave the capital's city or a crown space; prisoners not | part: prisoners and keeps are safe; the capital (x5) and the wheel (x15) are not in | small-test.js |

### The shadow helper (2011, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Shadow figures, 6 colours | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One figure per turn | adds: You may place the shadow as a second follower on another free feature of the same tile; it counts as a follower and returns for reuse | in | small2-test.js |
| With x3/x7/x21 | combination: It is always the last figure placed; not after the lady removed a knight; allowed after a festival removal; not both through a gate | in | small2-test.js |

### The schoolhouse (2011, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| School tiles (one block by the start tile) | 2 | 0 | missing: tile record shows six roads at the school, rules count five | BOOK |
| Teacher figure | 1 | 0 | missing: tile record shows six roads at the school, rules count five | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Two school tiles stand beside the start tile | in | small7-test.js |
| Finished road | adds: Whoever finishes a road leading to the school takes the teacher after scoring | in | small7-test.js |
| Next scoring | adds: Teacher holder gets the same points as the next scoring (twice if it is theirs), then returns the teacher; all school roads finished: teacher stays | in | small7-test.js |
| Combinations | exception: Made for base and x2 only | in | small7-test.js |

### Gliders (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 8 | 8 | in | BOOK |
| Die with 1,1,2,2,3,3 | 1 | 1 | in | BOOK |
| Field-sign bonus tile (not sold alone) | 1 | 0 | missing: one promo tile of the field-sign kind; no public picture found | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Only the new tile takes a follower | exception: On a flyer tile you may launch instead: roll, move 1-3 tiles the way it points, place on any unfinished road, town or monastery there, even occupied; never a field; else the follower returns and the turn places nothing | in | small4-test.js |

### Royal messengers (2012, off: not finished yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Message tiles | 8 | 8 | in | BOOK |
| Messenger figures (second score marker) | 6 | 6 | in | BOOK |
| Field-sign bonus tile | 1 | 0 | missing: one promo tile of the field-sign kind; no public picture found | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Score track | replaces: Each scoring moves your normal OR your messenger marker; both are added before final scoring | part: the game picks the marker for you: the one that brings a message, else the lower one | small5-test.js |
| Scoring | adds: Ending alone on 0 or a multiple of 5 draws a message: do it or take 2; card goes to the bottom | in | small5-test.js |
| Message 1 | adds: Score your least valuable road you stand on, as at game end; stay | in | small5-test.js |
| Message 2 | adds: Same for your least valuable town | in | small5-test.js |
| Message 3 | adds: Same for your least valuable monastery | in | small5-test.js |
| Message 4 | adds: Draw and place one more tile with a figure | in | small5-test.js |
| Message 5 | adds: 2 per banner in towns where you have a knight | in | small5-test.js |
| Message 6 | adds: 2 per knight | in | small5-test.js |
| Message 7 | adds: 2 per farmer | in | small5-test.js |
| Message 8 | adds: Score one of your features as at game end for you alone and take the follower back (may decline points) | in | small5-test.js |
| With x2 | combination: Tavern road/basilica town unfinished count 0 in messages; champion counts 1 in messages 6 and 7 | in | small5-test.js |
| With x3 | combination: Each half of a double turn may draw | in | small5-test.js |

### River crossings by ferry (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Lake tiles | 8 | 8 | in | BOOK |
| Ferries | 8 | 8 | in | BOOK |
| Field-sign bonus tile | 1 | 0 | missing: one promo tile of the field-sign kind; no public picture found | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a follower | adds: A traveller on a new lake tile: also lay a ferry joining 2 of its road ends; the others end there | in | small6-test.js |
| Road | adds: When you extend a road with a ferry you may re-lay the nearest one (two if the road goes two ways); once per ferry per turn; finished roads can reopen | in | small6-test.js |
| Turn order | replaces: Tile, figure, place ferry, move ferry, score | in | small6-test.js |
| With x2/x3 | combination: Lake tiles of x2 are not ferry lakes; moving a ferry gives no double turn | in | small6-test.js |

### Buried silver-and-gold (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gold tiles | 8 | 8 | in | BOOK |
| Gold bars | 16 | 16 | in | BOOK |
| Value table tile | 1 | 1 | in | BOOK |
| Field-sign bonus tile | 1 | 0 | missing: one promo tile of the field-sign kind; no public picture found | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a tile | adds: On a gold tile put 1 bar on it and 1 on a neighbour | in | small3-test.js |
| Scoring | adds: Whoever controls a finished feature takes all bars on its tiles (monastery: 3x3); ties take one each in turn, active first | in | small3-test.js |
| Final scoring | adds: Unclaimed bars are dropped; each bar worth 1 (1-3 bars), 2 (4-6), 3 (7-9), 4 (10+) | in | small3-test.js |

### The two spellcasters (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Marked tiles | 8 | 8 | in | BOOK |
| Mage | 1 | 1 | in | BOOK |
| Witch | 1 | 1 | in | BOOK |
| Field-sign bonus tile | 1 | 0 | missing: one promo tile of the field-sign kind; no public picture found | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a tile | adds: On a marked tile you must first put or move mage or witch onto an unfinished road or town, never both on one; none possible: remove one | in | small3-test.js |
| Feature score | exception: Mage: +1 per tile; witch: half, rounded up (after tavern/basilica bonus); then that figure leaves | in | small3-test.js |
| Final scoring | combination: Same; an unfinished tavern road with mage pays 1 per tile; no banners for the mage | in | small3-test.js |

### Toll thieves (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bag tiles | 8 | 8 | in | BOOK |
| Robber figures, 6 colours | 6 | 6 | in | BOOK |
| Field-sign bonus tile | 1 | 0 | missing: one promo tile of the field-sign kind; no public picture found | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a tile | adds: On a bag tile put your robber on a track square with another player's marker (or move it); the next player without a robber out does the same | in | small4-test.js |
| Scoring | adds: When that marker moves you also score half, rounded up; robber goes home; compulsory; own points cannot be stolen; stolen points cannot be stolen again | in | small4-test.js |
| Final scoring | adds: Robber still on the track: 3 | in | small4-test.js |
| With x25 | combination: Robbed points can trigger a message | in | small4-test.js |

### Field signs (second set) (2012, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a follower | adds: After a marked tile the active player picks for all, from the left, self last: add one follower beside one of your own of the marked kind, or take one of that kind home | in | small2-test.js |
| Kinds | adds: Pitchfork: farmers; club: travellers; shield: knights. Who has none is skipped | in | small2-test.js |
| Shapes | adds: The shapes cut roads and fields and take no follower | in | small2-test.js |

### Compass roses (2012, own start: off, the river stays on): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Compass tiles | 6 | 6 | in | LIST |
| of these: compass start tile | 1 | 1 | in | LIST |
| of these: quarter compass tiles | 4 | 4 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Start tile | replaces: The compass tile starts and splits the table into 4 quarters (its row and column count for both) | in | small3-test.js |
| Scoring | adds: A quarter tile placed in its own quarter scores its placer 3 at once | in | small3-test.js |
| Compass tile drawn later | adds: It becomes the new centre | in | small3-test.js |
| Magazine printing | replaces: Only north/south halves | missing: we play the four quarters of the later printing |  |

### Little buildings (magazine set) (2012, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Building tokens (6 houses, 6 towers, 6 sheds) | 18 | 18 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Shared out evenly, rest back | in | small2-test.js |
| Place a follower | adds: Or lay one building on the new tile | in | small2-test.js |
| Scoring | adds: Each building on a tile of a scored road, town, field or 3x3 monastery adds 1, also at game end; variant: tower 3, house 2, shed 1 | in | small2-test.js |

### Camped armies (2013, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Finished town | exception: Besieged: 1 per tile and banner (basilica 2) | in | small-test.js |
| End | exception: Unfinished besieged town 0 | in | small-test.js |
| Farmers | exception: A finished besieged town pays double | in | small-test.js |
| Turn | adds: A monastery touching a besieger tile lets one knight go home at turn end | in | small-test.js |

### Hills, flocks and vineyards (2014, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 18 | 18 | in: faces as in the printed record | BOOK |
| of these: hill tiles (8), vineyards (8), monasteries (2): split per online summary | 18 | 18 | in | LIST |
| Flock tokens | 18 | 18 | in | BOOK |
| of these: 1 sheep | 4 | 4 | in | BOOK |
| of these: 2 sheep | 5 | 5 | in | BOOK |
| of these: 3 sheep | 5 | 5 | in | BOOK |
| of these: 4 sheep | 2 | 2 | in | BOOK |
| of these: wolf | 2 | 2 | in | BOOK |
| Bag | 1 | 1 | in: the draw is random | BOOK |
| Shepherds | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a follower | adds: Or a shepherd on a field of the new tile (farmer may be there; no second shepherd): draw a token at once; wolf: back in the bag and shepherd home | in | x34-test.js |
| Turn | adds: When you extend your shepherd's field: after your figure either draw again (wolf loses the flock) or drive home: score the sheep shown | in | x34-test.js |
| Joined flocks | adds: Wolf empties all; driving home pays every shepherd of the field the whole total | in | x34-test.js |
| Closed field | adds: A field fully closed by roads and towns drives home at once | in | x34-test.js |
| Final scoring | adds: Flocks still out score 0 | in | x34-test.js |
| Draw a tile | adds: A hill tile gets a second unseen tile under it (that tile is out of the game) | in | x34-test.js |
| Majority | exception: Tie on a feature with a follower on its hill tile: the hill player alone scores (also at the end, farmers too) | in | x34-test.js |
| Monastery 9 | adds: +3 per vineyard on the 8 round it, finished monasteries only; not on gardens or an early abbot | in | x34-test.js |
| With x2/x3/x11/x41 | combination: Champion, hog, granary, showmaster share fields with a shepherd; champion, cart, reeve (with banners), showmaster use hills | in | x41-test.js |
| With x7 | combination: Wyrm eats only the shepherd on its tile with that flock; no sprite on a shepherd | in | x34-test.js |
| With x9 | combination: Shepherds cannot be captured | in | x34-test.js |
| With x11 | combination: No abbey under a hill; hill at a granary corner does nothing; abbeys use vineyards | in | x34-test.js |
| With x17 | combination: Bridges and keeps may be on hills; at auction the hidden tile is drawn only when placing | in | x34-test.js |

### Famous monasteries (first country set) (2014, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Monastery tiles | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Monastery | adds: Place as monk (normal) or as abbot (lying marker), decided when placing | in | small14-test.js |
| Final scoring | exception: Abbot: 1 for the tile plus 1 per unbroken tile in its row and column in all 4 directions; never returns during the game | in | small14-test.js |
| With x17/x12 | combination: An abbot monastery never counts as finished (no keep pay, no duel) | in | small14-test.js |

### Famous monasteries (second country set) (2014, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Monastery tiles | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Monastery | adds: Place as monk (normal) or as abbot (lying marker), decided when placing | in | small14-test.js |
| Final scoring | exception: Abbot: 1 for the tile plus 1 per unbroken tile in its row and column in all 4 directions; never returns during the game | in | small14-test.js |
| With x17/x12 | combination: An abbot monastery never counts as finished (no keep pay, no duel) | in | small14-test.js |

### Half tiles (2014, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Triangle tiles, magazine set | 12 | 12 | in | BOOK |
| Triangle tiles, shop set | 12 | 12 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Each player is dealt 3 half tiles; those with a sign of another box only with that box | in | half-test.js |
| Draw a tile | replaces: Instead you may lay one of your half tiles; a short side, or the long side on another half tile, must continue the land; the long side never lies against a square tile | in | half-test.js |
| Follower | adds: On the half tile just laid, also when the other half of the square holds one | in | half-test.js |
| Road and town | exception: Each half tile counts as a tile | in | half-test.js |
| Monastery | exception: Half tiles count as tiles; two in one square count once | in | half-test.js |
| Hill, vineyard, sheep | combination: Work with the hills box; the sheep add 3 to a flock driven home | in | half-test.js |
| Field sign | combination: The mover names towns, roads or fields | in | half-test.js |
| Game end | replaces: After the turn with the last square tile; unplayed half tiles are lost | in | half-test.js |

### City festival promo (2014, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 3 | 0 | missing: the two tile records disagree | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Finished town | adds: With the congress hall: majority +3 | in | small17-test.js |
| Churches | adds: Score as monasteries; then the player with most followers on the 3x3 gets 3 more (ties all) | in | small17-test.js |

### Fair promo tile (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tile | 1 | 0 | missing | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Rules | adds: No rules of its own | not public: compilation: the tile came without rules |  |

### Lookout towers (2014, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles (one summary says 12 in parts, 6 in set-up) | 12 | 12 | in | BOOK |
| Kinds of bonus | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a follower | adds: On the tower tile as road, town or field follower, never on the tower | in | small13-test.js |
| Scoring | adds: When your road or town with a follower on the tower tile finishes, you also score the tower over its 3x3: 2 per follower, or 2 per banner, or 3 per monastery, or 1 per tile with a road, or 1 per tile with town; farmers never trigger | in | small13-test.js |

### The big tent (2017, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 20 | 20 | in: faces as in the printed record | BOOK |
| of these: circus tiles | 12 | 12 | in: faces as in the printed record | BOOK |
| of these: acrobat tiles | 8 | 8 | in: faces as in the printed record | BOOK |
| Animal tokens | 16 | 16 | in | BOOK |
| of these: worth 7 | 1 | 1 | in | BOOK |
| of these: worth 6 | 2 | 2 | in | BOOK |
| of these: worth 5 | 3 | 3 | in | BOOK |
| of these: worth 4 | 5 | 5 | in | BOOK |
| of these: worth 3 | 4 | 4 | in | BOOK |
| of these: worth 1 | 1 | 1 | in | BOOK |
| Tent | 1 | 1 | in | BOOK |
| Showmaster figures | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Animal tokens stacked face down; each player gets a showmaster | in | x41-test.js |
| Circus tile | adds: First one gets a hidden token and the tent; no follower on the circus spot; spots close roads and cut fields | in | x41-test.js |
| Turn | adds: Next circus tile: score finished features, reveal the token, each figure on the 3x3 round the tent scores its value and stays; tent moves to the new tile with a new token; once more before final scoring | in | x41-test.js |
| Place a follower | adds: Acrobat tile has 2 spots; also usable when you later place next to it; a third on top completes the stack (mixed colours, followers only) | in | x41-test.js |
| Turn | adds: Instead of placing, score any full stack: 5 per acrobat to its owner | in | x41-test.js |
| Final scoring | adds: Every acrobat 5 | in | x41-test.js |
| Majority | adds: Showmaster works as a follower; when scored or at the end also 2 per circus/acrobat tile on or round it, even without the majority; never an acrobat | in | x41-test.js |
| With x2/x3/x11 | combination: Champion, abbot, cart, reeve score at the circus; mason, hog, granary, shepherd do not | in | x41-test.js |
| With x17 | combination: Keep figures score if part of the keep is in the 3x3; a stack does not pay a keep; bridges as in x17 | in | x41-test.js |

### Fair-city markets (2017, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double-size tiles | 4 | 0 | missing: one outer edge of the double tiles not on record | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Start tile | replaces: The four double tiles form a closed town that starts the map; a finished town for fields | in | x42-test.js |
| Finished road | adds: Linked with the city: each scoring seat may give up the points and send one follower from it to a trade; one a seat in each; it stays | in | x42-test.js |
| Wagon makers | adds: 1 more for each tile of every finished road the seat scores | in | x42-test.js |
| Mint | adds: 3 for each banner of a finished town in which the seat has a follower | in | x42-test.js |
| Book binders | adds: 4 for each finished priory of anybody | in | x42-test.js |
| Tanners | adds: At the end 2 for each farm building in fields with the majority | ours: our tiles have no farm buildings: 2 for each finished town beside the field | x42-test.js |

### Orchards (2018, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Tree tiles | 6 | 6 | in | BOOK |
| Fruit tokens (values 5,4,3,2 for each of 6 fruits) | 24 | 24 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a tile | adds: A tree tile gets 4 tokens of one fruit | in | small9-test.js |
| Turn | adds: Follower on the tree tile, or later on a tile next to it (also diagonal): harvest (score the top token and keep it) or sell 1-4 tokens of different fruit for 3/6/10/15 | in | small9-test.js |
| Final scoring | adds: Each unsold token 1 | in | small9-test.js |
| Combinations | exception: Made for the base box; none official | in | small9-test.js |

### Toll houses (2019, off: not in the game yet): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 10 | 0 | missing: needs a way of play that is not built | LIST |
| Toll tokens | 6 | 0 | missing: needs a way of play that is not built | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Road | adds: Toll crossroads | not public: searched the web and publisher pages; only counts from an encyclopedia |  |

### Country maps (2019, off by default (a start of its own)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| First map sheet (157 squares, 7 printed towns, 14 border links) | 1 | 1 | in | photo |
| Other map sheets (sold singly) | not public | 0 | missing: border links of a second sheet are not read; the others not seen | BOOK |
| Map markers | 30 | 0 | missing: only for variants; the split of the values 1 and 2 is not public | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Map is open | replaces: Tiles only on printed squares; the start tile and two random tiles on the three start villages | in | map-test.js |
| 7 followers | replaces: 9 per player | in | map-test.js |
| Printed towns | adds: Open for all once a tile touches them; count as tiles | in | map-test.js |
| Border | adds: A printed road or town must be matched and counts as a tile; elsewhere any side fits and is finished | in | map-test.js |
| Banners | exception: 2 on roads and towns, 1 at the end | in | map-test.js |
| Priory at the border | exception: Needs and pays only the squares there are | in | map-test.js |
| Village variants and markers | adds: Optional ways to play | missing: optional in the rule sheet |  |
| Ferry lines | adds: Only on other sheets | missing |  |

### Peasant risings (2020, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 12 | 0 | missing: rising sign of each tile not on record | BOOK |
| of these: town sign | 5 | 0 | missing: rising sign of each tile not on record | BOOK |
| of these: road sign | 4 | 0 | missing: rising sign of each tile not on record | BOOK |
| of these: monastery sign | 3 | 0 | missing: rising sign of each tile not on record | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: 3 of the 12 go back unseen | in | small10-test.js |
| Draw | adds: A rising tile: from the active player on, each sends home all own unprotected followers on that feature kind and scores 2 per protected one; stops after the first player who had to return one | in | small10-test.js |
| Place a follower | adds: May lie down to be protected; farmers are never hit; protection ends when scored | in | small10-test.js |

### Gift cards (2020, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Cards | 25 | 25 | in | BOOK |
| 5 kinds x 5 cards | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Place a tile | adds: If your tile adds to another player's road or town, draw 1 card (max 1); before placing on a later turn you may play exactly 1 | in | small12-test.js |
| Cards: synod | adds: A follower from supply onto any unfinished monastery, even occupied | in | small12-test.js |
| Cards: road sweeper | adds: Score any unfinished road now; the follower goes home | in | small12-test.js |
| Cards: cash out | adds: Take back one of your followers and score 2 per follower on that feature | in | small12-test.js |
| Cards: change of front and take two | adds: Effects are on the second page (German/English) | in | small12-test.js |

### Way markers (2021, off: not in the game yet): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles (each shows 2 of 3 sign types) | 12 | 0 | missing: signs of each tile not on record | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Finished road | adds: Also score signs the road obeys on the next tile (left, straight, right): 1 each if one type, 2 if two, 3 if all three; a road ending on the next tile does not count | in | small11-test.js |
| Final scoring | adds: 1 per correct sign on your roads | in | small11-test.js |
| Combinations | exception: None official | in | small11-test.js |

### Wagers (2022, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bookmaker tiles | 10 | 10 | ours: faces and chips as in the printed record | BOOK |
| Chips | 36 | 36 | ours: 5 of the 6 chip kinds are on the sheet; the sixth (3/5) is ours | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| After scoring | adds: After the complete turn with a betting tile each player may lay one chip face down on it; none if every road and town of the tile is finished, none on the last tile | in | small18-test.js |
| Settling | adds: When a road or town of that tile is finished, after the usual scoring: a chip with the number of its tiles brings that number; the single 4 brings 8; a plus counts for more tiles too | in | small18-test.js |
| Two at once | adds: The player whose turn it is decides which feature the chips count for, before they are turned | in | small18-test.js |
| Chips | adds: Go back to their owners after settling | in | small18-test.js |
| Game end | adds: All chips left are settled first in the final scoring, with the tiles laid so far | in | small18-test.js |

### Fog and ghosts (2023, off by default (a start of its own)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Land tiles | 60 | 60 | in | BOOK |
| Large start tile (four squares) | 1 | 1 | in | BOOK |
| Guards | 30 | 30 | in | BOOK |
| Ghosts | 15 | 15 | in | BOOK |
| Goal tile and hounds (only the co-operative game) | 3 | 0 | missing: co-operative levels are not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Start tile | replaces: The large tile with the ruin starts the map | in | ghost-test.js |
| Followers | replaces: 5 followers and 2 guards each; 3 more guards of each colour wait | in | ghost-test.js |
| Place a tile | adds: Fog need not match; it parts fields like a town | in | ghost-test.js |
| Before the follower | adds: Fog bank longer: a ghost beside a rival's follower; foggy side against a clear side: one beside an own follower | in | ghost-test.js |
| Third ghost | adds: Drives the follower off | in | ghost-test.js |
| Scoring | exception: -2 for each ghost beside a scored follower, no total below 0 | in | ghost-test.js |
| Guard | exception: Never gets a ghost | in | ghost-test.js |
| Graveyard | adds: Surrounded: the keeper comes home with one more guard | in | ghost-test.js |
| Old castle | adds: Surrounded: 2 for each foggy tile of the nine; at the end 1 and 1 for each foggy tile round it | in | ghost-test.js |
| Final scoring | adds: -1 for each ghost; graveyards nothing | in | ghost-test.js |
| Co-operative game | replaces: Six levels, all players against the fog | missing |  |

### Other promo tiles and regional sets (after 2014) (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Fair, magazine and country promos, building sets, sheds | not public | 0 | not public: no open complete list: the two fan wikis refused (bot wall, payment wall); encyclopedia page lists none | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Rules | adds: Unknown | not public: as above |  |
