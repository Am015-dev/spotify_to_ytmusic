"""Kit for the hulls of Nebula Aces, run by Blender (bpy) without a window. +x forward, +y up, +z right, 1 unit = about 3.3 m.
Every part is a real mesh with true bevels; paint is the material slot, a pair is modelled once (right side) and mirrored by the game."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
PAINT = ['steel', 'side', 'gun', 'trim', 'bronze', 'hole', 'glass', 'hot', 'pale', 'slit']; BEV = len(PAINT); PI = math.pi
def wipe(): bpy.ops.wm.read_factory_settings(use_empty=True); [bpy.data.materials.new(n) for n in PAINT + ['bevel']]
def lerp(a, b, t): return a + (b - a) * t
def cat(P, t):   # smooth curve through the rows of P
    i = min(int(t), len(P) - 2); f = t - i; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
    return [b_ + .5 * f * (c_ - a_ + f * (2 * a_ - 5 * b_ + 4 * c_ - d_ + f * (3 * (b_ - c_) + d_ - a_))) for a_, b_, c_, d_ in zip(a, b, c, d)]
class Ship:
    def __init__(s, Q, seed): s.Q = Q; s.R = random.Random(seed); s.obs = []; s.eng = []; s.fx = []; s.part = 0; s.mir = 0; s.xf = None
    # ---- one mesh: points, faces, paint of each face, place on the sheet for each corner; set 0 = armour sheet, 1 = machinery sheet; b = width of the bevel
    def mesh(s, P, F, paint, uv=None, set_=0, b=.012, smooth=40):
        m = bpy.data.meshes.new('m'); m.from_pydata([s.xf(V(p)) for p in P] if s.xf else P, [], F)
        for mt in bpy.data.materials: m.materials.append(mt)
        pi = [PAINT.index(paint)] * len(F) if isinstance(paint, str) else [PAINT.index(q) for q in paint]; m.polygons.foreach_set('material_index', pi); L = m.uv_layers.new(name='uv'); off = (s.R.random() * 3, s.R.random() * 3)
        if uv is None:
            for f in m.polygons:
                n = [abs(q) for q in f.normal]; k = n.index(max(n)); ax = ((2, 1), (0, 2), (0, 1))[k]
                for l in f.loop_indices: p = m.vertices[m.loops[l].vertex_index].co; L.data[l].uv = (p[ax[0]] + off[0], p[ax[1]] + off[1])
        else:
            for f, q in zip(m.polygons, uv):
                for l, c in zip(f.loop_indices, q): L.data[l].uv = (c[0] + off[0], c[1] + off[1])
        h = bmesh.new(); h.from_mesh(m); bmesh.ops.recalc_face_normals(h, faces=h.faces); h.to_mesh(m); h.free()   # every skin looks outward, mirrored ones too
        m.polygons.foreach_set('use_smooth', [True] * len(F)); m.set_sharp_from_angle(angle=math.radians(smooth)); o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o)
        if s.Q and b: q = o.modifiers.new('b', 'BEVEL'); q.width = b; q.segments = 2 if s.Q > 1 and b > .0095 else 1; q.limit_method = 'ANGLE'; q.angle_limit = math.radians(smooth); q.material = BEV; q.use_clamp_overlap = True
        q = o.modifiers.new('w', 'WEIGHTED_NORMAL'); q.keep_sharp = not (s.Q and b); q.weight = 80
        s.obs.append((o, s.part, set_, s.mir)); return o
    def cut(s, o, c, small=None):   # hollow o with the mesh of c (last part made); its walls keep their own paint
        s.obs = [q for q in s.obs if q[0] != c]; c.modifiers.clear(); c.hide_render = True
        if not s.Q: return
        q = o.modifiers.new('c', 'BOOLEAN'); q.object = c; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; o.modifiers.move(len(o.modifiers) - 1, 0)
    # ---- smooth body. rows [x, half width, bottom, top, squareness (2 round, 4 box), sideways]; every row stays a ring, so paint can change there
    def body(s, S, paint='steel', n=28, steps=4, set_=0, b=.012, wl=.45, z=0, y=0, caps=None, turn=None):
        S = [list(r) + [0] * (6 - len(r)) for r in S]; n = {2: n, 1: max(10, n // 2), 0: max(6, n // 4) // 2 * 2}[s.Q]; k = {2: max(1, steps - 1), 1: max(1, steps // 2), 0: 1}[s.Q]; rows = [cat(S, i / k) for i in range((len(S) - 1) * k + 1)]
        def at(r, t):
            x, w, y0, y1, p, dz = r; c, q = math.cos(t * 2 * PI), math.sin(t * 2 * PI); ym = lerp(y0, y1, wl); e = 2 / max(1.2, p); f = lambda a: math.copysign(abs(a) ** e, a)
            return V((x, y + ym + (y1 - ym if q > 0 else ym - y0) * f(q), z + dz + max(.002, w) * f(c)))
        def spread(r):   # evenly far apart along the skin, not in angle: table from share of the way round to angle
            D = [at(r, j / 240) for j in range(241)]; L = np.cumsum([0] + [(D[j + 1] - D[j]).length for j in range(240)]); T = np.interp(np.arange(97) / 96 * L[-1], L, np.arange(241) / 240); return [at(r, float(np.interp((j + .5) / n, np.arange(97) / 96, T))) for j in range(n)], L[-1], T
        Z = [spread(r) for r in rows]; G = [q[0] for q in Z]; big = max(q[1] for q in Z); P = [p for g in G for p in g]; F = []; C = []; U = []
        for i in range(len(G) - 1):
            for j in range(n):
                j2 = (j + 1) % n; F.append((i * n + j, i * n + j2, (i + 1) * n + j2, (i + 1) * n + j)); g0, g1 = (lerp(Z[i + q][1], big, .55) for q in (0, 1)); C.append(paint if isinstance(paint, str) else paint((rows[i][0] + rows[i + 1][0]) / 2, (j + 1) / n)); U.append(((rows[i][0], (j / n - .25) * g0), (rows[i][0], ((j + 1) / n - .25) * g0), (rows[i + 1][0], ((j + 1) / n - .25) * g1), (rows[i + 1][0], (j / n - .25) * g1)))
        for i, r in ((0, range(n)), (len(G) - 1, range(n - 1, -1, -1))): F.append([i * n + j for j in r]); C.append(caps or (paint if isinstance(paint, str) else paint(rows[i][0], .25))); U.append([(P[i * n + j][2], P[i * n + j][1]) for j in r])
        if turn: P = [turn(p) for p in P]
        o = s.mesh(P, F, C, U, set_, b); o['x'] = 0
        class B: pass
        B.o = o; X = [r[0] for r in rows]
        def on(x, t):
            i = min(len(X) - 2, max(0, int(np.searchsorted(X, x)) - 1)); f = (x - X[i]) / (X[i + 1] - X[i]); u = (t % 1) * 96; k = min(95, int(u)); g = [lerp(Z[q][2][k], Z[q][2][k + 1], u - k) for q in (i, i + 1)]; return at([lerp(a, c, f) for a, c in zip(rows[i], rows[i + 1])], lerp(*g, f))
        def nor(x, t): h = .012; x = min(X[-1] - h, max(X[0] + h, x)); q = (on(x + h, t) - on(x - h, t)).cross(on(x, t + .004) - on(x, t - .004)).normalized(); return q if q.dot(on(x, t) - on(x, t + .5)) > 0 else -q
        B.at = on; B.n = nor; B.turn = turn; return B
    # ---- armour plate lying on a body: x0..x1, t0..t1 (turns: 0 right, .25 top, .5 left), smooth, thick, with real rims
    def plate(s, B, x0, x1, t0, t1, paint, lift=.02, b=.012, thick=None, slant=0, clip=0, set_=0):
        if not s.Q and lift < .03: return
        th = thick or lift + .02; W = sum((B.at((x0 + x1) / 2, lerp(t0, t1, (i + 1) / 8)) - B.at((x0 + x1) / 2, lerp(t0, t1, i / 8))).length for i in range(8)); f = 2 if s.Q > 1 else 1; nx = max(1, round((x1 - x0) / .22 * f)) if s.Q else 1; nt = max(1, round(W / .19 * f)) if s.Q else 2; P = []; U = []
        for up in (lift, lift - th):
            for i in range(nx + 1):
                for j in range(nt + 1):
                    u, v = i / nx, j / nt; cl = clip * max(0, abs(v - .5) * 2 - .6) / .4; x = lerp(x0 + cl, x1 - cl, u) + slant * (v - .5); t = lerp(t0, t1, v); P.append(B.at(x, t) + B.n(x, t) * up); U.append((x, v * W))
        k = (nx + 1) * (nt + 1); g = lambda i, j, l=0: l * k + i * (nt + 1) + j; F = [(g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)) for i in range(nx) for j in range(nt)]
        F += [(g(i, 0, 1), g(i + 1, 0, 1), g(i + 1, 0), g(i, 0)) for i in range(nx)] + [(g(i, nt), g(i + 1, nt), g(i + 1, nt, 1), g(i, nt, 1)) for i in range(nx)] + [(g(0, j), g(0, j + 1), g(0, j + 1, 1), g(0, j, 1)) for j in range(nt)] + [(g(nx, j, 1), g(nx, j + 1, 1), g(nx, j + 1), g(nx, j)) for j in range(nt)]
        if B.turn: P = [B.turn(p) for p in P]
        a, c, d = (V(P[i]) for i in F[0][:3]); 
        if (c - a).cross(d - a).dot(B.n((x0 + x1) / 2, (t0 + t1) / 2)) < 0 and not B.turn: F = [tuple(reversed(q)) for q in F]
        s.mesh(P, F, paint, [[U[i % k] if i < k else (U[i % k][0] + .02, U[i % k][1]) for i in q] for q in F], set_, b * .55, 50)   # thin rims: a thick one makes a toy
    # ---- plain solids
    def frame(s, B, x, t, up=0): p = B.at(x, t); n = B.n(x, t); u = (B.at(x + .01, t) - B.at(x - .01, t)).normalized(); w = n.cross(u); return lambda q: p + u * q[0] + n * (q[1] + up) + w * q[2]
    def box(s, c, h, paint='gun', b=.01, set_=1, taper=(1, 1), xf=None, shift=0):
        P = [(c[0] + i * h[0] * (taper[0] if j > 0 else 1) + (shift if j > 0 else 0), c[1] + j * h[1], c[2] + k * h[2] * (taper[1] if j > 0 else 1)) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
        if xf: P = [xf(p) for p in P]
        F = [(0, 1, 3, 2), (4, 6, 7, 5), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)] + ([] if xf else [(0, 4, 5, 1)])   # what stands on a hull has no underside
        return s.mesh(P, F, paint, None, set_, b)
    def turned(s, c, prof, n=24, set_=1, b=.006, axis=0, squash=1):   # rows [x, r, paint]
        n = {2: n, 1: max(8, n // 2), 0: max(6, n // 4)}[s.Q]; P = []; F = []; C = []; U = []
        for q in prof:
            for j in range(n): a = 2 * PI * j / n; e = (q[0], q[1] * math.cos(a) * squash, q[1] * math.sin(a)); P.append((c[0] + e[0], c[1] + e[1], c[2] + e[2]) if axis == 0 else (c[0] + e[2], c[1] + e[0], c[2] + e[1]))
        for i in range(len(prof) - 1):
            for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)); C.append(prof[i][2]); r = max(prof[i][1], prof[i + 1][1]) * 2 * PI; l = prof[i][0]; l2 = prof[i + 1][0] + abs(prof[i + 1][1] - prof[i][1]); U.append([(l, j / n * r), (l, (j + 1) / n * r), (l2, (j + 1) / n * r), (l2, j / n * r)])
        for i, r in ((0, range(n)), (len(prof) - 1, range(n - 1, -1, -1))): F.append([i * n + j for j in r]); C.append(prof[min(i, len(prof) - 1)][2]); U.append([(P[i * n + j][2], P[i * n + j][1]) for j in r])
        return s.mesh(P, F, C, U, set_, b, 28)
    def pipe(s, pts, r, paint='gun', n=6, set_=1):
        if not s.Q: return
        pts = [V(p) for p in pts]; k = 2 if s.Q > 1 and 2 < len(pts) < 6 else 1; Z = [V(cat(pts, i / k)) for i in range((len(pts) - 1) * k + 1)]; n = n if s.Q > 1 else 4; P = []; U = []; d = 0
        for i, p in enumerate(Z):
            a = (Z[min(i + 1, len(Z) - 1)] - Z[max(i - 1, 0)]).normalized(); u = a.cross(V((0, 1, .13))).normalized(); w = a.cross(u); P += [p + (u * math.cos(2 * PI * j / n) + w * math.sin(2 * PI * j / n)) * r for j in range(n)]
        F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(Z) - 1) for j in range(n)] + [list(range(n)), list(range((len(Z) - 1) * n + n - 1, (len(Z) - 1) * n - 1, -1))]; return s.mesh(P, F, paint, None, set_, 0, 60)
    # ---- sets of parts
    def slats(s, B, x, t, l, w, n=6, up=0, along=False, deep=.02):   # grille: raised frame, dark ground, slanting slats
        f = s.frame(B, x, t, up); s.box((0, 0, 0), (l / 2, .004, w / 2), 'hole', 0, 1, xf=f)
        if not s.Q: return
        for q in (-1, 1): s.box((q * l / 2, .006, 0), (.011, .016, w / 2 + .011), 'trim', .004 if s.Q > 1 else 0, 1, xf=f); s.box((0, .006, q * w / 2), (l / 2 + .011, .016, .011), 'trim', .004 if s.Q > 1 else 0, 1, xf=f)
        n = n if s.Q > 1 else max(2, n // 2)
        for i in range(n):
            a = (i + .5) / n - .5
            if along: s.box((0, .006, a * w), (l / 2, .012, w / n * .22), 'gun', 0, 1, xf=f)
            else: s.box((a * l, .006, 0), (l / n * .2, .013, w / 2), 'gun', 0, 1, xf=f, shift=-l / n * .25)
    def works(s, B, x, t, l, w, n=7, tall=.05, up=0):   # a bay of machinery: blocks in three sizes and pipes over them
        if not s.Q: return
        f = s.frame(B, x, t, up)
        def rec(a, b, c, d, k):
            if k == 0 or (b - a) * (d - c) < .003: h = tall * s.R.uniform(.3, 1); s.box(((a + b) / 2, h / 2 - .01, (c + d) / 2), ((b - a) / 2 - .004, h / 2 + .01, (d - c) / 2 - .004), s.R.choice(['gun', 'gun', 'gun', 'trim', 'bronze']), .005 if s.Q > 1 else 0, 1, (.86, .86), f); return
            q = s.R.uniform(.35, .65)
            if b - a > d - c: m = lerp(a, b, q); rec(a, m, c, d, k - 1); rec(m, b, c, d, k - 1)
            else: m = lerp(c, d, q); rec(a, b, c, m, k - 1); rec(a, b, m, d, k - 1)
        rec(-l / 2, l / 2, -w / 2, w / 2, max(1, round(math.log2(n))) if s.Q > 1 else 1)
        if s.Q > 1:
            for i in range(2): z = s.R.uniform(-.3, .3) * w; s.pipe([f((-l * .52, .0, z)), f((-l * .4, tall * .9, z)), f((l * .35, tall * .95, z + .02)), f((l * .52, .0, z + .02))], .009, 'bronze' if i else 'trim', 6)
    def gun(s, c, l, r, part, twin=0):
        p0 = s.part; s.part = part; x = c[0]
        for z in ((-twin, twin) if twin else (0,)): s.turned((x, c[1], c[2] + z), [[0, r * 1.5, 'gun'], [l * .30, r * 1.5, 'gun'], [l * .31, r * 1.15, 'trim'], [l * .36, r * 1.15, 'trim'], [l * .37, r * .72, 'bronze'], [l * .84, r * .62, 'bronze'], [l * .845, r * 1.0, 'gun'], [l * .97, r * .95, 'gun'], [l, r * .8, 'trim'], [l, r * .45, 'hole'], [l * .95, r * .4, 'hole']], 12, b=0); s.pipe([(x + l * .02, c[1] - r * 1.7, c[2] + z), (x + l * .5, c[1] - r * 1.25, c[2] + z)], r * .22, 'trim', 6)
        s.box((x + l * .10, c[1] + r * .4, c[2]), (l * .13, r * 1.75, r * 1.5 + twin), 'gun', .012, 1, (.8, .75)); s.box((x + l * .24, c[1], c[2]), (l * .03, r * 1.8, r * 1.8 + twin), 'steel', .008, 1); s.part = p0
    def drive(s, x, y, z, r):   # bell with petals, ribs, dark throat, white ring inside
        s.eng.append((x, y, z, r, s.mir)); p0 = s.part; s.part = 20 + sum(2 if e[4] else 1 for e in s.eng[:-1]) + 1; c = (x, y, z)
        s.turned(c, [[r * 1.7, r * .95, 'gun'], [r * 1.5, r * 1.22, 'gun'], [r * 1.05, r * 1.26, 'trim'], [r * 1.0, r * 1.12, 'gun'], [r * .55, r * 1.10, 'gun'], [r * .5, r * 1.24, 'bronze'], [r * .32, r * 1.24, 'bronze'], [r * .27, r * 1.06, 'gun'], [-r * .1, r * 1.02, 'gun'], [-r * .1, r * .84, 'gun'], [r * .45, r * .66, 'gun'], [r * .45, r * .01, 'hot']], 40 if r > .25 else 32, b=.008)
        if s.Q:
            n = (14 if r > .25 else 10) if s.Q > 1 else 8
            for i in range(n):   # petals
                a = 2 * PI * (i + .5) / n; d, e = V((0, math.cos(a), math.sin(a))), V((0, -math.sin(a), math.cos(a))); w = r * PI / n * .97; P = []
                for q, w1, rr in ((r * .22, 1, 1.10), (-r * .85, .86, .93)):
                    for th in (0, .07): P += [V(c) + V((q, 0, 0)) + d * r * (rr - th) + e * w * w1 * k for k in (-1, 1)]
                s.mesh(P, [(0, 1, 5, 4), (2, 6, 7, 3), (0, 2, 3, 1), (4, 5, 7, 6), (0, 4, 6, 2), (1, 3, 7, 5)], 'trim' if i % 2 else 'bronze', None, 1, .006)
            s.turned(c, [[r * .44, r * .30, 'bronze'], [-r * .05, r * .16, 'trim'], [-r * .12, r * .02, 'trim']], 16)
        s.part = p0
    def canopy(s, S, ribs, z=0, n=24, wl=.05, frame='gun', bow=()):   # smooth glass under a frame of real bars
        p0 = s.part; s.part = 3; B = s.body(S, 'glass', n, 5, 0, 0, wl, z); X0, X1 = S[0][0], S[-1][0]
        if s.Q:
            for t in ribs: s.pipe([B.at(lerp(X0, X1, .02 + .96 * i / 7), t) + B.n(lerp(X0, X1, .02 + .96 * i / 7), t) * .004 for i in range(8)], .015, frame, 6)
            for x in bow: s.pipe([B.at(x, .02 + .46 * i / 8) + B.n(x, .02 + .46 * i / 8) * .004 for i in range(9)], .016, frame, 6)
        s.part = p0; return B
    def stern(s, x, y, z, w, h):   # what is seen from behind: a dark field with blocks, pipes and a hatch
        if not s.Q: return
        for i in range(4 if s.Q > 1 else 2):
            for j in range(3 if s.Q > 1 else 1):
                d = s.R.uniform(.02, .07); s.box((x - d / 2, y + (j - 1) * h * .62, z + (i - 1.5) * w * .47), (d / 2 + .02, h * .27 * s.R.uniform(.7, 1), w * .20), s.R.choice(['gun', 'trim', 'steel', 'gun']), .008, 1, (1, .9))
        if s.Q > 1:
            for q in (-1, 1): s.pipe([(x, y + q * h * .3, z - w * .9), (x - .09, y + q * h * .3, z - w * .7), (x - .09, y + q * h * .3, z + w * .7), (x, y + q * h * .3, z + w * .9)], .016, 'bronze', 6)
    def pair(s): s.mir = 1; s.part = 1
    def mid(s): s.mir = 0; s.part = 0
    def lamp(s, p, ph=0): s.fx.append((*p, ph, s.mir))
    # ---- all parts as arrays: corners [x y z, nx ny nz, u v, set, paint, edge, part, mirror]
    def bake(s):
        dg = bpy.context.evaluated_depsgraph_get(); out = []
        for o, part, set_, mir in s.obs:
            m = o.evaluated_get(dg).to_mesh(); m.calc_loop_triangles(); nl = len(m.loops)
            if not nl: continue
            co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.empty(nl * 3); m.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); uv = np.empty(nl * 2); m.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
            pm = np.empty(len(m.polygons), 'i'); m.polygons.foreach_get('material_index', pm); edge = pm == BEV
            if edge.any():   # a rim wears the paint of the plate beside it
                e2f = {}
                for f in m.polygons:
                    for k in f.edge_keys: e2f.setdefault(k, []).append(f.index)
                todo = [i for i in np.nonzero(edge)[0]]
                for _ in range(6):
                    rest = []
                    for i in todo:
                        c = [pm[j] for k in m.polygons[i].edge_keys for j in e2f[k] if pm[j] != BEV]
                        if c: pm[i] = max(set(c), key=c.count)
                        else: rest.append(i)
                    todo = rest
                pm[pm == BEV] = 0
            nt = len(m.loop_triangles); L = np.empty(nt * 3, 'i'); m.loop_triangles.foreach_get('loops', L); Vt = np.empty(nt * 3, 'i'); m.loop_triangles.foreach_get('vertices', Vt); pf = np.empty(nt, 'i'); m.loop_triangles.foreach_get('polygon_index', pf); pf = np.repeat(pf, 3); k = nt * 3
            out.append(np.column_stack([co[Vt], no[L], uv[L], np.full(k, set_), pm[pf], edge[pf], np.full(k, part), np.full(k, mir)])); o.evaluated_get(dg).to_mesh_clear()
        A = np.vstack(out); full = np.vstack([A[:, :3], A[A[:, 12] == 1][:, :3] * (1, 1, -1)]); T = np.arange(len(full)).reshape(-1, 3); bvh = BVHTree.FromPolygons(full.tolist(), T.tolist())
        # dark corners: rays from every corner into the open half
        r = random.Random(1); rays = []
        while len(rays) < 40: d = V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))); rays += [d.normalized()] if .1 < d.length < 1 else []
        key = np.round(A[:, :6] * (400, 400, 400, 6, 6, 6)).astype('i'); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); ao = np.empty(len(ix))
        for i, j in enumerate(ix):
            p, n = V(A[j, :3]), V(A[j, 3:6]); a = b = 0; p = p + n * .006
            for d in rays:
                w = d.dot(n)
                if w < .1: continue
                h = bvh.ray_cast(p, d, .9); b += w
                if h[0] is not None: a += w * (1 - h[3] / .9) ** .7
            ao[i] = 1 - a / (b or 1)
        return np.column_stack([A, ao[inv.ravel()]])
