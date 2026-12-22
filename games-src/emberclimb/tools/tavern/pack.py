"""python pack.py <png dir> <out dir> [prefix] [max kb]: PNG to webp with clean edges, each file under the limit"""
import sys, os, glob; from PIL import Image; import numpy as np
def clean(im):
    """the shadow must run out before the picture ends: take the haze off, fade what is only shadow towards the border"""
    if im.mode != 'RGBA': return im
    a = np.asarray(im).astype(float); h, w = a.shape[:2]; lum = a[..., :3].max(2); sh = np.clip(1 - lum / 26, 0, 1); al = a[..., 3] / 255; y, x = np.mgrid[0:h, 0:w]
    d = np.minimum(np.minimum(x, w - 1 - x) / (w * .16), np.minimum(y, h - 1 - y) / (h * .12)); d = np.clip(d, 0, 1); d = d * d * (3 - 2 * d)
    soft = np.clip((al - .16) / .84, 0, 1) * d; k = sh * (al < .93); a[..., 3] = (al * (1 - k) + soft * k) * 255
    return Image.fromarray(a.round().astype('uint8'), 'RGBA')
src, out, pre, lim = sys.argv[1], sys.argv[2], (sys.argv[3:] + ['tav-'])[0], int((sys.argv[4:] + ['118'])[0]) * 1000
def evening(im, cx, cy):
    """the candle reaches as far as we play, the corners fall into the dark of the room"""
    a = np.asarray(im.convert('RGB')).astype(float); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.hypot((x / w - cx) / .78, (y / h - cy) / .80); k = 1.12 - .74 * np.clip((d - .28) / .85, 0, 1) ** 1.25
    k = np.maximum(k, np.clip((a.min(2) - 120) / 90, 0, 1) * (a[..., 0] > 225) * 1.0)   # fire keeps its light
    return Image.fromarray((a * np.dstack([k, k ** 1.12, k ** 1.3])).clip(0, 255).astype('uint8'))
def save(im, n, q=90):
    while True:
        im.save(out + '/' + n, quality=q, method=6, alpha_quality=88)
        if os.path.getsize(out + '/' + n) < lim or q < 40: break
        q -= 6
    print(n, im.size, os.path.getsize(out + '/' + n) // 1000, 'KB q', q)
for f in sorted(glob.glob(src + '/*.png')):
    im = clean(Image.open(f)); n = os.path.basename(f)[:-4]
    if n in ('wide', 'tall', 'hearthw', 'hearth'):   # the table is laid down in tiles so that every file stays small
        im = im if 'hearth' in n else evening(im, *((.42, .42) if n == 'wide' else (.46, .40))); c, r = (2, 2) if n[0] + n[-1] in ('we', 'hw') else (1, 2); w, h = im.width // c, im.height // r
        for i in range(c * r): save(im.crop((i % c * w, i // c * h, (i % c + 1) * w, (i // c + 1) * h)), '%s%s%d.webp' % (pre, n, i + 1), 88)
    else: save(im, pre + n + '.webp')
