# Bug report rollout brief (owner, 19 Dec 2026: "roll out the bug report to all games as MCP")
Owner authorisation: Alex (repo owner) approved this. Repo /home/user/spotify_to_ytmusic, branch alex/brave-carson-rbpmlk (never main).
Read first: CLAUDE.md, games-src/WORKER-COMMON.md, REVIEWS/bugreport-final.md, REVIEWS/bugreport-mcp-design.md. Skills: karpathy-guidelines, ponytail.

## Rollout worker (games listed in your prompt), ONE task ~30 min
Per game, copy the Wildhaven pattern:
1. The game's build.py appends games-src/shell/gx-devreport.js (see games-src/wildhaven/build.py ~line 46).
2. Add a small dev.js-style file defining window.GXDEV_GAME() returning {summary, G} (see games-src/wildhaven/src/dev.js): summary = screen/phase, whose turn, seed, players, last log; G = full engine state JSON clone. Inert unless ?dev=1 (and ?scn=...-devreport).
3. Build dir and slug: games-src/scripts/build-all.py GAMES table.
Do NOT edit games-src/shell/gx-devreport.js, scripts/devserve.py or scripts/gx-mcp.js (the MCP worker owns them); if you need a change, append it to games-src/REVIEWS/bugreport-rollout-notes.md.
Verify per game: build passes; without ?dev=1 there is no Bug tab and no F1 listener; with ?dev=1 F1 captures a note (model: scripts/devreport-test.js; adapt, do not rewrite). Never deploy; the coordinator deploys.

## MCP worker (Opus), ONE task
Build the phase-2 server from REVIEWS/bugreport-mcp-design.md: games-src/scripts/gx-mcp.js, a local stdio MCP server (127.0.0.1 only, dev only) with tools getState, screenshot, loadScenario, listScenarios, tap, key, type, runChecks, pendingReports (reads games-src/.reports/*/report.md the owner sent with the Bug tool). Generic over slug (any game that defines GXDEV_GAME). Add `.mcp.json` at the repo root registering it as `game-dev`. Prove it on Wildhaven end to end with a script that starts it, calls getState/loadScenario/tap/screenshot over stdio, and passes. Write usage to games-src/BUGREPORT-MCP.md (10 lines).

## Rules (all)
Touch only your files; commit small; `git fetch origin alex/brave-carson-rbpmlk` then `git merge origin/alex/brave-carson-rbpmlk` before every push; never force-push; explicit `git add <paths>`; one command per step, no heredocs or chained commands (use the Write tool for files); no AI attribution, no original game/publisher/designer names anywhere; do not touch Mainhattan Overdrive; never run --approve-visual; do not message the owner; if a command is blocked, stop and say so.
Finish: write games-src/REVIEWS/<your-name>-final.md (5 lines: done, remaining, evidence) with the Write tool, push, stop.
