# FLIGHT, ONE WORLD: LOOK NOT PASSED (5 of 10, two fresh judges), shots and barrels repaired (30 Dec)
Sources only, nothing published.

## His sentences
- "photoshop layers, there is no reality of a game": STILL THERE. Both judges 5 of 10, wanted 7. The judge pictures are of the build before the last rule change (a rule only, no drawing).
- "Bullets make no sense they are everywhere": every shot has a living ship one sees, by code (shot-owner green, 102 shots in 6 stages). Judge 2 still names marks in the air without a source (stage 6: warning arrows of the laser lane).

## Faults that stay
1. **The mark did not move from round 1 to round 2 (5 and 5).** Rounds were the limit, so I stopped. What the last judge names: OPEN.md.
2. **Random taps win 17 of 120, limit 13:** stage 6 7 of 8, 11 4, 4 2, 12 2, 3 1, 14 1. The build I started from had 15 in stages 6, 11, 12, 14 alone, mine 14 there.
3. The good robot lost 1 of 60 (stage 13, 3 of 4). All 15 stages are won at least 3 of 4.
4. **A rule changed on purpose:** a strong ship used to be hit by shots of foes already dead (KEEP in guns.js). That is gone. Only the fresh ship was measured, a strong one not.
5. Speed: no phone and no graphics card here. By processor, stage 1, the lighter street: 547 and 571 ms a picture before, 511 and 562 now. The live street was not timed.
6. Not run: laptop size, Easy, Hard, events-test, the chase in shot-owner except stage 1. Nobody but robots has flown it.
7. Judges saw stills, without the two reference pictures JUDGE.md asks for.
8. At 27 s of stage 4 one picture showed no ship of mine. It did not come back once the picture tool stepped the drawing properly, in that second or in 102 shots' worth of frames (`lost` = 0). The exact cause was not found.

## Causes, found by switching
| what one saw | cause |
|---|---|
| white and red outlines | light on every plate edge from all sides, and light of its own on the whole hull |
| the black | a black shell behind each enemy shot. My ship is NOT black over http in either street: that picture came from a file (M65) |
| red beam beside a wreck | a line from each shot to my hull, up to 88 m long |
| pink line that stays | a line from each shot back to where it was fired |
| two white lines across the screen | laser walls still drawn after they had passed my tail, with nothing at their ends |
| flat mines and rings | surfaces without light, and no air of the street on anything but the city |
| grey grain over the road | the smoke picture had no smaller copies for far away |

## By code
| check | before | now |
|---|---|---|
| shots that outlive their ship by more than .12 s (20 s, stages 1, 3, 8) | 21 of 36 | 0 of 102 (6 stages) |
| thin line drawn for a shot | up to 88 m | none over 14 m |
| first picture of a shot to the drawn nose | 3.7 and 6.7 m at worst (stages 1 and 3, 16 s) | .5 m at worst (2.5 m in the chase) |
| looks without room for my hull | 0 | 0 |
| foes-path | - | green |
| robot, parked, random | 58, 0, 12 (report of 29 Dec) | 59 of 60, 0 of 60, 17 of 120 |

## What is new
- One air (ONE in avenue-game.js) for hulls, shots, mines, rings: metres and colours of the street.
- Mines and rings are dark steel lit by the signs; a ring keeps its body up close.
- The bolt leaves the drawn nose and ends with its ship; the next foe that stands right then takes over, with the same .4 s of loading.
- Two green arrows show the gap while one of several shots will hit me.
- Laser walls stand between two masts. The transport's shield is glass, not wire.
- live-pair.js steps the drawing between pictures: before, a pick-up of 10 s ago lit up as if taken now.

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, game-look, i-have-adhd read before the first change |
| 2 owner's words first | yes | same phone size, before and after beside each other |
| 3 four laws | no | random 17 of 120, limit 13; parked 0 of 60 |
| 4 measure, change, measure | yes | table of causes, shot-owner red on the old build |
| 5 no tricks | yes | the lines are gone because the rule behind them is gone |
| 6 tests by code | yes | shot-owner 35 to 48 s; the stage robots were run twice because I cut the result column off the first time |
| 7 rule against loops | yes | stopped after two rounds with the same mark |
| 8 faults first | yes | on top |
| 9 the example's way | no | the example's picture was not laid beside ours |
| 10 order camera to surface | yes | camera and size untouched, only light, air, surface |
| 11 twelve passes | no | not switched one by one; table below is by eye |
| 12 no flat, no plain | no | transport and shield still named flat |
| 13 references | does not apply | none used for shape |
| 14 weight | does not apply | no movement changed |
| 15 buttons and pick-ups answer | does not apply | none changed |

| pass | seen | where |
|---|---|---|
| 1 film curve | seen | unchanged |
| 2 noise | seen | steel of the mines, chase |
| 3 bumps | not seen | mines and rings have none |
| 4 rough and shiny | seen | glint on ring steel, ring-near |
| 5 dark corners | seen | hulls only, unchanged |
| 6 soft shadow | not seen | mines and rings throw none on the road |
| 7 light through thin things | does not apply | nothing thin here |
| 8 mirror | seen | road, unchanged |
| 9 water light | does not apply | no water |
| 10 rim light | seen | upper edges only, by the signs |
| 11 fog | seen | foes and rings far off, first-foe |
| 12 glow | seen | tube of the ring, band of the mine |

## PICTURES
- chase-before-after.jpg | chase, stage 1 | right half: mine and ring sharper than the street, no shadow under them
- shot-before-after.jpg | a volley at me, stage 6 | right half, left side: red arrows of the lane without a visible source
- transport-before-after.jpg | our transport, stage 3 | right half, lower left: pale like a toy, shield cuts my wing
- ring-near.jpg | a ring reaches me | lower half: lies across my ship
- gap.jpg | the way through, stage 9 | middle: green arrows close to my own blue shots
- crowded.jpg | most crowded, stage 12 | middle: the wreck hides the way
- first-foe.jpg | first foe, stage 1 | top: foe small and still a little speckled
