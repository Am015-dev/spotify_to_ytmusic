# Whisperwood, step 2: the table
1. Playable: 2 to 5 keepers, plain and deep wood, three levels, wood numbers (3P-48213), Today's wood, undo, saved game, hint of the rules, 14 rules pages. Built by `build-all.py whisperwood --no-check`. Not published.
2. The board is read only from content/tiles.json. The six tiles are still our own: the owner decides, a new file is enough.
3. Tools, never the answer: my clue in sight, notebook (I cross out myself), touched hex lights the kinds of clue true there, pencil marks, list of what was asked. No possible hexes, no automatic crossing out.
4. Law 1: laptop median 263 px, 0 too far; phone median 178 px, 0 too far. Law 2: 0 of 70 waits silent; a stranger has not seen the ten pictures yet (step 4).
5. Law 3: random play wins 0 of 40 on Normal and on Easy; always the hint (Normal's own pick) 11 of 40.
6. Levels, 3 keepers, 2,000 games each on unused seeds: a careful computer player wins 59 % on Easy, 41 % on Normal (tune.js). Not tested with people. Hard is unchanged: far stronger.
7. Four whole games by real taps (play-test.js): phone 3D, laptop 3D, 1366 drawn, 402x670 drawn: no error. Deep wood with 2 and 5 keepers was played before the last layout change. page-check.js: all green.
8. 3D: 8 draw calls, about 42,000 triangles, 0 draws at rest, 677 KB fetched later. Every way out to the drawn look passed; after the last layout change only default, lost and early were run again. Only software graphics here, no real phone.
9. Pictures: ten or more moments for each of the four sizes in this folder.
10. Beside via-tessera and wildhaven: the land, the faces and the search round hold up. Weaker: the left list on the big laptop is empty early in a game.
11. Not yet good: on the phone the card of a hex covers about a third of the wood while I choose; the lantern's colour shows mostly in its round sign.
12. The cheap worker service was tried first for the code: no browser or npm there and a 1.50 dollar cap per job. Only the careful player in tune.js came from it.
13. Open for step 3: first game and journey have no place shown to the player, title.js draw() is where they go in.
