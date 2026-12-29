"""One scanned plant -> one square picture (see SOURCES.md).  <python with bpy> plants.py <folder with m.gltf> <objects: all, or numbers 0,2> <turn in degrees> <copies in a clump> <share cut off below> <out stem>
Writes the same two pictures as people.py and <stem>.json with the height of the plant as a share of the cell."""
import bpy, sys, os, math, json, random, numpy as np
from mathutils import Matrix, Vector
src, pick, rot, clump, cut, out = sys.argv[-6:]; rot, clump, cut = float(rot), int(clump), float(cut)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=src + '/m.gltf')
O = sorted((o for o in sc.objects if o.type == 'MESH'), key=lambda o: o.name); O = O if pick == 'all' else [O[int(i)] for i in pick.split(',')]
for m in {s.material for o in O for s in o.material_slots if s.material}:
    t = m.node_tree; pr = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); L = t.links.new; add = t.nodes.new; ln = lambda k: pr.inputs[k].links[0].from_socket if pr.inputs[k].links else None; c, a, n = ln('Base Color'), ln('Alpha'), ln('Normal')
    d = add('ShaderNodeBsdfDiffuse'); o = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL')
    if c: L(c, d.inputs[0])
    if n: L(n, d.inputs['Normal'])
    if not a and c: a = add('ShaderNodeMath'); a.operation = 'GREATER_THAN'; a.inputs[1].default_value = .004; L(c, a.inputs[0]); a = a.outputs[0]   # these pictures are black beside the leaf
    if a: x = add('ShaderNodeMixShader'); L(a, x.inputs[0]); L(add('ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); L(d.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0])
    else: L(d.outputs[0], o.inputs[0])
    m.pass_index = 0
Q, R = [], random.Random(5)
for o in O:
    me = o.data.copy(); me.transform(o.matrix_world); b = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', b); b = b.reshape(-1, 3); me.transform(Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Translation((-(b[:, 0].min() + b[:, 0].max()) / 2, -(b[:, 1].min() + b[:, 1].max()) / 2, -b[:, 2].min()))); Q.append((me, np.ptp(b, 0)))
for o in list(sc.objects): bpy.data.objects.remove(o)
wide = max(q[1][0] for q in Q); print('objects', len(Q), [np.round(q[1], 2).tolist() for q in Q])
for i in range(max(clump, 1)):
    me = Q[i % len(Q)][0]; o = bpy.data.objects.new(f'p{i}', me); sc.collection.objects.link(o)
    if clump > 1: u = (i + .5) / clump - .5; o.location = (u * wide * clump * .10, R.uniform(-.4, .4) * wide, 0); o.rotation_euler = (0, 0, R.uniform(0, 6.28)); s = R.uniform(.7, 1.1) * (1 - 1.1 * u * u); o.scale = (s, s, s)
bpy.context.view_layer.update(); P = np.array([(o.matrix_world @ Vector(c))[:] for o in sc.objects for c in o.bound_box]); x0, x1, h = P[:, 0].min(), P[:, 0].max(), P[:, 2].max(); low = h * cut; h -= low; S = max(x1 - x0, h) * 1.02
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = S; c.clip_end = 500; co = bpy.data.objects.new('c', c); co.location = ((x0 + x1) / 2, -100, low + S / 2 - S * .005); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/passes.py').read()); shoot(512, 512, out, S * .12, 48); json.dump({'h': round(h / S, 3)}, open(out + '.json', 'w'))
