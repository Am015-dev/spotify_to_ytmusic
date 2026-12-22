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
- Roster: 170 birds (`gen-data.py`), names and pictures our own; what the cards do and cost is counted below against the published deck.
- Goals: 8 double-sided tiles (16 goals); both goal boards (race, or 1 point per item up to 5) in the quick-game options.
- Bonus cards: 26 original ones with tiered or per-bird scoring.
- Rival Flock (solo), the original solo structure (F1, 20 Nov 2026): 10 action cards (+1 expert card on hard), 4 round sections each,
  one card per turn, only the current round's section counts; one card leaves after each of rounds 1-3; you always go first. Play = the
  highest tray bird that fits its bonus card (face up) or a hidden deck bird; draw = discard the whole tray, keep a hidden bird; food =
  first face of the card's key found in the feeder, remove every die of it; eggs = 1 point each; goal count = base value + cubes
  (birds-in-a-row goal capped at 5); a pink icon fires all your pink powers; hidden birds 3/4/5 points (easy/normal/hard); its bonus card
  scores nothing; tie = it has 2 leftover food. Base values follow the published table; card faces are this game's own (without extra goal cubes, except the expert card).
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

## The deck counted, 22 Dec 2026 (second pass): published / before / now
Sources: a players' card table linked from the publisher's fan page (170 base cards; its 10 starter-pack cards are marked there and left out) and the rulebook appendix, which lists every
power with its cards. The two agree on the 170. `tests/deck-mix.js` keeps the count. Each of our birds carries the line of one published card (habitats, food, points, nest, eggs,
power); the name, picture and exact wing width (inside the same size class: 30, 50, 65, 75, 100 cm) are ours. The match was made by size, home, food and nest, so the pictures still fit.

| kind of power | published | ours before | ours now |
|---|---|---|---|
| no power (`none`) | 6 | 8 | 6 |
| all draw 1 from the deck (`allDraw`) | 4 | 1 | 4 |
| all gain 1 food (`allFood`) | 5 | 2 | 5 |
| all lay 1 on a nest type, you 1 more on another bird (`layAll`) | 3 | 4 | 3 |
| store 1 seed (`cacheS`) | 5 | 6 | 5 |
| seed from the feeder, keep it or store it (`cacheF`) | 6 | 2 | 6 |
| egg from another bird for food (`eggFood`) | 5 | 5 | 5 |
| any egg for 2 cards (`trade`) | 2 | 1 | 2 |
| pay a food, tuck 2 from the deck (`payTuck`) | 5 | 3 | 5 |
| draw 1 (tray or deck) (`draw1`) | 1 | 6 | 1 |
| draw, discard 1 at the end of the turn (`sift`) | 7 | 4 | 7 |
| all take 1 die, you say who starts (`share`) | 2 | 3 | 2 |
| food from the supply (`gainS`) | 4 | 1 | 4 |
| food from the feeder (one or a choice of two) (`gainF`) | 4 | 14 | 4 |
| move the last bird of a row (`roam`) | 8 | 4 | 8 |
| lay 1 on any bird (`layAny`) | 4 | 4 | 4 |
| lay 1 on this bird (`laySelf`) | 3 | 10 | 3 |
| peek at the deck, tuck if small enough (`hunt`) | 10 | 7 | 10 |
| roll the dice outside the feeder, store (`huntDie`) | 12 | 9 | 12 |
| fewest birds in a habitat gain (`fewest`) | 3 | 4 | 3 |
| repeat a power in the row (or a hunt only) (`echo`) | 3 | 2 | 3 |
| trade 1 food (`swap`) | 1 | 2 | 1 |
| tuck from hand, draw 1 (`tuckDraw`) | 9 | 9 | 9 |
| tuck from hand, lay 1 here (`tuckEgg`) | 6 | 4 | 6 |
| tuck from hand, gain food (one or a choice of two) (`tuckFood`) | 4 | 1 | 4 |
| pink: a rival plays in a habitat, gain food (`pPlay`) | 2 | 0 | 2 |
| pink: a rival plays in a habitat, tuck from hand (`pTuck`) | 1 | 3 | 1 |
| pink: a rival gathers a rodent, store 1 (`pCache`) | 1 | 0 | 1 |
| pink: a rival lays eggs, lay 1 on another nest of a type (`pEgg`) | 5 | 4 | 5 |
| pink: a rival hunt succeeds, take 1 die (`pHunt`) | 3 | 2 | 3 |
| draw 2 (`wDraw`) | 2 | 5 | 2 |
| 2 bonus cards, keep 1 (`wBonus`) | 15 | 2 | 15 |
| cards for all, you get 2 (`wFan`) | 1 | 0 | 1 |
| gain 3 of a food (`wFood`) | 2 | 3 | 2 |
| gain all of a food in the feeder (`wFeeder`) | 2 | 4 | 2 |
| lay 1 on each nest of a type (`wLayNest`) | 4 | 1 | 4 |
| play a second bird (a named row, or this row) (`wPlay`) | 10 | 2 | 10 |

Invented by us and taken out, because the base game has no such card: pFood 3, flock 8, layNest 4, wLaySelf 1, mimic 4, fan 2, either 4, pickF 2.
The differences inside a kind also went (for example "gain 1 from the feeder" was on 14 birds of every food, now on 4).
Wrong before, right now: a drawn card may come from the tray; the egg for 2 cards may come from this bird too; the second egg of "all lay" goes on a different bird; "eats fish" counts only a
printed fish, not an any-food space; "lay eggs" pinks lay on another bird of a nest type; the scoring steps of 16 bonus cards; the solo rival's goal counts by round.

| count | published | ours now |
|---|---|---|
| colour brown | 116 | 116 |
| colour white | 36 | 36 |
| colour pink | 12 | 12 |
| colour none | 6 | 6 |
| habitats F | 40 | 40 |
| habitats G | 31 | 31 |
| habitats W | 45 | 45 |
| habitats FG | 14 | 14 |
| habitats FW | 2 | 2 |
| habitats GW | 11 | 11 |
| habitats FGW | 27 | 27 |
| nest bowl | 38 | 38 |
| nest cavity | 38 | 38 |
| nest ground | 38 | 38 |
| nest platform | 38 | 38 |
| nest star | 16 | 16 |
| nest none | 2 | 2 |
| egg limit 0 | 2 | 2 |
| egg limit 1 | 12 | 12 |
| egg limit 2 | 64 | 64 |
| egg limit 3 | 44 | 44 |
| egg limit 4 | 31 | 31 |
| egg limit 5 | 13 | 13 |
| egg limit 6 | 4 | 4 |
| points 0 | 6 | 6 |
| points 1 | 12 | 12 |
| points 2 | 20 | 20 |
| points 3 | 33 | 33 |
| points 4 | 33 | 33 |
| points 5 | 34 | 34 |
| points 6 | 12 | 12 |
| points 7 | 7 | 7 |
| points 8 | 8 | 8 |
| points 9 | 5 | 5 |
| food pieces 0 | 3 | 3 |
| food pieces 1 | 50 | 50 |
| food pieces 2 | 67 | 67 |
| food pieces 3 | 50 | 50 |
| food printed grub | 106 | 106 |
| food printed seed | 75 | 75 |
| food printed berry | 37 | 37 |
| food printed fish | 30 | 30 |
| food printed * | 28 | 28 |
| food printed rodent | 25 | 25 |
| wings cm to 30 | 60 | 60 |
| wings cm over 65 | 57 | 57 |
| wings cm under 50 | 97 | 97 |
| wings cm under 75 | 119 | 119 |
| wings cm under 100 | 133 | 133 |

Bonus cards: 26 of 26 with the published condition and steps. Two of ours had no published twin ("stores food", "needs exactly 1 food") and became "at least 1 egg" and "hunting power".
Name cards: colour 57 birds (published 58), plant 36 (body part 40), sky 21 (person 19), place 35 (geography 37); the word groups are ours. Goals: 16 on 8 tiles, same pairs.
Ours: names, words, pictures, the solo rival's action cards. The published appendix text says "gain 2" for the "plays a bird in a habitat" food power, the card table says 1; we use 1.
Not verified: the solo rival's real action cards. The trade of a row comes after its gain, and every power is offered (logic-test R170-R178).

## The add-on boxes

What each box changes: EXPANSION-RULES.md; what is in: coverage.json; one test per rule: tests/box-rules.js. Ours, not read anywhere: which two goals share a tile, the solo goal counts after round 1 of box x1, and how much nectar the solo rival spends each round (3, 4 or 5 lie in each row from the start by level, one more where no goal cube lies).

## Gate A, 22 Dec 2026, first pass (replaced by the count above where they differ)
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
