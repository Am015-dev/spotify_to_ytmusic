# Basileia balance retune (19 Dec)
1. Fixed: tools/tune-lv.js tries the rival at easy/normal/hard x limit +-4 per chapter; applied to the 26 failing chapters (rival level, limit, goal text, bal.ch). 12 now inside the gate at n=10 (c04 c05 c09 c17 c18 c27 c28 c34 c47 c48 c54 c56), so about 46/60 pass; engine untouched. Act 3 c47/c48 now play the easy rival (data choice, review).
2. Remaining outside the gate (14): c01 (competent 0% at any walk length), c02, c07, c08, c11, c51, c19, c20, c35, c41, c44, c45, c55, c59; goal-number trials (tune-goal.js) did not bring any inside, c19/c59 lit 50-60% got worse with more soldiers.
3. Chapter 2 (c02): limit 6->8, still competent 20%; shrinking the rival start (4->2/3) did not lift it past 20%, needs a rules/bot look, not data.
4. Evidence: camp-test OK 60 chapters, rules-test 123/0; n=10 per bot per level (noisy, +-15%); tools/tune-goal.js trials not applied. Baselines changed: none, no --approve-visual run; no build or browser test run, not deployed.
5. Next: bot walking priority for D-side walk chapters (c01), a hold-side lit bot check (c19/c59), then rerun tune-lv.js at n=20.
