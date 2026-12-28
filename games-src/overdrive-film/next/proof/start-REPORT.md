# REAL TEXTURES (28 Dec, evening): city in 21 s, all measured with a player's textures
1. **Weakest: still imitated, no real graphics card.** What the owner's laptop gains depends on whether its list arrived late too; his "40 others" fits that, but is no proof.
2. **The suspicion was right about the recorder, wrong about the cost.** Recorder, `start-sim`, `view-check` and `drive-check` did run in solid colours. But solid and textured recordings differ by ONE program (the road). Of the 128 programs a textured run draws (menu, city, 40 s driving) the old list held 122, 6 were missing (5 of them asked for before the city opens).
3. **The real brake: the list came too late.** The menu asked for its 57 programs at 2.6 to 4.1 s, the list was unpacked at 4.7 s. 52 of them stood in it and were built a second time (about 9 s), and the test box called them "others". Whether the list wins this race differs from run to run; that explains 23 s in the table below and 30 s now.
4. Fix (`05-start-order.js`): when the list arrives, what the game already asked for is crossed off. List recorded anew with textures: 128 programs.
   | same machine, 350 ms a program | in list / others when the city opens | menu s | city s |
   |---|---|---|---|
   | before, textures | 56 / 57 shown, really 108 / 5 | 5.0, 4.7 | 29.6, 30.3 |
   | before, solid colours | 56 / 57 shown | 4.8 | 29.8 |
   | fix, old list, textures | 109 / 5 | 4.5 | 22.4 |
   | **fix, new list, textures** | **114 / 0** | 3.6, 4.6 | **21.5, 20.8** |
   | the same, game sees an NVIDIA card | 111 / 0 | 4.7 | 20.8 |
   | fix, new list, solid colours | 113 / 1 | 4.6 | 21.0 |
5. **Test box** `list X of Y, N others`: X = programs of the list the game asked for, each counted once (before: a program thrown away and asked for again counted as a hit); N = really not in the list. Expected on the laptop about `list 111 to 114 of 128`, others near 0. Clearly more others = record anew.
6. **Same picture** (`view-check.cjs`, now with textures, 1366x768, old build against new): menu 0.034 of 255. City 0.8 to 4.8; two starts of the OLD build differ by 0.6 to 3.7 (other lamp posts, parked cars), so there it is "no more than chance", not zero. The menu's camera was not held still in this test (field of view, tilt), now it is.
7. **Drive check:** twice drawn 0 in every run. Metres: new 39, 60, 62, old 74, 66. The wish of over 60 is met only just, once not; the speed of this machine moves it, a small cost of the new build is not ruled out.
8. Phones: not run. All changed game code stands inside the switch that is off on phones. Not published, nothing built into games/. Other test scripts that switch drawing off (`near-check`, `cull-test` and others) were not looked at.

# START: the city sooner on a laptop (28 Dec)
1. **Weakest: no real graphics card has seen this.** All times are from `start-sim.cjs` (350 ms a program, two at a time). The limit of 25 s is kept with about 2 s to spare; about 16 s of it are the game's own computing on this slow machine.
2. **Not strictly met: "no stop over 200 ms".** In 60 s of driving 7 stops of 203 to 321 ms remain (before: 11, the longest 5.7 s and 2.9 s). They lie inside the browser, which draws here without a graphics card: no step of the game's own code takes over 120 ms, waiting for programs is 0 ms (before 7.2 s). Unproven on the laptop.
3. **The list must be made anew after every change of a surface:** build, then `start-record.cjs` (80 s). An old list never gives a wrong picture, only a slower start. Test box: see point 5 above.
4. | step | programs made | menu s | city s |
   |---|---|---|---|
   | before (two runs) | 274, 276 | 5.1, 5.3 | 54.6, 55.3 |
   | a picture leaves out what is not ready; trial pictures ask only for the first view | 156 | 5.1 | 38.6 |
   | asking for the city's surfaces while its houses are built: guessed wrong, taken out | 170 | 4.9 | 41.3 |
   | texts of the programs travel with the page (71 KB) and are built from the start on; first list was made in the wrong order | 149 | 5.1 | 34.3 |
   | loader does not wait for the screen; menu and city share the sun, nothing thrown away | 121 | 4.6 | 29.4 |
   | list in the right order | 127 | 4.7 | 24.4 |
   | trial pictures more often, curtain after two full pictures; final, four runs | 121 | 4.7 to 4.9 | 22.5, 22.6, 22.7, 23.2 |
5. **Same picture:** same page, new way against the old way of drawing, 1366x768: menu 0.000, city 0.003 and 0.000 of 255 (`view-check.cjs`). Two separate starts differ by chance (lamp posts, cars): old/new 0.9 to 1.7 in the city, old/old up to 4.7. Phones run the old start, unchanged; for `?film=0` the game's own code is the same letter by letter, all changes stand behind the film switch.
6. **Own car:** with `t_v6526_1` equipped and the page loaded anew it stands there when the curtain goes, nothing left out. A changed surface keeps its last look until the new one is ready.
7. **While driving** a far thing may come a moment later instead of stopping the game. Races wait for their programs as before; a race from the menu: 17.1 s (before 18.4; one run each, other tests ran beside them).
8. Not merged: surfaces that differ only by vertex colour, picture or side. Not needed for the goal, and it would touch every material.
9. Seen, left: `20-track.js` fails when a Frankfurt circuit loads, seen in every run ("reading 'set'": `MAT.road` has no `emissive`), also before this work; the repaint of that road does not happen.
10. Switches: `?late=0` the start as before, `?prep=0` without the list. Files: `04-start-programs.js` (made), `05-start-order.js`, end of `98-start.js`, `99-carcheck.js` (its test waits for the curtain).
