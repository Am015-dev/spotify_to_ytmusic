#!/usr/bin/env python3
"""pack-cars.py <work folder>: the four cars of bake-cars.py -> data/cars.bin (corners 16 bytes, then triangles), data/cars.json, data/cars-c|n|r.webp (2 x 2 cars)."""
import sys, os, json, numpy as np
from PIL import Image
W, H = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data'); C, V, I, base = [], [], [], 0
srgb = lambda a: np.where(a < .0031308, a * 12.92, 1.055 * np.clip(a, 1e-9, 1) ** (1 / 2.4) - .055)
maps = [np.load(W + '/car%d-maps.npz' % k) for k in range(4)]; four = lambda f: np.vstack([np.hstack([f(maps[0]), f(maps[1])]), np.hstack([f(maps[2]), f(maps[3])])])
for k in range(4):
    d = np.load(W + '/car%d.npz' % k); uv = (d['uv'] + [k % 2, k // 2]) / 2; a = np.zeros(len(d['p']), [('p', '<i2', 4), ('n', 'i1', 4), ('u', '<u2', 2)]); a['p'][:, :3] = np.round(d['p'] * 8000); a['p'][:, 3] = d['k']; a['n'][:, :3] = np.round(d['n'] * 127); a['u'] = np.round(np.clip(uv, 0, 1) * 65535)
    u, inv = np.unique(a, return_inverse=True); V.append(u); I.append((inv.reshape(-1) + base).astype('<u2')); C.append([sum(map(len, I[:-1])), len(inv)]); base += len(u)
assert base < 65536
open(H + '/cars.bin', 'wb').write(b''.join(v.tobytes() for v in V) + b''.join(i.tobytes() for i in I)); json.dump({'corners': base, 'parts': C}, open(H + '/cars.json', 'w'))
im = lambda a, n, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(H + '/cars-%s.webp' % n, quality=q, method=5)
im(srgb(four(lambda m: m['c'])), 'c', 82); im(four(lambda m: m['n']), 'n', 86); im(four(lambda m: np.dstack([m['r'][..., 0], m['s'][..., 0], m['r'][..., 2]])), 'r', 80)
print(base, 'corners', [c[1] // 3 for c in C], 'triangles', sum(os.path.getsize(H + '/' + f) for f in os.listdir(H) if f.startswith('cars')) / 1e3, 'KB')
