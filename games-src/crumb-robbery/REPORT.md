# The Great Crumb Robbery, playable table (28 Dec)
Test page: games/test/crumb-robbery/ (build: `python3 build.py`). Not on the shelf.
## Missing or weak, first
**Newest (29 Dec, round of play): `proof/play/REPORT.md`: NOT PASSED, laugh 4 of 10; open list `proof/light/OPEN.md`.**
**Before that (29 Dec): live 3D robbers, `proof/live/REPORT.md`: NOT PASSED, look 5 of 10.** Points 0 and the numbers on weight and drawing below are older.
0. **The real look (29 Dec, `proof/real/REPORT.md`, `real/README.md`): NOT PASSED, 5 of 10 against the example.** It is the look of the test page; `?look=old` shows the former. The numbers on weight and drawing below are older.
1. **The calm table (proof/calm/REPORT.md)** brought strangers to 7/7/8/7 by pictures only (before 6/6/5/5). Nobody has PLAYED it yet. What the + behind a score means, and who is who, stay unclear.
2. No real phone and no real graphics chip was used: everything ran in software drawing. Speed on a device is unknown.
3. Stages 3 and 4 were played by the test with random touches, not by a person or helper.
4. Sound is made from numbers and nobody has listened to it. No music.
5. No journey, no practice list, no test scenes (`?scn=`), not entered in build-all or on the shelf: for the coordinator.
6. The plan pile is no longer on the table: Menu, All plans so far.
7. With 6 raccoons on the phone the train has four rows and figures are about 35 px high.
8. Without 3D (old or software machines) a simpler paper train appears; it plays the same but looks plainer.
## In
- First game in four stages inside one real game; normal game with 2 to 6 raccoons, three levels, all six raccoons, expert play, two-seat pairs; result with every source of crumbs.
- Live 3D table from the look trial: same material, figures and light; any train of 3 to 6 cars, every car dressed by its name, numbered.
- Every plan is acted out: run, ladder, cork, pillow, cat, ticket, misses. One line, at most 7 words, a verb first, with a portrait.
- Saved after every touch; Continue goes on at the same card.
## Measured
| | |
|---|---|
| Eye stays, phone / laptop | median 60 / 83 px, most 295 / 486, far 0 / 0 |
| What next | 12 of 12 pictures right |
| Random play | wins 0 % on Normal, 0 % on Easy (40 games each); touches without a choice 1.2 % |
| Box | all rows in; the 10 scenery pieces are our trees, houses and lamps |
| Whole games by touches | 2, 3, 4, 5, 6 raccoons, expert and first game: finished, no page error, table equal to the engine |
| At rest | 7.7 pictures a second, none after half a minute or when hidden; 30 at most while moving |
| Weight | page 0.13 MB, 3D 0.71 MB, pictures 0.4 MB; 12 to 33 draws, up to 58,000 triangles |
| Graphics | one context, given back on leaving (tested), four steps down by itself |
Tests: `rules-test.js` (75), `laws-test.js`, `page-test.js`, `tools/play.js <size> <first or seats> <3d or flat>`.
Found and mended on the way: games with 5 or 6 raccoons did not start after the title had shown 4.
Pictures: proof/table/.
