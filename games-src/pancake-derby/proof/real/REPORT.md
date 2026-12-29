# Pancake Derby, "look real": NOT PASSED (29 Dec, 3 judged rounds, 73 minutes)
1. **Not passed:** the last fresh judge gave "same maker" 5 on the phone and 5 on the laptop (7 needed), "I see at once what to do" 6 and 6, "tell apart" 5 and 6. Two rounds without a better mark, so stopped by the rule against loops. Nothing published; the game shows the old look, the new one opens with `?look=real` in a build.
2. **Worst, named by all three judges:** the runners look pasted on. Turning the sun behind them (round 3) did not raise the mark. Cause as I see it, not proven: runners are single pictures baked alone, so they take no shadow, colour or reflection from the slice and the neighbour they stand beside.
3. **Also open:** in stacks the lower runner is only a strip of eyes; the runner on 7 touches the "+1" napkin on 6; crumbs lie on the "-1"; a jumping runner hides the one behind; the griddle does not read as iron; "Bet, yours" is unclear (button text, outside this job).
4. **Done:** table, runners, dice, cup, napkins and light come from our own picture maker in code (`real/`, C++, no 3D program, no downloads; only the steam sheet is the old one, also made by code). Wooden table, toast with crust, syrup that lets light through, griddle, kitchen with lamp, dust on every landing. Longer ring, slices and runners larger, the empty lower part of the phone filled.
5. **Another way for the next worker:** draw the runners live in the browser in the same light as the table, or bake each one on its slice with a neighbour's shadow and bounce; and a stack layout that shows half of each body. Not another round of light numbers.

## Marks (new judge each round, pictures without names)
| Mark, phone / laptop | Old look | Round 1, draft | Round 2 | Round 3 |
|---|---|---|---|---|
| Same maker | 5 / - | 5 / 5 | 5 / 6 | 5 / 5 |
| What to do | 7 / - | 7 / 7 | 7 / 7 | 6 / 6 |
| Tell apart | 5 / - | 6 / 6 | 5 / 6 | 5 / 6 |

## The five conditions
| Condition | Result |
|---|---|
| (a) every pass off alone is seen | 11 of 11 change the picture, `checks.jpg`. Bumps (3) and lamp glow (12) are WEAK. The percentages are too high: the pass pictures were drawn with fewer samples, so grain counts too; not separated |
| (b) materials in grey | NOT: wood, toast, china, cream, fruit, cloth named; griddle, dice, lamp doubtful; napkins, arms, squashed lower runners not |
| (c) two sizes of detail in 320x180 | two crops shown, own eyes only |
| (d) judge 7 and 7 | NOT: 5 and 6 |
| (e) nothing covered | NOT: "+1" and "-1" as above. Things beside the board unchanged (6 on my turn), no text under 13 px, no touch area under 44 px in 7 moments at three phone sizes |

## Numbers
| Check | Result |
|---|---|
| Drawing calls a picture, old / new | 48 / 55 (+15 %), of them pictures 26 / 28; plain 2D, no triangles |
| Rules | 68 passed, 0 failed |
| Whole games by random taps, new look | phone, laptop, 2048x1085 with 8 seats: to the end, 0 errors; old look on 375x553 too |
| Lines, Replay, safety | all passed |
| NOT checked | a real iPhone, speed on a graphics chip, laws.json with the longer ring, the waffle's run and the finish in the new pictures, a tablet |

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail and i-have-adhd read; fun-game-design not opened: the job changed no play |
| 2 | yes | the sheet's named faults first (empty lower part, even light, small track): `after.jpg`, same phone, same turn |
| 3 | no | random taps play whole games with one line at a time, but the eye's distances were not measured again for the longer ring |
| 4 | yes | `before.jpg` and `measure.py` before any change, the same again after; each pass switched alone in `checks.jpg` |
| 5 | yes | no part hidden, no help added; numbers and napkins were moved outward, not removed |
| 6 | yes | `strip.js`, `moments.js`, `passes.sh` by code, each under a minute, 402x874 touch; the device name of an iPhone was not set |
| 7 | yes | same fault named twice, then another light direction instead of numbers; after two rounds without a better mark stopped |
| 8 | yes | this report: not passed, faults first |
| 9 | yes | example source and stills read outside the repo; own `real/bake.cpp`, shapes, paint and light by code |
| 10 | yes | order kept: ring and camera, size, light, then toast and crust; example beside ours in the scratch folder at the start and for each judge |
| 11 | yes | `?look=real&pass=N`, sheet `checks.jpg`; 3 and 12 weak |
| 12 | no | wood, toast and iron have wear, seams, dirt; the lamp has a housing; the batter spill and napkins still look plain, sizes are board units, not metres |
| 13 | does not apply | no pictures of real games were used |
| 14 | yes | `move.jpg`: a run of mine and one of a rival, 8 pictures each: crouch, lift, lean, squash, dust |
| 15 | no | sounds and buttons are untouched and were not measured again |

## The twelve passes
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | warm sun from behind left, cool window right |
| 2 noise | seen | grain of the wood, crust, blotches of the iron |
| 3 bumps | seen | weak: holes of the toast, pan; hardly on the runners |
| 4 rough and shiny | seen | syrup and eyes against bread and wood |
| 5 dark corners | seen | under slices and stacks |
| 6 soft shadow | seen | runners' shadows across the slices in front |
| 7 light through thin things | seen | syrup, lemon, leaves |
| 8 mirror | seen | sheen on waxed wood, window in the syrup; no flat mirror |
| 9 water light | does not fit | no water on a dry table |
| 10 rim light | seen | cold window and lamp on edges of runners and pan |
| 11 fog | seen | the kitchen goes back in warm dust |
| 12 glow of lamps | seen | weak: only the brass lamp |

## Do it again
`sh real/build.sh W/bake; sh real/all.sh W W/bake 25 30 2` (about 14 minutes on 4 cores), `sh real/passes.sh W W/bake`, `python3 real/pack.py W real/art`, `python3 real/passpack.py W real/art`, `python3 build.py <folder>`. `W`: any folder outside the repo.
