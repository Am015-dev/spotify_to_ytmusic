# HOARD-3 (29 Dec): test page renewed. NOT PASSED: three fresh judges give 3, 3 and 3 on the scale for looks
1. **Look still 3.** Named by all: toy figures on real stone; walls and floor the same brick. Numbered in `OPEN.md`.
2. **"I know what to do": 5, 4, then 6 of 10; the old page got 6 and 5 from the same judges.** My first step (only a line round the area) made it worse, one judge preferred the old page: single spaces could not be counted. Repaired: line, small corners in each space, bright red ring only for whom I can hit. After the last judge the line became thinner and warmer and the corners stronger; no judge has seen that.
3. **Under a panel or off the screen**, same two robot games, 334 figures at 63 turns: laptop 51 before, 32 to 39 after (two runs; under a panel 23, now 11 to 14); phone 70 before, 55 to 59 after. Phone is not solved: monsters I can hit 10 before, 8 to 9 after.
4. **Dearer again:** dearest picture 90 drawings, 521,000 triangles (last round 80 and 457,000; at the same moment of a game nearly the same as before). No real phone tried.
5. **Only things on the tiles are modelled** (bell, cart, crate, barrel, chest, statue, gold, books), as pictures that stand up, not as bodies. Title, end scenes and other boxes are still paper.

Page: `games/test/hoardbreakers-new/`. The live game is not touched. What changed, by the old list:
- 1: one line round all I can reach, green along an open edge; one space lit when there is nobody to hit: the nearest from which I reach a monster, else the nearest at an open edge. The order says so ("Walk. From the lit space you reach the Tusk Brute."). While a monster can be hit, his red ring is the lit choice.
- 2: the camera takes in me, whom I can hit, the lit space, then the others, between the panels; hearts of figures under the hand (phone) are gone.
- 7: "+11 to hit, 1 damage" instead of "+11 1 damage".
- 3, 4: long shadow of each figure away from its strongest light, dark spot under the feet, dull skin and cloth, darker bases; rock comes up to the tiles, behind closed sides as a wall.
- 5: `blender/props.py`. 6: the yellow-green spots were torches in puddles, cut off channel by channel in the shader; now orange.

Tests: rules 36 of 36, cards 18 of 18, look 13, movement 10, die, web rules 29 of 29, first game won 59 % (random-move test not run again: no rule changed), the way in at four sizes, 18,253 drawings; whole games by robot on both sizes: no page error, no missing file. Look, way-in and first-game tests were run again after the wording changes. New: `covered.js`.

## PICTURES
- r3-before-after.jpg | late turn on the laptop, before and after (not the same moment) | right: "Show again" lies on the floor strip; newt at the top edge is cut
- r3-phone.jpg | crowd before, crowd after, throw, loss | jelly half behind the friend's portrait; upper third empty in the throw; loss is quilted cloth
- r3-laptop.jpg | throw, chief's turn (before the last change of line and corners) | the die covers Anselm; a figure is cut at the left edge
- r3-things.jpg | the eight new things | gold too dark below, the bell's beams end in the air at the braces

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | yes | OPEN 1, 2, 7 first, then 3, 4, 5; r3-before-after.jpg |
| 3 | no | "always clear what next" is 6 of 10 at best; random moves not measured again |
| 4 | yes | covered.js, same games old and new page, point 3 |
| 5 | yes | light spots repaired in the shader line that cut the colour, not covered up |
| 6 | yes | 402x874 touch, iPhone name (round2.js); covered.js has the size and touch without the name; each about a minute |
| 7 | yes | line only, judged worse, other way: line and spaces |
| 8 | yes | first line |
| 9 | no | 18-code-only.md read in part; the example's source not opened |
| 10 | no | judges had real games beside ours; the example's own picture was not beside ours |
| 11 | no | passes judged from pictures, not switched one by one |
| 12 | no | title and end scenes are flat cloth, flames seem to have no housing |
| 13 | yes | two store pictures of a real game shown to judges only, outside the repo |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes (first judge, from pictures)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | warm torches, cold cave |
| 2 noise | seen | stone, cloth |
| 3 bumps | seen | rock, bricks |
| 4 rough and shiny apart | seen | weak: axe against cloth |
| 5 dark gaps | seen | weak: foot of the walls |
| 6 shadows | seen | weak: figures, to the right of each |
| 7 light through thin things | not seen | judge: missing |
| 8 mirror | not seen | judge: missing; torch in puddles only |
| 9 light in the water | seen | weak: flat strip |
| 10 cold edge | seen | weak on the heroes |
| 11 mist | seen | weak, behind the board |
| 12 glow of fire | seen | torches |
