"""look at the figures alone: sheet.py out.png samples percent who,who..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, kit, scene, cast, math, time
from mathutils import Vector, Matrix
t = time.time(); kit.reset(); ids = sys.argv[4].split(','); 
T = dict(hattie={}, dumpling=dict(pillow=1.1, ar=2.5, er=.1, wide=1.2, ll=.3), sackville=dict(bag=1., al=2.3, el=.4, wide=1.2), toots=dict(face=.7, own=1.1, fl=1.5, fr=1.5, el=.8, er=.8), lank=dict(sit=1, stars=1, wide=.6, tilt=.15), pip=dict(ll=.8, lr=-.8, fl=-1, fr=1.2, rx=.15, face=.8), cat=dict(wide=.75))
for i, id in enumerate(ids): f = cast.Fig(id); f.wear(dict(dict(face=.3), **T[id], x=(i - (len(ids) - 1) / 2) * 1.35))
b = kit.Kit(); import mats as M; b.box(0, -.05, 0, 14, .1, 9, M.wood('#8f5f33')); b.box(0, 3, -4, 30, 12, .1, M.paint('#26324a', .9, 0, .1, .4)); b.obj()
def area(p, size, e, col): l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = e; l.color = col; o = kit.link(bpy.data.objects.new('a', l)); o.location = p; o.rotation_euler = (Vector(p) - Vector((0, .6, 0))).to_track_quat('Z', 'Y').to_euler()
area((-4, 5, 5), 2, 420, (1, .85, .68)); area((3, 4, -3), 1, 260, (.6, .75, 1)); area((6, 2, 6), 4, 90, (.6, .75, 1))
cam = bpy.data.cameras.new('c'); o = kit.link(bpy.data.objects.new('c', cam)); cam.lens = 85; n = len(ids); D = max(3.2, n * 3.05) * 1.05; o.location = (0, .75 + D * .2, D); o.rotation_euler = (-math.atan(.2), 0, 0); bpy.context.scene.camera = o; scene.setup(int(sys.argv[2]), True, int(sys.argv[3])); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = 330 * n, 480; r.filepath = sys.argv[1]; print('built', time.time() - t); bpy.ops.render.render(write_still=True); print(time.time() - t)
