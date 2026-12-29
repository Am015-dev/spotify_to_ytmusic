"""All baked and scanned pictures -> scan/data/*.webp, which build.py joins into models/scan3d.js.  python pack.py <folder with pe/ pl/ ph/>   (cr = crowd.py, pl = plants.py, ph = 2k originals)"""
import sys, os, numpy as np
from PIL import Image
S = sys.argv[1] + '/'; D = os.path.dirname(os.path.abspath(__file__)) + '/data/'; os.makedirs(D, exist_ok=True); op = lambda p: Image.open(S + p); arr = lambda im: np.asarray(im).astype(float) / 255
def bleed(im):   # colour runs on under the clear part, so that small copies get no dark edge
    a = arr(im.convert('RGBA')); w = a[..., 3:]; c = a[..., :3] * w; out = a[..., :3].copy(); k = w.copy()
    for s in (2, 4, 8, 16):
        size = (im.width // s, im.height // s); f = lambda q: np.stack([np.asarray(Image.fromarray(q[..., i].astype('f4')).resize(size, Image.BOX).resize(im.size, Image.BILINEAR)) for i in range(q.shape[2])], 2); cc, ww = f(c), f(w); out = np.where(k > .02, out, cc / np.maximum(ww, 1e-4)); k = np.where(k > .02, k, (ww > 1e-3) * 1.)
    return out, w
OLD = [arr(Image.open(D + 'cast-' + k + '.webp').convert('RGBA')) for k in 'cn']   # the present sheet: its plants are taken over when pl/ is not there
C, N = np.zeros((5120, 2048, 4)), np.zeros((5120, 2048, 4)); N[..., :2] = .5
def size(a, w, h, how=Image.BOX): return np.stack([np.asarray(Image.fromarray(a[..., i].astype('f4')).resize((w, h), how)) for i in range(a.shape[2])], 2)   # each number by itself: the fourth is no cover here
def put(stem, x, y, w, h):
    c, n = op(stem + '-c.png').resize((w, h), Image.LANCZOS), op(stem + '-n.png'); cc, a = bleed(c); n = np.stack([np.asarray(ch.resize((w, h), Image.BOX)) / 255. for ch in n.split()], 2); C[y:y + h, x:x + w] = np.concatenate([cc, a], 2); N[y:y + h, x:x + w] = n
for i in range(16): put(f'cr/pe{i:02d}', 0, i * 256, 1920, 256)   # crowd.py: three moments, five sides each
if not os.path.isdir(S + 'pl'): C[4096:] = OLD[0][-1024:]; N[4096:] = size(OLD[1][-OLD[1].shape[0] * 1024 // OLD[0].shape[0]:], 2048, 1024, Image.BILINEAR)
else:
  for i, k in enumerate(('0', '1', '2', '3', '5', '5b', '9', '11')): put('pl/' + k, i % 4 * 512, 4096 + i // 4 * 512, 512, 512)
def save(a, n, q=84): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1'), 'RGBA' if a.shape[2] == 4 else 'RGB').save(D + n + '.webp', quality=q, method=6, exact=True, alpha_quality=80); print(n, os.path.getsize(D + n + '.webp') // 1000, 'kB')
save(C, 'cast-c', 78); save(size(N, 1024, 2560), 'cast-n', 80)   # directions at half size
if not os.path.isdir(S + 'ph'): sys.exit()
t = lambda n, k, s=1024: arr(op(f'ph/{n}-{k}.jpg').convert('RGB').resize((s, s), Image.LANCZOS)); one = lambda n, k: t(n, k).mean(2, keepdims=True)
def even(c): b = np.asarray(Image.fromarray((c * 255).astype('u1')).resize((8, 8), Image.BOX).resize((1024, 1024), Image.BICUBIC)) / 255.; return np.clip(c / np.maximum(b, .05) * c.mean((0, 1)), 0, 1)   # no large spots: they would show the repeat
stretch = lambda v: (v - np.percentile(v, 1)) / (np.percentile(v, 99) - np.percentile(v, 1))
save(even(t('grass_ground', 'Diffuse')), 'grass-c', 78); save(np.concatenate([t('grass_ground', 'nor_gl')[..., :2], stretch(one('grass_ground', 'Displacement'))], 2), 'grass-n', 76); save(even(t('grass_path_2', 'Diffuse')), 'gravel-c', 78)
save(np.concatenate([t('asphalt_track', 'nor_gl')[..., :2] * .5 + t('worn_asphalt', 'nor_gl')[..., :2] * .5, stretch(even(t('worn_asphalt', 'Diffuse')).mean(2, keepdims=True))], 2), 'asphalt-n', 78)
m = t('rusty_painted_metal', 'Diffuse'); save(np.concatenate([np.clip((m[..., :1] - m[..., 2:]) * 3.2, 0, 1), stretch(m.mean(2, keepdims=True)), stretch(one('rusty_painted_metal', 'Rough'))], 2), 'metal', 80)   # paint left, shade, rough
sky = op('ph/kloppenheim_07_puresky.png').crop((0, 0, 4096, 1024)).resize((2048, 512), Image.LANCZOS); save(arr(sky), 'sky', 80)
