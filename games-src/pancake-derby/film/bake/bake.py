"""bake.py job out ...: frames go to `out`, never into the repo.
 set tall|wide out sun|shade [samples percent]   the table with and without the sun (the page shows the shade picture where a shadow falls)
 racers out i/n [samples]      every racer in every pose, seen from 33 and 42 degrees
 props out [samples]           dice, shaker, napkin, card
 shadows out                   outlines as the sun sees them"""
import sys, os, time, json, math, food as F, bpy, kit, scene, figs, numpy as np, mats as M
from mathutils import Vector, Matrix
job, T0, sc = sys.argv[1], time.time(), None; PX, D = 170, 13.; VIEW = (33, 42); POSES = ['stand', 'run1', 'run2', 'up', 'load', 'car1', 'car2', 'ride', 'whee']; kit.reset()
def shoot(p): r = bpy.context.scene.render; r.filepath = p; bpy.ops.render.render(write_still=True)
def studio(floor='#b98a55'):   # the light of the table and what it throws back, but nothing of it in the picture
    S = type('S', (), {})(); S.tall = True; w = bpy.context.scene.world = bpy.data.worlds.new('w'); w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (.42, .55, .85, 1); b.inputs[1].default_value = .13; scene.light(S)
    k = kit.Kit(); k.box(0, -.05, 0, 60, .1, 60, F.soft(floor, 0, .9), b=0); o = k.obj('floor'); o.visible_camera = False
    cam = bpy.data.cameras.new('c'); o = kit.link(bpy.data.objects.new('c', cam)); bpy.context.scene.camera = o; cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; return S, cam, o
def aim(cam, o, deg, W, H, ax, ay):   # the point (0,0,0) lies at ax, ay of a picture W x H, PX points a unit
    a = math.radians(deg); o.location = (0, D * math.sin(a), D * math.cos(a)); o.rotation_euler = (-a, 0, 0); cam.lens = 36 * PX * D / W; cam.shift_x = (W / 2 - ax) / W; cam.shift_y = (ay - H / 2) / W; r = bpy.context.scene.render; r.resolution_x, r.resolution_y = W, H
def words(s, size, depth, mat, par, m):   # thick piped letters
    p = '/tmp/pd-lilita.ttf'; F.font(20); c = bpy.data.curves.new('t', 'FONT'); c.font = bpy.data.fonts.load(p, check_existing=True); c.body = s; c.size = size; c.extrude = depth; c.bevel_depth = depth * .8; c.bevel_resolution = 3; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.materials.append(mat); o = kit.link(bpy.data.objects.new('t', c), par); o.matrix_local = m; return o
def drop(root):
    for o in list(root.children_recursive) + [root]: bpy.data.objects.remove(o)
if job == 'set':
    tall = sys.argv[2] == 'tall'; out = sys.argv[3]; sun = sys.argv[4] == 'sun'; os.makedirs(out, exist_ok=True); S = scene.build(tall); P = S.P; scene.setup(int(sys.argv[5]) if len(sys.argv) > 5 else 80, True, int(sys.argv[6]) if len(sys.argv) > 6 else 100); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = [int(v * P['px']) for v in P['size']]; S.sun.hide_render = not sun
    if len(sys.argv) > 7: a = [float(q) for q in sys.argv[7].split(',')]; r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a
    json.dump(dict(cam=S.cam, pos=[[round(v, 4) for v in S.pos(s)] for s in range(17)], rx=P['rx'], rz=P['rz'], top=scene.TOP, sun=list(scene.SUN), cup=scene.cup_at(tall), first=scene.pile_at(P, tall, 'first'), last=scene.pile_at(P, tall, 'last'), out=[scene.out_at(tall, i) for i in range(6)], steam=S.steam), open(f"{out}/{sys.argv[2]}.json", 'w')); shoot(f"{out}/{sys.argv[2]}-{sys.argv[4]}{sys.argv[8] if len(sys.argv) > 8 else ''}.png")
if job == 'racers':
    out = sys.argv[2]; i, n = map(int, sys.argv[3].split('/')); os.makedirs(out, exist_ok=True); S, cam, o = studio(); scene.setup(int(sys.argv[4]) if len(sys.argv) > 4 else 48); lid = kit.Kit(); lid.lathe(0, figs.H * .93 + .01, 0, [(0, 0), (.45, 0), (.62, .03), (.665, .15), (.665, .30), (.6, .45), (0, .47)], F.soft('#d8a060', .2), n=48); lid = lid.obj('lid'); lid.visible_camera = False   # whoever lies on top throws shade and hides the sky
    jobs = [(w, p) for w in range(7) for p in POSES][i::n]; only = sys.argv[5].split(',') if len(sys.argv) > 5 else None; bpy.data.objects['floor']
    for w, p in jobs:
        if only and p not in only and str(w) not in only: continue
        t = time.time(); root = figs.make(figs.WHO[w], p); lid.hide_render = p not in ('load', 'car1', 'car2'); lid.location = (0, .30 if p[:3] == 'car' else 0, 0)
        for v in VIEW:
            f = f'{out}/r{w}-{p}-{v}.png'
            if os.path.exists(f) and not only: continue
            aim(cam, o, v, 400, 420, 200, 330); shoot(f)
        drop(root); print(w, p, round(time.time() - t, 1), flush=True)
if job == 'props':
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); S, cam, o = studio('#d8c8ac'); scene.setup(int(sys.argv[3]) if len(sys.argv) > 3 else 40); aim(cam, o, 37, 260, 240, 130, 160); ink = F.soft('#2a1006', 0, .35, .4, 0)
    COL = ['#6f8fe8', '#a9c94a', '#ff8494', '#ffd23f', '#b57ae0']; ED = .56
    def cube(d, n, light):
        root = kit.empty(); k = kit.Kit(); v, f = kit._ico(5); q = np.sign(v) * np.abs(v) ** .22; q = q / np.abs(q).max(); q = q * (1 + .012 * kit.noise(v * 14))[:, None] * ED / 2; col = COL[d] if d < 5 else ('#fbe7ba' if light else '#6a3b1e'); k.raw(q, f, F.soft(col, .35, .55, .15, .7, 60)); k.obj('c', root); m = ink if d < 5 or light else F.soft('#fff1d8', 0, .35, .4, 0); h = ED / 2 * .985
        words(str(n), .56, .012, m, root, Matrix.Translation((0, h, .015)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); words(str(n), .56, .012, m, root, Matrix.Translation((0, -.015, h))); words(str(n % 3 + 1), .56, .012, m, root, Matrix.Translation((h, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')); words(str(n % 3 + 1), .56, .012, m, root, Matrix.Translation((-h, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Y')); words(str((n + 1) % 3 + 1), .56, .012, m, root, Matrix.Translation((0, -h, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); words(str((n + 1) % 3 + 1), .56, .012, m, root, Matrix.Translation((0, 0, -h)) @ Matrix.Rotation(math.pi, 4, 'Y')); return root
    for d in range(7):
        for n in (1, 2, 3):
            r = cube(min(d, 5), n, d == 6); r.location = (0, ED / 2, 0); r.rotation_euler = (0, .22, 0); shoot(f'{out}/d{d}-{n}.png')
            if n == 1 and d < 6:
                for t in range(5): r.location = (0, ED / 2 + .1, 0); r.rotation_euler = (t * 1.9 + .6, t * 1.1 + .4, t * 2.3 + .5); shoot(f'{out}/t{d}-{t}.png')
            drop(r)
    k = kit.Kit(); s = .95; c = F.china('#f3e7d0', .5); red = F.china('#b8321f', .2); k.lathe(0, 0, 0, [(a * s, b * s) for a, b in ((0, 0), (.33, 0), (.36, .04), (.20, .13), (.15, .22), (.24, .32), (.42, .46), (.50, .68), (.52, .96), (.50, .985), (.475, .96), (.45, .70), (.36, .52), (.0, .42))], c, n=80)
    for y, r0 in ((.60, .478), (.86, .515)): k.ring(0, y * s, 0, r0 * s, .022 * s, red, (math.pi / 2, 0, 0), n=80, k=10)
    r = kit.empty(); k.obj('cup', r); aim(cam, o, 37, 300, 320, 150, 260); shoot(f'{out}/cup.png'); drop(r)
    aim(cam, o, 37, 280, 220, 140, 110); r = kit.empty(); wh = M.cloth('#f6f1e6', 55); k = kit.Kit()   # napkin: a square of cloth folded twice, sewn edge
    for i, (w, y) in enumerate(((1.02, .02), (.99, .052), (.965, .083))):
        n = 60; u = np.linspace(-1, 1, n); A, B = np.meshgrid(u, u); A, B = A.ravel(), B.ravel(); e = np.maximum(np.abs(A), np.abs(B)); Y = y + .016 * np.sqrt(np.clip(1 - e ** 8, 0, 1)) + .010 * kit.noise(np.c_[A * 2 + i * 5, B * 2, 0 * A]); X, Z = A * w / 2 * (1 + .012 * kit.noise(np.c_[B * 3, B * 0 + i, B * 0])), B * w / 2 * (1 + .012 * kit.noise(np.c_[A * 3, A * 0 + i, A * 0 + 4])); k.raw(np.c_[X, Y, Z], [(j * n + q, (j + 1) * n + q, (j + 1) * n + q + 1, j * n + q + 1) for j in range(n - 1) for q in range(n - 1)], wh); k.raw(np.r_[np.c_[X, Y, Z][[*range(n)]], np.c_[X, Y * 0, Z][[*range(n)]]], [(q, q + 1, q + 1 + n, q + n) for q in range(n - 1)], wh); E = [(n - 1) * n + q for q in range(n)]; k.raw(np.r_[np.c_[X, Y, Z][E], np.c_[X, Y * 0, Z][E]], [(q, q + n, q + 1 + n, q + 1) for q in range(n - 1)], wh)
    k.tube([(x * .43, .112, z * .43) for x, z in ((-1, -1), (0, -1.0), (1, -1), (1, 0), (1, 1), (0, 1.0), (-1, 1), (-1, 0), (-1, -1))], .008, M.cloth('#ffffff', 90), 8, 10); cl = k.obj('nap', r); shoot(f'{out}/nap.png'); cl.visible_camera = False
    ic = F.soft('#fffdf6', .3, .3, .5, 0)
    a = kit.empty(); k = kit.Kit(); F.puddle(k, 0, .10, .0, .40, .05, F.sauce('#a04408', .5), 3, 1.05, .26); F.puddle(k, .36, .10, -.34, .07, .035, F.sauce('#a04408', .5), 5); k.obj('s', a); words('+1', .50, .022, ic, a, Matrix.Translation((0, .165, .02)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); shoot(f'{out}/syrup.png'); drop(a)
    a = kit.empty(); k = kit.Kit(); F.crumbs(k, 95, lambda q: (q.uniform(-.43, .43), q.uniform(-.43, .43), .10), 3, (.02, .07)); k.obj('s', a); words('\u22121', .50, .022, ic, a, Matrix.Translation((0, .165, .02)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); shoot(f'{out}/crumbs.png'); drop(a); drop(r)
    r = kit.empty(); k = kit.Kit(); pa = M.paper('#fbf6ea'); k.box(0, .02, 0, .74, .03, .92, pa, b=.012); k.obj('card', r); g = kit.Kit(); [g.box(x, .037, z, w, .004, d, F.soft('#6d6a66', 0, .8), b=0) for x, z, w, d in ((0, -.38, .62, .02), (0, .38, .62, .02), (-.30, 0, .02, .78), (.30, 0, .02, .78))]; g.can(0, .037, 0, .17, .17, .004, F.soft('#6d6a66', 0, .8), n=40, b=0); g.can(0, .040, 0, .12, .12, .004, F.soft('#fbf6ea', 0, .8), n=40, b=0); g.obj('m', r); shoot(f'{out}/card.png')
if job == 'shadows':   # flat outlines from the direction of the sun, 60 points a unit
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); S, cam, o = studio(); bpy.data.objects['floor'].hide_render = True; scene.setup(6, False); cam.type = 'ORTHO'; W, H, ax, ay, px = 150, 150, 75, 105, 60; cam.ortho_scale = W / px; s = scene.SUN; b = Vector((0, 1, 0)).cross(s).normalized(); u = s.cross(b); m = Matrix((b, u, s)).transposed(); o.matrix_local = Matrix.Translation(s * 12 + b * ((W / 2 - ax) / px) + u * ((ay - H / 2) / px)) @ m.to_4x4(); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = W, H
    json.dump(dict(b=list(b), u=list(u), ax=ax, ay=ay, px=px, W=W, H=H), open(f'{out}/shadow.json', 'w'))
    for w in (0, 5):
        for p in POSES: root = figs.make(figs.WHO[w], p); shoot(f'{out}/s{w}-{p}.png'); drop(root)
    k = kit.Kit(); k.lathe(0, 0, 0, [(.33, 0), (.2, .13), (.42, .46), (.50, .94)], F.soft('#ffffff'), n=40); root = kit.empty(); k.obj('c', root); shoot(f'{out}/s-cup.png'); drop(root); k = kit.Kit(); k.box(0, .28, 0, .56, .56, .56, F.soft('#ffffff')); root = kit.empty(); k.obj('c', root); shoot(f'{out}/s-die.png')
print(job, 'done', round(time.time() - T0), flush=True)
