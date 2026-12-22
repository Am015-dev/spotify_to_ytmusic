# Perch & Plume: rules notes (own words)

A bird-collecting engine-building card game for 1-5 players (solo against an automa-style rival). Base game only.

## Confirmed (implemented and tested in rules-test.js)
- 4 rounds; action cubes per player 8, 7, 6, 5. One action per turn.
- Actions: play a bird, or use a habitat row: forest = gain food from the dice feeder, grassland = lay eggs, wetland = draw cards
  (tray of 3 face-up or the deck).
- Row strength by birds already in that row (0..5): forest 1,1,2,2,3,3 food; grassland 2,2,3,3,4,4 eggs; wetland 1,1,2,2,3,3 cards.
  Spaces 1, 3, 5 (one, three or five birds in the row) add an optional trade: forest discard a card for +1 food,
  grassland pay 1 food for +1 egg, wetland pay 1 egg for +1 card.
- After the row action, every brown power in that row fires, from the rightmost bird to the leftmost.
- Playing a bird: leftmost empty space of a habitat the bird lives in; food cost (specific, either/or, or wild); any 2 food pay for
  1 required food; egg cost by column 0, 1, 1, 2, 2.
- White powers fire once when played; pink powers fire once between your turns when another player does the matching thing.
- Birdfeeder: 5 dice, faces grub, seed, fish, berry, rodent, grub/seed. Empty feeder: roll all 5. All dice the same face: you may reroll all.
- Tray refills at the end of each turn; at the end of a round it is cleared and refilled; first player passes left.
- End-of-round goal: placements 1st/2nd/3rd = 4/1/0, 5/2/1, 6/3/2, 7/4/3; ties add the tied places and split rounded down; 0 items scores nothing.
- Setup: 5 birds, 1 of each food, 2 bonus cards; keep any mix of birds and food that totals 5, keep 1 bonus card.
- Final score: bird points + bonus cards + round goals + 1 per egg + 1 per cached food + 1 per tucked card. Tie: most leftover food.

## Guessed / simplified (say so to the owner)
- Roster: 170 original birds: 120 built from 40 species types and 50 more, one species each (`gen-data.py`); costs 1-3 food, points 0-9, egg limits 1-6, wing sizes,
  nests (bowl, cavity, ground, platform, star = any). Powers come from 41 kinds; every card is our own design, not a copy of a published card.
- Goals: 8 double-sided tiles (16 goals); both goal boards (race, or 1 point per item up to 5) in the quick-game options.
- Bonus cards: 26 original ones with tiered or per-bird scoring.
- Rival Flock (solo), the original solo structure (F1, 20 Nov 2026): 10 action cards (+1 expert card on hard), 4 round sections each,
  one card per turn, only the current round's section counts; one card leaves after each of rounds 1-3; you always go first. Play = the
  highest tray bird that fits its bonus card (face up) or a hidden deck bird; draw = discard the whole tray, keep a hidden bird; food =
  first face of the card's key found in the feeder, remove every die of it; eggs = 1 point each; goal count = base value + cubes
  (birds-in-a-row goal capped at 5); a pink icon fires all your pink powers; hidden birds 3/4/5 points (easy/normal/hard); its bonus card
  scores nothing; tie = it has 2 leftover food. Card faces and base values are this game's own (tuned so a mixed newcomer wins ~half on Easy).
- Brown powers are optional: the game asks when a power also helps others (everyone gains/draws); others fire by themselves.
- Payment and egg sources are chosen by the player at the confirm step: "Pay with" lists the food payments (the first is preselected), "Egg from" lists the own birds holding eggs (the default takes from the fullest nests). The engine accepts both as given.

## Cross-check against the online rulebook (7 Nov 2026)
Sources (read only, nothing copied): the extracted text of the official base rulebook and an online rules summary (URLs not written here because they carry the original title).
| rule | rulebook | ours |
|---|---|---|
| actions per round | 8, 7, 6, 5 cubes | same |
| egg cost to play | column 1 free, columns 2-3: 1 egg, columns 4-5: 2 eggs | same (`EGGCOST`) |
| trades on bonus spaces | forest: discard 1 card for +1 food; grassland: pay 1 food for +1 egg; wetland: discard 1 egg for +1 card; at most 1 | same |
| any 2 food = 1 food | only when playing a bird | same (`payOptions` is used only for playing) |
| tray | refill empty spaces at the end of your turn; at round end discard all 3 and refill | same |
| birdfeeder | empty: reroll all 5; all remaining dice the same face: you may reroll | same |
| green goals | 4/1/0, 5/2/1, 6/3/2, 7/4/3; ties add the places and divide rounded down; 0 items scores nothing | same |
| setup | 5 birds, 5 food (1 each), 2 bonus; keep up to 5 birds discarding 1 food per bird kept; keep 1 bonus | same |
| scoring and tie | birds, bonus, goals, eggs, cached food, tucked cards; tie = most unused food | same |
| row yields per column | shown only in the player-mat art (forest 1,1,2,2,3,3; grassland 2,2,3,3,4,4; wetland 1,1,2,2,3,3, bonus on the 2nd/4th/6th space) | same, from the mat as remembered; not stated in the text |
| roster | 170 birds, 26 bonus cards; costs up to 3 food; points 0-9; egg limits 0-6 | 120 birds and 18 bonus cards (the brief's size); costs 1-3; points 0-9; egg limits 1-6; power colours brown / white / pink and their trigger timing match |

## Gate A, 22 Dec 2026: published / before / now
Our cards are our own designs. We matched the published totals and kinds of effect; no published card list was copied, and we did not compare card by card.
| | published | ours before | ours now | source kind |
|---|---|---|---|---|
| bird cards | 170 | 120 | 170 | publisher page, library packing list (search summaries, 22 Dec) |
| bonus cards | 26 | 18 | 26 | same |
| round goals | 8 double-sided tiles, side by chance | 12 single goals, two of one family barred (our invention) | 8 double tiles, 16 goals, side by chance | rulebook summary |
| kinds of bird power | about 50 (audit's estimate) | 26 | 41 | audit list RULES-AUDIT-B |
| nest bonus cards | count birds with that nest, 4 and 7 points | 1 point per bird that also had an egg | 4 birds 4 points, 6 birds 7 | audit list |
| friendlier goal board | 1 point per item | offered, but the choice was never passed to the game | works, also after Play again | rulebook summary; the limit of 5 is from the audit, not confirmed again |

The 15 new kinds: move (last bird of a row), repeat a power in the row, copy the next player's power, everyone takes a die, fewest birds gain, swap a food,
egg for 1 or 2 food, pay a food to tuck 2, turn up players + 1 cards and pick, draw 2 and discard 1 at the end of the turn, everyone lays on a nest type,
lay on any bird, one of two foods, any 1 die, watch a rival's hunt (pink).

Ours, not published: every bird's name, cost, points, nest, eggs, wings and which power it has; the names of all bonus cards; the word groups of the 4 name cards
(colour, plant, light and weather, landscape); the point steps of the 8 added bonus cards; how the 16 goals are paired on tiles.
Not verified: how many birds of each power colour or nest the published game has; the remaining kinds of power (about 9) are not in.
The solo rival has no birds, food or hand: it is left out of "everyone" and "fewest" powers, removes the best card when cards are picked, and cannot be copied.
