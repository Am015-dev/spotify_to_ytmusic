"""Kit: shapes and noise. All coordinates are the page's (x right, y up, z to the viewer); ROOT turns them into Blender's."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Matrix, Vector

ROOT = None
def reset():
    global ROOT
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ROOT = bpy.data.objects.new('ROOT', None); ROOT.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.collection.objects.link(ROOT)
def link(o, parent=None, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o); o.parent = parent or ROOT; return o
def empty(p=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('j', None); o.location = p; return link(o, parent)

def rot(rx=0, ry=0, rz=0): return Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z')
def mat4(p, r=(0, 0, 0), s=(1, 1, 1)): return Matrix.Translation(p) @ rot(*r) @ Matrix.Diagonal((*s, 1))

_g = np.random.RandomState(5); _perm = np.tile(_g.permutation(256), 3); _grad = _g.normal(size=(256, 3)); _grad /= np.linalg.norm(_grad, axis=1)[:, None]
def noise(p):
    p = np.asarray(p, float); i = np.floor(p).astype(int); f = p - i; i &= 255; u = f * f * f * (f * (f * 6 - 15) + 10); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                g = _grad[_perm[_perm[_perm[i[:, 0] + a] + i[:, 1] + b] + i[:, 2] + c]]
                w = (u[:, 0] if a else 1 - u[:, 0]) * (u[:, 1] if b else 1 - u[:, 1]) * (u[:, 2] if c else 1 - u[:, 2])
                r = r + w * (g * (f - (a, b, c))).sum(1)
    return r * 1.5
def fbm(p, n=5, ridge=False):
    p = np.asarray(p, float); r = 0; a = .5
    for k in range(n):
        v = noise(p * 2 ** k + 17.3 * k); r = r + a * ((1 - 2 * np.abs(v)) if ridge else v); a *= .5
    return r

class Kit:
    def __init__(s): s.v = []; s.f = []; s.m = []; s.sm = []; s.n = 0; s.mats = []
    def raw(s, v, f, mat, M=None, smooth=True):
        v = np.asarray(v, float)
        if M is not None: M = np.array(M); v = v @ M[:3, :3].T + M[:3, 3]
        k = s.mats.index(mat) if mat in s.mats else (s.mats.append(mat) or len(s.mats) - 1)
        s.v.append(v); s.f += [tuple(i + s.n for i in q) for q in f]; s.m += [k] * len(f); s.sm += [smooth] * len(f); s.n += len(v)
    def box(s, x, y, z, w, h, d, mat, r=(0, 0, 0), b=None):
        b = min(w, h, d) * .18 if b is None else b; b = min(b, .04) ; s.raw(*_box(round(w, 4), round(h, 4), round(d, 4), round(b, 4)), mat, mat4((x, y, z), r), False)
    def lathe(s, x, y, z, prof, mat, r=(0, 0, 0), n=24, sx=1, sz=1):   # prof: (radius, height) from bottom to top
        a = np.arange(n) * 2 * math.pi / n; v = [(R * math.cos(t) * sx, h, R * math.sin(t) * sz) for R, h in prof for t in a]
        f = [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(len(prof) - 1) for j in range(n)]
        if prof[0][0] > 1e-4: f.append(tuple(range(n)))
        if prof[-1][0] > 1e-4: f.append(tuple(range((len(prof) - 1) * n, len(prof) * n))[::-1])
        s.raw(v, f, mat, mat4((x, y, z), r))
    def can(s, x, y, z, rt, rb, h, mat, r=(0, 0, 0), n=20, b=.012):
        b = min(b, rt * .4, rb * .4, h * .3) if min(rt, rb) > .004 else 0
        s.lathe(x, y, z, [(rb - b, -h / 2), (rb, -h / 2 + b), (rt, h / 2 - b), (rt - b, h / 2)] if b else [(rb, -h / 2), (rt, h / 2)], mat, r, n)
    def ball(s, x, y, z, rx, ry, rz, mat, r=(0, 0, 0), n=3): v, f = _ico(n); s.raw(v * (rx, ry, rz), f, mat, mat4((x, y, z), r))
    def lump(s, x, y, z, rx, ry, rz, mat, amp=.15, n=3, k=1.7, seed=0):
        v, f = _ico(n); v = v * (1 + amp * 2 * fbm(v * k + seed + x * 3.1 + z, 4))[:, None]; s.raw(v * (rx, ry, rz), f, mat, mat4((x, y, z)))
    def ring(s, x, y, z, R, rr, mat, r=(0, 0, 0), sy=1, n=28, k=8):
        v = [((R + rr * math.cos(b)) * math.cos(a), (R + rr * math.cos(b)) * math.sin(a) * sy, rr * math.sin(b)) for a in np.arange(n) * 2 * math.pi / n for b in np.arange(k) * 2 * math.pi / k]
        s.raw(v, [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)], mat, mat4((x, y, z), r))
    def tube(s, pts, R, mat, n=10, seg=6):
        P = _spline(pts, seg); v = []; m = len(P); R = np.broadcast_to(np.interp(np.linspace(0, 1, m), np.linspace(0, 1, np.size(R)), np.ravel(R)), m)
        up = Vector((.13, .2, 1))
        for i in range(m):
            t = Vector(P[min(i + 1, m - 1)] - P[max(i - 1, 0)]).normalized(); a = t.cross(up).normalized(); b = t.cross(a)
            v += [Vector(P[i]) + (a * math.cos(q) + b * math.sin(q)) * R[i] for q in np.arange(n) * 2 * math.pi / n]
        f = [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(m - 1) for j in range(n)]
        s.raw([tuple(q) for q in v], f + [tuple(range(n)), tuple(range((m - 1) * n, m * n))[::-1]], mat)
    def mesh(s, name='k'):
        me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.v).tolist(), [], s.f)
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set('material_index', s.m); me.polygons.foreach_set('use_smooth', s.sm); me.update(); return me
    def obj(s, name='k', parent=None, coll=None): return link(bpy.data.objects.new(name, s.mesh(name)), parent, coll)

_c = {}
def _box(w, h, d, b):
    if (w, h, d, b) not in _c:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', Vector((v.co.x * w, v.co.y * h, v.co.z * d))) for v in bm.verts]
        if b > .0015: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=2, profile=.6, affect='EDGES')
        bm.verts.index_update(); _c[w, h, d, b] = ([tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()
    return _c[w, h, d, b]
def _ico(n):
    if n not in _c:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); bm.verts.index_update()
        _c[n] = (np.array([tuple(v.co) for v in bm.verts]), [tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()
    return _c[n]
def _spline(pts, seg):
    P = [np.array(p, float) for p in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; o = []
    for i in range(1, len(P) - 2):
        for t in np.arange(seg) / seg: a, b, c, d = P[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-2]])

def melt(kit, voxel, smooth=4, shape=None, colour=None, mat=None, parent=None, name='melt', dec=None):
    """Clay: melts overlapping shapes into one skin; shape(p, n) -> how far each point moves out; colour(p) -> rgb per point."""
    o = kit.obj(name); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m = o.modifiers.new('s', 'SMOOTH'); m.iterations = smooth; m.factor = .5
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); n = len(me.vertices)
    p = np.empty(n * 3); me.vertices.foreach_get('co', p); p = p.reshape(-1, 3)
    if shape:
        q = np.empty(n * 3); me.vertices.foreach_get('normal', q); me.vertices.foreach_set('co', (p + q.reshape(-1, 3) * shape(p)[:, None]).ravel())
    if colour is not None:
        c = np.ones((n, 4)); c[:, :3] = colour(p) if callable(colour) else colour; me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    me.materials.clear(); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    return link(bpy.data.objects.new(name, me), parent)
def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
