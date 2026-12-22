# Wildmark: The Wild Road

A walk of 20 stops from Rowan's valley to the burnt mountain. The land on the map is dry until its stop is won, then it turns green and its animals move in.
Words `journey-story.json`, stops `campaign.json`, hooks and Pocket's bag `src/campaign.js`, map and backdrops `src/place.js`, figures `src/figures.js`, balance `campsim.js`.

**The question:** why did every animal leave Rowan's valley in one night? Everybody says something else: soup, a ghost, a parade.
**The truth:** they went to look after somebody who was all alone: Hazel, the Ash Warden, whose mountain had burned. Rowan's sister. Rowan once had the road between them shut,
afraid the animals would stay with her. Without a road they got lost in the mist, quarrelled, and were too ashamed to go home or on.
**What changes what I thought:** I believed I was bringing them home. I was building the road: twenty valleys end to end. Up in spring, down in autumn, they belong to nobody.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| Barley, bear | company in the den | afraid of the dark, never says so | slowly, of naps and supper |
| Pocket, fox | that nobody leaves | steals; kept the letter because it was a goodbye | "I heard ..." |
| Tine, elk | to be followed | has never known the way | like a parade |
| Dash, salmon in Bram's bucket (the funny one) | up | forgets everything | "Is this up?" |
| Vesper, hawk (the one who changes) | to be left alone, she says | will not admit she is lonely | three words at a time |

With them: you, Rowan, Pip, Bram and his fence posts, Quill the surveyor, Linnet, Sorrel, Oake, Hazel.

## Laid out early, paid back late
- Two cups on Rowan's table (opening): the second is Hazel's (end). "Boots dry, eyes open": Rowan in the opening, Hazel at stop 20.
- "Somebody paid my father well" for the fence (5): it was Rowan (16, 17). Pocket's scarf full of lint (3, 8, 9): half a letter (after 10), the other half (16).
- "Your valleys are one green line" (14): the road (end). Dash: "We were going up, to somebody" (7): the promise (18).
- **Twist 1**, after stop 10: they did not run from Rowan, they left a letter. **Twist 2**, before and after stop 16: they never arrived, and she is Rowan's sister.
- The hawk card tells Vesper: alone (A), a hawk that sees another (B), lines between hawks (C), pairs with friends in between (D).

## Rules of the stops
Every stop is a full game of 20 turns on the published rules and the published scoring cards: region 1 family, middle and A cards, region 2 brings B, region 3 C, region 4 D.
One new thing per stop. Nobody starts ahead. The bosses have an own way of choosing, said on the card: Bram goes for keystones, Quill for wide land, Oake for bears and forest
(four at the table), Hazel takes the animal you need most.
Easy / Medium / Hard: only how closely the rivals look (`setup.noise`), at stop 11 the points to reach. Two losses: easier game, or go on. Ids of the ten old chapters are kept: an old
save goes on at its place.
**Pocket's bag:** 4 pine cones for a first win, 2 for any other game, also a lost one. They buy hats and scarves for the traveller, on the map and in the scenes. No strength for sale.

## Win rates (`node campsim.js 100`)
The player is a sensible beginner: takes the points the screen shows now, looks a little loosely, plans nothing ahead.

Win rate in percent, 100 games (Easy, Hard) and 200 (Medium, and Easy at stop 7), so read them as about 4 to 5 points either way. Cards: the letter of each animal in this order.

| Stop | Bear, elk, salmon, hawk, fox | Rival | Easy | Medium | Hard |
|---|---|---|---|---|---|
| 1 An Empty Valley | family | Pip | 94 | 83 | 76 |
| 2 The Snoring Cave | middle | Barley | 92 | 80 | 63 |
| 3 The Fox's Bag | AAAAA | Pocket | 94 | 81 | 69 |
| 4 Three at the Spring | AAAAA | Linnet, Pip | 84 | 81 | 65 |
| 5 The Hollowell Fence (boss) | AAAAA | Bram | 92 | 76 | 62 |
| 6 This Way | ABAAA | Tine | 88 | 77 | 66 |
| 7 A Fish in a Bucket | ABBAA | Dash | 92 | 70 | 67 |
| 8 The Quiet Perch | ABBBA | Vesper | 80 | 69 | 61 |
| 9 Two of Everything | ABBBB | Sorrel, Linnet | 80 | 75 | 57 |
| 10 The Quill Survey (boss) | BBBBB | Quill | 74 | 65 | 59 |
| 11 Alone in the Rain | BBBBB | nobody, 82 / 85 / 88 points | 75 | 60 | 35 |
| 12 Family Visit | CBBBB | Barley | 73 | 67 | 55 |
| 13 Nobody in Front | CCBBB | Tine | 70 | 63 | 43 |
| 14 Signals | CCBCB | Vesper, Bram | 64 | 61 | 45 |
| 15 The Council of Rangers (boss) | CCBCB | Oake, Sorrel, Linnet | 73 | 54 | 43 |
| 16 Two Foxes | CCBCD | Pocket | 67 | 51 | 35 |
| 17 Round in Circles | CDBCD | Tine | 66 | 55 | 37 |
| 18 The Last Waterfall | CDDCD | Dash | 66 | 52 | 43 |
| 19 The Last Ridge | CDDDD | Vesper | 64 | 46 | 25 |
| 20 The Ash Warden (boss) | DDDDD | Hazel | 65 | 43 | 24 |

Medium by region: 80, 71, 61, 50. A real beginner may do better or worse than this stand-in: nobody has been watched playing it.

## Where the extra boxes could come in (idea, not built; EXPANSIONS.md)
Region 2, from stop 6: Rare Visitors, one new card per stop (salmon, hawk, fox). Region 3, stop 11: the new tiles, three lands meet on one tile, as the road does. Region 3, stop 13: Waymarks, the
signs the animals followed (they are the "lights" of the way up). Region 4: the harder animal cards E, F, G; stop 19: Far Waymarks. The quick rules fit a stop where time runs out.
