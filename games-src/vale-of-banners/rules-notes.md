# Vale of Banners: rules in our own words

## Confirmed (core of the base rules, kept exactly)
- 5 seasons x 5 rounds. Each round every player rolls 2 dice; turn order follows the banner track.
- A die = one action: take a tile from the market stall with that number into storage (3 spaces); build a stored tile on an
  empty space of its colour with that number, touching your land; sell all goods of that number (1 silver + points per tile);
  or take 2 workers (any die).
- Each worker changes a die by 1; 6 and 1 are neighbours. Once per turn buy one back-lane tile for 2 silver (no die).
- Tile kinds: Keep (extra action with any number), Mine (1 silver per season end), Lore (26 rule-benders), Buildings
  (8 kinds, instant effects, never two of a kind in one quarter), Pasture (score same animals in that meadow), Barge
  (take all goods from one stall + move up the turn track).
- Buildings: Moot Hall = build again at once with any number (the chain); Joiner's Yard = take a Building; Bell Chapel =
  take a Keep/Mine/Lore; Fair Green = take a Barge/Pasture; Drovers' Inn = 4 workers; Counting House = 2 silver;
  Beacon Tower = 4 points; Granary = sell one kind of goods.
- Region complete: 1/3/6/10/15/21/28/36 points for 1-8 spaces + 10/8/6/4/2 for seasons 1-5.
- Goods: 5 per season laid out, one per round goes to the stall shown by the white die. Max 3 kinds of goods held.
- End: +1 per silver, +1 per unsold goods tile, +1 per 2 workers, Lore end scrolls. Tie: more empty estate spaces, then later in turn order (W505).
- Start: 1 silver, 1-4 workers by starting order, 3 random goods, home keep on the centre space.

## Gate A, 22 Dec 2026: published game against ours (wins over every older line in this file)
Sources: A = the publisher's rule book, first edition (PDF at two shops); B = the later edition's rule book (PDF at a shop and at the publisher);
C = the public rules pages of two online versions; D = a fan page listing every tile. Followed: the first edition (where the two differ it says so).
| Published | Ours before | Ours now | Source |
|---|---|---|---|
| 26 lore effects, one tile each | 10 the same or nearly, the rest invented (points per barge, 4th storage space, cheap back lane...) | all 26 effects and numbers | A p. 10-11, B, D |
| Barge loads two neighbouring stalls; silver buys at any stall; free step only for one group of tiles; 4 workers instead of 2; +1 per scoring animal tile; 3 per kind of goods sold; 2 per colour bonus | missing or different | built | A |
| End tiles: 4 points per building of a kind | 3 | 4 | A |
| 24 stall spaces, each with a printed colour and a player number | drawn at random | colour per space, 12 / 18 / 24 spaces | A p. 2 (board picture), B p. 2 and 11 |
| 3 players: stall 6 keep in seasons 1, 3, 5, mine in 2, 4 | no | yes | A, B, C |
| Nine estates, 4 keep, 3 mine, 6 lore, 12 building, 6 pasture, 6 barge spaces each | one invented map (3/3/6/11/8/6) | the nine, same die numbers | C (pictures of all nine), A for no. 1 |
| First game: everybody on no. 1 from the middle 6. Later: another estate, own start keep | our map, middle 5 | same; the choice is on the Quick game page | A p. 2 and 12 |
| Start keep is one of the 16 keeps | an extra 17th | one of the 16 | A |
| Full storage: throw away an older tile first, then take | the new tile could be thrown away | older tiles only | A p. 5 |
| 164 tiles, 40 black-backed (6/2/2/6/8/16), 42 goods, 12 colour bonuses, region 1-36, season 10-2, colour 5-7 and 2-4, sale 2/3/4, end points, tie | same | same | A |

Check on the colours: four players over five seasons use up exactly the 40 buildings, 20 barges, 20 pastures, 20 lore, 10 mines and 10 keeps with a light back.
The small player numbers 3 and 4 on the stall spaces were read from a small picture; every stall must have one of each, and the shapes agree.
Edition difference: the later edition pays 2 (not 3) per kind of goods sold and 3 (not 2) per colour bonus, and Market Pass also takes 2 workers. We play the first.
**Black-backed lore tiles (corrected 22 Dec):** 7, 12, 14, 15, 24, 25. A public strategy guide names 12, 15, 24, 25 as sold only from the black depot (alexbajcz.wordpress.com, advanced players guide); a two-player study on rpggeek.com (thread 2278286, seen as a search summary only) names 12, 14, 7. The game's online rules page on yucata.de states 6 of 26 are black.
**Still ours:** how many animals each pasture tile shows (`PASNUMS`, listed in `V.OURS`). The 22 Dec comparison says public data gives the black-backed pasture pair as 3 and 4 animals (ours: 2 and 4); not confirmed, not changed.
**Add-ons (22 Dec, evening):** the small boxes, the published team and solo games, orchard and paper steward are built behind switches (BOXES-DESIGN.md, EXPANSION-RULES.md). The solo mode without the switch stays our own.
Simulation (`tools/rules-sim.js`): 540 games, none stuck, 183 / 273 / 365 moves with 2 / 3 / 4 players, average 143 to 167 points by estate (5 and 8 strongest);
every lore tile built in 3 games; random play wins 0 % against Normal; four plans average 132 to 137 points. The hint (Normal play) beats the default Gentle rival
in 62 % of 120 games: just over the 60 % of gate B.

## Cross-check against the published rulebook (7 Nov 2026)
Checked against a rules summary of the official rulebook (rulespal.com rulebook page, officialgamerules.org) and fixed:
- Selling: 2 / 3 / 4 points per goods tile with 2 / 3 / 4 players (we had players + 1). Fixed.
- Colour bonus: first 5 / 6 / 7 (2 / 3 / 4 players), second 2 / 3 / 4, later players nothing. Fixed (we had guessed 6/2, 7/4/1, 8/5/2).
- Back lane size: 4 / 6 / 8 tiles for 2 / 3 / 4 players (we had 4 always). Stalls 2 / 3 / 4 tiles per number: matches. Fixed.
- Tie-break: fewer empty estate spaces, then the player further back on the turn track (we had the higher one). Fixed.
- Tile pool raised to 164 so 4 players never run the bag dry.
- Confirmed unchanged: 1 silver, 1-4 workers by turn order, 3 random goods at start; 2 dice + white die for goods; 2 silver back lane;
  region 1-36 by size + 10..2 by season; mines 1 silver per season end; 1 point per silver, per unsold goods, per 2 workers;
  turn order by track with the top of a stack first; the 8 building effects; max 3 kinds of goods.
- (Lore tiles: see gate A above.)
- No open-source implementation of this game with a usable licence was found (search of GitHub and the web: only a closed digital
  edition, a hosted browser version and a solo module for the card game), so no third-party code is used.

## W437 follow-up: components of the original (8 Nov 2026)
- Tile mix is now the published one: 164 tiles = 26 barges, 12 mines, 16 keeps, 26 lore, 28 pastures (7 per animal kind), 56 buildings (7 per kind). Before: 22 barges, 12 keeps, 36 pastures.
- 40 tiles are black-backed (6 barges, 2 mines, 2 keeps, 6 lore, 8 pastures, 16 buildings) and feed only the back lane; the six stalls never get one.
- Animals per tile (2/2/3/3/3/4/4 per kind) is our guess; the published split was not found.
- Not confirmed, so not changed: whether leftover tiles stay on the stalls at season end; whether a meadow may hold two animal kinds.

## W505 gameplay gate (8 Nov 2026)
Read the full rulebook text again (setup, phase setup, actions, every tile, end) plus two rules pages that list a correction.
- Fixed: goods crates still on the stalls at a season's end now stay there; only the hexagon tiles are cleared and refilled.
- Fixed: tie-break is now MORE empty estate spaces, then the player later in turn order. The English rulebook says "fewest"; two rules pages
  note this is a translation error, so we follow the correction.
- Confirmed unchanged: sale 2/3/4 per crate, colour bonus 5/6/7 first and 2/3/4 second (nothing for later players), region 1-36 + 10..2,
  back lane 2 silver once per turn, barge picks any stall, a full storage forces a discard, the 8 buildings, keep = one free action.
- Stall colours: done on 22 Dec, see gate A.
