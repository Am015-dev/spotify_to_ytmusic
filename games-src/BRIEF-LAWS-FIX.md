# Brief: make laws 1 to 3 green in one game (23 Dec)
Read: CLAUDE.md, THE FOUR LAWS (top of PLAYBOOK-MISTAKES.md), 6.13 there (TEST ONCE), LAWS.md. Your numbers and causes: REVIEWS/laws/MEASURED-A.md, MEASURED-B.md, `<slug>.md` beside them.
Models that pass: ochre-horizon, vale-of-banners (hand between market and board, line beside the hand), perch-and-plume (what can be touched glows).

1. **The eye stays.** The line that says what to do stands next to the thing to touch, on phone and laptop. Move the line, or bring choice and answer together. Buttons that answer a question sit under that question. The next step lies where the last one ended. No new window for it, no tables moved about for the sake of a number.
2. **Always clear what next.** On my turn the line is an order with a verb (4 to 8 words) and the thing it names glows. Reports of what the rival did go to the log or a second, quieter line; they never replace the order. Card text never stands where the order stood. Nothing lit is covered.
3. **Random taps lose, the hint does not win alone.** Limits: random Normal under 10 %, Easy under 20 %, always the hint under 60 %, turns with one move only under 25 %. Too good a hint: it names a good plan, not the best move; the Normal rival plays better. Never change a rule of the real game for a number.
Order: look at the ten worst jumps in the measuring output, find the one or two causes behind them, change those. Not one patch per jump.

Rules: owner's look and art stay. No new texts over 8 words. Only your game's folder, laws.json (keep `owner_yes`), its laws-map entry and scn file. A changed screen changes its check in the same commit. Files under the size limit.
Measure once at the end (measure-laws.js, phone 402x724, laptop 2048x1085); random and hint games only if you changed the rival or the hint. If a number is still red: one more round, then stop and write why.
Do not deploy, do not touch games/ or shell/. Merge before every push, `git -c push.negotiate=false push`, never force. No original names, no AI attribution, no commit trailers.
Report in `REVIEWS/laws/<slug>-fix.md`: before and after numbers, two pictures (phone, laptop) of the changed turn, what is still red and why. Then 5 lines and stop.
