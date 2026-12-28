# 4. Materials (`code/materials.glsl`, seen in `code/demo.html`)
## One surface has two skins
`N, base, rough, metal` = the dry thing. `Nc, coat, coatRough` = water, varnish or glass on top, with bumps of its own. Wetness is only the second skin, so every material can be rained on.
| | rough below | skin | roughness of the skin |
|---|---|---|---|
| paint, clean | 0.42 | 1.0 | 0.06 |
| stain, rust | 0.62, 0.86 | 1.0, 0.45 | 0.16, 0.24 |
| wet asphalt | 0.72 to 0.90 | 2.2 | 0.11 to 0.19 |
| puddle | same | 2.2 | 0.025 |
| concrete, brick, wet | 0.85 | 0.55 to 0.95 | 0.27 upright, 0.12 lying |
| window glass | 0.60 | 1.0 | 0.03 |
| chrome | 0.14, pits 0.80 | 0.5 | 0.08 |
| rubber | 0.80 | 0.6 | 0.25 |
**Things that lie flat are wetter and shinier than things that stand.** Base colours are dark: asphalt 0.03 to 0.07, concrete 0.27, even "white" 0.62 to 0.72. Bright colours come from lamps.
## Noise in sizes
Always at least three: big (1.7 a metre: where), middle (7: edge), fine (46: grain), plus one stretched downwards (13 across, 1.1 down: drips). Add, compare with a limit, cut with a narrow `smoothstep`: hard edges between paint, primer and rust, soft for stains.
## Where dirt sits
Low down, round the wheels, under sills, beside rivets, in the corners of panes. Each thing has its own amount (0.05 police, 0.27 taxi, up to 0.7 wrecks). One car in three has a door from another car. Panel gaps are lines 7 mm wide and nearly black.
## Rooms behind windows
`room()`: a box per window, no geometry. 40 to 65 % of the rooms are lit, offices by the floor, flats one by one; most warm, one in five cold, one in twenty pink. Curtains in a third, blinds in a third. Dust on the pane takes up to half of the light.
**For us:** doll's house windows, wagons, shop fronts, towers. Cheap enough for a phone.
## Neon and screens
Core nearly white, coloured halo, dark tube body, thin frame; one in ten flickers. Screens: four small shader pictures (rays, an eye, a striped sun over a grid, blocks), a ticker, a visible pixel grid near by.
## Rain rings, beads
`ringWave` twice with different sizes, only within 40 to 90 m. Beads only on the nearest things: they bend the second skin, colour stays.
## Traps
Patterns in screen space swim: always use place in metres. Fewer octaves in mirrors (3 instead of 5). Everything the eye reads (spaces, numbers) stays free of wear above 20 %.
