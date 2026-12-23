# Hollowbough: expansion rules (read before coding)

Our own names; x1.. in order of year. Functions are described in our words. "Not public" = a value we could not find in the publisher rule sheets (public copies), a fan data project or web search: take it from a photo of the owner's box, never guess.
Sources: BOOK = publisher rule book or rule sheet; LIST = open-source game data or component listing. This list was only used to count. What we built instead are our own boxes (rules in `game/src/<box>.js`, words and numbers in `game/src/data-<box>.js`, tests `<box>-test.js`): x1 Three Odd Lodgers, x2 The Travelling Players, x3 Master Plans, x4 High Water, x6 The Harvest Fair, x7 The Bell Ridge, x9 The Acorn Line, x10 The Quiet Fog; and, joining the piles of these: x5 Further Upstream (needs High Water), x8 Ridge Companions (needs The Bell Ridge), x12 Six Stray Cards. x11 is only nicer pieces: nothing to build.

## x1: Old schemer cards (2018)

### Rule changes

- **adds** | base: Deck of 128 -> the 3 cards may be shuffled in
- **exception** | base: A card is always played into your own city -> schemer card 3 moves into the robbed opponent city after its theft
- **exception** | base: A rival city card stays put -> one card can be taken from a rival city
- **combination** | base: Solo with the spider queen (x10) -> Card 3 used by her takes your highest-value green card even with a full city, goes to your city, you discard 2; if you play card 3 into her city it takes one green card, she discards 2 (1 pt token per card discarded) and it never fires again; card 1: she first discards down to 8 at random, renowned cards go back to her; card 2 counts in her score

### Pieces and cards

- Cards in the pack: 3
- X1 card 1: free by an occupied token on any building of yours; on play trade your whole hand with one opponent (allowed with an empty hand)
- X1 card 2: free by an occupied token on a purple building; at end 1 pt per event achieved by one chosen opponent (they keep theirs)
- X1 card 3: free by an occupied token on a green building; steal a green card from a rival city and activate it, put this card in their city where it makes them discard 2 cards; stolen cellar keeps goods; a stolen paired spouse card does not share; never a renowned card
- Cost and points of the three cards: count not public

## x2: Fairground news cards (2019)

### Rule changes

- **adds** | base: Deck of 128 -> 15 cards are shuffled in (advised for experienced players)
- **exception** | base: One city space per card -> all champion cards share one space
- **combination** | base: Solo with the spider queen (x10) -> she ignores their text

### Pieces and cards

- Cards in the set: 15
- Distinct cards: 6
- Copies, cost, colour and points of each: count not public
- X2 card 1: green: draw 1 per green card in your city, or gain 1 good per pair of green cards (not counting itself): count not public
- X2 card 2: each event you achieve puts 1 point token on it; with 3 or more at game end gain 3 more: count not public
- X2 card 3: on play choose a printed option; the second: pay 1 twig per card revealed, as often as you like; revealed base points 6 or more gives 6 point tokens; discard them: count not public
- X2 card 4: all champions in your city share one space; each is worth 2 extra per other champion (three total 18): count not public
- X2 card 5: worker spot: name a non-green colour, draw 4, any match gives 3 point tokens; keep the cards: count not public
- X2 card 6: green: may give 2 cards to an opponent for 3 point tokens: count not public

## x3: Renowned cards, first set (2019)

### Rule changes

- **adds** | base: No such cards -> setup: split into buildings and critters, deal each player 1 of each face down; rest to the box unseen; they are not in your hand and ignore the hand limit
- **adds** | base: Pay the printed cost to play -> or discard the named card from your city and play it free; from then on no more copies of the named card for you
- **exception** | base: A card leaves its worker/occupied token -> when upgrading, the token or worker moves onto the renowned card (worker blocks, no activation)
- **exception** | base: Card identity -> counts as the named card for events and free plays; the great tree cannot give a free renowned critter
- **adds** | base: City holds 15 -> each renowned card opens one extra space but still uses a space
- **exception** | base: Cards can be discarded or removed -> renowned cards can never leave your city
- **replaces** | base: Solo rival plays 1 card after yours -> when you play a renowned card give him 3 point tokens and he plays 2 cards

### Pieces and cards

- Renowned cards (5 critters, 5 buildings): 10
- X3 card 1: on play: play 1 card from hand or Meadow worth up to 3 pts free
- X3 card 2: draw 2 after you play a critter; 1 good after you play a building
- X3 card 3: worker spot: achieve an event without its requirements; no second worker on the event
- X3 card 4: green: discard any hand cards, then draw to your hand limit
- X3 card 5: end: 2 pts per basic event and 3 per special event you achieved
- X3 card 6: a building may be played over it for 3 less; it then also counts that building's printed points; the card on top can never be discarded
- X3 card 7: green: gain 2 goods of any kind
- X3 card 8: end: 2 pts per unique critter in your city
- X3 card 9: played under one of your buildings: gain that building's cost and draw 2; the building on top can never be discarded
- X3 card 10: worker spot open to all: play a card for 4 fewer goods; visitor gives you 2 point tokens
- Cost, points and named home card of each: count not public

## x4: The river box (2019)

### Rule changes

- **adds** | base: Setup -> river board beside the board; pearl supply on the free spot
- **removes** | base: 4 basic events on the board -> covered by 4 great works: basic events are not used
- **adds** | base: No river -> set aside 2 random citizens and 2 places, shuffle the 4, one face down per river spot with 1 pearl on each; rest to the box
- **adds** | base: Deck -> 20 new cards shuffled in before dealing
- **adds** | base: No keepsakes -> each player gets 2 keepsake cards, private, not counted for the hand limit
- **exception** | base: 4 special events at random -> at least 1 of them from this box
- **adds** | base: Each player has workers only -> plus a frog ambassador: river spots only, never a worker; returns at Prepare for Season
- **adds** | base: Visit a place -> river card needs your city to meet the spot requirement (e.g. 3 green cards); one frog per card; hidden cards may be visited
- **adds** | base: (no base rule) -> first visit: take the pearl on the card, flip it, and use the card at once if you can
- **adds** | base: (no base rule) -> free river spot: shared; pay 2 any goods and discard 2 cards for 1 pearl
- **adds** | base: A turn is worker, card or Prepare -> new action: play one keepsake for 1 pearl; no city space; at most one per turn; both may be played; none drawn later
- **adds** | base: A turn is worker, card or Prepare -> new action: place a worker on a great work: pay goods, pearls and cards; no card ability may help; worker returns next Prepare; a player may build several; each work only once
- **adds** | base: Scoring -> add great work points, keepsake end values and 2 pts per unused pearl
- **adds** | base: Solo setup -> roll the die for the rival frog: 1-2 top river spot, 3-4 second, 5-6 third, 7-8 fourth; he takes that pearl plus 1 more; the card is revealed and blocked
- **adds** | base: Solo rival -> you play a keepsake: he gets 5 point tokens
- **adds** | base: Solo rival Prepare -> frog moves down one (wraps): unrevealed gives him 2 pearls, revealed 1
- **adds** | base: Solo end -> after you pass he builds great works paying pearls only, highest value first; leftover pearls 2 pts
- **adds** | base: Solo optional -> purple cards 5 pts to him; he scores 2 per empty space in your city; he takes the leftmost special event at each Prepare
- **combination** | base: Other boxes -> book advises no other expansion material with this box

### Pieces and cards

- Frog ambassadors (9 colours): 9
- New worker sets: 4
- River board
- Board overlays for great works: 2
- Pearls: 25
- Point tokens (24 of 3, 32 of 1): 56
- River destination cards (6 citizens, 6 places; 4 in play): 12
- Free river spot
- Keepsake cards: 12
- Great work models: 4
- New deck cards: 20
- New special events: 6
- New forest places: 4
- X4 keepsake 1: pay 1 pearl; now: 3 berries and draw 1 per critter in your city; end: 1 pt per 2 critters
- X4 keepsake 2: pay 1 pearl; now: reactivate 2 different travelers (a ruin replays as new; the jester may move; the messenger may move); end: 1 pt per traveler
- X4 keepsake 3: pay 1 pearl; now: gain goods equal to the cost of one governance card of yours; end: 1 pt per governance card
- X4 keepsake 4: pay 1 pearl; now: use any forest place even if occupied, plus 1 good; end: 1 pt per destination card
- X4 keepsake 5: pay 1 pearl; now: 2 goods and draw 1 per building in your city; end: 1 pt per 2 buildings
- X4 keepsake 6: pay 1 pearl; now: play 1 card worth up to 3 pts free; end: 1 pt per 3 point tokens (tokens on cards count)
- X4 keepsake 7: pay 1 pearl; now: copy the effect of a keepsake an opponent already played; not in solo; end: 1 pt per card colour in your city, max 5
- X4 keepsake 8: pay 1 pearl; now: discard up to 4 cards, 1 good each; end: 1 pt per card left in hand, max 5
- X4 keepsake 9: pay 1 pearl; now: 3 goods, 2 cards, 1 point token; end: 3 pts
- X4 keepsake 10: pay 1 pearl; now: 1 good, 1 card, 1 pearl (pay the pearl first); end: 3 pts per great work you built
- X4 keepsake 11: pay 1 pearl; now: activate up to 3 of your green cards; end: 1 pt per 2 green cards
- X4 keepsake 12: pay 1 pearl; now: 1 good per purple card in your city; end: 1 pt per purple card
- X4 river card 1: reveal and discard 3 green cards: 1 point token + 1 pearl
- X4 river card 2: 3 cards of different colours: 1 token + 1 pearl
- X4 river card 3: 2 governance cards: 1 token + 1 pearl
- X4 river card 4: 2 travelers: 1 token + 1 pearl
- X4 river card 5: 2 destination cards: 1 token + 1 pearl
- X4 river card 6: 1 purple card: 1 token + 1 pearl
- X4 river card 7: pay 1 point token + 1 resin: draw 3, 1 pearl
- X4 river card 8: 1 token + 1 twig: draw 2, 1 pearl
- X4 river card 9: 1 token + 1 any good: draw 2 from the Meadow, 1 pearl
- X4 river card 10: 1 token + 1 any good: draw 3, 1 pearl
- X4 river card 11: 1 token + 1 pebble: draw 4, 1 pearl
- X4 river card 12: 1 token + 1 berry: draw 3, 1 pearl
- X4 great work 1: cost 1 twig 1 resin 1 pebble 2 pearls, discard 2 cards; 10 pts
- X4 great work 2: cost 2 twig 2 resin 2 pebble 2 pearls, discard 2; 15 pts
- X4 great work 3: cost 2 twig 2 resin 2 pebble 3 pearls, discard 3; 20 pts
- X4 great work 4: cost 3 twig 3 resin 3 pebble 3 pearls, discard 3; 25 pts
- X4 card 1: blue building, 2 twig 1 pebble, 1 pt, unique; hand limit +1 per pearl you hold; each pearl gained draws 2: 2
- X4 card 2: green building, 3 twig 1 resin 1 pebble, 3 pts, unique; on play and production: with 2+ pearls gain 2 any goods: 2
- X4 card 3: tan critter, 2 berry, 0 pts, common; played under one of your buildings: 1 point token and 1 card; takes that building colour for river visits, otherwise a tan traveler; moves to another building if it leaves: 3
- X4 card 4: purple critter, 4 berry, 2 pts, unique; end: 1 pt per card of this box in your city, itself included: 2
- X4 card 5: tan critter, 3 berry, 1 pt, common; discard up to 4, draw and reveal as many; total base value 7+ gives 1 pearl; keep them; takes no city space: 3
- X4 card 6: red building, free, 0 pts, common; put a worker on it and move card and worker to a rival city: 1 good + 1 token per pearl that rival has, max 3; rival may use it after you recall: 3
- X4 card 7: red building, 2 twig 2 resin, 2 pts, unique; your frog only: copy any revealed river card even if occupied or unmet; 1 token when an opponent visits: 3
- X4 card 8: green critter, 3 berry, 1 pt, unique; on play and production: with 2+ pearls gain 2 point tokens: 2
- X4 special event 1: needs Ferry ferret + Kindling Raft; 4 pts; tuck one of the two: ferret 2 tokens, raft 2 any goods
- X4 special event 2: needs Ferry + Goodman Vole; search the deck for a Goodwife and play it free, or 5 pts
- X4 special event 3: needs Pirate ship + Hoard Cellar; 1 point token per good on the cellar, up to 6
- X4 special event 4: needs Harbour + Hostler Hedgehog; tuck up to 3 critters from the Meadow; 2 pts each
- X4 special event 5: needs Messenger + Midsummer Green; give up to 6 cards to opponents, 1 pt each
- X4 special event 6: needs Pirate + Pulley Lift; play 1 Meadow card worth up to 3 pts free
- Forest place A: 2 pebbles and 1 card
- Forest place B: 1 resin + 1 pebble, or draw 4
- Forest place C: 1 berry, 1 pebble, 1 card
- Forest place D: discard 2 Meadow cards, refill, take 2 from the Meadow and gain 1 any good

## x5: River box extras (2019)

### Rule changes

- **adds** | base: Needs the river box -> more keepsakes, forest places and special events join its piles

### Pieces and cards

- Cards: 14
- Extra keepsakes: 4
- Extra forest places: 4
- Extra special events: 6
- Names and effects of all 14: count not public

## x6: The jubilee box (2020)

### Rule changes

- **adds** | base: No modules -> choose any modules before setup; usable with the base game or other boxes
- **replaces** | base: Great tree stand-up -> flat board may replace it
- **adds** | base: 11 forest places -> 4 more may be shuffled in; the twig place needs all 3 twigs
- **replaces** | base: 4 special events drawn from 16 -> three options: shuffle all together; 2 new + 2 old; or only the new ones
- **adds** | base: 4 basic events -> a fifth: one card of each colour, 4 pts
- **adds** | base: No set awards -> draw 1 ribbon tile at setup; at end most cards of the type 6, second 3; ties both get the full value; need at least 1 such card
- **adds** | base: Haven and places only -> market: worker spot, one of yours at a time; gain: take a token on the gain side (goods and cards) and move it to the trade side; or trade: pay the goods and discard the cards of a trade-side token for 3 point tokens + 2 any goods, token back to gain; all 4 start on gain
- **adds** | base: 2 to 4 players -> 5 and 6 players allowed
- **removes** | base: Spring Prepare gives +1 worker -> 5-6 players: no spring worker
- **replaces** | base: 4 special events -> 5 players 5 events, 6 players 6
- **replaces** | base: Hand limit 8 -> 5-6 players: 7
- **replaces** | base: Start hands 5/6/7/8 -> 5-6 players: 5,5,6,6,7,7
- **adds** | base: Hand kept at end -> 5-6 players: after passing discard your hand
- **adds** | base: Empty deck: reshuffle discard -> 5-6: if both are empty draw from the Meadow; if that is empty no more draws until cards are discarded
- **adds** | base: All players alike -> player powers: deal 2, keep 1; they add to the rules, are not card-playing abilities
- **removes** | base: Spring Prepare gives +1 worker -> with player powers nobody gets it (solo rival still gets all his workers)
- **exception** | base: Solo -> no Rat power; rival scores 4 for the flower feast; powers: add at least one hard variant
- **adds** | base: Solo optional variants -> purple 5 pts to him; 2 pts per empty space in your city; takes leftmost special event each Prepare; same die roll twice gives him 1 token; a roll of 8 makes you discard 1 random card
- **combination** | base: Great beasts of the mountain box -> player powers do not combine with them

### Pieces and cards

- Jubilee board
- Player boards: 6
- Market board
- Market tokens: 4
- Ribbon prize tiles (1 per game): 7
- Flower feast basic event (4 pts)
- New special events: 9
- New forest places: 4
- Player power cards: 15
- Any-good tokens: 8
- Old schemer marker
- Extra critter figures (2 new colours, 6 each): 12
- Frog ambassadors for the river box: 2
- Ribbon: most green cards: 6 first, 3 second
- Ribbon: most buildings: 6 / 3
- Ribbon: most critters: 6 / 3
- The other four ribbon categories: 4
- Goods and cards on the 4 market tokens: 4
- Forest place E: activate 2 green cards of yours
- Forest place F: 3 resin
- Forest place G: 2 resin or 2 berries
- Forest place H: pay the full 3 twigs, gain 3 any goods
- X6 special event 1: needs 4 unique buildings; 5 pts
- X6 special event 2: needs 4 destination cards, pay 2 resin; 6 pts
- X6 special event 3: needs 5 common buildings; 5 pts
- X6 special event 4: needs 5 common critters; 5 pts
- X6 special event 5: needs 4 unique critters; 5 pts
- X6 special event 6: needs 4 travelers, pay 2 twigs; 6 pts
- X6 special event 7: needs 5 green cards, pay 2 berries; 6 pts
- X6 special event 8: needs 4 purple cards, discard 3 cards; 6 pts
- X6 special event 9: needs 4 governance cards, pay 1 pebble; 6 pts
- Axolotl power: one any-good token on each basic place; take it when you visit; each usable once
- Cardinal power: hand limit +2; after any draw you may draw 1 more
- Fox power: instead of a forest place you may use any non-permanent place where a rival worker is (incl. rival destination cards)
- Hedgehog power: 1 berry when a basic or forest visit gave none; for buildings 2 berries replace 1 good, any number of times
- Lizard power: unused forest cards form your own deck; each season (start too) draw 3, keep 1 for you only, others under; cannot be copied
- Mouse power: after a basic or forest visit gain 1 good you have none of
- Mole power: after gaining goods by worker, may trade 1 of them for 1 pebble
- Otter power: for buildings resin counts as any good
- Owl power: hand limit +1; after placing a worker discard 1 and/or draw 1; may give the drawn card away to draw 2
- Platypus power: five 1-pt tokens on your card; once per turn spend 1 for 1 good and 1 card (deck or Meadow); leftovers score
- Rat power: a marker on a Meadow card; when that card is played by anyone gain 1 good you lack and move it; not in solo
- Squirrel power: +1 twig when a worker gains twigs; for buildings 2 twigs replace 1 good
- Starling power: hand limit +3; draw from deck and/or Meadow, refill after; reveals come from the deck
- Toad power: when playing a green card discard 1 to activate it twice, once per card
- Turtle power: after a played card put 1 good on your card, or if one is there take it back plus 1 of the same; what stays counts as yours at end

## x7: The mountain box (2020)

### Rule changes

- **adds** | base: Setup -> mountain board under the lower half; 1 face-down weather card per season; 3 find decks; home tile per player; players+1 map tiles face up on area 1, same number face down on areas 2 and 3; travellers on area 1; reveal winter weather
- **adds** | base: Prepare for Season ends the action -> after every Prepare: explore = chart, discover, travel
- **adds** | base: (no base rule) -> chart: take 1 map of your area to the right end of your expedition (home tile first; 3 maps in all)
- **adds** | base: (no base rule) -> discover: reveal 3 find cards, keep 1: first free, second 1 card or 1 good, third 2 cards, 2 goods or one of each; others under their deck; find cards take no city space
- **adds** | base: Card-playing abilities do not stack -> find-card discounts are card-playing abilities too
- **adds** | base: (no base rule) -> travel: move to the next area, reveal its weather and maps if hidden; at autumn move onto your expedition and use autumn weather
- **exception** | base: Same rules all game -> only the weather of your own season binds you; players can differ
- **exception** | base: Costs and places as printed -> weather changes them; extra costs are ignored for free plays; forced discards happen at turn end; copy cards such as Spyglass Perch ignore weather on places
- **replaces** | base: A worker is a worker -> a great beast replaces one of your workers, goes anywhere a worker may, movable by Trailwarden Fox
- **adds** | base: Game ends on pass, then score -> right after passing you may pay your maps in order; you score every paid map
- **adds** | base: Solo setup -> rival gets a home tile and traveller; 2 maps per area (first face up)
- **adds** | base: Solo rival -> takes the map you leave; ignores weather; gets 3/2/1 point tokens when you take the free/1-cost/2-cost find card (book text says 3-cost for the third); at end scores all his maps
- **combination** | base: Other boxes -> book advises no other expansion material

### Pieces and cards

- Mountain board
- Weather cards (3 per season): 12
- Find cards (11 per area): 33
- Great beast figures: 5
- Home map tiles: 6
- Map tiles: 24
- Traveller rabbits: 15
- 3-point tokens: 12
- Fox workers: 6
- Frog ambassador
- Saddles (1 spare): 6
- Cost and points of each of the 24 map tiles: 24
- Weather (winter): 1 good less from a forest place (not cards)
- Weather (winter): 1 extra good to play a card from hand; free plays stay free
- Weather (winter): no forest places (Lizard own places still open)
- Weather (spring): 1 good or card less at basic places
- Weather (spring): buildings cost 1 extra good even with a card ability
- Weather (spring): after each card played into your city discard 1
- Weather (summer): green cards do not fire when played
- Weather (summer): critters cost 1 extra berry even with an ability
- Weather (summer): no playing from the Meadow (drawing into hand is fine)
- Weather (autumn): each Meadow card costs 1 extra good
- Weather (autumn): after a basic or forest visit discard 1
- Weather (autumn): at autumn Prepare one worker stays on the card for good
- X7 find card (foothills) 1: tuck up to 3 buildings from hand or Meadow; later play one for 1 less good; not in hand limit
- X7 find card (foothills) 2: worker spot: draw 3, 1 good per worker there (max 1 each per player); visitor gives 1 token
- X7 find card (foothills) 3: 4 pts with 3 purple cards
- X7 find card (foothills) 4: each berry gained draws 1 card
- X7 find card (foothills) 5: 4 pts with 4 green cards
- X7 find card (foothills) 6: worker spot: draw up to hand limit from Meadow and/or discard pile, refill after; visitor gives 1 token
- X7 find card (foothills) 7: 4 pts with 3 travelers
- X7 find card (foothills) 8: 4 pts with 3 governance cards
- X7 find card (foothills) 9: may stay out at Prepare to use its place again, plus 1 card and 1 good
- X7 find card (foothills) 10: 4 pts with 3 destination cards
- X7 find card (foothills) 11: tuck up to 3 critters; later play one for 2 fewer berries
- X7 find card (peaks) 1: worker spot: 5 berries
- X7 find card (peaks) 2: 4 pts if you pay every map of your expedition
- X7 find card (peaks) 3: worker spot: discard 5 cards of 5 colours for 8 tokens
- X7 find card (peaks) 4: move a deployed worker here and use the place it left; counts as your action; 1 worker
- X7 find card (peaks) 5: if no berry from its placing, 1 berry per good gained there, max 3
- X7 find card (peaks) 6: on a purple card of yours: goods equal to its base points
- X7 find card (peaks) 7: worker spot: reveal up to as many cards as your hand has room; draw them + 1 token each; any match with the Meadow loses all; visitor 1 token
- X7 find card (peaks) 8: worker spot: 3 goods of twig, resin, pebble
- X7 find card (peaks) 9: 3 face-up cards anyone may play like Meadow cards, refilled from deck; 1 token per rival play
- X7 find card (peaks) 10: ignores exclusive places (incl. destinations, forest, journey); not an achieved event
- X7 find card (peaks) 11: put on the deck to draw 3; while there draw 2 when a rival draws, may exceed hand limit then discard down; not in solo
- X7 find card (ridge) 1: name a critter, search the deck, take it even over the limit; shuffle
- X7 find card (ridge) 2: same for a building
- X7 find card (ridge) 3: 6 pts, -1 per purple card
- X7 find card (ridge) 4: 4 pts with 2 events
- X7 find card (ridge) 5: 6, -1 per 2 green cards
- X7 find card (ridge) 6: 1 pt per journey point, max 7
- X7 find card (ridge) 7: 6, -1 per traveler
- X7 find card (ridge) 8: goes first in the expedition; costs 6 any goods
- X7 find card (ridge) 9: 6, -1 per destination card
- X7 find card (ridge) 10: 6, -1 per governance card
- X7 find card (ridge) 11: goes last; discard 6 cards

Note: the solo rule text prints the third card as "3-cost" although the third slot costs 2.

## x8: Mountain box extras (2020)

### Rule changes

- **adds** | base: Needs the mountain box -> more find cards and beasts join its piles

### Pieces and cards

- Find cards: 9
- Great beast figures: 3
- Worker sets (lizard, owl, mole; 6 each): 18
- Saddles: 4
- X8 card 1: draws from the discard pile; put onto the discard pile to draw 3; while there may take rivals' discards up to the hand limit
- The other 2 great beasts and all 9 find cards: count not public

## x9: The railway box (2022)

### Rule changes

- **adds** | base: Setup -> station board right of the board; guest deck split into 2 face-up piles; 3 deck cards face up on the station; 3 car tiles drawn onto the cars; 3 golden tokens, 1 ticket (outbound up), 1 reservation per player
- **adds** | base: Deck -> 59 new cards shuffled in
- **replaces** | base: Critter free by occupied token on its named building -> new cards use only golden tokens, placed on a building of the stated colour / unique / common; max 3 per game; lost with the card; only exception: the great tree may host a new critter with a normal token
- **adds** | base: Play from hand or Meadow -> also from the station; then take the car tile reward after the card is fully resolved, draw a new tile, refill from the deck
- **exception** | base: Meadow abilities (e.g. Lantern Rest) -> do not apply to station cards
- **adds** | base: (no base rule) -> hill spot: shared, 1 of yours; discard any 3 from Meadow/station, refill those from the deck, draw any 3 from Meadow/station into hand, may take 1 car tile reward, refill
- **adds** | base: (no base rule) -> station spot: shared, 1 of yours; discard 1 face-up guest, take one of the 2 face-up guests, take 1 car tile reward
- **adds** | base: (no base rule) -> guest points only if met at end; leftover goods may serve a guest and another bonus; empty guest pile: shuffle discards, split again; used tiles return only when the bag is empty
- **adds** | base: 4 basic events -> 2 more basic events (not with the river box)
- **replaces** | base: 4 special events -> new ones: shuffle all, or 2 new + 2 base, or only new; advised to drop card-dependent base events
- **adds** | base: A turn is worker, card or Prepare -> ticket actions: flip outbound ticket to move 1 deployed worker anywhere legal and activate it; after summer Prepare discard inbound ticket for one more move; not frog, great beast or permanent workers
- **adds** | base: A turn is worker, card or Prepare -> reserve action: put a Meadow or station card under your token; play it later for 1 good less (a card-playing ability, only one ability); flip to season side, usable again after Prepare; at Prepare may discard a held reservation; reserved card is in no zone
- **removes** | base: Spring Prepare gives +1 worker -> with player powers none; 4 new powers mix into the power deck (deal 2 keep 1, or 1 each if alone); not with great beasts
- **adds** | base: Solo rival -> gets no tokens, ticket, reservation; at his Prepare takes the highest face-up guest (you break ties) and scores it in full
- **adds** | base: Solo rival -> you play a station card: he gets 1 token and plays a card
- **adds** | base: Solo rival -> your golden tokens: 1st nothing, 2nd 2 tokens, 3rd 3 tokens
- **adds** | base: Solo rival -> you use a ticket, die: 1 nothing, 2-3 1 token, 4-5 2, 6-7 he plays a card, 8 1 token and a card
- **adds** | base: Solo rival -> you play a reserved card: he plays a card, then reveal 4 deck cards, he also plays one matching its colour, discard the rest
- **combination** | base: Modules -> tickets, reservations, or the new cards alone (then remove both copies of the station-discount building, still 3 golden tokens) may be used without the station; full box advised without the river or mountain box

### Pieces and cards

- Station board
- Guest cards: 32
- Forest places: 3
- New deck cards: 59
- New special events: 9
- New basic events: 2
- Train car reward tiles: 18
- Station bag
- Golden occupied tokens: 18
- Reservation tokens: 6
- Train tickets: 6
- 6-point tokens: 20
- Player power cards: 4
- Critter figures: 24
- Rewards on the 18 car tiles: 18
- X9 card 1: tan building, 3 twig, 1 pts, golden token home: tan; on play copy a tan card in a rival city as yours (copying another of itself lets you copy your own); not jester, main street, ruin or renowned: 3
- X9 card 2: green critter, 3 berry, 2 pts, golden token home: green; end: 2 pts per leftover berry, max 6: 2
- X9 card 3: purple building, 2 resin 2 pebble, 2 pts, golden token home: purple; on play and production 1 point token onto it; hand limit +1 per token on it: 2
- X9 card 4: red critter, 2 berry, 1 pts, golden token home: red; worker spot: activate 2 different green cards (not renowned): 3
- X9 card 5: blue building, 2 twig 1 resin 1 pebble, 2 pts, golden token home: blue; after you play a building you may give a rival 1 card (discard if all full): 1 token + 1 card: 2
- X9 card 6: red critter, 3 berry, 2 pts, golden token home: unique; worker spot: copy a red card in a rival city; copying a card of this same kind lets you copy your own; not graveyard, shrine, cloister, pirate ship, renowned: 2
- X9 card 7: blue critter, 3 berry, 2 pts, golden token home: blue; after you play a critter give a rival 1 card (discard if all full): 1 token + 1 card: 2
- X9 card 8: purple building, 4 twig 4 resin 3 pebble, 6 pts, golden token home: purple; end: 2 pts per 5 filled spaces; takes no space; purple critters free onto it with a golden token: 2
- X9 card 9: building (colour see box), 1 twig 2 resin 2 pebble, 3 pts, golden token home: unique; on first play put 2 of each good on it; on play and production take any 2; leftovers are not yours; a copying mole takes 2 from a rival copy: 2
- X9 card 10: green critter, 3 berry, 1 pts, golden token home: green; on play activate up to 2 different green cards: 3
- X9 card 11: green building, 1 twig 2 resin, 2 pts, golden token home: green; may share a space with one allotment (1 per allotment); on play and production draw 1, plus 1 good when sharing: 3
- X9 card 12: red building, 2 twig 1 pebble, 1 pts, golden token home: tan; worker spot: play a card from hand for 3 fewer goods; rival visit gives 2 tokens; may play a renowned card; no other ability: 3
- X9 card 13: blue critter, 2 berry, 1 pts, golden token home: blue; discard from city when playing a card: up to 3 goods off; no other ability: 3
- X9 card 14: green critter, 1 berry, 1 pts, golden token home: common; on play and production draw 2 from deck, Meadow and/or station: 3
- X9 card 15: blue building, 2 twig 1 resin 1 pebble, 3 pts, golden token home: blue; end: 1 pt per card colour in your city (max 5): 2
- X9 card 16: green building (colour see box), 2 twig 1 resin 1 pebble, 3 pts, golden token home: green; worker spot: play a station card for up to 3 fewer goods; no other ability: 2
- X9 card 17: red critter, 3 berry, 2 pts, golden token home: red; on play and production may discard another card of yours for 1 token + 1 good: 2
- X9 card 18: building, 1 pebble, 0 pts, golden token home: common; takes no space and gives one extra space; cannot be copied, removed or reactivated: 4
- X9 card 19: green critter, 4 berry, 1 pts, golden token home: unique; on play and production 1 token + 1 per 5 filled spaces: 2
- X9 card 20: critter, 3 berry, 2 pts, golden token home: purple; on play and production may pay 1 pebble for 3 tokens: 2
- X9 card 21: building, 1 twig 2 resin 1 pebble, 2 pts, golden token home: unique; after you play a card draw 2: 2
- X9 card 22: purple critter, 4 berry, 2 pts, golden token home: purple; end: copy the bonus of one rival purple card, counted on your city: 2
- X9 card 23: tan critter, 3 berry, 0 pts, golden token home: common; on play name a colour, take all of it from the Meadow up to hand limit, 1 token each; refill its own spot first: 3
- X9 card 24: building, 2 twig 2 resin, 1 pts, golden token home: common; on play and production may give 1 card for 1 good + 1 card: 3
- Basic event: fifteen-card city: 15 cards (shared-space and no-space cards count): 5 pts
- Basic event: high flight: 3 purple cards: 3 pts
- X9 special event 1: needs 10 cards in city; on claim 1 token per basic and 2 per special event, itself included
- X9 special event 2: needs 9 buildings; 5 pts
- X9 special event 3: needs 3 green + 2 traveler; 3 pts; discard up to 1 card per green card, 1 pt each
- X9 special event 4: needs 2 traveler + 2 governance; 4 pts; discard per traveler, 1 pt each
- X9 special event 5: needs 9 critters; 5 pts
- X9 special event 6: needs 2 destination + 2 purple; 4 pts; discard per destination card
- X9 special event 7: needs 2 purple + 3 green; 4 pts; discard per purple card
- X9 special event 8: needs 2 governance + 2 destination; 4 pts; discard per governance card
- X9 special event 9: needs 3 events achieved; 5 pts
- Guest: 6 destination cards: 7 pts
- Guest: 2 of each colour: 9 pts
- Guest: 15 cards: 6 pts
- Guest: 2 pebble left: 6 pts
- Guest: more buildings than critters: 5 pts
- Guest: 6 unique cards: 5 pts
- Guest: 4 destination cards: 5 pts
- Guest: 6 purple cards: 6 pts
- Guest: 4 travelers: 5 pts
- Guest: 1 of each colour: 5 pts
- Guest: 4 resin left: 6 pts
- Guest: 4 purple cards: 4 pts
- Guest: 6 travelers: 7 pts
- Guest: 5 green cards: 5 pts
- Guest: 2 workers on journey: 6 pts
- Guest: more critters than buildings: 5 pts
- Guest: at most 2 green cards: 10 pts
- Guest: 5 twigs left: 6 pts
- Guest: 4 governance cards: 5 pts
- Guest: 6 critters and 6 buildings: 6 pts
- Guest: 3 basic events: 7 pts
- Guest: 6 governance cards: 7 pts
- Guest: 2 special events: 8 pts
- Guest: 6 common cards: 5 pts
- Guest: 1 of each good left: 7 pts
- Guest: 10 point tokens: 5 pts
- Guest: 2 basic + 1 special event: 8 pts
- Guest: 6 cards of one non-green colour: 6 pts
- Guest: 7 unique cards: 7 pts
- Guest: 9 common cards: 7 pts
- Guest: 7 travelers: 7 pts
- Guest: 3 berries left: 6 pts
- Bat power: after each card, may move 1 Meadow card to a face-down private archive; play archive cards later as hand, Meadow or station cards; cannot be discarded
- Cat power: your worker may share an occupied basic, forest or red card (rival ones too, open or not; open owner still gets a token); not rival shrine, pirate ship, cellar, renowned
- Bee power: after a non-green card, discard 1 to activate one of your green cards; not in autumn, not renowned
- Snail power: 7 unseen cards in a stack; after a rival plays a green card give them 1 of these to use its effect yourself (rival city values)
- Forest place I: 4 twigs
- Forest place J: 2 twigs and 1 resin
- Forest place K: copy any forest place

## x10: The misty wood box (2022)

### Rule changes

- **adds** | base: Deck -> founder cards: 5 shuffled in (experienced players)
- **replaces** | base: 8 allotment cards -> replaced by 8 new allotments, often with a choice of 1 of 2 effects and other costs
- **adds** | base: Renowned cards (x3) -> 10 more; alone or mixed; deal 1 building + 1 critter; free only by discarding the named card (no other free play); playable into a full city; cannot be copied
- **removes** | base: Spring Prepare gives +1 worker -> with player powers none; remove one base special event (the book names the games event; ours: the two-of-each-colour one)
- **adds** | base: Solo opponent or 2 players -> new mode: the spider queen is an extra player, for 1 or 2 people; set up as 2 players (3 forest) or 3 players
- **adds** | base: (no base rule) -> setup: die and level 0-4 with its scoring card; her hand starts 1 card (2 with two people); 2 spider workers ready, 6 waiting
- **adds** | base: (no base rule) -> activity deck: drop 2 river cards without that box; 1 of 2 of 5 special winter cards kept, shuffled 7, the other on top or bottom as set-aside; deck of 8; later seasons wait
- **replaces** | base: Seat order -> she starts; solo alternates
- **exception** | base: Opponent rules -> she never gains or loses goods, cards or points by visiting, pays no costs, ignores all card text (duplicates allowed, no pairs); plays the jester into your city unless full or you have one, then discards it
- **exception** | base: Giving to an opponent -> cards given: into her hand + 1 token each; goods: discard, she draws as many cards, no tokens; tokens: she takes them; with 2 people ties pick the target
- **adds** | base: Turn -> her turn: flip an activity card, take the season action left of the slash, else the right one, else as much of the default as she can
- **adds** | base: (no base rule) -> limits: city full at 15, no card to discard, no worker, all spots blocked, one special event per season, no great work or keepsake possible
- **adds** | base: (no base rule) -> actions: draw; discard top card for 1 token; play top of hand; die 1-8 picks a Meadow card (her own space: deck card); play+draw; play+discard; place herself on a Meadow card (not refilled until Prepare)
- **adds** | base: (no base rule) -> spiders only on exclusive spots; blocked: go clockwise or counter-clockwise by the card arrow; may use a locked second graveyard or cloister spot for 2 tokens
- **adds** | base: (no base rule) -> destination: your open card (she pays you the token), else open card of hers, then +2 tokens in her own city; events: claim if met, else any with 1 required card (2 with railway or jubilee events), basic with 2; journey 5/4/3 without discards, never the 2; haven (or market)
- **adds** | base: (no base rule) -> tie-break: arrow clockwise from top left (rows left to right, columns top down) or counter-clockwise from bottom right
- **adds** | base: (no base rule) -> she Prepares when in the Meadow with no worker and a card asks for one: recall all, shuffle next season cards into the deck; spring +1 worker, 2 deck cards, discard 1 random Meadow card; summer +2 workers, 2 random Meadow cards to hand; autumn +3 workers, 2 deck cards, discard 2 Meadow cards; may claim one more basic event free
- **replaces** | base: Game ends when all pass -> ends when all people passed and she finishes autumn; trophy cards go into her city even when full (jester discarded); one last free basic event
- **replaces** | base: Win by more points; tie break by events -> you must score more; a tie loses
- **adds** | base: Scoring -> she: card base values, tokens, journey, events, plus level bonuses: per 0-value card 0,1,1,1,2; per purple/renowned/railway card 0,0,1,2,3; each special event 3,4,5,6,6; keepsake 3,4,5,6,7; activity point gain = level 0-4
- **combination** | base: Modules -> personalities; plans and plots are solo only, never both, no other boxes with them
- **adds** | base: Plots -> new random plot at each of her Prepares (none in winter); seasonal ones bind all season, one-time ones may be foiled; the autumn one lasts to scoring; a foil is paid before other effects; copies of a place without web pay nothing
- **combination** | base: Solo rival (old schemer) -> not combinable with her; other boxes set up for 2 (solo) or 3 players; no Spider power; she gets no power
- **combination** | base: With river box -> river activity cards in; spring spider replaced by a frog she places on the best hidden river card (2 pearls) or best open one (1); her great work action: biggest affordable work paid with her pearls, reveals a keepsake for 1 pearl; one last work at end; scores works, keepsakes by level, 2 per pearl; the river copy building is a plain spot to her; her move-to-rival red building goes into your city
- **combination** | base: With mountain box -> remove the peaks find card that shows 3 cards anyone may play; she ignores weather; explores before she Prepares: map by tie-break, first find card with a spot or points; scores all her maps and finds; beasts that react to draws still work
- **combination** | base: With jubilee box -> 2 new + 2 base events, new ones at both ends; market tokens start in a random row on trade side; ribbon: her trophies count, a tie gives nobody the 6, second needs half the winner count (2 players normal); she always uses the market over the haven and moves a token; flower feast in the middle
- **combination** | base: With railway box -> 12-sided die (9-11 station cards, 12 best); she never visits basic places; only new or jubilee events; no golden tokens, ticket, reservation; guests she keeps up to level count; new cards score the purple bonus once; bonus action discards low guest and keeps high one; hotel visits give her 2
- **combination** | base: With the river, mountain, renowned, fairground, schemer cards -> renowned: 1 random one into her hand at her summer and autumn Prepare, takes no space, a discarded one leaves the game; founder cards she plays become trophies only; gifts from the founder warrior: she draws per good, 1 token per card

### Pieces and cards

- Founder cards: 5
- New allotment cards (replace the 8): 8
- More renowned cards: 10
- Player power cards: 4
- Critter figures (4 new kinds): 26
- Activity cards of the spider queen: 20
- Plot cards: 33
- Plan cards: 13
- Personality cards: 8
- Her scoring cards (levels 0-4): 5
- Her boards: 2
- Spider queen figure
- Spider workers: 8
- 12-sided die
- Season tokens (double-sided): 2
- Web tokens: 14
- Function of each of the 8 new allotment cards: 8
- Actions printed on each of the 20 activity cards: 20
- Cost, points and named home card of the 10 renowned cards and 5 founder cards: 15
- X10 card 1: green building: free home for any green critter by occupied token; on play and production 1 berry + 1 per allotment in rival cities; those rivals draw 1 per allotment
- X10 card 2: tan building: free home for any tan critter; worker spot: use any rival-occupied place (not graveyard, shrine, cloister, pirate ship, renowned, events, journey); no city space
- X10 card 3: critter, free by token on a purple building; end 1 pt per purple card of one rival
- X10 card 4: critter, free by token on a blue building; on each draw may give 1 drawn card to a rival for 1 token
- X10 card 5: critter, free by token on a red building; on play give up to 8 cards/goods to rivals, 1 token each; no city space
- X10 card 6: on play and production activate 2 different green cards, once per turn, not renowned, not re-activatable
- X10 card 7: on play and production 3 berries + 1 good per allotment
- X10 card 8: on play discard up to 2 critters, each 3 tokens + 3 goods
- X10 card 9: replaces graveyard card; worker spot: play any card free, worker stays; 2nd spot needs Hollow Sexton
- X10 card 10: replaces Ballad Finch; on play 1 token per hand card, max 8
- X10 card 11: on play 4 tokens on it; each spent token takes 2 goods off a card
- X10 card 12: may share a space with one Goodman Vole; end 5 pts if paired and you own an allotment
- X10 card 13: worker spot: use up to 2 deployed workers on basic/forest places (yours or rivals) for yourself
- X10 card 14: end 2 pts per common building
- X10 card 15: 1 good after playing a critter; up to 2 cards after a building
- Butterfly power: hand limit +4; start with 12 cards (11 with 5-6); first player
- Pig power: all allotment cards in a face-up stack of yours; at start and after each Prepare play the top free (no turn); anyone may buy the top one; rival buy gives you 2 tokens; your allotments take no space
- Spider power: a marker on any basic, forest, haven, journey, market, station or hill spot; each visit gives you 1 good you lack + 1 card, then move it; you are last player; not against the spider queen
- Stoat power: after a card: discard 2 for 1 berry, twig or resin, or 3 for 1 pebble
- X10 temper card 1: no drawing or playing Meadow cards next to her; she gains level tokens when she plays one next to her
- X10 temper card 2: taking an adjacent card gives her its points (min 1); discard a card or pay a good per token denied
- X10 temper card 3: replace a taken adjacent card with a same-colour hand card or you may not take it
- X10 temper card 4: give her 1 of your tokens per adjacent card taken or you may not take it
- X10 temper card 5: at her Prepare she takes all side-adjacent cards as trophies
- X10 temper card 6: after she lands, discard adjacent cards and refill; when you take one, the other adjacent ones are discarded
- X10 temper card 7: when you take an adjacent card, refill, she rolls and moves to another card and keeps it, refill again
- X10 temper card 8: adjacent cards cost 1 extra berry, even free plays
- X10 long plan card 1: each blocked placement gives her level tokens (foil: 1 card or good)
- X10 long plan card 2: landing in Meadow: 2 random hand cards, one discarded one to her (2 deck cards if under 3 in hand); foil by paying 2 tokens/goods
- X10 long plan card 3: landing: takes a 1+ pt card from your city (foil: 2 cards/goods, then she plays a deck card)
- X10 long plan card 4: landing: web on each basic event and 1 new special event; each web costs a card or good to claim
- X10 long plan card 5: landing: takes 1 random hand card into her city (deck card if you hold under 2); foil lets you choose
- X10 long plan card 6: landing: 1 deck trophy per card in your hand; discard first to reduce
- X10 long plan card 7: landing: 1 deck trophy per good over 3; discard goods to reduce
- X10 long plan card 8: each resolved green card gets a web and never fires again (foil: 1 card or good)
- X10 long plan card 9: open cards in her city take no space; landing she takes an open card from the Meadow; open visits give her level tokens and you none
- X10 long plan card 10: web on haven and market; each landing webs an empty exclusive place; your visits to webs give her level tokens; not at level 0
- X10 long plan card 11: each Prepare 1 one-time plot then 1 season plot
- X10 long plan card 12: needs personalities: landing draws 1, wipes the other Meadow cards, new random personality
- X10 long plan card 13: each purple card you play gives her its base points
- X10 plot card 1: blue card played: level tokens
- X10 plot card 2: wipe tan cards from Meadow, keep them out; playing a tan card costs 1 card or good
- X10 plot card 3: web on forest/basic places giving berry or any: visit costs 1 good, she gets 1
- X10 plot card 4: die picks an event she takes (1-2 left basic, 3-4 right basic, 5-6 left special, 7-8 right special), else level tokens; foil 3
- X10 plot card 5: 3 random hand cards to her; 1 good each to keep
- X10 plot card 6: 3 hand cards turned, unusable
- X10 plot card 7: your buildings face down: no use, no event or end score; 1 card or good each to keep
- X10 plot card 8: 4 exclusive basic places closed to you
- X10 plot card 9: she gets 3/2/1 by your season; events cost 1 card or good
- X10 plot card 10: 2 tokens to her per hand card; discard first to reduce
- X10 plot card 11: wipe Meadow, discard tan hand cards, level tokens; foil 3 goods/cards
- X10 plot card 12: each red card played or visited: level tokens
- X10 plot card 13: forest visits give her 2; blocks her spiders
- X10 plot card 14: die: lose 3 of 1-2 twig, 3 resin, 4-5 berry, 6-8 pebble; foil 2 cards
- X10 plot card 15: top 3 deck cards into her city; discard up to 3 to prevent
- X10 plot card 16: destination visits cost 2 goods/cards
- X10 plot card 17: each basic visit gives her 1 unless you pay 1 good or card
- X10 plot card 18: your critters face down, as closed shop
- X10 plot card 19: half your hand (up) to her; she gets 1 token per card saved
- X10 plot card 20: blue play or trigger costs 1; drawn blue cards are discarded and replaced
- X10 plot card 21: 2 discards before a free play by occupied token
- X10 plot card 22: one idle worker held until your Prepare (else level tokens and a deployed one); foil 2 berries or 3
- X10 plot card 23: purple played: level tokens
- X10 plot card 24: die: lose 3 of 1 twig, 2-3 resin, 4-6 berry, 7-8 pebble; foil 2 cards
- X10 plot card 25: green play costs 2 cards/goods, not reducible
- X10 plot card 26: forest visit costs 1 good or card
- X10 plot card 27: like berry jam for resin places
- X10 plot card 28: die: lose 3 of 1-3 twig, 4-6 resin, 7 berry, 8 pebble; foil 2 cards
- X10 plot card 29: she takes a purple card (else your best); foil: an idle worker on it
- X10 plot card 30: die: lose 3 of 1-2 twig, 3-4 resin, 5-7 berry, 8 pebble; foil 2 cards
- X10 plot card 31: green played: level tokens
- X10 plot card 32: a deployed worker goes to her and is used as her spider (else your next one); foil 2 pebbles or 3
- X10 plot card 33: each exclusive basic visit gives her 1; blocks her spiders

Seating note: the personality, plan and plot effects above are the whole list in the book; "level" = difficulty 0-4.

## x11: Collector table pieces (2019)

### Rule changes

- **replaces** | base: Cardboard or wood pieces -> finer pieces only, no rule change

### Pieces and cards

- Metal point tokens (20 of 1, 10 of 3): 30
- Schemer worker figures: 6
- Occupied tokens with stickers: 20
- Deluxe 8-sided die

## x12: Give-away promo cards (2024)

### Rule changes

- **adds** | base: Deck -> a few promo cards have play effects; effects not public

### Pieces and cards

- Promo cards with their own effect (the rest of 100+ are alternate art): count not public

## Combinations at a glance

- River, mountain: each book advises no other expansion material with it.
- Railway: full station box without river or mountain; tickets, reservations, or its cards alone go with anything.
- Jubilee modules: with the base game or any expansion; no player powers with great beasts.
- Misty wood: its card modules with anything; spider queen with most boxes except the old-schemer solo; plans/plots with nothing else.
- 5-6 players only with the jubilee box.

## Still not public (ask for a photo of the box)

- x1: Cost and points of the three cards
- x2: Copies, cost, colour and points of each
- x3: Cost, points and named home card of each
- x5: Names and effects of all 14
- x6: The other four ribbon categories
- x6: Goods and cards on the 4 market tokens
- x7: Cost and points of each of the 24 map tiles
- x8: The other 2 great beasts and all 9 find cards
- x9: Rewards on the 18 car tiles
- x10: Function of each of the 8 new allotment cards
- x10: Actions printed on each of the 20 activity cards
- x10: Cost, points and named home card of the 10 renowned cards and 5 founder cards
- x12: Promo cards with their own effect (the rest of 100+ are alternate art)
