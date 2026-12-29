SWITCH: `?sky=live` won the blind pair against `?sky=avenue` 4, 5 and 4 of 5 with three fresh judges, and 4 of 4 with a fourth judge on seconds nobody had tuned on. As a LOOK it is NOT PASSED: marks 6, 6, 5, 6 (7 is needed).

# Nightrun live, PART NR-LIVE-3
Source files only, nothing built into games/. The default is unchanged; the coordinator switches.

1. **Faults that stay.** Judges on the final code: foes are small flat salmon shapes, wrecks "checkered cardboard", near cars blobs, bridges plain slabs, pavements grainy, large black walls, my ship "pasted on", type of the top bar plain. Marks are the judges' own; they had no reference picture of a real game beside the pairs, so by the scale of JUDGE.md they may be too high.
2. **Before switching:** no real phone was measured. All 68 cars and 119 calls ran only in software drawing. The street loads its own files; loading time on a phone is unknown. Look at it once on a phone with `&fps=1`.
3. **Judges saw stills, never movement.** The blur is about nine times as strong as before (.0012 -> .011, the old street has .018).
4. **Places given up to win:** the open square, the gate with the ring and the tower over the road are gone; the square is a closed market street, the tower stands behind the houses. Two rounds with better light on them still lost (gate 0 of 3, arch 1 of 3). The railway bridge still runs through the place where foes fly: there the fourth judge saw foes easier in the OLD street (1 of 4 moments).
5. A crane's load was moved and the parts drawn in detail were cut shorter after the last light bake; only the light on that load is a little off.

| round | changed | new street better | foes easier in the new street |
|---|---|---|---|
| before (NR-LIVE-2) | - | 0, 2, 2 of 5 | 0 of 4 each |
| 1 | dark wet road, blur, calm rain air from 58 m on, lattice steel in the harbour, thin ring, start moved | 3, 2, 2 of 5 | 0 of 12, 3 equal |
| 2 | no letters over the road, light on open ground and gate, calm end walls, signs .55 | 3, 3, 2 of 5 | 6 of 12, 6 equal |
| 3, final | closed streets, start in the street of signs | 4, 5, 4 of 5 | 12 of 12 |
| 3, unseen seconds 9, 15, 23, 30 | same code | 4 of 4 | 2 of 4, 1 equal, 1 old |

## Numbers
| what | new street | old street | limit |
|---|---|---|---|
| foes stand off (Lab, seconds 5, 12, 19.5, 27) | 23.6 to 47.5, mean 36.2 | 26.4 to 45.1, mean 35.8 | - |
| most calls in 36 s of flight, 40 pictures | 119 | - | 150 |
| most triangles, same flight | 287,000 | - | 300,000 |
| `qa/live-test.js` on the final code | 0 failed | | |

`qa/live-pair.js`: a list with w1, w2 draws all the time and takes minutes; run plain seconds and wrecks as two runs.

## PICTURES
- round-3-pairs.jpg | old street above, new below: start, first foes, beams, hit on me, explosion | new: left wall nearly black at 5 and 12 s; near cars are blobs; ship pink at 5 and 12 s
- round-3-unseen.jpg | 9, 15, 23, 30 s: railway, wreck, big foe, bridge | lit train crosses the foes' height at 9 and 23 s; wreck reads as wing but as cardboard; bridge a slab at 30 s
- round-3-laptop.jpg | laptop, 12 s, numbers on dark ground | bottom plate ends in a visible edge at its top

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy, ponytail, i-have-adhd read; fun-game-design not loaded, no rule of play changed |
| 2 | yes | order by what the judges named as losing the pair; round-3-pairs.jpg, same seconds |
| 3 | yes | foes easier 12 of 12 on the final code; same flight and score in live-test.js |
| 4 | no | same measurement before and after, but not each cause switched alone |
| 5 | yes | no foe touched, the street behind them changed |
| 6 | yes | live-pair.js, live-test.js, each about a minute or less, 402x874, touch, iPhone name |
| 7 | yes | the square lost two rounds, then closed instead of new numbers |
| 8 | yes | look not passed, faults first |
| 9 | no | 18-code-only.md and the example not opened |
| 10 | no | no reference picture beside ours |
| 11 | no | passes not switched one by one |
| 12 | no | bridges, pavements, wreck plates still plain |
| 13 | does not apply | no picture of a real game used |
| 14 | no | judges saw stills only; no strip of movement judged |
| 15 | does not apply | no button or pick-up changed |

No new scan or model; all shapes by code.
