"""The map of the journey: a toy railway through a house at night, seen from above. All by code, nothing loaded.
<venv>/bin/python render.py tall|wide|loco|back-rug|back-books|back-sofa|back-kitchen <out.png> [pixels per unit, default 2] [samples, default 40]. World: 1 = 100 map units, x right, y away, z up."""
import bpy, json, math, os, random, sys, time
from mathutils import Vector, noise
kind, out = sys.argv[1], sys.argv[2]; RES = float(sys.argv[3]) if len(sys.argv) > 3 else 2; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 40
LOCO = kind == 'loco'; BACK = kind[5:] if kind.startswith('back-') else ''; P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'journey-place.json')))['tall' if LOCO else 'wide' if BACK else kind]; TALL = kind == 'tall'; random.seed(7)
W, H = P['w'], P['h']; EL = math.radians(54); SE, CE = math.sin(EL), math.cos(EL); R = random.uniform
g = lambda x, y: Vector((x / 100, -y / 100 / SE, 0))                      # map point -> floor
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = True; c.max_bounces = 4; c.sample_clamp_indirect = 4
sc.render.resolution_x = int(W * RES); sc.render.resolution_y = int(H * RES); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .62
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(W, H) / 100; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
mid = g(W / 2, H / 2); co.location = mid + Vector((0, -CE * 40, SE * 40)); co.rotation_euler = (math.pi / 2 - EL, 0, 0); cam.clip_end = 200

# ---- surfaces: two tones of noise, fine grain as bump, so nothing is one flat colour
def mat(n, a, b, ro=.7, scale=2., bump=.3, fine=30., stretch=None, em=None, metal=0, sheen=0, tex=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']; p.inputs['Metallic'].default_value = metal; p.inputs['Roughness'].default_value = ro
    if sheen: p.inputs['Sheen Weight'].default_value = sheen
    if em: p.inputs['Emission Color'].default_value = (*em[:3], 1); p.inputs['Emission Strength'].default_value = em[3]; return m
    ge = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch or (1, 1, 1); L.new(ge.outputs['Position'], mp.inputs['Vector'])
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 8; L.new(mp.outputs[0], t.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .34, .68; e[0].color, e[1].color = (*a, 1), (*b, 1); L.new(t.outputs[0], r.inputs[0]); col = r.outputs[0]
    if tex: col = tex(N, L, ge, col)
    L.new(col, p.inputs['Base Color']); f = N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = fine; f.inputs['Detail'].default_value = 6; L.new(mp.outputs[0], f.inputs['Vector'])
    u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .03; L.new(f.outputs[0], u.inputs['Height']); L.new(u.outputs[0], p.inputs['Normal']); return m
def mix(N, L, fac, a, b):
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(fac, x.inputs[0]) if not isinstance(fac, float) else setattr(x.inputs[0], 'default_value', fac)
    for s, v in ((x.inputs[6], a), (x.inputs[7], b)): L.new(v, s) if hasattr(v, 'links') else setattr(s, 'default_value', (*v, 1))
    return x.outputs[2]
def checks(b, size):
    def t(N, L, ge, col): k = N.new('ShaderNodeTexChecker'); k.inputs['Scale'].default_value = size; L.new(ge.outputs['Position'], k.inputs['Vector']); return mix(N, L, k.outputs['Fac'], col, b)
    return t
def planks(N, L, ge, col):   # floor boards: dark joints, every board its own tone
    k = N.new('ShaderNodeTexBrick'); k.inputs['Scale'].default_value = 1; k.inputs['Brick Width'].default_value = 4.2; k.inputs['Row Height'].default_value = .62; k.inputs['Mortar Size'].default_value = .014; k.inputs['Color1'].default_value = (.62, .62, .62, 1); k.inputs['Color2'].default_value = (1, 1, 1, 1); k.inputs['Mortar'].default_value = (.06, .05, .05, 1); L.new(ge.outputs['Position'], k.inputs['Vector'])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L.new(col, x.inputs[6]); L.new(k.outputs[0], x.inputs[7]); return x.outputs[2]
def woven(b, d):             # the rug: stripes and diamonds
    def t(N, L, ge, col):
        s = N.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Position'], s.inputs[0])
        def m(op, a, v=None):
            n = N.new('ShaderNodeMath'); n.operation = op; L.new(a, n.inputs[0]); (L.new(v, n.inputs[1]) if hasattr(v, 'links') else setattr(n.inputs[1], 'default_value', v)) if v is not None else None; return n.outputs[0]
        px, py = m('PINGPONG', s.outputs[0], .55), m('PINGPONG', s.outputs[1], .55); di = m('ADD', px, py); ring = m('LESS_THAN', m('PINGPONG', di, .26), .07); dot = m('LESS_THAN', di, .17)
        return mix(N, L, dot, mix(N, L, ring, col, b), d)
    return t
def stripes(N, L, ge, col): w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.1; L.new(ge.outputs['Position'], w.inputs['Vector']); r = N.new('ShaderNodeMath'); r.operation = 'GREATER_THAN'; r.inputs[1].default_value = .6; L.new(w.outputs['Fac'], r.inputs[0]); return mix(N, L, r.outputs[0], col, (.5, .05, .06))
wood = mat('floor', (.11, .05, .022), (.24, .12, .055), .42, 1.3, .16, 14, (.5, 5, 1), tex=planks); rugm = mat('rug', (.34, .035, .04), (.5, .075, .06), .95, 3, 1, 60, sheen=.6, tex=woven((.75, .52, .22), (.07, .13, .3)))
tile = mat('tile', (.62, .56, .44), (.78, .72, .6), .22, 1.2, .08, 9, tex=checks((.09, .2, .24), 1.35)); moss = mat('moss', (.045, .1, .025), (.13, .21, .05), .95, 6, 1, 40); leaf = [mat('leaf%d' % i, a, b, .9, 6, 1, 30) for i, (a, b) in enumerate((((.03, .09, .03), (.1, .2, .05)), ((.3, .1, .015), (.55, .22, .03)), ((.05, .11, .05), (.18, .26, .1))))]
gravel = mat('gravel', (.05, .045, .04), (.2, .18, .155), .9, 22, 1, 60); tie = mat('tie', (.05, .025, .012), (.13, .07, .035), .8, 8, .6); rail = mat('rail', (.35, .3, .24), (.6, .55, .48), .28, 6, .1, metal=.9)
paper = mat('paper', (.6, .5, .34), (.8, .72, .55), .85, 3, .8, 24, (1, 1, 26)); BOOK = [mat('book%d' % i, tuple(v * .6 for v in q), q, .5, 3, .35, 50) for i, q in enumerate(((.42, .05, .05), (.05, .15, .35), (.06, .24, .14), (.5, .27, .04), (.22, .07, .24), (.05, .25, .3)))]
gold = mat('gold', (.6, .36, .08), (.85, .58, .2), .3, 8, .1, metal=.8); sofa = mat('sofa', (.035, .11, .13), (.06, .19, .2), .9, 2, .8, 55, sheen=.8); dark = mat('dark', (.02, .014, .01), (.06, .04, .025), .6, 4, .4)
sock = mat('sock', (.55, .5, .42), (.75, .7, .6), .95, 5, 1, 50, tex=stripes)
dust = mat('dust', (.2, .19, .2), (.4, .38, .37), 1, 9, 1, 40); china = mat('china', (.7, .68, .62), (.88, .86, .8), .15, 2, .04); red = mat('red', (.4, .02, .015), (.6, .05, .03), .2, 2, .06); teal = mat('teal', (.02, .2, .22), (.05, .34, .36), .22, 2, .06); green = mat('green', (.015, .13, .07), (.04, .25, .13), .3, 5, .15)
cake = mat('cake', (.45, .22, .07), (.7, .42, .17), .9, 9, 1, 26); cream = mat('cream', (.8, .7, .55), (.95, .88, .74), .5, 4, .2, 12); steel = mat('steel', (.35, .36, .38), (.6, .6, .6), .25, 5, .05, metal=.9); cloth = mat('cloth', (.75, .68, .55), (.88, .82, .7), .9, 3, .5, 60, tex=checks((.55, .05, .06), 3.2))
wall = [mat('wall%d' % i, tuple(v * .7 for v in q), q, .8, 5, .4) for i, q in enumerate(((.55, .42, .3), (.5, .3, .26), (.34, .42, .44)))]; roof = [mat('roof%d' % i, tuple(v * .5 for v in q), q, .7, 6, .8, 20) for i, q in enumerate(((.42, .09, .06), (.09, .2, .28), (.1, .24, .13)))]
warm = mat('warm', 0, 0, em=(1, .55, .2, 9)); bulb = mat('bulb', 0, 0, em=(1, .66, .32, 26)); ember = mat('ember', 0, 0, em=(1, .3, .06, 5))

# ---- shapes
def link(me, m, loc=(0, 0, 0), rz=0, bevel=0, smooth=False, sub=0):
    o = bpy.data.objects.new(me.name, me); [me.materials.append(x) for x in (m if isinstance(m, list) else [m])]; o.location = loc; o.rotation_euler[2] = rz; sc.collection.objects.link(o)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if smooth or bevel: [setattr(p, 'use_smooth', True) for p in me.polygons]
    return o
def mesh(v, f, m, **k): me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f); me.update(); return link(me, m, **k)
def box(m, at, sx, sy, sz, rz=0, bevel=.02): x, y, z = sx / 2, sy / 2, sz; return mesh([(a, b, d) for d in (0, z) for a, b in ((-x, -y), (x, -y), (x, y), (-x, y))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, loc=at, rz=rz, bevel=bevel)
def lathe(m, at, prof, n=40, scale=1, tilt=None):   # round things: profile (radius, height)
    v, f = [], []
    for r_, z in prof: v += [(r_ * math.cos(2 * math.pi * i / n) * scale, r_ * math.sin(2 * math.pi * i / n) * scale, z * scale) for i in range(n)]
    for k in range(len(prof) - 1): f += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    f += [tuple(range(n))[::-1], tuple(range((len(prof) - 1) * n, len(prof) * n))]; o = mesh(v, f, m, loc=at, smooth=True)
    if tilt: o.rotation_euler = tilt
    return o
def blob(m, at, r_, rough=.25, sq=1., n=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1, location=at); o = bpy.context.object; s = R(0, 99); o.data.materials.append(m)
    for q in o.data.vertices: d = 1 + rough * noise.noise(q.co * 2.4 + Vector((s, 0, 0))) + rough * .6 * noise.noise(q.co * 6 + Vector((0, s, 0))); q.co = Vector((q.co.x * d * r_, q.co.y * d * r_, max(-.3, q.co.z) * d * r_ * sq))
    return o
def tube(m, pts, r_, closed=False):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r_; cu.bevel_resolution = 3; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = closed
    for a, p in zip(s.points, pts): a.co = (*p, 1)
    cu.materials.append(m); o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); return o
def light(at, e, col=(1, .62, .3), size=.12): L = bpy.data.lights.new('l', 'POINT'); L.energy = e; L.color = col; L.shadow_soft_size = size; o = bpy.data.objects.new('l', L); o.location = at; sc.collection.objects.link(o)

if LOCO:   # my piece: the little engine and an open car behind it, on clear ground
    def wheel(x, r_, y=-.2): o = lathe(red, (x, y, r_), [(r_, -.02), (r_, .02)], 24); o.rotation_euler[0] = math.pi / 2; o = lathe(gold, (x, y - .03, r_), [(r_ * .35, -.02), (r_ * .35, .02)], 16); o.rotation_euler[0] = math.pi / 2
    box(dark, (.1, 0, .1), 1.0, .3, .07); box(red, (.62, 0, .05), .07, .4, .12); o = lathe(green, (.12, 0, .33), [(.02, 0), (.15, .01), (.165, .1), (.165, .44), (.15, .46), (.02, .47)], 32); o.rotation_euler[1] = math.pi / 2
    [setattr(lathe(gold, (x, 0, .33), [(.17, 0), (.17, .025)], 32), 'rotation_euler', (0, math.pi / 2, 0)) for x in (.2, .4)]
    lathe(dark, (.48, 0, .47), [(.045, 0), (.04, .14), (.085, .24), (.09, .27), (.05, .27)], 20); lathe(gold, (.27, 0, .48), [(.055, 0), (.055, .05), (.0, .09)], 20); blob(bulb, (.63, 0, .36), .045, 0, 1, 2); light((.8, -.3, .5), 3)
    box(green, (-.12, 0, .13), .34, .36, .34); box(warm, (-.12, -.185, .3), .16, .02, .13, 0, 0); box(roof[0], (-.12, 0, .47), .44, .46, .04); [wheel(x, r_) for x, r_ in ((-.16, .11), (.12, .09), (.34, .09), (.52, .07))]
    box(dark, (-.66, 0, .1), .62, .3, .06); box(tie, (-.66, 0, .15), .62, .36, .03); box(red, (-.66, -.18, .15), .62, .03, .15); box(red, (-.66, .18, .15), .62, .03, .15); box(red, (-.96, 0, .15), .03, .36, .15); [wheel(x, .08) for x in (-.85, -.48)]
    sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 420, 300; cam.ortho_scale = 1.86; mid = Vector((-.14, 0, .3)); co.location = mid + Vector((0, -math.cos(.5) * 20, math.sin(.5) * 20)); co.rotation_euler = (math.pi / 2 - .5, 0, 0)
    W_ = bpy.data.worlds.new('w'); sc.world = W_; W_.use_nodes = True; W_.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .75, 1); W_.node_tree.nodes['Background'].inputs[1].default_value = .7; light((-1.2, -2.4, 3), 170, (1, .8, .6), .5)
    sc.render.filepath = out; bpy.ops.render.render(write_still=True); sys.exit()
# ---- the line: the same curve as gx-journey.js
S = [P['start']] + P['stops']; path = []
end = P['stops'][-1]; pts = S
for i in range(len(pts) - 1):
    a, b, c_, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]; b1 = [b[k] + (c_[k] - a[k]) / 6 for k in (0, 1)]; b2 = [c_[k] - (d[k] - b[k]) / 6 for k in (0, 1)]
    for j in range(40): t = j / 40; path.append([(1 - t) ** 3 * b[k] + 3 * (1 - t) ** 2 * t * b1[k] + 3 * (1 - t) * t * t * b2[k] + t ** 3 * c_[k] for k in (0, 1)])
path.append(end); line = [g(*q) for q in path]
def along(step):
    d, k, o = 0, 0, []
    for i in range(len(line) - 1):
        v = line[i + 1] - line[i]; L = v.length
        while k * step <= d + L: o.append((line[i] + v * ((k * step - d) / L), v.normalized())); k += 1
        d += L
    return o
def far(x, y): return min((x - q[0]) ** 2 + (y - q[1]) ** 2 for q in path) ** .5
Z = .05; ribbon = along(.08); v, f = [], []
for i, (p, t) in enumerate(ribbon):
    n = Vector((-t.y, t.x, 0)); v += [p + n * (s * (.26 if abs(s) == 1 else .19) + .02 * noise.noise(p * 5 + n * s)) + Vector((0, 0, Z * (abs(s) < 1))) for s in (-1, -.98, .98, 1)]
    if i: k = 4 * i; f += [(k - 4 + j, k - 3 + j, k + 1 + j, k + j) for j in range(3)]
mesh(v, f, gravel, smooth=True); w2 = .105
for p, t in along(.115): box(tie, p + Vector((0, 0, Z)), .36, .055, .035, math.atan2(t.y, t.x) + math.pi / 2, .008)
fine = along(.05)
for s in (-1, 1): tube(rail, [p + Vector((-t.y, t.x, 0)) * s * w2 + Vector((0, 0, Z + .055)) for p, t in fine], .018)

# ---- the four rooms. A region is a stretch of the line: along the height on a phone, along the width on a laptop
def spot(u, v):   # u 0..1 along the journey, v 0..1 across
    return (v * W, H - u * H) if TALL else (u * W, H - v * H)
def quad(m, u0, u1, z, v0=-.3, v1=1.3): a, b = spot(u0, v0), spot(u1, v1); x0, x1 = sorted((a[0], b[0])); y0, y1 = sorted((a[1], b[1])); p, q = g(x0, y1), g(x1, y0); return mesh([(p.x, p.y, z), (q.x, p.y, z), (q.x, q.y, z), (p.x, q.y, z)], [(0, 1, 2, 3)], m)
E = [(a + b) / 2 for a, b in zip([(H - s[1]) / H if TALL else s[0] / W for s in P['stops']], [(H - s[1]) / H if TALL else s[0] / W for s in P['stops']][1:])]; e1, e2, e3 = E[4], E[9], E[14]
quad(wood, -.4, 1.4, -.02, -.6, 1.6); quad(tile, e3, 1.4, 0, -.6, 1.6)
a, b = spot(-.03, .03 if TALL else .1), spot(e1 - .012, .97 if TALL else .93); x0, x1 = sorted((a[0], b[0])); y0, y1 = sorted((a[1], b[1])); p, q = g(x0, y1), g(x1, y0)
rug = box(rugm, ((p.x + q.x) / 2, (p.y + q.y) / 2, -.015), q.x - p.x, q.y - p.y, .05, 0, .03)
edge = [(p.x + i * .09, q.y, 0, 1) for i in range(int((q.x - p.x) / .09))] if TALL else [(q.x, p.y + i * .09, 1, 0) for i in range(int((q.y - p.y) / .09))]
for x, y, dx, dy in edge: tube(cream, [(x, y, .03), (x + dx * .12 + R(-.02, .02), y + dy * .12 + R(-.02, .02), .02), (x + dx * .24 + R(-.04, .04), y + dy * .24 + R(-.04, .04), 0)], .016)

busy = [(s[0], s[1], 47) for s in P['stops']] + [(b_[0], b_[1] - 45, 62) for b_ in P['boss'].values()] + [(P['table'][0], P['table'][1], 120)]
def free(x, y, r_, up=0):   # keeps stops, bosses and the line in sight; up: how far a high thing reaches up the picture
    return all(far(x, y - k) > r_ + 24 for k in ((0, up) if up else (0,))) and all((x - a) ** 2 + (y - k - b) ** 2 > (r_ + d) ** 2 for a, b, d in busy for k in (0, up / 2, up))
def places(u0, u1, r_, up, n, tries=900, own=True, margin=0):
    o = []
    for _ in range(tries):
        x, y = spot(R(u0, u1), R(0, 1))
        if margin <= x <= W - margin and free(x, y, r_, up): o.append((x, y)); own and busy.append((x, y - up / 2, r_))
        if len(o) == n: break
    return o
K = 1 if TALL else 1.12
def book(x, y, z, sx, sy, sz, rz, m):
    p = g(x, y); p.z = z; o = box(paper, p + Vector((0, 0, sz * .12)), sx * .95, sy * .92, sz * .76, rz, .01); [box(m, p + Vector((0, 0, h)), sx, sy, sz * .12, rz, .02) for h in (0, sz * .88)]
    d = Vector((-math.cos(rz), -math.sin(rz), 0)) * sx * .5; box(m, p + d, sz * .14, sy, sz, rz, .03); f = Vector((-math.sin(rz), math.cos(rz), 0))
    for s in (-.36, .36): box(gold, p + d * 1.02 + f * sy * s, sz * .17, .035, sz * 1.01, rz, 0)
def house(x, y, s, rz):
    p = g(x, y); w, d, h = .5 * s, .42 * s, .3 * s; box(random.choice(wall), p, w, d, h, rz, .01); M = random.choice(roof); a, b, t = w / 2 + .05, d / 2 + .06, h + .26 * s
    mesh([(-a, -b, h), (a, -b, h), (a, 0, t), (-a, 0, t), (-a, b, h), (a, b, h), (-a, -b, h - .03), (a, -b, h - .03)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2), (6, 7, 1, 0)], M, loc=p, rz=rz)
    for sx in (-.27, .02, .27): box(warm if sx else dark, p + Vector((math.cos(rz) * sx * w * 1.1 + math.sin(rz) * d / 2, math.sin(rz) * sx * w * 1.1 - math.cos(rz) * d / 2, h * (.3 if sx else 0))), .1 * s, .02, (.13 if sx else .19) * s, rz, 0)
    q = p + Vector((math.cos(rz) * w * .25, math.sin(rz) * w * .25, h)); box(wall[1], q, .08 * s, .08 * s, .27 * s, rz, .005)
def tree(x, y, s):
    p = g(x, y); m = random.choice(leaf); lathe(tie, p, [(.035, 0), (.025, .25)], 8, s); [blob(m, p + Vector((R(-.09, .09) * s, R(-.09, .09) * s, (.26 + .1 * k) * s)), (.17 - .03 * k) * s, .5) for k in range(3)]
def fir(x, y, s):
    p = g(x, y); [blob(leaf[2 if k % 2 else 0], p + Vector((0, 0, (.1 + k * .13) * s)), (.2 - .042 * k) * s, .55, .75) for k in range(5)]
def lamp(x, y, s=1): p = g(x, y); lathe(dark, p, [(.05, 0), (.045, .03), (.014, .05), (.012, .5), (.05, .51), (.05, .53)], 12, s); blob(bulb, p + Vector((0, 0, .57 * s)), .045 * s, 0, 1, 2); light(p + Vector((0, 0, .66 * s)), 11)
def grass(x, y, r_): o = blob(moss, g(x, y), r_ / 100, .45, .16)
# region 1: a village of toys on the rug, two slippers, blocks
for x, y in places(0, e1 - .02, 40 * K, 45, 9 if TALL else 9, margin=20): grass(x, y, 52 * K); house(x - 6, y, K, R(-.4, .4)); tree(x + 30 * K, y + 14, K); fir(x - 34 * K, y - 8, K)
def slipper(x, y, rz):
    p = g(x, y); o = blob(teal, p + Vector((0, 0, .1)), .42, .06, .55); o.scale = (.62, 1.35, 1); o.rotation_euler[2] = rz; q = blob(cream, p + Vector((math.sin(rz) * .3, -math.cos(rz) * .3, .2)), .27, .1, .5); q.scale = (.72, 1, 1); q.rotation_euler[2] = rz
for x, y in places(0, e1 - .02, 40, 10, 2, margin=36): slipper(x, y, R(-.6, .6))
for x, y in places(0, e1 - .01, 20, 20, 5, margin=20): box(random.choice(BOOK), g(x, y), .26, .26, .26, R(0, 1.5), .03)
# region 2: stacks of books, trees between them
for x, y in places(e1 + .012, e2 - .012, 44 * K, 56, 16, 4000, margin=6):
    z, rz = 0, R(-.5, .5)
    for k in range(random.choice((2, 3, 4))): sz = R(.13, .24); book(x, y, z, R(.75, .95) * K, R(.55, .7) * K, sz, rz + R(-.25, .25), random.choice(BOOK)); z += sz
    if random.random() < .5: q = g(x, y); q.z = z; lathe(china, q, [(.02, 0), (.13, .01), (.15, .16), (.13, .16), (.11, .03)], 24, K)
for x, y in places(e1 + .01, e2 - .01, 22, 30, 14, 1500): random.choice((tree, fir))(x, y, R(.7, 1.05) * K)
for x, y in places(e1 + .01, e2 - .01, 24, 0, 5, 700): book(x, y, 0, .5, .38, .09, R(0, 3), random.choice(BOOK))
# region 3: the sofa stands over it. Legs, valance, cushions at the edges; dust, a sock, coins and buttons in the dark
u0, u1 = e2 + .02, e3 - .015
def cushion(x, y, sx, sy, sz, z=0, rz=0, m=sofa): p = g(x, y); p.z = z; o = box(m, p, sx, sy, sz, rz, min(sx, sy, sz) * .32); return o
if TALL:
    for s in (0, 1):   # the two arms of the sofa left and right, the line runs between them
        X = -8 if not s else W + 8; ya, yb = spot(u0, 0)[1], spot(u1, 0)[1]; n = 5
        for k in range(n): cushion(X, ya + (yb - ya) * (k + .5) / n, .66, abs(ya - yb) / n / 100 / SE * .97, .62)
        for k in range(n + 1): lathe(gold, g(X + (30 if not s else -30), ya + (yb - ya) * k / n) + Vector((0, 0, 0)), [(.05, 0), (.09, .1), (.07, .2), (.1, .42)], 16)
else:
    xa, xb = spot(u0, 0)[0], spot(u1, 0)[0]
    for k in range(3): x = xa + (xb - xa) * (k + .5) / 3; cushion(x, 60, (xb - xa) / 300 * .97, 1.2, .55, .5); cushion(x, -30, (xb - xa) / 300 * .97, .7, 1.5, .5)
    cushion((xa + xb) / 2, 128, (xb - xa) / 100, .1, .32, .16)
    for x in (xa + 14, xb - 14): lathe(gold, g(x, 140), [(.06, 0), (.1, .14), (.08, .3), (.12, .5)], 16, 1.2)
for x, y in places(u0, u1, 34, 10, 2, margin=44):
    p, rz = g(x, y), R(-.8, .8); o = blob(sock, p + Vector((0, 0, .07)), .26, .16, .5); o.scale = (.75, 1.7, 1); o.rotation_euler[2] = rz; q = blob(sock, p + Vector((math.cos(rz) * .2 - math.sin(rz) * -.3, math.sin(rz) * .2 - math.cos(rz) * .3, .07)), .2, .16, .5); q.scale = (1.5, .9, 1); q.rotation_euler[2] = rz
for x, y in places(u0, u1, 14, 6, 26, 1800): blob(dust, g(x, y) + Vector((0, 0, .05)), R(.07, .17), .9, .8)
for x, y in places(u0, u1, 13, 0, 9, 800): lathe(random.choice((gold, red, teal, china)), g(x, y), [(.12, 0), (.13, .015), (.12, .035), (.09, .025)], 28)
for x, y in places(u0, u1, 24, 0, 2, 800): p = g(x, y); o = lathe(BOOK[3], p + Vector((0, 0, .05)), [(.0, -.5), (.04, -.4), (.045, .4), (.03, .45)], 8, 1, (math.pi / 2, 0, R(0, 3)))
# region 4: mugs, a teapot, cakes on stands, spoons, the warm oven; at the end the cloth with seven plates
def mug(x, y, m, s=1.): p = g(x, y); lathe(m, p, [(.2, 0), (.25, .02), (.27, .5), (.25, .52), (.235, .5), (.22, .1), (0.01, .09)], 40, s); tube(m, [p + Vector((s * (.26 + .15 * math.sin(a)), 0, s * (.27 + .15 * math.cos(a)))) for a in [i * math.pi / 10 for i in range(11)]], .035 * s)
def stand(x, y, s=1.):
    p = g(x, y); lathe(china, p, [(.2, 0), (.05, .06), (.045, .22), (.36, .26), (.38, .29), (.0, .28)], 40, s); lathe(cake, p + Vector((0, 0, .28 * s)), [(.29, 0), (.3, .1), (.3, .26), (.28, .27)], 40, s); lathe(cream, p + Vector((0, 0, .39 * s)), [(.305, 0), (.31, .03), (.305, .05)], 40, s); lathe(cream, p + Vector((0, 0, .55 * s)), [(.31, -.05), (.32, .01), (.24, .035), (0, .04)], 40, s)
    [blob(red, p + Vector((math.cos(a) * .22 * s, math.sin(a) * .22 * s, .61 * s)), .045 * s, .05, 1, 2) for a in [i * math.pi / 3.5 for i in range(7)]]
def teapot(x, y): p = g(x, y); lathe(green, p, [(.16, 0), (.3, .08), (.35, .24), (.28, .42), (.12, .47), (.13, .49), (.05, .53), (.05, .58), (.0, .6)], 44, 1.15); tube(green, [p + Vector((-.36 - .2 * t, 0, .2 + .34 * t)) * 1.0 for t in (0, .3, .6, 1)], .06); tube(green, [p + Vector((.37 + .17 * math.sin(a), 0, .3 + .16 * math.cos(a))) for a in [i * math.pi / 10 for i in range(11)]], .035)
def spoon(x, y, rz): p = g(x, y); o = blob(steel, p + Vector((0, 0, .03)), .14, 0, .25); o.scale = (.8, 1.2, 1); o.rotation_euler[2] = rz; tube(steel, [p + Vector((-math.sin(rz) * d, math.cos(rz) * d, .035)) for d in (.1, .3, .6, .85)], .026)
L4 = places(e3 + .012, .995, 46 * K, 50, 9, 2500, margin=24)
for i, (x, y) in enumerate(L4): [lambda: stand(x, y, 1.05), lambda: mug(x, y, red, 1.15), lambda: teapot(x, y), lambda: stand(x, y, .8), lambda: mug(x, y, teal, 1.0)][i % 5]()
for x, y in places(e3 + .01, .99, 26, 0, 4, 900): spoon(x, y, R(0, 6))
for x, y in places(e3 + .01, .99, 13, 0, 22, 1200): blob(cake, g(x, y) + Vector((0, 0, .02)), R(.03, .08), .8, .7, 2)
T = P['table']; p = g(T[0], T[1]); q = box(cloth, p, 2.3 if TALL else 2.0, 1.75, .03, .06, .01)
for i in range(7): a = i / 7 * 6.283 + .3; lathe(china, p + Vector((math.cos(a) * .86 * (1 if TALL else .9), math.sin(a) * .6, .03)), [(.1, 0), (.17, .015), (.185, .035), (.12, .022), (0, .02)], 32)

# the dark under the sofa: its seat hangs over the picture, invisible to the eye, but no window light gets below it
for z in (4.2,): o = quad(dark, u0, u1, z, -.2, 1.2); o.location.y += z / math.tan(EL) * 0; o.visible_camera = False; o.visible_diffuse = o.visible_glossy = False
# ---- light: cool night from a window, warm pools
W_ = bpy.data.worlds.new('w'); sc.world = W_; W_.use_nodes = True; bg = W_.node_tree.nodes['Background']; bg.inputs[0].default_value = (.12, .18, .42, 1); bg.inputs[1].default_value = .36
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = .62; sun.color = (.5, .66, 1); sun.angle = .05; so = bpy.data.objects.new('s', sun); so.rotation_euler = (math.radians(38), math.radians(-34), 0); sc.collection.objects.link(so)
def pool(u, v, e, col, z=3.2, size=.7): x, y = spot(u, v); light(g(x, y) + Vector((0, 0, z)), e, col, size)
amber = (1, .6, .28); pool(e1 * .3, .8, 380, amber); pool(e1 * .82, .2, 260, amber); pool((e1 + e2) / 2 - .05, .25, 260, amber); pool((e1 + e2) / 2 + .06, .8, 260, amber); pool(e3 + .07, .3, 210, (1, .66, .36)); pool(.93, .6, 300, (1, .62, .3))
for i, s in enumerate(P['stops']):   # one lamp at every stop
    for dx, dy in ((40, -12), (-40, -12), (44, 22), (-44, 22), (0, -46)):
        if far(s[0] + dx, s[1] + dy) > 27 and 8 < s[0] + dx < W - 8: lamp(s[0] + dx, s[1] + dy, K); break
if BACK:   # the stage of a scene: the same rooms, seen from the floor
    u, v, tu, tv, h, lens = {'rug': (.13, -.04, .125, .8, 1.0, 30), 'books': (.38, .08, .385, .9, 1.15, 30), 'sofa': (.62, .5, .618, 1, .8, 26), 'kitchen': (.86, .0, .862, .9, 1.05, 30)}[BACK]
    a, b = g(*spot(u, v)), g(*spot(tu, tv)); a.z = h; b.z = .35 if BACK != 'sofa' else .7; cam.type = 'PERSP'; cam.lens = lens; cam.clip_start = .3; cam.dof.use_dof = True; cam.dof.focus_distance = 3.4; cam.dof.aperture_fstop = .22; co.location = a; co.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler(); sc.render.resolution_x, sc.render.resolution_y = int(600 * RES), int(400 * RES)
    pp = mat('paper wall', (.05, .06, .12), (.08, .1, .19), .9, 1, .3, 20); q = g(W * u, -160); box(pp, (q.x, q.y, 0), 30, .1, 9)
    for i in range(26): x = q.x - 6.5 + i * .52; blob(mat('bead%d' % i, 0, 0, em=random.choice(((1, .6, .25, 14), (1, .25, .2, 12), (.35, .6, 1, 12)))), (x, q.y - .25, 2.1 + .35 * math.cos(i * .9)), .05, 0, 1, 2)
sc.render.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', kind, round(time.time() - t), 's')
