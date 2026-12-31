# Cost and models
[Back to the map](../PLAYBOOK.md) · [workers](workers.md)

## What he decided
- "the cost increased significantly why?" (29 Dec 09:00). Limits below replace "50 workers" (22 Dec) and "start the next at once".
- "wtf playing the game ? Look up in the web how other projects do it" (30 Dec, M71).

## Why
162 workers in nine hours, about 1,700 dollars by estimate, nearly every round NOT PASSED.

## How
1. **At most 3 workers at a time, one game at a time**, until the owner names another number for a named job. 3 is a cap, no target. No worker starts by itself when another ends.
2. A round starts only for a fault the OWNER named or one that stops play (cannot win, freezes, cannot read). Marks of judges start nothing.
3. (For faults HE named: M68, a judge decides, not he.) **Two rounds a game, then he plays.** Not better after two: stop, tell him in one line, wait for his word on this game.
4. Model by work: HAIKU for tests, lists, copies, pictures; SONNET for a described repair; OPUS only for open design or after a failed SONNET. Never one model for all.
5. One judge a round, with at most 8 pictures. No chains of newcomers.
6. No rounds at night and no timers that start work, unless he orders it for that night with a limit (workers or dollars). At the limit: stop.
7. Before more than 3 workers or more than about 50 dollars: say number and price in one line, wait for his yes. The one question rule 6.11 does not forbid.
8. Every report ends with one line: workers since the last report, estimated dollars (`cost_usd` in get_session), what is better for the player by it.
9. A session over 400k tokens is ended, not fed further; the next gets the open list only.
- Models: HAIKU = mechanical (tests, bisect, copy, list, wiring, data tables). SONNET = specified code, bugs, tuning to a gate, research. OPUS = open design or feel, cross-system, review scoring, twice failed. Up one tier after a fail.
- One task = about 30 minutes, ONE deliverable, briefed fully. 5 report lines, stop. No idle workers. The coordinator deploys at most every 30 minutes and reports once per round, UTC.

## Mistakes
- **M54** 29 Dec 01:58: "wtf the rest? You were working on 6 more games". Nine finished with NOT PASSED, were archived, and nobody got the next step; the owner was told only about Nightrun. Now: NOT PASSED is not an end: archive and start the next worker with the other way in the same minute, or write in QUEUE why the game waits. Every report to the owner names EVERY open game
- **M58** 29 Dec 02:51: "you stopped but the work was not completed, the feedback of judges is not applied". Our rule "three rounds, then stop" ended jobs with a list of named faults; the lists lay in reports, four games were parked without being asked. Now: The list of the judges IS the next job: written as numbered faults into the brief, ticked one by one; open lines go into OPEN.md and the next worker starts the same minute. Two failures = another way, never a stop. No game waits for the owner unless he said so
- **M60** 29 Dec 09:00: "the cost increased significantly why?" 162 workers in nine hours, about 1,700 dollars by estimate, about 100 of them after 03:00; nearly every round NOT PASSED, and each time the next worker started by itself, always on the dearest model. Now: 6.16 replaces "start the next in the same minute" (M54, M58, 6.14 point 2)
- **M66** The coordinator's own chat grew to 634,000 tokens (rule: 100,000); every small step read all of it again, and long lists of sessions were fetched each round. Now: At 100k: HANDOFF.md, fresh session. Lists of sessions with a small limit; results of tools cut to what is needed
- **M69** 30 Dec 11:58: "You are not following the playbook you are wasting tokens and time doing what playing like a human ???" True: the coordinator's own throwaway scripts waited 7 to 18 s a run in real time, four new jobs did not name turbo.js, he tested by hand what workers should do, and his chat stood at 765,000 tokens (34 dollars by itself, never told to the owner). Now: playbook-check.py refuses a job without the speed line. The coordinator runs no games. His own cost stands in every cost line. At 150,000 tokens he writes HANDOFF.md and a fresh session goes on, without being asked
