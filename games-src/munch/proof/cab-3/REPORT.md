# Doorkick Dungeon, the real room, third round: the cards belong to the room, 31 Dec
> "Ok try it with the real cards" / "use the cab example to improve it" / "The cab example and the make it realistic rules" (owner, 31 Dec)

**NOT PASSED.** Needed: 7 or more in each line AND "real thing". Both fresh judges said **"real thing", narrowly**; the marks of the last one lie between 5.5 and 7, only colour reaches 7. Switch `?look=cab`, off by default. Open list: `OPEN.md`.

## Faults first
1. One world 5.5: the wall still looks painted, the cards printed. Both judges put this first.
2. Movement 6: the monster drops into its holder from above; its way out of the doorway is hardly read. The breaking of the door read as "dissolves".
3. Hero 6.5, light 6.5, depth 6, material 6: evenly lit faces, decks "closer to stickers", dull doorway after the kick.
4. Pass 7 (light through the banner) was seen by nobody this time: the weaker moonbeam took it along.
5. "What his portrait opens now": my own portrait opens NOTHING today; only a rival's opens the drawer of gear and cards. The hero's card therefore opens that drawer, his own gear first. In it stands "their turn" beside my own name (the page's own words).
6. In the darkest third of the two phone fights blue is not stronger than red when the page's brown signs are counted (27 21 22). At the shut door and on the wide table it is.
7. Changed AFTER the second judge, seen by no judge: splinters lie on the floor only after they have landed (before: from the moment of the hit), the leaf no longer looks see-through between two traced pictures, the words of a card stand clear of the holder, the signs of the wide table stand higher, the card window opens in place.
8. Tried only here, without a graphics chip. Nothing is known about speed on a real device.
9. The six repairs were worked in the order of the job, but the first three were drafted in one step; before and after in one picture exists for the whole (`1`, `7`), not for each cause.

## Marks (fresh judge each time, blind beside the train)
| | hero | light | depth | material | colour | one world | movement | sticker or real thing |
|---|---|---|---|---|---|---|---|---|
| first way | 3 | 4 | 4 | 4 | 4 | 3 | 3 | sticker |
| second way, judge 1 | 5 | 5 | 4 | 5 | 6 | 4 | 4 | sticker |
| second way, judge 2 | 6 | 6 | 5 | 6 | 6 | 5 | 5 | sticker, "though a good one" |
| third round, judge 1, draft | 6 | 6.5 | 5.5 | 5.5 | 7 | 5.5 | 6 | real thing, narrowly |
| **third round, judge 2, final** | **6.5** | **6.5** | **6** | **6** | **7** | **5.5** | **6** | **real thing, narrowly** |
| the train, same judge 2 | 8 | 8.5 | 8 | 7.5 | 8 | 8.5 | | |

## The seven repairs of the job
| | done | what one sees now |
|---|---|---|
| 1 feet | yes | black line and soft dark under the holder, long shadow away from the nearer torch, a weak one from the moon, candle light on the holder, hero and monster mirrored in the puddle |
| 2 card in this air | partly | light falls off over the face, blue on the far side, sheen, grain; mean of the hero's face 73, lit wall beside the torch 97 (0 to 255). Judges still call it "almost evenly lit" |
| 3 quieter wall | yes | darker, less contrast, beam about half as strong, flame tips without curls |
| 4 kick seen | partly | lean, strike INTO THE LOCK, sparks, lock gives way, leaf swings, strikes the wall, hero lands and rocks, monster drops, rebounds; 16 traced moments instead of 12; dust low and after the hit |
| 5 nothing hides | yes | decks whole and free on the phone, doorway seen with two monsters, signs on the plinths; in the fight the label still covers the front floor |
| 6 law 1 wide | yes | table below |
| 7 tap on the hero | yes | drawer of gear and cards, see fault 5 |

## Laws 1 and 2 (`scripts/measure-laws.js --only eye`, 35 touches, same seeds, same machine)
Wide table. Causes found by name: (a) the page's card window opens far from the card touched, its Close farther; it also slides 660 px over the screen; (b) the open discards lay at the outer edges; (c) buttons of the fight. Now with the switch: window in the middle, in place, one Close in its middle; discards beside the plinths, plinths nearer.
| | far | longest | median | silent |
|---|---|---|---|---|
| `munch/laws.json` | 4 | 923 | 319 | 0 |
| switch off, seed 1, seed 2, today | 8, 8 | 1065, 943 | 342, 328 | 0, 5 |
| switch on, second way, seed 1 | 12 | 1585 | 324 | 0 |
| **switch on, now, seed 1, seed 2** | **4, 0** | **712, 515** | **304, 257** | **0, 0** |

Phone, switch on: far 0, longest 344, median 161, silent 3; `munch/laws.json`: 5, 328, 167, 0; switch off in the last report: 2, 363, 179, 4. The silent waits of the phone were not looked into again. The phone was measured before the last changes, which touch only the wide table and the room's drawing.

## Light, measured (0 to 255; room with the page's signs)
| picture | mean | share under 40 | darkest third, red green blue |
|---|---|---|---|
| train | 76 | 30 % | 34 33 38 |
| door shut, 402x874 | 83 | 18 % | 39 35 46 |
| fight, 402x874 | 71 | 33 % | 27 21 22 |
| two monsters, 402x724 | 70 | 34 % | 28 21 23 |
| fight, 2048x1146 | 54 | 52 % | 19 20 29 |

Outside the limit of 15 points: only the wide table (mean by 7, dark share by 7).

## The twelve passes
One fresh reader, sides mixed, pairs A to J in `8-passes.jpg`; told only that something may differ.
| pass | seen or not | by whom, on which picture | value now |
|---|---|---|---|
| 1 film curve and light | seen | reader, B, clearly | exposure 1.60 |
| 2 noise | seen | reader, E, clearly | 3 to 5 layers, turned grid |
| 3 normal mapping | seen | reader, A, faintly (not seen before) | stone .046 and .022, cracks .013 |
| 4 roughness | seen | reader, I, faintly | damp stone .36 |
| 5 dark corners | seen | reader, G, clearly | feet .90 and .55 |
| 6 soft shadows | seen | reader, C, faintly, did not name a shadow | torch .80, moon .26 |
| 7 light through thin things | not seen | reader, J, none | .68 |
| 8 mirror | seen | reader, H, clearly | cards 1.05 |
| 9 water ripples | does not fit | seen by nobody in two rounds, taken out as ordered | none |
| 10 rim light | does not fit | no glow line on the cards (job of the second way) | none |
| 11 fog and dust | seen | reader, F, clearly | .013 in the beam |
| 12 glow | seen | reader, D, clearly (not seen before) | .52 |

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, film-look, game-look loaded, i-have-adhd read |
| 2 his own picture first | yes | the train beside ours for both judges, `1-today-second-now-train.jpg` |
| 3 four laws | yes | law 1 with the switch 4 and 0, without 8 and 8; phone silent 3, see above |
| 4 measure, change, measure | yes | far touches named, changed, same seeds again |
| 5 no tricks | yes | rules untouched: same seed, same 200 moves, same game |
| 6 tests by code | no | scenes, one touch each, but laws and some scene runs took longer than a minute without a graphics chip |
| 7 no loops | yes | one round, two judges, stop |
| 8 faults first | yes | this page |
| 9 method of the taxi and space example | no | our own tracer after the train's; the example's source was not opened |
| 10 camera, size, light, then surfaces | yes | places and light on drafts, stone relief last, final trace once |
| 11 twelve passes, each seen | no | 7 not seen; 9 and 10 left out with reason |
| 12 no flat colour, no plain box | yes | `cab/scene.h`, `cab/cab.glsl` |
| 13 real games only for camera and size | does not apply | none used |
| 14 weight in movement | no | movement 6; strip `3-kick.jpg` |
| 15 every button answers | yes | scenes touch KICK, monster's card, hero's card |

## Checks
- `cab-door`, `cab-kick`, `cab-fight`, `cab-two`, `cab-dice` at 402x874, 402x724, 375x553, 2048x1146: 20 of 20 green. New in them: tap on the hero's card, both decks whole in the picture, doorway seen between hero and monsters. After the last change run again, green: all five at 2048x1146, door and kick at 402x724.
- 20 times off the table and back: one context, 7.5 to 7.8 MB, level; at rest nothing is drawn. Reduced motion: still. Run before the last change (signs, card window).
- Pictures in play 2.0 MB, limit 3. The `off-` pictures are only for the pass check.
- Switch off, green: rules 58, logic 202, cards, x 197, wilds, saddle, cellars, printed 434, fossils, hooves.
- The red tests of the last report, once against the untouched source: tutor-test, newcomer-fix-test and random-test are red there with exactly the same lines (random-test: 2 of 60 games without a winner in both). Not from the look.
- Not checked: a real phone, a real graphics chip, online play, landscape phones, three or more monsters, a helper in the room, boss clips, the game's own scenes with the switch off.

## PICTURES
1-today-second-now-train.jpg | today, second way, now, train | ours still has a painted wall, the train is one body
2-door.jpg | my turn, door shut, 402x874 | the sign "Doors" stands close to the hero's card
3-kick.jpg | eight moments of the kick | the monster's way from the doorway to its holder is one picture only
4-fight.jpg | one monster, 402x874 | the label covers the front of the puddle
5-two.jpg | two monsters, 402x724 | the words on the standing cards are too small to read, the labels carry them
6-wide-two.jpg | two monsters, 2048x1146 | the line of text lies on the mirror image
7-fight-before-after.jpg | the fight, second way and now | the treasure deck is brighter than the wall
8-passes.jpg | ten passes with and without | pair J (pass 7) shows no difference
