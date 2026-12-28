"""play.py tall|wide N what out [percent samples i/n only]: the pictures of the playable table. N = places (engine and cars).
what: set | haze | front | liti | litr (lamps up inside, on the roofs) | figs (every pose, light i inside, r roof) | loot. Pack with playpack.py."""
import sys, os, time, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, kit, scene, cast, mats as M
from mathutils import Vector
import random
which, N, what, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; pc, sp = [int(v) for v in (sys.argv[5:7] + [100, 96][len(sys.argv[5:7]):])]; part, of = map(int, (sys.argv[7] if len(sys.argv) > 7 else '0/1').split('/')); only = sys.argv[8].split(',') if len(sys.argv) > 8 else None
tall = which == 'tall'; os.makedirs(out, exist_ok=True); T0 = time.time(); P = dict(scene.PLAN[which])
if tall:   # two cars in a row, the engine on top; seven places need a fourth terrace
    U = int(N > 6); X = [-1, 1, 1, -1, -1, 1, 1]; row = lambda i: 2 + U - (i // 2); P.update(up=U, size=(1080, 2204), pad=(220, 488), fov=math.degrees(2 * math.atan(math.tan(math.radians(10)) / (1080 / 804))), fit=[(-3.5, 0, 1), (3.5, 0, 1), (-3.4, 9.55 + 2.5 * U, -4 - 2 * U), (3.4, 9.55 + 2.5 * U, -4 - 2 * U)], C=[(1.72 * X[i], 2.5 * row(i), -2 * row(i)) for i in range(N)])
    if U: P.update(string=10., lamp=(-2.5, 11.25, -10.))
else: G = max(0, N - 5); P.update(long=G, gate=.85, pad=(95, 330), string=4.7, lamp=(-6.3 - 1.2 * G, 4.8, -6.5), fit=[(-9. - 1.7 * G, 0, 1), (9. + 1.7 * G, 0, 1), (-8.4, 5.6, 0), (8.4, 5.6, 0)], C=[(3.4 * i - 1.7 * (N - 1), 0, 0) for i in range(N)])
scene.PLAN[which] = P; C = P['C']; W, H = P['size']

STEP = [dict(face=1.05, ll=.9 * q, lr=-.85 * q, fl=-.9 if q > 0 else 1.1, fr=1.1 if q > 0 else -.9, el=.8, er=.8, rx=.12, tail=.1 * q) for q in (1, -1)]
POSE = dict(stand=dict(face=.3), run1=STEP[0], run2=STEP[1],
    climb1=dict(face=2.85, al=2.6, ar=1.8, ll=1.0, lr=-.05, el=.2, er=.7, tail=.25, rz=.05), climb2=dict(face=3.05, al=1.8, ar=2.6, ll=-.05, lr=1.0, el=.7, er=.2, tail=-.15, rz=-.05),
    duck=dict(face=.5, sy=.8, nod=.35, fl=.9, fr=.9, al=.3), cheer=dict(face=.15, al=2.6, ar=2.6, el=.15, er=.15, wide=1.25, ll=.4, tail=.25),
    aim=dict(face=1.0, fr=1.5, er=0, al=.35, wide=.75, ll=.3, lr=-.3, gun=1), wind=dict(face=.5, pillow=1.05, ar=2.3, al=.6, rz=.10, wide=.75, ll=.35, sy=.95), swing=dict(face=1.0, pillow=1.05, fr=1.5, ar=.45, er=0, rz=-.16, sy=1.05, wide=1.2, ll=-.4, lr=.4),
    stars=dict(face=.2, sit=1, stars=1, al=.5, ar=.6, wide=.6, tilt=.16, tail=.1), ow=dict(face=-.3, al=1.7, ar=1.8, rz=.22, ll=.9, lr=.6, wide=1.5, hat=.10), eek=dict(face=.3, al=1.7, ar=1.7, wide=1.45, nod=-.08, hat=.06, rz=.05), sad=dict(face=.25, nod=.42, tilt=.1, al=.3, ar=.3, sy=.94, wide=.7))
BLOW = dict(face=1.15, fl=1.5, fr=1.5, el=.7, er=.7, sy=.95, wide=.5, own=1.28, ll=.3, lr=-.3); SHADE = ('stand', 'stars', 'bag', 'cherry', 'tin')
jobs = [(w, l, p) for w in cast.WHO for l in 'ir' for p in POSE if (w != 'cat' or l == 'i' and p in ('stand', 'run1', 'run2', 'eek', 'cheer')) and not (l == 'i' and p.startswith('climb'))]
if only: jobs = [j for j in jobs if '.'.join(j) in only]
n = math.ceil(len(jobs) / of); jobs = jobs[part * n:(part + 1) * n] if what == 'figs' else []
kit.reset(); figs = {w: cast.Fig(w) for w in sorted({j[0] for j in jobs})}; guns = {}
for w, f in figs.items():   # a toy that shoots corks
    if w in ('toots', 'cat'): continue
    j = guns[w] = kit.empty((0, -.03, .02), f.arms[1][2]); b = kit.Kit(); br = M.brass(); wd = M.wood('#7a4526', coat=.4); b.can(0, -.20, .05, .052, .052, .34, br, n=18); b.ring(0, -.36, .05, .055, .014, br, (math.pi / 2, 0, 0)); b.ring(0, -.10, .05, .055, .012, br, (math.pi / 2, 0, 0)); b.can(0, -.40, .05, .043, .036, .11, M.wood('#c89a62'), n=14); b.box(0, -.03, 0, .07, .12, .13, wd); b.obj('gun', j)
s = scene.build(tall); sc = bpy.context.scene; r = sc.render; scene.setup(sp, True, pc); r.resolution_x, r.resolution_y = W, H; json.dump(s.cam, open(f'{out}/cam.json', 'w')); json.dump(C, open(f'{out}/C.json', 'w')); print('built', round(time.time() - T0), flush=True)
def shoot(name, exr=False): r.image_settings.file_format = 'OPEN_EXR' if exr else 'PNG'; r.filepath = f'{out}/{name}'; t = time.time(); bpy.ops.render.render(write_still=True); print(which, name, round(time.time() - t, 1), flush=True)
def proj(p): c = s.cam; d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * c[a][i] for i in range(3)); z = -q('z'); return W / 2 + q('x') / z / c['h'] * H / 2, H / 2 - q('y') / z / c['h'] * H / 2
def border(b): r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = b[0] / W, b[2] / W, 1 - b[3] / H, 1 - b[1] / H
def meshes(): return [o for o in sc.objects if o.type == 'MESH']

if what == 'set': shoot('set', True)
if what == 'liti':
    for o in s.lamps: o.data.energy *= 5
    shoot('liti', True)
if what == 'litr':
    for i, c in enumerate(C):
        l = bpy.data.lights.new('roof', 'SPOT'); l.color = (1, .72, .42); l.energy = 420; l.spot_size = 1.15; l.spot_blend = .6; l.shadow_soft_size = .15; o = kit.link(bpy.data.objects.new('roof', l)); p = Vector((c[0] + (0 if i else .72), c[1] + 4.3, c[2] + 1.3)); o.location = p; o.rotation_euler = (p - Vector((p.x, c[1] + 2.2, c[2]))).to_track_quat('Z', 'Y').to_euler()
    shoot('litr', True)
if what == 'haze':   # only the dust in the lamp light, everything else black: added to the set later
    bk = M.G('black'); mt = bk.done(bk.bsdf((0, 0, 0), 1., Specular_IOR_Level=0.))
    for o in s.grass: o.hide_render = True
    for o in sc.objects:
        if o.type == 'LIGHT' and o.name.split('.')[0] not in ('moon', 'post', 'head'): o.hide_render = True
    for q in meshes(): q.data.materials.clear(); q.data.materials.append(mt)
    g = M.G('dust'); v = g.X('ShaderNodeVolumeScatter', {0: (.8, .88, 1), 'Density': g.math('MULTIPLY', g.noise(k=.22, d=5), .030), 'Anisotropy': .35}); g.t.links.new(v, g.o.inputs[1]); k = kit.Kit(); k.box(0, 8, -9.6, 44, 26, 17, g.m, b=0); k.obj('air')
    sc.cycles.volume_step_rate = 2.; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; shoot('haze', True)
if what == 'passes':   # the same view, one step after the other: shapes, surfaces, small lamps, lens
    cl = M.G('clay'); cm = cl.done(cl.bsdf((.5, .5, .5), .8)); lamps = [o for o in sc.objects if o.type == 'LIGHT' and o.name.split('.')[0] in ('bulb', 'post', 'head')]; sc.camera.data.dof.use_dof = False
    for o in lamps: o.hide_render = True
    sc.view_layers[0].material_override = cm; shoot('p1', True); sc.view_layers[0].material_override = None; shoot('p2', True)
    for o in lamps: o.hide_render = False
    shoot('p3', True)
if what == 'front':
    f = set(s.front)
    for o in meshes(): o.visible_camera = o in f
    shoot('front')

def loot(at):   # name -> its joint, standing on the ground of `at`
    G = lambda n, up=0: ex.setdefault(n, kit.empty((at[0], at[1] + up, at[2] + .29))); ex = {}; k = kit.Kit
    cast.bag(G('bag', .23), 1.15)
    b = k(); c = M.candy('#d8152f'); b.ball(0, .19, 0, .21, .19, .20, c); R = random.Random(4); su = M.paint('#fff6ea', .4, 0, 0)
    for i in range(46): a = R.uniform(0, 6.28); e = R.uniform(.35, 1.45); q = R.uniform(.010, .017); b.ball(.205 * math.sin(e) * math.cos(a), .19 + .188 * math.cos(e), .198 * math.sin(e) * math.sin(a), q, q, q, su, n=1)
    b.tube([(0, .36, 0), (.02, .47, 0), (.10, .60, -.01)], .015, M.wood('#5c6b2a'), 7); b.lump(.19, .575, 0, .12, .025, .06, M.flock(('#5a7d2c', '#7f9c3a', '#688c36')), .2, 2); b.obj('cherry', G('cherry'))
    b = k(); te = M.paint('#1f8a93', .22, .15, .1); cr = M.paint('#efe6cf', .3, 0, 0); br = M.brass(); b.lathe(0, 0, 0, [(.27, 0), (.29, .015), (.29, .24), (.28, .25)], te, n=44); b.lathe(0, 0, 0, [(.293, .085), (.293, .165)], cr, n=44); b.lathe(0, .235, 0, [(.305, 0), (.31, .03), (.30, .07), (.10, .10), (0, .105)], br, n=44); b.ball(0, .375, 0, .045, .045, .045, M.paint('#b33a2c', .2, 0, 0)); b.obj('tin', G('tin'))
    b = k(); b.can(0, 0, 0, .085, .068, .19, M.wood('#c89a62'), (0, 0, 1.57)); b.obj('cork', G('cork', .9))
    b = k(); ct = M.flock(('#d8d4cc', '#c9c5be', '#e4e0d8'), .5, 1.); [b.lump(x, y, 0, q, q, q, ct, .4, 4, 2.4) for x, y, q in ((0, 0, .19), (.17, .07, .14), (-.15, .09, .14), (.04, -.14, .12), (.07, .19, .12))]; b.obj('puff', G('puff', .9))
    b = k(); fe = M.cloth('#efe9da')
    for i in range(20):
        a = [R.uniform(-.55, .55), R.uniform(-.4, .4), R.uniform(-.25, .25)]; v = []; q = R.uniform(.05, .085)
        for j in range(9): u = j / 8; w = q * .42 * math.sin(u * 3.0 + .1); v += [(u * q * 2 - q, .4 * q * u * u, -w), (u * q * 2 - q, .4 * q * u * u + .012, 0), (u * q * 2 - q, .4 * q * u * u, w)]
        b.raw(v, [(3 * j + e, 3 * j + e + 1, 3 * j + e + 4, 3 * j + e + 3) for j in range(8) for e in (0, 1)], fe, kit.mat4(a, (R.uniform(-1, 1), R.uniform(0, 6), R.uniform(-1, 1))))
    b.obj('down', G('down', .9)); return ex

if what in ('figs', 'loot'):
    spot = dict(i=scene.place(P, 2, 0, 0), r=scene.place(P, 2, 1, 0)); ex = {l: loot(spot[l]) for l in 'ir'} if what == 'loot' else {}
    if ex: jobs = [(k, l, '') for l in 'ir' for k in ex[l] if not only or k + '.' + l in only]
    mine = {q for f in figs.values() for q in f.every()} | {q for l in ex.values() for e in l.values() for q in e.children}; base = [q for q in meshes() if q not in mine]; info = {}
    for o in s.grass + s.trees: o.hide_render = True
    def seen(M1, M2): [setattr(q, 'visible_camera', q in M1) for q in base]; [setattr(q, 'visible_camera', q in M2) for q in mine]
    def big(l): x, y = proj(spot[l]); k = 60 if tall else 50; k *= W / 1080 if tall else 2.2; return [max(0, int(x - 2.1 * k)), max(0, int(y - 2.6 * k)), min(W, int(x + 2.1 * k)), min(H, int(y + 1.0 * k))]
    if part == 0:
        for q in mine: q.hide_render = True
        for l in 'ir': seen(set(base), set()); border(big(l)); sc.cycles.samples = 24; shoot('without.' + l)
        json.dump({l: big(l) for l in 'ir'}, open(f'{out}/without.json', 'w'))
    for w, l, p in jobs:
        name = '.'.join(q for q in (w, l, p) if q); at = spot[l]
        if figs:
            q = BLOW if w == 'toots' and p == 'aim' else POSE[p]
            if p.startswith('climb'): at = (C[2][0] + 1.33, C[2][1] + 1.05, C[2][2] + 1.28)
            for o in mine: o.hide_render = False
            figs[w].wear(dict({k: v for k, v in q.items() if k != 'gun'}, x=at[0], y=at[1], z=at[2])); me = set(figs[w].every()); foot = at
            for o in mine: o.hide_render = o not in me or o.hide_render
            for o in guns[w].children if w in guns else (): o.hide_render = 'gun' not in q
            me = {o for o in me if not o.hide_render}
        else: me = set(ex[l][w].children); foot = (at[0], at[1] + (.9 if w in ('cork', 'puff', 'down') else 0), at[2] + .29); [setattr(o, 'hide_render', o not in me) for o in mine]
        bpy.context.view_layer.update(); inv = kit.ROOT.matrix_world.inverted(); pts = [proj(inv @ (q.matrix_world @ Vector(c))) for q in me for c in q.bound_box]; a = 5
        bx = [max(0, int(min(p[0] for p in pts)) - a), max(0, int(min(p[1] for p in pts)) - a), min(W, int(max(p[0] for p in pts)) + a), min(H, int(max(p[1] for p in pts)) + a)]; border(bx); seen(set(), me); sc.cycles.samples = sp; shoot(name); info[name] = dict(b=bx[:2], p=[round(v, 3) for v in foot], l=l)
        if (p or w) in SHADE and pc <= 100: seen(set(base), set()); border(big(l)); sc.cycles.samples = 24; shoot(name + '.with')
        json.dump(info, open(f'{out}/{what}{part}.json', 'w'))
print('all', round(time.time() - T0))
