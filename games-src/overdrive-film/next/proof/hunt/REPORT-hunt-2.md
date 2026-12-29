# HUNT OD-HUNT-2 (29 Dec): the covered car, the "no finger" line, the garage, jumps, advice, faster hunts

1. **Not met:** `qa/hunt-race.cjs` as a whole takes 117 s, not under a minute (was 144). In three parts each is under a minute (`PART=1/3`, `2/3`, `3/3`), nothing left out. City hunt: see the table.
2. **Not met:** the advice before the beach balls (`ath_akti`) still leads into a ball in 2 of 16 tries. `hunt-advice.cjs` stays red on that line.
3. **Not judged:** a piece in the way vanishes at once and comes back at once. Seen in still pairs only, not in movement, by no judge, on no real phone. The cost on a real graphics card is not measured.
4. The new check `qa/hunt-cover.cjs` was wrong three times before it was right (blind in the city, "GREEN" without one point of the car). It is now tried against a wall of known size (free 0, wide wall 1.00, narrow wall 0.72), and a look without car counts as covered. It takes 206 s: 4000 looks, less gives no steady number.
5. The page gives a tester everything (999,999 studs): every earlier look at buying proved nothing. `hunt-garage.cjs` runs with `test=0`.
6. What is left: `OPEN-hunt-2.md`. Nothing published, nothing built into games/.

| fault | cause | repaired | before -> after |
|---|---|---|---|
| car covered over 30 %: 28 places in the city, missions running | trees, hedges, bins, signs, flying bricks are pieces of sets that no wall grid knows | 92-see-car.js: a piece on the line camera to car is not drawn, test in the vertex step, camera does not jump | 2.32 % of the time -> 0.65 % |
| the same, 5 minutes of wild driving in the city | same | same | 1.82 % -> 0.71 % |
| the same, 12 circuits | was never a fault | nothing changed | 0.43 % |
| feel-touch line 1 BAD: 19 m/s after 5 s | gas is right: 41.7 m/s after 4.7 s, then the first bend (radius 108 m) puts the car on the wall because nobody steers; the road is 30 m wide since 28 Dec, the line was older | the line asks for both: gas before the bend, wall after it | BAD -> ok |
| brick table: "Build limit full" at 45 of 250 bricks | one text for every brick that does not fit | 40-garage.js gives the real reason | wrong reason -> "Nothing to hold it here", "Something is already there" |
| advice leads into the thing: 38 of 192 tries | said 2.4 s ahead, the way across takes 2 s; judged the first thing on the road, not the one named; moving things not looked at again; speed on arrival too low | 43-race-fun.js: 3.4 s, only this thing, put right once if the side changes, speed still growing | 38 of 192 -> 2 of 187 (5 not counted: on the wall of the bend before; 1 in 1 of those is hit) |
| market street: "Left, right, left" | the first stall stands left; the free middle was 2 m wide | "Through the middle", stalls 1.2 m further out | 15 of 16 -> 0 of 11 |

Garage, one go by finger, 402x874, 43 s: opened, booster bought (600 studs, speed 105 -> 107), car bought (3,000), too poor (says "You need 500 more studs", takes nothing), a brick laid (56 -> 57), saved, raced to the card with these 57 bricks, and from the menu back into the garage: all ok.
Jumps: 31 (pits and ramps of 12 circuits), each 9 times at 34, 50, 68 m/s from left, middle, right: none lost, every flight landed on the road. The opening bridge of `sky` throws only while it stands open (6 of 9); at the pit `metro` 2 of 9 were not thrown (OPEN 9).

Checks: `python3 build.py`, then `node qa/hunt-cover.cjs` | `node qa/hunt-garage.cjs` | `node qa/hunt-advice.cjs` | `node feel-touch.cjs` | `PART=1/3 node qa/hunt-race.cjs` | `node qa/hunt-city.cjs`

