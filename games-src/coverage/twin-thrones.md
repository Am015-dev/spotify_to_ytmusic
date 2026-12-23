# twin-thrones: what is in, what is missing (made by scripts/coverage.py)

### The base game (2015, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Age I brown cards (raw goods) | 6 | 6 | in | LIST |
| Age I grey cards (made goods) | 2 | 2 | in | LIST |
| Age I blue cards (civic) | 3 | 3 | in | LIST |
| Age I green cards (learning) | 4 | 4 | in | LIST |
| Age I yellow cards (trade) | 4 | 4 | in | LIST |
| Age I red cards (war) | 4 | 4 | in | LIST |
| Age II brown cards | 3 | 3 | in | LIST |
| Age II grey cards | 2 | 2 | in | LIST |
| Age II blue cards | 5 | 5 | in | LIST |
| Age II green cards: cost, points, symbol, link | 4 | 4 | in | LIST |
| Age II yellow cards | 4 | 4 | in | LIST |
| Age II red cards | 5 | 5 | in | LIST |
| Age III blue cards | 6 | 6 | in | LIST |
| Age III green cards: cost, points, symbol | 4 | 4 | in | LIST |
| Age III yellow cards: coin effect and points | 5 | 5 | in | LIST |
| Age III red cards | 5 | 5 | in | LIST |
| Guild cards: coin and point effect | 7 | 7 | in | BOOK |
| Guild cards: build cost | 7 | 7 | in | LIST |
| Wonder cards: effect | 12 | 12 | in | BOOK |
| Wonder cards: build cost | 12 | 12 | in | LIST |
| Progress tokens: effects | 10 | 10 | in | BOOK |
| Military loot tokens (two of 2 coins, two of 5) | 4 | 4 | in | BOOK |
| Conflict pawn | 1 | 1 | in | BOOK |
| War board: 19 spaces, scoring zones, token places | 1 | 1 | in | BOOK |
| Coins (14 of value 1, 10 of 3, 7 of 6 = 31) | 31 | 0 | ours: shown as a number per city, no limited supply of pieces | BOOK |
| Score pad | 1 | 1 | in | BOOK |
| Card backs: Age I, II, III and a separate guild back | 4 | 4 | in | BOOK |
| Rule book | 1 | 1 | in | BOOK |
| Help sheet (symbols and the three layouts) | 1 | 1 | in | BOOK |
| Player count: exactly 2 | 2 | 2 | in | BOOK |
| Play modes: against computer, two on one device, watch | 0 | 3 | ours: the box has only two-player; computer levels are our own | BOOK |
| Journey (ten stops with own rule changes) and ten practice lessons | 0 | 2 | ours: our own content, not in any box; tests journey-rules-test.js, lessons-test.js | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Board between the players, pawn on the middle space |  | in | logic-test.js R44 |
| 4 loot tokens laid on their places |  | in | logic-test.js R44 R55 |
| 10 progress tokens shuffled: 5 face up, rest back in the box |  | in | logic-test.js R43 |
| Each player takes 7 coins |  | in | logic-test.js R1 |
| A first player is chosen |  | in: ours is random | logic-test.js R14 R15 |
| 12 wonders shuffled; 4 shown; first takes 1, second 2, first the last; then 4 more, second player first |  | in | logic-test.js R2 R3 R4 R5 R16 |
| First game: fixed set of 4 wonders each instead of the draft |  | in | cards-test.js |
| 3 cards of each Age returned to the box unseen |  | in | logic-test.js R8 |
| 3 of 7 guilds drawn into the Age III deck |  | in | logic-test.js R9 |
| Each Age lays 20 cards in its own structure, some face up, some face down |  | in | logic-test.js R10 R11 R12 R13 |
| Only a card that nothing covers may be taken |  | in | logic-test.js R17 R18 |
| Newly uncovered face-down cards are turned after the turn |  | in | logic-test.js R19 |
| On a turn: build the card, discard it for coins, or use it for a wonder |  | in | logic-test.js R20 R24 R26 |
| Free cards cost nothing; coin costs go to the bank |  | in | logic-test.js R20 R21 R36 R37 |
| Resources are not used up; own production counts every turn |  | in | logic-test.js R29 |
| Missing resource costs 2 + the number the rival makes on brown and grey cards; no limit on how many are bought |  | in | logic-test.js R30 R36 |
| Yellow and wonder production do not raise the price |  | in | logic-test.js R31 |
| Depot and customs cards fix a price at 1 |  | in | logic-test.js R32 R33 |
| A card or wonder with a choice gives one unit a turn |  | in | logic-test.js R34 R35 |
| Linked card: owning the symbol makes it free |  | in | logic-test.js R27 R28 R121 |
| Discard: 2 coins + 1 per own yellow card |  | in | logic-test.js R23 |
| The discard pile may be looked through at any time |  | in | table-test.js |
| Wonder: pay the wonder cost, the card goes face down under it and has no effect |  | in | logic-test.js R24 |
| Only 7 wonders in the game; the eighth goes back to the box |  | in | logic-test.js R25 |
| Extra turn starts after uncovered cards are turned |  | in | logic-test.js R92 |
| Extra turn earned on the last card of an Age is lost |  | in | logic-test.js R93 |
| An Age ends when all 20 cards are gone |  | in | logic-test.js R93 R106 |
| Weaker military chooses who starts; pawn in the middle: who played last |  | in | logic-test.js R103 R104 R105 R106 |
| Each shield moves the pawn 1 space towards the rival |  | in | logic-test.js R50 R51 |
| Entering a zone: apply its token once, then it leaves the game |  | in | logic-test.js R52 R53 R55 R56 R57 |
| Loot takes all coins if the loser has too few |  | in | logic-test.js R54 |
| Pawn on the rival capital wins at once |  | in | logic-test.js R58 |
| A pair of equal symbols: take one face-up progress token |  | in | logic-test.js R62 R63 R64 R65 |
| 6 different symbols of 7 wins at once (the law token counts) |  | in | logic-test.js R66 R67 R68 R69 |
| Game ends at once on a supremacy, else after Age III |  | in | logic-test.js R107 R112 |
| Score: war zone 0/2/5/10, cards, wonders, progress, 1 per 3 coins |  | in | logic-test.js R61 R108 R109 |
| Tie: most blue-card points; still tied: shared |  | in | logic-test.js R110 R111 |
| Rival coin loss by wonder and loot goes to the bank |  | in | logic-test.js R90 R52 |
| Trade-cost discounts do not change that the open-trade token gives the money actually paid |  | in | logic-test.js R38 R39 |
| War token: only red cards built afterwards, not wonders |  | in | logic-test.js R59 R60 |
| Play-again token does not stack on a wonder that already has it |  | in | cards-test.js |
| Destroyed cards go to the discard pile |  | in | logic-test.js R87 |
| Cards returned to the box in set-up are not part of the discard pile |  | in | cards-test.js |
| Rebuild wonder: any card in the discard pile, built free |  | in | logic-test.js R83 R84 |
| Library wonder: 3 of the boxed tokens, one is played, two go back |  | in | logic-test.js R82 |
| Guild coins once when built; points at the end; the city with most may differ between the two |  | in | cards-test.js |
| Fleet guild: one single city for brown and grey together |  | in | logic-test.js R95 |
| Coin effects of yellow cards count only when built |  | in | cards-test.js |

### The far-row wonder (small gift card) (2015, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Wonder card, 2 points | 1 | 1 | in | BOOK |
| Its build cost | 1 | 0 | not public: searched the publisher's leaflet (effect and points only, no cost), retailer pages, fan listings; ours has the cost of the nearest wonder, 2 clay 2 glass 1 papyrus | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 12 wonders in the draft pool | adds: 13th wonder joins the pool | in | boxes-test.js T1 |
| Only uncovered cards can be taken | exception: When built: take one card from the row farthest from being free, even if covered, and build it free | in | boxes-test.js T1 |

### The set-aside wonder (small gift card) (2016, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Wonder card, 5 points | 1 | 1 | in | BOOK |
| Its build cost | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 12 wonders in the pool | adds: One more wonder joins the pool | in | boxes-test.js T2 |
| Cards left out in set-up never return | exception: Look at the 3 cards left out of the current Age: build one free, discard one, the rival builds the third free | in | boxes-test.js T2 |
| Scoring | adds: 5 points | in | boxes-test.js T2 |

### The High Gods (2016, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Upper board with 6 god places, two prices each | 1 | 1 | in | BOOK |
| God cards in 5 families of 3 | 15 | 15 | in | BOOK |
| Open Door card | 1 | 1 | in | BOOK |
| Great shrine cards (purple) | 5 | 5 | in | BOOK |
| Wonder cards (Refuge, Playhouse) | 2 | 2 | in | PHOTO |
| Family marks (2 per family) | 10 | 10 | in | BOOK |
| Gift tokens worth 2, 3 and 4 coins off | 3 | 3 | in | LIST |
| Copy mark | 1 | 1 | in | BOOK |
| Barrier pawn | 1 | 1 | in | BOOK |
| Progress tokens (Inner Rite, Siege Craft, Shortcut Craft) | 3 | 3 | in | BOOK |
| Score pad | 1 | 1 | in | BOOK |
| Rule book | 1 | 1 | in | BOOK |
| Help card | 1 | 1 | in | BOOK |
| God learning: the Archivist: on reveal, 2 unused progress tokens are put on it; on activation take one, the other returns to the box | 1 | 1 | in | BOOK |
| God learning: the Star Lady: gives the law symbol | 1 | 1 | in | BOOK |
| God learning: the Copyist: put the copy mark on a rival green card; counts as that symbol for you | 1 | 1 | in | BOOK |
| God trade: the Hoard Keeper: 7 bank coins on the card, safe from loss, spendable; each left is 1 point | 1 | 1 | in | BOOK |
| God trade: the Taker: take a rival brown or grey card into your city | 1 | 1 | in | BOOK |
| God trade: the Gold Giver: 12 coins | 1 | 1 | in | BOOK |
| God civic: the Fair One: 9 points | 1 | 1 | in | BOOK |
| God civic: the Finder: look through the discard pile, build one card free | 1 | 1 | in | BOOK |
| God civic: the Sweeper: discard any card of the structure, face up or down, and take the token on it | 1 | 1 | in | BOOK |
| God works: the Unmaker: discard the card under any built wonder (yours or rival); effects already received stay; the wonder can be built again | 1 | 1 | in | BOOK |
| God works: the Mender: build one of your wonders free using a card from the discard pile | 1 | 1 | in | BOOK |
| God works: the Claimant: take a rival unbuilt wonder | 1 | 1 | in | BOOK |
| God war: the Spear: 2 shields | 1 | 1 | in | BOOK |
| God war: the Sentinel: place the barrier pawn on any space; the conflict pawn stops on entering it, then the barrier is gone | 1 | 1 | in | BOOK |
| God war: the Sapper: discard one loot token unused, then apply and discard another (either side) | 1 | 1 | in | BOOK |
| Great shrine costs (5 cards) | 5 | 5 | in | PHOTO |
| Card backs: 5 god families | 5 | 5 | in | BOOK |
| Great shrine back (same style as guild back) | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Upper board placed; 5 family decks shuffled; open door, gift tokens, copy mark, barrier set aside | in | boxes-test.js B4 B6 |
| Age I structure | adds: 5 of 10 family marks, random, on 5 face-down places (2 in row 2: 1st and 3rd; 3 in row 4: 1st, 3rd, 5th), then shown; other 5 boxed | in | boxes-test.js B1 |
| Turning a face-down card | adds: If it holds a mark or gift, you take the token first | in | boxes-test.js B3 |
| Taking a family mark | adds: Draw 2 gods of that family, place one face down on any empty god place, put the other back on top of its deck | in | boxes-test.js B3 |
| Age II set-up | adds: Open door goes face up on the empty place; all gods are shown; 3 gift tokens on row 2 of the structure (1st, 3rd, 5th) then shown | in | boxes-test.js B1 |
| Three actions on a turn | adds: Fourth from Age II: activate a god; no card is taken from the structure | in | boxes-test.js B5 |
| God price | adds: Places cost you 3,4,5,6,7,8 from your end; the rival pays the mirror (8..3). Pay in coins and/or gift tokens; gift tokens are used once, no change given | in | boxes-test.js B6 B7 |
| Open door price and effect | adds: Twice its place; show the top god of all 5 decks, activate one free, put the others back face down | in | boxes-test.js B6 B9 |
| Activating with no possible effect | adds: Allowed | in | boxes-test.js B26 |
| Age III deck: 17 cards + 3 guilds | replaces: All guilds boxed; 17 cards + 3 of 5 great shrines, unseen | in | boxes-test.js B2 |
| Guild coins and points | replaces: No guilds; great shrines score 5 / 12 / 21 points for 1 / 2 / 3 built | in | boxes-test.js B27 |
| Free by link | adds: A family mark you hold builds the great shrine of that family free; the mark is kept | in | boxes-test.js B28 |
| 12 wonders, 10 progress tokens | adds: 14 wonders and 13 tokens in the pools | in | boxes-test.js B2 |
| Refuge wonder | adds: god prices 2 coins lower for you; extra turn | in | boxes-test.js B6 B7 |
| Playhouse wonder | adds: see all gods of one family deck, activate one free, stack the rest in any order; 2 points | in | boxes-test.js B31 |
| Inner Rite token | adds: 2 points per family mark and gift token you still hold | in | boxes-test.js B32 |
| Siege Craft token | adds: rival loses 1 coin per space you push the pawn forward | in | boxes-test.js B33 |
| Shortcut Craft token | exception: build any card that shows a link symbol in its cost for 1 coin; does not count as a link (no city-planning coins) | in | boxes-test.js B34 |
| Only 7 wonders | exception: Still 7 in all, also after a claim or unmaking; a player may own more than 4; the boxed 8th never returns | in | boxes-test.js B21 B22 |
| Open Door or Playhouse shows the Archivist but it is not chosen | exception: its 2 tokens go back to the box | in | boxes-test.js B10 B11 |
| Science pairs | adds: Copied and star symbols count like any symbol, also for pairs | in | boxes-test.js B12 B13 |
| Score | adds: God points added; score pad line | in | boxes-sheet-test.js |
| Loot token effect | exception: Sapper may pick a token on your own side so the rival loses coins | in | boxes-test.js B25 |
| Barrier | adds: may also be put on your own capital space | in | boxes-test.js B24 |

### Two picture variants of wonders (small gift cards) (2019, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| First alternate picture, same as the 9-point tomb wonder | 1 | 1 | in | FORUM |
| Second alternate picture, same as the library wonder | 1 | 1 | in | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| A wonder card | replaces: Only the picture differs; takes the place of the copied wonder (whether both may be in one game is not public: the simplest reading) | in | boxes-test.js T4 |

### Playing alone (free print-at-home set) (2020, a way to play: Play alone on the title (not with x3, x6, x7)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Leader cards | 5 | 5 | in | FORUM |
| Decision cards | 12 | 12 | in | FORUM |
| Leaflet | 1 | 1 | in | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 players | replaces: 1 player against a paper leader; with the base game only | in | boxes-test.js S5 S7 |
| Coins at start | replaces: you 7, leader 0 | in | boxes-test.js S2 |
| Wonder draft | replaces: 3 drawn: you 2, leader 1; twice. Leader wonders count as already built; only shields, coins, coin loss and token effects apply | in | boxes-test.js S3 S4 |
| First player | replaces: Leader opens Age I and chooses to start later Ages when it may | in | boxes-test.js S2 S10 |
| Rival turn | replaces: Draw a decision card: it names a direction and up to 3 card colours; leader takes the first match, else the first free card from that side, and builds it free | in | boxes-test.js S5 S7 |
| Guild colour | exception: skipped outside Age III | in | boxes-test.js S6 |
| Extra turns | adds: a symbol on the decision card matching the leader gives another turn | in | boxes-test.js S8 |
| Progress | adds: each leader starts with 1 or 2 fixed tokens; a symbol pair gives him the first bonus token on the side of his arrow | in | boxes-test.js S2 S9 |
| Scoring | adds: as normal; one leader adds 5 points if the game reaches the end of Age III | in | boxes-test.js S11 |
| Which side is left, and two free cards at the same spot | adds: sides seen from the chair of the player; the nearer card first | not public: both public sources name the side but not whose view; the official file needs a login; ours is the simplest reading | boxes-test.js S5 |
| Coins printed on a leader's starting token | adds: the River Queen starts with the 6 coins of her token | not public: sources say 0 coins and list the tokens, not whether their coins are paid; ours pays them, as the token says | boxes-test.js S2 |

### The Assembly (2020, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Assembly board with 6 halls | 1 | 1 | in | BOOK |
| Influence pieces, 12 per player | 24 | 24 | in | BOOK |
| Speaker cards (2 left, 3 middle, 2 right) | 7 | 7 | in | LIST |
| Plotter cards | 6 | 6 | in | BOOK |
| Wonder cards (Plot House, Council Isle) | 2 | 2 | in | BOOK |
| Plot cards | 16 | 16 | in | BOOK |
| Edict tokens | 16 | 16 | in | BOOK |
| Progress tokens (Open Purse, Wide Net) | 2 | 2 | in | BOOK |
| Loot tokens with hall actions | 4 | 4 | in | BOOK |
| Score pad | 1 | 1 | in | BOOK |
| Help card | 1 | 1 | in | BOOK |
| Rule book | 1 | 1 | in | BOOK |
| Speaker/plotter card back | 1 | 1 | in | BOOK |
| Plot card back with preparation space | 1 | 1 | in | BOOK |
| Plot 1 claim a plan: take a rival unbuilt wonder; move 1 piece | 1 | 1 | in | LIST |
| Plot 2 squeeze: take half the rival coins, rounded up; move 1 piece | 1 | 1 | in | LIST |
| Plot 3 seize a civic work: rival blue card to the discard; move 1 piece | 1 | 1 | in | LIST |
| Plot 4 seize a market: rival yellow card to the discard; move 1 piece | 1 | 1 | in | LIST |
| Plot 5 silence: lock away any progress token (board, rival or box) for the game | 1 | 1 | in | LIST |
| Plot 6 sudden rising: 2 shields | 1 | 1 | in | LIST |
| Plot 7 back door: take a building from the far end of the structure and build it free; no speaker or plotter cards | 1 | 1 | in | LIST |
| Plot 8 raid the box: choose from the cards left out so far (3 / 6 / 9 by Age) and build one free | 1 | 1 | in | LIST |
| Plot 9 manoeuvre: place 1 piece, remove 1 rival piece, move 1 piece | 1 | 1 | in | LIST |
| Plot 10 spies: look at all boxed progress tokens, take one | 1 | 1 | in | LIST |
| Plot 11 upheaval: discard 1 free card of the structure, then may do it again; move 1 piece | 1 | 1 | in | LIST |
| Plot 12 skim: gain coins equal to your pieces in the halls; rival loses coins equal to theirs | 1 | 1 | in | LIST |
| Plot 13 foreclose: take a rival brown or grey card into your city | 1 | 1 | in | LIST |
| Plot 14 forced swap: take a rival blue or green card, give one of yours of the same colour; move 1 piece | 1 | 1 | in | LIST |
| Plot 15 inside hand: move an edict under the edict of another hall; move 1 piece | 1 | 1 | in | LIST |
| Plot 16 wreck: a rival built wonder goes back to the box; its points and production are lost, coins and shields already received stay | 1 | 1 | in | LIST |
| Edicts: each time anyone builds a blue / green / yellow / red card, holder gets 1/2/3 coins by Age | 4 | 4 | in | LIST |
| Edicts: one cost symbol ignored for yellow / red / green cards | 3 | 3 | in | LIST |
| Edict: wonders 1 resource less | 1 | 1 | in | BOOK |
| Edict: coins by Age whenever anyone builds a wonder | 1 | 1 | in | BOOK |
| Edicts: bought brown / grey goods 1 coin cheaper, never below 1 | 2 | 2 | in | LIST |
| Edict: +2 blue cards when counting hall actions | 1 | 1 | in | BOOK |
| Edict: 1 shield while held | 1 | 1 | in | BOOK |
| Edict: discarding pays 2 more | 1 | 1 | in | BOOK |
| Edict: you may use the rival links | 1 | 1 | in | BOOK |
| Edict: recruiting a plotter gives another turn | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Assembly board under the war board; 16 plot cards shuffled; 12 pieces each | in | boxes-test.js C1 |
| Age decks of 20 | replaces: 13 speakers and plotters shuffled; 5 added to Age I, 5 to II, 3 to III (25, 25, 23) | in | boxes-test.js C1 |
| Structures of 20 | replaces: Age I rows 3,4,5,6,7; Age II 7,6,5,4,3; Age III 2,3,4,5,4,3,2; rows alternate, first face up | in | boxes-test.js C1 |
| Edicts | adds: 6 of 16, one per hall, halls 1,3,5 face up, 2,4,6 face down until a piece enters; rest boxed unseen | in | boxes-test.js C2 |
| Loot tokens make the rival lose 2 or 5 coins | replaces: No coin loss. First zone token: you place 1 piece. Second zone token: remove 1 rival piece, then may move 1 of yours | in | boxes-test.js C14 |
| Recruit | adds: Cost in coins = number of speaker and plotter cards you already have; it can also be discarded or used for a wonder | in | boxes-test.js C4 |
| Speaker | adds: 1 / 2 / 3 actions with 0-1 / 2-3 / 4+ blue cards; each action: place a piece in a hall of the printed section, or move one to a neighbouring hall (the one just placed, or twice the same, allowed) | in | boxes-test.js C5 C6 |
| Plotter | adds: Either place 1 piece in any hall, or draw 2 plots, keep 1 face down, put the other on top or bottom | in | boxes-test.js C7 |
| No pieces left | adds: placing is no longer possible | in | boxes-test.js C8 |
| Card actions | adds: Fourth use of a card: slide it face down under a plot to prepare it; free; any card | in | boxes-test.js C9 |
| Start of turn | adds: May reveal one prepared plot (one per turn) and then takes the normal turn | in | boxes-test.js C10 |
| Hall control | adds: More pieces than the rival: one goes to the control spot and you hold the edict; tie: nobody | in | boxes-test.js C11 |
| War edict lost | exception: lose the shield, pawn 1 back; taken over by the rival: 2 back | in | boxes-test.js C13 |
| Victory | adds: Holding all 6 halls wins at once | in | boxes-test.js C12 |
| Score | adds: Held halls score 1,2,3,3,2,1 points | in | boxes-test.js C11 |
| Ties | exception: most blue-card points, then shared | in | boxes-test.js C29 |
| 12 wonders, 10 tokens | adds: 14 wonders, 12 tokens in the pools | in | boxes-test.js C3 |
| Plot House wonder | adds: on choosing: draw 2 plots as a plotter does; on building: may trigger an unprepared plot, 6 coins, extra turn | in | boxes-test.js C19 |
| Council Isle wonder | adds: on choosing: place 1 piece; on building: place 1 and move 1; 3 points | in | boxes-test.js C20 |
| Open Purse token | adds: all speakers and plotters recruited free | in | boxes-test.js C4 |
| Wide Net token | adds: when a plotter draws plots, keep both | in | boxes-test.js C21 |
| Edict moved by a plot | exception: one hall has none (still scores), another has two | in | boxes-test.js C27 |
| May the rebuild-from-discard effect take a speaker or plotter | exception: not stated in the leaflet | not public: not stated in the leaflet, publisher FAQ page not readable; one public rules engine allows it; ours allows it as the simplest reading (boxes-test.js C28) |  |
| With The High Gods: turn order | combination: trigger a plot (optional), then take a card OR activate a god | in | boxes-test.js C32 |
| With The High Gods: Age III deck | combination: 17 cards + 3 great shrines + 3 speakers/plotters = 23 | in | boxes-test.js C30 |
| With The High Gods: family marks in Age I of the large structure | combination: row 2: places 2 and 4; row 4: places 1, 3 and 6 | in | boxes-test.js C31 |
| With The High Gods: gift tokens in Age II of the large structure | combination: row 2: places 1, 3 and 6 | in | boxes-test.js C31 |
| With The High Gods: war tokens and the Sapper god | combination: the token applied by the Sapper gives its hall action to the activator | in | boxes-test.js C33 |
| With The High Gods: pools | combination: 16 wonders, 15 progress tokens | in | boxes-test.js C30 |

### One extra plot (small gift card, needs The Assembly) (2021, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plot card: repeat a plot already revealed, yours or the rival’s | 1 | 1 | in | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 16 plot cards | adds: 17th card joins the plot deck | in | boxes-test.js T3 |
