"""The night circuit: road and cameras from view.json, a wet town round it. Used by set.py itself (the table picture) and moment.py (the film).
python set.py <work folder with view.json, paint.png> <phone|laptop> <what> [samples] [scale] [x0,x1,y0,y1]   what: look | mask | front | light | env"""
import sys, os, json, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import numpy as np
def load(work): v = json.load(open(work + '/view.json')); return v
class Road:
    def __init__(s, t):
        s.t = t; s.D, s.C, s.L, s.seg = t['dense'], t['cum'], t['L'], t['seg']; s.P = np.array(s.D)
    def at(s, a):
        a %= s.L; i = min(max(int(np.searchsorted(s.C, a, 'right')) - 1, 0), len(s.D) - 1); p, q = s.D[i], s.D[(i + 1) % len(s.D)]; f = (a - s.C[i]) / max(1e-6, s.C[i + 1] - s.C[i])
        return p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f
    def ang(s, a): p, q = s.at(a - 6), s.at(a + 6); return math.atan2(q[1] - p[1], q[0] - p[0])
    def off(s, a, o): x, y = s.at(a); t = s.ang(a); return x - math.sin(t) * o, y + math.cos(t) * o, t
    def dist(s, x, z): return float(np.min(np.hypot(s.P[:, 0] - x, s.P[:, 1] - z)))
class Eye:   # where a point lands in the picture, 0..1
    def __init__(s, c): m = np.array(c['m']).reshape(4, 4).T; s.inv = np.linalg.inv(m); s.t = math.tan(math.radians(c['fov'] / 2)); s.a = c['w'] / c['h']
    def __call__(s, x, y, z): p = s.inv @ np.stack([np.asarray(x, float), np.asarray(y, float), np.asarray(z, float), np.ones(np.shape(x))]); d = np.maximum(-p[2], 1); return p[0] / d / s.t / s.a / 2 + .5, .5 - p[1] / d / s.t / 2
def ground(work):
    m = MATS['road'] = bpy.data.materials.new('road'); n = Nodes(m); pos = n('ShaderNodeNewGeometry', out=0); sep = n('ShaderNodeSeparateXYZ', pos); X = sep; Y = sep.node.outputs[1]
    uv = n('ShaderNodeCombineXYZ', n.m('DIVIDE', n.m('ADD', X, 100 * U), 2100 * U), n.m('DIVIDE', n.m('ADD', Y, 1300 * U), 1400 * U)); im = n('ShaderNodeTexImage', uv, extension='EXTEND'); im.node.image = bpy.data.images.load(work + '/paint.png'); im.node.image.colorspace_settings.name = 'Non-Color'
    c = n('ShaderNodeSeparateColor', im); cream, red, band = c, c.node.outputs[1], c.node.outputs[2]; on = n.ramp(band, .36, .6); lane = n.ramp(band, .7, .95); verge = n.ramp(band, .1, .3)
    big = n.noise(.17, 4, pos); mid = n.noise(1.1, 5, pos, .6); fine = n.noise(34, 3, pos, .7); wear = n.ramp(n.noise(5.5, 6, pos, .75), .30, .52, .45, 1)
    pud = n.ramp(n.m('ADD', n.m('MULTIPLY', big, .72), n.m('MULTIPLY', mid, .28)), .475, .56)                      # 1 = standing water
    asph = n.mix(mid, (.013, .015, .019, 1), (.032, .034, .039, 1)); asph = n.mix(n.m('MULTIPLY', lane, .35), asph, (.075, .078, .085, 1)); cracks = n.ramp(n('ShaderNodeTexVoronoi', Vector=pos, Scale=.55, feature='DISTANCE_TO_EDGE'), 0, .008, .55, 0); asph = n.mix(cracks, asph, (.006, .006, .007, 1))
    off = n.mix(n.ramp(mid, .4, .62), (.010, .011, .013, 1), (.026, .026, .027, 1)); col = n.mix(on, n.mix(verge, off, (.05, .047, .043, 1)), asph)
    col = n.mix(n.m('MULTIPLY', cream, wear), col, (.80, .76, .66, 1)); col = n.mix(n.m('MULTIPLY', red, wear), col, (.62, .035, .02, 1))
    col = n.mix(n.m('MULTIPLY', pud, .62), col, (.004, .005, .006, 1)); rough = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', 1, pud), n.m('ADD', .10, n.m('MULTIPLY', mid, .30))), .025)
    # rings of the drops, standing still in the picture; they fade where no water stands
    h = None
    for sc in (1.7, 2.9):
        vo = n('ShaderNodeTexVoronoi', Vector=pos, Scale=sc); d = vo; w = n.m('MULTIPLY', n('ShaderNodeMath', n.m('MULTIPLY', d, 62), operation='SINE'), n.ramp(d, .05, .42, 1, 0)); h = w if h is None else n.m('ADD', h, w)
    grit = n.m('MULTIPLY', fine, n.m('SUBTRACT', 1, pud)); hh = n.m('ADD', n.m('MULTIPLY', grit, .5), n.m('MULTIPLY', n.m('MULTIPLY', h, pud), .07)); n.p(Base_Color=col, Roughness=rough, Normal=n.bump(hh, .55, .025), IOR=n.m('ADD', 1.5, n.m('MULTIPLY', pud, 1.4))); m['pud'] = 1; m.node_tree.nodes.active = None
    o = mesh('ground', [V(-3500, 0, -3500), V(5500, 0, -3500), V(5500, 0, 4200), V(-3500, 0, 4200)], [(3, 2, 1, 0)], m); return o, n, pud
def facade(name, wall, seed, lit=.42, warm=('#ffb45c', '#ffd9a0', '#ff8f3c'), pitch=(1.55, 1.9)):
    m = MATS[name] = bpy.data.materials.new(name); n = Nodes(m); g = n('ShaderNodeNewGeometry'); p, nor = g.node.outputs[0], g.node.outputs[1]; oc = n('ShaderNodeTexCoord', out=3); s = n('ShaderNodeSeparateXYZ', oc); nx = n.m('ABSOLUTE', n('ShaderNodeSeparateXYZ', n('ShaderNodeTexCoord', out=1))); up = n('ShaderNodeSeparateXYZ', n('ShaderNodeTexCoord', out=1), out=2)
    u = n.m('ADD', n.m('MULTIPLY', s, n.m('LESS_THAN', nx, .5)), n.m('MULTIPLY', s.node.outputs[1], n.m('GREATER_THAN', nx, .5))); z = s.node.outputs[2]; cu, cz = n.m('DIVIDE', n.m('ADD', u, 80.31), pitch[0]), n.m('DIVIDE', z, pitch[1]); fu, fz = n.m('FRACT', cu), n.m('FRACT', cz); side = n.m('LESS_THAN', n.m('ABSOLUTE', up), .5)
    inside = lambda f, a, b: n.m('MULTIPLY', n.m('GREATER_THAN', f, a), n.m('LESS_THAN', f, b)); win = n.m('MULTIPLY', n.m('MULTIPLY', inside(fu, .22, .78), inside(fz, .2, .78)), n.m('MULTIPLY', side, n.m('GREATER_THAN', z, pitch[1]))); bar = n.m('LESS_THAN', n.m('ABSOLUTE', n.m('SUBTRACT', fu, .5)), .025); win = n.m('MULTIPLY', win, n.m('SUBTRACT', 1, bar))
    rnd = n('ShaderNodeTexWhiteNoise', n('ShaderNodeCombineXYZ', n.m('FLOOR', cu), n.m('FLOOR', cz), n.m('ADD', n.m('MULTIPLY', n('ShaderNodeObjectInfo', out=5), 91), n.m('MULTIPLY', nx, 7)))); r2 = n('ShaderNodeSeparateColor', rnd.node.outputs[1]); on = n.m('MULTIPLY', win, n.m('LESS_THAN', rnd, lit)); wc = n.mix(r2, n.mix(n.m('GREATER_THAN', r2.node.outputs[1], .5), hexc(warm[0]), hexc(warm[1])), hexc(warm[2])); curtain = n.ramp(fz, .25, .75, .5, 1.1)
    grime = n.ramp(n.noise(.6, 5, oc, .7), .35, .7, .45, 1.15); base = n('ShaderNodeVectorMath', hexc(wall)[:3], None, operation='SCALE', Scale=grime); base = n.mix(win, base, (.02, .025, .03, 1)); roof = n.m('GREATER_THAN', up, .5); pool = n.ramp(n.noise(.45, 3, oc), .47, .56); base = n.mix(roof, base, (.035, .037, .04, 1))
    n.p(Base_Color=base, Roughness=n.m('ADD', n.m('MULTIPLY', win, -.4), n.m('SUBTRACT', .55, n.m('MULTIPLY', n.m('MULTIPLY', roof, pool), .5))), Emission_Color=wc, Emission_Strength=n.m('MULTIPLY', n.m('MULTIPLY', on, curtain), n.m('ADD', .12, n.m('MULTIPLY', n.m('POWER', r2.node.outputs[2], 3), 2.6)))); return m
def lamp(kind, loc, energy, col, aim=None, **kw):
    l = bpy.data.lights.new('l', kind); l.energy = energy; l.color = hexc(col)[:3]
    for k, v in kw.items(): setattr(l, k, v)
    o = bpy.data.objects.new('l', l); o.location = loc; bpy.context.scene.collection.objects.link(o)
    if aim is not None: o.rotation_euler = (aim - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o
NEON = ['#ff2d6f', '#17d4ff', '#ffb020', '#ff3a28', '#38e0b0', '#ff6a1f']
WORDS = ['HOTEL', 'NOODLES', 'CINEMA', 'DINER', 'JAZZ', 'GARAGE', 'BAR', 'OPEN 24H', 'RADIO', 'BILLIARDS', 'PHARMACY', 'BALLROOM', 'TYRES', 'COFFEE', 'ARCADE', 'LAUNDRY']
def town(v, work, signs='laptop', seed=11, only=None, fog=.008):
    """only: (x, z, radius) builds a part, for the film near the ground"""
    r = random.Random(seed); sc = bpy.context.scene; R = Road(v['track']); eyes = [Eye(c) for c in v['cam'].values()]; g = ground(work); near = lambda x, z, m=0: only is None or math.hypot(x - only[0], z - only[1]) < only[2] + m
    band = [];   # the road as seen by both lenses: nothing may stand before it
    for e in eyes: band.append(np.stack([np.concatenate(q) for q in zip(*[e(*(lambda q: (q[:, 0], np.zeros(len(q)), q[:, 1]))(np.array([R.off(a, o)[:2] for a in np.arange(0, R.L, 14)]))) for o in (-86, -50, 0, 50, 86)])]))
    def clear(x, z, a, b, h, rot=0):
        c, s = math.cos(rot), math.sin(rot); X, Y, Z = [], [], []
        for i in np.linspace(-.5, .5, 7):
            for j in np.linspace(-.5, .5, 5):
                for k in np.linspace(0, 1, 7): X.append(x + c * i * a - s * j * b); Z.append(z + s * i * a + c * j * b); Y.append(h * k)
        for px, pz in zip(X, Z):
            if R.dist(px, pz) < 98: return False
        for e, bd in zip(eyes, band):
            u, w = e(X, Y, Z); d = np.min(np.hypot((u[:, None] - bd[0][None]) * e.a, w[:, None] - bd[1][None]), 1)
            if d.min() < .011: return False
        return True
    walls = [facade(f'wall{i}', c, i, l) for i, (c, l) in enumerate((('#6d4636', .26), ('#5a5e64', .2), ('#7d6a52', .3), ('#3a4854', .18), ('#824b38', .28), ('#4c485c', .22)))]; pale = facade('shop', '#77706a', 9, .85, pitch=(2.6, 2.3))
    kit = Pile(); steel = mat('steel', '#30343a', .42, .7); concrete = mat('concrete', '#5a5a58', .7, wet=True); ac = mat('ac', '#8b8f90', .5); glassy = mat('sky', '#ffcf8a', .2, emit=2.2); shelf = mat('awn1', '#7d1f23', .6); boxes = []; tubes = [mat(f'neon{i}', c, .3, emit=17) for i, c in enumerate(NEON)]; nsign = [0]
    def neon(txt, size, loc, rot, i):
        text(txt, size * U, tubes[i], loc, rot, .03); nsign[0] += 1
    def house(x, z, a, b, h):
        w = r.choice(walls) if h > 75 else pale; p = Pile(); base = 0
        p.box(0, 0, 0, a, h, b, w); 
        if h > 200 and r.random() < .5: p.box(r.uniform(-.1, .1) * a, h, -.1 * b, a * .6, h * .28, b * .55, w)
        for q in ((0, b / 2, a, 4), (0, -b / 2, a, 4), (a / 2, 0, 4, b), (-a / 2, 0, 4, b)): p.box(q[0], h, q[1], q[2], 7, q[3], concrete)
        o = p.build('house'); o.location = V(x, 0, z)
        for _ in range(int(a * b / 5200) + 1):
            u, t = x + r.uniform(-.38, .38) * a, z + r.uniform(-.36, .36) * b; k = r.random()
            if k < .45: q = r.uniform(12, 22); kit.box(u, h, t, q * 1.4, q * .8, q, ac); kit.tube((u, h + q * .8, t), (u, h + q * .9, t), q * .36, steel, 12)
            elif k < .62: kit.box(u, h, t, 30, 5, 20, steel); kit.box(u, h + 5, t, 27, 1, 17, glassy)
            elif k < .8: kit.tube((u, h + 12, t), (u, h + 34, t), 11, mat('tank', '#4a3526', .8), 14); kit.tube((u, h + 34, t), (u, h + 42, t), 12, steel, 14, 1); [kit.tube((u + i, h, t + j), (u + i, h + 13, t + j), 1.2, steel, 5) for i in (-7, 7) for j in (-7, 7)]
            else: kit.box(u, h, t, 24, 20, 20, w)
        # shops on the ground floor, seen from the south, and neon
        n = int(a // 46)
        for i in range(n):
            if r.random() < .75:
                u = x - a / 2 + (i + .5) * a / n; kit.box(u, 3, z + b / 2 + .4, a / n * .72, 22, 1.2, r.choice((mat('shopw', '#ffd49a', .3, emit=5), mat('shopc', '#c8f0ff', .3, emit=4.2), mat('shopr', '#ff9a68', .3, emit=5)))); kit.box(u, 27, z + b / 2 + 7, a / n * .84, 2.4, 15, r.choice((shelf, mat('awn2', '#1d4a55', .6), mat('awn3', '#8a6a2a', .6))))
        if r.random() < .46 and a > 90:
            t = r.choice([q for q in WORDS if len(q) * 17 < a * 1.05]); i = r.randrange(6); s = min(r.choice((20, 26, 38)), a * .95 / (len(t) * .62))
            if r.random() < .55 or h < 80: y = h + s * .62 + 6; neon(t, s, V(x, y, z + b / 2 - 5), (math.radians(62), 0, 0), i); [kit.tube((x + k * a * .3, h, z + b / 2 - 8), (x + k * a * .3, y + s * .3, z + b / 2 - 8), 1.2, steel, 5) for k in (-1, 1)]
            else: neon(t, s, V(x, h - s * .7 - 6, z + b / 2 + 3), (math.radians(82), 0, 0), i)
        elif r.random() < .35: kit.box(x + r.choice((-1, 1)) * a * .46, h * .15, z + b / 2 + 5, 3, h * .75, 7, r.choice(tubes))
        if r.random() < .14: q = r.choice(tubes); kit.box(x, h + 5, z + b / 2 + 2.6, a, 1.8, 1.8, q)
    done = []
    def put(x, z, a, b, h):
        if any(abs(x - q[0]) < (a + q[2]) / 2 + 16 and abs(z - q[1]) < (b + q[3]) / 2 + 20 for q in done) or not clear(x, z, a, b, h * 1.12 + 30): return False
        done.append((x, z, a, b))
        if near(x, z, 150): st = r.getstate(); house(x, z, a, b, h); r.setstate(st)
        r.random(); return True
    # stands first, they belong to the race; then the town, tall to low, in rows
    crowd = [mat(f'coat{i}', c, .7) for i, c in enumerate(('#b23a35', '#d9c9a5', '#2f6f86', '#e0a63a', '#5a3a66', '#c9ccd0', '#274a36'))]; skin = mat('skin', '#c98f6b', .6); white = mat('strip', '#ffe3b8', .3, emit=30); people = Pile()
    def man(x, y, z, big=1):
        k = big * r.uniform(.9, 1.1); people.tube((x, y, z), (x, y + 17 * k, z), 4.4 * k, r.choice(crowd), 6, 3 * k); people.tube((x, y + 17 * k, z), (x, y + 23 * k, z), 2.7 * k, skin, 6, 2 * k)
    def stand(x, z0, a):
        b, h = 86, 92; z = next((z0 - q for q in range(0, 90, 6) if clear(x, z0 - q, a, b, h)), None)
        if z is None: return
        if any(abs(x - q[0]) < (a + q[2]) / 2 + 10 and abs(z - q[1]) < (b + q[3]) / 2 + 12 for q in done): return
        done.append((x, z, a, b))
        if not near(x, z, 150): return
        for i in range(6): kit.box(x, 8 + i * 9, z + 30 - i * 13, a, 3, 13, concrete); [man(x + u, 11 + i * 9, z + 30 - i * 13) for u in np.arange(-a / 2 + 8, a / 2 - 4, 10.5) if r.random() < .8]
        kit.box(x, 0, z + 37, a, 14, 3, mat('board', '#8d1b1f', .4)); kit.box(x, h, z - 22, a + 16, 3, 40, steel); [kit.tube((x + u, 0, z - 40), (x + u, h, z - 40), 2, steel, 6) for u in np.linspace(-a / 2, a / 2, 5)]; kit.box(x, h - 3, z - 3, a, 2.4, 3, white); lamp('AREA', V(x, h - 6, z + 2), 90 * a / 200, '#ffd9a6', V(x, 20, z + 20), shape='RECTANGLE', size=a * U, size_y=.4)
    for q in ((1180, -20, 250), (900, -20, 240), (1470, -10, 230), (620, 20, 230), (1960, 640, 200), (1990, 900, 200), (1960, 380, 190), (120, 480, 200), (1560, 330, 170), (1540, 470, 170), (1040, 260, 150), (600, 700, 180), (1250, 860, 210), (1560, 860, 180), (560, 910, 160)): stand(*q)
    for h in (230, 180, 140, 105, 78, 55, 34):
        for _ in range(420 if h > 60 else 700):
            a, b = r.choice(((r.uniform(120, 230), r.uniform(90, 150)), (r.uniform(80, 130), r.uniform(80, 130)))); 
            if h < 60: a, b = a * .6, b * .6
            put(r.uniform(-900, 2900), r.uniform(-900, 1750), a, b, h * r.uniform(.8, 1.2))
    for _ in range(900 if only is None else 0): put(r.uniform(-1500, 3500), r.uniform(-2700, -850), r.uniform(120, 260), r.uniform(100, 170), r.choice((90, 130, 180, 230)))
    over = Pile()   # what may stand between the lens and a car
    # masts with lamps beside the road, a string of bulbs over it here and there, barriers with light on the outside
    warmL, coolL = '#ffc37d', '#cfe4ff'; bulb = mat('bulb', '#ffd9a0', .3, emit=95); bulbc = mat('bulbc', '#dcecff', .3, emit=95); n = 34
    for i in range(n):
        s = (i + .5) / n * R.L; k = 1 if R.dist(*R.off(s, 104)[:2]) > 100 else -1; k = k if i % 2 or R.dist(*R.off(s, -k * 104)[:2]) < 100 else -k; x, z, t = R.off(s, 104 * k); u, w, _ = R.off(s, 62 * k)
        if not near(x, z, 260): continue
        cool = i % 5 == 2; over.tube((x, 0, z), (x, 128, z), 1.9, steel, 6, 1.3); over.tube((x, 128, z), (u, 134, w), 1.2, steel, 6); over.box(u, 131, w, 30, 2.6, 8, steel, t); over.box(u, 130.2, w, 28, .9, 6, bulbc if cool else bulb, t); lamp('SPOT', V(u, 128, w), 2300, coolL if cool else warmL, V(*(lambda q: (q[0], 0, q[1]))(R.off(s, 14 * k))), spot_size=2.45, spot_blend=.9, shadow_soft_size=.16)
    m = int(R.L / 26); lit = [mat(f'led{i}', c, .3, emit=3.6) for i, c in enumerate(('#ff2d6f', '#17d4ff', '#ffb020'))]; grey = mat('rail', '#7a7e82', .4, .6); bale = mat('bale', '#6a6d6f', .75); redb = mat('baler', '#a3271f', .55)
    for i in range(m):
        s = i * R.L / m
        for k in (-1, 1):
            x, z, t = R.off(s, 90 * k)
            if R.dist(x, z) < 88 or not near(x, z, 60): continue
            kit.box(x, 0, z, 25.5, 11, 3, grey, t); 
            if math.cos(t) * k < -.2 and (i // 10) % 2 == 0: a, b, _ = R.off(s, 88 * k); kit.box(a, 3, b, 25.5, 15, .8, lit[(i // 20) % 3], t)
            if r.random() < .5 and R.dist(*R.off(s, 110 * k)[:2]) > 106:
                for _ in range(2):
                    a, b, _t = R.off(s + r.uniform(-9, 9), r.uniform(103, 122) * k)
                    if R.dist(a, b) < 101: continue
                    man(a, 0, b, 1.05)
                    if r.random() < .42: c = r.choice(crowd + [mat('umb', '#0f0f13', .35), mat('umb2', '#d8d4c8', .35)]); people.tube((a, 25, b), (a, 32, b), 11, c, 9, .6)
    for s in (300, 1500, 2350, 3350, 4450, 5250):
        a, b = R.off(s, 100), R.off(s, -100)
        if not near(a[0], a[1], 200): continue
        pts = [(a[0] + (b[0] - a[0]) * q, 92 - 26 * (1 - (2 * q - 1) ** 2), a[1] + (b[1] - a[1]) * q) for q in np.linspace(0, 1, 13)]
        for p, q in zip(pts, pts[1:]): over.tube(p, q, .3, steel, 4)
        for i, p in enumerate(pts[1:-1]): over.lathe([(.1, -2), (1.7, -1.2), (1.9, 0), (1.2, 1.2), (.1, 1.6)], mat('fairy', '#ffb95e', .3, emit=26), (p[0], p[1] - 2, p[2]), 'y', 8)
    # park inside the loop: trees, tents, a pool
    leaf = mat('leaf', '#16301c', .6); trunk = mat('trunk', '#1d1511', .8); tent = mat('tent', '#ffd7a0', .5, emit=.34); tentr = mat('tentr', '#ff8a5a', .5, emit=.3); tr = []
    for _ in range(1500):
        x, z = r.uniform(-300, 2250), r.uniform(-200, 1400); h = r.uniform(26, 48)
        if any(math.hypot(x - q[0], z - q[1]) < 34 for q in tr) or any(abs(x - q[0]) < q[2] / 2 + 14 and abs(z - q[1]) < q[3] / 2 + 14 for q in done) or not clear(x, z, 24, 24, h): continue
        tr.append((x, z))
        if not near(x, z, 60): continue
        if r.random() < .17: q = r.uniform(24, 34); kit.box(x, 0, z, q, 14, q, r.choice((tent, tentr))); kit.add([(x - q / 2 - 2, 14, z - q / 2 - 2), (x + q / 2 + 2, 14, z - q / 2 - 2), (x + q / 2 + 2, 14, z + q / 2 + 2), (x - q / 2 - 2, 14, z + q / 2 + 2), (x, 27, z)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], r.choice((tent, tentr))); continue
        kit.tube((x, 0, z), (x, h * .5, z), 1.8, trunk, 5)
        for _ in range(26): a, b, c = r.gauss(0, .36), r.gauss(0, .3), r.gauss(0, .36); q = r.uniform(3.5, 6.5); kit.lathe([(.2, -q), (q * .8, -q * .5), (q, q * .1), (q * .6, q * .7), (.2, q)], leaf, (x + a * h * .5, h * .72 + b * h * .5, z + c * h * .5), 'y', 5)
    # the start arch, where the game has it
    x, z, t = R.off(0, 0); a, b = R.off(0, 84), R.off(0, -84)
    if near(x, z, 200):
        for p in (a, b): over.box(p[0], 0, p[1], 9, 104, 9, steel, t)
        over.tube((a[0], 100, a[1]), (b[0], 100, b[1]), 5, steel, 8); over.tube((a[0], 107, a[1]), (b[0], 107, b[1]), 1.6, tubes[0], 8); over.tube((a[0], 93, a[1]), (b[0], 93, b[1]), 1.6, tubes[1], 8); [over.box(p[0], 6, p[1] + 5, 2, 90, 2, tubes[1], t) for p in (a, b)]
    kit.build('things'); over.build('signover'); people.build('people')
    # the limit signs: same place, same number and same width as the game draws them in this view, turned to the lens
    if signs:
        cam = v['cam'][signs]; M = Matrix([cam['m'][i::4] for i in range(4)]); conv = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))); rot = conv @ M.to_3x3()
        for s in cam['signs']:
            w = s['w'] / 160; foot = V(s['x'], 0, s['z']); up = rot @ Vector((0, 1, 0)); o = bpy.data.objects.new('sign', None); sc.collection.objects.link(o); q = Matrix.Translation(foot) @ rot.to_4x4(); c = Vector((0, (232 - 80) * w * U, 0)); face = Pile()
            def disc(rad, m, d): b = len(face.v); face.v += [Vector((c.x + math.cos(k * math.pi / 32) * rad * w * U, c.y + math.sin(k * math.pi / 32) * rad * w * U, d)) for k in range(64)]; face.f.append(tuple(range(b, b + 64))); face.i.append(face.mi(m))
            disc(80, mat('black', '#08080a', .5), .0); disc(75, mat('ringred', '#ff1c0c', .3, emit=1.7), .02); disc(56, mat('face', '#fff3dd', .3, emit=.95), .04); face.v += [Vector((i * 7 * w * U, j * w * U, -.02)) for i, j in ((-1, 0), (1, 0), (1, 90), (-1, 90))]; face.f.append(tuple(range(len(face.v) - 4, len(face.v)))); face.i.append(face.mi(mat('post', '#b9b2a4', .5)))
            f = face.build('sign'); f.matrix_world = q; tx = text(str(s['limit']), 122 * w * U, mat('signink', '#07060a', .7), (0, 0, 0), (0, 0, 0), .001, name='sign'); tx.matrix_world = q @ Matrix.Translation(c + Vector((0, 0, .05)))
    # night air: a lit sky of a town under low clouds, thin fog
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; co = nt.nodes.new('ShaderNodeTexCoord'); se = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(co.outputs[0], se.inputs[0]); nt.links.new(se.outputs[2], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.30, .13, .10, 1); e[1].position = .9; e[1].color = (.030, .052, .080, 1); q = cr.color_ramp.elements.new(.3); q.color = (.075, .07, .105, 1); bg.inputs[1].default_value = .8
    # what wet ground mirrors: torn clouds lit by the town, stronger than the light they give
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5.5; nz.inputs['Detail'].default_value = 5; nt.links.new(co.outputs[0], nz.inputs['Vector']); c2 = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(nz.outputs[0], c2.inputs[0]); e = c2.color_ramp.elements; e[0].position = .36; e[0].color = (.02, .05, .10, 1); e[1].position = .68; e[1].color = (1.1, .42, .40, 1); q = c2.color_ramp.elements.new(.52); q.color = (.10, .17, .30, 1)
    b2 = nt.nodes.new('ShaderNodeBackground'); b2.inputs[1].default_value = 1.15; nt.links.new(c2.outputs[0], b2.inputs[0]); lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Glossy Ray'], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(b2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], next(x for x in nt.nodes if x.type == 'OUTPUT_WORLD').inputs[0])
    if fog:
        f = Pile(); fm = bpy.data.materials.new('fog'); fm.use_nodes = True; ft = fm.node_tree; ft.nodes.clear(); vs = ft.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = fog; vs.inputs['Anisotropy'].default_value = .35; vs.inputs[0].default_value = (.82, .9, 1, 1); fo = ft.nodes.new('ShaderNodeOutputMaterial'); ft.links.new(vs.outputs[0], fo.inputs['Volume']); f.box(1000, .5, 600, 4600, 150, 3600, fm); f.build('fog')
    return R, g
def lens(v, name):
    c = v['cam'][name]; sc = bpy.context.scene; cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(c['fov']); cam.clip_end = 2000; o = bpy.data.objects.new('cam', cam); sc.collection.objects.link(o); M = Matrix([c['m'][i::4] for i in range(4)]); C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); M = C @ M; M.translation *= U; o.matrix_world = M; sc.camera = o; return o
if __name__ == '__main__':
    work, name, what = sys.argv[1:4]; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 48; k = float(sys.argv[5]) if len(sys.argv) > 5 else 1
    v = load(work); sc = reset(); R, (gr, n, pud) = town(v, work, name if what in ('look', 'front', 'mask') else None); lens(v, name); c = v['cam'][name]; q = 2 if name == 'phone' else 1; W, H = round(c['w'] * q * k), round(c['h'] * q * k); cycles(sc, W, H, spp)
    if what in ('mask', 'front'):   # plain colours without light: the standing water, or what stands before the cars
        flat = lambda col, name: (lambda m: (m.node_tree.nodes.new('ShaderNodeEmission'), m)[1])(bpy.data.materials.new(name))
        def plain(name, src):
            m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = src; t.links.new(e.outputs[0], next(x for x in t.nodes if x.type == 'OUTPUT_MATERIAL').inputs[0]); return m
        black = plain('k', (0, 0, 0, 1)); white = plain('w1', (1, 1, 1, 1)); sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; sc.cycles.samples = 16; sc.cycles.use_denoising = False
        for o in [o for o in sc.objects if o.type == 'LIGHT' or o.name == 'fog']: bpy.data.objects.remove(o)
        tall = lambda o: o.name.startswith('sign')
        for o in sc.objects:
            if o.type in ('MESH', 'FONT') and o != gr:
                for i in range(len(o.data.materials)): o.data.materials[i] = white if what == 'front' and tall(o) else black
        e = n.t.nodes.new('ShaderNodeEmission'); n.t.links.new(e.outputs[0], n.out.inputs[0])
        if what == 'mask': n.t.links.new(pud, e.inputs[0])
        else: e.inputs[0].default_value = (0, 0, 0, 1)
    if what == 'light':     # the light that falls on the road, from above, for the live cars: x -100..2000, z -100..1300
        m = mat('test', '#ffffff', 1); gr.data.materials[0] = m; cam = sc.camera.data; cam.type = 'ORTHO'; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = 2100 * U; o = sc.camera; o.matrix_world = Matrix.Translation(V(950, 80, 600)); sc.render.resolution_x, sc.render.resolution_y = 210, 140
    if what == 'env':
        cam = sc.camera.data; cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; sc.camera.matrix_world = Matrix.Translation(V(1430, 24, 1070)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); sc.render.resolution_x, sc.render.resolution_y = 256, 128
    tag = ''
    if len(sys.argv) > 6: tag = '-part'; x0, x1, y0, y1 = map(float, sys.argv[6].split(',')); sc.render.use_border = True; sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, 1 - y1, 1 - y0   # only a part, the rest stays black: for a close look
    sc.render.filepath = f'{work}/{what}-{name}{tag}.exr'; import time; t = time.time(); bpy.ops.render.render(write_still=True); print('TIME', what, name, W, H, spp, round(time.time() - t, 1))
