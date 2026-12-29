# OD-RIVALS-5: mirror, one name, turns back, mistakes, walls (29 Dec, 07:30 to 08:35). NOT PASSED
Faults first.
1. **Judges: finish duel 5, "I know who I fight" 6, drivers sober 5. Wanted 7.** Three judges. First 4, 4, 5. The second saw old strips by my mistake (three shoots had failed, the old files were still there), so only his mark for the drivers counts: 5. The third judged the state before the last mirror change (red rule, mirror stays on); nobody judged that change.
2. **A rival is seen in the last 10 s 62 % of the time, before 57 %** (32 and 24 races). Hardly more than chance. "Behind me, outside the picture" fell from about 18 % to 4 %, but "nobody within 30 m" rose from about 12 % to 29 %: the calmer field falls back further when I lead. One run in between gave 79 %; that was luck.
3. Turns back on straights 1.43 per 10 s, before 1.59 (wanted 1); worst rival 2.3, before 2.75 (wanted 1.5). Six circuits, two races each: a small step. About a third of what is left comes from things on the road and short cuts.
4. Mistakes are fewer in groups, not fewer: about 7.5 a race, before 9. The third judge counts 13 in two laps and calls them drunk. Halving the chance gave 8.2, so it was taken out again.
5. Middling robot 3.3 on average (16 races, before the last mirror and lamp change), but still 5th and 4th on sachs, 5th twice on akro.
6. The mirror draws the road behind a second time: 0.5 to 1 million points in every second picture, about a fifth more work on average in the last kilometre. **Not measured on a phone.**
7. Far away the mirror shows a name with "3.2 s" and no car one can see (picture 1).
8. The word GAINING was never seen in a picture. fra_ufer, ath_akti, kifi, fraport and the city not run; sound not listened to; not driven by hand.

## What changed
| point | cause | now | before | after |
|---|---|---|---|---|
| a | he sits 9 to 30 m behind me, no eye can show him | mirror strip under the news line from the gold line to the end, his name and distance under his car, red = less than half a second behind | behind and unseen 18 % | 4 % |
| b | the nearest car was named, whoever it was | one opponent; locked ten seconds before the line; name plate, news line and mirror use the same one | up to 3 names in 5 s | 1 in all 32 races |
| c | loose streaks | cyan ribbons start at his rear corners, SLIPSTREAM on his car once; red ribbons taken out, two judges took them for paint | guessed | cyan word seen in one strip, not asked again |
| d | passing, side by side, coming back from a bend | one move on a straight, then he stays and lifts | 1.59, worst 2.75 | 1.43, worst 2.3 |
| e, groups | every driver threw his own dice | after one mistake the field waits 6 s for the next own one, 3 s for a spin by weapon | 2.8 a race within 3 s of another | 1.4 |
| e, lamps | brake used for distance; **lamps stood still in the air and far away: red for 11 s at full gas** | lifts while the other is far; lamps follow the foot always | braking not for a bend 42 %, in the open 21 % | 21 %, 13 % |
| f | at 100 m/s they looked 190 m ahead and needed 260; flight over the rails not counted; too much grip on sachs | look as far as they need, flight counted, sachs grip .849 to .75, lift near the outer wall | sachs 9.5 (report 4) | sachs 3.75 (4 races) |

Also found and repaired: **a rival who stood still beside his line in a bend braked for ever** (sky and hafen; from the last set). Two white flames without a car behind me.
"Before" is the state of 07:30. The numbers of d and e: grand, nord, synt, hafen, akro, pana, two races each.

## Checks on the final state
Good robot wins 56 % of 32 (before 44 % of the 16 with the same second seeds). mirror-check green on three screens: touches no number, news line or button. Run before the last mirror change: nothing, two boosts, gas, random 8th in 12 of 12; hud-check and feel-frame green. feel-touch green earlier still, before the later rival changes.
New: mirror-check.cjs; finish-check.cjs counts `eye` (without mirror) and `names`; drivers-check.cjs counts `walls`.
Tried and taken out: the car ahead ignores who comes from behind; staying where a blow put him (no gain, two tries).

## PICTURES
- proof/hunt/rivals5/1-mirror-nord.jpg | I lead, final state | all 8: he is 3 s back, the mirror shows a name and no car one can find
- proof/hunt/rivals5/2-duel-synt.jpg | duel beside me, before the last mirror change | picture 1 red without a name; 4 and 5 KAYA shoots while another car fills the mirror
- proof/hunt/rivals5/3-crash-akro.jpg | crash in the last seconds, before the last mirror change | picture 5 my car is a wreck and the line praises a slide; 8 bricks over the steering button
- proof/hunt/rivals5/4-laps.jpg | two laps from above | grand row 5: weaving at 72 to 88 %; nord row 5: green from edge to edge

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read in full, fun-game-design its first 120 lines |
| 2 | no | worked on the owner's sentence "drivers drive like drunk"; no picture of the owner's own shown again |
| 3 | yes | lazy robots 8th in 12 of 12 |
| 4 | yes | same seeds before and after; wall causes read from a trace of speed and braking point |
| 5 | yes | look-ahead, flight, lamp and standstill repaired at the cause; pace of the last kilometre 1.06 to 1.12 is a number set to the robots |
| 6 | no | machine speed, 402x874; several runs took 60 to 75 s |
| 7 | yes | red ribbons named twice: taken out, name and frame instead |
| 8 | yes | first lines of this report |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | the mirror is a strip on the screen, its frame not judged as a surface |
| 13 | does not apply | no reference pictures used |
| 14 | no | strips of 8 judged, best mark 6 |
| 15 | no | mirror and wake seen and measured; sound not listened to |
