"""Four heaped clouds, marched through by script: <venv>/bin/python clouds.py <out.png>  ->  1024 x 512, r = sun from the upper left, g = light of the sky, b = how thick. Nothing is loaded"""
import sys, numpy as np
from PIL import Image
NX, NY, NZ = 512, 256, 144
def noise(rng, p):
    f = np.fft.rfftn(rng.standard_normal((NY, NZ, NX), dtype=np.float32)); k = np.sqrt(np.fft.fftfreq(NY)[:, None, None] ** 2 + np.fft.fftfreq(NZ)[None, :, None] ** 2 + np.fft.rfftfreq(NX)[None, None, :] ** 2); k[0, 0, 0] = 1
    n = np.fft.irfftn(f * k ** -p * (k > .008), s=(NY, NZ, NX), axes=(0, 1, 2)).astype(np.float32); return n / n.std()
def cloud(seed):
    r = np.random.default_rng(seed); y, z, x = np.ogrid[0:NY, 0:NZ, 0:NX]; d = np.full((NY, NZ, NX), 9., np.float32); base = 30
    for i in range(26):
        t = r.uniform(-1, 1); R = (62 - 34 * abs(t)) * r.uniform(.55, 1); cx = 256 + t * 175; cy = base + R * .45 + (1 - abs(t) ** 1.5) * r.uniform(0, 105); cz = 72 + r.uniform(-22, 22); d = np.minimum(d, np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / R)
    big, fine = noise(r, 2.1), noise(r, 1.75); d = d + .20 * np.abs(big) - .20 + .10 * fine + .42 * np.clip((base + 14 - y) / 30, 0, 2); rho = np.clip((1.04 - d) * 2.1, 0, 1) ** 1.35 * .13   # a wide soft rim with torn threads: a steep one looked cut out with scissors
    rho[:, :, :6] = rho[:, :, -6:] = 0; rho[-6:] = 0
    sun = np.zeros_like(rho); sky = np.zeros_like(rho); a = np.zeros((NZ, NX), np.float32); b = a.copy()
    for j in range(NY - 1, -1, -1): sun[j] = a; sky[j] = b; a = np.roll(np.roll(a + rho[j] * 1.5, 1, 1), 1, 0); b = (b + rho[j]) * .985; b = (b + np.roll(b, 2, 1) + np.roll(b, -2, 1) + np.roll(b, 2, 0) + np.roll(b, -2, 0)) / 5   # sun from the upper left and from the viewer's side (z = 0 is near)
    T = np.exp(-np.cumsum(rho, 1)); w = rho * T; al = 1 - T[:, -1]; n = np.maximum(w.sum(1), 1e-4); S = .75 * np.exp(-sun * .55) + .25 * np.exp(-sun * .12); K = np.exp(-sky * .16); low = (.55 + .45 * np.clip((np.arange(NY) - base) / 90, 0, 1))[:, None]
    return np.stack([(S * w).sum(1) / n, (K * w).sum(1) / n * low, al], -1)[::-1]
c = [cloud(s) for s in (3, 11, 25, 41)]; im = np.concatenate([np.concatenate(c[:2], 1), np.concatenate(c[2:], 1)], 0); Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sys.argv[1])
