# Working: helpers, tests, publishing, files
**In one minute:**
1. One helper, one job, one thing to hand in, about 30 minutes, everything in the brief. Then it stops.
2. Never run a passed test again on the same code.
3. Publishing is one run that has all checks inside.
4. Cost is mostly long chats read again and again: keep them short, search, do not read.
5. Fetch and merge before every push; add files by name; never force.

The full rules stay in [the playbook](../games-src/PLAYBOOK-MISTAKES.md); where this page differs, the playbook wins.

## Brief a helper
| Rule | Proof |
|---|---|
| Start from [the brief template](../games-src/BRIEF-TEMPLATE.md): task, known faults in the owner's words, exact files and lines, how it is checked | playbook 1.6: 19 workers got one pasted complaint instead of their own game's faults |
| One job, one deliverable, about 30 minutes; no follow-ups except the owner's new bug reports | root `CLAUDE.md` |
| Always set the model: Haiku for mechanical work, Sonnet for clear code work, Opus for open design or after two failures | `CLAUDE.md`; measured $4 against $8 to 17 for the same fix round (cost-efficiency skill) |
| At most 3 workers, one game at a time (29 Dec, cost); more only with his yes to number and price | playbook 6.16; until 29 Dec 6.8, "when I say 50 workers you must use max 50" |
| A helper never asks and never waits; a blocked command is not tried another way | playbook 6.11 |
| When a helper reports: take the result, archive it, start the next | 27 Dec: 217 finished sessions left open, 8 workers instead of 50 |
| Before archiving: its files are on the branch ("idle" is not enough) | 28 Dec: one was archived while it still worked |

## Which test when (test once)
Owner: "excessively testing the same things is not allowed, it's a waste of time and tokens" (23 Dec, playbook 6.13).

| Moment | Run |
|---|---|
| While working | only the test of what you changed |
| Text, colour or picture changed | one look; no rules tests, no computer games |
| End of the job, before the push | the game's whole set, one time |
| Publishing | `--deploy` only; no `--quick` first |
| Engine or rules changed | add `--full`, once |
| One test failed for time or load | that one test again, one time |
| A check was red before your work | write it down as known; do not rebuild the old version to prove it |

- A test must fail when the game did not load; see it fail once (playbook 1.5: 28 of 28 passed on blank pages).
- Play by code at machine speed: `games-src/scripts/quick-shots.js` sends taps to the real buttons (finds covered or dead ones) and takes pictures; no sleeps (owner 28 Dec). The engine alone is not enough (M12b: 77 % won in simulation, the phone stood still after one fight).
- Done = the independent audit `games-src/scripts/ui-audit.spec.js` passes, not the helper's word (`CLAUDE.md`).
- A red gate: no worse than before, push and list it; worse, `games-src/scripts/save-work.sh <slug> "<what fails>"`.

## Publish in one go
- Every push that changes `games/` goes live by itself (playbook 6.12).
- On a helper's machine: `games-src/scripts/publish-cloud.sh <slug> [slug]` builds, deploys, commits, pushes and looks at the live page. Two games a helper (27 Dec: one by one on one 4-core machine, load 15).
- Shared code changed: all affected games in ONE `build-all.py --deploy a b c` call.
- Never switch a check off in a deploy (M19). A new picture gets a new name; never replace one that is live (6.12).
- The coordinator publishes at most every 30 minutes and only what passed (`CLAUDE.md`).
- After it: `add-update.py` for the owner's What's new, and a row in `games-src/DEPLOYS.md`.

## What costs time and tokens
| Cost | What to do | Proof |
|---|---|---|
| Long chats read again at each step | stop near 150k context, hand off; coordinator under 100k | about 98 % of tokens were re-reading ([numbers](../games-src/CHECK-SPEED.md)) |
| Reading whole files | `games-src/scripts/find.sh --maps`, then only the lines you change | one button label: 74,200 tokens before, 8,500 after |
| Reading built output | never open built html, `x.js`, joined `ui.js` | same page: a search for "Undo" 730,000 before, 21,500 after |
| Pictures | numbers first; one film before, one after (playbook 6.1) | owner's token rule, 19 Dec |
| Same tests again | the table above | M26 |
| Full review after each fix | first a cheap signal; review only when it passes | cost-efficiency skill, idea from one measured day |
| A new script that exists | search `games-src/scripts/` and other games first | owner 14 Oct: "search and copy paste" |

## Merge without loss
1. `git fetch origin alex/brave-carson-rbpmlk && git merge FETCH_HEAD` (name the branch; a plain fetch hangs).
2. `git add` explicit paths; check `git diff --cached --stat`. Never force-push, never a branch called main.
3. Push after each finished step. Never leave work only in a container.
4. A fresh copy has short history. If git says "unrelated histories", run `git fetch --unshallow origin alex/brave-carson-rbpmlk` and merge again (seen 28 Dec: that fixed it, nothing lost).
5. Never replace a picture under `games/`, never unwire the owner's art (`assets-inbox/`).

## Where each kind of file belongs
| Kind of file | Folder | Kept |
|---|---|---|
| Lesson or rule learned | `knowledge/<topic>.md` | for ever; change the line, do not add a second |
| Running rules and routine | `CLAUDE.md`, `games-src/PLAYBOOK*.md`, `COORDINATOR-PROTOCOL.md` | while used |
| Handoff | `games-src/HANDOFF.md`, newest first | 30 lines; older to `knowledge/archive/` |
| Brief for one job | the message to the helper; if needed `games-src/briefs/` | until the job ends, then archive |
| Game source, its notes and tests | `games-src/<game>/` | as long as the game |
| Shared game code | `games-src/shell/` | as long as used |
| Tools | `games-src/scripts/` | as long as something calls them |
| Live site | `games/` (only by the build) | always |
| Owner's art | `assets-inbox/<game>/` | always; never moved or deleted |
| Reports and reviews | `games-src/REVIEWS/` | idea, not tried: archive after the owner's yes |
| Proof pictures | `games-src/<game>/proof/`, under 250 to 400 KB each | idea, not tried: newest set only |
| Built files, test output | git-ignored | not at all |
| Temporary files | the session's scratch folder | the session |
| Old plans and reports | `knowledge/archive/` | for looking up; no rule there counts |

## Open
- Model choice: a 24 Nov line in the brief template sends all code to a cheap worker tool; `CLAUDE.md` names three model tiers. One should say which counts.
- `publish-cloud.sh` renews the approved title, menu and board pictures itself; older briefs say only the owner approves them.
- The playbook still names a "full sweep" and a 30-minute deploy gap; how they fit with one-run publishing by many helpers is not written down.

Back to [start](START.md).
