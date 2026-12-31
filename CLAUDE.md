# Game Night Shelf: read first (keep under 3 KB)

Browser board games, live from `games/` at https://am015-dev.github.io/spotify_to_ytmusic/. Branch `alex/brave-carson-rbpmlk`,
never main. EVERYBODY: first `games-src/PLAYBOOK.md` (map, his decisions), then the one page for the job.
COORDINATOR: `games-src/COORDINATOR-PROTOCOL.md`, `HANDOFF.md`. UI: `games-src/UI-BAR.md`.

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
- Judges' marks order the next work, they stop no repair (29 Dec); a new LOOK stays switched off until the owner's yes, and the
  orchestrator saw the shots.
- Nightrun RELEASE (owner, 31 Oct): playable, sellable at $5. Freeze lifted for WORKER-RULES.md 19; rules 15-18 stay.

## How we work (details: the pages in `games-src/playbook/`)
- COST (owner, 29 Dec): at most 3 workers, one game at a time (`cost.md`). Always set the model.
- Own branch `job/<game>-<task>` per worker; only the coordinator merges and publishes; new features start switched off (`workers.md`).
- TEST ONCE (owner, 23 Dec); no game is played through on the page (`testing.md`).
- EVERY worker: first `games-src/orch/WORKER-PLAYBOOK.md`; its table in the report or the work is not accepted (`scripts/playbook-check.py`).
- Skills, you and every worker: karpathy-guidelines, ponytail, i-have-adhd (read its SKILL.md).
