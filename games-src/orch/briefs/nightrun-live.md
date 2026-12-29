First read `games-src/orch/WORKER-PLAYBOOK.md`: binding, its table belongs in the report.
# Nightrun flight, LIVE like a real game (owner, 29 Dec 01:57: "Then how other make games? Look how GTA 6 did it")
Replaces nightrun-traced.md. NO film, NO video of the world. The world is real 3D, drawn live, and the player can fly anywhere in the street.
What games do (knowledge/3d-look/14-open-world-frames.md, with sources and how sure each is): the slow part is done ONCE, the fast part every picture.
| Once, before or at load | Every picture |
|---|---|
| light that bounces, kept per wall and per point of air | place, camera, moving things |
| surfaces painted into textures with smaller copies | sample a texture, no heavy formula |
| fine shape turned into normal maps on simple shapes | few triangles, nearest detail only |
| mirror pictures per place | one lookup, blurred by roughness |
| far city as simple blocks | few calls, drawn smaller and enlarged |
Today surfaces cost 55 % of an Overdrive picture (same page, part 3); Nightrun is not measured: measure first.
CODE ONLY: references are looked at and measured, nothing of them goes into the game. The tables are made by our own code. Read `games-src/scripts/look-refs.py` sets top and flight before drawing.
One proof first: 120 m of the avenue, flown live, behind `?live=1`, 402x874. The old look stays the default. Do not touch enemies, shots, distances (nightrun-distance.md owns them), nor other flags.
Files: only games-src/nightrun/live/. Hooks into other files: list them in the report, the orchestrator sets them.
Interface, fixed: metres, x right, y up, z forward. `LIVE.world(gl)` gives meshes with position, normal, tangent, uv, uv2 (for light), layer number of the surface. `LIVE.surf(gl)` gives three texture arrays 1024x1024 with mips: colour, normal + height, roughness + metal + shade. `LIVE.light(gl, world)` gives the light atlas for uv2, a grid of light points in the air for ships (6 directions), and mirror cubes every 40 m. `LIVE.draw(cam, movers)`.
## PART WORLD
House fronts of true shape (reveals 20 to 40 cm, ledges, pipes, balconies, signs with frames, cables, bridges), three depths, road with kerbs, far blocks; two levels of detail; `LIVE.surf`: concrete, brick, plaster, painted and rusty sheet, asphalt, glass, built once from the measured numbers in games-src/nightrun/film/fit/ground. Under 150 calls and 300,000 triangles on the phone.
## PART LIGHT
The light computed by our own program (sun off, signs, windows, lamps, sky; at least three bounces) into the atlas, points in the air and mirror cubes; download under 6 MB; live part: lookups, 4 moving lamps, wet mirror, haze, film curve, glow, smooth edges, small picture enlarged sharply. Start on a test street of plain boxes now, then take WORLD.
## Order and end
1. Within 45 minutes: one joined picture from the running page beside the reference, pushed, with calls, triangles, ms (software drawing: compare only with the old look, no speed promise for a phone).
2. A 40 second flight strip. 3. Judges by games-src/JUDGE.md. Below 7 = NOT PASSED, say so first. Report: games-src/nightrun/proof/live/REPORT-<part>.md, 5 lines and the table.
