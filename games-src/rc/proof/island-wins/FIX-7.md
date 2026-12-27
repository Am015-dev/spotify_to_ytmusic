Point 7 and 8 of REPORT.md, checked 27 Dec.
1. dark2 crash in `landWords`: already repaired by 7f73c978 (Scout with one land left). On the code before it the old player crashes again; with that change alone it does not (seeds 500+17n, 30 games). Its three tests are in `dark-test.js`. Nothing changed.
2. Nets of livingdead: `content/x4.json` gives the effect (1 hunt pawn for good), no cost. Rope + 1 wood stays; not settled.
3. extras-check: the check was wrong, fixed: "Giant Tortoises" (sea find) no longer counts as the beast, and The Whispering Dark is skipped (a mode button, not an extra switch; the check timed out on it).
4. Open: "the hint works with every switch: sawbones 1: no hint" failed in the first 2 full runs that reached it; 4 later runs passed and 10 more showed no FAIL line. Cause not found; game unchanged.
Tests: logic 813/813, dark 231/231, rules 28/28; extras-check 1400/1400 on the passing runs. Not published.
