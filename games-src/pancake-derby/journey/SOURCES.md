# Free scans in the map of the journey (all CC0: use, change and sale allowed, https://polyhaven.com/license)
| what | page | what was changed |
|---|---|---|
| Worn table wood, 2K | https://polyhaven.com/a/wood_table_worn | darker, laid as the breakfast table (the same wood as the game's table) |
| Floor tiles, 1K | https://polyhaven.com/a/floor_tiles_06 | warmer, the kitchen floor |
| Cobbles, 1K | https://polyhaven.com/a/cobblestone_floor_08 | warmer, the market |
| Grass, 1K | https://polyhaven.com/a/leafy_grass | darker and greener, the fair |

The scans are not in the repo: `scene.py` expects `<scans>/{wood,tile,cobble,grass}_{diff,nor,rough}.jpg`. Everything else on the map, the dishes, the stages and the hand props are modelled in `scene.py`.
The players in their egg cups: `real/bake.cpp`, job `cooks <out> <samples> tall`. The golden pancake: Honey's painted figure, brighter, with the crown (`pack.py`).

Make it again: `python3 journey/layout.py`; `<venv with bpy>/bin/python journey/scene.py <scans> <out> tall|wide sun|night 24 2`, `dishes|things|stage-<place> sun 48 3` (stage-fair night); `python3 journey/pack.py <out> <cooks>`.
