"""The gear of a man of wear.py, modelled by Blender's own mesh tools (bevel, subdivision, noise) and laid on his body: <blender python> wear-gear.py <prefix> <who>   reads <prefix>body.npz, writes <prefix>gear.npz. Rest pose in metres: x ahead, y up, z his right."""
import sys, math, bpy, bmesh, numpy as np
from mathutils import Vector as V, Matrix, noise
from mathutils.bvhtree import BVHTree
pre, who = sys.argv[1:3]; KAI = who == 'kai'; D = np.load(pre + 'body.npz'); P, own, head = D['p'], D['own'], D['head']; OUT = dict(p=[], n=[], s=[], c=[], b=[], w=[])
def tree(k): T = P[k].reshape(-1, 3); return BVHTree.FromPolygons([tuple(p) for p in T], [(i, i + 1, i + 2) for i in range(0, len(T), 3)])
tri = lambda k: np.repeat(k.reshape(-1, 3).all(1), 3)
BODY = tree(tri(~head & np.isin(own, (0, 1)))); LEG = {s: tree(tri(np.isin(own, b) & (P[:, 2] * s > -.02))) for s, b in ((1, (0, 9, 10)), (-1, (0, 12, 13)))}
def emit(bm, kind, col, bones, mat=Matrix()):
    """bones: [(bone, share), ...]"""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update(); b = [q[0] for q in bones] + [0] * (3 - len(bones)); w = [round(q[1] * 255) for q in bones] + [0] * (3 - len(bones)); w[0] = 255 - sum(w[1:])
    N = {v: sum((f.normal * f.calc_area() * f.calc_area() ** .5 for f in v.link_faces), V()).normalized() for v in bm.verts}
    for f in bm.faces:
        for v in f.verts: OUT['p'].append(mat @ v.co); OUT['n'].append((mat.to_3x3() @ N[v]).normalized()); OUT['s'].append(kind); OUT['c'].append(col); OUT['b'].append(b); OUT['w'].append(w)
    bm.free()
def bag(c, h, bev, kind, col, bones, puff=0., cut=5, rough=.0, mat=Matrix(), seg=2):
    """a stitched bag: box, round edges, filled out in the middle, small creases"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); cut = cut if KAI else max(0, cut - 2)
    for v in bm.verts: v.co = V((v.co.x * h[0], v.co.y * h[1], v.co.z * h[2]))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect='EDGES')
    if cut: bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > min(h) * .9], cuts=cut, use_grid_fill=True)
    bm.normal_update(); s = V((c[0] * 9, c[1] * 7, c[2] * 5))
    for v in list(bm.verts):
        q = V((v.co.x / h[0], v.co.y / h[1], v.co.z / h[2])); f = max(0, 1 - q.y ** 2) * max(0, 1 - q.z ** 2) if abs(q.x) > .8 else max(0, 1 - q.x ** 2) * .5
        r = 1 - abs(noise.noise((v.co + s) * 14)) * 2; v.co += v.normal * (puff * f + rough * (r - .4) + rough * .6 * noise.noise((v.co + s) * 34))
    emit(bm, kind, col, bones, Matrix.Translation(c) @ mat)
def ribbon(pts, wide, thick, kind, col, bones, T, lift=.004, closed=False):
    """a strap that lies on the body: every point is pulled to the skin and lifted along its normal"""
    bm = bmesh.new(); Q = []
    for p in pts: a, n, _, _ = T.find_nearest(V(p)); Q.append((a, n if n.dot(V(p) - a) >= 0 or (V(p) - a).length < .004 else -n))
    for _ in range(2): Q = [((Q[i - 1][0] + Q[i][0] * 2 + Q[(i + 1) % len(Q)][0]) / 4 if closed or 0 < i < len(Q) - 1 else Q[i][0], ((Q[i - 1][1] + Q[i][1] * 2 + Q[(i + 1) % len(Q)][1]).normalized() if closed or 0 < i < len(Q) - 1 else Q[i][1])) for i in range(len(Q))]
    rings = []
    for i, (a, n) in enumerate(Q):
        t = (Q[(i + 1) % len(Q)][0] - Q[i - 1][0] if closed or 0 < i < len(Q) - 1 else (Q[1][0] - Q[0][0] if i == 0 else Q[-1][0] - Q[-2][0])).normalized(); s = t.cross(n).normalized(); a = a + n * lift
        rings.append([bm.verts.new(a + s * wide * x + n * thick * y) for x, y in ((-1, 0), (-.85, 1), (.85, 1), (1, 0), (.85, -1), (-.85, -1))])
    for i in range(len(rings) - (0 if closed else 1)):
        A, B = rings[i], rings[(i + 1) % len(rings)]
        for k in range(6): bm.faces.new((A[k], A[(k + 1) % 6], B[(k + 1) % 6], B[k]))
    emit(bm, kind, col, bones)
def path(ps, n):
    ps = [V(p) for p in ps]; out = []
    for i in range(len(ps) - 1):
        a, b, c, d = ps[max(i - 1, 0)], ps[i], ps[i + 1], ps[min(i + 2, len(ps) - 1)]
        for k in range(n): t = k / n; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [ps[-1]]
def back(y, z): h = BODY.ray_cast(V((-1, y, z)), V((1, 0, 0)))[0]; return h.x if h else -.12
# ---------- the rucksack: rides on the back, the lower end swings a little (bone 15)
x0 = min(back(1.36, 0), back(1.22, 0), back(1.30, .08)) ; UP, LO = [(1, 1.)], [(1, .86), (15, .14)]; bk = x0 - .088
bag((bk, 1.255, 0), (.082, .205, .135), .038, 6, 'pack', UP, .016, 5, .0085)
bag((bk - .012, 1.445, 0), (.088, .034, .142), .026, 6, 'pocket', UP, .010, 4, .005, Matrix.Rotation(-.10, 4, 'Z'))          # lid
bag((bk - .100, 1.185, 0), (.034, .088, .096), .020, 6, 'pocket', LO, .012, 4, .007)                                      # front pocket
bag((bk - .104, 1.268, 0), (.036, .015, .099), .010, 6, 'pack', LO, .003, 4, .002)                                         # its flap
for s in (1, -1): bag((bk + .004, 1.175, s * .150), (.050, .080, .028), .018, 6, 'pocket', LO, .009, 3, .004); bag((bk + .002, 1.258, s * .152), (.052, .011, .030), .007, 6, 'strap', LO, .001, 0)
bag((bk - .010, 1.012, 0), (.056, .054, .150), .050, 6, 'strap', LO, .004, 4, .005, Matrix(), 2)                             # rolled mat
for z in (-.085, .085):
    for a in ((bk - .104, 1.345, z), (bk - .100, 1.02, z)): bag(a, (.006, .012, .015), .003, 8, 'metal', LO, 0, 0, 0, Matrix(), 1)
    bag((bk - .088, 1.335, z), (.0045, .120, .012), .002, 6, 'strap', UP, 0, 0, 0, Matrix(), 1); bag((bk - .010, 1.012, z), (.0605, .0585, .012), .040, 6, 'pocket', LO, 0, 0, 0, Matrix(), 3)
bag((bk - .136, 1.232, 0), (.0035, .004, .070), .002, 6, 'glow', LO, 0, 0, 0, Matrix(), 1); bag((bk - .092, 1.40, 0), (.006, .010, .026), .004, 6, 'glow', UP, 0, 0, 0, Matrix(), 1)   # his mark: two lamps
ribbon([(bk + .05, 1.47 + .035 * math.sin(math.pi * i / 8), -.03 + .06 * i / 8) for i in range(9)], .008, .004, 6, 'strap', UP, BVHTree.FromPolygons([(bk + .05, 1.3, -.2), (bk + .05, 1.3, .2), (bk + .05, 1.6, .2), (bk + .05, 1.6, -.2)], [(0, 1, 2, 3)]))
for s in (1, -1): ribbon(path([(x0 - .03, 1.42, s * .085), (-.04, 1.55, s * .105), (.06, 1.50, s * .110), (.14, 1.38, s * .115), (.15, 1.25, s * .130), (.06, 1.14, s * .20), (x0 - .02, 1.10, s * .13)], 5), .021, .006, 6, 'strap', UP, BODY, .008)
for s in (1, -1): bag(tuple(BODY.find_nearest(V((.15, 1.31, s * .118)))[0] + V((.016, 0, 0))), (.006, .014, .026), .004, 8, 'metal', UP, 0, 0, 0, Matrix(), 1)
# webbing: rows of tape with stitches, seams that stand up, a rope over the lid
for y in (1.215, 1.185, 1.155, 1.125): bag((bk - .143, y, 0), (.0035, .0075, .088), .002, 6, 'strap', LO, 0, 0, 0, Matrix(), 1)
for y in (1.215, 1.185, 1.155, 1.125):
    for z in np.linspace(-.066, .066, 4): bag((bk - .1455, y, z), (.0025, .0085, .0022), .001, 6, 'pocket', LO, 0, 0, 0, Matrix(), 1)
for z in (-.128, .128): bag((bk - .080, 1.255, z), (.0045, .185, .0045), .002, 6, 'strap', UP, 0, 0, 0, Matrix(), 1)
for s in (1, -1):
    for y in (1.33, 1.10): bag((bk + .010, y, s * .138), (.080, .0095, .004), .002, 6, 'strap', UP, 0, 0, 0, Matrix.Rotation(.12, 4, 'Z'), 1)
    bag((bk + .004, 1.175, s * .180), (.008, .066, .003), .002, 6, 'strap', LO, 0, 0, 0, Matrix(), 1)
for i in range(5): bag((bk - .098, 1.415 - .012 * (i % 2), -.09 + .045 * i), (.004, .004, .026), .002, 8, 'pad', UP, 0, 0, 0, Matrix.Rotation(.5 if i % 2 else -.5, 4, 'X'), 1)
if not KAI:   # his pack is smaller, without the rolled mat
    q = np.array([tuple(p) for p in OUT['p']]); y = q[:, 1]; bk_ = (q[:, 0] < x0 - .01) & (abs(q[:, 2]) < .20); drop = np.repeat((bk_ & (y < 1.075)).reshape(-1, 3).any(1), 3); q[bk_] = (q[bk_] - [x0, 1.36, 0]) * [.72, .80, .82] + [x0, 1.36, 0]; OUT['p'] = [V(p) for p in q]
    for k in OUT: OUT[k] = [v for v, d in zip(OUT[k], drop) if not d]
# ---------- legs: pads on the knees, straps, holster right, pouch left
def ring(s, y, wide, bone, lift=.008, kind=6, col='strap'): c = V((0, y, s * .115)); T = LEG[s]; pts = [(lambda h, a: h or c + a * .07)(T.ray_cast(c + V((math.cos(a), 0, math.sin(a))) * .22, V((-math.cos(a), 0, -math.sin(a))))[0], V((math.cos(a), 0, math.sin(a)))) for a in np.linspace(0, 2 * math.pi, 29)[:-1]]; ribbon(pts, wide, .0035, kind, col, [(bone, 1.)], T, lift, True)
for s, T_, S_ in ((1, 9, 10), (-1, 12, 13)):
    bm = bmesh.new(); G = {}
    for i in range(9):
        for k in range(9):
            u, v = i / 4 - 1, k / 4 - 1; h, n, _, _ = LEG[s].ray_cast(V((.4, .505 + .075 * v, s * .118 + .055 * u * (1 - .18 * v * v))), V((-1, 0, 0)))
            if h is None: h, n = LEG[s].find_nearest(V((.08, .505 + .075 * v, s * .118 + .055 * u)))[:2]
            e = max(abs(u), abs(v)); G[i, k] = bm.verts.new(h + V((1, 0, 0)) * (.018 * (1 - e ** 4) + (.006 if .3 < abs(v) < .6 and e < .9 else 0)) + n * (-.004 if e > .95 else .004))
    for i in range(8):
        for k in range(8): bm.faces.new((G[i, k], G[i + 1, k], G[i + 1, k + 1], G[i, k + 1]))
    emit(bm, 8, 'pad', [(S_, .6), (T_, .4)]); ring(s, .565, .010, T_); ring(s, .445, .010, S_); ring(s, .72, .014, T_)
# boots: a shaft of leather round the shin, a rolled edge, laces in front
for s, S_ in ((1, 10), (-1, 13)):
    k = (own == S_) & (P[:, 1] > .13) & (P[:, 1] < .25); q = P[k]; a0, a1 = np.percentile(q[:, 0], (3, 97)); b0, b1 = np.percentile(q[:, 2], (3, 97)); cx, cz, rx, rz = (a0 + a1) / 2, (b0 + b1) / 2, (a1 - a0) / 2 + .005, (b1 - b0) / 2 + .005; bm = bmesh.new(); R = []
    for y, e in ((.075, .000), (.10, .001), (.125, .004), (.15, .001), (.175, .003), (.20, .000), (.225, .003), (.25, .002), (.262, .007), (.274, .007), (.280, .001), (.270, -.010)): R.append([bm.verts.new((cx + (rx + e + .0025 * noise.noise(V((a, y * 30, s)))) * math.cos(a), y, cz + (rz + e + .0025 * noise.noise(V((a, y * 30, s + 5)))) * math.sin(a))) for a in np.linspace(0, 2 * math.pi, 25)[:-1]])
    for A, B in zip(R, R[1:]):
        for i in range(24): bm.faces.new((A[i], A[(i + 1) % 24], B[(i + 1) % 24], B[i]))
    emit(bm, 4, 'boot', [(S_, 1.)])
    for i in range(6): bag((cx + rx + .003, .115 + .024 * i, cz), (.005, .0035, .022), .002, 6, 'pack', [(S_, 1.)], 0, 0, 0, Matrix.Rotation(.35 * (-1) ** i, 4, 'X'), 1)
h = LEG[1].ray_cast(V((0, .74, .5)), V((0, 0, -1)))[0] if KAI else None; z = (h.z if h else .19)
if KAI: bag((.005, .745, z + .012), (.040, .085, .016), .012, 8, 'strap', [(9, 1.)], .004, 3, .001); bag((-.012, .835, z + .014), (.018, .042, .013), .007, 8, 'gun', [(9, 1.)], 0, 0, 0, Matrix.Rotation(.35, 4, 'Z')); bag((.0, .80, z + .030), (.040, .009, .004), .003, 6, 'glow', [(9, 1.)], 0, 0, 0, Matrix.Scale(.5, 4), 1)
h = LEG[-1].ray_cast(V((0, .76, -.5)), V((0, 0, 1)))[0]; bag((-.005, .76, (h.z if h else -.19) - .016), (.050, .070, .022), .014, 6, 'pocket', [(12, 1.)], .007, 3, .003)
# ---------- the head
HEAD = tree(tri(head & ~D['eye'])); EY = P[D['eye']].mean(0); H = P[head]; rng = np.random.default_rng(7)
def lock(r, d, L, w, bend, n=5):
    """one strand of hair: from r along d, thinner to the end, bent"""
    bm = bmesh.new(); d = d.normalized(); a = d.cross(V((0, 0, 1)) if abs(d.z) < .8 else V((1, 0, 0))).normalized(); e = d.cross(a); R = []
    for t in np.linspace(0, 1, n): c = r + d * L * t + bend * t * t + a * .003 * rng.uniform(-1, 1) * t; q = w * (1 - t ** 2.2) + .0004; R.append([bm.verts.new(c + a * q * .5 * math.cos(o) + e * q * math.sin(o)) for o in (0, 2.09, 4.19)])
    for A, B in zip(R, R[1:]):
        for k in range(3): bm.faces.new((A[k], A[(k + 1) % 3], B[(k + 1) % 3], B[k]))
    emit(bm, 7, 'hair', [(2, 1.)])
if KAI:   # strands that come out under the hood and fall over the brow, each its own bend
    F = H[H[:, 0] > np.percentile(H[:, 0], 40)]
    for i in range(46):
        z0 = -.062 + .124 * i / 45 + rng.uniform(-.004, .004); k = F[abs(F[:, 2] - z0) < .012]
        if len(k): side = abs(z0) / .062; L = rng.uniform(.020, .036) + .030 * side; lock(V(k[k[:, 1].argmax()]) + V((-.012, .008 - rng.uniform(0, .010), 0)), V((.024, .012, .012 * math.sin(i * 1.7) + z0 * .25 + .026)), .030, rng.uniform(.005, .010), V((-.004, -L - .006, 0)), 6)
else:   # short, fair, standing up in tufts, blown forward; a band with a plate; goggles hang at the neck
    c = V((EY[0] - .085, EY[1] + .035, 0)); n = 0
    for i in range(200):
        a, u = i * 2.39996, 1 - 1.15 * (i + .5) / 200; q = V((math.cos(a) * math.sqrt(max(0, 1 - u * u)), u, math.sin(a) * math.sqrt(max(0, 1 - u * u)))); h = HEAD.ray_cast(c + q * .3, -q)[0]
        if h is None or h.y < EY[1] - .015 or (h.x > EY[0] - .035 and h.y < EY[1] + .072) or (h.y < EY[1] + .035 and h.x > EY[0] - .085): continue
        top = max(0, q.y); m = noise.noise_vector(h * 22); lock(h - q * .008, q * .55 + V((.75 * top + .15, .40 * top - .55 * (1 - top), 0)) + m * .9, rng.uniform(.030, .044) + .030 * top * rng.uniform(.3, 1.2), rng.uniform(.009, .016), V((.020 * top + .006, .012 * top - .012, 0)) + m * .014, 5); n += 1
    print('tufts', n); c = V((EY[0] - .085, EY[1] + .052, 0)); pts = [c + V((math.cos(a), 0, math.sin(a))) * .3 for a in np.linspace(0, 2 * math.pi, 33)[:-1]]; pts = [(HEAD.ray_cast(p, (c - p).normalized())[0] or p) for p in pts]; ribbon(pts, .015, .003, 6, 'strap', [(2, 1.)], HEAD, .006, True)
    h = HEAD.ray_cast(V((.4, c.y, 0)), V((-1, 0, 0)))[0]; bag((h.x + .007, c.y, 0), (.006, .017, .036), .006, 8, 'gun', [(2, 1.)], 0, 0, 0, Matrix.Rotation(-.15, 4, 'Z')); bag((h.x + .014, c.y, .024), (.002, .003, .006), .001, 6, 'glow', [(2, 1.)], 0, 0, 0, Matrix(), 1)
    for s in (1, -1):
        g_ = BODY.ray_cast(V((.5, 1.455, s * .036)), V((-1, 0, 0)))[0] or V((.09, 1.455, s * .036)); bag((g_.x + .020, 1.455, s * .038), (.020, .026, .030), .014, 8, 'pad', UP, 0, 0, 0, Matrix(), 3); bag((g_.x + .040, 1.455, s * .038), (.003, .018, .021), .002, 8, 'gun', UP, 0, 0, 0, Matrix(), 1)
O = {k: np.array(v) for k, v in OUT.items()}; O['p'] = np.array([tuple(p) for p in OUT['p']]); O['n'] = np.array([tuple(p) for p in OUT['n']]); assert np.isfinite(O['p']).all() and abs(O['p']).max() < 2; np.savez(pre + 'gear.npz', **O); print('gear', len(O['p']) // 3, 'triangles')
