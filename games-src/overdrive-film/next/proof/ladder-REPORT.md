# LADDER: six named steps (28 Dec)
1. What: `next/60-ladder.js`, `?step=0..6` (default 6). `FILM.ladder.step = n` switches in the running game, so every row below is the same place and the same second. Only the test version; nothing published, `games/mainhattan-overdrive/` only read.
2. Sheets with all seven, ms and draw calls under each: `ladder-laptop.jpg` (1024x576), `ladder-phone.jpg` (402x670). Place A = start of the free ride, B = street of the big halls. Others: `ladder-1-geometry.jpg` (step 1 alone, first state with more blocks), `ladder-drive.jpg` (phone at 126 and 180 km/h; second picture is step 0), `ladder-evening.jpg`, `ladder-race.jpg`.

| Step | Seen now that was not there | Laptop ms A / B | Phone ms A / B | Draw calls more |
|---|---|---|---|---|
| 0 | the other workers' parts | 731 / 736 | 158 / 173 | |
| 1 geometry | shops, doors, framed windows, balconies, bay windows, ledges, boards with invented words, corner bricks on bare walls; the painted halls become rows of houses | 808 / 795 | 168 / 178 | 1 to 3 |
| 2 wear | mended slabs, oil, dust on the road; streaks, faded and fresh bricks on walls | 818 / 792 | 178 / 178 | 0 |
| 3 contact | dark ground under cars, trees, people, houses | 791 / 806 | 169 / 187 | 2 to 3 |
| 4 light, dust | shafts of sun between the houses, low dust, dust behind the wheels | 773 / 860 | 173 / 187 | 1 to 2 |
| 5 mirrors | dry road is dull, puddles are clear mirrors, own car shines | 770 / 826 | 172 / 186 | 0 |
| 6 glow, curve | lamps and boost glow (strongest in the evening), deeper darks, softer highlights | 823 / 840 | 174 / 188 | 0 |

3. All numbers MEASURED in software at quality 2, best of 3 (laptop) or 8 (phone) pictures. They vary by about 5 %, so differences between neighbouring steps are mostly noise. No graphics card: real devices NOT measured.
4. **Budget, all parts against today's game, phone, fresh pages, pairs with about the same number of triangles:** A 139 to 170 (+22 %) and 171 to 202 (+18 %), B 141 to 178 (+26 %). So at the limit of +25 %, one point over at B. The other parts already cost 10 to 20 % of it, the ladder adds 9 to 14 %. Laptop, one pair not taken side by side: B 909 to 1041 (+15 %).
5. To get there quality 2 has 1,700 blocks instead of 7,000, only on walls inside the view, no tiny bricks, fewer samples. Two noise lines of BASE's road are replaced while the game runs (its file is untouched): puddles have a slightly different outline at quality 2 and 3.
6. How step 1 works: it looks for flat upright areas of one colour on the houses near the player (3 ms a picture, up to 40 ms while nothing is there yet) and fills them. All blocks and boards are one draw call. No solid box is added or moved; speeds and rules are untouched.
7. Seen running: city standing and driving to 185 km/h with boost, evening, Grand Prix (laptop) and Akropolis (phone) races, garage. No script or shader errors. In races the shafts are at 45 % so that the next corner stays readable. **Step 1 works only in the free city, not on race circuits**; steps 2 to 6 work in both.
8. Not looked at: split screen (contact and light are switched off there), boats, Athens in free roam, storm, reduced motion for the dust.
9. Weak: step 6 is subtle by day; step 4 pales signs and round markers behind a shaft a little; contact also darkens see-through rings that stand before a house; a house on a steep slope shows the game's bare base; evening windows are still rather pale.
10. Steps 2 to 6 were pushed together, not one by one as asked: they share one shader and were tuned together, each judged on its own picture. My marks: detail on walls 9, stands on the ground 8, wear at speed 8, photo? 8.
