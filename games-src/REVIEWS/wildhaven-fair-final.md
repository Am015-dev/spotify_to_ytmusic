# Wildhaven rules/scoring/AI/indicators: final (10 Dec 2026)
- Fixed: random clicks won 3/40 (7.5%) quick games vs Easy -> Easy AI noise 20% -> 10% (src/ai.js): random now 1/150 (0.7%), competent 62% vs Easy, 40% vs Normal; expert beats competent (72% / 52%), so levels now show a skill gap.
- Fixed: two scenario goals out of the competent band after the change: s14 6 animals (93% -> 65%), s15 32 appeal (36% -> 40%) (campaign.json, all texts).
- Checked: lit-follower vs Easy 6/60 (10%); journey random 1/450, plain competent 232/450 (52%); indicator audit 0 do-nothing on phone, PC and 375x667; logic 348/348, rules-text 27/27, fair-test, challenge-test PASS; quick-game score shown == engine winner rule (appeal + conservation points, tie = supports, stated in Rules).
- Remaining: s02 86% for the stand-in (teaching table, act-1 band); WebKit diet-audit not run (no WebKit browser here).
- Evidence: wildhaven/FAIRNESS.md "Bot table (10 Dec 2026)"; commands listed there.
