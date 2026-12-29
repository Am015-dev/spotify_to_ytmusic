# Pancake Derby, PART PANCAKE-5: NOT PASSED, page online (29 Dec, 07:55 to 08:46 UTC, 3 fresh judges)
1. **No mark reached 7.** Last judge: what do I do 6, what happened 5, play on 6, finish alone 5, look 6.
2. **The figures still look stuck on:** saturated and evenly lit against warm side light, hard edges, feet seem to hover, far figures as sharp as near ones.
3. **Three to five neighbours in a row still read as one tower** (12 to 14, 3 to 5), named by all three judges in spite of smaller piles, a zigzag and piles in the middle of their slice.
4. **The lower ones of a pile are covered a little more than before:** 77.0 % of them can be seen, before 78.6 % (40 layouts).
5. **Changed after the last judge, seen by nobody:** close camera kept until the race bets, winner card lower, my own row filled again, "One of two runs", zigzag a little wider.
6. **Lost graphics card during play: not proved to the end.** The live safety test ran out of time here (drawn by the processor); it passed up to "kept on reload".
7. Bodies in Blender means: skin (colour, relief, own shade), eyelids and shoes. The outer shape of the bodies is still the old one, toppings, arms and hands too.
8. The painted runners of weak machines keep the old bodies and get no close-up at the finish.

| judge | what do I do | what happened | play on | finish | look |
|---|---|---|---|---|---|
| 1, before finish and bodies | 6 | 4 | 5 | 4 | not asked |
| 2, close-up after the line, new bodies | 6 | 5 | 6 | 5 | 5 |
| 3, close-up before the deciding run | 6 | 5 | 6 | 5 | 6 |

Stills only, different people; one point means little. Judge 2 named a wrong leader: that was my staging script (`look.js`), not the game; repaired.

## The list, in the order of the job
| point | state |
|---|---|
| 1 end of the race | staged (`moments.js`, last) and judged. Camera goes to the line before the deciding run, winner large with the reason "sits on top of", slice 1 says goal, one plain sum of my coins |
| 5 a bet costs three touches | ticked: two. "Take back" for 1.6 s, before anybody else moves |
| 2 and look 2 crowded slices | piles .60, phone only: neighbours stand in a zigzag, piles in the middle. Still named |
| 4 why the leader changed | "was 1st" under every pancake that changed place, against the last run. Judge 1 asked "before the leg or the run?" |
| 7 orange outline | ticked: my own face beside every pancake I bet on, at its height |
| 3 which waffle runs | only the waffle that may run carries the arrow; none after the waffle die has run |
| 6 leg window | shorter, no link; judge 3: finish still has three windows |
| 8 shaking helps rivals | "Watch Dot use what you shook." in the first three legs of the first game; unseen by judges |
| 9 bets under the score | ticked: never wider than the field, measured with 0 to 5 kinds on three sizes |
| 10 lessons | waffles named in lesson 1, "one stays in" gone; unseen by judges |
| look 1 bodies | skin, eyelids, shoes by `real/blend/bodies.py`, matt eyes, darker ground; faces on buttons cut from the live figures (`real/faces.js`) |
| look 11 crown | higher and smaller |

## Checks
| Check | Result |
|---|---|
| Rules test | 68 of 68 (engine not touched) |
| Everything pressed (`qa/hunt.cjs`) | green, 89 presses, before the last small repairs |
| Whole games by robot, live look | phone and laptop on the final page, 8 seats on 375x553 one step earlier: to the end, 0 errors |
| Bet taken back | coins, tickets and turn as before |
| Lines, replay | all fit on three sizes; replay changes nothing |
| Guard | ok |

## PICTURES
proof/bodies/1-bodies-before-after.jpg | bodies, old above | Honey's rim is still brighter than any bread; arms plain
proof/bodies/2-crowd-before-after.jpg | crowded slices | 12 to 14 on the right is still nearly one column
proof/bodies/3-finish.jpg | deciding run to result, phone | the winner's window covers the winner; the last two windows look alike
proof/bodies/4-finish-laptop.jpg | winner, laptop | the card's cream covers the g of goal; confetti is flat
proof/bodies/5-bet-take-back.jpg | bet in one touch | the risk "any other -1" is small beside Back
proof/bodies/6-leg-window.jpg | end of a leg, old and new | my sums stand twice, above and in my row
proof/bodies/7-faces.jpg | faces, old above | Blueberry and Plum paler, closer to each other in small
proof/bodies/8-passes.jpg | each pass off | 4 and 8 cannot be seen

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design (first parts) read |
| 2 | does not apply | no owner picture for this game in the job; list in its order |
| 3 | no | laws tool not run again; random and planless play not measured, rules and rivals untouched |
| 4 | yes | `hidden.js`, `moments.js`: same layouts before and after |
| 5 | yes | leader, place and waffle are shown on the table itself |
| 6 | no | 402x874 with touch, by code; the iPhone's own name not set |
| 7 | yes | bodies by Blender instead of light numbers; finish by camera instead of words |
| 8 | yes | this report |
| 9 | no | 18-code-only.md and the example not opened |
| 10 | no | the example did not stand beside ours |
| 11 | yes | `?pass=N`, proof/bodies/8-passes.jpg |
| 12 | no | arms, hands and the flat arrows are plain |
| 13 | does not apply | no reference game used |
| 14 | does not apply | runs untouched |
| 15 | no | new buttons answer in the picture; sound not measured |

## The twelve passes (part of the picture that changes when switched off)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | 91.2 %, everything |
| 2 noise | seen | 8.2 %, colour of the bodies |
| 3 bumps | seen | 4.9 %, pores |
| 4 rough and shiny | not seen | 1.7 %, weaker than before: the eyes are matt |
| 5 dark corners | seen | 17.4 %, under piles and feet |
| 6 soft shadow | seen | 11.2 % |
| 7 light through thin things | seen | 3.0 %, syrup and cream |
| 8 mirror | not seen | 1.8 %, too weak for the eye |
| 9 water light | does not fit | dry table |
| 10 rim light | seen | 5.8 % |
| 11 fog | seen | 19.3 %, dust beams |
| 12 glow of lamps | seen | 8.6 % |

## For the next worker
Bodies: `<python with bpy, numpy, pillow> real/blend/bodies.py <work>` (15 s), build, `node real/faces.js <built> <out>`, `python3 real/faces.py <out>`, `sh real/publish.sh`.
