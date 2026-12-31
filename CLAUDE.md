# Game Night Shelf: read first (keep under 3 KB)

Browser board games, live from `games/` at https://am015-dev.github.io/spotify_to_ytmusic/. Branch `alex/brave-carson-rbpmlk`,
never main. COORDINATOR: first `games-src/COORDINATOR-PROTOCOL.md`. Next: `games-src/HANDOFF.md`. How: `knowledge/START.md`,
`games-src/PLAYBOOK.md`. UI: `games-src/UI-BAR.md`.

## Hard rules
- Never write an original game's, publisher's or designer's name in repo or site. No model names, Co-Authored-By,
  Claude-Session or other AI attribution in files, commits or PRs.
- Mainhattan Overdrive and Nightrun: only the orchestrator edits and publishes them (owner's yes, 28 Dec); keep a copy of the last version.
- Game workers: first load Skills boardgame-builder, fun-game-design, impeccable; read board-first-play.md.
- EVERY game, before anything else: `python3 games-src/scripts/style-gate.py <game>` = its ONE playbook page (`games-src/styles/`) and
  the faults the owner named. New complaint: into `styles/faults.json` in his words the same minute. It stops publishing.
- FOUR LAWS (PLAYBOOK-MISTAKES.md): the eye stays, always clear what next, random taps lose, nothing missing (laws.json).
- Never unwire owner art (assets-inbox/<game>); free art fills empty slots only.
- Before pushing: `git fetch origin alex/brave-carson-rbpmlk && git merge`; never force-push; `git add` explicit paths.
- Blocked command: never try another way; do the rest, push, report in one line. Never ask or wait; decide, act, one-line
  report (owner 24 Nov). Red gate: `games-src/scripts/save-work.sh`.
- Screenshots vs benchmarks (URLs); no visual deploy unless every critic row >= 7 and the orchestrator saw the shots.
- Nightrun RELEASE (owner, 31 Oct): playable, sellable at $5. Freeze lifted for WORKER-RULES.md 19; rules 15-18 stay.

## How we work (more: `knowledge/working.md`)
- COST (owner, 29 Dec; PLAYBOOK-MISTAKES 6.16): at most 3 workers, one game at a time; no worker starts by itself; two rounds a game,
  then the owner plays; no night rounds or timers without his order and a limit; more than 3 workers or $50: price in one line, his yes.
- One task = ~30 min, ONE deliverable, briefed fully (games-src/BRIEF-TEMPLATE.md); 5 report lines, stop. No idle workers.
- Always set the model: HAIKU = mechanical (tests, bisect, copy, list, wiring, data tables). SONNET = specified code, bugs,
  tuning to a gate, research. OPUS = open design/feel, cross-system, review scoring, twice failed. Up one tier after a fail.
- TEST ONCE (owner, 23 Dec; PLAYBOOK-MISTAKES 6.13): no passed test again on the same code; test what changed, full set once
  before push, publishing = one `--deploy`. Unfinished work is off by a flag, so nothing gets reverted.
- Done = the independent audit (games-src/scripts/ui-audit.spec.js), never a self-report.
- Orchestrator: deploys at most every 30 min, under 100k tokens of context (HANDOFF note), reports to owner once per round, UTC.
- Read less: `games-src/scripts/find.sh --maps`, the game's MODULES.md, only lines you change; never built html, x.js or
  joined ui.js. Edit the file that owns the function.
- Own branch `job/<game>-<task>` for each worker, merge request to the coordinator, who alone merges and publishes; new features
  behind a switch that starts off, the owner turns them on (6.18).
- Prove a change on one game, owner says yes, roll out. Shared/shell changes: all games in ONE build-all call.
- Stamp deployed files (stamp-copyright.py). Deploys that pass their checks are pre-approved.
- EVERY worker: first `games-src/orch/WORKER-PLAYBOOK.md`; its table in the report or the work is not accepted (`scripts/playbook-check.py`).
- Skills, you and every worker: karpathy-guidelines, ponytail, i-have-adhd (read its SKILL.md).
