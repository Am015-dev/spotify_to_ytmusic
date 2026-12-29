#!/usr/bin/env python3
"""bake-cars.py <kind 0..3> <work folder> [size, 768] : one car in Blender (python with bpy). A fine body (gaps, lamps set in, wheels, dirt) is baked onto a small one.
Writes car<kind>.npz (place, normal, uv, kind of every corner, two sizes) and car<kind>-{c,n,r}.png; pack-cars.py joins them into data/. Nose +x, z up here, metres, ground at 0.
0 saloon, 1 van, 2 low car on lift pads, 3 estate with a roof sign (taxi)"""
import bpy, sys, math, time, numpy as np
K, OUT = int(sys.argv[1]), sys.argv[2]; SZ = int(sys.argv[3]) if len(sys.argv) > 3 else 768
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; t0 = time.time()
MATS = ['paint', 'glass', 'head', 'tail', 'black', 'chrome', 'tyre', 'rim', 'plate', 'under', 'blink', 'taxi']
# station: x, half width, low, high (of the lower body)
CARS = [
 dict(st=[(-2.36, .60, .42, .80), (-2.33, .74, .34, .90), (-2.22, .84, .27, .97), (-1.9, .90, .22, 1.00), (-1.2, .92, .19, 1.00), (0, .925, .18, .97), (1.0, .92, .19, .93), (1.7, .90, .21, .86), (2.12, .85, .25, .77), (2.30, .75, .32, .70), (2.36, .58, .40, .62)],
  cab=dict(b=(-1.72, 1.08, .80, .93), r=(-.92, .30, .62, 1.43)), wh=(-1.42, 1.42, .335, .80), doors=(-1.02, -.08, .86), pillar=-.10, trunk=-1.70, hood=1.06, head=(.62, .70, .30, .10), tail=(.60, .82, .34, .11)),
 dict(st=[(-2.62, .80, .42, 1.90), (-2.59, .90, .32, 1.98), (-2.45, .955, .26, 2.02), (0, .965, .22, 2.03), (.95, .96, .22, 2.02), (1.18, .955, .22, 1.96), (1.62, .95, .22, 1.40), (1.90, .94, .23, 1.12), (2.25, .90, .26, 1.00), (2.46, .82, .33, .90), (2.54, .66, .42, .78)],
  cab=None, wh=(-1.62, 1.62, .35, .83), doors=(-.55, .50, 1.42), pillar=None, trunk=None, hood=1.86, head=(.66, .80, .26, .17), tail=(.84, .95, .10, .34)),
 dict(st=[(-2.30, .66, .40, .74), (-2.27, .80, .30, .86), (-2.12, .93, .20, .93), (-1.4, .985, .15, .95), (-.2, .96, .14, .84), (.9, .965, .14, .78), (1.6, .955, .15, .72), (2.10, .88, .18, .60), (2.32, .74, .24, .50), (2.38, .55, .30, .44)],
  cab=dict(b=(-1.62, 1.18, .74, .82), r=(-.62, .12, .54, 1.17)), wh=(-1.42, 1.42, .30, .84), doors=(-.72, None, .86), pillar=None, trunk=-1.50, hood=1.16, head=(.60, .56, .34, .055), tail=(.40, .74, .80, .05)),
 dict(st=[(-2.44, .70, .42, .92), (-2.41, .82, .34, 1.00), (-2.28, .90, .27, 1.04), (-1.2, .935, .20, 1.03), (0, .94, .19, 1.00), (1.0, .935, .20, .97), (1.7, .92, .22, .92), (2.14, .88, .26, .84), (2.32, .79, .33, .76), (2.38, .62, .42, .66)],
  cab=dict(b=(-2.26, 1.10, .82, .98), r=(-1.98, .34, .67, 1.55)), wh=(-1.44, 1.44, .345, .82), doors=(-1.02, -.06, .88), pillar=-.08, trunk=None, hood=1.08, head=(.63, .74, .28, .15), tail=(.76, 1.02, .13, .26))][K]
S = np.array(CARS['st']); xs = np.linspace(0, 1, len(S))
def at(x):   # smooth between stations, never past them
    i = int(np.clip(np.searchsorted(S[:, 0], x) - 1, 0, len(S) - 2)); a, b = S[i], S[i + 1]; h = b[0] - a[0]; t = (x - a[0]) / h; d = np.diff(S[:, 1:], axis=0) / np.diff(S[:, 0])[:, None]
    def tan(j):
        if j in (0, len(S) - 1): return d[min(j, len(d) - 1)]
        p, q = d[j - 1], d[j]; return np.where(p * q > 0, 2 * p * q / np.where(np.abs(p + q) < 1e-9, 1, p + q), 0)
    m0, m1 = tan(i), tan(i + 1); t2, t3 = t * t, t ** 3; return (2 * t3 - 3 * t2 + 1) * a[1:] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[1:] + (t3 - t2) * h * m1
def section(x, n):   # sill, side with one sharp line, shoulder, flat top with a crown
    w, lo, hi = at(x); H = hi - lo; tall = K == 1; P = [(0, 0), (.70, 0), (.90, .03), (.955, .12), (.985, .34), (1, .56), (.996, .70), (.962, .735), (.955, .86), (.90, .955), (.78, 1.0), (.4, 1.025), (0, 1.03)]
    if tall: P = [(0, 0), (.80, 0), (.93, .02), (.97, .07), (.99, .2), (1, .36), (.99, .40), (.975, .43), (.955, .72), (.93, .90), (.88, .965), (.76, 1.0), (.4, 1.018), (0, 1.02)]
    P = np.array(P); s = np.r_[0, np.cumsum(np.hypot(*(np.diff(P, axis=0) * [w, H]).T))]; q = np.linspace(0, s[-1], n) if n > 20 else s; r = np.c_[np.interp(q, s, P[:, 0]) * w, np.interp(q, s, P[:, 1]) * H + lo]
    return np.concatenate([r, (r[1:-1] * [-1, 1])[::-1]])
def obj(name, v, f, mat='paint', mats=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); [me.materials.append(M[m]) for m in MATS]
    for i, p in enumerate(me.polygons): p.material_index = MATS.index(mats[i] if mats else mat)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def loft(rings, name, mat='paint', cap=True):
    n = len(rings[0]); v = [(x, y, z) for R in rings for x, y, z in R]; f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(rings) - 1) for j in range(n)]
    if cap: f += [tuple(range(n))[::-1], tuple((len(rings) - 1) * n + j for j in range(n))]
    o = obj(name, v, f, mat); fix(o); return o
def fix(o):
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def cut(o, tools, op='DIFFERENCE'):
    if not tools: return
    c = bpy.data.collections.new('cut'); sc.collection.children.link(c)
    for t in tools: sc.collection.objects.unlink(t); c.objects.link(t)
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.operand_type = 'COLLECTION'; m.collection = c; m.solver = "EXACT"; m.use_self = True; m.material_mode = 'TRANSFER'; apply(o); [bpy.data.objects.remove(t) for t in tools]; bpy.data.collections.remove(c)
def apply(o):
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
def panel(P, inn, out, floor, wall='black'):   # a flat piece set into the body: floor shows its own material, the rim is black rubber
    P = np.array(P, float); n = np.cross(P[1] - P[0], P[2] - P[0]); n /= np.linalg.norm(n); c = P.mean(0)
    if n @ (c - [c[0] * .5, 0, .7]) < 0: P = P[::-1]; n = -n
    k = len(P); v = np.r_[P - n * inn, P + n * out]; f = [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)]; o = obj('p', v, f, mats=[floor, wall] + [wall] * k); fix(o); return o
def box(c, h, mat, bev=0, seg=2):
    v = [(c[0] + a * h[0], c[1] + b * h[1], c[2] + d * h[2]) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]; o = obj('box', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat); fix(o)
    if bev: m = o.modifiers.new('v', 'BEVEL'); m.width = bev; m.segments = seg; m.limit_method = 'NONE'; apply(o)
    return o
def lathe(prof, y, x, z, side, n, mats):   # a wheel: profile (radius, out)
    v = [(x + r * math.cos(2 * math.pi * j / n), y + side * o, z + r * math.sin(2 * math.pi * j / n)) for r, o in prof for j in range(n)]; f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]; o = obj('wheel', v, f + [tuple((len(prof) - 1) * n + j for j in range(n)), tuple(range(n))[::-1]], mats=[mats[i] for i in range(len(prof) - 1) for _ in range(n)] + [mats[-1], 'black']); fix(o); return o
def edge(x, z):   # half width of the lower body there
    s = section(x, 60)[:60]; i = np.argmax(s[:, 0]); k = np.argsort(np.abs(s[:, 1] - z) + (s[:, 0] < .5 * s[i, 0]) * 9)[0]; return float(s[k, 0])
def build(hi):
    parts = []; nx = 90 if hi else 0; X = np.unique(np.r_[S[:, 0], np.linspace(S[0, 0], S[-1, 0], nx)]) if hi else np.unique(np.r_[S[:, 0], S[1:-1:2, 0]]); n = 56 if hi else 13
    body = loft([[(x, y, z) for y, z in section(x, n)] for x in X], 'body'); C = CARS; a, f, r, wy = C['wh']; tools = []; hover = K == 2
    for x in (a, f):
        for s in (-1, 1):
            if hover: tools.append(box((x, s * .74, .10), (.52, .19, .17), 'under'))
            else: tools.append(lathe([(r + .065, -.30), (r + .065, .4)], s * wy, x, r + .01, s, 40 if hi else 14, ['under', 'under']))
    if C['cab']:
        (b0, b1, bw, bz), (r0, r1, rw, rz) = C['cab']['b'], C['cab']['r']; m = 7 if hi else 2
        def ring(x0, x1, w, z, rad, crown=0):
            p = []
            for cx, cy, q in ((x1 - rad, w - rad, 0), (x0 + rad, w - rad, 1), (x0 + rad, -w + rad, 2), (x1 - rad, -w + rad, 3)):
                for i in range(m): g = (q + i / (m - 1)) * math.pi / 2; px, py = cx + rad * math.cos(g), cy + rad * math.sin(g); p.append((px, py, z + crown * (1 - (py / w) ** 2)))
            return p
        L = lambda t, i=0: (b0 + (r0 - b0) * t + i, b1 + (r1 - b1) * t - i, bw + (rw - bw) * t - i, bz + (rz - bz) * t)
        cab = loft([ring(*L(t, i)[:3], L(t, i)[3] - d, ra) for t, i, d, ra in ([(-.35, 0, 0, .16), (0, 0, 0, .16), (.5, -.012, 0, .15), (.90, 0, 0, .14), (.96, .012, 0, .13), (1, .045, .006, .12), (1.0, .11, -.012, .10), (1.0, .28, -.03, .06)] if hi else [(-.35, 0, 0, .16), (.90, 0, 0, .14), (1, .06, 0, .10), (1.0, .28, -.03, .06)])], 'cab'); g = []
        P = lambda t, x, s, w=0: (x, s * (bw + (rw - bw) * t + w), bz + (rz - bz) * t); lx = lambda t, e: (b0 + (r0 - b0) * t + e, b1 + (r1 - b1) * t - e); lo_, up = .10 if K != 2 else .16, .86
        for s in (-1, 1):   # side glass, one or two panes
            (q0, q1), (w0, w1) = lx(lo_, .17), lx(up, .10); cuts = [(q0, w0, q1, w1)] if C['pillar'] is None else [(q0, w0, C['pillar'] - .04, C['pillar'] - .04), (C['pillar'] + .04, C['pillar'] + .04, q1, w1)]
            if K == 3: cuts = [(q0, w0, -1.10, -1.10), (-1.02, -1.02, -.13, -.13), (-.04, -.04, q1, w1)]
            for u0, v0, u1, v1 in cuts: g.append(panel([P(lo_, u0, s), P(lo_, u1, s), P(up, v1, s), P(up, v0, s)], .030, .08, 'glass'))
        for e, k in ((1, 1), (-1, 0)):
            q = [(lx(t, 0)[k], s * ((bw + (rw - bw) * t) - .105), bz + (rz - bz) * t) for t, s in ((.07, -1), (.07, 1), (.88, 1), (.88, -1))]; g.append(panel(q, .028, .08, 'glass'))
        cut(cab, g); parts.append(cab)
        if K == 3: parts.append(box(((r0 + r1) / 2 + .55, 0, rz + .115), (.10, .30, .085), 'taxi', .02 if hi else 0)); parts.append(box(((r0 + r1) / 2 + .55, 0, rz + .03), (.13, .33, .015), 'black'))
        if hi and K == 3: parts += [box(((r0 + r1) / 2, s * (rw - .10), rz + .05), (1.05, .018, .018), 'chrome', .008) for s in (-1, 1)]
        if hi: parts.append(box((r0 + .16, 0, rz + .05), (.06, .02, .035), 'black', .01)); parts += [box((b1 - .12 + d, y, bz + .075 + d * .1), (.012, .30, .010), 'black') for y, d in ((.36, 0), (-.30, .02))]
    else:   # the van: wind screen, door glass, two small panes behind, ribs on the roof
        sl = lambda x: at(x)[2]; tools.append(panel([(1.60, -.74, sl(1.60) + .0), (1.60, .74, sl(1.60) + .0), (1.21, .70, sl(1.21) - .01), (1.21, -.70, sl(1.21) - .01)], .035, .20, 'glass'))
        for s in (-1, 1): tools.append(panel([(.52, s * .955, 1.24), (1.50, s * .945, 1.24), (1.16, s * .90, 1.80), (.52, s * .905, 1.80)], .035, .10, 'glass')); tools.append(panel([(-2.62, s * .10, 1.18), (-2.62, s * .74, 1.18), (-2.62, s * .70, 1.74), (-2.62, s * .10, 1.74)], .05, .10, 'glass'))
        if hi: parts += [box((x, 0, 2.058), (.03, .72, .012), 'paint', .008) for x in np.linspace(-2.1, .7, 8)]; parts += [box((-.9, s * .62, 2.12), (1.3, .02, .02), 'chrome') for s in (-1, 1)]; parts += [box((x, 0, 2.12), (.025, .70, .02), 'chrome') for x in (-2.0, -1.2, -.4, .3)]
    # lamps, grille, plates set into the ends: a cut straight in from outside to where the nose is there
    fx, bx = S[-1, 0], S[0, 0]
    def end(x, y0, y1, z0, z1, e, mat, depth):
        zz = (z0 + z1) / 2; X_ = np.linspace(x, x - e * .5, 60); W_ = [edge(u, zz) for u in X_]; i = lambda y: next((float(u) for u, w_ in zip(X_, W_) if w_ >= abs(y) + .012), float(X_[-1])); q = [(i(y) - e * depth, y, z) for y, z in ((y0, z0), (y1, z0), (y1, z1), (y0, z1))]; v = q + [(x + e * .3, b, c) for _, b, c in q]
        o = obj('e', v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mats=[mat] + ['black'] * 5); fix(o); return o
    y, z, w, h = C['head']; tools += [end(fx, *sorted((s * (y - w / 2), s * (y + w / 2 - .03))), z - h / 2, z + h / 2, 1, 'head', .03) for s in (-1, 1)]
    y, z, w, h = C['tail']; tools += [end(bx, *sorted((s * (y - w / 2), s * (y + w / 2 - .04))), z - h / 2, z + h / 2, -1, 'tail', .022) for s in (-1, 1)]
    z = C['head'][1]; tools.append(end(fx, -.40, .40, z - .07, z + .05, 1, 'black', .06)); tools.append(end(fx, -.56, .56, z - .30, z - .15, 1, 'black', .09)); tools.append(end(bx, -.27, .27, .50 if K != 1 else .62, .62 if K != 1 else .74, -1, 'plate', .035))
    if hi:   # gaps: doors, bonnet, boot, filler; handles
        g = .008; zt = {0: .985, 1: 1.90, 2: .86, 3: 1.0}[K]
        def slit(pts, s):
            for p, q in zip(pts, pts[1:]):
                p, q = np.array(p), np.array(q); d = q - p; l = np.hypot(*d); d /= l; m = np.array([-d[1], d[0]]) * g; k = [p - d * g - m, q + d * g - m, q + d * g + m, p - d * g + m]; y0 = min(edge(p[0], p[1]), edge(q[0], q[1])) - .05; v = [(a, s * yy, b) for yy in (y0, 1.3) for a, b in k]; o = obj('s', v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], 'black'); fix(o); tools.append(o)
        d0, d1, d2 = C['doors']
        for s in (-1, 1):
            zl = .34
            if K == 1: slit([(.50, zl), (.50, zt)], s); slit([(1.42, zl + .1), (1.42, 1.30)], s); slit([(-.62, zl), (.50, zl)], s); slit([(-.62, zl), (-.62, zt)], s); slit([(-2.3, 1.02), (-.62, 1.02)], s); slit([(-2.3, zl + .1), (-2.3, zt)], s); hs = [(.60, 1.05), (-.50, 1.05)]
            elif d1 is None: slit([(d0, zt), (d0 - .05, .40), (d0 + .1, .27), (d2, .27), (d2 + .05, zt - .06)], s); hs = [(d0 + .18, .72)]
            else: slit([(d0 - .10, zt), (d0 - .06, .78), (d0 + .18, .36), (d0 + .24, zl), (d2, zl), (d2 + .04, zt)], s); slit([(d1, zl), (d1, zt)], s); hs = [(d0 + .12, .82), (d1 + .16, .82)]
            for hx, hz in hs: parts.append(box((hx, s * (edge(hx, hz) + .012), hz), (.085, .014, .014), 'chrome' if K == 0 else 'black', .008))
        v = lambda x, h: at(x)[2] - .035
        for x in filter(None, (C['hood'], C['trunk'])):
            if x > fx or (C['cab'] and b0 < x < b1): continue
            tools.append(box((x, 0, v(x, 0) + .2), (g, .80, .2), 'black'))
        x0, x1 = C['hood'], fx - .16; tools += [panel([(x0, s * .70 - g, 1.5), (x0, s * .70 + g, 1.5), (x1, s * .60 + g, 1.5), (x1, s * .60 - g, 1.5)], 1.5 - at((x0 + x1) / 2)[2] + .07, .1, 'black') for s in (-1, 1)]
        if K == 1: tools.append(box((bx, 0, 1.15), (.06, g, .75), 'black'))
        parts += [box((fx - .055, 0, C['head'][1] - .055 + i * .032), (.02, .40, .005), 'chrome') for i in range(4)]; parts.append(box((fx - .10, 0, C['head'][1] - .10 - (.0 if K != 2 else .0)), (.04, .24, .045), 'plate', .006))
        if K != 2: parts.append(box((bx + .06, 0, .40), (.08, S[1, 1] - .08, .05), 'black', .02))
    cut(body, tools); parts.append(body)
    for s in (-1, 1):   # mirrors
        mx = (C['cab']['b'][1] - .28) if C['cab'] else 1.30; mz = (C['cab']['b'][3] + .10) if C['cab'] else 1.34; my = at(mx)[0] * (.80 if K == 2 else .90 if K != 1 else .97); parts.append(box((mx, s * (my + .09), mz), (.055, .10, .065) if K != 1 else (.06, .09, .15), 'paint' if K != 1 else 'black', .025 if hi else 0)); parts.append(box((mx + .02, s * (my - .03), mz - .04), (.02, .07, .012), 'black'))
    for x in (a, f):
        for s in (-1, 1):
            if hover: parts.append(box((x, s * .74, .15), (.46, .155, .085), 'black', .03 if hi else 0)); parts.append(box((x, s * .74, .062), (.38, .10, .012), 'blink')); continue
            if hi:
                parts.append(lathe([(r * .62, -.20), (r * .93, -.20), (r, -.16), (r, -.055), (r * .995, -.05), (r * .995, -.045), (r, -.04), (r, .02), (r * .95, .045), (r * .80, .055), (r * .68, .042), (r * .66, .01), (r * .60, -.06), (r * .2, -.06)], s * wy, x, r, s, 48, ['tyre'] * 10 + ['rim', 'rim', 'black', 'black']))
                for i in range(5 if K != 1 else 8):
                    g = i * 2 * math.pi / (5 if K != 1 else 8) + .3 * x; q = box((0, 0, 0), (r * .27, .020, r * .075), 'rim', .012); q.data.transform(__import__('mathutils').Matrix.Translation((x + math.cos(g) * r * .38, s * (wy + .005), r + math.sin(g) * r * .38)) @ __import__('mathutils').Matrix.Rotation(-g, 4, 'Y')); parts.append(q)
                parts.append(lathe([(r * .20, -.05), (r * .20, .02), (r * .13, .032)], s * wy, x, r, s, 20, ['rim'] * 3))
            else: parts.append(lathe([(r, -.2), (r, .02), (r * .80, .055), (r * .62, .0)], s * wy, x, r, s, 14, ['tyre', 'tyre', 'tyre', 'rim']))
    return parts
def node(m, col, ro, me=0, dirt=1.0, mask=0):
    m.use_nodes = True; T = m.node_tree; n, l = T.nodes, T.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); g = n.new('ShaderNodeTexCoord')
    def noise(sc_, det=6, stretch=None):
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc_; t.inputs['Detail'].default_value = det; src = g.outputs['Object']
        if stretch: p = n.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = stretch; l.new(src, p.inputs[0]); src = p.outputs[0]
        l.new(src, t.inputs['Vector']); return t.outputs[0]
    def ma(op, a, b, c=None):
        q = n.new('ShaderNodeMath'); q.operation = op; q.use_clamp = op in ('ADD', 'MULTIPLY', 'SUBTRACT') and True
        for i, x in enumerate((a, b, c)):
            if x is None: continue
            (l.new(x, q.inputs[i]) if hasattr(x, 'node') else setattr(q.inputs[i], 'default_value', x))
        return q.outputs[0]
    def rng(x, a, b): q = n.new('ShaderNodeMapRange'); l.new(x, q.inputs[0]); q.inputs[1].default_value = a; q.inputs[2].default_value = b; return q.outputs[0]
    xyz = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Object'], xyz.inputs[0]); nn = n.new('ShaderNodeSeparateXYZ'); ge = n.new('ShaderNodeNewGeometry'); l.new(ge.outputs['Normal'], nn.inputs[0]); ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .12; ao.samples = 8
    low = rng(xyz.outputs[2], .75, .22); wet = noise(3.2); fine = noise(26); streak = noise(5, 5, (6, 6, .5)); gap = rng(ao.outputs['AO'], .92, .45); up = rng(nn.outputs[2], .55, .95)
    d = ma('ADD', ma('MULTIPLY', low, rng(wet, .30, .62)), ma('MULTIPLY', gap, .75)); d = ma('ADD', d, ma('MULTIPLY', rng(streak, .56, .74), .42)); d = ma('ADD', d, ma('MULTIPLY', ma('MULTIPLY', up, rng(wet, .50, .68)), .50)); d = ma('MULTIPLY', ma('MULTIPLY', d, rng(fine, .15, .60)), dirt)
    def mix(f, a, b):
        q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; l.new(f, q.inputs[0])
        for i, x in ((6, a), (7, b)): (l.new(x, q.inputs[i]) if hasattr(x, 'node') else setattr(q.inputs[i], 'default_value', (*x, 1)))
        return q.outputs[2]
    chip = ma('MULTIPLY', rng(noise(60, 3), .70, .74), low) if mask else None
    c = mix(d, col, (.085, .068, .050));
    if chip: c = mix(chip, c, (.16, .07, .03))
    tone = mix(rng(noise(2.0), .3, .7), (.86, .86, .86), (1.06, 1.06, 1.06)); q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; l.new(c, q.inputs[6]); l.new(tone, q.inputs[7]); c = q.outputs[2]
    k = n.new('ShaderNodeCombineColor'); l.new(ma('ADD', ma('MULTIPLY', d, .75 - ro * .6), ma('ADD', ro, ma('MULTIPLY', fine, .10))), k.inputs[0]); k.inputs[1].default_value = me; l.new(ma('SUBTRACT', float(mask), d) if mask else ma('MULTIPLY', d, 0.), k.inputs[2])
    e = n.new('ShaderNodeEmission'); m['c'] = c.node.name; l.new(c, e.inputs[0]); l.new(e.outputs[0], out.inputs[0]); m['e'] = e.name; m['k'] = k.name; m['cs'] = 'Result'
M = {k: bpy.data.materials.new(k) for k in MATS}
for k, a in dict(paint=((.62, .62, .62), .20, .1, 1, 1), glass=((.010, .012, .014), .05, 0, .55), head=((.80, .82, .85), .12, 0, .25), tail=((.42, .018, .012), .16, 0, .35), black=((.014, .014, .015), .55), chrome=((.50, .50, .51), .18, 1, .7), tyre=((.018, .017, .016), .82), rim=((.26, .26, .27), .30, 1, 1), plate=((.55, .52, .42), .45), under=((.010, .010, .010), .9), blink=((.25, .75, 1), .3, 0, 0), taxi=((.95, .62, .12), .3, 0, 0)).items(): node(M[k], *a)
def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parts]; bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = parts[0]; o.name = name; return o
hi = join(build(True), 'hi'); lo = join(build(False), 'lo')
for o, ang in ((hi, 32), (lo, 40)):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
    if o is lo: m = o.modifiers.new('t', 'TRIANGULATE'); bpy.context.view_layer.objects.active = o
apply(lo); print('fine', len(hi.data.polygons), 'small', len(lo.data.polygons), round(time.time() - t0, 1), 's', flush=True)
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active = lo; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.006, area_weight=.0); bpy.ops.object.mode_set(mode='OBJECT')
# bakes: colour, (rough, metal, takes paint), normal in the car's own space, shade
import os; img = {}
for m in list(M.values()) + [None]:
    pass
lo.data.materials.clear(); LM = bpy.data.materials.new('low'); LM.use_nodes = True; tn = LM.node_tree.nodes.new('ShaderNodeTexImage'); LM.node_tree.nodes.active = tn; kinds = np.empty(len(lo.data.polygons), np.int32); lo.data.polygons.foreach_get('material_index', kinds); lo.data.materials.append(LM); lo.data.polygons.foreach_set('material_index', np.zeros(len(kinds), np.int32))
fl = box((0, 0, -.02), (4, 3, .02), 'under')
def bake(name, typ, spp, **kw):
    I = bpy.data.images.new(name, SZ, SZ, alpha=False, float_buffer=True); I.colorspace_settings.name = 'Non-Color'; tn.image = I; sc.cycles.samples = spp; bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    bpy.ops.object.bake(type=typ, use_selected_to_active=True, cage_extrusion=.035, max_ray_distance=.10, margin=6, **kw); a = np.empty(SZ * SZ * 4, np.float32); I.pixels.foreach_get(a); return a.reshape(SZ, SZ, 4)[::-1, :, :3].copy()
c = bake('c', 'EMIT', 4)
for m in M.values(): T = m.node_tree; T.links.new(T.nodes[m['k']].outputs[0], T.nodes[m['e']].inputs[0])
r = bake('r', 'EMIT', 4); n = bake('n', 'NORMAL', 8, normal_space='OBJECT', normal_r='POS_X', normal_g='POS_Z', normal_b='POS_Y'); sc.world = bpy.data.worlds.new('w'); s = bake('s', 'AO', 48)
np.savez(OUT + '/car%d-maps.npz' % K, c=c, r=r, n=n, s=s)
me = lo.data; nt = len(me.polygons); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(nt * 3, np.int32); me.loops.foreach_get('vertex_index', vi); no = np.array([x.vector[:] for x in me.corner_normals], np.float32); uv = np.empty(nt * 6, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
np.savez(OUT + '/car%d.npz' % K, p=co[vi][:, [0, 2, 1]], n=no[:, [0, 2, 1]], uv=np.c_[uv[:, 0], 1 - uv[:, 1]], k=np.repeat(kinds, 3)); print('baked', round(time.time() - t0, 1), 's', flush=True)
if len(sys.argv) > 4:   # a look at the fine one
    for m in M.values():
        T = m.node_tree; p = T.nodes.new('ShaderNodeBsdfPrincipled'); T.links.new(T.nodes[m['c']].outputs[2], p.inputs['Base Color']); q = T.nodes.new('ShaderNodeSeparateColor'); T.links.new(T.nodes[m['k']].outputs[0], q.inputs[0]); T.links.new(q.outputs[0], p.inputs['Roughness']); T.links.new(q.outputs[1], p.inputs['Metallic']); T.links.new(p.outputs[0], T.nodes['Material Output'].inputs[0])
    lo.hide_render = True; sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[1].default_value = .5
    for p, e in (((4, 4, 6), 900), ((-5, -3, 4), 500)): L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = 2; o = bpy.data.objects.new('l', L); o.location = p; o.rotation_euler = __import__('mathutils').Vector(p).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o)
    sc.render.resolution_x = 640; sc.render.resolution_y = 420; sc.cycles.samples = 24; sc.cycles.use_denoising = True; V = __import__('mathutils').Vector
    for i, p in enumerate(((5.2, 4.2, 2.6), (-5.0, 3.6, 3.6))): cam = bpy.data.cameras.new('c'); cam.lens = 45; o = bpy.data.objects.new('c', cam); o.location = p; o.rotation_euler = (V(p) - V((0, 0, .6))).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o; sc.render.filepath = OUT + '/look%d-%d.png' % (K, i); bpy.ops.render.render(write_still=True)
