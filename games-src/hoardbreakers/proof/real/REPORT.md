# HOARD: cost and look (29 Dec). NOT PASSED: a fresh judge gives 4 of 10 for "same maker", 7 was asked
1. **Look, four rounds used.** Judge, unnamed pictures, old look > last round: same maker 3 > 4, materials in grey 4 > 5, covered or flat 4 > 4, "I see at once what to do" phone 6 > 6, laptop 5 > 5. Rounds 2, 3 and 4 all got 4. Worst, named each time: the paper hand, portraits, bag and purple cloth lie in front of a lit 3D cave. They belong to the screens made calm on 28 Dec, which this job may not touch: without a yes for them 7 is not in reach.
2. **Still wrong on the board:** reachable spaces in two colours nobody explains; the viper sits at the back of its disc; empty dark above the board on the phone; the rock left of the board is one repeated pattern; the axe was read as card; dust at the steps is hardly seen.
3. **One unexplained freeze:** once in about 60 counted runs the hero walked and the board kept the old picture. Not repeated: 8 of 8 in the same set-up, 48 of 48 moves out of sleep on a real clock (`wake.js`), 27 of 27 loops alive. The cause was not found. If the board ever stands still on a device: this is it. A real phone was not tried.
4. **Cost:** at rest nothing is drawn (laptop before: 62 pictures a second), so fire and smoke stand still at rest. Walking: shadow drawings 16 > 5.4 (phone) and 8.4 (laptop) a picture. With the new look a picture stays under 20 percent more than before in all eight caves. Drawings counted by code, no speed is claimed.
5. **Test page NOT renewed:** the build stops at guard.py because of nine large files of another game (nightrun/film/street-*). Not mine, not gone round. The look is seen only with `?look=film`; `?real=0` shows paper, `?pass=N` switches one pass off. Everybody else keeps the paper look, but gets the rest without drawing at the next deploy.

Pictures: `checks.jpg` (passes, before and after, grey, crops), `movement.jpg` (hero, then viper, eight each), `caves.jpg`, `before.jpg`, `round-1.jpg`, `round-2.jpg`. Tools: `count.js`, `one.sh`, `passes.sh`, `caves.js`, `strip.js`, `wake.js`, `trial.sh` (build beside the live game).

## What a picture costs (mean; before > now)
| | drawings | triangles | passes | shadow drawings | million dots | pictures a second |
|---|---|---|---|---|---|---|
| at rest, phone | 23 > 0 | 21,649 > 0 | 2 > 0 | 0 | 1.71 > 0 | 11 > 0 |
| at rest, laptop | 23 > 0 | 21,803 > 0 | 2 > 0 | 0 | 1.64 > 0 | 62 > 0 |
| hero walks, phone | 37.8 > 28.1 | 42,411 > 30,083 | 5 > 3.0 | 16 > 5.4 | 3.48 > 2.31 | 62 |
| hero walks, laptop | 38.1 > 31.5 | 42,955 > 34,638 | 5 > 3.6 | 16 > 8.4 | 6.59 > 4.26 | 62 |

One full picture with shadow, first round, laptop, before > now (drawings; triangles): dusk 65 > 64; 58,705 > 68,263 (+16 %). fern 34 > 34; 36,341 > 37,135. hollow 55 > 53; 52,885 > 60,461 (+14 %). mountain 42 > 42; 42,869 > 47,317. peak 32 > 32; 31,497 > 33,281. quarrels 32 > 32; 33,389 > 35,175. tomb 34 > 34; 36,973 > 38,887. town 86 > 87; 54,507 > 55,777.
Same picture after the saving alone (`same.py`, dots more than 12 of 255 apart): laptop first turn 0.36 %, walking 2.0 %, phone first turn 3.8 % (pulsing frames). Phone walking 12 %: the camera stood elsewhere, proves nothing. Touch areas on the phone: 54 x 44 px or more, measured.

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; the skill fun-game-design was not opened, no rule or play was changed |
| 2 | yes | owner's "low performance with low fps" repaired first, table above; same first turn, phone and laptop, `checks.jpg` |
| 3 | no | "always clear what next" is 6 and 5 of 10; rules untouched, `first-test`: won 59 % |
| 4 | yes | `count.js` before and after with the same seed; the shadow cause was one line (the candle went round the limit) |
| 5 | yes | rule repaired: the limit holds, nothing is hidden to save cost |
| 6 | no | phone 402x874, touch, iPhone name; two scripts ran longer than a minute on this machine, one check was repeated on the same code to hunt the freeze |
| 7 | yes | round 4 changed the way (corner marks for frames, figures in the middle of their base); stopped after it |
| 8 | yes | this page, first line |
| 9 | no | 18-code-only.md read whole and the example's pictures opened beside ours; of its source nothing was read, only the page's summary |
| 10 | yes | camera 59 > 54 degrees and wider lens, figures 10 percent larger, then light, then surfaces |
| 11 | yes | `?pass=1..12`, sheet `checks.jpg`; 9 is left out as a pass, see below |
| 12 | no | torches have iron baskets, walls are broken blocks; town houses, forest, chests, dragon are still paper |
| 13 | does not apply | no real game was used as reference |
| 14 | yes | `movement.jpg`: lifts, leans, lands; the movement itself is the older one |
| 15 | does not apply | no button or pick-up was changed |

## The twelve passes (share of the board that changes when it is switched off alone, laptop)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | 85 %, whole board, warm and cold go |
| 2 noise | seen | 18 %, floor, walls, cloth |
| 3 bumps | seen | 13 %, chisel marks and rock |
| 4 rough and shiny apart | seen | 13 %, axe, wet stone |
| 5 dark gaps | seen | 6 %, joints and foot of walls |
| 6 shadows | seen | 8 %, floor right of the figures |
| 7 light through thin things | seen, weak | 3 %, cloth and hood of the viper; crystals in other caves |
| 8 damp floor mirrors | seen | 12 %, patches between priest and viper |
| 9 light in the water | not seen | 2 %; left out: rubble and cards hide the river, on the phone it is not in the picture |
| 10 cold edge on figures | seen | 7 %, viper and priest |
| 11 mist, smoke, dust, beam | seen | 43 %, below and behind the board |
| 12 glow of fire | seen | 11 %, round the torches |
