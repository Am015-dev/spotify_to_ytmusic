"""cards.py out: every robber in the six deeds, the guard in two, in a small photo tent; alpha."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, kit, scene, cast, poses, mats as M
from mathutils import Vector
out = sys.argv[1]; os.makedirs(out, exist_ok=True); kit.reset(); t = time.time(); F = {w: cast.Fig(w) for w in cast.WHO}
def area(p, size, e, col): l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = e; l.color = col; o = kit.link(bpy.data.objects.new('a', l)); o.location = p; o.rotation_euler = (Vector(p) - Vector((0, .6, 0))).to_track_quat('Z', 'Y').to_euler()
area((-4, 5, 5), 2.5, 620, (1, .90, .78)); area((3, 4, -3), 1, 260, (.7, .8, 1)); area((5, 2, 6), 5, 260, (1, .93, .85)); k = kit.Kit(); br = M.brass()
for q in (-.16, .16): k.can(q, 1, -.42, .02, .02, 3.6, br, n=8)
for i in range(13): k.can(0, -.6 + i * .27, -.42, .016, .016, .32, br, (0, 0, math.pi / 2), 8)
lad = k.obj(); cam = bpy.data.cameras.new('c'); o = kit.link(bpy.data.objects.new('c', cam)); cam.lens = 100; o.location = (0, .78 + 6.4 * .16, 6.4); o.rotation_euler = (-math.atan(.16), 0, 0); sc = bpy.context.scene; sc.camera = o; scene.setup(48); r = sc.render; r.resolution_x = r.resolution_y = 380
D = poses.cards(); jobs = [(w, d, D[d]) for w in cast.WHO if w != 'cat' for d in D] + [('cat', 'stand', dict(face=.35)), ('cat', 'run', dict(D['run'], y=.05))]
for w, d, q in jobs:
    for x, f in F.items():
        for e in f.every(): e.hide_render = x != w
    F[w].wear(q); lad.hide_render = d != 'climb'; o.location.x = {'bonk': .16, 'grab': -.1}.get(d, 0) + (-.12 if w == 'sackville' else 0) + (.22 if w == 'toots' and d == 'stand' else 0); r.filepath = f'{out}/{w}_{d}'; bpy.ops.render.render(write_still=True)
F['toots'].wear(dict(face=1.0, fl=1.4, fr=1.4, el=.8, er=.8, own=1.2, sy=1.05, wide=.5)); lad.hide_render = True
for x, f in F.items():
    for e in f.every(): e.hide_render = x != 'toots' or e.hide_render and x == 'toots' and e in list(f.props['bag'].children) + [f.props['pillow']]
F['toots'].wear(F['toots'].q); o.location.x = .3; r.filepath = f'{out}/toots_cork'; bpy.ops.render.render(write_still=True); print('cards', time.time() - t)
