"""still.py tall|wide geo out.png percent samples [x0,y0,x1,y1 in units]: the whole table with a few toys, for judging"""
import sys, time; from shelf import *
which, geo, out, pc, sp = sys.argv[1:4] + [int(q) for q in sys.argv[4:6]]; t = time.time(); s = build(which == 'tall', geo); setup(sp, pc); D = load(geo)
def put(n, x, z, k, ry=0.): o, d = toy(n, D[n], s.atlas, True, k); o.location = (x, ground(x, z), z); o.rotation_euler = (0, ry - x * .13, 0); return o
def man(n, x, z, ry=0., k=.95): o, d = toy(n, D[n], s.atlas, False, k); o.location = (x, ground(x, z), z); o.rotation_euler = (0, ry, 0); return o
for n, x, z in (('bigear', -1.55, -1.45), ('cabbages', 0, -1.75), ('brickoven', 1.55, -1.45), ('viewinn', -.82, -.1), ('swapshop', .72, -.1)): put(n, x, z, .84)
put('robot', 1.72, .95, .9, -.1); R = random.Random(3)
for i, (x, z) in enumerate(((-2.0, 1.0), (-1.55, 1.45), (-1.1, 1.15), (-.75, 1.7), (-.35, 1.25), (0, 1.8), (.3, 1.3), (.7, 1.75), (-1.75, .55), (.95, 1.25), (-.2, .9), (-2.1, .4))): man('m%d%s' % (i % 5, 'aabacaab'[i % 8]), x, z, R.uniform(-.5, .5))
[digit(s, i, n, s.font) for i, n in ((0, 3), (1, 4))]
for i, x in enumerate((-5.3, -2.9, -.5) if s.tall else (3.9, 5.75, 7.6)):
    g = small(s, i, s.atlas, x * 1.18); o, d = toy('q', D[('batteries', 'turnips', 'towerblock')[i]], s.atlas, True, .78 * .78); o.location = g['at']
print('built', round(time.time() - t, 1), flush=True); r = bpy.context.scene.render
if len(sys.argv) > 6: x0, y0, x1, y1 = [float(q) for q in sys.argv[6].split(',')]; b = s.V['box']; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = (x0 - b[0]) / (b[1] - b[0]), (x1 - b[0]) / (b[1] - b[0]); r.border_min_y, r.border_max_y = (y0 - b[2]) / (b[3] - b[2]), (y1 - b[2]) / (b[3] - b[2])
r.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('render', round(time.time() - t, 1))
