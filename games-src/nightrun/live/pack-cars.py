#!/usr/bin/env python3
"""pack-cars.py <work folder> (python with bpy): the four cars of bake-cars.py, each also thinned out for far away -> data/cars.bin (corners 16 bytes, then triangles), data/cars.json, data/cars-c|n|r.webp (2 x 2 cars)."""
import sys, os, json, bpy, bmesh, numpy as np
from PIL import Image
W, H = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data'); C, V, I, base = [], [], [], 0
srgb = lambda a: np.where(a < .0031308, a * 12.92, 1.055 * np.clip(a, 1e-9, 1) ** (1 / 2.4) - .055)
maps = [np.load(W + '/car%d-maps.npz' % k) for k in range(4)]; four = lambda f: np.vstack([np.hstack([f(maps[0]), f(maps[1])]), np.hstack([f(maps[2]), f(maps[3])])])
def thin(d, part):   # fewer triangles, pictures stay in their place
    n = len(d['p']) // 3; me = bpy.data.meshes.new('t'); p = d['p'].astype(np.float32); q, inv = np.unique(np.round(p * 2000).astype(int), axis=0, return_inverse=True); inv = inv.reshape(-1); v = np.zeros((len(q), 3), np.float32); v[inv] = p; me.vertices.add(len(q)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(n * 3); me.loops.foreach_set('vertex_index', inv.astype(np.int32)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * 3); me.update(); me.uv_layers.new(name='uv').data.foreach_set('uv', d['uv'].astype(np.float32).ravel()); a = me.attributes.new('k', 'INT', 'FACE'); a.data.foreach_set('value', d['k'][::3].astype(np.int32)); me.validate()
    o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = part; g = bpy.context.evaluated_depsgraph_get(); g.update(); e = bpy.data.meshes.new_from_object(o.evaluated_get(g)); e.calc_loop_triangles(); L = [l for t in e.loop_triangles for l in t.loops]; F = [t.polygon_index for t in e.loop_triangles for _ in range(3)]; P = np.array([e.vertices[e.loops[l].vertex_index].co for l in L]); U = np.array([e.uv_layers[0].data[l].uv for l in L]); K = np.array([e.attributes['k'].data[f].value for f in F])
    N = np.cross(P[1::3] - P[::3], P[2::3] - P[::3]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; c = P.reshape(-1, 3, 3).mean(1) - [0, .6, 0]; return dict(p=P, n=np.repeat(N * np.where((N * c).sum(1) < 0, -1, 1)[:, None], 3, 0), uv=U, k=K)
for k in range(8):
    d = dict(np.load(W + '/car%d.npz' % (k % 4))); d = thin(d, .24) if k > 3 else d; k %= 4; uv = (d['uv'] + [k % 2, k // 2]) / 2; a = np.zeros(len(d['p']), [('p', '<i2', 4), ('n', 'i1', 4), ('u', '<u2', 2)]); a['p'][:, :3] = np.round(d['p'] * 8000); a['p'][:, 3] = d['k']; a['n'][:, :3] = np.round(d['n'] * 127); a['u'] = np.round(np.clip(uv, 0, 1) * 65535)
    u, inv = np.unique(a, return_inverse=True); V.append(u); I.append((inv.reshape(-1) + base).astype('<u2')); C.append([sum(map(len, I[:-1])), len(inv)]); base += len(u)
assert base < 65536
open(H + '/cars.bin', 'wb').write(b''.join(v.tobytes() for v in V) + b''.join(i.tobytes() for i in I)); json.dump({'corners': base, 'parts': C}, open(H + '/cars.json', 'w'))
im = lambda a, n, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(H + '/cars-%s.webp' % n, quality=q, method=5)
im(srgb(four(lambda m: m['c'])), 'c', 82); im(four(lambda m: m['n']), 'n', 86); im(four(lambda m: np.dstack([m['r'][..., 0], m['s'][..., 0], m['r'][..., 2]])), 'r', 80)
print(base, 'corners', [c[1] // 3 for c in C], 'triangles', sum(os.path.getsize(H + '/' + f) for f in os.listdir(H) if f.startswith('cars')) / 1e3, 'KB')
