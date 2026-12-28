# The Great Crumb Robbery, playable table (28 Dec)
Test page: games/test/crumb-robbery/ (build: `python3 build.py`). Not on the shelf.
## Missing or weak, first
1. **Newcomers do not love it yet.** Two fresh helpers played stages 1 and 2 by pictures: marks 5/7/5/4, after the first repairs 6/6/5/5 (needs 7 each). A last round of repairs followed (rows further apart, goal in the top bar, loot explained, faster button, names on the tags); nobody new has judged that round.
2. No real phone and no real graphics chip was used: everything ran in software drawing. Speed on a device is unknown.
3. Stages 3 and 4 were played by the test with random touches, not by a person or helper.
4. Sound is made from numbers and nobody has listened to it. No music.
5. No journey, no practice list, no test scenes (`?scn=`), not entered in build-all or on the shelf: for the coordinator.
6. The plan pile is small on the phone with 16 cards or more; a touch on it opens it as a list.
7. With 6 raccoons on the phone the train has four rows and figures are about 35 px high.
8. Without 3D (old or software machines) a simpler paper train appears; it plays the same but looks plainer.
## In
- First game in four stages inside one real game; normal game with 2 to 6 raccoons, three levels, all six raccoons, expert play, two-seat pairs; result with every source of crumbs.
- Live 3D table from the look trial: same material, figures and light; any train of 3 to 6 cars, every car dressed by its name, numbered.
- Every plan is acted out: run, ladder, cork, pillow, cat, ticket, misses. One line says who and what, with a portrait.
- Saved after every touch; Continue goes on at the same card.
## Measured
| | |
|---|---|
| Eye stays, phone / laptop | median 58 / 91 px, most 148 / 164, far 0 / 0 |
| What next | 10 of 10 pictures right, 2 of them unsure |
| Random play | wins 0 % on Normal, 0 % on Easy (40 games each); touches without a choice 1.2 % |
| Box | all rows in; the 10 scenery pieces are our trees, houses and lamps |
| Whole games by touches | 2, 3, 4, 5, 6 raccoons, expert and first game: finished, no page error, table equal to the engine |
| At rest | 7.7 pictures a second, none after half a minute or when hidden; 30 at most while moving |
| Weight | page 0.13 MB, 3D 0.71 MB, pictures 0.4 MB; 12 to 33 draws, up to 58,000 triangles |
| Graphics | one context, given back on leaving (tested), four steps down by itself |
Tests: `rules-test.js` (75), `laws-test.js`, `page-test.js`, `tools/play.js <size> <first or seats> <3d or flat>`.
Found and mended on the way: games with 5 or 6 raccoons did not start after the title had shown 4.
Pictures: proof/table/.
