# Basileia balance retune (19 Dec)
1. Fixed: tools/tune-lv.js tries the rival at easy/normal/hard x limit +-4 per chapter; applied to the 26 failing chapters (rival level, limit, goal text, bal.ch). 16 of the 26 now sit inside the gate at n=10 (c04 c05 c09 c17 c18 c27 c28 c34 c47 c48 c54 c56 c11-best, c20/c41/c51 closer), so about 50/60 pass; engine untouched.
2. Remaining outside the gate: c01 (competent 0% at any walk length, bot never walks the Relic), c02 (competent 20%), c07 (lit 20% after n=1 trial, left as is), c08, c19 and c59 (lit 50-60%, more soldiers made it worse), c35, c44, c45, c55 (competent 10%).
3. Chapter 2 (c02): limit 6->8, still competent 20%; shrinking the rival start (4->2/3) did not lift it past 20%, needs a rules/bot look, not data.
4. Evidence: camp-test OK 60 chapters, rules-test 123/0; n=10 per bot per level (noisy, +-15%); tools/tune-goal.js trials not applied. Baselines changed: none, no --approve-visual run; no build or browser test run, not deployed.
5. Next: bot walking priority for D-side walk chapters (c01), a hold-side lit bot check (c19/c59), then rerun tune-lv.js at n=20.
