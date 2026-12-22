#!/usr/bin/env python3
"""Turns the rendered pictures into the small files of the game: python3 tools/journey/pack.py IN   (IN = the folder given to map.js, figures.js, scenes.js)
games/vale-of-banners/media/journey-*.webp and src/place-pieces.json. New names only: nothing the live page uses is touched."""
import sys, os, glob, json
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); IN = sys.argv[1]; OUT = os.path.join(D, '..', '..', 'games', 'vale-of-banners', 'media'); n = b = 0
def save(im, name, q):
    global n, b
    p = os.path.join(OUT, 'journey-' + name + '.webp'); im.save(p, 'WEBP', quality=q, method=4); n += 1; b += os.path.getsize(p)
for f in glob.glob(IN + '/journey-*.png'): save(Image.open(f).convert('RGB'), os.path.basename(f)[8:-4], 80)
for f in glob.glob(IN + '/fig-*.png') + glob.glob(IN + '/png/fig-*.png'): save(Image.open(f).convert('RGBA').resize((360, 480), Image.LANCZOS), os.path.basename(f)[:-4], 84)
for f in glob.glob(IN + '/thing-*.png'): save(Image.open(f).convert('RGBA'), os.path.basename(f)[:-4], 84)
for f in glob.glob(IN + '/back-*.png'): save(Image.open(f).convert('RGB'), os.path.basename(f)[:-4], 78)
P = {'figs': json.load(open(os.path.join(D, 'src', 'place-pieces.json'))).get('figs', {}) if os.path.exists(os.path.join(D, 'src', 'place-pieces.json')) else {}}
for f in glob.glob(IN + '/png/fig-*.png'):   # the figure on the road, and its face for the cards
    who = os.path.basename(f)[4:-4]
    if '-' in who: continue
    im = Image.open(f).convert('RGBA'); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); t = im.crop((x0, y0, x1, y1)); P['figs'][who] = round(t.width / t.height, 3); t.thumbnail((400, 230), Image.LANCZOS); save(t, 'small-' + who, 86)
    w = max(400, x1 - x0); cx = (x0 + x1) // 2; save(im.crop((cx - w // 2, y0 - 12, cx + w // 2, y0 - 12 + w)).resize((240, 240), Image.LANCZOS), 'face-' + who, 84)
for k in ('wide', 'tall'):
    j = os.path.join(IN, 'pieces-%s.json' % k)
    if not os.path.exists(j): continue
    P[k] = json.load(open(j))
    for p in P[k]:   # cut to what is there
        im = Image.open(os.path.join(IN, p['src'][8:] + '.png')).convert('RGBA'); s = im.width / p['w']; x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
        save(im.crop((x0, y0, x1, y1)), p['src'][8:], 86); p['x'] = round(p['x'] + x0 / s, 1); p['y'] = round(p['y'] + y0 / s, 1); p['w'] = round((x1 - x0) / s, 1); p['h'] = round((y1 - y0) / s, 1)
old = json.load(open(os.path.join(D, 'src', 'place-pieces.json'))) if os.path.exists(os.path.join(D, 'src', 'place-pieces.json')) else {}
P = {**old, **P}
if P: json.dump(P, open(os.path.join(D, 'src', 'place-pieces.json'), 'w'), separators=(',', ':'))
print(n, 'pictures,', b // 1024, 'KB')
