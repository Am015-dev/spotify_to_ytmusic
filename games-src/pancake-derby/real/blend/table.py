"""table.py work scans tall|wide sun|shade samples scale [threads]: the breakfast table as ONE Blender scene. Bread is the scanned relief of real slices, the boards are a scanned table (SOURCES.md).
Lens, places and lamps are those of real/trace.h and work/tall.json (bake set ...), so the live runners stand in the same light. Writes work/set/<l>-<s>.raw as bake does; the kitchen behind the table is taken from bake's picture (work/room/...).
Run: <venv with bpy, OpenEXR, scipy, pillow>/bin/python real/blend/table.py ..."""
import bpy, sys, os, json, math, random, numpy as np
from mathutils import Matrix, Vector
from PIL import Image
from scipy import ndimage as ND
W, SC, LY, LT, SPP, K = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), float(sys.argv[6])
J = json.load(open(f'{W}/{LY}.json')); C = J['cam']; wide = LY == 'wide'; RX, RZ, EX, TOP, SUN = J['rx'], J['rz'], J['e'], J['top'], np.array(J['sun']); random.seed(5); rng = np.random.default_rng(5); H = .72
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
B = lambda x, y, z: (x, -z, y)   # the game's x right, y up, z to the eye -> Blender
# ---- the ring, as in bake.cpp and table.js
sq = lambda v: math.copysign(abs(v) ** (2 / EX), v); sn = lambda v: math.copysign(abs(v) ** (2 - 2 / EX), v); L = [0]
for i in range(1, 721): a, b = i * math.pi / 360, (i - 1) * math.pi / 360; L.append(L[-1] + math.hypot(RX * (sq(math.sin(a)) - sq(math.sin(b))), RZ * (sq(math.cos(a)) - sq(math.cos(b)))))
def ring(s):
    d = (((s - 8) / 16) % 1) * L[720]; i = 0
    while i < 719 and L[i + 1] < d: i += 1
    a = (i + (d - L[i]) / (L[i + 1] - L[i])) * math.pi / 360; return RX * sq(math.sin(a)), RZ * sq(math.cos(a)), math.atan2(sn(math.sin(a)) / RX, sn(math.cos(a)) / RZ)
# ---- paint
def mat(name, base=(.5, .5, .5), rough=.5, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*base, 1); p.inputs['Roughness'].default_value = rough
    for q, v in k.items(): p.inputs[q.replace('_', ' ')].default_value = v
    return m, m.node_tree.nodes, m.node_tree.links, p
def img(n, f, data=False): t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f); t.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; t.interpolation = 'Cubic'; return t
def noise(n, l, scale, detail=6, src=None): t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail; src and l.new(src, t.inputs['Vector']); return t.outputs[0]
def ramp(n, l, src, a, b, ca, cb): r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = a, b; e[0].color, e[1].color = (*ca, 1), (*cb, 1); l.new(src, r.inputs[0]); return r.outputs[0]
def mix(n, l, f, a, b, mode='MIX'):
    m = n.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode
    for s, v in ((m.inputs[0], f), (m.inputs[6], a), (m.inputs[7], b)): l.new(v, s) if hasattr(v, 'links') else setattr(s, 'default_value', v if not isinstance(v, tuple) else (*v, 1))
    return m.outputs[2]
def bump(n, l, p, src, strength, dist, first=None): b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; l.new(src, b.inputs['Height']); first and l.new(first, b.inputs['Normal']); l.new(b.outputs[0], p.inputs['Normal']); return b.outputs[0]
geo = lambda n: n.new('ShaderNodeNewGeometry').outputs['Position']
hexc = lambda h: tuple(((h >> s & 255) / 255) ** 2.2 for s in (16, 8, 0))
def mesh(name, V, F, m, uv=None, smooth=True, attr=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.materials.append(m)
    if uv is not None: u = me.uv_layers.new(); li = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); u.data.foreach_set('uv', np.asarray(uv, np.float32)[li].ravel())
    for k, v in (attr or {}).items(): t = me.attributes.new(k, 'FLOAT', 'POINT'); t.data.foreach_set('value', np.asarray(v, np.float32))
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update(); return me
def add(me, loc=(0, 0, 0), yaw=0, scale=(1, 1, 1), rx=0): o = bpy.data.objects.new(me.name, me); o.matrix_world = Matrix.Translation(B(*loc)) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*scale, 1)); col.objects.link(o); return o
def field(name, X, Z, Y, keep, m, floor=0, **k):   # a skin over a grid of heights, with walls down to the floor along its edge
    n, w = X.shape; id_ = np.arange(n * w).reshape(n, w); V = np.stack([X, -Z, Y], -1).reshape(-1, 3); q = keep[:-1, :-1] & keep[1:, :-1] & keep[:-1, 1:] & keep[1:, 1:]; a, b, c, d = id_[:-1, :-1][q], id_[1:, :-1][q], id_[1:, 1:][q], id_[:-1, 1:][q]; F = np.stack([a, b, c, d], -1)
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); s = {tuple(x) for x in e.tolist()}; rim = [x for x in s if (x[1], x[0]) not in s]; used = {i for x in rim for i in x}; dn = {i: len(V) + j for j, i in enumerate(used)}; ix = list(used); V = np.concatenate([V, V[ix] * (1, 1, 0) + (0, 0, floor)]) if ix else V
    F = F.tolist() + [(x[1], x[0], dn[x[0]], dn[x[1]]) for x in rim]; ex = lambda v: np.concatenate([np.asarray(v).reshape(n * w, -1), np.asarray(v).reshape(n * w, -1)[ix]])
    if 'uv' in k and k['uv'] is not None: k['uv'] = ex(k['uv'])
    if 'attr' in k: k['attr'] = {q: (np.concatenate([np.asarray(v).ravel(), np.ones(len(ix))]) if q == 'edge' else ex(v).ravel()) for q, v in k['attr'].items()}
    return mesh(name, V, F, m, **k)
# ---- the boards
def boards():
    m, n, l, p = mat('wood', rough=.45); uv = n.new('ShaderNodeUVMap'); d, r, g = img(n, SC + '/wood/diff.jpg'), img(n, SC + '/wood/rough.jpg', 1), img(n, SC + '/wood/nor_gl.jpg', 1)
    for t in (d, r, g): l.new(uv.outputs[0], t.inputs[0])
    at = n.new('ShaderNodeAttribute'); at.attribute_name = 'tone'; hs = n.new('ShaderNodeHueSaturation'); l.new(d.outputs[0], hs.inputs['Color']); l.new(at.outputs['Fac'], hs.inputs['Value']); hs.inputs['Saturation'].default_value = .80; hs.inputs['Hue'].default_value = .512
    gr = noise(n, l, .55, 5, geo(n)); c = mix(n, l, ramp(n, l, gr, .40, .70, (0, 0, 0), (.62,) * 3), hs.outputs[0], (.030, .014, .007)); l.new(c, p.inputs['Base Color'])   # grease and age in clouds
    mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .24; mr.inputs[4].default_value = .78; l.new(r.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], p.inputs['Roughness']); nm = n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = 1.0; l.new(g.outputs[0], nm.inputs[1]); l.new(nm.outputs[0], p.inputs['Normal'])
    w, x, back = 1.12, -15.0 if wide else -9.8, 6.6 if wide else 8.4
    while x < (19 if wide else 10):   # every board its own piece of the scan, a worn round edge, a dark joint
        N = 14; e = np.array([0, .008, .022, .045, .09, .3, .5, .7, .91, .955, .978, .992, 1]) * (w - .022); y = -.05 * np.clip(1 - np.minimum(e, w - .022 - e) / .055, 0, 1) ** 2; cut = sorted([back, -14, rng.uniform(-8, -3), rng.uniform(0, 4)], reverse=True)
        for za, zb in zip(cut[:-1], cut[1:]):
          Z = np.concatenate([za - np.array([0, .006, .018, .04]), np.linspace(za - .1, zb + .1, 40), zb + np.array([.055, .035, .022, .018])]); X, ZZ = np.meshgrid(x + e, Z); endz = np.clip(1 - np.minimum(za - ZZ, ZZ - zb - .018) / .04, 0, 1) ** 2 * .04; Y = np.repeat(y[None], len(Z), 0) - endz + .010 * np.sin(ZZ * .7 + x) - .01; u0, v0 = rng.random(2) * 9
          me = field('board', X, -ZZ, Y, np.ones_like(X, bool), m, floor=-.35, uv=np.stack([u0 + (ZZ) / 5.2, v0 + (X - x) / 5.2], -1), attr={'tone': np.full(X.shape, rng.uniform(.50, 1.05))}); add(me)
        x += w
    mesh_ = mesh('under', [B(-22, -.3, 16), B(22, -.3, 16), B(22, -.3, -back), B(-22, -.3, -back)], [(0, 1, 2, 3)], mat('dark', (.004, .003, .002), .9)[0]); add(mesh_)
# ---- the toasted slices: relief, holes and seeds of the scan, crust round the edge, brown of the iron
def slices():
    P = SC + '/bread/FoodCrossSectionSet005_2K-JPG_'; op = np.asarray(Image.open(P + 'Opacity.jpg').convert('L'), np.float32) / 255; dp = np.asarray(Image.open(P + 'Displacement.jpg').convert('L'), np.float32) / 255; box = [(200, 1048, 824, 2016), (208, 40, 896, 1000), (1144, 24, 1856, 992), (1144, 1048, 1800, 2016)]
    m, n, l, p = mat('toast', rough=.8); uv = n.new('ShaderNodeUVMap'); d, g = img(n, P + 'Color.jpg'), img(n, P + 'NormalGL.jpg', 1); [l.new(uv.outputs[0], t.inputs[0]) for t in (d, g)]
    ed = n.new('ShaderNodeAttribute'); ed.attribute_name = 'edge'; br = n.new('ShaderNodeAttribute'); br.attribute_name = 'brown'; oi = n.new('ShaderNodeObjectInfo'); tc = n.new('ShaderNodeTexCoord'); ad = n.new('ShaderNodeVectorMath'); l.new(tc.outputs['Object'], ad.inputs[0]); l.new(oi.outputs['Location'], ad.inputs[1])
    no = noise(n, l, 2.6, 8, ad.outputs[0]); s = n.new('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; l.new(no, s.inputs[0]); s.inputs[1].default_value = 1.5; s.inputs[2].default_value = -.62; t = n.new('ShaderNodeMath'); t.use_clamp = True; l.new(s.outputs[0], t.inputs[0]); l.new(br.outputs['Fac'], t.inputs[1])
    c = mix(n, l, ramp(n, l, t.outputs[0], .05, .95, (0, 0, 0), (1, 1, 1)), mix(n, l, 1., d.outputs[0], (1.0, .86, .66), 'MULTIPLY'), mix(n, l, 1., d.outputs[0], (.30, .125, .045), 'MULTIPLY')); cr = mix(n, l, no, (.30, .115, .028), (.075, .024, .007)); c = mix(n, l, ed.outputs['Fac'], c, cr); l.new(c, p.inputs['Base Color'])
    nm = n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .9; l.new(g.outputs[0], nm.inputs[1]); bump(n, l, p, noise(n, l, 60, 5, ad.outputs[0]), .35, .012, nm.outputs[0]); p.inputs['Subsurface Weight'].default_value = .06; p.inputs['Subsurface Radius'].default_value = (.08, .04, .015)
    M, OUT, SLAB = [], [], []
    for y0, x0, y1, x1 in box:
        st = 4 if K > .8 else 7; y0 -= 24; x0 -= 24; y1 += 24; x1 += 24; o = op[y0:y1:st, x0:x1:st] > .5; o = ND.binary_opening(o, iterations=2); la, k = ND.label(o); o = la == 1 + np.argmax(ND.sum(o, la, range(1, k + 1))); o = ND.binary_fill_holes(o); h, w = o.shape; q = ND.gaussian_filter(dp[y0:y1:st, x0:x1:st], .6); hi = ND.gaussian_filter(q, 26); f = 2 * H / (np.ptp(np.nonzero(o)[1]) + 1); fy = min(1.42 / (np.ptp(np.nonzero(o)[0]) + 1), f * 1.34)
        yy, xx = np.mgrid[0:h, 0:w]; cy, cx = [(np.min(v) + np.max(v)) / 2 for v in np.nonzero(o)]; X, Z = (xx - cx) * f, (yy - cy) * fy; D = ND.distance_transform_edt(o) * f; e = np.clip(1 - D / .075, 0, 1); Y = TOP + np.clip(q - hi, -.30, .10) * .34 + .012 * e - .085 * np.clip(1 - D / .05, 0, 1) ** 2 - .018 * np.clip(1 - np.hypot(X, Z) / .6, 0, 1)
        an = np.arange(26) / 26 * 2 * math.pi; rr = np.arange(0, 1.2, .01); OUT.append([(lambda r: (r * math.cos(t), r * math.sin(t)))(max(q for q in rr if o[min(h - 1, max(0, int(cy + q * math.sin(t) / fy))), min(w - 1, max(0, int(cx + q * math.cos(t) / f)))]) - .02) for t in an])   # the outline for the live shadows
        g2 = np.clip(1 - np.abs((X + .35 * Z + .09) / .30 % 1 - .5) / .20, 0, 1) * .42; brown = .30 + g2 + .50 * np.clip(1 - D / .20, 0, 1); M.append(field('slice', X, Z, Y, o, m, floor=.005, uv=np.stack([(x0 + xx * st) / 2048, 1 - (y0 + yy * st) / 2048], -1), attr={'edge': np.clip(1 - D / .045, 0, 1) ** 1.3, 'brown': brown}))
    for i in range(1, 17):
        x, z, a = ring(i); a += rng.uniform(-.06, .06); s = 1 if (i * 5) % 3 else -1; add(M[(i * 7) % 4], (x, 0, z), a, (s, 1, 1)); SLAB.append([[round(x + u * s * math.cos(a) + v * math.sin(a), 2), round(z - u * s * math.sin(a) + v * math.cos(a), 2)] for u, v in OUT[(i * 7) % 4]])
    json.dump(SLAB, open(f'{W}/{LY}-slabs.json', 'w'))
    return m
# ---- the griddle
def griddle():
    m, n, l, p = mat('iron', rough=.42, Specular_IOR_Level=.16); q = geo(n); a, b = noise(n, l, 1.3, 7, q), noise(n, l, 45, 4, q); wv = n.new('ShaderNodeSeparateXYZ'); l.new(q, wv.inputs[0]); hi = n.new('ShaderNodeMapRange'); hi.inputs[1].default_value = .062; hi.inputs[2].default_value = .10; l.new(wv.outputs[2], hi.inputs[0]); c = ramp(n, l, a, .35, .72, (.0045, .0045, .005), (.013, .009, .007)); wr = n.new('ShaderNodeMath'); wr.operation = 'MULTIPLY'; l.new(hi.outputs[0], wr.inputs[0]); l.new(ramp(n, l, a, .45, .62, (.06,) * 3, (.62,) * 3), wr.inputs[1]); l.new(mix(n, l, wr.outputs[0], c, (.11, .10, .09)), p.inputs['Base Color'])
    mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .42; mr.inputs[4].default_value = .80; l.new(b, mr.inputs[0]); l.new(mr.outputs[0], p.inputs['Roughness']); bump(n, l, p, noise(n, l, 34, 6, q), .8, .014)
    ax, az = RX - (1.95 if wide else 1.42), RZ - (1.45 if wide else 1.95); st = .014 if K > .8 else .028; X, Z = np.meshgrid(np.arange(-ax - .02, ax + .02, st), np.arange(-az - .02, az + .02, st)); e = 3.6; k = (np.abs(X / ax) ** e + np.abs(Z / az) ** e) ** (1 / e); o = (k - 1) * min(ax, az) * (.9 + .1 * k)
    ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); Y = .035 + .135 * ss(-.20, -.10, o) - .10 * np.clip((o + .05) / .05, 0, 1) ** 2; u = np.abs(((Z if not wide else X) / .36) % 1 - .5) * .36; Y = np.maximum(Y, .035 + .062 * np.sqrt(np.clip(1 - (u / .062) ** 2, 0, 1)) * ss(-.24, -.34, o)); add(field('pan', X, Z, Y, o < 0, m))
    for s in (-1, 1):
        cu = bpy.data.curves.new('loop', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .058; cu.bevel_resolution = 6; cu.materials.append(m); P = cu.splines.new('BEZIER'); pts = [(-.62, .10, -.05), (-.44, .15, .30), (.44, .15, .30), (.62, .10, -.05)]; P.bezier_points.add(3)
        for bp, (x, y, z) in zip(P.bezier_points, pts): x, z = (x, (az - .03 + z) * s) if not wide else ((ax - .03 + z) * s, x); bp.co = B(x, y, z); bp.handle_left_type = bp.handle_right_type = 'AUTO'
        col.objects.link(bpy.data.objects.new('loop', cu))
# ---- signs, straws, flag, crumbs, spills
def bev(o, w, s=3): b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = s; return o
def cube(name, sx, sy, sz, m): return mesh(name, [(a * sx, b * sy, c * sz) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, smooth=True)
def things(toast):
    def enamel(name, c, chip):
        m, n, l, p = mat(name, c, .22, Coat_Weight=1., Coat_Roughness=.06); q = geo(n); l.new(mix(n, l, ramp(n, l, noise(n, l, 7, 5, q), chip, chip + .02, (0,) * 3, (1,) * 3), c, (.035, .018, .012)), p.inputs['Base Color']); bump(n, l, p, noise(n, l, 9, 2, q), .10, .02); return m
    white, blue, w2 = enamel('white', (.76, .70, .56), .80), enamel('blue', (.020, .055, .13), .68), mat('peg', (.12, .055, .02), .6)[0]; A, D, E = cube('rim', .285, .215, .020, blue), cube('face', .248, .178, .020, white), cube('peg', .05, .05, .09, w2)
    for x, z in J['tags']: r = rng.uniform(-.05, .05); bev(add(A, (x, .165, z), r, rx=.60), .018); bev(add(D, (x, .176, z + .008), r, rx=.60), .012); add(E, (x, .09, z - .08))
    gx, gz, _ = ring(16.5); zz = gz - .92; stripe, n, l, p = mat('stripe', rough=.55); t = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); l.new(t.outputs['Object'], s.inputs[0]); at = n.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; l.new(s.outputs[1], at.inputs[0]); l.new(s.outputs[0], at.inputs[1]); a1 = n.new('ShaderNodeMath'); a1.operation = 'MULTIPLY_ADD'; l.new(s.outputs[2], a1.inputs[0]); a1.inputs[1].default_value = 4.2 * 2 * math.pi; l.new(at.outputs[0], a1.inputs[2]); si = n.new('ShaderNodeMath'); si.operation = 'SINE'; l.new(a1.outputs[0], si.inputs[0]); l.new(ramp(n, l, si.outputs[0], .0, .06, (.80, .72, .58), (.42, .015, .012)), p.inputs['Base Color'])
    an = np.linspace(0, 2 * math.pi, 25)[:-1]; V = [(.062 * math.cos(a), .062 * math.sin(a), h) for h in (0, 1.28) for a in an]; straw = mesh('straw', V, [(i, (i + 1) % 24, 24 + (i + 1) % 24, 24 + i) for i in range(24)], stripe)
    [add(straw, (s * 1.75, 0, zz)) for s in (-1, 1)]
    ck = [mat('ck0', (.80, .73, .60), .8, Sheen_Weight=.4)[0], mat('ck1', (.018, .014, .012), .8, Sheen_Weight=.4)[0]]
    def cloth(name, X, Y, Z, cell):   # squares in two materials
        n, w = X.shape; me = mesh(name, np.stack([X, -Z, Y], -1).reshape(-1, 3), [(i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j) for i in range(n - 1) for j in range(w - 1)], ck[0]); me.materials.append(ck[1]); me.polygons.foreach_set('material_index', [int((i // cell + j // cell) % 2) for i in range(n - 1) for j in range(w - 1)]); o = add(me); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .02; return o
    u, v = np.meshgrid(np.linspace(-1.75, 1.75, 169), np.linspace(-.24, .24, 25)); cloth('flag', u, 1.03 - .20 * (1 - (u / 1.75) ** 2) + v, zz + .05 * np.sin(u * 5) + .035 * np.sin(u * 11 + 1 + v * 3) - v * .1, 8)
    u, v = np.meshgrid(np.linspace(-.135, .135, 17), np.linspace(-.86, .86, 105)); cloth('ribbon', gx + u, .015 + 0 * u + .010 * np.sin(v * 9) * .5 + .012, gz + v, 8)
    C0 = [mesh('crumb', [Vector(v) * 1 for v in (lambda q: (q / np.linalg.norm(q, axis=1, keepdims=True) * rng.uniform(.65, 1.25, (len(q), 1))).tolist())(rng.normal(size=(26, 3)))], [], toast, smooth=False) for _ in range(5)]
    import bmesh
    for me in C0: b = bmesh.new(); [b.verts.new(v.co) for v in me.vertices]; bmesh.ops.convex_hull(b, input=b.verts); b.to_mesh(me); b.free(); t = me.attributes.new('edge', 'FLOAT', 'POINT'); t.data.foreach_set('value', [.55] * len(me.vertices))
    SL = [ring(i) for i in range(1, 17)]; pan = (RX - (1.95 if wide else 1.42) + .06, RZ - (1.45 if wide else 1.95) + .06)
    for i in range(420):
        s = SL[rng.integers(16)]; a, r = rng.random() * 6.283, .80 + abs(rng.normal()) * .28; x, z = s[0] + math.cos(a) * r, s[1] + math.sin(a) * r
        if any(math.hypot(x - q[0], z - q[1]) < .84 for q in SL) or any(math.hypot(x - q[0], z - q[1]) < .36 for q in J['tags']) or abs(x / pan[0]) ** 3.6 + abs(z / pan[1]) ** 3.6 < 1: continue
        k = .008 + .036 * rng.random() ** 4; add(C0[i % 5], (x, k * .55, z), a, (k, k * 1.2, k * .8))
    def pool(name, x, z, r, h, m, seed, sx=1.3):   # a spill with a thick rounded rim
        X, Z = np.meshgrid(np.linspace(-1.6 * r * sx, 1.6 * r * sx, 150), np.linspace(-1.6 * r, 1.6 * r, 130)); a = np.arctan2(Z, X / sx); e = np.hypot(X / sx, Z); g = np.random.default_rng(seed); R = r * (1 + sum(g.uniform(.05, .13) * np.sin(k * a + g.uniform(0, 6)) for k in (1, 2, 3, 5))); t = np.clip((R - e) / (.42 * r), 0, 1); add(field(name, X, Z, h * np.sqrt(1 - (1 - t) ** 2) + .004, e < R, m), (x, 0, z))
    sy, n, l, p = mat('syrup', (.085, .020, .0025), .08, Coat_Weight=1., Coat_Roughness=.03, Subsurface_Weight=.12); p.inputs['Subsurface Radius'].default_value = (.35, .09, .01); ba = mat('batter', (.72, .52, .27), .30, Coat_Weight=.5, Subsurface_Weight=.3)[0]; f = RZ + (1.55 if wide else 1.72)
    for a in ([(5.2, f - .55, .30, .05, sy, 3), (4.55, f - .35, .09, .03, sy, 4), (-6.0, -2.9, .30, .06, ba, 6), (-5.6, -3.4, .08, .03, ba, 7)] if wide else [(-2.85, f, .50, .08, ba, 3), (-1.9, f - .1, .10, .04, ba, 8), (2.8, f, .46, .06, sy, 5), (1.95, f - .05, .11, .04, sy, 6)]): pool('spill', *a)
# ---- lamps, as in trace.h
def lamps():
    ex = bpy.data.collections.new('nogobo')
    def sun(d, half, c, block=False): L = bpy.data.lights.new('s', 'SUN'); L.energy = math.pi * max(c); L.color = [v / max(c) for v in c]; L.angle = 2 * half; o = bpy.data.objects.new('s', L); o.matrix_world = Vector(B(*d)).to_track_quat('Z', 'Y').to_matrix().to_4x4(); col.objects.link(o); (None if block else setattr(o.light_linking, 'blocker_collection', ex)); return o
    if LT == 'sun':
        c = np.array((1., .64, .34)) * 4.4; sun(SUN, .030, c * .93, True); sun(SUN, .030, c * .07); hh = 5.; px, pz = (7., 5.3) if wide else (4.6, 7.2); a = np.linspace(0, 2 * math.pi, 97)[:-1]; w = 1.02 + .07 * np.sin(3 * a + 1) + .05 * np.sin(5 * a); of = SUN * (hh / SUN[1]); V = [B(of[0] + px * k * r * math.cos(t), hh, of[2] + .25 + pz * k * r * math.sin(t)) for k in (1, 6) for t, r in zip(a, w if k == 1 else np.ones(96))]; F = [(i, (i + 1) % 96, 96 + (i + 1) % 96, 96 + i) for i in range(96)]
        for z0 in (pz * .66, -pz * .98): k = len(V); V += [B(of[0] + x, hh, of[2] + .30 * x + z0 + s) for x, s in ((-9, -.16), (9, -.16), (9, .16), (-9, .16))]; F.append((k, k + 1, k + 2, k + 3))
        g = add(mesh('gobo', V, F, mat('black', (0, 0, 0), 1)[0], smooth=False)); g.visible_camera = g.visible_diffuse = g.visible_glossy = g.visible_transmission = False; ex.objects.link(g); ex.collection_objects[0].light_linking.link_state = 'EXCLUDE'
    unit = lambda *v: np.array(v) / np.linalg.norm(v); sun(unit(.62, .60, -.50), .30, np.array((.40, .62, 1.)) * .28); sun(unit(-.30, .42, -.86), .17, np.array((1., .55, .24)) * .75); sun(unit(.35, .62, .75), .45, np.array((1., .72, .50)) * .23)
    d = unit(-.62, .70, .42); m = bpy.data.materials.new('pane'); m.use_nodes = True; n = m.node_tree.nodes; e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .88, .70, 1); e.inputs[1].default_value = 9; m.node_tree.links.new(e.outputs[0], n['Material Output'].inputs[0]); R = Vector(B(*d)).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    for u in (-.21, .21):   # the tall window with its bars: only shiny things see it
        for v in (-.41, 0, .41): o = bpy.data.objects.new('pane', mesh('pane', [(u * 20 + a * 3.6, v * 20 + b * 3.8, 20) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], m, smooth=False)); o.matrix_world = R; col.objects.link(o); o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.062, .058, .066, 1); bg.inputs[1].default_value = 1.; w.cycles.sampling_method = 'NONE'
def lens():
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); col.objects.link(o); sc.camera = o; y, z = B(*C['y']), B(*C['z']); o.matrix_world = Matrix(((1, y[0], z[0], 0), (0, y[1], z[1], B(*C['o'])[1]), (0, y[2], z[2], B(*C['o'])[2]), (0, 0, 0, 1))); w, h = C['w'], C['h']; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = C['f'] / w * 36; c.shift_x = (w / 2 - C['cx']) / w; c.shift_y = (C['cy'] - h / 2) / w; c.clip_end = 200; c.dof.use_dof = True; c.dof.focus_distance = math.dist((0, 0, 0), C['o']) - .4; c.dof.aperture_fstop = c.lens / 1000 / (2 * .035) if False else (c.lens / 36 * 36 / 1000) / .070 * 1.
    sc.render.resolution_x, sc.render.resolution_y = round(w * K), round(h * K)
# RUN (props.py takes everything above this line)
boards(); toast = slices(); os.environ.get('SLABS') and sys.exit(); griddle(); things(toast); lamps(); lens()
r = sc.render; r.engine = 'CYCLES'; y = sc.cycles; y.device = 'CPU'; y.samples = SPP; y.use_adaptive_sampling = True; y.adaptive_threshold = .03; y.use_denoising = True; y.max_bounces = 5; y.diffuse_bounces = 3; y.glossy_bounces = 3; y.transmission_bounces = 3; y.sample_clamp_indirect = 4; y.sample_clamp_direct = 12; y.caustics_reflective = y.caustics_refractive = False; r.film_transparent = True; r.use_persistent_data = False
if len(sys.argv) > 7: r.threads_mode = 'FIXED'; r.threads = int(sys.argv[7])
sc.view_layers[0].use_pass_z = True; f = f'{W}/{LY}-{LT}.exr'; s = r.image_settings
try: s.media_type = 'MULTI_LAYER_IMAGE'
except Exception: pass
s.file_format = 'OPEN_EXR_MULTILAYER'; s.color_depth = '32'; r.filepath = f; bpy.ops.render.render(write_still=True)
import OpenEXR; ch = {k: v for q in OpenEXR.File(f, separate_channels=True).parts for k, v in q.channels.items()}; g = lambda q: next(v.pixels for k, v in ch.items() if k.endswith(q)); rgb = np.stack([g('Combined.' + q) for q in 'RGB'], -1).astype(np.float32); al = g('Combined.A').astype(np.float32); z = next(v.pixels for k, v in ch.items() if '.Depth.' in k or k.endswith('.Z') and 'Depth' in k).astype(np.float32); hh, ww = al.shape
b = open(f'{W}/room/{LY}-{LT}.raw', 'rb'); rw, rh = np.frombuffer(b.read(8), np.int32); room = np.frombuffer(b.read(), np.float32).reshape(rh, rw, 11); fit = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((ww, hh), Image.BICUBIC)); out = np.zeros((hh, ww, 11), np.float32); rm = np.stack([fit(ND.median_filter(room[..., i], 5)) for i in range(3)], -1)
out[..., :3] = rgb * 1.38 + rm * (1 - al)[..., None]; out[..., 3] = 1; out[..., 4:7] = .5; out[..., 10] = np.where(al > .5, np.minimum(z, 60), fit(room[..., 10])); print('light, Blender against bake', rgb[al > .9].mean(0), rm[al > .9].mean(0))
os.makedirs(f'{W}/set', exist_ok=True)
with open(f'{W}/set/{LY}-{LT}.raw', 'wb') as o: o.write(np.int32((ww, hh)).tobytes()); o.write(out.tobytes())
