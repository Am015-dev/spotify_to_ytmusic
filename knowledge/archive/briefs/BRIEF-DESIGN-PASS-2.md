# Design pass 2 (22 Dec): make the game readable by a human on a phone

The owner rejected the current screens: "not a board game", "fast animations I cannot follow", "inconsistent dice and
tokens", "messy and unreadable", "AI slop". Passing gates did not catch any of it. You fix ONE game.

## Before editing
Film a full turn with scripts/turn-strip.js and answer PLAYBOOK-MISTAKES.md 6.3; film again at the end. That file wins over this one.
Load Skills: impeccable (then its critique and reference/craft-floor.md), boardgame-builder, fun-game-design. Web search
for front-end game UI guidance if you need it. Read games-src/PLAYBOOK-MISTAKES.md.
Build: `python3 scripts/build-all.py <slug> --no-check --out <scratchpad>/stg` (from games-src). Play at least TWO full
turns plus the opponent's turn at 402x724 dpr 3, touch, and screenshot every step. Also one look at 1366x768.
List the defects you see against the bar below BEFORE you change anything.

## The bar (every line must be true on your after screenshots)
1. One die design and one token family: same shape, colour meaning, pips and symbols on the board, tray, cards, log and
   help. Board pieces at least 32 px, told apart by shape AND colour, stacks show a number. Tapping a piece says what it is.
2. Readable: body text 16 px, nothing under 14 px, contrast 4.5:1, no dark text on saturated or dark fills. One type scale.
3. Calm screen: one primary action, the board is the biggest thing, a short line says whose turn it is and what to do.
   No flat empty block over 20% of the screen, no panel covering the thing being talked about, no decoration that competes
   with pieces.
4. Followable: nothing happens without the player seeing it. Each non-player step waits for Continue by default (never under 1.2 s), has a caption
   (who did what, result in words) and highlights source and target. Never two events at once. Tap speeds up. Dice tumble
   under 1 s, then rest with the result written out. Pieces travel visibly, never teleport. Respect reduced motion.
5. Feels like a board game: a physical board, pieces, dice tray, player mats; not a web dashboard of boxes and buttons.

Do not remove rules, features or owner art (assets-inbox). Edit only your game's folder. If shared shell code or a script
is the cause, do not edit it: report it.

## Finish
Fix, re-shoot the same views, open them, repeat until the bar holds. Run `bash scripts/prepush-gate.sh <slug>` and your
game's tests; do not skip or weaken a test. Push early and after each fix to alex/brave-carson-rbpmlk (fetch, merge,
push; never force; `git add` explicit paths; restore REVIEWS/gate-wide.md). No pull request. No deploy. Never write an
original game, publisher or designer name. Commit message: one plain line, NO Co-Authored-By, NO Claude-Session.
One simple command per Bash call; write scripts and commit messages with the Write tool.
Report in 5 lines: fixed (before/after PNG paths), not fixed and why, pushed sha, gate row, DONE.
