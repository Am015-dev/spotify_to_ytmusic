# Dome Sweet Dome, live, 29 Dec 2026, 02:00 to 02:45 UTC. PLAYABLE TEST PAGE, LOOK NOT PASSED
1. **Not passed: look 3 of 10 in all three rounds** (three fresh judges; 7 needed). "The home made one" was seen at once each time. No other mark reached 7: what to do 6, tell apart 5, world makes sense 5, play on 5; houses 6, air and lamp light 5 (4, 3 before), buttons 5 (laptop 3), rivals' globes 5.
2. (guard.py fails for a file of another game, nebula-aces xw/film-near.js; not touched.) **Worst now:** late in the game the houses are small and overlap; about 40 dolls stand for 88 people (the rest live in the houses, nobody says so); all dolls are one body; on the laptop the buttons hang in front of the shelf instead of lying on the table; result window still flat paper; crate counts "2", "3" not understood; grain round the lantern.
3. **It draws slower:** a moving frame costs about 119 ms against 74 before (middle of three runs each, software drawing, @3; measured before the fog banks came in). Not measured on a real phone. The phone loads 2.8 MB.
4. **What is there:** all 45 buildings are new houses by code (`film/trace/houses.h`): body, roof, door, lit windows, chimney, settled snow, path; no signs. Snow ground, fog banks, warm lamp side, flakes lit in the beam. Buttons, cards and hints are wooden tiles traced under the same lamp. Rivals' houses about 1.5 times larger. A number never lies on a neighbour's house; from nine houses on only the asked ones show theirs (a touch still opens each house).
5. **Tested on the last build:** first 60 seconds by real taps on phone and laptop, no cut or covered text, longest wait 11 s (game's own pace); two whole games by real taps finished (402x874, 1366x768). Their one line "Fetch API cannot load file" is the page's update check, which only works on the web. Rules, numbers, computer players not touched. The houses were traced just before the last change of the snow colour; `all.sh` would make their small drifts slightly darker.

Again: `film/trace/all.sh`, `film/trace/pack.py`, `build.py`, `proof/live/play.js`, `moments.js`.

## PICTURES
1-before-after.jpg | my turn, same game, before and after | right: house of the A shape hides the gate's foot, robot nearly as high as a house
2-plans.jpg | first choice, plans | hint covers the brass ring; two dim cards look alike in brightness and colour
3-after60.jpg | after one minute | both plans too dear: a page where one can only go back
4-crowd.jpg | 14 houses, arranged scene | houses in the middle merge; "3" floats over the glass house, not over its crates
5-leave.jpg | people have left, arranged scene | sign stands at 88 because the scene is arranged; crate "3" and number "4" touch
6-result.jpg | win | paper window and bars do not belong to the wooden table
7-laptop.jpg | laptop, my turn | buttons float in front of the shelf, table below them empty
passes.jpg | one house, each pass left out alone | 3, 4, 6, 7, 8 hardly change it at this size

| Round | One difference worked on | Look | Do | Apart | World | Play on |
|---|---|---|---|---|---|---|
| 1 | real houses, wooden buttons | 3 | 5 | 4 | 4 | 4 |
| 2 | snow ground, light of windows, numbers with a person | 3 | 6 | 5 | 4 | 5 |
| 3 | another way: warm and cold side, fog banks, globe seen at the result | 3 | 6 | 5 | 5 | 5 |

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd read only at the end |
| 2 | yes | the named fault (houses are signs) first, same turn and phone: 1-before-after.jpg |
| 3 | yes | rules and laws.json untouched; the four laws not measured again; numbers of late houses now need a touch |
| 4 | yes | old and new page measured with the same script; snowflakes switched alone: 115 to 92 ms |
| 5 | yes | number on the wrong house, dimmed crate count, brown texts on wood (2.5 to 4.9 contrast) repaired at the cause |
| 6 | yes | play.js 60 s, whole games 19 and 29 s, 402x874 touch, iPhone name in play.js |
| 7 | yes | look 3 twice, so round 3 changed the way of lighting instead of numbers |
| 8 | yes | NOT PASSED in the title, faults are points 1 to 3 |
| 9 | yes | tools, one builder per house, material at every point, light, picture maker: film/trace/houses.h; the two examples' sources not opened again |
| 10 | no | camera and size stayed (the table stays), shapes first, then light; the example's picture was not put beside ours each round |
| 11 | no | passes.jpg: ten switched one by one on a house, 9 and 11 not; four not seen |
| 12 | no | houses have seams, wear, dirt; but the result window is flat paper and the dolls are plain |
| 13 | yes | store pictures only shown to the judges, outside the repo; nothing of them in the game |
| 14 | does not apply | no movement changed; dolls still stand, no recorded movement |
| 15 | no | buttons press down when touched; sound and answer time not measured again |

## The twelve passes
| pass | seen / not seen | where (mean change of a house without it, passes.jpg) |
|---|---|---|
| 1 | seen | warm lamp side, cold roofs, 21.7 |
| 2 | seen | snow on the awnings, worn tiles, 14.9 |
| 3 | not seen | 1.9, too small at this size |
| 4 | not seen | 2.7, on houses; brass ring only by eye |
| 5 | seen | under eaves and sills, 3.3, weak |
| 6 | not seen | 1.4, shadows are there but their softness is not noticed |
| 7 | not seen | 2.5 on the whole house |
| 8 | not seen | 1.2 on houses; the glass ball not measured |
| 9 | does not apply | judges find no water; not switched this time |
| 10 | seen | blue edge on the roofs, 15.3 |
| 11 | seen | fog between the rows in 5-leave.jpg, by eye only, a judge calls it weak |
| 12 | seen | windows go black, 4.1 |
