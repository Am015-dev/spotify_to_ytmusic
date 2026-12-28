# JOIN: all parts together (28 Dec)
1. **Way of a player** at 402x670 and 1366x768: start, city, city race from grid to podium, garage, another car, a race on a circuit. The test driver steers and the middle of each race is jumped over. No page error, no failing shader. Pictures: `join-phone.jpg`, `join-laptop.jpg`. One way was not gone in one piece: garage opened from the city after a race (`--leg=tour`); the garage was opened from the menu.
2. **Repaired:** on every circuit two sets of road joints crossed each other (TRACK's road picture and BASE's tiles); now only BASE's (`20-track.js`). BASE's road counts fewer waves from quality 2 on (`10-base.js`).
3. **Speed, SOFTWARE DRAWING, no real device; ms a picture, today / new.** With LADDER, before `35-race-feel.js` and `60-frames.js` came in:
   | | city | city race: start / under way | circuit: start / under way | garage |
   |---|---|---|---|---|
   | phone | 275 / 366 | 305 / 366, 252 / 286 | 238 / 356, 226 / 305 | 194 / 198 |
   | laptop | 1775 / 2055 | 1435 / 1939, 1452 / 1644 | start 1874 / 2216 | 656 / 906 |
   Draw calls, phone: city 277 / 321, city start 529 / 507, circuit start 324 / 325, garage 39 / 49. Thousand triangles: 1064 / 1262, 1265 / 1055, 1099 / 1223, 74 / 135. Laptop city 645 / 695 calls, 3584 / 3491.
4. **Limit 1.6 on the phone:** worst place is the circuit start, 1.5 (1.6 before the repair). Two pages differ by some percent from run to run, and city traffic is not the same in both.
5. **For CARS (not touched, `50-cars.js`):** the surface block `FC.fm` alone costs about 95 of 409 ms at the circuit start on the phone (without it 314). Idea, not tried: rubber, chrome and lamp are the same for a whole brick, so decide them in the vertex part. `vFM` and `vFK` are varyings; phones may allow only 15, so please count them.
6. **Seen, left:** the start shot on the phone has a red barrier behind GAS; car pictures in the garage fill in one by one; the green strip at the lower edge when driving off is today's.
7. **Camera:** the cut on the grid and the one after the podium card are the only big jumps the check listed.
8. **`?film=0`:** the page is today's, character for character, plus one block behind the switch. Same race with and without the look: 228 moments on `grand`, places, damage and saved values equal; on the merged build 127 moments on `nord`; `track-test.cjs` 12 of 12, `cars-test.cjs` passes.
9. **Check:** `node next/proof/join-check.js`, two pages, passes on the merged build with all nine files in 74 s, NOT under a minute: the game needs 41 s to load the city here.
