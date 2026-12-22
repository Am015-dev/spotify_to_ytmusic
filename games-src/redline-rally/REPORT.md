# Redline Rally: report, 22 Dec 2026, evening (gate A)
Status: please retest. Only the owner closes it.

Done: Play starts Red Canyon (69 spaces, corners 7 3 3 2, 2 laps, 3 normal rivals, grid behind the line); the first game is the same circuit; one turn engine in the
book's order for every race; one reaction step; rivals drive one after the other by the same steps; table of every rule in rules-notes.md.

Played by taps, each turn chosen by hand and held against the rule book: the 2 lap race and the first game to its end, at 402x724 touch and at 2048x1085.
Results: 1st in 19 rounds (phone), 1st in 18 rounds (laptop); first game 1st at both sizes. Found and fixed on the way: "you would spin" although cooling first
would pay; a corner named that lies behind the finish line; the panel did not name the next limit, so a boost into it came as a surprise; a note hidden behind a button;
the title looked past the edge of the land; a wrong tip after part 3.

Not done, not checked
- Journey, `node sim-race.js journey 250`: a careful person reaches the goal in c1 100 %, c2 96, c3 78, c4 80, c5 84, c6 43, c7 59, c8 52, c9 45. With the easier offer (after two losses):
  c5 100, c6 93, c7 95, c8 78, c9 92. The rival named in the story now really drives in that race; in act 3 he drives hard and the others normally.
- Easy, hard, 2, 5 and 6 cars, several people at one screen, Full race and Season: tests only, not played by hand today.
- Not looked at on a real phone. The spaces between the corners of the three other circuits are still ours.
- playbot.js finds no rule fault, but its greedy-against-random part finishes too few of these long races in its time; sim-race.js measures that instead.
- proof/turn-before-*.jpg and turn-after-*.jpg: the same turn filmed before and after.
