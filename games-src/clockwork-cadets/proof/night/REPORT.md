# Clockwork Cadets by night (28 Dec)
The real game in live 3D, only behind `?look=night`. Not published, nothing built into `games/`.

## Open it
```
cd games-src && npm install            # once: three 0.158
python3 clockwork-cadets/tools/night-build.py
node clockwork-cadets/tools/night-serve.js     # then http://localhost:8123/?look=night
```
`&fps=1` read-out, `&q=0..3` pins the picture step (3 best), `&mission=1` straight into mission 1.
To publish later: `night-build.py`'s `night3d.js` has to go beside `yard3d.js` in `games/clockwork-cadets/models/`; until then the switch on the live page finds no file and the usual yard stays.

## Files
New: `src/night-glsl.js` (light, stones, water, rain), `night-set.js` (town), `night-cast.js` (figures), `night.js` (motion, passes, safety), `night.css` (panels). One hook in `src/look3d.js`. `board.js`, `flat.js`, engine, words, partners untouched.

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

## Result: playable and won, but the look has NOT passed
| | R1 | R2 | R3 | R4 | film |
|---|---|---|---|---|---|
| I know what to do | 6 | 5 | 6 | 6 | |
| me, enemy, friend, thing | 4 | 5 | 5 | 5 | |
| world makes sense | 6 | 6 | 7 | 7 | |
| want to play on | 5 | 5 | 6 | 6 | |
| hero | 4 | 5 | 5 | 5 | 8 |
| light | 6 | 7 | 7 | 7 | 8 to 9 |
| depth | 6 | 6 | 6 | 6 | 9 |
| material | 7 | 7 | 7 | 6 | 7 to 8 |

A new judge each time, from still pictures; nobody but the test has played it. The marks stopped climbing after round 3.

## What is missing, largest first
1. Figures crowd round the heart: rings, names, numbers and sparks pile up there. Next idea: show rings and names only for me and the one who acts.
2. Phone: figures too small, picture too dark (42 % under 40), an empty band above the cards while beetles act.
3. Okko (violet) and Fenja (pink) are too alike at night; hero darker than the street.
4. Win is a glow and a panel, no celebration of the suits.
5. The saw's trail flies at chest height, so from above it seems to cross the row behind.
6. Pits: missions 0 and 1 have none, so none were built; gaps in the later boards are drawn as street.
7. Missions 2 to 10 open and draw (one picture each, `tools/night-all.js`), not judged, not played by night.

## Work per picture (counted; no speed is claimed, this machine has no graphics card)
| | laptop 1366x768 | phone 804x1340 |
|---|---|---|
| draw calls | 42 to 47 | 42 to 47 |
| triangles, all passes | 540,000 to 685,000 | 565,000 to 710,000 |
| passes | 15: shadow, mirror (half size), yard with 4 samples, 6 down, 5 up, finish | 15, mirror a third |
| lamps worked out per point | 17 | 17 |
Three quarters of the triangles are houses drawn twice and beetles drawn three times: thin those first. Caps: 2.1 / 1.4 / 0.9 / 0.5 million points for steps 3 to 0; steps 1 and 0 have no mirror and at rest only redraw the rain. Steps down after 14 pictures slower than 30 ms; at step 0 and still over 150 ms the drawn yard takes over. The step-down itself was not tested on a real card: look at `&fps=1`.

## Checked
Real taps, stage 1 to the win of mission 1: 402x670 and 1366x768, 198 taps each. These runs do not draw (`mute`), because drawing in software takes about a second a picture; the pictures come from the same game, stopped in the middle of an event.
`night-test.js safe`: one context, at most 10 pictures a second at rest, none hidden, 30 size changes = one picture, everything given back, lost card -> drawn yard, nothing fetched without the switch. Drawn look: play-test and first game pass.
`MODULES.md` of this game, named in the job, does not exist.
Code after cab-9-chase (MIT, 2026 Ez Jones): rooms, worn paint, rain rings, film curve; named in `night-glsl.js`. The credits page needs that line before this goes online.
