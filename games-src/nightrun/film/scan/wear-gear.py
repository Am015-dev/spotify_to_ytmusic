"""The gear of a man of wear.py, modelled by Blender's own mesh tools (bevel, subdivision, noise) and laid on his body: <blender python> wear-gear.py <prefix> <who>   reads <prefix>body.npz, writes <prefix>gear.npz. Rest pose in metres: x ahead, y up, z his right."""
import sys, math, bpy, bmesh, numpy as np
from mathutils import Vector as V, Matrix, noise
from mathutils.bvhtree import BVHTree
pre, who = sys.argv[1:3]; KAI = who == 'kai'; G2 = who == 'gunner2'; who = 'gunner' if G2 else who; D = np.load(pre + 'body.npz'); P, own, head = D['p'], D['own'], D['head']; OUT = dict(p=[], n=[], s=[], c=[], b=[], w=[])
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
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); cut = max(0, cut - (1 if KAI else 2))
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
if who in ('kai', 'runner'):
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
    for i in range(6): bag((cx + rx + .003, .115 + .024 * i, cz), (.005, .0035, .022), .002, 6, 'pad' if who == 'gunner' else 'pack', [(S_, 1.)], 0, 0, 0, Matrix.Rotation(.35 * (-1) ** i, 4, 'X'), 1)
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
elif who == 'runner':   # his own scanned hair (tufts laid on by hand were called a brush by every judge); a band with a plate; goggles hang at the neck
    c = V((EY[0] - .085, EY[1] + .052, 0)); pts = [c + V((math.cos(a), 0, math.sin(a))) * .3 for a in np.linspace(0, 2 * math.pi, 33)[:-1]]; pts = [(HEAD.ray_cast(p, (c - p).normalized())[0] or p) for p in pts]; ribbon(pts, .015, .003, 6, 'strap', [(2, 1.)], HEAD, .006, True)
    h = HEAD.ray_cast(V((.4, c.y, 0)), V((-1, 0, 0)))[0]; bag((h.x + .007, c.y, 0), (.006, .017, .036), .006, 8, 'gun', [(2, 1.)], 0, 0, 0, Matrix.Rotation(-.15, 4, 'Z')); bag((h.x + .014, c.y, .024), (.002, .003, .006), .001, 6, 'glow', [(2, 1.)], 0, 0, 0, Matrix(), 1)
    for s in (1, -1):
        g_ = BODY.ray_cast(V((.5, 1.455, s * .036)), V((-1, 0, 0)))[0] or V((.09, 1.455, s * .036)); bag((g_.x + .020, 1.455, s * .038), (.020, .026, .030), .014, 8, 'pad', UP, 0, 0, 0, Matrix(), 3); bag((g_.x + .040, 1.455, s * .038), (.003, .018, .021), .002, 8, 'gun', UP, 0, 0, 0, Matrix(), 1)
# ---------- the three others: bat man, gunman, shield man
def shell(at, nu, nv, kind, col, bones, lift=.010, dome=.0, shut=False, edge=-.004, ribs=None):
    """a plate or cloth laid over him: at(u, v) with u, v in -1..1 gives (point, normal) on the body; lift = distance to it, dome = thicker in the middle"""
    bm = bmesh.new(); G = {}
    for i in range(nu + 1):
        for k in range(nv + 1):
            u, v = 2 * i / nu - 1, 2 * k / nv - 1; h, n = at(u, v); e = abs(v) if shut else max(abs(u), abs(v)); G[i, k] = bm.verts.new(h + n * (edge if e > .99 else lift + dome * (1 - e ** 4) + (ribs(u, v) if ribs else 0)))
    for i in range(nu):
        for k in range(nv): bm.faces.new((G[i, k], G[i + 1, k], G[i + 1, k + 1], G[i, k + 1]))
    if shut: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008)
    emit(bm, kind, col, bones)
def round_(T, c, y0, y1, a0, a1, far=.4, r0=.09):
    """round the axis through c, from height y0 to y1 and angle a0 to a1 (0 = ahead)"""
    def at(u, v):
        a = math.radians(a0 + (a1 - a0) * (u + 1) / 2); d = V((math.cos(a), 0, math.sin(a))); o = V((c[0], y0 + (y1 - y0) * (v + 1) / 2, c[1])); h = T.ray_cast(o + d * far, -d)[0]
        return (h if h is not None and (h - o).length < far * .9 else o + d * r0), d
    return at
def drape(at, nu, nv, shut=False, n=14):
    """cloth does not follow every hollow of the face: it hangs from what stands out and is even between"""
    H = [[at(2 * i / nu - 1, 2 * k / nv - 1) for k in range(nv + 1)] for i in range(nu + 1)]; O = np.array([[np.array(h) for h, d in r] for r in H]); D = np.array([[np.array(d) for h, d in r] for r in H]); c = O.mean((0, 1)); R = ((O - c) * D).sum(2); R0 = R; B = O - D * R[..., None]
    for _ in range(n):
        E = np.concatenate([R[-2:-1], R, R[1:2]]) if shut else np.pad(R, ((1, 1), (0, 0)), 'edge'); W = np.pad(R, ((0, 0), (1, 1)), 'edge'); m = (E[:-2] + E[2:] + W[:, :-2] + W[:, 2:]) / 4; R = np.maximum(m, R0)
    return lambda u, v: (lambda i, k: (V(B[i, k] + D[i, k] * R[i, k]), V(D[i, k])))(round((u + 1) * nu / 2), round((v + 1) * nv / 2))
def swag(f, k, sag, hem=.004, turn=0.):
    """folds that sag between the two ends, uneven, and a sewn hem"""
    return lambda u, v: k * (.5 + .5 * math.sin(f * v + sag * (u * u if not turn else math.sin(math.pi * u * turn)) + 2.6 * noise.noise(V((u * 2.3, v * 1.1, f))))) ** 1.6 * (.55 + .45 * noise.noise(V((u * 4, v * 2, 3)))) + hem * (abs(v) > .80)
def cloth(at, nu, nv, col, bones, lift, more, hold, shut=False, frames=36, edge=.0, under=.002):
    """real cloth: a sheet laid round him, `more` longer than his body asks for, falls and folds on him (Blender's cloth), `under` = how thick the inner shell is; hold(u, v) = how tightly it is tied there, 0 to 1"""
    import bpy
    def thing(name, v, f): me = bpy.data.meshes.new(name); me.from_pydata([tuple(q) for q in v], [], f); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
    at = drape(at, nu, nv, shut); g_ = [at(2 * i / nu - 1, 2 * k / nv - 1) for i in range(nu + 1) for k in range(nv + 1)]; w = nv + 1; f0 = [(i * w + k, (i + 1) * w + k, (i + 1) * w + k + 1, i * w + k + 1) for i in range(nu) for k in range(nv)]   # it falls on a smooth inner shell: on the scan itself (lips, ears, ears of the collar) it tore
    A, B, C = (np.array(g_[f0[nu * nv // 2][n]][0]) for n in (0, 1, 2)); f0 = f0 if np.cross(B - A, C - A) @ np.array(g_[f0[nu * nv // 2][0]][1]) > 0 else [q[::-1] for q in f0]; b = thing('man', [h + d * under for h, d in g_], f0); b.modifiers.new('c', 'COLLISION'); b.collision.thickness_outer = .003; b.collision.cloth_friction = 12
    n = nu if shut else nu + 1; uv = [(2 * i / nu - 1, 2 * k / nv - 1) for i in range(n) for k in range(nv + 1)]; pts = []
    for u, v in uv: h, d = at(u, v); pts.append(h + d * (under + lift + .007 * noise.noise(V((u * 2.5, v * 5 + u * 3, 2)))))
    F = [(i * (nv + 1) + k, (i + 1) % n * (nv + 1) + k, (i + 1) % n * (nv + 1) + k + 1, i * (nv + 1) + k + 1) for i in range(nu) for k in range(nv)]; o = thing('scarf', pts, F); g = o.vertex_groups.new(name='tied')
    for i, (u, v) in enumerate(uv): g.add([i], hold(u, v), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH'); c = m.settings; c.quality = 10; c.mass = .25; c.tension_stiffness = c.compression_stiffness = 20; c.shear_stiffness = 8; c.bending_stiffness = 1.2; c.air_damping = 3; c.vertex_group_mass = 'tied'; c.pin_stiffness = 6; c.shrink_min = -more; k_ = m.collision_settings; k_.distance_min = .003; k_.collision_quality = 4
    sc = bpy.context.scene; sc.gravity = (0, -9.81, 0); m.point_cache.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = [w.co.copy() for w in e.data.vertices]; print('cloth moved mm %.1f most %.1f' % (np.mean([(a - b).length for a, b in zip(q, pts)]) * 1e3, max((a - b).length for a, b in zip(q, pts)) * 1e3))
    # the edge is turned in towards the skin: no open knife edge
    if edge:
        for i, (u, v) in enumerate(uv):
            if v > .99 or (v < -.99 and not shut): h, d = at(u, v); q[i] = h + d * edge
    bm = bmesh.new(); W = [bm.verts.new(x) for x in q]
    for f in F: bm.faces.new([W[i] for i in f])
    emit(bm, 1, col, bones); [bpy.data.objects.remove(x) for x in (o, b)]
def front(T, c, w, hgt, back=1):
    def at(u, v): h, n = T.ray_cast(V((.5 * back, c[0] + hgt * v, c[1] + w * u * (1 - .15 * v * v))), V((-back, 0, 0)))[:2]; return (h if h is not None else T.find_nearest(V((.1 * back, c[0] + hgt * v, c[1] + w * u)))[0]), V((back, 0, 0))
    return at
if who in ('grunt', 'gunner', 'guard'):
    ALL = tree(tri(np.isin(own, (0, 1, 2)))); NK = (.0, 0.); ncx = float(np.median(P[(own != 5) & (own != 8) & (P[:, 1] > 1.50) & (P[:, 1] < 1.54), 0])); fold = lambda f, k: lambda u, v: k * noise.noise(V((u * f, v * f * .6, f)))
    arm = V((0, -.766, .643)); S0 = V((0, 1.42, float(np.percentile(P[(own == 3) & (P[:, 1] > 1.36), 2], 50))))
if who in ('grunt', 'gunner'):
    # the collar stands up and is a little open in front; a hem of ribbed cloth
    shell(drape(round_(ALL, (ncx, 0), 1.500, 1.562 if who == 'gunner' else 1.550, 28, 332, .25), 40, 6), 40, 6, 4, 'coat', UP, .017, .002, False, .008, lambda u, v: .004 * (v > .6) + .004 * noise.noise(V((u * 3, v, 5))))
    y = float(np.percentile(P[(own == 0) & (P[:, 1] > .8), 1], 50)); shell(round_(BODY, (0, 0), 1.00, 1.045, 0, 360), 32, 3, 6, 'strap', [(0, 1.)], .010, .004, True, .002, lambda u, v: .003 * math.sin(u * 150))
    for s, U_ in ((1, 3), (-1, 6)):   # a patch on each shoulder
        ax = V((arm.x, arm.y, arm.z * s)); out = V((0, .643, .766 * s)); c = V((S0.x, S0.y, S0.z * s)) + ax * .085; ARM = tree(tri(own == U_)); h = ARM.ray_cast(c + out * .3, -out)[0] or c + out * .06; R = Matrix((ax.cross(out), ax, out)).transposed().to_4x4()
        bag(tuple(h + out * .004), (.036, .048, .010), .008, 8 if who == 'gunner' else 6, 'pad' if who == 'gunner' else 'pocket', [(U_, 1.)], .004, 1, .0, R); bag(tuple(h + out * .016), (.012, .018, .004), .003, 6, 'glow', [(U_, 1.)], 0, 0, 0, R, 1)
    for s in (1, -1): bag(tuple((BODY.ray_cast(V((.5, 1.30, s * .095)), V((-1, 0, 0)))[0] or V((.13, 1.30, s * .095))) + V((.006, 0, 0))), (.010, .045, .042), .008, 6, 'pocket', UP, .004, 1, .002)   # breast pockets
    bag((float((BODY.ray_cast(V((.5, 1.022, 0)), V((-1, 0, 0)))[0] or V((.12, 0, 0))).x) + .016, 1.022, 0), (.006, .020, .028), .004, 8, 'metal', [(0, 1.)], 0, 0, 0, Matrix(), 1)
c = V((EY[0] - .085, EY[1] + .035, 0))
# no caps: shells laid over the skull were a cone and a swollen beret to every judge; bat man and second gunman wear their own scanned hair
if who == 'gunner':   # scarf over nose and mouth, band, goggles on the brow, his own scanned hair
    if not G2: MASK = round_(HEAD, (EY[0] - .085, 0), EY[1] - .125, EY[1] - .026, -118, 118, .3); cloth(MASK, 60, 18, 'coat', [(2, 1.)], .010, .13, lambda u, v: 1. if abs(u) > .97 else .7 if v > .85 else .15 if v < -.9 else .05, edge=.0015)
    cloth(round_(ALL, (ncx, 0), 1.478, 1.560, 0, 360, .25), 64, 14, 'coat', [(1, .5), (2, .5)], .010, .12, lambda u, v: .8 if v < -.8 else .45 if v > .8 else .12, True, under=.014)
    if G2:   # the scarf hangs down in front; the coat: two halves to the knee, open in front and behind, each goes with its leg
        for s in (1, -1):
            ribbon(path([(ncx + .07, 1.50, .035 * s), (.16, 1.40, .052 * s), (.16, 1.25, .060 * s), (.15, 1.13 + .05 * s, .055 * s)], 6), .028, .005, 1, 'coat', UP, BODY, .016)
            for T_, y0, y1, sh in ((0, .80, 1.03, .35), (1, .54, .82, .72)): shell((lambda y0, y1: lambda u, v: (lambda a, y: (V((math.cos(a) * (.135 + .16 * (1.03 - y)), y, s * (.015 + math.sin(a) * (.165 + .15 * (1.03 - y))))), V((math.cos(a), .2, s * math.sin(a))).normalized()))(math.radians(22 + 150 * (u + 1) / 2), y0 + (y1 - y0) * (v + 1) / 2))(y0, y1), 16, 5, 4, 'pad', [((9 if s > 0 else 12), sh), (0, 1 - sh)], .004 if T_ else .010, .0, False, .004, lambda u, v: .010 * math.sin(u * 11 + v) + .006 * noise.noise(V((u * 4, v * 3, s))))
    else: [bag((EY[0] - .195, EY[1] - .075 - .02 * s, .022 * s), (.012, .055, .020), .008, 1, 'coat', [(2, 1.)], .004, 2, .010, Matrix.Rotation(.35, 4, 'Z') @ Matrix.Rotation(.3 * s, 4, 'X')) for s in (1, -1)]
    if not G2: shell(round_(HEAD, (EY[0] - .085, 0), EY[1] + .036, EY[1] + .066, 0, 360, .3), 30, 2, 6, 'strap', [(2, 1.)], .006, .003, True, .002)
    h = HEAD.ray_cast(V((.5, EY[1] + .05, 0)), V((-1, 0, 0)))[0]
    for s in () if G2 else (1, -1): bag((h.x + .010, EY[1] + .052, s * .033), (.016, .021, .029), .012, 8, 'pad', [(2, 1.)], 0, 0, 0, Matrix.Rotation(-.18, 4, 'Z') @ Matrix.Rotation(-.22 * s, 4, 'Y'), 2); bag((h.x + .026, EY[1] + .050, s * .034), (.003, .014, .021), .002, 8, 'gun', [(2, 1.)], 0, 0, 0, Matrix.Rotation(-.18, 4, 'Z') @ Matrix.Rotation(-.22 * s, 4, 'Y'), 1)
    ribbon(path([(.14, 1.44, .10), (.15, 1.32, .02), (.13, 1.16, -.10), (0, 1.09, -.19), (-.13, 1.16, -.08), (-.15, 1.32, .03), (-.06, 1.52, .11)], 5), .020, .005, 6, 'strap', UP, BODY, .010)
    for s, T_ in ((1, 9), (-1, 12)):
        for y in (.80, .66): ring(s, y, .012, T_, .008, 6, 'strap')
        h = LEG[s].ray_cast(V((0, .74, .5 * s)), V((0, 0, -s)))[0]; z_ = h.z if h else .17 * s; bag((.0, .735, z_ + .014 * s), (.042, .080, .016), .010, 8, 'pocket', [(T_, 1.)], .003, 1, 0); bag((.0, .765, z_ + .032 * s), (.030, .005, .003), .002, 6, 'glow', [(T_, 1.)], 0, 0, 0, Matrix(), 1)
if who == 'guard':
    def armour(at, col, bones, dome=.020, nu=8, nv=8, lift=.010): shell(at, nu + 3, nv + 3, 8, col, bones, lift + .012, dome * .3, False, .006, lambda u, v: .007 * (max(abs(u), abs(v)) < .72) - .006 * (abs(v) < .10))   # a flat plate with a raised field and a seam, no balloon
    armour(front(BODY, (1.33, 0), .165, .125), 'pad', UP, .040); armour(front(BODY, (1.13, 0), .135, .060), 'boot', UP, .026, 8, 5); armour(front(BODY, (1.30, 0), .170, .160, -1), 'pack', UP, .045)
    bx = back(1.30, 0); bag((bx - .085, 1.32, 0), (.050, .150, .120), .030, 8, 'boot', UP, .008, 1); [bag((bx - .138, 1.32, z), (.008, .110, .018), .005, 8, 'strap', UP, 0, 0, 0, Matrix(), 1) for z in (-.06, 0, .06)]
    fx = (BODY.ray_cast(V((.6, 1.36, 0)), V((-1, 0, 0)))[0] or V((.13, 0, 0))).x; bag((fx + .054, 1.36, 0), (.006, .034, .034), .005, 6, 'glow', UP, 0, 0, 0, Matrix.Rotation(.785, 4, 'X'), 1)
    for s in (1, -1): bag((fx + .046, 1.40, s * .095), (.005, .006, .040), .003, 6, 'glow', UP, 0, 0, 0, Matrix.Rotation(-.3 * s, 4, 'X'), 1)
    shell(round_(BODY, (0, 0), .985, 1.050, 0, 360), 30, 3, 6, 'strap', [(0, 1.)], .014, .008, True, .002)
    for a in range(0, 360, 45): q = round_(BODY, (0, 0), 1.0, 1.03, a, a)(0, 0); bag(tuple(q[0] + q[1] * .034), (.030, .038, .026), .010, 6, 'pocket', [(0, 1.)], .003, 1, 0, Matrix.Rotation(-math.radians(a), 4, 'Y'))
    shell(round_(ALL, (ncx, 0), 1.49, 1.565, 0, 360, .3), 26, 4, 8, 'boot', UP, .022, .008, True, .006)   # neck guard
    for s, U_, F_, T_, S_ in ((1, 3, 4, 9, 10), (-1, 6, 7, 12, 13)):
        ax = V((arm.x, arm.y, arm.z * s)); out = V((0, .643, .766 * s)); side = out.cross(ax); A_ = tree(tri(np.isin(own, (1, U_)))); FA = tree(tri(own == F_))
        def limb(T, o, r, l, a0, a1, w0=0.):
            def at(u, v): a = math.radians(a0 + (a1 - a0) * (u + 1) / 2); d = out * math.cos(a) + side * math.sin(a); p = o + ax * (l * v); h = T.ray_cast(p + d * .3, -d)[0]; return (h if h is not None and (h - p).length < .16 else p + d * r), d
            return at
        S1 = V((S0.x, S0.y, S0.z * s)); armour(limb(A_, S1 + ax * .035, .085, .095, -100, 100), 'pad', [(U_, .65), (1, .35)], .046, 10, 6, .030); armour(limb(A_, S1 + ax * .165, .06, .050, -95, 95), 'boot', [(U_, 1.)], .016, 8, 4)
        W0 = S1 + ax * .30; armour(limb(FA, W0 + ax * .115, .05, .095, -150, 150), 'pad', [(F_, 1.)], .016, 10, 5); h = FA.ray_cast(W0 + ax * .11 + out * .3, -out)[0]
        if h: bag(tuple(h + out * .030), (.012, .030, .004), .003, 6, 'glow', [(F_, 1.)], 0, 0, 0, Matrix((ax.cross(out), ax, out)).transposed().to_4x4(), 1)
        cz = .115 * s; q = P[(own == T_) & (P[:, 1] > .6) & (P[:, 1] < .8)]; lc = (float(q[:, 0].mean()), float(q[:, 2].mean())); armour(round_(LEG[s], lc, .60, .82, -105 if s < 0 else -60, 60 if s < 0 else 105, .3), 'pad', [(T_, 1.)], .018, 9, 5); q = P[(own == S_) & (P[:, 1] > .2) & (P[:, 1] < .4)]; lc = (float(q[:, 0].mean()), float(q[:, 2].mean())); armour(round_(LEG[s], lc, .16, .43, -100, 100, .3, .07), 'pad', [(S_, 1.)], .020, 8, 6, .018)
    # the helmet: one closed shell, chin piece, dark window with a line of light, crest
    hc = V((EY[0] - .080, EY[1] + .012, 0)); hel = lambda k: lambda u, v: (lambda a, t: (hc + V((math.cos(a) * math.cos(t) * .132, math.sin(t) * (.150 if t > 0 else .150), math.sin(a) * math.cos(t) * .112)) * k, V((math.cos(a) * math.cos(t), math.sin(t), math.sin(a) * math.cos(t)))))(math.pi * u, -1.05 + (math.pi / 2 + 1.05) * (v + 1) / 2)
    shell(hel(.93), 24, 12, 8, 'helm', [(2, 1.)], 0, .004, True, .0)
    crest = lambda w: lambda u, v: (lambda a, b: (hc + V((math.cos(b) * .123, math.sin(b) * .140, math.sin(a) * .104 * math.cos(b * .5))), V((math.cos(b), math.sin(b), .6 * math.sin(a))).normalized()))(w * u, .42 + 2.35 * (v + 1) / 2)
    shell(crest(.95), 8, 12, 8, 'helm', [(2, 1.)], .006, .012); shell(crest(.16), 4, 12, 8, 'boot', [(2, 1.)], .020, .010)
    vis = lambda y0, y1, w, k: lambda u, v: (lambda a, y: (hc + V((math.cos(a) * .128, y, math.sin(a) * .107)) * k, V((math.cos(a), 0, math.sin(a)))))(w * u, y0 + (y1 - y0) * (v + 1) / 2)
    shell(vis(-.040, .046, 1.30, 1.), 14, 4, 8, 'gun', [(2, 1.)], .004, .005); shell(vis(-.012, .014, 1.12, 1.), 14, 2, 6, 'glow', [(2, 1.)], .013, .002); shell(vis(-.125, -.045, .95, .95), 12, 4, 8, 'pad', [(2, 1.)], .006, .022); shell(vis(-.100, -.070, .22, .95), 4, 2, 8, 'gun', [(2, 1.)], .036, .002)
    for s in (1, -1): bag((hc.x - .01, hc.y - .02, s * .122), (.038, .042, .012), .010, 8, 'boot', [(2, 1.)], .003, 1); bag((hc.x - .01, hc.y - .02, s * .136), (.020, .005, .003), .002, 6, 'glow', [(2, 1.)], 0, 0, 0, Matrix(), 1)
O = {k: np.array(v) for k, v in OUT.items()}; O['p'] = np.array([tuple(p) for p in OUT['p']]); O['n'] = np.array([tuple(p) for p in OUT['n']]); assert np.isfinite(O['p']).all() and abs(O['p']).max() < 2; np.savez(pre + 'gear.npz', **O); print('gear', len(O['p']) // 3, 'triangles')
