# OPEN after OD-CITY round 6. Files: next/89-live-*.js, 91-city-way.js, 84-real-world.js
Done and measured in round 6: way back beside the road, one direction for all pointers, yellow only for the way, name plate behind walls, place signs over the goal. See REPORT-city-6.md.
| fault | tried | next way |
|---|---|---|
| 1 look: houses. Walls of the kinds gable, shop and brick still lose their dark panes, as office and grund did | openings with frame, sill and lit rooms by shader (6) | the same for these kinds, each with its own grid: LC_WALL in 89-live-city.js |
| 2 pictures for judges were taken without the window frames of 60-ladder.js: rounds 1 to 5 judged emptier houses than a player sees | way-shoot.cjs waits for them (6) | the other picture scripts (hud-check SHOTS, feel-*, live-race-shoot) do the same |
| 3 phone: at most 1,000 blocks for all houses at the lowest quality, used up by 15 walls | - | fewer blocks a window, not more blocks |
| 4 the judge at "Turn left now", 103 km/h: no side road seen, arch and open road pull straight on | said 1.8 s ahead, arrows on the road (6) | the arrow over the car also at a near bend, earlier; the painted arrows are too flat for this low camera |
| 4b green and blue rings on the road without a sign still seen (city6-5-round.jpg) | ring tied to its sign (6), works only in part | who sets ring.visible after 91-city-way.js, or which other part draws rings |
| 4c a large brick floats in the sky and is yellow (city6-6): read as a goal | - | other colour, or away while there is a goal |
| 4d "To the yellow light" where no light is seen, beyond 350 m or behind houses | first line says "follow the arrows" (5) | the same words in the standing line |
| 5 jump ramps are still yellow like the way | crane red, lane lines pale (6) | ramp in white and red |
| 6 no place sign and no ring while the goal's light is behind them: a garage beside the way may be missed | - | sign moves aside instead of going |
| 7 tall walls beside the road end bare, seen from the pavement a pillar | pavement narrower (5) | end piece for the wall, 84-real-world.js |
| 8 pink sign and red shell at x 193, z 92 look unfinished | searched by place in the scene: no part has its origin there, so it is inside a joined body (6) | hide halves of the scene until the pixel changes, from the camera of city5-5 |
| 10 smoke at the tyres on some lawns at the start, haze over my car | foot ways left out (4) | which road cityAt() finds at x 660, z 445 |
| 11 signs of the house climb the tower, unreadable | - | signs above the first floor away (60-ladder.js) |
| 12 mirror on the lid: faint streaks | - | small live picture of the surroundings, 128 points, every 10th picture |
| 13 list of start programs (04-start-programs.js) is older than the surfaces of rounds 4 to 6 | - | start-record.cjs once |
