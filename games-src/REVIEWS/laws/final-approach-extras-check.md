# Final Approach: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the publisher's printable sheets of the 7 postcard airports (both sides, seen as pictures) and the public rule book of the third box (all pages and its 20 flight cards).

1. **Rows checked (74):** 14 strips space by space (planes, traffic dice, allowed tilts), the head of 14 + 20 flight cards (colour, modules, ability cards, late start, altitude track), 26 rules: head wind, engines out, start at 5000, alarms, their six reset dice, total trust, turbulence, bad visibility, both together, stuck gear, penguins. Own test: `game/extras-check-test.js` (tables written again from the sheets, not copied).
2. **Wrong and repaired (4), all in the page; the engine agrees with the books everywhere:**
   - **No button led to the choice of flights and boxes.** The older tap test opened that screen by script. A player could switch no box on or off and pick none of the 59 flights. The title has "Choose your flight" now.
   - On the phone a switch needed three touches (it was behind "Configure"). Now two.
   - The rules book had all pages of all boxes, also with a box off. Pages follow the switches now; a flight that is running keeps its pages.
   - With only the third box on, its page sent the reader to the first box for engines out and head wind. The rules stand in its own page then.
3. **Wrong and open:** nothing known.
4. **Open questions (not changed):** the 4 flights of the second box: no public sheet found by me, so its modules and extra planes are not confirmed. In the third box 8 strip sides, hidden spaces of 6 more and some altitude rows are our own (no public picture), as the rules page says. Whether a die put on an alarm token sets off turbulence (we say yes).
5. **Mixes played:** the three boxes only add flights, so there are 8 mixes, all 8 tested. The game is for exactly two. 950 flights (25 on each of the 38), half random, half by the computer, 34,972 moves, 280 to the last round, 20 landed: no fault, nothing of another box on the table.
6. **In the page, by taps, 402x724 and 2048x1085** (`game/extras-check-ui.js`, 198 checks): each switch off and on in two touches, kept after a reload; flight list, number of flights and rules book in all 8 mixes; a running flight keeps its box. A script tapped, not a person. Older tests stay green: rules 75, logic 172, boxes 38.
7. **Finished but off:** nothing.

Pictures: `pics/final-approach-extras-check.jpg` (looked at).
