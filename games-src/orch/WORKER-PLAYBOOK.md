# The playbook for EVERY worker (one page; binding; owner 29 Dec 00:21: "tell all the workers to follow the playbook")

**FIRST `games-src/PLAYBOOK.md` (the map and what the owner has decided), then the ONE page it names for your job, then this page.**

**PUBLISH, DO NOT TEST LONG (owner, 29 Dec 02:17: "you must publish, not that extensive testing, and no need to play like human but in extreme fast mode"). Overrules older briefs and M50:**
- **NEVER PLAY A GAME THROUGH ON THE PAGE, not by hand, not by robot (owner, 30 Dec: "wtf playing the game ?"; playbook/testing.md, how: `knowledge/testing.md`). Overrules every brief that says "play", "robot to the end", "by taps to the end".** Rules: without a page, state built by hand, one move, compare. Screen: prepared scenes `?scn=<id>` in `src/scn.js`, one touch each. Fewer than 8 scenes: write them first.
- One check before publishing: the game's scenes at phone size, no error, nothing missing or covered. Then publish. No judge has to give 7 before a page goes online; judges only say what comes next.
- A step that is better than what is online goes online the same half hour; the rest goes on behind it.

**JUDGES ARE A TO-DO LIST (owner, 29 Dec 02:51). Overrules "three rounds, then stop" everywhere:** each fault a judge names is a numbered line; repair, show the moment to a fresh judge, tick. Same way failed twice = another way. What stays open at the end goes into `OPEN.md` beside the report. **Limit (owner, 29 Dec 09:00 and 13:42, newer): two rounds a job, three for a fault he named himself; then stop, open list, coordinator.**

**YOUR OWN BRANCH (owner, 31 Dec; playbook/workers.md). Overrules every brief that says "push to alex/brave-carson-rbpmlk":** work and push only on `job/<game>-<task>`, made from the newest `alex/brave-carson-rbpmlk`; merge that branch in before you hand in, never push to it, never touch `games/`. A new feature sits behind a switch that starts off. Last act = merge request: branch, commit, what the player sees, switch, checks, open faults.

**COST (owner, 29 Dec 09:00; playbook/cost.md):** one judge a round, two rounds, then stop and report; no helpers of your own for what one command answers; stop at 400k tokens. Write the standard look into the game's source, never only into the test page. Nothing that wins less than the version online is pushed as finished.

**PICTURES (owner, 29 Dec 02:00: "not 100 screenshots of the same spot, they all look identical, how are you going to spot mistakes"). Overrules every brief that asks for more, or for "a picture every 2 s":**
- At most 8 pictures a round, each a DIFFERENT situation: start, moving, first enemy or choice, hit, most crowded moment, another place, win or loss, menu. Never the same spot twice, except one pair before | after.
- Before you take one, write what could be wrong in it. After looking, write one line for each: what is wrong and where. "Nothing" for more than two = you picked the wrong moments; go where it is crowded, fast, dark, at the edge.
- What a number can find (overlap, cut text, size, distance, missing thing, frozen picture) is found by code while the game is played, not by eye. Take the picture at the moment the code reports a fault.
- Run `python3 games-src/scripts/same-shots.py <folder or files>` before looking: it names pictures that are nearly the same. Throw those away unseen.
- The report has a heading `## PICTURES` with 1 to 8 lines `file | situation | what is wrong and where`; playbook-check.py refuses it otherwise.
**STYLE PAGE (owner, 29 Dec: "make a playbook per game style"):** `python3 games-src/scripts/style-gate.py <game>` names the ONE page for your game and every fault the owner named. Read it before your job; your report starts with these faults, each "gone" (which check) or "still there".
Read this first, then your job. Where the job says something else, this page wins, except for the owner's own words.

## 1. Everybody
1. Skills first: karpathy-guidelines, ponytail, i-have-adhd (`.claude/skills/<name>/SKILL.md`); games also fun-game-design.
2. Look at the owner's own picture and words of the job; the thing they named is repaired FIRST and shown in the same place, same phone.
3. Four laws (`games-src/playbook/laws.md`): the eye stays; always clear what next; doing nothing or random taps lose; nothing missing.
4. Measure first, then change, then measure the same again. A cause counts when switching exactly it makes the fault come and go.
5. Never repair a sign by a trick (bent shots, help that drives, hidden parts). Repair the rule that makes it.
6. Tests by code at machine speed, once on the same code, each under a minute. Phone = 402x874, touch, the iPhone's own name, in play.
7. Rule against loops: two rounds without a better mark, or the same difference named twice: another way, not other numbers.
8. Reports: faults first, no praise. "Not passed" when it is not passed.
## 2. Anything that is seen in 3D
9. Method = the taxi and the space example: `knowledge/3d-look/18-code-only.md`, all sections; open the example's source and pictures (outside the repo), read only.
10. Order: camera, size, outline, light, THEN surfaces. The example's picture beside ours, same size, every round.
11. The twelve passes, `knowledge/3d-look/17-twelve-passes.md`, one by one, `?step=N` or `?pass=N`, each SEEN when switched.
12. No flat colour, no plain box, no paper flame, no lamp without a housing, nothing without wear, dirt, seams. Things have real sizes in metres.
13. References of real games give only camera, size, fight and light colours (`19-references.md`), never a simpler surface.
Marks: only by the scale at the top of `games-src/JUDGE.md` (our state of 29 Dec 01:00 = 2, a game of 2027 = 7 to 9). The judge gets that table and the three pictures.
MATERIAL (owner, 29 Dec 02:05: "Scans and blender is allowed"; replaces CODE ONLY everywhere, also in older briefs): free scans of surfaces, skies, things and people, and Blender run by script, may be used in the 3D games. Limits: only licences that allow a sold game and a public repo (CC0, MIT); licence, page and change in a SOURCES.md beside the data; never anything from another game, film or its pictures (those are only looked at and measured); no logos or names on them; owner art stays wired. Blender: `python3.13 -m venv <outside repo>/b && b/bin/pip install bpy` (5.3.1 works here, no graphics card: a street of 402x874 with 48 rays took under 2 minutes), trial `games-src/scripts/blender/street-trial.py`. What Blender is for: light and mirrors baked once, fine shape into normal maps, true bevels, cloth and folds. The game itself is always drawn live.
## 3. Anything that moves or is played
14. Weight: `2-movement.md`; people from recorded movement; cars lean, slide, dive. Judge strips of 8 pictures, never one still.
15. Every button and pick-up answers in the same picture, is seen, heard, and changes a number that is measured.
## 4. Hand-in: without this table the work is NOT accepted
In your REPORT, one line for each of the 15 rules: `rule | yes / no / does not apply | proof (file, number or picture)`. A "no" needs a reason. Look jobs add the table of the twelve passes: seen / not seen. The coordinator checks it with `python3 games-src/scripts/playbook-check.py <report> [--look]` and with their own eyes; a missing or empty line sends the work back.
