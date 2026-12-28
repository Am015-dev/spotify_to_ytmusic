# Second tidy-up (28 Dec): done where it says archive, except orch, W briefs, BOARD-FEEL, ART-PROMPTS-3D and test pages; deletes wait for the owner
A proposal, not a rule. Back to [start](../START.md). Sizes are tracked files; "who refers" is a text search of the whole repo (code and notes), so a name built at run time could be missed.

## Already moved (nothing outside the archive referred to them)
`BRIEF-PUBLISH.md` to `archive/briefs/`; `WORKER-COMMON.md`, `free-assets-skill-ref.md` to `archive/`.

`BRIEF-LAWS-FIX.md` and `REFERENCE-UI.md` stay in `games-src/` for now: the new pages `teaching.md` and `screens.md` link to them. Archive them when those pages carry the rules themselves.

## Do first
1. `games-src/iron-meridian/`: notes that do not belong in a public repo.
2. `games-src/BRIEF-TEMPLATE.md`: remove the mail address.
3. An "archive" below means `git mv` into `knowledge/archive/`, after repointing whoever refers to it. A "delete" needs the owner's or coordinator's yes.

## Loose files in games-src/
| What | Size | Who refers to it | Last change | Proposal | Reason |
|---|---|---|---|---|---|
| `ANSWER-CHECK.md` | 1 KB | hook answer-check.py, playbook | 2026-12-22 | keep | shown before each answer |
| `ART-HOWTO.md` | 7 KB | gloamwar/build.py, art-packs.py | 2026-12-22 | keep | used by code |
| `ART-PROMPTS-3D.md` | 6 KB | FACELIFT.md, games/facelift.html | 2026-10-03 | archive with FACELIFT | one finished art round |
| `ASSET-INBOX.md` | 32 KB | inbox-report.py, assets-inbox/README.md | 2026-10-18 | keep | owner art routine |
| `ASSET-WIRING.md` | 7 KB | guard.py, ingest-assets.py, Nightrun | 2026-10-22 | keep | used by code |
| `BOARD-FEEL.md` | 2 KB | only the now archived WORKER-COMMON | 2026-12-22 | archive after feel.md has its rules | writers of that page may be reading it |
| `BRIEF-2d-games.md` | 11 KB | clarity-briefs/ | 2026-10-04 | archive with clarity-briefs | old round |
| `BRIEF-COMPLETE.md` | 7 KB | coverage.py, playbook | 2026-12-28 | keep | how law 4 is counted |
| `BRIEF-GAMEFEEL.md` | 6 KB | build-all.py, feel tests, design notes | 2026-12-22 | keep | still cited by tools |
| `BRIEF-GATE-A.md` | 3 KB | one post-mortem | 2026-12-22 | archive | 22 Dec round is over |
| `BRIEF-JOURNEY.md` | 6 KB | playbook, wildhaven | 2026-12-22 | keep | cited by the playbook |
| `BRIEF-PLAYABLE.md` | 12 KB | an old -next page, one review | 2026-12-22 | archive | round is over |
| `BRIEF-REVIEW.md` | 4 KB | one asset note | 2026-11-08 | archive | round is over |
| `BRIEF-TEMPLATE.md` | 10 KB | CLAUDE.md, playbooks | 2026-12-22 | keep | current. It holds a personal mail address in a public repo: take it out |
| `BRIEF-games.md` | 6 KB | boardgame-builder skill, README | 2026-10-04 | keep | cited by the skill |
| `BUGREPORT-MCP.md` | 2 KB | one final report | 2026-12-19 | archive | tool note, nobody reads it |
| `CHALLENGE-RESULT.md` | 14 KB | two challenge tests | 2026-12-28 | keep | new result |
| `CHECK-SPEED.md` | 2 KB | playbook, token-measure.py | 2026-10-13 | keep | cost numbers |
| `COMPLETE.md` | 5 KB | coverage.py, handoff | 2026-12-28 | keep | true content list |
| `COORDINATOR-PROTOCOL.md` | 2 KB | CLAUDE.md | 2026-12-28 | keep | current |
| `COVERAGE.md` | 26 KB | coverage.py, tests | 2026-12-28 | keep | generated |
| `DEPLOYS.md` | 32 KB | facts.py, publish-cloud.sh | 2026-12-28 | keep | current |
| `FACELIFT.md` | 87 KB | next-wave.py, game-status.py | 2026-10-10 | keep | scripts read it |
| `FLOW-EXPANSIONS.md` | 22 KB | flow-marks.py, doorkick build | 2026-12-23 | keep | used by code |
| `FREE-ASSETS.md` | 42 KB | skills, licence audit | 2026-09-30 | keep | licence trail |
| `FREE-PACKS.md` | 13 KB | nothing found | 2026-11-08 | archive together with free-packs/ | its pictures are linked from it |
| `FX-SOURCES.md` | 1 KB | one brief | 2026-11-17 | keep | licence trail |
| `HANDOFF.md` | 6 KB | CLAUDE.md, many | 2026-12-28 | keep | current |
| `JOURNEY-END.md` | 5 KB | shell/gx-stage-end.js | 2026-12-05 | keep | used by code |
| `LAWS.md` | 5 KB | laws.py | 2026-12-23 | keep | generated |
| `LICENSE` | 1 KB | legal | 2026-10-03 | keep | licence |
| `MISSING-ASSETS.md` | 95 KB | next-wave.py and others | 2026-10-10 | keep | scripts read it |
| `MISTAKES.md` | 5 KB | scenario code and check notes, by number | 2026-12-22 | keep | the numbers are cited |
| `NAMES-REGISTRY.md` | 1 KB | story standard | 2026-12-22 | keep | stops double names |
| `NEXT-WAVE.md` | 185 KB | next-wave.py | 2026-12-08 | keep | generated |
| `PLAYBOOK-FILM-LOOK.md` | 14 KB | playbook, knowledge/3d-look | 2026-12-28 | keep | current |
| `PLAYBOOK-MISTAKES.md` | 65 KB | CLAUDE.md, everything | 2026-12-27 | keep | wins over other rules |
| `PLAYBOOK.md` | 23 KB | CLAUDE.md | 2026-12-28 | keep | tools and routines |
| `PRODUCT-BAR.md` | 5 KB | old AUDIT-PRODUCT reports | 2026-10-04 | archive | replaced by the four laws |
| `PROMPTS-FILM-LOOK.md` | 15 KB | film-look skill | 2026-12-28 | keep | current |
| `README.md` | 8 KB | many | 2026-12-28 | keep | front page |
| `STORY-BIBLE-STANDARD.md` | 8 KB | story-lint.js | 2026-12-28 | keep | used by code |
| `TABLETOP-SPEC.md` | 4 KB | gloamwar, wildhaven code | 2026-12-22 | keep | used by code |
| `THIRD-PARTY.md` | 8 KB | code and credits | 2026-12-28 | keep | licences |
| `UI-BAR.md` | 4 KB | CLAUDE.md, reviews | 2026-12-22 | keep | current |
| `VARIETY-PLAN.md` | 23 KB | make-wave7.py, next-wave.py | 2026-10-13 | keep | scripts read it |
| `WIRING-TODO.md` | 23 KB | wiring-status.py | 2026-11-08 | keep | generated |
| `guard-baseline.json` | 41 KB | guard.py | 2026-12-28 | keep | build needs it |
| `look-baseline.json` | 3 KB | look-check.js | 2026-10-14 | keep | deploy gate |
| `package.json` | 1 KB | npm | 2026-10-14 | keep | tools |
| `package-lock.json` | 81 KB | npm ci | 2026-10-14 | keep | tools |
| `phfit.js` | 12 KB | lay-phone.js of 8 games | 2026-10-03 | keep | used by code |
| `playwright.config.js` | 3 KB | scenario tests | 2026-12-27 | keep | used by code |
| `ref_azul.json` | 5 KB | refpage/gen.py, dump_ref.js | 2026-10-04 | move into refpage/ | only that tool uses it; change its paths in the same commit |
| `ref_carc.json` | 20 KB | same | 2026-09-30 | move into refpage/ | same |
| `ref_dk.json` | 26 KB | refpage/gen.py | 2026-10-04 | move into refpage/ | same |
| `ref_ft.json` | 12 KB | gen.py, dump_ref.js | 2026-09-30 | move into refpage/ | same |
| `ref_kot.json` | 34 KB | gen.py, dump_ref.js | 2026-10-04 | move into refpage/ | same |
| `ref_rc.json` | 66 KB | refpage/gen.py | 2026-09-30 | move into refpage/ | same |
| `ref_xw.json` | 29 KB | refpage/gen.py | 2026-10-04 | move into refpage/ | same |
| `wiring-manual.json` | 9 KB | wiring_scan.py, inbox-report.py | 2026-10-21 | keep | used by code |

## Folders
Names are under `games-src/`.

| What | Size | Who refers to it | Last change | Proposal | Reason |
|---|---|---|---|---|---|
| `eternal-decks-roguelike-old` | 3.3 MB | one final report | 2026-12-11 | delete | dropped version, not built; git history keeps it |
| `refpage` | 21 KB | README, builds games/reference.html | 2026-10-04 | keep | live page |
| `test-results` | 1 KB | nothing found | 2026-10-13 | archive | not test output: the owner's test results for one game |
| `audit-suite-shots` | 861 KB | games/shots.html links the files | 2026-10-04 | keep | deleting breaks that page |
| `facelift-shots` | 900 KB | games/shots.html, FACELIFT.md | 2026-10-10 | keep | same |
| `shelf-shots` | 21.5 MB | games/shots.html links the files | 2026-11-08 | keep | delete only together with its rows on that page |
| `orch` | 22.8 MB | code comments cite TUTORIAL-SPEC, shell/GXST.md | 2026-12-01 | archive all but the two TUTORIAL files | old coordinator panel, 1 Dec |
| `sync` | 77 KB | builds games/sync.html | 2026-11-07 | keep | live page |
| `perf` | 31 KB | build scripts of many games | 2026-09-30 | keep | used by code |
| `net` | 441 KB | games, skill | 2026-10-06 | keep | online play |
| `lab` | 12 KB | build-all.py LAB | 2026-10-14 | keep | test mode |
| `legal` | 15 KB | its gen.py | 2026-10-04 | keep | licence pages |
| `room` | 387 KB | games and tools | 2026-10-09 | keep | used by code |
| `suite` | 51 KB | room/add-new-games.py | 2026-10-08 | keep | builds a shelf page |
| `free-kit` | 32 KB | deep-signal/free-art/compose.py | 2026-11-07 | keep | imported |
| `free-library` | 32.4 MB | credits files, wildhaven | 2026-11-08 | keep | licence trail |
| `free-packs` | 2.2 MB | FREE-PACKS.md | 2026-11-07 | archive | preview sheets |
| `flow-marks` | 249 KB | flow-marks.py | 2026-12-23 | keep | used by code |
| `clarity-briefs` | 72 KB | three old reports | 2026-10-04 | archive | round of 4 Oct |
| `briefs` | 70 KB | skill, playbooks | 2026-12-28 | archive the old R and W briefs, keep the rest | finished jobs |
| `reviews` | 3.3 MB | the old R briefs | 2026-11-20 | archive | 20 Nov; easy to confuse with REVIEWS |
| `REVIEW` | 3.0 MB | its own two reports | 2026-12-01 | archive | 1 Dec audit |
| `REVIEWS` | 95.0 MB | gates, laws, scripts | 2026-12-28 | keep | current; thin old pictures later |
| `rules-check` | 134 KB | PLAYABLE and coverage notes | 2026-11-08 | keep | rule proof |
| `coverage` | 1.0 MB | coverage.py | 2026-12-28 | keep | law 4 |
| `qa` | 699 KB | qa-bot.js | 2026-11-13 | keep | current tool |
| `asset-viewer` | 359 KB | scripts | 2026-10-22 | keep | used by code |
| `next-wave` | 6.1 MB | scripts, boards in games/ | 2026-12-23 | keep | art plan |
| `facelift-3d` | 176.9 MB | asset-viewer and guard scripts, two notes | 2026-10-13 | ask the owner | large; 3D source models |
| `anims` | 105.8 MB | Nightrun tools | 2026-10-22 | keep | source pictures |
| `audio` | 531.5 MB | game builds, licences | 2026-11-07 | keep | source and licence proof |
| `iron-meridian` | 30 KB | one old report | 2026-11-20 | delete or make private, soon | notes for a game never built; they say real names stand in them as references, which a public repo must not carry |
| `kaiten` | 69.0 MB | kaiten-kitchen build | 2026-12-27 | keep | game source |
| `sunglaze` | 11 KB | its journey files | 2026-12-27 | keep | game content |

## Shorter CLAUDE.md (3013 bytes instead of 3513)
Same rules, shorter words, one added pointer to `knowledge/`. Replace the whole file with:

````markdown
# Game Night Shelf: read first (keep under 3 KB)

Browser board games, live from `games/` at https://am015-dev.github.io/spotify_to_ytmusic/. Branch `alex/brave-carson-rbpmlk`,
never main. COORDINATOR: first `games-src/COORDINATOR-PROTOCOL.md`. Next: `games-src/HANDOFF.md`. How: `knowledge/START.md`,
`games-src/PLAYBOOK.md`. UI: `games-src/UI-BAR.md`.

## Hard rules
- Never write an original game's, publisher's or designer's name in repo or site. No model names, Co-Authored-By,
  Claude-Session or other AI attribution in files, commits or PRs.
- Don't edit Mainhattan Overdrive. Nightrun belongs to this orchestrator.
- Game workers: first load Skills boardgame-builder, fun-game-design, impeccable; read board-first-play.md.
- FOUR LAWS (PLAYBOOK-MISTAKES.md): the eye stays, always clear what next, random taps lose, nothing missing (laws.json).
- Never unwire owner art (assets-inbox/<game>); free art fills empty slots only.
- Before pushing: `git fetch origin alex/brave-carson-rbpmlk && git merge`; never force-push; `git add` explicit paths.
- Blocked command: never try another way; do the rest, push, report in one line. Never ask or wait; decide, act, one-line
  report (owner 24 Nov). Red gate: `games-src/scripts/save-work.sh`.
- Screenshots vs benchmarks (URLs); no visual deploy unless every critic row >= 7 and the orchestrator saw the shots.
- Nightrun RELEASE (owner, 31 Oct): playable, sellable at $5. Freeze lifted for WORKER-RULES.md 19; rules 15-18 stay.

## How we work (more: `knowledge/working.md`)
- Workers: the owner's number N (now 50) is cap AND target: fill to N while work is open. Fewer = say why (PLAYBOOK 6.8).
- One task = ~30 min, ONE deliverable, briefed fully (games-src/BRIEF-TEMPLATE.md); 5 report lines, stop. No idle workers,
  self-wake-ups or follow-ups except the owner's new bug reports.
- Always set the model: HAIKU = mechanical (tests, bisect, copy, list, wiring, data tables). SONNET = specified code, bugs,
  tuning to a gate, research. OPUS = open design/feel, cross-system, review scoring, twice failed. Up one tier after a fail.
- TEST ONCE (owner, 23 Dec; PLAYBOOK-MISTAKES 6.13): no passed test again on the same code; test what changed, full set once
  before push, publishing = one `--deploy`. Unfinished work is off by a flag, so nothing gets reverted.
- Done = the independent audit (games-src/scripts/ui-audit.spec.js), never a self-report.
- Orchestrator: deploys at most every 30 min, under 100k tokens of context (HANDOFF note), reports to owner once per round, UTC.
- Read less: `games-src/scripts/find.sh --maps`, the game's MODULES.md, only lines you change; never built html, x.js or
  joined ui.js. Edit the file that owns the function.
- Prove a change on one game, owner says yes, roll out. Shared/shell changes: all games in ONE build-all call.
- Stamp deployed files (stamp-copyright.py). Deploys that pass their checks are pre-approved.
- Skills, you and every worker: karpathy-guidelines, ponytail, i-have-adhd (read its SKILL.md).
````
