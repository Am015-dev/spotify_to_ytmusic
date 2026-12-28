# 15. Are the rules met? (independent audit, 28 Dec)
**In one minute:** partly. Material and light went into all four; contact, air, mirrors and film curve did not reach all. Seen in play: phone view cuts a piece off (Nebula), the new flight drops to classic on a slow machine (Nightrun), a fault box can cover the play (Overdrive).

How seen: the four `games/test/` pages, 402x670 (x2, touch) and 1366x768, more than 20 s each, on a computer **without a graphics card** (1 to 5 pictures a second). So movement, blur and flashes are judged weakly. Pictures: `games-src/REVIEWS/rules-met/<game>.jpg`. Nightrun was judged with `film=3`. Code paths are under `games-src/`.
**OD** = overdrive-new, **NR** = nightrun-new, **HB** = hoardbreakers-new, **NB** = nebula-new.

| Rule | OD | NR | HB | NB |
|---|---|---|---|---|
| Detailed geometry | partly: brick houses, windows; brick-block trees, clouds | yes: towers, windows, cars, signs | partly: layered card set; figures flat | partly: ships and wreck have parts, tiny on phone |
| Roughness and wear | partly: road patches; walls stripy (`next/60-ladder.js:2`) | partly: ships only (`film/actor.js:45`) | partly: tile cracks; no roughness found | yes: wreck, metal maps (`film-space.js:133`) |
| Small bumps | partly: road joints (`10-base.js:68`) | partly: ships (`actor.js:42`) | no: none seen or found | partly: wreck (`film-space.js:133`) |
| Dark corners on the ground | partly: car base dark, house feet pale (`60-ladder.js:244`) | partly: inside ships (`actor.js:61`); ships fly | partly: dark under tiles, figures barely; no AO found | no: ships sit on a grid, no darkening |
| One low sun, soft shadow | no: high white noon, short shadows | does not fit: night, lamps only | partly: lamp light, shadows faint (`dungeon3d.js:58`) | partly: warm side light (`film-space.js:29`); no shadow seen |
| Largest surface first | yes: road has slabs, lines, puddles | yes: city canyon | yes: floor tiles and cave floor | partly: nebula good; grid plate over it |
| Mirrors | yes: puddles show houses, trees | partly: wet street barely seen (`city.js:105`) | does not fit: paper and stone | does not fit: nothing wet there |
| Haze with shapes in it | partly: far houses pale, washes out on laptop | yes: far towers fade in layers | no: cave behind is flat black | no: clouds, no depth haze |
| Light shafts or beams | no: none seen (code `60-ladder.js:256`) | no: none seen | no: torches glow only | does not fit: space, no dust |
| Glow hides nothing | yes | partly: shots, pick-ups, blasts look alike | yes | yes |
| Film curve | partly: sky and road near white | yes: `city-glsl.js:125` | no: none found | partly: none named, nothing burnt out |
| My piece warmest or clearest | yes: red car (tiny on laptop) | partly: violet ship, pick-ups brighter | yes: lit ring round hero | partly: my blue ships weaker than red rivals |
| Blur of movement | partly: speed lines at 112 km/h | no: none seen | does not fit: table stands still | does not fit: table stands still |
| Calm middle | yes: road ahead clear | partly: signs, rain, pick-ups crowd it | partly: gate covers part of the board | partly: eleven name tags on ships |
| Weight in movement | partly: could not judge (`50-cars.js:174`) | partly: could not judge (`actor-motion.js:22`) | partly: could not judge (`act3d.js:2`) | partly: could not judge (`film-act.js:13`) |
| Every press seen | yes: arrows light up | yes: DASH ring lights | yes: card rises, says why not | yes: dials, FOCUS word |
| Under 3 flashes a second | partly: not measured, no limit found | partly: code only (`city.js:83`) | partly: code only (`cave3d.js:96`) | partly: code only (`film-space.js:6`) |
| Eye stays | yes: car held in view | yes: all in one field | partly: die, cards jump below board | **no**: move view cuts Cadet at bottom edge; laptop own ships half under panel |
| Always clear what next | partly: "Hold GAS"; no aim seen | partly: GOLD line; aim told after death | yes: "Touch a lit space to walk" | yes: one line, lit choices |
| Random taps lose | does not fit: action, no turns | does not fit: action, no turns | partly: 7.5 % on older build `369347af` | partly: 0 % on older build `f20b6e79` |
| Nothing missing | does not fit: no box copied | does not fit: no box copied | partly: one box half built (`LAWS.md`) | partly: ok on older build, not rechecked |

Laws were **not measured again** on these test pages.

## Three gaps a player sees first, and the still picture (page 8, five rows, 1 to 10)
Rows: photo / one hero / three layers / lamps not daylight / wear; then "readable".

**OD** photo 4, hero 8, layers 5, lamps 2, wear 3, readable 7.
1. Low soft sun: throw long shadows across the whole road and house fronts.
2. Contact darkening: darken the foot of every house, tree and the car's tyres.
3. Film curve: hold back the white sky and road at the far end of the street, most on laptop.
Also: the "Send me this box" fault panel opened over the car and Play (`scripts/test-report.js:11`), after a load warning.

**NR** photo 6, hero 6, layers 7, lamps 8, wear 4, readable 6.
1. Fresnel rim light: outline my ship so it beats the cyan pick-ups.
2. Calm: dim the upright signs and rain under the play lane on the phone.
3. Fallback: keep the new city on slow phones (without `film=3` it showed "classic too slow" and the old flat picture).

**HB** photo 6, hero 8, layers 6, lamps 8, wear 4, readable 6.
1. Camera: move the front gate so it covers no board space.
2. Contact darkening: ground every figure and tile with a dark foot.
3. Volumetric fog: fill the black cave behind the board with two or three shapes, one behind another.
Also: on the laptop the raised card's text is cut off ("Come and Get It").

**NB** photo 5, hero 4, layers 4, lamps 6, wear 5, readable 4.
1. Framing: keep the whole acting ship above the bottom edge and the laptop panel.
2. Rim light and size: lift my blue ships out of the orange cloud.
3. Name tags: show only the acting and targeted ship's tag over the plate.

No game has all marks at 8, so by our own rule none is finished.
