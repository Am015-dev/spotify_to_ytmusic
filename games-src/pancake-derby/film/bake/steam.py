"""steam.py out.png: 24 wisps that repeat, drawn from noise (two slow walks through it, faded into each other)"""
import sys, food, numpy as np; from kit import fbm; from PIL import Image
n, c, w, h = 24, 8, 110, 220; Y, X = np.mgrid[0:h, 0:w]; u = 1 - Y / h; x = (X / w - .5) * 2; out = np.zeros((h * 3, w * c))
def one(t, s):
    p = lambda k, a, b: fbm(np.c_[(x * a + s).ravel(), (u * b - t * k).ravel(), np.full(x.size, t * .5 + s)], 4).reshape(h, w)
    q = x + .75 * u * p(1.6, .5, 1.5) * 1.6 + .22 * np.sin(u * 5 - t * 4 + s); wd = .16 + .42 * u; a = 0
    for o, k in ((-.16, .9), (.14, 1.), (.02, .6)): a = a + k * np.exp(-((q - o * (1 + 1.6 * u)) / (wd * .40)) ** 2)
    return np.clip(a * np.clip(.55 + 1.5 * p(1.6, 1.8, 2.6), 0, 1.5), 0, 1.4) * np.clip(u / .10, 0, 1) * np.clip((1 - u) / .75, 0, 1) ** 1.5 * np.clip((1 - np.abs(x)) / .3, 0, 1)
for i in range(n): f = i / n; out[(i // c) * h:(i // c + 1) * h, (i % c) * w:(i % c + 1) * w] = one(f * 1.5, 0) * f + one(f * 1.5 + 1.5, 0) * (1 - f) 
a = (np.clip(out * .50, 0, .85) * 255).astype(np.uint8); Image.merge('RGBA', [Image.new('L', a.shape[::-1], v) for v in (255, 246, 232)] + [Image.fromarray(a)]).save(sys.argv[1])
