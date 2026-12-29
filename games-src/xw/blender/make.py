"""hulls: python make.py <out> ship <name> [picture.png]   -> <out>/<name>.npz + numbers.   sheets: python make.py <out> sheet a|b"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import kit
out, what, name = sys.argv[1:4]; t = time.time(); os.makedirs(out, exist_ok=True)
if what == 'ship':
    from ships import SHIPS
    f, seed = SHIPS[name]; res = {}
    for Q in (2, 1, 0):
        wipe(); s = Ship(Q, seed); f(s); res['v%d' % Q] = A = s.bake(); m = A[:, 12] == 1; print(name, 'Q', Q, 'stored', len(A) // 3, 'drawn', (len(A) + m.sum()) // 3, 'parts', len(s.obs), round(time.time() - t, 1), 's', flush=True)
        if Q == 2: res['eng'] = np.array(s.eng, float); res['fx'] = np.array(s.fx, float).reshape(-1, 5)
    np.savez_compressed(f'{out}/{name}.npz', **{k: v.astype('f4') for k, v in res.items()})
if what == 'sheet':   # two sheets that repeat: a = armour (large calm plates, 3 units wide), b = machinery (1 unit). Real parts, baked flat: normals; closed corners, shade of the plate, height
    wipe(); R = random.Random(5 if name == 'a' else 9); T = 3. if name == 'a' else 1.; PX = 2048 if name == 'a' else 1024; P, F, C = [], [], []; sc = bpy.context.scene
    def slab(x0, x1, y0, y1, z, c, cut=0, z0=-.03):   # c = its shade
        k = len(P); q = [(x0 + cut, y0), (x1 - cut, y0), (x1, y0 + cut), (x1, y1 - cut), (x1 - cut, y1), (x0 + cut, y1), (x0, y1 - cut), (x0, y0 + cut)] if cut else [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; n = len(q); P.extend([(a, b, z0) for a, b in q] + [(a, b, z) for a, b in q]); F.append(tuple(k + n + i for i in range(n))); C.append(c)
        for i in range(n): F.append((k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i)); C.append(c)
    def rod(a, b, r, z, c, n=10):
        k = len(P); ax = 0 if abs(b[0] - a[0]) > abs(b[1] - a[1]) else 1
        for p in (a, b):
            for i in range(n): q = 2 * PI * i / n; P.append((p[0] + (math.cos(q) * r if ax else 0), p[1] + (0 if ax else math.cos(q) * r), z + math.sin(q) * r))
        for i in range(n): q = (k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i); F.append(q[::-1] if ax else q); C.append(c)
    def knob(x, y, r, z, c, n=10): k = len(P); P.extend([(x + math.cos(2 * PI * i / n) * r * e, y + math.sin(2 * PI * i / n) * r * e, h) for e, h in ((1, z - .01), (1, z + r * .3), (.7, z + r * .55)) for i in range(n)]); F.append(tuple(k + 2 * n + i for i in range(n))); C.append(c); [(F.append((k + l * n + i, k + l * n + (i + 1) % n, k + (l + 1) * n + (i + 1) % n, k + (l + 1) * n + i)), C.append(c)) for l in (0, 1) for i in range(n)]
    def split(x0, x1, y0, y1, d, small, stop):
        w, h = x1 - x0, y1 - y0
        if d == 0 or w * h < small or (d < 3 and R.random() < stop): return [(x0, x1, y0, y1)]
        q = R.uniform(.32, .68)
        if w > h * R.uniform(.8, 1.25): m = lerp(x0, x1, q); return split(x0, m, y0, y1, d - 1, small, stop) + split(m, x1, y0, y1, d - 1, small, stop)
        m = lerp(y0, y1, q); return split(x0, x1, y0, m, d - 1, small, stop) + split(x0, x1, m, y1, d - 1, small, stop)
    P += [(-T, -T, -.02), (2 * T, -T, -.02), (2 * T, 2 * T, -.02), (-T, 2 * T, -.02)]; F.append((0, 1, 2, 3)); C.append(.3)
    if name == 'a':
        g = .0028
        for x0, x1, y0, y1 in split(0, T, 0, T, 6, .16, .16):
            z = R.choice([0, 0, 0, .003]); c = R.uniform(.25, .72); w, h = x1 - x0, y1 - y0; slab(x0 + g, x1 - g, y0 + g, y1 - g, z, c, R.choice([0, 0, 0, 0, 0, 0, .02])); k = R.random()
            if k < .42 or min(w, h) < .2: pass   # calm
            elif k < .62: a, b = w * R.uniform(.22, .36), h * R.uniform(.22, .36); mx, my = x0 + w * R.uniform(.42, .58), y0 + h * R.uniform(.42, .58); slab(mx - a, mx + a, my - b, my + b, z + .006, c + R.uniform(-.12, .12), .03)
            elif k < .78:   # hatch with two hinges
                a, b = min(.13, w * .3), min(.09, h * .3); mx, my = lerp(x0 + a * 1.3, x1 - a * 1.3, R.random()), lerp(y0 + b * 1.4, y1 - b * 1.4, R.random()); slab(mx - a, mx + a, my - b, my + b, z + .0045, c - .15, .018); slab(mx - a + .008, mx + a - .008, my - b + .008, my + b - .008, z + .009, c + .05, .014); [slab(mx + q * a * .5 - .012, mx + q * a * .5 + .012, my + b - .012, my + b + .008, z + .014, .8) for q in (-1, 1)]
            elif k < .88:   # slats
                a, n = min(.14, w * .32), 5; mx, my = lerp(x0 + a * 1.2, x1 - a * 1.2, R.random()), lerp(y0 + .08, y1 - .08, R.random()); [slab(mx - a, mx + a, my + (i - 2) * .022 - .006, my + (i - 2) * .022 + .006, z + .010, c - .1) for i in range(n)]
            else: my = lerp(y0 + .05, y1 - .05, R.random()); slab(x0 + .03, x1 - .03, my - .012, my + .012, z + .010, c + .15, .006)
            if w > .25 and R.random() < .5:   # stencils: a line of small signs, a warning bar, an arrow
                mx, my, q = x0 + w * R.uniform(.12, .5), y0 + .035, R.random()
                if q < .55:
                    for l in range(R.choice([1, 2, 2])):
                        x = mx
                        for _ in range(R.randint(4, 9)): e = R.choice([.006, .009, .009, .012]); (R.random() < .85) and slab(x, x + e, my + l * .022, my + l * .022 + .013, z + .0006, 1); x += e + .004
                elif q < .8: [slab(mx + i * .024, mx + i * .024 + .013, my, my + .030, z + .0006, 1) for i in range(6)]
                else: slab(mx, mx + .07, my + .010, my + .017, z + .0006, 1); slab(mx + .07, mx + .085, my, my + .027, z + .0006, 1)
            if min(w, h) > .16 and R.random() < .6:   # rivets, small, all along two rims
                n = int((w - .04) / .035); [knob(x0 + .02 + (w - .04) * i / n, y, .0045, z, .7, 6) for i in range(n + 1) for y in (y0 + .014, y1 - .014)]
            elif R.random() < .5:   # screws only in the corners
                [knob(x, y, .0075, z, .85, 8) for x in (x0 + .03, x1 - .03) for y in (y0 + .03, y1 - .03)]
    else:
        for x0, x1, y0, y1 in split(0, T, 0, T, 9, .008, .12):
            z = R.uniform(.0, .06) ** 1.0; c = R.uniform(.1, .9); w, h = x1 - x0, y1 - y0; k = R.random(); g = .004
            if k < .62: slab(x0 + g, x1 - g, y0 + g, y1 - g, z, c, .008 if min(w, h) > .05 else 0); (min(w, h) > .06 and R.random() < .6) and slab(x0 + w * .25, x1 - w * .25, y0 + h * .25, y1 - h * .25, z + .012, c - .2, .006)
            elif k < .80: n = max(3, int(w / .016)); [slab(x0 + (i + .2) * w / n, x0 + (i + .75) * w / n, y0 + g, y1 - g, z * .6 + .01, c) for i in range(n)]
            else: slab(x0 + g, x1 - g, y0 + g, y1 - g, z * .4, c - .1); knob((x0 + x1) / 2, (y0 + y1) / 2, min(w, h) * .34, z * .4 + .01, .8, 16)
        for y, r, c in ((.13, .014, .9), (.165, .010, .6), (.47, .018, .8), (.83, .012, .95), (.86, .012, .5)):
            rod((0, y), (T, y), r, .055 + r, c); [slab(x, x + .03, y - r * 1.7, y + r * 1.7, .06 + r * 2.1, .3) for x in (.2, .7)]
        rod((.31, 0), (.31, T), .012, .085, .85); rod((.76, 0), (.76, T), .009, .08, .6)
    m = bpy.data.meshes.new('s'); m.from_pydata(P, [], F); at = m.attributes.new('shade', 'FLOAT', 'FACE'); at.data.foreach_set('value', C); o = bpy.data.objects.new('s', m); sc.collection.objects.link(o); q = o.modifiers.new('b', 'BEVEL'); q.width = .0035 if name == 'a' else .0028; q.segments = 2; q.limit_method = 'ANGLE'; q.angle_limit = .8; obs = [o]
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            if i or j: d = o.copy(); d.location = (i * T, j * T, 0); sc.collection.objects.link(d); obs.append(d)
    bpy.ops.mesh.primitive_plane_add(size=T, location=(T / 2, T / 2, .15)); pl = bpy.context.object; hi = max(p[2] for p in P); mt = bpy.data.materials.new('x'); mt.use_nodes = True; N, L = mt.node_tree.nodes, mt.node_tree.links; em = N.new('ShaderNodeEmission'); atn = N.new('ShaderNodeAttribute'); atn.attribute_name = 'shade'; geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); mp = N.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -.02; mp.inputs[2].default_value = hi; L.new(geo.outputs['Position'], sep.inputs[0]); L.new(sep.outputs[2], mp.inputs[0]); cb = N.new('ShaderNodeCombineColor'); L.new(atn.outputs['Fac'], cb.inputs[1]); L.new(mp.outputs[0], cb.inputs[2]); L.new(cb.outputs[0], em.inputs[0]); ou = [q for q in N if q.type == 'OUTPUT_MATERIAL'][0]
    bs = N['Principled BSDF']; m.materials.append(mt); low = bpy.data.materials.new('low'); low.use_nodes = True; pl.data.materials.append(low); sc.render.engine = 'CYCLES'; bk = sc.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion = .02; bk.max_ray_distance = .4; bk.margin = 0; res = {}
    bpy.context.scene.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .10 if name == 'a' else .07
    for kind, spp in (('NORMAL', 6), ('AO', 20), ('EMIT', 6)):
        if kind == 'EMIT': L.new(em.outputs[0], ou.inputs[0])
        im = bpy.data.images.new(kind, PX, PX, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; tn = low.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = im; low.node_tree.nodes.active = tn; sc.cycles.samples = spp
        for q in bpy.context.selected_objects: q.select_set(False)
        for q in obs: q.select_set(True)
        pl.select_set(True); bpy.context.view_layer.objects.active = pl; bpy.ops.object.bake(type=kind); res[kind] = np.array(im.pixels).reshape(PX, PX, 4)[::-1]; print(name, kind, round(time.time() - t, 1), 's', flush=True)
    from PIL import Image
    Image.fromarray((np.clip(res['NORMAL'][..., :3], 0, 1) * 255).astype('u1')).save(f'{out}/sheet-{name}-n.png'); e = res['EMIT']; Image.fromarray((np.clip(np.dstack([res['AO'][..., 0], e[..., 1], e[..., 2]]), 0, 1) * 255).astype('u1')).save(f'{out}/sheet-{name}-m.png')
if what == 'look':   # clay picture of the shapes only: three views
    from ships import SHIPS
    f, seed = SHIPS[name]; wipe(); s = Ship(2, seed); f(s); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = True; sc.render.resolution_x = 760; sc.render.resolution_y = 480; sc.view_settings.view_transform = 'AgX'
    for m, c in zip(bpy.data.materials, [(.30, .31, .33), (.40, .05, .05), (.06, .065, .075), (.35, .33, .30), (.30, .22, .13), (.002,) * 3, (.01, .03, .05), (1, .8, .6), (.5,) * 3, (.05,) * 3, (.30, .31, .33)]):
        m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*c, 1); p.inputs['Roughness'].default_value = .45; p.inputs['Metallic'].default_value = .4
    for o, part, st, mir in s.obs:
        for q in o.modifiers:
            if q.type == 'BEVEL': q.material = -1
        if mir: d = o.copy(); bpy.context.scene.collection.objects.link(d); d.scale = (1, 1, -1)
    L = bpy.data.lights.new('l', 'SUN'); L.energy = 5; L.angle = .02; l = bpy.data.objects.new('l', L); l.rotation_euler = V((.5, -.8, -.45)).to_track_quat('-Z', 'Y').to_euler(); l.rotation_euler = V((.4, -.8, .5)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .32, .45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
    cam = bpy.data.cameras.new('c'); cam.lens = 60; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    from mathutils import Matrix
    for i, d in enumerate([(1, .62, .85), (-1, .55, .80), (.02, 1, .12)]):
        z = V(d).normalized(); x = V((0, 1, 0)).cross(z).normalized(); y = z.cross(x); co.matrix_world = Matrix.Translation(z * 8.2 + V((.1, 0, 0))) @ Matrix((x, y, z)).transposed().to_4x4(); sc.render.filepath = f'{out}/{name}-{i}.png'; bpy.ops.render.render(write_still=True)
    print(name, round(time.time() - t, 1), 's')
