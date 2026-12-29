"""python make.py <out> [size]: builds the ship of model.py, unwraps it, bakes place, normal, closed corners, paint and rims into pictures (npz) and writes the triangles. paint.py makes the surfaces of it."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from model import *
out = sys.argv[1]; PX = int(sys.argv[2]) if len(sys.argv) > 2 else 1536; os.makedirs(out, exist_ok=True); t = time.time(); say = lambda *a: print(*a, round(time.time() - t, 1), 's', flush=True)
wipe(); s = Ship(2, 7); ship(s); dg = bpy.context.evaluated_depsgraph_get(); P, F, N, PM, ED, PT = [], [], [], [], [], []
for o, part, st, mir in s.obs:
    m = o.evaluated_get(dg).to_mesh(); n0 = len(P); P += [tuple(v.co) for v in m.vertices]; pm = [p.material_index for p in m.polygons]
    e2f = {}
    for f in m.polygons:
        for k in f.edge_keys: e2f.setdefault(k, []).append(f.index)
    ed = [p == BEV for p in pm]; todo = [i for i, e in enumerate(ed) if e]
    for _ in range(8):   # a rim wears the paint beside it
        rest = []
        for i in todo:
            c = [pm[j] for k in m.polygons[i].edge_keys for j in e2f[k] if pm[j] != BEV]
            if c: pm[i] = max(set(c), key=c.count)
            else: rest.append(i)
        todo = rest
    for f in m.polygons: F.append([n0 + v for v in f.vertices]); N += [tuple(m.corner_normals[l].vector) for l in f.loop_indices]; PM.append(0 if pm[f.index] == BEV else pm[f.index]); ED.append(ed[f.index]); PT.append(part + (100 if mir else 0))
    o.evaluated_get(dg).to_mesh_clear()
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
m = bpy.data.meshes.new('all'); m.from_pydata(P, [], F); o = bpy.data.objects.new('all', m); sc = bpy.context.scene; sc.collection.objects.link(o); m.polygons.foreach_set('use_smooth', [True] * len(F)); m.normals_split_custom_set(N)
for n, v in (('paint', PM), ('rim', ED), ('part', PT)): m.attributes.new(n, 'FLOAT', 'FACE').data.foreach_set('value', [float(q) for q in v])
say('polygons', len(F), 'triangles', sum(len(f) - 2 for f in F))
bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0016, area_weight=.3, correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT'); say('unwrapped')
# the left half stands there too, so that corners between the halves close
h = o.copy(); h.data = m.copy(); q = bmesh.new(); q.from_mesh(h.data); ly = q.faces.layers.float['part']; bmesh.ops.delete(q, geom=[f for f in q.faces if f[ly] < 100], context='FACES'); q.to_mesh(h.data); q.free(); h.scale = (1, 1, -1); sc.collection.objects.link(h)
mt = bpy.data.materials.new('x'); mt.use_nodes = True; T, L = mt.node_tree.nodes, mt.node_tree.links; ou = [n for n in T if n.type == 'OUTPUT_MATERIAL'][0]; bs = T['Principled BSDF']; em = T.new('ShaderNodeEmission'); cb = T.new('ShaderNodeCombineColor'); at = [T.new('ShaderNodeAttribute') for _ in 'ab']; geo = T.new('ShaderNodeNewGeometry')
at[0].attribute_name = 'paint'; at[1].attribute_name = 'rim'; L.new(at[0].outputs['Fac'], cb.inputs[0]); L.new(at[1].outputs['Fac'], cb.inputs[1]); cb.inputs[2].default_value = 1; m.materials.clear(); m.materials.append(mt); h.data.materials.clear(); h.data.materials.append(mt); m.polygons.foreach_set('material_index', [0] * len(F)); h.data.polygons.foreach_set('material_index', [0] * len(h.data.polygons))
sc.render.engine = 'CYCLES'; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .55; bk = sc.render.bake; bk.normal_space = 'OBJECT'; res = {}
for a in (h,): a.select_set(False)
for name, kind, spp in (('N', 'NORMAL', 1), ('AO', 'AO', 48), ('P', 'EMIT', 1), ('M', 'EMIT', 1)):
    if name == 'P': L.new(geo.outputs['Position'], em.inputs[0]); L.new(em.outputs[0], ou.inputs[0])
    if name == 'M': L.new(cb.outputs[0], em.inputs[0])
    im = bpy.data.images.new(name, PX, PX, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; tn = T.new('ShaderNodeTexImage'); tn.image = im; T.active = tn; sc.cycles.samples = spp; bk.margin = 0; bpy.ops.object.bake(type=kind, margin=0, use_clear=True)
    b = np.empty(PX * PX * 4, 'f4'); im.pixels.foreach_get(b); res[name] = b.reshape(PX, PX, 4)[::-1]; say('baked', name)
res['N'] = res['N'][..., :3] * 2 - 1; ok = res['M'][..., 2] > .5; say('filled', round(float(ok.mean()), 3))
m.calc_loop_triangles(); nt = len(m.loop_triangles); lo = np.empty(nt * 3, 'i'); m.loop_triangles.foreach_get('loops', lo); vt = np.empty(nt * 3, 'i'); m.loop_triangles.foreach_get('vertices', vt); pg = np.empty(nt, 'i'); m.loop_triangles.foreach_get('polygon_index', pg); uv = np.empty(len(m.loops) * 2, 'f4'); m.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); pg = np.repeat(pg, 3)
A = np.column_stack([np.array(P)[vt], np.array(N)[lo], uv[lo][:, 0], 1 - uv[lo][:, 1], np.array(PM)[pg], np.array(PT)[pg]]).astype('f4')
np.savez(f'{out}/bake.npz', P=res['P'][..., :3], N=res['N'], AO=res['AO'][..., 0], M=res['M'], ok=ok, A=A); say('done', nt)
