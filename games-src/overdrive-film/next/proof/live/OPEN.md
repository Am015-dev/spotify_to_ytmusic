# OPEN after OD-CITY round 7. Files: next/89-live-*.js, 91-city-way.js, 84-real-world.js, 60-ladder.js
Done in round 7 (REPORT-city-7.md): sign over the bend, old rings, golden brick, ramps red and white, light named only when seen, Garage button, brick walls, blocks shared between walls.
| fault | tried | next way |
|---|---|---|
| 1 look: brown brick sheds beside the road (city7-5) have no window and no body in the game | brick and gable walls got windows (7); gable never seen | find which part draws the sheds: the walls throw their numbers away after loading, so a ray from the camera misses them |
| 2 pictures for judges were taken without the window frames of 60-ladder.js: rounds 1 to 5 judged emptier houses than a player sees | way-shoot.cjs waits for them (6) | the other picture scripts (hud-check SHOTS, feel-*, live-race-shoot) do the same |
| 4 first bend: the blue arch reads as the finish, the bent sign hangs inside it, the side street is not seen (both judges) | sign over the crossing (7) | arch of an event that is not the goal lower or pale; mark the mouth of the side street itself |
| 6 no place sign and no ring while the goal's light is behind them: a garage beside the way may be missed | - | sign moves aside instead of going |
| 7 tall walls beside the road end bare, seen from the pavement a pillar | pavement narrower (5) | end piece for the wall, 84-real-world.js |
| 8 pink sign and red shell at x 193, z 92 look unfinished | searched by place in the scene: no part has its origin there, so it is inside a joined body (6) | hide halves of the scene until the pixel changes, from the camera of city5-5 |
| 10 smoke at the tyres on some lawns at the start, haze over my car | foot ways left out (4) | which road cityAt() finds at x 660, z 445 |
| 11 signs of the house climb the tower, unreadable | - | signs above the first floor away (60-ladder.js) |
| 12 mirror on the lid: faint streaks | - | small live picture of the surroundings, 128 points, every 10th picture |
| 13 list of start programs (04-start-programs.js) is older than the surfaces of rounds 4 to 6 | - | start-record.cjs once |
| 14 hills outside the city bright yellow, like the way (garage "Bad Vilbel Hof", x -3150, z 4250) | vertex colours of the land changed: no effect (7) | the colour comes from the turf surface (RW_TURF in 84-real-world.js, LC_TURF in 89-live-city.js): switch each off there |
| 15 ramp reads as a striped board or a barrier | red and white (7) | side cheeks and a lip like 12-ramp.js |
| 16 painted arrow in the right lane seems to point left while the sign says right (city7-2) | - | arrows in the middle of my lane, turned with the bend earlier |
| 17 balls over a green disc, crane mast, cone at the first lawn read as goals | - | fewer things within 30 m of the first way |
