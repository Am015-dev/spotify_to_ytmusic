#!/usr/bin/env python3
"""The avenue in Blender (python with bpy). First: node blender-dump.js <work> and the cars (bake-cars.py), all in the same work folder.
  bake-blender.py <work> <cars folder> look <out.png> [rays 48] [size 1]   Blender's own picture from the eye of cam.json
  bake-blender.py <work> <cars folder> light [rays 64]                      light.npz; then calm-light.py makes light.raw + air.raw for bake-pack.py
  bake-blender.py <work> <cars folder> cubes [rays 64]                      three mirror pictures, 6 sides each, wet road: mirrors.webp
Page (x right, y up, z ahead) = here (x, z ahead, y up). Light a lamp SHOWS and light it GIVES are two numbers, as in bake-world.js."""
import bpy, sys, json, math, time, numpy as np
from mathutils import Matrix, Vector
W, CARS, MODE = sys.argv[1:4]; t0 = time.time(); say = lambda *a: print(*a, round(time.time() - t0, 1), 's', flush=True)
J = json.load(open(W + '/world.json')); raw = np.fromfile(W + '/world.bin', np.float32); LEN = J['len']; CAM = json.load(open(W + '/cam.json'))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.max_bounces = 5; cy.diffuse_bounces = 4; cy.glossy_bounces = 3; cy.transmission_bounces = 0; cy.caustics_reflective = False; cy.sample_clamp_indirect = 12; cy.use_light_tree = True; cy.use_adaptive_sampling = MODE == 'look'
GIVE = dict(far=1, room=2.4); ROUGH = dict(glass=.06, asphalt=.55, slabs=.6, concrete=.82, plaster=.85, brick=.85, redbrick=.85, paint=.5, rust=.8, shutter=.5); METAL = dict(rust=.1, shutter=.3, paint=.1)
def pic(name, data=False):
    I = bpy.data.images.load(W + '/' + name + '.png', check_existing=True); I.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return I
def material(layer, key):
    m = bpy.data.materials.new(key); m.use_nodes = True; T = m.node_tree; n, l = T.nodes, T.links; p = n['Principled BSDF']; tx = n.new('ShaderNodeTexImage'); tx.image = pic('c-' + layer); at = n.new('ShaderNodeAttribute'); at.attribute_name = 'tint'; em = n.new('ShaderNodeAttribute'); em.attribute_name = 'emit'
    def vm(op, a, b): q = n.new('ShaderNodeVectorMath'); q.operation = op; [(l.new(x, q.inputs[i]) if hasattr(x, 'node') else setattr(q.inputs[i], 'default_value', x)) for i, x in enumerate((a, b))]; return q.outputs[0]
    def ma(op, *a): q = n.new('ShaderNodeMath'); q.operation = op; [(l.new(x, q.inputs[i]) if hasattr(x, 'node') else setattr(q.inputs[i], 'default_value', x)) for i, x in enumerate(a)]; return q.outputs[0]
    col = tx.outputs[0]; glow = layer in ('emit', 'signs2', 'room', 'far'); base = vm('MULTIPLY', col, at.outputs['Vector'])
    if glow: base = vm('MULTIPLY', base, (.25, .25, .25))
    g = n.new('ShaderNodeNewGeometry'); wet = None
    if layer in ('asphalt', 'slabs'):   # wet and dry patches, as large as in the page
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = .10; t.inputs['Detail'].default_value = 6; l.new(g.outputs['Position'], t.inputs['Vector']); r = n.new('ShaderNodeMapRange'); l.new(t.outputs[0], r.inputs[0]); r.inputs[1].default_value = .48; r.inputs[2].default_value = .58; wet = r.outputs[0]; ro = n.new('ShaderNodeMapRange'); l.new(wet, ro.inputs[0]); ro.inputs[3].default_value = .42; ro.inputs[4].default_value = .03; l.new(ro.outputs[0], p.inputs['Roughness']); base = vm('MULTIPLY', base, vm('SUBTRACT', (.9, .9, .9), vm('MULTIPLY', wet, (.45, .45, .45))))
    else: p.inputs['Roughness'].default_value = ROUGH.get(layer, .7)
    p.inputs['Metallic'].default_value = METAL.get(layer, 0); l.new(base, p.inputs['Base Color'])
    if MODE != 'light' and not glow and layer != 'glass':
        nt = n.new('ShaderNodeTexImage'); nt.image = pic('n-' + layer, True); s = n.new('ShaderNodeSeparateColor'); l.new(nt.outputs[0], s.inputs[0]); c = n.new('ShaderNodeCombineColor'); l.new(s.outputs[0], c.inputs[0]); l.new(s.outputs[1], c.inputs[1]); c.inputs[2].default_value = 1; nm = n.new('ShaderNodeNormalMap'); nm.uv_map = 'uv'; l.new(c.outputs[0], nm.inputs['Color']); st = .8
        if wet is not None: l.new(ma('SUBTRACT', .8, ma('MULTIPLY', wet, .78)), nm.inputs['Strength'])
        else: nm.inputs['Strength'].default_value = st
        l.new(nm.outputs[0], p.inputs['Normal'])
    e = em.outputs['Color']
    if layer in ('emit', 'signs2'):   # letters with a colour of their own keep it
        h = n.new('ShaderNodeSeparateColor'); h.mode = 'HSV'; l.new(col, h.inputs[0]); k = n.new('ShaderNodeMapRange'); l.new(h.outputs[1], k.inputs[0]); k.inputs[1].default_value = .12; k.inputs[2].default_value = .35; hv = n.new('ShaderNodeSeparateColor'); hv.mode = 'HSV'; l.new(e, hv.inputs[0]); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; l.new(k.outputs[0], x.inputs[0]); l.new(e, x.inputs[6]); l.new(hv.outputs[2], x.inputs[7]); e = x.outputs[2]
    gv = n.new('ShaderNodeAttribute'); gv.attribute_name = 'give'; lp = n.new('ShaderNodeLightPath'); seen = ma('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray']); k = ma('ADD', seen, ma('MULTIPLY', ma('SUBTRACT', 1, seen), gv.outputs['Fac'])); l.new(vm('MULTIPLY', col, e), p.inputs['Emission Color']); l.new(ma('MULTIPLY', k, ma('SUBTRACT', 1, g.outputs['Backfacing'])), p.inputs['Emission Strength'])
    m.cycles.emission_sampling = 'FRONT' if glow else 'NONE'; return m
objs = []
for key, (at, nt) in J['parts'].items():
    layer = key.split('@')[0]; a = raw[at:at + nt * 33].reshape(nt, 3, 11)[:, ::-1]; sheets = [(layer, np.ones(nt, bool))]
    if layer == 'emit': s = np.floor(a[:, :, 3].min(1)) >= 1; sheets = [('emit', ~s), ('signs2', s)]
    for ly, pick in sheets:
        b = a[pick].reshape(-1, 11); nn = len(b) // 3
        if not nn: continue
        me = bpy.data.meshes.new(key); me.vertices.add(nn * 3); me.vertices.foreach_set('co', b[:, [0, 2, 1]].ravel()); me.loops.add(nn * 3); me.loops.foreach_set('vertex_index', np.arange(nn * 3, dtype=np.int32)); me.polygons.add(nn); me.polygons.foreach_set('loop_start', np.arange(nn, dtype=np.int32) * 3); me.update()
        me.uv_layers.new(name='uv').data.foreach_set('uv', b[:, 3:5].ravel()); one = lambda v: np.c_[v, np.ones(len(v))].astype(np.float32).ravel()
        for nme, c in (('tint', b[:, 5:8]), ('emit', b[:, 8:11])): me.attributes.new(nme, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', one(c))
        top = b[:, 8:11].max(1); lamp = (b[:, 3] < .01) & (b[:, 4] < .01); gv = np.where(lamp, np.where(top > 20, 11, 1.5), 7) if ly in ('emit', 'signs2') else np.full(len(b), GIVE.get(ly, 2.4)); gv = gv.reshape(-1, 3)[:, :1].repeat(3, 1).ravel(); me.attributes.new('give', 'FLOAT', 'POINT').data.foreach_set('value', gv.astype(np.float32))
        me.materials.append(material(ly, key + ly)); far = key.endswith('@far')
        # the piece before and the pieces after: the same, turned by half
        for k in ([0] if far else [-1, 0, 1] if MODE == 'light' else range(0, 1) if MODE == 'cubes' else range(math.floor((CAM['eye'][2] - 20) / LEN), math.floor((CAM['eye'][2] + 330) / LEN) + 1)) if MODE != 'cubes' or far else (-1, 0, 1):
            if far and MODE == 'light': continue
            o = bpy.data.objects.new(key, me); o.matrix_world = Matrix.Translation((0, CAM['eye'][2] if MODE == 'look' else 0, 0)) if far else Matrix.Translation((0, (k + (k & 1)) * LEN, 0)) @ Matrix.Rotation(math.pi if k & 1 else 0, 4, 'Z'); sc.collection.objects.link(o); objs.append(o)
# cars
flip = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); PAINT = [[.22, .030, .022], [.035, .07, .14], [.075, .035, .028], [.24, .24, .25], [.03, .10, .085], [.035, .035, .04], [.40, .39, .36]]; CM = {}
def car(kind, m, paint, on):   # m: page matrix, columns
    if kind not in CM:
        d = np.load(CARS + '/car%d.npz' % kind); mp = np.load(CARS + '/car%d-maps.npz' % kind); nn = len(d['p']) // 3; me = bpy.data.meshes.new('car'); p = d['p'].reshape(nn, 3, 3)[:, ::-1].reshape(-1, 3); me.vertices.add(nn * 3); me.vertices.foreach_set('co', p[:, [0, 2, 1]].ravel()); me.loops.add(nn * 3); me.loops.foreach_set('vertex_index', np.arange(nn * 3, dtype=np.int32)); me.polygons.add(nn); me.polygons.foreach_set('loop_start', np.arange(nn, dtype=np.int32) * 3); me.update(); u = d['uv'].reshape(nn, 3, 2)[:, ::-1].reshape(-1, 2); me.uv_layers.new(name='uv').data.foreach_set('uv', np.c_[u[:, 0], 1 - u[:, 1]].astype(np.float32).ravel())
        k = d['k'].reshape(nn, 3)[:, 0]
        for i in range(3):
            q = bpy.data.materials.new('car%d' % i); q.use_nodes = True; n, l = q.node_tree.nodes, q.node_tree.links; b = n['Principled BSDF']
            if i == 0:
                def im(a): I = bpy.data.images.new('i', a.shape[1], a.shape[0], float_buffer=True); I.colorspace_settings.name = 'Non-Color'; I.pixels.foreach_set(np.dstack([a, np.ones(a.shape[:2])])[::-1].astype(np.float32).ravel()); t = n.new('ShaderNodeTexImage'); t.image = I; return t
                c, r = im(mp['c']), im(mp['r']); s = n.new('ShaderNodeSeparateColor'); l.new(r.outputs[0], s.inputs[0]); oi = n.new('ShaderNodeObjectInfo'); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; l.new(s.outputs[2], x.inputs[0]); l.new(c.outputs[0], x.inputs[6]); l.new(oi.outputs['Color'], x.inputs[7]); l.new(x.outputs[2], b.inputs['Base Color']); l.new(s.outputs[0], b.inputs['Roughness'])
            else: b.inputs['Base Color'].default_value = (.01, .012, .014, 1); b.inputs['Roughness'].default_value = .06
            if i == 2: b.inputs['Emission Color'].default_value = (1, .85, .7, 1); oi = n.new('ShaderNodeObjectInfo'); l.new(oi.outputs['Alpha'], b.inputs['Emission Strength'])
            me.materials.append(q)
        me.polygons.foreach_set('material_index', np.where(k == 1, 1, np.where(k == 2, 2, 0)).astype(np.int32)); CM[kind] = me
    o = bpy.data.objects.new('car', CM[kind]); o.matrix_world = flip @ Matrix(np.array(m, float).reshape(4, 4).T.tolist()) @ flip; o.color = (*[v * 1.7 for v in paint], 7. * on); sc.collection.objects.link(o)
if MODE == 'look': [car(o['kind'], o['m'], o['paint'], o['on']) for o in CAM['cars']]
else:
    for k in (-1, 0, 1):
        for p in J['parked']:
            q = k & 1; f = p['dir'] * (-1 if q else 1); m = np.eye(4); m[0] = [0, 0, f, 0]; m[2] = [f, 0, 0, 0]; m[2, 0] = -f; m[:, 3] = 0; m = [0, 0, f, 0, 0, 1, 0, 0, -f, 0, 0, 0, -p['x'] if q else p['x'], p['y'], k * LEN + (LEN - p['z'] if q else p['z']), 1]; car(p['kind'], m, [.46, .24, .02] if p['kind'] == 3 else PAINT[p['paint']], 0)
# night sky, brighter at the edge
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Generated'], s.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'POWER'; c = n.new('ShaderNodeClamp'); l.new(s.outputs[2], c.inputs[0]); l.new(c.outputs[0], q.inputs[0]); q.inputs[1].default_value = .45; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; l.new(q.outputs[0], x.inputs[0]); x.inputs[6].default_value = (.040, .046, .095, 1); x.inputs[7].default_value = (.008, .016, .046, 1); l.new(x.outputs[2], n['Background'].inputs[0])
say('street ready')
def camera(eye, look, up, fov, ortho=False):
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); c.clip_end = 2000; o = bpy.data.objects.new('c', c); f = Vector((look[0], look[2], look[1])).normalized(); u = Vector((up[0], up[2], up[1])); r = f.cross(u).normalized(); u = r.cross(f); o.matrix_world = Matrix(((r.x, u.x, -f.x, eye[0]), (r.y, u.y, -f.y, eye[2]), (r.z, u.z, -f.z, eye[1]), (0, 0, 0, 1))); sc.collection.objects.link(o); sc.camera = o; return o
if MODE == 'look':
    out = sys.argv[4]; cy.samples = int(sys.argv[5]) if len(sys.argv) > 5 else 48; k = float(sys.argv[6]) if len(sys.argv) > 6 else 1; sc.render.resolution_x = int(402 * k); sc.render.resolution_y = int(874 * k); cy.use_denoising = True
    camera(CAM['eye'], [a - b for a, b in zip(CAM['at'], CAM['eye'])], CAM['up'], CAM['fov']); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 1.0
    v = n.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = .0036; v.inputs['Color'].default_value = (.9, .9, .95, 1); v.inputs['Anisotropy'].default_value = .2; box = bpy.data.meshes.new('air'); X, Y0, Y1, Z = 60, CAM['eye'][2] - 5, CAM['eye'][2] + 420, 90; vs = [(x, y, z) for x in (-X, X) for y in (Y0, Y1) for z in (-1, Z)]; box.from_pydata(vs, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); mv = bpy.data.materials.new('air'); mv.use_nodes = True; N = mv.node_tree.nodes; N.clear(); vo = N.new('ShaderNodeVolumeScatter'); vo.inputs['Density'].default_value = .0036; vo.inputs['Color'].default_value = (.9, .9, .95, 1); ou = N.new('ShaderNodeOutputMaterial'); mv.node_tree.links.new(vo.outputs[0], ou.inputs['Volume']); box.materials.append(mv); sc.collection.objects.link(bpy.data.objects.new('air', box)); cy.volume_bounces = 0
    sc.render.filepath = out; bpy.ops.render.render(write_still=True); say('picture')
elif MODE == 'light':
    spp = int(sys.argv[4]) if len(sys.argv) > 4 else 64; A = J['atlas']; C = np.array(J['charts'], np.float32); P, N, ID = [], [], []
    for c in C:
        o, U, V, nn, (x, y, w_, h) = c[:3], c[3:6], c[6:9], c[9:12], c[12:].astype(int); i, j = np.meshgrid(np.arange(w_), np.arange(h)); lu, lv = np.linalg.norm(U), np.linalg.norm(V); a = np.clip(i / (w_ - 1), min(.5, .03 / lu), 1 - min(.5, .03 / lu)); b = np.clip(j / (h - 1), min(.5, .03 / lv), 1 - min(.5, .03 / lv)); P.append((o + a[..., None] * U + b[..., None] * V + nn * .015).reshape(-1, 3)); N.append(np.broadcast_to(nn, (w_ * h, 3))); ID.append(((y + j) * A + x + i).ravel())
    P, N, ID = map(np.concatenate, (P, N, ID)); say(len(P), 'points of the atlas')
    def probe(P, N, spp):   # one small face for each point; the light on it is baked into one pixel
        k = len(P); S = int(math.ceil(math.sqrt(k))); P = P[:, [0, 2, 1]].astype(np.float32); N = N[:, [0, 2, 1]].astype(np.float32); a = np.where(np.abs(N[:, 2:3]) > .9, [[1, 0, 0]], [[0, 0, 1]]); T = np.cross(a, N); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(N, T); e = .004; v = np.stack([P - e * T - e * B, P + e * T - e * B, P + e * T + e * B, P - e * T + e * B], 1).reshape(-1, 3).astype(np.float32)
        me = bpy.data.meshes.new('probe'); me.vertices.add(k * 4); me.vertices.foreach_set('co', v.ravel()); me.loops.add(k * 4); me.loops.foreach_set('vertex_index', np.arange(k * 4, dtype=np.int32)); me.polygons.add(k); me.polygons.foreach_set('loop_start', np.arange(k, dtype=np.int32) * 4); me.update(); i = np.arange(k); u = np.stack([i % S, i // S], 1).astype(np.float32); uv = np.stack([u, u + [1, 0], u + [1, 1], u + [0, 1]], 1).reshape(-1, 2) / S; me.uv_layers.new(name='uv').data.foreach_set('uv', uv.astype(np.float32).ravel())
        m = bpy.data.materials.new('p'); m.use_nodes = True; nd = m.node_tree.nodes; nd.clear(); d = nd.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (1, 1, 1, 1); o_ = nd.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(d.outputs[0], o_.inputs[0]); t = nd.new('ShaderNodeTexImage'); I = bpy.data.images.new('b', S, S, float_buffer=True); I.colorspace_settings.name = 'Non-Color'; t.image = I; nd.active = t; me.materials.append(m)
        o = bpy.data.objects.new('probe', me); sc.collection.objects.link(o)
        for q in ('camera', 'diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'): setattr(o, 'visible_' + q, False)
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; cy.samples = spp; sc.render.bake.use_pass_color = False; sc.render.bake.use_pass_direct = sc.render.bake.use_pass_indirect = True; bpy.ops.object.bake(type='DIFFUSE', margin=0, use_clear=True); r = np.empty(S * S * 4, np.float32); I.pixels.foreach_get(r); bpy.data.objects.remove(o); return r.reshape(-1, 4)[:k, :3] * math.pi
    lum = lambda a: a @ np.array([.2126, .7152, .0722], np.float32); E = probe(P, N, spp); say('light on the walls, mean', lum(E).mean())
    # where it comes from: three tilted looks at the same point
    a = np.where(np.abs(N[:, 1:2]) > .9, [[1, 0, 0]], [[0, 1, 0]]); T = np.cross(a, N); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(N, T); D = 0
    for q in range(3): f = q * 2 * math.pi / 3; b = (N + math.sqrt(2) * (math.cos(f) * T + math.sin(f) * B)) / math.sqrt(3); D = D + b * lum(probe(P, b, max(12, spp // 4)))[:, None]
    D = D / (lum(E)[:, None] + 1e-5) * .62; L = np.linalg.norm(D, axis=1)[:, None]; D *= np.minimum(1, .96 / np.maximum(L, 1e-6)); say('directions')
    nx, ny, nz = 18, 28, int(LEN / 3); z, y, x = np.meshgrid(np.arange(nz), np.arange(ny), np.arange(nx), indexing='ij'); p = np.stack([-17 + x * 2., .6 + y * 2., 1.5 + z * 3.], -1).reshape(-1, 3); ax = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float); r = probe(np.repeat(p, 6, 0), np.tile(ax, (len(p), 1)), spp * 2)
    np.savez(W + '/light.npz', E=E, D=D, ID=ID, ch=np.repeat(np.arange(len(C)), (C[:, 14] * C[:, 15]).astype(int)), air=r.reshape(nz, ny, nx, 6, 3), A=A); say('air, mean', lum(r).mean())
else:   # mirror pictures: what a wet or shiny thing sees, x y z of the page as in draw.js
    cy.samples = int(sys.argv[4]) if len(sys.argv) > 4 else 64; cy.use_denoising = True; Z = 128; sc.render.resolution_x = sc.render.resolution_y = Z; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Raw'; F = []
    for i in range(3):
        # sides as a cube wants them: row 0 = top of the picture as WebGL counts, page axes: right of the picture (s) and down (t) for each side
        for d, s_, t_ in (((1, 0, 0), (0, 0, -1), (0, -1, 0)), ((-1, 0, 0), (0, 0, 1), (0, -1, 0)), ((0, 1, 0), (1, 0, 0), (0, 0, 1)), ((0, -1, 0), (1, 0, 0), (0, 0, -1)), ((0, 0, 1), (1, 0, 0), (0, -1, 0)), ((0, 0, -1), (-1, 0, 0), (0, -1, 0))):
            u = tuple(-v for v in t_); c = camera([0, 11, i * 40 + 20], d, u, 90); f = np.cross(np.array(d, float)[[0, 2, 1]], np.array(u, float)[[0, 2, 1]])[[0, 2, 1]]; turn = float(f @ np.array(s_, float)) < 0   # my right against the side's right
            sc.render.filepath = W + '/cube.exr'; bpy.ops.render.render(write_still=True); I = bpy.data.images.load(W + '/cube.exr'); a = np.empty(Z * Z * 4, np.float32); I.pixels.foreach_get(a); bpy.data.images.remove(I); a = a.reshape(Z, Z, 4)[::-1, :, :3]; F.append(a[:, ::-1] if turn else a)
    np.save(W + '/cubes.npy', np.stack(F).astype(np.float32)); say('mirror pictures')
    try:
        from PIL import Image; import os; a = np.stack(F).reshape(3, 6, Z, Z, 3).transpose(0, 2, 1, 3, 4).reshape(3 * Z, 6 * Z, 3); Image.fromarray((np.clip(a / 24, 0, 1) ** (1 / 3) * 255 + .5).astype(np.uint8)).save(os.path.dirname(os.path.abspath(__file__)) + '/mirrors.webp', quality=90, method=5)
    except ImportError: pass
