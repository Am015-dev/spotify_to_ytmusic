# 9. Where is what in the example
Clone outside our repo: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/ezjones/cab-9-chase` (read only, MIT).
| File | Lines | Look here for |
|---|---|---|
| `README.md` | - | prompts, rounds, options |
| `src/choreo.cpp` | 288 | rows of cars and camera (`CAB`, `COP_A`, `COP_B`, `HITS`, `CAM`), `drive`, `orient` (springs), `keepClear`, `knock`, `wobble`, `camera` (shake), `sparks` |
| `src/scene.cpp` | 259 | city layout, signs and lamps on walls, traffic, `gather` (lamps of this moment), `clearanceReport` |
| `src/city.cpp` | 334 | `facade`, `window`, `storefront`, `roofClutter`, `waterTower`, `mast`, `buildTower`, `buildStreetKit`, letters |
| `src/vehicles.cpp` | 274 | `Body` (loft), `cabin`, `frontRear`, `hoverGear`, `interior`, `buildCab`, `buildCop`, list of car shapes |
| `src/mesh.cpp` | 150 | the toolbox of page 3 |
| `src/math.h` | - | seeded chance, smooth noise, `lookAlong` |
| `shaders/materials.glsl` | 223 | `room`, `ringWave`, `rusty`, `droplets`, `surface` (every material) |
| `shaders/pathtrace.comp` | 179 | light choice, fog, bounces, grey preview (`clay`) |
| `src/post.cpp` | 140 | rain, spray, flames, sparks, bloom, colour, picture numbers |
| `src/gpu.cpp`, `src/main.cpp` | 189, 132 | graphics card, small portions, stopping and going on |
## Numbers at a glance
3.2 km square, 32 x 32 blocks of 100 m; about 40,000 still things, 40,000 lamps, 240,000 moving things; 54 houses, 8 street cars, 7 flying ones, 8 people, 36 sign words and 5 number plates; tables at 240 steps a second; 900 pictures, 24 a second, 64 moments each; 25 to 30 minutes for the film.
## Words
**path tracing** light followed ray by ray · **PBR** materials with measured shine · **coat** second skin · **octave** one more, finer noise · **denoise** cleaning the grain of too few rays · **bloom** glow round bright points · **loft** skin over a row of cross sections · **instance** one shape placed many times · **jerk / hitch** sudden change of acceleration.
