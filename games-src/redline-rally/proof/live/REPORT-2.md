# Redline Rally, round 2: scanned people, plants, grounds and sky (29 Dec). NOT PASSED
1. **NOT PASSED: people 2, ground 3, night and light 3, a rival's move 2, whole look 3 (one fresh judge, 7 needed). He picked ours out at once in one strip, after about two seconds in the other.** Three of his faults were repaired afterwards (hovering car, white hoop, black loops on the road); nobody new has judged that state.
2. Still wrong: people do not move, 16 poses only; the rival's move looks slow in a still; drivers are a white ball on a grey lump; cards and map cover the left of the laptop; 12 open lines in OPEN.md.
3. New: 16 scanned people seen from 8 sides, all in the one draw call of the cards; scanned trees, bushes, tufts, grass, gravel, asphalt, painted boards; clouds, moonlit hills, haze in the colour of the lamps. On a rival's move the lens glides past my car to low behind him and follows him to his stop.
4. Cost: one more file of 4.1 MB (`scan3d.js`), about 90 MB on the card by calculation, not measured. No real phone and no graphics card here: speed is not known. The live game was not touched.
5. Next: a few frames of recorded cheering for each person; drivers from the same library; speed in the rival shot (dust, blur, the car he passes); a slim strip instead of five portraits on the laptop.

Play it: `games/test/redline-near/`. `?scan=0` = the drawn people and grounds as before.

## PICTURES
- phone-2.jpg | choosing before, now; my bend before, now; the same bend on the coast circuit | flat slab at the bottom left of both bends; a man cut by the left edge at the start; the bend pictures are from before the cars were set down
- laptop-2.jpg | start, a rival's move | the end of the fence by the near tree dissolves into dots; Kit's cards on Juno's portrait
- rival-strip-2.jpg | a rival's move in 8 steps of 0.39 s, taken before the hoop was removed | the way home (step 5) crosses the grass in one step
- people-2.jpg | the 16 people, front and back | arms stiff, hands flat

## Tests
Last code: golden (60 races unchanged); test page itself by robot taps: laptop without animation, whole race, no error, back to day; phone with animation to round 3, no error, nothing missing, no rival shown twice.
Phone count: a rival in the picture in 56 looks, not in 14: the ones printed are the lens resting on the last rival (at most 1.4 s) while the next one shows cards.
Before the last repairs: night-check (light off).
Not run: table-test, rules, journey, lessons, film-check; storm and lagoon circuits, rain and snow not looked at. A whole animated race was not reached in the time limit; the finish was not looked at.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of the game touched |
| 2 | yes | no picture of the owner for this game; first named fault of the job (people) first: phone-2.jpg |
| 3 | yes | golden-test unchanged; the rival shot looks along the road as before: rival-strip-2.jpg; random taps not tested anew |
| 4 | yes | before pictures first; the robot count showed the lens on the wrong rival (24 looks), repaired in road3d.js |
| 5 | yes | cars hung 1.1 units over the road: set down, no painted spot |
| 6 | no | page check about 70 s, pictures 30 to 70 s each run; phone 402x874, touch, iPhone name |
| 7 | yes | another way: scans instead of drawn bodies |
| 8 | yes | this report, OPEN.md |
| 9 | no | 18-code-only.md read, the example's source and pictures not opened |
| 10 | no | surfaces came before a new outline of cars and drivers; the example was not beside ours |
| 11 | yes | table below, ?pass=N |
| 12 | no | far stands and cars' small parts are plain; people have no dirt |
| 13 | yes | real games of the set "race" beside ours for the judge, kept outside the repo |
| 14 | no | strip of 8 made: rival-strip-2.jpg, not judged; people do not come from recorded movement |
| 15 | does not apply | no button or pick-up added |

## Passes: share of the picture that changes when the pass is off (laptop, a rival's move, before the last repairs)
| pass | seen? | where |
|---|---|---|
| 1 | seen | whole picture, 74.4 % |
| 2 | seen | ground, boards, 28.7 % |
| 3 | seen | grass, tyres, 5.9 %, weak on the road |
| 4 | seen | chrome, road, 14.5 % |
| 5 | seen | under the car, people, 12.7 % |
| 6 | seen | shadows of the cars, 4.5 %, hard edge |
| 7 | not seen | 1.5 %, leaves; the judge did not see it |
| 8 | does not fit | dry road, 0.2 % |
| 9 | does not fit | no water in this place, 0.2 % |
| 10 | seen | edges, 2.2 %, weak |
| 11 | seen | hills, stands, 18.3 % |
| 12 | seen | lamps, 13.4 % |
