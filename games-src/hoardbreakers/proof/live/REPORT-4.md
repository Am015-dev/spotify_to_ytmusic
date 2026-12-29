# HOARD-4 (29 Dec): test page renewed. NOT PASSED: look 2 and 3 beside older or real pictures; the figures were named again, so their shape is not tuned any further
1. **Look not better by the scale.** Judge A 2, judge B 3 for the old page and 3 for the new one (blind; new a little better, because of the walls). Judge C 5, but had no real game beside it: not counted as progress. Scanned cloth and hide did not take away the toy look. It is OPEN 1 with what not to try again.
2. **"I know what to do": 5, 3, then 6 of 10** after the order was reworded (last judge); 7 is asked. Judge B found the new page worse here (3 against 4), before the rewording.
3. **Nobody is lost off the picture any more.** Same two robot games, 334 figures at 63 turns, without any sign of them: phone 56 before, 1 now; laptop 35 before, 0 now; those I can hit 7 before, 0 now. They still stand outside (52 and 31): what is new is the face at the rim.
4. **Dearer:** 603,000 triangles and 108 drawings in the dearest picture (last round 521,000 and 90; not the same moment). No real phone tried.
5. **A slip of mine:** the first push went out before its robot game had run (the output folder had a wrong name). It was run right after: no error.

Page: `games/test/hoardbreakers-new/`. The live game is not touched; the new wording in `src/first.js` reaches it with its next build. By the old list:
- 3: round face at the rim with an arrow, red when I can hit him, "+2" for more at the same place; a touch slides the view there. The touch itself was not tested by a real tap.
- 5: Show again and Take back beside the order line; the die takes the place that covers least of anybody.
- 6: wider cards, the next one no longer lies on the words (7 and 10 px were cut, now 8 px or more free, measured at 1366).
- 7: that ring is left out; a ring is me or whom I can hit.
- 2: walls of colder stone in courses, two broad cap stones on each. 8: larger torch baskets with a glowing rim. 9: beam, rails and lantern in front are gone; two pairs of eyes behind the board (phone).
- 1: all sixteen figures of the first box again from Blender: two CC0 scans (linen, leather), crumpled cloth, dull hide, heads a sixth smaller, darker eyes. 10 not touched.
- Order: "Its card lies with you ..." is now "Strike a red ring or walk. Then the Coal Viper acts."

Tests: rules 36 of 36, cards 18 of 18, look 13, movement, the way in at four sizes, first game won 59 % as before, random moves win 0 % of 13 adventures; whole games by robot on both sizes to the end, no page error, no missing file. `covered.js` now waits for a still picture and counts who has no face.

## PICTURES
- r4-before-after.jpg | first turn, phone, before and after | right: board is still a strip, eyes explain nothing, Berta's face is dark
- r4-laptop.jpg | my turn, three groups outside the view | rim faces sat too low in the circle (repaired after this picture)
- r4-rim.jpg | crowded hall, laptop | viper half under the encounter pile; front rows under the order bar
- r4-phone.jpg | crowd with a question, chief, loss | card caught in the middle of its turn; chief, ghost and Anselm in one heap; loss is quilted cloth
- r4-question.jpg | question late in the game, laptop | big card covers two monsters, buttons cover the name of the trap, carpet is flat cloth

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design (first part) read |
| 2 | yes | OPEN 3, 5, 6, 7 first, then 2, 8, 9, then 1; r4-before-after.jpg |
| 3 | no | "always clear what next" 6 of 10; random moves lose (0 of 13) |
| 4 | yes | covered.js, same games on old and new page |
| 5 | yes | rim was stale when only the turn changed: repaired where the board is renewed |
| 6 | no | 402x874, touch, iPhone name; but covered.js takes about two minutes, it waits for still pictures |
| 7 | yes | figures: other way once, same fault named again, stopped |
| 8 | yes | first line |
| 9 | no | 18-code-only.md not read this time, the example's source not opened |
| 10 | no | a real game's picture beside ours for one judge, the example's not |
| 11 | no | passes judged from pictures, not switched one by one |
| 12 | no | title, end scenes, trap cards and carpet are flat; bowls on the floor hardly seen |
| 13 | yes | one picture of a real game, shown to a judge only, outside the repo |
| 14 | does not apply | no movement changed |
| 15 | no | the face at the rim is a new button: seen, but not heard and its touch not measured |

## The twelve passes (third judge, from pictures)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | warm torches, cold cave |
| 2 noise | seen | stone, hide |
| 3 bumps | seen | walls, cloth |
| 4 rough and shiny apart | seen | weak: axe against cloth |
| 5 dark gaps | seen | foot of the walls |
| 6 shadows | seen | weak: figures |
| 7 light through thin things | not seen | judge: missing |
| 8 mirror | not seen | judge: missing |
| 9 light in the water | not seen | judge: missing |
| 10 cold edge | seen | weak on figures |
| 11 mist | seen | weak, behind the board |
| 12 glow of fire | seen | torches |
