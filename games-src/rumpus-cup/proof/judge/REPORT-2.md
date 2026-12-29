# Rumpus Cup, 29 Dec, second list (OPEN.md 2 to 7): NOT PASSED
**Page renewed:** `games/test/rumpus-lamp/`. Four fresh judges, each with four pictures and without the list. Marks (do / apart / world / play on): 6 6 5 5, 6 6 5 5, 6 7 5 5, 6 5 2 4 (the last one puts clay at 2 by the scale, 4 if clay is wanted). None passes. "World" and "play on" did not rise.

fault of OPEN.md | ticked / open | proof
2 panels hide the world, round 4 | ticked for the sum, open for the room | all four judges read "six seats, eight names, two must go" from the screen. The card I touch stands on my shelf. Marking the seats too many in red was read as "already chosen" by judges 1 to 3, so none is marked now: judge 4 "the game has not chosen". Judge 4 instead wants six seats drawn and two figures beside them
3 what a full bench does | ticked | judges 1 to 4: "one more new name and I lose". Large line at the sixth name, both sides
4 three numbers blur | half | copies stand behind each other, no "x3"; the board says "the winner gets the trophy" during a match; strength stands with the deed ("attacks: 3"). Judge 3 reads strength right in the match, judges 2 and 4 still call numbers unexplained while choosing
5 rival's figures alike, Mole a lump | ticked | own colours, scarf and a violet pennant; every judge names the sides in one second, judge 3 "I can tell them apart by shape". Left: Goose, Cod and Captain are all green (judges 3 and 4). Mole leans a third as far and has a face again; no judge was shown him
6 thrown figure not followed to the shelf | ticked | he flies alone, climbs back on the raft, hops low to his seat, helpers after him with a line that says why. Judge 4 tells the whole way, with one jump between two pictures; judge 3 saw a ghost: the spray lay over him, repaired
7 56 figures without poses | @N@ | by our own path tracer, ten poses, both sides (`film/studio/studio.py figs`); `lamp.json` lists @T@ of 86 figures

1. **Not judged:** the last three changes (shadow longer in the air, "attacks / holds" on the laptop, "too many" instead of "must go later" while throwing out). No picture of the late piles was judged as a whole.
2. **Rules, numbers, computer players:** engine.js, ai.js, teams.js untouched. All changed words are for this look only.
3. **Price:** the pennant's tip leaves the phone's edge by up to 19 % of a figure's width (`tools/lamp-check.js`); a knock takes about .3 s longer, .1 s more for each helper; the pictures of the page are @MB@ MB, loaded per match.
4. **Tests on this page:** rules-test 138 ok, tale-test 0 failed in 1039 matches (both on the first step, engine and tale unchanged since); first-test phone and laptop, play-test, journey-test, practise-test no faults.
5. **Live game** `games/rumpus-cup/` not touched. The next build of it takes over this look's changes: that belongs to the SHELF-LOOKS worker.

## PICTURES
r2-1-start.jpg | first choice | three of five offers are the same Cod; the black strip under the names still cuts the raft
r2-2-too-many.jpg | round 4, eighth name touched | eight plates while the words say six seats; Pool Pig's copies stand above the shelf's edge
r2-3-thrown.jpg | a knock in eight steps | the raft does not dip under the blow; between step 4 and 5 he jumps from raft to bench
r2-4-full-bench.jpg | sixth seat taken | the pennant of the holder is cut at the right edge; both teams are shown twice, table and bar
r2-5-laptop.jpg | same moment, laptop | my six figures overlap on the left bench; the trophy hides behind the holder's pennant
r2-6-won.jpg | won | dark empty band between raft and window
r2-7-final.jpg | before the final | upper half black, no figure of either team

## Rules
rule | yes / no / does not apply | proof
1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read first
2 | yes | OPEN.md 2 to 7, same phone 402x874; order changed: the long render started first
3 | no | the four laws were not measured again; judge 3: "the match only plays itself"
4 | yes | edge, cover and bench height with tools/lamp-check.js after the pennant; the state before is in REPORT.md
5 | yes | no rule changed; the helpers' line says what the rule does
6 | yes | 402x874 and 1366x768, touch, each run about a minute
7 | yes | red seats named by three judges: other way, no seat marked
8 | yes | "NOT PASSED" in the title
9 | no | the owner's example is not in this container
10 | no | the example's picture was not beside ours
11 | no | passes not switched one by one, light and table unchanged
12 | yes | pennant of pressed clay on a wooden stick; new figures have prints and mixed colours
13 | does not apply | no reference of a real game used
14 | no | strip of 8 judged four times: weight "some", "partial"
15 | yes | first-test: 94 taps, every button answers

## Twelve passes (looked at by the builder, not by a judge)
pass | seen / not seen | where
1 film curve and light | seen | lamp against blue room, laptop
2 noise | seen | grain of the raft
3 bumps | seen | dents in the figures
4 rough and shiny | not seen | weak: only eyes and water differ
5 dark corners | seen | between the bench figures
6 soft shadow | not seen | weak: under the fighters only
7 light through thin things | not seen | missing: pennant and moth wings opaque
8 mirror | not seen | weak: no figure in the water
9 water light | not seen | missing on raft and figures
10 rim light | not seen | weak
11 fog in layers | not seen | weak: background only blurred
12 glow | seen | bulbs and lamp
