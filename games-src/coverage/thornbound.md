# thornbound: what is in, what is missing (made by scripts/coverage.py)

### The base game (2025, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Factions | 4 | 4 | in | BOOK |
| Basic faction cards (14 for each faction) | 56 | 56 | in | LIST |
| Advanced faction cards | 14 | 14 | in | LIST |
| Headquarters cards | 6 | 6 | in | LIST |
| Tactics (4 for each faction) | 16 | 16 | in | LIST |
| Favour actions | 4 | 4 | in | LIST |
| Kingdom Cards, coin suit | 17 | 17 | in | LIST |
| Kingdom Cards, book suit | 17 | 17 | in | LIST |
| Kingdom Cards, sword suit | 17 | 17 | in | LIST |
| Locations in 3 Regions | 6 | 6 | in | LIST |
| Councils | 3 | 3 | in | LIST |
| Influence tokens (32 of one, 16 of five; no limit in the rules) | 48 | 48 | in | BOOK |
| Lore tokens (no limit in the rules) | 20 | 20 | in | BOOK |
| Faction markers (no limit in the rules) | 40 | 40 | in | BOOK |
| Heralds | 4 | 4 | in | BOOK |
| Supporters | 20 | 20 | in | BOOK |
| Clash Markers | 3 | 3 | in | BOOK |
| Favour disc with 3 uses | 1 | 1 | in | BOOK |
| Solo: opponent faction cards (12 basic, 8 advanced) | 20 | 20 | in: compared card by card with the printed faces (content/solo-forge.json) | PHOTO |
| Solo: bid tokens (2, 5, 6, 7, 8, 9, 10, 12) | 8 | 8 | in | PHOTO |
| Solo: threat cards with a fog back | 24 | 24 | in: compared card by card with the printed faces (content/solo-forge.json) | PHOTO |
| Solo: sides of the 30 two-sided difficulty cards | 60 | 60 | in: compared card by card with the printed faces (content/solo-forge.json) | PHOTO |
| Solo: wish cards | 12 | 12 | in: regions, arrows, steal, Supporter split and backs checked against the printed faces | PHOTO |
| Solo: plan cards | 12 | 12 | in: regions, arrows, steal, Supporter split and backs checked against the printed faces | PHOTO |
| Solo: Herald | 1 | 1 | in | BOOK |
| Solo: Supporters | 10 | 10 | in | BOOK |
| Solo: board and site tile | 2 | 2 | in | BOOK |
| Solo: ready-made opponents | 5 | 5 | in | BOOK |
| Solo: trophies (8 kinds, 4 materials) | 32 | 32 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up for 2, 3 and 4 players, game length 4, 5 or 6 Rounds |  | in | logic-test.js 1-11 |
| Start of the Year: draw to Hand Size, Order Track by Influence, ties turn round |  | in | logic-test.js 12-20 |
| Attrition: reshuffle and Hand Size -1; if the hand is still not full it happens again, down to 3 |  | in | game/rules-test.js Attrition repeats inside one draw |
| Bids: strict order, take, steal, take back, occupy, replace |  | in | logic-test.js 21-34 |
| Great Road: one card or two leave, refill, reshuffle |  | in | game/rules-test.js Great Road refill |
| Heralds, one face-down card for each Region, short hands place first |  | in | logic-test.js 35-39 |
| Spring, Day and Autumn Action Steps in turn order, every Action optional and once a Round |  | in | logic-test.js 40-41 |
| Clash Markers by the last player, Clash steps, Strength, ties and new Clashes |  | in | logic-test.js 42-63 |
| Commands: Ambush, Retreat, Flank, Deploy, Rally, Deadly |  | in | logic-test.js 62-73, 94-96 |
| Traits: Invulnerable, Resilient, Pathfinder |  | in | logic-test.js 64-65, 88 |
| Rewards: choose a Location, then the Herald Reward, then the Location Reward |  | in | game/rules-test.js Herald Reward comes before the Location Reward |
| The six Location Rewards |  | in | logic-test.js 49-54 |
| Kingdom's Favour: claim, take, 3 uses, back after the third |  | in | logic-test.js 74-82 |
| Govern and Journey, buying Site cards, headquarters to the Supply |  | in | logic-test.js 83-93 |
| The three Councils, "most" means strictly most |  | in | logic-test.js 97-106 |
| Winter clean-up, tokens on Active cards |  | in | logic-test.js 107-114 |
| End: empty Site turns 2 Lore into 1 Influence, most Influence wins, Favour, Order Track |  | in | logic-test.js 115-123 |
| Printed, gained and blank information |  | in | game/rules-test.js Soot Saboteurs, Bramble Feast |
| Hidden, private and public information |  | in | game/hidden-test.js |
| Every Kingdom Card, Tactic, Favour and advanced card does what its text says |  | in | game/rules-test.js card tests |
| Taking a Kingdom Card with the raid Tactic is not stealing: no steal bonus, no steal ban |  | in | game/rules-test.js Reed Ambush is a move, not a steal |
| The Tactic that pays for Eliminating pays once for each Clash |  | in | game/rules-test.js Hot Iron pays once per Clash |
| Advanced Set-up with one mulligan, a switch in the set-up |  | in | logic-test.js 154-155, game/advanced-test.js |
| Solo S1 Set-up of the opponent |  | in | game/solo-test.js setup splits 20 distinct ids |
| Solo S2 Start of the Year: threats |  | in | game/solo-test.js year: with the Favour reveals one more Thorn |
| Solo S3 Spring: bid tokens, wish card, steal or take, suit bonus |  | in | game/solo-test.js bid: takes by suit order |
| Solo S3 Spring: Herald, tiers, plan card, fog, Supporters |  | in | game/solo-test.js spring: Supporters spread round |
| Solo S3 Spring: cards are placed in turn order |  | in | game/solo-test.js PLACE ORDER first, PLACE ORDER last |
| Solo S4 Summer: Clash order, Day texts, ties always played on |  | in | game/solo-test.js tie: draws a card face-down |
| Solo S4 Summer: its own six Location Rewards |  | in | game/solo-test.js loc 0 to loc 5 |
| Solo S2-S5 Every threat card does what its text says |  | in | game/solo-thorns-test.js, game/solo-test.js Thorn 1 to Thorn 24 |
| Solo S5 Autumn: texts, Govern with tokens, two Councils, Journey |  | in | game/solo-test.js autumn: Ram, Governing, Secrets, Oaths |
| Solo S6 Winter: cellar effect, 3 Supporters back, decks |  | in | game/solo-test.js winter, cleanup |
| Solo S6 End, length, advanced set-up |  | in | game/solo-options-test.js O advanced |
| Solo S7 Difficulty cards and the difficulty number |  | in | game/solo-grafts-test.js G1a to G30b |
| Solo S7 Ready-made, random and self-made opponents |  | in | game/solo-options-test.js O preset, O random |
| Solo S7 Trophies and scores |  | in | game/solo-options-test.js O trophy, O score |
| Solo S8 As a rival in a game of 2 or 3 players |  | in | game/solo-options-test.js O rival |
| Solo S8 Together against it |  | in | game/solo-options-test.js O coop |
| Solo: cards of the players that touch the opponent |  | in | game/solo-players-test.js |
| Solo S1.7 Several texts of the opponent at one moment: the player picks the order |  | ours: fixed order: added cards, Supporters, Eliminations, tokens, Influence and Lore | game/solo-thorns-test.js Thorns 5, 3, 14 open |
| Solo S8 with 2 or 3 players: a choice in the set-up screen |  | in | game/src/ui7.js joinRow; played to the end at 402x724 |

### The first expansion: Strange Season (2025, one switch for each of its 7 parts, on by default (the Long Table with 3 or 4 players and without the Bramble)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Neutral crew cards of the flying ship | 4 | 4 | in | LIST |
| Flying ship piece | 1 | 1 | in | BOOK |
| Great creature cards | 4 | 4 | in | LIST |
| Great creature pieces | 4 | 4 | in | BOOK |
| Negotiation tile | 1 | 1 | in | BOOK |
| Trade deal and alliance cards | 8 | 8 | in | BOOK |
| Night Location tiles | 6 | 6 | in | LIST |
| Location chips and bag | 7 | 7 | in | BOOK |
| Walking city piece and card with 2 card spaces | 2 | 2 | in | BOOK |
| Tower piece and tile with 3 floors | 2 | 2 | in | LIST |
| Boon tokens | 20 | 20 | in | LIST |
| Strange Kingdom Cards, coin suit | 5 | 5 | in | LIST |
| Strange Kingdom Cards, book suit | 5 | 5 | in | LIST |
| Strange Kingdom Cards, sword suit | 5 | 5 | in | LIST |
| Metal Influence tokens (looks only) | 48 | 0 | ours: looks only: our token pictures serve both | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Winning a Location gives its Location Reward | replaces: You may (ship, city) or must (tower) Visit a piece there instead; only one of them; the Herald Reward stays | in | game/x-market-test.js M1; game/x-light-test.js L2 |
| A Council claim ignores the Influence of the reward | exception: A Visit through the Council keeps all its gains | in | game/x-ferry-test.js F2 four markers |
| Pieces stay where they are | adds: Ship (until claimed) and city move each Winter: one Region down, other side; from the lowest Region to the top | in | game/x-ferry-test.js F4 travel; game/x-market-test.js M2 |
| Set-up | adds: Start Locations of ship, tower and city are drawn from a bag without putting back | in | game/x-all-test.js ALL ON |
| Cards belong to the faction on their back | adds: Allies: a card you gain from others is yours to the end of the game | in | game/x-ferry-test.js ALLY; game/x-table-test.js D1 hand cards |
| Bids are placed at the same time | exception: Players with Allies in hand say in turn order: bid with an Ally or pass; the others bid after that | in | game/x-ally-test.js ALLY BID |
| Cards go to Regions at the same time | exception: Allies first, in turn order, at most one for each Region; then the rest as usual | in | game/x-ally-test.js ALLY PLACE |
| Ship set-up | adds: One of the 4 crew cards leaves the game unseen | in | game/x-ferry-test.js F1 |
| Ship visit | adds: 1 Influence or 1 Lore, then look at the crew deck and take one card to hand as an Ally | in | game/x-ferry-test.js F2 |
| Ship visit with an empty crew deck | adds: You may ready one used Tactic and you claim the ship | in | game/x-ferry-test.js F3 |
| A Supporter gives 1 Strength and goes to the Lost Pile in Winter | exception: The claimed ship is a sixth Supporter with 3 Strength and always comes home in Winter | in | game/x-ferry-test.js F4 |
| One Herald for each player | adds: The creature is a second Herald with all rewards and risks; the two never share a Location | in | game/x-beasts-test.js B1, B5 |
| Losing a Clash gives nothing | adds: Lose in the Region of your creature: its card goes to your hand before rewards | in | game/x-beasts-test.js B2 |
| Creature card: Strength 13, wins next to its piece pay 1 Influence and 1 Lore, back to the Supply each Winter |  | in | game/x-beasts-test.js B3, B4 |
| Spring: after the bids the Heralds follow | adds: 3 or 4 players: a negotiation step between bids and placing | in | game/x-table-test.js D start, D1 |
| Goods never change hands freely | replaces: Trade: Influence, Lore, Site cards, Kingdom Cards, Supporters, hand cards, Tactics, boons, the Favour (at 3), markers, unused deal cards | in | game/x-table-test.js D1 |
| Trade deals: 2 cards each, binding, fulfilled, cancelled together, broken | adds: A broken deal gives your deal card to the other player | ours: the computer must judge a promise, so a promise says only: I do not claim this place this Round. Free words and calling a deal off together are missing | game/x-table-test.js D2 |
| End of the game with deal cards: 0 = -6, 1 = -3, 2 = 0, 3 = +3, 4 or more = +6 Influence |  | in | game/x-table-test.js D3 |
| Everybody fights alone | exception: Alliance for one Round: hands may be shown, no Elimination, no choosing the ally, Strength is added, one of the two is named winner or nobody wins | in | game/x-table-test.js D4 |
| The six Locations have fixed places | replaces: Night map: drawn at random or agreed; Regions stay | in | game/x-night-test.js N1 to N5 |
| City visit | adds: Take all Influence on it, then a Great Road card: bold text at once, or into one of its 2 spaces with your marker (full: replace one) | in | game/x-market-test.js M1 |
| Two Kingdom Cards on your board, held by a card | exception: City cards are extra, need no card and can never be stolen | in | game/x-market-test.js M1 held |
| Winter of the city | adds: 1 Influence on it, 1 more if nobody came, 1 on its Location, then it moves; whoever claims that Location takes what lies there | in | game/x-market-test.js M2, M3 |
| Tower visit, a must | adds: Entrance: 1 boon. Labyrinth: look at 2, keep 1, give 1 away. Pinnacle: pay 1 Influence, take 3, discard 2. Stop after any floor. Refill | in | game/x-light-test.js L2, L4 |
| Tower moves after each visit | adds: To a Location of your choice in another Region | in | game/x-light-test.js L2 door |
| Face-down cards carry nothing | adds: Spring: any boons onto your own face-down cards, at most 2 each; revealed together, gone when the card leaves | in | game/x-light-test.js L5, C1 to C20 |
| Kingdom Deck of 51 cards | replaces: With strange cards: 1-15 of them at random, base cards at random up to 30 in all | in | game/x-strange-test.js S deck |
| Every strange Kingdom Card does what its text says |  | in | game/x-strange-test.js S52 to S66 |
| Solo and the expansion | combination: Every part but the negotiation works against the solo opponent | ours: the book leaves it open: the solo opponent never visits a piece, it takes the normal reward | game/x-all-test.js ALL ON with the Bramble; game/x-night-test.js N6 |
| Several parts at once | combination: All combine freely; several pieces on one Location: a must-visit comes before a may-visit; boons can be traded | in | game/x-all-test.js PAIRS, ALL ON |
| Advanced Set-up with strange cards | combination: Build the Kingdom Deck first, then deal the 5 cards | in | game/x-all-test.js ALL ON with the advanced start |

### The second expansion (2027, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Two new factions, neutral cards, solo scenarios | ? | 0 | not public: announced for delivery in 2027; the publisher says the contents may still change; searched campaign page, updates, shops | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Rule book |  | not public: not printed yet |  |

### Promo cards (2025, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Promo cards with a function | ? | 0 | not public: the publisher's card library, campaign add-ons and shops list none; a metal coin and art prints are looks only | LIST |
