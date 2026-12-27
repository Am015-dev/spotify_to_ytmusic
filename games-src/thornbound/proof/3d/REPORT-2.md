# Thornbound, `?look=3d`: rework after CRITIC.md

Today's thorn frame, score track, throne, shield, names, coins and seals now stay on the board at their exact places. The land is seen through a hole in that frame, at dusk.

| Point of the critic, worst first | Now |
|---|---|
| 1. "Play" never shows 3D | Fixed. Play with its extras on runs in 3D, by a real tap. Market, ferry, light and great creatures stand on the land as figures; charms, Influence lying on a place and the ship keep today's signs. |
| 2. Cream cover under hints and the finger | Fixed. The land stays visible under a hint bubble and the finger (`new-hint-four-autumn.jpg`, left). Watched during both tap games: 0 of 437 looks were covered. |
| Bright cartoon map on a dark table | Fixed. Dark slate, umber and moss, the table's own cloth and mossy stone painted over it, warm light at each place, a border of dark thorns and roses. Each season has its own evening. |
| 3. Score track and round shield gone | Fixed. Both are today's own, untouched. |
| 4. Cards are narrow strips without a number | Fixed. A card has its number on cream and its picture, as today. The number is a little smaller than today's; the seal below it is the same size. |
| 5. Names cover buildings and heralds (phone) | Mostly fixed. Buildings and heralds stand above the names. A piece in the second row (the light at Broken Shield) still touches a name, as in today's look. |
| Journey map and end screen are flat | Left as they are. The critic says to keep the end screen; the journey map belongs to no board. |

**My own scores, not an independent audit:** readable 8, beautiful 8, feels like a game 7 (figures walk, but rarely), clear next step 8 (lit regions brighten, the others go dark), fits the style 9.
**Dropped:** coin stacks, small 3D followers and court banners. They said the same as the numbers and the score track.
**Cost:** at most 45 draw calls and 8,600 triangles (4 players); `models/kingdom3d.js` is 180 KB zipped, fetched only with `?look=3d`.
**Hook lines:** none changed. Only `kingdom3d.js` and `realm3d.js`. Built from the same sources, the page without `?look=3d` differs only in the file's version number and the build number, so today's look is the same.
**Tests:** one whole game by real taps in 3D with the six extras, phone 402x724 (244 taps) and laptop 2048x1085 (188 taps), both to the end, 0 page errors. Same seeded result with and without 3D (3 players, all extras). Back at the title nothing is left behind. `guard.py` ok.
**Not good yet:** speed was not judged (software renderer only). With 4 players the heralds at court overlap, as today. Winter was only seen by forcing the season on a saved game.
**Fault outside this job, also in today's look:** Continue a saved game that has the Sky Ferry in play: page error in `shipStr` (`G.x` of null), and names and coins are missing. The engine's own `G` is still empty then. Still there after merging the other worker's fixes of today.
