"""python flat.py <out dir>: what is burned, chalked or brushed on: scorch (cost on a card), chalk (a circle round who acts), art (the ragged edge of a painted card picture)"""
import sys; import numpy as np; from PIL import Image, ImageFilter
out = sys.argv[1]; R = np.random.default_rng(5)
def fbm(h, w, c, o=5):
    a = np.zeros((h, w)); k = 1
    for i in range(o): n = max(2, c * 2 ** i); a += np.asarray(Image.fromarray((R.random((n, n)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC)) / 255 * k; k *= .55
    return (a - a.min()) / (a.max() - a.min())
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def save(n, rgb, a): Image.fromarray(np.dstack([np.broadcast_to(np.asarray(rgb, float), a.shape + (3,)) if np.ndim(rgb) == 1 else rgb, a * 255]).clip(0, 255).astype('uint8'), 'RGBA').save(out + '/' + n + '.png')
n = 200; y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1; r = np.hypot(x, y) + (fbm(n, n, 5) - .5) * .16; f = fbm(n, n, 24)   # scorch: a brand pressed into the paper, pale inside, black rim, brown breath around
rim = sm(.52, .60, r) * (1 - sm(.68, .78, r)); breath = (1 - sm(.62, 1.0, r)) * .6; inner = 1 - sm(.50, .60, r); a = np.maximum(np.maximum(breath * (1 - inner), rim * (.8 + .2 * f)), inner * .97)
c = np.array([120, 66, 26])[None, None] * (1 - rim[..., None]) + np.array([38, 18, 8]) * rim[..., None]; c = c * (1 - inner[..., None]) + np.array([244, 216, 160]) * inner[..., None] * (1 - .08 * f[..., None]); save('scorch', c, a)
h, w = 240, 520; y, x = np.mgrid[0:h, 0:w].astype(float); x = (x / (w - 1) * 2 - 1) * 1.06; y = (y / (h - 1) * 2 - 1) * 1.1; r = np.hypot(x, y) + (fbm(h, w, 3) - .5) * .05; f = fbm(h, w, 90, 3); d = np.abs(r - .93); a = (1 - sm(.018, .05, d)) * sm(.36, .55, f) * .95   # chalk
save('chalk', [246, 238, 220], np.clip(a, 0, 1)); d = np.abs(r - .9); a = (1 - sm(.03, .075, d)) * sm(.34, .5, f); save('chalkred', [214, 60, 34], np.clip(a, 0, 1))
h, w = 400, 400; y, x = np.mgrid[0:h, 0:w] / (h - 1.0); d = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)) + (fbm(h, w, 9) - .5) * .06; st = fbm(h, w, 60, 3); save('art', [255, 255, 255], sm(.012, .05, d + (st - .5) * .03))
