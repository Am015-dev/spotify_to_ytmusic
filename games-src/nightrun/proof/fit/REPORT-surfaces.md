# Surfaces by code: asphalt and brick (round 1). NOT PASSED, not judged yet
Faults first:
1. Asphalt has two of its three references fitted; the third (fine, new asphalt) is far off: .34. Two of three brick references are at .20 and .22.
2. Slabs, kerb, plaster, concrete, shutter, sheet metal, rust and planks are still photographs also with `?ground=1`.
3. The bricks of the game wall cannot be shown alone here: posts and signs before them still carry photo surfaces, so the sheet shows the test wall.

Error = mean distance in the logarithm (0 = equal, .10 = about 10 percent) of brightness, colour of dark/middle/bright third, strength of detail in 7 sizes, slope in 7 sizes, gloss. `film/fit/ground/fit.js` measures it.
| surface | brightness | colour | detail | slope | gloss | all |
|---|---|---|---|---|---|---|
| coarse asphalt | .12 | .11 | .15 | .13 | .08 | .12 |
| dense asphalt | .11 | .11 | .34 | .15 | .06 | .16 |
| fine asphalt | .30 | .18 | .73 | .29 | .09 | .34 |
| dark brick | .12 | .08 | .14 | .23 | .20 | .15 |
| red brick | .24 | .16 | .18 | .23 | .18 | .20 |
| old factory brick | .32 | .12 | .29 | .22 | .05 | .22 |

Look: the game with `?street=new&sky=avenue&shot=1&ground=1`. Sheet: `surfaces-round-1.jpg` (top: road in the game before and now; bottom: test street, only made surfaces).
