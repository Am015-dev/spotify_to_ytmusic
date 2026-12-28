# Missing boxes of the series

Box E is on the table (28 Dec): switch `fern`, off by default. Pictures src/fern-crew.js, fern-mon.js, fern-cards.js, fern-map.js; page src/fern-table.js. Open: nine treasures and 17 token prices that nobody can read; adventures 6, 10 and 13 are very hard.
- Unread, needs photos of the printed pieces: treasures no 121 to 126, 140, 141, 213; the price of 17 advance tokens. Looked again on 28 Dec: no workshop mod has the cards of this box (only tiles), web search gives shops and rule texts.
- Hard for the companions in the campaign: adventure 6 (22 % of the tries) and 13 (15 %). One game of each followed move by move: no rule fault, the printed numbers stay.

Found on the way, not changed (old boxes play as before): companions never use help cards and things of box F without a blow, because src/ai.js asks for boxes c, d and e only. Adding f there would make its adventures easier for them.

Looked at 27 Dec: our two box files, BOXES.md (full research with sources) and a mod search. Rules: BOXES.md sections 3 and 6. No box newer than G is known.

| box | pieces | new rules it needs |
|---|---|---|
| G, expansion (9) | 0 heroes, 55 monster cards, 2 villains, 23 tiles, 38 encounters, 40 adventure cards | needs a full box; village, traps, spells. Facts in box-g.json, see below |
| new print of B (2027) | new pictures, same play | none |

Box G (Gull Cliff), looked for on 28 Dec: 87 of 150 cards with all numbers (58 %), 15 more in part. Under the owner's 80 %, so no rules, no switch `gull`, no tests; facts in box-g.json. All 9 adventures, the village and the campaign rules are complete from the two books. Missing:
- Monsters: fish-champion (92), fish-blade (93, 94), the priestess's card (95), all numbers. The cutter: this print has a miss line that box C's card has not, digits unread. Which of the numbers 41 to 88 is which kind, and how many copies of most kinds.
- Villain: tide-priestess, orders and attack (armour 14, 12 hit points are second hand).
- Encounters, 36 of 38. Only started: way-from-below (111), grotto, lucky-find, loose-roof, poison-arrow, attack-from-the-dark, guest-from-elsewhere, rift. The other 28 are not even known by name.
- Adventure cards: 10 of the 15 crowd cards (no 1 to 15; one of them in part), no 38 and no 39.
- Trap cards: flood-gate (damage), water-slide (end of the text), one unknown. Spells: blessing (distances), three unknown.
- Tokens: how many of the 30 villagers show a trident, damage of the arrow and water jet traps. Tiles: 15 of 23 faces, and which are cave or lair.
- What would do: photos of the cards 1-15, 38, 39, 89-148, the priestess, the villager tokens and the 23 tiles from an owned box. The public card index and the forum refuse automatic reading and were left alone; no workshop mod has this box.

Box F is in (switch `peak`, off by default; facts in box-f.json): 294 cards and tiles, 13 adventures, the campaign with levels 2 and 3. Open:
- Level 4 of the heroes: which armour, hit points and surge value it adds (a photo of the printed level 4 marker would do).
- The number of the Scorpion's sting on a hit (1 here, as its miss) and the errata list named in differences.md.
- The base size of the villains (1 space here).
- The bots alone with level 1 hardly win adventures 3, 5, 6, 8, 9, 11, 12 and 13; in the campaign, with levels and tokens, all but 13 were won. The Scorpion (5) is the wall: 7 % of the tries. Adventures 5 and 13 were checked move by move on 27 Dec (60 games each): no rule fault explains the losses, the printed numbers stay. Open readings: a win without a surge lowers the starting surges for good (src/peakcamp.js:32), the content says 'next adventure 1 fewer'; the Scorpion counts a hero lying at 0 (src/hollowrules.js:47). The bots' danger count (src/ai.js:8) sees no villain spells and only the first of three blows.

Box D is in (switch `quarrels`, off by default; facts in box-d.json): everything printed, 263 cards and tiles, the town, 13 adventures, the campaign. Open: which villains besides the dragon have a large base (no source shows it, 1 space here).

Box C is in (switch `hollow`, off by default; facts in c.json). Left out of it:
- Adventures 5, 6, 9, 11 (a hidden enemy, two teams twice, everyone alone). Looked for on 27 Dec: only their kind is recorded (BOXES.md), not heroes, tiles, surges, numbers, start or how they end. The whole text was found only in copies without a licence (a fan remake of the adventure book, translations behind a login), so it was not read. Needed: photos of these four pages from an owned box. The general rules of playing against each other: end of rules-notes.md.
- Four of its seven allies: nothing that is in the game calls them.
- The base size of the half spider: no source shows it (1 space here).
- The bots hardly ever win adventures 7, 8 and 13 (0, 2 and 2 of 24): one game of each was followed move by move beside the book, no rule fault found. The printed numbers stay. Tried for the brain and dropped, because fresh games did not get better: 40 rounds of weight search (67 of 318 won against 77 before), five changes of single habits (weak heroes keep away, edges stay closed, ...), looking ahead in these places. It needs a brain that plans for the whole team.
