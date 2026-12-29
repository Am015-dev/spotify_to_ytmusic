"""All baked and scanned pictures -> scan/data/*.webp, which build.py joins into models/scan3d.js.  python pack.py <folder with pe/ pl/ ph/>   (pe = people.py, pl = plants.py, ph = 2k originals)"""
import sys, os, numpy as np
from PIL import Image
S = sys.argv[1] + '/'; D = os.path.dirname(os.path.abspath(__file__)) + '/data/'; os.makedirs(D, exist_ok=True); op = lambda p: Image.open(S + p); arr = lambda im: np.asarray(im).astype(float) / 255
def bleed(im):   # colour runs on under the clear part, so that small copies get no dark edge
    a = arr(im.convert('RGBA')); w = a[..., 3:]; c = a[..., :3] * w; out = a[..., :3].copy(); k = w.copy()
    for s in (2, 4, 8, 16):
        size = (im.width // s, im.height // s); f = lambda q: np.stack([np.asarray(Image.fromarray(q[..., i].astype('f4')).resize(size, Image.BOX).resize(im.size, Image.BILINEAR)) for i in range(q.shape[2])], 2); cc, ww = f(c), f(w); out = np.where(k > .02, out, cc / np.maximum(ww, 1e-4)); k = np.where(k > .02, k, (ww > 1e-3) * 1.)
    return out, w
C, N = np.zeros((3072, 2048, 4)), np.zeros((3072, 2048, 4)); N[..., :2] = .5
def put(stem, x, y, w, h):
    c, n = op(stem + '-c.png').resize((w, h), Image.LANCZOS), op(stem + '-n.png'); cc, a = bleed(c); n = np.stack([np.asarray(ch.resize((w, h), Image.BOX)) / 255. for ch in n.split()], 2); C[y:y + h, x:x + w] = np.concatenate([cc, a], 2); N[y:y + h, x:x + w] = n
for i in range(16): put(f'pe/{i:02d}', i % 2 * 1024, i // 2 * 256, 1024, 256)
for i, k in enumerate(('0', '1', '2', '3', '5', '5b', '9', '11')): put('pl/' + k, i % 4 * 512, 2048 + i // 4 * 512, 512, 512)
def save(a, n, q=84): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1'), 'RGBA' if a.shape[2] == 4 else 'RGB').save(D + n + '.webp', quality=q, method=6, exact=True, alpha_quality=80); print(n, os.path.getsize(D + n + '.webp') // 1000, 'kB')
save(C, 'cast-c', 82); save(N, 'cast-n', 80)
t = lambda n, k, s=1024: arr(op(f'ph/{n}-{k}.jpg').convert('RGB').resize((s, s), Image.LANCZOS)); one = lambda n, k: t(n, k).mean(2, keepdims=True)
def even(c): b = np.asarray(Image.fromarray((c * 255).astype('u1')).resize((8, 8), Image.BOX).resize((1024, 1024), Image.BICUBIC)) / 255.; return np.clip(c / np.maximum(b, .05) * c.mean((0, 1)), 0, 1)   # no large spots: they would show the repeat
stretch = lambda v: (v - np.percentile(v, 1)) / (np.percentile(v, 99) - np.percentile(v, 1))
save(even(t('grass_ground', 'Diffuse')), 'grass-c', 78); save(np.concatenate([t('grass_ground', 'nor_gl')[..., :2], stretch(one('grass_ground', 'Displacement'))], 2), 'grass-n', 76); save(even(t('grass_path_2', 'Diffuse')), 'gravel-c', 78)
save(np.concatenate([t('asphalt_track', 'nor_gl')[..., :2] * .5 + t('worn_asphalt', 'nor_gl')[..., :2] * .5, stretch(even(t('worn_asphalt', 'Diffuse')).mean(2, keepdims=True))], 2), 'asphalt-n', 78)
m = t('rusty_painted_metal', 'Diffuse'); save(np.concatenate([np.clip((m[..., :1] - m[..., 2:]) * 3.2, 0, 1), stretch(m.mean(2, keepdims=True)), stretch(one('rusty_painted_metal', 'Rough'))], 2), 'metal', 80)   # paint left, shade, rough
sky = op('ph/kloppenheim_07_puresky.png').crop((0, 0, 4096, 1024)).resize((2048, 512), Image.LANCZOS); save(arr(sky), 'sky', 80)
