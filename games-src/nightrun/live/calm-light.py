#!/usr/bin/env python3
"""calm-light.py <work>: light.npz of bake-blender.py -> light.raw, air.raw. Takes out single bright grains, smooths inside one flat piece, fills points that stand inside walls from their neighbours."""
import sys, numpy as np
W = sys.argv[1]; z = np.load(W + '/light.npz'); A = int(z['A']); lum = lambda a: a @ np.array([.2126, .7152, .0722], np.float32); o = np.zeros((A * A, 6), np.float32); o[z['ID'], :3] = z['E']; o[z['ID'], 3:] = z['D']; ch = np.full(A * A, -1, np.int32); ch[z['ID']] = z['ch']; o = o.reshape(A, A, 6); ch = ch.reshape(A, A); ok = (ch >= 0) & (lum(o[..., :3]) > .0025)
sh = lambda a, y, x: np.roll(a, (y, x), (0, 1))
def ring(o, r):   # neighbours of the same piece, others as not a number
    return np.stack([np.where((sh(ok, y, x) & (sh(ch, y, x) == ch)), lum(sh(o, y, x)[..., :3]), np.nan) for y in range(-r, r + 1) for x in range(-r, r + 1) if x or y])
import warnings; warnings.simplefilter('ignore')
for _ in range(2): q = ring(o, 1); top = np.nanpercentile(q, 70, axis=0) * 1.25 + .01; L = lum(o[..., :3]); k = np.where(ok & np.isfinite(top) & (L > top), top / np.maximum(L, 1e-6), 1); o[..., :3] *= k[..., None]
for st in (1, 2, 1):
    s, w, L0 = np.zeros_like(o), np.zeros((A, A), np.float32), lum(o[..., :3])
    for y in range(-2, 3):
        for x in range(-2, 3): Y, X = y * st, x * st; r = sh(o, Y, X); g = sh(ok, Y, X) & (sh(ch, Y, X) == ch) & ok; Lr = lum(r[..., :3]); d = np.abs(Lr - L0) / (Lr + L0 + .05); e = g * np.exp(-(x * x + y * y) * .35 - d * d * 6); s += r * e[..., None]; w += e
    o = np.where(ok[..., None], s / np.maximum(w, 1e-6)[..., None], 0)
for _ in range(8):
    s, w = np.zeros_like(o), np.zeros((A, A), np.float32)
    for y in (-1, 0, 1):
        for x in (-1, 0, 1): g = sh(ok, y, x); s += sh(o, y, x) * g[..., None]; w += g
    n = ~ok & (w > 0); o[n] = (s / np.maximum(w, 1)[..., None])[n]; ok |= n
o.astype(np.float32).tofile(W + '/light.raw'); r = z['air'].astype(np.float32); bad = lum(r).max(-1) < .004
for _ in range(4):
    s, w = np.zeros_like(r), np.zeros(bad.shape, np.float32)
    for a, d in ((0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1)): g = ~np.roll(bad, d, a); s += np.roll(r, d, a) * g[..., None, None]; w += g
    n = bad & (w > 0); r[n] = (s / np.maximum(w, 1)[..., None, None])[n]; bad &= ~n
# the air is calm: grains out along the street
p = np.pad(r, ((1, 1), (1, 1), (1, 1), (0, 0), (0, 0)), 'edge'); S = np.stack([p[1 + a:41 + a, 1 + b:29 + b, 1 + c:19 + c] for a, b, c in ((0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]); L = lum(S); top = np.median(L, 0) * 1.6 + .01; r = r * np.minimum(1, top / np.maximum(L[0], 1e-6))[..., None]; p = np.pad(r, ((1, 1), (1, 1), (1, 1), (0, 0), (0, 0)), 'edge'); r = r * .4 + .1 * sum(p[1 + a:41 + a, 1 + b:29 + b, 1 + c:19 + c] for a, b, c in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)))
r.astype(np.float32).tofile(W + '/air.raw'); print('mean', lum(o[..., :3])[ch >= 0].mean(), 'air', lum(r).mean())
