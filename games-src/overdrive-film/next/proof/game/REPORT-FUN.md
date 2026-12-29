# FUN: `next/43-race-fun.js`, switch `?fun=0` (29 Dec). Source only, nothing published

## Faults first
1. **NOT PASSED: two fresh players (pictures and log only) said 6 and 6 to "would you start another one?", wanted 7.** Variety 7 and 7, "I know at once what to do" 5 and 6. What they named and what was done: warnings without an order (now "Go right" + the thing), counters like a puzzle (now "31 m ahead", "2 of 4 hit"), an unclear card (now "Relay lost, place 4 of 6, you needed third"), chatter of all rivals (now only the one with the grudge). They have NOT judged again after that. They saw stills, nobody has driven it by hand.
2. Their "events too easy" stands for the middling robot: of six events played in a row it lost one. Takedown can be over in 12 to 30 s, and even the good robot won only half of them on grand: luck of who stands where.
3. Pana still has dull stretches (up to about 10 s, much time alone). On hafen, sky and sachs little fits between shortcuts, water and jumps.
4. The two open courses are 96 m wide: a wall or a split there is simply driven round. Only their own things (three windmills, six balls) reach over the road.
5. At 250 km/h the things are small until about 60 m; the warning comes 2.4 s ahead, but only for the special things, not for walls and splits.
6. The place change goal (12 or more) is met on average by the middling driver (12.3), not by the good one (11.6); half the races reach it (table).
7. The good driver was measured with the field raised five steps. The field goes up one step after a win by more than 1.5 s and down one after a loss by more than 5 s: between races, never inside one. The first races of a good new player are therefore easier than the table.
8. "Own colours" = the bricks of the things of each circuit. Light and sky are the same everywhere (75, 86 own them).
9. Rivals: four ways to drive, but the one that hunts and rams uses the line of the late braker. Grudge = he defends and leans harder, no extra speed.
10. The fallen column, the tide and the stream are plain in shape; none of the things has wear or dirt. Not compared picture by picture with the references.
11. Built tracks (42) get the common things, no special one; not tested there. Not tested: a real phone, two players, landscape phone, sound.
12. The prizes give small advantages (half a tank at the start, longer boost). Their effect on the places was not measured.

## Measured: what happens in a race (fun-robots.cjs, 12 circuits x 2 races each, the same log for before and after)
"Before" = the page without 41 to 44; "after" = with all of them, so BOXES has a share in it.

| | middling before | after | good before | after |
|---|---|---|---|---|
| seconds between two things (all kinds) | 3.3 | 2.3 | 3.5 | 2.3 |
| longest hole, seconds | 9.6 | 6.9 | 10.1 | 6.8 |
| share of the race in holes over 8 s | 15 % | 2 % | 18 % | 3 % |
| different kinds of things in a race | 5.8 | 9.8 | 5.7 | 9.8 |
| changes of the own place | 12.6 | 12.3 | 9.8 | 11.6 |
| races with 12 changes or more | 41 % | 58 % | 25 % | 50 % |
| time alone (nobody within 40 m) | 34 % | 29 % | 51 % | 36 % |
| near fights | 4.8 | 5.2 | 3.3 | 4.7 |
| still open 20 s before the end | 67 % | 88 % | 58 % | 92 % |
| mean place | 2.4 | 2.4 | 1.4 | 1.8 |

A surprise before: something came every 3.3 s already, but always the same six things. The fault was sameness, being alone and races decided early, not empty seconds.
Robots that do nothing, tap boost twice, only hold the gas or tap at random: 8th of 8, all four, on all 12 circuits (one race each).

Events, share won (robots; chase 9 races each, takedown on grand 2, the others 1 or 2: few):

| | random | middling | good |
|---|---|---|---|
| chase | 0 | 33 % | 100 % |
| takedown | 0 | 100 % | 50 % |
| last one out, relay, delivery, against the clock | 0 | 3 of 4 | 3 of 4 |

"Nothing" won 0 of 6 events in the round before the last changes to chase and takedown.
Drawing on the phone size, same 20 moments of a race on akro with and without the things: 221.9 against 213.4 calls (+4 %), triangles +0.5 %; rules .05 ms and moving .01 ms a picture on this computer. The name plate, the roof piece and the text boxes are not in the +4 %.
The loop by real clicks (fun-chain.cjs): first screen, events, card, yellow button, way out, plain race, restart: ok, no error, what the card promises is what starts.

## What it does
- On the road, always in the same places: studs along the wall (fill the tank, the wall is close), a brick wall on the short way (with boost it breaks and pays, without it costs 20 %), a ramp, a split (strip left or studs right). Rivals see and use the same things.
- One thing of its own on each circuit: grand barge in the tunnel, hafen high tide, fraport jet blast, sky opening bridge, nord goods train, sachs market street, akro falling column, synt sliding gate, kifi storm drain stream, pana stadium jump through a ring, fra_ufer windmills, ath_akti beach balls.
- Last kilometre: everybody, first or last, gets a full tank.
- A named rival with a grudge, remembered from race to race; the plate over the next car says who it is and how he drives.
- Six events: chase, takedown, last one out, relay of three cars, delivery, against the clock. Drawn from a bag, never two alike in a row, aim on the grid in one line. Way in: SHORT RACES on the first screen and the yellow button on every card.
- Eight roof pieces, seen on the card and on the car at once, each with one effect. Won = kept, lost = lent for one race.
- Hooks elsewhere: one line in 32-rivals.js (`RV.way`), one in robots.cjs.
- Looked up: track design guides say a short way must carry a risk and the main road must stay readable; that is the rule for walls, studs and splits.

## PICTURES
`proof/game/fun/`, 8, same-shots: 8 different
- 1-grid.jpg | grid of an event | the "3" covers the START board; the empty box slot looks like a dead button
- 2-goods-train.jpg | first in the race, train ahead | taken before the new warning text; the wagon is small and half hidden by the car
- 3-column.jpg | crowded, column has fallen | the column lies left behind smoke, its broken end cannot be seen
- 4-stadium-jump.jpg | in the air | a rival's car fills the top edge and covers name and speed; own car out of the picture
- 5-wall-smash.jpg | a wall breaks | the bricks fly behind the own car, the reward is hardly seen; old warning text
- 6-chase.jpg | chase, 31 m behind him | three boxes of text one above the other; his bubble lies on the yellow flags
- 7-card.jpg | event lost | the prize picture is small in its field
- 8-laptop-tide.jpg | laptop, high tide | the water is hard to find, speech bubble too pale

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy, ponytail, i-have-adhd, fun-game-design read |
| 2 | yes | owner's words "boring, repetitive, no variety": table above, kinds 5.8 to 9.8 |
| 3 | yes | aim on the grid, order in the warning; four lazy robots 8th of 8 |
| 4 | yes | fun-before.jsonl first, the same log after |
| 5 | yes | no pull for whoever is behind; field strength only between races |
| 6 | yes | each run under a minute, phone 402x874 with touch |
| 7 | yes | chase: numbers failed twice, then another rule (two touches) |
| 8 | yes | faults first, "not passed" |
| 9 | no | the taxi method was not followed: play before looks in this job |
| 10 | no | no picture of the example beside ours; looks are not this part |
| 11 | no | twelve passes not done for the new things |
| 12 | no | the things are real bricks in metres with studs, but no wear, dirt or seams |
| 13 | yes | references looked at only; nothing copied, no names |
| 14 | does not apply | driving belongs to RACE; no strips made |
| 15 | yes | every thing changes tank, speed or place; counted in FILM.fun.n |
