# Meadowfold: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the public rule texts of the base box and of both expansions, sentence by sentence beside the engine.

1. **Rows checked:** spirits, valleys C and D, three-colour homes, refuges, echo cards, launch gift, and what they do together (one limit of 4 places, no spirit or echo on a refuge, an echo beside an animal or spirit). Own test: `meadowfold/extras-check-test.js` counts every score a second time from the published text, with its own board geometry, and all 11 spirits on each finished board that has spirits.
2. **Wrong and repaired:** no rule fault found in the engine. **Page (3):**
   - The book said "All are off at first". They are on.
   - Pages of boxes that are off stood in the book, and six other pages spoke of spirits in games without them. The book follows the mix now.
   - A switch did not say what the box does ("On: 10 cards"). Now each has a few words.
3. **Wrong and open:** the gate shows 24 findings with and without these changes (fill, contrast, buttons close together). They are not about the extras.
4. **Open questions (not changed):** no public text gives the home of the gift spirit, or the third token of card 59; both are marked as ours. Whether a token may cover an echo block, and whether echoes count when points are tied, is not said either.
5. **Mixes played:** 672 tables (none, each alone, all pairs and all on each of the four sides, 100 random mixes, for 1 to 4 players), 2 games each of random legal moves = 1,344 games, 164,838 moves. No fault, nothing left of a box that is off. Builders' tests: 208 of 208, 174 of 174 (short run).
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`, 484 checks; the old page fails 120 of the 468 it reaches): Game options, then the switch: two touches (scroll down). All five off and on, kept after a reload, a running game keeps its boxes. Book, table and score sheet follow nine mixes. One whole game with everything on at 402x724 and at 2048x1146 (`boxes-play.js`). A script tapped, not a person.
7. **Finished but off:** nothing. Two promos are other pictures only.

Pictures: `pics/meadowfold-extras-check.jpg` (looked at).
