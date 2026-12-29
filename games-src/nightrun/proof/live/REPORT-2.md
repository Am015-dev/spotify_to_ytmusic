# Nightrun live, PART NR-LIVE-2: NOT PASSED. Do NOT switch: `?sky=avenue` still wins the blind pair, 3 of 5 (wanted: `?sky=live` better)
Source files only; nothing built into games/. The old street stays the default. Wrecks changed in BOTH streets.

1. **Faults that stay.** Three fresh judges, five moments of the same flight each: the new street won 0, then 2, then 2 of 5. Marks for the side they preferred: 3, 4, 4 (7 is needed). It loses at the start (black bridge), at the ring gate and in the harbour, each time with all three judges.
2. **Foes: not "at least as easy to see".** By number they stand off more (table), but judges 2 and 3 found them easier in the old street in 4 of 4 pairs, because bright signs and girders stand around them. The number does not measure that.
3. **Wrecks: open.** They are solid pieces now, but no judge recognised a wing or a hull: fire and size hide them.
4. **`qa/live-test.js` is not reliable.** "Same flight in both streets" failed in 3 of 4 runs on the state BEFORE this work; it passed in the last run on the final code. Cause not found.
5. No real phone and no graphics card measured. The judges had no reference picture beside the pairs.

| judge | what was shown | new street better | foes easier in the new street |
|---|---|---|---|
| 1 | red only for the enemy, dark far air, brick | 0 of 5 | 0 of 4, one equal |
| 2 | + dense traffic, lamps on the road, blur | 2 of 5 | 0 of 4 |
| 3 (sides swapped) | + lit cars, light under bridges, calmer far signs | 2 of 5 | 0 of 4 |

## Numbers
| what | before | now | old street |
|---|---|---|---|
| foes stand off the street (step in Lab, 13 foes, five moments, `qa/live-pair.js`) | 17 to 28 (10 foes, another flight) | 41.1 | 35.9 |
| relief of the red brick front, near | .114 | .146 | - |
| cars driving in the flight | 14 | 48 | - |
| calls, triangles (limit 150, 300,000) | 107, 173,000 | 107, 237,000 | - |

## For others
`qa/live-pair.js <out> "2,w2+.55,16"` takes the same second in both streets (w2 = second wreck) and gives the numbers of the foes. Compare only runs with the same list: drawing changes the flight a little.

## PICTURES
- round-2-pairs.jpg | old street above, new below: start, wreck, ring gate, big enemy, harbour | black bridge left; ring brighter than the foes in the middle; harbour bare at the right
- round-2-wrecks.jpg | two wrecks, .45 to .75 s after the kill | hidden by fire in the first two; noisy surface in the last
- round-2-walls.jpg | six near looks at the fronts | crates and shelves are plain blocks, awnings stiff

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy, ponytail, i-have-adhd read; fun-game-design not loaded, no rule of play changed |
| 2 | yes | order of the brief: 3, 2, 7 and 11, 8 and 9, 10, 13; OPEN.md |
| 3 | no | the foes are not clearer to a judge; the other laws unchanged |
| 4 | no | measured before and after, but no switch that makes each fault come and go |
| 5 | yes | no foe was changed to make it easier to see |
| 6 | yes | live-test.js and live-pair.js, about a minute, 402x874, touch, iPhone name |
| 7 | yes | colour alone lost 0 of 5, then another way: traffic and light |
| 8 | yes | not passed, faults first |
| 9 | no | 18-code-only.md and the example not opened |
| 10 | no | reference picture not set beside ours |
| 11 | no | the twelve passes were not switched; table below |
| 12 | no | crates, shelves, gantry still plain |
| 13 | does not apply | no picture of a game used |
| 14 | no | wrecks turn slower as heavy pieces; strip looked at by me, no judge of movement |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes
Not switched in this round; taken over from REPORT-walls.md.
| pass | answer | proof |
|---|---|---|
| 1 | seen | REPORT-walls.md |
| 2 | seen | REPORT-walls.md |
| 3 | not seen | REPORT-walls.md |
| 4 | seen | REPORT-walls.md |
| 5 | seen | REPORT-walls.md |
| 6 | not seen | REPORT-walls.md |
| 7 | not seen | not built |
| 8 | seen | REPORT-walls.md |
| 9 | not seen | REPORT-walls.md |
| 10 | seen | REPORT-walls.md |
| 11 | seen | REPORT-walls.md |
| 12 | seen | REPORT-walls.md |
