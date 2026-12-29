"""Eight brick house fronts for the race circuits, built by script, light and shade baked. Nothing is loaded: every shape and surface is made here.
   <venv>/bin/python race-town.py <outdir> [size=2048] [samples=48]  ->  col.png (colour x soft sky), msk.png (r,g slope of the surface, b 1 glass / 0 wall that takes the house colour / .5 rest), parts.json (the plain shapes that carry the pictures)
   One picture holds 4 x 2 houses, each 10 m wide and 20 m high, seen square from the front. x right, z up, y out of the wall towards the road."""
import bpy, json, math, random, sys, time
out = sys.argv[1]; SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 48
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = random.Random(45); MATS = {}; GEO = {}; PARTS = []; OX = OZ = 0
def lin(h): return tuple((((h >> s & 255) / 255 + .055) / 1.055) ** 2.4 if (h >> s & 255) > 10 else (h >> s & 255) / 3294.6 for s in (16, 8, 0))
def mat(name, hexc, ident=.5, brick=0, rough=.8, noise=.18, em=0):
    """ident goes into the blue channel; brick = length of a brick in metres (height .4 of it)"""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear(); N = lambda t: n.new('ShaderNode' + t)
    g = N('NewGeometry'); mp = N('Mapping'); mp.inputs['Rotation'].default_value = (math.pi / 2, 0, 0); l.new(g.outputs['Position'], mp.inputs['Vector']); c = lin(hexc)
    big = N('TexNoise'); big.inputs['Scale'].default_value = .5; big.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], big.inputs['Vector'])
    st = N('Mapping'); st.inputs['Scale'].default_value = (2.2, 1, .16); l.new(g.outputs['Position'], st.inputs['Vector']); run = N('TexNoise'); run.inputs['Detail'].default_value = 5; l.new(st.outputs[0], run.inputs['Vector'])
    ad = N('Math'); ad.operation = 'MULTIPLY_ADD'; l.new(big.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .6; ha = N('Math'); ha.operation = 'MULTIPLY'; ha.inputs[1].default_value = .4; l.new(run.outputs[0], ha.inputs[0]); l.new(ha.outputs[0], ad.inputs[2])
    mr = N('MapRange'); mr.inputs[1].default_value = .32; mr.inputs[2].default_value = .66; mr.inputs[3].default_value = 1 - noise * 1.6; mr.inputs[4].default_value = 1 + noise * .7; l.new(ad.outputs[0], mr.inputs[0])
    vm = N('VectorMath'); vm.operation = 'SCALE'; l.new(mr.outputs[0], vm.inputs['Scale']); bu = N('Bump'); bu.inputs['Distance'].default_value = .03; bu.inputs['Strength'].default_value = .8
    if brick:
        b = N('TexBrick'); l.new(mp.outputs[0], b.inputs['Vector']); b.inputs['Scale'].default_value = 1; b.inputs['Brick Width'].default_value = brick; b.inputs['Row Height'].default_value = brick * .4; b.inputs['Mortar Size'].default_value = .022; b.inputs['Mortar Smooth'].default_value = .4
        b.inputs['Color1'].default_value = (*[x * .88 for x in c], 1); b.inputs['Color2'].default_value = (*[min(1, x * 1.12) for x in c], 1); b.inputs['Mortar'].default_value = (*[x * .42 for x in c], 1); l.new(b.outputs[0], vm.inputs[0]); iv = N('Math'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; l.new(b.outputs['Fac'], iv.inputs[1]); l.new(iv.outputs[0], bu.inputs['Height'])
    else: vm.inputs[0].default_value = c; bu.inputs['Strength'].default_value = .15; l.new(big.outputs[0], bu.inputs['Height'])
    d = N('BsdfDiffuse'); l.new(vm.outputs[0], d.inputs['Color']); l.new(bu.outputs[0], d.inputs['Normal']); e = N('Emission'); e.inputs['Color'].default_value = (*c, 1); e.inputs['Strength'].default_value = em
    sp = N('SeparateXYZ'); l.new(bu.outputs[0], sp.inputs[0]); hx, hz = [], []
    co = N('CombineXYZ')
    for o, i in ((0, 0), (2, 1)): q = N('Math'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = .5; q.inputs[2].default_value = .5; l.new(sp.outputs[o], q.inputs[0]); l.new(q.outputs[0], co.inputs[i])
    co.inputs[2].default_value = ident; e2 = N('Emission'); l.new(co.outputs[0], e2.inputs['Color']); o = N('OutputMaterial'); l.new((e if em else d).outputs[0], o.inputs[0]); ps = N('SeparateXYZ'); l.new(g.outputs['Position'], ps.inputs[0]); dp = N('Math'); dp.operation = 'MULTIPLY_ADD'; dp.inputs[1].default_value = -1 / 5.6; dp.inputs[2].default_value = 3.2 / 5.6; l.new(ps.outputs[1], dp.inputs[0]); e3 = N('Emission'); l.new(dp.outputs[0], e3.inputs['Color']); m['e3'] = e3.name   # how far out of the wall: 0 = 3.2 m inside, 1 = 2.4 m out
    m['d'] = (e if em else d).name; m['e2'] = e2.name; m['o'] = o.name; MATS[name] = m; HEX[name] = [hexc, ident, em]; return name
# NEAR: what the nearest houses are really built from (near.json): b box, f wall front, h hole with its sides, d disc; no letters, studs or lines, they stay picture
NEAR = []; HEX = {}; REC = 1
def rec(k, m, *a):
    if REC: NEAR[-1].append([k, m] + [round(x * 100) for x in a])
def quiet(f):
    def g(*a, **k):
        global REC
        was, REC = REC, 0
        try: return f(*a, **k)
        finally: REC = was
    return g
def add(m, v, f): V, F = GEO.setdefault(m, ([], [])); k = len(V); V += [(x + OX, -y, z + OZ) for x, z, y in v]; F += [tuple(k + i for i in q) for q in f]
def box(m, x0, x1, z0, z1, y0, y1):
    if min(x1 - x0, z1 - z0) > .045 and not (y0 >= 0 and y1 - y0 < .1): rec('b', m, x0, x1, z0, z1, y0, y1)
    add(m, [(x, z, y) for x in (x0, x1) for z in (z0, z1) for y in (y0, y1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
def cyl(m, x, z0, z1, y, r, n=14): add(m, [(x + r * math.cos(i * 6.2832 / n), z, y + r * math.sin(i * 6.2832 / n)) for z in (z0, z1) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))])
def disc(m, x, z, r, y0, y1, n=24):
    if r > .1 and (y0 < -.3 or y1 - y0 > .12): rec('d', m, x, z, r, y1)
    add(m, [(x + r * math.cos(i * 6.2832 / n), z + r * math.sin(i * 6.2832 / n), y) for y in (y0, y1) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))])
def P(*a): PARTS[-1].append([a[0]] + [round(x, 2) for x in a[1:]])
def solid(m, x0, x1, z0, z1, y0, y1): box(m, x0, x1, z0, z1, y0, y1); P('b', x0, x1, z0, z1, y0, y1)
def ledge(m, x0, x1, z, h, y, studs=1):
    solid(m, x0, x1, z, z + h, 0, y)
    if studs: k = max(1, round((x1 - x0) / .5)); [cyl(m, x0 + (i + .5) * (x1 - x0) / k, z + h, z + h + .1, y - .2, .15) for i in range(k)]
WALL = mat('wall', 0xe9e4da, 0, 1.); WALLS = mat('walls', 0xe9e4da, 0, .6); PLAIN = mat('plain', 0xeeeae0, 0, noise=.3); WHT = mat('white', 0xf3efe4); STONE = mat('stone', 0xb9b0a0, .5, 1.2); DK = mat('dark', 0x24262b); WOOD = mat('wood', 0x6b3f22); BEAM = mat('beam', 0x4a2c1b, noise=.35); TILE = mat('tile', 0xa8482c, .5, .5); SLATE = mat('slate', 0x4e5560, .5, .5); ROOM = mat('room', 0x2a2622); WARM = mat('warm', 0xffd9a0, em=1.1); METAL = mat('metal', 0x7d858c, noise=.3); GRN = mat('leaf', 0x3f8a34, noise=.5); GLASS = mat('glass', 0x111111, 1); CREAM = mat('cream', 0xf1dfb4)
COL = [mat('c%d' % i, h) for i, h in enumerate((0xc8281e, 0x1f62b0, 0xf2b411, 0x2f8f3c, 0xe8792a, 0xf0ebe0, 0x7a3f9c, 0x18a0a0, 0xe0608f))]; RED, BLU, YEL, GR, ORG, CW, PUR, TRQ, PNK = COL
panes = []
def hole(x0, x1, z0, z1, deep, back=None, frame=WHT, fw=.12, bars=(1, 1), lit=0, wall=WALL):
    """a window that is set in: frame, bars, a dark room with a curtain or things, and a pane only the mask sees"""
    quiet(box)(back or ROOM, x0, x1, z0, z1, -deep - .1, -deep); rec('h', back or ROOM, x0, x1, z0, z1, -deep, 0); panes.append((x0 + fw, x1 - fw, z0 + fw, z1 - fw, OX, OZ))
    for a, b, c, d in ((x0, x0 + fw, z0, z1), (x1 - fw, x1, z0, z1), (x0, x1, z0, z0 + fw), (x0, x1, z1 - fw, z1)): box(frame, a, b, c, d, -.22, -.1 + .012 * (b - a > d - c))
    for i in range(1, bars[0]): x = x0 + (x1 - x0) * i / bars[0]; box(frame, x - .04, x + .04, z0, z1, -.2, -.12)
    for i in range(1, bars[1]): z = z0 + (z1 - z0) * i / bars[1]; box(frame, x0, x1, z - .04, z + .04, -.2, -.12)
    if lit: box(WARM, x0 + .2, x1 - .2, z1 - .3, z1 - .2, -deep + .1, -deep + .3)
def face(m, z0, z1, holes, x0=-5, x1=5, y=0):
    """a wall with real holes in it"""
    zs = sorted({z0, z1, *[h[2] for h in holes], *[h[3] for h in holes]})
    for a, b in zip(zs, zs[1:]):
        x = x0
        for h in sorted(h for h in holes if h[2] <= a and h[3] >= b): quiet(box)(m, x, h[0], a, b, y - .5, y); h[0] > x and rec('f', m, x, h[0], a, b, y, y); x = h[1]
        quiet(box)(m, x, x1, a, b, y - .5, y); x1 > x and rec('f', m, x, x1, a, b, y, y)
def room(x0, x1, z0, z1):
    q = R.random(); c = R.choice([CREAM, CW, RED, GRN, ORG, BLU])
    if q < .55: w = (x1 - x0) * R.uniform(.16, .3); [box(c, a, b, z0, z1, -.42, -.36) for a, b in ((x0, x0 + w), (x1 - w, x1))]
    elif q < .8: box(CREAM, x0, x1, z1 - (z1 - z0) * R.uniform(.2, .7), z1, -.4, -.36)
    if q > .7: box(WARM, x0 + .3, x0 + .8, z0 + .5, z0 + 1, -.9, -.8)
def floors(m, z0, n, h, xs, w, wh, sill=STONE, lintel=None, frame=WHT, bars=(2, 2), skip=(), box_=0, shut=None):
    H = []
    for f in range(n):
        for i, x in enumerate(xs):
            if (f, i) in skip: continue
            a = z0 + f * h + (h - wh) * .5; H.append((x - w / 2, x + w / 2, a, a + wh)); hole(*H[-1], 1., bars=bars, frame=frame); room(*H[-1]); box(sill, x - w / 2 - .15, x + w / 2 + .15, a - .16, a, 0, .2)
            if lintel: box(lintel, x - w / 2 - .15, x + w / 2 + .15, a + wh, a + wh + .25, 0, .1)
            if shut: [box(shut, a_, a_ + w * .46, a - .02, a + wh, .02, .09) or [box(DK, a_ + .06, a_ + w * .46 - .06, a + k * .16, a + k * .16 + .03, .085, .1) for k in range(1, int(wh / .16))] for a_ in (x - w / 2 - w * .48, x + w / 2 + .02)]
            if box_ and R.random() < box_: box(WOOD, x - w / 2, x + w / 2, a, a + .28, .2, .5); [disc(R.choice([RED, YEL, PNK, GRN, GRN, CW]), x - w / 2 + R.random() * w, a + .3 + R.random() * .25, R.uniform(.09, .17), .2, R.uniform(.4, .6), 8) for _ in range(26)]
    face(m, z0, z0 + n * h, H)
def goods(x0, x1, z0, z1, k):
    """what stands in the shop window"""
    for sh in range(k): z = z0 + .1 + sh * (z1 - z0 - .5) / k; box(WOOD, x0, x1, z, z + .06, -1.1, -.5); x = x0 + .1
    for sh in range(k):
        z = z0 + .16 + sh * (z1 - z0 - .5) / k; x = x0 + .12
        while x < x1 - .4: w = R.uniform(.18, .5); h = R.uniform(.25, .6); c = R.choice(COL); (disc(c, x + w / 2, z + w / 2, w / 2, -.9, -.6) if R.random() < .35 else box(c, x, x + w, z, z + h, -.95, -.6)); x += w + R.uniform(.03, .14)
def inside(a, b, z1):
    """the room behind the goods: shelves on the back wall, a counter, somebody who serves, a lamp"""
    for k in range(3):
        z = .9 + k * .75; box(WOOD, a, b, z, z + .06, -2.9, -2.5); x = a + .1
        while x < b - .3: w = R.uniform(.12, .34); box(R.choice(COL), x, x + w, z + .06, z + .06 + R.uniform(.2, .5), -2.85, -2.55); x += w + R.uniform(.02, .12)
    c = (a + b) / 2 + R.uniform(-.5, .5); box(WOOD, c - .9, c + .9, 0, 1.15, -2.2, -1.8); box(R.choice(COL), c - .24, c + .24, 1.1, 1.72, -2.42, -2.2); cyl(YEL, c, 1.72, 1.98, -2.3, .14); cyl(DK, c, 1.96, 2.06, -2.3, .16); box(WARM, c - .5, c + .5, z1 - .3, z1 - .2, -1.9, -1.4)
def shop(z1, wins, doors, m, awn=None, awy=1.6, sign=None, sz=None, back=CREAM, shelf=2, lit=1):
    H = []
    for a, b in wins: H.append((a, b, .55, z1 - 1.15)); hole(a, b, .55, z1 - 1.15, 2.9, back, frame=DK, bars=(max(1, round((b - a) / 1.6)), 1), lit=lit); goods(a, b, .55, z1 - 1.15, shelf); inside(a, b, z1 - 1.15)
    for a, b, c in doors: H.append((a, b, .0, 2.6)); hole(a, b, 1., 2.6, .5, ROOM, frame=c, fw=.16, lit=lit); box(c, a, b, 0, 1., -.3, -.12); box(YEL, b - .3, b - .2, 1., 1.25, -.12, .0); box(STONE, a - .2, b + .2, 0, .14, 0, .5)
    face(m, 0, z1, H); box(STONE, -5, 5, 0, .4, 0, .07)
    if sign:
        x0, x1, bg, fg, kind = sign; z = z1 - 1.; solid(bg, x0, x1, z, z + .82, 0, .22); box(fg, x0 + .06, x1 - .06, z + .05, z + .1, .22, .25); box(fg, x0 + .06, x1 - .06, z + .72, z + .77, .22, .25); letters(fg, x0 + .4, x1 - .4, z + .19, .44, .22, kind)
    if awn:
        for a, b, c1, c2 in awn:
            n = round((b - a) / .5); zt, zb = z1 - 1.05, z1 - 1.75
            for i in range(n): p, q = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; m_ = c1 if i % 2 else c2; add(m_, [(p, zt, 0), (q, zt, 0), (q, zb, awy), (p, zb, awy)], [(0, 1, 2, 3)]); box(m_, p, q, zb - .28, zb, awy - .04, awy); disc(m_, (p + q) / 2, zb - .28, (q - p) / 2, awy - .03, awy + .02, 14)
            P('a', a, b, zb - .45, zt, 0, awy, zb)
F5 = {'A': '0111010001111111000110001', 'B': '1111010001111101000111110', 'C': '0111110000100001000001111', 'E': '1111110000111101000011111', 'F': '1111110000111101000010000', 'I': '0010000100001000010000100', 'K': '1000110010111001001010001', 'N': '1000111001101011001110001', 'O': '0111010001100011000101110', 'R': '1111010001111101001010001', 'S': '0111110000011100000111110', 'T': '1111100100001000010000100', 'L': '1000010000100001000011111', 'H': '1000110001111111000110001', 'U': '1000110001100011000101110', 'P': '1111010001111101000010000', 'Z': '1111100010001000100011111', 'M': '1000111011101011000110001', 'Ö': '0101001110100011000101110', 'G': '0111110000100111000101111', 'W': '1000110001101011101110001', 'D': '1111010001100011000111110', ' ': '0' * 25}
@quiet
def letters(m, x0, x1, z, h, y, word):
    p = min(h / 5, (x1 - x0) / (len(word) * 6)); x = (x0 + x1) / 2 - len(word) * 3 * p + p / 2
    for ch in word: [box(m, x + (i % 5) * p, x + (i % 5 + 1) * p, z + h - (i // 5 + 1) * h / 5, z + h - (i // 5) * h / 5, y, y + .07) for i in range(25) if F5[ch][i] == '1']; x += 6 * p
def body(h, m=WALL): P('m', -5, 5, 0, h, -8, 0); quiet(box)(m, -5, 5, 0, h, -3.4, -3.1); quiet(box)(TILE, -5, 5, h, 20, -2.4, -2)   # at -1.6 it stood before every shop room: the windows were white patches
def chimney(x, z0, z1, m=WALLS): solid(m, x - .45, x + .45, z0, z1, -3.2, -2.3 if 0 else -1.4); solid(STONE, x - .6, x + .6, z1, z1 + .25, -3.3, -1.3); [cyl(ORG, x + d, z1 + .25, z1 + .7, -2.2, .15) for d in (-.22, .22)]
def house(i): global OX, OZ; OX, OZ = -15 + i % 4 * 10, (1 - i // 4) * 20; PARTS.append([]); NEAR.append([])
# 0 toy shop under a stepped gable
house(0); body(13.2, WALLS); shop(4.2, [(-4.4, -1.1), (1.3, 4.4)], [(-.8, 1., RED)], WALLS, [(-4.6, -.95, RED, CW), (1.15, 4.6, RED, CW)], sign=(-4.6, 4.6, BLU, YEL, 'SPIELZEUG'), back=CREAM); ledge(STONE, -5, 5, 4.2, .3, .35)
floors(WALLS, 4.5, 3, 2.9, [-3.2, 0, 3.2], 1.5, 1.8, lintel=RED, box_=.5); steps = [(5, 13.2, 14.3), (3.9, 14.3, 15.5), (2.8, 15.5, 16.7), (1.7, 16.7, 17.9), (.8, 17.9, 18.8)]
face(WALLS, 14.3, 16.7, [(-.7, .7, 14.6, 16.2)], -2.8, 2.8)
for w, a, b in steps: box(WALLS, -w, w, a, b, -.5, 0) if a in (13.2, 16.7, 17.9) else [box(WALLS, *sorted((s * 2.8, s * w)), a, b, -.5, 0) for s in (-1, 1)]; P('b', -w, w, a, b, -1.2, 0); [box(STONE, s * w - .55, s * w + .55, b, b + .18, -.6, .12) for s in (-1, 1)]; [cyl(STONE, s * w + d, b + .18, b + .28, -.1, .15) for s in (-1, 1) for d in (-.27, .27)]
box(STONE, -.55, .55, 18.8, 19., -.6, .12); hole(-.7, .7, 14.6, 16.2, .8, bars=(2, 2)); disc(CW, 0, 17.3, .5, 0, .08); disc(DK, 0, 17.3, .4, .08, .09); P('r', 5, 13.2, 17.6, -8, -1)
# 1 cafe with bay windows and a slate roof with dormers
house(1); body(13.4, PLAIN); shop(4.4, [(-4.5, -.2), (2.3, 4.5)], [(.3, 1.9, GR)], WALL, [(-4.7, 4.7, GR, CREAM)], 2.0, sign=(-3.6, 3.6, DK, YEL, 'CAFE LUNA'), back=ORG, shelf=1); ledge(WHT, -5, 5, 4.4, .3, .4)
floors(PLAIN, 4.7, 3, 2.9, [-3.6, 0, 3.6], 1.3, 1.9, lintel=WHT, skip=[(f, 1) for f in range(3)]); P('b', -1.5, 1.5, 4.7, 13.0, 0, 1.1)
for f in range(3):
    z = 4.7 + f * 2.9; box(PLAIN, -1.5, 1.5, z, z + .8, 0, 1.1); box(WHT, -1.6, 1.6, z + .8, z + .95, 0, 1.2); box(WHT, -1.5, 1.5, z + 2.6, z + 2.9, 0, 1.1); [box(WHT, x - .09, x + .09, z + .9, z + 2.6, .9, 1.1) for x in (-1.41, -.5, .5, 1.41)]; box(ROOM, -1.4, 1.4, z + .9, z + 2.6, .5, .55); box(CREAM, -1.35, -.95, z + .9, z + 2.6, .6, .64); panes.append((-1.3, 1.3, z + 1., z + 2.55, OX, OZ, 1.0))
solid(SLATE, -1.7, 1.7, 13., 13.3, 0, 1.3); ledge(WHT, -5, 5, 13.4, .35, .5); add(SLATE, [(-5, 13.7, .1), (5, 13.7, .1), (5, 17.4, -1.4), (-5, 17.4, -1.4)], [(0, 1, 2, 3)]); P('q', -5, 5, 13.7, 17.4, .1, -1.4)
for x in (-2.9, 0, 2.9): solid(WHT, x - .85, x + .85, 14.1, 16.2, -.9, .15); box(ROOM, x - .55, x + .55, 14.4, 15.9, .15, .16); panes.append((x - .5, x + .5, 14.45, 15.85, OX, OZ, .3)); box(WHT, x - .04, x + .04, 14.4, 15.9, .16, .2); solid(SLATE, x - 1.05, x + 1.05, 16.2, 16.45, -1., .3)
solid(SLATE, -5, 5, 17.4, 17.65, -7, -1.3); chimney(3.9, 17.6, 19.2)
# 2 old warehouse: loading doors, hoist beam, iron
house(2); body(15.2, WALLS); H = [(-4.3, -1.5, 0, 3.4), (1.5, 4.3, 0, 3.4)]
for a, b, c, d in H: box(GR, a, b, c, d, -.5, -.35); [box(DK, a + (b - a) * k / 6 - .02, a + (b - a) * k / 6 + .02, c, d, -.35, -.33) for k in range(1, 6)]; [box(METAL, a, b, z, z + .14, -.35, -.28) for z in (.6, 2.6)]; box(STONE, a - .3, b + .3, d, d + .4, 0, .15); box(STONE, a - .25, a, 0, d, 0, .12); box(STONE, b, b + .25, 0, d, 0, .12)
hole(-.7, .7, 1, 2.7, .6); H.append((-.7, .7, 0, 2.7)); box(BLU, -.7, .7, 0, 1, -.3, -.1); face(WALLS, 0, 4.4, H); solid(DK, -4.7, 4.7, 3.95, 4.15, 0, 1.7); [box(METAL, x - .04, x + .04, 4.1, 5.4, .05, .12) for x in (-4, 0, 4)]; H = []
for f in range(4):
    z = 4.4 + f * 2.7
    for x in (-3.4, 3.4): H.append((x - .75, x + .75, z + .5, z + 2.2)); hole(*H[-1], .9, frame=DK, bars=(3, 3)); box(STONE, x - .95, x + .95, z + 2.2, z + 2.45, 0, .1); box(STONE, x - .9, x + .9, z + .35, z + .5, 0, .18)
    H.append((-1.1, 1.1, z + .2, z + 2.3)); box(R.choice([GR, GR, BLU]), -1.1, 1.1, z + .2, z + 2.3, -.5, -.3); [box(DK, x - .02, x + .02, z + .2, z + 2.3, -.3, -.28) for x in (-.73, -.37, 0, .37, .73)]; [box(METAL, -1.1, 1.1, z + q, z + q + .1, -.3, -.24) for q in (.6, 1.8)]; ledge(METAL, -1.3, 1.3, z + .02, .16, .45, 0); [box(METAL, x, x + .16, z - .1, z + .06, 0, .08) for x in (-4.8, 4.64)]
face(WALLS, 4.4, 15.2, H); ledge(STONE, -5, 5, 15.2, .35, .3); box(WALLS, -2.2, 2.2, 15.5, 17.6, -.5, 0); P('b', -2.2, 2.2, 15.5, 17.6, -4, 0); solid(SLATE, -2.5, 2.5, 17.6, 17.9, -4.2, .3); solid(WOOD, -.16, .16, 16.9, 17.25, -.2, 2.); box(DK, -.03, .03, 14.6, 16.9, 1.7, 1.76); box(METAL, -.16, .16, 14.2, 14.6, 1.6, 1.86); P('b', -.06, .06, 14.2, 16.9, 1.68, 1.78); letters(CW, -2, 2, 15.9, .75, 0, 'LAGER'); solid(METAL, 3, 4.4, 15.5, 16.6, -2.6, -1)
# 3 timber frame with a steep tiled gable
house(3); body(10.2, PLAIN); shop(3.7, [(-4.3, -.9), (2.4, 4.4)], [(.2, 1.6, WOOD)], STONE, sign=(-4.2, 1.8, WOOD, YEL, 'BROT'), back=ORG, shelf=2)
solid(BEAM, -5, 5, 3.7, 4.1, 0, .45); floors(PLAIN, 4.1, 2, 2.8, [-3.6, -1.2, 1.2, 3.6], 1.15, 1.45, sill=BEAM, box_=.8, shut=None)
YB = 0
def beam(x0, z0, x1, z1, w=.2): a = math.atan2(z1 - z0, x1 - x0); s, c = math.sin(a) * w / 2, math.cos(a) * w / 2; add(BEAM, [(x, z, y + YB) for y in (0, .09) for x, z in ((x0 - s, z0 + c), (x1 - s, z1 + c), (x1 + s, z1 - c), (x0 + s, z0 - c))], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
for f in range(2):
    z = 4.1 + f * 2.8; [beam(x, z, x, z + 2.8) for x in (-4.85, -2.4, 0, 2.4, 4.85)]; beam(-5, z + 2.7, 5, z + 2.7, .26); beam(-5, z + .5, 5, z + .5, .16); [beam(a, z, b, z + .5, .14) for x in (-3.6, -1.2, 1.2, 3.6) for a, b in ((x - 1.1, x + 1.1), (x + 1.1, x - 1.1))]
solid(BEAM, -5, 5, 9.7, 10.1, 0, .5); add(PLAIN, [(-5, 10.1, .3), (5, 10.1, .3), (0, 18.4, .3)], [(0, 1, 2)]); P('g', 5.4, 10., 18.9, -8, .3); YB = .3
for s in (-1, 1): beam(s * 5.1, 10.1, 0, 18.6, .45); beam(s * 2.6, 10.2, s * 2.6, 14.1); beam(s * 1.2, 10.2, s * 2.6, 12.4, .16); beam(s * 3.9, 10.2, s * 2.6, 12.4, .16)
beam(-3, 13.6, 3, 13.6, .26); beam(0, 13.6, 0, 18, .2); beam(-1.5, 16, 1.5, 16, .2);
for x0, x1, z0, z1 in ((-.8, .8, 11.2, 12.8), (-.45, .45, 14.2, 15.3)): box(ROOM, x0, x1, z0, z1, .3, .33); box(WHT, x0, x1, z0 - .15, z0, .3, .5); [box(WHT, a, b, c, d, .33, .38) for a, b, c, d in ((x0, x0 + .1, z0, z1), (x1 - .1, x1, z0, z1), (x0, x1, z1 - .1, z1), (-.04, .04, z0, z1))]; panes.append((x0 + .1, x1 - .1, z0, z1 - .1, OX, OZ, .4))
# 4 modern front: bands of glass, a clock, a green roof
house(4); body(16.2, WHT); shop(4.8, [(-4.7, -1.2), (1.2, 4.7)], [(-.9, .9, DK)], STONE, sign=(-4.7, 4.7, TRQ, CW, 'BANK'), back=CW, shelf=1); solid(DK, -2, 2, 2.9, 3.2, 0, 2.2)
for f in range(4):
    z = 4.8 + f * 2.85; box(ROOM, -4.7, 4.7, z + .85, z + 2.75, -1, -.95); panes.append((-4.6, 4.6, z + .9, z + 2.7, OX, OZ)); box(WALL, -5, 5, z, z + .85, -.5, .12); box(WHT, -5, 5, z + .85, z + .95, -.4, .2); [box(METAL, x - .05, x + .05, z + .9, z + 2.8, -.2, .02) for x in [-4.7 + k * 1.175 for k in range(9)]]; [box(R.choice([CREAM, CREAM, WARM, BLU, GRN]), x, x + R.uniform(.4, 1), z + 1 + R.random() * .6, z + 2.75, -.8, -.7) for x in [R.uniform(-4.5, 3.6) for _ in range(5)]]; [box(WALL, s * 4.85 - .15, s * 4.85 + .15, z, z + 2.85, -.5, .12) for s in (-1, 1)]; P('b', -5, 5, z, z + .9, 0, .2)
solid(WALL, 2.6, 4.2, 4.8, 18.4, 0, .7); [box(DK, 3.0, 3.8, z, z + 1.7, .7, .72) for z in (5.4, 8.2, 11)]; [panes.append((3.05, 3.75, z + .05, z + 1.65, OX, OZ, .75)) for z in (5.4, 8.2, 11)]; disc(CW, 3.4, 16.9, .68, .7, .8); disc(DK, 3.4, 16.9, .58, .8, .81); disc(CW, 3.4, 16.9, .52, .81, .82); box(DK, 3.36, 3.44, 16.9, 17.35, .82, .86); box(DK, 3.4, 3.72, 16.86, 16.94, .82, .86); solid(WHT, -5, 5, 16.2, 16.5, -.6, .25); [disc(GRN, x, 16.7 + R.random() * .5, R.uniform(.25, .55), -.7, R.uniform(-.6, -.1), 9) for x in [R.uniform(-4.8, 2.4) for _ in range(46)]]; P('b', -4.9, 2.4, 16.5, 17.2, -2.5, -.5)
# 5 white house of the south: shutters, balconies, pergola
house(5); body(12.4, PLAIN); shop(3.8, [(-4.4, -1.6)], [(-1, .6, BLU), (2.2, 4., WOOD)], PLAIN, [(-4.6, -1.4, BLU, CW), (1.6, 4.6, YEL, CW)], 1.5, back=CREAM); ledge(PLAIN, -5, 5, 3.8, .2, .15, 0)
floors(PLAIN, 4., 3, 2.8, [-3.1, .1, 3.3], 1.1, 1.9, sill=WHT, frame=BLU, bars=(2, 3), shut=BLU)
for f, xs in ((0, (-4.6, -1.6)), (1, (-1.5, 4.7)), (2, (-4.6, 1.6))):
    z = 4. + f * 2.8 + .12; solid(WHT, *xs, z, z + .2, 0, 1.2); n = int((xs[1] - xs[0]) / .22); [box(DK, xs[0] + k * .22, xs[0] + k * .22 + .05, z + .2, z + 1.1, 1.1, 1.15) for k in range(n + 1)]; box(DK, *xs, z + 1.08, z + 1.16, 1.06, 1.18); [disc(R.choice([PNK, PNK, GRN, GRN]), R.uniform(*xs), z + R.uniform(.0, .75), R.uniform(.1, .22), 1.15, 1.3, 8) for _ in range(34)]; P('b', *xs, z + .2, z + 1.1, 1.05, 1.15)
ledge(WHT, -5, 5, 12.4, .5, .2); [box(WOOD, x - .1, x + .1, 12.9, 15.2, -1.6, -1.4) for x in (-4.5, -1.5, 1.5)]; [box(WOOD, x - .06, x + .06, 15.2, 15.36, -4, -.6) for x in [-4.8 + .55 * k for k in range(13)]]; solid(WOOD, -4.8, 1.8, 15.1, 15.35, -4, -.8); [disc(R.choice([GRN, GRN, PNK]), R.uniform(-4.7, 1.7), 15.1 + R.uniform(-.5, .3), R.uniform(.15, .3), -.9, -.5, 8) for _ in range(50)]; [P('b', x - .1, x + .1, 12.9, 15.1, -1.6, -1.4) for x in (-4.5, -1.5, 1.5)]; cyl(METAL, 3.4, 13., 15., -2, .8); P('b', 2.7, 4.1, 12.9, 15., -2.7, -1.3)
# 6 picture house: rounded tower of letters, lit roof over the door
house(6); body(14.2, WALL); shop(4.4, [(-4.5, -2.4), (2.4, 4.5)], [(-1.8, -.2, RED), (.2, 1.8, RED)], WALL, back=RED, shelf=1); solid(DK, -4.6, 4.6, 3.2, 4.3, 0, 2.2); box(CW, -4.3, 4.3, 3.35, 4.15, 2.2, 2.24); letters(RED, -4, 4, 3.5, .52, 2.24, 'HEUTE KINO'); [disc(WARM, -4.45 + k * .445, z, .07, 2.2, 2.3, 8) for k in range(21) for z in (3.27, 4.23)]
floors(WALL, 4.8, 3, 3., [-3.7, 3.7], 1.3, 1.7, lintel=YEL, frame=DK); box(WALL, -5, 5, 4.4, 4.8, -.5, 0); [solid(RED if abs(x) < 1.5 else YEL, x - .22, x + .22, 4.4, 17.2 - abs(x) * .9, 0, .5) for x in (-2.1, 2.1)]; solid(BLU, -1.3, 1.3, 4.8, 18.4, 0, 1.); [letters(CW, -1, 1, z, 1.7, 1., c) for c, z in zip('KINO', (15.6, 13., 10.4, 7.8))]; [disc(WARM, s * 1.2, 5.2 + k * .6, .07, 1., 1.08, 8) for s in (-1, 1) for k in range(22)]; solid(YEL, -1.5, 1.5, 18.4, 18.8, -.4, 1.2); disc(YEL, 0, 19.4, .5, .2, .5); P('b', -.45, .45, 18.8, 19.9, .2, .5); ledge(STONE, -5, 5, 14.2, .5, .4); ledge(STONE, -4, 4, 14.7, .4, .2)
# 7 columns and a pediment
house(7); body(12.6, STONE); face(STONE, 0, 1.2, []); [box(STONE, -4.6 + k * .2, 4.6 - k * .2, k * .3, k * .3 + .3, 0, 1.9 - k * .35) for k in range(4)]; P('b', -4.6, 4.6, 0, .6, 0, 1.7); P('b', -4.2, 4.2, .6, 1.2, 0, 1.)
H = [(-3.9, -2.5, 1.9, 5.), (2.5, 3.9, 1.9, 5.), (-1., 1., 1.2, 5.2)]; [hole(*h, 1., bars=(2, 3)) for h in H[:2]]; box(WOOD, -1, 1, 1.2, 5.2, -.45, -.3); [box(YEL, x - .3, x + .3, z, z + .8, -.3, -.24) for x in (-.5, .5) for z in (1.6, 2.8, 4.)]; face(WALL, 1.2, 6., H); box(STONE, -5, 5, 6, 6.3, 0, .15); floors(WALL, 6.3, 2, 3., [-3.2, 0, 3.2], 1.4, 1.9, lintel=WHT, bars=(2, 3)); box(WALL, -5, 5, 12.3, 12.6, -.5, 0)
for x in (-4.5, -1.6, 1.6, 4.5): cyl(WHT, x, 1.6, 11.6, .55, .42, 20); [box(WHT, x + .3 * math.cos(k) - .02, x + .3 * math.cos(k) + .02, 1.7, 11.5, .55, .55 + .42 * math.sin(k) + .02) for k in (.6, 1.1, 1.57, 2.04, 2.54)]; box(WHT, x - .6, x + .6, 1.2, 1.6, 0, 1.1); box(WHT, x - .6, x + .6, 11.6, 12, 0, 1.1); P('c', x, .42, 1.2, 12., .55)
solid(WHT, -5, 5, 12, 12.9, 0, 1.2); letters(DK, -3.6, 3.6, 12.2, .45, 1.2, 'STADTHAUS'); solid(WHT, -5.2 + .2, 5, 12.9, 13.1, 0, 1.4); add(WALL, [(-4.6, 13.1, .9), (4.6, 13.1, .9), (0, 15.6, .9)], [(0, 1, 2)])
for s in (-1, 1): add(WHT, [(s * 5, 13.1, 1.3), (s * 4.2, 13.1, 1.3), (0, 15.4, 1.3), (0, 15.95, 1.3), (s * 5, 13.1, .8), (s * 4.2, 13.1, .8), (0, 15.4, .8), (0, 15.95, .8)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5)])
disc(YEL, 0, 14.1, .55, .9, 1.05); P('g', 5., 13.1, 15.95, -4, 1.2); cyl(METAL, 0, 15.9, 19.6, -1, .06); P('b', -.05, .05, 15.9, 19.6, -1.05, -.95); box(RED, .05, 2.1, 18.3, 19.5, -1.02, -.98); P('b', .05, 2.1, 18.3, 19.5, -1.02, -.98)
OX = OZ = 0; json.dump({'m': HEX, 'h': NEAR}, open(out + '/near.json', 'w'), separators=(',', ':')); print('near', [len(q) for q in NEAR])
if len(sys.argv) > 4: sys.exit()   # a fourth word: only near.json
for m, (v, f) in GEO.items(): me = bpy.data.meshes.new(m); me.from_pydata(v, [], f); me.validate(); me.materials.append(MATS[m]); o = bpy.data.objects.new(m, me); sc.collection.objects.link(o)
gl = []
for p in panes: x0, x1, z0, z1, ox, oz = p[:6]; y = p[6] if len(p) > 6 else -.21; gl.append([(x0 + ox, -y, z0 + oz), (x1 + ox, -y, z0 + oz), (x1 + ox, -y, z1 + oz), (x0 + ox, -y, z1 + oz)])
me = bpy.data.meshes.new('panes'); me.from_pydata([v for q in gl for v in q], [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(gl))]); me.materials.append(MATS[GLASS]); pane = bpy.data.objects.new('panes', me); sc.collection.objects.link(pane)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.max_bounces = 3; sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.view_settings.view_transform = 'Standard'; cy.filter_width = 1.2
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 40; co = bpy.data.objects.new('c', cam); co.location = (0, -60, 20); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
# soft sky, brighter from above and from the front: what sticks out throws a soft shade below it, from either side the same
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; mr.inputs[3].default_value = .07; mr.inputs[4].default_value = .52; n['Background'].inputs[0].default_value = (1, 1, 1, 1); l.new(g.outputs['Incoming'], s.inputs[0]); l.new(s.outputs[2], mr.inputs[0]); l.new(mr.outputs[0], n['Background'].inputs[1])
json.dump(PARTS, open(out + '/parts.json', 'w'), separators=(',', ':')); sc.render.image_settings.file_format = 'PNG'
t = time.time(); pane.hide_render = True; cy.samples = SPP; cy.use_denoising = True; sc.render.filepath = out + '/col.png'; bpy.ops.render.render(write_still=True); print('colour', round(time.time() - t, 1), 's')
pane.hide_render = False; cy.samples = 8; cy.use_denoising = False; sc.view_settings.view_transform = 'Raw'
for m in MATS.values(): nt = m.node_tree; nt.links.new(nt.nodes[m['e2']].outputs[0], nt.nodes[m['o']].inputs[0])
sc.render.filepath = out + '/msk.png'; bpy.ops.render.render(write_still=True); print('mask', round(time.time() - t, 1), 's', sum(map(len, PARTS)), 'parts')
pane.hide_render = True
for m in MATS.values(): nt = m.node_tree; nt.links.new(nt.nodes[m['e3']].outputs[0], nt.nodes[m['o']].inputs[0])
sc.render.filepath = out + '/dep.png'; bpy.ops.render.render(write_still=True); print('depth', round(time.time() - t, 1), 's')
