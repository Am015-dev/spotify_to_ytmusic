# Game Night Shelf: read this first (keep this file under 3 KB)

Browser board games, live from `games/` at https://am015-dev.github.io/spotify_to_ytmusic/. Branch `alex/brave-carson-rbpmlk`,
never main. COORDINATOR: read `games-src/COORDINATOR-PROTOCOL.md` first. Next steps: `games-src/HANDOFF.md`. How-to: `games-src/PLAYBOOK.md`. UI standard: `games-src/UI-BAR.md`. Knowledge by topic: `knowledge/START.md`.

## Hard rules
- Never write an original game's, publisher's or designer's name in the repo or on the site. No model names, no Co-Authored-By,
  Claude-Session or other AI attribution in files, commits or PRs.
- Don't edit Mainhattan Overdrive. Nightrun belongs to this orchestrator.
- Game workers: first load Skills boardgame-builder, fun-game-design, impeccable; read board-first-play.md.
- FOUR LAWS (PLAYBOOK-MISTAKES.md, top): the eye stays, always clear what next, random taps lose, nothing missing. Measured in laws.json.
- Never unwire owner art (assets-inbox/<game>); free art fills empty slots only.
- Before pushing: `git fetch origin alex/brave-carson-rbpmlk && git merge`; never force-push; `git add` explicit paths only.
- Blocked command: never try it another way; do the rest, push, report it in one line. Decide, never ask; never wait. Red gate: `games-src/scripts/save-work.sh`.
- Screenshots vs benchmarks (URLs); no visual deploy unless every critic row >= 7 and the orchestrator saw the shots.
- Nightrun RELEASE (owner, 31 Oct): playable, sellable at $5. Freeze lifted for WORKER-RULES.md 19; rules 15-18 stay.

## How we work
- Workers: the owner's number N (now 50) is cap AND target: fill up to N while work is open, never more. Fewer = say why (PLAYBOOK 6.8).
- One task = ~30 min and ONE deliverable, fully briefed up front (games-src/BRIEF-TEMPLATE.md). Then 5 report lines and stop.
  No idle workers, no self-wake-ups, no follow-up messages except the owner's new bug reports.
- Model by task complexity, always set it: HAIKU = mechanical, checklist, no judgement (run tests, bisect by flag,
  copy, list, wire known ids, data-table edits). SONNET = well-specified code, bugs, tuning to a measurable gate, research.
  OPUS = open design/feel, cross-system changes, reviewer scoring, anything a cheaper tier failed twice. Escalate one tier after a
  failed attempt; never Opus for chores.
- TEST ONCE (owner, 23 Dec; PLAYBOOK-MISTAKES 6.13): never run a test again that passed on the same code; only the test of what changed, the full set one time
  before the push, publishing = one `--deploy` run. Unfinished work is switched off by default (flag), so nothing gets reverted.
- Done = the independent audit passes (games-src/scripts/ui-audit.spec.js), never a worker's self-report.
- Orchestrator: deploys at most every 30 min, stays under 100k tokens of context (hand off with a HANDOFF note), reports to the
  owner once per round with live times in UTC.
- Read less: start from `games-src/scripts/find.sh --maps` and the game's MODULES.md; read only the line ranges you change; never
  read built html, x.js or joined ui.js. Edit the file that owns the function.
- Prove a change on one game, owner says yes, then roll out. Shared/shell changes deploy all games in ONE build-all call.
- Stamp deployed files (stamp-copyright.py). Live deploys that pass their checks are pre-approved.
- Owner 24 Nov: never ask him for approval; decide, act, one-line report. Skills, you and every worker: karpathy-guidelines, ponytail (saves tokens), i-have-adhd (read its SKILL.md).
