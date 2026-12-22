# Brief: fix the filmed faults of ONE game (22 Dec 2026)
Read PLAYBOOK-MISTAKES.md first; its worker brief (chapter 6) applies to the letter: film, fix, film again, push to
alex/brave-carson-rbpmlk after each fix, plain one-line commits without attribution trailers, no deploy, no pull request.
Load skills boardgame-builder, fun-game-design, impeccable. Build: `python3 scripts/build-all.py <slug> --no-check --out <scratchpad>/stg`.
1. Your faults are the numbered lines under your game's heading in REVIEWS/suite-22dec/GROUP-*.md. Reproduce each at 402x724 with
   touch before editing (the pictures named there are not in the repo). Cannot reproduce = say so, change nothing.
2. The lesson (keep the lessons you have; the staged first game of chapter 2 is on trial in twin-thrones only): the first sentence says how the whole game is won; each step names the ACTION; the card never covers or
   squeezes the board, the target or the status line, also not at the moment of success. Easily found from the title.
3. The rival (4.5): every rival MOVE (not each tiny step; at most 2 taps per rival turn) is pointed at, moved, said in one line, then waits for a tap anywhere with a small "Tap to go on" at
   the table edge. "Skip to my turn" and Menu > Speed stay. No timer by default.
4. Every changed number says why (3.3). One name per thing (4.2). A refused tap says the reason (2.7).
5. Keep the strength named under "Copy". Do not add a new layer or file on top: change the owner of the code.
The Bug button is a test tool: leave it. Shared shell code: do not edit, report it.
End: film the lesson AND a normal turn with the rival's whole turn, open both, answer 6.3 with frame numbers. Be honest: a "no" is
useful, a false "yes" costs a day. Run scripts/prepush-gate.sh <slug>. Report as chapter 6 says.
