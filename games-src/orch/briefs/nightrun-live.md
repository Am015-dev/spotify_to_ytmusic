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
Scans and Blender are allowed since 02:05: WORKER-PLAYBOOK, MATERIAL. Read `games-src/scripts/look-refs.py` sets top and flight before drawing.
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

# ROUND 2, 29 Dec 02:15, scans and Blender. Three workers, start from what is pushed in live/ (joined-2.jpg)
The coordinator's faults in joined-2.jpg, most seen first (signs with letters and cars the right way up are DONE, keep them): the lower half is one even dark brown road without grain, patches, puddles or wear; fronts near the camera are flat and dark, no brick, plaster or sheet can be named; cars are smooth toys without dirt, glass depth or shade under them; the same few signs repeat (CLINIC four times); two white discs in the air; ship pale and clean against the street; far towers flat. Keep: depth, haze, coloured light on the road, proportions.
Everyone: same camera, two pictures side by side, `&mat=code` and `&mat=scan`, 402x874: that pair is what the owner sees first.
## PART SCAN (surf*.js, data in live/data/)
LIVE.surf from scans: start with games-src/nightrun/film/scan-ground (licences in its SOURCES.md): asphalt dry and wet, pavement, brick, plaster, concrete, rusty and painted sheet, shutter; true size, two scales, joints, streaks under ledges. Then things: air units, bins, hydrant, barriers, poles. Signs with glass tubes, letters of our own words, frames, dead tubes, never a blank strip. Phone at most 8 MB.
## PART BLENDER (world*.js, bake*, light*.js, data in live/data/)
LIVE.world as meshes into Blender by script; bevels, window depth, blinds, rooms, fire escapes, cornices as fine shape into normal maps; cars rebuilt with wheels or hover pads, glass, lamps, right way up; far city with windows. Light by Cycles into the uv2 atlas, light points in the air and mirror pictures with the wet road; lamps as shapes, no discs. Then the live picture must stand beside Blender's own picture of the same place: name the three largest differences, repair them.
## PART PEOPLE (folder film/scan/, on foot; the street of today)
Brief nightrun-scans.md is valid again: round 2, HERO and FOES, one worker, Kai first and then ONE foe in the street within 40 minutes, with film/scan/skin-glsl.js; the measured distances and the blows belong to others.
