# Missing boxes of the series

Box E, step 1 is done (28 Dec): data and rules are in the engine (src/fern*.js, fern-test.js, sim-fern.js), switch `fern`, off, without a button. Step 2 = pictures and pages: figures of 5 heroes, 3 animals, 17 monsters, 8 villains, 3 allies; pictures of 54 powers, 30 encounters, 17 trap cards, 2 spells, 25 treasures, 40 tiles and 5 double ones (themes `fern` and `ferntomb`); the map panel, 13 place cards, the voices (`says`) and the campaign pages (port, fort, top, tomb); words for its questions and films for its events (names in fernrules.js and fernheroes.js: `eshape`, `eturn`, `eweb`, `ecoat`, `espark`, `ecarry`, `epicked`, `echild`, `eholder`, `elost`, ...). Then the switch gets its button in src/boxpage.js. Open:
- Unread, needs photos of the printed pieces: treasures no 121 to 126, 140, 141, 213; the price of 17 advance tokens. Looked again on 28 Dec: no workshop mod has the cards of this box (only tiles), web search gives shops and rule texts.
- Hard for the companions in the campaign: adventure 6 (22 % of the tries) and 13 (15 %). One game of each followed move by move: no rule fault, the printed numbers stay.

Found on the way, not changed (old boxes play as before): companions never use help cards and things of box F without a blow, because src/ai.js asks for boxes c, d and e only. Adding f there would make its adventures easier for them.

Looked at 27 Dec: our two box files, BOXES.md (full research with sources) and a mod search. Rules: BOXES.md sections 3 and 6. No box newer than G is known.

| box | pieces | new rules it needs |
|---|---|---|
| G, expansion (9) | 0 heroes, 55 monster cards, 2 villains, 23 tiles, 38 encounters, 40 adventure cards | needs a full box; village, traps, spells |
| new print of B (2027) | new pictures, same play | none |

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
