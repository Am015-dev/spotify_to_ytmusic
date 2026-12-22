READY
Played to the result page by a script that clicks or taps the real things (no dead click): full game at 2048x1146, 402x724, 375x667; three players at 1638x917; solo at 1366x768; first game at 402x724 and 2048x1085; story stop 1 at 402x724. About 25 pictures looked at; no person has played it since the change.
Cards: the 170 birds, 26 bonus cards and 16 goals now follow the published deck by count (tests/deck-mix.js, 0 differences): 36 kinds of power. Built: gain food or tuck when a rival plays a bird, store a gathered rodent, lay on a nest type when a rival lays, repeat a hunt, keep or store, food of two kinds, draw and discard 1, second bird in the same row, cards for all when played. 8 kinds we had invented are out. Table in rules-notes.md.
Laptop: one desk instead of the empty panel: feeder house, birds for sale with cost and power, my mat in the middle, my hand as a fan, the rival's mat with its real cards, goal plaques, a notebook page. All 170 cards fit at three laptop sizes (tests/desk-fit.js).
Story: a drawn journey map (wood, saltmarsh, high meadows), Easy / Medium / Hard, 10 stops; 128 of 128 tap checks at four sizes. The random museum faces are gone: every player is a bird of the game.
Payment: which food and whose egg is my choice, proven by clicks at three sizes (tests/pay-choice.js).
Fair, 200 games each: random play wins 2 % against Normal, 10 % against Easy; the hint 33 % against Normal. Journey stops on Medium, played by the Normal computer: 60 to 75 % in the wood, 20 to 45 % in the marsh, 8 % at the last boss (as hard as before).
Left: a row's trade is asked before the row's gain, the book has it after. The solo rival's action cards are ours. Bonus words (colour, plant, sky, place) are ours, a few birds fewer than published (57/36/21/35 against 58/40/19/37).
Left, old tests, red before this work too: first-tap, fast-taps, hand-names, one line of f2-taps, hint-gate (asks the hint to win 70 %, against 3.13), smoke, and the walkers of the old tutorial.
Pictures: -title.jpg, -play.jpg, -map.jpg.
build-all: PASS perch-and-plume, 1/1 PASS (picture check not red; the phone check that plays the game was skipped by the script)
prepush-gate: GATE PASS perch-and-plume, total 0
