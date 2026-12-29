"""python look.py <folder of make.py> <out.png>: the painted ship in Blender, from the camera of the flight and from the side, to judge shape and paint before the game"""
import sys, bpy, numpy as np, math
from mathutils import Vector as V, Matrix
d, out = sys.argv[1:3]; Z = np.load(d + '/bake.npz'); A = Z['A']; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; tw = np.repeat(A[0::3, 9] >= 100, 3); B = A[tw].copy(); B[:, 2] *= -1; B[:, 5] *= -1; B = B.reshape(-1, 3, 10)[:, ::-1].reshape(-1, 10); n0 = len(A)
C = np.vstack([A, B]); m = bpy.data.meshes.new('s'); m.from_pydata(C[:, :3].tolist(), [], np.arange(len(C)).reshape(-1, 3).tolist()); o = bpy.data.objects.new('s', m); sc.collection.objects.link(o); u = m.uv_layers.new(name='uv'); u.data.foreach_set('uv', np.column_stack([C[:, 6], 1 - C[:, 7]]).ravel()); m.polygons.foreach_set('use_smooth', [True] * (len(C) // 3)); m.normals_split_custom_set(C[:, 3:6].tolist())
mt = bpy.data.materials.new('x'); mt.use_nodes = True; T, L = mt.node_tree.nodes, mt.node_tree.links; p = T['Principled BSDF']; m.materials.append(mt)
def img(n): t = T.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{d}/{n}.png'); t.image.colorspace_settings.name = 'Non-Color'; s = T.new('ShaderNodeSeparateColor'); L.new(t.outputs[0], s.inputs[0]); return s, t
c, _ = img('c'); r, _ = img('m'); _, nt = img('n')
def sq(s): a = T.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; L.new(s, a.inputs[0]); L.new(s, a.inputs[1]); return a.outputs[0]
tot = None
for k, col in enumerate([(.215, .085, .53), (.62, .17, .02), (1, .98, .95)]):
    v = T.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs[0].default_value = col; L.new(sq(c.outputs[k]), v.inputs['Scale'])
    if tot is None: tot = v.outputs[0]
    else: a = T.new('ShaderNodeVectorMath'); a.operation = 'ADD'; L.new(tot, a.inputs[0]); L.new(v.outputs[0], a.inputs[1]); tot = a.outputs[0]
L.new(tot, p.inputs['Base Color']); L.new(r.outputs[1], p.inputs['Roughness']); L.new(r.outputs[2], p.inputs['Metallic'])
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.render.resolution_x = 900; sc.render.resolution_y = 560; sc.view_settings.view_transform = 'AgX'
for loc, col, e, sz in (((.5, 1.5, -5), (.2, .8, 1), 260, 3), ((.5, 1, 5), (1, .35, .8), 260, 3), ((3, 6, 1), (.7, .8, 1), 160, 2)):
    l = bpy.data.lights.new('l', 'AREA'); l.color = col; l.energy = e; l.size = sz; q = bpy.data.objects.new('l', l); q.location = loc; q.rotation_euler = (-V(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .06, .10, 1)
cam = bpy.data.cameras.new('c'); cam.lens = 60; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; from PIL import Image; P = []
for i, dd in enumerate([(-1, .62, .0), (-.9, .55, .9), (1, .5, .8), (.02, 1, .01)]):
    z = V(dd).normalized(); x = V((0, 1, 0)).cross(z).normalized(); y = z.cross(x); co.matrix_world = Matrix.Translation(z * 7.6 + V((.05, 0, 0))) @ Matrix((x, y, z)).transposed().to_4x4(); sc.render.filepath = f'{d}/v{i}.png'; bpy.ops.render.render(write_still=True); P.append(Image.open(f'{d}/v{i}.png').convert('RGB'))
W = Image.new('RGB', (1800, 1120)); [W.paste(p, (i % 2 * 900, i // 2 * 560)) for i, p in enumerate(P)]; W.save(out)
