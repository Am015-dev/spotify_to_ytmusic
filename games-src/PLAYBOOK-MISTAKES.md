# Playbook: what went wrong and what stops it (rewritten 22 Dec 2026)

Replaces the 21 Dec version. That one had 15 rules and most of their checks were a worker reading its own report.

## Post-mortem, with Basileia (slug gloamwar) as the case
The owner said the same thing four times:
| Date | Owner | What we did |
|---|---|---|
| 5 Dec | "everything moves so fast, like a recorded game" | PACING-CHECK.md: PASS (gaps measured in ms) |
| 6 Dec | "gamers can't follow the dice play" | DICE-PACING.md: fixed (tumble time measured) |
| 21 Dec | "Unplayable on phone" (4 notes) | layout fixed, told him "ready" after seeing the title and first turn screen only |
| 22 Dec | "fast animations I do not follow, inconsistent dice and tokens" | this file |

Turn 1 on 22 Dec, phone 402x724, one frame every 0.6 s: the tray shows dice with PIPS. The player taps "Tap to roll". No frame
shows a rolled result. The rival's move is one line, the map jumps south, zooms out, zooms in, and about 2 seconds after the
tap a list of text buttons is up, where the dice have become helmets, birds and hoods. Nobody asked for Continue. Every
complaint is visible in that one strip.

Causes, biggest first:
1. **We measured instead of watching.** Gates timed milliseconds and text sizes. Nobody looked at one whole turn as a film.
2. **We closed the owner's complaints ourselves.** A "PASS" in our own file ended it, so it came back.
3. **Low scores did not stop anything.** SCORES.csv: 2 of 31 rows reach overall 7. Basileia's fun review said "FUN: no" twice,
   then the loop ended because its time budget was spent, and the build was deployed.
4. **We patched a screen that needed a redesign.** 78 commits on this game since 1 Dec, each adding a layer (simple, table,
   tab2, director, turnbar, phone). The turn itself was never drawn on one page first.
5. **Too wide.** 1,194 commits since 1 Dec over 30+ games. No game has a recorded owner "yes".
6. **Too much paper.** 63 .md files, about 1 MB, at the top of games-src. Nobody can follow that, so rules were not followed.
7. **Repeated on 22 Dec:** 20 workers started at once, 19 of them with the same pasted complaint and no defects from their own
   game. Volume is not coordination.

## The rules (seven, no more; to add one, remove one)
1. **Film the turn.** `node scripts/turn-strip.js <url> <outdir> "Start" "Start turn" "Tap to roll" "Continue" ...` from games-src.
   Open strip.png. No strip of a full turn INCLUDING the rival's = not reviewed. The script never says PASS; eyes do.
2. **Five questions on the strip**, answered by someone who did not write the code, each with a frame number:
   a. What did I roll or draw, and is the same object still on screen when I use it?
   b. Who acted, on what, and what changed?
   c. Did anything change that I did not tap for? A rival step waits for Continue by default.
   d. Can I name every piece on the board without help?
   e. Hide the text: does it still look like a board game on a table?
   One "no" = failed.
3. **Only the owner closes an owner complaint.** Until he says yes the status is "please retest". The same complaint twice =
   stop patching and redesign that part.
4. **Turn on one page before code.** For a redesign, draw the 5-7 screens of one turn first (what is on the table, what moves,
   what the player taps). Delete the old layer; do not add one on top.
5. **One game to the owner's yes first,** then its solution is the pattern for the others. While he waits for it, other games may
   be worked on, but each brief names defects seen on THAT game's strip.
6. **A score under 7 blocks.** Out of time = "not done", never deployed, never announced.
7. **Say what was looked at.** "Ready" needs: which turns, which screen size, what was not checked.

## Loop
Film -> five questions -> defects with frame numbers -> fixer -> film again -> a different reviewer answers the five questions ->
the coordinator opens the strip -> owner retests -> next game copies the pattern.
prepush-gate.sh still runs before a push. It proves the build is not broken, nothing more.

## Worker brief (fill the capitals)
```
Fix ONE game: GAME (folder, slug). Branch alex/brave-carson-rbpmlk. Read PLAYBOOK-MISTAKES.md and BRIEF-DESIGN-PASS-2.md.
Defects, from this game's strip: FRAME NUMBER + WHAT IS WRONG.
Film first, fix, film again, open both. Keep the before and after strip.png.
Commands: one per Bash call, scripts and commit messages through the Write tool, git commit -F <file>.
Git: add explicit paths, fetch, merge, push to the branch after each fix. Never force-push, never deploy, no pull request.
Commit message: one plain line, no attribution trailers. No original game, publisher or designer names.
Edit only this game's folder. Restore REVIEWS/gate-wide.md after a gate run. Do not weaken a test.
Report: what is fixed (frame numbers), what is not, what you did not look at, pushed sha.
```

## Running the workers
- Check a batch when it should be done, not every few minutes. At +3 min look once for a worker stuck on a permission prompt.
- Before archiving a worker, check that its commits are on origin.
- The local test server stops after 2 h or a container restart: check it before telling the owner to test.
- Deploy is blocked for the coordinator. Say so once; do not work around it.
