"""still.py tall|wide out.png samples percent [x0,x1,y0,y1 part]: a quick look at the set (figures: see figs.py)"""
import sys, time, food, bpy, kit, scene, json, os
which, out, sp, pc = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); t = time.time(); kit.reset(); S = scene.build(which == 'tall'); P = S.P; scene.setup(sp, True, pc); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = [int(v * P['px']) for v in P['size']]
if len(sys.argv) > 5 and sys.argv[5] != '-': a = [float(q) for q in sys.argv[5].split(',')]; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a
if len(sys.argv) > 6: import figs; figs.table(S, sys.argv[6])
print('built', time.time() - t); r.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('render', time.time() - t)
