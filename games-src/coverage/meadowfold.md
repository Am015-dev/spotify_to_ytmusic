# meadowfold: what is in, what is missing (made by scripts/coverage.py)

### The base game (2024, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Draw pouch | 1 | 1 | in | BOOK |
| Central board (2-4 players: 5 pockets; solo side: 3) | 1 | 1 | in | BOOK |
| Valley boards, two sides (one per player) | 4 | 4 | in | BOOK |
| Side A spaces | 23 | 23 | in | PHOTO |
| Side B spaces (column shape 4,3,4,3,4,3,4 not checked on a flat picture) | 25 | 25 | in | PHOTO |
| Scoring reminder cards | 4 | 1 | ours: an on-screen scoring panel instead of 4 cards | BOOK |
| Blue water tokens | 23 | 23 | in | BOOK |
| Grey mountain tokens | 23 | 23 | in | BOOK |
| Brown trunk tokens | 21 | 21 | in | BOOK |
| Green leaf tokens | 19 | 19 | in | BOOK |
| Yellow field tokens | 19 | 19 | in | BOOK |
| Red building tokens | 15 | 15 | in | BOOK |
| Animal cubes | 75 | no limit | ours: supply not counted; a test shows games stay within 75. The publisher web list says 70, the rule book 75 | BOOK |
| Spirit cubes | 4 | no limit | ours: one per kept spirit, drawn on screen | BOOK |
| Animal cards (number) | 32 | 32 | in | BOOK |
| Animal card faces (habitat and point track each) | 32 | 32 | in: all 32 agree in shape, heights and track with a second fan list; 9 of them (1, 2, 6, 11, 13, 18, 22, 24, 30) also read on public pictures, the other 23 on no readable picture; one test per card | LIST |
| Spirit cards (number) | 10 | 10 | in | BOOK |
| Spirit card 33: fields: 2 per group of 1-2, 10 per group of 3+ | 1 | 1 | in | BOOK |
| Spirit card 34: 5 per field group, singles too | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Spirit card 35: 4 per tree of height 2 or 3 | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Spirit card 36: trees by height 3/3/1 | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Spirit card 37: 4 per building group | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Spirit card 38: 6 per group of 2+ buildings | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Spirit card 39: 4 per mountain of height 2 or 3, isolated too | 1 | 1 | in | BOOK |
| Spirit card 40: mountains by height 3/3/1 | 1 | 1 | in | LIST |
| Spirit card 41: 7 per water group of 2+ | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Spirit card 42: 2 per water token | 1 | 1 | in: habitat agrees in two fan lists; bonus tested | LIST |
| Scoresheet pad | 1 | 1 | ours: result screen instead | BOOK |
| Rule book | 1 | 1 | ours: own-words rules pages (rules.js) | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: all 120 tokens in the pouch; each of the 5 pockets gets 3 at random |  | in | rules-test.js: 5 pockets of 3 |
| Set-up: animal cards shuffled, 5 face up, rest is the draw pile |  | in | rules-test.js: 5 face-up cards, 27 in the pile |
| Set-up: all players use the same board side (A advised for first games) |  | in | rules-test.js: all players use the same board side |
| First player: whoever last saw a fine landscape; then clockwise |  | ours: seat 1 (you) starts; table flavour only |  |
| A turn: one mandatory token action, optional actions in any order and between two token placements |  | in | rules-test.js: a card may be taken between two tokens |
| Take all 3 tokens of one pocket, exactly once, and place all of them |  | in | rules-test.js: take a pocket = 3 tokens; only one pocket per turn; cannot end with tokens in hand |
| A token goes on any empty space |  | in | rules-test.js: anything on an empty hex |
| Never under a placed token |  | in | rules-test.js: a token always goes on top, never under |
| Never on a space with an animal cube |  | in | rules-test.js: an animal blocks stacking |
| Mountains: grey on grey, up to 3 |  | in | rules-test.js: mountains up to 3 |
| Trees: leaves on 0, 1 or 2 trunks |  | in | rules-test.js: two trunks max; leaves on 0-2 trunks only |
| Building: red on one grey, brown or red |  | in | rules-test.js: building on one grey/trunk/red |
| No other stacking; water and field never stack |  | in | rules-test.js: water/field never stack; nothing on leaves or buildings |
| Animal card: at most one per turn, any time in the turn |  | in | rules-test.js: one card per turn |
| A taken card is filled at once with one cube per track space |  | in | rules-test.js: is filled with one cube per number |
| At most 4 unfinished cards |  | in | rules-test.js: at most 4 cards with cubes left |
| Cube placing: optional, any number per turn, habitat must be on your board |  | in | rules-test.js: card pattern matches |
| Habitat in any orientation |  | in | rules-test.js: card pattern matches when rotated |
| Tree and mountain heights must match exactly |  | in | rules-test.js: tree height must match exactly |
| A building in a habitat may have any lower token |  | in | rules-test.js: a building in a habitat: any of the three lower colours |
| Home space must be free of cubes; one cube per space |  | in | rules-test.js: one animal per hex |
| One token may serve several habitats |  | in | rules-test.js: one token in several habitats |
| The lowest cube of the card goes on the home space |  | in | rules-test.js: a cube goes from the card to the home hex |
| A placed cube stays even if the habitat is later built over |  | in | rules-test.js: an animal stays when its habitat is built over |
| A card with no cubes left is complete and leaves the 4-card limit |  | in | rules-test.js: the last cube finishes the card |
| End of turn: refill the emptied pocket with 3 |  | in | rules-test.js: end of turn: pocket refilled |
| End of turn: refill the card row to 5 |  | in | rules-test.js: row refilled to 5 from the pile |
| End trigger: pouch empty when a pocket must be refilled |  | in | rules-test.js: pouch empty at a refill |
| End trigger: a player ends a turn with 2 or fewer empty spaces |  | in | rules-test.js: two empty hexes: the round finishes first |
| Finish the round so all had equal turns |  | in | rules-test.js: game ends after the last player of the round |
| Most points wins; tie: most animal cubes placed; then shared |  | in | rules-test.js: most points wins; a tie; still tied |
| Trees score 1/3/7 by height; bare trunks 0 |  | in | rules-test.js: trees 1/3/7, bare trunk 0 |
| Mountains 1/3/7, only next to another mountain |  | in | rules-test.js: mountains score only next to a mountain |
| Fields: 5 per connected group of 2+ (bigger groups still 5) |  | in | rules-test.js: fields: 5 per group of 2+ |
| Building: 5 if the top tokens around it show 3+ colours (red counts), else 0 |  | in | rules-test.js: building with 3 colours around = 5; 1 colour = 0 |
| Side A river length table 0/2/5/8/11/15, +4 per token past 6 |  | in | rules-test.js: river of 5 = 11; river table |
| River length is the shortest path between its two far ends; only the best river scores |  | in | rules-test.js: river with a branch; ring of 6; two rivers |
| Side B: 5 per island of spaces split off by water, at least 1 |  | in | rules-test.js: side B: a river splitting the board = 2 islands |
| Each animal card scores the highest uncovered value, complete or not; none uncovered = 0 |  | in | rules-test.js: card score = highest revealed slot |
| Spirit variant (advised after a few games): deal 2 each, keep 1 on the first turn, other to the box |  | in | rules-test.js: 2 different ones each; keep 1 |
| The spirit card counts in the 4-card limit until its cube is placed |  | in | rules-test.js: gauntlet card-limit invariant |
| Spirit cube follows the animal cube placing rules |  | in | rules-test.js: its home hex must be free (each spirit) |
| A spirit scores at the end from the landscape, only if placed, no penalty otherwise |  | in | rules-test.js: counts in the total only then (each spirit) |
| Solo: 3 pockets and 3 face-up cards |  | in | rules-test.js: solo: 3 pockets, 3 cards |
| Solo: after each turn the other 6 tokens leave the game and all 3 pockets refill |  | in | rules-test.js: solo: 6 tokens leave the game |
| Solo: if you took no card you may discard one for the top of the pile |  | in | rules-test.js: solo swap |
| Solo suns: 40/70/90/110/130/140/150/160 = 1 to 8 |  | in | rules-test.js: solo: 130 points = 5 suns; 160 = 8 |
| Solo suns: +1 on side A; +2 without spirit, +1 group-type spirit, +0 count-type |  | in | rules-test.js: rulebook example = 7 suns; count-type spirit adds no sun |
| 1 to 4 players |  | in | rules-test.js: gauntlet 1-4 players |

### Launch gift set (promo) (2024, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Extra spirit card: +2 per animal cube next to the spirit cube | 1 | 1 | in: effect from one event page; not seen on a photo of the card | FORUM |
| Habitat of that card | 1 | 1 | ours: no picture of the card found (publisher site, shops, event pages, two searches); ours: a field between two single leaves | FORUM |
| Clear spirit pawns that replace the spirit cubes (looks only) | 4 | 4 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 10 spirit cards in the deal | adds: an 11th spirit card joins the spirit deal (2 dealt, 1 kept) | in | boxes-test.js: gift: the 11th spirit is dealt with the other ten |
| Spirit bonuses count landscapes | adds: this bonus counts animal cubes on the 6 neighbours of the spirit cube, 2 each | in | boxes-test.js: gift spirit: 2 for each animal block on a hex next to it |
| Solo suns: spirit adds +1 or +0 | adds: not stated | ours: the sun value stands on the card, which we have not seen; it counts pieces, not groups, so +0 like the other counting spirits | boxes-test.js: gift spirit, alone: no sun of its own |

### Second picture for one base card (promo) (2025, a look the player can choose (Settings: Second pictures), off by default: it changes no rule): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Same card with another picture (matches base card 13) | 1 | 1 | in: our own second drawing: a sitting rabbit | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Animal card 13 | replaces: same habitat and track, other picture; no rule change | in | meadowfold/pics-test.js |

### Three-colour habitats (mini expansion) (2026, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New animal cards | 10 | 10 | in | BOOK |
| Card A: tree3, mount1, field home in a tight triangle; track 5/13 | 1 | 1 | in | PHOTO |
| Card B: tree1, mount1, building home in a tight triangle; track 4/10/17 | 1 | 1 | in | PHOTO |
| Seven more card faces (habitat and track), read on publisher pictures | 7 | 7 | in: seen on three or more pictures; the third number of one card (3/10/15) sits in a dark edge | PHOTO |
| Mirror reminder card | 1 | 1 | ours: a page of the rules book with both ways of one home, instead of a card | BOOK |
| Last card face: water, tree of 1 (home), third token hidden; track 4/8/15 | 1 | 1 | ours: the third token lies under another card on every public picture (publisher, 3 shops, reviews); we use a building, the only colour mix the other nine cards leave open | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 32 animal cards | adds: shuffle the 10 new cards into the animal deck (42) | in | boxes-test.js: three-colour box: 42 cards shuffled together |
| A habitat may be turned in any direction, not mirrored | replaces: a habitat may now also be mirrored; the book says it changes nothing for the 32 base cards and matters for some new ones | in | boxes-test.js: each new card fits turned 6 ways and mirrored; the 42 base cards fit as before |
| Habitats use one or two token colours | adds: new habitats can use three colours | in | boxes-test.js: 10 new animals, each with 3 colours and one home |
| Turn, end, scoring, players | exception: no other change: same turn, end, scoring, 1-4 players | in | boxes-test.js: the box plays alone and with spirits, set-up otherwise unchanged; 40 games |
| Mirroring with other modules | combination: the books allow all modules together; mirroring is then on for every habitat, base and spirit cards included | in | boxes-test.js: the 42 base cards mirrored fit as before; all boxes on sides A, B, C and D, 40 games each |

### Refuge tiles (module) (2026, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double-sided tiles (in progress / complete), each with 2 token colours and one special stack | 10 | 10 | in | BOOK |
| Tile: grey, grey, blue, blue from the bottom; colours blue and grey | 1 | 1 | in | BOOK |
| Tile: yellow, brown, brown, red from the bottom; colours red and yellow | 1 | 1 | in: corrected: two photos show brown in the middle | PHOTO |
| Other 8 tiles: colour pairs and stack order | 8 | 8 | in: read on publisher photos and two photos of players; all 10 pairs of the 5 colours occur once | PHOTO |
| Scoresheet line for this module | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: shuffle the tiles into a pile, in-progress side up, lay 2 beside it: 3 are visible (pile top plus 2) | in | boxes-test.js: set-up: a pile and 2 beside it, 3 on view |
| Optional turn actions: take a card, place cubes | adds: also once per turn take 1 of the 3 visible tiles (on top of the card action) | in | boxes-test.js: a refuge is taken besides the animal card; one refuge a turn |
| At most 4 unfinished cards | replaces: at most 4 cards and tiles together | in | boxes-test.js: 4 cards and tiles together: no more of either |
| End of turn refill | adds: if a side tile was taken, refill it from the pile; once 2 or fewer remain no refill keeps 3 visible | in | boxes-test.js: end of turn: the gap is filled; empty pile: the gap stays |
| No other stacking is allowed | exception: while you hold an unfinished tile you may build its one special stack, once; a second start of the same stack elsewhere is not allowed | in | boxes-test.js: water on a mountain of exactly 2; once begun, not on another hex |
| A finished stack | adds: flip the tile and keep it beside your board; several tiles may be taken and completed | in | boxes-test.js: the fourth token finishes it; each of the 10 tiles built token by token |
| A cube goes on the home space of a habitat; one cube per space | exception: if a card has exactly 1 cube left and its colour is one of a completed tile pair, the cube may go on that tile stack without the habitat; no cube limit there; the card is then complete | in | boxes-test.js: last cube: only cards with exactly 1 cube left and one of the 2 colours |
| Crowded stack | adds: cubes may be kept on the tile but count as on the stack | in | boxes-test.js: any number of cubes on one refuge |
| Scoring | adds: each completed tile: 3 per neighbouring space whose top token has one of its 2 colours | in | boxes-test.js: scoring: the book's example, 12 |
| Landscape scoring | exception: tile stacks are no river, mountain or field (and no other landscape); they do not extend or connect them | in | boxes-test.js: a refuge is no river; no field, mountain or tree |
| Building and tile neighbour counting | adds: a neighbouring tile stack counts with its top token, complete or not | in | boxes-test.js: a building sees the top token; a refuge sees another refuge, finished or not |
| Spirit and echo cubes | exception: may never go on a tile stack; only animal cubes | in | boxes-test.js: a spirit cube never goes on a refuge; an echo never goes on a refuge |
| Unfinished tile at the end | adds: no points, no penalty | in | boxes-test.js: unfinished: no points, no penalty |
| Habitats on a tile stack | adds: not stated | ours: not in the book; we read "no specific element of a landscape" as no habitat either, and as land on side B | boxes-test.js: our reading: the top of a refuge is no part of a habitat |
| Pouch, end trigger, solo | adds: not stated | ours: not in the book; pouch, end and solo suns stay as in the base game | boxes-test.js: 40 games |
| With the mini expansion, spirits and other modules | combination: any combination is allowed; refuge tiles and cards share the 4 slots; spirit and echo cubes never go on tiles | in | boxes-test.js: all boxes on sides A, B, C and D, 40 games each; an echo never goes on a refuge |

### New valleys, sides C and D (module) (2026, in the side choice and Surprise me; side A first): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double-sided valley boards | 4 | 4 | in | BOOK |
| Side C spaces: columns 3,4,4,4,4,4,3 around a hole in the middle column | 26 | 26 | in | PHOTO |
| Side D spaces: columns 2,3,3,4,3,4,4,2 | 25 | 25 | in | PHOTO |
| Side D dry spaces at start (7 ordinary: both outer columns and 1 space in column 7) | 18 | 18 | in: positions read hex by hex on a flat publisher photo | PHOTO |
| Reminder cards for C and D | 4 | 1 | ours: the scoring panel shows the values of the side in play instead of 4 cards | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Board side A or B | replaces: players may pick side C or D; all use the same | in | boxes-test.js: all players use the same new side |
| Side C: a space in the middle | removes: no space in the centre; nothing can be placed there | in | boxes-test.js: side C: nothing lies in the middle; the gap is nobody's neighbour |
| Building: 5 points with 3+ colours around | replaces: side C: 8 points, and only with 4+ different colours around | in | boxes-test.js: side C: 3 colours = 0; 4 colours (red counts) = 8 |
| Side C other landscapes | adds: all others score as on side A (river) | in | boxes-test.js: side C: river, trees and fields as on side A |
| All spaces are alike | adds: side D: some spaces start dry; a dry space turns ordinary as soon as water is next to it (checked at game end for scoring) | in | boxes-test.js: side D: 18 hexes start dry; water next to it makes a dry hex ordinary |
| Trees 1/3/7 | replaces: side D: 2/4/9 on an ordinary space, 0 on a dry one | in | boxes-test.js: side D: trees 2/4/9 on ordinary hexes, 0 on a dry one |
| Fields 5 per group of 2+ | replaces: side D: 6 per group of 2+ with at least one token on an ordinary space, else 0 | in | boxes-test.js: side D: dry hexes only = 0; 6 when one hex is ordinary |
| Side D other landscapes | adds: all others score as on side A (river) | in | boxes-test.js: side D: river and mountains as on side A |
| Solo suns on C and D | adds: not stated | ours: our reading: the book names a bonus for side A only, so C and D add none | boxes-test.js: solo on C and D: no side bonus |
| Placing on dry spaces | adds: assume placing and habitats work as usual | in | boxes-test.js: side D: dry hexes take any token |
| With the other modules | combination: any new side works with any module; suggested by the book: refuges on A; echoes on D; both on C; both plus spirits on B | in | boxes-test.js: all boxes on sides A, B, C and D, 40 games each |

### Echo cards (module) (2026, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Echo cards (2 cube spaces each, one habitat) | 10 | 10 | in | BOOK |
| Echo card faces (habitat and track) | 10 | 10 | in: all ten homes read on publisher pictures; every card has the same 2 and 5 points | PHOTO |
| Echo cubes (own colour) | 20 | 20 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: animal deck | adds: shuffle the 10 echo cards into the deck before dealing 5 face up (42, or 52 with the mini expansion) | in | boxes-test.js: set-up: 42 cards, 52 with the three-colour box |
| Take 1 animal card per turn | replaces: take an echo card instead of an animal card; needs fewer than 4 cards and tiles; put 2 echo cubes on it | in | boxes-test.js: an echo card is taken instead of an animal card and gets 2 blocks; echo cards share the 4 places |
| Place a cube on the home space | adds: echo cubes are placed like animal cubes, optional, any number, any time, when the habitat is there | in | boxes-test.js: each of the 10 echoes settles on its home hex |
| One cube per space | exception: one echo cube and one animal or spirit cube may share a space, in either order; never two echo cubes | in | boxes-test.js: an animal joins an echo; the other order too; never two echoes |
| Completing a card | adds: both cubes placed: card complete, leaves the 4 limit | in | boxes-test.js: both blocks placed: the card is finished |
| Scoring | adds: each echo cube: 2 points alone, 5 points if its space also holds an animal or spirit cube; no card track points are stated | in | boxes-test.js: an echo alone = 2; with an animal 5; no points of its own |
| Unplaced echo cubes | adds: no penalty | in | boxes-test.js: blocks left on the card cost nothing |
| Token on an echo cube, tie-break, solo | adds: not stated | ours: not in the book; read like the animal blocks for stacking, and "animal cubes" literally for the tie-break; solo suns unchanged | boxes-test.js: our reading: nothing stacks on a hex with an echo; echoes do not count when tied |
| With spirits and refuges | combination: a spirit cube also makes the 5-point pair; echo cubes never go on tiles | in | boxes-test.js: a spirit block makes the 5 too; an echo never goes on a refuge |

### Second picture for one card (event promo) (2026, a look the player can choose (Settings: Second pictures), off by default: it changes no rule): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| One card with another picture, usable instead of the original | 1 | 1 | in: our own second drawing: an owl in flight, base spirit 39 (4 for each mountain of height 2 or 3), found on a database page | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One base card | replaces: other picture only; no rule change | in | meadowfold/pics-test.js |
