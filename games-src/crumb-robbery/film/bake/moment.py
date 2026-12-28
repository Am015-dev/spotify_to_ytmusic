"""moment.py out i/n [percent samples]: the guard opens the door, everybody jumps to the roof. Phone size, 24 pictures a second, linear EXR of the part that moves."""
import sys, os, time, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, random, kit, scene, cast, poses, mats as M
from mathutils import Vector, Matrix
out = sys.argv[1]; i, n = map(int, sys.argv[2].split('/')); pc = int(sys.argv[3]); sp = int(sys.argv[4]); N = 86; os.makedirs(out, exist_ok=True); kit.reset(); P = scene.PLAN['tall']; st = poses.story(P, 1); F = {w: cast.Fig(w) for w in ('hattie', 'dumpling', 'sackville', 'cat')}; s = scene.build(True); sc = bpy.context.scene; r = sc.render; scene.setup(sp, True, pc); W, H = P['size']; r.resolution_x, r.resolution_y = W, H; sc.cycles.seed = 3
pose = lambda k, **e: {**{a: b for a, b in cast.POSE.items() if a not in 'xyz'}, **st[k]['q'], **e}; at = lambda k: Vector(st[k]['p']); C = P['C'][2]; cs = at('c_boo'); d0, s0, r0, r1, r2 = at('d_stand'), at('s_stand'), at('h_roof'), at('d_roof'), at('s_roof'); V = Vector
# (picture, place, pose, inside/on the wagon, arc height, bulge to the viewer) ; between two keys: smooth, or an arc
K = dict(
 hattie=[(0, r0, pose('h_roof')), (10, r0, pose('h_roof')), (14, r0, pose('h_roof', wide=1.35, nod=.3, head=.4)), (36, r0, pose('h_roof', wide=1.3, nod=.35, head=.3)), (38, r0, pose('h_eek', sy=.82, hat=0)), (43, r0 + V((0, .20, 0)), pose('h_eek', sy=1.08, hat=.16)), (48, r0, pose('h_eek', sy=.84, hat=.05)), (52, r0, pose('h_eek', sy=1.05, hat=0)), (60, r0, pose('h_eek', rz=-.08, hat=0)), (68, r0, pose('h_roof', rz=.04)), (74, r0, pose('h_roof')), (N, r0, pose('h_roof'))],
 dumpling=[(0, d0, pose('d_stand')), (9, d0, pose('d_stand')), (12, d0, pose('d_stand', face=1.0, wide=1.4, head=.2)), (16, d0 + V((0, .04, 0)), pose('d_eek', sy=1.05)), (19, d0, pose('d_eek', sy=.9)), (22, d0 + V((-.05, 0, .1)), pose('d_eek', face=.5, sy=.70, al=.5, ar=.5, fl=-.6, fr=-.6, nod=.1)), (24, d0 + V((-.05, 0, .1)), pose('d_eek', face=.4, sy=.68, al=.5, ar=.5, fl=-.7, fr=-.7)), (37, r1, pose('d_jump', sy=1.12, ll=.1, lr=-.1), 1.0, 1.15), (39, r1, pose('d_wob', sy=.66, al=.9, ar=.9, wide=.4, rz=0)), (44, r1, pose('d_wob', sy=1.10, rz=.16, nod=-.1)), (51, r1, pose('d_wob', sy=.97, rz=-.14)), (58, r1, pose('d_wob', rz=.08, al=1.2, ar=1.2)), (65, r1, pose('d_roof', rz=-.03, wide=1.3)), (74, r1, pose('d_roof')), (N, r1, pose('d_roof'))],
 sackville=[(0, s0, pose('s_stars1')), (10, s0, pose('s_stars1')), (13, s0, pose('s_stars1', wide=1.3, stars=.8, face=.5)), (17, s0 + V((0, .05, 0)), pose('s_eek', sy=1.06)), (20, s0, pose('s_eek', sy=.85)), (25, s0 + V((0, 0, .1)), pose('s_eek', face=.1, sy=.68, al=.5, ar=.5, fl=-.6, fr=-.6)), (27, s0 + V((0, 0, .1)), pose('s_eek', face=.0, sy=.66, al=.5, ar=.5, fl=-.7, fr=-.7)), (41, r2, pose('s_jump', sy=1.12, ll=-.1, lr=.1), 1.25, 1.15), (43, r2, pose('s_wob', sy=.68, al=.9, ar=.9, wide=.4, rz=0)), (48, r2, pose('s_wob', sy=1.10, rz=-.18, hat=.05)), (55, r2, pose('s_wob', sy=.97, rz=.14, hat=0)), (62, r2, pose('s_wob', rz=-.07, al=1.1, ar=1.1)), (69, r2, pose('s_roof', rz=.02, wide=1.3)), (76, r2, pose('s_roof')), (N, r2, pose('s_roof'))],
 cat=[(0, cs + V((2.4, .15, -.1)), pose('c_run1', face=-1.2)), (9, cs + V((2.4, .15, -.1)), pose('c_run1', face=-1.2)), (17, cs + V((.12, 0, 0)), pose('c_run2', face=-1.0, sy=1.05), .28, 0), (19, cs, pose('c_boo', sy=.74, wide=.5)), (23, cs, pose('c_boo', sy=1.12)), (28, cs, pose('c_boo', rz=.05)), (34, cs, pose('c_boo', face=-.5, nod=-.05, rz=-.03)), (41, cs, pose('c_up', nod=-.42, wide=1.35, sy=1.06)), (44, cs, pose('c_up', nod=-.1, wide=.2, sy=.88, tilt=.1)), (52, cs, pose('c_up', wide=1.2)), (N, cs, pose('c_up'))])
sm = lambda u: u * u * (3 - 2 * u)
def key(who, f):
    k = K[who]; j = max(q for q in range(len(k)) if k[q][0] <= f); a = k[j]; b = k[min(j + 1, len(k) - 1)]; u = 0 if b[0] == a[0] else (f - a[0]) / (b[0] - a[0]); arc = len(b) > 3 and b is not a
    e = sm(u); p = a[1].lerp(b[1], u if arc else e); q = {x: a[2][x] * (1 - e) + b[2][x] * e for x in a[2]}
    if arc: p = p + V((0, b[3] * 4 * u * (1 - u) * (1 - .25 * u), b[4] * math.sin(math.pi * u) ** .8)); w = min(1, 5 * u, 4 * (1 - u)); q['sy'] = q['sy'] * (1 - w) + 1.12 * w; q.update({x: b[2][x] * w + q[x] * (1 - w) for x in ('al', 'ar', 'wide')}); q['ll'], q['lr'] = (.8 * w, -.7 * w) if who == 'dumpling' else (-.7 * w, .8 * w)
    return p, q
HIT = [(17, 1.0, .9), (37, 1.7, 1.), (41, 1.2, -1.), (48, .35, 0)]   # picture, force, side: the wagon sinks and rocks from there
def rock(f):
    y = z = 0
    for h, k, sd in HIT:
        t = (f - h) / 24
        if t > 0: d = math.exp(-5.2 * t); y -= .034 * k * d * abs(math.cos(13 * t)) * min(1, t * 24); z -= .0125 * k * (sd or .3) * math.exp(-3.4 * t) * math.sin(15 * t)
    fade = 1 - sm(min(1, max(0, (f - 66) / 12))); return y * fade, z * fade
def door(f):
    if f < 10: return .05 * math.sin(f * 2.4) * (4 <= f)
    if f < 32: t = (f - 10) / 24; return 1.75 * (1 - math.exp(-16 * t) * math.cos(20 * t))
    t = (f - 32) / 24; return 1.75 * (1 - sm(min(1, t / .42))) if t < .42 else .10 * math.exp(-9 * (t - .42)) * abs(math.sin(16 * (t - .42)))
bg = kit.empty(); cast.bag(bg, .95); bp = scene.place(P, 2, 0, -.34); bp = V((bp[0], bp[1] + .18, bp[2] + .22))
# dust: small soft specks that hang in the lamp light, each knocked loose by a hit
g = M.G('speck'); dm = g.done(g.X('ShaderNodeMixShader', {0: g.X('ShaderNodeObjectInfo', out=2), 1: g.X('ShaderNodeBsdfTransparent'), 2: g.bsdf((.75, .66, .52), 1.)})); g2 = M.G('cloud'); g2.m.use_nodes = True; fac = g2.math('MULTIPLY', g2.X('ShaderNodeObjectInfo', out=2), g2.math('POWER', g2.X('ShaderNodeLayerWeight', {0: .5}, out=1), 1.)); inv = g2.math('SUBTRACT', 1., g2.X('ShaderNodeLayerWeight', {0: .35}, out=1)); fac = g2.math('MULTIPLY', g2.X('ShaderNodeObjectInfo', out=2), g2.math('MULTIPLY', g2.math('POWER', inv, 2.2), g2.ramp(g2.noise(k=3.5, d=5), .35, .7))); cm = g2.done(g2.X('ShaderNodeMixShader', {0: fac, 1: g2.X('ShaderNodeBsdfTransparent'), 2: g2.bsdf((.62, .55, .45), 1.)}))
R = random.Random(6); D = []; k = kit.Kit(); k.ball(0, 0, 0, 1, 1, 1, dm, n=1); m1 = k.mesh('s'); k = kit.Kit(); k.lump(0, 0, 0, 1, .7, .8, cm, .25, 4, 1.4); m2 = k.mesh('c')
for h, x, y, z, c in ((17, cs.x, cs.y + .03, cs.z + .3, 26), (37, r1.x, r1.y + .02, r1.z + .25, 48), (41, r2.x, r2.y + .02, r2.z + .25, 44), (37, C[0], C[1] + 1.95, C[2] + .5, 34)):
    for q in range(c + 5):
        big = q >= c; o = kit.link(bpy.data.objects.new('d', m2 if big else m1)); a = R.uniform(0, 6.28); D.append((o, h, V((x + R.uniform(-.25, .25) * (3 if y < r1.y - .1 and c == 34 else 1), y, z + R.uniform(-.2, .2))), V((math.cos(a) * R.uniform(.3, 1.2), R.uniform(.2, 1.1) if c != 34 else -.2, abs(math.sin(a)) * R.uniform(.1, .7))), R.uniform(.12, .22) if big else R.uniform(.005, .013), big))
def frame(f):
    y, z = rock(f); X = Matrix.Translation(V((C[0], C[1] + .2, C[2]))) @ Matrix.Translation((0, y, 0)) @ Matrix.Rotation(z, 4, 'Z') @ Matrix.Translation(-V((C[0], C[1] + .2, C[2]))); car = s.cars[2]; car.location = V((C[0], C[1] + .2 + y, C[2])); car.rotation_euler = (0, 0, z); s.door.rotation_euler = (0, 1.0 * -door(f) * -1 * -1, 0); done = [car, s.door, bg]
    b = 0
    for h, kf, _ in HIT: t = (f - h) / 24; b += .10 * kf * max(0, 1 - (t / .2 - 1) ** 2) if 0 < t < .4 else 0
    bg.location = X @ (bp + V((0, b, 0))); bg.rotation_euler = (0, 0, .5 * b)
    for w, fg in F.items():
        p, q = key(w, f); p = X @ p; q['rz'] += z; q.update(x=p.x, y=p.y, z=p.z); fg.wear(q); done += [fg.root] + list(fg.root.children_recursive)
        for c in [fg.props['pillow'], *fg.props['bag'].children]: c.hide_render = True
        for c in fg.stars.children: c.hide_render = w != 'sackville'
    for o, h, p, v, sz, big in D:
        t = (f - h) / 24; on = 0 < t < 1.5; dr = (1 - math.exp(-4 * t)) / 4 if on else 0; o.location = p + v * dr + V((0, (-.10 * t * t if not big else .06 * t) if on else -90, 0)); sc_ = (sz * (1 + 5.5 * dr) if big else sz) if on else 1e-4; o.scale = (sc_,) * 3; o.color = (1, 1, 1, 1); o.pass_index = 0; o['a'] = 0; o.color[3] = (max(0, 1 - t / 1.3) ** 1.5 * (.55 if big else .9)) if on else 0; done.append(o)
    return done
for f in range(-1, N + 1):
    for o in frame(max(0, min(N - 1, f))):
        for c in ('location', 'rotation_euler', 'scale'): o.keyframe_insert(c, frame=f + 1)
        if o.name.startswith('d') and o.type == 'MESH' and o.parent is kit.ROOT: o.keyframe_insert('color', frame=f + 1)
r.use_motion_blur = True; r.motion_blur_shutter = .45
def proj(p): c = s.cam; d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * c[a][i] for i in range(3)); z = -q('z'); return W / 2 + q('x') / z / c['h'] * H / 2, H / 2 - q('y') / z / c['h'] * H / 2
x0 = int(proj((C[0] - 1.95, C[1], C[2] + 1))[0]) // 2 * 2; y1 = int(proj((C[0], C[1] - .02, C[2] + 1.0))[1]) // 2 * 2; y0 = int(proj((C[0], C[1] + ROOFY, C[2] + .5))[1]) // 2 * 2 if (ROOFY := scene.ROOF + 2.75) else 0; json.dump([x0, y0, W, y1], open(f'{out}/box.json', 'w'))
r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / W, 1, 1 - y1 / H, 1 - y0 / H; r.image_settings.file_format = 'OPEN_EXR'
todo = [int(q) for q in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(i, N, n)
for f in todo:
    sc.frame_set(f + 1); t = time.time(); r.filepath = f'{out}/m{f:03d}'; bpy.ops.render.render(write_still=True); print('moment', f, round(time.time() - t, 1), (x0, y0, W, y1), flush=True)
