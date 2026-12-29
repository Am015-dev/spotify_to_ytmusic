# FLIGHT, FOES AND EVENTS (PART NR-FOES-3): NOT PASSED (29 Dec, 04:28 to 05:10)
1. **Third fresh judge, phone stills: see what comes 6, whom to hit first 6, room 6, moments differ in what I do 5, foes read as aircraft 5, signs understood 7, want to play on 6.** Goal 7. Largest fault, named by all three: the plain waves, the low run and the runaway are the same act: line up with an orange foe. Tunnel, dark and boss count as different.
2. **play-judge is red in every run**, 3 to 5 of 12 numbers: width of the foes, metres, "seen before its danger" (6 to 21 % under 1.5 s), now and then overlap (6 %). As before.
3. **Easier than before for the robot** in stages 7, 9 and 10 (table). The laser walls of counter.js no longer come in the tunnel or in the dark; they were 59 of 76 hits in a trace of stages 6 and 7.
4. **After the third judge changed, not judged again:** everybody else leaves before the runaway and before the tunnel (he had seen a big one fire beside the marked one).
5. **Not checked:** a real phone, a graphics card, frame rate, a hand, sound, movement (stills only), nine of ten bosses, stages 11 and up, endless.

## What changed (only with `?shot=1`; `&events=0` = without events, `&ev=low|run|dark|hall` = one of them only)
| list | state | what |
|---|---|---|
| 3 the minute looks the same | open, better (4 -> 5) | new file `parts/enemies/events.js`, one event about every 10 s. LOW: the field sinks and goes flat, foes fly among the cars as a snake. RUN: one gold framed foe alone, caught = repair or weapon part. DARK: lamps fail, only the foe that loads its gun is lit and framed, triple damage. HALL: tunnel, three red beams with one green door each, unhurt = a gift. The carrier stays the fifth. After tunnel or carrier the pause is longer (17 to 31 s from start to start) |
| 1 thin dark slivers | open, better | solid engine drums with a hot mouth on the wings, red wing tips, a gun that burns white before it fires, flatter flight, wrecks gone after .34 s, tail lights of the cars much weaker |
| 2 first target | open | frame red when its foe fires, gold = runaway |
| shots at least 1.2 s | ticked | 1.5 s at the moment of firing, in 4 runs of 90 s none under it; play-judge, which also counts my flying towards them: least 1.23 to 1.47 in the last two runs (before: .33) |
| nobody behind me | ticked | the boss's ram passed through me and came back from behind: it now turns at my nose. A small rammer that misses is still past me for .1 s, then gone |
| 5 boss | ticked for one boss | comes down over the roofs, weak place lit and framed, laptop: below the bar |
| 6 signs | ticked (7) | arrow, cross, bolt, shield, shell, hourglass in one ring with a word under it; the owner's picture stays in the middle of shield, shell, hourglass, and is not shown for weapon, hull, EMP. "CHAIN BROKEN" -> "POINTS HALVED", "FAN GUN 1" -> "FAN GUN LV 1" |
| stage 6 too long | ticked | its goal was set again after forms.js: now in WV.goal |

## Robot (story-sim; 8 runs after, 16 before; "before" = same build with events=0)
| stage | cleared before / after | hits before / after | seconds before / after |
|---|---|---|---|
| 1, 2, 3, 4 (after only) | - / 100 % each | - / 2.6, .8, .6, .4 | - / 130, 85, 85, 71 |
| 6 | 100 / 100 % | 6.9 / 4.4 | 97 / 131 (101 and 114 in two earlier runs) |
| 7 | 75 / 100 % | 8.8 / 4.6 | 105 / 110 |
| 9 | 25 / 100 % (38 % in another 8 runs) | 8.8 / 4.1 | 133 / 123 |
| 10 | 50 / 100 % (88 % in another 8 runs) | 6.8 / 4.0 | 93 / 93 |
| 5, 8 (boss, earlier build, 10 runs) | 0, 20 / 10, 20 % | 10.3, 8.1 / 7.3, 6.7 | 111, 99 / 147, 100 |

Tests: events-test and forms-test all ok on the last build. avenue-test: 1 failed ("no graphics card here: steps down"), the same one fails in the build from before my work. counter-test, run once on the published page: 4 checks failed; that page holds none of my work, not looked into. `?sky=live`: whole minute played, no error.

## PICTURES
foes3-phone-1.jpg | first group, low run, runaway, dark | 1 to 3 are the same act; in 3 the frame is on the marked one while another fires (repaired after the judge); in 2 two foes touch
foes3-phone-2.jpg | carrier, tunnel, boss | carrier and wreck pieces run into each other; far gates overlap; the boss is a grey heap
foes3-live-laptop.jpg | `?sky=live`: low, runaway, dark, big foe, tunnel mouth; laptop: big foe | in the dark the signs of the live street stay lit; laptop: the frame sits on one wing of a big foe under the text line, my hull is cut by the lower edge

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read in part before the code |
| 2 owner's words first | yes | nobody from behind: events-test, four runs |
| 3 four laws | no | clear what next: 6 of 10; a careless hand is hit by the beams (events-test) |
| 4 measure, change, measure | yes | play-judge before and after; hits traced to counter.js by number |
| 5 no tricks | yes | a shot's speed is set when it is fired, its line never bent; the field moves, the rules stay |
| 6 tests by code | no | events-test under a minute, phone 402x874 touch; play-judge up to 113 s when several run at once |
| 7 rule against loops | yes | same marks twice: flat field, duel, one lit foe instead of other numbers |
| 8 faults first | yes | points 1 to 5 |
| 9 the example's way | no | tunnel and lights built in the street's own shader, the example not opened again |
| 10 camera, size, outline, light | yes | low run: camera first; then lights |
| 11 twelve passes | does not apply | no look job |
| 12 no flat, no bare lamp | no | engine lamps have a drum; tunnel walls have joints and ribs but no dirt; signs are plain light |
| 13 references | does not apply | none used |
| 14 weight | no | only stills judged |
| 15 pick-ups answer | yes | word under the sign, line when taken (armline.js); judge 7 |
