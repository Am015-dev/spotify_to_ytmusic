"""Linear EXR -> picture: glow round the lamps, film curve, a little grain. The same curve is in film.js (TONE)."""
import numpy as np, OpenEXR
from PIL import Image
def load(p):
    c = OpenEXR.File(p).channels(); k = 'RGB' if 'RGB' in c else 'RGBA' if 'RGBA' in c else next(q for q in c if q.endswith('Combined') or q.endswith('RGBA')); return np.nan_to_num(np.asarray(c[k].pixels, np.float32))
def blur(a, s):
    f = max(1, int(s / 3)); h, w = a.shape[:2]; o = []
    for c in range(3):
        i = Image.fromarray(a[..., c]).resize((max(2, w // f), max(2, h // f)), Image.BOX); x = np.asarray(i); r = s / f; k = np.exp(-np.arange(-int(3 * r), int(3 * r) + 1) ** 2 / (2 * r * r)); k /= k.sum()
        for ax in (0, 1): n = len(k) // 2; p = [(0, 0), (0, 0)]; p[ax] = (n, n); x = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), ax, np.pad(x, p, 'edge'))
        o.append(np.asarray(Image.fromarray(x.astype(np.float32)).resize((w, h), Image.BICUBIC)))
    return np.stack(o, -1)
def tone(x):   # filmic curve with a soft shoulder; lamps go towards white
    x = np.maximum(x, 0); m = x.max(-1, keepdims=True); x = x + np.maximum(m - 1.2, 0) * .10; x = x * (2.2 * x + .06) / (x * (2.1 * x + .62) + .14); return np.clip(x, 0, 1)
def grade(p, out=None, ev=0., glow=.11, grain=.012, seed=1, q=80, size=None):
    a = load(p)[..., :3] * 2 ** ev; h = a.shape[0]; hot = np.minimum(np.maximum(a - .8, 0), 14); a = a + glow * (blur(hot, h * .005) * .9 + blur(hot, h * .018) * .7 + blur(hot, h * .06) * .8)
    x = tone(a) ** (1 / 2.2); x += np.random.default_rng(seed).normal(0, grain, x.shape[:2])[..., None] * (1 - x * .6); i = Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))
    if size: i = i.resize(size, Image.LANCZOS)
    if out: i.save(out, quality=q, **({'method': 6} if out.endswith('webp') else {}))
    return i
if __name__ == '__main__':
    import sys; grade(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0)
