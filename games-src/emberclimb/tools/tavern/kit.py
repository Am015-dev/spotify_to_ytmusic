"""The workbench of the tavern look: every picture is modelled here by script and photographed under one candle (Blender as a Python module, `pip install bpy`).
One unit is about a thumb's width; a figure is 10 high. The light always comes from the left, so all shadows fall to the right.
Shape() collects simple solids, .carve() melts them into one piece of wood and whittles it. Materials: wood, paint (worn off at the edges), metal, wax, cork ..."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, noise

def rgb(h, a=1.0):
    h = h.lstrip('#'); f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (a,)

def reset(samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.sample_clamp_indirect = 4; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    s.render.threads_mode = 'AUTO'; s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    random.seed(7); MATS.clear(); return s

# ---------- materials
MATS = {}
class N:   # a tiny hand for shader nodes: n('ShaderNodeMix', input=value or socket)
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.t.nodes.new('ShaderNodeOutputMaterial')
    def __call__(s, k, props=None, **inp):
        n = s.t.nodes.new('ShaderNode' + k)
        for a, v in (props or {}).items(): setattr(n, a, v)
        for a, v in inp.items(): s.put(n.inputs[int(a[1:])] if a[0] == '_' and a[1:].isdigit() else n.inputs[a.replace('_', ' ')], v)
        return n
    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: sock.default_value = v
    def ramp(s, fac, stops, interp='LINEAR'):
        r = s('ValToRGB', Fac=fac); e = r.color_ramp; e.interpolation = interp
        while len(e.elements) < len(stops): e.elements.new(.5)
        for q, (p, c) in zip(e.elements, stops): q.position = p; q.color = rgb(c) if isinstance(c, str) else (c, c, c, 1)
        return r.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        n = s('MixRGB', {'blend_type': mode}, Fac=f, Color1=rgb(a) if isinstance(a, str) else a, Color2=rgb(b) if isinstance(b, str) else b); return n.outputs[0]
    def math(s, op, a, b=0.0): n = s('Math', {'operation': op}); s.put(n.inputs[0], a); s.put(n.inputs[1], b); return n.outputs[0]
    def coord(s, sc=(1, 1, 1), kind='Object', rot=(0, 0, 0)):
        m = s('Mapping', Vector=s('TexCoord').outputs[kind], Scale=sc, Rotation=rot); return m.outputs[0]
    def noise(s, vec, scale=4, det=5, rough=.55, dist=0): return s('TexNoise', Vector=vec, Scale=scale, Detail=det, Roughness=rough, Distortion=dist).outputs[0]
    def bump(s, h, d=.05, st=1, nrm=None):
        kw = dict(Height=h, Distance=d, Strength=st)
        if nrm is not None: kw['Normal'] = nrm
        return s('Bump', **kw).outputs[0]
    def bsdf(s, col, rough=.6, nrm=None, metal=0, sss=0, coat=0, spec=.4, sscol=None):
        kw = dict(Base_Color=rgb(col) if isinstance(col, str) else col, Roughness=rough, Metallic=metal)
        b = s('BsdfPrincipled', **kw)
        if nrm is not None: s.put(b.inputs['Normal'], nrm)
        if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.6, .3, .12); b.inputs['Subsurface Scale'].default_value = .6
        b.inputs['Coat Weight'].default_value = coat; b.inputs['Specular IOR Level'].default_value = spec
        s.put(s.out.inputs[0], b.outputs[0]); return b
    def edge(s, r=.12, lo=.80, hi=.98):   # 1 on edges, 0 on flats
        bv = s('Bevel', {'samples': 6}, Radius=r); g = s('NewGeometry'); d = s('VectorMath', {'operation': 'DOT_PRODUCT'}); s.put(d.inputs[0], bv.outputs[0]); s.put(d.inputs[1], g.outputs['Normal'])
        return s('MapRange', Value=d.outputs['Value'], From_Min=hi, From_Max=lo, To_Min=0.0, To_Max=1.0).outputs[0]

def memo(f):
    def g(*a, **k):
        key = f.__name__ + repr(a) + repr(sorted(k.items()))
        if key not in MATS: MATS[key] = f(*a, **k)
        return MATS[key]
    return g

def _grain(n, a, b, c, sc=1.0, axis='z', streak=9):
    s = {'z': (streak, streak, 1), 'x': (1, streak, streak), 'y': (streak, 1, streak)}[axis]
    v = n.coord(tuple(q * sc * .16 for q in s)); g = n.noise(v, 3, 6, .62, .5); return n.ramp(g, [(.28, c), (.47, b), (.68, a)]), g
def _cuts(n, sc=1.15, tilt=1.0):   # the knife: flat cuts meeting in edges. Hands back the height and how near the next edge is
    v = n('MixRGB', {'blend_type': 'ADD'}, Fac=.12, Color1=n.coord((sc, sc, sc * .62)), Color2=n('TexNoise', Vector=n.coord(), Scale=1.2).outputs[1]).outputs[0]
    c = n('TexVoronoi', Vector=v, Scale=1.0); d = n('VectorMath', {'operation': 'SUBTRACT'}); n.put(d.inputs[0], v); n.put(d.inputs[1], c.outputs['Position']); t = n('VectorMath', {'operation': 'SUBTRACT'}); n.put(t.inputs[0], c.outputs['Color']); t.inputs[1].default_value = (.5, .5, .5)
    h = n('VectorMath', {'operation': 'DOT_PRODUCT'}); n.put(h.inputs[0], d.outputs[0]); n.put(h.inputs[1], t.outputs[0]); e = n('TexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Vector=v, Scale=1.0)
    return n.math('MULTIPLY', h.outputs['Value'], tilt), e.outputs[0]

@memo
def wood(a='#c98f55', b='#a8703c', c='#6f4322', sc=1.0, axis='z', cut=.05, rough=.62):
    n = N('wood'); col, g = _grain(n, a, b, c, sc, axis); nr = n.bump(g, .025, .5)
    if cut >= .03: h, e = _cuts(n); nr = n.bump(g, .02, .5, n.bump(h, .8, .8)); col = n.mix(n.ramp(e, [(0, .45), (.06, 0.0)]), col, a, 'SCREEN')
    n.bsdf(col, rough, nr, spec=.3); return n.m

@memo
def paint(col, wear=.5, under='#d2a066', rough=.55, cut=.05, dirt=.35):
    n = N('paint'); w, g = _grain(n, under, '#b67c46', '#7a4c28', 1.0, 'z' if cut else 'x'); h, e = _cuts(n, tilt=1.0 if cut else 0.0); big = n.noise(n.coord(), 1.1, 5, .6); fine = n.noise(n.coord((5, 5, .9)), 2.2, 6, .7)
    near = n.ramp(e, [(0, 1.0), (.055, 0.0)]); k = n.math('ADD', n.math('MULTIPLY', near, .24 if cut else 0.0), n.math('ADD', n.math('MULTIPLY', n.math('SUBTRACT', big, .5), 1.3), n.math('MULTIPLY', n.math('SUBTRACT', fine, .5), 1.1)))
    k = n.ramp(n.math('ADD', k, wear * .3), [(.5, 0.0), (.55, 1.0)]); var = n.mix(n.ramp(fine, [(.35, 0.0), (.65, 1.0)]), n.mix(.3, col, '#1a0f0a'), n.mix(.08, col, '#fff0d0'))
    n.bsdf(n.mix(k, var, w), rough, n.bump(k, .02, -.5, n.bump(g, .012, .5, n.bump(h, 1.5, 1.0))), spec=.3); return n.m

@memo
def metal(col='#8f8a80', rough=.38, rust=.3, dimple=0):
    n = N('metal'); nz = n.noise(n.coord(), 1.8, 8, .7); k = n.ramp(nz, [(.62 - rust * .4, 0.0), (.72 - rust * .3, 1.0)])
    c = n.mix(k, col, '#5a3a24'); h = n.noise(n.coord(), 3, 4); nr = n.bump(h, .06, .4)
    if dimple: nr = n.bump(n('TexVoronoi', Vector=n.coord(kind='UV', sc=(dimple, dimple * .42, 1)), Scale=1.0, Randomness=.0).outputs[0], .035, .8, nr)
    b = n.bsdf(c, n.math('ADD', n.math('MULTIPLY', k, .4), rough), nr, spec=.5); n.put(b.inputs['Metallic'], n.math('SUBTRACT', .78, n.math('MULTIPLY', k, .6))); return n.m

@memo
def plain(col, rough=.6, sss=0, coat=0, b=.03, sc=3, dark=None, spec=.4):
    n = N('plain'); nz = n.noise(n.coord(), sc, 6, .62); c = n.mix(n.ramp(nz, [(.35, 0.0), (.7, 1.0)]), dark or n.mix(.4, col, '#20120a'), col); n.bsdf(c, rough, n.bump(nz, b, .7), sss=sss, coat=coat, spec=spec); return n.m

@memo
def cork():
    n = N('cork'); v = n('TexVoronoi', Vector=n.coord(), Scale=5.0).outputs[1]; nz = n.noise(n.coord(), 7, 5); c = n.mix(.35, '#c69a64', v, 'OVERLAY'); h = n.ramp(nz, [(.34, 0.0), (.42, 1.0)]); n.bsdf(n.mix(h, '#5f3d20', c), .85, n.bump(h, .06, .8), spec=.2); return n.m

@memo
def bark():
    n = N('bark'); v = n.coord((2.4, 2.4, .7)); a = n('TexVoronoi', {'feature': 'DISTANCE_TO_EDGE'}, Vector=n('MixRGB', {'blend_type': 'ADD'}, Fac=.35, Color1=v, Color2=n('TexNoise', Vector=v, Scale=2.0).outputs[1]).outputs[0], Scale=1.6).outputs[0]
    h = n.ramp(a, [(.0, 0.0), (.22, 1.0)]); nz = n.noise(n.coord(), 5, 6); n.bsdf(n.mix(h, '#241509', n.mix(nz, '#54391f', '#8d6b45')), .92, n.bump(nz, .05, .7, n.bump(h, .22, .9)), spec=.1); return n.m

@memo
def flame(k=7.0):
    n = N('flame'); z = n('SeparateXYZ', Vector=n('TexCoord').outputs['Generated']).outputs[2]; c = n.ramp(z, [(.0, '#4a50ff'), (.14, '#ff5a00'), (.42, '#ffb400'), (1, '#ff7200')]); e = n('Emission', Color=c, Strength=k); n.put(n.out.inputs[0], e.outputs[0]); return n.m

@memo
def ember():
    n = N('ember'); nz = n.noise(n.coord(), 1.5, 7, .7, .6); k = n.ramp(nz, [(.44, 0.0), (.6, 1.0)]); col = n.ramp(nz, [(.38, '#120a07'), (.5, '#b82a00'), (.62, '#ff6a00'), (.76, '#ffc024')]); b = n.bsdf(n.mix(k, '#1c1310', '#c33a10'), .85, n.bump(nz, .2, -.8)); n.put(b.inputs['Emission Color'], col); n.put(b.inputs['Emission Strength'], n.math('MULTIPLY', k, .9)); return n.m

# ---------- shapes
def _link(me, mat=None, name='o'):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o
def rot(rx=0, ry=0, rz=0): return (Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y') @ Matrix.Rotation(math.radians(rx), 4, 'X'))
def aim(d): return Vector(d).to_track_quat('Z', 'Y').to_matrix().to_4x4()

class Shape:
    def __init__(s): s.b = bmesh.new(); s.uv = s.b.loops.layers.uv.new('UVMap')
    def _x(s, geo, m): bmesh.ops.transform(s.b, matrix=m, verts=geo['verts']); return s
    def ell(s, p, r, r3=(0, 0, 0), seg=24):
        if isinstance(r, (int, float)): r = (r, r, r)
        return s._x(bmesh.ops.create_uvsphere(s.b, u_segments=seg, v_segments=seg // 2, radius=1, calc_uvs=True), Matrix.Translation(p) @ rot(*r3) @ Matrix.Diagonal((*r, 1)))
    def cone(s, a, b, r1, r2=None, seg=20, sq=1):   # from a to b
        a, b = Vector(a), Vector(b); d = b - a
        return s._x(bmesh.ops.create_cone(s.b, cap_ends=True, segments=seg, radius1=r1, radius2=r1 if r2 is None else r2, depth=d.length, calc_uvs=True), Matrix.Translation((a + b) / 2) @ aim(d) @ Matrix.Diagonal((1, sq, 1, 1)))
    def box(s, p, d, r3=(0, 0, 0)): return s._x(bmesh.ops.create_cube(s.b, size=1), Matrix.Translation(p) @ rot(*r3) @ Matrix.Diagonal((*d, 1)))
    def tube(s, pts, rs, seg=14, n=8):   # a limb, a tail, a root: a soft line through points with a radius at each
        P = [Vector(p) for p in pts]; R = rs if isinstance(rs, (list, tuple)) else [rs] * len(P); C = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(n):
                t = k / n; q = .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); C.append((q, R[i] + (R[i + 1] - R[i]) * t))
        C.append((P[-1], R[-1])); prev = None; up = Vector((.13, .21, 1)).normalized()
        for i, (q, r) in enumerate(C):
            t = (C[min(i + 1, len(C) - 1)][0] - C[max(i - 1, 0)][0]).normalized(); u = (up - t * up.dot(t)).normalized(); up = u; w = t.cross(u)
            ring = [s.b.verts.new(q + (u * math.cos(k / seg * 6.28318) + w * math.sin(k / seg * 6.28318)) * max(r, .004)) for k in range(seg)]
            if prev:
                for k in range(seg): s.b.faces.new((prev[k], prev[(k + 1) % seg], ring[(k + 1) % seg], ring[k]))
            else: s.b.faces.new(ring[::-1])
            prev = ring
        s.b.faces.new(prev); return s
    def lathe(s, prof, p=(0, 0, 0), seg=40, m=None, sq=1):   # (radius, height) from the bottom up
        M = (m or Matrix.Identity(4)); M = Matrix.Translation(p) @ M; L = []
        for r, z in prof: L.append([s.b.verts.new(M @ Vector((r * math.cos(k / seg * 6.28318), r * sq * math.sin(k / seg * 6.28318), z))) for k in range(seg)])
        for j, (a, b) in enumerate(zip(L, L[1:])):
            for k in range(seg):
                f = s.b.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
                for l, (u, v) in zip(f.loops, ((k, j), (k + 1, j), (k + 1, j + 1), (k, j + 1))): l[s.uv].uv = (u / seg, v / len(L))
        return s
    def plate(s, pts, z, th, bend=None, inset=0):   # a flat cut-out (x, y), th thick, optionally bent by a function of x, y
        v = [s.b.verts.new((x, y, z)) for x, y in pts]; f = s.b.faces.new(v); bmesh.ops.recalc_face_normals(s.b, faces=[f]); g = bmesh.ops.extrude_face_region(s.b, geom=[f]); up = [q for q in g['geom'] if isinstance(q, bmesh.types.BMVert)]
        for q in up: q.co.z += th
        s.bend = bend; return s
    def mesh(s, mat, smooth=True, bevel=0, sub=0, at=None):
        me = bpy.data.meshes.new('m'); bmesh.ops.remove_doubles(s.b, verts=s.b.verts, dist=.0005); bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); s.b.to_mesh(me); s.b.free(); o = _link(me, mat)
        for p in me.polygons: p.use_smooth = smooth
        if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = .6
        if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
        if at is not None: o.matrix_world = at
        return o
    def carve(s, mat, vox=.07, smooth=4, rough=.05, size=1.1, at=None):
        """melt into one block, sand a little, whittle: shallow scoops of the knife"""
        o = s.mesh(mat, at=None); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True
        if smooth: q = o.modifiers.new('s', 'SMOOTH'); q.iterations = smooth; q.factor = .5
        if rough: t = bpy.data.textures.new('v', 'VORONOI'); t.noise_scale = size; t.distance_metric = 'DISTANCE'; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = rough * 2; d.mid_level = .4
        if at is not None: o.matrix_world = at
        return o

def move(objs, m):
    for o in objs: o.matrix_world = m @ o.matrix_world
    return objs
def made(f, *a, **k):   # run f and hand back what it put on the table
    old = set(bpy.data.objects); f(*a, **k); return [o for o in bpy.data.objects if o not in old]
def put(f, p=(0, 0, 0), rz=0, k=1, *a, tilt=(0, 0), **kw): return move(made(f, *a, **kw), Matrix.Translation(p) @ rot(tilt[0], tilt[1], rz) @ Matrix.Scale(k, 4))

# ---------- light and camera
def area(p, to, size, power, col): l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = rgb(col)[:3]; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); return o
def point(p, r, power, col='#ffb45e'): l = bpy.data.lights.new('p', 'POINT'); l.shadow_soft_size = r; l.energy = power; l.color = rgb(col)[:3]; o = bpy.data.objects.new('p', l); o.location = p; bpy.context.collection.objects.link(o); return o
def world(col='#2a3040', k=.6):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = rgb(col); b.inputs[1].default_value = k
def candlelight(s=10, k=1.0):   # s = size of the thing in the picture
    area((-1.25 * s, -.35 * s, 1.35 * s), (0, 0, .3 * s), .55 * s, 34 * s * s * k, '#ffd9a6'); area((.7 * s, -1.6 * s, 1.0 * s), (0, 0, .3 * s), 1.6 * s, 13 * s * s * k, '#ffe6c8'); area((1.1 * s, 1.2 * s, 1.0 * s), (0, 0, .4 * s), .8 * s, 9 * s * s * k, '#a9c0e0'); world('#6a5a4c', .5)
def ground(): b = Shape().box((0, 0, -.05), (400, 400, .1)); o = b.mesh(plain('#6a4428')); o.is_shadow_catcher = True; return o

def shoot(path, w, h, cx=0, cz=0, elev=38, k=40, fmt='PNG'):
    """orthographic: w x h units around the point (cx, 0, cz), k pixels a unit; elev degrees above the table"""
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(w, h); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); s.camera = o
    e = math.radians(elev); d = Vector((0, -math.cos(e), math.sin(e))); o.location = Vector((cx, 0, cz)) + d * 60; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); c.clip_end = 400
    s.render.resolution_x = round(w * k); s.render.resolution_y = round(h * k); s.render.film_transparent = True; s.render.filepath = path; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
