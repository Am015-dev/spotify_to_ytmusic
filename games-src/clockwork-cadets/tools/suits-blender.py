# <venv with bpy>/bin/python tools/suits-blender.py: models the pieces of the four suits (true bevels, dents, lapped plates, cables) and writes src/suits/suits.bin + suits.json.
# Same axes as the game: x right, y up, front = -z. A limb piece stands on its own bone and is stretched by the game to the bones of N.PIV (src/night-plates.js); trunk and head stand where they belong.
import bpy, bmesh, json, math, os, random, struct, sys
from mathutils import Matrix, Vector, noise
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'suits'); PI = math.pi; HP = PI / 2
bpy.ops.wm.read_factory_settings(use_empty=True)
SKIN = dict(paint=(0, .42, 0, .25), steel=(0, .36, 1, .25), iron=(0, .42, 1, .35), brass=(0, .28, 1, .25), hide=(0, .85, 0, 0), glow=(4, 4.5, 0, 0), wing=(6, .7, 0, 0), glass=(5, 2.0, 0, 0))
HEX = dict(steel='#9aa0a6', iron='#33363b', brass='#a87430', hide='#4a2c17', glow='#ffc877', wing='#6e4a2c', dark='#17181b', fire='#ff6a1c', red='#8e2a1c', skin='#d8c9a0', rubber='#1b1a19', copper='#8a4a26')
PIECES, cur, rng = {}, None, random.Random(7)
def piece(n):
    global cur; cur = PIECES.setdefault(n, [])
def sp(x, p): return math.copysign(abs(x) ** p, x) if abs(x) > 1e-9 else 0.
def emit(bm, col, skin, bevel=.006, seg=1, solid=0, tone=None, dent=0, ang=32, smooth=48, two=False):
    """one thing: bevel and thickness by Blender, then points, normals, wear along the outer edges"""
    if dent:
        o = Vector((rng.random() * 9, rng.random() * 9, rng.random() * 9)); bm.normal_update()
        for v in bm.verts: v.co += v.normal * dent * (noise.noise(v.co * 6 + o) * .6 - max(0, noise.noise(v.co * 11 + o * 2) - .25) * 1.8)
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(ob)
    if solid: m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = solid; m.offset = -1; m.use_even_offset = False
    if bevel: m = ob.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(ang); m.use_clamp_overlap = True
    dg = bpy.context.evaluated_depsgraph_get(); r = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    r.shade_smooth(); r.set_sharp_from_angle(angle=math.radians(smooth)); r.calc_loop_triangles()
    b = bmesh.new(); b.from_mesh(r); b.verts.ensure_lookup_table(); wear = []
    for v in b.verts:
        a = 0.
        for e in v.link_edges:
            if len(e.link_faces) == 2: a = max(a, e.calc_face_angle_signed(0.))
        wear.append(min(1., max(0., (a - .35) / .5)))
    b.free(); co = [tuple(v.co) for v in r.vertices]; cn = [tuple(n.vector) for n in r.corner_normals]; T = []
    for t in r.loop_triangles: T.append([(co[r.loops[l].vertex_index], cn[l], wear[r.loops[l].vertex_index]) for l in t.loops])
    if two: T += [[(p, tuple(-x for x in n), w) for p, n, w in reversed(t)] for t in T]
    cur.append((col, skin, tone if tone is not None else rng.uniform(.86, 1.14), T)); bpy.data.meshes.remove(r)
class Loft:
    """cuts from A to B: [share, half width, front, back, corner 1 round .4 square, shift x, shift z]"""
    def __init__(s, S, A=(0, 0, 0), B=(0, 1, 0)):
        s.S = [tuple(k) + (0, 0)[:7 - len(k)] if len(k) < 7 else k for k in S]; s.A = Vector(A); s.d = Vector(B) - s.A; n = s.d.normalized(); X = Vector((1, 0, 0)); s.X = (X - n * X.dot(n)).normalized(); s.Z = s.X.cross(n).normalized(); s.Z = -s.Z if s.Z.z < 0 or (abs(s.Z.z) < .2 and s.Z.y > 0) else s.Z
    def at(s, u, v, lift=0):
        S = s.S; i = 1
        while i < len(S) - 1 and S[i][0] < v: i += 1
        a, b = S[i - 1], S[i]; t = max(0, min(1, (v - a[0]) / (b[0] - a[0]))); q = t * t * (3 - 2 * t) * .5 + t * .5; k = [a[j] + (b[j] - a[j]) * q for j in range(7)]; c = math.cos(u)
        return s.A + s.d * v + s.X * (k[5] + sp(math.sin(u), k[4]) * (k[1] + lift)) + s.Z * (k[6] - sp(c, k[4]) * ((k[2] if c > 0 else k[3]) + lift))
    def shell(s, col, skin, v0=0, v1=1, nu=16, nv=5, cap=True, lift=0, **o):
        bm = bmesh.new(); R = [[bm.verts.new(s.at(i / nu * 2 * PI, v0 + (v1 - v0) * j / nv, lift)) for i in range(nu)] for j in range(nv + 1)]
        for j in range(nv):
            for i in range(nu): bm.faces.new((R[j][i], R[j][(i + 1) % nu], R[j + 1][(i + 1) % nu], R[j + 1][i]))
        if cap: bm.faces.new(R[0]); bm.faces.new(R[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); emit(bm, col, skin, **o)
    def plate(s, col, skin, u0, u1, v0, v1, lift=.02, thick=.022, nu=6, nv=3, bolts=0, r=.011, skew=0, notch=0, bevel=.007, seg=1, dent=.006, tone=None, flare=0):
        """a bent sheet that stands off the body; skew = its lower edge runs askew, notch = its corners are cut, flare = the lower edge stands out"""
        bm = bmesh.new(); f = lambda a, b: s.at(u0 + (u1 - u0) * a + 0, v0 + (v1 - v0) * (b + (skew * (a - .5) * (1 - b))), lift + thick + flare * (1 - b) ** 2); G = []
        for i in range(nu + 1):
            a = i / nu; L = []
            for j in range(nv + 1):
                b = j / nv
                if notch: e = max(0, 1 - min(a, 1 - a) / .22); b = b + (.5 - b) * notch * e
                L.append(bm.verts.new(f(a, b)))
            G.append(L)
        for i in range(nu):
            for j in range(nv): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
        bm.normal_update(); fc = bm.faces[:] if False else list(bm.faces); m = fc[len(fc) // 2]; out = m.calc_center_median() - (s.A + s.d * ((v0 + v1) / 2))
        if m.normal.dot(out - s.d.normalized() * out.dot(s.d.normalized())) < 0: bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
        emit(bm, col, skin, bevel=bevel, seg=seg, solid=thick, dent=dent, tone=tone)
        if bolts:
            for k in range(bolts):
                a = .10 + .80 * k / max(1, bolts - 1)
                for b in (.86, .14):
                    p = f(a, b); q = s.A + s.d * (v0 + (v1 - v0) * b); n = (p - q); n = (n - s.d.normalized() * n.dot(s.d.normalized())).normalized(); bolt(p + n * .001, n, r)
def orient(n): return Vector((0, 0, 1)).rotation_difference(Vector(n).normalized()).to_matrix().to_4x4()
def bolt(p, n, r=.011, col='brass'):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=5, radius1=r, radius2=r * .72, depth=r * 1.1, matrix=Matrix.Translation(p) @ orient(n)); emit(bm, col, 'brass' if col == 'brass' else 'steel', bevel=0, smooth=70)
def box(col, skin, p, s, rot=(0, 0, 0), bevel=.01, seg=1, taper=1, dent=0, **o):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = taper if v.co.y > 0 else 1; v.co = Vector((v.co.x * s[0] * k, v.co.y * s[1], v.co.z * s[2] * k))
    M = Matrix.Translation(p) @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(rot[2], 4, 'Z'); bm.transform(M); emit(bm, col, skin, bevel=bevel, seg=seg, dent=dent, **o)
def rod(col, skin, a, b, r0, r1=None, n=12, bevel=.004, **o):
    a, b = Vector(a), Vector(b); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r0 if r1 is None else r1, depth=(b - a).length, matrix=Matrix.Translation((a + b) / 2) @ orient(b - a)); emit(bm, col, skin, bevel=bevel, **o)
def ring(col, skin, p, n, R, r, N=20, k=6):
    bm = bmesh.new(); M = Matrix.Translation(p) @ orient(n); V = [[bm.verts.new(M @ Vector(((R + r * math.cos(b * 2 * PI / k)) * math.cos(a * 2 * PI / N), (R + r * math.cos(b * 2 * PI / k)) * math.sin(a * 2 * PI / N), r * math.sin(b * 2 * PI / k)))) for b in range(k)] for a in range(N)]
    for a in range(N):
        for b in range(k): bm.faces.new((V[a][b], V[(a + 1) % N][b], V[(a + 1) % N][(b + 1) % k], V[a][(b + 1) % k]))
    emit(bm, col, skin, bevel=0, smooth=80)
def tube(col, skin, P, r, n=6, seg=5, rib=0):
    P = [Vector(p) for p in P]; Q = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; L = []
    for i in range(1, len(Q) - 2):
        for k in range(seg):
            t = k / seg; a, b, c, d = Q[i - 1:i + 3]; L.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    L.append(P[-1]); bm = bmesh.new(); R = []; X = None
    for i, p in enumerate(L):
        t = (L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]).normalized(); X = (X - t * X.dot(t)).normalized() if X else t.orthogonal().normalized(); Y = t.cross(X); q = r * (1 + rib * (i % 2)); R.append([bm.verts.new(p + X * math.cos(a * 2 * PI / n) * q + Y * math.sin(a * 2 * PI / n) * q) for a in range(n)])
    for i in range(len(R) - 1):
        for a in range(n): bm.faces.new((R[i][a], R[i][(a + 1) % n], R[i + 1][(a + 1) % n], R[i + 1][a]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); emit(bm, col, skin, bevel=0, smooth=80)
def strap(L, v, w=.05, u0=0, u1=2 * PI, lift=.03, skew=0, buckle=None, nu=18):
    L.plate('hide', 'hide', u0, u1, v, v + w, lift=lift, thick=.012, nu=nu, nv=1, bevel=.003, seg=1, dent=.003, skew=skew)
    if buckle is not None:
        p = L.at(buckle, v + w / 2, lift + .016); q = L.A + L.d * (v + w / 2); n = (p - q).normalized(); h = w * L.d.length; M = math.atan2(-n.x, -n.z); box('brass', 'brass', p, (h * 1.15, h * 1.3, .012), rot=(0, M, 0), bevel=.003, seg=1); box('dark', 'iron', p + n * .004, (h * .6, h * .7, .012), rot=(0, M, 0), bevel=0)

# ---------- limbs. Thigh and shin run from y = 1 (joint above) to y = 0 (joint below) in units of their own length .30; the game scales them
K = .30
def scaled(n, f):
    piece(n); f()
def thigh():
    rod('steel', 'steel', (0, -.02, 0), (0, K + .03, 0), .038, n=10); [rod('steel', 'steel', (s * .045, .02, .05), (s * .05, K - .02, .055), .013, n=8, bevel=0) for s in (-1, 1)]; [rod('iron', 'iron', (s * .045, .10, .05), (s * .05, K - .01, .055), .022, n=8, bevel=.003) for s in (-1, 1)]
    L = Loft([(0, .070, .078, .07, .7), (.35, .085, .095, .085, .62), (.8, .108, .115, .10, .62), (1, .10, .105, .09, .7)], (0, .05, 0), (0, K + .02, 0))
    L.plate('d', 'paint', -1.95, 1.95, .0, .93, lift=.004, thick=.020, nu=10, nv=4, notch=.10, bolts=0, skew=.0); L.plate('c', 'paint', -1.05, 1.05, .30, .98, lift=.024, thick=.018, nu=7, nv=3, notch=.22, bolts=2); strap(L, .20, .13, 1.6, 2 * PI - 1.6, lift=.0, nu=8, buckle=2.2)
def shin():
    rod('steel', 'steel', (0, -.03, .01), (0, K, 0), .034, n=10)
    L = Loft([(0, .066, .078, .066, .7), (.30, .080, .092, .092, .6), (.72, .100, .102, .122, .6), (1, .078, .090, .085, .65)], (0, -.02, 0), (0, K - .02, 0)); L.shell('dark', 'iron', .02, .96, nu=12, nv=4, bevel=0, tone=1)
    L.plate('steel', 'steel', -1.35, 1.35, .0, .93, lift=.010, thick=.020, nu=9, nv=4, notch=.16, bolts=2, flare=.010); L.plate('c', 'paint', 1.62, 2 * PI - 1.62, .22, .90, lift=.008, thick=.020, nu=8, nv=4, notch=.20, bolts=2)
    [box('dark', 'iron', L.at(PI + a, .60 + .10 * j, .036), (.050, .010, .012), bevel=0) for a in (-.32, .32) for j in range(3)]; strap(L, .05, .11, lift=.022, buckle=2.4, nu=14); [rod('steel', 'steel', (s * .098, .02, .03), (s * .112, .20, .03), .011, n=7, bevel=0) for s in (-1, 1)]
    box('c', 'paint', (0, K + .012, -.072), (.135, .125, .085), rot=(.12, 0, 0), bevel=.022, seg=2, taper=.80, dent=.004); box('steel', 'steel', (0, K + .012, -.118), (.060, .072, .02), rot=(.12, 0, 0), bevel=.007); [(rod('iron', 'iron', (s * .070, K + .01, -.01), (s * .098, K + .01, -.01), .046, n=12, bevel=.006), bolt((s * .10, K + .01, -.01), (s, 0, 0), .018)) for s in (-1, 1)]
def boot():   # true size: the ankle is .247 over the ground, x = 0 in the middle of the leg
    [box('rubber', 'hide', (0, .018, z), (.205, .036, .062), bevel=.007, seg=1, tone=1) for z in (-.205, -.135, -.065)]; box('rubber', 'hide', (0, .022, .075), (.185, .044, .13), bevel=.010, seg=1, tone=1); box('iron', 'iron', (0, .046, -.055), (.195, .022, .37), bevel=.007, seg=1)
    L = Loft([(0, .092, .245, .125, .5), (.40, .092, .232, .122, .55), (.72, .078, .125, .108, .65), (1, .066, .080, .085, .75)], (0, .052, 0), (0, .235, 0)); L.shell('dark', 'hide', 0, 1, nu=14, nv=4, bevel=0, tone=1.2)
    L.plate('steel', 'steel', -.95, .95, .0, .48, lift=.004, thick=.018, nu=8, nv=3, bolts=0); L.plate('d', 'paint', -.72, .72, .42, .92, lift=.010, thick=.016, nu=6, nv=3, notch=.15); L.plate('d', 'paint', 1.9, 2 * PI - 1.9, .02, .60, lift=.004, thick=.018, nu=7, nv=2); strap(L, .52, .14, lift=.024, buckle=1.45, nu=14); ring('rubber', 'hide', (0, .232, 0), (0, 1, 0), .070, .016, N=14, k=5)
def shoulder():   # the joint is 0, 0, 0, the arm hangs on +x; mirrored for the other side
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.085); emit(bm, 'dark', 'iron', bevel=0, smooth=90, tone=1)
    L = Loft([(0, .128, .142, .142, .55), (.40, .132, .146, .146, .55), (.72, .112, .124, .124, .60), (.93, .070, .080, .080, .70), (1, .012, .014, .014, 1)], (.024, -.125, 0), (-.012, .118, 0))
    L.plate('steel', 'steel', -.35, PI + .35, -.06, .30, lift=-.010, thick=.016, nu=9, nv=2, bolts=0, flare=.010); L.plate('c', 'paint', -.60, PI + .60, .24, .66, lift=.000, thick=.020, nu=10, nv=3, bolts=4, r=.012, flare=.012, seg=2); L.plate('c', 'paint', -PI + .02, PI, .60, 1.0, lift=.002, thick=.020, nu=16, nv=4, flare=.008, seg=1); bolt((-.012, .140, 0), (0, 1, 0), .034); box('steel', 'steel', (.040, .098, 0), (.10, .012, .11), rot=(0, 0, -.42), bevel=.004)
    rod('steel', 'steel', (.022, -.05, 0), (.036, -.26, .012), .040, n=10); rod('iron', 'iron', (.022, -.10, 0), (.032, -.20, .01), .058, n=10, bevel=.006); rod('steel', 'steel', (.052, -.06, .045), (.062, -.27, .055), .012, n=7, bevel=0)
    rod('iron', 'iron', (-.012, -.285, .015), (.088, -.285, .015), .058, n=12, bevel=.007); [bolt((x, -.285, .015), (d, 0, 0), .024) for x, d in ((.090, 1), (-.014, -1))]
def forearm():
    A, B = (.036, -.285, .012), (.046, -.520, -.085); L = Loft([(0, .052, .058, .058, .75), (.30, .076, .082, .086, .62), (.75, .088, .092, .092, .56), (1, .098, .102, .102, .52)], A, B); L.shell('dark', 'iron', .05, .98, nu=12, nv=4, bevel=0, tone=1)
    L.plate('steel', 'steel', HP - 1.25, HP + 1.25, .14, .84, lift=.004, thick=.020, nu=8, nv=3, notch=.14, bolts=2); L.plate('steel', 'steel', -HP - 1.1, -HP + 1.1, .10, .80, lift=.002, thick=.018, nu=7, nv=3, tone=.8); L.plate('c', 'paint', 0, 2 * PI, .74, 1.0, lift=.014, thick=.020, nu=14, nv=1, dent=.004); strap(L, .36, .14, lift=.022, buckle=1.0, nu=14)
    d = (Vector(B) - Vector(A)).normalized(); w = Vector(B) + d * .035; rx = math.atan2(-d.z, -d.y); box('dark', 'hide', w + d * .02, (.125, .095, .085), rot=(rx, 0, 0), bevel=.018, tone=1.3); box('steel', 'steel', w + d * .02 + Vector((0, .02, -.045)), (.110, .070, .018), rot=(rx + .15, 0, 0), bevel=.006, seg=1)
    for i in range(4):
        x = w.x - .048 + i * .032; p = w + d * .085; box('iron', 'iron', (x, p.y, p.z - .008), (.027, .062, .034), rot=(rx + .25, 0, 0), bevel=.006, seg=1); box('steel', 'steel', (x, p.y - .040, p.z + .014), (.025, .046, .030), rot=(rx - .75, 0, 0), bevel=.006, seg=1)
    box('iron', 'iron', w + d * .04 + Vector((-.070, 0, -.035)), (.030, .075, .034), rot=(rx + .3, 0, .35), bevel=.007, seg=1)
def key():   # lies flat on the back and turns about z; 0, 0 = its axle
    rod('brass', 'brass', (0, 0, -.05), (0, 0, .030), .020, n=8, bevel=0); [ring('brass', 'brass', (s * .046, 0, .026), (0, 0, 1), .032, .011, N=12, k=5) for s in (-1, 1)]; box('brass', 'brass', (0, 0, .026), (.05, .024, .018), bevel=.004, seg=1)

def wing():   # leather, at rest: it hangs from the shoulder pin (0, 0, 0) like a torn cloak, on five steel ribs; mirrored for the other side
    O = Vector((0, 0, 0)); R = [Vector(p) - Vector((.10, 1.345, .235)) for p in ((.44, 1.50, .33), (.475, 1.14, .40), (.42, .86, .40), (.29, .70, .37), (.145, .73, .31))];
    def tip(a, t):
        i = min(3, int(a)); f = a - i; p = R[i].lerp(R[i + 1], f); sag = math.sin(f * PI); q = O.lerp(p, t * (1 - .15 * sag)); q.z += .050 * math.sin(t * 2.6) + .045 * sag * t + .012 * noise.noise(q * 9); return q
    bm = bmesh.new(); G = [[bm.verts.new(tip(i / 5, j / 6)) for j in range(7)] for i in range(21)]; [bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1])) for i in range(20) for j in range(6)]; bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); emit(bm, 'wing', 'wing', bevel=0, smooth=90, two=True, tone=1)
    for i in range(5): tube('steel', 'steel', [tip(i, t) + Vector((0, 0, .010)) for t in (0, .33, .66, 1.03)], .0115 if i else .017, n=5, seg=3)
    rod('iron', 'iron', O + Vector((0, 0, -.03)), O + Vector((0, 0, .035)), .036, n=12); bolt(O + Vector((0, 0, .037)), (0, 0, 1), .018)

# ---------- trunks: (scale of the whole, hip height) come from the bones; y as in the game
def waist(y0, y1, w, d):
    for i in range(4): ring('rubber', 'hide', (0, y0 + (y1 - y0) * i / 3, 0), (0, 1, 0), 1, .022, N=18, k=5); sq(cur, w, d)
def sq(L, w, d):   # the last ring pressed to an oval of w by d
    c, s, t, T = L[-1]; L[-1] = (c, s, t, [[((p[0] * w, p[1], p[2] * d), n, e) for p, n, e in tr] for tr in T])
def hips(y, w, d, skirt=.13):
    L = Loft([(0, w * .62, d * .62, d * .62, .6), (.55, w, d, d, .62), (1, w * .92, d * .9, d * .9, .7)], (0, y - .075, 0), (0, y + .085, 0)); L.shell('dark', 'iron', 0, 1, nu=16, nv=3, bevel=.006, tone=1)
    S = Loft([(0, w + .045, d + .050, d + .050, .6), (1, w + .004, d + .004, d + .004, .62)], (0, y + .075 - skirt * 1.25, 0), (0, y + .085, 0))   # hanging plates round the hips
    for a, b, c, k in ((-.52, .52, 'c', .92), (.62, 1.45, 'steel', .66), (-1.45, -.62, 'steel', .66), (1.56, 2.50, 'd', .78), (-2.50, -1.56, 'd', .78), (2.60, 3.68, 'c', .92)): S.plate(c, 'paint' if c != 'steel' else 'steel', a, b, 1 - k, 1, lift=.004, thick=.018, nu=5, nv=3, bolts=2, notch=.0, skew=rng.uniform(-.06, .06), flare=.012)
    strap(L, .78, .20, lift=.020, buckle=.0); return L
def chest(y0, y1, S, back='c', split=True):
    L = Loft(S, (0, y0, 0), (0, y1, 0)); L.shell('dark', 'iron', .02, .98, nu=18, nv=6, bevel=0, tone=1)
    L.plate('steel', 'steel', -1.42, 1.42, .02, .34, lift=.004, thick=.020, nu=11, nv=2, bolts=5); L.plate('steel', 'steel', PI - 1.42, PI + 1.42, .02, .34, lift=.004, thick=.020, nu=11, nv=2, bolts=5)
    if split: [L.plate('c', 'paint', a, b, .30, .93, lift=.010, thick=.026, nu=7, nv=5, bolts=3, r=.013, dent=.010) for a, b in ((-1.40, -.03), (.03, 1.40), (PI - 1.38, PI - .03), (PI + .03, PI + 1.38))]
    else: [L.plate('c', 'paint', a, b, .30, .93, lift=.010, thick=.026, nu=11, nv=5, bolts=4, r=.013, dent=.010) for a, b in ((-1.40, 1.40), (PI - 1.38, PI + 1.38))]
    return L
def gorget(y, w, d, h=.075, col='steel'):
    G = Loft([(0, w + .03, d + .03, d + .03, .8), (1, w, d * .9, d, .85)], (0, y, 0), (0, y + h, 0)); G.plate(col, 'steel' if col == 'steel' else 'paint', .42, 2 * PI - .42, 0, 1, lift=0, thick=.018, nu=16, nv=2, bolts=0); ring('rubber', 'hide', (0, y + .01, 0), (0, 1, 0), w * .80, .030, N=16, k=5)
def gauge(p, n, r=.045):
    p = Vector(p); n = Vector(n); rod('brass', 'brass', p, p + n * .03, r, n=16); rod('skin', 'hide', p + n * .030, p + n * .033, r * .78, n=14, bevel=0, tone=1.2); rod('dark', 'iron', p + n * .034, p + n * .036, r * .12, n=6, bevel=0)
def pipe(x, y0, y1, z, r=.034):
    rod('iron', 'iron', (x, y0, z), (x, y1, z), r, n=11, bevel=.004); [ring('brass', 'brass', (x, y, z), (0, 1, 0), r, .010, N=12, k=5) for y in (y0 + .03, (y0 + y1) / 2, y1 - .015)]; rod('dark', 'iron', (x, y1 + .001, z), (x, y1 + .002, z), r * .75, n=10, bevel=0, tone=.4)

def okko():
    piece('okko0'); hips(.884, .150, .130, .15); waist(.965, 1.045, .150, .125); L = chest(1.02, 1.45, [(0, .155, .135, .125, .7), (.35, .205, .175, .150, .6), (.72, .240, .180, .160, .55), (1, .150, .115, .125, .75)]); gorget(1.425, .115, .115)
    strap(L, .52, .08, lift=.040, skew=.0, buckle=.6); gauge((-.085, 1.27, -.195), (0, .1, -1)); [box('dark', 'iron', (.085, 1.235 + i * .022, -.200), (.085, .010, .02), bevel=0) for i in range(4)]
    box('iron', 'iron', (0, 1.24, .205), (.205, .27, .085), bevel=.018, dent=.004); [rod('c', 'paint', (s * .062, 1.105, .262), (s * .062, 1.335, .262), .046, n=14, bevel=.014, seg=2) for s in (-1, 1)]; [ring('brass', 'brass', (s * .062, y, .262), (0, 1, 0), .046, .008, N=14, k=5) for s in (-1, 1) for y in (1.15, 1.29)]
    [tube('rubber', 'hide', [(s * .062, 1.335, .262), (s * .10, 1.42, .22), (s * .13, 1.42, .10), (s * .12, 1.36, -.10)], .015, rib=.25) for s in (-1, 1)]; [box('brass', 'brass', (s * .105, 1.32, .215), (.06, .06, .07), bevel=.010, seg=1) for s in (-1, 1)]
    piece('okko1'); H = Loft([(0, .082, .085, .085, .85), (.25, .112, .125, .118, .75), (.62, .116, .128, .130, .8), (.88, .088, .095, .105, .85), (1, .035, .04, .045, 1)], (0, 1.475, 0), (0, 1.755, 0)); H.shell('hide', 'hide', .02, .98, nu=18, nv=7, bevel=0, dent=.004, tone=1.25)
    H.plate('c', 'paint', 1.05, 2 * PI - 1.05, .34, .97, lift=.002, thick=.016, nu=13, nv=5, bolts=0, dent=.006); H.plate('steel', 'steel', PI - .16, PI + .16, .30, 1.0, lift=.016, thick=.012, nu=3, nv=5, dent=0); H.plate('steel', 'steel', -.95, .95, .02, .36, lift=.002, thick=.016, nu=7, nv=2, bolts=3); strap(H, .50, .13, lift=.016)
    [(rod('brass', 'brass', (s * .052, 1.642, -.105), (s * .056, 1.642, -.165), .044, .048, n=14), rod('glow', 'glow', (s * .056, 1.642, -.164), (s * .056, 1.642, -.168), .037, n=12, bevel=0, tone=1), rod('iron', 'iron', (s * .105, 1.60, .01), (s * .135, 1.60, .01), .042, n=12, bevel=.006)) for s in (-1, 1)]
    for s in (-1, 1):   # two ear fins, bent tin
        bm = bmesh.new(); V = [bm.verts.new(p) for p in ((s * .060, 1.715, -.030), (s * .112, 1.675, .030), (s * .112, 1.80, .018), (s * .070, 1.735, -.006))]; bm.faces.new((V[0], V[1], V[2])); bm.normal_update(); emit(bm, 'c', 'paint', bevel=.003, solid=.016, tone=.8)
    box('steel', 'steel', (0, 1.752, .012), (.060, .018, .085), bevel=.006); tube('rubber', 'hide', [(.05, 1.52, -.12), (.10, 1.47, -.13), (.13, 1.42, -.10)], .016, rib=.25)
def dorrit():
    piece('dorrit0'); hips(.728, .185, .165, .12); waist(.795, .865, .185, .165); L = chest(.84, 1.335, [(0, .185, .175, .17, .8), (.30, .262, .235, .215, .72), (.62, .285, .245, .225, .68), (.85, .240, .195, .195, .72), (1, .165, .145, .15, .85)], split=False); gorget(1.305, .150, .145, .06)
    [strap(L, v, .07, lift=.044, buckle=b) for v, b in ((.30, 1.4),)]; rod('red', 'paint', (0, 1.03, -.262), (0, 1.03, -.375), .158, n=26, bevel=.006); [ring('brass', 'brass', (0, 1.03, z), (0, 0, 1), .160, .011, N=26, k=5) for z in (-.268, -.372)]; rod('skin', 'hide', (0, 1.03, -.375), (0, 1.03, -.380), .148, n=24, bevel=0, tone=1.1)
    [rod('brass', 'brass', (math.cos(a) * .168, 1.03 + math.sin(a) * .168, -.265), (math.cos(a) * .168, 1.03 + math.sin(a) * .168, -.375), .007, n=5, bevel=0) for a in [i * PI / 4 for i in range(8)]]
    B = Loft([(0, .105, .105, .105, 1), (.06, .125, .125, .125, 1), (.94, .125, .125, .125, 1), (1, .105, .105, .105, 1)], (-.235, 1.10, .325), (.235, 1.10, .325))   # a boiler lies across the back
    rod('steel', 'steel', (-.215, 1.10, .305), (.215, 1.10, .305), .118, n=20, bevel=.020, seg=2, dent=0); [rod('c', 'paint', (x - .035, 1.10, .305), (x + .035, 1.10, .305), .126, n=20, bevel=.005) for x in (-.13, .13)]; [ring('brass', 'brass', (x, 1.10, .305), (1, 0, 0), .122, .010, N=20, k=5) for x in (-.205, 0, .205)]
    [bolt((s * .216, 1.10 + math.sin(a) * .08, .305 + math.cos(a) * .08), (s, 0, 0), .012) for s in (-1, 1) for a in [i * PI / 3 for i in range(6)]]; gauge((.0, 1.13, .425), (0, .25, 1), .042); [box('iron', 'iron', (x, 1.02, .235), (.05, .22, .10), bevel=.010, seg=1) for x in (-.13, .13)]; pipe(-.19, 1.17, 1.48, .28, .036); tube('brass', 'brass', [(.20, 1.17, .32), (.26, 1.27, .26), (.25, 1.30, .10), (.20, 1.22, -.12)], .018); [tube('hide', 'hide', [(s * .15, 1.0, .24), (s * .19, 1.27, .16), (s * .19, 1.31, 0), (s * .15, 1.17, -.24)], .020, n=5) for s in (-1, 1)]
    piece('dorrit1'); H = Loft([(0, .118, .120, .120, 1), (.22, .150, .150, .150, .95), (.55, .152, .155, .152, .95), (.82, .112, .115, .112, 1), (1, .03, .03, .03, 1)], (0, 1.345, 0), (0, 1.625, 0)); H.shell('dark', 'iron', .02, .98, nu=18, nv=7, bevel=0, tone=1)
    [H.plate('steel' if k % 2 else 'c', 'steel' if k % 2 else 'paint', .62 + k * .99, .62 + (k + 1) * .99 - .02, .10, .93, lift=.000, thick=.016, nu=5, nv=5, bolts=0) for k in range(5)]; ring('brass', 'brass', (0, 1.372, 0), (0, 1, 0), .150, .020, N=22, k=6); rod('brass', 'brass', (0, 1.47, -.120), (0, 1.47, -.178), .088, .095, n=20, bevel=.007); rod('glow', 'glow', (0, 1.47, -.177), (0, 1.47, -.180), .072, n=16, bevel=0, tone=1); [box('iron', 'iron', (0, 1.47, -.184), s, bevel=0) for s in ((.014, .17, .012), (.17, .014, .012))]
    rod('brass', 'brass', (0, 1.585, 0), (0, 1.625, 0), .072, .055, n=14); rod('brass', 'brass', (0, 1.62, 0), (0, 1.655, 0), .030, .018, n=10); [(rod('brass', 'brass', (s * .13, 1.48, .0), (s * .172, 1.48, 0), .042, n=12), bolt((s * .174, 1.48, 0), (s, 0, 0), .018)) for s in (-1, 1)]
def fenja():
    piece('fenja0'); hips(.806, .165, .140, .13); waist(.88, .95, .160, .135); L = chest(.93, 1.405, [(0, .165, .145, .14, .55), (.35, .215, .172, .165, .45), (.75, .240, .178, .172, .42), (1, .150, .12, .125, .6)], split=False); gorget(1.38, .125, .12, .05)
    strap(L, .50, .075, lift=.042, buckle=.7); box('dark', 'iron', (.0, 1.235, -.212), (.20, .030, .03), bevel=0, tone=.5); [box('brass', 'brass', (.0, y, -.216), (.235, .016, .03), bevel=.004, seg=1) for y in (1.258, 1.212)]; box('skin', 'hide', (.02, 1.245, -.226), (.13, .06, .005), rot=(.5, 0, 0), bevel=0, tone=1.3)
    box('hide', 'hide', (-.02, 1.13, .235), (.31, .27, .13), bevel=.028, dent=.012, tone=1.1); box('hide', 'hide', (-.02, 1.195, .262), (.325, .155, .115), rot=(-.10, 0, 0), bevel=.020, dent=.010, tone=1.5); [box('hide', 'hide', (x, 1.15, .315), (.030, .22, .014), bevel=.003, seg=1, tone=.6) for x in (-.11, .07)]; [box('brass', 'brass', (x, 1.105, .324), (.040, .040, .010), bevel=.004, seg=1) for x in (-.11, .07)]
    rod('skin', 'hide', (-.17, 1.305, .24), (.13, 1.305, .24), .052, n=12, bevel=.006, tone=.7); [rod('hide', 'hide', (x - .012, 1.305, .24), (x + .012, 1.305, .24), .056, n=12, bevel=0) for x in (-.11, .07)]; [rod('skin', 'hide', (.02 + i * .05, 1.24, .20), (.03 + i * .055, 1.40 - i * .02, .21), .016, n=7, bevel=0, tone=1.2) for i in range(0)]
    pipe(.185, 1.22, 1.60, .20, .032); tube('rubber', 'hide', [(.20, 1.10, .20), (.27, 1.14, .15), (.29, 1.25, .08)], .018, rib=.25)
    piece('fenja1'); H = Loft([(0, .095, .10, .10, .7), (.18, .122, .125, .122, .5), (.80, .122, .125, .122, .5), (1, .112, .115, .112, .5)], (0, 1.43, 0), (0, 1.655, 0)); H.shell('dark', 'iron', .02, .98, nu=16, nv=4, bevel=0, tone=1); H.plate('steel', 'steel', -1.0, 1.0, .04, .46, lift=.002, thick=.016, nu=8, nv=2, bolts=3); [H.plate('c', 'paint', a, b, .08, .98, lift=.002, thick=.016, nu=6, nv=4, bolts=2) for a, b in ((1.05, PI - .02), (PI + .02, 2 * PI - 1.05))]
    box('glow', 'glow', (0, 1.558, -.128), (.170, .024, .006), bevel=0, tone=1); [box('iron', 'iron', (x, 1.558, -.134), (.010, .04, .012), bevel=0) for x in (-.045, 0, .045)]; box('d', 'paint', (0, 1.680, .004), (.285, .058, .285), bevel=.020, seg=2, dent=.004, taper=1.06); box('d', 'paint', (0, 1.655, -.170), (.235, .016, .125), rot=(-.22, 0, 0), bevel=.006, tone=.6); box('brass', 'brass', (0, 1.680, -.147), (.055, .040, .012), bevel=.005, seg=1); strap(Loft([(0, .143, .143, .143, .45), (1, .143, .143, .143, .45)], (0, 1.640, .004), (0, 1.72, .004)), .10, .25, lift=.002, nu=16)
    [bolt((s * .142, 1.54, .0), (s, 0, 0), .022) for s in (-1, 1)]
def gun():   # Fenja's right forearm: a short launcher with a turning drum
    A, B = (.036, -.285, .06), (.046, -.345, -.52); L = Loft([(0, .070, .070, .070, .8), (.28, .086, .086, .086, .7), (.52, .080, .080, .080, .8), (.60, .054, .054, .054, .9), (1, .050, .050, .050, .9)], A, B); L.shell('dark', 'iron', 0, 1, nu=14, nv=7, bevel=0, tone=1); L.plate('steel', 'steel', -2.0, 2.0, .02, .30, lift=.002, thick=.016, nu=10, nv=2, bolts=3); L.plate('c', 'paint', 2.1, 2 * PI - 2.1, .02, .30, lift=.002, thick=.016, nu=6, nv=2, bolts=0)
    d = (Vector(B) - Vector(A)).normalized(); c = Vector(A).lerp(Vector(B), .43); rod('iron', 'iron', c - d * .062, c + d * .062, .100, n=14, bevel=.010, seg=2); [rod('dark', 'iron', c + d * .063 + Vector((math.cos(a) * .066, math.sin(a) * .066, 0)), c + d * .065 + Vector((math.cos(a) * .066, math.sin(a) * .066, 0)), .020, n=8, bevel=0, tone=.3) for a in [i * PI / 3 for i in range(6)]]
    e = Vector(B); [ring('brass', 'brass', Vector(A).lerp(e, t), d, .054, .010, N=14, k=5) for t in (.66, .84)]; rod('steel', 'steel', e - d * .05, e, .062, .070, n=14, bevel=.005); rod('dark', 'iron', e, e + d * .002, .050, n=12, bevel=0, tone=.2); tube('rubber', 'hide', [Vector(A) + Vector((.05, .02, 0)), (.12, -.20, .06), (.10, -.08, .08), (.03, .0, .08)], .016, rib=.25)
def wexley():
    piece('wexley0'); hips(.78, .175, .155, .12); waist(.85, .915, .18, .165); L = chest(.89, 1.335, [(0, .175, .175, .165, .75), (.30, .235, .235, .190, .66), (.68, .260, .215, .195, .62), (1, .150, .135, .145, .8)]); gorget(1.315, .125, .125, .045); rod('iron', 'iron', (0, 1.045, -.215), (0, 1.045, -.295), .125, .115, n=18, bevel=.008); rod('fire', 'glow', (0, 1.045, -.296), (0, 1.045, -.299), .088, n=16, bevel=0, tone=1); [box('dark', 'iron', (i * .036, 1.045, -.304), (.012, .185, .012), bevel=0) for i in range(-2, 3)]
    box('iron', 'iron', (0, 1.115, .245), (.31, .34, .155), bevel=.022, dent=.006); box('c', 'paint', (0, 1.17, .330), (.255, .18, .022), bevel=.010, dent=.005); box('dark', 'iron', (0, 1.02, .325), (.21, .075, .02), bevel=.004, tone=.5); [box('fire', 'glow', (x, 1.02, .333), (.034, .040, .010), bevel=0, tone=.8) for x in (-.066, 0, .066)]; [box('iron', 'iron', (x, 1.02, .338), (.012, .085, .012), bevel=0) for x in (-.099, -.033, .033, .099)]
    [bolt((x, y, .342), (0, 0, 1), .013) for x in (-.105, .105) for y in (1.10, 1.24)]; pipe(-.115, 1.26, 1.66, .235, .040); pipe(.115, 1.26, 1.52, .235, .034); rod('iron', 'iron', (-.115, 1.665, .235), (-.115, 1.695, .235), .060, .030, n=11); [tube('brass', 'brass', [(s * .16, 1.02, .25), (s * .275, 1.06, .18), (s * .285, 1.16, .04), (s * .22, 1.12, -.13)], .018) for s in (-1, 1)]; strap(L, .52, .08, lift=.040, buckle=1.2)
    [rod('hide', 'hide', (x, 1.23, .30), (x, 1.31, .30), .018, n=6, bevel=0) for x in ()]
    piece('wexley1'); H = Loft([(0, .092, .095, .10, .8), (.25, .118, .122, .118, .62), (.80, .110, .115, .115, .65), (1, .095, .10, .10, .8)], (0, 1.352, 0), (0, 1.590, 0)); H.shell('dark', 'iron', .02, .98, nu=16, nv=4, bevel=0, tone=1); H.plate('steel', 'steel', -.95, .95, .02, .50, lift=.002, thick=.016, nu=7, nv=2, bolts=3, notch=.1); [H.plate('c', 'paint', a, b, .06, .97, lift=.002, thick=.016, nu=6, nv=4, bolts=2) for a, b in ((1.0, PI - .02), (PI + .02, 2 * PI - 1.0))]
    [(box('iron', 'iron', (s * .044, 1.520, -.118), (.062, .062, .034), bevel=.008, seg=1), box('fire', 'glow', (s * .044, 1.520, -.137), (.040, .034, .004), bevel=0, tone=1.2)) for s in (-1, 1)]; [box('dark', 'iron', (x, 1.42, -.142), (.010, .06, .012), bevel=0) for x in (-.04, -.013, .013, .04)]
    rod('iron', 'iron', (0, 1.585, 0), (0, 1.605, 0), .165, .160, n=20, bevel=.004); rod('iron', 'iron', (0, 1.60, 0), (.012, 1.770, .012), .098, .112, n=16, bevel=.006, dent=.010); ring('brass', 'brass', (0, 1.622, 0), (0, 1, 0), .102, .010, N=16, k=5); ring('steel', 'steel', (.012, 1.770, .012), (0, 1, 0), .108, .012, N=16, k=5); rod('dark', 'iron', (.012, 1.771, .012), (.012, 1.773, .012), .098, n=12, bevel=0, tone=.3)
def cart():   # the boiler on wheels that carries the heart, with a rail all round for the hands of whoever pushes; its top is the pin (0, .54, 0) on which the cage swings
    [box('iron', 'iron', (s * .185, .175, 0), (.045, .06, .46), bevel=.008, dent=.003) for s in (-1, 1)]; [box('iron', 'iron', (0, .175, z), (.41, .05, .045), bevel=.008) for z in (-.205, .205)]; [rod('steel', 'steel', (-.29, .19, z), (.29, .19, z), .018, n=8, bevel=0) for z in (-.17, .17)]
    L = Loft([(0, .150, .150, .150, 1), (.10, .190, .190, .190, 1), (.90, .190, .190, .190, 1), (1, .13, .13, .13, 1)], (0, .20, 0), (0, .47, 0)); L.shell('dark', 'iron', 0, 1, nu=20, nv=4, bevel=.006, tone=1); [L.plate('copper', 'steel', k * HP + .02, (k + 1) * HP - .02, .12, .88, lift=.002, thick=.012, nu=6, nv=2, bolts=4, r=.010) for k in range(4)]; [strap(L, v, .10, lift=.010) for v in (.20, .70)]
    gauge((0, .345, .205), (0, .1, 1), .045); gauge((0, .345, -.205), (0, .1, -1), .045); rod('iron', 'iron', (0, .46, 0), (0, .53, 0), .075, .050, n=14); ring('brass', 'brass', (0, .535, 0), (0, 1, 0), .058, .016, N=16, k=6)
    for sx in (-1, 1):
        for sz in (-1, 1): tube('iron', 'iron', [(sx * .185, .19, sz * .205), (sx * .225, .36, sz * .235), (sx * .262, .60, sz * .262), (sx * .262, .79, sz * .262)], .017); bolt((sx * .262, .812, sz * .262), (0, 1, 0), .026)
    for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): A, B = Vector((a[0] * .262, .79, a[1] * .262)), Vector((b[0] * .262, .79, b[1] * .262)); rod('steel', 'steel', A, B, .018, n=8, bevel=0); rod('hide', 'hide', A.lerp(B, .16), A.lerp(B, .84), .025, n=9, bevel=.003, tone=1.2)
    tube('brass', 'brass', [(.10, .44, .10), (.16, .52, .12), (.10, .56, .04), (.03, .52, .02)], .013)
def cage():   # 0, 0, 0 = the pin
    rod('iron', 'iron', (0, .0, 0), (0, .22, 0), .040, .055, n=12); L = Loft([(0, .070, .070, .070, 1), (.55, .200, .200, .200, 1), (1, .255, .255, .255, 1)], (0, .20, 0), (0, .345, 0)); L.shell('iron', 'iron', 0, 1, nu=20, nv=3, bevel=.004, dent=.004); ring('brass', 'brass', (0, .345, 0), (0, 1, 0), .262, .020, N=26, k=6)
    for i in range(5):
        a = i * PI / 2.5 + PI / 10; c, z = math.cos(a), math.sin(a); tube('brass', 'brass', [(c * .262, .33, z * .262), (c * .318, .56, z * .318), (c * .240, .80, z * .240), (c * .07, .915, z * .07)], .0145, n=6); bolt((c * .285, .345, z * .285), (c, 0, z), .018)
    ring('brass', 'brass', (0, .56, 0), (0, 1, 0), .318, .011, N=30, k=5); L = Loft([(0, .105, .105, .105, 1), (.5, .095, .095, .095, 1), (1, .03, .03, .03, 1)], (0, .885, 0), (0, .985, 0)); L.shell('brass', 'brass', 0, 1, nu=16, nv=3, bevel=.004); ring('brass', 'brass', (0, 1.03, 0), (0, 0, 1), .045, .013, N=14, k=5); [rod('iron', 'iron', (0, y0, 0), (0, y1, 0), .016, n=8, bevel=0) for y0, y1 in ((.80, .90), (.22, .38))]
def core():   # the heart: blown glass in two halves, held by copper bands, with two valves on top
    def H(u, v, k=1):
        x, y, z = math.cos(v) * math.sin(u), math.sin(v), math.cos(v) * math.cos(u); n = max(0, -y); return Vector((x * .225 * (1 - .42 * n) * k, .555 + (y * .195 + abs(x) ** 1.05 * .165 * (1 - .35 * n) - .080 * n * n) * k, z * .150 * (1 - .35 * n) * k))
    for s in (0, 1):
        bm = bmesh.new(); G = [[bm.verts.new(H(s * PI + PI * i / 14, -HP + PI * j / 14)) for j in range(15)] for i in range(15)]
        for i in range(14):
            for j in range(14): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.faces.ensure_lookup_table(); f = max(bm.faces, key=lambda f: abs(f.calc_center_median().x))
        if f.normal.x * f.calc_center_median().x < 0: bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
        emit(bm, '#c80a10', 'glass', bevel=0, smooth=90, tone=1)
    for u in (0, PI): tube('copper', 'steel', [H(u, -HP + PI * j / 10, 1.03) for j in range(11)], .012, n=5, seg=2)
    tube('copper', 'steel', [H(2 * PI * j / 16, -.10, 1.04) for j in range(17)], .010, n=5, seg=2); [bolt(H(u, -.10, 1.08), H(u, -.10, 1) - Vector((0, .575, 0)), .017) for u in (0, HP, PI, -HP)]
    for s in (-1, 1): p = H(s * HP * .72, .95, 1); tube('copper', 'steel', [p - Vector((0, .02, 0)), p + Vector((0, .045, 0)), Vector((s * .05, .80, 0)), Vector((0, .84, 0))], .020, n=7); ring('brass', 'brass', p + Vector((0, .015, 0)), (0, 1, 0), .026, .010, N=12, k=5)
for n, f in (('thigh', thigh), ('shin', shin), ('boot', boot), ('shoulder', shoulder), ('forearm', forearm), ('key', key), ('gun', gun), ('wing', wing), ('cart', cart), ('cage', cage), ('core', core)): scaled(n, f)
okko(); dorrit(); fenja(); wexley()

# ---------- one surface map for each suit (src/suits/<id>.webp, baked at 1536 x 768, kept at 1280 x 640): red = how open the place is (dirt gathers where it is low), green = outer edges (paint chips there), blue = height (dents, scratches, pits).
# Left half: the limbs, laid out once for all four; right half: the suit's own trunk and head. Baked by Cycles, every suit with its own noise and its own amount of dents and scratches.
LIMBS = ['thigh', 'shin', 'boot', 'shoulder', 'forearm', 'gun', 'wing', 'key']; OWN = dict(okko=(1.1, .9, 1.), dorrit=(5.3, 1.4, .6), fenja=(9.7, .7, 1.5), wexley=(14.2, 1.7, 1.1)); UV = {}   # id: seed, dents, scratches
def lay(name, L, half):   # the pieces of one half side by side as one mesh, unfolded and packed; UV[piece] = one pair for every corner, in the order of the triangles
    P, F, at = [], [], []
    for q, n in enumerate(L):
        for k, (col, skin, tone, T) in enumerate(PIECES[n]):
            V = {}
            for j, t in enumerate(T):
                f = []
                for p, nn, w in t:
                    key = tuple(round(x, 5) for x in p) + (skin == 'wing' and j >= len(T) // 2,)
                    if key not in V: V[key] = len(P); P.append((p[0] + q * 3, p[1], p[2]))
                    f.append(V[key])
                F.append(f); at.append(n)
    me = bpy.data.meshes.new(name); me.from_pydata(P, [], F); assert len(me.polygons) == len(F) and all(tuple(p.vertices) == tuple(f) for p, f in zip(me.polygons, F)); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(48)); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; me.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0015, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    u = me.uv_layers.active.data
    for n in L: UV[n] = []
    for p, n in zip(me.polygons, at):
        for l in p.loop_indices: a = u[l].uv; a.x = a.x * .5 + half * .5; UV[n].append((a.x, a.y))
    return ob
def bake():
    limbs = lay('limbs', LIMBS, 0); body = {k: lay(k, [k + '0', k + '1'], 1) for k in OWN}; S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 12; S.cycles.use_denoising = False; S.render.bake.margin = 5
    for k, (seed, dents, scr) in OWN.items():
        m = bpy.data.materials.new(k); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); link = m.node_tree.links.new
        def node(t, **o):
            x = N.new(t)
            for a, b in o.items(): (setattr(x, a, b) if hasattr(x, a) and a not in ('Scale', 'Distance') else x.inputs[a].__setattr__('default_value', b))
            return x
        def calc(op, a, b): x = node('ShaderNodeMath', operation=op); [link(v, x.inputs[i]) if hasattr(v, 'links') else setattr(x.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return x.outputs[0]
        def ramp(v, a, b): x = node('ShaderNodeMapRange'); link(v, x.inputs[0]); x.inputs[1].default_value = a; x.inputs[2].default_value = b; return x.outputs[0]
        def noise_(scale, stretch=(1, 1, 1), rot=(0, 0, 0), detail=3, w=0): g = node('ShaderNodeNewGeometry'); mp = node('ShaderNodeMapping'); link(g.outputs['Position'], mp.inputs[0]); mp.inputs['Scale'].default_value = stretch; mp.inputs['Rotation'].default_value = rot; mp.inputs['Location'].default_value = (seed + w, seed * 2, w); n = node('ShaderNodeTexNoise', Scale=scale); n.inputs['Detail'].default_value = detail; link(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
        a = node('ShaderNodeAmbientOcclusion', samples=16, Distance=.09); e = node('ShaderNodeAmbientOcclusion', samples=16, inside=True, Distance=.016)
        big = calc('MULTIPLY', calc('SUBTRACT', noise_(11, detail=1), .5), dents); pit = calc('MULTIPLY', ramp(noise_(70, detail=2, w=3), .62, .72), .10); h = calc('SUBTRACT', calc('ADD', .62, big), pit)
        for r, w in (((.3, .5, .9), 5), ((1.2, .2, -.6), 8), ((-.5, 1.0, .3), 11)): line = calc('MULTIPLY', ramp(noise_(9, (14, .5, 14), r, 1, w), .66, .70), ramp(noise_(4, (1, 1, 1), r, 1, w + 1), .56 - .06 * scr, .60 - .06 * scr)); h = calc('SUBTRACT', h, calc('MULTIPLY', line, .34))
        c = node('ShaderNodeCombineColor'); link(a.outputs['AO'], c.inputs[0]); link(calc('SUBTRACT', 1, e.outputs['AO']), c.inputs[1]); link(h, c.inputs[2]); em = node('ShaderNodeEmission'); link(c.outputs[0], em.inputs[0]); out = node('ShaderNodeOutputMaterial'); link(em.outputs[0], out.inputs[0])
        im = bpy.data.images.new(k, 1536, 768, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; t = node('ShaderNodeTexImage'); t.image = im; N.active = t
        for n, ob in enumerate((limbs, body[k])): ob.data.materials.clear(); ob.data.materials.append(m); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; [setattr(o, 'hide_render', o is not ob) for o in bpy.data.objects]; bpy.ops.object.bake(type='EMIT', use_clear=n == 0)
        import numpy as np; from PIL import Image
        A = np.empty(1536 * 768 * 4, 'f'); im.pixels.foreach_get(A); f = os.path.join(D, k + '.webp'); Image.fromarray((A.reshape(768, 1536, 4)[::-1, :, :3].clip(0, 1) * 255).astype("uint8")).resize((1280, 640), Image.LANCZOS).save(f, quality=60, method=6); print(k, os.path.getsize(f), 'bytes', flush=True)
bake()

# ---------- out: pal = [colour, tone, skin...] of every thing; per point 3 x int16 (1/16000), 3 x int8, wear, thing (uint16), 2 x uint16 place in the map; then triangles
os.makedirs(D, exist_ok=True); out = {'pieces': {}}; blob = b''
for n, L in PIECES.items():
    pal, V, idx, P, Q = [], {}, [], b'', []
    c = 0
    for k, (col, skin, tone, T) in enumerate(L):
        pal.append([HEX.get(col, col), round(tone, 3)] + list(SKIN[skin]))
        for t in T:
            for p, nn, w in t:
                key = tuple(max(-32767, min(32767, round(x * 16000))) for x in p) + tuple(round(x * 127) for x in nn) + (round(w * 127), k) + (tuple(max(0, min(65535, round(x * 65535))) for x in UV[n][c]) if n in UV else (0, 0)); c += 1
                if key not in V: V[key] = len(V); Q.append(key)
                idx.append(V[key])
    assert len(V) < 65536, n; a = len(blob); m = len(Q)
    blob += b''.join(struct.pack('<3h', *q[:3]) for q in Q) + b''.join(struct.pack('<4b', *q[3:7]) for q in Q) + struct.pack('<%dH' % m, *[q[7] for q in Q]) + b''.join(struct.pack('<2H', *q[8:]) for q in Q) + struct.pack('<%dH' % len(idx), *idx); blob += b'\0' * (-len(blob) % 4)
    out['pieces'][n] = [a, m, len(idx), pal]; print(n, len(idx) // 3, 'tris', m, 'points')
open(os.path.join(D, 'suits.bin'), 'wb').write(blob); json.dump(out, open(os.path.join(D, 'suits.json'), 'w'), separators=(',', ':')); print(len(blob), 'bytes')
