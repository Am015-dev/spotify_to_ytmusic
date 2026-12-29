# FLIGHT-FOES 3, second job: NOT PASSED (29 Dec). Three judges, three times NO
1. **The judge does not say YES.** Round 3, own words: "NO. The dive in strip 3 (frames 1-5) and the black delta's break upwards in strip 4 look piloted. Most of the others hang in the air."
   Worst first, his words shortened: the burning twin-engine foe "hangs like a fixed turret ... does not weave, bank, close in or break off"; the gunship of the transport act "stays in nearly the same spot at nearly the same size"; the white fighter of the entry "is clearly rolled to one side for over a second but gains almost no sideways distance"; the attacker "runs out of speed at its closest point"; the rockets at the transport are "the least readable fire"; the white glow of an attacker without a shot after it.
2. **foes-path.cjs is RED, 4 lines of 90** (stages 1, 3, 5, 8, 12, two seeds, last build): "two that lean as one" on stage 1 with both seeds (they lean about .3 s apart, but to the same side), two hulls over each other for .7 s (stage 8, limit .5) and .6 s (stage 12). Noses 98.2 to 100 %, banks 98.6 to 100 %, roll at most 109 degrees a second, walls 0 %: green in all ten runs, bosses and lifters counted. So the numbers of nose and bank do NOT measure what the judges still see.
3. **play-judge, stage 1 and 3, 40 s, one seed:** two hulls over each other in 8 % and 15 % of the time (limit 5; the build I started from was not red here on stage 1); first sight to place 2.9 and 3.0 s (limit 3). "Enemies way too close" on stage 1 is unchanged and red: nearest 32 m, 15 % of the time outside 45 to 90 m (before 19 %).
4. **events-test.js: 7 FAIL, before 6**, all "least time of a shot" (worst .41 s, before .42).
5. **Random taps win 15 of 120, the build I started from 13 of 120** (8 flights a stage, the same as 7.5 and 6.5 of 60). The brief's limit was 7 of 60: equal within the dice, not better.
6. **Two things in the pictures lie outside my files:** the pale line and the two red bars across the street are the beam of h.js for one who stands still; it has no owner one can see. My ship's hand in the strips aims badly on purpose, else no foe lives long enough to hold or attack.
7. Nobody but robots has played it. Not run: laptop size, stages other than 1, 3, 5, 8, 12 for the path.

## Found on the way
- **The new view could crash to the classic one.** A foe that flew home after an attack had no goal for one picture; if that picture was drawn, the page threw the new view out ("a drawing error"). Seen on stage 3 at 16.9 s. The fault was in the code before this job. Repaired, pushed; foes-path is now red when the view is lost.
- **foes-path.cjs ignored its folder** and measured games/ unless GAME_DIR was set. Repaired.
- A foe jumped 7.6 m sideways when its place changed on the way; a hit of mine knocked hulls sideways up to .4 m; the wall stopped a hull dead; bosses were 37 m wide in a street of 34 (now 27).

## The list of the brief
| point | state |
|---|---|
| 1 gunship: a real way in, no lift | way in from far off along a curve; in its place it still "hangs" (judge 3) |
| 2 break-off | done: .5 s of lean, then a pull-up over the roofs; judge 2: "the most convincing flying in the four strips", judge 3: "looks piloted" |
| 3 without a wing | done: it slips to that side, sinks, falls after 1.6 s (large 2.2 s) |
| 4 two lean apart | in time yes, about .3 s; to the same side on stage 1 |
| 5 our transport | swings across with a bank; judge 2 still "like a lift", judge 3 names only the rockets |
| 6 lifters and bosses | done, counted in the check |
| 7 which way they fly | they start 45 m further off and come faster, out of the haze; no judge asked which way a foe flies |
| 8 bullets | 0 shots from a foe one can not see, always a gap for my hull (path check, 10 runs); shots of one who leaves or is gone are taken back. Rockets of the transport act hard to read |

## Rules that changed (fairness)
- A wing comes off at 22 % of the hull (turret 36, large 34), before at 74 %; a fin goes first. Without a wing it aims no more, may end the burst it had loaded, falls, and counts and pays like one shot down.
- Hulls 20 to 27 % tougher, guns load about 20 to 30 % faster, the kills and points a stage asks for 12 to 15 % higher: without that random taps won more.
- After an attack it climbs out and comes in again later from the front; it used to fly home backwards.
- Bosses sway less (their wings were in the houses) and start further off.

## Balance
stages.cjs, normal, 1 to 15: robot 60 of 60 (2.2 hits a stage), parked 0 of 60, random 15 of 120. hunt.cjs 16 PASS, 0 failed. forms-test ok (it does not know the new weave). actor-act-test 69 ok.

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | all four read before the first change |
| 2 owner's words first | yes | the six open points first, same phone size |
| 3 four laws | yes | parked 0 of 60, random 15 of 120 |
| 4 measure, change, measure | yes | foes-path before 48 red lines, after 4; random: causes switched one by one |
| 5 no tricks | yes | ways and rules repaired; changes of the rules listed above |
| 6 tests by code | no | foes-path takes 60 to 66 s, not under a minute |
| 7 rule against loops | yes | turning round in the street given up for the pull-up after judge 1 |
| 8 faults first | yes | points 1 to 7 on top |
| 9 the example's way | does not apply | only movement |
| 10 order camera to surface | does not apply | camera and light untouched |
| 11 twelve passes | does not apply | no look changed |
| 12 no flat, no plain | does not apply | no body changed |
| 13 references | does not apply | none used |
| 14 weight | no | judges 1 to 3 say NO, strips r3-*.jpg |
| 15 buttons and pick-ups answer | does not apply | none changed |

## PICTURES
- r3-entry.jpg | two come in, stage 1 | upper left, 2 to 7: rolled to one side, hardly moves sideways
- r3-holding.jpg | holds and fires, stage 3 | the burning twin-engine foe in the brackets hangs level, 1 to 8
- r3-attack.jpg | attack run, stage 2 | lower left, 6 to 8: it slows at its nearest point
- r3-leaving.jpg | one leaves, transport act, stage 3 | centre, 5 to 6: our transport crosses a falling wreck, rockets start on top of it
