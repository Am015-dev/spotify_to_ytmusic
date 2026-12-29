"""post.py in.raw out.png [scale]: grain away, glow of lamps, air, ONE film curve. The same curve for the table and for everything that stands on it."""
import sys, os, numpy as np
from PIL import Image, ImageFilter
OFF = int(os.environ.get('PASS', 0)); EXPO = float(os.environ.get('EXPO', 1.25))
def load(f): b = open(f, 'rb'); w, h = np.frombuffer(b.read(8), np.int32); return np.frombuffer(b.read(), np.float32).reshape(h, w, 11).copy()
def calm(a):   # single burning points: nothing may be far brighter than the middle of its neighbours
    l = a[..., :3].max(-1); p = np.pad(l, 1, 'edge'); H, W = l.shape; m = np.sort(np.stack([p[y:y + H, x:x + W] for y in range(3) for x in range(3)]), 0); lim = m[6] * 1.25 + .02; a[..., :3] *= np.minimum(1, lim / np.maximum(l, 1e-6))[..., None]; return a
def quiet(a, n=3, s=.35):
    if a[..., 4:7].max() == a[..., 4:7].min() == .5: return a[..., :3]   # from real/blend: calmed by Blender itself
    # edge keeping blur of the light alone (the paint is divided out), led by paint, direction and share
    a = calm(a); alb = np.maximum(a[..., 4:7], .03); L = a[..., :3] / alb; g = np.concatenate([a[..., 4:7] * 9, a[..., 7:10] * 4, a[..., 3:4] * 8], -1).astype(np.float32); H, W = L.shape[:2]
    for i in range(n):
        d = 2 ** i; p = 2 * d; Lp = np.pad(L, ((p, p), (p, p), (0, 0)), 'edge'); gp = np.pad(g, ((p, p), (p, p), (0, 0)), 'edge'); l0 = np.log1p(L.mean(-1)); s0 = 0; w0 = 0; k = (.0625, .25, .375, .25, .0625)
        for y in range(5):
            for x in range(5):
                sl = (slice(y * d, y * d + H), slice(x * d, x * d + W)); q = Lp[sl]; w = k[y] * k[x] * np.exp(-((gp[sl] - g) ** 2).sum(-1) - (np.log1p(q.mean(-1)) - l0) ** 2 / (s * s) * 4 ** i); s0 = s0 + q * w[..., None]; w0 = w0 + w
        L = s0 / w0[..., None]
    return L * alb
def blur(a, r):   # wide soft blur for the glow, at a quarter of the size
    h, w = a.shape[:2]; f = max(1, int(r // 3)); s = np.stack([np.asarray(Image.fromarray(np.minimum(a[..., i], 60).astype(np.float32)).resize((max(2, w // f), max(2, h // f)), Image.BOX)) for i in range(3)], -1); R = max(1, int(3 * r / f)); k = np.exp(-(np.arange(-R, R + 1) / (r / f)) ** 2 / 2); k /= k.sum()
    for ax in (0, 1): s = np.apply_along_axis(lambda v: np.convolve(np.pad(v, R, 'edge'), k, 'valid'), ax, s)
    return np.stack([np.asarray(Image.fromarray(s[..., i].astype(np.float32)).resize((w, h), Image.BICUBIC)) for i in range(3)], -1)
def film(c):   # curve with a toe and a long shoulder, a little warmth in the lights, blue in the dark
    if OFF == 1: return np.clip(c * EXPO * .8, 0, 1) ** (1 / 2.2)
    x = np.maximum(c, 0) * EXPO; l = x @ np.float32((.2126, .7152, .0722)); x = x + (l / (1 + l) * .0)[..., None]; y = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14); y = np.clip(y, 0, 1) ** (1 / 2.2); m = y.mean(-1, keepdims=True); y = m + (y - m) * 1.02; return np.clip(y + (1 - m) ** 3 * np.float32((-.006, .002, .022)), 0, 1)
def table(f, k, plain=False):   # plain: the light itself for real/live.js, which lays dust beams, dark corners and film over table and runners together
    a = load(f); c = quiet(a); z = a[..., 10]; h, w = z.shape; Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    far = np.clip((z - (30 if w > h else 24.5)) / 2.0, 0, 1)[..., None]; far = blur(np.repeat(far, 3, -1), 3)[..., :1]
    if OFF != 11: d = np.clip((z - np.percentile(z, 62)) / 14, 0, 1)[..., None] ** 1.1; c = (c * (1 - far) + blur(c, 7 * k) * far) * (1 - .5 * d) * (1 - .45 * far) + d * np.float32((.20, .125, .075)) * .30   # flour dust in the warm air: the far wall goes back
    if OFF != 11 and 'shade' not in f and not plain:   # dust in the low sun: broad beams from the window, gone where the race is read
        u = X / w; v = Y / h; t = v * .9 - u * .42; b = sum(q * np.exp(-((t - m) / s) ** 2) for m, s, q in ((.02, .05, 1.), (.17, .035, .8), (.31, .05, .7))); c = c + (b * np.clip(1.05 - u * .8 - v * .95, 0, 1) ** 1.5)[..., None] * np.float32((.20, .125, .065))
    if OFF != 12: hot = np.maximum(c - 1.6, 0); c = c + blur(hot, 9 * k) * .16 + blur(hot, 38 * k) * .10
    if plain: c = np.maximum(c, 0); return (c / (1 + c)) ** (1 / 2.2)
    c *= (1 - .30 * np.clip(((X / w - .5) ** 2 * 1.2 + (Y / h - .47) ** 2) / .5, 0, 1) ** 1.3)[..., None]; return film(c)
def sprite(f):
    a = load(f); al = np.clip(a[..., 3], 0, 1); c = quiet(a); c = c / np.maximum(al, .02)[..., None]; r = film(c); return Image.fromarray((np.concatenate([r, al[..., None]], -1) * 255 + .5).astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    f, o = sys.argv[1:3]; k = float(sys.argv[3]) if len(sys.argv) > 3 else 0
    if k: Image.fromarray((table(f, k) * 255 + .5).astype(np.uint8)).save(o)
    else: sprite(f).save(o)
