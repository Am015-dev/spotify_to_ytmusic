"""The great moment, traced: my red 7 squeezes past the blue 3 between him and the barrier in corner 33, low over the wet road.
python moment.py <work> <phone|laptop> <grey|still|full> [first] [last] [step]   (pictures into <work>/m-<kind>/)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from set import *
import grade, time
FPS, N = 16, 74; HIT = 34; EV = -1.15
work, kind, what = sys.argv[1:4]; a, b = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, N - 1); step = int(sys.argv[6]) if len(sys.argv) > 6 else 1; grey = what == 'grey'
v = load(work); sc = reset(); mid = Road(v['track']).at(33.5 * v['track']['seg'])
if grey: R = Road(v['track']); gr = ground(work)
else: R, gr = town(v, work, None, only=(mid[0], mid[1], 1000), fog=0)
n = gr[1]; me, he = car(0), car(1); ease = lambda t: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, t))); S0 = 33.5 * R.seg - 590; hit = HIT / FPS; wob = lambda t, k=1: math.exp(-max(0, t - hit) * 3.2) * math.sin((t - hit) * 21) * k if t > hit else 0
def pose(t):   # (arc, offset, extra yaw, roll) of both; mine starts behind him and outside, he gives way after the touch
    sb = S0 + 305 * t - 34 * max(0, t - hit) ** 1.5 * .8; gap = -128 + 128 * ease(t / hit) ** 1.0 if t < hit else 118 * ease((t - hit) / 3.2) ** .8; wa = -30 + 4.4 * ease((t - 1.1) / (hit - 1.1)) - 5 * ease((t - hit) / .5) + 5 * ease((t - hit - .5) / 1.4); wb = 24 + 1.5 * math.sin(t * 2) + 11 * ease((t - hit) / .45) - 7 * ease((t - hit - .6) / 1.2)
    return (sb + gap, wa, .10 * ease(t / 1.2) + wob(t, -.05), .05 + wob(t, .035)), (sb, wb, .07 * ease(t / 1.2) + wob(t, .10), .045 + wob(t, -.05))
def bend(s): p = R.ang(s + 30) - R.ang(s - 30); return ((p + math.pi) % (2 * math.pi) - math.pi) / 60
def place(c, q, f):
    s, w, yaw, roll = q; x, z, t = R.off(s, w); k = bend(s); A = t + yaw * min(1, k * 190); o = c['root']; o.rotation_mode = 'QUATERNION'; o.location = V(x, 0, z); m = Matrix.Rotation(-A, 3, 'Z') @ Matrix.Rotation(roll * min(1, k * 190), 3, 'X'); r = m.to_quaternion()
    if c.get('last'): r.make_compatible(c['last'])
    c['last'] = r; o.rotation_quaternion = r; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
    for i, wh in enumerate(c['wheels']): wh.rotation_mode = 'ZYX'; wh.rotation_euler = (0, s / c['wr'], 0 if i == 0 else -(k * 60 - yaw * .8)); wh.keyframe_insert('rotation_euler', frame=f)
    return x, z, A
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(44 if kind == 'phone' else 33); cam.clip_end = 600; co.rotation_mode = 'QUATERNION'; ql = None; pts = {}
for f in range(-1, N + 1):
    t = f / FPS; pa, pb = pose(t); A = place(me, pa, f); B = place(he, pb, f); pts[f] = (A, B, pa, pb)
    lead = 205 - 65 * ease(t / hit) - 320 * ease((t - 2.35) / 1.9); x, z, _ = R.off(pb[0] + lead, -(70 + 27 * ease((t - 1.6) / 1.2) - 75 * ease((t - 3.35) / 1.2))); y = 12 + 13 * ease((t - 1.6) / 1.3) - 4 * ease((t - 3.4) / 1.2); focus = .62; lx, lz = A[0] * focus + B[0] * (1 - focus), A[1] * focus + B[1] * (1 - focus)
    sh = math.exp(-(t - hit) * 5) if t >= hit else 0; co.location = V(x + math.sin(t * 71) * 1.1 * sh, y + math.sin(t * 93) * 1.5 * sh, z); d = V(lx, 13 if kind == 'phone' else 11, lz) - co.location; q = d.to_track_quat('-Z', 'Y') @ Matrix.Rotation(.02 * math.sin(t * 1.3) + .012 * sh * math.sin(t * 60), 3, 'Z').to_quaternion()
    if ql: q.make_compatible(ql)
    ql = q; co.rotation_quaternion = q; cam.dof.focus_distance = d.length; [co.keyframe_insert(p, frame=f) for p in ('location', 'rotation_quaternion')]; cam.dof.keyframe_insert('focus_distance', frame=f)
cam.dof.use_dof = not grey; cam.dof.aperture_fstop = 3.4
W, H = {'phone': (432, 768), 'laptop': (768, 432)}[kind]
if grey:
    clay = mat('clay', '#8f9296', .8); [o.data.materials.__setitem__(i, clay) for c in (me, he) for o in c['root'].children for i in range(len(o.data.materials))]; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .6, 1); W, H = W // 2, H // 2; cycles(sc, W, H, 6, 1)
else:
    cycles(sc, W, H, 14, 5, 4); sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .3; sc.cycles.transparent_max_bounces = 96   # with fewer the spray before the lens turns black
    sc.cycles.max_bounces = 5; sc.cycles.adaptive_threshold = .08
    for c in (me, he):
        for d in (-1, 1):
            l = lamp('SPOT', V(c['head'][0] + 3, 13, c['head'][2] * d), 85, '#ffdca8', V(c['head'][0] + 160, -8, c['head'][2] * d), spot_size=.95, spot_blend=.8, shadow_soft_size=.05); l.parent = c['root']
        l = lamp('POINT', V(c['tail'][0] - 7, 13, 0), 7, '#ff1c0c', shadow_soft_size=.12); l.parent = c['root']
flash = lamp('POINT', V(0, 12, 0), 0, '#ffb45a', shadow_soft_size=.1); r = random.Random(5)
def soft(name, col, alpha, emit=0, lit=True):   # a puff or a streak: fades to its rim
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; N_ = lambda k, **kw: (lambda q: ([setattr(q, a, b) for a, b in kw.items()], q)[1])(t.nodes.new(k)); uv = N_('ShaderNodeUVMap'); g = N_('ShaderNodeTexGradient', gradient_type='SPHERICAL'); at = N_('ShaderNodeVertexColor', layer_name='a'); mu = N_('ShaderNodeMath', operation='MULTIPLY'); m2 = N_('ShaderNodeMath', operation='MULTIPLY'); L(uv.outputs[0], g.inputs[0]); L(g.outputs[1], mu.inputs[0]); L(at.outputs[0], mu.inputs[1]); L(mu.outputs[0], m2.inputs[0]); m2.inputs[1].default_value = alpha
    s = N_('ShaderNodeEmission') if emit else N_('ShaderNodeBsdfTranslucent'); s.inputs[0].default_value = col; mx = N_('ShaderNodeMixShader'); tr = N_('ShaderNodeBsdfTransparent'); out = N_('ShaderNodeOutputMaterial'); L(m2.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1])
    if emit: s.inputs[1].default_value = emit; L(s.outputs[0], mx.inputs[2])
    else: d = N_('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = col; ad = N_('ShaderNodeAddShader'); L(s.outputs[0], ad.inputs[0]); L(d.outputs[0], ad.inputs[1]); L(ad.outputs[0], mx.inputs[2])
    L(mx.outputs[0], out.inputs[0]); return m
KINDS = {} if grey else {'mist': soft('mist', (.8, .86, .95, 1), .30), 'drop': soft('drop', (.9, .95, 1, 1), .95), 'rain': soft('rain', (.62, .74, .95, 1), .34, .55), 'spark': soft('spark', (1, .42, .10, 1), 1, 260)}
def cards(name, L, eye):   # L: (point, half streak, half width, alpha): a card along the streak, turned to the lens
    vs, fs, uv, al = [], [], [], []
    for p, d, w, k in L:
        s = d.cross(eye - p); s = s.normalized() * w if s.length > 1e-9 else Vector((w, 0, 0)); b = len(vs); vs += [p - d - s, p + d - s, p + d + s, p - d + s]; fs.append((b, b + 1, b + 2, b + 3)); uv += [(-1, -1), (1, -1), (1, 1), (-1, 1)]; al += [k] * 4
    m = bpy.data.meshes.new(name); m.from_pydata(vs, [], fs); m.materials.append(KINDS[name])
    if fs: u = m.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', [c for q in uv for c in q]); c = m.color_attributes.new('a', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', [z for k in al for z in (k, k, k, 1)])
    o = bpy.data.objects.get('cards-' + name)
    if not o: o = bpy.data.objects.new('cards-' + name, m); sc.collection.objects.link(o); o.visible_shadow = False
    else: old = o.data; o.data = m; bpy.data.meshes.remove(old)
    o.cycles.use_motion_blur = False
emits = []; SUB = 4; born = random.Random(9)     # every wheel throws water at every quarter picture, also before picture 0
if not grey:
    for f in range(-16 * SUB, N * SUB):
        t = f / SUB / FPS; q = pose(t)
        for c, (s, w, yaw, _) in zip((me, he), q):
            x, z, A = (lambda o: (o[0], o[1], o[2] + yaw))(R.off(s, w)); C, S = math.cos(A), math.sin(A)
            for wx in c['W'][:2]:
                for d in (-1, 1):
                    zz = d * c['W'][2]; p = V(x + C * (wx - 7) - S * zz, 4, z + S * (wx - 7) + C * zz); back = V(-C, 0, -S) / U; vel = V(C, 0, S) / U * 305 * U
                    if born.random() < .55: emits.append(('mist', t, p, vel * .38 + Vector((born.gauss(0, .5), born.gauss(0, .5), born.uniform(.5, 1.7))), born.uniform(.10, .2), born.uniform(.55, 1)))
                    for _ in range(3): emits.append(('drop', t, p, vel * born.uniform(.15, .8) + V(-S * d, 0, C * d) / U * born.uniform(0, 2.4) + Vector((born.gauss(0, .6), born.gauss(0, .6), born.uniform(1, 4.4))), born.uniform(.004, .011), born.uniform(.4, 1)))
    A, B = pts[HIT][:2]; C, S = math.cos(A[2]), math.sin(A[2]); tip = V((A[0] + B[0]) / 2, 10, (A[1] + B[1]) / 2); fwd = V(C, 0, S) / U
    for i in range(420): t = hit + born.uniform(0, 1) ** 2 * .55; emits.append(('spark', t, tip + fwd * 305 * U * (t - hit), fwd * born.uniform(4, 16) + Vector((born.gauss(0, 1.7), born.gauss(0, 1.7), abs(born.gauss(1.4, 2.2)))), born.uniform(.003, .009), born.uniform(.4, 1)))
LIFE = {'mist': 1.0, 'drop': .55, 'spark': .65}
def air(f):
    t = f / FPS; sc.frame_set(f); eye = co.matrix_world.translation.copy(); L = {k: [] for k in KINDS}
    for k, t0, p, vel, size, al in emits:
        g = t - t0
        if not 0 <= g < LIFE[k]: continue
        u = g / LIFE[k]
        if k == "mist":
            q = p + vel * (1 - math.exp(-2.2 * g)) / 2.2; r_ = size * (1 + 5.5 * u); near = min(1, max(0, ((q - eye).length - 2) / 4)); a_ = al * (1 - u) ** 1.5 * min(1, u * 7) * near
            if a_ > .04: L[k].append((q, co.matrix_world.to_3x3() @ Vector((r_, 0, 0)), r_, a_))
            continue
        q = p + vel * g + Vector((0, 0, -4.9 * g * g)); vv = vel + Vector((0, 0, -9.8 * g))
        if q.z < .01:
            if k == 'drop': continue
            q.z = .02 + abs(math.sin(g * 19)) * .12 * (1 - u); vv.z = 0
        L[k].append((q, vv * (.011 if k == 'drop' else .016), size, al * (1 - u ** 3)))
    rr = random.Random(100 + f); M = co.matrix_world
    for _ in range(620): dep = rr.uniform(.8, 13); h = math.tan(cam.angle / 2) * dep; q = M @ Vector((rr.uniform(-1, 1) * h * W / H * 1.1, rr.uniform(-1, 1) * h * 1.1, -dep)); L['rain'].append((q, Vector((.010, .006, -.13 - .05 * rr.random())), .0016 + dep * .00042, rr.uniform(.3, 1) * min(1, dep / 3)))
    for k in KINDS: cards(k, L[k], eye)
    e = t - hit; flash.data.energy = 420 * math.exp(-e * 7) * (.7 + .3 * math.sin(e * 80)) if 0 <= e < .8 else 0; flash.location = tip + fwd * 305 * U * max(0, e) + Vector((0, 0, .1))
out = f'{work}/m-{kind}'; os.makedirs(out, exist_ok=True)
for f in range(a, b + 1, step):
    p = f'{out}/{what}-{f:03d}'
    if what == 'full' and os.path.exists(p + '.png'): continue
    t0 = time.time(); (air(f) if not grey else sc.frame_set(f)); sc.cycles.seed = f; sc.render.filepath = p + '.exr'; bpy.ops.render.render(write_still=True); i = grade.grade(p + '.exr', None, 0 if grey else EV, seed=f, grain=.016); os.remove(p + '.exr')
    if grey: from PIL import ImageDraw, ImageFont; ImageDraw.Draw(i).text((6, 4), str(f), fill=(255, 60, 40), font=ImageFont.truetype(SANS, 30))
    i.save(p + '.png'); print('TIME', kind, what, f, round(time.time() - t0, 1), flush=True)
