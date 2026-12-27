# Newcomer faults, Wickdeep (27 Dec)
Fixed: 1 note above the instruction; 2 briefing, top bar, Table and both result windows say what is not paid; 3 door advice only with a closed door; 4 new rules above the goal.
Fixed: 5 a tap on the phone writes the card out in full; 6 whole titles, number only in the slot with two heroes; 7 "disarmed" / "no hero in reach" is said; 8 new card versions are named.
Fixed: 9 "Two tiles are equally near"; 10 attack bar, chosen card, three-hero decks; 11 Chain Ghoul burst by level; 12 "Every attack draws 1 of your ... luck cards"; 13 first coin line.
Fixed: 14 Saltknife text promises no throws or traps; 15 "acts 36-85", full sentence on tap; 16 free third star, Wren shown as a lantern, bigger laptop title menu.
Not changed (16): the Causeway's mountains (region art, not a wrong text) and Town's one line (true: nothing else is open yet).
Tests: test/newcomer.test.js (3, 4, 5, 9, 12, 13, 15 check the source only; no picture of 3, 7, 13); 16 rule tests pass; scenarios 32/35, the 3 lack saved reference pictures; ?look=3d looked at on both sizes.
Already failing without this work: test/start.test.js (flaky, "reading 'sc'"), lessons-test.js (60 s budget). Planner files untouched.
