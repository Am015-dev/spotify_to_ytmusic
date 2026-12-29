# Clockwork Cadets, judges' faults (29 Dec, 02:53 to 04:17): look NOT PASSED, 6 of 8 lines ticked
1. **Still wrong, largest first:** beside real games the suits are picked out as home made at once (wind-up keys, round bodies, clean even colours, worst from far); the cart with the heart shows no weight; the last two judges give the movement 5 of 10. Both lines stand in `OPEN.md` with the next way.
2. **Marks, wanted 7** (ten fresh judges of the pictures, each once, and two of the movement alone): what to do 4 to 5, tell apart 4 to 6, world 4 to 5, play on 4 to 5, look 3 to 5. The last full judge: 5, 5, 5, 5, look 3. The look before this job was 3.
3. **Not on my list, but named by all who saw them:** a crowded turn puts Fenja, heart and me in one column (`many.jpg`, nine judges), and the six cards of the first pick have no names (ten judges). Both are in `OPEN.md`.
4. **Speed is not known:** no graphics card here. The phone now draws all 1206 points across (before 802), only the part above the panels, with 2 instead of 4 samples a point; when a picture takes too long it falls back to the old number of points by itself. A real phone was not tried.

## The list
| Fault | Ticked / open | Proof |
|---|---|---|
| 1 suits read as toys | **open** | done: near camera for move, push and bite (a suit 140 points high, before 65 to 68), two halves a row instead of many plates in the wide view, scanned tin, dirt in the joints, longer legs, smaller heads, hands, ribbed wings. Judge 9: "near, painted metal machines; far, toys". Judge 10: "metal toys" |
| 2 soft picture | ticked | drawn 1206 of 1206 points, before 802; judges: near figures and text sharp, far rows soft |
| 3 goal's label covers beetles | ticked | `tools/live-words.js`, 40 waits: 28 -> 0 (game 5), 16 -> 0 (game 7), 22 -> 0 (game 9). A beetle can still stand on the goal itself |
| 4 too dark | ticked | mean brightness of the yard 84 -> 102, nearly black part 9 to 10 % -> 4 %; judges: right in the middle, lower left still too dark |
| 5 discs, brick line, oil | ticked | discs are drains with a grate, colour and sign only in missions where the colour counts; brick line only in mission 2, iron line only in 2 and 4; "drain: beetles climb out" and "oil: you slide on" stand beside them in rounds 1 and 2. Judges understand both, but only by the words |
| 6 flat portraits | ticked | taken from the suits in the yard; judges: they belong by colour and head, but show fronts while the yard shows backs |
| 7 biter at the edge | ticked | biter or prey nearer than 40 points to the edge: 1 of 8 -> 0 of 8 (game 7), 0 of 4 before and after (game 5); it jumps at its prey, sparks where it bites. A second beetle behind it can confuse |
| 8 no weight | **open** | walk: knees and ankles, the standing foot slides 13 cm a space (before 116), hips sink 23 cm; judges: "some weight", no clear slide. Pusher "some", cart "no" |

## Tests on the last code (merged with the other worker's hunt)
First game won by real taps at 402x724, 402x670 and 1366x768 (these runs do not draw). All 11 missions open and draw. `ui-test.js`, `spaces-test.js` and night safety passed on the merged code, before the last two corrections to the place of names. `qa/hunt.cjs`: my taller suits had pushed "You" onto the step bar and a floor word, both repaired; then one run all green, the next with one red press on a slot (mission 3), not explained. Rules not touched, 160 of 160. Missions 2 to 10 were pressed through by the robot, not played to an end. Earlier, with many browsers side by side, the two phone sizes once hit their 50 s limit; alone they won in 25 and 27 s. The look starts in about 0.8 s here.

## PICTURES
bite-before-after.jpg | the same bite, before and now | heart and I are cut off at the lower left, a second beetle stands behind the sparks
first.jpg | first choice | cards without names, lower left dark
hit.jpg | my saw flies | trail is a row of white puffs, the struck beetle is hidden under the saw
many.jpg | round 5, crowded | Fenja, heart and I in one column, a beetle on the goal, "replaces" covers the card
walk-and-push.jpg | I walk, Dorrit pushes | the cart glides, I cover Dorrit's legs

Scans: `src/scan/SOURCES.md` (three CC0 surfaces). New tools: `tools/live-words.js`, `tools/live-feet.js`, `tools/night-scan.py`.

## The 15 rules
| Rule | Answer | Proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened |
| 2 | yes | same bite, same phone, before and now: bite-before-after.jpg |
| 3 | no | the camera now goes near and back in every round, as the job asked; how often was not counted, the eye not measured by laws.py |
| 4 | yes | live-words.js and live-feet.js on the old and the new build |
| 5 | yes | feet are planted by the legs' own lengths; one trick is left: a suit that covers the one who acts goes thin |
| 6 | no | by code, but the same tap test ran again after each change of camera or legs |
| 7 | yes | toy look: plates, then proportions, then scans and dirt; weight: timing, then slanted camera, then knees |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | no | the examples' sources were not opened again in this job |
| 10 | no | camera, size, light, then surfaces; the examples did not stand beside every round |
| 11 | yes | table below, each pass switched off alone in the bite picture |
| 12 | no | seams, dirt and scans on the suits; the heart is still a smooth glowing shape |
| 13 | yes | set G6 only shown to judges, outside the repository |
| 14 | yes | walk-and-push.jpg, strips of 8 judged in every round; not passed |
| 15 | no | no button or pick-up was changed |

## The twelve passes
Moved = how far the picture changes (0 to 255) when that pass alone is off; measured before the wheels and the last movement change.
| Pass | Seen? | Proof |
|---|---|---|
| 1 film curve and light | seen | moved 30.4 |
| 2 noise | seen | 21.7 |
| 3 bumps | seen | 6.5, scratches and dents |
| 4 rough and shiny | seen | 4.9, steel beside paint |
| 5 dark corners | seen | 6.9, joints of the suits |
| 6 soft shadow | seen | 25.8 |
| 7 light through thin things | seen | 4.1, wings and awnings |
| 8 mirror | seen | 5.9, wet floor; judges do not understand the green patch by the goal |
| 9 water light | does not fit | nothing lies under water |
| 10 rim light | not seen | 3.1, kept low on purpose |
| 11 haze | seen | 20.5, judges find the far end too hazy |
| 12 glow | seen | 5.0, heart, eyes, signs |
