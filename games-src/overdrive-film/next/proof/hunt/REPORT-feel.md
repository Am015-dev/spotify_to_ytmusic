# FEEL: `next/47-feel.js`, switch `?touch=0` (29 Dec). Source only, nothing published

## Faults first
1. **NOT PASSED. "Would you start another race?": 5 and 5 in the first round, 6 and 5 in the second, wanted 7.** Four fresh judges, pictures and logs only. Two rounds, then the time was over. What was changed after the second round (start, nose in the jump, rivals' pace) nobody has judged.
2. In the second round no part got 7: weight and grip 5 and 5, first ten seconds 6 and 6, rivals 5 and 5, open end 5 and 4.
3. **The opening crash is not found by a stranger:** in a slide my own smoke and the hint "LET GO OF BRAKE" cover it (picture 4). The somersault is seen on synt, on pana it is not.
4. Nobody attacks reliably at the end. The good robot still wins 62 % of its races, and drives alone 36 % of the time.
5. Wall hits: middling robot 4.4 a race, good 2.4. Both judges: "I win although I drive badly".
6. A push shows sparks and bricks, but the pushed car soon leaves the tall picture. Judges read turn-in (-1.4 %) and push (-1.8 %) as nearly the same.
7. The two open courses (fra_ufer, ath_akti) have no kerb and no grass: the road is 96 m wide.
8. Sound: only counted, by name and loudness. Nobody has listened. Not tested: a real phone, a person, 17 pictures a second with this file, built tracks, two players. Cost on a phone not measured.
9. Another worker changed the rivals' steering and pace in the same hour, three merges in `32-rivals.js`. His pace table is kept, `RV.top` is 1.08 instead of his 1.18, because the wall repair below made the rivals faster. Who tunes next must start from there.

## Found and repaired
| fault | cause | repaired | number before, after |
|---|---|---|---|
| rivals far too slow on some circuits | `32-rivals.js`: touching the outer wall set their hands straight at every step, so they stuck to it as long as the road bent away | only the first touch does that | pana: 20 % of the time on the wall, now 7 %; best rival 124.9 s, now 110.9 s |
| "PERFECT START" for nothing on every phone | the game gave it to whoever had touched the screen | BOOST must be tapped within .3 s of GO, too early = wheels spin | speed after 1 s: not touched 34, too early 24, on GO 89 km/h |
| a good start drove into the car in front | I stood behind the left or right row | I stand in the gap between the rows | first version 43, then 146 km/h; weakened to 89, 8th to 3rd in 2.6 s |
| kerb and grass did nothing | there was no such ground | plates in the bends, grass along the road | speed 0 %, now -6.2 % and -18.9 %; picture and sound of their own |
| rivals drove on the new grass | they did not know it | the road ends for them where it begins | pana 17 %, now 6 % of the time |
| my car left the picture in a jump | the eye stayed low | the eye rises with it, the nose follows the jump | eye moved .7 m, now 3.2 m |
| whoever is beside me was cut off | tall picture | the eye goes between both cars and back | seen in picture 2 |

## Each moment alone (feel-moments.cjs, 200 km/h, against a straight run)
| moment | speed before | now | sound before | now |
|---|---|---|---|---|
| turn in | -1.4 % | -1.4 % | none | chirp, tyres .29 |
| slide | -12.4 % | -13.3 % | roll | roll, tyres .65 |
| catch | +8.9 % | +8.9 % | boost | the same, tyres .57 |
| straight landing | +8 % | +8 % | land | land |
| crooked landing | -2 % | -6 % | land | land, tyres .55 |
| bump | -0.6 % (cars may not have touched) | -1.8 %, he goes 2.9 m aside | not measured | thump |
| kerb | (none) | -6.2 % | none | drumming .75 |
| grass | 0 % | -18.9 % | none | blow, rushing .73 |

## Races by robot, final code
- First ten seconds (24 races, 12 circuits): something happens in 24 of 24: all cars over a ramp at 6 to 8 s, or a rival goes over at 3.6 to 7.2 s. A rival within 25 m for 9.6 of the 10 s, 4.5 changes of place.
- A race: 4.1 pushes by me, 1.5 by them, .9 rivals pushed onto the grass, .5 rivals seen running wide onto the grass within 90 m.
- Places, 24 races each: good wins 62 %, middling 2nd to 5th in 62 % (goal: nearly always), worse than 5th on hafen, fraport, sachs, synt, pana. Poor (3 races) 8, 4, 4.
- Nothing, two boosts, gas only, random taps: 8th in 12 of 12 (3 circuits).
- Still open 20 s before the end: middling 83 % before, 92 % now; good 75 % now.
- fun-chain.cjs (4 events, card, restart) ok; hud-check.cjs phone race green, at most 3 things.

## Tools
`feel-moments.cjs` (each moment alone), `feel-open.cjs` (start, first ten seconds, pushes, mistakes), `feel-strip.cjs` has the new moments open, start, kerb, grass, push. Edits elsewhere: `32-rivals.js` (wall, `RV.edge`, `RV.border`, `RV.top`), `39-race-drive.js` (no close pass before 4 s).

## PICTURES
- feel/1-start.jpg | countdown to 2.6 s after GO, final code | two slabs of the start gate cover the "2"; two orders one after the other
- feel/2-push.jpg | push at 250 km/h, before the last changes | the pushed car goes into smoke at the right edge
- feel/3-grass.jpg | off the road after a slide, before the last changes | 208 to 98 km/h in one picture, then a crawl along the wall; "Past Lindqvist" stays up
- feel/4-crash.jpg | opening crash during a slide on pana, before the last changes | the crash cannot be found
- feel/5-jump.jpg | opening jump, final code | hardly any shadow under the car until just before landing

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read first |
| 2 | no | "not fun compared to similar games" was worked on, but the owner's own moment was not shot again |
| 3 | no | lazy robots 8th in 12 of 12; "always clear what next" not measured |
| 4 | yes | tables above; wall: same four circuits before and after |
| 5 | yes | the wall rule was repaired, not only the pace raised; nobody is sped up for being behind |
| 6 | no | most runs under a minute, the full ones 62 to 70 s; some repeated after merges |
| 7 | yes | the crash: slide across the road was not seen, so another way, the somersault |
| 8 | yes | line 1 |
| 9 | no | 18-code-only.md and the examples were not opened in this job |
| 10 | no | no reference picture beside ours |
| 11 | does not apply | no look job |
| 12 | no | grass and plates have wear and dirt, the ramp is clean bricks |
| 13 | does not apply | no reference pictures used |
| 14 | yes | strips of 5 to 8 pictures, never one still |
| 15 | no | start, push, kerb, grass each change a measured number; sound was not listened to |
