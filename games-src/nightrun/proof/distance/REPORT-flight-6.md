# FLIGHT, WHAT THE PLAYER DOES (PART NR-FOES-6): NOT PASSED (29 Dec, 07:15 to 08:00)
1. **Three fresh judges, goal 7, no words in the picture. Last one: chase 7, mirror 6, transport 5, three different answers 6, want to play on 6.** (First: 7 4 5 4 6. Second: 7 4 6 6 6.) All three named the right thing to do in every stage from stills alone, 65 to 80 % sure at the end. No fourth judge: three were allowed. What came after the last one (list below) no judge has seen.
2. **By robot the three answers are different:** five thumbs (still, chase, wait, stand, through) fly stages 1 to 4; each act is won only by its own thumb, every other thumb wins 0. Test: `qa/acts.js test`, 25 s.
3. **Boss of stage 8 is much harder since tonight: robot clears 100 % at 07:15, 8 to 33 % now; hits 2.9 before, 9.0 to 9.4 now.** Main cause is not this part: commit 53a03c243 (shield nodes no longer wait off screen) alone, without the last changes of this part: 8.6 to 9.1 hits. Not repaired, see OPEN 2.
4. **Between the acts every stage is still the same shooting:** acts fill 40 to 65 % of a stage.
5. **Not checked:** a hand, a phone, a graphics card, sound, the finished `?sky=live` (its street was not ready after 45 s without a graphics card; the transport was seen in the lighter street it shows until then; all pictures here are `?sky=avenue`), endless, challenges. timing-test did not finish in the time given, on the old build neither. counter-test: 2 red (DASH and EMP 0 px), the same 2 on the build of 07:15. play-judge, one run each: stage 2 one red (my shots .23 s, wanted .25), stage 3 two red (far foes too small).

## What changed (only with `?shot=1`)
| what | how |
|---|---|
| every stage has ONE act that comes back and grows | 1 chase, 2 mirror, 3 transport, 4 tunnel, 5 lights out, 6 cargo, then again; the third event of four is another one |
| transport (list 3) | it limps under my ship, a gunship in the haze aims with a red line and fires; I stand in the way, a blue dome takes the shots. No parked-ship hunt while I shield |
| mirror | its line lies on the street as a lane: red = out, green = in. It opens only while I am out of the red lane; two openings are needed |
| chase | 5 rings of 7, a missed ring turns red |
| my gun rests | in chase, transport, tunnel and before a shut mirror: nothing there can be shot |
| goal | a won act counts 8 % of the kills or 12 % of the points; without it stage 3 took 330 s |
| tunnel (list 6) | only the next two gates are drawn |
| overload ring | it closed in on me inside the acts and hit a clean pilot in the tunnel; now it waits for the end of an act |
| bosses (list 4) | three places by hull: high, middle, low, each to another side. Seen in pictures, small, not judged |

## Robot (story-sim SEE=1 ACTS=1, 8 runs each; ACTS=1 is new: it plays the acts). Before = build of 07:15
| stage | seconds before / after | hits before / after |
|---|---|---|
| 1 | 129 / 121 | .6 / .5 |
| 2 | 155 / 82 | .8 / .8 |
| 3 | 113 / 107 | .9 / .0 |
| 4 | 71 / 71 | .0 / .0 |
| 6 | 127 / 103 | .4 / .0 |
| 7 | 111 / 71 | 2.1 / .6 |
| 9 | 151 / 107 | 1.8 / .9 |
| 10 | 93 / 93 | 2.8 / 1.9 |
| 11 | 104 / 93 | 1.4 / 2.0 |
All cleared 100 % before and after: for a robot that knows the acts the stages are easy, and 2, 7 and 9 got short. One that flies at the nearest foe instead clears stage 2 in 88 % and stage 3 in 13 % of its runs (measured one step earlier).
"After" is the build before the overload ring was moved; the thumb and events tests ran again on the last one.

## PICTURES
foes6-stages.jpg | stages 1 to 4, eight moments each, no words | row 3: the transport is half hidden under my ship once I shield it; row 1: nothing shows a danger
foes6-bosses.jpg | three bosses, three moments | the change of place is small; PHASE 2 lies over the boss
foes6-laptop.jpg | transport on the laptop | the shield covers a third of the street, the transport touches the lower edge

## The 15 rules
| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read in part (first 70 to 120 lines) |
| 2 owner's words first | yes | what the player does came first, no tuning of foe size |
| 3 four laws | no | clear what next: marks 5 to 7; a hand that does nothing wins no act |
| 4 measure, change, measure | yes | thumb table, robot table, boss change switched off and on |
| 5 no tricks | yes | no help that steers; a wrong thumb wins 0 |
| 6 tests by code | yes | acts.js 25 s, events-test 25 s, forms-test under 1 s, 402x874 with touch |
| 7 rule against loops | yes | mirror named twice: lane on the street in place of colours on the plate |
| 8 faults first | yes | points 1 to 5 |
| 9 the example's way | no | example not opened |
| 10 camera, size, outline, light | does not apply | no look job |
| 11 twelve passes | does not apply | no look job |
| 12 no flat, no bare lamp | no | dome, lanes and lines are plain light without a housing |
| 13 references | does not apply | none used |
| 14 weight | no | strips were judged for understanding, not for weight |
| 15 pick-ups answer | yes | events-test counts what each act gives |
