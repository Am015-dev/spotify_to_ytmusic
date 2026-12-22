# Rules audit A (22 Dec 2026, read only)

How it was made: `engine.js` and `data.js` of each game were read, then compared with public rule texts, setup sheets and card lists.
"Miss" = how much a regular player of the real game misses it: core, some, small. Paths are inside `games-src/`.
"From memory" = I know the published value but found no public page that prints it; check a physical copy before changing it.

## 1. via-tessera

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| Starting hand: 7 cards = Herald, Builder, TWO Governors, Trader, Envoy, Patron. The Settler is a market card (costs 1 grain). Source: the publisher's solo add-on prints its 7 free starting cards, two Governors among them, and shows the Settler with a price; the publisher's product page says two Governors too (seen in a search summary) | one Governor + a free Settler for each player: `via-tessera/src/data.js:47` START_HAND (the line `VTD.START_HAND.push(mk('colo', ...))`, changed on 24 Nov) | core: the opening is a different game. The second harvest per hand is gone, everybody gets new carts for free and one more colonist-scoring card, one less region-scoring card | replace the pushed Settler by `mk('pref', 'sickle', {}, 0)`; correct `RULES-CHECKLIST.md`, rules page, lessons and the computer's opening |
| 2 to 5 players | 2 only: `via-tessera/src/engine.js:23` newGame `np: 2`, market decks `[I, II]` in `src/data.js` DECK_STACKS | core for groups: 3-5 players and decks III-V (15 of the 30 market cards) never appear | add decks III-V and seats 3-5 |
| Two boards: the large sea map for 3-5 players, a smaller, tighter map for 2-4 | the large map, used with 2 players | core: with 2 players on the 3-5 map there is little fight for lines and cities | say it on the rules page now; build the small map (11 regions) as the 2-player table |
| City token mix per letter | guessed: `src/data.js` TOKENS | small | check against a photo of the tokens |
| Coin side of the region markers | guessed (brick 1, grain 1, tools 2, wine 2, cloth 1): `src/data.js` BONUS_COIN | small | check against a photo |
| First-game option: score after the first Herald, 2 / 1 coins | left out | small | optional switch |

Matches the rulebook text: Builder steps and costs, Governor both halves and the doubled bonus, Trader 3 / 5 coins and two kinds, Patron with the slot extras (none, 1 any, 1 any, 1 cloth, 1 cloth, any + cloth, 2 cloth), Censor, Envoy, Settler, Herald, 12 storage spaces, start goods and coins, end by 15 houses or the last card, the 7-point card, all patrons, the tie rule, 7 cards on display, printed costs of the cards that can be seen in the setup sheet.
Not verified: which cards are in deck II, and that decks I and II hold exactly 15; the exact line network.

One rules summary on the web lists the Settler as a starting card, as ours does; it is machine-made and the publisher's own cards contradict it.

**Verdict: not yet the real game: wrong starting hand, 2 players only, 15 of 30 market cards, and the big map for 2. The actions themselves are right.**

## 2. twin-thrones

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 73 cards (23 / 23 / 20 / 7), 12 wonders, 10 tokens, costs, points, chains | all present; every line of `twin-thrones/src/data.js` agrees with the published list as I know it (from memory, line by line) | none | none |
| Pay for a missing good at 2 + rival's output, 7 wonders at most, tracks, instant wins, 3 layouts | `twin-thrones/src/engine.js` unitPrice, apply, milMove, checkSci, LAYOUT | none | none |
| Two published expansions (gods; senate) | not in, and the rules page does not say so | some, only for owners of the expansions | one line on the rules page |

Not verified: a page that prints all costs; the comparison is from memory plus the earlier audit in `twin-thrones/RULES-AUDIT.md`.

**Verdict: faithful (base game).**

## 3. onyx-atelier

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| Gold may be spent even if you hold the gem | always pays gems first, gold only for what is missing: `onyx-atelier/src/engine.js:59` price() | small | offer "pay with gold instead" in the buy window; the note "never better" is not always true (gold spent goes back in the bag, gems kept stay) |
| Refill path: printed spiral | direction guessed, `src/data.js` SPIRAL | small (tokens are random) | none |

Matches: 25 tokens (4 x 5, 2 pearls, 3 gold), 3 privileges and who gets them, lines of 1-3, 67 cards 30 / 24 / 13 with 5 / 4 / 3 on show, 4 royal cards at 3 and 6 crowns, 3 reserved cards, 10-token limit, all five powers, the three ways to win.
Not verified: costs of the single cards (no public page with a readable full list).

**Verdict: faithful.**

## 4. sunglaze

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 100 tiles, 5 / 7 / 9 displays, floor -1 -1 -2 -2 -2 -3 -3, +2 / +7 / +10, tie by rows | same: `src/data.js`, `src/engine.js` of the game folder | none | none |
| Grey wall side; joker tiles | both in as switches, off at the start | small | bring them in through the journey (already partly) |
| Expansion wall boards, special displays promo | left out, and the rules page says so | small | none |
| Not in the real game: orders, tools, changed end rules | only in the journey and the surprise game, marked as ours on the rules page | none in a quick game | none |

**Verdict: faithful.**

## 5. hollowbough

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| The swap-one-resource card may be used on any card you play | offered only when you cannot pay otherwise: `hollowbough/game/src/engine.js:386` howOptions (`!canPay && ... gavel_marten`) | small | drop the `!canPay` test |
| Pass whenever you do not wish to act | only in Autumn: `hollowbough/game/src/engine.js:249` genMoves | small | none (protects new players) |
| Husband card costs berries (3 in our data) | 3: `hollowbough/game/src/data.js` goodman_vole | small | one look at a physical card; an earlier reviewer remembers 2 |
| The ruins card may replace any construction | not another ruins card: engine.js placeable | small | none |
| Seven or more published expansions | none in; the audit did not find a line about it on the rules page | some | say it on the rules page |

Matches the rulebook text: 128 cards (48 kinds), 11 forest cards with 3 / 4 in play, 4 basic and 16 special events with 4 in play, hands 5-8, seasons, 15 spaces, all effects in the rulebook index, journey 5 / 4 / 3 / 2, solo rival with 3 years, 2-4 players.
Not verified: costs and copies card by card against a printed source (the text of the rulebook does not list them).

**Verdict: faithful (base game).**

## 6. sands-of-qamar

Base game compared with the published rule text and its summary sheet (both read in full).

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 22 djinns, each with a printed value | all 22 powers and their prices are right, but the values are our own numbers ("our own names, point values and numbers"): `ft/src/djinns.js:4` DJINNS. From memory the real ones, in the order of our list: 5, 8, 6, 6, 6, 4, 8, 10, 8, 8, 6, 6, 6, 10, 4, 6, 6, 6, 6, 4, 8, 4; ours: 6, 7, 5, 7, 7, 5, 7, 9, 10, 9, 4, 7, 5, 9, 5, 5, 7, 7, 4, 4, 7, 5 | core: djinns are the heart of the game, and strong end-of-game powers are priced wrongly against weak ones | read the values off one set of cards and put them in the table |
| Coins secret | open; said on the rules page | small | none |
| Bidder who can pay for no free place | takes the cheapest; said on the rules page | small | none |
| Expansion 1: 18 items = 11 precious (6 / 3 / 2 copies) + 7 different magic items | 9 precious (3 / 3 / 3) + 9 magic (6 kinds, 2 / 2 / 2 / 1 / 1 / 1): `ft/src/data.js:33` ITEMS | some | copies 6 / 3 / 2 and one of each magic item |
| Expansion 1: magic ring that takes an item from the discards | missing | some | add the seventh item |
| Expansion 1: lamp takes a face-up djinn or the top one of the deck | face-up only: `ft/src/engine.js:170` itemMoves | small | add the deck choice |
| Expansion 1: blade removes 2 people from one tile | any two tiles: engine.js:188 scimStep | small | keep the first tile for the second removal |
| Expansion 1: talisman moves a camel to any tile without a camel | only to a bare tile: itemMoves uses emptyTile | small | test "no camel, no tent" only |
| Expansion 1: horn refills the row to 9 and lets you order the cards | throws the row away, deals 9 new, no ordering: useItem | some | refill, then ask for the order |
| Expansion 1: the end needs all camels AND the tent placed | last camel alone ends it: engine.js:113 claimTile `p.camels===0`; placing the tent last does not trigger the end | some | test `camels===0 && !tent` in both branches |
| Expansion 1: its two djinns give +3 per precious item, +2 per Crafter | +4 and +3: `ft/src/djinns.js:2` DJN jawhar, sana | small | change the two numbers |
| Expansion 2: whim cards | left out; said on the rules page | some, for owners of that expansion | build them or leave the note |

Base rules match: 30 tiles (12 blue, 18 red), 90 people 16 / 20 / 18 / 18 / 18, 54 cards with 18 wild helpers, 12 palms, 10 palaces, 50 coins, 11 / 8 camels, two markers with 2 players, bidding and the pushed zeros, movement, claiming, all tribes, all tiles, set prices, end and scoring.
The rules notes say "the djinns, goods, tiles and item values are original to this game": true only for the djinn and item values; the rest is the published game.
Not verified: values of the single tiles and copies per kind of good (from memory they are right); expansion 2 tile values; the mini-expansion with thieves; the 3 promos.

**Verdict: the base rules are faithful, the djinn values are not. Small to medium gaps; expansion 1 is a loose version.**

## 7. cauldron-fair

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| Second side of every pot: a row of test tubes with its own droplet; each droplet step may go to the pot or to the tubes. This is in the base box | not built: `cauldron-fair/rules-notes.md` "Not built"; nothing on it was found in the page files | core: regular players nearly always use this side | build it. The row is readable in the rule book: empty, ruby, 1 point, blue 1, 2 points, black 1, 2 points, red 2, 3 points, purple 1, 3 points, yellow 4, 4 points |
| Green book, set 3: 4-chip costs 21; "last chip moves by the sum of the greens" (the newer printing: double the greens) | 18: `cauldron-fair/src/data.js:40` BOOKS.G[3] | small | 21 (two public prints say so) |
| Blue book, set 4: 4-chip | 20; the picture says 20, the text 19 | none | none |
| Chip supply | 22 orange, 17 purple, 17 black...: data.js SUPPLY; the current rule book lists other numbers (20 orange; two kinds of 15 and 18) | small | recount from the picture on page 1 of the current rule book |
| Bonus die, sixth face | guessed as a second "1 point": data.js DIE | small | look at one die |
| Fortune cards on the last day | five cards are skipped or simplified on day 9: `cauldron-fair/src/engine.js:108` purple() | small | none (no effect on play) |
| Expansions (fifth player, witches, new books; the second one) | not in | some, for their owners | later; say it on the rules page |

Matches the rule text: 9 rounds, start bag and ruby, limit 7, flask, rats, phases A to F, point-or-shop after an explosion, 1 or 2 chips of different colours, books in rounds 1 / 2 / 3, white chip in round 6, "Stir!", 5 coins or 2 rubies for a point, tie rule, every power of all four sets, both black pages.
Not verified: the texts of the 24 fortune cards; the values printed along the pot.

**Verdict: small gaps, with one core omission (the tube side).**

## 8. rampart-and-vine

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 72 base tiles, 12 river, 18 + 24 in the two expansions | exactly these, shapes counted one by one: `carc/game/src/data.js` | none | none |
| Current box: gardens on 8 tiles and an abbot for each player | gardens are drawn only; no abbot: `carc/game/rules-notes.md` "Not included" | some | add the abbot: may stand on a garden or priory, may be taken back early for its points |
| Start player free choice, 2-5 (6 with the first expansion) | seat 1 always starts: `carc/game/src/engine.js:42` newGame `G.cur={p:G.np-1}` | small | draw the start player |
| Other published expansions | not in | small | none |

Matches: 7 followers, placement and matching, one figure per free feature, scoring of roads, towns with banners, priories, fields at 3 per finished town, ties score in full, taverns and basilicas (2 and 3 per tile, nothing if unfinished), big follower counts 2, builder's extra turn, pig, goods majority 10, river without a U-turn.
Not verified: field details of single expansion tiles.

**Verdict: faithful.**

## 9. short-fuse

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 70 wires (48 / 11 / 11), 12 + 6 equipment cards, 5 + 4 crew cards, 26 + 12 tokens, 66 missions, 12 restrictions, 10 challenges | all in: `short-fuse/game/src/data.js` WIRES, EQUIP, CHARS, MISSION_SETUP, CONSTRAINTS, CHALLENGES | none | none |
| Stands 2+2 / 2+1+1 / 1 each, equipment = players, dial = players, opening token, dual cut, solo cut (2 or 4), reveal reds, yellow wires, twin probe, unlock after 2 wires | same: `short-fuse/game/src/engine.js` stCount, newGame | none | none |
| No such rule | four full rounds without progress end the job; a hand with no legal cut explodes: engine.js:199 checkStuck; told on the rules page | small | none |
| No such rule | story chapters may shorten the fuse, take equipment away or give extra tokens: engine.js `o.twist`, `o.clues` | none in a free job | keep it named on the chapter card |
| Later add-ons (professional kit, extra missions) | not in | small | none |

Not verified: rules of missions 9-66, equipment texts and later cards (sold in sealed boxes; I found no public text). `short-fuse/game/RULES-AUDIT.md` compared them with scans and lists 12 open readings.

**Verdict: faithful.**

## 10. meadowfold

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 120 tokens 23 / 23 / 21 / 19 / 19 / 15, 5 spaces of 3, 32 animal cards, 10 spirit cards, 2 board sides, 1-4 players | same: `meadowfold/src/data.js`, `meadowfold/src/engine.js` newGame | none | none |
| Spirit cards and board side B, "after several games" | both in the start options, off at first: `meadowfold/src/ui.js` setup | small | the journey may bring them in |
| 75 cubes | not counted | none | none |

Matches the rule book point by point: stacking, habitats, 4-card limit, refill, both ends, equal turns, tie by cubes, all six land scores, river (15, then +4), islands, solo with 3 spaces and the sun table.
Not verified: the pattern and points of each single card; the shape of side B.

**Verdict: faithful.**

## 11. wildmark

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| Normal setup: one of FOUR scoring cards drawn at random for each animal; the A cards are advised for the first game only | A cards always; B, C, D behind "Variant cards", off: `wildmark/src/ui.js:80` setup and newGame. Switched on, the A cards never come (`'abcd'[1 + ...]`), so a real mix of A to D cannot be played | core: a regular player sees the beginner game for ever | make "random, A to D" the standard after the first game: `'abcd'[Math.floor(Math.random() * 4)]` |
| Line of sight between hawks is stopped only by another hawk | stopped by the first empty space: `wildmark/src/cards.js:18` sight() `if (!env[kk]) break` | some (hawk cards B, C, D score too little) | skip empty spaces, stop only at a hawk or the edge of the map |
| Salmon card D scores each run; the text gives no smallest length | only runs of 3 or more: cards.js scoreX | small | look at the printed card; keep it if the card says 3 |
| 85 tiles and 5 starters with fixed animals | right numbers and terrains, own animals: `wildmark/src/data.js:17`; said on the rules page | some (which animals live in which land is part of planning) | copy the real distribution from one set |
| Family and intermediate card (groups of any shape) | missing | some (it is the way to play with children) | one more card choice, small table |
| 15 scenarios, 25 goals of the normal game, 10 rule limits, trail of progress | missing; our journey is something else | some | use the 15 scenarios as stops of the journey |
| Tile and token may be placed in any order | tile first: `wildmark/src/engine.js` apply | none | none |

Matches the rule book: 100 tokens, 25 nature tokens, 43 / 63 / 83 tiles, 20 turns, wipes of 4 and 3, both uses of a nature token, no sliding of the market, areas and bonuses for 1 to 4 players, tie rule, solo removal.
Not verified: point tables of cards B to D against the printed cards (from memory they are right).

**Verdict: small gaps in the rules, but the normal game cannot be started, only the beginner one.**

## 12. stitchwise

| Real rule or count | Ours (file:line) | Miss | Fix |
|---|---|---|---|
| 33 patches with cost, time, income and shape | all 33: `stitchwise/src/data.js`; from memory each one is right, also the two that the notes call unconfirmed | none | none |
| 53 steps, 9 income steps, 5 leather patches, 5 coins, 7x7 bonus of 7, -2 per empty square, tie to the first who reached the end | same: `stitchwise/src/engine.js` | none | the notes call the tie rule a guess; from memory it is the printed rule |

Not verified: no public rule book was fetched for this one, the check is from memory of the game.

**Verdict: faithful.**

## Order of work (worst first)

1. via-tessera: two Governors in the starting hand (one line), then decks III-V, 3-5 players and the small map.
2. wildmark: random cards A to D as the normal game, line of sight, then family card and scenarios.
3. sands-of-qamar: printed djinn values, then the item list and end rule of expansion 1.
4. cauldron-fair: the tube side of the pot.
5. Rules pages: name every published part that is left out. I found no such line for via-tessera, twin-thrones, hollowbough, cauldron-fair and rampart-and-vine (text search, not read in the browser).
