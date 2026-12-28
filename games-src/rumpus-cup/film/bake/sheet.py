"""sheet.py geo out ids: many figures side by side, small and quick, to look at scarf and outline"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, lampkit as L, table as T, importlib; tr = importlib.import_module('try'); geo, out, ids = sys.argv[1:4]; L.K.reset(); tr.setup(8, 100); T.lamps(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('lamp')]; T.light('AREA', 'k', (-9, 16, 16), (0, 0, 0), (1, .8, .6), 9000, 6.)
ids = ids.split(','); n = 11
for i, d in enumerate(ids): f = L.Fig(d, geo); f.scarf(('#f08a00', '#7d2fb0')); f.team(i % 2); f.pose(x=(i % n - n / 2 + .5) * 2.05, y=3.2 - (i // n) * 2.4, face=.5 if i % 2 else -.5, k=.9)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 23; o = L.link(bpy.data.objects.new('c', c)); o.location = (0, 1.2, 30); sc = bpy.context.scene; sc.camera = o; sc.render.resolution_x = 1650; sc.render.resolution_y = 740; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
