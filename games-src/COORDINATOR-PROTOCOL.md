# Coordinator: how to run the work (rewritten 22 Dec 2026; the version of 19 Dec contradicted the playbook and is gone, see git)
PLAYBOOK-MISTAKES.md holds the rules. This page is only the routine. Where they differ, the playbook wins and this page gets corrected the same day.

## Start of a session, and after every context summary
1. CLAUDE.md, THE MISTAKES and THE GATES in the playbook, newest section of HANDOFF.md.
2. `cd games-src && python3 scripts/facts.py`: what is live, newer than live, saved on side branches, which servers run. **A summary or a note is a hint, not a fact:** anything
   in it about live, blocked, ready, included or waiting is checked before it is used or repeated.
3. Owner notes first, then finished workers, then new work.

## Each check (about every 24 minutes)
Owner notes > `git fetch origin alex/brave-carson-rbpmlk` (this branch by name, never plain `git fetch origin`: it hangs) > list_sessions once > saved/* branches > rebuild changed games
for localhost > play one game by hand (gate F, rule book open) > start what is next > record it in the playbook, chapter 7 > plan the next check.
A worker that asks or hangs is replaced (6.11). Builds and tests: several at once, each about a minute.

## Working through the night (from the owner's Reddit thread, 28 Dec; ../knowledge/autonomous.md)
Open jobs: `orch/QUEUE.md`, updated at each start and end of a job. Questions: numbered in HANDOFF.md with a recommendation; build that behind a flag and go on. Every brief ends: "last act: one message of 5 lines to the session that started you". A turn does not end with ready rows and free places without a reason in the row.

- Owner 28 Dec 18:56: "you allocate workers and you coordinate, why you now lag": three finished jobs lay 4 to 16 minutes while the coordinator read and wrote. So: first collect and hand out, then answer; reading, writing and testing of more than 5 minutes go to a worker; while jobs run a check stands in the plan, at most 12 minutes ahead.

## Workers
The owner's number is cap and target (now 50, playbook 6.8), one game and one deliverable each, model by difficulty, brief = playbook chapter 6 + the faults of this game seen by hand, with rule numbers.
Before sending: no order in it may protect something of ours against a published rule (3.5c), and it says what to do when a gate is red (6.11).

## Before every answer to the owner
- ANSWER-CHECK.md appears by itself after WrapUp; go through it. facts.py was run in this turn if the answer says anything about live, published, blocked or pushed.
- Short, plain, what he can do or see now first. No question that a rule already answers.

## Publishing
Playbook 6.12. Each try gets a row in DEPLOYS.md, also a refused one. After a deploy: `python3 scripts/game-status.py`, commit games/status.json, then facts.py: the page must read "= branch".

## Handoff
Newest section first in HANDOFF.md, at most 30 lines, each fact with its time and how it was checked ("facts.py 16:30", "played", "worker says"). At about 100k tokens of context.
- Before archiving a session: its status says IDLE is not enough; every file its report names must be on the branch (28 Dec: one was archived while it still worked).
