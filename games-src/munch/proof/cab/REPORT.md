# Doorkick Dungeon in the cab look, 31 Dec
> "Start with doorkick dungeon and use the cab example to improve it" / "The cab example and the make it realistic rules" (owner, 31 Dec)

**NOT PASSED.** Two judges, two rounds, 7 needed in each line. Both picked our side as the weaker one beside the train in under a second. The room nearly holds; the figures still look like comic pictures in front of it. Switch `?look=cab`, off by default. All open faults: `OPEN.md`.

## Faults first
1. The hero and the monsters look like stickers (marks below). The owner's drawings have ink lines and painted light of their own; thick board, edge, torch shade and shadow did not settle it.
2. The torches cannot be mirrored at the threshold: from this camera their mirror image falls at the front edge of the floor. There it is in the picture, but most phone sizes crop it. Low candles at the door frame, which I added, are mirrored at the threshold instead.
3. Two passes of twelve, 7 and 9, were seen by nobody. After round 1 both were made stronger; still not seen.
4. Two monsters on 402x724 and 375x553: the label shows level, name and prize only; the words of the card are one tap away.
5. The two deck numbers moved from the upper corners down to the decks on the plinths. On phones the open discarded card is not shown, only "Discard: n".
6. The page was drawn without a graphics chip: nothing is known about speed on a real phone. Three pages at once were so slow here that the kick scene ran out of its time in some runs; alone it finished 16 of 16 times in 2.2 to 2.5 s.
7. Laws 1 and 2 were NOT measured again with the switch on. With the switch off the page differs in one line.

## Marks (fresh judge each round, blind beside the train)
| | hero | light | depth | material | colour | one world | movement |
|---|---|---|---|---|---|---|---|
| round 1 | 3 | 5 | 4 | 4 | 4 | 2 | 4 |
| round 2 | 3 | 4 | 4 | 4 | 4 | 3 | 3 |

Round 2 did not lift the marks. By the rule against loops the next try needs another way, not other numbers (`OPEN.md`, first line).

## The twelve passes
Start values are mine, not measured ones. Seen by two readers who knew neither code nor key; "with" and "without" mixed left and right at the same picture size. Reader 1 saw round 1, reader 2 round 2. Pairs: `7-passes.jpg`, `8-passes.jpg` (1 to 12, the same as shown to reader 2).
| pass | seen or not | on which picture, by whom | start value | value now |
|---|---|---|---|---|
| 1 film curve and light | seen | door, both clearly | exposure 3.3 (train) | 1.85 |
| 2 noise | seen | door, both clearly | 3 to 5 layers | same |
| 3 normal mapping | seen | door, both faintly | cracks .016 | .007 |
| 4 roughness | seen | door (puddle), both clearly | damp stone .24 | .36 |
| 5 dark corners | seen | door, both clearly | traced; feet .5 | traced; feet .30 |
| 6 soft shadows | seen | fight, both faintly, neither named a shadow | traced; live 1.6 x lamp | same |
| 7 light through thin things | not seen | door, both none | cloth .45 | .68 |
| 8 mirror | seen | fight, both clearly | figures .42 | .34, fading |
| 9 caustics | not seen | door, both none | .55 | 1.7 |
| 10 rim light, standees only | seen | fight, reader 1 none, reader 2 clearly ("more sticker-like") | .55 | 1.5 |
| 11 fog and dust | seen | kick, both clearly; reader 1 liked it more WITH, reader 2 more WITHOUT | .016 | .010 |
| 12 glow | seen | door, both faintly | halo .055 | .004 wide, .10 near |

`?pass=N` takes pass N away on phones, `?pass=0` is its fair partner. The kick has one still moment for each pass. On the wide picture only the live part of a pass goes.

**What it hides from the player:** both judges named both monsters, both strengths and the hand cards that lie open. Not readable for them: cut card titles and cards further right in the hand (the page's own, the same without the switch).

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 skills first | yes | film-look, ponytail, karpathy-guidelines loaded, i-have-adhd read; game-look and fun-game-design NOT loaded |
| 2 his own picture first | yes | the train stands beside ours in every judge round, `1-today-cab-train.jpg` |
| 3 four laws | no | laws 1 and 2 not measured again with the switch on |
| 4 measure, change, measure | yes | pass pairs before and after; the arcs on the wall traced to a ring in the page's CSS by switching parts off |
| 5 no tricks | yes | rules untouched: same seed, same 200 moves, same game (`cab/cab-test.js off`) |
| 6 tests by code | yes | scenes, one real touch each; but the runs took longer than a minute here, no graphics chip |
| 7 no loops | yes | stopped after two rounds |
| 8 faults first | yes | this page |
| 9 method of the taxi and space example | yes | our own tracer after the train's; the example's source was not opened, only our pages about it |
| 10 camera, size, light, then surfaces | no | camera, light and first surfaces came in one step, no grey round |
| 11 twelve passes, each seen | no | 7 and 9 not seen |
| 12 no flat colour, no plain box | yes | `cab/scene.h`: hewn stones, planks, rust, wax, webs; `2-door.jpg` |
| 13 real games only for camera and size | does not apply | none used |
| 14 weight in movement | no | movement 3 in round 2; strip `3-kick.jpg` |
| 15 every button answers | yes | scenes cab-door and cab-kick touch KICK; sounds are the game's old ones |

## Checks
- New scenes `cab-door`, `cab-kick`, `cab-fight`, `cab-two`, `cab-dice` at 402x874, 402x724, 375x553, 2048x1146: 19 of 20 green in the last full run; the 20th (kick, 402x724) is fault 6. After that run one thing changed: slow movement is drawn smaller; only the kick at 402x724 was run again.
- 20 times off the table and back: one graphics context, memory 7.5 to 7.8 MB, level. At rest nothing is drawn. Reduced motion: still pictures.
- Weight 1.9 MB, limit 3. The pictures for the pass check are extra and never loaded in play.
- Switch off: 12 rules tests green, turn-test 14 of 14. The game's own scenes: 402x874 30 of 33, 2048x1146 30 of 32. The five faults, and the failing `tutor-test` and `newcomer-fix-test`, are the same on a page built from the untouched source.
- Not checked: a real phone, a real graphics chip, online play, landscape phones, three or more monsters, a helper in the room, fights against a boss with its clip.

## PICTURES
1-today-cab-train.jpg | today, cab look, train | ours is all orange-brown, the train has blue against orange
2-door.jpg | my turn, door shut, 402x874 | the hero's right side is cut straight, as in his portrait
3-kick.jpg | eight moments of the kick | at .39 s he hangs off his foot and does not touch the door
4-fight.jpg | one monster, 402x874 | second toad cut off at the left edge of the card picture
5-two.jpg | two monsters, 402x724 | crammed, the toads touch the right edge
6-wide.jpg | fight, 2048x1146 | figures small, large empty band below
7-passes.jpg | passes 1 to 6 with and without | 3 and 6 hardly to be seen
8-passes.jpg | passes 7 to 12 with and without | 7 and 9 not to be seen
