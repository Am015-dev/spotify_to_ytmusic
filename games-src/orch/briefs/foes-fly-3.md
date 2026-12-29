# [NIGHTRUN] FOES-FLY 3: nobody holds a place any more
BINDING, read first: games-src/orch/WORKER-PLAYBOOK.md and games-src/styles/flight.md. Then Skills karpathy-guidelines, ponytail (full), i-have-adhd, fun-game-design. Model: OPUS.
Owner, 29 Dec: "Enemies ship fly like idiots"; "you have to use judge and you do the work". Six judges in two jobs said no, always to the same thing: "they hang in the air", "like a fixed turret". The attack run and the break upwards got a yes.
Read `nightrun/proof/flight-foes-3/REPORT-2.md` and `OPEN.md`; look at `r3-holding.jpg` (wrong) and `r3-attack.jpg` (right).
## The other way
THE RULE makes the fault: a foe flies to a place and stays there to shoot. Take the place away. Every foe flies PASSES: comes out of the haze in a wide bow, lines up, runs at me firing, is fastest at its nearest point, breaks off upwards or to the side, comes back from the front after 3 to 6 s. At every moment one or two are on a run, the others are on their way: that is the rhythm. Heavy ones (gunship, turret) fly a slow S from wall to wall and never stay within 6 m for more than 1 s. Bosses keep their place but bank and slide.
First measure what the judges see: way of a hull in the PICTURE in 2 s, in widths of its own hull. Wanted: at least 1.5 widths for small ones, .8 for heavy ones, in 95 % of all 2 s windows. Add it to `qa/foes-path.cjs`; show the present state red.
## Must also be right
- Nearest foe 45 m except for the one on its run (30 m at most .5 s); small foe .12 to .4 of my ship while it is not on a run: `orch/play-judge.cjs` flight green, stages 1 and 3, seeds 1 and 2 ("Enemies way too close").
- The white glow always ends in a shot one sees; the beam across the street has a foe one can see, or goes (h.js).
- stages.cjs 1 to 15 none under 3 of 4; random not over 13 of 120; parked 0.
Owner's yes to the price: 29 Dec, "Start both workers" (about 13 dollars; stop there). Two rounds with one fresh judge each. Stop at 350k tokens. The rest as in `orch/briefs/foes-fly-2.md` (files, push after every step, no games/, no attribution, report REPORT-3.md with the table).
