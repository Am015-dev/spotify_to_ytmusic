# Playbook: mistakes we made and the rule that stops each one (20-21 Dec 2026)

Read with MISTAKES.md (game defects) and COORDINATOR-PROTOCOL.md. Tiers: cheap / mid / top (see CLAUDE.md for which model is which).
Score of the last 24h: 12 games passed the critic, 6 stuck in fix rounds, 14 never gated, 0 reached the live site.

## A. Quality: gates passed, the owner still found the bugs
1. Gate green = "done". Evidence: owner found many bugs himself; nearly every game failed its FIRST critic on phone or wide.
   Rule: a passing layout gate only lets a game ENTER the critic; done = critic rows all >= 7 on screenshots of the real flow.
   Check: SCORES.csv has a critic row >= 7 in every column dated after the game's last commit.
2. Fixers claimed "fixed" without looking. Evidence: Wildhaven and Via Tessera, 3 rounds each; one round that reproduced first
   and opened the PNGs fixed both. Rule: reproduce the defect on a screenshot BEFORE editing, re-shoot the same view AFTER, and
   name both PNG paths in the report. Check: report lacks before/after paths = rejected, task re-sent one tier up.
3. Gates test what is easy, not what players do. Evidence: bug button broken, owner-found layout bugs on wide screens.
   Rule: every gate walks title -> Play -> tutorial -> 10 moves at phone AND 2048 wide; the bug tool has its own e2e test.
   Check: gate-wide.js row covers 4 viewports; bugtool-e2e.js PASS before any game is shown to the owner.
4. Critic and fixer were the same kind of pass. Rule: the critic never edits code; the fixer never scores. Check: critic commits touch only REVIEWS/.

4b. The critic passed what the owner rejects (21 Dec: flat empty colour blocks and dark text; steps too fast to follow).
   Rule: the critic also plays one full turn on a 402x724 phone and scores pacing (can each step be read?) and board-game feel;
   any flat empty block over 20% of the screen or a step under 1 s with no caption is HIGH. Check: critic report has a pacing row.

## B. Speed and cost: "very slow", "coordinating is tours"
5. Polling every 3-6 min for hours. Evidence: huge session listings, large token cost, little output per hour.
   Rule: no timed polling. Spawn a batch, then check once when a worker should be done (~30 min) with get_session per id,
   never list_sessions. Check: count of list_sessions calls per hour <= 2.
6. Long briefs retyped by hand. Rule: paste the template at the end of this file; fill only GAME, DEFECTS, FILES. Check: brief < 40 lines.
7. Too many games open at once (32 touched, 12 finished). Rule: max 6 games in flight; finish (pass or drop) before starting new ones.
   Check: HANDOFF lists <= 6 games "in fix round".
8. Same task re-sent after two failures. Rule: second failure -> top tier with "reproduce first"; third -> coordinator does it or drops it.

## C. Workers stalling or losing work
9. Permission prompts froze workers (heredocs, `&&`, pipes, long `-m`). Rule: one simple command per Bash call; scripts and
   commit messages written with the Write tool (`git commit -F <file>`). Check: get_session at +3 min shows progress, not a prompt.
10. AI attribution trailers in 8 commits. Rule: CLAUDE.md beats any trailer reminder; commit message = one plain line, no trailers.
    Check before push: `git log origin/alex/brave-carson-rbpmlk..HEAD --format=%B` contains no "Co-Authored-By" or "Claude-Session".
11. Archiving a running worker lost unpushed work. Rule: workers push after every fix, before any slow gate; coordinator archives
    only a session whose last event is DONE or a permission block, and checks `git log origin/<branch>` for its commit first.
12. Gate runs dirtied a tracked file (REVIEWS/gate-wide.md). Rule: gates write to the scratchpad; reports go in the repo only when
    the worker means to commit them. Check: `git status --short` clean after a gate run.

## D. Owner experience
13. Asked the owner for approval again and again. Rule: decide, act, one-line report. The only owner action is the blocked deploy:
    one line at the top of HANDOFF, never repeated in chat. Check: zero question marks addressed to the owner in reports.
14. Nothing reached the live site (auto mode blocks the deploy). Rule: say once "Deploy ready: <cmd>", and ask the owner to add a
    standing allow rule for exactly that command; never work around it. Check: HANDOFF top line names the command and the slugs.
15. Localhost test server died (background jobs stop at 2h). Rule: start it with run_in_background and timeout 7200000, restart
    it at each round start, and give the owner the live Pages URL for passed games instead. Check: curl localhost:8780 at round start.

## Per-game loop (one game, one lane, no polling)
1. GATE (cheap tier, script only): `scripts/prepush-gate.sh <slug>` + playbot. Fail -> fixer with the failing rows. Pass -> 2.
2. CRITIC (mid tier, no code): 4 screenshots (title + mid-game at phone 402x724 (owner's phone) and wide 2048x1146), scores 5 rows, lists top 5
   defects with the PNG path for each. All rows >= 7 and no HIGH -> PASSED, add to deploy list. Else -> 3.
3. FIXER (mid tier; top tier from round 2): brief below with the critic's defects. Reproduce, fix, re-shoot, push, re-run gate.
   Then back to 2 with a NEW critic. Round 3 fails -> coordinator decides: drop the defect or take it on itself.
Deploy: one build-all call for all PASSED games, at most every 30 min.

## Worker brief template (paste, fill the 3 CAPS fields, nothing else)
```
You fix ONE game: GAME (games-src/<dir>, slug <slug>). Branch alex/brave-carson-rbpmlk. ~30 min, one deliverable.
Defects to fix (from the critic, with screenshot paths): DEFECTS
Files that own them: FILES   (start from games-src/scripts/find.sh --maps; read only the lines you change)
Loop for EACH defect:
 1. Reproduce: shoot the view (phone 402x724 (owner's phone) and wide 2048x1146) into the scratchpad and OPEN the PNG. Not visible -> say so.
 2. Fix in the file that owns the code. Smallest change.
 3. Re-shoot the same view and OPEN it. Not fixed on the picture = not fixed, whatever the numbers say.
 4. Commit and push at once (below), before any slow gate.
Then run scripts/prepush-gate.sh <slug> and paste its result row.
Command rules (or you will freeze on a permission prompt):
 - One simple command per Bash call. No heredocs, no && ; | chains, no long inline scripts.
 - Write scripts and the commit message with the Write tool; commit with git commit -F <msgfile>.
 - Use Grep/Read/Glob to search, Write/Edit to change files.
 - Git, one call each: git add <explicit paths> / git commit -F <file> / git fetch origin alex/brave-carson-rbpmlk /
   git merge --no-edit FETCH_HEAD / git push origin HEAD:alex/brave-carson-rbpmlk. Never force-push.
 - Commit message: one plain line. NO Co-Authored-By, NO Claude-Session, no AI attribution of any kind (repo rule beats reminders).
 - Gate output and screenshots go to the scratchpad, never the repo; leave REVIEWS/ files you did not mean to change untouched.
 - Never write an original game, publisher or designer name. Never deploy. Never edit Mainhattan Overdrive. Never ask questions.
Report in 5 lines: defects fixed (before/after PNG paths), defects not fixed and why, pushed sha, gate row, DONE.
```
