# What is in, what is missing (made by scripts/coverage.py, do not edit by hand)

Things and rules: how many are in with the published number and function. A box is complete only when nothing is left in the other columns.

| Game | Box | Things in | Rules in | Part | Our own | Missing | Not public | State |
|---|---|---|---|---|---|---|---|---|
| thornbound | The base game | 17 of 29 | 19 of 37 | 5 | 0 | 25 | 0 | incomplete |
| thornbound | The first expansion: Strange Season | 0 of 15 | 0 of 31 | 0 | 0 | 46 | 0 | not started |
| thornbound | The second expansion | 0 of 1 | 0 of 1 | 0 | 0 | 0 | 2 | not started |
| thornbound | Promo cards | 0 of 1 | 0 of 0 | 0 | 0 | 0 | 1 | not started |

## thornbound

### The base game (2025, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Factions | 4 | 4 | in | BOOK |
| Basic faction cards (14 for each faction) | 56 | 56 | in | LIST |
| Advanced faction cards | 14 | 14 | part: one card of 14 has Votes and Lore swapped (published 2 Votes, 0 Lore) | LIST |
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
| Solo: opponent faction cards (12 basic, 8 advanced) | 20 | 0 | missing | LIST |
| Solo: bid tokens (2, 5, 6, 7, 8, 9, 10, 12) | 8 | 0 | missing | PHOTO |
| Solo: threat cards with a fog back | 24 | 0 | missing | LIST |
| Solo: sides of the 30 two-sided difficulty cards | 60 | 0 | missing | LIST |
| Solo: wish cards | 12 | 0 | missing | BOOK |
| Solo: plan cards | 12 | 0 | missing | BOOK |
| Solo: Herald | 1 | 0 | missing | BOOK |
| Solo: Supporters | 10 | 0 | missing | BOOK |
| Solo: board and site tile | 2 | 0 | missing | BOOK |
| Solo: ready-made opponents | 5 | 0 | missing | BOOK |
| Solo: trophies (8 kinds, 4 materials) | 32 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up for 2, 3 and 4 players, game length 4, 5 or 6 Rounds |  | in | logic-test.js 1-11 |
| Start of the Year: draw to Hand Size, Order Track by Influence, ties turn round |  | in | logic-test.js 12-20 |
| Attrition: reshuffle and Hand Size -1; if the hand is still not full it happens again, down to 3 |  | part: happens only once in a draw today |  |
| Bids: strict order, take, steal, take back, occupy, replace |  | in | logic-test.js 21-34 |
| Great Road: one card or two leave, refill, reshuffle |  | in | game/rules-test.js Great Road refill |
| Heralds, one face-down card for each Region, short hands place first |  | in | logic-test.js 35-39 |
| Spring, Day and Autumn Action Steps in turn order, every Action optional and once a Round |  | in | logic-test.js 40-41 |
| Clash Markers by the last player, Clash steps, Strength, ties and new Clashes |  | in | logic-test.js 42-63 |
| Commands: Ambush, Retreat, Flank, Deploy, Rally, Deadly |  | in | logic-test.js 62-73, 94-96 |
| Traits: Invulnerable, Resilient, Pathfinder |  | in | logic-test.js 64-65, 88 |
| Rewards: choose a Location, then the Herald Reward, then the Location Reward |  | part: today the Location Reward comes first |  |
| The six Location Rewards |  | in | logic-test.js 49-54 |
| Kingdom's Favour: claim, take, 3 uses, back after the third |  | in | logic-test.js 74-82 |
| Govern and Journey, buying Site cards, headquarters to the Supply |  | in | logic-test.js 83-93 |
| The three Councils, "most" means strictly most |  | in | logic-test.js 97-106 |
| Winter clean-up, tokens on Active cards |  | in | logic-test.js 107-114 |
| End: empty Site turns 2 Lore into 1 Influence, most Influence wins, Favour, Order Track |  | in | logic-test.js 115-123 |
| Printed, gained and blank information |  | in | game/rules-test.js Soot Saboteurs, Bramble Feast |
| Hidden, private and public information |  | in | game/hidden-test.js |
| Every Kingdom Card, Tactic, Favour and advanced card does what its text says |  | in | game/rules-test.js card tests |
| Taking a Kingdom Card with the raid Tactic is not stealing: no steal bonus, no steal ban |  | part: treated as a steal today |  |
| The Tactic that pays for Eliminating pays once for each Clash |  | part: pays for each killing card today |  |
| Advanced Set-up with one mulligan |  | in | logic-test.js 154-155 |
| Solo S1 Set-up of the opponent |  | missing |  |
| Solo S2 Start of the Year: threats |  | missing |  |
| Solo S3 Spring: bid tokens, wish card, steal or take, suit bonus |  | missing |  |
| Solo S3 Spring: Herald, tiers, plan card, fog, Supporters |  | missing |  |
| Solo S4 Summer: Clash order, Day texts, ties always played on |  | missing |  |
| Solo S4 Summer: its own six Location Rewards |  | missing |  |
| Solo S5 Autumn: texts, Govern with tokens, two Councils, Journey |  | missing |  |
| Solo S6 Winter: cellar effect, 3 Supporters back, decks |  | missing |  |
| Solo S6 End, length, advanced set-up |  | missing |  |
| Solo S7 Difficulty cards and the difficulty number |  | missing |  |
| Solo S7 Ready-made, random and self-made opponents |  | missing |  |
| Solo S7 Trophies and scores |  | missing |  |
| Solo S8 As a rival in a game of 2 or 3 players |  | missing |  |
| Solo S8 Together against it |  | missing |  |

### The first expansion: Strange Season (2025, one switch for each of its 7 parts, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Neutral crew cards of the flying ship | 4 | 0 | missing | LIST |
| Flying ship piece | 1 | 0 | missing | BOOK |
| Great creature cards | 4 | 0 | missing | LIST |
| Great creature pieces | 4 | 0 | missing | BOOK |
| Negotiation tile | 1 | 0 | missing | BOOK |
| Trade deal and alliance cards | 8 | 0 | missing | BOOK |
| Night Location tiles | 6 | 0 | missing | LIST |
| Location chips and bag | 7 | 0 | missing | BOOK |
| Walking city piece and card with 2 card spaces | 2 | 0 | missing | BOOK |
| Tower piece and tile with 3 floors | 2 | 0 | missing | LIST |
| Boon tokens | 20 | 0 | missing | LIST |
| Strange Kingdom Cards, coin suit | 5 | 0 | missing | LIST |
| Strange Kingdom Cards, book suit | 5 | 0 | missing | LIST |
| Strange Kingdom Cards, sword suit | 5 | 0 | missing | LIST |
| Metal Influence tokens (looks only) | 48 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Winning a Location gives its Location Reward | replaces: You may (ship, city) or must (tower) Visit a piece there instead; only one of them; the Herald Reward stays | missing |  |
| A Council claim ignores the Influence of the reward | exception: A Visit through the Council keeps all its gains | missing |  |
| Pieces stay where they are | adds: Ship (until claimed) and city move each Winter: one Region down, other side; from the lowest Region to the top | missing |  |
| Set-up | adds: Start Locations of ship, tower and city are drawn from a bag without putting back | missing |  |
| Cards belong to the faction on their back | adds: Allies: a card you gain from others is yours to the end of the game | missing |  |
| Bids are placed at the same time | exception: Players with Allies in hand say in turn order: bid with an Ally or pass; the others bid after that | missing |  |
| Cards go to Regions at the same time | exception: Allies first, in turn order, at most one for each Region; then the rest as usual | missing |  |
| Ship set-up | adds: One of the 4 crew cards leaves the game unseen | missing |  |
| Ship visit | adds: 1 Influence or 1 Lore, then look at the crew deck and take one card to hand as an Ally | missing |  |
| Ship visit with an empty crew deck | adds: You may ready one used Tactic and you claim the ship | missing |  |
| A Supporter gives 1 Strength and goes to the Lost Pile in Winter | exception: The claimed ship is a sixth Supporter with 3 Strength and always comes home in Winter | missing |  |
| One Herald for each player | adds: The creature is a second Herald with all rewards and risks; the two never share a Location | missing |  |
| Losing a Clash gives nothing | adds: Lose in the Region of your creature: its card goes to your hand before rewards | missing |  |
| Creature card: Strength 13, wins next to its piece pay 1 Influence and 1 Lore, back to the Supply each Winter |  | missing |  |
| Spring: after the bids the Heralds follow | adds: 3 or 4 players: a negotiation step between bids and placing | missing |  |
| Goods never change hands freely | replaces: Trade: Influence, Lore, Site cards, Kingdom Cards, Supporters, hand cards, Tactics, boons, the Favour (at 3), markers, unused deal cards | missing |  |
| Trade deals: 2 cards each, binding, fulfilled, cancelled together, broken | adds: A broken deal gives your deal card to the other player | missing |  |
| End of the game with deal cards: 0 = -6, 1 = -3, 2 = 0, 3 = +3, 4 or more = +6 Influence |  | missing |  |
| Everybody fights alone | exception: Alliance for one Round: hands may be shown, no Elimination, no choosing the ally, Strength is added, one of the two is named winner or nobody wins | missing |  |
| The six Locations have fixed places | replaces: Night map: drawn at random or agreed; Regions stay | missing |  |
| City visit | adds: Take all Influence on it, then a Great Road card: bold text at once, or into one of its 2 spaces with your marker (full: replace one) | missing |  |
| Two Kingdom Cards on your board, held by a card | exception: City cards are extra, need no card and can never be stolen | missing |  |
| Winter of the city | adds: 1 Influence on it, 1 more if nobody came, 1 on its Location, then it moves; whoever claims that Location takes what lies there | missing |  |
| Tower visit, a must | adds: Entrance: 1 boon. Labyrinth: look at 2, keep 1, give 1 away. Pinnacle: pay 1 Influence, take 3, discard 2. Stop after any floor. Refill | missing |  |
| Tower moves after each visit | adds: To a Location of your choice in another Region | missing |  |
| Face-down cards carry nothing | adds: Spring: any boons onto your own face-down cards, at most 2 each; revealed together, gone when the card leaves | missing |  |
| Kingdom Deck of 51 cards | replaces: With strange cards: 1-15 of them at random, base cards at random up to 30 in all | missing |  |
| Every strange Kingdom Card does what its text says |  | missing |  |
| Solo and the expansion | combination: Every part but the negotiation works against the solo opponent | missing |  |
| Several parts at once | combination: All combine freely; several pieces on one Location: a must-visit comes before a may-visit; boons can be traded | missing |  |
| Advanced Set-up with strange cards | combination: Build the Kingdom Deck first, then deal the 5 cards | missing |  |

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
