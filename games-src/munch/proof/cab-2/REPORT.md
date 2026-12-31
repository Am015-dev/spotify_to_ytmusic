# Doorkick Dungeon, the real room, second way: whole cards, 31 Dec
> "Ok try it with the real cards" (owner, 31 Dec)

**NOT PASSED.** 7 needed in each line and "real thing"; the last judge gave 5 to 6 and said "sticker, though a good one". Better than the first way in every line, still picked as the weaker side beside the train in about a second. Switch `?look=cab`, off by default. All open faults: `OPEN.md`.

## Faults first
1. Both judges say "sticker". What gives it away: weak contact with the floor, no clear mirror image of the hero in the puddle, card faces evenly bright and sharp, clean cartoon print before a rough wall.
2. Movement: the break of the door is hidden in dust, both landings (hero home, monster into its holder) are hard to see.
3. A tap on the standing MONSTER opens the big card. A tap on the HERO does nothing: the page has no big card of a hero.
4. The barred opening itself is outside the picture. One sees its beam and the shadow of its bars.
5. Passes 3, 9 and 12 were not seen by the reader; pass 10 was left out.
6. The grey sheet (step 1) was not made: camera, cards and light were drafted in one step.
7. **Law 1 on the wide table is worse with the switch on**: 12 far distances against 4, longest 1585 against 923. Cause not found; moving the fight buttons beside the line of text took it only from 14 to 12. On phones the cards cover part of the decks.
8. Tried only here, without a graphics chip: one picture took 0.08 to 0.15 s at 402x724 and 1.8 s at 2048x1146. Nothing is known about speed on a real device.
9. Changed after the second judge, seen by no judge: the empty holder no longer blinks out while the monster's card is being printed; the fight buttons on the wide table (from 1700 wide, one rival a side) stand beside the line, the right plinth is free.

## Marks (fresh judge each time, blind beside the train)
| | hero | light | depth | material | colour | one world | movement | sticker or real thing |
|---|---|---|---|---|---|---|---|---|
| 31 Dec 04:09, first way | 3 | 4 | 4 | 4 | 4 | 3 | 3 | sticker |
| judge 1, draft | 5 | 5 | 4 | 5 | 6 | 4 | 4 | sticker |
| judge 2, final pictures | 6 | 6 | 5 | 6 | 6 | 5 | 5 | sticker, "though a good one" |
| the train, same judge 2 | 7 | 7 | 7 | 7 | 7 | 7 | | |

## Light, measured (0 to 255; the room with the page's signs, as in the judges' pictures)
| picture | mean | share under 40 | darkest third, red green blue |
|---|---|---|---|
| train | 76 | 30 % | 34 33 38 |
| fight, 402x874 | 82 | 30 % | 31 23 25 |
| door shut, 402x874 | 92 | 17 % | 42 36 45 |
| fight, 2048x1146 | 59 | 47 % | 21 21 30 |
| two monsters, 402x724 | 85 | 30 % | 31 23 23 |

Over the limit of 15 points: mean of the shut door by 1, dark share of the wide table (17) by 2, mean of the wide table (17) by 2. **Blue is NOT stronger than red in the two phone fights**: the page's brown plates and the brown card frames count there. Without the page's signs, measured on the draft: 40 35 46.

## Laws 1 and 2, measured with the switch (`scripts/measure-laws.js --only eye`, 35 touches a size)
| | median | far | longest | silent |
|---|---|---|---|---|
| wide, `munch/laws.json` | 319 | 4 | 923 | 0 |
| wide, switch off, today here | 412 | 4 | 936 | 9, stopped early |
| wide, switch on, before the buttons moved | 324 | 14 | 1585 | 0 |
| wide, switch on, now | 342 | 12 | 1585 | 1 |
| phone, `munch/laws.json` | 167 | 5 | 328 | 0 |
| phone, switch off, today here | 179 | 2 | 363 | 4 |
| phone, switch on, now | 161 | 0 | 344 | 3 |

The three silent waits on the phone in the first run: the line "Too many cards: discard one" moves up when the page's own list of cards grows; nothing of the room touches that. The two last runs ran beside each other, without a graphics chip. `munch/laws.json` was not changed.

## The twelve passes
One reader who knew neither code nor key; sides mixed. Pairs A to K in `7-passes.jpg`, `8-passes.jpg`.
| pass | seen or not | by whom, on which picture | value now |
|---|---|---|---|
| 1 film curve and light | seen | reader, door, clearly | exposure 1.60 |
| 2 noise | seen | reader, door, clearly | 3 to 5 layers |
| 3 normal mapping | not seen | reader, door, none | as in the first way |
| 4 roughness | seen | reader, door, faintly | damp stone .36 |
| 5 dark corners | seen | reader, door, clearly | traced; feet of the cards .62 and .34 |
| 6 soft shadows | seen | reader, fight, faintly, did not name a shadow | lamps widened to .15 |
| 7 light through thin things | seen | reader, door, faintly (the web in the beam); not the banner | .68 |
| 8 mirror | seen | reader, fight, faintly | cards .40, broken by the stones |
| 9 water ripples | not seen | reader, door, none | halved to .60 after judge 1 called them "spilled paint" |
| 10 rim light | does not fit | the brief of the second way forbids any glow line on the cards | none |
| 11 fog and dust | seen | reader, fight, clearly (the beam) | .024 in the beam |
| 12 glow | not seen | reader, door, none | as in the first way |

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, film-look, game-look loaded, i-have-adhd read |
| 2 his own picture first | yes | the train beside ours in both judge rounds, `1-today-first-now-train.jpg` |
| 3 four laws | no | law 1 on the wide table is worse with the switch on, table below |
| 4 measure, change, measure | yes | light table above, before and after the cool lamp |
| 5 no tricks | yes | rules untouched: same seed, same 200 moves, same game (`cab/cab-test.js off`) |
| 6 tests by code | no | scenes, one touch each, but some runs took longer than a minute without a graphics chip |
| 7 no loops | yes | stopped after the second judge |
| 8 faults first | yes | this page |
| 9 method of the taxi and space example | yes | our own tracer after the train's; the example's source was not opened |
| 10 camera, size, light, then surfaces | no | no grey sheet, see fault 6 |
| 11 twelve passes, each seen | no | 3, 9 and 12 not seen, 10 left out |
| 12 no flat colour, no plain box | yes | `cab/scene.h`, `cab/cab.glsl`: grain, rust, worn corners, layered edge of the board |
| 13 real games only for camera and size | does not apply | none used |
| 14 weight in movement | no | movement 5; strip `3-kick.jpg` |
| 15 every button answers | yes | scenes cab-door and cab-kick touch KICK, cab-fight taps the standing card |

## Checks
- `cab-door`, `cab-kick`, `cab-fight`, `cab-two`, `cab-dice` at 402x874, 402x724, 375x553, 2048x1146: each of the 20 green in its last run. In the first run, with four pages at once, 5 never became ready and 1 kick got stuck; alone they were green. New checks in them: the cards touch neither each other nor the edge (two monsters), a tap on the standing card opens the big card.
- The game's own fonts were loaded for the scenes and all pictures.
- 20 times off the table and back: one graphics context, memory 7.5 to 7.8 MB, level; at rest nothing is drawn. Reduced motion: still pictures.
- The repair of fault 9 came after those runs. Run again after it, all green: cab-kick and cab-fight at 402x874, all five scenes at 2048x1146, reduced motion. Not run again: 402x724, 375x553, 20 times off the table.
- Weight 1.8 MB of pictures, limit 3. The pictures for the pass check are extra and never loaded in play.
- Switch off: the page differs from the untouched source only in the lines that load the look. Green: rules (58), logic (202), cards, x, wilds, saddle, cellars, printed, fossils, hooves. Red here and also red on the untouched source: extras-check (a card twice in one place) and turn-test at 402 (6 taps time out). Red and NOT compared with the untouched source this time: tutor-test, newcomer-fix-test (both were red there on the first try's report) and random-test (2 of 60 games without a winner).
- Not checked: the game's own scenes with the switch off, a real phone, a real graphics chip, online play, landscape phones, three or more monsters, a helper in the room, boss clips.

## PICTURES
1-today-first-now-train.jpg | today, first way, now, train | ours still reads as cards before a wall, the train as one body
2-door.jpg | my turn, door shut, 402x874 | the hero's mirror image in the puddle is hardly there
3-kick.jpg | eight moments of the kick | at .58 s dust hides the door just when it swings
4-fight.jpg | one monster, 402x874 | thin contact under the holders, the monster covers the treasure deck
5-two.jpg | two monsters, 402x724 | the middle card hides the doorway
6-wide.jpg | fight, 2048x1146, after the buttons moved | the card faces are as bright in the beam as beside it
7-passes.jpg | passes 1 to 6 with and without | 3 not to be seen
8-passes.jpg | passes 7, 8, 9, 11, 12 with and without | 9 and 12 not to be seen
