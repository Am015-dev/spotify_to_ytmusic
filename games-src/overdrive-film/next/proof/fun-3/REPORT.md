# FUN 3 (30 Dec). NOT PASSED: 2 of 6 points done, no judge asked, sources only, nothing published
"Before" = the sources of 30 Dec 13:25 as I found them. Same tools before and after. I stopped at the token limit.

## Faults first
| his sentence | before | now | state |
|---|---|---|---|
| "races are not fun at all compared to similar games" | good robot 66 of 96 won | 76 of 96 (runs below); at least 1.5 places before the middling one on 5 of 12 circuits only | **still there**: no judge |
| "drivers drive like drunk" | 1.71 turns back per 10 s on straights, worst 3.08 | 1.28 and 2.15 (one race a circuit, a second run would move it by about .1) | **still there**: wanted 1 and 1.5 |
| "The boost and driving on races is horrible" | a rival ahead cost up to 76 km/h of the boost | 0 km/h in every try | speed **gone by code**; a rival dead ahead is still not always passed before the boost ends; no judge |
| "build races is something different" | - | not looked at | open |
| "Very bad rendering (iPhone)" | - | not looked at | open |

## The six points
| point | check | before | after | done |
|---|---|---|---|---|
| 1 start | `fun3-check.cjs start` | 6 of 12 circuits without a blow (worst 48 km/h) | 11 of 12; **pana still loses 46 km/h** | no |
| 2 boost | `... boost` | up to 76 km/h lost | 0 lost, but only 2 of 5 circuits have me in front at the end of every push | speed yes, pass no |
| 3 short cuts | `... cut` | 1 of 20 side roads pays (with an earlier, clumsier test driver) | all plates and no wall: 1.0 to 2.5 s won on grand, hafen, fraport, akro, kifi, ath_akti, fra_ufer; **synt .98, pana .73, sachs -.23; nord and sky never driven clean in 24 and 12 tries**. A bad line loses on grand, hafen, fraport, kifi, sachs, pana, sky; on akro and fra_ufer it still wins. The seven circuits were measured just before the last plate was raised from .45 to .5 | no |
| 4 trick | `... trick` | nothing | 5 of 5: at the top 6 to 9 m further 2 s after landing, too early or late nothing | yes |
| 5 rivals | `drivers-check.cjs all 1` | 1.71 / 3.08 | 1.28 / 2.15 | no |
| 6 lens | none | dots | a rival is there or gone as a whole, at once. **Arches and ramps still go through the lens** (picture 1); no check written | no |

## Causes found
| cause | how shown | now |
|---|---|---|
| wide courses: two cars of the grid stood in the same place, the first step threw one into my lane | positions printed before and after the first step | one place each |
| rivals pulled in front of me in the first second | with my lane shut to them the drop goes to 0 | lane shut for 3.6 s |
| a corner that grazed me counted as a crash into his tail | trace: 3.5 m beside me, 29 to 16 m/s | a rub |
| side roads cost time by their shape: the exit wall came across at 15 degrees, the nose of the island could not be passed at 270 km/h | the test driver met the wall on 16 of 20 | narrower, exit leads out, side is banked |
| rivals turn for boxes (1.26 to 1.04 with it off, six circuits) and once more before each bend | each reason switched off alone | both off: a rival takes only the box in his way |

The switched runs are one race of 50 s each; differences under about .2 say nothing (defend, tow, cut went UP when switched off, that is chance).

## Robots, 8 races a circuit
76 of 96 won, put together: eleven circuits from the full run (72 of 88), fra_ufer from a later run after I took back its new pace (4 of 8, before that 3 of 8; places 67111412). Nothing, gas only, random: 8th in 36 of 36.
Gap to the middling robot: nord 2.25, sachs 3.25, synt 1.75, hafen 1.62, ath_akti 1.62 | too small: akro 1.38, kifi 1.38, fraport 1.25, pana .88, sky .62, grand .38, fra_ufer 1.12.
The robots tap the trick, but take no side road: what a side road does to a whole race is not measured.
The test robot changed too (keeps his lane at the start, taps in the air), so 66 and 76 are not the same driver.

## OPEN, worst first
1. No judge: "another race?" and "do rivals drive like people?" are not answered.
2. Arches and ramps through the lens; a rival now vanishes in one picture, nobody has judged that.
3. nord and sky: no clean line found through the side road; pana, sachs, synt pay under 1 s.
4. Start of pana.
5. "PUSHED ASIDE" and the hint for the trick were covered by another line of text in my pictures.
6. Middling robot too near on 7 circuits; more pace for all did not widen it.
7. Changed for everybody: on wide courses the side road is softer (.92, was 1.2). Built tracks use the same side roads, not tested. Sound not listened to.

## PICTURES
1-jump-lens.jpg | in the air over the opening ramp | the red edge of the ramp fills the lower quarter; no hint for the trick, "Slipstream" stands there
2-start-wide.jpg | perfect start, fra_ufer | the way is free; smoke hides the car beside me
3-start-2s.jpg | 2 s later, first | wheels on the kerb, empty road ahead
4-side-road-in.jpg | entry of the side road, fraport | the first plate cannot be seen yet
5-plates.jpg | before the last plate | the plate is thin yellow lines, hard to see on water
6-pushed.jpg | rival pushed aside in a boost | the word for it is missing, the gold hint stands there

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded, i-have-adhd read |
| 2 | no | his sentences first; pictures not at the same places as his |
| 3 | no | random 8th in 12 of 12; "what next" not asked of a newcomer |
| 4 | yes | same tools before and after, causes switched |
| 5 | yes | grid, walls and side roads changed, no help that drives |
| 6 | no | machine speed; full runs over all circuits took 2 to 5 minutes |
| 7 | no | the side roads took more than two rounds |
| 8 | yes | first line |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no new surface |
| 13 | does not apply | no reference pictures used |
| 14 | no | single pictures, no judge on strips |
| 15 | no | trick and push seen in numbers and pictures; sound not listened to |
