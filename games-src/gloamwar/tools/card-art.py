# Resizes the card pictures named in card-art.json into src/art/cards/<stem>.webp (one file per distinct source picture).
# Cover-crop to 200x120, WebP quality 70. Paths in the mapping are relative to games-src/.
# Usage: python3 tools/card-art.py   (from games-src/gloamwar)
import os, json, glob
from PIL import Image, ImageOps

D = os.path.dirname(os.path.abspath(__file__))           # games-src/gloamwar/tools
GW = os.path.abspath(os.path.join(D, '..'))              # games-src/gloamwar
GS = os.path.abspath(os.path.join(GW, '..'))             # games-src
OUT = os.path.join(GW, 'src', 'art', 'cards')
W, H, Q = 200, 120, 70

mapping = json.load(open(os.path.join(GW, 'card-art.json'), encoding='utf-8'))
srcs = {}   # stem -> source path (absolute)
for cid, rel in sorted(mapping.items()):
    if 'assets-inbox' in rel:
        raise SystemExit('refusing assets-inbox source: ' + rel)
    stem = os.path.splitext(os.path.basename(rel))[0]
    src = os.path.join(GS, rel)
    if not os.path.isfile(src):
        raise SystemExit('missing source for %s: %s' % (cid, rel))
    if stem in srcs and os.path.normpath(srcs[stem]) != os.path.normpath(src):
        raise SystemExit('stem clash %s: %s vs %s' % (stem, srcs[stem], src))
    srcs[stem] = src

os.makedirs(OUT, exist_ok=True)
keep = set()
for stem, src in sorted(srcs.items()):
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA', 'P'):   # flatten transparency onto the card's dark ground
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, (26, 20, 14, 255))
        im = Image.alpha_composite(bg, im)
    im = ImageOps.fit(im.convert('RGB'), (W, H), Image.LANCZOS, centering=(0.5, {'wildfire': 0.0, 'lantern': 0.2, 'inferno': 0.1, 'warrior': 0.1, 'thief': 0.1, 'poser': 0.1}.get(stem, 0.35)))   # heads and flames stay in the picture
    dst = os.path.join(OUT, stem + '.webp')
    im.save(dst, 'WEBP', quality=Q, method=6)
    keep.add(os.path.basename(dst))

for old in glob.glob(os.path.join(OUT, '*.webp')):   # drop pictures no card uses any more
    if os.path.basename(old) not in keep:
        os.remove(old)

total = sum(os.path.getsize(os.path.join(OUT, f)) for f in keep)
print('cards', len(mapping), 'distinct pictures', len(srcs), 'bytes', total)
