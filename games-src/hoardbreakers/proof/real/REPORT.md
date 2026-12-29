# HOARD, look and cost (29 Dec). NOT PASSED yet: step 1 measured, step 2 cheaper; the look is not touched so far
Picture: `before.jpg` (today's source, phone 402x874 @3 and laptop 1366x768, first turn, seed 5). Counting: `count.js` hooks the drawing calls; it cannot measure a speed, there is no graphics card here.
1. **The laptop draws the whole scene 62 times a second while nobody does anything.** 23 drawings, 21,800 triangles, 2 passes each time. The phone does it 11 times a second.
2. **While a hero walks the shadow is made new for every picture**: 16 of 38 drawings, 20,800 of 42,400 triangles, 3 of 5 passes, and 4.9 of 6.6 million dots on the laptop (1.8 of 3.5 on the phone).
3. The published test page is older than the source: it does not have the change of 28 Dec for laptops.
4. Faults in the picture: floor stones are flat drawings with one line round them; torches are paper flames without a holder; no smoke, no damp, no dust; a dragon cut off at the rim; the glow under the gate is the brightest thing and means nothing.

| per picture (mean) | drawings | triangles | passes | shadow drawings | million dots | pictures a second |
|---|---|---|---|---|---|---|
| phone, at rest | 23 | 21,649 | 2 | 0 | 1.71 | 11 |
| phone, hero walks | 37.8 | 42,411 | 5 | 16 | 3.48 | 62 |
| laptop, at rest | 23 | 21,803 | 2 | 0 | 1.64 | 62 |
| laptop, hero walks | 38.1 | 42,955 | 5 | 16 | 6.59 | 62 |

## Step 2: what was made cheaper
Nothing is drawn any more 0.7 s after the last movement (flames then stand still, that is the price). The shadow was made new for every picture because the candle that follows the hero went round the limit; now 24 times a second on the phone, 30 on the laptop.
| per picture (mean) | drawings | triangles | passes | shadow drawings | million dots | pictures a second |
|---|---|---|---|---|---|---|
| at rest, phone and laptop | 0 | 0 | 0 | 0 | 0 | 0 |
| phone, hero walks | 27.2 | 28,647 | 3.0 | 5.4 | 2.31 | 62 |
| laptop, hero walks | 30.1 | 32,538 | 3.5 | 8 | 4.13 | 62 |

Same picture (`same.py`, dots more than 12 of 255 apart): laptop first turn 0.36 %, laptop walking 2.0 %, phone first turn 3.8 % (mostly the pulsing frames). Phone walking 12 %: the camera was not at the same place in both, so this one proves nothing.

## The twelve passes today
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | warm torches, but the shade is brown, not cold |
| 2 noise | seen, weak | paper fibres only; every floor stone has one colour |
| 3 bumps | not seen | no edge of a stone catches light |
| 4 rough and shiny apart | not seen | nothing has a glint, metal looks like card |
| 5 dark corners | seen | foot of walls |
| 6 soft shadow | seen | figures on the floor, weak |
| 7 light through thin things | not seen | flames only |
| 8 mirror | not seen | no damp |
| 9 water light | not seen | river is paper strips |
| 10 rim light | seen, as a drawn line | thin line round figures |
| 11 fog in layers | not seen | glow at the lamps, no layers |
| 12 glow | seen | torches |
