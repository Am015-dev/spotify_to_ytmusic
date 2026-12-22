# Coordinator protocol (written 19 Dec 2026 after 4 hours of mistakes; read before anything else)
> **PLAYBOOK-MISTAKES.md (22 Dec) wins where this file differs: sizes, text, pacing, tutorials, worker count, looking at pictures.**

## Never ask the owner
- Decide, act, report results in a few lines. No questions, no option lists, no "your go-ahead". He is angry about being asked.
- The ONE thing only he can do is allow a command that auto mode blocks (the deploy). State it once, in one line, in the handoff; never end a report with it.

## Start of session (10 minutes, no more)
1. Read CLAUDE.md, this file, games-src/HANDOFF.md (newest section first), games-src/WORKER-COMMON.md.
2. `git pull`, `git log --since="1 hour ago"`, tail of games-src/REVIEWS/SCORES.csv.
3. `list_sessions(children:true)` only to see names; use `get_session(id)` for the real state (the list view lags and made me kill live workers).
4. Schedule the autonomous cycle: `send_later` every 5-8 min with a self-contained prompt (what to check, what to spawn, never ask the owner).

## Workers
- Up to 10 at once, one deliverable each (~25 min), brief = objective, files/dirs, how to verify, output file, rules. Model: Haiku mechanical, Sonnet well-specified code and fixes, Opus only for open design, cross-system/shell work and independent reviews. After a failed attempt, one tier up.
- Every brief says: one simple command per Bash call, no heredocs, no && ; | chains, Grep/Read/Glob for search, Write/Edit for files, commit and push after each fix (explicit `git add`, fetch, merge, push), NO AI attribution, never deploy, never --approve-visual, print DONE.
- Liveness: first `get_session` 2 minutes after spawn: a task_summary means alive (30-60 s start-up is normal, do not kill). No summary and no connection after 3 minutes = respawn once. Blocked on a permission prompt or finished = `archive_session` at once. Never leave idle sessions.
- Batch by defect TYPE, not by game (one worker for all PC text-size flags, one for contrast, etc.).

## Measure first, look last (tokens)
- Numbers before pictures: contact-sheet flags files (text size, contrast, clipped, offscreen, plus layout: overlap, smallboard, covered, cut), scenario results, DOM measurements via page.evaluate or the game-dev MCP (getState, evalJS, act, getLogs; node games-src/scripts/gx-mcp.js).
- Read a sheet or screenshot only once per mode at the end, to judge looks and art; max 3 images per game per task. Never paste flag files or logs longer than ~30 lines: grep or count.
- Never change a checker to make a game pass unless the check is provably wrong (hidden element, SVG defs); say so in the commit.

## Review gate and "done"
- Done = independent Opus reviewer, one per game, scores every column of REVIEWS/SCORES.csv >= 7, plus clean sheets and green scenarios. A worker's report is never "done".
- Reviewers play the game, change no code, append a row to SCORES.csv and write REVIEWS/<game>-review.md with the top 5 defects and where.
- Layout 4-5 on small phones was the defect in EVERY review on 19 Dec: fix shared causes once in games-src/shell as opt-in features (see shell/LAYOUT-API.md), prove on one game, then roll out by cluster.

## Deploy
- `cd games-src && bash scripts/baselines.sh pull && python3 scripts/build-all.py --deploy <slugs>` (own gates; never VIS_SLUGS=","). Then `git checkout -- games/mainhattan-overdrive/offline.json games/status.json`, add-update.py entries, explicit git add, fetch+merge+push, verify the live md5 after the Pages run (~10 min). At most every 30 min, one build-all call.
- After EVERY deploy also run `python3 games-src/scripts/game-status.py` and COMMIT games/status.json (the shelf's "v<N> · date" chips read it; earlier coordinators reverted it with git checkout, so the shelf stayed at "v1 · 5 Dec" until 19 Dec 16:00). Only revert games/mainhattan-overdrive/offline.json.
- Auto mode blocks the deploy command for the coordinator. Do not work around it (no scripts, no manual copies into games/). Write it once in HANDOFF.md ("deploy needs the owner's Allow click or him running the command") and keep working.

## Context and handoff
- Stay under 100k tokens of context; at ~80k write the newest section of games-src/HANDOFF.md (state, running worker ids, scores, blockers, next steps) and push. Do not read built html, x.js, or whole review files: grep for what you need.
- Keep the autonomous cycle scheduled; before the session ends make sure a send_later exists for the next check.

## Advisor additions (read-only Opus advisor, 19 Dec)
- Order per game: measurements -> ONE batched fix worker -> one Sonnet review (cheap first pass) -> one Opus review (final, fun/art only). No per-flag fix workers before the measurement pass.
- A task that fails twice: do it yourself or drop it; never spawn a third time. A worker with get_session showing no task_summary and context 0 at +2-3 min is dead: respawn once.
- Fill briefs from templates, not by hand: keep one brief per defect type in games-src/briefs/<type>.md (layout, text-size, contrast, balance, review) and pass the game list; create a file the first time you write that brief a second time.
- If one defect shows up in 2+ games, fix it once in games-src/shell (opt-in) and re-measure all games.
- Status to the owner: max 3 lines (shipped, running, next). A blocked deploy: one line at the top, "Deploy ready: <cmd>", once; then keep working.
- HANDOFF.md: newest section first, <= 30 lines of facts: running session ids and tasks, pushed shas, open tasks in priority order, deploy state, known-bad checks. Update after every deploy.
- A standing Bash allow rule for the deploy command in .claude/settings.json is a change only the owner can make; mention it once in HANDOFF, nothing more.

## Evidence rule (advisor, 19 Dec 17:30; owner found obvious bugs the gates never looked at)
- Gates must run the REAL flow (title -> Play -> tutorial steps -> 10 act() moves) at 375x553, 390x844, 1280x800 and 2048x1146, not only ?scn= at phone size. Script: games-src/scripts/gate-wide.js (built by the audit-gate worker). Fails on: content <60% of viewport, elementFromPoint covering a control/die, text contrast <4.5, tutorial pointer missing/offscreen, cut-off by overflow, getLogs errors, rule asserts (getState before/after act).
- A fixer's report without the gate output for its game at all 4 viewports is rejected ("not verified" = not done; send back, never accept).
- Add an owner-persona reviewer (Sonnet): open game at 2048x1146 and phone, play 60 s from the title, list the first 5 things that look broken, no scoring. Opus scores only games that pass the script.
- Fix bugs shared across games ONCE in games-src/shell, not per game. Don't score before the script passes.
- Worker count: up to 20 (owner, 22 Dec); before that: advisor says 4 verified ones beat 10 unverified. Every worker must deliver evidence; never start a new worker for a game whose last report lacked it.
- Owner notes: copy games-src/.reports/<ts>/ to games-src/OWNER-NOTES/<ts>/ and push (cloud workers cannot see .reports); local test server: devserve.py --builds (see HANDOFF).

## Four gates before the owner sees a game (advisor, 19 Dec 18:20; owner: "you keep making the same mistakes")
- G1 layout: `scripts/prepush-gate.sh <slug>` must print GATE PASS (gate-wide row all zero, pre-existing failures NOT excused). Report without the pasted row is rejected.
- G2 rules+strategy: `scripts/playbot.js <slug>`: >=2 legal choices per turn, RULES-CHECKLIST.json predicates, no stalls, greedy beats random >=65%.
- G3 vision critic: one Sonnet per game, parallel, 4 screenshots (title + mid-game at 2048x1146 and phone); must list >=5 defects or say none; defects go back to the fixer.
- G4 owner channel: bug tool must work end to end (`scripts/bugtool-e2e.js`: top-level, shelf iframe, path-prefix proxy).
- Focus set until gates pass: crown-city-smash, gloamwar, redline-rally, shipwreck-isle, sands-of-qamar. Do not start polish workers outside it (eternal/shelf/short-fuse leftovers etc.) until these 5 pass G1-G3. Tell the owner only what passed.
