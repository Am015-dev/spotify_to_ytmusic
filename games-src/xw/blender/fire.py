# A burst of fire in the void, worked out by a small gas solver (flow carried along, kept free of pressure by FFT; hot gas swells, eddies are fed), as 12 moments of 32 x 32 x 32 points:
# how much smoke, how hot. film-blast.js reads media/fire.bin (gzip). (Blender's own gas solver stops with an error in the bpy 5.3.1 package.)
# run: <python with numpy, scipy> blender/fire.py      under a minute; nothing from outside
import numpy as np, os, sys, gzip
from scipy.ndimage import map_coordinates, gaussian_filter, maximum_filter, minimum_filter
N, F, STEPS, OUT = 64, 12, 48, 32; R = np.random.default_rng(int(os.environ.get('SEED', 5))); I = np.stack(np.meshgrid(*[np.arange(N, dtype=np.float32)] * 3, indexing='ij')); C = (N - 1) / 2
k = np.stack(np.meshgrid(*[np.fft.fftfreq(N)] * 2, np.fft.rfftfreq(N), indexing='ij')) * 2 * np.pi; k2 = (k ** 2).sum(0); k2[0, 0, 0] = 1
back = lambda a, p: map_coordinates(a, p, order=1, mode='nearest')
def carry(a, v):   # there and back again: keeps the small shapes
    b = back(a, I - v); e = b + .5 * (a - back(b, I + v)); return np.clip(e, back(minimum_filter(a, 3), I - v), back(maximum_filter(a, 3), I - v))
def free(v, swell):
    f = np.stack([np.fft.rfftn(q) for q in v]); d = (1j * k * f).sum(0) - np.fft.rfftn(swell); f += 1j * k * d / k2; return np.stack([np.fft.irfftn(q, s=(N,) * 3, axes=(0, 1, 2)) for q in f]).astype(np.float32)
v = np.zeros((3, N, N, N), np.float32); smoke = np.zeros((N,) * 3, np.float32); heat = smoke.copy(); jobs = []
for i in range(11):   # tanks that go up one after the other, each thrown its own way: never one ball
    d = R.normal(size=3); d /= np.linalg.norm(d); jobs.append((0 if i < 4 else int(R.integers(1, 7)), C + d * (R.uniform(1, 4) if i < 4 else R.uniform(4, 9)), R.uniform(3.2, 5) if i < 4 else R.uniform(2, 3.4), d * R.uniform(.8, 2.6)))
rough = np.stack([gaussian_filter(R.normal(size=(N,) * 3), 1.6) for _ in range(3)]).astype(np.float32); rough /= rough.std(); grain = gaussian_filter(R.normal(size=(N,) * 3), 1.2).astype(np.float32); grain /= grain.std()
keep = sorted({round(1 + (STEPS - 2) * (i / (F - 1)) ** 1.3) for i in range(F)}); out = []; reach = np.sqrt(((I - C) ** 2).sum(0)) / C
for n in range(STEPS):
    swell = np.zeros_like(heat)
    for t, p, r, d in jobs:
        if t <= n < t + 4:
            b = np.exp(-(((I - p.reshape(3, 1, 1, 1)) ** 2).sum(0) / r ** 2) ** 1.5) * np.clip(1 + .55 * grain, 0, 2); smoke = np.maximum(smoke, b); heat = np.maximum(heat, b * 1.15); v += (d.reshape(3, 1, 1, 1) + .45 * rough) * b * 1.5; swell += 1.7 * b
    v = free(v, swell); w = np.stack([np.gradient(v[2], axis=1) - np.gradient(v[1], axis=2), np.gradient(v[0], axis=2) - np.gradient(v[2], axis=0), np.gradient(v[1], axis=0) - np.gradient(v[0], axis=1)]); m = np.sqrt((w ** 2).sum(0)); g = np.stack(np.gradient(m)); g /= np.sqrt((g ** 2).sum(0)) + 1e-4
    v += .42 * np.cross(g, w, axis=0) * np.clip(smoke * 3, 0, 1); v *= .94; v *= np.clip((1.02 - reach) * 6, 0, 1)
    v = np.stack([carry(q, v) for q in v]); smoke = np.clip(carry(smoke, v), 0, 2) * .97; heat = np.clip(carry(heat, v), 0, 2) * (.90 + .055 * np.clip(heat, 0, 1)); smoke *= np.clip((1 - reach) * 8, 0, 1)
    if n in keep: h = lambda a: a.reshape(OUT, 2, OUT, 2, OUT, 2).mean(axis=(1, 3, 5)); a, b = h(smoke), h(heat); out.append(np.stack([np.clip(a, 0, 1), np.clip(b, 0, 1)], -1)); print(n, 'smoke %.2f hot %.2f fills %.0f%%' % (a.max(), b.max(), (a > .05).mean() * 100))
o = (np.stack(out) * 255).astype(np.uint8); raw = o.transpose(0, 3, 2, 1, 4).tobytes(); z = gzip.compress(raw, 9, mtime=0); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../media/fire.bin'), 'wb').write(z); print(len(out), 'moments,', len(raw), 'bytes, packed', len(z))
if len(sys.argv) > 1:   # a first look: straight through the middle and along the line of sight
    from PIL import Image; t = o.astype(np.float32) / 255; s = np.concatenate([1 - np.exp(-t[i, ..., 0].sum(2) * .5) for i in range(F)], 1); q = np.concatenate([1 - np.exp(-t[i, ..., 1].sum(2) * .5) for i in range(F)], 1); Image.fromarray((np.stack([np.concatenate([s, q])] * 3, -1) * 255).astype(np.uint8)).resize((F * 100, 200), 1).save(sys.argv[1])
