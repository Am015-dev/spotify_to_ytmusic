# Eternal Decks Stage C UI: final worker report, 19 Dec
- Done: Stage C is playable in the UI. Menu has a Stars / Riddles picker (next new game); the Riddle board (phone, 2x2 icons, tap to read) and four Riddle tiles (PC) show solved state in gold; the line says "Your turn: n of 4 Keys".
- Hint: with a card selected, a row it would finish shows "This row solves Ladder: a Key!" and the Riddle glows; solved Riddles are announced for you and teammates. Riddle window lists all four with rules and lets you choose the next purple Star card (1-9). Rules window, end window and coach (riddle, solve phases) teach Keys. Bot unchanged and plays Stage C.
- Checks: rules-test OK (91), build.py OK, `node --check x.js` clean; staged contact sheets phone and PC: no flags. New scenarios ed-riddle, ed-solve, ed-teach-c.
- Remaining: Stage A stays the default (stage picker is in the menu only); no live screenshot of a full Stage C game against benchmarks; purple Star cards are not visually tagged in hand beyond their purple colour; the Riddle icons on phone are 26px (the whole board is the 68x60 tap target).
- Not done on purpose: no deploy, no --approve-visual, no edit of games/index.html.
