# 18. Realistic 3D by code only: how it is really done, and our recipe (28 Dec)
**In one minute:** no Blender, no model files, no MCP. The AI writes (1) a small set of building tools, (2) one builder per thing that calls them hundreds of times, (3) a material that works out paint, dirt and wear at every point, (4) light, (5) a picture maker. Then it draws a small picture, LOOKS at it, repairs, again. The jump comes from 2 and 4, not from more effects.
**Read as source for this page:** [space-battle](https://github.com/ezjones/space-battle) and [cab-9-chase](https://github.com/ezjones/cab-9-chase) (MIT, 2026 Ez Jones); [threejs-ops](https://github.com/0xDarkMatter/claude-mods/tree/main/skills/threejs-ops) (MIT, browser, numbers below); [procedural realism](https://www.skillsdirectory.com/skills/dogum-procedural-realism) (stills, first part only); [rrender](https://github.com/lenroe/rrender); [Claude of Duty](https://genex.games/claude-of-duty) (a whole shooter from code). Not readable: the X guide "looks like Unreal Engine" (refused, not tried again). Told in our words.

## 1. How the example's ship is built (`src/ships.cpp`, `src/mesh.cpp`)
| Step | What the code does |
|---|---|
| dark body first | a few cross sections along the length, joined smoothly, all in DARK gunmetal: every gap between plates later shows it |
| plates on top | the body is a function "place at u, v"; a plate is a patch of it lifted 5 cm, 10 cm thick, slanted joints, 3 percent gap, **edges bevelled and marked in the vertex data** |
| dressing | on every plate by chance: 36 % stepped sub-plates, 20 % hatch with a dark gasket and bolt, 16 % louvres, 16 % machinery, 12 % pipes with clamps; bolts all 21 cm along the rims |
| big parts | engine blocks with a gaping intake and vanes, wings in two pieces with a lit hinge, guns, tubes, heat vents: the OUTLINE is broken everywhere |
| size | 15 m, details down to 2 cm; one seed, so always the same ship |

## 2. How it is painted (`shaders/materials.glsl`, no pictures)
Position in the ship's own space, in metres -> squares split up to 5 times into rectangles, each with its own shade (.70 to 1.22), shine and slight tilt; seam dark and bent; bare metal where the marked edge + noise is high; dirt drawn out along the flight direction and in the seams; rivets along joints; scorch at engines. Detail gets wider and fades with distance, else it flickers. Real paint is DARK: the hero's white is only .24 bright, light does the rest.

## 3. Light before surface
- ONE hard light with a direction, 10 to 13 degrees high or from the side, never from behind the camera; the only fill is the sky or the neon, weak. Moving the light did more than any texture (procedural realism; space battle says the same).
- One film curve at the very end. Fog has the colour of the horizon and gets the shadow too.
- Night: black stays black; small lamps far brighter than white; each lamp also colours what stands beside it.

## 4. The browser version (numbers to start with, from threejs-ops; measure in the game)
| Thing | Start |
|---|---|
| shadow | box fitted to the view, 2048 to 4096, soft at a distance, sharp at the foot (8 looks to find, 16 to soften, 10 on low), every other picture |
| sky or neon as light | worked out once, sun taken out, brightest value capped at 6 |
| order | scene in high range -> dark corners and air at half size -> glow in 6 halvings, .065 -> exposure that adapts in 1.5 s -> film curve -> vignette .3 -> edges -> sharpen .3 -> grain .02 |
| materials | **bake once at start on the card** into 1024 pictures (colour; dark corners, rough, metal; height), bottom up: metal, primer, paint, chips, scratches, rust runs, grime; then cheap to draw |
| rough / metal | rust .77 to .97 / 0 to .35; brushed metal .2 to .5 / 1; rubber .75 to .9 / 0; paint .4 to .7 / 0, bare spots .92 |
| edge wear | from the bend of the surface, kept in the vertex |
| draw calls | 100 to 150 in all: one mesh per material, copies from 50 on as instances |
| too slow | average of 45 pictures; above 21.5 ms one step down, below 17.4 ms one up. **Ours: on a computer give up passes, not sharpness (owner, 28 Dec)** |

## 5. The loop, for every look job (goes into each brief)
1. The example's picture and our picture side by side. Compare in this order: camera distance, size of the hero, outline, light, then surface.
2. One still at real play size. Small draft first; the worker opens its own picture and names three things that look computer made.
3. Repair, twice more. Then a judge who did not build it.
4. Only then movement with weight, then the twelve passes ([17](17-twelve-passes.md)), each one seen.
5. Films may take 3 seconds a picture, we have 16 thousandths: bake what never moves (section 4), or path trace it once and keep the pictures (Crumb Robbery's train).

## 6. Who gets what
Nightrun ships: 1 and 2 in full (`film/plated-ships.js`, in work). Nightrun flight: 3 (in work). Overdrive: 3 and 4; its bricks keep clean plastic, no plates, no dirt. Nebula: 1 and 2 on the owner's ship portraits. Tables (Crumb, Rumpus, Dome, Pancake): path traced once, section 5.5.
Back to [3D look](README.md).
