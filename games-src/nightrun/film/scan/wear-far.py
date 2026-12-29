"""A light body for shadow, mirror and distance: <blender python> wear-far.py <prefix> <triangles>   reads <prefix>near.npz (corners as in the .bin), writes <prefix>far.npz. Blender's own decimator; map and bones go with it."""
import sys, bpy, numpy as np
pre, want = sys.argv[1], int(sys.argv[2]); D = np.load(pre + 'near.npz'); pts, first, ix = np.unique(D['p'].astype(int), axis=0, return_index=True, return_inverse=True); ix = ix.ravel(); T = ix.reshape(-1, 3)
ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); T = T[ok]; c = np.repeat(ok, 3)
bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata((pts[:, :3] / 16000).tolist(), [], T.tolist()); assert len(me.polygons) == len(T)
me.uv_layers.new(name='u').data.foreach_set('uv', (D['uv'][c] / 65535).astype('f4').ravel()); me.polygons.foreach_set('material_index', (D['s'].astype('i4') + 10 * D['gear'])[c][::3]); [me.materials.append(bpy.data.materials.new(str(i))) for i in range(19)]
o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); g = [o.vertex_groups.new(name=str(i)) for i in range(18)]
for v, k in enumerate(first):
    for b, w in zip(D['b'][k], D['w'][k]):
        if w: g[int(b)].add([v], float(w) / 255, 'ADD')
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, want / len(T)); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
I = np.array([l for t in e.loop_triangles for l in t.loops]); vi = np.array([e.loops[i].vertex_index for i in I]); P = np.array([v.co for v in e.vertices]); W = np.zeros((len(P), 18))
for i, v in enumerate(e.vertices):
    for q in v.groups: W[i, q.group] = q.weight
top = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, top, 1); w /= np.maximum(w.sum(1), 1e-6)[:, None]; w = np.round(w * 255).astype(int); w[:, 0] = 255 - w[:, 1] - w[:, 2]
F = P[vi].reshape(-1, 3, 3); fn = np.cross(F[:, 1] - F[:, 0], F[:, 2] - F[:, 0]); N = np.zeros_like(P); [np.add.at(N, vi[k::3], fn) for k in range(3)]; l = np.linalg.norm(N, axis=1); N[l < 1e-9] = (1, 0, 0); N /= np.maximum(l, 1e-9)[:, None] * (l >= 1e-9)[:, None] + (l < 1e-9)[:, None]
s = np.repeat([e.polygons[t.polygon_index].material_index for t in e.loop_triangles], 3); uv = np.array([e.uv_layers[0].data[i].uv for i in I])
# gear has plain colours, one square each: a thinned piece takes the nearest square, never a mix of two
g = s > 9; s = s % 10
if g.any(): sq = np.unique(D['uv'][D['gear']], axis=0) / 65535; q = np.repeat(uv[::3], 3, 0)[g]; uv[g] = sq[np.linalg.norm(q[:, None] - sq[None], axis=2).argmin(1)]
np.savez(pre + 'far.npz', p=np.round(P[vi] * 16000), n=np.round(N[vi] * 127), s=s, uv=np.round(np.clip(uv, 0, 1) * 65535), b=top[vi], w=w[vi]); print('far', len(I) // 3)
