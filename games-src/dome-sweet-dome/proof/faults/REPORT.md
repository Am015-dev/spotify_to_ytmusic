# Dome Sweet Dome, judges' faults, 29 Dec 2026, 02:53 to 03:42 UTC. ALL 9 LINES TICKED, LOOK STILL NOT PASSED
1. **Not passed:** six fresh judges, look 5, 5, 5, 5, 6, 5 (3 before; 7 needed). The last one says 6 without the rule about weak passes. No other mark reached 7 either: what to do 5, tell apart 5, world makes sense 6, play on 5.
2. **Named by the last judge and not on my list** (word for word in `OPEN.md`): the crowd is one heap late in the game, signs cover house fronts, the robot is not explained, wording of the two big buttons, red plates look like buttons, back row pale, a house drops in from above instead of being built, the win is flat.
3. Not measured: a real phone; the four laws again (laws.json is of an older build; the laptop's line, cards and coins moved). The judges had no real game beside our pictures. `guard.py` fails for a file of another game (overdrive-film/next/87-scans.js), not touched.
4. The houses, robot, numbers and rivals' feet come out of the old picture sheet, packed a second time (their raw pictures are not in the repo); `film/trace/all.sh` makes all anew. The fine speckle in the ring at the top of the glass is weaker, not gone.
5. The phone loads 2.75 MB (2.8 before). `?look=shelf` (the old look) still opens, but was not checked again.

| fault | ticked / open | proof |
|---|---|---|
| 1 late houses small, overlapping | ticked | real outlines counted by `proof/live/hidden.js`: 7 houses 58 to 70 points wide, worst hidden 5 to 3 %; 9 houses 53 to 63 points, 10 to 6 %; 14 houses 46 to 53 points, 42 to 14 %. Judges tell all nine apart; signs and crates still lie on some fronts |
| 2 all dolls one body | ticked | eight kinds by code (`film/trace/folk.h`); all six judges count eight |
| 3 40 dolls for 88 people | ticked | outside is drawn one for one (at most 40, the most seen in 24 games), two signs "30 outside", "68 in houses"; six of six judges read them and add them up |
| 4 laptop buttons hang in the air | ticked | tilted tiles failed twice, then a real sloped writing desk was traced into the picture; judges 3 to 6: they lie on a board |
| 5 result window flat paper | ticked | traced wooden board that lies where my choices lay, globe and counter stay free; judge 4 "mostly yes", 5 and 6 "partly" (bars and X are still screen parts) |
| 6 crate counts not understood | ticked | solid crates, one sign for each house: people in blue, crates in wood; judges 4 to 6: "brown number = crates at that house". What a crate is good for is still not understood: OPEN.md |
| 7 grain round the lantern | ticked | points that stand out in the piece round the lantern 4170 to 74; cause: the flame was counted twice, once by chance |
| 8 air weak | ticked | four ways: more fog, coloured light, distance row by row, then a visible beam and lit windows through the haze; judge 6 "medium to strong, it does read as air" (judges 1 to 5: weak) |
| 9 a moving picture too dear | ticked | `proof/live/speed.js`, 7 houses, same computer: 108 to 45 ms; 9 houses 113 to 46. Cause: the round clip, it alone cost about 55 ms |

Tested on the last build: 181 rules checks, three whole games by real taps (402x874, 1366x768, 402x670), the first 60 seconds on phone and laptop, ten moments on both: no error, nothing cut or covered by code's count. Rules, numbers, computer players not touched; new texts: "coins for 5 of 5 plans", "Many buildings trade a crate for coins, meals or people.", and what a crate does on the cards that use it.

## PICTURES
1-nine-houses.jpg | nine houses, before and after | signs 4 and 20 lie on house fronts, the back row is pale, the crowd is one heap
2-laptop.jpg | laptop, my turn, before and after | lower third of the desk is empty, rivals' globes touch each other
3-result.jpg | win, before and after | one person in an empty field: the win looks poor; "gone" hangs loose under Vera
4-build.jpg | a house is built, eight moments | it hangs before the dome, its shadow is weak, nobody turns round
5-people.jpg | the people alone | the knitted stuff is as coarse as rope at this size
6-close-one.jpg | I must close a house | crowded signs, the gold rings under the houses are weak

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in part; fun-game-design not opened (no rule of play changed) |
| 2 | yes | the nine named faults, top first, same phone: 1-nine-houses.jpg |
| 3 | no | the four laws not measured again after the laptop's layout changed |
| 4 | yes | speed.js and hidden.js run on the old build first, then on the new one with the same script |
| 5 | yes | grain and slowness repaired at the cause (flame counted twice, round clip), found by switching exactly it |
| 6 | yes | whole games 12 to 15 s; play.js 60 s; 402x874 touch, iPhone name |
| 7 | yes | tilted tiles failed twice: a real desk; fog failed twice: distance, then beam |
| 8 | yes | NOT PASSED in the title, faults are points 1 to 5 |
| 9 | yes | own path tracer and builders by code; the examples' sources not opened again |
| 10 | no | place and size first (hill, slots), then light; the example's picture was not put beside ours |
| 11 | no | all twelve switched on the new people and crate; 9 and 11 do nothing there |
| 12 | no | the bars of the result are flat screen parts |
| 13 | yes | no pictures or names of other games used; nothing from outside added, no scans |
| 14 | no | 4-build.jpg judged as a strip: still a toy dropped in; people have no recorded movement |
| 15 | no | not measured again; the win now answers with snow and jumping people |

## The twelve passes
Mean change of three people and a crate when exactly this pass is left out (0 to 255); 11 by eye in the globe.
| pass | seen / not seen | where |
|---|---|---|
| 1 | seen | 26.2, warm lamp side |
| 2 | seen | 18.4, wool, snow on hats, wear |
| 3 | seen | 10.9, knitting |
| 4 | not seen | 4.4, small: helmet and crate nails only |
| 5 | seen | 7.9 on the things, 8.6 in their shadow; judges call it weak where houses meet snow |
| 6 | seen | 29.7 in the shadow on the ground |
| 7 | not seen | 4.3, no light seen through wool or paper |
| 8 | not seen | 5.5 on people; on glass and brass judges see it |
| 9 | does not apply | 0; no water near them |
| 10 | seen | 13.1, cold edge from the back |
| 11 | seen | rows further back paler, beam: 1-nine-houses.jpg, right |
| 12 | not seen | 2.5 on people; on the houses' windows judges see it |
