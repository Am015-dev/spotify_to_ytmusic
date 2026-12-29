# The Great Crumb Robbery, car and robbers in one light: NOT PASSED, 7 of 10 faults ticked (29 Dec, 02:54 to 04:12 UTC)
1. **Still wrong:** the last of eleven fresh judges gives know what to do 7, tell apart 7, world 5, play on 6; its passes cap the look at 5. The round before gave 5 to 7. All still say "stickers" for the figures on the roofs, and "one train, but first I saw three".
2. **New faults they name, not on the list:** the ground turns into dark smears with ghost rectangles while the train rolls; the picture of the shot shows no cork or recoil at that moment; my sign covers car 4 when four stand on it; soft rock beside sharp cars; blank wheel discs; empty grass on the laptop. All in OPEN.md.
3. **Not checked:** a real iPhone, real speed (software drawing only), a person playing, 5 or 6 robbers. Judges saw stills, never movement. They were told which pictures are one game, not which is ours.

## The list
| fault | ticked / open | proof |
|---|---|---|
| 1 robbers like stickers | OPEN | first or third fault of every judge; brightness against our own tracer from .61-.94 to .82-1.03 (truth.js, truth.py, measured before the last change of the roof shadows); car, loot and robbers now share one light |
| 2 not one train at first sight | OPEN | both bends, numbers 1 to 4, red tail lamp in the picture; judges read the order right, but only by the numbers |
| 3 ghosts look touchable | ticked | ghosts, paw prints and dots gone, lit roofs instead; last judge: "Nothing on the train looks tappable". Price: the same judge misses a mark for each reachable car |
| 4 four on one roof overlap | ticked by number | measure.js, every group of 4 out of 6 on three roofs (engine, 2, 4), both sizes: on cars no face covered over 10 percent, on the short engine roof at most 26; rooms only looked at. Tails and sack still touch, my sign lies below them |
| 5 toys too big | ticked | robbers .88 to .72, loot .8 to .52, furniture a third higher; last judge no longer names sizes |
| 6 plan signs and "750+" | ticked | "planned: Grab" and "750 or more" in words; every judge asked reads both right |
| 7 moon flat, no mirror | ticked | moon with seas, craters and a shadow side; train and shore lamps mirrored in the lake; last judge: mirror SEEN (calls the moon "washed out") |
| 8 old loot, cards, portraits | ticked | all made from the live robbers (real/cards.js), loot on the train is live 3D; not named by the last judge |
| 9 weak contact | OPEN | discs gone, they stand in boots, long lamp shadow and contact worked out; last judge: "thin contact shadows" |
| 10 60,000 triangles | ticked by number | 12,442 to 14,562 each; faces, eyes, stitches and hairs worked out in the shader instead of normal map pictures |

**Checked by code on the published page:** rules 75 of 75; a whole first game on 402x874 (56 taps, 60 s) and a whole game of 4 on 1366x768 (51 taps, 87 s), no fault; page test all ok, 0 pictures at rest; random play wins 0 of 40. Built with `build.py`; pictures of the train with `real/make.sh`.

## PICTURES
1-before-after.jpg (left, right) | four on one roof, before and after | left: overlap, bends cut off; right: my sign hides stove and bed
2-moments.jpg (1) | title | cliff left soft beside the sharp cars
2-moments.jpg (2) | my turn | wheels of the log wagons are blank discs
2-moments.jpg (3) | Dash held in the hand | the reachable roofs are only a little brighter
2-moments.jpg (4) | a rival shoots me | no cork to be seen at this moment, ground smeared right
3-laptop.jpg | my turn on the laptop | wide empty grass, small train
4-traced-over-live.png | the same robbers traced (above) and live (below), still with discs | live ones less washed by the lantern

| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy, ponytail, i-have-adhd and fun-game-design read |
| 2 | yes | the first named fault (stickers) first; `1-before-after.jpg`, same moment and phone |
| 3 | yes | laws-test.js: random play wins 0 of 40; page test: wrong touches are answered |
| 4 | yes | truth.js / truth.py: live against traced, before and after the same change; measure.js for covered faces |
| 5 | no | the lamp's shadow on the roofs is drawn 3.6 times (at most .8) its traced share, or nobody saw it |
| 6 | no | iPhone name, 402x874, touch; laptop game about 90 s, over the minute |
| 7 | yes | third round still "stickers": discs taken off instead of new light numbers |
| 8 | yes | this file, NOT PASSED in the title |
| 9 | no | page 18 read; the example's source was not opened, own tracer used |
| 10 | no | order kept, but the taxi or space example was not beside ours; judges had two racing games on sale |
| 11 | no | `?pass=N` made for all but the last scene (before the higher furniture); robbers are not switched |
| 12 | no | log wagon wheels are blank discs, card arrows are flat |
| 13 | yes | games on sale only shown to the judges, outside the repo |
| 14 | no | joints on springs, not recorded movement; no strip of 8 judged |
| 15 | yes | a touched card lights its roofs at once with its sound, a laid one is written on my sign |

| pass | seen? | proof: change of 255 when left out, middle / strongest patch, and the last judge |
|---|---|---|
| 1 film curve and light | seen | 18.3 / 69 |
| 2 noise | seen | 7.6 / 112 |
| 3 bumps | not seen | 4.2 / 84, judge: weak |
| 4 rough and shiny | seen | 9.3 / 149 |
| 5 dark corners | seen | 15.5 / 196 |
| 6 soft shadow | not seen | 27.0 / 128 in the scene, judge: weak under the robbers |
| 7 light through thin things | not seen | 3.9 / 119, judge: missing |
| 8 mirror | seen | 10.7 / 182 |
| 9 water light | does not fit | night, still water without sun; judge: weak |
| 10 rim light | not seen | 6.9 / 65, judge: weak on the robbers |
| 11 fog in layers | seen | 21.8 / 67 |
| 12 glow of lamps | seen | 20.2 / 131 |
