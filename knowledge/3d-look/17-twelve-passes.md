# 17. The twelve passes: from flat to real, with numbers (28 Dec)
**In one minute:** twelve techniques, one after the other, on the game that already exists. Light and film curve FIRST, because every later value is judged through them. The same three pictures after each pass. A pass nobody sees is wired wrong or too weak; a pass one sees first is too strong: halve it. Leave out what the place does not have.
**Where from:** the reel ["Make it realistic" tells an AI almost nothing](https://www.instagram.com/reel/DhVKMwOzeMP/) of 24 Dec (a desert race, one word at a time), as written down by two open projects, both MIT: [game-feel-spellbook](https://github.com/acar-murat/game-feel-spellbook) and [vibedgames, make-style](https://github.com/kyh/vibedgames). Both texts read here in full for this part, told in our words. The reel itself was not seen. It fits the pictures of the owner's shorts (canyon race, same words, page 12), but nobody has checked that it is the same film.

| # | Pass | What it does in the film | Start with | It works when |
|---|---|---|---|---|
| 1 | Film curve and light | ties it all together | one warm sun, cool sky fills the shadows, NO flat ambient light, one curve at the very end | light and shadow side differ in warmth, not only in brightness |
| 2 | Procedural noise | flat orange becomes sand | two colours of the place, 3 to 5 layers of noise, one large, one small | no surface is one colour, no repeat to be seen |
| 3 | Normal mapping | cracks in the boulders | ground .4 to .6, rock .8 to 1, painted metal .05 to .15 | low sun rakes over it, sheet metal still looks like sheet metal |
| 4 | Roughness map | parts chrome from rust | chrome .08 to .3, paint .28 to .5, rubber and sand .7 to .95 | materials can be told apart in a GREY picture |
| 5 | Ambient occlusion | darkens every gap | radius about half a figure's width, no more | gaps and wheel arches dark, open ground NOT, no halo |
| 6 | Soft sun shadow | puts cars on the ground | shadow camera as narrow as the view allows, softness 2 to 4 | nothing floats, edges stand still while one moves |
| 7 | Light through thin things | the flag glows from behind | strength .3 to .6, in the cloth's own colour | folds can still be seen |
| 8 | Planar mirror | shows the race twice | ONE flat sheet, half size; it draws the scene again | low angle mirrors, from above one sees the bed |
| 9 | Water caustics | light ripples over sunken rocks | two patterns at different speeds, only below the water line | fades with depth, stops in shadow |
| 10 | Rim light | traces every spike | .2 to .4, on figures, cars, props; NEVER on ground or walls | the hero stands off in the shade |
| 11 | Volumetric fog | buries the cliffs in dust | denser until the farthest landmark is half gone, no more | distance goes back in layers, something tall cuts a beam |
| 12 | Glow of light sources | now it burns | sources 2 to 6 times brighter than white, threshold 1, strength .3 to .4; a small lamp beside each large one | only sources and glints glow, the ground near a flame takes its colour |

**New against our page 12:** film curve first, not last. We tuned under one curve and changed it later: everything twice.

## What it hides from the player
- Warm light turns teal into green, rust hides paint. Look at every thing one must know by its colour in the FINAL picture: can one still name it? If not: less rust, then less coloured light, then stronger colours.
- Enemies and pick-ups must come out of the fog early enough to react.
- What one can bump into stays where it was: push out only what nobody reaches.

## When it is too slow, give up in this order
Points of the picture (1.5, then 1) > size of the mirror > fog steps, then plain fog > dark corners, with a soft spot under each figure instead > smoothing of edges and shadow size. Never the light and never the surfaces: they are cheap and make the look. (Ours, 28 Dec: do NOT shrink the picture on a computer with a strong card, the owner saw it at once.)

## Traps
| One sees | Cause |
|---|---|
| pattern swims over a moving car | noise in world space, must be in the car's own space |
| all grey and washed out | a second film curve, or the old ambient light is still there |
| shafts or shadows end at a line | the shadow box ends there |
| sky or water ignores fog and curve | its own shader works in screen colours |
| the world looks slower than before | real ground without blur or dust: check the feeling of speed again |
| boxes stay boxes | no light repairs an outline: break the edges or change the model |
| edges drawn several times, streaks | dark corners sampled too far away (our own fault, Overdrive 28 Dec): radius small |

## Measured against it, our games on 28 Dec (from page 15 and what we saw today)
Overdrive: we wrote "1 to 4, 8 and 11 are in" because they were in the CODE; the owner looked at 20:20 and saw none of the twelve: wet road everywhere, dark muddy cars, coarse picture, water like a floating road. **In the code does not count, only what a stranger sees.** Dry is the normal state; wet is a place's own weather, never a style for every street. Nebula: 5 and 10 came today; no caustics or thin things needed. Hoardbreakers: 12 strong, 5 came today, 7 (paper that glows) would fit best and is missing.
Back to [3D look](README.md), words: [12](12-words.md), what players see: [15](15-rules-met.md).
