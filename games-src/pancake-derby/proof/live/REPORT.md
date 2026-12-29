# Pancake Derby, PART PANCAKE-2: look NOT PASSED, page online (29 Dec, 04:44 to 05:35 UTC, 2 fresh judges)
1. **No mark reaches 7.** Look 5 phone, 4 to 5 laptop (six judges before: 3). Understanding 5, not better than before (5 to 6).
2. **Figures are not modelled in Blender.** Table, pan, cup and dice are; the runners only got the scanned relief. Both judges still see figures, arrows, crown and napkins as laid on top.
3. **Stacks still read as towers** when a neighbour stands behind them.
4. **Not known:** speed on a real phone.
5. Rest and next ways: `OPEN.md` (14 points).

## The list (numbers of the old OPEN.md)
| point | state | proof |
|---|---|---|
| 5, 10 numbers covered or away from their slice | ticked by number | one fixed enamel sign beside every slice, places searched by `real/plan.py`; `check.js`: 0 % covered, phone and laptop. A stack of 5 or more two spaces on can still cover 11 (phone) or 12 (laptop) |
| 9 neighbours one stack, feet off the slice | feet ticked, stacks open | wider gaps, runners in the middle; both judges still name it |
| 11 bet on what | open | pay on the button, "who leads this leg", runs left; the last wording was not judged |
| 12 waffles different | open | title and first window say it, red arrow beside each; the arrow is misread |
| 4 pack hangs over 6 and 7 | hop ticked by my own look, open for a judge | `napkin-hit.jpg`: card stays, pack hops off, lands, slides |
| 1 home made table | better, open | one Blender scene, scanned bread and wood (`real/blend/`) |
| 7 cup, dice laid on top | dice and cup better, rest open | judge 2 names them only as "dice float on the ridges" |
| 13 laptop empty | moved, open | ring has the full height, my side stands right |
| 14 "More moves" grey slab | open | iron plate, new words; still "grey" |
| 15 torn syrup, flat butter | ticked by picture | thick round rims in `before-after.jpg` |
| 6 blurred kitchen on the phone | ticked | a thin band behind the score |

Found and repaired on the way: square shadow and square outline on round bread; finish hidden behind the score with 8 players.

## Checks
| Check | Result |
|---|---|
| Rules test | 68 of 68 |
| Whole games by robot, every 50th picture drawn | phone first game, laptop, 8 seats on 375x553: to the end, 0 errors |
| Cover by number (`check.js`) | passed |
| Rest, hidden page, reload, lost graphics (`safe-test.js`) | 10 of 10 |
| Lines (`lines-test.js`) | all fit, three sizes |
| 874x402, 1024x768, 1920x1080 | nothing cut in my side of the table |

After these the only change was "at the end" to "this leg" on the button; one robot game ran on it.

## PICTURES
before-after.jpg | five places taken, phone, old and new | 3 and 4 read as one tower; arrow beside 3 looks like a button
crowd-laptop.jpg | the same on the laptop | right third empty; plum touches sign 11
napkin-laptop.jpg | choosing a slice (older build) | outlines still square here, repaired since
napkin-hit.jpg | pack pushed by syrup | card hidden behind the pack in the first two; ribbon flat
eight-seats.jpg | eight players | waffles on 14 squashed together
title-phone.jpg | title | small line covers the finish flag
flat-phone.jpg | phone held sideways | score covers 1 to 3
passes.jpg | every pass off, one by one | 4 and 8 hard to see

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened |
| 2 | yes | no owner picture for this game in the job; the named points first, same phone: `before-after.jpg` |
| 3 | no | numbers and next step worked on; random taps not measured again |
| 4 | yes | cover by number before (24 % at most on napkins) and after (0 %) |
| 5 | yes | places changed, nothing hidden |
| 6 | no | 402x874 with touch, by code; the iPhone's own name not set; safety test about 3 minutes under load |
| 7 | yes | other way taken: scans and Blender instead of light numbers |
| 8 | yes | this report |
| 9 | no | 18-code-only.md and the example not opened |
| 10 | no | camera, size, light, then surfaces; the example did not stand beside ours |
| 11 | yes | `?pass=N`, `passes.jpg` |
| 12 | no | limbs, shoes and eyes of the runners plain |
| 13 | does not apply | no reference game used |
| 14 | no | movement by code, not recorded; the strip was seen by two judges, both name its ribbon |
| 15 | no | buttons and sounds not measured again |

## The twelve passes (part of the picture that changes when switched off, runners)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | 91 %, everything |
| 2 noise | seen | 9.7 %, runners |
| 3 bumps | seen | 4.8 %, pores of the batter |
| 4 rough and shiny | not seen | 2.5 %, too weak for the eye |
| 5 dark corners | seen | 16.1 %, feet and between bodies |
| 6 soft shadow | seen | 11.4 % |
| 7 light through thin things | seen | 3.9 %, syrup and cream |
| 8 mirror | not seen | 3.0 %, too weak for the eye |
| 9 water light | does not fit | dry table |
| 10 rim light | seen | 7.0 % |
| 11 fog | seen | 18.9 %, dust beams |
| 12 glow of lamps | seen | 9.8 % |

## For the next worker
Scans: `real/blend/SOURCES.md`. W = work folder, B = python with bpy, OpenEXR, scipy, pillow, fonttools, brotli.
1. `python3 real/plan.py` (signs), `sh real/build.sh W/bake`, `GLYPHS=W/glyphs.bin` from `node real/glyphs.js W/glyphs.bin`.
2. `W/bake set tall W/room 1 .1 > W/tall.json`, the same for `wide`; then the kitchen: `ROOM=1 SUN=1 W/bake set tall W/room 16 .7`, with `SUN=0`, both layouts.
3. `B real/blend/table.py W scans tall sun 34 1.6`, `tall shade 14 1.6`, `wide sun 28 1.25`, `wide shade 12 1.25`: about 5 minutes on 4 cores. `B real/blend/props.py W scans 24`: about 1 minute.
4. `python3 real/part.py W real/art`, `sh real/publish.sh`.
