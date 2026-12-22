# Sands of Qamar: rules notes

A browser game for 2 to 5 players, with its expansions. Every name, text and piece of art is our own. The rules and numbers follow the published game; what does not is listed below.

## Components (as in the real game)
- **Board:** 30 tiles, 6×5.
  - Tile set: 5 Hamlets (blue, 5), 4 Shrines at 6 plus one each at 10, 12 and 15 (blue), 6 Oases (red, 8), 8 Bazaar Stalls (red, 6), 4 Grand Bazaars (red, 4).
  - The board is 6×6 with one expansion and 6×7 with both.
- **Meeples:** 16 Advisors, 20 Sages, 18 Traders, 18 Masons, 18 Shadows. Setup puts 3 random meeples on each tile.
- **Goods:** 54 cards.
  - Ivory, Jewels, Gold ×2 each; Papyrus, Silk, Spice ×4; Fish, Wheat, Pottery ×6; Mystic (fakir) ×18.
  - A set of 1–9 different kinds scores 1, 3, 7, 13, 21, 30, 40, 50, 60.
- **Djinns:** 22 base; 3 face up, refilled at the end of each round.
- **Camels:** 11 each with 2 players (each player also has two turn-order markers), 8 each with 3–5 players.
- **Turn-order track:** 18, 12, 8, 5, 3, 1, 0, 0, 0. When two players sit on spots with the same cost, the later bidder goes first.
- **Coins:** 50 each at the start. Coins count as points at the end.

## Turn
1. Bid for turn order.
2. Move: lift every meeple from a tile and drop them one per step, orthogonally, with no immediate backtracking. The last meeple must land on a tile holding its colour.
3. Take all meeples of that colour from the landing tile. If it empties, claim it with a camel.
4. Tribe action, then tile action.
5. Optionally sell a set of goods.

Djinn powers and items can be used at any point during your own turn, each power once per turn.

The game ends at the end of the round in which a player places their last camel, or when no legal move is left.

## Tribes and tiles
Implemented exactly as the rulebook describes. Details:
- Advisors: 1 point each, plus 10 points for every rival with fewer.
- Sages: 2 points each.
- Traders: take goods from the front of the market row.
- Masons: earn Masons × blue tiles in the 3×3 area, plus 1 Mason per Mystic spent.
- Shadows: range = number of Shadows, plus 1 per Mystic. They can also remove an Advisor or Sage from a rival.
- Hamlet: a palace is mandatory. Oasis: a palm tree is mandatory.
- Shrine: summon a djinn for 2 Sages, or 1 Sage + 1 Mystic.
- Bazaar Stall: 3 coins for 1 of the first 3 goods. Grand Bazaar: 6 coins for 2 of the first 6.

## Expansions
- **The Crafters** (the first original expansion):
  - 15 purple Crafters, 3 Workshops and 2 Spice Exchanges (in the inner area), 1 Ravine.
  - Mountains: 2 per Workshop, always leaving every tile reachable.
  - One tent per player: it scores its tile plus 1 per red tile around it.
  - Items: precious items score; magic items are one-shot powers.
  - Crafters score 3 each for the player with the most, 2 each for everyone else.
- **Wonder Cities** (the second original expansion):
  - Wonder Cities, blue ×3 and red ×2, score 5/20/45/80/125 for holding 1–5.
  - The Great Lake: palms and palaces next to it score double.
  - A 5th player, with a 12-spot turn-order track.
- **Cutpurses** (the original mini-expansion):
  - One cutpurse per colour. Hire the face-up one at a Shrine, like a djinn.
  - Trigger it when you take its colour: every rival gives something up and you take the best.
- **Promo djinns:** 3.

## Assumptions (not confirmed by a rulebook I could read)
- **Printed VP** (marked pub:0 in djinns.js) of the two Crafters djinns, the 3 promos, and the Cutpurse djinn (name as well).
- **Wonder City points** are added on top of the tile's own value.
- **The Wonder Cities whim cards** are left out; only the tiles and the 5th player are in.
- **5-player track:** 18, 12, 8, 5, 5, 3, 3, 1, 1, 0, 0, 0 (inferred from photos).
- **Broke bidder:** a player who cannot afford any free spot takes the cheapest free spot and pays all their coins.
- **Crafter majority:** tied players all count as "most".

## Compared again with the published rule text, its summary sheet and one other public summary (22 Dec 2026, second time)
| Point | Published | Ours |
|---|---|---|
| Bid order, first round | markers in random order | same |
| Ties on 0 | the last to bid 0 stands first of the zeros; at most 3 markers on 0 | same; the path on the table now also shows it in that order |
| Later rounds | bid in the order you played | same; the path shows who bids next round |
| Traders | cards from the front, no refill until everyone has played | same |
| Stall / Grand Bazaar | 3 coins for 1 of the first 3; 6 coins for 2 of the first 6; one card left still costs 6 | same |
| Djinns, buying | 2 Sages, or 1 Sage and 1 Mystic, at a Shrine; row refilled after everyone has played | same |
| Djinns, using | from the turn you get them; powers with a price once per turn, only on your own turn | same; the button on the card appears when it can be used |
| People taken | all of the last colour on the end tile; the tile is yours if it is then empty; a claimed tile never changes owner | same |
| Shadows | one person within as many steps as Shadows (Mystics add steps), or a rival's Advisor or Sage at any distance; an emptied tile is claimed, its tile action is not done | same |
| Palms, palaces | must be placed; nothing if the pile is empty | same |
| Sale | at the end of the turn, one or more sets, 1 3 7 13 21 30 40 50 60, never Mystics | same |
| End | the round of the last camel, or no legal walk (powers may still be used); equal totals share the win | same |
| Scoring | coins 1, Advisors 1 and 10 per rival with fewer, Sages 2, djinns, tiles, palms 3, palaces 5, best sets | same |

**Differences that stay (also on the rules page):** coins are open (printed: secret); a bidder who can pay for no free place takes the cheapest and pays what is left (the text is silent).
**Was wrong until today, in the interface and not in the engine:** lessons and the first ten journey stops hid the bids, the market, selling and the djinns and let the computer decide for the player. All of it is now on the table from the first turn.
**Not in any text found:** number and value of each tile type, the count of each good, points printed on djinns; the expansions were not compared again.

## Tests
- **gauntlet.js** (computer vs computer): 0 errors and 0 stalls with 2, 3, 4 and 5 players and with every expansion.
- **cover.js:** 40 games mixing AI and random play. Every djinn power and passive, item, cutpurse, tile action and question kind fires, with invariants checked after every move: 0 failures.
- **sweep.js:** plays whole games through the page by touching only what is lit, on 402x724, 375x667, 1366x768 and 2048x1085, with Learn, journey stops, every expansion and 2 to 5 players. It fails on dead touches, hidden parts, cut text, small text, wrong totals, a walk that gives other points than it promised, and windows that do not lead back to the same game.
- **walks-test.js:** every tile that is lit offers a walk, and every planned walk is legal to its end.
- **online-test.js:** two pages in one game over a local relay end with the same table.
- **rotate-test.js:** the same checks after turning and resizing in the middle of a game.

## Gate A, 22 Dec 2026: published / ours before / ours now
Sources: S = the publisher's summary sheet with a picture of all 22 djinn cards, X = the publisher's booklet of the first expansion (both PDF, text and pictures read).

| Published | Ours before | Ours now | Source |
|---|---|---|---|
| Points of the 22 djinns, in the order of djinns.js: 5 8 6 6 6 4 8 10 8 8 6 6 6 10 4 6 6 6 6 4 8 4 | 21 of 22 were our own numbers | all 22 as printed | S |
| 18 items: 6 / 3 / 2 precious (5 / 7 / 9 points) and 7 different magic items | 3 / 3 / 3 and 9 magic of 6 kinds | 6 / 3 / 2 and 7 | X |
| Ring: take any item from the discards | missing | in, our own picture as a stand-in | X |
| Lamp: a face-up djinn or the first of the deck | face-up only | both | X |
| Blade: 2 people from one tile; claim it if emptied and free | any two tiles, counted as Shadows for the djinns | one tile, no Shadow | X |
| Charm: a camel (the tent counts as one) to any tile without a camel | only to a bare tile | as published | X |
| Horn: refill the row to 9, then put it in any order | threw the row away | as published | X |
| The end needs all camels and the tent | the last camel alone | both; the tent last also ends it | X |
| Expansion djinns: +3 per precious item, +2 per Crafter | +4, +3 | +3, +2 | X |
| With the expansion, the djinn that keeps what Shadows remove takes the first card of the row for a Trader | top of the deck | first of the row (base game: top of the deck) | X, S |
| Points printed on the 2 expansion djinns, the promos and the Cutpurse djinn | our guess | our guess, marked pub:0 | not found |
