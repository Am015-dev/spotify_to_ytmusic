# Twin Thrones: expansion rules (read before any code)

Our own names; x1..x7 as in coverage.json. **All seven are built** (22 Dec 2026), each behind its own switch, on by default since 23 Dec (Extras on the title, key `tt_extras`); Playing Alone is a way to play with its own button. Code: `src/boxes-data.js` (what is in each box), `src/boxes.js` (rules), `src/boxes-ui.js` (table, questions, coach, rules pages), `src/boxes-art.js` (pictures). Tests: `boxes-test.js`, `boxes-sheet-test.js`, `boxes-tap-test.js`, `mixes-test.js` (every mix the books allow), `same-test.js` (all off = the old game, move for move), `rates.js`. Sources: BOOK = published leaflet, PHOTO = its pictures, LIST = public fan data, FORUM = community pages.
Cost letters: W wood, C clay, S stone, G glass, P papyrus.

## x1: The far-row wonder (small gift card) (2015)

Pieces:
- Wonder card, 2 points: 1 [FORUM]
- Its build cost: 1 [FORUM; searched retailer pages, fan database listings, publisher site results: not found]

Rule changes:
- **12 wonders in the draft pool** (adds): 13th wonder joins the pool [FORUM]
- **Only uncovered cards can be taken** (exception): When built: take one card from the row farthest from being free, even if covered, and build it free [FORUM; sources disagree whether that is the top or the bottom row]

## x2: The set-aside wonder (small gift card) (2016)

Pieces:
- Wonder card, 5 points: 1 [BOOK]
- Its build cost: 1 [BOOK; the one-page leaflet shows none; searched publisher downloads and fan listings]

Rule changes:
- **12 wonders in the pool** (adds): One more wonder joins the pool [BOOK]
- **Cards left out in set-up never return** (exception): Look at the 3 cards left out of the current Age: build one free, discard one, the rival builds the third free [BOOK]
- **Scoring** (adds): 5 points [BOOK]

## x3: The High Gods (2016)

Pieces:
- Upper board with 6 god places, two prices each: 1 [BOOK]
- God cards in 5 families of 3: 15 [BOOK]
- Open Door card: 1 [BOOK]
- Great shrine cards (purple): 5 [BOOK]
- Wonder cards (Refuge, Playhouse): 2 [BOOK]
- Family marks (2 per family): 10 [BOOK]
- Gift tokens worth 2, 3 and 4 coins off: 3 [LIST]
- Copy mark: 1 [BOOK]
- Barrier pawn: 1 [BOOK]
- Progress tokens (Inner Rite, Siege Craft, Shortcut Craft): 3 [BOOK]
- Score pad: 1 [BOOK]
- Rule book: 1 [BOOK]
- Help card: 1 [BOOK]
- God learning: the Archivist: on reveal, 2 unused progress tokens are put on it; on activation take one, the other returns to the box: 1 [BOOK]
- God learning: the Star Lady: gives the law symbol: 1 [BOOK]
- God learning: the Copyist: put the copy mark on a rival green card; counts as that symbol for you: 1 [BOOK]
- God trade: the Hoard Keeper: 7 bank coins on the card, safe from loss, spendable; each left is 1 point: 1 [BOOK]
- God trade: the Taker: take a rival brown or grey card into your city: 1 [BOOK]
- God trade: the Gold Giver: 12 coins: 1 [BOOK]
- God civic: the Fair One: 9 points: 1 [BOOK]
- God civic: the Finder: look through the discard pile, build one card free: 1 [BOOK]
- God civic: the Sweeper: discard any card of the structure, face up or down, and take the token on it: 1 [publisher's erratum, replaces the leaflet]
- God works: the Unmaker: discard the card under any built wonder (yours or rival); effects already received stay; the wonder can be built again: 1 [BOOK]
- God works: the Mender: build one of your wonders free using a card from the discard pile: 1 [BOOK]
- God works: the Claimant: take a rival unbuilt wonder: 1 [BOOK]
- God war: the Spear: 2 shields: 1 [BOOK]
- God war: the Sentinel: place the barrier pawn on any space; the conflict pawn stops on entering it, then the barrier is gone: 1 [BOOK]
- God war: the Sapper: discard one loot token unused, then apply and discard another (either side): 1 [BOOK]
- Great shrine costs (5 cards): 5 [LIST]
- Card backs: 5 god families: 5 [BOOK]
- Great shrine back (same style as guild back): 1 [PHOTO]

Rule changes:
- **Set-up** (adds): Upper board placed; 5 family decks shuffled; open door, gift tokens, copy mark, barrier set aside [BOOK]
- **Age I structure** (adds): 5 of 10 family marks, random, on 5 face-down places (2 in row 2: 1st and 3rd; 3 in row 4: 1st, 3rd, 5th), then shown; other 5 boxed [PHOTO]
- **Turning a face-down card** (adds): If it holds a mark or gift, you take the token first [BOOK]
- **Taking a family mark** (adds): Draw 2 gods of that family, place one face down on any empty god place, put the other back on top of its deck [BOOK]
- **Age II set-up** (adds): Open door goes face up on the empty place; all gods are shown; 3 gift tokens on row 2 of the structure (1st, 3rd, 5th) then shown [PHOTO]
- **Three actions on a turn** (adds): Fourth from Age II: activate a god; no card is taken from the structure [BOOK]
- **God price** (adds): Places cost you 3,4,5,6,7,8 from your end; the rival pays the mirror (8..3). Pay in coins and/or gift tokens; gift tokens are used once, no change given [PHOTO]
- **Open door price and effect** (adds): Twice its place; show the top god of all 5 decks, activate one free, put the others back face down [BOOK]
- **Activating with no possible effect** (adds): Allowed [BOOK]
- **Age III deck: 17 cards + 3 guilds** (replaces): All guilds boxed; 17 cards + 3 of 5 great shrines, unseen [BOOK]
- **Guild coins and points** (replaces): No guilds; great shrines score 5 / 12 / 21 points for 1 / 2 / 3 built [BOOK]
- **Free by link** (adds): A family mark you hold builds the great shrine of that family free; the mark is kept [BOOK]
- **12 wonders, 10 progress tokens** (adds): 14 wonders and 13 tokens in the pools [BOOK]
- **Refuge wonder** (adds): god prices 2 coins lower for you; extra turn [LIST]
- **Playhouse wonder** (adds): see all gods of one family deck, activate one free, stack the rest in any order; 2 points [BOOK]
- **Inner Rite token** (adds): 2 points per family mark and gift token you still hold [BOOK]
- **Siege Craft token** (adds): rival loses 1 coin per space you push the pawn forward [BOOK]
- **Shortcut Craft token** (exception): build any card that shows a link symbol in its cost for 1 coin; does not count as a link (no city-planning coins) [BOOK]
- **Only 7 wonders** (exception): Still 7 in all, also after a claim or unmaking; a player may own more than 4; the boxed 8th never returns [BOOK]
- **Open Door or Playhouse shows the Archivist but it is not chosen** (exception): its 2 tokens go back to the box [BOOK]
- **Science pairs** (adds): Copied and star symbols count like any symbol, also for pairs [BOOK]
- **Score** (adds): God points added; score pad line [BOOK]
- **Loot token effect** (exception): Sapper may pick a token on your own side so the rival loses coins [BOOK]
- **Barrier** (adds): may also be put on your own capital space [BOOK]

Numbers: great shrines, one per family, no points of their own:
- learning W3 G1 P1; trade W1 S1 G1 P2; civic S3 G1 P1; works C3 G1 P1; war C1 S1 G2 P1 [LIST]
- Refuge S2 G1 P1; Playhouse W2 G1 P2 [LIST]
- Gift tokens 2, 3, 4. God places 3/8, 4/7, 5/6, 6/5, 7/4, 8/3.

## x4: Two picture variants of wonders (small gift cards) (2019)

Pieces:
- First alternate picture, same as the 9-point tomb wonder: 1 [FORUM; year not confirmed]
- Second alternate picture, same as the library wonder: 1 [FORUM; year not confirmed]

Rule changes:
- **A wonder card** (replaces): Only the picture differs; use in place of or beside the copied wonder [FORUM; whether both may be in one game: not public]

## x5: Playing alone (free print-at-home set) (2020)

Pieces:
- Leader cards: 5 [FORUM]
- Decision cards: 12 [FORUM]
- Leaflet: 1 [FORUM]

Rule changes:
- **2 players** (replaces): 1 player against a paper leader [FORUM]
- **Coins at start** (replaces): you 7, leader 0 [FORUM]
- **Wonder draft** (replaces): 3 drawn: you 2, leader 1; twice. Leader wonders count as already built; only shields, coins, coin loss and token effects apply [FORUM]
- **First player** (replaces): Leader opens Age I and chooses to start later Ages when it may [FORUM]
- **Rival turn** (replaces): Draw a decision card: it names a direction and up to 3 card colours; leader takes the first match, else the first free card from that side, and builds it free [FORUM]
- **Guild colour** (exception): skipped outside Age III [FORUM]
- **Extra turns** (adds): a symbol on the decision card matching the leader gives another turn [FORUM]
- **Progress** (adds): each leader starts with 1 or 2 fixed tokens; a symbol pair gives another [FORUM]
- **Scoring** (adds): as normal; one leader adds 5 points if the game reaches the end of Age III [FORUM]

Leaders (colour; turn symbols; start tokens) [FORUM]:
- L1 purple; none; war token
- L2 yellow; circle; open-trade token; +5 points after Age III
- L3 blue; triangle; 7-point token and 6-coins/4-points token
- L4 grey; circle; law token and tokens-score token
- L5 brown; circle and triangle; open-trade token

Decision cards (arrow = which side the scan starts from; "own" = leader colour) [FORUM]:
- cards 1-3: from right; green, red, own
- cards 4-5: from right; red, green, own
- card 6: from right; own, red, green; triangle
- card 7: from left; green, red, own
- cards 8-10: from left; red, green, own
- card 11: from left; green, red, own
- card 12: from left; own, green, red; circle
The source transcription may name the arrow sides the other way round: check against the free official leaflet before building.

## x6: The Assembly (2020)

Pieces:
- Assembly board with 6 halls: 1 [BOOK]
- Influence pieces, 12 per player: 24 [BOOK]
- Speaker cards (2 left, 3 middle, 2 right): 7 [LIST]
- Plotter cards: 6 [BOOK]
- Wonder cards (Plot House, Council Isle): 2 [BOOK]
- Plot cards: 16 [BOOK]
- Edict tokens: 16 [BOOK]
- Progress tokens (Open Purse, Wide Net): 2 [BOOK]
- Loot tokens with hall actions: 4 [BOOK]
- Score pad: 1 [BOOK]
- Help card: 1 [BOOK]
- Rule book: 1 [BOOK]
- Speaker/plotter card back: 1 [BOOK]
- Plot card back with preparation space: 1 [BOOK]
- Plot 1 claim a plan: take a rival unbuilt wonder; move 1 piece: 1 [LIST]
- Plot 2 squeeze: take half the rival coins, rounded up; move 1 piece: 1 [LIST]
- Plot 3 seize a civic work: rival blue card to the discard; move 1 piece: 1 [LIST]
- Plot 4 seize a market: rival yellow card to the discard; move 1 piece: 1 [LIST]
- Plot 5 silence: lock away any progress token (board, rival or box) for the game: 1 [LIST]
- Plot 6 sudden rising: 2 shields: 1 [LIST]
- Plot 7 back door: take a building from the far end of the structure and build it free; no speaker or plotter cards: 1 [LIST]
- Plot 8 raid the box: choose from the cards left out so far (3 / 6 / 9 by Age) and build one free: 1 [LIST]
- Plot 9 manoeuvre: place 1 piece, remove 1 rival piece, move 1 piece: 1 [LIST]
- Plot 10 spies: look at all boxed progress tokens, take one: 1 [LIST]
- Plot 11 upheaval: discard 1 free card of the structure, then may do it again; move 1 piece: 1 [LIST]
- Plot 12 skim: gain coins equal to your pieces in the halls; rival loses coins equal to theirs: 1 [LIST]
- Plot 13 foreclose: take a rival brown or grey card into your city: 1 [LIST]
- Plot 14 forced swap: take a rival blue or green card, give one of yours of the same colour; move 1 piece: 1 [LIST]
- Plot 15 inside hand: move an edict under the edict of another hall; move 1 piece: 1 [LIST]
- Plot 16 wreck: a rival built wonder goes back to the box; its points and production are lost, coins and shields already received stay: 1 [LIST]
- Edicts: each time anyone builds a blue / green / yellow / red card, holder gets 1/2/3 coins by Age: 4 [LIST]
- Edicts: one cost symbol ignored for yellow / red / green cards: 3 [LIST]
- Edict: wonders 1 resource less: 1 [BOOK]
- Edict: coins by Age whenever anyone builds a wonder: 1 [BOOK]
- Edicts: bought brown / grey goods 1 coin cheaper, never below 1: 2 [LIST]
- Edict: +2 blue cards when counting hall actions: 1 [BOOK]
- Edict: 1 shield while held: 1 [BOOK]
- Edict: discarding pays 2 more: 1 [BOOK]
- Edict: you may use the rival links: 1 [BOOK]
- Edict: recruiting a plotter gives another turn: 1 [BOOK]

Rule changes:
- **Set-up** (adds): Assembly board under the war board; 16 plot cards shuffled; 12 pieces each [BOOK]
- **Age decks of 20** (replaces): 13 speakers and plotters shuffled; 5 added to Age I, 5 to II, 3 to III (25, 25, 23) [BOOK]
- **Structures of 20** (replaces): Age I rows 3,4,5,6,7; Age II 7,6,5,4,3; Age III 2,3,4,5,4,3,2; rows alternate, first face up [PHOTO]
- **Edicts** (adds): 6 of 16, one per hall, halls 1,3,5 face up, 2,4,6 face down until a piece enters; rest boxed unseen [LIST]
- **Loot tokens make the rival lose 2 or 5 coins** (replaces): No coin loss. First zone token: you place 1 piece. Second zone token: remove 1 rival piece, then may move 1 of yours [LIST]
- **Recruit** (adds): Cost in coins = number of speaker and plotter cards you already have; it can also be discarded or used for a wonder [BOOK]
- **Speaker** (adds): 1 / 2 / 3 actions with 0-1 / 2-3 / 4+ blue cards; each action: place a piece in a hall of the printed section, or move one to a neighbouring hall (the one just placed, or twice the same, allowed) [BOOK]
- **Plotter** (adds): Either place 1 piece in any hall, or draw 2 plots, keep 1 face down, put the other on top or bottom [BOOK]
- **No pieces left** (adds): placing is no longer possible [BOOK]
- **Card actions** (adds): Fourth use of a card: slide it face down under a plot to prepare it; free; any card [BOOK]
- **Start of turn** (adds): May reveal one prepared plot (one per turn) and then takes the normal turn [BOOK]
- **Hall control** (adds): More pieces than the rival: one goes to the control spot and you hold the edict; tie: nobody [BOOK]
- **War edict lost** (exception): lose the shield, pawn 1 back; taken over by the rival: 2 back [BOOK]
- **Victory** (adds): Holding all 6 halls wins at once [BOOK]
- **Score** (adds): Held halls score 1,2,3,3,2,1 points [LIST]
- **Ties** (exception): most blue-card points, then shared [BOOK]
- **12 wonders, 10 tokens** (adds): 14 wonders, 12 tokens in the pools [BOOK]
- **Plot House wonder** (adds): on choosing: draw 2 plots as a plotter does; on building: may trigger an unprepared plot, 6 coins, extra turn [BOOK]
- **Council Isle wonder** (adds): on choosing: place 1 piece; on building: place 1 and move 1; 3 points [BOOK]
- **Open Purse token** (adds): all speakers and plotters recruited free [BOOK]
- **Wide Net token** (adds): when a plotter draws plots, keep both [BOOK]
- **Edict moved by a plot** (exception): one hall has none (still scores), another has two [BOOK]
- **May the rebuild-from-discard effect take a speaker or plotter** (exception): not stated in the leaflet [BOOK; publisher FAQ page not read]
- **With The High Gods: turn order** (combination): trigger a plot (optional), then take a card OR activate a god [BOOK]
- **With The High Gods: Age III deck** (combination): 17 cards + 3 great shrines + 3 speakers/plotters = 23 [BOOK]
- **With The High Gods: family marks in Age I of the large structure** (combination): row 2: places 2 and 4; row 4: places 1, 3 and 6 [LIST]
- **With The High Gods: gift tokens in Age II of the large structure** (combination): row 2: places 1, 3 and 6 [LIST]
- **With The High Gods: war tokens and the Sapper god** (combination): the token applied by the Sapper gives its hall action to the activator [LIST]
- **With The High Gods: pools** (combination): 16 wonders, 15 progress tokens [LIST]

Numbers: Plot House C1 W1 S1 G1 P1; Council Isle G2 C1 W1 S1 [LIST]. Halls are a line 1-6; neighbours differ by 1; left section 1-2, middle 3-4, right 5-6.

## x7: One extra plot (small gift card, needs The Assembly) (2021)

Pieces:
- Plot card: repeat a plot already revealed, yours or the rival’s: 1 [FORUM; exact wording not public; searched publisher shop, fan database and retailer listings]

Rule changes:
- **16 plot cards** (adds): 17th card joins the plot deck [FORUM]

## Checked against a second source while building (22 Dec 2026)
- x3 and x6: the pictures in both published leaflets show the cards. All five great shrines, both x3 wonders and both x6 wonders agree with the list above; every god, plot and edict agrees with a second public rules engine.
- x1: the leaflet's drawing crosses out a covered card of the TOP row: the far row it is. x2: the leaflet's picture shows the cost: wood 1, clay 1, stone 1, glass 1, papyrus 1.
- x5: two public sources agree on the five leaders and the twelve decision cards. New: for a symbol pair the leader takes the first bonus token on the side of his arrow.
- Base box: first game split and all rules read again in the published book.

## Where the books are silent: what we chose
- x1 build cost: not public. Ours is that of Marble Barrow (clay 2, glass 2, papyrus 1), the nearest wonder.
- x3, treasury and Hoard Keeper: own coins are spent first, then the safe ones.
- x3, several empty places when Age II begins (only after an early Playhouse): the door takes the first one from the left.
- x6, rebuilding a thrown-away speaker or plotter: allowed, and it acts.
- x6, a step back of the war edict that reaches a war marker: the marker works for the player the pawn favours.
- x6, a science swap that brings both cities to six symbols: a draw.
- x6 with x2: the Torch opens what is still left out of the three cards.
- x5: sides are seen from the player's chair; of two free cards at the same spot the nearer first; a starting token pays its coins; his wonders count towards the seven; it is played with the base game (and x1, x2, x4), not with x3 or x6.
- x7: the Echo repeats any used plot except itself.
- x4: the new pictures take the place of the first ones.

## Checked by a second reader against the publisher's FAQ and errata (23 Dec 2026)
- Sweeper: the token on the card is yours (erratum; the first leaflet said it is thrown away). Repaired.
- Placing or moving a piece is never a must (FAQ). Placing had no way to stop; repaired.
- The mark on a great shrine is a chain sign, also for the link edict; a green swap pays the active player first; both at six is a draw; the eighth wonder stays out. All were right.
- **Open:** do the shields of an unmade or wrecked wonder stay? The first leaflet and an answer of the publisher in 2020 say yes, the later errata leave the word shields out of the list. Ours: they stay.
- **Open:** a step back of the pawn, when the war edict is lost, that meets a war marker or the rival's Siege Craft: no public answer. Ours: both work.
