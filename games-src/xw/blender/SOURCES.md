# Hulls and sheets
Own work, made by the scripts in this folder (`kit.py` parts, `ships.py` six ships, `make.py` build and bake, `pack.py` file for the page). No scan, no model and no picture of anyone else is in it.
Tool: Blender 5.3 as a Python package (`pip install bpy pillow`), outside the repo. Build: `./all.sh <python with bpy> <work folder> sheets` (1 minute; without `sheets` 10 s), then `python3 ../build.py`.
Result: `../media/hulls.bin`, put into the page by `../build.py`, read by `../film-hulls.js`. `?hulls=0` shows the ships before.
