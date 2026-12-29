"""python3 fit.py <scratch folder with head.npz> [number of features]: the coded head is moved until it lies on the mean head of the library men.
Head = distance from a middle point in the direction (a = turn from straight ahead, b = height angle): a skull of 15 waves + soft hills, each with place, two widths, turn and height. Writes head-fit.json (scratch) and prints the error."""
import sys, json, numpy as np
from scipy.optimize import least_squares
S = sys.argv[1]; NF = int(sys.argv[2]) if len(sys.argv) > 2 else 30; C = np.array([.018, 1.672, 0.])
d = np.load(S + '/head.npz'); ok = d['ok']; E = d['each']; v, u = np.mgrid[0:512, 0:512]; face = ok & (v > 172) & ~((u < 70) & (v < 230))   # without the inside of the mouth, which lies in a corner of the map
# skin side only; ears, eye balls and the open neck have forms of their own
r = np.linalg.norm(E - C, axis=3); low = np.sort(np.where(ok, r, 9), 0)[:3].mean(0); P = d['mean'] - C; rm = np.linalg.norm(P, axis=2); hair = np.clip((d['sd'] - .009) / .006, 0, 1); tgt = np.where(ok, rm * (1 - hair) + low * hair, np.nan)
D = P / rm[..., None]; a = np.abs(np.arctan2(D[..., 2], D[..., 0])); b = np.arcsin(np.clip(D[..., 1], -1, 1)); ear = ((np.abs(np.abs(u - 256) - 131) < 24) & (np.abs(v - 328) < 36)); eye = (np.abs(np.abs(u - 256) - 34) < 17) & (np.abs(v - 368) < 7)
use = face & ~ear & ~eye & (b > -1.02); idx = np.argwhere(use); a_, b_, r_ = a[use], b[use], tgt[use]
# every patch of skin counts by its size, the face three times
g1, g2 = np.gradient(np.nan_to_num(P), axis=0)[use], np.gradient(np.nan_to_num(P), axis=1)[use]; ar = np.linalg.norm(np.cross(g1, g2), axis=1); w = ar * np.where((a_ < .95) & (b_ < .55), 3.5, 1); rs = np.random.RandomState(1); k = rs.choice(len(a_), 9000, p=w / w.sum()); A, B, Rr = a_[k], b_[k], r_[k]
def waves(a, b):   # even in a: left = right
    x, y, z = np.cos(b) * np.cos(a), np.sin(b), np.cos(b) * np.sin(a); z = z * z; return np.stack([np.ones_like(x), x, y, x * x, y * y, x * y, x ** 3, y ** 3, x * x * y, x * y * y, x * z, y * z, x ** 4, y ** 4, x * x * y * y], 1)
def hill(a, b, p):   # place a, b, width along, across, turn; the pair on both sides
    o = 0
    for s in (1, -1): x, y = a - s * p[0], b - p[1]; c, q = np.cos(p[4]), np.sin(p[4]) * s; x, y = x * np.cos(b) , y; o = o + np.exp(-((x * c + y * q) / p[2]) ** 2 - ((y * c - x * q) / p[3]) ** 2)
    return o
W = waves(A, B); F = np.zeros((0, 5))
def amp(F):
    X = np.c_[W, np.stack([hill(A, B, p) for p in F], 1)] if len(F) else W; reg = 2e-3 * np.sqrt(len(A)) * np.eye(X.shape[1]); c = np.linalg.lstsq(np.r_[X, reg], np.r_[Rr, np.zeros(X.shape[1])], rcond=None)[0]; return c, X @ c - Rr
def refine(F, n): 
    lo = np.tile([0, -1.2, .028, .028, -1.6], len(F)); hi = np.tile([2.6, 1.3, .7, .7, 1.6], len(F)); s = least_squares(lambda q: amp(q.reshape(-1, 5))[1] * 1000, np.clip(F.ravel(), lo + 1e-6, hi - 1e-6), bounds=(lo, hi), max_nfev=n, x_scale=np.tile([.1, .1, .05, .05, .5], len(F))); return s.x.reshape(-1, 5)
c, e = amp(F); print('skull alone: %.2f mm' % (np.sqrt((e ** 2).mean()) * 1000))
sub = slice(None)
while len(F) < NF:
    for _ in range(3):   # the largest hill of error that is left
        best = None
        for wd in (.06, .11, .20):
            for i in rs.choice(len(A), 160): h = hill(A, B, (A[i], B[i], wd, wd, 0)); g = (h @ e) ** 2 / (h @ h); best = max(best or (0,), (g, i, wd))
        F = np.r_[F, [[A[best[1]], B[best[1]], best[2], best[2], 0.]]]; c, e = amp(F)
    kA, kB, kR, kW = A, B, Rr, W; A, B, Rr, W = A[:2500], B[:2500], Rr[:2500], W[:2500]; F = refine(F, 5 if len(F) < NF else 14); A, B, Rr, W = kA, kB, kR, kW; c, e = amp(F); print(len(F), 'features: %.2f mm, face %.2f mm' % (np.sqrt((e ** 2).mean()) * 1000, np.sqrt((e[(A < .95) & (B < .55)] ** 2).mean()) * 1000), flush=True)
json.dump(dict(C=C.tolist(), waves=c[:15].tolist(), hills=np.c_[F, c[15:]].tolist()), open(S + '/head-fit.json', 'w'))
for p, h in zip(F, c[15:]): print(np.round(p, 3).tolist(), 'mm', round(h * 1000, 1))
