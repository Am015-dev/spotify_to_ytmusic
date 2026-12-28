# Crown City Smash: popups, old note, "Worth now" (not published)
- Popups: one rule for the question box (whole screen under the top bar; thumbnails and tighter type on short screens). `node popup-test.js`: 123 popups, 4 sizes, pass (~60 s), Log button whole.
- Limit: lists of 4+ choices may scroll (each button is measured after scrolling to it). Not measured: online lobby, start screen, lessons.
- Old banner: it was the rival's note; a new game clears it, and it hides while a question is open.
- "Worth now": the real engine plays the dice on a copy of the game. `node worth-test.js`: 2,000 hands, 0 differences (numbers-only sum was wrong on 1,155). No rule, card or number changed.
- Older tests: first-test, logic, panels pass. board-test (5 fails) and buy-box-test (crash) give the same before and after.
- Open: onboard-test stops by chance on a real question it never answers; twice in about 25 runs it saw a die above the board at 375x553, not reproduced, cause unknown.
