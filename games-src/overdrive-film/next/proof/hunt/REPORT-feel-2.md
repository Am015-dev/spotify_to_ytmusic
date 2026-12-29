# FEEL 2: `next/47-feel.js`, switch `?touch=0` (29 Dec). Source only, nothing published

## Faults first
1. **NOT PASSED. "Would you start another race?": 5 and 4 in the first round, 5 and 5 in the second, wanted 7.** Four fresh judges, pictures and gaps only. Nobody has driven it, nobody has listened. The camera repair after round two (own car stays in the picture) was judged by nobody.
2. **The attack at the end comes from outside the picture.** A rival is truly in the frame in 0 to 100 % of the last 5 s, depending on the race: the road is 30 m wide, the tall picture shows about half of it. One sees an arrow and a line of text.
3. The second half of a race is still thin on pana and synt: rival inside the picture 34 % (synt) to 81 % (hafen) of a race.
4. A wall hit reads as a scrape, not as a blow, although it costs speed, a quarter of the tank and often a place.
5. The good robot wins 42 % (it was 61 %; the drivers' goal is about 60 %). Middling comes 5.2 on average, worse than the goal 2nd to 5th on pana (68) and synt (74).
6. The attacker's turbo in the last seconds is given by the rule, not picked up on the road. The tank for "who is close behind my wall hit" as well.
7. Places scatter: 12 races for each robot and version; differences under about 1 place mean nothing. Six circuits only, the other six not measured.
8. The job took longer than the 75 minutes allowed.

## The three that came first
| wanted | cause | rule now | before | after |
|---|---|---|---|---|
| 2 a rival near all the time | the field was slower than a good driver and fell back | two quick rivals (the one with the grudge, the best of the rest); strength fixed at the start, whoever is ahead of me lifts until he is in sight | good robot alone 44 % of a race, longest stretch 26 s | 14 %, 7 s |
| 2 attack in the last 5 s | nobody near, tanks already empty | everybody saves his boost, whoever is behind me also a turbo | good 6 %, middling 67 % of races | 50 %, 75 % |
| 3 driving badly costs places | nobody was there to use it | a wall costs 25 of 100 in the tank, for 6 s nobody lifts and whoever is close behind boosts | good robot thrown into five walls: 1st 28 %, mean 2.7 | 1st 0 %, mean 4.3 |
| 1 the opening crash is found | 22 to 85 m away, in my smoke, under a hint | not in a slide, 15 to 32 m ahead and in line with me, eye turns and comes nearer, half a second slow, no text over it | picture 4 of the first report | all four judges name it unasked |

Before = 18 races for each robot, after = 12. Nothing, two boosts, gas only, random taps: 8th in 12 of 12.

## Also
- Own fault, found by both last judges: my shift of the eye pushed my own car out of the picture in the opening (26 to 48 % of its pictures on nord and hafen). Now 0 % on five circuits, `feel-frame.cjs`.
- The ramp of the opening had vanished: new studs of 43 stood in its place. Studs give way; six of six openings have their moment again.
- Wall: thrown back to the road, no second fine by the grass; 144 to 155 km/h in the 1.4 s after it instead of a crawl at 65.
- Red arrow at the lower edge: somebody closer than 32 m behind, on his side, bigger the nearer.
- Tried and taken out: rivals who pass door to door. In the frame 63 % with it, 63 % without.

## Checks
hud-check phone race green (most 3 things); fun-chain ok; feel-frame green on hafen, sky, nord, synt, grand. **feel-touch has one BAD line:** "no finger" wants 25 m/s after 5.3 s and gets 22.6. Followed step by step: steering stays 0, the untouched car reaches the wall of the bend at that moment. The check, not the car, but it stands red.

## Tools
`feel-end.cjs` (alone, seen, attack, places, robot `good5` with five walls), `feel-frame.cjs` (own car and rivals in the real camera), `feel-strip.cjs` moments `end`, `wall`.

## PICTURES
- feel2/1-open-before.jpg | opening crash, hafen, as judged | my own car leaves the picture at the right edge
- feel2/2-open-after.jpg | the same place after the repair | the crash starts small behind brick towers; the name board covers part of it
- feel2/3-wall.jpg | wall hit, pana | "side by side" and nobody beside me; white wedges of smoke look like paper (not from this file)
- feel2/4-finish-nord.jpg | last 5 s, 2nd to 1st | the passed car is out of the picture at the right edge from the third picture on
- feel2/5-finish-synt.jpg | last 5 s, chased | three seconds of empty road, the chaser is only an arrow

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | the four skill files read first (the first 5000 letters of the long ones) |
| 2 | no | "not fun compared to similar games" worked on, the owner's own moment not shot again |
| 3 | yes | lazy robots 8th in 12 of 12; the eye: feel-frame.cjs |
| 4 | yes | table above; door to door switched on and off, no difference, taken out |
| 5 | no | strength is fixed and only lifted, but turbo and tank in fault 6 are given |
| 6 | yes | feel-end 48 to 58 s, feel-frame 35 to 53 s; the first run took 71 s |
| 7 | no | "attack not in the picture" named in both rounds; arrow, further eye and door to door did not settle it |
| 8 | yes | line 1 |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no new surface |
| 13 | does not apply | no reference pictures used |
| 14 | yes | strips of 8 pictures |
| 15 | no | wall and arrow answer in the picture and change numbers; sound was not listened to |
