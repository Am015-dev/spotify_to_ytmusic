"""props.py work scans samples [names]: the cup and the dice as bodies, one by one, in the lamps of table.py. Writes work/props/<name>.raw as bake props does: cup, d<colour>-<number>, t<colour>-<turn>."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); W, SC, SPP = sys.argv[1:4]; ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
sys.argv = ['table.py', W, SC, 'tall', 'sun', SPP, '1']; exec(open(D + '/table.py').read().split('# RUN')[0])
from fontTools.ttLib import TTFont
ft = TTFont(D + '/../../art/lilita-one.woff2'); ft.flavor = None; ft.save(W + '/lilita.ttf'); font = bpy.data.fonts.load(W + '/lilita.ttf'); lamps(); r = sc.render
PAINT = [0x4f74e8, 0x86b41e, 0xf0505f, 0xf5b912, 0x9a50d8, 0x4a2512, 0xefd08c]; E = .28; TURN = Matrix.Rotation(math.pi / 2, 4, 'X')   # the game's own axes -> Blender
fl = add(mesh('floor', [B(-9, 0, 9), B(9, 0, 9), B(9, 0, -9), B(-9, 0, -9)], [(0, 1, 2, 3)], mat('floor', (.03, .028, .027), .7)[0])); fl.visible_camera = False
def painted(i):   # paint over turned wood: grain shows, edges are rubbed to the bare wood
    c = hexc(PAINT[i]); m, n, l, p = mat('paint%d' % i, c, .42, Coat_Weight=.25, Coat_Roughness=.25); t = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 7, 7); l.new(t.outputs['Object'], mp.inputs[0]); g = noise(n, l, 5, 6, mp.outputs[0]); w = noise(n, l, 9, 7, t.outputs['Object']); e = n.new('ShaderNodeAttribute'); e.attribute_name = 'edge'
    a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; l.new(e.outputs['Fac'], a.inputs[0]); a.inputs[1].default_value = .42; l.new(w, a.inputs[2]); body = mix(n, l, ramp(n, l, g, .35, .75, (0,) * 3, (.35,) * 3), c, tuple(v * .45 for v in c)); l.new(mix(n, l, ramp(n, l, a.outputs[0], .93, .97, (0,) * 3, (1,) * 3), body, (.50, .29, .13)), p.inputs['Base Color']); bump(n, l, p, g, .25, .015); return m
def die():   # a cube with round edges and corners
    N = 30; q = np.linspace(-E, E, N + 1); V, F = [], []
    for ax in range(3):
        for s in (-1, 1):
            k = len(V); u, v = np.meshgrid(q, q); P = np.zeros((N + 1, N + 1, 3)); P[..., ax] = s * E; P[..., (ax + 1) % 3] = u; P[..., (ax + 2) % 3] = v; V += P.reshape(-1, 3).tolist(); id_ = np.arange((N + 1) ** 2).reshape(N + 1, N + 1) + k; f = np.stack([id_[:-1, :-1], id_[:-1, 1:], id_[1:, 1:], id_[1:, :-1]], -1).reshape(-1, 4); F += (f if s > 0 else f[:, ::-1]).tolist()
    V = np.array(V); R = .062; c = np.clip(V, -E + R, E - R); d = V - c; ln = np.linalg.norm(d, axis=1, keepdims=True); return c + d / ln * R, F, ((np.abs(V) > E - R * 1.05).sum(1) - 1).clip(0, 1) * 1.
V0, F0, ed = die(); MP = [painted(i) for i in range(7)]; dark, pale = mat('digit', hexc(0x1c0c04), .9, Specular_IOR_Level=.08)[0], mat('digit2', hexc(0xfff0d6), .9, Specular_IOR_Level=.08)[0]; skins = [mesh('die%d' % i, V0, F0, MP[i], attr={'edge': ed}) for i in range(7)]
def roll(i, v, M):   # M in the game's axes; digits lie in every face, a hair above the paint
    o = [bpy.data.objects.new('d', skins[i])]; o[0].matrix_world = TURN @ M
    for num, rot in ((v, Matrix.Rotation(-math.pi / 2, 4, 'X')), ((v + 1) % 3 + 1, Matrix.Rotation(math.pi / 2, 4, 'X')), (v, Matrix()), ((v + 1) % 3 + 1, Matrix.Rotation(math.pi, 4, 'Y')), (v % 3 + 1, Matrix.Rotation(math.pi / 2, 4, 'Y')), (v % 3 + 1, Matrix.Rotation(-math.pi / 2, 4, 'Y'))):
        c = bpy.data.curves.new('n', 'FONT'); c.body = str(num); c.font = font; c.size = .47; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.bevel_depth = .003; c.materials.append(pale if i == 5 else dark); t = bpy.data.objects.new('n', c); t.matrix_world = TURN @ M @ rot @ Matrix.Translation((0, -.012, E + .001)); o.append(t)
    return o
def cup():
    ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); R = lambda y: .35 + (.15 - .35) * ss(.02, .2, y) if y < .22 else .15 + .36 * min(1, max(0, (y - .20) / .72)) ** .52
    P = [(0, 0), (.33, 0), (.35, .012)] + [(R(y), y) for y in np.linspace(.02, .945, 60)] + [(.505 + .020 * math.cos(a), .950 + .018 * math.sin(a)) for a in np.linspace(-.3, 3.3, 9)] + [(max(.0, R(y) - .045), y) for y in np.linspace(.94, .47, 30)] + [(0, .44)]
    n_ = 96; V = [(.95 * q * math.cos(k / n_ * 6.28318), .95 * q * math.sin(k / n_ * 6.28318), .95 * y) for q, y in P for k in range(n_)]; F = [(i * n_ + k, i * n_ + (k + 1) % n_, (i + 1) * n_ + (k + 1) % n_, (i + 1) * n_ + k) for i in range(len(P) - 1) for k in range(n_)]
    m, n, l, p = mat('stone', (.70, .60, .44), .34, Coat_Weight=.8, Coat_Roughness=.10); q = geo(n); s = n.new('ShaderNodeSeparateXYZ'); l.new(q, s.inputs[0]); w = noise(n, l, 5, 4, q); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; l.new(w, a.inputs[0]); a.inputs[1].default_value = .022; l.new(s.outputs[2], a.inputs[2]); mr = n.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .95; l.new(a.outputs[0], mr.inputs[0]); rr = n.new('ShaderNodeValToRGB'); cr = rr.color_ramp; cr.interpolation = 'CONSTANT'; cl = (.70, .60, .44, 1); rd = (.30, .035, .018, 1); raw = (.24, .12, .055, 1); cr.elements[0].color = raw; cr.elements[1].position = .055; cr.elements[1].color = cl
    for at, c in ((.59, rd), (.635, cl), (.87, rd), (.91, cl), (.985, raw)): e = cr.elements.new(at); e.color = c
    l.new(mr.outputs[0], rr.inputs[0]); sp = noise(n, l, 34, 3, q); l.new(mix(n, l, ramp(n, l, sp, .66, .70, (0,) * 3, (.75,) * 3), rr.outputs[0], (.10, .05, .025)), p.inputs['Base Color']); bump(n, l, p, noise(n, l, 7, 3, q), .30, .03); return [bpy.data.objects.new('cup', mesh('cup', V, F, m))]   # speckled clay, brushed rings, bare foot and rim
def plate():   # the button "More moves": a small cast iron plate
    b = (.93, .455); m, n, l, p = mat('plate', (.012, .011, .011), .5, Specular_IOR_Level=.10); tc = n.new('ShaderNodeTexCoord'); bump(n, l, p, noise(n, l, 40, 6, tc.outputs['Object']), .5, .008); X, Z = np.meshgrid(np.linspace(-b[0], b[0], 260), np.linspace(-b[1], b[1], 130)); dx, dz = b[0] - np.abs(X), b[1] - np.abs(Z)
    e = np.minimum(np.minimum(dx, dz), .10 - np.hypot(np.clip(.10 - dx, 0, 1), np.clip(.10 - dz, 0, 1))); Y = .2 - .10 * np.clip(1 - e / .07, 0, 1) ** 2.4 - .045 * np.clip((e - .10) / .03, 0, 1); return [bpy.data.objects.new('plate', field('plate', X, Z, Y, e > 0, m))]
def shoot(name, deg, w, h, ax, ay, O, px=170):
    [col.objects.link(o) for o in O]; f = f'{W}/{"plank" if name[:2] == "pl" else "props"}/{name}.exr'; r.filepath = f; a = math.radians(deg); c = sc.camera.data; Y, Z = (0, math.sin(a), math.cos(a)), (0, -math.cos(a), math.sin(a)); sc.camera.matrix_world = Matrix(((1, 0, 0, 0), (0, Y[1], Z[1], Z[1] * 13), (0, Y[2], Z[2], Z[2] * 13), (0, 0, 0, 1))); c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; c.lens = px * 13 / w * 36; c.shift_x = (w / 2 - ax) / w; c.shift_y = (ay - h / 2) / w; r.resolution_x, r.resolution_y = w, h; bpy.ops.render.render(write_still=True); [bpy.data.objects.remove(o) for o in O]
    ch = {k: v for q in OpenEXR.File(f, separate_channels=True).parts for k, v in q.channels.items()}; g = lambda q: next(v.pixels for k, v in ch.items() if k.endswith('Combined.' + q)).astype(np.float32); out = np.zeros((h, w, 11), np.float32); al = g('A'); out[..., :3] = np.stack([g(q) for q in 'RGB'], -1) * 1.25; out[..., 3] = al; out[..., 4:7] = .5; os.remove(f)
    with open(f[:-3] + 'raw', 'wb') as o: o.write(np.int32((w, h)).tobytes()); o.write(out.tobytes())
import OpenEXR
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); col.objects.link(ca); sc.camera = ca; r.engine = 'CYCLES'; y = sc.cycles; y.samples = int(SPP); y.use_denoising = True; y.max_bounces = 5; y.sample_clamp_indirect = 4; y.caustics_reflective = y.caustics_refractive = False; r.film_transparent = True; r.threads_mode = 'FIXED'; r.threads = 2; s = r.image_settings
try: s.media_type = 'MULTI_LAYER_IMAGE'
except Exception: pass
s.file_format = 'OPEN_EXR_MULTILAYER'; s.color_depth = '32'; os.makedirs(W + '/props', exist_ok=True); os.makedirs(W + '/plank', exist_ok=True); RO, TR = Matrix.Rotation, Matrix.Translation
jobs = [('cup', cup, 42, 300, 320, 150, 260)] + [(f'd{i}-{v}', lambda i=i, v=v: roll(i, v, TR((0, E, 0)) @ RO(.22, 4, 'Y')), 42, 260, 240, 130, 160) for i in range(7) for v in (1, 2, 3)] + [(f't{i}-{k}', lambda i=i, k=k: roll(i, 1, TR((0, E + .1, 0)) @ RO(k * 1.1 + .4, 4, 'Y') @ RO(k * 1.9 + .6, 4, 'X') @ RO(k * 2.3 + .5, 4, 'Z')), 42, 260, 240, 130, 160) for i in range(6) for k in range(5)]
jobs += [('plank-2', plate, 74, 400, 220, 200, 128)]
for n_, f_, *a_ in jobs:
    if not ONLY or n_ in ONLY: shoot(n_, *a_, f_(), 200 if n_[:2] == 'pl' else 170)
