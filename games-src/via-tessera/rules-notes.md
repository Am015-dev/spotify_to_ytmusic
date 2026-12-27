# Via Tessera: rules notes

Via Tessera follows the original Roman-era economic card game: every card, cost, patron value, count and rule below was compared with the
original edition's rulebook, setup sheet and card overview (audit table below; what is uncertain is listed at the end). Only names, wording and art are ours. Sources were read by a research pass (official rules,
official setup sheet, official card overview, two independent map datasets); research data with the real names stays outside the repo.
Component counts and their mapping to our names: `COMPONENTS.md`. Each rule has a check in `rules-test.js` (see `RULES-CHECKLIST.md`).

## Names (ours -> role)
- Cards: Builder (moves colonists, then builds), Governor (region production or taxes), Trader (coins + trade), Patron (buy 2 cards),
  Censor (buy 1 card, printed cost only), Envoy (copy the rival's top card), Settler (new colonists or coins), Herald (take cards back),
  makers Potter / Reaper / Tinker / Presser / Dyer (brick / grain / tool / wine / cloth houses produce).
- Patrons (the gods that score): Hearth (wealth), Eagle (houses outside brick cities), Sickle (regions), Wing (kinds of goods),
  Shield (colonists on the map), Owl (maker cards).
- Laurel = the 7-point game-end card. Grand Governor = the tile that doubles a Governor's bonus good and breaks ties.
- Colonists: land colonist = cart, sea colonist = ship. Capital = Caput. Goods: brick, grain (food), tools, wine, cloth.

## Audit table (22 Dec 2026)
| rule or count | published | ours before | ours now | source kind |
|---|---|---|---|---|
| starting hand | Herald, Builder, 2 Governors, Trader, Envoy, Patron | 1 Governor + a free Settler | as published | publisher's overview sheet of all cards |
| decks I and II | 8 + 7 cards, kinds and costs | the same | the same, now verified | same sheet |
| tax coins | 1 for cloth, 2 for every other good | wine 1 | corrected: wine 2 | rule book of the salt box, in words |
| city tokens A, B, C, D | 30 tokens | D was our guess | the guess was right | photo of a laid-out game on the large map |
| players | 2 to 5 | 2 | 2 to 5, computer or one device | rulebook, setup sheet |
| market cards | 30: decks of 8 / 7 / 6 / 5 / 4; 15, 21, 26, 30 in play | 15 | 30, every kind, cost and patron | publisher's overview sheet; patron totals agree with the table printed on the board |
| Envoys in decks III, IV, V | 1 grain + Sickle; 1 tool + Wing; 1 grain + Shield | missing | as published (deck IV costs a tool: the printed food is a known misprint) | same sheet with its correction |
| small map | 11 regions, 25 cities, letters A7 B8 C10, for 2 to 4 | missing, large map for 2 | the normal table for 2, a choice for 3 and 4 | setup sheet, rulebook picture, review photos |
| small map lines | the printed board | 22 sea lanes | 40 roads, 23 sea lanes: Akeila-Ravella by sea was missing | publisher's flat picture of the board and an independent list of lines: no difference left |
| large map | 3 to 5 players, 44 roads, 35 sea lanes | the same | the same | publisher's board picture and two independent lists of lines: no difference |
| start coins | 5, 6, 7, 8, 9 in turn order | 5, 6 | 5 to 9 | setup sheet |
| tie | holder of the tile, else the tied player it reaches next | other player | as published, for any number | rulebook |
| early scoring at the first Herald | optional, first games only | missing | a switch, off by default | rulebook |
| start without goods, more coins | optional: 25, 26, 27, 28, 29 coins | missing | a switch, off by default | booklet |

## Setup
- Map: small for 2 players (3 and 4 may choose it), large for 3 to 5.
- Market: the decks up to the number of players (15 / 21 / 26 / 30 cards). Each deck shuffled, I on top. 7 face up in the display.
- 30 city tokens by letter (A 7, B 8, C 10, D 5; the small map has no D), one random token of its letter per city. Caput has none.
- Each region gets a bonus marker of its most valuable good (cloth 7 > wine 6 > tools 5 > grain 4 > brick 3), good side up.
- Each player: 7 starting cards (Herald, Builder, two Governors, Trader, Envoy, Patron), 15 houses, 1 cart + 1 ship in Caput, 2 carts + 2 ships in the storehouse, goods 2 grain + 1 brick + 1 tool
  + 1 wine + 1 cloth (10 of 12 spaces used). Start player 5 coins, the next 6, 7, 8, 9. The Grand Governor starts with the last player.

## A turn
Play one card from your hand and do its action. Played cards stay in your face-up pile (the top one is public) until a Herald.
- **Builder**: steps = your colonists on the map (in Caput or on lines). Split them freely. Carts use roads, ships use sea lanes. First step:
  out of a city onto a line; each further step goes through a city onto the next line. One colonist per line at the end of movement; you
  may pass occupied lines (they still cost a step). Then build in any cities at either end of a line where you have a colonist: goods
  1 grain (brick city) or 1 brick + 1 of the city's good; coins brick 1, grain 2, tools 3, wine 4, cloth 5, times the number of houses in
  the city after this one. One house per player per city, never in Caput, any number per turn.
- **Governor**: either pick a region whose marker shows its good (no house needed): every house there (both players) makes 1 of its
  city's good for its owner, you also take 1 bonus good (2 if you hold the Grand Governor, which then passes to the player on your right),
  and the marker flips to coins. Or collect the coins shown on all flipped markers and flip them all back (the tile does nothing here).
- **Trader**: take 3 coins (5 on a bought Trader), then trade with the bank in at most 2 kinds of goods, any amount, buy and sell at the roof
  prices brick 3, grain 4, tools 5, wine 6, cloth 7. Storehouse room limits buying.
- **Patron**: buy up to 2 market cards. Price = goods on the card + the slot's extra: slot 1 none, slots 2-3 one good of your choice, slots
  4-5 one cloth, slot 6 one good of your choice + one cloth, slot 7 two cloth. Cards go to your hand. Gaps close and the display refills to 7
  after your turn, while the deck lasts.
- **Censor**: buy exactly 1 card paying only its printed goods.
- **Envoy**: do the action of the top card of any other player's pile as if you played it. Not possible if that pile is empty (after a
  Herald) or shows an Envoy.
- **Settler**: either place new colonists (1 grain + 1 tool each) in Caput or in any city with your house, as many as you can pay for and
  have (6 total), or take 5 coins + 1 per colonist of yours on the map.
- **Herald**: take your whole pile back into your hand (Herald included); 1 coin per card over 3. Then you may buy 1 new colonist (1 grain +
  1 tool), placed in Caput.
- **Makers**: each of your houses in cities of that good makes 1 of it (only you, no bonus marker).

## Storehouse
12 spaces, each holds one good or one waiting colonist. Goods are never thrown away to make room. When more goods arrive than fit, the
owner picks which incoming goods to take until the storehouse is full; the rest stay in the bank.

## End and scoring
- The game ends when a player buys the last card of the display (deck empty), or builds their 15th house. That player takes the Laurel
  (7 points). Every other player has one last turn, then the game ends.
- Each patron's value is worked out once and multiplied by the number of your cards (hand + pile) that show it:
  Hearth floor((coins + goods at roof prices) / 10); Eagle 1 per house in a non-brick city (max 15); Sickle 1 per region with your house;
  Wing 2 per kind of good your houses make; Shield 2 per colonist on the map; Owl: each maker card scores per your house in its good's
  cities: brick 3, grain 3, tools 3, wine 4, cloth 5.
- Tie: the player holding the Grand Governor wins, else the tied player it would reach next (it goes round to the right).

## Deviations and unknowns
None in the base box since 22 Dec 2026 (late): both boards, all 30 city tokens, the coin sides and all 65 cards were compared with the publisher's own sheets.
- **Early scoring, two readings of the book**: with a tie for first, the next score still counts as second (1 coin). The points are counted after the cards and their coins are taken.
- **Goods supply**: unlimited, as in the rules. Coins unlimited.

## Simplified on purpose
Nothing in the rules. Phone fit is solved with zoom, pan, a camera that frames your legal targets, bottom sheets for the market and the trade,
and a horizontally scrolling hand.

## Simulation (22 Dec 2026, computer against computer)
632 games without random play: none stuck, no broken rule. Rounds / average points: 2 players small map 30 / 118; 3 players 27 / 101; 4 players
25 / 92; 5 players 23 / 83. 9 of 10 games end with the last market card, the others with the 15th house. Every kind in decks III to V was played.
- Random play against Normal: 0 of 63. Easy against Normal: 14 of 54.
- Plans (two Normal players, each leaning on its own sources): regions and houses v makers 25-19, regions v ships 19-15, makers v ships 20-35;
  average points at most 4 apart.
- With 2 players the start player wins somewhat more often (85 of 139 Normal v Normal; 199 of 354 Hard v Normal). It is the published rule, so nothing was changed; who starts is drawn by lot in every game.
- Hard plays its two best cards on in its head for two more turns (22 Dec, evening): it beats Normal 261 of 354. Before it was no stronger (21 of 43).

## Boxes built (each a switch, all off by default)
Tests: `rules-test-x.js` (one per rule and per tile, then computer games). Whole games by real taps: `tools/tap-game.js`. Computer games on all cores: `tools/gauntlet.js`.
- **Salt** (2015): sixth good, wildcard. Two readings of the book: salt may become cloth and then be sold, and it counts 7 coins for Hearth at the end (it can be turned into cloth at any time). A region marker is never salt (there is no such marker).
  The salt city takes the place of one fixed token of its letter: grain (A), tools (B), wine (C), brick (D); read from the pieces in two table-top mods. Without salt an extra city of a salt map gets that token.
- **Forum tiles** (2015, 27 tiles: 13 blue, 14 green) and **eight more** (2016: 6 blue, 2 green). Data and texts: `src/tiles.js`. Set-up: 4 open, 1 blue tile each. Many tiles may be used in a turn, also after the card ("End turn" waits only
  if there is one to use), never between two houses. Good Neighbour: a rival's piece counts as beside mine when our two lines share a town.
- **Tile auction**: points bid are taken off at once and shown in the final table.
- **Strait** and **Western Coast** maps (`src/maps-x.js`, network checked line by line on the publisher's flat board pictures). Without salt the salt cities make tools (A), wine (B), cloth (C), brick (D).
- Simulation, 22 Dec: random play against Normal with salt, both tile boxes and the Strait map: 0 of 40. Rounds / points for two players: salt 30 / 119, forum 28 / 116 (plain 30 / 118). With all switches off five test games are move for move the same as before.
- **Partners** (2018): solo cards (`venus`) and team play (`team`, 4 or 6 seats) are two switches; data in `src/cards-x.js`. The list of the 30 team market cards is not public; the printed totals leave one reading (42 sale cards = 30 + 4 + 8,
  60 starting cards = 6 x (8 + 7 - 5)): Censors become Wardens, the two-in-one cards are worth 1, not 2. Readings of the book: an Envoy that copies a Scholar repeats the card played before the Envoy; a Courier may answer a Courier.
  The reverse of the card display (wine) is the switch "Wine display".
- **Archipelago, Two Seas** (one cart crossing, a double sea lane), **Two Seas east side** (22 cities, for 2 and 3) and **Copper Island** maps.
- Team turns wait in `G.tt.q` (who does what next), `G.act` is the seat that acts now, `G.cur` stays with the seat whose turn it is.

### Maps of the boxes: how we read them
Networks, letters and regions were read line by line from the publisher's flat board pictures and checked by drawing our lists over them. Our readings where the book leaves room:
- **Great River:** a ship may pass a special square on its way; it goes onto it only when its lane touches the square as the Builder ends. The waiting ship of Twin Coasts counts as a step (the book's own example says so).
- **River Forts:** the 24 markers are 3 brick, 6 grain, 6 tools, 5 wine, 4 cloth.
- **Fish market:** the fish you take are stored before the goods of the region. What finds no space is lost.
- Player numbers: no box limits a single map, so all boxes' maps are open for 2 to 5 (Misty Isle 2 to 4: 23 cities).

- **Volcano:** guessed, not in the book: of the 9 neutral tiles 3 pay 5 coins, 3 pay 4 coins, 3 pay coins and a brick; an ash marker still pays 3 coins on its coin side.
- **Open Sea** (`src/opensea.js`): 10 seas, 12 borders, 12 prize spaces and the board's own extra costs were read from the publisher's board picture. The small side exists only as a small picture: its 23 cities and regions are read,
  the letters of the regions are **our reading** (they add up to 8 B, 10 C, 5 D). Ships move before carts take prizes; the prize with 3 extra steps comes before all others. A region whose only city makes salt has a brick marker (not in the book).
  Nemo does not play here: no book says how. The extra costs of this board may be the ones on the reverse of the card display in the Partners box; the side read since (wine) differs from ours in slots 1, 6 and 7, open.

### Nemo, the lone rival (src/lone.js)
Read from both rule books: his cards with their patrons, every answer, the levels, the order he builds in, the variants. Market deck I of the solo game is card for card our deck I.
**Dice and team cards** are set by the printed pieces (content/x8.json): Trader die grain, grain, brick, brick, wine, tools; deck II of every market against him has the Regent with the double bonus; team deck I has the Regent-or-Builder card; the first partner's Builder has 2 patrons and his Regent is the plain one. Crew, card and Patron dice as checked there.
If several lines are equally short, the player may choose the piece he moves; here the first one moves. "He follows the river upstream" on Great River is not built: he prefers his first town by the eastern sea and sets a ship there.
Computer players at Standard level win about 1 of 4 solo games, at Veteran and Expert hardly any.

