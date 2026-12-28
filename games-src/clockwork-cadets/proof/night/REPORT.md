# Clockwork Cadets by night (28 Dec)
The real game in live 3D, only behind `?look=night`. Not published, nothing built into `games/`.

## Open it
```
cd games-src && npm install            # once: three 0.158
python3 clockwork-cadets/tools/night-build.py
node clockwork-cadets/tools/night-serve.js     # then http://localhost:8123/?look=night
```
`&step=0..12` the picture after pass N, `&fps=1` read-out, `&q=0..3` pins the picture step (3 best), `&mission=1` straight into mission 1.
To publish later: `night-build.py`'s `night3d.js` has to go beside `yard3d.js` in `games/clockwork-cadets/models/`; until then the switch on the live page finds no file and the usual yard stays.

## Files
New: `src/night-glsl.js` (light, stones, water, rain), `night-set.js` (town), `night-cast.js` (figures), `night.js` (motion, passes, safety), `night.css` (panels). One hook in `src/look3d.js`. `board.js`: small hooks since round 5 (free part of the yard, close view on the phone). `flat.js`, engine, words, partners untouched.

## Round 1
Pictures: `round-1.jpg` (choose, plan, move, hit, danger, win; laptop above, phone below).
Seen by me: sparks and heart too white, puddle at the right too bright, beetles very shiny, phone board small.

## Judge after round 1, then round 2
Judge 1 (fresh, before round 2): know 6, apart 4, world 6, play on 5, hero 4, light 6, depth 6, material 7. Largest: "I cannot tell which suit is mine". (Film picture: hero 8, light 8, depth 9, material 7.)
Round 2: "You" tag, my gold double ring, big arrows on the ground, red ground under beetles beside a suit or the heart, quieter rune discs, saw with trail and the burst only when it arrives, names on the cards while picking, phone board turned (heart is pushed upwards, figures a third larger), win leaves the yard in view, cooler darker stones, rain, no mirror spot from my own lamps.
Judge 2 (fresh): know 5, apart 5, world 6, play on 5, hero 5, light 7, depth 6, material 7. Largest: "at the moment of danger the picture does not say what is about to be hurt, by whom".
Round 3: red arrows on the ground from a beetle to whom it bites and the number it takes (the engine's own `see.beside`; in round 2 my red also marked diagonals, which do not bite), heart, goal and my ring shine through figures, partner names and steady rim colours, warm beam on my suit, saw trail, a beat on the yard before the win panel, chalk heart in Show my line.
Judge 3 (fresh): know 6, apart 5, world 7, play on 6, hero 5, light 7, depth 6, material 7. Largest: "suits, heart and attacker merge into one glowing knot".
Round 4 (last): suits let the heart through where they cover it, rings and arrows never covered, names above heads, smaller sparks at a bite, light edge on beetles, signs dimmer than the hero.
Judge 4 (fresh): know 6, apart 5, world 7, play on 6, hero 5, light 7, depth 6, material 6. Largest: "suits, heart, rings, tags and sparks pile up on a few squares, worst on the phone".

## Rounds 5 to 7 (28 Dec, evening): the twelve passes and the pile-up
`?step=N` (0 to 12) shows the game after pass N; without it all are on. `passes.jpg`: before and after for each, same moment, same place (`tools/night-passes.js`, `.py`). The number is how far the crop moved, 0 to 255.

| # | Pass | In? | What it is here | Moved |
|---|---|---|---|---|
| 1 | film curve and light | in | cool moon from behind, warm lamps, weak cool fill, one curve at the end | 45 |
| 2 | noise | in | dirt from the joints, moss, rust, stains; one big slab a square instead of nine small stones | 9 |
| 3 | bumps | in, judge: weak | slab edges, dents, brick joints | 4 |
| 4 | rough and shiny | in | wet stone, paint, brass, iron apart | 10 |
| 5 | dark corners | in | from the depth picture, radius .26 of a square, only steps 2 and 3 | 7 |
| 6 | soft shadow | in, judge: weak | one moon shadow; lamps cast none | 2 |
| 7 | light through thin things | in, judge: missing | shop blinds glow; small and at the edge of the picture | 4 |
| 8 | mirror | in | half size, long streaks under the lamps | 13 |
| 9 | water light | does not fit | puddles are a skin of water, nothing lies under it | 0 |
| 10 | rim light | in, judge: weak | hard cool edge from the moon side, strongest on me | 3 |
| 11 | fog | in, judge: weak | haze behind the board, soft focus outside it (steps 2 and 3) | 7 |
| 12 | glow | in | only lamps, heart, eyes, sparks | 4 |

**Pile-up:** partners .76, beetles .72 to .82 of their old size. Names only on me, on who acts and on who is bitten, with the number in the same label. Partner rings thin, discs under beetles dim, beetles about to bite stand up and glow, the rest are dimmer.
**Phone:** a square is 62 points at the middle of the view (whole yard: about 32 to 45), the camera goes to who acts or what is hit, "Whole yard" button. The board always lies so that the heart is pushed upwards.
**Hero:** plain violet enamel, brass crest and bands, cream bat wings, cool edge, lamp on one side; partners darker.
**Round 5** judge 5: 5 5 5 5. Largest: "heart cage stands over me on the phone". **Round 6** judge 6: 5 4 5 5. Largest: "You, heart, Fenja, Dorrit merge into one knot; hero a small purple lump". **Round 7** judge 7: 5 5 5 5. Largest: "phone, hit: thrower and heart are off the view".
After judge 7 (not judged again): partners lighter, steel saw, turn arrows kept off the panels (found by the test: on the phone an arrow lay under the step bar and opened the help sheet).

## Result: playable and won, but the look has NOT passed (7 wanted)
| | R1 | R2 | R3 | R4 | R5 | R6 | R7 | film |
|---|---|---|---|---|---|---|---|---|
| I know what to do | 6 | 5 | 6 | 6 | 5 | 5 | 5 | |
| me, enemy, friend, thing | 4 | 5 | 5 | 5 | 5 | 4 | 5 | |
| world makes sense | 6 | 6 | 7 | 7 | 5 | 5 | 5 | |
| want to play on | 5 | 5 | 6 | 6 | 5 | 5 | 5 | |
| hero | 4 | 5 | 5 | 5 | 4 | 4 | 5 | 9 |
| light | 6 | 7 | 7 | 7 | 5 | 5 | 5 | 9 |
| depth | 6 | 6 | 6 | 6 | 4 | 4 | 4 | 9 |
| material | 7 | 7 | 7 | 6 | 5 | 5 | 5 | 8 to 9 |

A new judge each time, from stills. Since round 5 JUDGE.md has the rule "more than two passes weak or missing: no mark over 5" and every judge used it, so R5 to R7 cannot be compared with R1 to R4: the lower marks do not prove a step back, and nothing proves a step forward either.

## What is missing, largest first
1. Danger: four figures round the heart still make one clump; on the phone I cover the heart when I push it.
2. Choosing: no square shows what a card would do before "Show my line" is pressed. Said by all three judges; it is a change to the table, not to the look, so not touched here.
3. Depth 4 of 9: a high camera on a flat board has no far distance. A lower camera hides the rows behind; needs a decision, not more shader.
4. Passes 3, 6, 7, 10, 11 are called weak or missing. Next: a lamp that casts shadows, cloth close to the board, bigger dents.
5. Phone too dark: 47 % of the picture under 40 (laptop 32 %). Goal often off the view, only its sign at the edge.
6. Twenty equal beetles; two suits of dark metal.
7. Missions 2 to 10 open and draw (`tools/night-all.js`), not judged, not played by night.

## Work per picture (counted; no speed is claimed, this machine has no graphics card)
| | before | now |
|---|---|---|
| triangles, all passes, mission 1 | 540,000 to 710,000 | 303,000 to 404,000 |
| of these: town, drawn twice | 168,000 to 175,000 each time | 49,000 to 51,000 |
| one beetle | 2,608 | 1,776 |
| draw calls | 42 to 47 | 40 to 48 |
| passes | 15 | 16 (dark corners, half size) |

New cost that triangles do not show: 10 looks into the depth picture a point at half size, 14 looks a point for the soft focus outside the board, 8 instead of 4 for the mirror. Suits are still 14,000 to 17,000 triangles each, drawn three times: thin those next. Caps: 2.1 / 1.4 / 0.9 / 0.5 million points for steps 3 to 0; steps 1 and 0 have no mirror and at rest only redraw the rain. Steps down after 14 pictures slower than 30 ms; at step 0 and still over 150 ms the drawn yard takes over. The step-down itself was not tested on a real card: look at `&fps=1`.

## Checked (rounds 5 to 7)
- `night-test.js play`: stage 1 to the win of mission 1 by taps, 198 each on phone, small and laptop. These runs do not draw.
- `night-test.js safe`: 11 of 11. `night-all.js`: missions 0 and 2 to 10 open and draw without a fault.
- Without the switch: `spaces-test.js` and `play-test.js phone flat` pass. `board.js` was touched: every new branch asks the night look first.
- Not checked: a real graphics card, a real phone, movement by eye.

## Checked (rounds 1 to 4)
Real taps, stage 1 to the win of mission 1: 402x670 and 1366x768, 198 taps each. These runs do not draw (`mute`), because drawing in software takes about a second a picture; the pictures come from the same game, stopped in the middle of an event.
`night-test.js safe`: one context, at most 10 pictures a second at rest, none hidden, 30 size changes = one picture, everything given back, lost card -> drawn yard, nothing fetched without the switch. Drawn look: play-test and first game pass.
`MODULES.md` of this game, named in the job, does not exist.
Code after cab-9-chase (MIT, 2026 Ez Jones): rooms, worn paint, rain rings, film curve; named in `night-glsl.js`. The credits page needs that line before this goes online.
