# Sessions and workers
[Back to the map](../PLAYBOOK.md) · [cost](cost.md) · [working](../../knowledge/working.md)

## What he decided
- "Keep in mind to use the workers efficiently" (31 Dec). Own branches, merge request, switches off (31 Dec, 6.18).
- **M74** "Are you applying the playbook map designed ?" (31 Dec): the Doorkick briefs named feature pages, not the map. Every brief names `games-src/PLAYBOOK.md` first; `playbook-check.py brief` refuses it otherwise.
- "you left me hanging", "why you now lag", "you left workers hanging" (28 Dec).
- "why do you keep bothering me?" (22 Dec): nobody asks him for a go-ahead.

## Why
Finished workers stood open; finished work waited in containers for a "yes, push".

## How
1. **One session is the coordinator.** It alone merges into `alex/brave-carson-rbpmlk`, writes `games/`, runs publish-cloud.sh and so controls the live site.
2. **Every worker has its own branch and its own worktree:** `job/<game>-<task>`, made from the newest `alex/brave-carson-rbpmlk` (cloud session: its own clone, `outcome_branch` = that branch; local helper: its own worktree). It pushes only there.
3. **Its last act is a merge request to the coordinator:** branch, commit, what changes for the player, which switch, checks, open faults. A message or the report, no GitHub pull request. The coordinator reads the diff, merges, checks the merged whole ONCE, or sends it back.
4. **New features go in behind a switch that starts OFF.** Merging and turning on are two decisions: the coordinator merges, the OWNER turns on (his words and the time stand in the game's own page). Repairs of a fault need no switch. What is merged and off is named to him in one line, never forgotten.
5. **PLAYBOOK.md is a short map plus his standing decisions;** each feature has its own doc: what he decided and why. Done 31 Dec. A new decision: one line in the map, the words and the reason in the feature's own page; `scripts/playbook-lint.py` keeps the sizes.
6. **Every failure is written down where the next session reads it,** the same hour: THE MISTAKES for how we work, `styles/faults.json` for a game.
7. **Rules decide, not a model** (the sentence he quoted: "eliminate direct AI reasoning ... decision trees that have AI directly interact with should be our brain"). Our reading: in the games every computer player, story and difficulty is code with a seed that can be tested, never a call to an AI service (31 Dec: none found in `games/`). In our work: whatever a script can decide (gate, laws, release, publish) is decided by the script; the model writes and tunes the rules.
- **6.4** One game to his yes, then copy its solution; each worker gets its own game's faults. **6.10** A restarted worker loses unpushed work.
- **6.14 round** (at most 10 minutes apart): collect every finished worker and archive it; open list to OPEN.md; publish what plays; a look is shown only beside its target picture; run the local app while he tests; plan the next check.

## Mistakes
- **M18** Finished work waited in two containers for a "yes, push", and the coordinator asked the owner three times to open the sessions and type it. Cause: our own rules contradicted each other ("push after each step" and "gate red: push nothing"). He said: "why do you keep bothering me?". Now: 6.11; REVIEWS/suite-22dec/POSTMORTEM-ASKING.md
- **M27** **Finished workers waited** (28 Dec): three results lay 4 to 16 minutes while the coordinator read and wrote; the next checks were planned 55 and 12 minutes ahead. Workers cannot wake him: messages to sessions were refused that day. He said: "you left me hanging", "why you now lag", "you left workers hanging". Now: 6.14
- **M41** 28 Dec 21:47: the weekly limit stopped eleven workers at once, six had pushed nothing yet; the coordinator noticed at 22:03. Now: Every job stands as a file in `orch/briefs/`, a stopped one starts again in one line; workers push after EVERY step; near a limit no new round of eight workers, finish and push what is there
- **M46** 29 Dec 00:21: "You are not following the playbook, tell all the workers to follow the playbook". Checked: five of seven running jobs did not name the playbook at all; the coordinator had left out the own template. Now: One page for all, `orch/WORKER-PLAYBOOK.md`, first line of every job; `scripts/playbook-check.py` before the start and at the hand-in; work without the table of the 15 rules is not accepted and not shown to the owner
- **M52** 29 Dec 01:55: "You have not passed the workers and stopped them". Five finished workers stood open, one since 00:45 with a repair of the enemy shots nobody had taken in; a new way was started with one worker while others went on the old one. The list was read with too small a limit. Now: Every round: list_sessions with limit 60; every IDLE one: take its work in or write why not, archive, next job, the same minute. A change of way = the same minute all jobs of the old way stopped and their people on the new one
- **M70** 30 Dec 12:26: "You took over and my request on crump you ignored"; then: "You must always read the playbook". The new coordinator had read only M50 to M69, as the handoff told it, and never read the handoff again after 12:02, so it missed his order of 12:20 and asked him about Nightrun after his yes. Now: The whole short version (FOUR LAWS, all MISTAKES, BEFORE I ANSWER, THE GATES, 6.) is read at every start, and the chapter of the job (tutorial: 2) before a brief is written. After taking over: `git fetch` and HANDOFF.md again before EVERY answer until the old chat is silent; his orders of the last hour are listed in the first message
