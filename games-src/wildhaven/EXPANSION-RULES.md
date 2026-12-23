# Wildhaven: rule changes of every expansion (written before any code)

Our own words and names. Card numbers are the numbers printed on the cards. Sources: BOOK (rule books), PHOTO (public card pictures),
LIST (public fan card list, shop texts), FORUM (fan write-ups). FORUM items must be checked against the glossary before coding.
Order of year: x1 Ravine Maps (2022), x2 Sea Wing (2023), x3 Five Plots (2024), x4 Guest Cards (2024), x5 Game Hall (2026), x6 Redrawn Maps (2026).

**Base box first.** `coverage.json` lists the base gaps; no expansion is built before they are closed.

## Second reader, 23 Dec 2026
Our own boxes (Sea Wing, Guests, New maps) checked card text against engine: `tests/extras-check.js`, `tests/extras-check-ui.js`, report `../REVIEWS/laws/wildhaven-extras-check.md`.
Repaired: the twist Quiet gate lowered the price of the second animal too; the rules book did not follow the switches.

## What our boxes do (23 Dec, second build). These are the rules the engine follows; the lists further down are research, not our rules
All numbers, spaces and words here are our own design; published boards and cards were not traced. Tests: `tests/plots-test.js` (P, R, S28 to S38), `tests/sea-test.js`.

| Box, switch | Rule | Base rule it changes |
|---|---|---|
| x1 `maps` Ferry Steps | Five landings, one per continent. The first animal of a continent whose home touches its landing wins the reward there (Africa 1 X-token, Americas 5 money, Asia 1 reputation, Australia a card to slot 1, Europe 1 card). All five: 1 conservation. A home on two landings counts for both. One project marker opens a landing of your choice. A building beside water: 1 money | adds zones |
| x1 `maps` Old Quarry | One shelter space: take in one animal from the hand or the display, no farm friend, or decline. Its category and continent icons count; no gain, no trigger, no release. A building beside 2 rock spaces: 1 appeal | cards count only in the zoo |
| x3 `plots` Hollow Caves | Each of the 3 caves with a building beside it opens a shelf. Store a hand card when it opens and before the hand limit of every break. A stored card stays playable, is outside the hand limit, cannot be swiped or discarded for the limit, pays 1 money each break | hand limit, swipe |
| x3 `plots` Wind-up Works | 3 gears. The first one covered makes slot 1 one stronger, the second also slot 2, the third also slot 3 | strength is the slot number |
| x3 `plots` Drawing Table | The first building covers the star in the middle, not the border. 4 gardens: a full one gives 4 appeal and 2 money, and 2 money at every break | build from the border |
| x3 `plots` Lantern Green | 3 lanterns and one project marker: turn deck cards over until a sponsor shows, take him, play him at once without paying (his conditions hold) or keep him | sponsors need the Sponsors action |
| x3 `plots` Show Ring | From your first supported project on: once a turn, before the action, put away 1 hand card, that action is 1 stronger. Taking an X-token instead wastes it | strength is raised with X-tokens |
| x2 `sea` shore animals | 6 more animals, 28 cards of the box in the zoo deck | deck of 212 |
| x2 `sea` tide | 5 sea animals: when one comes to the display, the oldest card there is discarded and one more is drawn. Not at set-up. Several tides one after the other | refill |
| x2 `sea` tiles | 6 new tiles, 15 in all. At once: Big pocket (1 display card, hand limit +1), New goal (2 final cards, keep 1). Kept until a turn of yours, before the action: Helper back, Free pass (the next animals this turn may miss 2 conditions; spent only by an animal that needed it), Card to slot 1, Sponsor for money (this replaces the base tile that is used at once). Any icon: 1 icon too few for a base project, spent then | tiles act at once |
| x2 `sea` reputation 15 | One more tile lies there. Reach 15, or gain more at 15: the tile or 1 appeal. Declined, it stays | reputation beyond 15 is appeal |
| x2 `sea` solo | "At most 25 appeal" is 25 plus the appeal you start with: 45, Hard 35, Expert 25 | sponsor condition |
| x2 `sea` kinds | Sea animals are one more kind for every card that counts kinds; the base cards need no second printing | seven kinds |

**Together:** every switch goes with every other (16 mixes tested). Maps only add to the choice. Off means gone: no card, tile, map, button or rule page of that box.

## x1 Ravine Maps (2022): 2 zoo maps. FORUM, LIST
- Adds two advanced maps to the deal-two-keep-one choice. No other rule changes. Works with or without x2.
- **Map 9, five lands:** the map is split into five continent zones, a marker on each. The first animal of a continent placed in its zone removes the marker
  and gives that zone's reward; all five filled: +1 conservation. Rewards named: 1 reputation, 4 money, an action card to slot 1, 2 appeal, a free kiosk or pavilion.
  A left-edge project bonus completes one zone's reward. An aquarium or reptile house lying across two zones counts for both.
- **Map 10, rescue post:** 3 placement bonuses give "dig" (throw away one display card or one hand card and replace it). A thrown-away animal (not a petting animal)
  may be slid under the map at a free arrow: it counts as in the zoo for its top icons only, gives nothing else and cannot be released.
- Not public: zone layout, which reward lies where, the spaces of both boards, their left edges (searched: publisher shop text, two hobby blogs).

## x2 Sea Wing (2023): the large expansion. BOOK (rule book), PHOTO (cards)

### Replaced in the base game
- 18 cards replace base cards with the same number: finals 001, 003, 005, 008, 009, 010, 011; projects 101, 102, 131; sponsors 207, 208, 225, 226, 227, 250, 261, 262.
  Reason: "all categories" became "different categories" (sea included), same for continents; some were also re-powered.
- All 20 base action cards are replaced by the same powers in a new layout (side I may also build aquariums).
- The association board is replaced; one base bonus tile ("play a hand sponsor for money") is replaced by one that can be kept and used later.

### Set-up changes
1. Shuffle new zoo cards, finals and the base project into the base decks; new bonus tiles into the tile pool; aquariums, 4 unique buildings, 3 extra kiosk/pavilion tiles into the supply.
2. New association board; the generic university goes on its spot, the 6 animal universities beside the board.
3. One extra random bonus tile next to the appeal icon at reputation 15.
4. Each player, after taking a map: draft 2 alternate action cards. Take 3 at random, keep 1 and pass 2 left, keep 1 of 2 and pass 1 left, then keep the best 2 of
   your 3 (two different action types). If all 3 are one type: draw one random card of another type and take it plus one drafted card.
   Solo: draw 3, keep 2 of different types (same rule for three of a kind). The 2 alternates replace those 2 standard cards; then lay out as usual.
5. Sea animals' wave icon is ignored during set-up.

### New animal category: sea
- **Aquariums** (special enclosures): small 2 spaces, large 5 spaces. Each must touch at least 1 water space and itself counts as 1 water icon in the zoo.
  At most one of each; the two need not touch. Both can be built with Build side I.
- A card shows how many player tokens go into aquariums; small and large may be mixed for one animal. If it also shows rock, every aquarium holding its tokens must touch rock.
- A red size hexagon = aquarium only (the number still decides small/large animal). A normal brown hexagon = may also live in a standard enclosure.
  Sea + reptile cards may use aquarium or reptile house, never split between the two.
- Building the **first** aquarium: once, animals already in the zoo that fit may move in (empties their old enclosure as in the base rule; reptile-house animals move their tokens).
  The second aquarium takes nothing. Building a reptile house later, such animals may move back.
- Release into the wild: tokens come out of one kind of special enclosure of the player's choice.
- **Wave icon:** whenever a card with it enters the display during replenishing, discard the card in folder 1 and replenish again (one discard per wave card). Not in set-up.
- **Reef effect** (coral mark): whenever you play a reef animal, the reef effects of **all** reef animals in your zoo fire (the new one included), in your chosen order;
  other abilities are separate and fire once.

### New university (generic + 6 animal ones: bird, predator, grazer, reptile, primate, sea)
- Gainable only if the generic tile is still on the board **and** you have no animal university. Take the chosen animal one; move the generic tile off; it returns at the next break.
- At most 1 per player; at most 1 gained by anyone between two breaks.
- Gives: 1 icon of that animal, 1 research icon, and search the deck for the first card with that icon (animal or sponsor) into hand, the others go under the deck in order.

### Alternate action cards (20; 4 per action; 2 per player). FORUM (machine-translated fan write-up): verify every line
| Action | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Animals | may ignore a condition | if no animal in hand, "reveal 4 keep 1" after playing (6 on side II) | first animal costs 2 less (II: pay 2 per animal for 1 appeal) | mark a display animal after the action |
| Build | pay 3 extra for one extra pavilion (II: 2) | the same with a kiosk | one building at strength +1 (II: also several of the same size) | pay 2 to build on rock/water (II: gain 2 for covering one) |
| Cards | no discard at strength 4 | dig once before drawing (II: twice) | snap from 3 (II: from 2, two snaps at 5) | pay 2 after the action to move an action card to slot 1 (II: free) |
| Association | partner zoo from the supply (II: university too) | at strength 5 an extra worker (not usable this round; II: 2 workers for a task value +2) | 1 X-token for a task above the level (II: donations cheaper per X-token held) | other action in place of a task at 5 (II: cards from reputation range instead of donating) |
| Sponsors | buy/sell an X-token for 5 (II: reputation too) | +3 money with the break option (II: +5; more after a level-1 break) | throw away a card for 4 money (II: all hand cards) | swap a hand sponsor with the display (II: play with money after a break) |
- The book adds: some alternates keep the effect on side II at a lower or no cost; e.g. a Cards alternate asks 2 money on side I and nothing on side II for "one action card to slot 1 after the action".

### Bonus tiles (6 new + 1 replaced). FORUM; "keep and use later" is BOOK
Snap 1 card and hand limit +1 (up to 6); draw 3 finals and discard 3; (replaced) play a hand sponsor for money, later; one any-icon for a base project, later;
ignore up to 3 animal conditions, later; return a placed worker, later. A seventh, not identified: not public.
- Reputation-15 tile: reaching 15 (or gaining while there) with the tile still present: +1 reputation as usual and you may take the tile **or** 1 appeal; declined, it stays.

### Turn order, end, scoring, players
No change to turn order, game end, scoring formula or player counts (1-4). Solo tile (also for the base game): starting at 10 or 20 appeal, the "max 25 appeal"
sponsors read max 35 / max 45.

### New animals (529-560). PHOTO, LIST
cost / size (A = aquarium only) / tank tokens / needs; icons; printed gain; effects. "cons" = conservation, "rep" = reputation.
| No | Cost | Size | Tank | Needs | Icons | Gain | Reef effect | Ability |
|---|---|---|---|---|---|---|---|---|
| 529 | 6 | 1A | 1 | | sea, Oceania | appeal 3 | mark 1 display animal after the action | |
| 530 | 10 | 1A | 1 | | sea, Oceania | 3 | +2 appeal | |
| 531 | 9 | 1A | 1 | | sea, Asia | 4 | swap 1 X-token and 5 money, either way | |
| 532 | 4 | 1A | 0 | | sea | 1 | | take every sea card from the display |
| 533 | 11 | 2A | 1 | | sea, Oceania | 4 | 1 free kiosk or pavilion | |
| 534 | 12 | 2A | 1 | | sea, Oceania | 4 | 3 money | sting 1 (solo: 1 X-token) |
| 535 | 7 | 1A | 1 | | sea, Americas | 2 | none | copy 1 non-reef ability of another sea card |
| 536 | 9 | 2A | 1 | | sea, Africa | 4 | Sponsors card to slot 1 or 5 after the action | |
| 537 | 14 | 2A | 1 | 1 partner university | sea, Africa | 5 | 1 card from deck or reputation range | squeeze (solo: an action card to slot 1) |
| 538 | 16 | 2A | 1 | 1 research | sea, Asia | 6 | 1 X-token | sting 1 (solo: 1 X-token) |
| 539 | 12 | 1A | 1 | | sea, Americas | 5 | an action card to slot 1 | |
| 540 | 15 | 2A | 2 | | sea, Asia | 5 | 1 reputation | sting 1 (solo: 1 X-token) |
| 541 | 16 | 2A | 1 | | sea, Asia | 7 | dig 1 | |
| 542 | 22 | 3A | 2 | 1 partner university | sea, Africa | 6, cons 1 | return 1 worker to your supply | |
| 543 | 23 | 5A | 4 | upgraded Animals card | sea, Asia | 8, rep 1 | 1 conservation | discard up to 3 hand cards; per sea icon on them 1 of: 1 rep / 2 appeal / free kiosk or pavilion |
| 544 | 20 | 4A | 3 | | sea, predator, Americas | 5, rep 1 | discard 1 display animal in range, gain half its appeal (down) | |
| 545 | 21 | 4A | 3 | 1 sea | sea, sea, Africa | 9, cons 1 | | remove 1 empty standard enclosure, its cost back |
| 546 | 32 | 5A | 4 | upgraded Animals card; 1 rock | sea, predator, Oceania | 8, cons 1 | | discard 2 display animals in range, gain half their appeal |
| 547 | 8 | 1A | 0 | 1 rock | sea, Europe | 3 | | copy 1 non-reef ability of another sea card |
| 548 | 7 | 1A | 1 | 1 rock | sea, Europe | 2 | | next other animal this turn may miss 1 condition; tuck 1 hand card for 2 appeal |
| 549 | 9 | 3A | 2 | 1 research; 1 rock | sea, Europe | 5 | | next other animal this turn may miss 1 condition |
| 550 | 10 | 3A | 2 | 3 reputation | sea, Europe | 6 | | as 543 with up to 2 cards |
| 551 | 23 | 4A | 3 or reptile house 3 | | sea, reptile, Europe | 8 | | reveal X deck cards (X = sea + reptile icons), keep 1 sponsor; also the marketing effect (see glossary) |
| 552 | 17 | 3A | 2 or reptile house 2 | | sea, reptile, Americas | 6 | | as 551, no marketing |
| 553 | 15 | 1A | 1 | | sea, grazer, Americas | 5 | | draw 1 final card, discard 1 |
| 554 | 18 | 3 (water, rock) | 2 | upgraded Animals card | sea, bird, Africa | 6, rep 1 | | draw 2 finals, discard 2 |
| 555 | 18 | 3 (rock) | | 1 research | primate, Asia | 6, cons 1 | | take 1 hand card or 5 money from the appeal leader (solo: draw 1) |
| 556 | 15 | 3 (rock) | | | bear, predator, Europe | 5, rep 1 | | Association card to slot 1 or 5 after the action |
| 557 | 7 | petting yard 1 | | | petting | 0 | | +3 appeal per petting icon |
| 558 | 16 | 4 (rock) | | 1 partner university | primate, Americas | 6, cons 1 | | reveal until a primate icon, take it, rest under the deck |
| 559 | 17 | 3 (rock) | | | primate, Africa | 7 | | as 558; and advance break 2, gain 2 money |
| 560 | 12 | 3 (water, rock) or big aviary 1 | | | bird, Oceania | 6 | | reveal 2, keep 1 animal |

### New sponsors (265-280): level; need; now / always / income / end
| No | Lvl | Need | Icons | Effect |
|---|---|---|---|---|
| 265 | 4 | 1 kiosk | | now 1 free kiosk; each break 1 money per kiosk in **other** zoos; end 5 kiosks: 1 cons |
| 266 | 4 | | sea (wave) | each sea icon played into any zoo: 3 money |
| 267 | 5 | max 25 appeal | predator | now 1/4/7 kiosks+pavilions: 1/3/5 appeal; end 1 cons per kiosk with 3 empty spaces beside it, max 3 |
| 268 | 5 | | Europe | now X-tokens 2/5/10 for 1/3/5 Europe icons; each Europe icon you add: mark 1 display animal after the action; end 3 donations: 1 cons |
| 269 | 5 | | Oceania | each Oceania icon you add: one standard enclosure +1 size free, or 2 appeal if occupied; end 1 appeal per tucked card, max 5 |
| 270 | 5 | | research, sea (wave) | each sea icon (expedition): either discard a person sponsor from your zoo for 1 cons, or reveal 3, keep 1 sponsor |
| 271 | 5 | | research | unique building: its placement bonuses count twice; end all placement bonuses covered: 1 cons |
| 272 | 5 | upgraded Sponsors | | unique building: your size-3 enclosures with a border space count as size 5; end all border spaces covered: 1 cons |
| 273 | 4 | 1 research | research | donations cost 1 less per research icon; now you may make 1 donation |
| 274 | 3 | | | bear-statue building; each break 1 appeal; 1 appeal printed; end (scored last) 2 appeal per zoo with more appeal |
| 275 | 3 | 6 reputation | petting | each petting icon played into any zoo: 2 money; now you may take 1 petting animal out of the discard pile |
| 276 | 6 | | | each time you build a pavilion: 1 X-token, max 1 per action; now: 1 free pavilion, or 1 appeal per pavilion |
| 277 | 3 | 2 research, 1 sea | research (wave) | 3 reputation |
| 278 | 6 | upgraded Sponsors, 1 Americas, 6 reputation | sea, grazer, primate | building next to 1 water and 1 rock; 1 reputation, 2 cons, 4 appeal |
| 279 | 4 | upgraded Sponsors | | building on 2 water spaces, houses sea animals (2 tokens), wave; 2 appeal; end 3/5 appeal for 1/2 adjacent aquariums |
| 280 | 3 | | | no placement bonuses from now on; move up to 3 buildings; you may build 1 pavilion and 1 kiosk; end map fully covered: 5 appeal |

### New projects
- 133 base project "sea animals": 5 / 4 / 2 sea icons give 5 / 4 / 2 conservation.
- 134-139 plans (predator, bird, reptile, grazer, sea, primate): need 2 icons of the kind; three equal spaces of 2 conservation, each with its own extra:
  a kind-specific bonus, "2 research icons: 1 reputation", or "search the deck for a card of that kind". Card-play bonus: 134-137 one free effect per kind, 138 1 reputation, 139 an action card to slot 1.
  The exact icon on each space: check against the glossary.

### New final cards (012-017): conservation 1 / 2 / 3 / 4 at
- 012 different building shapes: 4 / 6 / 7 / 8.
- 013 one continent you did **not** use for a base project: 3 / 4 / 5 / 6 icons.
- 014 one animal category you did not use for a base project: 3 / 4 / 5 / 6 icons.
- 015 kiosk + pavilion pairs (need not touch): 2 / 3 / 4 / 5.
- 016 conditions printed on your cards: 4 / 7 / 10 / 12.
- 017 1 conservation per continent icon where you have more than the player on your right, partner-zoo icons count double, max 4; solo: draw another card.

### Combined with other boxes
x1 maps and x3 maps play with or without x2 (BOOK of x2 says nothing against it; LIST for the map packs). On map 9 an aquarium across two zones counts twice.
Not public for x2: the exact replaced values of the first printing of 18 cards, aquarium and unique building outlines, university bonuses, alternate cards' exact numbers
(glossary: one host reset the connection, a second showed no text).

## x3 Five Plots (2024): 5 zoo maps. FORUM, LIST
- Adds maps to the choice; no other rule changes; works with or without x2.
- **11 caves:** 3 store slots; a stored hand card does not count to the hand limit, cannot be taken by others, pays 2 money each break. A placement bonus stores a card.
  Rewards at your 1st and again at your 2nd university and partner zoo; fewer workers, some "return a worker" bonuses.
- **12 machine mind:** 4 bonuses each cover the lowest open slot number; a card's strength is the next open number (3 is skipped); all four: slots 1-2 give 3, slots 4-5 give 6.
  Two come from the 2nd university / 3rd worker, two lie far apart on the map. A project bonus takes all display animals.
- **13 drawing board:** 4 segments meeting in the middle, start with an enclosure in the centre; each full segment pays at once and every break; a project bonus gives "remove an empty enclosure, money back" now and as income.
- **14 lagoon:** sponsor map: bonuses search the deck for sponsors; a project bonus plays a sponsor free.
- **15 tournament map:** after the top project reward is taken, discard a card to raise an action's strength. Harder than maps A and 0.
- Not public: every board's spaces and left edge, the exact numbers of the abilities.

## x4 Guest Cards (2024): 2 promo cards. LIST
- Petting animal: cost 7, petting yard, +3 appeal per petting icon, +2 more if the petting yard touches water.
- Person sponsor, level 5: now find a person sponsor; each person sponsor played into any zoo: 2 money and 1 appeal; end 5 person sponsors: 1 cons.
- Both are shuffled into the zoo deck. No other change. Card numbers: not public.

## x5 Game Hall (2026): 1 promo unique building with its sponsor card. LIST
- Function, numbers and set-up: not public (searched: web search, the 2026 accessory project's updates).

## x6 Redrawn Maps (2026): rebalanced zoo maps first played in an online version, printed with a 2026 accessory set. LIST
- Would replace the drawing of some maps. Which maps and what changes: not public.
