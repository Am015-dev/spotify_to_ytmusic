# Solo rules: a duel with the Bramble (own words, published function and numbers)

Source: the published solo rule book (publisher's download folder), the publisher's card library, designer answers in a public FAQ. Names are ours.
Data: `game/src/solo-data.js`. Engine: `game/src/solo.js` (procedures) and small hooks in `game/src/engine.js`. Tests: `game/solo-test.js`.

Words: **Bramble** = the solo opponent (`fac:'bramble'`, seat `G.sim.s`). **Will card** = its wishes this Round. **Root card** = where it spreads. **Briar** = a face-down card next to a Region.
**Thorn** = the text side of a Briar card, laid above its board. **Graft** = a two-sided card that makes it easier (A) or harder (B). **Bite** = the difficulty number. **Bid seed** = its bid token.
Tiers of its cards, seen on the back: Bloom (3) > Leaf (2) > Twig (1). Regions 0 North, 1 Crossroads, 2 South; location `2r` is left, `2r+1` is right.

## S1 Set-up
- S1.1 The player sets up as always. The Bramble: Herald and 3 Supporters on its board, its other 7 in the Lost Pile (10 in all).
- S1.2 Site: 3 random of its 8 advanced cards, face-down; the rest leaves the game. It has no HQ cards, no Tactics, no hand.
- S1.3 Deck: 12 basic cards shuffled until a Bloom lies on top (cards from the top go under the Deck). Later shuffles are blind.
- S1.4 8 bid seeds (2,5,6,7,8,9,10,12) shuffled; the top one, unseen, marks its place on the Order Track all game. 7 stay in the pile. An empty pile is rebuilt from the used seeds.
- S1.5 12 Will cards, 12 Root cards shuffled. Briar deck: 6 random of the 24 Thorns. The top one becomes the Main Thorn at once.
- S1.6 The Bramble starts first on the Order Track. After that the usual order by Influence.
- S1.7 It plays every card effect it has, always, as often as it comes up. If several wait at the same moment the player picks the order.
- S1.8 No hand: "choose from hand" or "target the hand" means the top card of its Deck; a card it gains or takes back goes on top of its Deck.
- S1.9 Empty Deck: shuffle the Discard into a new Deck. No hand size, no Attrition.

## S2 Start of the Year (not in Round 1)
- S2.1 The top Briar card becomes the Main Thorn. With the Kingdom's Favour it reveals one more, a Side Thorn. All revealed Thorns work; only the Main Thorn says how many Briars are placed.

## S3 Spring
- S3.1 Bid: the top seed, face-down, after the player bid. Seed number = Strength for the bid, for stealing and for occupying. Highest first, ties by the Order Track.
- S3.2 When its bid resolves: reveal a Will card. It lists three wishes in order (a Region with its suit: North-secrets, Crossroads-oaths, South-relics), an arrow (left or right), and on half the cards a steal order.
- S3.3 Steal: needs the steal order, a player's occupied Kingdom Card, and more Strength than its occupier. It takes the first suit on the Will card it can; two of a suit: the arrow says left or right.
- S3.4 No steal: it takes a card from the Great Road, same suit order, same arrow. Empty road: nothing, the seed is used up.
- S3.5 Its Kingdom Cards are blank except their suit. Slot: the empty one; if both are empty or both full the arrow decides. A replaced card and its seed are discarded.
- S3.6 Then each Kingdom Card it holds pays: relics 1 Influence; secrets 1 Influence onto the Council of its top wish and 1 Lore; oaths 1 Supporter from the Lost Pile to its board.
- S3.7 A player may steal from it with more Strength than the seed. The seed is used up.
- S3.8 Herald: top wish Region, side by the arrow.
- S3.9 Three cards from its Deck, sorted by Tier (same Tier: drawn first goes first), one to each Region in the order of the Will card.
- S3.10 Spring Action Step in turn order: reveal a Root card (three Regions in order; one Supporter sign on the first Region, or one on each). Its back names a Region; on 3 of 12 cards that is a lie.
- S3.11 Briars: as many as the Main Thorn says (1-3), one per Region in the order of the Root card. Never two at a Region; the second goes under the Briar deck. Briars are not Active and cannot be targeted.
- S3.12 Supporters: one sign = all to that Region; three signs = one each in order, round and round until none is left.

## S4 Summer
- S4.1 Last on the Order Track it places the Clash Markers in the order of the Root card.
- S4.2 Day: its Active cards here and Thorns with a Day text, if a Briar lies here. Cards it adds are turned up after everybody's Day actions and may act themselves.
- S4.3 A tied Clash: it always plays the top card of its Deck. Briar effects stay for every Clash in the Region.
- S4.4 It wins: Location on the arrow's side. Herald Reward first (1 Influence, 1 stolen from each rival Herald there, then Influence equal to its tokens at the relics Council, then 1 token leaves), then its own Location Reward.
- S4.5 Its Location Rewards: Bell Tower 1 + the Council with the most player Votes (tie or none: suit order of the Will card) loses all player cards and markers and gets 2 of its tokens.
  Standing Stones 1 + 2 Lore. Market Cross 1 + the Favour (already has it: 1 more). Broken Shield 2. Wishing Well 1 + the player discards two cards from Deck top and/or hand; cannot: Attrition.
  Ash Heap 1 + discard its top three cards, shuffle the Discard, all Blooms from it go on top of the Deck.
- S4.6 Its Eliminated cards follow the usual rules (Lost Pile, Resilient: its Discard).

## S5 Autumn, in this order
- S5.1 Its Autumn texts (cards, Thorns, Grafts). S5.2 Govern: 1 Influence token onto the Council of its top wish. A token there is 1 Vote for it.
- S5.3 Secrets Council, only now and only once: markers = tokens there, on the Location that has its markers, else at its Herald. After the fourth marker the rest goes to its Herald's Location. A Location with 4: remove 4, take its Location Reward WITH Influence, no Herald Reward.
- S5.4 Oaths Council: Supporters from the Lost Pile to its board = tokens there (the book gives it no extra one for the most Votes); none left there: from the Map.
- S5.5 Journey: 1 Lore. At any time with 3 Lore: pay 3, the top Site card goes face-down on top of its Deck.
- S5.6 What clears or takes rivals' cards at a Council takes its tokens; "a card" = one token.

## S6 Winter and end
- S6.1 Site empty: every 2 Lore become 1 Influence (each Winter). S6.2 Herald home; 3 Supporters from the Map to its board, the rest to the Lost Pile. Active cards as usual.
- S6.3 Thorns and Briars are shuffled and go under the Briar deck; Will and Root card under theirs.
- S6.4 It never turns the Favour disc. S6.5 Most Influence wins; tie: the Favour, then the higher place on the Order Track.
- S6.6 Length 4, 5 or 6 Rounds. S6.7 Advanced Set-up: the player as always; the Bramble gets the bottom card of the Kingdom Deck in its left slot, occupied by the top seed.

## S7 Grafts, Bite, trophies
- S7.1 Any number of Grafts, one side each. Bite = red minus blue. S7.2 Five ready-made Brambles with fixed Grafts, Thorns and advanced cards. S7.3 A random one, or your own.
- S7.4 More than 6 Thorns: +1 Bite each, at most +4; fewer: -1 each. More than 3 advanced cards: +1 each, at most +2; fewer: -2 each (or Graft 29).
- S7.5 Trophy when you win: kind by Bite (15+, 10-14, 6-9, 1-5, 0, -1 to -5, -6 to -9, -10 or less), material by the lead (1-9 wood, 10+ bronze, 15+ silver, 20+ gold).
- S7.6 Score when Bite is 1 or more: lead x Bite. 25 good, 50 very good, 100 excellent, 150 amazing, 200 exemplary, 300 a feat.

## S8 More players (2 or 3 players and the Bramble)
- S8.1 Rivals: it is one more player. What hits "the player" hits all; if it can hit only one, the player highest on the Order Track. Choices for it: the player lowest on the Order Track.
- S8.2 Together: every player must end with more Influence than the Bramble, or all lose. Players stay opponents for card effects.

## Not public
The faces of 12 Will and 12 Root cards are only partly pictured. Known: 12 each, suit and Region always paired, steal order on half, both arrows occur, a lie on 3 Root backs, 4 Will and 4 Root faces.
Our decks are the only even spread that fits all of that: every order of the three Regions twice, once with each arrow (Will) or each Supporter pattern (Root).
