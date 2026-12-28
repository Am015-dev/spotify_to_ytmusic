# 12. Name the technique, one at a time (owner's two links, 28 Dec)
**What the links show** (YouTube shorts "Say these 12 things instead of 'make it realistic'" and "'Make it realistic' won't fix your AI game"; only titles and preview pictures could be opened, not the films): a plain racing game gets better in steps, each step has a NAME and is compared in the same view. Seen in the pictures: detailed geometry (step 1 of 6), planar reflections (step 3 of 6), ambient occlusion, volumetric fog ("fills the canyon with dust"), at the end night, neon and rain. The list below comes from a public guide with twelve such words (tododeia.com, "12 palabras para tu juego 3D", read 28 Dec); that it is the list of the film is a guess.
**Rule:** never write "realistic", "film quality" or "better graphics" in a brief. Write the word from this table, where it goes, and how strong.
| Word | What one sees | Where it helps us most | In our code (word search 28 Dec, not a judgement) |
|---|---|---|---|
| Detailed geometry | real doors, ledges, pipes instead of boxes | Overdrive's house walls, Nightrun's parked cars | Nightrun city, Redline |
| Procedural noise | patches, grain, no flat colour | everywhere | skill `code/materials.glsl` |
| Normal mapping | grooves and cracks that catch light | brick seams, paper fibres, wood | clay, bricks |
| Roughness variation | shiny here, dull there | worn plastic, wet road, varnish | wet roads, bricks |
| **Ambient occlusion** | dark corners, things stand ON the ground | figures on boards, bricks under bricks | Nightrun ships, Redline tracer; **not found** in Overdrive, Rumpus Cup, Hoardbreakers |
| Soft directional shadow | one sun, soft edges | Overdrive, Pancake Derby | Overdrive street trial |
| **Subsurface scattering** | light through thin things | paper fire and fog (Hoardbreakers), syrup, clay edges, leaves, flags | clay, partly |
| Planar reflection | mirror on wet or polished ground | Redline, Nightrun street, die on a table | yes; costly |
| Water caustics | dancing light lines | river (Hoardbreakers), pond (Rumpus Cup), sea (Athens) | **nowhere** |
| Fresnel rim light | thin bright edge round a figure | hero against a dark ground | several |
| **Volumetric fog, light shafts** | dust or mist that shows the light | torches, headlamps, sun between houses | mist yes, shafts of light hardly |
| Emissive bloom | glow round lamps | neon, fire, shots | several, by their own names |
| ACES or AgX film curve | bright parts do not burn out | last step everywhere | yes |
## Order
1 geometry -> 2 material (noise, normal, roughness) -> 3 contact (occlusion, shadow) -> 4 light that travels (fog, shafts, scattering) -> 5 mirrors, water -> 6 glow and film curve. A later step cannot repair an earlier one: glow over boxes stays boxes.
## The ladder (how every look job proves itself)
- One technique = one switch `?step=N` (0 = today ... 6 = all), same place, same second, same camera.
- One sheet with all steps side by side, name on each; under each: ms, draw calls, what one sees now that was not there before. If nobody can see the difference at play size, the step goes out again.
- Too slow? Lower first: mirrors, fog, glow (the dearest three). Play one round with glow and fog on: neither may hide anything one must see.
- three.js: `PCFSoftShadowMap` is out of date in new versions (says the guide; check the version in use).
