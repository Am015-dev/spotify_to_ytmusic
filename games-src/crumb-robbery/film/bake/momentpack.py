"""momentpack.py frames set_frames first.png last.png out: same finish as the set, joins both ends to the page's own picture, writes PNGs."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, post
from PIL import Image
src, st, a, z, out = sys.argv[1:6]; x0, y0, x1, y1 = json.load(open(f'{src}/box.json')); os.makedirs(out, exist_ok=True); g = np.load(f'{st}/finish.npz')['gl'].astype(np.float32); H, W = g.shape[:2]; v = post.vig(W, H)[y0:y1, x0:x1]; g = g[y0:y1, x0:x1]
ends = [np.asarray(Image.open(p).convert('RGB').crop((x0, y0, x1, y1)), float) for p in (a, z)]; N = 86
for f in range(N):
    e = post.load(f'{src}/m{f:03d}.exr'); e[..., :3] = (e[..., :3] + g) * v; e[..., 3] = 1; p = f'{out}/{f:03d}.png'; post.curve(e, p); im = np.asarray(Image.open(p).convert('RGB'), float)
    if f in (0, N - 1): print('gap to the page picture', f, round(np.abs(im - ends[f > 0]).mean(), 2))
    k = max(1 - f / 5, 0) if f < 40 else max(0, 1 - (N - 1 - f) / 8); im = im * (1 - k) + ends[f > 40] * k; Image.fromarray((im + .5).astype(np.uint8)).save(p)
