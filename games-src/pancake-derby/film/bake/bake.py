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
    out = sys.argv[2]; i, n = map(int, sys.argv[3].split('/')); os.makedirs(out, exist_ok=True); S, cam, o = studio(); scene.setup(int(sys.argv[4]) if len(sys.argv) > 4 else 48); lid = kit.Kit(); lid.lathe(0, figs.H * .94 + .01, 0, [(0, 0), (.45, 0), (.62, .03), (.665, .15), (.665, .30), (.6, .45), (0, .47)], F.soft('#d8a060', .2), n=48); lid = lid.obj('lid'); lid.visible_camera = False   # whoever lies on top throws shade and hides the sky
    jobs = [(w, p) for w in range(7) for p in POSES + ['face']][i::n]; only = sys.argv[5].split(',') if len(sys.argv) > 5 else None; bpy.data.objects['floor']
    for w, p in jobs:
        if only and p not in only and str(w) not in only: continue
        t = time.time(); root = figs.make(figs.WHO[w], p); lid.hide_render = p not in ('load', 'car1', 'car2'); lid.location = (0, .30 if p[:3] == 'car' else 0, 0)
        for v in VIEW[:1] if p == 'face' else VIEW:
            f = f'{out}/r{w}-{p}-{v}.png'
            if os.path.exists(f) and not only: continue
            aim(cam, o, v, 400, 420, 200, 330); shoot(f)
        drop(root); print(w, p, round(time.time() - t, 1), flush=True)
if job == 'props':
    ONLY = os.environ.get('NAPS')
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); S, cam, o = studio('#d8c8ac'); scene.setup(int(sys.argv[3]) if len(sys.argv) > 3 else 40); aim(cam, o, 37, 260, 240, 130, 160); ink = F.soft('#2a1006', 0, .35, .4, 0)
    COL = ['#6f8fe8', '#a9c94a', '#ff8494', '#ffd23f', '#b57ae0']; ED = .56
    def cube(d, n, light):
        root = kit.empty(); k = kit.Kit(); v, f = kit._ico(5); q = np.sign(v) * np.abs(v) ** .22; q = q / np.abs(q).max(); q = q * (1 + .012 * kit.noise(v * 14))[:, None] * ED / 2; col = COL[d] if d < 5 else ('#fbe7ba' if light else '#6a3b1e'); k.raw(q, f, F.soft(col, .35, .55, .15, .7, 60)); k.obj('c', root); m = ink if d < 5 or light else F.soft('#fff1d8', 0, .35, .4, 0); h = ED / 2 * .985
        words(str(n), .56, .012, m, root, Matrix.Translation((0, h, .015)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); words(str(n), .56, .012, m, root, Matrix.Translation((0, -.015, h))); words(str(n % 3 + 1), .56, .012, m, root, Matrix.Translation((h, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')); words(str(n % 3 + 1), .56, .012, m, root, Matrix.Translation((-h, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Y')); words(str((n + 1) % 3 + 1), .56, .012, m, root, Matrix.Translation((0, -h, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); words(str((n + 1) % 3 + 1), .56, .012, m, root, Matrix.Translation((0, 0, -h)) @ Matrix.Rotation(math.pi, 4, 'Y')); return root
    for d in range(0 if ONLY else 7):
        for n in (1, 2, 3):
            r = cube(min(d, 5), n, d == 6); r.location = (0, ED / 2, 0); r.rotation_euler = (0, .22, 0); shoot(f'{out}/d{d}-{n}.png')
            if n == 1 and d < 6:
                for t in range(5): r.location = (0, ED / 2 + .1, 0); r.rotation_euler = (t * 1.9 + .6, t * 1.1 + .4, t * 2.3 + .5); shoot(f'{out}/t{d}-{t}.png')
            drop(r)
    k = kit.Kit(); s = .95; c = F.china('#f3e7d0', .5); red = F.china('#b8321f', .2); k.lathe(0, 0, 0, [(a * s, b * s) for a, b in ((0, 0), (.33, 0), (.36, .04), (.20, .13), (.15, .22), (.24, .32), (.42, .46), (.50, .68), (.52, .96), (.50, .985), (.475, .96), (.45, .70), (.36, .52), (.0, .42))], c, n=80)
    for y, r0 in ((.60, .478), (.86, .515)): k.ring(0, y * s, 0, r0 * s, .022 * s, red, (math.pi / 2, 0, 0), n=80, k=10)
    r = kit.empty(); k.obj('cup', r); aim(cam, o, 37, 300, 320, 150, 260); shoot(f'{out}/cup.png'); drop(r)
    SEAT = [('Y', '#12908a'), ('D', '#e0601c'), ('B', '#4b4a78'), ('N', '#a8703a'), ('T', '#5f8fa8'), ('M', '#c03a34'), ('G', '#7f9426'), ('I', '#b8508c')]; ic = F.soft('#fffdf6', .3, .3, .5, 0); wh = M.cloth('#f7f0e0', 60); aim(cam, o, 37, 280, 260, 140, 150)
    g = M.G('icing'); big = g.done(g.X('ShaderNodeAddShader', {0: g.bsdf((.95, .93, .86), .3, Coat_Weight=.4), 1: g.X('ShaderNodeEmission', {0: (1, .93, .80), 1: .42})}))   # must be read at thumb size, also in the shade
    for i, (ch, col) in enumerate(SEAT):   # a cloth napkin folded twice, darker woven border, a paper flag with its owner; syrup or crumbs on it
        r = kit.empty(); k = kit.Kit(); cl = M.cloth(col, 60); wh = M.cloth('#' + ''.join('%02x' % int(int(col[q:q + 2], 16) * .62) for q in (1, 3, 5)), 60)
        for q, (w, d, y) in enumerate(((1.04, .80, .015), (1.0, .77, .050), (.97, .745, .085))):
            n = 70; u = np.linspace(-1, 1, n); A, B = np.meshgrid(u, u); A, B = A.ravel(), B.ravel(); e = np.maximum(np.abs(A), np.abs(B)); Y = y + .032 * np.sqrt(np.clip(1 - e ** 12, 0, 1)) + .050 * kit.noise(np.c_[A * 1.5 + q * 2, B * 1.3, 0 * A + 3 + i]) * (.5 + .5 * e); X = A * w / 2 * (1 - .03 * B * B); Z = B * d / 2 * (1 - .05 * A * A); P = np.c_[X, Y, Z]; rim = (np.maximum(np.abs(A), np.abs(B)) > .80) & (np.maximum(np.abs(A), np.abs(B)) < .90) & (q == 2)
            fs = [(a * n + b, (a + 1) * n + b, (a + 1) * n + b + 1, a * n + b + 1) for a in range(n - 1) for b in range(n - 1)]; k.raw(P, [f for f in fs if not rim[f[0]]], cl); (q == 2) and k.raw(P, [f for f in fs if rim[f[0]]], wh)
            for E in ([*range(n)], [(n - 1) * n + b for b in range(n)], [a * n for a in range(n)], [a * n + n - 1 for a in range(n)]): k.raw(np.r_[P[E], P[E] * (1, 0, 1)], [(b, b + 1, b + 1 + n, b + n) for b in range(n - 1)], cl)
        k.can(-.43, .33, -.33, .014, .014, .66, F.soft('#e2bd84', .1, .7), n=10, b=0); v = [(-.42 + .44 * u, .66 - .30 * t, -.33 + .035 * math.sin(u * 5)) for u in np.linspace(0, 1, 12) for t in (0, 1)]; k.raw(v, [(2 * a, 2 * a + 1, 2 * a + 3, 2 * a + 2) for a in range(11)], F.soft(col, .3, .7)); k.obj('nap', r); words(ch, .31, .006, ic, r, Matrix.Translation((-.20, .505, -.285)))
        for side in ('syrup', 'crumbs'):
            a = kit.empty(None or (0, 0, 0), r); k = kit.Kit()
            if side == 'syrup': F.puddle(k, .02, .115, .03, .33, .05, F.sauce('#8a3a08', .5), 3, 1.28, .20); F.puddle(k, .40, .115, -.22, .06, .035, F.sauce('#8a3a08', .5), 5); F.puddle(k, -.36, .115, .27, .05, .03, F.sauce('#8a3a08', .5), 6)
            else: F.crumbs(k, 64, lambda q: (lambda x, z: (x, z, .115) if abs(x - .05) > .37 or abs(z - .04) > .25 else (x, .33 if z > 0 else -.31, .115))(q.uniform(-.45, .45), q.uniform(-.34, .34)), 3 + i, (.018, .048))
            k.obj('s', a); words('+1' if side == 'syrup' else '\u22121', .66, .034, big, a, Matrix.Translation((.05, .20, .05)) @ Matrix.Rotation(-math.pi / 2 + .25, 4, 'X')); shoot(f'{out}/n{i}-{side}.png'); drop(a)
        drop(r); r = kit.empty(); k = kit.Kit(); k.box(0, .02, 0, .74, .035, .92, F.soft('#fbf3df', .1, .6), b=.012); k.box(0, .039, 0, .64, .006, .82, F.soft(col, .05, .55, .2, .1), b=.002); k.obj('card', r); words(ch, .62, .008, ic, r, Matrix.Translation((0, .046, .0)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); shoot(f'{out}/c{i}.png'); drop(r)
if job == 'shadows':   # flat outlines from the direction of the sun, 60 points a unit
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); S, cam, o = studio(); bpy.data.objects['floor'].hide_render = True; scene.setup(6, False); cam.type = 'ORTHO'; W, H, ax, ay, px = 150, 150, 75, 105, 60; cam.ortho_scale = W / px; s = scene.SUN; b = Vector((0, 1, 0)).cross(s).normalized(); u = s.cross(b); m = Matrix((b, u, s)).transposed(); o.matrix_local = Matrix.Translation(s * 12 + b * ((W / 2 - ax) / px) + u * ((ay - H / 2) / px)) @ m.to_4x4(); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = W, H
    json.dump(dict(b=list(b), u=list(u), ax=ax, ay=ay, px=px, W=W, H=H), open(f'{out}/shadow.json', 'w'))
    for w in (0, 5):
        for p in POSES: root = figs.make(figs.WHO[w], p); shoot(f'{out}/s{w}-{p}.png'); drop(root)
    k = kit.Kit(); k.lathe(0, 0, 0, [(.33, 0), (.2, .13), (.42, .46), (.50, .94)], F.soft('#ffffff'), n=40); root = kit.empty(); k.obj('c', root); shoot(f'{out}/s-cup.png'); drop(root); k = kit.Kit(); k.box(0, .28, 0, .56, .56, .56, F.soft('#ffffff')); root = kit.empty(); k.obj('c', root); shoot(f'{out}/s-die.png')
print(job, 'done', round(time.time() - T0), flush=True)
