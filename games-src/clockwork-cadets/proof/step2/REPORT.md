# Clockwork Cadets, step 2: the playable table (28 Dec). Not published
1. **Law 1, the eye stays: kept.** Laptop median 312 px, phone 181 px, no far jump in 35 touches each. **Law 2:** 70 waits, 0 without a clear line and a lit thing; the ten pictures wait for a stranger (REVIEWS/laws/clockwork-cadets/).
2. **Law 3, random taps lose: BROKEN.** Only my seat random, two thinking partners, mission 1, 40 games: won 77.5 % on Normal, 27.5 % on Easy. All seats random: 0 of 72. The partners win without me; my table cannot change that, their file belongs to the other worker. Stronger partners make it worse. Law 4: coverage.json has no box marked `offered` yet, not touched.
3. **In:** Play = mission 1, Easy, 2 partners; More = yard and missions 1 to 10, 2 to 4 suits, cadet, level, "very hard" on 5 Normal and 8. Draft, slotting (stack, replace, scrap, repair, swap, reasons), undo until Lock in, "Show my line", lines, beetles, king, slag, glass, plans, end page.
4. **"Show my line"** walks a chalk suit on a copy of the open table, lets me choose on the way and stops before any die or hidden card. It gives no advice.
5. **Look:** 3D yard, all models made in code; the drawn yard is the way out. 27 to 46 draw calls, 0 draws at rest. Triangles 103k to 156k with the shadow pass: mission 10 is over the 150k limit.
6. **Whole missions by real taps, no page error, no dead tap:** 3D phone (4 and 13 rounds) and 3D laptop 2048x1085 (4 rounds), all lost; drawn at 1366x768 all 11 missions, mission 1 won in 21 and 30 rounds. Two longer 3D runs were cut by my time limit after 18 and 21 rounds, also without an error.
7. **Tests:** rules 160, words of all questions and events, 42 checks of buttons, saved game, undo, drag, all ways out of 3D (look3d-ways). `play-test.js`, `ui-test.js`, `words-test.js`. build-all builds and stages it.
8. **Pictures:** ten moments each for phone (402x724), small (402x670), big (2048x1085), laptop (1366x768), here. None shows damage being drawn or the end page.
9. **Beside Hoardbreakers and Redline** I repaired: faces, washed-out runes, flat bench, small arrows, flags over the pads, empty space on the phone.
10. **Engine:** events can carry the table, a line can be rehearsed; no rule changed.
11. **Weak:** on the phone missions 2, 7, 8 have spaces of about 20 px (pinch helps). The sand glass is off at first, Settings has "As printed". Plans show gears and kind, no own picture.
12. **Not checked:** a real phone or graphics chip (all 3D here was drawn by the processor, so speed is unknown), sound by ear, the sand glass running out on the page, a win in 3D.
13. **Cost:** the cheap worker hit its cap of 1.50 dollars on step 1 (1.63 spent) and 0.84 on a second job I stopped; the rest I wrote myself.
14. **Next:** decide how strong partners may be on Easy and Normal (law 3), the stranger test, then step 3; places for First game and Journey are free in title.js.
