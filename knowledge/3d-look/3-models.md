# 3. Models by code
## The toolbox (150 lines carry a whole city)
| Tool | Makes |
|---|---|
| `box`, `roundBox` (edges rounded, points dense near the corners) | nearly everything; ROUNDED edges catch the light, sharp ones look like a computer |
| `tube` | pipes, poles, cables, legs |
| `lathe` (profile turned round an axis, material per ring) | wheels, lamps, bins, hydrants, nozzles, umbrellas, a body |
| `sphere` | heads, bags, lights |
| `grid` (points by a function, material per cell, soft normals up to a crease angle) | car bodies, cabins, anything smooth |
| `append` | parts into one |
Units are metres; one material number per triangle; uv in metres, so patterns have the right size everywhere.
## Build from few numbers
**A car = about 20 numbers** (length, width, height of belt, bonnet, boot, roof, where windscreen and rear window stand, wheels, panes). One loft for the body, one for the cabin; 8 number sets = saloon, old saloon, hatchback, estate, van, pick-up, wedge, bus. Another colour, seed and dirt makes thousands.
**A house = a style row** (width of a bay, floor height, share of glass, depth of the window, wall, pane) + footprint (square, cut corners, cross) + 1 to 5 tiers that get narrower. 5 styles x 44 houses x 4 turns x tint = nobody sees a repeat.
**For us:** 6 raccoons, 7 pancakes, 40 buildings: one builder and a table row each, not 40 builders.
## What makes it look real: the second layer
On every wall: sills, frames, one air conditioner in six windows, pipes with brackets, fire stairs, balconies, awnings, shutters half down. On every roof: fans, ducts, aerials, water tower. On the street every 2 to 5 m something: bin, hydrant, newspaper box, bags, crates, bus stop. On the hero: wipers, handles, mirrors, cables, a cooling box, two bent aerials, a driver with a cap at the wheel.
Rule of thumb of the example: **shape, then structure, then clutter, then dirt.** We often stop after shape.
## Text without pictures
Letters as strokes on a 4 x 6 grid (26 letters, 10 figures in one small table); the shader takes the distance to the stroke: neon tubes, signs, plates, sharp at any size. In our games: invented words only, never a number that could be read as a game number.
## Chance with a seed
`rng(seed)`: `chance(0.16)`, `range(a, b)`, `below(n)`. Same seed, same city. Colours come from a small palette (9 lights, 11 paints), never from the whole colour wheel.
## Many things, little memory
Every thing is built once and placed many times (`instances`: place, seed, colour, a few numbers). 280,000 things in the example share about 100 shapes. In the page: `InstancedMesh`, and everything still goes into the kept picture.
