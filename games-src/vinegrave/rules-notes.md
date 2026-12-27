# Vinegrave rules notes (own words)

A deck-building and worker-placement expedition for 1 to 4, 5 rounds. The published game's name is deliberately not written here.
Sources, 22 Dec 2026, facts only: the publisher's rule book (public PDF, text and its pictures of board, tiles and cards), a public online
rules page with one full board side and all helper tiles, a rules FAQ, a scoring page, two strategy articles (value of goods, openings).
Structure, costs and numbers follow them; names, words and pictures are ours. `logic-test.js` holds one test per rule (100), with the published numbers.

## Real / ours before / fix
| Rule, part or sign | Real | Ours until 22 Dec | Now |
|---|---|---|---|
| Starting cards | coin and compass cards are FREE actions, sign Jeep or Boat | main action, sign Boot | as real |
| Free-action cards | some items, sign on the card | none | 10 of 40 items free, plus the 4 starting cards |
| Camps | 2 coins / 2 compasses / 2 tablets / 1 arrowhead / use up a card for a jewel; one Boot each | 1 to 2 small goods, Boot, Boat or Jeep | as real |
| Second space of a camp | two Boots; all 5 with 4 players, 2 with 3, none with 2 | none | as real |
| What Play starts | the first side of the board, 5 rounds, 2 explorers, 5 cards | same | same; the second side is a choice before the game ("Rivals and island") |
| What the first game starts | - | a table with ruins, stall, guardians and four of six ways to score hidden until rounds 2 and 3 | the same full table and all moves from the first second; a round only decides what is explained |
| Hidden places | 8 level 1, 4 level 2; the travel signs differ on the two sides | 8 and 4, but with the signs of the second side on the first (found 22 Dec, evening) | each side its own signs, read from sharp pictures of both sides |
| Idols | lie face up on the hidden places, deep ones hold a second face down | random gift after the discovery | as real; the gift is seen before you go |
| Order of a discovery | pay, idol and gift, place, guardian | same | same |
| Guardians | 15; goods, trip signs, two of them also a used-up hand card; 5 points | 15; goods only | all 15 with the published price |
| Guardian gifts | once: a trip sign (8), drop a card (5), draw a card, one step up | big gifts (a jewel, a free climb) | all 15 as real |
| Trip signs from other sources | gifts, helpers, cards with two signs, 2 coins = Plane | cards and coins | as real; signs last until the end of the turn |
| Who picks the cards for a trip | the player | the game | the game proposes, a touch on a hand card changes it |
| Empty shrines | 1, 2, 3, 4 | 1, 1, 1, 2 | as real |
| Shrine gifts | coin into jewel / arrowhead / 2 tablets / coin and compass / a card | 3 coins / 3 compasses / ... | as real |
| Helpers | 12, silver and gold, 3 stacks of 4, two seats, once a round | none | as real; all 12 have the published skills (the 12th brings 1 compass, gold 2: ours was right) |
| Hire and train | notebook steps 1 and 2 hire, 3 and 4 train and wake | - | as real |
| The climb | 7 steps and the temple, branching, each bridge its price | one path, own prices | bridges, prices, points and effects of both published sides |
| Step effects | different for magnifier and notebook | same for both | as read from the board |
| Extras for the first | 18 random tiles: coin, compass, tablet, draw, drop, one step up, three of each; one per stone, one per player in the temple | fixed on 4 steps | as real |
| Temple by arrival | 23, 21, 20, 19 | 10, 8, 6, 4 | as real |
| Temple tiles | 2, 6, 11 from three prices (coin + 2 tablets / jewel / compass + arrowhead) | 6 and 11, own prices | as real |
| Items and artifacts | 40 and 35; price 1 to 4, points 1 to 3; artifacts show a Plane | price 1 to 5, points 0 to 4, any sign | every card has the published price, points, signs and effect |
| Moon marker, sliding row | gap closes towards the marker, new card at the far end; two cards beside it leave | cards replaced in place | as real |
| Exile | hand or play area, also a fear tile | same, without the tile | as real |
| Hand when you pass | keep or lay down each card | always kept | your choice |
| Deck | never shuffled inside a round | played cards came back when it ran out | as real |
| Fear | 19 cards, -1, one Boot; tile -2 | same | same |
| Tie | first in the temple, then the higher climb | same | same |
| Alone | crew of 10 tiles, 5 block by goods, 5 act, level 0 to 5 bold ones; an arrow on the next tile settles ties; the Discover tile says level and guardian for each round | own deck of 8 | as real, read from the printed tiles on 22 Dec, late: ruins in rounds 1 to 3 (was 1 and 2), guardians in 1 and 3 (calm) or 2 and 4 (bold), all six levels on the title |
| Who starts | the table decides | the person | drawn in a normal game; the first game, the lessons and the journey still start with the person |

## Cards, places, guardians, idols, extras: read one by one, 22 Dec, night
- Source: the public table-top data files (price, points, trip signs of all 75 cards) and the open card pictures they link to, all sharp enough to read. Nothing was copied but
  the function. `card-test.js` holds the published values under neutral numbers (i01 to i40, a01 to a35, g01 to g15, r01 to r10, d01 to d06), typed from the pictures and not from our data;
  `node card-test.js <folder of the data files>` compares price, points and signs with the files too. 187 comparisons, 0 differences, and one test for each kind of effect.
- **Values we could not find (pub:0): none.** The owner need not photograph any card.
- Three things were printed again with other values in later boxes. We use the ones of the first box: artifact a29 costs 3 (later 4), ruin r04 gives 2 compasses or an item
  (later also a coin), the digger gives 2 coins (later a coin and a Boot).
- Our reading, where the picture leaves room: an idol taken out of its shrine always frees the last filled shrine (worth most, so never worse for the player). When you buy an artifact whose
  use costs something (a coin, a compass, a Dread card), you are asked; all others work at once. "Pass to get more" asks which cards you keep, like a normal pass.

## Still ours, honestly
- Names, words, pictures. Left out: the expansions.

## Read from sharp pictures of both board sides and the rule book text, 22 Dec, evening
- Corrected on the first side: travel signs of 6 ruins; the right bridge to step 6 costs 2 tablets and an arrowhead (was 1); step 6 gives the magnifier a card (was a coin); step 7 lets the
  notebook beat a guardian for nothing (was a card); notebook points 0, 1, 2, 4, 6, 8, 10 (were 0, 1, 2, 4, 7, 10, 14); extras on step 7 only with 3 or more players. `logic-test.js` held the wrong
  numbers too: A12, I1 and I4 now hold the printed ones.
- The second side, "far shore": all numbers in `data.js` BOARDS[2], rules N1 to N8. One idol outside a shrine is the price of step 4, where a lost explorer joins as a tired helper.
- Seven cards look at a stack and choose (P1 to P7): Field Radio, Dig Permit, World Seed, Rain Drum, Stone Heart, Glyph Stone, Old Codex. Card count and names unchanged.
- UNSURE: what a rescue does when you already hold two helpers. It cannot happen: that side hires only one other.

## Balance (`node balance.js 80`, 22 Dec 2026, night, with the published cards; two players, seats alternate, the opponent is always Normal)
Goals: random legal play under 10 %, always following the lamp under 60 %, the three plans within 15 points of each other, scores of the real game (60 to 70).
| Plays against Normal | near shore: wins, points | far shore: wins, points |
|---|---|---|
| random legal moves | 0 %, 18 | 0 %, 18 |
| always the lamp's plan | 36 %, 56 | 49 %, 52 |
| research first | 55 %, 58 | 59 %, 51 |
| explore and fight | 50 %, 57 | 46 %, 52 |
| strong cards | 44 %, 55 | 44 %, 51 |
| Easy | 23 %, 48 | not run |
| Hard (40 games) | 63 %, 65 | not run |

Scores fell from about 65 to 57: our invented cards gave more goods than the published ones. The far shore's 52 is under the 55 the script asks for. 13 other sets of weights for the computer were tried
(80 games each): none was clearly better, so they stayed.

First game (`node first-test.js`, 200 games): a careful beginner who never plans a chain wins 56 %, 44 to 43 points.

What it does not prove: the plans are the same thinker with other tastes, not three people. The computer buys more cards (about 14) than we would expect of people. With 90 games a row, 5 points either way are chance.
A rival's shown wish ("wants to go here") comes true in the same round in 57 % of the cases; the rest is me taking the place, or the plan changing.

## First game by hand on the final table, 22 Dec, evening, phone, by taps, rule book beside it
- Plan: ruins, then guardians. 6 idols, 4 guardians, 2 helpers, step 4. 50 points against 75: lost, although I led until round 3. Tamsin made 27 points in the last round (temple, 6 cards).
  The same deal played 60 times by the simulated beginner was fair on average, but this rival's scores were spread too wide (up to 92). She now has steadier scores: heavy defeats 4 % instead of 14 %.
- Found on the way and fixed: the gifts in the "found" card had lost their form, three lines of rival news on the phone, stretched tokens in the guardian slip, "You choose" without saying what.

## Two whole games played by hand earlier on 22 Dec (old board values)
- Phone 402x724, first game against Easy, plan "climb first": temple in round 4 (idol to jewel to guardian, a helper trained to gold gave the last jewel), an 11 point tile in the last round. 68 when I passed against 42; I did not wait for her last moves (45 and counting).
- Laptop 2048x1085 against Normal, plan "explore and fight": took the ruin Tamsin wanted in round 1, 5 guardians and 6 idols, but only 9 points of cards and step 4. Lost 57 to 74: she stood at 41 when I had 55, and made 33 points during my last turns and after I passed, mostly with the climb and cards.
  Found on the way and fixed: "Do it all" spent an idol without saying that its shrine loses points; 20 rival moves in 9 seconds.

## Box x4 (leaders, two climbs, red moon), 22 Dec 2026
- Source: scans of the real pieces; every new card, tile, leader deck and climb carries the published numbers and effect. Rules and tests: `node x4-test.js --md` (145). Corner cases that the pieces do not settle are decided in the comments of `src/data-x4.js`.
- Balance with leaders on both sides, 40 games a leader against another one drawn, both played by Normal: Marshal 50 %, Hawker 60 %, Patron 45 % (error 8 either way); the other three: see the report REVIEWS/publish/vinegrave-complete.md.
- One rule of the base game was wrong and is fixed: an effect with two parts could not be used when only the second part was impossible (the gold tablet helper). Test H8b.

## Box x7 (night and day temples), 23 Dec 2026
- Source: the rule book, and rewards, prices and points read from public pictures of the two boards and all pieces. Tests: `node x7-test.js` (N = night, D = day, S = alone).
- Read from the picture, the book does not say it in words: a bridge that touches two stones serves both; normal tablets are paid before dark ones; an idol lying face down in a passage gives no gift.
- One source only (tile backs in a table-top mod, which disagrees with the printed tiles for some others): the arrow on the back of the two extra crew tiles (night left, day right). Ours, no public source: a crew that stands at the top of the day climb takes a temple tile worth 5.
