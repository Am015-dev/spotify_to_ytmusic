"""The driver of the race cars: one body of the free people library, seated, both hands on the wheel, cut off below the rim of the cockpit (see SOURCES.md).  <python with bpy> driver.py <avatar folder> <out .js>
Car units: x ahead, y up, z to the right; 0 = middle of the cockpit rim. 23 units are a metre. Parts: 0 overall, 1 gloves, 2 skin. The helmet is made in cars3d.js."""
import bpy, sys, glob, math, json, base64, numpy as np
from mathutils import Vector, Matrix
src, out = sys.argv[-2:]; U = 23.; TRIS = 2300
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; up = lambda: bpy.context.view_layer.update()
bpy.ops.wm.fbx_import(filepath=next(f for f in glob.glob(src + '/Export/*.fbx') if 'facial' not in f)); rig = next(o for o in sc.objects if o.type == 'ARMATURE'); body = max((o for o in sc.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
P = rig.pose.bones; B = lambda s: P['Bip01 ' + s]; up(); M = rig.matrix_world; hd = lambda s: M @ B(s).head
left = (hd('L UpperArm') - hd('R UpperArm')).normalized(); ahead = hd('L Toe0') + hd('R Toe0') - hd('L Foot') - hd('R Foot'); ahead.z = 0; ahead.normalize(); k = 1 if hd('Head').z < 10 else .01; m = 1 / k
def rot(n, q): b = B(n); R = M.inverted().to_3x3().normalized().to_4x4() @ q.to_matrix().to_4x4() @ M.to_3x3().normalized().to_4x4(); h = b.head.copy(); b.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ b.matrix; up()
def aim(n, child, to): a = (hd(child) - hd(n)).normalized(); rot(n, a.rotation_difference((to - hd(n)).normalized()))
from mathutils import Quaternion
rot('Spine', Quaternion(left, math.radians(-14))); rot('Neck', Quaternion(left, math.radians(12)))   # leans back, looks ahead
base = (hd('L UpperArm') + hd('R UpperArm')) / 2   # between the shoulders: 13 units behind and 3.4 above the middle of the rim
W = lambda x, y, z: base + (ahead * (x + 11.6) - left * z + Vector((0, 0, 1)) * (y - 3.2)) * (m / U)   # a place in the car -> a place in the library's room
for s, e in (('L', -1), ('R', 1)):
    hand = W(-.7, 4.0, e * 3.9); a, f = (hd(s + ' Forearm') - hd(s + ' UpperArm')).length, (hd(s + ' Hand') - hd(s + ' Forearm')).length; o = hd(s + ' UpperArm'); v = hand - o; d = min(v.length, (a + f) * .985); v.normalize(); t = (a * a - f * f + d * d) / (2 * d); h = math.sqrt(max(0, a * a - t * t)); down = -left * e * .75 - Vector((0, 0, 1)); down = (down - v * down.dot(v)).normalized()
    aim(s + ' UpperArm', s + ' Forearm', o + v * t + down * h); aim(s + ' Forearm', s + ' Hand', o + v * d); aim(s + ' Hand', s + ' Finger2', W(1.2, 5.0, e * 3.3))
    for q in '1234':
        for j, g in (('', 50), ('1', 60), ('2', 40)): rot(f'{s} Finger{q}{j}', Quaternion((hd(s + ' Finger1') - hd(s + ' Finger4')).normalized() * (-1 if s == 'L' else 1), math.radians(g)))
me = bpy.data.meshes.new_from_object(body.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(body.matrix_world); names = [s.name.lower() for s in body.material_slots]; gi = {g.index: g.name for g in body.vertex_groups}
hand = [max(v.groups, key=lambda g: g.weight).group if v.groups else -1 for v in body.data.vertices]; hand = [('Hand' in gi.get(g, '') or 'Finger' in gi.get(g, '')) for g in hand]; headv = [max(v.groups, key=lambda g: g.weight).group if v.groups else -1 for v in body.data.vertices]; HEADB = {'Head', 'Neck'}
wh = lambda i: 1 if hand[i] else 0
co = [Vector(v.co) for v in me.vertices]; R = lambda p: ((p - base).dot(ahead) * U * k - 11.6, (p - base).z * U * k + 3.2, -(p - base).dot(left) * U * k); pt = [R(p) for p in co]
head = R(hd('Head')); print('head bone at', [round(q, 2) for q in head], 'hands', [round(q, 2) for q in R(hd('L Hand'))], [round(q, 2) for q in R(hd('R Hand'))])
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); lay = bm.faces.layers.int.new('part')
for f in bm.faces: n = names[f.material_index]; f[lay] = 2 if 'head' in n else 1 if sum(hand[v.index] for v in f.verts) > len(f.verts) / 2 else 0
kill = [f for f in bm.faces if 'opacity' in names[f.material_index] or all(pt[v.index][1] < -3.5 for v in f.verts) or all(pt[v.index][1] > head[1] + 2.4 for v in f.verts)]; 
for v in bm.verts: v.co = pt[v.index]
bmesh.ops.delete(bm, geom=kill, context='FACES')
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.01); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('d', me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
# folds of the overall: the plain arms and back get cloth, then the shape is made light again and keeps the fine normals
sub = ob.modifiers.new('s', 'SUBSURF'); sub.levels = 2; tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = 1.5; tx.noise_depth = 2; tx.contrast = 1.6; vg = ob.vertex_groups.new(name='cloth'); up()
part = [p.value for p in me.attributes['part'].data]; cl = {v for f in me.polygons if part[f.index] == 0 for v in f.vertices}; vg.add(list(cl), 1., 'REPLACE'); dm = ob.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = .85; dm.mid_level = .42; dm.vertex_group = 'cloth'; dm.texture_coords = 'LOCAL'; up()
hi = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); full = bpy.data.objects.new('hi', hi); sc.collection.objects.link(full); low = bpy.data.objects.new('lo', hi.copy()); sc.collection.objects.link(low); de = low.modifiers.new('x', 'DECIMATE'); de.ratio = TRIS / sum(len(f.vertices) - 2 for f in hi.polygons)
dt = low.modifiers.new('n', 'DATA_TRANSFER'); dt.object = full; dt.use_loop_data = True; dt.data_types_loops = {'CUSTOM_NORMAL'}; dt.loop_mapping = 'POLYINTERP_NEAREST'; up(); lo = bpy.data.meshes.new_from_object(low.evaluated_get(bpy.context.evaluated_depsgraph_get())); lo.calc_loop_triangles(); pa = [p.value for p in lo.attributes['part'].data]
seen, V, I = {}, [], []
for t in lo.loop_triangles:
    for l in t.loops: v = lo.vertices[lo.loops[l].vertex_index].co; n = lo.corner_normals[l].vector; key = tuple(round(q * 100) for q in v) + tuple(round(q * 40) for q in n) + (pa[t.polygon_index],); I.append(seen.setdefault(key, len(seen)))
keys = list(seen); b = lambda a: base64.b64encode(a.tobytes()).decode(); K = np.array(keys)
js = {'p': b(K[:, :3].astype('<i2')), 'n': b(K[:, 3:6].astype('i1')), 'k': b(K[:, 6].astype('u1')), 'i': b(np.array(I, '<u2')), 'head': [round(q, 2) for q in head]}
open(out, 'w').write('/* Made by scan/driver.py, do not edit: the driver without his helmet. p = place * 100, n = normal * 40, k = part (0 overall, 1 gloves, 2 skin), i = triangles. Source and licence: scan/SOURCES.md */\nvar DRIVER3 = ' + json.dumps(js) + ';\n'); print('triangles', len(I) // 3, 'points', len(keys), 'box', K[:, :3].min(0) / 100, K[:, :3].max(0) / 100)
