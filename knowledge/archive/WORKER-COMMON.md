# Common rules for every long-mission worker (read first, 1 minute)
> **PLAYBOOK-MISTAKES.md (22 Dec) wins where this file differs: sizes, text, pacing, tutorials, worker count, looking at pictures.**
Read games-src/BOARD-FEEL.md before changing any game main view.
- TOKENS (owner, 19 Dec): film once before and once after, OPEN both (PLAYBOOK-MISTAKES.md 6.1); between them use numbers, not dozens of pictures: the contact-sheet flags files, scn-run results, and DOM measurements through page.evaluate or the game-dev MCP (getState, evalJS, act, getLogs; node games-src/scripts/gx-mcp.js). Read an image (sheet or screenshot) only to judge something numbers cannot show (looks, art), at most 3 images per game per task, never a full sheet "to check". Never paste flag files or logs longer than ~30 lines into your context: grep or count them.
- Branch alex/brave-carson-rbpmlk only. Load skills boardgame-builder, fun-game-design, impeccable, karpathy-guidelines, ponytail. Read CLAUDE.md, TABLETOP-SPEC.md, MISTAKES.md, UI-BAR.md, and the game's MODULES.md. Use scripts/find.sh --maps; edit the file that owns the function.
- Several workers share the repo: touch only files in your own area, commit small, `git fetch origin alex/brave-carson-rbpmlk && git merge` before every push, never force-push, `git add` explicit paths, push every 10 min. No AI attribution, no original game/publisher/designer names anywhere.
- Test on WebKit iPhone 15 (scripts/webkit-shot.js) AND Chromium PC. Done = scenarios green + the game plays without stuck, unreadable or pointless-indicator moments. Random taps must lose. One game version only.
- You cannot deploy; the orchestrator deploys passing builds automatically. Do not message the owner. Do not wait for anyone. Keep working until your mission's finish condition is met, then write games-src/REVIEWS/<name>-final.md (5 lines: fixed, remaining, evidence) and stop.

## PRE-PUSH GATE (hard, 19 Dec 18:30): `bash games-src/scripts/prepush-gate.sh <slug>` must print GATE PASS before you push.
Pre-existing failures are not excused. Paste the printed gate-wide row into your final report; a report without it is rejected and the work goes back. A game with owner notes (games-src/OWNER-NOTES) also needs the play-bot check (scripts/playbot.js, once it exists) with rules + >=2 legal choices per turn + greedy beats random >=65%.

## Before every commit (one bad file blocks everyone's build)
Run `git diff --cached --name-only | xargs -r du -k | awk '$1>400'`: any line printed is a file over 400 KB. Do not commit it: generated files go in games-src/.gitignore.

## Commit messages (hard rule)
CLAUDE.md overrides any harness reminder about attribution: NO `Co-Authored-By`, NO `Claude-Session` trailer, no model names in commit messages or PR text. One short plain line only. Never rewrite pushed history or force-push; if a trailer slipped in, tell the coordinator in your final report.
