"""bodies.py work: the skin of the seven runners, their eyelids and shoes, by Blender without a scan. Run: <blender python> real/blend/bodies.py <work>; writes real/art/cakes.webp (upper half colour with
the light its own pores take, lower half relief) and puts 'shoe' and 'lid' into real/art/runners.bin and runners.json. Half a minute.
cakes.webp, 1024 wide: seven faces of 256 (four, then three), under them seven rims of 72 rows, once round; the units are those of real/figs.h."""
import bpy, bmesh, gzip, json, math, os, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D = os.path.dirname(os.path.abspath(__file__)); ART = os.path.join(D, '..', 'art'); W = sys.argv[1]; os.makedirs(W, exist_ok=True); rng = np.random.default_rng(7); N = 1024
PALE = [0xb4c6ff, 0xbfe060, 0xffa3aa, 0xffe58a, 0xa868d8, 0x7d4b2c, 0xf8dfa2]; FRIED = [0x4668d8, 0x6f9020, 0xc9484a, 0xd98a18, 0x64288c, 0x3a1c0d, 0xc47a26]
hexc = lambda h: np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]) ** 2.2
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(h, w, cells, wrap=False):   # smooth noise, about -1 to 1; cells: per 256 points
    a, b = max(2, round(h * cells / 256)), max(2, round(w * cells / 256)); g = rng.standard_normal((a + 3, b + 3)); 
    if wrap: g[:, b:b + 3] = g[:, :3]
    y, x = np.meshgrid(np.arange(h) / h * a, np.arange(w) / w * b, indexing='ij'); i, j = y.astype(int), x.astype(int); u, v = y - i, x - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (g[i, j] * (1 - u) + g[i + 1, j] * u) * (1 - v) + (g[i, j + 1] * (1 - u) + g[i + 1, j + 1] * u) * v
def fbm(h, w, cells, n=4, wrap=False): return sum(noise(h, w, cells * 2 ** k, wrap) * .55 ** k for k in range(n)) / 1.6
def pores(H, pts, wrap=False):   # open bubbles: a round hollow with a thin raised lip
    h, w = H.shape
    for y, x, r, d in pts:
        R = int(r * 2 + 3); ys = np.arange(max(0, int(y) - R), min(h, int(y) + R)); xs = np.arange(int(x) - R, int(x) + R); xs = xs if wrap else xs[(xs >= 0) & (xs < w)]
        if len(ys) and len(xs): e = np.hypot(ys[:, None] - y, (xs[None] - x) * .9) / r; H[np.ix_(ys, xs % w)] += -d * (1 - ss(.55, 1.05, e)) + d * .22 * np.exp(-((e - 1.2) / .22) ** 2)
col, rel = np.zeros((N, N, 3)), np.full((N, N), .5)
for i in range(7):
    p, f = hexc(PALE[i]), hexc(FRIED[i]); wa = i > 4; y0, x0 = i // 4 * 256, i % 4 * 256; v, u = np.meshgrid((np.arange(256) + .5) / 256 * 1.44 - .72, (np.arange(256) + .5) / 256 * 1.44 - .72, indexing='ij'); r = np.hypot(u, v) / .655
    H = .5 + .07 * fbm(256, 256, 9); g = fbm(256, 256, 5, 5)
    if wa: cr = lambda t: np.abs((t / .292) % 1 - .5) * .292; pit = ss(0, .05, .11 - np.maximum(cr(u), cr(v))); brown = np.clip(.72 - .45 * pit + .30 * g, 0, 1); H += .05 * fbm(256, 256, 40, 2); n = 160   # the iron browns the ridges, the hollows stay pale
    else: ring = np.exp(-((r - .84 + .05 * g) / .07) ** 2); lace = ss(-.42, .50, g + .45 * fbm(256, 256, 22, 3)); brown = np.clip((.34 + .62 * lace) * (1 - ss(.86, .99, r + .03 * g)) + .42 * ring, 0, 1); H += .05 * brown + .03 * fbm(256, 256, 34, 2); n = 130   # fried face: brown lace, a darker ring where the fat stood, a pale rim
    pts = [(rng.uniform(0, 256), rng.uniform(0, 256), 1.1 + 4.4 * rng.random() ** 4, .12 + .26 * rng.random()) for _ in range(n)]; pores(H, pts)
    C = p + (f * .85 - p) * brown[..., None]; C *= (1 + .10 * fbm(256, 256, 30, 3))[..., None] ; col[y0:y0 + 256, x0:x0 + 256] = C; rel[y0:y0 + 256, x0:x0 + 256] = H
    h = 72; y0 = 512 + i * h; t = np.abs((np.arange(h) + .5) / h * 2 - 1)[:, None]; g = fbm(h, N, 6, 4, True); H = .5 + .05 * fbm(h, N, 18, 3, True); pores(H, [(h / 2 + rng.normal() * 11, rng.uniform(0, N), 1.3 + 4.2 * rng.random() ** 2.5, .14 + .30 * rng.random()) for _ in range(230)], True)
    brown = np.clip((.55 if wa else .85) * ss(.30, .90, t + .22 * g) + (.32 if wa else .16) + .10 * g, 0, 1); C = p + (f * .9 - p) * brown[..., None]; C *= (1 + .08 * fbm(h, N, 30, 2, True))[..., None] ; col[y0:y0 + h] = C; rel[y0:y0 + h] = H
rel = np.clip(rel, 0, 1)
# the relief as a true surface: Cycles measures how much sky every point sees
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def grid(H, deep):
    n = len(H); y, x = np.mgrid[0:n, 0:n]; V = np.stack([x + .5, n - y - .5, H * deep], -1).reshape(-1, 3).astype(np.float32); a = (y[:-1, :-1] * n + x[:-1, :-1]).ravel(); F = np.stack([a, a + n, a + n + 1, a + 1], 1).astype(np.int32)
    m = bpy.data.meshes.new('skin'); m.vertices.add(len(V)); m.vertices.foreach_set('co', V.ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index', F.ravel()); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); m.update(); m.validate(); return m
m = grid(rel, 16.); ma = bpy.data.materials.new('sky'); ma.use_nodes = True; n = ma.node_tree.nodes; n.clear(); ao = n.new('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = 14; e = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial'); ma.node_tree.links.new(ao.outputs['AO'], e.inputs[0]); ma.node_tree.links.new(e.outputs[0], o.inputs[0]); m.materials.append(ma); sc.collection.objects.link(bpy.data.objects.new('skin', m))
ca = bpy.data.cameras.new('c'); ca.type = 'ORTHO'; ca.ortho_scale = N; ca.clip_end = 999; c = bpy.data.objects.new('c', ca); c.location = (N / 2, N / 2, 200); sc.collection.objects.link(c); sc.camera = c
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.resolution_x = sc.render.resolution_y = N; sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.filepath = W + '/ao.exr'; bpy.ops.render.render(write_still=True)
im = bpy.data.images.load(W + '/ao.exr'); A = np.array(im.pixels[:]).reshape(N, N, 4)[::-1, :, 0]; print('sky seen', A.min(), A.mean()); A = np.clip(A, 0, 1)[..., None]; col = col * (.42 + .58 * A) * (1 - (1 - A) * [.10, .30, .42])   # a hollow in batter is browner, never black
from PIL import Image
out = np.concatenate([np.clip(col, 0, 1) ** (1 / 2.2), np.repeat(rel[..., None], 3, 2)]); Image.fromarray((out * 255 + .5).astype(np.uint8)).save(os.path.join(ART, 'cakes.webp'), quality=82, method=6)

# ---- shoes and eyelids as bodies ----
def loft(rings, cap=True):   # closed rings of the same number of points -> mesh
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in r] for r in rings]; k = len(rings[0])
    for a, b in zip(R, R[1:]): [bm.faces.new((a[j], a[(j + 1) % k], b[(j + 1) % k], b[j])) for j in range(k)]
    if cap: bm.faces.new(R[0][::-1]); bm.faces.new(R[-1])
    return bm
def soft(bm, lv):   # Blender's own rounding
    me = bpy.data.meshes.new('b'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); ob = bpy.data.objects.new('b', me); sc.collection.objects.link(ob); s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = lv; ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = ev.to_mesh(); q.calc_loop_triangles()
    return np.array([v.co[:] for v in q.vertices]), np.array([v.normal[:] for v in q.vertices]), np.array([t.vertices[:] for t in q.loop_triangles])
def outline(k, w, a, b, y): return [((w * (.80 + .20 * math.cos(t) * 1.0) if math.cos(t) > 0 else w * (.80 - .10 * math.cos(t) ** 2)) * math.sin(t), y, (a if math.cos(t) > 0 else b) * math.cos(t) + .04) for t in (j / k * 2 * math.pi for j in range(k))]
P = []   # places, directions, triangles, colour, rough, shiny
sole = loft([outline(20, .128, .182, .150, y) for y in (0, .006, .038, .046)]); P.append(soft(sole, 1) + ((1., 1., 1.), .8, 0))
P.append(soft(loft([outline(20, .131, .186, .153, y) for y in (.014, .017, .026, .029)], False), 0) + ((.45, .45, .45), .8, 0))   # the line round the sole
up = [outline(20, .118, .170, .140, .040), outline(20, .124, .176, .143, .062), outline(20, .116, .150, .140, .105), outline(20, .094, .075, .132, .150), outline(20, .074, .030, .118, .186), outline(20, .060, .018, .104, .182), outline(20, .050, .005, .090, .140)]; P.append(soft(loft(up), 1) + ((.70, .70, .70), .75, .1))
cap = [[(x * 1.03, y * 1.02 + .001, z * 1.02 if z > .13 else .13) for x, y, z in outline(20, .122, .176, .10, y0)] for y0 in (.046, .064)] + [[(x * 1.02, y + .004, max(z, .13)) for x, y, z in outline(20, .113, .148, .10, .102)]]; P.append(soft(loft(cap), 1) + ((.98, .98, .98), .55, .3))   # rubber toe
for z, y, w in ((.105, .128, .070), (.072, .153, .062), (.042, .174, .054)):   # laces
    bm = loft([[(x, y + .010 * math.cos(a) + .010 * (1 - (x / w) ** 2), z + .010 * math.sin(a)) for a in (j / 6 * 6.28318 for j in range(6))] for x in np.linspace(-w, w, 7)]); P.append(soft(bm, 0) + ((1., 1., 1.), .9, 0))
SHOE = P
LID = []; k, n_ = 28, 8; rings = []   # a soft fold of batter round the ball (radius 1, looks along +z, up +y): thick above like a brow, thin below; the ball sits in it
for j in range(k + 1):
    t = j / k * 2 * math.pi; s_ = math.sin(t); th = 1.18 - .10 * max(0, s_) + .04 * math.sin(3 * t + 1); w = .20 + .07 * max(0, s_); q = Vector((math.cos(t) * math.sin(th), s_ * math.sin(th), math.cos(th))); o_ = q.normalized(); a_ = Vector((0, 0, 1)); a_ = (a_ - o_ * a_.dot(o_)).normalized(); rings.append([tuple(q * 1.0 + o_ * w * .62 * math.cos(b) + a_ * w * 1.25 * math.sin(b)) for b in (i / n_ * 2 * math.pi for i in range(n_))])
LID.append(soft(loft(rings, False), 1) + ((.92, .92, .92), .8, 0))
def pack(parts, scale=1.):   # one part in the format of runners.bin (real/mesh.cpp, put)
    P_, N_, F_, C_, k = [], [], [], [], 0
    for v, nn, f, c, ro, co in parts: P_.append(v * scale); N_.append(nn); F_.append(f + k); C_.append(np.tile([*c, ro, co], (len(v), 1))); k += len(v)
    V, Nn, F, C = map(np.concatenate, (P_, N_, F_, C_)); T = BVHTree.FromPolygons(V.tolist(), F.tolist()); g = np.random.default_rng(1); d = g.normal(size=(48, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    fl = np.einsum('ij,ij->i', np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), Nn[F[:, 0]]) < 0; F[fl] = F[fl][:, [0, 2, 1]]; sky = []
    for v, nn in zip(V, Nn): dd = d + nn; dd /= np.linalg.norm(dd, axis=1)[:, None]; sky.append(1 - sum(T.ray_cast(Vector(v + nn * .004), Vector(q), .25)[0] is not None for q in dd) / 48)
    pos = (np.rint(np.clip(V, -2.7, 2.7) * 800) * 5).astype(np.int16); m = len(V); b = np.zeros((m, 9), np.uint8); b[:, :3] = (np.rint(np.clip(Nn, -1, 1) * 31) * 4).astype(np.int8).view(np.uint8); b[:, 3] = (np.array(sky) * 255).astype(int) & 248; b[:, 4:7] = np.rint(np.sqrt(C[:, :3]) * 127) * 2; b[:, 7] = (np.rint(C[:, 3] * 15).astype(int) << 4) | np.rint(C[:, 4] * 15).astype(int); s = b''
    for q in range(3): w = np.diff(pos[:, q].astype(int), prepend=0) & 65535; s += (w & 255).astype(np.uint8).tobytes() + (w >> 8).astype(np.uint8).tobytes()
    for q in range(9): s += (np.diff(b[:, q].astype(int), prepend=0) & 255).astype(np.uint8).tobytes()
    w = np.diff(F.ravel(), prepend=0); w = np.where(w < 0, -w * 2 - 1, w * 2); s += b''.join((w >> 8 * q & 255).astype(np.uint8).tobytes() for q in range(3)); print(m, 'corners', len(F), 'triangles'); return s, [m, F.size]
J = json.load(open(ART + '/runners.json')); raw = gzip.decompress(open(ART + '/runners.bin', 'rb').read()); at = 0; S = {}
for name, q in J.items(): L = q[0] * (6 if len(q) > 2 else 15) + q[1] * 3; S[name] = raw[at:at + L]; at += L
assert at == len(raw), (at, len(raw))
for name, q in (('shoe', SHOE), ('lid', LID)): S[name], J[name] = pack(q)
open(ART + '/runners.bin', 'wb').write(gzip.compress(b''.join(S[k] for k in J), 9)); json.dump(J, open(ART + '/runners.json', 'w'), separators=(',', ':'))
