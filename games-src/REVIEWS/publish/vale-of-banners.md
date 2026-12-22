READY
First game, changed 22 Dec evening (2.3): it is now one whole real game, 5 seasons of 5 rounds: all tile kinds, coloured fields, back lane, crates, workers, colour race and the full table of points from the first second (before: three kinds of tiles, "Closed" lane, grey fields, no workers or crates, 3 x 3 rounds). First line = the aim, with everything that gives points ringed in gold. Seasons 1 to 3 only decide what is explained; "I know this" only stops the explaining.
That first game to its result: laptop (2048x1146) twice by mouse clicks (129 to 127 and a second), phone (402x724) once by taps (148 to 95), and once at each size by the touch test test/table-test.js (143 to 96, 147 to 108). A script chose the moves, mostly the hint; pictures looked at in samples. Tobin plays easy here.
Earlier the same day by real taps: full game of 5 seasons (laptop, 126 to 79, points added up by hand), Story chapter 1 (phone), start of a 4-player game (laptop).
Fixed, look (4.14): wooden table and an island in blue water instead of beige boxes, no empty white column at the right; the new tile pictures were never in the page's media folder, now there under new names.
Fixed, broken: Rules on the title opened behind the title picture (dead button, both sizes; worth a look in the other games); a sold-out back lane made the market jump and cut it off; the plan ran off the laptop screen late in the game.
Fixed, words: "Your 6: take at stall 6, build or hire workers" instead of "stall 6 or hire"; guide lines are said once and stop when both dice are used; two different Skip buttons; "region" is now "field" everywhere; nonsense line after a lost chapter; "songs come later" row gone.
Fixed, rival: he threw away tiles he had just taken (3.9 a game, now 0.8). Random play wins 0 %, the hint 50 %, three plans 48 to 61 % (after retuning two computer styles).
Left: the Story map is still the shared chapter map he called ugly (3.9). Last Story chapters are hard: the hint wins 6 to 25 % (easier mode after two losses). Rivals have no face. No music files.
Not checked by hand: Story chapters 2 to 10, a 3- or 4-player game to its end, sound. Animal counts per pasture tile is our guess.
Test changed with the new rule: test/first-test.js asserted that each part shows only its own tiles; it now asserts full stalls, a full back lane, crates, workers and every kind of tile, against a normal game.
prepush-gate: GATE PASS vale-of-banners (total 0)
build-all --full: PASS vale-of-banners, 1/1 PASS, nothing deployed; no picture check line appeared in this run.
Scenario run (build-all --quick) after the change: 5 of 9; red are the three missing pictures and "menu" (covered tags behind the menu window). The same four were red before.

## Cards, 22 Dec (back-lane lore tiles)
READY
Changed: the back lane's six lore tiles are now numbers 7, 12, 14, 15, 24, 25. Basis: a fan strategy guide (12, 15, 24, 25) and a forum study seen only as a search summary (12, 14, 7); no official list of the six was read.
Tests: rules 37, logic 209/209 (one new tile count), first game, plans, rival turn, table all pass; 30 old saves finish on the new code. Random beats Normal 0 %, plans 38 to 45 % against each other; build passes, not deployed.
Played: one 2-player quick game by taps on 402x724 to its result (Azure 150, me 83), a simple tapper, not the hint; the old phone-play.js stalls on the current dock, so I used an adapted copy.
Missing: public data gives the black pasture tiles as 3 and 4 animals (ours 2 and 4), not confirmed, unchanged; the touch check flags goods piles on a stall as small (20 px) and covered during a barge load, not looked into.
