# Eternal Decks Stage B balance: final worker report, 19 Dec
- Fixed: the in-game AI team (`teamMove` in src/bot.js) now uses the lookahead player in Stage B at 3 and 4 players (4p looks deeper: k5, r8). Stage A play and the 2-player path are unchanged.
- Result (team policy): Stage B wins 2p 48%, 3p 57%, 4p 50% (60 games at 2p/3p, 30 at 4p), all inside the 40-70% band. Before: 50/20/37%.
- Remaining: the 4p figure is from 30 games (about +/-9 points). The habits-only bot is still low at 3-4p (20/12%) but players meet the team policy. Stage B UI and Lantern Fair's two-card rule are not built. `QUICK=1` rules-test fails ai-4 on its 6-game sample, with or without this change.
- Evidence: full `node rules-test.js` gives rules-test OK (75 checks); random play wins 0% in both stages; Stage A AI rates 59/57/60%.
- Not done on purpose: no --approve-visual, no deploy, no edit of games/index.html.
