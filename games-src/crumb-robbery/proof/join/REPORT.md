# Crumb Robbery: tutorial, journey, all boxes and all trains as one game, 30 Dec

Owner, 30 Dec 12:20: "Crumb robbery has no journey and tutorial also include any expansion". In the sources they are one game now: lesson, journey of 20 stops, seven extras on one page, trains of 3 to 6 cars. **Not online**, nothing was written into `games/`.

## Faults first
- **Not passed: the judge.** Two fresh judges gave 6 and 6 of 10, 7 was asked. What they named is repaired or stands in `OPEN.md`.
- The full run was not green at once: 5 of 444 runs were red, all on the phones. The others were too slow or too early for a busy machine (their start was moved, no wait made longer), one was New game with two seats and Expert, 19 px too long, one the shared story scene. All repaired; on the last code only these scenes and their neighbours ran again.
- The software graphics of this machine: at 2048x1146 with four pages at once six scenes ran out of time, with two pages at once none.
- Laws 1 and 2 (`measure-laws.js`, 35 touches a size): laptop median 334 px (350 allowed), phone 172 px (181 allowed), 0 too far, 70 waits, 0 without a clear line. The tool ran four times, not once: the first run found a crash I had made (the question "Keep the bag, or drop it?"), then the tool's map of this game had to be corrected twice. Its third run stopped on the laptop after 27 touches: the tool gives up after 60 s, and a full pile takes about that long on software graphics; the next run with the same seed went on to 35. On the page's far cars it counts the cards below the line, not the car itself.
- The random half of the laws was measured before the last changes of words and windows; rules and computer players are the same since.
- No stored comparison pictures exist for this game (all missing, none approved). No real phone, no person has played it.
- `build-all.py` was not run.
- "Not the cab style": not this job, the train pictures are unchanged.

## The faults of the job, each red first
| Fault | Now | Scene or test |
|---|---|---|
| Play on the boxes page erased a saved game | asks, like the lesson and the journey | box-save |
| Name signs cover each other and "You" | names step up, "You" goes above them on a stem; the coach's plate hangs between its wheels | name-two, name-coach, x1-ride, x2-catch; the check runs in every scene |
| New game too long | one line "Extra box ... Change", everything over Play at every size, no scrolling | new-game, -two, -cat, -velvet, box-back |
| A prize for 0 hits | no hits, no line | end-nohits, end-hits |
| cr-box-turn red | cards come out from under the owner's face, not over the scores | cr-box-turn |
| First visit | Play is the printed game; an old save with a box nobody chose is set back; each box on one page with a picture and what it brings | box-first, box-old |
| Lesson | "Stage 1 of 4 is finished", the question says "Start the lesson" | learn-change1 to 3, learn-ask |
| Random taps at stops 1 to 4: 13 to 17 % | 6, 7, 7, 6 % (600 games each); the goals ask for crumbs now | `node journey-sim.js random 600 1-4` |
| Two seats on four cars | three cars as printed; stops 11, 12, 14, 15, 18 tuned again, 67 falling to 52 % on Medium | table in JOURNEY.md |
| "Go on" after two losses | "Skip this stop" | j-lost |
| "Bramble whistled the cat" | "Kickback is caught: Bramble swapped with the cat."; Shoo and Charm too | x8-swap |
| x6 "Off" | "not playable yet" | cr-off-x6 |
| One extra at a time | the page says it and does it | box-first, x2-new, x2-new-skitter |
| Targets on Pop while thrown off | none | cr-x5-out |
| cr-tickets needs 15 s | starts at its moment, runs at all sizes | cr-tickets |
| build.py writes into `games/` | stops without a folder | by hand |

Found on the way and repaired: a page reloaded in the middle of a question stopped with an error as soon as the cat caught somebody (cr-catch); `boxes/x1-show-test.js` did not start any more; scenes were checked before the train was drawn.
Changed in the shared kit, only when a game asks for it: `gx-boxes.js` (`one`, `head`, `img`), `gx-journey.js` (`passL`). `gx-campaign.js`: the shared scene story-scene waits for its text.

## Checks
- Rules together: base 85, x1 81, x2 53, x3 14, x4 26, x5 22, x7 19, x8 14, none failed; table = engine 18,267 steps, 0 different.
- 148 scenes at 402x874, 375x553, 2048x1146.
- `coverage.py`: 0 rows missing or part in the base box and in the seven boxes offered.
- Random taps 0 of 40 on Normal and on Easy, always the hint 12 of 40.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | all five loaded, i-have-adhd read as a file |
| 2 owner's words first | yes | first lines |
| 3 four laws | no | numbers above; the stranger's ten pictures are not read |
| 4 measure, change, measure | yes | new scenes run on the old code: 13 of 16 red; then green |
| 5 no trick repair | yes | goals and tables of the stops changed, rivals get no help |
| 6 tests at machine speed | yes | scenes; no game played through except by the ordered law tool |
| 7 loops | yes | two judges, then stopped |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no 3D change |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | train pictures unchanged |
| 12 no flat colour | does not apply | no new surface |
| 13 references | does not apply | none used |
| 14 weight of movement | does not apply | no movement changed but the way of a flying card |
| 15 every button answers | yes | scenes box-back, box-save, learn-ask, j-lost |

## PICTURES
1-title.jpg | first visit | does not say that you play cards
2-first-turn.jpg | first card of the lesson | two prices, not said which piece Grab takes
3-stage-ends.jpg | a stage is finished | "clogs their hand" is vague
4-new-game.jpg | New game | Expert is explained only after it is chosen
5-extras.jpg | the extras | long to read; Velvet has only a cherry as picture
6-names.jpg | two rivals beside me | both drop the same, nothing helps to choose
7-stop-lost.jpg | lost twice | the stop and the boss have nearly the same name
8-result.jpg | I won by hits | flat, no next goal
