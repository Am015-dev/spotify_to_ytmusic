# Rampart and Vine: rule changes of every expansion, read before building

Own names; the key to the published boxes is not in the repo. Numbers and state per row: coverage.json. Text is our own wording.
BOOK = rule book, LIST = fan compilation or summary (check before building). "Sold" here means published.

## Order to build
1. Close the base gaps: banner count of the two bridge-town kinds, 5-player and people-only start screen.
2. Finish x1 to x3 (missing tests, start tile of the river). 3. Then oldest first; big sets x7, x9, x11, x17, x34, x41.
## Turn order with many sets
draw (or abbey, triangle) > wheel/rising events > place tile (bridge, gold, mage/witch, robber) > place or move ONE figure (lady removal replaces it; phantom, building, underpass token extra) > ferries > wyrm > score (city quarters move in first; sheep, keeps, hill ties, vineyards, towers) > messages, gold, goods, field signs > bazaar auction > mason double turn.

## x1: River (first set) (2001)
Pieces: River tiles: 12; of these: source tile: 1; of these: end pond: 1; of these: the middle tiles: 10; Current compilation box variant: a longer river with a fork and two ponds (its text says 17, its tile list shows 12): not public.

- [replaces, BOOK, in] The start tile lies first: The source tile starts instead
- [replaces, BOOK, part] The start tile: Current book: it goes back to the box. First printing: it may be shuffled in (we shuffle it into the main stack (73 tiles drawn after the river))
- [replaces, BOOK, part] Draw from the main stack: River tiles are drawn and placed first, the pond last (built; no test that the pond comes last)
- [adds, BOOK, in] Tiles must match edges: A river tile must also continue the river
- [exception, BOOK, in] Free rotation: The river may not turn back on itself: no two turns the same way
- [exception, BOOK, part] Followers on the new tile: Allowed on river tiles (road, town, field, monastery), never on the water (no segment for water; no test)
- [adds, LIST, part] Fields: The river separates fields; fields run round the source and the pond (some printings) (no test)

## x2: Taverns and basilicas (2002)
Pieces: Land tiles: 18; of these: tiles with a tavern by a road: 6; of these: basilica towns: 2; of these: the other 10 (special splits of towns, roads, fields): 10; Champion, one per colour: 6; Sixth player colour: 8 followers: 8; Sixth player abbot: 1; 50/100 score tiles: 6.

- [exception, BOOK, in] Finished road: 1 per tile: With one or more taverns: 2 per tile (not more for two taverns)
- [exception, BOOK, in] End: unfinished road 1 per tile: With a tavern: 0
- [exception, BOOK, in] Finished town: 2 per tile and banner: With one or two basilicas: 3 per tile and banner
- [exception, BOOK, in] End: unfinished town 1 per tile and banner: With a basilica: 0
- [adds, BOOK, in] Each follower counts 1: Champion counts 2 for majority; placed by the same rules, returns after scoring
- [combination, BOOK, part] Farmers count 1: A champion farmer counts 2 (built in strength(); no field test)
- [replaces, BOOK, part] 2 to 5 players: Up to 6 (engine only; the start screen stops at 4)
- [exception, BOOK, part] Special tiles: Short road stubs only cut fields and take no follower; a monastery may cut a road in two (geometry tested (R4); no behaviour test)

## x3: Merchants and masons (2003)
Pieces: Land tiles: 24; Wine symbols: 9; Grain symbols: 6; Cloth symbols: 5; Goods tokens: 20; Mason, one per colour: 6; Hog, one per colour: 6; Cloth draw bag (in the single expansion box, not in compilations): 1.

- [adds, BOOK, in] Score a finished town: The player who finished it also takes 1 token per goods symbol, with or without followers there
- [adds, BOOK, in] Final scoring: For each of the three goods, most tokens = 10; ties all get 10
- [adds, BOOK, part] Place a follower: Or place the mason: on a road or town of the new tile that already holds your follower (built; no test of the placement condition)
- [adds, BOOK, in] One tile per turn: If your tile extends your mason's road or town, take a second full turn
- [exception, BOOK, in] Extra turn: Never a third tile; figure and scoring on both halves
- [adds, BOOK, part] Returned figures: Mason comes home when the feature scores (or your last follower leaves it); may be replaced on the second tile (return built; no test)
- [exception, BOOK, in] Majority: Mason and hog never count
- [adds, BOOK, part] Place a follower: Or place the hog: on a field of the new tile that already holds your farmer (built; no placement test)
- [exception, BOOK, in] Field pays 3 per town: With your hog there and you in the majority (ties included): 4 per town for you
- [adds, BOOK] Hog stays: Goes home only if your last farmer leaves the field (nothing removes farmers yet)
- [adds, LIST, not public] Field adjacency of 7 new tiles: Whether the field across a road stub touches the town (known open in RULES-CHECKLIST.md; needs the real tiles)
- [combination, LIST, part] With x2: The champion also lets you place a mason or hog (built (mine = follower or champion); no test)

## x4: Crown and outlaw (2003)
Pieces: Land tiles: 5; Crown tile and marker: 1; Outlaw tile and marker: 1.

- [adds, LIST] Finished town: First to finish a town takes the crown; whoever later finishes a larger one (most tiles) takes it over
- [adds, LIST] Finished road: Same for the outlaw and the longest road
- [adds, LIST] Final scoring: Crown holder: 1 per finished town on the board; outlaw holder: 1 per finished road
- [combination, BOOK] With x2: No extra for a basilica or tavern; the capital's city counts for the crown
- [combination, BOOK] With x17: A keep is not a finished town for the crown

## x5: The walled capital (2004)
Pieces: Big city tiles, 2x3 each (one city, 12 squares): 2; First printing: separate small city tiles: 12; Overseer figure: 1.

- [replaces, BOOK] Start tile: The two city tiles start the map (flag side = with effects); tiles next to them match edges and grid
- [adds, BOOK] After scoring: If your tile gave points to others and none to you, you may put 1 figure from supply into one of 4 quarters (keep, market, smithy, minster), then move the overseer to any quarter; once per turn
- [adds, BOOK] Scoring a finished feature: Before it is scored, from your left round to you, each may move figures from the matching quarter onto it, even past the one-follower limit (keep: town; smithy: road; minster: monastery/shrine; market: none)
- [exception, BOOK] Quarter with the overseer: Nobody may take figures out of it
- [adds, BOOK] Game end: If the overseer is not in the market, players in turn move market figures one by one to fields as farmers
- [adds, BOOK] Fields: The city counts as a finished town for the fields round it
- [exception, BOOK] Abbot: May enter the minster only
- [combination, BOOK] With x2 / x11 / x41: Champion, cart (not market), reeve (keep only), showmaster may enter
- [combination, BOOK] With x3: Each half of a double turn may send a figure in
- [combination, BOOK] With x7: Wyrm, sprite and portal cannot go in
- [exception, BOOK] With x8: Not to be combined: the river may become impossible
- [combination, BOOK] With x9: No captures inside the city
- [combination, BOOK] With x34: No shepherd inside; a figure from a quarter may go to an unfinished hill feature and gets the hill effect

## x6: Besieged towns (magazine set) (2004)
Pieces: Land tiles: 4.

- [exception, LIST] Finished town 2 per tile and banner: A town with a siege tile: 1 per tile and banner (with basilica 2)
- [exception, LIST] End: unfinished town: Besieged: 0
- [exception, LIST] Farmers 3 per finished town: A besieged finished town pays double (6, with hog 8)
- [adds, LIST] Followers stay until scoring: At the end of your turn, if a monastery touches a siege tile (diagonal counts), one knight may go home

## x7: The wyrm and the lady (2005)
Pieces: Land tiles: 30; of these: volcano: 6; of these: wyrm-moves: 12; of these: magic gate: 6; of these: lady: 6; Wyrm: 1; Sprite (guardian): 1.

- [exception, BOOK] Placing a follower: Not on a volcano tile; the wyrm moves onto that tile instead
- [adds, BOOK] Turn: A wyrm tile: after your figure, players in turn from you move the wyrm 1 orthogonal step, 6 steps in all, never back onto a tile visited in this move and never onto the sprite; it stops early if stuck
- [adds, BOOK] Followers stay until scoring: Every figure on a tile the wyrm enters goes home unscored (followers, champion, abbot, mason, hog, tower guard, reeve, cart, shepherd with flock). Not: tiles, tower floors, granary, bridge, keep figures, the capital's city
- [exception, BOOK] Draw order: Wyrm tiles drawn before the first volcano are set aside and shuffled back once the wyrm is in
- [adds, BOOK] Joined town: A lady tile joined to an occupied town may send home 1 knight of your choice; then you place or move no figure this turn
- [exception, BOOK] Only the new tile takes a figure: A magic gate lets the follower go onto any earlier tile, unoccupied and unfinished
- [adds, BOOK] Turn without placing: You may stand the sprite beside one of your followers instead
- [adds, BOOK] Sprite: +1 at the start of your turn if still beside yours; +3 to you when that follower's feature is scored; its tile is closed to the wyrm
- [adds, BOOK] Tile kinds: Monastery inside a town (monk and knight separate); tunnel road joins while fields stay apart
- [combination, BOOK] With x3: Losing your last knight/traveller/farmer also sends your mason or hog home; a gate cannot place mason or hog; the start-of-turn sprite point is not paid again on the double turn; after moving the sprite no mason or hog
- [combination, BOOK] With x9: The sprite does not protect from capture; the wyrm eats a tower guard
- [combination, BOOK] With x17: The wyrm cannot eat keep figures; the sprite may join one and scores as usual
- [combination, LIST] With x41: The sprite on an acrobat covers the whole stack; a gate may place on an acrobat spot

## x8: River (second set) (2005)
Pieces: River tiles: 12; of these: source: 1; of these: fork: 1; of these: pond with volcano: 1.

- [replaces, BOOK] River set-up: Source first, fork is the first turn, pond with volcano at the bottom; tiles may go on either branch
- [exception, BOOK] River: No turning back; the two branches may not be joined
- [adds, BOOK] Last river tile: No follower on the volcano pond; the same player takes another turn from the main stack
- [adds, BOOK] Fields: A hog-herd tile adds 1 per town to farmers of its field (on top of the hog, not to granaries)
- [combination, BOOK] With x1: May be joined to one long river with one source and one pond
- [combination, BOOK] With x7: The wyrm starts on the volcano pond

## x9: Watch keeps and hostages (2006)
Pieces: Land tiles with a tower base: 18; Tower floors: 30; Tile-dispenser tower: 1.

- [adds, BOOK] Set-up: Floors each: 10 (2 players), 9 (3), 7 (4), 6 (5), 5 (6)
- [adds, BOOK] Place a follower: Or: put a floor on a free base or open tower, or put a follower on top of a tower, which closes it until the end or capture
- [adds, BOOK] Followers stay until scoring: After adding a floor you may capture 1 follower on that tile or in the 4 straight directions, as many tiles away as the floor is high (gaps and towers do not block); taking your own just returns it
- [adds, BOOK] Score: Two players holding each other's followers swap at once; on your turn you may buy one back for 3 points (not below 0), paid to the captor
- [combination, BOOK] With x2/x11/abbot: Champion may sit on a tower; abbot, cart, reeve, granary, shepherd may not. Capturable: champion, cart, reeve, abbot, bridge follower; not hog, mason, granary, shepherd, keep or city figures, neutral pieces
- [combination, LIST] With x41: Capturing an acrobat: pick any one in the stack; the showmaster may sit on a tower

## x10: Magazine river set (second publisher) (2006)
Pieces: Land tiles, 1 source included: 12; 10 are land tiles; the spring and one river tile are used only with a river.

- [replaces, LIST] River: The source has a road leaving it, so it cuts the field; use only one source
- [decision] It is played as more tiles for the first river (its lake ends it); with x8 its spring stays in the box

## x11: Abbeys and reeves (2007)
Pieces: Land tiles: 12; Abbey tiles: 6; Reeve figures: 6; Cart figures: 6; Granary figures: 6.

- [adds, BOOK] Set-up: Each player: 1 abbey tile, 1 reeve, 1 cart, 1 granary
- [replaces, BOOK] Draw a tile: Instead you may place your abbey, only into a hole with all 4 sides taken; it always fits and closes those sides
- [adds, BOOK] Monastery scoring: The abbey scores like a monastery
- [adds, BOOK] Majority: Reeve: only in a town with no knights or reeves; counts as many followers as the town has banners (0 possible); town value unchanged
- [adds, BOOK] Place a follower: Or the granary on a point where 4 tiles meet in one field (even with farmers, not with another granary); it stays to the end
- [exception, BOOK] Farmers score only at the end: Placing a granary scores that field at once (3 per town) and farmers go home; a field with farmers joined to a granary field scores 1 per town this turn and farmers go home; no farmers on a granary field
- [adds, BOOK] Final scoring: Each granary: 4 per finished town of its field; several granaries all score
- [adds, BOOK] Returned follower: Cart: road, town or monastery, never field; after scoring it may move to an adjacent (same tile or 8 round it) directly connected, unfinished, empty feature, else it goes home; several carts decide in turn order
- [combination, BOOK] With x3: Hog adds 1 per town in both early granary scorings (4 and 2); it may be placed on the joining tile and then goes home
- [combination, BOOK] With x7: Wyrm cannot eat a granary; no gate or sprite for a granary; reeve and cart may use gates
- [combination, BOOK] With x17: Every field scoring counts a keep as 1 more than a town; a reeve in a keep scores nothing for it
- [combination, LIST] With x3 abbey: An abbey extends no road or town, so it gives no double turn; goods of a town it closes go to its placer

## x12: Shrines and heretics (2008)
Pieces: Shrine tiles: 5.

- [exception, BOOK] Tile placement: A shrine may not touch 2 monasteries, nor a monastery 2 shrines
- [adds, BOOK] Monastery: A shrine works like a monastery; a follower there is a heretic (abbot may use it)
- [exception, BOOK] Monastery scores 9: Heretic and monk on touching tiles duel: the first finished scores 9, the other then 0; both at once: both 9; both go home
- [adds, BOOK] Final scoring: Open duels are ignored; both score as usual
- [combination, BOOK] With x2/x11/x34/x41: Champion, cart, showmaster may use shrines; a monk in an abbey can duel; vineyards count for the duel winner only

## x13: Shrines, sieges and blank tiles (second publisher) (2008)
Pieces: Shrine tiles (x12 again plus one crossroads): 6; Siege tiles (x6 redrawn): 4; Blank tiles: 2; Land tiles in all (two sources of one compilation say 10 plus 2 blanks): 10.

- [replaces, LIST] Besieged town: As x6, but the escape monastery may touch any tile of the besieged town
- [adds, LIST] Shrines: As x12

## x14: The fair and the sling (2008)
Pieces: Land tiles with a fair: 12; Throwing tokens, 4 kinds for 6 colours: 24; Sling: 1; Measuring board: 1.

- [adds, BOOK] Turn: After a turn with a fair tile, a round: the active player picks a token kind, each throws once in turn order
- [adds, BOOK] Knock-down: Every follower the token touches (and followers they hit) goes home, the thrower's too
- [adds, BOOK] Swap: Token lying on the map: the thrower may trade one own follower (supply or map) for the nearest opponent follower
- [adds, BOOK] Aim: Closest token to the new fair tile: 5 points, ties all 5
- [adds, BOOK] Catch: Each in turn throws to the left neighbour: caught 5 to catcher; far enough but missed 5 to thrower; too short 5 to catcher; touched not held 5 to thrower
- [replaces, LIST] Hand skill: A screen needs our own aiming gesture (design decision before building)

## x15: Wheel of luck (stand-alone set) (2009)
Pieces: Land tiles: 72; of these: tiles with a wheel mark: 19; Wheel board (4x4 tiles, also start tile): 1; Big pig marker: 1.

- [replaces, LIST] Start tile: The wheel board starts the map; its edges count as land
- [adds, LIST] Draw: A wheel tile first moves the pig and triggers the sector it stops on, then the tile is placed
- [adds, LIST] Sector: luck: Active player +3
- [adds, LIST] Sector: tax: Each player: per knight 1 plus 1 per banner in that town
- [adds, LIST] Sector: famine: Each farmer: 1 per finished town of the field, no majority needed
- [adds, LIST] Sector: storm: Each player 1 per follower in supply
- [adds, LIST] Sector: inquisition: Each player 2 per monk
- [adds, LIST] Sector: plague: Each player returns 1 follower from a tile (not from a crown space), active first
- [adds, LIST] Place a follower: Or on a free crown space of the wheel
- [adds, LIST] Crown spaces: When the pig stops on a sector: single space 3; in a 2-space sector a lone follower 6, two followers 3 each; then they go home

## x16: Underpasses (magazine set) (2009)
Pieces: Land tiles: 4; Underpass tokens, 6 colours: 12.

- [adds, LIST] Set-up: 2 players take 3 pairs each, 3 players 2 pairs
- [adds, LIST] Turn: You may put a token on a free tunnel mouth anywhere, besides your follower
- [exception, LIST] Road: A road at a mouth is not finished; two tokens of one colour join two mouths into one road for everyone

## x17: Spans, keeps and market auctions (2010)
Pieces: Land tiles: 12; of these: bazaar: 8; of these: other: 4; Keeps: 12; Bridges: 12.

- [adds, BOOK] Set-up: 2-4 players 3 bridges and 3 keeps each; 5-6 players 2 and 2
- [exception, BOOK] Edges must match: A road may run into a field if you bridge it on that turn
- [adds, BOOK] Turn: You may lay 1 bridge on the new tile or a tile touching it: both ends in field, straight across, 1 per tile, stays; counts as road, cuts no field or town
- [adds, BOOK] Place a follower: On the new tile's bridge like a road
- [replaces, BOOK] Finished 2-tile town scores 4: Its owner may instead cover it with a keep and move the knight in; no points now
- [adds, BOOK] Scoring: The first feature finished afterwards on the 6 squares round the keep (the two keep tiles and two beside each long side) pays its full value also to the keep owner, even if nobody stood there; the follower goes home; compulsory; several in one tile: keep owner picks; keeps can trigger each other
- [adds, BOOK] Final scoring: Unpaid keep 0; a keep is worth 4 to farmers and cuts fields
- [adds, BOOK] Draw: A bazaar tile: after your turn draw as many tiles as players (skip if too few left); left neighbour picks one and bids, others raise or pass once; picker buys from or sells to the top bidder; winner of a tile is out; last tile free; then place in order from the first buyer. No follower on the bazaar; an auctioned bazaar starts no new auction; scores may go below 0
- [adds, BOOK] Bazaar variant: No bidding: from the left each takes and places one of the drawn tiles
- [combination, BOOK] With x2/x3/x11/x41: Champion, mason, cart, showmaster may use bridges; champion, cart, reeve, showmaster may hold keeps; keeps count tavern, basilica and vineyard extras; hog field: keep 5
- [combination, BOOK] With x3: Finish the auction before the double turn
- [combination, BOOK] With x7: A wyrm tile placed during an auction moves the wyrm at once
- [combination, BOOK] With x34/x41: Bridges may sit on vineyards, hills, circus tiles, and on an acrobat tile without acrobats

## x18: Field signs (first set) (2010)
Pieces: Land tiles: 6.

- [adds, LIST] Place a follower: After a marked tile the active player picks for all, from the left, self last: add one follower beside one of your own of the marked kind, or take one of that kind home
- [adds, LIST] Kinds: Pitchfork: farmers; club: travellers; shield: knights. Who has none is skipped
- [adds, LIST] Shapes: The shapes cut roads and fields and take no follower

## x19: The fever (magazine set) (2010)
Pieces: Outbreak tiles: 6; Outbreak markers: 6; Flea markers: 18.

- [adds, LIST] Set-up: 17 base tiles are drawn before any outbreak tile can appear
- [adds, LIST] Turn: An outbreak tile gets the next numbered marker, no follower there; from then each turn the active player spreads one flea to a tile orthogonally next to an active area
- [adds, LIST] Followers stay: Followers on a tile that gets a flea go home unscored
- [adds, LIST] Turn: Each player may move 1 own follower along the same road, town or field, not over or onto infected tiles; travellers not past crossings; monks cannot flee
- [adds, LIST] Areas: Only the newest of merged outbreaks stays active; used-up outbreaks stay safe; all 18 fleas in one area: move one each turn

## x20: The arcade (single tile) (2010)
Pieces: Land tile: 1.

- [adds, LIST] The placer picks one of two uses, content/x20.json (switch px)

## x21: Jubilee festival (2011)
Pieces: Land tiles: 10.

- [adds, LIST] Place a follower: On a marked tile: place as usual, OR take any one own figure anywhere back to supply, OR neither
- [combination, LIST] With x5/x15: Figures may leave the capital's city or a crown space; prisoners not

## x22: The shadow helper (2011)
Pieces: Shadow figures, 6 colours: 6.

- [adds, LIST] One figure per turn: You may place the shadow as a second follower on another free feature of the same tile; it counts as a follower and returns for reuse
- [combination, LIST] With x3/x7/x21: It is always the last figure placed; not after the lady removed a knight; allowed after a festival removal; not both through a gate

## x23: The schoolhouse (2011)
Pieces: School tiles (one block by the start tile): 2; Teacher figure: 1.

- [adds, LIST] Set-up: Two school tiles stand beside the start tile
- [adds, LIST] Finished road: Whoever finishes a road leading to the school takes the teacher after scoring
- [adds, LIST] Next scoring: Teacher holder gets the same points as the next scoring (twice if it is theirs), then returns the teacher; all school roads finished: teacher stays
- [exception, LIST] Combinations: Made for base and x2 only

## x24: Gliders (2012)
Pieces: Land tiles: 8; Die with 1,1,2,2,3,3: 1; Field-sign bonus tile (not sold alone): 1.

- [exception, BOOK] Only the new tile takes a follower: On a flyer tile you may launch instead: roll, move 1-3 tiles the way it points, place on any unfinished road, town or monastery there, even occupied; never a field; else the follower returns and the turn places nothing

## x25: Royal messengers (2012)
Pieces: Message tiles: 8; Messenger figures (second score marker): 6; Field-sign bonus tile: 1.

- [replaces, BOOK] Score track: Each scoring moves your normal OR your messenger marker; both are added before final scoring
- [adds, BOOK] Scoring: Ending alone on 0 or a multiple of 5 draws a message: do it or take 2; card goes to the bottom
- [adds, BOOK] Message 1: Score your least valuable road you stand on, as at game end; stay
- [adds, BOOK] Message 2: Same for your least valuable town
- [adds, BOOK] Message 3: Same for your least valuable monastery
- [adds, BOOK] Message 4: Draw and place one more tile with a figure
- [adds, BOOK] Message 5: 2 per banner in towns where you have a knight
- [adds, BOOK] Message 6: 2 per knight
- [adds, BOOK] Message 7: 2 per farmer
- [adds, BOOK] Message 8: Score one of your features as at game end for you alone and take the follower back (may decline points)
- [combination, BOOK] With x2: Tavern road/basilica town unfinished count 0 in messages; champion counts 1 in messages 6 and 7
- [combination, BOOK] With x3: Each half of a double turn may draw

## x26: River crossings by ferry (2012)
Pieces: Lake tiles: 8; Ferries: 8; Field-sign bonus tile: 1.

- [adds, BOOK] Place a follower: A traveller on a new lake tile: also lay a ferry joining 2 of its road ends; the others end there
- [adds, BOOK] Road: When you extend a road with a ferry you may re-lay the nearest one (two if the road goes two ways); once per ferry per turn; finished roads can reopen
- [replaces, BOOK] Turn order: Tile, figure, place ferry, move ferry, score
- [combination, BOOK] With x2/x3: Lake tiles of x2 are not ferry lakes; moving a ferry gives no double turn

## x27: Buried silver-and-gold (2012)
Pieces: Gold tiles: 8; Gold bars: 16; Value table tile: 1; Field-sign bonus tile: 1.

- [adds, BOOK] Place a tile: On a gold tile put 1 bar on it and 1 on a neighbour
- [adds, BOOK] Scoring: Whoever controls a finished feature takes all bars on its tiles (monastery: 3x3); ties take one each in turn, active first
- [adds, LIST] Final scoring: Unclaimed bars are dropped; each bar worth 1 (1-3 bars), 2 (4-6), 3 (7-9), 4 (10+)

## x28: The two spellcasters (2012)
Pieces: Marked tiles: 8; Mage: 1; Witch: 1; Field-sign bonus tile: 1.

- [adds, BOOK] Place a tile: On a marked tile you must first put or move mage or witch onto an unfinished road or town, never both on one; none possible: remove one
- [exception, BOOK] Feature score: Mage: +1 per tile; witch: half, rounded up (after tavern/basilica bonus); then that figure leaves
- [combination, BOOK] Final scoring: Same; an unfinished tavern road with mage pays 1 per tile; no banners for the mage

## x29: Toll thieves (2012)
Pieces: Bag tiles: 8; Robber figures, 6 colours: 6; Field-sign bonus tile: 1.

- [adds, BOOK] Place a tile: On a bag tile put your robber on a track square with another player's marker (or move it); the next player without a robber out does the same
- [adds, BOOK] Scoring: When that marker moves you also score half, rounded up; robber goes home; compulsory; own points cannot be stolen; stolen points cannot be stolen again
- [adds, BOOK] Final scoring: Robber still on the track: 3
- [combination, BOOK] With x25: Robbed points can trigger a message

## x30: Field signs (second set) (2012)
Pieces: Land tiles: 6.

- [adds, BOOK] Place a follower: After a marked tile the active player picks for all, from the left, self last: add one follower beside one of your own of the marked kind, or take one of that kind home
- [adds, BOOK] Kinds: Pitchfork: farmers; club: travellers; shield: knights. Who has none is skipped
- [adds, BOOK] Shapes: The shapes cut roads and fields and take no follower

## x31: Compass roses (2012)
Pieces: Compass tiles: 6; of these: compass start tile: 1; of these: quarter compass tiles: 4.

- [replaces, LIST] Start tile: The compass tile starts and splits the table into 4 quarters (its row and column count for both)
- [adds, LIST] Scoring: A quarter tile placed in its own quarter scores its placer 3 at once
- [adds, LIST] Compass tile drawn later: It becomes the new centre
- [replaces, LIST] Magazine printing: Only north/south halves

## x32: Little buildings (magazine set) (2012)
Pieces: Building tokens (6 houses, 6 towers, 6 sheds): 18.

- [adds, LIST] Set-up: Shared out evenly, rest back
- [adds, LIST] Place a follower: Or lay one building on the new tile
- [adds, LIST] Scoring: Each building on a tile of a scored road, town, field or 3x3 monastery adds 1, also at game end; variant: tower 3, house 2, shed 1

## x33: Camped armies (2013)
Pieces: Land tiles: 6.

- [exception, LIST] Finished town: Besieged: 1 per tile and banner (basilica 2)
- [exception, LIST] End: Unfinished besieged town 0
- [exception, LIST] Farmers: A finished besieged town pays double
- [adds, LIST] Turn: A monastery touching a besieger tile lets one knight go home at turn end

## x34: Hills, flocks and vineyards (2014)
Pieces: Land tiles: 18; of these: hill tiles (8), vineyards (8), monasteries (2): split per online summary: 18; Flock tokens: 18; of these: 1 sheep: 4; of these: 2 sheep: 5; of these: 3 sheep: 5; of these: 4 sheep: 2; of these: wolf: 2; Bag: 1; Shepherds: 6.

- [adds, BOOK] Place a follower: Or a shepherd on a field of the new tile (farmer may be there; no second shepherd): draw a token at once; wolf: back in the bag and shepherd home
- [adds, BOOK] Turn: When you extend your shepherd's field: after your figure either draw again (wolf loses the flock) or drive home: score the sheep shown
- [adds, BOOK] Joined flocks: Wolf empties all; driving home pays every shepherd of the field the whole total
- [adds, BOOK] Closed field: A field fully closed by roads and towns drives home at once
- [adds, BOOK] Final scoring: Flocks still out score 0
- [adds, BOOK] Draw a tile: A hill tile gets a second unseen tile under it (that tile is out of the game)
- [exception, BOOK] Majority: Tie on a feature with a follower on its hill tile: the hill player alone scores (also at the end, farmers too)
- [adds, BOOK] Monastery 9: +3 per vineyard on the 8 round it, finished monasteries only; not on gardens or an early abbot
- [combination, BOOK] With x2/x3/x11/x41: Champion, hog, granary, showmaster share fields with a shepherd; champion, cart, reeve (with banners), showmaster use hills
- [combination, BOOK] With x7: Wyrm eats only the shepherd on its tile with that flock; no sprite on a shepherd
- [combination, BOOK] With x9: Shepherds cannot be captured
- [combination, BOOK] With x11: No abbey under a hill; hill at a granary corner does nothing; abbeys use vineyards
- [combination, BOOK] With x17: Bridges and keeps may be on hills; at auction the hidden tile is drawn only when placing

## x35: Famous monasteries (first country set) (2014)
Pieces: Monastery tiles: 6.

- [adds, LIST] Monastery: Place as monk (normal) or as abbot (lying marker), decided when placing
- [exception, LIST] Final scoring: Abbot: 1 for the tile plus 1 per unbroken tile in its row and column in all 4 directions; never returns during the game
- [combination, LIST] With x17/x12: An abbot monastery never counts as finished (no keep pay, no duel)

## x36: Famous monasteries (second country set) (2014)
Pieces: Monastery tiles: 6.

- [adds, LIST] Monastery: Place as monk (normal) or as abbot (lying marker), decided when placing
- [exception, LIST] Final scoring: Abbot: 1 for the tile plus 1 per unbroken tile in its row and column in all 4 directions; never returns during the game
- [combination, LIST] With x17/x12: An abbot monastery never counts as finished (no keep pay, no duel)

## x37: Half tiles (2014)
Pieces: Triangle tiles, magazine set: 12; Triangle tiles, shop set: 12 (the 2020 sheet of the publisher has both, 4 of them with signs of other boxes). Switch hf, test half-test.js.

- [adds, BOOK] Set-up: Each player is dealt 3 triangles, face down (or picks them in reverse order: not offered)
- [replaces, BOOK] Draw a tile: Instead you may play one of your triangles: one side must continue the land; the long side only against another triangle, never against a square tile
- [adds, BOOK] Follower: On the new triangle only, also when the triangle beside it in the same square holds one
- [exception, BOOK] Priory: A square with one triangle counts as a full square; two triangles in one square count once. Roads and towns count each triangle
- [combination, BOOK] Hill, vineyard and sheep triangle only with x34, the any-land field sign only with x18 or x30

## x38: City festival promo (2014)
Pieces: Land tiles: 3 (publisher's own sheet, a picture of the pack's back).

- [adds, BOOK] Finished town: With the hall: the seat with the majority gets 3 more (ties all)
- [adds, BOOK] Churches with the lily: Count as a priory; when finished the seat with most followers on the 9 tiles gets 3 more, ties all
- [set-up, BOOK] The sheet advises 2 priories fewer when only the base box is played: not done, all stay in

## x39: Fair promo tile (2014)
Pieces: Land tile: 1.

- [adds, LIST, not public] Rules: No rules of its own (compilation: the tile came without rules)

## x40: Lookout towers (2014)
Pieces: Land tiles (one summary says 12 in parts, 6 in set-up): 12; Kinds of bonus: 5.

- [adds, LIST] Place a follower: On the tower tile as road, town or field follower, never on the tower
- [adds, LIST] Scoring: When your road or town with a follower on the tower tile finishes, you also score the tower over its 3x3: 2 per follower, or 2 per banner, or 3 per monastery, or 1 per tile with a road, or 1 per tile with town; farmers never trigger

## x41: The big tent (2017)
Pieces: Land tiles: 20; of these: circus tiles: 12; of these: acrobat tiles: 8; Animal tokens: 16; of these: worth 7: 1; of these: worth 6: 2; of these: worth 5: 3; of these: worth 4: 5; of these: worth 3: 4; of these: worth 1: 1; Tent: 1; Showmaster figures: 6.

- [adds, LIST] Set-up: Animal tokens stacked face down; each player gets a showmaster
- [adds, LIST] Circus tile: First one gets a hidden token and the tent; no follower on the circus spot; spots close roads and cut fields
- [adds, LIST] Turn: Next circus tile: score finished features, reveal the token, each figure on the 3x3 round the tent scores its value and stays; tent moves to the new tile with a new token; once more before final scoring
- [adds, LIST] Place a follower: Acrobat tile has 2 spots; also usable when you later place next to it; a third on top completes the stack (mixed colours, followers only)
- [adds, LIST] Turn: Instead of placing, score any full stack: 5 per acrobat to its owner
- [adds, LIST] Final scoring: Every acrobat 5
- [adds, LIST] Majority: Showmaster works as a follower; when scored or at the end also 2 per circus/acrobat tile on or round it, even without the majority; never an acrobat
- [combination, LIST] With x2/x3/x11: Champion, abbot, cart, reeve score at the circus; mason, hog, granary, shepherd do not
- [combination, LIST] With x17: Keep figures score if part of the keep is in the 3x3; a stack does not pay a keep; bridges as in x17

## x42: Fair-city markets (2017)
Pieces: Double-size tiles: 4 (we lay them as 8 squares round one point, as printed).
Sources: a detailed review with all four quarters, and a general encyclopedia that names the same bonuses.

- [replaces] Start: The four double tiles form a closed town that starts the map; it counts as a finished town for fields
- [adds] Road: When a road that is linked with the city (directly or through crossings) is finished, each seat that would score it may give up its points and send one follower from it to a quarter of its choice; one follower of a seat per quarter; it stays to the end
- [adds] Wagon makers: 1 more for each tile of every finished road the seat scores
- [adds] Mint: 3 for each banner of a finished town in which the seat has a follower, majority or not
- [adds] Book binders: 4 for every finished priory, whoever owns it
- [adds] Tanners: at the end 2 for each farm building in fields with the majority.

## x43: Orchards (2018)
Pieces: Tree tiles: 6; Fruit tokens (values 5,4,3,2 for each of 6 fruits): 24.

- [adds, BOOK] Place a tile: A tree tile gets 4 tokens of one fruit
- [adds, BOOK] Turn: Follower on the tree tile, or later on a tile next to it (also diagonal): harvest (score the top token and keep it) or sell 1-4 tokens of different fruit for 3/6/10/15
- [adds, BOOK] Final scoring: Each unsold token 1
- [exception, BOOK] Combinations: Made for the base box; none official

## x44: Toll houses (2019)
Pieces: Land tiles: 10; Toll tokens: 6.

- [adds, LIST, not public] Road: a toll token goes on, or moves to, a crossing instead of a follower; it multiplies by 1 or 2 and turns over after each use. What it counts are small pictures beside the road and travellers on the new tiles; (pictures at the road + 3 a group of travellers) x rate; a toll with travellers turns the house; at the end open roads pay 1 each. Switch tl, content/x44.json

## x45: Country maps (2019)
Pieces: Map sheets (sold singly, ten found): all ten are in (switch mp, picker ex.map 1 to 10); Map markers: 30 (switch mk). Test map-test.js, facts content/x45.json.

- [replaces, BOOK] Map is open: Tiles only on printed squares; the start tile and two random tiles on the three start villages; not with the rivers or another box with a start of its own
- [replaces, BOOK] 7 followers: 9 per player
- [adds, BOOK] Printed towns join when a tile touches them. Links at the border must match and count as a tile; a plain border fits anything and finishes it
- [exception, BOOK] A banner pays 2 on roads too, 1 at the end. A priory at the border needs and pays only the squares there are
- [adds, BOOK] Ferry line (second sheet): joins two squares over the sea, one tile of the road, its banners pay
- [adds, BOOK] Markers: 1 or 2 points at once. First sheet: 4 points make a follower count as two. Second: a follower on the isle for one more turn a round, three of one value or of three colours bring all back. Third: 2 of one colour are a wine, one sold a turn, 9 in its village, 5 at a border link
- [adds, BOOK] Markers, sheets four to ten: content/x45.json has each rule. Four: open tiles on islands for a marker. Five: a marker goes out again and pays double. Six and seven: hidden tiles, 2 points or 2 lost. Eight: colours and sights for finished roads. Nine: as the first. Ten: secret markers traded on cart squares
- [adds, BOOK] Village rules (ex.vil), one of three: one more tile at once; 2 points; a finished road 2 for each open village beside it
- [replaces, BOOK] Sheets six and seven together (ex.map 11): the half squares join to one more column; four starts, 30 hidden tiles, 30 markers, every tile twice

## x46: Peasant risings (2020)
Pieces: Land tiles: 12; of these: town sign: 5; of these: road sign: 4; of these: monastery sign: 3.

- [adds, BOOK] Set-up: 3 of the 12 go back unseen
- [adds, BOOK] Draw: A rising tile: from the active player on, each sends home all own unprotected followers on that feature kind and scores 2 per protected one; stops after the first player who had to return one
- [adds, BOOK] Place a follower: May lie down to be protected; farmers are never hit; protection ends when scored

## x47: Gift cards (2020)
Pieces: Cards: 25; 5 kinds x 5 cards: 5.

- [adds, BOOK] Place a tile: If your tile adds to another player's road or town, draw 1 card (max 1); before placing on a later turn you may play exactly 1
- [adds, BOOK] Cards: synod: A follower from supply onto any unfinished monastery, even occupied
- [adds, BOOK] Cards: road sweeper: Score any unfinished road now; the follower goes home
- [adds, BOOK] Cards: cash out: Take back one of your followers and score 2 per follower on that feature
- [adds, BOOK] Cards: change of front: Move one of your followers between a field and a road, town or priory of the same tile, even an occupied one
- [adds, BOOK] Cards: take two: Draw one more tile, keep one of the two, the other goes back into the bag

## x48: Way markers (2021)
Pieces: Land tiles (each shows 2 arrows at its road ends, of 3 kinds): 12.

- [adds, BOOK] Finished road: Also score signs the road obeys on the next tile (left, straight, right): 1 each if one type, 2 if two, 3 if all three; a road ending on the next tile does not count
- [adds, BOOK] Final scoring: 1 per correct sign on your roads
- [exception, BOOK] Combinations: None official

## x49: Wagers (2022)
Pieces: Betting tiles: 10 (all 10 faces read from pictures); Chips: 36, six a seat: 2/6, 3/6, 4, 4/7+, 5/8+ (on the sheet) and 3/5 (printed chip, seen in photos).

- [adds, BOOK] After scoring: After the complete turn with a betting tile everybody may lay one chip face down on it; not when all its roads and towns are finished, not on the last tile
- [adds, BOOK] Settling: When a road or town of the tile is finished, after the usual scoring, the chips are turned: the number of tiles on the chip brings that many points; the single 4 brings 8; a plus means that number or more, for the printed number
- [adds, BOOK] Two features at once: The active player decides before the chips are turned
- [adds, BOOK] Chips go back to their owners
- [adds, BOOK] Game end: All chips left are settled first, with the tiles laid so far (ours: on the larger open feature of the tile)

## x50: Fog and ghosts (2023)
Pieces: Land tiles: 60; large start tile: 1 (four squares); Guards: 30; Ghosts: 15; goal tile and 2 hounds for the co-operative game. Switch gh, test ghost-test.js. Facts: content/x50.json (publisher's rule sheet and photos).

- [replaces, BOOK] Start: the large tile with the ruin; not with the rivers or another box that has a start of its own
- [replaces, BOOK] Followers: 5 and 2 guards each, 3 more guards of each colour in the supply
- [adds, BOOK] Fog need not match and parts fields. A longer fog bank: 1 ghost to a rival's follower; a foggy side against a clear one: 1 to an own follower; theirs first
- [adds, BOOK] The third ghost drives a follower off. A scored follower loses 2 a ghost, at the end 1 a ghost; no total below 0. Guards get none
- [adds, BOOK] Graveyard: surrounded, the keeper brings a guard. Old castle: surrounded, 2 for each foggy tile of the nine; at the end 1 and 1 for each foggy tile round it
- [replaces, BOOK] Together against the fog in six levels (ex.co = 1 to 6, picker on the Extras page, test together-test.js): ghosts lie on tiles, points or three ghosts away for each finished feature, targets with piles and hounds from level 3, haunted graveyards in 5 and 6, three markers in 6

## x51: Other promo tiles and regional sets (after 2014) (2015)
Pieces: Fair, magazine and country promos, building sets, sheds: not public.

- [adds, LIST, not public] Rules: Unknown (as above)
