# Hollowbough: extras, independent check (23 Dec 2026)

By somebody who did not build them. The eight extra boxes are our own designs, so each was checked against its own rule pages and card texts.

1. **Rows checked:** every sentence of the 12 box pages, all 34 box cards, 8 landings, 5 floats, 8 promises, 12 ledges, 7 skies, 8 songs, 8 contests, 8 talents, 9 stations, 18 parcels, 10 wonders and 10 plans, beside the code. Own test: `hollowbough/extras-check-test.js` (limits per season, prices, plans, and a second count of all box points).
2. **Wrong and repaired:** no rule fault found in the engine. **Page (4):**
   - The rule pages of boxes that are off stood in the book. They follow the mix now, and in a pack only the pack that is on.
   - The card window listed the cards of boxes that are off. Same repair.
   - A switch said only its name. Now each says in one line what it adds.
   - Five pages said "Switch it on at the title" although the page is only for a box that is on.
3. **Wrong and open:** the gate shows 58 findings with and without these changes (mostly buttons close together and covered pieces). They are not about the extras.
4. **Open questions (not changed):** a skiff beside the skiff of a player who has passed brings no berry to either; the page does not say so. When the bear prepares with you, only one new fog settles; the page says "whenever somebody prepares".
5. **Mixes played:** 552 tables (none, each alone, all 28 pairs, all, 100 random mixes for 1, 2, 3 and 4 players), 2 games each of random legal moves = 1,104 games, 233,404 moves. No fault, nothing left of a box that is off. The builders' tests pass too (six box tests, 225 rule tests, 20 plain games unchanged).
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`, 1,232 checks; 616 fail in the old page): the line with the extras, then the switch: two touches. All eight on and off, kept after a reload, a running game keeps its boxes. Book, card window and table follow twelve mixes. No whole game by taps was played here.
7. **Finished but off: four big boxes (High Water, The Harvest Fair, The Acorn Line, The Quiet Fog).** The owner's rule says every finished extra is on from the first visit. The builders keep one big box on because all of them double the length and need more tabs than a phone shows. A reason, but not the owner's rule: his choice.

Pictures: `pics/hollowbough-extras-check.jpg` (looked at).
