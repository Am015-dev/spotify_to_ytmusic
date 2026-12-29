#!/usr/bin/env python3
"""bake-pack.py <folder with light.raw, air.raw> <atlas size> <nx ny nz>: writes light.webp (light), light-way.webp (where it comes from), air.webp beside this file. Range 24, third root, so that dark parts keep their steps."""
import sys, os, numpy as np
from PIL import Image
d, A = sys.argv[1], int(sys.argv[2]); nx, ny, nz = map(int, sys.argv[3:6]); H = os.path.dirname(os.path.abspath(__file__)); R = 24
enc = lambda a: (np.clip(a / R, 0, 1) ** (1 / 3) * 255 + .5).astype(np.uint8)
a = np.fromfile(d + '/light.raw', np.float32).reshape(A, A, 6)
Image.fromarray(enc(a[..., :3])).save(H + '/light.webp', quality=88, method=4)
Image.fromarray((np.clip(a[..., 3:] * .5 + .5, 0, 1) * 255 + .5).astype(np.uint8)).resize((A // 2, A // 2), Image.BOX).save(H + '/light-way.webp', quality=80, method=4)
b = np.fromfile(d + '/air.raw', np.float32).reshape(nz, ny, nx, 6, 3).transpose(0, 1, 3, 2, 4).reshape(nz * ny, nx * 6, 3)   # row = z*ny+y, columns = direction*nx + x
Image.fromarray(enc(b)).save(H + '/air.webp', lossless=True)
t = sum(os.path.getsize(H + '/' + n) for n in ('light.webp', 'light-way.webp', 'air.webp')); print('light files %.2f MB' % (t / 1e6)); assert t < 6e6
