"""The animation table at night: pond of clay, wooden raft, two jetties with six seats, biscuit board, cup on a cotton reel, paper flags, one lamp. Figures are 1.6 high; x right, y up, z to the viewer."""
import bpy, math, random
import numpy as np
from lampkit import K, M, Kit, lin, fbm, empty, link, clay, water, biscuit, cut, G
P2 = math.pi / 2
PITCH, DIST, TARGET = math.radians(21), 13., (0, .3, .1)     # the lens looks at the middle of the raft where feet stand
SHOT = dict(tall=dict(size=(804, 1780), unit=88 * 2, at=(402, 922)), figs=dict(size=(804, 1340), unit=88 * 2, at=(402, 702)), wide=dict(size=(2048, 1152), unit=131 * 1.5, at=(1024, 616)))   # unit: pixels of one unit at the raft; at: where TARGET lies in the picture
RAFT, MINE, HIS = .30, .34, .95
SEAT = lambda s, n: ((-1.5 + n * .60, MINE, 2.95) if s == 0 else (-2.45 + n * .98, HIS, -4.6))
def cam(which):
    s = SHOT[which]; o = [TARGET[0], TARGET[1] + DIST * math.sin(PITCH), TARGET[2] + DIST * math.cos(PITCH)]; return dict(o=o, x=[1, 0, 0], y=[0, math.cos(PITCH), -math.sin(PITCH)], z=[0, math.sin(PITCH), math.cos(PITCH)], f=s['unit'] * DIST, c=s['at'], w=s['size'][0], ht=s['size'][1])
def proj(c, p): d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * c[a][i] for i in range(3)); z = -q('z'); return c['c'][0] + q('x') / z * c['f'], c['c'][1] - q('y') / z * c['f'], c['f'] / z
def lens(which, blur=True):
    s = SHOT[which]; W, H = s['size']; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); link(o); q = cam(which); o.location = q['o']; o.rotation_euler = (-PITCH, 0, 0); c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36.; c.lens = q['f'] / W * 36.; c.shift_x = -(s['at'][0] - W / 2) / W; c.shift_y = (s['at'][1] - H / 2) / W; c.clip_end = 300
    if blur: c.dof.use_dof = True; c.dof.focus_distance = DIST - .5; c.dof.aperture_fstop = c.lens / 1000 / (2 * .075) ; c.dof.aperture_blades = 7
    sc = bpy.context.scene; sc.camera = o; sc.render.resolution_x, sc.render.resolution_y = W, H; return o
def light(kind, name, p, to, col, e, size=1., **k):
    from mathutils import Vector
    l = bpy.data.lights.new(name, kind); l.color = col; l.energy = e
    if kind == 'AREA': l.shape = 'DISK'; l.size = size
    else: l.shadow_soft_size = size
    for a, b in k.items(): setattr(l, a, b)
    o = link(bpy.data.objects.new(name, l)); o.location = p; o.rotation_euler = (Vector(p) - Vector(to)).to_track_quat('Z', 'Y').to_euler(); return o
def lamps():
    light('AREA', 'spill', (-3, 6, 9), (0, -.4, 7), (1., .72, .45), 70, 2.)
    light('SPOT', 'lamp', (-5.6, 8.6, 5.2), (.1, .2, -.4), (1., .65, .35), 17500, .55, spot_size=.86, spot_blend=1.)
    light('SPOT', 'boardlamp', (-6.5, 7.5, -1.5), (-.4, 1.9, -7.2), (1., .66, .36), 2600, .5, spot_size=1.25, spot_blend=1.)
    light('AREA', 'window', (6.5, 7.5, -10.5), (0, .5, 0), (.36, .56, 1.), 1000, 4.)
    light('AREA', 'fill', (5.5, 4.5, 9), (0, .4, 0), (.62, .72, 1.), 30, 6.)
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .15, .30, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .10

def stick(b, x, y, z, L, w, mat, r=(0, 0, 0), h=.075):   # a lolly stick, along z
    n = 9; o = [(math.cos(a) * w / 2, -(L / 2 - w / 2) - math.sin(a) * w / 2) for a in np.linspace(math.pi, 0, n)[::-1] * 1.] ; o = [(w / 2 * math.cos(a), -(L - w) / 2 - w / 2 * math.sin(a)) for a in np.linspace(0, math.pi, n)] + [(-w / 2 * math.cos(a), (L - w) / 2 + w / 2 * math.sin(a)) for a in np.linspace(0, math.pi, n)]
    m = len(o); v = []; e = .014
    for y1, k in ((-h / 2, 1 - e / w * 2), (-h / 2 + e, 1), (h / 2 - e, 1), (h / 2, 1 - e / w * 2)): v += [(q[0] * k, y1, q[1] * k) for q in o]
    f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(3) for j in range(m)] + [tuple(range(m)), tuple(range(3 * m, 4 * m))[::-1]]; b.raw(v, f, mat, K.mat4((x, y, z), r), smooth=False)
STICK = ['#ecc78d', '#e3b677', '#f2d3a0', '#dcab6a']
def rope(b, x, y, z, R, turns, mat, along='z', w=.09):   # string wound round something
    P = []; n = 14 * turns
    for i in range(n + 1): a = i / 14 * math.tau; P.append((x - w / 2 + w * i / n, y + R * math.cos(a), z + R * math.sin(a)))
    b.tube(P, .02, mat, 6, 2)
def melted(name, k, mat, vox, shape=None, colour=None, sm=4): return K.melt(k, vox, sm, shape, colour, mat, None, name)
def pressed(amp, k, seed=0): return lambda p: amp * fbm(p * k + seed, 4)

def pond():
    nx, nz = 420, 420; X = np.linspace(-11, 11, nx); Z = np.linspace(-7.6, 4.7, nz); x, z = np.meshgrid(X, Z); P = np.stack([x.ravel(), 0 * x.ravel(), z.ravel()], 1)
    warp = .85 * fbm(P * (.16, 1, .30) + 4, 4) + .22 * fbm(P * (.55, 1, .8) + 9, 3); ph = P[:, 2] * 2.05 + warp * 2.3; band = np.floor(ph); t = ph - band; h = .20 * np.clip(np.sin(t * math.pi), 0, 1) ** .42 + .10 * fbm(P * (1.1, 1, 1.3), 2)
    R = np.random.RandomState(3); pick = R.randint(0, 6, 80); pal = np.array([lin(q) for q in ('#2068b4', '#2b7fcf', '#3f97de', '#1c5da6', '#5cb0e8', '#2873c0')]); c = pal[pick[(band.astype(int)) % 80]]; foam = (R.rand(80) > .87)[band.astype(int) % 80] & (np.abs(t - .5) < .26 + .2 * fbm(P * (.7, 1, 1), 3)); c[foam] = lin('#a9d8ee')
    near = np.clip(1 - np.maximum(np.abs(P[:, 0]) - 2.2, 0) ** 2 - np.maximum(np.abs(P[:, 2]) - 1.0, 0) ** 2 * 1.5, 0, 1); c = c * .80 * (1 + .25 * near[:, None])
    # the shore: a hand pressed bend, water goes down under it
    P[:, 1] = h - .12; k = Kit(); f = [(j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1) for j in range(nz - 1) for i in range(nx - 1)]; k.raw(P, f, water()); o = k.obj('water'); a = np.ones((len(P), 4), np.float32); a[:, :3] = c; o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', a.ravel()); return o
def shore():
    gr = clay('#5f8f2f', 1.2, name='grass', k=.6); g2 = clay('#7aa63a', 1.2, name='g2', k=.6); k = Kit(); R = random.Random(4)
    for i in range(34):   # lumps of green pushed together behind the water
        x = -11 + i * .67; k.ball(x + R.uniform(-.2, .2), -.25, -7.4 - R.uniform(0, .5) - .02 * abs(x), R.uniform(.7, 1.1), R.uniform(.45, .66), R.uniform(.7, 1.1), gr)
    k.box(0, -.1, -10.6, 26, .55, 6.2, gr, b=.2); melted('bank', k, gr, .09, pressed(.09, 1.1), None, 6)
    k = Kit(); 
    for x, z, w, h in ((-7.5, -12.5, 5, 1.7), (3, -13.2, 7, 2.1), (9, -11.8, 4, 1.5)): k.ball(x, -.2, z, w, h, 2.6, g2)
    melted('hills', k, g2, .14, pressed(.14, .8), None, 5)
    k = Kit(); st = clay('#b9aa97', 1.2, name='st')   # pebbles along the shore
    for i in range(26): x = R.uniform(-9, 9); q = R.uniform(.1, .26); k.lump(x, .12, -6.75 + R.uniform(-.2, .25), q * 1.3, q * .7, q, st, .12, 3, 1.4, i)
    for x, z, q in ((-4.4, 3.8, .3), (-3.7, 4.2, .2), (4.3, 3.9, .34), (5.0, 3.5, .2), (3.6, 4.4, .16)): k.lump(x, .08, z, q * 1.3, q * .75, q, st, .12, 3, 1.4, x)
    k.obj('pebbles')
    rim = Kit(); rm = clay('#8a5a33', 1.3, name='rim'); pts = [(-11, .02, 4.7), (-6, .06, 4.95), (-2, .03, 4.8), (2, .06, 4.95), (6, .03, 4.75), (11, .05, 4.9)]; rim.tube(pts, .27, rm, 18, 14); melted('rim', rim, rm, .05, pressed(.06, 1.6), None, 3)
def raft():
    b = Kit(); R = random.Random(8); z = -.92; i = 0
    while z < .98:
        r = R.uniform(.135, .17); L = 4.2 + R.uniform(-.16, .16); y = RAFT - r; x = R.uniform(-.06, .06); m = M.wood(['#a8703c', '#b98148', '#95602f', '#c08c52'][i % 4], 'x', .6, 1.1, .7, .3); e = M.wood('#dcb57c', 'y', .7, 2.4, .2, .15); z += r
        v = Kit(); prof = [(r * .93, -L / 2), (r, -L / 2 + .03), (r * R.uniform(.94, 1.03), -L / 6), (r * R.uniform(.96, 1.05), L / 6), (r, L / 2 - .03), (r * .93, L / 2)]; b.lathe(x, y, z, prof, m, (0, 0, P2), 22)
        for q in (-1, 1): b.can(x + q * (L / 2 + .001), y, z, r * .92, r * .92, .012, e, (0, 0, P2), 22)
        if R.random() > .4: b.ball(x + R.uniform(-1.6, 1.6), y + r * .55, z + r * .7, .07, .045, .05, m)
        z += r + .005; i += 1
    s = M.cloth('#b99a63', 60.)
    for x in (-1.82, 1.82):
        for dx in (-.08, -.02, .045): b.tube([(x + dx, -.02, -1.0), (x + dx + .01, RAFT - .02, -.96)] + [(x + dx + R.uniform(-.012, .012), RAFT + .02 + .012 * (i % 2), -.86 + i * .215) for i in range(9)] + [(x + dx, RAFT - .02, 1.0), (x + dx, -.02, 1.05)], .030, s, 8, 5)
        b.ball(x - .02, RAFT + .05, .62, .10, .05, .075, s); b.tube([(x, RAFT + .06, .62), (x + .16, RAFT + .10, .70), (x + .27, RAFT + .03, .66)], .024, s, 7)
    b.obj('raft'); f = Kit(); fm = clay('#cfeaf5', .6, .2, .3, name='foam')    # clay foam where the logs lie in the water
    for i in range(46): a = i / 46 * math.tau; c, q = math.cos(a), math.sin(a); x = 2.25 * np.sign(c) * abs(c) ** .35; zz = 1.08 * np.sign(q) * abs(q) ** .35; r = R.uniform(.07, .14); f.ball(x + R.uniform(-.05, .05), .03, zz + R.uniform(-.04, .04), r * 1.4, r * .6, r, fm)
    melted('foam', f, fm, .028, pressed(.02, 5), None, 3)
def jetty(s):
    b = Kit(); R = random.Random(20 + s); x0, x1 = (-1.95, 1.98) if s == 0 else (-3.05, 3.05); y = (MINE if s == 0 else HIS); z = SEAT(s, 0)[2]; w = .30 if s == 0 else .42; L = 1.05 if s == 0 else 1.5; n = int((x1 - x0) / (w + .03)); q = .045 if s == 0 else .075
    for i in range(n): x = x0 + (i + .5) * (x1 - x0) / n; stick(b, x, y - .11 - q / 2 + R.uniform(-.006, .006), z + R.uniform(-.05, .05), L, w, M.wood(R.choice(STICK), 'z', .6, 1.3, .3, .35), (0, R.uniform(-.04, .04), R.uniform(-.02, .02)), q)
    dw = M.wood('#8c5a30', 'x', .6)
    for dz in (-.28, .28): b.can(0, y - .11 - q * 1.6, z + dz * L, .05, .05, x1 - x0 + .1, dw, (0, 0, P2), 12)
    pw = M.wood('#7a4a26', 'y', .6)
    for x in (x0 + .14, 0, x1 - .14):
        for dz in (-.42, .42): b.can(x, (y - .1) / 2 - .1, z + dz * L, .062 if s == 0 else .085, .07 if s == 0 else .1, y + .35 if dz < 0 else y + .15, pw, n=14)
        if s: rope(b, x, y - .3, z + .42 * L, .1, 4, M.cloth('#d8c7a0', 60.), w=.0)
    b.obj('jetty'); c = Kit(); cm = clay('#e9b71c' if s == 0 else '#7a3aa0', 1.4, name='seat%d' % s)
    for n in range(6): p = SEAT(s, n); r = .255 if s == 0 else .40; c.lathe(p[0], p[1] - .11, p[2], [(r * .8, 0), (r, .015), (r * 1.02, .05), (r * .96, .09), (r * .7, .105), (0, .095)], cm, n=30)
    o = melted('seats%d' % s, c, cm, .02, pressed(.018, 5, 3), None, 2)
def tree(b, x, z, h, kind, R):
    if kind == 0:   # rolled cone tree, three skirts
        m = clay('#24603a', 1.1, name='fir', k=.8); 
        for i in range(4): u = i / 4; b.lathe(x, h * (.18 + u * .72), z, [(h * .30 * (1 - u * .72), 0), (h * .24 * (1 - u * .72), h * .1), (h * .05, h * .26), (0, h * .28)], m, (R.uniform(-.06, .06), R.uniform(0, 6), R.uniform(-.06, .06)), 16)
    else:   # broccoli
        m = clay(['#3f7a2c', '#4d8a34'][kind % 2], 1.1, name='bro%d' % (kind % 2), k=.8); 
        for i in range(16): a = i * 2.4; u = i / 15; r = h * .30 * math.sqrt(1 - (u * .9) ** 2); b.lump(x + math.cos(a) * r, h * (.52 + .36 * u), z + math.sin(a) * r, h * .17, h * .155, h * .17, m, .22, 4, 2.6, i)
    b.can(x, h * .18, z, h * .05, h * .075, h * .5, clay('#7c5130', 1., name='trunk'), n=12)
def back():
    R = random.Random(12); b = Kit()
    for x, z, h, k in ((-9.2, -9.5, 3.6, 0), (-7.3, -8.4, 2.5, 1), (-5.4, -10.4, 3.4, 2), (-3.6, -9.6, 2.7, 0), (3.6, -9.4, 2.6, 1), (5.2, -8.3, 3.3, 0), (7.2, -9.5, 2.8, 2), (9.4, -8.6, 3.8, 0), (1.3, -11.6, 3.1, 0), (-1.6, -12, 2.6, 1)): tree(b, x, z, h, k, R)
    for x, z, h, c, rf in ((-2.0, -10.9, 1.9, '#d9b48a', '#a8322a'), (4.5, -11.4, 2.0, '#c9cbb4', '#2f5f7a'), (-7.8, -11.2, 1.9, '#d7a390', '#5b4a2c')):
        w = clay(c, .9, name='wall'); b.box(x, h / 2, z, 1.7, h, 1.4, w, (0, .15, 0), b=.08); r = clay(rf, .9, name='roof'); b.box(x - .48, h + .42, z, 1.35, .16, 1.75, r, (0, .15, .75), b=.05); b.box(x + .48, h + .42, z, 1.35, .16, 1.75, r, (0, .15, -.75), b=.05); b.box(x + .55, h + .95, z - .1, .26, .7, .26, w, b=.04)
        for q in (-.38, .38): b.box(x + q, h * .56, z + .72, .36, .46, .05, M.glow('#ffb450', 9.), (0, .15, 0), b=.02)
    b.obj('trees')
    # the board: a square biscuit, chocolate in the middle, on two sticks
    b = Kit(); bx, by, bz = -1.75, 2.36, -6.9; bm = biscuit(); N = 11
    b.box(bx, by, bz, 2.3, 1.12, .26, bm, b=.09)
    for i in range(N): t = -1.05 + i * 2.10 / (N - 1); [b.ball(bx + t, by + q * .57, bz, .12, .10, .13, bm) for q in (-1, 1)]
    for i in range(5): t = -.42 + i * .21; [b.ball(bx + q * 1.15, by + t, bz, .10, .12, .13, bm) for q in (-1, 1)]
    melted('biscuit', b, bm, .03, lambda p: .03 * fbm(p * 5, 4), None, 2); b = Kit(); cm = biscuit('#3a1c10', 1); b.box(bx, by, bz + .10, 1.95, .82, .18, cm, b=.08); melted('choc', b, cm, .03, pressed(.02, 3), None, 3)
    b = Kit(); [b.can(bx + q, 1.0, bz - .1, .075, .075, 2.3, M.wood('#b07c48', 'y')) for q in (-.8, .8)]
    # the cup on its cotton reel
    cx, cz = 2.1, -6.8; rw = M.wood('#c99a5e', 'y', .5); [b.lathe(cx, y, cz, [(.44, 0), (.46, .03), (.44, .14), (.34, .2)] if y < .5 else [(.34, 0), (.44, .06), (.46, .17), (.44, .2)], rw, n=28) for y in (.12, .98)]; rd = M.cloth('#b52418', 60.)
    for i in range(22): b.ring(cx, .33 + i * .031, cz, .355, .02, rd, (P2, 0, 0), n=32, k=6)
    b.obj('reel'); b = Kit(); go = clay('#e8a81c', .8, .3, .1, name='gold'); b.lathe(cx, 1.18, cz, [(.30, 0), (.31, .06), (.12, .13), (.07, .3), (.10, .4), (.34, .56), (.43, .86), (.46, 1.08), (.38, 1.08), (.33, .85), (0, .7)], go, n=30)
    for q in (-1, 1): b.tube([(cx + q * .42, 2.12, cz), (cx + q * .72, 2.16, cz), (cx + q * .70, 1.86, cz), (cx + q * .32, 1.74, cz)], .055, go, 10)
    melted('cup', b, go, .022, pressed(.015, 4), None, 3)
    # flags of cut paper on a string
    b = Kit(); s = M.cloth('#d8c7a0', 60.); cols = ['#d4392b', '#f0b32c', '#2ea38c', '#e9dfc8', '#d9709a', '#3f78c0']; R = random.Random(2); k = 0
    for (xa, ya, za), (xb, yb, zb), sag in (((-6.6, 3.6, -6.2), (-.55, 3.5, -7.0), .62), ((-.55, 3.5, -7.0), (6.8, 3.9, -6.2), .85)):
        p = lambda t: (xa + (xb - xa) * t, ya + (yb - ya) * t - sag * 4 * t * (1 - t), za + (zb - za) * t); b.tube([p(t) for t in np.linspace(0, 1, 9)], .016, s, 6); n = int(abs(xb - xa) / .56)
        for i in range(n):
            c = p((i + .5) / n); w, h = .20, R.uniform(.40, .47); tw, cu = R.uniform(-.35, .35), R.uniform(.03, .09); v = []
            for r in range(5): u = r / 4; [v.append((q * w * (1 - u), -h * u, cu * math.sin(u * 3) + .03 * q * (1 - u))) for q in (-1, 0, 1)]
            b.raw(v, [(3 * r + e, 3 * r + e + 1, 3 * r + e + 4, 3 * r + e + 3) for r in range(4) for e in (0, 1)], cut(cols[k % 6]), K.mat4(c, (R.uniform(-.1, .2), tw, R.uniform(-.1, .1)))); k += 1
    [b.can(x, 1.7, z, .055, .055, 3.8, M.wood('#b07c48', 'y')) for x, z in ((-6.6, -6.2), (-.55, -7.05), (6.8, -6.2))]; b.obj('flags')
def studio():
    light('AREA', 'shelf', (-9, 13, -20), (-10, 5, -27), (1., .6, .32), 900, 3.)
    b = Kit(); b.box(0, -.30, 4.3, 23, .34, 1.9, M.wood('#c79a62', 'x', .5, .5, .4, .3), b=.05); tb = M.wood('#6b4226', 'x', .42, .35, .5, .3, .3)
    for i in range(7): b.box(0, -.62, 12 - i * 5.2, 90, .3, 5.14, tb, b=.03)
    b.box(0, 9, -30, 90, 40, .4, M.paint('#27324a', .9, 0, 0, .3), b=0); b.box(7.2, 9.2, -29.6, 13, 11, .1, M.glow('#2a4a8c', .55), b=0); wf = M.wood('#3a2417', 'y')
    for x in (.7, 7.2, 13.7): b.box(x, 9.2, -29.4, .45, 11.4, .4, wf)
    for y in (3.6, 9.2, 14.8): b.box(7.2, y, -29.4, 13.4, .45, .4, wf)
    R = random.Random(5)
    for i in range(26): b.ball(R.uniform(1.2, 13.2), 4 + R.random() ** 2 * 6, -29.3, .13, .13, .05, M.glow(R.choice(['#ffb45a', '#ffd9a0', '#ff8a4a', '#bcd6ff']), R.uniform(8, 26)), n=2)
    sh = M.wood('#5a3820', 'x'); cols = ['#c9402f', '#e8a92a', '#2f9d88', '#d87aa0', '#3d74b8', '#8c5fb0', '#dccfb0', '#6f9a35']
    for y in (3.2, 7.2): 
        b.box(-13, y, -26, 27, .35, 3, sh)
        for i in range(15): x = -25.4 + i * 1.75; r = R.uniform(.5, .72); h = R.uniform(1.1, 2.2); c = R.choice(cols); b.can(x, y + .2 + h / 2, -25.6, r, r, h, clay(c, 0, name='jar'), n=20); b.can(x, y + .3 + h, -25.6, r * 1.05, r * 1.05, .25, M.wood('#b98a55', 'y'), n=20)
    # on the table in front: tools and lumps of clay the figures came from
    b.can(-4.6, -.33, 7.3, .09, .12, 4.6, M.wood('#c08a4e', 'x', .4, 1., .3, .2, .3), (0, .22, P2), 16); b.ball(-6.9, -.33, 7.8, .5, .07, .14, M.iron('#a9a8a0', .1), (0, .22, 0)); b.can(5.4, -.36, 7.6, .07, .07, 4.2, M.paint('#c23a28', .3), (0, -.3, P2), 12)
    for x, z, r, c in ((-7.4, 5.9, .55, '#2fae96'), (-8.4, 6.9, .42, '#e58aa0'), (7.0, 5.9, .62, '#d8321f'), (8.0, 6.7, .5, '#f0ac20'), (6.3, 6.9, .34, '#6d3a86'), (2.7, 6.6, .24, '#efe0bd'), (-1.9, 6.5, .2, '#d8321f')): b.lump(x, -.47 + r * .8, z, r, r * .84, r, clay(c, 1.6, name='lump'), .10, 5, 1.3, x)
    b.obj('studio')
    # the desk lamp that makes the light, left of the raft; a paper boat and buttons on the right (only the laptop sees them)
    b = Kit(); en = M.paint('#b8321f', .28, .8, .3); br = M.brass(); hx, hy, hz = -3.95, 2.05, -2.5; ax = (-.55, 0, .80); b.tube([(-8.6, -.2, -3), (-8.4, 2.6, -2.8), (-6.4, 3.7, -2.5), (hx - .5, hy + .60, hz)], .075, br, 12); b.ball(hx - .5, hy + .6, hz, .14, .14, .14, br)
    b.lathe(hx, hy, hz, [(.88, -.42), (.9, -.40), (.72, .06), (.36, .48), (.22, .60), (.18, .84), (0, .86)], en, ax, 40); b.lathe(hx, hy, hz, [(.865, -.41), (.68, .05), (.32, .44), (0, .5)], M.paint('#f4ead2', .3, 0, 0), ax, 40); bu = K.rot(*ax) @ K.Vector((0, -.22, 0)); b.ball(hx + bu.x, hy + bu.y, hz + bu.z, .27, .27, .27, M.glow('#ffc070', 60.)); b.obj('desklamp')
    b = Kit(); pw = M.paper('#e9e2d0'); v = [(-1, .62, 0), (1, .62, 0), (0, 0, .0), (-.62, 0, .0), (.62, 0, 0), (0, .36, .42), (0, .36, -.42), (0, 1.15, 0), (-.45, .42, 0), (.45, .42, 0)]
    b.raw(v, [(0, 3, 5), (3, 4, 5), (4, 1, 5), (0, 6, 3), (3, 6, 4), (4, 6, 1), (8, 5, 7), (5, 9, 7), (8, 7, 6), (6, 7, 9)], pw, K.mat4((5.1, .08, -1.4), (0, .5, .04), (.95, .95, .95)), smooth=False); b.obj('boat')
    b = Kit()
    for x, z, r, c in ((4.7, 2.9, .33, '#e9d9b4'), (5.6, 3.3, .27, '#c0392b'), (-4.9, 2.7, .30, '#e8b23a')):
        q = clay(c, 1., .1, name='button'); b.lathe(x, .10, z, [(r, 0), (r, .06), (r * .9, .10), (r * .78, .07), (0, .07)], q, (R.uniform(-.1, .1), 0, R.uniform(-.1, .1)), 28); [b.can(x + a * r * .25, .175, z + d * r * .25, r * .11, r * .11, .02, M.iron(), n=10) for a in (-1, 1) for d in (-1, 1)]
    b.obj('buttons')
def build(what='all'):
    lamps(); pond(); raft(); jetty(0); jetty(1); shore()
    if what == 'all': back(); studio()
