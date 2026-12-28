import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, kit, scene
which, out, sp, pc = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); t = time.time(); kit.reset(); s = scene.build(which == 'tall'); W, H = s.P['size']; scene.setup(sp, True, pc); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = W, H
if len(sys.argv) > 5: a = [float(q) for q in sys.argv[5].split(',')]; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a
print('built', time.time() - t); r.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('render', time.time() - t)
