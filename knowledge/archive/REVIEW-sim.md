# Sim review (reviewer run, branch alex/brave-carson-rbpmlk @ 7c17decf)
Sands of Qamar (ft/test):
- walk-oracle: 1500 states (905 partly dropped), 19 games, 0 failures, 0 without legal walk.
- journey.test.js: 9/9 pass. Expert bot clears every stage in 20 seeded tries; novice 90%+ on stages 1-5; boss <=25% without perks; economy no soft-lock.
- Journey size: 8 regions x 14 stages = 112 stages (JOURNEY.md). Estimated hours: NOT computed in this run (hours model not executed).
- JS errors: none reported. Softlocks: none caught by these tests. Bot win rates by side/hero: not split out by these tests.
Wickdeep (wickdeep/):
- gauntlet.js 20 games/scenario, 25 scenarios, 500 games: 161 wins, 0 errors. Avg rounds 3.3-15.7.
- Win rate 0/20 on 11 scenarios (7 Loom Hollow, 10 Ash Choir, 11 Engine Deep, 12 Knell Engine, 14 Ink Wells, 15 Ghoul Cloister, 17 Abbot's Library, 18 Bilge Kennels, 19 Drowned Abbot, 21 Wax Catacombs, 22 Hush Market, 24 Heart of the Tide, 25 The Unlit): helper bot never wins (flag <30%).
- Scenarios 1, 2, 13 at 100% (flag >70%); 4, 6, 9, 20 at 85-95%.
- rules-test (QUICK=1): 661 passed, 0 failed.
- follow-bot.js (Playwright) and tap-play.js: not run (time cap).
