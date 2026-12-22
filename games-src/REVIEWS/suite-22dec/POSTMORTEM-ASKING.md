# Post mortem: "why do you keep bothering me with this type of request?" (22 Dec 2026)

**What happened.** Two workers (Thornbound's real cards, Shipwreck's scenarios 4 and 5) finished at 14:54 and 15:14 and then asked "Should I push although the
gate does not pass?". Nobody could answer them from the coordinator's session. The coordinator asked the owner three times (15:33, 15:53, 16:02) to open both and type "yes, push".

**It was not a permission problem.** Both ran in auto mode; no tool asked for a permission. They stopped because our own rules contradicted each other.

| Cause | Fact |
|---|---|
| 1. Two rules against each other | the brief: "push after each step"; prepush-gate.sh: "pre-existing failures are NOT excused: fix them or push nothing". Shipwreck had about 40 failures before the worker came (39 of 40 in the round before) |
| 2. No place for unfinished work | only the shared branch existed, so "not perfect" meant "stays in the container" |
| 3. An old rule forgotten | "never wait for an answer: commit, write what fails, move on" stands in BRIEF-TEMPLATE.md since 13 Oct; BRIEF-GATE-A.md was written fresh on 22 Dec without it |
| 4. A rule only on paper | nothing stopped a session from ending with commits that exist nowhere else |
| 5. The coordinator passed the problem on | after the first unanswered request the job should have been restarted; instead the owner was asked twice more |

## The fix
- prepush-gate.sh: 0 means "may be called ready". Red never means "keep it" or "ask": no worse than before = push and list it; worse = side branch.
- scripts/save-work.sh puts any commit on a branch saved/<game>-<time>, always allowed, never forced. The coordinator merges or repairs it.
- .claude/hooks/no-stranded-work.py: a cloud session that wants to end with commits that exist nowhere else is sent back once, with what to do.
- CLAUDE.md and playbook 6.11: nobody asks the owner to open a session, press a button or type an answer.
- The two jobs were started again. Cost of the mistake: about 80 minutes of work done twice.

**What this does not change.** A safety refusal stays a refusal: it is reported once, not worked around. Correction, 16:35: deploys are not "blocked for the coordinator"
in general; single commands were refused on 19 Dec, see playbook M19 and 6.12.
