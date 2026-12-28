# Working alone for many hours
**In one minute:** long runs hold when (1) "done" is written down before the work, (2) somebody other than the builder judges the running game, (3) the state is in files, (4) there is a limit. More hours or more helpers alone do not make it better.

Sources, read 28 Dec: [one job per session, progress in files](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents), [planner, builder, judge](https://www.anthropic.com/engineering/harness-design-long-running-apps), [27 hours, 84 tasks](https://davidloor.com/en/blog/how-to-run-claude-code-autonomously-for-hours), [24 hours, 15 tasks](https://dev.to/numbpill3d/i-let-claude-code-run-unsupervised-for-24-hours-heres-what-happened-179a), [24 hours, 500 projects](https://kuberdenis.substack.com/p/clopus-02-a-24-hour-claude-code-run). The numbers are the authors' own. The owner's Reddit thread could not be opened from here.

| What they report | What we take |
|---|---|
| The same game maker: alone 20 min, $9, things did not react; with planner and judge 6 h, $200, playable | the round below, for look and feel only; small fixes stay one helper, one job |
| A judge finds real faults, then talks himself into passing them | the judge gets the owner's own verdicts as examples, a limit per mark, and never the builder's report |
| The builder and the judge agree what "done" is before building | a list `done.json`, all points false at the start; only the judge sets true |
| A middle version was sometimes better than the last | keep the pictures and commit of every round, hand in the best |
| Without a list the 24 hour run drifted to counting projects; another left its order by hour 18 | read the list again at the start of each round; top open point first |
| A decision with several outcomes stopped the work | write it in `BLOCKED.md`, take the next point |
| All rights switched off | not here. The present permissions stay |

## The round (one helper keeps it going)
1. **List:** 10 to 25 points a player can see, each with how it is checked. In `<game>/<job>/done.json`: `[{"id":1,"see":"the goal and distance are always on screen","check":"9 pictures, stranger names the goal","ok":false}]`.
2. **Build** the top open points, commit.
3. **Judge:** a NEW helper each round. It gets only the running game or its pictures, the list and `games-src/JUDGE.md`. Four marks, limit 7 each; what one sees, where, what it does to the player.
4. All marks at 7 and all points true: finished. Otherwise back to 2. After two rounds without a better mark: another idea, not more polish.
5. **At most 5 rounds or 4 hours.** Then hand in the best round and say what is still open.
6. State in files after each round (`progress.md`: 5 lines), so a new helper can go on.

The owner decides whether it is fun. In none of these reports did a machine judge that reliably.

## Second reading, 28 Dec: official pages and two user discussions
The owner's Reddit thread stays closed to us (Reddit admits only approved keys). Same question elsewhere: [checks before you leave it alone](https://code.claude.com/docs/en/best-practices), [/goal](https://code.claude.com/docs/en/goal), [/loop](https://code.claude.com/docs/en/scheduled-tasks), users [1](https://news.ycombinator.com/item?id=48311705) and [2](https://news.ycombinator.com/item?id=46902368). No verified 36 hour run was found.
- **`/goal <condition>`** is the built-in way to go on until done: after each turn a second, small model reads the conversation: met, not met, impossible. It runs nothing itself, so the condition must be a line the helper prints ("JUDGE: all four marks 7 or more, round N"). Always add "or stop after 5 rounds". Not tried by us yet in a worker's prompt.
- **`/loop`** only repeats by the clock. Good for watching, not for finishing.
- **The list is locked.** Users report helpers that changed the acceptance list, and a broken test set that stayed green for three weeks. The builder never edits `done.json` or the checks; the judge first breaks one thing on purpose and must see the check go red.
- **Checking is the narrow place, not building.** More builders than one can look at is waste. Look and feel: one builder and one judge a game.
- **Repeated polishing can make code worse** (one user's report): two rounds without gain, change the idea.

## The owner's thread (pasted 28 Dec, about 90 comments, all their own claims)
| What they do | Who reports the most with it | We |
|---|---|---|
| A work list, and a stop hook that refuses to end while items are open; a second helper must approve | almost 3 days, before that never over 90 minutes; without the approver "shoddy work" | list yes (`games-src/orch/QUEUE.md`), judge yes, hook no: with many ready rows it would fire at every short answer |
| Decide everything first: one answered 120 questions, then it ran for days | 24 to 36 hours, 7 days | one picture and one plan before the build |
| One manager session looks after the others by the clock and answers small questions | whole nights | hourly check, waits for his yes |
| Park questions, numbered, with a recommendation, build that and go on | most repeated idea; one agrees with about 70 % of the choices | numbered list in HANDOFF.md |
| Short fresh helpers instead of one long session, state in files | several | already so |
Warnings: style in games is where it "gets lazy"; hours alone make slop; limits of use stop long runs. Not taken: switching off all permission checks.
