"""Materials, small shapes and the six cars, for set.py and moment.py (Blender 5.3 as a module). 1 game unit = .05 m; game (x, y up, z) = Blender (x, -z, y)."""
import bpy, math, random, colorsys
from mathutils import Vector, Matrix
U = .05
SANS = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
hexc = lambda h: tuple((c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
V = lambda x, y, z: Vector((x * U, -z * U, y * U))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
class Nodes:
    """short hand for shader nodes: n('ShaderNodeMath', a, b, operation='ADD') -> its first output"""
    def __init__(s, mat): mat.use_nodes = True; s.t = mat.node_tree; s.bsdf = next(x for x in s.t.nodes if x.type == 'BSDF_PRINCIPLED'); s.out = next(x for x in s.t.nodes if x.type == 'OUTPUT_MATERIAL')
    def __call__(s, kind, *ins, out=0, **kw):
        n = s.t.nodes.new(kind); named = {k: v for k, v in kw.items() if not hasattr(n, k)}
        for k, v in kw.items():
            if k not in named: setattr(n, k, v)
        for i, v in list(enumerate(ins)) + list(named.items()): s.set(n.inputs[i.replace('_', ' ') if isinstance(i, str) else i], v)
        return n.outputs[out]
    def set(s, sock, v):
        if v is None: return
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: sock.default_value = v
    def p(s, **kw):
        for k, v in kw.items(): s.set(s.bsdf.inputs[k.replace('_', ' ')], v)
    def m(s, op, a, b=None, c=None, clamp=False): return s('ShaderNodeMath', a, b, c, operation=op, use_clamp=clamp)
    def mix(s, f, a, b): 
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; s.set(n.inputs[0], f); s.set(n.inputs[6], a); s.set(n.inputs[7], b); return n.outputs[2]
    def ramp(s, f, lo, hi, a=0., b=1.): return s('ShaderNodeMapRange', f, lo, hi, a, b, interpolation_type='SMOOTHSTEP')
    def noise(s, scale, detail=3, vec=None, rough=.5): return s('ShaderNodeTexNoise', Vector=vec, Scale=scale, Detail=detail, Roughness=rough)
    def bump(s, h, strength=.3, dist=.02): return s('ShaderNodeBump', Strength=strength, Distance=dist, Height=h)
MATS = {}
def mat(name, col='#888888', rough=.5, metal=0., emit=0., ecol=None, coat=0., wet=False):
    if name in MATS: return MATS[name]
    m = MATS[name] = bpy.data.materials.new(name); n = Nodes(m); c = hexc(col); n.p(Base_Color=c, Roughness=rough, Metallic=metal, Coat_Weight=coat, Coat_Roughness=.04)
    if emit: n.p(Emission_Color=hexc(ecol or col), Emission_Strength=emit)
    if wet: n.p(Roughness=n.ramp(n.noise(.35), .4, .6, .06, rough), Normal=n.bump(n.noise(9), .12))
    return m
def mesh(name, verts, faces, mats, idx=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces)
    for m in (mats if isinstance(mats, list) else [mats]): me.materials.append(m)
    if idx: me.polygons.foreach_set('material_index', idx)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.validate(); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
class Pile:
    """boxes, tubes and rings gathered in one mesh; coordinates in game units"""
    def __init__(s): s.v, s.f, s.i, s.m = [], [], [], []
    def mi(s, m):
        if m not in s.m: s.m.append(m)
        return s.m.index(m)
    def add(s, vs, fs, m): b = len(s.v); s.v += [V(*v) for v in vs]; s.f += [tuple(b + k for k in f) for f in fs]; s.i += [s.mi(m)] * len(fs)
    def box(s, x, y, z, a, h, b, m, rot=0):   # centre of the foot, size along x, height, size along z
        c, d = math.cos(rot), math.sin(rot); q = [(x + c * i * a / 2 - d * j * b / 2, z + d * i * a / 2 + c * j * b / 2) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        s.add([(u, y, w) for u, w in q] + [(u, y + h, w) for u, w in q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    def tube(s, a, b, r, m, n=8, r2=None):
        a, b = Vector(a), Vector(b); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); r2 = r if r2 is None else r2
        vs = [tuple(p + (u * math.cos(t) + w * math.sin(t)) * q) for p, q in ((a, r), (b, r2)) for t in (k * 2 * math.pi / n for k in range(n))]
        s.add(vs, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m)
    def lathe(s, prof, m, at=(0, 0, 0), axis='z', n=24):   # prof: (radius, along the axis)
        vs = []
        for r, h in prof:
            for k in range(n):
                t = k * 2 * math.pi / n; c, d = r * math.cos(t), r * math.sin(t); p = {'z': (c, d, h), 'y': (c, h, d), 'x': (h, c, d)}[axis]; vs.append(tuple(a + q for a, q in zip(at, p)))
        s.add(vs, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(prof) - 1) for k in range(n)], m)
    def build(s, name, smooth=False):
        o = mesh(name, s.v, s.f, s.m, s.i, smooth)
        if smooth:
            import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); o.data.set_sharp_from_angle(angle=.7)
        return o
def text(txt, size, m, loc, rot, depth=.02, font=SANS, name='txt'):
    c = bpy.data.curves.new(name, 'FONT'); c.body = txt; c.size = size; c.extrude = depth; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = next((f for f in bpy.data.fonts if f.filepath == font), None) or bpy.data.fonts.load(font); c.materials.append(m)
    o = bpy.data.objects.new(name, c); o.location = loc; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); return o

# ---------- the cars: bodies after the game's TEAM table (profile, height, wheels, helmet, second colour) ----------
TEAM = [dict(no='7', hex='#d83a3a', prof=[(-47, 5), (-38, 11), (-12, 14), (14, 12), (36, 8), (49, 3)], top=15, wheels=(-29, 27, 20, 10), hel='#fff6e0', two='#fff2d6', pipes=1),
        dict(no='3', hex='#2f7be0', prof=[(-45, 10), (-36, 16), (-6, 15), (24, 14), (42, 10), (49, 4)], top=14, wheels=(-28, 28, 21, 10), hel='#fff6e0', two='#fff2d6', pipes=1),
        dict(no='12', hex='#2ea86b', prof=[(-47, 14), (-30, 15), (-4, 12), (24, 7), (50, 2)], top=14, wheels=(-27, 24, 21, 11), hel='#f3b63f', two='#ffe08a', fin=1),
        dict(no='9', hex='#e8a824', prof=[(-44, 7), (-34, 13), (0, 14), (30, 13), (44, 11), (47, 9)], top=16, wheels=(-27, 28, 21, 11), hel='#e2452b', two='#7a2d1c', pipes=1, grille=1),
        dict(no='21', hex='#8a52d6', prof=[(-50, 3), (-26, 13), (6, 15), (30, 13), (46, 7), (50, 3)], top=14, wheels=(-28, 28, 21, 10), hel='#fff6e0', two='#f0dcff', fin=1),
        dict(no='5', hex='#59626e', prof=[(-43, 12), (-38, 15), (0, 15), (18, 12), (40, 11), (46, 8)], top=17, wheels=(-27, 27, 22, 12), hel='#ff9a4c', two='#ffb347', blower=1)]
def paint(name, col):
    if name in MATS: return MATS[name]
    m = MATS[name] = bpy.data.materials.new(name); n = Nodes(m); pos = n('ShaderNodeTexCoord', out=3); z = n('ShaderNodeSeparateXYZ', pos, out=2)
    dirt = n.m('MULTIPLY', n.ramp(n.noise(4.5, 6, pos, .65), .42, .62), n.ramp(z, .75, .2), clamp=True); chips = n.ramp(n.noise(17, 5, pos, .7), .64, .69)
    c = n.mix(chips, hexc(col), (.16, .15, .15, 1)); c = n.mix(n.m('MULTIPLY', dirt, .93), c, (.055, .036, .022, 1)); drops = n.ramp(n('ShaderNodeTexVoronoi', Vector=pos, Scale=26), .0, .34, 1, 0)
    n.p(Base_Color=c, Roughness=n.m('ADD', n.m('MULTIPLY', dirt, .4), .27), Coat_Weight=n.m('SUBTRACT', 1, dirt, clamp=True), Coat_Roughness=.05, Coat_Normal=n.bump(drops, .35, .01)); return m
def car(i, brake=False, lamps=True, live=False):
    """-> root (empty) with .body, .wheels = [rear pair, front left, front right]; nose along +x, wheels stand on 0"""
    T = TEAM[i]; W = T['wheels']; wr = W[3] * 1.0; P = T['prof']; body = Pile(); hexm = paint(f'paint{i}', T['hex']); two = paint(f'two{i}', T['two']); iron = mat('iron', '#9aa0a4', .28, .95); dark = mat('dark', '#0b0b0d', .45); rub = mat('tyre', '#0d0d0f', .52); chrome = mat('chrome', '#d8dcdf', .12, 1)
    def hull(x):
        k = 1
        while k < len(P) - 1 and P[k][0] < x: k += 1
        a, b = P[k - 1], P[k]; t = min(1, max(0, (x - a[0]) / (b[0] - a[0]))); e = t * t * (3 - 2 * t); w = a[1] + (b[1] - a[1]) * e; u = (x - P[0][0]) / (P[-1][0] - P[0][0])
        return max(1.4, w) * .86, (T['top'] - 1) * (.72 + u * .93 if u < .3 else 1 - ((u - .3) / .7) ** 1.7 * .5)
    n, k = (22, 14) if live else (56, 40); x0, x1 = P[0][0], P[-1][0]; low = 4.5; vs = []; fs = []
    for a in range(n + 1):
        u = a / n; x = x0 + (x1 - x0) * u; w, h = hull(x); cap = min(1, (1 - abs(2 * u - 1)) * 9) ** .5; cy = low + h * .5; w, h = w * (.35 + .65 * cap), h * (.35 + .65 * cap)
        for b in range(k):
            t = b / k * 2 * math.pi; c, d = math.cos(t), math.sin(t); q = 2 / 2.7; vs.append((x, cy + h * .5 * math.copysign(abs(d) ** q, d), w * math.copysign(abs(c) ** q, c)))
    st = lambda b: abs(((b + .5) / k * 4) - 1) < (.16 if live else .13)
    for a in range(n):
        for b in range(k): body.add([], [], hexm); body.f.append((a * k + b, a * k + (b + 1) % k, (a + 1) * k + (b + 1) % k, (a + 1) * k + b)); body.i.append(body.mi(two if st(b) else hexm))
    body.v += [V(*v) for v in vs]; body.f += [tuple(range(k)), tuple(range(n * k, n * k + k))]; body.i += [body.mi(iron), body.mi(dark if T.get('grille') else hexm)]
    top = lambda x: low + hull(x)[1]; c = top(-9); s = 14 if live else 32
    body.lathe([(12.5, -2.5), (12.2, 1.2), (10.6, 1.6), (9.8, -1)], dark, (-10, c, 0), 'y', s); body.lathe([(0, -.5), (10, -.4)], dark, (-10, c, 0), 'y', s)
    body.lathe([(8.2, -1), (9.2, 2.5), (8, 5.6), (3.6, 7.6), (3.2, 9)], mat(f'suit{i}', '#2b2a33', .8), (-12, c - 1, 0), 'y', s)
    body.lathe([(4.9 * math.cos(t) * 1.2, 12.6 + 6.1 * math.sin(t)) for t in (-1.2, -.8, -.4, 0, .4, .8, 1.2, 1.56)], paint(f'hel{i}', T['hel']), (-11.5, c, 0), 'y', s); body.box(-5.6, c + 11, 0, 2.6, 3.4, 9, mat('visor', '#101014', .06, .2, coat=1))
    if not live or 1:
        g = mat('screen', '#9fc4c8', .05); vs = []; q = 10
        for a in range(q + 1): t = -1.15 + 2.3 * a / q; vs += [(-8 + math.cos(t) * 11.6, c - .5, math.sin(t) * 10.4), (-11 + math.cos(t) * 11, c + 7.4, math.sin(t) * 9.4)]
        body.add(vs, [(2 * a, 2 * a + 2, 2 * a + 3, 2 * a + 1) for a in range(q)], g)
        if not live: Nodes(g).p(Transmission_Weight=.92, IOR=1.2)
    if T.get('pipes'):
        for d in (-1, 1):
            body.tube((-50, 12.6, d * 14.6), (6, 12, d * 14.2), 1.7, chrome, 10)
            for a in range(4): body.tube((-2 + a * 6, 12.2, d * 14.2), (2 + a * 6, 13.6, d * 9.5), 1.2, chrome, 8)
    if T.get('fin'): body.add([(x, y, z) for z in (-1, 1) for x, y in ((-46, top(-44) - 2), (-20, top(-24) - 1), (-29, top(-28) + 13), (-44, top(-44) + 15))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], two)
    if T.get('blower'):
        b = top(18); body.box(19, b - 3, 0, 20, 9, 13, iron)
        for a in range(4): body.tube((12 + a * 4.6, b + 6, 0), (12 + a * 4.6, b + 9, 0), 1.9, chrome, 10)
    for x in W[:2]:
        for d in (-1, 1):
            for dx, y in ((-5, 6), (5, 6), (0, 13)): body.tube((x + dx, y, 0), (x, wr + (y - 9) * .3, d * (W[2] - 2)), .75, iron, 6)
    tail, tw = x0 - .5, max(5, hull(x0 + 6)[0] - 1); lit = mat('tail_on' if brake else 'tail', '#ff1206', .3, emit=60 if brake else 14); head = mat('head', '#ffe9c4', .2, emit=55 if lamps else 2)
    for d in (-1, 1):
        body.tube((tail - 2.2, 13, d * tw * .7), (tail + 4, 13, d * tw * .7), 2.6, dark, 14); body.tube((tail - 2.6, 13, d * tw * .7), (tail - 2.1, 13, d * tw * .7), 2.1, lit, 14)
        body.lathe([(3.1, -4), (3.4, 0), (2.9, .6)], chrome, (36, 13, d * (hull(36)[0] + 3.2)), 'x', 14); body.lathe([(0, .7), (2.8, .5)], head, (36, 13, d * (hull(36)[0] + 3.2)), 'x', 14)
    root = bpy.data.objects.new(f'car{i}', None); bpy.context.scene.collection.objects.link(root); bo = body.build(f'body{i}', True); bo.parent = root; ws = []
    nx = -30 if T.get('blower') else 24
    pr = Pile(); prof = [((T['wheels'][3]) * r, z) for r, z in ((.5, -.42), (.62, -.5), (.92, -.5), (1, -.36), (1, .36), (.92, .5), (.62, .5), (.5, .42))]
    for side, (x, z) in enumerate(((W[0], 0), (W[1], -W[2]), (W[1], W[2]))):
        w = Pile()
        for zz in ((-W[2], W[2]) if side == 0 else (0,)):
            ww = 10 if side == 0 else 7.5; w.lathe([(r, q * ww) for r, q in prof], rub, (0, 0, zz), 'z', 16 if live else 48); w.lathe([(wr * .52, -.4 * ww), (wr * .52, .4 * ww)], iron, (0, 0, zz), 'z', 16 if live else 40); w.lathe([(2.4, -.55 * ww), (0, -.6 * ww)], chrome, (0, 0, zz), 'z', 8); w.lathe([(2.4, .55 * ww), (0, .6 * ww)], chrome, (0, 0, zz), 'z', 8)
            for a in range(8 if live else 24):
                t = a / (8 if live else 24) * 2 * math.pi
                for e in (-1, 1): w.tube((0, 0, zz + e * ww * .4), (math.cos(t) * wr * .54, math.sin(t) * wr * .54, zz + e * ww * .2), .55 if live else .28, chrome, 4)
        o = w.build(f'wheel{i}{side}', True); o.location = V(x, wr, z); o.parent = root; ws.append(o)
    # the number: a white disc that follows the bonnet
    for q, (r, m) in enumerate(((7.4, mat('plate', '#f4eee0', .4)),)):
        d = Pile(); y = top(nx); sl = math.atan2(top(nx + 5) - top(nx - 5), 10); d.v = [V(nx + math.cos(t) * r * .95, y + .5 + math.cos(t) * r * math.tan(sl) - abs(math.sin(t)) ** 2 * .6, math.sin(t) * r * .82) for t in (a / 28 * 2 * math.pi for a in range(28))]; d.f = [tuple(range(28))]; d.i = [0]; d.m = [m]; o = d.build(f'plate{i}'); o.parent = root
    t = text(T['no'], 10.5 * U, mat('ink', '#120d18', .5), V(nx, top(nx) + .85, 0), (0, -sl, -math.pi / 2), .003, name=f'no{i}'); t.rotation_euler = (Matrix.Rotation(-sl, 3, 'Y') @ Matrix.Rotation(-math.pi / 2, 3, 'Z')).to_euler(); t.parent = root
    root['r'] = wr * U; return dict(root=root, body=bo, wheels=ws, W=W, wr=wr, tail=(tail - 2.6, 13, tw * .7), head=(37, 13, hull(36)[0] + 3.2), half=W[2] + 5)
def cycles(sc, w, h, spp, bounces=6, clamp=6):
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = bounces; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 4; c.volume_bounces = 0; c.sample_clamp_indirect = clamp; c.caustics_reflective = c.caustics_refractive = False; c.blur_glossy = .5; c.use_light_tree = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100; sc.render.threads_mode = 'AUTO'; sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.exr_codec = 'ZIP'
