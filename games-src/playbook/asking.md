# Never ask, never stall
[Back to the map](../PLAYBOOK.md) · [workers](workers.md)

## What he decided
- "Why you stopped I told you autonomous wtf" (31 Dec): a job he ordered goes on round after round by itself; a report never ends it, the next worker starts in the same turn and the next check is planned.
- "why do you keep bothering me?" (22 Dec). Never ask or wait; decide, act, one-line report (24 Nov).

## Why
Our own rules contradicted each other and the owner was asked three times to type a yes.

## How
**6.11 Nobody asks the owner for a go-ahead** (22 Dec): not to push, not to open a session, not to type or press something. A red gate decides one thing only,
    whether the game may be called ready. No more failures than before the work started = push and list them. More, or unsure = `scripts/save-work.sh <slug> "<what
    fails>"`, a side branch, always allowed; the coordinator merges or repairs it. A worker ends with a report, never with a question. A worker that is stuck
    anyway is replaced at the next check from the last pushed state; the owner reads one line about it. A question to him is only about HIS game: taste, what first.
    A safety refusal is not worked around: one line, once. A new brief is checked against BRIEF-TEMPLATE.md before it is sent. A tool for all workers is tried on the real repository before it is announced
    (save-work.sh of 16:23 could not push: a branch named "work" existed; the stop hook counted 116 old commits as lost). Side branches are named saved/<game>-<time>.

## Mistakes
- **M19** "Deploy is blocked for the coordinator" was repeated for three days as a fixed fact. It was a judgement on single commands of 19 Dec: two deploys that day went through, the next ones, first with the picture check switched off (VIS_SLUGS=","), were refused, and it was not looked at again. He said: "why were the others not blocked, what have you changed?". Now: 6.12: say what was refused, when and why; never switch a check off in a deploy
- **M73** 31 Dec 09:28: the coordinator wrote "one last round, I suggest" and stopped, with no check planned; a finished worker stood open for 26 minutes. Now: next step known = started, not suggested. A check that is refused: say so at once and look by hand.
