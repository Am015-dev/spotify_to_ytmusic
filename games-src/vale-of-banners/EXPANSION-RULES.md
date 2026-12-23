# Vale of Banners: expansion rules, our own words

Base game follows the FIRST edition (2011). Expansions follow the newest collected rule book (2023) unless a line says otherwise. All boxes are built, each behind its own switch, on by default since 23 Dec (Add-ons on the set-up page, key `vob_extras`; new estates are then in the choice of the estate; x9, x10 and x14 are ways to play, chosen with the players)
(`src/boxes.js`, `src/engine.js`, `src/steward.js`, `src/box-ui.js`; what was read from pictures and what is ours: BOXES-DESIGN.md; proof: `coverage.json`, `test/box-test.js`, `test/mix-test.js`).

## Where a box could come into the journey (nothing of the journey was changed)
x3 and x7 any stop after 9 (one more estate); x8 at stop 5 or 8 (selling is known); x6 at stop 8 (back lane); x2 and x5 at stop 9; x4 at stop 7 (closing the land); x11 at stop 11 (Haskel's crests); x13 at stop 12 (what I plant for the next one);
x9 at stop 13 instead of the own estates; x10 and x14 are games for one evening alone, best offered beside the journey after stop 14.

## Where printings differ (decide once, keep it)
- Lore 6: first edition = silver buys from any stall (ours). 2019 = 2 workers instead of 2 silver, any stall. Newest printing = workers and silver in any mix. 2023 = once a turn 2 workers take a building from a numbered stall. All keep the one-buy limit (2023 text does not call it a buy).
- Lore 15: 3 per goods kind sold (first), 2 (later). Lore 26: 2 per bonus tile (first), 3 (later).
- Estates: 9 in the first edition, 10 later. White die, pale halls, stones and size-9 differences are noted in their rows.


## x1: More estates (2011)

Pieces: Estate layouts 11 to 18: 8; plans read from pictures.

- [replaces] Set-up: estates 1 to 9: each player gets one random estate from 11 to 18
- [exception] A tile touches any filled space: optional: it must touch a keep, or reach one through an unbroken chain of its own colour; new keeps are exempt
- [adds] Turn actions: optional: give both die actions and 5 points to fetch a set-aside keep tile into storage
- [combination] Combination: the two optional rules work only with estates 11 to 18

## x2: Four odd tiles (2012)

Pieces: Lore tiles 27 and 28: 2; Hoist (black-backed building): 1; Roaming flock (black-backed pasture, value 2): 1.

- [adds] Set-up: tile bags: the four tiles are mixed into the lore bag and the back-lane bag
- [exception] Tile 27: banner stack order: your marker is always on top of its space, also when another marker arrives
- [adds] Tile 28: workers come from a die or a building: at any time buy 2 workers for 1 silver
- [adds] Hoist: when placed use the effect of any building kind, owned or not; at game end counts as one building of your choice for lore 16-23 and 29 (may differ from the first choice)
- [adds] Roaming flock: when placed score 2 plus one other animal kind in the meadow; scores 2 again whenever a pasture tile joins the meadow; counts as an extra kind for lore 24 (and 7 in the newest collected book) (one printing names only lore 24)

## x3: Contest estate one (2013)

Pieces: Estate layout 19: 1; plan read from pictures.

- [adds] Set-up: estates 1 to 9: one extra layout, four copies; no rule change

## x4: Boundary stones (2013)

Pieces: Stone estates (23 to 30; the 2019 collection has only 6): 8; Boundary bonus tiles (large, small): 2; places of the stones and estate 23 read, the other seven are ours.

- [replaces] Set-up: estates 1 to 9: everyone gets a random stone estate; boundary bonus tiles laid on the board
- [adds] Scoring during play: joining two boundary stones with placed tiles scores the season value 10/8/6/4/2
- [adds] Scoring during play: first to join all three takes the large bonus 5/6/7, second the small 2/3/4; newest printing also scores the season value again for the third stone (printings differ on the season value for the third stone)
- [combination] Combination: the stones belong to the player board, so other estates may be used with them

## x5: Pale halls (2014)

Pieces: Pale hall tiles (6 in the building bag, 2 black-backed): 8; Lore tile 29: 1.

- [adds] Set-up: tile bags: 9 tiles mixed in: 6 building, 1 lore, 2 back lane
- [adds] Pale hall: when placed take an action with the white die value at once; workers may change it, the white die itself stays
- [adds] Lore 29: 4 points per pale hall on your estate at game end
- [adds] Placement of pale halls: they are building-bag tiles; whether the one-per-quarter limit applies is not written (not stated in any printing searched; decide before coding)

## x6: Waystations (2015)

Pieces: Waystation tiles: 5.

- [adds] Season start: one waystation is put beside the back lane each season; unsold ones stay and stack
- [adds] Back lane: 2 silver a tile: a waystation is bought the same way, into storage
- [exception] Tile goes on its own colour: a waystation goes on any empty space (normal touching rule), at most one per colour region
- [replaces] Region size 1 to 8, 36 points at 8: the region counts one larger; 9 scores 45 (newest printing caps at 8) (printings differ on size 9)
- [combination] Combination: not usable with the paper steward

## x7: Contest estate two (2016)

Pieces: Estate layout 20: 1; plan read from pictures.

- [adds] Set-up: one extra layout; no rule change

## x8: Pedlar's road (2017)

Pieces: Road tiles of 3 spaces: 12; 27 of the 36 spaces read, 9 ours.

- [adds] Set-up: each player draws road tiles: 5 with 2, 4 with 3, 3 with 4 players, laid in random order (optional: chosen order)
- [replaces] Sold crates go to the sold pile: they go one by one, left to right, onto the road; a crate whose number matches the space pays that reward at once
- [adds] Road full: further sold crates go to the sold pile
- [combination] Combination: the paper steward uses no road; it gets 1 extra point per sale

## x9: Two against two on one estate (2017)

Pieces: Shared team estate sheets (two halves per team, two sides): 4; Shared storage spaces per team: 2; Private storage spaces per player: 2.

- [replaces] Each player has an estate, a start keep: each team builds one shared two-half estate with one keep on the centre space (advanced side: the 1 or the 6 space) (ours: every player builds an own estate)
- [replaces] Start: 1 silver, 1-4 workers each: team starts with 2 silver, 3 goods; first team 3 workers, second 5 (ours pools the two players' normal starts)
- [replaces] Start order random: first round A1, B1, A2, B2; later rounds by the banner track
- [replaces] Resources are your own: silver, workers, goods and 2 storage spaces shared; dice and private storage are not (silver, workers, goods shared; shared storage missing)
- [exception] Banner track: on the last space with more than 6 barges, move to the top of the stack
- [replaces] Most points wins: team totals are added
- [replaces] Tie on points: team with more empty spaces wins (ours compares single players' spaces, not the team's)

## x10: Lone steward (2018)

Pieces: Solo estates (beginner side, advanced side): 2; the beginner side read, the harder side ours.

- [replaces] Start: 1 silver, 2 workers, 3 goods, no limit on goods kinds
- [exception] 5 seasons x 5 rounds: 25 rounds with the white die yours to place the crate
- [replaces] Highest score wins: win only by filling all 37 spaces
- [exception] Start keep on a keep space: any keep space of the solo estate (ours uses the normal estates and picker)
- [adds] Stalls only empty when tiles are taken: each round remove one tile from the white-die stall (next stall clockwise if empty); 2-player board
- [replaces] Grow from any filled space: you can only spread to other regions through the river (barge) spaces
- [adds] Barge takes one stall's goods: then all goods on the other stalls leave the game; you may trade 5 crates for one back-lane tile, stored face down, usable on any colour, with no effect
- [replaces] End-scoring lore scores at game end: scores at once when placed
- [replaces] Colour bonus points: no points: take a back-lane tile and place it directly with its effect; repeats if that completes a colour
- [adds] Points only count up: target marker at 50; after scoring you may buy points at 1 silver each; reaching the target resets the counter to 0 (excess lost), lowers the target by 5 (minimum 5 in the newest collected book) and gives a free die action
- [adds] Order of points (designer's answer, 2020): first everything the built tile gives, then its field
- [combination] With crest 5: the one kind comes from every stall before the other crates leave the game; with lore 5 the rest leaves after the second stall, also when both neighbours are empty
- [adds] Difficulty: start the target below 50 (easier) or above (harder)
- [combination] Combination: paper steward does not use these estates

## x11: Crests (2019)

Pieces: Crest tokens, all different: 18.

- [adds] Set-up: crests face up on the goods spaces of the stalls: 1 each with 2 players; 1,2,1,2,1,2 with 3; 2 each with 4; never refilled
- [adds] Two die actions: on doubles (workers may make them) you may instead take one crest from that stall onto one of your keep tiles; replacing one removes it
- [adds] Season end: before mine income pay 1 silver per crest, else discard the unpaid ones
- [adds] Crest 1: all pastures count as one meadow; worth 12 points at game end
- [adds] Crest 2: you gain a worker whenever another player gains workers; worth 12 points at game end
- [adds] Crest 3: upkeep may be paid in workers, silver or both; worth 12 points at game end
- [adds] Crest 4: unlimited tile storage; worth 12 points at game end
- [combination] Crest 4 lost by a team with one estate (x9): the team keeps 2 own and 2 shared places; what the partner holds too many of goes at once, the oldest first (ours: the books are silent)
- [adds] Crest 5: on placing a barge also take all crates of one chosen kind from all stalls; worth 12 points at game end
- [adds] Crest 6 (the player is chosen when the crest is taken or at any later time): copy every lore tile of one chosen player (not tile 27), including its end scoring with your own buildings; worth 12 points at game end
- [adds] Crest 7: your new colour bonuses score double; worth 8 points at game end
- [adds] Crest 8: mines pay double; worth 8 points at game end
- [adds] Crest 9: 1 silver per crate sold; worth 8 points at game end
- [adds] Crest 10: your end-scoring lore scores double; worth 8 points at game end
- [adds] Crest 11: when placing a keep you may take a crest as the extra action; worth 8 points at game end
- [adds] Crest 12: double points per crate sold; worth 8 points at game end
- [adds] Crest 13: double the end points of all your crests; worth 4 points at game end
- [adds] Crest 14: season end: place a tile from a numbered stall directly, with effect; worth 4 points at game end
- [adds] Crest 15: season end: place a back-lane tile directly, with effect; worth 4 points at game end
- [adds] Crest 16: set one die of your turn to any value; worth 4 points at game end
- [adds] Crest 17: a completed region scores as the next larger size; worth 4 points at game end
- [adds] Crest 18: place anywhere, no touching needed; worth 4 points at game end
- [combination] Combination: paper steward: crest 2 removed; crest 6 copies abilities only; it collects crests without using them and scores 8/15/25/40 for 1/2/3/4+

## x12: Third-collection extras (2023)

Pieces: Estate layouts 21 and 22: 2; Castle miniatures (look only): 16; Score-marker figures (look only): 4; plan of 21 read from the rule book, of 22 only the right edge is public, the rest is ours.

- [adds] Set-up: two extra layouts and figures; no rule change

## x13: Orchard terraces (2023)

Pieces: Double tiles (two fruit halves): 51; Fruit bonus tiles (6 kinds): 24; Orchard boards: 4; Orchard stall row: 1; Orchard store: 1; Draw bag: 1; board read, fruit mix follows from the numbers.

- [adds] Set-up: each player one orchard board and one random bonus tile of a set of six; optional with 3 players remove one fruit (16 doubles), with 2 remove two (29 doubles)
- [adds] Season start: clear and refill: 4 players 6 doubles in the row and 3 in the store; 2-3 players 3 in the row and 1 or 3 in the store
- [adds] Action list: new die action: take the double with that number (2-3 players: each double answers two numbers); it fills 2 storage spaces
- [adds] Action list: new die action: place a stored double on your orchard board at the matching number, any rotation; first on the bottom layer (number 1 or 4), later ones touching an earlier one
- [adds] Orchard placement: resolve both covered bonuses in any order: building and keep effects, or take one back-lane/store tile free, or take one double from the row
- [adds] Layer filled: covering every space of a layer lets you take one bonus tile of your choice
- [replaces] Back lane buy, once a turn: may buy one double from the store instead; back-lane effects apply to the store
- [adds] Game end: each bonus tile scores one separate connected area of its fruit: 1,3,6,10,15,21,28,36,45,55,66,78,91 for sizes 1-13; an area scores only once
- [combination] Combination: with the paper steward: see its rules (cards 1 and 10-17, doubles pile scored by count)

## x14: Paper steward (printed opponent) (2023)

Pieces: Steward board (two sides): 1; Steward cards: 9; Extra cards for orchard play: 8; Aid sheet: 1; board side 1 and card 1 read, the rest ours.

- [adds] Player counts: plays alone against you, or joins a 2 or 3 player game; counts as a player for set-up; moves last at the start
- [adds] Set-up: own board with one crate of each kind and 1 silver, two open cards (slot 1-4 and 5-6), first card must show a keep; keep tile placed; difficulty of three tiers and optional modifiers A-D
- [replaces] Turns: two dice: white die picks the open card; the steward rolls one die, takes the first tile on that stall (then clockwise) that fits the card's first open space, else uses its reserve, a wild tile, or a face-down back-lane tile, else 2 silver
- [removes] Workers and lore effects: it uses neither; several equal buildings allowed
- [replaces] Tile effects: per building its own effect (2 silver, 2 points, take tiles to reserve, move a reserve tile, sell, 4 points); barge takes the fullest stall and moves up; pasture scores all same animals it has; keep gives a second take
- [replaces] Card done: scores the card value, tiles move to its board; a colour filled there takes the bonus tile
- [adds] Sales: card symbols make it sell its largest stack: 1 silver, 2/3/4 points per crate
- [adds] End of its turn: with 2 silver it buys one back-lane tile into the reserve
- [replaces] Game end: it scores 4 per lore tile, 1 per crate, silver and reserve tile, 2 per tile on unfinished cards; you win only with more points
- [combination] Combination: no waystations, no team or solo estates; crest, road, orchard, stone and odd-tile adaptations in the rules file

## Paper steward: exact order and combinations

Turn order inside its turn: choose and place a tile; tile effect; card sale symbol; card complete; bonus tile; back-lane buy. Season end: 1 silver per mine on its board and cards (not reserve).
Fallback order when nothing fits on any stall: matching reserve tile (effects apply), then a wild reserve tile (no tile effect), then the first back-lane tile face down into the reserve as wild, then 2 silver. Ties on a stall: topmost tile.
Buildings: mint 2 silver; inn 2 points; joiner takes a building (white-die stall, then clockwise) to reserve; chapel takes keep, else mine, else lore; fair takes barge, else pasture; moot hall moves a reserve tile onto a card (most numerous kind); granary sells; beacon 4 points.
Barge: the stall with most crates, tie: first clockwise from the white value. Sale: most numerous kind, tie: lowest number. Back-lane buy prefers a kind not in the reserve.
Modifiers: A other board side with 2 building, 1 pasture, 1 barge, 1 lore space pre-filled face down; B 1 building, 1 mine, 1 keep pre-filled face up; C it starts; D board spaces that give an extra take.
Card tiers: gentle, middle (standard), heavy; 0 / 1 / 2 or more modifiers suggested.
With other boxes: lore 27-29 ignored by it; hoist = keep effect; flock = its most numerous animal; pale hall = takes a tile (white-die stall, clockwise) to reserve, else 1 silver; stones: its second stone card scores the season value, third takes the boundary bonus;
with orchards it uses cards 1 and 10-17, card symbols take a double from the row (white-die slot, then rightwards), buys from the store before the back lane, and scores 1,3,6,10,15,21,28,36,45,55,66,78,91 for 1-13+ doubles held.

## Also
- The box of 2023 and 2019 collect x1-x11; a few retail copies of the 2019 collection are reported without some estate sheets (forum report only).
- The separate card and dice games of the same family are not expansions and are not counted.
