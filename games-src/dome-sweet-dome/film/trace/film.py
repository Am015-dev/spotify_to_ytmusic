"""The film curve and the glow, one for all pictures. film.py a.f4 b.f4 ... -> png beside them (to look at)"""
import sys, numpy as np; from PIL import Image
EXPO = 1.0
def load(f): b = open(f, 'rb').read(); w, h = np.frombuffer(b[:8], np.int32); return np.frombuffer(b[8:], np.float32).reshape(h, w, 4).copy()
def curve(c, e=EXPO):   # film curve: soft shoulder and toe, a little of the brightness curve so that red stays red
    c = np.maximum(c * e, 0); f = lambda x: np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1); l = (c @ np.float32([.2126, .7152, .0722]))[..., None]; a = f(c); b = c * f(l) / np.maximum(l, 1e-6); c = np.clip(a * .72 + np.minimum(b, 1) * .28, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-9), 1 / 2.4) - .055)
def _g(a, r):   # soft blur along both ways
    n = max(1, int(r * 3)); k = np.exp(-.5 * (np.arange(-n, n + 1) / max(r, .3)) ** 2); k /= k.sum()
    for ax in (0, 1): p = np.pad(a, [(n, n) if q == ax else (0, 0) for q in range(a.ndim)], 'edge'); a = sum(w * np.take(p, np.arange(i, i + a.shape[ax]), ax) for i, w in enumerate(k))
    return a.astype(np.float32)
def blur(a, r):
    f = 4 if r > 5 else 1; h, w = a.shape[:2]; p = np.pad(a, ((0, -h % f), (0, -w % f)) + ((0, 0),) * (a.ndim - 2), 'edge'); q = p.reshape(p.shape[0] // f, f, p.shape[1] // f, f, *a.shape[2:]).mean((1, 3)); q = _g(q, r / f)
    if f == 1: return q
    y = np.clip((np.arange(h) + .5) / f - .5, 0, q.shape[0] - 1); x = np.clip((np.arange(w) + .5) / f - .5, 0, q.shape[1] - 1); y0 = y.astype(int); x0 = x.astype(int); y1 = np.minimum(y0 + 1, q.shape[0] - 1); x1 = np.minimum(x0 + 1, q.shape[1] - 1); s = (slice(None),) * 2 + (None,) * (a.ndim - 2); fy = (y - y0)[:, None][s]; fx = (x - x0)[None][s]
    return ((q[y0][:, x0] * (1 - fx) + q[y0][:, x1] * fx) * (1 - fy) + (q[y1][:, x0] * (1 - fx) + q[y1][:, x1] * fx) * fy).astype(np.float32)
def glow(c, k=.30, pp=132): b = np.clip(np.minimum(c, 8) * (c.max(2, keepdims=True) > 1), 0, None); return c + k * (.5 * blur(b, pp * .06) + .3 * blur(b, pp * .2) + .2 * blur(b, pp * .6))
def clean(c, n=1):   # lone bright points go, edges stay
    for _ in range(n):
        p = np.pad(c, ((1, 1), (1, 1), (0, 0)), 'edge'); s = np.stack([p[1 + y:p.shape[0] - 1 + y, 1 + x:p.shape[1] - 1 + x] for y in (-1, 0, 1) for x in (-1, 0, 1) if x or y]); l = s.max(-1); o = np.sort(l, 0)[-2]; m = c.max(-1); k = np.minimum(1, (o * 1.15 + .004) / np.maximum(m, 1e-6)); c = c * k[..., None]
    return c
def even(c, r=3, s=.30):   # grain goes: each point becomes the mean of the neighbours that are about as bright; edges stay
    q = np.log(blur(c, 1.0).mean(-1) + .01); l = np.log(c.mean(-1) + .01); S = np.zeros_like(c); W = np.zeros(c.shape[:2] + (1,), np.float32); h, w = l.shape; P = np.pad(c, ((r, r), (r, r), (0, 0)), 'edge'); L = np.pad(l, r, 'edge')
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y > r * r + 1: continue
            k = np.exp(-((L[r + y:r + y + h, r + x:r + x + w] - q) / s) ** 2 * .5)[..., None]; S += P[r + y:r + y + h, r + x:r + x + w] * k; W += k
    return S / np.maximum(W, 1e-4)
def png(a, bg=None): c = curve(glow(clean(a[..., :3]))); return Image.fromarray(np.dstack([c * 255, a[..., 3:] * 255]).round().clip(0, 255).astype(np.uint8))
if __name__ == '__main__':
    for f in sys.argv[1:]: png(load(f)).save(f[:-2] + 'png')
