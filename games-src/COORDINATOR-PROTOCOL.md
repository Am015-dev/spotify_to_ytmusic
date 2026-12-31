# Coordinator: how to run the work (rewritten 22 Dec 2026; the version of 19 Dec contradicted the playbook and is gone, see git)
PLAYBOOK.md (map) and the pages in playbook/ hold the rules. This page is only the routine. Where they differ, the playbook wins and this page gets corrected the same day.

## Start of a session, and after every context summary
1. CLAUDE.md, PLAYBOOK.md, PLAYBOOK-MISTAKES.md, newest section of HANDOFF.md.
2. `cd games-src && python3 scripts/facts.py`: what is live, newer than live, saved on side branches, which servers run. **A summary or a note is a hint, not a fact:** anything
   in it about live, blocked, ready, included or waiting is checked before it is used or repeated.
2b. Before any work, brief, report or publishing on a game: `python3 scripts/style-gate.py <game>`: its ONE style page and every fault he named. A new complaint goes into `styles/faults.json` in his words THE SAME MINUTE, state open.
3. Owner notes first, then finished workers, then new work.

## Each check
playbook/workers.md (round, 6.14) and playbook/cost.md (6.16), nothing else: collect, archive, publish what plays, link to the owner, one line of cost. The next worker starts only by cost.md. `git fetch origin alex/brave-carson-rbpmlk` by name, never plain. A worker that asks or hangs is replaced (6.11).

## Working through the night (only when he orders it for that night, with a limit: 6.16.6) (from the owner's Reddit thread, 28 Dec; ../knowledge/autonomous.md)
Open jobs: `orch/QUEUE.md`, updated at each start and end of a job. Questions: numbered in HANDOFF.md with a recommendation; build that behind a flag and go on. Every brief ends: "last act: one message of 5 lines to the session that started you". A turn does not end with ready rows and free places without a reason in the row.

## Workers
Own branch and worktree each, merge request to you, you alone merge, switch on only by his word, publish: playbook/workers.md.
At most 3 (playbook/cost.md), one game and one deliverable each, model by difficulty, brief = BRIEF-TEMPLATE.md + the faults of this game seen by hand, with rule numbers.
Before sending: no order in it may protect something of ours against a published rule (3.5c), and it says what to do when a gate is red (6.11).

## Before every answer to the owner
- ANSWER-CHECK.md appears by itself after WrapUp; go through it. facts.py was run in this turn if the answer says anything about live, published, blocked or pushed.
- Short, plain, what he can do or see now first. No question that a rule already answers.

## Publishing
playbook/publishing.md. Each try gets a row in DEPLOYS.md, also a refused one. After a deploy: `python3 scripts/game-status.py`, commit games/status.json, then facts.py: the page must read "= branch".

## Handoff
Newest section first in HANDOFF.md, at most 30 lines, each fact with its time and how it was checked ("facts.py 16:30", "played", "worker says"). At about 100k tokens of context.
- Before archiving a session: its status says IDLE is not enough; every file its report names must be on the branch (28 Dec: one was archived while it still worked).
