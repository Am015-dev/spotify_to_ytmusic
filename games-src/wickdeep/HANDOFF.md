# Wickdeep handoff (8 Dec 2026, 14:30 UTC, owner stop order)

Done: fidelity audit. RULES-TRUTH.md (329 rules, independent), RULES-DIFF.md (baseline basic 78%, overall 70%), engine fixes, truth-test.js
(basic 195/195, overall 312/320), stat tables, 2 unlockable heroes + legacy layer, modifier decks on the table, rulebook chapters, fuzz.js
(random bot 2.3%), oracle.js (500 states, 0 mismatches), gauntlet all 22 scenarios 35-85%, monkey 3x1000 clean, blind tester passes. FIDELITY.md has it all.
Not done: deploy (refused by the session permission check; run VIS_SLUGS="," python3 scripts/build-all.py --deploy wickdeep, stamp, verify md5);
second rules review result not folded into FIDELITY.md; casual tester still "understood: no" twice (needs the teaching ladder: scenarios 1-5
with fewer components, explaining initiative numbers, modifier cards and card loss); wound damage negation, armour as reaction (deferred).
Next: teaching ladder, then a casual re-test; fold review3 (scratch, not in repo) into FIDELITY.md; deploy.
Tests: rules-test 815/815, truth-test 312/0 fail, fuzz 0 errors, gauntlet 0 errors, oracle 0 mismatches (all on the last commit).

## 22 Dec: the player's turn
`G.hands` (set by startScenario and the opening rooms, off in lessons, ?scn= and old saves) makes the engine ask instead of decide: end of turn, steps left (`more`), order of
targets, foes' ties (`place`, once per foe group), equal foe numbers (`mtie`), short rest while picking cards. Table side: `TURN` in src/ui2.js. Tests: test/hands.test.js,
`HANDS=1 node test/sim.js 300`, `FAST=20 node test/turn-count.js wickdeep.html 3 phone 7 1` (choices and taps per round, also runs on older builds). Pictures: proof/turns-before.jpg, turns-after.jpg.
Not built: a move split around an attack (the real rules forbid it, RULES-TRUTH TURN-18). src/style.css is 0.3 KB under the 120 KB guard limit: trim before adding.
