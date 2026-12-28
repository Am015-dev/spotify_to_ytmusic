# Playbook: working alone for hours
**In one minute.** Four things carry a long run: a finish line written down first, a list of open jobs, a checker who did not build it, and a limit. Longer runs or more helpers do not make up for a missing one.

## 1. Which kind of run?
| The work | Use | Do not |
|---|---|---|
| Can be measured (tests pass, 40 files converted, picture under 2 MB) | `/goal`, one helper, may run all night | judge by eye |
| Look and feel (3D, controls, fun) | rounds: builder and a fresh judge (section 4), owner decides at the end | let it run overnight without a judge |
| Many separate jobs | job list and a coordinator, one short helper a job | one endless session |
| Watching something (upload, test run) | `/loop 10m <what to look at>` | `/loop` to finish work: it only repeats |
| What you want is not clear yet | talk first, plan, then start | start and hope |

## 2. Before you leave (15 minutes that decide the night)
1. **Goal** in one sentence, and why.
2. **Finish line:** 5 to 25 points somebody can see or measure, each with its check.
3. **Do not touch:** files, live pages, money, other people's data.
4. **Questions now:** "Ask me everything you need to work alone until tomorrow. List what could stop you."
5. **One example** of good: a picture, a page, an old result you liked.
6. **Limit:** rounds, hours, helpers at the same time.
7. **Trial:** the first time 2 hours, look where it stopped, repair that, then a night.

## 3. Prompts to copy
**Ask me first**
> I will be away for 8 hours. Before I go: read the task, ask me every question you need answered, give your recommendation for each, and list what could stop you. Then write PLAN.md with goal, finish line, what not to touch, order of work.

**Start**
> /goal Every point in DONE.md is shown as passed with its check in the output, or stop after 20 turns. Work in the order of PLAN.md. Do not edit the points or the checks. A decision for me: write it numbered into QUESTIONS.md with your recommendation, take the recommendation where it can be undone, go on with the next point. After two tries without progress: another way or the next point. Commit after each point and write 5 lines into PROGRESS.md.

**Judge** (new helper, never the builder)
> You did not build this. Look at the running thing, not at any report. Faults first, then a mark from 1 to 10 for each point. Below 7 is not passed. A fault you found stays a fault.

**Morning**
> Show me: what is done and how it was checked, what is open, my numbered questions, what you would do next. At most 15 lines.

I answer: "1 yes, 2 no, 3 the blue one".

## 4. The round for look and feel
List → build the top points → fresh judge → fix the largest fault → again. Finished at 7 or more on every mark.
- At most 5 rounds or 4 hours. Two rounds without a better mark: another idea, not more polish.
- Keep every round's picture; the best one is handed in, not the last.
- The judge gets the owner's own words as examples ([JUDGE.md](../games-src/JUDGE.md)) and a picture of the target beside ours, without being told which is ours.
- The judge breaks one thing on purpose first: the check must turn red.
- **One** picture and the owner's yes before building the rest.

## 5. Coordinator and helpers
- One job, one helper, one thing to hand in, about 30 minutes to 3 hours. It gets everything in its order, then ends.
- Its last act: 5 lines to the coordinator. No report means the coordinator looks after it.
- The coordinator alone writes the job list, starts the next one, looks at results, publishes. It does not build.
- No more helpers than results somebody can check. For look and feel: one builder and one judge a game.
- State lives in files, so any fresh helper can go on.

## 6. Brakes
| Danger | Brake |
|---|---|
| Runs in circles | "or stop after N turns"; two tries, then another way |
| Uses up the limit | cap on helpers; small models for simple work; limits still pause a run |
| Changes its own finish line | builder may not edit the list or the checks |
| Tests green, game broken | somebody plays it; the check has been seen red once |
| Damage | permission checks stay on; deletes, payments, forced pushes never alone; work on a branch or test page |
| Waits for you all night | numbered questions, go on with the next job |

## 7. Machine
Cloud session: goes on with the laptop closed. On your own Windows laptop: plugged in, Sleep "Never", screen off after 10 minutes. Usage limits stop both.

## 8. How we do it here
| Part | Where |
|---|---|
| Open jobs | [orch/QUEUE.md](../games-src/orch/QUEUE.md) |
| Questions for the owner | [HANDOFF.md](../games-src/HANDOFF.md), numbered |
| Judge | [JUDGE.md](../games-src/JUDGE.md) |
| Orders for helpers | [BRIEF-TEMPLATE.md](../games-src/BRIEF-TEMPLATE.md) |
| Routine | [COORDINATOR-PROTOCOL.md](../games-src/COORDINATOR-PROTOCOL.md) |

In one job folder the finish line is `done.json`: `[{"id":1,"see":"the goal is always on screen","check":"a stranger names it from 9 pictures","ok":false}]`; only the judge sets `true`.
**Not proven here yet:** `/goal` inside a helper's order; the hourly check (waits for the owner's yes); a whole night without the owner.

## 9. What this rests on
Everything below is the authors' own claim; nobody showed a checked 36 hour run.
- [Planner, builder, judge](https://www.anthropic.com/engineering/harness-design-long-running-apps): same game maker alone 20 min, $9, things did not react; with planner and judge 6 h, $200, playable. A judge passes faults until he is trained on examples.
- [One job a session, progress in files](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents).
- [/goal](https://code.claude.com/docs/en/goal): a small second model reads the conversation after each turn. It runs nothing, so the proof must stand in the output. [Before you leave it alone](https://code.claude.com/docs/en/best-practices), [/loop](https://code.claude.com/docs/en/scheduled-tasks).
- The owner's Reddit thread (pasted 28 Dec): list, stop hook and approver almost 3 days, before that 90 minutes at most; about 120 questions answered first, then days; manager session whole nights; parked questions, about 70 % of the choices were right. Warnings: style in games is where it "gets lazy"; several expect poor code from long runs.
- Users [1](https://news.ycombinator.com/item?id=48311705), [2](https://news.ycombinator.com/item?id=46902368): a broken test set stayed green for three weeks; 62 helpers used up a 5 hour limit in 18 minutes; checking is the narrow place.
- [27 hours, 84 tasks](https://davidloor.com/en/blog/how-to-run-claude-code-autonomously-for-hours), [24 hours, 500 projects of poor quality](https://kuberdenis.substack.com/p/clopus-02-a-24-hour-claude-code-run).
- Not taken: switching off all permission checks; a hook that never lets it stop (with many open jobs it would fire at every short answer).
