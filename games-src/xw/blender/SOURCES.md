# Hulls and sheets
Own work, made by the scripts in this folder (`kit.py` parts, `ships.py` six ships, `make.py` build and bake, `pack.py` file for the page). No scan, no model and no picture of anyone else is in it.
Tool: Blender 5.3 as a Python package (`pip install bpy pillow`), outside the repo. Build: `./all.sh <python with bpy> <work folder> sheets` (1 minute; without `sheets` 10 s), then `python3 ../build.py`.
Result: `../media/hulls.bin`, put into the page by `../build.py`, read by `../film-hulls.js`. `?hulls=0` shows the ships before.
# Fire
`fire.py`: own gas solver (numpy, scipy), nothing from outside; the gas solver inside bpy 5.3.1 stops with an error (`LevelsetGrid has no attribute setConst`). Result: `../media/fire.bin` (12 moments, 80 KB), read by `../film-blast.js`. `?fire=0` shows the blast before.
