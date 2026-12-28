# Redline Rally, ?look=film: near camera, one hard light, real machines (28 Dec, 3 rounds). Weakest first
**Not passed: no judge gave 7 in every mark.** Driving is a visible jump (all three judges say so). Choosing is, in the words of judges 2 and 3, still only polish. Off by default, nothing published, nothing written to `games/`.
Sheets, old left, new right, choosing and driving, 2048x1146 and 402x670: `round-1.jpg`, `round-2.jpg`, `round-3.jpg`. The old picture is always the state before this job.
See it: `python3 build.py` (writes to `games/redline-rally/models/`, put that back afterwards), then `redline-rally.html?look=film`, or Settings > Look: Night.

## Against the example (cab-9-chase, MIT, 2026 Ez Jones; read as text, not run)
| | Example | Ours before | Ours now |
|---|---|---|---|
| lens to the hero | at his height, close | high, looks down | driving: close behind and beside, just above the car; choosing: lower, road runs into the depth |
| hero, share of the width | a third to a half | about a twelfth | driving a quarter to a third, choosing about a sixth (laptop) |
| outline | dark, one bright edge | evenly lit | bright side and dark side, hard shadow on the road |
| light | one light, hot lamps, black blacks | many soft lamps, wet everywhere | one hard light ahead and to the side, lamps with a hot core, dry road |

## Marks (a new judge each round, stills only, none could play). JUDGE.md caps every mark at 5 while more than two passes are weak
| | know what to do | me / enemy / thing | world makes sense | play on (guess) | light, material, depth |
|---|---|---|---|---|---|
| before, as judge 3 saw it | 5 (7) | 5 (6) | 4 (4) | 5 (5) | 5, 5, 4 |
| round 1 | 5 (6) | 5 (5) | 4 | 5 (6) | 5 (5) |
| round 2 | 5 (7) | 5 (7) | 5 (5) | 5 (6) | 5 (6) |
| round 3 | 5 (7) | 5 (7) | 5 (5) | 5 (6) | 5 (6) |

In brackets: without the cap. Round 3 won nothing over round 2 in the marks.

## What is still behind
1. **The world round the car is still the toy world:** block people, flat sails, plain walls, kerbs and hills. This holds the marks down now, not the cars. Next step: page 18, sections 1 and 2, for boats, houses and people near the road.
2. **Sea:** dark and nearly empty; round 1 dead black, round 2 looked like sand, round 3 hardly any lamp light on it.
3. **Choosing:** panels and faces lie over cars; the preview car merges with a rival on the same spot. "2 spaces to the corner" beside "Speed 11" was misread by all three judges; the words are shared with the day look, so they stayed.
4. Passes, judge 3: SEEN film curve, rough and shiny, glow. WEAK noise, bumps, dark corners, soft shadow, thin things, mirror (dry), rim light, fog. MISSING water light. No sheet with one picture per pass was made.
5. A rival between the lens and my car leaves the picture; only its face and its point on the small map stay.
6. Weight (late lean, overshoot, settle) and the camera's swing were built and run, but only stills were looked at. Nobody has judged the movement.

## Checked once, at the end
- **Day look:** the 3D picture is the same bit for bit, old and new (one place, phone and laptop).
- **Rules:** golden (60 races), logic, turn, content, shop, rivals: green in full. Rules (120 games) green; exp, full and extras: one quarter each, green. A whole seeded race in flat, 3D and film: 28 states of 28 equal. No rule file was touched.
- **My car always in the picture while choosing:** every space of six circuits, four window sizes: 0 outside. The tap test had found three on the lagoon circuit, phone (spaces 30 to 32), caused by the lower camera; repaired after round 3, so no judge saw that state.
- **Clicks:** `table-test` with real taps green on the flat table. In the film look green too, all four parts, phone 402 and laptop 1366 (the night report could not finish this one). On the way it found that the touch area of a near car had grown to 340 px on the phone; it is now as wide as the car one sees.
- **The test page `games/test/redline-near/` (a0d060a9, 21:23) still shows round 2:** it has the lagoon fault and the large touch areas. Build it again from here before the owner tries it. Not done here: this job may not write to `games/`.
- **Switch and safety:** `night-check` green (its words changed: the button says "Night", as it no longer always rains).
- **Reading**, phone, six circuits, lightness distance to the road, day -> film (weakest fifth): spaces 44 -> 55 (29 -> 32), corner line 30 -> 51 (15 -> 30), my stop 49 -> 64 (44 -> 45), my way 42 -> 66 (**39 -> 20, worse in the weakest places**). Laptop not measured.

## Cost, counted at the same moments of the same race (software drawing: no speed is claimed)
| | draw calls | triangles | passes |
|---|---|---|---|
| phone: cards / start / overtaking, before | 156 / 136 / 131 | 295,000 / 257,000 / 286,000 | 12 |
| phone, now | 70 / 42 / 80 | 138,000 / 66,000 / 195,000 | 11 |
| laptop: cards / start / corner, before | 153 / 138 / 130 | 289,000 / 264,000 / 203,000 | 12 |
| laptop, now | 74 / 51 / 61 | 150,000 / 92,000 / 105,000 | 11 |
| in the rain, now (laptop, driving) | 97 (before 145) | 221,000 (before 263,000) | 12 |

The dry road needs no mirror: that is most of the saving.

## Why guard.py stopped the publication at 19:52
- **Not Redline.** Redline's own commit (7f77f281, 19:51) passes guard. The merge right after it (7844e2aa) brought in Nebula's new `games-src/xw/film-deep.js` (4ec7b544, 19:47) and fails: "(c) nebula-aces: new override layer xw/film-deep.js re-defines V". `build-all.py --deploy` stops on a finding about ANY game; without `--deploy` it goes on.
- **It is a false alarm.** `V` is private inside a wrapper function, but the line starts at column 0, and `modmap.py` takes every `const` at column 0 for a global one.
- **Repair:** one blank before `const V=` in line 5 of `xw/film-deep.js`. Tried in a copy of the failing state 7844e2aa: guard then says ok. Not needed any more: a0d060a9 (21:23) renamed `V` to `v3d` in that file, the branch passes guard, publishing is open again. The trap stays for every new file: indent what is inside a wrapper.

## Five lines
1. Driving: a jump. Lens close behind and beside my car, sparks where wheels touch, hard shadow, the car has bumpers, plate, joints, chips and dirt.
2. Choosing: nearer and lower and better to read, but judged polish; the toy world around it is what one sees.
3. Not passed: 5 to 7 without the cap, 5 with it. The distance to the example is still large, mostly people, boats, walls, water.
4. Cheaper than before: about half the draw calls and triangles when dry; rules and day look unchanged.
5. The guard stop was a false alarm in a Nebula file, not Redline; the branch passes guard again since 21:23.
