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
