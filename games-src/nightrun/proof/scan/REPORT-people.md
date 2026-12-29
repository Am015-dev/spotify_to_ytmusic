# Part PEOPLE, step 1: one scanned man stands, runs, is struck and falls in the street, 29 Dec: NOT PASSED (judged by nobody but the maker; only with ?shot=1, ?scan=0 = before)
1. **Faults first.** He is too dark: beside the green and orange runners of before a foe is now HARDER to pick out of the street (people-1-before-after.jpg, rows 2 to 4). Knife man and bat man are the same man in the same clothes, both with the knife, so the two faces of the owner's sheets are gone until the next men come. His look is not after the owner's sheet: no camouflage, no headband, no bags. Folds and weave are faint (pass 3 changes him by 1.1 of 255). The fist does not close round the handle, the left hand is stiff, the face never moves, the eyes look straight ahead.
2. **Made:** `film/scan/fbx.py` (reads the library file), `film/scan/convert.py` (puts the man into our rest pose, 81 bones become our 18, three to a point), `film/scan/scan.js` (loader, material, hook on STREETFIGS.who and tex). Recorded movement and blows are not touched. One word in `avenue-street-cast.js` (weapon is handed to the bodies), three lines in `parts/build.py` (script, data beside the page, credit).
3. **Counted:** 6 434 triangles and 0.43 MB to load. Laptop at the blow 85 to 87 draw calls, 296 000 to 299 000 triangles (before 346 000 to 348 000). Phone 67 to 70 calls, 179 000 to 196 000. No graphics card here: no speed known.
4. **Not proved:** walking slowly was not seen, only running; standing is the fight crouch of the game. At the same second the score of old and new was 300 / 300 in one pair of runs and 240 / 360 in another; place, hearts and foes were the same. The scan writes nothing to the rules, but the cause was not looked for. The strips and the phone picture were taken before the cloth was made a little lighter; the before/after sheet is the last state. If a file is missing the old man should stay: written so and seen once, when my loader failed.
5. **Next:** `skin-glsl.js` of the SKIN worker in place of my own simple material, then Kai, then a second man for the bat so that the two differ in build, skin and colour. Whoever renews a test page must copy `film/scan/data/*` into `scan/` beside it: build.py does that by itself for the page it writes.

| source | page | licence | changed how |
|---|---|---|---|
| Rocketbox avatar library, Male_Adult_18 | github.com/microsoft/Microsoft-Rocketbox | MIT, (c) 2020 Microsoft; text in film/scan/data/LICENSE-people-library.txt | rest pose, limbs fitted to our joints, hands closed, 18 bones, pullover dyed, maps joined and made smaller (1024) |

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of the game is touched |
| 2 | no | owner's word "blobs of clay" is answered on the runner only; Kai is still the sculpted man |
| 3 | does not apply | no rule, text or aim changed; but see fault 1: foes are harder to see |
| 4 | yes | same second with scan=0 and without: people-1-before-after.jpg |
| 5 | yes | folds were lit from the wrong side: the sign of the map was repaired, not the light |
| 6 | no | phone 402x874 with the iPhone's name in play: people-1-phone.jpg; the picture runs took more than a minute together |
| 7 | does not apply | first round, no judge yet |
| 8 | yes | NOT PASSED in the title, faults in line 1 |
| 9 | does not apply | people may be scans since 29 Dec 01:03 (playbook, last line of part 2) |
| 10 | no | camera and light are the street's own; G6-night-neon-men was looked at before the work, no sheet beside it was made |
| 11 | yes | table below, each pass switched off alone at 2.17 s |
| 12 | no | pullover and trousers have no wear, seams or dirt that one sees |
| 13 | yes | nothing taken from game pictures; they lie outside the repo |
| 14 | yes | recorded movement unchanged, two strips of 8 pictures: people-1-strips.jpg |
| 15 | does not apply | no button or pick-up in this part |

Passes: mean change of 0 to 255 on the man / in the whole picture (laptop 960x540).

| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | 27.2 / 27.0 |
| 2 | seen | 6.8 / 3.6 |
| 3 | not seen | 1.1 / 0.9, too weak on him |
| 4 | seen | 6.9 / 5.8 |
| 5 | seen | 6.4 / 3.6 |
| 6 | not seen | 0.3 / 0.6 at this moment, no lamp shadow falls on him |
| 7 | not seen | 0.2 / 0.0, no light through ear or fingers yet |
| 8 | seen | 3.3 / 3.9, the mirror in the wet ground |
| 9 | does not apply | light on sunken ground does not exist in this street (street-real-glsl.js) |
| 10 | seen | 4.2 / 0.2, edge light |
| 11 | seen | 9.9 / 13.0 |
| 12 | seen | 11.2 / 8.7 |
