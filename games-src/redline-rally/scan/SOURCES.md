# Scanned people, plants, grounds and sky of the night look
| source | page | licence | used for | changed how |
|---|---|---|---|---|
| Rocketbox avatar library: Male_Adult_01, 02, 03, 06, 08, 12, 16, 18; Wood_Male_01; Business_Male_03; Female_Adult_01, 04, 07, 12, 13, 17 | github.com/microsoft/Microsoft-Rocketbox | MIT, (c) 2020 Microsoft; text in LICENSE-people-library.txt | people at the rail and in the stands | three moments of a recorded movement each (crowd.py; five who watch are posed as in people.py), seen from 8 sides, own colour, direction and dark corners in one sheet; some clothes dyed in the browser |
| The same library, recorded movements: m_cheer_03, m_cheer_04, m_claphands_01, m_claphands_02, m_wave_02, f_cheer_02, f_cheer_05, f_claphands_01, f_claphands_02, f_wave_02 | same page | MIT, as above | how the people cheer, clap and wave | three moments of each |
| The same library: Male_Adult_01 | same page | MIT, as above | the driver in every car, `src/driver3d.js` | seated, hands on the wheel, folds added, 2,300 triangles, by driver.py; helmet by code |
| tree_small_02, island_tree_02, fir_sapling_medium, pine_sapling_small, grass_bermuda_01, nettle_plant (models) | https://polyhaven.com/a/ + name | CC0 1.0 | trees, bushes, tufts | one view each by plants.py |
| grass_ground, grass_path_2, asphalt_track, worn_asphalt, rusty_painted_metal | https://polyhaven.com/a/ + name | CC0 1.0 | grass, gravel beside the road, road, painted boards | 2k originals to 1024, large spots evened out, by pack.py |
| kloppenheim_07_puresky | https://polyhaven.com/a/kloppenheim_07_puresky | CC0 1.0 | clouds of the night sky | upper half, 2048 x 512 |

CC0: https://polyhaven.com/license , sale allowed, no credit needed, given anyway. No logos and no names on any of them seen on the sheet proof/live/people-2.jpg.
Make again: crowd.py (16 people), driver.py, plants.py with a Python that has bpy 5.x and OpenImageIO, then pack.py; build.py joins data/ into models/scan3d.js when RR_MODELS is set (orch/pages/renew-red.py).
