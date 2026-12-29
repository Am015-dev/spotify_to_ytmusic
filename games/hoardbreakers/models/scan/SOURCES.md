# What lies here and where it is from
| Files | From | Licence | What was changed |
|---|---|---|---|
| `rock-c.webp`, `rock-n.webp` | "Rock Face 03", Poly Haven, photographs Dario Barresi, processing Rico Cilliers, https://polyhaven.com/a/rock_face_03 | CC0 (https://polyhaven.com/license): may be sold, no naming needed | 1k files; the dark corners multiplied into the colour; height put into the blue of the shape picture; saved as webp |
| all others: `<figure>.bin`, `-c -n -o -stand -strike .webp` | our own: modelled by numbers in `../blender/figures.py` after our own drawings (`src/heroes.js`, `src/monsters.js`), Blender 5 (bpy); the grain of cloth, leather and hide from the two scans in the next line | ours, scans CC0 | no shape taken from a scan, a library or another game |
| `../blender/tex/rough_linen.webp`, `../blender/tex/brown_leather.webp` (only used while rendering) | "Rough Linen", photographs colormass, processing Rico Cilliers, https://polyhaven.com/a/rough_linen; "Brown Leather", Rob Tuytel, https://polyhaven.com/a/brown_leather | CC0 (https://polyhaven.com/license) | 1k height and roughness put into one webp each |
| `*-prop.webp` | our own: things on the tiles, modelled by numbers in `../blender/props.py` after our own drawings (`src/things.js`, `src/tiles.js`) | ours | nothing taken from a scan, a library or another game |

New figure or change: `python make.py <figure> <work folder>`, `python pack.py <work folder> <figure>`, then `proof/live/page.py`.
