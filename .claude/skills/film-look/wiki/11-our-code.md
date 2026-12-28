# 11. Our own code: take it, do not write it again (28 Dec; paths from `games-src/`)
| I need | Take | Note |
|---|---|---|
| weight, hits, sparks as f(t) | skill `code/motion.js` | self test; used by six jobs |
| rust, wet road, rooms, neon, drops | skill `code/materials.glsl`; fuller: `redline-rally/film-code/materials.js` (22 materials, one `surface()` for tracer and raster) | |
| live city without end | `nightrun/film/city-build.js` (blocks from a seed), `city-glsl.js` (rooms, neon, damp air, rain, film curve), `city.js` (steps 0 to 3, mirror, light at a place `CITY.light`, flash `CITY.flash`) | new place = a mood; another town: `city-athens.js` |
| toy bricks, wet tiles | `overdrive-film/shaders.js` (`laid`, `skin`), `build.js` (piles, towers, trees), `engine.js` (kept shadow map + small live one, rounds added at rest) | |
| brick wall that bursts | `overdrive-film/actors.js` (fall worked out once, then only read) | 116 bricks |
| film quality at rest, live while moving | `redline-rally/film-code/engine.js`, `light.js` | HIGH and NORMAL chosen by a test piece |
| clay | `rumpus-cup/look/clay.js` (lumps, prints, seams), `still.js` (kept picture as added photographs) | |
| ships, machines | `nightrun/film/actor-models.js`, `actor-fleet.js` (drawing), `actor-boss-a.js`, `-b.js` (damage in three states, end) | |
| model from the owner's drawing | `nightrun/film/actor-fleet-test/rich-trace.py` + `actor-fleet-rich.js` | needs numpy, opencv, scipy |
| Blender set and poses | `crumb-robbery/film/bake/` (set, poses with alpha, moment, haze), `redline-rally/film/*.py` (set from track data, lamps list, masks) | Python module, no window |
| page with painted set and poses, no WebGL | `crumb-robbery/film/film.js` | pure function of time |
| join a look to a running game | `nightrun/parts/render/film.js` (own canvas behind, fallback, speed steps, switch) ; `overdrive-film/next/build.py` (test copy of a page whose source we do not have) | |
| sheet: owner's picture, model, laptop, phone, outline | `nightrun/film/actor-fleet-test/actor-fleet-sheet.js` | every model job hands this in |
| test pages for the owner | `scripts/make-test-pages.py` -> `games/test/` | own saves, not on the shelf |
| look over a finished three.js page | `overdrive-film/next/10-base.js` (light, haze, plastic, road, steps 0 to 3) | puddles look up the last picture |
| landmarks, crowds, corner boards | `overdrive-film/next/20-track.js`, `20-track-marks.js`; photograph any place: `next/track-shoot.cjs` | |
| grid, passes, wreck, podium | `overdrive-film/next/30-race.js`; proof that the race is the same: `next/proof/race-check.js` | |
| workshop, part flies in, paint runs over | `overdrive-film/next/40-garage.js` | |
| dirt, dents, joints, leaning body | `overdrive-film/next/50-cars.js` | |
| street in 3D behind drawn figures | `nightrun/film/street-build.js`, `street.js`, `street-game.js`; vehicles from the owner's plates `street-cars.js`, `street-cars-trace.py` | |
| wants, wind-up, recoil, broken later | `nightrun/film/actor-act.js` | off until the owner's yes |
| grey film with numbers | `nightrun/qa/film-grey-rec.js`, `?grey=1` | copy this for other games |
| folded figure from an svg | `hoardbreakers/src/fold3d.js`, sheets with `fold-sheet.js` | named parts with pins: `proof/film/folk-parts.md` |
| paper cave, torches | `hoardbreakers/src/cave3d.js` | in work |
Better version made? Change the row, do not add a second one.
