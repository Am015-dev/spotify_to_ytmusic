"""The hobby table: layout, train, giants, lamps, camera. build(tall) -> S (lists: grass, front, cars, door, lamps)."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
import kit as K, mats as M
from kit import Kit, link, empty, noise, fbm, melt, lin
P2 = math.pi / 2
L, D, FLOOR, ROOF = 3.1, 1.5, .5, 2.2
PLAN = {
  'tall': dict(C=[(-1.72, 5, -4), (1.72, 5, -4), (1.72, 2.5, -2), (-1.72, 2.5, -2), (-1.72, 0, 0)], dir=(0, .3, 1), fov=20, size=(804, 1640), pad=(196, 372), fit=[(-3.5, 0, 1), (3.5, 0, 1), (-3.4, 9.55, -4), (3.4, 9.55, -4)]),
  'wide': dict(C=[(-6.8, 0, 0), (-3.4, 0, 0), (0, 0, 0), (3.4, 0, 0), (6.8, 0, 0)], dir=(0, .2, 1), fov=22, size=(2048, 1152), pad=(20, 330), fit=[(-9.0, 0, 1), (9.0, 0, 1), (-8.4, 5.6, 0), (8.4, 5.6, 0)])}
SKIN = [('#23694a', '#a8332a'), ('#a3263f', '#6a2434'), ('#2468a4', '#23476f'), ('#cc6a20', '#7d4420'), ('#5d8f35', '#36582a'), ('#2a8f8a', '#1d5654'), ('#7a56a6', '#48306b')]
LOOK = [0, 1, 2, 3, 4, 3, 1]   # the 6th and 7th car: crates and sofas again, in other tin
class S: pass

def place(P, car, up=0, slot=0): c = P['C'][car]; return (c[0] + (slot * .92 if car else .72 + slot * .5), c[1] + (ROOF + .02 if up else FLOOR + .03), c[2] + .33)

# ---------------------------------------------------------------- the train
def wheel(b, x, y, z, R, col, spokes=10):
    b.ring(x, y, z, R * .9, R * .1, M.iron('#4a4844', .25)); b.can(x, y, z - .02, R * .98, R * .98, .05, M.iron(), (P2, 0, 0), 28); b.ring(x, y, z + .012, R * .74, R * .06, M.paint(col))
    for i in range(spokes): a = i * math.tau / spokes; b.box(x + math.cos(a) * R * .42, y + math.sin(a) * R * .42, z + .012, R * .7, R * .09, .025, M.paint(col), (0, 0, a))
    b.can(x, y, z + .03, R * .16, R * .2, .07, M.brass(), (P2, 0, 0), 14)
def bulb(s, x, y, z, k=1., car=0):
    b = s.k; b.can(x, y + .10, z, .012, .012, .12, M.iron(), n=6); b.lathe(x, y, z, [(.15, -.02), (.145, -.012), (.05, .045), (.028, .075), (.0, .08)], M.paint('#d9cfae', .25, .6), n=20); b.lathe(x, y, z, [(.142, -.018), (.045, .035), (0, .04)], M.paint('#efe6cd', .3, 0), n=20)
    b.ball(x, y - .03, z, .042, .05, .042, M.glow('#ffb45a', 60.)); l = bpy.data.lights.new('bulb', 'POINT'); l.color = (1, .62, .29); l.energy = 17 * k; l.shadow_soft_size = .07; o = link(bpy.data.objects.new('bulb', l), s.cars[car]); o.location = Vector((x, y - .13, z)) - s.piv[car]; s.lamps.append(o)
def window(s, x, y, z, w, h, curtain=None):
    b = s.k; W = M.wood('#6b4022')
    for q in (-1, 1): b.box(x + q * (w / 2 + .02), y, z + .03, .06, h + .1, .07, W); b.box(x, y + q * (h / 2 + .02), z + .03, w + .1, .06, .07, W)
    b.box(x, y, z + .02, .025, h, .03, W); b.box(x, y + h * .18, z + .02, w, .025, .03, W); b.box(x, y, z, w, h, .012, M.glass(), b=0); b.box(x, y - h / 2 - .03, z + .08, w + .16, .03, .12, W)
    if curtain:
        for q in (-1, 1):
            v = []; n = 26
            for i in range(n):
                u = i / (n - 1)
                for j in range(7): t = j / 6; pinch = 1 - .55 * math.sin(t * 2.6) ** 2 * (t > 0); v.append((x + q * (w / 2 + .06 - u * .24 * pinch), y + h / 2 + .06 - t * (h + .08), z + .1 + .018 * math.sin(u * 21)))
            b.raw(v, [(i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7) for i in range(n - 1) for j in range(6)], M.cloth(curtain))
        b.can(x, y + h / 2 + .07, z + .1, .012, .012, w + .3, M.brass(), (0, 0, P2), 8)
def wagon(s, c, i, x0, x1):
    X, Y, Z = c; w = x1 - x0; m = X + (x0 + x1) / 2; R = random.Random(i + 3); j = LOOK[i]; b = s.k; f = s.f; tin = M.paint(SKIN[i][0]); rf = M.paint(SKIN[i][1], .5, 1.1, .9); br = M.brass(); ir = M.iron(); zb = Z - D / 2
    # underframe
    b.box(m, Y + .36, Z, w - .1, .16, D - .25, ir); b.box(m, Y + .455, Z, w + .04, .1, D + .06, tin); b.box(m, Y + .455, Z + D / 2 + .034, w - .12, .016, .008, br, b=0)
    for k in range(int(w / .155)): b.ball(m - w / 2 + .09 + k * .155, Y + .488, Z + D / 2 + .03, .013, .013, .01, br, n=2); b.ball(m - w / 2 + .09 + k * .155, Y + .423, Z + D / 2 + .03, .013, .013, .01, br, n=2)
    for q in (-1, 1):
        cx = m + q * (w / 2 - .62); b.box(cx, Y + .27, Z + .66, .78, .06, .07, ir); b.box(cx, Y + .33, Z + .68, .2, .12, .06, ir)
        for o in (-.27, .27): wheel(b, cx + o, Y + .235, Z + .6, .2, '#5a1c17', 8); b.box(cx + o, Y + .25, Z + .70, .11, .11, .05, ir); b.ball(cx + o, Y + .25, Z + .73, .03, .03, .02, br, n=2)
        for o in range(4): b.ring(cx + q * -.0 + (o - 1.5) * .035, Y + .33, Z + .72, .03, .008, ir, (0, P2, 0), n=12, k=5)
        b.can(m + q * (w / 2 + .09), Y + .40, Z + .45, .07, .07, .035, M.iron('#5b5852'), (0, 0, P2), 16); b.can(m + q * (w / 2 + .05), Y + .40, Z + .45, .035, .035, .1, ir, (0, 0, P2), 10)
    b.tube([(m - w * .22, Y + .3, Z + .6), (m - w * .1, Y + .19, Z + .62), (m + w * .1, Y + .19, Z + .62), (m + w * .22, Y + .3, Z + .6)], .014, ir, 6)
    # floor boards, one by one
    n = 21; bw = (w - .08) / n
    for k in range(n): b.box(m - w / 2 + .04 + (k + .5) * bw, Y + .515 + R.uniform(-.004, .004), Z, bw - .008, .035, D - .06, M.wood(R.choice(['#a5713f', '#8f5f33', '#b07c48']), 'z', wear=.3), (0, 0, R.uniform(-.01, .01)))
    # back wall round its windows
    win = [] if j in (0, 3) else [-.75, .75]; ww, wh, wy = .74, .5, Y + 1.56; y0, y1 = Y + .53, Y + 2.06; edges = [-w / 2] + sum([[a - ww / 2, a + ww / 2] for a in win], []) + [w / 2]; wall = M.paper(['#d8b981', '#c98f7e', '#b9c4bb', '#c7a06a', '#c9bd8a'][j])
    def panel(a, e, lo, hi): b.box(m + (a + e) / 2, (lo + hi) / 2, zb + .03, e - a, hi - lo, .05, wall, b=0); b.box(m + (a + e) / 2, (lo + hi) / 2, zb - .02, e - a, hi - lo, .05, tin, b=0)
    for k in range(0, len(edges), 2): panel(edges[k], edges[k + 1], y0, y1)
    for a in win: panel(a - ww / 2, a + ww / 2, y0, wy - wh / 2); panel(a - ww / 2, a + ww / 2, wy + wh / 2, y1); window(s, m + a, wy, zb + .03, ww, wh, {1: '#7a1626', 4: '#8c7a3c'}.get(j))
    wc = {0: '#5b3a20', 1: '#5a2a1c', 2: '#2e5f74', 3: '#8a5a2e', 4: '#4c5a2c'}[j]; hh = 1.45 if j == 3 else .62; n = 20
    for k in range(int(w / .15)): q = w / int(w / .15); b.box(m - w / 2 + (k + .5) * q, y0 + hh / 2, zb + .07, q - .012, hh, .03, M.wood(wc, 'y', .5, wear=.35), b=.01)
    if j != 3: b.box(m, y0 + hh + .015, zb + .085, w - .1, .05, .07, M.wood('#5e3519')); 
    b.box(m, y0 + .035, zb + .1, w - .1, .07, .04, M.wood('#4a2a16'))
    # ends: wall, doorway, front post with the bare cut edge
    for q in (-1, 1):
        x = m + q * (w / 2 - .03); door = i == 2 and q == s.side
        b.box(x, Y + 1.29, Z - .53, .06, 1.54, .44, tin); b.box(x - q * .035, Y + 1.29, Z - .53, .02, 1.5, .4, wall, b=0); b.box(x, Y + 1.99, Z, .06, .16, D, tin)
        f.box(x, Y + 1.29, Z + .69, .075, 1.54, .10, tin); f.box(x, Y + 1.29, Z + .745, .05, 1.54, .018, M.cream())
        if door:
            s.door = empty(Vector((x, Y + .53, Z - .31)) - s.piv[i], s.cars[i]); t = Kit(); dm = M.paint('#2c6b98', .4); t.box(0, .72, .47, .045, 1.40, .92, dm); t.box(0, .72, .47, .055, 1.28, .78, M.paint('#d9c08a', .45)); t.box(0, .36, .47, .062, .46, .62, dm); t.box(0, 1.08, .47, .064, .46, .56, M.wood('#5e3519')); t.box(0, 1.08, .47, .068, .38, .48, M.glow('#33507a', .25))
            for h in (-1, 1): t.ball(h * .05, .68, .83, .03, .03, .03, br); t.can(h * .035, .68, .83, .012, .012, .05, br, (0, 0, P2), 8)
            t.obj('door', s.door)
        else: b.box(x, Y + 1.23, Z + .16, .035, 1.42, .92, M.wood(wc, 'y', .5)); b.ball(x - q * .04, Y + 1.15, Z + .5, .028, .028, .028, br)
    # roof: tin deck, seams, vents, a boardwalk; cream cut edge in front
    b.box(m, Y + 2.10, Z, w + .16, .09, D + .16, rf, b=.03); b.box(m, Y + 2.045, Z, w - .06, .025, D - .05, M.wood('#7b5228')); s.roof.append((m, w))
    f.box(m, Y + 2.025, Z + D / 2 + .01, w - .02, .10, .03, tin); f.box(m, Y + 1.968, Z + D / 2 + .012, w - .02, .018, .034, M.cream()); f.box(m, Y + 2.112, Z + D / 2 + .095, w + .17, .05, .03, br)
    for k in range(int(w / .5) + 1): x = m - w / 2 + .05 + k * (w - .1) / int(w / .5); b.box(x, Y + 2.15, Z, .035, .028, D + .1, rf)
    for k in range(int(w / .13)): f.ball(m - w / 2 + .06 + k * .13, Y + 2.10, Z + D / 2 + .11, .012, .012, .009, br, n=2)
    for k in range(3): b.box(m, Y + 2.178, Z - .42 + k * .13, w * .93, .025, .11, M.wood('#77746c', dust=.6, wear=.7), (0, 0, R.uniform(-.003, .003)))
    if i: b.can(m - w * .32, Y + 2.27, Z - .55, .07, .09, .16, M.iron()); b.can(m - w * .32, Y + 2.38, Z - .55, .02, .14, .07, M.iron()); 
    return m
def ladder(f, x, y, z):
    br = M.brass('#b98a3e', .35)
    for q in (-.125, .125): f.can(x + q, y + 1.27, z, .017, .017, 1.95, br, n=8)
    for i in range(8): f.can(x, y + .42 + i * .24, z, .013, .013, .25, br, (0, 0, P2), 8)
    for q in (-.125, .125): f.tube([(x + q, y + 2.24, z), (x + q, y + 2.36, z - .04), (x + q, y + 2.33, z - .2), (x + q, y + 2.2, z - .22)], .015, br, 7)
def crate(b, x, y, z, k, r=0):
    W = M.wood('#a8743c'); E = M.wood('#7d5126')
    b.box(x, y, z, k * .92, k * .92, k * .92, W, (0, r, 0)); c, q = math.cos(r), math.sin(r); h = k / 2
    for u, v, w, t, a in [(0, .44, 1, .13, 0), (0, -.44, 1, .13, 0), (.44, 0, .13, 1, 0), (-.44, 0, .13, 1, 0), (0, 0, 1.05, .11, .78)]: b.box(x + u * k * c + h * q, y + v * k, z - u * k * q + h * c, w * k, t * k, .035, E, (0, r, a))
def cheese(b, x, y, z, k):
    v = []; 
    for d in (-.24, .24): v += [(-.45, 0, d), (.45, 0, d), (.45, .46, d)]
    g = Kit(); m = M.paint('#e0a126', .5, .1, .2); g.raw(v, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], m)
    def dent(p):
        d = np.zeros(len(p))
        for hx, hy, r in [(.25, .14, .085), (.04, .1, .06), (.3, .33, .06), (-.14, .06, .04), (.36, .05, .04)]: d -= .8 * np.sqrt(np.maximum(0, r * r - (p[:, 0] - hx) ** 2 - (p[:, 1] - hy) ** 2)) * (np.abs(p[:, 2]) > .15)
        return d
    o = melt(g, .014, 6, dent, None, m, b.par, 'cheese'); o.location = Vector((x, y, z)) - b.org; o.scale = (k,) * 3
def inside(s, C):
    b = s.k; i = LOOK[s.i]; X, Y, Z = C[s.i]; z = Z - .6; br = M.brass(); W = M.wood
    if i == 0:
        b.box(X + .75, Y + .86, Z - .42, .86, .66, .52, M.iron('#39404c', .25)); b.box(X + .75, Y + .87, Z - .15, .70, .52, .04, M.iron('#565d68', .2)); b.ring(X + 1.0, Y + .87, Z - .115, .075, .014, br); b.can(X + 1.0, Y + .87, Z - .115, .03, .03, .04, br, (P2, 0, 0), 12)
        for k in range(3): b.box(X + 1.0, Y + .87, Z - .10, .15, .014, .014, br, (0, 0, k * 1.05))
        b.can(X + .62, Y + .9, Z - .11, .06, .06, .035, br, (P2, 0, 0), 20)
        for q in (-.3, .3):
            for r in (-.2, 0, .2): b.ball(X + .75 + q, Y + .87 + r, Z - .125, .015, .015, .012, br, n=2)
        cheese(b, X + .72, Y + 1.2, Z - .42, .74)
    if i == 1:
        V = M.cloth('#8e1d30', 60.)
        for q in (-.95, .95):
            g = Kit(); g.box(X + q, Y + .74, z + .16, .84, .17, .40, V); 
            for k in range(4): g.box(X + q - .315 + k * .21, Y + 1.0, z + .06, .20, .42, .14, V, b=.04)
            o = melt(g, .018, 5, None, None, V, b.par, 'sofa'); o.location = -b.org
            for k in range(3):
                for r in (0, 1): b.ball(X + q - .21 + k * .21, Y + .93 + r * .14, z + .135, .014, .014, .012, br, n=2)
            b.box(X + q, Y + .60, z + .16, .86, .1, .38, W('#4a2614')); b.tube([(X + q - .42, Y + 1.0, z), (X + q - .3, Y + 1.24, z + .02), (X + q, Y + 1.29, z + .02), (X + q + .3, Y + 1.24, z + .02), (X + q + .42, Y + 1.0, z)], .022, W('#5a2f16'), 8)
        b.can(X, Y + .72, z + .2, .19, .19, .03, W('#5a2f16')); b.can(X, Y + .6, z + .2, .025, .04, .22, br); b.can(X, Y + .79, z + .2, .035, .03, .09, M.paint('#e8dcc0', .2)); b.ring(X + .045, Y + .79, z + .2, .022, .007, M.paint('#e8dcc0', .2), n=12, k=5)
        b.box(X, Y + 1.6, z - .06, .34, .42, .03, br); b.box(X, Y + 1.6, z - .045, .27, .35, .02, M.paint('#4e6b58', .5))
    if i == 2:
        T = W('#b57a3e', wear=.4, coat=.3); b.box(X, Y + .93, z + .07, 2.3, .06, .32, T); b.box(X, Y + .72, z + .06, 2.2, .36, .22, M.paint('#d8c79e', .5, .8))
        for k in range(9): b.box(X - 1.0 + k * .25, Y + .72, z + .175, .02, .34, .015, M.paint('#1f527f'))
        for q, c in ((-.98, '#c98f4d'), (-.66, '#d8b0a0'), (.98, '#a56a38')):   # cookie jars
            b.lathe(X + q, Y + .96, z + .09, [(.10, 0), (.115, .02), (.115, .2), (.085, .24), (.085, .25)], M.glass(.12), n=22); b.can(X + q, Y + 1.225, z + .09, .06, .09, .045, br); b.ball(X + q, Y + 1.26, z + .09, .022, .022, .022, br)
            for k in range(9): b.can(X + q + .05 * math.cos(k * 2.4), Y + .985 + k * .021, z + .09 + .05 * math.sin(k * 2.4), .048, .048, .02, M.cookie(), (.5 * math.sin(k * 3), 0, .5 * math.cos(k * 5)), 14)
        b.can(X - .05, Y + 1.03, z + .09, .19, .19, .015, M.paint('#e9e2d0', .2, .2)); b.can(X - .05, Y + .99, z + .09, .03, .07, .07, M.paint('#e9e2d0', .2, .2))   # cake under glass
        for k in range(7): b.can(X - .05 + .11 * math.cos(k * 1.05) * (k < 6), Y + 1.055 + .03 * (k == 6), z + .09 + .11 * math.sin(k * 1.05) * (k < 6), .05, .05, .026, M.cookie(), (.15, 0, .2), 14)
        b.lathe(X - .05, Y + 1.04, z + .09, [(.175, 0), (.175, .1), (.13, .18), (.03, .215), (0, .22)], M.glass(.08), n=28); b.ball(X - .05, Y + 1.28, z + .09, .022, .022, .022, br)
        b.can(X + .5, Y + 1.02, z + .10, .07, .055, .12, M.paint('#b33a2c', .2)); b.can(X + .66, Y + 1.0, z + .12, .055, .04, .08, M.paint('#e9e2d0', .2)); b.box(X, Y + 1.68, z, .52, .025, .16, W('#6b4022'))
        for k, c in enumerate(('#b33a2c', '#e2c56a', '#5c8f86', '#d8cfb8')): b.can(X - .18 + k * .12, Y + 1.755, z, .042, .042, .12, M.paint(c, .35)); b.can(X - .18 + k * .12, Y + 1.82, z, .035, .044, .02, br)
        for q in (-.35, .35): b.can(X + q * 1.6, Y + .73, z + .26, .10, .10, .05, M.cloth('#9c2b26')); b.can(X + q * 1.6, Y + .62, z + .26, .018, .05, .2, br)
    if i == 3:
        for x, y, k, r in ((-1.1, .29, .54, .08), (-.52, .24, .44, -.12), (-1.0, .79, .40, -.1), (1.06, .29, .54, -.06), (1.12, .76, .36, .2), (.52, .18, .32, .2)): crate(b, X + x, Y + FLOOR + .03 + y - .02, z + .22, k, r)
        g = Kit(); C2 = M.cloth('#b39a6a', 90.); g.ball(X + .06, Y + .74, z + .2, .22, .24, .19, C2); g.ball(X + .06, Y + .94, z + .2, .08, .13, .08, C2); g.can(X + .06, Y + 1.05, z + .2, .11, .05, .08, C2); o = melt(g, .02, 4, lambda p: .02 * fbm(p * (9, 3, 9), 3), None, C2, b.par); o.location = -b.org; b.ring(X + .06, Y + 1.01, z + .2, .055, .014, W('#6b4022'), (P2, 0, 0))
        b.box(X + .12, Y + 1.44, z, 1.1, .04, .22, W('#6b4022')); 
        for q in (-.35, .6): b.box(X + q, Y + 1.36, z - .02, .03, .13, .16, br)
        for q, c, k in ((-.3, '#d01f5a', 1.), (0, '#1f9bd6', .8), (.28, '#5fc22f', .85), (.52, '#e08a1a', .7)): gem(b, X + q, Y + 1.47, z + .02, k, c)
        b.can(X - .45, Y + 1.6, z, .1, .1, .22, W('#7a4a24', 'y')); b.ring(X - .45, Y + 1.66, z, .1, .009, br, (P2, 0, 0)); b.ring(X - .45, Y + 1.54, z, .1, .009, br, (P2, 0, 0))
    if i == 4:
        ir = M.iron('#1d1d20', .35); b.lathe(X + 1.02, Y + .56, z + .2, [(.2, 0), (.24, .05), (.24, .42), (.27, .46), (.2, .5), (.08, .54)], ir); b.can(X + 1.02, Y + 1.55, z + .14, .055, .055, 1.0, ir)
        b.box(X + 1.02, Y + .80, z + .44, .24, .2, .03, ir); b.box(X + 1.02, Y + .80, z + .452, .17, .13, .02, M.glow('#ff6a1c', 14.)); 
        for k in range(4): b.box(X + .96 + k * .04, Y + .80, z + .468, .012, .15, .01, ir)
        b.can(X + 1.02, Y + 1.13, z + .2, .08, .1, .1, M.paint('#b33a2c', .25)); b.tube([(X + 1.1, Y + 1.12, z + .2), (X + 1.16, Y + 1.15, z + .2), (X + 1.18, Y + 1.2, z + .2)], .016, M.paint('#b33a2c', .25), 7)
        b.box(X - .72, Y + .66, z + .2, 1.44, .14, .46, W('#7a4a24')); b.box(X - 1.42, Y + .82, z + .2, .06, .5, .48, W('#6b4022')); b.box(X - .02, Y + .74, z + .2, .05, .34, .48, W('#6b4022'))
        g = Kit(); g.box(X - .72, Y + .78, z + .2, 1.34, .12, .44, M.cloth('#d9cdb0')); melt(g, .02, 5, None, None, M.cloth('#d9cdb0'), b.par).location = -b.org
        g = Kit(); g.box(X - .5, Y + .815, z + .22, .92, .12, .5, M.cloth('#3f5f8e')); g.box(X - .5, Y + .72, z + .47, .92, .22, .04, M.cloth('#3f5f8e'))
        def patch(p): q = ((np.floor(p[:, 0] / .13) + np.floor(p[:, 2] / .13) + np.floor(p[:, 1] / .13)) % 3).astype(int); return np.array([lin('#3b5c92'), lin('#b8503c'), lin('#d9c48a')])[q]
        melt(g, .018, 4, lambda p: .02 * fbm(p * 7, 3), patch, M.mini(), b.par).location = -b.org
        g = Kit(); g.ball(X - 1.18, Y + .9, z + .2, .19, .085, .19, M.cloth('#e6dcc4')); melt(g, .02, 2, lambda p: .02 * fbm(p * 8, 3), None, M.cloth('#e6dcc4'), b.par).location = -b.org
        b.box(X + .05, Y + 1.56, z - .03, .3, .36, .03, W('#6b4022')); b.can(X + .05, Y + 1.58, z - .01, .11, .11, .02, M.paint('#e8dcc0', .4), (P2, 0, 0)); b.box(X + .05, Y + 1.62, z + .005, .012, .08, .006, ir); b.box(X + .08, Y + 1.58, z + .005, .06, .012, .006, ir)
def gem(b, x, y, z, k, col):
    m = M.candy(col); b.raw([(math.cos(a) * r * k, h * k, math.sin(a) * r * k) for r, h in ((.05, 0), (.14, .12), (.09, .19)) for a in np.arange(6) * math.tau / 6], [(i * 6 + j, (i + 1) * 6 + j, (i + 1) * 6 + (j + 1) % 6, i * 6 + (j + 1) % 6) for i in range(2) for j in range(6)] + [tuple(range(6)), tuple(range(12, 18))[::-1]], m, K.mat4((x, y, z), (0, .3 + x, 0)), False)
def engine(s, c):
    b = s.k; X, Y, Z = c; g = M.paint(SKIN[0][0], .28); br = M.brass(); ir = M.iron(); rd = M.paint('#9c2a1e'); ax = (0, 0, P2)
    b.lathe(X - .1, Y + 1.02, Z, [(.5, 0), (.5, 1.28), (.49, 1.3)], g, ax, 40); b.lathe(X - 1.38, Y + 1.02, Z, [(.51, 0), (.51, .2), (.47, .24), (.2, .27), (0, .28)], ir, ax, 40)
    for x in (-.14, -.52, -.95, -1.37): b.ring(X + x, Y + 1.02, Z, .505, .017, br, (0, P2, 0), n=40)
    for x in (-1.45, -1.53):
        for k in range(26): a = k * math.tau / 26; b.ball(X + x, Y + 1.02 + .512 * math.sin(a), Z + .512 * math.cos(a), .012, .012, .012, ir, n=1)
    b.ring(X - 1.64, Y + 1.02, Z, .09, .012, br, (0, P2, 0)); b.box(X - 1.63, Y + 1.02, Z, .02, .03, .8, ir)
    b.lathe(X - 1.2, Y + 1.46, Z, [(.15, 0), (.11, .06), (.10, .34), (.15, .42), (.25, .56), (.26, .60), (.24, .62), (.2, .6), (.17, .5)], ir); b.ring(X - 1.2, Y + 2.05, Z, .255, .018, br, (P2, 0, 0))
    b.lathe(X - .68, Y + 1.46, Z, [(.22, 0), (.17, .05), (.165, .2), (.12, .30), (.0, .34)], br); b.lathe(X - .32, Y + 1.48, Z, [(.05, 0), (.05, .1), (.075, .13), (.09, .24), (.02, .28), (.02, .33)], br); b.tube([(X - .1, Y + 1.3, Z + .42), (X - .8, Y + 1.32, Z + .44), (X - 1.36, Y + 1.3, Z + .43)], .016, br, 7)
    b.box(X - .74, Y + .45, Z, 1.8, .1, 1.3, ir); b.box(X - .74, Y + .455, Z + .655, 1.8, .11, .03, rd); b.box(X - .74, Y + .455, Z + .672, 1.76, .014, .006, br, b=0)
    for x in (-1.24, -.5): wheel(b, X + x, Y + .34, Z + .6, .31, '#9c2a1e', 12)
    b.box(X - .87, Y + .30, Z + .70, .84, .055, .03, M.iron('#8d8a82', .1)); b.can(X - 1.25, Y + .30, Z + .70, .05, .05, .05, br, (P2, 0, 0), 14); b.can(X - .49, Y + .30, Z + .70, .05, .05, .05, br, (P2, 0, 0), 14); b.can(X - 1.58, Y + .46, Z + .56, .13, .13, .36, g, ax, 24); b.can(X - 1.77, Y + .46, Z + .56, .135, .135, .03, br, ax, 24); b.can(X - 1.3, Y + .4, Z + .72, .015, .015, .5, M.iron('#8d8a82', .1), (0, 0, P2 - .22), 8)
    for k in range(7): z = Z - .54 + k * .18; b.box(X - 1.86, Y + .2, z, .05, .36, .045, rd, (0, 0, -.55))
    b.box(X - 1.76, Y + .35, Z, .06, .1, 1.24, rd); b.box(X - 1.95, Y + .06, Z, .04, .05, 1.2, rd)
    b.can(X - 1.5, Y + 1.64, Z, .10, .12, .2, br, ax, 20); b.ball(X - 1.605, Y + 1.64, Z, .02, .085, .085, M.glow('#ffd9a0', 30.)); b.box(X - 1.45, Y + 1.54, Z, .12, .05, .14, ir)
    l = bpy.data.lights.new('head', 'SPOT'); l.energy = 160; l.color = (1, .75, .45); l.spot_size = 1.1; l.spot_blend = .8; l.shadow_soft_size = .08; o = link(bpy.data.objects.new('head', l), s.cars[0]); o.location = Vector((X - 1.68, Y + 1.64, Z)) - s.piv[0]; o.rotation_euler = K.rot(0, P2 - .0, 0).to_euler(); o.rotation_euler = Vector((1, .28, -.12)).to_track_quat('Z', 'Y').to_euler()
    # cotton wool on a wire
    R = np.random.RandomState(4); w = Kit(); ct = M.flock(('#d8d4cc', '#c9c5be', '#e4e0d8'), .5, 1.); v = []; F = []
    for px, py, r in ((-1.2, 2.22, .14), (-1.12, 2.42, .22), (-.92, 2.68, .29), (-.6, 2.92, .35), (-.2, 3.06, .3)):
        w.lump(X + px, Y + py, Z - .05, r, r * .85, r * .85, ct, .35, 4, 2.2)
        for k in range(int(5200 * r)):
            d = R.normal(size=3); d /= np.linalg.norm(d); p = np.array((X + px, Y + py, Z - .05)) + d * r * (.85 + .25 * fbm([d * 2 + px], 2)[0]); t = np.cross(d, R.normal(size=3)); t /= np.linalg.norm(t); a = len(v); q = np.cross(d, t) * .0022; ln = R.uniform(.06, .16)
            for j in range(4): u = j / 3; e = p + t * ln * (u - .3) + d * .06 * math.sin(u * 3) * R.uniform(.3, 1.2); v += [e - q, e + q]
            F += [(a + 2 * j, a + 2 * j + 1, a + 2 * j + 3, a + 2 * j + 2) for j in range(3)]
    w.raw(v, F, ct); w.obj('cotton')
def coupling(b, a, e):
    q = 1 if e[0] > a[0] else -1; ir = M.iron('#4b4a48'); br = M.brass()
    if abs(a[1] - e[1]) < .1: b.box(a[0] + q * 1.7, a[1] + .36, a[2] + .05, .34, .05, .07, ir); b.ring(a[0] + q * 1.7, a[1] + .35, a[2] + .1, .07, .018, br, sy=.7); return
    sx = 1 if a[0] > 0 else -1; n = 17   # around the bend: a chain down the rock
    for k in range(n + 1): u = k / n; b.ring(a[0] + sx * (1.62 + .22 * math.sin(u * 3.14)), a[1] + .36 + (e[1] - a[1]) * u, a[2] + .3 + (e[2] - a[2]) * u + .32 * math.sin(u * 3.14), .075, .02, br, (0, 1.4 if k % 2 else .15, .1 * math.sin(k)), sy=1.45, n=16, k=6)

# ---------------------------------------------------------------- the land
def ground(s, P, tall):
    C = P['C']; W = 9. if tall else 14. + 2 * P.get('long', 0); up = P.get('up', 0)
    prof = [(2.05, 0), (1.2, 0), (-.92, 0), (-1.0, .4), (-1.12, 1.2), (-1.16, 2.3), (-1.24, 2.5), (-2.92, 2.5), (-3.0, 2.9), (-3.12, 3.7), (-3.16, 4.8), (-3.24, 5), (-5.2, 5), (-6.4, 5.4), (-8.5, 6.2), (-9.5, 5.6)] if tall else [(2.65, 0), (1.4, 0), (-1.5, 0), (-2.6, .12), (-4.2, .65), (-6, 1.0), (-7.4, .9), (-8.6, .2)]
    if up: prof = prof[:6] + [(z - 2, y + 2.5) for z, y in prof[:6]][2:6] + [(z - 2, y + 2.5) for z, y in prof[6:]]
    pts = []
    for (z0, y0), (z1, y1) in zip(prof, prof[1:]):
        n = max(1, int(math.hypot(z1 - z0, y1 - y0) / .045)); pts += [(z0 + (z1 - z0) * k / n, y0 + (y1 - y0) * k / n, abs(y1 - y0) > abs(z1 - z0) * 1.3) for k in range(n)]
    pts = np.array(pts, float); xs = np.arange(-W, W, .045); nx = len(xs); ny = len(pts); x = np.tile(xs, ny); z = np.repeat(pts[:, 0], nx); y = np.repeat(pts[:, 1], nx); st = np.repeat(pts[:, 2], nx); w = np.convolve(pts[:, 2], np.ones(9) / 9, 'same'); w = np.repeat(w, nx)
    p = np.stack([x, y * 1.0, z], 1); rock = fbm(p * (.9, 1.5, .9), 6, True); lay = np.sin(y * 9 + 3 * fbm(p * .7, 3)) * .035; far = np.clip((-z - (5.2 + 2 * up if tall else 1.8)) / 1.5, 0, 1)
    z = z + w * ((rock - .45) * .42 + lay); y = y + .035 * fbm(p * 1.3, 4) + far * .5 * fbm(p * .5, 4)
    near = np.min([np.abs(z - c[2]) + 9 * (abs(np.repeat(pts[:, 1], nx) - c[1]) > .35) for c in C], 0); y = np.where(near < .85, np.repeat(pts[:, 1], nx), y)
    b = Kit(); v = np.stack([x, y, z], 1); q = [[], []]
    for r in range(ny - 1):
        for j in range(nx - 1): k = r * nx + j; q[int(w[k] > .3)].append((k, k + 1, k + nx + 1, k + nx))
    b.raw(v, q[0] + q[1], M.earth()); 
    if M.plaster() not in b.mats: b.mats.append(M.plaster())
    b.m = [0] * len(q[0]) + [1] * len(q[1]); b.obj('land')
    G = lambda k: (x[k], y[k], z[k]); R = random.Random(8); flat = np.nonzero((w < .12) & (near > .66) & (np.abs(x) < W - .3) & (z > (-9 - 2 * up if tall else -7)))[0]; dens = fbm(p * .8 + 40, 4)
    # static grass: tufts of real blades, bald spots left
    rs = np.random.RandomState(2); T = []
    pal = [('#7f9c3a', '#5a7d2c', '#b0ae52'), ('#688c36', '#90a344', '#c4b264'), ('#9c9d4a', '#75903a', '#cdbb70')]
    for k in range(6):
        t = Kit(); n = 420; a = rs.uniform(0, math.tau, n); r = .30 * np.sqrt(rs.uniform(0, 1, n)); h = rs.uniform(.07, .17, n) * (1 + .5 * (k > 3)); le = rs.normal(0, .055, (n, 2)); th = rs.uniform(0, 3.14, n); V = []; F = []
        for i in range(n):
            x0, z0 = r[i] * math.cos(a[i]), r[i] * math.sin(a[i]); dx, dz = math.cos(th[i]) * .0065, math.sin(th[i]) * .0065; m = len(V)
            V += [(x0 - dx, 0, z0 - dz), (x0 + dx, 0, z0 + dz), (x0 + le[i, 0] * .4 + dx * .7, h[i] * .55, z0 + le[i, 1] * .4 + dz * .7), (x0 + le[i, 0] * .4 - dx * .7, h[i] * .55, z0 + le[i, 1] * .4 - dz * .7), (x0 + le[i, 0], h[i], z0 + le[i, 1])]; F += [(m, m + 1, m + 2, m + 3), (m + 3, m + 2, m + 4)]
        t.raw(V, F, M.flock(pal[k % 3])); T.append(t.mesh('tuft'))
    pick = [k for k in flat if dens[k] > -.16]; R.shuffle(pick)
    for k in pick[:2600 if tall else 4200]: o = link(bpy.data.objects.new('g', R.choice(T))); o.location = G(k); o.rotation_euler = (0, R.uniform(0, 6.3), 0); o.scale = (R.uniform(.7, 1.15),) * 3; s.grass.append(o)
    # flowers and loose stones
    f = Kit()
    for k in pick[-90:]:
        X, Y, Z = G(k); f.can(X, Y + .09, Z, .004, .004, .18, M.flock(pal[0]), n=4, b=0); f.ball(X, Y + .19, Z, .024, .016, .024, M.paint(R.choice(['#d8c34a', '#c9493a', '#e6dcc4', '#9a7fc0']), .8, 0, 0), n=1)
    for k in flat[rs.choice(len(flat), 220)]: X, Y, Z = G(k); q = R.uniform(.025, .085); f.lump(X, Y, Z, q, q * .7, q, M.stones(), .5, 1, seed=k)
    f.obj('bits')
    # ballast, sleepers, rails
    B = []
    for k in range(4):
        t = Kit()
        for i in range(330): q = R.uniform(.017, .034); t.lump(R.uniform(-.3, .3), R.uniform(-.01, .02), R.uniform(-.3, .3), q, q * .8, q, M.stones(), .5, 1, 3, i)
        B.append(t.mesh('ballast'))
    for i, c in enumerate(C):
        if any(abs(c[1] - e[1]) < .1 and abs(c[2] - e[2]) < .1 for e in C[:i]): continue
        b = Kit(); b.box(0, c[1] + .015, c[2] + .02, 2 * W, .07, 1.5, M.stones(), b=0); X = -W
        while X < W:
            b.box(X, c[1] + .095 + R.uniform(-.006, .006), c[2] + .03, .15, .07, 1.62 + R.uniform(-.05, .05), M.wood(R.choice(['#4b3423', '#5a4433', '#3d2c20']), 'z', .8, wear=.7), (0, R.uniform(-.04, .04), 0)); 
            for zr in (-.5, .58):
                for q in (-1, 1): b.box(X + .02, c[1] + .15, c[2] + zr + q * .05, .035, .03, .035, M.iron('#2d2825', .8))
            X += .33
        for zr in (-.5, .58):
            b.box(0, c[1] + .142, c[2] + zr, 2 * W, .018, .085, M.iron('#2d2825', .9), b=0); b.box(0, c[1] + .165, c[2] + zr, 2 * W, .04, .022, M.iron('#2d2825', .9), b=0); b.box(0, c[1] + .188, c[2] + zr, 2 * W, .02, .042, M.iron('#a5a29a', .05), b=.004)
        b.obj('rails')
        for X in np.arange(-W, W, .3):
            for z0 in (-.62, -.3, .05, .4, .72, .88): o = link(bpy.data.objects.new('b', R.choice(B))); o.location = (X + R.uniform(-.1, .1), c[1] + (.055 if abs(z0) < .7 else .02), c[2] + z0); o.rotation_euler = (0, R.choice((0, P2, 3.14, -P2)), 0); s.grass.append(o)
    # edge of the board: plywood, glue marks; the table with its grain
    b = Kit(); z0 = prof[0][0]
    for k in range(7): b.box(0, -.045 - k * .085, z0 - .3 + (k % 2) * .006, 2 * W + 3, .084, .7, M.wood('#b98d58' if k % 2 else '#7f5830', 'x', .7, .8, dust=.1), b=.004)
    for k in range(-3, 4): b.box(k * 4.4, -.655, 18, 4.38, .06, 60, M.wood('#6a3f22', 'z', .42, .30, wear=.2, dust=.25, coat=.35), b=.01) if False else None
    for k in range(-5 if P.get('up') or P.get('long') else 0, 16): b.box(0, -.66, 9.5 - k * 2.6, 60, .06, 2.585, M.wood(['#6f4425', '#5f381e', '#7a4c2a'][k % 3], 'x', .4, .42, wear=.3, dust=.3, coat=.3), b=.012)
    b.obj('table'); return G, flat, y, nx
def tree_mesh(kind, seed):
    R = np.random.RandomState(seed); b = Kit(); bark = M.wood('#4a3524', 'y', .9)
    if kind == 'fir':
        b.tube([(0, 0, 0), (0, 1, .02), (0, 1.9, 0)], [.05, .03, .008], bark, 7); m = M.flock(('#23401f', '#325427', '#4d6a33'), .1); V = []; F = []
        for i in range(5200):
            u = R.uniform(0, 1) ** .8; a = R.uniform(0, math.tau); r = (.52 * (1 - u) + .02) * (.72 + .28 * math.cos(u * 60)) * R.uniform(.35, 1.08); y = .25 + u * 1.7 - r * .28; c, q = math.cos(a), math.sin(a); e = R.uniform(.05, .1); k = len(V); n = np.array((-q, 0, c)) * .007; p = np.array((c * r, y, q * r)); d = np.array((c * e, -e * .25 + R.normal(0, .02), q * e)) + R.normal(0, .02, 3); V += [p - n, p + n, p + d]; F.append((k, k + 1, k + 2))
        b.raw(V, F, m); return b.mesh('fir')
    cols = dict(oak=('#4a6528', '#64802f', '#33491f'), pale=('#7f8a35', '#9a9a40', '#5a6a28'), rust=('#a35a1f', '#c07a2a', '#74391a'))[kind]; m = M.flock(cols, .12)
    b.tube([(0, -.05, 0), (.02, .3, .01), (-.01, .7, 0), (.03, 1.1, 0)], [.10, .06, .05, .02], bark, 9); bl = [(0, 1.1, 0, .5)]
    for i in range(6): a = i * 1.05 + R.uniform(-.3, .3); y = R.uniform(.72, 1.25); r = R.uniform(.25, .42); bl.append((math.cos(a) * r, y, math.sin(a) * r, R.uniform(.26, .36))); b.tube([(0, .5, 0), (math.cos(a) * r * .6, y - .18, math.sin(a) * r * .6), (math.cos(a) * r, y, math.sin(a) * r)], [.035, .02, .01], bark, 6)
    v, f = K._ico(1); V = []; F = []
    for x, y, z, r in bl:
        b.lump(x, y, z, r * .82, r * .72, r * .82, m, .35, 3, 2.2, seed)
        for i in range(int(3600 * r * r / .1 * .32)): d = R.normal(size=3); d /= np.linalg.norm(d); q = R.uniform(.014, .036); k = len(V); p = np.array((x, y, z)) + d * (r, r * .88, r) * (.72 + .42 * noise([d * 3.1 + x * 7])[0] + R.uniform(0, .14)); V += list(v * q * R.uniform(.7, 1.3, 3) + p); F += [tuple(t + k for t in e) for e in f]
    b.raw(V, F, m, smooth=False); return b.mesh('tree')
def house(b, x, y, z, k, col, roof, r=0):
    m = M.paint(col, .9, .5); W = M.wood('#3b2a1c')
    def bx(dx, dy, dz, w, h, d, mt, **q): c, e = math.cos(r), math.sin(r); b.box(x + (dx * c + dz * e) * k, y + dy * k, z + (-dx * e + dz * c) * k, w * k, h * k, d * k, mt, (0, r, q.get('rz', 0)), b=0)
    bx(0, .5, 0, 1.3, 1.1, .9, m); b.raw([(s * .65, 1.05, d) for d in (-.45, .45) for s in (-1, 1)] + [(0, 1.6, -.45), (0, 1.6, .45)], [(0, 1, 4), (2, 5, 3)], m, K.mat4((x, y, z), (0, r, 0), (k,) * 3), False)
    for q in (-1, 1): b.box(x + q * .39 * k * math.cos(r), y + 1.33 * k, z - q * .39 * k * math.sin(r), 1.0 * k, .06 * k, 1.12 * k, M.paint(roof, .95, .5, .0), (0, r, -q * .70), b=0)
    bx(.35, 1.5, 0, .16, .5, .16, M.paint('#7a4434', .9)); bx(0, .32, .455, .26, .62, .03, W)
    for q in (-.4, .4): bx(q, .62, .455, .28, .34, .03, M.glow('#ff9d42', 5.)); bx(q, .62, .47, .02, .34, .02, W); bx(q, .62, .47, .28, .02, .02, W)
def post(s, b, x, y, z, k=1.):
    ir = M.iron('#1c1d20', .2); b.can(x, y + .7, z, .018, .03, 1.4, ir, n=10); b.can(x, y + .06, z, .035, .05, .12, ir, n=10); b.tube([(x, y + 1.38, z), (x, y + 1.52, z), (x + .1, y + 1.58, z), (x + .18, y + 1.5, z)], .013, ir, 6); b.lathe(x + .18, y + 1.42, z, [(.11, 0), (.03, .07), (.0, .09)], M.paint('#2d5a48', .4), n=16); b.ball(x + .18, y + 1.41, z, .036, .04, .036, M.glow('#ffb860', 60.))
    l = bpy.data.lights.new('post', 'POINT'); l.energy = 9 * k; l.color = (1, .62, .3); l.shadow_soft_size = .05; o = link(bpy.data.objects.new('post', l)); o.location = (x + .18, y + 1.34, z)
def tunnel(b, tx, ty, tz, ry, k=1.):
    dk = M.iron('#050505', 0); st = [M.plaster('#8d8478', '#3d3732', '#cfc5b2'), M.plaster('#776e63', '#3d3732', '#c4b9a5')]; c, e = math.cos(ry), math.sin(ry); at = lambda u, v, w: (tx + (u * c + w * e) * k, ty + v * k, tz + (-u * e + w * c) * k)
    b.can(*at(0, .95, -.9), .92 * k, .92 * k, 1.9 * k, dk, (P2, 0, -ry), 28) if False else None
    n = 24; prof = [(-.8, -.1)] + [(-.8 * math.cos(a), .95 + .8 * math.sin(a)) for a in np.linspace(0, math.pi, n)] + [(.8, -.1)]; v = [at(p[0], p[1], .02) for p in prof]; b.raw(v, [tuple(range(len(v)))], dk, smooth=False)
    R = random.Random(3); g = 13
    for i in range(g): a = (i + .5) / g * math.pi; b.box(*at(-.93 * math.cos(a), .95 + .93 * math.sin(a), .02), .25 * k, .24 * k, (.34 + .06 * (i % 2)) * k, st[i % 2], (0, ry, P2 - a), b=.03)
    for j in range(4):
        for q in (-1, 1): b.box(*at(q * .95, .12 + j * .23, .02), (.3 + .08 * (j % 2)) * k, .21 * k, .38 * k, st[(j + (q > 0)) % 2], (0, ry, R.uniform(-.02, .02)), b=.03)
def hill(x, y, z, rx, ry, rz, seed=0, n=6, mat=None):
    v, f = K._ico(n); d = 1 + .34 * (fbm(v * 1.6 + seed, 6, True) - .55) + .10 * fbm(v * (2, 7, 2) + seed, 4); b = Kit(); b.raw(v * d[:, None] * (rx, ry, rz), f, mat or M.plaster(), K.mat4((x, y, z))); return b.obj('hill')
def giants(s, P, tall):
    b = Kit(); R = random.Random(11); mx, my, mz = (3.0, 4.3 + 2.5 * P.get('up', 0), -12. - 2 * P.get('up', 0)) if tall else (6.0, -.6, -11.)
    red = M.paint('#a8231b', .16, .25, .3, .3, '#d8cfb8'); wh = M.paint('#d8cfb8', .16, .25, .3, .3)
    if tall: b.box(0, my - .3, mz - 1, 40, .5, 8, M.wood('#5f381e'))   # a shelf board carries it behind the hill
    b.lathe(mx, my, mz, [(1.75, 0), (1.95, .12), (2.0, .5), (2.0, 1.2)], red, n=56); b.lathe(mx, my, mz, [(2.0, 1.2), (2.0, 1.75)], wh, n=56); b.lathe(mx, my, mz, [(2.0, 1.75), (2.0, 2.05)], red, n=56); b.lathe(mx, my, mz, [(2.0, 2.05), (2.0, 2.3)], wh, n=56); b.lathe(mx, my, mz, [(2.0, 2.3), (2.02, 4.4), (2.0, 4.5), (1.9, 4.42), (1.88, 3.9), (0, 3.85)], red, n=56)
    b.tube([(mx - 1.95, my + 3.7, mz + .2), (mx - 2.9, my + 3.6, mz + .4), (mx - 3.15, my + 2.4, mz + .45), (mx - 2.7, my + 1.3, mz + .4), (mx - 1.95, my + 1.1, mz + .2)], .26, red, 14)
    # shelf and jars at the wall, all lost in blur
    wz = -30.; b.box(0, 8, wz - 2, 120, 90, .5, M.paint('#26324a', .9, 0, .1, .4), b=0)
    for yy in ((4.4 + 2.5 * P.get('up', 0),) if tall else (3.2,)):
        b.box(0, yy, wz, 60, .4, 4, M.wood('#4f3018')); x = -26
        while x < 26: h = R.uniform(1.4, 3.6); w = R.uniform(.9, 2.2); m = M.paint(R.choice(['#7a2f22', '#2f5a55', '#8a6a2a', '#5d5a52', '#30466e', '#a08a5c', '#6b3a4a']), .5, .2); b.can(x, yy + .2 + h / 2, wz + .4, w / 2, w / 2, h, m) if R.random() < .5 else b.box(x, yy + .2 + h / 2, wz + .4, w, h, 1.6, m); x += w + R.uniform(.2, 1.6)
    # string of lights
    cols = ['#ffae4a', '#ff7a3c', '#ffd08a', '#ff5a3a', '#ffb765', '#8fc0ff']; n = 24; f = Kit()
    for i in range(n): x = (-17 + i * 34 / (n - 1)) * (.62 if tall else 1.); y = P.get('string', 7.5 if tall else 6.3) - 1.0 * abs(math.sin(i * .41 + .4)); f.ball(x, y, -19., .11, .15, .11, M.glow(cols[(i * 5) % 6], 90. if (i * 5) % 6 != 5 else 45.), n=2)
    f.obj('string')
    # the desk lamp that is the moon
    lx, ly, lz = P.get('lamp', (-2.5, 8.75, -8.) if tall else (-6.3, 5.5, -6.5)); te = .75; ax = Vector((.42, -math.cos(te), math.sin(te))).normalized(); q = ax.to_track_quat('-Y', 'Z'); g = Kit(); en = M.paint('#2f6f68', .22, .4)
    g.lathe(0, 0, 0, [(1.5, -.55), (1.52, -.5), (1.45, -.2), (1.1, .35), (.62, .75), (.5, .9), (.48, 1.5), (.3, 1.62), (0, 1.64)], en, n=56); g.lathe(0, 0, 0, [(1.48, -.54), (1.40, -.2), (1.05, .3), (.5, .7), (0, .72)], M.paint('#e6e0d0', .3, 0, 0), n=56); g.ball(0, -.02, 0, .55, .58, .55, M.glow('#e9efff', 26.)); o = g.obj('lamp'); o.location = (lx, ly, lz); o.scale = (.72 if tall else 1.,) * 3; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
    b.tube([Vector((lx, ly, lz)) - ax * (.9 if tall else 1.3), (lx - 1.6, ly + .9, lz - 1.2), (lx - 5.5, ly - 3, lz - 2.2), (lx - 5.0, ly - 9, lz - 2)], .13, en, 10); b.ball(*(Vector((lx, ly, lz)) - ax * (1.05 if tall else 1.45)), .3, .3, .3, M.brass())
    l = bpy.data.lights.new('moon', 'SPOT'); l.energy = 6500 if tall else 9000; l.color = (.70, .82, 1); l.spot_size = 2.0; l.spot_blend = .7; l.shadow_soft_size = .7; o = link(bpy.data.objects.new('moon', l)); o.location = Vector((lx, ly, lz)) + ax * .7; o.rotation_euler = (-ax).to_track_quat('Z', 'Y').to_euler(); s.moon = o
    if not tall:   # tools in front, out of focus
        b.lathe(-7.9, -.63, 6.3, [(.62, 0), (.66, .05), (.66, .8), (.6, .86), (.6, .95)], M.glass(.2), n=36); b.lathe(-7.9, -.60, 6.3, [(.60, 0), (.60, .5), (0, .5)], M.paint('#8e2a20', .2, 0, 0), n=36); b.tube([(-6.6, -.5, 7.6), (-4.6, -.5, 6.0), (-3.6, -.48, 5.2)], [.1, .13, .06], M.wood('#a8622c', coat=.6), 12); b.tube([(-3.6, -.48, 5.2), (-3.2, -.47, 4.9)], .075, M.brass(), 12); b.tube([(-3.2, -.47, 4.9), (-2.9, -.48, 4.66), (-2.7, -.5, 4.5)], [.075, .08, .01], M.cloth('#3a2416'), 12)
        for q, c in ((6.6, '#1f527f'), (7.9, '#d0a030')): b.lathe(q, -.63, 6.6 - (q > 7) * 1.1, [(.42, 0), (.42, .62), (.46, .64), (.46, .8), (0, .8)], M.paint(c, .3, .5), n=30)
        b.tube([(4.9, -.55, 7.2), (6.0, -.5, 5.2)], .035, M.iron('#8d8a82', .1), 8)
    b.obj('giants')
def dress(s, P, tall, G, flat, ys, nx):
    random.seed(4); b = Kit(); T = {k: [tree_mesh(k, i + 7 * j) for i in range(2)] for j, k in enumerate(('oak', 'pale', 'rust', 'fir'))}
    trees = [(3.3, 5.05, -5.9, 1.15, 'oak'), (2.0, 5.15, -6.6, 1.5, 'fir'), (-3.3, 5.1, -5.9, 1.05, 'fir'), (-1.9, 5.2, -6.4, 1.1, 'rust'), (.2, 5.2, -6.3, 1.0, 'pale'), (3.35, 1.9, -.1, .62, 'fir'), (2.6, 2.05, -.35, .55, 'oak'), (.6, 2.5, -2.95, .0, 'fir'), (-3.62, 0, 1.35, .5, 'pale')] if tall else [(9.6, 2.9, -.3, .85, 'oak'), (8.75, 2.5, -1.0, .7, 'rust'), (-9.3, 0, -2.1, 1.45, 'oak'), (-8.1, .2, -3.4, 1.9, 'fir'), (-6.9, .3, -3.6, 1.3, 'rust'), (-5.3, .6, -4.2, 1.55, 'pale'), (-4.3, .6, -4.7, 2.1, 'fir'), (-1.9, .5, -4, 1.5, 'rust'), (-.9, .6, -5, 2.0, 'fir'), (1.9, .5, -4.2, 1.65, 'oak'), (3.1, .6, -5, 1.9, 'fir'), (5.3, .5, -3.7, 1.5, 'pale'), (6.3, .5, -4.5, 2.0, 'fir'), (7.7, .4, -3.2, 1.4, 'oak'), (-9.0, 0, 1.75, .62, 'pale'), (-9.4, 0, 2.1, .7, 'fir'), (9.35, .1, 2.2, .5, 'fir')]
    U = P.get('up', 0); LG = P.get('long', 0); bare = len(P['C']) == 6 and tall; mx = -1 if U else 1   # bare: a car stands where the tunnel was; mx: the tunnel on the other side
    lift = lambda q: (q[0], q[1] + 2.5 * U, q[2] - 2 * U, *q[3:]) if tall and q[1] > 4.9 else (q[0] + math.copysign(1.7 * LG, q[0]) + (P.get('gate', 0) if q[0] > 0 else 0), *q[1:]) if not tall and abs(q[0]) > 8.5 else q
    trees = [lift(t) for t in trees if not (tall and t[1] < 3 and t[0] > 2 and (bare or U))]
    for i, (x, y, z, k, t) in enumerate(trees):
        if k: o = link(bpy.data.objects.new('tree', T[t][i % 2])); o.location = (x, y - .03, z); o.scale = (k,) * 3; o.rotation_euler = (0, i * 1.7, random.uniform(-.05, .05)); s.trees.append(o)
    for h in ([(-.75, 5.25, -7.2, 1.15, '#a58c62', '#6e2c22', .2), (1.3, 5.3, -8., 1.1, '#8f9a94', '#3b465c', -.3)] if tall else [(-3.1, .75, -5.6, 1.45, '#a58c62', '#6e2c22', .25), (.5, .8, -5.8, 1.35, '#8f9a94', '#3b465c', -.2), (4.4, .75, -5.5, 1.4, '#a8756a', '#33503c', .3), (-6.4, .8, -5.8, 1.4, '#8f8aa0', '#5e3440', -.1)]): house(b, *lift(h))
    for q in ([(-3.75, 2.5, -1.0), (.0, 0, 1.15), (.0, 5, -5.15)] if tall else [(-9.0, 0, .98), (-5.1, 0, -1.35), (-1.7, 0, -1.35), (1.7, 0, -1.35), (5.1, 0, -1.35)]): post(s, b, *lift(q))
    if bare: pass
    elif tall and U: hill(-3.25, -.5, -.6, 2.3, 2.75, 1.25, 3); hill(-.55, -.2, -.95, 1.1, 1.55, .7, 9, 5); tunnel(b, -1.55, .06, .78, .12, .92); hill(-4.0, -.4, .75, .95, 1.5, .8, 5, 5)
    elif tall:
        hill(3.25, -.5, -.6, 2.3, 2.75, 1.25, 3); hill(.55, -.2, -.95, 1.1, 1.55, .7, 9, 5); tunnel(b, 1.55, .06, .78, -.12, .92); hill(4.0, -.4, .75, .95, 1.5, .8, 5, 5)
    else:
        g = 1.7 * LG + P.get('gate', 0); hill(11.0 + g, -.7, -.7, 2.9, 3.6, 2.3, 3); hill(9.75 + g, -.4, -1.6, 1.6, 2.9, 1.5, 8, 5); tunnel(b, 8.98 + g, .06, .72, -.5, .95); hill(11.2 + g, -.5, 2.0, 1.5, 1.7, 1.2, 5, 5)
    # a fence, a stack of sleepers, two milk cans: what a builder adds on winter evenings
    fw = M.wood('#b9ad95', 'y', .8, wear=.6)
    for k in range(11 if tall else 0): x = -.9 + k * .2; b.box(x, .2, 1.55, .035, .34, .03, fw, (0, 0, random.uniform(-.06, .06)))
    if tall: b.box(.1, .28, 1.53, 2.1, .035, .02, fw); b.box(.1, .15, 1.53, 2.1, .035, .02, fw)
    fx, fz = (3.1 if U else -3.1, 1.45) if tall else (-5.4, 1.75)
    for r in range(3):
        for k in range(4 - r): b.box(fx, .07 + r * .1, fz + (k + r * .5) * .17, .95, .09, .14, M.wood('#4b3423', 'x', .85), (0, random.uniform(-.05, .05), 0))
    fx, fz = (-1.8, 1.4) if tall else (4.6, 1.7); zn = M.iron('#8d8a82', .25)
    for q in (0, .24): b.lathe(fx + q, 0, fz + q * .4, [(.09, 0), (.095, .02), (.095, .2), (.05, .26), (.05, .29), (.065, .3), (.06, .33), (0, .335)], zn, n=18)
    b.obj('dress')

def camera(P):
    W, H = P['size']; k = W / (804 if W < H else 2048); top, low = [q * k for q in P['pad']]; fov = P['fov']; fov = 2 * math.atan(math.tan(math.radians(fov) / 2) * (H / (1448 if W < H else 1085) )); d = Vector(P['dir']).normalized(); pts = [Vector(p) for p in P['fit']]; c = sum(pts, Vector()) / len(pts); dist = 30.; z = d; x = Vector((0, 1, 0)).cross(z).normalized(); y = z.cross(x); h = math.tan(fov / 2)
    for _ in range(60):
        o = c + d * dist; q = [((p - o).dot(x) / -(p - o).dot(z) / (h * W / H), (p - o).dot(y) / -(p - o).dot(z) / h) for p in pts]; a, b = min(v[0] for v in q), max(v[0] for v in q); e, f = min(v[1] for v in q), max(v[1] for v in q); y0, y1 = -1 + 2 * low / H, 1 - 2 * top / H
        s = max((b - a) / 2, (f - e) / (y1 - y0)); c = c + x * ((a + b) / 2 * h * dist * W / H) + y * (((e + f) - (y0 + y1)) / 2 * h * dist)
        if W < H or True: c = c - y * 0
        dist *= 1 + .8 * (s - 1)
    return c + d * dist, x, y, z, h, dist, c
def build(tall):
    P = PLAN['tall' if tall else 'wide']; s = S(); s.P = P; s.tall = tall; s.side = 1 if tall else -1; s.grass = []; s.trees = []; s.lamps = []; s.front = []; s.roof = []; s.cars = []; s.piv = []; C = P['C']
    for c in C: s.piv.append(Vector((c[0], c[1] + .2, c[2]))); s.cars.append(empty(s.piv[-1]))
    for i, c in enumerate(C):
        s.i = i; s.k = Kit(); s.f = Kit(); s.k.par = s.cars[i]; s.k.org = s.piv[i]; x0, x1 = (-L / 2, L / 2) if i else (-.12, 1.55); m = wagon(s, c, i, x0, x1); inside(s, C)
        if i:
            for q in (-.72, .72): bulb(s, m + q, c[1] + 1.9, c[2] + .46, 1.1, i)
            ladder(s.f, c[0] + 1.33, c[1], c[2] + .9)
        else: bulb(s, m, c[1] + 1.9, c[2] + .46, 1.3, 0); engine(s, c)
        if i < len(C) - 1: coupling(s.f if abs(C[i + 1][1] - c[1]) > .1 else s.k, c, C[i + 1])
        for k, n in ((s.k, 'car%d' % i), (s.f, 'front%d' % i)): o = k.obj(n, s.cars[i]); o.location = -s.piv[i]; (s.front.append(o) if k is s.f else 0)
    g = ground(s, P, tall); dress(s, P, tall, *g); giants(s, P, tall); lights(s, P); return s
def lights(s, P):
    sc = bpy.context.scene; w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.16, .24, .48, 1); bg.inputs[1].default_value = .16
    o, x, y, z, h, dist, c = camera(P); cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); link(co); co.matrix_local = Matrix(((x.x, y.x, z.x, o.x), (x.y, y.y, z.y, o.y), (x.z, y.z, z.z, o.z), (0, 0, 0, 1))); sc.camera = co; W, H = P['size']
    cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.lens = 12 / h; cam.clip_end = 300; cam.dof.use_dof = True; f = Vector((0, P['C'][2][1] + 1.2, P['C'][2][2] - .05)); cam.dof.focus_distance = (o - f).dot(z); cam.dof.aperture_fstop = cam.lens / 1000 / (.62 if s.tall else .85); cam.dof.aperture_blades = 7; cam.dof.aperture_rotation = .3
    s.cam = dict(o=list(o), x=list(x), y=list(y), z=list(z), h=h, w=W, ht=H, d=dist)
    mid = Vector((0, 3 if s.tall else 1, -2 if s.tall else 0))
    def area(name, p, size, e, col, to=mid): l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = e; l.color = col; ob = link(bpy.data.objects.new(name, l)); ob.location = p; ob.rotation_euler = (Vector(p) - to).to_track_quat('Z', 'Y').to_euler(); return ob
    s.key = area('key', mid + Vector((-10, 13, 17)), 4., 9000, (1, .89, .76)); s.fill = area('fill', mid + Vector((13, 5, 15)), 10., 900, (.55, .70, 1)); s.wall = area('wall', (0, 20 if s.tall else 13, -20), 7., 5200, (.32, .48, 1), Vector((0, 8, -31)))
def setup(sp=96, denoise=True, scale=100):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = sp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = denoise; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'ACCURATE'; cy.max_bounces = 7; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 5; cy.transparent_max_bounces = 14; cy.sample_clamp_indirect = 4; cy.blur_glossy = 1.; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_light_tree = True; r.use_persistent_data = False; r.resolution_percentage = scale; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0
