# Calm phone screen (28 Dec, owner: "Lot of clutter"). Weakest first: see "Still too much"
Before over after, every moment, first game, night: `round-1.jpg` (402x874), final `final-402x874.jpg`, `final-375x667.jpg`. Make them again: `shots.js`, `sheet.py`. Not published.

## Moment by moment (things beside the road and my hand, counted by code; road = height above my panel)
| Moment | I must know | I must touch | On the screen now | Things | Road 402x874 | Road 375x667 |
|---|---|---|---|---|---|---|
| choose gear | corner limit and distance, heat, aim | gear | race line, Menu, corner note, gears, one sentence, heat, line | 17 > 7 | 61 > 72 % | 53 > 65 % |
| lay cards | speed, what it will cost | cards, Ready | the same, my cards with their speed for the sentence | 17 > 7 | 61 > 72 % | 53 > 65 % |
| all have chosen | nothing | nothing | race line, Menu, Reveal, my cards, heat, line | 16 > 6 | 61 > 84 % | 53 > 80 % |
| wait for rivals | who, how fast | nothing (Skip) | race line, Menu, his face and cards, line, Skip | 16 > 5 | 61 > 84 % | 53 > 80 % |
| I drive | my speed | nothing | race line, Menu, my cards and speed, heat, line | 14 > 5 | 61 > 84 % | 53 > 80 % |
| corner | what it costs | nothing | the same and the corner's note | 15 > 6 | 61 > 84 % | 53 > 80 % |
| react, boost, slipstream | speed, heat, corner | one answer | race line, Menu, note, speed, answers, heat, line | 13 > 7 | 61 > 75 % | 53 > 69 % |
| throw away | which cards may go | cards, button | race line, Menu, line | 15 > 3 | 61 > 84 % | 53 > 80 % |
| end of a part | what comes next | Drive on | a window, unchanged | 1 | - | - |

402x670: like 375x667. 390x844: 72 % and 83 %. How it is counted: a row of touching faces is one thing (the race line); a button inside the line and the speed inside the tray of its cards are not counted apart. Counted apart, "lay cards" has 9.

## Every fact of before, and where it is
| Fact | Now |
|---|---|
| place, lap, part of the first game, map with limits, whole track, weather; name, gear, heat, "has chosen" of every rival | tap the race line (one window). Whole track and weather: a button in it |
| a rival's piles, garage cards, rival card | race line, then his row: **two taps, before one** |
| heat scale, draw pile, discard pile, next corner, speed dial | tap my heat or my speed |
| the second sentence of the line | tap the line; before the first touch it stands beside the gears |
| "Show again", "I know this" | Menu |
| a rival's gear while he drives | the number of his cards |

## Newcomers (two strangers, nine pictures each, no rules)
"What do I do now, where do I tap": right in 9 of 9, both. Play on: 6, then 7 of 10. Pictures only: **nobody has judged the movement**, and neither really played. Repaired after them: "heat left", what will happen before Ready, "End turn" for "Finish", Boost no longer the bright button, corner told once, "swap for new ones", my laid cards keep their faces. Changes after the second stranger were seen by no stranger.

## Checked
All green on the last state or on a state that differs only in the words and places named here: golden, logic, turn, content, rivals, shop, rules, table (flat and 3D), newcomer, full table, lessons, boxes, extras, journey, night, same race in flat, 3D and film. No rule, number or computer driver touched. Five tests were adapted because a thing moved (hidden piles, place numbers, "I know this", "End turn", a rival's card); `table-test` now also asks: heat number right, a face for every car, my car above the panel. Box 3 on the phone failed once in the full run (a gap between two questions of the test, four races at a time) and passed alone.
Law 1 and 2, same tool: phone median 139 > 154 px, worst 280 > **361 (limit 362)**, laptop 134 > 170, worst 535 > 428, none over the limit, no silent wait. `laws.json` left as it was.
Text 13 px or more, touch areas 44 px or more, by code. On test pages the Bug corner stays free.
Laptop: layout as before; only two texts are clearer ("13 spaces ahead", "1 to 4 more").

## Still too much, or not good
1. Choosing and reacting stand at the limit of 7. Menu could go into the race line.
2. The Boost button has four short lines at 375 px; both strangers could not judge the risk.
3. Heat falls by 1 when two gears are taken at once; the line says so only until the first card lies.
4. The red arrow over my stopping place covers half of the corner's number (3D picture, as before).
5. Early in a race the four faces stand in one clump: order, not distance. At 402x874 the sign of a very near corner can lie outside the picture; the note says it.
6. "First game" for a real iPhone: the safe area is set but was not seen on one.

## Five lines
1. 13 to 17 things became 3 to 7; the moment the owner named (throw away) has 3.
2. The road has 65 to 72 % while choosing and 80 to 84 % while driving, on all four phones.
3. One line, one height in every moment, its button inside it; red only for a wrong card, a stall or a spin.
4. Two strangers knew in every picture what to do; heat and boost are still guesswork for them.
5. Not published; try it with `?look=night` after the next build.
