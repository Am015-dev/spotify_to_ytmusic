# Lantern Dive: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the publisher's own sheet with the two extra dives (both pages, original language) and the public text of the rule book.

1. **Rows checked (11):** place after dive 16; 16a: Captain with Lantern 1, dealt again with all four Lanterns, exactly 2 then 3 tricks, no 7, 8 or 9; 16b: total 13, 10, 8, handed out by the normal rules with passing, face down, exact sums. All agree with the engine.
2. **Last open base row: built.** "A failure nobody could have avoided is not counted: swap jobs or deal again." After a failed dive the game looks with open cards through every way this dive allows to share out the jobs, and every order of play. When none can win, the end card says so, the logbook and the tries of the journey do not count it, and both ways on are offered (same jobs or new jobs, new cards). Tests: five in `game/rules-test.js` (the count, solvable dives still count, 1,500 random plays of proven deals win none, time run out counts, the drone's hidden cards stay hidden online).
   - It frees only what is proven. A search that is too long (40,000 steps, 0.02 s on average) counts as a normal failure. Of about 2,700 fresh deals 11 were proven (dives 6, 15 and 19, where one diver takes everything).
   - Ours: a flare that was not used is not held against the crew; the staged first dive is left out.
3. **Wrong and repaired (4), in the page:** the rules page of the extra dives stood in the book with the switch off, and said "off at first". The switch did not say what it adds when it was off; it has a name and a line now. The goal card of 16a and 16b said "finish every job card", where there is no open job card; it says their own goal now.
4. **Wrong and open:** nothing known.
5. **Open questions:** the sheet gives no numbers for two divers and does not say what a diver without a card must do in 16b (we: no trick), nor whether a lost second stage of 16a starts again at the first. Marked as our reading in the rules.
6. **Mixes played:** one switch, so 2 mixes. 720 extra dives with 2 to 5 divers, one in six by the computer, the rest random; each result judged again from the tricks alone: no fault. 128 set-ups of the 32 base dives: nothing of the extra ones.
7. **In the page, by taps, 402x724 and 2048x1085** (`game/extras-check-ui.js`, 40 checks): the switch in two touches, kept after a reload, 32 or 34 dives, order of the logbook, rules, a running 16b goes on with the switch off, the free try. A script tapped, not a person. Older tests stay green: rules 129, logic 206, book 14, hidden cards and online copy clean.
8. **Finished but off:** nothing.

Pictures: `pics/lantern-dive-extras-check.jpg` (looked at).
