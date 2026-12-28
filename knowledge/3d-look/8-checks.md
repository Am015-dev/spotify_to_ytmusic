# 8. Check yourself, and long renders
## The example's `--check` (no picture, a few seconds)
For taxi, camera and four police cars: smallest distance to any wall and when; **worst hitch** = change of acceleration between steps of 1/48 s, and when; every pair that comes closer than 6 m. Traffic that would touch anybody is removed by a program, not by eye.
## Ours: `FILM.check(actors, seconds, boxes)`
Returns jerk, turning speed, nearest pairs, distance to boxes, each with its second. Use it in the game's tests:
| Check | Limit to start with |
|---|---|
| jerk of a piece | not more than 3 times that of a plain `drive` move of the same length |
| turning | under 90 degrees a second for heavy things, 180 for light ones |
| piece in front of a number, a target space or the line of text | never at rest, under 0.3 s while moving |
| two pieces in one another | only in the hit rows |
| line of text against hit list | same names, same result (a trial said "bonks Hattie" while Hattie stood on the roof) |
| flashes | under 3 a second |
| picture at t twice | the same to the last pixel |
## Long renders
Finished pictures stay, the next run skips them. Write to `.part`, then rename. Low priority. Never two heavy jobs on one graphics card (their desktop crashed after 281 pictures); send work in small portions and wait after each four. Title shows done, seconds a picture, minutes left. No film is put together while a picture is missing.
## Before every hand-in (each found a real fault on 28 Dec)
Look at the page while it RUNS, at least 20 s. `node --check` after the merge. Owner's art and new model at the same size with outlines. Grey values of play and background. Name the colour of danger and search the picture for it. Read every sentence at 402x670. Speed: software or device, say which.
## Judge a still (each 1 to 10, all at least 8)
Would I take it for a photo? One hero? At least three layers of detail on every big surface? Lamps, not daylight, make the colours? Wear where hands, wheels and water are? Every space and number readable at phone size?
