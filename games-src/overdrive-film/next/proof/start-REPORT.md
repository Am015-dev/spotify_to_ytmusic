# START: the city sooner on a laptop (28 Dec)
1. **Weakest: no real graphics card has seen this.** All times are from `start-sim.cjs` (350 ms a program, two at a time). The limit of 25 s is kept with about 2 s to spare; about 16 s of it are the game's own computing on this slow machine.
2. **Not strictly met: "no stop over 200 ms".** In 60 s of driving 7 stops of 203 to 321 ms remain (before: 11, the longest 5.7 s and 2.9 s). They lie inside the browser, which draws here without a graphics card: no step of the game's own code takes over 120 ms, waiting for programs is 0 ms (before 7.2 s). Unproven on the laptop.
3. **The list must be made anew after every change of a surface:** build, then `start-record.cjs` (80 s). An old list never gives a wrong picture, only a slower start. The test box says `list 129 of 131, 40 others`; many "others" = make it anew.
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
