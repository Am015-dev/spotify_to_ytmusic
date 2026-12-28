# Pancake Derby on a real breakfast table: report (28 Dec, four rounds, about 2 hours)
1. In: `games/test/pancake-derby/` plays the same whole game on path traced pictures. Rules, rivals and teaching are untouched. Hooked in: `build.py`, one line in `src/title.js`, one in `src/play.js` (coin bubble beside the stack), sizes in `src/style.css`. Settings lost "Table: 3D / Drawn": there is one table now.
2. **Not better than crumb-train yet.** Last judge: phone picture equal, laptop slightly worse (its lamp, lights and layers are richer, its figures larger). Two marks stay at 6: telling things apart and movement.

| Mark (crumb-train / ours) | Round 1, still | Round 2 | Round 3 | Round 4 |
|---|---|---|---|---|
| Know what to do | 6 / 4 | 3 / 6 | 5 / 6 | 4 / 7 |
| Tell things apart | 7 / 5 | 8 / 6 | 8 / 6 | 8 / 6 |
| World makes sense | 8 / 7 | 8 / 7 | 9 / 7 | 7 / 7 |
| Want to play on | 7 / 6 | 3 / 6 | 6 / 6 | 5 / 7 |
| Light | 8 / 7 | 8 / 7 | 9 / 8 | 8 / 8 |
| Material | 8 / 6 | 8 / 7 | 9 / 8 | 8 / 8 |
| Depth | 8 / 7 | 8 / 7 | 9 / 7 | 8 / 7 |
| Movement | - | 6 / 6 | 7 / 6 | 7 / 6 |

3. A fresh judge each round; rounds 2 to 4 were played, not only looked at. After round 4, NOT judged again: dice lie in the cup and one spills over the rim, each die rolls to its own free place, napkin number no longer white on white, shorter flags.
4. How: the table is baked twice, with the sun and without it; where a shadow falls the page shows the second picture, so shadows have the true colour. 126 racer pictures (7 racers, 9 poses, 2 view angles), 21 dice pictures and 30 of dice tumbling, 16 napkins, 8 cards, one cup, 24 pictures of steam. Stacks work in every order; seven high was looked at on three sizes.
5. Weight by code: crouch, stretch, squash, sway of the stack, crumbs and flour, neighbours and dice jump at a heavy landing.
6. Loaded: 2.4 MB on the phone, 2.5 on the laptop (budget 7). At rest under 9 pictures a second, none after 20 s, none when hidden or calm. While moving 46 to 59 a second in SOFTWARE drawing (the table before: 6 to 12). No WebGL.
7. Tests on the final build: rules 68 of 68, whole games by real taps on phone and laptop, lines, "Again", safety. `safe-test.js`: the three checks about a lost 3D context are replaced by "there is none".
8. NOT checked: a real phone; the finish and a waffle's run looked at closely in the new pictures; laws.json was not measured again (racers are smaller and the ring is flatter now).
9. Still open in the picture: the name "Nell" is a hair wider than its place in some phone games; on the phone the left bend is crowded, a racer on 5 can hide a napkin on 4; carried pancakes lose topping and mouth; laptop racers could be larger; buttons are flat cream beside a rich picture.
10. For the rules worker (three judges said it): shaking is too safe, rivals hardly shake; stage 1 lights Napkin and Race bet unexplained; the napkin never says that it pays its owner; waffles and "leg +2" are unexplained; "race bet" vanishes from a rival's card.
11. Bake again: `film/bake/bake.py` (set about 2 to 4 min a picture, racers about 12 min, props 1 to 2 min on 4 cores), then `pack.py frames film/art`, `build.py`, stamp. `look/`, `src/table3d.js` and `tools/bake.js` are no longer built in; nothing was deleted.
