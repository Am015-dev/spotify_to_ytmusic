"""Tools for figures.py: shapes from numbers (body of rings, ball with a face pushed out of it, tube, cut plate), materials with wear, baking and export.
Measures as in the drawings of pen.js / 100: feet at 0,0,0, x to the right, z up, -y towards us. The shapes come from no scan and no other game; the grain of cloth, leather and skin is two CC0 scans (tex/, see scan/SOURCES.md)."""
import bpy, math, os, random, numpy as np
PARTS = ['foot', 'body', 'head', 'armL', 'armR', 'weapon']
KINDS = ['cloth', 'skin', 'leather', 'steel', 'brass', 'hair', 'bone', 'wood', 'eye', 'scale', 'glow', 'gem', 'fur', 'stone']
rnd = random.Random(7)
def lin(h):
    if not isinstance(h, str): return np.array(h, float)
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def curve(P, n):
    """a smooth line through the points (Catmull-Rom), n samples; P may hold any number of columns"""
    P = np.array(P, float); k = len(P)
    if k < 3: t = np.linspace(0, k - 1, n)[:, None]; return P[0] * (1 - t) + P[-1] * t
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); t = np.linspace(0, k - 1 - 1e-6, n); i = t.astype(int); f = (t - i)[:, None]; a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
def rot(rx=0, ry=0, rz=0):
    a, b, c = [math.radians(v) for v in (rx, ry, rz)]; X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
class Fig:
    def __init__(s): s.V = []; s.F = []; s.M = []; s.B = []; s.C = []; s.n = 0; s.part = 'body'; s.at = None
    def add(s, V, F, kind, col):
        V = np.asarray(V, float); C = np.asarray(col, float) if not isinstance(col, str) else lin(col)
        if C.ndim == 1: C = np.tile(C, (len(V), 1))
        if s.at is not None: V = V @ s.at[0].T + s.at[1]
        s.V.append(V); s.F += [tuple(int(i) + s.n for i in f) for f in F]; s.M += [KINDS.index(kind)] * len(F); s.B.append(np.full(len(V), PARTS.index(s.part))); s.C.append(C); s.n += len(V)
    def grid(s, P, kind, col, close=True, caps=True):
        """P[row][around]: a skin over rings"""
        R, N = P.shape[:2]; F = []; m = N if close else N - 1
        for r in range(R - 1):
            for i in range(m): j = (i + 1) % N; F.append((r * N + i, r * N + j, (r + 1) * N + j, (r + 1) * N + i))
        V = P.reshape(-1, 3); C = col if not isinstance(col, str) else lin(col); C = np.asarray(C); C = C.reshape(-1, 3) if C.ndim == 3 else np.tile(C, (len(V), 1))
        if caps:
            for r in (0, R - 1):
                k = len(V); V = np.vstack([V, P[r].mean(0)]); C = np.vstack([C, C[r * N]]); F += [((k, r * N + (i + 1) % N, r * N + i) if r == 0 else (k, r * N + i, r * N + (i + 1) % N)) for i in range(m)]
        s.add(V, F, kind, C)
    def loft(s, rings, kind, col, n=128, rows=90, folds=None, hem=0, colf=None, sq=1.0, caps=True):
        """a body of rings (z, half width, half depth, x, y). folds = (depth, how many, from z (none) , to z (full)): cloth that hangs; sq < 1: squarer"""
        K = curve([(r + (0, 0))[:5] for r in rings], rows); a = np.linspace(0, 2 * math.pi, n, endpoint=False); ca, sa = np.cos(a), np.sin(a); ca, sa = np.sign(ca) * abs(ca) ** sq, np.sign(sa) * abs(sa) ** sq; P = np.zeros((rows, n, 3)); ph = rnd.random() * 6
        for i, (z, rx, ry, x, y) in enumerate(K):
            k = 1.0
            if folds:
                d, m, z0, z1 = folds; g = float(ss(z0, z1, z)); w = np.sin(a * m + ph + 1.1 * np.sin(a * 2 + ph) + z * 1.3) + .5 * np.sin(a * (m * 1.7 // 1) + ph * 2 - z * 2.1); w = np.sign(w) * abs(w) ** .7; k = 1 + d * g * w
            P[i, :, 0] = x + rx * ca * k; P[i, :, 1] = y + ry * sa * k; P[i, :, 2] = z
            if hem and i in (0, rows - 1) or hem: P[i, :, 2] += hem * np.sin(a * 5 + ph) * float(1 - abs(i / (rows - 1) - (0 if rings[0][0] < rings[-1][0] else 1)) * 3 > 0) * (1 - min(1, 3 * abs(i / (rows - 1) - (0 if rings[0][0] < rings[-1][0] else 1))))
        s.grid(P, kind, colf(P) if colf else col, caps=caps)
    def ball(s, c, r, kind, col, R=None, n=48, deform=None, colf=None, cut=None):
        """cut = (from, to) in rows 0 top .. 1 bottom: lids, caps"""
        r = np.array([r] * 3 if np.isscalar(r) else r, float); m = max(8, int(n * .7)); u = np.linspace(*(cut or (0, 1)), m) * math.pi; a = np.linspace(0, 2 * math.pi, n, endpoint=False); D = np.stack([np.outer(np.sin(u), np.cos(a)), np.outer(np.sin(u), np.sin(a)), np.outer(np.cos(u), np.ones(n))], -1); P = D * r if deform is None else deform(D) * r; C = colf(D) if colf else col
        if R is not None: P = P @ np.asarray(R).T
        s.grid((P + np.array(c))[::-1], kind, C[::-1] if colf else C, caps=True)
    def tube(s, pts, rad, kind, col, n=12, rows=24, flat=1.0, tip=None, up=(0, -1, 0), ridge=0):
        """a line with thickness; rad one number, or one for each point"""
        pts = np.array(pts, float); rad = np.full(len(pts), rad, float) if np.isscalar(rad) else np.array(rad, float); K = curve(np.c_[pts, rad], rows); L, r = K[:, :3], np.maximum(K[:, 3], .0015); T = np.gradient(L, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; U = np.array(up, float); P = np.zeros((rows, n, 3)); a = np.linspace(0, 2 * math.pi, n, endpoint=False)
        for i in range(rows):
            A = np.cross(T[i], U)
            if np.linalg.norm(A) < .05: A = np.cross(T[i], [1, .1, 0])
            A /= np.linalg.norm(A); B = np.cross(A, T[i]); k = 1 + ridge * np.sin(a * (n // 4)); P[i] = L[i] + r[i] * (np.outer(np.cos(a) * k, A) + np.outer(np.sin(a) * flat * k, B)); U = B if abs(np.dot(T[i], U)) > .9 else U
        C = col
        if tip is not None: t = np.linspace(0, 1, rows)[:, None, None]; C = np.tile(lin(col) * (1 - t) + lin(tip) * t, (1, n, 1))
        s.grid(P, kind, C)
    def plate(s, P2, thick, kind, col, at=(0, 0, 0), R=None, bevel=.012, bulge=0, edge=0, sub=3):
        """a cut shape (x, z), as thick as asked, with broken edges; bulge: a shield, edge > 0: thin at the rim like a blade"""
        import bmesh
        bm = bmesh.new(); vs = [bm.verts.new((p[0], 0, p[1])) for p in P2]; f = bm.faces.new(vs); f.normal_update()
        if f.normal.y > 0: f.normal_flip()
        bmesh.ops.triangulate(bm, faces=[f]); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=sub, use_grid_fill=True); bm.verts.ensure_lookup_table(); rim = {v.index for v in bm.verts if v.is_boundary}; Vf = np.array([v.co[:] for v in bm.verts]); F = [tuple(v.index for v in g.verts) for g in bm.faces]; bn = [(e.verts[0].index, e.verts[1].index) for e in bm.edges if e.is_boundary]; bm.free()
        P = np.array(P2, float); d = np.full(len(Vf), 9.)
        for i in range(len(P)): a, b = P[i], P[(i + 1) % len(P)]; e = b - a; q = Vf[:, [0, 2]] - a; t = np.clip((q @ e) / (e @ e + 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(q - t[:, None] * e, axis=1))
        h = thick / 2 * (np.clip(d / edge, 0, 1) if edge else np.where(d < 1e-5, 1 - min(.7, bevel / thick), 1)); m = d.max() + 1e-9; bl = bulge * (1 - (1 - np.clip(d / m, 0, 1)) ** 2); n = len(Vf); A, B = Vf.copy(), Vf.copy(); A[:, 1] = -h - bl; B[:, 1] = h - bl * .8
        if not edge and bevel:   # the rim itself steps in a little
            c = P.mean(0); g = d < 1e-5; A[g, 0] += (c[0] - A[g, 0]) * bevel * 1.2; A[g, 2] += (c[1] - A[g, 2]) * bevel * 1.2
        F2 = [f for f in F] + [tuple(i + n for i in f[::-1]) for f in F] + ([] if edge else [(b, a, a + n, b + n) for a, b in bn]); V = np.vstack([A, B])
        if R is not None: V = V @ np.asarray(R).T
        s.add(V + np.array(at), F2, kind, col)
    # ---------- pieces of a person
    def head(s, c, r, skin, age=0, nose=1.0, smile=.5, jaw=.2, wide=1.0, iris='#3a5a3a', look=(0, 0), lid=.36, brow=None, eye=.17, open_=0, tilt=10, ex=.36, ez=.1):
        """a face pushed out of a ball: sockets, brow, nose with wings, cheeks, lips. r = half width"""
        sk = lin(skin); r3 = np.array([r * wide, r * .98, r * 1.12]); R = rot(-tilt); c = np.array(c, float); g = lambda D, x, z, sx, sz: np.exp(-((D[..., 0] - x) / sx) ** 2 - ((D[..., 2] - z) / sz) ** 2) * (D[..., 1] < .1)
        mz = -.46
        def deform(D):
            x, y, z = D[..., 0], D[..., 1], D[..., 2]; o = np.zeros_like(x)
            for q in (-1, 1): o -= .16 * g(D, q * ex, ez, .19, .13); o += .09 * g(D, q * .5, -.18, .2, .17); o += .10 * nose * g(D, q * .125, -.2, .07, .07); o -= .05 * g(D, q * (.33), -.33, .05, .16); o -= .03 * age * g(D, q * .62, .02, .1, .035); o += .05 * age * g(D, q * ex, -.09, .15, .05)
            o += .07 * g(D, 0, .31, .5, .085) + .13 * nose * g(D, 0, .04, .075, .22) + .34 * nose * g(D, 0, -.17, .1, .115) + .1 * g(D, 0, -.8, .26, .15)
            w = .3; cz = mz + smile * .22 * (x / w) ** 2; m = np.exp(-((z - cz) / .028) ** 2) * ss(w * 1.15, w * .8, abs(x)) * (y < 0); o -= .1 * m
            o += .055 * (np.exp(-((z - cz - .06) / .045) ** 2) + 1.2 * np.exp(-((z - cz + .07) / .05) ** 2)) * ss(w * 1.1, w * .5, abs(x)) * (y < 0)
            for q in (-1, 1): o += .03 * g(D, q * w * 1.12, mz + smile * .24, .06, .07)
            if age: o -= .014 * age * (np.sin(z * 46 + 3 * np.cos(x * 5)) * g(D, 0, .55, .45, .16))
            P = D * (1 + o)[..., None]; P[..., 0] *= 1 - jaw * ss(.0, -1, z); return P
        def colf(D):
            x, z = D[..., 0], D[..., 2]; C = np.tile(sk, D.shape[:2] + (1,)); red = lin('#b0402c') if sk[0] > .2 else sk * np.array([1.2, .5, .4]); a = sum(.42 * g(D, q * .5, -.2, .2, .15) for q in (-1, 1)) + .4 * g(D, 0, -.18, .14, .1); cz = mz + smile * .22 * (x / .3) ** 2; a = a + .6 * np.exp(-((z - cz) / .08) ** 2) * ss(.33, .2, abs(x)) * (D[..., 1] < 0); C = C + (red - C) * np.clip(a, 0, 1)[..., None]
            d = sum(.45 * g(D, q * ex, ez, .19, .13) for q in (-1, 1)); return C * (1 - np.clip(d, 0, .6))[..., None]
        s.ball(c, r3, 'skin', skin, R, 230, deform, colf)
        pt = lambda x, z, out=1.0: c + R @ (np.array([x, -math.sqrt(max(.02, 1 - x * x - z * z)), z]) * r3 * out)
        for q in (-1, 1):
            e = pt(q * ex, ez, .87); er = eye * r; to = np.array([look[0] * .3 - q * .04, -1, look[1] * .3 + .1]); to /= np.linalg.norm(to); ic = lin(iris)
            def ec(D, to=to): k = D @ to; C = np.full(D.shape, .3) * np.array([1, .84, .7]); C[k > .72] = ic * .3; C[k > .77] = ic * .9; C[k > .92] = .003; return C
            s.ball(e, er, 'eye', '#fff', None, 90, None, ec); T = rot(-tilt - 6, 0, q * 9)
            s.ball(e, er * 1.17, 'skin', sk * .82, T @ rot(-56 + 80 * lid), 40, cut=(0, .5)); s.ball(e, er * 1.13, 'skin', sk * .8, T @ rot(180 + 62), 40, cut=(0, .42))
            if brow:
                for i in range(26): x = q * (ex - .2 + .44 * i / 25); z = ez + .2 + .07 * math.sin(i / 25 * 3) - (q * 0 + .05) * (i / 25) + brow[1] * (.5 - i / 25); s.tube([pt(x, z, 1.05), pt(x + q * .05, z + .03, 1.13), pt(x + q * .14, z + .0, 1.1)], [.03 * r, .034 * r, .004], 'hair', lin(brow[0]) * (.7 + .5 * rnd.random()), 6, 6)
        s.eyeat = [pt(q * ex, ez, 1.0) for q in (-1, 1)]; s.pt = pt; s.hr = r
        if smile > .3 and open_:   # a row of teeth in the smile
            for i in range(7):
                if i == 2 and open_ > 1: continue
                x = (i - 3) * .082; s.ball(pt(x, mz + .012 + smile * .22 * (x / .3) ** 2, 1.0), (.047 * r, .035 * r, .07 * r), 'bone', '#e8dcc0', R, 12)
        return pt
    def ears(s, pt, r, skin, big=1.0, point=0):
        for q in (-1, 1): e = pt(q * .985, .0, 1.0); s.ball(e, (.07 * r * big, .16 * r * big, .24 * r * big), 'skin', lin(skin) * .92, rot(0, q * (18 + point * 40), -q * 24), 24, lambda D: D * (1 - .35 * np.exp(-((D[..., 0:1] * 1) ** 2 + D[..., 2:3] ** 2) / .18) * (D[..., 1:2] < 0)))
    def lock(s, a, d, l, r, col, curl=.12, sag=.5, rows=12, n=7, kind='hair'):
        """a lock of hair: from a, first along d, then down"""
        a = np.array(a, float); d = np.array(d, float); d /= np.linalg.norm(d); w = np.array([rnd.uniform(-1, 1), rnd.uniform(-1, .3), 0]) * curl * l; P = [a, a + d * l * .3, a + d * l * .55 + [0, 0, -sag * l * .18] + w, a + d * l * .75 + [0, 0, -sag * l * .5] - w * .6, a + d * l * .85 + [0, 0, -sag * l * .85] + w * .8]; s.tube(P, [r * .8, r * 1.1, r, r * .7, .002], kind, lin(col) * rnd.uniform(.62, 1.15), n, rows, flat=.7, ridge=.12)
    def beard(s, pt, r, col, n=70, l=.5, w=.95, top=-.38, down=1.0, moustache=True, size=.05):
        for i in range(n): x = rnd.uniform(-w, w); z = top - .5 * rnd.random() * (1 - .35 * abs(x)) + .5 * max(0, abs(x) - .55); p = pt(x * .92, max(-.94, z), .98); s.lock(p, (x * .55, -.75, -.55), l * r * (1 - .45 * abs(x)) * rnd.uniform(.8, 1.15) * 2, size * r * 1.6, col, .09, down)
        if moustache:
            for q in (-1, 1):
                for i in range(11): t = i / 10; a = pt(q * (.05 + .1 * t), -.33 + .03 * t, 1.12); b = pt(q * (.35 + .1 * t), -.42 - .03 * t, 1.2); e = pt(q * (.72 + .1 * rnd.random()), -.36 + .2 * t, 1.25); s.tube([a, b, e], [.05 * r, .075 * r, .006], 'hair', lin(col) * rnd.uniform(.75, 1.15), 7, 12, flat=.8)
    def fist(s, c, axis, r, skin, kind='skin', q=1):
        """a hand closed round a shaft"""
        c = np.array(c, float); t = np.array(axis, float); t /= np.linalg.norm(t); o = np.array([0, -1, 0.]); o -= t * (o @ t); o /= np.linalg.norm(o); a = np.cross(t, o); s.ball(c - o * r * -.35 * -1, (r * .8, r * .8, r * .95), kind, skin, np.c_[a, -o, t], 30)
        for i in range(4):
            z = (i - 1.5) * r * .46; P = [c + t * z + (a * math.cos(w) + o * math.sin(w)) * r * .92 for w in np.linspace(-.5 if q > 0 else 3.64, 2.9 if q > 0 else .24, 6)]; s.tube(P, [r * .27, r * .3, r * .27, r * .28, r * .26, r * .2], kind, lin(skin) * (.95 + .08 * (i % 2)), 10, 16)
        P = [c + t * r * .5 - a * q * r * .7, c + t * r * .95 + o * r * .6 - a * q * r * .45, c + t * r * .8 + o * r * 1.02 + a * q * r * .1]; s.tube(P, [r * .3, r * .32, r * .22], kind, skin, 10, 12)
    def sleeve(s, a, b, c, r0, r1, kind, col, wr=.09):
        """an arm in cloth: shoulder, elbow, hand; the cloth gathers at the elbow"""
        L = curve([a, b, c], 60); t = np.linspace(0, 1, 60); r = r0 + (r1 - r0) * t; r = r * (1 + wr * np.sin(t * 46 + 2 * np.sin(t * 9)) * (.35 + np.exp(-((t - .52) / .2) ** 2) + .8 * (t > .8))); s.tube(L, r, kind, col, 40, 90)
    def boot(s, x, y, h, w, col, turn=0, sole='#1c120c'):
        F = Fig.__new__(Fig); s2 = s; R = rot(0, 0, turn); old = s.at; s.at = (R, np.array([x, y, 0.])); s.loft([(.055, w * .93, w * .95), (h * .4, w * .82, w * .8), (h * .75, w * .86, w * .85), (h, w * .98, w * .95)], 'leather', col, 60, 50, (.05, 7, h, .0)); s.ball((0, -w * .75, .075), (w * .98, w * 1.35, .11), 'leather', col, None, 48, lambda D: D * np.where(D[..., 2:3] < 0, [1, 1, .3], [1, 1, 1.]))
        s.ball((0, -w * .7, .022), (w * 1.06, w * 1.45, .04), 'leather', sole, None, 40); s.tube([(w * .99 * math.cos(a), w * .97 * math.sin(a), h * .97) for a in np.linspace(0, 6.283, 14)], .024, 'leather', lin(col) * .7, 8, 40)
        for z in (h * .35, h * .62): s.tube([(w * .9 * math.cos(a), w * .9 * math.sin(a), z) for a in np.linspace(0, 6.283, 14)], .014, 'leather', lin(col) * .45, 8, 40, flat=1.6); s.plate([(-.03, -.028), (.03, -.028), (.03, .028), (-.03, .028)], .02, 'brass', '#b98a3a', (0, -w * .93, z))
        s.at = old
    def belt(s, z, rx, ry, h, col, x=0, y=0, buckle=.075, bcol='#c4933c'):
        n = 80; a = np.linspace(0, 2 * math.pi, n, endpoint=False); prof = [(-h, .0), (-h * .9, .022), (0, .028), (h * .9, .022), (h, 0)]; s.grid(np.stack([np.stack([x + (rx + o) * np.cos(a), y + (ry + o) * np.sin(a), np.full(n, z + k) + .012 * np.sin(a * 3)], -1) for k, o in prof]), 'leather', col, caps=False)
        if buckle: b = buckle; yy = y - ry - .034; [s.tube(q, .017, 'brass', bcol, 10, 6) for q in ([(x - b, yy, z - b), (x + b, yy, z - b)], [(x + b, yy, z - b), (x + b, yy, z + b)], [(x + b, yy, z + b), (x - b, yy, z + b)], [(x - b, yy, z + b), (x - b, yy, z - b)], [(x, yy - .01, z), (x + b, yy - .01, z)])]
    def studs(s, L, r=.02, kind='brass', col='#c4933c'):
        for p in L: s.ball(p, (r, r * .7, r), kind, col, None, 14)

# ---------- materials: colour comes with the points, wear from the shape itself
def material(kind):
    m = bpy.data.materials.new(kind); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; new = lambda t, **k: [n := N.new('ShaderNode' + t), [setattr(n, a, v) for a, v in k.items()]][0]; ln = L.new
    at = new('Attribute', attribute_name='Col'); co = new('TexCoord').outputs['Object']
    def noise(sc, det=6, st=None, src=co):
        n = new('TexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det
        if st: q = new('Mapping'); q.inputs['Scale'].default_value = st; ln(src, q.inputs[0]); ln(q.outputs[0], n.inputs['Vector'])
        else: ln(src, n.inputs['Vector'])
        return n.outputs[0]
    def math_(op, a, b, c=None):
        n = new('Math', operation=op)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: ln(v, n.inputs[i])
        return n.outputs[0]
    def ramp(v, a, b, lo=0., hi=1.): n = new('MapRange', interpolation_type='SMOOTHSTEP'); ln(v, n.inputs[0]); [setattr(n.inputs[i + 1], 'default_value', q) for i, q in enumerate((a, b, lo, hi))]; return n.outputs[0]
    def mul(c, f): n = new('VectorMath', operation='SCALE'); ln(c, n.inputs[0]); ln(f, n.inputs[3]); return n.outputs[0]
    def mix(a, b, f): n = new('Mix', data_type='RGBA'); ln(f, n.inputs[0]); [ln(v, n.inputs[i]) if not isinstance(v, tuple) else setattr(n.inputs[i], 'default_value', (*v, 1)) for i, v in ((6, a), (7, b))]; return n.outputs[2]
    big, fine = noise(3.2, 5), noise(38, 6); ao = new('AmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .16; AO = ao.outputs['AO']; pt = new('NewGeometry').outputs['Pointiness']; edge = ramp(pt, .515, .58); hole = ramp(pt, .485, .42)
    spec = dict(cloth=(.93, 0, .5), skin=(.5, 0, .35), leather=(.55, 0, .7), steel=(.34, 1, .4), brass=(.3, 1, .4), hair=(.55, 0, .5), bone=(.5, 0, .5), wood=(.7, 0, .8), eye=(.06, 0, 0), scale=(.42, 0, .6), glow=(.6, 0, 0), gem=(.27, 0, .55), fur=(.85, 0, .6), stone=(.9, 0, .9))[kind]
    c = at.outputs['Color']; ro = spec[0]; h = None
    if kind not in ('eye', 'glow'):
        c = mul(c, ramp(big, .3, .7, .68, 1.18)); c = mul(c, ramp(fine, .3, .7, .8, 1.14)); dirt = math_('MULTIPLY', ramp(AO, .15, .8, 1, 0), .82); c = mix(c, (.022, .013, .009), dirt)
        zc = new('SeparateXYZ'); ln(co, zc.inputs[0]); c = mix(c, (.045, .032, .022), math_('MULTIPLY', ramp(zc.outputs[2], .42, .0), ramp(big, .35, .6, .25, .75)))   # mud from below
    rough = None
    def scan(name, sc):   # a scanned surface laid on from all six sides: height, roughness
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex', name + '.webp'); im = bpy.data.images.get(name + '.webp') or bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'; q = new('Mapping'); q.inputs['Scale'].default_value = (sc,) * 3; ln(co, q.inputs[0]); n = new('TexImage', image=im, projection='BOX', projection_blend=.25); ln(q.outputs[0], n.inputs[0]); s = new('SeparateColor'); ln(n.outputs[0], s.inputs[0]); return s.outputs[0], s.outputs[1]
    if kind == 'cloth':   # coarse linen: threads, faded ridges, stains, a hem that has seen the floor
        a, b = scan('rough_linen', 1.5); h = math_('ADD', math_('MULTIPLY', a, 1.5), math_('MULTIPLY', noise(9, 7), 1.1)); c = mix(c, (.13, .11, .09), ramp(noise(2.6, 7), .52, .72, 0, .6)); c = mul(c, ramp(a, .25, .75, .55, 1.3)); c = mix(c, (.34, .3, .25), math_('MULTIPLY', edge, ramp(fine, .35, .6, .1, .6)))
    elif kind in ('leather', 'scale'):
        v = new('TexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = 64 if kind == 'leather' else 27; v.inputs['Randomness'].default_value = .9 if kind == 'leather' else .5; ln(co, v.inputs['Vector']); cell = ramp(v.outputs[0], 0, .1 if kind == 'leather' else .16); h = math_('ADD', math_('MULTIPLY', cell, .16 if kind == 'leather' else 1.0), noise(7, 6)); c = mul(c, math_('ADD', math_('MULTIPLY', cell, .25 if kind == 'leather' else .42), .75 if kind == 'leather' else .62)); c = mix(c, mul(at.outputs['Color'], math_('ADD', edge, 1.6)), math_('MULTIPLY', edge, ramp(fine, .35, .6, .1, .75)))
        a, b = scan('brown_leather', 1.3 if kind == 'leather' else 1.0); h = math_('ADD', h, math_('MULTIPLY', a, 1.6)); c = mul(c, ramp(a, .3, .7, .6, 1.25)); rough = ramp(b, .2, .8, .38, .82)
    elif kind == 'steel':
        scr = noise(9, 9, (1, 1, 9)); dent = noise(5.5, 2); h = math_('ADD', math_('MULTIPLY', dent, 2.6), math_('MULTIPLY', scr, .1)); rust = ramp(math_('ADD', math_('MULTIPLY', noise(7, 8), .8), math_('MULTIPLY', hole, .3)), .57, .7); c = mix(c, (.11, .036, .012), math_('MULTIPLY', rust, .8)); c = mix(c, (.75, .73, .7), math_('MULTIPLY', edge, .7)); rough = math_('ADD', math_('MULTIPLY', rust, .5), ramp(scr, .3, .7, .3, .4))
    elif kind == 'brass': h = math_('ADD', noise(16, 7), math_('MULTIPLY', noise(5, 2), 1.4)); c = mix(c, (.03, .05, .035), math_('MULTIPLY', ramp(math_('ADD', noise(8, 7), math_('MULTIPLY', hole, .3)), .5, .72), .75)); c = mix(c, (.95, .72, .34), math_('MULTIPLY', edge, .6)); rough = ramp(fine, .3, .7, .22, .5)
    elif kind == 'hair': h = noise(22, 5, (4, 4, .5)); c = mul(c, ramp(noise(30, 4, (5, 5, .5)), .3, .7, .55, 1.3))
    elif kind == 'fur': h = math_('MULTIPLY', noise(26, 5, (3, 3, .55)), 3); c = mul(c, ramp(noise(26, 5, (3, 3, .55)), .32, .68, .42, 1.45))
    elif kind == 'wood': g = noise(7, 8, (6, 6, .55)); h = math_('MULTIPLY', g, 2.2); c = mul(c, ramp(g, .32, .66, .4, 1.35)); c = mix(c, (.36, .22, .12), math_('MULTIPLY', edge, .5))
    elif kind == 'skin':   # hide: wrinkles and pores of the leather scan, blotches, dull with a greasy patch here and there
        a, b = scan('brown_leather', .9); h = math_('ADD', math_('MULTIPLY', a, 2.4), math_('MULTIPLY', noise(14, 6), .7)); c = mul(c, ramp(a, .28, .72, .5, 1.28)); c = mix(c, (.16, .055, .035), ramp(noise(4.2, 6), .55, .75, 0, .45)); rough = ramp(b, .2, .8, .48, .86)
    elif kind == 'gem': h = math_('ADD', math_('MULTIPLY', noise(8, 5), 1.6), math_('MULTIPLY', noise(30, 3), .3)); rough = ramp(noise(6, 5), .3, .7, .16, .5)
    elif kind in ('bone', 'stone'): h = math_('MULTIPLY', noise(11, 9), 1.6 if kind == 'bone' else 4); c = mix(c, (.12, .07, .035), math_('MULTIPLY', ramp(noise(6, 8), .5, .68), .55))
    if h is not None: b = new('Bump'); b.inputs['Strength'].default_value = spec[2]; b.inputs['Distance'].default_value = .022; ln(h, b.inputs['Height']); ln(b.outputs[0], p.inputs['Normal'])
    ln(c, p.inputs['Base Color']); p.inputs['Metallic'].default_value = spec[1]
    if rough is not None: ln(rough, p.inputs['Roughness'])
    else: p.inputs['Roughness'].default_value = ro
    if kind == 'skin': p.inputs['Subsurface Weight'].default_value = .08; p.inputs['Subsurface Radius'].default_value = (.05, .018, .01)
    if kind in ('cloth', 'fur'): p.inputs['Sheen Weight'].default_value = .25
    if kind == 'glow': ln(c, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1.7
    orm = new('CombineColor'); ln(AO, orm.inputs[0]); orm.inputs[2].default_value = 1. if kind == 'glow' else .5 * spec[1]; (ln(rough, orm.inputs[1]) if rough is not None else setattr(orm.inputs[1], 'default_value', ro)); em = new('Emission'); m['nodes'] = 1; m.node_tree['c'] = c.node.name; m.node_tree['cs'] = c.name; m.node_tree['o'] = orm.name; m.node_tree['e'] = em.name; return m
def bake_mode(mats, mode):
    for m in mats:
        t = m.node_tree; N = t.nodes; out = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); e = N[t['e']]
        if mode == 'full': t.links.new(N['Principled BSDF'].outputs[0], out.inputs[0]); continue
        c = N[t['c']]; src = next(o for o in c.outputs if o.name == t['cs'] and o.enabled) if mode == 'col' else N[t['o']].outputs[0]; t.links.new(src, e.inputs[0]); t.links.new(e.outputs[0], out.inputs[0])
def crumple(F, head=1, neck=(0, 0, 0)):
    """cloth, hide and leather get real folds and dents: every point goes along its normal by a ridged noise. Before to_mesh; the poses start from F.V too. head < 1: a smaller head on the same neck, less of a doll"""
    if head != 1: F.V = [(P - neck) * head + neck if B[0] == PARTS.index('head') else P for P, B in zip(F.V, F.B)]
    from mathutils import noise as mn, Vector
    V = np.vstack(F.V); T = np.array([(f[0], f[i], f[i + 1]) for f in F.F for i in range(1, len(f) - 1)]); fk = np.repeat(np.array(F.M), [len(f) - 2 for f in F.F]); k = np.zeros(len(V), int); [k.__setitem__(T[:, i], fk) for i in range(3)]; n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V); [np.add.at(N, T[:, i], n) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    st = 0
    for i, P in enumerate(F.V):
        kd = KINDS[k[st]]; size = np.ptp(P, axis=0); q = dict(cloth=(.034, (4.2, 4.2, 1.7)), skin=(.016, (6, 6, 6)), leather=(.011, (7, 7, 7)), fur=(.02, (6, 6, 4)), scale=(.009, (7, 7, 7)), bone=(.006, (9, 9, 9))).get(kd)
        if q and np.sort(size)[1] > .09:
            amp = q[0] * min(1, np.sort(size)[1] / .45); d = np.array([(1 - 2.4 * abs(mn.noise(Vector((p[0] * q[1][0] + i, p[1] * q[1][1], p[2] * q[1][2] + mn.noise(Vector(p * 3)) * .8))))) * .7 + .5 * mn.noise(Vector(p * 13)) for p in P]); sg = 1 if np.einsum('ij,ij->', N[st:st + len(P)], P - P.mean(0)) > 0 else -1; F.V[i] = P + N[st:st + len(P)] * (sg * amp * d)[:, None]
        st += len(P)
def outward(V, F, G):
    """every piece (one call of add) looks outwards: a game does not draw the back of a triangle, and the baking follows the normals. Turned round where its volume is negative"""
    K = np.array([f[:3] for f in F]); L = np.array([f[-1] for f in F]); n = np.asarray(G); m = np.bincount(n[K[:, 0]], minlength=n.max() + 1); c = np.stack([np.bincount(n, V[:, i]) / np.bincount(n) for i in range(3)], 1)[n]; W = V - c; tri = lambda a, b, d: np.einsum('ij,ij->i', W[a], np.cross(W[b], W[d])); vol = np.bincount(n[K[:, 0]], tri(K[:, 0], K[:, 1], K[:, 2]) + tri(K[:, 0], K[:, 2], L), len(m)); bad = vol[n[K[:, 0]]] < 0; print('pieces', len(m), 'turned round', int((vol < 0).sum())); return [f[::-1] if b else f for f, b in zip(F, bad)]
def to_mesh(F, name, mats):
    V = np.vstack(F.V); F.F = outward(V, F.F, np.concatenate([np.full(len(v), i) for i, v in enumerate(F.V)])); me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', F.M); me.polygons.foreach_set('use_smooth', [True] * len(F.F))
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); C = np.vstack(F.C); a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype('f4').ravel()); b = me.attributes.new('bone', 'INT', 'POINT'); b.data.foreach_set('value', np.concatenate(F.B).astype('i4')); me.validate(); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
